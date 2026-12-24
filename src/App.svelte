<script>
  import { onMount, tick } from 'svelte'
  import { cubicInOut } from 'svelte/easing'
  import Hero from './lib/Hero.svelte'
  import Story from './lib/Story.svelte'
  import ComputerUse from './posts/ComputerUse.svelte'
  import Dreamdesk from './posts/Dreamdesk.svelte'
  import So101 from './posts/So101.svelte'

  const posts = { 'computer-use': ComputerUse, dreamdesk: Dreamdesk, so101: So101 }
  const tabs = [['computer-use', 'Computer use'], ['robots', 'Robots'], ['writing', 'Writing'], ['experience', 'Experience'], ['me', 'Me']]
  const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const old = { work: 'experience', projects: 'computer-use' }   // addresses used by earlier versions

  function read() {
    const [, a, b] = location.hash.match(/^#\/?([\w-]+)?\/?([\w-]+)?/) ?? []
    if (a === 'blog') return posts[b] ? { post: b } : { to: 'writing' }
    return { to: old[a] ?? (tabs.some(([id]) => id === a) ? a : null) }
  }
  const first = read()
  let post = $state(first.post ?? null), here = $state(first.post ? 'writing' : null)
  let kept = 0

  async function change() {
    const r = read(), was = post
    if (r.post) { if (!was) kept = scrollY; post = r.post; here = 'writing'; await tick(); scrollTo({ top: 0, behavior: 'instant' }); return }
    post = null; await tick()
    const el = r.to && document.getElementById(r.to)
    if (el) el.scrollIntoView({ behavior: was || quiet() ? 'instant' : 'smooth' })
    else scrollTo({ top: was ? kept : 0, behavior: was || quiet() ? 'instant' : 'smooth' })
  }
  // The underline follows the section you are reading.
  function track() {
    if (post) return
    let now = null
    for (const [id] of tabs) if (document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.4) now = id
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) now = 'me'
    here = now
  }
  onMount(() => { if (first.to) setTimeout(() => document.getElementById(first.to)?.scrollIntoView({ behavior: 'instant' }), 60) })
  const turn = (node, { from }) => ({ duration: quiet() ? 0 : 420, easing: cubicInOut, css: (t, u) => `opacity:${t}; transform: translateX(${from * u * 60}px)` })
</script>

<svelte:window onhashchange={change} onscroll={track} />

{#if !post}<Hero />{/if}
<header>
  <div>
    <a class="name" href="#/">Rudra Naresh</a>
    <nav aria-label="Sections">{#each tabs as [id, label]}<a href="#/{id}" aria-current={here === id ? 'true' : undefined} onclick={() => location.hash === `#/${id}` && change()}>{label}</a>{/each}</nav>
  </div>
</header>
<main>
  {#if post}
    {@const Post = posts[post]}
    {#key post}<div in:turn={{ from: 1 }}><Post /></div>{/key}
  {:else}
    <div in:turn={{ from: -1 }}><Story /></div>
  {/if}
</main>
<footer><a href="mailto:rudranaresh2018@gmail.com">rudranaresh2018@gmail.com</a><span>Mumbai, 2026</span></footer>

<style>
  header { position: sticky; top: 0; z-index: 5; background: #fff; border-bottom: 1px solid var(--line); }
  header div { max-width: 1160px; margin: 0 auto; padding: 13px var(--pad) 11px; display: flex; justify-content: space-between; align-items: baseline; gap: 4px 30px; }
  header a { text-decoration: none; color: var(--soft); white-space: nowrap; }
  .name { color: var(--text); font-size: 1.25rem; font-weight: 550; }
  nav { display: flex; gap: clamp(16px, 2.6vw, 32px); }
  nav a { padding-bottom: 3px; background: linear-gradient(var(--hot), var(--hot)) 0 100% / 0 2px no-repeat; transition: background-size 0.4s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s; }
  nav a:hover { color: var(--text); }
  nav a[aria-current] { color: var(--text); background-size: 100% 2px; }
  main { overflow-x: clip; }
  footer { max-width: 1160px; margin: 110px auto 0; padding: 20px var(--pad) 44px; display: flex; justify-content: space-between; color: var(--soft); }
  @media (max-width: 760px) { header div { display: block; } nav { gap: 6px; justify-content: space-between; font-size: 1.02rem; margin-top: 4px; } }
</style>
