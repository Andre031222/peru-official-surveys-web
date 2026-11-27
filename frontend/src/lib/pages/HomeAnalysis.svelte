<script lang="ts">
	import { ChevronRight, Gauge, Link2, Map as MapIcon, Table } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { sibling } from '#lib/site.ts';
	import { BANDS, INDICATORS } from '#lib/indicators.ts';
	import Hero from '#lib/components/Hero.svelte';
	import Terminal from '#lib/components/Terminal.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import CountUp from '#lib/components/CountUp.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import PhotoGrid from '#lib/components/PhotoGrid.svelte';
	import { ANALYSIS_PHOTOS } from '#lib/photos.ts';
	import outIndicator from '#lib/data/out_indicator.txt?raw';
	import outQuality from '#lib/data/out_quality.txt?raw';
	import outUnemployment from '#lib/data/out_unemployment.txt?raw';

	const steps = [
		{ tab: '1 · fpa_indicator()', code: 'library(faperu.analysis)\np <- fpa_indicator("pobreza_monetaria", 2024, by = "department")\np', output: outIndicator },
		{ tab: '2 · summary()', code: 'summary(p)   # estimates per INEI quality band', output: outQuality },
		{ tab: '3 · by = "area"', code: 'fpa_indicator("desempleo", 2024, by = "area")', output: outUnemployment }
	];
	const link = 'group inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline';
</script>

<svelte:head><title>faperu.analysis · {tr('indicadores oficiales del Perú en R', "Peru's official indicators in R")}</title></svelte:head>

<Hero
	eyebrow={tr('Paquete de R · estimación con diseño muestral', 'R package · design-based estimation')}
	title={tr('Cifras oficiales,', 'Official figures,')}
	accent={tr('con su precisión.', 'with their precision.')}
	lead={tr(
		'Media, proporción o total con error estándar, intervalo y la banda de calidad del INEI. Siete indicadores que dan las cifras oficiales 2024, uniones entre encuestas, tablas y mapas.',
		"Mean, proportion or total with standard error, interval and INEI's quality band. Seven indicators that match the official 2024 figures, links across surveys, tables and maps."
	)}
	primary={{ href: '/guide', label: tr('Empezar', 'Get started') }}
	secondary={{ href: '/indicators', label: tr('Ver los indicadores', 'See the indicators') }}
/>

<!-- Numbers -->
<section class="border-y bg-muted/50">
	<div class="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-4 py-12 text-center sm:grid-cols-4">
		{#each [{ v: 7, l: tr('indicadores verificados', 'checked indicators') }, { v: 4, l: tr('bandas de calidad del INEI', 'INEI quality bands') }, { v: 25, l: tr('departamentos en cada mapa', 'departments per map') }, { v: 1874, l: tr('distritos para unir encuestas', 'districts to link surveys') }] as n, i (n.l)}
			<div use:reveal={i * 70}>
				<p class="text-4xl font-semibold tracking-tight sm:text-5xl"><CountUp value={n.v} /></p>
				<p class="mt-1 text-sm text-muted-foreground">{n.l}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Same as INEI -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Verificado contra el INEI', 'Checked against INEI')}
		title={tr('Las mismas cifras que publica el INEI.', 'The same figures INEI publishes.')}
		mark={tr('mismas cifras', 'same figures')}
		lead={tr('Calculadas con los microdatos de 2024 y el diseño muestral de cada encuesta.', 'Computed from the 2024 microdata with each survey design.')}
	/>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each INDICATORS.slice(0, 4) as ind, i (ind.id)}
			<a use:reveal={i * 60} href="/indicators#{ind.id}" class="rounded-2xl bg-muted p-6 transition-colors hover:bg-faperu-soft">
				<div class="flex items-center justify-between text-sm"><span class="grid size-9 place-items-center rounded-lg {ind.tint}"><ind.icon class="size-[18px] {ind.fg}" /></span><span class="text-muted-foreground">{ind.survey} 2024</span></div>
				<p class="mt-6 text-5xl font-semibold tracking-tight tabular-nums">{i18n.num(ind.ours, 2)}<span class="text-2xl text-muted-foreground">%</span></p>
				<p class="mt-2 font-medium">{i18n.lang === 'es' ? ind.es : ind.en}</p>
				<p class="mt-1 text-sm text-muted-foreground">INEI: {i18n.num(ind.inei, 1)} %</p>
			</a>
		{/each}
	</div>
	<p class="mt-6 text-center"><a href="/indicators" class={link}>{tr('Los siete indicadores', 'All seven indicators')}<ChevronRight class="size-4" /></a></p>
</section>

<!-- What the figures are about -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		label={tr('Detrás de cada cifra', 'Behind every figure')}
		title={tr('Cada indicador habla de personas.', 'Every indicator is about people.')}
		mark={tr('de personas.', 'about people.')}
		lead={tr('Por eso importa estimarlo bien, con su error y su calidad.', 'That is why it matters to estimate it well, with its error and quality.')}
	/>
	<PhotoGrid photos={ANALYSIS_PHOTOS} />
</section>

<!-- Maps -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle label={tr('Mapas', 'Maps')} title={tr('Del microdato al mapa, en una línea.', 'From microdata to map, in one line.')} mark={tr('en una línea.', 'in one line.')} />
	<div class="grid gap-4 md:grid-cols-2">
		{#each [{ src: '/img/map_poverty.png', t: tr('Pobreza monetaria', 'Monetary poverty'), s: 'ENAHO 2024', c: 'fpa_map(fpa_indicator("pobreza_monetaria", 2024, by = "department"))' }, { src: '/img/map_anaemia.png', t: tr('Anemia, 6 a 35 meses', 'Anaemia, 6-35 months'), s: 'ENDES 2024', c: 'fpa_map(fpa_indicator("anemia_6_35", 2024, by = "department"))' }] as m, i (m.src)}
			<figure use:reveal={i * 100} class="rounded-2xl bg-muted p-8">
				<figcaption><p class="text-xl font-semibold">{m.t}</p><p class="text-sm text-muted-foreground">{m.s}</p></figcaption>
				<img src={m.src} alt={m.t} class="mx-auto mt-6 h-96 w-auto object-contain" loading="lazy" width="840" height="1200" />
				<code class="mt-6 block rounded-xl bg-background px-3 py-2 font-mono text-xs break-all text-code-foreground">{m.c}</code>
			</figure>
		{/each}
	</div>
</section>

<!-- See it work -->
<section class="mx-auto max-w-5xl px-4 pt-20">
	<SectionTitle label={tr('Así se usa', 'How it looks')} title={tr('Cada cifra, con su calidad.', 'Every figure, with its quality.')} mark={tr('con su calidad.', 'with its quality.')} lead={tr('Salida real de R.', 'Real R output.')} />
	<div use:reveal><Terminal {steps} /></div>
</section>

<!-- Quality and tools -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<div class="grid gap-4 md:grid-cols-6">
		<div use:reveal class="rounded-2xl bg-muted p-8 md:col-span-3">
			<Gauge class="size-6 text-chart-2" />
			<h3 class="mt-4 text-2xl font-semibold tracking-tight">{tr('La calidad del INEI.', "INEI's quality bands.")}</h3>
			<p class="mt-2 text-muted-foreground">{tr('Según el coeficiente de variación de cada estimación.', 'From the coefficient of variation of each estimate.')}</p>
			<div class="mt-6 space-y-3 text-sm">
				{#each BANDS as b (b.q)}
					<div class="grid grid-cols-[7rem_1fr_4rem] items-center gap-3">
						<span class="font-medium first-letter:uppercase">{i18n.lang === 'es' ? b.q : b.en}</span>
						<div class="h-2.5 overflow-hidden rounded-full bg-background"><div use:reveal class="bar h-full rounded-full {b.bar}" style="--w:{b.w}%"></div></div>
						<span class="text-right font-mono text-xs text-muted-foreground">{b.cv}</span>
					</div>
				{/each}
			</div>
		</div>
		{#each [{ i: Link2, c: 'text-chart-3', t: tr('Une encuestas.', 'Link surveys.'), d: tr('Por departamento o distrito y año, en el marco del Censo 2017.', 'By department or district and year, on the 2017 Census frame.') }, { i: Table, c: 'text-chart-4', t: tr('Tablas para tu artículo.', 'Tables for your paper.'), d: tr('En LaTeX o Markdown, con la nota de calidad.', 'In LaTeX or Markdown, with the quality note.') }, { i: MapIcon, c: 'text-chart-1', t: tr('Mapas listos.', 'Ready maps.'), d: tr('Con los límites del INEI, guardados en caché.', 'On INEI boundaries, cached.') }] as c, i (c.t)}
			<div use:reveal={i * 80} class="rounded-2xl bg-muted p-8 md:col-span-3">
				<c.i class="size-6 {c.c}" />
				<h3 class="mt-4 text-xl font-semibold tracking-tight">{c.t}</h3>
				<p class="mt-2 text-muted-foreground">{c.d}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Where the data comes from. -->
<section class="mx-auto max-w-6xl px-4 pt-20">
	<a use:reveal href={sibling.url} class="group grid items-center gap-8 overflow-hidden rounded-2xl bg-muted p-10 md:grid-cols-[1fr_auto] md:p-14">
		<div>
			<p class="eyebrow">{tr('Antes del análisis', 'Before the analysis')}</p>
			<h2 class="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{tr('¿Necesitas los datos? Empieza con faperu.', 'Need the data? Start with faperu.')}</h2>
			<p class="mt-3 max-w-lg text-lg text-muted-foreground">{tr('De donde vienen los datos: diez encuestas y censos oficiales, descargados, verificados y listos para ponderar.', 'Where the data comes from: ten official surveys and censuses, downloaded, verified and ready to weight.')}</p>
			<span class="mt-5 inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu group-hover:underline">{tr('Ir al sitio', 'Go to its site')}<ChevronRight class="size-4" /></span>
		</div>
		<Logo class="mx-auto h-56 w-auto transition-transform" alt="" />
	</a>
</section>
