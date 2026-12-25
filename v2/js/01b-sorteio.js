// Altar das Velas: povos e armas sorteados, garantia, moedas, loja e a trava de região e idade.
// Só dados e contas. No Roblox este arquivo inteiro fica no servidor: o cliente pede, o servidor sorteia e devolve.
(function (G) {
'use strict';
const BT = G.BT = G.BT || {}, { c, p, g, arco, linha, disco } = BT.golpe;

/* ───────── Povos ─────────
   Cada povo dá uma habilidade, que vale para qualquer classe. hab segue o mesmo formato dos golpes de 01-regras.
   raro 5 e 4 saem no altar; raro 3 é o Humano, que todo mundo já tem. */
BT.POVOS = {
  humano: { raro: 3, cor: 'ffd08a', cor2: 'fff1d0', nome: ['Humano', 'Human'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Não nasceu com nada de especial. Dá um jeito assim mesmo.', 'Born with nothing special. Finds a way anyway.'],
    hab: { id: 'jeito', nome: ['Jeitinho Humano', 'Human Knack'], cd: 28, desc: ['Zera a recarga das três técnicas e recupera {n} de vida.', 'Resets all three techniques and restores {n} health.'], n: m => Math.round(8 * m),
      dur: .5, corta: .3, inv: .3, arm: 1, seg: [c(.12, .24, -90, 60, -150, { pe: 1 })], hit: [], chama: { t: .2, tipo: 'jeito', cura: 8, chama: 10 } } },
  kitsune: { raro: 5, cor: 'b07bff', cor2: 'f1dcff', nome: ['Kitsune', 'Kitsune'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Raposa de dois mundos. O fogo dela escolhe quem queimar.', 'A fox of two worlds. Its fire picks who burns.'],
    hab: { id: 'raposa', nome: ['Fogo de Raposa', 'Foxfire'], cd: 13, desc: ['Nove chamas dançam em volta de você e caçam os inimigos sozinhas. Cada uma explode com {n}% da força.', 'Nine flames dance around you and hunt foes on their own. Each bursts for {n}% power.'], n: m => Math.round(190 * m),
      dur: .5, corta: .3, arm: 1, inv: .3, seg: [c(.1, .22, -90, 60, -140, { pe: 1 })], hit: [disco(.2, 3.6, .8, 6, { s: 3, q: 6 })], chama: { t: .2, tipo: 'raposa', n: 9, r: 2.6, d: 1.9, q: 9 } } },
  draconico: { raro: 5, cor: 'ff5a2e', cor2: 'ffd27a', nome: ['Dracônico', 'Dragonblood'], tipo: ['Essência', 'Essence'],
    lema: ['Sangue antigo no peito. Quando respira fundo, sai fogo.', 'Old blood in the chest. Breathe deep, and fire comes out.'],
    hab: { id: 'sopro', nome: ['Sopro Dracônico', 'Dragon Breath'], cd: 15, desc: ['Um cone de fogo que você gira enquanto anda, sofrendo menos dano. O chão continua queimando. Soma {n}% da força.', 'A cone of fire you steer while walking, taking less damage. The ground keeps burning. {n}% power in total.'], n: m => Math.round(970 * m),
      dur: 1.75, corta: 1.62, inv: .5, anda: .5, arm: 1, res: .4, mira: 1, sopro: 1, seg: [p(.12, 1.58)], hit: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => arco(.26 + i * .13, 8.6, 27, .75, 2.2, { q: 8, chao: i % 3 === 1 })).concat(arco(1.6, 9.2, 32, 2.2, 10, { s: 6, q: 24, treme: .5 })) } },
  nefilim: { raro: 5, cor: 'ffe08a', cor2: 'fffbe6', nome: ['Nephilim', 'Nephilim'], tipo: ['Essência', 'Essence'],
    lema: ['Metade daqui, metade de um lugar com mais luz.', 'Half from here, half from somewhere brighter.'],
    hab: { id: 'planar', nome: ['Marca Planar', 'Planar Mark'], cd: 18, desc: ['Uma coluna de luz cai em você: recupera {n} de vida, atordoa quem está em volta e apaga flechas.', 'A pillar of light falls on you: restores {n} health, stuns those around and snuffs out arrows.'], n: m => Math.round(20 * m),
      dur: .9, corta: .68, inv: .95, arm: 1, alto: [.1, .82, 1.1], seg: [c(.16, .32, -90, 60, -150, { pe: 1 })], hit: [disco(.42, 8, 3, 4, { q: 24, tonto: 2.2, treme: .7 })], chama: { t: .42, tipo: 'planar', cura: 20 } } },
  vampiro: { raro: 5, cor: 'e0405f', cor2: 'ffd0dc', nome: ['Vampiro', 'Vampire'], tipo: ['Essência', 'Essence'],
    lema: ['A noite reconhece quem é da casa.', 'The night knows its own.'],
    hab: { id: 'noite', nome: ['Presença da Noite', 'Presence of the Night'], cd: 16, desc: ['Você vira uma nuvem de morcegos: ninguém acerta, todo mundo perde vigor e você recupera até {n} de vida.', 'You become a cloud of bats: nothing can hit you, everyone loses vigor and you restore up to {n} health.'], n: m => Math.round(20 * m),
      dur: 1.75, corta: 1.62, inv: 1.85, arm: 1, anda: 1.45, some: 3, dreno: 20, seg: [g(.05, 1.6, 2, { p: 0 })], hit: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => disco(.2 + i * .15, 3.3, .5, 1.2, { q: 4, dreno: .8 })).concat(disco(1.62, 4.8, 2.1, 11, { s: 7, q: 14, treme: .5 })) } },
  orc: { raro: 4, cor: '7fbf4d', cor2: 'e6f7c8', nome: ['Orc', 'Orc'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Fala alto, bate forte e não recua.', 'Loud voice, heavy hand, no step back.'],
    hab: { id: 'grito', nome: ['Presença Ameaçadora', 'Menacing Presence'], cd: 20, desc: ['Um grito que trava quem está perto. Por 7 segundos você bate {n}% mais forte.', 'A roar that freezes those nearby. For 7 seconds you hit {n}% harder.'], n: m => Math.round(28 * m),
      dur: .75, corta: .55, inv: .4, arm: 1, seg: [c(.2, .32, -90, 50, -130, { pe: 1 })], hit: [disco(.34, 7.5, .8, 3, { q: 12, tonto: 1.1, treme: .5 })], chama: { t: .34, tipo: 'furia', dur: 7, k: .28 } } },
  elfo: { raro: 4, cor: '9fc4ff', cor2: 'f2f7ff', nome: ['Elfo Lunareth', 'Lunareth Elf'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Povo da lua prateada. Luta em silêncio e cura sem pressa.', 'People of the silver moon. Fights in silence, mends without haste.'],
    hab: { id: 'luar', nome: ['Bruma Serenante', 'Soothing Mist'], cd: 20, desc: ['Um círculo de luar por 7 segundos. Lá dentro os inimigos ficam lentos, esquecem de atacar, e você recupera até {n} de vida.', 'A circle of moonlight for 7 seconds. Inside, foes slow down and forget to attack, and you restore up to {n} health.'], n: m => Math.round(21 * m),
      dur: .6, corta: .4, arm: 1, inv: .3, seg: [c(.12, .26, -90, 60, -140, { pe: 1 })], hit: [disco(.28, 6, .8, 2, { q: 6, gelo: 1 })], chama: { t: .28, tipo: 'luar', r: 6, dur: 7, d: .28, cura: 3 } } },
  anao: { raro: 4, cor: 'd9b27a', cor2: 'fff0d2', nome: ['Anão da Montanha', 'Mountain Dwarf'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['A montanha emprestou a teimosia.', 'The mountain lent its stubbornness.'],
    hab: { id: 'pedra', nome: ['Estabilidade da Montanha', "Mountain's Stability"], cd: 21, desc: ['Pele de pedra por 9 segundos: segura {n} de dano, nada derruba você, e o que sobrar estoura no fim.', 'Stone skin for 9 seconds: soaks {n} damage, nothing staggers you, and whatever remains bursts at the end.'], n: m => Math.round(24 * m),
      dur: .55, corta: .35, arm: 1, inv: .3, seg: [c(.16, .28, 90, 130, -50, { pe: 1 })], hit: [disco(.26, 4.8, 1, 6, { s: 3, q: 12, treme: .5 })], chama: { t: .2, tipo: 'pedra', v: 24, dur: 9, r: 5.4, d: 2 } } },
  minotauro: { raro: 4, cor: 'c98a5a', cor2: 'ffe2c4', nome: ['Minotauro', 'Minotaur'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Linha reta. O resto sai da frente.', 'Straight ahead. Everything else moves.'],
    hab: { id: 'chifre', nome: ['Investida Esmagadora', 'Crushing Charge'], cd: 11, desc: ['Treze metros de cabeça baixa. Arremessa quem ficou na frente e atordoa quem sobrou em volta. Soma {n}% da força.', 'Thirteen meters, head down. Hurls whoever stood in the way and stuns the rest around you. {n}% power in total.'], n: m => Math.round(740 * m),
      dur: .98, corta: .78, inv: .95, arm: 1, passo: [.14, .66, 13], chifres: 1, seg: [p(.1, .62, { pe: 1 })], hit: [.2, .32, .44, .56].map(t => linha(t, 3, 2.1, .9, 6, { s: 4, q: 10 })).concat(arco(.68, 4.8, 85, 3.2, 16, { s: 9, q: 40, treme: .9 }), disco(.7, 7, .6, 3, { q: 10, tonto: 1.4 })) } },
  talorin: { raro: 4, cor: '8fe0d0', cor2: 'effffb', nome: ['Talorin', 'Talorin'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Asas grandes, paciência curta.', 'Great wings, short patience.'],
    hab: { id: 'asas', nome: ['Asas de Talorin', 'Talorin Wings'], cd: 14, desc: ['Duas batidas de asa puxam todo mundo. A terceira joga longe, com {n}% da força.', 'Two wingbeats drag everyone in. The third hurls them away for {n}% power.'], n: m => Math.round(280 * m),
      dur: 1.15, corta: .92, inv: .95, arm: 1, alto: [.06, .96, 2], seg: [g(.5, .82, 1, { p: 0 })], hit: [disco(.22, 9.5, .5, -9, { puxa: 1, q: 6 }), disco(.46, 9.5, .5, -7, { puxa: 1, q: 6 }), disco(.8, 7.5, 2.8, 16, { s: 9, q: 16, treme: .6 })] } },
  goblin: { raro: 4, cor: 'c8d84a', cor2: 'fbffcf', nome: ['Goblin', 'Goblin'], tipo: ['Folken', 'Folken'],
    lema: ['Todo lixo explode, se você souber pedir.', 'All junk explodes, if you ask it nicely.'],
    hab: { id: 'sucata', nome: ['Instinto de Sucata', 'Scrap Instinct'], cd: 11, desc: ['Cinco bombas feitas de resto. Cada uma explode com {n}% da força.', 'Five bombs made of leftovers. Each bursts for {n}% power.'], n: m => Math.round(210 * m),
      dur: .6, corta: .4, arm: 1, seg: [c(.08, .18, 176, 120, -110, { arma: 1 }), c(.26, .36, 4, 120, -110)], hit: [], chama: { t: .16, tipo: 'sucata', n: 5, r: 3.1, d: 2.1, q: 13 } } }
};
for (const k in BT.POVOS) BT.POVOS[k].id = k;
BT.MARCA = 6;                                          // cópias repetidas viram Marcas, até esta
BT.poderDaMarca = m => 1 + .1 * (m || 0);              // +10% de potência por Marca
BT.recargaDaMarca = m => 1 - .05 * (m || 0);           // -5% de recarga por Marca

/* ───────── Armas ─────────
   Tomam a forma da arma da classe: servem ao montante, à alabarda e às adagas.
   forca é bônus fixo. v é o efeito na Têmpera 1; cada Têmpera soma 25% dele. */
BT.ACOS = {
  dobra: { raro: 5, cor: 'a86bff', cor2: 'e9d6ff', forca: .14, v: .8, nome: ['Dobra do Castelo', 'Castle Fold'],
    desc: ['A cada 5 golpes da sequência o espaço dobra, e o corte se repete com {n}% da força.', 'Every 5th combo hit folds space, and the cut repeats at {n}% power.'],
    lema: ['Um pedaço de parede que nunca aceitou ficar parado.', 'A piece of wall that never agreed to stay put.'] },
  trovao: { raro: 5, cor: 'ffe86b', cor2: 'fffbd2', forca: .14, v: 1.5, nome: ['Trovão Guardado', 'Kept Thunder'],
    desc: ['A cada 10 acertos, raios caem em 3 inimigos com {n}% da força.', 'Every 10 hits, lightning strikes 3 foes at {n}% power.'],
    lema: ['A tempestade passou. Esta parte dela ficou.', 'The storm moved on. This part of it stayed.'] },
  inverno: { raro: 5, cor: '7fdcff', cor2: 'e8fbff', forca: .14, v: .8, nome: ['Inverno dos Volgram', 'Volgram Winter'],
    desc: ['Acertos deixam lento. Quem cai lento se parte em gelo e fere em volta com {n}% da força.', 'Hits slow. A slowed foe shatters when it falls, wounding those nearby at {n}% power.'],
    lema: ['Forjada onde os gigantes guardam o frio para depois.', 'Forged where the giants keep the cold for later.'] },
  brasa: { raro: 5, cor: 'ff6a20', cor2: 'ffd9a0', forca: .14, v: .55, nome: ["Brasa de Pyrrak'Zul", "Ember of Pyrrak'Zul"],
    desc: ['Golpes fortes deixam o chão em chamas por 3 segundos: {n}% da força a cada instante.', 'Strong attacks set the ground ablaze for 3 seconds: {n}% power per pulse.'],
    lema: ['Ainda quente. Não pergunte de quem.', "Still warm. Don't ask whose."] },
  quebra: { raro: 4, cor: 'ff6a5e', cor2: 'ffd9d4', forca: .07, v: .22, nome: ['Quebra-Patente', 'Rankbreaker'],
    desc: ['{n}% mais dano em oficiais e chefes.', '{n}% more damage to officers and bosses.'], lema: ['Não liga para título.', 'Titles mean nothing to it.'] },
  ligeira: { raro: 4, cor: 'ffc7a0', cor2: 'fff0e2', forca: .07, v: .1, nome: ['Ligeirinha', 'Quicksilver'],
    desc: ['Sequência de golpes {n}% mais rápida.', 'Combo strikes {n}% faster.'], lema: ['Quando você viu, já foi.', 'By the time you see it, it is done.'] },
  sereno: { raro: 4, cor: '8fd0ff', cor2: 'e6f5ff', forca: .07, v: .16, nome: ['Sereno', 'Night Dew'],
    desc: ['{n}% de chance de deixar lento a cada acerto.', '{n}% chance to slow on every hit.'], lema: ['Fria como a grama antes do sol.', 'Cold as grass before the sun.'] },
  pavio: { raro: 4, cor: 'ffb14a', cor2: 'fff0c8', forca: .07, v: .22, nome: ['Pavio Curto', 'Short Fuse'],
    desc: ['A Chama enche {n}% mais rápido.', 'The Flame fills {n}% faster.'], lema: ['Não precisa de muito para acender.', 'It takes very little to set it off.'] },
  bocarra: { raro: 4, cor: '8ee39a', cor2: 'e6ffea', forca: .07, v: .12, nome: ['Bocarra', 'Wide Maw'],
    desc: ['Golpes fortes com área {n}% maior.', 'Strong attacks reach {n}% wider.'], lema: ['Sempre cabe mais um.', 'There is always room for one more.'] },
  gato: { raro: 4, cor: 'd6c4ff', cor2: 'f5f0ff', forca: .07, v: .3, nome: ['Pé de Gato', 'Cat Foot'],
    desc: ['A esquiva volta {n}% mais rápido.', 'Your dodge returns {n}% faster.'], lema: ['Cai sempre em pé.', 'Always lands on its feet.'] }
};
for (const k in BT.ACOS) BT.ACOS[k].id = k;
BT.TEMPERA = 5;
BT.efeitoDaArma = (id, t) => BT.ACOS[id].v * (1 + .25 * (Math.max(1, t || 1) - 1));

/* Velas comuns: sempre rendem Brasas, então nenhuma vela acesa sai vazia. */
BT.SOBRAS = {
  toco: { raro: 3, brasas: 4, cor: '8fd0ff', nome: ['Toco de Vela', 'Candle Stub'] },
  resina: { raro: 3, brasas: 7, cor: '8fd0ff', nome: ['Resina Dourada', 'Golden Resin'] },
  pavio3: { raro: 3, brasas: 12, cor: '8fd0ff', nome: ['Pavio Trançado', 'Braided Wick'] }
};
BT.premio = (alt, id) => BT.SOBRAS[id] || (alt === 'povos' ? BT.POVOS : BT.ACOS)[id];

/* ───────── Altares: as contas da garantia ─────────
   A chance de 5 estrelas fica parada em base5, sobe a cada vela a partir de sobe5 e chega a 100% em teto5.
   dest5 e dest4 são a parte que vai para os destaques da estação; quem erra tem o próximo destaque garantido. */
BT.ALTARES = {
  povos: { id: 'povos', nome: ['Velas dos Povos', 'Candles of the Peoples'], sub: ['Cada vela guarda a memória de um povo.', 'Each candle keeps the memory of a people.'],
    base5: .006, sobe5: 74, teto5: 90, c5: n => .006 + .06 * Math.max(0, n - 73), dest5: .55,
    base4: .051, teto4: 10, c4: n => n < 9 ? .051 : n < 10 ? .561 : 1, dest4: .5, volta: 80, cada4: 8 },
  acos: { id: 'acos', nome: ['Velas do Aço', 'Candles of Steel'], sub: ['Cada vela lembra uma arma que se perdeu.', 'Each candle remembers a weapon that was lost.'],
    base5: .007, sobe5: 63, teto5: 80, c5: n => n < 74 ? .007 + .07 * Math.max(0, n - 62) : .777 + .035 * (n - 73), dest5: .75,
    base4: .06, teto4: 10, c4: n => n < 8 ? .06 : n < 9 ? .66 : n < 10 ? .96 : 1, dest4: .75, volta: 70, cada4: 7, rota: 1 }
};
BT.chance5 = (al, n) => n >= al.teto5 ? 1 : Math.min(1, al.c5(n));
BT.chance4 = (al, n) => n >= al.teto4 ? 1 : al.c4(n);
// Média de velas até uma 5 estrelas, já com a garantia. O inverso é a taxa consolidada.
BT.mediaDoAltar = al => { let vivo = 1, m = 0; for (let n = 1; n <= al.teto5; n++) { const q = BT.chance5(al, n); m += n * vivo * q; vivo *= 1 - q; } return m; };

// Taxas de longo prazo das 5 e das 4 estrelas juntas, pela conta exata de todos os estados da garantia.
BT.consolida = al => {
  if (al.taxa) return al.taxa; const A = al.teto5, B = 12; let v = new Float64Array(A * B), t5 = 0, t4 = 0; v[0] = 1;
  for (let k = 0; k < 1600; k++) { const w = new Float64Array(A * B); t5 = t4 = 0; for (let i = 0; i < A; i++) { const p5 = BT.chance5(al, i + 1); for (let j = 0; j < B; j++) { const m = v[i * B + j]; if (!m) continue; const p4 = Math.min(1 - p5, BT.chance4(al, j + 1)), jj = Math.min(j + 1, B - 1); t5 += m * p5; t4 += m * p4; w[jj] += m * p5; if (i + 1 < A) { w[(i + 1) * B] += m * p4; w[(i + 1) * B + jj] += m * (1 - p5 - p4); } } } v = w; }
  return al.taxa = { t5, t4 };
};

/* Estações: trocam os destaques a cada três semanas. A garantia guardada passa de uma para a outra. */
BT.ESTACOES = [
  { nome: ['Estação da Raposa', 'Season of the Fox'], povos5: ['kitsune'], povos4: ['talorin', 'orc'], acos5: ['dobra', 'trovao'], acos4: ['quebra', 'ligeira'] },
  { nome: ['Estação da Brasa', 'Season of the Ember'], povos5: ['draconico'], povos4: ['anao', 'goblin'], acos5: ['brasa', 'dobra'], acos4: ['pavio', 'bocarra'] },
  { nome: ['Estação do Véu', 'Season of the Veil'], povos5: ['vampiro'], povos4: ['elfo', 'minotauro'], acos5: ['inverno', 'trovao'], acos4: ['sereno', 'gato'] },
  { nome: ['Estação da Aurora', 'Season of Dawn'], povos5: ['nefilim'], povos4: ['orc', 'anao'], acos5: ['brasa', 'inverno'], acos4: ['quebra', 'pavio'] }
];
BT.DIAS_ESTACAO = 21;
const INICIO = Date.UTC(2026, 11, 22), DIA = 864e5;
BT.estacao = (agora, pulo) => {
  const n = Math.max(0, Math.floor((agora - INICIO) / (DIA * BT.DIAS_ESTACAO))), i = (n + (pulo || 0)) % BT.ESTACOES.length;
  return Object.assign({ i, fim: INICIO + (n + 1) * DIA * BT.DIAS_ESTACAO }, BT.ESTACOES[i]);
};
const todos = (alt, raro) => { const T = alt === 'povos' ? BT.POVOS : BT.ACOS; return Object.keys(T).filter(k => T[k].raro === raro); };

/* ───────── Estado de cada jogador ───────── */
BT.sorteNova = () => ({ n5: 0, n4: 0, gar5: false, gar4: false, rota: null, ponto: 0, total: 0, trilha: { n: 0, alvo: null, quatro: null } });
// Completa perfis antigos e limpa nomes que não existem mais.
BT.arruma = pf => {
  const n = BT.PERFIL();
  for (const k of ['ambar', 'cera', 'velas', 'gasto']) if (!(pf[k] >= 0)) pf[k] = n[k];
  for (const k of ['povos', 'armas', 'compras', 'sorte']) if (!pf[k] || typeof pf[k] !== 'object') pf[k] = n[k];
  // O que vem do navegador vai parar na tela: só passam nomes que existem nas tabelas e números inteiros.
  const int = (v, a, b) => Math.min(b, Math.max(a, Math.floor(+v) || 0));
  pf.hist = (Array.isArray(pf.hist) ? pf.hist : []).filter(q => q && BT.ALTARES[q.a] && BT.premio(q.a, q.id)).map(q => ({ a: q.a, id: q.id, r: BT.premio(q.a, q.id).raro, n: int(q.n, 0, 999), q: int(q.q, 0, 1e15), t: q.t ? 1 : 0 }));
  for (const k in pf.povos) if (BT.POVOS[k]) pf.povos[k] = int(pf.povos[k], 0, BT.MARCA); else delete pf.povos[k];
  for (const k in pf.armas) if (BT.ACOS[k]) pf.armas[k] = int(pf.armas[k], 1, BT.TEMPERA); else delete pf.armas[k];
  pf.pulaEst = int(pf.pulaEst, 0, BT.ESTACOES.length - 1);
  if (pf.povos.humano == null) pf.povos.humano = 0;
  if (pf.povos[pf.povo] == null) pf.povo = 'humano';
  if (pf.arma && !pf.armas[pf.arma]) pf.arma = null;
  for (const a in BT.ALTARES) { const v = BT.sorteNova(), s = pf.sorte[a]; pf.sorte[a] = s ? Object.assign(v, s, { trilha: Object.assign(v.trilha, s.trilha) }) : v; const z = pf.sorte[a]; z.n5 = int(z.n5, 0, BT.ALTARES[a].teto5 - 1); z.n4 = int(z.n4, 0, 99); z.ponto = int(z.ponto, 0, 1); z.total = int(z.total, 0, 1e9); z.trilha.n = int(z.trilha.n, 0, 1e9); if (z.rota && !BT.ACOS[z.rota]) z.rota = null; const q = z.trilha; if (!BT.premio(a, q.alvo) || !Array.isArray(q.quatro) || !q.quatro.length || q.quatro.some(id => !BT.premio(a, id))) q.alvo = q.quatro = null; }
  return pf;
};

/* ───────── O sorteio ─────────
   chances devolve a tabela completa da próxima vela. É ela que aparece em Detalhes e é nela que se sorteia:
   o número na tela e o número do sorteio são o mesmo. */
BT.chances = (alt, s, est) => {
  const al = BT.ALTARES[alt], p5 = BT.chance5(al, s.n5 + 1), p4 = Math.min(1 - p5, BT.chance4(al, s.n4 + 1)), p3 = 1 - p5 - p4, L = [];
  const d5 = est[alt + '5'], f5 = todos(alt, 5).filter(k => !d5.includes(k)), d4 = est[alt + '4'], f4 = todos(alt, 4).filter(k => !d4.includes(k));
  const rota = al.rota && d5.includes(s.rota) ? s.rota : null, certa = rota && s.ponto >= 1, k5 = certa || s.gar5 ? 1 : al.dest5, k4 = s.gar4 ? 1 : al.dest4;
  for (const id of d5) L.push({ id, raro: 5, dest: true, p: certa ? (id === rota ? p5 : 0) : p5 * k5 / d5.length });
  for (const id of f5) L.push({ id, raro: 5, dest: false, p: p5 * (1 - k5) / f5.length });
  for (const id of d4) L.push({ id, raro: 4, dest: true, p: p4 * k4 / d4.length });
  for (const id of f4) L.push({ id, raro: 4, dest: false, p: p4 * (1 - k4) / f4.length });
  const S = Object.keys(BT.SOBRAS); for (const id of S) L.push({ id, raro: 3, dest: false, p: p3 / S.length });
  return L;
};
BT.sorteia = (L, r) => { let u = null; for (const q of L) { if (q.p <= 0) continue; u = q; if ((r -= q.p) < 0) return q; } return u; };
// Anota o resultado na garantia. Uma 5 estrelas não apaga a contagem das 4: ela só adia para a vela seguinte.
const anota = (alt, s, q) => {
  const al = BT.ALTARES[alt], n = s.n5 + 1; s.total++; s.n5++; s.n4++;
  if (q.raro === 5) { s.n5 = 0; s.gar5 = !q.dest; if (al.rota && s.rota) s.ponto = q.id === s.rota ? 0 : 1; }
  if (q.raro === 4) { s.n4 = 0; s.gar4 = !q.dest; }
  return n;
};
// Entrega o prêmio: peça nova, cópia que fortalece ou, com tudo no máximo, mais Cera.
BT.recebe = (pf, alt, id, raro) => {
  if (raro === 3) { const b = BT.SOBRAS[id].brasas; pf.brasas += b; return { brasas: b, cera: 0 }; }
  const C = alt === 'povos' ? pf.povos : pf.armas, max = alt === 'povos' ? BT.MARCA : BT.TEMPERA, um = alt === 'povos' ? 0 : 1; let novo = false, cheio = false;
  if (C[id] == null) { C[id] = um; novo = true; } else if (C[id] < max) C[id]++; else cheio = true;
  const cera = (raro === 5 ? 10 : 2) * (cheio ? 2.5 : 1); pf.cera += cera; return { novo, cheio, nivel: C[id], cera, brasas: 0 };
};

/* ───────── Trilha das Velas ─────────
   Para quem a plataforma não deixa sortear. Mesmas peças e mesmo preço, mas em ordem fixa e toda à mostra antes de pagar. */
const montaTrilha = (pf, alt, est) => { const s = pf.sorte[alt], d5 = est[alt + '5'], d4 = est[alt + '4']; return { alvo: d5.includes(s.rota) ? s.rota : d5[0], quatro: d4.concat(todos(alt, 4).filter(k => !d4.includes(k))) }; };
BT.trilha = (pf, alt, est) => {
  const al = BT.ALTARES[alt], t = pf.sorte[alt].trilha, feitas = t.n % al.volta, volta = Math.floor(t.n / al.volta), m = feitas && t.alvo ? t : montaTrilha(pf, alt, est), S = Object.keys(BT.SOBRAS), L = [];
  for (let k = 1; k <= al.volta; k++) L.push(k === al.volta ? { id: m.alvo, raro: 5 } : k % al.cada4 === 0 ? { id: m.quatro[(k / al.cada4 - 1 + volta * 3) % m.quatro.length], raro: 4 } : { id: S[k % 4 === 0 ? 2 : k % 2], raro: 3 });
  return { L, feitas, volta, alvo: m.alvo, quatro: m.quatro };
};
const passoDaTrilha = (pf, alt, est) => { const T = BT.trilha(pf, alt, est), t = pf.sorte[alt].trilha; if (!T.feitas) { t.alvo = T.alvo; t.quatro = T.quatro; } t.n++; return Object.assign({ n: T.feitas + 1, trilha: 1, dest: true }, T.L[T.feitas]); };

/* ───────── Acender ───────── */
BT.VELA = { ambar: 160, cera: 5 };
BT.custo = (pf, q) => { const velas = Math.min(pf.velas, q); return { velas, ambar: (q - velas) * BT.VELA.ambar }; };
// Cobra, sorteia (ou segue a trilha) e entrega. Devolve null se faltar moeda, sem cobrar nada.
BT.acende = (pf, alt, q, S, o) => {
  const c = BT.custo(pf, q), s = pf.sorte[alt], est = o.estacao, R = []; if (c.ambar > pf.ambar) return null;
  pf.velas -= c.velas; pf.ambar -= c.ambar; if (s.rota && !est[alt + '5'].includes(s.rota)) s.rota = null; // a rota vale para a estação em que foi escolhida
  for (let i = 0; i < q; i++) {
    let r; if (o.restrito) r = passoDaTrilha(pf, alt, est); else { const x = BT.sorteia(BT.chances(alt, s, est), S.n()); r = { id: x.id, raro: x.raro, dest: x.dest, n: anota(alt, s, x) }; }
    R.push(Object.assign(r, { alt }, BT.recebe(pf, alt, r.id, r.raro))); pf.hist.unshift({ a: alt, id: r.id, r: r.raro, n: r.n, q: o.agora || 0, t: r.trilha || 0 });
  }
  if (pf.hist.length > 300) pf.hist.length = 300; return R;
};
BT.trocaCera = (pf, q) => { q = Math.min(q, Math.floor(pf.cera / BT.VELA.cera)); if (q <= 0) return 0; pf.cera -= q * BT.VELA.cera; pf.velas += q; return q; };

/* ───────── Âmbar ───────── */
BT.BOAS_VINDAS = 1600;
// Uma expedição inteira na Bruma Rala paga uma vela.
BT.ambarDaIda = (run, inicio) => { const a = Math.max(0, (run.venceu ? 3 : run.andar) - (inicio || 0)); return Math.round((a * 40 + (run.venceu ? 40 : 0)) * [1, 1.5, 2][run.grau]); };
// Pacotes da loja. No conceito o pagamento é de mentira; no Roblox cada um é um produto de desenvolvedor em Robux.
BT.PACOTES = [
  { id: 'p1', ambar: 60, bonus: 0, reais: 1.9, robux: 19, nome: ['Pitada', 'Pinch'] },
  { id: 'p2', ambar: 300, bonus: 30, reais: 4.9, robux: 99, nome: ['Punhado', 'Handful'] },
  { id: 'p3', ambar: 980, bonus: 110, reais: 14.9, robux: 299, nome: ['Bolsa', 'Pouch'] },
  { id: 'p4', ambar: 1980, bonus: 260, reais: 29.9, robux: 599, nome: ['Caixa', 'Box'] },
  { id: 'p5', ambar: 3280, bonus: 600, reais: 49.9, robux: 999, nome: ['Baú', 'Chest'] },
  { id: 'p6', ambar: 6480, bonus: 1600, reais: 99.9, robux: 1999, nome: ['Relicário', 'Reliquary'] }
];
// A primeira compra de cada pacote vem em dobro, no lugar do bônus.
BT.rendePacote = (pf, q) => q.ambar + (pf.compras[q.id] ? q.bonus : q.ambar);
BT.compraFalsa = (pf, id) => { const q = BT.PACOTES.find(x => x.id === id), a = BT.rendePacote(pf, q); pf.ambar += a; pf.compras[id] = (pf.compras[id] || 0) + 1; pf.gasto = Math.round((pf.gasto + q.reais) * 100) / 100; return a; };

/* ───────── Trava de região e idade ─────────
   Imita game:GetService("PolicyService"):GetPolicyInfoForPlayerAsync(player), com os mesmos nomes de campo.
   ArePaidRandomItemsRestricted = true: a pessoa não pode usar sorteio pago, nem com moeda comprada com Robux. */
BT.PolicyService = {
  GetPolicyInfoForPlayerAsync: jogador => new Promise((ok, erro) => setTimeout(() => jogador.politicaFalha ? erro(new Error('PolicyService indisponível')) : ok({ ArePaidRandomItemsRestricted: !!jogador.restrito, IsPaidItemTradingAllowed: !jogador.restrito, IsSubjectToChinaPolicies: false, AllowedExternalLinkReferences: [] }), 90))
};
// Sem resposta, vale o caso mais fechado: sem sorteio.
BT.lePolitica = async jogador => { try { return await BT.PolicyService.GetPolicyInfoForPlayerAsync(jogador); } catch (e) { return { ArePaidRandomItemsRestricted: true, falhou: true }; } };

// Porcentagem para a tela: quatro casas além do primeiro algarismo que não é zero, sem zeros sobrando.
BT.pct = (x, casas) => { const v = x * 100; if (!(v > 0)) return '0%'; const n = casas != null ? casas : v >= 1 ? 4 : Math.min(9, Math.ceil(-Math.log10(v)) + 4); return Number(v.toFixed(n)).toLocaleString(BT.lingua ? 'en-US' : 'pt-BR', { maximumFractionDigits: n }) + '%'; };
})(typeof window !== 'undefined' ? window : globalThis);
