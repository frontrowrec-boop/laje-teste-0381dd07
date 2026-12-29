/* A escola em 3D: poucos poligonos, luz por vertice, texturas pequenas. Sem biblioteca nenhuma.
   CENA.abre(canvas, base) carrega; CENA.vai(pose, seg) move a camera; CENA.artista / CENA.porta mudam o que aparece. Coordenadas: x direita, y para dentro da escola, z altura. */
const CENA = (() => {
  let g, cv, P = {}, T = {}, M = [], J, base = "", W = 1, H = 1, tempo = 0, ant = 0, roda = false, parado = false, naAbertura = true;
  const lp = (a, b, k) => a + (b - a) * k, lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = x => { x = lim(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10) };
  /* ---------- matrizes ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++)s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s } return o };
  const persp = (fy, as, n, f, sy) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, -sy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]) };
  const olha = (e, c) => { let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], n = Math.hypot(...z); z = z.map(q => q / n); let x = [z[2], 0, -z[0]]; n = Math.hypot(...x); x = x.map(q => q / n); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]) };
  const gl3 = p => [p[0], p[2], -p[1]];
  /* ---------- programas ---------- */
  const VS = `#version 300 es
precision highp float;in vec3 p;in vec2 u;in vec4 c;uniform mat4 m;uniform mat4 mo;uniform float pisca,espelho;out vec2 vu;out vec3 vc;out float vd;out float vy;
void main(){vec4 q=mo*vec4(p,1.);vy=q.y;q.y*=espelho;gl_Position=m*q;vu=vec2(u.x,1.-u.y);vec4 k=pow(c,vec4(1.6))*2.;vc=k.rgb+k.a*pisca*vec3(.80,1.,.74);vd=gl_Position.w;}`;
  const FS = `#version 300 es
precision highp float;in vec2 vu;in vec3 vc;in float vd;in float vy;uniform sampler2D t;uniform vec4 cor;uniform vec4 nev;uniform float alfa,corta;out vec4 o;
void main(){if(corta>.5&&vy<.0)discard;vec4 q=texture(t,vu);if(q.a<alfa)discard;vec3 k=q.rgb*vc*cor.rgb;k=mix(k,nev.rgb,clamp(1.-exp(-max(vd-3.,0.)*nev.a),0.,.92));o=vec4(k,cor.a*(alfa>0.?1.:1.));}`;
  const VB = `#version 300 es
precision highp float;uniform mat4 m;uniform vec3 o,dx,dy;uniform vec4 uv;uniform float espelho;out vec2 u;out vec2 w;void main(){vec2 k=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));w=k;vec3 q=o+dx*k.x+dy*k.y;q.y*=espelho;gl_Position=m*vec4(q,1.);u=vec2(mix(uv.x,uv.z,k.x),mix(uv.y,uv.w,1.-k.y));}`;
  const FB = `#version 300 es
precision highp float;in vec2 u;in vec2 w;uniform sampler2D t;uniform vec4 cor,luz;uniform int modo;out vec4 o;
void main(){vec4 q;if(modo==1){vec3 c=texture(t,vec2(clamp(u.x,.004,.996)*.5,u.y)).rgb;float a=smoothstep(.05,.94,texture(t,vec2(clamp(u.x,.004,.996)*.5+.5,u.y)).r);q=vec4(min(c,vec3(a))/max(a,.02),a);}else q=texture(t,u);
 if(modo==3){float b=1.-smoothstep(.1,1.,length((w-.5)*2.));o=vec4(0.,0.,0.,b*cor.a);return;}
 if(modo==2){float b=(1.-smoothstep(.0,.5,length((w-.5)*vec2(1.,1.))));o=vec4(cor.rgb*b*b,1.)*cor.a;return;}
 vec3 k=q.rgb*cor.rgb+q.rgb*luz.rgb*smoothstep(.25,1.,w.y)*luz.a;o=vec4(k,1.)*q.a*cor.a;}`;
  function prog(v, f) { const s = (t, c) => { const o = g.createShader(t); g.shaderSource(o, c); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o }, p = g.createProgram(); g.attachShader(p, s(g.VERTEX_SHADER, v)); g.attachShader(p, s(g.FRAGMENT_SHADER, f)); ["p", "u", "c"].forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name) } return { p, u } }
  function textura(im, rep, mip = true) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); const r = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, r); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, r); if (mip) g.generateMipmap(g.TEXTURE_2D); return t }
  const imagem = (u, t = 3) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => t ? setTimeout(() => imagem(u, t - 1).then(ok, no), 500 * (4 - t)) : no(Error("não abriu " + u)); i.src = u });
  const menor = (i, w) => { const k = Math.min(1, w / i.width), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c };
  function malha(buf, j, tipo) { return j.mat.map(m => { const a = g.createVertexArray(), v = g.createBuffer(), i = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, v); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(buf, m.v[0], m.v[1] * 20), g.STATIC_DRAW); [0, 1, 2].forEach(k => g.enableVertexAttribArray(k)); g.vertexAttribPointer(0, 3, g.SHORT, false, 20, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 8); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 20, 16); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(buf, m.i[0], m.i[1]), g.STATIC_DRAW); g.bindVertexArray(null); return { a, n: m.i[1], m: m.m } }) }
  /* ---------- carga ---------- */
  const MATS = ["parede", "piso", "teto", "armario", "armario2", "fundoarm", "metal", "madeira", "tubo", "mural", "fachada", "tijolo", "janela", "janelaon", "asfalto", "calcada", "grade", "letra", "lado", "placas", "relogio", "lixo", "ceu", "brilho"];
  async function abre(canvas, pasta, conta) {
    cv = canvas; base = pasta; g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "default" }); if (!g) throw Error("sem WebGL 2");
    P.m = prog(VS, FS); P.b = prog(VB, FB); let n = 0; const mais = x => { conta && conta(++n / (MATS.length + 2)); return x };
    const [j, b] = await Promise.all([fetch(base + "escola.json" + V_).then(r => r.json()).then(mais), fetch(base + "escola.bin" + V_).then(r => r.arrayBuffer()).then(mais), ...MATS.map(m => imagem(base + m + ".webp" + V_).then(i => { T[m] = textura(i, m !== "brilho"); mais() }))]);
    J = j; M = malha(b, j); { const c = document.createElement("canvas"); c.width = c.height = 2; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 2, 2); T.branco = textura(c, true); x.fillStyle = "#4c7a3c"; x.fillRect(0, 0, 2, 2); T.folha = textura(c, true); x.fillStyle = "#0a0810"; x.fillRect(0, 0, 2, 2); T.lado2 = textura(c, true) }
    tam(); addEventListener("resize", tam); roda = true; requestAnimationFrame(quadro);
  }
  let V_ = "", escala = 1.3;
  function tam() { const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, escala); W = cv.width = Math.max(2, Math.round(w * k)); H = cv.height = Math.max(2, Math.round(h * k)) }
  /* ---------- camera ----------  pose: de, para, l (largura que precisa caber no alvo), a (altura), sy (desloca o centro da tela) */
  const POSE = {
    rua: () => ({ de: [-1.6, -24.5, 1.15], para: [0, -.8, 6.2], l: 7.1, a: 12.6, sy: 0 }),
    titulo: () => ({ de: [.35, -19.5, .75], para: [0, -.8, 6.35], l: 6.9, a: 14.7, sy: -.012 }),
    porta: () => ({ de: [0, -5.2, 1.35], para: [0, 6, 1.5], l: 3.6, a: 3.4, sy: 0 }),
    menu: () => ({ de: [.62, .95, 1.5], para: [-.14, 7.2, 1.42], l: 2.35, a: 5.2, sy: .02 }),
    artista: () => { const y = J.lug[S.lug]; return { de: [1.62, y - .22, 1.32], para: [-.75, y + .02, .98], l: 1.2, a: 3.34, sy: .37 } },
    ficha: () => { const y = J.lug[S.lug]; return { de: [1.2, y - .75, 1.5], para: [-.75, y + .16, 1.30], l: .98, a: 1.7, sy: .42 } },
    noite: () => { const y = J.portas[S.porta]; return { de: [-.96, y, 1.45], para: [1.9, y, 1.42], l: 1.86, a: 3.75, sy: .34 } },
    entra: () => { const y = J.portas[S.porta]; return { de: [1.35, y, 1.5], para: [2.9, y, 1.45], l: 1.5, a: 1.6, sy: .1 } },
    cartao: () => ({ de: [-.35, 1.1, 1.62], para: [-1.9, 2.15, 1.72], l: 1.5, a: 2.1, sy: .1 }),
    fim: () => ({ de: [.1, 17.2, 1.45], para: [0, 25, 1.7], l: 2.4, a: 3.6, sy: 0 })
  };
  const S = { lug: 0, porta: 0, hora: 0, foco: 0 }, C = { de: [0, -24, 1], para: [0, 0, 6], fy: .8, sy: 0 }; let mov = null, nome = "rua", deriva = 1;
  const alvo = n => { const p = POSE[n](), as = W / H, d = Math.hypot(p.para[0] - p.de[0], p.para[1] - p.de[1], p.para[2] - p.de[2]), fy = Math.max(2 * Math.atan(p.l / 2 / d / as), 2 * Math.atan(p.a / 2 / d)); const larga = lim((as - .75) / .6, 0, 1); return { de: p.de, para: p.para, fy: Math.min(fy, 1.75), sy: p.sy * (1 - larga) } };
  function vai(n, seg = 1.1, via) { nome = n; const b = alvo(n); if (!seg) { Object.assign(C, JSON.parse(JSON.stringify(b))); mov = null; return Promise.resolve() } return new Promise(ok => { mov = { a: { de: [...C.de], para: [...C.para], fy: C.fy, sy: C.sy }, n, t0: performance.now(), seg, ok, via } }) }
  function anda(t) { const m = mov, b = alvo(nome), x = (A, B, k) => A.map((q, i) => lp(q, B[i], k)); if (m) { const k = suave((t - m.t0) / 1000 / m.seg); if (m.via) { const v = POSE[m.via](), u = 1 - k; C.de = m.a.de.map((q, i) => u * u * q + 2 * u * k * v.de[i] + k * k * b.de[i]); const k2 = suave((t - m.t0) / 1000 / m.seg * 1.08); C.para = m.a.para.map((q, i) => (1 - k2) * (1 - k2) * q + 2 * (1 - k2) * k2 * v.para[i] + k2 * k2 * b.para[i]) } else { C.de = x(m.a.de, b.de, k); C.para = x(m.a.para, b.para, k) } C.fy = lp(m.a.fy, b.fy, k); C.sy = lp(m.a.sy, b.sy, k); if (k >= 1) { mov = null; m.ok() } } else { C.de = b.de; C.para = b.para; C.fy = b.fy; C.sy = b.sy } }
  /* ---------- pecas soltas: artista, capas, brilhos ---------- */
  const gente = {}; /* id -> {t: textura parada, cx, topo, base} */ const capas = {};
  function poeGente(id, url, caixa) { gente[id] = { cx: caixa.cx, topo: caixa.topo, base: caixa.base, t: null }; imagem(url).then(i => gente[id].t = textura(i, false)) }
  function poeCapa(k, fundo, frente) { const c = capas[k] = capas[k] || {}; if (c.f !== fundo) { c.f = fundo; imagem(fundo).then(i => { if (c.f === fundo) { const a = c.tf; c.tf = textura(menor(i, 640), false); a && g.deleteTexture(a) } }) } if (c.p !== frente) { c.p = frente; imagem(frente).then(i => { if (c.p === frente) { const a = c.tp; c.tp = textura(menor(i, 720), false); a && g.deleteTexture(a) } }) } }
  let vid = null, tv = null, vidDe = "", vidOk = false; const video = (v, id) => { vid = v; vidDe = id; vidOk = false };
  function carta(tex, o, dx, dy, uv, cor, luz, modo, esp = 1) { const b = P.b; g.uniform3fv(b.u.o, gl3(o)); g.uniform3fv(b.u.dx, gl3(dx)); g.uniform3fv(b.u.dy, gl3(dy)); g.uniform4fv(b.u.uv, uv); g.uniform4fv(b.u.cor, cor); g.uniform4fv(b.u.luz, luz); g.uniform1i(b.u.modo, modo); g.uniform1f(b.u.espelho, esp); g.bindTexture(g.TEXTURE_2D, tex); g.drawArrays(g.TRIANGLE_STRIP, 0, 4) }
  const ALTO = { torres: 1.78, prince: 1.80, mosca: 1.80, lipeh: 1.78, lazzaro: 1.76 };
  function pessoa(id, x, y, esp, a = 1, esc = 1, sombra = true) {
    const q = gente[id]; if (!q || !q.t) return; const dxy = [C.de[0] - x, C.de[1] - y], n = Math.hypot(...dxy); a *= Math.min(1, Math.max(0, (n - .85) / .45)); if (a <= 0) return; const r = [-dxy[1] / n, dxy[0] / n, 0], A = (ALTO[id] || 1.78) * esc, usa = vidDe === id && vidOk; const ind = [1, 1, 1];
    if (sombra && esp > 0) carta(T.branco, [x - r[0] * .5 - .0, y - r[1] * .5 - .0, .012].map((v, i) => v + [-.36 * (-r[1]), -.36 * r[0], 0][i]), [r[0], r[1], 0], [-r[1] * .72, r[0] * .72, 0], [0, 0, 1, 1], [0, 0, 0, .62], [0, 0, 0, 0], 3);
    if (usa) { const alt = q.base - q.topo, HH = A * 1120 / alt, L = HH * 512 / 1120, z0 = -(1120 - q.base) / alt * A; carta(tv, [x - r[0] * L * q.cx, y - r[1] * L * q.cx, z0], [r[0] * L, r[1] * L, 0], [0, 0, HH], [0, 0, 1, 1], [ind[0] * .96, ind[1] * .98, ind[2] * .94, a], [.10, .13, .08, 1], 1, esp) }
    else { const L = A * 344 / 940; carta(q.t, [x - r[0] * L / 2, y - r[1] * L / 2, 0], [r[0] * L, r[1] * L, 0], [0, 0, A], [0, 0, 1, 1], [.96, .98, .94, a], [.10, .13, .08, 1], 0, esp) }
  }
  /* ---------- quadro ---------- */
  const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), MM = new Float32Array([.001, 0, 0, 0, 0, .001, 0, 0, 0, 0, .001, 0, 0, 0, 0, 1]); let pisca = 1, px = 0, py = 0, tx = 0, ty = 0;
  const HORAC = [[1, .20, .05], [1, .10, .55], [.15, .45, 1], [1, .55, .2]];
  let extra = null;
  function quadro(t) {
    if (!roda) return; requestAnimationFrame(quadro); if (parado || document.hidden) { ant = t; return } const dt = Math.min(.05, (t - ant) / 1000); ant = t; tempo += dt; anda(t);
    px += (tx - px) * Math.min(1, dt * 3); py += (ty - py) * Math.min(1, dt * 3);
    { const q = tempo % 7.3; pisca = q > 6.2 && q < 6.95 ? (Math.sin(q * 71) > .1 ? 1 : .12) : 1 }
    const fora = C.de[1] < -.2, vivo = deriva, de = [C.de[0] + (Math.sin(tempo * .43) * .035 + px * .09) * vivo * (fora ? 5 : 1), C.de[1] + (fora ? 0 : Math.cos(tempo * .37) * .02) * vivo, C.de[2] + (Math.sin(tempo * .61) * .014 - py * .05) * vivo * (fora ? 3 : 1)];
    const pr = persp(C.fy, W / H, .05, 90, C.sy), vista = olha(gl3(de), gl3(C.para)), m = mul(pr, vista), dentro = C.de[1] > -9;
    if (vid && vid.readyState > 1 && !vid.paused) { if (!tv) { tv = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tv); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b) } g.bindTexture(g.TEXTURE_2D, tv); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, vid); vidOk = true } catch (e) { } }
    g.viewport(0, 0, W, H); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); const n0 = fora ? [.16, .06, .20] : [.030, .034, .026]; g.clearColor(...n0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.activeTexture(g.TEXTURE0);
    const nev = fora ? [.30, .12, .28, .004] : [.035, .045, .032, .035];
    const mundo = (esp, quais) => { const q = P.m; g.useProgram(q.p); g.uniformMatrix4fv(q.u.m, false, m); g.uniformMatrix4fv(q.u.mo, false, MM); g.uniform1f(q.u.pisca, pisca); g.uniform1f(q.u.espelho, esp); g.uniform1f(q.u.corta, esp < 0 ? 1 : 0); g.uniform4fv(q.u.nev, nev); for (const k of M) { if (!quais(k.m)) continue; const gr = k.m === "grade"; g.uniform1f(q.u.alfa, gr ? .5 : 0); g.uniform4f(q.u.cor, 1, 1, 1, k.m === "piso" ? .80 : 1); g.bindTexture(g.TEXTURE_2D, T[k.m] || T.branco); g.bindVertexArray(k.a); g.drawElements(g.TRIANGLES, k.n, g.UNSIGNED_SHORT, 0) } g.bindVertexArray(null) };
    const solto = () => { const b = P.b; g.useProgram(b.p); g.uniformMatrix4fv(b.u.m, false, m) };
    /* ceu */
    if (fora) { solto(); g.depthMask(false); carta(T.ceu, [-58, 38, -4.5], [116, 0, 0], [0, 0, 58], [.0, 0, 1, 1], [1, 1, 1, 1], [0, 0, 0, 0], 0); g.depthMask(true) }
    const capasF = esp => { solto(); for (let k = 0; k < 4; k++) { const c = capas[k], y = J.portas[k]; if (!c || !c.tf) continue; g.disable(g.BLEND); const L = 3.5, A = L * 1.2; carta(c.tf, [2.95, y + L / 2, -.62], [0, -L, 0], [0, 0, A], [0, 0, 1, 1], [.92, .92, .92, 1], [0, 0, 0, 0], 0, esp); if (c.tp) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); const Z = 3.02, B = Z * 1.2, bal = Math.sin(tempo * 1.1 + k) * .012; carta(c.tp, [2.28, y + Z / 2 + .0, -.42 + bal * .4], [0, -Z, 0], [0, 0, B], [0, 0, 1, 1], [1, 1, 1, 1], [0, 0, 0, 0], 0, esp); g.depthMask(true); g.disable(g.BLEND) } } };
    const quem = esp => { solto(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); if (nome === "menu" || (mov && S.solo)) pessoa(S.eu, .36, 5.0, esp); if (["artista", "ficha"].includes(nome) || (mov && S.fila)) { const L = S.ordem.map((id, i) => [id, J.lug[i]]).sort((a, b) => Math.abs(b[1] - C.de[1]) - Math.abs(a[1] - C.de[1])); for (const [id, y] of L) pessoa(id, -.78, y, esp, 1) } g.disable(g.BLEND) };
    if (dentro) { /* reflexo no piso encerado */ g.frontFace(g.CW); mundo(-1, k => !["piso", "asfalto", "calcada", "fachada", "tijolo", "grade", "letra", "lado", "lado2", "folha"].includes(k)); capasF(-1); g.depthMask(false); quem(-1); g.depthMask(true); g.frontFace(g.CCW); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); mundo(1, k => k === "piso"); g.disable(g.BLEND) }
    mundo(1, k => k !== "piso" || !dentro); if (dentro) { capasF(1); quem(1) }
    /* relogio: ponteiros de verdade */
    if (dentro) { solto(); const h = S.relogio, c = [0, 24.86, 2.74], pt = (a, l, w) => { const s = Math.sin(a), k = Math.cos(a); carta(T.branco, [c[0] - k * w / 2 - s * .03, c[1], c[2] + s * w / 2 - k * .03], [k * w, 0, -s * w], [s * l, 0, k * l], [0, 0, 1, 1], [.05, .04, .03, 1], [0, 0, 0, 0], 0) }; pt(h / 12 * 6.2832, .13, .022); pt((h % 1) * 6.2832, .19, .014) }
    /* luz no ar */
    solto(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.depthMask(false); const halo = (p, r, c, a) => { const z = [gl3(de)[0] - p[0], 0, 0], v = [de[0] - p[0], de[1] - p[1]], n = Math.hypot(...v) || 1, d = [-v[1] / n, v[0] / n, 0]; carta(T.branco, [p[0] - d[0] * r, p[1] - d[1] * r, p[2] - r], [d[0] * r * 2, d[1] * r * 2, 0], [0, 0, r * 2], [0, 0, 1, 1], [...c, a], [0, 0, 0, 0], 2) };
    if (dentro) { [2, 4.6, 8, 12, 20, 23.2].forEach(y => halo([0, y, 2.78], .85, [.62, .85, .56], .20)); halo([0, 16, 2.78], .85, [.62, .85, .56], .2 * pisca); J.portas.forEach((y, k) => { const f = nome === "noite" && k === S.porta ? 1.25 : .75; halo([1.7, y, 1.3], 1.5, HORAC[k], .20 * f) }) }
    if (fora) { halo([2.41, -7.2, 7.1], 1.9, [1, .55, .2], .75); halo([2.41, -7.2, 7.1], .5, [1, .85, .6], .9); [-1, 1].forEach(s => halo([s * 2.42, -6.2, 2.34], .75, [1, .66, .3], .6)); const br = .85 + .15 * Math.sin(tempo * 1.7); halo([0, -1.4, J.topo - 2.3], 5.2, [1, .22, .03], .34 * br); halo([0, -.6, 1.7], 2.1, [1, .66, .3], .42) }
    if (extra) extra({ carta, halo, solto, T, C, tempo, dt, g, de });
    g.depthMask(true); g.disable(g.BLEND);
  }
  S.relogio = 11; S.eu = "torres"; S.ordem = ["torres", "prince", "mosca", "lipeh", "lazzaro"]; S.noMenu = true;
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1 }, { passive: true });
  return { abre, vai, S, C, video, poeGente, poeCapa, imagem, set v(x) { V_ = x }, set extra(f) { extra = f }, set parado(x) { parado = x }, set deriva(x) { deriva = x }, set escala(x) { escala = x; tam() }, get escala() { return escala }, tam, get J() { return J }, get nome() { return nome }, get movendo() { return !!mov } };
})();
