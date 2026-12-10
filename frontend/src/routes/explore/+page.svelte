<script lang="ts">
	import { YEAR } from '#lib/year.ts';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { slide } from 'svelte/transition';
	import { Code, Search, ShieldCheck, X } from '@lucide/svelte';
	import { api, type ModuleEntry, type SurveySummary } from '#lib/api.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { meta } from '#lib/sources.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	const PAGE = 40;
	const params = page.url.searchParams;

	let q = $state(params.get('q') ?? '');
	let survey = $state(params.get('survey') ?? '');
	let year = $state(params.get('year') ?? '');
	let format = $state(params.get('format') ?? '');
	let autoOpen = params.get('open') === '1';

	let sources = $state<SurveySummary[]>([]);
	let items = $state<ModuleEntry[]>([]);
	let total = $state(0);
	let loading = $state(true);
	let failed = $state('');

	let openKey = $state('');
	let cols = $state('');
	let code = $state('');
	let note = $state('');

	const key = (m: ModuleEntry) => `${m.survey}|${m.year}|${m.series}|${m.period}|${m.module}`;
	// Searches in Spanish work in both languages: the catalog is in Spanish.
	const ideas = ['pobreza', 'vivienda', 'empleo', 'anemia', 'violencia', 'matricula'];
	const examples = $derived([
		{ q: 'sumaria', survey: 'enaho', year: YEAR, t: tr('Pobreza y gasto', 'Poverty and spending'), s: `ENAHO ${YEAR}` },
		{ q: 'anemia', survey: 'endes', year: YEAR, t: tr('Anemia y talla', 'Anaemia and height'), s: `ENDES ${YEAR}` },
		{ q: 'empleo', survey: 'epen', year: YEAR, t: tr('Empleo e ingresos', 'Employment and income'), s: `EPEN ${YEAR}` },
		{ q: 'matricula', survey: 'escale', year: 2025, t: tr('Matrícula escolar', 'School enrolment'), s: 'Censo Educativo 2025' }
	]);

	const years = $derived.by(() => {
		const s = sources.find((x) => x.id === survey);
		const from = s?.from ?? 2001;
		const to = s?.to ?? new Date().getFullYear();
		return Array.from({ length: to - from + 1 }, (_, i) => to - i);
	});

	$effect(() => {
		api.surveys().then((l) => (sources = l)).catch(() => {});
	});

	// Search a moment after the last change, and keep the filters in the
	// address so a search can be shared.
	$effect(() => {
		const f = { q, survey, year, format };
		const t = setTimeout(() => {
			run(f, 0);
			const u = new URLSearchParams();
			for (const [k, v] of Object.entries(f)) if (v) u.set(k, v);
			goto(`/explore${u.size ? `?${u}` : ''}`, { state: {}, shallow: true, replace: true });
		}, 200);
		return () => clearTimeout(t);
	});

	async function run(f: { q: string; survey: string; year: string; format: string }, offset: number) {
		loading = true;
		failed = '';
		try {
			const r = await api.modules({
				q: f.q,
				survey: f.survey,
				year: f.year ? Number(f.year) : undefined,
				format: f.format,
				limit: PAGE,
				offset
			});
			items = offset ? [...items, ...r.items] : r.items;
			total = r.total;
			if (autoOpen && items.length) {
				autoOpen = false;
				toggle(items[0]);
			}
		} catch (e) {
			failed = (e as Error).message;
		} finally {
			loading = false;
		}
	}

	async function toggle(m: ModuleEntry) {
		const k = key(m);
		if (openKey === k) {
			openKey = '';
			return;
		}
		openKey = k;
		cols = '';
		await refresh(m);
	}

	async function refresh(m: ModuleEntry) {
		try {
			const s = await api.snippet({ survey: m.survey, year: m.year, module: m.module, series: m.series, period: m.period, cols });
			code = s.code;
			note = s.note ?? '';
		} catch (e) {
			code = '';
			note = (e as Error).message;
		}
	}

	function reset() {
		q = '';
		survey = '';
		year = '';
		format = '';
	}

	const field = 'h-10 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground/20';
</script>

<svelte:head><title>{tr('Explorar módulos', 'Explore modules')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-3 sm:pt-4">
	<div class="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
		<div class="max-w-2xl">
			<p class="eyebrow">{tr('Sin instalar nada', 'Without installing anything')}</p>
			<h1 class="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">{tr('Explorar', 'Explore')} <span class="text-brand">{tr('los datos.', 'the data.')}</span></h1>
			<p class="mt-4 text-lg text-muted-foreground">
				{tr(
					'Busca entre los 3092 módulos de las diez fuentes y copia el código R que los lee. Sin tildes ni mayúsculas: "poblacion" encuentra "Población".',
					'Search the 3,092 modules of the ten sources and copy the R code that reads them. Case and accents do not matter; the catalog is in Spanish.'
				)}
			</p>
		</div>
	</div>

	<!-- One click shows a real search with its code already open. -->
	<div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		{#each examples as e (e.q)}
			{@const M = meta(e.survey)}
			<a
				href="/explore?q={e.q}&survey={e.survey}&year={e.year}&open=1"
				data-sveltekit-reload
				class="group flex items-center gap-4 rounded-2xl bg-muted p-4 transition-colors hover:bg-faperu-soft"
			>
				<span class="grid size-12 shrink-0 place-items-center rounded-xl {M.tint}"><M.icon class="size-6 {M.fg}" /></span>
				<span class="min-w-0">
					<span class="block font-semibold">{e.t}</span>
					<span class="block truncate text-sm text-muted-foreground">{e.s} · “{e.q}”</span>
				</span>
			</a>
		{/each}
	</div>

	<div class="sticky top-16 z-20 -mx-4 mt-8 border-b bg-background px-4 py-3">
		<div class="grid gap-2 md:grid-cols-[1fr_auto_auto_auto_auto]">
			<label class="relative">
				<span class="sr-only">{tr('Buscar', 'Search')}</span>
				<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
				<input bind:value={q} type="search" autocomplete="off" placeholder={tr('Tema, módulo o código…', 'Topic, module or code…')} class="{field} w-full pl-9" />
			</label>
			<select bind:value={survey} onchange={() => (year = '')} class={field} aria-label={tr('Fuente', 'Source')}>
				<option value="">{tr('Todas las fuentes', 'All sources')}</option>
				{#each sources as s (s.id)}<option value={s.id}>{s.acronym}</option>{/each}
			</select>
			<select bind:value={year} class={field} aria-label={tr('Año', 'Year')}>
				<option value="">{tr('Todos los años', 'All years')}</option>
				{#each years as y (y)}<option value={String(y)}>{y}</option>{/each}
			</select>
			<select bind:value={format} class={field} aria-label={tr('Formato', 'Format')}>
				<option value="">{tr('Todo formato', 'Any format')}</option>
				{#each ['STATA', 'SPSS', 'CSV', 'DBF', 'ZIP'] as f (f)}<option value={f}>{f}</option>{/each}
			</select>
			{#if q || survey || year || format}
				<button type="button" onclick={reset} class="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm hover:bg-muted">
					<X class="size-4" />{tr('Limpiar', 'Clear')}
				</button>
			{/if}
		</div>
		<div class="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
			<span class="mr-1 text-muted-foreground" aria-live="polite">
				{#if failed}Error: {failed}{:else}<strong class="text-foreground">{i18n.num(total)}</strong> {tr('módulos', 'modules')}{/if}
			</span>
			{#each ideas as w (w)}
				<button type="button" onclick={() => (q = w)} class="rounded-full border px-2.5 py-0.5 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">{w}</button>
			{/each}
		</div>
	</div>

	<ul class="mt-4 divide-y overflow-hidden rounded-xl border bg-card">
		{#each items as m (key(m))}
			{@const M = meta(m.survey)}
			{@const open = openKey === key(m)}
			<li class={open ? 'bg-muted/40' : ''}>
				<div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
					<span class="hidden size-11 shrink-0 place-items-center rounded-xl sm:grid {M.tint}"><M.icon class="size-5 {M.fg}" /></span>
					<div class="min-w-0 flex-1">
						<p class="font-medium">
							{m.name.trim()}
							{#if m.verified}<span title={tr('Verificado con SHA-256', 'Verified with SHA-256')} class="ml-1 inline-flex translate-y-0.5 text-ok"><ShieldCheck class="size-4" /></span>{/if}
						</p>
						<p class="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
							<a href="/sources/{m.survey}" class="font-semibold text-foreground hover:underline">{m.acronym}</a>
							<span class="tabular-nums">{m.year}</span>
							<span>{tr('módulo', 'module')} <code class="font-mono">{m.module}</code></span>
							{#if m.period}<span>{m.period}</span>{/if}
						</p>
					</div>
					<div class="flex shrink-0 flex-wrap items-center gap-1.5">
						{#each m.formats as f (f)}<span class="rounded border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{f}</span>{/each}
						<button
							type="button"
							onclick={() => toggle(m)}
							aria-expanded={open}
							class="ml-1 inline-flex h-9 items-center gap-1.5 rounded-[var(--btn-radius)] px-4 text-xs font-medium transition-colors {open ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-faperu-soft'}"
						>
							<Code class="size-3.5" />{tr('Código R', 'R code')}
						</button>
					</div>
				</div>
				{#if open}
					<div transition:slide={{ duration: 220 }} class="space-y-3 px-4 pb-5 sm:pl-[4.25rem]">
						<label class="block text-xs text-muted-foreground">
							{tr('Variables a leer (opcional, separadas por comas)', 'Variables to read (optional, comma separated)')}
							<input bind:value={cols} oninput={() => refresh(m)} placeholder="conglome, vivienda, hogar, ubigeo, factor07" class="{field} mt-1 w-full font-mono text-foreground" />
						</label>
						{#if code}<CodeBlock {code} title={`${m.acronym} ${m.year} · ${m.module}`} />{/if}
						{#if note}<p class="text-xs text-muted-foreground">{note}</p>{/if}
					</div>
				{/if}
			</li>
		{:else}
			<li class="p-10 text-center text-muted-foreground">
				{loading ? tr('Buscando…', 'Searching…') : tr('Nada coincide con esa búsqueda.', 'Nothing matches that search.')}
			</li>
		{/each}
	</ul>

	{#if items.length < total}
		<div class="mt-6 flex justify-center">
			<button type="button" disabled={loading} onclick={() => run({ q, survey, year, format }, items.length)} class="h-10 rounded-lg border px-5 text-sm font-medium hover:bg-muted disabled:opacity-50">
				{loading ? tr('Cargando…', 'Loading…') : `${tr('Ver más', 'Load more')} · ${i18n.num(total - items.length)}`}
			</button>
		</div>
	{/if}
</section>
