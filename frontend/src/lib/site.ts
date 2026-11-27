// Which site this build is: faperu or faperu.analysis. Both come from the same
// code; `VITE_SITE=analysis npm run build` makes the second one. Each site has
// its own name, logo, colours, menu and address, and links to the other.

import { DOCS, DOCS_ANALYSIS, INSTALL, INSTALL_ANALYSIS, REPO, REPO_ANALYSIS } from './api.ts';

export type SiteId = 'faperu' | 'analysis';

export const SITE: SiteId = import.meta.env.VITE_SITE === 'analysis' ? 'analysis' : 'faperu';

const url = (v: string | undefined, fallback: string) => (v && v.length ? v : fallback);

export const SITES = {
	faperu: {
		id: 'faperu' as SiteId,
		name: 'faperu',
		version: '0.3.0',
		tone: 'faperu' as const,
		url: url(import.meta.env.VITE_FAPERU_URL, 'http://127.0.0.1:8099'),
		repo: REPO,
		docs: DOCS,
		github: INSTALL,
		cran: 'install.packages("faperu")',
		nav: [
			{ href: '/', es: 'Inicio', en: 'Home' },
			{ href: '/guide', es: 'Guía', en: 'Guide' },
			{ href: '/sources', es: 'Fuentes', en: 'Sources' },
			{ href: '/explore', es: 'Explorar datos', en: 'Explore data' }
		]
	},
	analysis: {
		id: 'analysis' as SiteId,
		name: 'faperu.analysis',
		version: '0.1.0',
		tone: 'analysis' as const,
		url: url(import.meta.env.VITE_ANALYSIS_URL, 'http://127.0.0.1:8098'),
		repo: REPO_ANALYSIS,
		docs: DOCS_ANALYSIS,
		github: INSTALL_ANALYSIS,
		cran: 'install.packages("faperu.analysis")',
		nav: [
			{ href: '/', es: 'Tablero', en: 'Dashboard' },
			{ href: '/indicators', es: 'Indicadores', en: 'Indicators' },
			{ href: '/guide', es: 'Guía', en: 'Guide' }
		]
	}
};

export const site = SITES[SITE];
export const sibling = SITES[SITE === 'faperu' ? 'analysis' : 'faperu'];
