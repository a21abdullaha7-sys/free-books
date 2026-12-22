/* بحث عربي/إنجليزي يتحمل الأخطاء: كلمة كاملة، بداية كلمة، خطأ إملائي، ثم تشابه النطق بين العربي واللاتيني. */
(function (g) {
  const norm = s => (s || "").toLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه").replace(/گ/g, "ك").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/['’`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const isAr = s => /[\u0600-\u06ff]/.test(s);
  const stem = w => isAr(w) && w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, "") : w;
  const STOP = new Set("the a an of and in on و في من على كتاب رواية".split(" "));
  const toks = s => norm(s).split(" ").filter(Boolean).map(stem);
  const A = { "ب": "b", "پ": "b", "ت": "t", "ط": "t", "د": "t", "ض": "t", "ث": "s", "س": "s", "ص": "s", "ز": "s", "ذ": "s", "ظ": "s", "ش": "x", "تش": "x", "ج": "j", "غ": "j", "ك": "k", "ق": "k", "ف": "f", "ڤ": "f", "ل": "l", "ر": "r", "م": "m", "ن": "n", "ه": "h", "ح": "h", "خ": "k" };
  // هيكل نطقي: الحروف الساكنة بس، بفئات مشتركة بين اللغتين
  function skel(w) {
    let r = "";
    if (isAr(w)) { w = w.replace(/تش/g, "ش"); for (const c of w) r += A[c] || ""; }
    else {
      w = w.replace(/sch|tch|sh|ch/g, "X").replace(/ph/g, "f").replace(/th/g, "t").replace(/ck/g, "k").replace(/gh/g, "g").replace(/x/g, "ks").replace(/c(?=[eiy])/g, "s");
      for (const c of w) r += ({ X: "x", b: "b", p: "b", t: "t", d: "t", s: "s", z: "s", j: "j", g: "j", k: "k", c: "k", q: "k", f: "f", v: "f", l: "l", r: "r", m: "m", n: "n", h: "h" })[c] || "";
    }
    return r.replace(/(.)\1+/g, "$1");
  }
  // مسافة التعديل مع التبديل (ناوقف لما تتعدى الحد)
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < lo) lo = c[j];
      }
      if (lo > max) return max + 1; p2 = p; p = c;
    }
    return p[b.length];
  }
  const KIND = { book: "كتاب كتب book" };
  class Search {
    constructor(items) {
      this.items = items; this.voc = new Map(); this.full = [];
      const add = (w, i, f) => { if (!w) return; let m = this.voc.get(w); if (!m) this.voc.set(w, m = new Map()); if ((m.get(i) || 0) < f) m.set(i, f); };
      items.forEach((x, i) => {
        for (const w of toks((x.ar || "") + " " + (x.en || ""))) add(w, i, STOP.has(w) ? 1 : 10);
        for (const w of toks((x.a || "") + " " + (x.x || ""))) add(w, i, 6);
        for (const w of toks((x.g || []).join(" ") + " " + (x.c || []).join(" ") + " " + KIND[x.t] + " " + (x.y || ""))) add(w, i, 2);
        this.full[i] = [norm(x.ar), norm(x.en)];
      });
      this.words = [...this.voc.keys()].map(w => ({ w, k: skel(w), a: isAr(w) }));
    }
    match(t) {
      const out = new Map(), put = (w, s) => { for (const [i, f] of this.voc.get(w)) { const v = f * s; if ((out.get(i) || 0) < v) out.set(i, v); } };
      const max = t.length < 4 ? 0 : t.length < 7 ? 1 : 2, k = skel(t), a = isAr(t), num = /^\d+$/.test(t);
      for (const { w, k: wk, a: wa } of this.words) {
        if (w === t) put(w, 1);
        else if (num) continue;
        else if (t.length > 1 && w.startsWith(t)) put(w, .55 + .35 * t.length / w.length);
        else if (t.length > 3 && w.includes(t)) put(w, .4);
        else if (max && w.length > 3 && wa === a) { const d = dist(t, w, max); if (d <= max) put(w, d === 1 ? .6 : .38); else if (w.length > t.length + 1 && t.length > 4 && dist(t, w.slice(0, t.length), 1) <= 1) put(w, .35); }
        else if (wa !== a && k.length > 2 && wk.length > 2) { if (k === wk) put(w, .5); else if (k.length > 3 && dist(k, wk, 1) <= 1) put(w, .25); }
      }
      return out;
    }
    query(q, limit) {
      const nq = norm(q), all = toks(q); let T = all.filter(w => !STOP.has(w)); if (!T.length) T = all; if (!T.length) return [];
      const S = new Map(), H = new Map();
      for (const t of T) for (const [i, v] of this.match(t)) { S.set(i, (S.get(i) || 0) + v); H.set(i, (H.get(i) || 0) + 1); }
      const best = Math.max(0, ...H.values()), need = Math.max(1, Math.min(best, Math.ceil(T.length * .6))), r = [];
      for (const [i, v] of S) {
        if (H.get(i) < need) continue; let s = v * (H.get(i) / T.length) ** 2; const f = this.full[i], x = this.items[i];
        if (f[0] === nq || f[1] === nq) s += 25; else if ((f[0] && f[0].startsWith(nq)) || (f[1] && f[1].startsWith(nq))) s += 8;
        r.push([s + Math.min(x.pop || 0, 60) / 25 + (x.min >= 40 ? .5 : 0), i]);
      }
      r.sort((a, b) => b[0] - a[0]); const top = r.length ? r[0][0] : 0;
      return r.filter(z => z[0] > top * .22).slice(0, limit || 400).map(z => this.items[z[1]]);
    }
  }
  g.FreeSearch = Search; if (typeof module !== "undefined") module.exports = Search;
})(typeof window !== "undefined" ? window : globalThis);
