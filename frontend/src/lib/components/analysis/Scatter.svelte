<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { qualityColor } from '#lib/estimates.ts';

	// One point per department: x and y from two surveys joined by area.
	// Colour: the INEI quality of the y estimate. Hover shows the numbers.
	type Point = { code: string; name: string; x: number; y: number; q: string };
	let { points, xLabel, yLabel, xFmt, yFmt }: {
		points: Point[];
		xLabel: string;
		yLabel: string;
		xFmt: (v: number) => string;
		yFmt: (v: number) => string;
	} = $props();

	const W = 640, H = 400, L = 56, R = 16, T = 16, B = 44;
	const ext = (v: number[]) => {
		const lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.08;
		return [lo - pad, hi + pad];
	};
	const [x0, x1] = $derived(ext(points.map((p) => p.x)));
	const [y0, y1] = $derived(ext(points.map((p) => p.y)));
	const sx = (v: number) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
	const sy = (v: number) => H - B - ((v - y0) / (y1 - y0)) * (H - T - B);
	const ticks = (a: number, b: number) => Array.from({ length: 5 }, (_, i) => a + ((i + 0.5) * (b - a)) / 5);

	// Least-squares line, drawn faintly.
	const fit = $derived.by(() => {
		const n = points.length, mx = points.reduce((s, p) => s + p.x, 0) / n, my = points.reduce((s, p) => s + p.y, 0) / n;
		const b = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
		return { a: my - b * mx, b };
	});
	let hover = $state<Point | null>(null);

	// Names that would overlap one already placed are left for the hover.
	const shown = $derived.by(() => {
		const placed: { x: number; y: number; w: number }[] = [];
		const keep = new Set<string>();
		for (const p of [...points].sort((a, b) => b.y - a.y)) {
			const x = sx(p.x), y = sy(p.y) - 9, w = p.name.length * 5.4;
			if (placed.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 12)) continue;
			placed.push({ x, y, w });
			keep.add(p.code);
		}
		return keep;
	});
</script>

<figure class="relative">
	<svg viewBox="0 0 {W} {H}" class="h-auto w-full" role="img" aria-label="{yLabel} / {xLabel}">
		{#each ticks(y0, y1) as t (t)}
			<line x1={L} x2={W - R} y1={sy(t)} y2={sy(t)} class="stroke-border" />
			<text x={L - 8} y={sy(t)} dy="0.32em" text-anchor="end" class="fill-muted-foreground text-[11px]">{yFmt(t)}</text>
		{/each}
		{#each ticks(x0, x1) as t (t)}
			<text x={sx(t)} y={H - B + 18} text-anchor="middle" class="fill-muted-foreground text-[11px]">{xFmt(t)}</text>
		{/each}
		<line x1={sx(x0)} x2={sx(x1)} y1={sy(fit.a + fit.b * x0)} y2={sy(fit.a + fit.b * x1)} class="stroke-muted-foreground" stroke-dasharray="4 4" opacity="0.6" />
		{#each points as p (p.code)}
			<g role="listitem" onmouseenter={() => (hover = p)} onmouseleave={() => (hover = null)}>
				<circle cx={sx(p.x)} cy={sy(p.y)} r={hover?.code === p.code ? 7 : 5.5} fill={qualityColor(p.q)} class="stroke-background transition-all" stroke-width="1.5" />
				{#if shown.has(p.code)}
					<text x={sx(p.x)} y={sy(p.y) - 9} text-anchor="middle" class="pointer-events-none fill-foreground text-[10px] opacity-75">{p.name}</text>
				{/if}
			</g>
		{/each}
		<text x={(L + W - R) / 2} y={H - 6} text-anchor="middle" class="fill-muted-foreground text-[12px]">{xLabel}</text>
		<text transform="translate(14 {(T + H - B) / 2}) rotate(-90)" text-anchor="middle" class="fill-muted-foreground text-[12px]">{yLabel}</text>
	</svg>
	{#if hover}
		<div class="pointer-events-none absolute top-2 right-2 rounded-lg border bg-card px-3 py-2 text-xs shadow-lg">
			<p class="font-semibold">{hover.name}</p>
			<p>{yLabel}: {yFmt(hover.y)}</p>
			<p>{xLabel}: {xFmt(hover.x)}</p>
			<p class="text-muted-foreground">{tr('Calidad', 'Quality')}: {hover.q}</p>
		</div>
	{/if}
	<figcaption class="mt-2 text-[11px] text-muted-foreground">
		{tr('Color: calidad del INEI de la cifra de fertilizantes. Línea: tendencia.', 'Colour: INEI quality of the fertiliser figure. Line: trend.')}
	</figcaption>
</figure>
