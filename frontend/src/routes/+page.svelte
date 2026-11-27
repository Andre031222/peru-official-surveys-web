<script lang="ts">
	import { ChevronRight, FileCheck, Gauge, MapPin, Scale, ShieldCheck } from '@lucide/svelte';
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

	const steps = [
		{ tab: 'fa_surveys()', code: 'library(faperu)\nfa_surveys()', output: outSurveys },
		{ tab: 'fa_catalog()', code: 'fa_catalog("enaho", 2024)', output: outCatalog },
		{
			tab: 'fpa_indicator()',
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

	const pill = 'inline-flex h-11 items-center gap-1.5 rounded-full px-6 text-[15px] font-medium transition-all';
	const link = 'group inline-flex items-center gap-0.5 text-[15px] font-medium hover:underline underline-offset-4';
</script>

<svelte:head>
	<title>faperu · {tr('Encuestas oficiales del Perú en R', "Peru's official surveys in R")}</title>
</svelte:head>

<!-- Hero -->
<section class="relative overflow-hidden">
	<div class="relative mx-auto max-w-5xl px-4 pt-20 pb-10 text-center sm:pt-28">
		<p use:reveal class="text-sm font-semibold tracking-wide text-faperu">
			{tr('Nuevo · faperu 0.3 y faperu.analysis 0.1', 'New · faperu 0.3 and faperu.analysis 0.1')}
		</p>
		<h1 use:reveal={60} class="mt-4 text-5xl font-semibold tracking-tight text-balance sm:text-7xl">
			{tr('Los microdatos del Perú.', "Peru's microdata.")}
			<span class="block text-brand">{tr('En tres líneas de R.', 'In three lines of R.')}</span>
		</h1>
		<p use:reveal={120} class="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
			{tr(
				'Diez encuestas y censos oficiales, descargados, verificados y ponderados. Cifras con su error estándar, tablas y mapas. Para quien investiga, no solo para quien programa.',
				'Ten official surveys and censuses, downloaded, verified and weighted. Figures with their standard error, tables and maps. For researchers, not only for programmers.'
			)}
		</p>
		<div use:reveal={180} class="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
			<a href="/faperu" class="{pill} bg-primary text-primary-foreground hover:opacity-90">{tr('Empezar', 'Get started')}</a>
			<a href="/explore" class="{link} text-faperu">{tr('Explorar módulos', 'Explore modules')}<ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" /></a>
		</div>

		<!-- The two packages, shown like products. -->
		<div use:reveal={240} class="mt-16 flex items-end justify-center gap-6 sm:gap-14">
			<a href="/faperu" class="group block" aria-label="faperu">
				<Logo class="h-48 w-auto animate-float drop-shadow-[0_24px_30px_rgba(20,85,143,0.28)] transition-transform group-hover:scale-[1.03] sm:h-72" alt="faperu" />
			</a>
			<a href="/analysis" class="group block" aria-label="faperu.analysis">
				<Logo tone="analysis" class="h-48 w-auto animate-float drop-shadow-[0_24px_30px_rgba(15,66,111,0.3)] transition-transform [animation-delay:-3s] group-hover:scale-[1.03] sm:h-72" alt="faperu.analysis" />
			</a>
		</div>
	</div>
</section>

<!-- Numbers -->
<section class="mx-auto max-w-5xl px-4 py-14">
	<div class="grid grid-cols-2 gap-y-10 text-center sm:grid-cols-4">
		{#each [{ v: stats?.sources ?? 10, l: tr('fuentes oficiales', 'official sources') }, { v: stats?.modules ?? 3092, l: tr('módulos en el catálogo', 'modules in the catalog') }, { v: stats?.verified_modules ?? 1161, l: tr('verificados con SHA-256', 'verified with SHA-256') }, { v: 7, l: tr('cifras oficiales reproducidas', 'official figures reproduced') }] as n, i (n.l)}
			<div use:reveal={i * 70}>
				<p class="text-4xl font-semibold tracking-tight sm:text-5xl"><CountUp value={n.v} /></p>
				<p class="mt-1 text-sm text-muted-foreground">{n.l}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Product tiles -->
<section class="mx-auto grid max-w-6xl gap-4 px-4 lg:grid-cols-2">
	<div use:reveal class="flex flex-col items-center rounded-[2rem] bg-muted px-6 pt-14 pb-12 text-center">
		<p class="text-sm font-semibold tracking-wide text-faperu">{tr('Trae los datos', 'Brings the data')}</p>
		<h2 class="mt-2 text-4xl font-semibold tracking-tight">faperu</h2>
		<p class="mt-3 max-w-md text-lg text-muted-foreground">{tr('Bajar, verificar, leer y ponderar las diez fuentes, de la misma forma.', 'Download, verify, read and weight the ten sources, the same way.')}</p>
		<div class="mt-5 flex gap-6">
			<a href="/faperu" class="{link} text-faperu">{tr('Más información', 'Learn more')}<ChevronRight class="size-4" /></a>
			<a href="/explore" class="{link} text-faperu">{tr('Explorar', 'Explore')}<ChevronRight class="size-4" /></a>
		</div>
		<Logo class="mt-10 h-56 w-auto drop-shadow-[0_20px_25px_rgba(20,85,143,0.25)]" alt="" />
		<CopyLine text={INSTALL} class="mt-10 w-full max-w-md text-left" />
	</div>
	<div use:reveal={100} class="flex flex-col items-center rounded-[2rem] bg-muted px-6 pt-14 pb-12 text-center">
		<p class="text-sm font-semibold tracking-wide text-analysis">{tr('Saca las cifras', 'Makes the figures')}</p>
		<h2 class="mt-2 text-4xl font-semibold tracking-tight">faperu.analysis</h2>
		<p class="mt-3 max-w-md text-lg text-muted-foreground">{tr('Indicadores con su error, la calidad del INEI, tablas y mapas.', "Indicators with their error, INEI's quality band, tables and maps.")}</p>
		<div class="mt-5 flex gap-6">
			<a href="/analysis" class="{link} text-analysis">{tr('Más información', 'Learn more')}<ChevronRight class="size-4" /></a>
			<a href="#figures" class="{link} text-analysis">{tr('Ver resultados', 'See results')}<ChevronRight class="size-4" /></a>
		</div>
		<Logo tone="analysis" class="mt-10 h-56 w-auto drop-shadow-[0_20px_25px_rgba(15,66,111,0.28)]" alt="" />
		<CopyLine text={INSTALL_ANALYSIS} class="mt-10 w-full max-w-md text-left" />
	</div>
</section>

<!-- See it work -->
<section class="mx-auto max-w-5xl px-4 pt-32">
	<SectionTitle
		label={tr('Así se usa', 'How it looks')}
		title={tr('De la encuesta a la cifra, sin pelear con archivos.', 'From survey to figure, without fighting files.')}
		mark={tr('sin pelear con archivos.', 'without fighting files.')}
		lead={tr('Salida real de R, con los datos de 2024.', 'Real R output, with the 2024 data.')}
	/>
	<div use:reveal><Terminal {steps} /></div>
</section>

<!-- Sources -->
<section class="pt-32">
	<div class="mx-auto max-w-5xl px-4">
		<SectionTitle
			label={tr('Diez fuentes', 'Ten sources')}
			title={tr('Todo el Perú oficial, en un solo catálogo.', 'All of official Peru, in one catalog.')}
			mark={tr('en un solo catálogo.', 'in one catalog.')}
		/>
	</div>
	<div class="overflow-hidden py-2">
		<div class="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
			{#each [...sources, ...sources] as s, i (s.id + i)}
				{@const M = meta(s.id)}
				<a
					href="/sources/{s.id}"
					class="flex items-center gap-3 rounded-2xl bg-muted px-5 py-4 whitespace-nowrap transition-colors hover:bg-faperu-soft"
					aria-hidden={i >= sources.length}
					tabindex={i >= sources.length ? -1 : undefined}
				>
					<span class="grid size-9 place-items-center rounded-full bg-background"><M.icon class="size-4 text-faperu" /></span>
					<span class="text-left">
						<strong class="block text-sm">{s.acronym}</strong>
						<span class="text-sm text-muted-foreground">{i18n.lang === 'es' ? M.es : M.en}</span>
					</span>
				</a>
			{/each}
		</div>
	</div>
</section>

<!-- Bento -->
<section class="mx-auto max-w-6xl px-4 pt-32">
	<SectionTitle
		label={tr('Comprobado, no supuesto', 'Checked, not assumed')}
		title={tr('Rápido. Exacto. Seguro.', 'Fast. Exact. Safe.')}
		mark={tr('Exacto.', 'Exact.')}
	/>
	<div class="grid gap-4 md:grid-cols-6">
		<div use:reveal class="rounded-[1.75rem] bg-muted p-8 md:col-span-4">
			<Gauge class="size-6 text-faperu" />
			<h3 class="mt-4 text-2xl font-semibold tracking-tight">{tr('Lee solo lo que usas.', 'Read only what you use.')}</h3>
			<p class="mt-2 text-muted-foreground">{tr('8 de las 1425 columnas del módulo de empleo de la ENAHO 2024.', '8 of the 1425 columns of the ENAHO 2024 employment module.')}</p>
			<div class="mt-8 space-y-4 text-sm">
				{#each [{ l: tr('8 columnas', '8 columns'), s: 0.69, w: 6 }, { l: tr('Archivo entero', 'Whole file'), s: 11.55, w: 100 }] as b (b.l)}
					<div class="grid grid-cols-[7.5rem_1fr_4rem] items-center gap-3">
						<span class="text-muted-foreground">{b.l}</span>
						<div class="h-3 overflow-hidden rounded-full bg-background"><div use:reveal class="bar h-full rounded-full bg-[linear-gradient(90deg,var(--brand-from),var(--brand-to))]" style="--w:{b.w}%"></div></div>
						<span class="text-right font-medium tabular-nums">{i18n.num(b.s, 1)} s</span>
					</div>
				{/each}
			</div>
		</div>
		<div use:reveal={80} class="flex flex-col justify-between rounded-[1.75rem] bg-muted p-8 md:col-span-2">
			<FileCheck class="size-6 text-ok" />
			<div>
				<p class="mt-8 text-6xl font-semibold tracking-tight"><CountUp value={757} /></p>
				<p class="mt-2 text-muted-foreground">{tr('archivos en Stata, SPSS y CSV con los mismos valores.', 'files in Stata, SPSS and CSV with the same values.')}</p>
			</div>
		</div>
		{#each [{ i: ShieldCheck, c: 'text-faperu', t: tr('Descarga segura.', 'Safe download.'), d: tr('Cuatro a la vez, reanuda los cortes y comprueba cada archivo con SHA-256.', 'Four at a time, resumes broken transfers and checks every file with SHA-256.') }, { i: Scale, c: 'text-analysis', t: tr('Diseño verificado.', 'Verified design.'), d: tr('Factor, estrato y conglomerado revisados en las fichas técnicas del INEI.', "Weight, strata and cluster checked against INEI's technical sheets.") }, { i: MapPin, c: 'text-analysis', t: tr('Ubigeo armonizado.', 'Harmonised ubigeo.'), d: tr('Códigos de 2004 a 2025 llevados a los 1874 distritos del Censo 2017.', 'Codes from 2004 to 2025 moved to the 1874 districts of the 2017 Census.') }] as c, i (c.t)}
			<div use:reveal={i * 80} class="rounded-[1.75rem] bg-muted p-8 md:col-span-2">
				<c.i class="size-6 {c.c}" />
				<h3 class="mt-4 text-xl font-semibold tracking-tight">{c.t}</h3>
				<p class="mt-2 text-muted-foreground">{c.d}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Real figures -->
<section id="figures" class="mx-auto max-w-6xl scroll-mt-24 px-4 pt-32">
	<SectionTitle
		label={tr('Hecho con faperu.analysis', 'Made with faperu.analysis')}
		title={tr('Las mismas cifras que publica el INEI.', 'The same figures INEI publishes.')}
		mark={tr('mismas cifras', 'same figures')}
		lead={tr('Mapas hechos con los microdatos de 2024 y el diseño muestral de cada encuesta.', 'Maps made from the 2024 microdata with each survey design.')}
	/>
	<div class="grid gap-4 lg:grid-cols-[1fr_1fr_1.25fr]">
		{#each [{ src: '/img/map_poverty.png', t: tr('Pobreza monetaria', 'Monetary poverty'), s: 'ENAHO 2024' }, { src: '/img/map_anaemia.png', t: tr('Anemia, 6 a 35 meses', 'Anaemia, 6-35 months'), s: 'ENDES 2024' }] as m, i (m.src)}
			<figure use:reveal={i * 100} class="rounded-[1.75rem] bg-muted p-6">
				<figcaption class="text-center">
					<p class="font-semibold">{m.t}</p>
					<p class="text-sm text-muted-foreground">{m.s}</p>
				</figcaption>
				<img src={m.src} alt={m.t} class="mx-auto mt-4 h-80 w-auto object-contain" loading="lazy" width="840" height="1200" />
			</figure>
		{/each}
		<div use:reveal={200} class="overflow-hidden rounded-[1.75rem] bg-muted">
			<table class="w-full text-sm">
				<thead class="text-xs text-muted-foreground">
					<tr><th class="px-6 pt-6 pb-3 text-left font-medium">{tr('Indicador 2024 (%)', 'Indicator 2024 (%)')}</th><th class="px-2 pt-6 pb-3 text-right font-medium">INEI</th><th class="px-6 pt-6 pb-3 text-right font-medium">faperu</th></tr>
				</thead>
				<tbody>
					{#each checked as c (c.en)}
						<tr class="border-t border-background">
							<td class="px-6 py-3">{i18n.lang === 'es' ? c.es : c.en} <span class="text-xs text-muted-foreground">{c.s}</span></td>
							<td class="px-2 py-3 text-right tabular-nums text-muted-foreground">{i18n.num(c.inei, 1)}</td>
							<td class="px-6 py-3 text-right font-semibold tabular-nums">{i18n.num(c.ours, 2)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</section>

<!-- Closing -->
<section class="mx-auto max-w-5xl px-4 pt-32 text-center">
	<div use:reveal>
		<div class="flex justify-center gap-4">
			<Logo class="h-20 w-auto" alt="" /><Logo tone="analysis" class="h-20 w-auto" alt="" />
		</div>
		<h2 class="mt-8 text-4xl font-semibold tracking-tight sm:text-5xl">{tr('Empieza hoy.', 'Start today.')} <span class="text-brand">{tr('Es gratis.', "It's free.")}</span></h2>
		<p class="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">{tr('Código abierto, licencia MIT, sin cuentas ni claves.', 'Open source, MIT licence, no accounts or keys.')}</p>
		<div class="mx-auto mt-8 max-w-xl"><CopyLine text={INSTALL} /></div>
		<div class="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
			<a href="/faperu" class="{pill} bg-primary text-primary-foreground hover:opacity-90">{tr('Leer la guía', 'Read the guide')}</a>
			<a href="/explore" class="{link} text-faperu">{tr('Buscar un módulo', 'Find a module')}<ChevronRight class="size-4" /></a>
		</div>
	</div>
</section>
