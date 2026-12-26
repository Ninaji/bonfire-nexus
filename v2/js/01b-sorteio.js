// Altar das Velas: personagens e armas sorteados, garantia, moedas, loja e a trava de região e idade. Os passes ficam em 01d-passe.
// Só dados e contas. No Roblox este arquivo inteiro fica no servidor: o cliente pede, o servidor sorteia e devolve.
(function (G) {
'use strict';
const BT = G.BT = G.BT || {}, { c, p, g, arco, linha, disco } = BT.golpe;

/* ───────── Povos ─────────
   Cada povo dá uma habilidade, que vale para qualquer classe. hab segue o mesmo formato dos golpes de 01-regras.
   raro 5 e 4 saem no altar; raro 3 é o Humano, que todo mundo já tem. A peça sorteada é o povo junto com a classe: veja BT.PERSONAGENS. */
BT.POVOS = {
  humano: { raro: 3, cor: 'ffd08a', cor2: 'fff1d0', nome: ['Humano', 'Human'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Não nasceu com nada de especial. Dá um jeito assim mesmo.', 'Born with nothing special. Finds a way anyway.'],
    hab: { id: 'jeito', nome: ['Jeitinho Humano', 'Human Knack'], cd: 28, desc: ['Zera a recarga das três técnicas e recupera {n} de vida.', 'Resets all three techniques and restores {n} health.'], n: 8,
      dur: .5, corta: .3, inv: .3, arm: 1, seg: [c(.12, .24, -90, 60, -150, { pe: 1 })], hit: [], chama: { t: .2, tipo: 'jeito', cura: 8, chama: 10 } } },
  kitsune: { raro: 5, cor: 'b07bff', cor2: 'f1dcff', nome: ['Kitsune', 'Kitsune'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Raposa de dois mundos. O fogo dela escolhe quem queimar.', 'A fox of two worlds. Its fire picks who burns.'],
    hab: { id: 'raposa', nome: ['Fogo de Raposa', 'Foxfire'], cd: 13, desc: ['Nove chamas dançam em volta de você e caçam os inimigos sozinhas. Cada uma explode com {n}% da força.', 'Nine flames dance around you and hunt foes on their own. Each bursts for {n}% power.'], n: 190,
      dur: .5, corta: .3, arm: 1, inv: .3, seg: [c(.1, .22, -90, 60, -140, { pe: 1 })], hit: [disco(.2, 3.6, .8, 6, { s: 3, q: 6 })], chama: { t: .2, tipo: 'raposa', n: 9, r: 2.6, d: 1.9, q: 9 } } },
  draconico: { raro: 5, cor: 'ff5a2e', cor2: 'ffd27a', nome: ['Dracônico', 'Dragonblood'], tipo: ['Essência', 'Essence'],
    lema: ['Sangue antigo no peito. Quando respira fundo, sai fogo.', 'Old blood in the chest. Breathe deep, and fire comes out.'],
    hab: { id: 'sopro', nome: ['Sopro Dracônico', 'Dragon Breath'], cd: 15, desc: ['Um cone de fogo que você gira enquanto anda, sofrendo menos dano. O chão continua queimando. Soma {n}% da força.', 'A cone of fire you steer while walking, taking less damage. The ground keeps burning. {n}% power in total.'], n: 970,
      dur: 1.75, corta: 1.62, inv: .5, anda: .5, arm: 1, res: .4, mira: 1, sopro: 1, seg: [p(.12, 1.58)], hit: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => arco(.26 + i * .13, 8.6, 27, .75, 2.2, { q: 8, chao: i % 3 === 1 })).concat(arco(1.6, 9.2, 32, 2.2, 10, { s: 6, q: 24, treme: .5 })) } },
  nefilim: { raro: 5, cor: 'ffe08a', cor2: 'fffbe6', nome: ['Nephilim', 'Nephilim'], tipo: ['Essência', 'Essence'],
    lema: ['Metade daqui, metade de um lugar com mais luz.', 'Half from here, half from somewhere brighter.'],
    hab: { id: 'planar', nome: ['Marca Planar', 'Planar Mark'], cd: 18, desc: ['Uma coluna de luz cai em você: recupera {n} de vida, atordoa quem está em volta e apaga flechas.', 'A pillar of light falls on you: restores {n} health, stuns those around and snuffs out arrows.'], n: 20,
      dur: .9, corta: .68, inv: .95, arm: 1, alto: [.1, .82, 1.1], seg: [c(.16, .32, -90, 60, -150, { pe: 1 })], hit: [disco(.42, 8, 3, 4, { q: 24, tonto: 2.2, treme: .7 })], chama: { t: .42, tipo: 'planar', cura: 20 } } },
  vampiro: { raro: 5, cor: 'e0405f', cor2: 'ffd0dc', nome: ['Vampiro', 'Vampire'], tipo: ['Essência', 'Essence'],
    lema: ['A noite reconhece quem é da casa.', 'The night knows its own.'],
    hab: { id: 'noite', nome: ['Presença da Noite', 'Presence of the Night'], cd: 16, desc: ['Você vira uma nuvem de morcegos: ninguém acerta, todo mundo perde vigor e você recupera até {n} de vida.', 'You become a cloud of bats: nothing can hit you, everyone loses vigor and you restore up to {n} health.'], n: 20,
      dur: 1.75, corta: 1.62, inv: 1.85, arm: 1, anda: 1.45, some: 3, dreno: 20, seg: [g(.05, 1.6, 2, { p: 0 })], hit: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => disco(.2 + i * .15, 3.3, .5, 1.2, { q: 4, dreno: .8 })).concat(disco(1.62, 4.8, 2.1, 11, { s: 7, q: 14, treme: .5 })) } },
  orc: { raro: 4, cor: '7fbf4d', cor2: 'e6f7c8', nome: ['Orc', 'Orc'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Fala alto, bate forte e não recua.', 'Loud voice, heavy hand, no step back.'],
    hab: { id: 'grito', nome: ['Presença Ameaçadora', 'Menacing Presence'], cd: 20, desc: ['Um grito que trava quem está perto. Por 7 segundos você bate {n}% mais forte.', 'A roar that freezes those nearby. For 7 seconds you hit {n}% harder.'], n: 28,
      dur: .75, corta: .55, inv: .4, arm: 1, seg: [c(.2, .32, -90, 50, -130, { pe: 1 })], hit: [disco(.34, 7.5, .8, 3, { q: 12, tonto: 1.1, treme: .5 })], chama: { t: .34, tipo: 'furia', dur: 7, k: .28 } } },
  elfo: { raro: 4, cor: '9fc4ff', cor2: 'f2f7ff', nome: ['Elfo Lunareth', 'Lunareth Elf'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['Povo da lua prateada. Luta em silêncio e cura sem pressa.', 'People of the silver moon. Fights in silence, mends without haste.'],
    hab: { id: 'luar', nome: ['Bruma Serenante', 'Soothing Mist'], cd: 20, desc: ['Um círculo de luar por 7 segundos. Lá dentro os inimigos ficam lentos, esquecem de atacar, e você recupera até {n} de vida.', 'A circle of moonlight for 7 seconds. Inside, foes slow down and forget to attack, and you restore up to {n} health.'], n: 21,
      dur: .6, corta: .4, arm: 1, inv: .3, seg: [c(.12, .26, -90, 60, -140, { pe: 1 })], hit: [disco(.28, 6, .8, 2, { q: 6, gelo: 1 })], chama: { t: .28, tipo: 'luar', r: 6, dur: 7, d: .28, cura: 3 } } },
  anao: { raro: 4, cor: 'd9b27a', cor2: 'fff0d2', nome: ['Anão da Montanha', 'Mountain Dwarf'], tipo: ['Humanoide', 'Humanoid'],
    lema: ['A montanha emprestou a teimosia.', 'The mountain lent its stubbornness.'],
    hab: { id: 'pedra', nome: ['Estabilidade da Montanha', "Mountain's Stability"], cd: 21, desc: ['Pele de pedra por 9 segundos: segura {n} de dano, nada derruba você, e o que sobrar estoura no fim.', 'Stone skin for 9 seconds: soaks {n} damage, nothing staggers you, and whatever remains bursts at the end.'], n: 24,
      dur: .55, corta: .35, arm: 1, inv: .3, seg: [c(.16, .28, 90, 130, -50, { pe: 1 })], hit: [disco(.26, 4.8, 1, 6, { s: 3, q: 12, treme: .5 })], chama: { t: .2, tipo: 'pedra', v: 24, dur: 9, r: 5.4, d: 2 } } },
  minotauro: { raro: 4, cor: 'c98a5a', cor2: 'ffe2c4', nome: ['Minotauro', 'Minotaur'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Linha reta. O resto sai da frente.', 'Straight ahead. Everything else moves.'],
    hab: { id: 'chifre', nome: ['Investida Esmagadora', 'Crushing Charge'], cd: 11, desc: ['Treze metros de cabeça baixa. Arremessa quem ficou na frente e atordoa quem sobrou em volta. Soma {n}% da força.', 'Thirteen meters, head down. Hurls whoever stood in the way and stuns the rest around you. {n}% power in total.'], n: 740,
      dur: .98, corta: .78, inv: .95, arm: 1, passo: [.14, .66, 13], chifres: 1, seg: [p(.1, .62, { pe: 1 })], hit: [.2, .32, .44, .56].map(t => linha(t, 3, 2.1, .9, 6, { s: 4, q: 10 })).concat(arco(.68, 4.8, 85, 3.2, 16, { s: 9, q: 40, treme: .9 }), disco(.7, 7, .6, 3, { q: 10, tonto: 1.4 })) } },
  talorin: { raro: 4, cor: '8fe0d0', cor2: 'effffb', nome: ['Talorin', 'Talorin'], tipo: ['Vastieren', 'Vastieren'],
    lema: ['Asas grandes, paciência curta.', 'Great wings, short patience.'],
    hab: { id: 'asas', nome: ['Asas de Talorin', 'Talorin Wings'], cd: 14, desc: ['Duas batidas de asa puxam todo mundo. A terceira joga longe, com {n}% da força.', 'Two wingbeats drag everyone in. The third hurls them away for {n}% power.'], n: 280,
      dur: 1.15, corta: .92, inv: .95, arm: 1, alto: [.06, .96, 2], seg: [g(.5, .82, 1, { p: 0 })], hit: [disco(.22, 9.5, .5, -9, { puxa: 1, q: 6 }), disco(.46, 9.5, .5, -7, { puxa: 1, q: 6 }), disco(.8, 7.5, 2.8, 16, { s: 9, q: 16, treme: .6 })] } },
  goblin: { raro: 4, cor: 'c8d84a', cor2: 'fbffcf', nome: ['Goblin', 'Goblin'], tipo: ['Folken', 'Folken'],
    lema: ['Todo lixo explode, se você souber pedir.', 'All junk explodes, if you ask it nicely.'],
    hab: { id: 'sucata', nome: ['Instinto de Sucata', 'Scrap Instinct'], cd: 11, desc: ['Cinco bombas feitas de resto. Cada uma explode com {n}% da força.', 'Five bombs made of leftovers. Each bursts for {n}% power.'], n: 210,
      dur: .6, corta: .4, arm: 1, seg: [c(.08, .18, 176, 120, -110, { arma: 1 }), c(.26, .36, 4, 120, -110)], hit: [], chama: { t: .16, tipo: 'sucata', n: 5, r: 3.1, d: 2.1, q: 13 } } }
};
for (const k in BT.POVOS) BT.POVOS[k].id = k;

/* Cópias repetidas: cada uma deixa a pessoa um pouco mais forte enquanto a peça estiver em uso.
   A conta é a mesma para personagens e armas. Habilidade e efeito já chegam inteiros na primeira cópia. */
BT.COPIAS = 5;
BT.POR_COPIA = .02;                                    // +2% de vida e +2% de dano por cópia repetida
// Tudo que fortalece por fora da luta: cópias do personagem e da arma em uso naquela classe, mais a forja.
BT.bonus = (pf, heroi) => { const a = BT.armaDe(pf, heroi), q = BT.quemEm(pf, heroi), c = BT.POR_COPIA * ((q ? pf.povos[q] : 0) + (a ? pf.armas[a] : 0)), f = pf.forja || {}; return { vida: c + BT.POR_FORJA * (f.couro || 0), dano: c + BT.POR_FORJA * (f.fio || 0) }; };

/* ───────── Armas ─────────
   Dez desenhos, cada um com o seu efeito, e três formas para cada desenho: montante, alabarda e adagas.
   Aqui fica só o que a luta usa. forca é bônus fixo; v é o tamanho do efeito. */
BT.ACOS = {
  dobra: { raro: 5, cor: 'a86bff', cor2: 'e9d6ff', forca: .14, v: .8, desc: ['A cada 5 golpes da sequência o espaço dobra, e o corte se repete com {n}% da força.', 'Every 5th combo hit folds space, and the cut repeats at {n}% power.'] },
  trovao: { raro: 5, cor: 'ffe86b', cor2: 'fffbd2', forca: .14, v: 1.5, desc: ['A cada 10 acertos, raios caem em 3 inimigos com {n}% da força.', 'Every 10 hits, lightning strikes 3 foes at {n}% power.'] },
  inverno: { raro: 5, cor: '7fdcff', cor2: 'e8fbff', forca: .14, v: .8, desc: ['Acertos deixam lento. Quem cai lento se parte em gelo e fere em volta com {n}% da força.', 'Hits slow. A slowed foe shatters when it falls, wounding those nearby at {n}% power.'] },
  brasa: { raro: 5, cor: 'ff6a20', cor2: 'ffd9a0', forca: .14, v: .55, desc: ['Golpes fortes deixam o chão em chamas por 3 segundos: {n}% da força a cada instante.', 'Strong attacks set the ground ablaze for 3 seconds: {n}% power per pulse.'] },
  quebra: { raro: 4, cor: 'ff6a5e', cor2: 'ffd9d4', forca: .07, v: .22, desc: ['{n}% mais dano em oficiais e chefes.', '{n}% more damage to officers and bosses.'] },
  ligeira: { raro: 4, cor: 'ffc7a0', cor2: 'fff0e2', forca: .07, v: .1, desc: ['Sequência de golpes {n}% mais rápida.', 'Combo strikes {n}% faster.'] },
  sereno: { raro: 4, cor: '8fd0ff', cor2: 'e6f5ff', forca: .07, v: .16, desc: ['{n}% de chance de deixar lento a cada acerto.', '{n}% chance to slow on every hit.'] },
  pavio: { raro: 4, cor: 'ffb14a', cor2: 'fff0c8', forca: .07, v: .22, desc: ['A Chama enche {n}% mais rápido.', 'The Flame fills {n}% faster.'] },
  bocarra: { raro: 4, cor: '8ee39a', cor2: 'e6ffea', forca: .07, v: .12, desc: ['Golpes fortes com área {n}% maior.', 'Strong attacks reach {n}% wider.'] },
  gato: { raro: 4, cor: 'd6c4ff', cor2: 'f5f0ff', forca: .07, v: .3, desc: ['A esquiva volta {n}% mais rápido.', 'Your dodge returns {n}% faster.'] }
};
for (const k in BT.ACOS) BT.ACOS[k].id = k;
BT.FORMAS = { campeao: ['Montante', 'Greatsword'], cavaleiro: ['Alabarda', 'Halberd'], sombra: ['Adagas', 'Daggers'] };

/* As trinta armas do altar. Cada uma é uma peça só, com nome, cópias e classe próprias, e todas saem do mesmo monte.
   Nome e lema na ordem das classes: montante, alabarda e adagas. */
const PECAS = {
  dobra: [[['Dobra do Castelo', 'Castle Fold'], ['Um pedaço de parede que nunca aceitou ficar parado.', 'A piece of wall that never agreed to stay put.']],
    [['Corredor sem Fim', 'Endless Hallway'], ['Você anda até a ponta dela e nunca chega.', 'You walk toward its tip and never arrive.']],
    [['Portas Gêmeas', 'Twin Doors'], ['Entra por uma, sai pela outra. No meio, alguém cai.', 'In through one, out through the other. In between, someone falls.']]],
  trovao: [[['Trovão Guardado', 'Kept Thunder'], ['A tempestade passou. Esta parte dela ficou.', 'The storm moved on. This part of it stayed.']],
    [['Para-Raios', 'Lightning Rod'], ['Toda torre tem um. Este aprendeu a devolver.', 'Every tower has one. This one learned to give it back.']],
    [['Clarão e Estrondo', 'Flash and Rumble'], ['Primeiro você vê uma. Depois escuta a outra.', 'First you see one. Then you hear the other.']]],
  inverno: [[['Inverno dos Volgram', 'Volgram Winter'], ['Forjada onde os gigantes guardam o frio para depois.', 'Forged where the giants keep the cold for later.']],
    [['Pico da Geleira', 'Glacier Peak'], ['A neve da ponta não derreteu até hoje. Nem vai.', 'The snow on its tip has not melted yet. It never will.']],
    [['Dentes do Frio', 'Teeth of the Cold'], ['O inverno também morde.', 'Winter bites, too.']]],
  brasa: [[["Brasa de Pyrrak'Zul", "Ember of Pyrrak'Zul"], ['Ainda quente. Não pergunte de quem.', "Still warm. Don't ask whose."]],
    [['Atiçador do Vulcão', 'Volcano Stoker'], ['Feito para mexer no fogo em que ninguém devia mexer.', 'Made to stir a fire no one should be stirring.']],
    [['Fagulhas Irmãs', 'Sister Sparks'], ['Uma acende. A outra espalha.', 'One lights it. The other spreads it.']]],
  quebra: [[['Quebra-Patente', 'Rankbreaker'], ['Não liga para título.', 'Titles mean nothing to it.']],
    [['Derruba-Bandeira', 'Flagfeller'], ['Quanto mais alta a bandeira, melhor o alvo.', 'The taller the flag, the better the target.']],
    [['Fim de Conversa', 'Last Word'], ['Quem manda demais é o primeiro a escutar.', 'Those who give the most orders hear it first.']]],
  ligeira: [[['Ligeirinha', 'Quicksilver'], ['Quando você viu, já foi.', 'By the time you see it, it is done.']],
    [['Catavento', 'Weathervane'], ['Um sopro e ela já está girando.', 'One breath of wind and it is already spinning.']],
    [['Num Piscar', 'In a Blink'], ['Pisque. Pronto, foram duas.', 'Blink. There, that was two.']]],
  sereno: [[['Sereno', 'Night Dew'], ['Fria como a grama antes do sol.', 'Cold as grass before the sun.']],
    [['Geada da Manhã', 'Morning Frost'], ['Chega antes de todo mundo acordar.', 'It arrives before anyone is awake.']],
    [['Gotas de Orvalho', 'Dewdrops'], ['Pequenas, frias e em todo lugar.', 'Small, cold and everywhere.']]],
  pavio: [[['Pavio Curto', 'Short Fuse'], ['Não precisa de muito para acender.', 'It takes very little to set it off.']],
    [['Acende-Lampião', 'Lamplighter'], ['Alguém tem que passar de noite acendendo as ruas.', 'Someone has to walk by at night and light the streets.']],
    [['Pedra e Faísca', 'Flint and Spark'], ['Bata uma na outra e saia de perto.', 'Strike one against the other and step away.']]],
  bocarra: [[['Bocarra', 'Wide Maw'], ['Sempre cabe mais um.', 'There is always room for one more.']],
    [['Varre-Terreiro', 'Yard Sweeper'], ['Passou uma vez, o pátio ficou limpo.', 'One pass, and the yard is clean.']],
    [['Mordida Dupla', 'Double Bite'], ['Uma boca só já era muito.', 'One mouth was already plenty.']]],
  gato: [[['Pé de Gato', 'Cat Foot'], ['Cai sempre em pé.', 'Always lands on its feet.']],
    [['Rabo de Gato', 'Cat Tail'], ['É ele que dá o equilíbrio.', 'It is what keeps the balance.']],
    [['Unhas de Gato', 'Cat Claws'], ['Só aparecem quando precisa.', 'They only come out when needed.']]]
};
BT.ARMAS = {};
for (const base in PECAS) PECAS[base].forEach(([nome, lema], i) => { const A = BT.ACOS[base], classe = BT.ORDEM[i], id = base + '_' + classe; BT.ARMAS[id] = { id, base, classe, tipo: BT.FORMAS[classe], raro: A.raro, cor: A.cor, cor2: A.cor2, forca: A.forca, v: A.v, desc: A.desc, nome, lema }; });
// A arma que a pessoa deixou em uso em cada classe. null é a arma de sempre daquela classe.
BT.armaDe = (pf, heroi) => { const h = heroi || pf.heroi, id = pf.equipa && pf.equipa[h], A = BT.ARMAS[id]; return A && A.classe === h && pf.armas[id] != null ? id : null; };

/* ───────── Personagens ─────────
   Povo e classe juntos formam um personagem só: Nephilim Campeão e Nephilim Alma Sombria são duas peças, cada uma com as suas cópias.
   A habilidade é do povo, igual nas três classes. O Humano já nasce com todo mundo, nas três. */
BT.PERSONAGENS = {};
for (const povo in BT.POVOS) for (const classe of BT.ORDEM) { const P = BT.POVOS[povo], H = BT.HEROIS[classe], id = povo + '_' + classe; BT.PERSONAGENS[id] = { id, povo, classe, raro: P.raro, cor: P.cor, cor2: P.cor2, nome: [0, 1].map(i => P.nome[i] + ' ' + H.nome[i]), raca: P.nome, tipo: P.tipo, lema: P.lema, hab: P.hab }; }
// O personagem que a pessoa deixou em uso em cada classe. null é o Humano daquela classe.
BT.quemEm = (pf, heroi) => { const h = heroi || pf.heroi, id = pf.quem && pf.quem[h], P = BT.PERSONAGENS[id]; return P && P.classe === h && pf.povos[id] != null ? id : null; };
BT.povoDe = (pf, heroi) => { const id = BT.quemEm(pf, heroi); return id ? BT.PERSONAGENS[id].povo : 'humano'; };
// Troca o que está em uso, no altar e no baú. Só entra em uso o que a pessoa tem: no Roblox esta conta roda no servidor.
// Escolher um personagem escolhe também a classe, porque é ele quem vai lutar. A arma muda só na classe dela, e 'classe' devolve a de sempre.
BT.poeEmUso = (pf, alt, id, classe) => {
  if (alt === 'acos' && id === 'classe') { if (!BT.HEROIS[classe]) return false; pf.equipa[classe] = null; return true; }
  const w = (alt === 'povos' ? BT.PERSONAGENS : BT.ARMAS)[id], humano = w && w.povo === 'humano'; if (!w || !humano && (alt === 'povos' ? pf.povos : pf.armas)[id] == null) return false;
  if (alt === 'povos') { pf.quem[w.classe] = humano ? null : id; pf.heroi = w.classe; } else pf.equipa[w.classe] = id; return true;
};
// A classe em que cada povo aparece primeiro no banner. Também diz qual personagem a tela mostrava quando o povo servia às três classes.
const POSA = { kitsune: 'sombra', draconico: 'campeao', nefilim: 'cavaleiro', vampiro: 'sombra', orc: 'campeao', elfo: 'campeao', anao: 'campeao', minotauro: 'campeao', talorin: 'cavaleiro', goblin: 'sombra' };

/* ───────── Materiais ─────────
   1★ e 2★ vão para a forja da Sorna, um par de cada altar. 3★ é Brasa pura.
   vale é quanto rende em Brasas quando a forja já não precisa mais dele: nenhuma vela acesa sai vazia. */
BT.CORES = { 1: 'b9b4ac', 2: '86c98a', 3: '8fd0ff', 4: 'c08cff', 5: 'ffd257' };
BT.MATERIAIS = {
  pavio3: { raro: 3, vale: 40, nome: ['Pavio Trançado', 'Braided Wick'] },
  resina: { raro: 2, vale: 8, alt: 'povos', nome: ['Resina Dourada', 'Golden Resin'] },
  toco: { raro: 1, vale: 3, alt: 'povos', nome: ['Toco de Vela', 'Candle Stub'] },
  dobrado: { raro: 2, vale: 8, alt: 'acos', nome: ['Aço Dobrado', 'Folded Steel'] },
  lasca: { raro: 1, vale: 3, alt: 'acos', nome: ['Lasca de Casca', 'Husk Shard'] }
};
for (const k in BT.MATERIAIS) { const m = BT.MATERIAIS[k]; m.id = k; m.cor = m.cor2 = BT.CORES[m.raro]; }
const materiais = (alt, raro) => Object.keys(BT.MATERIAIS).filter(k => { const m = BT.MATERIAIS[k]; return m.raro === raro && (!m.alt || m.alt === alt); });
BT.premio = (alt, id) => { const m = BT.MATERIAIS[id]; return m ? !m.alt || m.alt === alt ? m : undefined : (alt === 'povos' ? BT.PERSONAGENS : BT.ARMAS)[id]; };

/* A forja da Sorna: dois reforços de dez níveis, um para cada par de materiais. */
BT.FORJA = {
  fio: { nome: ['Fio Dobrado', 'Folded Edge'], usa: ['lasca', 'dobrado'], desc: ['+1% de dano por nível, com qualquer arma.', '+1% damage per level, with any weapon.'] },
  couro: { nome: ['Couro Encerado', 'Waxed Leather'], usa: ['toco', 'resina'], desc: ['+1% de vida por nível, em qualquer classe.', '+1% health per level, in any class.'] }
};
BT.FORJA_MAX = 10;
BT.POR_FORJA = .01;
BT.custoDaForja = n => [3 + 2 * n, 1 + n];             // materiais de 1★ e de 2★ para chegar ao nível n
BT.podeForjar = (pf, k) => { const n = pf.forja[k] + 1, c = BT.custoDaForja(n); return n <= BT.FORJA_MAX && BT.FORJA[k].usa.every((id, i) => pf.mat[id] >= c[i]); };
const forjaCheia = (pf, id) => Object.keys(BT.FORJA).some(k => BT.FORJA[k].usa.includes(id) && pf.forja[k] >= BT.FORJA_MAX);
// Gasta os materiais e sobe um nível. No último, o que sobrou deles vira Brasas.
BT.forjar = (pf, k) => {
  if (!BT.podeForjar(pf, k)) return false; const u = BT.FORJA[k].usa, c = BT.custoDaForja(++pf.forja[k]); u.forEach((id, i) => { pf.mat[id] -= c[i]; });
  if (pf.forja[k] >= BT.FORJA_MAX) for (const id of u) { pf.brasas += pf.mat[id] * BT.MATERIAIS[id].vale; pf.mat[id] = 0; } return true;
};

/* ───────── Altares: as contas da garantia ─────────
   A chance de 5 estrelas fica parada em base5, sobe a cada vela a partir de sobe5 e chega a 100% em teto5.
   dest5 e dest4 são a parte que vai para os destaques da estação; quem erra tem o próximo destaque garantido. */
BT.ALTARES = {
  povos: { id: 'povos', nome: ['Velas dos Povos', 'Candles of the Peoples'], sub: ['Cada vela guarda a memória de um povo.', 'Each candle keeps the memory of a people.'],
    base5: .006, sobe5: 74, teto5: 90, c5: n => .006 + .06 * Math.max(0, n - 73), dest5: .55,
    base4: .051, teto4: 10, c4: n => n < 9 ? .051 : n < 10 ? .561 : 1, dest4: .5 },
  acos: { id: 'acos', nome: ['Velas do Aço', 'Candles of Steel'], sub: ['Cada vela lembra uma arma que se perdeu.', 'Each candle remembers a weapon that was lost.'],
    base5: .007, sobe5: 63, teto5: 80, c5: n => n < 74 ? .007 + .07 * Math.max(0, n - 62) : .777 + .035 * (n - 73), dest5: .75,
    base4: .06, teto4: 10, c4: n => n < 8 ? .06 : n < 9 ? .66 : n < 10 ? .96 : 1, dest4: .75, rota: 1 }
};
BT.chance5 = (al, n) => n >= al.teto5 ? 1 : Math.min(1, al.c5(n));
BT.chance4 = (al, n) => n >= al.teto4 ? 1 : al.c4(n);
// Média de velas até uma 5 estrelas, já com a garantia. O inverso é a taxa consolidada.
BT.mediaDoAltar = al => { let vivo = 1, m = 0; for (let n = 1; n <= al.teto5; n++) { const q = BT.chance5(al, n); m += n * vivo * q; vivo *= 1 - q; } return m; };

// O que sobra das 5 e das 4 estrelas: cinco velas em dez são 1★, três são 2★ e o resto é 3★. A garantia encolhe as três na mesma proporção.
BT.RESTO = { 1: .5, 2: .3 };
BT.divide = (al, resto) => { const k = resto / (1 - al.base5 - al.base4); return { 1: BT.RESTO[1] * k, 2: BT.RESTO[2] * k, 3: resto - (BT.RESTO[1] + BT.RESTO[2]) * k }; };

// Taxas de longo prazo das 5 e das 4 estrelas juntas, pela conta exata de todos os estados da garantia.
BT.consolida = al => {
  if (al.taxa) return al.taxa; const A = al.teto5, B = 12; let v = new Float64Array(A * B), t5 = 0, t4 = 0; v[0] = 1;
  for (let k = 0; k < 1600; k++) { const w = new Float64Array(A * B); t5 = t4 = 0; for (let i = 0; i < A; i++) { const p5 = BT.chance5(al, i + 1); for (let j = 0; j < B; j++) { const m = v[i * B + j]; if (!m) continue; const p4 = Math.min(1 - p5, BT.chance4(al, j + 1)), jj = Math.min(j + 1, B - 1); t5 += m * p5; t4 += m * p4; w[jj] += m * p5; if (i + 1 < A) { w[(i + 1) * B] += m * p4; w[(i + 1) * B + jj] += m * (1 - p5 - p4); } } } v = w; }
  const d = BT.divide(al, 1 - t5 - t4); return al.taxa = { t5, t4, t3: d[3], t2: d[2], t1: d[1] };
};

/* Estações: trocam os destaques a cada três semanas. A garantia guardada passa de uma para a outra.
   Nas armas, cada estação destaca uma de cada classe, sempre na ordem de BT.ORDEM. Em quatro estações as doze de 5★ passam por aqui.
   No banner de herói há um personagem de 5★ por vez. O povo segue a estação e a classe muda a cada volta, então o ciclo inteiro tem doze estações e passa pelos doze. */
const QUATRO = [
  { nome: ['Estação da Raposa', 'Season of the Fox'], povo: 'kitsune', acos5: ['dobra_campeao', 'trovao_cavaleiro', 'inverno_sombra'], acos4: ['ligeira_campeao', 'quebra_cavaleiro', 'gato_sombra'] },
  { nome: ['Estação da Brasa', 'Season of the Ember'], povo: 'draconico', acos5: ['brasa_campeao', 'dobra_cavaleiro', 'trovao_sombra'], acos4: ['pavio_campeao', 'bocarra_cavaleiro', 'quebra_sombra'] },
  { nome: ['Estação do Véu', 'Season of the Veil'], povo: 'vampiro', acos5: ['inverno_campeao', 'brasa_cavaleiro', 'dobra_sombra'], acos4: ['gato_campeao', 'sereno_cavaleiro', 'ligeira_sombra'] },
  { nome: ['Estação da Aurora', 'Season of Dawn'], povo: 'nefilim', acos5: ['trovao_campeao', 'inverno_cavaleiro', 'brasa_sombra'], acos4: ['quebra_campeao', 'pavio_cavaleiro', 'bocarra_sombra'] }
];
const POVOS4 = Object.keys(BT.POVOS).filter(k => BT.POVOS[k].raro === 4);
BT.ESTACOES = Array.from({ length: 12 }, (_, n) => { const { nome, povo, acos5, acos4 } = QUATRO[n % 4], C = BT.ORDEM; return { nome, povos5: [povo + '_' + C[(C.indexOf(POSA[povo]) + Math.floor(n / 4)) % 3]], povos4: C.map((c, i) => POVOS4[(n + 2 * i) % 6] + '_' + c), acos5, acos4 }; });
BT.DIAS_ESTACAO = 21;
const INICIO = Date.UTC(2026, 11, 22), DIA = 864e5;
BT.estacao = (agora, pulo) => {
  const n = Math.max(0, Math.floor((agora - INICIO) / (DIA * BT.DIAS_ESTACAO))), abs = n + (pulo || 0), i = abs % BT.ESTACOES.length; // abs nunca se repete: é por ele que a trava do Passe Herói sabe que o banner acabou
  return Object.assign({ i, abs, fim: INICIO + (n + 1) * DIA * BT.DIAS_ESTACAO }, BT.ESTACOES[i]);
};
// Tudo que sai de um altar com aquela raridade: os personagens de um lado, as armas do outro, sempre das três classes.
const todos = BT.todos = (alt, raro) => { const T = alt === 'povos' ? BT.PERSONAGENS : BT.ARMAS; return Object.keys(T).filter(k => T[k].raro === raro); };

/* ───────── Estado de cada jogador ───────── */
BT.sorteNova = () => ({ n5: 0, n4: 0, gar5: false, gar4: false, rota: null, ponto: 0, total: 0, trilha: { n: 0, fila: null, quatro: null } });
// Completa perfis antigos e limpa nomes que não existem mais.
BT.arruma = pf => {
  const n = BT.PERFIL();
  for (const k of ['ambar', 'cera', 'velas', 'gasto']) if (!(pf[k] >= 0)) pf[k] = n[k];
  for (const k of ['povos', 'armas', 'quem', 'equipa', 'passe', 'compras', 'sorte', 'mat', 'forja']) if (!pf[k] || typeof pf[k] !== 'object') pf[k] = n[k];
  // O que vem do navegador vai parar na tela: só passam nomes que existem nas tabelas e números inteiros.
  const int = (v, a, b) => Math.min(b, Math.max(a, Math.floor(+v) || 0));
  // Perfis de antes das cópias: a Têmpera 1 era a primeira peça, a Marca ia até 6, e toco e resina eram 3★ em Brasas.
  if (int(pf.ed, 0, 9) < 2) { for (const k in pf.armas) pf.armas[k] = int(pf.armas[k], 1, 5) - 1; if (Array.isArray(pf.hist)) for (const q of pf.hist) if (q && (q.id === 'toco' || q.id === 'resina')) q.id = 'pavio3'; pf.ed = 2; }
  // Antes uma arma servia às três classes. Agora cada classe tem a sua: quem já tinha uma recebe as três, com as mesmas cópias.
  if (int(pf.ed, 0, 9) < 3) {
    const h = BT.HEROIS[pf.heroi] ? pf.heroi : BT.ORDEM[0], de = id => BT.ACOS[id] ? id + '_' + h : id, A = {}; for (const k in pf.armas) for (const c of BT.ORDEM) A[k + '_' + c] = pf.armas[k]; pf.armas = A; if (BT.ACOS[pf.arma]) for (const c of BT.ORDEM) pf.equipa[c] = pf.arma + '_' + c;
    if (Array.isArray(pf.hist)) for (const q of pf.hist) if (q && q.a === 'acos') q.id = de(q.id);
    // Planilha pela metade continua como estava: o mesmo prêmio no fim e as mesmas 4★. "troca" guarda os dois lugares que mudaram, para a conferência aceitar só isso.
    for (const a in BT.ALTARES) {
      const s = pf.sorte[a]; if (!s) continue; s.rota = de(s.rota); const t = s.trilha, c = BT.PASSES[a].casas; if (!t || !t.alvo) continue;
      if (t.n % c && a === 'povos') t.fila = [t.alvo]; // o passo seguinte acha a ordem em que ele cai no fim desta tabela
      else if (t.n % c) { const F = t.fila = BT.filaDe(a, 0), i = F.indexOf(de(t.alvo)), p = Math.floor(t.n / c) % F.length; if (i >= 0) { [F[p], F[i]] = [F[i], F[p]]; t.troca = [p, i]; } t.quatro = Array.isArray(t.quatro) ? t.quatro.map(de) : null; } else t.quatro = null;
      delete t.alvo;
    }
    pf.ed = 3;
  }
  // Antes o povo servia às três classes. Agora cada um, em cada classe, é um personagem: quem tinha o povo recebe os três, com as mesmas cópias.
  if (int(pf.ed, 0, 9) < 4) {
    const de = id => POSA[id] ? id + '_' + POSA[id] : id, P = {}; for (const k in pf.povos) if (POSA[k]) for (const c of BT.ORDEM) P[k + '_' + c] = pf.povos[k]; pf.povos = P;
    if (POSA[pf.povo]) for (const c of BT.ORDEM) pf.quem[c] = pf.povo + '_' + c;
    if (Array.isArray(pf.hist)) for (const q of pf.hist) if (q && q.a === 'povos') q.id = de(q.id);
    // Passe Mercenário: a ordem dos doze começa de um ponto em que a tabela de agora termina com o prêmio já prometido. As 4★ que faltam nela também ficam.
    const t = pf.sorte.povos && pf.sorte.povos.trilha; if (t && typeof t === 'object') {
      const n = int(t.n, 0, 1e9), c = BT.PASSES.povos.casas, v = Math.floor(n / c), N = BT.ESTACOES.length, r = Array.isArray(t.fila) && t.fila.length ? t.fila[v % t.fila.length] : null;
      t.fila = POSA[r] ? BT.filaDe('povos', ((BT.ESTACOES.findIndex(e => e.povos5[0] === de(r)) - v) % N + N) % N) : null; t.quatro = n % c ? (Array.isArray(t.quatro) ? t.quatro : POVOS4).map(de) : null; delete t.troca;
    }
    // Passe Herói: era vendido por planilha e andava com velas. Quem comprou alguma fica com o passe inteiro, a partir de onde parou; casa solta vira passo guardado.
    const p = pf.passe, X = BT.PASSES.premium, q = int(p.pagas, 0, 9999) ? Math.min(int(p.n, 0, 1e6), X.casas * X.tabelas) : 0; const V = (Array.isArray(pf.hist) ? pf.hist : []).filter(x => x && x.t === 2 && x.r === 5).map(x => x.id).reverse(); pf.passe = { pago: p.pagas > 0 ? 1 : 0, n: q - q % X.casas, passos: q % X.casas, heroi: de(p.povo), arma: p.arma, veio: V.length === Math.floor(q / X.casas) ? V : [] };
    pf.ed = 4;
  }
  delete pf.arma; delete pf.povo;
  pf.hist = (Array.isArray(pf.hist) ? pf.hist : []).filter(q => q && BT.ALTARES[q.a] && BT.premio(q.a, q.id)).map(q => ({ a: q.a, id: q.id, r: BT.premio(q.a, q.id).raro, n: int(q.n, 0, 999), q: int(q.q, 0, 1e15), t: int(q.t, 0, 2) }));
  for (const k in pf.povos) if (BT.PERSONAGENS[k] && BT.PERSONAGENS[k].raro > 3) pf.povos[k] = int(pf.povos[k], 0, BT.COPIAS); else delete pf.povos[k];
  for (const k in pf.armas) if (BT.ARMAS[k]) pf.armas[k] = int(pf.armas[k], 0, BT.COPIAS); else delete pf.armas[k];
  { const m = {}, f = {}; for (const k in BT.MATERIAIS) if (BT.MATERIAIS[k].alt) m[k] = int(pf.mat[k], 0, 1e6); for (const k in BT.FORJA) f[k] = int(pf.forja[k], 0, BT.FORJA_MAX); pf.mat = m; pf.forja = f; }
  // Expedição escolhida e melhores notas de cada uma.
  { const so = q => { const r = {}; if (q && typeof q === 'object') for (let i = 0; i < BT.GRAUS.length; i++) if (/^[SABCD]$/.test(q[i])) r[i] = q[i]; return r; }, o = pf.outras || {}; pf.melhor = so(pf.melhor); pf.outras = {}; for (const e in BT.EXPEDICOES) if (e !== 'tsunari') pf.outras[e] = so(o[e]); if (!BT.EXPEDICOES[pf.exp]) pf.exp = 'tsunari'; if (!pf.viu || typeof pf.viu !== 'object') pf.viu = {}; }
  pf.pulaEst = int(pf.pulaEst, 0, BT.ESTACOES.length - 1);
  { const e = {}, g = {}; for (const c of BT.ORDEM) { e[c] = BT.armaDe(pf, c); g[c] = BT.quemEm(pf, c); } pf.equipa = e; pf.quem = g; }
  BT.arrumaPasse(pf, int);
  for (const a in BT.ALTARES) { const v = BT.sorteNova(), s = pf.sorte[a]; pf.sorte[a] = s ? Object.assign(v, s, { trilha: Object.assign(v.trilha, s.trilha) }) : v; const z = pf.sorte[a]; z.n5 = int(z.n5, 0, BT.ALTARES[a].teto5 - 1); z.n4 = int(z.n4, 0, 99); z.ponto = int(z.ponto, 0, 1); z.total = int(z.total, 0, 1e9); z.trilha.n = int(z.trilha.n, 0, 1e9); if (z.rota && !BT.ARMAS[z.rota]) z.rota = null; }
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
  const D = BT.divide(al, p3); for (const r of [3, 2, 1]) { const M = materiais(alt, r); for (const id of M) L.push({ id, raro: r, dest: false, p: D[r] / M.length }); }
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
// Entrega o prêmio: material, peça nova, cópia que fortalece ou, com as cinco cópias, mais Cera.
BT.recebe = (pf, alt, id, raro) => {
  const M = BT.MATERIAIS[id]; if (M) { const b = !M.alt || forjaCheia(pf, id) ? M.vale : 0; if (b) pf.brasas += b; else pf.mat[id]++; return { brasas: b, cera: 0, mat: b ? 0 : 1 }; }
  const C = alt === 'povos' ? pf.povos : pf.armas, novo = C[id] == null, cheio = !novo && C[id] >= BT.COPIAS; if (novo) C[id] = 0; else if (!cheio) C[id]++;
  const cera = (raro === 5 ? 10 : 2) * (cheio ? 2.5 : 1); pf.cera += cera; return { novo, cheio, nivel: C[id], cera, brasas: 0 };
};

/* ───────── Acender ───────── */
BT.VELA = { ambar: 160, cera: 5 };
BT.custo = (pf, q) => { const velas = Math.min(pf.velas, q); return { velas, ambar: (q - velas) * BT.VELA.ambar }; };
// Cobra, sorteia e entrega. Devolve null se faltar moeda, sem cobrar nada. Conta restrita não sorteia: anda no Passe Mercenário.
BT.acende = (pf, alt, q, S, o) => {
  if (o.restrito) return BT.avanca(pf, alt, q, o); const c = BT.custo(pf, q), s = pf.sorte[alt], est = o.estacao, R = []; if (c.ambar > pf.ambar) return null;
  pf.velas -= c.velas; pf.ambar -= c.ambar; if (s.rota && !est[alt + '5'].includes(s.rota)) s.rota = null; // a rota vale para a estação em que foi escolhida
  for (let i = 0; i < q; i++) {
    const x = BT.sorteia(BT.chances(alt, s, est), S.n()), r = { id: x.id, raro: x.raro, dest: x.dest, n: anota(alt, s, x) };
    R.push(Object.assign(r, { alt }, BT.recebe(pf, alt, r.id, r.raro))); pf.hist.unshift({ a: alt, id: r.id, r: r.raro, n: r.n, q: o.agora || 0, t: 0 });
  }
  if (pf.hist.length > 300) pf.hist.length = 300; return R;
};
BT.trocaCera = (pf, q) => { q = Math.min(q, Math.floor(pf.cera / BT.VELA.cera)); if (q <= 0) return 0; pf.cera -= q * BT.VELA.cera; pf.velas += q; return q; };

/* ───────── Âmbar ───────── */
BT.BOAS_VINDAS = 1600;
// Uma expedição inteira na Bruma Rala paga uma vela.
BT.ambarDaIda = (run, inicio) => { const a = Math.max(0, (run.venceu ? 3 : run.andar) - (inicio || 0)); return Math.round((a * 40 + (run.venceu ? 40 : 0)) * [1, 1.5, 2][run.grau]); };
// Pacotes da loja. No conceito o pagamento é de mentira; no Roblox cada um é um produto de desenvolvedor em Robux.
// Preços de 25/12/2026, um terço abaixo dos primeiros. O Passe Herói é cobrado em garantias pelo pacote maior: mudou aqui, muda lá (01d).
BT.PACOTES = [
  { id: 'p1', ambar: 60, bonus: 0, reais: 1.2, robux: 12, nome: ['Pitada', 'Pinch'] },
  { id: 'p2', ambar: 300, bonus: 30, reais: 3.2, robux: 65, nome: ['Punhado', 'Handful'] },
  { id: 'p3', ambar: 980, bonus: 110, reais: 9.9, robux: 199, nome: ['Bolsa', 'Pouch'] },
  { id: 'p4', ambar: 1980, bonus: 260, reais: 19.9, robux: 399, nome: ['Caixa', 'Box'] },
  { id: 'p5', ambar: 3280, bonus: 600, reais: 32.9, robux: 665, nome: ['Baú', 'Chest'] },
  { id: 'p6', ambar: 6480, bonus: 1600, reais: 65.9, robux: 1329, nome: ['Relicário', 'Reliquary'] }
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
