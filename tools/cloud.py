"""cloud.py: turns a recorded MuJoCo run into the small files the top animation replays (public/live/NAME.json + .bin).
Points are sampled once on the visible meshes, with their texture colour; per frame only the pose of every body is stored."""
import json, numpy as np, mujoco
def _tex(m, mat):
    if mat < 0: return None
    t = m.mat_texid[mat]; t = int(t) if np.ndim(t) == 0 else int(next((x for x in t if x >= 0), -1))
    if t < 0 or m.tex_type[t] != 0: return None
    h, w, c = int(m.tex_height[t]), int(m.tex_width[t]), int(m.tex_nchannel[t]) if hasattr(m, "tex_nchannel") else 3; a = int(m.tex_adr[t]); return (m.tex_data if hasattr(m, "tex_data") else m.tex_rgb)[a:a + h * w * c].reshape(h, w, c)
def sample(m, g, n, r):          # n points on mesh g, in the frame of its body: place, normal, colour
    i = int(m.geom_dataid[g]); V = m.mesh_vert[m.mesh_vertadr[i]:m.mesh_vertadr[i] + m.mesh_vertnum[i]]; F = m.mesh_face[m.mesh_faceadr[i]:m.mesh_faceadr[i] + m.mesh_facenum[i]]; A, B, C = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; N = np.cross(B - A, C - A); area = np.linalg.norm(N, axis=1); f = r.choice(len(F), n, p=area / area.sum())
    u, v = r.random(n), r.random(n); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]; w = 1 - u - v; P = A[f] * w[:, None] + B[f] * u[:, None] + C[f] * v[:, None]; N = N[f] / (area[f][:, None] + 1e-12); mat = int(m.geom_matid[g]); T = _tex(m, mat); base = (m.mat_rgba[mat] if mat >= 0 else m.geom_rgba[g])[:3]
    if T is not None and m.mesh_texcoordadr[i] >= 0:
        U = m.mesh_texcoord[m.mesh_texcoordadr[i]:m.mesh_texcoordadr[i] + m.mesh_texcoordnum[i]]; Q = m.mesh_facetexcoord[m.mesh_faceadr[i]:m.mesh_faceadr[i] + m.mesh_facenum[i]][f]; q = U[Q[:, 0]] * w[:, None] + U[Q[:, 1]] * u[:, None] + U[Q[:, 2]] * v[:, None]; q = q - np.floor(q); col = T[np.minimum((q[:, 1] * T.shape[0]).astype(int), T.shape[0] - 1), np.minimum((q[:, 0] * T.shape[1]).astype(int), T.shape[1] - 1), :3] * base
    else: col = np.tile(base * 255, (n, 1))
    R = np.zeros(9); mujoco.mju_quat2Mat(R, m.geom_quat[g]); R = R.reshape(3, 3); return P @ R.T + m.geom_pos[g], N @ R.T, np.clip(col, 0, 255)
def outside(m, d, b, P, N, r, k=10):          # True for points that can be seen from outside their own body (the meshes have a lot of hidden inner surface)
    R = d.xmat[b].reshape(3, 3); W = P @ R.T + d.xpos[b]; ok = np.zeros(len(P), bool); hit = np.zeros(1, np.int32); grp = np.array([0, 1, 0, 0, 0, 0], np.uint8)
    for i, (p, q) in enumerate(zip(W, N @ R.T)):
        for _ in range(k):
            v = r.normal(size=3); v /= np.linalg.norm(v); v = v if v @ q > 0 else -v; x = mujoco.mj_ray(m, d, p + q * .0015, v, grp, 1, -1, hit)
            if x < 0 or x > .35 or m.geom_bodyid[hit[0]] != b: ok[i] = True; break
    return ok
def area(m, g): i = int(m.geom_dataid[g]); V = m.mesh_vert[m.mesh_vertadr[i]:m.mesh_vertadr[i] + m.mesh_vertnum[i]]; F = m.mesh_face[m.mesh_faceadr[i]:m.mesh_faceadr[i] + m.mesh_facenum[i]]; return float(np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1).sum())
def write(path, m, d, groups, poses, tip, fps, origin, extra={}, seed=0):          # groups: [(body ids, points)]; poses: per frame (xpos, xquat) of all bodies; tip: per frame place of the hand
    r = np.random.default_rng(seed); parts = [b for ids, _ in groups for b in ids]; P, N, C, K = [], [], [], []
    for ids, n in groups:
        G = [(b, g) for b in ids for g in range(m.ngeom) if m.geom_bodyid[g] == b and m.geom_group[g] == 1 and m.geom_type[g] == 7]; a = np.array([area(m, g) for _, g in G]); k = np.maximum(12, (n * a / a.sum()).astype(int))
        for (b, g), c in zip(G, k): p, q, col = sample(m, g, int(c), r); o = outside(m, d, b, p, q, r); P.append(p[o]); N.append(q[o]); C.append(col[o]); K.append(np.full(int(o.sum()), parts.index(b)))
    P, N, C, K = map(np.concatenate, (P, N, C, K)); X = np.array([[x[b] - origin for b in parts] for x, _ in poses]); Q = np.array([[q[b] for b in parts] for _, q in poses]); tip = np.array(tip) - origin; sp, st = float(abs(P).max()), float(max(abs(X).max(), abs(tip).max())); i16 = lambda a, s: np.round(a / s * 32767).astype("<i2").tobytes(); n = len(P); pad = b"\0" * (n % 2)
    body = i16(P, sp) + np.round(N * 127).astype("i1").tobytes() + K.astype("u1").tobytes() + np.round(C).astype("u1").tobytes() + pad; f = len(X); open(path + ".bin", "wb").write(body + i16(X, st) + i16(Q, 1) + i16(tip, st)); json.dump(dict(n=n, parts=len(parts), frames=f, sp=sp, st=st, motion=len(body), fps=fps, **extra), open(path + ".json", "w")); print(path, n, "points", len(parts), "parts", f, "frames", round((len(body) + f * len(parts) * 14) / 1000), "KB")
