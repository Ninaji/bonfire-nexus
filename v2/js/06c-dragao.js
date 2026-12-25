// Pose de quem anda em quatro patas: o dragão do esgoto (dois corpos do elenco, 35 ossos) e as crias (um corpo, 18).
// Mesma conversa de BT.Boneco: atualiza() lê o estado da batalha, escreve() põe os ossos na textura.
(function (G) {
'use strict';
const BT = G.BT, { lim, mist, suave } = BT, { ik, J, F_, Q, rot } = BT.POSE, PI = Math.PI, TAU = PI * 2;
// Pose em números. Ângulos de elevação: positivo sobe. Pés: deslocamento (x, y, z) a partir do lugar de descanso.
const BY = 0, BZ = 1, BP = 2, BR = 3, BW = 4, AR = 5, TW = 6, N1 = 7, N2 = 8, N3 = 9, NY = 10, HP = 11, HY = 12, HR = 13, MA = 14, WA = 15, WB = 16, TY = 17, TP = 18, TC = 19, P0 = 20, ES = 32, NP = 33; // ES: quanto o pescoço estica além do normal
const FD = P0, FE = P0 + 3, TD = P0 + 6, TE = P0 + 9; // pés: frente direita, frente esquerda, trás direita, trás esquerda
const RIG = {
  dragao: { ht: 1.42, hz: -1.05, a: .5, b: .55, meio: 17, pes: [0, .3, .84], pesc: [[4, .56], [5, .54], [6, .5]], boca: [0, -.07, .02], olha: [1.02, 1.08, .42], cab: -.1, rabo: [.1, -.68], cauda: [.72, .72, .68, .62, .55], desce: [-.3, -.36, -.2, .08, .3],
    perna: [[7, -.62, 1, .22, .78, .72, .195, -1], [10, .62, 1, .22, .78, .72, .195, -1], [13, -.5, 0, -.12, .82, .76, .185, 1], [15, .5, 0, -.12, .82, .76, .185, 1]], passo: 3.5, ergue: .42, asa: [.4, .52, .02] },
  cria: { ht: .8, hz: -.34, a: .16, b: .18, meio: -1, pes: [0, .13, .36], pesc: [[4, .42]], boca: [0, -.04, .03], olha: [.72], cab: -.06, rabo: [.05, -.36], cauda: [.42, .4, .42], desce: [-.22, .06, .34],
    perna: [[5, -.29, 1, .08, .38, .37, .105, -1], [7, .29, 1, .08, .38, .37, .105, -1], [9, -.25, 0, -.06, .4, .37, .105, 1], [11, .25, 0, -.06, .4, .37, .105, 1]], passo: 1.7, ergue: .2, asa: [.2, .28, -.04] }
};
const A = new Float32Array(216), C = new Float32Array(216), R0 = new Float32Array(9), Rm = new Float32Array(9), Rc = new Float32Array(9), R1 = new Float32Array(9), R2 = new Float32Array(9), R3 = new Float32Array(9), M = new Float32Array(9);
const bota = (D, b, r, x, y, z) => { const i = b * 12; D[i] = r[0]; D[i + 1] = r[1]; D[i + 2] = r[2]; D[i + 3] = x; D[i + 4] = r[3]; D[i + 5] = r[4]; D[i + 6] = r[5]; D[i + 7] = y; D[i + 8] = r[6]; D[i + 9] = r[7]; D[i + 10] = r[8]; D[i + 11] = z; };
const vai = (r, x, y, z, o) => [o[0] + r[0] * x + r[1] * y + r[2] * z, o[1] + r[3] * x + r[4] * y + r[5] * z, o[2] + r[6] * x + r[7] * y + r[8] * z];
const vezes = (o, a, b) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
// Base a partir de dois vetores: Y e um lado aproximado para Z.
function eixos(o, yx, yy, yz, zx, zy, zz) { let l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; const k = zx * yx + zy * yy + zz * yz; zx -= yx * k; zy -= yy * k; zz -= yz * k; l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l; o[0] = yy * zz - yz * zy; o[1] = yx; o[2] = zx; o[3] = yz * zx - yx * zz; o[4] = yy; o[5] = zy; o[6] = yx * zy - yy * zx; o[7] = yz; o[8] = zz; return o; }
const pe3 = (P, i, x, y, z) => { P[i] = x; P[i + 1] = y; P[i + 2] = z; }, pulso = (w, k) => w < 0 ? 0 : Math.exp(-w * k) * Math.min(1, w * 60);
const PESC = [N1, N2, N3, NY, HP, HY, HR, MA], Z = new Float32Array(NP), patas = (P, fx, fy, fz, tx, ty, tz) => { pe3(P, FD, -fx, fy, fz); pe3(P, FE, fx, fy, fz); pe3(P, TD, -tx, ty, tz); pe3(P, TE, tx, ty, tz); };
const pescoco = (P, a, b, c, h, m) => { P[N1] = a; P[N2] = b; P[N3] = c; P[HP] = h; if (m != null) P[MA] = m; };

/* ───────── Golpes: u é a carga (0 a 1); w são os segundos depois que o golpe saiu ───────── */
const GOLPE = {
  mordida(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.2, 0, 1)); pescoco(P, mist(1, 1.5, d), mist(1.08, 2.15, d), mist(.42, 1.0, d), mist(-.1, -.3, d), .1 + .5 * d); P[BZ] = -.4 * d; P[BP] = .1 * d; P[BY] -= .14 * d; P[WA] = .28 * d; P[TP] = .3 * d; return 13; }
    pescoco(P, .34, .02, -.16, -.12, w < .07 ? .95 : 0); P[BZ] = .5; P[BP] = -.1; P[BY] -= .16; P[WA] = .4; P[WB] = .2; P[TP] = -.1; return 48;
  },
  patada(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.25, 0, 1)); P[TW] = -.5 * d; P[BR] = .2 * d; P[BP] = .34 * d; pe3(P, FD, -.72 * d, 2.0 * d, .62 * d); pescoco(P, 1.05, 1.2, .4, -.18, .4); P[NY] = .3 * d; P[WA] = .35 * d; P[BZ] = -.15 * d; return 15; }
    const v = lim(w / .13, 0, 1); P[TW] = .55; P[BR] = -.16; P[BP] = -.08; P[BZ] = .3; pe3(P, FD, mist(-.6, 1.0, v), mist(1.2, .06, v), mist(.9, .85, v)); pescoco(P, .85, .8, .2, -.2, .5); P[NY] = -.3; P[WA] = .3; return 42;
  },
  cauda(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.2, 0, 1)); P[BW] = .4 * d; P[TW] = .35 * d; P[TY] = -1.15 * d; P[TP] = .22 * d; P[BY] -= .16 * d; P[NY] = 1.1 * d; pescoco(P, .95, .85, .3, -.1, .3); P[WA] = .25 * d; return 14; }
    P[BW] = -.55; P[TW] = -.4; P[TY] = 1.35; P[TP] = .12; P[BY] -= .22; P[NY] = -.7; pescoco(P, .8, .7, .2, -.1, .55); P[WA] = .55; P[WB] = .25; pe3(P, TD, -.18, 0, .1); pe3(P, TE, .18, 0, -.1); return 26;
  },
  sopro(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.35, 0, 1)), f = lim((u - .82) * 6, 0, 1); pescoco(P, mist(1.02, 1.55, d), mist(1.08, 2.1, d), mist(.42, 1.35, d), mist(-.1, .5, d), .05 + .4 * f); P[BP] = .2 * d; P[BZ] = -.4 * d; P[WA] = .8 * d; P[WB] = .55 * d; P[AR] = .12 * d; P[TP] = .2 * d; return 9; }
    return null;
  },
  cuspe(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.3, 0, 1)); pescoco(P, 1.2, mist(1.1, 1.7, d), mist(.42, 1.1, d), mist(-.1, .28, d), .45 * d); P[BP] = .1 * d; P[BZ] = -.2 * d; P[WA] = .4 * d; return 14; }
    const q = pulso(w, 10) + pulso(w - .3, 10) + pulso(w - .6, 10); pescoco(P, .95 + .2 * q, .85 + .55 * q, .15 + .55 * q, .02 + .4 * q, .25 + .7 * q); P[BZ] = .12 - .22 * q; P[WA] = .35; return 34;
  },
  pisao(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.3, 0, 1)); P[BP] = .92 * d; P[AR] = .12 * d; P[BY] -= .12 * d; P[BZ] = -.25 * d; pescoco(P, mist(1, 1.5, d), mist(1.08, 1.35, d), mist(.4, .55, d), .02, .15 + .5 * d); P[WA] = d; P[WB] = .8 * d; pe3(P, FD, -.08 * d, 1.75 * d, -.1 * d); pe3(P, FE, .08 * d, 1.55 * d, .05 * d); P[TP] = -.32 * d; return 11; }
    P[BP] = -.16; P[AR] = -.08; P[BY] -= .3 * Math.exp(-w * 5); pescoco(P, .55, .4, .0, -.05, .7); P[WA] = 1; P[WB] = mist(-.55, .1, suave(lim(w / .5, 0, 1))); pe3(P, FD, -.14, 0, .18); pe3(P, FE, .14, 0, .18); P[TP] = .35 * Math.exp(-w * 5); return 40;
  },
  mergulho(P, u, w) {
    if (w < 0) {
      // Debaixo do piso nada encolhido, com as asas fechadas, e só abre para sair.
      if (u < .86) { const d = suave(lim(u * 7, 0, 1)), n = u > .2 ? Math.sin(u * 40) * .12 : 0; P[BP] = mist(-.62, -.05, lim(u * 4 - .7, 0, 1)) * d; P[BY] -= .35 * d; pescoco(P, mist(1, -.2, d), mist(1, -.7, d), mist(.4, -.9, d), -.95 * d, .1); P[WA] = 0; P[TY] = n; P[TP] = mist(.8, .05, lim(u * 4 - .7, 0, 1)) * d; P[TC] = .1; return 18; }
      P[BP] = .85; P[BY] -= .1; pescoco(P, 1.45, 1.4, 1.0, .5, 1); P[WA] = 1; P[WB] = .8; pe3(P, FD, -.2, 1.7, .1); pe3(P, FE, .2, 1.6, .1); return 30;
    }
    return GOLPE.pisao(P, 1, w);
  },
  vendaval(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.4, 0, 1)); P[BP] = .36 * d; P[BZ] = -.2 * d; P[WA] = d; P[WB] = 1.05 * d; pescoco(P, 1.2, 1.25, .5, -.05, .3 * d); return 11; }
    const f = w < .13 ? 1 : w < .34 ? -1 : w < .5 ? 1 : 0; P[BP] = .22; P[WA] = 1; P[WB] = f > 0 ? -.75 : f < 0 ? .8 : .1; P[BZ] = f > 0 ? -.1 : 0; pescoco(P, .9, .75, .1, -.12, .85); return f > 0 ? 26 : 18;
  },
  chuva(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.3, 0, 1)); pescoco(P, mist(1, 1.5, d), mist(1.08, 1.55, d), mist(.42, 1.4, d), mist(-.1, 1.15, d), .1 + .6 * d); P[BP] = .28 * d; P[WA] = .85 * d; P[WB] = .4 * d; return 11; }
    const q = Math.exp(-(w % .1) * 22) * (w < 1.1 ? 1 : 0); pescoco(P, 1.42 - .1 * q, 1.45, 1.35, 1.12 + .14 * q, .75 + .25 * q); P[BP] = .25; P[BY] -= .06 * q; P[WA] = .9; P[WB] = .35; return 34;
  },
  // Dentro do ácido. O bote: enrola o pescoço, apoia as patas na beirada e desaba com a cabeça em cima da plataforma.
  bote(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.25, 0, 1)); pescoco(P, mist(1.02, 1.62, d), mist(1.08, 2.35, d), mist(.42, 1.0, d), mist(-.1, -.42, d), .1 + .6 * d); P[BP] = .42 * d; P[BZ] = -.55 * d; P[BY] += .2 * d; P[WA] = .5 * d; P[WB] = .55 * d; pe3(P, FD, -.12 * d, 1.5 * d, .55 * d); pe3(P, FE, .12 * d, 1.42 * d, .5 * d); return 14; }
    const cai = suave(lim((w - .05) / .16, 0, 1)); pescoco(P, mist(.62, .06, cai), mist(.3, -.3, cai), mist(-.02, -.34, cai), mist(-.12, -.16, cai), w < .1 ? 1 : .12 + .1 * Math.sin(w * 9)); P[ES] = .34; P[BP] = .14; P[BZ] = 1.5; P[BY] += .12; P[WA] = .75; P[WB] = -.25; pe3(P, FD, -.2, 1.25, 1.1); pe3(P, FE, .2, 1.2, 1.15); return w < .3 ? 46 : 14;
  },
  jato(P, u, w) {
    if (w >= 0) return null; const d = suave(lim(u * 1.3, 0, 1)), f = lim((u - .82) * 6, 0, 1); pescoco(P, mist(1.02, 1.5, d), mist(1.08, 2.05, d), mist(.42, 1.45, d), mist(-.1, .55, d), .05 + .45 * f); P[BP] = .3 * d; P[BZ] = -.3 * d; P[BY] += .2 * d; P[WA] = .9 * d; P[WB] = .6 * d; pe3(P, FD, 0, 1.35 * d, .4 * d); pe3(P, FE, 0, 1.35 * d, .4 * d); return 10;
  },
  // Maré: ergue meio corpo do tanque de asas abertas e desaba. A onda sai do tapa das asas.
  mare(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.5, 0, 1)), r = lim((u - .3) * 5, 0, 1), tr = Math.sin(u * 90) * .03 * r; P[BP] = 1.0 * d; P[BY] += .5 * d; P[BZ] = -.2 * d; pescoco(P, mist(1, 1.5, d) + tr, mist(1.08, 1.35, d) + tr, mist(.42, .8, d), mist(-.1, .5, d) + tr, .1 + .85 * r); P[WA] = d; P[WB] = 1.05 * d + tr; P[TP] = .5 * d; pe3(P, FD, -.35 * d, 2.0 * d, .35 * d); pe3(P, FE, .35 * d, 2.0 * d, .35 * d); return 9; }
    const v = lim(w / .6, 0, 1); P[BP] = mist(-.3, .05, v); P[BY] -= .3 * (1 - v); P[BZ] = .5 * (1 - v); pescoco(P, mist(.35, .8, v), mist(.05, .8, v), mist(-.2, .2, v), -.15, mist(.95, .2, v)); P[WA] = 1; P[WB] = mist(-1.0, .1, v); pe3(P, FD, -.4, .9 * (1 - v), .5); pe3(P, FE, .4, .9 * (1 - v), .5); P[TP] = -.3 * (1 - v); return 32;
  },
  // Do alto. Alaga: enche o peito e despeja reto para baixo.
  alaga(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.25, 0, 1)); pescoco(P, mist(.8, 1.45, d), mist(.4, 1.9, d), mist(-.1, 1.35, d), mist(-.45, .45, d), .1 + .5 * d); P[BP] = .25 * d; return 9; }
    if (w > 1.15) return null; const t = Math.sin(w * 60) * .04; pescoco(P, .42 + t, -.5, -1.15 - t, -1.32 + t, 1); P[BP] = -.12; P[ES] = .1; return 26;
  },
  // Cria: enche o papo, joga a cabeça para a frente e cospe.
  cria(P, u, w) {
    if (w < 0) { const d = suave(lim(u * 1.25, 0, 1)); P[N1] = mist(.72, 1.55, d); P[HP] = mist(-.06, .42, d); P[MA] = .1 + .15 * d; P[BZ] = -.16 * d; P[BP] = .2 * d; P[BY] -= .05 * d; P[WA] = d; P[WB] = .5 * d; P[TP] = .3 * d; return 14; }
    P[N1] = .18; P[HP] = -.14; P[MA] = w < .28 ? .95 : .1; P[BZ] = .16; P[BP] = -.1; P[WA] = .7; P[WB] = -.2; return 44;
  }
};

BT.Quadrupede = class {
  constructor(id, tipo, corpo) { const T = this.T = BT.TIPOS[tipo], g = this.g = RIG[T.quad]; this.tipo = tipo; this.corpo = corpo || tipo; this.povo = null; this.quad = T.quad; this.escP = 1; this.m = T.m; this.P = new Float32Array(NP); this.V = new Float32Array(NP); this.fase = id * 1.7 % TAU; this.sem = id * .618 % 1; this.ang = 0; this.off = -1; this.novo = true; this.alt = g.ht; this.C = [0, g.ht, .4]; this.giro = 0; this.w = 0; this.vx = this.vz = 0; this.rab = new Float32Array(g.cauda.length); this.passada = 0; this.sobe = this.corre = 0; this.bat = this.sem * TAU; this.antes = null; this.solto = false; this.bateu = 0; }
  // Parado e andando. Cada pé recebe a velocidade do chão embaixo dele, inclusive na volta, por isso não escorrega.
  base(P, dt, e, t) {
    const g = this.g, c = Math.cos(e.yaw), s = Math.sin(e.yaw), an = this.ultimo == null ? e.yaw : this.ultimo; let dy = e.yaw - an; dy -= Math.round(dy / TAU) * TAU; this.ultimo = e.yaw; const f = 1 - Math.exp(-11 * dt), est = e.est;
    this.w += ((dt > 0 ? lim(dy / dt, -4, 4) : 0) - this.w) * f; const quer = est === 'anda' || est === 'guarda' || !est; this.vx += ((quer ? (e.vx || 0) * c - (e.vz || 0) * s : 0) - this.vx) * f; this.vz += ((quer ? (e.vx || 0) * s + (e.vz || 0) * c : 0) - this.vz) * f;
    const k = g.ht / 1.42, v = Math.hypot(this.vx, this.vz) + Math.abs(this.w) * 1.15 * k, L = g.passo * mist(.62, 1, lim(v / (4 * k + 1), 0, 1)), run = lim(v / (3.4 * k), 0, 1), p = this.fase = (this.fase + dt * TAU * v / L) % TAU, re = Math.sin(t * 1.5 + this.sem * 9);
    P.fill(0); P[BY] = -.03 * k - (Math.abs(Math.cos(p)) - .5) * .09 * k * run + re * .012 * k; P[BP] = Math.sin(p * 2 + .4) * .025 * run; P[TW] = Math.sin(p) * .1 * run + lim(this.w * .1, -.28, .28); P[BR] = Math.cos(p) * .04 * run; P[WA] = .02 + run * .04; P[WB] = re * .03 + Math.sin(p * 2) * .05 * run;
    const o = g.olha; if (o.length > 1) { P[N1] = o[0] + re * .03 - run * .3; P[N2] = o[1] + re * .035 - run * .42; P[N3] = o[2] - run * .3; } else P[N1] = o[0] + re * .04 - run * .2; P[HP] = g.cab + re * .02 + Math.sin(p * 2) * .04 * run; P[NY] = Math.sin(t * .6 + this.sem * 7) * .1 * (1 - run) + lim(this.w * .16, -.5, .5); P[MA] = .07 + Math.max(0, re) * .05 + run * .06; P[TY] = -lim(this.w * .28, -.8, .8);
    const am = L / TAU / Math.max(.3, v); let bate = 0; g.perna.forEach((q, i) => { const fa = p + (i === 0 ? 0 : i === 3 ? .45 : i === 1 ? PI : PI + .45), rx = q[1], rz = (q[2] ? -g.hz : g.hz) + q[3], cs = Math.cos(fa), sn = Math.sin(fa), n = P0 + i * 3; P[n] = (this.vx + this.w * rz) * am * cs; P[n + 1] = Math.max(0, -sn) * g.ergue * run; P[n + 2] = (this.vz - this.w * rx) * am * cs; if (sn > 0) bate |= 1 << i; });
    // Avisa quando um pé acaba de pousar, para a poeira e o passo.
    this.pousou = run > .3 ? bate & ~this.passada : 0; this.passada = bate; this.run = run;
  }
  // Bater de asas: desce rápido e aberta, sobe devagar e meio fechada. O corpo sobe na descida da asa.
  asada(V, dt, r, am, pit) {
    const a = this.bat, n = this.bat = a + dt * r * TAU, f = n + .5 * Math.sin(n), s = Math.sin(f); if (Math.floor(n / TAU) !== Math.floor(a / TAU)) this.bateu = am; V[WB] = am * Math.cos(f) + .12; V[WA] = 1 - .3 * Math.max(0, -s); V[BY] = -.13 * s * am - .1; V[BP] = pit; V[BR] = V[TW] = V[BW] = V[BZ] = 0; V[TP] = -.12 + .1 * Math.sin(n - 1.4); V[TY] = Math.sin(this.fase0 = (this.fase0 || 0) + dt * 1.3) * .22; const q = Math.sin(n - 1) * .06; patas(V, -.05, .92 + q, -.42, -.02, .55 - q, -.72);
  }
  // Olha para quem está embaixo: o pescoço faz o S e a cabeça mira.
  espia(V, e, m) { const o = lim(e.olha || 0, -1.2, .3); V[N1] = .95 + o * .35; V[N2] = .62 + o * .75; V[N3] = .1 + o * .9; V[HP] = o * .9; V[MA] = m; }
  /* Fora do chão. O corpo segue o próprio movimento: sobe de nariz para cima, desce de nariz para baixo.
     Devolve a pressa da pose, ou 0 quando ele está em terra e valem as poses comuns. */
  fora(V, e, t, dt) {
    const est = e.est, m = e.modo, g = e.g, id = g ? g.id : '', u = est === 'carrega' ? e.t / g.carga : 0, w = est === 'bate' ? e.t : est === 'recupera' ? (g.corre || .16) + e.t : -1, H = (e.y || 0) + (e.alto || 0), a = this.antes; this.bateu = 0;
    if (a && dt > 0) { const f = 1 - Math.exp(-18 * dt); this.sobe += (lim((H - a[1]) / dt, -40, 40) - this.sobe) * f; this.corre += (Math.min(40, Math.hypot(e.x - a[0], e.z - a[2]) / dt) - this.corre) * f; } this.antes = [e.x, H, e.z]; if (!m) return 0;
    const inc = lim(Math.atan2(this.sobe, this.corre + 2), -1.25, 1.25), GO = GOLPE[id], cabeca = (x, y) => { Z.set(V); const k = GO(Z, x, y); if (k == null) return 0; for (const i of PESC) V[i] = Z[i]; V[BP] += (Z[BP] - V[BP]) * .5; V[ES] = Z[ES]; return k; };
    this.solto = m === 'ar' || est === 'decola' || est === 'queda' || est === 'salta' || est === 'cai' && e.t < .95 || est === 'carrega' && id === 'baleia' && u > .56;
    // Salto comprido: patas para trás, asas coladas, pescoço na linha do corpo.
    const flecha = (o) => { V[BP] = inc * .95; V[BY] = -.12; V[BW] = V[TW] = V[BR] = 0; V[WA] = o; V[WB] = .35 * o; pescoco(V, inc + .25, inc + .12, inc, inc - .1, .5); V[NY] = 0; V[TP] = inc * .3 + .1; patas(V, -.06, .75, -.75, 0, .35, -.95); };
    switch (est) {
      case 'decola': {
        const T = e.seco ? 1 : 1.55, s = e.seco ? 0 : .32, x = e.t / T; if (x < s) { flecha(.05); V[BP] = -.6 * suave(x / s); pescoco(V, .1, -.4, -.6, -.7, .1); return 12; } const v = (x - s) / (1 - s);
        if (v < (e.seco ? .2 : .12)) { V[BY] = -.45; V[BP] = e.seco ? .1 : 1.1; V[WA] = e.seco ? 1 : .15; V[WB] = 1; pescoco(V, 1.3, 1.3, 1, .5, .4); this.bat = 0; return 20; }
        this.asada(V, dt, 1.9, .95, mist(1.05, .42, suave(v))); if (v < .62) { pescoco(V, 1.35, 1.35, 1.05, .6, 1); patas(V, 0, .5, -.7, 0, -.1, -.85); } else this.espia(V, e, .5); return 16;
      }
      case 'queda': { const x = lim(e.t / .66, 0, 1), s = Math.sin(x * PI), l = e.id % 2 ? 1 : -1; V[BP] = mist(.5, -.12, x); V[BR] = l * 1.5 * s; V[BW] = l * .5 * s; V[BY] = -.5 * x; pescoco(V, mist(1.6, .1, x * x), mist(2.1, -.2, x * x), mist(1.7, -.2, x * x), mist(1.1, 0, x), 1); V[NY] = -l * .9 * s; V[WA] = .75; V[WB] = 1.1 - .5 * x; V[TY] = l * s; V[TP] = .5; for (let i = 0; i < 4; i++) pe3(V, P0 + i * 3, (i % 2 ? 1 : -1) * .45, .75 * (1 - x) + Math.sin(e.t * 22 + i * 2) * .18, (i < 2 ? .4 : -.2)); return 26; }
      case 'salta': { const x = e.t / .92; if (x < .14) { V[BY] = -.5; V[BP] = -.12; V[WA] = .4; V[WB] = .5; pescoco(V, .7, .5, .1, -.1, .5); return 24; } flecha(mist(.55, .05, lim(x * 1.3, 0, 1))); return 15; }
      case 'cai': { if (e.t >= .95) return 0; flecha(.6); V[BR] = Math.sin(e.t * 4) * .5; V[WB] = .7 + Math.sin(e.t * 26) * .3; V[MA] = 1; return 14; }
    }
    if (m === 'ar') {
      const vx = this.vx, vz = this.vz, ron = est === 'fase' || est === 'anda';
      if (est === 'rasa') { // mergulho, voo rente ao chão de garras abertas, e a passagem
        const bx = lim(1 - (e.alto - .5) / 3, 0, 1); V.fill(0); V[BP] = inc * .9 + .06 * bx; V[BY] = -.35 * bx; V[WA] = mist(.5, .92, bx); V[WB] = mist(.55, .26, bx) + Math.sin(t * 34) * .03; pescoco(V, mist(inc + .3, .42, bx), mist(inc + .1, .1, bx), mist(inc, -.12, bx), mist(inc - .1, -.1, bx), mist(.4, 1, bx)); V[TP] = .12 - inc * .2; V[TY] = Math.sin(t * 9) * .12; patas(V, .12 * bx, mist(.9, .42, bx), mist(-.5, .62, bx), .1 * bx, mist(.5, .38, bx), mist(-.8, .05, bx)); return 17; }
      if (est === 'carrega' && id === 'rasante') { // ergue o peito, prende as asas no alto e vira o nariz para baixo
        const d = suave(lim(u * 1.6, 0, 1)), v = suave(lim((u - .74) / .22, 0, 1)); this.asada(V, dt, mist(1.6, .5, v), mist(.7, .15, v), mist(mist(.36, .95, d), -.25, v)); V[WB] += mist(.3 * d, .75, v); V[WA] = mist(1, .72, v); this.espia(V, e, .15 + .75 * v); V[N1] += .5 * d * (1 - v); V[N2] += .55 * d * (1 - v); V[BZ] = -.3 * v; patas(V, .05 + .2 * v, mist(.9, 1.2, v), mist(-.4, .5, v), .1 * v, .6, mist(-.7, -.1, v)); return 13; }
      if (est === 'recupera' && id === 'rasante') { // freia de peito aberto e fica batendo asa, sem fôlego
        const x = lim(e.t / .3, 0, 1), c = e.t < .3 ? 1.0 : mist(.62, .4, lim((e.t - .3) * 2, 0, 1)); this.asada(V, dt, mist(2.7, 2.1, x), mist(1, .72, x), c); this.espia(V, e, .35 + .25 * Math.sin(t * 7)); if (e.t < .3) { V[N1] += .3; V[N2] += .3; } patas(V, .1, .62, .15, .12, .42, .05); return 15; }
      this.asada(V, dt, est === 'fase' ? 2 : 1.42, est === 'fase' ? .9 : .66, .36 - lim(vz * .035, -.25, .3)); V[BR] = lim(-vx * .045, -.42, .42); V[BW] = lim(vx * .012, -.12, .12); this.espia(V, e, .12);
      if (est === 'fase') { const x = suave(lim(e.t / .35, 0, 1)), tr = Math.sin(t * 38) * .03; V[BP] = .7 * x; pescoco(V, .95 + tr, .6 + tr, .0 + tr, -.2, x); return 12; }
      if (GO && est === 'carrega') return cabeca(u, -1) || 12; if (GO && w >= 0 && w < .16 + g.rec * .62) return cabeca(1, w) || 12; return ron ? 11 : 9;
    }
    if (m === 'agua') {
      if (id === 'baleia' && est === 'carrega') { if (u < .56) { V[BP] = -.35 * lim(u * 8, 0, 1) * (1 - lim(u * 3 - .6, 0, 1)); V[BW] = Math.sin(t * 9) * .14; V[TY] = Math.sin(t * 9 - 1.2) * .7; pescoco(V, -.1, -.3, -.3, -.3, .1); V[WA] = 0; patas(V, -.05, .7, -.6, 0, .5, -.8); return 13; }
        const x = lim((u - .56) / .44, 0, 1), a = suave(lim((x - .42) / .35, 0, 1)); flecha(mist(.12, 1, a)); V[WB] = mist(.2, .75, a); V[BP] = mist(inc * .95, -.1, a); pescoco(V, mist(inc + .2, .5, a), mist(inc + .1, .35, a), mist(inc, .1, a), mist(inc, 0, a), .4 + .6 * a); patas(V, .5 * a, mist(.75, 1.05, a), mist(-.7, .35, a), .5 * a, mist(.35, .85, a), mist(-.9, -.1, a)); return 16; }
      if (id === 'baleia' && w >= 0) { const T = .16 + g.rec, x = lim(w / T, 0, 1), p = pulso(w, 6), l = suave(lim((x - .55) / .4, 0, 1)), r = Math.sin(w * 11) * (1 - l) * .05; V[BY] = mist(-.76 + .22 * p, -.05, l); V[BP] = -.05 + .06 * l; V[BR] = r; pescoco(V, mist(.12, 1, l) + r, mist(-.25, 1, l), mist(-.3, .3, l), mist(-.05, -.1, l) - r, .5 + .4 * p); V[NY] = Math.sin(w * 5) * .35 * (1 - l); V[WA] = .85 - .5 * l; V[WB] = mist(-.5, .1, l) + p * .5 + r * 3; V[TP] = -.25 + p * .4; V[TY] = Math.sin(w * 6) * .5; const o = .5 * (1 - l); patas(V, o, 0, .5 * (1 - l), o, 0, .1); return w < .2 ? 40 : 10; }
      if (est === 'sopra') { const n = Math.sin(e.t * 41) * .018, q = Math.sin(e.t * 57 + 1) * .016; pescoco(V, .98 + n, .8 + q, .06 + n, -.2 + q, 1); V[BP] = .3; V[BZ] = .25; V[BY] = .1; V[WA] = .85; V[WB] = .3 + Math.sin(e.t * 13) * .1; pe3(V, FD, -.1, 1.25, .75); pe3(V, FE, .1, 1.25, .75); return e.t < .15 ? 26 : 20; }
      if (est === 'tonto') { const x = 1 - suave(lim(e.t / (e.tt || 2) * 1.15 - .15, 0, 1)), r = Math.sin(t * 2.4) * .05; V[BP] = .1; V[BZ] = .9 * x; pescoco(V, mist(1, .2, x) + r, mist(1, -.42, x), mist(.4, -.5, x) - r, mist(-.1, -.1, x), .5 * x + r); V[NY] = .5 * x + r * 3; V[HR] = .35 * x; V[WA] = .7 * x; V[WB] = -.35 * x; pe3(V, FD, -.2 * x, 1.2 * x, .9 * x); pe3(V, FE, .2 * x, 1.15 * x, .7 * x); return 11; }
      if (est === 'fase') { const x = suave(lim(e.t / .4, 0, 1)), k = GOLPE.mare(V, .9 * x, -1); return k; }
      if (est === 'anda' || !est) { // ondula da cabeça à cauda; parado, ergue o pescoço por cima da beirada
        const v = lim(this.corre / 7, 0, 1), f = this.onda_ = (this.onda_ || 0) + dt * (2.2 + v * 7), a = .05 + v * .17; V[BW] = Math.sin(f) * a; V[TW] = Math.sin(f - .9) * a * 1.2; V[NY] = Math.sin(f - 1.9) * a * 1.5; V[TY] = Math.sin(f + 1.2) * (.25 + v * .55); V[BR] = Math.sin(f - .5) * a * .6; V[BP] = .06 + .1 * (1 - v); V[WA] = .16 + .16 * v; V[WB] = -.1 + Math.sin(f * .5) * .12; V[N1] = mist(1.12, .74, v); V[N2] = mist(1.18, .62, v); V[N3] = mist(.38, .12, v); V[HP] = mist(-.16, -.06, v); V[TP] = .3; patas(V, 0, .35 + Math.sin(f) * .25, Math.cos(f) * .4, 0, .25 - Math.sin(f) * .2, -Math.cos(f) * .4 - .2); return 10; }
    }
    return 0;
  }
  atualiza(dt, e, t) {
    const P = this.P, V = this.V, est = e.est || '', dr = this.quad === 'dragao', g = e.g, S = this.sem; let k = 9; this.base(V, dt, e, t); const voa = dr ? this.fora(V, e, t, dt) : 0;
    const G_ = dr ? g && GOLPE[g.id] : GOLPE.cria; this.w0 = -1;
    if (voa) k = voa;
    else if (est === 'carrega' && G_) k = G_(V, e.t / (dr ? g.carga : e.dur || .84), -1);
    else if ((est === 'bate' || est === 'recupera') && G_) { const w = this.w0 = est === 'bate' ? e.t : (dr ? (g.corre || .16) : 0) + e.t, T = dr ? .16 + g.rec * .62 : .34; if (w < T) k = G_(V, 1, w) || (pescoco(V, .5, .15, -.3, -.2, .3), 12); else k = 7; }
    else if (est === 'sopra') { const n = Math.sin(e.t * 41) * .018, m = Math.sin(e.t * 57 + 1) * .016; pescoco(V, .62 + n, .2 + m, -.28 + n, -.2 + m, 1); V[BZ] = .3; V[BP] = -.06; V[BY] -= .12; V[WA] = .7; V[WB] = .3 + Math.sin(e.t * 13) * .08; V[TP] = .1; k = e.t < .15 ? 26 : 20; }
    else if (est === 'entra' || est === 'fase') { const u = e.t, r = est === 'fase' ? suave(lim(u / .35, 0, 1)) : suave(lim((u - .75) / .4, 0, 1)), tr = Math.sin(t * 38) * .025 * r; V[BP] = mist(.62, .2, r); V[WA] = mist(.3, 1, r); V[WB] = mist(.2, .7, r) + Math.sin(t * 9) * .08; pescoco(V, mist(1.5, .95, r), mist(1.5, .8, r), mist(1.2, .3, r) + tr, mist(.7, .12, r) + tr, mist(.1, 1, r)); if (!dr) V[N1] = .9; V[BZ] = .15 * r; k = 9; }
    else if (est === 'tonto') { const u = 1 - suave(e.t / (e.tt || .5)), s = e.id % 2 ? 1 : -1; V[BP] += .2 * u; V[N1] += .35 * u; V[HP] += .5 * u; V[NY] += s * .6 * u; V[BR] += s * .14 * u; V[MA] = .6 * u; V[BZ] = -.2 * u; V[WA] = .4 * u; k = 22; }
    else if (est === 'quebrado') { const r = Math.sin(t * 2.2) * .03; V[BY] = dr ? -.72 : -.34; V[BP] = -.04; V[BR] = .1; pescoco(V, -.22 + r, -.62, -.42 - r, .02 + r, .4 + r); if (!dr) V[N1] = -.5; V[NY] = .35; V[HR] = .2; V[WA] = .5; V[WB] = -.62; V[TY] = .5; V[TP] = -.32; for (let i = 0; i < 4; i++) { V[P0 + i * 3] = (i % 2 ? 1 : -1) * (dr ? .55 : .2); V[P0 + i * 3 + 2] = (i < 2 ? .5 : .25) * (dr ? 1 : .4); } k = 8; }
    else if (est === 'cai') { const T = e.modo ? Math.max(0, e.t - .95) : e.t, u = lim(T / .5, 0, 1), d = suave(lim((T - .7) / .9, 0, 1)); V[BP] = mist(.5 * u, .42, d); V[BY] = -.2 * d; pescoco(V, mist(1.3, 1.45, d), mist(1.3, 1.5, d), mist(.8, 1.35, d), mist(.4, 1.1, d), mist(1, .5, d) + Math.sin(t * 30) * .03 * (1 - d)); V[NY] = Math.sin(T * 4) * .4 * (1 - d); V[WA] = 1; V[WB] = mist(.9, .5, d) + Math.sin(e.t * 12) * .3 * (1 - d); V[BR] = Math.sin(e.t * 5) * .12 * (1 - d); k = 11; }
    else if (est === 'voo' || est === 'caido') { V[N1] = 1.2; V[HP] = .5; V[MA] = .7; V[WA] = 1; V[WB] = .5 + Math.sin(t * 17 + S * 9) * .4; for (let i = 0; i < 4; i++) { V[P0 + i * 3] = (i % 2 ? 1 : -1) * .12; V[P0 + i * 3 + 1] = .28 + Math.sin(t * 15 + i * 2) * .1; V[P0 + i * 3 + 2] = i < 2 ? .1 : -.1; } k = 14; }
    else if (est === 'levanta' || est === 'nasce') { const u = 1 - suave(lim(e.t / .45, 0, 1)); V[BY] -= g0(this) * .5 * u; V[N1] -= .7 * u; V[HP] -= .2 * u; k = 12; }
    if (this.novo) { P.set(V); this.novo = false; } else { const f = 1 - Math.exp(-(k || 10) * dt); for (let i = 0; i < NP; i++) P[i] += (V[i] - P[i]) * f; if (voa && k < 26) { const a = 1 - Math.exp(-26 * dt); P[WB] += (V[WB] - P[WB]) * (a - f) / (1 - f); P[WA] += (V[WA] - P[WA]) * (a - f) / (1 - f); } }
    // A ponta da cauda chega depois da base.
    for (let i = 0; i < this.rab.length; i++) { const q = P[TY] * (.3 + i * .14) + Math.sin(t * 1.45 - i * .75 + S * 9) * .1 * (.5 + i * .3); this.rab[i] += (q - this.rab[i]) * (1 - Math.exp(-dt * (est === 'bate' || est === 'recupera' ? 34 - i * 4 : 11 - i * 1.4))); }
    if (est === 'voo') this.ang = e.gira; else if (est === 'caido') { const a = Math.round((this.ang - PI / 2) / PI) * PI + PI / 2; this.ang += (a - this.ang) * (1 - Math.exp(-14 * dt)); } else if (this.ang) { const a = Math.round(this.ang / TAU) * TAU; this.ang += (a - this.ang) * (1 - Math.exp(-11 * dt)); if (Math.abs(a - this.ang) < .01) this.ang = 0; }
  }
  escreve(D, o, x, y, z, yaw, esc, e, t) {
    const P = this.P, g = this.g, dr = this.quad === 'dragao', W = dr ? C : A; this.off = o; esc = (esc || 1) * this.m.esc;
    // Tronco: o quadril é a raiz; o peito dobra a partir dele.
    const q0 = [0, g.ht + P[BY], g.hz + P[BZ]]; rot(R0, P[BW], -P[BP] * .86, P[BR] * .6); rot(Rm, P[BW] + P[TW] * .5, -(P[BP] + P[AR] * .5), P[BR] * .8); rot(Rc, P[BW] + P[TW], -(P[BP] + P[AR]), P[BR]); bota(A, 0, R0, q0[0], q0[1], q0[2]);
    let c; if (g.meio >= 0) { const m = vai(Rm, 0, 0, g.b, vai(R0, 0, 0, g.a, q0)); bota(A, g.meio, Rm, m[0], m[1], m[2]); c = vai(Rc, 0, 0, g.b, vai(Rm, 0, 0, g.a, m)); } else c = vai(Rc, 0, 0, g.b * 2, vai(R0, 0, 0, g.a * 2, q0)); bota(A, 1, Rc, c[0], c[1], c[2]);
    // Pescoço, cabeça e boca.
    let n = vai(Rc, g.pes[0], g.pes[1], g.pes[2], c); const yb = P[BW] + P[TW], N = g.pesc.length; for (let i = 0; i < N; i++) { const [b, l] = g.pesc[i]; rot(R1, yb + P[NY] * (i + 1) / N * .8, -P[N1 + i], P[HR] * i / N * .5); bota(A, b, R1, n[0], n[1], n[2]); n = vai(R1, 0, 0, l * (1 + P[ES]), n); }
    rot(R1, yb + P[NY] + P[HY], -P[HP], P[HR]); bota(A, 2, R1, n[0], n[1], n[2]); rot(R2, 0, P[MA] * .72, 0); const jb = vai(R1, g.boca[0], g.boca[1], g.boca[2], n); bota(A, 3, vezes(R3, R1, R2), jb[0], jb[1], jb[2]);
    // Pernas: o joelho de trás dobra para a frente e o cotovelo da frente para trás.
    g.perna.forEach(([b, px, fr, pz, l1, l2, h, dob], i) => {
      const r = fr ? Rc : R0, s = vai(r, px, -.04, pz, fr ? c : q0), k = P0 + i * 3, tx = px * 1.06 + P[k], ty = h + P[k + 1], tz = (fr ? -g.hz : g.hz) + pz + P[k + 2]; ik(s, [tx, ty, tz], l1, l2, px * .35, 0, dob);
      const sx = Q[0] * dob, sy = Q[1] * dob, sz = Q[2] * dob; bota(A, b, eixos(R1, s[0] - J[0], s[1] - J[1], s[2] - J[2], sx, sy, sz), s[0], s[1], s[2]); bota(A, b + 1, eixos(R1, J[0] - F_[0], J[1] - F_[1], J[2] - F_[2], sx, sy, sz), J[0], J[1], J[2]);
      const lev = Math.max(0, F_[1] - h); rot(R1, px > 0 ? .12 : -.12, lim(lev * 1.2, 0, 1.1), 0); if (dr) { if (fr) bota(A, b + 2, R1, F_[0], F_[1], F_[2]); else bota(C, i - 2, R1, F_[0], F_[1], F_[2]); }
    });
    // Cauda, da base para a ponta.
    let r = vai(R0, 0, g.rabo[0], g.rabo[1], q0), ya = P[BW]; const L = g.cauda.length; for (let i = 0; i < L; i++) { ya += this.rab[i]; const el = g.desce[i] + P[TP] * (1 - i * .12) - P[BP] * .55 * (1 - i / L); rot(R1, ya, Math.max(el, r[1] < .3 * g.ht && !this.solto ? .04 : -1.2), 0); bota(W, dr ? 2 + i : 13 + i, R1, r[0], r[1], r[2]); r = vai(R1, 0, 0, -g.cauda[i], r); }
    if (dr) this.asas(c); else for (const [b, s] of [[16, -1], [17, 1]]) { rot(R1, s * mist(.95, .1, P[WA]), 0, s * (mist(.55, .25, P[WA]) + P[WB] + Math.sin(t * 9 + this.sem * 20) * .12 * P[WA])); const p = vai(Rc, s * g.asa[0], g.asa[1], g.asa[2], c); bota(A, b, vezes(R3, Rc, R1), p[0], p[1], p[2]); }
    this.raiz(e, x, y, z, yaw, esc); this.grava(D, o, A, 18);
  }
  // O segundo corpo do dragão usa a mesma raiz do primeiro.
  segunda(D, o) { this.grava(D, o, C, 17); }
  // Asa em leque: braço, e quatro gomos de membrana presos no punho.
  asas(c) {
    const P = this.P, g = this.g, a = suave(lim(P[WA], 0, 1)), at = mist(.13, .56, a);
    for (const [b, s] of [[7, -1], [12, 1]]) {
      const bt = P[WB] * mist(.25, 1, a), cb = Math.cos(bt), sb = Math.sin(bt), cd = Math.cos(bt * 1.35), sd = Math.sin(bt * 1.35), gira = (v, k, m) => [v[0] * k - v[1] * m, v[0] * m + v[1] * k, v[2]], M3 = (u, v) => [mist(u[0], v[0], a), mist(u[1], v[1], a), mist(u[2], v[2], a)];
      const braco = gira(M3([.36, .5, -.78], [.93, .3, -.12]), cb, sb), teia = gira(M3([.1, -.95, -.35], [.05, -.12, -1]), cb, sb), dedo = gira(M3([-.12, -.5, -.86], [.93, .1, .34]), cd, sd), abre = gira(M3([.06, -.86, .5], [.3, -.16, -.94]), cd, sd);
      const poe = (i, d, f, p) => { // d: dedo; f: para onde a membrana abre
        let l = Math.hypot(d[0], d[1], d[2]), dx = s * d[0] / l, dy = d[1] / l, dz = d[2] / l, fx = s * f[0], fy = f[1], fz = f[2]; const k = fx * dx + fy * dy + fz * dz; fx -= dx * k; fy -= dy * k; fz -= dz * k; l = Math.hypot(fx, fy, fz) || 1; fx /= l; fy /= l; fz /= l;
        const yx = s * (dy * fz - dz * fy), yy = s * (dz * fx - dx * fz), yz = s * (dx * fy - dy * fx); R1[0] = s * dx; R1[1] = yx; R1[2] = -fx; R1[3] = s * dy; R1[4] = yy; R1[5] = -fy; R1[6] = s * dz; R1[7] = yz; R1[8] = -fz; bota(C, i, vezes(R3, Rc, R1), p[0], p[1], p[2]); return R3;
      };
      const om = vai(Rc, s * g.asa[0], g.asa[1], g.asa[2], c), pu = vai(poe(b, braco, teia, om), s * 1.72, .0, 0, om);
      // Endireita o leque antes de girar cada dedo.
      let l = Math.hypot(...dedo); const d0 = dedo.map(v => v / l), k = abre[0] * d0[0] + abre[1] * d0[1] + abre[2] * d0[2], f0 = abre.map((v, i) => v - d0[i] * k); l = Math.hypot(...f0); for (let i = 0; i < 3; i++) f0[i] /= l;
      for (let i = 0; i < 4; i++) { const w = i * at, cw = Math.cos(w), sw = Math.sin(w); poe(b + 1 + i, d0.map((v, j) => v * cw + f0[j] * sw), f0.map((v, j) => v * cw - d0[j] * sw), pu); }
    }
  }
  raiz(e, x, y, z, yaw, s) {
    const c = Math.cos(yaw), n = Math.sin(yaw); M[0] = c * s; M[1] = 0; M[2] = n * s; M[3] = 0; M[4] = s; M[5] = 0; M[6] = -n * s; M[7] = 0; M[8] = c * s; this.tx = x; this.ty = y; this.tz = z;
    if (this.ang) { const a = e.gx || 1, b = e.gz || 0, S = Math.sin(this.ang), k = 1 - Math.cos(this.ang), h = this.alt * s, m = [1 - k + a * a * k, -b * S, a * b * k, b * S, 1 - k, -a * S, a * b * k, a * S, 1 - k + b * b * k]; vezes(R1, m, M); M.set(R1); this.tx = x - m[1] * h; this.ty = y + mist(h, .3 * s, Math.abs(S)) - m[4] * h; this.tz = z - m[7] * h; }
  }
  grava(D, o, B, n) { for (let b = 0; b < n; b++) { const i = b * 12, k = o + i; for (let j = 0; j < 4; j++) { const p = B[i + j], q = B[i + 4 + j], w = B[i + 8 + j], f = j === 3; D[k + j] = M[0] * p + M[1] * q + M[2] * w + (f ? this.tx : 0); D[k + 4 + j] = M[3] * p + M[4] * q + M[5] * w + (f ? this.ty : 0); D[k + 8 + j] = M[6] * p + M[7] * q + M[8] * w + (f ? this.tz : 0); } } }
  ponto(D, b, x, y, z, r) { const i = this.off + b * 12; r = r || []; for (let k = 0; k < 3; k++) r[k] = D[i + k * 4] * x + D[i + k * 4 + 1] * y + D[i + k * 4 + 2] * z + D[i + k * 4 + 3]; return r; }
};
const g0 = b => b.g.ht;
})(typeof window !== 'undefined' ? window : globalThis);
