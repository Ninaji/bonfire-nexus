// Passes na tela: a planilha com o prêmio desenhado em cada casa, as dez planilhas à frente, as escolhas e a compra de mentira do Passe Herói.
// Nomes: Passe Mercenário é o de cada altar (povos, acos), sem compra. Passe Herói é o comprado por planilha (premium no código).
// As contas ficam em 01d-passe. A lista desenhada aqui é a mesma de onde a vela tira o prêmio, por isso o que se vê é o que se recebe.
(function (G) {
'use strict';
const BT = G.BT, { lim } = BT, t = BT.T, { mil, f, cria } = BT.UI, ic = BT.icone, { X, FALAS, CURTO, nv, estr, reais, lista } = BT.ALT, P = BT.Altar.prototype;

const Y = {
  plan: ['Planilha {n}', 'Sheet {n}'], planP: ['Passe Herói, planilha {n}', 'Hero Pass, sheet {n}'], casas: ['{n} de {t} casas', '{n} of {t} squares'], casa: ['Casa {n}', 'Square {n}'], daqui: ['começa daqui a {n}', 'starts in {n}'], fechada: ['fechada', 'locked'], feita: ['já veio', 'already yours'], falta: ['daqui a {n}', 'in {n}'], ja: ['é a próxima', 'is next'],
  fechou: ['Passe Mercenário:', 'Mercenary Pass:'], fechouT: ['as mesmas peças do sorteio, em ordem fixa e pelo mesmo preço.', 'the same pieces as the draw, in a fixed order, at the same price.'], falhou: ['Não deu para conferir a conta.', 'Could not check the account.'], falhouT: ['Por segurança, só os passes ficam abertos.', 'To be safe, only the passes stay open.'], denovo: ['Tentar de novo', 'Try again'],
  querP: ['Personagem preferido', 'Preferred character'], querA: ['Arma desejada', 'Desired weapon'], querF: ['Prêmio final desta planilha, já definido', 'Final prize of this sheet, already set'], trocar: ['Trocar', 'Change'], vez: ['Sem preferência', 'No preference'], vezT: ['Os quatro povos de 5★ se revezam, um por planilha.', 'The four 5★ peoples take turns, one per sheet.'],
  tP: ['Quem fecha a planilha?', 'Who closes the sheet?'], tPt: ['O personagem escolhido vem na última casa de toda planilha do Passe Herói que ainda não terminou.', 'The chosen character comes at the last square of every Hero Pass sheet that is not finished yet.'], tA: ['Qual arma vem na sua vez?', 'Which weapon comes on your turn?'], tAt: ['A cada quatro planilhas, a quarta traz a arma desejada. As 4★ da vez também passam a ser da classe dela.', 'Every fourth sheet brings the desired weapon. The 4★ on that turn also come from its class.'],
  quero: ['Quero {n}', 'I want {n}'], escolhida: ['Já é a escolhida', 'Already chosen'],
  ordem: ['As armas vêm nesta ordem', 'Weapons come in this order'], minha: ['Desejada', 'Desired'],
  forja: ['Material para a forja da Sorna.', "Material for Sorna's forge."], vale: ['Vale {n} Brasas.', 'Worth {n} Embers.'],
  comprar: ['Comprar a planilha {n}', 'Buy sheet {n}'], volta: ['Voltar à planilha {n}', 'Back to sheet {n}'], nao: ['Agora não', 'Not now'], leva: ['A planilha inteira: 80 casas, com o dobro de tudo que há em uma do Passe Mercenário.', 'The whole sheet: 80 squares, with twice everything a Mercenary Pass sheet has.'], velas: ['As velas para acender são à parte.', 'The candles to light it are separate.'], abriu: ['Passe Herói: planilha {n} aberta.', 'Hero Pass: sheet {n} is open.'], rbx: ['No Roblox esta planilha custaria {n} Robux.', 'On Roblox this sheet would cost {n} Robux.'],
  regP: ['O que há em cada planilha', 'What each sheet holds'], std: ['Mercenário', 'Mercenary'], her: ['Herói', 'Hero']
};
const casaDe = (a, v, k) => v * a.casas + k - a.n;     // quantas velas faltam para a casa k da planilha v

/* ───────── A planilha ───────── */
P.planilha = function () {
  this.tela = () => this.planilha(); const pf = this.pf, q = this.qual, prem = this.prem, e = this.est, a = BT.andamento(pf, q); if (this.qv !== q) { this.qv = q; this.ver = this.casa = null; }
  const v = this.ver = lim(this.ver == null ? a.v : this.ver, a.v, a.v + BT.FRENTE), L = this.folhaV = BT.planilha(pf, q, v, e), feitas = v === a.v ? a.feitas : 0, fechada = v >= a.pagas, cinco = L.find(x => x.raro === 5 && x.casa > feitas) || L[L.length - 1]; if (!L[this.casa - 1]) this.casa = cinco.casa;
  const c = L[this.casa - 1], alvo = this.alvo = c.raro > 3 ? c : cinco, falhou = this.pol && this.pol.falhou, c5 = L.filter(x => x.raro === 5); if (!this.demo) this.expoe(alvo.alt, alvo.id);
  const nome = x => t(BT.premio(x.alt, x.id).nome), cor = x => '--c:#' + BT.premio(x.alt, x.id).cor, escolha = (k, rot, x, txt) => `<button data-a="esc" data-v="${k}" style="${cor(x)}">${this.cv(x.alt, x.id, 96)}<span><small>${t(rot)} <i>${t(Y.trocar)}</i></small><b>${txt || nome(x)}</b></span></button>`, des = BT.desejada(pf, e), vez = prem ? c5[0].vez : 0;
  this.folha('plan', `${this.cabeca(this.fim || prem ? this.diz : FALAS.trilha, this.bolsa())}${this.abas()}
    ${prem ? '' : `<p class="trava fina">${ic(falhou ? 'cadeado' : 'fio')}<span><b>${t(falhou ? Y.falhou : Y.fechou)}</b> ${t(falhou ? Y.falhouT : Y.fechouT)}</span>${falhou ? `<button data-a="rele">${t(Y.denovo)}</button>` : ''}</p>`}
    <div class="frente" data-grade>${Array.from({ length: BT.FRENTE + 1 }, (_, i) => { const w = a.v + i, S = BT.planilha(pf, q, w, e).filter(x => x.raro === 5), fe = w >= a.pagas; return `<button data-a="plan" data-v="${w}" aria-pressed="${w === v}" class="${fe ? 'fe' : ''}" aria-label="${f(Y.plan, { n: w + 1 })}: ${S.map(nome).join(', ')}${fe ? ', ' + t(Y.fechada) : ''}"><b>${w + 1}${fe ? ic('cadeado') : ''}</b>${S.map(x => `<i class="${x.vez === 3 ? 'des' : ''}" style="${cor(x)}">${this.cv(x.alt, x.id, 96)}</i>`).join('')}${i ? '' : `<u style="--v:${a.feitas / a.casas}"></u>`}</button>`; }).join('')}</div>
    <div class="quer${prem ? ' dois' : ''}"><p class="tp"><b>${f(Y.plan, { n: v + 1 })}</b><small>${fechada ? t(Y.fechada) : v === a.v ? f(Y.casas, { n: feitas, t: a.casas }) : f(Y.daqui, { n: nv(v * a.casas - a.n) })}</small></p>${prem ? escolha('povo', Y.querP, c5[1], pf.passe.povo ? '' : t(Y.vez)) + escolha('arma', Y.querA, { alt: 'acos', id: des }) : `<p class="fixo" style="${cor(c5[0])}">${this.cv(c5[0].alt, c5[0].id, 96)}<span><small>${t(Y.querF)}</small><b>${nome(c5[0])}</b></span></p>`}</div>
    <div class="casas" data-grade>${L.map(x => { const k = x.casa, foi = k <= feitas, j = x.junto; return `<button data-a="casa" data-v="${k}" class="r${x.raro}${foi ? ' foi' : v === a.v && !fechada && k <= feitas + 10 ? ' vem' : ''}" style="${cor(x)}" aria-pressed="${k === this.casa}" ${k === feitas + 1 ? 'data-entra' : ''} aria-label="${f(Y.casa, { n: k })}: ${nome(x)}"><small>${k}</small>${x.raro > 3 ? this.cv(x.alt, x.id, 128) : ic(x.id)}${j ? `<u>+${j.q}${ic(j.id)}</u>` : ''}</button>`; }).join('')}</div>
    ${prem ? `<p class="ordem"><span>${t(Y.ordem)}</span>${BT.ORDEM.concat('quer').map((k, i) => `<b class="${i === vez ? 'on' : ''}">${ic(k === 'quer' ? BT.ARMAS[des].classe : k)}${k === 'quer' ? t(Y.minha) : t(CURTO[k])}</b>`).join('')}</p>` : ''}
    ${this.links()}
    <div class="acender"><div class="ficha"></div>${this.botoes(a, v)}</div>`, (x, w) => {
    if (x === 'plan') { this.ver = +w; this.casa = null; this.solta(); this.planilha(); } else if (x === 'casa') this.marca(+w); else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(this.alvo.alt, this.alvo.id); this.planilha(); }
    else if (x === 'esc') { this.solta(); this.escolhe(w); } else if (x === 'compra') { this.solta(); this.compra(); } else this.comum(x, w);
  });
  // Teclado e controle leem a casa só de passar por ela.
  this.ui.menu.querySelector('.casas').addEventListener('focusin', z => { const b = z.target.closest('[data-a=casa]'); if (b && +b.dataset.v !== this.casa) this.marca(+b.dataset.v); }); this.marca(this.casa, 1);
};
// Lê uma casa: nome, estrelas, de quem é, o que faz e quando chega. Só a ficha do rodapé muda; a planilha fica como está.
// Em tela pequena a primeira ficha (ini) não aparece, para sobrar altura: ela surge quando a pessoa toca numa casa.
P.marca = function (k, quieta) {
  const m = this.ui.menu, x = this.folhaV[k - 1], w = BT.premio(x.alt, x.id), a = BT.andamento(this.pf, this.qual), n = casaDe(a, this.ver, k), raro = x.raro > 3, j = x.junto; this.casa = k;
  for (const b of m.querySelectorAll('.casas [aria-pressed=true]')) b.setAttribute('aria-pressed', 'false'); const b = m.querySelector(`.casas [data-v="${k}"]`); if (b) b.setAttribute('aria-pressed', 'true');
  const quando = n < 1 ? t(Y.feita) : n === 1 ? t(Y.ja) : f(Y.falta, { n: nv(n) }), faz = !raro ? w.raro === 3 ? f(Y.vale, { n: w.vale }) : t(Y.forja) : x.alt === 'acos' ? `${f(X.forca, { n: Math.round(w.forca * 100) })}. ${this.efeito('acos', x.id)}` : `<b>${t(w.hab.nome)}.</b> ${this.efeito('povos', x.id)}`;
  const N = cria('div', `ficha${raro ? '' : ' mat'}${quieta ? ' ini' : ''}`, null, `<span class="im">${raro ? this.cv(x.alt, x.id, 128) : ic(x.id)}</span><div><p>${estr(x.raro)}<small>${raro ? this.tipo(x.alt, x.id) + ' · ' : ''}${f(Y.casa, { n: k })}, ${quando}</small></p><h3>${t(w.nome)}${j ? ` <small>+ ${j.q} ${t(BT.premio(x.alt, j.id).nome)}</small>` : ''}</h3><span class="faz">${faz}</span></div>${raro ? `<button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button>` : ''}`); N.style.cssText = `--c:#${w.cor};--c2:#${w.cor2}`; m.querySelector('.ficha').replaceWith(N); this.fotos(N);
  if (quieta || !raro) return; this.alvo = x; clearTimeout(this.tp); this.tp = setTimeout(() => { if (this.alvo !== x || this.r || !m.querySelector('.casas')) return; this.solta(); this.expoe(x.alt, x.id); }, 110);
};
// Rodapé: acender na planilha de agora, comprar a que está fechada ou voltar de quem só estava olhando.
P.botoes = function (a, v) {
  const prem = this.prem, prox = prem && BT.podeComprarPasse(this.pf) ? a.pagas + 1 : 0, compra = prox ? `<button data-a="compra" ${v === a.v ? 'data-foco class="so"' : ''}><b>${f(Y.comprar, { n: prox })}</b><span class="pr"><b>${reais(BT.PASSES.premium.reais)}</b></span></button>` : ''; if (v !== a.v) return `<button data-a="plan" data-v="${a.v}" ${compra ? '' : 'class="so"'} data-foco><b>${f(Y.volta, { n: a.v + 1 })}</b></button>${compra}`; if (!a.cabe) return compra;
  const Q = [...new Set([1, Math.min(10, a.cabe)])]; return Q.map(q => `<button data-a="acende" data-v="${q}" class="${Q.length < 2 ? 'so' : ''}" ${this.pol ? '' : 'disabled'} ${q === Q[Q.length - 1] ? 'data-foco' : ''}><b>${f(X.acender, { n: q })}</b>${this.preco(q)}</button>`).join('');
};

/* ───────── Escolhas ───────── */
// Só o Passe Herói tem. povo: quem fecha as planilhas. arma: a que vem na quarta vez.
P.escolhe = function (tp, id) {
  this.tela = () => this.escolhe(tp, id); const pf = this.pf, povo = tp === 'povo', alt = povo ? 'povos' : 'acos', L = BT.todos(alt, 5), at = povo ? pf.passe.povo || 'todos' : BT.desejada(pf, this.est); id = id || at;
  const w = id === 'todos' ? null : BT.premio(alt, id), cor = w || BT.HEROIS[pf.heroi]; if (!this.demo && w) this.expoe(alt, id);
  this.folha('esco', this.topo(povo ? Y.tP : Y.tA) + `<p>${t(povo ? Y.tPt : Y.tAt)}</p><div class="minis" data-grade style="--n:${povo ? 5 : 6}">${L.map(k => { const q = BT.premio(alt, k); return `<button data-a="ve" data-v="${k}" aria-pressed="${k === id}" class="${k === at ? 'uso' : ''}" style="--c:#${q.cor}">${this.cv(alt, k)}${q.classe ? ic(q.classe, 'cl') : ''}<span>${t(q.nome)}</span></button>`; }).join('')}${povo ? `<button data-a="ve" data-v="todos" aria-pressed="${id === 'todos'}" class="${at === 'todos' ? 'uso' : ''}" style="--c:#8a84c4"><span class="ic">${ic('volta')}</span><span>${t(Y.vez)}</span></button>` : ''}</div>
    <section class="desta" style="--c:#${cor.cor};--c2:#${cor.cor2}"><div>${w ? `<p class="tit">${estr(5)}<small>${this.tipo(alt, id)}</small></p><h3>${t(w.nome)}</h3><p class="lm">${t(w.lema)}</p>` : `<h3>${t(Y.vez)}</h3><p class="lm">${t(Y.vezT)}</p>`}</div>${w ? `<nav><button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button></nav>${this.quadroDe(alt, id)}` : ''}</section>
    <button class="vai" data-a="quero" data-foco ${id === at ? 'disabled' : ''}>${id === at ? t(Y.escolhida) : w ? f(Y.quero, { n: t(w.nome) }) : t(Y.vez)}</button>`, (x, k) => {
    if (x === 've') { this.solta(); this.escolhe(tp, k); } else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(alt, id); this.escolhe(tp, id); }
    else if (x === 'quero') { if (povo) BT.preferePovo(pf, w ? id : null); else BT.desejaArma(pf, id); this.casa = null; this.solta(); this.j.salva(); this.j.som.toca('sino', { v: .3, r: 1.5, w: .5 }); this.planilha(); }
  }, () => { this.solta(); this.planilha(); });
};

/* ───────── Compra de mentira ───────── */
P.compra = function () {
  this.tela = () => this.compra(); const pf = this.pf, p = BT.PASSES.premium, n = BT.andamento(pf, 'premium').pagas, c5 = BT.planilha(pf, 'premium', n, this.est).filter(x => x.raro === 5);
  this.cartao({ reais: p.reais, robux: p.robux, outro: Y.nao, rbx: Y.rbx, volta: () => this.planilha(), recebe: `<div class="leva"><h3>${f(Y.planP, { n: n + 1 })}</h3>${c5.map(x => { const w = BT.premio(x.alt, x.id); return `<p style="--c:#${w.cor}">${this.cv(x.alt, x.id, 128)}<span>${estr(5)}<b>${t(w.nome)}</b><small>${this.tipo(x.alt, x.id)}</small></span></p>`; }).join('')}<p class="tx">${t(Y.leva)} ${t(Y.velas)}</p></div>`, paga: () => { BT.compraPasse(pf, this.est); this.nota = f(Y.abriu, { n: n + 1 }); this.diz = FALAS.aberta; this.ver = n; this.casa = null; } });
};

/* ───────── Regras, com a conta das duas planilhas lado a lado ───────── */
P.regras = function () {
  this.tela = () => this.regras(); const pf = this.pf, e = this.est, prem = this.prem, alt = this.alt, C = BT.PASSES[alt].casas, p = BT.PASSES.premium, conta = L => [5, 4, 3, 2, 1].map(r => L.reduce((s, x) => s + (x.raro === r) + (r === 1 && x.junto ? x.junto.q : 0), 0)), A = conta(BT.planilha(pf, alt, 0, e)), B = conta(BT.planilha(pf, 'premium', 0, e)), R = BT.lingua ? (prem ? [
    `Each sheet is bought once, for ${reais(p.reais)} (${p.robux} Robux on Roblox), and moves with the same candles as the altars. You can own the current sheet and ten more.`, `Square ${p.meio} is a 5★ weapon and square ${p.casas} is a 5★ character.`, 'Weapons follow a fixed order: Champion, Arcane Knight, Shadow Soul and the one you desire. It holds for the 5★, one per sheet, and for the 4★ inside each sheet.', 'Your preferred character closes every sheet that is not finished. With no preference, the four 5★ peoples take turns.'
  ] : [
    `The platform answered <code>ArePaidRandomItemsRestricted = true</code>, so nothing here is random: the square shows what the candle gives.`, `Each sheet has ${C} squares and ends with a 5★. There is a 4★ every ${BT.PASSES[alt].cada4} squares.`, 'Every prize is already set, from the first to the last. To choose a character and a weapon, use the Hero Pass.', 'The order locks on your first candle. The season changes; your order does not.'
  ]) : prem ? [
    `Cada planilha é comprada uma vez, por ${reais(p.reais)} (${p.robux} Robux no Roblox), e anda com as mesmas velas dos altares. Dá para ter a de agora e mais dez.`, `A casa ${p.meio} é uma arma de 5★ e a casa ${p.casas} é um personagem de 5★.`, 'As armas seguem uma ordem fixa: Campeão, Cavaleiro Arcano, Alma Sombria e a desejada. Vale para as de 5★, uma por planilha, e para as de 4★ dentro de cada uma.', 'O personagem preferido fecha toda planilha que ainda não terminou. Sem preferência, os quatro povos de 5★ se revezam.'
  ] : [
    'A plataforma respondeu <code>ArePaidRandomItemsRestricted = true</code>, então nada aqui é sorteado: a casa mostra o que a vela dá.', `Cada planilha tem ${C} casas e termina com uma 5★. A cada ${BT.PASSES[alt].cada4} casas vem uma 4★.`, 'Os prêmios já vêm definidos, do primeiro ao último. Para escolher o personagem e a arma, use o Passe Herói.', 'A ordem fica presa na primeira vela. A estação muda, a sua ordem não.'];
  this.folha('deta', this.topo(prem ? X.premium : X.padrao) + this.abas() + `${lista(R)}<h3>${t(Y.regP)}</h3><table class="odds sim"><tr class="g"><th></th><td>${t(Y.std)}</td><td>${t(Y.her)}</td></tr>${[5, 4, 3, 2, 1].map((r, i) => `<tr><th>${estr(r)}</th><td>${A[i]}</td><td>${B[i]}</td></tr>`).join('')}<tr class="g"><th>${t(X.velas)}</th><td>${C}</td><td>${p.casas}</td></tr></table><h3>${t(X.dRep)}</h3>${this.geral()}`, (x, v) => { if (x === 'aba') { this.troca(v); this.detalhes(); } }, () => this.altar());
};
})(typeof window !== 'undefined' ? window : globalThis);
