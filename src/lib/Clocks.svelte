<script>
  // Four seconds of midair at work: each part runs at its own speed.
  import { reveal } from './reveal.js'
  const X = (s) => 150 + s * 172
  const rows = [
    { y: 34, name: 'you', c: '#8a5a00', bars: [[0, 0.95], [2.55, 2.95]], say: ['“move it to Doing”', '“no, Done”'] },
    { y: 84, name: 'Claude', c: '#7a3aa8', bars: [[1, 2]], say: ['plans the steps'] },
    { y: 134, name: 'Holo', c: '#0b6e62', bars: [[2, 2.3], [3.5, 3.8]], say: ['finds it', ''] },
  ]
  const ticks = Array.from({ length: 27 }, (_, i) => 2.3 + i * 0.05).filter((s) => s < 2.9).concat(Array.from({ length: 5 }, (_, i) => 3.8 + i * 0.05))
</script>

<figure use:reveal>
  <div><svg viewBox="0 0 860 226" role="img" aria-label="A timeline. You speak, Claude plans for about a second, Holo takes 0.3 seconds to find the target, and the steering policy moves the mouse every 50 milliseconds until you interrupt.">
    {#each [0, 1, 2, 3, 4] as s}<line x1={X(s)} x2={X(s)} y1="14" y2="200" stroke="#e6e8ec" /><text x={X(s)} y="219" text-anchor="middle" class="t">{s} s</text>{/each}
    {#each rows as r}
      <text x="136" y={r.y + 19} text-anchor="end">{r.name}</text>
      {#each r.bars as [a, b], i}<rect x={X(a)} y={r.y} width={X(b) - X(a)} height="28" rx="3" fill={r.c} /><text x={X(b) + 8} y={r.y + 19} class="t">{r.say[i]}</text>{/each}
    {/each}
    <text x="136" y="196" text-anchor="end">mouse</text>
    {#each ticks as s}<rect x={X(s)} y="178" width="3" height="24" fill="#d9480f" />{/each}
    <text x={X(3.02)} y="195" class="t">holds still</text>
    <line class="now" x1="0" x2="0" y1="14" y2="204" stroke="#d9480f" stroke-width="1.5" />
  </svg></div>
  <figcaption>How one spoken task runs, as a sketch. The slow models think in seconds and the mouse moves every 50 ms, so it can stop the moment you say “no”.</figcaption>
</figure>

<style>
  figure { margin: 26px 0 0; max-width: 860px; }
  div { overflow-x: auto; }
  svg { display: block; width: 100%; min-width: 640px; font: 17px 'STIX Two Text Variable', Georgia, serif; }
  text { fill: var(--text); } .t { fill: var(--soft); font-size: 15px; }
  .now { animation: go 8s linear infinite; }
  @keyframes go { from { transform: translateX(150px); } to { transform: translateX(838px); } }
  figcaption { margin-top: 8px; font-size: 1rem; line-height: 1.4; font-style: italic; color: var(--soft); max-width: 44em; }
  @media (prefers-reduced-motion: reduce) { .now { display: none; } }
</style>
