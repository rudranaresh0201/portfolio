<script>
  let { tabs, active, home } = $props()
  let away = $state(false)
  // The name moves into the bar once the big one has scrolled off.
  function track() { away = scrollY > 150 }
</script>

<svelte:window onscroll={track} />
<header>
  <div>
    <a class="name" class:hide={home && !away} href="#/">Rudra Naresh</a>
    <nav aria-label="Sections">
      {#each tabs as t, i}
        <a href={t.href} aria-current={i === active ? 'page' : undefined}>{t.label}</a>
      {/each}
    </nav>
  </div>
</header>

<style>
  header { position: sticky; top: 0; z-index: 5; background: var(--paper); }
  div { max-width: var(--wide); margin: 0 auto; padding: 14px var(--gutter) 12px; display: flex; justify-content: space-between; align-items: baseline; gap: 6px 32px; }
  a { text-decoration: none; white-space: nowrap; }
  .name { font-size: 1.35rem; transition: opacity 0.25s, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .hide { opacity: 0; transform: translateY(8px); }
  .hide:focus-visible { opacity: 1; }
  nav { display: flex; gap: clamp(18px, 2.6vw, 30px); }
  nav a { color: var(--soft); padding: 4px 0; background: linear-gradient(var(--ball), var(--ball)) 0 100% / 0 2px no-repeat; transition: background-size 0.35s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s; }
  nav a:hover { color: var(--text); background-size: 100% 2px; }
  nav a[aria-current] { color: var(--ball); background-size: 100% 2px; }
  @media (max-width: 720px) {
    div { display: block; }
    .name { display: block; }
    .hide { display: none; }
    nav { gap: 8px; justify-content: space-between; margin-top: 4px; font-size: 1.06rem; }
  }
</style>
