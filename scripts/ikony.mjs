// Generuje ikony PWA do site/ikony/ (node scripts/ikony.mjs). Znak: trzy linijki tekstu, złota kreska prowadzi wzrok.
import path from 'node:path';
import { chromium } from './pw.mjs';
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'site', 'ikony');
const znak = (s, pad) => `<html><body style="margin:0"><div style="width:${s}px;height:${s}px;background:#073462;position:relative">
  <div style="position:absolute;left:${pad}%;right:${pad}%;top:50%;transform:translateY(-50%)">
    <div style="height:${s*0.075}px;background:#fff;opacity:.35;border-radius:${s*0.04}px;width:100%"></div>
    <div style="height:${s*0.075}px;background:#fff;border-radius:${s*0.04}px;width:86%;margin-top:${s*0.075}px"></div>
    <div style="height:${s*0.032}px;background:#FEAC32;border-radius:${s*0.02}px;width:62%;margin-top:${s*0.03}px"></div>
    <div style="height:${s*0.075}px;background:#fff;opacity:.8;border-radius:${s*0.04}px;width:70%;margin-top:${s*0.06}px"></div>
  </div></div></body></html>`;
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage({ deviceScaleFactor: 1 });
for (const [plik, s, pad] of [['ikona-192.png', 192, 20], ['ikona-512.png', 512, 20], ['ikona-maskable-512.png', 512, 27], ['apple-touch-icon.png', 180, 20]]) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(znak(s, pad));
  await p.screenshot({ path: path.join(OUT, plik), clip: { x: 0, y: 0, width: s, height: s } });
}
await b.close(); console.log('ikony gotowe:', OUT);
