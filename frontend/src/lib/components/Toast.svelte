<script lang="ts">
	import { Check, TriangleAlert } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	import { backOut } from 'svelte/easing';
	import { clip } from '#lib/copy.svelte.ts';
	import { tr } from '#lib/i18n.svelte.ts';
</script>

<div class="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4" aria-live="polite">
	{#if clip.last !== null}
		<div
			in:fly={{ y: 24, duration: 380, easing: backOut }}
			out:fly={{ y: 12, duration: 200 }}
			class="pointer-events-auto flex items-center gap-3 rounded-full border bg-foreground py-2 pr-5 pl-2 text-sm text-background shadow-2xl"
		>
			{#if clip.ok}
				<span class="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check class="size-4" strokeWidth={3} /></span>
				<span><strong class="font-semibold">{tr('Copiado.', 'Copied.')}</strong> {clip.note || tr('Pégalo en la consola de RStudio con Ctrl + V.', 'Paste it in the RStudio console with Ctrl + V.')}</span>
			{:else}
				<span class="grid size-7 place-items-center rounded-full bg-warn text-black"><TriangleAlert class="size-4" /></span>
				<span>{tr('El navegador no dejó copiar. Selecciona el texto y usa Ctrl + C.', 'The browser blocked copying. Select the text and press Ctrl + C.')}</span>
			{/if}
		</div>
	{/if}
</div>
