// Altar das Velas: a casa da Tabatha. Folhas do sorteio, chances, histórico, coleção, loja de mentira e a cena das dez velas.
// Aqui é só tela: o pedido vai para 01b-sorteio, volta a lista pronta e o altar mostra. No Roblox, 01b fica no servidor.
(function (G) {
'use strict';
const BT = G.BT, { lim } = BT, t = BT.T, { mil, f } = BT.UI, ic = BT.icone, PI = Math.PI;
const um = L => L[Math.random() * L.length | 0], lg = () => BT.lingua ? 'en-US' : 'pt-BR', reais = v => (+v).toLocaleString(lg(), { style: 'currency', currency: 'BRL' }), dec = v => v.toLocaleString(lg(), { maximumFractionDigits: 1 });
const NOTAS = [0, 1, 5, 7, 8, 12, 13, 17, 19, 20], TELA = { 5: 'ffd257', 4: 'c08cff', 3: '8fd0ff' };

/* ───────── Textos ───────── */
const FALAS = {
  oi: ['Chega perto, meu bem. Cada vela guarda uma lembrança; você acende, e eu digo de quem ela é.', 'Come closer, dear. Every candle keeps a memory; you light it, and I tell you whose it is.'],
  volta: [['Voltou, meu bem? As velas sentiram sua falta. Eu também, mas não conta pra ninguém.', "Back again, dear? The candles missed you. So did I, but don't tell anyone."], ['Não tem vela ruim. Tem vela que ainda não disse o nome.', "There are no bad candles, dear. Only ones that haven't said their name yet."], ['Senta um pouco. Lembrança boa não gosta de pressa.', 'Sit a while, dear. Good memories dislike a rush.']],
  aco: ['Arma também tem memória. Tem umas que reconhecem a mão antes do dono.', 'Weapons remember too, dear. Some know the hand before they know the owner.'],
  trilha: ['Pra você as velas ficam em fila, meu bem. Dá pra ler o nome de cada uma antes de acender.', 'For you, dear, the candles stand in line. You can read every name before you light one.'],
  cinco: ['Essa eu conhecia. Fazia tempo que não ouvia esse nome.', "That one I knew. It's been a long while since I heard the name."],
  resto: ['Guarda bem, meu bem. Pouca cera também ilumina.', 'Keep them safe, dear. Even a little wax gives light.']
};
const X = {
  presente: ['Presente da primeira visita: {n} de Âmbar. Dá para dez velas.', 'First visit gift: {n} Amber. That is ten candles.'], ambar: ['Âmbar', 'Amber'], velas: ['Velas', 'Candles'], cera: ['Cera', 'Wax'], brasas: ['Brasas', 'Embers'], fechar: ['Fechar', 'Close'], povos: ['Povos', 'Peoples'], acos: ['Armas', 'Weapons'],
  ate: ['até {d}', 'until {d}'], troca: ['Trocar Cera por {n}', 'Trade Wax for {n}'], trocou: ['A Cera virou {n}.', 'The Wax became {n}.'], nVelas: [['1 vela', '{n} velas'], ['1 candle', '{n} candles']], vAcao: ['Ver em ação', 'See it in action'], vAltar: ['Voltar ao altar', 'Back to the altar'],
  acender: ['Acender {n}', 'Light {n}'], mais: ['Acender mais {n}', 'Light {n} more'], voltar: ['Voltar', 'Back'],
  gar5: ['5★ garantida em até {n}', '5★ guaranteed within {n}'], foi: ['{n} de {t}', '{n} of {t}'], sobe: ['A partir da vela {n}, a chance sobe a cada vela.', 'From candle {n} on, the chance rises with every candle.'], subindo: ['A chance já está subindo a cada vela.', 'The chance is already rising with every candle.'],
  meio: ['Quando a 5★ vier, {p} de ser {x}. Se for outra, a 5★ seguinte é {x} com certeza.', 'When the 5★ comes, {p} chance it is {x}. If not, the next 5★ is {x} for sure.'], certa: ['A próxima 5★ é {x}, garantido.', 'The next 5★ is {x}, guaranteed.'], semRota: ['Escolha uma das duas 5★ como rota. Se vier outra, a 5★ seguinte é a escolhida com certeza.', 'Pick one of the two 5★ as your path. If another one comes, the next 5★ is your pick for sure.'],
  gar4: ['4★ ou mais em até {n}', '4★ or better within {n}'], rota: ['Escolher como rota', 'Set as my path'], naRota: ['É a sua rota', 'This is your path'],
  prox: ['Próxima vela', 'Next candle'], dez: ['Nas próximas dez, {p} de vir ao menos uma 5★.', 'In the next ten, {p} chance of at least one 5★.'],
  detalhes: ['Detalhes', 'Details'], dTit: ['Detalhes e chances', 'Details and odds'], hist: ['Histórico', 'History'], cole: ['Coleção', 'Collection'], loja: ['Loja', 'Shop'], banc: ['Bancada de testes', 'Test bench'],
  lendo: ['Conferindo as regras desta conta…', 'Checking the rules for this account…'], fechado: ['Sorteio fechado nesta conta', 'Random draws are closed on this account'], fechadoT: ['A plataforma respondeu {k} = true. As mesmas peças saem aqui em ordem fixa, pelo mesmo preço, e você vê tudo antes de acender.', 'The platform answered {k} = true. The same prizes come here in a fixed order, at the same price, and you see everything before lighting.'],
  falhou: ['Não deu para conferir as regras', 'Could not check the rules'], falhouT: ['Sem resposta da plataforma, o sorteio fica fechado por segurança. A trilha em ordem fixa continua valendo.', 'With no answer from the platform, random draws stay closed to be safe. The fixed path still works.'], denovo: ['Tentar de novo', 'Try again'],
  trilha: ['Trilha das Velas', 'Candle Path'], trN: ['{n} de {t} acesas', '{n} of {t} lit'], trFim: ['{x} na vela {t}', '{x} at candle {t}'], trProx: ['As próximas dez, nesta ordem', 'The next ten, in this order'], trTudo: ['A volta inteira, na ordem', 'The whole lap, in order'], trAlvo: ['O prêmio final fica escolhido quando você acende a primeira vela da volta.', 'The final prize is locked in when you light the first candle of the lap.'],
  forca: ['{n}% mais força', '{n}% more power'], recarga: ['Recarga: {n} s', 'Cooldown: {n} s'], novoP: ['Novo povo', 'New people'], novoA: ['Nova arma', 'New weapon'], marca: ['Marca {n}', 'Mark {n}'], tempera: ['Têmpera {n}', 'Temper {n}'], cheio: ['Já no máximo: virou {n} de Cera', 'Already maxed: became {n} Wax'], novo: ['Novo', 'New'],
  proxima: ['Próxima', 'Next'], ver: ['Ver tudo', 'See all'], segueUm: ['Continuar', 'Continue'], pular: ['Pular', 'Skip'], adianta: ['Adiantar', 'Move on'], usar: ['Usar agora', 'Use it now'], emUso: ['Em uso', 'In use'],
  dProx: ['Chances da próxima vela', 'Odds for the next candle'], dAtual: ['Esta tabela muda a cada vela que você acende.', 'This table updates with every candle you light.'], dDest: ['destaque', 'featured'], dArr: ['Valores arredondados; a soma pode não dar exatamente 100%.', 'Rounded values; they may not add up to exactly 100%.'],
  dGar: ['Como a garantia funciona', 'How the guarantee works'], dLongo: ['No longo prazo', 'In the long run'], dSubiu: ['Chance de 5★ em cada vela', '5★ chance at each candle'], dTab: ['Ver em tabela', 'View as table'], dVela: ['Vela', 'Candle'], dChance: ['Chance de 5★', '5★ chance'], dSua: ['sua próxima vela', 'your next candle'], dCada: ['{p} · uma a cada {n}', '{p} · one in {n}'],
  hVazio: ['Nenhuma vela acesa neste altar ainda.', 'No candles lit at this altar yet.'], hMedia: ['Uma 5★ a cada {n}, em média', 'One 5★ every {n} on average'], hTotal: ['{n} neste altar', '{n} at this altar'], hCada: ['Quantas velas levou cada 5★', 'How many candles each 5★ took'], hLista: ['Últimas velas', 'Latest candles'], hAgora: ['Contando agora', 'Counting now'], hGuarda: ['O histórico guarda as últimas 300.', 'History keeps the latest 300.'], hNa: ['na vela {n}', 'at candle {n}'], hTri: ['trilha, vela {n}', 'path, candle {n}'],
  cClasse: ['Arma da classe', "Class's own weapon"], cClasseT: ['A arma de sempre, sem efeito extra.', 'The usual weapon, with no extra effect.'], cFalta: ['Ainda não veio', 'Not yours yet'], cIni: ['De nascença', 'Born with it'], cProxM: ['Na Marca {n}, {a} vira {b} e a recarga cai para {c} s.', 'At Mark {n}, {a} becomes {b} and the cooldown drops to {c} s.'], cProxT: ['Na Têmpera {n}, {a} vira {b}.', 'At Temper {n}, {a} becomes {b}.'], cMax: ['No máximo', 'Maxed out'], usarP: ['Lutar como {n}', 'Fight as {n}'], usarA: ['Empunhar', 'Wield it'], cTem: ['Você tem {n} de {t}', 'You have {n} of {t}'],
  lSim: ['Simulação', 'Simulation'], lAviso: ['Nada aqui é cobrado. O cartão é um desenho e nenhum dado é pedido, guardado ou enviado.', 'Nothing here is charged. The card is a drawing, and no data is asked for, stored or sent.'], lFalta: ['Faltam {n} de Âmbar para acender {q}.', 'You are {n} Amber short of lighting {q}.'], lDobro: ['1ª compra em dobro', 'First purchase doubled'], lBonus: ['+{n} de bônus', '+{n} bonus'], lDa: ['≈ {n}', '≈ {n}'],
  lPagar: ['Pagar {v} de mentira', 'Pretend to pay {v}'], lNome: ['PESSOA DE MENTIRA', 'PRETEND PERSON'], lVal: ['VÁLIDO ATÉ', 'VALID THRU'], lCart: ['Cartão de mentira', 'Pretend card'], lOutro: ['Escolher outro pacote', 'Pick another pack'], lCaiu: ['Caíram {n} de Âmbar.', '{n} Amber landed.'], lGasto: ['Total de mentira até agora: {v}', 'Pretend total so far: {v}'], lRecebe: ['Você recebe', 'You get'], lNoRbx: ['No Roblox este pacote custaria {n} Robux.', 'On Roblox this pack would cost {n} Robux.'],
  bAviso: ['Só existe no conceito, para testar sem jogar.', 'Exists only in this concept, to test without playing.'], bPol: ['Trava de região e idade', 'Region and age lock'], bPolT: ['No Roblox, o servidor pergunta isto antes de abrir o altar:', 'On Roblox, the server asks this before opening the altar:'], bResp: ['Resposta simulada agora:', 'Simulated answer now:'], bLiga: ['Conta restrita', 'Restricted account'], bFalha: ['Serviço fora do ar', 'Service down'], bMoeda: ['Moedas e estação', 'Currency and season'], bEst: ['Ir para a {x}', 'Go to the {x}'], bZera: ['Zerar garantia e histórico deste altar', "Reset this altar's guarantee and history"], bZerou: ['Garantia e histórico deste altar zerados.', "This altar's guarantee and history were reset."],
  bSim: ['Conferir as contas', 'Check the math'], bSimT: ['Acende 200 mil velas de mentira com o mesmo código do altar e compara com o que a tela promete.', 'Lights 200 thousand pretend candles with the same code the altar uses, and compares with what the screen promises.'], bRoda: ['Acender 200 mil', 'Light 200 thousand'], bRod: ['Acendendo…', 'Lighting…'], bMed: ['Medido', 'Measured'], bProm: ['Prometido', 'Promised'], b5: ['5★ no geral', '5★ overall'], b4: ['4★ no geral', '4★ overall'], bP5: ['Maior espera por 5★', 'Longest wait for a 5★'], bPd: ['Maior espera pelo destaque', 'Longest wait for the featured one'], bMd: ['Destaque, em média', 'Featured one, on average'], bNo: ['no máximo {n}', 'at most {n}'],
  sim: ['sim', 'yes'], nao: ['não', 'no'], estrelas: ['estrelas', 'stars']
};
const nv = n => { const [a, b] = X.nVelas[BT.lingua ? 1 : 0]; return n === 1 ? a : b.replace('{n}', typeof n === 'string' ? n : mil(n)); };
const estr = n => `<i class="estr e${n}" role="img" aria-label="${n} ${t(X.estrelas)}">${'★'.repeat(n)}</i>`;

BT.Altar = class {
  constructor(j) {
    this.j = j; this.ui = j.ui; this.alt = 'povos'; this.foco = {}; this.pol = null; this.r = null; this.cenaK = '';
    // Números do gerador seguro do navegador. No Roblox quem sorteia é o servidor.
    const B = new Uint32Array(64); let i = 64; this.S = { n: () => { if (i > 63) { G.crypto.getRandomValues(B); i = 0; } return B[i++] / 4294967296; } };
  }
  get pf() { return this.j.pf; }
  get est() { return BT.estacao(Date.now(), this.pf.pulaEst || 0); }
  get restrito() { return !this.pol || this.pol.ArePaidRandomItemsRestricted; }

  /* ───────── Entrar e sair ───────── */
  entra(sai) {
    const pf = this.pf; this.sai = sai; this.demo = this.sujo = false; this.cenaK = ''; this.nota = null; this.falta = this.quer = this.caiu = 0; this.diz = um(FALAS.volta);
    if (!pf.viu.altar) { pf.viu.altar = 1; pf.ambar += BT.BOAS_VINDAS; this.diz = FALAS.oi; this.nota = f(X.presente, { n: mil(BT.BOAS_VINDAS) }); this.j.salva(); }
    this.confere(); this.altar();
  }
  // Pergunta à plataforma se esta pessoa pode sortear. Até a resposta chegar, nada acende.
  confere() { this.pol = null; const n = this.np = (this.np || 0) + 1; return BT.lePolitica(this.pf).then(p => { if (n !== this.np) return; this.pol = p; if (this.tela && !this.r) this.tela(); }); }
  sair() { const j = this.j, p = j.pal, longe = this.demo; p.tira(); p.rito = 0; this.chamas(.2, 0); if (this.sujo) { j.dem = null; j.refaz(1); } this.tela = null; this.demo = false; this.cenaK = ''; this.sai(); if (longe) { const h = j.b.her; p.cam.poe(h.x, h.y, h.z, h.yaw); } }
  chamas(a, c) { for (const v of this.j.pal.velas || []) { v.a = a; v.c = c; v.k = 7; } }

  /* ───────── O que aparece em cima do altar ───────── */
  chave(alt, id) { const h = this.pf.heroi; return alt === 'povos' ? id === 'humano' ? h : 'povo:' + id + '|' + h : 'ferro:' + id + '|' + h; }
  garante(alt, L) { const h = this.pf.heroi; this.ui.garante([...new Set(L)].filter(id => id && !BT.SOBRAS[id]).map(id => Object.assign({ k: this.chave(alt, id), tipo: h }, alt === 'povos' ? { povo: id } : { ferro: id }))); }
  cv(alt, id, n) { return `<canvas data-k="${this.chave(alt, id)}" width="${n || 160}" height="${n || 160}"></canvas>`; }
  // o: { povo, arma } põe um corpo no estrado; { solta } deixa a arma girando no ar. w dá a cor do brilho.
  poe(o, w) {
    const j = this.j, p = j.pal, A = j.nex.altar, k = JSON.stringify([o, this.pf.heroi]); if (k === this.cenaK) return; this.cenaK = k; p.esconde = true; p.tira(); const [x, y, z] = A.palco;
    if (o.solta) { const q = A.em(0, 1.72, .55); p.flutua = { heroi: this.pf.heroi, id: o.solta, x: q[0], y: q[1], z: q[2], s: 1, t: 0 }; } else p.figura(this.pf.heroi, x, z, A.yaw + .28, { povo: o.povo, arma: o.arma, y, abre: 1 });
    p.ef.onda(5, x, y + .03, z, 1.5, 1.5, w.cor, .7); p.ef.jato(5, 14, x, y + .3, z, { raio: .8, v0: .2, v1: 1.1, sobe: 1, t0: .5, t1: 1.2, s0: .06, s1: .16, cor: [w.cor, w.cor2], g: 0 }); this.mira();
  }
  get pe() { return this.ui.w < this.ui.h; } // tela em pé: a folha fica embaixo e o corpo inteiro precisa caber em cima
  mira(corte) { const A = this.j.nex.altar; this.j.larg = 35; this.j.enq(...A.em(-1.15, 1.9, 5.9), ...A.em(0, this.pe ? 1.45 : 1.5, .2), this.pe ? 48 : 37, corte); }
  // Demonstração: a mesma luta dos bonecos de treino, com um povo ou uma arma que talvez a pessoa nem tenha.
  emAcao(alt, id) { this.demo = this.sujo = true; this.cenaK = ''; this.j.pal.tira(); this.j.larg = 35; this.j.mostra(this.pf.heroi, alt === 'povos' ? { povo: id } : { arma: id }); }
  solta() { if (!this.demo) return; this.demo = false; this.cenaK = ''; this.j.dem = null; this.j.pal.esconde = true; this.mira(true); }

  /* ───────── Folhas ───────── */
  folha(cls, corpo, a, volta) {
    const m = this.ui.menu; this.j.est = 'conversa'; this.ui.abre('folha alt ' + cls, `<div class="papel">${corpo}</div>`, { grupo: 'altar', a: (x, v, q) => { if (x === 'fechar') volta ? volta() : this.sair(); else a(x, v, q); }, fecha: () => volta ? volta() : this.sair() });
    for (const c of m.querySelectorAll('canvas[data-k]')) this.ui.foto(c, c.dataset.k);
  }
  topo(tit) { return `<header class="sub"><button class="mini" data-a="fechar" data-s="volta">← ${t(X.voltar)}</button><h2>${t(tit)}</h2></header>`; }
  bolsa(loja) { const pf = this.pf; return `<div class="bolsa">${loja ? `<span class="am">${ic('ambar')}<b>${mil(pf.ambar)}</b> ${t(X.ambar)}</span>` : `<button class="am" data-a="loja" title="${t(X.loja)}">${ic('ambar')}<b>${mil(pf.ambar)}</b> ${t(X.ambar)}<u aria-hidden="true">+</u></button>`}<span>${ic('vela')}<b>${mil(pf.velas)}</b> ${t(X.velas)}</span><span>${ic('cera')}<b>${mil(pf.cera)}</b> ${t(X.cera)}</span></div>`; }
  // Cera que já dá vela aparece como botão: quem tem de graça usa antes de pagar.
  trocar() { const n = Math.floor(this.pf.cera / BT.VELA.cera); return n ? `<button class="tr" data-a="cera">${f(X.troca, { n: nv(n) })}</button>` : ''; }
  derrete() { const n = BT.trocaCera(this.pf, 99999); this.nota = f(X.trocou, { n: nv(n) }); this.j.salva(); this.j.som.toca('pega', { v: .6, w: .3 }); }
  abas(cb) { return `<div class="abas">${Object.keys(BT.ALTARES).map(k => `<button data-a="aba" data-v="${k}" aria-pressed="${k === this.alt}">${t(cb ? cb(k) : BT.ALTARES[k].nome)}</button>`).join('')}</div>`; }
  // O número que cresce com o nível, sempre em destaque dentro do texto da habilidade ou do efeito.
  num(alt, id, n) { const p = alt === 'povos', d = t(p ? BT.POVOS[id].hab.desc : BT.ACOS[id].desc), v = p ? BT.POVOS[id].hab.n(BT.poderDaMarca(n || 0)) : Math.round(BT.efeitoDaArma(id, n || 1) * 100); return mil(v) + (d.includes('{n}%') ? '%' : ''); }
  efeito(alt, id, n) { return t(alt === 'povos' ? BT.POVOS[id].hab.desc : BT.ACOS[id].desc).replace(/\{n\}%?/, `<strong>${this.num(alt, id, n)}</strong>`); }
  quadroDe(alt, id, n) {
    if (alt === 'povos') { const h = BT.POVOS[id].hab; return `<div class="hab">${ic(h.id)}<div><b>${t(h.nome)}</b><span>${this.efeito(alt, id, n)}</span><small>${f(X.recarga, { n: dec(h.cd * BT.recargaDaMarca(n || 0)) })}</small></div></div>`; }
    return `<div class="hab">${ic('fio')}<div><b>${f(X.forca, { n: Math.round(BT.ACOS[id].forca * 100) })}</b><span>${this.efeito(alt, id, n)}</span></div></div>`;
  }
  preco(q) { const c = BT.custo(this.pf, q), fa = c.ambar > this.pf.ambar; return `<span class="pr${fa ? ' falta' : ''}">${c.velas ? ic('vela') + `<b>${c.velas}</b>` : ''}${c.ambar ? ic('ambar') + `<b>${mil(c.ambar)}</b>` : ''}</span>`; }

  altar() {
    this.tela = () => this.altar(); const pf = this.pf, alt = this.alt, al = BT.ALTARES[alt], e = this.est, s = pf.sorte[alt], d5 = e[alt + '5'], L = d5.concat(e[alt + '4']), povos = alt === 'povos'; if (!L.includes(this.foco[alt])) this.foco[alt] = d5.includes(s.rota) ? s.rota : d5[0];
    const id = this.foco[alt], w = BT.premio(alt, id), rota = d5.includes(s.rota) ? s.rota : null, g = BT.GENTE.velas; this.garante(alt, L); if (!this.demo) this.poe(povos ? { povo: id } : { solta: id }, w);
    const data = new Date(e.fim).toLocaleDateString(lg(), { day: 'numeric', month: 'long' }), diz = this.pol && this.restrito ? FALAS.trilha : this.diz;
    this.folha('altar', `<header><canvas data-k="tabatha" width="160" height="160"></canvas><div><h2>${t(g.q)}</h2><small>${t(g.s)}</small></div><button class="x" data-a="fechar" data-s="volta" aria-label="${t(X.fechar)}">✕</button></header><p class="diz">“${t(diz)}”</p>${this.nota ? `<p class="nota1" role="status">${this.nota}</p>` : ''}
      ${this.bolsa()}${this.abas()}
      <section class="desta" style="--c:#${w.cor};--c2:#${w.cor2}"><div><p class="tit">${estr(w.raro)}<small>${t(povos ? w.tipo : X.acos)}</small></p><h3>${t(w.nome)}</h3><p class="lm">${t(w.lema)}</p></div><nav><button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button>${!povos && w.raro === 5 ? `<button data-a="rota" data-v="${id}" aria-pressed="${rota === id}">${t(rota === id ? X.naRota : X.rota)}</button>` : ''}</nav>${this.quadroDe(alt, id)}</section>
      <div class="minis" style="--n:${L.length}"><p><b>${t(e.nome)}</b><small>${f(X.ate, { d: data })}</small></p>${L.map(k => { const q = BT.premio(alt, k); return `<button data-a="foco" data-v="${k}" aria-pressed="${k === id}" style="--c:#${q.cor}">${this.cv(alt, k)}<span>${t(q.nome)}</span>${estr(q.raro)}</button>`; }).join('')}</div>
      ${!this.pol ? `<p class="trava lendo">${ic('cadeado')}<span>${t(X.lendo)}</span></p>` : this.restrito ? this.trilha(al, e) : this.garantia(al, s, e, rota)}
      <nav class="links">${this.trocar()}${['detalhes', 'hist', 'cole', 'loja', 'banc'].map(k => `<button data-a="${k}">${t(X[k])}</button>`).join('')}</nav>
      <div class="acender">${this.meta(al, s, e)}${[1, 10].map(q => `<button data-a="acende" data-v="${q}" ${this.pol ? '' : 'disabled'} ${q === 10 ? 'data-foco' : ''}><b>${f(X.acender, { n: q })}</b>${this.preco(q)}</button>`).join('')}</div>`, (x, v) => {
      if (x === 'aba') { this.alt = v; this.nota = null; this.diz = v === 'acos' ? FALAS.aco : um(FALAS.volta); this.solta(); this.altar(); } else if (x === 'foco') { this.foco[alt] = v; this.solta(); this.altar(); } else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(alt, id); this.altar(); }
      else if (x === 'rota') { s.rota = v; this.j.salva(); this.altar(); } else if (x === 'cera') { this.derrete(); this.altar(); document.querySelector('.alt .papel').scrollTop = 0; }
      else if (x === 'acende') this.acende(+v); else if (x === 'loja') { this.falta = this.quer = this.caiu = 0; this.loja(); } else if (x === 'rele') { this.confere(); this.altar(); } else if (x === 'detalhes') this.detalhes(); else if (x === 'hist') this.hist(); else if (x === 'cole') this.cole(); else if (x === 'banc') { this.nota = null; this.banc(); }
    });
  }
  // Sempre à vista, junto do preço: quanto falta para a 5★ certa.
  meta(al, s, e) {
    if (!this.pol) return ''; const T = this.restrito ? BT.trilha(this.pf, al.id, e) : null, n = T ? T.feitas : s.n5, de = T ? al.volta : al.teto5;
    return `<div class="meta"><p class="l1"><b>${T ? f(X.trFim, { x: t(BT.premio(al.id, T.alvo).nome), t: de }) : f(X.gar5, { n: nv(de - n) })}</b><small>${f(T ? X.trN : X.foi, { n, t: de })}</small></p><div class="barra" style="--v:${n / de};--m:${(al.sobe5 - 1) / de}"><i></i>${T ? '' : '<u></u>'}</div></div>`;
  }
  garantia(al, s, e, rota) {
    const alt = al.id, n = s.n5, L = BT.chances(alt, s, e), soma = r => L.reduce((a, q) => a + (q.raro === r ? q.p : 0), 0), d5 = e[alt + '5']; let vivo = 1; for (let i = 1; i <= 10; i++) vivo *= 1 - BT.chance5(al, n + i);
    const nome = t(BT.premio(alt, rota || d5[0]).nome), certa = al.rota ? rota && s.ponto >= 1 : s.gar5, p1 = al.dest5 / (al.rota ? d5.length : 1), frase = al.rota && !rota ? t(X.semRota) : certa ? f(X.certa, { x: `<b>${nome}</b>` }) : f(X.meio, { p: `<b>${BT.pct(p1)}</b>`, x: nome });
    return `<section class="gar"><p>${frase}</p><p class="leg">${n + 1 >= al.sobe5 ? t(X.subindo) : f(X.sobe, { n: al.sobe5 })}</p><p class="l1 l4"><b>${f(X.gar4, { n: nv(Math.max(1, al.teto4 - s.n4)) })}</b><span class="pips">${Array.from({ length: al.teto4 }, (_, i) => `<i class="${i < s.n4 ? 'on' : ''}"></i>`).join('')}</span></p></section>
      <section class="chan"><b>${t(X.prox)}</b><dl>${[5, 4, 3].map(r => `<div class="c${r}"><dt>${estr(r)}</dt><dd>${BT.pct(soma(r))}</dd></div>`).join('')}</dl><p>${f(X.dez, { p: `<b>${BT.pct(1 - vivo, 1)}</b>` })}</p></section>`;
  }
  trilha(al, e) {
    const T = BT.trilha(this.pf, al.id, e), falhou = this.pol.falhou;
    return `<p class="trava">${ic('cadeado')}<span><b>${t(falhou ? X.falhou : X.fechado)}</b>${falhou ? t(X.falhouT) : f(X.fechadoT, { k: '<code>ArePaidRandomItemsRestricted</code>' })}</span>${falhou ? `<button data-a="rele">${t(X.denovo)}</button>` : ''}</p>
      <section class="tri"><p class="l1"><b>${t(X.trilha)}</b></p><ol class="passos" style="--n:${al.cada4 * 2}">${T.L.map((q, i) => `<li class="r${q.raro}${i < T.feitas ? ' foi' : i < T.feitas + 10 ? ' vem' : ''}" title="${i + 1}. ${t(BT.premio(al.id, q.id).nome)}"></li>`).join('')}</ol>${T.feitas || !al.rota ? '' : `<p>${t(X.trAlvo)}</p>`}
      <h3>${t(X.trProx)}</h3><ol class="prox">${T.L.slice(T.feitas, T.feitas + 10).map((q, i) => `<li value="${T.feitas + i + 1}">${t(BT.premio(al.id, q.id).nome)} ${estr(q.raro)}</li>`).join('')}</ol></section>`;
  }

  /* ───────── Detalhes: tudo que a plataforma pede à vista antes da compra ───────── */
  detalhes() {
    this.tela = () => this.detalhes(); const alt = this.alt, al = BT.ALTARES[alt], e = this.est, s = this.pf.sorte[alt], volta = () => this.altar(), nome = id => t(BT.premio(alt, id).nome);
    if (this.restrito) { const T = BT.trilha(this.pf, alt, e); return this.folha('deta', this.topo(X.dTit) + `<p class="sb">${t(al.nome)} · ${t(e.nome)}</p><h3>${t(X.trTudo)}</h3><ol class="prox toda80">${T.L.map((q, i) => `<li class="${i < T.feitas ? 'foi' : ''}">${nome(q.id)} ${estr(q.raro)}</li>`).join('')}</ol>`, () => {}, volta); }
    const L = BT.chances(alt, s, e), soma = r => L.reduce((a, q) => a + (q.raro === r ? q.p : 0), 0), C = BT.consolida(al), N = al.teto5, povos = alt === 'povos', P5 = BT.pct(al.dest5, 0), txt = BT.lingua ? [
      `Every candle starts at ${BT.pct(al.base5)} for a 5★. From candle ${al.sobe5} on the chance climbs, and candle ${N} is always a 5★.`,
      povos ? `${P5} of the 5★ are the season's featured people. If you get another, the next 5★ is the featured one. Worst case: ${N * 2} candles.` : `${P5} of the 5★ are one of the two featured weapons. Set one as your path: if anything else comes, the next 5★ is your pick. Worst case: ${N * 2} candles.`,
      `At most ${al.teto4} candles until the next 4★ or better.`, 'The count carries over when the season changes. Each altar keeps its own.',
      povos ? `Repeats become Marks, up to ${BT.MARCA}: +10% power and −5% cooldown each. Each 5★ also gives 10 Wax, each 4★ gives 2.` : `Repeats raise the Temper, up to ${BT.TEMPERA}: +25% of the effect each. Each 5★ also gives 10 Wax, each 4★ gives 2.`
    ] : [
      `Toda vela começa com ${BT.pct(al.base5)} de chance de 5★. A partir da vela ${al.sobe5} a chance sobe, e a vela ${N} é sempre 5★.`,
      povos ? `${P5} das 5★ são o povo em destaque da estação. Se vier outro, a 5★ seguinte é o destaque. No pior caso, ${N * 2} velas.` : `${P5} das 5★ são uma das duas armas em destaque. Escolha uma como rota: se vier qualquer outra, a 5★ seguinte é a escolhida. No pior caso, ${N * 2} velas.`,
      `No máximo ${al.teto4} velas até a próxima 4★ ou mais.`, 'A contagem continua quando a estação troca. Cada altar tem a sua.',
      povos ? `Povo repetido vira Marca, até ${BT.MARCA}: +10% de potência e −5% de recarga cada. Toda 5★ dá também 10 de Cera, e toda 4★ dá 2.` : `Arma repetida sobe a Têmpera, até ${BT.TEMPERA}: +25% do efeito cada. Toda 5★ dá também 10 de Cera, e toda 4★ dá 2.`];
    this.folha('deta', this.topo(X.dTit) + `<p class="sb">${t(al.nome)} · ${t(e.nome)}</p><h3>${t(X.dProx)}</h3><table class="odds">${[5, 4, 3].map(r => `<tbody class="c${r}"><tr class="g"><th>${estr(r)}</th><td>${BT.pct(soma(r))}</td></tr>${L.filter(q => q.raro === r).map(q => `<tr><th>${nome(q.id)}${q.dest ? ` <em>${t(X.dDest)}</em>` : ''}</th><td>${BT.pct(q.p)}</td></tr>`).join('')}</tbody>`).join('')}</table><p class="pe">${t(X.dAtual)} ${t(X.dArr)}</p>
      <h3>${t(X.dGar)}</h3><ul class="regr">${txt.map(q => `<li>${q}</li>`).join('')}</ul>
      <h3>${t(X.dSubiu)}</h3>${this.grafico(al, s.n5 + 1)}<details class="tb"><summary>${t(X.dTab)}</summary><table class="odds"><tr class="g"><th>${t(X.dVela)}</th><td>${t(X.dChance)}</td></tr><tr><th>1–${al.sobe5 - 1}</th><td>${BT.pct(al.base5)}</td></tr>${Array.from({ length: N - al.sobe5 + 1 }, (_, i) => `<tr><th>${al.sobe5 + i}</th><td>${BT.pct(BT.chance5(al, al.sobe5 + i))}</td></tr>`).join('')}</table></details>
      <h3>${t(X.dLongo)}</h3><table class="odds"><tr><th>${estr(5)}</th><td>${f(X.dCada, { p: BT.pct(C.t5, 3), n: dec(1 / C.t5) })}</td></tr><tr><th>${estr(4)}</th><td>${f(X.dCada, { p: BT.pct(C.t4, 3), n: dec(1 / C.t4) })}</td></tr></table>`, () => {}, volta);
    this.ligaGrafico(al);
  }
  grafico(al, agora) {
    const W = 460, H = 178, l = 42, r = 10, tp = 12, b = 26, N = al.teto5, x = n => l + (n - 1) / (N - 1) * (W - l - r), y = p => tp + (1 - p) * (H - tp - b), pts = Array.from({ length: N }, (_, i) => x(i + 1).toFixed(1) + ' ' + y(BT.chance5(al, i + 1)).toFixed(1)), n = Math.min(N, agora), nx = x(n), dir = n < N * .62; this.gx = { W, H, l, r, x, y, N };
    return `<figure class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t(X.dSubiu)}">${[0, .5, 1].map(p => `<path class="gd" d="M${l} ${y(p)}H${W - r}"/><text x="${l - 7}" y="${y(p) + 4}" text-anchor="end">${p * 100}%</text>`).join('')}${[1, al.sobe5, N].map((k, i) => `<text x="${x(k)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}">${k}</text>`).join('')}<path class="ln" d="M${pts.join('L')}"/><path class="ag" d="M${nx} ${tp}V${H - b}"/><circle class="pt" cx="${nx}" cy="${y(BT.chance5(al, n))}" r="5"/><text class="rt" x="${nx + (dir ? 9 : -9)}" y="${tp + 12}" text-anchor="${dir ? 'start' : 'end'}">${t(X.dSua)}: ${n}</text><g class="cur" visibility="hidden"><path d="M0 ${tp}V${H - b}"/><circle r="5"/></g><rect x="${l}" y="0" width="${W - l - r}" height="${H - b}" fill="transparent"/></svg><figcaption hidden><b></b> <span></span></figcaption></figure>`;
  }
  // Passar o dedo ou o mouse lê a chance exata de cada vela.
  ligaGrafico(al) {
    const fig = this.ui.menu.querySelector('.graf'), g = this.gx; if (!fig) return; const s = fig.querySelector('svg'), c = fig.querySelector('.cur'), cap = fig.querySelector('figcaption');
    const move = e => { const q = s.getBoundingClientRect(), u = (e.clientX - q.left) / q.width * g.W, n = lim(Math.round((u - g.l) / (g.W - g.l - g.r) * (g.N - 1)) + 1, 1, g.N), p = BT.chance5(al, n), cx = g.x(n), cy = g.y(p); c.setAttribute('visibility', 'visible'); c.firstChild.setAttribute('transform', `translate(${cx} 0)`); c.lastChild.setAttribute('cx', cx); c.lastChild.setAttribute('cy', cy); cap.hidden = false; cap.firstChild.textContent = BT.pct(p); cap.lastChild.textContent = t(X.dVela).toLowerCase() + ' ' + n; cap.style.left = lim(cx / g.W * 100, 14, 84) + '%'; cap.style.top = Math.max(0, cy / g.H * 100 - 6) + '%'; };
    s.addEventListener('pointermove', move); s.addEventListener('pointerdown', move); s.addEventListener('pointerleave', () => { c.setAttribute('visibility', 'hidden'); cap.hidden = true; });
  }

  /* ───────── Histórico ───────── */
  hist() {
    this.tela = () => this.hist(); const pf = this.pf, alt = this.alt, al = BT.ALTARES[alt], H = pf.hist.filter(q => q.a === alt), C = H.filter(q => q.r === 5), S5 = C.filter(q => !q.t), s = pf.sorte[alt], nome = id => t(BT.premio(alt, id).nome), tot = s.total + s.trilha.n, media = S5.length ? S5.reduce((a, q) => a + q.n, 0) / S5.length : 0; this.garante(alt, C.map(q => q.id));
    this.folha('hist', this.topo(X.hist) + this.abas() + (H.length ? `<p class="l1 res"><b>${media ? f(X.hMedia, { n: nv(Math.round(media)) }) : f(X.hTotal, { n: nv(tot) })}</b>${media ? `<small>${f(X.hTotal, { n: nv(tot) })}</small>` : ''}</p>${C.length || s.n5 ? `<h3>${t(X.hCada)}</h3><ol class="cinco">${s.n5 ? `<li class="ag"><span></span><b>${t(X.hAgora)}</b><i style="--v:${s.n5 / al.teto5}"></i><em>${s.n5}</em></li>` : ''}${C.map(q => `<li style="--c:#${BT.premio(alt, q.id).cor}">${this.cv(alt, q.id, 96)}<b>${nome(q.id)}</b><i style="--v:${q.n / (q.t ? al.volta : al.teto5)}"></i><em>${q.n}</em></li>`).join('')}</ol>` : ''}<h3>${t(X.hLista)}</h3><ol class="tudo">${H.map(q => `<li class="c${q.r}">${estr(q.r)}<b>${nome(q.id)}</b><small>${q.t ? f(X.hTri, { n: q.n }) : q.r === 5 ? f(X.hNa, { n: q.n }) : ''}</small></li>`).join('')}</ol><p class="pe">${t(X.hGuarda)}</p>` : `<p class="vz">${t(X.hVazio)}</p>`), (x, v) => { if (x === 'aba') { this.alt = v; this.hist(); } }, () => { this.solta(); this.altar(); });
  }

  /* ───────── Coleção ───────── */
  cole(id) {
    const pf = this.pf, alt = this.alt, povos = alt === 'povos', T = povos ? BT.POVOS : BT.ACOS, C = povos ? pf.povos : pf.armas, uso = povos ? pf.povo : pf.arma || 'classe', H = BT.HEROIS[pf.heroi], classe = { raro: 0, cor: H.cor, cor2: H.cor2, nome: X.cClasse, lema: X.cClasseT }, L = Object.keys(T).sort((a, b) => T[b].raro - T[a].raro), tudo = L.length; if (!povos) L.push('classe'); if (!id || !L.includes(id)) id = uso; this.tela = () => this.cole(id); this.garante(alt, L.filter(k => k !== 'classe'));
    const sem = id === 'classe', w = sem ? classe : T[id], tem = sem || C[id] != null, n = sem ? 0 : C[id] || 0, max = povos ? BT.MARCA : BT.TEMPERA, foto = k => k === 'classe' ? `<canvas data-k="${pf.heroi}" width="160" height="160"></canvas>` : this.cv(alt, k); if (!this.demo) this.poe(povos ? { povo: id, arma: pf.arma } : { povo: pf.povo, arma: sem ? null : id }, w);
    const nivel = !tem ? t(X.cFalta) : id === 'humano' ? t(X.cIni) : sem || !n ? '' : f(povos ? X.marca : X.tempera, { n }), prox = !tem || sem || id === 'humano' ? '' : n >= max ? t(X.cMax) : f(povos ? X.cProxM : X.cProxT, { n: n + 1, a: this.num(alt, id, n), b: this.num(alt, id, n + 1), c: povos ? dec(T[id].hab.cd * BT.recargaDaMarca(n + 1)) : '' });
    this.folha('cole', this.topo(X.cole) + this.abas(k => X[k]) + `<section class="desta" style="--c:#${w.cor};--c2:#${w.cor2}"><div><p class="tit">${w.raro ? estr(w.raro) : ''}<small>${nivel}</small></p><h3>${t(w.nome)}</h3><p class="lm">${t(w.lema)}</p></div><nav>${tem ? `<button data-a="usa" data-v="${id}" ${uso === id ? 'disabled' : ''}>${uso === id ? t(X.emUso) : povos ? f(X.usarP, { n: t(w.nome) }) : t(X.usarA)}</button>` : ''}${sem ? '' : `<button data-a="acao">${t(this.demo ? X.vAltar : X.vAcao)}</button>`}</nav>${sem ? '' : this.quadroDe(alt, id, povos ? n : n || 1)}${prox ? `<p class="px">${prox}</p>` : ''}</section>
      <p class="l1 res"><small>${f(X.cTem, { n: L.filter(k => C[k] != null).length, t: tudo })}</small></p><div class="minis" style="--n:4">${L.map(k => { const q = k === 'classe' ? classe : T[k], m = C[k] || 0; return `<button data-a="ve" data-v="${k}" aria-pressed="${k === id}" class="${k === 'classe' || C[k] != null ? '' : 'nt'}${k === uso ? ' uso' : ''}" style="--c:#${q.cor}">${foto(k)}<span>${t(q.nome)}</span>${m ? `<em>${m}</em>` : ''}${q.raro ? estr(q.raro) : ''}</button>`; }).join('')}</div>`, (x, v) => {
      if (x === 'aba') { this.alt = v; this.solta(); this.cole(); } else if (x === 've') { this.solta(); this.cole(v); } else if (x === 'acao') { if (this.demo) this.solta(); else this.emAcao(alt, id); this.cole(id); } else if (x === 'usa') { this.usa(alt, v); this.cole(v); }
    }, () => { this.solta(); this.altar(); });
  }
  usa(alt, id) { const pf = this.pf; if (alt === 'povos') pf.povo = id; else pf.arma = id === 'classe' ? null : id; this.sujo = true; this.j.salva(); this.j.som.toca('aparo', { v: .4, w: .4 }); }

  /* ───────── Loja de mentira ───────── */
  loja() {
    this.tela = () => this.loja(); const pf = this.pf, pode = this.quer && BT.custo(pf, this.quer).ambar <= pf.ambar;
    this.folha('loja', this.topo(X.loja) + `<p class="selo">${t(X.lSim)}</p>${this.bolsa(1)}${this.caiu ? `<p class="nota1" role="status">${f(X.lCaiu, { n: mil(this.caiu) })}</p>` : this.falta && !pode ? `<p class="nota1" role="status">${f(X.lFalta, { n: mil(this.falta), q: nv(this.quer) })}</p>` : ''}${pode ? `<button class="vai" data-a="acende" data-v="${this.quer}" data-foco>${f(X.acender, { n: this.quer })}</button>` : this.quer ? this.trocar() : ''}
      <ul class="pac">${BT.PACOTES.map(q => { const a = BT.rendePacote(pf, q); return `<li><button data-a="pag" data-v="${q.id}">${ic('ambar')}<b>${mil(a)}</b><span>${t(q.nome)}</span><small>${!pf.compras[q.id] ? t(X.lDobro) : q.bonus ? f(X.lBonus, { n: mil(q.bonus) }) : ''}</small><em>${reais(q.reais)}<i>${mil(q.robux)} Robux</i></em></button></li>`; }).join('')}</ul><p class="pe">${t(X.lAviso)}</p><p class="pe"><b>${f(X.lGasto, { v: reais(pf.gasto) })}</b></p>`, (x, v) => { this.caiu = 0; if (x === 'pag') this.pag(v); else if (x === 'cera') { this.derrete(); this.nota = null; this.falta = Math.max(0, BT.custo(pf, this.quer).ambar - pf.ambar); this.loja(); } else if (x === 'acende') { this.falta = 0; this.acende(+v); } }, () => { this.caiu = 0; this.altar(); });
  }
  // O cartão é um desenho. A folha não tem nenhum campo para digitar.
  pag(id) {
    this.tela = () => this.pag(id); const q = BT.PACOTES.find(x => x.id === id), a = BT.rendePacote(this.pf, q);
    this.folha('pag', this.topo(X.lCart) + `<div class="cartao" aria-hidden="true"><b>Bonfire</b><i class="chip"></i><p>0000 0000 0000 0000</p><div><span>${t(X.lNome)}</span><span><small>${t(X.lVal)}</small>00/00</span></div><em>${t(X.lSim)}</em></div><p class="rec">${t(X.lRecebe)} ${ic('ambar')}<b>${mil(a)}</b><small>${f(X.lDa, { n: nv(Math.max(1, Math.round(a / BT.VELA.ambar))) })}</small></p><button class="vai" data-a="paga" data-foco>${f(X.lPagar, { v: reais(q.reais) })}</button><button class="mini" data-a="fechar" data-s="volta">${t(X.lOutro)}</button><p class="pe">${t(X.lAviso)} ${f(X.lNoRbx, { n: mil(q.robux) })}</p>`, x => { if (x !== 'paga') return; this.caiu = BT.compraFalsa(this.pf, id); this.j.salva(); const s = this.j.som, c = s.ctx ? s.ctx.currentTime : 0; [0, .07, .14, .22].forEach((d, i) => s.toca('pega', { v: .55, r: 1 + i * .12, t: c + d, w: .3 })); this.loja(); }, () => this.loja());
  }

  /* ───────── Bancada de testes ───────── */
  banc(res) {
    this.tela = () => this.banc(res); const pf = this.pf, alt = this.alt, al = BT.ALTARES[alt], R = this.pol, bt = (a, v, x, on) => `<button data-a="${a}" data-v="${v}" ${on == null ? '' : `aria-pressed="${!!on}"`}>${x}</button>`;
    this.folha('banc', this.topo(X.banc) + `<p class="sb">${t(X.bAviso)}</p>${this.nota ? `<p class="nota1" role="status">${this.nota}</p>` : ''}<h3>${t(X.bPol)}</h3><p>${t(X.bPolT)}</p><pre>PolicyService:GetPolicyInfoForPlayerAsync(player)</pre><p>${t(X.bResp)}</p><pre class="rp">${!R ? '…' : R.falhou ? 'pcall → false\nArePaidRandomItemsRestricted = <b>true</b>' : `pcall → true\nArePaidRandomItemsRestricted = <b>${!!R.ArePaidRandomItemsRestricted}</b>`}</pre><div class="ch">${bt('restr', '', `${t(X.bLiga)}: ${t(pf.restrito ? X.sim : X.nao)}`, pf.restrito)}${bt('falha', '', `${t(X.bFalha)}: ${t(pf.politicaFalha ? X.sim : X.nao)}`, pf.politicaFalha)}</div>
      <h3>${t(X.bMoeda)}</h3><div class="ch">${bt('mais', 'ambar', '+' + mil(1600) + ' ' + t(X.ambar))}${bt('mais', 'velas', '+' + nv(10))}${bt('estac', '', f(X.bEst, { x: t(BT.ESTACOES[(this.est.i + 1) % BT.ESTACOES.length].nome) }))}${bt('zera', '', t(X.bZera))}</div>
      <h3>${t(X.bSim)} · ${t(al.nome)}</h3><p>${t(X.bSimT)}</p>${res ? `<table class="odds sim"><tr class="g"><th></th><td>${t(X.bMed)}</td><td>${t(X.bProm)}</td></tr>${res.map(q => `<tr><th>${q[0]}</th><td>${q[1]}</td><td>${q[2]}</td></tr>`).join('')}</table>` : ''}<div class="ch">${bt('simula', '', t(X.bRoda))}</div>`, (x, v, q) => {
      this.nota = null; if (x === 'restr') pf.restrito = !pf.restrito; else if (x === 'falha') pf.politicaFalha = !pf.politicaFalha; else if (x === 'mais') { pf[v] += v === 'ambar' ? 1600 : 10; this.nota = `${t(X.ambar)}: ${mil(pf.ambar)} · ${t(X.velas)}: ${mil(pf.velas)}`; }
      else if (x === 'estac') { pf.pulaEst = ((pf.pulaEst || 0) + 1) % BT.ESTACOES.length; this.foco = {}; this.nota = t(this.est.nome); } else if (x === 'zera') { pf.sorte[alt] = BT.sorteNova(); pf.hist = pf.hist.filter(h => h.a !== alt); this.nota = t(X.bZerou); } else if (x === 'simula') { q.disabled = true; q.textContent = t(X.bRod); setTimeout(() => this.simula(alt), 30); return; } else return;
      this.j.salva(); if (x === 'restr' || x === 'falha') this.confere(); this.banc(res);
    }, () => { this.nota = null; this.solta(); this.altar(); });
  }
  // Acende de mentira, com um perfil descartável e o mesmo BT.acende do altar.
  simula(alt) {
    const N = 200000, al = BT.ALTARES[alt], e = this.est, z = BT.arruma(BT.PERFIL()), alvo = e[alt + '5'][0], tela = this.tela; z.velas = N; if (al.rota) z.sorte[alt].rota = alvo; let feitas = 0, c5 = 0, c4 = 0, m5 = 0, de = 0, md = 0, nd = 0; const passo = () => {
      if (this.tela !== tela || this.r) return; for (let k = 0; k < 1000; k++) for (const q of BT.acende(z, alt, 10, this.S, { estacao: e, restrito: false })) { feitas++; de++; if (q.raro === 5) { c5++; m5 = Math.max(m5, q.n); } else if (q.raro === 4) c4++; if (q.id === alvo) { nd++; md = Math.max(md, de); de = 0; } } if (feitas < N) return setTimeout(passo, 0);
      // Destaque no longo prazo: a 5★ acerta com p; errando, a seguinte é certa. Em média são 2 − p vezes a espera por uma 5★.
      const C = BT.consolida(al), p = al.dest5 / (al.rota ? e[alt + '5'].length : 1), alv = BT.mediaDoAltar(al) * (2 - p); this.banc([[t(X.b5), BT.pct(c5 / N, 3), BT.pct(C.t5, 3)], [t(X.b4), BT.pct(c4 / N, 3), BT.pct(C.t4, 3)], [t(X.bP5), nv(m5), f(X.bNo, { n: al.teto5 })], [t(X.bMd), nv(dec(N / nd)), nv(dec(alv))], [t(X.bPd), nv(md), f(X.bNo, { n: al.teto5 * 2 })]]);
    }; passo();
  }

  /* ───────── A cena das velas ───────── */
  acende(q) {
    const j = this.j, pf = this.pf; if (!this.pol) return; const R = BT.acende(pf, this.alt, q, this.S, { estacao: this.est, restrito: this.restrito, agora: Date.now() });
    if (!R) { this.falta = BT.custo(pf, q).ambar - pf.ambar; this.quer = q; this.caiu = 0; if (this.r) this.encerra(); return this.loja(); }
    // Grava antes da cena: fechar a página no meio não desfaz nem repete o sorteio.
    j.salva(); this.garante(this.alt, R.map(r => r.id)); this.revela(R);
  }
  vela(i) { return this.j.pal.velas[this.r.R.length === 1 ? 4 : i]; }
  revela(R) {
    const j = this.j, p = j.pal, n = R.length, so = n === 1; this.demo = false; this.nota = null; this.falta = this.quer = 0; j.est = 'revela'; j.dem = null; p.esconde = true; p.tira(); p.rito = 1; this.cenaK = '';
    // Hora de cada vela mostrar a cor: as raras seguram um pouco mais.
    let a = .55 + n * .11 + .35; const T = R.map(r => a += so ? .4 : r.raro === 5 ? .55 : r.raro === 4 ? .26 : .07);
    this.r = { R, T, fim: a + (R.some(q => q.raro === 5) ? 1.15 : .7), t: 0, i: 0, k: 0, v: -1, fase: 'velas', L: R.filter(q => q.raro > 3) }; for (const v of p.velas) { v.a = 0; v.c = 1; v.k = 16; }
    this.plano(so); this.ui.abre('rev', `<button class="toda" data-a="segue" data-s="nada" data-foco aria-label="${t(X.adianta)}"></button><button class="pula" data-a="pula" data-s="volta">${t(X.pular)}</button>`, { grupo: 'rev', a: x => x === 'pula' ? this.grade() : this.segue(), fecha: () => this.grade() });
  }
  // Enquadra as dez velas, qualquer que seja o formato da tela.
  plano(so) {
    const j = this.j, A = j.nex.altar, cm = j.pal.cam, asp = this.ui.w / this.ui.h, meia = so ? .62 : 2.5, d = so ? 3.6 : 5.7, fov = lim(Math.atan(meia / d / asp) * 360 / PI, so ? 30 : 38, 84), p = A.em(so ? -.6 : 0, so ? 2.05 : 2.5, d - 1.5), a = A.em(so ? -.26 : 0, so ? 1.5 : 1.62, -1.45); if (!cm.fixa) { cm.o = [...cm.o]; cm.l = [...cm.l]; } cm.fixa = { p, a, fov, k: 5, luz: .3 };
  }
  quadro(dt) {
    const r = this.r; if (!r) return; const p = this.j.pal, som = this.j.som, ef = p.ef, n = r.R.length; r.t += dt; if (r.fig && r.fig.e.some > 0) r.fig.e.some = Math.max(0, r.fig.e.some - dt * 1.7); if (r.fase !== 'velas') return;
    while (r.i < n && r.t >= .55 + r.i * .11) { const v = this.vela(r.i); v.a = .34; v.c = 1; ef.jato(0, 7, v.x, v.y + .1, v.z, { raio: .05, v0: .6, v1: 1.8, sobe: 1.4, t0: .2, t1: .5, s0: .03, s1: .07, cor: ['8fd0ff', 'ffffff'], g: 3 }); som.toca('ko' + NOTAS[n === 1 ? 5 : r.i], { v: .5, w: .6, fixo: 1 }); r.i++; }
    if (r.i >= n && !r.sus) { r.sus = 1; som.toca('carga', { v: .35, r: .8, w: .5 }); }
    while (r.k < n && r.t >= r.T[r.k]) {
      const q = r.R[r.k], v = this.vela(r.k); r.k++; if (q.raro < 4) { v.a = .3; continue; } const c = TELA[q.raro], cinco = q.raro === 5; v.c = cinco ? 3 : 2; v.a = cinco ? .82 : .56; v.k = 22;
      ef.jato(cinco ? 5 : 0, cinco ? 34 : 14, v.x, v.y + .15, v.z, { raio: .1, v0: 1, v1: cinco ? 4.6 : 2.8, sobe: 1.6, t0: .4, t1: cinco ? 1.3 : .8, s0: .06, s1: cinco ? .24 : .13, cor: [c, 'ffffff'], g: 2 }); this.j.img.clareia(v.x, v.y + .6, v.z, parseInt(c, 16), cinco ? 120 : 50, 5);
      if (cinco) { const [x, y, z] = this.j.nex.altar.palco; p.fx.flash = .42; ef.onda(5, x, y + .04, z, 2.4, 1.4, c, 1); som.baixa(.3, 1.2); som.toca('gongo', { v: .85, w: .7 }); som.toca('sino', { v: .6, r: 1.25, w: .8, fixo: 1 }); } else som.toca('sino', { v: .38, r: 1.7, w: .6, fixo: 1 });
    }
    if (r.t >= r.fim) this.segue();
  }
  segue() { const r = this.r; if (!r || r.fase === 'grade') return; r.fase = 'premio'; if (++r.v < r.L.length) this.premio(r.L[r.v]); else this.grade(); }
  // Uma peça rara por vez: corpo ou arma no altar, nome, habilidade e o que mudou na coleção.
  premio(q) {
    const j = this.j, p = j.pal, r = this.r, A = j.nex.altar, alt = q.alt, povos = alt === 'povos', w = BT.premio(alt, q.id), cinco = q.raro === 5, [x, y, z] = A.palco, som = j.som, ult = r.v >= r.L.length - 1; p.tira(); r.fig = null; for (const v of p.velas) { v.a = .26; v.k = 5; }
    if (povos) r.fig = p.figura(this.pf.heroi, x, z, A.yaw + .3, { povo: q.id, y, abre: 1, some: 1 }); else { const c = A.em(0, 1.78, .55); p.flutua = { heroi: this.pf.heroi, id: q.id, x: c[0], y: c[1], z: c[2], s: 1.12, t: 0 }; }
    j.larg = 33; j.enq(...A.em(-1.0, 1.72, cinco ? 5.0 : 5.5), ...A.em(0, this.pe ? 2.3 : 1.5, .4), this.pe ? 42 : 36, true); p.fx.flash = cinco ? .4 : .16; p.ef.onda(5, x, y + .04, z, cinco ? 2.2 : 1.6, 2.2, w.cor, 1); p.ef.feixe(x, y, z, cinco ? 1.1 : .7, 6, cinco ? 1 : .6, w.cor); p.ef.jato(5, cinco ? 46 : 20, x, y + .4, z, { raio: 1.1, v0: .4, v1: 2.6, sobe: 1.6, t0: .7, t1: 1.8, s0: .06, s1: cinco ? .24 : .16, cor: [w.cor, w.cor2], g: -.4 });
    const c = som.ctx ? som.ctx.currentTime : 0; if (cinco) { som.toca('gongo', { v: .5, w: .6 }); [12, 17, 19, 24].forEach((s, i) => som.toca('ko' + s, { v: .5, w: .7, t: c + .08 + i * .1, fixo: 1 })); } else [7, 12].forEach((s, i) => som.toca('ko' + s, { v: .42, w: .6, t: c + .05 + i * .09, fixo: 1 }));
    const tag = q.cheio ? f(X.cheio, { n: q.cera }) : q.novo ? t(povos ? X.novoP : X.novoA) : `${f(povos ? X.marca : X.tempera, { n: q.nivel })}`, C = this.pf[povos ? 'povo' : 'arma'] === q.id;
    this.ui.abre('rev premio r' + q.raro, `<button class="toda" data-a="segue" data-s="nada" tabindex="-1" aria-hidden="true"></button><section class="carta" style="--c:#${w.cor};--c2:#${w.cor2}"><p>${estr(q.raro)}</p><h2>${t(w.nome)}</h2><p class="tag${q.novo ? ' nv' : ''}">${tag}</p><p class="lm">${t(w.lema)}</p>${this.quadroDe(alt, q.id, q.nivel)}<nav><button data-a="segue" data-foco>${t(ult ? r.R.length > 1 ? X.ver : X.segueUm : X.proxima)}</button><button data-a="usa" ${C ? 'disabled' : ''}>${t(C ? X.emUso : X.usar)}</button></nav></section><button class="pula" data-a="pula" data-s="volta">${t(X.pular)}</button>`, { grupo: 'rev', a: (k, _, b) => { if (k === 'pula') this.grade(); else if (k === 'usa') { this.usa(alt, q.id); b.disabled = true; b.textContent = t(X.emUso); } else this.segue(); }, fecha: () => this.grade() });
  }
  grade() {
    const p = this.j.pal, r = this.r, n = r.R.length, alt = this.alt, povos = alt === 'povos', soma = k => r.R.reduce((a, q) => a + (q[k] || 0), 0), S = r.R.slice().sort((a, b) => b.raro - a.raro); r.fase = 'grade'; p.tira(); r.fig = null; r.R.forEach((q, i) => { const v = this.vela(i); v.c = q.raro - 2; v.a = .3; v.k = 8; }); this.plano(false);
    this.ui.abre('rev grade', `<div class="cx"><ol class="n${n}">${S.map((q, i) => { const w = BT.premio(alt, q.id); return `<li class="r${q.raro}" style="--c:#${w.cor};--i:${i}">${q.raro > 3 ? this.cv(alt, q.id, 192) : `<span class="ic">${ic(q.id === 'toco' ? 'vela' : q.id === 'resina' ? 'ambar' : 'brasa')}</span>`}<b>${t(w.nome)}</b>${estr(q.raro)}<small>${q.raro === 3 ? '+' + q.brasas + ' ' + t(X.brasas) : q.novo ? `<em>${t(X.novo)}</em>` : q.cheio ? '+' + q.cera + ' ' + t(X.cera) : f(povos ? X.marca : X.tempera, { n: q.nivel })}</small></li>`; }).join('')}</ol><p class="soma">${soma('brasas') ? `${ic('brasa')}<span>+<b>${mil(soma('brasas'))}</b> ${t(X.brasas)}</span>` : ''}${soma('cera') ? `${ic('cera')}<span>+<b>${mil(soma('cera'))}</b> ${t(X.cera)}</span>` : ''}</p><nav><button data-a="volta" data-foco>${t(X.vAltar)}</button><button data-a="mais">${f(X.mais, { n })}${this.preco(n)}</button></nav></div>`, { grupo: 'rev', a: x => { if (x === 'mais') this.acende(n); else this.fimDaCena(); }, fecha: () => this.fimDaCena() });
    for (const c of this.ui.menu.querySelectorAll('canvas[data-k]')) this.ui.foto(c, c.dataset.k);
  }
  encerra() { const p = this.j.pal; this.r = null; this.j.est = 'conversa'; p.tira(); p.rito = 0; this.chamas(.2, 0); this.cenaK = ''; }
  fimDaCena() { const c = this.r.R.some(q => q.raro === 5); this.encerra(); this.diz = c ? FALAS.cinco : FALAS.resto; this.altar(); }
};
})(typeof window !== 'undefined' ? window : globalThis);
