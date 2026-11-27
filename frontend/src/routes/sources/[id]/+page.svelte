<script lang="ts">
	import { page } from '$app/state';
	import { api, type SurveyDetail } from '#lib/api.ts';
	import { i18n } from '#lib/i18n.svelte.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	let s = $state<SurveyDetail | null>(null);
	let failed = $state('');

	$effect(() => {
		const id = page.params.id ?? '';
		s = null;
		failed = '';
		api.survey(id).then((d) => (s = d)).catch((e: Error) => (failed = e.message));
	});

	const most = $derived(Math.max(1, ...(s?.modules_by_year.map(([, n]) => n) ?? [1])));
	const quick = $derived(
		s
			? s.id === 'cpv2017'
				? 'library(faperu)\nfa_redatam("freq PERSONA.C5P2")'
				: `library(faperu)\nfa_years("${s.id}")\nfa_catalog("${s.id}", ${s.to})`
			: ''
	);
	const list = (v: string[]) => v.filter((x) => !x.startsWith('re:')).join(', ');
</script>

<section class="wrap">
	{#if failed}
		<p class="muted">{i18n.t('error')}: {failed}</p>
	{:else if !s}
		<p class="muted">{i18n.t('loading')}</p>
	{:else}
		<p class="kicker"><a href="/sources">{i18n.t('nav_sources')}</a> / {s.acronym}</p>
		<h1>{s.name}</h1>
		<p class="muted">{s.agency} · {i18n.t('unit')}: {s.unit}</p>

		<div class="cols">
			<div>
				<h2>{i18n.t('years')}</h2>
				<div class="years">
					{#each s.year_list as y (y)}
						<a class="tag" href="/explore?survey={s.id}&year={y}">{y}</a>
					{/each}
				</div>

				<h2>{i18n.t('modules_by_year')}</h2>
				<div class="card scroll-x">
					<table>
						<tbody>
							{#each s.modules_by_year as [y, n] (y)}
								<tr>
									<td class="num yr"><a href="/explore?survey={s.id}&year={y}">{y}</a></td>
									<td class="barcell"><i style="width:{(100 * n) / most}%"></i></td>
									<td class="num">{n}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<p><a class="btn primary" href="/explore?survey={s.id}">{i18n.t('see_modules')}</a></p>
			</div>

			<aside>
				<div class="card pad">
					<h2>{i18n.t('design')}</h2>
					{#if s.design}
						<dl>
							<dt>{i18n.t('weight')}</dt>
							<dd><code>{list(s.design_detail.peso) || '—'}</code></dd>
							<dt>{i18n.t('strata')}</dt>
							<dd>{#if s.design_detail.estrato.length}<code>{list(s.design_detail.estrato)}</code>{:else}<span class="muted">{i18n.t('not_published')}</span>{/if}</dd>
							<dt>{i18n.t('cluster')}</dt>
							<dd>{#if s.design_detail.conglomerado.length}<code>{list(s.design_detail.conglomerado)}</code>{:else}—{/if}</dd>
						</dl>
					{/if}
					{#if s.design_detail.nota}<p class="note">{s.design_detail.nota}</p>{/if}
					{#each s.design_detail.documento as d (d)}
						<p class="muted small">{i18n.t('sources_doc')}: {d}</p>
					{/each}
				</div>
				<CodeBlock code={quick} />
				<div class="card pad small">
					<strong>{i18n.t('status')}</strong>
					<p class="muted">{s.status}</p>
				</div>
			</aside>
		</div>
	{/if}
</section>

<style>
	section {
		padding-top: 2.5rem;
	}
	.kicker {
		font-weight: 600;
		font-size: 0.9rem;
		margin: 0 0 0.5rem;
	}
	.kicker a {
		text-decoration: none;
	}
	.cols {
		display: grid;
		grid-template-columns: 1.3fr 1fr;
		gap: 2rem;
		margin-top: 2rem;
	}
	.cols h2 {
		font-size: 1.3rem;
		margin-top: 1.5rem;
	}
	.years {
		display: flex;
		flex-wrap: wrap;
	}
	.years a {
		text-decoration: none;
	}
	.yr {
		width: 4rem;
	}
	.barcell {
		width: 100%;
	}
	.barcell i {
		display: block;
		height: 10px;
		border-radius: 999px;
		background: var(--brand);
		margin-top: 0.5em;
	}
	aside {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.pad {
		padding: 1.2rem 1.3rem;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.4rem 1rem;
		margin: 0;
	}
	dt {
		font-weight: 600;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.note {
		font-size: 0.92rem;
		color: var(--ink-2);
	}
	.small {
		font-size: 0.85rem;
	}
	@media (max-width: 860px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>
