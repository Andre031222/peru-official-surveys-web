<script lang="ts">
	import { api, type SurveySummary } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import SourceCard from '#lib/components/SourceCard.svelte';

	let sources = $state<SurveySummary[]>([]);
	let failed = $state(false);

	$effect(() => {
		api.surveys().then((l) => (sources = l)).catch(() => (failed = true));
	});
</script>

<svelte:head><title>{tr('Fuentes', 'Sources')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-16">
	<SectionTitle
		label={tr('Ocho encuestas y dos censos', 'Eight surveys and two censuses')}
		title={tr('Las diez fuentes oficiales', 'The ten official sources')}
		mark={tr('diez fuentes', 'ten')}
		lead={tr('Del INEI y del MINEDU, con su diseño muestral revisado en las fichas técnicas.', "From INEI and MINEDU, with their survey design checked against the technical sheets.")}
	/>
	{#if failed}<p class="text-center text-muted-foreground">{tr('No se pudo cargar.', 'Could not load.')}</p>{/if}
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each sources as s, i (s.id)}
			<div use:reveal={(i % 4) * 60}><SourceCard {s} /></div>
		{/each}
	</div>
</section>
