<script lang="ts">
	import { i18n } from '#lib/i18n.svelte.ts';

	let { code, label = 'R' }: { code: string; label?: string } = $props();
	let done = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			done = true;
			setTimeout(() => (done = false), 1600);
		} catch {
			/* clipboard blocked: the text is still selectable */
		}
	}
</script>

<div class="code">
	<div class="bar">
		<span>{label}</span>
		<button type="button" onclick={copy} aria-live="polite">{done ? i18n.t('copied') : i18n.t('copy')}</button>
	</div>
	<pre><code>{code}</code></pre>
</div>

<style>
	.code {
		background: var(--code-bg);
		color: var(--code-ink);
		border-radius: var(--radius);
		overflow: hidden;
	}
	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.4em 0.9em;
		font: 600 0.75rem var(--sans);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #b9b2a9;
		border-bottom: 1px solid #2e2b28;
	}
	button {
		font: 600 0.75rem var(--sans);
		color: #f3efe9;
		background: transparent;
		border: 1px solid #4a4642;
		border-radius: 999px;
		padding: 0.25em 0.8em;
		cursor: pointer;
	}
	pre {
		margin: 0;
		padding: 1em 1.1em;
		overflow-x: auto;
		line-height: 1.55;
	}
</style>
