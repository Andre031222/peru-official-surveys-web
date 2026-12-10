<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ChevronDown, Search } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { GROUPS, groupTitle } from '#lib/reference.ts';
	import type { LayoutProps } from './$types';

	// The index of functions stays put while you move between them; only the
	// help page on the right changes, with a short slide.
	let { children }: LayoutProps = $props();
	const current = $derived(page.params.name ?? '');
	let filter = $state('');
	const groups = $derived(
		GROUPS.map((g) => ({ ...g, topics: g.topics.filter((n) => !filter.trim() || n.toLowerCase().includes(filter.trim().toLowerCase())) })).filter((g) => g.topics.length)
	);

	let nav: HTMLElement | undefined = $state();
	// Keep the open function visible in the side list.
	$effect(() => {
		current;
		// Scroll only the list, never the page.
		const a = nav?.querySelector<HTMLElement>('[aria-current="page"]');
		if (nav && a) {
			const top = a.offsetTop - nav.offsetTop;
			if (top < nav.scrollTop || top > nav.scrollTop + nav.clientHeight - 40) nav.scrollTo({ top: top - nav.clientHeight / 3, behavior: 'smooth' });
		}
	});
</script>

<div class="mx-auto grid max-w-6xl gap-8 px-4 pt-4 pb-20 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
	<!-- Phones: a fixed picker under the top bar. -->
	<div class="sticky top-16 z-20 -mx-4 border-b bg-background/80 px-4 py-2 backdrop-blur-xl md:hidden">
		<label class="relative block">
			<span class="sr-only">{tr('Ir a una función', 'Go to a function')}</span>
			<select
				value={current}
				onchange={(e) => goto(e.currentTarget.value ? `/reference/${e.currentTarget.value}` : '/reference')}
				class="h-11 w-full appearance-none rounded-full border bg-card pr-10 pl-4 font-mono text-sm"
			>
				<option value="">{tr('Todas las funciones', 'All functions')}</option>
				{#each GROUPS as g (g.title)}
					<optgroup label={groupTitle(g.title, i18n.lang)}>
						{#each g.topics as n (n)}<option value={n}>{n}</option>{/each}
					</optgroup>
				{/each}
			</select>
			<ChevronDown class="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
		</label>
	</div>

	<aside class="hidden md:block">
		<div class="sticky top-20">
			<label class="relative block">
				<Search class="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
				<input bind:value={filter} type="search" placeholder={tr('Filtrar…', 'Filter…')} class="h-9 w-full rounded-full border bg-card pr-3 pl-8 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
			</label>
			<nav bind:this={nav} class="relative mt-3 max-h-[calc(100vh-8.5rem)] space-y-4 overflow-y-auto overscroll-contain pr-1 pb-6 text-sm" aria-label={tr('Funciones', 'Functions')}>
				<a href="/reference" aria-current={current === '' ? 'page' : undefined} class="block rounded-lg px-2 py-1.5 font-medium text-muted-foreground hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground">{tr('Todas las funciones', 'All functions')}</a>
				{#each groups as g (g.title)}
					<div>
						<p class="mb-1 px-2 text-xs font-semibold text-muted-foreground">{groupTitle(g.title, i18n.lang)}</p>
						<ul class="space-y-px">
							{#each g.topics as n (n)}
								<li>
									<a
										href="/reference/{n}"
										aria-current={current === n ? 'page' : undefined}
										class="relative block truncate rounded-lg px-2 py-1 font-mono text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-faperu-soft aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
										>{n}</a
									>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</nav>
		</div>
	</aside>

	<div class="min-w-0">
		{#key current}
			<div in:fly={{ y: 10, duration: 320, easing: cubicOut }}>{@render children()}</div>
		{/key}
	</div>
</div>
