<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import { scale } from 'svelte/transition';
	import { clip } from '#lib/copy.svelte.ts';
	import { tr } from '#lib/i18n.svelte.ts';

	// A copy button whose icon turns into a tick; the label is optional.
	let { text, label = false, note = '', class: cls = '' }: { text: string; label?: boolean; note?: string; class?: string } = $props();
	const done = $derived(clip.is(text));
</script>

<button
	type="button"
	onclick={() => clip.copy(text, note)}
	class="relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-all active:scale-95 {done ? 'bg-primary text-primary-foreground' : 'text-code-muted hover:bg-muted hover:text-foreground'} {cls}"
	aria-label={done ? tr('Copiado', 'Copied') : tr('Copiar el código', 'Copy the code')}
>
	<span class="relative grid size-4 place-items-center">
		{#key done}
			<span in:scale={{ duration: 220, start: 0.4 }} class="absolute inset-0 grid place-items-center">
				{#if done}<Check class="size-4" strokeWidth={3} />{:else}<Copy class="size-4" />{/if}
			</span>
		{/key}
	</span>
	{#if label}<span>{done ? tr('Copiado', 'Copied') : tr('Copiar', 'Copy')}</span>{/if}
</button>
