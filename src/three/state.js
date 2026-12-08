// Estado do núcleo. O GSAP escreve aqui; o loop do three só lê.
// Este arquivo não importa o three: ele faz parte do JS inicial.
export const core = {
  desktop: false, // viaja entre as vagas (true) ou aparece em cada uma (false)
  toBuild: 0,     // 0 = hero, 1 = capítulos
  toCorner: 0,    // 1 = canto da tela, durante os cases
  leave: 0,       // 1 = fora de cena, entre os cases e o contato
  toContact: 0,   // 1 = remontado atrás do contato
  explode: 0,     // 1 = camadas separadas
  chapter: 0,     // camada acesa
  port: null,     // porta acesa pelo case
  tiltX: 0,
  tiltY: 0,
  drag: 0,        // giro acumulado pelo arraste, em radianos
};

const root = document.documentElement;
let failed = !window.WebGL2RenderingContext;

// "gl" no <html> = a página conta com o 3D. Sem ela, vale o desenho em SVG.
export const setGl = (motion) => root.classList.toggle('gl', motion && !failed);
export const glOn = () => root.classList.contains('gl');
export function failGl() {
  failed = true;
  root.classList.remove('gl', 'gl-ready');
}
