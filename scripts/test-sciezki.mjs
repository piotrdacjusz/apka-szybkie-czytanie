// npm run test:sciezka [-- <adres>] — cała ścieżka w emulacji iPhone 13, headless:
// test tempa → karta w trybie linijka (do końca) → pytania → wynik → ta sama karta w trybie błysk → pytania → wynik → postęp.
// Zrzuty (deviceScaleFactor 1) do docs/zrzuty/. Kończy się kodem 1 przy błędzie konsoli albo braku elementu.
import path from 'node:path';
import fs from 'node:fs';
import { chromium, devices } from './pw.mjs';

const URL_ = process.argv[2] || 'https://piotrdacjusz.github.io/apka-szybkie-czytanie/';
const ZRZUTY = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'docs', 'zrzuty');
const MOTYW = process.env.MOTYW || 'light';
fs.mkdirSync(ZRZUTY, { recursive: true });
const bledy = [];
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, colorScheme: MOTYW, locale: 'pl-PL' });
const p = await ctx.newPage();
p.on('console', m => { if (m.type() === 'error') bledy.push(`console: ${m.text()}`); });
p.on('pageerror', e => bledy.push(`pageerror: ${e.message}`));
p.on('requestfailed', r => bledy.push(`request: ${r.url()} ${r.failure()?.errorText}`));
p.on('dialog', d => d.accept());
const zrzut = async (nazwa, pelny = false) => { await p.waitForTimeout(400); await p.screenshot({ path: path.join(ZRZUTY, `${nazwa}.png`), fullPage: pelny }); log('zrzut', nazwa); };

try {
  await p.goto(URL_, { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  await zrzut('00-start-pierwszy-raz');

  // 1. test tempa
  await p.click('a[href="#/test"]');
  await p.click('#start');
  await p.waitForTimeout(25000);
  await p.click('#koniec');
  const tempo = await p.textContent('.wynik-glowny .liczba');
  log('test tempa:', tempo, 'sł./min');
  await zrzut('01-test-tempa-wynik');
  await p.click('a[href="#/"]');
  await p.waitForSelector('.pozycja');
  await zrzut('02-biblioteka');

  for (const tryb of ['linijka', 'blysk']) {
    await p.click('.pozycja >> nth=0');
    await p.waitForSelector('#czytaj');
    await p.click(`[data-tryb="${tryb}"]`);
    await p.$eval('#tempo', el => { el.value = 900; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); });
    if (tryb === 'linijka') await zrzut('03-karta-przed-czytaniem', true);
    await p.click('#czytaj');
    await p.waitForSelector('#scena-czytania', { state: 'attached' });
    await p.mouse.click(195, 420); // start
    await p.waitForTimeout(tryb === 'linijka' ? 12000 : 9000);
    await zrzut(tryb === 'linijka' ? '04-czytanie-linijka' : '05-czytanie-blysk');
    if (tryb === 'linijka') {
      // do końca tekstu (782 sł. przy 900 sł./min ≈ 52 s)
      await p.waitForSelector('.licznik-pyt', { timeout: 90000 });
    } else {
      await p.mouse.click(195, 420); // pauza
      await p.waitForSelector('#pauza.widoczna');
      await zrzut('06-pauza-blysk');
      await p.click('#do-pytan');
      await p.waitForSelector('.licznik-pyt');
    }
    // pytania: pierwsze dobrze/źle na zmianę
    for (let i = 0; ; i++) {
      if (!(await p.$('.licznik-pyt'))) break;
      await p.click(`.odp >> nth=${i % 2}`);
      await p.waitForSelector('#dalej');
      if (tryb === 'linijka' && i === 0) await zrzut('07-pytanie-wyjasnienie');
      await p.click('#dalej');
      await p.waitForTimeout(150);
    }
    await p.waitForSelector('.wynik-glowny');
    const w = await p.$$eval('.wynik-glowny .liczba, .dwie .l', e => e.map(x => x.textContent));
    log(`${tryb}: efektywne ${w[0]}, tempo ${w[1]}, zrozumienie ${w[2]}`);
    if (tryb === 'linijka') await zrzut('08-wynik', true);
    await p.goto(URL_ + '#/');
    await p.waitForSelector('.pozycja');
  }
  await p.click('a[href="#/postep"]');
  await p.waitForSelector('.wykres svg');
  await zrzut('09-postep', true);
  // offline: apka i karty z pamięci service workera
  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.kafle', { timeout: 8000 });
  log('offline: OK');
  await ctx.setOffline(false);
} catch (e) {
  bledy.push(`krok: ${e.message.split('\n')[0]}`);
  await p.screenshot({ path: path.join(ZRZUTY, 'blad.png') }).catch(() => {});
}
await b.close();
const istotne = bledy.filter(x => !/request: .*(net::ERR_INTERNET_DISCONNECTED)/.test(x));
console.log(istotne.length ? `\nBŁĘDY (${istotne.length}):\n` + istotne.join('\n') : '\nŚCIEŻKA OK, zero błędów konsoli');
process.exitCode = istotne.length ? 1 : 0;
