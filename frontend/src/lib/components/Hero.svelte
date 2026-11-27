<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { site } from '#lib/site.ts';
	import InstallTabs from './InstallTabs.svelte';
	import Logo from './Logo.svelte';

	// The first screen: words left, logo right, on a dot grid.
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
	// The ten sources, shown under the logo on wide screens.
	const sources = ['ENAHO', 'ENDES', 'ENA', 'EPEN', 'ENAPRES', 'ENUT', 'ENARES', 'EEA', 'Censo Educativo', 'Censos 2017'];
	const more = 'group inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline';
</script>

	<section class="dot-grid relative overflow-hidden border-b">
		<div class="mx-auto grid max-w-6xl items-start gap-8 px-4 pt-8 pb-12 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:pt-12">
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
			<!-- Logo level with the title, the ten sources under it. -->
			<div use:reveal={80} class="order-1 flex flex-col items-center gap-7 lg:order-2 lg:self-start lg:pt-6">
				<Logo tone={site.tone} class="h-56 w-auto sm:h-72 lg:h-[22rem]" alt={site.name} />
				<div class="hidden max-w-md flex-col items-center gap-3 lg:flex">
					<p class="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{tr('Diez fuentes oficiales', 'Ten official sources')}</p>
					<ul class="flex flex-wrap justify-center gap-2">
						{#each sources as s (s)}
							<li class="rounded-full border bg-background px-3 py-1 text-xs font-medium">{s}</li>
						{/each}
					</ul>
				</div>
			</div>
		</div>
		{#if extra}<div class="mx-auto max-w-6xl px-4 pb-12">{@render extra()}</div>{/if}
	</section>

