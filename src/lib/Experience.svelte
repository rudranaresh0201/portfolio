<h1>Where I’ve worked</h1>

<section>
  <figure>
    <img src="shots/elevar-n8n-claims.jpg" alt="The claims workflow in n8n, a long chain of more than sixty connected steps" loading="lazy" />
    <figcaption>One of the workflows: filing claims with couriers.</figcaption>
  </figure>
  <div>
    <h2>Elevar Sports</h2>
    <p class="role">Agentic AI and automation intern, Mumbai. June to November 2026.</p>
    <p>I built 50+ n8n workflows that automate a sports brand’s order operations end to end: failed deliveries, reships and claims. A person signs off before anything irreversible.</p>
    <p>I also shipped a customer-support chatbot on WhatsApp that is live for two brands, and six games for marketing.</p>
  </div>
</section>

<section class="plain">
  <div>
    <h2>4Seer Technologies</h2>
    <p class="role">Software engineering intern, remote. May to July 2026.</p>
    <p>I delivered two tested FastAPI services and ran release testing for an Australian client’s connectivity platform.</p>
  </div>
</section>

<style>
  section { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 60px); align-items: start; margin-top: clamp(34px, 5vw, 52px); }
  section.plain { grid-template-columns: minmax(0, 1fr); }
  figure { margin: 0; }
  img { width: 100%; height: auto; border-radius: 4px; }
  figcaption { margin-top: 10px; font-size: 1rem; color: var(--soft); }
  h2 { font-size: 1.8rem; color: var(--ball); }
  p { margin-top: 10px; max-width: 60ch; }
  .role { color: var(--soft); margin-top: 8px; }
  @media (max-width: 860px) { section { grid-template-columns: minmax(0, 1fr); } }
</style>
