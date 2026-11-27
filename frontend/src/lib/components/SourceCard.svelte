<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { SurveySummary } from '#lib/api.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { meta } from '#lib/sources.ts';

	let { s }: { s: SurveySummary } = $props();
	const M = $derived(meta(s.id));
</script>

<a href="/sources/{s.id}" class="group flex flex-col gap-4 rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
	<div class="flex items-start justify-between">
		<span class="grid size-10 place-items-center rounded-lg border bg-muted/50"><M.icon class="size-5" /></span>
		<ArrowUpRight class="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
	</div>
	<div class="flex-1">
		<p class="font-semibold">{s.acronym}</p>
		<p class="text-sm text-muted-foreground">{i18n.lang === 'es' ? M.es : M.en}</p>
	</div>
	<div class="flex flex-wrap items-center gap-1.5 text-xs">
		<span class="rounded-md border px-2 py-0.5 tabular-nums">{s.from}–{s.to}</span>
		<span class="rounded-md border px-2 py-0.5 tabular-nums">{i18n.num(s.modules)} {tr('módulos', 'modules')}</span>
		{#if s.design}
			<span class="rounded-md bg-ok/10 px-2 py-0.5 font-medium text-ok">{tr('diseño verificado', 'verified design')}</span>
		{:else if s.kind === 'censo'}
			<span class="rounded-md bg-muted px-2 py-0.5">{tr('censo', 'census')}</span>
		{/if}
	</div>
</a>
