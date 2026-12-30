// Baú do Nexus, ao lado do Bardo: o lugar na praça, a madeira, os ferros e as armas que saem dele. O inventário está em 12e-bau.
// Entra depois da planta e do cenário da praça, que não precisam conhecer o baú.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, Forma = BT.Forma, { cabo, curvaL, OURO } = BT.PECAS, PI = Math.PI, H = PI / 2, TAU = PI * 2;

/* ───────── Lugar ───────── */
// em() leva um ponto do baú (direita, altura, frente) para a praça. alto é onde fica o letreiro.
const planta = BT.gerarNexus;
BT.gerarNexus = () => {
  const P = planta(), B = { id: 'bau', acao: 'bau', x: 12.9, z: 2.7, yaw: -1.4, alto: 3.2, nome: ['Seu baú', 'Your chest'], pede: ['Abrir o inventário', 'Open your inventory'] }, c = Math.cos(B.yaw), s = Math.sin(B.yaw);
  B.y = P.altura(B.x, B.z); B.em = (x, y, z) => [B.x + x * c + z * s, B.y + y, B.z - x * s + z * c];
  for (const [x, z, r] of [[-.72, 0, .66], [0, 0, .68], [.72, 0, .66], [1.46, .58, .27]]) { const q = B.em(x, 0, z); P.obstaculo(q[0], q[2], r, { t: 'bau' }); }
  const l = B.em(-.3, 2.3, 1.9); P.luzes.push({ x: l[0], y: l[1], z: l[2], cor: 0xffb45a, f: .8, sala: 0 });
  P.coisas = [B]; return P;
};

/* ───────── Madeira e ferros ───────── */
const TABUA = ['6e452c', '5a3622', '7c5134', '654029'], FERRO = ['4b5469', .85], OU = [OURO, .95], VELUDO = '7e1b36';
const rebite = (F, x, y, z, r) => { F.em(x, y, z); F.bola(r || .023, r || .023, r || .023, 6, 4); F.sai(); };
// Arco da tampa, com ela fechada: a vai de 0 (dobradiça) a PI (frente); k encolhe para dentro.
const arco = (a, k) => [Math.pow(Math.sin(a), .8) * (.44 - k), .58 - Math.cos(a) * (.62 - k)];
// Oito tábuas em volta do arco. x e w dizem onde fica e que largura tem; serve para tábua, cinta e forro.
const curvo = (F, k, x, w, e, cor) => { for (let i = 0; i < 8; i++) { const a = arco(PI * i / 8, k), b = arco(PI * (i + 1) / 8, k), dy = b[0] - a[0], dz = b[1] - a[1]; if (cor) F.cor(cor(i)); F.em(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(dy, dz)); F.caixa(w, e, Math.hypot(dy, dz) * 1.07, Math.min(.014, e / 3)); F.sai(); } };
const madeira = (F, S) => {
  // Tapete azul com borda de ouro
  F.em(0, 0, .12, 0, 0, 0, [1.3, 1, 1]); for (const [r, y, c] of [[1.62, .018, '22386e'], [1.42, .026, 'dba94c'], [1.3, .034, '2c4d92'], [.98, .042, 'dba94c'], [.92, .05, '22386e']]) F.cor(c).giro([[r, y - .03], [r, y]], 26); F.sai();
  // Pés, base e paredes: quatro tábuas de cada lado, abrindo um pouco para cima
  for (const x of [-.9, .9]) for (const z of [-.4, .4]) { F.cor(...OU); F.em(x, .11, z); F.bola(.13, .085, .13, 9, 5); F.sai(); }
  F.cor('3d2517'); F.em(0, .21, 0); F.caixa(2.04, .1, 1.08, .03); F.sai();
  for (let i = 0; i < 4; i++) { const y = .345 + i * .165, w = 1.96 + i * .04, d = 1.0 + i * .034; for (const s of [-1, 1]) { F.cor(TABUA[(i + (s > 0 ? 0 : 2)) % 4]); F.em(0, y, s * (d / 2 - .04)); F.caixa(w, .158, .08, .016); F.sai(); F.cor(TABUA[(i * 3 + 1) % 4]); F.em(s * (w / 2 - .04), y, 0); F.caixa(.08, .158, d - .12, .016); F.sai(); } }
  // Forro de veludo, até o fundo falso onde as armas se apoiam
  F.cor(VELUDO); F.em(0, .6, 0); F.caixa(1.9, .06, .94, .01); F.sai(); for (const s of [-1, 1]) { F.em(0, .76, s * .455); F.caixa(1.92, .36, .03, .005); F.sai(); F.em(s * .95, .76, 0); F.caixa(.03, .36, .92, .005); F.sai(); }
  // Cantoneiras, cintas e boca de ferro, com rebites de ouro
  for (const x of [-1, 1]) for (const z of [-1, 1]) { F.cor(...FERRO); F.em(x * .985, .57, z * .5, z * .06, 0, x * -.075); F.caixa(.2, .76, .2, .028); F.cor(...OU); for (const y of [-.28, 0, .28]) { rebite(F, x * -.02, y, z * .105); rebite(F, x * .105, y, z * -.02); } F.sai(); }
  for (const x of [-.46, .46]) for (const s of [-1, 1]) { F.em(x, .57, s * .527, s * .06); F.cor(...FERRO); F.caixa(.13, .74, .04, .012); F.cor(...OU); for (const y of [-.27, 0, .27]) rebite(F, 0, y, s * .024); F.sai(); }
  F.cor(...FERRO); for (const s of [-1, 1]) { F.em(0, .965, s * .525); F.caixa(2.24, .08, .14, .024); F.sai(); F.em(s * 1.055, .965, 0); F.caixa(.14, .08, .95, .024); F.sai(); }
  // Fechadura e alças
  F.em(0, .72, .572, .06); F.cor(...OU).chapa([[-.18, .18], [.18, .18], [.18, -.05], [0, -.23], [-.18, -.05]], .05, .14); F.cor('20140e'); F.em(0, .04, .024); F.bola(.036, .036, .014, 8, 5); F.sai(); F.em(0, -.045, .026); F.chapa([[-.014, .06], [.014, .06], [.032, -.055], [-.032, -.055]], .014); F.sai(); F.sai();
  for (const s of [-1, 1]) { F.cor(...FERRO); F.em(s * 1.05, .66, 0); F.caixa(.05, .13, .46, .018); F.sai(); F.cor(...OU).curva(F.arco([[s * 1.07, .67, -.17], [s * 1.15, .55, -.15], [s * 1.18, .46, 0], [s * 1.15, .55, .15], [s * 1.07, .67, .17]], 12), .026, 6); }
  // Tampa caída para trás: tábuas, cintas, forro com botões, testeiras e o fecho pendurado
  const n = 8; F.em(0, .99, -.58, -1.86);
  curvo(F, 0, 0, 2.06, .075, i => TABUA[(i * 3) % 4]); curvo(F, .062, 0, 1.94, .03, () => VELUDO); F.cor(...FERRO); for (const x of [-.46, .46]) curvo(F, -.03, x, .13, .035); for (const x of [-1.0, 1.0]) curvo(F, -.022, x, .13, .07);
  const meia = []; for (let i = 0; i <= n; i++) { const q = arco(PI * i / n, .02); meia.push([.58 - q[1], q[0]]); } for (const s of [-1, 1]) { F.cor(TABUA[1]); F.em(s * .995, 0, .58, 0, H); F.chapa(meia, .07); F.sai(); }
  F.cor(...FERRO); for (const z of [-.05, 1.21]) { F.em(0, .0, z); F.caixa(2.18, .085, .1, .022); F.sai(); } for (const s of [-1, 1]) { F.em(s * 1.04, 0, .58); F.caixa(.1, .085, 1.2, .022); F.sai(); }
  F.cor(...OU); for (const a of [.24, .42, .6, .78]) for (let i = 0; i < 6; i++) { const q = arco(PI * a, .088); rebite(F, -.75 + i * .3 + (a > .5 ? .0 : .15) - .07, q[0], q[1], .026); }
  F.em(0, -.01, 1.27, H); F.chapa([[-.09, .06], [.09, .06], [.09, -.12], [0, -.2], [-.09, -.12]], .03, .16); F.sai();
  F.sai();
  // Correntes que seguram a tampa
  F.cor(...OU); for (const s of [-1, 1]) F.curva(F.arco([[s * .985, .99, .2], [s * 1.0, 1.2, -.18], [s * 1.0, 1.58, -.74]], 8), .013, 4);
  // Âmbar no fundo, clareando a boca do baú
  for (let i = 0; i < 46; i++) { F.cor(S.um(['ffb347', 'ff962a', 'ffd27a']), .2, S.entre(.7, 1.7)); F.em(S.entre(-.86, .86), S.entre(.65, .74), S.entre(-.4, .4), S.n() * 6, S.n() * 6, 0, S.entre(.8, 1.5)); F.lofa([[-.07, .028], [0, .06], [.09, .002]], 5); F.sai(); }
  // Mochila encostada na frente, com a coberta enrolada
  F.em(1.46, .05, .6, -.06, .42, 0); F.cor('8a5630'); F.lofa([[.0, .2, .13], [.05, .235, .16], [.3, .225, .15], [.42, .17, .11], [.46, .08, .05]], 10, { e: 2.8 }); F.cor('6b3f22'); F.em(0, .3, .02); F.lofa([[-.1, .236, .155], [.02, .246, .162], [.13, .215, .14], [.18, .15, .09]], 10, { e: 2.8, t0: 0 }); F.sai(); F.cor('7a4a29'); F.em(0, .14, .155); F.caixa(.26, .17, .06, .02); F.sai();
  F.cor(...OU); for (const x of [-.12, .12]) { F.em(x, .19, .188); F.caixa(.05, .06, .02, .006); F.sai(); } F.cor('b98a4c'); for (const x of [-.12, .12]) F.curva(F.arco([[x, .2, .178], [x, .34, .186], [x, .47, .1], [x, .61, .06], [x, .645, -.02], [x, .6, -.1], [x, .46, -.12]], 12), .014, 4); F.em(0, .55, -.02, 0, 0, H); F.cor('3d7a86').lofa([[-.29, .085], [.29, .085]], 10); F.cor('2a5963'); for (const y of [-.293, .293]) F.lofa([[y - .003, .05], [y + .003, .05]], 10); F.sai(); F.sai();
};

/* ───────── Armas ───────── */
// Armas gastas, de quem passou antes. Enchem o baú enquanto a coleção é pequena; cada arma ganha no altar toma o lugar de uma delas.
const ACO = [['aab4c6', .95], ['c48d50', .9], ['727d92', .85], ['d9d3c2', .75]], COURO = ['4a3020', '2f3a52', '5c2f24', '3c4a34'], HASTE = ['6b4a30', '54331f', '7a5a3c'];
const GASTAS = {
  montante(F, i) {
    cabo(F, -.36, .04, .023, [COURO[i % 4]], ACO[(i + 1) % 4]); F.cor(...ACO[(i + 1) % 4]); F.em(0, -.4, 0); F.bola(.045, .045, .045, 7, 5); F.sai(); F.em(0, .065, 0); i % 2 ? F.dois(s => F.curva(F.arco([[0, 0, 0], [s * .13, .0, 0], [s * .21, .07, 0]], 4), .022, 5)) : F.caixa(.42, .05, .055, .014); F.sai();
    F.cor(...ACO[i % 4]).fio(i % 4 === 3 ? curvaL(.09, 1.25, .1, -.16, .03, 7, .2) : [[[.09, -.06, .06, .036], [1.16, -.052, .052, .03], [1.36, -.003, .003, .004]], [[.09, -.045, .045, .034], [.5, -.05, .05, .032], [.98, -.088, .088, .03], [1.34, -.003, .003, .004]], [[.09, -.07, .07, .04], [.8, -.074, .074, .036], [1.02, -.074, .05, .03], [1.1, -.06, .0, .02], [1.13, -.05, -.03, .01]]][i % 4]);
  },
  alabarda(F, i) {
    cabo(F, -1.0, 1.02, .023, [HASTE[i % 3]], null); F.cor(...ACO[(i + 1) % 4]); for (const y of [-.98, .98]) F.lofa([[y - .03, .033], [y + .03, .033]], 8); F.cor(...ACO[i % 4]);
    if (i % 3 === 0) F.fio([[1.0, -.03, .03, .03], [1.14, -.085, .085, .03], [1.56, -.003, .003, .004]]); // lança
    else if (i % 3 === 1) { F.fio([[1.0, -.03, .03, .03], [1.62, -.003, .003, .004]]); F.dois(s => { F.curva(F.arco([[0, 1.02, 0], [s * .13, 1.06, 0], [s * .16, 1.2, 0]], 4), .02, 5); F.em(s * .16, 1.18, 0); F.fio([[0, -.026, .026, .024], [.3, -.003, .003, .004]]); F.sai(); }); } // tridente
    else { F.fio([[1.0, -.025, .025, .03], [1.42, -.003, .003, .004]]); F.chapa([[.02, .98], [.16, .86], [.34, .8], [.4, 1.02], [.33, 1.26], [.16, 1.18], [.02, 1.12]], .034, .16); } // machado
  },
  adagas(F, i) {
    cabo(F, -.12, .03, .018, [COURO[(i + 1) % 4]], ACO[(i + 1) % 4]); F.cor(...ACO[(i + 1) % 4]); F.em(0, .045, 0); F.caixa(.13, .026, .04, .008); F.sai(); F.cor(...ACO[i % 4]); i % 2 ? F.fio(curvaL(.055, .6, .07, -.12, .016, 6, .16)) : F.fio([[.055, -.034, .034, .018], [.44, -.04, .04, .016], [.62, -.002, .002, .003]]);
  }
};
const FORMA = { campeao: 'montante', cavaleiro: 'alabarda', sombra: 'adagas' }, PRONTAS = {};
// A arma como peça parada: sem osso, e uma adaga só do par.
const peca = (classe, id) => PRONTAS[classe + id] || (PRONTAS[classe + id] = (() => {
  const g = new Forma(7), q = new Forma(1), f = FORMA[classe]; typeof id === 'number' ? GASTAS[f](g, id) : BT.ferro(g, f, id);
  for (let i = 0; i < g.a.length / 4; i++) if (g.a[i * 4] !== 14) { for (const k of ['p', 'n', 'c']) q[k].push(g[k][i * 3], g[k][i * 3 + 1], g[k][i * 3 + 2]); q.a.push(0, g.a[i * 4 + 1], g.a[i * 4 + 2], 0); } return q;
})());
// Vãos do baú: de que classe é, qual da fila dela, onde o cabo se apoia (x, y, z), quanto cai para trás e para o lado, e o tamanho.
const APOIO = { campeao: .5, cavaleiro: 1.0, sombra: .13 };
const VAOS = [
  ['cavaleiro', 0, .16, .34, -.3, -.13, -.05, .98], ['cavaleiro', 1, -.52, .34, -.28, -.12, .2, .95], ['cavaleiro', 2, .74, .34, -.26, -.12, -.27, .93], ['cavaleiro', 3, -.2, .3, -.36, -.13, .09, .9], ['cavaleiro', 4, .5, .28, -.34, -.12, -.15, .9],
  ['campeao', 0, -.17, .5, -.1, -.13, .09, 1], ['campeao', 1, .36, .5, -.08, -.12, -.17, .97], ['campeao', 2, -.54, .5, -.08, -.08, .4, .94], ['campeao', 3, .56, .5, -.04, -.08, -.46, .92], ['campeao', 4, .14, .46, .06, -.04, -.03, .9], ['campeao', 5, -.36, .48, .06, -.04, .22, .9],
  ['sombra', 0, -.36, .7, .24, -.08, .2, 1], ['sombra', 0, -.18, .7, .3, .02, -.14, 1], ['sombra', 1, .2, .7, .3, .02, .14, 1], ['sombra', 1, .4, .7, .24, -.08, -.24, 1], ['sombra', 2, -.72, .74, .18, -.02, .5, .95], ['sombra', 3, .74, .74, .2, -.02, -.52, .95], ['sombra', 4, .02, .7, .34, .06, .03, .95], ['sombra', 5, -.58, .7, .3, .0, .4, .9], ['sombra', 6, .6, .7, .3, .0, -.44, .9]
];
// O que está em cada vão: primeiro as ganhas, as mais raras na frente; depois a da classe; o resto é arma gasta.
BT.armasDoBau = pf => {
  const L = {}; for (const c of BT.ORDEM) L[c] = [5, 4].flatMap(r => BT.todos('acos', r)).filter(k => BT.ARMAS[k].classe === c && pf.armas[k] != null).map(k => BT.ARMAS[k].base).concat('classe', 0, 1, 2, 3, 4, 5);
  return VAOS.map(v => L[v[0]][v[1]]);
};

/* ───────── Na praça ───────── */
const praca = BT.Cenario.prototype.nexus;
BT.Cenario.prototype.nexus = function () { praca.call(this); const B = this.P.coisas[0], F = this.salas[0].F; F.em(B.x, B.y, B.z, 0, B.yaw); madeira(F, this.S); F.sai(); };
// As armas são uma malha à parte: quando a coleção muda, só ela é refeita.
BT.Cenario.prototype.encheBau = function (pf) {
  const B = this.P.coisas && this.P.coisas[0], L = B && BT.armasDoBau(pf), k = L && L.join(); if (!B || this.bauK === k) return; this.bauK = k;
  const F = new Forma(11); F.em(B.x, B.y, B.z, 0, B.yaw); VAOS.forEach(([c, , x, y, z, rx, rz, s], i) => { F.em(x, y, z, rx, 0, rz, s); F.em(0, APOIO[c], 0); F.gruda(peca(c, L[i])); F.sai().sai(); }); F.sai();
  if (this.bauM) { this.bauM.geometry.dispose(); this.bauM.geometry = F.geo(); } else { const m = this.bauM = new T.Mesh(F.geo(), this.salas[0].solido); m.castShadow = m.receiveShadow = true; this.g.add(m); }
};
})(typeof window !== 'undefined' ? window : globalThis);
