// O dragão negro do esgoto e as crias dele. Quadrúpedes: a pose deles mora em 06c-dragao.js.
// O dragão ocupa dois corpos do elenco (dragao e dragao2), porque precisa de 35 ossos.
// Cada peça nasce na própria junta: pescoço e cabeça para +Z, cauda para -Z, pernas para -Y, asa para fora (±X) e para trás (-Z).
(function (G) {
'use strict';
const BT = G.BT, PI = Math.PI, H = PI / 2, { tipo } = BT.PECAS, { corno, olhos, MARFIM, ACIDO } = BT.OFICINA;
const ESCAMA = ['171e34', .24], FUNDA = ['0f1424', .14], PLACA = ['293658', .28], LAM = [['4b5a80', .24], ['35436a', .24]], JADE = ['2ec7a0', .1, .22], JADE2 = ['1d9c88', .1, .1], CHIFRE = [['2d2636'], ['d4823a'], ['ffe6b4']], BRASA = [ACIDO, 0, 1.2];

// Tronco deitado. Seções [z, raioX, raioY, y].
const tora = (F, S, n, o) => { F.em(0, 0, 0, H); F.lofa(S.map(q => [q[0], q[1], q[2], 0, -(q[3] || 0)]), n, Object.assign({ e: 2.3 }, o)); F.sai(); };
// Lâminas da barriga, uma por cima da outra, da frente para trás.
const ventre = (F, L, a, k) => { F.em(0, 0, 0, H); for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; F.cor(...LAM[(i + (k || 0)) % 2]).manto([[p[0] + .015, p[1] + .012, p[2] + .012, 0, -(p[3] || 0)], [q[0] - .02, q[1] + .035, q[2] + .04, 0, -(q[3] || 0)]], -a, a, 6, { e: 2.3 }); } F.sai(); };
// Espinho de barbatana no plano ZY, tombado para trás.
const espinho = (F, y, z, h, c, x, r) => { F.cor(...(c || JADE)); F.em(x || 0, y, z, 0, H, r || 0); F.chapa([[-h * .34, -h * .16], [h * .38, -h * .16], [h * .78, h * .95], [h * .1, h * .46]], h * .16, .24); F.sai(); };
const dente = (F, x, y, z, l, r, cima) => { F.em(x, y, z, cima ? 0 : PI, 0, 0); F.lofa([[0, r], [l * .5, r * .72], [l, .002]], 5); F.sai(); };
function pata(F, k, n, cor) {
  F.cor(...(cor || ESCAMA)); F.em(0, -.04 * k, .05 * k); F.lofa([[.16 * k, .13 * k, .14 * k], [.03 * k, .17 * k, .18 * k], [-.07 * k, .2 * k, .25 * k, 0, .03 * k], [-.125 * k, .19 * k, .24 * k, 0, .04 * k]], 9, { e: 2.2 }); F.sai();
  for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 2; F.em(u * .15 * k, -.09 * k, .2 * k, H, u * .42); F.cor('9a5236').lofa([[0, .075 * k, .07 * k], [.1 * k, .078 * k, .068 * k], [.18 * k, .045 * k, .04 * k]], 7); F.cor(...MARFIM).lofa([[.16 * k, .042 * k, .036 * k], [.24 * k, .026 * k, .024 * k, 0, .012 * k], [.33 * k, .002, .002, 0, .045 * k]], 6); F.sai(); }
  F.cor(...MARFIM); F.em(0, -.03 * k, -.16 * k, -H - .3); F.lofa([[0, .03 * k], [.12 * k, .002]], 5); F.sai();
}
// Um gomo da asa: dedo na borda da frente e membrana até passar do dedo seguinte. Abre e fecha como leque.
function gomo(F, s, L, L2, d) {
  const U = [.04, .3, .58, .82, .94, 1], V = 5, cs = [['0f2c40'], ['114153'], ['155562'], ['1a7672'], JADE], pt = (r, j) => { const a = j / V * d, R = (L + (L2 - L) * j / V) * (1 - .17 * Math.sin(j / V * PI)), q = r * R; return [s * Math.cos(a) * q, -.05 * Math.sin(j / V * PI) * r * L * .35 - .02 * r, -Math.sin(a) * q]; };
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V; j++) { F.cor(...cs[i]); const a = pt(U[i], j), b = pt(U[i + 1], j), c = pt(U[i + 1], j + 1), e = pt(U[i], j + 1); F.quad(a, b, c, e); F.quad(e, c, b, a); }
  F.cor(...FUNDA).curva([[0, .01, 0], [s * L * .35, .035, .015], [s * L * .75, .02, .01], [s * L * .97, -.01, 0]], u => .062 * (1 - u * .62), 6); F.cor(...JADE2).curva([[s * L * .1, .06, .01], [s * L * .55, .062, .012], [s * L * .8, .035, .01]], .013, 4); F.cor('d4823a').curva([[s * L * .94, -.005, 0], [s * L * 1.03, -.03, -.02]], [.026, .002], 5);
}
const DEDOS = [2.75, 2.6, 2.3, 1.95, 1.6];

/* ───────── Dragão, primeira parte ───────── */
tipo('dragao', { arma: 'dragao', cap: 1, vazado: 1, par: 'dragao2', quad: 'dragao', med: { esc: 1, cab: .92, ret: 4 } }, F => {
  // 0 quadril, 17 barriga, 1 peito
  const Q = [[-.78, .26, .3, .08], [-.45, .47, .5, .03], [0, .6, .6, 0], [.45, .57, .58, 0], [.85, .5, .52, 0]]; F.osso(0).cor(...ESCAMA); tora(F, Q, 12); ventre(F, [[.85, .5, .52], [.45, .57, .58], [.05, .6, .6], [-.35, .5, .53, .03]], .8, 1); for (const [z, h, y] of [[.62, .34, .5], [.2, .36, .56], [-.22, .34, .52], [-.58, .3, .42]]) espinho(F, y, z, h);
  const B = [[-.7, .5, .52], [-.2, .62, .64, -.01], [.3, .64, .67, -.02], [.8, .55, .58]]; F.osso(17).cor(...ESCAMA); tora(F, B, 12); ventre(F, [[.75, .57, .6], [.4, .635, .665, -.02], [.05, .64, .665, -.02], [-.3, .61, .63, -.01], [-.65, .52, .54]], .82); espinho(F, .6, .35, .36); espinho(F, .6, -.12, .36);
  const C = [[-.8, .5, .52], [-.4, .64, .67, -.01], [.05, .74, .78, -.03], [.42, .7, .74, -.02], [.74, .52, .57, .1], [.98, .37, .4, .26]]; F.osso(1).cor(...ESCAMA); tora(F, C, 13); ventre(F, [[1.0, .37, .4, .24], [.76, .53, .58, .09], [.5, .68, .72, -.01], [.2, .735, .775, -.03], [-.1, .72, .76, -.03], [-.45, .63, .66, -.01], [-.78, .52, .54]], .86); espinho(F, .72, .28, .4); espinho(F, .68, -.2, .4); F.dois(s => { for (let i = 0; i < 3; i++) espinho(F, .42 - i * .2, -.3 - i * .1, .24, JADE2, s * (.52 + i * .08), 0); F.cor(...PLACA); F.em(s * .5, .3, .2, 0, s * .4, s * -.6); F.bola(.26, .17, .38, 9, 5, { liso: 0 }); F.sai(); });
  F.cor(...BRASA); for (let i = 0; i < 3; i++) { F.em(0, -.18 - i * .2, .7 - i * .06, -.25 - i * .1); F.chapa([[0, .07], [.05, 0], [0, -.07], [-.05, 0]], .05); F.sai(); }
  // 4, 5, 6 pescoço
  [[.44, .37, .56, .42], [.38, .325, .54, .38], [.33, .29, .5, .34]].forEach(([a, b, L, h], i) => { F.osso(4 + i).cor(...ESCAMA); tora(F, [[-.16, a * .94, a * .96], [.06, a, a * 1.02], [L * .55, (a + b) / 2, (a + b) / 2], [L + .1, b, b]], 11); ventre(F, [[L + .1, b, b], [L * .72, b + .012, b + .012], [L * .36, (a + b) / 2, (a + b) / 2 + .01], [0, a, a * 1.02]], .92, i); espinho(F, a * .94, L * .2, h); espinho(F, b * .98, L * .72, h * .86); F.dois(s => espinho(F, a * .62, L * .45, h * .42, JADE2, s * a * .82, 0)); });
  // 2 cabeça
  F.osso(2).cor(...ESCAMA); tora(F, [[-.3, .22, .22, .03], [-.12, .34, .3, .06], [.13, .35, .28, .07], [.36, .28, .2, .04], [.62, .215, .145, -.005], [.88, .19, .125, -.02], [1.05, .13, .085, -.035], [1.13, .05, .035, -.045]], 11, { e: 2.7 });
  F.cor(...PLACA); F.em(0, .28, .1, .2); F.chapa([[-.1, -.2], [.1, -.2], [.16, .05], [0, .24], [-.16, .05]], .07, .24); F.sai(); F.em(0, .175, .52, H + .2); F.lofa([[-.2, .1, .035], [.1, .08, .04], [.4, .06, .03]], 6, { e: 3 }); F.sai();
  F.dois(s => {
    F.cor(...FUNDA); F.em(s * .2, .27, .26, -.12, s * .3, s * -.34); F.caixa(.24, .085, .42, .03, .66, .6); F.sai(); F.cor(...PLACA); F.em(s * .205, .31, .25, -.12, s * .3, s * -.34); F.caixa(.17, .05, .34, .02, .6, .5); F.sai(); // sobrancelha pesada
    F.cor(...PLACA); F.em(s * .1, .075, 1.0, .1); F.bola(.062, .05, .09, 7, 4, { liso: 0 }); F.sai(); F.cor('0c0f1a'); F.em(s * .112, .085, 1.07, .3, s * .4); F.bola(.026, .02, .02, 6, 3); F.sai(); // narinas
    corno(F, [[s * .2, .24, -.08], [s * .42, .46, -.34], [s * .54, .8, -.52], [s * .42, 1.14, -.5]], .115, CHIFRE); corno(F, [[s * .3, .06, -.12], [s * .47, .06, -.38], [s * .52, .2, -.64]], .062, CHIFRE); corno(F, [[s * .12, .3, .06], [s * .17, .42, -.04], [s * .16, .52, -.12]], .045, CHIFRE);
    for (let i = 0; i < 4; i++) { F.cor(...(i % 2 ? JADE2 : JADE)); F.em(s * .3, .0 - i * .075, -.06 - i * .02, 0, s * (PI - .75), s * (.16 - i * .1)); F.chapa([[0, .05], [s * .32 - s * i * .03, .03], [s * .02, -.05]], .03, .2); F.sai(); } // barbatanas do queixo
    F.cor(...BRASA); for (let i = 0; i < 3; i++) { F.em(s * (.285 - i * .035), -.02 - i * .01, .4 + i * .11, 0, s * (H - .35)); F.chapa([[0, .03], [.024, 0], [0, -.03], [-.024, 0]], .02); F.sai(); }
  });
  olhos(F, .285, .15, .37, 2.7, 'ffe01e', 1.5, .92);
  F.cor('4a1428'); F.em(0, -.1, .45); F.caixa(.4, .05, .98, .02, .9, .92); F.sai(); F.cor(...MARFIM); F.dois(s => { for (const [x, z, l, r] of [[.215, .3, .1, .028], [.2, .44, .12, .03], [.185, .58, .11, .028], [.172, .72, .16, .034], [.16, .86, .11, .026], [.125, .98, .2, .038], [.055, 1.07, .09, .022]]) dente(F, s * x, -.1, z, l, r); });
  // 3 mandíbula
  F.osso(3).cor(...ESCAMA); tora(F, [[-.14, .24, .1, -.04], [.14, .265, .11, -.06], [.45, .2, .085, -.05], [.76, .155, .065, -.03], [.96, .08, .04, -.02]], 9, { e: 2.7 }); ventre(F, [[.9, .1, .05, -.02], [.6, .175, .075, -.04], [.3, .235, .1, -.055], [0, .255, .108, -.05]], .8); F.cor('7a2440'); F.em(0, .02, .36); F.caixa(.34, .05, .92, .02, .84, .9); F.sai(); F.cor('d0587a').curva([[0, .06, .02], [0, .1, .3], [0, .085, .6], [0, .11, .8]], u => .095 * (1 - u * .72), 7, { ach: .45 });
  F.cor(...MARFIM); F.dois(s => { for (const [x, z, l] of [[.2, .22, .08], [.185, .36, .1], [.165, .5, .09], [.15, .64, .13], [.12, .78, .09], [.075, .9, .15]]) dente(F, s * x, .02, z, l, .024, 1); espinho(F, -.12, .3, -.15, JADE2, s * .08); }); espinho(F, -.1, .66, -.17, JADE);
  // 7..12 patas da frente, 13..16 pernas de trás (os pés de trás ficam na segunda parte)
  for (const [i, s] of [[7, -1], [10, 1]]) {
    F.osso(i).cor(...ESCAMA).lofa([[.32, .19, .22], [.14, .32, .39], [-.12, .33, .38], [-.45, .24, .27], [-.8, .17, .19]], 10); F.cor(...PLACA); F.em(s * .15, .05, .06, 0, s * .5, s * .16); F.lofa([[-.34, .06, .1], [-.05, .15, .2], [.2, .1, .13]], 7); F.sai(); espinho(F, .06, -.26, .22, JADE2, s * .12); espinho(F, -.2, -.24, .18, JADE2, s * .12);
    F.osso(i + 1).cor(...ESCAMA).lofa([[.12, .15, .16], [-.06, .205, .22, 0, -.02], [-.38, .165, .18], [-.74, .16, .17]], 9); F.cor(...PLACA).manto([[.06, .19, .22], [-.3, .195, .215], [-.62, .172, .185]], -1, 1, 5); F.cor(...JADE2).lofa([[-.58, .172, .183], [-.66, .17, .18]], 9, { t0: 0, t1: 0 }); F.cor('d4823a'); F.em(0, .0, -.18, -H - .5); F.lofa([[0, .05], [.2, .002]], 5); F.sai(); F.osso(i + 2); pata(F, 1.18, 4);
  }
  for (const [i, s] of [[13, -1], [15, 1]]) { F.osso(i).cor(...ESCAMA).lofa([[.34, .22, .34], [.1, .38, .54], [-.2, .37, .5], [-.52, .25, .31], [-.84, .18, .2]], 11); F.cor(...PLACA); F.em(s * .2, .02, .04, 0, s * .4, s * .1); F.lofa([[-.4, .06, .13], [-.05, .14, .27], [.2, .08, .16]], 7); F.sai(); for (let k = 0; k < 3; k++) espinho(F, .12 - k * .2, -.34 + k * .03, .2, JADE2, s * .16); F.osso(i + 1).cor(...ESCAMA).lofa([[.12, .17, .19], [-.1, .2, .24, 0, -.03], [-.42, .15, .17], [-.78, .14, .15]], 9); F.cor(...PLACA).manto([[.08, .19, .22], [-.25, .185, .215], [-.6, .152, .168]], -.95, .95, 5); }
});

/* ───────── Segunda parte: pés de trás, cauda e asas ─────────
   0/1 pés · 2 a 6 cauda · 7 a 11 asa direita (braço e quatro gomos) · 12 a 16 asa esquerda */
tipo('dragao2', { arma: 'dragao', cap: 1, vazado: 1, quad: 'dragao', med: { esc: 1 } }, F => {
  for (const b of [0, 1]) { F.osso(b); pata(F, 1.12, 3); }
  const R = [.34, .27, .205, .15, .105, .07], L = [.72, .72, .68, .62, .55]; for (let i = 0; i < 5; i++) { const a = R[i], b = R[i + 1], l = L[i]; F.osso(2 + i).cor(...ESCAMA); tora(F, [[.14, a * .95, a], [-.05, a, a], [-l * .55, (a + b) / 2, (a + b) / 2], [-l - .06, b, b]], 9); ventre(F, [[.0, a, a], [-l * .33, a * .92, a * .92], [-l * .66, (a + b) / 2, (a + b) / 2], [-l, b, b]], .9, i); espinho(F, a * .92, -l * .2, .34 - i * .045); espinho(F, (a + b) / 2 * .92, -l * .66, .3 - i * .04); }
  F.osso(6).cor(ACIDO, .1, .5); F.em(0, 0, -.5, 0, 0, 0); F.quad([0, .05, 0], [-.3, .0, -.26], [0, .02, -.95], [0, .05, 0]); const LA = [[0, 0, .05], [.13, 0, -.06], [.34, 0, -.2], [.25, 0, -.42], [.16, 0, -.62], [0, 0, -1.02]], topo = [0, .075, -.35], base = [0, -.06, -.35]; F.dois(s => { for (let i = 0; i < 5; i++) { const p = LA[i], q = LA[i + 1], a = [s * p[0], 0, p[2]], b = [s * q[0], 0, q[2]]; F.cor(i % 2 ? '6fc21a' : ACIDO, .1, i % 2 ? .35 : .55); if (s > 0) { F.tri(topo, a, b); F.tri(base, b, a); } else { F.tri(topo, b, a); F.tri(base, a, b); } } }); F.sai();
  for (const [b, s] of [[7, -1], [12, 1]]) {
    F.osso(b).cor(...ESCAMA).curva(F.arco([[0, 0, 0], [s * .55, .1, -.08], [s * 1.15, .08, -.05], [s * 1.75, 0, 0]], 6), u => .2 * (1 - u * .5), 8); F.cor(...PLACA).curva(F.arco([[s * .2, .13, .0], [s * .75, .2, -.02], [s * 1.45, .11, .0]], 4), u => .085 * (1 - u * .4), 6); F.cor(...JADE); F.em(s * 1.72, .1, .02, 0, 0, s * -.2); F.bola(.1, .13, .1, 6, 4, { liso: 0 }); F.sai(); corno(F, [[s * 1.7, .1, .04], [s * 1.74, .34, .12], [s * 1.62, .58, .1]], .075, CHIFRE);
    // Teia entre o braço e o flanco.
    const pt = (u, v) => [s * (.12 + u * 1.62), .02 - v * .05, -.04 - v * (1.5 - u * .1) * (1 - .14 * Math.sin(u * PI))]; const vs = [0, .3, .6, .88, 1], cs = [['0f2c40'], ['114153'], ['155562'], JADE2]; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { F.cor(...cs[j]); const a = pt(i / 5, vs[j]), c = pt((i + 1) / 5, vs[j]), d = pt((i + 1) / 5, vs[j + 1]), e = pt(i / 5, vs[j + 1]); F.quad(a, c, d, e); F.quad(e, d, c, a); }
    for (let i = 0; i < 4; i++) { F.osso(b + 1 + i); gomo(F, s, DEDOS[i], DEDOS[i + 1], .56); }
  }
});

/* ───────── Cria: um corpo só, 18 ossos ─────────
   0 quadril, 1 peito, 2 cabeça, 3 boca, 4 pescoço, 5 a 12 pernas (duas peças cada), 13 a 15 cauda, 16/17 asinhas */
tipo('cria', { arma: 'dragao', cap: 14, quad: 'cria', med: { esc: 1, cab: .8 } }, F => {
  const E = ['2f7f78', .1], E2 = ['1f5a60', .1], V = ['cfe08a'], P = ['3f9c8c', .12], S = (z, y, h, c, x) => espinho(F, y, z, h, c || ['e8743a'], x);
  const barriga = (L, a, k) => { F.em(0, 0, 0, H); for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; F.cor(...((i + (k || 0)) % 2 ? V : ['b4c86e'])).manto([[p[0], p[1] + .008, p[2] + .008, 0, -(p[3] || 0)], [q[0] - .012, q[1] + .022, q[2] + .025, 0, -(q[3] || 0)]], -a, a, 5, { e: 2.3 }); } F.sai(); };
  F.osso(0).cor(...E); tora(F, [[-.42, .13, .15, .03], [-.2, .27, .28, .01], [.08, .32, .32], [.4, .29, .3]], 10); barriga([[.4, .29, .3], [.12, .32, .32], [-.16, .28, .29]], .8); S(.2, .3, .2); S(-.1, .28, .2);
  F.osso(1).cor(...E); tora(F, [[-.36, .29, .3], [0, .37, .39, -.01], [.26, .33, .35], [.46, .2, .22, .08]], 11); barriga([[.46, .2, .22, .08], [.24, .34, .355], [.02, .37, .39, -.01], [-.28, .31, .32]], .85, 1); S(.14, .36, .22); S(-.14, .35, .22);
  F.osso(4).cor(...E); tora(F, [[-.12, .2, .22], [.1, .19, .2], [.42, .15, .16]], 9); barriga([[.4, .15, .16], [.22, .175, .185], [.02, .195, .21]], .9); S(.14, .18, .17);
  // Cabeça grande de filhote, com bócio de ácido.
  F.osso(2).cor(...E); tora(F, [[-.2, .15, .15, .02], [-.02, .24, .21, .04], [.16, .23, .185, .04], [.34, .165, .115, 0], [.52, .13, .085, -.015], [.62, .06, .045, -.02]], 10, { e: 2.6 }); F.dois(s => { F.cor(...E2); F.em(s * .13, .19, .16, -.1, s * .3, s * -.3); F.caixa(.15, .05, .24, .02, .7, .6); F.sai(); F.cor('0c0f1a'); F.em(s * .06, .03, .585, .3); F.bola(.018, .014, .014, 5, 3); F.sai(); corno(F, [[s * .12, .19, -.04], [s * .22, .31, -.16], [s * .22, .45, -.18]], .05, CHIFRE); F.cor('e8743a'); F.em(s * .2, .0, -.04, 0, s * (PI - .8), s * .1); F.chapa([[0, .05], [s * .22, .05], [0, -.05]], .025, .2); F.sai(); });
  olhos(F, .18, .1, .215, 1.75, 'ffd21e', 1, .85); F.cor('4a1428'); F.em(0, -.065, .28); F.caixa(.27, .03, .54, .012, .9, .9); F.sai(); F.cor(...MARFIM); F.dois(s => { for (const [x, z, l] of [[.13, .2, .06], [.115, .3, .07], [.1, .4, .06], [.08, .5, .11], [.03, .57, .05]]) dente(F, s * x, -.065, z, l, .018); });
  F.osso(3).cor(...E); tora(F, [[-.08, .16, .07, -.03], [.12, .17, .075, -.04], [.36, .115, .05, -.025], [.52, .05, .025, -.01]], 8, { e: 2.6 }); F.cor('d0587a'); F.em(0, .015, .2); F.caixa(.2, .035, .46, .012, .84, .9); F.sai(); F.cor(ACIDO, .05, .6); F.em(0, -.14, -.01); F.bola(.15, .13, .16, 8, 5); F.sai(); F.cor(...MARFIM); F.dois(s => { for (const [x, z, l] of [[.12, .16, .05], [.1, .28, .06], [.07, .42, .08]]) dente(F, s * x, .015, z, l, .015, 1); });
  for (const [i, s, tr] of [[5, -1, 0], [7, 1, 0], [9, -1, 1], [11, 1, 1]]) { F.osso(i).cor(...E).lofa(tr ? [[.14, .1, .14], [.02, .17, .23], [-.16, .14, .17], [-.4, .08, .09]] : [[.14, .09, .1], [.02, .15, .17], [-.16, .12, .13], [-.38, .08, .085]], 9); F.cor(...P); F.em(s * .09, 0, .02, 0, s * .4, s * .1); F.lofa([[-.18, .03, .06], [0, .07, .12], [.1, .04, .07]], 6); F.sai(); F.osso(i + 1).cor(...E).lofa([[.05, .075, .08], [-.05, .09, .1, 0, -.01], [-.34, .06, .066]], 8); F.em(0, -.37, 0, tr ? -.46 : .46); pata(F, .62, 3, E); F.sai(); }
  const R = [.17, .125, .08, .03], L = [.42, .4, .42]; for (let i = 0; i < 3; i++) { F.osso(13 + i).cor(...E); tora(F, [[.08, R[i] * .95, R[i]], [-.05, R[i], R[i]], [-L[i] - .03, R[i + 1], R[i + 1]]], 8); barriga([[0, R[i], R[i]], [-L[i] * .5, (R[i] + R[i + 1]) / 2, (R[i] + R[i + 1]) / 2], [-L[i], R[i + 1], R[i + 1]]], .9, i); S(-L[i] * .4, (R[i] + R[i + 1]) * .46, .17 - i * .03); } F.cor(ACIDO, 0, .5); F.em(0, 0, -.42, H); F.lofa([[0, .03, .03], [-.08, .1, .035], [-.3, .002, .002]], 5); F.sai();
  for (const [b, s] of [[16, -1], [17, 1]]) { F.osso(b).cor(...E2).curva(F.arco([[0, 0, 0], [s * .22, .1, -.05], [s * .52, .04, -.08]], 4), u => .05 * (1 - u * .6), 6); const pt = (u, v) => [s * (.03 + u * .5), .03 + Math.sin(u * PI) * .06 - v * .02, -.05 - v * (.5 - u * .22) * (1 - .22 * Math.abs(Math.sin(u * PI * 3)))]; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { F.cor(...(j ? JADE : ['1f7078'])); const a = pt(i / 6, j ? .72 : 0), c = pt((i + 1) / 6, j ? .72 : 0), d = pt((i + 1) / 6, j ? 1 : .72), e = pt(i / 6, j ? 1 : .72); F.quad(a, c, d, e); F.quad(e, d, c, a); } }
});
BT.DEDOS = DEDOS;
})(typeof window !== 'undefined' ? window : globalThis);
