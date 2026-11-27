<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { reveal } from '#lib/reveal.ts';
	import { SITE, site } from '#lib/site.ts';
	import InstallTabs from './InstallTabs.svelte';
	import Logo from './Logo.svelte';

	// The first screen. faperu: words left, logo right, on a dot grid, like a
	// tool. faperu.analysis: a centred cover, logo on top, like a bulletin.
	let { eyebrow, title, accent, lead, primary, secondary, extra }: {
		eyebrow: string;
		title: string;
		accent: string;
		lead: string;
		primary: { href: string; label: string };
		secondary: { href: string; label: string };
		extra?: Snippet;
	} = $props();

	const btn = 'inline-flex h-11 items-center rounded-[var(--btn-radius)] bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-opacity hover:opacity-90';
	const more = 'group inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline';
</script>

{#if SITE === 'analysis'}
	<section class="border-b">
		<div class="mx-auto max-w-4xl px-4 pt-10 pb-14 text-center">
			<div use:reveal><Logo tone={site.tone} class="mx-auto h-44 w-auto sm:h-52" alt={site.name} /></div>
			<p use:reveal={60} class="eyebrow mt-8">{eyebrow}</p>
			<h1 use:reveal={100} class="mx-auto mt-3 max-w-3xl text-4xl leading-[1.08] text-balance sm:text-6xl">
				{title} <span class="text-brand">{accent}</span>
			</h1>
			<p use:reveal={140} class="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">{lead}</p>
			<div use:reveal={180} class="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
				<a href={primary.href} class={btn}>{primary.label}</a>
				<a href={secondary.href} class={more}>{secondary.label}<ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" /></a>
			</div>
			<div use:reveal={220} class="mx-auto mt-9 max-w-xl"><InstallTabs /></div>
			{#if extra}<div use:reveal={260} class="mt-12">{@render extra()}</div>{/if}
		</div>
	</section>
{:else}
	<section class="dot-grid relative overflow-hidden border-b">
		<div class="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 pb-12 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:pt-12">
			<div class="order-2 lg:order-1">
				<p use:reveal class="eyebrow">{eyebrow}</p>
				<h1 use:reveal={60} class="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl xl:text-6xl">
					{title}
					<span class="block text-brand">{accent}</span>
				</h1>
				<p use:reveal={120} class="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">{lead}</p>
				<div use:reveal={180} class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
					<a href={primary.href} class={btn}>{primary.label}</a>
					<a href={secondary.href} class={more}>{secondary.label}<ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" /></a>
				</div>
				<div use:reveal={240} class="mt-8 max-w-xl bg-background"><InstallTabs /></div>
			</div>
			<div use:reveal={80} class="order-1 flex justify-center lg:order-2">
				<Logo tone={site.tone} class="h-60 w-auto sm:h-80 lg:h-[26rem]" alt={site.name} />
			</div>
		</div>
		{#if extra}<div class="mx-auto max-w-6xl px-4 pb-12">{@render extra()}</div>{/if}
	</section>
{/if}
