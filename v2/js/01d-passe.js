// Passes: planilhas em ordem fixa, sem sorte nenhuma, com cada casa à mostra antes de pagar. Só dados e contas, como em 01b.
// Passe Mercenário (padrao no código): entra no lugar do sorteio quando a plataforma não deixa a conta sortear. Uma planilha para cada altar.
// Os prêmios dele já vêm definidos e ninguém escolhe nada.
// Passe Herói (premium no código): comprado por planilha, vale em qualquer conta. Anda com as mesmas velas, dá tudo em dobro e é o único com escolhas.
(function (G) {
'use strict';
const BT = G.BT, CL = BT.ORDEM;

/* casas: tamanho da planilha. cada4: de quantas em quantas casas vem uma 4★. meio: onde fica a arma de 5★ do Passe Herói. */
BT.PASSES = {
  povos: { id: 'povos', casas: 80, cada4: 8 },
  acos: { id: 'acos', casas: 70, cada4: 7 },
  premium: { id: 'premium', casas: 80, cada4: 4, meio: 40, reais: 29.9, robux: 599 }
};
BT.FRENTE = 10;                                        // planilhas à frente que dá para olhar

/* ───────── Ordem dos prêmios ───────── */
// 5★ do Passe Mercenário: começa pela estação em que a pessoa entrou e segue as outras. Nas armas são três por estação, uma de cada classe.
BT.filaDe = (alt, i0) => BT.ESTACOES.flatMap((_, k) => BT.ESTACOES[(i0 + k) % BT.ESTACOES.length][alt + '5']);
// 4★: troca de classe e de desenho a cada casa.
const D4 = Object.keys(BT.ACOS).filter(k => BT.ACOS[k].raro === 4), arma4 = (volta, i) => D4[(volta + 2 * i) % D4.length] + '_' + CL[i % CL.length];
const FILA4 = { povos: BT.todos('povos', 4), acos: D4.flatMap((_, r) => CL.map((c, i) => arma4(r, i))) };
const FILA = [1, 2, 1, 3, 1, 2, 1];                    // materiais entre uma 4★ e outra no Passe Mercenário
const material = (alt, raro) => Object.keys(BT.MATERIAIS).find(k => { const m = BT.MATERIAIS[k]; return m.raro === raro && (!m.alt || m.alt === alt); });
const filaDoPasse = (pf, alt, est) => pf.sorte[alt].trilha.fila || BT.filaDe(alt, est.i);

/* A arma desejada do Passe Herói. Quem ainda não escolheu fica com a que está em destaque para a classe em uso. */
BT.desejada = (pf, est) => pf.passe.arma || BT.ESTACOES[pf.passe.inicio == null ? est.i : pf.passe.inicio].acos5[Math.max(0, CL.indexOf(pf.heroi))];

const padrao = (pf, alt, v, est) => {
  const P = BT.PASSES[alt], t = pf.sorte[alt].trilha, F = filaDoPasse(pf, alt, est), Q = t.quatro && v === Math.floor(t.n / P.casas) ? t.quatro : FILA4[alt], n4 = P.casas / P.cada4 - 1, L = [];
  for (let k = 1; k <= P.casas; k++) L.push(k === P.casas ? { alt, id: F[v % F.length], raro: 5 } : k % P.cada4 === 0 ? { alt, id: Q[(k / P.cada4 - 1 + v * n4) % Q.length], raro: 4 } : { alt, id: material(alt, FILA[k % P.cada4 - 1]), raro: FILA[k % P.cada4 - 1] });
  return L;
};
/* Passe Herói: o dobro exato de uma planilha do Passe Mercenário. Duas 5★ (arma no meio, povo no fim), dezoito 4★ (nove armas e nove povos) e o dobro de cada material.
   As armas, tanto as de 5★ quanto as de 4★, seguem sempre a mesma ordem: Campeão, Cavaleiro, Alma e a desejada. */
const premium = (pf, v, est) => {
  const P = BT.PASSES.premium, p = pf.passe, N = BT.ESTACOES.length, i0 = p.inicio == null ? est.i : p.inicio, E = k => BT.ESTACOES[(i0 + k) % N], quer = BT.desejada(pf, est), iq = CL.indexOf(BT.ARMAS[quer].classe), L = []; let a = v * 9, b = v * 9, arma = true;
  for (let k = 1; k <= P.casas; k++) {
    if (k === P.meio) L.push({ alt: 'acos', id: v % 4 < 3 ? E(Math.floor(v / 4)).acos5[v % 4] : quer, raro: 5, vez: v % 4 });
    else if (k === P.casas) L.push({ alt: 'povos', id: p.povo || E(v).povos5[0], raro: 5 });
    else if (k % P.cada4 === 0) { if (arma) { const s = a % 4, r = Math.floor(a++ / 4); L.push({ alt: 'acos', id: s < 3 ? arma4(r, s) : arma4(r + 3, iq), raro: 4, vez: s }); } else L.push({ alt: 'povos', id: FILA4.povos[b++ % FILA4.povos.length], raro: 4 }); arma = !arma; }
    else { const j = k % P.cada4, alt = j === 1 ? 'acos' : 'povos'; L.push(j === 2 ? { alt, id: material(alt, 3), raro: 3 } : { alt, id: material(alt, 2), raro: 2, junto: { id: material(alt, 1), q: 2 } }); }
  }
  return L;
};
// Tudo que há na planilha v (a primeira é a 0). É esta lista que a tela mostra e é dela que a vela tira o prêmio.
BT.planilha = (pf, qual, v, est) => (qual === 'premium' ? premium(pf, v, est) : padrao(pf, qual, v, est)).map((q, i) => (q.casa = i + 1, q));

/* ───────── Andar ───────── */
const estado = (pf, qual) => qual === 'premium' ? pf.passe : pf.sorte[qual].trilha;
BT.andamento = (pf, qual) => { const c = BT.PASSES[qual].casas, n = estado(pf, qual).n; return { n, v: Math.floor(n / c), feitas: n % c, casas: c, pagas: qual === 'premium' ? pf.passe.pagas : Infinity, cabe: qual === 'premium' ? pf.passe.pagas * c - n : Infinity }; };
// A primeira vela ou a primeira compra prende a ordem: ela não muda mais quando a estação troca.
const firma = (pf, qual, est) => { if (qual !== 'premium') { const t = pf.sorte[qual].trilha; if (!t.fila) t.fila = BT.filaDe(qual, est.i); return; } const p = pf.passe; if (!p.arma) p.arma = BT.desejada(pf, est); if (p.inicio == null) p.inicio = est.i; };
// Cobra e anda q casas. Devolve null, sem cobrar nada, se faltar moeda ou se a planilha do Passe Herói ainda não foi comprada.
BT.avanca = (pf, qual, q, o) => {
  const c = BT.custo(pf, q), z = estado(pf, qual), P = BT.PASSES[qual], R = []; if (c.ambar > pf.ambar || q > BT.andamento(pf, qual).cabe) return null; firma(pf, qual, o.estacao); pf.velas -= c.velas; pf.ambar -= c.ambar;
  for (let i = 0; i < q; i++) {
    const x = BT.planilha(pf, qual, Math.floor(z.n / P.casas), o.estacao)[z.n % P.casas], t = qual === 'premium' ? 2 : 1; z.n++; if (t === 1 && z.n % P.casas === 0) z.quatro = null;
    const r = Object.assign({ id: x.id, raro: x.raro, alt: x.alt, dest: true, n: x.casa, trilha: t }, BT.recebe(pf, x.alt, x.id, x.raro));
    if (x.junto) { let b = 0, m = 0; for (let k = 0; k < x.junto.q; k++) { const y = BT.recebe(pf, x.alt, x.junto.id, 1); b += y.brasas; m += y.mat; } r.brasas += b; r.junto = Object.assign({ mat: m }, x.junto); }
    R.push(r); pf.hist.unshift({ a: x.alt, id: x.id, r: x.raro, n: x.casa, q: o.agora || 0, t });
  }
  if (pf.hist.length > 300) pf.hist.length = 300; return R;
};

/* ───────── Escolhas ───────── */
// Só no Passe Herói. O povo preferido fecha todas as planilhas que ainda não chegaram lá. Sem preferência, os quatro se revezam.
BT.preferePovo = (pf, id) => { if (id && !(BT.POVOS[id] && BT.POVOS[id].raro === 5)) return false; pf.passe.povo = id || null; return true; };
BT.desejaArma = (pf, id) => { if (!(BT.ARMAS[id] && BT.ARMAS[id].raro === 5)) return false; pf.passe.arma = id; return true; };

/* ───────── Compra ─────────
   Como o prêmio está à vista e não há sorte, no Roblox isto é um produto comum: funciona com ArePaidRandomItemsRestricted ligado ou desligado. */
BT.podeComprarPasse = pf => { const a = BT.andamento(pf, 'premium'); return a.pagas - a.v <= BT.FRENTE; };
BT.compraPasse = (pf, est) => { if (!BT.podeComprarPasse(pf)) return 0; firma(pf, 'premium', est); pf.gasto = Math.round((pf.gasto + BT.PASSES.premium.reais) * 100) / 100; return ++pf.passe.pagas; };

// Confere o que veio do navegador: só passam peças que existem e, no Passe Mercenário, só uma das ordens definidas aqui.
// A exceção é a troca anotada na conversão de um perfil antigo (01b): desfeita, a fila tem de voltar a ser uma dessas ordens.
const oficial = (alt, F, q) => { if (!Array.isArray(F)) return false; F = [...F]; if (q) [F[q[0]], F[q[1]]] = [F[q[1]], F[q[0]]]; return BT.ESTACOES.some((_, i) => BT.filaDe(alt, i).join() === F.join()); };
BT.arrumaPasse = (pf, int) => {
  const p = pf.passe, C = BT.PASSES.premium.casas, pagas = int(p.pagas, 0, 9999), ini = p.inicio == null ? null : int(p.inicio, 0, BT.ESTACOES.length - 1);
  pf.passe = { n: int(p.n, 0, pagas * C), pagas, inicio: ini, povo: BT.POVOS[p.povo] && BT.POVOS[p.povo].raro === 5 ? p.povo : null, arma: BT.ARMAS[p.arma] && BT.ARMAS[p.arma].raro === 5 ? p.arma : null };
  for (const a in BT.ALTARES) { const t = pf.sorte[a] && pf.sorte[a].trilha; if (!t || typeof t !== 'object') continue; const q = t.troca, z = BT.filaDe(a, 0).length; if (!(Array.isArray(q) && q.length === 2 && q.every(v => Number.isInteger(v) && v >= 0 && v < z))) delete t.troca; if (!oficial(a, t.fila, t.troca)) { t.fila = null; delete t.troca; } if (!Array.isArray(t.quatro) || !t.quatro.length || t.quatro.some(id => { const q = BT.premio(a, id); return !q || q.raro !== 4; })) t.quatro = null; delete t.alvo; }
};
})(typeof window !== 'undefined' ? window : globalThis);
