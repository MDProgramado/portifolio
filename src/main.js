import '@fontsource-variable/reddit-sans/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/nav.css';
import './styles/sections/hero.css';
import './styles/sections/build.css';
import './styles/sections/cases.css';
import './styles/sections/rest.css';

import { initMenu } from './ui/menu.js';
import { initCaseDialogs } from './ui/case-dialog.js';
import { initCopyEmail } from './ui/copy-email.js';
import { initFilter } from './ui/filter.js';
import { initVideos } from './ui/video.js';

initMenu();
initCaseDialogs();
initCopyEmail();
initFilter();
initVideos();
