<script lang="ts">
	import { api, type SurveySummary } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import SourceCard from '#lib/components/SourceCard.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import { site } from '#lib/site.ts';

	// How to cite: the data belong to INEI and MINEDU; faperu only fetches them.
		const cites = $derived([
		{
			t: tr('Encuestas y censos del INEI', 'INEI surveys and censuses'),
			c: 'Instituto Nacional de Estadística e Informática (INEI). (AÑO). Encuesta Nacional de Hogares (ENAHO) [microdatos]. Lima: INEI. https://proyectos.inei.gob.pe/microdatos/'
		},
		{
			t: tr('Censo Educativo del MINEDU', 'MINEDU School Census'),
			c: 'Ministerio de Educación del Perú (MINEDU), Unidad de Estadística. (AÑO). Censo Educativo [base de datos]. ESCALE. https://escale.minedu.gob.pe/'
		},
		{
			t: tr('El paquete faperu', 'The faperu package'),
			c: `Torres Cruz, F. y Vilca Solorzano, R. A. (2026). faperu: Access and Analysis of Peruvian Survey and Census Data. Paquete de R versión ${site.version}. https://faperu.ftorres.org/`
		}
	]);

	let sources = $state<SurveySummary[]>([]);
	let failed = $state(false);

	$effect(() => {
		api.surveys().then((l) => (sources = l)).catch(() => (failed = true));
	});
</script>

<svelte:head><title>{tr('Fuentes', 'Sources')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-3 sm:pt-4">
	<SectionTitle
		label={tr('Ocho encuestas y dos censos', 'Eight surveys and two censuses')}
		title={tr('Las diez fuentes oficiales', 'The ten official sources')}
		lead={tr('Del INEI y del MINEDU, con su diseño muestral revisado en las fichas técnicas.', "From INEI and MINEDU, with their survey design checked against the technical sheets.")}
	/>
	{#if failed}<p class="rounded-2xl border p-6 text-center text-muted-foreground">{tr('La lista de fuentes no respondió. Recarga la página en unos segundos.', 'The list of sources did not answer. Reload the page in a few seconds.')}</p>{/if}
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each sources as s, i (s.id)}
			<div use:reveal={(i % 4) * 60}><SourceCard {s} /></div>
		{/each}
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-20">
	<SectionTitle
		align="left"
		label={tr('Para tu tesis o artículo', 'For your thesis or paper')}
		title={tr('Cómo citar los datos', 'How to cite the data')}
		lead={tr('Los datos son del INEI y del MINEDU; faperu solo los descarga de su portal oficial. Cita la fuente y el año que usaste y, si te sirvió, también el paquete. En R: citation("faperu").', 'The data belong to INEI and MINEDU; faperu only downloads them from their official portal. Cite the source and year you used and, if it helped, the package too. In R: citation("faperu").')}
	/>
	<div class="grid gap-4 lg:grid-cols-3">
		{#each cites as c (c.t)}
			<figure class="flex flex-col rounded-[1.5rem] border bg-card p-6">
				<figcaption class="flex items-center justify-between gap-2">
					<span class="font-semibold">{c.t}</span>
					<CopyButton text={c.c} label note={c.c.includes('AÑO') ? tr('Cambia AÑO y el nombre de la encuesta por los tuyos.', 'Replace AÑO and the survey name with yours.') : tr('Pégala en tu bibliografía.', 'Paste it in your references.')} />
				</figcaption>
				<blockquote class="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{c.c}</blockquote>
			</figure>
		{/each}
	</div>
</section>
