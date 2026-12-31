// Replays recorded robot runs as point clouds, next to the film the model saw or imagined.
// Each file holds coloured points on the meshes (in the frame of the part they belong to)
// and the pose of every part per frame. tools/cloud.py writes them. Frame i of the cloud is frame i of the film.
const VS = `attribute vec3 p; attribute vec4 c; uniform mat4 m; uniform float s; varying vec4 v;
void main(){ gl_Position = m * vec4(p, 1.); gl_PointSize = min(s * 2.1 / gl_Position.w, s * 2.6); v = c; }`
// No gl_PointCoord: it draws nothing on some Intel drivers. The dots are small enough to be square.
const FS = `precision mediump float; varying vec4 v; void main(){ if (v.a < .1) discard; gl_FragColor = v; }`

async function load(name) {
  const base = 'live/' + name
  const [m, buf] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer())])
  const { n, parts, frames, motion: k } = m
  return {
    ...m,
    P: new Int16Array(buf, 0, n * 3), N: new Int8Array(buf, n * 6, n * 3), part: new Uint8Array(buf, n * 9, n), rgb: new Uint8Array(buf, n * 10, n * 3),
    pos: new Int16Array(buf, k, frames * parts * 3), quat: new Int16Array(buf, k + frames * parts * 6, frames * parts * 4), tip: new Int16Array(buf, k + frames * parts * 14, frames * 3),
  }
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
// sx, sy move the picture sideways and up, to make room for the film.
function camera(eye, at, f, asp, sx, sy) {
  const z = unit(sub(eye, at)), x = unit(cross([0, 0, 1], z)), y = cross(z, x), n = 0.05, r = 60
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
  const p = [f / asp, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0], o = new Float32Array(16)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) o[i * 4 + j] += p[q * 4 + j] * v[i * 4 + q]
  return o
}

export async function replay(canvas, films, { quiet, onscene }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
  if (!gl) return null
  const [dream, page] = await Promise.all([load('dream'), load('page')])
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog)
  const U = (n) => gl.getUniformLocation(prog, n), um = U('m'), us = U('s')
  const ap = gl.getAttribLocation(prog, 'p'), ac = gl.getAttribLocation(prog, 'c'), bp = gl.createBuffer(), bc = gl.createBuffer()
  gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(ac)
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(10 / 255, 16 / 255, 32 / 255, 1)
  function put(mode, pos, col, n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(ac, 4, gl.UNSIGNED_BYTE, true, 0, 0)
    gl.drawArrays(mode, 0, n)
  }

  // A faint grid is the table top.
  const grid = (x0, x1, y0, y1, step) => {
    const g = []
    for (let x = x0; x <= x1 + 1e-6; x += step) g.push(x, y0, 0, x, y1, 0)
    for (let y = y0; y <= y1 + 1e-6; y += step) g.push(x0, y, 0, x1, y, 0)
    return new Float32Array(g)
  }
  const scenes = [
    { d: dream, at: [-0.12, 0.02, 0.24], dist: 1.75, yaw: 0.72, pitch: 0.36, grid: grid(-0.4, 0.5, -0.5, 0.5, 0.1) },
    { d: page, at: [-0.04, 0.05, 0.22], dist: 1.75, yaw: 0.5, pitch: 0.46, grid: grid(-0.2, 0.3, -0.4, 0.5, 0.1) },
  ]
  const M = Math.max(dream.n, page.n), out = [0, 1].map(() => ({ p: new Float32Array(M * 3), c: new Uint8Array(M * 4) })), mixP = new Float32Array(M * 3), mixC = new Uint8Array(M * 4)
  const lag = Float32Array.from({ length: M }, () => Math.random() * 0.45)
  let cur = 0, t = 0, morph = null, yaw = 0, pitch = 0, spin = 0, drag = null, raf = 0, prev = 0, seen = true

  // Pose every point at (fractional) frame f, and light it from its surface normal.
  function pose({ d }, f, eye, o) {
    const a = Math.min(Math.floor(f), d.frames - 1), b = Math.min(a + 1, d.frames - 1), u = f - a, ks = d.sp / 32767, kt = d.st / 32767, R = []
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
      const vx = eye[0] - X, vy = eye[1] - Y, vz = eye[2] - Z, face = (nX * vx + nY * vy + nZ * vz) / Math.hypot(vx, vy, vz)
      const lit = 0.42 + 0.62 * Math.max(0, nX * 0.35 - nY * 0.3 + nZ * 0.88), robot = d.part[j] < 11
      o.p[i * 3] = X; o.p[i * 3 + 1] = Y; o.p[i * 3 + 2] = Z
      // The arm is tinted blue, everything it handles keeps its own colours.
      for (let q = 0; q < 3; q++) { const c = d.rgb[j * 3 + q]; o.c[i * 4 + q] = Math.min(255, (robot ? (c * 0.55 + 70) * [0.66, 0.9, 1.12][q] : c * 1.15 + 18) * lit) }
      o.c[i * 4 + 3] = face > 0 ? 255 : 0
    }
  }
  const at3 = (d, arr, f, w, i) => { const a = Math.min(Math.floor(f), d.frames - 1), b = Math.min(a + 1, d.frames - 1), u = f - a; return [0, 1, 2].map((j) => ((arr[(a * w + i) * 3 + j] * (1 - u) + arr[(b * w + i) * 3 + j] * u) * d.st) / 32767) }
  const ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k

  function draw() {
    const w = canvas.width, h = canvas.height, k = morph ? ease(morph.t) : 0, A = scenes[morph ? morph.from : cur], B = scenes[cur], tall = canvas.clientWidth < 760
    const sw = quiet ? 0 : Math.sin(spin * 0.2) * 0.3
    const see = (s) => { const y = s.yaw + sw + yaw, p = Math.max(0.02, Math.min(1.4, s.pitch + pitch)), r = s.dist * (tall ? 1.55 : 1); return [s.at[0] + r * Math.cos(p) * Math.cos(y), s.at[1] + r * Math.cos(p) * Math.sin(y), s.at[2] + r * Math.sin(p)] }
    const mix = (a, b) => a.map((v, i) => lerp(v, b[i], morph ? k : 1)), eye = mix(see(A), see(B)), at = mix(A.at, B.at)
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(um, false, camera(eye, at, 1.9, w / h, tall ? 0 : 0.42, tall ? -0.13 : 0.1)); gl.uniform1f(us, h / 270)
    const table = (s, al) => { const n = s.grid.length / 3, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) c.set([92, 140, 255, 80 * al], i * 4); put(gl.LINES, s.grid, c, n) }
    if (morph) table(A, 1 - k)
    table(B, morph ? k : 1)
    pose(B, t, eye, out[1])
    let o = out[1]
    if (morph) {
      pose(A, morph.f, eye, out[0])
      for (let i = 0; i < M; i++) {
        const q = ease(Math.max(0, Math.min(1, (morph.t - lag[i]) / 0.55))), up = Math.sin(q * Math.PI) * lag[i] * 0.5
        for (let j = 0; j < 3; j++) mixP[i * 3 + j] = lerp(out[0].p[i * 3 + j], out[1].p[i * 3 + j], q) + (j === 2 ? up : 0)
        for (let j = 0; j < 4; j++) mixC[i * 4 + j] = lerp(out[0].c[i * 4 + j], out[1].c[i * 4 + j], q)
      }
      o = { p: mixP, c: mixC }
    } else rings(B)
    put(gl.POINTS, o.p, o.c, M)
  }
  // Orange: where the last click landed, or the bowl the robot was asked for.
  function rings({ d }) {
    const loop = (o, r, al) => { const p = [], c = []; for (let i = 0; i < 48; i++) for (const e of [i, i + 1]) for (const q of [0, 1]) { const a = (e / 48) * 6.2832; if (e === i || q === 0) p.push(o[0] + (r + q * 0.006) * Math.cos(a), o[1] + (r + q * 0.006) * Math.sin(a), o[2]), c.push(255, 157, 46, al); else p.push(o[0] + (r + 0.006) * Math.cos(a), o[1] + (r + 0.006) * Math.sin(a), o[2]), c.push(255, 157, 46, al) } put(gl.TRIANGLE_STRIP, new Float32Array(p), new Uint8Array(c), p.length / 3) }
    if (d.target !== undefined) { const o = at3(d, d.pos, t, d.parts, d.target); loop([o[0], o[1], o[2] + 0.004], 0.092, 230) }
    if (d.clicks) for (const [f, ...o] of d.clicks) { const u = (t - f) / 18; if (u >= 0 && u < 1) loop([o[0], o[1], o[2] + 0.004], 0.02 + 0.07 * ease(u), 255 * (1 - u)) }
  }
  // The film runs on its own clock, so it is only corrected when it drifts.
  function film(jump) {
    films.forEach((v, i) => {
      if (i !== cur || quiet || !seen) { v.pause(); if (i === cur && (quiet || jump)) v.currentTime = t / scenes[i].d.fps; return }
      const at = t / scenes[i].d.fps
      if (jump || Math.abs(v.currentTime - at) > 0.12) v.currentTime = at
      if (morph) v.pause(); else if (v.paused) v.play().catch(() => {})
    })
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now
    if (!drag) spin += dt
    if (morph) { morph.t += dt / 1.7; if (morph.t >= 1) morph = null }
    else { t += dt * scenes[cur].d.fps; if (t >= scenes[cur].d.frames - 1) go(1 - cur) }
    film(); draw(); raf = seen ? requestAnimationFrame(tick) : 0
  }
  function go(i) {
    if (i === cur) return
    morph = quiet ? null : { from: cur, f: t, t: 0 }; cur = i; t = quiet ? 150 : 0
    yaw = pitch = 0; onscene(i); film(true); if (quiet) draw()
  }
  function size() { const d = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw() }

  canvas.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId) }
  canvas.onpointermove = (e) => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.006; pitch += (e.clientY - drag[1]) * 0.004; drag = [e.clientX, e.clientY]; if (quiet) draw() }
  canvas.onpointerup = canvas.onpointercancel = () => { drag = null }
  t = quiet ? 150 : 0; film(true); size()
  const ro = new ResizeObserver(size); ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) film(); if (seen && !raf && !quiet) raf = requestAnimationFrame((n) => { prev = n; tick(n) }) }); io.observe(canvas)
  return { go, at: (i, f) => { cur = i; morph = null; t = f; onscene(i); film(true); draw() }, stop() { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false; films.forEach((v) => v.pause()) } }
}
