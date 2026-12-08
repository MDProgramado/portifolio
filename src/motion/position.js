// O pin dos capítulos só existe depois do JS e deixa a página 2.700 px mais
// alta. Sem isto, recarregar no meio da página ou chegar por um link com #seção
// terminaria em outro lugar.
const KEY = `scroll:${location.pathname}`;
const top = (el) => el.getBoundingClientRect().top;

// Recarregar ou voltar: o ponto exato em que a pessoa estava ao sair.
function leftAt() {
  const how = performance.getEntriesByType('navigation')[0]?.type;
  if (how !== 'reload' && how !== 'back_forward') return null;
  try {
    const { y, width } = JSON.parse(sessionStorage.getItem(KEY));
    return width === window.innerWidth ? y : null; // outra largura, outra altura
  } catch {
    return null;
  }
}

// Chame antes de montar as animações; a função devolvida, depois.
export function keepPosition() {
  window.addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ y: window.scrollY, width: window.innerWidth }));
    } catch { /* armazenamento bloqueado */ }
  });

  const y = leftAt();
  if (y !== null) return () => window.scrollTo({ top: y, behavior: 'instant' });

  // Link com #seção: a seção que está na tela continua onde está.
  const reading = window.scrollY > 0
    && [...document.querySelectorAll('main > section, footer')].find((el) => el.getBoundingClientRect().bottom > 120);
  if (!reading) return null;
  const before = top(reading);
  return () => window.scrollBy({ top: top(reading) - before, behavior: 'instant' });
}
