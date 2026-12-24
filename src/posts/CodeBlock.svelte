<script>let { label, children } = $props()</script>
<figure><pre><code>{@render children()}</code></pre>{#if label}<figcaption>{label}</figcaption>{/if}</figure>
<style>pre { margin: 0; padding: 18px 20px; overflow-x: auto; background: var(--tint); border-radius: 4px; font: 0.86rem/1.6 ui-monospace, 'SFMono-Regular', Menlo, monospace; }</style>
