// npm run karty — import kart z vaulta do content/karty/*.md (frontmatter YAML + idee w treści).
//
// Źródła (domyślnie): folder karty/ w vaulcie + karta Seneki v3. Można podać własne ścieżki:
//   node scripts/import-kart.mjs <plik.md|folder> [...]
// Karta w repo z `edytowane: true` w frontmatterze nie jest nadpisywana (ręczne poprawki zostają).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import YAML from 'yaml';

const KORZEN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CEL = path.join(KORZEN, 'content', 'karty');
const VAULT_APKA = path.join(os.homedir(), 'Documents', 'Obsidian Vault', 'Majordomus',
  '02 Fundacja Pięć Plus', 'apka-szybkie-czytanie');
const DOMYSLNE = [path.join(VAULT_APKA, 'karty'), path.join(VAULT_APKA, 'karta-seneka-v3.md')];

const zrodla = process.argv.slice(2).length ? process.argv.slice(2) : DOMYSLNE;

function pliki(sciezka) {
  if (!fs.existsSync(sciezka)) { console.log(`(brak) ${sciezka}`); return []; }
  if (fs.statSync(sciezka).isDirectory()) {
    return fs.readdirSync(sciezka)
      .filter(f => f.endsWith('.md') && !f.startsWith('_') && !/uwagi|audyt|szablon|readme/i.test(f))
      .map(f => path.join(sciezka, f));
  }
  return [sciezka];
}

export function slug(t) {
  return t.toLowerCase()
    .replace(/[ąàá]/g, 'a').replace(/ć/g, 'c').replace(/[ęé]/g, 'e').replace(/ł/g, 'l')
    .replace(/ń/g, 'n').replace(/[óö]/g, 'o').replace(/ś/g, 's').replace(/[źż]/g, 'z').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

const bezGwiazdek = s => s.replace(/\*\*/g, '').replace(/(^|\s)\*([^*]+)\*/g, '$1$2').trim();
export const policzSlowa = t => (t.match(/[0-9A-Za-zÀ-žĄ-ż]+(?:[-'’][0-9A-Za-zÀ-žĄ-ż]+)*/g) || []).length;

// Dzieli tekst na sekcje po nagłówkach ##
function sekcje(tresc) {
  const out = []; let cur = null;
  for (const linia of tresc.split('\n')) {
    const m = linia.match(/^##\s+(.+?)\s*$/);
    if (m) { cur = { tytul: m[1].trim(), linie: [] }; out.push(cur); continue; }
    if (cur) cur.linie.push(linia);
  }
  return out;
}

const akapity = linie => linie.join('\n').split(/\n\s*\n/).map(a => a.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);

function parsujPytania(linie, idee) {
  const pyt = []; let cur = null; let klucz = '';
  for (const raw of linie) {
    const l = raw.trim();
    if (!l) continue;
    if (/^klucz\s*:/i.test(l)) { klucz = l.replace(/^klucz\s*:\s*/i, ''); continue; }
    const m = l.match(/^(\d+)\.\s+(?:\*\*\(([^)]+)\)\*\*\s*)?(.+)$/);
    if (m) { cur = { typ: (m[2] || '').trim(), pytanie: bezGwiazdek(m[3]), odpowiedzi: [] }; pyt.push(cur); continue; }
    if (cur && /^[a-d]\)/.test(l)) {
      cur.odpowiedzi.push(...l.split(/\s+·\s+(?=[a-d]\))/).map(o => bezGwiazdek(o.replace(/^[a-d]\)\s*/, ''))));
      continue;
    }
    if (cur) cur.pytanie += ' ' + bezGwiazdek(l);
  }
  // Klucz: „1b (idea 1) · 2b (idea 4) · 3 fałsz: wyjaśnienie (idea 3) · 4b (idee 4 i 6).”
  const wpisy = klucz.replace(/\.\s*$/, '').split(/\s+·\s+/);
  for (const w of wpisy) {
    const m = w.match(/^(\d+)\s*([a-d](?![a-ząćęłńóśźż])|prawda|fałsz|falsz)\s*[:,–—-]?\s*(.*)$/i);
    if (!m) continue;
    const p = pyt[Number(m[1]) - 1]; if (!p) continue;
    let reszta = m[3] || '';
    const refy = [];
    reszta = reszta.replace(/\((?:idea|idee)\s+([^)]+)\)/gi, (_, n) => { refy.push(...(n.match(/\d+/g) || []).map(Number)); return ''; }).trim();
    const odp = m[2].toLowerCase();
    if (odp === 'prawda' || odp.startsWith('fa')) {
      p.odpowiedzi = ['Prawda', 'Fałsz'];
      p.poprawna = odp === 'prawda' ? 0 : 1;
      p.pytanie = p.pytanie.replace(/\s*Prawda czy fałsz[^?]*\?/i, '').replace(/\s*Dlaczego\?\s*$/i, '').trim();
    } else {
      p.poprawna = 'abcd'.indexOf(odp);
    }
    if (reszta) p.wyjasnienie = reszta.charAt(0).toUpperCase() + reszta.slice(1).replace(/[\s.]+$/, '') + '.';
    if (refy.length) p.idee = refy.filter(n => n >= 1 && n <= idee.length);
  }
  return pyt.filter(p => p.odpowiedzi.length >= 2 && Number.isInteger(p.poprawna) && p.poprawna >= 0);
}

function parsujKarte(tekst, plik) {
  // Karta z gotowym frontmatterem (pytania w YAML) — bierzemy jak jest.
  const fm = tekst.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  let meta = {}; let tresc = tekst;
  if (fm) { meta = YAML.parse(fm[1]) || {}; tresc = fm[2]; }

  const linie = tresc.split('\n');
  const h1 = linie.findIndex(l => /^#\s+/.test(l));
  if (h1 >= 0 && !meta.tytul) {
    const t = linie[h1].replace(/^#\s+/, '').trim();
    let m;
    if ((m = t.match(/^(.+?)\s+[—–]\s+(.+)$/))) { meta.tytul = m[1]; meta.autor = m[2]; }
    else if ((m = t.match(/^([^,]+),\s+(.+)$/))) { meta.autor = m[1]; meta.tytul = m[2]; }
    else meta.tytul = t;
    const metaLinia = (linie[h1 + 1] || '').trim();
    if (metaLinia.includes('·')) {
      const cz = metaLinia.split('·').map(s => s.trim());
      meta.kategoria ??= cz[0];
      const pod = cz.slice(1).find(s => !/^\d+\s+ide|^ok\.|min$/i.test(s));
      if (pod) meta.podtytul ??= pod;
    }
  }
  const opisM = tresc.match(/\*\*O czym to:?\*\*:?\s*([\s\S]+?)(?:\n\s*\n|\n##)/);
  if (opisM && !meta.opis) meta.opis = opisM[1].replace(/\s*\n\s*/g, ' ').trim();

  const sek = sekcje(tresc);
  const idee = []; let podsumowanie = meta.podsumowanie; let pytania = meta.pytania;
  for (const s of sek) {
    if (/^w skrócie/i.test(s.tytul)) {
      const p = { teza: '', punkty: [] };
      for (const a of akapity(s.linie)) {
        const ruch = a.match(/^\*\*([^*]+?):?\*\*:?\s*(.+)$/);
        if (ruch) { p.ruch = { etykieta: ruch[1].replace(/:$/, ''), tekst: bezGwiazdek(ruch[2]) }; continue; }
        if (/^- /.test(a)) { p.punkty.push(...a.split(/\s*(?:^|\s)- /).map(x => bezGwiazdek(x)).filter(Boolean)); continue; }
        // akapit z tezą i listą w środku
        const [glowa, ...lista] = a.split(/\s+- /);
        if (!p.teza) p.teza = bezGwiazdek(glowa); else p.punkty.push(bezGwiazdek(glowa));
        p.punkty.push(...lista.map(bezGwiazdek));
      }
      podsumowanie ??= p;
    } else if (/^sprawdź się|^pytania/i.test(s.tytul)) {
      if (!pytania) pytania = parsujPytania(s.linie, idee);
    } else {
      idee.push({ tytul: bezGwiazdek(s.tytul.replace(/^idea\s*\d+[:.]\s*/i, '')), akapity: akapity(s.linie).map(bezGwiazdek) });
    }
  }
  if (!meta.tytul || !idee.length) throw new Error(`${path.basename(plik)}: brak tytułu albo idei`);
  if (!pytania || pytania.length < 2) throw new Error(`${path.basename(plik)}: mniej niż 2 pytania z kluczem`);
  // Normalizacja schematu taśmy kart (krok: "Etykieta: tekst", idea: N, „(idea N)” w wyjaśnieniu)
  if (podsumowanie && !podsumowanie.ruch && podsumowanie.krok) {
    const k = String(podsumowanie.krok).match(/^([^:]{2,30}):\s*(.+)$/);
    podsumowanie.ruch = k ? { etykieta: k[1], tekst: k[2] } : { etykieta: 'Na dziś', tekst: podsumowanie.krok };
    delete podsumowanie.krok;
  }
  pytania = pytania.map(p => {
    const q = { typ: p.typ || '', pytanie: p.pytanie, odpowiedzi: p.odpowiedzi, poprawna: p.poprawna };
    const refy = [].concat(p.idee || [], p.idea || []).map(Number).filter(n => n >= 1 && n <= idee.length);
    let w = (p.wyjasnienie || '').replace(/\s*\((?:idea|idee)\s+[^)]+\)/gi, '').trim();
    if (Array.isArray(q.odpowiedzi) && q.odpowiedzi.length === 2 && /^prawda\b/i.test(q.odpowiedzi[0]) && /^fałsz\b/i.test(q.odpowiedzi[1])) {
      q.pytanie = q.pytanie.replace(/\s*Prawda czy fałsz[^?]*\?/i, '').replace(/\s*Dlaczego\?\s*$/i, '').trim();
      w = w.replace(/^(prawda|fałsz)\s*[:.,–—-]\s*/i, '');
    }
    if (w) q.wyjasnienie = w.charAt(0).toUpperCase() + w.slice(1);
    if (refy.length) q.idee = [...new Set(refy)];
    return q;
  });
  const slowa = idee.reduce((n, i) => n + policzSlowa(i.tytul) + i.akapity.reduce((k, a) => k + policzSlowa(a), 0), 0);
  return {
    meta: {
      id: meta.id || (/^karta-/.test(path.basename(plik)) ? slug(`${meta.autor || ''} ${meta.tytul}`) : slug(path.basename(plik, '.md'))),
      tytul: meta.tytul, autor: meta.autor || '', kategoria: meta.kategoria || 'Inne',
      ...(meta.podtytul ? { podtytul: meta.podtytul } : {}),
      opis: meta.opis || '', slowa,
      ...(meta.kolejnosc != null ? { kolejnosc: meta.kolejnosc } : {}),
      podsumowanie, pytania,
      // powtórki (krzywa zapominania) i master quiz: pola z frontmattera karty, bez zmian
      ...(Array.isArray(meta.pytania_powtorka) ? { pytania_powtorka: meta.pytania_powtorka } : {}),
      ...(Array.isArray(meta.dopasuj) ? { dopasuj: meta.dopasuj } : {}),
      zrodlo: path.basename(plik),
    },
    idee,
  };
}

function zapisz({ meta, idee }) {
  const plik = path.join(CEL, `${meta.id}.md`);
  if (fs.existsSync(plik)) {
    const stary = fs.readFileSync(plik, 'utf8').match(/^---\n([\s\S]*?)\n---/);
    const st = stary ? YAML.parse(stary[1]) : null;
    if (st?.edytowane) { console.log(`pomijam (edytowane: true) ${meta.id}`); return; }
    if (st?.kolejnosc != null && meta.kolejnosc == null) meta.kolejnosc = st.kolejnosc; // kolejność ustawiona w repo zostaje
  }
  const body = idee.map(i => `## ${i.tytul}\n\n${i.akapity.join('\n\n')}\n`).join('\n');
  fs.writeFileSync(plik, `---\n${YAML.stringify(meta, { lineWidth: 0 })}---\n\n${body}`);
  console.log(`ok  ${meta.id}  (${idee.length} idei, ${meta.slowa} sł., ${meta.pytania.length} pyt.)`);
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  fs.mkdirSync(CEL, { recursive: true });
  let ok = 0, bledy = 0; const juz = new Set();
  for (const z of zrodla) for (const p of pliki(z)) {
    try {
      const k = parsujKarte(fs.readFileSync(p, 'utf8'), p);
      if (juz.has(k.meta.id)) { console.log(`pomijam duplikat ${k.meta.id} z ${path.basename(p)}`); continue; }
      juz.add(k.meta.id); zapisz(k); ok++;
    }
    catch (e) { console.error(`BŁĄD ${e.message}`); bledy++; }
  }
  console.log(`\nZaimportowano: ${ok}, błędy: ${bledy}`);
  if (bledy) process.exitCode = 1;
}
