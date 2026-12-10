<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import type { Point } from '#lib/series.ts';

	// faperu's yearly estimate (teal line, 95 % band) and the figure INEI
	// published (ink dots). Point at a year, or use the arrow keys, to read it.
	let { points, height = 300, compact = false }: { points: Point[]; height?: number; compact?: boolean } = $props();

	let width = $state(640);
	let sel = $state<number | null>(null);

	const pad = $derived({ t: 18, r: compact ? 12 : 20, b: 30, l: compact ? 34 : 44 });
	const years = $derived(points.map((p) => p.year));
	const x0 = $derived(Math.min(...years));
	const x1 = $derived(Math.max(...years));

	// A y range with round ticks that holds the band and the INEI dots.
	const scale = $derived.by(() => {
		const vals = points.flatMap((p) => [p.lo, p.hi, p.inei ?? p.est]);
		let lo = Math.min(...vals);
		let hi = Math.max(...vals);
		const span = hi - lo || 1;
		const step = [0.5, 1, 2, 2.5, 5, 10, 20].find((s) => span / s <= 5) ?? 20;
		lo = Math.floor((lo - span * 0.08) / step) * step;
		hi = Math.ceil((hi + span * 0.08) / step) * step;
		const ticks: number[] = [];
		for (let v = Math.max(0, lo); v <= hi + 1e-9; v += step) ticks.push(+v.toFixed(2));
		return { lo: Math.max(0, lo), hi, ticks };
	});

	const X = (y: number) => pad.l + (x1 === x0 ? 0.5 : (y - x0) / (x1 - x0)) * (width - pad.l - pad.r);
	const Y = (v: number) => pad.t + (1 - (v - scale.lo) / (scale.hi - scale.lo)) * (height - pad.t - pad.b);

	const line = $derived(points.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.est).toFixed(1)}`).join(''));
	const band = $derived(
		points.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.hi).toFixed(1)}`).join('') +
			[...points].reverse().map((p) => `L${X(p.year).toFixed(1)},${Y(p.lo).toFixed(1)}`).join('') +
			'Z'
	);
	const xTicks = $derived.by(() => {
		if (years.length <= 8) return years;
		const every = width < 480 ? 4 : 2;
		const t = years.filter((y) => (y - x0) % every === 0);
		const last = years[years.length - 1];
		if (last - t[t.length - 1] >= every) t.push(last);
		return t;
	});

	const cur = $derived(sel === null ? null : points[sel]);
	const tipLeft = $derived(cur ? Math.min(Math.max(X(cur.year), 90), width - 90) : 0);

	function move(e: PointerEvent) {
		const r = (e.currentTarget as SVGElement).getBoundingClientRect();
		const px = e.clientX - r.left;
		let best = 0;
		points.forEach((p, i) => {
			if (Math.abs(X(p.year) - px) < Math.abs(X(points[best].year) - px)) best = i;
		});
		sel = best;
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowRight') sel = Math.min(points.length - 1, (sel ?? -1) + 1);
		else if (e.key === 'ArrowLeft') sel = Math.max(0, (sel ?? points.length) - 1);
		else return;
		e.preventDefault();
	}
	const f = (v: number) => i18n.num(v, 1);
</script>

<div class="relative min-w-0 select-none" bind:clientWidth={width}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<svg
		width="100%"
		{height}
		viewBox="0 0 {width} {height}"
		role="application"
		aria-roledescription={tr('gráfico', 'chart')}
		tabindex="0"
		aria-label={tr('Serie anual de faperu frente a la cifra del INEI. Usa las flechas para recorrer los años.', 'Yearly faperu series against the INEI figure. Use the arrow keys to move through the years.')}
		class="block touch-pan-y overflow-visible outline-none"
		onpointermove={move}
		onpointerdown={move}
		onpointerleave={() => (sel = null)}
		onkeydown={key}
		onblur={() => (sel = null)}
	>
		{#each scale.ticks as t (t)}
			<line x1={pad.l} x2={width - pad.r} y1={Y(t)} y2={Y(t)} class="stroke-border" stroke-dasharray={t === scale.lo ? '' : '2 4'} />
			<text x={pad.l - 8} y={Y(t)} dy="0.32em" text-anchor="end" class="fill-muted-foreground text-[11px] tabular-nums">{i18n.num(t, t % 1 ? 1 : 0)}</text>
		{/each}
		{#each xTicks as y (y)}
			<text x={X(y)} y={height - 8} text-anchor="middle" class="fill-muted-foreground text-[11px] tabular-nums">{y}</text>
		{/each}

		{#key points}
			<path d={band} class="draw-band fill-teal/15" />
			<path d={line} pathLength="1" class="draw-line fill-none stroke-teal" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
			{#each points as p, i (p.year)}
				<circle cx={X(p.year)} cy={Y(p.est)} r="2.5" class="draw-dot fill-teal" style="animation-delay:{200 + (i / points.length) * 900}ms" />
				{#if p.inei !== null}
					<circle cx={X(p.year)} cy={Y(p.inei)} r={compact ? 5 : 6} class="draw-dot fill-none stroke-ink" stroke-width="2" style="animation-delay:{500 + (i / points.length) * 900}ms" />
				{/if}
			{/each}
		{/key}

		{#if cur}
			<line x1={X(cur.year)} x2={X(cur.year)} y1={pad.t} y2={height - pad.b} class="stroke-foreground/40" stroke-dasharray="3 3" />
			<circle cx={X(cur.year)} cy={Y(cur.est)} r="5" class="fill-teal stroke-background" stroke-width="2" />
		{/if}
	</svg>

	{#if cur}
		<div
			class="pointer-events-none absolute top-1 z-10 w-44 -translate-x-1/2 rounded-xl border bg-background/95 p-3 text-xs shadow-xl backdrop-blur"
			style="left:{tipLeft}px"
		>
			<p class="font-[family-name:var(--font-display)] text-sm font-bold">{cur.year}</p>
			<p class="mt-1.5 flex items-center justify-between gap-2"><span class="flex items-center gap-1.5"><i class="size-2 rounded-full bg-teal"></i>faperu</span><strong class="tabular-nums">{f(cur.est)} %</strong></p>
			<p class="mt-1 flex items-center justify-between gap-2">
				<span class="flex items-center gap-1.5"><i class="size-2 rounded-full border-2 border-ink"></i>INEI</span>
				<strong class="tabular-nums">{cur.inei === null ? tr('sin cifra', 'none') : `${f(cur.inei)} %`}</strong>
			</p>
			<p class="mt-1.5 text-muted-foreground tabular-nums">IC 95 %: {f(cur.lo)}–{f(cur.hi)}</p>
		</div>
	{/if}
</div>

<style>
	.draw-line {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 1.4s cubic-bezier(0.6, 0, 0.2, 1) forwards;
	}
	.draw-band {
		opacity: 0;
		animation: appear 0.8s 0.9s ease forwards;
	}
	.draw-dot {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
		animation: pop 0.45s cubic-bezier(0.3, 1.6, 0.5, 1) forwards;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes appear {
		to {
			opacity: 1;
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.2);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.draw-line,
		.draw-band,
		.draw-dot {
			animation: none;
			opacity: 1;
			stroke-dashoffset: 0;
		}
	}
</style>
