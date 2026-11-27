<script lang="ts">
	import { api, INSTALL, REPO_ANALYSIS, type Stats, type SurveySummary } from '#lib/api.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import SourceCard from '#lib/components/SourceCard.svelte';

	let stats = $state<Stats | null>(null);
	let sources = $state<SurveySummary[]>([]);
	let failed = $state(false);

	$effect(() => {
		Promise.all([api.stats(), api.surveys()])
			.then(([s, l]) => {
				stats = s;
				sources = l;
			})
			.catch(() => (failed = true));
	});

	const example = `${INSTALL}

library(faperu)
s <- fa_read("enaho", 2024, "34", file = "Sumaria-2024\\\\.")
survey::svymean(~I(pobreza < 3), fa_design(s, "enaho"))`;

	const verbs = [
		{ k: 'v_find', d: 'v_find_d', fn: 'fa_catalog()' },
		{ k: 'v_download', d: 'v_download_d', fn: 'fa_download()' },
		{ k: 'v_read', d: 'v_read_d', fn: 'fa_read()' },
		{ k: 'v_weight', d: 'v_weight_d', fn: 'fa_design()' },
		{ k: 'v_locate', d: 'v_locate_d', fn: 'fa_ubigeo()' }
	] as const;

	// Official INEI 2024 values against faperu.analysis (README of faperu.analysis).
	const checked = [
		{ es: 'Pobreza monetaria', en: 'Monetary poverty', s: 'ENAHO', inei: '27,6', ours: '27,58' },
		{ es: 'Pobreza extrema', en: 'Extreme poverty', s: 'ENAHO', inei: '5,5', ours: '5,50' },
		{ es: 'Desempleo abierto', en: 'Open unemployment', s: 'EPEN', inei: '5,6', ours: '5,57' },
		{ es: 'Empleo informal', en: 'Informal employment', s: 'EPEN', inei: '70,9', ours: '70,95' },
		{ es: 'Anemia 6-35 meses (OMS 2024)', en: 'Anaemia 6-35 months (WHO 2024)', s: 'ENDES', inei: '35,3', ours: '35,33' },
		{ es: 'Anemia 6-35 meses (RM 363-2022)', en: 'Anaemia 6-35 months (RM 363-2022)', s: 'ENDES', inei: '43,7', ours: '43,74' },
		{ es: 'Mujeres productoras', en: 'Women among farm producers', s: 'ENA', inei: '31,5', ours: '31,46' }
	];

	const fmt = (n: number) => n.toLocaleString(i18n.lang === 'es' ? 'es-PE' : 'en-US');
	const dec = (s: string) => (i18n.lang === 'es' ? s : s.replace(',', '.'));
</script>

<section class="hero">
	<div class="wrap grid">
		<div>
			<p class="kicker">{i18n.t('hero_kicker')}</p>
			<h1>{i18n.t('hero_title')}</h1>
			<p class="lead">{i18n.t('hero_lead')}</p>
			<div class="cta">
				<a class="btn primary" href="/explore">{i18n.t('explore_cta')}</a>
				<a class="btn" href="#install">{i18n.t('install')}</a>
			</div>
		</div>
		<div id="install">
			<CodeBlock code={example} />
		</div>
	</div>
</section>

<section class="wrap stats" aria-label="Stats">
	{#if stats}
		<div><strong>{stats.sources}</strong><span>{i18n.t('stat_sources')}</span></div>
		<div><strong>{fmt(stats.modules)}</strong><span>{i18n.t('stat_modules')}</span></div>
		<div><strong>{fmt(stats.verified_modules)}</strong><span>{i18n.t('stat_verified')}</span></div>
		<div><strong>{stats.first_year}–{stats.last_year}</strong><span>{i18n.t('stat_years')}</span></div>
	{:else if failed}
		<p class="muted">{i18n.t('error')}</p>
	{/if}
</section>

<section class="wrap block">
	<h2>{i18n.t('verbs_title')}</h2>
	<ol class="verbs">
		{#each verbs as v, i (v.k)}
			<li class="card">
				<span class="n">{i + 1}</span>
				<h3>{i18n.t(v.k)}</h3>
				<p>{i18n.t(v.d)}</p>
				<code>{v.fn}</code>
			</li>
		{/each}
	</ol>
</section>

<section class="wrap block">
	<div class="head">
		<h2>{i18n.t('sources_title')}</h2>
		<a href="/sources">{i18n.t('nav_sources')} →</a>
	</div>
	<div class="sources">
		{#each sources as s (s.id)}
			<SourceCard {s} />
		{/each}
	</div>
</section>

<section class="wrap block two">
	<div>
		<h2>{i18n.t('checked_title')}</h2>
		<p class="muted">{i18n.t('checked_lead')} <a href={REPO_ANALYSIS}>faperu.analysis</a></p>
		<div class="card scroll-x">
			<table>
				<thead>
					<tr>
						<th>{i18n.t('indicator')}</th>
						<th>{i18n.t('survey')}</th>
						<th class="num">INEI 2024</th>
						<th class="num">faperu</th>
					</tr>
				</thead>
				<tbody>
					{#each checked as c (c.en)}
						<tr>
							<td>{i18n.lang === 'es' ? c.es : c.en}</td>
							<td>{c.s}</td>
							<td class="num">{dec(c.inei)} %</td>
							<td class="num"><strong>{dec(c.ours)} %</strong></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
	<div class="side">
		<div class="card pad">
			<h3>{i18n.t('perf_title')}</h3>
			<p>{i18n.t('perf_lead')}</p>
			<div class="bars" aria-hidden="true">
				<div><span>Stata · 8 col.</span><i style="width:6%"></i><b>0,7 s</b></div>
				<div><span>Stata · 1425 col.</span><i style="width:100%"></i><b>11,6 s</b></div>
			</div>
		</div>
		<div class="card pad">
			<h3>{i18n.t('formats_title')}</h3>
			<p>{i18n.t('formats_lead')}</p>
		</div>
	</div>
</section>

<style>
	.hero {
		padding: 4rem 0 2.5rem;
		background:
			radial-gradient(circle at 85% 10%, var(--brand-soft), transparent 55%),
			var(--paper);
	}
	.grid {
		display: grid;
		grid-template-columns: 1.1fr 1fr;
		gap: 2.5rem;
		align-items: center;
	}
	.kicker {
		font: 700 0.8rem var(--sans);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--brand);
		margin: 0 0 0.8rem;
	}
	.lead {
		font-size: 1.15rem;
		color: var(--ink-2);
		max-width: 60ch;
	}
	.cta {
		display: flex;
		gap: 0.7rem;
		flex-wrap: wrap;
		margin-top: 1.5rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		padding: 1.5rem 0;
		border-block: 1px solid var(--line);
		min-height: 6rem;
	}
	.stats div {
		display: flex;
		flex-direction: column;
	}
	.stats strong {
		font: 700 2rem var(--serif);
		color: var(--brand);
		font-variant-numeric: tabular-nums;
	}
	.stats span {
		color: var(--ink-2);
		font-size: 0.95rem;
	}
	.block {
		margin-top: 4rem;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
	}
	.verbs {
		list-style: none;
		padding: 0;
		margin: 1.2rem 0 0;
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 1rem;
	}
	.verbs li {
		padding: 1.2rem;
		display: flex;
		flex-direction: column;
	}
	.verbs p {
		color: var(--ink-2);
		font-size: 0.95rem;
		flex: 1;
	}
	.verbs h3 {
		font-size: 1.25rem;
	}
	.n {
		font: 700 0.8rem var(--sans);
		color: var(--brand);
	}
	.sources {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 1rem;
		margin-top: 1.2rem;
	}
	.two {
		display: grid;
		grid-template-columns: 1.4fr 1fr;
		gap: 2rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-top: 3.2rem;
	}
	.pad {
		padding: 1.3rem;
	}
	.pad p {
		color: var(--ink-2);
		margin: 0;
	}
	.bars {
		margin-top: 1rem;
		display: grid;
		gap: 0.5rem;
		font-size: 0.85rem;
	}
	.bars div {
		display: grid;
		grid-template-columns: 8.5rem 1fr 3.5rem;
		align-items: center;
		gap: 0.5rem;
	}
	.bars i {
		display: block;
		height: 10px;
		border-radius: 999px;
		background: var(--brand);
	}
	.bars b {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 960px) {
		.grid,
		.two {
			grid-template-columns: 1fr;
		}
		.verbs {
			grid-template-columns: repeat(2, 1fr);
		}
		.side {
			margin-top: 0;
		}
	}
	@media (max-width: 560px) {
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
		.verbs {
			grid-template-columns: 1fr;
		}
	}
</style>
