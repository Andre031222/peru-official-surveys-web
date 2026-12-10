<script lang="ts">
	import CopyButton from './CopyButton.svelte';

	let { text, class: cls = '' }: { text: string; class?: string } = $props();
</script>

<div class="flex items-center gap-2 rounded-full border bg-card py-1 pr-1 pl-4 font-mono text-[13px] {cls}">
	<span class="text-muted-foreground select-none">&gt;</span>
	<code class="min-w-0 flex-1 truncate">{text}</code>
	<CopyButton {text} />
</div>
