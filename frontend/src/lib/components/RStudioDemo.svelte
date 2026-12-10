<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { fade } from 'svelte/transition';
	import { tr } from '#lib/i18n.svelte.ts';
	import { site } from '#lib/site.ts';
	import CopyButton from './CopyButton.svelte';

	// A drawing of RStudio that walks through the install. The console text is
	// what R really printed when installing faperu 0.4.5.
	const install = `${site.install}`;
	const out = `* installing *source* package 'faperu' ...
** this is package 'faperu' version '${site.version}'
** byte-compile and prepare package for lazy loading
** testing if installed package can be loaded
* DONE (faperu)`;
	const check = `library(faperu)\nfa_surveys()`;
	const checkOut = `<faperu: 10 official sources of Peru>
 survey source years     modules design
 enaho  ENAHO  2002-2025 722     yes
 endes  ENDES  2010-2025 198     yes
 ena    ENA    2014-2025 241     yes
 ...`;

	const STEPS = $derived([
		{ t: tr('Abre RStudio y ubica la consola', 'Open RStudio and find the console'), d: tr('Es el panel de abajo a la izquierda, donde aparece el símbolo >. Ahí se escriben las órdenes.', 'It is the bottom-left pane, where the > sign is. That is where commands go.') },
		{ t: tr('Pega el código y pulsa Enter', 'Paste the code and press Enter'), d: tr('Copia el código con el botón, haz clic en la consola, pégalo con Ctrl + V (Cmd + V en Mac) y pulsa Enter.', 'Copy the code with the button, click the console, paste with Ctrl + V (Cmd + V on a Mac) and press Enter.') },
		{ t: tr('Espera a que diga DONE', 'Wait until it says DONE'), d: tr('R baja faperu y lo que necesita. Suele tardar menos de un minuto.', 'R downloads faperu and what it needs. It takes under a minute.') },
		{ t: tr('Comprueba que funciona', 'Check that it works'), d: tr('Escribe estas dos líneas. Si ves la lista de fuentes, ya está instalado.', 'Type these two lines. If you see the list of sources, it is installed.') }
	]);

	let cur = $state(0);
	let typed = $state('');
	const text = $derived(cur === 3 ? check : cur >= 1 ? install : '');

	// Type the command of the step, letter by letter.
	$effect(() => {
		const full = text;
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!full || reduce || cur === 2) {
			typed = full;
			return;
		}
		typed = '';
		let i = 0;
		const id = setInterval(() => {
			i += 3;
			typed = full.slice(0, i);
			if (i >= full.length) clearInterval(id);
		}, 24);
		return () => clearInterval(id);
	});

	const pane = 'rounded-md border border-black/10 bg-white dark:border-white/10 dark:bg-[#1e1e1e]';
	const tabbar = 'flex gap-3 border-b border-black/10 px-2 py-1 text-[10px] text-zinc-500 dark:border-white/10';
</script>

<div class="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
	<ol class="space-y-2">
		{#each STEPS as s, i (i)}
			<li>
				<button type="button" onclick={() => (cur = i)} aria-current={cur === i ? 'step' : undefined} class="flex w-full gap-3 rounded-2xl p-3 text-left transition-colors {cur === i ? 'bg-card shadow-sm ring-1 ring-border' : 'hover:bg-muted'}">
					<span class="grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors {cur >= i ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}">{i + 1}</span>
					<span>
						<span class="block font-semibold {cur === i ? '' : 'text-muted-foreground'}">{s.t}</span>
						{#if cur === i}<span transition:fade={{ duration: 150 }} class="mt-1 block text-sm text-muted-foreground">{s.d}</span>{/if}
						{#if cur === i && i === 1}<span class="mt-2 inline-flex"><CopyButton text={install} label /></span>{/if}
					</span>
				</button>
			</li>
		{/each}
		<li class="flex items-center gap-2 pt-2 pl-3">
			<button type="button" onclick={() => (cur = Math.max(0, cur - 1))} disabled={cur === 0} class="grid size-9 place-items-center rounded-full border transition-colors hover:bg-muted disabled:opacity-40" aria-label={tr('Paso anterior', 'Previous step')}><ChevronLeft class="size-4" /></button>
			<button type="button" onclick={() => (cur = Math.min(3, cur + 1))} disabled={cur === 3} class="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-40">{tr('Siguiente paso', 'Next step')}<ChevronRight class="size-4" /></button>
		</li>
	</ol>

	<figure>
		<!-- The RStudio window, drawn. -->
		<div class="overflow-hidden rounded-xl border bg-[#e9ecef] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] dark:bg-[#2b2b2b]" aria-hidden="true">
			<div class="flex items-center gap-2 border-b border-black/10 bg-[#f6f7f9] px-3 py-1.5 dark:border-white/10 dark:bg-[#333]">
				<span class="size-2.5 rounded-full bg-[#ff5f57]"></span><span class="size-2.5 rounded-full bg-[#febc2e]"></span><span class="size-2.5 rounded-full bg-[#28c840]"></span>
				<span class="ml-3 text-[11px] text-zinc-500">RStudio</span>
				<span class="ml-4 hidden gap-3 text-[10px] text-zinc-500 sm:flex"><span>File</span><span>Edit</span><span>Code</span><span>View</span><span>Session</span><span>Tools</span><span>Help</span></span>
			</div>
			<div class="grid h-[19rem] grid-cols-[1.35fr_1fr] grid-rows-[0.8fr_1.2fr] gap-1 p-1 sm:h-[22rem]">
				<div class="{pane} transition-opacity duration-500 {cur === 0 || cur >= 1 ? 'opacity-40' : ''}">
					<div class={tabbar}><span>Untitled1</span></div>
					<div class="space-y-1.5 p-2">{#each [70, 45, 60] as w (w)}<div class="h-1.5 rounded bg-zinc-200 dark:bg-zinc-700" style="width:{w}%"></div>{/each}</div>
				</div>
				<div class="{pane} opacity-40">
					<div class={tabbar}><span>Environment</span><span>History</span></div>
				</div>
				<!-- The console: the place that matters. -->
				<div class="relative {pane} flex min-h-0 flex-col transition-shadow duration-500 {cur <= 3 ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#e9ecef] dark:ring-offset-[#2b2b2b]' : ''}">
					<div class={tabbar}><span class="font-semibold text-zinc-700 dark:text-zinc-200">Console</span><span>Terminal</span></div>
					<div class="min-h-0 flex-1 overflow-hidden p-2 font-mono text-[10px] leading-[1.45] text-zinc-800 sm:text-[11px] dark:text-zinc-200">
						<pre class="whitespace-pre-wrap"><span class="text-[#0060c0] dark:text-[#6cb6ff]">&gt; </span>{typed}{#if typed.length < text.length || cur === 0}<span class="animate-blink">▍</span>{/if}</pre>
						{#if cur === 2}
							<pre in:fade={{ duration: 300 }} class="mt-1 whitespace-pre-wrap text-zinc-500">{out}</pre>
						{:else if cur === 3 && typed.length >= text.length}
							<pre in:fade={{ duration: 300 }} class="mt-1 whitespace-pre text-zinc-500">{checkOut}</pre>
						{/if}
					</div>
					{#if cur === 0}
						<span in:fade class="absolute -top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">{tr('Consola', 'Console')}</span>
					{/if}
				</div>
				<div class="{pane} opacity-40">
					<div class={tabbar}><span>Files</span><span>Plots</span><span class={cur >= 2 ? 'font-semibold text-zinc-700 dark:text-zinc-200' : ''}>Packages</span><span>Help</span></div>
				</div>
			</div>
		</div>
		<figcaption class="mt-3 text-xs text-muted-foreground">{tr(`Dibujo de RStudio. El texto de la consola es el que R imprimió al instalar faperu ${site.version}.`, `A drawing of RStudio. The console text is what R printed when installing faperu ${site.version}.`)}</figcaption>
	</figure>
</div>
