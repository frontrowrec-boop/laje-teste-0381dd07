/* A faixa completa de Rockstar (easter egg). Um clipe que segue quem esta cantando: de perto na parte de cada um, palco inteiro no refrao.
   Usa o palco, a galera e o audio do porao.html. */
const FX=(()=>{
  const FIM=171.2, NOME={torres:"Torres",lipeh:"MC Lipeh",prince:"PrinceTheRich"};
  const PARTES=[[0,"todos"],[28.4,"torres"],[61,"lipeh"],[111,"prince"],[142,"todos"]];
  const ONDA=[2,2,2,3,3,4,8,9,9,10,48,61,18,83,77,74,40,29,72,99,19,56,55,14,97,62,49,61,25,52,77,73,33,14,73,100,20,58,56,23,99,63,52,63,28,54,79,16,80,30,56,100,18,58,56,37,100,63,25,23,24,89,76,14,76,28,61,98,19,55,54,35,61,62,49,61,25,90,77,14,77,29,71,99,47,52,8,4,3,2];
  const closes={},el=$("sec");let parte=null,clarao=0,revela=0,barras=[],pronto=false,showId="",acabou=false;
  const quem=t=>{let r=PARTES[0];for(const p of PARTES)if(t>=p[0])r=p;return r};
  function monta(){ if(pronto)return;pronto=true;
    for(const id of TRIO){const v=document.createElement("video");v.muted=v.loop=v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="auto";v.src="palco/close_"+id+".mp4?v=2";closes[id]=v}
    $("onda").innerHTML=ONDA.map(h=>`<i style="height:${Math.max(6,h)}%"></i>`).join("");barras=[...$("onda").children];
    $("rostos").innerHTML=PARTES.filter(p=>p[1]!=="todos").map(([t,id])=>`<button data-t="${t}" data-id="${id}" style="left:${t/FIM*100}%" aria-label="Ir para a parte de ${NOME[id]}"><i style="background-image:url('${ARTISTAS[id].retrato}')"></i></button>`).join("");
    $("rostos").onclick=e=>{const b=e.target.closest("button");if(b){vai(+b.dataset.t);toca()}};
    const o=$("onda");let s=false;const ir=e=>{const r=o.getBoundingClientRect();vai(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*FIM)};o.onpointerdown=e=>{s=true;try{o.setPointerCapture(e.pointerId)}catch(x){}ir(e)};o.onpointermove=e=>s&&ir(e);o.onpointerup=o.onpointercancel=()=>s=false;
    addEventListener("keydown",e=>{if(!SECRETA)return;if(e.key===" "&&!e.target.closest("button")){e.preventDefault();troca()}if(e.key==="ArrowRight")vai(audio.currentTime+5);if(e.key==="ArrowLeft")vai(audio.currentTime-5)});
    if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:"Rockstar",artist:"Torres, PrinceTheRich e MC Lipeh",album:"Nova Escola",artwork:[{src:"icone/icone-512.png",sizes:"512x512",type:"image/png"}]})}catch(e){}
  }
  const vai=t=>{acabou=false;el.classList.remove("acabou");try{audio.currentTime=Math.max(0,Math.min(FIM-.5,t))}catch(e){}anda()};
  const estado=()=>{const on=audio&&!audio.paused;$("tocar").classList.toggle("on",on);$("tocar").setAttribute("aria-label",on?"Pausar":"Tocar");for(const k in closes)if(on)closes[k].play().catch(()=>{});else closes[k].pause();if(on)SHOW.liga();else SHOW.v.pause()};
  const toca=()=>{if(acabou||audio.currentTime>=FIM-.6)vai(0);audio.play().then(estado).catch(estado)},troca=()=>audio.paused?toca():audio.pause();
  function fim(){acabou=true;audio.pause();el.classList.add("acabou");$("canta").textContent="30.01"}
  function anda(){const t=audio.currentTime;if(t>=FIM&&!acabou)return fim();const k=t/FIM*ONDA.length;barras.forEach((b,i)=>b.className=i<k?"on":"");$("ta").textContent=mmss(t)}
  function abre(novoAchado){ monta();el.classList.remove("off","acabou");$("tb").textContent=mmss(FIM);parte=null;acabou=false;
    if(!audio)audio=new Audio();audio.pause();audio.onended=fim;audio.onplay=audio.onpause=estado;audio.ontimeupdate=anda;audio.src="audio/rockstar_completa.mp3";
    if(novoAchado){revela=1;el.classList.add("revela");setTimeout(()=>{clarao=1;el.classList.remove("revela");revela=0},3500)}
    audio.play().then(estado).catch(estado) }
  $("tocar").onclick=troca;
  /* ---- imagem ---- */
  function cobre(v,h,z,cara){const a=v.videoWidth,b=v.videoHeight,k=Math.max(W/a,h/b)*z,w=a*k,hh=b*k;g.drawImage(v,(W-w)/2,Math.min(0,Math.max(h-hh,cara?h*.36-hh*.24:h*.07-hh*.08)),w,hh)}
  function quadro(t,dt){
    const tc=audio&&!audio.paused,P=quem(Math.max(0,t)),solo=P[1]!=="todos",comp=60/BPM*4,n=Math.floor((t-P[0]+.05)/comp),u=(t-P[0])/comp-n;
    if(parte!==P){if(parte)clarao=1;parte=P;const id=P[1];if(!acabou){const e=$("canta");e.textContent=solo?NOME[id]:"Os três";e.classList.remove("vem");void e.offsetWidth;e.classList.add("vem")}[...$("rostos").children].forEach(b=>b.classList.toggle("on",b.dataset.id===id));
      const s=solo?id:showId||"torres";if(s!==showId){showId=s;SHOW.v.src="palco/show_"+s+".mp4?v=1";if(tc)SHOW.liga()}}
    const c=n%8,perto=solo&&!(c===4||c===5),v=solo&&closes[P[1]];
    if(perto&&v&&v.readyState>=2){ const cara=c>=6,z=cara?1.42+.05*(c-6+u):1.02+.022*(c+u),h=H*.70;
      g.globalAlpha=1;g.fillStyle="#050302";g.fillRect(0,0,W,H);cobre(v,h,z*(1+pulse*.012),cara);
      const hy=hypeS/100;if(hy<.95){g.fillStyle=`rgba(5,3,2,${.72*(1-hy)})`;g.fillRect(0,0,W,h)}
      const m=g.createLinearGradient(0,h*.70,0,h);m.addColorStop(0,"rgba(5,3,2,0)");m.addColorStop(1,"rgba(5,3,2,1)");g.fillStyle=m;g.fillRect(0,h*.70,W,h*.30+2);
      g.save();g.globalCompositeOperation="screen";[-.08,1.08].forEach((x,i)=>{g.save();g.translate(W*x,-H*.03);g.rotate((i?1:-1)*(.52+Math.sin(t*.8+i*2)*.13));const L=H*.72,f=g.createLinearGradient(0,0,0,L);f.addColorStop(0,`rgba(255,180,115,${.09*hy+pulse*.05})`);f.addColorStop(1,"rgba(255,90,30,0)");g.fillStyle=f;[1.15,.8,.5,.25].forEach(k=>{g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.lineTo(W*.24*k,L);g.lineTo(-W*.24*k,L);g.fill()});g.restore()});g.restore();
      multidao(t,hy,H*.52,3) }
    else{ const k=solo?1.16+.02*u:1+.10*(.5-.5*Math.cos(t*.16)),X=solo?W*{torres:.362,prince:.617,lipeh:.872}[P[1]]:W/2,x=Math.max(W/2/k,Math.min(W-W/2/k,X));g.save();g.translate(W/2,H*.42);g.scale(k,k);g.translate(-x,-H*.42);cena(t,dt);g.restore() }
    if(clarao>0){clarao=Math.max(0,clarao-dt*3.4);g.fillStyle=`rgba(255,214,170,${clarao*.5})`;g.fillRect(0,0,W,H)}
    if(revela){g.fillStyle="rgba(5,3,2,.94)";g.fillRect(0,0,W,H)}
  }
  return {abre,quadro,vai,get parte(){return parte}} })();
