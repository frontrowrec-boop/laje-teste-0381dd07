/* ===== MUNDO: PARKOUR NOS TELHADOS ===== */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(i,s)=>{let x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
let K=1,ROOFS=[],LAYS=[],END_X=0,FIN_X=0,STARS=[],NEON=[];
const RUN=[];            // corredores
let tvis=-1,shake=0,flash=0,hitIdx=0,chegou=0,abre=0;
function mkWorld(){
  K=W/375;const R=rng(11),base=H*.43;
  ROOFS=[];let x=-900*K,y=base;
  ROOFS.push({x0:x,x1:x+1300*K,y:base,pr:[]});x+=1300*K;
  while(x<9400*K){
    x+=(62+R()*80)*K;
    const w=(250+R()*290)*K;let ny=y+(R()-.5)*64*K;ny=Math.max(base-36*K,Math.min(base+36*K,ny));
    const pr=[],n=1+Math.floor(R()*3),tipos=["tank","ant","ac","line","hut","plant","tank","line"];
    for(let i=0;i<n;i++)pr.push({t:tipos[Math.floor(R()*tipos.length)],f:.12+R()*.76,s:.8+R()*.5,c:Math.floor(R()*5)});
    ROOFS.push({x0:x,x1:x+w,y:ny,pr});x+=w;y=ny;
  }
  x+=88*K;FIN_X=x;ROOFS.push({x0:x,x1:x+3200*K,y:base,pr:[],fim:true});END_X=x+520*K;
  // camadas de prédios ao fundo
  const defs=[{par:.05,col:"#1a0b14",h0:.16,h1:.34,w0:60,w1:120,jan:0,glow:.0},{par:.14,col:"#190d16",h0:.12,h1:.28,w0:46,w1:96,jan:1,glow:.0},{par:.30,col:"#120a0f",h0:.07,h1:.2,w0:50,w1:100,jan:2,glow:.5}];
  LAYS=defs.map((d,li)=>{const Rl=rng(100+li),arr=[];let bx=-W;const fim=(END_X*d.par)+W*2.5;
    while(bx<fim){const w=(d.w0+Rl()*(d.w1-d.w0))*K,h=(d.h0+Rl()*(d.h1-d.h0))*H;arr.push({x:bx,w,h,s:Rl(),sg:Rl()<.28&&li===2,sn:Math.floor(Rl()*4)});bx+=w+(Rl()*14)*K}return{d,arr}});
  STARS=[];for(let i=0;i<70;i++)STARS.push({x:Math.random(),y:Math.random()*.32,r:Math.random()*1.3+.3,p:Math.random()*6});
  RUN.length=0;
  const lista=["torres","prince","lipeh"];if(EU.id==="mosca")lista.push("mosca");
  lista.forEach((id,i)=>RUN.push({a:ARTISTAS[id],off:((lista.length-1)/2-i)*(lista.length>3?58:72)*K,wx:0,y:0,rot:0,sx:1,sy:1,air:false,sq:0,st:null,stm:0,hist:[],ph:Math.random()*6,eu:id===EU.id}));
}
function roofAt(wx){let lo=0,hi=ROOFS.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(ROOFS[m].x0<=wx)lo=m;else hi=m-1}return lo}
const LEAD=26,TAIL=26;
function posRoof(wx){ // devolve {y,air,u,rot}
  const K_=K,i=roofAt(wx),A=ROOFS[i];
  const nx=ROOFS[i+1],pv=ROOFS[i-1];
  const lead=LEAD*K_,tail=TAIL*K_;
  let from=null,to=null;
  if(nx&&wx>A.x1-lead){from=A;to=nx}
  else if(pv&&wx<A.x0+tail){from=pv;to=A}
  if(!from)return{y:A.y,air:false,u:0,gy:A.y};
  const j0=from.x1-lead,j1=to.x0+tail,u=Math.max(0,Math.min(1,(wx-j0)/(j1-j0)));
  const e=u*u*(3-2*u),base=from.y+(to.y-from.y)*e,gw=to.x0-from.x1;
  const hj=(34*K_+gw*.38);
  return{y:base-hj*4*u*(1-u),air:true,u,gy:u<.5?from.y:to.y};
}
function trigger(l){
  if(!RUN.length)return;
  const eu=RUN.find(r=>r.eu)||RUN[0],outros=RUN.filter(r=>r!==eu);
  const r=(hitIdx%2===0||!outros.length)?eu:outros[(hitIdx>>1)%outros.length];hitIdx++;
  r.st={tipo:l,t0:performance.now(),dur:l===2?620:520};
  for(let i=0;i<7;i++)part.push({x:r.sxp||W*.4,y:r.syp||H*.4,vx:(Math.random()-.5)*140,vy:-40-Math.random()*130,v:1,c:"#ffb27a"});
}
function stumble(){const r=RUN.find(r=>r.eu)||RUN[0];if(r){r.stm=performance.now()}shake=Math.max(shake,5);}
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
let tend=29,WK=0;
function cena(t,dt){
  const now=performance.now();
  if(!ROOFS.length||WK!==W){WK=W;mkWorld()}
  // tempo visual suave
  if(rodando){ if(tvis<-.5)tvis=t; tvis+=dt; tvis+=(t-tvis)*Math.min(1,dt*6)}else if(!fimF){tvis=-1}
  if(notas.length)tend=notas[notas.length-1].t+.5;
  const tt=fimF?tend:Math.max(0,tvis);
  const prog=Math.min(1,tt/tend),xr=END_X*prog;
  const hy=hypeS/100,sp=S?S.ok/S.tot:0;
  const camX=xr-W*.40/ (1) + 0;
  shake=Math.max(0,shake-dt*14);if(shake>0.01&&false){}
  const sx=(Math.random()-.5)*shake*1.4,sy=(Math.random()-.5)*shake*1.4;
  g.save();g.translate(sx,sy);
  const SH=H*LANE_TOP;
  // ---- céu
  let gr=g.createLinearGradient(0,0,0,SH);gr.addColorStop(0,"#04030a");gr.addColorStop(.55,"#150a18");gr.addColorStop(.85,"#3a130d");gr.addColorStop(1,"#6b2a10");
  g.fillStyle=gr;g.fillRect(-10,-10,W+20,SH+20);
  STARS.forEach(s=>{const a=.35+.55*Math.abs(Math.sin(now/900+s.p));g.fillStyle=`rgba(255,235,210,${a})`;g.fillRect((s.x*W-camX*.01+W*3)%W,s.y*H,s.r,s.r)});
  // lua
  const mx=W*.80-(camX*.012)%40,my=H*.095;
  let rg=g.createRadialGradient(mx,my,4,mx,my,W*.3);rg.addColorStop(0,"rgba(255,200,150,.45)");rg.addColorStop(1,"rgba(255,120,60,0)");g.fillStyle=rg;g.fillRect(0,0,W,SH);
  g.fillStyle="#ffe3c4";g.beginPath();g.arc(mx,my,W*.045,0,7);g.fill();g.fillStyle="rgba(180,110,80,.25)";g.beginPath();g.arc(mx-W*.012,my-W*.01,W*.012,0,7);g.fill();g.beginPath();g.arc(mx+W*.014,my+W*.01,W*.008,0,7);g.fill();
  // holofotes
  for(let i=0;i<2;i++){const bx=W*(i?.88:.1),ang=Math.sin(now/1600+i*2)*.5+(i?-.35:.35);g.save();g.translate(bx,SH*.92);g.rotate(ang);
    const bg=g.createLinearGradient(0,0,0,-SH);bg.addColorStop(0,`rgba(255,180,110,${.1+hy*.16})`);bg.addColorStop(1,"rgba(255,180,110,0)");g.fillStyle=bg;g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.lineTo(W*.12,-SH);g.lineTo(-W*.12,-SH);g.fill();g.restore()}
  // camadas ao fundo
  LAYS.forEach((L,li)=>{
    const d=L.d,off=camX*d.par,top0=SH;
    for(const b of L.arr){const bx=b.x-off;if(bx>W||bx+b.w<0)continue;const by=top0-b.h;
      g.fillStyle=d.col;g.fillRect(bx,by,b.w,b.h+4);
      if(d.glow){g.fillStyle=`rgba(255,110,50,${.12+.25*hy})`;g.fillRect(bx,by,b.w,2)}
      if(d.jan){const ww=5*K,hh=6*K,gx=11*K,gy=13*K;
        for(let yy=by+8*K;yy<top0-8*K;yy+=gy)for(let xx=bx+6*K;xx<bx+b.w-8*K;xx+=gx){const q=hash(xx*.37+yy,b.s*40+li);const lit=q<(.10+.34*hy)&&Math.sin(now/1300+q*40)>-.7;if(lit){g.fillStyle=q<.4*(.2+hy)?"rgba(255,190,110,.85)":"rgba(255,120,60,.7)";g.fillRect(xx,yy,ww,hh)}}}
      if(b.sg){const tx=["BAR","LAN","PIZZA","SUCOS"][b.sn];g.font=`${Math.round(11*K)}px Anton, sans-serif`;g.textAlign="center";g.fillStyle=`rgba(255,${b.sn%2?90:170},${b.sn%2?90:60},${.6+.35*Math.sin(now/230+b.sn)})`;g.shadowColor="#ff4300";g.shadowBlur=10;g.fillText(tx,bx+b.w/2,by+22*K);g.shadowBlur=0}
    }
    if(li===0){ // neon da frase, atrás dos prédios mais próximos
      neon(now,hy,sp,SH);
    }
  });
  // horizonte de brilho
  gr=g.createLinearGradient(0,SH*.55,0,SH);gr.addColorStop(0,"rgba(255,90,30,0)");gr.addColorStop(1,`rgba(255,90,30,${.12+hy*.18})`);g.fillStyle=gr;g.fillRect(0,SH*.55,W,SH*.45);
  // telhados
  const i0=roofAt(camX-80*K),i1=roofAt(camX+W+80*K);
  for(let i=Math.max(0,i0);i<=Math.min(ROOFS.length-1,i1);i++){
    const R=ROOFS[i],x0=R.x0-camX,w=R.x1-R.x0;
    if(x0>W||x0+w<-10)continue;
    // fachada
    gr=g.createLinearGradient(0,R.y,0,SH);gr.addColorStop(0,"#1c1016");gr.addColorStop(1,"#09050a");g.fillStyle=gr;g.fillRect(x0,R.y,w,SH-R.y+10);
    g.fillStyle="#2a1a20";g.fillRect(x0,R.y,w,5*K);g.fillStyle="rgba(255,140,80,.35)";g.fillRect(x0,R.y,w,1.2*K);
    g.fillStyle="#0f080c";g.fillRect(x0-3*K,R.y-3*K,6*K,SH);g.fillRect(x0+w-3*K,R.y-3*K,6*K,SH);
    // janelas da fachada
    for(let yy=R.y+22*K;yy<SH-14*K;yy+=22*K)for(let xx=x0+14*K;xx<x0+w-16*K;xx+=24*K){
      const q=hash(xx+camX*0+i*17,yy*.1+i),lit=q<(.16+.4*hy);
      g.fillStyle=lit?(q<.07?"rgba(255,210,140,.9)":"rgba(255,130,60,.75)"):"rgba(30,18,22,.9)";g.fillRect(xx,yy,9*K,11*K)}
    // adereços
    R.pr.forEach(p=>{const px=R.x0+p.f*w-camX;if(px<-60*K||px>W+60*K)return;prop(p,px,R.y,now,hy)});
    if(R.fim){
      const hx=END_X+105*K-camX;
      // escotilha do porão
      g.fillStyle="#120a0d";g.fillRect(hx-40*K,R.y-58*K,80*K,58*K);g.fillStyle="#1d1216";g.fillRect(hx-44*K,R.y-62*K,88*K,6*K);
      const o=abre;let hg=g.createLinearGradient(0,R.y-58*K,0,R.y);hg.addColorStop(0,`rgba(255,${150+o*60},60,${.35+.65*o})`);hg.addColorStop(1,`rgba(255,90,20,${.2+.6*o})`);
      g.fillStyle=hg;g.fillRect(hx-22*K,R.y-48*K,44*K,48*K);
      g.fillStyle="#fbf6ee";g.font=`${Math.round(8*K)}px Anton, sans-serif`;g.textAlign="center";g.fillText("PORÃO",hx,R.y-66*K);
      if(o>0){let bg=g.createLinearGradient(0,R.y,0,-SH);bg.addColorStop(0,`rgba(255,170,90,${.55*o})`);bg.addColorStop(1,"rgba(255,170,90,0)");g.fillStyle=bg;g.beginPath();g.moveTo(hx-22*K,R.y-40*K);g.lineTo(hx+22*K,R.y-40*K);g.lineTo(hx+W*.5,-SH);g.lineTo(hx-W*.5,-SH);g.fill()}
      if(EU.id!=="mosca")moscaFim(hx+80*K,R.y,now,hy);
    }
  }
  // corredores
  const eu=RUN.find(r=>r.eu);
  const ordem=RUN.slice().sort((a,b)=>(a.eu?1:0)-(b.eu?1:0));
  const shift=(hypeS-45)/55*58*K,fimEase=fimF?1:0;
  ordem.forEach(r=>runner(r,xr,shift,now,dt,hy,camX));
  // partículas
  for(let i=part.length-1;i>=0;i--){const p=part[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;p.v-=dt*1.8;if(p.v<=0){part.splice(i,1);continue}g.globalAlpha=Math.max(0,p.v);g.fillStyle=p.c;g.fillRect(p.x,p.y,3,3)}g.globalAlpha=1;
  // fios elétricos (primeiro plano, parallax maior)
  g.strokeStyle="rgba(5,3,5,.9)";g.lineWidth=1.6*K;
  for(let k=0;k<2;k++){const par=1.35+k*.3,off=-(camX*par)%(W*1.6),yb=SH*(.045+.07*k);
    for(let xx=off-W*1.6;xx<W*2;xx+=W*1.6){g.beginPath();g.moveTo(xx,yb);g.quadraticCurveTo(xx+W*.8,yb+SH*.05,xx+W*1.6,yb);g.stroke();g.fillStyle="#050305";g.fillRect(xx-2,yb-4*K,4,SH*.2)}}
  // brasas voando
  for(let i=0;i<14;i++){const q=hash(i,3),bx=((q*W*3-(camX*(.4+q*.8)))%W+W)%W,by=SH*(.2+hash(i,9)*.7)-((now/(20+q*30))%60);g.fillStyle=`rgba(255,${130+q*80},60,${.2+.5*hy*q})`;g.fillRect(bx,by,2,2)}
  g.restore();
  // flash de combo
  if(flash>0){g.fillStyle=`rgba(255,160,90,${flash*.25})`;g.fillRect(0,0,W,SH);flash=Math.max(0,flash-dt*3)}
  if(fimF&&abre<1)abre=Math.min(1,abre+dt*.8);
  // combo
  if(S&&S.combo>=3){g.fillStyle="rgba(255,255,255,.92)";g.font=`${Math.round(W*.11)}px Anton, sans-serif`;g.textAlign="center";g.fillText(S.combo,W/2,H*.545);g.fillStyle="#ff6a2a";g.font=`${Math.round(W*.032)}px "Special Elite", monospace`;g.fillText("COMBO",W/2,H*.545+W*.04)}
  if(S&&S.combo>0&&S.combo%10===0&&S.lastC!==S.combo){S.lastC=S.combo;flash=1;shake=Math.max(shake,3)}
  pistas(t);
  const nw=performance.now();
  for(let i=pops.length-1;i>=0;i--){const p=pops[i],a=(nw-p.t)/600;if(a>1){pops.splice(i,1);continue}g.globalAlpha=1-a;g.fillStyle=p.c;g.font=`${Math.round(W*.05)}px Anton, sans-serif`;g.textAlign="center";g.fillText(p.txt,laneX(p.l),H*HIT-W*.1-a*30);g.globalAlpha=1}
  if(rodando&&t<1.1&&!fimF){g.fillStyle="rgba(255,255,255,.85)";g.font=`${Math.round(W*.09)}px Anton, sans-serif`;g.textAlign="center";g.fillText("PREPARA",W/2,H*.5)}
  g.fillStyle="rgba(255,255,255,.08)";g.fillRect(W*.06,H*.575,W*.88,3);g.fillStyle="#ff4300";g.fillRect(W*.06,H*.575,W*.88*hy,3);
}
function neon(now,hy,sp,SH){
  const l1="NINGUÉM VEM.",l2="A GENTE VAI.";
  g.save();g.textAlign="center";g.font=`${Math.round(W*.105)}px "Permanent Marker", cursive`;
  [[l1,SH*.20],[l2,SH*.305]].forEach(([ln,y],i)=>{
    const wd=g.measureText(ln).width;
    g.fillStyle="rgba(255,255,255,.06)";g.fillText(ln,W/2,y);
    const f=Math.max(0,Math.min(1,sp*2-i));
    if(f>0){g.save();g.beginPath();g.rect(W/2-wd/2-8,y-W*.14,(wd+16)*f,W*.2);g.clip();
      const fl=.88+.12*Math.sin(now/90+i);g.shadowColor="#ff4300";g.shadowBlur=22;g.fillStyle=`rgba(255,${100+hy*40},50,${fl})`;g.fillText(ln,W/2,y);g.shadowBlur=0;g.fillStyle="rgba(255,235,200,.55)";g.fillText(ln,W/2,y);g.restore()}
  });g.restore();
}
function prop(p,x,y,now,hy){
  const s=p.s*K;g.save();g.translate(x,y);
  if(p.t==="tank"){g.fillStyle="#150d10";g.fillRect(-16*s,-30*s,3*s,30*s);g.fillRect(13*s,-30*s,3*s,30*s);
    g.fillStyle="#22151a";g.beginPath();g.roundRect?g.roundRect(-20*s,-58*s,40*s,30*s,8*s):g.rect(-20*s,-58*s,40*s,30*s);g.fill();g.fillStyle="#2f1d22";g.fillRect(-20*s,-47*s,40*s,2*s);g.fillStyle="rgba(255,130,70,.25)";g.fillRect(-19*s,-56*s,3*s,26*s)}
  else if(p.t==="ant"){g.strokeStyle="#1a1014";g.lineWidth=2*s;g.beginPath();g.moveTo(0,0);g.lineTo(0,-64*s);g.moveTo(-18*s,-52*s);g.lineTo(18*s,-52*s);g.moveTo(-12*s,-42*s);g.lineTo(12*s,-42*s);g.moveTo(-8*s,-62*s);g.lineTo(8*s,-62*s);g.stroke();
    g.fillStyle=Math.sin(now/400+x)>0?"#ff3a2a":"#400";g.beginPath();g.arc(0,-66*s,2.2*s,0,7);g.fill()}
  else if(p.t==="ac"){g.fillStyle="#1c1216";g.fillRect(-16*s,-22*s,32*s,22*s);g.fillStyle="#0a0608";g.beginPath();g.arc(0,-11*s,8*s,0,7);g.fill();g.strokeStyle="rgba(255,140,80,.3)";g.lineWidth=1;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(-6*s,-11*s+i*3*s);g.lineTo(6*s,-11*s+i*3*s);g.stroke()}}
  else if(p.t==="line"){g.strokeStyle="#1a1014";g.lineWidth=2*s;g.beginPath();g.moveTo(-34*s,0);g.lineTo(-34*s,-40*s);g.moveTo(34*s,0);g.lineTo(34*s,-40*s);g.stroke();
    g.strokeStyle="rgba(200,180,170,.5)";g.lineWidth=1;g.beginPath();g.moveTo(-34*s,-38*s);g.quadraticCurveTo(0,-30*s,34*s,-38*s);g.stroke();
    const cs=["#ff4300","#e9e0d2","#3a4a5a","#c9a227","#8a2020"];for(let i=0;i<4;i++){const cx=-24*s+i*16*s,sw=Math.sin(now/500+i+x*.02)*3*s;g.fillStyle=cs[(p.c+i)%5];g.beginPath();g.moveTo(cx,-34*s);g.lineTo(cx+10*s,-34*s);g.lineTo(cx+8*s+sw,-14*s);g.lineTo(cx+2*s+sw,-14*s);g.closePath();g.fill()}}
  else if(p.t==="hut"){g.fillStyle="#1a1115";g.fillRect(-22*s,-40*s,44*s,40*s);g.fillStyle="#241820";g.fillRect(-24*s,-44*s,48*s,6*s);g.fillStyle=`rgba(255,${160+hy*50},80,.85)`;g.fillRect(-6*s,-28*s,12*s,28*s);g.fillStyle="rgba(255,140,60,.25)";g.fillRect(-14*s,-24*s,28*s,24*s)}
  else {g.fillStyle="#2a1b16";g.fillRect(-6*s,-12*s,12*s,12*s);g.fillStyle="#173018";for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(i*6*s,-18*s,5*s,10*s,i*.4,0,7);g.fill()}}
  g.restore();
}
function moscaFim(x,y,now,hy){
  const im=IM.mosca;if(!im||!im.naturalWidth)return;
  const ah=H*.17,w=ah*im.naturalWidth/im.naturalHeight;
  g.fillStyle="#120c09";g.fillRect(x-w*.95,y-ah*.3,w*1.9,ah*.3);g.fillStyle=`rgba(255,120,40,${.35+.5*hy})`;g.fillRect(x-w*.55,y-ah*.3-3,w*1.1,3);
  const bob=Math.sin(now/300)*2*(.4+hy);
  g.drawImage(im,x-w/2,y-ah+bob,w,ah);
  g.fillStyle=`rgba(255,160,90,${.4+.5*hy})`;g.fillRect(x+w*.12,y-ah*.3-ah*.12,w*.6,ah*.12);
  g.fillStyle="rgba(255,255,255,.6)";g.font=`${Math.round(W*.028)}px "Special Elite", monospace`;g.textAlign="center";g.fillText("PROD. m0sca",x,y+W*.04);
}
function runner(r,xr,shift,now,dt,hy,camX){
  const im=IM[r.a.id];if(!im||!im.naturalWidth)return;
  const ah=H*.205,aw=ah*im.naturalWidth/im.naturalHeight;
  // posição no mundo
  let tx=xr+r.off+shift*(r.eu?1:.8);
  const stmA=r.stm?(now-r.stm)/700:2;
  if(stmA<1)tx-=Math.sin(stmA*Math.PI)*34*K;
  r.wx+= (tx-r.wx)*Math.min(1,dt*9); if(Math.abs(r.wx)<1)r.wx=tx;
  const wx=r.wx,p=posRoof(wx);
  const run=Math.abs(Math.sin(wx*.045+r.ph));
  let y=p.air?p.y:p.y-run*5.5*K,rot=0,sx=1,sy=1;
  // inclinação do corpo
  if(p.air){rot=(p.u-.45)*.55;sy=1+Math.sin(p.u*Math.PI)*.07;sx=1-Math.sin(p.u*Math.PI)*.04}
  else{rot=.07+Math.sin(wx*.045+r.ph)*.03}
  // pouso
  if(r.air&&!p.air){r.sq=now;for(let i=0;i<8;i++)part.push({x:wx-camX,y:p.y,vx:(Math.random()-.2)*120,vy:-20-Math.random()*60,v:.8,c:"rgba(210,170,140,.8)"})}
  r.air=p.air;
  const q=(now-r.sq)/260;if(q<1){const e=Math.sin(q*Math.PI)*(1-q);sy*=1-.2*e;sx*=1+.14*e}
  // manobras
  if(r.st){const u=(now-r.st.t0)/r.st.dur;if(u>=1)r.st=null;else{
    const s=Math.sin(u*Math.PI);
    if(r.st.tipo===0){rot+=Math.PI*2*ease(u)*-1;y-=s*38*K}
    else if(r.st.tipo===1){sx*=Math.cos(u*Math.PI*2);if(Math.abs(sx)<.18)sx=.18*Math.sign(sx||1);y-=s*26*K}
    else if(r.st.tipo===2){rot-=s*.95;y+=s*6*K;sy*=1-s*.18;if(Math.random()<.5)part.push({x:wx-camX-10*K,y:p.gy||p.y,vx:-60-Math.random()*60,vy:-30,v:.7,c:"rgba(230,190,150,.8)"})}
    else{y-=s*52*K;sy*=1+s*.1;sx*=1-s*.05;rot+=s*.2;if(u<.1)for(let i=0;i<6;i++)part.push({x:wx-camX,y:y-ah*.5,vx:(Math.random()-.5)*200,vy:-80-Math.random()*100,v:1,c:"#ffd28a"})}
  }}
  // tropeço
  if(stmA<1){rot+=Math.sin(stmA*Math.PI*3)*.34*(1-stmA);}
  const scrx=wx-camX;r.sxp=scrx;r.syp=y-ah*.5;
  // sombra no telhado
  const gy=p.air?(p.gy):p.y,alt=Math.max(0,gy-y);
  g.fillStyle=`rgba(0,0,0,${Math.max(.1,.45-alt/(160*K))})`;g.beginPath();g.ellipse(scrx,gy+1,aw*.34*(1-Math.min(.5,alt/(260*K))),4*K,0,0,7);g.fill();
  // rastro
  r.hist.push({x:wx,y,rot,sx,sy});if(r.hist.length>16)r.hist.shift();
  if(r.st){[4,8].forEach((k,gi)=>{const h=r.hist[r.hist.length-1-k];if(!h)return;g.globalAlpha=.16*(1-gi*.5);drawSp(im,h.x-camX,h.y,h.rot,h.sx,h.sy,aw,ah,false)});g.globalAlpha=1}
  drawSp(im,scrx,y,rot,sx,sy,aw,ah,r.eu);
  if(r.eu){g.fillStyle="#ff4300";g.font=`${Math.round(W*.034)}px Anton, sans-serif`;g.textAlign="center";const ty=y-ah-10*K+Math.sin(now/260)*2;g.fillText("VOCÊ",scrx,ty);g.beginPath();g.moveTo(scrx-6,ty+4);g.lineTo(scrx+6,ty+4);g.lineTo(scrx,ty+11);g.fill()}
}
function drawSp(im,x,y,rot,sx,sy,aw,ah,glow){
  g.save();g.translate(x,y-ah*.5);g.rotate(rot);g.scale(sx,sy);
  if(glow){g.shadowColor="rgba(255,120,50,.9)";g.shadowBlur=14}
  g.drawImage(im,-aw/2,-ah*.5,aw,ah);g.restore();
}
