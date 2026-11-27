// Everything is rendered in the browser from the API; only the shell is static.
export const ssr = false;
export const prerender = false;

if (typeof document !== 'undefined') document.documentElement.classList.add('site-faperu');
