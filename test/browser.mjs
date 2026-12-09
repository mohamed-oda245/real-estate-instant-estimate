// Real-browser check. node test/browser.mjs <url>; needs puppeteer-core and Chrome (CHROME=/path).
import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'http://localhost:8000/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
let fail = 0; const ok = (n, c, d) => { if (!c) fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' -> ' + d)); };
for (const w of [390, 1280]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: 900 });
  await p.goto(url, { waitUntil: 'networkidle2' });
  const t = s => p.$eval(s, e => e.textContent);
  const ov = () => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  ok(`${w}: result hidden before any input`, await p.$eval('#result', e => e.hidden));
  await p.select('select[name=area]', 'newcairo'); await p.select('select[name=type]', 'apartment'); await p.select('select[name=condition]', 'finished');
  await p.$eval('input[name=size]', e => e.value = ''); await p.type('input[name=size]', '100'); await p.click('#est button');
  const range = await t('#range'); ok(`${w}: worked example shows 3,400,000 to 4,200,000`, range === '3,400,000 to 4,200,000 EGP', range);
  const steps = await p.$$eval('#steps li', l => l.map(x => x.textContent));
  ok(`${w}: five reasoning lines shown, with the formula numbers`, steps.length === 5 && /38,000/.test(steps[0]) && /100 m2/.test(steps[1]) && /3,800,000/.test(steps[4]), steps.join(' | '));
  ok(`${w}: not-a-valuation caveat visible`, /not a valuation/.test(await t('#result .note')));
  ok(`${w}: no horizontal overflow (en, result open)`, await ov());
  await p.click('#lang-toggle');
  const ar = await p.evaluate(() => ({ dir: document.documentElement.dir, range: document.getElementById('range').textContent, step0: document.querySelector('#steps li').textContent }));
  ok(`${w}: Arabic rtl, same numbers, result kept`, ar.dir === 'rtl' && /3,400,000/.test(ar.range) && /4,200,000/.test(ar.range) && /[\u0600-\u06FF]/.test(ar.step0), JSON.stringify(ar));
  ok(`${w}: no horizontal overflow (ar, result open)`, await ov());
  await p.screenshot({ path: `/downloads/est-ar-${w}.png`, fullPage: true });
  await p.type('input[name=phone]', '0100 111 2222'); await p.click('#lead button');
  const lead = await t('#lead-result'); ok(`${w}: callback shows prepared, not sent`, /لم يُرسل/.test(lead) && /0100 111 2222/.test(lead), lead);
  await p.click('#lang-toggle');
  await p.$eval('input[name=size]', e => e.value = ''); await p.type('input[name=size]', '5'); await p.click('#est button');
  ok(`${w}: size 5 gives an error and hides the old result`, /between 40 and 600/.test(await t('#err')) && await p.$eval('#result', e => e.hidden), await t('#err'));
  await p.$eval('input[name=size]', e => e.value = ''); await p.type('input[name=size]', '250'); await p.select('select[name=area]', 'maadi'); await p.select('select[name=type]', 'villa'); await p.select('select[name=condition]', 'semi'); await p.click('#est button');
  const r2 = await t('#range'); ok(`${w}: villa example shows 12,050,000 to 14,700,000`, r2 === '12,050,000 to 14,700,000 EGP', r2);
  await p.screenshot({ path: `/downloads/est-en-${w}.png`, fullPage: true });
  await p.close();
}
await b.close(); console.log(fail ? 'FAILED' : 'ALL PASS'); process.exit(fail ? 1 : 0);
