<script>
  import { onMount } from 'svelte'
  import { replay } from './replay.js'
  let canvas, a, b, live = $state(null), scene = $state(0)
  const says = ['A world-action model imagines the next moment out of noise, and the arm acts it out. I trained a small network to pick the noise.', 'A robot behind a web page: every click on the page moves the arm. A script is clicking here. Teaching a model to do it is what I’m working on.']
  const names = ['World-action model', 'Computer use']
  onMount(() => {
    let gone = false, r
    replay(canvas, [a, b], { quiet: matchMedia('(prefers-reduced-motion: reduce)').matches, onscene: (i) => (scene = i) }).then((x) => { r = x; gone ? r?.stop() : (live = r) }).catch(() => {})
    return () => { gone = true; r?.stop() }
  })
</script>

<div class="hero">
  <canvas bind:this={canvas} aria-label="A recorded run of my simulated robot arm. {says[scene]}"></canvas>
  <div class="film" class:page={scene === 1}>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video bind:this={a} class:on={scene === 0} src="live/dream.mp4" poster="live/dream.jpg" muted playsinline preload="auto" width="480" height="432" aria-label="What the model imagines"></video>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video bind:this={b} class:on={scene === 1} src="live/page.mp4" poster="live/page.jpg" muted playsinline preload="auto" width="960" height="540" aria-label="The robot page, with the cursor clicking"></video>
    <p>{scene ? 'the page' : 'what the model imagines (thinking time cut)'}</p>
  </div>
  <div class="cap">
    <p>{says[scene]} <span>Drag to turn it.</span></p>
    {#if live}<div>{#each names as n, i}<button aria-pressed={scene === i} onclick={() => live.go(i)}>{n}</button>{/each}</div>{/if}
  </div>
</div>

<style>
  .hero { position: relative; background: var(--night); height: clamp(420px, 66vh, 660px); overflow: hidden; }
  canvas { width: 100%; height: 100%; display: block; cursor: grab; touch-action: pan-y; }
  canvas:active { cursor: grabbing; }
  .film { position: absolute; left: var(--pad); top: 44%; translate: 0 -50%; width: min(29vw, 400px); pointer-events: none; transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1); }
  .film.page { width: min(42vw, 600px); }
  .film video { display: none; width: 100%; height: auto; border-radius: 3px; }
  .film video.on { display: block; }
  .film p { margin-top: 8px; color: #93a1c6; font-style: italic; font-size: 1rem; }
  .cap { position: absolute; inset: auto var(--pad) 18px; display: flex; justify-content: space-between; align-items: end; gap: 10px 40px; color: #c6d0ea; font-size: 1.05rem; line-height: 1.4; pointer-events: none; }
  .cap p { max-width: 44em; }
  .cap span { color: #93a1c6; }
  .cap div { display: flex; gap: 20px; pointer-events: auto; }
  button { background: none; border: 0; padding: 4px 0; cursor: pointer; color: #93a1c6; white-space: nowrap; border-bottom: 2px solid transparent; }
  button:hover, button[aria-pressed='true'] { color: #fff; }
  button[aria-pressed='true'] { border-color: #ff9d2e; }
  @media (max-width: 759px) {
    .hero { height: 640px; }
    .film, .film.page { top: 18px; left: 50%; translate: -50% 0; }
    .film { width: 50vw; } .film.page { width: calc(100vw - 2 * var(--pad)); }
    .cap { flex-direction: column; align-items: start; font-size: 0.98rem; }
  }
</style>
