<script lang="ts">
	import { ArrowRight, Search } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { GROUPS, TOPICS, VERSION, groupTitle } from '#lib/reference.ts';

	// Every function of the package, grouped by task, with a filter that looks
	// at names and titles.
	let q = $state('');
	const groups = $derived(
		GROUPS.map((g) => ({
			...g,
			items: g.topics
				.map((n) => TOPICS[n])
				.filter((t) => !q.trim() || `${t.name} ${t.title} ${t.aliases.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
		})).filter((g) => g.items.length)
	);
	const total = Object.keys(TOPICS).length;
</script>

<svelte:head><title>{tr('Funciones', 'Reference')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-12 pb-20">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Referencia', 'Reference')} · faperu {VERSION}</p>
		<h1 class="mt-3 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">{tr('Funciones', 'Functions')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
			{tr(
				`Las ${total} páginas de ayuda del paquete, ordenadas por tarea. Es el mismo texto que ves con ?fa_read en R; la ayuda está en inglés, como en CRAN.`,
				`The ${total} help pages of the package, by task. The same text you get with ?fa_read in R.`
			)}
		</p>
	</div>

	<label class="relative mt-8 block max-w-xl">
		<Search class="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
		<input
			bind:value={q}
			type="search"
			placeholder={tr('Buscar una función: diseño, mapa, ubigeo…', 'Search a function: design, map, district…')}
			class="h-12 w-full rounded-2xl border bg-card pr-4 pl-11 text-[15px] outline-none focus:ring-2 focus:ring-faperu/40"
		/>
	</label>

	<div class="mt-10 space-y-10">
		{#each groups as g (g.title)}
			<div>
				<h2 class="text-xl font-semibold tracking-tight">{groupTitle(g.title, i18n.lang)}</h2>
				{#if g.desc && i18n.lang === 'es'}<p class="mt-1 text-sm text-muted-foreground">{g.desc}</p>{/if}
				<div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{#each g.items as t (t.name)}
						<a href="/reference/{t.name}" class="group flex items-start justify-between gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-faperu/50 hover:bg-muted">
							<span class="min-w-0">
								<code class="font-mono text-[15px] font-semibold text-foreground">{t.name.startsWith('fa_') ? `${t.name}()` : t.name}</code>
								<span class="mt-1 block text-sm text-muted-foreground">{t.title}</span>
							</span>
							<ArrowRight class="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
						</a>
					{/each}
				</div>
			</div>
		{:else}
			<p class="text-muted-foreground">{tr('Ninguna función coincide con la búsqueda.', 'No function matches the search.')}</p>
		{/each}
	</div>
</section>
