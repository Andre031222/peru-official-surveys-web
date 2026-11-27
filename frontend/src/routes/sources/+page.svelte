<script lang="ts">
	import { api, type SurveySummary } from '#lib/api.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import SourceCard from '#lib/components/SourceCard.svelte';

	let sources = $state<SurveySummary[]>([]);
	let failed = $state(false);

	$effect(() => {
		api.surveys().then((l) => (sources = l)).catch(() => (failed = true));
	});
</script>

<section class="wrap">
	<h1 class="title">{i18n.t('sources_title')}</h1>
	{#if failed}<p class="muted">{i18n.t('error')}</p>{/if}
	<div class="grid">
		{#each sources as s (s.id)}
			<SourceCard {s} />
		{/each}
	</div>
</section>

<style>
	.title {
		margin-top: 2.5rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1rem;
	}
</style>
