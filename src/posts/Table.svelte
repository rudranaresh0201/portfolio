<script>let { head, rows, caption } = $props()</script>
<figure>
  <div>
    <table>
      <thead><tr>{#each head as h}<th>{h}</th>{/each}</tr></thead>
      <tbody>{#each rows as r}<tr>{#each r as c}<td>{c}</td>{/each}</tr>{/each}</tbody>
    </table>
  </div>
  {#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>
<style>
  div { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 1.05rem; line-height: 1.35; font-variant-numeric: tabular-nums; }
  th, td { padding: 11px 12px; text-align: right; border-bottom: 1px solid var(--line); vertical-align: baseline; }
  th:first-child, td:first-child { text-align: left; padding-left: 0; }
  th { font-weight: 600; color: var(--soft); }
</style>
