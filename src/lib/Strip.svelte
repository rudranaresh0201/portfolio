<script>
  // A row of clips and pictures at one height, each with a caption. Click one to enlarge it.
  import { reveal } from './reveal.js'
  let { items, h = 280 } = $props()
  let open = $state(-1), box
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
  function play(v) {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !quiet ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 })
    io.observe(v)
    return { destroy: () => io.disconnect() }
  }
  const show = (i) => { open = (i + items.length) % items.length; if (!box.open) box.showModal() }
</script>

<div class="strip" style:--h="{h}px" use:reveal>
  {#each items as it, i}
    <figure style:--r={it.r} class:paper={it.paper}>
      <button onclick={() => show(i)} aria-label="Enlarge: {it.cap}">
        {#if it.v}
          <!-- svelte-ignore a11y_media_has_caption -->
          <video use:play src="{it.v}.mp4" poster="{it.v}.jpg" muted loop playsinline preload="none"></video>
        {:else}<img src={it.i} alt={it.cap} loading="lazy" />{/if}
      </button>
      <figcaption>{it.cap}</figcaption>
    </figure>
  {/each}
</div>

<dialog bind:this={box} aria-label="Enlarged view" onclose={() => (open = -1)} onclick={(e) => e.target === box && box.close()} onkeydown={(e) => { if (e.key === 'ArrowRight') show(open + 1); if (e.key === 'ArrowLeft') show(open - 1) }}>
  {#if open >= 0}
    {@const it = items[open]}
    <!-- svelte-ignore a11y_media_has_caption -->
    {#if it.v}{#key open}<video src="{it.v}.mp4" poster="{it.v}.jpg" muted loop playsinline autoplay={!quiet} controls></video>{/key}
    {:else}<img src={it.i} alt={it.cap} />{/if}
    <div><p>{it.cap}</p>{#if items.length > 1}<button onclick={() => show(open - 1)}>Previous</button><button onclick={() => show(open + 1)}>Next</button>{/if}<button onclick={() => box.close()}>Close</button></div>
  {/if}
</dialog>

<style>
  .strip { display: flex; flex-wrap: wrap; gap: 18px 12px; margin-top: 22px; }
  figure { margin: 0; flex: var(--r) 1 0; min-width: min(100%, calc(var(--h) * var(--r) * 0.62)); max-width: calc(var(--h) * var(--r)); }
  figure button { all: unset; display: block; width: 100%; aspect-ratio: var(--r); cursor: zoom-in; overflow: hidden; border-radius: 3px; background: var(--tint); }
  figure button:focus-visible { outline: 2px solid var(--hot); outline-offset: 3px; }
  figure img, figure video { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
  figure button:hover > * { transform: scale(1.025); }
  .paper button { background: #fff; box-shadow: inset 0 0 0 1px var(--line); }
  .paper img { object-fit: contain; padding: 8px; }
  figcaption { margin-top: 7px; font-size: 1rem; line-height: 1.35; font-style: italic; color: var(--soft); }
  dialog { border: 0; padding: 0; background: none; max-width: 94vw; max-height: 94vh; color: #fff; }
  dialog::backdrop { background: rgba(8, 12, 24, 0.9); }
  dialog img, dialog video { max-width: 94vw; max-height: 80vh; min-width: min(70vw, 900px); object-fit: contain; margin: auto; background: #fff; }
  dialog video { background: #000; }
  dialog div { display: flex; gap: 20px; padding: 12px 2px; align-items: baseline; }
  dialog p { margin-right: auto; }
  dialog button { background: none; border: 0; padding: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
  @media (max-width: 600px) { figure { max-width: none; } }
</style>
