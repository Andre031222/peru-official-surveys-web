<!-- The real hex logos of the two packages (static/img). -->
<script lang="ts">
	let { class: cls = 'size-8', tone = 'faperu', alt = '' }: { class?: string; tone?: 'faperu' | 'analysis'; alt?: string } = $props();
	const src = $derived(tone === 'analysis' ? '/img/logo-analysis.png' : '/img/logo-faperu.png');
</script>

<img {src} {alt} class="{cls} object-contain" width="518" height="600" decoding="async" />
