// npm run build — content/karty/*.md → site/karty.json + nowa wersja cache w site/sw.js
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import YAML from 'yaml';

const KORZEN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ZRODLO = path.join(KORZEN, 'content', 'karty');
const SITE = path.join(KORZEN, 'site');
const policzSlowa = t => (t.match(/[0-9A-Za-zÀ-žĄ-ż]+(?:[-'’][0-9A-Za-zÀ-žĄ-ż]+)*/g) || []).length;

const karty = [];
for (const f of fs.readdirSync(ZRODLO).filter(f => f.endsWith('.md')).sort()) {
  const tekst = fs.readFileSync(path.join(ZRODLO, f), 'utf8');
  const m = tekst.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.error(`pomijam ${f}: brak frontmattera`); continue; }
  const meta = YAML.parse(m[1]);
  const idee = [];
  for (const blok of m[2].split(/^##\s+/m).slice(1)) {
    const [tytul, ...reszta] = blok.split('\n');
    idee.push({ tytul: tytul.trim(), akapity: reszta.join('\n').split(/\n\s*\n/).map(a => a.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean) });
  }
  const slowa = idee.reduce((n, i) => n + policzSlowa(i.tytul) + i.akapity.reduce((k, a) => k + policzSlowa(a), 0), 0);
  for (const [i, p] of (meta.pytania || []).entries()) {
    if (!Array.isArray(p.odpowiedzi) || !(p.poprawna >= 0 && p.poprawna < p.odpowiedzi.length))
      throw new Error(`${f}: pytanie ${i + 1} bez poprawnej odpowiedzi`);
  }
  if (meta.ukryta) continue;
  delete meta.zrodlo; delete meta.edytowane;
  karty.push({ ...meta, id: meta.id || f.replace(/\.md$/, ''), slowa, idee });
}
// Kolejność biblioteki: `kolejnosc` z frontmattera (mniejsza = wyżej), potem tytuł
karty.sort((a, b) => (a.kolejnosc ?? 100) - (b.kolejnosc ?? 100) || a.tytul.localeCompare(b.tytul, 'pl'));

const json = JSON.stringify({ karty }, null, 0);
fs.writeFileSync(path.join(SITE, 'karty.json'), json);

// wersja cache = skrót wszystkich plików apki
const h = crypto.createHash('sha1');
for (const f of ['index.html', 'app.js', 'styles.css', 'karty.json', 'manifest.webmanifest']) h.update(fs.readFileSync(path.join(SITE, f)));
const wersja = h.digest('hex').slice(0, 10);
const sw = path.join(SITE, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const WERSJA = '[^']*'/, `const WERSJA = '${wersja}'`));
// wersja zielona (site/zielona/): własny service worker, ta sama logika (app.js) i karty
const Z = path.join(SITE, 'zielona');
let wersjaZ = '';
if (fs.existsSync(path.join(Z, 'sw.js'))) {
  const hz = crypto.createHash('sha1');
  for (const f of ['app.js', 'karty.json', 'zielona/index.html', 'zielona/zielona.css', 'zielona/manifest.webmanifest',
    ...fs.readdirSync(path.join(Z, 'rysunki')).sort().map(f => `zielona/rysunki/${f}`)]) hz.update(fs.readFileSync(path.join(SITE, f)));
  wersjaZ = hz.digest('hex').slice(0, 10);
  const swz = path.join(Z, 'sw.js');
  fs.writeFileSync(swz, fs.readFileSync(swz, 'utf8').replace(/const WERSJA = '[^']*'/, `const WERSJA = '${wersjaZ}'`));
}
console.log(`karty.json:${karty.length} kart (${karty.map(k => k.slowa + ' sł.').join(', ')}) · cache ${wersja}`);
