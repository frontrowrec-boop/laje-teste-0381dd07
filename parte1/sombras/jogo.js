// Sombras: a fuga. Uma rua, quatro carros: Prince, Torres, Lazzaro e m0sca.
// Frente do mundo = -Z. O carro fica em z = 0 e a rua anda na direcao dele.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const $ = i => document.getElementById(i), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, LM = 48;

/* ================= quem corre ================= */
const QUEM = {
  prince: { nome: "Prince", inteiro: "Prince The Rich", carro: "Conversível pintado à mão", vant: "Turbo mais longo", ba: [5, 2, 3], vmax: 1.06, gira: .88, escapa: 1.18, forte: 1, turbo: 1.4, folego: 1, some: 1, r: .37, dy: 0, tras: [.555, .665, 2.32], frente: [.56, .6, -2.4], comp: 4.8, esp: { nome: "Cacos de vidro", bt: "Cacos", desc: "Fura o pneu de quem vem atrás", dur: 3.2, som: "vidro" }, vd: [.4941, 114, 1072] },
  torres: { nome: "Torres", inteiro: "Torres", carro: "Sedã clássico com a coroa", vant: "Fica mais tempo no escuro", ba: [3, 4, 4], vmax: 1, gira: 1, escapa: .68, forte: 1.25, turbo: 1, folego: 1.4, some: 1, r: .365, dy: -.02, tras: [.62, .70, 2.72], frente: [.63, .61, -2.66], comp: 5.3, esp: { nome: "Sino da catedral", bt: "Sino", desc: "A rua inteira abre caminho", dur: 5, som: "sino" }, vd: [.5039, 134, 1072] },
  lazzaro: { nome: "Lazzaro", inteiro: "Lazzaro", carro: "Hatch rebaixado", vant: "A fumaça some com ele mais rápido", ba: [4, 5, 2], vmax: .985, gira: 1.3, escapa: .84, forte: .8, turbo: 1, folego: 1, some: 1.35, r: .36, dy: -.06, tras: [.66, .72, 2.06], frente: [.66, .55, -2.05], comp: 4.2, esp: { nome: "Cortina de fumaça", bt: "Fumaça", desc: "Acende um e some por uns segundos", dur: 5.5, som: "isqueiro" }, vd: [.5117, 134, 1076] },
  mosca: { nome: "m0sca", inteiro: "m0sca", carro: "Picape com paredão", vant: "O grave empurra quem encosta", ba: [2, 3, 5], vmax: .955, gira: .92, escapa: .92, forte: 1.6, turbo: 1, folego: 1, some: 1, r: .405, dy: .12, tras: [.80, .76, 2.5], frente: [.70, .63, -2.3], comp: 4.9, esp: { nome: "Grave no talo", bt: "Grave", desc: "Joga longe o que está na frente", dur: 4.1, som: "sub" }, vd: [.5059, 64, 1080] } };
/* segredo: quem foge com os tres que cantam a faixa (Prince, Lazzaro e Torres) abre o Lipeh */
const SEGREDO = window.LIPEH || (() => { try { const f = JSON.parse(localStorage.getItem("ne-sombras") || "[]"); return ["prince", "lazzaro", "torres"].every(k => f.includes(k)) } catch (e) { return false } })();
if (SEGREDO) QUEM.lipeh = { nome: "Lipeh", inteiro: "MC Lipeh", carro: "SUV preta com teto solar", vant: "Pesada: batida quase não atrasa", ba: [4, 2, 5], vmax: 1.02, gira: .86, escapa: .80, forte: 1.9, turbo: 1.1, folego: 1, some: 1, r: .435, dy: .10, tras: [.865, .87, 2.50], frente: [.74, .935, -2.46], comp: 4.95, esp: { nome: "A vibe", bt: "Vibe", desc: "Os fãs acendem a luz e cegam quem vem atrás", dur: 5, som: "fas" }, vd: [.4668, 56, 1064] };
let EU = new URLSearchParams(location.search).get("a"); if (!QUEM[EU]) EU = "prince"; let Q = QUEM[EU];

/* ================= tela ================= */
const TOQUE = matchMedia("(pointer:coarse)").matches;
const R = new T.WebGLRenderer({ canvas: $("c"), antialias: false, stencil: false, powerPreference: "high-performance" });
R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0x04050a);           // os shaders ja entregam a cor final
const cena = new T.Scene(), cenaE = new T.Scene(), cam = new T.PerspectiveCamera(74, 1, .3, 420);
const DPR0 = Math.min(TOQUE ? 1.8 : 2, devicePixelRatio || 1); let DPR = DPR0, W = 1, H = 1, BRILHO = true; const RT = {};
/* degraus de qualidade: [nitidez, suavizacao, reflexo, relevo, gotas]. O aparelho e medido por tras da tela de carregamento e ja larga no degrau certo */
const NIV = [[1, TOQUE ? 2 : 4, TOQUE ? .42 : .5, 1, 1100], [.86, 2, .38, 1, 1100], [.73, 2, .34, 1, 800], [.64, 0, .32, 0, 600], [.55, 0, .28, 0, 400]]; let NV = 0, RELEVO = 1;
function mede() {
  W = innerWidth; H = innerHeight; const nv = NIV[NV]; DPR = Math.max(Math.min(.8, DPR0), DPR0 * nv[0]); if (!TOQUE && W * H * DPR * DPR > 3.4e6) DPR = Math.max(1, Math.sqrt(3.4e6 / (W * H))); R.setPixelRatio(DPR); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const w = Math.round(W * DPR), h = Math.round(H * DPR); U.uTela.value = h; U.uRes.value.set(w, h);
  const novo = (k, a, b, o = {}) => { if (RT[k]) RT[k].dispose(); RT[k] = new T.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { depthBuffer: false, ...o }) };
  novo("cena", w, h, { depthBuffer: true, samples: nv[1] }); novo("esp", w * nv[2], h * nv[2], { depthBuffer: true }); novo("a1", w / 4, h / 4); novo("b1", w / 4, h / 4); novo("a2", w / 10, h / 10); novo("b2", w / 10, h / 10); U.uRefl.value = RT.esp.texture;
}
/* passagens de tela cheia: separa o que brilha, borra e junta tudo */
const telaG = new T.BufferGeometry(); telaG.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const telaC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), telaS = new T.Scene(), telaM = new T.Mesh(telaG); telaM.frustumCulled = false; telaS.add(telaM);
const passe = (frag, u) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: "precision highp float; varying vec2 u; " + frag });
const pClaro = passe("uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb; c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.80,1.,l),1.); }", { t: { value: null }, p: { value: new T.Vector2() } });
const pBorra = passe("uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316; c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }", { t: { value: null }, p: { value: new T.Vector2() } });
const pFinal = passe("uniform sampler2D t,b1,b2; uniform float f; uniform vec4 ca; void main(){ vec3 c=texture2D(t,u).rgb; vec3 g=(texture2D(b1,u).rgb*.40+texture2D(b2,u).rgb*.62)*f; c=1.-(1.-c)*(1.-min(g,vec3(1.))); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12)+vec3(.0,.004,.016)*(1.-l); { float m=smoothstep(1.,.42,length((u-ca.xy)/ca.zw)),q=smoothstep(.22,.60,c.r-c.b)*smoothstep(.58,.95,c.r),k=(1.-m)*(1.-.75*q); c=mix(c,clamp((c-.42)*1.16+.42,0.,1.),.8); float g2=dot(c,vec3(.3,.59,.11)); c=mix(c,g2*vec3(.50,.90,1.50),.60*k); c*=mix(vec3(1.),vec3(.80,.90,1.04),k); } float v=length((u-.5)*vec2(.95,1.)); c*=1.-.40*smoothstep(.34,.82,v); gl_FragColor=vec4(c,1.); }", { t: { value: null }, b1: { value: null }, b2: { value: null }, f: { value: 1 }, ca: { value: new T.Vector4(.5, .3, .3, .2) } });
const CP = new T.Vector3();
const passa = (m, alvo) => { telaM.material = m; R.setRenderTarget(alvo); R.render(telaS, telaC) };
const borra = (de, meio, x) => { pBorra.uniforms.t.value = de.texture; pBorra.uniforms.p.value.set(x / de.width, 0); passa(pBorra, meio); pBorra.uniforms.t.value = meio.texture; pBorra.uniforms.p.value.set(0, x / de.height); passa(pBorra, de) };
function desenha() {
  U.uRel.value = 0; R.setRenderTarget(RT.esp); R.render(cenaE, cam); U.uRel.value = RELEVO; R.setRenderTarget(RT.cena); R.render(cena, cam);      // o reflexo treme na agua: o relevo dos tijolos nao aparece nele
  if (BRILHO) { pClaro.uniforms.t.value = RT.cena.texture; pClaro.uniforms.p.value.set(1 / RT.cena.width, 1 / RT.cena.height); passa(pClaro, RT.a1); borra(RT.a1, RT.b1, 1); pBorra.uniforms.t.value = RT.a1.texture; pBorra.uniforms.p.value.set(1 / RT.a1.width, 0); passa(pBorra, RT.a2); borra(RT.a2, RT.b2, 1.4); borra(RT.a2, RT.b2, 2.2) }
  if (carG) { CP.copy(carG.position); CP.y += .75; const d = Math.max(3, CP.distanceTo(cam.position)), t = 1 / Math.tan(cam.fov * Math.PI / 360) / d; CP.project(cam); if (J.modo === "vitrine") pFinal.uniforms.ca.value.set(.5, .62, W < H ? .75 : .42, .46); else pFinal.uniforms.ca.value.set(CP.x * .5 + .5, CP.y * .5 + .5, 1.55 * t * H / W, 1.25 * t) }
  pFinal.uniforms.t.value = RT.cena.texture; pFinal.uniforms.b1.value = RT.a1.texture; pFinal.uniforms.b2.value = RT.a2.texture; pFinal.uniforms.f.value = BRILHO ? 1 : 0; passa(pFinal, null);
}

/* ================= luz e sombra (shaders) ================= */
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const U = {
  uDobra: { value: new T.Vector2() }, uS: { value: 0 }, uFarol: { value: 1 }, uCarro: { value: v3() }, uRua: { value: 1 }, uTela: { value: 800 },
  uSir: { value: [v3(0, 1.6, 60), v3(0, 1.6, 60)] }, uSirC: { value: [v3(), v3()] }, uFoco: { value: new T.Vector4(0, -60, 4, 0) }, uT: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uRefl: { value: null }, uRel: { value: 1 }, uGiro: { value: new T.Vector2(1, 0) }, uOuro: { value: 0 },
  uLamp: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 6, 90, 0)) }, uNevoa: { value: v3(.011, .020, .042) }
};
const COMUM = `
uniform vec2 uDobra,uGiro; uniform float uS,uFarol,uRua,uT,uOuro,uRel; uniform vec3 uCarro,uNevoa; uniform vec3 uSir[2],uSirC[2]; uniform vec4 uFoco; uniform vec4 uLamp[6];
vec3 filme(vec3 c){c*=1.28;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
// luzes que se movem: farol do carro, sirenes e holofote
vec3 vivas(vec3 p,vec3 n){
  vec3 o=vec3(0.);
  if(uFarol>.01){ for(int i=0;i<2;i++){ float ox=i==0?-.62:.62; vec3 l=uCarro+vec3(ox*uGiro.x-2.3*uGiro.y,.66,-ox*uGiro.y-2.3*uGiro.x); vec3 d=p-l; float r=length(d); d/=max(r,.01);
      float c=smoothstep(.80,.985,dot(d,normalize(vec3((i==0?-.05:.05)*uGiro.x-uGiro.y,-.055,-(i==0?-.05:.05)*uGiro.y-uGiro.x)))); o+=vec3(1.,.83,.58)*c*(max(dot(n,-d),0.)*.85+.13)*7.4/(1.+.011*r*r)*uFarol; } }
  for(int i=0;i<2;i++){ vec3 d=uSir[i]-p; float r2=dot(d,d); d*=inversesqrt(r2+.01); o+=uSirC[i]*(max(dot(n,d),0.)*.8+.2)*15./(4.+r2*.9); }
  float f=length(p.xz-uFoco.xy); o+=vec3(.80,.90,1.)*uFoco.w*smoothstep(uFoco.z,uFoco.z*.62,f)*max(n.y*.8+.3,0.)*1.7*step(p.y,5.);
  if(uOuro>.01){ vec3 d=p-uCarro; d.z+=5.; o+=vec3(1.,.62,.20)*uOuro*exp(-dot(d.xz,d.xz)*.012)*(max(n.y,0.)*.6+.5)*1.5; }
  return o; }
vec3 bruma(vec3 c,float d){ float f=1.-exp(-pow(d*.0098,2.)); return mix(c,uNevoa*(.35+.65*uRua),f); }
float luzPoste(vec3 p,vec3 n,out vec3 cor){ cor=vec3(0.); for(int i=0;i<6;i++){ vec3 d=uLamp[i].xyz-p; float r2=dot(d,d); d*=inversesqrt(r2+.01); cor+=vec3(1.,.50,.19)*uLamp[i].w*(max(dot(n,d),0.)*.85+.15)*max(d.y,0.)*34./(6.+r2); } cor*=uRua; return 1.; }
`;
const DOBRA = `uniform vec2 uDobra; vec4 dobra(vec4 w){ float d=max(-w.z-2.,0.); w.x+=uDobra.x*d*d; w.y+=uDobra.y*d*d; return w; }`;
const VERT = `
attribute vec4 color; attribute vec2 uv1; varying vec2 vU,vL; varying vec3 vP,vN,vO,vON; varying vec4 vC; varying float vD;
${DOBRA}
void main(){ vU=uv; vL=uv1; vC=color; vO=position; vON=normal; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); w=dobra(w); vec4 v=viewMatrix*w; vD=length(v.xyz); gl_Position=projectionMatrix*v; }`;
const fazMat = (frag, u = {}, o = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: o.vert || VERT, fragmentShader: "precision highp float;\n" + frag, ...(o.p || {}) });
const VARY = `varying vec2 vU,vL; varying vec3 vP,vN,vO,vON; varying vec4 vC; varying float vD;
` + COMUM + `
// no reflexo o mundo esta de cabeca para baixo: a luz e calculada no lugar de verdade
vec3 PO(){ return vec3(vP.x,abs(vP.y),vP.z); } vec3 NO(){ vec3 n=normalize(vN); if(vP.y<-.03)n.y=-n.y; return n; }
vec3 relevo(vec3 n,float h,float f){ vec3 dx=dFdx(vP),dy=dFdy(vP); vec3 a=cross(dy,n),b=cross(n,dx); float d=dot(dx,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*n-f*g); }
`;
const solido = (map, luz, esc) => fazMat(VARY + `uniform sampler2D map,luz; uniform float esc;
void main(){ vec3 b=texture2D(map,vU*esc).rgb,a=b*vC.rgb; vec3 l=texture2D(luz,vL).rgb; l=l*l*2.*6.4; vec3 n=NO(),p=PO(),m=n,br=vec3(0.); float q=vD<70.?.72:1.;
  if(uRel>.5&&vD<70.){ m=relevo(normalize(vN),dot(b,vec3(.33)),.075); if(vP.y<-.03)m.y=-m.y; vec3 L=vec3(0.); for(int i=0;i<6;i++){ vec3 d=uLamp[i].xyz-p; float r2=dot(d,d); L+=d*inversesqrt(r2+.01)*uLamp[i].w/(3.+r2); } float f=length(L); if(f>.0004){ L/=f; q=clamp(1.+(dot(m,L)-dot(n,L))*1.5,.40,1.40)*.70; vec3 V=normalize(cameraPosition-p); br=vec3(1.,.54,.22)*pow(max(dot(reflect(-V,m),L),0.),14.)*min(f*22.,1.)*(.12+dot(l,vec3(.16)))*uRua; } }
  gl_FragColor=vec4(filme(bruma(a*(l*uRua*q+vec3(.030,.036,.062)*(.35+.65*uRua)+vivas(p,m))+br*.40,vD)),1.); }`, { map: { value: map }, luz: { value: luz }, esc: { value: esc } });
const miudo = () => fazMat(VARY + `void main(){ float l=vC.a*vC.a*2.*6.4; vec3 n=NO();
  gl_FragColor=vec4(filme(bruma(vC.rgb*(vec3(1.,.80,.60)*l*uRua+vec3(.030,.036,.062)*(.35+.65*uRua)+vivas(PO(),n)*.8),vD)),1.); }`);
const aceso = () => fazMat(VARY + `void main(){ vec3 c=vC.rgb*vC.rgb; gl_FragColor=vec4(filme(bruma(c*(.02+2.6*uRua)+vC.rgb*vivas(PO(),NO())*.25,vD*.7)),1.); }`);
const uMolha = { value: 1 };
// asfalto molhado: o mundo refletido, tremendo nas pocas e com aneis de chuva
const asfalto = (map, luz) => fazMat(VARY + `uniform sampler2D map,luz,uRefl; uniform float uMolha; uniform vec2 uRes;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 pingo(vec2 p,float t){ vec2 o=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(k==0?1.5:2.5)+float(k)*17.3,c=floor(q),f=fract(q)-.5; float r=h(c+float(k)*3.),u=fract(t*(.8+.5*r)+r*7.); vec2 d=f-(vec2(h(c+3.1),h(c+5.7))-.5)*.5; float L=length(d),e=L-u*.40; o+=d/max(L,.02)*sin(e*70.)*smoothstep(.08,0.,abs(e))*(1.-u); } return o; }
void main(){ vec2 q=vec2(vP.x,vP.z-mod(uS,960.)); vec3 b=texture2D(map,vU*2.1).rgb; vec3 a=b*vC.rgb*vec3(.50,.51,.56); a=mix(vec3(dot(a,vec3(.33))),a,.8)*mix(.82,1.1,ru(q*.55)); vec3 l=texture2D(luz,vL).rgb; l=l*l*2.*6.4;
  float poca=smoothstep(.47,.62,ru(q*vec2(.42,.20))*.62+ru(q*vec2(1.3,.6)+7.)*.38); float beira=smoothstep(3.6,4.5,abs(vP.x))*step(abs(vP.x),4.7); poca=max(poca,beira*.85); float trilho=.5+.5*cos((abs(vP.x)-2.2)*2.4);
  vec3 V=normalize(cameraPosition-vP); float fr=pow(1.-clamp(V.y,0.,1.),3.2); float pint=smoothstep(1.2,1.6,vC.r);
  float k=mix(.36+.18*trilho,.94,poca)*mix(.34,1.,fr)*(1.-pint*.6)*uMolha; a*=mix(1.,.36,poca*(1.-pint));
  float gr=dot(b,vec3(.33)); vec2 nd=(vec2(ru(q*5.),ru(q*5.+9.))-.5)*mix(.034,.007,poca)+(gr-.35)*vec2(.02,.05)*(1.-poca); nd+=pingo(q,uT)*.012*smoothstep(30.,5.,vD); nd/=1.+vD*.06;
  vec2 sc=gl_FragCoord.xy/uRes+nd; float bl=mix(.026,.004,poca)/(1.+vD*.02); vec3 rf=texture2D(uRefl,sc).rgb*.28+(texture2D(uRefl,sc+vec2(0.,bl)).rgb+texture2D(uRefl,sc-vec2(0.,bl)).rgb)*.22+(texture2D(uRefl,sc+vec2(0.,bl*2.2)).rgb+texture2D(uRefl,sc-vec2(0.,bl*2.2)).rgb)*.14;
  vec3 n=vec3(0.,1.,0.); vec3 c=a*(l*uRua*1.2+vec3(.030,.036,.062)*(.35+.65*uRua)+vivas(vP,n)); c+=l*uRua*.05*fr*(1.-poca);
  gl_FragColor=vec4(mix(filme(bruma(c,vD)),rf*1.06,clamp(k*exp(-vD*.007),0.,.94)),1.); }`, { map: { value: map }, luz: { value: luz }, uMolha });
// lataria: reflexo das lampadas passando por cima do carro
const lata = (cor, metal, brilho, o = {}) => fazMat(VARY + `uniform vec3 cor; uniform float metal,brilho,acende,comp; uniform sampler2D arteT,arteL; uniform float temArte;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing)n=-n; vec3 V=normalize(cameraPosition-vP); float ao=vC.r; vec3 b=cor; float g=brilho;
  if(temArte>.5){ vec4 a=abs(vON.y)>.62?texture2D(arteT,vec2(vO.x/2.12+.5,.5-vO.z/comp)):texture2D(arteL,vec2(.5-vO.z/comp*sign(vO.x),(vO.y-.15)/.95)); b=mix(b,a.rgb,a.a); g*=1.-a.a*.55; }
  vec3 lp; luzPoste(vP,n,lp); vec3 dif=lp+vec3(.030,.036,.062)*(.5+.5*uRua)*(n.y*.5+.8)+vivas(vP,n);
  vec3 r=reflect(-V,n); vec3 e=mix(vec3(.035,.020,.014),vec3(.012,.016,.034),smoothstep(-.05,.5,r.y))*(.3+.7*uRua);
  for(int i=0;i<6;i++){ if(r.y>.02){ float t=(uLamp[i].y-vP.y)/r.y; vec2 d=vP.xz+r.xz*t-uLamp[i].xz; e+=vec3(1.,.55,.22)*uLamp[i].w*uRua*7.*g*exp(-dot(d*vec2(1.,.55),d)*mix(.10,.9,g)); } vec3 L=normalize(uLamp[i].xyz-vP); e+=vec3(1.,.55,.22)*uLamp[i].w*uRua*2.2*g*pow(max(dot(r,L),0.),mix(8.,120.,g)); }
  float jan=step(.80,fract(sin(floor((vP.z-uS+r.z*6./max(abs(r.x),.2))*.7)*12.9898)*43758.5))*smoothstep(.0,.1,r.y)*smoothstep(.6,.25,r.y)*step(.25,abs(r.x)); e+=vec3(1.,.6,.3)*jan*.35*uRua*g;
  for(int i=0;i<2;i++){ vec3 L=normalize(uSir[i]-vP); float ds=length(uSir[i]-vP); e+=uSirC[i]*pow(max(dot(r,L),0.),mix(6.,40.,g))*5./(1.+ds*.25)*g; }
  float fr=mix(.045,1.,pow(1.-max(dot(n,V),0.),5.)); vec3 c=b*dif*(1.-metal)*ao+e*mix(vec3(fr*(.35+g)),b,metal)*mix(.35,1.,ao); c+=b*acende;
  gl_FragColor=vec4(filme(bruma(c,vD)),1.); }`,
  { cor: { value: v3(...cor) }, metal: { value: metal }, brilho: { value: brilho }, acende: { value: o.acende || 0 }, arteT: { value: o.t || null }, arteL: { value: o.l || null }, temArte: { value: o.t ? 1 : 0 }, comp: { value: o.comp || 4.8 } });
// piloto: a cor vem do video do giro, enrolada em volta do corpo
const LUZPIL = `vec3 lp; luzPoste(vP,n,lp); vec3 V=normalize(cameraPosition-vP); vec3 dif=lp*1.15+vec3(.050,.055,.085)*(.5+.5*uRua)*(n.y*.4+.8)+vivas(vP,n)*.8; vec3 c=a*dif*ao; float br=pow(1.-max(dot(n,V),0.),3.); c+=(lp*.10+uSirC[0]*.05+uSirC[1]*.05)*br;`;
const foto = (map, dy) => fazMat(VARY + `uniform sampler2D map; uniform float dy; void main(){ vec3 n=normalize(vN); float x=-.37-vO.x,y=-vO.z-(dy-.40); float u=atan(x,y)*.15915494+.5,u2=fract(u+.5)-.5; if(fwidth(u2)<fwidth(u))u=u2; float v=((1.70-vO.y)/1.13+.03)/.83;
  vec3 a=texture2D(map,vec2(u,v)).rgb; a=a*a*1.25+a*.10; float ao=smoothstep(.72,1.12,vO.y)*.75+.25; ${LUZPIL} gl_FragColor=vec4(filme(bruma(c,vD)),1.); }`, { map: { value: map }, dy: { value: dy } });
const braco = () => fazMat(VARY + `void main(){ vec3 n=normalize(vN); vec3 a=vC.rgb*1.15+.004; float ao=1.; ${LUZPIL} gl_FragColor=vec4(filme(bruma(c,vD)),1.); }`);
// quem escolhe aparece em video, em pe ao lado do carro (cor de um lado, transparencia do outro)
const emPe = tv => new T.ShaderMaterial({ uniforms: { ...U, t: { value: tv }, k: { value: 1 } }, transparent: true, side: T.DoubleSide, vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D t; uniform float k; float A(vec2 q){ return smoothstep(.05,.96,texture2D(t,vec2(clamp(q.x,.004,.996)*.5+.5,q.y)).r); }
  void main(){ float a=A(u); if(a<.02)discard; vec3 c=texture2D(t,vec2(clamp(u.x,.004,.996)*.5,u.y)).rgb/max(a,.2); float b=clamp((1.-A(u+vec2(.014,.004)))+(1.-A(u+vec2(-.010,.006))),0.,1.); c=c*mix(vec3(.62,.55,.60),vec3(1.12,.86,.68),smoothstep(.15,.9,u.y)); c+=vec3(1.,.42,.12)*b*.42; gl_FragColor=vec4(min(c,vec3(1.)),a*k); }` });

// pontos de brilho (lampadas, lanternas) e cones de luz
const brilhoMat = (o = {}) => new T.ShaderMaterial({ uniforms: { ...U, k: { value: 1 }, rua: { value: o.rua ? 1 : 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `attribute vec3 cor; attribute float tam; varying vec3 vC; uniform float uTela; ${DOBRA}
  void main(){ vC=cor; vec4 w=dobra(modelMatrix*vec4(position,1.)); vec4 v=viewMatrix*w; float d=-v.z; vC*=exp(-pow(d*.0075,2.)); gl_PointSize=min(tam*uTela*.62/max(d,.5),uTela*.45); gl_Position=projectionMatrix*v; }`,
  fragmentShader: `precision highp float; varying vec3 vC; uniform float k,rua,uRua; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.6)+.9*exp(-r*r*70.); gl_FragColor=vec4(vC*a*k*mix(1.,uRua,rua),1.); }` });
function pontos(lista, o) { // [x,y,z,r,g,b,tam]
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(lista.flatMap(p => p.slice(0, 3)), 3)); g.setAttribute("cor", new T.Float32BufferAttribute(lista.flatMap(p => p.slice(3, 6)), 3)); g.setAttribute("tam", new T.Float32BufferAttribute(lista.map(p => p[6]), 1));
  const m = new T.Points(g, o.mat || brilhoMat(o)); m.frustumCulled = false; m.renderOrder = 6; return m }
const coneMat = (cor, forca, rua) => new T.ShaderMaterial({ uniforms: { ...U, cor: { value: v3(...cor) }, f: { value: forca }, rua: { value: rua ? 1 : 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  vertexShader: `varying float a; varying vec3 n,p;` + DOBRA + `void main(){ a=uv.y; vec4 w=modelMatrix*vec4(position,1.); n=normalize(mat3(modelMatrix)*normal); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*dobra(w); }`,
  fragmentShader: `precision highp float; varying float a; varying vec3 n,p; uniform vec3 cor; uniform float f,rua,uRua; void main(){ float k=pow(abs(dot(normalize(cameraPosition-p),normalize(n))),1.6); gl_FragColor=vec4(cor*f*k*a*a*smoothstep(0.,.12,1.-a+.05)*mix(1.,uRua,rua),1.); }` });

/* ================= carregar ================= */
const tx = new T.TextureLoader(), gl = new GLTFLoader(), BASE = "mod/";
/* tudo entra na conta antes: 32 da rua + 3 carros + musica + video + 14 de aquecimento */
let feito = 0; const TOTAL = SEGREDO ? 53 : 51, anda = () => { feito++; const k = Math.min(1, feito / TOTAL); $("carga").style.transform = `scaleX(${k})`; $("pct").textContent = Math.round(k * 100) + "%" }, passo = p => p.then(x => { anda(); return x }), etapa = x => { $("esp").textContent = x };
const tex = (n, dado, rep = T.MirroredRepeatWrapping) => passo(new Promise((ok, no) => { let i = 0; const vai = () => tx.load(BASE + n + (i ? "?r=" + i : ""), t => { t.wrapS = t.wrapT = rep; t.colorSpace = dado ? T.NoColorSpace : T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; ok(t) }, undefined, () => ++i > 3 ? no(new Error(n)) : setTimeout(vai, 500 * i)); vai() })); // rede falhou: tenta de novo antes de desistir
const pega = async (u, n = 3) => { for (let i = 1; ; i++) try { const r = await fetch(u); if (!r.ok) throw new Error(u + " " + r.status); return r } catch (e) { if (i >= n) throw e; await new Promise(k => setTimeout(k, 700 * i)) } };
const glb = n => passo(pega(BASE + n + ".bin").then(r => new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()).then(b => new Promise((ok, no) => gl.parse(b, "", g => ok(g.scene), no))));
const TIPOS = ["casas", "comercio", "viela", "viaduto", "mirante", "fuga"], TEXS = ["tijolo", "bloco", "reboco", "reboco2", "velho", "concreto", "zinco", "portao", "asfalto", "calcada"];
// posicao das lampadas em cada quarteirao: [x, altura, y ao longo da rua, forca, brilho visivel]
const LAMP = { casas: [[2.95, 6.8, 12, 1, 1], [-2.95, 6.8, 36, 1, 1]], comercio: [[-2.95, 6.8, 12, 1, 1], [2.95, 6.8, 38, 1, 1]], mirante: [[3.15, 6.8, 12, 1, 1], [3.15, 6.8, 36, 1, 1]], viela: [[0, 4.1, 6.5, .42, .6], [0, 4.1, 20.5, .42, .6], [0, 4.1, 34.5, .42, .6]], fuga: [[-2.95, 6.8, 13, 1, 1], [2.95, 6.8, 38, 1, 1], [11.5, 4.15, 23.25, .42, .6]], viaduto: [[-3.2, 6.2, 3, .3, .45], [3.2, 6.2, 15, .3, .45], [-3.2, 6.2, 21, .3, .45], [3.2, 6.2, 33, .3, .45], [-3.2, 6.2, 45, .3, .45]] };
const MOD = {}, pecas = {};

/* pintura do carro: feita a mao pelo Prince */
function arte(topo, id = "prince") {
  if (id !== "prince") return arteOutros(topo, id);
  const c = document.createElement("canvas"); c.width = 1024; c.height = topo ? 1024 : 256; const g = c.getContext("2d"); let s = topo ? 11 : 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const OS = "#e9dfd0", VM = "#c4210c", LJ = "#ff4300"; g.lineCap = g.lineJoin = "round";
  const traco = (pts, cor, w) => { for (let k = 0; k < 3; k++) { g.strokeStyle = cor; g.globalAlpha = .55 + .4 * rnd(); g.lineWidth = w * (.6 + .5 * rnd()); g.beginPath(); pts.forEach(([x, y], i) => { const X = x + (rnd() - .5) * w * .7, Y = y + (rnd() - .5) * w * .7; i ? g.lineTo(X, Y) : g.moveTo(X, Y) }); g.stroke() } g.globalAlpha = 1 };
  const estrela = (x, y, r, cor, w) => traco(Array.from({ length: 6 }, (_, i) => { const a = -1.57 + i * 4 * Math.PI / 5 + .1; return [x + Math.cos(a) * r, y + Math.sin(a) * r] }), cor, w);
  const xis = (x, y, r, cor, w) => { traco([[x - r, y - r], [x + r, y + r]], cor, w); traco([[x + r, y - r * .9], [x - r, y + r]], cor, w) };
  const nota = (x, y, r, cor, w) => { traco([[x, y], [x, y - r * 2], [x + r * 1.1, y - r * 2.3], [x + r * 1.1, y - r * .3]], cor, w); g.fillStyle = cor; for (const [a, b] of [[x - r * .3, y], [x + r * .8, y - r * .3]]) { g.beginPath(); g.ellipse(a, b, r * .42, r * .3, -.4, 0, 7); g.fill() } };
  const pinga = (x, y, h, w, cor) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + w * .45, y + h * .8); g.arc(x, y + h * .8, w * .5, 0, 3.14); g.closePath(); g.fill() };
  const retalho = (x, y, w, h, cor) => { g.save(); g.translate(x, y); g.rotate((rnd() - .5) * .4); g.fillStyle = cor; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = OS; g.lineWidth = 4; g.setLineDash([12, 10]); g.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); g.setLineDash([]); g.restore() };
  if (topo) { // y pequeno = frente do carro
    g.fillStyle = VM; g.fillRect(455, 0, 34, 1024); g.fillRect(537, 0, 34, 1024); for (let i = 0; i < 26; i++) pinga(455 + rnd() * 116, 640 + rnd() * 330, 24 + rnd() * 50, 4 + rnd() * 4, VM);
    retalho(210, 150, 170, 130, VM); estrela(212, 150, 52, OS, 9); nota(820, 210, 40, OS, 10); xis(300, 300, 34, OS, 11); xis(760, 90, 30, LJ, 10);
    estrela(262, 775, 74, OS, 12); xis(800, 740, 46, LJ, 14); nota(745, 900, 44, OS, 11); retalho(300, 915, 150, 90, VM); xis(300, 915, 26, OS, 9); estrela(885, 850, 34, OS, 8);
    for (let i = 0; i < 90; i++) { g.globalAlpha = .75; g.fillStyle = [OS, VM, LJ][i % 3]; g.beginPath(); g.arc(rnd() * 1024, rnd() * 1024, 1.5 + rnd() * 5, 0, 7); g.fill() }
  } else {
    for (let i = 0; i < 34; i++) pinga(rnd() * 1024, 52, 20 + rnd() * 70, 4 + rnd() * 5, VM); g.fillStyle = VM; g.fillRect(0, 30, 1024, 26);
    estrela(210, 150, 40, OS, 8); xis(330, 160, 28, LJ, 9); nota(665, 190, 30, OS, 8); estrela(740, 140, 24, OS, 6);
    g.save(); g.font = "400 96px 'Permanent Marker',cursive"; g.fillStyle = OS; g.textAlign = "center"; g.fillText("O LOUCO", 520, 190); g.restore()
  }
  g.globalAlpha = 1; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (!topo) t.flipY = true; return t
}
function arteOutros(topo, id) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = topo ? 1024 : 256; const g = c.getContext("2d"); let s = 23; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; g.lineCap = g.lineJoin = "round";
  if (id === "torres") { // filetes dourados e a rosacea da catedral
    const OU = "#d9a03a", O2 = "#f3cf7e"; const ros = (x, y, r) => { g.strokeStyle = OU; for (const [q, w] of [[1, 9], [.90, 3], [.34, 5], [.16, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(x, y, r * q, 0, 7); g.stroke() } for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .34, y + Math.sin(a) * r * .34); g.lineTo(x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(x + Math.cos(a + .262) * r * .74, y + Math.sin(a + .262) * r * .74, r * .15, 0, 7); g.stroke(); g.fillStyle = O2; g.beginPath(); g.arc(x + Math.cos(a) * r * .25, y + Math.sin(a) * r * .25, r * .035, 0, 7); g.fill() } };
    if (topo) { ros(512, 232, 118); for (const x of [150, 874]) { g.strokeStyle = OU; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 984); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x + (x < 512 ? 18 : -18), 40); g.lineTo(x + (x < 512 ? 18 : -18), 984); g.stroke() } for (const [x, d] of [[330, 1], [694, -1]]) { g.lineWidth = 4; g.strokeStyle = O2; g.beginPath(); g.moveTo(x, 330); g.bezierCurveTo(x - 90 * d, 300, x - 90 * d, 170, x, 130); g.bezierCurveTo(x + 30 * d, 120, x + 34 * d, 160, x + 6 * d, 164); g.stroke() } }
    else { g.fillStyle = OU; g.font = "400 66px Anton,sans-serif"; g.textAlign = "center"; g.fillText("O MENINO REI", 505, 116); g.strokeStyle = O2; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 44); g.lineTo(964, 44); g.stroke() }
  } else if (id === "lazzaro") { // fumaca subindo pela lataria
    const fio = (x, y, k, cor, w) => { g.strokeStyle = cor; for (let j = 0; j < 7; j++) { g.globalAlpha = .13 + rnd() * .22; g.lineWidth = w * (.3 + rnd() * 1.5); g.beginPath(); let X = x + (rnd() - .5) * 60, Y = y + (rnd() - .5) * 26, a = rnd() * 6; g.moveTo(X, Y); for (let i = 0; i < 26; i++) { a += (rnd() - .5) * .9; X += k * (12 + rnd() * 16); Y += Math.sin(a + i * .42) * 20; g.quadraticCurveTo(X - k * 8, Y + Math.cos(a) * 18, X, Y) } g.stroke() } g.globalAlpha = 1 };
    if (topo) { g.save(); g.translate(512, 512); g.rotate(-Math.PI / 2); for (const y of [-300, -120, 60, 240]) fio(-470, y, 1.5, "#aeb6b8", 26); g.restore(); g.fillStyle = "#d9a03a"; g.font = "400 150px Anton,sans-serif"; g.textAlign = "center"; g.save(); g.translate(512, 300); g.rotate(Math.PI); g.fillText("LZ", 0, 60); g.restore() }
    else { for (const y of [90, 130, 175, 210]) fio(120, y, 1.35, "#b9c0c2", 18); g.fillStyle = "#e6e2da"; g.font = "400 150px Anton,sans-serif"; g.textAlign = "center"; g.fillText("LZ", 330, 205); g.fillStyle = "#d9a03a"; g.font = "400 46px Anton,sans-serif"; g.fillText("ZONA OURO", 640, 150) }
  } else if (id === "lipeh") { // preta, lisa: so um L dourado no teto
    if (topo) { g.fillStyle = "#d9a03a"; g.beginPath(); g.moveTo(466, 838); g.lineTo(494, 838); g.lineTo(494, 916); g.lineTo(560, 916); g.lineTo(560, 938); g.lineTo(466, 938); g.fill() }
  } else { // m0sca: onda de som
    const VM = "#c4210c", BR = "#e4e0d8"; if (topo) { for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, h = 26 + 74 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .37 + 1)); g.strokeStyle = i % 5 ? BR : VM; g.lineWidth = 7; g.beginPath(); g.moveTo(512 + Math.cos(a) * 92, 215 + Math.sin(a) * 78); g.lineTo(512 + Math.cos(a) * (92 + h), 215 + Math.sin(a) * (78 + h * .85)); g.stroke() } g.fillStyle = VM; g.beginPath(); g.ellipse(512, 215, 62, 53, 0, 0, 7); g.fill(); g.fillRect(96, 0, 26, 1024); g.fillRect(902, 0, 26, 1024) }
    else { for (let i = 0; i < 84; i++) { const x = 30 + i * 11.7, h = 14 + 74 * Math.abs(Math.sin(i * .61) * Math.sin(i * .17 + .6)) + rnd() * 14; g.fillStyle = i % 7 ? BR : VM; g.globalAlpha = x > 330 && x < 700 ? .18 : .92; g.fillRect(x, 142 - h / 2, 6.5, h) } g.globalAlpha = 1; g.save(); g.font = "400 128px Anton,sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.strokeStyle = VM; g.lineWidth = 16; g.strokeText("m0sca", 515, 186); g.fillStyle = BR; g.fillText("m0sca", 515, 186); g.restore() }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (!topo) t.flipY = true; return t
}
const BASEC = { prince: [[.018, .016, .019], .95], torres: [[.008, .008, .010], 1], lazzaro: [[.030, .036, .038], .62], mosca: [[.024, .022, .026], .7], lipeh: [[.0055, .0055, .0068], 1] };
const PAL = () => ({ ouro: lata([.86, .50, .10], 1, .9), cone: lata([.030, .028, .027], 0, .25), malha: lata([.012, .012, .013], 0, .06), led: lata([1, .03, .006], 0, .4, { acende: 1.6 }), ledl: lata([1, .10, 0], 0, .4, { acende: 1.8 }), braco: braco(), couro: lata([.13, .022, .014], 0, .25), preto: lata([.010, .010, .012], 0, .22), cromo: lata([.80, .78, .76], 1, .92), borracha: lata([.014, .014, .015], 0, .08), roda: lata([.55, .52, .50], 1, .7), placa: lata([.62, .57, .48], 0, .2), vidro: lata([.010, .012, .016], 0, 1), farol: lata([1, .84, .6], 0, .4, { acende: 1.6 }),
  pele: lata([.66, .39, .27], 0, .12), cabelo: lata([.012, .009, .008], 0, .35), jaqueta: lata([.020, .020, .024], 0, .16), remendo: lata([.34, .02, .012], 0, .1), sombra: lata([.007, .008, .011], 0, .85), sirene_v: lata([1, .02, .015], 0, .3, { acende: 2 }), sirene_a: lata([.03, .16, 1], 0, .3, { acende: 2 }), lanterna: lata([.9, .02, .008], 0, .4, { acende: 1.1 }),
  laranja: lata([.86, .10, .006], 0, .2), faixa: lata([.70, .64, .55], 0, .2), amarelo: lata([.55, .22, .008], 0, .3), ferrugem: lata([.13, .04, .016], 0, .12), madeira: lata([.20, .10, .045], 0, .08), lata: lata([.4, .4, .4], 0, .75) });
const veste = (o, p, extra = {}) => { o.traverse(m => { if (m.isMesh) { m.material = extra[m.material.name] || p[m.material.name] || p.preto; m.frustumCulled = false } }); return o };

const GRAVE = { f: 30, d: {} }, CAR = {}, P0 = PAL();
/* cada carro: malha, piloto com a textura dele, arte propria e o espelho no asfalto */
function pegaCarro(id) {
  if (CAR[id]) return CAR[id]; return CAR[id] = Promise.all([glb("c_" + id), tex("r_" + id + ".webp", 1, T.RepeatWrapping), document.fonts.load("96px 'Permanent Marker'").catch(() => 0), document.fonts.load("96px Anton").catch(() => 0)]).then(([o, r]) => {
    const q = QUEM[id], b = BASEC[id], ac = { pintura: lata(b[0], 0, b[1], { t: arte(true, id), l: arte(false, id), comp: q.comp }), foto: foto(r, q.dy) }; veste(o, P0, ac); const RO = ["te", "td", "de", "dd"], e = o.clone(true); e.traverse(k => { k.renderOrder = -5; if (k.isMesh) k.frustumCulled = false });
    const pega = (m, k) => m.getObjectByName(k), c = { id, m: o, e, rodas: RO.map(k => pega(o, "roda_" + k)), rodasE: RO.map(k => pega(e, "roda_" + k)), piloto: pega(o, "piloto"), pilotoE: pega(e, "piloto"), cones: pega(o, "cones"), conesE: pega(e, "cones") }; [...c.rodas, ...c.rodasE].forEach(r => r.rotation.order = "YXZ");
    c.brT = pontos([-1, 1].map(s => [s * q.tras[0], q.tras[1], q.tras[2], 1, .06, .02, 1.5]), {}); c.brF = pontos([-1, 1].map(s => [s * q.frente[0], q.frente[1], q.frente[2], 1, .8, .5, 1.4]), {}); o.add(c.brT, c.brF); return CAR[id] = c }) }
async function carrega() {
  try { await document.fonts.load("96px 'Permanent Marker'") } catch (e) { }
  const [ts, luzS, luzC, ms, carro, sombra, objs] = await Promise.all([
    Promise.all(TEXS.map(n => tex((TOQUE || n === "concreto" || n === "zinco" ? "t_" : "g_") + n + ".webp"))), Promise.all(TIPOS.map(n => tex(n + "_solido.webp", 1, T.ClampToEdgeWrapping))), Promise.all(TIPOS.map(n => tex(n + "_chao.webp", 1, T.ClampToEdgeWrapping))), Promise.all(TIPOS.map(glb)), pegaCarro(EU), glb("sombra"), glb("objetos"), passo(pega(BASE + "grave.json").then(r => r.json()).then(j => { GRAVE.f = j.f; for (const k in j.g) GRAVE.d[k] = Uint8Array.from(atob(j.g[k]), c => c.charCodeAt(0)); INI = j.ini; APAGA = j.apaga; VOLTA = j.volta; FIM = j.fim; DROP = j.drop; BT = 60 / j.bpm }))]);
  const TX = Object.fromEntries(TEXS.map((n, i) => [n, ts[i]])), mMi = miudo(), mLz = aceso(), gCone = new T.CylinderGeometry(.16, 3.4, 6.6, 28, 1, true); gCone.translate(0, -3.3, 0); const mCone = coneMat([1, .5, .19], .10, 1);
  TIPOS.forEach((n, i) => {
    const g = new T.Group(); ms[i].updateMatrixWorld(true); let chao = null;
    ms[i].traverse(m => { if (!m.isMesh) return; const nm = m.material.name, eChao = m.parent?.name === "chao" || m.name.startsWith("chao"); m.geometry.applyMatrix4(m.matrixWorld);
      const k = new T.Mesh(m.geometry, nm === "liso" ? mMi : nm === "luz" ? mLz : nm === "asfalto" ? asfalto(TX.asfalto, luzC[i]) : solido(TX[nm], eChao ? luzC[i] : luzS[i], 1)); k.frustumCulled = false; if (nm === "asfalto") { k.renderOrder = 2; chao = k } k.userData.chao = eChao; g.add(k) });
    const L = LAMP[n]; g.add(pontos(L.map(l => [l[0], l[1] - .05, -l[2], 1, .52, .20, 3.4 * l[4]]), { rua: 1 }));
    if (n !== "viela" && n !== "viaduto") L.filter(l => l[3] > .5).forEach(l => { const c = new T.Mesh(gCone, mCone); c.position.set(l[0], l[1], -l[2]); c.frustumCulled = false; c.renderOrder = 5; g.add(c) });
    MOD[n] = g });
  const P = P0; pecas.P = P; pecas.car = carro;
  veste(sombra, P); pecas.sombra = sombra;
  pecas.obj = {}; objs.children.slice().forEach(o => pecas.obj[o.name] = o);
  const cores = [[.34, .32, .30], [.05, .09, .16], [.30, .035, .018], [.02, .02, .024], [.42, .30, .16]]; pecas.comuns = cores.map(c => { const o = pecas.obj.comum.clone(true); return veste(o, P, { lata: lata(c, 0, .75) }) });
  ["cone", "cacamba", "cavalete", "tambor"].forEach(k => veste(pecas.obj[k], P));
}

/* ================= ceu e cidade ao fundo ================= */
function ceu() {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const g = c.getContext("2d"); let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#05070f"); gr.addColorStop(.55, "#0b0e1b"); gr.addColorStop(.84, "#1d1620"); gr.addColorStop(1, "#3a1c12"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 320; i++) { g.globalAlpha = .15 + rnd() * .6; g.fillStyle = "#cfd6e6"; g.fillRect(rnd() * 2048, rnd() * 300, 1.4, 1.4) } g.globalAlpha = 1;
  [["#120f18", 372, 70, .012], ["#0b0a10", 418, 52, .02]].forEach(([cor, base, alt, f], n) => { // morros cheios de casa
    const al = x => base - alt * (.5 + .5 * Math.sin(x * f * .31 + n * 2)) * (.6 + .4 * Math.sin(x * f * .8 + n)); g.fillStyle = cor; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 4) g.lineTo(x, al(x) - (Math.sin(x * .7) > .3 ? 4 : 0)); g.lineTo(2048, 512); g.fill();
    for (let i = 0; i < (n ? 900 : 1300); i++) { const x = rnd() * 2048, y = al(x) + 5 + rnd() * rnd() * 90; g.fillStyle = ["#ffb066", "#ff8a3a", "#ffd9a0", "#bfe0ff"][rnd() * 3.25 | 0]; g.globalAlpha = .25 + rnd() * .65; g.fillRect(x, y, n ? 2.4 : 1.6, n ? 2.8 : 1.8) } g.globalAlpha = 1 });
  for (let i = 0; i < 9; i++) { const x = rnd() * 2048, h = 90 + rnd() * 110, w = 26 + rnd() * 26; g.fillStyle = "#0d0c13"; g.fillRect(x, 430 - h, w, h + 82); for (let a = 0; a < h / 9; a++) for (let b = 0; b < w / 7; b++) if (rnd() < .3) { g.fillStyle = "#ffbe7a"; g.globalAlpha = .6; g.fillRect(x + 2 + b * 7, 434 - h + a * 9, 3, 4) } g.globalAlpha = 1; g.fillStyle = "#ff2a10"; g.fillRect(x + w / 2 - 1, 424 - h, 3, 3) }
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; const m = new T.ShaderMaterial({ uniforms: { t: { value: t }, giro: { value: 0 }, sobe: { value: 0 }, uRua: U.uRua, uT: U.uT }, depthWrite: false, depthTest: false, side: T.BackSide,
    vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `precision highp float; varying vec3 d; uniform sampler2D t; uniform float giro,sobe,uRua,uT; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ vec3 n=normalize(d); float y=abs(n.y-sobe*step(0.,n.y))*1.5; vec3 c=texture2D(t,vec2(atan(n.x,-n.z)*.477+giro,clamp(y+.055,0.,.995)),n.y<0.?3.6:0.).rgb*(n.y<0.?.6:1.); float br=smoothstep(.10,.0,y); vec3 m=vec3(n.x,abs(n.y),n.z); vec2 q=m.xz/(m.y+.16)*1.1+vec2(giro*6.+uT*.012,uT*.006); float nu=ru(q)*.55+ru(q*2.3+5.)*.28+ru(q*5.1+1.)*.17; nu=smoothstep(.42,.80,nu)*smoothstep(.02,.22,m.y); float lu=dot(m,normalize(vec3(-.30,.40,-.86))); vec3 lua=vec3(.86,.88,.95)*smoothstep(.9991,.9994,lu)*(1.-nu*.85)+vec3(.20,.23,.32)*pow(max(lu,0.),220.)*.9+vec3(.09,.10,.15)*pow(max(lu,0.),24.)*.7; c=mix(c,mix(vec3(.150,.085,.062),vec3(.050,.052,.080),smoothstep(.05,.6,m.y))*(.5+.5*uRua)+vec3(.10,.11,.15)*pow(max(lu,0.),18.),nu*.80)+lua; c=mix(c,vec3(.13,.085,.085)*(.4+.6*uRua),br*.55); gl_FragColor=vec4(c*mix(.45,1.,uRua),1.); }` });
  t.flipY = true; const o = new T.Mesh(new T.SphereGeometry(10, 32, 24), m); o.frustumCulled = false; o.renderOrder = -10; return o
}

/* ================= mundo ================= */
const mundo = new T.Group(), espelho = new T.Group(); espelho.scale.y = -1; let ceuM; const ativos = []; let ESP = 3, VER = 5;
function plano() { // ordem dos quarteiroes: abre, aperta, respira
  const o = ["casas", "comercio", "casas", "mirante"], ciclos = [["viela", "viela"], ["comercio", "casas"], ["viaduto", "viaduto"], ["mirante", "mirante", "casas"], ["comercio", "comercio"], ["viela", "viela", "viela"], ["casas", "mirante"]]; let i = 0; while (o.length < 70) o.push(...ciclos[i++ % ciclos.length]); return o }
let ordem = plano();
const SOBRA = {}, guardaMod = a => { mundo.remove(a.g); espelho.remove(a.e); (SOBRA[a.n] = SOBRA[a.n] || []).push(a) }; // quarteirao que passou volta para a fila, em vez de ser montado de novo
function pegaMod(i) { // instancia leve: mesma malha, outra posicao
  const n = ordem[i], g0 = (SOBRA[n] || []).pop(); if (g0) { g0.i = i; mundo.add(g0.g); espelho.add(g0.e); ativos.push(g0); return g0 } const g = MOD[n].clone(true), e = MOD[n].clone(true); e.children.slice().forEach(m => { if (m.userData.chao || m.isPoints === false && m.renderOrder === 5) e.remove(m) }); e.traverse(m => { m.renderOrder = -5 }); const a = { i, n, g, e }; mundo.add(g); espelho.add(e); ativos.push(a); return a }
function curva(d) { return d < 90 ? 0 : (Math.sin(d * .0061) * .62 + Math.sin(d * .0137 + 1.3) * .5) }
function morro(d) { return Math.sin(d * .0047 + .6) * .5 + Math.sin(d * .0112) * .32 }
const curvaDe = d => { const n = ordem[lim(d / LM | 0, 0, 69)]; return curva(d) * (n === "viaduto" ? .5 : 1) * perto(d) };
const perto = d => J.boca ? suave(40, 130, Math.abs(d - J.boca)) : 1;

/* objetos na rua */
const coisas = [], fumaca = [], faiscas = []; let proxima = 0, grupoN;
const GEOM = {}; function moedaNE() {
  if (!GEOM.ne) { const f = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s }, K = .00165, q = p => p.map(([x, y]) => [(x - 295) * K, (300 - y) * K]);
    const ext = s => { const g = new T.ExtrudeGeometry(s, { depth: .13, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 1 }); g.translate(0, 0, -.065); g.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4).fill(1), 4)); g.setAttribute("uv1", new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g };
    GEOM.ne = ext(f(q([[0, 0], [118, 0], [232, 330], [232, 0], [350, 0], [350, 600], [232, 600], [118, 270], [118, 600], [0, 600]]))); GEOM.e = ext([[0, 128, 590], [236, 364, 556], [472, 600, 590]].map(([a, b, c]) => f(q([[372, a], [c, a], [c, b], [372, b]])))); GEOM.mN = lata([.80, .72, .62], 0, .4, { acende: .42 }); GEOM.mE = lata([.95, .035, 0], 0, .4, { acende: .85 }) }
  const g = new T.Group(); g.add(new T.Mesh(GEOM.ne, GEOM.mN), new T.Mesh(GEOM.e, GEOM.mE)); g.children.forEach(m => m.frustumCulled = false); return g }
const TAM = { comum: [.90, 2.1], cone: [.32, .3], cacamba: [1.12, 1.85], cavalete: [1.08, .35], tambor: [.36, .36], ne: [.75, .6] };
function poe(tipo, x, d, o = {}) {
  const m = tipo === "ne" ? moedaNE() : tipo === "comum" ? pecas.comuns[Math.random() * 5 | 0].clone(true) : pecas.obj[tipo].clone(true); m.traverse(k => k.frustumCulled = false); const e = tipo === "ne" ? null : m.clone(true);
  const c = { tipo, x, d, m, e, y: tipo === "ne" ? .95 : 0, v: o.v || 0, giro: o.giro || 0, bate: false, vx: 0, vy: 0, vr: 0, ...o }; mundo.add(m); if (e) { e.traverse(k => k.renderOrder = -5); espelho.add(e) }
  if (o.v) { c.luz = pontos([[-.62, .72, -2.2, 1, .85, .6, 1.5], [.62, .72, -2.2, 1, .85, .6, 1.5]], {}); m.add(c.luz) } coisas.push(c); return c }
function tira(c) { mundo.remove(c.m); if (c.e) espelho.remove(c.e); coisas.splice(coisas.indexOf(c), 1) }
let livre = 0; function semeia() { // sempre sobra um caminho
  while (proxima < J.d + 190) {
    if (J.boca && proxima > J.boca - 120) return;
    const p = proxima, n = ordem[lim(p / LM | 0, 0, 69)], nv = lim((p - D0) / 1500, 0, 1), larg = n === "viela" ? 3.3 : 3.5; let novo = [-1, 0, 1][Math.random() * 3 | 0]; if (Math.abs(novo - livre) > 1) novo = 0; livre = novo; const X = l => l * 2.75;
    if (p > D0 + 105 && J.modo !== "fim") {
      const outros = [-1, 0, 1].filter(l => l !== livre), q = Math.random() < .16 + nv * .42 ? outros : [outros[Math.random() * 2 | 0]];
      q.forEach(l => { const r = Math.random(), beira = l !== 0;
        if (beira && r < .48) poe("comum", l * larg * .98, p + Math.random() * 3, { giro: (Math.random() - .5) * .10 + (Math.random() < .5 ? Math.PI : 0) });
        else if (beira && r < .66 && n !== "viela") poe("cacamba", l * 3.35, p, { giro: (Math.random() - .5) * .2 });
        else if (r < .80) poe("cavalete", X(l), p, { giro: (Math.random() - .5) * .3 }); else if (r < .9) for (let i = 0; i < 3; i++) poe("cone", X(l) + (i - 1) * .75, p + i * .9); else for (let i = 0; i < 2; i++) poe("tambor", X(l) + (i - .5) * .9, p + i * .5) });
      if (nv > .12 && Math.random() < .16 && livre !== -1 && n !== "viela") poe("comum", -2.3, p + 60, { v: 13, giro: Math.PI });
    }
    if (p > D0 + 40 && Math.random() < .62) for (let i = 0; i < 3; i++) poe("ne", X(livre), p - 9 + i * 5);
    proxima += 25.6 - nv * 4;
  } }

/* ================= som ================= */
const mus = new Audio(); mus.preload = "auto"; const MUS = {}, trazMusica = id => MUS[id] || (MUS[id] = pega(BASE + "s_" + id + ".mp3").then(r => r.blob()).then(b => MUS[id] = URL.createObjectURL(b)).catch(() => { delete MUS[id] })); // a faixa inteira na memoria, para nao engasgar na corrida
const poeMusica = () => { const f = typeof MUS[EU] === "string" ? MUS[EU] : BASE + "s_" + EU + ".mp3"; if (mus.dataset.f !== EU || (mus.dataset.p !== f && mus.paused)) { mus.dataset.f = EU; mus.dataset.p = f; mus.src = f } };
let AC, som = {};
function ligaSom() { if (AC) { AC.resume(); return } try { AC = new (window.AudioContext || webkitAudioContext)(); const M = AC.createGain(); M.gain.value = .5; M.connect(AC.destination); const g = (v, d = M) => { const x = AC.createGain(); x.gain.value = v; x.connect(d); return x }, osc = (t, f, d) => { const o = AC.createOscillator(); o.type = t; o.frequency.value = f; o.connect(d); o.start(); return o };
  const fl = AC.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 260; const gm = g(.0); fl.connect(gm); som.mot = [osc("sawtooth", 55, fl), osc("square", 27, fl)]; som.gm = gm; som.fl = fl;
  const gs = g(0), fs = AC.createBiquadFilter(); fs.type = "bandpass"; fs.frequency.value = 900; fs.connect(gs); som.sir = osc("triangle", 600, fs); som.gs = gs;
  const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++)nd[i] = Math.random() * 2 - 1; som.nb = nb; const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; const fd = AC.createBiquadFilter(); fd.type = "bandpass"; fd.frequency.value = 1500; fd.Q.value = 3; som.gd = g(0); ns.connect(fd); fd.connect(som.gd); ns.start(); som.g = g } catch (e) { } }
function toca(tp) { if (!AC || !som.g) return; const t = AC.currentTime, g = som.g(0);
  const ruido = (q, tipo, f, d, v, Q = 1) => { const s = AC.createBufferSource(), k = AC.createBiquadFilter(), a = som.g(0); s.buffer = som.nb; k.type = tipo; k.frequency.value = f; k.Q.value = Q; a.gain.setValueAtTime(v, t + q); a.gain.exponentialRampToValueAtTime(.001, t + q + d); s.connect(k); k.connect(a); s.loop = true; s.start(t + q, Math.random() * .4); s.stop(t + q + d + .05) }, tom = (q, tipo, f0, f1, d, v) => { const o = AC.createOscillator(), a = som.g(0); o.type = tipo; o.frequency.setValueAtTime(f0, t + q); o.frequency.exponentialRampToValueAtTime(f1, t + q + d); a.gain.setValueAtTime(.0001, t + q); a.gain.exponentialRampToValueAtTime(v, t + q + .006); a.gain.exponentialRampToValueAtTime(.001, t + q + d); o.connect(a); o.start(t + q); o.stop(t + q + d + .05) };
  if (tp === "vidro") { ruido(0, "highpass", 3200, .22, .7); for (let i = 0; i < 16; i++) { const q = i * .035 + Math.random() * .05, f = 2600 + Math.random() * 5200; tom(q, "triangle", f, f * .97, .10 + Math.random() * .18, .10) } return }
  if (tp === "isqueiro") { ruido(0, "highpass", 4000, .05, .5); ruido(.12, "highpass", 3600, .06, .6); ruido(.22, "lowpass", 700, .5, .35); ruido(.9, "bandpass", 900, 1.3, .30, .7); return }
  if (tp === "fas") { for (let i = 0; i < 9; i++) { const q = i * .11 + Math.random() * .08, f = 560 + Math.random() * 520; tom(q, "sine", f, f * 1.7, .5 + Math.random() * .4, .035) } ruido(0, "bandpass", 1500, 2.6, .34, .5); ruido(.25, "bandpass", 2900, 1.9, .16, .8); for (let i = 0; i < 26; i++) ruido(.2 + Math.random() * 2.2, "bandpass", 1300 + Math.random() * 1400, .035, .16, 1.4); return }
  if (tp === "sino") { [[1, 2.8, .34], [2, 2.1, .22], [2.4, 1.7, .20], [3, 1.3, .13], [4.2, .9, .10], [5.4, .6, .07]].forEach(([k, d, v]) => tom(0, "sine", 196 * k, 195.6 * k, d, v)); ruido(0, "bandpass", 2400, .05, .35); return }
  if (tp === "sub") { tom(0, "sine", 150, 34, .55, .95); ruido(0, "lowpass", 300, .12, .6); return } if (tp === "ne") { const o = AC.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1320, t + .05); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); o.start(); o.stop(t + .24) }
  else { const s = AC.createBufferSource(); s.buffer = som.nb; const f = AC.createBiquadFilter(); f.type = tp === "clic" ? "highpass" : "lowpass"; f.frequency.value = tp === "clic" ? 2500 : tp === "turbo" ? 1800 : 520; g.gain.setValueAtTime(tp === "clic" ? .18 : tp === "turbo" ? .30 : .9, t); g.gain.exponentialRampToValueAtTime(.001, t + (tp === "clic" ? .05 : tp === "turbo" ? .8 : .35)); s.connect(f); f.connect(g); s.start(); s.stop(t + .9) } }

const DICAS = TOQUE ? [[.2, 3.4, "Arraste o dedo para dirigir"], [4.4, 8.6, "Apague o farol para sumir"], [9.6, 14, "As letras NE enchem o especial"]] : [[.2, 4, "Setas ou A e D para dirigir. O mouse também arrasta"], [4.6, 9, "Espaço apaga o farol e você some"], [9.6, 14.4, "As letras NE enchem o especial. Solte com E"]];
/* ================= jogo ================= */
const J = { modo: "vitrine", d: 0, x: 0, vx: 0, alvo: 0, v: 0, cerco: 18, folego: 1, farol: true, turbo: 0, ne: 0, neT: 0, batidas: 0, escuro: 0, t: 0, treme: 0, giro: 0, rola: 0, arf: 0, pulo: 0, vp: 0, invul: 0, cercado: 0, foco: 0, apagao: 1, desvio: 0 };
const D0 = 62; let INI = 3.29, APAGA = 41.4, VOLTA = 49.3, FIM = 60, DROP = {}, BT = .411;
const S = [0, 1].map(i => ({ lado: i ? 1 : -1, x: i ? 2.4 : -2.4, z: 26 + i * 8, est: "atras", t: 0, giro: 0, vz: 0 }));
let carG, carE, brCar, pontosSir = [], coneH, cones = [];
function poeCarro(c) { carG.clear(); carE.clear(); carG.add(c.m); carE.add(c.e); pecas.car = c; pecas.rodas = c.rodas; pecas.rodasE = c.rodasE; pecas.piloto = c.piloto; brCar = c.brT; pecas.brF = c.brF; Q = QUEM[c.id]; if (brasa) carG.add(brasa) }
/* ---- escolha: a pessoa em video ao lado do carro ---- */
const vid = document.createElement("video"); vid.muted = vid.loop = vid.playsInline = true; vid.setAttribute("playsinline", ""); vid.setAttribute("muted", ""); vid.preload = "auto"; let pe, peE, vidOk = false; vid.addEventListener("playing", () => vidOk = true);
function montaPe() { const tv = new T.VideoTexture(vid); tv.colorSpace = T.NoColorSpace; tv.minFilter = tv.magFilter = T.LinearFilter; tv.generateMipmaps = false; const m = emPe(tv), g = new T.PlaneGeometry(1, 1); pe = new T.Mesh(g, m); peE = new T.Mesh(g, m); pe.renderOrder = 4; peE.renderOrder = -4; pe.frustumCulled = peE.frustumCulled = false; mundo.add(pe); espelho.add(peE); trocaPe() }
function trocaPe() { const [cx, a, b] = QUEM[EU].vd, h = 1.80 * 1120 / (b - a), w = h * 512 / 1120; pe.userData = { w, h, dx: (cx - .5) * w, y: h / 2 - h * (1120 - b) / 1120 }; pe.scale.set(w, h, 1); peE.scale.set(w, h, 1); vidOk = false; vid.src = BASE + "v_" + EU + ".mp4"; vid.play().catch(() => { }) }
let pedido = 0; async function escolhe(id) {
  EU = id; poeMusica(); Promise.resolve(trazMusica(id)).then(() => { if (EU === id && mus.paused) poeMusica() }); const n = ++pedido, q = QUEM[id]; pintaFicha(); if (pe) trocaPe(); $("vai").disabled = true; $("vai").textContent = CAR[id] && !CAR[id].then ? "Acelerar" : "Trazendo o carro"; try { const c = await pegaCarro(id); if (n !== pedido) return; poeCarro(c); J.entra = 0; $("vai").disabled = false; $("vai").textContent = "Acelerar" } catch (e) { $("vai").textContent = "Não carregou. Toque de novo"; $("vai").disabled = false; delete CAR[id] } }
function pintaFicha() { const q = QUEM[EU]; $("qc").textContent = q.carro; $("qv").textContent = q.vant; $("qe").textContent = q.esp.nome; $("qd").textContent = q.esp.desc; $("pn").textContent = q.esp.bt; q.ba.forEach((v, i) => { const e = $("b" + i); e.style.transform = `scaleX(${v / 5})`; e.parentElement.setAttribute("aria-label", v + " de 5") }); document.querySelectorAll("#quem button").forEach(b => { const on = b.dataset.id === EU; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on) }) }
Object.keys(QUEM).forEach(id => { const b = document.createElement("button"); b.dataset.id = id; b.style.backgroundImage = `url(${BASE}rosto_${id}.webp)`; b.setAttribute("aria-label", QUEM[id].inteiro); b.onclick = () => { if (id !== EU) escolhe(id) }; $("quem").appendChild(b) }); $("ver").onclick = e => { const b = e.currentTarget; b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true") }; pintaFicha();
{ let sx = null; const el = $("ini"); el.addEventListener("pointerdown", e => sx = e.target.closest("button") ? null : e.clientX); el.addEventListener("pointerup", e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) < 44 || J.modo !== "vitrine") return; const k = Object.keys(QUEM), i = (k.indexOf(EU) + (d < 0 ? 1 : k.length - 1)) % k.length; escolhe(k[i]) }) }

function monta() {
  ceuM = ceu(); const ceuE = new T.Mesh(ceuM.geometry, ceuM.material); ceuE.frustumCulled = false; ceuE.renderOrder = -10; const gc_ = new T.Group(); gc_.renderOrder = -20; gc_.add(ceuE); cena.add(ceuM, mundo); cenaE.add(gc_, espelho); montaEfeitos(); carG = new T.Group(); mundo.add(carG); carE = new T.Group(); espelho.add(carE); poeCarro(pecas.car); montaPe();
  // sombra de contato
  const cs = document.createElement("canvas"); cs.width = cs.height = 128; const g = cs.getContext("2d"), gr = g.createRadialGradient(64, 64, 18, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.95)"); gr.addColorStop(.6, "rgba(0,0,0,.65)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const ct = new T.CanvasTexture(cs); const sm = new T.Mesh(new T.PlaneGeometry(2.7, 5.6), new T.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, opacity: .8 })); sm.rotation.x = -Math.PI / 2; sm.position.y = .02; sm.renderOrder = 3; pecas.contato = sm; mundo.add(sm);
  S.forEach((s, i) => { s.m = pecas.sombra.clone(true); s.m.traverse(k => k.frustumCulled = false); s.e = pecas.sombra.clone(true); s.e.traverse(k => { k.renderOrder = -5; k.frustumCulled = false }); s.br = pontos([[-.3, 1.98, -.28, 1, .05, .03, 4.2], [.3, 1.98, -.28, .05, .2, 1, 4.2], [-.74, .8, -2.5, 1, .9, .7, 1.9], [.74, .8, -2.5, 1, .9, .7, 1.9]], {}); s.m.add(s.br); s.c = sm.clone(); s.c.scale.set(1.15, 1.05, 1); mundo.add(s.m, s.c); espelho.add(s.e) });
  // holofote do helicoptero
  const gc = new T.CylinderGeometry(.5, 4.2, 34, 36, 1, true); gc.translate(0, -17, 0); coneH = new T.Mesh(gc, coneMat([.62, .75, 1], .24, 0)); coneH.frustumCulled = false; coneH.renderOrder = 7; coneH.visible = false; mundo.add(coneH);
  // fumaca e faiscas
  const cf = document.createElement("canvas"); cf.width = cf.height = 64; const h = cf.getContext("2d"), hr = h.createRadialGradient(32, 32, 2, 32, 32, 32); hr.addColorStop(0, "rgba(255,255,255,.55)"); hr.addColorStop(1, "rgba(255,255,255,0)"); h.fillStyle = hr; h.fillRect(0, 0, 64, 64); const ft = new T.CanvasTexture(cf);
  for (let i = 0; i < 26; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, opacity: 0, color: 0x6a5a50 })); s.visible = false; s.renderOrder = 6; mundo.add(s); fumaca.push({ s, v: 0 }) }
  for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xff8a30 })); s.visible = false; s.renderOrder = 7; mundo.add(s); faiscas.push({ s, v: 0 }) }
  for (let i = 0; i < VER; i++) pegaMod(i)
}
function solta(x, y, z, n) { let k = 0; for (const f of faiscas) if (f.v <= 0 && k++ < n) { f.v = .3 + Math.random() * .4; f.p = v3(x, y, z); f.d = v3((Math.random() - .5) * 11, 2 + Math.random() * 6, 4 + Math.random() * 12); f.s.visible = true } }
let fi = 0; function fuma(x, z, k) { const f = fumaca[fi++ % fumaca.length]; f.v = 1; f.k = k; f.p = v3(x, .25, z); f.s.visible = true; f.r = .5 + Math.random() * .4 }
function aviso(t, c = "") { const a = $("aviso"); a.textContent = t; a.className = "vai " + c; clearTimeout(aviso.k); aviso.k = setTimeout(() => a.className = c, 1500) }
function bate(f, x, z = -1) { J.batidas++; J.v *= 1 - (1 - f) / Q.forte; J.cerco = Math.min(100, J.cerco + 13 / Q.forte); J.treme = 1; J.invul = .9; J.vp = 2.2; J.turbo = 0; solta(x, .7, z, 16); toca("bate"); if (navigator.vibrate) try { navigator.vibrate(60) } catch (e) { } $("dano").className = "x"; setTimeout(() => $("dano").className = "", 160) }
function farol(v) { if (J.modo !== "corre") return; J.farol = v === undefined ? !J.farol : v; toca("clic"); $("farol").setAttribute("aria-pressed", J.farol) }

function comeca() {
  ligaSom(); coisas.slice().forEach(tira); ativos.slice().forEach(guardaMod); ativos.length = 0; Object.assign(J, { modo: "larga", d: D0, x: 0, vx: 0, alvo: 0, v: 0, cerco: 20, folego: 1, farol: true, turbo: 0, ne: 0, neT: 0, batidas: 0, escuro: 0, t: 0, cercado: 0, invul: 0, foco: 0, apagao: 1, tr: 0, desvio: 0, esp: 0, espA: 0, boca: 0, iF: 0, fase: 0, tv: 0, tc: 0, tq: 0, viela: false, caiu: false, clk: 0, pisca: 0, av1: 0, fimV: 0, apV: false, giro: 0, rola: 0 }); ordem = plano(); limpaEfeitos(); $("ne").textContent = "0"; $("poder").classList.remove("cheio", "usa"); proxima = D0 + 60; livre = 0; S.forEach((s, i) => { s.est = "atras"; s.z = 30 + i * 9; s.t = 0; s.giro = 0 }); for (let i = 0; i < VER; i++) pegaMod(i);
  poeMusica(); mus.currentTime = 0; mus.volume = 1; mus.play().catch(() => { }); document.body.className = "corre"; quadros = 0; lentos = 0; J.t0 = performance.now(); $("farol").setAttribute("aria-pressed", true) }
function termina(ok) {
  if (J.modo === "fim") return; J.modo = "fim"; J.ganhou = ok; J.farol = false; J.tf = 0; $("poder").classList.remove("cheio", "usa"); coisas.slice().forEach(c => { if (ok && c.d - J.d > 12) tira(c) }); const nota = J.escuro / 10 + J.ne * .12 - J.batidas * .9 + (ok ? 5 : 0);
  $("rT").textContent = ok ? "Sumiu na sombra" : "Cercado"; $("rQ").textContent = Q.nome; $("rP").textContent = ok ? `${EU === "mosca" ? "O m0sca" : "O " + Q.nome} entrou na viela e apagou o farol. As sombras passaram reto. E na parede, o recado: Nova Escola ao vivo, 30.01.` : "Fecharam a rua. Apague o farol antes de eles encostarem."; $("rE").textContent = J.escuro.toFixed(0) + " s"; $("rN").textContent = J.neT; $("rB").textContent = J.batidas; $("rD").textContent = ((J.d - D0) / 1000).toFixed(1).replace(".", ",") + " km";
  setTimeout(() => { document.body.className = "fim" + (ok ? "" : " perdeu") }, ok ? 60 : 1500) }

/* controle: arrasta para virar; teclado no computador */
let dedo = null, base = 0, x0 = 0; const tecla = {};
$("c").addEventListener("pointerdown", e => { dedo = e.pointerId; x0 = e.clientX; base = J.alvo; try { $("c").setPointerCapture(e.pointerId) } catch (_) { } });
$("c").addEventListener("pointermove", e => { if (e.pointerId === dedo) J.alvo = lim(base + (e.clientX - x0) / Math.min(W, 520) * 11, -3.9, 3.9) });
["pointerup", "pointercancel"].forEach(k => $("c").addEventListener(k, e => { if (e.pointerId === dedo) dedo = null }));
$("farol").addEventListener("pointerdown", e => { e.preventDefault(); farol() });
addEventListener("keydown", e => { const k = e.key.toLowerCase(); tecla[k] = 1; if (e.repeat) return; if ((k === " " || k === "f") && J.modo === "corre") { e.preventDefault(); farol() } if ((k === "e" || k === "shift") && J.modo === "corre") poder(); if (k === "enter" && !document.activeElement?.closest("button")) { if (J.modo === "vitrine") $("vai").click(); else if (document.body.classList.contains("fim")) $("denovo").click() } });
addEventListener("blur", () => { for (const k in tecla) tecla[k] = 0; dedo = null });
$("poder").addEventListener("pointerdown", e => { e.preventDefault(); poder() }); addEventListener("keyup", e => tecla[e.key.toLowerCase()] = 0);
$("vai").onclick = () => { if (CAR[EU] && !CAR[EU].then) comeca(); else escolhe(EU) }; $("denovo").onclick = comeca; $("outro").onclick = () => { J.modo = "vitrine"; mus.pause(); coisas.slice().forEach(tira); J.x = J.vx = J.v = J.giro = J.rola = 0; J.farol = true; J.cerco = 0; J.entra = 0; J.viela = false; J.fase = 0; J.boca = J.iF = 0; J.ct = 0; if (LAMBE) LAMBE.visible = false; J.d = 62; ordem = plano(); ativos.slice().forEach(guardaMod); ativos.length = 0; for (let i = 0; i < VER; i++) pegaMod(i); limpaEfeitos(); document.body.className = "vitrine"; vid.play().catch(() => { }) }; addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { mus.pause(); AC && AC.suspend() } else if (J.modo === "corre" || J.modo === "larga" || J.modo === "viela") { mus.play().catch(() => { }); AC && AC.resume() } });

/* ================= chuva, cacos, fumaca, ondas ================= */
let chuva, cacos, ondasA = [], rosa, brasa, vibe, vibeE, clarao; const CACO = [], NUV = [];
function montaEfeitos() {
  // chuva: riscos que so aparecem onde tem luz
  const n = TOQUE ? 1100 : 2200, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 30, y = Math.random() * 13, z = Math.random() * 52; for (const k of [0, 1]) { p.set([x, y, z], i * 6 + k * 3); e[i * 2 + k] = k } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("e", new T.BufferAttribute(e, 1));
  chuva = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: { ...U, v: { value: 0 }, cx: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float e; uniform float uT,uS,uRua,uFarol,v,cx; uniform vec3 uCarro; uniform vec2 uGiro; uniform vec4 uLamp[6]; uniform vec3 uSir[2],uSirC[2]; varying vec3 c; ${DOBRA}
    void main(){ vec3 q=position; q.y=mod(q.y-uT*17.,13.); q.x=mod(q.x+uT*1.4+15.,30.)-15.+cx; q.z=mod(q.z+uS,52.)-44.; vec3 L=vec3(0.); for(int i=0;i<6;i++){ vec3 d=uLamp[i].xyz-q; L+=vec3(1.,.55,.22)*uLamp[i].w*uRua*3.2/(1.5+dot(d,d)*.42)*smoothstep(-.2,.6,d.y); } for(int i=0;i<2;i++){ vec3 d=uSir[i]-q; L+=uSirC[i]*1.6/(1.+dot(d,d)*.16); }
      vec2 f=q.xz-uCarro.xz; vec2 r=vec2(-uGiro.y,-uGiro.x); float a=dot(f,r),b=length(f-r*a); L+=vec3(1.,.86,.64)*uFarol*step(2.,a)*smoothstep(.30,.08,b/(a+2.))*exp(-a*.075)*(1.-smoothstep(1.6,3.2,q.y))*.9; c=(L+vec3(.020,.024,.036)*(.4+.6*uRua))*mix(.12,1.,e);
      q+=vec3(-.03,.42,-v*.018)*e; vec4 w=dobra(vec4(q,1.)); gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `precision highp float; varying vec3 c; void main(){ gl_FragColor=vec4(min(c*1.5,vec3(.9))*.8,1.); }` })); chuva.frustumCulled = false; chuva.renderOrder = 8; mundo.add(chuva);
  // cacos de vidro
  const cg = new T.BufferGeometry(); cg.setAttribute("position", new T.Float32BufferAttribute([-.09, 0, .06, .11, 0, .03, -.01, .015, -.12, -.09, 0, .06, -.01, .015, -.12, .11, 0, .03], 3)); cg.computeVertexNormals();
  cacos = new T.InstancedMesh(cg, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `varying vec3 n,p; varying float r; ${DOBRA} void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); p=w.xyz; n=normalize(mat3(instanceMatrix)*normal); r=fract(instanceMatrix[0].x*37.1+instanceMatrix[2].x*91.7); gl_Position=projectionMatrix*viewMatrix*dobra(w); }`,
    fragmentShader: `precision highp float; varying vec3 n,p; varying float r; uniform float uT,uRua; uniform vec3 uSirC[2]; void main(){ vec3 V=normalize(cameraPosition-p); float s=pow(.5+.5*sin(uT*9.+r*60.+p.x*4.),10.),f=pow(1.-abs(dot(V,normalize(n))),2.); vec3 c=vec3(.55,.72,.85)*(.16+f*.5)+vec3(1.,.92,.78)*s*1.5+uSirC[0]*.5+uSirC[1]*.5; gl_FragColor=vec4(c*(.45+.55*uRua),1.); }` }), 150); cacos.frustumCulled = false; cacos.renderOrder = 5; cacos.count = 0; mundo.add(cacos);
  // nuvem do Lazzaro
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); let q = 5; const Z = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = Z() * 6.283, r = Math.sqrt(Z()) * 40, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, k = 8 + Z() * 20, h = x.createRadialGradient(X, Y, 0, X, Y, k), v = 150 + Z() * 105 | 0; h.addColorStop(0, `rgba(${v},${v},${v},.17)`); h.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = h; x.fillRect(0, 0, 128, 128) } const ft = new T.CanvasTexture(c);
  for (let i = 0; i < (TOQUE ? 30 : 46); i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, opacity: 0, color: 0x9a8f86 })); s.visible = false; s.renderOrder = 7; mundo.add(s); NUV.push({ s, v: 0 }) }
  // onda no chao (sino e grave) e a rosacea do Torres
  for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { cor: { value: v3(1, .6, .2) }, u: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; varying vec2 q; uniform vec3 cor; uniform float u; void main(){ float r=length(q); float a=smoothstep(.72,.96,r)*smoothstep(1.,.97,r); gl_FragColor=vec4(cor*a*(1.-u)*1.5,1.); }` })); m.rotation.x = -Math.PI / 2; m.position.y = .06; m.visible = false; m.frustumCulled = false; m.renderOrder = 4; mundo.add(m); ondasA.push({ m, v: 1 }) }
  const rc = document.createElement("canvas"); rc.width = rc.height = 512; const k = rc.getContext("2d"); k.translate(256, 256); k.strokeStyle = k.fillStyle = "#ffcf7a"; for (const [r, w] of [[244, 10], [214, 3], [92, 7], [40, 5]]) { k.lineWidth = w; k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke() } for (let i = 0; i < 12; i++) { k.save(); k.rotate(i * Math.PI / 6); k.lineWidth = 5; k.beginPath(); k.moveTo(0, -92); k.lineTo(0, -172); k.stroke(); k.rotate(Math.PI / 12); k.globalAlpha = .32; k.beginPath(); k.ellipse(0, -150, 30, 52, 0, 0, 7); k.fill(); k.globalAlpha = 1; k.lineWidth = 4; k.stroke(); k.beginPath(); k.arc(0, -66, 13, 0, 7); k.stroke(); k.restore() }
  rosa = new T.Mesh(new T.PlaneGeometry(8.6, 8.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(rc), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); rosa.rotation.x = -Math.PI / 2; rosa.position.set(0, .05, -9.5); rosa.frustumCulled = false; rosa.renderOrder = 4; rosa.visible = false; mundo.add(rosa);
  if (SEGREDO) { // os fas nas duas calcadas, cada um com a luz do celular erguida
    const L = []; let s = 9; const Z = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < (TOQUE ? 84 : 120); i++) { const l = i % 2 ? 1 : -1, a = .55 + Z() * .75; L.push([l * (3.75 + Z() * 1.2), 1.30 + Z() * .85, -46 + Z() * 56, a, a * .94, a * .80, .75 + Z() * .95]) } L.push(...L.map(p => [p[0], p[1], p[2] - 56, ...p.slice(3)])); vibe = pontos(L, {}); vibeE = new T.Points(vibe.geometry, vibe.material); vibeE.frustumCulled = false; vibeE.renderOrder = -4; vibe.visible = vibeE.visible = false; mundo.add(vibe); espelho.add(vibeE);
    clarao = pontos([[0, 1.5, 7, 1, .95, .82, 9]], {}); clarao.visible = false; mundo.add(clarao) }
  brasa = pontos([[-.27, 1.50, .22, 1, .30, .05, .9]], {}); brasa.material.depthTest = false; brasa.visible = false;
}
function limpaEfeitos() { CACO.length = 0; cacos.count = 0; NUV.forEach(f => { f.v = 0; f.s.visible = false }); ondasA.forEach(o => { o.v = 1; o.m.visible = false }); rosa.visible = brasa.visible = false; if (vibe) vibe.visible = vibeE.visible = clarao.visible = false; U.uOuro.value = 0; J.cega = 0 }
let oi = 0; function onda(cor, tam, z = 0) { const o = ondasA[oi++ % 5]; o.v = 0; o.t = tam; o.m.material.uniforms.cor.value.set(...cor); o.m.position.set(J.x, .06, z); o.m.visible = true }
let ni = 0; function nuvem(x, y, z, k, o = 1) { const f = NUV[ni++ % NUV.length]; f.v = 1; f.k = k; f.p = v3(x, y, z); f.o = o; f.g = Math.random() * 6; f.s.visible = true }
const MX = new T.Object3D();
function efeitos(dt) {
  chuva.material.uniforms.v.value = J.v; chuva.material.uniforms.cx.value = cam.position.x;
  // agua que as rodas levantam
  if ((J.modo === "corre" || J.modo === "viela") && J.v > 12 && quadros % 3 === 0 && !J.fase) nuvem(J.x + (quadros % 2 ? .85 : -.85), .16, 1.9, .55, .30);
  let n = 0; for (let i = CACO.length - 1; i >= 0; i--) { const c = CACO[i]; if (c.y > .04) { c.y += c.vy * dt; c.vy -= 16 * dt; c.x += c.vx * dt; c.a += c.va * dt; if (c.y <= .04) { c.y = .04; c.b *= .15 } } const z = -(c.d - J.d); if (z > 48) { CACO.splice(i, 1); continue } if (n < 150) { MX.position.set(c.x, c.y, z); MX.rotation.set(c.b, c.a, 0); MX.scale.setScalar(c.k); MX.updateMatrix(); cacos.setMatrixAt(n++, MX.matrix) } } cacos.count = n; cacos.instanceMatrix.needsUpdate = true;
  if (CACO.length && J.modo === "corre") for (const s of S) if (s.est !== "cai" && s.z > 1 && CACO.some(c => c.y < .1 && Math.abs(-(c.d - J.d) - s.z) < 1.8 && Math.abs(c.x - s.x) < 1.15)) { derruba(s); J.cerco = Math.max(0, J.cerco - 34); aviso("Furou o pneu!") }
  for (const f of NUV) if (f.v > 0) { f.v -= dt * (f.o < .9 ? 1.7 : .42); f.p.z += J.v * dt * (f.o < .9 ? .45 : .10); f.p.y += dt * .35; const k = f.k * (1 + (1 - f.v) * 1.9); f.s.scale.set(k, k, 1); f.s.material.rotation = f.g + (1 - f.v) * .7; f.s.position.copy(f.p); f.s.material.opacity = Math.max(0, Math.min(1, (1 - f.v) * 6)) * Math.pow(Math.max(0, f.v), .7) * .55 * f.o * (.35 + .65 * Math.min(1, U.uRua.value)); if (f.v <= 0) f.s.visible = false }
  for (const o of ondasA) if (o.v < 1) { o.v = Math.min(1, o.v + dt * 1.25); const r = 1 + o.t * (1 - Math.pow(1 - o.v, 2.2)); o.m.scale.set(r, r, 1); o.m.material.uniforms.u.value = o.v; if (o.v >= 1) o.m.visible = false }
}
function derruba(s) { s.est = "cai"; s.t = 0; s.ld = Math.sign(s.x - J.x) || 1; solta(s.x, .5, s.z, 14); toca("bate") }

/* ================= especial de cada um ================= */
function poder() {
  if (J.modo !== "corre" || J.esp < 1 || J.espA || J.boca) return; J.esp = 0; J.espA = Q.esp.dur; J.espN = 0; J.pulsoT = -9; $("poder").classList.remove("cheio"); $("poder").classList.add("usa"); aviso(Q.esp.nome); toca(Q.esp.som); J.treme = Math.max(J.treme, .35); if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]) } catch (e) { }
  if (EU === "torres") S.forEach(s => { if (s.est !== "atras" && s.est !== "cai") derruba(s) });
}
function especial(dt, tm) {
  J.cega = Math.max(0, (J.cega || 0) - dt); if (!J.espA) return; const u = Q.esp.dur - J.espA; J.espA = Math.max(0, J.espA - dt); const fim = J.espA === 0;
  if (EU === "prince") { // o porta-malas despeja vidro
    J.cerco = Math.max(0, J.cerco - dt * 8); while (J.espN < Math.min(1, u / 2.2) * 130) { J.espN++; const a = Math.random(); CACO.push({ d: J.d - 2.5, x: J.x + (a - .5) * 1.5, y: .75, vx: (a - .5) * 7 + J.vx * .3, vy: 1.5 + Math.random() * 3, a: Math.random() * 6, b: Math.random() * 6, va: 8, k: .7 + Math.random() * 1.1 }) }
  } else if (EU === "lazzaro") { // traga, solta e some
    J.cega = .6; J.invul = Math.max(J.invul, .12); brasa.visible = true; brasa.material.uniforms.k.value = u < .9 ? 1.4 * suave(0, .5, u) : .7 + .4 * Math.sin(u * 5); if (u > .5) { J.cerco = Math.max(0, J.cerco - dt * 34); if (quadros % (TOQUE ? 5 : 3) === 0) { nuvem(J.x + (Math.random() - .5) * 2.6, .55 + Math.random() * .7, -1.2 + Math.random() * 3.6, 1.7 + Math.random() * .9 ); if (Math.random() < .6) nuvem((Math.random() - .5) * 7, .6 + Math.random() * .8, 1.5 + Math.random() * 3, 2.6) } }
    S.forEach(s => { if (s.est === "arma" || s.est === "fecha") derruba(s) }); if (fim) brasa.visible = false;
  } else if (EU === "torres") { // tres badaladas: a rua abre
    J.cega = .3; J.invul = Math.max(J.invul, .15); J.cerco = Math.max(0, J.cerco - dt * 14); if (u > J.espN * 1.55 && J.espN < 3) { if (J.espN) toca("sino"); J.espN++; onda([1, .66, .22], 26); J.treme = Math.max(J.treme, .25) } const k = suave(0, .5, u) * suave(0, .8, J.espA); U.uOuro.value = k * (.55 + .45 * Math.exp(-((u % 1.55)) * 2.2)); rosa.visible = true; rosa.material.opacity = k * .85; rosa.rotation.z = u * .35; rosa.position.x = J.x * .7; coisas.forEach(c => { const z = c.d - J.d; if (c.tipo !== "ne" && !c.bate && !c.abre && z < 75 && z > -2) c.abre = Math.sign(c.x) || (Math.random() < .5 ? -1 : 1) }); if (fim) { rosa.visible = false; U.uOuro.value = 0 }
  } else if (EU === "lipeh") { // a galera acende o celular: quem vem atras nao enxerga mais nada
    const b = Math.floor((tm - INI) / (BT * 2)), bt = ((tm - INI) / (BT * 2)) % 1, k = suave(0, .55, u) * suave(0, .8, J.espA); J.cega = .4; J.invul = Math.max(J.invul, .12); J.cerco = Math.max(0, J.cerco - dt * 20); J.apS = Math.max(J.apS || 0, 0);
    vibe.visible = vibeE.visible = true; vibe.position.set(0, .10 * Math.abs(Math.sin(bt * 3.1416)), (J.d % 56)); vibeE.position.copy(vibe.position); vibe.material.uniforms.k.value = k * (1.05 + .9 * Math.exp(-bt * 5)); clarao.visible = true; clarao.position.x = J.x; clarao.material.uniforms.k.value = k * .30 * Math.exp(-bt * 4);
    if (b !== J.pulsoT) { J.pulsoT = b; J.espN++; onda([1, .92, .74], 22); J.treme = Math.max(J.treme, .16) } if (u > .35) S.forEach(s => { if (s.est === "arma" || s.est === "fecha") derruba(s); else if (s.est === "atras") { s.z = Math.min(46, s.z + dt * 16); s.x += Math.sin(tm * 5 + s.lado) * dt * 3 } }); if (fim) vibe.visible = vibeE.visible = clarao.visible = false;
  } else { // cada batida empurra tudo
    const b = Math.floor((tm - INI) / (BT * 2)); if (b !== J.pulsoT) { J.pulsoT = b; J.espN++; toca("sub"); J.grave = 1.6; J.treme = Math.max(J.treme, .55); onda([1, .22, .05], 34); J.apS = .30; coisas.forEach(c => { const z = c.d - J.d; if (c.tipo !== "ne" && !c.bate && z < 46 && z > -3) voa(c, J.x, 1.25) }); S.forEach(s => { if (s.est === "atras") { s.z += 7; solta(s.x, .8, s.z, 4) } else if (s.est !== "cai") derruba(s) }); J.cerco = Math.max(0, J.cerco - 11) } J.invul = Math.max(J.invul, .12); J.apS = Math.max(0, (J.apS || 0) - dt * 1.6); J.apagao *= 1 - J.apS;
  }
  if (fim) $("poder").classList.remove("usa");
}

/* ================= o cartaz na parede da viela: ninguem repara ate a sirene passar por ele ================= */
let LAMBE = null;
function colaCartaz() { if (LAMBE) { LAMBE.visible = true; return }
  const pinta = (rasgo) => { const c = document.createElement("canvas"), g = c.getContext("2d"), w = c.width = 512, h = c.height = 720; g.fillStyle = "#e9dfcf"; g.fillRect(0, 0, w, h); const A = (t, x, y, z, m) => { do { g.font = `400 ${z}px "Anton",Impact,sans-serif`; z -= 2 } while (g.measureText(t).width > m); g.fillText(t, x, y) };
    g.fillStyle = "#ff4300"; g.fillRect(26, 500, w - 52, 194); g.fillStyle = "#120c0a"; A("Nova Escola", 28, 104, 100, w - 56); g.fillRect(28, 124, w - 56, 6); A("Ao", 24, 292, 176, 300); A("vivo", 24, 482, 214, w - 48); g.fillStyle = "#120c0a"; A("30.01", 44, 674, 186, w - 88);
    // cola, dobra e chuva no papel
    let k = 7; const al = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = al() * w, y = al() * h, q = g.createLinearGradient(x, y, x + 18 + al() * 24, y + 8); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.5, i % 2 ? "rgba(255,255,255,.17)" : "rgba(20,10,8,.16)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.translate(x, y); g.rotate(al() * 3); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x, y - 90, 44, 90 + al() * 160); g.restore() } for (let i = 0; i < 9; i++) { const x = al() * w, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "rgba(30,20,14,0)"); q.addColorStop(1, "rgba(30,20,14,.3)"); g.fillStyle = q; g.fillRect(x, al() * h * .5, 2 + al() * 7, h) }
    g.globalCompositeOperation = "destination-out"; const borda = (n, f) => { for (let i = 0; i < n; i++) { const [x, y, r] = f(i / n); g.beginPath(); for (let a = 0; a < 7; a++)g.lineTo(x + Math.cos(a) * r * (.6 + al() * .7), y + Math.sin(a) * r * (.6 + al() * .7)); g.fill() } }; borda(40, t => [t * w, al() < .5 ? -3 : h + 3, 4 + al() * 8]); borda(50, t => [al() < .5 ? -3 : w + 3, t * h, 4 + al() * 8]); if (rasgo === 1) borda(26, t => [w - t * 210 + al() * 20, t * 40 + al() * 14, 46 * (1 - t) + 20]); if (rasgo === 2) borda(34, t => [t * 250, h - 20 - (1 - t) * 190 + al() * 20, 60]), borda(12, t => [t * 160, h - 10, 60]);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t };
  LAMBE = new T.Group(); [[7.62, 1, -.035], [9.22, 0, .012], [10.80, 2, .03]].forEach(([x, r, g]) => { const m = new T.Mesh(new T.PlaneGeometry(1.32, 1.86), fazMat(VARY + `uniform sampler2D map; void main(){ vec4 t=texture2D(map,vU); if(t.a<.5)discard; vec3 n=normalize(vN),a=t.rgb*t.rgb*.92; vec3 lp; luzPoste(vP,n,lp); vec3 c=a*(lp*1.1+vec3(.030,.034,.055)*(.5+.5*uRua)+vivas(vP,n)*.9); gl_FragColor=vec4(filme(bruma(c,vD)),1.); }`, { map: { value: pinta(r) } })); m.position.set(x, 1.05 + g * 2, 0); m.rotation.z = g; m.frustumCulled = false; LAMBE.add(m) }); mundo.add(LAMBE) }

/* ================= final: entra na viela e some ================= */
function entraViela() { colaCartaz(); J.ct = 0; J.modo = "viela"; J.viela = true; J.fase = 0; J.tv = 0; J.tc = 0; J.fimV = 0; J.pisca = 1; J.farol = true; J.turbo = 0; J.espA = 0; limpaEfeitos(); $("poder").classList.remove("usa"); document.body.className = "final"; coisas.slice().forEach(c => { if (c.d > J.d + 6) tira(c) }); S.forEach((s, i) => { s.est = "atras"; s.z = 44; s.x = i ? 1.7 : -.4; s.giro = 0 }) }
function viela(dt) {
  const r = J.boca - J.d; if (!J.fase) J.bz = -r; J.apagao = mix(J.apagao, .9, dt * 2);
  if (!J.fase) { J.v += ((r > 26 ? 21 : 12.5) - J.v) * dt * 2.6; J.d += J.v * dt; J.alvo = -1.7; J.vx = (J.alvo - J.x) * 1.6; J.x += J.vx * dt; if (r < 40) J.tc += dt; J.bz = -(J.boca - J.d); if (-J.bz < 9) { J.fase = 1; J.u = 0; J.px = J.x; J.pz = 0; J.x0 = J.x; J.yaw = J.giro; J.vc = J.v; J.v = 0 } }
  else { J.tc += dt; J.tv += dt; const z = J.bz, P = [[J.x0, 0], [J.x0 + .1, z * .92], [2.2, z - .2], [10.5, z]], ant = [J.px, J.pz]; J.vc += ((J.px > 20 ? 4 : 11.5) - J.vc) * dt * 1.4;
    if (J.u < 1) { const D = 14.5; J.u = Math.min(1, J.u + J.vc * dt / D); const u = J.u, w = 1 - u, B = k => w * w * w * P[0][k] + 3 * w * w * u * P[1][k] + 3 * w * u * u * P[2][k] + u * u * u * P[3][k]; J.px = B(0); J.pz = B(1) } else if (J.px < 28.5) J.px = Math.min(28.5, J.px + J.vc * dt);
    const dx = J.px - ant[0], dz = J.pz - ant[1]; if (Math.hypot(dx, dz) > .001) { const a = Math.atan2(-dx, -dz); J.yaw += (a - J.yaw) * Math.min(1, dt * 14) } J.rola = Math.sin(Math.min(1, J.u) * Math.PI) * .07; if (J.u > .15 && J.u < .8 && quadros % 2) fuma(J.px - .6, J.pz + 1.4, .9); for (const L of [pecas.rodas, pecas.rodasE]) L.forEach(k => { k.rotation.x -= J.vc * dt / Q.r });
    if (J.px > 11 && J.farol) { J.farol = false; toca("clic") } J.pisca = J.px < 15 ? 1 : Math.max(0, J.pisca - dt * 2.4);
    // as duas viaturas passam reto na rua; depois a lanterna pisca la no fundo
    S.forEach((s, i) => { if (J.tv > .9 + i * .6) s.z -= dt * 27 }); if (S[1].z < -42 && !J.fimV) J.fimV = J.tv; if (J.fimV) { const q = J.tv - J.fimV; J.pisca = (q > .25 && q < .42) || (q > .60 && q < .77) ? 1.3 : 0; if (q > 1) J.ct = q - 1; if (q > 5.6 && J.modo !== "fim") termina(true) } }
  if (LAMBE) LAMBE.position.z = J.bz - 3.19;
  S.forEach((s, i) => { s.t += dt; s.m.position.set(s.x, 0, s.z); s.m.rotation.set(0, 0, 0); s.e.position.copy(s.m.position); s.e.rotation.copy(s.m.rotation); s.c.position.set(s.x, .021, s.z); s.m.visible = s.e.visible = s.c.visible = s.z < 43 && s.z > -130 });
}

/* ================= quadro a quadro ================= */
const tmp = v3(), CV = v3(), CQ = new T.Quaternion(); let ant = 0, lentos = 0, quadros = 0;
function passoJogo(dt) {
  // relogio liso: segue a musica, mas nao trava se ela demorar
  if (J.modo === "corre" || J.modo === "larga" || J.modo === "viela") { const m = mus.currentTime, seco = performance.now() - J.t0 > 5000 && m < .05; if (mus.paused || seco || mus.ended) J.clk += dt; else if (mus.readyState >= 3 || m > 0) { J.clk += dt; const e = m - J.clk; J.clk += Math.abs(e) > .12 ? e : e * Math.min(1, dt * 3) } J.t = J.clk } const tm = J.t;
  if (J.modo === "larga") { const n = Math.ceil((INI - tm) / (INI / 3)); if (n > 0 && n !== J.tr) { J.tr = n; aviso(String(n), "num") } if (tm >= INI) { J.modo = "corre"; J.v = 16; J.turbo = 1.1; toca("turbo"); aviso("Some!", "num"); J.treme = .5; J.caiu = DROP[EU] <= INI + .1 } J.arf = mix(J.arf, .02 * Math.sin(performance.now() * .05), .3) }
  if (J.modo === "corre") {
    if (tecla.arrowleft || tecla.a) J.alvo = lim(J.alvo - dt * 11, -3.9, 3.9); if (tecla.arrowright || tecla.d) J.alvo = lim(J.alvo + dt * 11, -3.9, 3.9);
    J.turbo = Math.max(0, J.turbo - dt); J.invul = Math.max(0, J.invul - dt); const vmax = (31 + lim(tm / 60, 0, 1) * 4) * Q.vmax + (J.turbo > 0 ? 12 : 0); J.v += (vmax - J.v) * dt * (J.turbo > 0 ? 2.4 : 1.1);
    // na curva o carro escapa para fora: o jogador precisa segurar
    const c = curvaDe(J.d); if (dedo === null) J.alvo = lim(J.alvo - c * dt * 2.3 * Q.escapa, -3.9, 3.9); else base = lim(base - c * dt * 2.3 * Q.escapa, -6, 6);
    if (dedo !== null) J.alvo = lim(J.alvo - c * dt * 2.3 * Q.escapa, -3.9, 3.9);
    J.vx += ((J.alvo - J.x) * 9.5 * Q.gira - J.vx) * Math.min(1, dt * 9 * Q.gira); J.vx = lim(J.vx, -13, 13); J.x += J.vx * dt; const bor = 3.75; if (Math.abs(J.x) > bor) { J.x = Math.sign(J.x) * bor; J.vx *= -.2; J.alvo = J.x; if (Math.random() < dt * 14) solta(J.x + Math.sign(J.x) * .9, .3, .5, 2) }
    J.d += J.v * dt;
    // farol, folego e cerco
    const ap = tm > APAGA && tm < VOLTA; if (!J.farol) { J.folego = Math.max(0, J.folego - dt / (4.6 * Q.folego)); J.escuro += dt; if (J.folego <= 0) { farol(true); aviso("Farol voltou") } } else J.folego = Math.min(1, J.folego + dt / 6.5);
    let dc = J.farol ? (ap ? 1.5 : 6.2 + tm * .05) : -21 * Q.some; if (J.foco > .5 && !ap && !(J.cega > 0)) { const f = U.uFoco.value; if (Math.hypot(J.x - f.x, f.y) < f.z * .85) { dc += 24; if (!J.visto) { J.visto = true; aviso("Te viram!") } } else J.visto = false } if (J.turbo > 0) dc -= 13; J.cerco = lim(J.cerco + dc * dt, 0, 100);
    if (J.boca) J.cerco = Math.min(J.cerco, 70);
    if (J.cerco >= 100) { J.cercado += dt; if (J.cercado > 2.2) termina(false) } else J.cercado = Math.max(0, J.cercado - dt * 2);
    // apagao no silencio da batida
    const calma = !J.caiu && tm < DROP[EU] - .02; if (!J.caiu && !calma) { J.caiu = true; J.tq = tm; J.turbo = 1.6; J.treme = .8; toca("turbo"); aviso("Agora!", "num") }
    if (ap && J.apagao > .5 && !J.apV) { J.apV = true; aviso("Apagão"); toca("bate") } if (!ap && J.apV && tm > VOLTA) { J.apV = false; J.treme = .8; J.turbo = 1.4; toca("turbo") } J.apagao = ap ? (tm < APAGA + .5 ? (Math.sin(tm * 70) > 0 ? .8 : .05) : .03) : tm < VOLTA + .35 && tm > VOLTA || J.tq && tm - J.tq < .35 ? 1.35 : calma ? .52 + .06 * Math.sin(tm * 3) : 1;
    especial(dt, tm);
    if (!J.iF && tm > FIM - 6.6) { J.iF = Math.max(...ativos.map(a => a.i)) + 1; ordem[J.iF] = "fuga"; J.boca = J.iF * LM + 23.25 }
    if (J.boca && !J.av1 && J.boca - J.d < 125) { J.av1 = 1; aviso("Vira na viela ›") } if (J.boca && J.boca - J.d < 44) entraViela();
  } else if (J.modo === "fim" && J.viela) { J.tf += dt; if (!mus.paused) { mus.volume = Math.max(0, mus.volume - dt * .22); if (mus.volume <= .01) mus.pause() } }
  else if (J.modo === "viela") { }
  else if (J.modo === "fim") { J.tf += dt; J.v += ((J.ganhou ? 26 : 0) - J.v) * dt * (J.ganhou ? .5 : 2.6); J.d += J.v * dt; J.x += (J.ganhou ? (2.9 - J.x) * dt * 1.2 : 0); J.apagao = mix(J.apagao, J.ganhou ? .28 : 1, dt * 2); if (!mus.paused) { mus.volume = Math.max(0, mus.volume - dt * .28); if (mus.volume <= .01) mus.pause() } }
  else if (J.modo === "vitrine") { J.d = 62; J.apagao = 1 }
  // carro: inclina, derrapa, balanca
  const c = J.modo === "corre" ? curvaDe(J.d) : 0, desl = -J.vx * .052 - c * .13; J.giro = mix(J.giro, lim(desl, -.42, .42), Math.min(1, dt * 8)); J.rola = mix(J.rola, lim(J.vx * .010 + c * .03, -.09, .09), Math.min(1, dt * 6)); J.vp -= dt * 14; J.pulo = Math.max(0, J.pulo + J.vp * dt); if (J.pulo === 0 && J.vp < 0) J.vp = 0;
  if (EU === "lazzaro" && !J.farol && J.modo === "corre" && quadros % 2 === 0) fuma(J.x + (Math.random() - .5) * 1.5, 1.9, 1.7);
  const der = Math.abs(J.giro) > .17 && J.v > 18 && J.modo === "corre"; if (der && (quadros & 1)) { fuma(J.x - .8, 1.6, 1); fuma(J.x + .8, 1.6, 1) } if (J.modo === "larga" && (quadros & 1)) fuma(J.x + (Math.random() - .5) * 1.8, 1.7, 1.3); J.der = der;
  if (J.viela) viela(dt); else passaSombras(dt); passaCoisas(dt); efeitos(dt); if (J.modo === "corre") semeia();
}
function passaSombras(dt) {
  S.forEach((s, i) => {
    s.t += dt; const longe = J.modo === "fim" && J.ganhou; let az, ax = s.lado * 2.35;
    if (longe) { s.z -= dt * (J.tf > .3 ? 22 + i * 5 : 0); s.x = mix(s.x, s.lado * 1.4 - .8, dt * 2); if (s.z < -140) s.z = -140 }
    else if (J.modo === "fim") { s.z = mix(s.z, i ? -5.5 : 1.2, dt * 2.4); s.x = mix(s.x, i ? J.x : J.x - 2.6 * Math.sign(J.x || 1), dt * 2.6); s.giro = mix(s.giro, i ? 1.25 : .2, dt * 2) }
    else if (J.modo === "corre") {
      if (s.est === "atras") { az = mix(26 + i * 9, i ? 10.5 : 4.6, suave(18, 82, J.cerco)); if (J.cega > 0 || !J.caiu || (J.boca && J.boca - J.d < 200)) az = 38 + i * 9; s.z += (az - s.z) * dt * 1.5; s.x += ((i ? J.x * .4 + 1.6 : lim(J.x + (J.x > 0 ? -2.6 : 2.6), -3.4, 3.4)) - s.x) * dt * 1.6; s.giro *= .9; if (J.cerco > 58 && s.t > 4.5 && !(J.cega > 0) && !J.boca && !S.some(q => q.est !== "atras") && J.farol) { s.est = "arma"; s.t = 0; s.levou = false; s.ld = J.x > .6 ? -1 : J.x < -.6 ? 1 : (Math.random() < .5 ? -1 : 1); aviso(s.ld < 0 ? "‹ Vão fechar" : "Vão fechar ›") } }
      else if (s.est === "arma") { s.z += (.3 - s.z) * dt * 2.6; s.x += (s.ld * 3.3 - s.x) * dt * 4; if (EU === "mosca" && s.t > .75 && !s.levou && Math.random() < .55) { s.est = "cai"; s.t = 0; s.levou = true; J.grave = 1; J.treme = .8; J.cerco = Math.max(0, J.cerco - 22); solta(s.x, .8, s.z, 12); toca("bate"); aviso("No grave!") } else { s.levou = s.t > .75 || s.levou; if (s.t > 1.25) { s.est = "fecha"; s.t = 0; s.vx = -s.ld * 9.5 } } }
      else if (s.est === "fecha") { s.x += s.vx * dt; s.vx *= 1 - dt * 1.4; s.giro = -s.vx * .045; s.z += dt * 1.5; if (J.invul <= 0 && Math.abs(s.x - J.x) < 1.95 && Math.abs(s.z) < 3.6) { bate(.72, (s.x + J.x) / 2, 0); J.vx = Math.sign(J.x - s.x) * 8; J.alvo = lim(J.x + Math.sign(J.x - s.x) * 2, -3.6, 3.6); s.est = "cai"; s.t = 0 } else if (Math.abs(s.x) > 3.7 || s.t > .9) { s.est = "cai"; s.t = 0; s.x = lim(s.x, -3.9, 3.9); solta(s.x, .8, s.z, 14); toca("bate"); J.cerco = Math.max(0, J.cerco - 26); aviso("Passou reto!") } }
      else { s.z += dt * (14 + s.t * 16); s.giro += dt * 4 * (s.ld || 1); if (s.t > 1.5) { s.est = "atras"; s.t = 0; s.z = 34; s.giro = 0 } } }
    s.m.position.set(s.x, Math.abs(Math.sin(s.t * 9 + i)) * .015, s.z); s.m.rotation.set(0, s.giro, 0); s.e.position.copy(s.m.position); s.e.rotation.copy(s.m.rotation); s.c.position.set(s.x, .021, s.z); s.m.visible = s.e.visible = s.c.visible = J.modo !== "vitrine" && s.z < 11 });
}
function voa(c, x, f) { const pesa = c.tipo === "comum" || c.tipo === "cacamba", d = Math.sign(c.x - x) || (Math.random() < .5 ? -1 : 1); c.bate = true; c.v = 0; c.vx = d * (pesa ? 5 : 7) * f * (.7 + Math.random() * .6); c.vy = (pesa ? 3 : 6) * f; c.vz = J.v * (pesa ? .7 : 1.05); c.vr = d * (pesa ? 1.6 : 8) * (.6 + Math.random() * .7) }
function passaCoisas(dt) {
  for (const c of coisas.slice()) {
    if (c.v) c.d -= c.v * dt; let z = -(c.d - J.d); if (z > 14) { tira(c); continue }
    if (c.tipo === "ne") { c.m.rotation.y = Math.sin(performance.now() * .0028 + c.d) * .62; if (J.modo === "corre" && Math.abs(z) < 2.4 && Math.abs(c.x - J.x) < 1.5) { J.ne++; J.neT++; if (!J.espA) { const a = J.esp; J.esp = Math.min(1, J.esp + .055); if (a < 1 && J.esp >= 1) { toca("turbo"); $("poder").classList.add("cheio"); if (!J.avisouE) { J.avisouE = 1; aviso("Especial!") } } } toca("ne"); tira(c); if (J.ne >= 15) { J.ne = 0; J.turbo = 2.4 * Q.turbo; toca("turbo"); aviso("Turbo", "num") } $("ne").textContent = J.neT; continue } }
    else if (!c.bate && !c.abre && J.modo === "corre" && S.some(q => q.est !== "cai" && Math.abs(q.z - z) < TAM[c.tipo][1] + 2.2 && Math.abs(q.x - c.x) < TAM[c.tipo][0] + .95 && (c.empurrou = q))) voa(c, c.empurrou.x, 1);
    if (c.tipo === "ne") { } else if (c.abre) c.x += (c.abre * 5.4 - c.x) * dt * 6;
    else if (c.bate) { c.x += c.vx * dt; c.y = Math.max(0, c.y + c.vy * dt); c.vy -= 22 * dt; c.d += c.vz * dt; c.giro += c.vr * dt; c.tomba = (c.tomba || 0) + c.vr * .7 * dt; if (c.y === 0) { c.vy *= -.3; c.vz *= .96; c.vx *= .96; c.vr *= .94 } }
    else if (J.modo === "corre" && J.invul <= 0) { const [w, l] = TAM[c.tipo]; if (Math.abs(z) < l + 2.1 && Math.abs(c.x - J.x) < w + .70) { const leve = c.tipo === "cone" || c.tipo === "tambor" || c.tipo === "cavalete"; if (leve) { c.bate = true; c.vx = (c.x - J.x) * 4 + (Math.random() - .5) * 4; c.vy = 5 + Math.random() * 3; c.vz = J.v * 1.05; c.vr = (Math.random() - .5) * 16; if (c.tipo === "cone") { J.v *= .93; J.cerco = Math.min(100, J.cerco + 4); toca("bate"); solta(c.x, .4, -2, 4) } else bate(.74, c.x, -2) } else { bate(.5, (c.x + J.x) / 2, -1.6); const s = Math.sign(J.x - c.x) || 1; J.vx = s * 9; J.alvo = lim(c.x + s * (w + 1.5), -3.6, 3.6) } } }
    c.m.position.set(c.x, c.y + (c.tipo === "ne" ? Math.sin(performance.now() * .004 + c.d) * .08 : 0), z); c.m.rotation.y = c.tipo === "ne" ? c.m.rotation.y : c.giro; c.m.rotation.x = c.tomba || 0; if (c.e) { c.e.position.copy(c.m.position); c.e.rotation.copy(c.m.rotation); c.e.visible = z > -75 } }
}
function pinta(dt) {
  const tt = performance.now() / 1000; U.uT.value = tt; U.uS.value = J.d;
  // quarteiroes
  const i0 = Math.max(0, Math.floor((J.d - 16) / LM)); for (const a of ativos.slice()) if (a.i < i0) { guardaMod(a); ativos.splice(ativos.indexOf(a), 1) } while (ativos.length < VER) pegaMod(Math.min(69, (ativos.length ? ativos[ativos.length - 1].i : i0 - 1) + 1));
  for (const a of ativos) { a.g.position.z = a.e.position.z = -(a.i * LM - J.d); a.e.visible = a.i - i0 < ESP } const mm = ativos.map(a => LAMP[a.n].map(l => [l[0], l[1], a.g.position.z - l[2], l[3]])).flat().sort((p, q) => Math.abs(p[2]) - Math.abs(q[2])); for (let i = 0; i < 6; i++) { const l = mm[i] || [0, 6, 99, 0]; U.uLamp.value[i].set(l[0], l[1], l[2], l[3]) }
  const c = J.modo === "vitrine" ? 0 : curvaDe(J.d + 26), b = U.uDobra.value; b.x = mix(b.x, c * .0036, Math.min(1, dt * 2.4)); b.y = mix(b.y, J.modo === "vitrine" ? 0 : morro(J.d + 20) * .00105 * perto(J.d + 20), Math.min(1, dt * 2)); ceuM.material.uniforms.giro.value += c * J.v * dt * .00042; ceuM.material.uniforms.sobe.value = lim(b.y * 60, -.05, .09);
  U.uRua.value = mix(U.uRua.value, J.apagao, J.apagao > 1 || Math.abs(J.apagao - U.uRua.value) > .5 ? .7 : .08); const lf = J.farol ? 1 : 0; U.uFarol.value = mix(U.uFarol.value, lf, .35); const vi = J.viela && J.fase; U.uCarro.value.set(vi ? J.px : J.x, 0, vi ? J.pz : 0); { const a = vi ? J.yaw : J.modo === "vitrine" ? 0 : J.giro * .55; U.uGiro.value.set(Math.cos(a), Math.sin(a)) } pecas.P.farol.uniforms.acende.value = .1 + 1.6 * U.uFarol.value; pecas.brF.material.uniforms.k.value = U.uFarol.value * .8; const fr = J.treme > .2 || J.modo === "larga" ? 1 : 0; { const p = J.viela ? J.pisca : null; pecas.P.lanterna.uniforms.acende.value = p !== null ? .05 + p * 1.6 : J.farol ? 1.0 + fr : .12; brCar.material.uniforms.k.value = p !== null ? p * .8 : (J.farol ? .55 : .05) + fr * .5 }
  // sirenes
  const pis = Math.sin(tt * 13) > 0; pecas.P.sirene_v.uniforms.acende.value = pis ? 3 : .15; pecas.P.sirene_a.uniforms.acende.value = pis ? .15 : 3; const per = suave(12, 70, J.cerco) * (J.modo === "vitrine" ? 0 : 1); S.forEach((s, i) => { U.uSir.value[i].set(s.x, 1.9, J.viela ? s.z : Math.min(s.z, 12)); const f = (pis === !i ? 1 : .12) * (J.viela ? 2.1 : J.modo === "fim" ? 1.25 : mix(.10, 1, per)) * suave(46, 8, Math.abs(s.z)) * (J.modo === "vitrine" ? 0 : 1); U.uSirC.value[i].set(...(i ? [.05, .20, 1] : [1, .05, .03])).multiplyScalar(f * 1.6); s.br.material.uniforms.k.value = .9 });
  if (J.viela && J.ct > 0) { const q = J.ct, k = suave(0, .7, q), v = .5 + .5 * Math.sin(q * 5.2); [0, 1].forEach(i => { U.uSir.value[i].set(mix(3.5, 11.5, .5 + .5 * Math.sin(q * 1.3 - 1.5 + i * .5)), 2.3, J.bz + .6); const f = k * (.62 + 1.5 * (i ? 1 - v : v)); U.uSirC.value[i].set(...(i ? [.26, .42, 1] : [1.5, .30, .20])).multiplyScalar(f * .62) }) }
  // holofote: passeia de um lado ao outro e aparece em dois trechos
  const tm = J.t, q = J.modo === "corre" && ((tm > 15 && tm < 31) || (tm > 45 && tm < 58)); J.foco = mix(J.foco, q ? 1 : 0, dt * 2); const fx = Math.sin(tm * .95) * 3.3, fz = -9 + Math.sin(tm * .53 + 1) * 11; U.uFoco.value.set(fx, fz, 3.1, J.foco); coneH.visible = J.foco > .02; if (coneH.visible) { coneH.position.set(fx + 9, 32, fz - 6); tmp.set(fx, 0, fz); coneH.up.set(0, 0, 1); coneH.lookAt(tmp); coneH.rotateX(-Math.PI / 2); coneH.material.uniforms.f.value = .22 * J.foco }
  // carro
  carG.position.set(J.x, J.pulo * .25 + (J.v > 1 ? Math.sin(tt * 31) * .006 + Math.sin(tt * 17) * .005 : 0), 0); carG.rotation.set((J.turbo > 0 ? .022 : 0) + J.arf - J.pulo * .05, J.giro, J.rola); carE.position.copy(carG.position); carE.rotation.copy(carG.rotation); pecas.contato.position.set(J.x, .02, 0); pecas.contato.rotation.z = J.giro; if (vi) { carG.position.set(J.px, 0, J.pz); carG.rotation.set(0, J.yaw, J.rola * .5); carE.position.copy(carG.position); carE.rotation.copy(carG.rotation); pecas.contato.position.set(J.px, .02, J.pz); pecas.contato.rotation.z = J.yaw }
  const rv = J.v * dt / Q.r; for (const L of [pecas.rodas, pecas.rodasE]) L.forEach((r, i) => { r.rotation.x -= rv + (J.modo === "larga" && i < 2 ? .9 : 0); if (i > 1) r.rotation.y = lim(-J.giro * .9 + J.vx * -.02, -.5, .5) }); { const vt = J.modo === "vitrine", c = pecas.car; for (const p of [c.piloto, c.pilotoE]) { p.visible = !vt; p.rotation.z = -J.rola * .9; p.position.x = J.vx * .003; p.position.y = EU === "mosca" ? .09 : EU === "lipeh" ? .035 : 0 } J.grave = Math.max(0, (J.grave || 0) - dt * 2.5);
    if (c.cones) { const g = J.modo === "vitrine" ? .5 + .5 * Math.sin(tt * 9) : GRAVE.d[EU] ? (GRAVE.d[EU][J.t * GRAVE.f | 0] || 0) / 255 : 0; c.cones.position.z = c.conesE.position.z = -.012 + (g + J.grave) * .055 }
    J.entra = Math.min(1, (J.entra ?? 1) + dt * 2.2); if (vt) { const k = 1 - suave(0, 1, J.entra); carG.position.set((EU === "lipeh" ? 1.05 : .60) + k * 3.2, 0, EU === "lipeh" ? -4.1 : -2.5); carG.rotation.set(0, tt * .42 + 2.5 + k * .9, 0); carE.position.copy(carG.position); carE.rotation.copy(carG.rotation); pecas.contato.position.set(carG.position.x, .02, carG.position.z); pecas.contato.rotation.z = carG.rotation.y; J.x = 0 }
    if (pe) { const on = vt && vidOk; pe.visible = peE.visible = on; if (on) { const u = pe.userData, X = -.80, Z = 2.5; pe.position.set(X - u.dx, u.y, Z); peE.position.copy(pe.position); pe.lookAt(cam.position.x, u.y, cam.position.z); peE.rotation.copy(pe.rotation) } if (!vt && !vid.paused) vid.pause() } }
  // fumaca e faiscas
  for (const f of fumaca) if (f.v > 0) { f.v -= dt * 1.5; f.p.z += J.v * dt * .75; f.p.y += dt * 1.1; const s = f.r * (1 + (1 - f.v) * 3.2) * f.k; f.s.scale.set(s, s, 1); f.s.position.copy(f.p); f.s.material.opacity = Math.max(0, f.v) * .34 * (.25 + .75 * Math.min(1, U.uRua.value)); if (f.v <= 0) f.s.visible = false }
  for (const f of faiscas) if (f.v > 0) { f.v -= dt; f.d.y -= dt * 18; f.p.addScaledVector(f.d, dt); if (f.p.y < .05) { f.p.y = .05; f.d.y *= -.4 } f.s.position.copy(f.p); const s = .10 + f.v * .14; f.s.scale.set(s, s, 1); if (f.v <= 0) f.s.visible = false }
  // camera
  J.treme = Math.max(0, J.treme - dt * 2.6); const tr = calmo ? 0 : J.treme, ret = W < H; let fv = ret ? 70 : 52; if (J.modo === "vitrine") { cam.position.set(Math.sin(tt * .19) * .35, 1.75, ret ? 9.9 : 7.4); cam.lookAt(ret ? 0 : -1.55, ret ? -.86 : .42, -1); fv = ret ? 44 : 40 }
  else { const fim = J.modo === "fim", lar = J.modo === "larga" ? 1 - suave(.2, 2.6, J.t) : 0, turb = J.turbo > 0 ? 1 : 0; J.cz = mix(J.cz ?? 8, (ret ? 8.3 : 7.4) + turb * 1.0 + (fim ? 3 : 0), dt * 3); J.cx = mix(J.cx ?? 0, J.x * .74, Math.min(1, dt * 7)); J.fv = mix(J.fv ?? fv, fv + turb * 9, dt * 4); fv = J.fv;
    cam.position.set(J.cx + (Math.random() - .5) * tr * .35 + lar * 4.5, 3.25 + (fim ? 1.6 : 0) + (Math.random() - .5) * tr * .3 - lar * 1.9, J.cz - lar * 1.5); tmp.set(J.cx * .9 + J.x * .1 + b.x * 340 * .35, .95 + lar * -.2, -7 + lar * 7); cam.lookAt(tmp); cam.rotateZ(calmo ? 0 : -c * .035 - J.vx * .0035) }
  if (J.viela) { const k = suave(0, 2.3, J.tc); if (k > 0) { const r = J.bz, e = ret ? 1 : .86; CV.set(-4.5 * e, 1.75, r + 6.2 * e); cam.position.lerp(CV, k); CQ.copy(cam.quaternion); cam.lookAt(tmp.set(8.5, 1.25 + suave(3, 7, J.tc) * .15, r - .3)); CQ.slerp(cam.quaternion, k); cam.quaternion.copy(CQ); fv = mix(fv, (ret ? 66 : 50) - suave(2, 8, J.tc) * 14, k); if (J.ct > 0) { // chega perto do cartaz
      const q = suave(.1, 2.5, J.ct), d = J.modo === "fim" ? suave(0, 1.1, J.tf) : 0; CV.set(8.1, 1.5 - d * .1, r + (ret ? 1.95 : 1.1) + d * .9); cam.position.lerp(CV, q); CQ.copy(cam.quaternion); cam.lookAt(tmp.set(9.2 - (ret ? 0 : d * 1.3), 1.16 - (ret ? d * 1.25 : 0), r - 3.2)); CQ.slerp(cam.quaternion, q); cam.quaternion.copy(CQ); fv = mix(fv, ret ? 47 : 40, q) } } }
  if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix() }
  // som
  if (som.gm) { const a = AC.currentTime; som.mot[0].frequency.setTargetAtTime(38 + J.v * 2.1 + (J.modo === "larga" ? 45 : 0), a, .08); som.mot[1].frequency.setTargetAtTime(19 + J.v * 1.05, a, .08); som.gm.gain.setTargetAtTime(J.modo === "corre" || J.modo === "larga" ? .11 : J.modo === "viela" && J.farol ? .08 : 0, a, .2); som.sir.frequency.setTargetAtTime(700 + 330 * Math.sin(tt * 4.2), a, .03); som.gs.gain.setTargetAtTime(J.modo === "corre" ? .015 + .075 * per : J.viela ? (J.ct > 0 && J.modo !== "fim" ? .055 : .13 * suave(40, 4, Math.min(Math.abs(S[0].z - J.bz), Math.abs(S[1].z - J.bz)))) : J.modo === "fim" && !J.ganhou ? .06 : 0, a, .25); som.gd.gain.setTargetAtTime(J.der ? .10 : 0, a, .06) }
  // painel
  { const d = (J.modo === "corre" || J.modo === "larga") && !J.sabe && DICAS.find(q => J.t > q[0] && J.t < q[1]); const e = $("dica"); if (d && e.textContent !== d[2]) e.textContent = d[2]; e.classList.toggle("on", !!d) }
  if (J.modo === "corre" || J.modo === "larga") { $("cb").style.strokeDashoffset = 339 * (1 - J.cerco / 100); $("farol").classList.toggle("perto", J.cerco > 70); $("km").textContent = Math.round(J.v * 3.6); $("anel").style.strokeDashoffset = 283 * (1 - J.folego); NOITE.anda((J.t - INI) / (FIM - INI)); { const a = J.espA ? J.espA / Q.esp.dur : J.esp; $("anelE").style.strokeDashoffset = 264 * (1 - a) } $("tb").style.transform = `scaleX(${J.turbo > 0 ? Math.min(1, J.turbo / 2.4) : J.ne / 15})`; document.body.classList.toggle("escuro", !J.farol) }
}
let FORA = false; // a cena seguinte assumiu a tela: para de desenhar
function laco(t) { if (FORA) return;
  requestAnimationFrame(laco); if (TOQUE && t - ant < 10) return;            // tela de 120 Hz: 60 quadros bastam e o celular nao esquenta
  let dt = (t - ant) / 1000; ant = t; if (dt > .5) dt = .016; quadros++;
  // aparelho fraco: baixa a qualidade sozinho, um degrau por vez
  if (quadros > 40 && !document.hidden) { if (J.modo === "vitrine") { RIT.push(dt); if (RIT.length > 90) RIT.shift() } else if (!RITMO) RITMO = CABE && RIT.length > 30 ? RIT.slice().sort((a, b) => a - b)[RIT.length >> 1] : .0167;   // economia de bateria: a tela roda a 30 e nao adianta baixar
    lentos = lentos * .97 + (dt > Math.max(.024, RITMO * 1.45) ? 1 : 0) * .03; if (lentos > .55) { lentos = 0; quadros = 0; if (RELEVO && NV > 0) { RELEVO = 0; chuva.geometry.setDrawRange(0, 1200) } else if (ESP > 2) ESP--; else if (NV < NIV.length - 1) nivel(NV + 1); else if (BRILHO) BRILHO = false; else if (ESP > 1) ESP--; else if (VER > 4) VER-- } }
  dt = Math.min(dt, .05); passoJogo(dt); pinta(dt); desenha() }

mede(); addEventListener("resize", mede);
let RITMO = 0, CABE = true, ANTES = null; const RIT = [];
function nivel(n) { NV = n; const nv = NIV[n]; if (!nv[3]) RELEVO = 0; chuva.geometry.setDrawRange(0, nv[4] * 2); mede() }
/* quanto este aparelho aguenta: desenha a rua cheia varias vezes, escondido, e escolhe o degrau antes da largada */
async function prova() {
  const px = new Uint8Array(4), um = () => { const a = performance.now(); desenha(); R.readRenderTargetPixels(RT.b2, 0, 0, 1, 1, px); return performance.now() - a };
  pinta(.016); S.forEach((s, i) => { s.m.visible = s.e.visible = true; s.m.position.set(i ? 2.4 : -2.4, 0, 3); s.e.position.copy(s.m.position) }); cam.fov = W < H ? 70 : 52; cam.position.set(0, 3.25, 8.3); cam.lookAt(0, .95, -7); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const passos = []; for (;;) { const v = []; for (let i = 0; i < 9; i++) { v.push(um()); if (i % 3 === 2) await new Promise(r => setTimeout(r, 0)) } const ms = v.slice(3).sort((a, b) => a - b)[2]; passos.push([NV, +ms.toFixed(1)]); CABE = ms < 13; if (CABE || NV >= NIV.length - 1) break; nivel(Math.min(NIV.length - 1, NV + (ms > 26 ? 2 : 1))) }
  window.__prova = passos }
$("c").addEventListener("webglcontextlost", e => { e.preventDefault(); document.body.className = "carrega"; $("esp").textContent = "O vídeo do aparelho reiniciou."; $("erro").textContent = "Toque aqui para abrir de novo."; $("erro").onclick = () => location.reload() });
/* aquecimento: cada peca e desenhada uma vez por tras da tela de carregamento, para nada ser preparado no meio da corrida */
async function aquece() {
  const folga = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), px = new Uint8Array(4), g = new T.Group(), ge = new T.Group(); mundo.add(g); espelho.add(ge); g.position.z = ge.position.z = -9;
  const mostra = async (a, b) => { const v = [], c = [], solto = o => o.traverse(m => { c.push([m, m.frustumCulled]); m.frustumCulled = false; if (!m.visible) { v.push(m); m.visible = true } });
    if (a) { g.add(a); solto(a) } if (b) { ge.add(b); solto(b) }
    R.setRenderTarget(RT.cena); try { await Promise.race([R.compileAsync(cena, cam), new Promise(r => setTimeout(r, 5000))]) } catch (e) { }
    desenha(); R.readRenderTargetPixels(RT.b2, 0, 0, 1, 1, px); R.setRenderTarget(null);        // espera a placa terminar de verdade
    c.forEach(([m, k]) => m.frustumCulled = k); v.forEach(m => m.visible = false); if (a) g.remove(a); if (b) ge.remove(b); anda(); await folga() };
  const par = o => { const e = o.clone(true); e.traverse(m => m.renderOrder = -5); return e };
  etapa("Esquentando o motor"); for (const n of TIPOS) await mostra(MOD[n].clone(true), par(MOD[n]));
  for (const id in CAR) { const c = CAR[id]; if (!c.then && c !== pecas.car) await mostra(c.m, c.e); else { anda(); await folga() } }
  { const a = new T.Group(); pecas.comuns.forEach(o => a.add(o.clone(true))); await mostra(a, par(a)) }
  { const a = new T.Group(); ["cone", "cacamba", "cavalete", "tambor"].forEach(k => a.add(pecas.obj[k].clone(true))); const b = par(a); a.add(moedaNE(), pontos([[0, 1, 0, 1, 1, 1, .1]], {})); await mostra(a, b) }
  { const oc = []; mundo.traverse(m => { if (!m.visible && m !== pe) { oc.push(m); m.visible = true } }); const n = cacos.count; cacos.count = 1; await mostra(); cacos.count = n; oc.forEach(m => m.visible = false) }
  { const e = $("poder"); e.classList.add("cheio"); e.offsetWidth; e.classList.remove("cheio") } await mostra(); mundo.remove(g); espelho.remove(ge); poeCarro(pecas.car); limpaEfeitos(); await prova(); if (ANTES) { etapa("Combinando a fuga"); await espera(ANTES(), 9000) } }
const T0 = performance.now(), espera = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
carrega().then(async () => {
  etapa("Buscando os carros"); await Promise.all([...Object.keys(QUEM).filter(k => k !== EU).map(k => pegaCarro(k).catch(() => { delete CAR[k]; anda() })), passo(espera(Promise.resolve(trazMusica(EU)), 20000))]);
  poeMusica(); monta(); await passo(espera(new Promise(r => vid.readyState > 2 ? r() : vid.addEventListener("canplay", r, { once: true })), 6000)); await aquece();
  etapa("Pode acelerar"); $("carga").style.transform = "none"; $("pct").textContent = "100%"; await new Promise(r => setTimeout(r, Math.max(350, 1800 - (performance.now() - T0)))); quadros = 0; lentos = 0; document.body.className = "vitrine"; requestAnimationFrame(t => { ant = t; laco(t) }) }).catch(e => { $("esp").textContent = "Não abriu."; $("erro").textContent = "Toque aqui para tentar de novo. (" + String(e && e.message || e).slice(0, 90) + ")"; $("erro").onclick = () => location.reload(); console.error(e) });

if (location.hostname === "localhost" || location.hostname === "127.0.0.1") Object.assign(window, { __J: J, __co: coisas, __S: S, __mus: mus, __esc: escolhe, __car: CAR, __poder: poder, __U: U, __NUV: NUV, __R: R, __RT: RT, __cE: cenaE, __cam: cam, __nivel: nivel, __des: desenha });

/* ligacao com o app da noite */
function neLembra(id){try{localStorage.setItem("ne-personagem",id)}catch(e){}}
function neFeito(k,id){try{const f=JSON.parse(localStorage.getItem(k)||"[]");if(!f.includes(id))f.push(id);localStorage.setItem(k,JSON.stringify(f))}catch(e){}}
$("sair").onclick = $("noite").onclick = () => location.href = "../index.html?noite=" + EU;
$("quem").addEventListener("click", () => neLembra(EU));
/* a cena e O Recolhe carregam por dentro, ainda atras da tela de carregamento (montar na largada travava o celular); quando a fuga da certo, entram sem trocar de pagina */
let REC = null, armou = false; const EMD = () => { try { return REC && REC.contentWindow.EMENDA } catch (e) { return null } };
const chama = () => { if (REC) return; REC = document.createElement("iframe"); REC.id = "rec"; REC.title = "O Recolhe"; REC.allow = "autoplay; fullscreen"; REC.tabIndex = -1; REC.src = "../recolhe/index.html?emenda=1&a=" + EU + "&v=17"; document.body.append(REC) };
ANTES = () => { chama(); return new Promise(r => { const v = setInterval(() => { if (EMD()) { clearInterval(v); r() } }, 80) }) };
const solta1 = () => { if (armou || J.modo === "fora") return; const e = EMD(); if (e) armou = !!e.arma() }; for (const k of ["click", "touchend", "pointerup", "keydown"]) addEventListener(k, solta1, true);
function emendaFim() { const e = EMD(); if (!e) return false; const s = J.escuro.toFixed(0), b = J.batidas, pl = (n, a, z) => n + " " + (n == 1 ? a : z); $("smP").textContent = [s > 0 && pl(s, "segundo", "segundos") + " no escuro", J.neT && pl(J.neT, "letra", "letras"), b ? pl(b, "batida", "batidas") : "nenhuma batida"].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()) + "."; const abriu = !SEGREDO && (() => { try { const f = JSON.parse(localStorage.getItem("ne-sombras") || "[]"); return ["prince", "lazzaro", "torres"].every(k => f.includes(k)) } catch (e) { return false } })(), mais = abriu ? 3400 : 0; if (abriu) setTimeout(() => { $("some").querySelector("h2").textContent = "Uma SUV encostou"; $("smP").textContent = "É o Lipeh. Agora ele também foge com você."; $("some").classList.add("abre"); toca("fas") }, 2100); document.body.className = "final some";
  const v = setInterval(() => { mus.volume = Math.max(0, mus.volume - .06); if (mus.volume <= .01) { mus.pause(); clearInterval(v) } }, 110);
  setTimeout(() => document.body.classList.add("apaga"), 1900 + mais);
  setTimeout(() => { clearInterval(v); mus.pause(); const m = getComputedStyle($("smA")); try { const r = REC.contentDocument.documentElement.style; r.setProperty("--st", m.paddingTop); r.setProperty("--sb", m.paddingBottom) } catch (x) { } REC.className = "on"; REC.focus(); e.entra(EU) }, 2500 + mais);
  setTimeout(() => { J.modo = "fora"; FORA = true; try { vid.pause(); AC && AC.close(); R.dispose(); R.forceContextLoss() } catch (x) { } try { history.replaceState(null, "", "../recolhe/index.html?a=" + (EU === "torres" ? "prince" : EU)); document.title = "Nova Escola · 06h · O Recolhe" } catch (x) { } }, 3400 + mais); return true }
new MutationObserver(() => { const c = document.body.classList; if (c.contains("vitrine")) setTimeout(chama, 700); if (!c.contains("fim")) return; const ok = !c.contains("perdeu"); if (ok) { neFeito("ne-sombras", EU); if (emendaFim()) return } const s = $("segue"), d = $("denovo"); s.style.display = ok ? "" : "none"; s.href = "../recolhe/index.html?cena=1" + (EU === "torres" ? "" : "&a=" + EU); d.style.display = ok ? "none" : "" }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
