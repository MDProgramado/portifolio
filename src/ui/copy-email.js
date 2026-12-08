import { t } from '../i18n/lang.js';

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
    label.textContent = t('Copiado', 'Copied');
    icon.setAttribute('href', '/icons.svg#check');
    status.textContent = t(`E-mail ${email} copiado`, `Email ${email} copied`);
    timer = setTimeout(() => {
      label.textContent = email;
      icon.setAttribute('href', '/icons.svg#copy');
      status.textContent = '';
    }, 1800);
  });
}
