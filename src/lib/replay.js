// Replays logged robot motion as a point cloud. Each file holds points on the robot's
// meshes (in the frame of the part they belong to) and the pose of every part per frame.
const VS = `attribute vec3 p; attribute vec4 c; uniform mat4 m; uniform float s; varying vec4 v;
void main(){ gl_Position = m * vec4(p, 1.); gl_PointSize = min(s * 4. / gl_Position.w, s * 2.6); v = c; }`
// No gl_PointCoord: it draws nothing on some Intel drivers. The dots are small enough to be square.
const FS = `precision mediump float; varying vec4 v; void main(){ gl_FragColor = v; }`
const PAINT = [[226, 233, 255], [255, 77, 66], [96, 110, 150], [255, 176, 72]]

const TEAL = [92, 225, 230], CORAL = [255, 138, 112], VIOLET = [150, 120, 255]

async function load(name) {
  const base = 'live/' + name
  const [m, buf] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer())])
  const { n, parts, frames } = m, k = m.motion
  return {
    ...m,
    P: new Int16Array(buf, 0, n * 3), N: new Int8Array(buf, n * 6, n * 3), part: new Uint8Array(buf, n * 9, n), col: new Uint8Array(buf, n * 10, n),
    pos: new Int16Array(buf, k, frames * parts * 3), quat: new Int16Array(buf, k + frames * parts * 6, frames * parts * 4), ball: new Int16Array(buf, k + frames * parts * 14, frames * 3),
  }
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function camera(eye, at, f, asp) {
  const z = unit(sub(eye, at)), x = unit(cross([0, 0, 1], z)), y = cross(z, x), n = 0.05, r = 60
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
  const p = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0], o = new Float32Array(16)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) o[i * 4 + j] += p[q * 4 + j] * v[i * 4 + q]
  return o
}

export async function replay(canvas, { quiet, onscene }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
  if (!gl) return null
  const [rally, cricket] = await Promise.all([load('rally'), load('cricket')])
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog)
  const U = (n) => gl.getUniformLocation(prog, n), um = U('m'), us = U('s')
  const ap = gl.getAttribLocation(prog, 'p'), ac = gl.getAttribLocation(prog, 'c'), bp = gl.createBuffer(), bc = gl.createBuffer()
  gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(ac)
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(10 / 255, 16 / 255, 32 / 255, 1)
  function put(mode, pos, col, n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ac, 4, gl.UNSIGNED_BYTE, true, 0, 0)
    gl.drawArrays(mode, 0, n)
  }

  const L = 1.37, W = 0.7625, net = 0.1525, F = -0.76
  const seg = (rows, rgb) => ({ pos: new Float32Array(rows.flat()), rgb })
  const box = (x, y, z) => [[-x, -y, z, x, -y, z], [x, -y, z, x, y, z], [x, y, z, -x, y, z], [-x, y, z, -x, -y, z]]
  const table = [...box(L, W, 0), [-L, 0, 0, L, 0, 0], ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * (L - 0.2), b * (W - 0.1), 0, a * (L - 0.2), b * (W - 0.1), F]))]
  const mesh = [[0, -W - 0.15, net, 0, W + 0.15, net], [0, -W - 0.15, 0, 0, W + 0.15, 0], ...Array.from({ length: 25 }, (_, i) => { const y = -W - 0.15 + (i / 24) * (2 * W + 0.3); return [0, y, 0, 0, y, net] })]
  const p0 = [0, 1, 2].map((a) => { let s = 0; for (let i = 0; i < cricket.parts; i++) s += cricket.pos[i * 3 + a]; return (s / cricket.parts / 32767) * cricket.st })
  const grid = []
  for (let i = -8; i <= 8; i++) grid.push([p0[0] + i * 0.5, p0[1] - 4, 0, p0[0] + i * 0.5, p0[1] + 4, 0], [p0[0] - 4, p0[1] + i * 0.5, 0, p0[0] + 4, p0[1] + i * 0.5, 0])

  const scenes = [
    { d: rally, at: [0, 0, 0.1], dist: 2.75, yaw: -1.35, pitch: 0.2, tint: (x) => (x < 0 ? TEAL : CORAL), lines: [seg(table, [92, 140, 255]), seg(mesh, [90, 112, 175])], from: 0, to: rally.frames - 1 },
    { d: cricket, at: [p0[0], p0[1], 0.78], dist: 2.15, yaw: 0.7, pitch: 0.12, tint: (x, z) => { const k = Math.max(0, Math.min(1, z / 1.3)); return VIOLET.map((v, i) => v + (TEAL[i] - v) * k) }, lines: [seg(grid, [52, 68, 110])], from: 0, to: cricket.shots[0][2] - 1 },
  ]
  const M = Math.max(rally.n, cricket.n), out = [0, 1].map(() => ({ p: new Float32Array(M * 3), c: new Uint8Array(M * 4) })), mixP = new Float32Array(M * 3), mixC = new Uint8Array(M * 4)
  const lag = Float32Array.from({ length: M }, () => Math.random() * 0.45)
  let cur = 0, t = 0, shot = 0, morph = null, yaw = 0, pitch = 0, spin = 0, drag = null, raf = 0, prev = 0, seen = true, played = 0

  // Pose every point at (fractional) frame f, and light it from its surface normal.
  function pose(s, f, eye, o) {
    const { d } = s, a = Math.floor(f), b = Math.min(a + 1, d.frames - 1), u = f - a, ks = d.sp / 32767, kt = d.st / 32767, R = []
    for (let i = 0; i < d.parts; i++) {
      const A = (a * d.parts + i) * 3, B = (b * d.parts + i) * 3, Q = (a * d.parts + i) * 4, S = (b * d.parts + i) * 4
      let g = 0; for (let j = 0; j < 4; j++) g += d.quat[Q + j] * d.quat[S + j]
      const sg = g < 0 ? -1 : 1, q = [0, 1, 2, 3].map((j) => d.quat[Q + j] * (1 - u) + sg * d.quat[S + j] * u), l = Math.hypot(...q) || 1, [w, x, y, z] = q.map((v) => v / l)
      R.push([1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y),
        ...[0, 1, 2].map((j) => (d.pos[A + j] * (1 - u) + d.pos[B + j] * u) * kt)])
    }
    for (let i = 0; i < M; i++) {
      const j = i % d.n, r = R[d.part[j]], x = d.P[j * 3] * ks, y = d.P[j * 3 + 1] * ks, z = d.P[j * 3 + 2] * ks
      const X = r[0] * x + r[1] * y + r[2] * z + r[9], Y = r[3] * x + r[4] * y + r[5] * z + r[10], Z = r[6] * x + r[7] * y + r[8] * z + r[11]
      const nx = d.N[j * 3] / 127, ny = d.N[j * 3 + 1] / 127, nz = d.N[j * 3 + 2] / 127
      const nX = r[0] * nx + r[1] * ny + r[2] * nz, nY = r[3] * nx + r[4] * ny + r[5] * nz, nZ = r[6] * nx + r[7] * ny + r[8] * nz
      const vx = eye[0] - X, vy = eye[1] - Y, vz = eye[2] - Z, vl = Math.hypot(vx, vy, vz), flat = d.col[j] === 1 || d.col[j] === 2, face = flat ? 1 : (nX * vx + nY * vy + nZ * vz) / vl
      const lit = 0.38 + 0.62 * Math.max(0, nX * 0.35 - nY * 0.3 + nZ * 0.88), rim = face > 0 ? (1 - face) * 0.35 : 0, c = d.col[j] ? PAINT[d.col[j]] : s.tint(X, Z), L2 = flat ? 1 : Math.min(1, lit + rim)
      o.p[i * 3] = X; o.p[i * 3 + 1] = Y; o.p[i * 3 + 2] = Z
      o.c[i * 4] = c[0] * L2; o.c[i * 4 + 1] = c[1] * L2; o.c[i * 4 + 2] = c[2] * L2; o.c[i * 4 + 3] = face > 0 ? 240 : 18
    }
  }
  const ballAt = (d, f) => { const a = Math.floor(f), b = Math.min(a + 1, d.frames - 1), u = f - a; return [0, 1, 2].map((j) => ((d.ball[a * 3 + j] * (1 - u) + d.ball[b * 3 + j] * u) * d.st) / 32767) }
  const ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k

  function draw() {
    const w = canvas.width, h = canvas.height, k = morph ? ease(morph.t) : 0, A = scenes[morph ? morph.from : cur], B = scenes[cur]
    const wide = Math.max(1, 1.75 / (w / h)), sw = quiet ? 0 : Math.sin(spin * 0.16) * 0.42
    const see = (s) => { const y = s.yaw + sw + yaw, p = Math.max(-0.05, Math.min(1.4, s.pitch + pitch)), r = s.dist * (s === scenes[0] ? wide : Math.max(1, wide * 0.72)); return [s.at[0] + r * Math.cos(p) * Math.cos(y), s.at[1] + r * Math.cos(p) * Math.sin(y), s.at[2] + r * Math.sin(p)] }
    const mix = (a, b) => a.map((v, i) => lerp(v, b[i], morph ? k : 1)), eye = mix(see(A), see(B)), at = mix(A.at, B.at)
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniformMatrix4fv(um, false, camera(eye, at, 1.9, w / h)); gl.uniform1f(us, h / 270)
    const lines = (s, al) => { for (const l of s.lines) { const n = l.pos.length / 3, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) c.set([...l.rgb, 235 * al], i * 4); put(gl.LINES, l.pos, c, n) } }
    if (morph) lines(A, 1 - k)
    lines(B, morph ? k : 1)
    pose(B, t, eye, out[1])
    let o = out[1]
    if (morph) {
      pose(A, morph.f, eye, out[0])
      for (let i = 0; i < M; i++) {
        const q = ease(Math.max(0, Math.min(1, (morph.t - lag[i]) / 0.55))), up = Math.sin(q * Math.PI) * lag[i]
        for (let j = 0; j < 3; j++) mixP[i * 3 + j] = lerp(out[0].p[i * 3 + j], out[1].p[i * 3 + j], q) + (j === 2 ? up : 0)
        for (let j = 0; j < 4; j++) mixC[i * 4 + j] = lerp(out[0].c[i * 4 + j], out[1].c[i * 4 + j], q)
      }
      o = { p: mixP, c: mixC }
    }
    put(gl.POINTS, o.p, o.c, M)
    if (!morph) {
      // The ball is a disc facing the camera, and its trail a ribbon that thins out behind it.
      const z = unit(sub(eye, at)), x = unit(cross([0, 0, 1], z)), y = cross(z, x), n = 44, back = cur ? 16 : 11, p = [], c = [], P = []
      for (let i = 0; i < n; i++) { const f = t - (1 - i / (n - 1)) * back; if (f < B.from) continue; const q = ballAt(B.d, f); if (Math.hypot(...sub(q, B.at)) < 6) P.push([q, i / (n - 1)]) }
      const add = (v, al) => { p.push(...v); c.push(255, 157, 46, al) }
      for (let i = 1; i < P.length; i++) {
        const [a, ka] = P[i - 1], [b, kb] = P[i], side = unit(cross(sub(b, a), z)), off = (q, k, sg) => q.map((v, j) => v + side[j] * sg * 0.017 * k)
        const q = [off(a, ka, 1), off(a, ka, -1), off(b, kb, 1), off(b, kb, -1)], al = [210 * ka * ka, 210 * ka * ka, 210 * kb * kb, 210 * kb * kb]
        for (const m of [0, 1, 2, 1, 3, 2]) add(q[m], al[m])
      }
      if (P.length && P[P.length - 1][1] === 1) {
        const o2 = P[P.length - 1][0], ring = (a) => o2.map((v, j) => v + 0.03 * (Math.cos(a) * x[j] + Math.sin(a) * y[j]))
        for (let i = 0; i < 20; i++) { add(o2, 255); add(ring((i / 20) * 6.2832), 255); add(ring(((i + 1) / 20) * 6.2832), 255) }
      }
      if (p.length) put(gl.TRIANGLES, new Float32Array(p), new Uint8Array(c), p.length / 3)
    }
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now
    if (!drag) spin += dt
    if (morph) { morph.t += dt / 1.9; if (morph.t >= 1) morph = null }
    else {
      const s = scenes[cur]; let v = 1
      if (cur) v = Math.abs(t - cricket.shots[shot][1]) < 14 ? 0.3 : 0.75   // slow down around the hit
      t += dt * s.d.fps * v
      if (t >= s.to) {
        if (cur) { shot = (shot + 1) % 3; [s.from, , s.to] = cricket.shots[shot]; s.to -= 1; t = s.from; if (++played >= 3) go(0) }
        else go(1)
      } else if (!cur && t > 330 && !drag && !played) go(1)
    }
    draw(); raf = seen ? requestAnimationFrame(tick) : 0
  }
  function go(i) {
    if (i === cur) return
    morph = quiet ? null : { from: cur, f: t, t: 0 }; cur = i; played = 0
    if (i) { shot = 0; [scenes[1].from, , scenes[1].to] = cricket.shots[0]; scenes[1].to -= 1 }
    t = i ? 0 : 40; if (quiet) t = i ? 88 : 62
    yaw = pitch = 0; onscene(i); if (quiet) draw()
  }
  function size() { const d = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw() }

  canvas.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId) }
  canvas.onpointermove = (e) => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.006; pitch += (e.clientY - drag[1]) * 0.004; drag = [e.clientX, e.clientY]; if (quiet) draw() }
  canvas.onpointerup = canvas.onpointercancel = () => { drag = null }
  t = quiet ? 62 : 0; size()
  const ro = new ResizeObserver(size); ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !quiet) raf = requestAnimationFrame((n) => { prev = n; tick(n) }) }); io.observe(canvas)
  return { go, stop() { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false } }
}
