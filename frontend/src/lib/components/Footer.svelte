<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { sibling, site } from '#lib/site.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';
</script>

<!-- A short footer: who, where, the sister package and the licence. -->
<footer class="mt-20 border-t">
	<div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
		<a href="/" class="flex items-center gap-2.5">
			<Logo tone={site.tone} class="h-9 w-auto" alt="" />
			<span class="text-sm">
				<span class="font-semibold">{site.name}</span>
				<span class="block text-xs text-muted-foreground">© 2026 Vilca Solorzano · Yana-Yucra · MIT</span>
			</span>
		</a>
		<nav class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label={tr('Pie de página', 'Footer')}>
			{#each site.nav.slice(1) as l (l.href)}<a class="hover:text-foreground" href={l.href}>{i18n.lang === 'es' ? l.es : l.en}</a>{/each}
			<a class="hover:text-foreground" href={site.docs}>{tr('Funciones', 'Reference')}</a>
			<a class="flex items-center gap-1.5 hover:text-foreground" href={site.repo}><GitHubIcon size={14} />GitHub</a>
			<a class="flex items-center gap-1.5 rounded-full border py-0.5 pr-3 pl-0.5 hover:text-foreground" href={sibling.url}>
				<Logo tone={sibling.tone} class="h-6 w-auto" alt="" />{sibling.name}
			</a>
		</nav>
	</div>
	<p class="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted-foreground">
		{tr(
			'Independiente: no está afiliado al INEI ni al MINEDU y nunca redistribuye microdatos; todo se baja de la fuente oficial.',
			'Independent: not affiliated with INEI or MINEDU, and it never redistributes microdata; everything comes from the official source.'
		)}
	</p>
</footer>
