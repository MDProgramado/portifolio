import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/nav.css';
import './styles/sections/hero.css';
import './styles/sections/build.css';
import './styles/sections/cases.css';
import './styles/sections/rest.css';
import './styles/motion.css';
import './styles/three.css';

import { initMotion } from './motion/index.js';
import { initMenu } from './ui/menu.js';
import { initCaseDialogs } from './ui/case-dialog.js';
import { initCopyEmail } from './ui/copy-email.js';
import { initFilter } from './ui/filter.js';
import { initTerminal } from './ui/terminal-key.js';
import { initVideos } from './ui/video.js';

initMenu();
initCaseDialogs();
initCopyEmail();
initFilter();
initVideos();
initTerminal();

// numa tarefa à parte, para a primeira pintura não esperar
requestAnimationFrame(() => setTimeout(initMotion));
