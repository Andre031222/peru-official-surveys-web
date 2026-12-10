<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { ChartColumn, Gauge, Link2, Map as MapIcon, Sparkles, Table } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import outUnemployment from '#lib/data/out_unemployment.txt?raw';
	import outIndicator from '#lib/data/out_indicator.txt?raw';
	import outQuality from '#lib/data/out_quality.txt?raw';
	import outFert from '#lib/data/out_ena_fertiliser.txt?raw';
	import enaYear from '#lib/data/ena_year.txt?raw';
	import enaCor from '#lib/data/ena_correlation.txt?raw';
	import enaLink from '#lib/data/ena_link.json';
	import mapPov from '#lib/data/map_poverty.csv?raw';
	import mapAn from '#lib/data/map_anaemia.csv?raw';
	import PeruMap, { type Value } from '#lib/components/PeruMap.svelte';

	// The department tables behind the maps, as percentages.
	const parse = (csv: string): Value[] =>
		csv.trim().split('\n').slice(1).map((l) => {
			const c = l.split(',').map((x) => x.replace(/"/g, ''));
			return { code: c[0], name: c[1], v: +c[2] * 100, lo: +c[3] * 100, hi: +c[4] * 100, cv: +c[5], q: c[6] };
		});
	let mapPick = $state(0);
	import { i18n } from '#lib/i18n.svelte.ts';
	import Scatter from '#lib/components/analysis/Scatter.svelte';

	// The ENA example: fertiliser use (ENA) next to rural income (ENAHO), by
	// department, for the latest year in both surveys (scripts/ena_example.R).
	const year = enaYear.trim();
	const cor = Number(enaCor.trim());
	const points = (enaLink as { code: string; name: string; fertiliser: number; fertiliser_quality: string; income: number }[])
		.map((d) => ({ code: d.code, name: d.name, x: d.income, y: d.fertiliser, q: d.fertiliser_quality }));
	const enaCode = `library(faperu)
# El año más reciente de las dos encuestas: ${year}
year <- max(intersect(fa_years("ena"), fa_years("enaho")))

# ENA: ¿usó fertilizantes? (P238), por productor
fert <- fa_estimate(fa_design(productores, "ena"),
                    "fert", type = "prop",
                    by = "department")

# ENAHO: ingreso rural por persona al mes
ingreso <- fa_estimate(rural, "ingreso",
                       by = "department")

# Se unen por departamento, no por persona
fa_link(fertilizantes = fert, ingreso = ingreso)
fa_map(fert, palette = "Greens")`;

	// INEI rates each estimate by its coefficient of variation.
	const bands = $derived([
		{ q: 'muy buena', cv: '< 5 %', c: 'bg-chart-1', d: tr('Se publica sin reservas', 'Published as is') },
		{ q: 'buena', cv: '5–10 %', c: 'bg-chart-2', d: tr('Confiable', 'Reliable') },
		{ q: 'aceptable', cv: '10–15 %', c: 'bg-chart-4', d: tr('Usar con cuidado', 'Use with care') },
		{ q: 'referencial', cv: tr('> 15 % o < 30 casos', '> 15% or < 30 cases'), c: 'bg-chart-5', d: tr('Solo como referencia', 'For reference only') }
	]);

	const fns = $derived([
		{ f: 'fa_estimate()', d: tr('Media, proporción o total con EE, IC, CV y calidad', 'Mean, proportion or total with SE, CI, CV and quality'), i: ChartColumn },
		{ f: 'fa_quality()', d: tr('Banda de calidad del INEI', 'INEI quality band'), i: Gauge },
		{ f: 'fa_indicators()', d: tr('Indicadores listos y su fuente oficial', 'Ready indicators and their official source'), i: Sparkles },
		{ f: 'fa_indicator()', d: tr('Calcula un indicador listo', 'Computes a ready indicator'), i: Sparkles },
		{ f: 'fa_link()', d: tr('Une encuestas por distrito y año', 'Links surveys by district and year'), i: Link2 },
		{ f: 'fa_map()', d: tr('Mapa con los límites del INEI', "Map on INEI's boundaries"), i: MapIcon },
		{ f: 'fa_table()', d: tr('Tabla para el artículo, en LaTeX o Markdown', 'Table for the paper, in LaTeX or Markdown'), i: Table }
	]);
	// Each step and function gets its own colour from the chart palette.
	const maps = $derived([
		{ id: 'pov', t: tr('Pobreza', 'Poverty'), s: tr(`Personas en pobreza monetaria, ENAHO ${YEAR}`, `People in monetary poverty, ENAHO ${YEAR}`), v: parse(mapPov), ramp: ['#fff1e0', '#c2410c'] as [string, string], png: '/img/map_poverty.png' },
		{ id: 'an', t: tr('Anemia infantil', 'Child anaemia'), s: tr(`Niños de 6 a 35 meses con anemia, ENDES ${YEAR}`, `Children 6-35 months with anaemia, ENDES ${YEAR}`), v: parse(mapAn), ramp: ['#fde7f0', '#c0135a'] as [string, string], png: '/img/map_anaemia.png' },
		{ id: 'fert', t: tr('Fertilizantes', 'Fertilisers'), s: tr(`Productores que usan fertilizantes, ENA ${year}`, `Producers using fertilisers, ENA ${year}`), v: (enaLink as { code: string; name: string; fertiliser: number; fertiliser_quality: string }[]).map((d) => ({ code: d.code, name: d.name, v: d.fertiliser * 100, q: d.fertiliser_quality })), ramp: ['#e6f6ec', '#15803d'] as [string, string], png: '/img/map_fertiliser.png' }
	]);
	const PAL = ['text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4', 'text-chart-5'];
</script>

<svelte:head><title>{tr('Guía', 'Guide')} · faperu</title></svelte:head>

<section class="mx-auto max-w-5xl px-4 pt-3 sm:pt-4">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Guía', 'Guide')}</p>
		<h1 class="mt-3 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">{tr('Analizar los datos', 'Analysing the data')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">{tr('Estimaciones con su precisión, la calidad del INEI, indicadores listos, uniones entre encuestas y mapas.', "Estimates with their precision, INEI quality bands, ready indicators, links across surveys and maps.")}</p>
	</div>
	<div use:reveal={100} class="mt-10">
		<CodeBlock title={tr('del dato al mapa', 'from data to map')} code={`library(faperu)\np <- fa_indicator("pobreza_monetaria", ${YEAR}, by = "department")\nfa_table(p, format = "latex")   # table for the paper\nfa_map(p)                       # map on INEI boundaries`} />
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Más que un promedio', 'More than a mean')}
		title={tr('Cada cifra con su precisión', 'Every figure with its precision')}
		mark={tr('precisión', 'precision')}
		lead={tr('El INEI califica cada estimación por su coeficiente de variación. faperu hace lo mismo con cualquier indicador y en cualquier nivel: nacional, área, departamento o distrito.', 'INEI rates each estimate by its coefficient of variation. faperu does the same for any indicator at any level: national, area, department or district.')}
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
		<div use:reveal><CodeBlock title={tr('desempleo por área', 'unemployment by area')} code={`library(faperu)\nfa_indicator("desempleo", ${YEAR}, by = "area")`} output={outUnemployment} /></div>
		<div use:reveal={100}><CodeBlock title={tr('calidad de 25 cifras', 'quality of 25 figures')} code={`p <- fa_indicator("pobreza_monetaria", ${YEAR}, by = "department")\nsummary(p)`} output={outQuality} /></div>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr(`Datos reales, ${YEAR}`, `Real data, ${YEAR}`)}
		title={tr('Del microdato al mapa', 'From microdata to map')}
		mark={tr('al mapa', 'to map')}
	/>
	<div class="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
		<div use:reveal class="min-w-0"><CodeBlock title={tr('pobreza por departamento', 'poverty by department')} code={`p <- fa_indicator("pobreza_monetaria", ${YEAR}, by = "department")\np`} output={outIndicator} /></div>
		<div use:reveal={100} class="min-w-0 rounded-[1.5rem] border bg-card p-4 sm:p-5">
			<div class="flex flex-wrap gap-1.5" role="tablist" aria-label={tr('Mapa', 'Map')}>
				{#each maps as m, i (m.id)}
					<button type="button" role="tab" aria-selected={mapPick === i} onclick={() => (mapPick = i)} class="rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors {mapPick === i ? 'bg-faperu-soft text-faperu ring-1 ring-primary/30' : 'bg-muted text-muted-foreground hover:text-foreground'}">{m.t}</button>
				{/each}
			</div>
			<p class="mt-2 text-xs text-muted-foreground">{maps[mapPick].s}</p>
			<div class="mt-4">
				{#key mapPick}<PeruMap values={maps[mapPick].v} ramp={maps[mapPick].ramp} />{/key}
			</div>
			<details class="mt-4 rounded-xl bg-muted p-3">
				<summary class="cursor-pointer text-sm font-medium">{tr('Así lo dibuja fa_map() en R', 'How fa_map() draws it in R')}</summary>
				<img src={maps[mapPick].png} alt={tr('Mapa hecho con fa_map()', 'Map made with fa_map()')} class="mx-auto mt-3 max-h-[26rem] w-auto rounded-lg bg-white p-2" loading="lazy" />
			</details>
		</div>
	</div>
</section>

<!-- A real cross-survey example, always with the latest year. -->
<section class="mx-auto max-w-6xl px-4 pt-16">
	<SectionTitle
		label={tr(`Ejemplo real, ${year}`, `Real example, ${year}`)}
		title={tr('Fertilizantes e ingresos: dos encuestas, un mismo mapa', 'Fertilisers and income: two surveys, one map')}
		mark={tr('dos encuestas', 'two surveys')}
		lead={tr(
			'La ENA pregunta a los productores si usaron fertilizantes; la ENAHO mide el ingreso de los hogares. Son muestras distintas, así que no se unen persona por persona sino por departamento, cada cifra con su propio diseño muestral y su calidad.',
			'The ENA asks producers whether they used fertilisers; the ENAHO measures household income. They are different samples, so they are joined by department, not person by person, each figure with its own sampling design and quality.'
		)}
	/>
	<div class="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
		<div use:reveal class="rounded-2xl border bg-card p-4">
			<Scatter
				{points}
				xLabel={tr(`Ingreso rural por persona al mes (S/, ENAHO ${year})`, `Rural income per person per month (S/, ENAHO ${year})`)}
				yLabel={tr(`Productores que usan fertilizantes (ENA ${year})`, `Producers using fertilisers (ENA ${year})`)}
				xFmt={(v) => `S/ ${i18n.num(v, 0)}`}
				yFmt={(v) => `${i18n.num(100 * v, 0)} %`}
			/>
		</div>
		<figure use:reveal={100} class="overflow-hidden rounded-2xl border bg-white p-2">
			<img src="/img/map_fertiliser.png" alt={tr(`Mapa de uso de fertilizantes ${year}`, `Fertiliser use map ${year}`)} class="mx-auto h-[30rem] w-auto object-contain" width="1105" height="1360" loading="lazy" />
		</figure>
	</div>
	<div class="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
		<div use:reveal><CodeBlock title={tr('el código, resumido', 'the code, in short')} code={enaCode} /></div>
		<div use:reveal={100} class="rounded-2xl bg-muted p-6 text-[15px] leading-relaxed">
			<p class="font-semibold">{tr('Qué se ve', 'What it shows')}</p>
			<p class="mt-2 text-muted-foreground">
				{tr(
					`Entre ${points.length} departamentos, la correlación entre ingreso rural y uso de fertilizantes es de ${i18n.num(cor, 2)}: casi ninguna. El uso depende más de la región (costa y sierra central frente a la Amazonía) que del ingreso.`,
					`Across ${points.length} departments, the correlation between rural income and fertiliser use is ${i18n.num(cor, 2)}: almost none. Use depends more on the region (coast and central highlands against the Amazon) than on income.`
				)}
			</p>
			<p class="mt-3 text-muted-foreground">
				{tr(
					'Son promedios por departamento: no dicen nada de cada productor. Las cifras con asterisco son solo referenciales (CV mayor a 15 % o pocos casos), y las empresas agropecuarias de la ENA, que no tienen ubicación, cuentan en la cifra nacional pero no en los departamentos.',
					'These are department averages: they say nothing about each producer. Figures with an asterisk are a reference only (CV above 15% or few cases), and the ENA farm firms, which carry no location, count in the national figure but not in the departments.'
				)}
			</p>
			<a href="https://github.com/Andre031222/peru-official-surveys-web/blob/main/scripts/ena_example.R" class="mt-4 inline-flex text-sm font-medium text-faperu hover:underline">{tr('Ver el script completo', 'See the full script')}</a>
		</div>
	</div>
	<details class="mt-5 rounded-2xl border bg-card p-4">
		<summary class="cursor-pointer text-sm font-medium">{tr('Salida de fa_estimate() para la ENA', 'fa_estimate() output for the ENA')}</summary>
		<pre class="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-muted-foreground">{outFert}</pre>
	</details>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle label={tr('Siete funciones', 'Seven functions')} title={tr('Todo con el prefijo fa_', 'Everything starts with fa_')} mark="fa_" />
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
