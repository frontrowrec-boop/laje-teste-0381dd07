/* Festa Privada: a cabine. O jogador e o DJ, visto de tras da mesa. */
"use strict";
const $=id=>document.getElementById(id), lim=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, suave=t=>{t=lim(t,0,1);return t*t*(3-2*t)};
const GENTE={torres:"Torres",lazzaro:"Lazzaro",lipeh:"MC Lipeh",mosca:"m0sca"};
let EU=new URLSearchParams(location.search).get("a");if(!GENTE[EU])EU="torres";
NOITE.regua(1);const poePos=()=>NOITE.fundo($("pos"),`mod/abre_${EU}.webp`);poePos();
/* medidas que vieram do Blender */
const SALA={w:1500,h:1560,f:1710,hor:733.2,cam:1.78};
const MESA={w:1560,h:1080,sen:.7313537,d:[[465.6,457.3],[1094.4,457.3]],r:206.4,b:[780,760.8],br:84,borda:152.7,frente:1016,util:1170,tela:[232,112,1096,128],vu:[769.8,790.2],vy:[528.9,8.07]};
const GLOBO=[0,5.2,2.36];

/* ===== tela ===== */
const cv=$("c"),g=cv.getContext("2d");let W=0,H=0,DPR=1,LEVE=2,lentos=0,L={};
function rs(){
  DPR=Math.min(LEVE,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  const m=Math.min(W/MESA.util,H*.46/(MESA.frente-MESA.borda));                     // mesa: largura da tela, no maximo 46% da altura
  const my=H-MESA.frente*m, topo=my+MESA.borda*m, s=Math.max(W*1.04/SALA.w,(topo+26)/SALA.h);
  L={m,mx:W/2-MESA.w*m/2,my,topo,s,sx:W/2-SALA.w*s/2,sy:Math.min(0,topo+26-SALA.h*s),F:SALA.f*s};
  L.hy=L.sy+SALA.hor*s;
  L.disco=MESA.d.map(([x,y])=>({x:L.mx+x*m,y:my+y*m,r:MESA.r*m}));L.bot={x:L.mx+MESA.b[0]*m,y:my+MESA.b[1]*m,r:MESA.br*m};L.curso=L.bot.y-(my+262*m);camada=null;datas=null;
  brilho=null;
}
addEventListener("resize",rs);
const proj=(x,y,z)=>[W/2+L.F*x/y, L.hy+L.F*(SALA.cam-z)/y, L.F/y];

/* ===== arquivos ===== */
const IM={},AU={};let MAPA=null,ctx=null,falta=0,total=0;
const conta=p=>{total++;falta++;return p.then(r=>{falta--;const q=Math.round(100*(1-falta/total));$("go").textContent=falta?`Carregando ${q}%`:"Abrir a casa";$("go").disabled=!!falta;return r})};
const pede=(q,t=3)=>fetch(q).then(r=>{if(!r.ok)throw r.status;return r}).catch(e=>{if(!t)throw e;return new Promise(r=>setTimeout(r,500*(4-t))).then(()=>pede(q,t-1))});
const imagem=n=>conta(new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[n]=i;if(window.createImageBitmap)createImageBitmap(i).then(b=>{IM[n]=b;ok()}).catch(()=>ok());else ok()};let t=0;i.onerror=e=>t++<3?setTimeout(()=>{i.src=`mod/${n}.webp?t=${t}`},500*t):no(e);i.src=`mod/${n}.webp`}));
const som=n=>conta(pede(`mod/${n}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>{AU[n]=b}));
/* cada artista toca a propria parte; o m0sca fica com o beat (enquanto o arquivo nao chega, usa a do Torres) */
const FAIXA={torres:"torres",lazzaro:"lazzaro",lipeh:"lipeh",mosca:"mosca"},ONDA={};
function pegaFaixa(){const n="festa_"+FAIXA[EU];return AU[n]?Promise.resolve():som(n)}
Promise.all(["sala_a","sala_b","mesa_a","mesa_b","braco","vinil","pista_a","pista_b","sala_c","pista_c","pista_d","rosto_"+EU,"mesa_c","sir_0","sir_1","sir_2","sir_3","sir_4","sir_5"].map(imagem).concat(["sobe","impacto","freio","risco"].map(som),[pegaFaixa(),conta(pede("mod/ondas.json").then(r=>r.json()).then(j=>{for(const n in j)if(n!=="fps")ONDA[n]=j[n].map(b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)));ONDA.fps=j.fps}))],conta(pede("mod/mapa.json").then(r=>r.json()).then(j=>{MAPA=j;prepara()}))))
  .catch(e=>{console.error(e);$("go").textContent="Não carregou. Recarregue a página"});

/* ===== quem esta na pista com voce (video com transparencia) ===== */
const vid=$("v"),gc=document.createElement("canvas");gc.width=400;gc.height=876;let gl=gc.getContext("webgl",{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true}),glok=false;
(()=>{ if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,"attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
  // luz da festa: contraluz laranja na borda (pela propria transparencia) e corpo mais quente conforme a casa esquenta
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 u;uniform sampler2D t;uniform float luz,quente;
    float A(vec2 q){return smoothstep(.05,.96,texture2D(t,vec2(clamp(q.x,.004,.996)*.5+.5,q.y)).r);}
    void main(){float a=A(u);vec3 c=min(texture2D(t,vec2(clamp(u.x,.004,.996)*.5,u.y)).rgb,vec3(a));
      float e=1.-A(u+vec2(.013,-.003)),d=1.-A(u+vec2(-.013,-.003)),h=1.-A(u+vec2(0.,-.008));float b=clamp(max(max(e,d)*.85,h),0.,1.)*a;
      vec3 lado=mix(vec3(1.,.16,.62),vec3(.10,.80,1.),smoothstep(.30,.70,u.x)); vec3 k=c*mix(vec3(.58,.55,.66),vec3(1.06,1.,1.04),quente)*luz; k=mix(k,k*(.55+lado*.9),.34); k+=lado*b*(.16+.50*quente)*min(1.,luz+.15);
      gl_FragColor=vec4(min(k,vec3(a)),a);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));
  gl.uLuz=gl.getUniformLocation(p,"luz");gl.uQ=gl.getUniformLocation(p,"quente");glok=true;
})();
let vPronto=false;vid.muted=true;vid.addEventListener("playing",()=>vPronto=true);
function trocaVideo(){vPronto=false;vid.src=`mod/${EU}.mp4`;vid.play().catch(()=>{})}
Object.keys(GENTE).forEach(id=>{const b=document.createElement("button");b.style.backgroundImage=`url(mod/rosto_${id}.webp)`;b.setAttribute("aria-label",GENTE[id]);b.className=id===EU?"on":"";b.setAttribute("aria-pressed",id===EU);b.onclick=()=>{EU=id;poePos();if(!IM["rosto_"+id]){const r=new Image();r.onload=()=>IM["rosto_"+id]=r;r.src=`mod/rosto_${id}.webp`}[...$("quem").children].forEach(x=>{x.className=x===b?"on":"";x.setAttribute("aria-pressed",x===b)});trocaVideo();pegaFaixa().catch(()=>{$("go").textContent="Não carregou. Recarregue a página"})};$("quem").appendChild(b)});
trocaVideo();

/* ===== som ===== */
let N={},t0=0,rodando=false,buf={};
async function ligaSom(){
  if(!ctx){
    try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:"interactive"});
    N.lp=ctx.createBiquadFilter();N.lp.type="lowpass";N.lp.frequency.value=500;N.lp.Q.value=.8;
    N.hp=ctx.createBiquadFilter();N.hp.type="highpass";N.hp.frequency.value=20;N.hp.Q.value=.9;
    N.vol=ctx.createGain();N.an=ctx.createAnalyser();N.an.fftSize=1024;N.an.smoothingTimeConstant=.55;N.dados=new Uint8Array(N.an.frequencyBinCount);
    N.fx=ctx.createGain();N.fx.gain.value=.8;N.sobe=ctx.createGain();N.sobe.gain.value=0;N.sobe.connect(N.fx);N.geral=ctx.createGain();N.comp=ctx.createDynamicsCompressor();N.comp.threshold.value=-8;N.comp.ratio.value=4;N.comp.release.value=.12;
    N.lp.connect(N.hp);N.hp.connect(N.vol);N.vol.connect(N.an);N.an.connect(N.geral);N.fx.connect(N.geral);N.geral.connect(N.comp);N.comp.connect(ctx.destination);
  }
  await ctx.resume();
  const f="festa_"+FAIXA[EU];if(buf.qual!==f){buf.festa=await ctx.decodeAudioData(AU[f].slice(0));buf.qual=f}
  for(const n in AU)if(!n.startsWith("festa_")&&!buf[n])buf[n]=await ctx.decodeAudioData(AU[n].slice(0));
  if(!N.ris){                                    // o disco riscado: a mesma amostra para a frente e para tras, na velocidade do dedo
    const f=buf.risco,r=ctx.createBuffer(1,f.length,f.sampleRate),a=f.getChannelData(0),b=r.getChannelData(0);for(let i=0;i<a.length;i++)b[i]=a[a.length-1-i];
    N.ris=[f,r].map(x=>{const s=ctx.createBufferSource();s.buffer=x;s.loop=true;s.playbackRate.value=.01;const v=ctx.createGain();v.gain.value=0;s.connect(v);v.connect(N.fx);s.start();return {s,v}});
  }
}
const ate=(p,v,tau)=>p.setTargetAtTime(v,ctx.currentTime,tau||.05);
function toca(n,v,quando){const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=buf[n];a.gain.value=v;s.connect(a);a.connect(N.fx);s.start(quando||0);avulsos.push(s);return s}
let avulsos=[],musica=null;
const agora=()=>ctx&&rodando?ctx.currentTime-t0-Math.min(.25,ctx.outputLatency||ctx.baseLatency||.02):0;

/* ===== partida ===== */
let S,gestos=[],BT=60/135,FASE=0;
function prepara(){BT=60/MAPA.bpm;FASE=MAPA.fase}
const ESPECIAL={lazzaro:"Fumaça na sala",lipeh:"Todo mundo pula",torres:"Luz pro alto",mosca:"m0sca na mesa"},CARGA=4;
function novo(){
  S={casa:8,casaS:8,ok:0,feitos:0,flash:0,soco:0,treme:0,pops:[],fim:false,escuro:0,ultDrop:-99,pulaAte:-9,forca:0,seq:0,esp:null,espS:0,baixa:0,puxa:0,janela:0,fuga:0,bot:0};
  gestos=MAPA.gestos.map((x,i)=>({...x,i,e:0,n:x.n||0,feito:0,soma:0,tempo:0}));ang=[0,.8];vel=[3.4,3.4];FAI.length=0;FUM.length=0;PAP.length=0;PES.forEach(p=>{p.on=0;p.c=0;p.dx=0});N.sir&&paraSirene();
}
async function comeca(){
  $("go").disabled=true;vid.play().catch(()=>{});
  try{await ligaSom()}catch(e){console.error(e);$("go").disabled=false;$("go").textContent="O som não abriu. Toque de novo";return}
  $("go").disabled=false;$("go").textContent="Abrir a casa";
  if(musica){try{musica.stop()}catch(e){}}avulsos.forEach(s=>{try{s.stop()}catch(e){}});avulsos=[];
  L.topo||rs();monta();NUV();HAL();try{await document.fonts.load('60px "Permanent Marker"',"CORRE")}catch(e){}PICHO=null;picho();
  novo();$("ini").classList.add("off");$("fim").classList.add("off");
  musica=ctx.createBufferSource();musica.buffer=buf.festa;musica.connect(N.lp);t0=ctx.currentTime+.35;musica.start(t0);rodando=true;
  N.lp.frequency.cancelScheduledValues(0);N.lp.frequency.value=420;N.hp.frequency.value=20;N.vol.gain.cancelScheduledValues(0);N.vol.gain.value=1;
  gestos.forEach(x=>{if(x.g!=="solta")return;const q=ctx.createBufferSource(),pula=Math.max(0,8*BT-(x.t-x.s));q.buffer=buf.sobe;q.connect(N.sobe);q.start(t0+x.s,pula);avulsos.push(q)});N.sobe.gain.value=0;
}
$("go").onclick=$("de").onclick=comeca;
document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else{ctx.resume();vid.play().catch(()=>{})}});

/* ===== maos ===== */
const maos=new Map();let ang=[0,.8],vel=[3.4,3.4],risV=0;
const m_=id=>maos.get(id);
const noDisco=(x,y,i,k)=>{const d=L.disco[i];return Math.hypot((x-d.x)/d.r,(y-d.y)/(d.r*MESA.sen))<k};
function onde(x,y){
  if(y>L.disco[0].y+L.disco[0].r*.62&&Math.abs(x-L.bot.x)<L.bot.r*2.1&&!(noDisco(x,y,0,1.02)||noDisco(x,y,1,1.02)))return "b";
  if(noDisco(x,y,0,1.28))return 0;if(noDisco(x,y,1,1.28))return 1;return y>L.topo?(Math.abs(x-W/2)<L.bot.r*2.1&&y>L.disco[0].y?"b":x<W/2?0:1):null;
}
cv.addEventListener("pointerdown",e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,o=onde(x,y);if(o===null||!rodando)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  maos.set(e.pointerId,{o,x,y,y0:y,ux:x,uy:y,dir:0,and:0,v:0,ut:performance.now()});if(o==="b")pega(m_(e.pointerId));else if(o===0)segura(true);e.preventDefault()});
cv.addEventListener("pointermove",e=>{const m=maos.get(e.pointerId);if(!m)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,n=performance.now(),dt=Math.max(4,n-m.ut)/1000;
  if(m.o==="b")S.puxa=lim((m.y0-y)/L.curso,0,1);
  if(m.o===1){const d=L.disco[1],a0=Math.atan2((m.uy-d.y)/MESA.sen,m.ux-d.x),a1=Math.atan2((y-d.y)/MESA.sen,x-d.x);let da=a1-a0;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;
    const dx=x-m.ux,dy=y-m.uy,lon=Math.hypot(m.ux-d.x,m.uy-d.y)>d.r*.35;const mov=lon&&Math.abs(da)<1?da*d.r:(Math.abs(dx)>Math.abs(dy)?dx:-dy);
    ang[1]+=mov/d.r;m.v=mov/dt;const s=Math.sign(mov);if(s){if(s===m.dir)m.and+=Math.abs(mov);else{m.dir=s;m.and=Math.abs(mov);m.conta=false}if(!m.conta&&m.and>W*.022){m.conta=true;riscou()}}}
  m.ux=x;m.uy=y;m.ut=n});
const solta=e=>{const m=maos.get(e.pointerId);if(!m)return;maos.delete(e.pointerId);if(m.o===0)segura(false);if(m.o==="b")larga()};
cv.addEventListener("pointerup",solta);cv.addEventListener("pointercancel",solta);
cv.addEventListener("contextmenu",e=>e.preventDefault());
const mao=o=>{for(const m of maos.values())if(m.o===o)return m;return null};
/* teclado, para testar no computador: A segura, J e K riscam, espaco solta */
let tecA=false,tecV=0,tecB=false;
addEventListener("keydown",e=>{if(!rodando||e.repeat)return;const k=e.key.toLowerCase();if(k==="a"){tecA=true;segura(true)}if(k==="j"||k==="k"){const s=k==="j"?-1:1;tecV=s*W*2.4;riscou()}if(k===" "){tecB=true;pega();e.preventDefault()}});
addEventListener("keyup",e=>{if(e.key.toLowerCase()==="a"&&tecA){tecA=false;segura(false)}if(e.key===" "&&tecB){tecB=false;larga()}});

/* ===== regras ===== */
const acha=(tipo,f)=>gestos.find(x=>x.g===tipo&&x.e<2&&f(x));
function pop(txt,o,bom){S.pops.push({txt,o,bom,t:performance.now()})}
function ganha(v,x){
  const prot=S.esp;S.feitos++;
  if(v>0){S.ok++;x.e=2;S.casa=lim(S.casa+v*(prot?1.35:1),0,100);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}if(!S.esp){S.seq++;if(S.seq>=CARGA&&agora()<MAPA.escuro[0]-3)especial()}}
  else{x.e=3;if(!prot){S.casa=lim(S.casa+v,0,100);S.seq=0}if(rodando&&!S.fim)toca("freio",prot?.12:.28)}
}
function especial(){S.esp={t:agora(),ate:agora()+16*BT};S.seq=0;pop(ESPECIAL[EU],3,1);S.soco=Math.max(S.soco,.5);S.flash=Math.max(S.flash,.35);if(EU==="lipeh")S.pulaAte=S.esp.ate}
function segura(baixo){
  if(LIVRE){ate(N.hp.frequency,baixo?460:20,baixo?.12:.015);if(!baixo){S.soco=Math.max(S.soco,.35);S.flash=Math.max(S.flash,.3);faisca(L.disco[0],12)}return}
  if(!rodando||S.fim)return;const t=agora();
  if(baixo){const x=acha("segura",q=>q.e===0&&Math.abs(t-q.t)<.30);if(x){x.e=1;x.p=Math.abs(t-x.t);ate(N.hp.frequency,420,.35)}return}
  const x=acha("segura",q=>q.e===1);if(!x)return;ate(N.hp.frequency,20,.02);
  const d=t-x.f;if(d<-.34){pop("Soltou cedo",0);ganha(-5,x)}else{const p=x.p<.12&&Math.abs(d)<.16;pop(p?"Na batida":"Boa",0,1);ganha(p?6:4.5,x);faisca(L.disco[0],p?26:14)}
}
function riscou(){
  if(LIVRE){faisca(L.disco[1],5);return}
  if(!rodando)return;const t=agora();const x=!S.fim&&acha("risca",q=>t>q.t-.22&&t<q.f+.12);if(!x)return;
  x.e=1;x.feito++;faisca(L.disco[1],5);if(x.feito>=x.n){pop("Rasgou",1,1);ganha(6,x);faisca(L.disco[1],26)}
}
/* o drop: segura o botao, puxa para cima junto com a luz e solta na hora */
const subida=()=>gestos.find(x=>x.g==="solta"&&x.e<2);
function pega(m){
  if(LIVRE){S.bot=1;S.puxa=0;if(m)m.y0=m.y;return}
  if(!rodando)return;S.bot=1;const t=agora(),x=subida();if(!x||S.fim)return;
  if(t>x.s-.6&&t<x.t-.28){x.e=1;if(!x.peg)S.puxa=0;x.peg=1;if(m)m.y0=m.y+S.puxa*L.curso}
  else if(Math.abs(t-x.t)<=.28&&x.e===0){x.e=1;solto(x,t,.12)}          // so tocou na hora: vale, mas e fraco
}
function larga(){if(LIVRE)return soltaLivre();const x=subida(),t=agora();if(!x||x.e!==1)return;if(t<x.t-.28){x.e=0;pop("Segura",2)}else solto(x,t)}
function solto(x,t,q){
  const d=Math.abs(t-x.t);if(q===undefined)q=lim(.68*(x.soma/Math.max(.2,x.t-x.s-.35))+.32*(1-d/.30),0,1);x.q=q;
  pop(q>.80?"Drop perfeito":q>.45?"Drop":"Meio drop",2,1);ganha(5+9*q,x);S.forca=.35+.65*q;
  S.ultDrop=t;S.pulaAte=Math.max(S.pulaAte,t+(4+8*q)*BT);S.flash=.4+.6*q;S.soco=S.forca;S.treme=S.forca;toca("impacto",.35+.45*q);papel(q);
  N.lp.frequency.cancelScheduledValues(0);ate(N.lp.frequency,20000,.01);N.hp.frequency.cancelScheduledValues(0);ate(N.hp.frequency,20,.008);ate(N.sobe.gain,0,.02);
  [.14,.5,.86].forEach(k=>{for(let i=0;i<10+34*q;i++)FAI.push({x:W*k,y:L.topo+4,vx:(Math.random()-.5)*W*.5,vy:-H*(.14+Math.random()*.55*S.forca),v:1})});
}
function faisca(o,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,c=Math.cos(a),s=Math.sin(a);FAI.push({x:o.x+c*o.r,y:o.y+s*o.r*MESA.sen,vx:c*W*.35*Math.random(),vy:s*W*.2*Math.random()-H*.16*Math.random(),v:.8})}}
const alvoSubida=(x,t)=>lim((t-x.s)/(x.t-x.s-.12),0,1);
function regras(t,dt){
  if(LIVRE)return livre(t,dt);
  for(const x of gestos){if(x.e>1)continue;
    if(x.g==="segura"){if(x.e===0&&t>x.t+.30){pop("Passou",0);ganha(-5,x)}else if(x.e===1&&t>x.f+.30){ate(N.hp.frequency,20,.02);pop("Boa",0,1);ganha(4,x)}}
    if(x.g==="risca"&&t>x.f+.12){if(x.feito>=Math.ceil(x.n*.6)){pop("Boa",1,1);ganha(4,x)}else{pop("Passou",1);ganha(-5,x)}}
    if(x.g==="risca"&&S.esp&&EU==="mosca"&&t>x.t+.1&&x.e<2){const k=Math.floor((t-x.t)/(x.f-x.t)*(x.n+.6));if(k>x.feito){tecV=(k%2?1:-1)*W*2.2;riscou()}}
    if(x.g==="solta"){
      if(x.e===1){if(tecB)S.puxa=lim((t-x.s)/(x.t-x.s),0,1);if(t>x.s+.35&&t<x.t)x.soma+=dt*(1-Math.min(1,Math.abs(S.puxa-alvoSubida(x,t))/.42));if(t>x.t+.28)solto(x,x.t+.28)}
      else if(t>x.t+.28){pop("Passou",2);ganha(-7,x);S.semDrop=t}}}
  // o filtro da mesa acompanha a casa: festa fria soa abafada, festa quente soa aberta
  if(S.esp&&t>S.esp.ate)S.esp=null;const antes=t<MAPA.drops[0]-.05,esc=t>MAPA.escuro[0]&&t<MAPA.escuro[1]-.02,falhou=S.semDrop&&t-S.semDrop<4*BT;
  let fc=antes?420+500*suave(t/7):falhou?600:esc?mix(5200,700,suave((t-MAPA.escuro[0])/3)):1500+18000*Math.pow(S.casaS/100,.8);
  const up=subida(),sob=up&&up.e===1&&t<up.t+.3;if(sob){ate(N.hp.frequency,20+900*S.puxa*S.puxa,.05);fc=Math.max(fc,9000)}ate(N.sobe.gain,sob?S.puxa*.62:0,.05);
  if(t-S.ultDrop<16*BT&&!esc)fc=20000;ate(N.lp.frequency,S.esp?20000:fc,falhou?.05:.12);
  if(t>=MAPA.fuga){if(!S.fuga)foge()}else ate(N.vol.gain,(mao(1)||Math.abs(tecV)>30)&&acha("risca",q=>t>q.t-.3&&t<q.f+.1)?.62:1,.04);
  if(!S.fim&&t>MAPA.fim){S.fim=true;acaba()}
}
/* a luz da janela vira sirene, o disco freia e a casa corre */
function foge(){
  S.fuga=1;S.esp=null;S.casaFim=pessoas();const n=ctx.currentTime;
  try{musica.playbackRate.setValueAtTime(1,n);musica.playbackRate.linearRampToValueAtTime(.05,n+.75);N.vol.gain.cancelScheduledValues(0);N.vol.gain.setTargetAtTime(0,n+.45,.10);musica.stop(n+1.3)}catch(e){}
  PES.forEach(p=>{p.dir=p.x<0?-1:1;if(Math.random()<.22)p.dir*=-1;p.esp=Math.random()*.55;p.vx=2.6+Math.random()*1.8});
  const o=ctx.createOscillator(),l=ctx.createOscillator(),lg=ctx.createGain(),f=ctx.createBiquadFilter(),v=ctx.createGain();o.type="triangle";o.frequency.value=880;l.frequency.value=.42;lg.gain.value=330;l.connect(lg);lg.connect(o.frequency);f.type="lowpass";f.frequency.value=1100;f.frequency.linearRampToValueAtTime(3200,n+3);v.gain.value=0;v.gain.setTargetAtTime(.20,n+.35,.55);o.connect(f);f.connect(v);v.connect(N.geral);o.start();l.start();N.sir={o,l,v};
}
function paraSirene(){const s=N.sir;if(!s)return;N.sir=null;const n=ctx.currentTime;s.v.gain.cancelScheduledValues(0);s.v.gain.setTargetAtTime(0,n,.25);s.o.stop(n+1.5);s.l.stop(n+1.5)}
function acaba(){
  const c=S.casa;$("fn").textContent=c>=85?"S":c>=60?"A":c>=35?"B":"C";NOITE.anda(1);$("ft").textContent=c>=85?"Casa cheia":c>=60?"Festa boa":c>=35?"Deu pra dançar":"Vazou cedo";
  $("fq").textContent=GENTE[EU];
  $("fa").textContent=S.casaFim;$("fb").textContent=`${S.ok}/${gestos.length}`;$("fim").classList.remove("off");setTimeout(paraSirene,1400);
}
const pessoas=()=>Math.round(6+S.casaS*1.14);

/* ===== gente ===== */
const PES=[];(()=>{let semente=9;const R=()=>{semente=(semente*16807)%2147483647;return semente/2147483647};
  [[6.9,7],[6.35,8],[5.8,8],[5.3,8],[4.85,7],[4.4,7],[4.0,6]].forEach(([y,n],f)=>{const l=y*.40;for(let i=0;i<n;i++){const x=-l+2*l*(i+.5+(R()-.5)*.5)/n;if(f>3&&Math.abs(x-.72)<.38+.10*(f-4))continue;if(f===0&&Math.abs(x)>1.35)continue;PES.push({x,y:y+(R()-.5)*.22,p:0,h:.99+R()*.09,at:(R()-.5)*.16,mei:R()>.5?1:0,vira:R()>.5,q:R(),on:0,c:0,ord:0})}});
  const o=PES.map((_,i)=>i).sort((a,b)=>(Math.abs(PES[a].x)*.8+Math.abs(PES[a].y-5.6)*.5+R()*1.8)-(Math.abs(PES[b].x)*.8+Math.abs(PES[b].y-5.6)*.5+R()*1.8));o.forEach((k,i)=>PES[k].ord=i/PES.length);
  // por ordem de chegada, cada um recebe o visual que esta mais longe de outro igual
  const uso=Array(12).fill(0),posto=[];o.forEach(k=>{const a=PES[k];let m=-1,mp=0;for(let p=0;p<12;p++){let d=3;for(const b of posto)if(b.p===p)d=Math.min(d,Math.hypot((a.x-b.x)*1.25,(a.y-b.y)*.62));const v=d-uso[p]*.10+R()*.16;if(v>m){m=v;mp=p}}a.p=mp;uso[mp]++;posto.push(a)});
  PES.sort((a,b)=>b.y-a.y)})();
const MAO=[[-.398,2.178],[-.34,2.055],[-.367,2.219],[-.159,2.062],[-.268,2.151],[-.326,2.048],[-.285,2.103],[-.251,1.844],[.268,1.925],[-.377,2.035],[-.401,1.864],[-.405,1.823]];
let G=g;                                          // onde a galera e desenhada (tela ou camada escurecida)
function pessoa(p,t,quente,pulo,dt){
  const c=suave(p.c);if(c<.01)return null;const lado=p.x<0?-1:1;
  if(S.fuga){const u=t-MAPA.fuga-.25-p.esp;if(u>0)p.dx+=p.dir*p.vx*dt*Math.min(1,u*3);const [px,py,k]=proj(p.x+p.dx,p.y,0),foi=t-MAPA.fuga-.25-p.esp>0,h=(foi?2.563:1.830)*k*p.h,w=h*(foi?200/380:.5);if(px<-w||px>W+w)return null;
    const im=u>0?IM.pista_d:IM.pista_c,cw=u>0?130:166,ch=u>0?247:332,fr=u>0?Math.floor(((u*2.6*p.vx/3.2+p.at)%1+1)%1*8):0;if(!im)return null;
    G.save();G.translate(px,py+h*.038);if(u>0?p.dir>0:p.vira)G.scale(-1,1);G.drawImage(im,fr*cw,(u>0?p.p%8:p.p)*ch,cw,ch,-w/2,-h,w,h);G.restore();return null}
  const x=p.x+lado*(1-c)*.9,[px,py,k]=proj(x,p.y,0),junto=S.esp&&EU==="lipeh",luzes=S.esp&&EU==="torres"&&S.espS>.3,b=(t-FASE)/BT+(junto||t-S.ultDrop<2*BT?0:p.at);
  // de 8 em 8 tempos a galera se reveza: uns pulam, outros dancam
  const vez=.26+.50*((p.q+Math.floor((b+p.q*4)/8)*.382)%1);
  let im,cw=166,ch=332,al=1.830,la=.915,fr,co=0,li=p.p,gira=0,sobe=0;const n=Math.round(S.baixa*6);
  if(n>0){im=IM.pista_c;fr=n;sobe=S.baixa>.8?Math.sin(t*38+p.at*90)*k*.005:0}
  else{const auge=luzes||pulo||quente>vez;
    if(auge){im=IM.pista_b;cw=186;ch=413;al=2.274;la=1.024;fr=luzes?5:Math.floor(((b%1)+1)%1*10);if(li>5){li-=6;co=10*cw}if(luzes)gira=Math.sin(b*Math.PI/2)*.07}
    else{im=IM.pista_a;fr=Math.floor((((b+p.mei)/2)%1+1)%1*16)}
    if(junto)sobe=-Math.max(0,Math.sin((b%1)*Math.PI))*k*.10}
  if(!im)return null;const h=al*k*p.h,w=la*k*p.h,s=p.vira?-1:1;
  // sombra no chao
  if(!S.escuro||S.escuro<.5){G.globalAlpha=.5*c;G.fillStyle="#04010a";G.beginPath();G.ellipse(px,py,w*.30,w*.075,0,0,7);G.fill()}
  G.globalAlpha=Math.min(1,c*1.4);G.save();G.translate(px,py+.0546*k*p.h+sobe);if(gira)G.rotate(gira);if(p.vira)G.scale(-1,1);G.drawImage(im,co+fr*cw,li*ch,cw,ch,-w/2,-h,w,h);G.restore();G.globalAlpha=1;
  const m=MAO[p.p],y=m[1]*k*p.h*(1-S.baixa*.42);return [px+s*m[0]*k*p.h+gira*y,py-y+sobe,k];
}

/* ===== luz da festa ===== */
const RAIOS=[];(()=>{let q=77;const R=()=>{q=(q*16807)%2147483647;return q/2147483647};for(let i=0;i<130;i++)RAIOS.push([i*2.39996+R()*.5,Math.asin(lim(-.86+1.35*R(),-.95,.55)),R()])})();
function globo(t,f,duas){                              // cada espelhinho do globo vira um ponto de luz na parede certa
  if(f<.02)return;g.save();g.globalCompositeOperation="lighter";
  for(const [a0,e,b] of RAIOS){const a=a0+t*(duas?1.5:.32),dx=Math.cos(a)*Math.cos(e),dy=Math.sin(a)*Math.cos(e),dz=Math.sin(e);let k=1e9;
    if(dx)k=Math.min(k,((dx>0?2.74:-2.74)-GLOBO[0])/dx);if(dy>0)k=Math.min(k,(8.5-GLOBO[1])/dy);else if(dy<0)k=Math.min(k,(1.6-GLOBO[1])/dy);k=Math.min(k,((dz>0?2.93:.01)-GLOBO[2])/dz);
    const y=GLOBO[1]+dy*k;if(y<3.4)continue;const [px,py,q]=proj(GLOBO[0]+dx*k,y,GLOBO[2]+dz*k);if(px<-9||px>W+9)continue;const r=(.030+.020*b)*q;
    g.fillStyle=duas?`rgba(${b>.5?"255,60,40":"80,135,255"},${f*(.25+.5*b)*(b>.5?luzCor[0]:luzCor[1])})`:`rgba(${b>.8?"255,240,255":b>.52?"255,70,175":b>.26?"150,95,255":"60,215,240"},${f*(.24+.44*b)})`;g.beginPath();g.ellipse(px,py,r,r*(dz<0&&Math.abs(GLOBO[2]+dz*k)<.05?.35:.9),0,0,7);g.fill()}
  g.restore()}
function fachos(t,f,p){
  if(f<.03)return;const b=(t-FASE)/BT;g.save();g.globalCompositeOperation="lighter";
  [[-1.5,4.2],[-.5,4.8],[.5,4.8],[1.5,4.2]].forEach(([x,y],i)=>{const [px,py]=proj(x,y,2.9),an=Math.sin(b*Math.PI/4+i*1.5)*.42-x*.12,C=H*.62,l=W*.15;g.save();g.translate(px,py);g.rotate(an);const q=g.createLinearGradient(0,0,0,C);const K=["255,50,160","170,80,255","90,110,255","40,215,235"][i];q.addColorStop(0,`rgba(${K},${f*(.40+p*.26)})`);q.addColorStop(.5,`rgba(${K},${f*(.14+p*.10)})`);q.addColorStop(1,`rgba(${K},0)`);g.fillStyle=q;[1,.62,.3].forEach(k=>{g.globalAlpha=.5;g.beginPath();g.moveTo(-3,0);g.lineTo(3,0);g.lineTo(l*k,C);g.lineTo(-l*k,C);g.fill()});g.restore()});g.restore()}
const FAI=[];
function faiscas(dt){g.save();g.globalCompositeOperation="lighter";g.lineCap="round";for(let i=FAI.length-1;i>=0;i--){const p=FAI[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=H*.75*dt;p.v-=dt*1.15;if(p.v<=0){FAI.splice(i,1);continue}g.strokeStyle=`rgba(255,${Math.round(150+p.v*90)},${Math.round(190+p.v*60)},${Math.min(1,p.v*1.2)})`;g.lineWidth=1+p.v*1.5;g.beginPath();g.moveTo(p.x-p.vx*dt*1.6,p.y-p.vy*dt*1.6);g.lineTo(p.x,p.y);g.stroke()}g.restore()}

/* ===== a data: a luz de fora bate no globo e o reflexo escreve 30 (globo) 01 ===== */
let datas=null,halo=null;
const HAL=()=>{if(halo)return halo;halo=document.createElement("canvas");halo.width=halo.height=96;const x=halo.getContext("2d"),q=x.createRadialGradient(48,48,1,48,48,48);q.addColorStop(0,"rgba(255,250,242,1)");q.addColorStop(.18,"rgba(255,240,222,.9)");q.addColorStop(.32,"rgba(255,150,80,.40)");q.addColorStop(1,"rgba(255,90,20,0)");x.fillStyle=q;x.fillRect(0,0,96,96);return halo};
function monta(){
  if(datas)return datas;const [gx,gy,gk]=proj(...GLOBO),R=.235*gk,meia=W/2-R-W*.055,fs=W*.405,c=document.createElement("canvas");c.width=Math.ceil(W);c.height=Math.ceil(fs*1.3);const x=c.getContext("2d",{willReadFrequently:true});
  x.fillStyle="#fff";x.textBaseline="middle";x.font=`${fs}px Anton, sans-serif`;const l=Math.max(x.measureText("30").width,x.measureText("01").width),e=Math.min(1,meia/l);x.font=`${fs*e}px Anton, sans-serif`;const cy=c.height/2;
  x.textAlign="right";x.fillText("30",gx-R-W*.018,cy);x.textAlign="left";x.fillText("01",gx+R+W*.018,cy);
  const d=x.getImageData(0,0,c.width,c.height).data,p=Math.max(4.4,W*.0148),T=[];let q=5;const Z=()=>{q=(q*16807)%2147483647;return q/2147483647};let y0=1e9,y1=0;
  for(let y=p/2;y<c.height;y+=p)for(let X=p/2;X<c.width;X+=p){if(d[(Math.floor(y)*c.width+Math.floor(X))*4+3]<130)continue;const Y=gy+y-cy;y0=Math.min(y0,Y);y1=Math.max(y1,Y);const a=Z()*6.283,r=W*(.25+Z()*.55);T.push({x:X,y:Y,sx:gx+Math.cos(a)*r,sy:gy+Math.sin(a)*r*.75,g:(Z()-.5)*.5,d:Z(),b:Z(),f:Z()*6.283})}
  // brilho por baixo das pastilhas
  const b=document.createElement("canvas");b.width=c.width+80;b.height=c.height+80;const z=b.getContext("2d");z.shadowColor="rgba(255,96,24,1)";z.shadowBlur=26;z.shadowOffsetX=b.width*2;z.drawImage(c,40-b.width*2,40);z.shadowBlur=10;z.shadowColor="rgba(255,140,60,.8)";z.drawImage(c,40-b.width*2,40);
  return datas={T,p,gx,gy,R,b,by:gy-cy-40,y1};
}
function data(t,pul){
  const v=t-MAPA.drops[3];if(v<0)return;const D=monta(),sai=S.fuga?suave((t-MAPA.fuga)/.9):0,pronto=suave((v-1.05)/.7)*(1-sai);
  g.save();g.globalCompositeOperation="lighter";
  // raios saindo do globo
  const rf=(1-sai)*(.35+.65*Math.max(0,1-v/2.2));for(let i=0;i<26;i++){const q=D.T[(i*37)%D.T.length],u=suave((v-q.d*.55-.30)/.7),x=mix(q.sx,q.x,u),y=mix(q.sy,q.y,u),r=g.createLinearGradient(D.gx,D.gy,x,y);r.addColorStop(0,`rgba(255,226,196,${.26*rf})`);r.addColorStop(1,"rgba(255,170,110,0)");g.strokeStyle=r;g.lineWidth=2.2;g.beginPath();g.moveTo(D.gx,D.gy);g.lineTo(x,y);g.stroke()}
  if(pronto>0){g.globalAlpha=pronto*(.62+.25*pul);g.drawImage(D.b,-40,D.by);g.globalAlpha=1}
  const onda=(t*.55)%1.8-.4;
  for(const q of D.T){const a=suave(v/.32),u=suave((v-q.d*.55-.30)/.7);let x=mix(D.gx,q.sx,a),y=mix(D.gy,q.sy,a),al=.45+.55*u;x=mix(x,q.x,u);y=mix(y,q.y,u);
    if(sai){x+=(q.sx-q.x)*sai*1.2;y+=(q.sy-q.y)*sai*1.2+sai*sai*H*.12;al*=1-sai}
    const br=.62+.38*Math.sin(t*3.1+q.f)*(.4+.6*q.b)+Math.max(0,1-Math.abs(q.x/W-onda)*7)*.6+pul*.15,z=D.p*(.80+.10*q.b);
    g.globalAlpha=Math.min(1,al*Math.max(.35,br));g.fillStyle=q.b>.82?"#ffffff":q.b>.35?"#ffe9d0":"#ffc79a";
    if(u<1||sai){g.save();g.translate(x,y);g.rotate(q.g+(1-u)*q.f+sai*q.f);g.fillRect(-z/2,-z/2,z,z);g.restore()}else g.fillRect(x-z/2,y-z/2,z,z)}
  // clarao no globo
  g.globalAlpha=(1-sai)*(.55+.45*Math.max(0,1-v)+.2*pul);const z=D.R*(4.4+1.2*pul);g.drawImage(HAL(),D.gx-z/2,D.gy-z/2,z,z);g.restore();
  const r=suave((v-1.9)/.6)*(1-sai);if(r>0){g.save();g.globalAlpha=r;g.textAlign="center";g.fillStyle="#fff3e4";g.font=`${Math.round(W*.060)}px Anton, sans-serif`;if("letterSpacing" in g)g.letterSpacing=`${W*.012}px`;g.lineWidth=6;g.lineJoin="round";g.strokeStyle="rgba(5,3,2,.8)";const y=D.y1+W*.085;g.strokeText("NOVA ESCOLA",W/2+W*.006,y);g.fillText("NOVA ESCOLA",W/2+W*.006,y);g.restore()}
}

/* ===== a luz que entra pela janela ===== */
function janela(t,f){                               // farol branco entrando
  if(f<.01)return;const im=IM.sala_c,rgb="255,236,212";
  g.save();g.globalCompositeOperation="lighter";g.globalAlpha=Math.min(1,f);g.drawImage(im,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s);if(f>1){g.globalAlpha=Math.min(1,f-1);g.drawImage(im,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s)}g.globalAlpha=1;
  const s=Math.sin(t*.7)*W*.05,[a,y0]=proj(-.75,8.6,2.3),[b,y1]=proj(1.45,8.6,1),fx=(a+b)/2+s,fy=mix(y0,y1,.40);
  for(let i=0;i<3;i++){const x0=mix(a,b,i/3+.012),x1=mix(a,b,(i+1)/3-.012),K=5.2,X=x=>fx+(x-fx)*K,Y=y=>fy+(y-fy)*K,q=g.createRadialGradient(fx,fy,W*.04,fx,fy,W*1.05);q.addColorStop(0,`rgba(${rgb},${.30*Math.min(1.2,f)})`);q.addColorStop(.35,`rgba(${rgb},${.10*Math.min(1.2,f)})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(X(x1),Y(y0));g.lineTo(X(x1),Y(y1));g.lineTo(X(x0),Y(y1));g.lineTo(x0,y1);g.closePath();g.fill()}
  clarao(fx,fy,W*.24,rgb,f);g.restore();
}
function clarao(x,y,r,rgb,f){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},${.95*Math.min(1,f)})`);q.addColorStop(.18,`rgba(${rgb},${.42*Math.min(1,f)})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
/* giroflex: cada cor gira devagar (menos de tres clarões por segundo) e o feixe passa pelas seis posições */
const GIRO=[{c:"rgb(255,26,14)",rgb:"255,46,26",v:1.05,f:0,l:-1},{c:"rgb(24,78,255)",rgb:"64,120,255",v:1.05,f:.5,l:1}],luzCor=[0,0];let tela2=null;
function policia(t,f){
  if(f<.01||!IM.sir_5){luzCor[0]=luzCor[1]=0;return}
  if(!tela2){tela2=document.createElement("canvas");tela2.width=750;tela2.height=780;tela2.c=tela2.getContext("2d")}
  const x=tela2.c,[a,y0]=proj(-.75,8.6,2.3),[b,y1]=proj(1.45,8.6,1);
  GIRO.forEach((q,n)=>{const u=((t*q.v+q.f)%1+1)%1,pos=q.l>0?mix(-1.2,6.2,u):mix(6.2,-1.2,u),F=f*(.25+.75*Math.pow(Math.sin(u*Math.PI),1.4));luzCor[n]=F;
    x.globalCompositeOperation="source-over";x.globalAlpha=1;x.fillStyle="#000";x.fillRect(0,0,750,780);x.globalCompositeOperation="lighter";
    for(let i=0;i<6;i++){const w=Math.max(0,1-Math.abs(pos-i)/1.15);if(w>.01){x.globalAlpha=Math.min(1,w*F*1.15);x.drawImage(IM["sir_"+i],0,0,750,780)}}
    x.globalAlpha=1;x.globalCompositeOperation="multiply";x.fillStyle=q.c;x.fillRect(0,0,750,780);
    g.save();g.globalCompositeOperation="lighter";g.drawImage(tela2,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s);g.drawImage(tela2,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s);
    // o giroflex passando atras do vidro, com o risco horizontal de lente
    const fx=mix(a,b,.16+.68*(n?1-u:u)),fy=mix(y0,y1,.66);g.beginPath();g.rect(-40,-40,W+80,L.topo+120);g.clip();clarao(fx,fy,W*(.16+.16*F),q.rgb,F);clarao(fx,fy,W*.05,"255,255,255",F*.9);const r=g.createLinearGradient(fx-W*.5,0,fx+W*.5,0);r.addColorStop(0,`rgba(${q.rgb},0)`);r.addColorStop(.5,`rgba(${q.rgb},${.55*F})`);r.addColorStop(1,`rgba(${q.rgb},0)`);g.fillStyle=r;g.fillRect(fx-W*.5,fy-1.2,W,2.4);g.restore()});
}

/* ===== especiais ===== */
const FUM=[];let nuvem=null;
function NUV(){if(nuvem)return nuvem;nuvem=document.createElement("canvas");nuvem.width=nuvem.height=256;const x=nuvem.getContext("2d");let q=3;const Z=()=>{q=(q*16807)%2147483647;return q/2147483647};for(let i=0;i<120;i++){const a=Z()*6.283,r=Math.sqrt(Z())*92,X=128+Math.cos(a)*r,Y=128+Math.sin(a)*r,R=7+Z()*Z()*44,c=x.createRadialGradient(X,Y,R*.2,X,Y,R),v=Math.round(150+Z()*105),k=.20*(1-r/130);c.addColorStop(0,`rgba(${v},${Math.round(v*.80)},${Math.round(v*.64)},${k})`);c.addColorStop(1,`rgba(${v},${Math.round(v*.74)},${Math.round(v*.56)},0)`);x.fillStyle=c;x.fillRect(X-R,Y-R,2*R,2*R)}return nuvem}
function fumaca(t,dt){
  if(S.esp&&EU==="lazzaro"&&t<S.esp.ate-2.2&&FUM.length<40&&Math.random()<dt*11){const [x,y,k]=proj(.70,3.55,1.56);FUM.push({x:x-W*.03,y,vx:-W*(.12+Math.random()*.52),vy:-H*(.006+Math.random()*.035)+Math.random()*H*.07,z:k*.10,cz:W*(.13+Math.random()*.12),g:Math.random()*6.28,vg:(Math.random()-.5)*.5,v:0,d:3.6+Math.random()*2})}
  for(let i=FUM.length-1;i>=0;i--){const p=FUM[i];p.v+=dt/p.d;if(p.v>=1){FUM.splice(i,1);continue}p.vx*=Math.exp(-dt*.55);p.vy*=Math.exp(-dt*.5);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.cz*dt*(1.3-p.v);p.g+=p.vg*dt;const a=Math.min(1,p.v*7)*Math.pow(1-p.v,.8)*(.50-.24*Math.min(1,p.v*2.2));g.save();g.globalAlpha=a;g.translate(p.x,p.y);g.rotate(p.g);g.drawImage(NUV(),-p.z,-p.z,2*p.z,2*p.z);g.restore()}
}
function luzAlta(t,mst){if(S.espS<.02||EU!=="torres")return;const h=HAL();g.save();g.globalCompositeOperation="lighter";mst.forEach(([x,y,k],i)=>{const l=suave(S.espS*2.4-((i*.382)%1)*1.2),z=k*.42;if(l<=0)return;g.globalAlpha=.95*l;g.drawImage(h,x-z/2,y-z/2,z,z)});g.restore()}
function ondas(t){if(!S.esp||EU!=="lipeh")return;g.save();g.globalCompositeOperation="lighter";const b=(t-FASE)/BT%1,[x,y]=proj(.70,3.7,0);g.strokeStyle=`rgba(255,90,190,${(1-b)*.6})`;g.lineWidth=10*(1-b)+1;g.beginPath();g.ellipse(x,y-H*.02,W*(.12+b*1.1),W*(.12+b*1.1)*.24,0,0,7);g.stroke();g.restore()}
const TOPO=()=>(NOITE.el?NOITE.el.offsetTop:18)+34;
function selo(t){                                  // canto da tela: quem esta com voce e quanto falta para o especial
  const r=W*.056,x=W-20-r-5,y=TOPO()+r+5,im=IM["rosto_"+EU],on=S.esp?lim((S.esp.ate-t)/(16*BT),0,1):0;g.save();
  g.fillStyle="rgba(8,3,14,.8)";g.beginPath();g.arc(x,y,r+7,0,7);g.fill();if(im){g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.globalAlpha=on?1:.55+.11*S.seq;g.drawImage(im,x-r,y-r*.86,2*r,2*r);g.restore()}
  g.lineWidth=4.5;if(on){g.strokeStyle="#fbf6ee";g.beginPath();g.arc(x,y,r+4,-1.5708,-1.5708+6.2832*on);g.stroke()}else for(let i=0;i<CARGA;i++){const a=-1.5708+i*6.2832/CARGA+.10;g.strokeStyle=i<S.seq?"#fbf6ee":"rgba(251,246,238,.26)";g.beginPath();g.arc(x,y,r+4,a,a+6.2832/CARGA-.20);g.stroke()}g.restore()}

/* ===== mesa ===== */
let brilho=null;
function reflexo(){                                // brilho parado do vinil: dois leques de luz
  if(brilho)return brilho;const n=Math.ceil(L.disco[0].r*2*DPR),c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d");x.translate(n/2,n/2);x.beginPath();x.arc(0,0,n*.485,0,7);x.arc(0,0,n*.185,0,7,true);x.clip();
  for(const [a,l,f] of [[-2.0,.50,.30],[1.14,.50,.17]])for(let k=0;k<26;k++){const u=(k/25-.5)*2;x.fillStyle=`rgba(${a<0?"255,150,215":"120,215,255"},${f*Math.pow(1-Math.abs(u),2)*.55})`;x.beginPath();x.moveTo(0,0);x.arc(0,0,n*.5,a+u*l-.03,a+u*l+.03);x.fill()}
  return brilho=c}
let tela3=null,masc=null;
function mascara(){if(masc)return masc;masc=document.createElement("canvas");masc.width=780;masc.height=540;const x=masc.getContext("2d");x.drawImage(IM.mesa_c,0,0,780,540);x.globalCompositeOperation="destination-out";MESA.d.forEach(([X,Y])=>{x.beginPath();x.ellipse(X/2,Y/2,MESA.r/2,MESA.r/2*MESA.sen,0,0,7);x.fill()});return masc}
function contraluz(mw,mh){                         // a mesma luz da janela batendo de tras na mesa
  if(!tela3){tela3=document.createElement("canvas");tela3.width=780;tela3.height=540;tela3.c=tela3.getContext("2d")}const x=tela3.c,m=luzCor[0]+luzCor[1];
  x.globalCompositeOperation="source-over";x.globalAlpha=1;x.clearRect(0,0,780,540);x.drawImage(IM.mesa_c,0,0,780,540);x.globalCompositeOperation="destination-out";MESA.d.forEach(([X,Y])=>{x.beginPath();x.ellipse(X/2,Y/2,MESA.r/2,MESA.r/2*MESA.sen,0,0,7);x.fill()});x.globalCompositeOperation="source-atop";
  if(m>.02){const q=x.createLinearGradient(0,0,780,0),k=(v)=>Math.round(255*Math.min(1,v));q.addColorStop(0,`rgb(${k(luzCor[0]*1.2)},${k(luzCor[0]*.10)},${k(luzCor[0]*.05+luzCor[1]*.25)})`);q.addColorStop(1,`rgb(${k(luzCor[1]*.12+luzCor[0]*.22)},${k(luzCor[1]*.36)},${k(luzCor[1]*1.2)})`);x.fillStyle=q}else{const v=Math.round(255*Math.min(1,S.janela*.75));x.fillStyle=`rgb(${v},${Math.round(v*.93)},${Math.round(v*.84)})`}
  x.globalCompositeOperation="multiply";x.fillRect(0,0,780,540);x.globalCompositeOperation="destination-in";x.drawImage(mascara(),0,0,780,540);g.save();g.globalCompositeOperation="lighter";g.beginPath();g.rect(-10,L.my+MESA.tela[1]*L.m-6,W+20,H);g.clip();g.drawImage(tela3,L.mx,L.my,mw,mh);if(m>.02)g.drawImage(tela3,L.mx,L.my,mw,mh);
  // reflexo correndo no vinil
  if(m>.02)[0,1].forEach(i=>{const d=L.disco[i],c=GIRO[i].rgb,f=luzCor[i];g.save();elip(d,1);g.clip();const q=g.createRadialGradient(d.x,d.y-d.r*.9,0,d.x,d.y-d.r*.9,d.r*1.5);q.addColorStop(0,`rgba(${c},${.50*f})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(d.x-d.r,d.y-d.r,2*d.r,2*d.r);g.restore()});g.restore()}
/* tela de forma de onda: a musica de verdade correndo, com os proximos gestos marcados */
const COR={segura:"#fbf6ee",risca:"#d9b8ff",solta:"#ff4300"};
function monitor(t,jogo,fu,so){
  const [x0,y0,w0,h0]=MESA.tela,x=L.mx+x0*L.m,y=L.my+y0*L.m,w=w0*L.m,h=h0*L.m,o=ONDA[FAIXA[EU]],cx=x+w*.30,pps=w*.70/(7*BT),cy=y+h*.60,A=h*.34;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle="#07030c";g.fillRect(x,y,w,h);
  if(fu>=0){g.fillStyle=`rgba(255,60,20,${.25*Math.max(0,1-fu)})`;g.fillRect(x,cy-1,w,2);g.restore();return}
  const T=LIVRE?VOLTA0+(t-VOLTA0)%VOLTAF:jogo?t:(t*.6)%40+8;
  if(o){const f=ONDA.fps,i0=Math.floor((T-(cx-x)/pps)*f),i1=Math.ceil((T+(x+w-cx)/pps)*f),lw=Math.max(1,pps/f*.72);
    for(let i=i0;i<=i1;i++){if(i<0||i>=o[0].length)continue;const X=cx+(i/f-T)*pps,a=o[0][i]/255,b=o[1][i]/255,p=X<cx;g.fillStyle=p?"rgba(251,246,238,.42)":"rgba(200,180,225,.26)";g.fillRect(X,cy-a*A,lw,a*A*2);g.fillStyle=p?"#fbf6ee":"rgba(226,212,244,.66)";g.fillRect(X,cy-b*A*.62,lw,b*A*1.24)}}
  for(let k=Math.ceil((T-FASE)/BT-3);k<(T-FASE)/BT+8;k++){const X=cx+(FASE+k*BT-T)*pps;g.fillStyle=k%4===0?"rgba(255,236,216,.42)":"rgba(255,236,216,.13)";g.fillRect(X,y+h*.24,1,h)}
  if(jogo&&!S.fim)for(const q of gestos){if(q.e>1)continue;const a=q.g==="solta"?q.s:q.t,b=q.f,X=cx+(a-T)*pps,Z=cx+(b-T)*pps;if(Z<x||X>x+w)continue;const c=COR[q.g],l=Math.max(3,Z-X);
    g.fillStyle=c;g.globalAlpha=.24;g.fillRect(X,y+h*.24,l,h);g.globalAlpha=1;if(q.g==="solta"){g.beginPath();g.moveTo(X,y+h*.24);g.lineTo(Z,y);g.lineTo(Z,y+h*.24);g.fill();g.fillRect(Z-1.5,y,3,h)}else g.fillRect(X,y+h*.04,l,h*.17);
    const n=q.g==="segura"?"Segura":q.g==="risca"?"Risca":"Puxa";g.font=`700 ${Math.round(h*.30)}px "Barlow", sans-serif`;g.textAlign="left";g.textBaseline="middle";const tw=g.measureText(n).width;if(l>tw+6&&q.g!=="solta"){g.fillStyle="#160803";g.font=`700 ${Math.round(h*.20)}px "Barlow", sans-serif`;g.fillText(n,Math.max(x+4,X+4),y+h*.135)}}
  g.fillStyle="#ff4300";g.fillRect(cx-1.5,y,3,h);const v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,"rgba(255,255,255,.10)");v.addColorStop(.4,"rgba(255,255,255,0)");g.fillStyle=v;g.fillRect(x,y,w,h);g.restore();
  // medidores do mixer
  const nv=[grave*.75+.18*(jogo?1:.4),.30*(jogo?1:.4)+batida*.45];for(let c=0;c<2;c++)for(let k=0;k<10;k++){const X=L.mx+MESA.vu[c]*L.m,Y=L.my+(MESA.vy[0]-k*MESA.vy[1])*L.m,on=k/10<nv[c];g.fillStyle=on?(k>7?"#fbf6ee":k>5?"#ff8ad0":"#b98cff"):"rgba(200,150,255,.10)";g.fillRect(X-5*L.m,Y-2.6*L.m,10*L.m,5.2*L.m)}
}
function vinil(i,luz){const d=L.disco[i],r=d.r;g.save();g.translate(d.x,d.y);g.scale(1,MESA.sen);g.save();g.rotate(ang[i]);g.drawImage(IM.vinil,-r,-r,2*r,2*r);g.restore();g.globalCompositeOperation="lighter";g.globalAlpha=.45+.55*luz;g.drawImage(reflexo(),-r,-r,2*r,2*r);g.restore()}
const elip=(o,k,a0=0,a1=6.2832)=>{g.beginPath();g.ellipse(o.x,o.y,o.r*k,o.r*k*MESA.sen,0,a0,a1)};
function letra(txt,x,y,tam,cor,al=1,titulo=false){g.save();g.globalAlpha=al;g.textAlign="center";g.font=titulo?`${Math.round(tam)}px Anton, sans-serif`:`700 ${Math.round(tam*.92)}px "Barlow", sans-serif`;g.lineJoin="round";g.lineWidth=tam*.10;g.strokeStyle="rgba(6,2,12,.55)";g.shadowColor="rgba(4,0,10,.95)";g.shadowBlur=tam*.34*DPR;g.strokeText(txt,x,y);g.shadowColor="transparent";g.fillStyle=cor;g.fillText(txt,x,y);g.restore()}
const NOMES={segura:"Segura",risca:"Risca",solta:"Segura e puxa"},AJUDA={segura:"Dedo parado até o anel fechar, aí solta",risca:"Vai e volta com o dedo, sem parar",solta:"Segure o botão e suba o dedo junto com a luz"};
function alavanca(x,t,p){                          // trilho que sobe do botao ate a pista
  const falta=x.s-t,o=L.bot;if(falta>3.5*BT||x.e>1)return null;const y0=o.y-o.r*.2,y1=o.y-L.curso,al=suave(1-falta/(3*BT)),novo=MAPA.gestos.slice(0,x.i).filter(q=>q.g==="solta").length<2;
  if(falta>0){const u=1-falta/(3.5*BT),k=mix(3.6,1.22,u);g.lineWidth=2;g.strokeStyle=`rgba(255,236,216,${.55*al})`;elip(o,1.22);g.stroke();g.lineWidth=9;g.strokeStyle=`rgba(255,67,0,${.22*al})`;elip(o,k);g.stroke();g.lineWidth=3.5;g.strokeStyle=`rgba(255,${Math.round(mix(110,190,u))},${Math.round(mix(40,120,u))},${al})`;elip(o,k);g.stroke()}
  const lw=W*.085,a=alvoSubida(x,t),ya=mix(y0,y1,a),n=x.e===1?S.puxa:0,yn=mix(y0,y1,n),perto=1-Math.min(1,Math.abs(n-a)/.42),fim=x.t-t<.42;
  g.save();g.globalAlpha=al;g.fillStyle="rgba(10,5,3,.78)";g.fillRect(o.x-lw/2,y1-6,lw,y0-y1+6);
  for(let i=0;i<=8;i++){const y=mix(y0,y1,i/8);g.fillStyle="rgba(255,236,216,.22)";g.fillRect(o.x-lw/2,y,lw*.22,1.5);g.fillRect(o.x+lw*.28,y,lw*.22,1.5)}
  if(x.e===1){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,"#a82a00");q.addColorStop(1,"#ff7a35");g.fillStyle=q;g.fillRect(o.x-lw*.30,yn,lw*.60,y0-yn);g.save();g.globalCompositeOperation="lighter";g.globalAlpha=al*(.15+.45*perto);g.drawImage(HAL(),o.x-lw*1.6,yn-lw*1.6,lw*3.2,lw*3.2);g.restore();g.fillStyle="#fff3e4";g.fillRect(o.x-lw*.44,yn-4,lw*.88,8)}
  // a luz a seguir
  if(falta<=0){g.strokeStyle=perto>.6&&x.e===1?"#fff3e4":"#ffb27e";g.lineWidth=4;g.lineCap="round";g.lineJoin="round";[-1,1].forEach(e=>{g.beginPath();g.moveTo(o.x+e*lw*.95,ya-lw*.20);g.lineTo(o.x+e*lw*.66,ya);g.lineTo(o.x+e*lw*.95,ya+lw*.20);g.stroke()})}
  g.restore();
  const tam=W*.066;if(fim)letra("Solta",o.x,L.topo-W*.05,tam*1.75,"#ff6a2a");else letra(falta>0?NOMES.solta:x.e===1?"Puxa":"Segura e puxa",o.x,y0+o.r*MESA.sen*1.05+W*.076,tam*(1+.05*p),"#fff3e4",al);
  return novo&&!fim?AJUDA.solta:null;
}
function alvos(t,p){
  let ajuda=null;
  for(const x of gestos){if(x.g==="solta"){const h=alavanca(x,t,p);if(h&&!ajuda)ajuda=h;continue}const chega=3.5*BT,o=x.g==="segura"?L.disco[0]:x.g==="risca"?L.disco[1]:L.bot,falta=x.t-t;if(falta>chega||t>x.f+.05||x.e>1)continue;
    const base=1.10,yl=o.y+o.r*MESA.sen*.55,tam=W*.064;
    if(!ajuda&&MAPA.gestos.slice(0,x.i).filter(q=>q.g===x.g).length<2)ajuda=AJUDA[x.g];
    if(falta>0){                                   // o anel fecha na batida
      const u=1-falta/chega,k=mix(1.95,base,Math.min(1,u)),al=suave(u*3);
      g.lineWidth=2;g.strokeStyle=`rgba(255,236,216,${.55*al})`;elip(o,base);g.stroke();
      g.lineWidth=9;g.strokeStyle=`rgba(255,67,0,${.22*al})`;elip(o,k);g.stroke();g.lineWidth=3.5;g.strokeStyle=`rgba(255,${Math.round(mix(110,190,u))},${Math.round(mix(40,120,u))},${al})`;elip(o,k);g.stroke();
      letra(NOMES[x.g],o.x,yl,tam*(1+.05*p),"#fff3e4",al);
    }else if(x.g==="segura"){
      const u=lim((t-x.t)/(x.f-x.t),0,1),q=x.f-t<.42;g.lineCap="round";g.lineWidth=9;g.strokeStyle="rgba(20,8,4,.75)";elip(o,base);g.stroke();
      if(x.e===1){g.lineWidth=16;g.strokeStyle="rgba(255,67,0,.25)";elip(o,base,-1.5708,-1.5708+6.2832*u);g.stroke();g.lineWidth=7;g.strokeStyle=q?"#fff3e4":"#ff5a14";elip(o,base,-1.5708,-1.5708+6.2832*u);g.stroke()}g.lineCap="butt";
      letra(q?"Solta":"Segura",o.x,yl,tam*(q?1.15:1),"#fbf6ee");
    }else if(x.g==="risca"){
      const G=.07;for(let i=0;i<x.n;i++){const a=-1.5708+6.2832*i/x.n+G,b=-1.5708+6.2832*(i+1)/x.n-G;g.lineWidth=8;g.strokeStyle=i<x.feito?"#ff5a14":"rgba(255,236,216,.30)";elip(o,base,a,b);g.stroke()}
      const s=Math.sin((t-x.t)/BT*Math.PI),ax=o.x+s*o.r*.55;letra("Risca",o.x,yl,tam*(1+.07*Math.abs(s)),"#fff3e4");
      g.save();g.lineCap="round";g.lineJoin="round";g.lineWidth=5;g.strokeStyle="rgba(255,243,228,.92)";[-1,1].forEach(e=>{const X=o.x+e*o.r*.60+(s*e>0?e*o.r*.10:0);g.globalAlpha=s*e>0?1:.4;g.beginPath();g.moveTo(X-e*o.r*.10,o.y-o.r*.13);g.lineTo(X+e*o.r*.04,o.y);g.lineTo(X-e*o.r*.10,o.y+o.r*.13);g.stroke()});g.restore();
    }}
  if(ajuda){g.save();g.font=`600 ${Math.max(15,Math.round(W*.041))}px "Barlow", sans-serif`;const w=g.measureText(ajuda).width+28,h=Math.max(30,W*.083),y=L.topo-h*.95;g.fillStyle="rgba(8,3,14,.86)";g.fillRect(W/2-w/2,y-h/2,w,h);g.fillStyle="#fff3e4";g.textAlign="center";g.textBaseline="middle";g.fillText(ajuda,W/2,y+1);g.restore()}
}

/* ===== CORRE: pichado de spray, letra por letra ===== */
let PICHO=null;
function picho(){
  if(PICHO&&PICHO.w===W)return PICHO;const T="CORRE",fs=W*.285,al=fs*1.9,L=[];let q=11;const Z=()=>{q=(q*16807)%2147483647;return q/2147483647};
  g.save();g.font=`${fs}px "Permanent Marker", cursive`;const lg=[...T].map(c=>g.measureText(c).width*.93),tot=lg.reduce((a,b)=>a+b,0),e=Math.min(1,W*.90/tot);g.restore();let x=(W-tot*e)/2;
  [...T].forEach((ch,k)=>{const w=lg[k]*e,cw=w+fs*.9,c=document.createElement("canvas");c.width=Math.ceil(cw*DPR);c.height=Math.ceil(al*DPR);const z=c.getContext("2d");z.scale(DPR,DPR);z.translate(cw/2,al*.52);z.rotate((Z()-.5)*.16);z.font=`${fs*e}px "Permanent Marker", cursive`;z.textAlign="center";z.lineJoin="round";const dy=(Z()-.5)*fs*.10;
    // nevoa do spray, sombra laranja e o traco
    z.save();z.shadowColor="rgba(255,250,240,.55)";z.shadowBlur=fs*.10*DPR;z.fillStyle="rgba(255,250,240,.35)";z.fillText(ch,0,dy);z.restore();
    z.fillStyle="#ff4300";z.fillText(ch,fs*.035,dy+fs*.035);z.strokeStyle="#fffaf0";z.lineWidth=fs*.030;z.strokeText(ch,0,dy);z.fillStyle="#fffaf0";z.fillText(ch,0,dy);
    // respingos em volta e tinta escorrendo de dentro da letra
    for(let i=0;i<46;i++){const a=Z()*6.283,r=fs*(.22+Z()*.42);z.globalAlpha=.25+Z()*.6;z.beginPath();z.arc(Math.cos(a)*r*.8,-fs*.26+Math.sin(a)*r,fs*(.003+Z()*Z()*.013),0,7);z.fill()}z.globalAlpha=1;
    const px=z.getImageData(0,0,c.width,c.height).data,cheio=(X,Y)=>px[(Math.floor(Y*DPR)*c.width+Math.floor(X*DPR))*4+3]>235;z.setTransform(DPR,0,0,DPR,0,0);const gotas=[];
    for(let i=0;i<9&&gotas.length<3;i++){const X=cw*(.30+.40*Z());let Y=al*.80;while(Y>al*.2&&!cheio(X,Y))Y-=2;if(Y>al*.25)gotas.push([X,Y-3,fs*(.10+Z()*.34),fs*(.011+Z()*.010)])}
    L.push({c,x:x+w/2-cw/2,cw,gotas,at:k*.085});x+=w});
  return PICHO={w:W,L,al,fs}}
function corre(u,tx){const P=picho(),y=L.topo*.36-P.al*.5;
  for(const l of P.L){const a=(u-l.at)/.10;if(a<=0)continue;const k=1+.35*Math.max(0,1-a),dx=tx*1.5;g.save();g.globalAlpha=Math.min(1,a);g.translate(l.x+l.cw/2+dx,y+P.al/2);g.scale(k,k);g.drawImage(l.c,-l.cw/2,-P.al/2,l.cw,P.al);
    for(const [X,Y,h,w] of l.gotas){const v=suave((u-l.at-.12)/1.5)*h;if(v<1)continue;const X0=X-l.cw/2,Y0=Y-P.al/2;g.fillStyle="#fffaf0";g.beginPath();g.moveTo(X0-w,Y0);g.lineTo(X0+w,Y0);g.lineTo(X0+w*.55,Y0+v);g.arc(X0,Y0+v,w*.75,0,Math.PI);g.lineTo(X0-w,Y0);g.fill()}g.restore()}}

/* ===== quadro ===== */
let tms=0,grave=0,gm=0,batida=0;
function loop(ts){
  requestAnimationFrame(loop);if(!W||cv.clientWidth!==W||cv.clientHeight!==H)rs();
  const dt=Math.min(.05,(ts-tms)/1000||.016);tms=ts;const jogo=rodando&&ctx,t=jogo?agora():ts/1000%9999;
  // grave da musica de verdade comanda o pulso
  if(jogo){N.an.getByteFrequencyData(N.dados);let s=0;for(let i=1;i<4;i++)s+=N.dados[i];s/=765;gm+=(s-gm)*dt*1.5;const alvo=lim((s-gm*.86)*3.2,0,1);grave=alvo>grave?alvo:Math.max(alvo,grave-dt*3.6)}
  else grave=Math.max(0,1-((ts/1000/BT)%1)*2.2)*.5;
  const fr=((t-FASE)/BT%1+1)%1;batida=Math.max(0,1-fr*2.6);
  if(!S&&MAPA)novo();if(!S||!IM.sala_b||!IM.mesa_b||!IM.vinil||!IM.pista_b){g.setTransform(1,0,0,1,0,0);g.fillStyle="#050302";g.fillRect(0,0,cv.width,cv.height);return}
  if(jogo){regras(t,dt);NOITE.anda(t/MAPA.fim)}S.espS+=((S.esp?1:0)-S.espS)*Math.min(1,dt*(S.esp?5:2.2));{const q=S.fim||!jogo?null:subida(),v=LIVRE?(mao("b")||tecB?S.puxa:0):q&&q.e===1&&t<q.t+.3?S.puxa:0;S.baixa+=(v-S.baixa)*Math.min(1,dt*(v<S.baixa?26:9))}
  S.casaS+=(S.casa-S.casaS)*Math.min(1,dt*2.4);S.flash=Math.max(0,S.flash-dt*2.6);S.soco=Math.max(0,S.soco-dt*1.7);S.treme=Math.max(0,S.treme-dt*2.2);S.bot=Math.max(0,(S.bot||0)-dt*5);
  // discos: param na mao, voltam a girar
  const m0=mao(0)||tecA,m1=mao(1);vel[0]+=((m0||S.fuga?0:3.5)-vel[0])*Math.min(1,dt*(m0?30:5));tecV*=Math.exp(-dt*9);vel[1]+=((m1||S.fuga||Math.abs(tecV)>30?0:3.5)-vel[1])*Math.min(1,dt*(m1?30:5));ang[0]+=vel[0]*dt;ang[1]+=vel[1]*dt+tecV/L.disco[1].r*dt;
  if(m1&&performance.now()-m1.ut>45)m1.v*=Math.exp(-dt*22);const rv=m1?m1.v:tecV;risV+=(rv-risV)*Math.min(1,dt*30);
  if(N.ris&&ctx){const v=risV/W,a=Math.min(1,Math.abs(v)*.9),k=lim(Math.abs(v)*.85,.05,2.6);N.ris.forEach((r,i)=>{const on=(i===0)===(v>=0);r.s.playbackRate.setTargetAtTime(k,ctx.currentTime,.012);r.v.gain.setTargetAtTime(on&&a>.06?a*.62:0,ctx.currentTime,.010)})}
  cena(t,dt,jogo);
  if(jogo&&!document.hidden){lentos=dt>.026?lentos+1:Math.max(0,lentos-1);if(lentos>45&&LEVE>1){LEVE=LEVE>1.5?1.5:1;lentos=0;rs()}}
}
let camada=null;
function cena(t,dt,jogo){
  const quente=S.casaS/100,D3=MAPA.drops[3],up=jogo&&!S.fim?subida():null,ult=up&&up.t===D3,fim=jogo&&t>=D3,fu=S.fuga?t-MAPA.fuga:-1;
  // quanto a sala apaga e quanto entra pela janela
  const antesF=jogo&&!fim?suave((t-MAPA.escuro[0])/1.6):0,aE=fu>=0?.96:fim?mix(.62,.40,suave((t-D3-3)/4)):Math.max(antesF*.90,S.baixa*.62,S.espS*(EU==="torres"?.55:0)),aJ=fu>=0?0:fim?Math.max(.42,1.5-(t-D3)*.7)+grave*.10:antesF*(.22+.35*suave((t-MAPA.escuro[1]+8*BT)/3))+(ult?S.puxa*.75*antesF:0);
  S.escuro+=(aE-S.escuro)*Math.min(1,dt*(aE<S.escuro?12:fu>=0?16:6));S.janela+=(aJ-S.janela)*Math.min(1,dt*8);
  const junto=S.esp&&EU==="lipeh",pulo=jogo&&(t<S.pulaAte||(fim&&quente>.2&&t<D3+10*BT)),luz=lim((jogo&&t<MAPA.drops[0]?.10:.16)+quente*.72+grave*.16+S.flash*.5,0,1),z=1.012+grave*.010*(.4+quente)+S.soco*.070-S.baixa*.018+(junto?Math.max(0,Math.sin((t-FASE)/BT%1*Math.PI))*.018:0),tr=S.treme+S.baixa*S.baixa*.22,tx=(Math.random()-.5)*tr*9,ty=(Math.random()-.5)*tr*9;
  g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle="#050302";g.fillRect(0,0,W,H);
  /* sala */
  g.save();g.beginPath();g.rect(0,0,W,L.topo+30);g.clip();g.translate(W/2+tx+Math.sin(t*.31)*W*.006,L.hy+ty);g.scale(z,z);g.translate(-W/2,-L.hy);
  g.drawImage(IM.sala_a,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s);g.globalAlpha=luz;g.drawImage(IM.sala_b,L.sx,L.sy,SALA.w*L.s,SALA.h*L.s);g.globalAlpha=1;
  if(S.escuro>.01){g.fillStyle=`rgba(4,3,5,${S.escuro})`;g.fillRect(-40,-40,W+80,L.topo+130)}
  const aviso=fim?(fu>=0?suave(fu/.35)*1.0+.0:suave((t-MAPA.fuga+2*BT*2)/(4*BT))*.38):0;       // a sirene comeca a aparecer dois tempos antes
  if(IM.sala_c)janela(t,S.janela*(1-aviso*.9));policia(t,aviso);
  globo(t,(.10+quente*.75)*(1-S.escuro)*(jogo&&t>MAPA.drops[0]?1:.35)+(fim&&fu<0?.30:0));if(aviso>.02)globo(t,1.2,true);
  fachos(t,(.05+quente*.62)*(1-S.escuro)*(junto?1.3:1),grave);
  // calor no ar
  const c=g.createRadialGradient(W/2,L.hy*1.1,W*.1,W/2,L.hy*1.1,W*.95);c.addColorStop(0,`rgba(190,60,255,${(.015+quente*.10+grave*.06*quente)*(1-S.escuro)})`);c.addColorStop(1,"rgba(120,20,200,0)");g.globalCompositeOperation="lighter";g.fillStyle=c;g.fillRect(-40,-40,W+80,L.topo+110);g.globalCompositeOperation="source-over";
  /* galera: no escuro ela vira silhueta contra a luz da janela */
  const n=Math.max(.07,quente*1.02),mst=[],lay=S.escuro>.02;let fila=-1;
  {if(!camada){camada=document.createElement("canvas");camada.width=Math.ceil(W*DPR);camada.height=Math.ceil((L.topo+40)*DPR);camada.c=camada.getContext("2d")}G=camada.c;G.setTransform(1,0,0,1,0,0);G.globalCompositeOperation="source-over";G.clearRect(0,0,camada.width,camada.height);G.setTransform(DPR,0,0,DPR,0,0)}
  for(const p of PES){p.on=p.ord<n?1:0;if(!S.fuga)p.c=lim(p.c+(p.on?dt*1.1:-dt*.8),0,1);
    {const f=Math.floor((7.2-p.y)/.80);if(f!==fila){if(fila>=0)banho(t,quente,.20);fila=f}}
    const q=pessoa(p,t,quente,pulo,dt);if(q)mst.push(q)}
  banho(t,quente,.05);
  {G.globalCompositeOperation="source-atop";G.setTransform(1,0,0,1,0,0);G.fillStyle=`rgba(5,3,4,${Math.min(.94,S.escuro*(fim&&fu<0?.80:.97))})`;G.fillRect(0,0,camada.width,camada.height);if(aviso>.02){const q=G.createLinearGradient(0,0,camada.width,0);q.addColorStop(0,`rgba(255,40,24,${.15*luzCor[0]})`);q.addColorStop(.5,"rgba(20,6,16,0)");q.addColorStop(1,`rgba(50,100,255,${.15*luzCor[1]})`);G.fillStyle=q;G.fillRect(0,0,camada.width,camada.height)}g.drawImage(camada,0,0,W,L.topo+40);G=g}
  luzAlta(t,mst);
  fachos(t,(.05+quente*.62)*(1-S.escuro)*(junto?1.3:1)*.13,grave);
  if(jogo&&EU!=="mosca")ondas(t);
  if(jogo)data(t,grave);
  heroi(t,quente,fu);
  if(jogo)fumaca(t,dt);
  caipapel(t,dt);
  g.restore();
  /* sombra da sala atras da mesa */
  const s=g.createLinearGradient(0,L.topo-W*.22,0,L.topo+6);s.addColorStop(0,"rgba(5,2,10,0)");s.addColorStop(1,"rgba(5,2,10,.72)");g.fillStyle=s;g.fillRect(0,L.topo-W*.22,W,W*.22+6);
  /* mesa */
  g.save();g.translate(tx*.5,ty*.5+grave*1.2);const mw=MESA.w*L.m,mh=MESA.h*L.m;g.drawImage(IM.mesa_a,L.mx,L.my,mw,mh);const lm=lim(luz*(1-S.escuro*.85)+S.flash*.3,0,1);g.globalAlpha=lm;g.drawImage(IM.mesa_b,L.mx,L.my,mw,mh);g.globalAlpha=1;monitor(t,jogo,fu);
  botoes(t,lm*(1-S.escuro));vinil(0,lm);vinil(1,lm);g.drawImage(IM.braco,L.mx,L.my,mw,mh);
  // botao do drop: acende quando a hora chega
  const pd=jogo&&gestos.find(x=>x.g==="solta"&&x.e<2),car=pd?suave(1-(pd.s-t)/(4*BT)):0,b=L.bot,pis=car*(.55+.45*batida);
  g.save();g.globalCompositeOperation="lighter";const q=g.createRadialGradient(b.x,b.y,1,b.x,b.y,b.r*2.6);q.addColorStop(0,`rgba(255,120,50,${pis*.75+S.bot*.4})`);q.addColorStop(.38,`rgba(255,67,0,${pis*.42})`);q.addColorStop(1,"rgba(255,67,0,0)");g.fillStyle=q;g.beginPath();g.ellipse(b.x,b.y,b.r*2.6,b.r*2.6*MESA.sen,0,0,7);g.fill();if(S.bot>0){g.fillStyle=`rgba(255,235,215,${S.bot*.6})`;elip(b,1);g.fill()}g.restore();
  // luz da mao no disco
  [[m=>mao(0)||tecA,0],[m=>mao(1),1]].forEach(([f,i])=>{if(f()){const d=L.disco[i],r=g.createRadialGradient(d.x,d.y,d.r*.2,d.x,d.y,d.r*1.1);r.addColorStop(0,"rgba(255,150,80,.30)");r.addColorStop(1,"rgba(255,67,0,.05)");g.save();g.globalCompositeOperation="lighter";g.fillStyle=r;elip(d,1);g.fill();g.restore()}});
  if(S.escuro>.01){const y=L.my-W*.12,a=S.escuro*(fu>=0?.86:.34),f=g.createLinearGradient(0,y,0,L.topo);f.addColorStop(0,"rgba(4,3,5,0)");f.addColorStop(1,`rgba(4,3,5,${a})`);g.fillStyle=f;g.fillRect(-10,y,W+20,H)}
  if(IM.mesa_c&&(S.janela>.02||luzCor[0]+luzCor[1]>.02))contraluz(mw,mh);
  if(fu<0)monitor(t,jogo,fu,true);
  if(S.esp&&EU==="mosca"){g.save();g.globalCompositeOperation="lighter";const k=Math.floor((t-FASE)/BT*2)%8;[[-1,0],[-1,1],[1,0],[1,1]].forEach(([e,l],i)=>{if((k+i*3)%4)return;const x=b.x+e*b.r*1.72,y=b.y+(l?.55:-.10)*b.r;g.drawImage(HAL(),x-b.r*.9,y-b.r*.9,b.r*1.8,b.r*1.8)});g.restore()}
  if(jogo&&!S.fim&&fu<0)alvos(t,batida);g.restore();
  faiscas(dt);
  if(S.flash>0){g.fillStyle=`rgba(255,222,250,${S.flash*S.flash*.55})`;g.fillRect(0,0,W,H)}
  /* textos */
  if(fu>.62&&!S.fim)corre(fu-.62,tx);
  const now=performance.now();for(let i=S.pops.length-1;i>=0;i--){const p=S.pops[i],a=(now-p.t)/(p.o===3?1600:900);if(a>1){S.pops.splice(i,1);continue}const o=p.o===3?{x:W/2,y:L.topo-W*.36}:p.o===2?{x:W/2,y:L.topo-W*.16}:{x:L.disco[p.o].x,y:L.disco[p.o].y+W*.02},k=p.o===3?.105:p.o===2?.125:.072;letra(p.txt,lim(o.x,W*.2,W*.8),o.y-a*W*.07,W*k*(1+.25*Math.max(0,1-a*7)),p.bom?"#fbf6ee":"#b3a6c0",1-Math.max(0,a-.55)/.45,p.o>1)}
  if(LIVRE)trilho();else if(jogo&&!S.fim&&t<MAPA.drops[3]){selo(t);const n=String(pessoas()),y=TOPO();g.save();g.textAlign="left";g.textBaseline="top";g.shadowColor="rgba(4,0,10,.8)";g.shadowBlur=10*DPR;g.fillStyle="#fbf6ee";g.font="46px Anton, sans-serif";g.fillText(n,20,y);g.font='600 14px "Barlow", sans-serif';g.fillText("na casa, de 120",20,y+54);g.restore()}
}
function banho(t,q,f){                             // a luz da festa passeia pela galera: rosa, roxo e azul
  const b=(t-FASE)/BT*Math.PI/8,a=.5+.22*Math.sin(b),e=f*(1.15-.35*q-grave*.25*q);G.save();G.setTransform(DPR,0,0,DPR,0,0);G.globalCompositeOperation="source-atop";const n=G.createLinearGradient(0,0,W,0);
  n.addColorStop(0,`rgba(120,8,72,${e})`);n.addColorStop(a,`rgba(44,10,104,${e})`);n.addColorStop(1,`rgba(6,58,104,${e})`);G.fillStyle=n;G.fillRect(0,0,W,L.topo+40);G.restore()}
/* papel picado no drop */
const PAP=[],CPAP=["#ff4fae","#a066ff","#43d6f0","#fbf6ee","#ff4300"];
function papel(q){const n=Math.round(26+64*q);for(let i=0;i<n&&PAP.length<130;i++)PAP.push({x:Math.random()*W,y:-Math.random()*H*.30,vy:H*(.13+Math.random()*.15),f:Math.random()*6.28,v:1.5+Math.random()*4,g:Math.random()*6.28,r:2.2+Math.random()*3.4,c:CPAP[i%9===0?4:i%4]})}
function caipapel(t,dt){if(!PAP.length)return;g.save();for(let i=PAP.length-1;i>=0;i--){const p=PAP[i];p.y+=p.vy*dt;p.g+=p.v*dt;const x=p.x+Math.sin(t*1.7+p.f)*W*.035,fim=lim((L.topo-p.y)/(H*.10),0,1);if(p.y>L.topo){PAP.splice(i,1);continue}if(p.y<-8)continue;const c=Math.cos(p.g*1.6);g.globalAlpha=fim*(.45+.55*Math.abs(c))*(1-S.escuro*.8);g.fillStyle=p.c;g.save();g.translate(x,p.y);g.rotate(p.g*.6);g.scale(1,Math.max(.12,Math.abs(c)));g.fillRect(-p.r,-p.r*.62,p.r*2,p.r*1.24);g.restore()}g.restore()}
/* botoes coloridos dos discos acendem no ritmo */
const PADS=[[424.8,0],[472.8,1],[520.8,2],[568.8,3],[1053.6,3],[1101.6,2],[1149.6,1],[1197.6,0]],CPAD=["255,70,130","255,130,40","165,110,255","70,205,255"];
function botoes(t,l){if(l<.05)return;const k=Math.floor((t-FASE)/BT*2),v=1-((t-FASE)/BT*2%1+1)%1;g.save();g.globalCompositeOperation="lighter";
  PADS.forEach(([x,c],i)=>{if(((k%4)+4)%4!==(i<4?i:7-i))return;const X=L.mx+x*L.m,Y=L.my+650.3*L.m,r=70*L.m,q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(${CPAD[c]},${.85*v*l})`);q.addColorStop(.35,`rgba(${CPAD[c]},${.30*v*l})`);q.addColorStop(1,`rgba(${CPAD[c]},0)`);g.fillStyle=q;g.fillRect(X-r,Y-r,2*r,2*r)});
  L.disco.forEach((d,i)=>{g.lineWidth=7;g.strokeStyle=`rgba(${i?"90,170,255":"255,70,190"},${.34*grave*l})`;elip(d,1.075);g.stroke()});g.restore()}
function heroi(t,quente,fu){
  if(!glok||!vPronto||vid.readyState<2)return;const sai=fu>=0?suave((fu-.35)/1.1):0;if(sai>=1)return;const l=lim(.52+quente*.5+grave*.10*quente,0,1.15)*(1-S.escuro*(fu>=0?.94:.52));
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,vid);gl.uniform1f(gl.uLuz,l);gl.uniform1f(gl.uQ,quente);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}catch(e){return}
  const vem=EU==="mosca"?suave(S.espS):0,[x,y,k]=proj(mix(.70,.60,vem)+sai*2.6,mix(3.55,2.62,vem)-sai*.8,0),h=1.80*k*1120/960,w=h*400/876,sobe=(S.esp&&EU==="lipeh"?Math.max(0,Math.sin((t-FASE)/BT%1*Math.PI))*k*.13:batida*k*.018*(.35+quente)),am=1-.010*batida*(.4+quente);
  // luz no chao e no corpo
  g.save();g.globalCompositeOperation="lighter";const q=g.createLinearGradient(x,0,x,y);q.addColorStop(0,"rgba(255,235,255,0)");q.addColorStop(1,`rgba(235,190,255,${.16*(1-S.escuro)})`);g.fillStyle=q;g.beginPath();g.moveTo(x-w*.10,0);g.lineTo(x+w*.10,0);g.lineTo(x+w*.52,y);g.lineTo(x-w*.52,y);g.fill();g.restore();
  g.drawImage(gc,x-w/2,y-h*am*.962-sobe,w,h*am);
  if(rodando&&!S.fim&&agora()<MAPA.drops[0]+4){const nome=GENTE[EU];letra(nome,x,y-h*.905,W*.044,"#fbf6ee",suave((MAPA.drops[0]+4-agora())/1))}
}
rs();requestAnimationFrame(loop);
if(location.hostname==="localhost"||location.hostname==="127.0.0.1")window.__f={get S(){return S},get g(){return gestos},agora,segura,riscou,pega,larga,get L(){return L},get ctx(){return ctx},get N(){return N},maos,PES,papel,PAP};

/* ===== cabine livre: sem gesto certo nem errado. A casa ja esta cheia e quem manda e a mao ===== */
let LIVRE=false,GR=null,vozes={},vozOn="",pegou=0;
const VOLTA0=7.0962,VOLTAF=32*4*60/135;
const MAPA_L=()=>({bpm:MAPA0.bpm,fase:MAPA0.fase,fim:1e9,fuga:1e9,drops:[0,1e9,1e9,1e9],escuro:[1e9,1e9],gestos:[]});let MAPA0=null;
async function abreCabine(){
  const go=$("golv");go.disabled=true;go.textContent="Ligando a mesa";vid.play().catch(()=>{});
  try{if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}}const p=ligaSom();await Promise.all(["torres","lazzaro","lipeh","mosca"].map(n=>AU["festa_"+n]?0:som("festa_"+n)));await p;for(const n of["torres","lazzaro","lipeh","mosca"])if(!vozes[n])vozes[n]=await ctx.decodeAudioData(AU["festa_"+n].slice(0))}
  catch(e){console.error(e);go.disabled=false;go.textContent="O som não abriu. Toque de novo";return}
  go.disabled=false;go.textContent="Abrir a cabine";if(!MAPA0)MAPA0=MAPA;MAPA=MAPA_L();LIVRE=true;avulsos.forEach(s=>{try{s.stop()}catch(e){}});avulsos=[];if(musica){try{musica.stop()}catch(e){}musica=null}
  L.topo||rs();monta();NUV();HAL();novo();S.casa=S.casaS=100;S.pulaAte=4;S.flash=.6;PES.forEach(p=>p.c=1);
  /* as quatro versoes rodam juntas, no mesmo tempo: trocar de voz e so abrir uma e fechar a outra */
  GR=ctx.createGain();GR.connect(N.lp);t0=ctx.currentTime+.12-VOLTA0;vozes.s={};for(const n of["torres","lazzaro","lipeh","mosca"]){const s=ctx.createBufferSource(),v=ctx.createGain();s.buffer=vozes[n];s.loop=true;s.loopStart=VOLTA0;s.loopEnd=VOLTA0+VOLTAF;v.gain.value=0;s.connect(v);v.connect(GR);s.start(t0+VOLTA0,VOLTA0);vozes.s[n]={s,v}}
  rodando=true;N.vol.gain.cancelScheduledValues(0);N.vol.gain.value=1;N.lp.frequency.cancelScheduledValues(0);N.lp.frequency.value=18000;N.hp.frequency.cancelScheduledValues(0);N.hp.frequency.value=20;N.sobe.gain.value=0;
  $("inil").classList.add("off");$("ini").classList.add("off");$("fim").classList.add("off");$("cab").classList.remove("off");troca(EU,true);dicas();
}
function troca(id,cala){EU=id;vozOn=id;for(const n in vozes.s)ate(vozes.s[n].v.gain,n===id?1:0,.018);trocaVideo();[...$("vozes").children].forEach(b=>{const o=b.dataset.id===id;b.className=o?"on":"";b.setAttribute("aria-pressed",o)});if(!cala){especial();S.esp.ate=agora()+8*BT;if(id==="lipeh")S.pulaAte=S.esp.ate}}
function fechaCabine(){LIVRE=false;rodando=false;for(const n in vozes.s)try{vozes.s[n].s.stop()}catch(e){}vozes.s={};if(GR)GR.disconnect();avulsos.forEach(s=>{try{s.stop()}catch(e){}});avulsos=[];if(MAPA0)MAPA=MAPA0;$("cab").classList.add("off");novo();poePos();saiCabine()}
let saiCabine=()=>$("inil").classList.remove("off");
let dk=0;function dicas(){clearTimeout(dk);const T=["Segure o disco da esquerda para tirar o grave","Risque o disco da direita quando quiser","Segure o botão, puxe para cima e solte","Toque num rosto para trocar a voz"],e=$("dicaL");let i=0;const vai=()=>{if(!LIVRE||i>=T.length){e.className="";return}e.textContent=T[i++];e.className="on";dk=setTimeout(vai,3600)};vai()}
function livre(t,dt){
  S.casa=100;S.seq=0;if(S.esp&&t>S.esp.ate)S.esp=null;const b=mao("b")||tecB;if(b&&tecB)S.puxa=lim(S.puxa+dt*.42,0,1);
  if(b){ate(N.hp.frequency,20+900*S.puxa*S.puxa,.05);ate(N.sobe.gain,S.puxa*.62,.05);if(!pegou){pegou=1;const q=ctx.createBufferSource();q.buffer=buf.sobe;q.loop=true;q.connect(N.sobe);q.start();S.sb=q}}
  else if(pegou){pegou=0;ate(N.sobe.gain,0,.02);const q=S.sb;setTimeout(()=>{try{q.stop()}catch(e){}},200)}
  ate(N.vol.gain,mao(1)||Math.abs(tecV)>30?.55:1,.04);
  if(S.esp&&EU==="mosca"){const k=Math.floor((t-FASE)/BT*2);if(k!==S.km&&t-S.esp.t<6*BT){S.km=k;tecV=(k%2?1:-1)*W*2.2;faisca(L.disco[1],5)}}
}
function soltaLivre(){const q=S.puxa;S.puxa=0;if(q<.25){ate(N.hp.frequency,20,.02);return}const t=agora();solto({t,s:t-1,soma:0},t,q);S.seq=0;S.feitos=S.ok=0}
function trilho(){                                 // o trilho do botao, so enquanto o dedo puxa
  if(!(mao("b")||tecB))return;const o=L.bot,y0=o.y-o.r*.2,y1=o.y-L.curso,lw=W*.085,n=S.puxa,yn=mix(y0,y1,n);g.save();g.fillStyle="rgba(10,5,3,.78)";g.fillRect(o.x-lw/2,y1-6,lw,y0-y1+6);const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,"#a82a00");q.addColorStop(1,"#ff7a35");g.fillStyle=q;g.fillRect(o.x-lw*.30,yn,lw*.60,y0-yn);g.fillStyle="#fff3e4";g.fillRect(o.x-lw*.44,yn-4,lw*.88,8);g.restore();letra(n>.8?"Solta":"Puxa",o.x,y0+o.r*MESA.sen*1.05+W*.076,W*.066,"#fff3e4")}
["torres","lazzaro","lipeh","mosca"].forEach(id=>{const b=document.createElement("button");b.dataset.id=id;b.setAttribute("aria-label",id==="mosca"?"m0sca: só o beat":"Voz: "+GENTE[id]);b.innerHTML=`<i style="background-image:url(mod/rosto_${id}.webp)"></i><span>${{torres:"Torres",lazzaro:"Lazzaro",lipeh:"Lipeh",mosca:"Só o beat"}[id]}</span>`;b.onclick=()=>troca(id);$("vozes").append(b)});
$("golv").onclick=abreCabine;$("fechaL").onclick=fechaCabine;
const CABINE_ABERTA=()=>{try{const f=JSON.parse(localStorage.getItem("ne-festa")||"[]");return["torres","lazzaro","lipeh"].every(k=>f.includes(k))}catch(e){return false}};
const vaiLivre=()=>{$("ini").classList.add("off");$("fim").classList.add("off");NOITE.fundo($("posl"),`mod/abre_${EU}.webp`);$("inil").classList.remove("off")};$("cabl").onclick=vaiLivre;
/* so aparece para quem ja tocou com os tres que cantam a faixa */
const mostraCabine=()=>{const a=CABINE_ABERTA();$("cabl").style.display=a?"":"none";if(!a)return;let nova=false;try{nova=!localStorage.getItem("ne-cabine");localStorage.setItem("ne-cabine","1")}catch(e){}if(nova){$("nov").style.display="";$("cabl").classList.add("novo")}else $("nov").style.display="none"};
new MutationObserver(()=>{if(!$("fim").classList.contains("off"))setTimeout(mostraCabine,30)}).observe($("fim"),{attributes:true,attributeFilter:["class"]});
if(new URLSearchParams(location.search).get("livre"))vaiLivre();
if(window.PREVIA){const b=document.createElement("button"),d=document.createElement("div");d.className="fios";b.textContent="Ver a cabine livre";b.onclick=vaiLivre;d.append(b);$("go").after(d)}
