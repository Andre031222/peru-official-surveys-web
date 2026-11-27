<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';
	import { tr } from '#lib/i18n.svelte.ts';
	import { site } from '#lib/site.ts';

	// The official route is faperu's own R repository; GitHub stays as the
	// developers' route.
	let tab = $state<'official' | 'github'>('official');
	let done = $state(false);

	const code = $derived(tab === 'github' ? site.github : `${site.install}\nlibrary(faperu)`);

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
			<button type="button" role="tab" aria-selected={tab === 'official'} onclick={() => (tab = 'official')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {tab === 'official' ? 'bg-background text-foreground shadow-sm' : 'text-code-muted hover:text-foreground'}">
				{tr('Oficial', 'Official')}
			</button>
			<button type="button" role="tab" aria-selected={tab === 'github'} onclick={() => (tab = 'github')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {tab === 'github' ? 'bg-background text-foreground shadow-sm' : 'text-code-muted hover:text-foreground'}">
				GitHub
			</button>
		</div>
		<button type="button" onclick={copy} class="grid size-8 place-items-center rounded-md text-code-muted hover:bg-muted hover:text-foreground" aria-label={tr('Copiar', 'Copy')}>
			{#if done}<Check class="size-4 text-ok" />{:else}<Copy class="size-4" />{/if}
		</button>
	</div>
	<pre class="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-code-foreground"><code>{code}</code></pre>
	<p class="border-t px-4 py-2 text-xs text-code-muted">
		{#if tab === 'official'}
			{tr('Pégalo en la consola de RStudio. No necesita GitHub ni herramientas de desarrollo.', 'Paste it in the RStudio console. No GitHub or developer tools needed.')}
			<a href="/install" class="ml-1 font-medium text-faperu hover:underline">{tr('Otras formas', 'Other ways')} →</a>
		{:else}
			{tr('Para quien quiere la versión en desarrollo.', 'For the development version.')}
		{/if}
	</p>
</div>
