import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// Relative base, so the same build works at /portfolio/ and at a domain root.
export default defineConfig({ plugins: [svelte()], base: './' })
