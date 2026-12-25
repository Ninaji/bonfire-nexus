// Regras do conceito: só dados e contas, sem tela, som ou 3D.
// Cada tabela daqui pode virar um ModuleScript no Roblox. Textos sempre em [português, inglês].
// Unidades: metros e segundos. No Roblox, 1 m = 3,57 studs.
(function (G) {
'use strict';
const BT = G.BT = G.BT || {};

BT.lingua = 0;
BT.T = p => Array.isArray(p) ? p[BT.lingua] : p;
BT.lim = (x, a, b) => x < a ? a : x > b ? b : x;
BT.mist = (a, b, u) => a + (b - a) * u;
BT.suave = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
BT.volta = a => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
BT.segue = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
BT.gira = (a, b, k, dt) => a + BT.volta(b - a) * (1 - Math.exp(-k * dt));

BT.Sorte = class {
  constructor(s) { this.s = (s >>> 0) || 1; }
  n() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  entre(a, b) { return a + (b - a) * this.n(); }
  int(a, b) { return a + Math.floor(this.n() * (b - a + 1)); }
  um(l) { return l[Math.floor(this.n() * l.length)]; }
  baralha(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = this.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; }
};

/* ───────── Golpes ─────────
   seg: movimento da arma. k: c = corte, p = ponta, g = giro do corpo. a/b = começo e fim da batida.
        p = plano do corte em graus: 0 direita→esquerda, 180 esquerda→direita, 90 de cima, -90 de baixo.
   hit: acerto. f: arco | linha | disco | proj. r alcance, m meia-abertura, l meia-largura,
        d dano, e empurrão, s lança para cima, q quebra de postura, fr distância à frente. */
const c = (a, b, p, de, ate, o) => Object.assign({ k: 'c', a, b, p, de, ate }, o);
const p = (a, b, o) => Object.assign({ k: 'p', a, b }, o);
const g = (a, b, v, o) => Object.assign({ k: 'g', a, b, v }, o);
const arco = (t, r, m, d, e, o) => Object.assign({ t, f: 'arco', r, m, d, e }, o);
const linha = (t, r, l, d, e, o) => Object.assign({ t, f: 'linha', r, l, d, e }, o);
const disco = (t, r, d, e, o) => Object.assign({ t, f: 'disco', r, d, e }, o);
const proj = (t, o) => Object.assign({ t, f: 'proj' }, o);
BT.golpe = { c, p, g, arco, linha, disco, proj };

BT.HEROIS = {
  campeao: {
    id: 'campeao', arte: 1, arma: 'montante', cor: 'ff7a2e', cor2: 'ffd08a', luz: 0xff6a20,
    nome: ['Campeão', 'Champion'], classe: ['Guerreiro', 'Fighter'],
    lema: ['Espada longa e fogo. Aguenta o tranco e abre caminho no peito.', 'Longsword and fire. Takes the hits and carves a way through.'],
    hp: 120, forca: 11, vel: 7.7, mao: 'duas',
    n: [
      { dur: .46, corta: .25, passo: [.05, .17, 1.3], seg: [c(.10, .19, 38, 122, -104, { pe: -1 })], hit: [arco(.13, 3.6, 95, 1, 3)] },
      { dur: .44, corta: .24, passo: [.05, .16, 1.1], seg: [c(.09, .18, 190, 118, -108, { pe: 1 })], hit: [arco(.12, 3.6, 100, 1, 3)] },
      { dur: .46, corta: .26, passo: [.05, .17, 1.2], seg: [c(.10, .19, -40, 105, -118, { pe: -1 })], hit: [arco(.13, 3.6, 90, 1.1, 3, { s: 2.6 })] },
      { dur: .50, corta: .29, passo: [.07, .19, 1.4], seg: [c(.13, .21, 96, 142, -42, { pe: 1, ag: .16 })], hit: [arco(.17, 3.9, 62, 1.45, 5)] },
      { dur: .74, corta: .47, passo: [.06, .40, 1.9], seg: [g(.12, .42, 2, { p: 8 })], hit: [disco(.17, 3.9, .9, 3), disco(.31, 4.1, 1.3, 10, { s: 5 })] }],
    f: [
      { nome: ['Sobe-brasa', 'Ember Rise'], dur: .64, corta: .40, passo: [.08, .22, 1.2], arm: 1, seg: [c(.16, .27, -84, 82, -150, { pe: 1, ag: .2 })], hit: [arco(.20, 3.7, 72, 1.7, 2, { s: 10.5, q: 14 })] },
      { nome: ['Fura-bruma', 'Mistpiercer'], dur: .60, corta: .40, passo: [.15, .31, 6.2], arm: 1, seg: [p(.15, .30, { pe: 1 })], hit: [linha(.19, 4.2, 1.2, 1.2, 8, { s: 3, q: 8 }), linha(.29, 4.2, 1.3, 1.6, 12, { s: 4, q: 10 })] },
      { nome: ['Roda de brasas', 'Ember Wheel'], dur: .92, corta: .66, passo: [.1, .6, 1.6], arm: 1, seg: [g(.14, .62, 3, { p: 0, ag: .12 })], hit: [disco(.20, 4.4, 1, -4, { q: 5, puxa: 1 }), disco(.36, 4.4, 1, -4, { q: 5, puxa: 1 }), disco(.54, 4.6, 1.7, 12, { s: 6.5, q: 10 })] },
      { nome: ['Meia-lua ardente', 'Burning Crescent'], dur: .72, corta: .46, passo: [.1, .22, 1], arm: 1, seg: [c(.20, .30, 6, 135, -120, { pe: -1, ag: .14 })], hit: [arco(.24, 4.2, 100, 1.4, 6, { q: 10 }), proj(.25, { v: 25, alc: 17, l: 2.7, d: 1.5, e: 8, s: 3.5, q: 10, vis: 'lua' })] },
      { nome: ['Queda do sol', 'Sunfall'], dur: 1.02, corta: .74, passo: [.1, .46, 3.4], arm: 1, alto: [.08, .50, 2.6], seg: [c(.40, .52, 90, 158, -52, { pe: 1, ag: .32 })], hit: [disco(.52, 5.6, 3.1, 9, { s: 9.5, q: 30, fr: 1.6, treme: 1 })] }],
    ar: { dur: .5, seg: [c(.0, .5, 90, 150, -48, { ag: .3 })], pouso: disco(0, 4.4, 1.9, 7, { s: 7, q: 14, treme: .6 }) },
    tec: [
      { id: 'corte', nome: ['Corte Flamejante', 'Flame Rush'], cd: 4.5, desc: ['Atravessa a multidão e deixa um rastro de fogo.', 'Tears through the crowd and leaves a trail of fire.'],
        dur: .52, corta: .36, inv: .34, passo: [.08, .30, 9.5], seg: [c(.08, .32, 10, 130, -130, { pe: 1, ag: .2 })], hit: [linha(.12, 4, 1.8, 1.3, 5, { s: 4, q: 6 }), linha(.20, 4, 1.8, 1.3, 5, { s: 4, q: 6 }), linha(.28, 4.4, 2, 1.8, 9, { s: 6, q: 10 })], rastro: 1 },
      { id: 'giro', nome: ['Giro de Brasas', 'Ember Spin'], cd: 8, desc: ['Gira andando. Puxa quem está em volta e arremessa no fim.', 'Spin while moving. Drags foes in, then hurls them away.'],
        dur: 1.5, corta: 1.38, anda: .62, arm: 1, seg: [g(.1, 1.32, 7, { p: 0, ag: .1 })], hit: [.18, .36, .54, .72, .9, 1.08].map(t => disco(t, 4.8, .75, -5, { q: 4, puxa: 1 })).concat(disco(1.28, 5.4, 2.2, 14, { s: 8, q: 14, treme: .5 })) },
      { id: 'salto', nome: ['Salto Meteoro', 'Meteor Leap'], cd: 9, desc: ['Pula sobre o alvo e cai abrindo o chão.', 'Leap onto your target and split the ground.'],
        dur: 1.12, corta: .84, inv: .7, arm: 1, salto: [.12, .62, 9, 5.2], seg: [c(.52, .64, 90, 160, -55, { pe: 1, ag: .36 })], hit: [disco(.63, 6.6, 3.6, 11, { s: 10, q: 32, treme: 1.1, fogo: 1 })] }],
    esp: { id: 'lamina', nome: ['Lâmina do Filho Ardente', 'Blade of the Burning Son'], dur: 2.3, corta: 2.1, inv: 2.3, corteCena: .75,
      seg: [c(1.28, 1.42, 90, 150, -50, { pe: 1, ag: .3 })],
      hit: [disco(.8, 5, .8, 4, { s: 4 }), linha(1.36, 24, 4.2, 9, 10, { s: 11, q: 60, treme: 1.8, fogo: 1, vis: 'lamina' }), disco(1.5, 7, 3, 12, { s: 8, q: 30 }), linha(1.75, 24, 4.6, 3.5, 6, { s: 7, q: 20, treme: .8, fogo: 1 })] }
  },

  cavaleiro: {
    id: 'cavaleiro', arte: 2, arma: 'alabarda', cor: '4fd0ff', cor2: 'd6f6ff', luz: 0x46b8ff,
    nome: ['Cavaleiro Arcano', 'Arcane Knight'], classe: ['Guerreiro', 'Fighter'],
    lema: ['Alabarda mágica. Alcance enorme e controle de grupo com gelo.', 'Magic halberd. Huge reach and crowd control with frost.'],
    hp: 116, forca: 10.2, vel: 7.5, mao: 'haste',
    n: [
      { dur: .54, corta: .30, passo: [.06, .2, 1.1], seg: [c(.12, .23, 6, 128, -112, { pe: -1 })], hit: [arco(.17, 4.8, 112, 1, 3.5)] },
      { dur: .52, corta: .29, passo: [.06, .2, 1], seg: [c(.11, .22, 186, 122, -118, { pe: 1 })], hit: [arco(.16, 4.8, 112, 1, 3.5)] },
      { dur: .54, corta: .31, passo: [.06, .2, 1.1], seg: [c(.12, .23, -34, 112, -122, { pe: -1 })], hit: [arco(.17, 4.8, 95, 1.1, 3, { s: 3 })] },
      { dur: .52, corta: .34, passo: [.08, .22, 1.5], seg: [p(.09, .16, { pe: 1 }), p(.23, .30, { pe: 1 })], hit: [linha(.13, 6, 1.1, 1, 4), linha(.27, 6.4, 1.2, 1.2, 7)] },
      { dur: .86, corta: .58, passo: [.08, .4, 1.4], seg: [g(.12, .34, 1, { p: 0 }), c(.44, .54, 90, 145, -46, { pe: 1, ag: .22 })], hit: [disco(.24, 5.2, .9, 3), arco(.50, 5.4, 60, 1.9, 9, { s: 6, q: 10, treme: .5 })] }],
    f: [
      { nome: ['Maré que sobe', 'Rising Tide'], dur: .7, corta: .44, passo: [.08, .24, 1], arm: 1, seg: [c(.18, .30, -82, 80, -150, { pe: 1, ag: .2 })], hit: [arco(.23, 5, 70, 1.6, 2, { s: 11, q: 14 })] },
      { nome: ['Quatro ferrões', 'Four Stings'], dur: .84, corta: .62, passo: [.1, .6, 3.4], arm: 1, seg: [p(.10, .17), p(.23, .30), p(.36, .43), p(.50, .60, { pe: 1 })], hit: [linha(.14, 6.4, 1.2, .8, 2, { q: 5 }), linha(.27, 6.4, 1.2, .8, 2, { q: 5 }), linha(.40, 6.4, 1.2, .8, 2, { q: 5 }), linha(.55, 7.2, 1.5, 1.8, 13, { s: 4, q: 12 })] },
      { nome: ['Cata-vento de gelo', 'Frost Pinwheel'], dur: 1, corta: .74, passo: [.1, .6, 1.4], arm: 1, seg: [g(.14, .68, 3, { p: 0 })], hit: [disco(.22, 5.6, .9, 2, { gelo: 1, q: 5 }), disco(.40, 5.6, .9, 2, { gelo: 1, q: 5 }), disco(.60, 5.9, 1.6, 12, { s: 6, gelo: 1, q: 9 })] },
      { nome: ['Onda lunar', 'Lunar Wave'], dur: .76, corta: .5, passo: [.1, .22, .8], arm: 1, seg: [c(.22, .33, 4, 135, -125, { pe: -1, ag: .14 })], hit: [arco(.27, 5.2, 110, 1.3, 6, { q: 10 }), proj(.28, { v: 23, alc: 20, l: 3.6, d: 1.5, e: 7, s: 3, q: 10, gelo: 1, vis: 'lua' })] },
      { nome: ['Cravar', 'Grounding Spike'], dur: 1.02, corta: .76, passo: [.1, .4, 1.8], arm: 1, alto: [.08, .46, 1.9], seg: [c(.38, .49, 90, 160, -62, { pe: 1, ag: .34 })], hit: [disco(.49, 6.8, 2.7, 4, { s: 8, q: 28, gelo: 2, fr: 1.4, treme: 1, vis: 'espinhos' })] }],
    ar: { dur: .5, seg: [c(.0, .5, 90, 150, -55, { ag: .3 })], pouso: disco(0, 4.8, 1.8, 6, { s: 6.5, q: 14, treme: .6, gelo: 1 }) },
    tec: [
      { id: 'gancho', nome: ['Gancho Arcano', 'Arcane Hook'], cd: 5, desc: ['Fisga uma fileira inteira e traz para perto.', 'Hooks a whole line of foes and reels them in.'],
        dur: .62, corta: .42, arm: 1, seg: [p(.12, .22, { pe: 1 }), c(.30, .40, 200, 70, -60)], hit: [linha(.2, 15, 2.2, 1.4, -17, { q: 14, puxa: 2, vis: 'gancho' })] },
      { id: 'revoada', nome: ['Revoada', 'Volley'], cd: 8, desc: ['Cinco alabardas caem sobre quem estiver mais longe.', 'Five halberds rain on distant foes.'],
        dur: .66, corta: .42, arm: 1, seg: [c(.14, .26, -90, 60, -140, { pe: 1 })], hit: [], chama: { t: .24, tipo: 'revoada', n: 5, r: 3, d: 1.9, alc: 15 } },
      { id: 'orbitais', nome: ['Espectrais', 'Spectral Blades'], cd: 14, desc: ['Alabardas giram em volta de você por 6 segundos.', 'Halberds orbit you for 6 seconds.'],
        dur: .5, corta: .34, arm: 1, seg: [c(.12, .24, -90, 60, -150, { pe: 1 })], hit: [], chama: { t: .22, tipo: 'orbitais', dur: 6, r: 4.4, d: .55 } }],
    esp: { id: 'sentenca', nome: ['Sentença das Sete Portas', 'Sentence of the Seven Gates'], dur: 3, corta: 2.8, inv: 3, corteCena: .75, portas: 1,
      seg: [c(.5, .62, 90, 140, -40, { pe: 1 }), g(.8, 2.4, 8, { p: 0 }), c(2.44, 2.56, 90, 160, -55, { pe: 1, ag: .34 })],
      hit: [.95, 1.15, 1.35, 1.55, 1.75, 1.95, 2.15].map((t, i) => disco(t, 10.5, 1.15, i % 2 ? -5 : 3, { s: 3, q: 8, gelo: 1, treme: .35 })).concat(disco(2.52, 12, 6.5, 14, { s: 12, q: 50, treme: 1.8, gelo: 2, vis: 'espinhos' })) }
  },

  sombra: {
    id: 'sombra', arte: 12, arma: 'adagas', cor: 'b07bff', cor2: 'f0ddff', luz: 0x9a5cff,
    nome: ['Alma Sombria', 'Shadow Soul'], classe: ['Ladino', 'Rogue'],
    lema: ['Duas lâminas. Frágil, rápida e sempre onde o inimigo não olha.', 'Twin blades. Frail, fast and always where no one is looking.'],
    hp: 92, forca: 7.4, vel: 8.7, mao: 'par',
    n: [
      { dur: .34, corta: .19, passo: [.03, .12, 1.3], seg: [c(.06, .13, 34, 118, -100, { pe: -1, arma: 1 })], hit: [arco(.09, 3, 92, 1, 2)] },
      { dur: .34, corta: .19, passo: [.03, .12, 1.3], seg: [c(.06, .13, 146, 118, -100, { pe: 1, arma: 2 })], hit: [arco(.09, 3, 92, 1, 2)] },
      { dur: .42, corta: .26, passo: [.03, .2, 1.6], seg: [c(.05, .11, -30, 110, -110, { pe: -1, arma: 1 }), c(.15, .21, 210, 110, -110, { pe: 1, arma: 2 })], hit: [arco(.08, 3, 95, .8, 1.5), arco(.18, 3, 95, .8, 2.5)] },
      { dur: .44, corta: .27, passo: [.03, .2, 2], seg: [g(.06, .24, 1, { p: 0, arma: 3 })], hit: [disco(.10, 3.2, .8, 2), disco(.19, 3.3, .9, 3)] },
      { dur: .56, corta: .36, passo: [.06, .2, 2.2], seg: [c(.14, .23, 40, 130, -110, { pe: 1, arma: 1 }), c(.14, .23, 140, 130, -110, { pe: 1, arma: 2 })], hit: [arco(.18, 3.7, 80, 2.2, 9, { s: 5, q: 6 })] }],
    f: [
      { nome: ['Voo de pardal', 'Sparrow Flight'], dur: .56, corta: .36, passo: [.06, .2, 1.4], arm: 1, alto: [.12, .46, 1.3], seg: [c(.12, .22, -78, 80, -150, { arma: 1 }), c(.12, .22, -102, 80, -150, { arma: 2 })], hit: [arco(.16, 3.4, 78, 1.9, 2, { s: 11, q: 12 })] },
      { nome: ['Passo entre sombras', 'Step Between Shadows'], dur: .66, corta: .48, inv: .4, passo: [.08, .34, 7.5], arm: 1, seg: [c(.10, .17, 10, 120, -120, { arma: 1 }), c(.20, .27, 170, 120, -120, { arma: 2 }), c(.30, .37, 40, 120, -120, { arma: 3 })], hit: [linha(.13, 3.4, 1.8, 1, 2, { q: 6 }), linha(.23, 3.4, 1.8, 1, 2, { q: 6 }), linha(.33, 3.8, 2, 1.7, 8, { s: 5, q: 10 })] },
      { nome: ['Tesoura', 'Scissors'], dur: .72, corta: .48, passo: [.1, .26, 2.4], arm: 1, seg: [c(.18, .27, 30, 140, -120, { arma: 1, pe: 1 }), c(.18, .27, 150, 140, -120, { arma: 2, pe: 1 })], hit: [arco(.22, 4, 90, 2.9, 10, { s: 4, q: 16 })] },
      { nome: ['Leque de aço', 'Steel Fan'], dur: .6, corta: .4, passo: [.05, .14, -1.6], arm: 1, seg: [c(.14, .24, 176, 120, -110, { arma: 3 })], hit: [-42, -28, -14, 0, 14, 28, 42].map(a => proj(.19, { v: 30, alc: 15, l: .6, d: .9, e: 5, s: 2, q: 4, ang: a, vis: 'faca' })) },
      { nome: ['Dança das pétalas', 'Petal Dance'], dur: 1.02, corta: .8, passo: [.05, .7, 3], arm: 1, seg: [c(.08, .14, 20, 120, -110, { arma: 1 }), c(.18, .24, 160, 120, -110, { arma: 2 }), c(.28, .34, -30, 110, -110, { arma: 1 }), c(.38, .44, 210, 110, -110, { arma: 2 }), g(.48, .62, 1, { arma: 3 }), c(.70, .78, 40, 140, -120, { arma: 1, pe: 1 }), c(.70, .78, 140, 140, -120, { arma: 2, pe: 1 })], hit: [.1, .2, .3, .4].map(t => arco(t, 3.4, 100, .8, 1, { q: 4 })).concat(disco(.55, 3.8, 1, 2, { q: 4 }), arco(.74, 4.4, 95, 2.4, 12, { s: 7, q: 14, treme: .5 })) }],
    ar: { dur: .4, seg: [c(.0, .4, 70, 150, -60, { arma: 1, ag: .3 }), c(.0, .4, 110, 150, -60, { arma: 2 })], pouso: disco(0, 3.8, 1.9, 6, { s: 6, q: 12, treme: .4 }) },
    tec: [
      { id: 'passo', nome: ['Passo Sombrio', 'Shadow Step'], cd: 3.6, desc: ['Some e corta tudo no caminho. Derrubar alguém devolve metade da recarga.', 'Vanish and cut all in your path. A takedown refunds half the cooldown.'],
        dur: .42, corta: .27, inv: .32, some: 1, passo: [.05, .20, 9], devolve: .5, seg: [c(.06, .22, 0, 130, -130, { arma: 3 })], hit: [linha(.10, 3.6, 1.7, 1.7, 3, { s: 3, q: 8 }), linha(.18, 3.8, 1.8, 1.7, 6, { s: 5, q: 8 })] },
      { id: 'fumaca', nome: ['Fumaça', 'Smoke Bomb'], cd: 11, desc: ['Atordoa em volta e recupera vida a cada acerto por 4 segundos.', 'Stuns nearby foes. Your hits heal you for 4 seconds.'],
        dur: .44, corta: .28, inv: .5, arm: 1, seg: [c(.1, .2, 90, 120, -60, { arma: 1 })], hit: [disco(.18, 6, .8, 1, { tonto: 2.4, q: 12, vis: 'fumaca' })], chama: { t: .18, tipo: 'sede', dur: 4 } },
      { id: 'leque', nome: ['Chuva de Facas', 'Knife Fan'], cd: 7, desc: ['Três leques de facas que atravessam a fila.', 'Three fans of knives that pierce the line.'],
        dur: .74, corta: .56, arm: 1, seg: [c(.10, .18, 176, 120, -110, { arma: 1 }), c(.26, .34, 4, 120, -110, { arma: 2 }), c(.42, .50, 176, 120, -110, { arma: 3 })], hit: [.14, .30, .46].flatMap((t, k) => [-36, -18, 0, 18, 36].map(a => proj(t, { v: 32, alc: 16, l: .7, d: .85, e: 4, s: 2, q: 3, ang: a + (k - 1) * 8, vis: 'faca' }))) }],
    esp: { id: 'cortes', nome: ['Mil Cortes', 'Thousand Cuts'], dur: 2.7, corta: 2.5, inv: 2.7, corteCena: .75, some: 2, cortes: 1,
      seg: [c(.4, .5, 20, 120, -110, { arma: 3 }), c(2.16, 2.26, 40, 140, -120, { arma: 1, pe: 1 }), c(2.16, 2.26, 140, 140, -120, { arma: 2, pe: 1 })],
      hit: [.9, 1.02, 1.14, 1.26, 1.38, 1.5, 1.62, 1.74, 1.86].map(t => disco(t, 11, .95, 0, { q: 6, treme: .2, segura: 1 })).concat(disco(2.22, 12, 6, 13, { s: 11, q: 50, treme: 1.6 })) }
  }
};
BT.ORDEM = ['campeao', 'cavaleiro', 'sombra'];

/* ───────── Tropa: Cascas da Bruma, armaduras que a névoa veste ───────── */
BT.TROPAS = {
  gob: { nome: ['Goblin de Cinza', 'Ash Goblin'], hp: 16, vel: 6.6, raio: .34, dist: 1.5, dano: 3, carga: .42, alc: 1.9, peso: .8, alt: 1.15 },
  lanca: { nome: ['Casca Lanceira', 'Husk Spearman'], hp: 27, vel: 4.7, raio: .42, dist: 2.7, dano: 5, carga: .62, alc: 3.3, peso: 1, alt: 1.8 },
  espada: { nome: ['Casca Espadachim', 'Husk Swordsman'], hp: 32, vel: 5.3, raio: .42, dist: 1.8, dano: 6, carga: .52, alc: 2.5, peso: 1, alt: 1.8 },
  arco: { nome: ['Casca Arqueira', 'Husk Archer'], hp: 20, vel: 4.4, raio: .42, dist: 11, dano: 6, carga: 1.05, alc: 16, peso: 1, alt: 1.8, longe: 1 },
  muro: { nome: ['Casca Muralha', 'Husk Bulwark'], hp: 48, vel: 3.9, raio: .5, dist: 2, dano: 6, carga: .7, alc: 2.6, peso: 1.5, alt: 1.85, escudo: 1 },
  oni: { nome: ['Oni Remendado', 'Patched Oni'], hp: 190, vel: 4.2, raio: .85, dist: 2.9, dano: 13, carga: .86, alc: 3.9, peso: 3, alt: 2.7, firme: 1 },
  guarda: { nome: ['Pena Branca', 'White Feather'], hp: 90, vel: 6.4, raio: .42, dist: 2.4, dano: 11, carga: .34, alc: 3.4, peso: 1.4, alt: 1.8, aliado: 1 }
};

/* ───────── Oficiais ─────────
   Golpes usam as mesmas áreas de aviso do Place 3: linha, arco, pulso, anel, salva, alvo.
   roxo = só dá para esquivar. Os demais podem ser aparados com E. */
BT.OFICIAIS = {
  dente: {
    nome: ['Dente de Vidro', 'Glass Tooth'], titulo: ['Oni que esqueceu a própria aldeia', 'The oni who forgot his own village'],
    hp: 1000, vel: 4.6, raio: 1, postura: 70, cor: 'ff6a5e', arma: 'clava', alt: 3, firme: 1,
    entra: ['Ocê faz barulho demais. Eu vô quebrá esse barulho.', "Yer too loud. I'm gonna break that noise o' yers."],
    cai: ['Agora eu lembrei... tinha uma ponte. E uma casa.', 'I remember now... there was a bridge. An\' a house.'],
    golpes: [
      { id: 'varrida', f: 'arco', raio: 5.2, medida: 80, carga: .78, rec: .8, dano: 15, avanca: 1.6, max: 6, anim: [c(0, 0, 8, 130, -120, { ag: .1 })] },
      { id: 'marreta', f: 'linha', raio: 9.5, medida: 1.5, carga: .95, rec: 1.0, dano: 20, max: 10, anim: [c(0, 0, 90, 160, -50, { ag: .3 })] },
      { id: 'pisada', f: 'anel', raio: 9.5, medida: 3.2, carga: 1.1, rec: .9, dano: 16, max: 11, roxo: 1, anim: [c(0, 0, 90, 160, -50, { ag: .4 })] },
      { id: 'salto', f: 'alvo', raio: 5, carga: 1.15, rec: 1.1, dano: 22, min: 6, max: 18, pula: 1, roxo: 1, anim: [c(0, 0, 90, 165, -50, { ag: .4 })] }]
  },
  mascara: {
    nome: ['Máscara Rachada', 'Cracked Mask'], titulo: ['Raposa que pega vozes emprestadas', 'The fox who borrows voices'],
    hp: 760, vel: 7.4, raio: .5, postura: 48, cor: 'ff8ad0', arma: 'leques', alt: 1.85, ilude: 1,
    entra: ['Que voz bonita você tem. Posso ficar com ela?', 'What a lovely voice you have. May I keep it?'],
    cai: ['Ah... rachou de vez. Olha só, dá para ver o céu.', 'Ah... cracked at last. Look, I can see the sky.'],
    golpes: [
      { id: 'leque', f: 'arco', raio: 4.4, medida: 70, carga: .5, rec: .35, dano: 10, avanca: 2.4, max: 6, seq: 1, anim: [c(0, 0, 20, 125, -110, { arma: 1 })] },
      { id: 'leque2', f: 'arco', raio: 4.6, medida: 75, carga: .42, rec: .75, dano: 12, avanca: 2.4, max: 6, anim: [c(0, 0, 160, 125, -110, { arma: 2 })] },
      { id: 'fitas', f: 'salva', raio: 2.6, medida: 4, n: 4, carga: 1.0, rec: .7, dano: 13, min: 5, max: 20, anim: [c(0, 0, -90, 60, -140, { arma: 3 })] },
      { id: 'danca', f: 'pulso', raio: 5.4, carga: .85, rec: .9, dano: 15, max: 7, roxo: 1, anim: [g(0, 0, 2, { arma: 3 })] }]
  },
  vigia: {
    nome: ['Vigia Negro', 'Black Watcher'], titulo: ['Talorin que não desce mais do mirante', 'The Talorin who never leaves his perch'],
    hp: 820, vel: 6.6, raio: .55, postura: 52, cor: '8fa0ff', arma: 'yari', alt: 1.95, asas: 1,
    entra: ['Daqui de cima, todo mundo é pequeno. Você também.', 'From up here, everyone is small. You too.'],
    cai: ['O vento... mudou. Já posso pousar.', 'The wind... has turned. I may land now.'],
    golpes: [
      { id: 'bico', f: 'linha', raio: 11, medida: 1.2, carga: .72, rec: .7, dano: 16, avanca: 9.5, min: 3, max: 13, anim: [p(0, 0)] },
      { id: 'meia', f: 'arco', raio: 5.4, medida: 95, carga: .6, rec: .6, dano: 12, max: 6, anim: [c(0, 0, 184, 125, -120)] },
      { id: 'mergulho', f: 'alvo', raio: 3.8, carga: 1.05, rec: .9, dano: 20, min: 4, max: 20, pula: 1, roxo: 1, anim: [c(0, 0, 90, 170, -60, { ag: .3 })] },
      { id: 'penas', f: 'salva', raio: 2.2, medida: 5, n: 6, carga: .95, rec: .6, dano: 11, min: 5, max: 20, anim: [c(0, 0, -20, 110, -120)] }]
  },
  tambor: {
    nome: ['Tambor Oco', 'Hollow Drum'], titulo: ['Arauto que chama quem já se foi', 'The herald who calls the departed'],
    hp: 900, vel: 4.4, raio: .7, postura: 58, cor: 'ffb347', arma: 'baquetas', alt: 2.1, chama: 1,
    entra: ['Um toque, um passo. Cem toques, um exército.', 'One beat, one step. A hundred beats, an army.'],
    cai: ['Silêncio... Que bom. Eu estava tão cansado do som.', 'Silence... How good. I was so weary of the sound.'],
    golpes: [
      { id: 'onda', f: 'pulso', raio: 6, carga: .85, rec: .7, dano: 13, max: 7, anim: [c(0, 0, 90, 140, -40, { arma: 3, ag: .2 })] },
      { id: 'eco', f: 'anel', raio: 11, medida: 5, carga: 1.1, rec: .8, dano: 15, max: 12, roxo: 1, anim: [c(0, 0, 90, 150, -45, { arma: 3, ag: .3 })] },
      { id: 'bate', f: 'arco', raio: 4, medida: 70, carga: .5, rec: .4, dano: 10, avanca: 1.8, max: 5, seq: 1, anim: [c(0, 0, 30, 125, -100, { arma: 1 })] },
      { id: 'bate2', f: 'arco', raio: 4.2, medida: 70, carga: .42, rec: .8, dano: 12, avanca: 1.8, max: 5, anim: [c(0, 0, 150, 125, -100, { arma: 2 })] }]
  },
  muda: {
    nome: ['Lâmina Muda', 'Silent Blade'], titulo: ['A bainha responde por ele', 'The scabbard answers for him'],
    hp: 900, vel: 6, raio: .5, postura: 60, cor: 'e8f0ff', arma: 'katana', alt: 1.95, apara: 1,
    entra: ['...', '...'],
    cai: ['...obrigado.', '...thank you.'],
    golpes: [
      { id: 'saque', f: 'linha', raio: 13, medida: 1.05, carga: .95, rec: .85, dano: 21, avanca: 12, min: 3.5, max: 15, anim: [c(0, 0, 4, 128, -125, { ag: .28 })] },
      { id: 'um', f: 'arco', raio: 4.3, medida: 75, carga: .46, rec: .22, dano: 11, avanca: 2, max: 5.5, seq: 1, anim: [c(0, 0, 40, 125, -105)] },
      { id: 'dois', f: 'arco', raio: 4.3, medida: 75, carga: .34, rec: .22, dano: 11, avanca: 2, max: 7, seq: 1, anim: [c(0, 0, 186, 120, -110)] },
      { id: 'tres', f: 'linha', raio: 6.4, medida: 1.2, carga: .62, rec: .95, dano: 17, avanca: 2.5, max: 8, anim: [c(0, 0, 92, 150, -45, { ag: .24 })] },
      { id: 'cruz', f: 'cruz', raio: 9, medida: 1.15, carga: 1.1, rec: .9, dano: 18, max: 10, roxo: 1, anim: [g(0, 0, 1)] }]
  },
  senhor: {
    nome: ['O Senhor Sem Nome', 'The Nameless Lord'], titulo: ['Dono do Castelo Dobrado', 'Master of the Folded Castle'],
    hp: 5200, vel: 5.4, raio: 1.1, postura: 150, cor: 'a86bff', arma: 'odachi', alt: 3.2, firme: 1, chefe: 1,
    entra: ['Você sabe quem eu sou? ...Então não atrapalhe enquanto eu procuro.', 'Do you know who I am? ...Then do not disturb me while I search.'],
    fase2: ['Este corredor era meu quarto. Este quarto era meu jardim. Dobre-se!', 'This hall was my chamber. This chamber was my garden. Fold!'],
    fase3: ['KA... GE... Falta um pedaço. FALTA UM PEDAÇO!', 'KA... GE... A piece is missing. A PIECE IS MISSING!'],
    cai: ['Kageri. Meu nome... é Kageri. Pode apagar as velas. Eu já sei voltar.', 'Kageri. My name... is Kageri. You may put out the candles. I know the way back.'],
    golpes: [
      { id: 'c1', f: 'arco', raio: 6.4, medida: 85, carga: .62, rec: .26, dano: 15, avanca: 2.6, max: 8, seq: 1, anim: [c(0, 0, 30, 130, -115)] },
      { id: 'c2', f: 'arco', raio: 6.4, medida: 85, carga: .46, rec: .26, dano: 15, avanca: 2.6, max: 9, seq: 1, anim: [c(0, 0, 186, 125, -115)] },
      { id: 'c3', f: 'linha', raio: 13, medida: 1.7, carga: .8, rec: 1.05, dano: 22, avanca: 1.5, max: 12, anim: [c(0, 0, 92, 158, -48, { ag: .3 })] },
      { id: 'bote', f: 'linha', raio: 15, medida: 1.5, carga: .86, rec: .8, dano: 19, avanca: 13, min: 5, max: 18, anim: [c(0, 0, 6, 130, -125, { ag: .26 })] },
      { id: 'lua', f: 'anel', raio: 12, medida: 4.2, carga: 1.1, rec: .85, dano: 20, max: 13, roxo: 1, anim: [g(0, 0, 2)] },
      { id: 'queda', f: 'alvo', raio: 6, carga: 1.15, rec: 1.0, dano: 24, min: 5, max: 24, pula: 1, roxo: 1, anim: [c(0, 0, 90, 168, -52, { ag: .4 })] },
      { id: 'dobras', f: 'faixas', raio: 21, medida: 1.75, n: 6, carga: 1.35, rec: .9, dano: 20, max: 40, roxo: 1, fase: 2, espera: 9, anim: [c(0, 0, 90, 168, -52, { ag: .3 })] },
      { id: 'petalas', f: 'salva', raio: 2.9, medida: 6.5, n: 9, carga: 1.15, rec: .6, dano: 16, max: 40, fase: 3, espera: 6, anim: [c(0, 0, -90, 60, -150)] }]
  }
};

/* ───────── Bênçãos: escolhas de cada expedição. Todas mudam o que se vê no golpe. ───────── */
BT.BENCAOS = {
  brasa: { nome: ['Fio de Brasa', 'Ember Edge'], cor: 'ff7a2e', desc: ['O último golpe da sequência explode em fogo.', 'The last hit of your combo explodes in fire.'] },
  rastro: { nome: ['Passo de Cinza', 'Ash Step'], cor: 'ff9d52', desc: ['A esquiva deixa uma explosão onde você estava.', 'Your dodge leaves a blast where you stood.'] },
  lua: { nome: ['Lua Partida', 'Split Moon'], cor: '8fd8ff', desc: ['Todo golpe forte solta uma onda cortante.', 'Every strong attack fires a cutting wave.'] },
  raio: { nome: ['Fúria de Tempestus', 'Fury of Tempestus'], cor: 'ffe86b', desc: ['A cada 12 acertos, raios caem em 4 inimigos.', 'Every 12 hits, lightning strikes 4 foes.'] },
  petala: { nome: ['Pétalas Cortantes', 'Razor Petals'], cor: 'ffd3ea', desc: ['Quem cai estoura em pétalas que ferem os vizinhos.', 'Fallen foes burst into petals that wound those nearby.'] },
  sede: { nome: ['Sede da Chama', 'Thirst of the Flame'], cor: 'ffb14a', desc: ['A Chama enche 50% mais rápido.', 'The Flame fills 50% faster.'] },
  seiva: { nome: ['Seiva Morna', 'Warm Sap'], cor: '8ee39a', desc: ['Recupera 10 de vida a cada 25 K.O.', 'Restore 10 health every 25 K.O.'] },
  espelho: { nome: ['Postura de Espelho', 'Mirror Stance'], cor: 'd9e6ff', desc: ['Aparar fica mais fácil e devolve uma onda de choque.', 'Parrying is easier and returns a shockwave.'] },
  vento: { nome: ['Vento nas Costas', 'Wind at Your Back'], cor: 'a6f3e0', desc: ['Mais uma esquiva guardada e 12% de velocidade.', 'One extra dodge charge and 12% speed.'] },
  pesada: { nome: ['Mão Pesada', 'Heavy Hand'], cor: 'ff6a5e', desc: ['Golpes fortes: 35% mais dano e área 20% maior.', 'Strong attacks: 35% more damage, 20% wider.'] },
  estandarte: { nome: ['Estandarte Vivo', 'Living Standard'], cor: 'f4efe0', desc: ['Mais 3 Penas Brancas por sala, e elas batem dobrado.', '3 more White Feathers per room, and they hit twice as hard.'] },
  duas: { nome: ['Duas Luas', 'Two Moons'], cor: 'c6a2ff', desc: ['A técnica especial repete o golpe final.', 'Your special repeats its final blow.'] },
  gelo: { nome: ['Corte Frio', 'Cold Cut'], cor: '7fdcff', desc: ['Acertos deixam lento. Quem está lento sofre 20% a mais.', 'Hits slow. Slowed foes take 20% more damage.'] },
  pressa: { nome: ['Mãos Ligeiras', 'Quick Hands'], cor: 'ffc7a0', desc: ['Técnicas recarregam 30% mais rápido.', 'Techniques recharge 30% faster.'] }
};

/* ───────── Melhorias da fogueira: valem para sempre, pagas com Brasas ───────── */
BT.MELHORIAS = {
  vida: { nome: ['Coração Quente', 'Warm Heart'], max: 5, preco: [30, 60, 110, 180, 280], desc: ['+12% de vida por nível', '+12% health per level'] },
  fio: { nome: ['Aço da Sorna', "Sorna's Steel"], max: 5, preco: [30, 60, 110, 180, 280], desc: ['+8% de dano por nível', '+8% damage per level'] },
  chama: { nome: ['Pavio Longo', 'Long Wick'], max: 3, preco: [50, 120, 220], desc: ['Começa com mais Chama guardada', 'Start with more Flame stored'] },
  folego: { nome: ['Pés de Vento', 'Wind Feet'], max: 3, preco: [40, 100, 190], desc: ['Esquiva volta 15% mais rápido por nível', 'Dodge returns 15% faster per level'] },
  bencao: { nome: ['Primeira Vela', 'First Candle'], max: 1, preco: [160], desc: ['Comece cada expedição escolhendo uma bênção', 'Start each expedition by choosing a blessing'] },
  volta: { nome: ['Puxão da Fogueira', "Bonfire's Pull"], max: 1, preco: [240], desc: ['Levanta uma vez por expedição', 'Rise again once per expedition'] }
};

BT.GRAUS = [
  { nome: ['Bruma Rala', 'Thin Mist'], vida: 1, dano: 1, brasa: 1, ataca: 0 },
  { nome: ['Bruma Densa', 'Dense Mist'], vida: 1.55, dano: 1.45, brasa: 1.8, ataca: 1 },
  { nome: ['Bruma sem Fim', 'Endless Mist'], vida: 2.3, dano: 2, brasa: 3, ataca: 2 }
];

/* ───────── Andares do Castelo Dobrado ───────── */
BT.ANDARES = [
  { tema: 'patio', aoi: 2, vida: 1, silaba: 'KA', oficiais: ['dente', 'mascara', 'vigia'], guardiao: 'tambor',
    nome: ['Pátio das Magnólias', 'Magnolia Court'], frase: ['As pétalas caem negras. Acenda duas Aoi para abrir a escadaria.', 'The petals fall black. Light two Aoi to open the stairway.'],
    mistura: { gob: 3, lanca: 5, espada: 3, arco: 1, muro: 0, oni: 0 } },
  { tema: 'salao', aoi: 2, vida: 1.35, silaba: 'GE', oficiais: ['vigia', 'mascara', 'dente', 'tambor'], guardiao: 'muda',
    nome: ['Salões de Papel', 'Paper Halls'], frase: ['Cada porta corre para um lugar diferente. Duas Aoi mostram a saída.', 'Every door slides somewhere new. Two Aoi will show the way out.'],
    mistura: { gob: 1, lanca: 4, espada: 5, arco: 2, muro: 2, oni: 1 } },
  { tema: 'telhado', aoi: 0, vida: 1.6, silaba: 'RI', oficiais: [], guardiao: 'senhor', chefe: 1,
    nome: ['Coroa em Chamas', 'Burning Crown'], frase: ['O dono do castelo está lá em cima, procurando o próprio nome.', 'The lord of the castle is up there, searching for his own name.'],
    mistura: { gob: 2, lanca: 3, espada: 4, arco: 1, muro: 1, oni: 1 } }
];

BT.MISSOES = {
  contagem: { nome: ['Maré de Cascas', 'Tide of Husks'], texto: ['Derrube {n} em {t} s', 'Defeat {n} in {t} s'] },
  resgate: { nome: ['Suzume cercada', 'Suzume Surrounded'], texto: ['Limpe a sala antes que ela caia', 'Clear the room before she falls'] },
  tambores: { nome: ['Tambores de guerra', 'War Drums'], texto: ['Quebre os 3 tambores', 'Smash the 3 drums'] },
  mensageiro: { nome: ['O mensageiro fugiu', 'The Runner Fled'], texto: ['Pegue antes que ele chame reforço', 'Catch him before he calls for help'] },
  duelo: { nome: ['Sem demora', 'No Delay'], texto: ['Derrote o oficial em {t} s', 'Defeat the officer in {t} s'] },
  cadeia: { nome: ['Mão que não para', 'Relentless'], texto: ['Chegue a {n} acertos seguidos', 'Reach a {n}-hit chain'] }
};

/* ───────── Expedições ─────────
   papel: quem faz cada função na luta. O resto do jogo pergunta pela função, nunca pelo nome.
   Uma expedição nova só acrescenta uma entrada nesta tabela; veja 01c-velaryn.js. */
BT.EXPEDICOES = {
  tsunari: {
    id: 'tsunari', nome: ['Castelo Dobrado', 'The Folded Castle'], curto: ['Tsunari', 'Tsunari'], cor: 'a56bff', andares: BT.ANDARES, kj: 1,
    papel: { enxame: 'gob', linha: 'lanca', corpo: 'espada', muro: 'muro', bruto: 'oni', aliado: 'guarda', amigo: 'suzume', nome: 'Suzume', hpAmigo: 320 },
    elenco: ['gob', 'lanca', 'espada', 'arco', 'muro', 'oni', 'guarda', 'suzume', 'dente', 'mascara', 'vigia', 'tambor', 'muda', 'senhor'],
    retratos: ['suzume', 'guarda', 'dente', 'mascara', 'vigia', 'tambor', 'muda', 'senhor'],
    falas: {
      resgate: { quem: ['Suzume, Pena Branca', 'Suzume, White Feather'], txt: ['Aqui! Não deixa eles me fecharem!', "Over here! Don't let them close in on me!"] },
      reforco: { quem: ['Penas Brancas', 'White Feathers'], txt: ['A vela chamou, nós viemos. Vai na frente!', 'The candle called and we came. Lead the way!'] }
    }
  }
};
// Texto que a expedição pode trocar: missão, sala ou frase do placar.
BT.missao = (id, ex) => ex && ex.missoes && ex.missoes[id] || BT.MISSOES[id];
// Melhor nota por grau. A do Castelo Dobrado continua onde sempre esteve no arquivo salvo.
BT.melhores = (pf, exp) => exp && exp !== 'tsunari' ? ((pf.outras || (pf.outras = {}))[exp] || (pf.outras[exp] = {})) : pf.melhor;

BT.PERFIL = () => ({ v: 1, exp: 'tsunari', outras: {}, brasas: 0, melhorias: {}, heroi: 'campeao', idas: 0, vitorias: 0, melhor: {}, koTotal: 0, lingua: 0, som: .8, musica: .6, viu: {}, mat: {}, forja: {}, ed: 0,
  ambar: 0, cera: 0, velas: 0, gasto: 0, povo: 'humano', povos: { humano: 0 }, armas: {}, equipa: {}, passe: {}, compras: {}, sorte: {}, hist: [], restrito: false });

// Nota da expedição: K.O., tempo, dano sofrido e missões. Cada parte vale até 25. Expedição mais longa traz a própria régua.
const REGUA = { ko: 1300, tempo: 480, dano: 420 };
BT.nota = r => {
  const L = BT.lim, g = (BT.EXPEDICOES[r.exp] || {}).regua || REGUA;
  const v = r.venceu ? 1 : 0, partes = [L(r.ko / g.ko, 0, 1), v * L(1.6 - r.tempo / g.tempo, 0, 1), v * L(1.15 - r.dano / g.dano, 0, 1), L(r.missoes / 9, 0, 1)];
  const s = partes.reduce((a, b) => a + b * 25, 0) * (r.venceu ? 1 : .55);
  return { pontos: Math.round(s), letra: s >= 88 ? 'S' : s >= 72 ? 'A' : s >= 52 ? 'B' : s >= 30 ? 'C' : 'D', partes };
};
})(typeof window !== 'undefined' ? window : globalThis);
