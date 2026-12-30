// Pose: transforma o que a batalha diz (estado, tempo, golpe) em ossos.
// O golpe é o caminho da arma; mãos, tronco, quadril e pés seguem a arma por cinemática inversa.
(function (G) {
'use strict';
const BT = G.BT, { lim, mist, suave, volta } = BT, PI = Math.PI, TAU = PI * 2, RAD = PI / 180;
// Índices da pose. Tudo em metros do corpo, com a frente em +Z e a direita em -X.
const QX = 0, QY = 1, QZ = 2, QP = 3, QT = 4, QR = 5, CP = 6, CT = 7, CR = 8, HP = 9, HT = 10, HR = 11, GR = 12, DR = 15, ER = 18, GL = 21, DL = 24, EL = 27, FR = 30, FRP = 33, FL = 34, FLP = 37, LW = 38, LO = 39, CX = 40, NP = 41;
const p3 = (P, i, a) => { P[i] = a[0]; P[i + 1] = a[1]; P[i + 2] = a[2]; };

// Guardas por arma: parado (i) e correndo (r). g mão direita, d direção da arma, e lado do fio, l/dl/el mão esquerda, lw esquerda presa na arma, lo onde ela segura.
const GUARDA = {
  montante: { lo: -.25, i: { g: [-.28, 1.0, .17], d: [-.42, -.34, -.62], e: [0, -1, .4], l: [.3, 1.02, .14], lw: 0, ct: -.42, cp: .06 }, r: { g: [-.33, 1.0, -.08], d: [-.22, -.1, -1], e: [0, -1, .1], l: [.24, 1.1, .3], lw: 0, ct: -.38, cp: .3 } },
  alabarda: { lo: -.45, i: { g: [-.36, 1.08, .16], d: [-.05, 1, .06], e: [-.4, 0, 1], l: [.3, .98, .06], lw: 0, ct: -.22, cp: .02 }, r: { g: [-.35, 1.0, -.12], d: [-.16, .05, -1], e: [-.2, -1, 0], l: [.26, 1.12, .28], lw: 0, ct: -.32, cp: .28 } },
  adagas: { par: 1, i: { g: [-.33, .98, .22], d: [.1, -.25, 1], e: [0, -1, -.2], l: [.29, 1.1, .33], dl: [-.35, .12, 1], el: [0, -1, .1], ct: .32, cp: .16 }, r: { g: [-.4, 1.02, -.36], d: [-.3, -.18, -1], e: [0, -1, .2], l: [.4, 1.02, -.36], dl: [.3, -.18, -1], el: [0, -1, .2], ct: 0, cp: .5 } },
  lanca: { lo: .52, i: { g: [-.24, 1.0, -.06], d: [.14, .1, 1], e: [1, 0, 0], l: [0, 1, .4], lw: 1, ct: -.5, cp: .12 }, r: { g: [-.27, 1.0, -.1], d: [.12, .2, 1], e: [1, 0, 0], l: [0, 1, .4], lw: 1, ct: -.45, cp: .26 }, f: { g: [-.36, 1.12, .16], d: [0, 1, .02], e: [1, 0, 0], l: [.27, .92, .04], lw: 0, ct: 0, cp: 0 } },
  katana: { lo: -.15, i: { g: [-.12, 1.1, .36], d: [-.06, .78, .55], e: [0, -.55, .78], l: [0, 1, .4], lw: 1, ct: -.22, cp: .1 }, r: { g: [-.3, 1.18, .1], d: [-.22, .85, -.4], e: [0, .4, .85], l: [.2, 1.1, .2], lw: 0, ct: -.2, cp: .28 } },
  iai: { lo: -.15, i: { g: [.1, 1.03, .3], d: [.12, -.24, -1], e: [0, 1, -.24], l: [.25, .98, .16], lw: 0, ct: .42, cp: .2 }, r: { g: [.1, 1.03, .3], d: [.12, -.24, -1], e: [0, 1, -.24], l: [.25, .98, .16], lw: 0, ct: .4, cp: .42 } },
  arco: { par: 1, i: { g: [-.14, 1.08, .22], d: [0, 0, 1], e: [1, 0, 0], l: [.2, 1.16, .4], dl: [-.08, 1, .05], el: [1, 0, 0], ct: -.4, cp: .05 }, r: { g: [-.3, 1.05, .1], d: [0, 0, 1], e: [1, 0, 0], l: [.3, 1.05, .3], dl: [-.3, .9, .3], el: [1, 0, 0], ct: -.2, cp: .24 } },
  escudo: { par: 1, i: { g: [-.36, 1.0, .12], d: [0, .45, 1], e: [0, -1, .45], l: [.12, 1.02, .4], dl: [0, 1, .06], el: [1, 0, .12], ct: .2, cp: .14 }, r: { g: [-.38, 1.0, .0], d: [-.1, .3, 1], e: [0, -1, .3], l: [.1, 1.06, .4], dl: [0, 1, .12], el: [1, 0, .1], ct: .2, cp: .26 } },
  clava: { lo: -.24, i: { g: [-.42, 1.18, .22], d: [-.22, .8, -.62], e: [0, .6, .8], l: [.45, 1.0, .1], lw: 0, ct: -.12, cp: .16 }, r: { g: [-.42, 1.2, .16], d: [-.25, .75, -.7], e: [0, .6, .8], l: [.45, 1.05, .2], lw: 0, ct: -.12, cp: .34 } },
  kama: { i: { g: [-.33, 1.0, .26], d: [-.05, .85, .5], e: [0, -.5, .85], l: [.3, 1.05, .2], lw: 0, ct: .1, cp: .3 }, r: { g: [-.38, 1.2, .0], d: [-.1, .9, -.3], e: [0, .3, .9], l: [.38, 1.0, .1], lw: 0, ct: 0, cp: .5 } },
  leques: { par: 1, i: { g: [-.42, 1.02, .2], d: [-.75, .3, .45], e: [.3, .9, 0], l: [.3, 1.34, .24], dl: [.35, .9, .2], el: [-.9, .35, 0], ct: -.18, cp: 0 }, r: { g: [-.45, 1.1, -.25], d: [-.7, .1, -.7], e: [0, 1, 0], l: [.45, 1.1, -.25], dl: [.7, .1, -.7], el: [0, 1, 0], ct: 0, cp: .35 } },
  baquetas: { par: 1, i: { g: [-.42, 1.2, .24], d: [-.12, .82, .4], e: [1, 0, 0], l: [.42, 1.2, .24], dl: [.12, .82, .4], el: [1, 0, 0], ct: 0, cp: .04 }, r: { g: [-.42, 1.15, .14], d: [-.2, .8, .1], e: [1, 0, 0], l: [.42, 1.15, .14], dl: [.2, .8, .1], el: [1, 0, 0], ct: 0, cp: .24 } },
  odachi: { lo: -.33, i: { g: [-.36, .98, .24], d: [-.58, -.4, .55], e: [0, -1, -.6], l: [.44, 1.0, .16], lw: 0, ct: -.2, cp: .08 }, r: { g: [-.4, 1.0, -.02], d: [-.35, -.2, -.9], e: [0, -1, .2], l: [.4, 1.05, .22], lw: 0, ct: -.3, cp: .28 } },
  martelo: { lo: -.12, i: { g: [-.34, 1.02, .2], d: [-.1, .92, .25], e: [0, -.2, 1], l: [.33, 1.0, .16], lw: 0, ct: -.05, cp: .02 } },
  broto: { i: { g: [-.4, 1.17, .22], d: [-.2, 1, .04], e: [1, .2, 0], l: [.37, .99, .07], lw: 0, ct: 0, cp: 0 } },
  compasso: { i: { g: [-.4, 1.17, .22], d: [-.18, 1, .06], e: [1, .18, 0], l: [.37, .99, .07], lw: 0, ct: 0, cp: 0 } },
  acendedor: { i: { g: [-.3, 1.12, .3], d: [.06, 1, .2], e: [1, 0, 0], l: [.15, 1.06, .27], lw: 0, ct: .06, cp: .05 } },
  nada: { i: { g: [-.3, .92, .06], d: [0, -1, .1], e: [0, 0, 1], l: [.3, .92, .06], lw: 0, ct: 0, cp: 0 } }
};
// Golpe padrão de cada tropa.
const c = (p, de, ate, o) => Object.assign({ k: 'c', p, de, ate }, o), pt = o => Object.assign({ k: 'p' }, o);
const BATE = { lanca: [pt({ pe: 1 })], katana: [c(58, 128, -70, { pe: 1, ag: .08 })], escudo: [c(20, 118, -80, { arma: 1, pe: 1 })], kama: [c(74, 135, -50, { pe: 1, ag: .1 })], clava: [c(24, 138, -118, { pe: 1, ag: .12 })], arco: [] };

const t1 = new Float32Array(NP + 1), t2 = new Float32Array(NP + 1), t3 = new Float32Array(NP + 1), B = new Float32Array(192), R9 = new Float32Array(9);
const mix = (o, a, b, u) => { for (let i = 0; i < NP; i++) o[i] = a[i] + (b[i] - a[i]) * u; };

// Mão, direção e fio ao longo de um corte. w 0 = armado, 1 = fim.
function corte(P, s, w, m, esq, espelha, C) {
  const p = s.p * RAD, sg = espelha ? -1 : 1, sx = -Math.cos(p) * sg, sy = Math.sin(p), f = (s.de + (s.ate - s.de) * w) * RAD, h = f * .6;
  const cf = Math.cos(f), sf = Math.sin(f), ch = Math.cos(h), sh = Math.sin(h), al = m.par ? .52 : .47, G_ = esq ? GL : GR, D = esq ? DL : DR, E_ = esq ? EL : ER;
  P[G_] = C[0] + sx * sh * al + (m.par ? (esq ? .1 : -.1) : 0); P[G_ + 1] = C[1] + sy * sh * al * .95; P[G_ + 2] = C[2] + ch * al;
  P[D] = sx * sf; P[D + 1] = sy * sf; P[D + 2] = cf; const q = Math.sign(s.de - s.ate) || 1; P[E_] = -sx * cf * q; P[E_ + 1] = -sy * cf * q; P[E_ + 2] = sf * q;
  return [sx * sh, sy * sh];
}
// Pose inteira de um golpe no ponto w.
function golpe(P, s, w, m, base, C) {
  const k = suave(lim(w, 0, 1));
  P[SPIN] = 0;
  if (s.k === 'p') {
    const u = lim(w, 0, 1.15);
    P[GR] = mist(-.33, -.07, u); P[GR + 1] = mist(1.06, C[1] - .02, u); P[GR + 2] = mist(-.2, .6, u); P[DR] = mist(.16, .03, u); P[DR + 1] = mist(.05, .02, u); P[DR + 2] = 1; P[ER] = 1; P[ER + 1] = 0; P[ER + 2] = 0;
    P[CT] = mist(-.85, .28, u); P[CP] = mist(.06, .36, u); P[QT] = P[CT] * .5; P[QY] = -.1 - .08 * u; P[QZ] = mist(-.08, .12, u);
  } else {
    const A = s.k === 'g' ? { p: s.p || 0, de: 74, ate: 62 } : s, par = m.par, qual = s.arma || (par ? 1 : 0); let v;
    if (!par || qual & 1) v = corte(P, A, w, m, false, false, C);
    if (par && qual & 2) { const e = corte(P, A, w, m, true, qual === 3, C); v = qual === 3 ? [0, e[1]] : e; }
    P[CT] = v[0] * (s.k === 'g' ? .5 : .95); P[QT] = P[CT] * .45; P[CP] = .12 - v[1] * .42 + (s.k === 'g' ? .12 : .14 * k); P[CR] = v[0] * -.12; P[QY] = -.07 - (s.ag || 0) * (s.k === 'g' ? 1 : k); P[QZ] = .05 * k;
  }
  P[LW] = m.par ? 0 : 1; P[QP] = P[CP] * .3; P[HP] = -P[CP] * .25; P[HT] = 0; P[HR] = 0;
  const pe = s.pe || 0, a = pe ? mist(.1, .42, k) : .2; // passo do golpe
  const r = pe >= 0 ? a : -.34, l = pe > 0 ? -.36 : pe < 0 ? a : -.24;
  p3(P, FR, [-.17, m.p, r]); p3(P, FL, [.17, m.p, l]); P[FRP] = r < 0 ? .35 : 0; P[FLP] = l < 0 ? .35 : 0;
}
let SPIN = NP; // giro do corpo inteiro, guardado fora da mistura

BT.Boneco = class {
  constructor(id, tipo, corpo, povo) {
    const Rig = BT.TIPOS[tipo].rig;
    if (Rig) return new Rig(id, tipo, corpo);
    if (BT.TIPOS[tipo].quad) return new BT.Quadrupede(id, tipo, corpo); this.tipo = tipo; this.corpo = corpo || tipo; this.povo = povo || null; this.escP = povo && BT.TRACOS[povo] && BT.TRACOS[povo].esc || 1; this.T = BT.TIPOS[tipo]; this.m = Object.assign({ par: 0 }, this.T.m); this.G = GUARDA[this.T.iai ? 'iai' : this.T.arma] || GUARDA.nada; this.m.par = this.G.par; this.P = new Float32Array(NP + 1); this.P0 = new Float32Array(NP + 1); this.fase = (id * 1.7) % TAU; this.ang = 0; this.ac = null; this.novo = true; this.sem = (id * .618) % 1; this.off = -1; this.bal = 0; this.mx = 0; this.mz = 0; this.alt = this.m.c + this.m.n + this.m.p; this.C = [0, this.alt + this.m.w + this.m.k * .5 - .02, .04]; }
  // Andar, correr e esperar, com a guarda da arma.
  base(P, dt, vx, vz, yaw, t, o) {
    const m = this.m, v = Math.hypot(vx, vz), esc = m.esc, run = lim(v / 5.2, 0, 1), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const L = mist(1.35, 3.05, lim(v / 7.5, 0, 1)) * Math.max(.75, esc * .9); this.fase = (this.fase + dt * TAU * v / L) % TAU;
    if (v > .3) { const k = 1 - Math.exp(-12 * dt), lx = (vx * cy - vz * sy) / v, lz = (vx * sy + vz * cy) / v; this.mx += (lx - this.mx) * k; this.mz += (lz - this.mz) * k; }
    const A = L / TAU / esc * run * 1.05, Hh = mist(.06, .24, run) * Math.min(1, v), p = this.fase, mx = this.mx, mz = this.mz;
    const g = o.f && this.G.f ? this.G.f : this.G.i, r = this.G.r || g, q = (a, b) => { const x = g[a], y = r[a]; for (let i = 0; i < 3; i++) P[b + i] = x[i] + ((y ? y[i] : x[i]) - x[i]) * run; };
    const re = Math.sin(t * 1.9 + this.sem * 9) * (1 - run);
    q('g', GR); q('d', DR); q('e', ER); q('l', GL); if (g.dl) { q('dl', DL); q('el', EL); } else { P[DL] = 0; P[DL + 1] = -1; P[DL + 2] = .1; P[EL] = 0; P[EL + 1] = 0; P[EL + 2] = 1; }
    P[LW] = mist(g.lw || 0, r.lw || 0, run); P[LO] = this.G.lo || 0;
    const reto = this.T.trupe, pe = (i, k, f) => { const c = Math.cos(p + k), s = Math.sin(p + k), lv = Math.max(0, -s); if (reto) { P[i] = f * m.q; P[i + 1] = m.p; P[i + 2] = f * .012; P[i + 3] = 0; return; } P[i] = f * mist(.15, .1, run) + mx * A * c; P[i + 1] = m.p + lv * Hh; P[i + 2] = mist(f < 0 ? .12 : -.14, .0, Math.min(1, v)) + mz * A * c; P[i + 3] = lv * (-.75 * c + .25) * run + (v < .4 && f > 0 ? .1 : 0); };
    pe(FR, 0, -1); pe(FL, PI, 1);
    const cs = Math.cos(p), c2 = Math.cos(p * 2);
    P[QX] = 0; P[QY] = reto ? .043 + re * .002 : -.035 - .02 * run - c2 * .032 * run + re * .006 - (this.T.arma === 'kama' ? .1 : this.G.baixa || 0); P[QZ] = 0; P[QT] = g.ct * .4 * (1 - run) + cs * .2 * run * mz; P[QP] = run * .1 * mz; P[QR] = -mx * run * .06;
    P[CT] = mist(g.ct, r.ct, run) - cs * .16 * run * mz; P[CP] = mist(g.cp, r.cp, run) * (mz < -.2 ? .4 : 1) + re * .014; P[CR] = -mx * run * .1; P[HP] = -P[CP] * .5 + re * .012; P[HT] = 0; P[HR] = 0; P[CX] = Math.sin(t * 2.3 + this.sem * 20) * .06 + Math.sin(p) * .1 * run;
    P[GR + 1] += re * .012 + Math.abs(cs) * .03 * run; P[GL + 1] += re * .012 + Math.abs(cs) * .03 * run;
    if (!P[LW] && !this.G.par) { P[GL + 2] += cs * .26 * run; P[GL + 1] += Math.max(0, cs) * .12 * run; }
    // O corpo menor ou maior desce e sobe as mãos junto.
    const d = this.C[1] - 1.27; P[GR + 1] += d; P[GL + 1] += d;
  }
  // Sequência de golpes do herói ao longo do tempo.
  acao(P, base, a, t, m) {
    const d = a.d, S = d.seg || [], C = this.C; this.giro = 0; let forte = 1;
    const lado = (esq) => { // cada mão tem a própria linha do tempo
      const L = m.par ? S.filter(s => s.k === 'g' || (s.arma || 1) & (esq ? 2 : 1)) : S; if (!L.length) return null;
      let i = L.findIndex(s => t < s.b); const fim = i < 0; if (fim) i = L.length - 1; const s = L[i], ant = i ? L[i - 1] : null, b0 = ant ? ant.b : 0;
      if (t < s.a) { golpe(t2, s, -.04, m, base, C); if (ant) golpe(t3, ant, 1.06, m, base, C); else t3.set(this.P0); const u = 1 - Math.pow(1 - lim((t - b0) / Math.max(.001, s.a - b0), 0, 1), 2.4); mix(t1, t3, t2, u); return [s, 0]; }
      if (!fim) { const u = lim((t - s.a) / (s.b - s.a), 0, 1), w = s.k === 'g' ? u : u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; golpe(t1, s, w, m, base, C); if (s.k === 'g') this.giro = TAU * s.v * (u < .1 ? u * u * 5 : u - .05) / .95; return [s, 1]; }
      golpe(t1, s, 1 + .07 * (1 - Math.exp(-(t - s.b) * 14)), m, base, C); const u = suave(lim((t - Math.max(s.b + .04, d.corta - .03)) / Math.max(.1, d.dur - d.corta), 0, 1)); mix(t1, t1, base, u); return [s, 1];
    };
    if (!S.length) { mix(P, this.P0, base, suave(t / d.dur)); if (d.pousou) { const k = 1 - suave(t / d.dur); P[QY] -= .3 * k; P[CP] += .4 * k; } return; }
    if (m.par) {
      P.set(base); const r = lado(false); if (r) { for (let i = 0; i < NP; i++) if (!(i >= GL && i < FR)) P[i] = t1[i]; }
      const ct = P[CT], cp = P[CP], l = lado(true); if (l) { for (let i = GL; i < FR; i++) P[i] = t1[i]; if (r) { P[CT] = ct * .6 + t1[CT] * .6; P[CP] = (cp + t1[CP]) / 2; } else for (let i = 0; i < NP; i++) if (!(i >= GR && i < GL)) P[i] = t1[i]; }
    } else { lado(false); P.set(t1); }
    P[LO] = this.G.lo || 0; P[CX] = base[CX];
  }
  atualiza(dt, e, t, her) {
    const P = this.P, T_ = this.T, m = this.m, bs = this.bs || (this.bs = new Float32Array(NP + 1)); let k = 13; this.giro = 0; this.tomb = 0;
    if (T_.fixo || T_.bicho) return;
    const est = e.est || '', vx = e.vx || 0, vz = e.vz || 0;
    const parado = est === 'carrega' || est === 'bate' || est === 'recupera' && e.of, ac = e.ac;
    // A entrada do golpe preserva o contato da guarda. O Giro já começa
    // apoiado mesmo vindo de uma corrida. Só a passagem para o passo livre
    // mistura o apoio, no mesmo limiar de velocidade da pose de base.
    if (her && this.tipo === 'campeao') {
      const apoia = !!ac || Math.hypot(vx, vz) < .4;
      if (e.ar || ac?.d?.id === 'giro') this.apoioParado = e.ar ? 0 : 1;
      else this.apoioParado = this.novo ? Number(apoia) : lim((this.apoioParado || 0) + (apoia ? dt : -dt) / .08, 0, 1);
    }
    this.base(bs, dt, ac && ac.k !== 'esq' && !(ac.d.anda) ? 0 : vx, ac && ac.k !== 'esq' && !(ac.d.anda) ? 0 : vz, e.yaw, t, { f: est === 'forma' || e.pose === 'f' });
    const alvo = t1; let direto = false;
    if (her) {
      if (ac !== this.ac) { this.P0.set(P); this.ac = ac; }
      if (e.morto) { alvo.set(bs); const u = suave(e.t * 1.6); P3cai(alvo, u, this); k = 9; }
      else if (ac && ac.k === 'esq') { alvo.set(bs); this.correPose(alvo, suave(1 - ac.t / .36)); k = 26; }
      else if (ac) { const o = t3b; this.acao(o, bs, ac, ac.t, m); alvo.set(o); direto = true; }
      else if (e.gua) { alvo.set(bs); p3(alvo, GR, [-.3, this.C[1] - .02, .38]); p3(alvo, DR, m.par ? [.75, .62, .1] : [1, .34, .12]); p3(alvo, ER, [0, .2, 1]); if (m.par) { p3(alvo, GL, [.3, this.C[1] - .02, .38]); p3(alvo, DL, [-.75, .62, .1]); p3(alvo, EL, [0, .2, 1]); } else { p3(alvo, GL, [.36, this.C[1] + .06, .36]); alvo[LW] = 0; } alvo[CP] = .2; alvo[CT] = -.1; alvo[QY] -= .12; k = 34; }
      else if (e.ferT > 0) { alvo.set(bs); alvo[CP] = -.4; alvo[CT] += .4; alvo[HP] = .4; p3(alvo, GL, [.45, 1.25, .1]); p3(alvo, GR, [-.45, 1.1, .05]); alvo[QY] -= .1; k = 28; }
      else alvo.set(bs);
      const ar = e.ar || e.alto > .15; if (ar) { const s = e.ar ? lim(e.vy / 10, -1, 1) : 0; alvo[FR] = -.12; alvo[FR + 1] = mist(.42, .22, s * .5 + .5); alvo[FR + 2] = .16; alvo[FL] = .13; alvo[FL + 1] = mist(.2, .34, s * .5 + .5); alvo[FL + 2] = -.24; alvo[FRP] = .5; alvo[FLP] = .9; if (!ac) alvo[CP] += .12; }
    } else {
      alvo.set(bs); const bate = e.of ? e.g && e.g.anim : BATE[T_.arma];
      if (est === 'carrega' && bate) {
        const u = e.t / (e.of ? e.g.carga : e.dur || q1(e));
        if (this.G.mira && !(e.g && !e.g.joga)) { this.G.mira(alvo, u, this.C); this.oca = 0; k = u > .8 ? 26 : 14; }
        else if (T_.arma === 'arco') { const d = suave(lim(u * 1.5, 0, 1)); p3(alvo, GL, [.16, this.C[1] + .1, .55]); p3(alvo, DL, [-.05, 1, .04]); p3(alvo, EL, [1, 0, -.1]); p3(alvo, GR, [mist(.1, -.16, d), this.C[1] + .13, mist(.45, -.02, d)]); alvo[CT] = -.95; alvo[QT] = -.5; alvo[HT] = 0; k = 18; }
        else if (bate[0]) { const s = bate[0]; golpe(alvo, s, -.05 - .06 * u, m, bs, this.C); if (s.k === 'g') this.giro = -.5 * suave(u); alvo[LO] = this.G.lo || 0; k = u > .8 ? 30 : 15; alvo[CX] = bs[CX]; if (e.g && e.g.pula && u > .5) { alvo[FR + 1] = .4; alvo[FL + 1] = .3; alvo[FR + 2] = .2; alvo[FL + 2] = -.2; } if (e.alto) alvo[QY] += .05; }
      } else if ((est === 'bate' || est === 'recupera') && bate) {
        const tb = est === 'bate' ? e.t : e.of ? .16 + e.t : e.t, T1 = e.of ? .13 : .09, T2 = e.of ? .16 + e.g.rec * .55 : .3;
        if (this.G.larga && !(e.g && !e.g.joga)) { this.oca = T_.arma === 'frasco' && tb < .55 ? 1 : 0; if (tb < .3) { this.G.larga(alvo, tb, this.C); k = 40; } }
        else if (T_.arma === 'arco') { if (tb < .25) { p3(alvo, GL, [.16, this.C[1] + .1, .55]); p3(alvo, DL, [-.05, .95, .3]); p3(alvo, EL, [1, 0, -.1]); p3(alvo, GR, [-.4, this.C[1] + .1, -.1]); alvo[CT] = -.95; alvo[QT] = -.5; } }
        else if (tb < T2 && bate[0]) { const s = bate[0], u = lim(tb / T1, 0, 1); golpe(alvo, s, u + (tb > T1 ? .06 : 0), m, bs, this.C); if (s.k === 'g') this.giro = TAU * s.v * (1 - Math.pow(1 - lim(tb / .3, 0, 1), 2)); alvo[LO] = this.G.lo || 0; alvo[CX] = bs[CX]; k = 60; }
      } else if (est === 'sopra' && bate && bate[0]) { const s = bate[0], w = e.t * 8.5; if (s.k === 'g') { p3(alvo, GR, [-.1 + Math.sin(w) * .16, this.C[1] + .66, .1 + Math.cos(w) * .16]); p3(alvo, DR, [Math.sin(w), .1, Math.cos(w)]); p3(alvo, ER, [0, 1, 0]); p3(alvo, GL, [.5, this.C[1] - .05, .1]); alvo[LW] = 0; alvo[CT] = Math.sin(w) * .22; alvo[CR] = Math.cos(w) * .08; alvo[CP] = -.06; k = 60; } else { golpe(alvo, s, .92 + Math.sin(e.t * 46) * .02, m, bs, this.C); alvo[CP] += .1; k = 40; } }
      else if (est === 'tonto') { const u = 1 - suave(e.t / (e.tt || .4)), s = e.id % 2 ? 1 : -1; alvo[CP] = -.5 * u + .1; alvo[CT] = s * .55 * u; alvo[HP] = .5 * u; alvo[CR] = s * .2 * u; alvo[QY] -= .1 * u; p3(alvo, GR, [-.48, 1.12 + .2 * u, .12]); p3(alvo, GL, [.48, 1.12 + .2 * u, .1]); alvo[LW] = 0; k = 30; }
      else if (est === 'voo' || est === 'caido') { alvo[LW] = 0; alvo[CP] = -.35; alvo[HP] = -.2; p3(alvo, GR, [-.52, 1.55, .1 + .2 * Math.sin(t * 9 + this.sem * 9)]); p3(alvo, DR, [-.6, .5, .3]); p3(alvo, GL, [.5, 1.5, -.05]); p3(alvo, FR, [-.2, .24, .3]); p3(alvo, FL, [.22, .12, -.16]); alvo[FRP] = .5; alvo[FLP] = .6; k = 12; }
      else if (est === 'entra' || est === 'fase') { const u = suave(lim(e.t / .45, 0, 1)); golpe(t2, { k: 'c', p: 82, de: 150, ate: 0, arma: 3 }, 0, m, bs, this.C); mix(alvo, bs, t2, u); if (!m.par) { alvo[LW] = 0; p3(alvo, GL, [.6, 1.4, .2]); } alvo[CP] = -.3 * u; alvo[HP] = -.2 * u; p3(alvo, FR, [-.26, m.p, .1]); p3(alvo, FL, [.28, m.p, -.1]); alvo[QY] = -.12; alvo[CX] = Math.sin(t * 20) * .05; k = 9; }
      else if (est === 'guarda') { p3(alvo, GR, [-.28, this.C[1], .4]); p3(alvo, DR, [1, .3, .1]); p3(alvo, ER, [0, .2, 1]); alvo[LW] = 0; p3(alvo, GL, [.4, this.C[1] + .06, .34]); alvo[CT] = 0; alvo[QY] -= .1; k = 26; }
      else if (est === 'quebrado' || est === 'cai') { P3cai(alvo, 1, this); if (est === 'quebrado') alvo[CR] = Math.sin(t * 5) * .08; k = 10; }
      else if (est === 'recua') { alvo[CP] = .5; alvo[QY] -= .2; }
      if (e.acena && e.acena(alvo, t, this) === true) direto = true;
    }
    if (this.novo) { P.set(alvo); this.novo = false; } else if (direto) P.set(alvo); else { const f = 1 - Math.exp(-k * dt); for (let i = 0; i < NP; i++) P[i] += (alvo[i] - P[i]) * f; }
    // Corpo jogado no ar: gira em torno do próprio centro e termina deitado.
    if (est === 'voo') this.ang = e.gira; else if (est === 'caido') { const a = Math.round((this.ang - PI / 2) / PI) * PI + PI / 2; this.ang += (a - this.ang) * (1 - Math.exp(-14 * dt)); } else if (this.ang) { const a = Math.round(this.ang / TAU) * TAU; this.ang += (a - this.ang) * (1 - Math.exp(-11 * dt)); if (Math.abs(a - this.ang) < .01) this.ang = 0; }
  }
  correPose(P, u) { P[QY] -= .26 * u; P[CP] = .62 * u + P[CP] * (1 - u); P[HP] = -.5 * u; P[FR + 2] = .42; P[FL + 2] = -.55; P[FR + 1] = this.m.p + .02; P[FL + 1] = this.m.p + .14; P[FLP] = .9; if (!this.G.par) { p3(P, GL, [.4, 1.0, -.25]); P[LW] = 0; } }
  // Escreve os 16 ossos (3 linhas de 4) no lugar reservado da textura.
  escreve(D, o, x, y, z, yaw, esc, e, t, piso, salas, chegada) {
    const P = this.P, m = this.m, T_ = this.T; this.off = o; esc = esc * m.esc * this.escP;
    if (T_.fixo || T_.bicho) { this.especial(D, o, x, y, z, yaw, esc, e, t); return; }
    const Yq = this.alt - .02 + P[QY];
    rot(R9, P[QT], P[QP], P[QR]); poe(0, R9, P[QX], Yq, P[QZ]); const cx = P[QX] + R9[1] * m.w, cy = Yq + R9[4] * m.w, cz = P[QZ] + R9[7] * m.w;
    const hR = [P[QX] - R9[0] * m.q - R9[1] * .03, Yq - R9[3] * m.q - R9[4] * .03, P[QZ] - R9[6] * m.q - R9[7] * .03], hL = [P[QX] + R9[0] * m.q - R9[1] * .03, Yq + R9[3] * m.q - R9[4] * .03, P[QZ] + R9[6] * m.q - R9[7] * .03];
    rot(R9, P[CT], P[CP], P[CR]); poe(1, R9, cx, cy, cz); const k = m.k * .84, sR = [cx - R9[0] * m.o + R9[1] * k, cy - R9[3] * m.o + R9[4] * k, cz - R9[6] * m.o + R9[7] * k], sL = [cx + R9[0] * m.o + R9[1] * k, cy + R9[3] * m.o + R9[4] * k, cz + R9[6] * m.o + R9[7] * k], nk = m.k + .01, nx = cx + R9[1] * nk, ny = cy + R9[4] * nk, nz = cz + R9[7] * nk;
    if (T_.asas) { const ab = e && (e.alto > .1 || e.est === 'entra' || e.est === 'carrega') ? 1 : .25, fl = Math.sin(t * (ab > .5 ? 11 : 2.2)) * (ab > .5 ? .5 : .1); this.bal += (ab - this.bal) * .12; const a = this.bal; for (const [b, s] of [[14, 1], [15, -1]]) { const w = [R9[0] * s * .1 + R9[1] * .36 - R9[2] * .16, R9[3] * s * .1 + R9[4] * .36 - R9[5] * .16, R9[6] * s * .1 + R9[7] * .36 - R9[8] * .16]; rot(r2, P[CT] + s * mist(1.15, .15, a), P[CP] * .6, s * (mist(-.75, .25, a) + fl)); poe(b, r2, cx + w[0], cy + w[1], cz + w[2]); } }
    else if (T_.cauda) { const y = P[QT] + Math.sin(t * 2.4 + this.sem * 9) * .2 + P[CX] * 2.4; rot(r2, y, .1 + P[CP] * .75 + Math.sin(t * 1.7 + this.sem * 5) * .05, 0); poe(15, r2, P[QX] - Math.sin(P[QT]) * .08, Yq + .02, P[QZ] - Math.cos(P[QT]) * .08); }
    else { const bx = -R9[2] * .17 + R9[1] * .3, by = -R9[5] * .17 + R9[4] * .3, bz = -R9[8] * .17 + R9[7] * .3; rot(r2, P[CT] * .9, P[CP] * .8 - .04, P[CR] + P[CX]); poe(15, r2, cx + bx, cy + by, cz + bz); }
    rot(R9, P[CT] * .3 + P[HT], P[HP] + P[CP] * .45, P[HR]); poe(2, R9, nx, ny, nz);
    // Braços e armas
    const l2 = m.a + .05; ik(sR, [P[GR], P[GR + 1], P[GR + 2]], m.b, l2, -.55, -.75, -.45, false); limb(3, sR, J, -Q[0], -Q[1], -Q[2]); limb(4, J, F_, -Q[0], -Q[1], -Q[2]); const hx = F_[0], hy = F_[1], hz = F_[2];
    eixo(13, hx, hy, hz, P[DR], P[DR + 1], P[DR + 2], P[ER], P[ER + 1], P[ER + 2]);
    if (this.oca) for (let i = 156; i < 168; i++) if (i % 4 !== 3) B[i] = 0;
    let lx = P[GL], ly = P[GL + 1], lz = P[GL + 2]; const w = P[LW]; if (w > .01) { const v = B[13 * 12 + 1] * P[LO], u = B[13 * 12 + 5] * P[LO], q = B[13 * 12 + 9] * P[LO]; lx += (hx + v - lx) * w; ly += (hy + u - ly) * w; lz += (hz + q - lz) * w; }
    ik(sL, [lx, ly, lz], m.b, l2, .55, -.75, -.45, false); limb(5, sL, J, -Q[0], -Q[1], -Q[2]); limb(6, J, F_, -Q[0], -Q[1], -Q[2]);
    if (!T_.asas) eixo(14, F_[0], F_[1], F_[2], P[DL], P[DL + 1], P[DL + 2], P[EL], P[EL + 1], P[EL + 2]);
    // Pernas
    // A correção de altura não altera a inclinação da bota nem a trajetória do golpe.
    // Na chegada o pé ainda não passou por assenta(). O limite vertical
    // segue o dessa etapa. Nos demais contatos só resta ajustar a borda.
    const contato = piso || chegada, limite = chegada ? .42 : .12;
    const peso = contato && this.apoioParado ? suave(this.apoioParado) : 0;
    const faces = peso && salas ? rampaGiro(salas[contato.salaEm(x, z)], x, z, esc) : null;
    const peR = [P[FR], P[FR + 1], P[FR + 2]], ladoR = -.16 + P[QT] * .5;
    const rampaR = piso ? assenta(piso, peR, x, y, z, yaw + this.giro, ladoR, esc) : 0;
    if (peso) apoiaGiro(contato, peR, x, y, z, yaw + this.giro, ladoR, esc, P[FRP] - rampaR, peso, faces, limite);
    ik(hR, peR, m.c, m.n, -.2, .05, 1); limb(7, hR, J, Q[0], Q[1], Q[2]); limb(8, J, F_, Q[0], Q[1], Q[2]); rot(R9, ladoR, P[FRP] - rampaR, 0); poe(9, R9, F_[0], F_[1], F_[2]);
    const peL = [P[FL], P[FL + 1], P[FL + 2]], ladoL = .16 + P[QT] * .5;
    const rampaL = piso ? assenta(piso, peL, x, y, z, yaw + this.giro, ladoL, esc) : 0;
    if (peso) apoiaGiro(contato, peL, x, y, z, yaw + this.giro, ladoL, esc, P[FLP] - rampaL, peso, faces, limite);
    ik(hL, peL, m.c, m.n, .2, .05, 1); limb(10, hL, J, Q[0], Q[1], Q[2]); limb(11, J, F_, Q[0], Q[1], Q[2]); rot(R9, ladoL, P[FLP] - rampaL, 0); poe(12, R9, F_[0], F_[1], F_[2]);
    raiz(D, o, x, y, z, yaw + this.giro, esc, this.ang, e, this.alt); if (T_.trupe) this.trupe(D, o, t);
  }
  // Elfa e bardo: a joia flutua no cajado (osso 16) e as pálpebras (17) aparecem só na hora de piscar.
  trupe(D, o, t) {
    const a = o + 156, b = o + 192, c = o + 24, d = o + 204, s = Math.sin(t * 1.7 + this.sem * 9) * .013 - .001, u = (t * .27 + this.sem) % 1, z = u < .035 || u > .5 && u < .53 || u > .555 && u < .585 ? 1 : 1e-4;
    for (let i = 0; i < 12; i++) { const e = i % 4 === 3; D[b + i] = D[a + i] + (e ? D[a + i - 2] * s : 0); D[d + i] = D[c + i] * (e ? 1 : z); }
  }
  especial(D, o, x, y, z, yaw, esc, e, t) {
    B.fill(0); const I = (b, X, Y, Z, a, p, r) => { rot(R9, a || 0, p || 0, r || 0); poe(b, R9, X, Y, Z); }; for (let i = 0; i < 16; i++) I(i, 0, 0, 0);
    if (this.T.bicho) { const s = Math.sin(t * 1.5); I(0, 0, 0, 0); I(2, 0, .74 + s * .008, .36, Math.sin(t * .4) * .45, .05 + s * .03, Math.sin(t * .27) * .1); I(15, 0, .06, -.42, Math.sin(t * 1.1) * .25, 0, 0); }
    else { const b = e.bal || 0, a = Math.sin(b * 16) * b * .45, c = Math.cos(yaw), s = Math.sin(yaw), kx = (e.balX || 0) * c - (e.balZ || 0) * s, kz = (e.balX || 0) * s + (e.balZ || 0) * c; I(0, 0, .95, 0); I(1, 0, 1.12, 0, a * .6, a * kz, -a * kx); }
    raiz(D, o, x, y, z, yaw, esc, 0, e, .95);
  }
  // Ponto do mundo preso a um osso.
  ponto(D, b, x, y, z, r) { const i = this.off + b * 12; r = r || []; for (let k = 0; k < 3; k++) r[k] = D[i + k * 4] * x + D[i + k * 4 + 1] * y + D[i + k * 4 + 2] * z + D[i + k * 4 + 3]; return r; }
};
const t3b = new Float32Array(NP + 1), r2 = new Float32Array(9), J = [0, 0, 0], F_ = [0, 0, 0], Q = [0, 0, 0], q1 = e => e.q ? e.q.carga : .5;
// De joelhos, apoiado na arma.
function P3cai(P, u, b) { const m = b.m; const v = new Float32Array(P); v[QY] = -(m.c + .02); v[QZ] = -.05; v[QP] = .1; v[QT] = 0; v[CP] = .55; v[CT] = -.12; v[HP] = .45; p3(v, GR, [-.12, .8, .42]); p3(v, DR, b.m.par ? [-.2, -.6, .5] : [.05, -1, .14]); p3(v, ER, [1, 0, 0]); p3(v, GL, b.m.par ? [.3, .55, .3] : [.1, .9, .4]); v[LW] = 0; p3(v, FR, [-.16, m.p + .03, -.42]); v[FRP] = 1.2; p3(v, FL, [.17, m.p, .16]); v[FLP] = 0; for (let i = 0; i < NP; i++) P[i] += (v[i] - P[i]) * u; }
function rot(o, y, x, z) { const a = Math.cos(y), b = Math.sin(y), c = Math.cos(x), d = Math.sin(x), e = Math.cos(z), f = Math.sin(z); o[0] = a * e + b * d * f; o[1] = -a * f + b * d * e; o[2] = b * c; o[3] = c * f; o[4] = c * e; o[5] = -d; o[6] = -b * e + a * d * f; o[7] = b * f + a * d * e; o[8] = a * c; }
function poe(b, r, x, y, z) { const i = b * 12; B[i] = r[0]; B[i + 1] = r[1]; B[i + 2] = r[2]; B[i + 3] = x; B[i + 4] = r[3]; B[i + 5] = r[4]; B[i + 6] = r[5]; B[i + 7] = y; B[i + 8] = r[6]; B[i + 9] = r[7]; B[i + 10] = r[8]; B[i + 11] = z; }
// Dois ossos: acha a junta (J), a ponta alcançada (F_) e o lado para onde a junta dobra (Q).
// Lê a inclinação sob a bota antes de resolver o joelho. A animação
// conserva o balanço no ar e a distância que o pé já tinha do piso.
function assenta(piso, alvo, x, y, z, giro, yaw, esc) {
  const c = Math.cos(giro), s = Math.sin(giro);
  const px = x + esc * (c * alvo[0] + s * alvo[2]), pz = z + esc * (c * alvo[2] - s * alvo[0]);
  const dx = Math.sin(giro + yaw) * esc, dz = Math.cos(giro + yaw) * esc;
  const ponta = piso.altura(px + .18 * dx, pz + .18 * dz), calcanhar = piso.altura(px - .08 * dx, pz - .08 * dz);
  const meio = piso.altura(px, pz);
  if (ponta === y && calcanhar === y && meio === y) return 0;
  // A borda de um patamar não deve puxar um pé até o andar de baixo.
  if (Math.max(Math.abs(ponta - y), Math.abs(calcanhar - y), Math.abs(meio - y)) > .58 * esc) return 0;
  const ang = lim(Math.atan2(ponta - calcanhar, .26 * esc), -.69, .69);
  const apoio = Math.max(meio, (.18 * calcanhar + .08 * ponta) / .26);
  alvo[1] += lim((apoio - y) / esc, -.34, .42) + .086 * (1 / Math.cos(ang) - 1);
  return ang;
}
// Base da sola do Campeão em 05-elenco, largura 1,06 e
// chanfro de 1 cm. Mantém a inclinação do golpe e ergue só o tornozelo
// necessário para o primeiro ponto de contato, antes da dobra do joelho.
const solaGiro = [[-.04625, .20995], [.04625, .20995], [.05625, .19995], [.05625, -.08335],
  [.04625, -.09335], [-.04625, -.09335], [-.05625, -.08335], [-.05625, .19995]];
// A rampa visível pode começar um pouco acima da altura de colisão.
// Guarda apenas os triângulos do piso próximos do herói, por sala.
const pisosGiro = new WeakMap();
function rampaGiro(sala, x, z, esc) {
  const g = sala?.p?.geometry, perto = .8 * esc;
  if (!g || g.index || !sala.s.plat.some(p => {
    const d = BT.geo.sd(p.f, x, z);
    return d > -perto && d < p.rampa + perto;
  })) return null;
  const anterior = pisosGiro.get(g);
  if (anterior && anterior.esc >= esc && Math.abs(x - anterior.x) < 2 && Math.abs(z - anterior.z) < 2) return anterior.faces;
  const faces = [], p = g.attributes.position.array, r = 2 + perto;
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i], az = p[i+2], bx = p[i+3], bz = p[i+5], cx = p[i+6], cz = p[i+8];
    if (Math.max(ax,bx,cx) < x-r || Math.min(ax,bx,cx) > x+r || Math.max(az,bz,cz) < z-r || Math.min(az,bz,cz) > z+r) continue;
    const det = (bx-ax)*(cz-az) - (cx-ax)*(bz-az);
    if (Math.abs(det) < 1e-8) continue;
    const ay = p[i+1], dyB = p[i+4]-ay, dyC = p[i+7]-ay;
    const gx = (dyB*(cz-az) - dyC*(bz-az))/det, gz = ((bx-ax)*dyC - (cx-ax)*dyB)/det;
    faces.push({ ax, ay, az, gx, gz, limites: BT.geo.planos([[ax,az],[bx,bz],[cx,cz]]).pl });
  }
  if (!faces.length) return null;
  pisosGiro.set(g, { x, z, esc, faces });
  return faces;
}
function apoiaGiro(piso, pe, x, y, z, giro, lado, esc, ang, peso, faces, limite) {
  const c = Math.cos(giro), s = Math.sin(giro), dx = Math.sin(giro + lado), dz = Math.cos(giro + lado);
  const px = x + esc * (c * pe[0] + s * pe[2]), pz = z + esc * (c * pe[2] - s * pe[0]);
  const cp = Math.cos(ang), sp = Math.sin(ang);
  let altura = pe[1];
  if (!faces) {
    for (const [u, v] of solaGiro) {
      const f = v * cp - .086 * sp;
      const X = px + esc * (u * dz + f * dx), Z = pz + esc * (f * dz - u * dx);
      const h = (piso.altura(X, Z) - y) / esc;
      if (Math.abs(h) > .58) return;
      altura = Math.max(altura, h + .086 * cp + v * sp);
    }
  } else {
    // Recorta no plano da sola. A ponta pode encostar entre vértices
    // e a bota pode ficar vertical na esquiva sem dividir pelo cosseno.
    for (const face of faces) {
      let area = solaGiro;
      for (const l of face.limites) {
        const frente = l.nx * dx + l.nz * dz, lado = l.nx * dz - l.nz * dx;
        const d = (l.d - l.nx * px - l.nz * pz) / esc + .086 * sp * frente;
        area = BT.geo.corta(area, -lado, -frente * cp, -d);
        if (!area.length) break;
      }
      for (const [u, v] of area) {
        const f = v * cp - .086 * sp;
        const X = px + esc * (u * dz + f * dx), Z = pz + esc * (f * dz - u * dx);
        const h = (face.ay + face.gx*(X-face.ax) + face.gz*(Z-face.az) - y)/esc;
        if (Math.abs(h) > .58) continue;
        altura = Math.max(altura, h + .086 * cp + v * sp);
      }
    }
  }
  pe[1] += peso * lim(altura - pe[1], 0, limite);
}
function ik(S, A, l1, l2, px, py, pz) {
  let dx = A[0] - S[0], dy = A[1] - S[1], dz = A[2] - S[2], d = Math.hypot(dx, dy, dz) || 1e-4; const u = dx / d, v = dy / d, w = dz / d; d = Math.min(l1 + l2 - .004, Math.max(Math.abs(l1 - l2) + .02, d));
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), k = px * u + py * v + pz * w; let x = px - u * k, y = py - v * k, z = pz - w * k; const n = Math.hypot(x, y, z) || 1; x /= n; y /= n; z /= n;
  J[0] = S[0] + u * a + x * h; J[1] = S[1] + v * a + y * h; J[2] = S[2] + w * a + z * h; F_[0] = S[0] + u * d; F_[1] = S[1] + v * d; F_[2] = S[2] + w * d; Q[0] = x; Q[1] = y; Q[2] = z;
}
function base3(i, x, y, z, yx, yy, yz, zx, zy, zz) { let l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; const k = zx * yx + zy * yy + zz * yz; zx -= yx * k; zy -= yy * k; zz -= yz * k; l = Math.hypot(zx, zy, zz); if (l < 1e-4) { zx = -yy; zy = yx; zz = 0; l = Math.hypot(zx, zy) || 1; } zx /= l; zy /= l; zz /= l; B[i] = yy * zz - yz * zy; B[i + 1] = yx; B[i + 2] = zx; B[i + 3] = x; B[i + 4] = yz * zx - yx * zz; B[i + 5] = yy; B[i + 6] = zy; B[i + 7] = y; B[i + 8] = yx * zy - yy * zx; B[i + 9] = yz; B[i + 10] = zz; B[i + 11] = z; }
function limb(b, A, C, hx, hy, hz) { base3(b * 12, A[0], A[1], A[2], A[0] - C[0], A[1] - C[1], A[2] - C[2], hx, hy, hz); }
// Arma: Y na direção, X no fio. Z sai do produto dos dois.
function eixo(b, x, y, z, dx, dy, dz, ex, ey, ez) { const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; base3(b * 12, x, y, z, dx, dy, dz, ey * dz - ez * dy, ez * dx - ex * dz, ex * dy - ey * dx); }
function raiz(D, o, x, y, z, yaw, s, ang, e, alt) {
  const c = Math.cos(yaw), n = Math.sin(yaw); let r00 = c * s, r01 = 0, r02 = n * s, r10 = 0, r11 = s, r12 = 0, r20 = -n * s, r21 = 0, r22 = c * s, tx = x, ty = y, tz = z;
  if (ang) { // gira em torno do eixo (gx, gz) no centro do corpo
    const a = e.gx || 1, b = e.gz || 0, C = Math.cos(ang), S = Math.sin(ang), k = 1 - C, m = [C + a * a * k, -b * S, a * b * k, b * S, C, -a * S, a * b * k, a * S, C + b * b * k], h = alt * s, cy = y + mist(h, .24 * s, Math.abs(S));
    const q = [r00, 0, r02, 0, r11, 0, r20, 0, r22], g = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g[i * 3 + j] = m[i * 3] * q[j] + m[i * 3 + 1] * q[3 + j] + m[i * 3 + 2] * q[6 + j];
    [r00, r01, r02, r10, r11, r12, r20, r21, r22] = g; tx = x - m[1] * h; ty = cy - m[4] * h; tz = z - m[7] * h;
  }
  for (let b = 0; b < 16; b++) { const i = b * 12, k = o + i; for (let j = 0; j < 4; j++) { const p = B[i + j], q = B[i + 4 + j], w = B[i + 8 + j], f = j === 3; D[k + j] = r00 * p + r01 * q + r02 * w + (f ? tx : 0); D[k + 4 + j] = r10 * p + r11 * q + r12 * w + (f ? ty : 0); D[k + 8 + j] = r20 * p + r21 * q + r22 * w + (f ? tz : 0); } }
}
BT.POSE = { golpe, QX, QY, QZ, QP, QT, QR, CP, CT, CR, HP, HT, HR, GR, DR, ER, GL, DL, EL, FR, FL, LW, LO, CX, p3, GUARDA, BATE, c, pt, rot, ik, base3, B, J, F_, Q };

/* ───────── Pano: capas e fitas com peso, uma malha só ───────── */
BT.Pano = class {
  constructor(cena, o) {
    const T = G.THREE; this.c = o.col; this.l = o.lin; this.L = o.comp / (o.lin - 1); const n = this.c * this.l; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.o = o; this.ini = true;
    const g = this.g = new T.BufferGeometry(), idx = []; g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)); const co = new Float32Array(n * 3), a = BT.rgb(o.cor), b = BT.rgb(o.cor2);
    for (let j = 0; j < this.l; j++) for (let i = 0; i < this.c; i++) { const u = Math.pow(j / (this.l - 1), 1.6); for (let k = 0; k < 3; k++) co[(j * this.c + i) * 3 + k] = a[k] + (b[k] - a[k]) * u; } g.setAttribute('color', new T.BufferAttribute(co, 3));
    for (let j = 0; j < this.l - 1; j++) for (let i = 0; i < this.c - 1; i++) { if (o.fitas && i % 2) continue; const q = j * this.c + i; idx.push(q, q + this.c, q + 1, q + 1, q + this.c, q + this.c + 1); } g.setIndex(idx);
    this.m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .85, emissive: o.luz ? new T.Color('#' + o.luz) : 0, emissiveIntensity: o.luz ? .14 : 0 })); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false; cena.add(this.m);
  }
  // topo: pontos presos; cen/raio: cápsula do corpo para o pano não entrar nele.
  passo(dt, topo, cen, raio, chao, t) {
    const { c, l, p, v, L } = this, n = c * l; dt = Math.min(dt, 1 / 30);
    if (this.ini || Math.hypot(p[0] - topo[0][0], p[2] - topo[0][2]) > 4) { this.ini = false; for (let j = 0; j < l; j++) for (let i = 0; i < c; i++) { const q = (j * c + i) * 3; p[q] = v[q] = topo[i][0]; p[q + 1] = v[q + 1] = topo[i][1] - j * L; p[q + 2] = v[q + 2] = topo[i][2]; } }
    const d = Math.exp(-2.6 * dt), g = -9 * dt * dt;
    for (let i = c; i < n; i++) { const q = i * 3, w = Math.sin(t * 2.1 + i * .7 + p[q] * .5) * .9 + .4; for (let k = 0; k < 3; k++) { const x = p[q + k], y = v[q + k]; v[q + k] = x; p[q + k] = x + (x - y) * d; } p[q + 1] += g; p[q] += w * 1.3 * dt * dt; p[q + 2] += Math.cos(t * 1.7 + i) * 1.2 * dt * dt; }
    for (let i = 0; i < c; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = topo[i][k];
    const liga = (a, b, D, fa) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], q = Math.hypot(x, y, z) || 1e-5, f = (q - D) / q, ka = fa ? 0 : .5, kb = 1 - ka; p[a] += x * f * ka; p[a + 1] += y * f * ka; p[a + 2] += z * f * ka; p[b] -= x * f * kb; p[b + 1] -= y * f * kb; p[b + 2] -= z * f * kb; };
    for (let it = 0; it < 4; it++) {
      for (let j = 1; j < l; j++) for (let i = 0; i < c; i++) liga(((j - 1) * c + i) * 3, (j * c + i) * 3, L, j === 1);
      for (let j = 1; j < l; j++) for (let i = 0; i < c - 1; i++) if (!this.o.fitas || !(i % 2)) liga((j * c + i) * 3, (j * c + i + 1) * 3, this.o.larg / (c - 1) * (1 + j / l * (this.o.abre || 0)), false);
      for (let i = c; i < n; i++) { const q = i * 3; const x = p[q] - cen[0], z = p[q + 2] - cen[2], r = Math.hypot(x, z) || 1e-4; if (r < raio && p[q + 1] < cen[1]) { p[q] = cen[0] + x / r * raio; p[q + 2] = cen[2] + z / r * raio; } if (p[q + 1] < chao + .03) p[q + 1] = chao + .03; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
  fora() { this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); }
};
})(typeof window !== 'undefined' ? window : globalThis);
