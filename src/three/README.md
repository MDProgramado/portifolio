# Núcleo 3D

Um canvas fixo, uma cena. O GSAP anima o objeto `core` em [state.js](state.js); o loop só lê.

| Arquivo | Papel |
| --- | --- |
| `state.js` | Estado e classes `gl` / `gl-ready`. Sem three: entra no JS inicial |
| `index.js` | Renderer, câmera, loop, montagem e `dispose` |
| `slots.js` | Onde o núcleo fica: hero, capítulos, canto, contato |
| `layers.js`, `ports.js`, `packets.js` | Camadas, portas e pacotes |
| `labels.js` | Rótulos em HTML, decorativos |
| `quality.js`, `bloom.js` | Nível inicial e degraus de qualidade |

- **Carregamento.** `motion/core.js` importa o módulo depois do primeiro paint, quando o navegador está ocioso.
- **Plano B.** Sem WebGL, com movimento reduzido ou se o contexto se perder, a página mostra o SVG do `index.html`. Ele é o poster: pesa menos que uma imagem e já está no HTML.
- **Desktop.** O canvas fica atrás do conteúdo. No canto, durante os cases, passa para a frente e fica transparente.
- **Celular.** O canvas fica na frente e só aparece em vagas sem texto.
- **Qualidade.** DPR até 2 (1,5 no celular), 400 pacotes (120), bloom só em GPU boa. Se a média passar de 20 ms por quadro, cai um degrau. Fora de cena, nada é desenhado.
