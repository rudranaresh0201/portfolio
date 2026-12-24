<script>
  import { reveal } from './reveal.js'
  import data from './data.json'
</script>

<figure use:reveal>
  <dl>{#each data.imbench as [name, runs]}
    <dt>{name}</dt><dd aria-label="{runs.split('1').length - 1} of 50">{#each runs as r}<i class:no={r === '0'}></i>{/each}<b>{runs.split('1').length - 1}</b></dd>
  {/each}</dl>
  <figcaption>All 600 tests. Each square is one start the code had never seen: blue worked, orange failed.</figcaption>
</figure>

<style>
  figure { margin: 26px 0 0; max-width: 800px; }
  dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 5px 16px; margin: 0; align-items: center; }
  dt { line-height: 1.2; font-size: 1.05rem; } dd { margin: 0; display: flex; align-items: center; gap: 2px; }
  i { flex: 1; max-width: 11px; aspect-ratio: 1; background: #1747a6; } i.no { background: #f0803c; }
  b { font-weight: 500; margin-left: 10px; width: 1.4em; }
  figcaption { margin-top: 12px; font-size: 1rem; font-style: italic; color: var(--soft); }
  @media (max-width: 600px) { dl { grid-template-columns: 1fr; gap: 2px; } dt { margin-top: 7px; } dd { gap: 1px; } }
</style>
