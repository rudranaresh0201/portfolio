<script>
  // Every dot is one logged shot. The far half of the table, seen from above, net on the left.
  import { reveal } from './reveal.js'
  import data from './data.json'
  const K = 230, X = (m) => 8 + m * K, Y = (m) => 8 + (0.7625 - m) * K, INK = ['#d9480f', '#1747a6', '#0b7f5c']
  const views = [{ d: data.before, t: 'Before: aiming 85 cm past the net' }, { d: data.after, t: 'After: aiming 60 cm, inside the arm’s reach' }]
</script>

<figure use:reveal>
  <div>
    {#each views as v}
      <div>
        <h4>{v.t}</h4>
        <svg viewBox="0 0 {1.37 * K + 16} {1.525 * K + 16}" role="img" aria-label="{v.t}. Rings mark the three targets and dots mark where the balls landed.">
          <rect x="8" y="8" width={1.37 * K} height={1.525 * K} fill="#f3f6fd" stroke="#9fb3e2" /><line x1="8" x2={X(1.37)} y1={Y(0)} y2={Y(0)} stroke="#c9d5f1" /><line x1="8" x2="8" y1="4" y2={1.525 * K + 12} stroke="#1b1d22" stroke-width="3" />
          {#each v.d as g, i}
            {#each g.at as [x, y], j}<circle cx={X(Math.max(-0.03, Math.min(1.4, x)))} cy={Y(Math.max(-0.79, Math.min(0.79, y)))} r="3" fill={INK[i]} opacity="0.5" class="dot" style:--d="{j * 9}ms" />{/each}
            <circle cx={X(g.aim[0])} cy={Y(g.aim[1])} r="13" fill="none" stroke={INK[i]} stroke-width="2.5" />
          {/each}
        </svg>
      </div>
    {/each}
  </div>
  <figcaption>Every dot is a real logged shot, coloured by the target it was aimed at (the ring). The net is on the left. Controller tested alone, no agent.</figcaption>
</figure>

<style>
  figure { margin: 26px 0 0; max-width: 760px; }
  figure > div { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; }
  h4 { margin: 0 0 8px; font-weight: 500; font-size: 1.08rem; line-height: 1.3; }
  svg { width: 100%; display: block; }
  :global(.come) .dot { animation: land 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards; animation-delay: var(--d); }
  @keyframes land { from { opacity: 0; transform: translate(-34px, -20px); } }
  figcaption { margin-top: 10px; font-size: 1rem; line-height: 1.4; font-style: italic; color: var(--soft); }
  @media (max-width: 560px) { figure > div { grid-template-columns: 1fr; } }
</style>
