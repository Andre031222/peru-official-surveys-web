<script lang="ts">
	import '../app.css';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { page } from '$app/state';
	import { i18n } from '#lib/i18n.svelte.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import Contours from '#lib/components/Contours.svelte';
	import type { LayoutProps } from './$types';

	// One frame for every page: top bar and footer.
	let { children }: LayoutProps = $props();
	// A new page (or language) slides in. Inside the reference the side list
	// stays, so the whole section counts as one page here.
	const key = $derived(`${i18n.lang}:${page.url.pathname.startsWith('/reference') ? '/reference' : page.url.pathname}`);
</script>

<svelte:head>
	<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
	>{i18n.tr('Ir al contenido', 'Skip to content')}</a
>

<Header />
<!-- A language change fades the page out and back in. -->
{#key key}
	<main id="main" class="relative isolate" in:fly={{ y: 12, duration: 380, easing: cubicOut }}><Contours />{@render children()}</main>
{/key}
<Footer />
<Toast />
