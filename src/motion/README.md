# Movimento

Personalidade: **Premium + Corporate**. Precisa e calma, sem quique (0% de overshoot).
Os valores vivem em [tokens.js](tokens.js).

| Uso | Duração | Curva |
| --- | --- | --- |
| Hover, foco, saída de painel | 160–250 ms | `power2.in` na saída, CSS `cubic-bezier(0.2, 0, 0, 1)` no hover |
| Blocos que entram (`DUR.base`) | 500 ms | `power3.out` |
| Títulos e núcleo (`DUR.slow`) | 900 ms | `expo.out` |
| Rolagem até uma âncora | 600–1200 ms, conforme a distância | `power2.inOut` |
| Preso ao scroll (pin, molduras, linha do tempo) | `scrub` 0,6–1 | conforme o trecho |
| Faixa de tecnologias | 42 s por volta | linear (é um loop) |

Intervalo entre itens: 40 ms (menu, nós), 60 ms (blocos), 80 ms (linhas de título).
As letras de "Vamos conversar?" usam 25 ms, para o conjunto não passar de 400 ms.

## Quem faz o quê

| Arquivo | Papel |
| --- | --- |
| `index.js` | Registra os plugins e monta tudo dentro de `gsap.matchMedia()` |
| `preference.js` | Dono da classe `anim` no `<html>` e do botão "Reduzir animações" |
| `intro.js` | Entrada do hero |
| `text.js` | Títulos por linha e por letra (SplitText) |
| `nav.js`, `anchors.js` | Nav que some e volta, seção ativa, rolagem dos links |
| `marquee.js` | Faixa de tecnologias |
| `chapters.js` | "Como eu construo": pin no desktop, blocos no celular |
| `diagram.js` | Linhas que se desenham e pacotes que correm (DrawSVG) |
| `scroll.js` | Entradas, molduras dos cases, linha do tempo |
| `seen.js` | Avisa quando um elemento entra na tela (IntersectionObserver, mais leve que um ScrollTrigger por entrada) |
| `core.js` | Carrega o núcleo 3D e o leva pela página |
| `position.js` | Devolve a pessoa ao ponto em que estava ao recarregar |
| `pointer.js` | Inclinação das molduras e botão magnético |

O Flip fica junto da lógica que ele anima: `ui/filter.js` e `ui/case-dialog.js`.

## Regras

- **Ramos.** `desktop` = 1000 × 640 px ou mais. Abaixo disso não há pin nem moldura inclinada.
- **Movimento reduzido.** Vale a escolha salva em `localStorage.motion`; sem ela, o sistema. Nesse modo nada é montado e a página é estática. A classe `anim` é decidida no `<head>`, antes do primeiro paint.
- **Ordem.** Crie os ScrollTriggers na ordem da página: o pin empurra tudo o que vem depois. `navActive` é sempre o último.
- **Propriedades.** Só `transform` e `opacity` no DOM. Por isso a linha do tempo cresce com `scaleY`, não com DrawSVG. No hover dos cards use `translate`, que não disputa com o `transform` do GSAP.
- **Sem JS, ou JS lento.** O hero aparece sozinho em até 1,2 s.
