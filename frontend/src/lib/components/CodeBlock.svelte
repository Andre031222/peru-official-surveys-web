<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { highlightR } from '#lib/highlight.ts';

	let { code, title = 'R', output = '' }: { code: string; title?: string; output?: string } = $props();
	let done = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			done = true;
			setTimeout(() => (done = false), 1500);
		} catch {
			/* clipboard blocked */
		}
	}
</script>

<div class="overflow-hidden rounded-2xl border bg-code text-code-foreground">
	<div class="flex items-center justify-between border-b px-4 py-2.5">
		<div class="flex items-center gap-2">
			<span class="size-2.5 rounded-full bg-[#ff5f57]"></span><span class="size-2.5 rounded-full bg-[#febc2e]"></span><span class="size-2.5 rounded-full bg-[#28c840]"></span>
			<span class="ml-2 font-mono text-xs text-code-muted">{title}</span>
		</div>
		<button type="button" onclick={copy} class="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-code-muted transition-colors hover:bg-muted hover:text-foreground">
			{#if done}<Check class="size-3.5" />{tr('Copiado', 'Copied')}{:else}<Copy class="size-3.5" />{tr('Copiar', 'Copy')}{/if}
		</button>
	</div>
	<pre class="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed"><code>{@html highlightR(code)}</code></pre>
	{#if output}
		<pre class="overflow-x-auto border-t bg-background/60 p-4 font-mono text-[12px] leading-relaxed text-code-muted">{output}</pre>
	{/if}
</div>
