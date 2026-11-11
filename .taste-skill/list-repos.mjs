import fs from 'node:fs';
const p = 'C:/Users/11/.local/share/opencode/tool-output/tool_1c6d86faa001q4la9Bdgq4EsI6';
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
const score = (r) => r.stargazers_count * 10 + r.forks_count * 4 + (r.homepage ? 20 : 0) + (r.pushed_at > '2026-01-01' ? 15 : 0);
j.sort((a, b) => score(b) - score(a));
const lines = j.map((r) => [
  r.name, r.language || '-', 'st' + r.stargazers_count, 'fk' + r.forks_count, 'kb' + r.size,
  r.private ? 'priv' : 'pub', r.fork ? 'FORK' : 'own', r.homepage || '-',
  (r.description || '-').slice(0, 70), r.pushed_at.slice(0, 10),
].join(' ~ '));
fs.writeFileSync('repos.txt', lines.join('\n'), 'utf8');
console.log('lines', lines.length);
