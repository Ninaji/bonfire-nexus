// Passes: tabelas em ordem fixa, sem sorte nenhuma, com cada casa à mostra antes de pagar. Só dados e contas, como em 01b.
// Passe Mercenário (padrao no código): entra no lugar do sorteio quando a plataforma não deixa a conta sortear. Anda com velas, tem uma tabela para cada altar e ninguém escolhe nada.
// Passe Herói (premium no código): passe de batalha. A pessoa paga uma vez e joga para abrir as casas. São dez tabelas: cinco terminam com o herói escolhido e cinco com a arma. Depois delas só vem material.
(function (G) {
'use strict';
const BT = G.BT, CL = BT.ORDEM;

/* casas: tamanho da tabela. cada4: de quantas em quantas casas vem uma 4★.
   garantias: quanto custa o Passe Herói, contado em garantias de 5★ do sorteio (90 velas cada) compradas no pacote maior. São dez peças de 5★ pelo preço de cinco garantias. */
BT.PASSES = {
  povos: { id: 'povos', casas: 80, cada4: 8 },
  acos: { id: 'acos', casas: 70, cada4: 7 },
  premium: { id: 'premium', casas: 40, cada4: 4, tabelas: 10, garantias: 5, reais: 586.9, robux: 11799 }
};
BT.FRENTE = 10;                                        // tabelas à frente que dá para olhar

/* ───────── Ordem dos prêmios ───────── */
// 5★ do Passe Mercenário: começa pela estação em que a pessoa entrou e segue as outras, até passar por todas. Nas armas são três por estação, uma de cada classe.
BT.filaDe = (alt, i0) => Array.from({ length: BT.todos(alt, 5).length / BT.ESTACOES[0][alt + '5'].length }, (_, k) => BT.ESTACOES[(i0 + k) % BT.ESTACOES.length][alt + '5']).flat();
// 4★: Campeão, Cavaleiro, Alma e de novo, trocando de povo ou de desenho a cada casa.
const D4 = { povos: Object.keys(BT.POVOS).filter(k => BT.POVOS[k].raro === 4), acos: Object.keys(BT.ACOS).filter(k => BT.ACOS[k].raro === 4) };
const quatro = (alt, n) => { const i = n % CL.length, D = D4[alt]; return D[(Math.floor(n / CL.length) + 2 * i) % D.length] + '_' + CL[i]; };
const FILA4 = { povos: BT.todos('povos', 4).map((_, n) => quatro('povos', n)), acos: BT.todos('acos', 4).map((_, n) => quatro('acos', n)) };
const FILA = [1, 2, 1, 3, 1, 2, 1];                    // materiais entre uma 4★ e outra no Passe Mercenário
const material = (alt, raro) => Object.keys(BT.MATERIAIS).find(k => { const m = BT.MATERIAIS[k]; return m.raro === raro && (!m.alt || m.alt === alt); });
const filaDoPasse = (pf, alt, est) => pf.sorte[alt].trilha.fila || BT.filaDe(alt, est.i);

const padrao = (pf, alt, v, est) => {
  const P = BT.PASSES[alt], t = pf.sorte[alt].trilha, F = filaDoPasse(pf, alt, est), Q = t.quatro && v === Math.floor(t.n / P.casas) ? t.quatro : FILA4[alt], n4 = P.casas / P.cada4 - 1, L = [];
  for (let k = 1; k <= P.casas; k++) L.push(k === P.casas ? { alt, id: F[v % F.length], raro: 5 } : k % P.cada4 === 0 ? { alt, id: Q[(k / P.cada4 - 1 + v * n4) % Q.length], raro: 4 } : { alt, id: material(alt, FILA[k % P.cada4 - 1]), raro: FILA[k % P.cada4 - 1] });
  return L;
};
/* O herói e a arma do Passe Herói. Enquanto a pessoa não escolhe, a tela mostra o destaque da estação. */
BT.doPasse = (pf, est) => { const p = pf.passe, heroi = p.heroi || est.povos5[0]; return { heroi, arma: p.arma || est.acos5[CL.indexOf(BT.PERSONAGENS[heroi].classe)] }; };
/* Passe Herói: tudo que há numa tabela do Passe Mercenário, na metade das casas. Uma 5★ no fim (herói nas ímpares, arma nas pares), nove 4★ alternando arma e personagem, uma de cada classe por vez, e os materiais.
   Só a última casa depende da escolha: o resto é igual para todo mundo, e trocar de herói nunca muda uma casa já aberta. Da tabela 11 em diante não passa de 3★. */
const heroi = (pf, v, est) => {
  const P = BT.PASSES.premium, q = BT.doPasse(pf, est), extra = v >= P.tabelas, m3 = material('povos', 3), L = [];
  for (let k = 1; k <= P.casas; k++) {
    const j = k % P.cada4, alt = j === 1 ? 'acos' : 'povos', g = v * (P.casas / P.cada4 - 1) + k / P.cada4 - 1;
    if (k === P.casas) L.push(extra ? { alt, id: m3, raro: 3, junto: { id: m3, q: 4 } } : v % 2 ? { alt: 'acos', id: q.arma, raro: 5 } : { alt: 'povos', id: q.heroi, raro: 5 });
    else if (j === 0) L.push(extra ? { alt, id: m3, raro: 3 } : { alt: g % 2 ? 'povos' : 'acos', id: quatro(g % 2 ? 'povos' : 'acos', g >> 1), raro: 4 });
    else L.push(j === 2 ? { alt, id: m3, raro: 3 } : { alt, id: material(alt, 2), raro: 2, junto: { id: material(alt, 1), q: 2 } });
  }
  return L;
};
// Tudo que há na tabela v (a primeira é a 0). É esta lista que a tela mostra e é dela que sai o prêmio.
BT.planilha = (pf, qual, v, est) => (qual === 'premium' ? heroi(pf, v, est) : padrao(pf, qual, v, est)).map((q, i) => (q.casa = i + 1, q));

/* ───────── Andar ───────── */
// Passo só se ganha jogando: 2, 3 ou 4 por vitória, conforme o grau, e 1 ou 2 para quem cai depois de vencer algum andar. Quem ainda não comprou o passe também guarda.
BT.passosDaIda = (run, inicio) => Math.ceil(BT.ambarDaIda(run, inicio) / 80);
const estado = (pf, qual) => qual === 'premium' ? pf.passe : pf.sorte[qual].trilha;
// cabe: quantas casas dá para abrir agora sem comprar mais nada. No Mercenário quem limita é o saldo.
BT.andamento = (pf, qual) => { const c = BT.PASSES[qual].casas, n = estado(pf, qual).n, p = pf.passe; return { n, v: Math.floor(n / c), feitas: n % c, casas: c, pago: qual !== 'premium' || !!p.pago, cabe: qual !== 'premium' ? Infinity : p.pago ? p.passos : 0 }; };
// A primeira casa prende a ordem: ela não muda mais quando a estação troca.
const firma = (pf, qual, est) => { if (qual === 'premium') Object.assign(pf.passe, BT.doPasse(pf, est)); else { const t = pf.sorte[qual].trilha; if (!t.fila) t.fila = BT.filaDe(qual, est.i); } };
// Abre q casas: o Mercenário cobra velas, o Herói gasta passos. Devolve null, sem mexer em nada, se faltar moeda, passo ou o próprio passe.
BT.avanca = (pf, qual, q, o) => {
  const prem = qual === 'premium', c = BT.custo(pf, q), z = estado(pf, qual), P = BT.PASSES[qual], R = []; if (prem ? q > BT.andamento(pf, qual).cabe : c.ambar > pf.ambar) return null; firma(pf, qual, o.estacao); if (prem) z.passos -= q; else { pf.velas -= c.velas; pf.ambar -= c.ambar; }
  for (let i = 0; i < q; i++) {
    const v = Math.floor(z.n / P.casas), x = BT.planilha(pf, qual, v, o.estacao)[z.n % P.casas], t = prem ? 2 : 1; z.n++; if (prem) { if (x.raro === 5) z.veio[v] = x.id; } else if (z.n % P.casas === 0) z.quatro = null;
    const r = Object.assign({ id: x.id, raro: x.raro, alt: x.alt, dest: true, n: x.casa, trilha: t }, BT.recebe(pf, x.alt, x.id, x.raro));
    if (x.junto) { let b = 0, m = 0; for (let k = 0; k < x.junto.q; k++) { const y = BT.recebe(pf, x.alt, x.junto.id); b += y.brasas; m += y.mat; } r.brasas += b; r.junto = Object.assign({ mat: m }, x.junto); }
    R.push(r); pf.hist.unshift({ a: x.alt, id: x.id, r: x.raro, n: x.casa, q: o.agora || 0, t });
  }
  if (pf.hist.length > 300) pf.hist.length = 300; return R;
};

/* ───────── Escolha e trava ─────────
   Só no Passe Herói. Comprar o passe trava o herói e a arma até o banner de herói do sorteio acabar. Depois disso dá para trocar, e a troca trava de novo até o fim do banner da vez. */
BT.travado = (pf, est) => !!pf.passe.pago && pf.passe.trava === est.abs;
BT.escolhePasse = (pf, o, est) => {
  const p = pf.passe, h = o.heroi || p.heroi, a = o.arma || p.arma, cinco = (T, id) => !id || !!T[id] && T[id].raro === 5; if (BT.travado(pf, est) || !cinco(BT.PERSONAGENS, h) || !cinco(BT.ARMAS, a) || p.pago && !(h && a)) return false;
  p.heroi = h || null; p.arma = a || null; if (p.pago) p.trava = est.abs; return true;
};

/* ───────── Compra ─────────
   Uma vez só, e exige as duas escolhas feitas. Como o prêmio está à vista e não há sorte, no Roblox isto é um produto comum: funciona com ArePaidRandomItemsRestricted ligado ou desligado. */
BT.compraPasse = (pf, est) => { const p = pf.passe; if (p.pago || !p.heroi || !p.arma) return false; p.pago = 1; p.trava = est.abs; pf.gasto = Math.round((pf.gasto + BT.PASSES.premium.reais) * 100) / 100; return true; };

// Confere o que veio do navegador: só passam peças que existem e, no Passe Mercenário, só uma das ordens definidas aqui.
// A exceção é a troca anotada na conversão de um perfil antigo (01b): desfeita, a fila tem de voltar a ser uma dessas ordens.
const oficial = (alt, F, q) => { if (!Array.isArray(F)) return false; F = [...F]; if (q) [F[q[0]], F[q[1]]] = [F[q[1]], F[q[0]]]; return BT.ESTACOES.some((_, i) => BT.filaDe(alt, i).join() === F.join()); };
BT.arrumaPasse = (pf, int) => {
  const p = pf.passe, P = BT.PASSES.premium, cinco = (T, id) => T[id] && T[id].raro === 5 ? id : null, pago = p.pago ? 1 : 0, n = pago ? int(p.n, 0, 1e6) : 0, V = Array.isArray(p.veio) ? p.veio : [];
  // veio guarda a 5★ que saiu de cada tabela pronta: a escolha pode ter mudado desde então.
  pf.passe = { pago, n, passos: int(p.passos, 0, 1e6), heroi: cinco(BT.PERSONAGENS, p.heroi), arma: cinco(BT.ARMAS, p.arma), trava: pago && Number.isInteger(p.trava) ? p.trava : null, veio: Array.from({ length: Math.min(P.tabelas, Math.floor(n / P.casas)) }, (_, i) => cinco(BT.PERSONAGENS, V[i]) || cinco(BT.ARMAS, V[i])) };
  for (const a in BT.ALTARES) { const t = pf.sorte[a] && pf.sorte[a].trilha; if (!t || typeof t !== 'object') continue; const q = t.troca, z = BT.filaDe(a, 0).length; if (!(Array.isArray(q) && q.length === 2 && q.every(v => Number.isInteger(v) && v >= 0 && v < z))) delete t.troca; if (!oficial(a, t.fila, t.troca)) { t.fila = null; delete t.troca; } if (!Array.isArray(t.quatro) || !t.quatro.length || t.quatro.some(id => { const q = BT.premio(a, id); return !q || q.raro !== 4; })) t.quatro = null; delete t.alvo; }
};
})(typeof window !== 'undefined' ? window : globalThis);
