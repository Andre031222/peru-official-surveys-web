<script lang="ts">
	import { fade } from 'svelte/transition';
	import { highlightR } from '#lib/highlight.ts';

	// Each step types its command, then shows the console output R printed.
	type Step = { tab: string; code: string; output: string };
	let { steps }: { steps: Step[] } = $props();

	let current = $state(0);
	let typed = $state('');
	let showOutput = $state(false);
	let auto = $state(true);

	const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

	$effect(() => {
		const step = steps[current];
		typed = '';
		showOutput = false;
		if (reduce) {
			typed = step.code;
			showOutput = true;
			return;
		}
		let i = 0;
		let next: ReturnType<typeof setTimeout>;
		const tick = setInterval(() => {
			i += 2;
			typed = step.code.slice(0, i);
			if (i >= step.code.length) {
				clearInterval(tick);
				showOutput = true;
				// Move on by itself until someone picks a tab.
				if (auto) next = setTimeout(() => (current = (current + 1) % steps.length), 4200);
			}
		}, 22);
		return () => {
			clearInterval(tick);
			clearTimeout(next);
		};
	});

	function pick(i: number) {
		auto = false;
		current = i;
	}
</script>

<div class="overflow-hidden rounded-2xl border bg-code text-code-foreground shadow-[0_30px_60px_-30px_rgba(20,85,143,0.35)]">
	<div class="flex items-center gap-3 border-b px-4 py-2.5">
		<div class="flex gap-1.5">
			<span class="size-2.5 rounded-full bg-[#ff5f57]"></span><span class="size-2.5 rounded-full bg-[#febc2e]"></span><span class="size-2.5 rounded-full bg-[#28c840]"></span>
		</div>
		<div class="flex gap-1 overflow-x-auto" role="tablist">
			{#each steps as s, i (s.tab)}
				<button
					type="button"
					role="tab"
					aria-selected={current === i}
					onclick={() => pick(i)}
					class="rounded-md px-2.5 py-1 font-mono text-xs whitespace-nowrap transition-colors {current === i ? 'bg-background text-foreground shadow-sm' : 'text-code-muted hover:text-foreground'}"
				>
					{s.tab}
				</button>
			{/each}
		</div>
	</div>
	<div class="h-[22rem] overflow-auto p-4 font-mono text-[12.5px] leading-relaxed">
		<pre class="whitespace-pre-wrap"><code>{@html highlightR(typed)}</code>{#if !showOutput}<span class="animate-blink">▍</span>{/if}</pre>
		{#if showOutput}
			<pre transition:fade={{ duration: 250 }} class="mt-3 whitespace-pre text-code-muted">{steps[current].output}</pre>
		{/if}
	</div>
</div>
