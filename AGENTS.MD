# Portfólio de Maicon Douglas

Site estático: HTML, CSS e JavaScript puro, com Vite, GSAP e Three.js. Sem React.

```
npm install
npm run dev       # http://localhost:5173 (inglês em /en/)
npm run build     # gera dist/
npm run preview   # confere o build
```

A Vercel publica a partir do `main`.

## Onde fica cada coisa

| Pasta | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo, em português |
| `src/i18n/` | A tradução que gera a página `/en/` no build |
| `src/styles/` | CSS; cores, fontes e espaços em `tokens.css` |
| `src/ui/` | Menu, painéis dos cases, filtro, vídeos, copiar e-mail e terminal (Ctrl+K) |
| `src/motion/` | Animações com GSAP. Leia o `README.md` de lá antes de mexer |
| `src/three/` | Núcleo 3D. Leia o `README.md` de lá antes de mexer |
| `public/` | Imagens, vídeos, ícones e currículo |

## Regras

1. **Nada inventado.** Todo número, cliente ou resultado vem de um repositório ou do Maicon. Se faltar dado, escreva `[PREENCHER: ...]` e avise.
2. **Texto mudou no `index.html`? Mude em `src/i18n/en.js` também.** Um texto sem tradução derruba o build de propósito.
3. **A página funciona sem animação.** Movimento reduzido, sem WebGL ou com JS lento, todo o conteúdo continua visível.
4. **Só `transform` e `opacity` em animação**, e tudo dentro de `gsap.matchMedia()`.
5. **O 3D nunca atrasa o texto.** O Three.js só baixa depois do primeiro paint e, no celular, no primeiro toque ou rolagem.

## Antes de concluir

- Veja no navegador em 360, 390, 768, 1024, 1440 e 1920 px, em português e inglês.
- Teste com teclado e com "Reduzir animações" ligado.
- Lighthouse no celular: desempenho de 85 ou mais, acessibilidade e boas práticas de 95 ou mais, SEO 100.
- JavaScript total abaixo de 250 KB com gzip.
- Commits pequenos, em português (`feat:`, `fix:`, `refactor:`, `chore:`).

## Skills

`gsap-*` para animação, `motion-design` para decisões de movimento e `threejs-*` para o núcleo. Não se aplicam aqui: `gsap-react`, `gsap-frameworks` e `threejs-react-three-fiber`.
