// Real department estimates for the latest year, written by scripts/site_images.R with
// faperu (estimate, 95% interval, CV and INEI quality band).
import povertyCsv from '#lib/data/map_poverty.csv?raw';
import anaemiaCsv from '#lib/data/map_anaemia.csv?raw';

export type Row = { code: string; name: string; est: number; lo: number; hi: number; cv: number; quality: string };

function parse(csv: string): Row[] {
	return csv
		.trim()
		.split('\n')
		.slice(1)
		.map((line) => {
			const f = line.split(',').map((x) => x.replace(/^"|"$/g, ''));
			return { code: f[0], name: f[1], est: +f[2], lo: +f[3], hi: +f[4], cv: +f[5], quality: f[6] };
		});
}

export const POVERTY = parse(povertyCsv);
export const ANAEMIA = parse(anaemiaCsv);

// INEI quality bands, best to worst, with their chart colour.
export const QUALITY = [
	{ q: 'muy buena', en: 'very good', color: 'var(--chart-1)' },
	{ q: 'buena', en: 'good', color: 'var(--chart-2)' },
	{ q: 'aceptable', en: 'acceptable', color: 'var(--chart-4)' },
	{ q: 'referencial', en: 'reference only', color: 'var(--chart-5)' }
];

export const qualityColor = (q: string) => QUALITY.find((b) => b.q === q)?.color ?? 'var(--muted-foreground)';

export const countByQuality = (rows: Row[]) => QUALITY.map((b) => ({ ...b, n: rows.filter((r) => r.quality === b.q).length }));
