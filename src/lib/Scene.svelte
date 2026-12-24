<script>
  // Two robot arms rally over a table. Switching tabs drives the ball down,
  // and the new tab's colours spread from where it bounces.
  import { onMount } from 'svelte'
  import { skies } from './skies.js'
  let { active, tall } = $props()
  let canvas, change, shown = -1

  onMount(() => {
    const g = canvas.getContext('2d')
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rnd = (a, b) => a + Math.random() * (b - a)
    const FULL = canvas.clientHeight
    let W, H = FULL, S, mid, half, top, raf = 0, prev = 0, seen = true
    let sky = skies[active], wipe = null, next = null
    let ball, shot, clock = 0, trail = [], rings = []
    const arms = [{ dir: 1, swing: 0 }, { dir: -1, swing: 0 }]

    const arc = (a, b, up, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - up * 4 * k * (1 - k) })
    const reach = (dir) => ({ x: mid + dir * (half + 6 * S), y: top - rnd(48, 84) * S })
    function make(from, dir, x, t1) {
      const b = { x: x ?? mid + dir * half * rnd(0.35, 0.8), y: top - 5 * S }, to = reach(dir)
      const far = Math.abs(b.x - from.x) / half
      return { from, b, to, dir, up1: (t1 ? 6 : 26 + 22 * far) * S, up2: 16 * S, t1: t1 ?? 0.3 + 0.27 * far, t2: 0.2 + 0.3 * Math.abs(to.x - b.x) / half, hit: false }
    }
    const rest = (a) => ({ x: mid - a.dir * (half + 20 * S), y: top - 58 * S })

    function backdrop(p) {
      const s = g.createLinearGradient(0, 0, 0, H)
      s.addColorStop(0, p.top); s.addColorStop(1, p.low)
      g.fillStyle = s; g.fillRect(0, 0, W, H)
      g.fillStyle = p.sun; g.beginPath(); g.arc(mid + half * 0.52, H - 128 * S, 74 * S, 0, 7); g.fill()
      for (const [h, amp, ph, a] of [[64, 20, 0.6, 0.35], [36, 15, 2.4, 0.6]]) {
        g.globalAlpha = a; g.fillStyle = p.hill; g.beginPath(); g.moveTo(0, H)
        for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, H - (h + amp * Math.sin(x / (170 * S) + ph) + amp * 0.5 * Math.sin(x / (71 * S) + ph * 3)) * S)
        g.lineTo(W, H); g.fill()
      }
      g.globalAlpha = 1
      // table
      g.fillStyle = p.ink
      for (const k of [-0.78, 0.78]) g.fillRect(mid + half * k - 3 * S, top, 6 * S, H - top)
      g.fillStyle = p.table; g.beginPath(); g.roundRect(mid - half, top, half * 2, 11 * S, 3 * S); g.fill()
      g.fillStyle = '#fff'; g.fillRect(mid - half, top, half * 2, 2.5 * S)
      g.fillRect(mid - 1.5 * S, top - 17 * S, 3 * S, 17 * S)
    }
    function limb(a, b, w, color) {
      g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke()
    }
    function robot(a) {
      const p = wipe ? wipe.to : sky, L = 56 * S
      const base = { x: mid - a.dir * (half + 66 * S), y: H - 44 * S }
      let dx = a.hand.x - base.x, dy = a.hand.y - base.y, d = Math.hypot(dx, dy)
      const m = Math.min(d, L * 1.98); dx *= m / d; dy *= m / d; d = m
      const hand = { x: base.x + dx, y: base.y + dy }
      const h = Math.sqrt(Math.max(0, L * L - d * d / 4))
      const elbow = { x: base.x + dx / 2 + a.dir * (dy / d) * h, y: base.y + dy / 2 - a.dir * (dx / d) * h }
      // pedestal
      g.fillStyle = p.ink; g.beginPath(); g.roundRect(base.x - 21 * S, H - 32 * S, 42 * S, 40 * S, 5 * S); g.fill()
      g.fillStyle = '#e3e6ea'; g.beginPath(); g.roundRect(base.x - 13 * S, H - 48 * S, 26 * S, 18 * S, 5 * S); g.fill()
      // paddle, tilted into the shot
      g.save(); g.translate(hand.x, hand.y); g.rotate(a.dir * (0.16 + 0.55 * a.swing))
      g.fillStyle = '#7b4a2a'; g.fillRect(-2.5 * S, -4 * S, 5 * S, 15 * S)
      g.fillStyle = p.paddle; g.beginPath(); g.ellipse(0, -15 * S, 5.5 * S, 15 * S, 0, 0, 7); g.fill()
      g.restore()
      limb(base, elbow, 17 * S, '#fff'); limb(elbow, hand, 12 * S, '#eef0f3')
      for (const [q, r] of [[base, 8], [elbow, 7.5], [hand, 5]]) {
        g.fillStyle = p.ink; g.beginPath(); g.arc(q.x, q.y, r * S, 0, 7); g.fill()
        g.fillStyle = p.sun; g.beginPath(); g.arc(q.x, q.y, r * 0.45 * S, 0, 7); g.fill()
      }
    }
    function draw() {
      backdrop(sky)
      if (wipe) { g.save(); g.beginPath(); g.arc(wipe.x, top, wipe.r, 0, 7); g.clip(); backdrop(wipe.to); g.restore() }
      arms.forEach(robot)
      trail.forEach((q, i) => { g.globalAlpha = 0.5 * i / trail.length; g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y, 6 * S * i / trail.length, 0, 7); g.fill() })
      for (const r of rings) { g.globalAlpha = 1 - r.t / 0.5; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, top, (6 + 60 * r.t) * S, (2 + 14 * r.t) * S, 0, 0, 7); g.stroke() }
      g.globalAlpha = 1
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, 6.5 * S, 0, 7); g.fill()
      g.strokeStyle = 'rgba(20,24,40,.35)'; g.lineWidth = 1; g.stroke()
    }
    function setup() {
      const d = Math.min(2, devicePixelRatio || 1)
      W = canvas.clientWidth; H = canvas.clientHeight
      canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0)
      S = W < 720 ? 0.74 : 1.12
      mid = W / 2; half = Math.min(330, W / 2 - 104 * S); top = H - 62 * S
      for (const a of arms) a.hand = rest(a)
      ball = reach(-1); shot = make(ball, 1); clock = 0; trail = []; rings = []
      if (quiet) ball = arc(shot.from, shot.b, shot.up1, 0.5)
      draw()
    }
    function tick(now) {
      const dt = Math.min(0.034, (now - prev) / 1000); prev = now; clock += dt
      if (!shot.hit && clock >= shot.t1) {
        shot.hit = true; rings.push({ x: shot.b.x, t: 0 })
        if (next) { if (wipe) sky = wipe.to; wipe = { to: next, x: shot.b.x, r: 0, t: 0 }; next = null }
      }
      if (clock >= shot.t1 + shot.t2) {
        arms[shot.dir > 0 ? 1 : 0].swing = 1
        shot = make(shot.to, -shot.dir); clock = 0
      }
      ball = clock < shot.t1 ? arc(shot.from, shot.b, shot.up1, clock / shot.t1) : arc(shot.b, shot.to, shot.up2, (clock - shot.t1) / shot.t2)
      trail.push(ball); if (trail.length > 16) trail.shift()
      rings = rings.filter((r) => (r.t += dt) < 0.5)
      for (const a of arms) {
        const mine = a.dir !== shot.dir, r = rest(a)
        const goal = mine ? { x: shot.to.x - a.dir * 9 * S, y: shot.to.y + 15 * S } : { x: r.x + a.dir * 34 * S * a.swing, y: r.y - 16 * S * a.swing }
        const k = 1 - Math.exp(-dt * (mine ? 11 : 16))
        a.hand = { x: a.hand.x + (goal.x - a.hand.x) * k, y: a.hand.y + (goal.y - a.hand.y) * k }
        a.swing *= Math.exp(-dt * 6)
      }
      if (wipe) {
        wipe.t += dt / 0.75
        wipe.r = Math.hypot(Math.max(wipe.x, W - wipe.x), H) * (1 - (1 - Math.min(1, wipe.t)) ** 3)
        if (wipe.t >= 1) { sky = wipe.to; wipe = null }
      }
      draw()
      raf = seen ? requestAnimationFrame(tick) : 0
    }
    function strike(x) { const dir = x > mid ? 1 : -1; shot = make(ball, dir, x, 0.2); clock = 0 }
    change = (i) => {
      if (quiet || !raf) { sky = skies[i]; wipe = next = null; return draw() }
      next = skies[i]; strike(mid + half * (-0.72 + 0.36 * i || 0.1))
    }
    canvas.onpointerdown = (e) => { if (!quiet) strike(Math.max(mid - half + 9, Math.min(mid + half - 9, e.offsetX))) }

    setup(); shown = active
    const ro = new ResizeObserver(() => { if (canvas.clientWidth !== W) setup() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !raf && !quiet) raf = requestAnimationFrame((t) => { prev = t; tick(t) })
    })
    io.observe(canvas)
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf) }
  })
  $effect(() => { const i = active; if (change && i !== shown) { shown = i; change(i) } })
</script>

<div class:tall>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  <p aria-hidden="true" style:color={skies[active].ink}>Rudra Naresh</p>
</div>

<style>
  div { position: relative; height: 200px; overflow: hidden; transition: height 0.52s cubic-bezier(0.65, 0, 0.35, 1); }
  div.tall { height: 400px; }
  canvas { position: absolute; left: 0; bottom: 0; width: 100%; height: 400px; cursor: pointer; }
  p { position: absolute; inset: 40px 0 auto; margin: 0; text-align: center; font-size: clamp(3.2rem, 9vw, 7rem); line-height: 1; letter-spacing: -0.035em; pointer-events: none; opacity: 0; transform: translateY(-24px); transition: opacity 0.3s, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
  .tall p { opacity: 1; transform: none; }
  @media (max-width: 720px) { div { height: 150px; } div.tall, canvas { height: 300px; } p { top: 34px; } }
  @media (prefers-reduced-motion: reduce) { div, p { transition: none; } }
</style>
