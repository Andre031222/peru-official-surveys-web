// Client of the Rust API. Every call is a GET on /api.

export interface SurveySummary {
	id: string;
	acronym: string;
	name: string;
	agency: string;
	kind: string;
	from: number | null;
	to: number | null;
	years: number;
	modules: number;
	formats: string[];
	design: boolean;
	unit: string;
}

export interface SurveyDetail extends SurveySummary {
	source: string;
	status: string;
	ubigeo: string;
	year_list: number[];
	design_detail: {
		peso: string[];
		estrato: string[];
		conglomerado: string[];
		verificado: boolean;
		nota: string;
		documento: string[];
	};
	modules_by_year: [number, number][];
	documents: number;
}

export interface ModuleEntry {
	survey: string;
	acronym: string;
	year: number;
	series: string;
	period: string;
	module: string;
	name: string;
	formats: string[];
	verified: boolean;
	megabytes: number | null;
}

export interface ModulePage {
	total: number;
	limit: number;
	offset: number;
	items: ModuleEntry[];
}

export interface Stats {
	sources: number;
	surveys: number;
	years: number;
	modules: number;
	verified_modules: number;
	documents: number;
	first_year: number;
	last_year: number;
}

export interface Snippet {
	code: string;
	note: string | null;
}

async function get<T>(path: string, params: Record<string, string | number | undefined> = {}) {
	const q = new URLSearchParams();
	for (const [k, v] of Object.entries(params)) {
		if (v !== undefined && v !== '') q.set(k, String(v));
	}
	const url = `/api/${path}${q.size ? `?${q}` : ''}`;
	const res = await fetch(url);
	if (!res.ok) {
		const body = await res.json().catch(() => ({}));
		throw new Error(body.error ?? `HTTP ${res.status} on ${url}`);
	}
	return (await res.json()) as T;
}

export const api = {
	stats: () => get<Stats>('stats'),
	surveys: () => get<SurveySummary[]>('surveys'),
	survey: (id: string) => get<SurveyDetail>(`surveys/${encodeURIComponent(id)}`),
	modules: (p: { q?: string; survey?: string; year?: number; format?: string; limit?: number; offset?: number }) =>
		get<ModulePage>('modules', p),
	snippet: (p: {
		survey: string;
		year?: number;
		module?: string;
		series?: string;
		period?: string;
		cols?: string;
		format?: string;
	}) => get<Snippet>('snippet', p)
};

export const REPO = 'https://github.com/Andre031222/peru-official-surveys-r';
export const DOCS = '/docs/';
// The official route: faperu's own R repository, from any R or RStudio.
export const INSTALL = 'install.packages("faperu", repos = c("https://faperu.ftorres.org/r",\n                                    "https://cloud.r-project.org"))';
export const INSTALL_GITHUB = 'install.packages("remotes")\nremotes::install_github("Andre031222/peru-official-surveys-r")';
