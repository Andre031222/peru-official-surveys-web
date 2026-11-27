<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { DOCS, REPO, REPO_ANALYSIS } from '#lib/api.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let open = $state(false);

	const links = [
		{ href: '/', key: 'nav_home' },
		{ href: '/explore', key: 'nav_explore' },
		{ href: '/sources', key: 'nav_sources' }
	] as const;

	function current(href: string) {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>faperu · {i18n.lang === 'es' ? 'Encuestas oficiales del Perú en R' : "Peru's official surveys in R"}</title>
</svelte:head>

<a class="skip" href="#main">{i18n.lang === 'es' ? 'Ir al contenido' : 'Skip to content'}</a>

<header>
	<div class="wrap row">
		<a class="brand" href="/" aria-label="faperu">
			<img src={favicon} alt="" width="30" height="30" />
			<span>faperu</span>
		</a>
		<button class="menu" type="button" aria-expanded={open} aria-controls="nav" onclick={() => (open = !open)}>
			<span class="sr-only">Menu</span>
			<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
		</button>
		<nav id="nav" class:open>
			{#each links as l (l.href)}
				<a href={l.href} aria-current={current(l.href) ? 'page' : undefined} onclick={() => (open = false)}>{i18n.t(l.key)}</a>
			{/each}
			<a href={DOCS} rel="external">{i18n.t('nav_docs')}</a>
			<a href={REPO} rel="external" aria-label="GitHub">GitHub</a>
			<button class="lang" type="button" onclick={i18n.toggle} aria-label="Language">{i18n.lang === 'es' ? 'EN' : 'ES'}</button>
		</nav>
	</div>
</header>

<main id="main">
	{@render children()}
</main>

<footer>
	<div class="wrap foot">
		<div>
			<strong>faperu</strong> · {i18n.t('license')} ·
			<a href={REPO}>GitHub</a> ·
			{i18n.t('companion')}: <a href={REPO_ANALYSIS}>faperu.analysis</a>
		</div>
		<p class="muted">{i18n.t('independent')}</p>
		<p class="muted">Richar Andre Vilca Solorzano · Dina Maribel Yana-Yucra</p>
	</div>
</footer>

<style>
	.skip {
		position: absolute;
		left: -999px;
	}
	.skip:focus {
		left: 16px;
		top: 8px;
		z-index: 10;
		background: var(--card);
		padding: 0.4em 0.8em;
	}
	header {
		position: sticky;
		top: 0;
		z-index: 5;
		background: color-mix(in srgb, var(--paper) 88%, transparent);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--line);
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 60px;
		gap: 1rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font: 700 1.25rem var(--serif);
		color: var(--ink);
		text-decoration: none;
	}
	nav {
		display: flex;
		align-items: center;
		gap: 1.2rem;
	}
	nav a {
		color: var(--ink-2);
		text-decoration: none;
		font-weight: 600;
		font-size: 0.95rem;
	}
	nav a[aria-current='page'],
	nav a:hover {
		color: var(--brand);
	}
	.lang {
		font: 700 0.8rem var(--sans);
		border: 1px solid var(--line);
		background: var(--card);
		color: var(--ink);
		border-radius: 999px;
		padding: 0.3em 0.7em;
		cursor: pointer;
	}
	.menu {
		display: none;
		background: none;
		border: 0;
		color: var(--ink);
		cursor: pointer;
	}
	@media (max-width: 760px) {
		.menu {
			display: block;
		}
		nav {
			display: none;
			position: absolute;
			top: 60px;
			left: 0;
			right: 0;
			flex-direction: column;
			align-items: flex-start;
			gap: 0.9rem;
			padding: 1rem 16px 1.2rem;
			background: var(--paper);
			border-bottom: 1px solid var(--line);
		}
		nav.open {
			display: flex;
		}
	}
	main {
		min-height: 70vh;
	}
	footer {
		border-top: 1px solid var(--line);
		margin-top: 4rem;
		padding: 2rem 0 3rem;
		font-size: 0.92rem;
	}
	.foot p {
		margin: 0.5em 0 0;
	}
</style>
