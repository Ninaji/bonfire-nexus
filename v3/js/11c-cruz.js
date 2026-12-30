// Arena do dragão no palco: vento das asas, esteira do nado, espirros, ácido despejado do alto e a onda que lava as plataformas.
// Usa as receitas de 11b-velaryn.js. Tudo aqui só roda quando a sala tem a cruz.
(function (G) {
'use strict';
const BT = G.BT, V = BT.TOM.velaryn, { lim, mist, suave } = BT, sd = BT.geo.sd, { borrifo, nuvem, jorro, boca, GOTAS, AGUA } = BT.KITE, PI = Math.PI, TAU = PI * 2, rnd = Math.random, entre = (a, b) => a + (b - a) * rnd(), um = l => l[rnd() * l.length | 0];
const ESCAMAS = ['1d9c88', '171e34', '2ec7a0', '35436a'], VAPOR = ['86a85a', '5a7a38', 'b8d890'], PEDRA = ['6a6a5a', '4a5044', '7c7866'];

const nivel = p => p.P.nivelA == null ? p.P.cruz.y : p.P.nivelA, tinta = p => p.b && p.b.cruz && p.b.cruz.limpa ? AGUA : GOTAS;
const molhado = (p, x, z) => { const P = p.P; return P.nivelA != null && sd(P.cruz.f, x, z) < .6 && P.altura(x, z) < P.nivelA - .05; };
const perto = (p, x, z, D) => { const h = p.b.her; return lim(1.25 - Math.hypot(x - h.x, z - h.z) / D, 0, 1); };

// Espirro grande: coroa alta, gotas que despencam, névoa e dois anéis de espuma no líquido.
function espirra(p, x, z, r, f) {
  const y = nivel(p), C = tinta(p), ef = p.ef; borrifo(p, x, y, z, r, C, 1.45 * f); for (let i = 0; i < 3; i++) p.mais(i * .08, () => ef.onda(0, x, y, z, r * (1.3 + i * .7), .6 + i * .12, C[1], 1 - i * .22));
  ef.jato(4, 28 * f | 0, x, y + .2, z, { raio: r * .32, dir: [0, 1, 0], abre: .32, v0: 6 * f, v1: 14 * f, t0: .7, t1: 1.5, s0: .07, s1: .22, cor: C, g: 15, arr: .25, chao: y, i: 1.2 }); ef.jato(2, 9, x, y + .5, z, { raio: r * .5, dir: [0, 1, 0], abre: .6, v0: 1, v1: 4.5, t0: .7, t1: 1.4, s0: .7, s1: 1.5, cor: VAPOR, g: -.2, arr: 2 });
  if (p.cen.ondula) { p.cen.ondula(x, z, 1.5 * f); p.mais(.24, () => p.cen.ondula(x, z, f)); } p.img.clareia(x, y + 1.6, z, 0xa5f02a, 130 * f, 5);
}
// Tombo de bicho grande na pedra.
function tomba(p, x, y, z, r, f) { const ef = p.ef; for (let i = 0; i < 3; i++) p.mais(i * .06, () => ef.onda(0, x, y, z, r * (.9 + i * .5), .5 + i * .1, i ? 'cfc4a0' : 'fff0c8', 1.1 - i * .25)); p.poeira(x, y, z, r * .9, 24 * f | 0, '6a6656'); ef.jato(4, 22 * f | 0, x, y + .3, z, { raio: r * .45, dir: [0, 1, 0], abre: .7, v0: 3, v1: 10 * f, t0: .5, t1: 1.2, s0: .07, s1: .22, cor: PEDRA.concat(ESCAMAS[0]), g: 16, arr: .4, chao: y }); p.cam.treme(1.6 * f); p.fx.ab = Math.max(p.fx.ab, 1.1 * f); }
// Suga o ar para dentro da boca antes de soprar.
function suga(p, M, u, r0) { for (let i = 0; i < 2; i++) { const a = rnd() * TAU, v = entre(-1, 1), r = entre(1.2, r0 || 2.6); p.ef.p(3, M[0] + Math.sin(a) * r, M[1] + v * r * .7, M[2] + Math.cos(a) * r, -Math.sin(a) * r * 3, -v * r * 2.1, -Math.cos(a) * r * 3, .3, entre(.12, .3), um(GOTAS), 0, 0, null, 1.2); } if (rnd() < .4) p.img.clareia(M[0], M[1], M[2], 0xa5f02a, 60 + 120 * u, 6); }
// Coluna que cai da boca e corre pela plataforma.
function despeja(p, M, D, dt) {
  const ef = p.ef, k = (D.t += dt) / D.d, a = D.a += dt * 6.5, r = D.R * mist(.1, .5, k), X = D.x + Math.sin(a) * r, Z = D.z + Math.cos(a) * r, C = ['f4ffb0', 'b6f23a', '8fe010', '6fc21a'];
  if (p.t > (p.jT || 0) || p.jT > p.t + 1) { p.jT = p.t + .034; for (let i = 0; i < 4; i++) { const q = [X + entre(-1, 1) * i * .5 - M[0], D.y - M[1], Z + entre(-1, 1) * i * .5 - M[2]], m = Math.hypot(...q) || 1, d = q.map(v => v / m), l = Math.hypot(d[0], d[2]) || 1e-3, s = l > .05 ? [d[2] / l, 0, -d[0] / l] : [1, 0, 0], w = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], g = i ? entre(1, 1.9) : 1.1; ef.corte(M, d, s, 0, 0, g, m, .2, C[i], i ? .95 : 1.3, 1); ef.corte(M, d, w, 0, 0, g * .8, m, .2, C[i], i ? .95 : 1.3, 1); } }
  for (let i = 0; i < 9; i++) { const u = Math.pow(rnd(), .7); ef.p(rnd() < .6 ? 3 : 4, mist(M[0], X, u) + entre(-.4, .4), mist(M[1], D.y, u), mist(M[2], Z, u) + entre(-.4, .4), 0, -9, 0, entre(.15, .34), entre(.12, .36), um(C), 6, .4, D.y, 1.1); }
  if ((D.s -= dt) <= 0) { D.s = .06; borrifo(p, X, D.y, Z, entre(1.3, 2.2), GOTAS, 1.1); } p.img.clareia(X, D.y + 1.6, Z, 0xa5f02a, 150, 5); p.cam.treme(.24);
}

/* ───────── O dragão, quadro a quadro ───────── */
function dragao(p, b, e, q, dt) {
  if (q.o < 0) return; const ef = p.ef, g = e.g, id = g ? g.id : '', s = Math.sin(e.yaw), c = Math.cos(e.yaw), A = e.alto || 0, H = e.y + A, nA = nivel(p), bo = q.b, M = boca(p, q, .95), piso = p.P.superficie(e.x, e.z), mol = molhado(p, e.x, e.z), tique = T => { if ((e.fxT = (e.fxT || 0) - dt) > 0) return false; e.fxT = T; return true; };
  // Cada batida de asa empurra o ar: poeira na pedra, anel no ácido.
  if (bo.bateu) { p.som({ t: 'bateu', x: e.x, z: e.z, f: bo.bateu }); const f = lim(1.3 - A / 8, .25, 1.1) * bo.bateu; if (mol) p.cen.ondula(e.x, e.z, .8 * f); for (let i = 0; i < 11 * f; i++) { const a = rnd() * TAU, r = entre(1, 3), v = entre(4, 10) * f; ef.p(2, e.x + Math.sin(a) * r, piso + .2, e.z + Math.cos(a) * r, Math.sin(a) * v, entre(.1, .7), Math.cos(a) * v, entre(.5, .9), entre(.35, .8), um(mol ? VAPOR : PEDRA), -.1, 1.8); } if (A < 3) p.cam.treme(.2 * f); }
  if (e.est !== 'carrega') e.fxTr = 0;
  if (M && rnd() < .06 && e.est !== 'cai' && A > -2) ef.p(4, M[0], M[1] - .2, M[2], 0, 0, 0, 1.4, .1, 'b6f23a', 12, 0, piso, 1.4);
  if (e.est === 'rasa') { // fiapos nas pontas das asas; rente ao chão, água aberta ao meio ou faísca de garra
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) ef.p(3, e.x + c * k * 3.3 - s * i * .25, H + 2.2, e.z - s * k * 3.3 - c * i * .25, 0, 0, 0, .36, .2, 'a8f0e0', 0, 0, null, .9); const n = perto(p, e.x, e.z, 13); p.fx.lin = Math.max(p.fx.lin, .55 * n); p.cam.treme(.3 * n);
    if (A < 2.8) { if (mol) { for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1, w = entre(.5, 1.5), v = entre(3, 9); ef.p(4, e.x + c * k * w, nA + .1, e.z - s * k * w, c * k * v + s * 5, entre(4, 10), -s * k * v + c * 5, entre(.5, 1), entre(.08, .22), um(GOTAS), 15, .4, nA, 1.2); } if (tique(.05)) p.cen.ondula(e.x, e.z, 1.1); } else { p.poeira(e.x, piso, e.z, 1.3, 3, '6a6a58'); if (A < 1) p.faiscas(e.x + s * 1.3 + c * entre(-.8, .8), piso + .15, e.z + c * 1.3 - s * entre(-.8, .8), s, c, 3, 'ffd08a', .75); } } return; }
  if (e.est === 'queda') { for (let i = 0; i < 3; i++) ef.p(rnd() < .5 ? 4 : 2, e.x + entre(-1.2, 1.2), H + entre(.5, 2.4), e.z + entre(-1.2, 1.2), entre(-2, 2), entre(0, 4), entre(-2, 2), entre(.5, 1), rnd() < .5 ? .14 : .5, um(ESCAMAS), 10, .8, piso); return; }
  if (e.est === 'carrega' && M) {
    const u = lim(e.t / g.carga, 0, 1); if (g.rasa && e.aviso && e.aviso.forte > 1 && !e.fxTr) { e.fxTr = 1; ef.onda(1, M[0], M[1], M[2], 2.6, .3, 'ff5a48', 1.7); p.som({ t: 'travou', x: e.x, z: e.z }); }
    if (id === 'alaga' || id === 'chuva' || id === 'jato') suga(p, M, u, 3);
    if (id === 'mare') { // o tanque ferve em volta dele e o ácido já lambe a beirada das plataformas marcadas
      for (const k of [-1, 1]) if (rnd() < .7) ef.p(4, e.x + c * k * entre(1.5, 3.4), H + entre(2, 3.6), e.z - s * k * entre(1.5, 3.4), 0, 0, 0, 1, entre(.06, .14), um(GOTAS), 13, .2, nA, 1.2); if (tique(.16)) p.cen.ondula(e.x + entre(-1, 1), e.z + entre(-1, 1), .8 + u); p.cam.treme(.16 * u);
      for (const f of e.aviso ? e.aviso.pl : []) for (let i = 0; i < 4; i++) { const n = f.pts.length, j = rnd() * n | 0, a = f.pts[j], d = f.pts[(j + 1) % n], k = rnd(), x = mist(a[0], d[0], k), z = mist(a[1], d[1], k), o = f.pl[j]; if (molhado(p, x + o.nx * .6, z + o.nz * .6)) ef.p(4, x + o.nx * .3, nA, z + o.nz * .3, -o.nx * u * 2, entre(2, 3 + 5 * u), -o.nz * u * 2, entre(.4, .9), entre(.06, .17), um(GOTAS), 13, .3, nA, 1.2); }
    }
  }
  if (e.est === 'sopra' && M) { const pl = p.P.cruz.y + p.P.cruz.cruz.h, d0 = (M[0] - e.x) * s + (M[2] - e.z) * c; jorro(p, M, e.yaw, g.raio - d0, .17, pl, ['f4ffb0', 'b6f23a', '8fe010', '6fc21a'], 24, 1.2); p.cam.treme(.26); }
  if (e.est === 'fase' && M && rnd() < .5) ef.p(rnd() < .75 ? 4 : 2, M[0] + s * .4, M[1] - .3, M[2] + c * .4, entre(-3, 3) + s * 7, entre(-2, 1), entre(-3, 3) + c * 7, entre(.4, .7), entre(.08, .2), um(GOTAS), 9, 1, piso, 1.2);
  if (p.despejo && p.despejo.e === e) { if (M && p.despejo.t < p.despejo.d && (e.est === 'bate' || e.est === 'recupera')) despeja(p, M, p.despejo, dt); else p.despejo = null; }
  if (e.modo !== 'agua') return;
  if (A < -2.1) { // debaixo do ácido só o borbulho denuncia o caminho
    if (e.est === 'carrega' || e.est === 'decola') { if (tique(.11)) { ef.onda(0, e.x, nA, e.z, 3, .5, 'b6f23a', .8); p.cen.ondula(e.x, e.z, .8); } for (let i = 0; i < 3; i++) { const a = rnd() * TAU, r = rnd() * 1.7; ef.p(4, e.x + Math.sin(a) * r, nA + .1, e.z + Math.cos(a) * r, entre(-1, 1), entre(2, 6), entre(-1, 1), .5, entre(.08, .17), um(GOTAS), 14, .3, nA, 1.2); } p.cam.treme(.14); } return; }
  if (mol && A < .3) { const v = bo.corre; if (id !== 'mare' && tique(v > 3 ? .15 : .5)) { p.cen.ondula(e.x + s * 1.3, e.z + c * 1.3, v > 3 ? .95 : .4); if (v > 3) p.som({ t: 'nada', x: e.x, z: e.z }); } if (v > 3) for (const k of [-1, 1]) { const l = entre(1.5, 4.5); ef.p(4, e.x + s * 1.8 + c * k * .7, nA + .05, e.z + c * 1.8 - s * k * .7, c * k * l + s * 2, entre(1.5, 4.5), -s * k * l + c * 2, entre(.35, .7), entre(.05, .14), um(GOTAS), 13, .4, nA, 1.1); } }
}
const oficial = V.oficial, solto = V.solto; V.oficial = function (p, b, e, q, dt) { if (!b.cruz || !e.modo || e.modo === 'chao' || e.est === 'cai' || e.est === 'entra') oficial.call(V, p, b, e, q, dt); else dragao(p, b, e, q, dt); };
// Onde cada cano despeja: gotas, névoa e espuma sem parar.
V.solto = function (p, b, h, dt) {
  solto.call(V, p, b, h, dt); const c = b.cruz; if (!c || c.nivel <= 0 || Math.hypot(c.s.cx - h.x, c.s.cz - h.z) > 46) return; const y = nivel(p), C = tinta(p), ef = p.ef;
  for (const q of c.c.bracos) { if (q.porta) continue; const x = c.s.cx + q.dx * (q.l - 1.5), z = c.s.cz + q.dz * (q.l - 1.5), w = entre(-1.3, 1.3); if (rnd() < .75) ef.p(4, x - q.dz * w, y + .15, z + q.dx * w, -q.dx * entre(.5, 4) + entre(-1, 1), entre(2, 5.5), -q.dz * entre(.5, 4) + entre(-1, 1), entre(.4, .8), entre(.06, .16), um(C), 13, .3, y, 1.15); if (rnd() < .22) ef.p(2, x - q.dz * w, y + .5, z + q.dx * w, -q.dx * entre(.4, 1.6), entre(.6, 1.6), -q.dz * entre(.4, 1.6), entre(1.2, 2.2), entre(.7, 1.5), um(c.limpa ? ['bfe6ee', '8fc4d0'] : VAPOR), -.15, .7); if ((q.on = (q.on || rnd()) - dt) <= 0) { q.on = entre(.35, .6); ef.onda(0, x, y, z, entre(1.6, 2.4), .7, C[1], .55); } }
};

/* ───────── Acontecimentos ───────── */
const BATE = {
  bote(e) { const o = e.e, v = e.v, ef = this.ef, s = Math.sin(v.yaw), c = Math.cos(v.yaw), y = this.P.cruz.y + this.P.cruz.cruz.h, x = v.x + s * 6, z = v.z + c * 6; for (const k of [-1, 1]) ef.corte([v.x + s * 3.6, y + .9, v.z + c * 3.6], [s, 0, c], [0, k, 0], 1.05, -.1, 1.8, 3.9, .24, 'fff0d0', 1.6); ef.onda(1, x, y + .7, z, 2.8, .22, 'ffe9c0', 1.4); this.mais(.07, () => tomba(this, x, y, z, 2.4, .55)); this.mais(.03, () => espirra(this, v.x + s * 1.6, v.z + c * 1.6, 2.6, .8)); this.cam.treme(.7); },
  // A onda nasce no tanque, sobe pela beirada e varre a plataforma de ponta a ponta.
  mare(e) {
    const o = e.e, v = e.v, ef = this.ef, s = this.P.cruz, y = s.y + s.cruz.h; espirra(this, o.x, o.z, 5.2, 1.5); this.cam.treme(1.6); this.fx.ab = 1.2; this.fx.lin = .5;
    for (const f of v.pl) { const dx = f.cx - s.cx, dz = f.cz - s.cz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; for (let d = -f.R; d < f.R; d += 1.7) for (let k = -f.R; k <= f.R; k += 2.1) { const x = f.cx + ux * d - uz * k + entre(-.5, .5), z = f.cz + uz * d + ux * k + entre(-.5, .5); if (sd(f, x, z) > -.3) continue; const t = (d + f.R) * .017; this.mais(t, () => { ef.jato(4, 4, x, y + .15, z, { raio: .5, dir: [ux * .75, .7, uz * .75], abre: .3, v0: 5, v1: 11, t0: .35, t1: .75, s0: .08, s1: .22, cor: GOTAS, g: 15, arr: .4, chao: y, i: 1.25 }); ef.p(3, x, y + .5, z, ux * 7, 1.5, uz * 7, .4, entre(.5, .9), um(GOTAS), 2, 1); if (rnd() < .3) ef.onda(0, x, y, z, 1.8, .4, 'b6f23a', .8); }); } this.mais(.1, () => { ef.onda(0, f.cx, y, f.cz, f.R * 1.05, .5, 'd8ff8a', 1.2); this.img.clareia(f.cx, y + 1.5, f.cz, 0xa5f02a, 220, 4); }); }
  },
  alaga(e) { const v = e.v; this.despejo = { e: e.e, x: v.x, y: v.y, z: v.z, R: v.raio, t: 0, d: Math.min(1.05, .1 + e.g.rec * .62), a: rnd() * TAU, s: 0 }; this.cam.treme(.8); this.mais(.12, () => { for (let i = 0; i < 7; i++) { const a = i * .9, r = i ? v.raio * .5 : 0; borrifo(this, v.x + Math.sin(a) * r, v.y, v.z + Math.cos(a) * r, 2.4, GOTAS, 1.3); } this.ef.onda(0, v.x, v.y, v.z, v.raio, .5, 'd8ff8a', 1.3); }); },
  baleia(e) { const v = e.v; tomba(this, v.x, v.y, v.z, v.raio * .95, 1.15); borrifo(this, v.x, v.y, v.z, v.raio * .7, GOTAS, 1.7); this.ef.onda(3, v.x, v.y, v.z, v.raio * .8, 1.8, 'b6f23a', 1.1); this.img.clareia(v.x, v.y + 1.5, v.z, 0xc8ff70, 240, 4); }
}, ev = V.ev, batida = ev.batida;
Object.assign(ev, {
  batida(e, b, h) { const f = e.e.modo && !e.dura && BATE[e.g.id]; if (f) f.call(this, e, b, h); else batida.call(this, e, b, h); },
  // Os canos estouram: jato em cada boca enquanto a cruz enche.
  encheu(e) { const s = e.s, y = s.y; this.cam.treme(1.1); for (const q of s.cruz.bracos) if (!q.porta) for (let i = 0; i < 12; i++) this.mais(i * .2 + rnd() * .1, () => { const d = q.l - 1.6 - Math.min(i, 5) * .7; borrifo(this, s.cx + q.dx * d + entre(-1, 1), Math.max(y, nivel(this)), s.cz + q.dz * d + entre(-1, 1), entre(1.6, 2.6), GOTAS, i < 3 ? 1.6 : 1); if (i < 4) this.cam.treme(.3); }); },
  pisouAcido(e) { borrifo(this, e.x, e.y, e.z, 1.1, GOTAS, .9); nuvem(this, e.x, e.y, e.z, .5, 5, ['b8d890', 'e8ffd0', '86a85a']); if (this.cen.ondula) this.cen.ondula(e.x, e.z, .6); },
  decolou(e) { const k = e.k === 'baleia'; espirra(this, e.x, e.z, k ? 4 : 5.2, k ? 1.25 : 1.6); this.cam.treme(k ? .9 : 1.4); if (!k) { this.fx.ab = 1.1; for (let i = 1; i < 5; i++) this.mais(i * .09, () => borrifo(this, e.x, nivel(this), e.z, 3.4 - i * .4, tinta(this), 1.7)); } },
  tombou(e) { const o = e.e; tomba(this, o.x, o.y, o.z, 6, 1.3); this.fx.flash = .22; this.ef.onda(3, o.x, o.y, o.z, 4.6, 2.6, 'ffd76a', 1); this.mais(.16, () => tomba(this, o.x, o.y, o.z, 4, .5)); },
  saltou(e) { this.poeira(e.x, this.P.superficie(e.x, e.z), e.z, 2, 16, '6a6656'); this.cam.treme(.5); },
  mergulhou(e) { espirra(this, e.x, e.z, e.fim ? 5.6 : 4.8, e.fim ? 1.7 : 1.4); this.cam.treme(e.fim ? 1.6 : 1.1); if (e.fim) for (let i = 1; i < 4; i++) this.mais(i * .2, () => espirra(this, e.x, e.z, 4, 1.3 - i * .2)); },
  brotou(e) { borrifo(this, e.x, e.y, e.z, 1.7, GOTAS, 1.2); if (this.cen.ondula) this.cen.ondula(e.x, e.z, .7); },
  rasou(e) { const n = perto(this, e.x, e.z, 22); this.fx.lin = Math.max(this.fx.lin, .5 * n); this.ef.onda(1, e.x, e.y + 1.4, e.z, 3.2, .3, 'a8f0e0', .9); this.cam.treme(.4 * n); },
  freou(e) { const y = this.P.superficie(e.x, e.z); if (molhado(this, e.x, e.z)) espirra(this, e.x, e.z, 2.6, .8); else this.poeira(e.x, y, e.z, 2, 16, '6a6a58'); for (let i = 0; i < 2; i++) this.mais(i * .08, () => this.ef.onda(0, e.x, y, e.z, 4 + i * 2, .5, 'c8fff0', .7)); this.cam.treme(.4); },
  derrubou(e) { const ef = this.ef; this.fx.flash = .34; this.fx.tinta = .07; this.fx.ab = 1.2; this.cam.treme(1.2); ef.jato(4, 40, e.x, e.y, e.z, { raio: .9, v0: 4, v1: 13, sobe: .5, t0: .7, t1: 1.6, s0: .08, s1: .24, cor: ESCAMAS, g: 11, arr: .7, chao: this.P.superficie(e.x, e.z) }); ef.jato(5, 16, e.x, e.y, e.z, { raio: .6, v0: 3, v1: 9, t0: .5, t1: 1.1, s0: .14, s1: .34, cor: ['ffe9a8', 'ffffff', 'ffd76a'], g: -1, arr: 1.6 }); this.som({ t: 'rugido', x: e.x, z: e.z, g: 0 }); }
});
})(typeof window !== 'undefined' ? window : globalThis);
