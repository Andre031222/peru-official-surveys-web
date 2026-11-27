<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { qualityColor, type Row } from '#lib/estimates.ts';

	// Horizontal bars, sorted, each with its 95% interval and coloured by the
	// INEI quality band of its estimate. Hover shows the numbers.
	let { rows, max = 0.6 }: { rows: Row[]; max?: number } = $props();

	const sorted = $derived([...rows].sort((a, b) => b.est - a.est));
	const x = (v: number) => `${Math.min(100, (100 * v) / max)}%`;
	let hover = $state<Row | null>(null);
	const pct = (v: number) => `${i18n.num(100 * v, 1)} %`;
</script>

<div class="relative">
	<div class="space-y-1.5" role="list">
		{#each sorted as r (r.code)}
			<div
				role="listitem"
				class="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-2 rounded-md px-1 py-0.5 text-xs hover:bg-muted"
				onmouseenter={() => (hover = r)}
				onmouseleave={() => (hover = null)}
			>
				<span class="truncate text-muted-foreground">{r.name}</span>
				<span class="relative h-3.5">
					<span class="absolute inset-y-0 left-0 rounded-sm opacity-85" style="width:{x(r.est)};background:{qualityColor(r.quality)}"></span>
					<!-- 95% interval -->
					<span class="absolute top-1/2 h-px bg-foreground/60" style="left:{x(r.lo)};width:calc({x(r.hi)} - {x(r.lo)})"></span>
					<span class="absolute top-[3px] h-2 w-px bg-foreground/60" style="left:{x(r.lo)}"></span>
					<span class="absolute top-[3px] h-2 w-px bg-foreground/60" style="left:{x(r.hi)}"></span>
				</span>
				<span class="text-right font-medium tabular-nums">{i18n.num(100 * r.est, 1)}</span>
			</div>
		{/each}
	</div>
	{#if hover}
		<div class="pointer-events-none absolute top-0 right-0 rounded-lg border bg-card px-3 py-2 text-xs shadow-lg">
			<p class="font-semibold">{hover.name}</p>
			<p>{pct(hover.est)} <span class="text-muted-foreground">({pct(hover.lo)} – {pct(hover.hi)})</span></p>
			<p class="text-muted-foreground">CV {i18n.num(hover.cv, 1)} % · {hover.quality}</p>
		</div>
	{/if}
	<p class="mt-3 text-[11px] text-muted-foreground">{tr('Barra: estimación. Línea: intervalo de confianza al 95 %. Color: calidad del INEI.', 'Bar: estimate. Line: 95% confidence interval. Colour: INEI quality.')}</p>
</div>
