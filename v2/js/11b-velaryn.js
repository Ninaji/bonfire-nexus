// Palco de Velaryn: poças, frascos, corrente, sopro, fumaça e as cores da descida.
// O palco comum (11-palco.js) pergunta ao tom do lugar; o que não estiver aqui segue a receita de sempre.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, { lim, mist, suave } = BT, EV = BT.PALCO_EV, PI = Math.PI, H = PI / 2, TAU = PI * 2, rnd = Math.random, entre = (a, b) => a + (b - a) * rnd(), um = l => l[rnd() * l.length | 0];
const GOTAS = ['8fe010', 'b6f23a', '5fae1c'], OURO = ['ffd76a', 'ffb84a'], LIMPO = ['bff4ff', 'ffe6ae', '8fdcff'], TABUA = ['7a5230', '4a3220', 'a37a4a'], AGUA = ['c8fbff', '7fe6e0', '4fb8c0'];

/* ───────── Peças que voam ───────── */
Object.assign(BT.PROPS, {
  frasco: [30, F => { F.cor('8fe010', .1, .7).lofa([[-.13, .06], [-.09, .13], [0, .16], [.08, .125], [.13, .05]], 8); F.cor('d9f2d0', .3, .2).lofa([[.12, .048], [.2, .046], [.225, .06]], 7, { t0: 0 }); F.cor('9a5f35').lofa([[.215, .042], [.29, .046]], 6); }],
  tonel: [6, F => { F.cor('8a5a30'); F.lofa([[-.42, .27], [-.2, .335], [0, .35], [.2, .335], [.42, .27]], 12); F.cor('4a5468', .7); for (const y of [-.32, -.12, .12, .32]) { const r = .355 - Math.abs(y) * .16; F.lofa([[y - .03, r + .006], [y + .03, r + .006]], 12, { t0: 0, t1: 0 }); } F.cor('8fe010', .1, .9); F.em(0, .42, 0); F.giro([[.22, 0], [.001, .03]], 10); F.sai(); BT.OFICINA.riscos(F, 0, 0, .35, 1.5, 0); }],
  gota: [60, F => { F.cor('a5f02a', 0, .9); F.lofa([[-.2, .1], [-.1, .19], [.04, .19], [.2, .1], [.42, .003]], 7); }],
  virote: [30, F => { F.em(0, 0, 0, H); F.cor('4a3a2c').lofa([[-.34, .016], [.3, .015]], 5); F.cor('8fe010', .3, .9).giro([[.045, .27], [.04, .34], [.001, .5]], 4); F.cor('2a5a58'); for (let i = 0; i < 3; i++) { F.em(0, -.26, 0, 0, i * 2.09); F.chapa([[0, -.08], [.07, -.1], [.07, .01], [0, .08]], .006); F.sai(); } F.sai(); }],
  elo: [84, F => { F.cor('9aa6bd', .9); F.em(0, 0, 0, H); BT.OFICINA.elo(F, 3.1); F.sai(); }],
  gancho: [2, F => { F.cor('c3cde0', .95); F.em(0, 0, 0, H); F.curva(F.arco([[0, -.1, 0], [0, .22, 0], [.16, .42, 0], [.34, .3, 0], [.34, .08, 0]], 12), u => .05 * (1 - u * .72), 7); F.cor('cc8745', .8).giro([[.07, -.06], [.07, .04]], 8); F.sai(); }]
});

/* ───────── Poças de ácido no chão ───────── */
class Pocas {
  constructor(pai) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.n = 36; for (const k of ['zA', 'zB']) { this[k] = new T.InstancedBufferAttribute(new Float32Array(this.n * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute(k, this[k]); } this.uT = { value: 0 }; g.instanceCount = 0;
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uT: this.uT }, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'attribute vec4 zA,zB; varying vec2 vQ; varying vec4 vB; varying vec2 vW; void main(){ vQ=position.xy*1.12; vB=zB; vec3 p=zA.xyz+vec3(vQ.x,0.,vQ.y)*zA.w; vW=p.xz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec2 vQ; varying vec4 vB; varying vec2 vW; uniform float uT; ${BT.RUIDO}
void main(){ float r=length(vQ),an=atan(vQ.y,vQ.x),n=ruido(vec3(cos(an)*1.7+vB.z*40.,sin(an)*1.7,vB.z*9.))*.62+ruido(vec3(cos(an)*4.3,sin(an)*4.3+vB.z*20.,uT*.3))*.16,s=r-vB.x*(.72+n*.44); if(s>0.) discard;
  float bo=smoothstep(-.15,-.015,s),a1=ruido(vec3(vW*1.25,uT*.32)),a2=ruido(vec3(vW*2.9+a1*2.2,uT*.55+4.)),v=smoothstep(.34,.72,a2*.62+a1*.38); vec3 c=mix(vec3(.12,.33,.01),vec3(.44,.92,.05),v);
  float b=0.; for(int k=0;k<2;k++){ vec2 g=vW*(2.1+float(k)*1.7)+float(k)*5.3,i=floor(g),f=fract(g)-.5; float h=fract(sin(dot(i,vec2(12.9898,78.233))+vB.z*7.)*43758.5453),q=fract(uT*(.4+h*.5)+h*7.),d=length(f-(vec2(h,fract(h*17.))-.5)*.44),R=.05+.24*q; b+=smoothstep(.05,.0,abs(d-R))*(1.-q*q)*step(.42,h)+smoothstep(R,.0,d)*.25*step(.42,h)*(1.-q); }
  c+=vec3(.55,.95,.2)*b; c=mix(c,vec3(.95,1.6,.24),bo*.8); float al=vB.y; gl_FragColor=vec4(c*(.4+.6*al),al*(.86+bo*.12)); }` })); this.m.frustumCulled = false; this.m.renderOrder = 6; pai.add(this.m);
  }
  quadro(zonas, t) { let i = 0; this.uT.value = t; const A = this.zA.array, B = this.zB.array; for (const z of zonas) { if (z.k !== 'acido' || i >= this.n) continue; const e = z.dur - z.t, o = i * 4; A[o] = z.x; A[o + 1] = z.y + .035; A[o + 2] = z.z; A[o + 3] = z.r * 1.1; B[o] = 1 - Math.pow(1 - lim(e / .28, 0, 1), 3); B[o + 1] = lim(z.t / .45, 0, 1); B[o + 2] = (z.x * 3.7 + z.z * 9.1) % 1; i++; } this.m.geometry.instanceCount = i; this.m.visible = i > 0; this.zA.needsUpdate = this.zB.needsUpdate = true; }
}

/* ───────── Receitas ───────── */
// Respingo: coroa de gotas, anel e clarão baixo.
function borrifo(p, x, y, z, r, cor, f) {
  const ef = p.ef, C = cor || GOTAS; f = f || 1; ef.onda(0, x, y, z, r * 1.15, .42, C[1], 1); ef.onda(1, x, y + .4, z, r * .55, .18, C[1], .8);
  ef.jato(4, 8 + r * 5 * f | 0, x, y + .15, z, { raio: r * .35, dir: [0, 1, 0], abre: .55, v0: 2.5 * f, v1: 7.5 * f, t0: .4, t1: .95, s0: .05, s1: .14, cor: C, g: 15, arr: .3, chao: y, i: 1.3 }); ef.jato(3, 5 + r * 2 | 0, x, y + .3, z, { raio: r * .5, v0: .4, v1: 2, sobe: .8, t0: .3, t1: .75, s0: .16, s1: .4, cor: C, g: -1, arr: 1.6 });
}
const nuvem = (p, x, y, z, r, n, cores) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = r * Math.sqrt(rnd()); p.ef.p(2, x + Math.sin(a) * q * .3, y + entre(.2, 1.5), z + Math.cos(a) * q * .3, Math.sin(a) * q * 1.6, entre(.2, 1.2), Math.cos(a) * q * 1.6, entre(.7, 1.4), entre(.6, 1.25), um(cores), -.2, 2.6); } };
// Coisa jogada em arco, com rastro.
function arco(p, tipo, e, alt, gira, esc, rastro) { const dx = e.x - e.x0, dy = e.y + .15 - e.y0, dz = e.z - e.z0, yw = Math.atan2(dx, dz), D = e.demora; let ant = null; p.ef.solta(tipo, { d: D, f: u => { const x = e.x0 + dx * u, y = e.y0 + dy * u + Math.sin(u * PI) * alt, z = e.z0 + dz * u; if (rastro) rastro(x, y, z, u); let rx = u * gira; if (!gira) { const vy = ant ? y - ant : 1; rx = Math.atan2(Math.hypot(dx, dz) * .02 + .01, vy) + PI; } ant = y; return [x, y, z, rx, yw, gira ? u * gira * .3 : 0, esc, 0, 1.25]; } }); }
// Corrente esticada entre dois pontos; onda faz a barriga.
function corrente(p, A, B, onda, gancho) {
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz), n = Math.min(40, Math.max(2, Math.round(L / .3))), yw = Math.atan2(dx, dz), el = p.el; let q = A;
  for (let i = 1; i <= n; i++) { const u = i / n, s = Math.sin(u * PI) * (onda || 0), w = [A[0] + dx * u, A[1] + dy * u + s, A[2] + dz * u], a = w[0] - q[0], b = w[1] - q[1], c = w[2] - q[2], m = Math.hypot(a, b, c) || .1; if (i < n || !gancho) BT.rigido(el, 'elo', (w[0] + q[0]) / 2, (w[1] + q[1]) / 2, (w[2] + q[2]) / 2, -Math.asin(lim(b / m, -1, 1)), Math.atan2(a, c), i % 2 ? H : 0, [1, 1, m / .26], 0, 1.15); q = w; }
  if (gancho) BT.rigido(el, 'gancho', B[0], B[1], B[2], -Math.asin(lim(dy / (L || 1), -1, 1)), yw, 0, 1.5, 0, 1.3);
}
// Jato contínuo: sai da boca ou da mangueira e chega ao chão no fim do alcance.
function jorro(p, A, yaw, alc, abre, y, cores, n, f) {
  const s = Math.sin(yaw), c = Math.cos(yaw), ef = p.ef;
  // Miolo: línguas de líquido que saem juntas e abrem em leque.
  if (p.t > (p.jT || 0) || p.jT > p.t + 1) { p.jT = p.t + .034; for (let i = 0; i < 3; i++) { const w = yaw + (i ? entre(-abre, abre) * .75 : 0), L = alc * (i ? entre(.7, 1.02) : .96), q = [Math.sin(w) * L, y + .3 - A[1], Math.cos(w) * L], m = Math.hypot(...q), d = q.map(v => v / m), g = i ? entre(1.1, 2.2) * f : .9 * f, k = i ? cores[1 + (rnd() * (cores.length - 1) | 0)] : cores[0]; ef.corte(A, d, [Math.cos(w), 0, -Math.sin(w)], 0, 0, g, m, .2, k, i ? .95 : 1.25, 1); ef.corte(A, d, [0, 1, 0], 0, 0, g * .8, m, .2, k, i ? .95 : 1.25, 1); } }
  for (let i = 0; i < n; i++) { const u = Math.pow(rnd(), .8), d = u * alc, w = yaw + entre(-abre, abre) * (.35 + u * .65), X = A[0] + Math.sin(w) * d, Z = A[2] + Math.cos(w) * d, Y = mist(A[1], y + .35, Math.pow(u, .75)) + entre(-.1, .16) * (1 + d * .16), k = rnd(); if (k < .62) ef.p(3, X, Y, Z, Math.sin(w) * 11 * f, entre(-.6, 1), Math.cos(w) * 11 * f, entre(.14, .3), .16 + d * entre(.05, .1), u < .14 ? cores[0] : um(cores), 1.5, .8, null, 1.1); else if (k < .84) ef.p(4, X, Y, Z, Math.sin(w) * 9 * f, entre(.5, 3), Math.cos(w) * 9 * f, entre(.3, .6), entre(.05, .13), um(cores), 14, .4, y, 1.3); else ef.p(2, X, Y + .2, Z, Math.sin(w) * 4, entre(.6, 1.8), Math.cos(w) * 4, entre(.5, .9), entre(.4, .9), um(['3f5f2a', '2c4a2a', '5a7a38']), -.5, 1.4); }
  if (rnd() < .5) { const d = entre(.5, 1) * alc, w = yaw + entre(-abre, abre); borrifo(p, A[0] + Math.sin(w) * d, y, A[2] + Math.cos(w) * d, .6, cores, .7); } p.img.clareia(A[0] + s * alc * .4, y + 1.5, A[2] + c * alc * .4, parseInt(cores[1], 16), 130, 5);
}
// Boca do bicho no mundo, para fumaça, baba e cuspe.
const boca = (p, q, z) => q && q.o >= 0 && q.b.off >= 0 ? q.b.ponto(p.el.dados, 2, 0, -.08, z == null ? 1 : z) : null;

BT.KITE = { borrifo, nuvem, arco, corrente, jorro, boca, GOTAS, AGUA, TABUA };

/* ───────── Oficiais, quadro a quadro ───────── */
const PORFORA = {
  corrente(p, b, e, q, dt) {
    if (q.o < 0) return; const g = e.g, M = q.b.ponto(p.el.dados, 13, 0, 0, 0), s = Math.sin(e.yaw), c = Math.cos(e.yaw), h = b.her; if (!g) return;
    if (e.est === 'carrega' && (g.id === 'fisga' || g.id === 'chicote')) { const a = p.t * 17, r = .75 + .35 * lim(e.t / g.carga, 0, 1); corrente(p, M, [M[0] + s * Math.sin(a) * r, M[1] + Math.cos(a) * r, M[2] + c * Math.sin(a) * r], 0, 1); if (rnd() < .4) p.ef.p(3, M[0] + s * Math.sin(a) * r, M[1] + Math.cos(a) * r, M[2] + c * Math.sin(a) * r, 0, 0, 0, .2, .16, 'ffb65c'); return; }
    if (e.est === 'carrega' && g.id === 'cirandar') { const u = lim(e.t / g.carga, 0, 1), a = p.t * 12, r = .8 + 2.2 * u * u; corrente(p, M, [M[0] + Math.sin(a) * r, M[1] + .2, M[2] + Math.cos(a) * r], .1, 1); return; }
    if (e.est === 'sopra') { const R = g.raio * .97 * suave(lim(e.t / .3, 0, 1)), w = e.yaw + e.t * 8.5, y = e.y + 1.25; let A = M; for (let i = 1; i < 4; i++) { const u = i / 3, a = w - .85 * u * u, B = [e.x + Math.sin(a) * R * u, mist(M[1], y, u), e.z + Math.cos(a) * R * u]; corrente(p, A, B, 0, i === 3); A = B; } if ((e.fxT = (e.fxT || 0) - dt) <= 0) { e.fxT = .07; p.ef.corte([e.x, y, e.z], [Math.sin(w - .85), 0, Math.cos(w - .85)], [Math.cos(w - .85), 0, -Math.sin(w - .85)], .1, -1.1, R * .72, R * 1.02, .22, 'ffb65c', 1.1); } p.poeira(e.x + Math.sin(w - .85) * R, e.y, e.z + Math.cos(w - .85) * R, .3, 1); return; }
    const w = e.est === 'bate' ? e.t : e.est === 'recupera' ? .16 + e.t : -1; if (w < 0) return;
    if (g.id === 'fisga' && w < .5) { const puxo = p.puxo && p.puxo.e === e, u = w < .11 ? w / .11 : lim(1 - (w - .16) / .3, 0, 1), B = puxo ? [h.x, h.y + 1.05, h.z] : [e.x + s * (1 + (g.raio - 1) * u), mist(M[1], e.y + 1.1, .7), e.z + c * (1 + (g.raio - 1) * u)]; if (u > .02) corrente(p, M, B, puxo ? 0 : -.25 * (1 - u), 1); }
    if (g.id === 'chicote' && w < .55) { const k = 1 - Math.pow(1 - lim(w / .12, 0, 1), 2), el_ = (1 - k) * 1.5, L = g.raio * (w > .34 ? lim(1 - (w - .34) / .2, 0, 1) : 1); if (L > .5) corrente(p, M, [e.x + s * L * Math.cos(el_), e.y + .18 + L * Math.sin(el_), e.z + c * L * Math.cos(el_)], w < .12 ? 1.6 * (1 - k) : .25, 1); }
  },
  comporta(p, b, e, q) { if (e.est === 'sopra' && q.o >= 0) { const M = q.b.ponto(p.el.dados, 13, 0, .95, 0); jorro(p, M, e.yaw, e.g.raio - 1.2, .23, e.y, ['e6fff4', '9fe8b0', 'a5e05a', '4fb8a0'], 13, .85); p.cam.treme(.12); } else if (e.est === 'carrega' && e.g.id === 'mangueira' && q.o >= 0) { const M = q.b.ponto(p.el.dados, 13, 0, .95, 0); if (rnd() < .7) p.ef.p(4, M[0], M[1], M[2], entre(-1, 1), entre(0, 2), entre(-1, 1), .5, .07, um(GOTAS), 13, .3, e.y, 1.2); } },
  barril(p, b, e, q, dt) { if (e.est === 'bate' && e.g.corre) { p.poeira(e.x, e.y, e.z, .9, 3); if (rnd() < .6) p.ef.p(4, e.x, e.y + 1.7, e.z, entre(-2, 2), entre(1, 3), entre(-2, 2), .7, .12, um(GOTAS), 14, .3, e.y, 1.2); } },
  borbulha(p, b, e, q) { if (e.fase > 1 && rnd() < .3) p.ef.p(3, e.x + entre(-.6, .6), e.y + entre(.4, 2.2), e.z + entre(-.6, .6), 0, 1.2, 0, .7, .2, 'b6f23a', -.4, 1); },
  dragao(p, b, e, q, dt) {
    const g = e.g, D = p.el.dados, ef = p.ef; if (q.o < 0) return;
    // Cada pata que pousa levanta água e poeira.
    if (q.b.pousou && e.est === 'anda') for (let i = 0; i < 4; i++) if (q.b.pousou & 1 << i) { const n = q.b.g.perna[i], w = q.b.ponto(D, i < 2 ? n[0] + 1 : n[0] + 1, 0, -.7, 0); p.poeira(w[0], e.y, w[2], .5, 3, '3a4a40'); ef.onda(0, w[0], e.y, w[2], 1.3, .35, '9fe0c0', .5); p.cam.treme(.2 * lim(1.3 - Math.hypot(e.x - b.her.x, e.z - b.her.z) / 22, 0, 1)); p.som({ t: 'pata', x: w[0], z: w[2] }); }
    const M = boca(p, q, .95); if (!M) return;
    if (e.est === 'sopra') { const s = Math.sin(e.yaw), c = Math.cos(e.yaw), d0 = (M[0] - e.x) * s + (M[2] - e.z) * c; jorro(p, M, e.yaw, g.raio - d0, .25, e.y, ['f4ffb0', 'b6f23a', '8fe010', '6fc21a'], 24, 1.2); p.cam.treme(.26); }
    else if (e.est === 'carrega' && g.id === 'sopro') { for (let i = 0; i < 2; i++) { const a = rnd() * TAU, v = entre(-1, 1), r = entre(1.2, 2.6); ef.p(3, M[0] + Math.sin(a) * r, M[1] + v * r * .7, M[2] + Math.cos(a) * r, -Math.sin(a) * r * 3, -v * r * 2.1, -Math.cos(a) * r * 3, .3, entre(.12, .3), um(GOTAS), 0, 0, null, 1.2); } if (rnd() < .4) p.img.clareia(M[0], M[1], M[2], 0xa5f02a, 60 + 120 * e.t / g.carga, 6); }
    else if (e.est === 'entra' && e.t > 1 || e.est === 'fase') { if (rnd() < .5) ef.p(rnd() < .75 ? 4 : 2, M[0] + Math.sin(e.yaw) * .4, M[1] - .3, M[2] + Math.cos(e.yaw) * .4, entre(-3, 3) + Math.sin(e.yaw) * 7, entre(-2, 1), entre(-3, 3) + Math.cos(e.yaw) * 7, entre(.4, .7), entre(.08, .2), um(GOTAS), 9, 1, e.y, 1.2); }
    else if (e.est !== 'cai' && rnd() < .05) ef.p(4, M[0], M[1] - .2, M[2], 0, 0, 0, 1, .1, 'b6f23a', 12, 0, e.y, 1.4);
    if ((e.est === 'bate' || e.est === 'recupera') && g.id === 'vendaval') { const w = e.est === 'bate' ? e.t : .16 + e.t; if (w < .55) for (let i = 0; i < 5; i++) { const n = rnd() * TAU, r = entre(1.5, 3); ef.p(rnd() < .6 ? 2 : 4, e.x + Math.sin(n) * r, e.y + entre(.2, 1.6), e.z + Math.cos(n) * r, Math.sin(n) * entre(10, 17), entre(0, 1.4), Math.cos(n) * entre(10, 17), entre(.35, .6), rnd() < .5 ? .1 : entre(.35, .7), um(['9fd8c8', '4f7f78', 'b6f23a']), 0, 1.7); } }
  }
};

/* ───────── Tom ───────── */
const V = BT.TOM.velaryn = {
  esc: GOTAS.concat(OURO), cla: LIMPO, boca: ['2c3a30', '3f5646', '1c2622'], aro: '7fd04a', ko: '6fae5c', bruto: 'b6f23a', fase: 'a8ff4e', aura: '18221c', surge: ['1c2420', '33463a'], vela: null, luz: 0, disso: [.35, 1.15, .22],
  fogo: { terraco: [4, 3, 3], galeria: [4, 3, 3], esgoto: [4, 1, 1] }, ar: { terraco: 4, galeria: 5, esgoto: 6 },
  entra(p, P) {
    const u = p.ef.uAr, q = { terraco: [-.06, [.34, .62, .16], [1.15, .95, .6], [1.6, 0, .6]], galeria: [.14, [.26, .52, .1], [1.05, .72, .36], [.35, 0, .2]], esgoto: [.75, [.32, .9, .08], [.3, 1.0, 1.15], [.2, 0, .3]] }[P.tema]; u.uSobe.value = q[0]; u.uCorA.value.setRGB(...q[1]); u.uCorB.value.setRGB(...q[2]); u.uVento.value.set(...q[3]);
    // Contraluz e luz de frente puxam para a cor do lugar.
    const z = { terraco: [[1.05, .98, .78], [.72, .69, .64]], galeria: [[.74, 1.08, .84], [.66, .69, .62]], esgoto: [[.56, 1.08, .74], [.62, .67, .62]] }[P.tema]; p.el.un.uBorda.value.setRGB(...z[0]); p.el.un.uFrente.value.setRGB(...z[1]);
    const fundo = P.tema === 'esgoto'; V.vela = fundo ? ['2fb8d0', 'b8fbff', '8fe8ff'] : ['ffa03a', 'ffe9b4', 'ffd08a']; V.luz = fundo ? 0x80f0ff : 0xffc880; p.puxo = null; if (!p.pocas) p.pocas = new Pocas(p.ef.g); p.pocas.m.visible = false;
  },
  // Quem tomba larga gotas de ácido e as moedas que roubou; o que é limpo sobe como fagulha de éter.
  cai(p, x, y, z, n, cores, f, chao) {
    const ef = p.ef; if (cores !== V.esc) { ef.jato(5, n * .4 | 0, x, y, z, { raio: .5, v0: .8 * f, v1: 3.4 * f, sobe: .7, t0: .6, t1: 1.5, s0: .08, s1: .2, cor: cores, g: -.8, arr: 1.4 }); ef.jato(3, n * .4 | 0, x, y, z, { raio: .4, v0: 1 * f, v1: 4 * f, sobe: .5, t0: .5, t1: 1.2, s0: .08, s1: .22, cor: cores, g: -1, arr: 1.6 }); return; }
    ef.jato(4, n * .55 + 1 | 0, x, y, z, { raio: .3, v0: 1.5 * f, v1: 6 * f, sobe: .6, t0: .5, t1: 1.2, s0: .05, s1: .12, cor: GOTAS, g: 13, arr: .6, chao, i: 1.2 }); ef.jato(4, n * .25 | 0, x, y, z, { raio: .2, v0: 2 * f, v1: 6 * f, sobe: 1, t0: .7, t1: 1.4, s0: .05, s1: .08, cor: OURO, g: 13, arr: .4, chao, i: 1.7 }); if (n > 3) ef.p(2, x, y, z, 0, 1, 0, .8, .8, um(V.boca), -.3, 1.6);
  },
  oficial(p, b, e, q, dt) {
    const f = PORFORA[e.tipo]; if (f && !(e.alto < -.6)) f(p, b, e, q, dt);
    // Debaixo do piso: só o borbulho denuncia o caminho.
    if (e.alto < -.9 && e.est === 'carrega') { const r = e.of.raio * 1.1; if ((e.fxT = (e.fxT || 0) - dt) <= 0) { e.fxT = .11; p.ef.onda(0, e.x, e.y, e.z, r * 1.7, .5, 'b6f23a', .8); } for (let i = 0; i < 2; i++) { const a = rnd() * TAU, s = rnd() * r; p.ef.p(4, e.x + Math.sin(a) * s, e.y + .1, e.z + Math.cos(a) * s, entre(-1, 1), entre(2, 5), entre(-1, 1), .5, entre(.08, .16), um(GOTAS), 14, .3, e.y, 1.2); } p.cam.treme(.12); }
  },
  solto(p, b, h, dt) {
    p.pocas.quadro(b.zonas, p.t); for (const z of b.zonas) if (z.k === 'acido' && z.t > .5 && rnd() < .035 * z.r) { const a = rnd() * TAU, r = rnd() * z.r * .8; p.ef.p(3, z.x + Math.sin(a) * r, z.y + .1, z.z + Math.cos(a) * r, 0, entre(.6, 1.5), 0, .6, entre(.08, .2), 'b6f23a', -.4, .6); }
    if (p.puxo && (p.puxo.t -= dt) <= 0) p.puxo = null;
    if (h.corro > 0 && !h.morto && rnd() < .3) p.ef.p(4, h.x + entre(-.3, .3), h.y + h.alto + entre(.5, 1.5), h.z + entre(-.3, .3), 0, .4, 0, .6, .07, um(GOTAS), 9, .4, h.y, 1.4);
  },
  ev: {
    arremesso(e) {
      const p = this, pinga = (x, y, z) => { if (rnd() < .5) p.ef.p(4, x, y, z, 0, 0, 0, .5, .07, um(GOTAS), 10, .5, null, 1.3); };
      if (e.k === 'frasco') arco(p, 'frasco', e, 2.9, 12, 1.15, pinga); else if (e.k === 'fumaca') arco(p, 'bomba', e, 2.4, 11, .95, (x, y, z) => { if (rnd() < .6) p.ef.p(2, x, y, z, 0, .4, 0, .5, .3, '5a4a7a', 0, 1); });
      else if (e.k === 'tonel') arco(p, 'tonel', e, 3.6, 8, 1.25, pinga);
      else if (e.k === 'jato') for (let i = 0; i < 6; i++) p.mais(i * .045, () => arco(p, 'gota', Object.assign({}, e, { demora: Math.max(.3, e.demora - .24) }), 3.4, 0, 1.05 - i * .09, pinga));
      else arco(p, 'gota', e, e.k === 'gota' ? 13 : 2.2, 0, e.k === 'gota' ? 1.5 : 2.1, (x, y, z) => { p.ef.p(3, x, y, z, entre(-.3, .3), entre(-.2, .4), entre(-.3, .3), .35, .34, um(GOTAS), 0, 1); });
    },
    respingo(e) {
      e.y = Math.max(e.y, this.P.superficie(e.x, e.z)); if (e.k === 'fumaca') { nuvem(this, e.x, e.y, e.z, e.r, 26, ['4a3f66', '2c2440', '6a5a90']); this.ef.onda(0, e.x, e.y, e.z, e.r, .4, 'd59bff', .9); return; }
      borrifo(this, e.x, e.y, e.z, e.r); this.img.clareia(e.x, e.y + 1, e.z, 0xa5f02a, 80, 6); const j = (n, cor, s) => this.ef.jato(4, n, e.x, e.y + .3, e.z, { raio: .2, v0: 3, v1: 8, sobe: .6, t0: .5, t1: 1.1, s0: s * .6, s1: s, cor, g: 14, arr: .5, chao: e.y });
      if (e.k === 'frasco') j(7, ['e8fff0', 'bfe8d8'], .08); if (e.k === 'tonel') { j(16, TABUA, .2); this.cam.treme(.6); }
    },
    poca(e) { for (let i = 0; i < 2 + e.r; i++) { const a = rnd() * TAU, r = rnd() * e.r * .8; this.ef.p(2, e.x + Math.sin(a) * r, e.y + .2, e.z + Math.cos(a) * r, 0, entre(.6, 1.6), 0, entre(.5, 1), entre(.3, .7), um(['5a7a38', '3f5f2a', '86a85a']), -.3, 1.2); } },
    corroi(e, b, h) { this.ef.jato(4, 7, e.x, e.y + .5, e.z, { raio: .3, v0: 1, v1: 4, sobe: .9, t0: .3, t1: .7, s0: .05, s1: .1, cor: GOTAS, g: 12, arr: .5, chao: e.y, i: 1.4 }); this.fx.ab = Math.max(this.fx.ab, .35); this.fx.ver = Math.max(this.fx.ver, .28); this.cam.treme(.16); },
    cresceu(e, b, h) { const o = e.e; for (let i = 0; i < 5; i++) this.mais(i * .16, () => { this.ef.onda(2, o.x, o.y + .4 + i * .45, o.z, 1.4 + i * .3, .5, i % 2 ? 'ffd76a' : 'b6f23a', 1.1, [0, 1, 0]); this.ef.onda(0, o.x, o.y, o.z, 2.5 + i, .5, 'b6f23a', .8); }); nuvem(this, o.x, o.y, o.z, 2, 18, ['7fae4a', 'b6f23a', '4a6a3a']); this.fx.flash = .3; this.cam.treme(.8); this.cam.cena(1.5, u => { const a = o.yaw + .5 - u * .4, D = 4.4 + u * 1.2; return { p: [o.x + Math.sin(a) * D, o.y + .9 + u * .4, o.z + Math.cos(a) * D], a: [o.x, o.y + .9 + u * .6, o.z], fov: 46 }; }, { ent: .14, sai: .35, foco: 1, em: o }); },
    trombou(e) { this.poeira(e.x, e.y, e.z, 1.4, 16, '7a7468'); this.ef.onda(1, e.x, e.y + 1.2, e.z, 3, .3, 'ffe9b0', 1.4); this.ef.jato(4, 14, e.x, e.y + 1, e.z, { raio: .5, v0: 3, v1: 9, sobe: .6, t0: .5, t1: 1.1, s0: .08, s1: .2, cor: TABUA, g: 14, arr: .5, chao: e.y }); this.cam.treme(1.2); this.fx.ab = .8; },
    puxou(e) { this.puxo = { e: e.e, t: .4 }; this.fx.lin = .7; this.cam.treme(.5); },
    berro(e) { for (let i = 0; i < 4; i++) this.mais(i * .09, () => { this.ef.onda(2, e.x, e.y + 1.3, e.z, 1.8 + i * 1.6, .45, i % 2 ? 'ffe45e' : 'ff8a4a', 1, [0, 1, 0]); this.ef.onda(0, e.x, e.y, e.z, 4 + i * 2.2, .55, 'ffb84a', .9); }); this.cam.treme(.9); this.fx.ab = .9; },
    fumacinha(e) { nuvem(this, e.x, e.y, e.z, 1.2, 14, ['4a3f66', '2c2440', '7a68a0']); this.ef.onda(0, e.x, e.y, e.z, 1.8, .3, 'd59bff', .9); },
    afunda(e) { borrifo(this, e.x, e.y, e.z, e.r * 1.7, GOTAS, 1.4); this.ef.onda(0, e.x, e.y, e.z, e.r * 3, .8, 'b6f23a', 1.2); this.cam.treme(.7); },
    // O dragão se foi: a água limpa estoura pelo ralo, varre a sala e leva a maré de ácido embora.
    limpou(e, b, h) {
      const { x, z } = e, y = Math.max(e.y, this.P.superficie(x, z)), ef = this.ef, V = this.tom.vela, va = this.cam.vao(x, z, Math.atan2(h.x - x, h.z - z) + .35, 23); if (this.cen.vaza) this.cen.vaza();
      ef.feixe(x, y, z, 5, 26, 3.4, V[0]); ef.feixe(x, y, z, 1.6, 30, 3.8, V[1]); ef.onda(0, x, y, z, e.s.R * 1.1, 1.5, V[2], 1.4); this.img.clareia(x, y + 4, z, this.tom.luz, 620, .7); this.fx.flash = .3; this.cam.treme(.8);
      for (let i = 0; i < 10; i++) this.mais(i * .2, () => { borrifo(this, x, y, z, 4.4 - i * .2, AGUA, 2.1 - i * .1); ef.jato(4, 30, x, y + .3, z, { raio: .8, dir: [0, 1, 0], abre: .3, v0: 8, v1: 17 - i, t0: .9, t1: 1.9, s0: .07, s1: .2, cor: AGUA, g: 13, arr: .25, chao: y, i: 1.3 }); });
      this.cam.cena(5, u => { const k = suave(lim(u * 1.25, 0, 1)), a = va[0] + u * .5, d = va[1] * mist(.42, 1, k); return { p: [x + Math.sin(a) * d, y + mist(2.2, 10.5, k), z + Math.cos(a) * d], a: [x, y + mist(2.6, 3.4, k), z], fov: mist(50, 60, k) }; }, { ent: .12, sai: .3 });
    },
    descer(e, b, h) { this.fx.flash = .3; this.ef.onda(0, h.x, h.y, h.z, 5, .7, this.tom.vela[2], 1.2); this.ef.feixe(h.x, h.y - 2, h.z, 5, 16, 1.1, this.tom.vela[0]); },
    tambor(e) { this.ef.onda(0, e.x, e.y - 1.3, e.z, 3.2, .36, 'b6f23a', 1); this.ef.jato(4, e.fim ? 26 : 6, e.x, e.y, e.z, { raio: .4, v0: 2, v1: 8, sobe: .7, t0: .5, t1: 1.2, s0: .06, s1: .17, cor: e.fim ? ['cc8745', '4a5468', 'b6f23a'] : ['b6f23a', '8fe010', 'ffd08a'], g: 13, arr: .5, chao: e.y - 1.4, i: 1.2 }); this.faiscas(e.x, e.y, e.z, 0, 0, 5, 'ffe0a0', .8); this.cam.treme(e.fim ? .8 : .25); },
    selo() { for (const q of this.cen.portas) if (q.u.uSelo.value > .5 || q.d.sala === this.b.salaAtual) { const d = q.d; for (let i = 0; i < 22; i++) { const k = entre(-1, 1) * d.meia; this.ef.p(rnd() < .5 ? 2 : 0, d.x + d.nz * k, d.y + entre(.1, .5), d.z - d.nx * k, d.nx * entre(-2, 1), entre(.5, 2.5), d.nz * entre(-2, 1), entre(.5, 1), rnd() < .5 ? .06 : .5, um(['ffd08a', 'b8b0a0', '8a8478']), 3, 1.6, d.y); } this.ef.onda(2, d.x, d.y + 1.6, d.z, 3.4, .7, this.tom.vela[2], 1.1, [d.nx, 0, d.nz]); } },
    impacto(e, b, h) {
      const y = this.P.altura(e.x, e.z), r = e.r || 3; if (e.vis === 'acido') { borrifo(this, e.x, y, e.z, r, GOTAS, 1.5); this.ef.onda(3, e.x, y, e.z, r * .8, 1.6, 'b6f23a', 1.2); nuvem(this, e.x, y, e.z, r * .8, 12, ['5a7a38', '3f5f2a', '86a85a']); this.ef.jato(4, 9, e.x, y + .5, e.z, { v0: 4, v1: 10, sobe: .7, t0: .5, t1: 1.1, s0: .08, s1: .2, cor: TABUA, g: 14, arr: .5, chao: y }); this.img.clareia(e.x, y + 1.4, e.z, 0xa5f02a, 240, 5); this.cam.treme(e.forca * .6); return; }
      if ('at' in e) { borrifo(this, e.x, y, e.z, 1.6, GOTAS, .8); this.cam.treme(.2); return; } EV.impacto.call(this, e, b, h);
    },
    oficial(e, b, h) { EV.oficial.call(this, e, b, h); const o = e.e; if (e.of.emerge) { borrifo(this, o.x, o.y, o.z, 5.5, GOTAS, 2); this.mais(.35, () => borrifo(this, o.x, o.y, o.z, 4, GOTAS, 1.7)); this.mais(1.15, () => { for (let i = 0; i < 4; i++) this.mais(i * .1, () => this.ef.onda(0, o.x, o.y, o.z, 7 + i * 3, .7, 'b8ff50', 1)); this.cam.treme(1.3); this.fx.ab = 1.2; this.som({ t: 'rugido', x: o.x, z: o.z, g: 1 }); }); } },
    oficialCaiu(e, b, h) { EV.oficialCaiu.call(this, e, b, h); if (e.of.emerge) { const o = e.e; for (let i = 0; i < 4; i++) this.mais(1.5 + i * .28, () => borrifo(this, o.x, this.P.superficie(o.x, o.z), o.z, 4.6 - i * .5, i > 1 ? AGUA : GOTAS, 1.5)); } },
    fase(e, b, h) { EV.fase.call(this, e, b, h); if (e.of.emerge) { this.som({ t: 'rugido', x: e.x, z: e.z, g: 1 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, X = e.x + Math.sin(a) * 7, Z = e.z + Math.cos(a) * 7; this.mais(i * .05, () => borrifo(this, X, this.P.superficie(X, Z), Z, 1.8, GOTAS, 1.5)); } } },
    prepara(e) { const o = e.e, q = this.bon.get(o.id), M = q && q.b.quad ? boca(this, q, .6) : null; if (!M) { EV.prepara.call(this, e); return; } this.ef.onda(1, M[0], M[1], M[2], 1.5, .22, e.g.roxo ? 'c07bff' : 'ff5a48', 1.3); },
    batida(e, b, h) {
      const o = e.e, g = e.g, v = e.v, ef = this.ef, s = Math.sin(v.yaw), c = Math.cos(v.yaw), cor = g.roxo ? 'b06bff' : o.of.cor, q = this.bon.get(o.id);
      if (e.dura) { this.cam.treme(.4); return; }
      if (e.joga) { const M = q && q.b.quad ? boca(this, q, 1) : null; if (M) { for (let i = 0; i < 3; i++) this.mais(i * (g.atraso || .1) + .02, () => { const W = boca(this, q, 1) || M; ef.onda(1, W[0], W[1], W[2], 1.7, .16, 'b6f23a', 1.2); ef.jato(4, 7, W[0], W[1], W[2], { v0: 1, v1: 5, t0: .3, t1: .6, s0: .06, s1: .13, cor: GOTAS, g: 12, arr: .5, i: 1.3 }); this.cam.treme(.2); }); } return; }
      if (e.corre) { this.poeira(o.x, o.y, o.z, 1.2, 12); this.cam.treme(.5); this.fx.lin = .4; return; }
      if (v.f === 'garra') { const a = g.anim[0]; ef.golpe({ x: o.x, y: o.y, z: o.z, yaw: o.yaw }, a, 5, cor, 1.5, 1); for (let k = -1; k < 2; k++) for (let i = 1; i < 6; i++) { const X = v.x + s * i * v.raio / 5.6 + c * k * v.passo, Z = v.z + c * i * v.raio / 5.6 - s * k * v.passo; this.mais(i * .016, () => { const Y = this.P.altura(X, Z); ef.onda(3, X, Y, Z, 1.15, 1.2, 'b6f23a', 1.2); ef.jato(4, 4, X, Y + .1, Z, { dir: [0, 1, 0], abre: .4, v0: 3, v1: 8, t0: .3, t1: .7, s0: .05, s1: .13, cor: GOTAS, g: 15, arr: .4, chao: Y, i: 1.3 }); }); } this.cam.treme(.7); return; }
      if (!q || !q.b.quad) { EV.batida.call(this, e, b, h); return; }
      // Dragão: o rastro segue a parte do corpo que bate.
      const X = o.x, Z = o.z, Y = o.y; if (g.id === 'mordida') { const P = [X + s * 4.4, Y + 1.3, Z + c * 4.4]; ef.onda(1, P[0], P[1], P[2], 2.6, .22, 'ffe9c0', 1.4); for (const k of [-1, 1]) ef.corte([X + s * 2.6, Y + 1.3, Z + c * 2.6], [s, 0, c], [0, k, 0], 1.05, -.1, 1.6, 3.4, .24, 'fff0d0', 1.5); this.cam.treme(.6); }
      else if (g.id === 'patada') { for (let i = 0; i < 3; i++) ef.golpe({ x: X + s * .6, y: Y - .25 + i * .32, z: Z + c * .6, yaw: v.yaw }, { k: 'c', p: 12, de: 100, ate: -92 }, v.raio - i * .55, i === 1 ? 'fff0d0' : cor, 1.5, 1, .8); this.poeira(X + s * 4, Y, Z + c * 4, 1.8, 10); this.cam.treme(.7); }
      else if (g.id === 'cauda') { for (let i = 0; i < 2; i++) ef.golpe({ x: X, y: Y, z: Z, yaw: v.yaw }, { k: 'c', p: 4, de: -112, ate: 112 }, v.raio - i * .9, i ? 'eaffb0' : cor, 1.5, 1, .55 + i * .35); for (let i = 0; i < 9; i++) { const a = v.yaw + (i / 8 - .5) * 3, d = v.raio * .8; this.mais(i * .012, () => this.poeira(X + Math.sin(a) * d, Y, Z + Math.cos(a) * d, .7, 3)); } this.cam.treme(.8); }
      else if (g.id === 'vendaval') { for (let i = 0; i < 4; i++) this.mais(i * .07, () => ef.onda(0, X, Y, Z, 5 + i * 2, .5, 'c8fff0', .9)); this.cam.treme(.5); this.fx.lin = .5; }
      else { EV.batida.call(this, e, b, h); if (g.id === 'mergulho') borrifo(this, v.x, v.y, v.z, v.raio * .8, GOTAS, 1.9); else for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; this.mais(.02, () => { const x = v.x + Math.sin(a) * v.raio * .7, z = v.z + Math.cos(a) * v.raio * .7; ef.jato(4, 4, x, v.y + .1, z, { dir: [0, 1, 0], abre: .35, v0: 4, v1: 9, t0: .4, t1: .8, s0: .06, s1: .16, cor: ['8a8478', 'b6f23a', '6a645a'], g: 15, arr: .4, chao: v.y }); }); } this.cam.treme(1.4); }
    }
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
