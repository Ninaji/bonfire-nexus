// Moldes: traços de cada povo por cima do corpo da classe, armas sorteadas e peças vivas (caudas, asas, auréola).
// Bonecos de conceito, como os de 05-elenco. No Roblox, personagens são modelados à parte.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, PI = Math.PI, TAU = PI * 2, { lim, mist, suave } = BT, { tufo, chifre, cabo, curvaL, braco, OURO } = BT.PECAS;
const MARFIM = 'e9dcc0';
// Onde orelhas e chifres nascem em cada classe: cabeça descoberta, elmo e capuz.
const CAB = { campeao: { r: .13, y: .29, z: -.01, lado: .118 }, cavaleiro: { r: .125, y: .31, z: 0, lado: .125 }, sombra: { r: .15, y: .335, z: -.02, lado: .155 } };

/* ───────── Traços ───────── */
const orelhaBicho = (F, h, fora, dentro, alt, ab) => { const q = CAB[h]; F.osso(2); F.dois(s => { F.em(s * q.r * .66, q.y - .02, q.z, -.1, s * .3, s * -(ab || .24)); F.cor(fora).lofa([[-.05, .078, .05], [.05, .074, .044], [alt * .6, .04, .026], [alt, .003, .003]], 6); F.cor(dentro, 0, .3); F.em(0, .0, .026); F.lofa([[.0, .046, .024], [alt * .55, .025, .015], [alt * .88, .002, .002]], 5); F.sai().sai(); }); };
const orelhaLonga = (F, h, cor, comp, larg, sobe, cai) => { const q = CAB[h]; F.osso(2).cor(cor); F.dois(s => { F.em(s * q.lado * .92, .165, -.012, 0, s * (cai || .5), s * sobe); F.chapa([[0, -larg], [s * comp * .45, -larg * .75], [s * comp, larg * .1], [s * comp * .5, larg * .95], [0, larg]], .02, .2); F.sai(); }); };
const presas = (F, h, r, alt) => { const z = h === 'campeao' ? .118 : h === 'cavaleiro' ? .15 : .125; F.osso(2).cor(MARFIM); F.dois(s => chifre(F, s, [.036, .07, z], [.058, .09, z + .03], [.056, .07 + alt, z + .022], r)); };
const TR = BT.TRACOS = {
  humano: {},
  kitsune: { semPano: 1, poda: .55, olho: 'b07bff', cabelo: ['f4eeff', 'd8c6f4'], faz(F, m, h) {
    orelhaBicho(F, h, 'f4eeff', 'c79bff', .33);
    // Gola de pelo e marcas no rosto
    F.osso(1); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; F.cor(i % 2 ? 'f4eeff' : 'ddccf6'); tufo(F, [Math.sin(a) * .11, m.k * .93, Math.cos(a) * .1], [Math.sin(a) * .23, m.k * .76, Math.cos(a) * .21], .045, [0, .04, 0]); }
    if (h === 'campeao') { F.osso(2).cor('8a4fe0', 0, .8); F.dois(s => { for (const y of [.12, .145]) { F.em(s * .088, y, .098, 0, s * .8, s * .3); F.caixa(.05, .008, .01, .002); F.sai(); } }); }
  } },
  draconico: { semPano: 1, poda: .6, olho: 'ffb14a', cabelo: ['3a1a16', '7a2416'], faz(F, m, h) {
    const q = CAB[h], E = ['7a1f16', .35], O = ['ffb14a', .4, .6]; F.osso(2).cor('4a2c28', .3); F.dois(s => { chifre(F, s, [q.r * .55, q.y - .03, q.z + .05], [q.r * 1.55, q.y + .16, q.z - .08], [q.r * 1.3, q.y + .38, q.z - .3], .056); chifre(F, s, [q.r * .85, q.y - .08, q.z], [q.r * 1.5, q.y - .04, q.z - .14], [q.r * 1.45, q.y + .06, q.z - .26], .026); });
    F.cor(...O); F.dois(s => { F.em(s * q.r * .56, q.y + .035, q.z + .012, -.5, 0, s * -.45); F.giro([[.043, -.012], [.043, .012]], 7, { t0: 0, t1: 0 }); F.sai(); });
    // Espinhos na coluna e escamas nos ombros
    F.osso(1); for (let i = 0; i < 6; i++) { const y = .02 + i * .078; F.cor(i % 2 ? '3a1a18' : '7a1f16', .3); F.em(0, y, -.15 - Math.sin(i / 5 * PI) * .02, -1.15); F.lofa([[-.03, .032, .05], [.09 + Math.sin(i / 5 * PI) * .07, .003, .003]], 4); F.sai(); }
    F.dois(s => { F.osso(braco(s)); for (let i = 0; i < 5; i++) { F.cor(...(i % 2 ? E : ['a8321e', .35])); F.em(s * (.05 + i * .012), .06 - i * .055, 0, 0, s * PI / 2, 0); F.em(0, 0, 0, -.35); F.chapa([[-.07, .04], [.07, .04], [.05, -.05], [0, -.09], [-.05, -.05]], .02, .25); F.sai().sai(); } });
    if (h === 'campeao') { F.osso(2).cor('a8321e', .2); F.dois(s => { for (let i = 0; i < 4; i++) { F.em(s * (.1 + (i % 2) * .008), .1 + i * .026, .07 - i * .012, 0, s * 1.05, .78); F.caixa(.022, .022, .012, .004); F.sai(); } }); }
  } },
  nefilim: { semPano: 1, olho: 'ffe08a', cabelo: ['f6e7b8', 'fffbe6'], faz(F, m, h) {
    F.osso(2).cor('ffe9a0', .2, 2.6); const z = h === 'campeao' ? .13 : h === 'cavaleiro' ? .152 : .15; F.em(0, .245, z, -.15); F.chapa([[0, .04], [.016, 0], [0, -.04], [-.016, 0]], .012); F.sai();
    F.osso(1).cor(OURO, .9); F.em(0, m.k * .72, -.165); F.giro([[.05, -.012], [.05, .012]], 10); F.sai(); F.cor('fff2c0', 0, 2.4); F.em(0, m.k * .72, -.185); F.bola(.026, .026, .012, 7, 4); F.sai();
    F.cor('fff7dc').manto([[.5, .1, .09], [.44, .17, .15], [.36, .2, .165]], .5, TAU - .5, 12, { liso: 1 });
  } },
  vampiro: { olho: 'ff3d5e', tez: 'e6dbe6', cabelo: ['17121e', '5a1428'], pano: { cor: '150c1a', cor2: 'a81c3a', tipo: 'capa' }, faz(F, m, h) {
    // Gola alta aberta na frente
    F.osso(1).cor('19101f').manto([[.66, .23, .17, 0, -.05], [.56, .17, .13, 0, -.03], [.44, .15, .12, 0, -.01], [.36, .2, .15]], .72, TAU - .72, 14, { dentro: 'b01e3e', barra: () => 0 }); F.cor('b01e3e', 0, .5); F.em(0, m.k * .8, .16, .1); F.chapa([[0, .045], [.03, 0], [0, -.05], [-.03, 0]], .02, .3); F.sai();
    if (h === 'campeao') { F.osso(2).cor('ffffff'); F.dois(s => { F.em(s * .014, .074, .122, .1); F.lofa([[0, .005, .004], [-.022, .0005, .0005]], 4); F.sai(); }); orelhaLonga(F, h, 'e6dbe6', .085, .026, .5, .55); }
    if (h !== 'campeao') { const q = CAB[h]; F.osso(2).cor('19101f'); F.dois(s => { F.em(s * q.lado * .86, q.y - .06, q.z - .02, 0, s * .5, s * -.12); F.chapa([[0, -.06], [s * .07, 0], [s * .1, .15], [s * .035, .09], [0, .13], [s * -.02, .02]], .02, .15); F.sai(); }); }
  } },
  orc: { esc: 1.06, tez: '84a650', olho: 'e8ff8a', cabelo: ['1c1a18', '3a2c20'], faz(F, m, h) {
    presas(F, h, .02, .09); orelhaLonga(F, h, '84a650', .13, .034, .12, .55);
    // Manto de pelo nos ombros e colar de presas
    F.osso(1); for (let i = 0; i < 26; i++) { const a = .62 + i / 25 * (TAU - 1.24), r = i % 3; F.cor(['5a3c26', '6f4c30', '432c1c'][r]); tufo(F, [Math.sin(a) * .15, m.k * .95 - r * .02, Math.cos(a) * .12], [Math.sin(a) * (.32 + r * .02), m.k * .66 - r * .03, Math.cos(a) * (.25 + r * .02)], .062, [0, .07, 0]); }
    F.cor(MARFIM); for (let i = -2; i < 3; i++) { F.em(i * .05, m.k * .74 - Math.abs(i) * -.012, .178 - Math.abs(i) * .012, .1, 0, i * .12); F.lofa([[0, .014], [-.07, .001]], 5); F.sai(); }
    F.dois(s => { F.osso(braco(s)); F.cor(MARFIM); chifre(F, s, [.05, .09, 0], [.12, .16, 0], [.13, .27, -.02], .034); });
  } },
  elfo: { olho: 'bfe0ff', cabelo: ['dfe8f8', 'b9c8e6'], faz(F, m, h) {
    orelhaLonga(F, h, h === 'campeao' ? 'cf9468' : h === 'sombra' ? 'c79a80' : 'e8d3c4', .23, .034, .3, .5);
    // Cabelo prateado até o meio das costas e uma lua crescente
    F.osso(2); const y0 = h === 'campeao' ? .24 : h === 'cavaleiro' ? .06 : .05, z0 = h === 'sombra' ? -.13 : -.1; for (let i = -3; i < 4; i++) { F.cor(i % 2 ? 'dfe8f8' : 'c4d2ee'); F.curva(F.arco([[i * .03, y0, z0 + Math.abs(i) * .012], [i * .046, .0, -.17 + Math.abs(i) * .02], [i * .05, -.24, -.23 + Math.abs(i) * .014], [i * .036, -.52 + Math.abs(i) * .04, -.25]], 5), u => .042 * (1 - u * .82), 5); }
    const q = CAB[h]; F.cor('dcefff', .2, 2.2); F.em(0, q.y + (h === 'campeao' ? .1 : .06), q.z - .14, -.25); const A = []; for (let i = 0; i <= 10; i++) { const a = -2.5 + i * .5; A.push([Math.sin(a) * .1, -Math.cos(a) * .1, 0]); } F.curva(A, u => .003 + .019 * Math.sin(u * PI), 5); F.sai();
  } },
  anao: { esc: .87, tez: 'd99a74', cabelo: ['b8551e', 'd8762c'], faz(F, m, h) {
    // Barba trançada com anéis de ouro
    F.osso(2); const z = h === 'campeao' ? 0 : .025; F.cor('b8551e').lofa([[.125, .098, .06, 0, .078 + z], [.05, .135, .085, 0, .105 + z], [-.08, .13, .085, 0, .15 + z], [-.2, .085, .06, 0, .17 + z], [-.29, .045, .035, 0, .17 + z]], 9, { e: 2.3 }); F.cor('d8762c'); F.dois(s => { F.curva(F.arco([[s * .075, .07, .1 + z], [s * .13, -.06, .15 + z], [s * .1, -.24, .19 + z]], 4), u => .034 * (1 - u * .4), 6); F.curva([[s * .02, .112, .13 + z], [s * .07, .1, .15 + z], [s * .13, .13, .12 + z]], [.018, .02, .004], 5); }); F.cor(OURO, .95); F.dois(s => { F.em(s * .1, -.235, .19 + z); F.giro([[.03, -.016], [.03, .016]], 7, { t0: 0, t1: 0 }); F.sai(); }); F.em(0, -.27, .17 + z); F.giro([[.052, -.02], [.052, .02]], 8, { t0: 0, t1: 0 }); F.sai();
    // Pedra de runa nas costas
    F.osso(1); F.em(0, .2, -.27, .06); F.cor('6f7282').lofa([[-.24, .13, .045], [-.16, .175, .06], [.12, .18, .06], [.22, .13, .045]], 9, { e: 3.4 }); F.cor('ffb85a', 0, 2.6); F.em(0, 0, -.062); for (const [a, b, c, d] of [[0, .0, .016, .26], [.045, .06, .1, .016], [-.045, -.02, .1, .016]]) { F.em(a, b, 0, 0, 0, a ? Math.sign(a) * .6 : 0); F.caixa(c, d, .012, .003); F.sai(); } F.sai().sai(); F.cor('5a3a28'); F.dois(s => { F.em(s * .11, .22, -.03, 0, 0, s * .06); F.lofa([[-.22, .022, .17], [.19, .022, .17]], 8, { t0: 0, t1: 0 }); F.sai(); });
  } },
  minotauro: { esc: 1.07, poda: .7, tez: 'a86f4a', cabelo: ['3a2418', '5a3a24'], faz(F, m, h) {
    const q = CAB[h], y = h === 'campeao' ? .25 : q.y - .05; F.osso(2); F.dois(s => { F.cor(MARFIM); F.curva(F.arco([[s * q.r * .6, y, .0], [s * (q.r + .13), y - .01, .03], [s * (q.r + .23), y + .1, .07], [s * (q.r + .18), y + .29, .1]], 6), u => .056 * (1 - u * .9), 7); F.cor('3a2a22'); F.curva(F.arco([[s * (q.r + .232), y + .16, .085], [s * (q.r + .21), y + .24, .095], [s * (q.r + .178), y + .3, .102]], 3), u => .03 * (1 - u * .96), 6); F.cor('6a4430'); F.em(s * (q.r + .02), y - .085, -.02, 0, s * .4, s * -.35); F.chapa([[0, .03], [s * .13, .02], [s * .16, -.02], [s * .09, -.05], [0, -.03]], .026, .2); F.sai(); });
    F.osso(1); for (let i = 0; i < 20; i++) { const a = .5 + i / 19 * (TAU - 1); F.cor(i % 2 ? '3a2418' : '56371f'); tufo(F, [Math.sin(a) * .1, m.k * 1.0, Math.cos(a) * .1], [Math.sin(a) * .22, m.k * .7, Math.cos(a) * .2], .05, [0, .05, 0]); }
    const z = h === 'campeao' ? .15 : .165; F.osso(2).cor(OURO, .95); F.em(0, .1, z, .3); const A = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; A.push([Math.sin(a) * .026, Math.cos(a) * .026, 0]); } F.curva(A, .006, 5); F.sai();
  } },
  talorin: { semPano: 1, poda: .5, olho: '8fffe6', cabelo: ['e8fbf6', '5fc4b4'], faz(F, m, h) {
    const q = CAB[h]; F.osso(2); for (let i = 0; i < 7; i++) { const u = i / 6 - .5; F.cor(i % 2 ? '5fc4b4' : 'eafffa', 0, i % 2 ? .3 : 0); F.em(u * .13, q.y + .0 - Math.abs(u) * .05, q.z - .05, -1.0 - Math.abs(u) * .3, 0, u * -.9); F.chapa([[-.022, 0], [.022, 0], [.034, .17], [0, .3 - Math.abs(u) * .14], [-.034, .17]], .012, .15); F.sai(); }
    F.osso(1); for (let j = 0; j < 2; j++) for (let i = 0; i < 14; i++) { const a = (i + j * .5) / 14 * TAU; F.cor(i % 2 ? '7ad6c6' : 'eafffa'); F.em(Math.sin(a) * (.13 + j * .06), m.k * .96 - j * .06, Math.cos(a) * (.11 + j * .05), 0, a); F.em(0, 0, 0, .8 + j * .15); F.chapa([[0, .02], [.045, -.06], [0, -.16], [-.045, -.06]], .014, .2); F.sai().sai(); }
    F.dois(s => { F.osso(braco(s) + 1); for (let i = 0; i < 5; i++) { F.cor(i % 2 ? '5fc4b4' : 'eafffa'); F.em(s * .045, -.03 - i * .045, -.05, .5, s * .5); F.chapa([[-.03, .02], [.03, .02], [.028, -.1], [0, -.18 + i * .012], [-.028, -.1]], .012, .15); F.sai(); } });
  } },
  goblin: { esc: .88, poda: .6, tez: 'a9bf4c', olho: 'fff06a', cabelo: ['3c4a1c', '5a6a28'], faz(F, m, h) {
    orelhaLonga(F, h, 'a9bf4c', .33, .062, .16, .35); F.osso(2).cor('d98f7a'); F.dois(s => { F.em(s * CAB[h].lado * .95, .165, .004, 0, s * .35, s * .16); F.chapa([[s * .03, -.03], [s * .15, -.028], [s * .27, .004], [s * .15, .034], [s * .03, .03]], .012); F.sai(); });
    if (h !== 'cavaleiro') { F.cor('9ab044'); F.curva([[0, .16, .11], [0, .145, .18], [0, .118, .225]], [.03, .024, .008], 6); }
    // Óculos de solda na testa
    const y = h === 'campeao' ? .25 : h === 'cavaleiro' ? .24 : .27, z = h === 'campeao' ? .125 : h === 'cavaleiro' ? .142 : .15; F.dois(s => { F.em(s * .05, y, z, PI / 2 - .25); F.cor('8a5a2c', .8).giro([[.045, -.02], [.05, .02], [.04, .03]], 8, { t1: 0 }); F.cor('8ff0c0', .2, 1.4).giro([[.034, .012], [.034, .018]], 8); F.sai(); });
    // Mochila de sucata: caixa, panela, foguete, engrenagem e pavio
    F.osso(1); F.em(0, .2, -.29); F.cor('6b4a30'); F.caixa(.34, .36, .2, .04, .92); F.cor('3e2b1c'); for (const v of [-.08, .08]) { F.em(0, v, 0); F.caixa(.355, .035, .215, .01); F.sai(); } F.cor('8f96a6', .85); F.em(-.12, .24, 0, 0, 0, .35); F.lofa([[-.12, .05], [.14, .05], [.2, .02]], 8); F.sai(); F.cor('b0402c'); F.em(.1, .28, -.01, .1, 0, -.2); F.lofa([[-.14, .042], [.12, .042], [.22, .002]], 7); F.sai(); F.cor('c89a4a', .9); F.em(.02, .02, -.12, PI / 2); F.giro([[.09, -.014], [.09, .014]], 9); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; F.em(Math.sin(a) * .1, 0, Math.cos(a) * .1, 0, a); F.caixa(.026, .026, .03, .004); F.sai(); } F.sai(); F.cor('4a505e', .8); F.em(-.2, -.06, -.02, 0, 0, PI / 2); F.giro([[.09, -.03], [.11, .02], [.1, .03]], 9, { t1: 0 }); F.sai(); F.cor('ffb14a', 0, 3); F.em(.145, .5, -.03); F.bola(.02, .024, .02, 6, 4); F.sai().sai();
  } }
};

/* ───────── Armas sorteadas ─────────
   Um desenho de lâmina por arma, em três formas. q = { y0, y1, w largura, e espessura }. */
const pino = (F, x, y, z, r) => F.dois(s => { F.em(x, y, s * z); F.bola(r, r, r * .5, 6, 4); F.sai(); });
const FERRO = {
  dobra: { k: 1.45, aco: ['d9ccf5', .75], fio: 'a86bff', guarda: ['efe6ff', .5], cabo: '3a2a5c', mach: 'lua', lam(F, q) { // paredes dobradas: pedaços soltos presos por um fio de luz
    const n = 4, L = q.y1 - q.y0, h = L / n; for (let i = 0; i < n; i++) { const a = q.y0 + i * h, b = a + h * .9, d = (i % 2 ? -.18 : .18) * q.w, k = 1 - i * .1, w = q.w * .52 * k; F.cor(i % 2 ? 'b7a3e4' : 'e6dcfb', .75); if (i < n - 1) F.fio([[a, d - w, d + w * .7, q.e], [b, d - w * .86, d + w, q.e]]); else F.fio([[a, d - w, d + w, q.e], [q.y1, d - .002, d + .002, .003]]); }
    F.cor('a86bff', 0, 3.4).fio([[q.y0, -q.w * .07, q.w * .07, q.e * 1.3], [q.y1 - h * .4, -q.w * .05, q.w * .05, q.e * .9]]); } },
  trovao: { k: 1.55, aco: ['5c688a', .9], fio: 'ffe86b', guarda: ['ffe07a', .9], cabo: '232a44', mach: 'serra', lam(F, q) { // raio preso em aço
    const n = 8, L = q.y1 - q.y0, S = [], K = []; for (let i = 0; i <= n; i++) { const u = i / n, d = i === n ? 0 : (i % 2 ? 1 : -1) * q.w * .34 * (1 - u * .35), w = i === n ? .003 : q.w * .4 * (1 - u * .45); S.push([q.y0 + L * u, d - w, d + w, i === n ? .004 : q.e]); K.push([q.y0 + L * u * .97, d - w * .3, d + w * .3, i === n ? .004 : q.e * 1.35]); } F.cor('5c688a', .9).fio(S); F.cor('ffe86b', 0, 3.6).fio(K); } },
  inverno: { k: 1.3, aco: ['a9e2ff', .4, .3], fio: 'e8fbff', guarda: ['7fb8e0', .6], cabo: '24415c', mach: 'serra', lam(F, q) { // cristal com lascas
    const L = q.y1 - q.y0; F.cor('8fd4fa', .4, .28).fio([[q.y0, -q.w * .4, q.w * .42, q.e * 1.4], [q.y0 + L * .32, -q.w * .62, q.w * .54, q.e * 1.3], [q.y0 + L * .7, -q.w * .36, q.w * .5, q.e], [q.y1, -.003, .003, .004]]); F.cor('e8fbff', 0, 2).fio([[q.y0 + L * .04, -q.w * .1, q.w * .08, q.e * 1.7], [q.y0 + L * .72, -q.w * .05, q.w * .05, q.e * 1.1]]);
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = q.y0 + L * (.02 + i * .11), l = q.w * (1.05 - i * .1); F.cor(i % 2 ? 'c9f0ff' : '6fc4f2', .4, .4); F.em(s * q.w * .36, y, 0, 0, 0, s * -(.55 + (i % 3) * .14)); F.lofa([[-q.w * .1, q.w * .13, q.e * .6], [l * .45, q.w * .14, q.e * .55], [l, .002, .002]], 5); F.sai(); } } },
  brasa: { k: 1.45, aco: ['2c2428', .35], fio: 'ff6a20', guarda: ['5a3428', .5], cabo: '1c1416', mach: 'serra', lam(F, q) { // carvão rachado, brasa por dentro
    const n = 9, L = q.y1 - q.y0, S = [], K = []; for (let i = 0; i <= n; i++) { const u = i / n, fim = i === n, w = q.w * .5 * (1 - u * .3); S.push([q.y0 + L * u, fim ? -.003 : -w * (i % 2 ? .82 : 1), fim ? .003 : w * (i % 2 ? 1.22 : .84), fim ? .004 : q.e * 1.15]); K.push([q.y0 + L * u, fim ? -.001 : w * .5, fim ? .005 : w * (i % 2 ? 1.36 : .98), fim ? .003 : q.e * .5]); } F.cor('2c2428', .35).fio(S); F.cor('ff7a2e', 0, 2.8).fio(K);
    F.cor('ff6a20', 0, 3.4); for (let i = 0; i < 7; i++) { const y = q.y0 + L * (.07 + i * .115), k = i % 2 ? 1 : -1; F.em(-q.w * .1 + k * q.w * .1, y, 0, 0, 0, k * .7); F.caixa(q.w * .09, L * .1, q.e * 1.36, .002); F.sai(); } } },
  quebra: { aco: ['b0362c', .55], fio: 'ffd9d4', guarda: ['c89a4a', .9], cabo: '2c1a18', mach: 'bloco', lam(F, q) { // cutelo largo de ponta cega
    const L = q.y1 - q.y0; F.cor('a8342c', .5).fio([[q.y0, -q.w * .45, q.w * .4, q.e], [q.y0 + L * .1, -q.w * .72, q.w * .7, q.e * 1.5], [q.y1 - L * .06, -q.w * .8, q.w * .86, q.e * 1.5], [q.y1, -q.w * .62, q.w * .62, q.e]]); F.cor('dfe6f0', 1).fio([[q.y0 + L * .08, q.w * .42, q.w * .86, q.e * .9], [q.y1 - L * .05, q.w * .55, q.w * 1.04, q.e * .9], [q.y1 + L * .005, q.w * .5, q.w * .7, q.e * .6]]); F.cor(OURO, .95); for (const u of [.2, .48, .76]) pino(F, -q.w * .3, q.y0 + L * u, q.e * .62, q.w * .15); F.cor('ff6a5e', 0, 2).fio([[q.y0 + L * .14, -q.w * .02, q.w * .08, q.e * 1.62], [q.y1 - L * .1, 0, q.w * .1, q.e * 1.62]]); } },
  ligeira: { k: 1, aco: ['ffe6d4', 1], fio: 'ffc7a0', guarda: ['f0b088', .6], cabo: '7a4a34', mach: 'lua', lam(F, q) { // sabre fino com fita
    const S = curvaL(q.y0, q.y1, q.w * .56, -q.w * .95, q.e * .8, 10, (q.y1 - q.y0) * .16); F.cor('ffe6d4', 1).fio(S); F.cor('ff9a5e', 0, 1.8).fio(S.map(([y, a, b, e]) => [y, b - (b - a) * .22, b + .003, e * .5])); F.cor('ffb48a', 0, .4); for (const k of [-1, 1]) F.curva(F.arco([[0, q.y0 + .01, k * .012], [-q.w * .8, q.y0 - .05, k * .05], [-q.w * 1.1, q.y0 - .2, k * .07], [-q.w * 1.7, q.y0 - .3, k * .03]], 5), u => .015 * (1 - u * .6), 4); } },
  sereno: { aco: ['a6ddd2', .75], fio: '8fd0ff', guarda: ['6fb09c', .5], cabo: '2f5446', mach: 'lua', lam(F, q) { // folha com orvalho
    const L = q.y1 - q.y0; F.cor('8fcfbe', .7).fio([[q.y0, -q.w * .2, q.w * .2, q.e], [q.y0 + L * .22, -q.w * .52, q.w * .54, q.e * .9], [q.y0 + L * .5, -q.w * .56, q.w * .58, q.e * .8], [q.y0 + L * .82, -q.w * .24, q.w * .26, q.e * .6], [q.y1, -.003, .003, .003]]); F.cor('bfe8ff', 0, 1.8).fio([[q.y0, -q.w * .04, q.w * .04, q.e * 1.35], [q.y1 - L * .08, -.002, .002, q.e * .7]]); F.cor('dff4ff', .2, 1.6); for (let i = 0; i < 8; i++) { const u = .12 + i * .1, x = (i % 2 ? 1 : -1) * q.w * (.18 + (i % 3) * .09); pino(F, x, q.y0 + L * u, q.e * .42, q.w * (.05 + (i % 3) * .018)); } } },
  pavio: { aco: ['d9a441', .9], fio: 'ffb14a', guarda: ['f4e6c2', 0], cabo: 'd8c394', mach: 'bloco', lam(F, q) { // latão amarrado em corda, faísca na ponta
    const L = q.y1 - q.y0; F.cor('d9a441', .9).fio([[q.y0, -q.w * .36, q.w * .36, q.e * 1.1], [q.y0 + L * .8, -q.w * .44, q.w * .46, q.e], [q.y1, -.004, .004, .004]]); F.cor('efe0b4'); for (let i = 0; i < 6; i++) { F.em(0, q.y0 + L * (.06 + i * .075), 0, 0, 0, i % 2 ? .34 : -.34); F.caixa(q.w * .98, L * .02 + .008, q.e * 1.6, .004); F.sai(); } F.cor('fff0c8', 0, .5); for (let i = 0; i < 5; i++) { F.em((i - 2) * q.w * .24, q.y0 - .012 * (i % 2), 0); F.lofa([[.02, q.w * .13], [-.03 - (i % 3) * .025, q.w * .08]], 6); F.sai(); } F.cor('ffb14a', 0, 4); F.em(0, q.y1 + .012, 0); F.bola(q.w * .17, q.w * .26, q.w * .17, 6, 5); F.sai(); } },
  bocarra: { aco: ['4f9a62', .45], fio: 'e6ffea', guarda: ['3a6a48', .4], cabo: '24382a', mach: 'serra', lam(F, q) { // mandíbula
    const L = q.y1 - q.y0; F.cor('4f9a62', .45).fio([[q.y0, -q.w * .46, q.w * .3, q.e * 1.3], [q.y0 + L * .25, -q.w * .66, q.w * .42, q.e * 1.4], [q.y0 + L * .72, -q.w * .5, q.w * .5, q.e * 1.1], [q.y1, -.004, .004, .005]]); F.cor('b03a58', 0, .5).fio([[q.y0 + L * .08, q.w * .16, q.w * .4, q.e * 1.5], [q.y0 + L * .78, q.w * .16, q.w * .44, q.e * 1.2]]); F.cor('fbfff2'); const n = 8; for (let i = 0; i < n; i++) { const y = q.y0 + L * (.1 + i * .085); F.em(q.w * .38, y, 0, 0, 0, -PI / 2 + (i % 2 ? .12 : -.12)); F.lofa([[-.01, L * .03, q.e * .5], [q.w * (i % 2 ? .42 : .56), .002, .002]], 4); F.sai(); } F.cor('ffe86b', 0, 2.6); pino(F, -q.w * .18, q.y0 + L * .13, q.e * .64, q.w * .2); F.cor('14201a'); pino(F, -q.w * .18, q.y0 + L * .13, q.e * .76, q.w * .075); } },
  gato: { aco: ['efe8ff', .85], fio: 'd6c4ff', guarda: ['f6f0ff', .1], cabo: '6a5a94', mach: 'pata', lam(F, q) { // ponta de orelhas e almofadinhas
    const L = q.y1 - q.y0; F.cor('e9e0ff', .85).fio([[q.y0, -q.w * .42, q.w * .42, q.e], [q.y0 + L * .5, -q.w * .46, q.w * .5, q.e], [q.y1 - L * .13, -q.w * .5, q.w * .54, q.e * .9], [q.y1 - L * .06, -q.w * .5, q.w * .54, q.e * .8]]); F.dois(s => { F.em(s * q.w * .27, q.y1 - L * .075, 0, 0, 0, s * -.16); F.fio([[0, -q.w * .25, q.w * .25, q.e * .8], [L * .1, -.002, .002, .003]]); F.sai(); }); F.cor('c4acff', 0, 1.4).fio([[q.y0 + L * .28, -q.w * .05, q.w * .05, q.e * 1.3], [q.y1 - L * .14, -q.w * .05, q.w * .05, q.e * 1.15]]); F.cor('ff9ab8', 0, .5); pino(F, 0, q.y0 + L * .1, q.e * .54, q.w * .2); for (const [x, y] of [[-.26, .19], [-.09, .225], [.09, .225], [.26, .19]]) pino(F, x * q.w, q.y0 + L * y * .9, q.e * .54, q.w * .09); } }
};
const MACHADO = {
  lua: [[[.03, 1.0], [.13, .93], [.33, .82], [.4, 1.06], [.38, 1.3], [.27, 1.42], [.14, 1.24], [.03, 1.2]], [[.3, .87], [.385, .84], [.432, 1.06], [.41, 1.3], [.29, 1.44], [.365, 1.24], [.37, 1.05]]],
  serra: [[[.03, 1.0], [.16, .95], [.3, .8], [.33, .95], [.44, 1.0], [.37, 1.1], [.46, 1.22], [.34, 1.25], [.36, 1.42], [.18, 1.26], [.03, 1.2]], [[.34, .94], [.455, .99], [.4, 1.1], [.475, 1.22], [.36, 1.26], [.36, 1.1]]],
  bloco: [[[.03, .98], [.14, .9], [.36, .88], [.42, .96], [.42, 1.26], [.36, 1.34], [.14, 1.32], [.03, 1.24]], [[.37, .9], [.44, .95], [.44, 1.27], [.37, 1.32]]],
  pata: [[[.03, 1.0], [.12, .9], [.26, .87], [.38, .94], [.42, 1.1], [.38, 1.27], [.26, 1.34], [.12, 1.3], [.03, 1.2]], [[.34, .9], [.4, .95], [.45, 1.1], [.4, 1.27], [.34, 1.32], [.4, 1.1]]]
};
BT.ferro = (F, forma, id) => {
  if (id === 'classe') return BT.DACLASSE[forma](F);
  const A = FERRO[id]; if (forma === 'montante') {
    F.osso(13); cabo(F, -.4, .06, .024, [A.cabo], A.guarda); F.cor(...A.guarda).giro([[.02, -.48], [.044, -.45], [.04, -.4]], 8); F.em(0, .09, 0); F.cor(...A.guarda); F.dois(s => F.curva(F.arco([[s * .02, 0, 0], [s * .14, .01, 0], [s * .23, id === 'inverno' || id === 'trovao' ? .12 : .06, 0]], 4), u => .036 * (1 - u * .55), 6)); F.cor(A.fio, 0, 3); F.bola(.044, .044, .044, 7, 5); F.sai(); A.lam(F, { y0: .12, y1: 1.63, w: .155 * (A.k || 1.1), e: .046 }); if (id === 'gato') { F.cor(OURO, .95); F.em(0, -.53, 0); F.bola(.045, .045, .045, 8, 5); F.sai(); }
  } else if (forma === 'alabarda') {
    F.osso(13); cabo(F, -1.0, 1.06, .024, [A.cabo], null); F.cor(...A.guarda); for (const y of [-.98, -.3, .3, 1.02]) F.lofa([[y - .028, .034], [y + .028, .034]], 8); A.lam(F, { y0: 1.08, y1: 1.84, w: .11 * (A.k || 1.1), e: .037 }); const M = MACHADO[A.mach]; F.cor(...A.aco).chapa(M[0], .036, .16); F.cor(A.fio, 0, 2.6).chapa(M[1], .021);
    F.cor(...A.aco).chapa(A.mach === 'bloco' ? [[-.03, 1.0], [-.2, .98], [-.22, 1.24], [-.03, 1.22]] : [[-.03, 1.03], [-.24, 1.1], [-.31, 1.02], [-.25, 1.2], [-.03, 1.17]], .03, .15); F.cor(A.fio, 0, 3.4); F.em(0, 1.12, 0); F.bola(.044, .054, .044, 6, 4); F.sai();
    if (id === 'gato') { F.cor('ff9ab8', 0, .5); pino(F, .2, 1.06, .02, .06); for (const [x, y] of [[.32, 1.0], [.35, 1.1], [.33, 1.2], [.25, 1.26]]) pino(F, x, y, .02, .026); } if (id === 'bocarra') { F.cor('fbfff2'); for (let i = 0; i < 5; i++) { F.em(.4, .92 + i * .09, 0, 0, 0, -PI / 2); F.lofa([[-.02, .022, .014], [.085, .001, .001]], 4); F.sai(); } }
  } else for (const b of [13, 14]) {
    F.osso(b); cabo(F, -.12, .04, .018, [A.cabo], A.guarda); F.cor(...A.guarda).lofa([[.028, .052, .03], [.052, .052, .03]], 8);
    if (id === 'gato') { for (let k = -1; k < 2; k++) { F.em(0, 0, k * .034, k * -.05); F.cor('efe8ff', .85).fio(curvaL(.05, .66 - Math.abs(k) * .06, .046, -.2, .014, 7, .14)); F.sai(); } F.cor('ff9ab8', 0, .5); pino(F, 0, -.02, .02, .022); } else A.lam(F, { y0: .055, y1: .82, w: .094 * (A.k || 1.1), e: .02 });
  }
};
const FORMA = { campeao: 'montante', cavaleiro: 'alabarda', sombra: 'adagas' };

/* ───────── Moldes: assa e guarda cada combinação uma vez ───────── */
const guarda = (el, id, faz, cap) => {
  const L = el.moldes = el.moldes || []; if (el.tipos[id]) { const i = L.indexOf(id); if (i >= 0) { L.splice(i, 1); L.push(id); } return id; }
  // No máximo dezesseis na memória: sai o mais antigo que não está em cena.
  while (L.length > 15) { const i = L.findIndex(k => !el.tipos[k].k); if (i < 0) break; const k = L.splice(i, 1)[0], t = el.tipos[k]; el.cena.remove(t.m); t.g.dispose(); delete el.tipos[k]; }
  el.registra(id, faz(), cap); L.push(id); return id;
};
BT.molde = (el, heroi, povo, arma) => {
  const P = povo && povo !== 'humano' ? povo : '', A = arma || ''; if (!P && !A) return heroi;
  return guarda(el, heroi + '|' + P + '|' + A, () => { const t = BT.TIPOS[heroi], F = new BT.Forma(heroi.length * 31 + heroi.charCodeAt(0)), q = TR[P]; F.arma = A || null; if (q) { F.tez = q.tez; F.olho = q.olho; F.cabelo = q.cabelo; F.poda = q.poda; } t.f(F, t.m); F.arma = null; if (q && q.faz) q.faz(F, t.m, heroi); return F; }, 8);
};
// Arma solta no ar, para o altar.
BT.armaSolta = (el, heroi, id, M, M2, brilho) => {
  const k = guarda(el, 'ferro|' + heroi + '|' + id, () => { const F = new BT.Forma(7); BT.ferro(F, FORMA[heroi], id); return F; }, 2), o = el.poe(k, 0, 0, brilho || 1, .37, .5, .5, .5); if (o < 0) return; grava(el.dados, o + 13 * 12, M); grava(el.dados, o + 14 * 12, M2 || M);
};
const grava = (D, i, M) => { const e = M.elements; for (let k = 0; k < 3; k++) { D[i + k * 4] = e[k]; D[i + k * 4 + 1] = e[4 + k]; D[i + k * 4 + 2] = e[8 + k]; D[i + k * 4 + 3] = e[12 + k]; } };

/* ───────── Peças vivas: presas a um osso, com movimento próprio ───────── */
const E_ = new T.Euler(), M_ = new T.Matrix4(), O_ = new T.Matrix4(), Q_ = new T.Quaternion(), V_ = new T.Vector3(), S_ = new T.Vector3();
BT.preso = (el, prop, off, osso, x, y, z, rx, ry, rz, s, some, brilho) => {
  const o = el.poe(prop, 0, some || 0, brilho == null ? 1 : brilho, .37, .5, .5, .5); if (o < 0) return; const D = el.dados, i = off + osso * 12; O_.set(D[i], D[i + 1], D[i + 2], D[i + 3], D[i + 4], D[i + 5], D[i + 6], D[i + 7], D[i + 8], D[i + 9], D[i + 10], D[i + 11], 0, 0, 0, 1);
  M_.compose(V_.set(x, y, z), Q_.setFromEuler(E_.set(rx || 0, ry || 0, rz || 0, 'YXZ')), Array.isArray(s) ? S_.set(...s) : S_.setScalar(s || 1)); grava(D, o, O_.multiply(M_));
};
const asas = (el, B, nome, e, t, some, br, bate) => {
  const a = B.ab, f = Math.sin(t * mist(2.1, 13, a)) * mist(.05, .42, a) * (bate == null ? 1 : bate), v = Math.min(1, (e.vel || 0) / 7) * (1 - a);
  for (const s of [-1, 1]) BT.preso(el, nome + (s < 0 ? 'E' : 'D'), B.off, 1, s * .06, .34, -.16, -.12 + v * .3, s * (mist(.72, .18, a) + v * .4), s * (mist(.3, .34, a) + f - v * .3), .92, some, br);
};
const VIVAS = {
  kitsune(el, B, e, t, some) { const v = Math.min(1, (e.vel || 0) / 7), n = 5; for (let i = 0; i < n; i++) { const u = i - 2; BT.preso(el, 'cauda', B.off, 0, u * .02, .03, -.12, -1.95 + Math.abs(u) * .1 + Math.sin(t * 1.9 + i * 1.3) * .08 + v * .28 - B.ab * .3, u * mist(.4, .24, v) + Math.sin(t * 1.5 + i) * .1, 0, 1 - Math.abs(u) * .07, some); } },
  draconico(el, B, e, t, some) { const v = Math.min(1, (e.vel || 0) / 7); BT.preso(el, 'rabo', B.off, 0, 0, .02, -.1, -2.15 + v * .45, Math.sin(t * 1.5) * mist(.26, .14, v), 0, 1, some); },
  nefilim(el, B, e, t, some) { asas(el, B, 'asaLuz', e, t, some); BT.preso(el, 'halo', B.off, 2, 0, .47 + Math.sin(t * 1.4) * .012, -.05, -.22, t * .7, 0, 1, some); },
  talorin(el, B, e, t, some) { asas(el, B, 'asaPena', e, t, some); },
  minotauro(el, B, e, t, some) { BT.preso(el, 'rabicho', B.off, 0, 0, .02, -.12, -2.5 + Math.min(1, (e.vel || 0) / 7) * .7, Math.sin(t * 2.2) * .3, 0, 1, some); }
};
// Chamar logo depois de escrever os ossos do boneco.
BT.adorna = (el, B, e, t, dt, some) => { const f = B.povo && VIVAS[B.povo]; if (!f || B.off < 0) return; const a = e.ac, ab = e.alto > .1 || a && (a.k === 'povo' || a.k === 'esp' || a.k === 'esq') || e.abre ? 1 : 0; B.ab = (B.ab || 0) + (ab - (B.ab || 0)) * (1 - Math.exp(-(ab ? 12 : 4) * (dt || .016))); f(el, B, e, t, some || 0); };

const pena = (F, c, x, y, z, rz, l, w, br) => { F.cor(c, 0, br || 0); F.em(x, y, z, 0, 0, rz); F.chapa([[-w, .03], [w, .03], [w * 1.1, -l * .7], [w * .25, -l], [-w * .9, -l * .76]], .014, .12); F.sai(); };
const asa = (F, s, c, br, osso) => {
  F.cor(osso, 0, br * .6); F.curva(F.arco([[0, 0, 0], [s * .3, .24, 0], [s * .66, .34, 0], [s * 1.0, .2, 0]], 4), u => .045 * (1 - u * .7), 6);
  for (let i = 0; i < 9; i++) { const u = i / 8; pena(F, c[i % 2], s * (.08 + u * .93), .06 + Math.sin(u * 2.3) * .28, -.03 - (i % 2) * .014, s * (.08 + u * .95), .42 + u * .5, .06, br); }
  for (let i = 0; i < 7; i++) { const u = i / 6; pena(F, c[(i + 1) % 2], s * (.08 + u * .78), .12 + Math.sin(u * 2.3) * .27, -.004, s * (.06 + u * .75), .27 + u * .1, .055, br * .8); }
  for (let i = 0; i < 6; i++) { const u = i / 5; pena(F, c[2], s * (.08 + u * .7), .16 + Math.sin(u * 2.3) * .24, .02, s * (.04 + u * .6), .15, .045, br * .8); }
};
const P = BT.PROPS;
P.cauda = [24, F => { const q = F.arco([[0, 0, 0], [0, .3, -.02], [0, .62, .14], [0, .84, .46], [0, .8, .82]], 9); F.cor('f1e9ff'); F.curva(q.slice(0, 8), u => .03 + .085 * Math.sin(Math.min(1, u * .95) * PI * .8), 8, { liso: 1 }); F.cor('a86bff', 0, .75); F.curva(q.slice(7).concat([[0, .72, .92]]), [.078, .07, .046, .003], 8, { liso: 1 }); }];
P.rabo = [4, F => { const q = F.arco([[0, 0, 0], [0, .34, .0], [0, .72, .06], [0, 1.08, .26], [0, 1.28, .6]], 10), r = u => .105 * (1 - u * .9); F.cor('8a2618', .25); F.curva(q, r, 8); for (let i = 1; i < 10; i++) { const p = q[i], a = q[i - 1], b = Math.atan2(p[2] - a[2], p[1] - a[1]), k = r(i / 10); F.cor(i % 2 ? '3a1a18' : 'ffb14a', .3, i % 2 ? 0 : .4); F.em(0, p[1], p[2], b); F.em(0, 0, k * .7, 1.1); F.lofa([[-.02, k * .34, k * .6], [.05 + k * .9, .002, .002]], 4); F.sai().sai(); } const p = q[10]; F.cor('ff7a2e', .3, 1.4); F.em(0, p[1], p[2], 1.2); F.chapa([[0, -.04], [.08, .05], [0, .2], [-.08, .05]], .03, .2); F.sai(); }];
P.rabicho = [4, F => { const q = F.arco([[0, 0, 0], [0, .3, .02], [0, .58, .08], [0, .78, .02]], 7); F.cor('6a4430'); F.curva(q, u => .026 * (1 - u * .3), 6); F.cor('2e1d14'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; tufo(F, [Math.sin(a) * .012, .74, .03 + Math.cos(a) * .012], [Math.sin(a) * .06, .98, .0 + Math.cos(a) * .05], .035); } }];
P.halo = [4, F => { const A = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; A.push([Math.sin(a) * .17, 0, Math.cos(a) * .17]); } F.cor('ffe9a0', 0, 3.2); F.curva(A, .013, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; F.em(Math.sin(a) * .205, 0, Math.cos(a) * .205, PI / 2, 0, 0); F.em(0, 0, 0, 0, 0, -a); F.chapa([[-.01, -.015], [.01, -.015], [0, .045]], .008); F.sai().sai(); } }];
for (const [k, s] of [['E', -1], ['D', 1]]) { P['asaLuz' + k] = [4, F => asa(F, s, ['fff4cc', 'ffe6a0', 'fffdf0'], .85, 'ffe08a')]; P['asaPena' + k] = [4, F => asa(F, s, ['eafffa', '5fc4b4', '2f8f86'], 0, '3f7f78')]; }
P.morcego = [44, F => { F.cor('1e0c18', 0, .1); F.bola(.05, .045, .09, 6, 4); F.dois(s => { F.em(s * .025, .04, .06); F.lofa([[0, .016, .01], [.05, .001, .001]], 4); F.sai(); F.cor('ff3d5e', 0, 3); F.em(s * .02, .008, .085); F.bola(.008, .008, .006, 4, 3); F.sai(); F.cor('4a0d1e', 0, .16); F.em(s * .03, 0, 0, PI / 2, 0, 0); F.em(0, 0, 0, 0, s * -.62, 0); F.chapa([[0, .06], [s * .16, .1], [s * .34, .05], [s * .3, -.03], [s * .22, .0], [s * .17, -.07], [s * .1, -.02], [0, -.06]], .008); F.sai().sai(); F.cor('1e0c18', 0, .1); }); }];
P.bomba = [12, F => { F.cor('3a3f4c', .7); F.bola(.15, .15, .15, 9, 6, { liso: 0 }); F.cor('c89a4a', .9); F.giro([[.156, -.018], [.156, .018]], 10, { t0: 0, t1: 0 }); F.em(0, .15, 0); F.giro([[.045, -.02], [.04, .035]], 7); F.sai(); F.cor('e8d8a8'); F.curva([[0, .18, 0], [.03, .24, 0], [.07, .27, .01]], .012, 5); F.cor('ffb14a', 0, 4); F.em(.08, .285, .01); F.bola(.032, .032, .032, 5, 4); F.sai(); }];
P.rocha = [14, F => { F.cor('8a7a68'); F.bola(.17, .13, .15, 6, 4, { liso: 0 }); F.cor('a8967e'); F.em(.05, .05, .02, .3, .5, .2); F.caixa(.14, .1, .12, .03); F.sai(); F.cor('ffb85a', 0, 2.4); F.em(0, 0, .135); F.caixa(.022, .09, .02, .003); F.em(.026, .012, 0, 0, 0, .7); F.caixa(.05, .016, .02, .003); F.sai().sai(); }];
})(typeof window !== 'undefined' ? window : globalThis);
