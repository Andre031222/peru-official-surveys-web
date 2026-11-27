<!--
	Stand-in mark until the real hex logos are ready: a hexagon with three
	rows of dots, like people counted by a survey. Swap the SVG for the
	final logo without touching the pages.
-->
<script lang="ts">
	let { class: cls = 'size-8', tone = 'faperu' }: { class?: string; tone?: 'faperu' | 'analysis' } = $props();
</script>

<svg class={cls} viewBox="0 0 32 32" aria-hidden="true">
	<path d="M16 1.5 29 9v14l-13 7.5L3 23V9z" class={tone === 'analysis' ? 'fill-analysis' : 'fill-faperu'} />
	<g class="fill-white">
		<circle cx="11" cy="11.5" r="1.7" /><circle cx="16" cy="11.5" r="1.7" /><circle cx="21" cy="11.5" r="1.7" />
		<circle cx="11" cy="16.5" r="1.7" /><circle cx="16" cy="16.5" r="1.7" />
		<circle cx="13.5" cy="21.5" r="1.7" /><circle cx="18.5" cy="21.5" r="1.7" opacity=".55" />
	</g>
</svg>
