<script>
  let { title, when, links = [], children } = $props()
</script>
<article>
  <header><h3>{title}</h3><span>{when}</span></header>
  {@render children()}
  {#if links.length}<p class="links">{#each links as [l, h]}<a href={h} target={h.startsWith('http') ? '_blank' : undefined} rel="noopener">{l}</a>{/each}</p>{/if}
</article>
<style>
  article { margin-top: 74px; }
  header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 18px; }
  h3 { font-size: 1.75rem; }
  span { font-style: italic; color: var(--soft); }
  article :global(> p) { max-width: 39em; margin-top: 14px; }
  .links { display: flex; gap: 22px; }
</style>
