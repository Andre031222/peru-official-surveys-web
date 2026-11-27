<script lang="ts">
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { sibling, site } from '#lib/site.ts';
	import Logo from './Logo.svelte';
</script>

<footer class="mt-32 bg-muted">
	<div class="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
		<div>
			<a href="/" class="flex items-center gap-3"><Logo tone={site.tone} class="h-14 w-auto" alt="" /><span class="text-lg font-semibold">{site.name}</span></a>
			<p class="mt-4 max-w-sm text-sm text-muted-foreground">
				{tr(
					'Independiente: no está afiliado al INEI ni al MINEDU y nunca redistribuye microdatos. Todo se baja de la fuente oficial.',
					'Independent: not affiliated with INEI or MINEDU, and it never redistributes microdata. Everything comes from the official source.'
				)}
			</p>
		</div>
		<div>
			<p class="mb-3 text-sm font-semibold">{site.name}</p>
			<ul class="space-y-2 text-sm text-muted-foreground">
				{#each site.nav as l (l.href)}<li><a class="hover:text-foreground" href={l.href}>{i18n.lang === 'es' ? l.es : l.en}</a></li>{/each}
				<li><a class="hover:text-foreground" href={site.docs}>{tr('Funciones', 'Reference')}</a></li>
				<li><a class="hover:text-foreground" href={site.repo}>GitHub</a></li>
			</ul>
		</div>
		<div>
			<p class="mb-3 text-sm font-semibold">{tr('Paquete hermano', 'Sister package')}</p>
			<a href={sibling.url} class="flex items-center gap-3 rounded-2xl bg-background p-3 transition-colors hover:bg-faperu-soft">
				<Logo tone={sibling.tone} class="h-12 w-auto" alt="" />
				<span class="text-sm font-medium">{sibling.name}<span class="block font-normal text-muted-foreground">{sibling.id === 'analysis' ? tr('Indicadores, tablas y mapas', 'Indicators, tables and maps') : tr('Descarga y lectura de los datos', 'Downloading and reading the data')}</span></span>
			</a>
		</div>
	</div>
	<div class="border-t border-background">
		<div class="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-xs text-muted-foreground">
			<span>© 2026 Richar Andre Vilca Solorzano · Dina Maribel Yana-Yucra</span>
			<span>{tr('Código bajo licencia MIT', 'Code under the MIT license')}</span>
		</div>
	</div>
</footer>
