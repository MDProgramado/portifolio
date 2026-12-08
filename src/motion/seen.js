// Entradas usam IntersectionObserver em vez de ScrollTrigger: criar um
// ScrollTrigger mede o layout na hora, e dezenas deles travavam o carregamento.

// Chama fn([elementos]) uma vez por elemento, quando o topo dele cruza a linha
// (em % da altura da tela). Até lá, quem tem a classe "pre" fica invisível.
export function onSeen(els, { line, signal, hide = els }, fn) {
  const hidden = [hide].flat();
  for (const el of hidden) el.classList.add('pre');
  const io = new IntersectionObserver((entries) => {
    const targets = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!targets.length) return;
    for (const el of targets) io.unobserve(el);
    fn(targets);
  }, { rootMargin: `0px 0px ${line - 100}% 0px` });
  for (const el of [els].flat()) io.observe(el);
  signal.addEventListener('abort', () => {
    io.disconnect();
    for (const el of hidden) el.classList.remove('pre');
  });
}

// Chama fn(true/false) quando o elemento entra e sai da tela.
export function whileSeen(el, signal, fn) {
  const io = new IntersectionObserver(([e]) => fn(e.isIntersecting));
  io.observe(el);
  signal.addEventListener('abort', () => io.disconnect());
}
