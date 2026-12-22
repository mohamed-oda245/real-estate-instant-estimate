# Instant price range for a property office (starter)

[![tests](https://github.com/mohamed-oda245/real-estate-instant-estimate/actions/workflows/tests.yml/badge.svg)](https://github.com/mohamed-oda245/real-estate-instant-estimate/actions/workflows/tests.yml)

A page a property office can put on its own site. A visitor picks area, property type, size and condition, and gets a **price range with the arithmetic shown**. They can then leave a phone number for the exact figure.

**Live demo:** https://mohamed-oda245.github.io/real-estate-instant-estimate/demo/

Built by [the5vs](https://mohamed-oda245.github.io/the5vs-work/). English and Arabic (right to left). Plain HTML, CSS and JavaScript, no build step, no network calls.

## What this is, and is not

It is a range from a stated formula. It is **not a valuation**. The page says so in both languages and lists what it ignores: the street, floor, view, finishing quality, the building and the market this month.

## What is invented

Everything. The office, the four areas' base prices per m2, the type factors and the condition factors are **sample figures** written for this demo. They are not market data and should not be quoted. An office replaces them with its own in `demo/formula.js` before using the page.

## The formula

```
middle = size (m2) x base price per m2 (area) x type factor x condition factor
range  = middle - 10%  to  middle + 10%, each rounded to the nearest 50,000 EGP
```

Sample figures: New Cairo 38,000, Sheikh Zayed 34,000, Maadi 45,000, Nasr City 26,000 EGP per m2. Type: apartment 1.00, duplex 1.15, villa 1.35. Condition: finished 1.00, semi-finished 0.88, core and shell 0.75. Size must be 40 to 600 m2, otherwise the page asks for a size in range instead of guessing.

Worked example (also a test): 100 m2 apartment, finished, New Cairo: 100 x 38,000 = 3,800,000, so the range is 3,400,000 to 4,200,000 EGP.

## What it does not do

- The callback form sends nothing and stores nothing. It only shows "prepared, not sent". A real office needs a backend, a WhatsApp link or a form service.
- No live market data, no listings, no map.
- A flat 10% band is a choice, not a statistical interval.
- Numbers are shown with Western digits in both languages, on purpose.
- Arabic copy has not been read by a native speaker.
- Tested in headless Chrome at 390 and 1280 px wide. Not tested in Safari or on real phones.

## Tests

```
node test/check.js                              # 24 checks, no dependencies
node test/browser.mjs http://localhost:8000/    # 20 real-browser checks, needs puppeteer-core and Chrome
```

`.github/workflows/tests.yml` runs `check.js` on every push: 24 checks, no dependencies. The suite was shown to fail before the badge went up: widening the range from 10% either side to 50% failed the worked example, which then read 1,900,000 to 5,700,000 instead of 3,400,000 to 4,200,000.

`check.js` covers the formula (worked examples, ranges, monotonic size and condition, boundaries 40 and 600, blank, text and negative sizes, unknown options), copy parity between languages, placeholders, the disclaimers in both languages, logical CSS, and no external requests or sending. `browser.mjs` drives the page at 390 and 1280: picks options, checks the displayed range and the five reasoning lines, the language switch keeping the result, the size error, the callback result, and no horizontal overflow.

Serve with `cd demo && python3 -m http.server 8000`.
