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

<div class="overflow-hidden rounded-xl border bg-code text-code-foreground shadow-sm">
	<div class="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
		<div class="flex items-center gap-2">
			<span class="size-2.5 rounded-full bg-white/20"></span><span class="size-2.5 rounded-full bg-white/20"></span><span class="size-2.5 rounded-full bg-white/20"></span>
			<span class="ml-2 font-mono text-xs text-white/50">{title}</span>
		</div>
		<button type="button" onclick={copy} class="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-white/60 transition-colors hover:bg-white/10 hover:text-white">
			{#if done}<Check class="size-3.5" />{tr('Copiado', 'Copied')}{:else}<Copy class="size-3.5" />{tr('Copiar', 'Copy')}{/if}
		</button>
	</div>
	<pre class="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed"><code>{@html highlightR(code)}</code></pre>
	{#if output}
		<pre class="overflow-x-auto border-t border-white/10 bg-black/20 p-4 font-mono text-[12px] leading-relaxed text-white/70">{output}</pre>
	{/if}
</div>

<style>
	:global(.tok-c) { color: oklch(0.6 0 0); font-style: italic; }
	:global(.tok-s) { color: oklch(0.8 0.12 145); }
	:global(.tok-f) { color: oklch(0.75 0.15 30); font-weight: 600; }
	:global(.tok-k) { color: oklch(0.8 0.1 250); }
	:global(.tok-n) { color: oklch(0.82 0.12 80); }
	:global(.tok-o) { color: oklch(0.7 0 0); }
</style>
