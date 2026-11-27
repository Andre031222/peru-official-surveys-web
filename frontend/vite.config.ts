import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// One code base, two sites: VITE_SITE=analysis builds faperu.analysis.
const site = process.env.VITE_SITE === 'analysis' ? 'analysis' : 'faperu';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// A single-page app served by the Rust backend: every route that is
			// not a file falls back to 200.html, and the data comes from /api.
			adapter: adapter({ pages: `build/${site}`, fallback: '200.html', precompress: true })
		})
	],
	server: {
		// During development the API runs apart (cargo run) on port 8099.
		proxy: { '/api': 'http://127.0.0.1:8099' }
	}
});
