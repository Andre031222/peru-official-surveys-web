<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import type { Photo } from '#lib/photos.ts';

	// Five photos: one large and four small on a wide screen, a single
	// column on a phone. Each says which data it stands for, and the credits
	// sit right below.
	let { photos }: { photos: Photo[] } = $props();
</script>

<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
	{#each photos as p, i (p.src)}
		<figure use:reveal={i * 60} class="group relative overflow-hidden rounded-2xl bg-muted {i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}">
			<img
				src={p.src}
				alt={i18n.lang === 'es' ? p.es : p.en}
				class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] {i === 0 ? 'aspect-[4/3] lg:aspect-auto' : 'aspect-[16/10]'}"
				loading="lazy"
				width="1600"
				height="1000"
			/>
			<figcaption class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12 text-white">
				<span class="font-medium {i === 0 ? 'text-lg' : 'text-sm'}">{i18n.lang === 'es' ? p.es : p.en}</span>
				<span class="shrink-0 rounded-[var(--btn-radius)] bg-white/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-black">{p.tag}</span>
			</figcaption>
		</figure>
	{/each}
</div>
<p class="mt-3 text-xs text-muted-foreground">
	{tr('Fotos', 'Photos')}:
	{#each photos as p, i (p.src)}<a href={p.url} class="hover:text-foreground hover:underline">{p.by}</a>{i < photos.length - 1 ? ', ' : ''}{/each}
	· {photos[0].site} License
</p>
