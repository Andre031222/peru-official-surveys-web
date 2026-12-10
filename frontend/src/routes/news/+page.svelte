<script lang="ts">
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import news from '#lib/data/news.json';

	// What changed in each version, from NEWS.md of the package.
	const entries = news as { version: string; html: string }[];
</script>

<svelte:head><title>{tr('Novedades', 'News')} · faperu</title></svelte:head>

<section class="mx-auto max-w-4xl px-4 pt-6 pb-20 sm:pt-8">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Novedades', 'News')}</p>
		<h1 class="mt-3 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">{tr('Qué cambió en cada versión', 'What changed in each version')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground">
			{tr('El registro de cambios del paquete, de la versión más nueva a la primera. Está en el idioma en que se escribió.', 'The changelog of the package, newest first.')}
		</p>
	</div>
	<div class="mt-12 space-y-6">
		{#each entries as e, i (e.version)}
			<article use:reveal class="rounded-2xl border bg-card p-6">
				<h2 class="flex items-center gap-3 text-2xl font-semibold tracking-tight">
					faperu {e.version}
					{#if i === 0}<span class="rounded-full bg-faperu-soft px-2.5 py-0.5 text-xs font-semibold text-faperu">{tr('actual', 'current')}</span>{/if}
				</h2>
				<div class="rd mt-3">{@html e.html}</div>
			</article>
		{/each}
	</div>
</section>
