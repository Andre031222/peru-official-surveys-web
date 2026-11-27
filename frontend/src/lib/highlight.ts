// A small R highlighter for the code on the site: comments, strings,
// numbers, faperu functions and other calls. Returns safe HTML.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN = /(#[^\n]*)|("(?:\\.|[^"\\])*")|\b(fa_[a-z_]+|fpa_[a-z_]+)(?=\()|\b([A-Za-z_.][\w.]*)(?=\()|\b(\d+(?:\.\d+)?)\b|(<-|::|~)/g;

export function highlightR(code: string): string {
	let out = '';
	let last = 0;
	for (const m of code.matchAll(TOKEN)) {
		out += esc(code.slice(last, m.index));
		const [t, comment, str, ours, call, num, op] = m;
		const cls = comment ? 'tok-c' : str ? 'tok-s' : ours ? 'tok-f' : call ? 'tok-k' : num ? 'tok-n' : op ? 'tok-o' : '';
		out += `<span class="${cls}">${esc(t)}</span>`;
		last = (m.index ?? 0) + t.length;
	}
	return out + esc(code.slice(last));
}
