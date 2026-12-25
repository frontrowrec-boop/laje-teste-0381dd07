/* Nova Escola: linha da noite. NOITE.regua(k) cria a linha na hora k (0 = 23h ... 3 = 06h); NOITE.anda(u) leva o ponto de uma hora a outra */
const NOITE=(()=>{const H=["23h","01h","03h","06h"],DE=[0,33.33,66.66,90],ATE=[33.33,66.66,90,100];let el=null,k=0,ult=-1;
  return {fundo(e,u){const i=new Image();let t=0;e.dataset.f=u;const p=()=>{if(e.dataset.f===u)e.style.backgroundImage=`url("${i.src}")`};i.onload=p;i.onerror=()=>{if(t++<3)setTimeout(()=>i.src=u+(u.includes("?")?"&":"?")+"t="+t,500*t)};i.src=u},
    regua(hora,onde){k=hora;el=document.createElement("div");el.className="reg";el.setAttribute("aria-hidden","true");el.innerHTML="<i></i>"+H.map((h,i)=>`<span style="left:${i*33.333}%"${i===k?' class="on"':""}>${h}</span>`).join("");(onde||document.getElementById("app")||document.body).append(el);this.anda(0);return el},
    anda(u){if(!el)return;const p=Math.round((DE[k]+(ATE[k]-DE[k])*Math.max(0,Math.min(1,u)))*10)/10;if(p===ult)return;ult=p;el.style.setProperty("--p",p+"%")},
    nota:p=>p>=80?"S":p>=60?"A":p>=40?"B":"C",mil:n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."),get el(){return el}}})();
