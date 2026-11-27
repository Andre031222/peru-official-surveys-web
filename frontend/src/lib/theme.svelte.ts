// Light or dark. The new theme opens as a circle from the button that was
// clicked (View Transitions API); browsers without it just switch.

type Theme = 'light' | 'dark';

function initial(): Theme {
	try {
		const saved = localStorage.getItem('faperu-theme');
		if (saved === 'light' || saved === 'dark') return saved;
	} catch {
		/* storage blocked */
	}
	return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function apply(t: Theme) {
	document.documentElement.classList.toggle('dark', t === 'dark');
}

class ThemeState {
	current = $state<Theme>(initial());

	constructor() {
		apply(this.current);
	}

	toggle = (event?: MouseEvent) => {
		const next: Theme = this.current === 'dark' ? 'light' : 'dark';
		const swap = () => {
			this.current = next;
			apply(next);
			try {
				localStorage.setItem('faperu-theme', next);
			} catch {
				/* not saved, still switched */
			}
		};
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!document.startViewTransition || reduce) return swap();

		const x = event?.clientX ?? innerWidth - 40;
		const y = event?.clientY ?? 30;
		const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
		document.startViewTransition(swap).ready.then(() => {
			document.documentElement.animate(
				{ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
				{ duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
			);
		});
	};
}

export const theme = new ThemeState();
