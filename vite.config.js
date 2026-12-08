import { defineConfig } from 'vite';

// Na Vercel, VERCEL_PROJECT_PRODUCTION_URL é o domínio de produção do projeto:
// canonical e og:image acompanham sozinhos se o projeto for renomeado.
const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'localhost:5173'}`;

export default defineConfig({
  plugins: [
    {
      name: 'site-url',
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
        emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc></url>
</urlset>
`);
      },
    },
  ],
  build: {
    target: 'es2022',
  },
});
