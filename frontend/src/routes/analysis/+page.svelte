<script lang="ts">
	import { BookOpen, ChartColumn, Gauge, Link2, Map as MapIcon, Sparkles, Table } from '@lucide/svelte';
	import { DOCS_ANALYSIS, INSTALL_ANALYSIS, REPO_ANALYSIS } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import CopyLine from '#lib/components/CopyLine.svelte';
	import GitHubIcon from '#lib/components/GitHubIcon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import outUnemployment from '#lib/data/out_unemployment.txt?raw';
	import outIndicator from '#lib/data/out_indicator.txt?raw';
	import outQuality from '#lib/data/out_quality.txt?raw';

	// INEI rates each estimate by its coefficient of variation.
	const bands = $derived([
		{ q: 'muy buena', cv: '< 5 %', c: 'bg-analysis', d: tr('Se publica sin reservas', 'Published as is') },
		{ q: 'buena', cv: '5–10 %', c: 'bg-analysis/70', d: tr('Confiable', 'Reliable') },
		{ q: 'aceptable', cv: '10–15 %', c: 'bg-amber-500', d: tr('Usar con cuidado', 'Use with care') },
		{ q: 'referencial', cv: '> 15 %', c: 'bg-faperu', d: tr('Solo como referencia', 'For reference only') }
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
</script>

<svelte:head><title>faperu.analysis · {tr('indicadores con su diseño muestral', 'indicators with their survey design')}</title></svelte:head>

<section class="border-b">
	<div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.1fr_1fr]">
		<div use:reveal class="min-w-0">
			<div class="flex items-center gap-3">
				<Logo class="size-14" tone="analysis" />
				<span class="rounded-full border px-3 py-1 font-mono text-xs">v0.1.0 · MIT</span>
			</div>
			<h1 class="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">faperu.analysis</h1>
			<p class="mt-3 text-xl text-muted-foreground text-pretty">
				{tr('Convierte los datos de faperu en cifras oficiales: con su error estándar, la banda de calidad del INEI, tablas para tu artículo y mapas.', "Turns faperu's data into official figures: with their standard error, INEI's quality band, tables for your paper and maps.")}
			</p>
			<CopyLine text={INSTALL_ANALYSIS} class="mt-7" />
			<div class="mt-5 flex flex-wrap gap-3">
				<a href={DOCS_ANALYSIS} class="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><BookOpen class="size-4" />{tr('Documentación', 'Documentation')}</a>
				<a href={REPO_ANALYSIS} class="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-muted"><GitHubIcon />GitHub</a>
			</div>
		</div>
		<figure use:reveal={120} class="rounded-xl border bg-card p-5">
			<img src="/img/map_poverty.png" alt={tr('Mapa de pobreza monetaria 2024 por departamento', 'Monetary poverty by department, 2024')} class="mx-auto h-[26rem] w-auto object-contain" width="840" height="1200" />
			<figcaption class="mt-3 text-center text-sm text-muted-foreground">
				<code class="font-mono break-all text-foreground">fpa_map(fpa_indicator("pobreza_monetaria", 2024, by = "department"))</code>
			</figcaption>
		</figure>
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
			<div use:reveal={i * 70} class="rounded-xl border bg-card p-5">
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

<section class="mx-auto max-w-6xl px-4 pt-28">
	<SectionTitle
		label={tr('Datos reales, 2024', 'Real data, 2024')}
		title={tr('Del microdato al mapa', 'From microdata to map')}
		mark={tr('al mapa', 'to map')}
	/>
	<div class="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
		<div use:reveal><CodeBlock title={tr('pobreza por departamento', 'poverty by department')} code={'p <- fpa_indicator("pobreza_monetaria", 2024, by = "department")\np'} output={outIndicator} /></div>
		<figure use:reveal={100} class="rounded-xl border bg-card p-4">
			<img src="/img/map_anaemia.png" alt={tr('Mapa de anemia infantil 2024', 'Child anaemia map 2024')} class="mx-auto h-96 w-auto object-contain" width="840" height="1200" loading="lazy" />
			<figcaption class="mt-2 text-center text-sm text-muted-foreground">{tr('Anemia de 6 a 35 meses, ENDES 2024', 'Anaemia, 6-35 months, ENDES 2024')}</figcaption>
		</figure>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-28">
	<SectionTitle label={tr('Siete funciones', 'Seven functions')} title={tr('Todo con el prefijo fpa_', 'Everything starts with fpa_')} mark="fpa_" />
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each fns as f, i (f.f)}
			<div use:reveal={(i % 3) * 60} class="flex items-start gap-3 rounded-xl border bg-card p-4">
				<f.i class="mt-0.5 size-4 shrink-0 text-analysis" />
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
