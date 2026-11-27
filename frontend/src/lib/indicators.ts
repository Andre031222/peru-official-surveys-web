// The seven ready indicators of faperu.analysis and the official INEI 2024
// figures they reproduce (README of faperu.analysis, sources in
// fpa_indicators()$source).
import { Briefcase, HeartPulse, House, Tractor } from '@lucide/svelte';

export const INDICATORS = [
	{ id: 'pobreza_monetaria', icon: House, survey: 'ENAHO', fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Pobreza monetaria', en: 'Monetary poverty', inei: 27.6, ours: 27.58, split: 'urbana 24,8 · rural 39,3', source: 'INEI, nota de prensa del 8 de mayo de 2025' },
	{ id: 'pobreza_extrema', icon: House, survey: 'ENAHO', fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Pobreza extrema', en: 'Extreme poverty', inei: 5.5, ours: 5.5, split: '', source: 'INEI, nota de prensa del 8 de mayo de 2025' },
	{ id: 'desempleo', icon: Briefcase, survey: 'EPEN', fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Desempleo abierto', en: 'Open unemployment', inei: 5.6, ours: 5.57, split: '', source: 'INEI, Informe técnico Empleo Nacional 2024' },
	{ id: 'informalidad', icon: Briefcase, survey: 'EPEN', fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Empleo informal', en: 'Informal employment', inei: 70.9, ours: 70.95, split: '', source: 'INEI, Informe técnico Empleo Nacional 2024' },
	{ id: 'anemia_6_35', icon: HeartPulse, survey: 'ENDES', fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Anemia 6 a 35 meses (OMS 2024)', en: 'Anaemia 6-35 months (WHO 2024)', inei: 35.3, ours: 35.33, split: 'urbana 31,2 · rural 44,7', source: 'INEI, Indicadores PPR ENDES 2024' },
	{ id: 'anemia_6_35_rm363', icon: HeartPulse, survey: 'ENDES', fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Anemia 6 a 35 meses (RM 363-2022)', en: 'Anaemia 6-35 months (RM 363-2022)', inei: 43.7, ours: 43.74, split: 'urbana 40,2 · rural 51,9', source: 'INEI, Indicadores PPR ENDES 2024' },
	{ id: 'mujeres_productoras', icon: Tractor, survey: 'ENA', fg: 'text-chart-4', tint: 'bg-chart-4/12', es: 'Mujeres productoras', en: 'Women farm producers', inei: 31.5, ours: 31.46, split: '', source: 'INEI, Productores agropecuarios ENA 2022-2024' }
];

export const BANDS = [
	{ q: 'muy buena', en: 'very good', cv: '< 5 %', w: 100, bar: 'bg-chart-1' },
	{ q: 'buena', en: 'good', cv: '5–10 %', w: 75, bar: 'bg-chart-2' },
	{ q: 'aceptable', en: 'acceptable', cv: '10–15 %', w: 50, bar: 'bg-chart-4' },
	{ q: 'referencial', en: 'reference only', cv: '> 15 %', w: 25, bar: 'bg-chart-5' }
];
