// Textos que nascem no JavaScript. Os do HTML são traduzidos no build (build.js).
export const english = document.documentElement.lang === 'en';
export const t = (pt, en) => (english ? en : pt);
