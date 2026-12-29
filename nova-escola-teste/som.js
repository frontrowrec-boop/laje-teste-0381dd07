/* Som do menu: beats da noite abafados pela parede + barulhos de menu feitos na hora */
const SOM = (() => {
  let c = null, mus, fil, fx, cv, atual = -1, laco = null, nb = null, vol = 1; const B = {}, INI = .2, DUR = [20.2105, 14.2222, 13.1507, 14.2222];
  const abre = () => { if (c) { c.state !== "running" && c.resume().catch(() => { }); return } try { if (navigator.audioSession) navigator.audioSession.type = "playback" } catch (e) { } try { c = new (window.AudioContext || webkitAudioContext)() } catch (e) { return }
    mus = c.createGain(); fil = c.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 520; fil.Q.value = .9; fx = c.createGain(); fx.gain.value = .5; const k = c.createDynamicsCompressor(); k.threshold.value = -9; k.ratio.value = 4; mus.gain.value = 0; mus.connect(fil); fil.connect(k); fx.connect(k); k.connect(c.destination);
    const n = c.sampleRate * 1.4 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < n; i++)d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) } cv = c.createConvolver(); cv.buffer = ir; const e = c.createGain(); e.gain.value = .34; fx.connect(cv); fil.connect(cv); cv.connect(e); e.connect(k);
    nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1; c.resume().catch(() => { }) };
  const nota = (f0, f1, t, tp, v, q = 0) => { const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + q; o.type = tp; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + t); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .004); g.gain.exponentialRampToValueAtTime(.0006, a + t); o.connect(g).connect(fx); o.start(a); o.stop(a + t + .02) };
  const chia = (t, f, v, q = 0, tp = "bandpass", Q = 1.2) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), a = c.currentTime + q; s.buffer = nb; s.loop = true; b.type = tp; b.frequency.value = f; b.Q.value = Q; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0006, a + t); s.connect(b).connect(g).connect(fx); s.start(a, Math.random() * .5); s.stop(a + t + .02) };
  const F = {
    anda: () => { nota(620, 410, .045, "square", .10); chia(.03, 3200, .22) },
    sim: () => { nota(196, 98, .24, "triangle", .7); nota(392, 392, .10, "square", .11); nota(587, 587, .22, "square", .10, .07); chia(.06, 1800, .3) },
    volta: () => { nota(392, 330, .08, "square", .10); nota(247, 196, .16, "square", .10, .06) },
    nao: () => { nota(140, 120, .12, "square", .14); nota(140, 110, .14, "square", .14, .12) },
    armario: () => { chia(.09, 900, .7); chia(.28, 2600, .26, .01, "bandpass", 5);[211, 433, 1130, 1873].forEach((f, i) => nota(f, f * .985, .34 - i * .06, "triangle", .22 / (i + 1))) },
    luz: () => { chia(.05, 1500, .8); nota(120, 62, .16, "triangle", .8); nota(980, 760, .05, "square", .08); chia(.22, 5200, .07, .03) },
    puxa: () => { chia(.10, 1500, .5); chia(.16, 620, .35, .05, "bandpass", 3); nota(240, 170, .07, "triangle", .35, .02) },
    fita: () => { chia(.05, 900, 1); nota(150, 70, .13, "triangle", .9); chia(.04, 2100, .7, .11); nota(320, 210, .06, "square", .12, .11); chia(.55, 480, .16, .16, "bandpass", 7); nota(74, 82, .5, "sawtooth", .05, .16) },
    bate: () => { chia(.045, 1250, .6); nota(210, 120, .07, "triangle", .5) },
    canal: () => { chia(.035, 2400, .9); nota(190, 120, .06, "square", .18); nota(9400, 9000, .22, "sine", .03, .05); chia(.12, 700, .3, .06) },
    porta: () => { chia(.9, 340, .9, 0, "lowpass", .7); nota(58, 38, .8, "sine", 1);[173, 367, 911].forEach((f, i) => nota(f, f * .97, .5, "triangle", .16 / (i + 1), .05)) },
    comeca: () => { nota(82, 41, 1.5, "sine", 1.1); chia(1.1, 500, .5, 0, "lowpass", .7);[196, 294, 392, 587].forEach((f, i) => nota(f, f, 1.1, "square", .06, .05 * i)) },
    salvou: () => { nota(880, 880, .07, "square", .07); nota(1175, 1175, .16, "square", .07, .08) } };
  const toca = n => { if (c && c.state === "running" && F[n]) try { F[n]() } catch (e) { } };
  const pega = k => B[k] || (B[k] = fetch("som/m" + k + ".mp3").then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() }).then(a => c.decodeAudioData(a)).catch(e => { B[k] = null; throw e }));
  let vez = 0; async function musica(k, perto = 0) { if (!c) return; const corte = [520, 1150, 19000][perto]; fil.frequency.setTargetAtTime(corte, c.currentTime, perto === 2 ? .35 : .25); mus.gain.setTargetAtTime([.62, .74, .9][perto] * vol, c.currentTime, .2); if (k === atual) return; atual = k; const eu = ++vez, velho = laco; try { const b = await pega(k); if (eu !== vez) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = INI; s.loopEnd = INI + DUR[k]; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .16); s.connect(g); g.connect(mus); s.start(0, INI); laco = { s, g } } catch (e) { atual = -1; return } if (velho) { velho.g.gain.setTargetAtTime(0, c.currentTime, .12); velho.s.stop(c.currentTime + .7) } }
  const cala = (t = .2) => { if (c) mus.gain.setTargetAtTime(0, c.currentTime, t) };
  document.addEventListener("visibilitychange", () => { if (!c) return; document.hidden ? c.suspend().catch(() => { }) : c.resume().catch(() => { }) });
  return { abre, toca, musica, cala, set vol(v) { vol = v; if (c) mus.gain.setTargetAtTime(.66 * v, c.currentTime, .1) }, get vol() { return vol }, get c() { return c } };
})();
