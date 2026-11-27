<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { api, type ModuleEntry, type SurveySummary } from '#lib/api.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	const PAGE = 50;
	const params = page.url.searchParams;

	let q = $state(params.get('q') ?? '');
	let survey = $state(params.get('survey') ?? '');
	let year = $state(params.get('year') ?? '');
	let format = $state(params.get('format') ?? '');

	let sources = $state<SurveySummary[]>([]);
	let items = $state<ModuleEntry[]>([]);
	let total = $state(0);
	let loading = $state(false);
	let failed = $state('');

	// The row whose code is open, and the code shown for it.
	let openKey = $state('');
	let cols = $state('');
	let code = $state('');
	let note = $state('');

	const key = (m: ModuleEntry) => `${m.survey}|${m.year}|${m.series}|${m.period}|${m.module}`;

	const years = $derived.by(() => {
		const s = sources.find((x) => x.id === survey);
		const from = s?.from ?? 2001;
		const to = s?.to ?? new Date().getFullYear();
		return Array.from({ length: to - from + 1 }, (_, i) => to - i);
	});

	$effect(() => {
		api.surveys().then((l) => (sources = l)).catch(() => {});
	});

	// Search again a moment after the last keystroke or filter change, and keep
	// the filters in the address so a search can be shared.
	$effect(() => {
		const filters = { q, survey, year, format };
		const t = setTimeout(() => {
			run(filters, 0);
			const u = new URLSearchParams();
			for (const [k, v] of Object.entries(filters)) if (v) u.set(k, v);
			goto(`/explore${u.size ? `?${u}` : ''}`, { state: {}, shallow: true, replace: true });
		}, 220);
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
		} catch (e) {
			failed = (e as Error).message;
		} finally {
			loading = false;
		}
	}

	async function showCode(m: ModuleEntry) {
		const k = key(m);
		if (openKey === k) {
			openKey = '';
			return;
		}
		openKey = k;
		cols = '';
		await refreshCode(m);
	}

	async function refreshCode(m: ModuleEntry) {
		try {
			const s = await api.snippet({
				survey: m.survey,
				year: m.year,
				module: m.module,
				series: m.series,
				period: m.period,
				cols
			});
			code = s.code;
			note = s.note ?? '';
		} catch (e) {
			code = '';
			note = (e as Error).message;
		}
	}
</script>

<section class="wrap">
	<h1 class="title">{i18n.t('nav_explore')}</h1>

	<form class="filters card" role="search" onsubmit={(e) => e.preventDefault()}>
		<label class="q">
			<span class="sr-only">{i18n.t('search_placeholder')}</span>
			<input type="search" bind:value={q} placeholder={i18n.t('search_placeholder')} autocomplete="off" />
		</label>
		<select bind:value={survey} aria-label={i18n.t('all_sources')} onchange={() => (year = '')}>
			<option value="">{i18n.t('all_sources')}</option>
			{#each sources as s (s.id)}
				<option value={s.id}>{s.acronym}</option>
			{/each}
		</select>
		<select bind:value={year} aria-label={i18n.t('all_years')}>
			<option value="">{i18n.t('all_years')}</option>
			{#each years as y (y)}
				<option value={String(y)}>{y}</option>
			{/each}
		</select>
		<select bind:value={format} aria-label={i18n.t('all_formats')}>
			<option value="">{i18n.t('all_formats')}</option>
			{#each ['STATA', 'SPSS', 'CSV', 'DBF', 'ZIP'] as f (f)}
				<option value={f}>{f}</option>
			{/each}
		</select>
	</form>

	<p class="count muted" aria-live="polite">
		{#if failed}{i18n.t('error')}: {failed}{:else}{total.toLocaleString()} {i18n.t('results')}{/if}
	</p>

	{#if !loading && !failed && total === 0}
		<p>{i18n.t('none')}</p>
	{:else}
		<div class="card scroll-x">
			<table>
				<thead>
					<tr>
						<th>{i18n.t('survey')}</th>
						<th class="num">{i18n.t('year')}</th>
						<th>{i18n.t('module')}</th>
						<th>{i18n.t('name')}</th>
						<th>{i18n.t('series')}</th>
						<th>{i18n.t('formats')}</th>
						<th><span class="sr-only">{i18n.t('get_code')}</span></th>
					</tr>
				</thead>
				<tbody>
					{#each items as m (key(m))}
						<tr class:open={openKey === key(m)}>
							<td><a href="/sources/{m.survey}"><strong>{m.acronym}</strong></a></td>
							<td class="num">{m.year}</td>
							<td><code>{m.module}</code></td>
							<td>
								{m.name}
								{#if m.verified}<span class="tag ok" title="SHA-256">✓ SHA-256</span>{/if}
							</td>
							<td class="muted small">{[m.series, m.period].filter(Boolean).join(' · ')}</td>
							<td>{#each m.formats as f (f)}<span class="tag">{f}</span>{/each}</td>
							<td>
								<button class="btn small-btn" type="button" aria-expanded={openKey === key(m)} onclick={() => showCode(m)}>
									{i18n.t('get_code')}
								</button>
							</td>
						</tr>
						{#if openKey === key(m)}
							<tr class="code-row">
								<td colspan="7">
									<label class="cols">
										<span>{i18n.t('cols_label')}</span>
										<input
											bind:value={cols}
											placeholder="conglome, vivienda, hogar, ubigeo, factor07"
											oninput={() => refreshCode(m)}
										/>
									</label>
									{#if code}<CodeBlock {code} />{/if}
									{#if note}<p class="muted small">{note}</p>{/if}
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
		{#if items.length < total}
			<div class="more">
				<button class="btn" type="button" disabled={loading} onclick={() => run({ q, survey, year, format }, items.length)}>
					{loading ? i18n.t('loading') : i18n.t('more')}
				</button>
			</div>
		{/if}
	{/if}
</section>

<style>
	.title {
		margin-top: 2.5rem;
	}
	.filters {
		display: grid;
		grid-template-columns: 1fr auto auto auto;
		gap: 0.6rem;
		padding: 0.8rem;
		position: sticky;
		top: 68px;
		z-index: 2;
	}
	.q input {
		width: 100%;
	}
	.count {
		margin: 0.8rem 0;
		min-height: 1.6em;
	}
	td a {
		text-decoration: none;
	}
	tr.open td {
		background: var(--brand-soft);
	}
	.code-row td {
		background: var(--brand-soft);
		padding: 0.4rem 0.8rem 1rem;
	}
	.cols {
		display: grid;
		gap: 0.3rem;
		margin-bottom: 0.7rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.small {
		font-size: 0.85rem;
	}
	.small-btn {
		padding: 0.35em 0.8em;
		font-size: 0.82rem;
		white-space: nowrap;
	}
	.more {
		display: flex;
		justify-content: center;
		margin-top: 1.2rem;
	}
	@media (max-width: 760px) {
		.filters {
			grid-template-columns: 1fr 1fr;
			position: static;
		}
		.q {
			grid-column: 1 / -1;
		}
	}
</style>
