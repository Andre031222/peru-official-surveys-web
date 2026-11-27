<script lang="ts">
	import { tr } from '#lib/i18n.svelte.ts';
	import { DOCS, DOCS_ANALYSIS, REPO, REPO_ANALYSIS } from '#lib/api.ts';
	import Logo from './Logo.svelte';

	const cols = $derived([
		{
			title: 'faperu',
			links: [
				{ href: '/faperu', label: tr('Qué hace', 'What it does') },
				{ href: DOCS, label: tr('Documentación', 'Documentation') },
				{ href: REPO, label: 'GitHub' }
			]
		},
		{
			title: 'faperu.analysis',
			links: [
				{ href: '/analysis', label: tr('Qué hace', 'What it does') },
				{ href: DOCS_ANALYSIS, label: tr('Documentación', 'Documentation') },
				{ href: REPO_ANALYSIS, label: 'GitHub' }
			]
		},
		{
			title: tr('Datos', 'Data'),
			links: [
				{ href: '/explore', label: tr('Explorar módulos', 'Explore modules') },
				{ href: '/sources', label: tr('Las 10 fuentes', 'The 10 sources') }
			]
		}
	]);
</script>

<footer class="mt-24 border-t">
	<div class="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
		<div class="space-y-3">
			<a href="/" class="flex items-center gap-2.5 font-semibold"><Logo class="size-7" /> faperu</a>
			<p class="max-w-xs text-sm text-muted-foreground">
				{tr(
					'Independiente: no está afiliado al INEI ni al MINEDU y nunca redistribuye microdatos. Todo se baja de la fuente oficial.',
					'Independent: not affiliated with INEI or MINEDU, and it never redistributes microdata. Everything comes from the official source.'
				)}
			</p>
		</div>
		{#each cols as c (c.title)}
			<div>
				<p class="mb-3 text-sm font-semibold">{c.title}</p>
				<ul class="space-y-2 text-sm text-muted-foreground">
					{#each c.links as l (l.href + l.label)}
						<li><a class="transition-colors hover:text-foreground" href={l.href}>{l.label}</a></li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
	<div class="border-t">
		<div class="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-xs text-muted-foreground">
			<span>© 2026 Richar Andre Vilca Solorzano · Dina Maribel Yana-Yucra</span>
			<span>{tr('Código bajo licencia MIT', 'Code under the MIT license')}</span>
		</div>
	</div>
</footer>
