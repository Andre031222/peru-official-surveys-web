// The yearly series of the seven ready indicators, with the figure INEI
// published where there is one (scripts/site_series.py writes series.json).
import data from '#lib/data/series.json';
import { META } from './indicators.ts';

export type Point = { year: number; est: number; lo: number; hi: number; cv: number; n: number; inei: number | null; source: string | null };

const all = data as Record<string, Point[]>;

export const SERIES = META.filter((m) => all[m.id]?.length).map((m) => {
	const pts = all[m.id];
	const matched = pts.filter((p) => p.inei !== null);
	return {
		...m,
		points: pts,
		matched: matched.length,
		first: pts[0].year,
		last: pts[pts.length - 1].year,
		maxGap: Math.max(0, ...matched.map((p) => Math.abs(p.est - (p.inei as number))))
	};
});

export type Series = (typeof SERIES)[number];
export const TOTAL_MATCHED = SERIES.reduce((s, x) => s + x.matched, 0);
