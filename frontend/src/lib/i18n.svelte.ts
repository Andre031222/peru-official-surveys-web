// Spanish first, English one click away. The choice is remembered in the
// browser when storage is available.

type Lang = 'es' | 'en';

const dict = {
	nav_home: { es: 'Inicio', en: 'Home' },
	nav_explore: { es: 'Explorar módulos', en: 'Explore modules' },
	nav_sources: { es: 'Fuentes', en: 'Sources' },
	nav_docs: { es: 'Documentación', en: 'Documentation' },
	hero_kicker: { es: 'Paquete de R · código abierto', en: 'R package · open source' },
	hero_title: {
		es: 'Las encuestas y censos oficiales del Perú, en tres líneas de R',
		en: "Peru's official surveys and censuses, in three lines of R"
	},
	hero_lead: {
		es: 'faperu descarga, verifica, lee y pondera diez fuentes oficiales con una sola forma de pedirlas. Pensado para economistas, investigadores de salud y educación y funcionarios que necesitan cifras correctas sin pelear con los archivos.',
		en: 'faperu downloads, verifies, reads and weights ten official sources, asked for one way. Built for economists, health and education researchers and public officials who need correct figures without fighting the files.'
	},
	install: { es: 'Instalar', en: 'Install' },
	explore_cta: { es: 'Buscar un módulo', en: 'Find a module' },
	copy: { es: 'Copiar', en: 'Copy' },
	copied: { es: 'Copiado', en: 'Copied' },
	stat_sources: { es: 'fuentes oficiales', en: 'official sources' },
	stat_modules: { es: 'módulos en el catálogo', en: 'modules in the catalog' },
	stat_verified: { es: 'verificados con SHA-256', en: 'verified with SHA-256' },
	stat_years: { es: 'años de datos', en: 'years of data' },
	verbs_title: { es: 'Cinco verbos para todas las fuentes', en: 'Five verbs for every source' },
	v_find: { es: 'Encontrar', en: 'Find' },
	v_find_d: { es: 'Fuentes, años y módulos, con sus formatos.', en: 'Sources, years and modules, with their formats.' },
	v_download: { es: 'Bajar', en: 'Download' },
	v_download_d: {
		es: 'En paralelo, reanudable y comprobado con SHA-256. Una página de error nunca entra a la caché.',
		en: 'Parallel, resumable and SHA-256 checked. An error page never enters the cache.'
	},
	v_read: { es: 'Leer', en: 'Read' },
	v_read_d: {
		es: 'Stata, SPSS, CSV o DBF; solo las columnas que pides, con tildes y ceros a la izquierda intactos.',
		en: 'Stata, SPSS, CSV or DBF; only the columns you ask for, with accents and leading zeros intact.'
	},
	v_weight: { es: 'Ponderar', en: 'Weight' },
	v_weight_d: {
		es: 'Diseño muestral verificado en las fichas técnicas del INEI, listo para el paquete survey.',
		en: "Survey design checked against INEI's technical sheets, ready for the survey package."
	},
	v_locate: { es: 'Ubicar', en: 'Locate' },
	v_locate_d: {
		es: 'Ubigeo armonizado al marco del Censo 2017, sin adivinar distritos padre.',
		en: 'Ubigeo harmonised to the 2017 Census frame, without guessing parent districts.'
	},
	sources_title: { es: 'Las diez fuentes', en: 'The ten sources' },
	design_yes: { es: 'diseño verificado', en: 'verified design' },
	census: { es: 'censo', en: 'census' },
	modules: { es: 'módulos', en: 'modules' },
	checked_title: { es: 'Cifras oficiales 2024 reproducidas', en: 'Official 2024 figures reproduced' },
	checked_lead: {
		es: 'Con faperu y su paquete compañero faperu.analysis se obtienen las mismas cifras que publica el INEI.',
		en: 'With faperu and its companion faperu.analysis you get the same figures INEI publishes.'
	},
	indicator: { es: 'Indicador', en: 'Indicator' },
	survey: { es: 'Encuesta', en: 'Survey' },
	perf_title: { es: 'Rápido donde importa', en: 'Fast where it matters' },
	perf_lead: {
		es: 'Leer 8 de las 1425 columnas del módulo de empleo de la ENAHO 2024 toma 0,7 s en vez de 11,6 s, con 93 MB de memoria en vez de 1,9 GB.',
		en: 'Reading 8 of the 1425 columns of the ENAHO 2024 employment module takes 0.7 s instead of 11.6 s, with 93 MB of memory instead of 1.9 GB.'
	},
	formats_title: { es: 'Mismos valores en todos los formatos', en: 'Same values in every format' },
	formats_lead: {
		es: '757 archivos de 8 encuestas comparados en Stata, SPSS y CSV: ninguno perdió ni partió filas.',
		en: '757 files of 8 surveys compared in Stata, SPSS and CSV: none lost or split a row.'
	},
	search_placeholder: {
		es: 'Busca por tema, módulo o código: pobreza, vivienda, empleo, anemia…',
		en: 'Search by topic, module or code: poverty, housing, employment…'
	},
	all_sources: { es: 'Todas las fuentes', en: 'All sources' },
	all_years: { es: 'Todos los años', en: 'All years' },
	all_formats: { es: 'Todos los formatos', en: 'All formats' },
	results: { es: 'resultados', en: 'results' },
	year: { es: 'Año', en: 'Year' },
	module: { es: 'Módulo', en: 'Module' },
	name: { es: 'Nombre', en: 'Name' },
	series: { es: 'Serie / periodo', en: 'Series / period' },
	formats: { es: 'Formatos', en: 'Formats' },
	get_code: { es: 'Código R', en: 'R code' },
	cols_label: { es: 'Variables a leer (opcional, separadas por comas)', en: 'Variables to read (optional, comma separated)' },
	more: { es: 'Ver más', en: 'Load more' },
	none: { es: 'Nada coincide con esa búsqueda.', en: 'Nothing matches that search.' },
	years: { es: 'Años', en: 'Years' },
	unit: { es: 'Unidad', en: 'Unit' },
	design: { es: 'Diseño muestral', en: 'Survey design' },
	weight: { es: 'Factor', en: 'Weight' },
	strata: { es: 'Estrato', en: 'Strata' },
	cluster: { es: 'Conglomerado', en: 'Cluster' },
	sources_doc: { es: 'Documento de respaldo', en: 'Supporting document' },
	modules_by_year: { es: 'Módulos por año', en: 'Modules by year' },
	see_modules: { es: 'Ver sus módulos', en: 'See its modules' },
	status: { es: 'Estado del catálogo', en: 'Catalog status' },
	not_published: { es: 'no publicado', en: 'not published' },
	independent: {
		es: 'faperu es independiente y no está afiliado al INEI ni al MINEDU. Nunca redistribuye microdatos: todo se baja de la fuente oficial.',
		en: 'faperu is independent and not affiliated with INEI or MINEDU. It never redistributes microdata: everything is downloaded from the official source.'
	},
	companion: { es: 'Paquete compañero', en: 'Companion package' },
	license: { es: 'Código bajo licencia MIT', en: 'Code under the MIT license' },
	error: { es: 'No se pudo cargar', en: 'Could not load' },
	loading: { es: 'Cargando…', en: 'Loading…' }
} satisfies Record<string, Record<Lang, string>>;

export type Key = keyof typeof dict;

function initial(): Lang {
	try {
		const saved = localStorage.getItem('faperu-lang');
		if (saved === 'es' || saved === 'en') return saved;
	} catch {
		/* storage blocked: fall through */
	}
	// The audience is mostly in Peru: Spanish unless the browser asks otherwise.
	return navigator.language && !navigator.language.startsWith('es') ? 'en' : 'es';
}

class I18n {
	lang = $state<Lang>(initial());

	t = (key: Key) => dict[key][this.lang];

	toggle = () => {
		this.lang = this.lang === 'es' ? 'en' : 'es';
		try {
			localStorage.setItem('faperu-lang', this.lang);
		} catch {
			/* not saved, still switched */
		}
		document.documentElement.lang = this.lang;
	};
}

export const i18n = new I18n();
