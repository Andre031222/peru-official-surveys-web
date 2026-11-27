// The function reference, written by scripts/site_reference.R from the
// installed package (the same text as ?fa_read in R).
import data from '#lib/data/reference.json';
import { highlightR } from './highlight.ts';

export type Topic = { name: string; title: string; aliases: string[]; html: string };
export type Group = { title: string; desc: string; topics: string[] };

export const VERSION: string = data.version;
export const TOPICS = data.topics as Record<string, Topic>;
export const GROUPS = data.groups as Group[];

// English names for the groups, which _pkgdown.yml writes in Spanish.
const GROUP_EN: Record<string, string> = {
	'Qué hay': "What there is",
	'Bajar y leer': 'Download and read',
	'Ubigeo y territorio': 'District codes and territory',
	'Diseño muestral': 'Survey design',
	'Censo 2017': '2017 Census',
	Estimar: 'Estimate',
	'Indicadores listos': 'Ready indicators',
	'Cruzar encuestas': 'Link surveys',
	'Mapas y tablas': 'Maps and tables',
	'Impresión, resumen y gráfico': 'Print, summary and plot',
	Paquete: 'Package'
};
export const groupTitle = (t: string, lang: 'es' | 'en') => (lang === 'en' ? (GROUP_EN[t] ?? t) : t);

// A topic by its name or by any of its aliases (print.fa_estimate, ...).
export function findTopic(name: string): Topic | undefined {
	if (TOPICS[name]) return TOPICS[name];
	return Object.values(TOPICS).find((t) => t.aliases.includes(name));
}

const unescape = (s: string) =>
	s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

// The Rd HTML, with R code highlighted and every faperu function linked to
// its own page.
export function renderTopic(html: string): string {
	let out = html.replace(/<pre><code class='language-R'>([\s\S]*?)<\/code><\/pre>/g, (_, code) => `<pre class="rd-code"><code>${highlightR(unescape(code))}</code></pre>`);
	out = out.replace(/<code>(fa_[a-z_]+)(\(\))?<\/code>/g, (m, fn, paren) => (findTopic(fn) ? `<a href="/reference/${findTopic(fn)!.name}"><code>${fn}${paren ?? ''}</code></a>` : m));
	return out;
}
