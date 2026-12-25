// Som de Velaryn: alaúde, rabeca, pandeiro e sino no lugar de shamisen, flauta e gongo; e o que o ácido, a corrente e o dragão fazem.
(function (G) {
'use strict';
const BT = G.BT, { lim, mist } = BT, { EV, HZ, S_, sr, entre, filtra, ruido, soma, parciais, aperta, nivela, corda, taiko, sopro } = BT.SOM, TAU = Math.PI * 2, exp = Math.exp, sen = Math.sin, rnd = Math.random, R = () => rnd() * 2 - 1;

/* ───────── Matéria-prima ───────── */
// Bolha: um assobio curto que sobe. Várias, fora de hora, viram gorgolejo.
const bolha = (d, em, f, k, dur, v) => { const SR = sr(), o = S_(em), n = S_(dur); let a = 0; for (let i = 0; i < n && o + i < d.length; i++) { const u = i / n; a += f * (1 + (k - 1) * u * u) / SR; d[o + i] += sen(TAU * a) * sen(Math.PI * u) * v; } return d; };
// Garganta de bicho: onda rouca e trêmula que passa por uma boca que abre e fecha.
const voz = (dur, f0, f1, f2, o) => {
  const SR = sr(), n = S_(dur), d = new Float32Array(n), e = new Float32Array(n); let a = 0, j = 0;
  for (let i = 0; i < n; i++) { const u = i / n, f = u < .28 ? mist(f0, f1, u / .28) : mist(f1, f2, (u - .28) / .72); j += (R() - j) * .004; a += f * (1 + j * (o.tre || 5)) / SR; d[i] = ((a % 1 * 2 - 1) * .7 + sen(TAU * a * .5) * (o.sub || .4) + R() * o.ar) * (.6 + .4 * sen(TAU * o.gr * i / SR + j * 30)); }
  for (const [abre, c, q, v] of o.fo) soma(e, filtra(d.slice(), t => c * (1 + abre * sen(Math.PI * Math.min(1, t / dur * 1.15))), q, 1), v); soma(e, filtra(d.slice(), 230, .9, 0), o.gv == null ? .6 : o.gv);
  for (let i = 0; i < n; i++) { const u = i / n; e[i] *= Math.min(1, u * 16) * Math.pow(1 - u, o.q || .7); } return e;
};
// Estalos de metal em sequência irregular.
const elos = (dur, q, f0, f1, v) => { const n = S_(dur), d = new Float32Array(n); let t = 0; for (let i = 0; i < q; i++) { const f = entre(f0, f1), p = parciais(S_(.09), [[f, .5, 58], [f * 1.47, .4, 64], [f * 2.13, .3, 76], [f * 3.4, .18, 90]]), o = S_(t), g = v * entre(.5, 1); for (let k = 0; k < p.length && o + k < n; k++) d[o + k] += p[k] * g; t += entre(.5, 1.5) * dur * .85 / q; } return d; };

const FAZ = {
  chiado: [3, i => { const n = S_(.75), d = filtra(ruido(n, t => (1 - exp(-t * 90)) * exp(-t * 5)), t => 1800 + 4600 * exp(-t * 2.2), .75, 1); for (let k = 0; k < 12; k++) bolha(d, entre(.01, .5), entre(700, 1700), 1.7, entre(.015, .035), .3); return nivela(d, .55 + i * .03); }],
  esguicho: [3, i => { const n = S_(.6), d = filtra(ruido(n, t => (1 - exp(-t * 140)) * exp(-t * 9)), t => 480 + 2900 * exp(-t * 7), .7, 0); soma(d, taiko(88 + i * 9, .2, .5, 16), .4); for (let k = 0; k < 9; k++) bolha(d, entre(.05, .42), entre(500, 1500), 1.9, entre(.02, .05), .24); return nivela(d, .8); }],
  cuspe: [3, i => { const n = S_(.34), d = filtra(ruido(n, t => (1 - exp(-t * 70)) * exp(-t * 14)), t => 700 + 2600 * exp(-t * 12), .45, 1); bolha(d, 0, 210 + i * 30, 2.8, .09, .7); bolha(d, .05, 420, 2.2, .06, .4); return nivela(aperta(d, 1.6), .7); }],
  bolhas: [2, () => { const d = new Float32Array(S_(1)); for (let k = 0; k < 20; k++) bolha(d, entre(0, .85), entre(170, 620), entre(1.5, 2.2), entre(.04, .1), entre(.3, .8)); return nivela(d, .6); }],
  vidro: [3, () => { const n = S_(.5), d = filtra(ruido(n, t => exp(-t * 70)), 4200, .6, 2); for (let k = 0; k < 17; k++) { const o = S_(k < 4 ? k * .004 : rnd() * .22), f = entre(2500, 7600), q = parciais(S_(.16), [[f, .4, 30], [f * 1.38, .24, 38]]); for (let j = 0; j < q.length && o + j < n; j++) d[o + j] += q[j]; } return nivela(d, .5); }],
  corrente: [3, i => { const d = elos(.46, 13, 1300 + i * 160, 2700, .9); soma(d, filtra(ruido(d.length, t => .3 * exp(-t * 7)), 3600, .5, 1), .5); return nivela(d, .5); }],
  rugido: [2, i => { const d = voz(2 + i * .15, 60, 104 - i * 10, 44, { gr: 26 + i * 3, ar: .4, sub: .6, tre: 7, gv: .9, q: .75, fo: [[.8, 380, .32, 1], [.7, 860, .36, .8], [.4, 2050, .5, .4]] }); return nivela(aperta(nivela(d, 1), 2.6), 1); }],
  grunhido: [3, i => { const d = voz(.5, 132 + i * 14, 178 + i * 12, 84, { gr: 38, ar: .4, tre: 6, fo: [[.6, 520, .35, 1], [.5, 1250, .4, .7]] }); return nivela(aperta(nivela(d, 1), 2.2), .8); }],
  ganido: [4, i => { const SR = sr(), n = S_(.2), d = new Float32Array(n), m = [1, 1.16, .87, 1.3][i]; let a = 0; for (let k = 0; k < n; k++) { const u = k / n, f = m * (u < .3 ? mist(640, 1240, u / .3) : mist(1240, 470, (u - .3) / .7)); a += f / SR; d[k] = (sen(TAU * a) + .45 * sen(TAU * a * 2) + .3 * sen(TAU * a * 3) + R() * .12) * Math.pow(sen(Math.PI * Math.pow(u, .7)), 1.2); } return nivela(aperta(d, 1.4), .5); }],
  mandibula: [2, i => { const d = parciais(S_(.3), [[236 + i * 20, .8, 36], [610, .6, 50], [1380, .5, 74], [2600, .25, 95]]); soma(d, filtra(ruido(d.length, t => exp(-t * 90)), 2600, .6, 0), .9); soma(d, taiko(66, .3, .4, 14), .9); return nivela(aperta(d, 1.8), .9); }],
  jorro: [3, i => { const SR = sr(), n = S_(.5), d = filtra(ruido(n), t => 1300 + 500 * sen(t * 40 + i * 2), .7, 0); let z = 0; for (let k = 0; k < n; k++) { const u = k / n; z += (R() - z) * .02; d[k] *= (1 + z * 3) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 3); } soma(d, filtra(ruido(n, t => .7 * sen(Math.PI * t * SR / n)), 3600, .6, 1), .5); return nivela(aperta(d, 1.4), .72); }],
  asa: [2, i => { const d = sopro(.52, 110, 640 + i * 80, 130, .75, 1.3); soma(d, sopro(.52, 300, 1500, 300, .6, 2), .35); soma(d, taiko(38, .4, .1, 9), .5); return nivela(aperta(d, 1.4), .9); }],
  besta: [2, i => { const d = corda(S_(.3), 104 + i * 12, { br: .5, dur: .3, pos: .3 }); soma(d, parciais(d.length, [[430, .5, 55], [990, .35, 75], [2100, .2, 110]]), 1); soma(d, ruido(S_(.015), t => exp(-t * 260)), .7); return nivela(aperta(d, 1.5), .6); }],
  passao: [3, i => { const d = taiko(41 + i * 3, .5, .9, 9); soma(d, filtra(ruido(d.length, t => exp(-t * 24)), 900, .8, 0), .5); return nivela(d, .85); }],
  passoA: [4, i => { const d = filtra(ruido(S_(.14), t => (1 - exp(-t * 200)) * exp(-t * 40)), 900 + i * 160, .6, 1); bolha(d, .02, 620 + i * 90, 1.8, .03, .3); return nivela(d, .5); }],
  sinao: [2, i => { const b = i ? 146.8 : 110, L = [[.5, .5, .5], [1, .7, .8], [1.19, .55, 1.1], [1.5, .3, 1.5], [2, .6, 1.4], [2.51, .26, 2.3], [3.01, .24, 2.8], [4.17, .2, 4], [5.43, .12, 6], [6.8, .08, 8]].map(q => [b * q[0], q[1], q[2]]), d = parciais(S_(4.2), L); soma(d, filtra(ruido(S_(.05), t => exp(-t * 80)), 2600, .6, 0), .6); soma(d, taiko(52, .5, .3, 9), .8); return nivela(aperta(d, .8), .85); }],
  adufe: [2, i => { const d = taiko(94 + i * 12, .42, 1.2, 10); soma(d, parciais(S_(.2), [[6200, .3, 34], [7900, .24, 40], [9300, .2, 46]]), .16); return nivela(d, .9); }],
  guizo: [2, i => { const n = S_(.17), d = parciais(n, [[5300 + i * 300, .4, 34], [6900, .36, 38], [8300, .3, 42], [10100, .24, 50]]); for (let k = 0; k < n; k++) d[k] *= .6 + .4 * sen(k / sr() * 420); soma(d, filtra(ruido(n, t => exp(-t * 46)), 6400, .5, 2), .5); return nivela(d, .4); }],
  rufo: [2, i => { const n = S_(.13), d = filtra(ruido(n, t => exp(-t * 38)), 1700, .7, 2); soma(d, parciais(n, [[222 + i * 14, .7, 40], [370, .4, 50]]), .9); return nivela(aperta(d, 1.4), .7); }],
  madeira: [3, i => { const n = S_(.36), d = parciais(n, [[176 + i * 24, .8, 22], [402, .5, 30], [742, .4, 40], [1480, .2, 60]]); for (let k = 0; k < 7; k++) { const o = S_(rnd() * .14), q = parciais(S_(.05), [[entre(500, 1800), .5, 80]]); for (let j = 0; j < q.length && o + j < n; j++) d[o + j] += q[j]; } soma(d, filtra(ruido(n, t => exp(-t * 32)), 1900, .7, 0), .8); return nivela(aperta(d, 1.6), .75); }],
  vapor: [2, () => { const n = S_(1), d = filtra(ruido(n, t => (1 - exp(-t * 30)) * exp(-t * 3.4)), t => 5200 - 2600 * t, .8, 2); return nivela(d, .5); }],
  pingo: [3, i => { const d = new Float32Array(S_(.12)); bolha(d, 0, 820 + i * 210, 2.1, .05, .8); return nivela(d, .5); }],
  // Laço contínuo: o fim se mistura com o começo para não dar tranco.
  cachoeira: [1, () => { const m = S_(4.6), n = S_(4), a = filtra(ruido(m), 620, .9, 0), b = filtra(ruido(m), 2300, .8, 1), d = new Float32Array(n), x = m - n; let p = 0; for (let i = 0; i < n; i++) { const v = k => a[k] + b[k] * .3; d[i] = i < x ? v(i) * i / x + v(n + i) * (1 - i / x) : v(i); p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= .8 / p; return d; }]
};

/* ───────── Música ─────────
   Ré dórico nas lutas, que soa como dança de taverna; menor com segunda baixa no dragão. */
const DOR = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 21, 22, 24], NEG = [0, 1, 3, 5, 7, 8, 11, 12, 13, 15, 17, 19, 20, 23, 24];
const TEMAS = {
  luta: { esc: DOR, inst: 'al', solo: 'rabeca', vol: .42, bpm: 144, ac: [0, 0, -2, -2, 3, -2, -5, 0],
    sh: ['0-47-47-0-47-479', '8-74-74-8-74-764', '3-68-68-3-68-68a', 'a-86-86-a-86-863', '2-46-46-2-46-469', '8-63-63-8-63-631', '4-68-68-4-68-68b', '7-------4-5-6-7-'],
    fl: ['7---8-9-----8-7-', '4---------4-6-7-', '8---a-8-----6-8-', '3---------6-7-8-', '9---b-9-----8-9-', 'a---8-----6-----', '8-9-8-6-4---6---', '7---------------'],
    tk: ['D--oD-o-D--oD-ok', 'D-oDo-oDD-oDoooo'], bu: 'x--x--x-x--x--x-', cx: '----x-------x---' },
  oficial: { esc: DOR, inst: 'al', solo: 'rabeca', vol: .42, bpm: 156, ac: [0, 0, -2, -2, -7, -5, -2, 0],
    sh: ['00-7-06-00-7-679', '00-7-06-98765432', '33-8-36-33-8-68a', '33-8-36-a9876543', '33-a-75-33-a-57a', '44-b-86-44-b-68b', '6-8-a-8-6-8-a-b-', '7-7-7---e-d-b-9-'],
    fl: ['b-------a-9-8-9-', '7-----------7-9-', 'a-------8-6-7-8-', 'a-----------8-a-', 'c-------b-a-7---', 'b---c---d---b---', 'd-------b---a---', 'b---------------'],
    tk: ['D-oD-oD-D-oD-okk', 'DoDoD-oDDoDDoooo'], bu: 'x-xx--x-x-xx--xx', cx: '----x-------x-x-' },
  chefe: { esc: NEG, inst: 'al', solo: 'rabeca', vol: .44, bpm: 166, ac: [0, 0, 1, 1, -4, -4, -5, -5],
    sh: ['0-0-7-0-0-6-7-9-', '0-0-7-0-98764320', '1-1-8-1-1-5-8-a-', '1-1-8-1-a9876531', '5-5-9-5-5-7-9-c-', 'c-9-7-5-9-7-5-2-', '4-4-b-4-4-6-a-b-', 'd-b-a-6-4-6-a-d-'],
    fl: ['7-----------6-7-', '9-------8---7---', '8-----------7-8-', 'a-------9---8---', '9-----------8-9-', 'c-------b---9---', 'b-------d-------', 'e---d---b-------'],
    tk: ['DDoDDoDDDoDDDoDo', 'D-DDoDDoDDDDoooo'], bu: 'xxx-xxx-xxxx-xxx', cx: '----x-------x-xx' },
  calmo: { esc: DOR, inst: 'al', solo: 'rabeca', vol: .86, bpm: 76, ac: [0, -2, 3, 0],
    ko: ['0---4---7---9---', '6---4---3-------', '2---4---6---9---', '8---7-------4---', '0---4---7---b---', 'a---8---6-------', '9---7---5---4---', '7---------------'],
    fl: ['----------------', '----------------', '9-------8---7---', '7---------------', 'b-----------a---', '9---8-----------', '7-------6---4---', '7---------------'] },
  tenso: { esc: DOR, inst: 'al', solo: 'rabeca', vol: .84, bpm: 80, ac: [0, 0, -2, 0], ko: ['0---4---7-------', '----------------', '3---1---0-------', '------------2---'], fl: ['----------------', '4-------------3-', '2---------------', '----------------'], tk: ['D---------o-----', 'D-----------k---'] }
};
// Rabeca: duas serras levemente fora do tom, corpo de madeira e arco que cresce.
BT.Som.prototype.rabeca = function (s, t, d, v) {
  v *= (this.tv || 1) * .5; const c = this.ctx, f = HZ(s + 24), a = c.createOscillator(), b = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), lp = c.createBiquadFilter(), pk = c.createBiquadFilter(), gn = c.createGain(), w = c.createGain(); a.type = b.type = 'sawtooth'; a.detune.value = -5; b.detune.value = 6;
  for (const o of [a, b]) { o.frequency.setValueAtTime(f * .955, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); } l.frequency.value = 5.9; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + Math.min(d, .5)); l.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency);
  lp.type = 'lowpass'; lp.Q.value = .8; lp.frequency.setValueAtTime(1300, t); lp.frequency.linearRampToValueAtTime(3300, t + .09); lp.frequency.setTargetAtTime(2300, t + .12, .3); pk.type = 'peaking'; pk.frequency.value = 1050; pk.gain.value = 5; pk.Q.value = 1.1;
  gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + .055); gn.gain.setTargetAtTime(v * .74, t + .1, .25); gn.gain.setTargetAtTime(0, t + d * .93, .05); a.connect(lp); b.connect(lp); lp.connect(pk); pk.connect(gn); gn.connect(this.mu); w.gain.value = .55; gn.connect(w); w.connect(this.rm); for (const o of [a, b, l]) { o.start(t); o.stop(t + d + .4); }
};

/* ───────── O que a batalha pede ───────── */
const KOB = { kob: 1, frasco: 1, borbulha: 1, ralo: 1 }, TROCA = { gongo: 'sinao', bloco: 'rufo', ka: 'guizo', doko: 'adufe' };
const V = {
  arremesso(e) { if (!this.pode('arr', 60)) return; const p = (k, v, r) => this.em(k, e.x0, e.z0, { v, r }); if (e.k === 'tonel') { p('corteF', .5, .7); p('madeira', .4, .8); } else if (e.k === 'frasco' || e.k === 'fumaca') p('esquiva', .34, 1.7); else if (e.k === 'jato') p('esguicho', .32, 1.5); else { p('cuspe', .7, .8); p('grunhido', .3, .7); } },
  respingo(e) { if (!this.pode('res', 45)) return; const p = (k, v, r, w) => this.em(k, e.x, e.z, { v, r, w: w || .1 }); if (e.k === 'fumaca') { p('sombra', .5, .8, .3); return; } if (e.k === 'frasco') p('vidro', .55, 1); if (e.k === 'tonel') { p('madeira', .8, .8); p('explosao', .4, 1.2, .2); } p('esguicho', e.k === 'tonel' ? .8 : .5, e.k === 'gota' ? .9 : 1.15); if (this.pode('chi', 120)) p('chiado', .3, 1); },
  poca(e) { if (this.pode('po', 160)) this.em('chiado', e.x, e.z, { v: .18, r: .85 }); },
  corroi() { this.toca('chiado', { v: .55, r: 1.3 }); if (this.pode('cr', 380)) this.toca('ferido', { v: .42, r: 1.35 }); },
  cresceu(e) { const t = this.ctx.currentTime; this.baixa(.4, 1.1); this.toca('bolhas', { v: .9, w: .3 }); this.toca('carga', { v: .6, r: 1.15 }); this.toca('bolhas', { v: .9, r: .7, t: t + .5, w: .3 }); this.toca('grunhido', { v: .9, r: .62, t: t + 1, w: .4 }); this.toca('explosao', { v: .7, r: .9, t: t + 1.02, w: .3 }); },
  trombou(e) { this.em('jarro', e.x, e.z, { v: .9, r: .6, w: .2 }); this.em('explosao', e.x, e.z, { v: .8, r: .9, w: .3 }); this.em('metal', e.x, e.z, { v: .5, r: .6, w: .3 }); this.em('sino', e.x, e.z, { v: .3, r: 1.6, w: .4 }); },
  sopro(e) { const o = e.e, k = o.tipo; if (k === 'corrente') { this.em('corrente', o.x, o.z, { v: .5, r: 1.1 }); this.em('corteF', o.x, o.z, { v: .4, r: 1.1 }); } else if (k === 'comporta') { this.em('jorro', o.x, o.z, { v: .7, r: 1.25, w: .15 }); } else { this.em('jorro', o.x, o.z, { v: 1, r: .85, w: .25 }); if (this.pode('sg', 420)) this.em('chiado', o.x, o.z, { v: .4, r: .7, w: .2 }); } },
  puxou(e) { this.toca('corrente', { v: .9, r: .9, w: .15 }); this.toca('metal', { v: .5, r: .8 }); },
  berro(e) { const t = this.ctx.currentTime; this.em('grunhido', e.x, e.z, { v: 1, r: 1.35, w: .4 }); for (let i = 0; i < 7; i++) this.em('ganido', e.x + entre(-9, 9), e.z + entre(-9, 9), { v: .4, r: entre(.8, 1.3), t: t + .16 + i * .07, w: .3 }); },
  fumacinha(e) { this.em('sombra', e.x, e.z, { v: .5, r: 1.5, w: .3 }); }, afunda(e) { this.em('esguicho', e.x, e.z, { v: 1, r: .6, w: .3 }); this.em('bolhas', e.x, e.z, { v: .8, r: .6, w: .3 }); },
  descer() { this.toca('sino', { v: .5, w: .8, r: .6, fixo: 1 }); this.toca('esquiva', { v: .9, r: .28, w: .6 }); this.toca('esguicho', { v: .5, r: .7, w: .5, t: this.ctx.currentTime + .35 }); this.baixa(.3, 1.5); },
  rugido(e) { this.baixa(.3, 1.5); this.em('rugido', e.x, e.z, { v: 1, w: .5 }); this.em('rugido', e.x, e.z, { v: .5, r: .62, w: .5 }); }, pata(e) { this.em('passao', e.x, e.z, { v: .62, w: .1 }); if (rnd() < .5) this.em('passoA', e.x, e.z, { v: .3, r: .7 }); },
  /* Arena do dragão */
  encheu() { const t = this.ctx.currentTime; this.fundo([.24, .86]); this.toca('explosao', { v: .7, r: .75, w: .4 }); this.toca('metal', { v: .5, r: .4, w: .5 }); for (let i = 0; i < 9; i++) this.toca('jorro', { v: .62 - i * .045, r: .8 + (i % 3) * .1, p: [-.6, .1, .6][i % 3], w: .4, t: t + .1 + i * .3 }); this.toca('bolhas', { v: .7, r: .7, w: .4, t: t + .6 }); },
  bateu(e) { if (this.pode('as', 150)) this.em('asa', e.x, e.z, { v: .52 * e.f, r: entre(.88, 1.06), w: .2 }); },
  travou(e) { this.em('rugido', e.x, e.z, { v: .5, r: 1.9, w: .3 }); this.em('metal', e.x, e.z, { v: .22, r: 1.7, w: .3 }); },
  nada(e) { if (this.pode('na', 300)) this.em('esguicho', e.x, e.z, { v: .24, r: entre(.6, .78), w: .15 }); },
  decolou(e) { const k = e.k === 'baleia', p = (q, v, r, d) => this.em(q, e.x, e.z, { v, r, w: .4, t: d ? this.ctx.currentTime + d : undefined }); p('esguicho', 1, k ? .62 : .5); p('explosao', .55, .9); p('asa', 1, .8, .12); if (!k) p('rugido', .7, 1.25, .1); p('chiado', .4, .7, .2); },
  mergulhou(e) { const p = (q, v, r, d) => this.em(q, e.x, e.z, { v, r, w: .4, t: d ? this.ctx.currentTime + d : undefined }); p('esguicho', 1, e.fim ? .42 : .55); p('explosao', e.fim ? 1 : .7, .72); p('bolhas', .8, .6, .25); if (e.fim) { p('esguicho', .8, .5, .3); p('bolhas', .9, .45, .8); } },
  saltou(e) { this.em('passao', e.x, e.z, { v: .9, r: .8, w: .2 }); this.em('asa', e.x, e.z, { v: .9, r: 1.1, w: .2 }); },
  tombou(e) { const t = this.ctx.currentTime; this.baixa(.35, .9); this.em('explosao', e.x, e.z, { v: 1, r: .6, w: .4 }); this.em('passao', e.x, e.z, { v: 1, r: .55, w: .3 }); this.em('madeira', e.x, e.z, { v: .5, r: .5, w: .3 }); this.em('passao', e.x, e.z, { v: .8, r: .7, t: t + .16, w: .2 }); this.em('grunhido', e.x, e.z, { v: .9, r: .5, t: t + .1, w: .3 }); },
  derrubou(e) { this.toca('aparo', { v: .8, r: .72, w: .5 }); this.toca('sinao', { v: .5, r: 1.35, w: .5 }); },
  rasou(e) { this.em('corteF', e.x, e.z, { v: .9, r: .42, w: .3 }); this.em('asa', e.x, e.z, { v: 1, r: .7, w: .3 }); },
  freou(e) { this.em('asa', e.x, e.z, { v: .9, r: .74, w: .2 }); this.em('asa', e.x, e.z, { v: .6, r: .95, w: .2, t: this.ctx.currentTime + .16 }); },
  brotou(e) { if (this.pode('br', 60)) this.em('esguicho', e.x, e.z, { v: .4, r: 1.3, w: .15 }); },
  pisouAcido(e) { this.toca('esguicho', { v: .5, r: 1.35 }); this.toca('chiado', { v: .4, r: 1.1 }); },
  ko(e, b) { const k = KOB[e.tipo]; if (this.pode('ko', 40)) this.em(k ? 'ganido' : 'ko', e.x, e.z, { v: k ? .3 : .4, w: .06 }); if (b && e.tipo === b.pp.bruto) { this.em('grunhido', e.x, e.z, { v: .8, r: .9, w: .2 }); this.em('explosao', e.x, e.z, { v: .4, r: 1.25, w: .2 }); } },
  quebrou(e) { this.em('madeira', e.x, e.z, { v: .7, r: e.k === 'tonel' ? .8 : 1.05, w: .08 }); },
  tambor(e) { this.em('metal', e.x, e.z, { v: .7, r: .55, w: .3 }); this.em('esguicho', e.x, e.z, { v: .4 }); if (e.fim) { this.em('explosao', e.x, e.z, { v: .7, r: 1.1, w: .2 }); this.em('vapor', e.x, e.z, { v: .9, w: .3 }); this.em('jarro', e.x, e.z, { v: .8, r: .5 }); } },
  impacto(e, b) { if (e.vis === 'acido') { if (!this.pode('ia', 60)) return; this.em('explosao', e.x, e.z, { v: .7, r: 1.1, w: .2 }); this.em('esguicho', e.x, e.z, { v: .9, r: .8 }); this.em('chiado', e.x, e.z, { v: .5, r: .8 }); return; } if ('at' in e) { if (this.pode('mo', 70)) { this.em('mandibula', e.x, e.z, { v: .4, r: 1.4 }); this.em('cuspe', e.x, e.z, { v: .4, r: 1.1 }); } return; } EV.impacto.call(this, e, b); },
  flecha(e) { if (this.pode('fl', 70)) this.em('besta', e.x, e.z, { v: .5 }); },
  selo() { const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) this.toca('corrente', { v: .5, r: .72, w: .3, t: t + i * .28 }); this.toca('metal', { v: .5, r: .42, w: .5, t: t + 1.2 }); this.toca('sino', { v: .4, w: .6, fixo: 1 }); },
  reforco() { const t = this.ctx.currentTime; this.toca('sinao', { v: .4, r: 1.5, w: .5 }); [0, .1, .2, .3, .36, .42].forEach((d, i) => this.toca('rufo', { v: .3 + i * .05, t: t + d, w: .3 })); },
  limpou(e, b) { const t = this.ctx.currentTime; EV.capturada.call(this, e, b); this.toca('esguicho', { v: 1, r: .5, w: .6 }); for (let i = 0; i < 5; i++) this.toca('jorro', { v: .7 - i * .09, r: 1.3 + i * .06, w: .5, t: t + i * .34 }); this.toca('sinao', { v: .5, r: 1.5, w: .7, t: t + .9 }); },
  capturada(e, b) { EV.capturada.call(this, e, b); this.toca('esguicho', { v: .4, r: .6, w: .6, t: this.ctx.currentTime + .2 }); },
  passo(e) { const seco = e.tema === 'terraco'; this.toca(seco ? 'passoP' : 'passoA', { v: seco ? .2 : .14 }); },
  prepara(e, b) { EV.prepara.call(this, e, b); const o = e.e, g = e.g; if (o.tipo === 'corrente') { this.em('corrente', o.x, o.z, { v: .4, r: .95 }); if (g.dura) this.em('corrente', o.x, o.z, { v: .4, r: 1.05, t: this.ctx.currentTime + .4 }); } else if (o.tipo === 'dragao') { if (g.id === 'sopro' || g.id === 'jato' || g.id === 'alaga' || g.id === 'chuva') this.em('carga', o.x, o.z, { v: .7, r: .95, w: .2 }); else if (g.id === 'mare' || g.id === 'baleia') { this.em('bolhas', o.x, o.z, { v: 1, r: .55, w: .3 }); this.em('bolhas', o.x, o.z, { v: .9, r: .7, w: .3, t: this.ctx.currentTime + .7 }); this.em('grunhido', o.x, o.z, { v: .7, r: .45, w: .3 }); } else if (g.id === 'rasante') { this.em('asa', o.x, o.z, { v: .9, r: 1.15, w: .2 }); this.em('grunhido', o.x, o.z, { v: .6, r: .8, w: .3 }); } else if (g.id === 'pisao' || g.id === 'vendaval') this.em('asa', o.x, o.z, { v: .7, r: .8, w: .2 }); else if (this.pode('gd', 900)) this.em('grunhido', o.x, o.z, { v: .5, r: .55, w: .2 }); } else if (o.tipo === 'cria') this.em('grunhido', o.x, o.z, { v: .3 }); },
  batida(e, b) {
    const o = e.e, g = e.g, p = (k, v, r, w, d) => this.em(k, o.x, o.z, { v, r, w: w || .1, t: d ? this.ctx.currentTime + d : undefined });
    if (o.tipo === 'dragao') { if (e.dura || e.joga) { p('grunhido', .6, .5, .3); return; } const q = { mordida: () => { p('mandibula', 1, .8, .2); p('corteF', .5, .8); }, patada: () => { p('corteF', .9, .62); p('passao', .9, 1, .1, .05); }, cauda: () => { p('corteF', 1, .5, .2); p('explosao', .5, 1.1, .2, .06); }, vendaval: () => { p('asa', 1, 1, .3); p('asa', .9, .85, .3, .3); }, bote: () => { p('mandibula', 1, .74, .2); p('passao', 1, .8, .2, .07); p('esguicho', .6, .8, .2); },
      mare: () => { p('esguicho', 1, .42, .5); p('explosao', .9, .7, .4); for (let i = 0; i < 4; i++) p('jorro', .8 - i * .14, .75 + i * .08, .3, .08 + i * .13); p('chiado', .6, .7, .3, .4); }, alaga: () => { for (let i = 0; i < 4; i++) p('jorro', .9 - i * .12, 1.05 - i * .06, .3, i * .22); p('esguicho', .9, .7, .3, .08); p('chiado', .6, .75, .3, .3); },
      baleia: () => { p('explosao', 1, .58, .4); p('passao', 1, .5, .3); p('esguicho', 1, .6, .4, .04); p('grunhido', .8, .5, .3, .2); } }[g.id]; if (q) { q(); return; } p('passao', 1, .7, .3); p('explosao', 1, .7, .4); return; }
    if (e.dura || e.joga) return; if (e.corre) { p('grunhido', .7, .8); for (let i = 0; i < 5; i++) p('passao', .7, 1.2, .1, i * .09); return; }
    if (o.tipo === 'corrente') p('corrente', .8, 1); EV.batida.call(this, e, b); if (g.poca) p('esguicho', .5, 1);
  }
};

BT.REPERTORIO.velaryn = {
  temas: TEMAS, ev: V, prontos: new WeakSet(), fundo: { terraco: [.2, 1], galeria: [.05, .6], esgoto: [.1, .78] },
  troca: k => TROCA[k] || (/^ko\d/.test(k) ? 'al' + k.slice(2) : k),
  *faz(s) {
    const poe = (k, d) => { const b = s.ctx.createBuffer(1, d.length, sr()); b.copyToChannel(d, 0); (s.b[k] = s.b[k] || []).push(b); }; for (const k in FAZ) for (let i = 0; i < FAZ[k][0]; i++) { poe(k, FAZ[k][1](i)); yield; }
    // Alaúde de cordas dobradas, uma gravação por semitom: serve a qualquer escala.
    for (let q = 0; q < 27; q++) { const f = HZ(q + 12), n = S_(1.15), d = corda(n, f, { br: .8, dur: 1.5, pos: .12, s: .4 }); soma(d, corda(n, f * 1.0036, { br: .72, dur: 1.35, pos: .15, s: .42 }), .8); soma(d, filtra(ruido(S_(.03), t => exp(-t * 150)), 1700, .6, 1), .5); poe('al' + q, nivela(aperta(d, 1.7), .62)); yield; }
  },
  // Goteira nas galerias e no esgoto.
  quadro(s, dt) { if (s.tema && s.tema !== 'terraco' && rnd() < dt * .6) s.toca('pingo', { v: entre(.05, .22), r: entre(.7, 1.5), p: entre(-.7, .7), w: 1 }); }
};
})(typeof window !== 'undefined' ? window : globalThis);
