<script>
  import { onMount } from 'svelte'
  import { replay } from './replay.js'
  let canvas, live = $state(null), scene = $state(0)
  const says = ['A 22-shot rally between my two simulated arms, replayed from its log.', 'My own cricket shots, played by a simulated humanoid I trained.']
  onMount(() => {
    let gone = false, r
    replay(canvas, { quiet: matchMedia('(prefers-reduced-motion: reduce)').matches, onscene: (i) => (scene = i) }).then((x) => { r = x; gone ? r?.stop() : (live = r) }).catch(() => {})
    return () => { gone = true; r?.stop() }
  })
</script>

<div class="hero">
  <canvas bind:this={canvas} aria-label="A moving point cloud of my robots. {says[scene]}"></canvas>
  <div class="cap">
    <p>{says[scene]} <span>Drag to turn it.</span></p>
    {#if live}
      <div>
        <button aria-pressed={scene === 0} onclick={() => live.go(0)}>Table tennis</button>
        <button aria-pressed={scene === 1} onclick={() => live.go(1)}>Cricket</button>
      </div>
    {/if}
  </div>
</div>

<style>
  .hero { position: relative; background: var(--night); height: clamp(330px, 58vh, 600px); }
  canvas { width: 100%; height: 100%; display: block; cursor: grab; touch-action: pan-y; }
  canvas:active { cursor: grabbing; }
  .cap { position: absolute; inset: auto var(--pad) 18px; display: flex; justify-content: space-between; align-items: end; gap: 10px 30px; color: #c6d0ea; font-size: 1.05rem; line-height: 1.4; pointer-events: none; }
  .cap span { color: #93a1c6; }
  .cap div { display: flex; gap: 20px; pointer-events: auto; }
  button { background: none; border: 0; padding: 4px 0; cursor: pointer; color: #93a1c6; white-space: nowrap; border-bottom: 2px solid transparent; }
  button:hover, button[aria-pressed='true'] { color: #fff; }
  button[aria-pressed='true'] { border-color: #ff9d2e; }
  @media (max-width: 700px) { .cap { flex-direction: column; align-items: start; } }
</style>
