# rudranaresh0201.github.io/portfolio

Live: **https://rudranaresh0201.github.io/portfolio/**

Svelte 5 and Vite. No animation library, analytics or cookies.

- **The story** is in `src/lib/Story.svelte`; its clips are in `public/shots/` and `public/work/`.
- **The 3D replay** at the top is `src/lib/replay.js`, plain WebGL. It plays logged robot motion from `public/live/`.
- **The diagrams** (`Clocks`, `Landing`, `Tests`) are in `src/lib/`. `Landing` and `Tests` draw logged results from `src/lib/data.json`.
- **Tabs and routes** are in `src/App.svelte`; the posts are in `src/posts/`.
- Motion is switched off for visitors who ask for reduced motion.

`npm run dev` to edit, `npm run deploy` to build and publish.
