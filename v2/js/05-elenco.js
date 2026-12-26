// Elenco: a forma de cada personagem, montada peça por peça.
// São bonecos de conceito. No Roblox, personagens e criaturas são modelados à parte.
// Ossos: 0 quadril, 1 peito, 2 cabeça, 3/4 braço direito, 5/6 braço esquerdo, 7/8/9 perna direita, 10/11/12 perna esquerda, 13/14 armas, 15 costas.
(function (G) {
'use strict';
const BT = G.BT, PI = Math.PI, H = PI / 2, Forma = BT.Forma;
const VAZIO = '15101e', BRUMA = 'b27bff', OURO = 'd8a648', BRONZE = 'a87a3c', ACO = 'a9b6c8', ESCURO = '20222e', CORDA = 'c9b48a', MADEIRA = '6b4630', PRETO = '14151c';
const MED = o => Object.assign({ q: .115, o: .25, b: .29, a: .27, c: .43, n: .42, p: .085, w: .12, k: .47, esc: 1 }, o);
const E = BT.TIPOS = {};
const tipo = (id, o, f) => { E[id] = Object.assign({ m: MED(o.med), arma: 'nada', cap: 1 }, o, { f, faz() { const F = new Forma(id.length * 31 + id.charCodeAt(0)); f(F, this.m); return F; } }); };

/* ───────── Peças de uso geral ───────── */
const perna = (s) => s < 0 ? 7 : 10, braco = s => s < 0 ? 3 : 5;
function pernas(F, m, o) {
  F.dois(s => {
    const C = perna(s), w = o.larg || 1;
    F.osso(C).cor(...o.calca);
    if (o.largo) F.lofa([[.07, .10 * w, .11 * w], [-.04, .13 * w, .14 * w], [-m.c * .65, .14 * w, .155 * w], [-m.c * .97, .125 * w, .135 * w], [-m.c - .04, .07 * w, .078 * w]], 9);
    else F.lofa([[.07, .09 * w, .1 * w], [-.03, .112 * w, .122 * w], [-m.c * .5, .096 * w, .104 * w], [-m.c, .072 * w, .078 * w]], 9);
    F.osso(C + 1).cor(...(o.canela || o.calca)); F.lofa([[.05, .066 * w, .072 * w], [-.03, .08 * w, .086 * w], [-m.n * .36, .08 * w, .09 * w, 0, -.014], [-m.n * .8, .056 * w, .062 * w], [-m.n - .01, .054 * w, .06 * w]], 9);
    if (o.greva) {
      F.cor(...o.greva); F.manto([[.03, .086 * w, .098 * w], [-m.n * .3, .092 * w, .108 * w], [-m.n * .88, .07 * w, .086 * w]], -1.25, 1.25, 5);
      F.em(0, .015, .085 * w); F.bola(.062 * w, .07, .045, 7, 4, { liso: 0 }); F.sai();
      if (o.friso) { F.cor(...o.friso); F.manto([[-m.n * .8, .076 * w, .093 * w], [-m.n * .9, .076 * w, .093 * w]], -1.3, 1.3, 5); F.manto([[.0, .094 * w, .106 * w], [-.03, .096 * w, .109 * w]], -1.3, 1.3, 5); }
    }
    F.osso(C + 2).cor(...(o.bota || o.canela || o.calca)); F.em(0, -m.p * .5, .055 * w); F.caixa(.115 * w, m.p * .95, .29 * w, .025, .82, .8); F.sai(); F.lofa([[.05, .058 * w, .064 * w], [-.03, .062 * w, .072 * w]], 8);
    F.cor(o.sola || '191515'); F.em(0, -m.p + .012, .055 * w); F.caixa(.125 * w, .026, .305 * w, .01); F.sai();
  });
}
function bracos(F, m, o) {
  F.dois(s => {
    const B = braco(s), w = o.larg || 1;
    F.osso(B).cor(...o.manga); F.lofa([[.055, .04 * w], [.02, .082 * w], [-.07, .084 * w], [-m.b * .75, .066 * w], [-m.b - .01, .06 * w]], 8);
    F.osso(B + 1).cor(...(o.ante || o.manga)); F.lofa([[.03, .056 * w], [-.05, .068 * w], [-m.a * .7, .054 * w], [-m.a, .044 * w]], 8);
    if (o.kote) { F.cor(...o.kote); F.lofa([[-.02, .066 * w, .07 * w], [-.05, .08 * w, .084 * w], [-m.a * .86, .06 * w, .066 * w], [-m.a * .92, .052 * w, .056 * w]], 8, { e: 2.6 }); if (o.friso) { F.cor(...o.friso); F.lofa([[-.045, .084 * w, .088 * w], [-.075, .084 * w, .088 * w]], 8, { e: 2.6 }); F.lofa([[-m.a * .78, .068 * w, .073 * w], [-m.a * .88, .066 * w, .07 * w]], 8, { e: 2.6 }); } }
    if (o.boca) { F.cor(...o.manga); F.lofa([[.02, .07 * w], [-.1, .1 * w, .12 * w], [-.17, .115 * w, .15 * w]], 9, { t1: 1 }); }
    F.cor(...(o.mao || o.pele || [ESCURO])); F.em(0, -m.a - .05, 0); F.lofa([[.06, .034 * w, .036 * w], [.02, .05 * w, .046 * w], [-.035, .052 * w, .05 * w], [-.07, .034 * w, .04 * w]], 7, { e: 2.8 }); F.em(s * -.03 * w, 0, .045 * w, 0, 0, s * .3); F.lofa([[.03, .018 * w], [-.03, .02 * w], [-.05, .012 * w]], 5); F.sai().sai();
  });
}
function tronco(F, m, o) {
  const w = o.larg || 1;
  F.osso(0).cor(...(o.quadril || o.roupa)); F.lofa([[-.13, .10 * w, .1 * w], [-.05, .165 * w, .135 * w], [.05, .17 * w, .135 * w], [m.w + .02, .15 * w, .118 * w]], 10, { e: 2.4 });
  F.osso(1).cor(...o.roupa); F.lofa([[-.03, .148 * w, .115 * w], [.1, .165 * w, .125 * w], [.27, .215 * w, .15 * w, 0, .01], [m.k * .83, .2 * w, .135 * w], [m.k * .96, .1 * w, .085 * w], [m.k + .05, .062 * w, .062 * w]], 10, { e: 2.4 });
}
// Couraça em tiras laqueadas
function couraca(F, m, o) {
  const w = o.larg || 1, k = m.k;
  F.osso(1); F.lofa([[-.02, .165 * w, .135 * w], [.05, .172 * w, .142 * w], [.12, .185 * w, .152 * w, 0, .004], [.19, .204 * w, .162 * w, 0, .01], [.26, .222 * w, .17 * w, 0, .014], [k * .74, .222 * w, .166 * w, 0, .01], [k * .86, .17 * w, .13 * w]], 12, { e: 2.7, t0: 0, cores: j => j % 2 ? o.tira : o.base });
  if (o.friso) { F.cor(...o.friso); F.lofa([[k * .73, .229 * w, .173 * w, 0, .01], [k * .79, .206 * w, .155 * w, 0, .006]], 12, { e: 2.7, t0: 0, t1: 0 }); F.lofa([[-.035, .17 * w, .14 * w], [.0, .175 * w, .145 * w]], 12, { e: 2.7, t0: 0, t1: 0 }); }
}
function saiote(F, o) { // placas do quadril, com vãos para a perna passar
  F.osso(0); const r = o.r || .185, R = o.R || .3, y0 = o.y0 == null ? .1 : o.y0, y1 = o.y1 == null ? -.26 : o.y1;
  for (const [a, b] of o.vaos || [[-.72, -.06], [.06, .72], [.92, 1.72], [-1.72, -.92], [2.0, 2.95], [-2.95, -2.0]]) F.lamelar(y0, y1, r, R, a, b, o.filas || 4, 3, o.cores, { rz: .88 });
}
function ombreiras(F, o) { F.dois(s => { if (o.so && o.so !== s) return; F.osso(braco(s)); F.em(s * .015, 0, 0, 0, 0, s * .16); F.lamelar(.1, o.y1 == null ? -.2 : o.y1, o.r || .1, o.R || .165, s * H - .95, s * H + .95, o.filas || 4, 5, o.cores); F.sai(); if (o.topo) { F.cor(...o.topo); F.em(s * .02, .085, 0, 0, 0, s * -.32); F.bola(.105 * (o.k || 1), .05, .115 * (o.k || 1), 8, 4, { liso: 0 }); F.sai(); } }); }
// Rosto vazio: só bruma e dois olhos.
function vazio(F, o) {
  o = o || {}; F.osso(2).cor(VAZIO); F.em(0, .15, 0); F.bola(.115, .145, .12, 9, 6); F.sai();
  F.cor(o.olho || BRUMA, 0, o.br || 3.2); F.dois(s => { F.em(s * .046, .158, .108, 0, s * .32, s * .22); F.caixa(.046, .017, .02, .004); F.sai(); });
  F.cor(o.olho || BRUMA, 0, .9); F.osso(1); F.em(0, .44, 0); F.lofa([[0, .085, .08], [.05, .06, .058], [.09, .02, .02]], 8); F.sai();
}
function rosto(F, o) {
  F.osso(2).cor(o.pele); F.em(0, .165, .005); F.lofa([[-.15, .05, .055, 0, .02], [-.115, .085, .09, 0, .018], [-.05, .112, .118, 0, .006], [.04, .12, .125], [.12, .1, .108, 0, -.004], [.16, .05, .06, 0, -.01]], 10, { e: 2.3, liso: 1 });
  F.cor(o.nariz || o.pele); F.em(0, -.022, .122, -.25); F.lofa([[-.028, .02, .022], [.03, .009, .01]], 5); F.sai();
  F.dois(s => { F.cor('f2ede4'); F.em(s * .045, .012, .113, 0, s * .3); F.caixa(.042, .024, .012, .004); F.sai(); F.cor(o.olho || '2a1c16', 0, o.brOlho || 0); F.em(s * .043, .012, .12, 0, s * .3); F.caixa(.018, .024, .01, .003); F.sai(); F.cor(o.sobr || o.cabelo || '2a1c16'); F.em(s * .046, .043, .118, 0, s * .3, s * (o.bravo == null ? .22 : o.bravo)); F.caixa(.055, .014, .016, .004); F.sai(); F.cor(o.pele); F.em(s * .122, -.01, -.005); F.lofa([[-.03, .012, .02], [.0, .018, .03], [.035, .012, .02]], 5); F.sai(); });
  F.cor(o.boca || '7a4636'); F.em(0, -.082, .108); F.caixa(.045, .01, .012, .003); F.sai(); F.sai();
}
const tufo = (F, a, b, r, dob) => { const m = [(a[0] + b[0]) / 2 + (dob ? dob[0] : 0), (a[1] + b[1]) / 2 + (dob ? dob[1] : 0), (a[2] + b[2]) / 2 + (dob ? dob[2] : 0)]; F.curva([a, m, b], u => r * (1 - u * .97), 5); };
const olhoVazio = (F, y, z, c, b) => { F.cor(c || BRUMA, 0, b || 3); F.dois(s => { F.em(s * .045, y, z, 0, s * .3, s * .2); F.caixa(.045, .016, .02, .004); F.sai(); }); };
function jingasa(F, c, c2, y, k) { k = k || 1; F.osso(2); F.em(0, y || .215, -.01, -.06); F.cor(PRETO).lofa([[-.006, .33 * k], [.004, .37 * k]], 14, { t1: 0 }); F.cor(...c).giro([[.375 * k, .004], [.365 * k, .022], [.2 * k, .115], [.06 * k, .185], [.001, .195]], 14, { t0: 0 }); F.cor(...c2); F.giro([[.38 * k, .0], [.38 * k, .02], [.355 * k, .034]], 14, { t0: 0, t1: 0 }); F.em(0, .068, .29 * k, .5); F.giro([[.055, -.004], [.055, .012], [.001, .014]], 12); F.sai().sai(); }
function kabuto(F, o) {
  F.osso(2); const k = o.k || 1; F.em(0, .19, -.005, -.04, 0, 0, k);
  F.cor(...o.base).giro([[.148, -.02], [.152, .03], [.135, .1], [.085, .152], [.03, .172], [.001, .174]], 12, { t0: 0 });
  F.cor(...o.friso); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .26; F.em(0, 0, 0, 0, a); F.curva([[0, .0, .154], [0, .07, .146], [0, .13, .108], [0, .17, .05]], .0075, 4); F.sai(); }
  F.em(0, .175, 0); F.giro([[.035, -.006], [.03, .012], [.014, .03], [.001, .032]], 8); F.sai();
  F.cor(...o.base).manto([[.03, .15, .152], [-.012, .175, .225]], -1.15, 1.15, 7); F.cor(...o.friso).manto([[-.004, .177, .228], [-.022, .18, .232]], -1.15, 1.15, 7);
  F.lamelar(-.0, -.16, .155, .26, 1.0, PI * 2 - 1.0, 4, 10, o.gola);
  F.sai();
}
const chifre = (F, s, a, b, c, r) => F.curva(F.arco([[s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], [s * c[0], c[1], c[2]]], 5), u => r * (1 - u * .95), 6);

/* ───────── Armas: +Y ao longo da lâmina, +X é o fio, origem na mão ───────── */
const cabo = (F, y0, y1, r, c, c2) => { F.cor(...c).lofa([[y0, r], [y1, r]], 6); if (c2) { F.cor(...c2); const n = Math.max(2, Math.round((y1 - y0) / .06)); for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + .5) / n; F.lofa([[y - .008, r * 1.18], [y + .008, r * 1.18]], 6); } } };
const curvaL = (y0, y1, larg, curva, esp, n, pt) => { const s = []; for (let i = 0; i <= n; i++) { const u = i / n, x = -curva * u * u, w = larg * (1 - .12 * u); s.push(i === n ? [y1, x - .004, x + .004, .003] : [y0 + (y1 - y0 - pt) * i / (n - 1), x - w / 2, x + w / 2, esp]); } return s; };
const ARMAS = {
  yari(F, b) { F.osso(b); cabo(F, -.85, 1.2, .021, ['7a3024']); F.cor(BRONZE, .8).lofa([[1.12, .03], [1.24, .024]], 8).lofa([[-.88, .028], [-.8, .026]], 8); F.cor(ACO, 1).fio([[1.22, -.022, .022, .022], [1.34, -.045, .045, .026], [1.62, -.003, .003, .004]]); F.cor('d9d2c4'); F.lofa([[1.13, .03], [1.05, .055], [.98, .03]], 7); },
  katana(F, b, o) { o = o || {}; F.osso(b); const L = o.L || .92; cabo(F, -.24, .06, .02, [o.cabo || '27304a'], [o.tran || 'cfc7b4']); F.cor(OURO, .9).lofa([[.055, .055, .042], [.07, .055, .042]], 10); F.cor(...(o.aco || [ACO, 1])).fio(curvaL(.07, L, .05, .07, .014, 7, .09)); },
  yumi(F, b) { F.osso(b); F.cor('5a2f24').curva(F.arco([[0, -.62, -.13], [0, -.5, -.03], [0, -.2, .06], [0, 0, .045], [0, .35, .075], [0, .8, -.01], [0, 1.02, -.15]], 4), u => .012 + .014 * Math.sin(u * PI), 5); F.cor('cfc7b4'); for (const y of [-.4, .2, .6]) F.lofa([[y - .02, .03, .034, 0, .05], [y + .02, .03, .034, 0, .06]], 6); F.lofa([[-.07, .024, .024, 0, .045], [.07, .024, .024, 0, .05]], 6); },
  escudo(F, b) { F.osso(b); F.em(0, .02, .06); for (let i = -1; i < 2; i++) { F.cor(i ? '4a3a3c' : '564345'); F.em(i * .255, 0, -Math.abs(i) * .03, 0, i * .2); F.caixa(.262, 1.24, .05, .012); F.sai(); } F.cor(BRONZE, .8); for (const y of [-.5, .5]) for (let i = -1; i < 2; i++) { F.em(i * .255, y, .012 - Math.abs(i) * .03, 0, i * .2); F.caixa(.268, .07, .062, .01); F.sai(); } F.cor('b03527', 0, 0, .8); F.em(0, .04, .032, H); F.giro([[.19, 0], [.19, .012], [.001, .013]], 14); F.sai(); F.cor(VAZIO); F.em(.06, .08, .044, H); F.giro([[.15, 0], [.15, .006], [.001, .007]], 14); F.sai().sai(); },
  clava(F, b, o) { o = o || {}; F.osso(b); const k = o.k || 1; cabo(F, -.34, .12, .035, ['3a2622'], ['8c7a5e']); F.cor(BRONZE, .8).giro([[.055, -.36], [.06, -.33], [.04, -.31]], 8); F.cor(o.cor || '3d3f4a', .55).lofa([[.1, .05], [.2, .085], [.75, .125 * k], [1.08, .14 * k], [1.16, .1 * k]], 8); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = (i + (j % 2) * .5) / 6 * PI * 2, y = .34 + j * .22, r = .082 + j * .018; F.cor(...(o.dente || [ACO, 1])); F.em(Math.sin(a) * r * k, y, Math.cos(a) * r * k, H, a, 0); F.lofa([[0, .032], [o.vidro ? .13 : .065, .003]], 5); F.sai(); } },
  kama(F, b) { F.osso(b); cabo(F, -.16, .42, .018, [MADEIRA]); F.cor(ACO, .9).chapa([[0, .4], [.1, .43], [.22, .38], [.3, .26], [.2, .33], [.09, .35], [0, .34]], .016); }
};

/* ───────── Tropa ───────── */
const LACA = (c, d) => ({ base: [c, .35, 0, .55], tira: [d, 0, 0, .7] });
function casca(F, m, o) {
  const c = LACA(o.laca, o.fio); tronco(F, m, { roupa: [o.pano], quadril: [o.pano] });
  pernas(F, m, { calca: [o.pano], largo: 1, canela: ['2a2436'], greva: [o.laca, .4, 0, .5], friso: [BRONZE, .7], bota: ['2b2428'] });
  bracos(F, m, { manga: [o.pano2 || o.pano], ante: ['2a2436'], kote: [o.laca, .4, 0, .5], friso: [BRONZE, .7], mao: ['241d2c'] });
  couraca(F, m, { base: c.base, tira: c.tira, friso: [BRONZE, .8] });
  F.osso(0).cor(o.faixa || 'c9b9a0').lofa([[.075, .176, .143], [.135, .172, .14]], 12, { e: 2.6, t0: 0, t1: 0 }); F.em(.05, .09, .15, .1, 0, .2); F.caixa(.05, .09, .03, .01); F.sai();
  saiote(F, { cores: [c.base, c.tira], filas: 4 });
}
tipo('lanca', { arma: 'lanca', cap: 90 }, (F, m) => {
  casca(F, m, { laca: '2b3150', fio: 'a33a2a', pano: '3b3450' }); ombreiras(F, { cores: [['2b3150', .35, 0, .55], ['a33a2a', 0, 0, .7]], filas: 3, y1: -.16 });
  vazio(F); jingasa(F, ['262b40', .4, 0, .5], [BRONZE, .8]); ARMAS.yari(F, 13);
});
tipo('espada', { arma: 'katana', cap: 90 }, (F, m) => {
  casca(F, m, { laca: '3a2030', fio: 'd06a35', pano: '2f3350', faixa: 'd9cdb4' }); ombreiras(F, { cores: [['3a2030', .35, 0, .5], ['d06a35', 0, 0, .7]], filas: 4 });
  vazio(F); kabuto(F, { base: ['34202c', .45, 0, .45], friso: [OURO, .9], gola: [['3a2030', .35, 0, .5], ['d06a35', 0, 0, .7]] });
  F.osso(2).cor(OURO, .95); F.dois(s => chifre(F, s, [.02, .27, .15], [.12, .33, .17], [.17, .47, .13], .02));
  ARMAS.katana(F, 13); F.osso(0).cor('241c22', .3); F.em(.17, .02, .06, 1.3, 0, .12); F.curva([[0, .1, 0], [0, -.3, -.02], [0, -.72, .05]], .024, 6); F.sai();
  // Bandeira nas costas: o bando inteiro vira um campo de estandartes.
  F.osso(15).cor('2a2024'); F.em(0, -.1, -.03); F.curva([[0, -.1, 0], [0, 1.2, -.05]], .013, 5); F.curva([[0, 1.18, -.05], [.27, 1.19, -.05]], .009, 5); F.cor('8f2f2a', 0, 0, 1).chapa([[.01, 1.17], [.26, 1.17], [.25, .82], [.26, .5], [.14, .56], [.01, .46]], .008); F.cor('eadfc8'); F.em(.135, .9, -.05); for (const z of [.007, -.007]) F.chapa([[0, .085], [.05, .02], [.03, -.07], [-.03, -.07], [-.05, .02]], .004 + Math.abs(z)); F.sai().sai();
});
tipo('arco', { arma: 'arco', cap: 40 }, (F, m) => {
  casca(F, m, { laca: '2a4048', fio: 'b99a4a', pano: '3a4450', faixa: '8d6d46' }); ombreiras(F, { so: 1, cores: [['2a4048', .35, 0, .5], ['b99a4a', 0, 0, .6]], filas: 3, y1: -.17 });
  vazio(F, { olho: 'ffd27a' }); F.osso(2).cor('4b5562', 0, 0, .5).manto([[.33, .03, .03, 0, -.03], [.31, .1, .1, 0, -.01], [.22, .148, .15], [.1, .15, .155], [.0, .19, .18, 0, -.02], [-.06, .24, .2, 0, -.02]], .75, PI * 2 - .75, 10, { liso: 1 });
  F.cor('b03527'); F.em(0, .225, 0); F.lofa([[-.018, .152, .154], [.018, .15, .152]], 12, { t0: 0, t1: 0 }); F.sai(); tufo(F, [.03, .22, -.15], [.12, .06, -.42], .022, [0, .05, -.04]); tufo(F, [-.02, .22, -.15], [-.06, .0, -.38], .022, [0, .05, -.04]);
  ARMAS.yumi(F, 14); F.osso(1).cor('5b3b2a'); F.em(-.08, .2, -.2, .1, 0, -.5); F.lofa([[-.28, .055], [.18, .07]], 8); F.cor('e8e2d2'); for (let i = 0; i < 5; i++) { F.em((i - 2) * .022, .3, (i % 2) * .02 - .01); F.caixa(.012, .22, .012, .002); F.em(0, .08, 0); F.caixa(.04, .09, .006, .002); F.sai().sai(); } F.sai();
});
tipo('muro', { arma: 'escudo', cap: 30, med: { o: .27 } }, (F, m) => {
  casca(F, m, { laca: '3b3f4c', fio: '6d4b7c', pano: '2d2b3a', faixa: '94805c' }); ombreiras(F, { cores: [['3b3f4c', .5, 0, .4], ['6d4b7c', 0, 0, .6]], filas: 4, R: .19, topo: ['3b3f4c', .6] });
  vazio(F); kabuto(F, { k: 1.06, base: ['3b3f4c', .6, 0, .3], friso: ['8d93a3', .9], gola: [['3b3f4c', .5, 0, .4], ['6d4b7c', 0, 0, .6]] }); F.osso(2).cor('565b6b', .8); F.em(0, .1, .1); F.manto([[.04, .12, .06], [-.09, .1, .06]], -1.3, 1.3, 6); F.sai();
  ARMAS.escudo(F, 14); ARMAS.katana(F, 13, { L: .72 });
});
tipo('gob', { arma: 'kama', cap: 60, med: { esc: .72, o: .22, k: .4, c: .34, n: .34, b: .3, a: .29, q: .1 } }, (F, m) => {
  const pele = '7d8579', pano = '5b4a52'; tronco(F, m, { roupa: [pele], quadril: [pano] }); pernas(F, m, { calca: [pano], canela: [pele], bota: ['5a4535'] }); bracos(F, m, { manga: [pele], pele: [pele], larg: .9 });
  F.osso(2).cor(pele); F.em(0, .19, 0); F.lofa([[-.17, .06, .07, 0, .05], [-.12, .12, .12, 0, .03], [-.02, .185, .165], [.08, .18, .16], [.16, .1, .1], [.19, .02, .02]], 10, { liso: 1 });
  F.dois(s => { F.em(s * .17, .0, -.01, 0, s * -.5, s * -.25); F.chapa([[0, -.05], [s * .3, .06], [s * .34, .1], [s * .14, .09], [0, .06]], .03, .2); F.sai(); });
  F.cor('8a9184'); F.em(0, -.03, .16, .3); F.lofa([[-.05, .04, .04], [.02, .026, .05], [.05, .01, .02]], 6); F.sai(); F.cor('e8dcc2'); F.dois(s => { F.em(s * .05, -.1, .14); F.lofa([[-.01, .012], [.04, .002]], 5); F.sai(); });
  F.cor(BRUMA, 0, 3.4); F.dois(s => { F.em(s * .075, .02, .148, 0, s * .4, s * .25); F.bola(.03, .02, .016, 6, 4); F.sai(); }); F.sai();
  F.cor('9c3b2a', 0, 0, .8); F.em(0, .265, 0, .08); F.lofa([[-.03, .178, .16], [.02, .172, .154]], 12, { t0: 0, t1: 0 }); F.sai(); tufo(F, [.05, .26, -.16], [.2, .2, -.4], .025); tufo(F, [.02, .26, -.16], [.02, .12, -.42], .025);
  F.osso(1).cor('b59a62'); F.manto([[.42, .12, .1], [.3, .26, .2], [.08, .33, .27]], .5, PI * 2 - .5, 12, { barra: u => Math.sin(u * 60) * .05 }); F.osso(0).cor('b59a62').manto([[.12, .17, .14], [-.12, .25, .22]], 0, PI * 2, 12, { barra: u => Math.sin(u * 44) * .05 });
  ARMAS.kama(F, 13);
});
function oni(F, m, o) {
  const w = 1.5; tronco(F, m, { roupa: [o.pele], quadril: [o.pano], larg: w }); F.osso(1).cor(o.pele); F.dois(s => { F.em(s * .125, .335, .165, -.35, s * .25, s * .12); F.caixa(.24, .15, .09, .035, .8, .7); F.sai(); }); F.dois(s => { for (let i = 0; i < 3; i++) { F.em(s * .062, .2 - i * .085, .19 - i * .012, .05); F.caixa(.115, .075, .05, .02); F.sai(); } });
  pernas(F, m, { calca: [o.pele], larg: 1.35, canela: [o.pele], greva: ['4b3a36', .2], bota: [o.pele] }); bracos(F, m, { manga: [o.pele], larg: 1.55, ante: [o.pele], kote: ['4a3b40', .3], friso: [BRONZE, .8], pele: [o.pele] });
  F.osso(0).cor(o.pelo).manto([[.14, .25, .21], [.0, .3, .26], [-.3, .33, .3]], 0, PI * 2, 14, { barra: u => Math.sin(u * 50) * .06 }); F.cor(CORDA).lofa([[.08, .27, .225], [.15, .262, .22]], 12, { t0: 0, t1: 0 }); F.em(0, .04, .25); F.lofa([[.07, .06], [-.1, .05], [-.2, .02]], 7); F.sai();
  F.osso(2).cor(o.pele); F.em(0, .15, .03); F.lofa([[-.17, .09, .1, 0, .03], [-.1, .15, .14, 0, .02], [.0, .16, .15], [.09, .14, .14], [.15, .06, .06]], 10, { liso: 1 }); F.cor(o.pele2); F.em(0, -.07, .13); F.bola(.1, .06, .07, 8, 4); F.sai(); F.em(0, -.0, .15, -.2); F.lofa([[-.03, .04, .03], [.04, .02, .02]], 6); F.sai();
  F.cor(o.olho, 0, 3.4); F.dois(s => { F.em(s * .06, .035, .142, 0, s * .35, s * .3); F.caixa(.055, .022, .02, .004); F.sai(); }); F.cor(o.pele2); F.dois(s => { F.em(s * .06, .07, .15, 0, s * .3, s * .4); F.caixa(.09, .03, .035, .008); F.sai(); });
  F.cor(...o.presa); F.dois(s => { F.curva(F.arco([[s * .055, -.09, .17], [s * .075, -.03, .2], [s * .07, .05, .19]], 4), u => .022 * (1 - u * .9), 6); }); F.cor(...o.chifre); F.dois(s => { if (o.quebrado && s > 0) F.curva([[s * .08, .13, .05], [s * .12, .2, .06]], [.036, .03], 6); else chifre(F, s, [.08, .12, .05], [.17, .24, .05], [.13, .4, .1], .038); });
  F.sai(); F.cor(o.crina); for (let i = 0; i < 13; i++) { const a = 1.0 + (i / 12) * (PI * 2 - 2.0), r = .15; tufo(F, [Math.sin(a) * r, .24, Math.cos(a) * r * .9], [Math.sin(a) * .34, -.02 + (i % 3) * .05, Math.cos(a) * .36], .07, [0, .08, 0]); } for (let i = 0; i < 4; i++) tufo(F, [0, .3 - i * .03, .06 - i * .06], [(i % 2 - .5) * .1, .43 - i * .06, -.12 - i * .08], .055);
}
tipo('oni', { arma: 'clava', cap: 14, med: { esc: 1.36, o: .36, b: .33, a: .33, c: .38, n: .37, q: .15, k: .5, p: .09 } }, (F, m) => { oni(F, m, { pele: '8f4a44', pele2: '7a3b38', pano: '3a3040', pelo: '8a6a44', olho: 'ffc46b', presa: ['efe3c8'], chifre: ['d9c79a'], crina: '2a2028' }); ombreiras(F, { so: 1, cores: [['3b3f4c', .5], ['a33a2a']], filas: 4, r: .17, R: .27, y1: -.24, topo: ['3b3f4c', .6], k: 1.6 }); ARMAS.clava(F, 13); });
function pena(F, m, o) {
  const c = { base: ['e6e9ee', .3], tira: [o.cor] }; tronco(F, m, { roupa: ['33505c'], quadril: ['33505c'] }); pernas(F, m, { calca: ['33505c'], largo: 1, canela: ['e6e9ee'], greva: ['dfe5ec', .4], friso: [OURO, .8], bota: ['3b3436'] }); bracos(F, m, { manga: ['33505c'], ante: ['e6e9ee'], kote: ['dfe5ec', .4], friso: [OURO, .8], pele: [o.pele] });
  couraca(F, m, { base: c.base, tira: c.tira, friso: [OURO, .9] }); saiote(F, { cores: [c.base, c.tira] }); ombreiras(F, { cores: [c.base, c.tira], filas: 3, y1: -.17 }); F.osso(0).cor(o.cor).lofa([[.07, .178, .145], [.135, .172, .14]], 12, { e: 2.6, t0: 0, t1: 0 });
  rosto(F, { pele: o.pele, cabelo: o.cabelo, bravo: .1 });
}
const plumas = (F, n, c, L) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.5; F.cor(i % 2 ? c : 'ffffff'); F.em(Math.sin(u) * .09, .3, -.07, -.5, 0, -u); F.chapa([[0, 0], [.035, L * .4], [.03, L * .8], [0, L], [-.03, L * .8], [-.035, L * .4]], .014, .2); F.sai(); } };
tipo('guarda', { arma: 'lanca', cap: 12 }, (F, m) => { pena(F, m, { cor: '3fa79a', pele: 'c78f68', cabelo: '221a1c' }); F.osso(2).cor('e6e9ee', .35).giro([[.15, .19], [.155, .23], [.12, .3], [.05, .34], [.001, .345]], 12, { t0: 0 }); F.cor(OURO, .9).giro([[.158, .185], [.158, .21]], 12, { t0: 0, t1: 0 }); plumas(F, 5, 'cfe8e4', .34); ARMAS.yari(F, 13); });
tipo('suzume', { arma: 'lanca', cap: 1 }, (F, m) => {
  pena(F, m, { cor: 'd2452c', pele: 'd8a27c', cabelo: '1d1a22' }); F.osso(2).cor('231f2b'); F.em(0, .2, -.015); F.bola(.135, .13, .14, 10, 6); F.sai(); F.dois(s => tufo(F, [s * .08, .26, .1], [s * .13, .06, .11], .035)); tufo(F, [0, .3, .1], [.03, .2, .135], .04); F.cor('231f2b'); F.curva(F.arco([[0, .3, -.12], [0, .34, -.24], [.03, .1, -.33], [.02, -.18, -.3]], 5), u => .06 * (1 - u * .85), 7); F.cor(OURO, .9); F.em(0, .31, -.17, .6); F.giro([[.05, -.02], [.05, .02]], 8); F.sai(); plumas(F, 3, 'ffd9cf', .26); ARMAS.yari(F, 13);
  F.osso(13).cor('dfe9f2', 1).fio([[1.2, -.03, .03, .02], [1.35, -.05, .09, .024], [1.6, -.03, .1, .02], [1.8, .0, .006, .004]]);
});

/* ───────── Heróis ───────── */
/* ───────── A arma de sempre de cada classe ─────────
   Fica fora do corpo para aparecer também sozinha: no baú da praça e nos retratos. */
BT.DACLASSE = {
  montante(F) {
    const O = [OURO, .95]; F.osso(13); cabo(F, -.4, .06, .024, ['3b1d18'], ['b8893f']); F.cor(...O).giro([[.02, -.47], [.042, -.44], [.036, -.4]], 8); F.em(0, .09, 0); F.cor(...O); F.dois(s => F.curva(F.arco([[s * .02, 0, 0], [s * .15, .01, 0], [s * .25, .07, 0]], 4), u => .034 * (1 - u * .5), 6)); F.cor('ff8a3a', 0, 3); F.bola(.042, .042, .042, 7, 5); F.sai();
    F.cor('b9c3d1', 1).fio([[.12, -.07, .07, .045], [.3, -.085, .085, .042], [1.2, -.075, .078, .034], [1.38, -.055, .06, .028], [1.6, -.004, .004, .004]]); F.cor('ff7a2e', 0, 3.2); F.em(0, 0, 0); F.fio([[.16, -.02, .02, .052], [1.05, -.014, .014, .044], [1.22, -.002, .002, .03]]); F.sai();
  },
  alabarda(F) {
    const O = ['e4c877', .95]; F.osso(13); cabo(F, -1.0, 1.1, .023, ['2a3350'], null); F.cor(...O); for (const y of [-.98, -.3, .3, 1.02]) F.lofa([[y - .025, .032], [y + .025, .032]], 8); F.cor('d5e4f6', 1).fio([[1.08, -.03, .03, .03], [1.3, -.045, .045, .03], [1.78, -.003, .003, .004]]); F.cor('b8d8f5', .9).chapa([[.03, 1.0], [.13, .93], [.33, .82], [.4, 1.06], [.38, 1.3], [.27, 1.42], [.14, 1.24], [.03, 1.2]], .034, .16); F.cor('62d8ff', 0, 3); F.chapa([[.3, .87], [.385, .84], [.432, 1.06], [.41, 1.3], [.29, 1.44], [.365, 1.24], [.37, 1.05]], .02); F.cor('b8d8f5', .9).chapa([[-.03, 1.03], [-.24, 1.1], [-.31, 1.02], [-.25, 1.2], [-.03, 1.17]], .028, .15); F.cor('62d8ff', 0, 3.6); F.em(0, 1.12, 0); F.bola(.04, .05, .04, 6, 4); F.sai();
  },
  adagas(F) {
    for (const b of [13, 14]) { F.osso(b); cabo(F, -.12, .04, .018, ['1a1524'], ['8a63d8']); F.cor('8d7fb0', .9).lofa([[.03, .045, .03], [.05, .045, .03]], 8); F.cor('cfc6e6', 1).fio(curvaL(.05, .74, .075, -.1, .016, 7, .16)); F.cor('b07bff', 0, 3).fio([[.1, .03, .044, .008], [.3, .046, .058, .008], [.5, .074, .084, .008], [.62, .09, .096, .006]]); }
  }
};
tipo('campeao', { cap: 8, arma: 'montante', med: { o: .27 }, pano: { cor: 'b8301c', cor2: '5c1410', tipo: 'meia' } }, (F, m) => {
  const A = ['4d5364', .75], A2 = ['383d4b', .7], O = [OURO, .95], R = ['a62c1b'], pele = F.tez || 'cf9468', K = F.cabelo || ['8f3218', 'b8461e'];
  tronco(F, m, { roupa: R, quadril: ['2b2730'] }); pernas(F, m, { calca: ['2b2730'], canela: ['2b2730'], greva: A, friso: O, bota: A2, larg: 1.06 }); bracos(F, m, { manga: R, ante: ['2b2730'], kote: A, friso: O, mao: ['2a2226'], larg: 1.1 });
  F.osso(1).cor(...A).lofa([[.03, .168, .14], [.12, .186, .158, 0, .005], [.24, .226, .185, 0, .012], [.33, .228, .178, 0, .01], [m.k * .84, .17, .13]], 12, { e: 2.6, t0: 0 }); F.dois(s => { F.cor(...A); F.em(s * .095, .27, .125, .12, s * .35); F.bola(.105, .09, .07, 8, 5, { liso: 0 }); F.sai(); });
  F.cor(...O).lofa([[.015, .174, .146], [.045, .178, .15]], 12, { e: 2.6, t0: 0, t1: 0 }).lofa([[.36, .212, .162, 0, .006], [.395, .186, .142]], 12, { e: 2.6, t0: 0, t1: 0 }); F.cor('ff8a3a', 0, 2.6); F.em(0, .25, .205, .1); F.chapa([[0, .05], [.035, .0], [0, -.06], [-.035, 0]], .02, .3); F.sai();
  F.cor(...R); F.manto([[.5, .09, .09], [.44, .15, .14], [.4, .17, .15]], 0, PI * 2, 12); // gola
  F.osso(0).cor('5a3a28').lofa([[.06, .178, .146], [.125, .172, .142]], 12, { e: 2.6, t0: 0, t1: 0 }); F.cor(...O); F.em(0, .092, .15); F.caixa(.08, .07, .03, .012); F.sai();
  for (const [a, b] of [[.35, 1.2], [-1.2, -.35], [1.35, 2.1], [-2.1, -1.35]]) F.lamelar(.07, -.2, .185, .26, a, b, 3, 3, [A, A2], { rz: .9 }); F.cor(...R).manto([[.06, .17, .15], [-.2, .19, .19], [-.42, .2, .21]], -.36, .36, 3, { barra: u => -Math.abs(u - .5) * .12 }); F.cor(...R).manto([[.06, .17, .15], [-.2, .2, .2], [-.46, .22, .25]], PI - .5, PI + .5, 4, { barra: u => Math.sin(u * 9) * .03 });
  // Ombreira grande do lado esquerdo
  F.osso(5); F.em(.03, .03, 0, 0, 0, -.12); for (let i = 0; i < 4; i++) { F.cor(...(i % 2 ? A2 : A)); F.em(.012 * i, .07 - i * .062, 0, 0, 0, -.1 * i); F.lofa([[-.05, .125 - i * .006, .15 - i * .008], [.0, .128 - i * .006, .15 - i * .008], [.05, .1, .12], [.075, .04, .05]], 9, { e: 2.4 }); F.cor(...O); F.lofa([[-.056, .13 - i * .006, .155 - i * .008], [-.036, .132 - i * .006, .156 - i * .008]], 9, { e: 2.4, t0: 0, t1: 0 }); F.sai(); } F.cor(...O); chifre(F, 1, [.05, .12, .0], [.13, .2, .0], [.12, .33, -.04], .03); F.sai();
  F.osso(3); F.em(-.02, .03, 0, 0, 0, .15); F.cor(...A).lofa([[-.05, .1, .115], [.02, .1, .112], [.065, .05, .06]], 8, { e: 2.4 }); F.sai();
  rosto(F, { pele, cabelo: F.cabelo ? K[0] : '7a2a16', olho: F.olho || 'c05a1c', brOlho: F.olho ? 2.4 : 0, bravo: .28 }); F.osso(2).cor(K[0]); F.em(0, .195, -.02); F.bola(.128, .125, .13, 9, 5, { liso: 0 }); F.sai();
  const C = [[-.09, .27, .09, -.17, .33, .19], [-.03, .31, .1, -.06, .42, .2], [.04, .31, .1, .1, .41, .19], [.1, .26, .08, .2, .3, .14], [-.12, .23, .0, -.27, .3, .0], [.12, .23, 0, .27, .29, -.02], [-.07, .32, -.02, -.15, .48, -.08], [.02, .33, 0, .04, .52, -.08], [.09, .31, -.03, .2, .44, -.12], [-.1, .24, -.09, -.26, .27, -.2], [.1, .24, -.09, .26, .25, -.2], [0, .27, -.11, -.03, .34, -.31], [-.06, .18, -.12, -.12, .08, -.27], [.06, .18, -.12, .12, .07, -.27], [0, .15, -.12, .0, .02, -.24]]; for (const [a, b, c, d, e, f] of C) { F.cor(F.S.n() < .3 ? K[1] : K[0]); const k = F.poda || 1; tufo(F, [a, b, c], [a + (d - a) * k, b + (e - b) * k, c + (f - c) * k], .055, [0, .02, 0]); }
  F.cor('d8b48a'); F.em(0, .215, 0, -.05); F.lofa([[-.016, .13, .133], [.016, .13, .133]], 12, { t0: 0, t1: 0 }); F.sai();
  F.arma ? BT.ferro(F, 'montante', F.arma) : BT.DACLASSE.montante(F);
});
tipo('cavaleiro', { cap: 8, arma: 'alabarda', med: { o: .265 }, pano: { cor: '2c5aa8', cor2: 'dfe9f8', tipo: 'capa' } }, (F, m) => {
  const A = ['b7c4d8', .85], A2 = ['7f90ad', .8], O = ['e4c877', .95], Z = ['23407a'];
  tronco(F, m, { roupa: Z, quadril: Z }); pernas(F, m, { calca: ['28324d'], canela: A2, greva: A, friso: O, bota: A, larg: 1.05 }); bracos(F, m, { manga: ['28324d'], ante: A2, kote: A, friso: O, mao: A2, larg: 1.08 });
  F.osso(1).cor(...A).lofa([[.03, .165, .138], [.12, .182, .155, 0, .006], [.24, .222, .19, 0, .02], [.33, .222, .176, 0, .01], [m.k * .86, .15, .12]], 12, { e: 2.3, t0: 0 }); F.cor(...O); F.em(0, .22, .2, -.1); F.chapa([[0, .13], [.02, .02], [.075, 0], [.02, -.02], [0, -.13], [-.02, -.02], [-.075, 0], [-.02, .02]], .018, .2); F.sai(); F.lofa([[.36, .2, .155], [.39, .178, .138]], 12, { e: 2.3, t0: 0, t1: 0 }); F.cor(...A2).lofa([[.40, .13, .12], [.5, .1, .1]], 10, { t1: 0 });
  F.osso(0).cor(...O).lofa([[.06, .176, .144], [.115, .17, .14]], 12, { e: 2.6, t0: 0, t1: 0 }); for (const [a, b] of [[.4, 1.25], [-1.25, -.4], [1.4, 2.2], [-2.2, -1.4]]) F.lamelar(.07, -.2, .182, .27, a, b, 3, 3, [A, A2], { rz: .9 }); F.cor('e8eef8').manto([[.06, .168, .148], [-.25, .2, .21], [-.58, .2, .24]], -.34, .34, 3, { barra: u => -.05 + Math.abs(u - .5) * .16 }); F.cor(...Z).manto([[.06, .17, .15], [-.25, .23, .22], [-.6, .26, .29]], PI - .8, PI + .8, 5);
  F.dois(s => { F.osso(braco(s)); F.em(s * .025, .03, 0, 0, 0, s * -.15); for (let i = 0; i < 3; i++) { F.cor(...(i % 2 ? A2 : A)); F.em(s * .014 * i, .055 - i * .07, 0, 0, 0, s * -.12 * i); F.lofa([[-.055, .118, .135], [.0, .118, .132], [.055, .085, .1], [.08, .02, .03]], 10, { liso: 0 }); F.cor(...O).lofa([[-.062, .122, .139], [-.044, .123, .14]], 10, { t0: 0, t1: 0 }); F.sai(); } F.sai(); });
  F.osso(2).cor(...A); F.em(0, .16, .0); F.lofa([[-.17, .085, .1, 0, .015], [-.1, .115, .135, 0, .02], [.0, .125, .145, 0, .012], [.08, .12, .135], [.14, .085, .1], [.175, .03, .04]], 10, { e: 2.1 }); F.cor('0e1524'); F.em(0, .012, .11); F.caixa(.2, .03, .1, .01); F.sai(); F.cor(F.olho || '8feaff', 0, 4.5); F.em(0, .012, .148); F.caixa(.15, .013, .03, .003); F.sai(); F.cor(...O); F.em(0, -.02, .15); F.caixa(.018, .16, .03, .006); F.sai(); F.em(0, .03, 0); F.lofa([[.005, .128, .149, 0, .012], [.022, .127, .148, 0, .012]], 10, { e: 2.1, t0: 0, t1: 0 }); F.sai();
  F.cor(...A2); F.dois(s => { F.em(s * .125, .05, -.01, .3, 0, s * -.25); F.chapa([[0, -.05], [s * .05, .05], [s * .11, .24], [s * .02, .14], [0, .06]], .02, .2); F.sai(); });
  for (let i = 0; i < 8; i++) { const u = i / 7; F.cor(F.cabelo ? F.cabelo[i % 2] : i % 2 ? 'ffffff' : 'cfe2fb'); tufo(F, [0, .17 - u * .03, .05 - u * .13], [Math.sin(i * 2.1) * .06, .36 - u * .32, -.16 - u * .3], .055, [0, .09, -.02]); } F.sai();
  F.arma ? BT.ferro(F, 'alabarda', F.arma) : BT.DACLASSE.alabarda(F);
});
tipo('sombra', { cap: 8, arma: 'adagas', med: { o: .235, q: .105 }, pano: { cor: '7a3fd0', cor2: 'c79bff', tipo: 'fitas' } }, (F, m) => {
  const C = ['2a2440'], C2 = ['3c3358'], K = ['191624'], L = ['b9a9cf'], V = ['b07bff', 0, 3];
  tronco(F, m, { roupa: C, quadril: K, larg: .94 }); pernas(F, m, { calca: K, largo: 1, canela: L, bota: K, larg: .95 }); bracos(F, m, { manga: C2, ante: L, mao: K, larg: .96 });
  F.dois(s => { F.osso(perna(s) + 1).cor('6d5c8c'); for (let i = 0; i < 5; i++) { const y = -.06 - i * .068; F.em(0, y, -.004, 0, 0, i % 2 ? .2 : -.2); F.lofa([[-.01, .083 - i * .005, .09 - i * .005], [.01, .083 - i * .005, .09 - i * .005]], 9, { t0: 0, t1: 0 }); F.sai(); } F.osso(braco(s) + 1).cor('6d5c8c'); for (let i = 0; i < 4; i++) { F.em(0, -.06 - i * .05, 0, 0, 0, i % 2 ? .25 : -.25); F.lofa([[-.008, .067 - i * .005], [.008, .067 - i * .005]], 8, { t0: 0, t1: 0 }); F.sai(); } });
  F.osso(1).cor(...C2).lofa([[.0, .152, .122], [.12, .165, .134], [.26, .21, .16, 0, .01], [.36, .2, .15]], 10, { e: 2.4, t0: 0, t1: 0 }); F.cor('6b4a34'); F.em(0, .2, 0, 0, 0, .62); F.lofa([[-.025, .24, .168, 0, .004], [.025, .24, .168, 0, .004]], 12, { t0: 0, t1: 0 }); F.sai(); F.cor(...V); F.em(.0, .27, .172, .06); F.chapa([[0, .055], [.03, .01], [.012, -.05], [-.012, -.05], [-.03, .01]], .014); F.sai();
  F.osso(0).cor('6b4a34').lofa([[.06, .168, .138], [.115, .162, .134]], 12, { e: 2.4, t0: 0, t1: 0 }); F.dois(s => { F.em(s * .15, -.02, .06, .1, s * .4, s * .12); F.caixa(.08, .11, .05, .015); F.sai(); }); F.cor(...C).manto([[.08, .165, .14], [-.2, .24, .22], [-.5, .3, .32], [-.7, .33, .4]], .95, PI * 2 - .95, 10, { dentro: '5a2f9a', barra: u => Math.sin(u * 26) * .05 });
  F.osso(3).cor(...K); F.em(-.015, .03, 0, 0, 0, .1); F.lofa([[-.08, .098, .108], [.0, .1, .108], [.06, .06, .07], [.075, .02, .02]], 8, { e: 2.6 }); F.cor('8d7fb0', .7); F.em(-.06, .05, 0, 0, 0, .8); F.lofa([[0, .03], [.12, .002]], 5); F.sai().sai();
  F.osso(2).cor(F.tez || 'c79a80'); F.em(0, .17, .02); F.bola(.1, .125, .1, 9, 6); F.sai(); F.cor(...K); F.em(0, .1, .025); F.lofa([[-.07, .07, .08], [-.02, .102, .108], [.045, .106, .11]], 10, { t1: 0 }); F.sai(); F.cor(F.olho || 'd9b0ff', 0, 4); F.dois(s => { F.em(s * .042, .182, .113, 0, s * .3, s * .28); F.caixa(.044, .017, .016, .004); F.sai(); });
  F.cor(...C2).manto([[.37, .02, .04, 0, -.05], [.345, .1, .12, 0, -.02], [.27, .15, .155, 0, .0], [.15, .16, .155, 0, -.005], [.04, .15, .14, 0, -.01], [-.04, .22, .17, 0, -.01]], .62, PI * 2 - .62, 12, { liso: 1, dentro: '0f0c18' }); F.cor('8a63d8').manto([[.352, .104, .124, 0, -.018], [.272, .156, .161], [.15, .166, .161, 0, -.005], [.04, .156, .146, 0, -.01]], .56, .68, 1).manto([[.352, .104, .124, 0, -.018], [.272, .156, .161], [.15, .166, .161, 0, -.005], [.04, .156, .146, 0, -.01]], -.68, -.56, 1); tufo(F, [0, .34, -.08], [0, .27, -.32], .06, [0, .05, 0]);
  F.osso(1).cor('8a4fe0'); F.lofa([[.4, .13, .12], [.45, .15, .14], [.51, .12, .115]], 12, { t0: 0, t1: 0 });
  F.arma ? BT.ferro(F, 'adagas', F.arma) : BT.DACLASSE.adagas(F);
});

/* ───────── Oficiais ───────── */
tipo('dente', { arma: 'clava', med: { esc: 1.72, o: .36, b: .34, a: .34, c: .37, n: .36, q: .15, k: .5, p: .09 } }, (F, m) => {
  const vid = ['9ff2ff', .2, 1.7]; oni(F, m, { pele: '4f6f8e', pele2: '405c78', pano: '2c2a3a', pelo: 'c9b48a', olho: 'aef6ff', presa: vid, chifre: vid, quebrado: 1, crina: 'dfe3ea' });
  ombreiras(F, { cores: [['5b2430', .4], [OURO, .7]], filas: 4, r: .17, R: .29, y1: -.27, topo: ['5b2430', .5], k: 1.7 }); F.osso(1).cor(CORDA); F.em(0, .2, 0, 0, 0, -.7); F.lofa([[-.035, .345, .27], [.035, .345, .27]], 14, { t0: 0, t1: 0 }); F.sai(); F.cor(...vid); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * .11; F.em(u, .2 - u * .85, .25, .3, 0, u); F.lofa([[.0, .02], [-.09, .002]], 5); F.sai(); }
  ARMAS.clava(F, 13, { k: 1.25, cor: '39303f', dente: vid, vidro: 1 });
});
tipo('mascara', { cap: 4, arma: 'leques', med: { o: .22, q: .1 } }, (F, m) => {
  const W = ['f1e9ee'], R = ['b52b3e'], P = ['ff8ad0', 0, 2.2]; tronco(F, m, { roupa: W, quadril: R, larg: .9 }); pernas(F, m, { calca: R, largo: 1, canela: W, bota: ['2a2026'] }); bracos(F, m, { manga: W, ante: W, pele: ['f0d3c4'], boca: 1, larg: .92 });
  F.dois(s => { F.osso(braco(s) + 1).cor(...W); F.em(0, -.12, -.05); F.chapa([[-.03, .08], [.03, .08], [.05, -.38], [-.05, -.38]], .16, .1); F.cor(...R); F.em(0, -.36, 0); F.caixa(.11, .05, .17, .01); F.sai().sai(); });
  F.osso(0).cor(...R).manto([[.1, .165, .135], [-.2, .24, .22], [-.55, .32, .32], [-.82, .37, .38]], .3, PI * 2 - .3, 14, { liso: 1 }); F.cor('f6c65a').lofa([[.02, .172, .142], [.16, .162, .13]], 12, { t0: 0, t1: 0 }); F.em(0, .1, -.17); F.caixa(.24, .2, .1, .03); F.sai();
  F.osso(1).cor(...R).manto([[.47, .08, .085], [.3, .17, .16], [.05, .16, .135]], -.32, .32, 3); F.cor(...W).manto([[.5, .09, .09], [.4, .2, .16], [.2, .215, .175], [.0, .165, .14]], .34, PI * 2 - .34, 12);
  F.osso(2).cor('f7f3ee'); F.em(0, .165, .02); F.lofa([[-.13, .045, .06, 0, .05], [-.07, .09, .1, 0, .03], [.02, .12, .12, 0, .01], [.1, .115, .11], [.16, .07, .07]], 10, { liso: 1 }); F.em(0, -.035, .13, .15); F.lofa([[-.04, .045, .05], [.02, .035, .05], [.05, .012, .02]], 7); F.sai(); F.cor('191320'); F.em(0, -.02, .185); F.bola(.018, .014, .014, 6, 4); F.sai(); F.cor('b52b3e'); F.dois(s => { F.em(s * .055, .03, .12, 0, s * .35, s * .42); F.chapa([[-.04, 0], [0, .016], [.045, .004], [0, -.012]], .02); F.sai(); F.em(s * .085, -.045, .1, 0, s * .8, s * -.4); F.caixa(.055, .009, .01, .002); F.sai(); }); F.cor(...P); F.curva([[.02, .15, .09], [.045, .09, .125], [.02, .05, .13], [.05, .0, .13], [.035, -.07, .115]], .006, 4); F.cor('f7f3ee'); F.dois(s => { F.em(s * .085, .13, -.0, -.1, 0, s * -.25); F.lofa([[0, .05, .03], [.1, .036, .02], [.2, .002, .002]], 6); F.cor('e58aa8'); F.em(0, .01, .018); F.lofa([[0, .03, .015], [.13, .002, .002]], 5); F.sai(); F.cor('f7f3ee'); F.sai(); }); F.sai(); F.cor('2a1c2c'); F.em(0, .17, -.05); F.bola(.13, .15, .12, 9, 5); F.sai(); F.curva(F.arco([[0, .2, -.14], [0, .0, -.22], [0, -.35, -.26], [0, -.62, -.2]], 5), u => .075 * (1 - u * .7), 8); F.cor('f6c65a'); for (const y of [-.05, -.4]) { F.em(0, y, -.235); F.lofa([[-.02, .078], [.02, .078]], 8, { t0: 0, t1: 0 }); F.sai(); }
  F.osso(15).cor('f7f1ee'); for (let i = -2; i < 3; i++) { const a = i * .5; F.cor(i % 2 ? 'fbeef2' : 'f7f1ee'); const q = F.arco([[0, -.42, .02], [Math.sin(a) * .35, -.55, -.25], [Math.sin(a) * .8, -.1 + Math.cos(a) * .12, -.5], [Math.sin(a) * .95, .4 + Math.cos(a) * .2, -.42]], 5); F.curva(q, u => .035 + .1 * Math.sin(Math.min(1, u * 1.15) * PI * .85), 7); F.cor(...P); const z = q[q.length - 1], y = q[q.length - 3]; F.curva([y, [(y[0] + z[0]) / 2, (y[1] + z[1]) / 2 + .02, (y[2] + z[2]) / 2], [z[0] * 1.04, z[1] + .1, z[2] + .06]], [.09, .075, .002], 7); }
  for (const b of [13, 14]) { F.osso(b); F.cor('3a1520'); for (let i = -3; i < 4; i++) { F.em(0, 0, 0, 0, 0, i * .26); F.caixa(.014, .1, .02, .003); F.em(0, .28, 0); F.caixa(.012, .5, .016, .003); F.sai().sai(); } const f = []; for (let i = -6; i <= 6; i++) f.push([Math.sin(i * .14) * .56, Math.cos(i * .14) * .56]); for (let i = 6; i >= -6; i--) f.push([Math.sin(i * .14) * .2, Math.cos(i * .14) * .2]); for (let i = 0; i < 12; i++) { F.cor(i % 2 ? 'c9304a' : 'e24b62'); const a = f[i], c = f[i + 1], d = f[24 - i], e = f[25 - i], z = i % 2 ? .012 : -.012; F.quad([d[0], d[1], z], [c[0], c[1], z], [a[0], a[1], -z], [e[0], e[1], -z]); F.quad([e[0], e[1], -z], [a[0], a[1], -z], [c[0], c[1], z], [d[0], d[1], z]); } F.cor(...P); F.curva(f.slice(0, 13).map(q => [q[0] * 1.01, q[1] * 1.01, 0]), .01, 4); }
});
tipo('vigia', { arma: 'lanca', asas: 1, med: { o: .25, esc: 1.06 } }, (F, m) => {
  const N = '232a48', N2 = '32406e', B = ['8fa0ff', 0, 2.4]; tronco(F, m, { roupa: [N], quadril: [N] }); pernas(F, m, { calca: ['3b3350'], largo: 1, canela: ['c9a55a'], bota: ['c9a55a'] }); bracos(F, m, { manga: [N], ante: [N2], kote: ['4a5578', .6], friso: [OURO, .9], mao: ['c9a55a'] });
  couraca(F, m, { base: ['2b3252', .5], tira: ['6a5aa8'], friso: [OURO, .9] }); saiote(F, { cores: [['2b3252', .5], ['6a5aa8']] }); F.osso(0).cor('d9c9a0').lofa([[.07, .178, .145], [.135, .172, .14]], 12, { e: 2.6, t0: 0, t1: 0 });
  F.osso(1); for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const a = (i + j * .5) / 14 * PI * 2; F.cor(i % 2 ? N : N2); F.em(Math.sin(a) * (.12 + j * .05), .47 - j * .05, Math.cos(a) * (.1 + j * .04), 0, a, 0); F.em(0, 0, 0, .75 + j * .15); F.chapa([[0, .02], [.045, -.06], [0, -.17], [-.045, -.06]], .014, .2); F.sai().sai(); }
  F.osso(2).cor(N); F.em(0, .16, 0); F.bola(.125, .15, .13, 9, 6); F.cor('e0b45a', .3); F.em(0, -.02, .1, .25); F.lofa([[.0, .06, .05], [.12, .035, .035], [.25, .003, .004]].map(q => q), 7); F.sai(); F.em(0, -.03, .11); F.curva([[0, .02, 0], [0, .0, .13], [0, -.07, .24]], [.062, .042, .004], 7); F.sai(); F.cor(...B); F.dois(s => { F.em(s * .07, .03, .1, 0, s * .6, s * .3); F.caixa(.05, .022, .02, .004); F.sai(); }); for (let i = 0; i < 9; i++) { const u = i / 8 - .5; F.cor(i % 2 ? N2 : '45559a'); tufo(F, [u * .12, .13, -.02 - Math.abs(u) * .05], [u * .36, .3 - Math.abs(u) * .1, -.3], .04, [0, .06, 0]); } F.sai();
  for (const [b, s] of [[14, 1], [15, -1]]) { F.osso(b); F.cor(N); F.curva(F.arco([[0, 0, 0], [s * .4, .3, -.05], [s * .85, .42, -.08], [s * 1.25, .25, -.1]], 4), u => .05 * (1 - u * .7), 6); for (let i = 0; i < 11; i++) { const u = i / 10, x = s * (.12 + u * 1.15), y = .1 + Math.sin(u * 2.4) * .33, L = .5 + u * .62; F.cor(i % 2 ? N : N2); F.em(x, y, -.06 - (i % 2) * .018, 0, 0, s * (.12 + u * .85)); F.chapa([[-.075, .04], [.075, .04], [.085, -L * .7], [.02, -L], [-.07, -L * .75]], .016, .12); F.sai(); } for (let i = 0; i < 8; i++) { const u = i / 7; F.cor(i % 2 ? '45559a' : N2); F.em(s * (.1 + u * .95), .16 + Math.sin(u * 2.4) * .32, -.035, 0, 0, s * (.1 + u * .7)); F.chapa([[-.07, .04], [.07, .04], [.06, -.24], [0, -.34], [-.06, -.24]], .016, .12); F.sai(); } }
  F.osso(13); cabo(F, -1.0, 1.35, .024, ['2a2030'], null); F.cor(OURO, .95); for (const y of [-.98, 0, .5, 1.3]) F.lofa([[y - .025, .034], [y + .025, .034]], 8); F.cor('cfd8ee', 1).fio([[1.33, -.03, .03, .026], [1.5, -.07, .07, .03], [2.0, -.003, .003, .004]]); F.dois(s => { F.em(0, 1.38, 0, 0, s > 0 ? 0 : PI); F.fio([[0, .02, .06, .02], [.1, .13, .17, .02], [.24, .2, .205, .004]]); F.sai(); });
});
tipo('tambor', { arma: 'baquetas', med: { esc: 1.18, o: .3, q: .13 } }, (F, m) => {
  const L = ['7a2b1e'], K = ['232026'], G_ = [OURO, .9], lum = ['ffb347', 0, 2.4]; tronco(F, m, { roupa: K, quadril: K, larg: 1.22 }); pernas(F, m, { calca: ['4a3a2e'], largo: 1, canela: ['cbb68a'], bota: K, larg: 1.15 }); bracos(F, m, { manga: ['b98a5a'], pele: ['b98a5a'], kote: L, friso: G_, larg: 1.25 });
  F.osso(1).cor('b98a5a'); F.em(0, .07, .06); F.bola(.21, .2, .17, 10, 6); F.sai(); F.cor(...L).manto([[.47, .11, .1], [.36, .27, .2], [.1, .27, .22], [-.04, .23, .2]], .55, PI * 2 - .55, 12, { liso: 1 }); F.cor(CORDA); F.osso(0).lofa([[.03, .225, .19], [.1, .24, .2], [.15, .21, .18]], 12, { t0: 0, t1: 0 }); F.em(0, .05, .22); F.dois(s => { F.em(s * .09, -.05, 0, 0, 0, s * .3); F.lofa([[.05, .03], [-.12, .05], [-.2, .01]], 7); F.sai(); }); F.sai(); F.cor(...L).manto([[.08, .2, .17], [-.2, .28, .26], [-.5, .33, .33]], .6, PI * 2 - .6, 12, { barra: u => Math.sin(u * 30) * .03 });
  vazio(F, { olho: 'ffcf7a', br: 3.6 }); F.osso(2).cor('6a4a35'); F.em(0, .15, .09); F.lofa([[-.16, .07, .03], [-.06, .115, .045], [.06, .12, .045], [.13, .08, .03]], 8); F.cor('2a1a16'); F.em(0, -.07, .04); F.bola(.045, .03, .02, 8, 4); F.sai(); F.dois(s => { F.em(s * .05, .02, .045, 0, 0, s * .3); F.caixa(.06, .028, .02, .006); F.sai(); F.cor(...lum); F.em(s * .05, .02, .055, 0, 0, s * .3); F.caixa(.034, .012, .02, .003); F.sai(); F.cor('2a1a16'); }); F.sai(); jingasa(F, ['33292c', .3], G_, .24, 1.15);
  F.osso(15).cor(...L); const an = []; for (let i = 0; i <= 14; i++) { const a = -2.3 + 4.6 * i / 14; an.push([Math.sin(a) * .8, .22 + Math.cos(a) * .8, -.14]); } F.curva(an, .03, 6); F.cor(...L).curva([[0, -.3, 0], [0, -.05, -.12], [0, .3, -.12]], .035, 6); for (let i = 0; i < 7; i++) { const a = -2.1 + 4.2 * i / 6; F.em(Math.sin(a) * .8, .22 + Math.cos(a) * .8, -.14, H, 0, 0); F.cor('5a241a').giro([[.12, -.09], [.155, 0], [.12, .09]], 12, { t0: 0, t1: 0 }); F.cor('e9dcc0').giro([[.12, .09], [.001, .092]], 12, { t0: 0 }); F.cor('e9dcc0'); F.em(0, 0, 0, PI); F.giro([[.12, .09], [.001, .092]], 12, { t0: 0 }); F.sai(); F.cor(...lum); F.giro([[.052, .094], [.03, .097], [.001, .097]], 10, { t0: 0 }); F.cor(...G_).giro([[.126, .07], [.13, .088]], 12, { t0: 0, t1: 0 }); F.sai(); }
  for (const b of [13, 14]) { F.osso(b); F.cor('8a5a35').lofa([[-.16, .028], [.5, .036]], 8); F.cor('d9c9a0').lofa([[-.1, .036], [.1, .04]], 8); F.cor(...L).giro([[.04, .48], [.085, .53], [.095, .6], [.06, .67], [.001, .69]], 9); F.cor(...lum).giro([[.098, .585], [.098, .615]], 9, { t0: 0, t1: 0 }); }
});
tipo('muda', { arma: 'katana', iai: 1, med: { esc: 1.07, o: .245 } }, (F, m) => {
  const B = ['d5dae6'], N = ['2a3350'], K = ['191c28']; tronco(F, m, { roupa: N, quadril: N }); pernas(F, m, { calca: ['39425f'], largo: 1, canela: ['39425f'], bota: K, larg: 1.16 }); bracos(F, m, { manga: B, ante: K, pele: ['c9a48a'], boca: 1 });
  F.osso(1).cor(...B).manto([[.5, .085, .09], [.4, .24, .17], [.22, .235, .19], [.0, .19, .165]], .42, PI * 2 - .42, 12, { dentro: '3d4a7a' }); F.dois(s => { F.osso(braco(s)).cor(...B); F.lofa([[.08, .05, .06], [.03, .105, .11], [-.12, .11, .125], [-m.b, .1, .12]], 9); F.osso(braco(s) + 1).cor(...B).lofa([[.05, .1, .12], [-.08, .12, .16], [-.16, .125, .18]], 9, { t0: 1, t1: 0 }); });
  F.osso(0).cor(...B).manto([[.14, .18, .155], [-.2, .27, .25], [-.55, .34, .34], [-.86, .4, .43]], .55, PI * 2 - .55, 14, { dentro: '3d4a7a', liso: 1, barra: u => Math.sin(u * 20) * .03 }); F.cor('1c2136').manto([[-.62, .358, .365], [-.72, .378, .392]], .55, PI * 2 - .55, 14).manto([[-.77, .388, .408], [-.8, .392, .415]], .55, PI * 2 - .55, 14); F.cor('8d96b0').lofa([[.05, .182, .15], [.13, .174, .145]], 12, { e: 2.6, t0: 0, t1: 0 });
  F.osso(2).cor('c9a48a'); F.em(0, .15, .01); F.bola(.105, .14, .11, 9, 6); F.sai(); F.cor('e9ecf4'); F.em(0, .17, .0); for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * PI * 2; F.em(Math.sin(a) * .23, .015, Math.cos(a) * .23, 0, a); F.caixa(.07, .17 + (i % 3) * .03, .006, .001); F.sai(); } F.sai(); F.cor('e8f4ff', 0, 3); F.em(.045, .16, .245); F.caixa(.05, .012, .01, .002); F.sai(); jingasa(F, ['c4b283'], ['7a6a48'], .245, 1.18); F.osso(2).cor('b3a176'); F.em(0, .245, -.01, -.06); for (let i = 1; i < 4; i++) F.giro([[.38 * 1.18 * (1 - i * .23) + .01, .02 + i * .045], [.38 * 1.18 * (1 - i * .23), .034 + i * .045]], 14, { t0: 0, t1: 0 }); F.sai();
  F.osso(0).cor('15182a', .5); F.em(.18, .06, .1, 1.32, .1, .1); F.curva([[0, .2, 0], [0, -.35, -.02], [0, -1.02, .08]], .028, 7); F.cor('e4c877', .9); F.lofa([[.17, .033], [.21, .033]], 7); F.sai(); ARMAS.katana(F, 13, { L: 1.3, cabo: 'e6e8ee', tran: '2a3350', aco: ['e6f0ff', 1, .25] });
});
tipo('senhor', { arma: 'odachi', med: { esc: 1.86, o: .31, q: .135, k: .5 } }, (F, m) => {
  const P = ['1b1a28', .7], P2 = ['5a2f7c', .2], O = [OURO, .95], V = ['a86bff', 0, 3.2], K = ['14121c'];
  tronco(F, m, { roupa: K, quadril: K, larg: 1.2 }); pernas(F, m, { calca: K, largo: 1, canela: K, greva: P, friso: O, bota: P, larg: 1.2 }); bracos(F, m, { manga: K, ante: K, kote: P, friso: O, mao: ['221f30', .6], larg: 1.28 }); couraca(F, m, { base: P, tira: P2, friso: O, larg: 1.26 });
  F.osso(1).cor(...O); F.em(0, .28, .225, -.05); F.chapa([[0, .1], [.03, .03], [.1, .05], [.05, -.02], [.06, -.1], [0, -.05], [-.06, -.1], [-.05, -.02], [-.1, .05], [-.03, .03]], .02, .2); F.sai(); F.cor(...V); F.curva([[-.16, .38, .15], [-.1, .28, .2], [-.13, .2, .2], [-.06, .1, .2], [-.09, .0, .185]], .011, 4); F.curva([[.12, .2, .2], [.17, .13, .17], [.13, .05, .18]], .009, 4);
  F.osso(0).cor('5a2f7c').lofa([[.06, .22, .18], [.14, .21, .175]], 12, { e: 2.6, t0: 0, t1: 0 }); saiote(F, { cores: [P, P2], filas: 6, y1: -.44, r: .225, R: .4 }); F.cor('2c1838').manto([[.08, .2, .18], [-.3, .3, .3], [-.8, .4, .46]], PI - .9, PI + .9, 7, { barra: u => Math.sin(u * 21) * .07 });
  F.dois(s => { F.osso(braco(s)); F.em(s * .05, .06, 0, 0, 0, s * .1); F.lamelar(.14, -.36, .15, .27, s * H - 1.05, s * H + 1.05, 6, 6, [P, P2]); F.cor(...O); F.em(s * .02, .13, 0, 0, 0, s * -.3); F.bola(.17, .07, .18, 10, 4, { liso: 0 }); F.sai().sai(); });
  F.osso(2).cor('0a0810'); F.em(0, .15, 0); F.bola(.13, .16, .13, 10, 6); F.sai(); F.cor(...V); F.curva([[-.09, .175, .1], [-.045, .16, .127], [.0, .17, .134], [.04, .155, .13], [.09, .18, .1]], .009, 4); F.curva([[.0, .17, .133], [.015, .1, .13], [-.01, .05, .118]], .007, 4); kabuto(F, { k: 1.14, base: P, friso: O, gola: [P, P2] });
  F.osso(2).cor(...O); F.em(0, .3, .17); { const f = []; for (let i = 0; i <= 14; i++) { const a = -2.15 + 4.3 * i / 14; f.push([Math.sin(a) * .36, .3 - Math.cos(a) * .36]); } for (let i = 14; i >= 0; i--) { const a = -2.15 + 4.3 * i / 14; f.push([Math.sin(a) * .33, .345 - Math.cos(a) * .3]); } for (let i = 0; i < 14; i++) { const a = f[i], b = f[i + 1], c = f[28 - i], d = f[29 - i]; F.quad([a[0], a[1], .014], [b[0], b[1], .014], [c[0], c[1], .014], [d[0], d[1], .014]); F.quad([d[0], d[1], -.014], [c[0], c[1], -.014], [b[0], b[1], -.014], [a[0], a[1], -.014]); F.quad([a[0], a[1], -.014], [b[0], b[1], -.014], [b[0], b[1], .014], [a[0], a[1], .014]); F.quad([d[0], d[1], .014], [c[0], c[1], .014], [c[0], c[1], -.014], [d[0], d[1], -.014]); } } F.sai(); F.cor('3a2a4c', .4); F.dois(s => { chifre(F, s, [.13, .27, .04], [.36, .36, .0], [.52, .66, -.06], .045); chifre(F, s, [.33, .37, .0], [.44, .37, .02], [.6, .42, .06], .028); });
  F.osso(15); for (let i = -1; i < 2; i++) { F.em(i * .22, -.1, -.06, -.12, 0, -i * .24); F.cor('2a2024').curva([[0, -.2, 0], [0, 1.25, 0]], .014, 5); F.curva([[0, 1.22, 0], [.24, 1.22, 0]], .01, 5); F.cor(i ? '3b1f52' : '5a2f7c').chapa([[.01, 1.2], [.23, 1.2], [.225, .8], [.18, .5], [.2, .34], [.12, .44], [.07, .3], [.01, .42]], .008); F.cor(...V); F.em(.115, .92, 0); F.chapa([[0, .07], [.05, 0], [0, -.07], [-.05, 0]], .014); F.sai().sai(); }
  F.osso(13); cabo(F, -.45, .06, .026, ['1b1a28'], ['a86bff']); F.cor(...O).lofa([[.055, .08, .06], [.075, .08, .06]], 10); F.cor('8a86a8', 1).fio(curvaL(.08, 1.95, .085, .2, .024, 10, .2)); F.cor(...V); const ed = []; for (let i = 0; i < 9; i++) { const u = i / 9; ed.push([.14 + u * 1.66, -.2 * u * u + .038 * (1 - .12 * u), -.2 * u * u + .054 * (1 - .12 * u), .01]); } F.fio(ed);
});

/* ───────── Gente do Nexus e boneco de treino ───────── */
tipo('palha', { arma: 'nada', fixo: 1, cap: 4 }, F => {
  F.osso(0).cor(MADEIRA).lofa([[-.95, .07], [.6, .06]], 7); F.em(0, -.93, 0); F.caixa(.7, .07, .14, .02); F.caixa(.14, .07, .7, .02); F.sai(); F.osso(1).cor('c7a764'); F.lofa([[-.2, .16], [-.05, .21], [.18, .24], [.38, .2], [.46, .1]], 10); F.cor('8d6d3a'); for (const y of [-.06, .12, .3]) F.lofa([[y - .02, .235 - Math.abs(y - .15) * .2], [y + .02, .235 - Math.abs(y - .15) * .2]], 10, { t0: 0, t1: 0 });
  F.cor('c7a764'); F.em(0, .3, 0, 0, 0, H); F.lofa([[-.55, .05], [-.45, .09], [.45, .09], [.55, .05]], 8); F.sai(); F.cor('b03527'); F.em(0, .14, .235, H); F.giro([[.09, -.01], [.09, .01], [.001, .012]], 12); F.cor('eadfc8'); F.giro([[.05, .0], [.05, .016], [.001, .017]], 12); F.sai(); F.em(0, .56, 0); F.cor('c7a764').bola(.14, .15, .14, 9, 5, { liso: 0 }); F.sai(); F.em(0, .4, 0); jingasa(F, ['a58a52'], ['6b5530'], .24, .85); F.sai();
});
tipo('sorna', { arma: 'martelo', med: { esc: 1.06, o: .3, q: .13 } }, (F, m) => {
  const pele = '7f9a63'; tronco(F, m, { roupa: ['8a5a3a'], quadril: ['3b3138'], larg: 1.16 }); pernas(F, m, { calca: ['3b3138'], largo: 1, canela: ['5a4535'], bota: ['3a2c26'], larg: 1.12 }); bracos(F, m, { manga: [pele], ante: [pele], kote: ['5a3a28'], friso: [BRONZE, .8], pele: [pele], larg: 1.22 });
  F.osso(1).cor('5a3a28').manto([[.4, .11, .15, 0, .02], [.25, .2, .2, 0, .02], [.0, .19, .175, 0, .02]], -1, 1, 6); F.osso(0).cor('5a3a28').manto([[.12, .19, .175, 0, .02], [-.2, .24, .24], [-.52, .26, .28]], -.95, .95, 6); F.cor(BRONZE, .8).lofa([[.07, .205, .172], [.12, .2, .168]], 12, { t0: 0, t1: 0 }); F.dois(s => { F.em(s * .17, .0, .12, .2, 0, s * .2); F.cor(MADEIRA).lofa([[-.16, .014], [.05, .014]], 5); F.cor(ACO, .9); F.em(0, -.18, 0); F.caixa(.05, .08, .03, .008); F.sai().sai(); });
  rosto(F, { pele, nariz: '6f8a55', cabelo: '2a1d20', olho: '5a2a10', bravo: -.05, boca: '4c5e3a' }); F.osso(2).cor('efe3c8'); F.dois(s => { F.em(s * .035, .1, .125); F.lofa([[-.02, .012], [.04, .002]], 5); F.sai(); }); F.cor(pele); F.dois(s => { F.em(s * .12, .17, -.01, 0, s * -.5, s * -.3); F.chapa([[0, -.03], [s * .15, .03], [s * .04, .04]], .02); F.sai(); }); F.cor('2a1d20'); F.em(0, .22, -.02); F.bola(.13, .11, .13, 9, 5); F.sai(); F.curva(F.arco([[0, .3, -.06], [0, .42, -.1], [.02, .36, -.24], [.02, .1, -.26]], 5), u => .07 * (1 - u * .7), 7); F.cor('d2452c'); F.em(0, .345, -.07); F.lofa([[-.02, .07], [.02, .066]], 8, { t0: 0, t1: 0 }); F.sai();
  F.osso(13); cabo(F, -.2, .5, .022, [MADEIRA], null); F.cor('6d7484', .9); F.em(0, .52, 0); F.caixa(.3, .15, .15, .025); F.cor('ffb060', 0, 1.2); F.em(.152, 0, 0); F.caixa(.012, .11, .11, .004); F.sai().sai();
});
tipo('tabatha', { arma: 'acendedor', med: { esc: .99, o: .225, q: .11 } }, (F, m) => {
  const A = ['37223b'], A2 = ['733658'], O = ['ebba78', .85], pele = 'dcb196'; tronco(F, m, { roupa: A, quadril: A, larg: .95 }); pernas(F, m, { calca: A, canela: A, bota: ['241628'], larg: .9 }); bracos(F, m, { manga: A, ante: A, pele: [pele], boca: 1, larg: .92 });
  // Hábito até o chão, com a tira bordada na frente
  F.osso(0).cor(...A).manto([[.13, .168, .14], [-.2, .225, .21], [-.55, .3, .305], [-.9, .35, .385]], .16, PI * 2 - .16, 16, { liso: 1, dentro: '733658' }); F.cor(...A2).manto([[.13, .17, .144], [-.3, .235, .226], [-.88, .3, .372]], -.21, .21, 3); F.cor(...O).manto([[-.82, .345, .375], [-.86, .352, .387]], .16, PI * 2 - .16, 16); for (const s of [-1, 1]) F.curva([[s * .032, .1, .146], [s * .05, -.3, .226], [s * .062, -.86, .372]], .007, 4); F.lofa([[.045, .176, .146], [.095, .171, .143]], 12, { t0: 0, t1: 0 });
  F.osso(1).cor(...A2).manto([[.5, .085, .09], [.41, .22, .165], [.24, .262, .205], [.1, .262, .21]], .24, PI * 2 - .24, 14, { liso: 1, dentro: '37223b' }); F.cor(...O).manto([[.125, .264, .212], [.093, .266, .214]], .24, PI * 2 - .24, 14);
  // Rosa negra na lapela direita
  F.em(-.115, .33, .165, .25); F.cor('5a7a4a'); F.dois(s => { F.em(s * .05, -.045, 0, 0, 0, s * -.9); F.chapa([[0, -.03], [.018, .01], [0, .05], [-.018, .01]], .008); F.sai(); }); F.em(0, 0, 0, H); F.cor('2a1226').giro([[.02, -.02], [.058, -.005], [.062, .02], [.04, .03]], 7); F.cor('4a2040').giro([[.046, .0], [.044, .036], [.026, .04]], 6); F.cor('bc6292').giro([[.026, .01], [.022, .05], [.001, .044]], 5); F.sai().sai();
  rosto(F, { pele, cabelo: 'cbc0c0', sobr: 'b5a8aa', olho: '5a3a22', bravo: -.2, boca: 'a35c58' });
  // Marcas de idade, cabelo de prata com risca do lado e véu com a estrela pálida
  F.osso(2).cor('b98b72'); F.dois(s => { F.em(s * .062, -.035 + .165, .112, 0, s * .5, s * -.55); F.caixa(.034, .005, .006, .001); F.sai(); });
  F.cor('cbc0c0'); F.em(0, .215, -.018); F.bola(.134, .118, .136, 10, 6); F.sai(); F.curva(F.arco([[.05, .33, .08], [-.05, .3, .125], [-.125, .2, .09], [-.135, .07, .03]], 5), u => .036 * (1 - u * .55), 6); F.curva(F.arco([[.055, .33, .08], [.11, .27, .1], [.135, .17, .07], [.135, .06, .02]], 5), u => .032 * (1 - u * .55), 6);
  F.cor('2b1a30').manto([[.372, .05, .06, 0, -.05], [.335, .125, .13, 0, -.035], [.24, .162, .165, 0, -.03], [.08, .182, .175, 0, -.045], [-.12, .225, .19, 0, -.07], [-.34, .25, .2, 0, -.09]], .92, PI * 2 - .92, 14, { liso: 1, dentro: '4a2f50' }); F.cor(...O).curva(F.arco([[-.132, .2, .07], [-.115, .31, .055], [0, .368, .02], [.115, .31, .055], [.132, .2, .07]], 5), .0095, 5); F.cor('eef0ff', 0, 1.7); F.em(0, .322, .1, -.35); { const e = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, r = i % 2 ? .012 : .034; e.push([Math.sin(a) * r, Math.cos(a) * r]); } F.chapa(e, .008); } F.sai();
  // Livro das lembranças na mão esquerda, acendedor na direita
  F.osso(6); F.em(-.02, -m.a - .075, .075, .25, .1, .35); F.cor('4a2040'); F.caixa(.2, .26, .055, .008); F.cor('f0e6d2'); F.em(.006, 0, 0); F.caixa(.2, .24, .042, .004); F.sai(); F.cor(...O); F.em(-.005, 0, .03); { const e = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, r = i % 2 ? .02 : .055; e.push([Math.sin(a) * r, Math.cos(a) * r]); } F.chapa(e, .006); } F.sai(); F.cor('bc6292'); F.em(.04, -.17, 0); F.caixa(.02, .1, .006, .001); F.sai().sai();
  F.osso(13); F.cor('5a3a28').curva([[0, -.22, 0], [0, .3, 0], [.004, .52, 0]], .011, 6); F.cor(...O).lofa([[.3, .02], [.34, .024], [.36, .016]], 7); F.cor('f6ead2', 0, .25).lofa([[.5, .012], [.62, .01]], 6);
});
tipo('lobo', { arma: 'nada', bicho: 1 }, F => {
  const P = ['8d8794'], C = ['cfc8c8'], K = ['5d5766'], B = ['ffb060', 0, 3];
  F.osso(0).cor(...P).curva(F.arco([[0, .1, -.36], [0, .22, -.24], [0, .42, .02], [0, .56, .24]], 5), [.12, .17, .2, .2, .19, .2, .21, .22, .23, .235, .22, .21, .19, .17, .15, .13].slice(0, 16), 9, { liso: 1 }); F.cor(...C); F.em(0, .42, .3, .5); F.bola(.13, .22, .09, 8, 5); F.sai();
  F.cor(...K); for (let i = 0; i < 16; i++) { const u = i / 15, x = Math.sin(i * 2.4) * .12; tufo(F, [x, .34 + u * .36, -.18 + u * .32], [x * 1.6, .4 + u * .4, -.4 + u * .32], .06, [0, .04, 0]); } F.dois(s => { F.cor(...P); F.em(s * .15, .1, -.26); F.bola(.1, .15, .17, 8, 5); F.sai(); F.curva([[s * .17, .06, -.22], [s * .19, .02, .0], [s * .18, .02, .1]], [.075, .055, .05], 7); F.curva([[s * .1, .46, .26], [s * .11, .24, .3], [s * .11, .03, .3]], [.085, .055, .045], 7); F.cor(...C); F.em(s * .11, .02, .34); F.bola(.055, .035, .08, 7, 4); F.sai(); F.em(s * .18, .015, .13); F.bola(.055, .03, .08, 7, 4); F.sai(); });
  F.osso(2).cor(...P); F.em(0, .1, .04); F.bola(.15, .135, .15, 9, 6); F.cor(...C); F.em(0, -.04, .16); F.lofa([[-.045, .05, .1], [.0, .07, .12, 0, .01], [.045, .045, .1, 0, -.01]], 8); F.sai(); F.cor('1c181e'); F.em(0, -.01, .285); F.bola(.026, .02, .02, 6, 4); F.sai(); F.cor(...P); F.dois(s => { F.em(s * .085, .1, -.02, -.15, 0, s * -.2); F.lofa([[0, .055, .035], [.1, .04, .025], [.2, .002, .002]], 6); F.sai(); F.cor(...B); F.em(s * .07, .025, .125, 0, s * .5, s * .25); F.bola(.022, .014, .012, 6, 4); F.sai(); F.cor(...P); tufo(F, [s * .12, .0, .02], [s * .24, -.1, -.08], .07); }); F.sai();
  F.osso(15).cor(...P).curva(F.arco([[0, 0, 0], [.1, .02, -.22], [.3, .03, -.3], [.46, .05, -.16]], 5), u => .05 + .075 * Math.sin(Math.min(1, u * 1.1) * 2.6), 8, { liso: 1 }); F.cor(...C); tufo(F, [.44, .05, -.18], [.56, .08, .0], .085);
});
BT.PECAS = { tipo, rosto, tufo, chifre, cabo, curvaL, braco, perna, pernas, bracos, tronco, couraca, saiote, ombreiras, OURO, BRONZE, ACO, PRETO, CORDA, MADEIRA };
BT.fazElenco = function (el, quais) { for (const id of quais || Object.keys(E)) { const t = E[id]; if (!el.tipos[id]) el.registra(id, t.faz(), t.cap, t.vazado); } };
})(typeof window !== 'undefined' ? window : globalThis);
