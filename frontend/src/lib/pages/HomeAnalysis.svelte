<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { CircleCheck } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { INDICATORS } from '#lib/indicators.ts';
	import { ANAEMIA, POVERTY, countByQuality, qualityColor } from '#lib/estimates.ts';
	import { ANALYSIS_PHOTOS } from '#lib/photos.ts';
	import BarChart from '#lib/components/analysis/BarChart.svelte';
	import Donut from '#lib/components/analysis/Donut.svelte';
	import Terminal from '#lib/components/Terminal.svelte';
	import InstallTabs from '#lib/components/InstallTabs.svelte';
	import PhotoGrid from '#lib/components/PhotoGrid.svelte';
	import outIndicator from '#lib/data/out_indicator.txt?raw';
	import outQuality from '#lib/data/out_quality.txt?raw';
	import outUnemployment from '#lib/data/out_unemployment.txt?raw';

	// The dashboard shows one indicator at a time; the switch updates the
	// chart, the map, the quality ring and the table together.
	const views = $derived([
		{ id: 'poverty', label: tr('Pobreza monetaria', 'Monetary poverty'), survey: `ENAHO ${YEAR}`, rows: POVERTY, map: '/img/map_poverty.png', max: 0.55, call: `fa_indicator("pobreza_monetaria", ${YEAR}, by = "department")` },
		{ id: 'anaemia', label: tr('Anemia, 6 a 35 meses', 'Anaemia, 6-35 months'), survey: `ENDES ${YEAR}`, rows: ANAEMIA, map: '/img/map_anaemia.png', max: 0.75, call: `fa_indicator("anemia_6_35", ${YEAR}, by = "department")` }
	]);
	let pick = $state<'poverty' | 'anaemia'>('poverty');
	const view = $derived(views.find((v) => v.id === pick) ?? views[0]);

	const kpis = INDICATORS.filter((i) => ['pobreza_monetaria', 'anemia_6_35', 'desempleo', 'informalidad'].includes(i.id));
	const steps = [
		{ tab: 'fa_indicator()', code: `library(faperu)\np <- fa_indicator("pobreza_monetaria", ${YEAR}, by = "department")\np`, output: outIndicator },
		{ tab: 'summary()', code: 'summary(p)', output: outQuality },
		{ tab: 'by = "area"', code: `fa_indicator("desempleo", ${YEAR}, by = "area")`, output: outUnemployment }
	];
	const card = 'rounded-2xl border bg-card';
	const pct = (v: number) => i18n.num(100 * v, 1);
</script>

<svelte:head><title>{tr('Tablero', 'Dashboard')} · faperu</title></svelte:head>

<!-- Heading -->
<div class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="eyebrow">{tr(`Perú ${YEAR} · estimación con diseño muestral`, `Peru ${YEAR} · design-based estimation`)}</p>
		<h1 class="mt-1 text-3xl sm:text-4xl">{tr('Cifras oficiales, con su precisión.', 'Official figures, with their precision.')}</h1>
	</div>
	<div class="inline-flex rounded-xl border bg-muted p-1" role="tablist" aria-label={tr('Indicador', 'Indicator')}>
		{#each views as v (v.id)}
			<button type="button" role="tab" aria-selected={pick === v.id} onclick={() => (pick = v.id as 'poverty' | 'anaemia')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {pick === v.id ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}">
				{v.label}
			</button>
		{/each}
	</div>
</div>

<!-- KPI cards: four official figures against INEI. -->
<div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
	{#each kpis as k, i (k.id)}
		<a use:reveal={i * 50} href="/indicators#{k.id}" class="{card} p-5 transition-colors hover:border-foreground/30">
			<div class="flex items-center justify-between">
				<span class="grid size-9 place-items-center rounded-lg {k.tint}"><k.icon class="size-[18px] {k.fg}" /></span>
				<span class="inline-flex items-center gap-1 text-xs font-medium text-ok"><CircleCheck class="size-3.5" />INEI {i18n.num(k.inei, 1)}</span>
			</div>
			<p class="mt-4 text-sm text-muted-foreground">{i18n.lang === 'es' ? k.es : k.en}</p>
			<p class="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{i18n.num(k.ours, 2)}<span class="text-lg text-muted-foreground"> %</span></p>
			<p class="mt-1 text-xs text-muted-foreground">{k.survey} {YEAR}</p>
		</a>
	{/each}
</div>

<!-- Chart, map and quality -->
<div class="mt-4 grid gap-4 xl:grid-cols-3">
	<section use:reveal class="{card} p-5 xl:col-span-2">
		<div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
			<h2 class="text-lg">{view.label} <span class="text-sm font-normal text-muted-foreground">· {tr('por departamento', 'by department')}</span></h2>
			<span class="text-xs text-muted-foreground">{view.survey} · %</span>
		</div>
		<BarChart rows={view.rows} max={view.max} />
	</section>
	<div class="grid gap-4">
		<section use:reveal={80} class="{card} p-5">
			<h2 class="text-lg">{tr('Mapa', 'Map')}</h2>
			<img src={view.map} alt={view.label} class="mx-auto mt-2 h-72 w-auto object-contain" width="840" height="1200" />
			<code class="mt-3 block rounded-lg bg-muted px-2.5 py-1.5 font-mono text-[11px] break-all text-code-foreground">fa_map({view.call})</code>
		</section>
		<section use:reveal={120} class="{card} p-5">
			<h2 class="mb-4 text-lg">{tr('Calidad de las 25 cifras', 'Quality of the 25 figures')}</h2>
			<Donut parts={countByQuality(view.rows)} label={tr('Cifras por banda de calidad', 'Figures per quality band')} />
		</section>
	</div>
</div>

<!-- Table and code -->
<div class="mt-4 grid gap-4 xl:grid-cols-5">
	<section use:reveal class="{card} overflow-hidden xl:col-span-3">
		<h2 class="border-b px-5 py-4 text-lg">{tr('Tabla por departamento', 'Table by department')}</h2>
		<div class="max-h-[26rem] overflow-auto">
			<table class="w-full text-sm">
				<thead class="sticky top-0 bg-card text-xs text-muted-foreground">
					<tr class="border-b">
						<th class="px-5 py-2.5 text-left font-medium">{tr('Departamento', 'Department')}</th>
						<th class="px-3 py-2.5 text-right font-medium">%</th>
						<th class="hidden px-3 py-2.5 text-right font-medium sm:table-cell">IC 95 %</th>
						<th class="px-3 py-2.5 text-right font-medium">CV</th>
						<th class="px-5 py-2.5 text-left font-medium">{tr('Calidad', 'Quality')}</th>
					</tr>
				</thead>
				<tbody>
					{#each view.rows as r (r.code)}
						<tr class="border-b last:border-0 hover:bg-muted/60">
							<td class="px-5 py-2">{r.name}</td>
							<td class="px-3 py-2 text-right font-medium tabular-nums">{pct(r.est)}</td>
							<td class="hidden px-3 py-2 text-right text-muted-foreground tabular-nums sm:table-cell">{pct(r.lo)} – {pct(r.hi)}</td>
							<td class="px-3 py-2 text-right tabular-nums">{i18n.num(r.cv, 1)}</td>
							<td class="px-5 py-2">
								<span class="inline-flex items-center gap-1.5 text-xs"><span class="size-2 rounded-full" style="background:{qualityColor(r.quality)}"></span>{r.quality}</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
	<div class="grid content-start gap-4 xl:col-span-2">
		<section use:reveal={80} class="{card} p-5">
			<h2 class="mb-3 text-lg">{tr('Instalar', 'Install')}</h2>
			<InstallTabs />
		</section>
		<section use:reveal={120}>
			<Terminal {steps} />
		</section>
	</div>
</div>

<!-- Behind the figures -->
<section use:reveal class="mt-10">
	<h2 class="text-2xl">{tr('Detrás de cada cifra hay personas.', 'Behind every figure there are people.')}</h2>
	<p class="mt-1 mb-5 text-muted-foreground">{tr('Por eso importa estimarla bien, con su error y su calidad.', 'That is why it matters to estimate it well, with its error and quality.')}</p>
	<PhotoGrid photos={ANALYSIS_PHOTOS} />
</section>
