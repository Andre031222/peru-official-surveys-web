<script lang="ts">
	import { ArrowRight, BookOpen, Database, Download, FileCheck, MapPin, RefreshCw, Scale, Search } from '@lucide/svelte';
	import { DOCS, INSTALL, REPO } from '#lib/api.ts';
	import { tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import CopyLine from '#lib/components/CopyLine.svelte';
	import GitHubIcon from '#lib/components/GitHubIcon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import SectionTitle from '#lib/components/SectionTitle.svelte';
	import outCatalog from '#lib/data/out_catalog.txt?raw';
	import outSvymean from '#lib/data/out_svymean.txt?raw';

	const steps = $derived([
		{
			icon: Search,
			title: tr('1. Encuentra', '1. Find'),
			text: tr('Qué fuentes, años y módulos hay, sin descargar nada.', 'Which sources, years and modules there are, without downloading anything.'),
			code: 'library(faperu)\nfa_catalog("enaho", 2024)',
			output: outCatalog
		},
		{
			icon: Download,
			title: tr('2. Lee solo lo que usas', '2. Read only what you use'),
			text: tr('Baja el módulo una vez, lo guarda en caché y lee las columnas que pides.', 'Downloads the module once, caches it and reads the columns you ask for.'),
			code: 'fa_variables("enaho", 2024, "34")   # names and labels\ns <- fa_read("enaho", 2024, "34", file = "Sumaria-2024\\\\.",\n             cols = c("conglome", "vivienda", "hogar", "ubigeo", "pobreza", "factor07"))'
		},
		{
			icon: Scale,
			title: tr('3. Pondera bien', '3. Weight it right'),
			text: tr('El diseño muestral de cada encuesta, verificado, listo para el paquete survey.', 'The survey design of each survey, verified, ready for the survey package.'),
			code: 'd <- fa_design(s, "enaho")\nsurvey::svymean(~I(pobreza < 3), d)'
		}
	]);

	const fns = $derived([
		{ f: 'fa_surveys()', d: tr('Las 10 fuentes', 'The 10 sources'), i: Database },
		{ f: 'fa_years()', d: tr('Años publicados', 'Published years'), i: Database },
		{ f: 'fa_catalog()', d: tr('Módulos, formatos y SHA-256', 'Modules, formats and SHA-256'), i: Search },
		{ f: 'fa_download()', d: tr('Baja a la caché o la reutiliza', 'Downloads to the cache or reuses it'), i: Download },
		{ f: 'fa_read()', d: tr('Lee Stata, SPSS, CSV o DBF', 'Reads Stata, SPSS, CSV or DBF'), i: FileCheck },
		{ f: 'fa_variables()', d: tr('Nombres y etiquetas', 'Names and labels'), i: FileCheck },
		{ f: 'fa_design()', d: tr('Diseño muestral para survey', 'Survey design for survey'), i: Scale },
		{ f: 'fa_ubigeo()', d: tr('Ubigeo al marco 2017', 'Ubigeo to the 2017 frame'), i: MapPin },
		{ f: 'fa_districts()', d: tr('Distritos de un año', 'Districts of a year'), i: MapPin },
		{ f: 'fa_redatam()', d: tr('Censo 2017 en REDATAM', '2017 Census in REDATAM'), i: Database },
		{ f: 'fa_check_updates()', d: tr('Años nuevos en la fuente', 'New years at the source'), i: RefreshCw },
		{ f: 'fa_cache()', d: tr('Carpeta de caché', 'Cache folder'), i: Database }
	]);
</script>

<svelte:head><title>faperu · {tr('acceso a las encuestas oficiales', 'access to official surveys')}</title></svelte:head>

<section>
	<div class="mx-auto max-w-4xl px-4 pt-16 text-center sm:pt-20">
		<div use:reveal><Logo class="mx-auto h-56 w-auto animate-float drop-shadow-[0_24px_30px_rgba(20,85,143,0.28)] sm:h-64" alt="faperu" /></div>
		<p use:reveal={60} class="mt-10 text-sm font-semibold tracking-wide text-faperu">{tr('Trae los datos', 'Brings the data')} · v0.3.0 · MIT</p>
		<h1 use:reveal={100} class="mt-3 text-5xl font-semibold tracking-tight sm:text-7xl">faperu</h1>
		<p use:reveal={140} class="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
			{tr('Una sola forma de pedir las diez encuestas y censos oficiales del Perú: bajar, verificar, leer y ponderar.', "One way to ask for Peru's ten official surveys and censuses: download, verify, read and weight.")}
		</p>
		<div use:reveal={180} class="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
			<a href={DOCS} class="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground hover:opacity-90"><BookOpen class="size-4" />{tr('Documentación', 'Documentation')}</a>
			<a href={REPO} class="group inline-flex items-center gap-1.5 text-[15px] font-medium text-faperu underline-offset-4 hover:underline"><GitHubIcon />GitHub</a>
		</div>
		<div use:reveal={220} class="mx-auto mt-8 max-w-xl text-left"><CopyLine text={INSTALL} /></div>
	</div>
	<div use:reveal class="mx-auto mt-16 max-w-4xl px-4">
		<CodeBlock
			title={tr('faperu · 3 líneas', 'faperu · 3 lines')}
			code={'library(faperu)\ns <- fa_read("enaho", 2024, "34", file = "Sumaria-2024\\\\.")\nsurvey::svymean(~I(pobreza < 3), fa_design(s, "enaho"))'}
			output={outSvymean}
		/>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
	<SectionTitle
		label={tr('Cómo se usa', 'How it works')}
		title={tr('Tres pasos para cualquier encuesta', 'Three steps for any survey')}
		mark={tr('cualquier encuesta', 'any survey')}
	/>
	<div class="space-y-14">
		{#each steps as s, i (s.title)}
			<div use:reveal class="grid items-start gap-8 lg:grid-cols-[1fr_1.5fr]">
				<div class="lg:pt-6">
					<span class="grid size-11 place-items-center rounded-xl bg-faperu-soft text-faperu"><s.icon class="size-5" /></span>
					<h3 class="mt-4 text-2xl font-semibold tracking-tight">{s.title}</h3>
					<p class="mt-2 text-muted-foreground">{s.text}</p>
				</div>
				<CodeBlock code={s.code} output={s.output ?? ''} title={tr(`paso ${i + 1}`, `step ${i + 1}`)} />
			</div>
		{/each}
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-28">
	<SectionTitle label={tr('Doce funciones', 'Twelve functions')} title={tr('Todo con el prefijo fa_', 'Everything starts with fa_')} mark="fa_" />
	<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		{#each fns as f, i (f.f)}
			<div use:reveal={(i % 3) * 60} class="flex items-start gap-3 rounded-2xl bg-muted p-4">
				<f.i class="mt-0.5 size-4 shrink-0 text-faperu" />
				<div>
					<code class="font-mono text-sm font-semibold">{f.f}</code>
					<p class="text-sm text-muted-foreground">{f.d}</p>
				</div>
			</div>
		{/each}
	</div>
	<div use:reveal class="mt-10 flex justify-center">
		<a href="/explore" class="inline-flex h-11 items-center gap-2 rounded-lg border px-5 text-sm font-medium hover:bg-muted">{tr('Probar el explorador de módulos', 'Try the module explorer')} <ArrowRight class="size-4" /></a>
	</div>
</section>
