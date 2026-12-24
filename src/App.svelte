<script>
  import { tick } from 'svelte'
  import { cubicInOut } from 'svelte/easing'
  import Scene from './lib/Scene.svelte'
  import Tabs from './lib/Tabs.svelte'
  import Project from './lib/Project.svelte'
  import Intro from './lib/Intro.svelte'
  import Writing from './lib/Writing.svelte'
  import Experience from './lib/Experience.svelte'
  import Me from './lib/Me.svelte'
  import ComputerUse from './posts/ComputerUse.svelte'
  import Dreamdesk from './posts/Dreamdesk.svelte'
  import So101 from './posts/So101.svelte'
  import { computer, robots } from './lib/projects.js'

  const tabs = [
    { href: '#/', label: 'Computer use', color: '#dd4b0c' },
    { href: '#/robots', label: 'Robots', color: '#1d5fd0' },
    { href: '#/writing', label: 'Writing', color: '#0b7f5c' },
    { href: '#/experience', label: 'Experience', color: '#8338b0' },
    { href: '#/me', label: 'Me', color: '#cf2457' },
  ]
  const posts = { 'computer-use': ComputerUse, dreamdesk: Dreamdesk, so101: So101 }

  function read() {
    const path = location.hash.replace(/^#/, '') || '/'
    const slug = path.match(/^\/blog\/([\w-]+)/)?.[1]
    if (slug) return posts[slug] ? { key: path, tab: 2, post: posts[slug] } : { key: '/writing', tab: 2 }
    if (path === '/work') return { key: '/experience', tab: 3 }   // address used by the old site
    const i = tabs.findIndex((t) => t.href === '#' + path)
    return { key: tabs[Math.max(0, i)].href.slice(1), tab: Math.max(0, i) }
  }
  let route = $state.raw(read())
  $effect(() => document.documentElement.style.setProperty('--ball', tabs[route.tab].color))
  let dir = 1, left = 0
  const kept = {}

  async function change() {
    const next = read()
    if (next.key === route.key) return
    dir = next.tab !== route.tab ? Math.sign(next.tab - route.tab) : next.post ? 1 : -1
    left = scrollY
    kept[route.key] = left
    const back = !next.post && route.post ? kept[next.key] ?? 0 : 0
    route = next
    await tick()
    scrollTo({ top: back, behavior: 'instant' })
  }

  const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  // The old page keeps its scroll position while it slides away.
  function slide(node, { leaving = false }) {
    const d = dir, y = leaving ? left : 0
    if (quiet()) return { duration: 0 }
    return {
      duration: 520, easing: cubicInOut,
      css: (t, u) => `transform: translate3d(${(leaving ? -d : d) * u * 100}vw, ${-y}px, 0)`,
    }
  }
</script>

<svelte:window onhashchange={change} />

<Scene active={route.tab} tall={route.key === '/'} />
<Tabs {tabs} active={route.tab} home={route.key === '/'} />

<main>
  {#key route.key}
    <div class="panel" in:slide={{}} out:slide={{ leaving: true }}>
      {#if route.post}
        {@const Post = route.post}
        <Post />
      {:else if route.tab === 0}
        <Intro />
        <div class="projects">
          {#each computer as p, i}<Project {p} color={tabs[i].color} />{/each}
        </div>
      {:else if route.tab === 1}
        <h1>Robots, all in simulation so far</h1>
        <div class="projects">
          {#each robots as p, i}<Project {p} color={tabs[(i + 1) % 5].color} />{/each}
        </div>
      {:else if route.tab === 2}
        <Writing />
      {:else if route.tab === 3}
        <Experience />
      {:else}
        <Me />
      {/if}
    </div>
  {/key}
</main>

<style>
  main { display: grid; overflow-x: clip; }
  .panel { grid-area: 1 / 1; min-width: 0; width: 100%; max-width: var(--wide); margin: 0 auto; padding: clamp(28px, 4vw, 44px) var(--gutter) 110px; }
  .panel :global(h1) { font-size: clamp(1.9rem, 3.6vw, 2.6rem); max-width: 22em; }
  .projects { display: grid; gap: clamp(48px, 6vw, 68px); margin-top: clamp(36px, 5vw, 56px); }
</style>
