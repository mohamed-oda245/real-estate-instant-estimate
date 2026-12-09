// Run: node test/check.js   (no dependencies)
const fs = require("fs"), path = require("path"), d = f => fs.readFileSync(path.join(__dirname, "../demo", f), "utf8");
const { STRINGS } = require("../demo/i18n.js"), { FORMULA, estimate } = require("../demo/formula.js");
const html = d("index.html"), css = d("style.css"), app = d("app.js"), frm = d("formula.js");
let n = 0, fail = 0;
const check = (name, ok, detail) => { n++; if (!ok) fail++; console.log((ok ? "PASS " : "FAIL ") + name + (ok || !detail ? "" : " -> " + detail)); };
const near = (a, b) => Math.abs(a - b) < 1e-6;

// formula
let r = estimate({ area: "newcairo", type: "apartment", condition: "finished", size: 100 });
check("worked example: 100 m2 apartment, finished, New Cairo -> middle 3,800,000", near(r.mid, 3800000), r.mid);
check("range is 10% either side, rounded to 50,000: 3,400,000 to 4,200,000", r.low === 3400000 && r.high === 4200000, r.low + "-" + r.high);
r = estimate({ area: "maadi", type: "villa", condition: "semi", size: 250 });
check("villa, semi-finished, Maadi 250 m2: 45,000 x 250 x 1.35 x 0.88 = 13,365,000", near(r.mid, 13365000), r.mid);
check("low is always below high", ["newcairo", "zayed", "maadi", "nasrcity"].every(a => { const x = estimate({ area: a, type: "duplex", condition: "core", size: 40 }); return x.low < x.high; }));
check("a bigger size never gives a lower price", estimate({ area: "zayed", type: "apartment", condition: "finished", size: 150 }).mid > estimate({ area: "zayed", type: "apartment", condition: "finished", size: 149 }).mid);
check("better condition never gives a lower price", estimate({ area: "zayed", type: "apartment", condition: "finished", size: 90 }).mid >= estimate({ area: "zayed", type: "apartment", condition: "semi", size: 90 }).mid && estimate({ area: "zayed", type: "apartment", condition: "semi", size: 90 }).mid >= estimate({ area: "zayed", type: "apartment", condition: "core", size: 90 }).mid);
check("size below minimum is rejected", estimate({ area: "maadi", type: "apartment", condition: "finished", size: 39 }).error === "size");
check("size above maximum is rejected", estimate({ area: "maadi", type: "apartment", condition: "finished", size: 601 }).error === "size");
check("blank, text and negative sizes are rejected", ["", "abc", "-50", "0", "NaN"].every(v => estimate({ area: "maadi", type: "apartment", condition: "finished", size: v }).error === "size"));
check("boundary sizes 40 and 600 are accepted", !estimate({ area: "maadi", type: "apartment", condition: "finished", size: 40 }).error && !estimate({ area: "maadi", type: "apartment", condition: "finished", size: 600 }).error);
check("unknown area, type or condition is rejected", estimate({ area: "x", type: "apartment", condition: "finished", size: 100 }).error === "area" && estimate({ area: "maadi", type: "x", condition: "finished", size: 100 }).error === "type" && estimate({ area: "maadi", type: "apartment", condition: "x", size: 100 }).error === "condition");
check("every option in the page has a price in the formula", [...html.matchAll(/<option value="(\w+)"/g)].map(m => m[1]).every(v => v in FORMULA.basePerM2 || v in FORMULA.typeFactor || v in FORMULA.conditionFactor));
check("the formula file says its figures are sample figures", /SAMPLE/.test(frm));

// copy
const en = Object.keys(STRINGS.en), ar = Object.keys(STRINGS.ar);
check("English and Arabic have the same keys", en.length === ar.length && en.every(k => k in STRINGS.ar));
const used = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
check("every key used in the page exists in both languages", used.every(k => k in STRINGS.en && k in STRINGS.ar));
const lab = [...Object.keys(FORMULA.basePerM2).map(k => "area." + k), ...Object.keys(FORMULA.typeFactor).map(k => "type." + k), ...Object.keys(FORMULA.conditionFactor).map(k => "cond." + (k === "semi" ? "semi" : k))];
check("every formula key has a label in both languages", lab.every(k => k in STRINGS.en && k in STRINGS.ar), lab.filter(k => !(k in STRINGS.en)).join(","));
const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
check("placeholders match between English and Arabic for every string", en.every(k => ph(STRINGS.en[k]) === ph(STRINGS.ar[k])), en.filter(k => ph(STRINGS.en[k]) !== ph(STRINGS.ar[k])).join(","));
check("both languages say sample figures and not a valuation", /not a valuation/.test(STRINGS.en.banner) && /sample figures/.test(STRINGS.en["res.caveat"]) && /ليس تقييمًا/.test(STRINGS.ar.banner) && /تجريبية/.test(STRINGS.ar["res.caveat"]));
check("both languages say the office is not real", /Not a real property office/.test(STRINGS.en.footer) && /ليس مكتب عقارات حقيقيًا/.test(STRINGS.ar.footer));
check("both lead forms say nothing is sent", /sends nothing/.test(STRINGS.en["lead.note"]) && /لا يرسل شيئًا/.test(STRINGS.ar["lead.note"]));

// code
check("CSS uses logical properties only (no left/right)", !/(margin|padding)-(left|right)|\b(left|right)\s*:|text-align\s*:\s*(left|right)|border-(left|right)/.test(css));
check("no external URLs", !/https?:\/\//.test(html + css + app + frm));
check("nothing is sent: no fetch, XHR, beacon or form action", !/fetch\(|XMLHttpRequest|sendBeacon|action=/.test(html + app));
check("size and phone inputs are forced left to right", /name="size"[^>]*dir="ltr"/.test(html) && /name="phone"[^>]*dir="ltr"/.test(html));
console.log(`\n${n - fail}/${n} checks pass`); process.exit(fail ? 1 : 0);
