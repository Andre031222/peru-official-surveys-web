<script lang="ts">
	import { page } from '$app/state';
	import { ArrowUpRight, BookOpen, ChartColumn, Gauge, Languages, LayoutDashboard, Menu, Moon, Sun, X } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { sibling, site } from '#lib/site.ts';
	import GitHubIcon from '../GitHubIcon.svelte';
	import Logo from '../Logo.svelte';

	// faperu.analysis is laid out as an application: a fixed side menu, a thin
	// top bar and the content as a dashboard. faperu keeps a landing page.
	let { children }: { children: Snippet } = $props();
	let open = $state(false);

	const icons = { '/': LayoutDashboard, '/indicators': ChartColumn, '/guide': BookOpen } as Record<string, typeof Gauge>;
	const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
	const current = $derived(site.nav.find((l) => active(l.href)));
	const item = 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
	const icon = 'grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';
</script>

{#snippet nav()}
	<a href="/" class="flex items-center gap-3 px-2 pb-6" aria-label={site.name}>
		<Logo tone={site.tone} class="h-11 w-auto" alt="" />
		<span class="leading-tight">
			<span class="block font-semibold">{site.name}</span>
			<span class="text-xs text-muted-foreground">v{site.version} · R</span>
		</span>
	</a>
	<p class="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{tr('Análisis', 'Analysis')}</p>
	<nav class="space-y-1" aria-label={tr('Principal', 'Main')}>
		{#each site.nav as l (l.href)}
			{@const I = icons[l.href] ?? Gauge}
			<a href={l.href} onclick={() => (open = false)} aria-current={active(l.href) ? 'page' : undefined}
				class="{item} text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
				<I class="size-4" />{i18n.lang === 'es' ? l.es : l.en}
			</a>
		{/each}
		<a href={site.docs} class="{item} text-muted-foreground hover:bg-muted hover:text-foreground">
			<Gauge class="size-4" />{tr('Funciones', 'Reference')}<ArrowUpRight class="ml-auto size-3.5" />
		</a>
		<a href={site.repo} class="{item} text-muted-foreground hover:bg-muted hover:text-foreground">
			<GitHubIcon size={16} />GitHub<ArrowUpRight class="ml-auto size-3.5" />
		</a>
	</nav>
	<div class="mt-auto pt-6">
		<p class="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{tr('Los datos', 'The data')}</p>
		<a href={sibling.url} class="flex items-center gap-3 rounded-xl border p-3 text-sm transition-colors hover:bg-muted">
			<Logo tone={sibling.tone} class="h-10 w-auto" alt="" />
			<span><span class="font-medium">{sibling.name}</span><span class="block text-xs text-muted-foreground">{tr('Bajar y leer las encuestas', 'Download and read the surveys')}</span></span>
		</a>
	</div>
{/snippet}

<div class="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
	<!-- Side menu, fixed on a wide screen. -->
	<aside class="sticky top-0 hidden h-screen flex-col border-r bg-background p-4 lg:flex">
		{@render nav()}
	</aside>

	<!-- Same menu as a drawer on a phone. -->
	{#if open}
		<button type="button" class="fixed inset-0 z-40 bg-black/40 lg:hidden" aria-label={tr('Cerrar menú', 'Close menu')} onclick={() => (open = false)} transition:fade={{ duration: 150 }}></button>
		<aside class="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-background p-4 lg:hidden" transition:fly={{ x: -280, duration: 220 }}>
			<button type="button" class="{icon} ml-auto" aria-label={tr('Cerrar menú', 'Close menu')} onclick={() => (open = false)}><X class="size-5" /></button>
			{@render nav()}
		</aside>
	{/if}

	<div class="min-w-0">
		<header class="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background px-4 lg:px-8">
			<button type="button" class="{icon} lg:hidden" aria-label="Menu" aria-expanded={open} onclick={() => (open = true)}><Menu class="size-5" /></button>
			<Logo tone={site.tone} class="h-8 w-auto lg:hidden" alt="" />
			<p class="text-sm text-muted-foreground">
				<span class="hidden sm:inline">{site.name} /</span>
				<span class="font-medium text-foreground">{current ? (i18n.lang === 'es' ? current.es : current.en) : ''}</span>
			</p>
			<div class="ml-auto flex items-center gap-1">
				<button type="button" onclick={i18n.toggle} class="{icon} w-auto gap-1 px-2.5 text-xs font-semibold" aria-label={tr('Cambiar a inglés', 'Switch to Spanish')}>
					<Languages class="size-4" />{i18n.lang === 'es' ? 'EN' : 'ES'}
				</button>
				<button type="button" onclick={(e) => theme.toggle(e)} class={icon} aria-label={tr('Cambiar tema', 'Toggle theme')}>
					{#if theme.current === 'dark'}<Sun class="size-[18px]" />{:else}<Moon class="size-[18px]" />{/if}
				</button>
				<a href="/#install" class="ml-1 hidden h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 sm:inline-flex">{tr('Instalar', 'Install')}</a>
			</div>
		</header>

		<div class="px-4 py-6 lg:px-8 lg:py-8">
			{@render children()}
		</div>

		<footer class="border-t px-4 py-6 text-xs text-muted-foreground lg:px-8">
			<div class="flex flex-wrap justify-between gap-3">
				<span>© 2026 {site.name} · Fred Torres Cruz · Richar Andre Vilca Solorzano</span>
				<span>{tr('Independiente del INEI · licencia MIT', 'Independent of INEI · MIT licence')}</span>
			</div>
		</footer>
	</div>
</div>
