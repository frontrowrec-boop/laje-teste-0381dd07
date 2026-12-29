/* Cena em filme entre duas fases. Toca no mesmo toque do botao (no iPhone, so assim o som sai) e depois abre a proxima fase.
   nePonte({src, capa, leg:[[de, ate, "texto"]], vai:"url"})  |  nePonte.prepara(src) baixa antes, sem tocar */
(() => {
  const css = document.createElement("style"); css.textContent = `
#nePonte{position:fixed;inset:0;z-index:90;background:#000;opacity:0;transition:opacity .45s;overflow:hidden;touch-action:manipulation}
#nePonte.on{opacity:1}#nePonte video{position:absolute;inset:0;width:100%;height:100%;opacity:1;visibility:visible;object-fit:cover}
#nePonte .fundo{filter:blur(38px) brightness(.38);transform:scale(1.15);display:none}
@media(min-aspect-ratio:74/100){#nePonte .cena{object-fit:contain}#nePonte .fundo{display:block}}
#nePonte p{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);margin:0 auto;padding:0 26px;max-width:560px;text-align:center;font:700 clamp(23px,6.4vw,30px)/1.2 "Barlow Condensed","Barlow",system-ui,sans-serif;color:#f6edd6;-webkit-text-stroke:5px #0b0705;paint-order:stroke fill;text-shadow:2px 3px 0 rgba(0,0,0,.6);opacity:0;transition:opacity .22s;text-wrap:balance}
#nePonte p.on{opacity:1}#nePonte p b{color:#ff4300;font-weight:700}
#nePonte button{position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:2;min-height:48px;min-width:48px;padding:12px 16px;background:none;border:0;clip-path:none;color:#f6edd6;-webkit-text-stroke:4px #0b0705;paint-order:stroke fill;font:700 21px "Barlow Condensed","Barlow",system-ui,sans-serif;cursor:pointer}
#nePonte .preto{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .5s}#nePonte.sai .preto{opacity:1}`;
  const pronto = {};
  const nePonte = o => {
    if (document.getElementById("nePonte")) return; css.isConnected || document.head.append(css);
    const d = document.createElement("div"), v = pronto[o.src] || document.createElement("video"), f = document.createElement("canvas"), p = document.createElement("p"), b = document.createElement("button"), k = document.createElement("div");
    d.id = "nePonte"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cena"); v.className = "cena"; v.playsInline = true; v.setAttribute("playsinline", ""); if (!v.src) v.src = o.src;
    p.setAttribute("aria-live", "polite"); b.type = "button"; b.textContent = "Pular"; k.className = "preto"; f.className = "fundo"; f.width = 27; f.height = 48; f.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; d.append(f, v, k, p, b); document.body.append(d); void d.offsetWidth; d.classList.add("on");
    let foi = false, parado = 0, ult = -1; const g = f.getContext("2d"), sai = () => { if (foi) return; foi = true; clearInterval(r); d.classList.add("sai"); p.className = ""; const z = setInterval(() => { v.volume = Math.max(0, v.volume - .12) }, 50); setTimeout(() => { clearInterval(z); v.pause(); if (o.vai) location.href = o.vai; else { d.remove(); removeEventListener("keydown", tec); o.fim && o.fim() } }, 560) };
    const r = setInterval(() => { const t = v.currentTime, l = (o.leg || []).find(l => t >= l[0] && t < l[1]); if (l && p.dataset.t !== l[2]) { p.innerHTML = l[2]; p.dataset.t = l[2] } p.className = l ? "on" : ""; if (f.offsetWidth && v.readyState > 1) g.drawImage(v, 0, 0, 27, 48);
      parado = t === ult && !document.hidden ? parado + 1 : 0; ult = t; if (parado > 75) sai() /* 9 s sem andar: internet ruim, segue para o jogo */ }, 120);
    v.onended = v.onerror = sai; b.onclick = sai; const tec = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); sai() } }; addEventListener("keydown", tec, true);
    document.addEventListener("visibilitychange", () => { if (foi) return; document.hidden ? v.pause() : v.play().catch(() => { }) });
    v.currentTime = 0; v.play().catch(() => { v.muted = true; v.play().catch(sai) });
  };
  nePonte.prepara = s => { if (pronto[s]) return; const v = document.createElement("video"); v.preload = "auto"; v.playsInline = true; v.setAttribute("playsinline", ""); v.src = s; v.load(); pronto[s] = v };
  window.nePonte = nePonte;
})();
