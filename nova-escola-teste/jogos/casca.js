/* Casca dos jogos: personagem que veio da escola, pausa de verdade (tempo e som param) e caminho de volta. Carrega antes da pagina do jogo */
const CASCA = (() => {
  const K = window.JOGO, Q = new URLSearchParams(location.search), CH = { porao: "rockstar", festa: "festa", fuga: "sombras", recolhe: "consequencias" }, le = k => { try { return localStorage.getItem(k) || "" } catch (e) { return "" } }, foto = () => ["rockstar", "festa", "sombras", "consequencias", "ficha", "final"].map(k => le("ne-" + k)).join("|"), antes = foto();
  if (Q.get("a")) try { localStorage.setItem("ne-personagem", Q.get("a")) } catch (e) { }
  if (le("ne-op-vib") === "0" && navigator.vibrate) try { navigator.vibrate = () => false } catch (e) { }
  /* tempo: na pausa o relogio do jogo congela junto */
  let pausado = false, t0 = 0, fora = 0, tocando = [], el = null; const agora = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), fila = []; performance.now = () => (pausado ? t0 : agora()) - fora;
  window.requestAnimationFrame = f => pausado ? (fila.push(f), 0) : raf(t => pausado ? fila.push(f) : f(t - fora));
  const G = n => { try { return (0, eval)(n) } catch (e) { return undefined } }, jogando = () => K === "recolhe" ? !!G("jogando") : G("estado") === "corre";
  const som = v => { for (const c of G("ctxs") || []) try { v ? c.resume().catch(() => { }) : c.suspend().catch(() => { }) } catch (e) { } };
  function pausa() { if (pausado || !jogando()) return; pausado = true; t0 = agora(); som(false); tocando = [...document.querySelectorAll("audio,video")].filter(m => !m.paused); tocando.forEach(m => m.pause()); el.classList.add("on"); if (matchMedia("(pointer:fine)").matches) el.querySelector("button").focus() }
  function segue() { if (!pausado) return; fora += agora() - t0; pausado = false; som(true); tocando.forEach(m => m.play().catch(() => { })); el.classList.remove("on"); const f = fila.splice(0); f.forEach(x => raf(t => x(t - fora))); const c = document.getElementById("canvas"); c && c.focus() }
  const casa = (q = "em=" + K) => { document.body.style.transition = "opacity .3s"; document.body.style.opacity = 0; setTimeout(() => location.href = "../../index.html?" + q + (foto() !== antes ? "&novo=1" : ""), 320) };
  const denovo = () => { segue(); const c = G("comeca"); K === "festa" ? c(document.body.classList.contains("liga") || !G("montei")) : c() };
  addEventListener("pointerdown", e => { if (pausado) e.stopImmediatePropagation() }, true);
  addEventListener("keydown", e => { if (e.key === "Escape" || (e.key === "p" && jogando())) { if (document.getElementById("nePonte")) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; return pausado ? segue() : pausa() } if (pausado) { e.stopImmediatePropagation(); const b = [...el.querySelectorAll("button")], i = b.indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); b[(i + (e.key === "ArrowDown" ? 1 : b.length - 1)) % b.length].focus() } } }, true);
  document.addEventListener("visibilitychange", e => { if (document.hidden && !pausado) pausa(); if (pausado) e.stopImmediatePropagation() }, true);
  document.documentElement.classList.add("k-" + K);
  function monta() { const a = document.getElementById("app"), p = document.createElement("button"), s = document.createElement("button"); p.id = "cPausa"; p.setAttribute("aria-label", "Pausar"); s.id = "cSai"; s.textContent = "Escola"; s.setAttribute("aria-label", "Voltar para a escola"); a.append(p, s);
    const para = e => e.stopPropagation(); for (const b of [p, s]) for (const n of ["pointerdown", "touchstart", "mousedown"]) b.addEventListener(n, para, { passive: true }); p.onclick = pausa; s.onclick = () => casa();
    el = document.createElement("div"); el.id = "pausa"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Pausa"); el.innerHTML = "<h2>Pausa</h2><button>Continuar</button><button>Recomeçar</button><button>Voltar para a escola</button>"; const b = el.querySelectorAll("button"); b[0].onclick = segue; b[1].onclick = denovo; b[2].onclick = () => casa(); document.body.append(el);
    setInterval(() => { const j = jogando(), f = document.getElementById("finalT"), fim = f && !f.classList.contains("off"); document.documentElement.classList.toggle("cj", j && !fim); document.documentElement.classList.toggle("cm", !j && !fim) }, 160) }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", monta) : monta();
  return { K, Q, casa, pausa, segue, joga: (id, k) => { const l = c => { try { return JSON.parse(le("ne-" + c) || "[]") } catch (e) { return [] } }; return { festa: ["torres", "lazzaro", "lipeh", "mosca"].includes(id), fuga: id !== "lipeh" || ["prince", "lazzaro", "torres"].every(x => l("sombras").includes(x)) }[k] }, get pausado() { return pausado } };
})();
