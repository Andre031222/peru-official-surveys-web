// The one faperu site: getting the data and analysing it, as in the package.
// The address comes from VITE_FAPERU_URL at build time.

import { DOCS, INSTALL, INSTALL_GITHUB, REPO } from './api.ts';

export type SiteId = 'faperu';
export const SITE: SiteId = 'faperu';

const url = (v: string | undefined, fallback: string) => (v && v.length ? v : fallback);

export const site = {
	id: 'faperu' as SiteId,
	name: 'faperu',
	version: '0.4.6',
	tone: 'faperu' as const,
	url: url(import.meta.env.VITE_FAPERU_URL, 'https://faperu.ftorres.org'),
	repo: REPO,
	docs: DOCS,
	install: INSTALL,
	github: INSTALL_GITHUB,
	nav: [
		{ href: '/', es: 'Inicio', en: 'Home' },
		{ href: '/guide', es: 'Guía', en: 'Guide' },
		{ href: '/analysis', es: 'Analizar', en: 'Analyse' },
		{ href: '/indicators', es: 'Indicadores', en: 'Indicators' },
		{ href: '/validation', es: 'Validación', en: 'Validation' },
		{ href: '/sources', es: 'Fuentes', en: 'Sources' },
		{ href: '/explore', es: 'Explorar datos', en: 'Explore data' },
		{ href: '/reference', es: 'Funciones', en: 'Reference' }
	]
};
