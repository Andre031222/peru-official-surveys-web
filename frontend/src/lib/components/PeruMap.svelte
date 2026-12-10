<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import geo from '#lib/data/peru_departments.json';

	// Departments coloured by an estimate. Point at one (or tab to it) to read
	// its figure, interval and INEI quality band.
	export type Value = { code: string; name: string; v: number; lo?: number; hi?: number; cv?: number; q?: string };
	let { values, unit = '%', ramp = ['#fde7f0', '#c0135a'], digits = 1 }: { values: Value[]; unit?: string; ramp?: [string, string]; digits?: number } = $props();

	const by = $derived(new Map(values.map((v) => [v.code, v])));
	const min = $derived(Math.min(...values.map((v) => v.v)));
	const max = $derived(Math.max(...values.map((v) => v.v)));
	const t = (v: number) => (max === min ? 0.5 : (v - min) / (max - min));
	const fill = (v: number) => `color-mix(in oklch, ${ramp[1]} ${Math.round(12 + t(v) * 88)}%, ${ramp[0]})`;

	let sel = $state<string | null>(null);
	const cur = $derived(sel ? by.get(sel) : null);
	const ranked = $derived([...values].sort((a, b) => b.v - a.v));
	const f = (v: number) => i18n.num(v, digits);
</script>

<div class="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_15rem]">
	<div class="relative mx-auto w-full max-w-md">
		<svg viewBox="0 0 {geo.width} {geo.height}" class="h-auto w-full" role="group" aria-label={tr('Mapa por departamento', 'Map by department')}>
			{#each geo.departments as d (d.code)}
				{@const x = by.get(d.code)}
				<path
					d={d.d}
					role="button"
					tabindex="0"
					aria-label={x ? `${x.name}: ${f(x.v)} ${unit}` : d.name}
					fill={x ? fill(x.v) : 'var(--muted)'}
					class="cursor-pointer stroke-background transition-[opacity,stroke-width] duration-200 outline-none {sel && sel !== d.code ? 'opacity-45' : ''}"
					stroke-width={sel === d.code ? 3 : 1}
					onpointerenter={() => (sel = d.code)}
					onpointerleave={() => (sel = null)}
					onfocus={() => (sel = d.code)}
					onblur={() => (sel = null)}
					onclick={() => (sel = d.code)}
					onkeydown={(e) => e.key === 'Enter' && (sel = d.code)}
				/>
			{/each}
		</svg>
		<!-- Legend -->
		<div class="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
			<span class="tabular-nums">{f(min)}</span>
			<span class="h-2 flex-1 rounded-full" style="background:linear-gradient(90deg,{fill(min)},{fill(max)})"></span>
			<span class="tabular-nums">{f(max)} {unit}</span>
		</div>
	</div>

	<div class="min-w-0">
		<div class="min-h-[8.5rem] rounded-2xl border bg-card p-4" aria-live="polite">
			{#if cur}
				<p class="font-[family-name:var(--font-display)] text-lg font-bold">{cur.name}</p>
				<p class="mt-1 text-3xl font-bold tabular-nums">{f(cur.v)} <span class="text-base font-medium text-muted-foreground">{unit}</span></p>
				{#if cur.lo !== undefined && cur.hi !== undefined}<p class="mt-1 text-xs text-muted-foreground tabular-nums">IC 95 %: {f(cur.lo)}–{f(cur.hi)}</p>{/if}
				{#if cur.q}<p class="mt-1 text-xs text-muted-foreground">{tr('Calidad', 'Quality')}: <strong class="text-foreground">{cur.q}</strong>{#if cur.cv !== undefined} (CV {i18n.num(cur.cv, 1)} %){/if}</p>{/if}
			{:else}
				<p class="text-sm text-muted-foreground">{tr('Pasa el puntero o toca un departamento para ver su cifra.', 'Hover or tap a department to see its figure.')}</p>
			{/if}
		</div>
		<ol class="mt-3 max-h-72 space-y-px overflow-y-auto pr-1 text-sm">
			{#each ranked as r, i (r.code)}
				<li>
					<button type="button" onpointerenter={() => (sel = r.code)} onpointerleave={() => (sel = null)} onclick={() => (sel = r.code)} class="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors {sel === r.code ? 'bg-muted' : 'hover:bg-muted'}">
						<span class="w-5 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
						<span class="size-2.5 shrink-0 rounded-sm" style="background:{fill(r.v)}"></span>
						<span class="flex-1 truncate">{r.name}</span>
						<span class="font-medium tabular-nums">{f(r.v)}</span>
					</button>
				</li>
			{/each}
		</ol>
	</div>
</div>
