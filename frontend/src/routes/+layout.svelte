<script lang="ts">
	import '../app.css';
	import { fade } from 'svelte/transition';
	import { i18n } from '#lib/i18n.svelte.ts';
	import { SITE } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import AppShell from '#lib/components/analysis/AppShell.svelte';
	import type { LayoutProps } from './$types';

	// Two different frames: faperu is a landing site (top bar and footer);
	// faperu.analysis is an application (side menu and dashboard).
	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
	>{i18n.tr('Ir al contenido', 'Skip to content')}</a
>

{#if SITE === 'analysis'}
	<AppShell>
		{#key i18n.lang}
			<main id="main" in:fade={{ duration: 220, delay: 60 }}>{@render children()}</main>
		{/key}
	</AppShell>
{:else}
	<Header />
	<!-- A language change fades the page out and back in. -->
	{#key i18n.lang}
		<main id="main" in:fade={{ duration: 220, delay: 60 }}>{@render children()}</main>
	{/key}
	<Footer />
{/if}
