// Painel "Detalhes" de cada case. O <dialog> devolve o foco ao botão ao fechar.
export function initCaseDialogs() {
  for (const opener of document.querySelectorAll('[data-dialog]')) {
    const dialog = document.getElementById(opener.dataset.dialog);
    opener.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('click', (e) => {
      // o clique no fundo chega com o próprio dialog como alvo
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
  }
}
