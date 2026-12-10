<script lang="ts">
	import { ArrowRight, Search, ShieldCheck } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	import { api, type ModuleEntry } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import { highlightR } from '#lib/highlight.ts';
	import CopyButton from './CopyButton.svelte';

	// Type a topic, pick a module, copy the R code. Until someone types, the
	// box writes example searches by itself.
	const EXAMPLES = ['anemia', 'sumaria', 'empleo', 'productor', 'matricula'];
	let q = $state('');
	let ghost = $state('');
	let touched = $state(false);
	let items = $state<ModuleEntry[]>([]);
	let total = $state(0);
	let sel = $state<ModuleEntry | null>(null);
	let code = $state('');
	let failed = $state(false);

	// Self-typing examples.
	$effect(() => {
		if (touched) return;
		let i = 0, c = 0, back = false;
		const id = setInterval(() => {
			const w = EXAMPLES[i % EXAMPLES.length];
			if (!back) {
				c++;
				if (c > w.length + 8) back = true;
			} else {
				c--;
				if (c === 0) { back = false; i++; }
			}
			ghost = w.slice(0, Math.min(c, w.length));
			if (c === w.length && !back) search(w);
		}, 110);
		return () => clearInterval(id);
	});

	let timer: ReturnType<typeof setTimeout>;
	function onInput() {
		touched = true;
		clearTimeout(timer);
		timer = setTimeout(() => search(q), 220);
	}

	let seq = 0;
	async function search(term: string) {
		const my = ++seq;
		if (term.trim().length < 2) { items = []; total = 0; return; }
		try {
			const r = await api.modules({ q: term.trim(), limit: 5 });
			if (my !== seq) return;
			items = r.items;
			total = r.total;
			failed = false;
			if (r.items.length) open(r.items[0]);
		} catch {
			failed = true;
		}
	}

	async function open(m: ModuleEntry) {
		sel = m;
		try {
			const s = await api.snippet({ survey: m.survey, year: m.year, module: m.module, series: m.series, period: m.period });
			if (sel === m) code = s.code.split('\n').filter((l) => !l.startsWith('# install.packages')).join('\n').trim();
		} catch {
			code = `library(faperu)\nx <- fa_read("${m.survey}", ${m.year}, "${m.module}")`;
		}
	}
</script>

<div class="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
	<div class="rounded-[1.5rem] border bg-card p-5 sm:p-6">
		<label class="flex h-12 items-center gap-3 rounded-full border bg-background px-4 transition-shadow focus-within:shadow-[0_0_0_4px_var(--faperu-soft)]">
			<Search class="size-5 shrink-0 text-muted-foreground" />
			<span class="sr-only">{tr('Busca un tema', 'Search a topic')}</span>
			<input
				bind:value={q}
				oninput={onInput}
				onfocus={() => (touched = true)}
				placeholder={touched ? tr('anemia, pobreza, empleo, cultivos…', 'anaemia, poverty, jobs, crops…') : ghost + '▍'}
				class="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
			/>
		</label>
		<p class="mt-3 px-1 text-xs text-muted-foreground">
			{#if failed}
				{tr('La búsqueda no responde ahora. Prueba en Explorar datos.', 'Search is not answering now. Try Explore data.')}
			{:else if total}
				{tr(`${total} módulos encontrados. Elige uno:`, `${total} modules found. Pick one:`)}
			{:else}
				{tr('Escribe un tema en español, como lo diría el INEI.', 'Type a topic in Spanish, as INEI would name it.')}
			{/if}
		</p>
		<ul class="mt-3 space-y-1.5">
			{#each items as m, i (m.survey + m.year + m.module + m.period)}
				<li in:fly={{ y: 8, duration: 260, delay: i * 40 }}>
					<button
						type="button"
						onclick={() => { touched = true; open(m); }}
						class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors {sel === m ? 'bg-faperu-soft' : 'hover:bg-muted'}"
					>
						<span class="w-14 shrink-0 text-xs font-bold">{m.acronym}</span>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-medium">{m.name}</span>
							<span class="text-xs text-muted-foreground">{m.year} · {tr('módulo', 'module')} {m.module}</span>
						</span>
						{#if m.verified}<ShieldCheck class="size-4 shrink-0 text-ok" aria-label={tr('verificado', 'verified')} />{/if}
					</button>
				</li>
			{/each}
		</ul>
		<a href="/explore{q ? `?q=${encodeURIComponent(q)}` : ''}" class="group mt-4 inline-flex items-center gap-1 px-1 text-sm font-semibold text-faperu">
			{tr('Abrir el explorador completo', 'Open the full explorer')}<ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" />
		</a>
	</div>

	<div class="flex min-h-[20rem] flex-col overflow-hidden rounded-[1.5rem] border bg-code">
		<div class="flex items-center justify-between border-b py-1.5 pr-1.5 pl-4">
			<span class="truncate text-xs font-medium text-code-muted">{sel ? `${sel.acronym} ${sel.year} · ${sel.name}` : tr('Tu código aparece aquí', 'Your code appears here')}</span>
			{#if code}<CopyButton text={code} label />{/if}
		</div>
		{#key code}
			<pre in:fly={{ y: 6, duration: 250 }} class="flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-code-foreground"><code>{@html highlightR(code || '# ' + tr('Elige un módulo de la lista', 'Pick a module from the list'))}</code></pre>
		{/key}
	</div>
</div>
