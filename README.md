# Portfólio de Maicon Douglas

Site pessoal com os meus projetos: o problema, o que eu fiz e onde conferir.
No ar em https://portifolio-azure-ten-57.vercel.app/ (português) e `/en/` (inglês).

## Tecnologias

- HTML, CSS e JavaScript puro, sem framework.
- Vite para o build.
- GSAP para as animações e Three.js para o núcleo 3D.
- Vercel para publicar.

## Como rodar

Precisa de Node 22.

```
npm install
npm run dev       # http://localhost:5173 (inglês em /en/)
npm run build     # gera dist/
npm run preview   # serve o dist/ para conferir
```

A Vercel publica a partir da `main`.

## Como funciona a versão em inglês

Todo o texto fica no `index.html`, em português. No build, `src/i18n/build.js`
troca cada texto pela tradução de `src/i18n/en.js` e gera `dist/en/index.html`.
A chave de cada tradução é o próprio texto em português.

Se um texto não tiver tradução, o build falha. Prefiro um build quebrado a uma
página publicada com as duas línguas misturadas.

## Decisões de desempenho

- **O 3D não atrasa o texto.** O Three.js só é baixado depois da primeira
  pintura, quando o navegador está ocioso. No celular, só depois do primeiro
  toque, tecla ou rolagem.
- **O 3D tem plano B.** Sem WebGL, com movimento reduzido ou se o contexto
  cair, a página mostra um SVG que já está no HTML.
- **A qualidade se ajusta.** Se a média de 60 quadros passar de 20 ms, a cena cai
  um degrau de qualidade. Fora da tela, nada é desenhado.
- **Mídia leve.** Imagens em AVIF e WebP com `srcset`, carregadas só perto da
  tela. Os vídeos têm pôster e só baixam quando a pessoa aperta play.
- **Animações só com `transform` e `opacity`**, que não forçam o navegador a
  recalcular o layout.
- **Fontes servidas pelo próprio site**, sem depender de outro domínio.

No build de hoje, o JavaScript que carrega primeiro tem 66 KB com gzip. O
Three.js, que vem depois, tem 143 KB.

## Decisões de acessibilidade

- **Todo o conteúdo funciona sem animação.** Com "Reduzir animações" ligado no
  sistema, ou com JavaScript lento, nada fica escondido.
- **Dá para navegar só com o teclado.** Há um link "Pular para o conteúdo", e
  os detalhes de cada projeto abrem em `<dialog>`, que prende o foco e fecha
  com Esc.
- **Leitores de tela.** Os diagramas têm `aria-label` com a descrição completa.
  Os links "Código" levam texto escondido com o nome do projeto, e o filtro
  usa `aria-pressed` e avisa o resultado.

## Onde fica cada coisa

| Pasta | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo, em português |
| `src/i18n/` | A tradução que gera a página `/en/` |
| `src/styles/` | CSS; cores, fontes e espaços em `tokens.css` |
| `src/ui/` | Menu, painéis dos projetos, filtro, vídeos, copiar e-mail e terminal (Ctrl+K) |
| `src/motion/` | Animações com GSAP |
| `src/three/` | Núcleo 3D |
| `public/` | Imagens, vídeos, ícones e currículo |
