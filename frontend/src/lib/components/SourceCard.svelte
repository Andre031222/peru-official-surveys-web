<script lang="ts">
	import type { SurveySummary } from '#lib/api.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	let { s }: { s: SurveySummary } = $props();
</script>

<a class="card src" href="/sources/{s.id}">
	<div class="top">
		<strong>{s.acronym}</strong>
		<span class="muted">{s.agency.split(',')[0]}</span>
	</div>
	<p>{s.name}</p>
	<div class="meta">
		<span>{s.from}–{s.to}</span>
		<span>{s.modules.toLocaleString()} {i18n.t('modules')}</span>
	</div>
	<div>
		{#if s.design}
			<span class="tag ok">{i18n.t('design_yes')}</span>
		{:else if s.kind === 'censo'}
			<span class="tag">{i18n.t('census')}</span>
		{/if}
		{#each s.formats.slice(0, 4) as f (f)}
			<span class="tag">{f.split(' ')[0]}</span>
		{/each}
	</div>
</a>

<style>
	.src {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 1.1rem 1.2rem;
		color: var(--ink);
		text-decoration: none;
		transition: border-color 0.15s;
	}
	.src:hover {
		border-color: var(--brand);
	}
	.top {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.top strong {
		font: 700 1.2rem var(--serif);
		color: var(--brand);
	}
	.top span {
		font-size: 0.8rem;
	}
	p {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-2);
		flex: 1;
	}
	.meta {
		display: flex;
		justify-content: space-between;
		font-size: 0.85rem;
		color: var(--ink-3);
		font-variant-numeric: tabular-nums;
	}
</style>
