<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import { reveal } from '#lib/reveal.ts';
	import { site } from '#lib/site.ts';
	import InstallTabs from './InstallTabs.svelte';
	import Logo from './Logo.svelte';

	// The first screen of each site: words and install on the left, the logo
	// large on the right (on a phone the logo comes first).
	let { eyebrow, title, accent, lead, primary, secondary }: {
		eyebrow: string;
		title: string;
		accent: string;
		lead: string;
		primary: { href: string; label: string };
		secondary: { href: string; label: string };
	} = $props();
</script>

<section class="overflow-hidden">
	<div class="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
		<div class="order-2 lg:order-1">
			<p use:reveal class="text-sm font-semibold tracking-wide text-faperu">{eyebrow}</p>
			<h1 use:reveal={60} class="mt-4 text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl xl:text-7xl">
				{title}
				<span class="block text-brand">{accent}</span>
			</h1>
			<p use:reveal={120} class="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">{lead}</p>
			<div use:reveal={180} class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
				<a href={primary.href} class="inline-flex h-12 items-center rounded-full bg-primary px-7 text-[15px] font-medium text-primary-foreground transition-opacity hover:opacity-90">{primary.label}</a>
				<a href={secondary.href} class="group inline-flex items-center gap-0.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline">
					{secondary.label}<ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" />
				</a>
			</div>
			<div use:reveal={240} class="mt-10 max-w-xl"><InstallTabs /></div>
		</div>
		<div use:reveal={80} class="order-1 flex justify-center lg:order-2">
			<div class="relative">
				<!-- A plain disc of the brand colour behind the logo, no blur. -->
				<div class="absolute inset-[12%] rounded-full bg-faperu-soft" aria-hidden="true"></div>
				<Logo
					tone={site.tone}
					class="relative h-72 w-auto animate-float drop-shadow-[0_30px_40px_rgba(20,85,143,0.3)] sm:h-96 lg:h-[30rem]"
					alt={site.name}
				/>
			</div>
		</div>
	</div>
</section>
