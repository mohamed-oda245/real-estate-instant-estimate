// The formula. Every number below is a PLACEHOLDER, invented by the5vs. None of them comes from Egypt Best Properties.
// Replace each with the office's own figure. Prices in EGP.
const FORMULA = {
  basePerM2: { newcairo: 40000, zayed: 36000, newcapital: 28000, october: 30000, eastcairo: 32000 },   // EGP per m2, PLACEHOLDER
  typeFactor: { apartment: 1.0, townhouse: 1.2, villa: 1.4 },                      // PLACEHOLDER
  conditionFactor: { finished: 1.0, semi: 0.88, core: 0.75 },                      // PLACEHOLDER
  rangePct: 0.10,   // low = estimate * 0.90, high = estimate * 1.10
  minM2: 40, maxM2: 600,
  roundTo: 50000    // results are rounded to the nearest 50,000 EGP
};
function estimate(input, f) {
  f = f || FORMULA;
  const { area, type, condition } = input, size = Number(input.size);
  if (!(area in f.basePerM2)) return { error: "area" };
  if (!(type in f.typeFactor)) return { error: "type" };
  if (!(condition in f.conditionFactor)) return { error: "condition" };
  if (!Number.isFinite(size) || size < f.minM2 || size > f.maxM2) return { error: "size" };
  const perM2 = f.basePerM2[area], tf = f.typeFactor[type], cf = f.conditionFactor[condition];
  const mid = size * perM2 * tf * cf;
  const r = v => Math.round(v / f.roundTo) * f.roundTo;
  return { size, perM2, tf, cf, mid, low: r(mid * (1 - f.rangePct)), high: r(mid * (1 + f.rangePct)) };
}
if (typeof module !== "undefined") module.exports = { FORMULA, estimate };
