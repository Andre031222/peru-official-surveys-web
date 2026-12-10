<script lang="ts">
	import type { Stats } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import CountUp from './CountUp.svelte';

	// The catalogue in numbers, laid out like a table in a paper: each figure
	// with what it counts and a bar for its share where a share makes sense.
	let { stats }: { stats: Stats | null } = $props();
	const s = $derived(stats ?? { sources: 10, modules: 3092, verified_modules: 1161, documents: 1076, years: 147, first_year: 2001, last_year: 2026, surveys: 8 });

	const rows = $derived([
		{ v: s.sources, l: tr('fuentes oficiales', 'official sources'), d: tr('8 encuestas y 2 censos del INEI y el MINEDU', '8 surveys and 2 censuses from INEI and MINEDU') },
		{ v: s.years, l: tr('años de encuesta', 'survey years'), d: tr(`sumando las diez fuentes, de ${s.first_year} a ${s.last_year}`, `adding up the ten sources, ${s.first_year} to ${s.last_year}`) },
		{ v: s.modules, l: tr('módulos en el catálogo', 'modules in the catalogue'), d: tr('cada uno con su formato y tamaño', 'each with its format and size') },
		{ v: s.verified_modules, l: tr('verificados con SHA-256', 'verified with SHA-256'), d: tr('la huella de cada archivo, comprobada al bajarlo', 'the fingerprint of each file, checked on download'), share: s.verified_modules / s.modules },
		{ v: s.documents, l: tr('documentos técnicos', 'technical documents'), d: tr('documentación oficial de cada encuesta, enlazada', 'official documentation of each survey, linked') }
	]);

	let seen = $state(false);
	function inview(node: HTMLElement) {
		const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && ((seen = true), io.disconnect()), { threshold: 0.3 });
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<figure use:inview class="mx-auto max-w-6xl px-4">
	<figcaption class="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-foreground pb-2 text-sm">
		<span><strong class="font-semibold">{tr('Tabla 1.', 'Table 1.')}</strong> {tr('El catálogo de faperu en cifras.', 'The faperu catalogue in numbers.')}</span>
		<span class="text-xs text-muted-foreground">{tr('Se actualiza con cada versión', 'Updated with each release')}</span>
	</figcaption>
	<dl class="grid sm:grid-cols-2 lg:grid-cols-5">
		{#each rows as r, i (r.l)}
			<div class="row border-b py-5 sm:px-4 lg:border-b-0 lg:border-l lg:first:border-l-0 lg:first:pl-0" class:on={seen} style="--d:{i * 110}ms">
				<dd class="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl"><CountUp value={r.v} /></dd>
				<dt class="mt-1 font-semibold">{r.l}</dt>
				<p class="mt-1 text-sm text-muted-foreground">{r.d}</p>
				{#if r.share}
					<span class="mt-3 block h-1 overflow-hidden rounded-full bg-muted"><span class="bar-in block h-full rounded-full bg-primary" class:on={seen} style="--w:{(r.share * 100).toFixed(1)}%"></span></span>
				{/if}
			</div>
		{/each}
	</dl>
	<div class="border-t-2 border-foreground"></div>
</figure>

<style>
	.row {
		opacity: 0;
		transform: translateY(10px);
		transition: opacity 0.6s var(--d), transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d);
	}
	.row.on {
		opacity: 1;
		transform: none;
	}
	.bar-in {
		width: 0;
		transition: width 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) 0.5s;
	}
	.bar-in.on {
		width: var(--w);
	}
	@media (prefers-reduced-motion: reduce) {
		.row,
		.bar-in {
			transition: none;
		}
	}
</style>
