<script lang="ts">
	import svg from '#lib/assets/contours.svg?raw';

	// Contour lines of the southern Andes, every 300 m (scripts/site_contours.R),
	// faint behind the top of every page. They drift very slowly.
</script>

<div aria-hidden="true" class="contours pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] overflow-hidden text-foreground">
	<div class="drift absolute -top-24 left-1/2 w-[110rem] max-w-none -translate-x-1/2 opacity-[0.09] dark:opacity-[0.22]">{@html svg}</div>
</div>

<style>
	.contours {
		mask-image: linear-gradient(to bottom, black 35%, transparent);
	}
	.drift {
		animation: drift 60s ease-in-out infinite alternate;
	}
	.drift :global(svg) {
		width: 100%;
		height: auto;
	}
	@keyframes drift {
		to {
			transform: translate(-48%, 18px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drift {
			animation: none;
		}
	}
</style>
