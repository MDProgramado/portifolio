import { t } from '../i18n/lang.js';

// Vídeos só baixam e tocam quando a pessoa pede.
export function initVideos() {
  for (const reel of document.querySelectorAll('.reel')) {
    const video = reel.querySelector('video');
    const button = reel.querySelector('button');
    const label = button.querySelector('[data-label]');
    const icon = button.querySelector('use');

    button.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    const sync = () => {
      label.textContent = video.paused ? t('Assistir', 'Watch') : t('Pausar', 'Pause');
      icon.setAttribute('href', `/icons.svg#${video.paused ? 'play' : 'pause'}`);
    };
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
  }
}
