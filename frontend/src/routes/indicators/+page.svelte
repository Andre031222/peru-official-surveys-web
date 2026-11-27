<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { CircleCheck } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { INDICATORS } from '#lib/indicators.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	// Distance from the official figure, in percentage points.
	const gap = (a: number, b: number) => Math.abs(a - b);
</script>

<svelte:head><title>{tr('Indicadores', 'Indicators')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Indicadores listos', 'Ready indicators')}</p>
		<h1 class="mt-3 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
			{tr('Siete indicadores,', 'Seven indicators,')} <span class="text-brand">{tr('verificados.', 'checked.')}</span>
		</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
			{tr(
				`Cada uno se calcula con los microdatos y el diseño muestral, y se compara con la cifra que publicó el INEI para ${YEAR}. Las pruebas del paquete repiten esa comparación.`,
				`Each one is computed from the microdata and the survey design, and compared with the figure INEI published for ${YEAR}. The package tests repeat that comparison.`
			)}
		</p>
	</div>

	<div class="mt-12 grid gap-4 md:grid-cols-2">
		{#each INDICATORS as ind, i (ind.id)}
			<article use:reveal={(i % 2) * 80} id={ind.id} class="scroll-mt-28 rounded-2xl bg-muted p-7">
				<div class="flex items-start justify-between gap-4">
					<div class="flex items-center gap-3">
						<span class="grid size-11 place-items-center rounded-xl {ind.tint}"><ind.icon class="size-5 {ind.fg}" /></span>
						<div>
							<h2 class="font-semibold">{i18n.lang === 'es' ? ind.es : ind.en}</h2>
							<p class="text-sm text-muted-foreground">{ind.survey} {YEAR}</p>
						</div>
					</div>
					<span class="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-xs font-medium text-ok">
						<CircleCheck class="size-3.5" />{tr('coincide', 'matches')}
					</span>
				</div>
				<div class="mt-7 grid grid-cols-2 gap-4">
					<div>
						<p class="text-xs text-muted-foreground">faperu</p>
						<p class="text-4xl font-semibold tracking-tight tabular-nums">{i18n.num(ind.ours, 2)}<span class="text-xl text-muted-foreground"> %</span></p>
					</div>
					<div>
						<p class="text-xs text-muted-foreground">INEI</p>
						<p class="text-4xl font-semibold tracking-tight text-muted-foreground tabular-nums">{i18n.num(ind.inei, 1)}<span class="text-xl"> %</span></p>
					</div>
				</div>
				<p class="mt-4 text-xs text-muted-foreground">
					{tr('Diferencia', 'Difference')}: {i18n.num(gap(ind.ours, ind.inei), 2)} {tr('puntos', 'points')}{#if ind.split}&nbsp;· {ind.split}{/if}
				</p>
				<code class="mt-5 block rounded-xl bg-background px-3 py-2 font-mono text-xs text-code-foreground">fa_indicator("{ind.id}", {YEAR})</code>
				<p class="mt-3 text-xs text-muted-foreground">{tr('Fuente oficial', 'Official source')}: {ind.source}</p>
			</article>
		{/each}
	</div>

	<div use:reveal class="mt-16">
		<CodeBlock
			title={tr('lista y fuentes', 'list and sources')}
			code={`library(faperu)\nfa_indicators()                      # id, survey, label, checked years, source\nfa_indicator("desempleo", ${YEAR}, by = "department")`}
		/>
	</div>
</section>
