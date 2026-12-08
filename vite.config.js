import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import { toEnglish } from './src/i18n/build.js';

// Na Vercel, VERCEL_PROJECT_PRODUCTION_URL é o domínio de produção do projeto:
// canonical e og:image acompanham sozinhos se o projeto for renomeado.
const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'localhost:5173'}`;

const site = {
  name: 'site',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  },
  generateBundle() {
    const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
    emit('robots.txt', `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`);
    const links = [['pt-BR', '/'], ['en', '/en/']]
      .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${siteUrl}${path}"/>`)
      .join('');
    emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${siteUrl}/</loc>${links}</url>
  <url><loc>${siteUrl}/en/</loc>${links}</url>
</urlset>
`);
  },
};

// /en/ é o index.html traduzido por src/i18n: uma página só para manter.
const english = {
  name: 'english',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!/^\/en\/?(\?|$)/.test(req.url)) return next();
      try {
        const { html } = toEnglish(await readFile('index.html', 'utf8'));
        res.setHeader('Content-Type', 'text/html');
        res.end(await server.transformIndexHtml('/en/', html));
      } catch (error) {
        next(error);
      }
    });
  },
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const { html, unused } = toEnglish(bundle['index.html'].source, siteUrl);
      if (unused.length) this.warn(`Traduções que sobraram em src/i18n/en.js: ${unused.join(' | ')}`);
      this.emitFile({ type: 'asset', fileName: 'en/index.html', source: html });
    },
  },
};

export default defineConfig({
  plugins: [site, english],
  build: {
    target: 'es2022',
  },
});
