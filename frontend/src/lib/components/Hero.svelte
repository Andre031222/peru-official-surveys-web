<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { SERIES, TOTAL_MATCHED } from '#lib/series.ts';
	import InstallTabs from './InstallTabs.svelte';
	import SeriesChart from './SeriesChart.svelte';

	// The first screen: what faperu is, how to install it, and the proof that
	// its figures land on INEI's, drawn year by year.
	let { eyebrow, title, accent, lead, primary, secondary, extra }: {
		eyebrow: string;
		title: string;
		accent: string;
		lead: string;
		primary: { href: string; label: string };
		secondary: { href: string; label: string };
		extra?: Snippet;
	} = $props();

	// Every indicator with an INEI figure to compare, from four surveys.
	const shown = SERIES.filter((s) => s.matched > 0 && s.id !== 'anemia_6_35');
	let pick = $state(0);
	const s = $derived(shown[pick]);
	const short: Record<string, [string, string]> = {
		pobreza_monetaria: ['Pobreza', 'Poverty'],
		anemia_6_35_rm363: ['Anemia infantil', 'Child anaemia'],
		mujeres_productoras: ['Mujeres productoras', 'Women producers'],
		pobreza_extrema: ['Pobreza extrema', 'Extreme poverty'],
		desempleo: ['Desempleo', 'Unemployment'],
		informalidad: ['Empleo informal', 'Informal jobs']
	};
</script>

<section class="relative overflow-hidden">
	<div class="mx-auto grid max-w-6xl items-start gap-10 px-4 pt-3 pb-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-5 lg:pb-20">
		<div class="hero-in">
			<p class="eyebrow" style="--d:0ms">{eyebrow}</p>
			<h1 class="mt-3 text-[2.6rem] leading-[1.02] text-balance sm:text-6xl xl:text-[4.25rem]" style="--d:80ms">
				{title}{accent ? ' ' : ''}{accent}
			</h1>
			<p class="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty" style="--d:160ms">{lead}</p>
			<div class="mt-7 flex flex-wrap items-center gap-3" style="--d:240ms">
				<a href={primary.href} class="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95">
					{primary.label}<ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" />
				</a>
				<a href={secondary.href} class="inline-flex h-12 items-center rounded-full border px-6 text-[15px] font-semibold transition-colors hover:bg-muted">{secondary.label}</a>
			</div>
			<div class="mt-8 max-w-xl" style="--d:320ms"><InstallTabs /></div>
		</div>

		<figure class="hero-in rounded-[1.75rem] lg:mt-3 border bg-card p-4 shadow-[0_40px_80px_-40px_rgb(192_19_90/0.35)] sm:p-6" style="--d:200ms">
			<figcaption>
				<p class="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">{tr('¿Coincide con el INEI? Compruébalo.', 'Does it match INEI? See for yourself.')}</p>
				<p class="mt-1 text-sm text-muted-foreground">
					{tr(`La línea es lo que calcula faperu cada año; los círculos, la cifra que publicó el INEI. Las ${TOTAL_MATCHED} cifras nacionales coinciden al decimal.`, `The line is what faperu computes each year; the circles, the figure INEI published. All ${TOTAL_MATCHED} national figures match to the decimal.`)}
				</p>
			</figcaption>
			<div class="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label={tr('Indicador', 'Indicator')}>
				{#each shown as x, i (x.id)}
					<button
						type="button"
						role="tab"
						aria-selected={pick === i}
						onclick={() => (pick = i)}
						class="rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors {pick === i ? 'bg-faperu-soft text-faperu ring-1 ring-primary/30' : 'bg-muted text-muted-foreground hover:text-foreground'}"
					>
						{i18n.lang === 'es' ? short[x.id][0] : short[x.id][1]}<span class="ml-1 text-[10px] opacity-60">{x.survey}</span>
					</button>
				{/each}
			</div>
			<div class="mt-4"><SeriesChart points={s.points} height={260} compact /></div>
			<p class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
				<span>{s.survey} {s.first}–{s.last} · % {tr('a nivel nacional', 'national')}</span>
				<a href="/indicators" class="font-semibold text-faperu hover:underline">{tr('Ver los siete indicadores', 'See the seven indicators')}</a>
			</p>
		</figure>
	</div>
	{#if extra}<div class="mx-auto max-w-6xl px-4 pb-12">{@render extra()}</div>{/if}
</section>

<style>
	/* One entrance for the whole first screen: each part rises in turn. */
	.hero-in,
	.hero-in > :global(*) {
		animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: var(--d, 0ms);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hero-in,
		.hero-in > :global(*) {
			animation: none;
		}
	}
</style>
