<script lang="ts">
	import { page } from '$app/state';
	import { ArrowUpRight, BookOpen, Languages, Menu, Moon, Sun, X } from '@lucide/svelte';
	import { slide } from 'svelte/transition';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { sibling, site } from '#lib/site.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';

	let open = $state(false);
	let scrolled = $state(false);

	const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
	const icon = 'grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';
</script>

<svelte:window onscroll={() => (scrolled = scrollY > 8)} />

<header class="sticky top-0 z-40 bg-background transition-shadow {scrolled ? 'shadow-[0_1px_0_var(--border)]' : ''}">
	<div class="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
		<!-- Brand: the real logo, large enough to read. -->
		<a href="/" class="flex shrink-0 items-center gap-3" aria-label={site.name}>
			<Logo tone={site.tone} class="h-10 w-auto" alt="" />
			<span class="flex flex-col leading-tight">
				<span class="text-base font-semibold tracking-tight">{site.name}</span>
				<span class="text-[11px] font-medium text-muted-foreground">v{site.version} · R</span>
			</span>
		</a>

		<nav class="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label={tr('Principal', 'Main')}>
			{#each site.nav as l (l.href)}
				<a
					href={l.href}
					aria-current={active(l.href) ? 'page' : undefined}
					class="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
				>
					{i18n.lang === 'es' ? l.es : l.en}
				</a>
			{/each}
			<a href={site.docs} class="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
				{tr('Funciones', 'Reference')}<ArrowUpRight class="size-3.5" />
			</a>
		</nav>

		<div class="ml-auto flex items-center gap-1 lg:ml-0">
			<!-- The sister package, with its own site. -->
			<a href={sibling.url} class="mr-1 hidden items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm font-medium transition-colors hover:bg-muted xl:flex" title={sibling.name}>
				<Logo tone={sibling.tone} class="h-7 w-auto" alt="" />{sibling.name}
			</a>
			<button type="button" onclick={i18n.toggle} class="{icon} w-auto gap-1 px-3 text-xs font-semibold" aria-label={tr('Cambiar a inglés', 'Switch to Spanish')}>
				<Languages class="size-4" />{i18n.lang === 'es' ? 'EN' : 'ES'}
			</button>
			<button type="button" onclick={(e) => theme.toggle(e)} class={icon} aria-label={tr('Cambiar tema', 'Toggle theme')}>
				{#if theme.current === 'dark'}<Sun class="size-[18px]" />{:else}<Moon class="size-[18px]" />{/if}
			</button>
			<a href={site.repo} class="{icon} hidden sm:grid" aria-label="GitHub"><GitHubIcon size={18} /></a>
			<a href="/#install" class="ml-2 hidden h-9 items-center rounded-[var(--btn-radius)] bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex">
				{tr('Instalar', 'Install')}
			</a>
			<button type="button" class="{icon} lg:hidden" aria-expanded={open} aria-label="Menu" onclick={() => (open = !open)}>
				{#if open}<X class="size-5" />{:else}<Menu class="size-5" />{/if}
			</button>
		</div>
	</div>

	{#if open}
		<nav transition:slide={{ duration: 220 }} class="border-t bg-background px-4 pt-3 pb-6 lg:hidden">
			{#each site.nav as l (l.href)}
				<a href={l.href} onclick={() => (open = false)} class="block border-b py-3 text-lg font-medium">{i18n.lang === 'es' ? l.es : l.en}</a>
			{/each}
			<a href={site.docs} class="flex items-center gap-2 border-b py-3 text-lg font-medium"><BookOpen class="size-5" />{tr('Funciones', 'Reference')}</a>
			<a href={sibling.url} class="mt-4 flex items-center gap-3 rounded-2xl bg-muted p-3 font-medium">
				<Logo tone={sibling.tone} class="h-10 w-auto" alt="" />
				<span>{sibling.name}<span class="block text-sm font-normal text-muted-foreground">{tr('Del mismo proyecto', 'Same project')}</span></span>
			</a>
			<a href="/#install" onclick={() => (open = false)} class="mt-4 flex h-11 items-center justify-center rounded-[var(--btn-radius)] bg-primary font-medium text-primary-foreground">{tr('Instalar', 'Install')}</a>
		</nav>
	{/if}
</header>
