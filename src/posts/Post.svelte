<script>
  let { title, date, children } = $props()
  // svelte-ignore state_referenced_locally
  const when = new Date(date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<article>
  <h1 class="t">{title}</h1>
  <p class="date">{when}</p>
  <div class="body">{@render children()}</div>
</article>

<style>
  article { max-width: 46rem; margin: 0 auto; padding: 52px 20px 40px; }
  .t { font-size: clamp(1.9rem, 4vw, 2.7rem);  }
  .date { margin-top: 16px; color: var(--soft); }
  .body { margin-top: 36px; line-height: 1.6; }
  .body :global(> * + *) { margin-top: 1.1em; }
  .body :global(h2) { font-size: 1.6rem; margin-top: 1.9em; }
  .body :global(ul), .body :global(ol) { padding-left: 1.3em; }
  .body :global(li + li) { margin-top: 0.6em; }
  .body :global(li::marker) { color: var(--ball); }
  .body :global(figure) { margin: 2em 0; }
  .body :global(figcaption) { margin-top: 10px; font-size: 1rem; line-height: 1.5; color: var(--soft); }
</style>
