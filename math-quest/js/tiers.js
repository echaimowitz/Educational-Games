/* Math Quest — difficulty tiers above Expert (stage 3).
 *   Level 4 🏆 Master: an Expert question with no hints allowed.
 *   Level 5 👑 Legend: a two-part combo. Solve two Expert questions and enter part ① + part ②
 *                      (no hints). Topics whose answers are choices fall back to Master style.
 * Load after the question files. It wraps MQ.Q.generate, so every mode can use levels 4–5. */
(function () {
  'use strict';
  const MQ = window.MQ, Q = MQ.Q, base = Q.generate;
  const { gcd, fmt, fracHTML, num, frac } = Q.h;

  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  // add two answers of kind num/frac; returns null when they can't be combined cleanly
  function addAnswers(a, b) {
    if (a.kind === 'num' && b.kind === 'num') {
      if (!!a.money !== !!b.money) return null;
      const v = a.value + b.value, d = Math.max(decimals(a.value), decimals(b.value));
      const ans = num(Number(v.toFixed(Math.max(d, 0) + 2)), Math.max(a.tol, b.tol) * 2);
      if (a.money) ans.money = true;
      return ans;
    }
    const toF = (x) => (x.kind === 'frac' ? [x.n, x.d] : isInt(x.value) ? [Math.round(x.value), 1] : null);
    const fa = toF(a), fb = toF(b);
    if (!fa || !fb || (a.money || b.money)) return null;
    const n = fa[0] * fb[1] + fb[0] * fa[1], d = fa[1] * fb[1], g = gcd(n, d) || 1;
    return frac(n / g, d / g, false);
  }
  const decimals = (x) => (String(x).split('.')[1] || '').length;
  const show = (a) => (a.kind === 'frac' ? fracHTML(a.n, a.d) : a.money ? '$' + a.value.toFixed(2) : fmt(a.value));

  Q.generate = function (topic, level, seen, grade) {
    if (level < 4) return base(topic, level, seen, grade);
    if (level === 4) {
      const q = base(topic, 3, seen, grade);
      return Object.assign({}, q, { noHint: true, tier: 4, topic, level: 4 });
    }
    // Legend: find two numeric Expert questions that can be added
    for (let t = 0; t < 12; t++) {
      const q1 = base(topic, 3, seen, grade);
      if (q1.a.kind === 'choice') continue;
      for (let u = 0; u < 6; u++) {
        const q2 = base(topic, 3, seen, grade);
        if (q2.a.kind === 'choice' || q2.q === q1.q) continue;
        const a = addAnswers(q1.a, q2.a);
        if (!a) continue;
        return {
          q: `<div class="combo-head">👑 <b>Legend combo!</b> Solve both parts, then type <b>① + ②</b>.</div><div class="combo-part"><span class="combo-n">①</span>${q1.q}</div><div class="combo-part"><span class="combo-n">②</span>${q2.q}</div>`,
          a, noHint: true, tier: 5, topic, level: 5,
          hint: `① ${q1.hint} ② ${q2.hint}`,
          explain: `① = ${show(q1.a)} (${q1.explain}) ② = ${show(q2.a)} (${q2.explain}) So ① + ② = ${show(a)}.`,
          parts: [q1, q2],
        };
      }
    }
    const q = base(topic, 3, seen, grade);
    return Object.assign({}, q, { noHint: true, tier: 5, topic, level: 5 });
  };
  MQ.Tiers = { addAnswers };
})();
