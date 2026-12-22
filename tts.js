/* توليد الصوت داخل المتصفح: نموذج Supertonic 3 (الأوزان برخصة OpenRAIL-M والكود MIT © Supertone Inc.) عبر onnxruntime-web (MIT). يشتغل في Worker عشان ما تعلّق الصفحة. */
const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/", HF = "https://huggingface.co/Supertone/supertonic-3/resolve/main/";
const FILES = [["duration_predictor", 3700147], ["text_encoder", 36e6], ["vector_estimator", 256e6], ["vocoder", 101424195]];
let S = {}, cfg, idx, styles = {}, ready, gpu = false;
const post = (o, t) => self.postMessage(o, t || []);
async function file(path, onBytes) {   // ينزل مرة وحدة وينحفظ في ذاكرة المتصفح
  const c = await caches.open("fb-voice-3").catch(() => null), u = HF + path, hit = c && await c.match(u); if (hit) { const b = await hit.arrayBuffer(); onBytes?.(b.byteLength); return b }
  const r = await fetch(u); if (!r.ok) throw new Error("download " + r.status); const rd = r.body.getReader(), P = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; P.push(value); n += value.length; onBytes?.(value.length) }
  const want = +r.headers.get("content-length"); if (want && !r.headers.get("content-encoding") && n < want) throw new Error("incomplete"); const B = new Blob(P); if (c) await c.put(u, new Response(B)).catch(() => {}); return B.arrayBuffer();
}
const json = async p => JSON.parse(new TextDecoder().decode(await file(p)));
async function init() {
  importScripts(ORT + "ort.webgpu.min.js"); ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
  const all = FILES.reduce((a, f) => a + f[1], 0); let got = 0, last = 0; const tick = n => { got += n; if (Date.now() - last > 250) { last = Date.now(); post({ k: "load", p: Math.min(.99, got / all) }) } };
  [cfg, idx] = await Promise.all([json("onnx/tts.json"), json("onnx/unicode_indexer.json")]);
  let ad = null; try { ad = await navigator.gpu?.requestAdapter() } catch {} gpu = !!ad;
  const bufs = {}; for (const [n] of FILES) bufs[n] = await file(`onnx/${n}.onnx`, tick); post({ k: "load", p: 1 });
  const make = async ep => { for (const [n] of FILES) S[n] = await ort.InferenceSession.create(bufs[n], { executionProviders: ep, graphOptimizationLevel: "all" }) };
  try { await make(gpu ? ["webgpu"] : ["wasm"]) } catch (e) { if (!gpu) throw e; gpu = false; await make(["wasm"]) }
  post({ k: "ready", gpu });
}
const T = (t, d, s) => new ort.Tensor(t, d, s);
async function style(v) { if (styles[v]) return styles[v]; const j = await json(`voice_styles/${v}.json`), f = x => T("float32", Float32Array.from(x.data.flat(Infinity)), x.dims); return styles[v] = { ttl: f(j.style_ttl), dp: f(j.style_dp) } }
function clean(t, lang) {
  t = t.normalize("NFKD").replace(/[–‑—]/g, "-").replace(/[“”«»]/g, '"').replace(/[‘’´`]/g, "'").replace(/[_\[\]|\/#→←*{}<>]/g, " ").replace(/[♥☆♡©\\]|\p{Extended_Pictographic}/gu, "").replace(/ ([,.!?;:'،؛؟])/g, "$1").replace(/"{2,}/g, '"').replace(/'{2,}/g, "'").replace(/\s+/g, " ").trim();
  if (!/[.!?;:,'")\]}…،؛؟]$/.test(t)) t += "."; return `<${lang}>${t}</${lang}>`;
}
async function say(text, lang, voice, steps) {
  const st = await style(voice), s = clean(text, lang), ids = BigInt64Array.from([...s], c => { const p = c.codePointAt(0); return BigInt(p < idx.length ? idx[p] : -1) }), n = ids.length;
  const ti = T("int64", ids, [1, n]), tm = T("float32", new Float32Array(n).fill(1), [1, 1, n]);
  const dur = (await S.duration_predictor.run({ text_ids: ti, style_dp: st.dp, text_mask: tm })).duration.data[0] / 1.05, emb = (await S.text_encoder.run({ text_ids: ti, style_ttl: st.ttl, text_mask: tm })).text_emb;
  const sr = cfg.ae.sample_rate, len = Math.floor(dur * sr), chunk = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor, L = Math.floor((len + chunk - 1) / chunk), D = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor;
  let x = new Float32Array(D * L); for (let i = 0; i < x.length; i++) x[i] = Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))) * Math.cos(2 * Math.PI * Math.random());
  const lm = T("float32", new Float32Array(L).fill(1), [1, 1, L]), tot = T("float32", new Float32Array([steps]), [1]);
  for (let i = 0; i < steps; i++) x = Float32Array.from((await S.vector_estimator.run({ noisy_latent: T("float32", x, [1, D, L]), text_emb: emb, style_ttl: st.ttl, latent_mask: lm, text_mask: tm, current_step: T("float32", new Float32Array([i]), [1]), total_step: tot })).denoised_latent.data);
  const w = (await S.vocoder.run({ latent: T("float32", x, [1, D, L]) })).wav_tts.data.slice(0, len), b = new ArrayBuffer(44 + w.length * 2), v = new DataView(b), str = (o, z) => { for (let i = 0; i < z.length; i++) v.setUint8(o + i, z.charCodeAt(i)) };
  str(0, "RIFF"); v.setUint32(4, 36 + w.length * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, w.length * 2, true);
  for (let i = 0; i < w.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, w[i])) * 32767, true); return { b, dur: len / sr };
}
let q = Promise.resolve();
self.onmessage = ({ data: d }) => { q = q.then(async () => { try { await (ready ||= init()); if (d.k !== "say") return; const t = performance.now(), r = await say(d.text, d.lang, d.voice, d.steps || 5); post({ k: "wav", id: d.id, dur: r.dur, ms: performance.now() - t, b: r.b }, [r.b]) } catch (e) { if (!cfg || !S.vocoder) ready = null; post({ k: "err", id: d.id, m: String(e?.message || e) }) } }) };
