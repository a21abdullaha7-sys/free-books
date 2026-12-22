/* هوية A21: البوابات والأركيد والمناسبات. مشترك بين كل المواقع. للتجربة: ?event=fitr */
(() => {
const G=[{x0:70,x1:332,d:"M70 742 150 282H252L332 742H243L232 664H170L159 742ZM181 588H221L201 440Z"},{x0:382,x1:648,d:"M382 424V282H641V490L468 635V656H648V742H382V594L555 449V368H468V424Z"},{x0:702,x1:878,d:"M702 392 792 282H878V742H790V412L738 470Z"}];
const ray=(n,a,b,w)=>{let s="";for(let i=0;i<n;i++){const t=i/n*6.2832,p=(r,o)=>(50+Math.cos(t)*r-Math.sin(t)*o).toFixed(1)+" "+(50+Math.sin(t)*r+Math.cos(t)*o).toFixed(1);s+=`M${p(a,-w/2)}L${p(b,-w)} ${p(b,w)} ${p(a,w/2)}Z`}return s};
const star=(()=>{let s="M";for(let i=0;i<10;i++){const r=i%2?19:46,t=-1.5708+i*.62832;s+=(50+Math.cos(t)*r).toFixed(1)+" "+(50+Math.sin(t)*r).toFixed(1)+" "}return s+"Z"})();
// كل شكل: قطع [مسار، رقم اللون]
const S={
 moon:[["M60 6A45 45 0 1 0 94 68 38 38 0 1 1 60 6Z",0]], star:[[star,0]],
 lantern:[["M44 2H56V12L70 26H30L44 12Z",0],["M28 30H72L80 54 68 82H32L20 54Z",1],["M43 36H57L61 54 55 76H45L39 54Z",0],["M30 86H70V95H30Z",0]],
 balloon:[["M50 4C30 4 20 20 20 36 20 54 38 68 47 72L42 80H58L53 72C62 68 80 54 80 36 80 20 70 4 50 4Z",1],["M36 14C30 19 28 26 28 33H34C34 27 36 22 41 18Z",3],["M49 80H52L53 98H50Z",3]],
 sheep:[["M30 58H38V84H30ZM60 58H68V84H60Z",2],["M20 40A13 13 0 0 1 34 25 14 14 0 0 1 58 22 13 13 0 0 1 76 36 13 13 0 0 1 72 62H28A13 13 0 0 1 20 40Z",0],["M70 28C82 24 95 32 94 43 93 53 82 56 75 51 69 46 66 33 70 28Z",2],["M82 38H87V43H82Z",3]],
 palm:[["M46 42H55L59 96H42Z",2],["M50 44C40 26 22 24 6 40 24 35 36 39 50 44ZM50 44C60 26 78 24 94 40 76 35 64 39 50 44ZM50 44C44 20 30 8 12 12 30 19 42 30 50 44ZM50 44C56 20 70 8 88 12 70 19 58 30 50 44ZM50 44C45 28 45 14 50 2 55 14 55 28 50 44Z",1]],
 burst:[[ray(12,16,46,2.6),0],[ray(12,8,13,2),1]], panels:[["M8 8H56V44L8 56Z",0],["M64 8H92V35L64 42Z",1],["M8 66 44 57V92H8Z",2],["M53 55 92 45V92H53Z",0]], play:[["M22 12 86 50 22 88Z",0]], book:[["M48 26C36 16 22 14 6 14V76C22 76 36 78 48 88Z",3],["M52 26C64 16 78 14 94 14V76C78 76 64 78 52 88Z",1]], pad:[["M26 28H74C90 28 98 48 96 66 95 78 82 80 75 70L70 62H30L25 70C18 80 5 78 4 66 2 48 10 28 26 28Z",2],["M24 38H31V45H38V52H31V59H24V52H17V45H24ZM66 38H74V46H66ZM76 48H84V56H76Z",3]]};
const E={
 none:{n:"الأيام العادية",h:"",bg:"#0b0d10",c:["#f2b544","#2f5fe0","#f0503c","#fff6e3"],s:["play","book","panels"],k:"star"},
 ramadan:{n:"رمضان",h:"رمضان كريم",bg:"#131a3a",c:["#f7c653","#1f9488","#d9653f","#fff1d0"],s:["lantern","moon"],k:"star"},
 fitr:{n:"عيد الفطر",h:"عيدكم مبارك",bg:"#0d4f55",c:["#ffd65c","#ff7d66","#77dcc0","#fffaf0"],s:["moon","balloon"],k:"balloon"},
 adha:{n:"عيد الأضحى",h:"أضحى مبارك",bg:"#4a2a18",c:["#f8ead0","#e59a3c","#b9683c","#1d120b"],s:["sheep","moon"],k:"star"},
 saudi:{n:"اليوم الوطني",h:"كل عام والوطن بخير",bg:"#053b20",c:["#ffffff","#27b567","#d5b965","#f4fff8"],s:["palm","burst"],k:"star"},
 year:{n:"رأس السنة",h:"سنة جديدة سعيدة",bg:"#17133a",c:["#ffe07a","#ff5c8d","#58cdfb","#ffffff"],s:["burst","star"],k:"burst"}};
function auto(d){const p=Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric"}).formatToParts(d).map(x=>[x.type,+x.value])),m=d.getMonth()+1,q=d.getDate();
 if(p.month==9)return"ramadan";if(p.month==10&&p.day<=4)return"fitr";if(p.month==12&&p.day>=8&&p.day<=13)return"adha";if(m==9&&q>=22&&q<=24)return"saudi";if(m==12&&q==31||m==1&&q<=2)return"year";return"none"}

const q0 = new URLSearchParams(location.search).get("event"), id = E[q0] ? q0 : auto(new Date), e = E[id], calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pc = new Map, P = d => { let p = pc.get(d); if (!p) pc.set(d, p = new Path2D(d)); return p }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const sc = new Map, shade = (h, k) => { const q = h + k; let r = sc.get(q); if (!r) { const n = parseInt(h.slice(1), 16), f = v => cl(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); sc.set(q, r = `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`) } return r };
const ink = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150 ? "#0b0d10" : "#fff6e3" };
const shape = (g, n, x, y, s, r, only) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s / 100, s / 100); g.translate(-50, -50); for (const [d, c] of S[n]) { g.fillStyle = only || e.c[c]; g.fill(P(d)) } g.restore() };
/* حلقة رسم توقف لحالها إذا اللوحة برا الشاشة أو الصفحة مخفية */
function stage(cv, draw) {
  const g = cv.getContext("2d"), o = { W: 1, H: 1, T: 0, m: { x: 0, y: 0, on: 0 }, g, dt: 0 }; let on = false, id = 0, lt = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.5), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; o.W = W; o.H = H; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); draw(o) };
  const loop = t => { id = 0; if (!on || document.hidden) return; o.dt = Math.min(.05, (t - lt) / 1000); o.T += o.dt; lt = t; g.clearRect(0, 0, o.W, o.H); draw(o); id = requestAnimationFrame(loop) }, go = () => { if (!id && on && !document.hidden) { lt = performance.now(); id = requestAnimationFrame(loop) } };
  o.go = go; new ResizeObserver(size).observe(cv); size(); new IntersectionObserver(x => { on = x[0].isIntersecting; go() }).observe(cv); document.addEventListener("visibilitychange", go); return o
}
/* البوابات. el = العنصر اللي يستقبل الحركة، place(i, x, w) يحرك الروابط مع كل بوابة، top/tall = مكان الحروف */
function gates(cv, { el = cv, place, top = .2, tall = .6, focus = () => -1, tile } = {}) {
  const gt = [1, 1, 1], gv = [0, 0, 0], col = e.c.slice(0, 3), dark = col.map(c => shade(c, -.13)), ik = col.map(ink);
  const o = stage(cv, ({ W, H, T, m, g }) => {
    const hot = m.on ? cl(Math.floor(m.x / W * 3), 0, 2) : focus(); let sum = 0;
    for (let i = 0; i < 3; i++) { gv[i] = (gv[i] + ((hot >= 0 ? (hot === i ? 1.75 : .7) : 1 + Math.sin(T * 1.1 + i * 2.1) * (calm ? 0 : .13)) - gt[i]) * .05) * .84; gt[i] += gv[i]; sum += gt[i] }
    let x = 0; for (let i = 0; i < 3; i++) {
      const w = gt[i] / sum * W, k = Math.min(34, W * .035, H * .16), l = G[i]; g.save(); g.beginPath(); g.moveTo(i ? x + k : 0, 0); g.lineTo(i < 2 ? x + w + k + 1 : W, 0); g.lineTo(i < 2 ? x + w - k + 1 : W, H); g.lineTo(i ? x - k : 0, H); g.clip(); g.fillStyle = col[i]; g.fillRect(x - k, 0, w + 2 * k + 1, H);
      const z = tile || cl(H * .15, 64, 104), n = e.s[i % e.s.length]; for (let r = -1; r < H / z + 1; r++) for (let q = -1; q < w / z + 2; q++) shape(g, n, x + q * z + (r % 2 ? z / 2 : 0), ((r * z + (calm ? 0 : T) * 16 * (i == 1 ? -1 : 1)) % (H + z) + H + z) % (H + z) - z / 2, z * .5, calm ? 0 : Math.sin(T + q + r) * .16, dark[i]);
      const hh = H * tall, pad = w * .15, sx = Math.min((w - 2 * pad) / (l.x1 - l.x0), hh / 460 * 1.9), sy = hh / 460; g.translate(x + w / 2 - (l.x0 + l.x1) / 2 * sx, H * (top + tall / 2) - 512 * sy); g.scale(sx, sy); g.fillStyle = ik[i]; g.fill(P(l.d), "evenodd"); g.restore(); if (place) place(i, x, w); x += w
    }
  });
  el.addEventListener("pointermove", v => { if (v.pointerType === "touch") return; const r = cv.getBoundingClientRect(); o.m = { x: v.clientX - r.left, y: v.clientY - r.top, on: 1 } }); el.addEventListener("pointerleave", () => o.m = { x: 0, y: 0, on: 0 }); return o
}
/* الأركيد: تكسر حروف الشعار أو أشكال المناسبة. ثلاث محاولات، وأعلى نتيجة تنحفظ بجهاز الزائر */
function arcade(cv, onState) {
  let wall = [], u = 1, n0 = 1, face = 0, k = "", pad = 0, balls = [], bits = [], play = false, sc_ = 0, lives = 3, best = 0, shown = "", keys = 0, combo = 0, note = 0, ac;
  try { best = +localStorage.getItem("a21-arcade") || 0 } catch {}
  const beep = f => { if (!play) return; try { ac = ac || new AudioContext; const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = "square"; o.frequency.value = f; a.gain.setValueAtTime(.035, t); a.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + .1) } catch {} };
  const say = () => { const s = play + "|" + sc_ + "|" + lives + "|" + best; if (s !== shown) { shown = s; onState?.({ play, score: sc_, lives, best }) } };
  function build(W, H) {
    const w = W < 600 ? 34 : 62, h = Math.floor(H * .62 / (u = W / w)), c = document.createElement("canvas"); c.width = w; c.height = h; const q = c.getContext("2d", { willReadFrequently: true });
    if (!face) { const s = Math.min(w * .86 / 808, h * .92 / 460); q.translate(w / 2 - 474 * s, h * .52 - 512 * s); q.scale(s, s); G.forEach((l, i) => { q.fillStyle = e.c[i]; q.fill(P(l.d), "evenodd") }) }
    else { const s = Math.min(h * .95, w * .9 / e.s.length); e.s.forEach((n, i) => shape(q, n, w / 2 + (i - (e.s.length - 1) / 2) * s * 1.02, h * .5, s)) }
    const a = q.getImageData(0, 0, w, h).data; wall = []; for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] > 110) wall.push({ x: i % w * u, y: H * .07 + Math.floor(i / w) * u, c: `rgb(${a[i * 4]},${a[i * 4 + 1]},${a[i * 4 + 2]})`, d: Math.random() * 18 }); n0 = wall.length
  }
  const serve = (W, H) => ({ x: pad || W / 2, y: H * .9, vx: rnd(-3, 3), vy: -5, wait: .8 });
  const o = stage(cv, ({ W, H, T, m, g, dt }) => {
    if (k !== W + "x" + H) { k = W + "x" + H; build(W, H); pad = W / 2; balls = [serve(W, H)] }
    const pw = Math.max(84, W * .14), py = H * .94, sp = cl(H * .012, 5, 9) * (play ? 1 + Math.min(.5, sc_ / 9000) : .8) * dt * 60;
    g.fillStyle = shade(e.bg, -.45); g.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { g.fillStyle = e.c[i % 4] + "66"; const s = 2 + i % 3 * 2; g.fillRect(i * .618 % 1 * W, (i * .377 % 1 * H + T * (8 + i % 5 * 9)) % H, s, s) }
    const lo = balls.reduce((a, b) => b.vy > 0 && b.y > a.y ? b : a, { y: -1, x: W / 2 + Math.sin(T) * W * .2 }); if (play) { if (keys) m.x = cl(pad + keys * W * .02, 0, W); pad += ((m.on || keys ? m.x : pad) - pad) * .45 } else pad += (lo.x - pad) * .14; pad = cl(pad, pw / 2, W - pw / 2);
    if (!calm || play) for (const b of [...balls]) if (b.wait > 0) { b.wait -= dt; b.x = pad; b.y = py - 10 } else for (let q = 0; q < 2; q++) {
      const v = Math.hypot(b.vx, b.vy) || 1; b.x += b.vx / v * sp / 2; b.y += b.vy / v * sp / 2; if (b.x < 6) b.vx = Math.abs(b.vx); if (b.x > W - 6) b.vx = -Math.abs(b.vx); if (b.y < 6) b.vy = Math.abs(b.vy);
      if (b.vy > 0 && b.y > py - 8 && b.y < py + 14 && Math.abs(b.x - pad) < pw / 2 + 8) { b.vy = -5; b.vx = (b.x - pad) / pw * 11 + rnd(-.4, .4); combo = 0; beep(220) }
      if (b.y > H + 12) { balls = balls.filter(z => z !== b); if (!balls.length) { if (play && --lives <= 0) { play = false; if (sc_ > best) { best = sc_; try { localStorage.setItem("a21-arcade", best) } catch {} } beep(90) } else beep(130); balls = [serve(W, H)] } break }
      const h = wall.find(z => b.x > z.x - 5 && b.x < z.x + u + 5 && b.y > z.y - 5 && b.y < z.y + u + 5);
      if (h) { if (Math.abs(b.x - h.x - u / 2) > Math.abs(b.y - h.y - u / 2)) b.vx = Math.abs(b.vx) * (b.x < h.x + u / 2 ? -1 : 1); else b.vy = Math.abs(b.vy) * (b.y < h.y + u / 2 ? -1 : 1); const all = wall.filter(z => Math.hypot(z.x - h.x, z.y - h.y) < u * 2.1); wall = wall.filter(z => !all.includes(z)); for (const z of all) if (!calm) bits.push({ x: z.x, y: z.y, vx: rnd(-3, 3), vy: rnd(-5, 0), s: Math.random() < .2 ? 24 : 8, l: 1, c: z.c }); if (play) { combo++; sc_ += all.length * 10 * Math.min(5, combo); beep(330 + Math.min(12, combo) * 55); if (note < sc_ && sc_ - note > 2500 && balls.length < 3) { note = sc_; balls.push(serve(W, H)) } } }
    }
    if (wall.length < n0 * .1) { face ^= 1; build(W, H); if (play) { sc_ += 500; beep(880) } }
    for (const z of wall) { if (z.d > 0) { z.d--; if (!calm) continue } g.fillStyle = z.c; g.fillRect(z.x + 1, z.y + 1, u - 2, u - 2); g.fillStyle = "#fff7"; g.fillRect(z.x + 1, z.y + 1, u - 2, u * .18); g.fillStyle = "#0005"; g.fillRect(z.x + 1, z.y + u * .78, u - 2, u * .2) }
    if (bits.length > 140) bits.splice(0, bits.length - 140); for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .4; b.l -= .025; g.globalAlpha = cl(b.l * 2, 0, 1); if (b.s > 10) shape(g, e.k, b.x, b.y, b.s, b.l * 6, b.c); else { g.fillStyle = b.c; g.fillRect(b.x, b.y, b.s, b.s) } } g.globalAlpha = 1; bits = bits.filter(b => b.l > 0);
    for (let i = 0; i < 3; i++) { g.fillStyle = e.c[i]; g.fillRect(pad - pw / 2 + i * pw / 3, py, pw / 3, 12) } g.fillStyle = "#fff"; for (const b of balls) g.fillRect(b.x - 6, b.y - 6, 12, 12); g.fillStyle = "#0003"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5); say()
  });
  const at = v => { const r = cv.getBoundingClientRect(); o.m = { x: v.clientX - r.left, y: v.clientY - r.top, on: 1 } };
  const start = () => { if (play) return; play = true; sc_ = note = combo = 0; lives = 3; face = 0; build(o.W, o.H); balls = [serve(o.W, o.H)]; say() };
  cv.addEventListener("pointerdown", v => { at(v); start(); cv.focus({ preventScroll: true }) }); cv.addEventListener("pointermove", at);
  cv.addEventListener("keydown", v => { if (v.key === "ArrowLeft" || v.key === "ArrowRight") { keys = v.key === "ArrowLeft" ? -1 : 1; v.preventDefault() } else if (v.key === "Enter" || v.key === " ") { start(); v.preventDefault() } }); cv.addEventListener("keyup", () => keys = 0); cv.addEventListener("blur", () => keys = 0);
  return { start }
}
/* أول دخول بالجلسة: البوابات مقفلة ثم تنفتح */
function intro() {
  if (calm) return; try { if (sessionStorage.getItem("a21-in")) return; sessionStorage.setItem("a21-in", 1) } catch { return }
  const b = document.createElement("div"); b.setAttribute("aria-hidden", "true"); b.style.cssText = "position:fixed;inset:0;z-index:999;pointer-events:none;direction:ltr;overflow:hidden";
  b.innerHTML = [0, 1, 2].map(i => `<svg viewBox="${[60, 372, 692][i]} 270 ${[282, 286, 196][i]} 484" style="position:absolute;top:0;height:100%;left:${i * 33.33}%;width:33.5%;padding:0 4vw;background:${e.c[i]}"><path fill="${ink(e.c[i])}" fill-rule="evenodd" d="${G[i].d}"/></svg>`).join(""); document.body.prepend(b);
  [...b.children].forEach((x, i) => x.animate([{ transform: "none" }, { transform: `translateY(${i % 2 ? 101 : -101}%)` }], { duration: 520, delay: 380 + i * 70, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" })); setTimeout(() => b.remove(), 1150)
}
/* داخل المواقع: خط بثلاث ألوان تحت الشريط، ويصير شريط تهنئة أيام المناسبات، وتوقيع حي أسفل الصفحة */
function dress() {
  e.c.forEach((c, i) => { document.documentElement.style.setProperty("--c" + i, c); document.documentElement.style.setProperty("--k" + i, ink(c)) });
  document.documentElement.style.setProperty("--g3", `linear-gradient(90deg,${e.c[0]} 33.3%,${e.c[1]} 33.3% 66.6%,${e.c[2]} 66.6%)`); const top = document.querySelector("header.top"); if (top) { const d = document.createElement("div"); d.className = "g3" + (e.h ? " ev" : ""); if (e.h) { const c = document.createElement("canvas"), s = document.createElement("strong"); c.setAttribute("aria-hidden", "true"); s.textContent = e.h; d.append(c, s); top.after(d); strip(c) } else top.after(d) }
  const im = document.querySelector("footer .by img"); if (im) { const c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "A21"); im.replaceWith(c); gates(c, { el: c.closest("a"), top: .17, tall: .66, tile: 30 }) }
}
const strip = c => stage(c, ({ W, H, T, g }) => { for (let i = 0; i < 3; i++) { g.save(); g.beginPath(); g.rect(W / 3 * i, 0, W / 3 + 1, H); g.clip(); g.fillStyle = e.c[i]; g.fillRect(0, 0, W, H); for (let x = 0; x < W / 52 + 1; x++) shape(g, e.s[x % e.s.length], ((x * 52 + (calm ? 0 : T) * 14) % (W + 52)) - 26, H / 2, H * .62, 0, shade(e.c[i], -.16)); g.restore() } });
window.A21 = { id, e, gates, arcade, intro, dress, ink };
if (document.body) intro();
})();
