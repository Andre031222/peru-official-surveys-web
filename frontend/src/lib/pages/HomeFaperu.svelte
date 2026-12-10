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
	import Figures from '#lib/components/Figures.svelte';
	import TrustBento from '#lib/components/TrustBento.svelte';
	import ModuleFinder from '#lib/components/ModuleFinder.svelte';
	import NextStep from '#lib/components/NextStep.svelte';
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
	eyebrow={tr('Un paquete de R libre y gratuito', 'A free and open R package')}
	title={tr('Encuestas oficiales del Perú, listas para usar en R', "Peru's official surveys, ready to use in R")}
	accent=""
	lead={tr(
		'Con faperu descargas la ENAHO, la ENDES, la ENA y siete fuentes más del INEI y del MINEDU. El paquete las lee, les aplica el diseño muestral y te entrega las cifras con su error, tal como las publica el INEI.',
		'With faperu you download ENAHO, ENDES, ENA and seven more sources from INEI and MINEDU. The package reads them, applies the sampling design and gives you the figures with their error, just as INEI publishes them.'
	)}
	primary={{ href: '/guide', label: tr('Empezar ahora', 'Start now') }}
	secondary={{ href: '/explore', label: tr('Ver qué datos hay', 'See what data there is') }}
/>

<!-- Numbers -->
<section class="pt-8"><Figures {stats} /></section>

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
	<!-- The ten sources roll by inside the page width, fading at both edges. -->
	<div class="mx-auto max-w-6xl overflow-hidden px-4 py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
		<div class="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
			{#each [...sources, ...sources] as s, i (s.id + i)}
				{@const M = meta(s.id)}
				<a href="/sources/{s.id}" class="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 whitespace-nowrap transition-colors hover:border-primary/40 hover:bg-faperu-soft" aria-hidden={i >= sources.length} tabindex={i >= sources.length ? -1 : undefined}>
					<span class="grid size-9 place-items-center rounded-xl {M.tint}"><M.icon class="size-[18px] {M.fg}" /></span>
					<span class="text-left">
						<strong class="block">{s.acronym}</strong>
						<span class="text-sm text-muted-foreground">{i18n.lang === 'es' ? M.es : M.en}</span>
					</span>
				</a>
			{/each}
		</div>
	</div>
	<p class="mx-auto mt-6 max-w-2xl px-4 text-center text-sm text-muted-foreground">
		{tr('Los datos son del', 'The data come from the')}
		<a class="font-medium text-foreground underline-offset-4 hover:underline" href="https://proyectos.inei.gob.pe/microdatos/">{tr('Instituto Nacional de Estadística e Informática (INEI)', 'National Institute of Statistics and Informatics (INEI)')}</a>
		{tr('y del', 'and the')}
		<a class="font-medium text-foreground underline-offset-4 hover:underline" href="https://escale.minedu.gob.pe/">{tr('Ministerio de Educación (ESCALE)', 'Ministry of Education (ESCALE)')}</a>.
		{tr('Gracias a ellos por publicarlos en abierto. faperu es independiente y no habla en su nombre.', 'Thanks to them for publishing them openly. faperu is independent and does not speak for them.')}
	</p>
	<p class="mt-4 text-center"><a href="/sources" class={link}>{tr('Ver las diez fuentes y cómo citarlas', 'See the ten sources and how to cite them')}<ChevronRight class="size-4" /></a></p>
</section>

<!-- Why trust it -->
<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle label={tr('Comprobado, no supuesto', 'Checked, not assumed')} title={tr('Rápido, exacto y seguro', 'Fast, exact and safe')} lead={tr('Lo que hace faperu por debajo para que tú solo pienses en tu análisis.', 'What faperu does underneath, so you only think about your analysis.')} />
	<TrustBento />
</section>

<!-- Explorer preview -->
<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle
		label={tr('Explorar los datos', 'Explore the data')}
		title={tr('Encuentra el módulo y copia el código', 'Find the module and copy the code')}
		lead={tr('Escribe un tema, elige el módulo y copia el código para R. No hace falta instalar nada para buscar.', 'Type a topic, pick the module and copy the R code. Nothing to install to search.')}
	/>
	<ModuleFinder />
</section>

<!-- The next step: analysing the data. -->
<section class="mx-auto max-w-6xl px-4 pt-24">
	<NextStep />
</section>
