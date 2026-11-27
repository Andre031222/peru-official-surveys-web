<script lang="ts">
	import { ChartColumn, Gauge, Link2, Map as MapIcon, Sparkles, Table } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import outUnemployment from '#lib/data/out_unemployment.txt?raw';
	import outIndicator from '#lib/data/out_indicator.txt?raw';
	import outQuality from '#lib/data/out_quality.txt?raw';

	// INEI rates each estimate by its coefficient of variation.
	const bands = $derived([
		{ q: 'muy buena', cv: '< 5 %', c: 'bg-chart-1', d: tr('Se publica sin reservas', 'Published as is') },
		{ q: 'buena', cv: '5–10 %', c: 'bg-chart-2', d: tr('Confiable', 'Reliable') },
		{ q: 'aceptable', cv: '10–15 %', c: 'bg-chart-4', d: tr('Usar con cuidado', 'Use with care') },
		{ q: 'referencial', cv: '> 15 %', c: 'bg-chart-5', d: tr('Solo como referencia', 'For reference only') }
	]);

	const fns = $derived([
		{ f: 'fpa_estimate()', d: tr('Media, proporción o total con EE, IC, CV y calidad', 'Mean, proportion or total with SE, CI, CV and quality'), i: ChartColumn },
		{ f: 'fpa_quality()', d: tr('Banda de calidad del INEI', 'INEI quality band'), i: Gauge },
		{ f: 'fpa_indicators()', d: tr('Indicadores listos y su fuente oficial', 'Ready indicators and their official source'), i: Sparkles },
		{ f: 'fpa_indicator()', d: tr('Calcula un indicador listo', 'Computes a ready indicator'), i: Sparkles },
		{ f: 'fpa_link()', d: tr('Une encuestas por distrito y año', 'Links surveys by district and year'), i: Link2 },
		{ f: 'fpa_map()', d: tr('Mapa con los límites del INEI', "Map on INEI's boundaries"), i: MapIcon },
		{ f: 'fpa_table()', d: tr('Tabla para el artículo, en LaTeX o Markdown', 'Table for the paper, in LaTeX or Markdown'), i: Table }
	]);
	// Each step and function gets its own colour from the chart palette.
	const PAL = ['text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4', 'text-chart-5'];
</script>

<svelte:head><title>{tr('Guía', 'Guide')} · faperu.analysis</title></svelte:head>

<section class="mx-auto max-w-5xl px-4 pt-16">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Guía', 'Guide')}</p>
		<h1 class="mt-3 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">{tr('Cómo se usa faperu.analysis', 'How to use faperu.analysis')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">{tr('Estimaciones con su precisión, la calidad del INEI, indicadores listos, uniones entre encuestas y mapas.', "Estimates with their precision, INEI quality bands, ready indicators, links across surveys and maps.")}</p>
	</div>
	<div use:reveal={100} class="mt-10">
		<CodeBlock title={tr('del dato al mapa', 'from data to map')} code={'library(faperu.analysis)\np <- fpa_indicator("pobreza_monetaria", 2024, by = "department")\nfpa_table(p, format = "latex")   # table for the paper\nfpa_map(p)                       # map on INEI boundaries'} />
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle
		label={tr('Más que un promedio', 'More than a mean')}
		title={tr('Cada cifra con su precisión', 'Every figure with its precision')}
		mark={tr('precisión', 'precision')}
		lead={tr('El INEI califica cada estimación por su coeficiente de variación. faperu.analysis hace lo mismo con cualquier indicador y en cualquier nivel: nacional, área, departamento o distrito.', 'INEI rates each estimate by its coefficient of variation. faperu.analysis does the same for any indicator at any level: national, area, department or district.')}
	/>
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		{#each bands as b, i (b.q)}
			<div use:reveal={i * 70} class="rounded-2xl bg-muted p-5">
				<span class="block h-1.5 w-10 rounded-full {b.c}"></span>
				<p class="mt-4 font-semibold first-letter:uppercase">{b.q}</p>
				<p class="font-mono text-sm text-muted-foreground">CV {b.cv}</p>
				<p class="mt-2 text-sm">{b.d}</p>
			</div>
		{/each}
	</div>
	<div class="mt-8 grid gap-5 lg:grid-cols-2">
		<div use:reveal><CodeBlock title={tr('desempleo por área', 'unemployment by area')} code={'library(faperu.analysis)\nfpa_indicator("desempleo", 2024, by = "area")'} output={outUnemployment} /></div>
		<div use:reveal={100}><CodeBlock title={tr('calidad de 25 cifras', 'quality of 25 figures')} code={'p <- fpa_indicator("pobreza_monetaria", 2024, by = "department")\nsummary(p)'} output={outQuality} /></div>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Datos reales, 2024', 'Real data, 2024')}
		title={tr('Del microdato al mapa', 'From microdata to map')}
		mark={tr('al mapa', 'to map')}
	/>
	<div class="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
		<div use:reveal><CodeBlock title={tr('pobreza por departamento', 'poverty by department')} code={'p <- fpa_indicator("pobreza_monetaria", 2024, by = "department")\np'} output={outIndicator} /></div>
		<figure use:reveal={100} class="rounded-2xl bg-muted p-4">
			<img src="/img/map_anaemia.png" alt={tr('Mapa de anemia infantil 2024', 'Child anaemia map 2024')} class="mx-auto h-96 w-auto object-contain" width="840" height="1200" loading="lazy" />
			<figcaption class="mt-2 text-center text-sm text-muted-foreground">{tr('Anemia de 6 a 35 meses, ENDES 2024', 'Anaemia, 6-35 months, ENDES 2024')}</figcaption>
		</figure>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle label={tr('Siete funciones', 'Seven functions')} title={tr('Todo con el prefijo fpa_', 'Everything starts with fpa_')} mark="fpa_" />
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each fns as f, i (f.f)}
			<div use:reveal={(i % 3) * 60} class="flex items-start gap-3 rounded-2xl bg-muted p-4">
				<f.i class="mt-0.5 size-4 shrink-0 {PAL[i % 5]}" />
				<div>
					<code class="font-mono text-sm font-semibold">{f.f}</code>
					<p class="text-sm text-muted-foreground">{f.d}</p>
				</div>
			</div>
		{/each}
	</div>
	<p class="mt-8 text-center text-sm text-muted-foreground">
		{tr('También', 'Also')} <code class="font-mono">print()</code>, <code class="font-mono">summary()</code> {tr('y', 'and')} <code class="font-mono">plot()</code> {tr('para cada tabla de estimaciones.', 'for every estimate table.')}
	</p>
</section>
