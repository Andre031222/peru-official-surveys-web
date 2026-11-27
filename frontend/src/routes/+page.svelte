<script lang="ts">
	import { SITE } from '#lib/site.ts';
	import HomeFaperu from '#lib/pages/HomeFaperu.svelte';
	import HomeAnalysis from '#lib/pages/HomeAnalysis.svelte';
</script>

{#if SITE === 'analysis'}<HomeAnalysis />{:else}<HomeFaperu />{/if}
