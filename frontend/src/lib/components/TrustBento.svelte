<script lang="ts">
	import { Check, FileCheck, Gauge, MapPin, RotateCcw, Scale, ShieldCheck } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { spotlight } from '#lib/spotlight.ts';
	import CountUp from './CountUp.svelte';

	// Measured with the ENAHO 2024 employment module (1425 columns):
	// reading 8 columns against the whole file.
	const RACE = [
		{ id: 'cols', es: 'Solo 8 columnas', en: 'Only 8 columns', s: 0.69 },
		{ id: 'all', es: 'Archivo entero', en: 'Whole file', s: 11.55 }
	];
	const SPEED = 0.3; // the race runs at 0.3 of real time
	let t = $state(0);
	let running = $state(false);
	let raf = 0;

	function run() {
		cancelAnimationFrame(raf);
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) {
			t = RACE[1].s;
			return;
		}
		running = true;
		const t0 = performance.now();
		const step = (now: number) => {
			t = Math.min(RACE[1].s, ((now - t0) / 1000) / SPEED);
			if (t < RACE[1].s) raf = requestAnimationFrame(step);
			else running = false;
		};
		raf = requestAnimationFrame(step);
	}

	// Start once the section is on screen, and replay the race every few
	// seconds while it stays there (nothing runs when it is off screen).
	let seen = $state(false);
	let visible = $state(false);
	function inview(node: HTMLElement) {
		const io = new IntersectionObserver((e) => {
			visible = e.some((x) => x.isIntersecting);
			if (visible && !seen) {
				seen = true;
				run();
			}
		}, { threshold: 0.2 });
		io.observe(node);
		return { destroy: () => { io.disconnect(); cancelAnimationFrame(raf); } };
	}
	$effect(() => {
		if (!visible || running) return;
		const id = setTimeout(run, 5000);
		return () => clearTimeout(id);
	});

	const design = [
		{ k: tr('Factor', 'Weight'), v: 'FACTOR07' },
		{ k: tr('Estrato', 'Strata'), v: 'ESTRATO' },
		{ k: tr('Conglomerado', 'Cluster'), v: 'CONGLOME' }
	];
	const card = 'rounded-[1.5rem] border bg-card p-7 sm:p-8';
</script>

<div use:inview class="grid gap-4 md:grid-cols-6" class:still={!visible}>
	<!-- The race: reading what you need against reading everything. -->
	<div use:spotlight class="{card} md:col-span-4">
		<div class="flex items-start justify-between gap-4">
			<Gauge class="size-6 text-chart-2" />
			<button type="button" onclick={run} disabled={running} class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-50">
				<RotateCcw class="size-3.5 {running ? 'animate-spin [animation-direction:reverse]' : ''}" />{tr('Medir otra vez', 'Run again')}
			</button>
		</div>
		<h3 class="mt-4 text-2xl tracking-tight">{tr('Lee solo lo que usas.', 'Read only what you use.')}</h3>
		<p class="mt-2 max-w-md text-muted-foreground">{tr('El módulo de empleo de la ENAHO 2024 tiene 1425 columnas. Si pides 8, faperu lee esas 8.', 'The ENAHO 2024 employment module has 1425 columns. Ask for 8 and faperu reads those 8.')}</p>
		<div class="mt-7 space-y-4 text-sm">
			{#each RACE as r (r.id)}
				{@const done = t >= r.s}
				<div class="grid grid-cols-[6.5rem_1fr_4.5rem] items-center gap-3 sm:grid-cols-[8rem_1fr_4.5rem]">
					<span class="text-muted-foreground">{i18n.lang === 'es' ? r.es : r.en}</span>
					<div class="h-3 overflow-hidden rounded-full bg-muted">
						<div class="h-full rounded-full {r.id === 'cols' ? 'bg-primary' : 'bg-muted-foreground/50'}" style="width:{Math.min(100, (Math.min(t, r.s) / RACE[1].s) * 100)}%"></div>
					</div>
					<span class="flex items-center justify-end gap-1 font-semibold tabular-nums">
						{#if done && seen}<Check class="size-3.5 text-ok" strokeWidth={3} />{/if}{i18n.num(Math.min(t, r.s), 1)} s
					</span>
				</div>
			{/each}
		</div>
	</div>

	<!-- Same values in every format. -->
	<div use:spotlight class="{card} flex flex-col justify-between md:col-span-2">
		<FileCheck class="size-6 text-chart-1" />
		<div>
			<div class="mt-6 flex items-center gap-1.5 text-xs font-semibold">
				{#each ['Stata', 'SPSS', 'CSV'] as f, i (f)}
					{#if i}<span class="eq text-muted-foreground" class:on={seen} style="--d:{i * 300}ms">=</span>{/if}
					<span class="chip rounded-full border px-2.5 py-1" class:on={seen} style="--d:{i * 300}ms">{f}</span>
				{/each}
			</div>
			<p class="mt-4 text-6xl font-[family-name:var(--font-display)] font-bold tracking-tight"><CountUp value={757} /></p>
			<p class="mt-1 text-muted-foreground">{tr('archivos comparados: dan los mismos valores en los tres formatos.', 'files compared: the same values in all three formats.')}</p>
		</div>
	</div>

	<!-- Four downloads at a time, each checked. -->
	<div use:spotlight class="{card} md:col-span-2">
		<ShieldCheck class="size-6 text-chart-3" />
		<h3 class="mt-4 text-xl tracking-tight">{tr('Descarga segura.', 'Safe download.')}</h3>
		<p class="mt-2 text-muted-foreground">{tr('Baja cuatro archivos a la vez, retoma si se corta la conexión y comprueba cada uno con SHA-256.', 'Four files at a time, resumes if the connection drops and checks each one with SHA-256.')}</p>
		<div class="mt-5 space-y-2" aria-hidden="true">
			{#each [0, 1, 2, 3] as i (i)}
				<div class="flex items-center gap-2">
					<div class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div class="dl h-full rounded-full bg-chart-3" class:on={seen} style="--d:{i * 220}ms;--s:{1.2 + i * 0.35}s"></div></div>
					<span class="tick grid size-4 place-items-center rounded-full bg-ok text-background" class:on={seen} style="--d:{i * 220}ms;--s:{1.2 + i * 0.35}s"><Check class="size-2.5" strokeWidth={4} /></span>
				</div>
			{/each}
		</div>
	</div>

	<!-- The design, from INEI's technical sheets. -->
	<div use:spotlight class="{card} md:col-span-2">
		<Scale class="size-6 text-chart-4" />
		<h3 class="mt-4 text-xl tracking-tight">{tr('Diseño revisado.', 'Design checked.')}</h3>
		<p class="mt-2 text-muted-foreground">{tr('Factor, estrato y conglomerado sacados de las fichas técnicas del INEI.', "Weight, strata and cluster taken from INEI's technical sheets.")}</p>
		<dl class="mt-5 space-y-1.5 text-sm">
			{#each design as d, i (d.v)}
				<div class="row flex items-center justify-between rounded-lg bg-muted px-3 py-1.5" class:on={seen} style="--d:{300 + i * 250}ms">
					<dt class="text-muted-foreground">{d.k}</dt>
					<dd class="flex items-center gap-1.5 font-mono text-xs">{d.v}<Check class="size-3.5 text-ok" strokeWidth={3} /></dd>
				</div>
			{/each}
		</dl>
		<p class="mt-2 text-xs text-muted-foreground">{tr('Ejemplo: módulo Sumaria de la ENAHO.', 'Example: ENAHO Sumaria module.')}</p>
	</div>

	<!-- One district code for every year. -->
	<div use:spotlight class="{card} md:col-span-2">
		<MapPin class="size-6 text-chart-5" />
		<h3 class="mt-4 text-xl tracking-tight">{tr('Ubigeo armonizado.', 'Harmonised ubigeo.')}</h3>
		<p class="mt-2 text-muted-foreground">{tr('Los códigos de 2004 a 2025 llevados a los distritos del Censo 2017, para comparar años sin cruzar mal.', 'Codes from 2004 to 2025 moved to the 2017 Census districts, so years compare cleanly.')}</p>
		<p class="mt-5 text-5xl font-[family-name:var(--font-display)] font-bold tracking-tight"><CountUp value={1874} /></p>
		<p class="text-sm text-muted-foreground">{tr('distritos', 'districts')}</p>
	</div>
</div>

<style>
	.still :global(*) {
		animation-play-state: paused !important;
	}
	.chip,
	.eq,
	.row,
	.tick {
		opacity: 0.25;
		transition: opacity 0.4s var(--d, 0ms), transform 0.4s var(--d, 0ms), background-color 0.4s var(--d, 0ms);
	}
	.tick {
		opacity: 0;
		transform: scale(0.4);
	}
	.row {
		transform: translateX(-8px);
		opacity: 0;
	}
	.chip.on {
		opacity: 1;
		background: var(--faperu-soft);
		border-color: transparent;
	}
	.eq.on,
	.row.on,
	.tick.on {
		opacity: 1;
		transform: none;
	}
	.dl {
		width: 0;
	}
	.dl.on {
		animation: fill calc(var(--s) + 2.4s) cubic-bezier(0.4, 0, 0.2, 1) var(--d) infinite;
	}
	@keyframes fill {
		70%,
		100% {
			width: 100%;
		}
	}
	.tick.on {
		animation: tick calc(var(--s) + 2.4s) ease var(--d) infinite;
	}
	@keyframes tick {
		0%,
		45% {
			opacity: 0;
			transform: scale(0.4);
		}
		55%,
		100% {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.chip,
		.eq,
		.row,
		.tick {
			transition: none;
		}
		.dl.on {
			animation: none;
			width: 100%;
		}
	}
</style>
