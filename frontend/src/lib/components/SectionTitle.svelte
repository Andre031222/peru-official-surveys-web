<script lang="ts">
	import { reveal } from '#lib/reveal.ts';

	// `mark` is the word of the title drawn with a hand-made underline.
	let { label, title, mark = '', lead = '', align = 'center' }: {
		label: string;
		title: string;
		mark?: string;
		lead?: string;
		align?: 'center' | 'left';
	} = $props();

	const parts = $derived(mark && title.includes(mark) ? title.split(mark) : [title]);
</script>

<div use:reveal class="mb-12 {align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}">
	<span class="mb-4 inline-block font-hand text-sm text-muted-foreground">
		{label}
		<svg class="mx-auto mt-0.5 h-1.5 w-full" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
			<path d="M1 4 Q 25 1 50 3.5 T 99 2.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
		</svg>
	</span>
	<h2 class="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
		{parts[0]}{#if parts.length > 1}<span class="relative whitespace-nowrap">
				{mark}<svg class="absolute -bottom-2 left-0 h-3 w-full text-faperu" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
					<path d="M2 9 C 50 3, 120 3, 198 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="draw" />
				</svg></span
			>{parts[1]}{/if}
	</h2>
	{#if lead}<p class="mt-4 text-lg text-muted-foreground text-pretty">{lead}</p>{/if}
</div>

<style>
	.draw {
		stroke-dasharray: 220;
		stroke-dashoffset: 220;
		animation: draw 0.9s 0.3s ease forwards;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
