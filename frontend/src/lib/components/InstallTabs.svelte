<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { site } from '#lib/site.ts';

	// GitHub works today; CRAN is the official route once the package is
	// accepted there, and the tab says so instead of pretending it is live.
	let tab = $state<'github' | 'cran'>('github');
	let done = $state(false);

	const code = $derived(tab === 'github' ? `# install.packages("remotes")\n${site.github}` : site.cran);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			done = true;
			setTimeout(() => (done = false), 1500);
		} catch {
			/* clipboard blocked: the text can still be selected */
		}
	}
</script>

<div id="install" class="scroll-mt-28 overflow-hidden rounded-2xl border bg-code text-left">
	<div class="flex items-center justify-between border-b px-2 py-1.5">
		<div class="flex gap-1" role="tablist" aria-label={tr('Cómo instalar', 'How to install')}>
			<button type="button" role="tab" aria-selected={tab === 'github'} onclick={() => (tab = 'github')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {tab === 'github' ? 'bg-background text-foreground shadow-sm' : 'text-code-muted hover:text-foreground'}">
				GitHub
			</button>
			<button type="button" role="tab" aria-selected={tab === 'cran'} onclick={() => (tab = 'cran')}
				class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {tab === 'cran' ? 'bg-background text-foreground shadow-sm' : 'text-code-muted hover:text-foreground'}">
				CRAN <span class="rounded-full bg-faperu-soft px-1.5 py-px text-[10px] font-semibold text-faperu">{tr('pronto', 'soon')}</span>
			</button>
		</div>
		<button type="button" onclick={copy} class="grid size-8 place-items-center rounded-md text-code-muted hover:bg-muted hover:text-foreground" aria-label={tr('Copiar', 'Copy')}>
			{#if done}<Check class="size-4 text-ok" />{:else}<Copy class="size-4" />{/if}
		</button>
	</div>
	<pre class="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-code-foreground"><code>{code}</code></pre>
	<p class="border-t px-4 py-2 text-xs text-code-muted">
		{#if tab === 'github'}
			{tr('Disponible hoy, desde el repositorio público.', 'Available today, from the public repository.')}
		{:else}
			{tr('La vía oficial cuando el paquete esté publicado en CRAN.', 'The official route once the package is on CRAN.')}
		{/if}
	</p>
</div>
