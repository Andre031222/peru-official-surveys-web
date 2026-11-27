<script lang="ts">
	import {
		ArrowRight,
		ChartColumn,
		Database,
		FileCheck,
		Gauge,
		MapPin,
		Scale,
		ShieldCheck,
		Sparkles
	} from '@lucide/svelte';
	import { api, INSTALL, INSTALL_ANALYSIS, type Stats, type SurveySummary } from '#lib/api.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { meta } from '#lib/sources.ts';
	import Terminal from '#lib/components/Terminal.svelte';
	import CopyLine from '#lib/components/CopyLine.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import CountUp from '#lib/components/CountUp.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import outCatalog from '#lib/data/out_catalog.txt?raw';
	import outSurveys from '#lib/data/out_surveys.txt?raw';
	import outIndicator from '#lib/data/out_indicator.txt?raw';

	let stats = $state<Stats | null>(null);
	let sources = $state<SurveySummary[]>([]);

	$effect(() => {
		api.stats().then((s) => (stats = s)).catch(() => {});
		api.surveys().then((l) => (sources = l)).catch(() => {});
	});

	// The survey named in the title changes every couple of seconds.
	const names = ['ENAHO', 'ENDES', 'ENA', 'EPEN', 'ENAPRES', 'ENUT', 'ENARES', 'Censo 2017'];
	let word = $state(0);
	$effect(() => {
		const t = setInterval(() => (word = (word + 1) % names.length), 2200);
		return () => clearInterval(t);
	});

	const steps = [
		{ tab: '1 · fa_surveys', code: 'library(faperu)\nfa_surveys()', output: outSurveys },
		{ tab: '2 · fa_catalog', code: 'fa_catalog("enaho", 2024)', output: outCatalog },
		{
			tab: '3 · fpa_indicator',
			code: 'library(faperu.analysis)\nfpa_indicator("pobreza_monetaria", 2024, by = "department")',
			output: outIndicator
		}
	];

	const checked = [
		{ es: 'Pobreza monetaria', en: 'Monetary poverty', s: 'ENAHO', inei: 27.6, ours: 27.58 },
		{ es: 'Pobreza extrema', en: 'Extreme poverty', s: 'ENAHO', inei: 5.5, ours: 5.5 },
		{ es: 'Desempleo abierto', en: 'Open unemployment', s: 'EPEN', inei: 5.6, ours: 5.57 },
		{ es: 'Empleo informal', en: 'Informal employment', s: 'EPEN', inei: 70.9, ours: 70.95 },
		{ es: 'Anemia 6-35 meses (OMS 2024)', en: 'Anaemia 6-35 months (WHO 2024)', s: 'ENDES', inei: 35.3, ours: 35.33 },
		{ es: 'Anemia 6-35 meses (RM 363)', en: 'Anaemia 6-35 months (RM 363)', s: 'ENDES', inei: 43.7, ours: 43.74 },
		{ es: 'Mujeres productoras', en: 'Women farm producers', s: 'ENA', inei: 31.5, ours: 31.46 }
	];
</script>

<svelte:head>
	<title>faperu · {tr('Encuestas oficiales del Perú en R', "Peru's official surveys in R")}</title>
</svelte:head>

<!-- Hero -->
<section class="relative overflow-hidden border-b">
	<div
		class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)] opacity-60"
		aria-hidden="true"
	></div>
	<div class="relative mx-auto max-w-6xl px-4 pt-16 pb-20 text-center sm:pt-24">
		<div use:reveal class="mb-7 inline-flex items-center gap-3 rounded-full border bg-background py-1 pr-4 pl-1 text-sm">
			<div class="flex -space-x-2">
				{#each ['enaho', 'endes', 'ena', 'epen', 'escale'] as id (id)}
					{@const M = meta(id)}
					<span class="grid size-7 place-items-center rounded-full border-2 border-background bg-muted"><M.icon class="size-3.5" /></span>
				{/each}
			</div>
			<span class="text-muted-foreground">
				<strong class="text-foreground">{tr('10 fuentes oficiales', '10 official sources')}</strong> ·
				{stats ? i18n.num(stats.modules) : '3 092'} {tr('módulos', 'modules')}
			</span>
		</div>

		<h1 use:reveal={80} class="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
			{tr('Los microdatos oficiales del Perú,', "Peru's official microdata,")}
			<span class="block">
				<!-- Every name sits in the same grid cell, so the line keeps the width of the longest. -->
				<span class="inline-grid justify-items-end text-faperu" aria-live="off">
					{#each names as n, i (n)}
						<span class="col-start-1 row-start-1 transition-all duration-500 {i === word ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}" aria-hidden={i !== word}>{n}</span>
					{/each}
				</span>
				{tr('en tres líneas de R', 'in three lines of R')}
			</span>
		</h1>

		<p use:reveal={160} class="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
			{tr(
				'Dos paquetes de R que bajan, verifican, leen y ponderan diez encuestas y censos del INEI y el MINEDU, y los convierten en cifras con su error estándar, tablas y mapas. Para economistas, salubristas, educadores y funcionarios, no solo para estadísticos.',
				'Two R packages that download, verify, read and weight ten surveys and censuses from INEI and MINEDU, and turn them into figures with their standard error, tables and maps. For economists, health and education researchers and officials, not only statisticians.'
			)}
		</p>

		<div use:reveal={240} class="mt-9 flex flex-wrap items-center justify-center gap-3">
			<a href="/faperu" class="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
				{tr('Empezar con faperu', 'Get started')} <ArrowRight class="size-4" />
			</a>
			<a href="/explore" class="inline-flex h-11 items-center gap-2 rounded-lg border bg-background px-5 text-sm font-medium transition-colors hover:bg-muted">
				{tr('Explorar módulos', 'Explore modules')}
			</a>
		</div>

		<div use:reveal={320} class="mx-auto mt-14 max-w-4xl text-left">
			<Terminal {steps} />
		</div>
	</div>
</section>

<!-- Sources marquee -->
<section class="overflow-hidden border-b py-6" aria-label={tr('Fuentes', 'Sources')}>
	<div class="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
		{#each [...sources, ...sources] as s, i (s.id + i)}
			{@const M = meta(s.id)}
			<a href="/sources/{s.id}" class="flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors hover:bg-muted" aria-hidden={i >= sources.length} tabindex={i >= sources.length ? -1 : undefined}>
				<M.icon class="size-4 text-muted-foreground" />
				<strong>{s.acronym}</strong>
				<span class="text-muted-foreground">{i18n.lang === 'es' ? M.es : M.en}</span>
			</a>
		{/each}
	</div>
</section>

<!-- The two packages -->
<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle
		label={tr('Dos paquetes, un solo camino', 'Two packages, one path')}
		title={tr('De la encuesta a la cifra oficial', 'From the survey to the official figure')}
		mark={tr('cifra oficial', 'official figure')}
		lead={tr('faperu trae los datos; faperu.analysis los convierte en resultados. Se usan juntos o por separado.', 'faperu brings the data; faperu.analysis turns it into results. Use them together or on their own.')}
	/>
	<div class="grid gap-5 md:grid-cols-2">
		<a use:reveal href="/faperu" class="group flex min-w-0 flex-col rounded-xl border bg-card p-7 transition-colors hover:border-faperu/50">
			<div class="mb-5 flex items-center gap-3">
				<Logo class="size-11" />
				<div>
					<p class="text-xl font-semibold">faperu</p>
					<p class="text-sm text-muted-foreground">{tr('Trae los datos', 'Brings the data')}</p>
				</div>
			</div>
			<ul class="mb-6 grid flex-1 gap-2.5 text-sm">
				{#each [{ i: Database, t: tr('Catálogo de 10 fuentes y 3 092 módulos', 'Catalog of 10 sources and 3,092 modules') }, { i: ShieldCheck, t: tr('Descarga en paralelo, comprobada con SHA-256', 'Parallel download, SHA-256 checked') }, { i: FileCheck, t: tr('Lee Stata, SPSS, CSV y DBF, solo las columnas que pides', 'Reads Stata, SPSS, CSV and DBF, only the columns you ask for') }, { i: Scale, t: tr('Diseño muestral verificado, listo para survey', 'Verified survey design, ready for survey') }] as it (it.t)}
					<li class="flex gap-2.5"><it.i class="mt-0.5 size-4 shrink-0 text-faperu" />{it.t}</li>
				{/each}
			</ul>
			<CopyLine text={INSTALL} />
			<span class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-faperu">{tr('Ver faperu', 'See faperu')} <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" /></span>
		</a>
		<a use:reveal={100} href="/analysis" class="group flex min-w-0 flex-col rounded-xl border bg-card p-7 transition-colors hover:border-analysis/50">
			<div class="mb-5 flex items-center gap-3">
				<Logo class="size-11" tone="analysis" />
				<div>
					<p class="text-xl font-semibold">faperu.analysis</p>
					<p class="text-sm text-muted-foreground">{tr('Saca las cifras', 'Makes the figures')}</p>
				</div>
			</div>
			<ul class="mb-6 grid flex-1 gap-2.5 text-sm">
				{#each [{ i: ChartColumn, t: tr('Media, proporción o total con error estándar e intervalo', 'Mean, proportion or total with standard error and interval') }, { i: Gauge, t: tr('Banda de calidad del INEI según el coeficiente de variación', "INEI quality band from the coefficient of variation") }, { i: Sparkles, t: tr('7 indicadores que dan las cifras oficiales 2024', '7 indicators that match the official 2024 figures') }, { i: MapPin, t: tr('Une encuestas por distrito y hace mapas', 'Links surveys by district and draws maps') }] as it (it.t)}
					<li class="flex gap-2.5"><it.i class="mt-0.5 size-4 shrink-0 text-analysis" />{it.t}</li>
				{/each}
			</ul>
			<CopyLine text={INSTALL_ANALYSIS} />
			<span class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-analysis">{tr('Ver faperu.analysis', 'See faperu.analysis')} <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" /></span>
		</a>
	</div>
</section>

<!-- Bento -->
<section class="mx-auto max-w-6xl px-4 pt-28">
	<SectionTitle
		label={tr('Comprobado, no supuesto', 'Checked, not assumed')}
		title={tr('Todo lo esencial en un solo lugar', 'All the essentials in one place')}
		mark={tr('esencial', 'essentials')}
	/>
	<div class="grid gap-4 md:grid-cols-6">
		<div use:reveal class="rounded-xl border bg-card p-6 md:col-span-4">
			<Gauge class="mb-4 size-5 text-faperu" />
			<h3 class="text-lg font-semibold">{tr('Lee solo lo que necesitas', 'Read only what you need')}</h3>
			<p class="mt-1 text-sm text-muted-foreground">
				{tr('8 de las 1425 columnas del módulo de empleo de la ENAHO 2024. Mediana de 3 corridas.', '8 of the 1425 columns of the ENAHO 2024 employment module. Median of 3 runs.')}
			</p>
			<div class="mt-6 space-y-3 text-sm">
				{#each [{ l: tr('8 columnas · Stata', '8 columns · Stata'), s: 0.69, mb: 93, w: 6 }, { l: tr('Archivo entero · Stata', 'Whole file · Stata'), s: 11.55, mb: 1936, w: 100 }] as b (b.l)}
					<div class="grid grid-cols-[9.5rem_1fr_4.5rem] items-center gap-3">
						<span class="text-muted-foreground">{b.l}</span>
						<div class="h-2.5 overflow-hidden rounded-full bg-muted">
							<div use:reveal class="bar h-full rounded-full bg-faperu" style="--w:{b.w}%"></div>
						</div>
						<span class="text-right font-mono tabular-nums">{i18n.num(b.s, 1)} s</span>
					</div>
				{/each}
			</div>
		</div>
		<div use:reveal={80} class="flex flex-col justify-between rounded-xl border bg-card p-6 md:col-span-2">
			<FileCheck class="size-5 text-ok" />
			<div>
				<p class="mt-6 text-5xl font-bold tracking-tight"><CountUp value={757} /></p>
				<p class="mt-2 text-sm text-muted-foreground">{tr('archivos comparados en Stata, SPSS y CSV: ninguno perdió ni partió filas', 'files compared in Stata, SPSS and CSV: none lost or split a row')}</p>
			</div>
		</div>
		<div use:reveal class="rounded-xl border bg-card p-6 md:col-span-2">
			<ShieldCheck class="mb-4 size-5 text-faperu" />
			<h3 class="font-semibold">{tr('Descarga segura', 'Safe download')}</h3>
			<p class="mt-1 text-sm text-muted-foreground">{tr('Cuatro archivos a la vez, reanuda los cortes y nunca guarda una página de error.', 'Four files at a time, resumes broken transfers, never caches an error page.')}</p>
			<div class="mt-5 space-y-2">
				{#each [92, 100, 64, 100] as p, i (i)}
					<div class="h-1.5 overflow-hidden rounded-full bg-muted"><div use:reveal={i * 120} class="bar h-full rounded-full {p === 100 ? 'bg-ok' : 'bg-faperu'}" style="--w:{p}%"></div></div>
				{/each}
			</div>
		</div>
		<div use:reveal={80} class="rounded-xl border bg-card p-6 md:col-span-2">
			<Scale class="mb-4 size-5 text-analysis" />
			<h3 class="font-semibold">{tr('Diseño muestral verificado', 'Verified survey design')}</h3>
			<p class="mt-1 text-sm text-muted-foreground">{tr('Factor, estrato y conglomerado de cada encuesta, revisados en las fichas técnicas del INEI.', "Weight, strata and cluster of each survey, checked against INEI's technical sheets.")}</p>
			<div class="mt-4 flex flex-wrap gap-1.5 font-mono text-xs">
				{#each ['FACTOR07', 'HV005', 'FAC300_ANUAL', 'FACTORFINAL', 'FACTOR_EXP'] as w (w)}<span class="rounded-md border px-2 py-1">{w}</span>{/each}
			</div>
		</div>
		<div use:reveal={160} class="rounded-xl border bg-card p-6 md:col-span-2">
			<MapPin class="mb-4 size-5 text-analysis" />
			<h3 class="font-semibold">{tr('Ubigeo armonizado', 'Harmonised ubigeo')}</h3>
			<p class="mt-1 text-sm text-muted-foreground">{tr('Los códigos de distrito de 2004 a 2025, llevados al marco del Censo 2017.', 'District codes from 2004 to 2025, moved to the 2017 Census frame.')}</p>
			<p class="mt-4 text-3xl font-bold tracking-tight"><CountUp value={1874} /> <span class="text-base font-normal text-muted-foreground">{tr('distritos', 'districts')}</span></p>
		</div>
	</div>
</section>

<!-- Real results -->
<section class="mx-auto max-w-6xl px-4 pt-28">
	<SectionTitle
		label={tr('Hecho con faperu.analysis', 'Made with faperu.analysis')}
		title={tr('Las mismas cifras que publica el INEI', 'The same figures INEI publishes')}
		mark={tr('mismas cifras', 'same figures')}
		lead={tr('Mapas hechos con los microdatos de 2024 y el diseño muestral de cada encuesta. Nada se copió de un informe.', 'Maps made from the 2024 microdata with each survey design. Nothing was copied from a report.')}
	/>
	<div class="grid gap-5 lg:grid-cols-[1fr_1fr_1.3fr]">
		{#each [{ src: '/img/map_poverty.png', t: tr('Pobreza monetaria 2024', 'Monetary poverty 2024'), s: 'ENAHO' }, { src: '/img/map_anaemia.png', t: tr('Anemia de 6 a 35 meses 2024', 'Anaemia, 6-35 months, 2024'), s: 'ENDES' }] as m, i (m.src)}
			<figure use:reveal={i * 100} class="rounded-xl border bg-card p-4">
				<img src={m.src} alt={m.t} class="mx-auto h-80 w-auto object-contain dark:brightness-95" loading="lazy" width="840" height="1200" />
				<figcaption class="mt-3 flex items-center justify-between text-sm">
					<span class="font-medium">{m.t}</span><span class="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">{m.s}</span>
				</figcaption>
			</figure>
		{/each}
		<div use:reveal={200} class="overflow-hidden rounded-xl border bg-card">
			<table class="w-full text-sm">
				<thead class="bg-muted/60 text-xs text-muted-foreground">
					<tr><th class="px-4 py-3 text-left font-medium">{tr('Indicador 2024', 'Indicator 2024')}</th><th class="px-3 py-3 text-right font-medium">INEI</th><th class="px-4 py-3 text-right font-medium">faperu</th></tr>
				</thead>
				<tbody>
					{#each checked as c (c.en)}
						<tr class="border-t">
							<td class="px-4 py-2.5">{i18n.lang === 'es' ? c.es : c.en}<span class="ml-1.5 text-xs text-muted-foreground">{c.s}</span></td>
							<td class="px-3 py-2.5 text-right tabular-nums text-muted-foreground">{i18n.num(c.inei, 1)}</td>
							<td class="px-4 py-2.5 text-right font-semibold tabular-nums">{i18n.num(c.ours, 2)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</section>

<!-- Closing call -->
<section class="mx-auto max-w-6xl px-4 pt-28">
	<div use:reveal class="relative overflow-hidden rounded-2xl border bg-card px-6 py-14 text-center">
		<h2 class="text-3xl font-bold tracking-tight sm:text-4xl">{tr('Empieza hoy, sin pelear con los archivos', 'Start today, without fighting the files')}</h2>
		<p class="mx-auto mt-3 max-w-xl text-muted-foreground">{tr('Gratis, de código abierto y con licencia MIT.', 'Free, open source and MIT licensed.')}</p>
		<div class="mx-auto mt-8 max-w-xl"><CopyLine text={INSTALL} /></div>
		<div class="mt-6 flex flex-wrap justify-center gap-3">
			<a href="/faperu" class="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground">{tr('Leer la guía', 'Read the guide')} <ArrowRight class="size-4" /></a>
			<a href="/explore" class="inline-flex h-11 items-center rounded-lg border px-5 text-sm font-medium hover:bg-muted">{tr('Buscar un módulo', 'Find a module')}</a>
		</div>
	</div>
</section>

