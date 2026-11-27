<script lang="ts">
	import { SITE } from '#lib/site.ts';
	import GuideFaperu from '#lib/pages/GuideFaperu.svelte';
	import GuideAnalysis from '#lib/pages/GuideAnalysis.svelte';
</script>

{#if SITE === 'analysis'}<GuideAnalysis />{:else}<GuideFaperu />{/if}
