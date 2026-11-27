<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { ChevronRight, FileCheck, Gauge, MapPin, Scale, Search, ShieldCheck } from '@lucide/svelte';
	import { api, type Stats, type SurveySummary } from '#lib/api.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { meta } from '#lib/sources.ts';
	import Hero from '#lib/components/Hero.svelte';
	import Terminal from '#lib/components/Terminal.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import CountUp from '#lib/components/CountUp.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import PhotoGrid from '#lib/components/PhotoGrid.svelte';
	import { FAPERU_PHOTOS } from '#lib/photos.ts';
	import outCatalog from '#lib/data/out_catalog.txt?raw';
	import outSurveys from '#lib/data/out_surveys.txt?raw';
	import outSvymean from '#lib/data/out_svymean.txt?raw';

	let stats = $state<Stats | null>(null);
	let sources = $state<SurveySummary[]>([]);

	$effect(() => {
		api.stats().then((s) => (stats = s)).catch(() => {});
		api.surveys().then((l) => (sources = l)).catch(() => {});
	});

	const steps = [
		{ tab: '1 · fa_surveys()', code: 'library(faperu)\nfa_surveys()', output: outSurveys },
		{ tab: '2 · fa_catalog()', code: `fa_catalog("enaho", ${YEAR})`, output: outCatalog },
		{
			tab: '3 · fa_design()',
			code: `s <- fa_read("enaho", ${YEAR}, "34", file = "Sumaria-${YEAR}\\\\.")\nsurvey::svymean(~I(pobreza < 3), fa_design(s, "enaho"))`,
			output: outSvymean
		}
	];

	// Searches that show what the explorer finds.
	const examples = $derived([
		{ q: 'sumaria', survey: 'enaho', year: YEAR, t: tr('Pobreza y gasto', 'Poverty and spending'), s: `ENAHO ${YEAR}` },
		{ q: 'anemia', survey: 'endes', year: YEAR, t: tr('Anemia y talla', 'Anaemia and height'), s: `ENDES ${YEAR}` },
		{ q: 'empleo', survey: 'epen', year: YEAR, t: tr('Empleo e ingresos', 'Employment and income'), s: `EPEN ${YEAR}` },
		{ q: 'matricula', survey: 'escale', year: 2025, t: tr('Matrícula escolar', 'School enrolment'), s: 'Censo Educativo 2025' }
	]);
	const link = 'group inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline';
</script>

<svelte:head><title>faperu · {tr('Encuestas oficiales del Perú en R', "Peru's official surveys in R")}</title></svelte:head>

<Hero
	eyebrow={tr('Paquete de R · encuestas y censos oficiales', 'R package · official surveys and censuses')}
	title={tr('Encuestas oficiales del Perú', "Peru's official surveys")}
	accent={tr('listas en R', 'ready in R')}
	lead={tr(
		'faperu baja las bases del INEI y del MINEDU, las lee y les aplica el diseño muestral correcto, para que tus cifras salgan con su error y su calidad, como las oficiales. Sirve para la ENAHO, la ENDES, la ENA y siete fuentes más.',
		"faperu downloads the INEI and MINEDU files, reads them and applies the right sampling design, so your figures come with their error and quality, like the official ones. It covers ENAHO, ENDES, ENA and seven more sources."
	)}
	primary={{ href: '/guide', label: tr('Empezar', 'Get started') }}
	secondary={{ href: '/explore', label: tr('Explorar los datos', 'Explore the data') }}
/>

<!-- Numbers -->
<section class="border-y bg-muted/50">
	<div class="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-4 py-12 text-center sm:grid-cols-4">
		{#each [{ v: stats?.sources ?? 10, l: tr('fuentes oficiales', 'official sources') }, { v: stats?.modules ?? 3092, l: tr('módulos en el catálogo', 'modules in the catalog') }, { v: stats?.verified_modules ?? 1161, l: tr('verificados con SHA-256', 'verified with SHA-256') }, { v: 757, l: tr('archivos comparados entre formatos', 'files compared across formats') }] as n, i (n.l)}
			<div use:reveal={i * 70}>
				<p class="text-4xl font-semibold tracking-tight sm:text-5xl"><CountUp value={n.v} /></p>
				<p class="mt-1 text-sm text-muted-foreground">{n.l}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Who the surveys count -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Las encuestas', 'The surveys')}
		title={tr('El Perú que miden las encuestas', 'The Peru the surveys measure')}
		mark={tr('miden las encuestas.', 'the surveys measure.')}
		lead={tr('Hogares, trabajo, empresas, servicios y escuelas, de la costa a la sierra y la selva.', 'Households, jobs, firms, services and schools, from the coast to the highlands and the rainforest.')}
	/>
	<PhotoGrid photos={FAPERU_PHOTOS} />
</section>

<!-- See it work -->
<section class="mx-auto max-w-5xl px-4 pt-20">
	<SectionTitle
		label={tr('Así se usa', 'How it looks')}
		title={tr('De la encuesta a la cifra, sin pelear con archivos', 'From survey to figure, without fighting files')}
		mark={tr('sin pelear con archivos.', 'without fighting files.')}
		lead={tr(`Salida real de R con la ENAHO ${YEAR}.`, `Real R output with ENAHO ${YEAR}.`)}
	/>
	<div use:reveal><Terminal {steps} /></div>
</section>

<!-- Sources -->
<section class="pt-20">
	<div class="mx-auto max-w-5xl px-4">
		<SectionTitle
			label={tr('Diez fuentes', 'Ten sources')}
			title={tr('Diez fuentes oficiales, una misma forma de usarlas', 'Ten official sources, one way to use them')}
			mark={tr('una misma forma de usarlas.', 'one way to use them.')}
		/>
	</div>
	<div class="overflow-hidden py-2">
		<div class="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
			{#each [...sources, ...sources] as s, i (s.id + i)}
				{@const M = meta(s.id)}
				<a href="/sources/{s.id}" class="flex items-center gap-3 rounded-2xl bg-muted px-5 py-4 whitespace-nowrap transition-colors hover:bg-faperu-soft" aria-hidden={i >= sources.length} tabindex={i >= sources.length ? -1 : undefined}>
					<span class="grid size-10 place-items-center rounded-xl {M.tint}"><M.icon class="size-5 {M.fg}" /></span>
					<span class="text-left">
						<strong class="block">{s.acronym}</strong>
						<span class="text-sm text-muted-foreground">{i18n.lang === 'es' ? M.es : M.en}</span>
					</span>
				</a>
			{/each}
		</div>
	</div>
	<p class="mt-6 text-center"><a href="/sources" class={link}>{tr('Ver las diez fuentes', 'See the ten sources')}<ChevronRight class="size-4" /></a></p>
</section>

<!-- Why trust it -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle label={tr('Comprobado, no supuesto', 'Checked, not assumed')} title={tr('Rápido, exacto y seguro', 'Fast, exact and safe')} mark={tr('exacto', 'exact')} />
	<div class="grid gap-4 md:grid-cols-6">
		<div use:reveal class="rounded-2xl bg-muted p-8 md:col-span-4">
			<Gauge class="size-6 text-chart-2" />
			<h3 class="mt-4 text-2xl font-semibold tracking-tight">{tr('Lee solo lo que usas.', 'Read only what you use.')}</h3>
			<p class="mt-2 text-muted-foreground">{tr('8 de las 1425 columnas del módulo de empleo de la ENAHO 2024.', '8 of the 1425 columns of the ENAHO 2024 employment module.')}</p>
			<div class="mt-8 space-y-4 text-sm">
				{#each [{ l: tr('8 columnas', '8 columns'), s: 0.69, w: 6 }, { l: tr('Archivo entero', 'Whole file'), s: 11.55, w: 100 }] as b (b.l)}
					<div class="grid grid-cols-[7.5rem_1fr_4rem] items-center gap-3">
						<span class="text-muted-foreground">{b.l}</span>
						<div class="h-3 overflow-hidden rounded-full bg-background"><div use:reveal class="bar h-full rounded-full bg-[linear-gradient(90deg,var(--chart-2),var(--chart-1))]" style="--w:{b.w}%"></div></div>
						<span class="text-right font-medium tabular-nums">{i18n.num(b.s, 1)} s</span>
					</div>
				{/each}
			</div>
		</div>
		<div use:reveal={80} class="flex flex-col justify-between rounded-2xl bg-muted p-8 md:col-span-2">
			<FileCheck class="size-6 text-chart-1" />
			<div>
				<p class="mt-8 text-6xl font-semibold tracking-tight"><CountUp value={757} /></p>
				<p class="mt-2 text-muted-foreground">{tr('archivos en Stata, SPSS y CSV con los mismos valores.', 'files in Stata, SPSS and CSV with the same values.')}</p>
			</div>
		</div>
		{#each [{ i: ShieldCheck, c: 'text-chart-3', t: tr('Descarga segura.', 'Safe download.'), d: tr('Cuatro a la vez, reanuda los cortes y comprueba cada archivo con SHA-256.', 'Four at a time, resumes broken transfers and checks every file with SHA-256.') }, { i: Scale, c: 'text-chart-4', t: tr('Diseño verificado.', 'Verified design.'), d: tr('Factor, estrato y conglomerado revisados en las fichas técnicas del INEI.', "Weight, strata and cluster checked against INEI's technical sheets.") }, { i: MapPin, c: 'text-chart-5', t: tr('Ubigeo armonizado.', 'Harmonised ubigeo.'), d: tr('Códigos de 2004 a 2025 llevados a los 1874 distritos del Censo 2017.', 'Codes from 2004 to 2025 moved to the 1874 districts of the 2017 Census.') }] as c, i (c.t)}
			<div use:reveal={i * 80} class="rounded-2xl bg-muted p-8 md:col-span-2">
				<c.i class="size-6 {c.c}" />
				<h3 class="mt-4 text-xl font-semibold tracking-tight">{c.t}</h3>
				<p class="mt-2 text-muted-foreground">{c.d}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Explorer preview -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Explorar los datos', 'Explore the data')}
		title={tr('Encuentra el módulo y copia el código', 'Find the module and copy the code')}
		mark={tr('copia el código.', 'copy the code.')}
		lead={tr('Sin instalar nada. Elige un ejemplo:', 'Without installing anything. Pick an example:')}
	/>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each examples as e, i (e.q)}
			{@const M = meta(e.survey)}
			<a use:reveal={i * 70} href="/explore?q={e.q}&survey={e.survey}&year={e.year}&open=1" class="group flex flex-col rounded-2xl bg-muted p-6 transition-colors hover:bg-faperu-soft">
				<span class="grid size-12 place-items-center rounded-xl {M.tint}"><M.icon class="size-6 {M.fg}" /></span>
				<p class="mt-6 text-lg font-semibold">{e.t}</p>
				<p class="text-sm text-muted-foreground">{e.s}</p>
				<span class="mt-6 inline-flex items-center gap-1 text-sm font-medium text-faperu"><Search class="size-4" />“{e.q}”<ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" /></span>
			</a>
		{/each}
	</div>
</section>

<!-- The next step: analysing the data. -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<a use:reveal href="/analysis" class="group grid items-center gap-8 overflow-hidden rounded-2xl bg-muted p-10 md:grid-cols-[1fr_auto] md:p-14">
		<div>
			<p class="eyebrow">{tr('El siguiente paso', 'The next step')}</p>
			<h2 class="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{tr('¿Ya tienes los datos? Analízalos aquí mismo.', 'Got the data? Analyse it right here.')}</h2>
			<p class="mt-3 max-w-lg text-lg text-muted-foreground">{tr('Cuando ya tienes los datos: indicadores con su error estándar, la calidad del INEI, tablas para tu artículo y mapas.', 'Once you have the data: indicators with their standard error, INEI quality bands, tables for your paper and maps.')}</p>
			<span class="mt-5 inline-flex items-center gap-0.5 text-[15px] font-medium text-analysis group-hover:underline">{tr('Ver cómo', 'See how')}<ChevronRight class="size-4" /></span>
		</div>
		<img src="/img/map_poverty.png" class="mx-auto h-56 w-auto" alt={tr(`Pobreza monetaria ${YEAR} por departamento`, `Monetary poverty ${YEAR} by department`)} />
	</a>
</section>
