// use:reveal fades an element in the first time it is on screen. What is
// already visible when the page opens is shown on the next frame, without
// waiting for the observer, so a page never stays blank.
export function reveal(node: HTMLElement, delay = 0) {
	node.classList.add('reveal');
	node.style.transitionDelay = `${delay}ms`;
	const show = () => node.classList.add('shown');

	const r = node.getBoundingClientRect();
	if (r.top < innerHeight && r.bottom > 0) {
		// A frame is enough; the timer covers tabs where frames are paused.
		requestAnimationFrame(() => requestAnimationFrame(show));
		setTimeout(show, 120);
		return {};
	}
	const io = new IntersectionObserver((entries) => {
		if (entries.some((e) => e.isIntersecting)) {
			show();
			io.disconnect();
		}
	});
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
