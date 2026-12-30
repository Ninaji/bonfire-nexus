// Som: base sintetizada e detalhes de 10c-centelhas. Percussão, cordas e metais são calculados uma vez e guardados; a música se monta em camadas conforme a luta.
(function (G) {
'use strict';
const BT = G.BT, { lim, mist } = BT, TAU = Math.PI * 2, exp = Math.exp, sen = Math.sin, rnd = Math.random, R = () => rnd() * 2 - 1;

/* ───────── Matéria-prima ───────── */
let SR = 44100;
// Filtro de estado variável: lo 0, banda 1, hi 2. fc pode ser função do tempo.
const filtra = (d, fc, q, k) => { let lo = 0, ba = 0; const fun = typeof fc === 'function'; let f = fun ? 0 : 2 * sen(Math.PI * Math.min(.16, fc / SR)); for (let i = 0; i < d.length; i++) { if (fun && !(i & 15)) f = 2 * sen(Math.PI * Math.min(.16, fc(i / SR) / SR)); const hi = d[i] - lo - q * ba; ba += f * hi; lo += f * ba; d[i] = k === 0 ? lo : k === 1 ? ba : hi; } return d; };
const ruido = (n, env) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = R() * (env ? env(i / SR) : 1); return d; };
const soma = (d, e, g) => { for (let i = 0; i < d.length && i < e.length; i++) d[i] += e[i] * g; return d; };
const parciais = (n, L, g) => { const d = new Float32Array(n); for (const [f, a, k, fa] of L) { const w = TAU * f / SR, o = fa == null ? rnd() * 6 : fa; for (let i = 0; i < n; i++) d[i] += sen(w * i + o) * a * exp(-k * i / SR); } if (g) for (let i = 0; i < n; i++) d[i] *= g; return d; };
const aperta = (d, k) => { for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k); return d; };
const nivela = (d, v) => { let m = 1e-5; for (let i = 0; i < d.length; i++) { if (!isFinite(d[i])) d[i] = 0; m = Math.max(m, Math.abs(d[i])); } const n = d.length, c = Math.min(n, SR * .012 | 0); for (let i = 0; i < n; i++) d[i] *= v / m * (i > n - c ? (n - i) / c : 1); return d; };
// Corda dedilhada (Karplus-Strong afinada), com palheta, abafamento e um leve zumbido.
const corda = (n, f, o) => {
  const P = SR / f - .5, N = Math.max(2, Math.floor(P)), fr = P - N, c = (1 - fr) / (1 + fr), L = new Float32Array(N), d = new Float32Array(n); let z = 0; const br = o.br == null ? .5 : o.br;
  for (let i = 0; i < N; i++) { z += (R() - z) * br; L[i] = z; } const pk = Math.max(1, N * (o.pos || .13) | 0), M = L.slice(); let me = 0; for (let i = 0; i < N; i++) { L[i] = M[i] - M[(i + pk) % N] * .92; me += L[i] / N; } for (let i = 0; i < N; i++) L[i] -= me;
  const g = Math.pow(.001, 1 / (f * (o.dur || 1.6))), s = o.s == null ? .5 : o.s; let p = 0, ax = 0, ay = 0, ant = 0;
  for (let i = 0; i < n; i++) { const a = L[p], v = (a * (1 - s) + ant * s) * g; ant = a; const y = c * v + ax - c * ay; ax = v; ay = y; let w = y; if (o.zumbe) w -= o.zumbe * (Math.max(0, y - .34) - Math.max(0, -y - .4)) * .5; L[p] = w; d[i] = a; p = p + 1 === N ? 0 : p + 1; } return d;
};
const S_ = t => t * SR | 0;
const taiko = (f, dur, pele, g) => { const n = S_(dur), d = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / SR, q = f * (1 + .75 * exp(-t * 30)); a += q / SR; b += q * 1.594 / SR; d[i] = sen(TAU * a) * exp(-t * g) + sen(TAU * b) * .35 * exp(-t * g * 1.9); } soma(d, filtra(ruido(n, t => exp(-t * 60)), 1100, .8, 0), pele); return nivela(aperta(d, 1.5), .95); };
const sopro = (dur, f0, f1, f2, q, pot) => { const n = S_(dur), d = ruido(n); filtra(d, t => { const u = t / dur; return u < .45 ? mist(f0, f1, u / .45) : mist(f1, f2, (u - .45) / .55); }, q, 1); for (let i = 0; i < n; i++) d[i] *= Math.pow(sen(Math.PI * Math.pow(i / n, .8)), pot || 1.6); return d; };

/* ───────── Receitas: cada nome vira de 1 a 4 variações ───────── */
const FAZ = {
  uiA: [2, i => nivela(soma(corda(S_(.35), 587 * (1 + i * .12), { br: .7, dur: .4 }), ruido(S_(.02), t => exp(-t * 300)), .3), .5)],
  uiB: [1, () => nivela(soma(corda(S_(.8), 880, { br: .75, dur: .9 }), corda(S_(.8), 1318, { br: .6, dur: .8 }), .7), .6)],
  uiC: [1, () => nivela(corda(S_(.4), 392, { br: .5, dur: .35 }), .5)],
  corteG: [3, i => { const d = sopro(.3 + i * .02, 260, 1500 + i * 180, 420, .55, 1.5); return nivela(soma(d, parciais(d.length, [[2350, .05, 16], [3480, .04, 20]]), .7), .8); }],
  corteM: [3, i => { const d = sopro(.27, 420, 2300 + i * 220, 620, .5, 1.6); return nivela(soma(d, parciais(d.length, [[2950, .06, 14], [4420, .05, 17], [5900, .02, 20]]), .9), .75); }],
  corteP: [4, i => { const d = sopro(.15 + i * .012, 900, 4200 + i * 300, 1500, .5, 1.5); return nivela(soma(d, parciais(d.length, [[5200, .05, 26], [6700, .03, 30]]), .8), .62); }],
  corteF: [2, i => { const d = sopro(.42, 180, 1250 + i * 150, 260, .6, 1.3); soma(d, sopro(.42, 90, 420, 120, .8, 1.2), .8); return nivela(aperta(d, 1.4), .95); }],
  acerto: [5, i => { const n = S_(.2), d = filtra(ruido(n, t => exp(-t * 62)), 3400 + i * 520, .7, 0); soma(d, filtra(ruido(n, t => exp(-t * 120)), 5200 + i * 500, .6, 1), 1.5); let a = 0; for (let k = 0; k < n; k++) { const t = k / SR; a += (82 + 130 * exp(-t * 46)) / SR; d[k] = d[k] * 1.3 + sen(TAU * a) * exp(-t * 26) * .62; } soma(d, parciais(n, [[640 + i * 60, .3, 60], [1130 + i * 90, .22, 70], [1870, .14, 80]]), 1); return nivela(aperta(d, 2.2), .85); }],
  acertoP: [3, i => { const n = S_(.42), d = filtra(ruido(n, t => exp(-t * 30)), 2900, .6, 0); soma(d, filtra(ruido(n, t => exp(-t * 85)), 4600, .6, 1), 1.6); let a = 0; for (let k = 0; k < n; k++) { const t = k / SR; a += (54 + 160 * exp(-t * 28)) / SR; d[k] = d[k] * 1.2 + sen(TAU * a) * exp(-t * 12) * .95; } soma(d, parciais(n, [[510 + i * 70, .25, 34], [930, .2, 40], [2240, .12, 44]]), 1); return nivela(aperta(d, 2.4), 1); }],
  metal: [4, i => { const b = 760 + i * 95; return nivela(soma(parciais(S_(.5), [[b, .5, 15], [b * 1.72, .5, 18], [b * 2.63, .42, 22], [b * 3.9, .3, 27], [b * 5.3, .22, 34]]), ruido(S_(.03), t => exp(-t * 160)), .7), .7); }],
  aparo: [2, i => { const b = 1040 + i * 120; return nivela(soma(parciais(S_(1.5), [[b, .6, 3.6], [b * 1.503, .5, 4.2], [b * 2.76, .5, 5.5], [b * 4.07, .3, 8], [b * 5.4, .24, 11], [b * .5, .3, 6]]), filtra(ruido(S_(.08), t => exp(-t * 70)), 5200, .5, 0), 1.1), .95); }],
  ko: [4, i => { const n = S_(.5), d = sopro(.5, 1400 + i * 200, 700, 240, .8, .7), w = 34 + i * 6; for (let k = 0; k < n; k++) d[k] *= .55 + .45 * sen(TAU * w * k / SR + sen(k / SR * 40) * 2); const t_ = taiko(74 + i * 7, .28, .35, 16); return nivela(soma(d, t_, .9), .62); }],
  sumiu: [2, () => { const n = S_(.32), d = sopro(.32, 2600, 4400, 3000, .7, 1.2); for (let k = 0; k < n; k++) d[k] *= .5 + .5 * sen(TAU * 44 * k / SR); return nivela(d, .22); }],
  jarro: [3, i => { const n = S_(.5), d = new Float32Array(n); for (let k = 0; k < 13; k++) { const o = S_(k ? rnd() * .16 : 0), f = entre(700, 3100), q = parciais(S_(.12), [[f, .5, 60], [f * 1.61, .3, 80]]); for (let j = 0; j < q.length && o + j < n; j++) d[o + j] += q[j] * (k ? .6 : 1.4); } soma(d, filtra(ruido(n, t => exp(-t * 34)), 3200, .6, 0), .7); return nivela(aperta(d, 1.5), .72); }],
  esquiva: [2, i => nivela(sopro(.26, 2600, 1500, 320 + i * 60, .55, 1.1), .6)],
  perfeita: [1, () => { const n = S_(1.1), d = parciais(n, [[587, .3, 2.6], [880, .3, 2.8], [1174, .26, 3], [1760, .2, 4], [2349, .14, 5]]); for (let k = 0; k < n; k++) d[k] *= 1 - exp(-k / SR * 9); soma(d, taiko(44, .9, .1, 4.5), .9); soma(d, sopro(.8, 400, 5200, 900, .5, 1), .35); return nivela(d, .85); }],
  fogo: [3, i => { const n = S_(.95), d = filtra(ruido(n), t => 420 + 3300 * exp(-t * 4.6), .8, 0); let c = 0; for (let k = 0; k < n; k++) { const t = k / SR; c += (R() - c) * .003; d[k] *= (1 - exp(-t * 46)) * exp(-t * 3.7) * (1 + c * 26); } soma(d, taiko(52 + i * 6, .7, .4, 7), .8); return nivela(aperta(d, 1.9), .9); }],
  gelo: [3, i => { const n = S_(1.0), d = new Float32Array(n); for (let k = 0; k < 20; k++) { const o = S_(k < 5 ? k * .006 : rnd() * .3), f = entre(1900, 6400), q = parciais(S_(.42), [[f, .32, 11], [f * 1.52, .15, 16]]); for (let j = 0; j < q.length && o + j < n; j++) d[o + j] += q[j]; } soma(d, filtra(ruido(n, t => exp(-t * 17)), 5400, .5, 0), .5); soma(d, taiko(60 + i * 8, .5, .3, 9), .75); return nivela(d, .74); }],
  sombra: [2, i => { const n = S_(.6), d = sopro(.6, 300, 2100, 180 + i * 40, .35, .8); let a = 0; for (let k = 0; k < n; k++) { const t = k / SR; a += (210 - 150 * t / .6) / SR; d[k] = d[k] * .9 + sen(TAU * a + sen(TAU * a * .5) * 2) * .24 * exp(-t * 5); } return nivela(aperta(d, 1.5), .78); }],
  explosao: [2, i => { const n = S_(1.7), d = filtra(ruido(n), t => 170 + 4600 * exp(-t * 6.4), .9, 0); let a = 0; for (let k = 0; k < n; k++) { const t = k / SR; a += (43 + 110 * exp(-t * 11)) / SR; d[k] = d[k] * exp(-t * 3) * 1.6 + sen(TAU * a) * exp(-t * 3.6) * .95; } return nivela(aperta(d, 2.3), 1); }],
  carga: [1, () => { const n = S_(1.25), d = filtra(ruido(n), t => 300 + 5200 * Math.pow(t / 1.25, 2.4), .3, 1); let a = 0, b = 0; for (let k = 0; k < n; k++) { const u = k / n; a += (90 + 420 * u * u) / SR; b += (135 + 630 * u * u) / SR; d[k] = (d[k] * .8 + sen(TAU * a) * .35 + sen(TAU * b) * .25) * u * u; } return nivela(aperta(d, 1.6), .85); }],
  raio: [2, () => { const n = S_(1.2), d = ruido(n); for (let k = 0; k < n; k++) { const t = k / SR; d[k] *= exp(-t * 5) * (t < .05 ? 1 : .55 + .45 * Math.sign(sen(t * 190 + sen(t * 61) * 5))); } filtra(d, t => 420 + 5600 * exp(-t * 13), .7, 0); return nivela(aperta(d, 2.6), .82); }],
  aviso: [2, i => { const n = S_(.3), d = parciais(n, [[820 + i * 60, .5, 26], [1330, .35, 34], [2210, .2, 44]]); soma(d, ruido(S_(.015), t => exp(-t * 260)), .6); return nivela(d, .6); }],
  roxo: [1, () => { const n = S_(.75), d = new Float32Array(n); let a = 0; for (let k = 0; k < n; k++) { const u = k / n; a += (64 + 40 * u) / SR; const w = a % 1 * 2 - 1; d[k] = (w * .5 + sen(TAU * a * 3.02) * .3) * Math.pow(u, .7) * (1 - Math.pow(u, 9)); } filtra(d, t => 260 + 1900 * t, .4, 0); return nivela(aperta(d, 1.8), .72); }],
  ferido: [3, i => { const d = taiko(64 + i * 9, .36, 1.2, 12); soma(d, parciais(d.length, [[430, .4, 26], [690, .3, 30]]), .7); soma(d, filtra(ruido(d.length, t => exp(-t * 26)), 1500, .7, 0), .8); return nivela(aperta(d, 1.8), .95); }],
  pega: [3, i => nivela(soma(corda(S_(.5), [1174, 1318, 1568][i], { br: .8, dur: .5 }), parciais(S_(.3), [[2348 + i * 280, .3, 14]]), .6), .34)],
  cura: [1, () => { const n = S_(1), d = new Float32Array(n); [587, 784, 880, 1174].forEach((f, i) => { const q = corda(S_(.7), f, { br: .6, dur: .8 }), o = S_(i * .07); for (let j = 0; j < q.length && o + j < n; j++) d[o + j] += q[j]; }); return nivela(d, .55); }],
  gongo: [2, i => { const b = 98 - i * 16, L = []; for (let k = 0; k < 22; k++) { const m = 1 + k * .63 + (k * k % 7) * .043; L.push([b * m, .6 / (1 + k * .28), 1.0 + k * .16], [b * m * 1.004, .34 / (1 + k * .28), 1.1 + k * .17]); } const d = parciais(S_(4.2), L); for (let k = 0; k < d.length; k++) d[k] *= 1 - .55 * exp(-k / SR * 11); soma(d, taiko(50, .6, .5, 8), 3); return nivela(aperta(d, .8), .9); }],
  sino: [2, i => { const b = i ? 659 : 523; return nivela(parciais(S_(3), [[b, .5, 1.5], [b * 2.003, .4, 2], [b * 2.76, .28, 2.8], [b * 4.1, .18, 4], [b * 5.42, .14, 5.5], [b * .5, .3, 1.4]]), .6); }],
  bloco: [2, i => nivela(parciais(S_(.16), [[1850 + i * 260, .7, 46], [2790 + i * 330, .5, 56], [4300, .2, 80]]), .8)],
  don: [2, i => taiko(60 + i * 5, .9, 1.5, 5.6)], doko: [2, i => taiko(96 + i * 9, .5, 1.3, 9)], ka: [2, i => nivela(parciais(S_(.12), [[1180 + i * 120, .7, 58], [1960, .4, 66], [410, .4, 60]]), .6)],
  bumbo: [1, () => { const n = S_(.26), d = new Float32Array(n); let a = 0; for (let k = 0; k < n; k++) { const t = k / SR; a += (47 + 150 * exp(-t * 44)) / SR; d[k] = sen(TAU * a) * exp(-t * 13) + (t < .006 ? R() * .5 : 0); } return nivela(aperta(d, 1.8), .95); }],
  caixa: [2, i => { const n = S_(.24), d = filtra(ruido(n, t => exp(-t * 19)), 1500, .8, 2); soma(d, parciais(n, [[196 + i * 6, .8, 24], [331, .5, 28]]), 1); return nivela(aperta(d, 1.6), .75); }],
  prato: [1, () => nivela(filtra(ruido(S_(.07), t => exp(-t * 60)), 6900, .6, 2), .3)],
  forja: [2, i => { const b = 1480 + i * 140; return nivela(parciais(S_(1.1), [[b, .6, 6], [b * 1.41, .5, 7], [b * 2.23, .4, 9], [b * 3.7, .3, 13]]), .5); }],
  passoP: [4, i => nivela(filtra(ruido(S_(.09), t => exp(-t * 60)), 700 + i * 130, .8, 0), .5)], passoM: [4, i => nivela(soma(parciais(S_(.12), [[170 + i * 22, .7, 40], [410, .3, 55]]), filtra(ruido(S_(.05), t => exp(-t * 90)), 1500, .8, 0), .5), .5)],
  estala: [5, i => { const n = S_(.06), d = ruido(n, t => exp(-t * (150 + i * 50))); return nivela(filtra(d, 1500 + i * 700, .5, 1), .5); }]
};
function entre(a, b) { return a + (b - a) * rnd(); }

/* ───────── Música ─────────
   Escala miyako-bushi em ré. Cada letra é um grau; '-' é silêncio; o acorde é a raiz da guitarra em semitons. */
const ESC = [0, 1, 5, 7, 8, 12, 13, 17, 19, 20, 24, 25, 29], HZ = s => 73.42 * Math.pow(2, s / 12), g = c => c === '-' ? -1 : parseInt(c, 16);
const TEMAS = {
  luta: { vol: .42, bpm: 150, ac: [0, 0, -4, -2, 0, 1, -2, -5],
    sh: ['0505450535054323', '050545065-4-3-2-', '0303230343032101', '032345435-565---', '0535053504320123', '6-5-4-6-5-4-3-4-', '3-3-4-3-2-3-4-5-', '5-------4-5-6-5-'],
    fl: ['8-------7---8---', 'a-----9-8-------', '7---8---7---5---', '5---------------', '8---9---a-------', 'b---a---9---8---', '7-----8-7-5-4---', '5---------------'],
    tk: ['D--dD-d-D--dD-kk', 'D-dDo-d-D-dDo-oo'], bu: 'x--x--x---x-x---', cx: '----x-------x---' },
  oficial: { vol: .42, bpm: 158, ac: [0, 0, 1, 0, -4, -2, 1, 0],
    sh: ['0-05-0-06-0-05-4', '0-05-0-06-565432', '1-16-1-18-1-16-5', '0-05-01234543210', '4545454565656565', '5656565687878787', '8765876587658765', '5-5-5---5-5-5---'],
    fl: ['a---------9-8---', '9-----8-7-------', 'b---------a-9---', 'a---------------', 'a---9---8---7---', '8---7---5-------', '9---a---b---a---', 'a---------------'],
    tk: ['DoDoD-DoDoDoD-kk', 'D-DoD-DoDDDDoooo'], bu: 'x-xxx-x-x-xxx-xx', cx: '----x-------x-x-' },
  chefe: { vol: .44, bpm: 164, ac: [0, 0, 1, 1, -2, -2, -4, 1],
    sh: ['0-0-0606-0-05050', '0-0-060654321012', '1-1-1818-1-16161', '1-1-187654565-5-', '3-3-3838-3-37373', '8-7-6-5-4-3-2-1-', '4a4a49494848474a', '6-6-6-6-65432101'],
    fl: ['a-----b-a---9---', '8---------------', 'b-----c-b---a---', '9---------------', 'a---9---8---7---', '8-----7-5-------', 'b---a---b---c---', 'c---b-----------'],
    tk: ['DDoDDoDDDDoDDoDD', 'D-DDo-DDDDDDoooo'], bu: 'xxx-xxx-xxx-xxxx', cx: '----x-------x-xx' },
  calmo: { vol: 1.7, bpm: 72, ac: [0, -4, -2, 0], ko: ['0---3---5---7---', '1---4---6-------', '2---5---7---8---', '5-------3-------', '0---3---5---8---', '9---8---6-------', '7---5---3---2---', '0---------------'], fl: ['----------------', '8-------a-------', '9---8---7-------', '----------------', 'a-----------9---', '8---7---5-------', '7-------8-------', '5---------------'] },
  tenso: { vol: 1.2, bpm: 84, ac: [0, 0, 1, 0], ko: ['0-------------1-', '----------------', '1---------0-----', '------------3---'], fl: ['----------------', '----------------', '5-----------6---', '5---------------'], tk: ['D---------d-D---', 'D-----------k-k-'] }
};

// Raiz do acorde: usa a gravação mais próxima e corrige a altura na velocidade.
const RAIZES = [-5, -4, -2, 0, 1], raiz = r => { const b = RAIZES.reduce((a, q) => Math.abs(q - r) < Math.abs(a - r) ? q : a); return [b, b === r ? 1 : Math.pow(2, (r - b) / 12)]; };
BT.REPERTORIO = {}; // id da expedição → { temas, troca(k), ev, fundo, faz*(som), quadro(som, dt) }

BT.Som = class {
  constructor(pf, ctx) { this.pf = pf; this.b = {}; this.ult = {}; this.est = 'calmo'; this.temas = TEMAS; this.lu = null; this.vai = null; this.int = 0; this.alvo = 0; this.passo = 0; this.barra = 0; this.prox = 0; this.ouv = { x: 0, z: 0, yaw: 0 }; this.mudo = false; if (ctx) this.monta(ctx); }
  // O navegador só deixa tocar depois de um clique ou tecla.
  liga() { this.acordado = true; if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; } const A = G.AudioContext || G.webkitAudioContext; if (!A) return; try { this.monta(new A({ latencyHint: 'interactive' })); } catch (e) { this.ctx = null; } }
  monta(c) {
    this.ctx = c; SR = c.sampleRate; const gn = v => { const q = c.createGain(); q.gain.value = v; return q; }, aperto = (lim_, joelho, raz, at, re) => { const k = c.createDynamicsCompressor(); k.threshold.value = lim_; k.knee.value = joelho; k.ratio.value = raz; k.attack.value = at; k.release.value = re; return k; }, filtro = (tp, f, q, db) => { const k = c.createBiquadFilter(); k.type = tp; k.frequency.value = f; if (q) k.Q.value = q; if (db) k.gain.value = db; return k; }, liga = (...L) => { for (let i = 1; i < L.length; i++) L[i - 1].connect(L[i]); return L[0]; };
    const teto = c.createWaveShaper(), cv_ = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const u = (i / 1024 - 1) * 2, a = Math.abs(u); cv_[i] = Math.sign(u) * (a < .7 ? a : .7 + .26 * Math.tanh((a - .7) / .26)); } teto.curve = cv_; teto.oversample = '2x';
    this.mestre = liga(gn(.8), filtro('highpass', 34, .7), aperto(-20, 14, 3, .006, .2), gn(.72), aperto(-6, 2, 18, .001, .09), gn(.43), teto, c.destination);
    // Os golpes perdem o excesso de grave e ganham presença, para aparecerem em caixa pequena.
    this.fx = gn(0); this.mu = gn(0); this.du = gn(1); liga(this.fx, filtro('highpass', 46, .7), filtro('lowshelf', 130, 0, -5), filtro('highshelf', 2200, 0, 4.5), this.mestre); liga(this.mu, this.du, filtro('highpass', 40, .7), filtro('lowshelf', 120, 0, -8), filtro('highshelf', 2600, 0, 2.5), this.mestre);
    const n = S_(2.3), ir = c.createBuffer(2, n, SR); for (let h = 0; h < 2; h++) { const d = ir.getChannelData(h); let z = 0; for (let i = 0; i < n; i++) { const t = i / SR, a = .55 * exp(-t * 1.6) + .06; z += (R() - z) * a; d[i] = z * exp(-t * 2.7) * (1 - exp(-t * 160)); } } const cv = this.rev = c.createConvolver(); cv.buffer = ir; const rf = gn(1.1); cv.connect(rf); rf.connect(this.mestre); this.rf = gn(1); this.rm = gn(1); this.rf.connect(cv); this.rm.connect(cv);
    this.cab = c.createBiquadFilter(); this.cab.type = 'lowpass'; this.cab.frequency.value = 3900; this.cab.connect(this.mu); this.pads = []; this.ajusta(); this.fila = this.faz(); this.prox = c.currentTime + .1;
    if (BT.Centelhas) this.detalhes = new BT.Centelhas(this);
    if (BT.gravacoes) this.banco = BT.gravacoes(this, c);
  }
  // Durante a carga: calcula tudo antes do primeiro clique, com o som ainda adormecido.
  prepara() { if (this.ctx) return; const A = G.AudioContext || G.webkitAudioContext; if (!A) return; try { this.monta(new A({ latencyHint: 'interactive' })); } catch (e) { this.ctx = null; } }
  // Outra expedição, outro repertório: temas, instrumentos e sons próprios. Os que faltam são calculados aos poucos.
  lugar(id, tema) {
    const L = id && BT.REPERTORIO[id] || null; if (L !== this.lu) { this.lu = L; this.temas = L ? Object.assign({}, TEMAS, L.temas) : TEMAS; }
    if (L && this.ctx && !L.prontos.has(this.ctx)) { L.prontos.add(this.ctx); const a = this.fila, b = L.faz(this); this.fila = (function* () { if (a) yield* a; yield* b; })(); }
    this.tema = tema || null; this.fundo(L && L.fundo[tema]);
  }
  // Som de fundo que não para: cachoeira, água corrente. O laço troca de volume com suavidade.
  fundo(q) { if (!this.ctx) return; this.querFundo = q || null; const c = this.ctx, t = c.currentTime, L = (this.amostras && this.mistura("cachoeira")) || this.b.cachoeira, f = this.fun; if (q && !f && L) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = L[0]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.fx); s.start(); this.fun = { s, g }; } const n = this.fun; if (n) { n.g.gain.setTargetAtTime(q ? q[0] : 0, t, .8); if (q) n.s.playbackRate.setTargetAtTime(q[1], t, .4); else { try { n.s.stop(t + 5); } catch (e) { /* já parou */ } this.fun = null; } } }
  passoDeFila(ms) { if (!this.fila) return false; const t0 = performance.now(); while (performance.now() - t0 < ms) if (this.fila.next().done) { this.fila = null; return false; } return true; }
  dorme(s) { if (!this.ctx) return; (s ? this.ctx.suspend() : this.acordado ? this.ctx.resume() : Promise.resolve()).catch(() => {}); }
  ajusta() { if (!this.ctx) return; const t = this.ctx.currentTime, v = this.mudo ? 0 : 1; this.fx.gain.setTargetAtTime(this.pf.som * .9 * v, t, .03); this.rf.gain.setTargetAtTime(this.pf.som * v, t, .03); this.mu.gain.setTargetAtTime(this.pf.musica * .62 * v, t, .05); this.rm.gain.setTargetAtTime(this.pf.musica * .62 * v, t, .05); }
  // Calcula os sons aos poucos, para a tela não travar.
  *faz() { const poe = (k, d) => { const b = this.ctx.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); (this.b[k] = this.b[k] || []).push(b); }; for (const k in FAZ) for (let i = 0; i < FAZ[k][0]; i++) { poe(k, FAZ[k][1](i)); yield; }
    for (const s of ESC) { const f = HZ(s + 12), n = S_(.85), d = corda(n, f, { br: .85, dur: 1.15, pos: .09, s: .36, zumbe: .6 }); soma(d, filtra(ruido(S_(.05), t => exp(-t * 90)), 900, .6, 1), .9); poe('sh' + s, nivela(aperta(d, 3.4), .62)); yield; }
    for (const s of ESC) { poe('ko' + s, nivela(corda(S_(2.6), HZ(s + 12), { br: .42, dur: 3, pos: .2, s: .5 }), .6)); yield; }
    for (const s of [-5, -4, -2, 0, 1]) for (const m of [0, 1]) { const n = S_(m ? .2 : 1.5), d = corda(n, HZ(s), { br: .6, dur: m ? .22 : 2.6, pos: .16, s: .5 }); soma(d, corda(n, HZ(s + 7), { br: .6, dur: m ? .2 : 2.4, pos: .15 }), .8); soma(d, corda(n, HZ(s + 12) * 1.003, { br: .6, dur: m ? .18 : 2.2 }), .6); aperta(d, 7); filtra(d, 3300, .9, 0); aperta(d, 1.6); filtra(d, 95, 1.2, 2); poe('gt' + s + '_' + m, nivela(d, .55)); yield; }
    for (const s of [-5, -4, -2, 0, 1]) { const n = S_(.42), d = corda(n, HZ(s) / 2 * 2, { br: .3, dur: .8, pos: .25 }); let a = 0; for (let i = 0; i < n; i++) { a += HZ(s) / 2 / SR; d[i] = d[i] * .75 + sen(TAU * a) * .42 * exp(-i / SR * 5) + sen(TAU * a * 2) * .3 * exp(-i / SR * 7); } poe('bx' + s, nivela(aperta(d, 2.6), .7)); yield; } this.pronto = true; }
  // Um som: v volume, r velocidade, p lado, w quanto vai para a sala.
  toca(k, o) {
    const id = this.lu ? this.lu.troca(k) : k;
    const L = (!(o && o.mu) && this.amostras && this.mistura(id, k)) || this.b[id] || this.b[k]; if (!L || !this.ctx || o && (o.v !== o.v || o.t !== o.t || o.p !== o.p)) return; o = o || {}; const c = this.ctx, t = o.t || c.currentTime, s = c.createBufferSource(), gn = c.createGain(); s.buffer = o.i == null ? L[rnd() * L.length | 0] : L[o.i % L.length]; s.playbackRate.value = (o.r || 1) * (o.fixo ? 1 : entre(.95, 1.05)); gn.gain.value = (o.v == null ? 1 : o.v) * (o.mu ? this.tv || 1 : 1); s.connect(gn); let n = gn; if (o.p) { const q = c.createStereoPanner(); q.pan.value = lim(o.p, -.8, .8); gn.connect(q); n = q; } n.connect(o.mu ? (o.cab ? this.cab : this.mu) : this.fx); if (o.w) { const w = c.createGain(); w.gain.value = o.w; n.connect(w); w.connect(o.mu ? this.rm : this.rf); } s.start(t); if (o.d) { gn.gain.setValueAtTime(gn.gain.value, t + o.d); gn.gain.linearRampToValueAtTime(0, t + o.d + .04); s.stop(t + o.d + .06); } return s;
  }
  pode(k, ms) { const t = performance.now(); if (t - (this.ult[k] || -1e9) < ms) return false; this.ult[k] = t; return true; }
  // Som com lugar no mapa: longe fica baixo, e cada lado vem do seu lado.
  em(k, x, z, o) { o = o || {}; const q = this.ouv, dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz), v = 1 / (1 + Math.max(0, d - 6) * .11); if (v < .08) return; const lado = d > 1 ? -(dx * Math.cos(q.yaw) - dz * sen(q.yaw)) / d : 0; return this.toca(k, Object.assign({}, o, { v: (o.v == null ? 1 : o.v) * v, p: lado * .55 })); }
  baixa(v, d) { if (!this.ctx) return; const t = this.ctx.currentTime, p = this.du.gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, .04); p.setTargetAtTime(1, t + d, .35); }
  clima(e, i) { if (i != null) this.alvo = i; if (e !== this.est) this.vai = e; else this.vai = null; }

  // Agenda a música um pouco à frente do relógio.
  quadro(dt) {
    if (!this.ctx) return; if (this.fila) { const t0 = performance.now(); while (performance.now() - t0 < 4) if (this.fila.next().done) { this.fila = null; break; } }
    this.int += (this.alvo - this.int) * (1 - exp(-1.3 * dt)); const c = this.ctx, t = c.currentTime; if (c.state !== 'running') return; if (this.prox < t - .3) this.prox = t + .05; this.agenda(t + .22);
    if (this.querFundo && !this.fun && this.b.cachoeira) this.fundo(this.querFundo); if (this.lu) this.lu.quadro(this, dt);
    if (this.est === 'calmo' && this.fogo && rnd() < dt * 7) this.toca('estala', { v: entre(.05, .3) * this.fogo, r: entre(.6, 1.6), p: entre(-.4, .4), w: .1 });
  }
  agenda(ate) { while (this.prox < ate) { if (this.vai && (this.passo === 0 || this.passo % 4 === 0 && this.vai !== 'calmo' && this.vai !== 'tenso')) { this.est = this.vai; this.vai = null; this.passo = 0; this.barra = 0; this.corta(); if (this.est === 'chefe' || this.est === 'oficial') { this.toca('don', { t: this.prox, mu: 1, v: 1, w: .5 }); this.toca('gongo', { t: this.prox, mu: 1, v: .5, w: .4 }); } } this.tic(this.prox); const T_ = this.temas[this.est]; this.prox += T_ ? 15 / T_.bpm : .1; if (++this.passo > 15) { this.passo = 0; this.barra++; } } }
  corta() { const t = this.prox; for (const q of this.pads) { try { q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, .12); q.o.forEach(o => o.stop(t + .8)); } catch (e) { /* já parou */ } } this.pads = []; }
  // Flauta de bambu: senoide com sopro e vibrato que cresce.
  flauta(s, t, d, v) { v *= this.tv || 1; const c = this.ctx, f = HZ(s + 24), o = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), gn = c.createGain(), g2 = c.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * .965, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); o2.frequency.value = f * 2.001; g2.gain.value = .12; l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .013, t + Math.min(d, .7)); l.connect(lg); lg.connect(o.frequency); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + .06); gn.gain.setTargetAtTime(v * .72, t + .1, .2); gn.gain.setTargetAtTime(0, t + d * .92, .07); o.connect(gn); o2.connect(g2); g2.connect(gn); gn.connect(this.mu); const w = c.createGain(); w.gain.value = .7; gn.connect(w); w.connect(this.rm); if (this.b.sumiu) this.toca('esquiva', { t, mu: 1, v: v / (this.tv || 1) * .22, r: f / 900, d: Math.min(.2, d) }); for (const q of [o, o2, l]) { q.start(t); q.stop(t + d + .5); } }
  cama(s, t, d, v) { v *= this.tv || 1; const c = this.ctx, gn = c.createGain(), fl = c.createBiquadFilter(), O = []; fl.type = 'lowpass'; fl.frequency.setValueAtTime(320, t); fl.frequency.linearRampToValueAtTime(760, t + d * .6); fl.frequency.linearRampToValueAtTime(340, t + d); for (const [n, de] of [[0, -7], [0, 6], [7, -4], [12, 5], [19, 0]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = HZ(s + n); o.detune.value = de; o.connect(fl); o.start(t); o.stop(t + d + 1.2); O.push(o); } gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + .5); gn.gain.setTargetAtTime(0, t + d - .1, .35); fl.connect(gn); gn.connect(this.mu); const w = c.createGain(); w.gain.value = .5; gn.connect(w); w.connect(this.rm); this.pads.push({ g: gn, o: O }); if (this.pads.length > 3) this.pads.shift(); }
  // Um dezesseis avos de música.
  tic(t) {
    const T_ = this.temas[this.est]; if (!T_) return; this.tv = T_.vol; const E = T_.esc || ESC, sh = T_.inst || 'sh', ko = T_.inst || 'ko', solo = T_.solo || 'flauta', p = this.passo, b = this.barra, i = this.int, q = 15 / T_.bpm, r = T_.ac[b % T_.ac.length], M = (k, o) => this.toca(k, Object.assign({ t, mu: 1 }, o));
    if (T_.ko) { const c = g(T_.ko[b % T_.ko.length][p]); if (c >= 0) { M(ko + E[c], { v: .5, fixo: 1, w: .7, p: (c % 5 - 2) * .14 }); if (p === 0) M(ko + E[0], { v: .34, r: Math.pow(2, (r - 12) / 12), fixo: 1, w: .5 }); } if (p === 0) this.cama(r, t, q * 16.5, this.est === 'tenso' ? .05 : .026); }
    const fl = T_.fl && T_.fl[b % T_.fl.length], toca = !T_.sh || i > .42 && b % 16 > 7; if (fl && toca) { const c = g(fl[p]); if (c >= 0) { let n = 1; while (p + n < 16 && fl[p + n] === '-') n++; this[solo](E[c], t, q * Math.min(n, 12), T_.sh ? .36 : .075); } }
    if (T_.tk) { const c = T_.tk[(b % 4 === 3 ? 1 : 0) % T_.tk.length][p], k = T_.sh ? .42 + i * .3 : .3; if (c === 'D') M('don', { v: k, w: .16 }); else if (c === 'd') M('don', { v: k * .45, r: 1.12 }); else if (c === 'o') M('doko', { v: k * .75, w: .14, p: p % 2 ? .3 : -.3 }); else if (c === 'k') M('ka', { v: k * .5, w: .2, p: .25 }); }
    if (!T_.sh) return;
    const c = g(T_.sh[b % T_.sh.length][p]); if (c >= 0) M(sh + E[c], { v: (p % 4 === 0 ? .72 : .52) * (.72 + i * .3), fixo: 1, w: .16, p: -.16 }); const [rz, ry] = raiz(r); if (p % 2 === 0) M('bx' + rz, { v: p % 8 === 0 ? .66 : .5, fixo: 1, r: ry });
    if (i > .22) { if (T_.bu[p] === 'x') M('bumbo', { v: .62 }); if (T_.cx[p] === 'x' || b % 8 === 7 && p > 11) M('caixa', { v: .7, w: .14 }); if (p % 2 === 0) M('prato', { v: p % 4 === 2 ? 1.5 : .9, p: .2 }); }
    if (i > .38) { const m = p % 2 === 0 && p !== 0 && p !== 8; if (p === 0 || p === 8 && b % 2) for (const s of [-1, 1]) M('gt' + rz + '_0', { v: .36, fixo: 1, r: ry * (1 + s * .0022), p: s * .6, cab: 1, d: q * (m ? 1 : 5.5) }); else if (m) for (const s of [-1, 1]) M('gt' + rz + '_1', { v: .3, fixo: 1, r: ry * (1 + s * .0022), p: s * .6, cab: 1 }); }
    if (p === 0 && b % 8 === 0) M('gongo', { v: .22, w: .3 }); if (p === 0 && i > .6) this.cama(r, t, q * 16.2, .085);
  }

  /* ───────── O que a batalha pede ───────── */
  ev(e, b) {
    if (e.t === 'acento') {
      if (this.amostras?.[e.som] && !this.mudo && this.pf.som) this.em(e.som, e.x, e.z, { v: e.v, r: e.r, w: .1, i: 0, fixo: 1 });
      return;
    }
    const f = this.lu && this.lu.ev[e.t] || EV[e.t]; if (f && this.ctx) f.call(this, e, b); if (this.detalhes) this.detalhes.evento(e, b); }
  ui(k) { this.liga(); this.toca(k === 'ok' ? 'uiB' : k === 'volta' ? 'uiC' : 'uiA', { v: .6, w: .15 }); }
};

// Cada habilidade de povo tem o próprio som, montado com as peças que já existem.
const POVO = {
  jeito(t) { this.toca('cura', { v: .6, r: 1.2, w: .4, fixo: 1 }); [0, .09, .18].forEach((d, i) => this.toca('pega', { v: .5, r: 1 + i * .2, t: t + .15 + d })); },
  raposa(t) { this.toca('fogo', { v: .5, r: 1.6, w: .3 }); this.toca('sombra', { v: .5, r: 1.4, w: .3 }); ['ko12', 'ko17', 'ko20', 'ko24'].forEach((n, i) => this.toca(n, { v: .4, w: .6, t: t + .06 + i * .07, fixo: 1 })); },
  sopro(t) { this.toca('carga', { v: .5, r: 1.6 }); [.18, .5, .82, 1.14].forEach((d, i) => this.toca('fogo', { v: .85, r: .62 + i * .05, w: .3, t: t + d })); this.toca('explosao', { v: .8, r: .8, w: .3, t: t + 1.58 }); },
  planar(t) { this.toca('sino', { v: .8, r: 1.1, w: .7, fixo: 1 }); this.toca('cura', { v: .7, r: .8, w: .6, fixo: 1 }); this.toca('gongo', { v: .5, w: .5, t: t + .4 }); this.toca('explosao', { v: .5, r: 1.3, w: .4, t: t + .42 }); },
  noite(t) { this.toca('sombra', { v: .8, r: .7, w: .4 }); for (let i = 0; i < 11; i++) this.toca('esquiva', { v: .22 + (i % 3) * .07, r: 1.5 + (i % 4) * .22, t: t + .06 + i * .14 }); this.toca('sombra', { v: .7, r: 1.1, w: .4, t: t + 1.6 }); },
  grito(t) { this.toca('don', { v: 1, r: .8, w: .4, t: t + .3 }); this.toca('roxo', { v: .8, r: .55, w: .3, t: t + .3 }); this.toca('explosao', { v: .6, r: .7, w: .4, t: t + .32 }); },
  luar(t) { this.toca('sino', { v: .6, r: 1.5, w: .8, fixo: 1 }); this.toca('cura', { v: .6, r: .65, w: .7, fixo: 1 }); ['ko0', 'ko7', 'ko12', 'ko19'].forEach((n, i) => this.toca(n, { v: .4, w: .8, t: t + .1 + i * .13, fixo: 1 })); },
  pedra(t) { this.toca('jarro', { v: .9, r: .5, w: .2 }); this.toca('don', { v: .9, r: .9, w: .3, t: t + .2 }); this.toca('explosao', { v: .4, r: 1.1, t: t + .2 }); },
  chifre(t) { this.toca('don', { v: .8, w: .3 }); this.toca('esquiva', { v: .8, r: .5, t: t + .12 }); for (let i = 0; i < 5; i++) this.toca('passoP', { v: .8, r: .6, t: t + .14 + i * .1 }); this.toca('explosao', { v: .9, r: .8, w: .3, t: t + .68 }); },
  asas(t) { [.18, .42, .76].forEach((d, i) => this.toca('esquiva', { v: .7 + i * .15, r: .5 - i * .1, w: .3, t: t + d })); this.toca('explosao', { v: .5, r: 1.1, w: .3, t: t + .8 }); },
  sucata(t) { [0, .07, .15].forEach((d, i) => this.toca('bloco', { v: .4, r: 1.2 + i * .15, t: t + d })); this.toca('metal', { v: .3, r: .8, t: t + .1 }); }
};
const EV = {
  corte(e) { const H = { montante: 'corteG', alabarda: 'corteM', adagas: 'corteP' }[e.arma] || 'corteM', f = e.k !== 'n'; if (!this.pode('corte', 45)) return; this.toca(H, { v: f ? .55 : .42, r: e.g ? .84 : 1 }); if (f) this.toca('corteF', { v: .42, r: e.arma === 'adagas' ? 1.35 : 1 }); },
  acerto(e) { if (e.pes ? this.pode('aP', 55) : this.pode('ac', 34)) this.em(e.pes ? 'acertoP' : 'acerto', e.x, e.z, { v: e.of ? .72 : e.pes ? .66 : .5, w: e.pes ? .12 : .03 }); if (e.of && this.pode('me', 70)) this.em('metal', e.x, e.z, { v: .16, w: .1 }); },
  bloq(e) { if (this.pode('bl', 60)) this.em('metal', e.x, e.z, { v: .4, w: .12 }); }, escudo(e) { this.em('jarro', e.x, e.z, { v: .7, r: .7 }); this.em('acertoP', e.x, e.z, { v: .5 }); }, apagou(e) { this.em('metal', e.x, e.z, { v: .3, r: 1.4 }); },
  ko(e) { if (this.pode('ko', 40)) this.em('ko', e.x, e.z, { v: .4, w: .06 }); if (e.tipo === 'oni') this.em('explosao', e.x, e.z, { v: .5, r: 1.2, w: .2 }); }, sumiu(e) { if (this.pode('su', 90)) this.em('sumiu', e.x, e.z, { v: .4 }); },
  marco() { this.toca('don', { v: .95, w: .4 }); this.toca('bloco', { v: .5, w: .5 }); this.toca('bloco', { v: .5, w: .5, t: this.ctx.currentTime + .11 }); this.toca('gongo', { v: .3, w: .4, r: 1.3 }); },
  quebrou(e) { this.em('jarro', e.x, e.z, { v: .55, r: e.k === 'jarro' ? 1.15 : .72, w: .08 }); }, tambor(e) { this.em('don', e.x, e.z, { v: 1, w: .4 }); if (e.fim) { this.em('jarro', e.x, e.z, { v: .9, r: .55 }); this.em('explosao', e.x, e.z, { v: .5, r: 1.3 }); } },
  tiro(e) { if (e.vis === 'faca') { if (this.pode('fa', 50)) this.toca('corteP', { v: .4, r: 1.2 }); } else this.toca('sombra', { v: .4, r: 1.4 }); },
  golpe(e, b) { if (e.k === 'povo') { const f = POVO[e.d.id]; if (f) f.call(this, this.ctx.currentTime); return; } if (e.k !== 'tec') return; const h = b.run.heroi; this.toca(h === 'campeao' ? 'fogo' : h === 'cavaleiro' ? 'gelo' : 'sombra', { v: .62, w: .22 }); },
  esquiva() { this.toca('esquiva', { v: .5 }); }, pulo() { this.toca('esquiva', { v: .24, r: .8 }); }, pouso() { this.toca('passoP', { v: .5, r: .7 }); }, recarga() { if (this.pode('re', 200)) this.toca('ka', { v: .3 }); }, semChama() { if (this.pode('sc', 200)) this.toca('ka', { v: .35, r: .7 }); },
  especial(e, b) { this.baixa(.3, 1.1); this.toca('carga', { v: .7, w: .3 }); this.toca('don', { v: .9, w: .4 }); const t = this.ctx.currentTime; for (let i = 0; i < 6; i++) this.toca('bloco', { v: .2 + i * .06, t: t + .2 + i * .075 - i * i * .004, w: .4 }); this.toca('gongo', { v: .5, t: t + .74, w: .4 }); this.toca(b.run.heroi === 'campeao' ? 'fogo' : b.run.heroi === 'cavaleiro' ? 'gelo' : 'sombra', { v: .9, t: t + .8, r: .75, w: .4 }); },
  foguinho(e) { if (this.pode('fg', 60)) this.em('esquiva', e.x, e.z, { v: .2, r: 1.9 }); }, pedraBate(e) { this.em('jarro', e.x, e.z, { v: .6, r: .7, w: .1 }); }, pedraFim(e) { this.em('jarro', e.x, e.z, { v: .8, r: .5, w: .2 }); this.toca('don', { v: .7, w: .3 }); }, bomba(e) { this.toca('ka', { v: .3, r: 1 + e.i * .08 }); }, dobra() { this.toca('sombra', { v: .45, r: 1.6, w: .3 }); this.toca('corteG', { v: .5, r: 1.35 }); },
  impacto(e) { if (e.vis === 'raposa') { if (this.pode('ip', 45)) this.em('fogo', e.x, e.z, { v: .42, r: 1.6, w: .15 }); return; } if (e.vis === 'estilhaco') { if (this.pode('es', 50)) this.em('gelo', e.x, e.z, { v: .45, r: 1.5, w: .2 }); return; } if (!this.pode('im', 60)) return; const f = e.forca; if (e.vis === 'fumaca') { this.em('sombra', e.x, e.z, { v: .7, r: .7, w: .3 }); return; } if (e.vis === 'gancho') { this.toca('metal', { v: .5, r: .7, w: .3 }); this.toca('corteF', { v: .6 }); return; } if (e.gelo) this.em('gelo', e.x, e.z, { v: .35 + f * .3, w: .25 }); if (e.fogo) this.em('fogo', e.x, e.z, { v: .4 + f * .3, w: .2 }); if (f >= .5) this.em('explosao', e.x, e.z, { v: lim(f * .5, 0, 1), r: f > 1.3 ? .82 : 1.2, w: .2 }); },
  cai(e) { this.em('corteM', e.x, e.z, { v: .3, r: .8, t: this.ctx.currentTime + e.demora * .4 }); this.em('metal', e.x, e.z, { v: .35, t: this.ctx.currentTime + e.demora, w: .2 }); }, raio(e) { if (this.pode('ra', 60)) this.em('raio', e.x, e.z, { v: .6, w: .3 }); }, orbitais() { this.toca('gelo', { v: .5, r: .8, w: .3 }); }, sede() { this.toca('sombra', { v: .5, r: .8, w: .3 }); },
  perfeita() { this.toca('perfeita', { v: .8, w: .4, fixo: 1 }); this.baixa(.45, .5); }, aparo() { this.toca('aparo', { v: .85, w: .4 }); this.toca('acertoP', { v: .7 }); this.baixa(.5, .35); }, guarda() { this.toca('ka', { v: .22, r: 1.2 }); }, defesa(e) { this.toca('metal', { v: .55, r: .8, w: .15 }); this.toca('ferido', { v: .4 }); },
  ferido(e) { this.toca('ferido', { v: e.forte ? 1 : .7, w: .1 }); if (e.forte) this.baixa(.5, .3); }, puxao() { this.toca('fogo', { v: 1, r: .7, w: .5 }); this.toca('sino', { v: .7, w: .5 }); this.toca('explosao', { v: .7 }); }, morte() { this.baixa(.12, 2.6); this.toca('gongo', { v: .9, r: .7, w: .6 }); this.toca('don', { v: 1, r: .8, w: .5 }); },
  chamaCheia() { this.toca('fogo', { v: .4, r: 1.5, w: .2 }); this.toca('sino', { v: .3, r: 1.5, w: .3, fixo: 1 }); }, cura() { this.toca('cura', { v: .55, w: .3, fixo: 1 }); }, pegou(e) { if (e.k !== 'dango' && this.pode('pg', 40)) this.toca('pega', { v: .55, w: .1 }); }, fonte() { this.toca('cura', { v: .7, w: .6, r: .75, fixo: 1 }); this.toca('sino', { v: .5, w: .6, fixo: 1 }); },
  parede(e) { if (this.pode('pa', 80)) this.em('ferido', e.x, e.z, { v: .45, r: .9 }); }, queda(e) { if (this.pode('qu', 80)) this.em('ferido', e.x, e.z, { v: .26, r: 1.2 }); },
  flecha(e) { if (this.pode('fl', 70)) this.em('corteP', e.x, e.z, { v: .5, r: .9 }); }, tentou(e) { if (this.pode('te', 80)) this.em('corteM', e.x, e.z, { v: .22, r: 1.1 }); }, boca(e) { if (this.pode('bo', 160)) this.em('sombra', e.x, e.z, { v: .3, r: .7, w: .3 }); },
  oficial(e) { const t = this.ctx.currentTime; this.baixa(.35, 1.2); this.toca('don', { v: 1, w: .4 }); this.toca('don', { v: 1, w: .4, t: t + .26 }); this.toca('gongo', { v: .65, w: .5, t: t + .26 }); for (let i = 0; i < 9; i++) this.toca('bloco', { v: .16 + i * .03, w: .4, t: t + .5 + i * .09 - i * i * .0045 }); if (e.chefe) this.toca('explosao', { v: .7, r: .6, w: .5 }); },
  prepara(e) { if (e.g.roxo) this.em('roxo', e.e.x, e.e.z, { v: .5, w: .2 }); else if (this.pode('av', 90)) this.em('aviso', e.e.x, e.e.z, { v: .4, w: .15 }); },
  batida(e) { const r = e.v.raio; if (!this.pode('ba', 50)) return; if (['alvo', 'pulso', 'anel', 'salva', 'faixas', 'cruz'].includes(e.v.f)) this.em('explosao', e.x, e.z, { v: .62, r: r > 8 ? .85 : 1.15, w: .3 }); else { this.em('corteF', e.x, e.z, { v: .7, r: .85 }); if (e.v.f === 'linha') this.em('acertoP', e.x, e.z, { v: .5, w: .1 }); } },
  postura() { this.toca('aparo', { v: .7, r: .8, w: .4 }); this.toca('jarro', { v: .9, r: .6 }); this.toca('explosao', { v: .5, r: 1.3 }); this.baixa(.4, .4); }, guardou(e) { this.em('metal', e.e.x, e.e.z, { v: .4, r: 1.3 }); }, copia(e) { this.em('jarro', e.x, e.z, { v: .5, r: 1.6 }); }, ilusao() { this.toca('sombra', { v: .7, r: 1.3, w: .4 }); }, chamado() { this.toca('don', { v: 1, w: .5 }); this.toca('gongo', { v: .5, w: .4 }); },
  oficialCaiu(e) { this.baixa(.15, e.of.chefe ? 4 : 1.4); this.toca('explosao', { v: .9, r: .7, w: .5 }); this.toca('aparo', { v: .8, r: .7, w: .6 }); this.toca('gongo', { v: .9, w: .6 }); }, fase() { this.baixa(.25, 1.4); this.toca('explosao', { v: 1, r: .6, w: .6 }); this.toca('roxo', { v: .8, r: .7, w: .5 }); this.toca('gongo', { v: .8, r: .8, w: .5 }); },
  capturada() { this.baixa(.3, 2); const t = this.ctx.currentTime; this.toca('gongo', { v: .6, w: .6 }); this.toca('sino', { i: 0, v: .8, w: .8, fixo: 1 }); this.toca('sino', { i: 1, v: .6, w: .8, t: t + .3, fixo: 1 }); this.toca('esquiva', { v: .8, r: .4, w: .6 }); for (let i = 0; i < 5; i++) this.toca('ko' + [0, 7, 12, 19, 24][i], { v: .5, w: .6, t: t + .5 + i * .09, fixo: 1 }); },
  selo() { this.toca('gelo', { v: .8, r: .8, w: .5 }); this.toca('sino', { v: .5, w: .6, fixo: 1 }); }, reforco() { const t = this.ctx.currentTime; [0, .16, .32].forEach((d, i) => this.toca('doko', { v: .6, t: t + d, w: .3 })); }, abencoado() { this.toca('sino', { v: .6, w: .7, r: 1.2, fixo: 1 }); this.toca('fogo', { v: .4, r: 1.3, w: .3 }); }, bencao() { this.toca('cura', { v: .5, w: .6, r: .8, fixo: 1 }); },
  missao() { this.toca('bloco', { v: .5, w: .4 }); this.toca('bloco', { v: .5, w: .4, t: this.ctx.currentTime + .12 }); }, missaoFim(e) { if (e.ok) this.toca('cura', { v: .6, w: .4, r: 1.2, fixo: 1 }); else this.toca('don', { v: .6, r: .7, w: .4 }); }, aliadoCaiu(e) { this.em('ko', e.x, e.z, { v: .4, r: .7 }); }, subir() { this.toca('sino', { v: .7, w: .8, r: .75, fixo: 1 }); this.toca('esquiva', { v: .9, r: .3, w: .7 }); this.baixa(.3, 1.5); },
  passo(e) { this.toca(e.m ? 'passoM' : 'passoP', { v: .2 }); }, forja(e) { this.em('forja', e.x, e.z, { v: .5, w: .3 }); }
};
BT.SOM = { EV, FAZ, HZ, S_, sr: () => SR, entre, filtra, ruido, soma, parciais, aperta, nivela, corda, taiko, sopro };
})(typeof window !== 'undefined' ? window : globalThis);
