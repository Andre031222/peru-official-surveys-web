<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { ArrowRight, Database, Download, FileCheck, MapPin, RefreshCw, Scale, Search } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { spotlight } from '#lib/spotlight.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import outCatalog from '#lib/data/out_catalog.txt?raw';
	import outSvymean from '#lib/data/out_svymean.txt?raw';

	const steps = $derived([
		{
			icon: Search,
			title: tr('1. Encuentra', '1. Find'),
			text: tr('Qué fuentes, años y módulos hay, sin descargar nada.', 'Which sources, years and modules there are, without downloading anything.'),
			code: `library(faperu)\nfa_catalog("enaho", ${YEAR})`,
			output: outCatalog
		},
		{
			icon: Download,
			title: tr('2. Lee solo lo que usas', '2. Read only what you use'),
			text: tr('Baja el módulo una vez, lo guarda en caché y lee las columnas que pides.', 'Downloads the module once, caches it and reads the columns you ask for.'),
			code: `fa_variables("enaho", ${YEAR}, "34")   # names and labels\ns <- fa_read("enaho", ${YEAR}, "34", file = "Sumaria-${YEAR}\\\\.",\n             cols = c("conglome", "vivienda", "hogar", "ubigeo", "pobreza", "factor07"))`
		},
		{
			icon: Scale,
			title: tr('3. Pondera bien', '3. Weight it right'),
			text: tr('El diseño muestral de cada encuesta, verificado, listo para el paquete survey.', 'The survey design of each survey, verified, ready for the survey package.'),
			code: 'd <- fa_design(s, "enaho")\nsurvey::svymean(~I(pobreza < 3), d)'
		}
	]);

	const fns = $derived([
		{ f: 'fa_surveys()', d: tr('Las 10 fuentes', 'The 10 sources'), i: Database },
		{ f: 'fa_years()', d: tr('Años publicados', 'Published years'), i: Database },
		{ f: 'fa_catalog()', d: tr('Módulos, formatos y SHA-256', 'Modules, formats and SHA-256'), i: Search },
		{ f: 'fa_download()', d: tr('Baja a la caché o la reutiliza', 'Downloads to the cache or reuses it'), i: Download },
		{ f: 'fa_read()', d: tr('Lee Stata, SPSS, CSV o DBF', 'Reads Stata, SPSS, CSV or DBF'), i: FileCheck },
		{ f: 'fa_variables()', d: tr('Nombres y etiquetas', 'Names and labels'), i: FileCheck },
		{ f: 'fa_design()', d: tr('Diseño muestral para survey', 'Survey design for survey'), i: Scale },
		{ f: 'fa_ubigeo()', d: tr('Ubigeo al marco 2017', 'Ubigeo to the 2017 frame'), i: MapPin },
		{ f: 'fa_districts()', d: tr('Distritos de un año', 'Districts of a year'), i: MapPin },
		{ f: 'fa_redatam()', d: tr('Censo 2017 en REDATAM', '2017 Census in REDATAM'), i: Database },
		{ f: 'fa_check_updates()', d: tr('Años nuevos en la fuente', 'New years at the source'), i: RefreshCw },
		{ f: 'fa_cache()', d: tr('Carpeta de caché', 'Cache folder'), i: Database }
	]);
	// Each step and function gets its own colour from the chart palette.
	// The step on screen lights up in the side list.
	let active = $state(0);
	function watch(node: HTMLElement, i: number) {
		const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (active = i), { rootMargin: '-45% 0px -45% 0px' });
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
	const PAL = ['text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4', 'text-chart-5'];
	const TINT = ['bg-chart-1/12', 'bg-chart-2/12', 'bg-chart-3/12', 'bg-chart-4/12', 'bg-chart-5/12'];
</script>

<svelte:head><title>{tr('Guía', 'Guide')} · faperu</title></svelte:head>

<section class="mx-auto max-w-5xl px-4 pt-6 sm:pt-8">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Guía', 'Guide')}</p>
		<h1 class="mt-3 text-5xl tracking-tight text-balance sm:text-6xl">{tr('Cómo se usa faperu', 'How to use faperu')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">{tr('Tres pasos que sirven para cualquiera de las diez fuentes: encontrar el módulo, leer solo lo que usas y ponderar con el diseño muestral.', "Three steps that work for any of the ten sources: find the module, read only what you use and weight it with the survey design.")}</p>
	</div>
	<div use:reveal={100} class="mt-10">
		<CodeBlock
			title={tr('faperu · 3 líneas', 'faperu · 3 lines')}
			code={`library(faperu)\ns <- fa_read("enaho", ${YEAR}, "34", file = "Sumaria-${YEAR}\\\\.")\nsurvey::svymean(~I(pobreza < 3), fa_design(s, "enaho"))`}
			output={outSvymean}
		/>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle
		label={tr('Cómo se usa', 'How it works')}
		title={tr('Tres pasos para cualquier encuesta', 'Three steps for any survey')}
		mark={tr('cualquier encuesta', 'any survey')}
	/>
	<div class="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
		<nav class="hidden lg:block" aria-label={tr('Pasos', 'Steps')}>
			<ol class="sticky top-28 space-y-1">
				{#each steps as s, i (s.title)}
					<li>
						<a href="#paso-{i + 1}" class="flex items-center gap-3 rounded-2xl p-3 transition-all duration-300 {active === i ? 'bg-card shadow-sm ring-1 ring-border' : 'opacity-50 hover:opacity-100'}">
							<span class="grid size-9 shrink-0 place-items-center rounded-xl {TINT[i % 5]} {PAL[i % 5]}"><s.icon class="size-4" /></span>
							<span class="font-semibold">{s.title}</span>
						</a>
					</li>
				{/each}
				<li class="px-3 pt-3"><span class="block h-1 overflow-hidden rounded-full bg-muted"><span class="block h-full rounded-full bg-primary transition-all duration-500" style="width:{((active + 1) / steps.length) * 100}%"></span></span></li>
			</ol>
		</nav>
		<div class="space-y-16">
			{#each steps as s, i (s.title)}
				<div id="paso-{i + 1}" use:watch={i} class="scroll-mt-28">
					<div class="flex items-center gap-3 lg:hidden"><span class="grid size-10 place-items-center rounded-xl {TINT[i % 5]} {PAL[i % 5]}"><s.icon class="size-5" /></span></div>
					<h3 class="mt-3 text-2xl tracking-tight sm:text-3xl lg:mt-0">{s.title}</h3>
					<p class="mt-2 mb-5 max-w-xl text-muted-foreground">{s.text}</p>
					<CodeBlock code={s.code} output={s.output ?? ''} title={tr(`paso ${i + 1}`, `step ${i + 1}`)} />
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle label={tr('Doce funciones', 'Twelve functions')} title={tr('Todo con el prefijo fa_', 'Everything starts with fa_')} mark="fa_" />
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each fns as f, i (f.f)}
			<a use:spotlight href="/reference/{f.f.replace('()', '')}" class="flex items-start gap-3 rounded-2xl border bg-card p-4 transition-transform hover:-translate-y-0.5">
				<f.i class="mt-0.5 size-4 shrink-0 {PAL[i % 5]}" />
				<div>
					<code class="font-mono text-sm font-semibold">{f.f}</code>
					<p class="text-sm text-muted-foreground">{f.d}</p>
				</div>
			</a>
		{/each}
	</div>
	<div use:reveal class="mt-10 flex justify-center">
		<a href="/explore" class="inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold hover:bg-muted">{tr('Probar el explorador de módulos', 'Try the module explorer')} <ArrowRight class="size-4" /></a>
	</div>
</section>
