<script lang="ts">
	import { page } from '$app/state';
	import { Languages, Menu, Moon, Sun, X } from '@lucide/svelte';
	import { slide } from 'svelte/transition';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { REPO } from '#lib/api.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';

	let open = $state(false);
	let scrolled = $state(false);

	const links = $derived([
		{ href: '/faperu', label: 'faperu', dot: 'bg-faperu' },
		{ href: '/analysis', label: 'faperu.analysis', dot: 'bg-analysis' },
		{ href: '/explore', label: tr('Explorar', 'Explore') },
		{ href: '/sources', label: tr('Fuentes', 'Sources') }
	]);

	const active = (href: string) => page.url.pathname.startsWith(href);
</script>

<svelte:window onscroll={() => (scrolled = scrollY > 8)} />

<header
	class="sticky top-0 z-40 border-b bg-background transition-colors {scrolled ? 'border-border' : 'border-transparent'}"
>
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
		<a href="/" class="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="faperu">
			<Logo class="size-8" />
			<span class="text-lg">faperu</span>
		</a>

		<nav class="hidden items-center gap-1 md:flex" aria-label={tr('Principal', 'Main')}>
			{#each links as l (l.href)}
				<a
					href={l.href}
					aria-current={active(l.href) ? 'page' : undefined}
					class="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
				>
					{#if l.dot}<span class="size-1.5 rounded-full {l.dot}"></span>{/if}
					{l.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={i18n.toggle}
				class="flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors hover:bg-muted"
				aria-label={tr('Cambiar a inglés', 'Switch to Spanish')}
			>
				<Languages class="size-4" />
				{i18n.lang === 'es' ? 'EN' : 'ES'}
			</button>
			<button
				type="button"
				onclick={(e) => theme.toggle(e)}
				class="grid size-9 place-items-center rounded-md border transition-colors hover:bg-muted"
				aria-label={tr('Cambiar tema', 'Toggle theme')}
			>
				{#if theme.current === 'dark'}<Sun class="size-4" />{:else}<Moon class="size-4" />{/if}
			</button>
			<a
				href={REPO}
				class="hidden size-9 place-items-center rounded-md border transition-colors hover:bg-muted sm:grid"
				aria-label="GitHub"
			>
				<GitHubIcon size={16} />
			</a>
			<button
				type="button"
				class="grid size-9 place-items-center rounded-md border md:hidden"
				aria-expanded={open}
				aria-label="Menu"
				onclick={() => (open = !open)}
			>
				{#if open}<X class="size-4" />{:else}<Menu class="size-4" />{/if}
			</button>
		</div>
	</div>

	{#if open}
		<nav transition:slide={{ duration: 200 }} class="border-t px-4 py-3 md:hidden">
			{#each links as l (l.href)}
				<a href={l.href} onclick={() => (open = false)} class="flex items-center gap-2 py-2 font-medium">
					{#if l.dot}<span class="size-1.5 rounded-full {l.dot}"></span>{/if}
					{l.label}
				</a>
			{/each}
			<a href={REPO} class="flex items-center gap-2 py-2 font-medium"><GitHubIcon /> GitHub</a>
		</nav>
	{/if}
</header>
