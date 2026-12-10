// One way to copy across the site: the text goes to the clipboard and a
// notice at the bottom says what to do next, so nobody wonders whether it
// worked.

class Clip {
	last = $state<string | null>(null);
	note = $state('');
	ok = $state(true);
	#timer: ReturnType<typeof setTimeout> | undefined;

	copy = async (text: string, note = '') => {
		try {
			await navigator.clipboard.writeText(text);
			this.ok = true;
		} catch {
			this.ok = false;
		}
		this.last = text;
		this.note = note;
		clearTimeout(this.#timer);
		this.#timer = setTimeout(() => (this.last = null), 2600);
		return this.ok;
	};

	/** True for a moment after `text` was copied. */
	is = (text: string) => this.last === text && this.ok;
}

export const clip = new Clip();
