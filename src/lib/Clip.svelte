<script>
  let { src, w, h, alt, pos = '50% 50%' } = $props()
  let paused = $state(false)
  let video

  // Plays only while on screen. Stays still for people who ask for less motion.
  function onscreen(node) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { paused = true; return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !paused) node.play().catch(() => {})
      else node.pause()
    }, { threshold: 0.3 })
    io.observe(node)
    return { destroy: () => io.disconnect() }
  }
  function toggle() {
    paused = !paused
    paused ? video.pause() : video.play()
  }
</script>

<button onclick={toggle} aria-label={(paused ? 'Play: ' : 'Pause: ') + alt}>
  <!-- svelte-ignore a11y_media_has_caption -->
  <video bind:this={video} use:onscreen src="{src}.mp4" poster="{src}.jpg" width={w} height={h}
    style:object-position={pos} muted loop playsinline preload="none"></video>
  {#if paused}<span aria-hidden="true"></span>{/if}
</button>

<style>
  button { all: unset; display: block; position: relative; cursor: pointer; width: 100%; height: 100%; }
  button:focus-visible { outline: 3px solid var(--ball); outline-offset: 4px; }
  video { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; background: var(--tint); }
  span {
    position: absolute; inset: 0; margin: auto; width: 64px; height: 64px; border-radius: 50%; background: var(--ball);
  }
  span::after {
    content: ''; position: absolute; inset: 0; margin: auto; width: 0; height: 0; translate: 3px 0;
    border: 12px solid transparent; border-left: 19px solid #fff; border-right: 0;
  }
</style>
