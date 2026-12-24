<script>
  import { reveal } from './reveal.js'
  import Clip from './Clip.svelte'
</script>

<div class="top">
  <img src="me/portrait.jpg" alt="Rudra sitting by a fountain, smiling" />
  <div>
    <h1>When I’m not training robots, I’m at the table</h1>
    <p>I captain VJTI’s table tennis team, and we won gold at Enthusia 2026. That’s why there is a table at the top of this page, and why two of my robots play the game.</p>
    <p>I also bowl, eat a lot of dosa, and play the piano.</p>
    <p class="links">
      <a href="mailto:rudranaresh2018@gmail.com">Email me</a>
      <a href="https://github.com/rudranaresh0201" target="_blank" rel="noopener">GitHub</a>
      <a href="https://linkedin.com/in/rudra-naresh-790751321" target="_blank" rel="noopener">LinkedIn</a>
    </p>
  </div>
</div>

<div class="wall">
  <div class="wide" use:reveal><Clip src="me/tt" w={1280} h={800} alt="A table tennis rally" /></div>
  <div use:reveal={70}><img src="me/medal.jpg" alt="Rudra with a gold medal at Enthusia 2026" loading="lazy" style="object-position: 50% 22%" /></div>
  <div use:reveal><Clip src="me/cricket" w={720} h={900} alt="Bowling in a park" pos="70% 50%" /></div>
  <div use:reveal={70}><img src="me/dosa-1.jpg" alt="Three cone dosas on a table" loading="lazy" /></div>
  <div use:reveal={140}><img src="me/food-kulcha.jpg" alt="A stuffed kulcha with chole and onions" loading="lazy" /></div>
</div>

<style>
  .top { display: grid; grid-template-columns: minmax(0, 280px) minmax(0, 1fr); gap: clamp(28px, 5vw, 72px); align-items: center; }
  .top img { width: 100%; height: auto; border-radius: 4px; }
  p { margin-top: 18px; max-width: 54ch;  }
  .links { display: flex; flex-wrap: wrap; gap: 26px;  }
  .wall { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: clamp(180px, 22vw, 250px); gap: 12px; margin-top: clamp(44px, 6vw, 80px); }
  .wall > div { min-height: 0; }
  .wide { grid-column: span 2; }
  .wall img { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; }
  @media (max-width: 720px) {
    .top { grid-template-columns: 1fr; }
    .top img { max-width: 260px; }
    .wall { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 46vw; }
  }
</style>
