// Spanish first, English one click away. Texts are written in place as
// tr('español', 'English'), so each page keeps its own words together.

type Lang = 'es' | 'en';

function initial(): Lang {
	try {
		const saved = localStorage.getItem('faperu-lang');
		if (saved === 'es' || saved === 'en') return saved;
	} catch {
		/* storage blocked */
	}
	// The audience is mostly in Peru: Spanish unless the browser asks otherwise.
	return navigator.language && !navigator.language.startsWith('es') ? 'en' : 'es';
}

class I18n {
	lang = $state<Lang>(initial());

	tr = (es: string, en: string) => (this.lang === 'es' ? es : en);

	/** A number written the local way: 3 092 and 27,6 in Spanish. */
	num = (n: number, digits = 0) =>
		n.toLocaleString(this.lang === 'es' ? 'es-PE' : 'en-US', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});

	toggle = () => {
		this.lang = this.lang === 'es' ? 'en' : 'es';
		document.documentElement.lang = this.lang;
		try {
			localStorage.setItem('faperu-lang', this.lang);
		} catch {
			/* not saved, still switched */
		}
	};
}

export const i18n = new I18n();
export const tr = i18n.tr;
