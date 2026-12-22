"use strict";
/* نواة التفاعل المشتركة بين المواقع الثلاثة: انتقالات، حركة البطاقات، رحلة الزائر وأوسمته، والأصوات. كل شي يبقى بجهاز الزائر. */
window.LIVE = (() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)"), fine = matchMedia("(hover:hover) and (pointer:fine)");
  const N = x => Math.round(x || 0).toLocaleString("ar"), $ = (s, r = document) => r.querySelector(s);
  let A, site = {}, app, actx, last = {};
  const day = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const J = () => ({ d: {}, w: {}, g: {}, b: [], x: {}, ...A.store.get("trip", {}) }), put = j => A.store.set("trip", j);
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  function streak(j) { let n = 0; const d = new Date(); if (!j.d[day(d)]) d.setDate(d.getDate() - 1); while (j.d[day(d)]) { n++; d.setDate(d.getDate() - 1) } return n }
  const level = j => Math.floor(Math.sqrt((sum(j.d) / 60 + sum(j.x) * 2) / 8)) + 1, need = l => (l - 1) ** 2 * 8, pts = j => sum(j.d) / 60 + sum(j.x) * 2;

  /* أصوات قصيرة مولدة، مطفية إلا إذا شغلها الزائر */
  const ctx = () => { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); return actx };
  function blip(f = 520, t = .08, type = "sine", v = .05, to) { if (!A.store.get("sfx", false)) return; try { const c = ctx(), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; if (to) o.frequency.exponentialRampToValueAtTime(to, c.currentTime + t); g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + t) } catch {} }

  function toast(h) { let b = $("#toasts"); if (!b) { b = document.createElement("div"); b.id = "toasts"; b.setAttribute("role", "status"); document.body.append(b) } const t = document.createElement("div"); t.className = "toast"; t.innerHTML = h; b.append(t); setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400) }, 4600) }
  function burst(x, y, n = 26) {
    if (calm.matches) return; const c = document.createElement("canvas"), k = c.getContext("2d"), cs = getComputedStyle(document.body), C = [cs.getPropertyValue("--ac"), cs.getPropertyValue("--tx"), cs.getPropertyValue("--mut")];
    c.className = "burst"; c.width = innerWidth; c.height = innerHeight; document.body.append(c); const P = Array.from({ length: n }, (_, i) => { const a = Math.random() * 6.28, v = 3 + Math.random() * 8; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 3 + Math.random() * 5, s: Math.random() * 6, c: C[i % 3] } }); let t = 0;
    (function f() { k.clearRect(0, 0, c.width, c.height); t++; for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .32; p.s += .2; k.save(); k.globalAlpha = Math.max(0, 1 - t / 60); k.translate(p.x, p.y); k.rotate(p.s); k.fillStyle = p.c; k.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); k.restore() } t < 60 ? requestAnimationFrame(f) : c.remove() })();
  }
  function award() {
    const j = J(), s = { min: sum(j.d) / 60, works: Object.keys(j.w).length, genres: Object.keys(j.g).length, streak: streak(j), x: j.x };
    for (const b of site.badges || []) if (!j.b.includes(b.id) && b.ok(s)) { j.b.push(b.id); put(j); toast(`<b>وسام جديد: ${b.t}</b><span>${b.d}</span>`); blip(660, .5, "triangle", .08, 1320); burst(innerWidth / 2, innerHeight - 90) }
  }
  /* نبضة استخدام فعلي: كل ما حفظ الموقع مكان الوقوف نحسب الوقت اللي مر */
  function beat(id) { const w = A.find(id), now = Date.now(), gap = (now - (last[id] || 0)) / 1000; last = { [id]: now }; const s = gap < 95 ? gap : 4, j = J(), l = level(j); j.d[day()] = (j.d[day()] || 0) + s; j.w[id] = 1; for (const g of (w?.g || []).slice(0, 3)) j.g[g] = (j.g[g] || 0) + s; put(j); if (level(j) > l) { toast(`<b>وصلت المستوى ${N(level(j))}</b><span>${rank(level(j))}</span>`); burst(innerWidth / 2, innerHeight - 90) } award() }
  function did(k) { const j = J(); j.x[k] = (j.x[k] || 0) + 1; put(j); award() }
  const rank = l => { const R = site.ranks || ["زائر"]; return R[Math.min(R.length - 1, Math.floor((l - 1) / 2))] };

  function trip() {
    const j = J(), l = level(j), p = pts(j), a = need(l), z = need(l + 1), pc = Math.min(1, (p - a) / (z - a)), mins = sum(j.d) / 60, W = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { n: d.toLocaleDateString("ar", { weekday: "short" }), m: (j.d[day(d)] || 0) / 60 } }), mx = Math.max(10, ...W.map(x => x.m)), G = Object.entries(j.g).sort((x, y) => y[1] - x[1]).slice(0, 5), gm = G[0]?.[1] || 1;
    document.title = "رحلتي | " + site.name;
    app.innerHTML = `<div class="pg"><h1>رحلتي</h1><p>كل شي هنا محفوظ في جهازك بس، وما يوصلنا منه شي.</p></div>
    <div class="trip"><section class="tr-l"><div class="ring" style="--p:${pc}"><b data-n="${l}">${N(l)}</b><span>المستوى</span></div><h2>${rank(l)}</h2><p>${Math.ceil(z - p) > 0 ? `باقي ${N(Math.ceil(z - p))} نقطة للمستوى الجاي` : ""}</p></section>
    <section class="tr-s"><div><b data-n="${Math.round(mins)}">${N(mins)}</b><span>دقيقة ${site.verb}</span></div><div><b data-n="${Object.keys(j.w).length}">${N(Object.keys(j.w).length)}</b><span>${site.unit}</span></div><div><b data-n="${streak(j)}">${N(streak(j))}</b><span>أيام ورا بعض</span></div></section>
    <section class="tr-w"><h2>آخر سبع أيام</h2><div class="wk">${W.map((x, i) => `<div title="${N(x.m)} دقيقة"><i style="--h:${x.m / mx};--i:${i}"></i><small>${x.n}</small></div>`).join("")}</div></section>
    <section class="tr-g"><h2>ذوقك لين الحين</h2>${G.length ? G.map(([g, s], i) => `<a href="${site.genre(g)}"><span>${A.esc(g)}</span><i style="--h:${s / gm};--i:${i}"></i></a>`).join("") : `<p>${site.empty}</p>`}</section>
    <section class="tr-b"><h2>الأوسمة</h2><div class="bdg">${(site.badges || []).map((b, i) => `<div class="${j.b.includes(b.id) ? "got" : ""}" style="--i:${i}">${site.medal}<b>${b.t}</b><small>${b.d}</small></div>`).join("")}</div></section>
    <p class="tr-r"><button class="btn" id="sfx" aria-pressed="${A.store.get("sfx", false)}">${A.store.get("sfx", false) ? "أصوات الواجهة شغالة" : "شغّل أصوات الواجهة"}</button> <button class="btn" id="wipe">امسح رحلتي</button></p></div>`;
    count(); $("#sfx").onclick = () => { A.store.set("sfx", !A.store.get("sfx", false)); blip(700, .15); trip() };
    $("#wipe").onclick = e => { if (e.target.dataset.s) { put({}); trip() } else { e.target.dataset.s = 1; e.target.textContent = "متأكد؟ اضغط مرة ثانية" } };
  }
  const count = () => { if (calm.matches) return; app.querySelectorAll("[data-n]").forEach(e => { const n = +e.dataset.n, t0 = performance.now(); if (n < 2) return; (function f(t) { const k = Math.min(1, (t - t0) / 900); e.textContent = N(n * (1 - (1 - k) ** 3)); if (k < 1 && e.isConnected) requestAnimationFrame(f) })(t0) }) };

  /* إعلانات خفيفة: مطفية لين ينحط حساب في config.js. ما تطلع مع يوتيوب ولا الكتب الدينية ولا وسط القراءة */
  function share(w) {
    const box = $(".under", app) || $(".acts", app); if (!w || !box) return; const sec = A.sec ? A.sec() + "/" : "", x = A.find(w.id), b = document.createElement("button"); b.className = "btn"; b.textContent = "شاركه";
    const u = new URL(x?.p ? `${sec}w/${w.id}.html` : `#/${sec}w/${encodeURIComponent(w.id)}`, new URL("./", document.baseURI)).href;
    b.onclick = async () => { if (navigator.share && !fine.matches) { try { await navigator.share({ title: A.name(w), url: u }) } catch {} return } try { await navigator.clipboard.writeText(u); toast("<b>انتسخ الرابط</b><span>الصقه وين ما تبي.</span>") } catch { prompt("انسخ الرابط:", u) } }; box.append(b);
  }
  function ads(w) {
    share(w);
    const c = window.SITE?.ads; if (!c?.client || !w || w.src === "youtube" || (w.g || []).includes("دين")) return;
    const put_ = (el, slot) => { if (!el || !slot) return; const s = document.createElement("section"); s.className = "ad"; s.setAttribute("aria-label", "إعلان"); s.innerHTML = `<small>إعلان</small><ins class="adsbygoogle" style="display:block" data-ad-client="${A.esc(c.client)}" data-ad-slot="${A.esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`; el.append(s); try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch {} };
    if (!$("#adjs")) { const s = document.createElement("script"); s.id = "adjs"; s.async = true; s.crossOrigin = "anonymous"; s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(c.client); document.head.append(s) }
    put_($("aside", app), c.side); put_(app, c.end);
  }

  /* حركة البطاقات مع المؤشر */
  let tl; const tilt = e => { const c = e.target.closest?.(".card .pic,.card .cov"); if (tl && tl !== c) { tl.style.transform = ""; tl.style.removeProperty("--gx"); tl.classList.remove("tilt") } tl = c; if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.classList.add("tilt"); c.style.setProperty("--gx", x * 100 + "%"); c.style.setProperty("--gy", y * 100 + "%"); c.style.transform = `perspective(700px) rotateX(${(.5 - y) * 14}deg) rotateY(${(x - .5) * 16}deg) translateY(-6px)` };
  const seen = "IntersectionObserver" in window ? new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target) } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  const reveal = () => { if (!seen || calm.matches) return; app.querySelectorAll(".sec:not(.rv)").forEach(s => { s.classList.add("rv"); [...s.querySelectorAll(".row>*")].slice(0, 9).forEach((c, i) => c.style.setProperty("--i", i)); seen.observe(s) }) };

  let first = true;
  function go(render) {
    if (first || calm.matches || !document.startViewTransition || document.hidden) { first = false; return render() }
    const t = document.startViewTransition(() => { const r = render(); return Promise.race([Promise.resolve(r), new Promise(k => setTimeout(k, 260))]) }); t.ready.catch(() => {}); t.finished.catch(() => {}); t.updateCallbackDone.catch(e => console.error(e));
  }
  function init(api) {
    A = api; app = api.app; site = window.LIVE_SITE(api, L); if (fine.matches && !calm.matches) addEventListener("pointermove", tilt, { passive: true });
    addEventListener("click", e => { const c = e.target.closest?.(".card .pic,.card .cov"); if (!c || e.ctrlKey || e.metaKey) return; document.querySelectorAll(".player,.book>div>.cov").forEach(x => x.style.viewTransitionName = "none"); c.style.viewTransitionName = "pic"; blip(440, .07) }, true);
    addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.("input,select,textarea,[contenteditable]")) return; if (e.key === "/" && $("#q") && !$(".search").hidden) { e.preventDefault(); $("#q").focus() } });
    let rq; new MutationObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(reveal) }).observe(app, { childList: true, subtree: true });
  }
  /* true إذا الصفحة من صفحات التفاعل */
  function route(s, ...r) { site.leave?.(); if (s[0] === "me") { trip(); return true } const f = site.routes?.[s[0]]; if (!f) return false; f(...r); return true }
  const home = (...r) => { try { site.home?.(...r) } catch (e) { console.error(e) } };
  const pickN = (L, n) => { L = [...L]; const o = []; while (L.length && o.length < n) o.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); return o };
  const L = { init, go, route, home, beat, did, blip, burst, toast, ctx, N, $, calm, ads, pickN, count };
  return L;
})();
