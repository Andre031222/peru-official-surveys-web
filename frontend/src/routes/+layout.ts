import { SITE } from '#lib/site.ts';

// Everything is rendered in the browser from the API; only the shell is static.
export const ssr = false;
export const prerender = false;

// Each site paints with its own colours (see app.css, .site-analysis).
if (typeof document !== 'undefined') document.documentElement.classList.add(`site-${SITE}`);
