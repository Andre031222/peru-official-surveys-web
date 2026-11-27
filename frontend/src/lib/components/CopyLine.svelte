<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';

	let { text, class: cls = '' }: { text: string; class?: string } = $props();
	let done = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			done = true;
			setTimeout(() => (done = false), 1500);
		} catch {
			/* clipboard blocked: the text can still be selected */
		}
	}
</script>

<div class="flex items-center gap-2 rounded-lg border bg-card py-1.5 pr-1.5 pl-3 font-mono text-[13px] {cls}">
	<span class="text-muted-foreground select-none">&gt;</span>
	<code class="min-w-0 flex-1 truncate">{text}</code>
	<button
		type="button"
		onclick={copy}
		class="grid size-8 shrink-0 place-items-center rounded-md transition-colors hover:bg-muted"
		aria-label={done ? tr('Copiado', 'Copied') : tr('Copiar', 'Copy')}
	>
		{#if done}<Check class="size-4 text-ok" />{:else}<Copy class="size-4" />{/if}
	</button>
</div>
