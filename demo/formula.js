// The formula. Every number below is a SAMPLE figure, invented for this demo.
// An office replaces them with its own before use. Prices in EGP.
const FORMULA = {
  basePerM2: { newcairo: 38000, zayed: 34000, maadi: 45000, nasrcity: 26000 },   // EGP per m2, sample
  typeFactor: { apartment: 1.0, duplex: 1.15, villa: 1.35 },                       // sample
  conditionFactor: { finished: 1.0, semi: 0.88, core: 0.75 },                      // sample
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
