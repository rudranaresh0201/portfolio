<script>let { src, poster, caption } = $props()</script>
<figure>
  <!-- svelte-ignore a11y_media_has_caption -->
  <video {src} {poster} controls playsinline preload="none"></video>
  <figcaption>{caption}</figcaption>
</figure>
<style>video { width: 100%; height: auto; border-radius: 4px; }</style>
