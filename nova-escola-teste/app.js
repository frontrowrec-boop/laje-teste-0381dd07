"use strict";
const $ = i => document.getElementById(i), le = (k, d = "") => { try { return localStorage.getItem(k) || d } catch (e) { return d } }, por = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } }, lista = k => { try { const f = JSON.parse(le("ne-" + k, "[]")); return Array.isArray(f) ? f : [] } catch (e) { return [] } };
const Q = new URLSearchParams(location.search), ORDEM = ["torres", "prince", "mosca", "lipeh", "lazzaro"], NOME = { torres: "Torres", prince: "PrinceTheRich", mosca: "m0sca", lipeh: "MC Lipeh", lazzaro: "Lazzaro" }, dorme = ms => new Promise(r => setTimeout(r, ms));
/* saiu versao nova? troca sozinho a pagina guardada no celular */
(() => { let indo = false; const ve = async () => { if (indo || tela === "saindo") return; try { const r = await fetch("versao.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return; const n = (await r.json()).versao, u = new URL(location.href); if (!n || n === VERSAO || u.searchParams.get("v") === n) return; indo = true; await fetch(location.pathname, { cache: "reload" }).catch(() => { }); if (tela === "noite") u.searchParams.set("noite", EU); u.searchParams.set("v", n); location.replace(u) } catch (e) { indo = false } }; setTimeout(ve, 1500); document.addEventListener("visibilitychange", () => { if (!document.hidden) ve() }) })();

/* ================= a noite ================= */
const FASES = [
  { id: "rockstar", h: "23h", rel: 23, n: "O porão", f: "Rockstar", d: "Acerte as notas e esquente o show.", ir: "jogos/porao/", c: "porao", k: "#d6330f", kg: "porao" },
  { id: "festa", h: "01h", rel: 25, n: "A festa", f: "Festa Privada", d: "Monte a mesa e lote a casa.", ir: "jogos/festa/", c: "festa", k: "#e0218c", kg: "festa" },
  { id: "sombras", h: "03h", rel: 27, n: "A fuga", f: "Sombras", d: "Apague o farol e suma.", ir: "jogos/fuga/", c: "sombras", k: "#2f86e0", kg: "fuga" },
  { id: "consequencias", h: "06h", rel: 30, n: "O recolhe", f: "Consequências do Trap", d: "Pegue o que é seu e chegue no QG.", ir: "jogos/recolhe/", c: "laje", k: "#ff9440", kg: "recolhe" }];
let EU = ARTISTAS[le("ne-personagem")] ? le("ne-personagem") : "", tela = "boot", porta = 0, vendo = 0;
const temSUV = () => ["prince", "lazzaro", "torres"].every(k => lista("sombras").includes(k)), temCabine = () => ["torres", "lazzaro", "lipeh"].every(k => lista("festa").includes(k)), temToda = () => ["torres", "prince", "lipeh"].every(k => lista("rockstar").includes(k)), temSala = () => FASES.every(f => lista(f.id).includes("mosca")), temFicha = () => !!le("ne-ficha"), temFinal = () => !!le("ne-final"), formado = () => FASES.every(f => lista(f.id).length) && temFinal();
const joga = (id, f) => ARTISTAS[id].faixas.includes(f.id) || (f.id === "sombras" && id === "lipeh" && temSUV()) || (f.id === "consequencias" && id === "torres" && temFicha());
const quemJoga = f => ORDEM.filter(x => ARTISTAS[x].faixas.includes(f.id)).sort((a, b) => (a === "mosca") - (b === "mosca"));
const arq = id => formado() && id === EU ? "Formado na Nova Escola" : ARTISTAS[id].arq;

/* ================= troca de tela ================= */
const POSE = { titulo: "titulo", menu: "menu", artista: "artista", ficha: "ficha", noite: "noite", cartao: "cartao", opcoes: "fim", creditos: "fim" }, PAI = { artista: "menu", ficha: "artista", noite: "menu", cartao: "menu", opcoes: "menu", creditos: "menu" };
let vindo = "";
function mostra(n, seg) { const de = tela; tela = n; for (const s of document.querySelectorAll(".t")) if (s.id !== "caixa") s.classList.toggle("on", s.id === n); const S = CENA.S; S.fila = [de, n].some(x => x === "artista" || x === "ficha"); S.solo = [de, n].includes("menu"); CENA.vai(POSE[n], seg === undefined ? .95 : seg); if (n !== "cartao") ICONES.para(); (AO[n] || (() => { }))(de); const f = { menu: "#ops .on", artista: "#aOk", ficha: "#fOk", noite: "#hB .bt" }[n]; if (teclas && f) setTimeout(() => { const e = document.querySelector(f); e && e.focus({ preventScroll: true }) }, 60) }
const volta = () => { if ($("caixa").classList.contains("on")) return fechaCaixa(); if (tela === "artista" && vindo === "noite") { SOM.toca("volta"); vindo = ""; return mostra("noite") } if (PAI[tela]) { SOM.toca("volta"); mostra(PAI[tela]) } };
document.querySelectorAll("[data-volta]").forEach(b => b.onclick = volta);
let teclas = matchMedia("(pointer:fine)").matches;

/* ================= artista em 3D: o video do giro ================= */
const V = document.createElement("video"); V.muted = true; V.loop = true; V.playsInline = true; V.setAttribute("playsinline", ""); V.setAttribute("muted", ""); V.preload = "auto"; let vDe = "";
function gira(id) { if (vDe === id) { V.play().catch(() => { }); return } vDe = id; CENA.video(null, ""); V.src = GIRA[id].v; V.currentTime = 0; const eu = id; const pronto = () => { if (vDe === eu) CENA.video(V, eu) }; V.addEventListener("playing", pronto, { once: true }); V.play().catch(() => { }) }
addEventListener("pointerdown", () => { if (V.src && V.paused && ["menu", "artista", "ficha"].includes(tela)) V.play().catch(() => { }) }, { passive: true });

const AO = {
  titulo() { },
  menu() { if (!EU) CENA.S.eu = "torres"; else CENA.S.eu = EU; gira(CENA.S.eu); $("euN").textContent = EU ? NOME[EU] : ""; $("euA").textContent = EU ? arq(EU) : ""; montaMenu(); SOM.musica(0, 0); CENA.S.relogio = 11 },
  artista(de) { if (de !== "ficha") { vendo = Math.max(0, ORDEM.indexOf(EU || "torres")); CENA.S.lug = vendo } pintaArtista(); SOM.musica(0, 0) },
  ficha() { pintaFicha() },
  noite(de) { if (de !== "noite") porta = vezDe(); CENA.S.porta = porta; V.pause(); capas(); pintaNoite() },
  cartao() { pintaCartao(); ICONES.liga() },
  opcoes() { pintaOpcoes() }
};

/* ================= menu ================= */
let sel = 0; const ITENS = () => { const ini = !FASES.some(f => lista(f.id).length); return [[ini ? "Começar a noite" : "Continuar a noite", () => { SOM.toca("sim"); vindo = ""; mostra(EU ? "noite" : "artista") }], ["Quem te representa", () => { SOM.toca("armario"); vindo = ""; mostra("artista") }], ["Cartão de memória", () => { SOM.toca("sim"); mostra("cartao") }], ["Opções", () => { SOM.toca("sim"); mostra("opcoes") }], ["Créditos", () => { SOM.toca("sim"); mostra("creditos") }]] };
function montaMenu() { const n = $("ops"); n.textContent = ""; ITENS().forEach(([t, f], i) => { const b = document.createElement("button"); b.className = "op ct" + (i === sel ? " on" : ""); b.textContent = t; b.onpointerenter = e => { if (e.pointerType === "mouse") aponta(i) }; b.onfocus = () => aponta(i); b.onclick = async () => { aponta(i, 1); if (!teclas) await dorme(110); f() }; n.append(b) }) }
function aponta(i, mudo) { if (i === sel) return; sel = i;[...$("ops").children].forEach((b, k) => b.classList.toggle("on", k === i)); mudo || SOM.toca("anda") }

/* ================= quem te representa ================= */
const barras = a => a.notas.map(([n, v]) => `<span>${n}</span><i style="--v:${v * 10}%;--w:${100 / v}%" role="img" aria-label="${v} de 10"></i>`).join("");
function pintaArtista() { const id = ORDEM[vendo], a = ARTISTAS[id]; $("aN").textContent = NOME[id]; $("aA").textContent = a.arq; $("aF").textContent = a.frase; $("aS").innerHTML = barras(a); $("aOk").textContent = id === EU ? "Seguir" : "Escolher"; gira(id) }
function passaArtista(n) { vendo = (vendo + n + 5) % 5; CENA.S.lug = vendo; SOM.toca("armario"); CENA.vai("artista", .62); pintaArtista() }
$("aAnt").onclick = () => passaArtista(-1); $("aProx").onclick = () => passaArtista(1); $("aFicha").onclick = () => { SOM.toca("armario"); mostra("ficha", .7) };
const escolhe = () => { const id = ORDEM[vendo], novo = EU !== id; EU = id; CENA.S.eu = id; por("ne-personagem", id); { const v = lista("vistos"); if (!v.includes(id)) { v.push(id); por("ne-vistos", JSON.stringify(v)) } } SOM.toca("sim"); if (novo) salva("Salvo no cartão"); const foi = vindo; vindo = ""; mostra("noite", 1.25); if (foi === "noite") { porta = Math.max(0, portaAnt); CENA.S.porta = porta; pintaNoite() } }; let portaAnt = 0; $("aOk").onclick = escolhe; $("fOk").onclick = escolhe;

/* ================= ficha ================= */
let aba = "arm", item = 0;
function pintaFicha() { const id = ORDEM[vendo], a = ARTISTAS[id]; $("fN").textContent = NOME[id]; $("fA").textContent = a.arq; $("fOk").textContent = "Entrar na noite com o " + ({ prince: "Prince", lipeh: "Lipeh" }[id] || NOME[id]); item = 0; poeAba() }
function poeAba() { const a = ARTISTAS[ORDEM[vendo]], c = $("fC");[...$("fAb").children].forEach(b => { b.classList.toggle("on", b.dataset.a === aba); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", b.dataset.a === aba) }); c.scrollTop = 0;
  if (aba === "arm") { c.innerHTML = `<div class="gr">${a.itens.map((t, i) => `<button data-i="${i}" aria-label="${t.nome}"${i === item ? ' class="on"' : ""}><img src="${t.f}" alt=""></button>`).join("")}</div><div class="dz" role="status"></div>`; const d = () => { const t = a.itens[item]; c.querySelector(".dz").innerHTML = `<b>${t.nome}</b><span>${t.desc}</span>` }; d(); c.querySelector(".gr").onclick = e => { const b = e.target.closest("button"); if (!b) return; item = +b.dataset.i; SOM.toca("anda"); c.querySelectorAll(".gr button").forEach((x, i) => x.classList.toggle("on", i === item)); d() } }
  else if (aba === "his") c.innerHTML = `<p>${a.hist}</p><dl><div><dt>Turno</dt><dd>${a.turno}</dd></div><div><dt>Marca</dt><dd>${a.marca}</dd></div></dl><p class="nb">Textos, notas e objetos em rascunho, a confirmar com o artista.</p>`;
  else c.innerHTML = `<div class="nt" style="gap:13px 14px;font-size:21px">${barras(a)}</div>` }
$("fAb").onclick = e => { const b = e.target.closest("button"); if (b && b.dataset.a !== aba) { aba = b.dataset.a; SOM.toca("anda"); poeAba() } };

/* ================= a noite: quatro portas ================= */
const vezDe = () => { const em = FASES.findIndex(f => f.kg === Q.get("em")); if (em >= 0 && !vezDe.x) { vezDe.x = 1; return em } const u = Q.get("de"), i = FASES.findIndex(f => f.kg === u); if (i >= 0 && !vezDe.x) { vezDe.x = 1; const p = FASES.findIndex((f, k) => k > i && joga(EU, f)); return p < 0 ? i : p } const p = FASES.findIndex(f => joga(EU, f) && !lista(f.id).includes(EU)); return p < 0 ? Math.max(0, FASES.findIndex(f => joga(EU, f))) : p };
const est = f => joga(EU, f) ? EU : quemJoga(f)[0];
function capas() { FASES.forEach((f, i) => { const q = est(f), b = "palco/capas/", v = ".webp?v=4"; CENA.poeCapa(i, b + "fundo_" + (f.c === "sombras" ? "sombras_" + q : f.c) + v, b + f.c + "_" + q + v) }) }
let relV = 23; function relogio(alvo) { const de = relV, t0 = performance.now(), eu = relogio.k = {}; const f = t => { if (relogio.k !== eu) return; const k = Math.min(1, (t - t0) / 620), q = de + (alvo - de) * (1 - (1 - k) ** 3); relV = q; const m = Math.round(q * 60) % 1440; $("rel").textContent = String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); CENA.S.relogio = q % 12; if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }
function bot(t, cl, fn, dentro) { const b = document.createElement("button"); b.className = "bt" + (cl ? " " + cl : ""); b.innerHTML = t; b.onclick = fn; (dentro || $("hB")).append(b); return b }
function pintaNoite() {
  const f = FASES[porta], pode = joga(EU, f), fez = lista(f.id).includes(EU); $("app").style.setProperty("--hc", f.k); relogio(f.rel); $("trN").innerHTML = "Trocar"; $("trF").style.backgroundImage = `url("${ARTISTAS[EU].retrato}")`; $("trocar").setAttribute("aria-label", "Trocar de artista. Agora: " + NOME[EU]);
  $("pips").innerHTML = FASES.map((x, i) => `<button data-i="${i}" style="--c:${x.k}" class="${lista(x.id).includes(EU) ? "ja " : ""}${i === porta ? "on" : ""}" aria-label="${x.h}, ${x.n}"></button>`).join("");
  $("hN").textContent = f.n; $("hF").textContent = f.f; $("hD").textContent = f.d; const q = $("hQ"); q.textContent = ""; $("hB").textContent = "";
  if (!pode) { const s = document.createElement("span"); s.textContent = `Hoje é com eles:`; q.append(s); quemJoga(f).forEach(id => { const b = document.createElement("button"); b.style.backgroundImage = `url("${ARTISTAS[id].retrato}")`; b.setAttribute("aria-label", "Entrar como " + NOME[id]); b.onclick = () => { EU = id; CENA.S.eu = id; por("ne-personagem", id); SOM.toca("armario"); capas(); pintaNoite() }; q.append(b) }) }
  if (pode) bot(fez ? "Jogar de novo" : "Entrar", "", () => entra(f, EU)); else { const id = quemJoga(f)[0]; bot("Entrar como " + NOME[id], "", () => { EU = id; por("ne-personagem", id); entra(f, id) }) }
  const ex = []; if (f.id === "rockstar" && temToda()) ex.push(["Faixa completa", () => sai("porao.html?a=" + EU + "&completa=1")]); if (f.id === "festa" && temCabine()) ex.push(["Cabine livre", () => sai("festa/index.html?a=" + (EU === "prince" ? "torres" : EU) + "&livre=1")]); if (f.id === "sombras" && temSUV() && EU !== "lipeh" && !lista("sombras").includes("lipeh")) ex.push(["Fugir com o Lipeh", () => entra(f, "lipeh")]); if (f.id === "consequencias" && temFicha() && EU !== "torres" && !lista("consequencias").includes("torres")) ex.push(["Jogar com o Torres", () => entra(f, "torres")]); if (f.id === "consequencias" && temFinal()) ex.push(["Rever o final", () => sai(f.ir + "?final=1&a=" + (joga(EU, f) ? EU : "prince"))]);
  if (ex.length) { const p = document.createElement("div"); p.className = "par"; ex.forEach(([t, g]) => bot(t, "b2", g, p)); $("hB").append(p) }
  SOM.musica(porta, 1); adianta(f) }
function passaPorta(n, abs) { const p = abs ? n : porta + n; if (p < 0 || p > 3 || p === porta) return SOM.toca("nao"); porta = p; CENA.S.porta = p; CENA.S.fila = CENA.S.solo = false; SOM.toca("anda"); CENA.vai("noite", .7); pintaNoite() }
$("nAnt").onclick = () => passaPorta(-1); $("nProx").onclick = () => passaPorta(1); $("pips").onclick = e => { const b = e.target.closest("button"); if (b && +b.dataset.i !== porta) passaPorta(+b.dataset.i, 1) };
$("trocar").onclick = () => { SOM.toca("armario"); vindo = "noite"; portaAnt = porta; mostra("artista") };
/* baixa o motor e o jogo da vez enquanto a pessoa olha a porta */
let adiantou = ""; const adianta = f => { if (adiantou === f.kg) return; adiantou = f.kg; clearTimeout(adianta.k); const net = navigator.connection; if (net && net.saveData) return; adianta.k = setTimeout(async () => { try { await DISCO.pega("jogos/motor/motor.bin" + PESO.v, PESO.motor); if (adiantou === f.kg && tela === "noite") await DISCO.pega(f.ir + "jogo.bin" + PESO[f.kg][0], PESO[f.kg][1]) } catch (e) { adiantou = "" } }, 900) };
async function sai(u) { if (tela === "saindo") return; tela = "saindo"; SOM.toca("sim"); $("preto").classList.add("on"); SOM.cala(.12); await dorme(460); location.href = u }
async function entra(f, id) { if (tela === "saindo") return; tela = "saindo"; por("ne-personagem", id); SOM.toca("porta"); SOM.musica(porta, 2); $("noite").classList.remove("on"); CENA.S.fila = false; CENA.vai("entra", 1.0); await dorme(640); $("preto").classList.add("on"); SOM.cala(.16); await dorme(480); location.href = f.ir + "?a=" + id }

/* ================= cartao de memoria ================= */
const CENAS = [["festa", "Do porão para a festa", "ponte/festa.mp4?v=1", () => lista("rockstar").length, [[4.4, 6.45, "Festa privada. Chegou o endereço."], [6.75, 8.4, "O Prince foi buscar o carro."]]], ["fuga", "Da festa para a fuga", "ponte/fuga.mp4?v=17", () => lista("festa").length, [[2.15, 3.6, "Isso aí não é farol."], [5.2, 6.95, "O Prince já tá no carro."]]], ["fumaca", "A viela", "jogos/fumaca.mp4?v=1", () => lista("sombras").length, [[0.5, 1.9, "A sirene foi embora."], [2.15, 6, "<b>Torres</b> Vou na frente. Encontro vocês no QG."], [8.9, 11.25, "<b>Prince</b> Esse aqui é dos fortes."]]]];
const PECAS = () => [["fita", "Rockstar inteira", "A faixa completa, com o clipe do porão.", temToda, "Ouvir", () => sai("porao.html?a=" + (EU || "torres") + "&completa=1")], ["disco", "Cabine livre", "A mesa da festa sem regra nenhuma. Troque a voz na hora.", temCabine, "Abrir a cabine", () => sai("festa/index.html?a=" + (!EU || EU === "prince" ? "torres" : EU) + "&livre=1")], ["chave", "A chave do cupê", "O Lipeh entrou na fuga, com carro próprio.", temSUV, "Fugir com o Lipeh", () => sai("jogos/fuga/?a=lipeh")], ["foto", "A foto da laje", "Os cinco no nascer do sol. Quem tirou foi você.", temFinal, "Rever o final", () => sai("jogos/recolhe/?final=1&a=" + (EU || "prince"))], ["ficha", "Ficha de pixel", "Sobrou uma ficha no chão da laje. O Torres entrou n'O Recolhe.", temFicha, "Jogar com o Torres", () => sai("jogos/recolhe/?a=torres")], ["mesa", "Sala do produtor", "Os beats da noite, sem voz.", temSala, "Entrar na sala", () => sai("sala.html")]];
let peca = -1;
function pintaCartao() { const p = PECAS(), n = p.filter(x => x[3]()).length, feitas = FASES.reduce((s, f) => s + lista(f.id).filter(x => ARTISTAS[x]).length, 0); $("cL").textContent = n + " de 6 blocos"; $("cF").textContent = feitas + (feitas === 1 ? " fase feita" : " fases feitas"); ICONES.limpa(); const s = $("cS"); s.textContent = ""; if (peca < 0 || !p[peca][3]()) peca = p.findIndex(x => x[3]());
  p.forEach((x, i) => { const b = document.createElement("button"), on = x[3](); b.className = "slot" + (on ? i === peca ? " on" : "" : " vz"); b.setAttribute("aria-label", on ? x[1] : "Bloco vazio"); b.disabled = !on; if (on) { const c = document.createElement("canvas"); b.append(c); ICONES.poe(c, x[0]); b.onclick = () => { peca = i; SOM.toca("anda");[...s.children].forEach((q, k) => q.classList.toggle("on", k === i)); mostraPeca() } } s.append(b) }); mostraPeca();
  const c = $("cC"); c.textContent = ""; for (const [id, t, u, tem, leg] of CENAS) { const b = document.createElement("button"), on = !!tem(); b.className = on ? "" : "vz"; b.disabled = !on; b.innerHTML = `<i${on ? ` style="background-image:url(cena/m_${id}.webp)"` : ""}></i>${on ? t : "Vazio"}`; b.onclick = () => { SOM.toca("sim"); SOM.cala(.1); nePonte({ src: u, leg, fim: () => SOM.musica(0, 0) }) }; c.append(b) } }
function mostraPeca() { const d = $("cD"), p = PECAS()[peca]; if (!p) { d.innerHTML = "<p>Nada guardado ainda. O que você achar durante a noite aparece aqui.</p>"; return } d.innerHTML = `<b>${p[1]}</b><p>${p[2]}</p>`; bot(p[4], "", p[5], d) }

/* ================= opcoes ================= */
const VOLS = [["Alta", 1], ["Baixa", .4], ["Desligada", 0]];
function pintaOpcoes() { const o = $("oL"); o.textContent = ""; const li = (t, v, f, cl = "") => { const b = document.createElement("button"); b.className = "li " + cl; b.innerHTML = `${t}<span>${v}</span>`; b.onclick = f; o.append(b) }; let i = +le("ne-op-som", "0"); li("Música do menu", VOLS[i][0], () => { i = (i + 1) % 3; por("ne-op-som", i); SOM.vol = VOLS[i][1]; SOM.toca("anda"); pintaOpcoes() });
  if (navigator.vibrate) li("Vibração", le("ne-op-vib") === "0" ? "Desligada" : "Ligada", () => { const d = le("ne-op-vib") === "0"; por("ne-op-vib", d ? "1" : "0"); if (d) navigator.vibrate(40); SOM.toca("anda"); pintaOpcoes() });
  const e = document.documentElement; if (e.requestFullscreen && !matchMedia("(display-mode:standalone)").matches) li("Tela cheia", document.fullscreenElement ? "Ligada" : "Desligada", () => { SOM.toca("anda"); (document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen()).then(() => setTimeout(pintaOpcoes, 80)).catch(() => { }) });
  li("Rever a abertura", "", () => { SOM.toca("sim"); mostra("titulo", 1.6) }); li("Apagar o progresso", "", () => pergunta("Apagar tudo o que você já fez? Isso não tem volta.", "Apagar", () => { ["rockstar", "festa", "sombras", "consequencias", "cabine", "ficha", "final", "vistos", "personagem", "festa-montei", "fuga-sabe", "cena-fumaca"].forEach(k => { try { localStorage.removeItem("ne-" + k) } catch (x) { } }); EU = ""; sel = 0; peca = -1; salva("Cartão limpo"); mostra("menu") }), "pg") }
let sim = null; function pergunta(t, b, f) { SOM.toca("nao"); $("bxT").textContent = t; $("bxS").textContent = b; sim = f; $("caixa").classList.add("on"); $("bxN").focus({ preventScroll: true }) } const fechaCaixa = () => { SOM.toca("volta"); $("caixa").classList.remove("on") }; $("bxN").onclick = fechaCaixa; $("bxS").onclick = () => { $("caixa").classList.remove("on"); SOM.toca("sim"); sim && sim() };
async function salva(fim) { const e = $("salva"); $("svT").textContent = "Salvando"; e.className = "on g"; await dorme(1100); $("svT").textContent = fim; e.className = "on"; SOM.toca("salvou"); await dorme(1500); e.className = "" }

/* ================= dedo e teclado ================= */
{ let x0 = null, y0 = 0; const a = $("app"); a.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }, { passive: true }); a.addEventListener("touchend", e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0, v = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(d) < 46 || Math.abs(v) > Math.abs(d)) return; if (tela === "artista") passaArtista(d < 0 ? 1 : -1); if (tela === "noite") passaPorta(d < 0 ? 1 : -1) }) }
addEventListener("keydown", e => { teclas = true; const k = e.key; if (tela === "titulo") { if (k === "Enter" || k === " ") { e.preventDefault(); comeca() } return } if (k === "Escape" || k === "Backspace") { e.preventDefault(); return volta() } if ($("caixa").classList.contains("on")) return;
  if (tela === "menu" && (k === "ArrowDown" || k === "ArrowUp")) { e.preventDefault(); const n = $("ops").children.length, i = (sel + (k === "ArrowDown" ? 1 : n - 1)) % n; $("ops").children[i].focus({ preventScroll: true }) }
  if (tela === "artista" || tela === "noite") { const d = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); tela === "artista" ? passaArtista(d) : passaPorta(d); setTimeout(() => { const b = document.querySelector(tela === "artista" ? "#aOk" : "#hB .bt"); b && b.focus({ preventScroll: true }) }, 20) } }
  if (["cartao", "opcoes"].includes(tela) && (k === "ArrowDown" || k === "ArrowUp")) { e.preventDefault(); const l = [...$(tela).querySelectorAll(".mio button:not(:disabled)")], i = l.indexOf(document.activeElement); const p = l[(i + (k === "ArrowDown" ? 1 : l.length - 1)) % l.length]; p && p.focus() } });
addEventListener("contextmenu", e => e.preventDefault());

/* ================= ligar ================= */
let comecou = false; async function comeca() { if (comecou || tela !== "titulo") return; comecou = true; SOM.abre(); SOM.vol = VOLS[+le("ne-op-som", "0")][1]; SOM.toca("comeca"); $("titulo").classList.remove("on"); tela = "entrando"; CENA.S.solo = true; CENA.S.eu = EU || "torres"; gira(CENA.S.eu); SOM.musica(0, 0); CENA.S.lug = 0; await CENA.vai("menu", 2.3, "porta"); mostra("menu", 0); comecou = false }
$("titulo").onclick = comeca; addEventListener("pointerdown", () => { if (tela !== "titulo" && tela !== "boot") SOM.abre() }, { passive: true });
(async () => {
  const direto = Q.get("noite") || ((Q.has("de") || Q.has("em")) && EU); if (direto && ARTISTAS[direto]) { EU = direto; por("ne-personagem", EU) } const t0 = performance.now();
  try { CENA.v = "?v=92cdcdfe"; await CENA.abre($("cena"), "cena/", p => $("bB").style.transform = `scaleX(${p})`) } catch (e) { console.error(e); $("falha").style.display = "block"; $("flT").textContent = "A escola não abriu neste aparelho. Motivo: " + String(e && e.message || e).slice(0, 140); return }
  CENA.S.eu = EU || "torres"; for (const id of ORDEM) CENA.poeGente(id, GIRA[id] && ARTISTAS[id].palco, GIRA[id]); $("bB").style.transform = "scaleX(1)"; if (document.fonts) await Promise.race([document.fonts.ready, dorme(1200)]);
  if (direto) { mostra("noite", 0); $("boot").classList.remove("on"); if (Q.get("novo")) salva("Salvo no cartão"); history.replaceState(null, "", location.pathname) ; const liga = () => { SOM.abre(); SOM.vol = VOLS[+le("ne-op-som", "0")][1]; if (tela === "noite") SOM.musica(porta, 1); removeEventListener("pointerdown", liga) }; addEventListener("pointerdown", liga); return }
  CENA.vai("rua", 0); await dorme(Math.max(0, 2300 - (performance.now() - t0))); $("boot").classList.remove("on"); tela = "titulo"; CENA.vai("titulo", 3.2); await dorme(700); if (tela === "titulo") $("titulo").classList.add("on") })();
/* voltou pelo botao do celular: a pagina pode vir congelada, com a tela preta */
addEventListener("pageshow", e => { if (e.persisted) location.reload() });
