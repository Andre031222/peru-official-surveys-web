<script lang="ts">
	import { page } from '$app/state';
	import { ArrowLeft, ArrowRight, FileText, Scale } from '@lucide/svelte';
	import { api, type SurveyDetail } from '#lib/api.ts';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { meta } from '#lib/sources.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	let s = $state<SurveyDetail | null>(null);
	let failed = $state('');

	$effect(() => {
		const id = page.params.id ?? '';
		s = null;
		failed = '';
		api.survey(id).then((d) => (s = d)).catch((e: Error) => (failed = e.message));
	});

	const M = $derived(meta(s?.id ?? ''));
	const most = $derived(Math.max(1, ...(s?.modules_by_year.map(([, n]) => n) ?? [1])));
	const list = (v: string[]) => v.filter((x) => !x.startsWith('re:'));
	const quick = $derived(
		!s
			? ''
			: s.id === 'cpv2017'
				? 'library(faperu)\nfa_redatam("freq PERSONA.C5P2")   # people by sex'
				: `library(faperu)\nfa_years("${s.id}")\nfa_catalog("${s.id}", ${s.to})`
	);
</script>

<svelte:head><title>{s?.acronym ?? tr('Fuente', 'Source')} · faperu</title></svelte:head>

<section class="mx-auto max-w-6xl px-4 pt-12">
	<a href="/sources" class="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
		<ArrowLeft class="size-4" />{tr('Todas las fuentes', 'All sources')}
	</a>

	{#if failed}
		<p class="mt-10 text-muted-foreground">{tr('No se pudo cargar', 'Could not load')}: {failed}</p>
	{:else if !s}
		<div class="mt-10 h-40 animate-pulse rounded-xl bg-muted"></div>
	{:else}
		<div use:reveal class="mt-8 flex flex-col gap-6 border-b pb-10 md:flex-row md:items-end md:justify-between">
			<div class="flex gap-5">
				<span class="grid size-16 shrink-0 place-items-center rounded-2xl border bg-muted/50"><M.icon class="size-8" /></span>
				<div>
					<p class="font-hand text-muted-foreground">{s.acronym} · {i18n.lang === 'es' ? M.es : M.en}</p>
					<h1 class="mt-1 max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">{s.name}</h1>
					<p class="mt-2 text-sm text-muted-foreground">{s.agency} · {tr('Unidad', 'Unit')}: {s.unit}</p>
				</div>
			</div>
			<a href="/explore?survey={s.id}" class="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
				{tr('Ver sus módulos', 'See its modules')} <ArrowRight class="size-4" />
			</a>
		</div>

		<div class="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
			<div use:reveal class="space-y-8">
				<div>
					<h2 class="mb-3 font-semibold">{tr('Años publicados', 'Published years')}</h2>
					<div class="flex flex-wrap gap-1.5">
						{#each s.year_list as y (y)}
							<a href="/explore?survey={s.id}&year={y}" class="rounded-md border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors hover:border-foreground">{y}</a>
						{/each}
					</div>
				</div>
				<div>
					<h2 class="mb-3 font-semibold">{tr('Módulos por año', 'Modules by year')}</h2>
					<div class="space-y-1.5 rounded-xl border bg-card p-4">
						{#each s.modules_by_year as [y, n], i (y)}
							<a href="/explore?survey={s.id}&year={y}" class="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 rounded-md px-1 py-0.5 text-sm hover:bg-muted">
								<span class="font-mono tabular-nums text-muted-foreground">{y}</span>
								<span class="h-2 overflow-hidden rounded-full bg-muted"><span use:reveal={i * 25} class="bar block h-full rounded-full bg-faperu" style="--w:{(100 * n) / most}%"></span></span>
								<span class="text-right tabular-nums">{n}</span>
							</a>
						{/each}
					</div>
				</div>
			</div>

			<aside use:reveal={100} class="space-y-5">
				<div class="rounded-xl border bg-card p-5">
					<div class="mb-4 flex items-center gap-2"><Scale class="size-4 text-analysis" /><h2 class="font-semibold">{tr('Diseño muestral', 'Survey design')}</h2></div>
					{#if s.design}
						<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
							<dt class="text-muted-foreground">{tr('Factor', 'Weight')}</dt>
							<dd class="flex flex-wrap gap-1">{#each list(s.design_detail.peso) as w (w)}<code class="rounded border px-1.5 text-xs">{w}</code>{/each}</dd>
							<dt class="text-muted-foreground">{tr('Estrato', 'Strata')}</dt>
							<dd class="flex flex-wrap gap-1">{#each list(s.design_detail.estrato) as w (w)}<code class="rounded border px-1.5 text-xs">{w}</code>{:else}<span class="text-muted-foreground">{tr('no publicado', 'not published')}</span>{/each}</dd>
							<dt class="text-muted-foreground">{tr('Conglomerado', 'Cluster')}</dt>
							<dd class="flex flex-wrap gap-1">{#each list(s.design_detail.conglomerado) as w (w)}<code class="rounded border px-1.5 text-xs">{w}</code>{:else}—{/each}</dd>
						</dl>
					{/if}
					{#if s.design_detail.nota}<p class="mt-4 text-sm leading-relaxed text-muted-foreground">{s.design_detail.nota}</p>{/if}
					{#each s.design_detail.documento as d (d)}
						<p class="mt-3 flex gap-2 text-xs text-muted-foreground"><FileText class="size-3.5 shrink-0" />{d}</p>
					{/each}
				</div>
				<CodeBlock code={quick} />
			</aside>
		</div>
	{/if}
</section>

