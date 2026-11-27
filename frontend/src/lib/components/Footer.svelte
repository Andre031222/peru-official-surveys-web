<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { site } from '#lib/site.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';

	const authors = ['Fred Torres Cruz', 'Richar Andre Vilca Solorzano'];
</script>

<footer class="mt-24 border-t bg-muted/40">
	<div class="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
		<div>
			<a href="/" class="flex items-center gap-3">
				<Logo tone={site.tone} class="h-12 w-auto" alt="" />
				<span class="text-lg font-semibold">{site.name}</span>
			</a>
			<p class="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
				{tr(
					'Independiente: no está afiliado al INEI ni al MINEDU y nunca redistribuye microdatos; todo se baja de la fuente oficial.',
					'Independent: not affiliated with INEI or MINEDU, and it never redistributes microdata; everything comes from the official source.'
				)}
			</p>
		</div>

		<div>
			<p class="mb-3 text-sm font-semibold">{tr('Sitio', 'Site')}</p>
			<ul class="space-y-2 text-sm text-muted-foreground">
				{#each site.nav as l (l.href)}<li><a class="hover:text-foreground" href={l.href}>{i18n.lang === 'es' ? l.es : l.en}</a></li>{/each}
				<li><a class="hover:text-foreground" href="/install">{tr('Instalar', 'Install')}</a></li>
				<li><a class="hover:text-foreground" href="/news">{tr('Novedades', 'News')}</a></li>
				<li><a class="inline-flex items-center gap-1.5 hover:text-foreground" href={site.repo}><GitHubIcon size={14} />GitHub</a></li>
			</ul>
		</div>

		<div>
			<p class="mb-3 text-sm font-semibold">{tr('Analizar', 'Analyse')}</p>
			<ul class="space-y-2 text-sm text-muted-foreground">
				<li><a class="hover:text-foreground" href="/analysis">{tr('Estimaciones y mapas', 'Estimates and maps')}</a></li>
				<li><a class="hover:text-foreground" href="/indicators">{tr('Indicadores oficiales', 'Official indicators')}</a></li>
				<li><a class="hover:text-foreground" href="/dashboard">{tr(`Tablero ${YEAR}`, `${YEAR} dashboard`)}</a></li>
			</ul>
		</div>

		<div>
			<p class="mb-3 text-sm font-semibold">{tr('Autores', 'Authors')}</p>
			<ul class="space-y-2 text-sm text-muted-foreground">
				{#each authors as a (a)}<li>{a}</li>{/each}
			</ul>
		</div>
	</div>
	<div class="border-t">
		<div class="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-5 text-xs text-muted-foreground">
			<span>© 2026 {site.name}</span>
			<span>{tr('Código bajo licencia MIT', 'Code under the MIT license')} · v{site.version}</span>
		</div>
	</div>
</footer>
