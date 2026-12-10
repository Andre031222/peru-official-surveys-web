<script lang="ts">
	import { page } from '$app/state';
	import { Languages, Menu, Moon, Sun, X } from '@lucide/svelte';
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { site } from '#lib/site.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';

	let open = $state(false);
	let scrolled = $state(false);
	let hover = $state<number | null>(null);
	let links: HTMLAnchorElement[] = $state([]);
	let pill = $state({ x: 0, w: 0, show: false });
	// Widths change when the fonts arrive or the window resizes.
	let tick = $state(0);
	$effect(() => {
		document.fonts?.ready.then(() => tick++);
	});

	const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
	const current = $derived(site.nav.findIndex((l) => active(l.href)));

	// The highlight slides to the link under the pointer, then back to the page you are on.
	$effect(() => {
		tick;
		const i = hover ?? current;
		const el = links[i];
		if (i < 0 || !el) {
			pill = { ...pill, show: false };
			return;
		}
		pill = { x: el.offsetLeft, w: el.offsetWidth, show: true };
	});

	// Close the menu when the page changes, and lock scrolling behind it.
	$effect(() => {
		page.url.pathname;
		open = false;
	});
	$effect(() => {
		document.documentElement.style.overflow = open ? 'hidden' : '';
	});

	const icon = 'grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';
</script>

<svelte:window onresize={() => tick++} onscroll={() => (scrolled = scrollY > 8)} onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<header
	class="sticky top-0 z-40 border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color] duration-300 {scrolled || open
		? 'border-border bg-background/70'
		: 'border-transparent bg-background/0'}"
>
	<div class="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
		<a href="/" class="flex shrink-0 items-center gap-2.5" aria-label={site.name}>
			<Logo tone={site.tone} class="h-9 w-auto" alt="" />
			<span class="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">{site.name}</span>
			<span class="hidden rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline">v{site.version}</span>
		</a>

		<nav class="relative hidden flex-1 items-center justify-center xl:flex" aria-label={tr('Principal', 'Main')} onmouseleave={() => (hover = null)}>
			<span
				aria-hidden="true"
				class="absolute top-1/2 h-8 -translate-y-1/2 rounded-full bg-muted transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] {pill.show ? 'opacity-100' : 'opacity-0'}"
				style="left:{pill.x}px;width:{pill.w}px"
			></span>
			{#each site.nav as l, i (l.href)}
				<a
					bind:this={links[i]}
					href={l.href}
					onmouseenter={() => (hover = i)}
					onfocus={() => (hover = i)}
					onblur={() => (hover = null)}
					aria-current={active(l.href) ? 'page' : undefined}
					class="relative z-10 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
				>
					{i18n.lang === 'es' ? l.es : l.en}
					{#if active(l.href)}<span class="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary"></span>{/if}
				</a>
			{/each}
		</nav>

		<div class="ml-auto flex items-center gap-0.5 xl:ml-0">
			<button type="button" onclick={i18n.toggle} class="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" aria-label={tr('Cambiar a inglés', 'Cambiar a español')}>
				<Languages class="size-4" />{i18n.lang === 'es' ? 'EN' : 'ES'}
			</button>
			<button type="button" onclick={(e) => theme.toggle(e)} class={icon} aria-label={tr('Cambiar tema', 'Toggle theme')}>
				{#key theme.current}
					<span in:fade={{ duration: 200 }}>{#if theme.current === 'dark'}<Sun class="size-[18px]" />{:else}<Moon class="size-[18px]" />{/if}</span>
				{/key}
			</button>
			<a href={site.repo} class="{icon} hidden sm:grid" aria-label="GitHub"><GitHubIcon size={18} /></a>
			<a href="/install" class="ml-1 hidden h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95 sm:inline-flex">
				{tr('Instalar', 'Install')}
			</a>
			<button type="button" class="{icon} xl:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? tr('Cerrar menú', 'Close menu') : tr('Abrir menú', 'Open menu')} onclick={() => (open = !open)}>
				{#if open}<X class="size-5" />{:else}<Menu class="size-5" />{/if}
			</button>
		</div>
	</div>
</header>

{#if open}
	<!-- Phone and tablet menu: a full sheet, links arrive one after another. -->
	<div id="menu" transition:fade={{ duration: 180 }} class="fixed inset-0 z-30 overflow-y-auto bg-background px-6 pt-24 pb-10 xl:hidden">
		<nav class="mx-auto flex max-w-md flex-col" aria-label={tr('Principal', 'Main')}>
			{#each [...site.nav, { href: '/news', es: 'Novedades', en: 'News' }] as l, i (l.href)}
				<a
					href={l.href}
					in:fly={{ y: 16, duration: 380, delay: 40 + i * 35, easing: cubicOut }}
					aria-current={active(l.href) ? 'page' : undefined}
					class="flex items-center justify-between border-b py-3.5 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight aria-[current=page]:text-primary"
				>
					{i18n.lang === 'es' ? l.es : l.en}
				</a>
			{/each}
			<a in:fly={{ y: 16, duration: 380, delay: 360 }} href="/install" class="mt-8 flex h-12 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
				{tr('Instalar faperu', 'Install faperu')}
			</a>
		</nav>
	</div>
{/if}
