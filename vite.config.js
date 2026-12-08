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
    },
  ],
  build: {
    // bundle novo fica em /build para não misturar com o kit antigo em /assets,
    // que sai do projeto na Fase 1
    assetsDir: 'build',
    target: 'es2022',
  },
});
