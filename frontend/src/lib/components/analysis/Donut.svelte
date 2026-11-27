<script lang="ts">
	import { i18n } from '#lib/i18n.svelte.ts';

	// A ring of the estimates per INEI quality band, with the total inside.
	let { parts, label }: { parts: { q: string; en: string; color: string; n: number }[]; label: string } = $props();

	const total = $derived(parts.reduce((s, p) => s + p.n, 0));
	const R = 42;
	const C = 2 * Math.PI * R;
	const arcs = $derived.by(() => {
		let acc = 0;
		return parts.map((p) => {
			const len = total ? (C * p.n) / total : 0;
			const a = { ...p, dash: `${Math.max(0, len - 2)} ${C}`, offset: -acc };
			acc += len;
			return a;
		});
	});
</script>

<div class="flex items-center gap-6">
	<svg viewBox="0 0 100 100" class="size-36 shrink-0 -rotate-90" role="img" aria-label={label}>
		<circle cx="50" cy="50" r={R} fill="none" stroke="var(--muted)" stroke-width="12" />
		{#each arcs as a (a.q)}
			<circle cx="50" cy="50" r={R} fill="none" stroke={a.color} stroke-width="12" stroke-dasharray={a.dash} stroke-dashoffset={a.offset} />
		{/each}
		<text x="50" y="50" class="fill-foreground text-[18px] font-semibold" text-anchor="middle" dominant-baseline="central" transform="rotate(90 50 50)">{total}</text>
	</svg>
	<ul class="space-y-2 text-sm">
		{#each parts as p (p.q)}
			<li class="flex items-center gap-2">
				<span class="size-2.5 rounded-full" style="background:{p.color}"></span>
				<span class="first-letter:uppercase">{i18n.lang === 'es' ? p.q : p.en}</span>
				<span class="ml-auto pl-4 font-medium tabular-nums">{p.n}</span>
			</li>
		{/each}
	</ul>
</div>
