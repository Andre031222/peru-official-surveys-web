<script lang="ts">
	import { page } from '$app/state';
	import { ArrowLeft } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { TOPICS, findTopic, renderTopic } from '#lib/reference.ts';

	// One help page, with the whole index on the side so moving between
	// functions never leaves the page.
	const topic = $derived(findTopic(page.params.name ?? ''));
	const html = $derived(topic ? renderTopic(topic.html) : '');
</script>

<svelte:head><title>{topic?.name ?? tr('Función', 'Function')} · faperu</title></svelte:head>

<article class="min-w-0">
		<a href="/reference" class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
			<ArrowLeft class="size-4" />{tr('Todas las funciones', 'All functions')}
		</a>
		{#if topic}
			<h1 class="mt-5 text-4xl font-semibold tracking-tight text-balance">{topic.title}</h1>
			<p class="mt-2 font-mono text-sm text-muted-foreground">{TOPICS[topic.name] ? topic.name : ''}{#if topic.aliases.length > 1} · {topic.aliases.filter((a) => a !== topic.name).join(', ')}{/if}</p>
			{#if i18n.lang === 'es'}<p class="mt-4 rounded-xl bg-muted px-4 py-2 text-sm text-muted-foreground">La ayuda del paquete está en inglés, como en R y en CRAN. Es el mismo texto que ves con <code class="font-mono">?{topic.name}</code>.</p>{/if}
			<div class="rd mt-6">{@html html}</div>
		{:else}
			<h1 class="mt-5 text-3xl font-semibold">{tr('No existe esa función', 'No such function')}</h1>
			<p class="mt-3 text-muted-foreground">{tr('Vuelve a la lista para buscarla.', 'Go back to the list to find it.')}</p>
		{/if}
	</article>
