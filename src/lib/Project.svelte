<script>
  import Clip from './Clip.svelte'
  import { reveal } from './reveal.js'
  let { p, color } = $props()
</script>

<article style:--ball={color}>
  <figure class:tall={p.w <= p.h} use:reveal>
    <div class="mat"><Clip src="work/{p.media}" w={p.w} h={p.h} alt={p.alt} /></div>
    <figcaption>{p.note}</figcaption>
  </figure>
  <div use:reveal={90}>
    <h2>{p.name}</h2>
    <p class="line">{p.line}</p>
    {#each p.points as t}<p class="more">{t}</p>{/each}
    {#if p.links.length}
      <p class="links">
        {#each p.links as [label, href]}
          <a {href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener">{label}</a>
        {/each}
      </p>
    {/if}
  </div>
</article>

<style>
  article { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 44px); align-items: start; }
  figure { margin: 0; }
  .mat { padding: clamp(10px, 1.6vw, 18px); border-radius: 12px; background: color-mix(in srgb, var(--ball) 24%, white); transition: background 0.3s; }
  .mat :global(button) { transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .mat:hover { background: color-mix(in srgb, var(--ball) 46%, white); }
    .mat:hover :global(button) { transform: scale(1.025) rotate(-0.6deg); }
  }
  .tall { max-width: 400px; }
  figcaption { margin-top: 8px; font-size: 1rem; color: var(--soft); }
  h2 { font-size: 1.8rem; margin-top: -4px; color: var(--ball); }
  .line { margin-top: 8px; }
  .more { margin-top: 10px; font-size: 1.0625rem; color: var(--soft); }
  .links { display: flex; flex-wrap: wrap; gap: 20px; margin-top: 14px; }
  @media (max-width: 760px) { article { grid-template-columns: minmax(0, 1fr); gap: 16px; } h2 { margin-top: 0; } }
</style>
