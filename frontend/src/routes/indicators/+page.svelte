<script lang="ts">
	import { CircleCheck } from '@lucide/svelte';
	import { fade } from 'svelte/transition';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { SERIES, TOTAL_MATCHED } from '#lib/series.ts';
	import SeriesChart from '#lib/components/SeriesChart.svelte';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	// One indicator at a time: its yearly series against INEI, then the table.
	let pick = $state(0);
	const s = $derived(SERIES[pick]);
	const rows = $derived([...s.points].reverse());
	const label = (src: string | null) => (src ?? '').replace(/,?\s*https?:\/\/\S+$/, '');
	const url = (src: string | null) => (src ?? '').match(/https?:\/\/\S+$/)?.[0];
	const lastOfficial = $derived([...s.points].reverse().find((p) => p.inei !== null));
</script>

<svelte:head><title>{tr('Indicadores', 'Indicators')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-6 sm:pt-8">
	<div class="max-w-3xl">
		<p class="eyebrow">{tr('Indicadores listos', 'Ready indicators')}</p>
		<h1 class="mt-3 text-4xl tracking-tight text-balance sm:text-6xl">{tr('Siete indicadores, comparados año por año con el INEI', 'Seven indicators, checked year by year against INEI')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
			{tr(
				`Cada cifra sale de los microdatos con su diseño muestral. Donde el INEI publicó la suya, las comparamos: las ${TOTAL_MATCHED} cifras nacionales coinciden al decimal. Las pruebas del paquete repiten esta comparación.`,
				`Each figure comes from the microdata with its sampling design. Where INEI published its own, we compare them: all ${TOTAL_MATCHED} national figures match to the decimal. The package tests repeat this check.`
			)}
		</p>
	</div>

	<div class="mt-10 grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
		<!-- The list: a row of chips on phones, a column on wide screens. -->
		<div class="-mx-4 overflow-x-auto px-4 lg:sticky lg:top-20 lg:mx-0 lg:self-start lg:overflow-visible lg:px-0" role="tablist" aria-label={tr('Indicador', 'Indicator')}>
			<div class="flex gap-2 lg:flex-col">
				{#each SERIES as x, i (x.id)}
					<button
						type="button"
						role="tab"
						aria-selected={pick === i}
						onclick={() => (pick = i)}
						class="flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors lg:w-full {pick === i ? 'border-transparent bg-foreground text-background' : 'bg-card hover:bg-muted'}"
					>
						<span class="grid size-8 shrink-0 place-items-center rounded-lg {pick === i ? 'bg-background/15' : x.tint}"><x.icon class="size-4 {pick === i ? '' : x.fg}" /></span>
						<span class="min-w-0">
							<span class="block text-sm font-semibold whitespace-nowrap lg:whitespace-normal">{i18n.lang === 'es' ? x.es : x.en}</span>
							<span class="text-xs opacity-70">{x.survey} · {x.matched} {tr('cifras oficiales', 'official figures')}</span>
						</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="min-w-0 rounded-[1.75rem] border bg-card p-4 sm:p-7">
			{#key s.id}
				<div in:fade={{ duration: 200 }}>
					<div class="flex flex-wrap items-start justify-between gap-4">
						<div class="min-w-0">
							<h2 class="text-2xl tracking-tight sm:text-3xl">{i18n.lang === 'es' ? s.es : s.en}</h2>
							<p class="mt-1 text-sm text-muted-foreground">{s.survey} {s.first}–{s.last} · {tr('porcentaje nacional', 'national percentage')}</p>
						</div>
						<span class="inline-flex items-center gap-1.5 rounded-full bg-ok/10 px-3 py-1 text-sm font-medium text-ok">
							<CircleCheck class="size-4" />{s.matched}/{s.matched} {tr('coinciden', 'match')}
						</span>
					</div>

					<dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
						<div class="rounded-2xl bg-muted p-4">
							<dt class="text-xs text-muted-foreground">faperu {lastOfficial?.year}</dt>
							<dd class="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums">{lastOfficial ? i18n.num(lastOfficial.est, 2) : '–'} %</dd>
						</div>
						<div class="rounded-2xl bg-muted p-4">
							<dt class="text-xs text-muted-foreground">INEI {lastOfficial?.year}</dt>
							<dd class="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-muted-foreground tabular-nums">{lastOfficial?.inei !== null && lastOfficial ? i18n.num(lastOfficial.inei, 1) : '–'} %</dd>
						</div>
						<div class="col-span-2 rounded-2xl bg-muted p-4 sm:col-span-1">
							<dt class="text-xs text-muted-foreground">{tr('Mayor diferencia', 'Largest gap')}</dt>
							<dd class="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums">{i18n.num(s.maxGap, 2)} <span class="text-base font-medium text-muted-foreground">{tr('puntos', 'points')}</span></dd>
						</div>
					</dl>

					<div class="mt-6"><SeriesChart points={s.points} height={320} /></div>
					<p class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
						<span class="flex items-center gap-1.5"><i class="h-0.5 w-4 rounded bg-teal"></i>faperu {tr('con su intervalo de 95 %', 'with its 95 % interval')}</span>
						<span class="flex items-center gap-1.5"><i class="size-2.5 rounded-full border-2 border-ink"></i>{tr('cifra publicada por el INEI', 'figure published by INEI')}</span>
						<span>{tr('Toca o pasa el puntero sobre un año.', 'Tap or hover a year.')}</span>
					</p>

					<div class="mt-8 overflow-x-auto rounded-2xl border">
						<table class="w-full min-w-[34rem] text-sm">
							<thead class="bg-muted text-left text-xs text-muted-foreground">
								<tr>
									<th class="px-4 py-2.5 font-medium">{tr('Año', 'Year')}</th>
									<th class="px-4 py-2.5 text-right font-medium">faperu</th>
									<th class="px-4 py-2.5 text-right font-medium">INEI</th>
									<th class="px-4 py-2.5 text-right font-medium">{tr('Diferencia', 'Gap')}</th>
									<th class="px-4 py-2.5 text-right font-medium">CV %</th>
									<th class="px-4 py-2.5 font-medium">{tr('Fuente', 'Source')}</th>
								</tr>
							</thead>
							<tbody>
								{#each rows as p (p.year)}
									<tr class="border-t">
										<td class="px-4 py-2 font-semibold tabular-nums">{p.year}</td>
										<td class="px-4 py-2 text-right tabular-nums">{i18n.num(p.est, 2)}</td>
										<td class="px-4 py-2 text-right tabular-nums">{p.inei === null ? '–' : i18n.num(p.inei, 1)}</td>
										<td class="px-4 py-2 text-right tabular-nums">{p.inei === null ? '' : i18n.num(Math.abs(p.est - p.inei), 2)}</td>
										<td class="px-4 py-2 text-right text-muted-foreground tabular-nums">{i18n.num(p.cv, 1)}</td>
										<td class="max-w-[16rem] truncate px-4 py-2 text-xs text-muted-foreground">
											{#if url(p.source)}<a class="hover:text-foreground hover:underline" href={url(p.source)} title={label(p.source)}>{label(p.source)}</a>{:else}{label(p.source)}{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{/key}
		</div>
	</div>

	<div class="mt-12">
		<CodeBlock
			title={tr('en R', 'in R')}
			code={`library(faperu)\nfa_indicators()                       # lista, años comprobados y fuentes\nfa_indicator("${s.id}", ${s.last})\nfa_indicator("${s.id}", ${s.last}, by = "department")`}
		/>
	</div>
</section>
