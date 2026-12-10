<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import { fade, fly } from 'svelte/transition';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { highlightR } from '#lib/highlight.ts';
	import CopyButton from './CopyButton.svelte';
	import outFert from '#lib/data/out_ena_fertiliser.txt?raw';
	import enaYear from '#lib/data/ena_year.txt?raw';

	// From the data to the map in four steps, with the ENA: how many farm
	// producers used fertilisers, by department (scripts/ena_example.R).
	const year = enaYear.trim();
	const table = outFert.split('\n').slice(0, 9).join('\n') + '\n# ...';
	const STEPS = $derived([
		{
			f: 'fa_read()',
			t: tr('Lee la encuesta', 'Read the survey'),
			d: tr('Trae de la ENA solo las columnas que necesitas: el productor, su ubicación, el factor y la pregunta P238 (¿usó fertilizantes?).', 'Bring from the ENA only the columns you need: the producer, location, weight and question P238 (used fertilisers?).'),
			code: `library(faperu)\ncat <- fa_catalog("ena", ${year})\nmodulo <- cat$module[grepl("COSTOS DE PRODUCCI", cat$name)][1]\ncultivos <- fa_read("ena", ${year}, modulo,\n  cols = c("CCDD", "NSEGM", "ID_PROD", "UA",\n           "ESTRATO", "FACTOR_PRODUCTOR", "P238"))`
		},
		{
			f: 'fa_design()',
			t: tr('Aplica el diseño', 'Apply the design'),
			d: tr('faperu reconoce el factor, el estrato y el conglomerado de la ENA. No tienes que buscarlos en la ficha técnica.', 'faperu knows the ENA weight, strata and cluster. No need to look them up in the technical sheet.'),
			code: `# un productor usa fertilizantes si alguno de sus cultivos los recibió\nena <- fa_design(productores, "ena")\n# peso: FACTOR_PRODUCTOR · estrato: ESTRATO · conglomerado: NSEGM`
		},
		{
			f: 'fa_estimate()',
			t: tr('Calcula por departamento', 'Estimate by department'),
			d: tr('Cada cifra sale con su intervalo de confianza, su coeficiente de variación y la calidad que usa el INEI.', 'Each figure comes with its confidence interval, coefficient of variation and the INEI quality band.'),
			code: `fert <- fa_estimate(ena, "fertiliser", type = "prop",\n                    by = "department")\nfert`
		},
		{
			f: 'fa_map()',
			t: tr('Dibuja el mapa', 'Draw the map'),
			d: tr('Un mapa listo para tu tesis, con los límites del INEI, escala y norte.', "A map ready for your thesis, on INEI's boundaries, with scale and north arrow."),
			code: `fa_map(fert, palette = "Greens")`
		}
	]);

	let cur = $state(0);
	let paused = $state(false);
	let manual = $state(false);
	const DUR = 6000;

	const next = () => (cur = (cur + 1) % 4);
	const go = (i: number) => {
		manual = true;
		cur = i;
	};
</script>

<div
	class="overflow-hidden rounded-[1.75rem] border bg-card"
	role="region"
	aria-label={tr('Ejemplo de análisis con la ENA', 'Analysis example with the ENA')}
	onpointerenter={() => (paused = true)}
	onpointerleave={() => (paused = false)}
>
	<div class="grid lg:grid-cols-[0.9fr_1.1fr]">
		<div class="p-6 sm:p-8">
			<p class="eyebrow">{tr(`Ejemplo real con la ENA ${year}`, `A real example with ENA ${year}`)}</p>
			<h2 class="mt-2 text-3xl tracking-tight text-balance sm:text-4xl">{tr('¿Ya tienes los datos? Analízalos en cuatro pasos.', 'Got the data? Analyse it in four steps.')}</h2>
			<p class="mt-3 text-muted-foreground">{tr('¿Cuántos productores agropecuarios usan fertilizantes en cada departamento?', 'How many farm producers use fertilisers in each department?')}</p>

			<ol class="relative mt-7 space-y-1">
				<span class="absolute top-4 bottom-4 left-[1.05rem] w-px bg-border" aria-hidden="true"></span>
				{#each STEPS as s, i (s.f)}
					<li>
						<button type="button" onclick={() => go(i)} aria-current={cur === i ? 'step' : undefined} class="group relative flex w-full gap-4 rounded-2xl p-2 text-left transition-colors hover:bg-muted">
							<span class="relative z-10 grid size-[1.6rem] shrink-0 place-items-center rounded-full border text-xs font-bold transition-colors {i < cur ? 'border-primary bg-primary text-primary-foreground' : i === cur ? 'border-primary bg-background text-primary' : 'bg-background text-muted-foreground'}">{i + 1}</span>
							<span class="min-w-0 flex-1">
								<span class="flex flex-wrap items-baseline gap-x-2">
									<strong class="font-semibold {cur === i ? '' : 'text-muted-foreground'}">{s.t}</strong>
									<code class="font-mono text-xs text-faperu">{s.f}</code>
								</span>
								{#if cur === i}
									<span transition:fade={{ duration: 150 }} class="mt-1 block text-sm text-muted-foreground">{s.d}</span>
									{#if !manual}
										<span class="mt-2 block h-0.5 overflow-hidden rounded-full bg-muted"><span class="prog block h-full bg-primary" class:paused style="--dur:{DUR}ms" onanimationend={next}></span></span>
									{/if}
								{/if}
							</span>
						</button>
					</li>
				{/each}
			</ol>
			<a href="/analysis" class="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95">
				{tr('Ver el ejemplo completo', 'See the full example')}<ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" />
			</a>
		</div>

		<div class="flex min-h-[26rem] flex-col border-t bg-code lg:border-t-0 lg:border-l">
			<div class="flex items-center justify-between border-b py-1.5 pr-1.5 pl-4">
				<span class="text-xs font-medium text-code-muted">{tr('Paso', 'Step')} {cur + 1} {tr('de', 'of')} 4</span>
				<CopyButton text={STEPS[cur].code} label />
			</div>
			{#key cur}
				<div in:fly={{ x: 24, duration: 350 }} class="flex flex-1 flex-col">
					<pre class="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-code-foreground"><code>{@html highlightR(STEPS[cur].code)}</code></pre>
					{#if cur === 2}
						<pre class="mx-4 mb-4 overflow-x-auto rounded-xl border bg-background/70 p-3 font-mono text-[11.5px] leading-relaxed text-code-muted">{table}</pre>
					{:else if cur === 3}
						<div class="flex flex-1 items-center justify-center p-4 pt-0">
							<img src="/img/map_fertiliser.png" alt={tr(`Mapa del uso de fertilizantes por departamento, ENA ${year}`, `Map of fertiliser use by department, ENA ${year}`)} class="max-h-80 w-auto rounded-xl bg-white p-2" />
						</div>
					{/if}
				</div>
			{/key}
		</div>
	</div>
</div>

<style>
	.prog {
		width: 0;
		animation: grow var(--dur) linear forwards;
	}
	.prog.paused {
		animation-play-state: paused;
	}
	@keyframes grow {
		to {
			width: 100%;
		}
	}
</style>
