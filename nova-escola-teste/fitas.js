/* A sala de video: cada hora da noite e uma fita. A escolhida sai da pilha, entra no videocassete e a TV liga. A luz da sala e a propria imagem da TV.
   Medidas em "unidades da sala": o desenho do Blender com 2000 de altura e o centro em x = 1050. */
const FIT = (() => {
  const $ = i => document.getElementById(i), CXM = 1050, TELA = [716.9, 307.6, 1383.1, 792.4], BOCA = [759.9, 1099.8, 1296.6, 1181], VISOR = [1326, 1102, 1405, 1130];
  /* a fita na folha: 689 x 218, com o meio da frente em (345,151); a frente tem 84 de altura e 628 de largura */
  const FW = 689, FH = 218, CX = 344.5, CY = 151, MEIA = 44;
  const LUG = [{ x: 1072, y: 1312, r: -.004 }, { x: 1026, y: 1401, r: .004 }, { x: 1064, y: 1481, r: -.003 }], CASA = { x: 1028, y: 1172, s: .862, topo: .40, tam: .42, r: 0, den: 0 }, HOR = [[1, .24, .08], [1, .16, .62], [.2, .5, 1], [1, .58, .24]];
  const VS = `#version 300 es
in vec2 p;uniform vec4 uQ,uV;uniform vec3 uC;uniform vec4 uP;uniform vec2 uR;out vec2 u,m;
void main(){vec2 q=mix(uQ.xy,uQ.zw,p);float a=uP.x,z=uP.y;vec2 d=q*z;d=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));vec2 w=uP.zw+d;m=w;u=mix(uV.xy,uV.zw,p);vec2 s=(w-uC.xy)*uC.z;gl_Position=vec4(s.x/uR.x*2.,-s.y/uR.y*2.,0,1);}`;
  const LUZ = `uniform sampler2D tV;uniform vec3 uL;uniform float uT,uX,uO;
vec3 li(vec3 c){return pow(c,vec3(2.2));}vec3 sr(vec3 c){c=c/(1.+max(c-.72,0.)*.75);return pow(max(c,0.),vec3(1./2.2));}
vec3 tv(float x){vec3 v=li(textureLod(tV,vec2(clamp(x,.2,.8),.5),7.).rgb);v=mix(v,vec3(.02,.05,.55),uX);float k=max(v.r,max(v.g,v.b));return (v/(k+.10)*(.30+.9*sqrt(k))+uL*.30)*uO;}`;
  const F1 = `#version 300 es
precision highp float;in vec2 u,m;out vec4 o;uniform sampler2D tA,tB;${LUZ}
void main(){vec3 a=li(texture(tA,u).rgb),b=li(texture(tB,u).rgb);vec3 T=tv(.5+(m.x-1050.)/1600.);
 vec3 c=a*.30+b*T*3.9;
 vec2 q=max(max(vec2(716.9,307.6)-m,m-vec2(1383.,792.)),0.);float d=length(q);c+=T*(exp(-d/60.)*.035+exp(-d/260.)*.022)*step(.5,d);
 float s=exp(-pow(abs(m.x-1050.)/330.,4.))*(smoothstep(1235.,1330.,m.y)*(1.-smoothstep(1520.,1600.,m.y)));c*=1.-.45*s;
 c*=1.-.45*smoothstep(700.,1900.,abs(m.x-1050.));o=vec4(sr(c),1);}`;
  const F2 = `#version 300 es
precision highp float;in vec2 u,m;out vec4 o;uniform sampler2D tA;uniform vec4 uB;uniform vec2 uK;${LUZ}
void main(){if(uB.z>uB.x&&(m.x<uB.x||m.x>uB.z||m.y<uB.y||m.y>uB.w))discard;vec4 A=texture(tA,vec2(u.x*.5,u.y)),B=texture(tA,vec2(u.x*.5+.5,u.y));if(A.a<.01)discard;
 vec3 a=li(A.rgb/A.a),b=li(B.rgb/max(B.a,.01));vec3 T=tv(.5);vec3 c=(a*.74*(1.+uK.y)+b*T*1.9)*(1.-uK.x);o=vec4(sr(c)*A.a,A.a);}`;
  const F3 = `#version 300 es
precision highp float;in vec2 u,m;out vec4 o;uniform sampler2D tO;uniform float uOn;${LUZ}
float h(float n){return fract(sin(n*127.1)*43758.5);}
void main(){vec2 p=u*2.-1.;float r=dot(p,p);vec2 q=p*(1.+.035*r);vec2 k=q*.5+.5;
 vec2 e=abs(p)-vec2(.93);float bo=length(max(e,0.))/.07;float mk=1.-smoothstep(.85,1.,bo);
 float lin=floor(k.y*120.),tr=uX*step(.0,uX);k.x+=(h(lin+floor(uT*24.))-.5)*.05*tr*(1.-tr)*4.;
 float faixa=smoothstep(.10,.0,abs(k.y-fract(-uT*1.1)))*tr*(1.-tr)*4.;k.x+=faixa*.04;
 float ab=smoothstep(0.,1.,uOn),al=max(.004,ab*ab),la=min(1.,ab*2.2+.05);vec2 z=vec2((k.x-.5)/la+.5,(k.y-.5)/al+.5);float cab=step(0.,z.x)*step(z.x,1.)*step(0.,z.y)*step(z.y,1.);
 vec3 c;c.r=texture(tV,z+vec2(.0016+.008*faixa,0)).r;c.g=texture(tV,z).g;c.b=texture(tV,z-vec2(.0016+.008*faixa,0)).b;
 vec3 az=vec3(.05,.12,.72);c=mix(c,az,smoothstep(.35,.75,uX));c+=faixa*.35;
 vec4 t=texture(tO,vec2(z.x,z.y));c=mix(c,vec3(.98,.97,.9),t.r*smoothstep(0.,.02,z.y));
 c+=(1.-ab)*vec3(.8,.9,1.)*step(.02,ab);
 c=c*(1.10-.10*cos(k.y*360.*6.283/1.5))*(1.-.24*r*r*.5);
 c*=cab*step(.01,uOn);
 float br=smoothstep(.5,1.,1.-length((p-vec2(-.55,-.72))*vec2(1.1,2.2)))*.09;c=c*1.08+vec3(.022,.024,.03)+br*vec3(.8,.9,1.);
 o=vec4(c*mk,mk);}`;
  const F4 = `#version 300 es
precision highp float;in vec2 u,m;out vec4 o;uniform sampler2D tO;uniform vec4 uCo;uniform int uM;
void main(){if(uM==0){float t=texture(tO,u).r;o=vec4(uCo.rgb*t,t*.0);}else if(uM==1){vec2 p=abs(u*2.-1.);float a=(1.-smoothstep(.55,1.,p.x))*(1.-smoothstep(.1,1.,p.y))*uCo.a;o=vec4(0,0,0,a);}else{vec4 t=texture(tO,u);o=t;}}`;
  let cv, g, P = {}, T = {}, W = 0, H = 0, dpr = 1, q = 1, vivo = false, ant = 0, seg = 0, lento = 0, larga = false, eu = 0, pronto = false, cam = { x: 1050, y: 960, k: .4 }, zoom = null, atual = -1, chia = 0, vis = 1, some = 0, cor = [0, 0, 0], jaTem = [], toque = 0, balanca = -1, balT = 0, verTV = -1, falha = false, sel = null, mira = { x: 1050, y: 960, k: .4 };
  const F = [0, 1, 2, 3].map(i => ({ i, l: -1, x: 0, y: 0, s: 1, topo: 1, tam: 1, r: 0, den: 0, luz: 0, a: null }));
  const pega = u => pega[u] = pega[u] || CENA.imagem(u).catch(e => { delete pega[u]; throw e });
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h) } g.bindAttribLocation(p, 0, "p"); g.linkProgram(p); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n) } g.useProgram(p); u.tV && g.uniform1i(u.tV, 2); u.tA && g.uniform1i(u.tA, 0); u.tB && g.uniform1i(u.tB, 1); u.tO && g.uniform1i(u.tO, 3); return { p, u } };
  const tex = (im, pre, mip) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (mip) g.generateMipmap(g.TEXTURE_2D); return t };
  function faz() {
    cv = $("nC"); g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!g) throw Error("webgl2"); P.sala = prog(VS, F1); P.fita = prog(VS, F2); P.tela = prog(VS, F3); P.solta = prog(VS, F4);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); morre() });
    sel = document.createElement("canvas"); sel.width = sel.height = 128; const x = sel.getContext("2d"); x.translate(64, 64); x.rotate(-.18); x.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 50 : 58, a = i * Math.PI / 14; x.lineTo(Math.cos(a) * r, Math.sin(a) * r) } x.closePath(); x.fillStyle = "#e8b53a"; x.fill(); x.lineWidth = 4; x.strokeStyle = "#6b4708"; x.stroke(); x.beginPath(); x.moveTo(-24, 2); x.lineTo(-6, 21); x.lineTo(27, -20); x.lineWidth = 13; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#3b2404"; x.stroke()
  }
  /* se o aparelho nao der conta do desenho novo, a noite volta a ser a sala 3D de antes */
  function morre() { falha = true; vivo = false; TVE.sozinha = false; CENA.parado = false; $("noite").classList.remove("vcr") }
  /* letras do videocassete: PLAY na tela e a hora no visor */
  const os = document.createElement("canvas"), ox = os.getContext("2d", { willReadFrequently: false }); os.width = 512; os.height = 372; const vz = document.createElement("canvas"), vx = vz.getContext("2d"); vz.width = 160; vz.height = 56; let txO = "", txV = "";
  function letras(o, v) {
    if (o !== txO) { txO = o; ox.fillStyle = "#000"; ox.fillRect(0, 0, 512, 372); if (o) { ox.fillStyle = "#f00"; ox.font = '700 44px "Courier New",monospace'; ox.textBaseline = "top"; ox.fillText(o, 44, 312) } g.activeTexture(g.TEXTURE3); if (!T.o) { T.o = tex(os); } else { g.bindTexture(g.TEXTURE_2D, T.o); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, os) } }
    if (v !== txV) { txV = v; vx.fillStyle = "#000"; vx.fillRect(0, 0, 160, 56); vx.fillStyle = "#f00"; vx.font = '700 46px "Courier New",monospace'; vx.textAlign = "center"; vx.textBaseline = "middle"; vx.fillText(v, 80, 30); g.activeTexture(g.TEXTURE3); if (!T.v) T.v = tex(vz); else { g.bindTexture(g.TEXTURE_2D, T.v); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, vz) } }
  }
  /* enquadra: TV em cima, pilha embaixo, tudo acima do painel */
  function mede() {
    W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; larga = W >= 760 && W / H >= 1.1; const teto = Math.min(devicePixelRatio || 1, 2) * q; const k = Math.min(teto, Math.sqrt(2.6e6 / (W * H))); if (Math.abs(cv.width - W * k) > 1 || Math.abs(cv.height - H * k) > 1) { cv.width = Math.round(W * k); cv.height = Math.round(H * k) } dpr = k;
    const pn = document.querySelector("#noite .pn").getBoundingClientRect(), topo = larga ? 24 : document.querySelector("#noite .cab").getBoundingClientRect().bottom - 2, fim = larga ? H - 20 : (pn.height ? pn.top : H * .72) - 6, alto = Math.max(200, fim - topo);
    const y0 = larga ? 150 : alto < 460 ? 268 : 215, y1 = 1548; mira.k = Math.min(larga ? (W - 480) / 960 : W / 950, alto / (y1 - y0)); const meio = topo + alto / 2, cx = larga ? (W - 470) / 2 : W / 2; mira.y = (y0 + y1) / 2 + (H / 2 - meio) / mira.k; mira.x = 1050 + (W / 2 - cx) / mira.k; if (!vivo || !+cv.style.opacity) Object.assign(cam, mira); dom()
  }
  const px = (x, y) => [W / 2 + (x - mira.x) * mira.k, H / 2 + (y - mira.y) * mira.k];
  function dom() { [...$("nFt").children].forEach((b, i) => { const l = F[i].l, p = l < 0 ? CASA : LUG[l], [x, y] = px(p.x, p.y), h = Math.max(24, 88 * mira.k), w = 640 * mira.k * (p.s || 1); const c = l === 0 ? h * .55 : 0, e = l === 2 ? h * .35 : 0; b.style.cssText = `left:${x - w / 2}px;top:${y - h / 2 - c}px;width:${w}px;height:${h + c + e}px` }) }
  const pousa = (f, l) => { const p = l < 0 ? CASA : LUG[l]; Object.assign(f, { s: 1, topo: 1, tam: 1, den: 0, luz: 0 }, p); f.l = l; f.a = null }, pos = f => ({ x: f.x, y: f.y, s: f.s, topo: f.topo, tam: f.tam, r: f.r, den: f.den });
  const suave = k => k * k * (3 - 2 * k), mola = k => 1 - Math.pow(1 - k, 3), mix = (a, b, k) => a + (b - a) * k, calmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* caminhos: a que sai desliza para fora e desce pela direita; a que entra sobe pela esquerda, para na frente e entra */
  function voa(f, etapas) { f.a = { e: etapas, n: 0, t: 0, de: pos(f) } }
  function anda(f, dt) { const a = f.a; if (!a) return; const e = a.e[a.n]; a.t += dt; const k = Math.min(1, Math.max(0, (a.t - (e.espera || 0)) / e.d)), z = (e.c || suave)(k); if (e.via) { const u = 1 - z; f.x = u * u * a.de.x + 2 * u * z * e.via[0] + z * z * e.p.x; f.y = u * u * a.de.y + 2 * u * z * e.via[1] + z * z * e.p.y } else { f.x = mix(a.de.x, e.p.x, z); f.y = mix(a.de.y, e.p.y, z) } for (const n of ["s", "topo", "tam", "r", "den"]) f[n] = mix(a.de[n], e.p[n] === undefined ? { s: 1, topo: 1, tam: 1, r: 0, den: 0 }[n] : e.p[n], z); if (e.via && e.gira) f.r += Math.sin(z * Math.PI) * e.gira; if (k >= 1) { e.som && SOM.toca(e.som); e.faz && e.faz(); if (f.a !== a) return; if (++a.n >= a.e.length) { f.a = null; return } a.t = 0; a.de = pos(f) } }
  const FRENTE = { x: 1028, y: 1200, s: 1.03, topo: .62, tam: 1, r: 0, den: 0 };
  let relogioC = 0; function troca(n, canal) {
    if (falha) return canal(); clearTimeout(relogioC); const velha = atual, nova = F[n]; if (n === atual) return canal(); atual = n; balanca = -1;
    if (!vivo || !pronto || velha < 0 || calmo()) { arruma(n); dom(); return canal() }
    const o = F[velha], vaga = nova.l < 0 ? 0 : nova.l; o.l = vaga; nova.l = -1; chia = 1; TVE.apaga();
    voa(o, [{ d: .15, p: { ...CASA, y: 1196, s: .97, tam: .8, topo: .55 }, c: mola }, { d: .36, p: LUG[vaga], via: [1240, 1330], gira: .10, som: "bate" }]);
    voa(nova, [{ d: .38, espera: .06, p: FRENTE, via: [820, 1290], gira: -.12 }, { d: .20, p: CASA, c: suave, som: "fita", faz: () => { if (atual === n) { canal(); solto = .001; SOM.toca("canal") } } }]); dom()
  }
  function arruma(n) { atual = n; pousa(F[n], -1); let l = 0; F.forEach(f => { if (f.i !== n) pousa(f, l++) }) }
  let solto = 0;
  function desenha(p, im, ret, uv, r = 0, z = 1, x = 0, y = 0) { const u = p.u; g.uniform4f(u.uQ, ...ret); g.uniform4f(u.uV, ...uv); g.uniform4f(u.uP, r, z, x, y); g.uniform3f(u.uC, cam.x + (zoom ? zoom.x : 0), cam.y + (zoom ? zoom.y : 0), cam.k * (zoom ? zoom.z : 1)); g.uniform2f(u.uR, W, H); g.drawArrays(g.TRIANGLE_STRIP, 0, 4) }
  const comum = p => { g.useProgram(p.p); g.uniform3f(p.u.uL, ...cor); g.uniform1f(p.u.uT, seg); g.uniform1f(p.u.uX, chia); g.uniform1f(p.u.uO, vis) };
  function fita(f) {
    const p = P.fita, v0 = f.i / 4, dv = 1 / 4, corte = (CY - MEIA) / FH; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T.f);
    const s = P.solta; if (f.l >= 0 || f.a) { g.useProgram(s.p); g.uniform1i(s.u.uM, 1); g.uniform4f(s.u.uCo, 0, 0, 0, f.a ? .28 : .7); desenha(s, 0, [-335, 26, 335, 62], [0, 0, 1, 1], f.r, f.s, f.x, f.y) }
    comum(p); g.uniform2f(p.u.uK, f.den * .75, f.luz); const den = f.den > .02 ? BOCA : [1, 1, 0, 0]; g.uniform4f(p.u.uB, ...den);
    const at = (CY - MEIA) * f.topo * f.tam; if (at > 1) desenha(p, 0, [-CX, -MEIA - at, CX, -MEIA], [0, v0 + dv * corte * (1 - f.tam), 1, v0 + dv * corte], f.r, f.s, f.x, f.y);
    desenha(p, 0, [-CX, -MEIA, CX, FH - CY], [0, v0 + dv * corte, 1, v0 + dv * .998], f.r, f.s, f.x, f.y);
    if (jaTem[f.i] && f.den < .3) { g.useProgram(s.p); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, T.selo); g.uniform1i(s.u.uM, 2); desenha(s, 0, [-326, -50, -274, 2], [0, 0, 1, 1], f.r, f.s, f.x, f.y) }
  }
  function quadro(t) {
    if (!vivo) return; requestAnimationFrame(quadro); if (document.hidden) { ant = t; return } const dt = Math.min(.05, (t - ant) / 1000); ant = t; seg += dt; lento = lento * .95 + (dt > .0235 ? .05 : 0); if (lento > .6 && q > .55) { q = Math.max(.55, q * .8); lento = 0; mede() }
    if (!pronto) return; for (const n of ["x", "y", "k"]) cam[n] += (mira[n] - cam[n]) * (1 - Math.exp(-dt * 7)); if (TVE.sozinha) TVE.passo(dt, true); const E = TVE.estado, on = E.liga; if (solto) { solto += dt; if (solto > .10) chia = Math.max(0, chia - dt * 2.6); if (!chia) solto = 0 } const alvo = Math.max(on, chia); vis += (alvo - vis) * Math.min(1, dt * 14); const c = HOR[atual] || HOR[0]; cor = cor.map((v, i) => v + (c[i] - v) * Math.min(1, dt * 6));
    /* de vez em quando uma fita da pilha se mexe, para mostrar que da para tocar */
    balT += dt; if (balT > 4.2 && F.every(f => !f.a)) { balT = 0; const L = F.filter(f => f.l >= 0); balanca = L[toque++ % L.length].i } F.forEach(f => { anda(f, dt); const b = f.i === balanca && balT < .7 && !f.a ? Math.sin(balT / .7 * Math.PI) : 0; f.luz = b * .22; if (f.l >= 0 && !f.a) f.x = LUG[f.l].x + b * Math.sin(balT * 22) * 5 });
    if (zoom) { zoom.t += dt; const k = suave(Math.min(1, Math.max(0, zoom.t - .30) / .62)); zoom.z = 1 + k * 1.75; zoom.x = (CXM - cam.x) * k; zoom.y = (550 - cam.y) * k }
    g.activeTexture(g.TEXTURE2); if (!T.tv) { T.tv = tex(TVE.tela, false, true); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, T.tv); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); verTV = TVE.versao } else { g.bindTexture(g.TEXTURE_2D, T.tv); if (verTV !== TVE.versao) { verTV = TVE.versao; g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, TVE.tela); g.generateMipmap(g.TEXTURE_2D) } }
    const h = $("rel").textContent || "23:00"; letras(chia > .4 ? (F[atual].a ? "TROCANDO" : "PLAY \u25B6") : E.modo === "capa" && !zoom ? "PLAY \u25B6" : "", F[atual].a ? "--:--" : Math.sin(seg * 6.283) > -.6 ? h : h.replace(":", " "));
    g.viewport(0, 0, cv.width, cv.height); g.clearColor(.02, .022, .02, 1); g.clear(g.COLOR_BUFFER_BIT);
    comum(P.sala); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T.a); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, T.b); const M = T.larg / 2; desenha(P.sala, 0, [CXM - M, -400, CXM + M, 2800], [0, -.2, 1, 1.4]);
    /* tela */
    comum(P.tela); g.uniform1f(P.tela.u.uOn, alvo); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, T.o); desenha(P.tela, 0, [TELA[0] - 3, TELA[1] - 3, TELA[2] + 3, TELA[3] + 3], [0, 0, 1, 1]);
    const s = P.solta; g.useProgram(s.p); g.uniform1i(s.u.uM, 0); g.uniform4f(s.u.uCo, .25, 1, .5, 0); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, T.v); desenha(s, 0, VISOR, [0, 0, 1, 1]);
    const L = [...F].sort((a, b) => (a.a ? 10 + (a.l < 0 ? 1 : 0) : a.l < 0 ? 5 : 3 - a.l) - (b.a ? 10 + (b.l < 0 ? 1 : 0) : b.l < 0 ? 5 : 3 - b.l)); L.forEach(fita)
  }
  /* a folha larga e para computador; no celular vai so o meio, mais nitido e leve */
  let carga = null; const larguras = () => { const w = innerWidth, h = innerHeight; return w >= 760 || w / h > .72 ? ["larga", 3800] : ["meio", 1500] };
  function prepara() { const [n] = larguras(); return Promise.all([pega("fitas/" + n + "_a.webp?v=32576be8"), pega("fitas/" + n + "_b.webp?v=32576be8"), pega("fitas/fitas.webp?v=32576be8")]) }
  async function abre(espera) {
    if (falha) return; const meu = ++eu; $("noite").classList.add("vcr"); zoom = null; let R; try { if (!g) faz(); R = await prepara() } catch (e) { console.warn("fitas", e && e.message); if (meu === eu) morre(); return } if (meu !== eu) return;
    const [n, l] = larguras(); if (T.qual !== n) { for (const k of ["a", "b"]) T[k] && g.deleteTexture(T[k]); T.a = tex(R[0], false, true); T.b = tex(R[1], false, true); T.larg = l; T.qual = n } if (!T.f) { T.f = tex(R[2], true, false); T.selo = tex(sel, true, true) }
    if (atual < 0) arruma(0); mede(); pronto = true; txO = txV = "?"; if (T.o) { letras("", "") } if (vivo) TVE.sozinha = true;
    await new Promise(r => setTimeout(r, espera)); if (meu !== eu) return; TVE.sozinha = true; if (!vivo) { vivo = true; ant = performance.now(); requestAnimationFrame(quadro) } mede(); Object.assign(cam, mira); cv.style.opacity = 1; setTimeout(() => { if (meu === eu) CENA.parado = true }, 480)
  }
  function fecha() { if (falha) return; const meu = ++eu; CENA.parado = false; TVE.sozinha = false; if (!cv) return; cv.style.opacity = 0; setTimeout(() => { if (meu === eu) { vivo = false; $("noite").classList.remove("vcr") } }, 420) }
  /* escolheu: a fita entra inteira e a camera vai para dentro da tela */
  function entra() { if (falha || !vivo) return false; const f = F[atual]; if (f.a) pousa(f, -1); voa(f, [{ d: .24, p: { ...CASA, y: 1143, s: .80, tam: 0, topo: .2, den: 1 }, som: "fita" }]); zoom = { t: 0, x: 0, y: 0, z: 1 }; return true }
  addEventListener("resize", () => { if (vivo) { mede() } });
  return { abre, fecha, troca, entra, mede() { vivo && mede() }, prepara: () => prepara().catch(() => { }), feitas(L) { jaTem = L }, get estado() { return { vivo, falha, atual, q, k: +cam.k.toFixed(3), voando: F.some(f => f.a), chia, W: cv && cv.width } } };
})();
