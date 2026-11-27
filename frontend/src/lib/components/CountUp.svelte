<script lang="ts">
	import { i18n } from '#lib/i18n.svelte.ts';

	// Counts from 0 to `value` the first time it is seen.
	let { value, digits = 0, suffix = '' }: { value: number; digits?: number; suffix?: string } = $props();
	let shown = $state(0);
	let el: HTMLSpanElement;

	$effect(() => {
		const target = value;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			shown = target;
			return;
		}
		let raf = 0;
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			io.disconnect();
			const t0 = performance.now();
			const step = (t: number) => {
				const k = Math.min(1, (t - t0) / 1100);
				shown = target * (1 - Math.pow(1 - k, 3));
				if (k < 1) raf = requestAnimationFrame(step);
			};
			raf = requestAnimationFrame(step);
		});
		io.observe(el);
		return () => {
			io.disconnect();
			cancelAnimationFrame(raf);
		};
	});
</script>

<span bind:this={el} class="tabular-nums">{i18n.num(shown, digits)}{suffix}</span>
