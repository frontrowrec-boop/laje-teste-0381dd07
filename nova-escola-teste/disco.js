/* Guarda no aparelho o que e pesado (motor e jogos), para baixar uma vez so. DISCO.pega(url, total, conta) -> Uint8Array */
const DISCO = (() => {
  const NOME = "nova-escola-1", abre = () => window.caches ? caches.open(NOME).catch(() => null) : Promise.resolve(null), indo = {};
  const limpa = async (c, u) => { /* apaga a versao velha do mesmo arquivo */ const a = new URL(u, location.href); for (const k of await c.keys()) { const b = new URL(k.url); if (b.pathname === a.pathname && b.search !== a.search) await c.delete(k) } };
  function pega(u, total = 0, conta) {
    const x = new URL(u, location.href).href; if (indo[x]) { conta && indo[x].f.push(conta); return indo[x].p } const f = conta ? [conta] : [], diz = n => f.forEach(q => q(n));
    const p = (async () => {
      const c = await abre(); if (c) { const r = await c.match(x).catch(() => null); if (r) { const b = new Uint8Array(await r.arrayBuffer()); if (!total || b.length === total) { diz(1); return b } await c.delete(x) } }
      let r, e0; for (let t = 0; t < 3; t++) { try { r = await fetch(x); if (r.ok) break; e0 = Error(u.split("/").pop() + " deu " + r.status) } catch (e) { e0 = e } r = null; await new Promise(k => setTimeout(k, 700 * (t + 1))) } if (!r) throw e0;
      let o; if (!r.body || !r.body.getReader) o = new Uint8Array(await r.arrayBuffer()); else { const l = r.body.getReader(), ps = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; ps.push(value); n += value.length; total && diz(Math.min(.999, n / total)) } o = new Uint8Array(n); let k = 0; for (const q of ps) { o.set(q, k); k += q.length } }
      if (c) try { await limpa(c, x); await c.put(x, new Response(o.slice(0).buffer, { headers: { "Content-Type": "application/octet-stream" } })) } catch (e) { } diz(1); return o
    })(); indo[x] = { p, f }; p.catch(() => { }).finally(() => { delete indo[x] }); return p }
  return { pega, tem: async u => { const c = await abre(); return !!(c && await c.match(new URL(u, location.href).href).catch(() => null)) } };
})();
