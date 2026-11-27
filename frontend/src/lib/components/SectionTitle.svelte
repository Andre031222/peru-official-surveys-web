<script lang="ts">
	import { reveal } from '#lib/reveal.ts';

	// Apple-style heading: a small coloured eyebrow, a large title whose key
	// words carry the gradient of the logos, and an optional lead.
	let { label, title, mark = '', lead = '', align = 'center' }: {
		label: string;
		title: string;
		mark?: string;
		lead?: string;
		align?: 'center' | 'left';
	} = $props();

	const parts = $derived(mark && title.includes(mark) ? title.split(mark) : [title]);
</script>

<div use:reveal class="mb-14 {align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}">
	<p class="mb-3 text-sm font-semibold tracking-wide text-faperu">{label}</p>
	<h2 class="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
		{parts[0]}{#if parts.length > 1}<span class="text-brand">{mark}</span>{parts[1]}{/if}
	</h2>
	{#if lead}<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">{lead}</p>{/if}
</div>
