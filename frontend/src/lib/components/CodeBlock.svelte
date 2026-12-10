<script lang="ts">
	import { highlightR } from '#lib/highlight.ts';
	import CopyButton from './CopyButton.svelte';

	// Code with a copy button; R's output, when there is one, prints line by
	// line the first time it comes into view.
	let { code, title = 'R', output = '' }: { code: string; title?: string; output?: string } = $props();
	const lines = $derived(output ? output.split('\n') : []);
	let seen = $state(false);
	function inview(node: HTMLElement) {
		const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && ((seen = true), io.disconnect()), { threshold: 0.25 });
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<div class="overflow-hidden rounded-2xl border bg-code text-code-foreground">
	<div class="flex items-center justify-between border-b py-1.5 pr-1.5 pl-4">
		<span class="text-xs font-medium text-code-muted">{title}</span>
		<CopyButton text={code} label />
	</div>
	<pre class="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed"><code>{@html highlightR(code)}</code></pre>
	{#if output}
		<pre use:inview class="overflow-x-auto border-t bg-background/60 p-4 font-mono text-[12px] leading-relaxed text-code-muted">{#each lines as l, i (i)}<span class="ln" class:on={seen} style="--d:{Math.min(i, 30) * 45}ms">{l}{'\n'}</span>{/each}</pre>
	{/if}
</div>

<style>
	.ln {
		opacity: 0;
		transition: opacity 0.35s var(--d);
	}
	.ln.on {
		opacity: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.ln {
			opacity: 1;
			transition: none;
		}
	}
</style>
