<script lang="ts">
	import { ArrowUp } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { site } from '#lib/site.ts';
	import GitHubIcon from './GitHubIcon.svelte';
	import Logo from './Logo.svelte';

	const authors = [
		{ n: 'Fred Torres Cruz', a: 'KU Leuven, Bélgica', en: 'KU Leuven, Belgium' },
		{ n: 'Richar Andre Vilca Solorzano', a: 'Universidad Nacional del Altiplano, Puno', en: 'Universidad Nacional del Altiplano, Puno' }
	];
	const links = $derived([...site.nav.slice(1), { href: '/install', es: 'Instalar', en: 'Install' }, { href: '/news', es: 'Novedades', en: 'News' }, { href: '/dashboard', es: 'Tablero', en: 'Dashboard' }]);
</script>

<footer class="mt-24 border-t bg-muted/40">
	<div class="mx-auto grid max-w-6xl gap-8 px-4 py-9 md:grid-cols-[1.1fr_1.3fr_1fr] md:gap-10">
		<div>
			<a href="/" class="inline-flex items-center gap-2.5">
				<Logo tone={site.tone} class="h-9 w-auto" alt="" />
				<span class="font-[family-name:var(--font-display)] text-lg font-bold">{site.name}</span>
			</a>
			<p class="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
				{tr('Proyecto independiente.', 'An independent project.')}
			</p>
			<p class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
				<span>© 2026 · MIT · v{site.version}</span>
				<a href={site.repo} class="inline-flex items-center gap-1 hover:text-foreground"><GitHubIcon size={13} />GitHub</a>
				<button type="button" onclick={() => scrollTo({ top: 0 })} class="inline-flex items-center gap-1 hover:text-foreground"><ArrowUp class="size-3" />{tr('Subir', 'Top')}</button>
			</p>
		</div>

		<nav aria-label={tr('Pie de página', 'Footer')}>
			<ul class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted-foreground">
				{#each links as l (l.href)}<li><a class="transition-colors hover:text-foreground" href={l.href}>{i18n.lang === 'es' ? l.es : l.en}</a></li>{/each}
			</ul>
		</nav>

		<div>
			<p class="text-sm font-semibold">{tr('Autores', 'Authors')}</p>
			<ul class="mt-2 space-y-2 text-sm">
				{#each authors as a (a.n)}
					<li><span class="block">{a.n}</span><span class="text-xs text-muted-foreground">{i18n.lang === 'es' ? a.a : a.en}</span></li>
				{/each}
			</ul>
		</div>
	</div>
</footer>
