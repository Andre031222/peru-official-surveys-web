<script lang="ts">
	import { CircleCheck, FileCheck, Files, Scale, ShieldCheck } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { spotlight } from '#lib/spotlight.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import CountUp from '#lib/components/CountUp.svelte';
	import data from '#lib/data/validation.json';
	import { METHODS } from '#lib/methods.ts';
	import CopyButton from '#lib/components/CopyButton.svelte';

	// How we know faperu is right: four checks, from the file to the figure,
	// and the full table of official INEI figures it reproduces
	// (faperu/data-raw/validation.R; scripts/site_validation.py copies it here).
	type Row = { indicator: string; survey: string; year: number; domain: string; unit: string; faperu: number; inei: number; match: boolean; source: string };
	const rows = data.rows as Row[];
	const total = rows.length;
	const ok = rows.filter((r) => r.match).length;

	const NAMES: Record<string, [string, string]> = {
		pobreza_monetaria: ['Pobreza monetaria', 'Monetary poverty'],
		pobreza_extrema: ['Pobreza extrema', 'Extreme poverty'],
		brecha_pobreza: ['Brecha de pobreza', 'Poverty gap'],
		severidad_pobreza: ['Severidad de pobreza', 'Poverty severity'],
		gasto_real: ['Gasto real por persona', 'Real spending per person'],
		ingreso_real: ['Ingreso real por persona', 'Real income per person'],
		desempleo: ['Desempleo abierto', 'Open unemployment'],
		informalidad: ['Empleo informal', 'Informal employment'],
		anemia_6_35: ['Anemia infantil (OMS 2024)', 'Child anaemia (WHO 2024)'],
		anemia_6_35_rm363: ['Anemia infantil (RM 363-2022)', 'Child anaemia (RM 363-2022)'],
		mujeres_productoras: ['Mujeres productoras', 'Women producers'],
		dependencia_economica: ['Dependencia económica de las mujeres', 'Women’s economic dependence'],
		poblacion_censada: ['Población censada, Censo 2017', 'Census population, 2017'],
		matricula_publica: ['Matrícula pública, Censo Educativo 2025', 'Public enrolment, School Census 2025']
	};
	const surveys = [...new Set(rows.map((r) => r.survey))];
	// Department codes 01-25, as INEI numbers them.
	const DEP: Record<string, string> = Object.fromEntries(['Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'].map((n, i) => [String(i + 1).padStart(2, '0'), n]));
	DEP['15LM'] = 'Lima Metropolitana';
	DEP['15RL'] = 'Región Lima';
	const groups = Object.keys(NAMES)
		.map((id) => {
			const r = rows.filter((x) => x.indicator === id);
			return { id, r, ok: r.filter((x) => x.match).length, years: (() => { const a = Math.min(...r.map((x) => x.year)), b = Math.max(...r.map((x) => x.year)); return a === b ? `${a}` : `${a}–${b}`; })(), survey: r[0]?.survey ?? '' };
		})
		.filter((g) => g.r.length);

	let open = $state<string | null>(null);
	const LEVEL: Record<string, [string, string]> = {
		total: ['Total', 'Total'], basica_regular: ['Básica regular', 'Regular basic'], inicial_escolarizada: ['Inicial escolarizada', 'Pre-school'],
		inicial_no_escolarizada: ['Inicial no escolarizada', 'Non-school pre-school'], primaria: ['Primaria', 'Primary'], secundaria: ['Secundaria', 'Secondary'],
		basica_alternativa: ['Básica alternativa', 'Alternative basic'], basica_especial: ['Básica especial', 'Special basic'], tecnico_productiva: ['Técnico-productiva', 'Technical'],
		superior_no_universitaria: ['Superior no universitaria', 'Non-university higher'], pedagogica: ['Pedagógica', 'Teacher training'], tecnologica: ['Tecnológica', 'Technological'], artistica: ['Artística', 'Arts']
	};
	const dom1 = (d: string): string => {
		const [lv, ar] = d.split(':');
		if (ar) return `${L(LEVEL[lv] ?? [lv, lv])} · ${dom1(ar === 'total' ? 'national' : ar)}`;
		return dom(d);
	};
	const dom = (d: string) => ({ national: tr('Nacional', 'National'), urban: tr('Urbana', 'Urban'), rural: tr('Rural', 'Rural'), men: tr('Hombres', 'Men'), women: tr('Mujeres', 'Women') })[d] ?? DEP[d] ?? d;
	const val = (r: Row, v: number, extra = 0) => (r.unit === 'people' ? i18n.num(v, 0) : r.unit === 'soles' ? `S/ ${i18n.num(v, extra)}` : `${i18n.num(v, 1 + extra)} %`);
	const label = (s: string) => s.replace(/,?\s*https?:\/\/\S+$/, '');
	const url = (s: string) => s.match(/https?:\/\/\S+$/)?.[0];

	const layers = $derived([
		{ i: ShieldCheck, t: tr('El archivo es el del INEI', 'The file is INEI’s'), d: tr('Cada descarga se compara con su huella SHA-256. Si el INEI cambia un archivo, faperu lo nota.', 'Each download is checked against its SHA-256 fingerprint. If INEI replaces a file, faperu notices.'), n: 1161, u: tr('módulos con huella', 'modules with fingerprint') },
		{ i: Files, t: tr('Se lee igual en todo formato', 'It reads the same in every format'), d: tr('Los mismos módulos leídos en Stata, SPSS y CSV dan los mismos valores.', 'The same modules read from Stata, SPSS and CSV give the same values.'), n: 757, u: tr('archivos comparados', 'files compared') },
		{ i: Scale, t: tr('El diseño es el de la ficha técnica', 'The design is the technical sheet’s'), d: tr('Factor, estrato y conglomerado de cada encuesta, revisados en las fichas técnicas del INEI.', "Weight, strata and cluster of each survey, checked against INEI's technical sheets."), n: 7, u: tr('encuestas con diseño revisado', 'surveys with checked design') },
		{ i: FileCheck, t: tr('Las cifras son las publicadas', 'The figures are the published ones'), d: tr('Cada indicador listo se calcula de nuevo y se compara con la cifra que imprimió el INEI.', 'Each ready indicator is computed again and compared with the figure INEI printed.'), n: total, u: tr('cifras oficiales comparadas', 'official figures compared') }
	]);

	const L = (x: [string, string]) => (i18n.lang === 'es' ? x[0] : x[1]);
	// The same procedure for every figure.
	const PROCEDURE = $derived([
		[tr('Bajar el módulo oficial', 'Download the official module'), tr('fa_read() baja el archivo del portal del INEI y comprueba su huella SHA-256.', 'fa_read() downloads the file from the INEI portal and checks its SHA-256 fingerprint.')],
		[tr('Elegir a quién se mide', 'Pick who is measured'), tr('Se filtra la población del indicador, igual que en la ficha técnica: por ejemplo, niñas y niños de 6 a 35 meses.', 'The indicator’s population is kept, as in the technical sheet: for example, children 6 to 35 months.')],
		[tr('Construir la variable', 'Build the variable'), tr('Con las variables del cuestionario y la misma definición del INEI (abajo, una por una).', 'With the questionnaire variables and INEI’s own definition (below, one by one).')],
		[tr('Aplicar el diseño muestral', 'Apply the sampling design'), tr('fa_design() pone el factor de expansión, el estrato y el conglomerado de la encuesta.', 'fa_design() sets the survey’s weight, strata and cluster.')],
		[tr('Estimar', 'Estimate'), tr('fa_estimate() calcula la cifra con el paquete survey, con su error estándar y su coeficiente de variación.', 'fa_estimate() computes the figure with the survey package, with its standard error and coefficient of variation.')],
		[tr('Comparar al decimal publicado', 'Compare at the published decimal'), tr('Se redondea como imprimió el INEI (un decimal, soles enteros o el conteo exacto) y se compara con el documento oficial, citado con su enlace.', 'It is rounded as INEI printed it (one decimal, whole soles or the exact count) and compared with the official document, cited with its link.')]
	]);

	const PENDING: { s: string; tag: [string, string]; d: [string, string] }[] = [
		{ s: 'ENUT 2024', tag: ['No se puede', 'Not possible'], d: ['El INEI publica el tiempo diario por actividad, pero los microdatos públicos no traen el diario de tiempos: el capítulo 600 solo tiene un campo de observaciones.', 'INEI publishes daily time by activity, but the public microdata carry no time diary: chapter 600 holds only an observations field.'] },
		{ s: 'ENAPRES 2024', tag: ['Aún no cuadra', 'Not matching yet'], d: ['Victimización urbana de 15 años y más: el INEI publica 27,1 %. Lo más cercano que obtenemos es 26,5 % (sin vandalismo); con vandalismo, 29,6 %. Falta la lista exacta de delitos que usa el INEI.', 'Urban victimisation, 15 and over: INEI publishes 27.1%. Our closest is 26.5% (without vandalism); with it, 29.6%. INEI’s exact list of crimes is missing.'] },
		{ s: 'ENARES 2024', tag: ['Nota', 'Note'], d: ['Las 27 estimaciones y los casos coinciden; el error estándar y el intervalo difieren en 0,1 a 0,2 puntos porque el INEI no publica el estrato de esta encuesta.', 'The 27 estimates and sample sizes match; standard errors and intervals differ by 0.1 to 0.2 points because INEI publishes no stratum for this survey.'] },
		{ s: 'EEA 2024', tag: ['Sin cifra', 'No figure'], d: ['No encontramos una tabla de resultados publicada; además, la EEA 2024 mide el año económico 2023.', 'No published results table was found; the EEA 2024 also measures the economic year 2023.'] }
	];

	const code = `install.packages("faperu", repos = c("https://faperu.ftorres.org/r",\n                                    "https://cloud.r-project.org"))\nlibrary(faperu)\nfa_indicator("brecha_pobreza", 2025, by = "area")   # columna official = cifra del INEI\n\n# el reporte completo, desde el código fuente del paquete:\n# Rscript data-raw/validation.R`;
</script>

<svelte:head><title>{tr('Validación', 'Validation')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-3 sm:pt-4">
	<div class="max-w-3xl">
		<p class="eyebrow">{tr('Validación', 'Validation')}</p>
		<h1 class="mt-3 text-4xl tracking-tight text-balance sm:text-6xl">{tr('¿Cómo sabemos que faperu da bien las cifras?', 'How do we know faperu gets the figures right?')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
			{tr(
				'No pedimos que nos creas: lo comprobamos en cuatro pasos, del archivo a la cifra final, y publicamos cada comparación para que puedas repetirla.',
				'We do not ask you to trust us: we check it in four steps, from the file to the final figure, and publish every comparison so you can repeat it.'
			)}
		</p>
	</div>

	<!-- The big result -->
	<div class="mt-10 flex flex-wrap items-end gap-x-10 gap-y-4 border-y-2 border-foreground py-6">
		<p class="font-[family-name:var(--font-display)] text-6xl font-bold tracking-tight sm:text-7xl"><CountUp value={ok} /><span class="text-muted-foreground"> / {total}</span></p>
		<p class="max-w-md pb-2 text-muted-foreground">{tr(`cifras oficiales del INEI y del MINEDU reproducidas al decimal publicado (los conteos de los censos, exactos), de ${groups.length} indicadores y ${surveys.length} fuentes: ${surveys.join(', ')}.`, `official INEI and MINEDU figures reproduced at the published decimal (census counts exactly), from ${groups.length} indicators and ${surveys.length} sources: ${surveys.join(', ')}.`)}</p>
	</div>

	<!-- Four layers -->
	<ol class="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
		{#each layers as l, i (l.t)}
			<li use:spotlight class="flex flex-col rounded-[1.5rem] border bg-card p-6">
				<div class="flex items-center justify-between">
					<span class="grid size-10 place-items-center rounded-xl bg-faperu-soft text-faperu"><l.i class="size-5" /></span>
					<span class="text-sm font-semibold text-muted-foreground">{tr('Paso', 'Step')} {i + 1}</span>
				</div>
				<h2 class="mt-4 text-xl tracking-tight">{l.t}</h2>
				<p class="mt-2 flex-1 text-sm text-muted-foreground">{l.d}</p>
				<p class="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold"><CountUp value={l.n} /></p>
				<p class="text-xs text-muted-foreground">{l.u}</p>
			</li>
		{/each}
	</ol>

	<!-- The procedure -->
	<h2 class="mt-16 text-2xl tracking-tight sm:text-3xl">{tr('Cómo comparamos cada cifra', 'How each figure is compared')}</h2>
	<p class="mt-2 max-w-2xl text-muted-foreground">{tr('El mismo procedimiento para todas, escrito en el código del paquete y repetido por sus pruebas automáticas.', 'The same procedure for all of them, written in the package code and repeated by its automatic tests.')}</p>
	<ol class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each PROCEDURE as p, i (i)}
			<li class="flex gap-3 rounded-2xl border bg-card p-4">
				<span class="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
				<span><strong class="block font-semibold">{p[0]}</strong><span class="text-sm text-muted-foreground">{p[1]}</span></span>
			</li>
		{/each}
	</ol>

	<!-- The table -->
	<h2 class="mt-16 text-2xl tracking-tight sm:text-3xl">{tr('Cada cifra, frente a la del INEI', 'Every figure, against INEI’s')}</h2>
	<p class="mt-2 max-w-2xl text-muted-foreground">{tr('Abre un indicador para ver año por año la cifra de faperu, la del INEI y el documento oficial de donde sale.', 'Open an indicator to see, year by year, faperu’s figure, INEI’s and the official document it comes from.')}</p>
	<div class="mt-6 divide-y overflow-hidden rounded-[1.5rem] border bg-card">
		{#each groups as g (g.id)}
			<div>
				<button type="button" onclick={() => (open = open === g.id ? null : g.id)} aria-expanded={open === g.id} class="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-muted">
					<span class="min-w-0 flex-1 font-semibold">{i18n.lang === 'es' ? NAMES[g.id][0] : NAMES[g.id][1]} <span class="ml-1 text-xs font-medium text-muted-foreground">{g.survey} {g.years}</span></span>
					<span class="inline-flex items-center gap-1.5 rounded-full bg-ok/10 px-3 py-1 text-sm font-medium text-ok tabular-nums"><CircleCheck class="size-4" />{g.ok}/{g.r.length}</span>
				</button>
				{#if open === g.id}
					{@const m = METHODS[g.id]}
					{#if m}
						<dl class="grid gap-x-8 gap-y-3 border-t bg-faperu-soft/40 px-5 py-5 text-sm sm:grid-cols-2">
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('A quién mide', 'Who it measures')}</dt><dd class="mt-0.5">{L(m.who)}</dd></div>
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('Qué calcula', 'What it computes')}</dt><dd class="mt-0.5">{L(m.what)}</dd></div>
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('Variables', 'Variables')}</dt><dd class="mt-0.5 font-mono text-xs">{m.vars}</dd></div>
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('Peso · estrato · conglomerado', 'Weight · strata · cluster')}</dt><dd class="mt-0.5 font-mono text-xs">{m.design}</dd></div>
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('Datos', 'Data')}</dt><dd class="mt-0.5">{L(m.module)}</dd></div>
							<div><dt class="text-xs font-semibold text-muted-foreground">{tr('Repítelo en R', 'Repeat it in R')}</dt><dd class="mt-0.5 flex items-center gap-2"><code class="min-w-0 truncate rounded-lg bg-code px-2 py-1 font-mono text-xs">{m.code}</code><CopyButton text={m.code} /></dd></div>
						</dl>
					{/if}
					<div class="overflow-x-auto border-t bg-background/50">
						<table class="w-full min-w-[40rem] text-sm">
							<thead class="text-left text-xs text-muted-foreground">
								<tr><th class="px-5 py-2 font-medium">{tr('Año', 'Year')}</th><th class="px-3 py-2 font-medium">{tr('Ámbito', 'Domain')}</th><th class="px-3 py-2 text-right font-medium">faperu</th><th class="px-3 py-2 text-right font-medium">INEI</th><th class="px-3 py-2 font-medium">{tr('Fuente', 'Source')}</th></tr>
							</thead>
							<tbody>
								{#each [...g.r].sort((a, b) => b.year - a.year) as r (r.year + r.domain)}
									<tr class="border-t">
										<td class="px-5 py-1.5 font-semibold tabular-nums">{r.year}</td>
										<td class="px-3 py-1.5">{dom1(r.domain)}</td>
										<td class="px-3 py-1.5 text-right tabular-nums">{val(r, r.faperu, 1)}</td>
										<td class="px-3 py-1.5 text-right tabular-nums">{val(r, r.inei)} {#if r.match}<CircleCheck class="ml-1 inline size-3.5 text-ok" />{/if}</td>
										<td class="max-w-[18rem] truncate px-3 py-1.5 text-xs text-muted-foreground">{#if url(r.source)}<a class="hover:text-foreground hover:underline" href={url(r.source)} title={label(r.source)}>{label(r.source)}</a>{:else}{label(r.source)}{/if}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		{/each}
	</div>

	<!-- Not reproduced yet -->
	<h2 class="mt-16 text-2xl tracking-tight sm:text-3xl">{tr('Lo que todavía no reproducimos', 'What we do not reproduce yet')}</h2>
	<p class="mt-2 max-w-2xl text-muted-foreground">{tr('Lo decimos tal cual: estas fuentes aún no tienen una cifra comprobada, y esta es la razón de cada una.', 'Said plainly: these sources have no checked figure yet, and this is why.')}</p>
	<div class="mt-6 grid gap-3 md:grid-cols-2">
		{#each PENDING as p (p.s)}
			<div class="rounded-2xl border border-dashed bg-card p-5">
				<p class="flex items-center justify-between gap-2"><strong class="font-semibold">{p.s}</strong><span class="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{L(p.tag)}</span></p>
				<p class="mt-2 text-sm text-muted-foreground">{L(p.d)}</p>
			</div>
		{/each}
	</div>

	<!-- Repeat it -->
	<div class="mt-16 grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
		<div>
			<h2 class="text-2xl tracking-tight sm:text-3xl">{tr('Compruébalo tú mismo', 'Check it yourself')}</h2>
			<p class="mt-2 text-muted-foreground">{tr('Cada indicador devuelve, junto a su estimación, la cifra del INEI y la fuente. El reporte completo se genera con un solo script del repositorio y las pruebas del paquete repiten la comparación en cada cambio.', 'Each indicator returns INEI’s figure and source next to its estimate. The full report comes from one script in the repository, and the package tests repeat the comparison on every change.')}</p>
			<a href="https://github.com/Andre031222/peru-official-surveys-r/blob/main/VALIDATION.md" class="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]">{tr('Ver el reporte en GitHub', 'See the report on GitHub')}</a>
		</div>
		<CodeBlock title="R" {code} />
	</div>
</section>
