"use strict";
/* الاستماع: تسجيل بشري، أو صوت آلي مولّد داخل الجهاز، أو أصوات المتصفح نفسه. */
const Listen = (() => {
  const $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("fb:" + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem("fb:" + k, JSON.stringify(v)) } catch {} } };
  const I = { play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M7 4h4v16H7zm6 0h4v16h-4z" fill="currentColor"/>', prev: '<path d="M6 5h2.500v14H6zm13 0v14L9.500 12z" fill="currentColor"/>', next: '<path d="M15.500 5H18v14h-2.500zM5 5v14l9.500-7z" fill="currentColor"/>', x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.200" fill="none"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const AIL = "en ko ja ar bg cs da de el es et fi fr hi hr hu id it lt lv nl pl pt ro ru sk sl sv tr uk vi".split(" ");
  const AI = ["M1", "F1", "M2", "F2", "M3", "F3", "M4", "F4", "M5", "F5"].map((v, i) => ({ id: v, n: (v[0] === "M" ? "رجل " : "امرأة ") + "١٢٣٤٥"[Math.floor(i / 2)] }));
  const audio = new Audio(); audio.preload = "auto"; audio.preservesPitch = true;
  let cur = null, H = {}, wk = null, wkReady = false, wkBusy = false, wkErr = "", prog = 0, slow = 1, seq = 0;
  const speed = () => store.get("speed", 1);
  /* تجهيز النص للقراءة */
  const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"], tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], hund = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
  function num(n) { n = +n; if (!n) return "صفر"; const P = [], t = Math.floor(n / 1000), h = Math.floor(n % 1000 / 100), r = n % 100; if (t) P.push(t === 1 ? "ألف" : t === 2 ? "ألفان" : num(t) + (t <= 10 ? " آلاف" : " ألف")); if (h) P.push(hund[h]); if (r) P.push(r < 20 ? ones[r] : (r % 10 ? ones[r % 10] + " و" : "") + tens[Math.floor(r / 10)]); return P.join(" و") }
  const speech = (t, l) => { t = t.replace(/\[\d+\]|[*_~^]/g, " "); if (l !== "ar") return t.replace(/\n/g, ", "); return t.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\d+/g, d => d.length < 7 ? " " + num(d) + " " : d).replace(/ﷺ/g, " صلى الله عليه وسلم ").replace(/ﷻ/g, " جل جلاله ").replace(/[﴿﴾{}()«»"“”\[\]]/g, " ").replace(/ـ+|…|\.{2,}/g, "، ").replace(/\n/g, "، ").replace(/\s+/g, " ").trim() };
  function cut(text, l) {
    const M = l === "ar" ? 170 : 220, out = []; let c = "";
    for (const s of text.split(/(?<=[.!?؟؛;:…\n])\s+|\n/)) for (const p of s.length > M ? s.split(/(?<=[،,—])\s*/) : [s]) for (const q of p.length > M ? p.match(new RegExp(`.{1,${M}}(?=\\s|$)|.+`, "gs")) : [p]) { if ((c + " " + q).length > M) { if (c.trim()) out.push(c.trim()); c = q } else c += (c ? " " : "") + q }
    if (c.trim()) out.push(c.trim()); return out.filter(x => /[\p{L}\p{N}]/u.test(x));
  }
  /* أصوات المتصفح */
  const NM = { Hamed: "حامد", Zariyah: "زارية", Shakir: "شاكر", Salma: "سلمى", Fatima: "فاطمة", Hamdan: "حمدان", Naayf: "نايف", Hoda: "هدى", Maged: "ماجد", Majed: "ماجد", Laila: "ليلى", Ali: "علي", Noura: "نورة", Fahed: "فهد", Taim: "تيم", Sana: "سناء", Amal: "أمل", Moaz: "معاذ", Rania: "رانيا", Bassel: "باسل", Layla: "ليلى", Rami: "رامي" };
  const RG = new Intl.DisplayNames(["ar"], { type: "region" });
  const sys = l => (window.speechSynthesis?.getVoices() || []).filter(v => v.lang.toLowerCase().replace("_", "-").split("-")[0] === l).sort((a, b) => /natural|online/i.test(b.name) - /natural|online/i.test(a.name) || /SA/.test(b.lang) - /SA/.test(a.lang));
  const sysName = v => { const f = v.name.replace(/^(Microsoft|Google|Apple)\s+/, "").split(/[ (]/)[0]; let r = ""; try { r = RG.of(v.lang.split(/[-_]/)[1]) } catch {} return [NM[f] || f, r].filter(Boolean).join("، ") };
  /* الاختيار المحفوظ لكل لغة */
  const pick = l => { const p = store.get("voice:" + l, null), S = sys(l); if (p?.k === "sys" && S.some(v => v.voiceURI === p.id)) return p; if (p?.k === "ai" && AIL.includes(l)) return p; const nat = S.find(v => /natural|online|google|siri|enhanced/i.test(v.name)); if (nat) return { k: "sys", id: nat.voiceURI }; if (store.get("ai", 0) && AIL.includes(l)) return { k: "ai", id: "M1" }; if (S[0]) return { k: "sys", id: S[0].voiceURI }; return AIL.includes(l) ? { k: "ai", id: "M1" } : null };
  const label = (p, l) => !p ? "ما فيه صوت" : p.k === "ai" ? "آلي: " + AI.find(a => a.id === p.id).n : "المتصفح: " + sysName(sys(l).find(v => v.voiceURI === p.id) || { name: "صوت", lang: l });
  /* العامل */
  const waits = new Map();
  function worker() {
    if (wk) return wk; wkErr = ""; wkBusy = true; wk = new Worker("tts.js");
    wk.onmessage = ({ data: d }) => {
      if (d.k === "load") { prog = d.p; H.progress?.(prog); $$prog() }
      else if (d.k === "ready") { wkReady = true; wkBusy = false; store.set("ai", 1); $$prog(); draw() }
      else if (d.k === "wav") { slow = d.ms / 1000 / d.dur; waits.get(d.id)?.ok({ url: URL.createObjectURL(new Blob([d.b], { type: "audio/wav" })), dur: d.dur }); waits.delete(d.id) }
      else if (d.k === "err") { wkErr = d.m; waits.get(d.id)?.no(new Error(d.m)); waits.delete(d.id); if (!wkReady) { wk.terminate(); wk = null; wkBusy = false; for (const w of waits.values()) w.no(new Error(d.m)); waits.clear() } $$prog() }
    };
    wk.onerror = e => { wkErr = e.message || "worker"; wk?.terminate(); wk = null; wkBusy = wkReady = false; for (const w of waits.values()) w.no(new Error(wkErr)); waits.clear(); $$prog() };
    return wk;
  }
  const make = (text, lang, voice) => new Promise((ok, no) => { const id = ++seq; waits.set(id, { ok, no }); worker().postMessage({ k: "say", id, text: speech(text, lang), lang, voice, steps: slow * Math.max(1, speed()) > .9 ? (lang === "ar" ? 4 : 3) : 5 }) });
  function $$prog() { const b = $("#vp .dl"); if (!b) return; b.hidden = !wkBusy; b.firstChild.style.width = Math.round(prog * 100) + "%"; const t = $("#aist"); if (t) t.textContent = wkErr ? "ما اكتمل تنزيل الأصوات. تأكد من الاتصال وجرّب مرة ثانية." : wkBusy ? (prog >= 1 ? "نجهّز الأصوات…" : `ينزل الحين: ${Math.round(prog * 100)}٪`) : wkReady ? "الأصوات جاهزة بجهازك." : "" }

  function stop(keep) { if (!cur) return; cur.dead = true; try { speechSynthesis?.cancel() } catch {} audio.pause(); audio.onended = audio.onerror = audio.ontimeupdate = null; audio.removeAttribute("src"); cur.buf?.forEach?.(p => p.then(x => URL.revokeObjectURL(x.url)).catch(() => {})); cur = null; H.mark?.(null); if (!keep) draw() }
  const state = (s, m) => { if (!cur) return; cur.st = s; cur.msg = m || ""; draw() };

  /* ١) التسجيل البشري */
  async function human(w, rec, i, t, auto = true) {
    stop(true); const me = cur = { k: "human", w, rec, i: 0, st: "load", msg: "نفتح التسجيل…" }; draw();
    try {
      const j = await (await fetch("https://archive.org/metadata/" + rec.ia)).json(), F = (j.files || []).filter(f => /\.mp3$/i.test(f.name)); let L = F.filter(f => /64kb/i.test(f.name + f.format)); if (!L.length) L = F.filter(f => /128|vbr/i.test(f.format)); if (!L.length) L = F;
      if (!L.length) throw new Error("empty"); L.sort((a, b) => (parseInt(a.track) || 0) - (parseInt(b.track) || 0) || a.name.localeCompare(b.name, "en", { numeric: true }));
      if (me.dead) return; me.S = L.map((f, n) => ({ u: `https://archive.org/download/${rec.ia}/${encodeURIComponent(f.name)}`, t: (f.title || "").replace(/^\s*\d+\s*[-–.]\s*/, "") || "مقطع " + (n + 1) }));
    } catch { if (!me.dead) state("err", "ما قدرنا نفتح التسجيل من أرشيف الإنترنت. جرّب بعد شوي."); return }
    const s = store.get("apos", {})[w.id]; if (i == null && s && s.ia === rec.ia) { i = s.i; t = s.t }
    sec(me, Math.min(i || 0, me.S.length - 1), t || 0, auto);
  }
  function sec(me, i, t, auto) {
    if (cur !== me) return; me.i = i; state("load", "نحمّل المقطع…"); audio.src = me.S[i].u; audio.playbackRate = audio.defaultPlaybackRate = speed(); let last = 0; if (t) audio.addEventListener("loadedmetadata", () => { if (cur === me && me.i === i) audio.currentTime = t }, { once: true });
    audio.onended = () => i < me.S.length - 1 ? sec(me, i + 1, 0, true) : state("pause", "خلص الكتاب");
    audio.onerror = () => state("err", "تعذر تشغيل المقطع. جرّب مقطع ثاني أو بعد شوي.");
    audio.ontimeupdate = () => { const r = $("#seek"); if (r && !r.dataset.hold) { r.max = audio.duration || 1; r.value = audio.currentTime; $("#tm").textContent = clock(audio.currentTime) + " / " + clock(audio.duration) } if (Date.now() - last > 4000 && !audio.paused) { last = Date.now(); const p = store.get("apos", {}); p[me.w.id] = { ia: me.rec.ia, i, t: Math.floor(audio.currentTime), at: Date.now() }; store.set("apos", Object.fromEntries(Object.entries(p).sort((a, b) => b[1].at - a[1].at).slice(0, 60))) } };
    if (auto) audio.play().then(() => state("play")).catch(() => { if (cur === me && me.st !== "err") state("pause") }); else state("pause"); media();
  }
  const clock = s => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0") };

  /* ٢) قراءة النص: src = {w, lang, n, title(i), blocks(i)} */
  async function read(src, c, b) {
    const v = pick(src.lang); if (!v) return panel(src.lang); if (v.k === "ai" && !wkReady && !wkBusy && !store.get("ai", 0)) { return pending = () => read(src, c, b), panel(src.lang) }
    stop(true); const me = cur = { k: v.k, v, w: src.w, src, c, st: "load", msg: "نجهّز القراءة…", buf: new Map() }; draw(); let B; try { B = await src.blocks(c) } catch { return cur === me && state("err", "تعذر تحميل نص الفصل.") } if (me.dead) return;
    me.Q = B.flatMap((x, i) => cut(x.t, src.lang).map(t => ({ b: i, t }))); let k = me.Q.findIndex(q => q.b >= (b || 0)); if (k < 0) k = 0; if (!me.Q.length) return nextCh(me); go(me, k); media();
  }
  const nextCh = me => me.c < me.src.n - 1 ? read(me.src, me.c + 1, 0) : state("pause", "خلص الكتاب");
  const want = (me, k) => { if (k >= me.Q.length) return null; if (!me.buf.has(k)) { const p = make(me.Q[k].t, me.src.lang, me.v.id); p.catch(() => {}); me.buf.set(k, p) } return me.buf.get(k) };
  async function go(me, k) {
    if (cur !== me) return; if (k >= me.Q.length) return nextCh(me); me.pos = k; const q = me.Q[k]; H.mark?.(me.w.id, me.c, q.b); H.save?.(me.w, me.c, q.b, me.src.n);
    if (me.v.k === "sys") {
      const S = window.speechSynthesis, u = new SpeechSynthesisUtterance(speech(q.t, me.src.lang)), vo = sys(me.src.lang).find(x => x.voiceURI === me.v.id); if (vo) { u.voice = vo; u.lang = vo.lang } u.rate = speed(); me.u = u; const tk = me.tk = {};
      let t0 = 0; u.onstart = () => { t0 = Date.now(); if (me.tk === tk && cur === me && me.st !== "play") state("play") };
      u.onend = () => { if (cur !== me || me.tk !== tk || me.st === "pause") return; if (q.t.length > 25 && (!t0 || Date.now() - t0 < 200)) return state("err", "هذا الصوت ما نطق شي بمتصفحك. اختر صوت ثاني."); go(me, k + 1) };
      u.onerror = e => { if (cur === me && me.tk === tk && !/interrupted|canceled/.test(e.error)) state("err", e.error === "not-allowed" ? "اضغط تشغيل عشان يبدأ الصوت." : "هذا الصوت ما اشتغل. اختر صوت ثاني.") }; S.cancel(); S.speak(u); return;
    }
    let x; const t0 = setTimeout(() => cur === me && me.pos === k && state("load", wkReady ? "نولّد الصوت…" : dlm()), 350); H.progress = p => cur === me && !wkReady && state("load", dlm());
    try { const p = want(me, k); want(me, k + 1); x = await p } catch { clearTimeout(t0); return cur === me && me.pos === k && state("err", "ما اشتغل الصوت الآلي بجهازك. جرّب صوت المتصفح.") } clearTimeout(t0); if (cur !== me || me.pos !== k) return;
    want(me, k + 2); want(me, k + 3); for (const [n, p] of me.buf) if (n < k - 1) { me.buf.delete(n); p.then(z => URL.revokeObjectURL(z.url)).catch(() => {}) }
    audio.ontimeupdate = null; audio.src = x.url; audio.playbackRate = audio.defaultPlaybackRate = speed(); audio.onended = () => cur === me && me.pos === k && go(me, k + 1); audio.onerror = () => cur === me && state("err", "تعذر تشغيل الصوت.");
    if (me.hold) { me.hold = false; return state("pause") } audio.play().then(() => cur === me && me.st !== "play" && state("play")).catch(() => cur === me && me.pos === k && state("pause"));
  }
  function toggle() {
    const me = cur; if (!me) return; const on = me.st === "play";
    if (me.k === "sys") { if (on) { me.st = "pause"; me.tk = null; speechSynthesis.cancel(); draw() } else { me.st = "load"; go(me, kOf(me)) } return }
    if (on) { audio.pause(); state("pause") } else if (me.st === "err") me.k === "human" ? (me.S ? sec(me, me.i, 0, true) : human(me.w, me.rec)) : go(me, kOf(me)); else if (me.st === "load" && me.k === "ai") { me.hold = !me.hold; } else audio.play().then(() => state("play")).catch(() => state("err", "تعذر التشغيل."));
  }
  const dlm = () => prog >= 1 ? "نجهّز الأصوات…" : `ننزّل الأصوات… ${Math.round(prog * 100)}٪`;
  const kOf = me => typeof me.pos === "number" ? me.pos : 0;
  const skip = d => { const me = cur; if (!me) return; if (me.k === "human") { if (d < 0 && audio.currentTime > 5) audio.currentTime = 0; else if (me.S?.[me.i + d]) sec(me, me.i + d, 0, true); return } if (!me.Q) return; const q = me.Q[me.pos], n = d > 0 ? me.Q.findIndex(x => x.b > q.b) : Math.max(0, me.Q.findIndex(x => x.b === Math.max(0, q.b - 1))); audio.pause(); if (n < 0) nextCh(me); else { me.st = "load"; go(me, n) } };
  const sub = () => { const me = cur; if (!me) return ""; if (me.msg) return me.msg; return me.k === "human" ? `${me.S[me.i].t}، ${me.i + 1} من ${me.S.length}` : `${me.src.title(me.c)}، ${label(me.v, me.src.lang)}` };
  function draw() {
    const b = $("#bar"), me = cur; if (!me) { b.hidden = true; document.documentElement.style.setProperty("--bar", "0px"); return }
    b.innerHTML = `${H.cover?.(me.w) || "<span></span>"}<div class="n"><a href="#/${me.k === "human" ? "w" : "r"}/${esc(me.w.id)}"><bdi>${esc(H.name(me.w))}</bdi></a><small role="status">${esc(sub())}</small></div>
    <div class="c"><button class="ib" data-a="prev" aria-label="السابق">${svg("prev")}</button><button class="ib p" data-a="tg" aria-label="${me.st === "play" ? "إيقاف مؤقت" : "تشغيل"}">${svg(me.st === "play" ? "pause" : "play")}</button><button class="ib" data-a="next" aria-label="التالي">${svg("next")}</button></div>
    <div class="o"><label><span class="sr">السرعة</span><select id="spd">${[.6, .75, .9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5].map(s => `<option value="${s}"${s === speed() ? " selected" : ""}>سرعة ${s.toLocaleString("ar")}</option>`).join("")}</select></label>${me.k === "human" ? `<label><span class="sr">المقطع</span><select id="sct">${(me.S || []).map((s, i) => `<option value="${i}"${i === me.i ? " selected" : ""}>${i + 1}. ${esc(s.t)}</option>`).join("")}</select></label>` : `<button class="btn" data-a="v">غيّر الصوت</button>`}<button class="ib" data-a="x" aria-label="أغلق المشغّل">${svg("x")}</button></div>
    ${me.k === "human" && me.S ? '<div class="sk"><span id="tm">0:00</span><input id="seek" type="range" min="0" max="1" step="1" value="0" aria-label="مكان الاستماع"></div>' : ""}`; b.hidden = false; document.documentElement.style.setProperty("--bar", b.offsetHeight + "px");
    b.onclick = e => { const a = e.target.closest("[data-a]")?.dataset.a; if (a === "tg") toggle(); else if (a === "prev") skip(-1); else if (a === "next") skip(1); else if (a === "x") stop(); else if (a === "v") panel(me.src.lang) };
    $("#spd").onchange = e => { store.set("speed", +e.target.value); audio.playbackRate = audio.defaultPlaybackRate = speed(); if (me.k === "sys" && me.st === "play") go(me, me.pos) }; const s = $("#sct"), r = $("#seek"); if (s) s.onchange = () => sec(me, +s.value, 0, true);
    if (r) { r.oninput = () => { r.dataset.hold = 1; $("#tm").textContent = clock(r.value) + " / " + clock(audio.duration) }; r.onchange = () => { audio.currentTime = +r.value; delete r.dataset.hold }; audio.ontimeupdate?.() } if ("mediaSession" in navigator) navigator.mediaSession.playbackState = me.st === "play" ? "playing" : "paused";
  }
  function media() { if (!("mediaSession" in navigator) || !cur) return; const m = navigator.mediaSession; try { m.metadata = new MediaMetadata({ title: H.name(cur.w), artist: cur.w.a || "", album: "مكتبة A21" }) } catch {} m.setActionHandler("play", toggle); m.setActionHandler("pause", toggle); m.setActionHandler("previoustrack", () => skip(-1)); m.setActionHandler("nexttrack", () => skip(1)) }

  /* لوحة الأصوات */
  let pending = null; const SAMPLE = { ar: "أهلاً بك في مكتبتك. القراءة رحلة جميلة، وهذا صوتي وأنا أقرأ لك.", en: "Welcome to your library. Reading is a journey, and this is my voice." }; let tst;
  async function sample(k, id, l) {
    if (cur?.st === "play") toggle(); tst?.pause(); speechSynthesis?.cancel(); const t = SAMPLE[l] || SAMPLE.en, tl = SAMPLE[l] ? l : "en";
    if (k === "sys") { const u = new SpeechSynthesisUtterance(t), v = sys(l).find(x => x.voiceURI === id); u.voice = v; u.lang = v.lang; u.rate = speed(); return speechSynthesis.speak(u) }
    if (!wkReady) return; try { const x = await make(t, tl, id); tst = new Audio(x.url); tst.playbackRate = speed(); tst.play().catch(() => {}) } catch {}
  }
  function panel(l) {
    const d = $("#vp"), S = sys(l), p = pick(l), L = { ar: "العربي", en: "الإنجليزي" }[l] || "هذه اللغة", ai = AIL.includes(l), have = store.get("ai", 0) || wkReady;
    const btn = (k, id, n, s) => `<button data-k="${k}" data-id="${esc(id)}" aria-pressed="${p?.k === k && p.id === id}"><b>${esc(n)}</b><small><bdi>${esc(s)}</bdi></small></button>`;
    d.innerHTML = `<button class="ib x" data-close aria-label="إغلاق">${svg("x")}</button><h2>اختر الصوت</h2><p>هذي أصوات تقرأ النص ${L}. اضغط الصوت تسمع عيّنة ويصير هو المختار.</p>
    ${ai ? `<h3>أصوات آلية داخل جهازك</h3><p>عشر أصوات مجانية بدون حد. إنجليزيها جيد وعربيها متوسط. تنزل مرة وحدة بحجم ٤٠٠ ميجا تقريباً، وبعدها النص ما يطلع من جهازك. تحتاج كمبيوتر أو جوال قوي.</p>${have ? "" : '<button class="btn p" data-dl>نزّل الأصوات الآلية</button>'}<div class="dl"${wkBusy ? "" : " hidden"}><i></i></div><p id="aist" role="status"></p><div class="vs">${AI.map(a => btn("ai", a.id, a.n, "صوت مولّد آلياً")).join("")}</div>` : ""}
    <h3>أصوات متصفحك</h3>${S.length ? `<p>جاهزة فوراً. الأصوات المكتوب عليها Online ترسل النص لشركة المتصفح عشان تقراه.${l === "ar" && !S.some(v => /Online/.test(v.name)) ? " إذا تبي أفضل نطق عربي مجاني، افتح الموقع بمتصفح إيدج: فيه أكثر من ٣٠ صوت عربي طبيعي، رجال ونساء، منهم سعوديين." : ""}</p><div class="vs">${S.slice(0, 40).map(v => btn("sys", v.voiceURI, sysName(v), v.name.replace(/ - .*/, ""))).join("")}</div>` : `<p>متصفحك هذا ما فيه صوت يقرأ ${L}. ${l === "ar" ? "افتح الموقع بمتصفح إيدج: فيه أكثر من ٣٠ صوت عربي طبيعي مجاني، رجال ونساء، منهم سعوديين." : ""}</p>`}`;
    if (!d.open) d.showModal(); $$prog();
    d.onclick = e => {
      if (e.target === d || e.target.closest("[data-close]")) return d.close(); if (e.target.closest("[data-dl]")) { store.set("voice:" + l, { k: "ai", id: "M1" }); navigator.storage?.persist?.().catch(() => {}); worker().postMessage({ k: "init" }); e.target.closest("[data-dl]").remove(); return $$prog() }
      const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k, id = b.dataset.id; store.set("voice:" + l, { k, id }); d.querySelectorAll("[data-k]").forEach(x => x.setAttribute("aria-pressed", x === b));
      if (k === "ai" && !wkReady) { if (have || wkBusy) worker().postMessage({ k: "init" }); else { d.querySelector("[data-dl]")?.focus(); $("#aist").textContent = "اضغط زر التنزيل أول عشان تسمع هذا الصوت."; return } $$prog() } if (cur?.src?.lang !== l) sample(k, id, l); changed = true;
      if (cur?.src?.lang === l) { const m = cur; pending = null; read(m.src, m.c, m.Q?.[m.pos]?.b || 0) }
    };
    let changed = false; d.onclose = () => { tst?.pause(); const f = pending; pending = null; if (f && (wkReady || wkBusy || pick(l)?.k === "sys")) { speechSynthesis?.cancel(); f() } };
  }
  window.speechSynthesis?.getVoices();
  addEventListener("pagehide", () => { try { speechSynthesis?.cancel() } catch {} });
  return { human, read, stop, panel, set: h => Object.assign(H, h), now: () => cur, sys, AIL, AI, cut, speech, num, pick, label, _: { audio, make, get slow() { return slow } } };
})();
