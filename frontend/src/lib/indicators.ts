// The seven ready indicators of faperu and the official INEI figures they
// reproduce, for the latest year (scripts/site_images.R writes
// indicators.json from fa_indicator(); sources from fa_indicators()$source).
import { Briefcase, HeartPulse, House, Tractor } from '@lucide/svelte';
import data from '#lib/data/indicators.json';

type Row = { id: string; year: number; by: string; domain: string; estimate: number; official: number | null; source: string | null };
const rows = data.rows as Row[];
const pick = (id: string, by: string, domain?: string) =>
	rows.find((r) => r.id === id && r.year === data.year && r.by === by && (!domain || r.domain === domain));
const fmt = (v: number) => v.toFixed(1).replace('.', ',');
// "urbana 23,4 · rural 35,5" where INEI published the split.
const split = (id: string) =>
	(['urban', 'rural'] as const)
		.map((d) => ({ d, r: pick(id, 'area', d) }))
		.filter((x) => x.r && x.r.official !== null)
		.map((x) => `${x.d === 'urban' ? 'urbana' : 'rural'} ${fmt(x.r!.official!)}`)
		.join(' · ');
// The source string, without the address, for the card.
const label = (s: string | null) => (s ?? '').replace(/,?\s*https?:\/\/\S+$/, '');

export const META = [
	{ id: 'pobreza_monetaria', icon: House, survey: 'ENAHO', fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Pobreza monetaria', en: 'Monetary poverty' },
	{ id: 'pobreza_extrema', icon: House, survey: 'ENAHO', fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Pobreza extrema', en: 'Extreme poverty' },
	{ id: 'desempleo', icon: Briefcase, survey: 'EPEN', fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Desempleo abierto', en: 'Open unemployment' },
	{ id: 'informalidad', icon: Briefcase, survey: 'EPEN', fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Empleo informal', en: 'Informal employment' },
	{ id: 'anemia_6_35', icon: HeartPulse, survey: 'ENDES', fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Anemia 6 a 35 meses (OMS 2024)', en: 'Anaemia 6-35 months (WHO 2024)' },
	{ id: 'anemia_6_35_rm363', icon: HeartPulse, survey: 'ENDES', fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Anemia 6 a 35 meses (RM 363-2022)', en: 'Anaemia 6-35 months (RM 363-2022)' },
	{ id: 'mujeres_productoras', icon: Tractor, survey: 'ENA', fg: 'text-chart-4', tint: 'bg-chart-4/12', es: 'Mujeres productoras', en: 'Women farm producers' }
];

export const INDICATORS = META.map((m) => {
	const n = pick(m.id, 'national');
	return { ...m, ours: n?.estimate ?? NaN, inei: n?.official ?? NaN, split: split(m.id), source: label(n?.source ?? null) };
});

export const BANDS = [
	{ q: 'muy buena', en: 'very good', cv: '< 5 %', w: 100, bar: 'bg-chart-1' },
	{ q: 'buena', en: 'good', cv: '5–10 %', w: 75, bar: 'bg-chart-2' },
	{ q: 'aceptable', en: 'acceptable', cv: '10–15 %', w: 50, bar: 'bg-chart-4' },
	{ q: 'referencial', en: 'reference only', cv: '> 15 %', w: 25, bar: 'bg-chart-5' }
];
