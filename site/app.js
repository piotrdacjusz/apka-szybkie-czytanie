/* Szybkie Czytanie — Fundacja Pięć Plus. Czysty JS, bez frameworka i bez backendu.
   Treści: karty.json (budowane z content/karty/*.md). Postęp: localStorage („sc.v1”). */
'use strict';

const TEMPO_MIN = 150, TEMPO_MAX = 900;
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
// wariant wyglądu (np. /zielona/): window.SC_WARIANT = { baza, okladka(k), rysunek(gdzie, k) }; bez niego apka wygląda jak zawsze
const W = window.SC_WARIANT || {};
const rys = (gdzie, k) => (W.rysunek && W.rysunek(gdzie, k)) || '';

/* ================= dostęp (etap 2) =================
   Dziś: plan darmowy, wszystko otwarte. W etapie 2 tu wchodzi sprawdzenie dostępu z serwera
   (lista kupujących z WTL → Supabase, logowanie linkiem z maila). Interfejs zostaje ten sam:
   Dostep.maDostep(karta) → true/false, Dostep.plan → nazwa planu. Szczegóły: README. */
const Dostep = {
  plan: 'darmowy',
  maDostep(/* karta */) { return true; },
};

/* ================= pamięć ================= */
const KLUCZ = 'sc.v1';
const domyslne = () => ({ testy: [], sesje: [], ustawienia: { motyw: 'auto', tempo: 300, tryb: 'linijka', slowaBlysk: 1 }, instalacjaSchowana: false });
let S;
try { S = Object.assign(domyslne(), JSON.parse(localStorage.getItem(KLUCZ) || '{}')); S.ustawienia = Object.assign(domyslne().ustawienia, S.ustawienia); }
catch { S = domyslne(); }
const zapisz = () => { try { localStorage.setItem(KLUCZ, JSON.stringify(S)); } catch {} };

/* ================= pomocnicze ================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const odm = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return n === 1 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? b : c; };
const slowaTxt = n => `${n} ${odm(n, 'słowo', 'słowa', 'słów')}`;
const idejTxt = n => `${n} ${odm(n, 'idea', 'idee', 'idei')}`;
const dniTxt = n => `${n} ${odm(n, 'dzień', 'dni', 'dni')}`;
const zaokr = (n, k = 10) => Math.round(n / k) * k;
const ogranicz = (n, a, b) => Math.min(b, Math.max(a, n));
const dzien = d => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
const dataKrotka = d => new Date(d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const SLOWO = /[0-9A-Za-zÀ-žĄ-ż]+(?:[-'’][0-9A-Za-zÀ-žĄ-ż]+)*/g;
const policz = t => (t.match(SLOWO) || []).length;
const tempoTestu = () => S.testy.length ? S.testy[S.testy.length - 1].wpm : null;

function seriaDni() {
  const dni = new Set([...S.sesje, ...S.testy].map(s => dzien(s.data)));
  let n = 0; const d = new Date();
  if (!dni.has(dzien(d))) d.setDate(d.getDate() - 1);
  while (dni.has(dzien(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ================= treści ================= */
let KARTY = [];
async function wczytajKarty() {
  const u = (W.baza || '') + 'karty.json';
  const r = await fetch(u, { cache: 'no-cache' }).catch(() => fetch(u));
  KARTY = (await r.json()).karty;
}
const karta = id => KARTY.find(k => k.id === id);
const kolorOkladki = k => (KARTY.indexOf(k)) % 3;
const nazwiskoNaOkladke = a => (a || '').split(/\s+/).slice(-1)[0] || '';
// okładka: pełne imię i nazwisko autora; dłuższe słowa = mniejszy krój, żeby nic się nie ucinało
const okladka = k => {
  if (W.okladka) { const o = W.okladka(k); if (o) return o; }
  const a = k.autor || k.tytul, maks = Math.max(...a.split(/\s+/).map(w => w.length));
  const px = maks <= 6 ? 17 : maks <= 7 ? 15.5 : maks <= 8 ? 14 : 12.5;
  return `<div class="okladka k${kolorOkladki(k)}" aria-hidden="true" style="font-size:${px}px">${esc(a)}</div>`;
};

/* ================= router ================= */
let sprzatanie = null; // zatrzymanie czytnika przy zmianie ekranu
function trasa() {
  if (sprzatanie) { sprzatanie(); sprzatanie = null; }
  document.body.classList.remove('pelny');
  const [, ekran = '', id] = location.hash.replace(/^#/, '').split('/');
  const zakladka = ekran === 'postep' ? 'postep' : ekran === 'ustawienia' ? 'ustawienia' : ekran === '' ? 'biblioteka' : '';
  document.querySelectorAll('#dol a').forEach(a => a.classList.toggle('aktywna', a.dataset.zakladka === zakladka));
  window.scrollTo(0, 0);
  const k = id ? karta(decodeURIComponent(id)) : null;
  switch (ekran) {
    case 'test': return ekranTest();
    case 'karta': return k ? ekranKarta(k) : ekranBiblioteka();
    case 'czytaj': return k ? ekranCzytaj(k) : ekranBiblioteka();
    case 'pytania': return k && sesja?.karta === k ? ekranPytania(k) : (location.hash = `#/karta/${id}`);
    case 'wynik': return k && sesja?.karta === k && sesja.wynik ? ekranWynik(k) : (location.hash = `#/karta/${id}`);
    case 'postep': return ekranPostep();
    case 'ustawienia': return ekranUstawienia();
    default: return ekranBiblioteka();
  }
}
const idz = h => { if (location.hash === h) trasa(); else location.hash = h; };

/* ================= biblioteka ================= */
function ekranBiblioteka() {
  const t = tempoTestu();
  const seria = seriaDni();
  const ostatnia = S.sesje[S.sesje.length - 1];
  const tempoPokaz = ostatnia ? ostatnia.efektywne : t;
  const najlepsze = id => S.sesje.filter(s => s.kartaId === id).sort((a, b) => b.zrozumienie - a.zrozumienie)[0];
  const tempoCzyt = S.ustawienia.tempo;
  app.innerHTML = `
    <header class="naglowek"><div>
      <div class="marka"><b>Szybkie Czytanie</b><span>Fundacja Pięć Plus</span></div>
      ${rys('start')}
      ${tempoPokaz ? `
        <div class="tempo-duze">
          <span class="liczba">${tempoPokaz}</span><span class="jedn">sł./min</span>
          <div class="opis">${ostatnia ? 'efektywne tempo z ostatniej karty' : 'tyle czytasz dziś bez treningu'}</div>
        </div>
        <div class="seria">
          <span><b>${dniTxt(seria)}</b> z rzędu</span>
          <span><b>${S.sesje.length}</b> ${odm(S.sesje.length, 'karta', 'karty', 'kart')}</span>
        </div>` : `
        <div class="tempo-duze">
          <span class="liczba">? </span><span class="jedn">sł./min</span>
          <div class="opis">Najpierw sprawdźmy, ile czytasz teraz. Zajmie to minutę.</div>
        </div>
        <a class="btn btn-zloty start-test" href="#/test">Zmierz tempo</a>`}
    </div></header>
    ${podpowiedzInstalacji()}
    <div class="sekcja"><h2>Biblioteka</h2><div class="pod">${KARTY.length} ${odm(KARTY.length, 'książka', 'książki', 'książek')} na 5 minut · czas przy ${tempoCzyt} sł./min</div></div>
    <ul class="lista">
      ${KARTY.map(k => {
        const n = najlepsze(k.id);
        const min = Math.max(1, Math.round(k.slowa / tempoCzyt));
        return `<li><a class="pozycja" href="#/karta/${encodeURIComponent(k.id)}">
          ${okladka(k)}
          <div>
            <div class="kat">${esc(k.kategoria)}</div>
            <h3>${esc(k.tytul)}</h3>
            <div class="autor">${esc(k.autor)}</div>
            <div class="meta">${idejTxt(k.idee.length)} · ${min} min${n ? ` · <span class="zrobione">przeczytana, ${n.zrozumienie}%</span>` : ''}</div>
          </div></a></li>`;
      }).join('')}
    </ul>
    <div class="stopka">Fundacja Pięć Plus · <a href="https://5plus.edu.pl">5plus.edu.pl</a></div>`;
  const x = $('#schowaj-instalacje');
  if (x) x.onclick = () => { S.instalacjaSchowana = true; zapisz(); x.closest('.instalacja').remove(); };
  const ins = $('#instaluj');
  if (ins) ins.onclick = async () => { if (zdarzenieInstalacji) { zdarzenieInstalacji.prompt(); zdarzenieInstalacji = null; ins.closest('.instalacja').remove(); } };
}

/* ================= instalacja ================= */
let zdarzenieInstalacji = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); zdarzenieInstalacji = e; if (!location.hash || location.hash === '#/') trasa(); });
const zainstalowana = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function podpowiedzInstalacji() {
  if (zainstalowana() || S.instalacjaSchowana) return '';
  if (zdarzenieInstalacji) return `<div class="instalacja"><p>Apka działa też bez internetu. <button id="instaluj" style="text-decoration:underline;color:inherit">Zainstaluj</button></p><button id="schowaj-instalacje" aria-label="Schowaj">✕</button></div>`;
  if (iOS()) return `<div class="instalacja"><p>Żeby mieć apkę na ekranie telefonu: w Safari dotknij <b>Udostępnij</b>, potem <b>Do ekranu początkowego</b>.</p><button id="schowaj-instalacje" aria-label="Schowaj">✕</button></div>`;
  return '';
}

/* ================= karta: przed czytaniem ================= */
function ekranKarta(k) {
  const u = S.ustawienia;
  if (!Dostep.maDostep(k)) { app.innerHTML = `<div class="ekran"><a class="wstecz" href="#/">← Biblioteka</a><h1>${esc(k.tytul)}</h1><p>Ta karta jest w pełnej wersji.</p></div>`; return; }
  const render = () => {
    const min = (k.slowa / u.tempo);
    app.innerHTML = `
    <div class="ekran">
      <a class="wstecz" href="#/">← Biblioteka</a>
      ${rys('karta', k)}
      <div class="kat">${esc(k.kategoria)}${k.podtytul ? ` · ${esc(k.podtytul)}` : ''}</div>
      <h1>${esc(k.tytul)}</h1>
      <div class="autor">${esc(k.autor)}</div>
      <p class="opis">${esc(k.opis)}</p>
      <div class="liczby"><span><b>${idejTxt(k.idee.length)}</b></span><span><b>${slowaTxt(k.slowa)}</b></span><span><b>${k.pytania.length}</b> ${odm(k.pytania.length, 'pytanie', 'pytania', 'pytań')} na koniec</span></div>
      <ol class="idee">${k.idee.map(i => `<li>${esc(i.tytul)}</li>`).join('')}</ol>

      <div class="panel">
        <h2>Jak czytasz</h2>
        <div class="tryby">
          <button class="tryb" data-tryb="linijka" aria-pressed="${u.tryb === 'linijka'}"><b>Linijka</b><span>Cały tekst, złota kreska prowadzi wzrok</span></button>
          <button class="tryb" data-tryb="blysk" aria-pressed="${u.tryb === 'blysk'}"><b>Błysk</b><span>Słowo po słowie na środku ekranu</span></button>
        </div>
      </div>
      ${u.tryb === 'blysk' ? `
      <div class="panel">
        <h2>Ile słów naraz</h2>
        <div class="segment">${[1, 2, 3].map(n => `<button data-slowa="${n}" aria-pressed="${u.slowaBlysk === n}">${n}</button>`).join('')}</div>
      </div>` : ''}
      <div class="panel">
        <h2>Tempo</h2>
        <div class="tempo-wybor"><output id="tempo-wart">${u.tempo}</output><small>sł./min · ok. <span id="tempo-min">${min < 1 ? '<1' : Math.round(min)}</span> min</small></div>
        <input type="range" id="tempo" min="${TEMPO_MIN}" max="${TEMPO_MAX}" step="10" value="${u.tempo}" aria-label="Tempo w słowach na minutę">
        <div class="skala"><span>${TEMPO_MIN}</span><span>${tempoTestu() ? `twój test: ${tempoTestu()}` : ''}</span><span>${TEMPO_MAX}</span></div>
      </div>
      <div class="przyklejony"><a class="btn" href="#/czytaj/${encodeURIComponent(k.id)}" id="czytaj">Czytaj</a></div>
    </div>`;
    app.querySelectorAll('[data-tryb]').forEach(b => b.onclick = () => { u.tryb = b.dataset.tryb; zapisz(); render(); });
    app.querySelectorAll('[data-slowa]').forEach(b => b.onclick = () => { u.slowaBlysk = Number(b.dataset.slowa); zapisz(); render(); });
    const r = $('#tempo');
    r.oninput = () => { u.tempo = Number(r.value); $('#tempo-wart').textContent = u.tempo; const m = k.slowa / u.tempo; $('#tempo-min').textContent = m < 1 ? '<1' : Math.round(m); };
    r.onchange = zapisz;
  };
  render();
}

/* ================= sesja czytania ================= */
let sesja = null;

function slowaKarty(k) {
  // płaska lista słów z podziałem na idee i akapity
  const out = [];
  k.idee.forEach((idea, ii) => {
    idea.tytul.split(/\s+/).filter(Boolean).forEach((w, j, arr) => out.push({ w, idea: ii, tytul: true, koniecAk: j === arr.length - 1 }));
    idea.akapity.forEach(a => {
      const sl = a.split(/\s+/).filter(Boolean);
      sl.forEach((w, j) => out.push({ w, idea: ii, tytul: false, koniecAk: j === sl.length - 1 }));
    });
  });
  return out;
}

function ekranCzytaj(k) {
  document.body.classList.add('pelny');
  const u = S.ustawienia;
  sesja = { karta: k, tryb: u.tryb, tempo: u.tempo, aktywneMs: 0, przeczytaneSlowa: 0, odpowiedzi: [], wynik: null, start: Date.now() };
  const slowa = slowaKarty(k);
  sesja.slowaRazem = slowa.reduce((n, s) => n + (policz(s.w) ? 1 : 0), 0);

  app.innerHTML = `
    <div class="czytnik-gora">
      <button id="zamknij" aria-label="Zamknij">✕</button>
      <span class="stan" id="stan">${u.tempo} sł./min</span>
    </div>
    <div class="postep-pasek"><i id="pasek"></i></div>
    <div id="scena-czytania"></div>
    <div class="podpowiedz" id="podp"><span>Dotknij, żeby zacząć</span></div>
    <div class="pauza" id="pauza" role="dialog" aria-label="Pauza">
      <div class="tempo-wybor"><output id="p-tempo">${u.tempo}</output><small>sł./min</small></div>
      <input type="range" id="p-suwak" min="${TEMPO_MIN}" max="${TEMPO_MAX}" step="10" value="${u.tempo}" aria-label="Tempo">
      <div class="rzad"><button class="btn" id="wznow">Czytaj dalej</button><button class="btn btn-drugi" id="do-pytan">Do pytań</button></div>
    </div>`;
  const czytnik = (sesja.tryb === 'blysk' ? czytnikBlysk : czytnikLinijka)(k, slowa, $('#scena-czytania'));

  let gra = false, ostatni = 0, raf = 0, wystartowal = false;
  const petla = t => {
    if (!gra) return;
    const dt = Math.min(t - ostatni, 250); ostatni = t;
    sesja.aktywneMs += dt;
    const koniec = czytnik.krok(dt, sesja.tempo);
    $('#pasek').style.width = (czytnik.postep() * 100).toFixed(2) + '%';
    if (koniec) { gra = false; zakoncz(); return; }
    raf = requestAnimationFrame(petla);
  };
  const graj = () => {
    if (gra) return;
    wystartowal = true; gra = true; $('#podp').hidden = true; $('#pauza').classList.remove('widoczna');
    czytnik.wznow?.(); ostatni = performance.now(); raf = requestAnimationFrame(petla);
  };
  const pauza = () => { if (!gra) return; gra = false; cancelAnimationFrame(raf); czytnik.pauza?.(); $('#pauza').classList.add('widoczna'); };
  const zakoncz = () => {
    cancelAnimationFrame(raf); gra = false;
    sesja.przeczytaneSlowa = czytnik.przeczytane();
    const min = sesja.aktywneMs / 60000;
    sesja.tempoRealne = min > 0 ? Math.round(sesja.przeczytaneSlowa / min) : 0;
    idz(`#/pytania/${encodeURIComponent(k.id)}`);
  };

  const scena = $('#scena-czytania');
  scena.addEventListener('click', e => { if (e.target.closest('button,input,a')) return; gra ? pauza() : graj(); });
  $('#podp').hidden = false;
  $('#wznow').onclick = graj;
  $('#do-pytan').onclick = () => { if (!wystartowal) return; zakoncz(); };
  $('#zamknij').onclick = () => { pauza(); if (!wystartowal || confirm('Przerwać czytanie? Wynik się nie zapisze.')) { sesja = null; idz(`#/karta/${encodeURIComponent(k.id)}`); } };
  const suw = $('#p-suwak');
  suw.oninput = () => { sesja.tempo = Number(suw.value); $('#p-tempo').textContent = sesja.tempo; $('#stan').textContent = `${sesja.tempo} sł./min`; };
  suw.onchange = () => { S.ustawienia.tempo = sesja.tempo; zapisz(); };
  const widocznosc = () => { if (document.hidden) pauza(); };
  document.addEventListener('visibilitychange', widocznosc);
  sprzatanie = () => { gra = false; cancelAnimationFrame(raf); czytnik.zniszcz?.(); document.removeEventListener('visibilitychange', widocznosc); };
}

/* ---------- tryb „linijka” ---------- */
function czytnikLinijka(k, slowa, el) {
  let html = '<div class="tekst-linijka" id="tekst"><div class="wskaznik" id="wsk"></div>';
  let ii = -1, wAk = false;
  slowa.forEach((s, i) => {
    if (s.idea !== ii) { if (wAk) html += '</p>'; wAk = false; ii = s.idea; html += '<h2>'; }
    if (!s.tytul && !wAk) { html += '<p>'; wAk = true; }
    html += `<span class="w" data-i="${i}">${esc(s.w)}</span>`;
    if (s.tytul && s.koniecAk) html += '</h2>';
    else if (!s.tytul && s.koniecAk) { html += '</p>'; wAk = false; }
    else html += ' ';
  });
  if (wAk) html += '</p>';
  el.innerHTML = html + '</div>';
  el.classList.add('przewijak'); // własny kontener przewijania: pasek u góry stoi, Safari nie chowa paska adresu
  const tekst = $('#tekst', el), wsk = $('#wsk', el);
  const spany = [...tekst.querySelectorAll('.w')];
  let linie = [], biez = 0, uplyw = 0;

  const policzLinie = () => {
    const baza = tekst.getBoundingClientRect();
    linie = [];
    let cur = null;
    spany.forEach((sp, i) => {
      const r = sp.getBoundingClientRect();
      const top = Math.round(r.top - baza.top);
      if (!cur || Math.abs(top - cur.top) > r.height * 0.5) {
        cur = { top, left: r.left - baza.left, right: r.right - baza.left, bottom: r.bottom - baza.top, od: i, do: i, slowa: 0 };
        linie.push(cur);
      }
      cur.do = i; cur.right = Math.max(cur.right, r.right - baza.left); cur.bottom = Math.max(cur.bottom, r.bottom - baza.top);
      if (policz(slowa[i].w)) cur.slowa++;
    });
  };
  const ustawLinie = (n, plynnie = true) => {
    linie.forEach((l, j) => {
      for (let i = l.od; i <= l.do; i++) { spany[i].classList.toggle('biezaca', j === n); spany[i].classList.toggle('przeczytana', j < n); }
    });
    const l = linie[n]; if (!l) return;
    wsk.style.top = (l.bottom - 1) + 'px'; wsk.style.left = l.left + 'px'; wsk.style.width = (l.right - l.left) + 'px';
    const cel = tekst.offsetTop + l.top - el.clientHeight * 0.36;
    el.scrollTo({ top: Math.max(0, cel), behavior: plynnie ? 'smooth' : 'auto' });
  };
  policzLinie();
  let szer = window.innerWidth;
  const przelicz = (plynnie = false) => { const sl = linie[biez]?.od ?? 0; policzLinie(); const n = linie.findIndex(l => l.do >= sl); biez = n < 0 ? linie.length : n; if (tekst.classList.contains('w-trakcie')) ustawLinie(biez, plynnie); };
  const naResize = () => { if (window.innerWidth === szer) return; szer = window.innerWidth; przelicz(); };
  window.addEventListener('resize', naResize);
  // łamanie linii zmienia się po wczytaniu fontu — przeliczamy wtedy i przy każdym starcie
  const poFoncie = () => przelicz();
  document.fonts?.addEventListener?.('loadingdone', poFoncie);
  document.fonts?.ready.then(poFoncie);
  wsk.style.transform = 'scaleX(0)';
  const czasLinii = (l, tempo) => Math.max(l.slowa, 0.5) * 60000 / tempo;

  return {
    wznow() { tekst.classList.add('w-trakcie'); przelicz(true); },
    krok(dt, tempo) {
      uplyw += dt;
      let l = linie[biez];
      while (l && uplyw >= czasLinii(l, tempo)) {
        uplyw -= czasLinii(l, tempo); biez++; l = linie[biez];
        if (l) ustawLinie(biez);
      }
      if (!l) return true;
      wsk.style.transform = `scaleX(${Math.min(1, uplyw / czasLinii(l, tempo)).toFixed(3)})`;
      return false;
    },
    postep() { const l = linie[biez]; return l ? (l.od / spany.length) : 1; },
    przeczytane() {
      let n = 0;
      for (let j = 0; j < Math.min(biez, linie.length); j++) n += linie[j].slowa;
      return n;
    },
    zniszcz() { window.removeEventListener('resize', naResize); document.fonts?.removeEventListener?.('loadingdone', poFoncie); },
  };
}

/* ---------- tryb „błysk” (RSVP) ---------- */
function punktFiksacji(s) {
  const L = s.length;
  let i = L <= 1 ? 0 : L <= 5 ? 1 : L <= 9 ? 2 : L <= 13 ? 3 : 4;
  if (L > 14) i = Math.round(L * 0.3);
  while (i < L - 1 && !/[0-9A-Za-zÀ-žĄ-ż]/.test(s[i])) i++;
  return i;
}
function czytnikBlysk(k, slowa, el) {
  const n = S.ustawienia.slowaBlysk || 1;
  // porcje: tytuł idei = osobny slajd; tekst = po n słów, porcja kończy się na końcu zdania/akapitu
  const porcje = [];
  let i = 0;
  while (i < slowa.length) {
    const s = slowa[i];
    if (s.tytul) {
      const od = i; while (i < slowa.length && slowa[i].tytul && slowa[i].idea === s.idea) i++;
      const sl = slowa.slice(od, i);
      porcje.push({ tytul: true, idea: s.idea, tekst: sl.map(x => x.w).join(' '), slowa: sl.length, waga: sl.length * 1.6 + 1.5 });
      continue;
    }
    const od = i; let ile = 0;
    while (i < slowa.length && !slowa[i].tytul && ile < n) { ile++; i++; if (/[.!?:;…]$/.test(slowa[i - 1].w) || slowa[i - 1].koniecAk) break; }
    const sl = slowa.slice(od, i), tekst = sl.map(x => x.w).join(' '), ost = sl[sl.length - 1].w;
    let waga = sl.length;
    if (/[.!?…]["”]?$/.test(ost)) waga += 0.9; else if (/[,:;–—]$/.test(ost)) waga += 0.4;
    if (sl[sl.length - 1].koniecAk) waga += 0.6;
    waga += sl.filter(x => x.w.length > 9).length * 0.25;
    porcje.push({ tytul: false, idea: s.idea, tekst, slowa: sl.filter(x => policz(x.w)).length, waga });
  }
  // normalizacja: łączny czas = słowa × 60/tempo, pauzy tylko przesuwają czas między porcjami
  const sumaWag = porcje.reduce((a, p) => a + p.waga, 0), sumaSlow = porcje.reduce((a, p) => a + p.slowa, 0);
  const skala = sumaSlow / sumaWag;
  el.innerHTML = `<div class="scena"><div class="fiks"></div><div class="blysk" id="blysk"></div><div class="fiks"></div><div class="gdzie" id="gdzie"></div></div>`;
  const b = $('#blysk', el), gdzie = $('#gdzie', el);
  let biez = 0, uplyw = 0, przecz = 0;
  const pokaz = () => {
    const p = porcje[biez]; if (!p) return;
    gdzie.textContent = `Idea ${p.idea + 1} z ${k.idee.length}`;
    if (p.tytul) { b.className = 'blysk tytul'; b.innerHTML = `<small>Idea ${p.idea + 1}</small>${esc(p.tekst)}`; return; }
    b.className = 'blysk';
    const f = punktFiksacji(p.tekst);
    b.innerHTML = `<span class="l">${esc(p.tekst.slice(0, f))}</span><span class="o">${esc(p.tekst[f])}</span><span class="p">${esc(p.tekst.slice(f + 1))}</span>`;
  };
  b.className = 'blysk tytul'; b.innerHTML = `<small>${idejTxt(k.idee.length)}</small>${esc(k.tytul)}`;
  return {
    wznow() { pokaz(); },
    krok(dt, tempo) {
      uplyw += dt;
      let p = porcje[biez];
      const czas = q => q.waga * skala * 60000 / tempo;
      let zmiana = false;
      while (p && uplyw >= czas(p)) { uplyw -= czas(p); przecz += p.slowa; biez++; p = porcje[biez]; zmiana = true; }
      if (!p) return true;
      if (zmiana) pokaz();
      return false;
    },
    postep() { return biez / porcje.length; },
    przeczytane() { return przecz; },
  };
}

/* ================= pytania ================= */
function ekranPytania(k) {
  const nr = sesja.odpowiedzi.length;
  if (nr >= k.pytania.length) return policzWynik(k);
  document.body.classList.add('pelny');
  const p = k.pytania[nr];
  const pf = p.odpowiedzi.length === 2 && /^prawda\b/i.test(p.odpowiedzi[0]) && /^fałsz\b/i.test(p.odpowiedzi[1]);
  app.innerHTML = `
    <div class="ekran">
      <div class="licznik-pyt">Pytanie ${nr + 1} z ${k.pytania.length}</div>
      <div class="pytanie">${pf ? '<span class="pf">Prawda czy fałsz?</span>' : ''}${esc(p.pytanie)}</div>
      <div class="odpowiedzi">${p.odpowiedzi.map((o, i) => `<button class="odp" data-i="${i}"><span class="lit">${pf ? '' : 'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div id="po"></div>
    </div>`;
  app.querySelectorAll('.odp').forEach(btn => btn.onclick = () => {
    const wyb = Number(btn.dataset.i), ok = wyb === p.poprawna;
    sesja.odpowiedzi.push(ok);
    app.querySelectorAll('.odp').forEach((b, i) => {
      b.disabled = true;
      if (i === p.poprawna) b.classList.add('dobra');
      else if (i === wyb) b.classList.add('zla');
      else b.classList.add('wygaszona');
    });
    const skad = (p.idee || []).map(n => k.idee[n - 1]?.tytul).filter(Boolean);
    $('#po').innerHTML = `
      <div class="wyjasnienie">
        <b>${ok ? 'Dobrze.' : 'Nie tym razem.'}</b>
        ${p.wyjasnienie ? `<p style="margin:.3em 0 0">${esc(p.wyjasnienie)}</p>` : ''}
        ${skad.length ? `<div class="skad">Skąd to: ${skad.map(t => `„${esc(t)}”`).join(', ')}</div>` : ''}
      </div>
      <div class="przyciski"><button class="btn" id="dalej">${nr + 1 < k.pytania.length ? 'Dalej' : 'Zobacz wynik'}</button></div>`;
    $('#dalej').onclick = () => ekranPytania(k);
    $('#dalej').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

function policzWynik(k) {
  const dobre = sesja.odpowiedzi.filter(Boolean).length;
  const zroz = Math.round(100 * dobre / k.pytania.length);
  const efekt = Math.round(sesja.tempoRealne * zroz / 100);
  sesja.wynik = { dobre, zroz, efekt };
  S.sesje.push({
    kartaId: k.id, tytul: k.tytul, data: Date.now(), tryb: sesja.tryb, tempoZadane: sesja.tempo,
    tempoRealne: sesja.tempoRealne, zrozumienie: zroz, efektywne: efekt, czasMs: Math.round(sesja.aktywneMs),
    slowa: sesja.przeczytaneSlowa, slowaKarty: sesja.slowaRazem,
  });
  zapisz();
  idz(`#/wynik/${encodeURIComponent(k.id)}`);
}

/* ================= wynik ================= */
function ekranWynik(k) {
  const w = sesja.wynik, t = tempoTestu();
  const roz = t ? Math.round(100 * (w.efekt - t) / t) : null;
  const sek = Math.round(sesja.aktywneMs / 1000);
  const nastepna = KARTY.find(x => x.id !== k.id && !S.sesje.some(s => s.kartaId === x.id)) || KARTY.find(x => x.id !== k.id);
  const niedoczytane = sesja.przeczytaneSlowa < sesja.slowaRazem * 0.95;
  const ps = k.podsumowanie || {};
  app.innerHTML = `
    <div class="ekran">
      ${rys('wynik', k)}
      <div class="kat">${esc(k.tytul)} · ${esc(k.autor)}</div>
      <div class="wynik-glowny">
        <span class="liczba">${w.efekt}</span><span class="jedn">sł./min</span>
        <div class="podpis">efektywne tempo, czyli tempo × zrozumienie${roz !== null ? ` · <span class="roznica ${roz >= 0 ? 'plus' : ''}">${roz >= 0 ? '+' : ''}${roz}%</span> względem testu (${t})` : ''}</div>
      </div>
      <div class="dwie">
        <div><div class="l">${sesja.tempoRealne}</div><div class="p">sł./min, tempo czytania<br>${Math.floor(sek / 60)} min ${sek % 60} s</div></div>
        <div><div class="l">${w.zroz}%</div><div class="p">zrozumienie<br>${w.dobre} z ${k.pytania.length} dobrze</div></div>
      </div>
      ${niedoczytane ? `<p class="pusto">Przeczytane ${sesja.przeczytaneSlowa} z ${sesja.slowaRazem} słów.</p>` : ''}
      ${ps.teza || ps.punkty?.length ? `
      <div class="wskrocie">
        <h2>W skrócie</h2>
        ${ps.teza ? `<p class="teza">${esc(ps.teza)}</p>` : ''}
        ${ps.punkty?.length ? `<ul>${ps.punkty.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${ps.ruch ? `<div class="ruch"><b>${esc(ps.ruch.etykieta)}:</b> ${esc(ps.ruch.tekst)}</div>` : ''}
      </div>` : ''}
      <div class="przyciski">
        ${nastepna ? `<a class="btn" href="#/karta/${encodeURIComponent(nastepna.id)}">Następna: ${esc(nazwiskoNaOkladke(nastepna.autor))}, ${esc(nastepna.tytul)}</a>` : ''}
        <a class="btn ${nastepna ? 'btn-drugi' : ''}" href="#/postep">Postęp</a>
        <a class="link" href="#/karta/${encodeURIComponent(k.id)}" style="text-align:center">Przeczytaj jeszcze raz</a>
      </div>
    </div>`;
}

/* ================= test tempa ================= */
function tekstTestu() {
  // fragment z biblioteki: idea spoza pierwszej karty, a gdy jest jedna karta — druga idea
  const k = KARTY.length > 1 ? KARTY[1 + Math.floor(Math.random() * (KARTY.length - 1))] : KARTY[0];
  const idea = k.idee.length > 1 ? k.idee[1] : k.idee[0];
  return { idea, zrodlo: `${k.autor}, ${k.tytul}` };
}
function ekranTest() {
  const { idea, zrodlo } = tekstTestu();
  const slowa = policz(idea.akapity.join(' '));
  app.innerHTML = `
    <div class="ekran">
      <a class="wstecz" href="#/">← Wróć</a>
      ${rys('test')}
      <h1>Test tempa</h1>
      <p class="opis">Przeczytasz krótki fragment, ${slowaTxt(slowa)}. Czytaj tak jak zwykle, bez pośpiechu, i zapamiętaj sens. Czas mierzy się sam.</p>
      <div class="dolny-przycisk"><button class="btn" id="start">Start</button></div>
    </div>`;
  document.body.classList.add('pelny');
  $('#start').onclick = () => {
    const t0 = performance.now();
    app.innerHTML = `
      <div class="ekran">
        <div class="test-tekst"><h2>${esc(idea.tytul)}</h2>${idea.akapity.map(a => `<p>${esc(a)}</p>`).join('')}
          <p class="kat" style="margin-top:1.4em">${esc(zrodlo)}</p></div>
        <div class="dolny-przycisk"><button class="btn" id="koniec">Przeczytane</button></div>
      </div>`;
    window.scrollTo(0, 0);
    $('#koniec').onclick = () => {
      const sek = (performance.now() - t0) / 1000;
      const wpm = Math.round(slowa / (sek / 60));
      if (sek < 8 || wpm > 1500) {
        app.innerHTML = `<div class="ekran"><h1>Za szybko</h1><p class="opis">${Math.round(sek)} s na ${slowaTxt(slowa)} to raczej przewijanie niż czytanie. Spróbuj jeszcze raz, swoim zwykłym tempem.</p><button class="btn" id="znowu">Jeszcze raz</button></div>`;
        $('#znowu').onclick = ekranTest; return;
      }
      S.testy.push({ data: Date.now(), wpm, sek: Math.round(sek) });
      const trening = ogranicz(zaokr(wpm * 1.2), TEMPO_MIN, TEMPO_MAX);
      S.ustawienia.tempo = trening; zapisz();
      app.innerHTML = `
        <div class="ekran">
          <div class="kat">Twój wynik</div>
          <div class="wynik-glowny"><span class="liczba">${wpm}</span><span class="jedn">sł./min</span>
            <div class="podpis">${slowaTxt(slowa)} w ${Math.round(sek)} s</div></div>
          <p class="opis">Trening zaczniesz od <b>${trening} sł./min</b>, czyli trochę szybciej niż teraz. Tempo zmienisz suwakiem przy każdej karcie.</p>
          <div class="dolny-przycisk"><a class="btn" href="#/">Do biblioteki</a></div>
        </div>`;
    };
  };
}

/* ================= postęp ================= */
function wykresSVG(punkty, { min, max, kolory, etykiety, linia }) {
  const W = 340, H = 150, L = 34, P = 8, T = 10, B = 22;
  const n = punkty.length;
  const x = i => L + (n === 1 ? (W - L - P) / 2 : i * (W - L - P) / (n - 1));
  const y = v => T + (H - T - B) * (1 - (v - min) / (max - min || 1));
  const siatka = [min, (min + max) / 2, max].map(v => `<line x1="${L}" x2="${W - P}" y1="${y(v)}" y2="${y(v)}" stroke="var(--linia)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join('');
  const serie = kolory.map((kol, s) => {
    const pts = punkty.map((p, i) => [x(i), y(p[s])]);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    return `<path d="${d}" fill="none" stroke="${kol}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` +
      pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${kol}"/>`).join('');
  }).join('');
  const ref = linia != null ? `<line x1="${L}" x2="${W - P}" y1="${y(linia)}" y2="${y(linia)}" stroke="var(--szary)" stroke-dasharray="4 4"/>` : '';
  const podpisy = etykiety.map((e, i) => (n <= 6 || i === 0 || i === n - 1) ? `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${e}</text>` : '').join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${siatka}${ref}${serie}${podpisy}</svg>`;
}
function ekranPostep() {
  const ses = S.sesje.slice(-20), t = tempoTestu();
  const najl = S.sesje.reduce((m, s) => Math.max(m, s.efektywne), 0);
  const kolTempo = getComputedStyle(document.documentElement).getPropertyValue('--tekst').trim() || '#0B1B2E';
  app.innerHTML = `
    <div class="ekran">
      <h1>Postęp</h1>
      <div class="kafle">
        <div><div class="l">${seriaDni()}</div><div class="p">${odm(seriaDni(), 'dzień', 'dni', 'dni')} z rzędu</div></div>
        <div><div class="l">${S.sesje.length}</div><div class="p">${odm(S.sesje.length, 'karta', 'karty', 'kart')} przeczytane</div></div>
        <div><div class="l">${najl || '–'}</div><div class="p">najlepsze tempo efektywne</div></div>
      </div>
      ${ses.length ? `
      <div class="wykres">
        <h2>Tempo</h2>
        <div class="legenda"><span><i style="background:${kolTempo}"></i>czytania</span><span><i style="background:var(--zloto)"></i>efektywne</span>${t ? `<span><i style="border-top:2px dashed var(--szary);height:0"></i>test (${t})</span>` : ''}</div>
        ${(() => { const vals = ses.flatMap(s => [s.tempoRealne, s.efektywne]).concat(t ? [t] : []); return wykresSVG(ses.map(s => [s.tempoRealne, s.efektywne]), { min: Math.max(0, zaokr(Math.min(...vals) - 50, 50)), max: zaokr(Math.max(...vals) + 50, 50), kolory: [kolTempo, 'var(--zloto)'], etykiety: ses.map(s => dataKrotka(s.data)), linia: t }); })()}
      </div>
      <div class="wykres">
        <h2>Zrozumienie</h2>
        <div class="legenda"><span>% dobrych odpowiedzi</span></div>
        ${wykresSVG(ses.map(s => [s.zrozumienie]), { min: 0, max: 100, kolory: ['var(--dobrze)'], etykiety: ses.map(s => dataKrotka(s.data)) })}
      </div>
      <div class="panel"><h2>Historia</h2>
        <ul class="historia">${S.sesje.slice().reverse().slice(0, 30).map(s => `
          <li><div><div class="t">${esc(s.tytul)}</div><div class="d">${dataKrotka(s.data)} · ${s.tryb === 'blysk' ? 'błysk' : 'linijka'} · ${s.tempoRealne} sł./min · ${s.zrozumienie}%</div></div>
          <div class="w">${s.efektywne}</div></li>`).join('')}</ul>
      </div>` : `${rys('pusto')}<p class="pusto">Tu pojawi się wykres po pierwszej przeczytanej karcie.</p><a class="btn" href="#/">Wybierz kartę</a>`}
      ${S.testy.length ? `<p class="pusto">Testy tempa: ${S.testy.map(x => `${dataKrotka(x.data)} ${x.wpm}`).join(' · ')}</p>` : ''}
    </div>`;
}

/* ================= ustawienia ================= */
function ekranUstawienia() {
  const u = S.ustawienia;
  app.innerHTML = `
    <div class="ekran">
      <h1>Ustawienia</h1>
      <div class="ustawienie"><h2>Motyw</h2>
        <div class="segment">${[['auto', 'Jak w telefonie'], ['jasny', 'Jasny'], ['ciemny', 'Ciemny']].map(([v, n]) => `<button data-motyw="${v}" aria-pressed="${u.motyw === v}">${n}</button>`).join('')}</div>
      </div>
      <div class="ustawienie"><h2>Test tempa</h2>
        <p>${tempoTestu() ? `Ostatni wynik: ${tempoTestu()} sł./min.` : 'Jeszcze nie było testu.'}</p>
        <a class="btn btn-drugi" href="#/test">Zmierz tempo jeszcze raz</a>
      </div>
      <div class="ustawienie"><h2>Apka na ekranie telefonu</h2>
        ${zainstalowana() ? '<p>Apka jest zainstalowana. Działa też bez internetu.</p>' : `
        <ol><li>iPhone: otwórz ten adres w Safari, dotknij <b>Udostępnij</b>, potem <b>Do ekranu początkowego</b>.</li>
        <li>Android: w Chrome menu ⋮, potem <b>Zainstaluj aplikację</b>.</li></ol>`}
      </div>
      <div class="ustawienie"><h2>Twoje dane</h2>
        <p>Wyniki zostają w tym telefonie. Plan: ${Dostep.plan}, wszystkie karty otwarte.</p>
        <button class="link" id="kasuj">Usuń wyniki z tego telefonu</button>
      </div>
      <div class="stopka" style="padding-left:0">Fundacja Pięć Plus · <a href="https://5plus.edu.pl">5plus.edu.pl</a></div>
    </div>`;
  app.querySelectorAll('[data-motyw]').forEach(b => b.onclick = () => {
    u.motyw = b.dataset.motyw; zapisz();
    if (u.motyw === 'auto') delete document.documentElement.dataset.motyw; else document.documentElement.dataset.motyw = u.motyw;
    ekranUstawienia();
  });
  $('#kasuj').onclick = () => { if (confirm('Usunąć wszystkie wyniki i testy z tego telefonu?')) { const ust = S.ustawienia; S = domyslne(); S.ustawienia = ust; zapisz(); ekranUstawienia(); } };
}

/* ================= service worker ================= */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const pokazPasek = w => {
      $('#pasek-wersji').hidden = false;
      $('#odswiez').onclick = () => w.postMessage('SKIP_WAITING');
    };
    if (reg.waiting && navigator.serviceWorker.controller) pokazPasek(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) pokazPasek(w); });
    });
  }).catch(() => {});
  let przeladowano = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!przeladowano && !$('#pasek-wersji').hidden) { przeladowano = true; location.reload(); } });
}

/* ================= start ================= */
window.addEventListener('hashchange', trasa);
wczytajKarty().then(trasa).catch(() => {
  app.innerHTML = '<div class="ekran"><h1>Nie udało się wczytać kart</h1><p class="opis">Sprawdź internet i otwórz apkę jeszcze raz.</p></div>';
});
