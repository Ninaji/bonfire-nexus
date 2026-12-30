// Passes na tela: a tabela com o prêmio desenhado em cada casa, as outras dez para olhar e, no Passe Herói, a compra de mentira, a escolha e a trava.
// Nomes: Passe Mercenário é o de cada altar (povos, acos), anda com velas e já vem definido. Passe Herói (premium no código) se paga uma vez e se abre jogando.
// As contas ficam em 01d-passe. A lista desenhada aqui é a mesma de onde sai o prêmio, por isso o que se vê é o que se recebe.
(function (G) {
'use strict';
const BT = G.BT, t = BT.T, { mil, f, cria } = BT.UI, ic = BT.icone, { X, FALAS, CURTO, nv, estr, reais, lista } = BT.ALT, P = BT.Altar.prototype, HE = BT.PASSES.premium, CADA = HE.tabelas / 2;

const Y = {
  tab: ['Tabela {n}', 'Sheet {n}'], casas: ['{n} de {t} casas', '{n} of {t} squares'], casa: ['Casa {n}', 'Square {n}'], pronta: ['completa', 'complete'], daqui: ['daqui a {n}', 'in {n}'], feita: ['já veio', 'already yours'], ja: ['é a próxima', 'is next'], extra: ['bônus', 'bonus'],
  passos: [['1 passo', '{n} passos'], ['1 step', '{n} steps']], abrir: [['Abrir 1 casa', 'Abrir {n} casas'], ['Open 1 square', 'Open {n} squares']], sem: ['Sem passos agora', 'No steps right now'], ganhe: ['Cada vitória dá de 2 a 4.', 'Each victory gives 2 to 4.'],
  falhou: ['Não deu para conferir a conta.', 'Could not check the account.'], falhouT: ['Por segurança, só os passes ficam abertos.', 'To be safe, only the passes stay open.'], denovo: ['Tentar de novo', 'Try again'],
  final: ['Prêmio final, já definido', 'Final prize, already set'], heroi: ['Herói', 'Hero'], arma: ['Arma', 'Weapon'], escolher: ['Escolher', 'Choose'], trocar: ['Trocar', 'Change'], ate: ['até {d}', 'until {d}'],
  volta: ['Voltar à tabela {n}', 'Back to sheet {n}'], comprar: ['Comprar o passe', 'Buy the pass'], nao: ['Agora não', 'Not now'], abriu: ['Passe Herói aberto. A escolha está travada até {d}.', 'Hero Pass open. Your choice is locked until {d}.'], rbx: ['No Roblox o passe custaria {n} Robux.', 'On Roblox the pass would cost {n} Robux.'],
  qHeroi: ['Qual herói você quer?', 'Which hero do you want?'], qArma: ['E qual arma?', 'And which weapon?'], quero: ['Quero {n}', 'I want {n}'], escolhida: ['Já é a sua escolha', 'Already your choice'], segue: ['Continuar', 'Continue'],
  livre: ['Dá para trocar até a hora da compra.', 'You can change it until you buy.'], trava: ['Ao confirmar, a escolha trava até {d}.', 'Once confirmed, the choice is locked until {d}.'], leva: ['Dez tabelas, abertas jogando. A escolha trava até {d}, quando acaba o banner de herói.', 'Ten sheets, opened by playing. The choice is locked until {d}, when the hero banner ends.'],
  forja: ['Material para a forja da Sorna', "Material for Sorna's forge"], vale: ['Vale {n} Brasas', 'Worth {n} Embers'],
  regP: ['O que há em cada tabela', 'What each sheet holds'], std: ['Mercenário', 'Mercenary'], nCasas: ['Casas', 'Squares']
};
const pl = (k, n) => { const [a, b] = Y[k][BT.lingua ? 1 : 0]; return n === 1 ? a : b.replace('{n}', mil(n)); };
const cor = w => `--c:#${w.cor};--c2:#${w.cor2}`, peca = x => BT.premio(x.alt, x.id), nome = x => t(peca(x).nome);

// O que a Elfa diz de quem está no Passe Herói.
P.doCaminho = function () { const a = BT.andamento(this.pf, 'premium'); return !a.pago ? FALAS.premium : a.v >= HE.tabelas ? FALAS.bonus : a.cabe ? FALAS.andando : FALAS.semPasso; };
// Tabela pronta do Passe Herói mostra a 5★ que veio nela, mesmo que a escolha tenha mudado depois.
P.tabela = function (v) { const L = BT.planilha(this.pf, this.qual, v, this.est), id = this.prem && this.pf.passe.veio[v]; if (id) Object.assign(L[L.length - 1], { alt: BT.PERSONAGENS[id] ? 'povos' : 'acos', id }); return L; };

/* ───────── A tabela ───────── */
P.planilha = function () {
  this.tela = () => this.planilha(); const pf = this.pf, q = this.qual, prem = this.prem, e = this.est, a = BT.andamento(pf, q); this.comprando = false; if (this.qv !== q) { this.qv = q; this.ver = this.casa = null; }
  // O Passe Herói tem onze marcos fixos: as dez tabelas e o bônus. O Mercenário não tem fim, então mostra a de agora e mais dez.
  const V = prem ? Array.from({ length: HE.tabelas }, (_, i) => i).concat(Math.max(HE.tabelas, a.v)) : Array.from({ length: BT.FRENTE + 1 }, (_, i) => a.v + i), v = this.ver = V.includes(this.ver) ? this.ver : a.v, L = this.folhaV = this.tabela(v), feitas = v < a.v ? a.casas : v === a.v ? a.feitas : 0, fim = L[L.length - 1], falhou = this.pol && this.pol.falhou;
  if (!L[this.casa - 1]) this.casa = fim.casa; const c = L[this.casa - 1], x5 = this.alvo = [c, fim].find(x => x.raro > 3) || { alt: 'povos', id: BT.doPasse(pf, e).heroi }; if (!this.demo) this.expoe(x5.alt, x5.id); if (!prem && !this.fim && this.diz !== FALAS.oi) this.diz = FALAS.trilha;
  const marco = w => {
    const mais = prem && w >= HE.tabelas, ok = w < a.v, x = this.tabela(w).pop(), mudo = prem && ok && !mais && !pf.passe.veio[w];
    return `<button data-a="plan" data-v="${w}" aria-pressed="${w === v}" class="${ok ? 'ok' : prem && !a.pago ? 'fe' : ''}" aria-label="${f(Y.tab, { n: w + 1 })}: ${mudo ? '' : mais ? t(Y.extra) + ', ' : nome(x) + ', '}${ok ? t(Y.pronta) : ''}"><b>${w + 1}${mais ? '<s>+</s>' : ''}</b>${mudo ? '<i class="mt"></i>' : `<i class="${mais ? 'mt' : ''}" style="${cor(peca(x))}">${mais ? ic(x.id) : this.cv(x.alt, x.id, 96)}</i>`}${w === a.v ? `<u style="--v:${a.feitas / a.casas}"></u>` : ''}</button>`;
  };
  this.folha('plan', `${this.barra()}${!prem && falhou ? `<p class="trava">${ic('cadeado')}<span><b>${t(Y.falhou)}</b> ${t(Y.falhouT)}</span><button data-a="rele">${t(Y.denovo)}</button></p>` : ''}
    <div class="frente" data-grade>${V.map(marco).join('')}</div>
    <div class="quer${prem ? ' dois' : ''}"><p class="tp"><b>${f(Y.tab, { n: v + 1 })}</b><small>${v < a.v ? t(Y.pronta) : v === a.v ? f(Y.casas, { n: feitas, t: a.casas }) : f(Y.daqui, { n: prem ? pl('passos', v * a.casas - a.n) : nv(v * a.casas - a.n) })}</small></p>${prem ? this.escolhidos() : `<p class="fixo" style="${cor(peca(fim))}">${this.cv(fim.alt, fim.id, 96)}<span><small>${t(Y.final)}</small><b>${nome(fim)}</b></span></p>`}</div>
    <div class="casas" data-grade>${L.map(x => { const k = x.casa, foi = k <= feitas, j = x.junto; return `<button data-a="casa" data-v="${k}" class="r${x.raro}${foi ? ' foi' : v === a.v && a.pago && k <= feitas + Math.min(10, a.cabe) ? ' vem' : ''}" style="${cor(peca(x))}" aria-pressed="${k === this.casa}" ${k === feitas + 1 ? 'data-entra' : ''} aria-label="${f(Y.casa, { n: k })}: ${nome(x)}"><small>${k}</small>${x.raro > 3 ? this.cv(x.alt, x.id, 128) + ic(peca(x).classe, 'cl') : ic(x.id)}${j ? `<u>+${j.q}${ic(j.id)}</u>` : ''}</button>`; }).join('')}</div>
    <div class="acender"><div class="ficha"></div>${this.botoes(a, v)}</div>${this.links()}`, (x, w) => {
    if (x === 'plan') { this.ver = +w; this.casa = null; this.solta(); this.planilha(); } else if (x === 'casa') this.marca(+w); else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(this.alvo.alt, this.alvo.id); this.planilha(); }
    else if (x === 'info' || x === 'regras') { this.solta(); this.info({ alt: this.alvo.alt, id: this.alvo.id, aba: x === 'info' ? 'hab' : 'regras' }); } else if (x === 'esc') { this.solta(); this.escolhe(w); } else if (x === 'compra') { this.solta(); this.compra(); } else this.comum(x, w);
  });
  // Teclado e controle leem a casa só de passar por ela.
  this.ui.menu.querySelector('.casas').addEventListener('focusin', z => { const b = z.target.closest('[data-a=casa]'); if (b && +b.dataset.v !== this.casa) this.marca(+b.dataset.v); }); this.marca(this.casa, 1);
};
// Os dois prêmios do Passe Herói. Livre, cada um é um botão de trocar; travado, vira cadeado com a data.
P.escolhidos = function () {
  const pf = this.pf, e = this.est, q = BT.doPasse(pf, e), preso = BT.travado(pf, e);
  return [['heroi', 'povos'], ['arma', 'acos']].map(([k, alt]) => { const w = BT.premio(alt, q[k]), tem = pf.passe[k], d = `${this.cv(alt, q[k], 96)}<span><small>${t(Y[k])} ×${CADA}${preso ? ` · ${f(Y.ate, { d: this.data(e.fim, 1) })}` : ''}</small><b>${t(tem ? w.nome : Y.escolher)}</b></span>${preso ? ic('cadeado', 'mk') : tem ? `<em class="mk">${t(Y.trocar)}</em>` : ''}`; return preso ? `<p class="fixo" style="${cor(w)}">${d}</p>` : `<button data-a="esc" data-v="${k}" class="${tem ? '' : 'pede'}" style="${cor(w)}">${d}</button>`; }).join('');
};
// Lê uma casa: nome, estrelas e quando chega. Só a ficha do rodapé muda; a tabela fica como está.
// Em tela pequena a primeira ficha (ini) não aparece, para sobrar altura: ela surge quando a pessoa toca numa casa.
P.marca = function (k, quieta) {
  const m = this.ui.menu, x = this.folhaV[k - 1], w = peca(x), a = BT.andamento(this.pf, this.qual), n = this.ver * a.casas + k - a.n, raro = x.raro > 3, j = x.junto; this.casa = k;
  for (const b of m.querySelectorAll('.casas [aria-pressed=true]')) b.setAttribute('aria-pressed', 'false'); const b = m.querySelector(`.casas [data-v="${k}"]`); if (b) b.setAttribute('aria-pressed', 'true');
  const quando = n < 1 ? t(Y.feita) : n === 1 ? t(Y.ja) : f(Y.daqui, { n: this.prem ? pl('passos', n) : nv(n) }), N = cria('div', `ficha${raro ? '' : ' mat'}${quieta ? ' ini' : ''}`, null, `<span class="im">${raro ? this.cv(x.alt, x.id, 128) : ic(x.id)}</span><div><p>${estr(x.raro)}<small>${f(Y.casa, { n: k })}, ${quando}</small></p><h3>${t(w.nome)}${j ? ` <small>+ ${j.q} ${t(BT.premio(x.alt, j.id).nome)}</small>` : ''}</h3>${raro ? '' : `<span class="faz">${w.raro === 3 ? f(Y.vale, { n: w.vale }) : t(Y.forja)}</span>`}</div>${raro ? `<nav><button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button><button data-a="info">${t(X.info)}</button></nav>` : ''}`);
  N.style.cssText = cor(w); m.querySelector('.ficha').replaceWith(N); this.fotos(N);
  if (quieta || !raro) return; this.alvo = x; clearTimeout(this.tp); this.tp = setTimeout(() => { if (this.alvo !== x || this.r || !m.querySelector('.casas')) return; this.solta(); this.expoe(x.alt, x.id); }, 110);
};
// Rodapé: comprar o passe, abrir casas da tabela de agora ou voltar de quem só estava olhando.
P.botoes = function (a, v) {
  if (!a.pago) return `<button data-a="compra" data-foco class="so"><b>${t(Y.comprar)}</b><span class="pr"><b>${reais(HE.reais)}</b></span></button>`;
  if (v !== a.v) return `<button data-a="plan" data-v="${a.v}" data-foco class="so"><b>${f(Y.volta, { n: a.v + 1 })}</b></button>`;
  if (!a.cabe) return `<p class="semp">${ic('pegada')}<span><b>${t(Y.sem)}</b> ${t(Y.ganhe)}</span></p>`;
  const Q = [...new Set([1, Math.min(10, a.cabe)])]; return Q.map(q => `<button data-a="acende" data-v="${q}" class="${Q.length < 2 ? 'so' : ''}" ${this.pol ? '' : 'disabled'} ${q === Q[Q.length - 1] ? 'data-foco' : ''}><b>${this.prem ? pl('abrir', q) : f(X.acender, { n: q })}</b>${this.preco(q)}</button>`).join('');
};

/* ───────── Escolher o herói e a arma ─────────
   Só o Passe Herói tem. O mesmo povo em outra classe é outro personagem: são quatro povos de 5★ em cada uma das três classes. Com as armas é igual. */
P.escolhe = function (tp, id) {
  this.tela = () => this.escolhe(tp, id); const pf = this.pf, e = this.est, alt = tp === 'heroi' ? 'povos' : 'acos', at = pf.passe[tp], L = BT.todos(alt, 5); if (!L.includes(id)) id = at || BT.doPasse(pf, e)[tp]; const w = BT.premio(alt, id), igual = id === at; if (!this.demo) this.expoe(alt, id);
  this.folha('esco', this.topo(tp === 'heroi' ? Y.qHeroi : Y.qArma) + `<div class="minis tab" data-grade style="--n:4">${BT.ORDEM.map(c => `<i class="fila">${ic(c)}<span>${t(CURTO[c])}</span></i>` + L.filter(k => BT.premio(alt, k).classe === c).map(k => this.mini(alt, k, id, { cls: k === at ? 'uso' : '' })).join('')).join('')}</div>
    <section class="desta" style="${cor(w)}"><div><p class="tit">${estr(5)}<small>${alt === 'acos' ? t(w.tipo) : ''}</small></p><h3>${t(w.nome)}</h3></div><nav><button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button><button data-a="info" aria-expanded="${!!this.mais}">${t(X.info)}</button></nav>${this.mais ? `<p class="lm">${t(w.lema)}</p>${this.quadroDe(alt, id)}` : ''}</section>
    <button class="vai" data-a="quero" data-foco ${igual && !this.comprando ? 'disabled' : ''}>${igual ? t(this.comprando ? Y.segue : Y.escolhida) : f(Y.quero, { n: t(w.nome) })}</button><p class="pe">${pf.passe.pago ? f(Y.trava, { d: this.data(e.fim) }) : t(Y.livre)}</p>`, (x, k) => {
    if (x === 'foco') { this.solta(); this.escolhe(tp, k); } else if (x === 'info') { this.mais = !this.mais; this.escolhe(tp, id); } else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(alt, id); this.escolhe(tp, id); }
    else if (x === 'quero') { this.solta(); if (!igual) { BT.escolhePasse(pf, { [tp]: id }, e); this.casa = null; this.j.salva(); this.j.som.toca('sino', { v: .3, r: 1.5, w: .5 }); } if (this.comprando) this.compra(); else this.planilha(); }
  }, () => { this.solta(); this.planilha(); });
};

/* ───────── Compra de mentira ─────────
   Uma vez só. Antes do cartão a pessoa passa pelas duas escolhas, porque a compra prende as duas. */
P.compra = function () {
  const pf = this.pf, p = pf.passe, e = this.est; if (p.pago) return this.planilha(); this.comprando = true; for (const k of ['heroi', 'arma']) if (!p[k]) return this.escolhe(k); this.tela = () => this.compra();
  this.cartao({ reais: HE.reais, robux: HE.robux, outro: Y.nao, rbx: Y.rbx, volta: () => this.planilha(), outra: (x, k) => { if (x === 'esc') this.escolhe(k); }, recebe: `<div class="leva">${this.escolhidos()}<p class="tx">${f(Y.leva, { d: this.data(e.fim) })}</p></div>`, paga: () => { BT.compraPasse(pf, e); this.nota = f(Y.abriu, { d: this.data(e.fim) }); this.diz = FALAS.aberta; this.ver = this.casa = null; } });
};

/* ───────── Regras ─────────
   A aba Regras do Info, com a conta das duas tabelas lado a lado. */
P.regras = function () {
  const pf = this.pf, e = this.est, prem = this.prem, alt = this.alt, M = BT.PASSES[alt], conta = L => [5, 4, 3, 2, 1].map(r => L.reduce((s, x) => s + (x.raro === r) + (x.junto && peca({ alt: x.alt, id: x.junto.id }).raro === r ? x.junto.q : 0), 0)), A = conta(BT.planilha(pf, alt, 0, e)), B = conta(BT.planilha(pf, 'premium', 0, e)), d = this.data(e.fim), R = BT.lingua ? (prem ? [
    `You pay once: ${reais(HE.reais)}, or ${mil(HE.robux)} Robux on Roblox. That is the price of ${HE.garantias} guaranteed 5★ in the draw. After that, only playing counts.`, `${HE.tabelas} sheets of ${HE.casas} squares. Odd sheets end with your hero and even sheets with your weapon: ${CADA} of each, which makes the piece plus ${CADA - 1} copies.`, 'Each square costs 1 step. A victory gives 2, 3 or 4, depending on the Mist; a defeat gives 1 or 2 if you cleared a floor. Steps earned before buying are kept.', `Buying locks the hero and the weapon until the draw's hero banner ends (now, ${d}). Then you can change them, and the change locks again.`, `From sheet ${HE.tabelas + 1} on there are only materials, 3★ at most.`
  ] : [
    'The platform answered <code>ArePaidRandomItemsRestricted = true</code>, so nothing here is random: the square shows what the candle gives.', `Each sheet has ${M.casas} squares and ends with a 5★. There is a 4★ every ${M.cada4} squares.`, 'Every prize is already set, from the first to the last. The one you can choose from is the Hero Pass.', 'The order locks on your first candle. The season changes; your order does not.'
  ]) : prem ? [
    `Paga-se uma vez: ${reais(HE.reais)}, ou ${mil(HE.robux)} Robux no Roblox. É o preço de ${HE.garantias} garantias de 5★ do sorteio. Depois, só jogando.`, `São ${HE.tabelas} tabelas de ${HE.casas} casas. As ímpares terminam com o seu herói e as pares com a sua arma: ${CADA} de cada, que dão a peça e mais ${CADA - 1} cópias.`, 'Cada casa custa 1 passo. Vitória dá 2, 3 ou 4, conforme a Bruma; derrota dá 1 ou 2 para quem venceu algum andar. Passo ganho antes da compra fica guardado.', `A compra trava o herói e a arma até acabar o banner de herói do sorteio (agora, ${d}). Depois dá para trocar, e a troca trava de novo.`, `Da tabela ${HE.tabelas + 1} em diante só vem material, de 3★ para baixo.`
  ] : [
    'A plataforma respondeu <code>ArePaidRandomItemsRestricted = true</code>, então nada aqui é sorteado: a casa mostra o que a vela dá.', `Cada tabela tem ${M.casas} casas e termina com uma 5★. A cada ${M.cada4} casas vem uma 4★.`, 'Os prêmios já vêm definidos, do primeiro ao último. Quem deixa escolher é o Passe Herói.', 'A ordem fica presa na primeira vela. A estação muda, a sua ordem não.'];
  return `${lista(R)}<h3>${t(Y.regP)}</h3><table class="odds sim"><tr class="g"><th></th><td>${t(Y.std)}</td><td>${t(Y.heroi)}</td></tr>${[5, 4, 3, 2, 1].map((r, i) => `<tr><th>${estr(r)}</th><td>${A[i]}</td><td>${B[i]}</td></tr>`).join('')}<tr class="g"><th>${t(Y.nCasas)}</th><td>${M.casas}</td><td>${HE.casas}</td></tr></table><h3>${t(X.dRep)}</h3>${this.geral()}`;
};
})(typeof window !== 'undefined' ? window : globalThis);
