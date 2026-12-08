export function initCopyEmail() {
  const button = document.querySelector('[data-copy]');
  const label = button.querySelector('[data-label]');
  const icon = button.querySelector('use');
  const status = document.querySelector('#copy-status');
  const email = button.dataset.copy;
  let timer;

  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // sem permissão de área de transferência: abre o programa de e-mail
      location.href = `mailto:${email}`;
      return;
    }
    label.textContent = 'Copiado';
    icon.setAttribute('href', '/icons.svg#check');
    status.textContent = `E-mail ${email} copiado`;
    timer = setTimeout(() => {
      label.textContent = email;
      icon.setAttribute('href', '/icons.svg#copy');
      status.textContent = '';
    }, 1800);
  });
}
