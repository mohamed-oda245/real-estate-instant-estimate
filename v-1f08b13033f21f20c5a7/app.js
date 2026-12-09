const KEY = "estStarter.lang.v1";
const $ = id => document.getElementById(id);
const cur = () => document.documentElement.lang === "ar" ? "ar" : "en";
const fmt = n => new Intl.NumberFormat("en-US").format(n);   // Western digits in both languages, on purpose
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
let last = null;
function render() {
  const s = STRINGS[cur()], err = $("err");
  err.textContent = ""; $("lead-result").textContent = "";
  if (!last) { $("result").hidden = true; return; }
  if (last.error) { $("result").hidden = true; err.textContent = fill(s["err.size"], { min: FORMULA.minM2, max: FORMULA.maxM2 }); return; }
  const r = last.r, f = last.f;
  $("range").textContent = fill(s["res.range"], { low: fmt(r.low), high: fmt(r.high) });
  const li = [fill(s["res.l1"], { area: s["area." + f.area], perM2: fmt(r.perM2) }), fill(s["res.l2"], { size: r.size }), fill(s["res.l3"], { type: s["type." + f.type], tf: r.tf }), fill(s["res.l4"], { cond: s["cond." + f.condition], cf: r.cf }), fill(s["res.l5"], { mid: fmt(Math.round(r.mid)) })];
  $("steps").innerHTML = ""; li.forEach(t => { const e = document.createElement("li"); e.textContent = t; $("steps").appendChild(e); });
  $("result").hidden = false;
}
function apply(lang) {
  const s = STRINGS[lang];
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; document.title = s.title;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = s[el.dataset.i18n]; });
  try { localStorage.setItem(KEY, lang); } catch (e) {}
  render();
}
$("lang-toggle").addEventListener("click", () => apply(cur() === "ar" ? "en" : "ar"));
$("est").addEventListener("submit", e => {
  e.preventDefault(); const f = e.target;
  const input = { area: f.area.value, type: f.type.value, condition: f.condition.value, size: f.size.value };
  const r = estimate(input);
  last = r.error ? { error: r.error } : { r, f: input };
  render();
});
$("lead").addEventListener("submit", e => {
  e.preventDefault(); const s = STRINGS[cur()], phone = e.target.phone.value.trim();
  $("lead-result").textContent = phone ? fill(s["lead.done"], { phone }) : s["lead.missing"];
});
let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
apply(saved === "ar" ? "ar" : "en");
