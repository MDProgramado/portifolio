import { raw, same, text } from './en.js';

const untouched = new Set(same);
const ATTR = /(\s(?:alt|aria-label)=")([^"]+)(")/g;
const META = /(<meta (?:name="description"|property="og:(?:title|description)") content=")([^"]+)(")/;

// index.html em português → a mesma página em inglês. Um texto sem tradução
// derruba o build: melhor do que publicar uma página misturada.
export function toEnglish(source, siteUrl = '__SITE_URL__') {
  const missing = new Set();
  const used = new Set();

  let html = source;
  for (const pair of raw) {
    const [pt, en] = pair.map((part) => part.replaceAll('__SITE_URL__', siteUrl));
    if (!html.includes(pt)) missing.add(pt);
    html = html.replaceAll(pt, en);
  }

  const translate = (part) => {
    const key = part.replace(/\s+/g, ' ').trim();
    if (!/\p{L}/u.test(key) || untouched.has(key)) return part;
    if (!(key in text)) {
      missing.add(key);
      return part;
    }
    used.add(key);
    const [, before, after] = part.match(/^(\s*)[^]*?(\s*)$/);
    return before + text[key] + after;
  };
  const inside = (_, open, value, close) => open + translate(value) + close;

  // script, pre e comentários passam direto; do resto, atributos e textos
  html = html
    .split(/(<script[^]*?<\/script>|<pre[^]*?<\/pre>|<!--[^]*?-->)/)
    .map((chunk, i) => (i % 2 ? chunk : chunk.replace(/<[^>]*>|[^<]+/g, (part) => (
      part[0] === '<' ? part.replace(ATTR, inside).replace(META, inside) : translate(part)
    ))))
    .join('');

  if (missing.size) throw new Error(`Sem tradução em src/i18n/en.js:\n- ${[...missing].join('\n- ')}`);
  return { html, unused: Object.keys(text).filter((key) => !used.has(key)) };
}
