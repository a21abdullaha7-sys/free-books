"use strict";
/* تجارب مكتبة A21: كتاب مجهول، رف الكتب الحي، وأجواء القراءة */
window.LIVE_SITE = (A, L) => {
  const { app, esc, card, cover, name, store, HUE } = A, { $, N } = L, has = (w, g) => (w.g || []).includes(g);
  const BOOK = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M24 12c-5-3.500-11-4.500-18-4.500V37c7 0 13 1 18 4.500C29 38 35 37 42 37V7.500c-7 0-13 1-18 4.500zm0 0v29M31 17l5-1M31 23l5-1M12 16l5 1M12 22l5 1"/></svg>';
  let blind = { lang: "ar", w: null, n: 0 }, turn = 0;

  /* كتاب مجهول: تقرا مقطع قبل ما تعرف الاسم ولا الغلاف */
  async function secret() {
    document.title = "كتاب مجهول | مكتبة A21"; const me = ++turn;
    app.innerHTML = `<section class="bl"><h1>كتاب مجهول</h1><p>اقرأ مقطع قبل ما تعرف الاسم والمؤلف. إذا شدّك، اكشف الغلاف.</p><div class="bl-l"><button class="btn" data-l="ar" aria-pressed="${blind.lang === "ar"}">نص عربي</button><button class="btn" data-l="en" aria-pressed="${blind.lang === "en"}">نص إنجليزي</button></div><div class="bl-s"><div class="bl-c"><article class="bl-f"><p class="load">نفتح كتاب من الرف…</p></article><div class="bl-b"></div></div></div><div class="acts bl-a"><button class="btn p" id="rv" disabled>اكشف الكتاب</button><button class="btn" id="nx">كتاب ثاني</button></div></section>`;
    app.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { blind.lang = b.dataset.l; secret() }); $("#nx").onclick = () => { L.blip(300, .12, "triangle"); secret() };
    let g; try { g = await next(blind.lang) } catch { if (me === turn) $(".bl-f").innerHTML = '<p class="load">ما قدرنا نفتح كتاب من المصدر الحين. جرّب «كتاب ثاني».</p>'; return }
    if (me !== turn) { ready[blind.lang] ||= Promise.resolve(g); return }
    const { x, c, t } = g, f = $(".bl-f"); f.dir = x.lang === "ar" ? "rtl" : "ltr"; f.lang = x.lang; f.innerHTML = `<p>${esc(t)}</p>`; $(".bl-b").innerHTML = `<div class="bl-v">${cover(x)}</div><div><h2><bdi>${esc(name(x))}</bdi></h2><p><bdi>${esc(x.a || "")}</bdi></p><small>${esc((x.g || []).slice(0, 3).join("، "))}</small><div class="acts"><a class="btn p" href="#/r/${esc(x.id)}?c=${c}">كمّل من هالفصل</a><a class="btn" href="#/w/${esc(x.id)}">صفحة الكتاب</a></div></div>`; $(".bl-b").inert = true;
    const rv = $("#rv"); rv.disabled = false; rv.onclick = () => { $(".bl-c").classList.add("fl"); $(".bl-b").inert = false; $(".bl-f").setAttribute("aria-hidden", "true"); rv.disabled = true; L.blip(420, .3, "triangle", .06, 840); L.did("blind"); const r = $(".bl-c").getBoundingClientRect(); setTimeout(() => L.burst(r.left + r.width / 2, r.top + r.height / 2, 22), 450) };
    ready[blind.lang] ||= race(blind.lang); ready[blind.lang].catch(() => {});
  }
  /* المصدر أحياناً بطيء: نطلب ثلاث كتب ونعرض أول واحد يوصل، ونجهز اللي بعده */
  const ready = {}, next = l => { const r = ready[l]; delete ready[l]; return r ? r.catch(() => race(l)) : race(l) };
  async function one(l) {
    const pool = A.IDX().filter(w => w.rd && w.lang === l && !has(w, "دين") && !has(w, "علوم وطب") && !has(w, "لغة ونحو") && !(has(w, "أطفال وناشئة") && w.lang === "en")).slice(0, 400);
    for (let k = 0; k < 4; k++) {
      const x = L.pickN(pool, 1)[0]; if (!x) break;
      try { const S = await A.book(await A.one(x.id)), c = S.n < 3 ? 0 : 1 + Math.floor(Math.random() * Math.min(S.n - 1, 12)), G = (await S.blocks(c)).filter(p => !p.h && p.t.length > 220 && p.t.length < 900 && !/[\[\]{}|]|ISBN|http/.test(p.t) && !(x.a && p.t.includes(x.a)) && !p.t.includes(name(x))); if (G.length > 1) return { x, c, t: L.pickN(G.slice(0, 14), 1)[0].t } } catch {}
    }
    throw new Error("no passage");
  }
  const race = l => Promise.any([one(l), one(l), one(l)]);

  /* رف حي: كعوب كتب، تمر عليها تطلع من الرف وتعرّفك على نفسها */
  function shelf() {
    const s = document.createElement("section"); s.className = "sec sh"; s.innerHTML = `<header><h2>مد يدك على الرف</h2><button class="btn" id="mix">رتّب رف جديد</button></header><div class="sh-w"><div class="sh-r"></div><div class="sh-i" aria-live="polite"></div></div>`;
    const fill = () => { const a = L.pickN(A.IDX().filter(w => w.lang === "ar" && w.rd && w.ar && w.ar.length < 34).slice(0, 260), 14), b = L.pickN(A.IDX().filter(w => w.lang !== "ar" && w.rd && w.ar && w.ar.length < 34).slice(0, 260), 10), B = L.pickN([...a, ...b], 24), r = $(".sh-r", s), show = (w, x) => { r.querySelector(".on")?.classList.remove("on"); x.classList.add("on"); $(".sh-i", s).innerHTML = `<div>${cover(w)}</div><div><h3><bdi>${esc(name(w))}</bdi></h3><p><bdi>${esc(w.a || "")}</bdi>${w.lang !== "ar" ? "، النص إنجليزي" : ""}</p><small>${esc((w.g || []).join("، "))}</small><div class="acts"><a class="btn p" href="#/r/${esc(w.id)}">افتحه</a><a class="btn" href="#/w/${esc(w.id)}">عنه</a></div></div>` };
      r.innerHTML = B.map((w, i) => { let h = 0; for (const c of w.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `<button style="--c:${HUE[w.g?.[0]] || HUE["متنوع"]};--h:${78 + h % 22}%;--w:${36 + (h >> 4) % 22}px;--i:${i};${h % 9 === 0 ? "--r:-5deg" : ""}" aria-label="${esc(name(w))}"><span><bdi>${esc(name(w))}</bdi></span></button>` }).join(""); [...r.children].forEach((x, i) => { x.onpointerenter = e => { if (e.pointerType === "mouse") { show(B[i], x); L.blip(220 + i * 14, .05, "triangle", .03) } }; x.onfocus = () => show(B[i], x); x.onclick = () => show(B[i], x) }); show(B[4], r.children[4]) };
    fill(); $("#mix", s).onclick = () => { fill(); L.did("shelf"); L.blip(180, .2, "sawtooth", .03, 90) }; const S = app.querySelectorAll(".sec"); (S[0] || app.lastElementChild).before(s);
  }
  function homeTop() {
    const h = new Date().getHours(), p = $(".hero.b .acts", app); if (!p) return; p.insertAdjacentHTML("beforeend", '<a class="btn" href="#/secret">كتاب مجهول</a>'); const H = $(".hero.b", app); H.dataset.t = h < 5 ? "n" : h < 12 ? "m" : h < 17 ? "d" : "n";
    const G = h < 5 ? "السهر أحلى مع كتاب" : h < 12 ? "صباح القراءة" : h < 17 ? "استراحة العصر تبي كتاب" : "مساء الكتب"; H.firstElementChild.insertAdjacentHTML("afterbegin", `<p class="hi">${G}</p>`);
    if (!L.calm.matches && matchMedia("(pointer:fine)").matches) { const f = $(".fan", H); H.onpointermove = e => { const r = H.getBoundingClientRect(); f.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 12}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)` } }
  }

  /* أجواء القراءة: كلها متولدة بالمتصفح، ما ينزل شي */
  let amb; const MOODS = { rain: "مطر", fire: "حطب", sea: "بحر", night: "ليل" };
  function hush() { if (!amb) return; const a = amb; amb = null; clearInterval(a.t); a.g.gain.linearRampToValueAtTime(0, a.c.currentTime + .6); setTimeout(() => { a.n.forEach(x => { try { x.stop() } catch {} }); a.g.disconnect() }, 700) }
  function sound(k) {
    hush(); if (!MOODS[k]) return; const c = L.ctx(), g = c.createGain(), n = []; g.gain.value = 0; g.connect(c.destination); const buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = k === "rain" ? w * .5 : b * 3.4 } for (let i = 0; i < 4000; i++) { const t = i / 4000; d[i] = d[i] * t + d[d.length - 4000 + i] * (1 - t) }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = 4 - 4000 / c.sampleRate; f.type = k === "rain" ? "bandpass" : "lowpass"; f.frequency.value = { rain: 2400, fire: 420, sea: 620, night: 260 }[k]; f.Q.value = k === "rain" ? .35 : .4; v.gain.value = { rain: .5, fire: .55, sea: .5, night: .35 }[k]; s.connect(f).connect(v).connect(g); s.start(); n.push(s);
    if (k === "sea") { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = .11; q.gain.value = .38; o.connect(q).connect(v.gain); o.start(); n.push(o) }
    const tick = () => { const t = c.currentTime; if (k === "fire") for (let i = 0; i < 1 + Math.random() * 4; i++) { const o = c.createBufferSource(), h = c.createBiquadFilter(), e = c.createGain(), at = t + Math.random() * .4; o.buffer = buf; h.type = "highpass"; h.frequency.value = 900 + Math.random() * 2500; e.gain.setValueAtTime(1.5 + Math.random() * 3, at); e.gain.exponentialRampToValueAtTime(.001, at + .03 + Math.random() * .05); o.connect(h).connect(e).connect(g); o.start(at, Math.random() * 3, .1) } if (k === "night" && Math.random() < .5) for (let i = 0; i < 4; i++) { const o = c.createOscillator(), e = c.createGain(), at = t + i * .06; o.frequency.value = 4300; e.gain.setValueAtTime(.0001, at); e.gain.linearRampToValueAtTime(.022, at + .015); e.gain.linearRampToValueAtTime(.0001, at + .045); o.connect(e).connect(g); o.start(at); o.stop(at + .05) } };
    g.gain.linearRampToValueAtTime(store.get("ambv", .35), c.currentTime + 1.2); amb = { c, g, n, k, t: setInterval(tick, 420) }; L.did("amb");
  }
  function reader() {
    const r = $(".rt", app); if (!r) return; const l = document.createElement("label"); l.innerHTML = `<span class="sr">أجواء القراءة</span><select id="am"><option value="">بدون أجواء</option>${Object.entries(MOODS).map(([k, t]) => `<option value="${k}">أجواء: ${t}</option>`).join("")}</select>`; const p = $("#ls", r); p ? p.before(l) : r.append(l); const m = $("#am", l); m.value = amb?.k || ""; m.onchange = () => { sound(m.value); m.blur() };
  }
  return {
    name: "مكتبة A21", verb: "قراءة", unit: "كتب فتحتها", genre: g => "#/browse?g=" + encodeURIComponent(g), medal: BOOK, empty: "اقرأ أول صفحة، وذوقك يبدأ يبان هنا.",
    ranks: ["قارئ جديد", "صديق الكتب", "جليس المكتبة", "قارئ نهم", "أمين المكتبة", "حكيم الكتب"],
    badges: [{ id: "a", t: "أول صفحة", d: "فتحت أول كتاب", ok: s => s.works >= 1 }, { id: "b", t: "نص ساعة", d: "ثلاثين دقيقة قراءة", ok: s => s.min >= 30 }, { id: "c", t: "دودة كتب", d: "خمس ساعات قراءة", ok: s => s.min >= 300 }, { id: "d", t: "واسع الاطلاع", d: "ست تصنيفات مختلفة", ok: s => s.genres >= 6 }, { id: "e", t: "ورد يومي", d: "ثلاث أيام ورا بعض", ok: s => s.streak >= 3 }, { id: "f", t: "أسبوع كتب", d: "سبع أيام ورا بعض", ok: s => s.streak >= 7 }, { id: "g", t: "ما يهمه الغلاف", d: "كشفت كتاب مجهول", ok: s => s.x.blind }, { id: "h", t: "صاحب مزاج", d: "شغّلت أجواء القراءة", ok: s => s.x.amb }, { id: "i", t: "مرتّب الرفوف", d: "رتّبت الرف", ok: s => s.x.shelf }, { id: "j", t: "عشر كتب", d: "فتحت عشر كتب", ok: s => s.works >= 10 }],
    routes: { secret }, home() { homeTop(); shelf() }, leave() { turn++; hush() }, reader
  };
};
