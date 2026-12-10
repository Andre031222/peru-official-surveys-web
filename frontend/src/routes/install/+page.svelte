<script lang="ts">
	import { Check, CircleHelp, Monitor, Package, Rocket, ShieldCheck } from '@lucide/svelte';
	import { i18n, tr } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { VERSION } from '#lib/reference.ts';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import RStudioDemo from '#lib/components/RStudioDemo.svelte';

	// Every way to install faperu, from the one-line official route to the
	// development version, then how to check it and fix the usual problems.
	const official = `install.packages("faperu", repos = c(
  "https://faperu.ftorres.org/r",
  "https://cloud.r-project.org"
))
library(faperu)`;
	const universe = `install.packages("faperu", repos = c(
  "https://andre031222.r-universe.dev",
  "https://cloud.r-project.org"
))`;
	const github = `install.packages("remotes")
remotes::install_github("Andre031222/peru-official-surveys-r")`;
	const check = `library(faperu)
packageVersion("faperu")   # ${VERSION}
fa_surveys()               # the ten sources`;
	const extras = `install.packages(c("sf", "ggplot2"))   # maps: fa_map(), fa_geometry()
install.packages("data.table")         # faster CSV reading
install.packages("redatamx")           # 2017 Census: fa_redatam()`;

	const steps = $derived([
		tr('En RStudio abre Tools → Global Options… → Packages.', 'In RStudio open Tools → Global Options… → Packages.'),
		tr('En Secondary repositories pulsa Add…', 'Under Secondary repositories press Add…'),
		tr('Nombre: faperu. URL: https://faperu.ftorres.org/r. Acepta con OK y luego Apply.', 'Name: faperu. URL: https://faperu.ftorres.org/r. Press OK, then Apply.'),
		tr('En el panel Packages pulsa Install, escribe faperu y pulsa Install.', 'In the Packages pane press Install, type faperu and press Install.')
	]);

	const problems = $derived([
		{ q: tr("package 'faperu' is not available", "package 'faperu' is not available"), a: tr('Revisa que la dirección sea exactamente https://faperu.ftorres.org/r y que tu R sea 4.1 o más nuevo (R.version.string).', 'Check that the address is exactly https://faperu.ftorres.org/r and that your R is 4.1 or newer (R.version.string).') },
		{ q: tr('Error al instalar curl o haven en Linux', 'curl or haven fail to install on Linux'), a: tr('Instala las bibliotecas del sistema: sudo apt install libcurl4-openssl-dev libssl-dev (Debian, Ubuntu).', 'Install the system libraries: sudo apt install libcurl4-openssl-dev libssl-dev (Debian, Ubuntu).') },
		{ q: tr('La descarga se corta o el portal del INEI tarda', 'The download stops or the INEI portal is slow'), a: tr('Vuelve a ejecutar la misma línea: faperu continúa donde quedó y no repite lo que ya bajó.', 'Run the same line again: faperu resumes where it stopped and does not repeat what it already has.') },
		{ q: tr('En Mac, R se cierra al descargar (segmentation fault)', 'On a Mac, R crashes when downloading (segmentation fault)'), a: tr('Algunos paquetes que faperu usa (curl, cli, vctrs) se instalaron para otra versión de R. Reinstálalos desde el código fuente: install.packages(c("curl", "cli", "vctrs"), type = "source"). Pasa sobre todo con el R de Homebrew.', 'Some packages faperu uses (curl, cli, vctrs) were built for another R version. Reinstall them from source: install.packages(c("curl", "cli", "vctrs"), type = "source"). It happens mostly with the Homebrew R.') },
		{ q: tr('Rscript devuelve listas vacías (Mac o servidor)', 'Rscript returns empty lists (Mac or server)'), a: tr('Pasaba con faperu 0.4.3 cuando la terminal no tiene idioma (LANG). Actualiza a 0.4.4 o más nuevo; si no puedes, ejecuta export LANG=es_PE.UTF-8 antes de Rscript.', 'It happened with faperu 0.4.3 when the terminal has no language set (LANG). Update to 0.4.4 or newer; if you cannot, run export LANG=en_US.UTF-8 before Rscript.') },
		{ q: tr('No sé qué módulo usar', 'I do not know which module to use'), a: tr('Búscalo en Explorar datos: escribe un tema y copia el código que te da.', 'Search it in Explore data: type a topic and copy the code it gives you.') }
	]);
</script>

<svelte:head><title>{tr('Instalar', 'Install')} · faperu</title></svelte:head>

<section class="mx-auto max-w-5xl px-4 pt-3 pb-20 sm:pt-4">
	<div use:reveal class="max-w-3xl">
		<p class="eyebrow">{tr('Instalar', 'Install')} · faperu {VERSION}</p>
		<h1 class="mt-3 text-5xl tracking-tight text-balance sm:text-6xl">{tr('Listo en un minuto', 'Ready in a minute')}</h1>
		<p class="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
			{tr(
				'Solo necesitas R 4.1 o más nuevo; RStudio es opcional pero cómodo. No hace falta GitHub ni herramientas de desarrollo.',
				'All you need is R 4.1 or newer; RStudio is optional but handy. No GitHub or developer tools needed.'
			)}
		</p>
	</div>

	<!-- 1. The official route, shown in RStudio -->
	<div class="mt-12">
		<p class="inline-flex items-center gap-2 rounded-full bg-faperu-soft px-3 py-1 text-xs font-semibold text-faperu"><ShieldCheck class="size-3.5" />{tr('Recomendado', 'Recommended')}</p>
		<h2 class="mt-3 text-2xl tracking-tight sm:text-3xl">{tr('1. Desde el repositorio oficial, en cuatro pasos', '1. From the official repository, in four steps')}</h2>
		<p class="mt-2 max-w-2xl text-muted-foreground">
			{tr(
				'Funciona igual en Windows, Mac y Linux. La segunda dirección del código es CRAN, de donde salen los paquetes que faperu necesita (survey, haven…).',
				'Works the same on Windows, Mac and Linux. The second address in the code is CRAN, where the packages faperu needs come from (survey, haven…).'
			)}
		</p>
		<div class="mt-8"><RStudioDemo /></div>
		<details class="mt-6 rounded-2xl border bg-card p-4">
			<summary class="cursor-pointer text-sm font-semibold">{tr('Ver el código completo', 'See the full code')}</summary>
			<div class="mt-3"><CodeBlock title={tr('consola de R', 'R console')} code={official} /></div>
		</details>
	</div>

	<!-- 2. RStudio menus -->
	<div use:reveal class="mt-14 grid items-start gap-6 lg:grid-cols-[1fr_1.15fr]">
		<div>
			<p class="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"><Monitor class="size-3.5" />RStudio</p>
			<h2 class="mt-3 text-2xl font-semibold tracking-tight">{tr('2. Desde los menús de RStudio', '2. From the RStudio menus')}</h2>
			<p class="mt-2 text-muted-foreground">
				{tr(
					'Lo configuras una vez y desde entonces faperu aparece como cualquier paquete; install.packages("faperu") y update.packages() funcionan solos.',
					'Set it up once and faperu shows up like any other package; install.packages("faperu") and update.packages() just work.'
				)}
			</p>
		</div>
		<ol class="space-y-3">
			{#each steps as s, i (i)}
				<li class="flex gap-3 rounded-2xl border bg-card p-4">
					<span class="grid size-7 shrink-0 place-items-center rounded-full bg-faperu text-sm font-semibold text-white">{i + 1}</span>
					<span class="text-[15px] leading-relaxed">{s}</span>
				</li>
			{/each}
		</ol>
	</div>

	<!-- 3. Other routes -->
	<div use:reveal class="mt-14">
		<h2 class="text-2xl font-semibold tracking-tight">{tr('3. Otras vías', '3. Other routes')}</h2>
		<div class="mt-5 space-y-4">
			<div class="grid items-start gap-4 rounded-2xl border bg-card p-5 lg:grid-cols-[1fr_1.6fr]">
				<div><p class="flex items-center gap-2 font-semibold"><Package class="size-4 text-faperu" />r-universe</p>
				<p class="mt-2 text-sm text-muted-foreground">{tr('Versiones ya compiladas para Windows y macOS: la instalación es más rápida.', 'Pre-built versions for Windows and macOS: faster to install.')}</p></div>
				<div><CodeBlock title="r-universe" code={universe} /></div>
			</div>
			<div class="grid items-start gap-4 rounded-2xl border bg-card p-5 lg:grid-cols-[1fr_1.6fr]">
				<div><p class="flex items-center gap-2 font-semibold"><Rocket class="size-4 text-faperu" />GitHub</p>
				<p class="mt-2 text-sm text-muted-foreground">{tr('La versión en desarrollo, con lo último antes de publicarse.', 'The development version, with the latest changes before release.')}</p></div>
				<div><CodeBlock title="GitHub" code={github} /></div>
			</div>
			<div class="grid items-start gap-4 rounded-2xl border bg-card p-5 lg:grid-cols-[1fr_1.6fr]">
				<div><p class="flex items-center gap-2 font-semibold"><Check class="size-4 text-faperu" />CRAN</p>
				<p class="mt-2 text-sm text-muted-foreground">{tr('En revisión en CRAN. Cuando lo acepten bastará con install.packages("faperu").', 'Under review at CRAN. Once accepted, install.packages("faperu") will be enough.')}</p></div>
				<div><CodeBlock title={tr('pronto', 'soon')} code={'install.packages("faperu")'} /></div>
			</div>
		</div>
	</div>

	<!-- Check and extras -->
	<div use:reveal class="mt-14 grid gap-10">
		<div>
			<h2 class="text-2xl font-semibold tracking-tight">{tr('Comprueba que funciona', 'Check that it works')}</h2>
			<p class="mt-2 mb-4 text-muted-foreground">{tr('Si ves la lista de las diez fuentes, ya está.', 'If you see the list of the ten sources, you are done.')}</p>
			<CodeBlock title={tr('prueba', 'check')} code={check} />
		</div>
		<div>
			<h2 class="text-2xl font-semibold tracking-tight">{tr('Opcional, según lo que hagas', 'Optional, depending on what you do')}</h2>
			<p class="mt-2 mb-4 text-muted-foreground">{tr('faperu no los necesita para bajar, leer y estimar; solo para mapas, CSV muy grandes o el Censo 2017.', 'faperu does not need them to download, read and estimate; only for maps, very large CSV files or the 2017 Census.')}</p>
			<CodeBlock title={tr('paquetes opcionales', 'optional packages')} code={extras} />
		</div>
	</div>

	<!-- Problems -->
	<div use:reveal class="mt-14">
		<h2 class="flex items-center gap-2 text-2xl font-semibold tracking-tight"><CircleHelp class="size-6 text-faperu" />{tr('Si algo sale mal', 'If something goes wrong')}</h2>
		<div class="mt-5 divide-y rounded-2xl border bg-card">
			{#each problems as p (p.q)}
				<div class="grid gap-1 p-5 sm:grid-cols-[18rem_1fr] sm:gap-6">
					<p class="font-mono text-sm font-semibold">{p.q}</p>
					<p class="text-[15px] text-muted-foreground">{p.a}</p>
				</div>
			{/each}
		</div>
		<p class="mt-6 text-sm text-muted-foreground">
			{tr('Las descargas se guardan en una carpeta de caché (fa_cache()), así que cada archivo se baja una sola vez.', 'Downloads go to a cache folder (fa_cache()), so each file is downloaded only once.')}
			<a href="/guide" class="font-medium text-faperu hover:underline">{i18n.lang === 'es' ? 'Siguiente paso: la guía' : 'Next step: the guide'}</a>
		</p>
	</div>
</section>
