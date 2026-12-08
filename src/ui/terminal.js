import './terminal.css';
import { t } from '../i18n/lang.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const words = (node) => node.textContent.replace(/\s+/g, ' ').trim();

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}
const table = (rows) => el('dl', {}, ...rows.flatMap(([term, value]) => [el('dt', {}, term), el('dd', {}, value)]));

// As respostas saem da própria página: nada para manter em dois lugares.
const projects = () => table($$('.case').map((item, i) => [
  String(i + 1),
  el('a', { href: `#${item.id}` }, words(item.querySelector('h3'))),
]));
// a faixa é clonada para girar: conta cada nome uma vez
const stack = () => el('p', {}, [...new Set($$('.stack__track li').map(words))].join(' · '));
const contact = () => {
  const email = $('[data-copy]').dataset.copy;
  const links = $$('.contact__links a[target]').map((a) => [
    words(a),
    el('a', { href: a.href, target: '_blank', rel: 'noopener' }, a.hostname.replace('www.', '') + a.pathname.replace(/\/$/, '')),
  ]);
  return table([[t('E-mail', 'Email'), el('a', { href: `mailto:${email}` }, email)], ...links]);
};
const help = () => table([
  [t('projetos', 'projects'), t('os cinco principais', 'the five main ones')],
  ['stack', t('com o que eu trabalho', 'what I work with')],
  [t('contato', 'contact'), t('onde me achar', 'where to find me')],
  [t('limpar', 'clear'), t('apaga a tela', 'clears the screen')],
  [t('sair', 'exit'), t('fecha (ou Esc)', 'closes (or Esc)')],
]);

// os dois idiomas valem nas duas páginas
const COMMANDS = new Map([
  ...['projetos', 'projects'].map((name) => [name, projects]),
  ['stack', stack],
  ...['contato', 'contact'].map((name) => [name, contact]),
  ...['ajuda', 'help', '?'].map((name) => [name, help]),
  ...['limpar', 'clear'].map((name) => [name, () => log.replaceChildren()]),
  ...['sair', 'exit'].map((name) => [name, () => dialog.close()]),
]);

const log = el('div', { class: 'term__log', role: 'log', tabindex: 0, 'aria-label': t('Respostas', 'Output') });
const keys = el('div', { class: 'term__keys' }, ...[t('projetos', 'projects'), 'stack', t('contato', 'contact')].map((name) => {
  const button = el('button', { type: 'button' }, name);
  button.addEventListener('click', () => run(name));
  return button;
}));
const input = el('input', {
  type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'send',
  placeholder: t('digite um comando', 'type a command'), 'aria-label': t('Comando', 'Command'),
});
const close = el('button', { type: 'button', class: 'icon-btn', 'aria-label': t('Fechar', 'Close') });
close.innerHTML = '<svg class="i" aria-hidden="true"><use href="/icons.svg#close"/></svg>';
const form = el('form', { class: 'term__form' }, el('span', { 'aria-hidden': 'true' }, '>'), input, close);
const dialog = el('dialog', { class: 'term', 'aria-label': 'Terminal' }, log, keys, form);

const typedBefore = [];
let at = 0;

function run(line) {
  const typed = line.trim();
  if (!typed) return;
  if (typedBefore.at(-1) !== typed) typedBefore.push(typed);
  at = typedBefore.length;

  const command = COMMANDS.get(typed.toLowerCase());
  const answer = command ? command() : el('p', {}, t(`Não conheço “${typed}”. Tente ajuda.`, `I don’t know “${typed}”. Try help.`));
  if (!answer) return; // limpar e sair não respondem
  const echo = el('p', { class: 'term__cmd' }, `> ${typed}`);
  log.append(echo, answer);
  log.scrollTop += echo.getBoundingClientRect().top - log.getBoundingClientRect().top - 16;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  run(input.value);
  input.value = '';
});
input.addEventListener('keydown', (e) => {
  const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!step || !typedBefore.length) return;
  e.preventDefault();
  at = Math.min(typedBefore.length, Math.max(0, at + step));
  input.value = typedBefore[at] ?? '';
});
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  // fora da caixa, ou um link que leva a uma seção
  if (e.target === dialog || e.target.closest('a[href^="#"]')) dialog.close();
});

log.append(help());
document.body.append(dialog);

export function toggle() {
  if (dialog.open) {
    dialog.close();
    return;
  }
  for (const other of $$('dialog[open]')) other.close(); // um painel por vez
  dialog.showModal();
  input.focus();
}
