<script>
  import { reveal } from './reveal.js'
  const posts = [
    { slug: 'so101', img: 'demos/so101.jpg', title: 'Training a robot arm inside a world model, and catching it cheating',
      line: 'The model said the box rose 49 cm. It never moved. How the cheat works, and three fixes.' },
    { slug: 'dreamdesk', img: 'work/dreamdesk.jpg', title: 'An agent that learns a model of an app it has never seen',
      line: 'What worked, what failed, and the scaling test that narrowly missed.' },
    { slug: 'computer-use', img: 'work/computer-use.jpg', title: 'Where should an agent click?',
      line: 'A small model trained on free labels, and when to trust the accessibility tree.' },
  ]
</script>

<h1>Long versions, with the failures left in</h1>
<ul>
  {#each posts as p, i}
    <li use:reveal={i * 70}>
      <a href="#/blog/{p.slug}">
        <img src={p.img} alt="" width="1280" height="720" />
        <span><h2>{p.title}</h2><p>{p.line}</p></span>
      </a>
    </li>
  {/each}
</ul>

<style>
  ul { list-style: none; margin: clamp(36px, 5vw, 60px) 0 0; padding: 0; display: grid; gap: 34px; }
  a { display: grid; grid-template-columns: minmax(0, 280px) minmax(0, 1fr); gap: clamp(20px, 4vw, 48px); align-items: center; text-decoration: none; }
  img { width: 100%; height: auto; aspect-ratio: 16/9; object-fit: cover; border-radius: 4px; transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) { a:hover img { transform: scale(1.03) rotate(-0.6deg); } }
  h2 { font-size: 1.55rem; color: var(--ball); }
  p { margin-top: 10px; color: var(--soft); }
  @media (max-width: 680px) { a { grid-template-columns: 1fr; gap: 16px; } }
</style>
