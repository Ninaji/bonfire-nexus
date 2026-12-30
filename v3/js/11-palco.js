// Palco: põe a batalha em cena. Lê o estado, move os bonecos, transforma eventos em efeitos e cuida da câmera.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, { lim, mist, suave, volta, segue, gira } = BT, PI = Math.PI, TAU = PI * 2, RAD = PI / 180, rnd = Math.random, entre = (a, b) => a + (b - a) * rnd(), um = l => l[rnd() * l.length | 0];
const ESCURAS = ['0c0812', '1a1024', '120a18', '2a1636'], CLARAS = ['ffe3ee', 'ffc9de', 'fff6fa'];
// Tom de cada expedição: o que cai de quem tomba, a cor da invasão e a cor da vela. As outras ficam em 11b-velaryn.js.
//   fogo: cor do braseiro sujo, limpo e da vela acesa (veja chamas() em 08-efeitos.js)
BT.TOM = { tsunari: { esc: ESCURAS, cla: CLARAS, boca: ['2a1850', '44267e', '150d26'], aro: '8a4cff', ko: '8a4cff', bruto: 'b07bff', fase: 'a86bff', aura: '1c1030', surge: ['1c1030', '34205e'], vela: ['3f8fe0', 'a8d8ff', '8fd0ff'], luz: 0x80c8ff, fogo: { patio: [0, 1, 1], salao: [0, 1, 1], telhado: [0, 1, 1], nexus: [0, 1, 1] }, ar: { patio: 0, salao: 0, telhado: 2, nexus: 3 }, disso: [.75, .3, 1.4] } };

const LUZ_ = [[.62, .74, 1.25], [.62, .66, .86]]; // contraluz e luz de frente dos corpos; a expedição pode trocar em entra()

/* ───────── Câmera ───────── */
BT.Camera = class {
  constructor(c) { this.c = c; this.yaw = 0; this.pit = .36; this.x = this.y = this.z = 0; this.d = this.dz = 7.8; this.tre = 0; this.fov = 58; this.kick = 0; this.cin = null; this.mao = 0; this.t = 0; this.fixa = null; this.ceu = 0; this.o = [0, 0, 0]; this.l = [0, 0, 0]; this.alt = 0; }
  poe(x, y, z, yaw) {
    this.x = x; this.y = y + 1.4; this.z = z; this.yaw = yaw;
    const e = this.P?.inicio;
    this.chegadaCais = !!(this.P?.cais && e && e.pit != null && Math.hypot(e.x - x, e.z - z) < .2);
    this.pit = this.chegadaCais ? e.pit : .36;
    this.cin = null; this.d = this.dz; this.tre = 0; this.alt = 0;
  }
  olha(dx, dy) {
    if (dx || dy) this.chegadaCais = false;
    this.yaw -= dx; this.pit = lim(this.pit + dy, -.12, 1.05); this.mao = 1.6;
  }
  treme(f) { this.tre = Math.min(1.6, Math.max(this.tre, f)); }
  // Procura um ângulo de onde se vê o ponto sem parede no meio; se não houver, chega mais perto.
  vao(x, z, a, D) {
    const P = this.P, mede = q => { let s = .8; for (; s < D; s += .5) if (!P.dentro(x + Math.sin(q) * s, z + Math.cos(q) * s, .5)) break; return Math.min(s, D); };
    let m = -1, r = a; for (const o of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.6]) { const d = mede(a + o) - Math.abs(o) * .5; if (d > m) { m = d; r = a + o; } if (o === 0 && d >= D - .1) break; } return [r, Math.max(3, Math.min(D, mede(r)))];
  }
  // Plano curto de cinema: f(u) devolve de onde olhar, para onde e com que lente.
  cena(d, f, o) { this.cin = Object.assign({ t: 0, d, f, ent: .14, sai: .5 }, o); }
  quadro(dt, h, P) {
    this.P = P; this.t += dt; this.mao -= dt; const c = this.c;
    if (this.fixa) { // menus: a câmera viaja até o ponto pedido
      const q = this.fixa, k = q.k || 2.6; for (let i = 0; i < 3; i++) { this.o[i] = segue(this.o[i], q.p[i], k, dt); this.l[i] = segue(this.l[i], q.a[i], k, dt); } this.fov = segue(this.fov, q.fov || 50, k, dt); const s = Math.sin(this.t * .23) * .12, v = Math.sin(this.t * .31) * .06;
      c.position.set(this.o[0] + s, this.o[1] + v, this.o[2]); c.fov = this.fov; c.updateProjectionMatrix(); c.lookAt(this.l[0], this.l[1], this.l[2]); return;
    }
    const tr = h.trava && h.trava.vivo ? h.trava : null;
    // A primeira fileira do cais espera ao menos 0,75 s. Enquanto surge,
    // a vista inicial volta à inclinação de combate. Mirar encerra a transição.
    if (this.chegadaCais) {
      if (!P.cais || tr) this.chegadaCais = false;
      else {
        const t = P.salas[0].tt || 0;
        this.pit = mist(P.inicio.pit, .36, suave((t - .12) / .58));
        if (t >= .7) this.chegadaCais = false;
      }
    }
    if (tr) { const a = Math.atan2(tr.x - h.x, tr.z - h.z), d = Math.hypot(tr.x - h.x, tr.z - h.z); if (d > 1.2) this.yaw = gira(this.yaw, a, 5, dt); this.pit = segue(this.pit, .3, 2, dt); }
    // Arena do dragão: quem não está girando a câmera a vê procurar o chefe sozinha, mais depressa quando ele mira a rasante.
    else if (this.mao < 0 && P.cruz && P.cruz.ofi && P.cruz.ofi.vivo && P.cruz.ofi.modo && !this.livre) { const o = P.cruz.ofi, q = volta(Math.atan2(o.x - h.x, o.z - h.z) - this.yaw), f = Math.max(0, Math.abs(q) - .42) * Math.sign(q); if (Math.hypot(o.x - h.x, o.z - h.z) > 3) this.yaw += f * (1 - Math.exp(-(o.g && o.g.rasa && (o.est === 'carrega' || o.est === 'rasa') ? 3.6 : 1.7) * dt)); }
    else if (this.mao < 0 && h.vel > 2 && !this.livre) { const a = Math.atan2(h.vx, h.vz), q = volta(a - this.yaw); if (Math.abs(q) < 2.5) this.yaw += q * (1 - Math.exp(-1.1 * dt)); }
    this.alt = segue(this.alt, h.alto + Math.max(0, h.y - P.altura(h.x, h.z)), 7, dt); const fy = h.y - Math.max(0, h.y - P.altura(h.x, h.z)) + 1.42 + this.alt * .55; this.x = segue(this.x, h.x, 13, dt); this.y = segue(this.y, fy, 9, dt); this.z = segue(this.z, h.z, 13, dt);
    // Perto da parede a câmera chega mais perto e sobe, em vez de atravessar.
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    // Portões: enquanto o batente está entre a câmera e o herói, ela desce e chega perto para passar por baixo da trave.
    let pg = 0; if (!P.salas.some(s => s.estado === 'luta')) for (const o of P.portas || []) { const dx = o.x - h.x, dz = o.z - h.z, al = lim(-(dx * sy + dz * cy), -2.5, this.dz + 1); if ((dx + sy * al) ** 2 + (dz + cy * al) ** 2 < 8) { pg = 1; break; } } this.pg = segue(this.pg || 0, pg, 3.4, dt);
    // Chefe no ar: recua e ergue o olhar para ele caber na tela junto com o herói.
    const no = P.cruz && P.cruz.ofi; this.ceu = segue(this.ceu || 0, no && no.vivo && no.modo && no.alto > 1.4 && no.est !== 'entra' ? 1 : 0, 1.9, dt);
    const D = mist(this.dz + 1.5 * this.ceu, 5.2, this.pg); let q = D; for (let s = 1; s < D; s += .4) if (!P.dentro(this.x - sy * s, this.z - cy * s, .2)) { q = s; break; }
    q = Math.max(4.7, q); this.d = segue(this.d, q, q < this.d ? 7 : 2.4, dt); const ap = Math.max(0, 1 - this.d / D), pit = lim(mist(this.pit, Math.min(this.pit, .16), this.pg) + ap * .5, -.15, 1.2), cp = Math.cos(pit), sp = Math.sin(pit);
    const pe = lim(1 - c.aspect, 0, .6); // tela em pé: abre a lente e sobe o herói, para os polegares não o cobrirem
    this.kick = segue(this.kick, 0, 5, dt); this.fov = segue(this.fov, 58 + pe * 24 + Math.min(6, h.vel * .45) + this.kick, 6, dt);
    let ox = this.x - sy * cp * this.d, oy = this.y + sp * this.d + .3, oz = this.z - cy * cp * this.d, lx = this.x + sy * 2, ly = this.y + .42 - sp * .5 - pe * 2.6 + this.ceu * 1.5, lz = this.z + cy * 2, fv = this.fov;
    const g = P.altura(ox, oz); if (P.dentro(ox, oz, 0) && oy < g + .5) oy = g + .5;
    if (this.cin) { const k = this.cin; k.t += dt; const w = suave(lim(k.t / k.ent, 0, 1)) * suave(lim((k.d - k.t) / k.sai, 0, 1)), r = k.f(lim(k.t / k.d, 0, 1), k.t); ox = mist(ox, r.p[0], w); oy = mist(oy, r.p[1], w); oz = mist(oz, r.p[2], w); lx = mist(lx, r.a[0], w); ly = mist(ly, r.a[1], w); lz = mist(lz, r.a[2], w); fv = mist(fv, (r.fov || 45) * (1 + pe * .7), w); if (k.t >= k.d) this.cin = null; }
    this.tre *= Math.exp(-6.5 * dt); const s = this.tre * this.tre * .34 + this.tre * .05, n = (a, b) => (Math.sin(this.t * a) + Math.sin(this.t * b)) * .5 * s; ox += n(47, 71); oy += n(53, 83); lx += n(61, 39) * .7; ly += n(43, 77) * .7;
    this.o = [ox, oy, oz]; this.l = [lx, ly, lz]; c.position.set(ox, oy, oz); c.fov = fv; c.updateProjectionMatrix(); c.lookAt(lx, ly, lz); c.rotateZ(n(37, 59) * .05);
  }
};

/* ───────── Panos presos ao corpo ───────── */
const PANO = {
  capa: { osso: 1, col: 6, lin: 8, comp: 1.08, larg: .5, abre: .55, raio: .22, pt: (i, m) => { const u = i / 5 * 2 - 1; return [u * .25, m.k * .86 - Math.abs(u) * .03, -.13 - (1 - u * u) * .05]; } },
  meia: { osso: 0, col: 7, lin: 7, comp: .82, larg: .62, abre: .5, raio: .2, pt: (i) => { const a = PI * (.42 + i / 6 * 1.16); return [Math.cos(a - PI / 2) * -.2, .03, -Math.abs(Math.sin(a)) * .17 - .02 + (i === 0 || i === 6 ? .08 : 0)]; } },
  fitas: { osso: 1, col: 4, lin: 10, comp: 1.35, larg: .42, abre: .2, raio: .16, fitas: 1, pt: (i, m) => [[-.17, -.09, .09, .17][i], m.k * .78, -.15] }
};

/* ───────── Palco ───────── */
BT.Palco = class {
  constructor(img) {
    this.img = img; this.el = new BT.Elenco(img.cena, 224); const deFora = new Set([].concat(...Object.values(BT.EXPEDICOES).filter(x => x.id !== 'tsunari').map(x => x.elenco))); BT.fazElenco(this.el, Object.keys(BT.TIPOS).filter(k => !deFora.has(k))); BT.fazProps(this.el); this.ef = new BT.Efeitos(img.cena); this.cam = new BT.Camera(img.cam);
    this.bon = new Map(); this.fan = []; this.depois = []; this.num = []; this.gente = []; this.pavios = []; this.figs = []; this.fx = { lin: 0, flash: 0, ver: 0, des: 0, ab: 0, tinta: 0, foco: 0 }; this.t = 0; this.nq = 0; this.som = () => {}; this.v3 = new T.Vector3(); this.chL = []; this.pano = null;
  }
  mais(t, f) { this.depois.push({ t, f }); }
  // Entra num lugar novo: troca cenário, solta bonecos antigos e posiciona a câmera.
  entra(P, cen, b) {
    this.corteFogo?.limpa();
    this.giroBrasas?.limpa();
    this.meteoro?.limpa();
    // As poças ficam no grupo persistente de efeitos, fora do cenário descartado.
    if (this.pocas) { this.pocas.m.visible = false; this.pocas.m.geometry.instanceCount = 0; }
    this.auraDaChama?.ocultar();
    // Os tecidos das figuras são filhos diretos da cena, fora do grupo do cenário.
    this.tira();
    if (this.cen) this.cen.fora(); this.P = this.cam.P = P; this.cen = cen; this.b = b; this.img.cena.add(cen.g); this.img.tema(cen.tema, cen, P.luzes); this.bon.clear(); this.fan = []; this.depois = []; this.num = []; this.gente = []; this.ef.limpa(); this.ac = null; this.fx = { lin: 0, flash: 0, ver: 0, des: 0, ab: 0, tinta: 0, foco: 0 };
    const ex = P.ex || BT.EXPEDICOES.tsunari, tom = this.tom = BT.TOM[ex.id]; this.ef.uAr.uVento.value.set(1.1, 0, .5); this.el.un.uBorda.value.setRGB(...LUZ_[0]); this.el.un.uFrente.value.setRGB(...LUZ_[1]); BT.fazElenco(this.el, ex.elenco); this.el.un.uDisso.value.setRGB(...tom.disso); this.ef.uAr.uTipo.value = tom.ar[P.tema]; this.ef.uAr.uLimpo.value = P.tema === 'nexus' ? 1 : 0; if (tom.entra) tom.entra(this, P);
    this.velas = P.altar ? P.altar.velas.map(q => ({ x: q[0], y: q[1], z: q[2], e: .2, a: .2, c: 0 })) : null; this.flutua = null; this.pavio = null; this.rito = 0;
    if (P.gente) for (const n of P.gente) this.gente.push({ n, b: new BT.Boneco(n.x * 7 | 0, n.id), e: { id: 1, est: 'anda', t: 0, yaw: n.yaw, vx: 0, vz: 0, acena: GESTO[n.id] && GESTO[n.id](this, n) } });
    // Na primeira carga, desenha um exemplar dos efeitos ocultos no alvo
    // intermediário. Assim o driver prepara o primeiro uso antes da luta.
    if (b && this.img.A && !this.efeitosProntos) {
      const { r, cam, A } = this.img, alvo = r.getRenderTarget(), ef = this.ef;
      const amostras = [ef.av[0].m, ef.feixes[0].m, ef.luas[0], ef.mur];
      const estados = amostras.map(m => [m.visible, m.frustumCulled]);
      try {
        for (const m of amostras) { m.visible = true; m.frustumCulled = false; }
        r.setRenderTarget(A);
        r.render(this.img.cena, cam);
        this.efeitosProntos = true;
      } finally {
        amostras.forEach((m, i) => { [m.visible, m.frustumCulled] = estados[i]; });
        r.setRenderTarget(alvo);
      }
    }
    if (P.ex?.id === 'x27' && P.andar === 2) this.ef.preparaCinza?.(this.img);
    // A água da cruz e as poças têm programas próprios, invisíveis na entrada.
    if (b && this.pocas && !this.pocasProntas) {
      this.img.r.compile(this.pocas.m, this.img.cam, this.img.cena);
      this.pocasProntas = true;
    }
    // O arco da saída permanece oculto até o último grupo cair.
    if (cen.saida?.m) this.img.r.compile(cen.saida.m, this.img.cam, this.img.cena);
    if (P.cruz) for (const m of [cen.acido, cen.jorrao]) if (m) this.img.r.compile(m, this.img.cam, this.img.cena);
    if (b?.run?.heroi === 'campeao') {
      for (const [chave, Efeito] of [['corteFogo', BT.CorteBrasa], ['meteoro', BT.SaltoMeteoro], ['giroBrasas', BT.GiroBrasas]]) {
        if (!Efeito || this[chave]) continue;
        const efeito = this[chave] = new Efeito(this);
        this.img.r.compile(efeito.mesh, this.img.cam, this.img.cena);
      }
    }
    if (b) this.joga(b);
  }
  // Passa o comando a quem joga.
  joga(b) { const h = b.her; this.b = b; this.tira(); this.heroi(b.run.heroi, b.run.povo, b.run.arma); const g = this.P.altura(h.x, h.z), c = this.cam, s = Math.sin(h.yaw) * 6.4, k = Math.cos(h.yaw) * 6.4; c.fixa = null; c.cin = null; c.poe(h.x, g, h.z, h.yaw); if (h.y > g + 4) c.cena(1.75, () => ({ p: [h.x - s, g + 1.3, h.z - k], a: [h.x + s * .1, Math.min(h.y, g + 13) + 1, h.z + k * .1], fov: 60 }), { ent: .001, sai: .6 }); }
  // Figuras paradas da abertura.
  figura(id, x, z, yaw, o) { const y = this.P.altura(x, z), f = { b: this.boneco(this.figs.length + 5, id, o && o.povo, o && o.arma), e: Object.assign({ id: 1, est: 'anda', t: 0, x, y, z, yaw, vx: 0, vz: 0, vel: 0, alto: 0, ferT: 0 }, o), pano: this.veste(id, o && o.povo) }; this.figs.push(f); return f; }
  // Arma do altar: flutua, gira devagar e chega crescendo. As adagas se cruzam.
  gira(q, dt) {
    q.t += dt; const u = suave(lim(q.t / .5, 0, 1)), a = this.t * .55 + (1 - u) * 5, forma = BT.TIPOS[q.heroi].arma, par = forma === 'adagas', meio = { montante: .62, alabarda: .95, adagas: .3 }[forma], esc = q.s * mist(.2, 1, u), M = q.M || (q.M = new T.Matrix4()), M2 = q.M2 || (q.M2 = new T.Matrix4()), g = this.gm || (this.gm = new T.Matrix4());
    for (const [m, s] of [[M, 1], [M2, -1]]) { m.makeTranslation(q.x, q.y + Math.sin(this.t * 1.3) * .05, q.z).multiply(g.makeRotationY(a)); if (par) m.multiply(g.makeRotationZ(s * .62)); else m.multiply(g.makeRotationZ(.16)); m.multiply(g.makeScale(esc, esc, esc)).multiply(g.makeTranslation(par ? s * .06 : 0, -meio, 0)); }
    BT.armaSolta(this.el, q.heroi, q.id, M, par ? M2 : M, 1.15); if (rnd() < .3) this.ef.p(5, q.x + entre(-.45, .45), q.y + entre(-.7, .9) * q.s, q.z + entre(-.45, .45), 0, .2, 0, .7, entre(.05, .12), BT.ACOS[q.id].cor, 0, 0);
  }
  boneco(n, id, povo, arma) { return new BT.Boneco(n, id, BT.HEROIS[id] ? BT.molde(this.el, id, povo, arma) : id, povo); }
  tira() { this.flutua = null; for (const f of this.figs) if (f.pano) f.pano.fora(); this.figs = []; }
  // Retratos do placar: cada boneco posa sozinho e sai recortado.
  *retratos(L) {
    const img = this.img, el = this.el, out = {}, cam = img.cam, w0 = img.w, h0 = img.h, q0 = img.q, u = img.u, some = [this.cen.g, this.ef.g], g0 = [u.uDen.value, u.uDenL.value, u.uVin.value, u.uBrilho.value], fr = el.un.uFrente.value.clone(), bd = el.un.uBorda.value.clone(); for (const g of some) g.visible = false; const fog = img.cena.fog.density, at = img.auto; img.auto = false; img.q = 1; img.esc = 1; const dpr = G.devicePixelRatio || 1; img.tam(384 / Math.min(dpr, 1.25), 384 / Math.min(dpr, 1.25));
    u.uDen.value = u.uDenL.value = u.uVin.value = 0; u.uBrilho.value = .3; img.cena.fog.density = 0; for (const l of img.lamp) l.intensity = 0; img.sol.position.set(-30, 40, 34); img.sol.target.position.set(0, 0, 0); img.sol.target.updateMatrixWorld(); img.sol.intensity = 3.4; el.un.uBorda.value.setRGB(...LUZ_[0]); el.un.uFrente.value.setRGB(...LUZ_[1]).multiplyScalar(1.5);
    for (const w of L) {
      const id = w.tipo || w, nome = w.k || id; if (w.ferro) { const M = new T.Matrix4().makeRotationZ(-.72), M2 = new T.Matrix4().makeRotationZ(.72), c = { montante: [.42, .5, 2.5], alabarda: [.72, .82, 2.1], adagas: [0, .2, 1.9] }[BT.TIPOS[id].arma]; el.inicio(); BT.armaSolta(el, id, w.ferro, M, M2, 1); el.fim(); cam.fov = 27; cam.position.set(c[0], c[1], c[2] * 1.25); cam.updateProjectionMatrix(); cam.lookAt(c[0], c[1], 0); out[nome] = img.foto(); yield out; continue; }
      const B = this.boneco(3, id, w.povo), e = { id: 1, est: 'anda', t: 0, yaw: 0, vx: 0, vz: 0, vel: 0, alto: 0, ferT: 0 }, her = !!BT.HEROIS[id]; for (let i = 0; i < 24; i++) B.atualiza(1 / 20, e, i / 20, her); el.inicio(); const o = el.poe(B.corpo, 0, 0, 1, B.sem, .5, .5, .5); B.escreve(el.dados, o, 0, 0, 0, 0, 1, e, 1); if (B.T.m.retSem != null) el.dados.fill(0, o + B.T.m.retSem * 12, o + B.T.m.retSem * 12 + 12); BT.adorna(el, B, e, 1, 1); if (B.T.par) { const o2 = el.poe(B.T.par, 0, 0, 1, B.sem, .5, .5, .5); if (o2 >= 0) B.segunda(el.dados, o2); } el.fim();
      // Bicho de quatro patas: três quartos, com a cabeça inteira no quadro.
      if (B.quad) { const q = B.ponto(el.dados, 2, 0, .12, .3), D = B.T.m.ret || 4.6; cam.fov = 27; cam.position.set(q[0] + Math.sin(.66) * D, q[1] + .06 * D, q[2] + Math.cos(.66) * D); cam.updateProjectionMatrix(); cam.lookAt(q[0], q[1], q[2]); out[nome] = img.foto(); yield out; continue; }
      const h = B.ponto(el.dados, 2, 0, .1, 0), k = (B.T.m.cab || 1) * Math.max(.85, h[1] / 1.62), d = (w.povo ? 2.7 : 1.9) * k; cam.fov = 27; const so = B.T.m.sobe || 0; cam.position.set(h[0] + .55 * k, h[1] + .06 * k + so, h[2] + d); cam.updateProjectionMatrix(); cam.lookAt(h[0], h[1] - .1 * k + so, h[2]); out[nome] = img.foto(); yield out;
    }
    for (const g of some) g.visible = true; [u.uDen.value, u.uDenL.value, u.uVin.value, u.uBrilho.value] = g0; el.un.uFrente.value.copy(fr); el.un.uBorda.value.copy(bd); img.cena.fog.density = fog; img.auto = at; img.q = q0; img.W = 0; img.tam(w0, h0); return out;
  }
  heroi(id, povo, arma) { this.H = BT.HEROIS[id]; this.W = arma ? BT.ACOS[arma] : null; this.povo = povo || 'humano'; this.her = this.boneco(3, id, povo, arma); if (this.pano) this.pano.fora(); this.pano = this.veste(id, povo); }
  veste(id, povo) { const tr = povo && BT.TRACOS[povo] || {}, q = tr.semPano ? null : tr.pano || BT.TIPOS[id].pano, k = q && PANO[q.tipo]; if (!k) return null; const p = new BT.Pano(this.img.cena, Object.assign({ cor: q.cor, cor2: q.cor2, luz: k.fitas ? q.cor2 : null }, k)); p.k = k; return p; }
  // Prende o pano ao osso e deixa a física agir.
  balanca(p, bo, dt, chao) { const m = bo.m, D = this.el.dados, k = p.k, L = []; for (let i = 0; i < k.col; i++) { const a = k.pt(i, m); L.push(bo.ponto(D, k.osso, a[0], a[1], a[2])); } const c = bo.ponto(D, 0, 0, .1, .02); p.passo(dt, L, [c[0], c[1] + .5, c[2]], k.raio, chao, this.t); }

  /* ───────── Um quadro ───────── */
  quadro(dtr, dt) {
    const { b, P, ef, el, img, cen } = this; this.t += dt; this.nq++; const dtE = Math.max(dt, dtr * .22);
    for (let i = this.depois.length - 1; i >= 0; i--) { const q = this.depois[i]; q.t -= dtE; if (q.t <= 0) { this.depois.splice(i, 1); q.f(); } }
    const h = b ? b.her : { x: 0, y: 0, z: 0, alto: 0, vel: 0, vx: 0, vz: 0, yaw: 0 };
    this.cam.quadro(dtr, h, P, b); const cp = img.cam.position;
    // Planos de cinema: guarda de onde se olha e para quem, para abrir a frente e acender o holofote.
    { const k = this.cam.cin, m = k && (k.foco || k.perto) && k.em, F = this.fx, U = el.un.uHol.value; this.cortina = m ? { em: m, x: cp.x, z: cp.z, ex: m.x - cp.x, ez: m.z - cp.z, l: Math.hypot(m.x - cp.x, m.z - cp.z) || 1, r: k.perto ? 2.9 : 3 } : null; F.hol = segue(F.hol || 0, m ? m.of && m.of.holo || 1 : 0, 9, dtr); if (m) { const A = m.of ? m.of.alt : 1.75; img.cam.updateMatrixWorld(); this.v3.set(m.x, m.y + (m.alto || 0) + A * .52, m.z).applyMatrix4(img.cam.matrixWorldInverse); U.x = this.v3.x; U.y = this.v3.y; U.z = this.v3.z; el.un.uHolR.value = A * .85; } U.w = F.hol; }
    const cq = this.cam.cin; if (cq && cq.em) BT.FOCO.value.set(cq.em.x, cq.em.y + (cq.em.of ? cq.em.of.alt * .6 : 1.1), cq.em.z, cq.larg || 1.4); else if (b) BT.FOCO.value.set(h.x, h.y + h.alto + 1.1, h.z, cq && cq.perto || this.cam.fixa ? 0 : 1); else BT.FOCO.value.w = 0;
    { const v = el.un.uVao.value; v.set(h.x, h.y + (h.alto || 0) + 1, h.z, b && !cq && !this.cam.fixa ? Math.min(1, v.w + dtr * 3) : 0); }
    cen.atualiza(dtE, b); el.un.uTempo.value = this.t; el.inicio();
    this.auraDaChama?.ocultar();
    if (b) { if (!this.esconde) { this.golpes(b, h); this.desenhaHeroi(b, h, dt, dtr); } else if (this.pano) this.pano.m.visible = false; this.tropa(b, h, dt, cp); this.soltos(b, h, dtE); const ps = h.passo / 1.32 | 0; if (ps !== this.ps) { this.ps = ps; if (h.vel > 2 && !h.ar && !h.ac) this.som({ t: 'passo', m: P.tema === 'salao', tema: P.tema }); } }
    this.pavios.length = 0; for (const g of this.gente) { g.e.t += dt; g.b.atualiza(dt, g.e, this.t); const o = el.poe(g.n.id, 0, 0, 1, g.b.sem, .5, .5, .5); if (o >= 0) { g.b.escreve(el.dados, o, g.n.x, g.n.y, g.n.z, g.e.yaw, 1, g.e, this.t); const w = PAVIO[g.n.id]; if (w) { const q = g.b.ponto(el.dados, w[0], w[1], w[2], 0); this.pavios.push([q[0], q[1], q[2], w[3] * (1 + (this.rito || 0) * w[4])]); } } }
    for (const f of this.figs) { f.b.atualiza(dt, f.e, this.t, true); const o = el.poe(f.b.corpo, 0, f.e.some || 0, f.e.brilho || 1, f.b.sem, .5, .5, .5); if (o >= 0) { f.b.escreve(el.dados, o, f.e.x, f.e.y + (f.e.alto || 0), f.e.z, f.e.yaw, 1, f.e, this.t); BT.adorna(el, f.b, f.e, this.t, dt, f.e.some || 0); if (f.pano) { f.pano.m.visible = !(f.e.some > .3); this.balanca(f.pano, f.b, dt, f.e.y); } } }
    if (this.flutua) this.gira(this.flutua, dtr);
    el.fim();
    // Fogo de verdade: braseiros, velas acesas, fogueira e chão em brasa.
    const L = this.chL, cor3 = this.tom.fogo[P.tema]; L.length = 0; for (const c of cen.chamas) { if (c.k === 'aoi' && !(c.aoi && c.aoi.estado === 'livre')) continue; L.push({ x: c.x, y: c.y, z: c.z, e: c.e * (c.k === 'fogueira' ? 1.6 : c.k === 'aoi' ? .62 : .8), azul: c.k === 'aoi' ? cor3[2] : c.k !== 'fogo' ? 0 : cor3[c.sala != null && P.salas[c.sala].estado === 'livre' ? 1 : 0] }); }
    // Só a chama fixa da campanha perde brilho entre a câmera e o herói.
    // O brilho i já pertence ao desenho do fogo. Luzes e golpes independem dele.
    if (b && !b.nexus && BT.Campanha?.exp[P.ex?.id] && BT.FOCO.value.w===1 && !cq) {
      const alvo=BT.FOCO.value, dx=alvo.x-cp.x, dz=alvo.z-cp.z, d2=dx*dx+dz*dz;
      for(const q of L){
        const t=((q.x-cp.x)*dx+(q.z-cp.z)*dz)/(d2||1);
        if(t<=0||t>=1)continue;
        const y=cp.y+t*(alvo.y-cp.y);
        const lateral=Math.hypot(q.x-cp.x-t*dx,q.z-cp.z-t*dz);
        const dist=Math.hypot(lateral,Math.max(q.y-.18*q.e-y,y-q.y-1.82*q.e,0));
        const raio=.34+.592*t+.265*q.e;
        if(dist<raio+.26)q.i=.035+.965*suave(lim((dist-.58*raio)/(.42*raio+.26),0,1));
      }
    }
    if (b) for (const z of b.zonas) if (z.k === 'fogo' && !this.corteFogo?.zonas.has(z)) { const v = lim(z.t * 2, 0, 1); for (let i = 0; i < 3; i++) { const a = i * 2.1 + z.x, r = i ? z.r * .5 : 0; L.push({ x: z.x + Math.sin(a) * r, y: z.y, z: z.z + Math.cos(a) * r, e: (.62 + .2 * Math.sin(z.x * 9 + i)) * v, i: v }); } }
    if (b) { for (const q of b.fogos) L.push({ x: q.x, y: q.y - .3, z: q.z, e: .52, i: .45, azul: 2 }); }
    if (this.velas && P.altar) { for (const v of this.velas) { v.e = segue(v.e, v.a, v.k || 7, dtr); if (v.e > .02) L.push({ x: v.x, y: v.y, z: v.z, e: v.e * (1 + Math.sin(this.t * 11 + v.x * 9) * .05), azul: v.c, i: v.c ? .62 : 1, pura: v.c ? 1 : 0 }); } } for (const q of this.pavios) L.push({ x: q[0], y: q[1], z: q[2], e: q[3], azul: 0 });
    ef.chamas(L, h.x, h.z);
    const s = b && !b.nexus ? P.salas[b.salaAtual] : P.salas[0]; if (b && !b.nexus) { ef.avisos(b.avisos, P, dtE); for (const p of b.proj) if (p.d && !p.cor) p.cor = p.d.gelo ? '8fe2ff' : this.H.cor; ef.projeteis(b.proj); const o = P.salas.find(q => q.onda > .2 && q.onda < q.R * 1.9 && q.estado === 'livre'); ef.muralha(o, o ? o.y : 0); const w = s || P.salas[0]; ef.uOnda.value.set(w.cx, w.cz, w.onda > .1 ? w.onda : -9); }
    ef.uAr.uLimpo.value = segue(ef.uAr.uLimpo.value, P.tema === 'nexus' ? 1 : s ? lim(s.onda / s.R, 0, 1) : 0, 1.4, dtE); ef.atualiza(dtE, cp);
    this.corteFogo?.quadro(b,h);
    this.giroBrasas?.quadro(b,h);
    this.meteoro?.quadro(b,h);
    const fx = this.fx, u = img.u, q = k => Math.exp(-k * dtr); fx.lin *= q(5); fx.flash *= q(9); fx.ver *= q(3.2); fx.ab *= q(6); fx.tinta = Math.max(0, fx.tinta - dtr); if (b && b.lentaT > 0) fx.des = segue(fx.des, this.cortina ? .1 : .55, 9, dtr); else fx.des *= q(5);
    const vida = b && !b.nexus ? h.hp / h.max : 1, bat = vida < .3 && !h.morto ? (.34 - vida) * (1.6 + Math.sin(this.t * 6) * .5) : 0; if (h.morto) fx.des = segue(fx.des, 1, 2, dtr);
    u.uLin.value = lim(fx.lin, 0, 1); u.uFlash.value = lim(fx.flash * .7, 0, .5); u.uVer.value = lim(Math.max(fx.ver, bat) + (h.morto ? .4 : 0), 0, .9); u.uDes.value = lim(fx.des, 0, 1); u.uAb.value = fx.ab * .02; u.uTinta.value = fx.tinta > 0 ? 1 : 0; u.uCorF.value.set('#' + (this.H ? this.H.cor : 'd8402a')); const fc = this.cam.cin && this.cam.cin.foco ? this.cam.cin : null, fl = fc ? null : this.cam.fixa && this.cam.fixa.luz ? this.cam.fixa : null; fx.foco = segue(fx.foco, fc ? 1 : 0, 9, dtr); fx.rosto = segue(fx.rosto || 0, fl ? fl.luz || .9 : 0, 7, dtr); { const q = 1 + fx.rosto * 1.5; this.fr = this.fr || el.un.uFrente.value.clone(); this.bo = this.bo || el.un.uBorda.value.clone(); el.un.uFrente.value.copy(this.fr).multiplyScalar(q); el.un.uBorda.value.copy(this.bo).multiplyScalar(q); if (fc && fc.em) { const m = fc.em, o = cp; img.clareia((m.x + o.x) / 2, Math.max(m.y + 1.6, o.y + .8), (m.z + o.z) / 2, 0xdfe6ff, 90, 14); } } u.uFoco.value = fx.foco; if (this.cam.cin && this.cam.cin.foco) u.uFocoD.value = this.v3.set(...this.cam.l).distanceTo(cp);
    img.segue(this.cam.fixa ? { x: this.cam.l[0], y: P.altura(this.cam.l[0], this.cam.l[2]), z: this.cam.l[2] } : h.ar ? { x: h.x, y: P.altura(h.x, h.z), z: h.z } : h, P, dtr, s || P.salas[0]); img.desenha(dtr);
    for (const n of this.num) n.t += dtr; this.num = this.num.filter(n => n.t < .75);
  }
  // Quem estiver entre a câmera e o assunto do plano não aparece.
  tapa(e) { const q = this.cortina; if (!q || e === q.em) return false; const px = e.x - q.x, pz = e.z - q.z, d2 = px * px + pz * pz; if (d2 < q.r * q.r || (e.some > .02 || e.est === 'nasce') && d2 < 49 && !e.of) return true; const u = (px * q.ex + pz * q.ez) / (q.l * q.l); return u > 0 && u < .96 && Math.abs(px * q.ez - pz * q.ex) / q.l < (u < .62 ? 1.2 + .8 * q.l * u : .5 + .3 * q.l * u); }
  // Rastros de fantasma: copia os ossos deste quadro e deixa sumir.
  fantasma(cor, d, dx, dy, dz) { const o = this.her.off; if (o < 0 || this.fan.length > 7) return; const c = BT.rgb(cor), v = this.el.dados.slice(o, o + 192); if (dx || dy || dz) for (let i = 0; i < 16; i++) { v[i * 12 + 3] += dx; v[i * 12 + 7] += dy || 0; v[i * 12 + 11] += dz; } this.fan.push({ v, c, t: 0, d: d || .34 }); }
  desenhaHeroi(b, h, dt, dtr) {
    const el = this.el, B = this.her, a = h.ac, d = a && a.d, H = this.H; B.atualiza(dt, h, this.t, true);
    let some = 0; if (d && d.some === 1 && a.t > .04 && a.t < .26) some = 1; else if (d && d.some === 2 && a.t > .74 && a.t < 2.12) some = 1; else if (d && d.some === 3 && a.t > .06 && a.t < 1.62) some = 1; const fora = this.cortina && this.cortina.em !== h, tapa = fora && this.tapa(h); const pisca = h.inv > 0 && !a && !h.morto && !b.nexus && h.ferT <= 0 && b.t % .16 < .05 ? .25 : 0;
    // A altura da batalha acompanha o relevo com atraso. Assentar apenas o
    // desenho na campanha, mantendo a trajetória, a mira e o relógio originais.
    // Mesmo no passo invisível, a silhueta do rastro vem destes ossos.
    const piso = !b.nexus && !b.cruz && !h.morto && !tapa && BT.Campanha?.exp[b.P.ex?.id] ? b.P : null;
    const noAr = h.ar || (a && a.cruza && a.t < a.cruza);
    B.desnivel = !piso ? 0 : noAr ? (B.desnivel || 0) * Math.exp(-14 * dt) : piso.altura(h.x, h.z) - h.y;
    const base = h.y + B.desnivel;
    const apoio = !noAr && h.alto <= .01 && !B.ang ? piso : null;
    // Abaixo de 15 cm a pose de aterrissagem já estende as pernas.
    // Na descida do Meteoro, só impedir que o calcanhar entre na rampa.
    const chegada = !noAr && !B.ang && h.alto > .01 && h.alto <= .15 &&
      a?.k === 'tec' && d.id === 'salto' && a.t > (d.salto[0] + d.salto[1]) * .5 ? piso : null;
    const o = el.poe(B.corpo, h.flash || 0, some ? .98 : pisca, 1 + Math.min(1.4, b.run.chama / 100 * .5) + (h.sede > 0 ? .6 : 0), B.sem, .5, .5, .5); if (o < 0) return; B.escreve(el.dados, o, h.x, base + h.alto, h.z, h.yaw, tapa ? .001 : 1, h, this.t, apoio, this.cen.salas, chegada); BT.adorna(el, B, h, this.t, dt, some ? .98 : pisca);
    if (this.pano) { this.pano.m.visible = !some && !tapa; this.balanca(this.pano, B, dt || dtr * .05, base); }
    if (d?.id === 'giro' && BT.GiroBrasas) this.giroBrasas ||= new BT.GiroBrasas(this);
    if (d?.id === 'salto' && a.k === 'tec' && BT.SaltoMeteoro) this.meteoro ||= new BT.SaltoMeteoro(this);
    if (BT.acentos) BT.acentos(this, b, h, a, dt);
    // Quem corre muito, esquiva ou usa técnica deixa o próprio vulto.
    this.fT = (this.fT || 0) - dt; if (this.fT <= 0 && a && (a.k === 'esq' && a.t < .3 || d.inv && d.passo && a.t < d.passo[1] || some && d.some !== 3)) { this.fT = .045; this.fantasma(a.k === 'esq' ? H.cor2 : H.cor, .3); }
    for (const f of this.fan) { f.t += dt; const k = 1 - f.t / f.d; if (k <= 0 || fora) continue; const q = el.poe(B.corpo, 0, 1 - k * .75, 10, .37, f.c[0] * k * k, f.c[1] * k * k, f.c[2] * k * k); if (q >= 0) el.dados.set(f.v, q); } this.fan = this.fan.filter(f => f.t < f.d);
    // Lâmina em brasa nas ações fortes, passos levantando poeira.
    if (a && a.k !== 'esq' && a.k !== 'n' && d?.id !== 'giro' && d?.id !== 'salto' && rnd() < .7) { const p = B.ponto(el.dados, 13, 0, entre(.5, 1.5), 0); this.ef.p(3, p[0], p[1], p[2], entre(-.5, .5), entre(.2, 1.2), entre(-.5, .5), entre(.2, .45), entre(.08, .2), this.W ? this.W.cor : H.cor, -1, 1); }
    // Arma cinco estrelas solta brilho sozinha.
    if (this.W && this.W.raro === 5 && !some && !tapa && rnd() < .16) { const p = B.ponto(el.dados, rnd() < .5 && B.G.par ? 14 : 13, 0, B.G.par ? entre(.1, .75) : entre(.3, 1.6), 0); this.ef.p(5, p[0], p[1], p[2], 0, .25, 0, .45, entre(.06, .13), this.W.cor, 0, 0); }
    if (h.vel > 5 && !h.ar && (this.pT = (this.pT || 0) - dt) <= 0) { this.pT = .17; this.ef.p(2, h.x + entre(-.2, .2), base + .12, h.z + entre(-.2, .2), -h.vx * .08, .4, -h.vz * .08, .55, .24, '6a6488', -.2, 2); }
    if (h.sede > 0 && rnd() < .5) { const n = rnd() * TAU; this.ef.p(3, h.x + Math.sin(n) * .6, h.y + rnd() * 1.6, h.z + Math.cos(n) * .6, 0, 1.4, 0, .5, .12, 'c8f0a0', 0, 0); }
    if (b.run.chama >= 100 && !some && !tapa && !h.morto && BT.AuraDaChama) {
      (this.auraDaChama ||= new BT.AuraDaChama(this)).atualizar(b,B);
    }
  }
  // Acompanha a linha do tempo do golpe e solta cada corte na hora certa.
  golpes(b, h) {
    const a = h.ac; if (!a || a.k === 'esq') { this.ac = null; return; } if (a !== this.ac) { this.ac = a; this.sf = new Map(); this.ct = 0; }
    const d = a.d, H = this.H, S = d.seg || [], n = a.k === 'n', it = n ? .85 : a.k === 'f' || a.k === 'ar' ? 1.1 : a.k === 'esp' ? .8 : 1.15, K = a.k === 'povo' ? BT.POVOS[this.povo] : this.W || H, cor = n ? K.cor2 : K.cor, q = { x: h.x, y: h.y, z: h.z, alto: h.alto, yaw: h.yaw };
    S.forEach((s, i) => {
      const v = s.k === 'g' ? Math.max(1, Math.round(s.v)) : 1, passo = (s.b - s.a) / v; let f = this.sf.get(i) || 0;
      while (f < v && a.t >= s.a + f * passo - .012) {
        f++; let r = 3.6, m = 9; for (const k of d.hit || []) { const w = Math.abs(k.t - (s.a + s.b) / 2); if (k.r && w < m) { m = w; r = k.r; } } if (a.k === 'ar') r = 3.4; r = Math.min(r, 6.4) * (n ? 1 : 1.04);
        const borda = d.id === 'corte' && s.k === 'c' && BT.CorteBrasa ? (this.corteFogo ||= new BT.CorteBrasa(this)) : null;
        const giro = d.id === 'giro' && s.k === 'g' && BT.GiroBrasas ? (this.giroBrasas ||= new BT.GiroBrasas(this)) : null;
        const meteoro = d.id === 'salto' && a.k === 'tec' && BT.SaltoMeteoro;
        if (!meteoro) this.ef.golpe(q, s.k === 'g' ? Object.assign({}, s, { v: 1 }) : s, r, cor, it, 1, this.her.C[1]);
        giro?.registrarArco(b,a);
        borda?.contornar(b, a, false);
        if (!n && !meteoro && s.k === 'c') {
          this.ef.golpe(q, Object.assign({}, s, { de: s.de - 14, ate: s.ate + 10 }), r * .8, K.cor2, it * .5, 1, this.her.C[1]);
          borda?.contornar(b, a, true);
        }
        this.som({ t: 'corte', k: a.k, r, peso: s.pe || 0, g: s.k === 'g', arma: H.arma });
      } this.sf.set(i, f);
    });
    if (d.cortes) this.milCortes(b, h, a); if (d.portas) this.portas(b, h, a); if (d.id === 'lamina') this.lamina(b, h, a); if (a.k === 'povo') this.povoFx(b, h, a);
  }
  tropa(b, h, dt, cp) {
    const el = this.el, vistos = this.vistos = (this.vistos || 0) + 1, t = this.t, bravo = b.frenesi > b.t;
    const um_ = (e, tipo, ali) => {
      const dx = e.x - h.x, dz = e.z - h.z; if (dx * dx + dz * dz > 3600) return;
      if (e.sumido === 1 || this.tapa(e)) return; let q = this.bon.get(e.id + (ali ? 'a' : '')); if (!q) { q = { b: new BT.Boneco(e.id, tipo), ac: 0 }; this.bon.set(e.id + (ali ? 'a' : ''), q); } q.v = vistos; q.ac += dt; const longe = (e.x - cp.x) ** 2 + (e.z - cp.z) ** 2 > 700; if (!longe || q.b.quad || (e.id + this.nq) & 1) { q.b.atualiza(q.ac, e, t); q.ac = 0; }
      let some = e.some || 0; if (e.est === 'nasce') some = Math.max(some, 1 - e.t / .5); if (e.copia) some = Math.max(some, .16); const g = e.lento > 0 ? 1 : 0, fr = bravo && !ali && !e.of, cr = g ? .36 : fr ? .8 : .5, cg = g ? .62 : fr ? .44 : .5, cb = g ? .95 : fr ? .34 : .5, bri = e.est === 'carrega' ? 1.8 : fr ? 1.25 : 1, o = el.poe(tipo, e.flash || 0, some, bri, q.b.sem, cr, cg, cb); if (o >= 0) q.b.escreve(el.dados, o, e.x, e.y + (e.alto || 0), e.z, e.yaw, e.esc || 1, e, t); if (q.b.T.par && o >= 0) { const o2 = el.poe(q.b.T.par, e.flash || 0, some, bri, q.b.sem, cr, cg, cb); if (o2 >= 0) q.b.segunda(el.dados, o2); } q.o = o; return q;
    };
    for (const e of b.ini) { const q = um_(e, e.tipo); if (!q) continue; if (e.of && !e.copia) { this.aura(e, dt); if (this.tom.oficial) this.tom.oficial(this, b, e, q, dt); } if (e.lento > 0 && rnd() < .06) this.ef.p(5, e.x + entre(-.4, .4), e.y + entre(.3, 1.7), e.z + entre(-.4, .4), 0, .3, 0, .5, .12, 'bdf0ff'); if (e.mens && rnd() < .4) this.ef.p(3, e.x, e.y + .4, e.z, 0, 1, 0, .5, .2, 'ffd76a'); if (e.est === 'tonto' && e.tt > .9 && rnd() < .12) { const a = t * 5; this.ef.p(5, e.x + Math.sin(a) * .4, e.y + (e.of?.alturaTontura ?? 2), e.z + Math.cos(a) * .4, 0, 0, 0, .35, .12, 'ffe9a0'); } }
    for (const e of b.ali) um_(e, e.nome ? b.pp.amigo : b.pp.aliado, 1);
    if (this.nq % 90 === 0) for (const [k, q] of this.bon) if (vistos - q.v > 60) this.bon.delete(k);
  }
  aura(e, dt) { if (e.alto < -.6) return; const c = e.of.cor; e.au = (e.au || 0) - dt; if (e.au <= 0) { e.au = e.of.chefe ? .05 : .09; const a = rnd() * TAU, r = e.of.raio * 1.1; this.ef.p(rnd() < .5 ? 2 : 3, e.x + Math.sin(a) * r, e.y + (e.alto || 0) + rnd() * .5, e.z + Math.cos(a) * r, 0, entre(.8, 2), 0, .9, e.of.chefe ? .4 : .26, rnd() < .5 ? this.tom.aura : c, 0, .6); } }
  // Peças soltas: projéteis, alabardas que caem, espinhos, comida e brasas.
  soltos(b, h, dt) {
    const el = this.el, ef = this.ef, t = this.t, R = BT.rigido;
    for (const p of b.proj) { const v = p.d && p.d.vis; if (v === 'lua') { if (rnd() < .8) ef.p(3, p.x + Math.cos(p.yaw) * entre(-1, 1) * p.l, p.y, p.z - Math.sin(p.yaw) * entre(-1, 1) * p.l, 0, .6, 0, .35, .2, p.cor); continue; } R(el, p.ini ? p.vis || 'flecha' : 'faca', p.x, p.y, p.z, 0, p.yaw, p.ini && p.vis !== 'faca' ? 0 : t * 14, p.ini ? 1.25 : 1.1); if (!p.ini && rnd() < .5) ef.p(3, p.x, p.y, p.z, 0, 0, 0, .22, .16, this.H.cor); }
    for (const i of b.itens) { const y = i.y + Math.sin(t * 3 + i.x) * .06; R(el, i.k, i.x, y, i.z, .3, t * 2.4 + i.x, .2, i.k === 'dango' ? 1.25 : 1.15); if (rnd() < .08) ef.p(5, i.x + entre(-.2, .2), y + entre(-.1, .3), i.z + entre(-.2, .2), 0, .5, 0, .4, .12, i.k === 'dango' ? 'c8ffb0' : 'ffb14a'); }
    if (!(this.cam.cin && this.cam.cin.perto)) for (const z of b.zonas) if (z.k === 'orbita') { const v = suave(lim(z.t * 2, 0, 1)); for (let i = 0; i < 5; i++) { const a = z.ang + i * TAU / 5, r = 3.1 * v + .4, x = h.x + Math.sin(a) * r, zz = h.z + Math.cos(a) * r; R(el, 'haste', x, h.y + h.alto + 1.15 + Math.sin(a * 2) * .15, zz, 1.45, a + PI / 2, 0, .95, 1 - v, 1.2); if (rnd() < .5) ef.p(3, x, h.y + 1.1, zz, 0, 0, 0, .3, .22, '6fd0ff'); } }
    this.povoSolto(b, h, dt); if (this.tom.solto) this.tom.solto(this, b, h, dt);
    for (const o of ef.obj) if (o.t >= 0 && o.f) { const r = o.f(o.t / o.d, o); if (r) R(el, o.tipo, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11]); }
  }

  /* ───────── Receitas ───────── */
  faiscas(x, y, z, kx, kz, n, cor, f) { this.ef.jato(0, n, x, y, z, { dir: [kx, .35, kz], abre: .55, v0: 5 * f, v1: 15 * f, t0: .12, t1: .34, s0: .022, s1: .05, cor, g: 16, arr: 3, i: 1.5 }); }
  petalas(x, y, z, n, cores, f, chao) { if (this.tom.cai) { this.tom.cai(this, x, y, z, n, cores, f, chao); return; } this.ef.jato(1, n, x, y, z, { raio: .35, v0: 1.5 * f, v1: 6 * f, sobe: .5, t0: .9, t1: 2.1, s0: .045, s1: .095, cor: cores, g: 2.2, arr: 2.2, chao }); }
  poeira(x, y, z, r, n, cor) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = r * entre(.3, .9), v = entre(1, 3.4); this.ef.p(2, x + Math.sin(a) * q, y + .2, z + Math.cos(a) * q, Math.sin(a) * v, entre(.3, 1.3), Math.cos(a) * v, entre(.5, 1.1), entre(.35, .8), cor || '5a5478', -.4, 2.4); } }
  espinhos(x, y, z, r, n) { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .5) / n) * .95, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q, Y = this.P.altura(X, Z), e = entre(.8, 1.35) * (1.15 - q / r * .5), g = rnd() * TAU; this.ef.solta('espinho', { d: 1.25, espera: q / r * .13, f: u => { const s = suave(lim(u * 12, 0, 1)), k = suave(lim((u - .62) / .38, 0, 1)); return [X, Y - (1 - s) * 1.2, Z, 0, g, 0, [e, e * (s + .12 * Math.sin(u * 30) * (1 - s)), e], k, 1 + (1 - lim(u * 5, 0, 1)) * 2.5]; } }); } }
  pilar(x, y, z, r, cor, d, alt) { this.ef.feixe(x, y, z, r * 2.6, alt || 11, d || .6, cor); }
  // Lâmina do Filho Ardente: a espada cresce até o céu e desce numa linha de fogo.
  lamina(b, h, a) {
    const ef = this.ef, H = this.H, s = Math.sin(h.yaw), c = Math.cos(h.yaw), f = k => { if (this.ct & 1 << k) return false; this.ct |= 1 << k; return true; };
    if (a.t > .76 && a.t < 1.3) { const p = this.her.off >= 0 ? this.her.ponto(this.el.dados, 13, 0, 1, 0) : [h.x, h.y + 2, h.z]; for (let i = 0; i < 3; i++) { const n = rnd() * TAU, r = entre(2, 5); ef.p(0, p[0] + Math.sin(n) * r, h.y + entre(0, 4), p[2] + Math.cos(n) * r, -Math.sin(n) * r * 3, entre(2, 5), -Math.cos(n) * r * 3, .3, .05, H.cor, 0, 0, null, 1.6); } }
    if (a.t > .78 && f(0)) { this.som({ t: 'ergueuLamina' }); ef.feixe(h.x, h.y, h.z, 3.4, 30, .62, H.cor); this.img.clareia(h.x + s, h.y + 3, h.z + c, H.luz, 420, 2.4); this.cam.kick = 12; this.fx.lin = .8; this.cam.treme(.6); ef.onda(0, h.x, h.y, h.z, 7, .6, H.cor, 1.2); }
    if (a.t > 1.27 && f(1)) { const C = [h.x, h.y + 1.3, h.z]; for (let i = 0; i < 3; i++) ef.corte(C, [s, 0, c], [0, 1, 0], (150 - i * 9) * RAD, -14 * RAD, 7 - i * 2, 25 - i * 3, .34 + i * .08, i === 1 ? 'fff0c8' : H.cor, 2.6 - i * .5); this.fx.tinta = .11; }
    if (a.t > 1.36 && f(2)) { this.cam.treme(1.6); this.fx.flash = .5; this.fx.ab = 1.4; for (let i = 0; i < 12; i++) { const d = 1.6 + i * 1.95; this.mais(i * .016, () => { const X = h.x + s * d, Z = h.z + c * d, Y = this.P.altura(X, Z); ef.feixe(X, Y, Z, entre(3, 5), entre(7, 12), .75, i % 2 ? H.cor : 'ffc060'); ef.onda(3, X, Y, Z, 3.6, 2.6, 'ff6a20', 1.5); ef.onda(0, X, Y, Z, 4.2, .5, H.cor, 1); this.poeira(X, Y, Z, 2, 4, '3a2830'); ef.jato(0, 9, X, Y + .3, Z, { dir: [0, 1, 0], abre: .5, v0: 6, v1: 17, t0: .3, t1: .8, s0: .03, s1: .06, cor: [H.cor, 'ffd08a'], g: 18, arr: 1, i: 1.6 }); }); } this.img.clareia(h.x + s * 8, h.y + 2.4, h.z + c * 8, H.luz, 900, 2.2); }
  }
  // Mil Cortes: quem some só é visto pelos riscos que deixa.
  milCortes(b, h, a) {
    const ef = this.ef, H = this.H; if (a.t < .82 || a.t > 2.02) return; this.mt = (this.mt || 0) - (b.t - (this.mb || b.t)); this.mb = b.t; if (this.mt > 0) return; this.mt = .034; const v = b.ini.filter(e => e.vivo && Math.hypot(e.x - h.x, e.z - h.z) < 11.5), e = v.length ? um(v) : null, x = e ? e.x : h.x + entre(-8, 8), z = e ? e.z : h.z + entre(-8, 8), y = (e ? e.y : h.y) + entre(.6, 1.7), n = rnd() * TAU, L = entre(6, 11), i = entre(-.5, .5), f = [Math.sin(n) * Math.cos(i), Math.sin(i), Math.cos(n) * Math.cos(i)], C = [x - f[0] * L / 2, y - f[1] * L / 2, z - f[2] * L / 2];
    ef.corte(C, f, [-f[1] * Math.sin(n), Math.cos(i), -f[1] * Math.cos(n)], 0, 0, .4, L, .26, rnd() < .4 ? 'ffffff' : H.cor, 1.8, 1); ef.corte(C, f, [Math.cos(n), 0, -Math.sin(n)], 0, 0, .3, L, .26, H.cor2, 1.4, 1); if (rnd() < .35) { this.fantasma(H.cor, .26, x - h.x + entre(-1, 1), 0, z - h.z + entre(-1, 1)); this.som({ t: 'corte', k: 'n', r: 3, arma: 'adagas' }); } if (rnd() < .5) this.petalas(x, y, z, 3, ['e6d2ff', H.cor], 1);
  }
  // Sentença das Sete Portas: sete aros abrem em volta e cada um dispara uma alabarda.
  portas(b, h, a) {
    const ef = this.ef, H = this.H, f = k => { if (this.ct & 1 << k) return false; this.ct |= 1 << k; return true; }, R = 8.6, pos = i => { const n = i / 7 * TAU + h.yaw; return [h.x + Math.sin(n) * R, h.y + 4.4, h.z + Math.cos(n) * R, n]; };
    if (a.t > .5 && f(0)) { this.som({ t: 'abriuPortas' }); for (let i = 0; i < 7; i++) { const p = pos(i), d = [h.x - p[0], h.y + .6 - p[1], h.z - p[2]]; this.mais(i * .04, () => { ef.onda(2, p[0], p[1], p[2], 2.2, 2.3, H.cor, 1.1, d); ef.onda(2, p[0], p[1], p[2], 1.5, 2.3, H.cor2, .8, d); }); } this.img.clareia(h.x, h.y + 5, h.z, H.luz, 260, 1); ef.onda(0, h.x, h.y, h.z, 11, .8, H.cor, 1); }
    for (let i = 0; i < 7; i++) if (a.t > .82 + i * .2 && f(i + 1)) { const p = pos(i * 3 % 7); this.som({ t: 'portaDisparou', i, x: p[0], z: p[2] }); const q = h.x + Math.sin(p[3]) * entre(-3, 3), w = h.z + Math.cos(p[3]) * entre(-3, 3), y = this.P.altura(q, w), D = [q - p[0], y - p[1], w - p[2]], yw = Math.atan2(D[0], D[2]), pt = PI / 2 - Math.atan2(D[1], Math.hypot(D[0], D[2])); ef.solta('haste', { d: 1.2, f: u => { const k = lim(u * 1.2 / .13, 0, 1); return [p[0] + D[0] * k, p[1] + D[1] * k + .7, p[2] + D[2] * k, pt, yw, 0, 1.7, suave(lim((u - .5) * 2, 0, 1)), 1.6]; } }); this.mais(.13, () => { ef.onda(0, q, y, w, 5.5, .4, H.cor, 1.2); ef.onda(3, q, y, w, 3.4, 1.8, '4fc8ff', 1.1); ef.jato(4, 10, q, y + .3, w, { v0: 3, v1: 9, sobe: .8, t0: .5, t1: 1, s0: .07, s1: .17, cor: ['bff2ff', '6fcfff'], g: 14, arr: .6, chao: y }); this.cam.treme(.5); this.img.clareia(q, y + 1.5, w, H.luz, 200, 5); }); this.ef.jato(3, 10, p[0], p[1], p[2], { v0: 1, v1: 5, t0: .2, t1: .5, s0: .2, s1: .5, cor: H.cor }); }
    if (a.t > 2.4 && f(9)) { this.fx.tinta = .1; ef.feixe(h.x, h.y, h.z, 9, 26, .9, H.cor); }
  }

  /* ───────── Povos ───────── */
  // O que dura mais que o golpe: raposas no ar, círculo de luar, pele de pedra, fúria e morcegos.
  povoSolto(b, h, dt) {
    const ef = this.ef, el = this.el, t = this.t, R = BT.rigido, a = h.ac, y = h.y + h.alto;
    for (const q of b.fogos) { if (rnd() < .8) ef.p(3, q.x, q.y, q.z, entre(-.4, .4), entre(-.2, .5), entre(-.4, .4), entre(.25, .5), entre(.14, .32), rnd() < .5 ? '9455ff' : 'c493ff', -.5, 1); if (rnd() < .12) ef.p(5, q.x, q.y, q.z, 0, .4, 0, .4, .12, 'f1dcff'); }
    for (const z of b.zonas) if (z.k === 'luar') { z.on = (z.on || 0) - dt; if (z.on <= 0) { z.on = 1.1; ef.onda(0, z.x, z.y, z.z, z.r, 1.2, 'bfd8ff', .55); } for (let i = 0; i < 2; i++) { const n = rnd() * TAU, r = z.r * Math.sqrt(rnd()); ef.p(rnd() < .45 ? 5 : 2, z.x + Math.sin(n) * r, z.y + .15, z.z + Math.cos(n) * r, 0, entre(.4, 1.2), 0, entre(.9, 1.6), rnd() < .5 ? .12 : .5, rnd() < .5 ? 'dcebff' : '5f7fc4', -.1, .4); } if (rnd() < .3) this.img.clareia(z.x, z.y + 2.6, z.z, 0xa8c8ff, 40, 3); }
    if (h.pedraT > 0) { const n = Math.max(1, Math.ceil(7 * h.pedra / (h.pedraM || 1))), v = suave(lim((9 - h.pedraT) * 3, 0, 1)) * lim(h.pedraT * 3, 0, 1); for (let i = 0; i < n; i++) { const g = i / n * TAU + t * 1.5, r = 1.05 + .12 * Math.sin(t * 2 + i * 2); R(el, 'rocha', h.x + Math.sin(g) * r, y + 1.0 + Math.sin(t * 1.7 + i * 1.9) * .35, h.z + Math.cos(g) * r, t * .6 + i, g, i, 1.45 * v); } if (rnd() < .2) ef.p(2, h.x + entre(-1, 1), y + .1, h.z + entre(-1, 1), 0, .5, 0, .6, .3, '8a7a68', -.1, 1); }
    if (h.furia > 0) { if (rnd() < .8) { const n = rnd() * TAU, r = entre(.4, .8); ef.p(3, h.x + Math.sin(n) * r, y + entre(0, .5), h.z + Math.cos(n) * r, 0, entre(2, 4.4), 0, entre(.35, .7), entre(.1, .24), rnd() < .6 ? '9be04a' : 'ff7a4a', 0, .6); } this.fuT = (this.fuT || 0) - dt; if (this.fuT <= 0) { this.fuT = .9; ef.onda(0, h.x, h.y, h.z, 2.2, .5, '9be04a', .7); } }
    // Nuvem de morcegos no lugar do corpo.
    if (a && a.d.some === 3 && a.t < 1.75) { const v = suave(lim(a.t / .16, 0, 1)), f = suave(lim((a.t - 1.5) / .25, 0, 1)); for (let i = 0; i < 38; i++) { const u_ = i * .37 % 1, g = i * 2.4 + t * (5.4 - u_ * 2.4), r = (.15 + u_ * 2.3) * v * (1 - f * .8), q = y + .5 + (i * .61 % 1) * 1.9 + Math.sin(t * 5 + i) * .22; R(el, 'morcego', h.x + Math.sin(g) * r, q, h.z + Math.cos(g) * r, Math.sin(t * 3 + i) * .2, g + PI / 2, Math.sin(t * 17 + i * 1.7) * .5, 1.9, f * .9, 1.5); } for (let i = 0; i < 2; i++) ef.p(2, h.x + entre(-.9, .9), y + entre(.3, 1.9), h.z + entre(-.9, .9), entre(-1, 1), entre(-.2, .8), entre(-1, 1), .55, entre(.5, 1), um(['2a0f1e', '4a1428', '6a1a34']), 0, 2); if (rnd() < .5) ef.p(3, h.x + entre(-1.6, 1.6), y + entre(.2, 2), h.z + entre(-1.6, 1.6), entre(-1, 1), entre(.4, 1.6), entre(-1, 1), .6, .1, 'ff4a6e', -1, 1); }
  }
  // Gesto da habilidade, quadro a quadro.
  povoFx(b, h, a) {
    const ef = this.ef, V = BT.POVOS[this.povo], id = a.d.id, s = Math.sin(h.yaw), c = Math.cos(h.yaw), y = h.y + h.alto, f = k => { if (this.ct & 1 << k) return false; this.ct |= 1 << k; return true; };
    if (id === 'sopro' && a.t > .2) {
      const p = this.her.off >= 0 ? this.her.ponto(this.el.dados, 2, 0, .11, .17) : [h.x + s * .3, y + 1.6, h.z + c * .3];
      if (a.t < 1.6) { const al = 8 * suave(lim((a.t - .2) / .26, 0, 1)); for (let i = 0; i < 11; i++) { const d = .25 + al * Math.pow(rnd(), .72), n = h.yaw + entre(-.45, .45) * Math.min(1, .3 + d * .16), q = d / 8; ef.p(3, p[0] + Math.sin(n) * d, p[1] + (h.y + .55 - p[1]) * q + entre(-.16, .2) * d * .5, p[2] + Math.cos(n) * d, Math.sin(n) * 6, entre(-.2, 1.3), Math.cos(n) * 6, entre(.18, .36), .1 + d * entre(.07, .15), d < 1.4 ? 'ffc46a' : um(['ff4212', 'ff5a1a', 'ff7a24', 'e8330c']), -1.4, 1.1, null, d < 1.4 ? .7 : 1); } if (rnd() < .45) { const n = h.yaw + entre(-.4, .4); ef.p(2, p[0] + s * 3, p[1], p[2] + c * 3, Math.sin(n) * 5, entre(.8, 2), Math.cos(n) * 5, 1, entre(.6, 1.2), '2a1a1c', -.4, 1.6); } this.img.clareia(h.x + s * 3.4, h.y + 1.7, h.z + c * 3.4, 0xff6a20, 150, 4); this.cam.treme(.16); }
      if (a.t > 1.58 && f(0)) { for (let i = -2; i < 3; i++) for (const r of [3.4, 6.6]) { const n = h.yaw + i * .24, X = h.x + Math.sin(n) * r, Z = h.z + Math.cos(n) * r; this.mais((r - 3) * .02, () => ef.feixe(X, this.P.altura(X, Z), Z, 2.8, entre(4, 7), .55, i % 2 ? 'ffb04a' : 'ff5a1e')); } this.cam.treme(.8); this.fx.flash = .25; }
    } else if (id === 'chifre' && a.t < .7) {
      this.fT2 = (this.fT2 || 0) - 1; if (this.fT2 <= 0) { this.fT2 = 3; this.fantasma(V.cor, .3); this.poeira(h.x - s, h.y, h.z - c, .8, 5, '6a5444'); ef.onda(2, h.x + s * 1.5, y + 1.15, h.z + c * 1.5, 1.5, .26, V.cor, .7, [s, 0, c]); }
    } else if (id === 'asas') {
      const sopro = k => { for (let i = 0; i < 34; i++) { const n = rnd() * TAU, r = entre(6, 9.5), v = k * entre(9, 15); ef.p(rnd() < .3 ? 1 : 2, h.x + Math.sin(n) * (k < 0 ? r : 1.2), h.y + entre(.2, 1.8), h.z + Math.cos(n) * (k < 0 ? r : 1.2), Math.sin(n + .5) * v, entre(-.2, 1), Math.cos(n + .5) * v, entre(.4, .75), rnd() < .3 ? .1 : entre(.3, .7), um(['eafffa', '8fe0d0', '5fa89c']), 0, 1.8); } };
      if (a.t > .16 && f(0)) { sopro(-1); this.cam.treme(.2); } if (a.t > .4 && f(1)) { sopro(-1); this.cam.treme(.3); } if (a.t > .78 && f(2)) { sopro(1); this.cam.kick = 8; }
    }
  }

  /* ───────── Eventos da batalha ───────── */
  ev(e) {
    // A borda lê a zona recém-nascida. O evento original continua cuidando do som, da luz e do impacto.
    if (BT.CorteBrasa && e.t === 'chamas' && this.b?.her.ac?.d?.id === 'corte') {
      (this.corteFogo ||= new BT.CorteBrasa(this)).registrar(this.b, e);
    }
    if (BT.acentos && BT.acentoEvento) BT.acentoEvento(this,e);
    const f = this.tom.ev && this.tom.ev[e.t] || EV[e.t]; if (f) f.call(this, e, this.b, this.b.her); }
};

// Cor de cada explosão com dono próprio.
const VIS = { raposa: 'b07bff', sucata: 'ffb14a', pedra: 'd9b27a', estilhaco: '7fdcff', acido: 'b6f23a' };
const EV = {
  golpe(e, b, h) { if (e.k === 'povo') { const V = BT.POVOS[this.povo]; this.cam.kick = 5; this.fx.lin = .5; this.ef.onda(0, h.x, h.y, h.z, 3.4, .45, V.cor, 1.1); this.ef.onda(1, h.x, h.y + 1.2, h.z, 1.5, .2, V.cor, .6); this.img.clareia(h.x, h.y + 1.6, h.z, parseInt(V.cor, 16), 80, 5); } else if (e.k === 'tec') { this.cam.kick = 5; if ((e.d.id !== 'giro' || !BT.GiroBrasas) && (e.d.id !== 'salto' || !BT.SaltoMeteoro)) this.ef.onda(0, h.x, h.y, h.z, 2.6, .4, this.H.cor, .8); this.img.clareia(h.x, h.y + 1.5, h.z, this.H.luz, 90, 6); if (e.d.inv) this.fx.lin = .75; } else if (e.k === 'f') this.cam.kick = 2.5; },
  esquiva(e, b, h) { this.fx.lin = Math.max(this.fx.lin, .42); this.cam.kick = 5; this.fantasma(this.H.cor2, .4); this.poeira(e.x, e.y, e.z, .6, 5); if (b.b('rastro')) this.ef.onda(3, e.x, e.y, e.z, 2.6, 1.2, 'ff7a2e', 1); },
  pulo(e) { this.poeira(e.x, e.y, e.z, .5, 6); }, pouso(e) { this.poeira(e.x, e.y, e.z, .5, 5); },
  especial(e, b, h) {
    const H = this.H, s = Math.sin(h.yaw), c = Math.cos(h.yaw); this.fx.flash = .35; this.fx.tinta = .09; this.img.clareia(h.x + s * 2.6 + c * 1.6, h.y + 2.6, h.z + c * 2.6 - s * 1.6, H.luz, 100, 1.2);
    // Corte de cena: rosto, giro curto e abertura.
    let vao = null; this.cam.cena(e.d.dur * .98, (u, t) => { const k = lim(t / .75, 0, 1); if (this.cam.cin) this.cam.cin.perto = t < .78; if (t < .78) { const a = .62 - k * .3, d = 2.5 - k * .35; return { p: [h.x + Math.sin(h.yaw + a) * d, h.y + 1.12 + k * .16, h.z + Math.cos(h.yaw + a) * d], a: [h.x + s * .1, h.y + 1.42, h.z + c * .1], fov: 38 }; } const q = suave(lim((t - .78) / .5, 0, 1)); vao = vao || this.cam.vao(h.x, h.z, h.yaw + PI + .4, 12.5); const D = vao[1] * (.84 + q * .16), a = vao[0] - q * .16; return { p: [h.x + Math.sin(a) * D, h.y + 4.4 + q * 1.4 + (12.5 - vao[1]) * .35, h.z + Math.cos(a) * D], a: [h.x + s * 3, h.y + 1.6, h.z + c * 3], fov: 60 }; }, { ent: .06, sai: .5, em: h, larg: 2.4 });
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = entre(.8, 2.4); this.ef.p(3, h.x + Math.sin(a) * r, h.y + rnd() * .5, h.z + Math.cos(a) * r, 0, entre(2, 6), 0, entre(.4, .9), entre(.1, .26), rnd() < .5 ? H.cor : H.cor2, 0, 1); }
  },
  impacto(e, b, h) {
    const ef = this.ef, cor = VIS[e.vis] || (h && h.ac && h.ac.k === 'povo' ? BT.POVOS[this.povo].cor : e.gelo ? '7fdcff' : e.fogo ? 'ff7a2e' : this.W ? this.W.cor : this.H.cor), r = e.r || 3, y = this.P.altura(e.x, e.z); this.cam.treme(e.forca * .75);
    if (h?.ac?.d?.id === 'salto' && h.ac.k === 'tec' && e.f === 'disco' && e.fogo && BT.SaltoMeteoro) {
      (this.meteoro ||= new BT.SaltoMeteoro(this)).pouso(b,h.ac,e);
      return;
    }
    if (h?.ac?.d?.id === 'giro' && e.f === 'disco' && this.giroBrasas) {
      ef.onda(0,e.x,y,e.z,r,.34,cor,.8);
      ef.onda(1,e.x,y+.88,e.z,r*.38,.18,cor,.76);
      return;
    }
    if (e.vis === 'raposa') { ef.onda(1, e.x, y + 1, e.z, r * .8, .24, cor, 1.3); ef.onda(0, e.x, y, e.z, r, .4, cor, 1); ef.jato(3, 14, e.x, y + .8, e.z, { raio: .4, v0: 2, v1: 7, sobe: .4, t0: .25, t1: .6, s0: .16, s1: .42, cor: ['8a4cff', 'b07bff', 'f1dcff'], g: -2, arr: 2 }); ef.feixe(e.x, y, e.z, 1.8, 4, .35, cor); this.img.clareia(e.x, y + 1.2, e.z, 0xb07bff, 110, 6); return; }
    if (e.vis === 'estilhaco') { ef.onda(0, e.x, y, e.z, r, .35, cor, 1.1); ef.jato(4, 16, e.x, y + .8, e.z, { raio: .3, v0: 4, v1: 11, sobe: .4, t0: .4, t1: .9, s0: .07, s1: .17, cor: ['e8fbff', '7fd4ff', 'bff0ff'], g: 13, arr: .6, chao: y }); this.espinhos(e.x, y, e.z, r * .6, 4); this.img.clareia(e.x, y + 1.2, e.z, 0x8fe0ff, 90, 7); return; }
    if (e.vis === 'sucata') ef.jato(4, 16, e.x, y + .4, e.z, { raio: .3, v0: 4, v1: 12, sobe: .8, t0: .5, t1: 1.1, s0: .05, s1: .15, cor: ['8f96a6', 'c89a4a', 'b0402c', '3e2b1c'], g: 14, arr: .5, chao: y });
    if (e.vis === 'pedra') { ef.jato(4, 26, e.x, y + .8, e.z, { raio: .7, v0: 4, v1: 12, sobe: .5, t0: .6, t1: 1.2, s0: .1, s1: .26, cor: ['8a7a68', 'a8967e', '6a5c4e'], g: 15, arr: .4, chao: y }); this.poeira(e.x, y, e.z, r, 16, '8a7a68'); }
    if (e.vis === 'fumaca') { for (let i = 0; i < 34; i++) { const a = rnd() * TAU, q = r * Math.sqrt(rnd()) * .9; ef.p(2, e.x + Math.sin(a) * q * .3, y + entre(.2, 1.4), e.z + Math.cos(a) * q * .3, Math.sin(a) * q * 1.7, entre(.2, 1.4), Math.cos(a) * q * 1.7, entre(.9, 1.7), entre(.7, 1.4), um(['3a2a58', '241a3a', '5a3f86']), -.2, 2.6); } ef.onda(0, e.x, y, e.z, r, .5, 'b07bff', 1); this.img.clareia(e.x, y + 1.4, e.z, 0x9a5cff, 130, 4); return; }
    if (e.vis === 'gancho') { const s = Math.sin(e.yaw), c = Math.cos(e.yaw), C = [h.x + s * .6, h.y + 1.1, h.z + c * .6]; ef.corte(C, [s, 0, c], [c, 0, -s], 0, 0, 1.5, r, .4, cor, 2, 1); ef.corte(C, [s, 0, c], [0, 1, 0], 0, 0, .8, r, .4, 'e8fbff', 1.6, 1); for (let i = 1; i < 6; i++) ef.onda(2, h.x + s * i * r / 6, h.y + 1.1, h.z + c * i * r / 6, 1.1, .5, cor, .9, [s, 0, c]); return; }
    if (e.vis === 'lamina') return;
    if (e.vis === 'petala') { this.petalas(e.x, e.y + 1, e.z, 20, this.tom.cla, 1.5, y); ef.onda(1, e.x, e.y + 1, e.z, 1.6, .25, 'ffc0dc', 1); ef.onda(0, e.x, y, e.z, r, .4, 'ff9cc8', .9); return; }
    if (e.f === 'linha') return;
    ef.onda(0, e.x, y, e.z, r * 1.12, .45, cor, 1.15); if (e.forca >= .5) { ef.onda(3, e.x, y, e.z, r * .82, 1.7, cor, 1.2); this.poeira(e.x, y, e.z, r * .7, 7 + r | 0, e.gelo ? '6a86b0' : '5a4c62'); } ef.onda(1, e.x, y + .7, e.z, r * .5, .2, cor, 1);
    ef.jato(0, 12 + r * 3 | 0, e.x, y + .3, e.z, { raio: r * .3, dir: [0, 1, 0], abre: .72, v0: 5, v1: 14, t0: .2, t1: .6, s0: .025, s1: .055, cor: e.gelo ? ['bdf2ff', '6fd0ff'] : [cor, this.H.cor2], g: 20, arr: 1.4, i: 1.5 }); this.img.clareia(e.x, y + 1.6, e.z, e.gelo ? 0x60c8ff : this.H.luz, 90 + e.forca * 150, 5);
    if (e.vis === 'espinhos' || e.gelo && e.vis !== 'lanca' && r > 4) { this.espinhos(e.x, y, e.z, r, Math.min(26, 6 + r * 1.7 | 0)); ef.jato(4, 14, e.x, y + .4, e.z, { raio: r * .5, v0: 3, v1: 8, sobe: .9, t0: .5, t1: 1.1, s0: .06, s1: .15, cor: ['d8f7ff', '7fd4ff'], g: 13, arr: .6, chao: y }); }
    if (e.fogo) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = r * .55; this.mais(i * .012, () => ef.feixe(e.x + Math.sin(a) * q, y, e.z + Math.cos(a) * q, 2.4, entre(3.5, 6), .5, 'ff7a2e')); }
    if (e.forca > 1.3) { this.fx.flash = Math.max(this.fx.flash, .2); this.fx.ab = 1.2; }
  },
  acerto(e, b, h) {
    if (h?.ac?.d?.id === 'salto' && this.meteoro && e.pes && Math.abs(h.ac.t-h.ac.d.hit[0].t)<.06) {
      this.cam.treme(e.of ? .34 : .28);
      if (e.of) this.num.push({ x:e.x+entre(-.5,.5), y:e.y+.7, z:e.z+entre(-.5,.5), v:e.dano,t:0,f:e.pes });
      return;
    }
    if (h?.ac?.d?.id === 'giro' && this.giroBrasas?.contato(e,h.ac)) {
      this.ef.onda(1,e.x,e.y,e.z,e.of ? 1.05 : .8,.116,this.H.cor,.88);
      this.cam.treme(e.of ? .34 : e.pes ? .28 : .16);
      if (e.of) this.num.push({ x: e.x + entre(-.5, .5), y: e.y + .7, z: e.z + entre(-.5, .5), v: e.dano, t: 0, f: e.pes });
      return;
    }
    const H = this.H, f = e.pes ? 1.25 : 1, k = Math.hypot(e.kx, e.kz) || 1; if ((this.nac = (this.nac || 0) + 1) % 2 && b.ini.length > 34 && !e.of) return; this.faiscas(e.x, e.y, e.z, e.kx / k, e.kz / k, e.of ? 9 : 5, rnd() < .5 ? H.cor2 : H.cor, f); this.ef.onda(1, e.x, e.y, e.z, e.of ? 1.25 : .85 * f, .15, e.pes ? H.cor : H.cor2, 1.1);
    if (BT.acentos && this.ef.t >= (this.proximaMarca || 0)) {
      this.proximaMarca = this.ef.t + (e.pes ? .078 : .065);
      this.ef.onda(6,e.x,e.y,e.z,e.pes?1.76:1.21,e.pes ? .21 : .155,H.cor,1.21);
    }
    if (e.pes) this.petalas(e.x, e.y, e.z, 2, this.tom.esc, 1); this.cam.treme(e.of ? .34 : e.pes ? .28 : .16); if (e.of) this.num.push({ x: e.x + entre(-.5, .5), y: e.y + .7, z: e.z + entre(-.5, .5), v: e.dano, t: 0, f: e.pes });
  },
  bloq(e) { const k = Math.hypot(e.kx, e.kz) || 1; this.faiscas(e.x - e.kx / k * .4, e.y, e.z - e.kz / k * .4, -e.kx / k, -e.kz / k, 7, 'e8eeff', .9); this.ef.onda(1, e.x - e.kx / k * .4, e.y, e.z - e.kz / k * .4, .7, .13, 'dfe8ff', 1); },
  escudo(e) { this.ef.jato(4, 12, e.x, e.y, e.z, { v0: 3, v1: 8, sobe: .5, t0: .5, t1: 1, s0: .06, s1: .14, cor: ['6a5a48', '3a3240', '9a8a64'], g: 14, arr: .5, chao: this.P.altura(e.x, e.z) }); this.ef.onda(1, e.x, e.y, e.z, 1.5, .2, 'ffe9b0', 1.2); this.cam.treme(.35); },
  apagou(e) { this.faiscas(e.x, e.y, e.z, 0, 0, 6, 'ffffff', .6); },
  ko(e, b) { const n = b.ini.length > 40 ? 9 : 14; this.petalas(e.x, e.y + .2, e.z, n, this.tom.esc, e.pes ? 1.6 : 1.1, this.P.altura(e.x, e.z)); this.ef.jato(3, 3, e.x, e.y, e.z, { v0: .5, v1: 2.4, sobe: .8, t0: .5, t1: 1, s0: .1, s1: .24, cor: this.tom.ko, g: -1.5, arr: 1.4 }); if (e.tipo === b.pp.bruto) { this.cam.treme(.8); this.ef.onda(0, e.x, this.P.altura(e.x, e.z), e.z, 4, .5, this.tom.bruto, 1); this.petalas(e.x, e.y + .6, e.z, 24, this.tom.esc, 1.8); } },
  marco(e, b, h) { this.ef.onda(0, h.x, h.y, h.z, 9, .8, 'ffd76a', 1.1); this.petalas(h.x, h.y + 1.6, h.z, 40, ['ffd76a', 'fff2c8', 'ffb14a'], 2, h.y); this.img.clareia(h.x, h.y + 3, h.z, 0xffc860, 160, 2.6); },
  quebrou(e) { this.ef.jato(4, 14, e.x, e.y + .5, e.z, { raio: .3, v0: 2, v1: 6.5, sobe: .7, t0: .5, t1: 1.1, s0: .06, s1: .16, cor: e.k === 'jarro' ? ['7a3a2c', '50241c', 'b06a4a'] : ['7a5230', '4a3220', 'a37a4a'], g: 13, arr: .6, chao: e.y }); this.poeira(e.x, e.y, e.z, .5, 4); this.cam.treme(.14); },
  tambor(e) { this.ef.onda(0, e.x, e.y - 1.3, e.z, 3.4, .4, 'ffb347', 1); this.ef.jato(4, e.fim ? 26 : 5, e.x, e.y, e.z, { raio: .4, v0: 2, v1: 8, sobe: .7, t0: .5, t1: 1.2, s0: .07, s1: .18, cor: ['8a2a22', 'c8a878', '4a2a20'], g: 13, arr: .5, chao: e.y - 1.4 }); this.cam.treme(e.fim ? .8 : .25); if (e.fim) this.ef.onda(1, e.x, e.y, e.z, 3, .3, 'ffd08a', 1.3); },
  tiro(e, b, h) { if (e.vis === 'lua') { const s = Math.sin(h.yaw), c = Math.cos(h.yaw); this.ef.onda(1, h.x + s * 1.6, h.y + 1.1, h.z + c * 1.6, 1.8, .2, this.H.cor, 1.2); } },
  jeito(e, b, h) { const c = BT.POVOS.humano.cor; this.ef.feixe(h.x, h.y, h.z, 2.6, 8, .6, c); for (let i = 0; i < 3; i++) this.mais(i * .09, () => { this.ef.onda(2, h.x, h.y + .7 + i * .5, h.z, 1.5, .5, c, 1.1, [0, 1, 0]); }); this.ef.jato(5, 22, h.x, h.y + 1.1, h.z, { raio: .5, v0: 1, v1: 4, sobe: .6, t0: .4, t1: .9, s0: .1, s1: .22, cor: [c, 'fff6da'], g: -1, arr: 1 }); },
  raposa(e) { this.ef.onda(0, e.x, e.y, e.z, 4.5, .6, 'b07bff', 1.3); this.ef.feixe(e.x, e.y, e.z, 3, 9, .6, 'b07bff'); this.img.clareia(e.x, e.y + 1.6, e.z, 0xb07bff, 180, 3); },
  foguinho(e) { this.ef.onda(1, e.x, e.y, e.z, .8, .16, 'e3c8ff', 1); },
  planar(e, b, h) { this.ef.feixe(e.x, e.y, e.z, 5.4, 34, 1.1, 'd99a34'); this.ef.onda(0, e.x, e.y, e.z, 8.6, .7, 'ffd06a', 1.2); this.ef.onda(5, e.x, e.y, e.z, 6.2, 2.4, 'ffd06a', 1.3); for (let i = 0; i < 3; i++) this.mais(i * .1, () => this.ef.onda(2, h.x, h.y + h.alto + 2.3 - i * .7, h.z, 1.4 + i * .5, .6, 'ffd98a', .9, [0, 1, 0])); this.petalas(e.x, e.y + 2.4, e.z, 46, ['fffdf0', 'ffe9a0', 'ffffff'], 1.9, e.y); this.img.clareia(e.x, e.y + 3, e.z, 0xffd68a, 240, 2.2); this.fx.flash = .12; },
  furia(e, b, h) { for (let i = 0; i < 4; i++) this.mais(i * .08, () => { this.ef.onda(2, h.x, h.y + 1.55, h.z, 2.2 + i * 1.7, .42, i % 2 ? 'c8f07a' : '7fcf3a', .9, [0, 1, 0]); this.ef.onda(0, e.x, e.y, e.z, 3.4 + i * 1.6, .5, '7fcf3a', .8); }); this.poeira(e.x, e.y, e.z, 1.4, 16, '6a7a4a'); this.cam.treme(.9); this.fx.ab = 1; this.fuT = .6; },
  luar(e) { this.ef.feixe(e.x, e.y, e.z, 7, 26, 1.5, '9fc4ff'); this.ef.feixe(e.x, e.y, e.z, 2.2, 28, 2, 'f2f7ff'); this.ef.onda(5, e.x, e.y, e.z, e.r * 1.04, e.dur, 'a8c8ff', 1.2); this.ef.onda(0, e.x, e.y, e.z, e.r, .7, 'dcebff', 1.1); this.img.clareia(e.x, e.y + 4, e.z, 0xa8c8ff, 260, 1.6); },
  pedra(e) { this.ef.onda(0, e.x, e.y, e.z, 4.8, .5, 'd9b27a', 1.1); this.ef.onda(5, e.x, e.y, e.z, 2.6, 1.6, 'ffb85a', 1.1); this.poeira(e.x, e.y, e.z, 1.6, 14, '8a7a68'); this.ef.jato(4, 16, e.x, e.y + .2, e.z, { raio: 1.2, dir: [0, 1, 0], abre: .4, v0: 3, v1: 7, t0: .5, t1: .9, s0: .08, s1: .2, cor: ['8a7a68', 'a8967e'], g: 13, arr: .4, chao: e.y }); this.cam.treme(.6); },
  pedraBate(e) { this.ef.onda(1, e.x, e.y, e.z, 1.5, .2, 'ffd9a0', 1.3); this.ef.jato(4, 9, e.x, e.y, e.z, { raio: .6, v0: 2, v1: 7, sobe: .3, t0: .4, t1: .8, s0: .06, s1: .16, cor: ['8a7a68', 'ffb85a'], g: 13, arr: .5, chao: this.P.altura(e.x, e.z) }); this.cam.treme(.35); },
  pedraFim(e) { this.ef.onda(0, e.x, e.y, e.z, 6, .6, 'ffb85a', 1.4); this.ef.feixe(e.x, e.y, e.z, 4, 7, .5, 'd9b27a'); this.cam.treme(.7); },
  bomba(e) { const T_ = e.demora, dx = e.x - e.x0, dy = e.y + .15 - e.y0, dz = e.z - e.z0; this.ef.solta('bomba', { d: T_, f: u => { const x = e.x0 + dx * u, y = e.y0 + dy * u + Math.sin(u * PI) * 3.2, z = e.z0 + dz * u; if (rnd() < .7) this.ef.p(0, x, y + .25, z, entre(-1, 1), entre(1, 3), entre(-1, 1), .25, .04, 'ffd08a', 6, 1, null, 1.6); return [x, y, z, u * 11 + e.i, e.i * 1.3, 0, 1.15, 0, 1.3]; } }); },
  dobra(e) { const s = Math.sin(e.yaw), c = Math.cos(e.yaw), q = { x: e.x, y: e.y, z: e.z, alto: 0, yaw: e.yaw }, A = this.her.C[1]; this.ef.golpe(q, { k: 'c', p: 8, de: 128, ate: -128 }, 5.2, 'a86bff', 1.7, 1, A); this.ef.golpe(q, { k: 'c', p: -28, de: -120, ate: 120 }, 4.6, 'e9d6ff', 1.2, 1, A); for (let i = 1; i < 4; i++) this.ef.onda(2, e.x + s * i * 1.3, e.y + 1.2, e.z + c * i * 1.3, 1.1 + i * .35, .4, i % 2 ? 'a86bff' : 'e9d6ff', 1.1, [s, 0, c]); this.fx.ab = Math.max(this.fx.ab, .7); this.cam.treme(.3); },
  sede(e, b, h) { this.ef.onda(0, h.x, h.y, h.z, 3, .6, 'c8f0a0', 1); }, orbitais(e, b, h) { this.ef.onda(0, h.x, h.y, h.z, 4.6, .6, this.H.cor, 1.2); this.pilar(h.x, h.y, h.z, 1, this.H.cor, .5, 6); },
  cai(e) { const T_ = e.demora, y = e.y; this.ef.onda(0, e.x, y, e.z, 2.6, T_ + .1, '4fc8ff', .8); this.ef.solta('haste', { d: T_ + .75, f: u => { const t = u * (T_ + .75), k = lim(t / T_, 0, 1); return [e.x, y + .55 + (1 - k * k) * 15, e.z, PI, e.x * 9, 0, 1.7, suave(lim((t - T_ - .3) / .45, 0, 1)), 1.5]; } }); },
  chamas(e) { if (rnd() < .6) this.ef.jato(3, 3, e.x, e.y + .3, e.z, { raio: .5, v0: .5, v1: 2, sobe: 1, t0: .3, t1: .7, s0: .08, s1: .2, cor: ['ff7a2e', 'ffc060'], g: -2, arr: 1 }); this.img.clareia(e.x, e.y + 1, e.z, 0xff6a20, 60, 4); },
  raio(e) { this.ef.feixe(e.x, e.y, e.z, 2.6, 15, .3, 'ffe86b', 1); this.ef.feixe(e.x, e.y, e.z, 1.6, 13, .4, 'fff6c8', 1); this.ef.onda(0, e.x, e.y, e.z, 2.8, .35, 'ffe86b', 1.3); this.faiscas(e.x, e.y + 1, e.z, 0, 0, 10, 'fff2a0', 1); this.img.clareia(e.x, e.y + 3, e.z, 0xffe86b, 260, 9); this.cam.treme(.3); },
  perfeita(e, b, h) { this.ef.onda(0, e.x, e.y, e.z, 5, .7, 'bfe6ff', 1.2); this.ef.onda(1, e.x, e.y + 1.2, e.z, 2.2, .3, 'dff2ff', 1); this.fantasma('9fd8ff', .7); this.fx.lin = .7; this.cam.kick = -5; },
  aparo(e, b, h) { const s = Math.sin(h.yaw), c = Math.cos(h.yaw); this.ef.onda(1, e.x, e.y, e.z, 2.6, .28, 'fff2c0', 1.5); this.ef.onda(2, e.x, e.y, e.z, 2.6, .4, 'ffd76a', 1.4, [s, 0, c]); this.faiscas(e.x, e.y, e.z, s, c, 30, 'ffe9a8', 1.4); this.img.clareia(e.x, e.y, e.z, 0xffe0a0, 300, 7); this.fx.flash = .3; this.fx.ab = .8; this.cam.treme(.7); this.cam.kick = -7; },
  defesa(e, b, h) { this.ef.onda(1, e.x, e.y, e.z, 1.1, .16, 'bcd0ff', 1); this.faiscas(e.x, e.y, e.z, -Math.sin(h.yaw), -Math.cos(h.yaw), 8, 'dbe6ff', .8); this.cam.treme(.3); },
  ferido(e) { this.fx.ver = e.forte ? .95 : .6; this.fx.ab = e.forte ? 1.3 : .6; this.cam.treme(e.forte ? 1.1 : .5); this.ef.onda(1, e.x, e.y, e.z, 1.2, .18, 'ff5a48', 1.1); this.faiscas(e.x, e.y, e.z, 0, 0, 9, 'ff9a80', .8); },
  puxao(e, b, h) { this.ef.feixe(h.x, h.y, h.z, 7, 26, 1.4, 'ffb14a'); this.ef.onda(0, h.x, h.y, h.z, 10, .9, 'ff9d52', 1.4); this.fx.flash = .6; this.img.clareia(h.x, h.y + 2, h.z, 0xffa040, 500, 1.6); this.petalas(h.x, h.y + 1, h.z, 40, ['ffb14a', 'ffe0a0'], 2); },
  morte(e, b, h) { this.fx.flash = .3; this.cam.cena(3.4, u => ({ p: [h.x + Math.sin(h.yaw + .7 + u * .4) * 4, h.y + 1 + u * 1.4, h.z + Math.cos(h.yaw + .7 + u * .4) * 4], a: [h.x, h.y + .8, h.z], fov: 44 }), { ent: .7, sai: .01, foco: 1, em: h }); },
  parede(e) { this.poeira(e.x, e.y, e.z, .4, 4); this.ef.onda(1, e.x, e.y, e.z, .9, .16, 'cfd6ff', .8); }, queda(e) { this.poeira(e.x, e.y, e.z, .5, 3); },
  sumiu(e) { this.petalas(e.x, e.y, e.z, 5, this.tom.esc, .8, this.P.altura(e.x, e.z)); },
  boca(e) { for (let i = 0; i < 7; i++) this.ef.p(2, e.x + entre(-.8, .8), e.y + entre(.1, .7), e.z + entre(-.8, .8), entre(-1, 1), entre(.5, 2), entre(-1, 1), entre(.6, 1.2), entre(.5, 1), um(this.tom.boca), -.3, 2); this.ef.onda(0, e.x, e.y, e.z, 2.2, .6, this.tom.aro, .7); },
  aliadoCaiu(e) { this.petalas(e.x, e.y + 1, e.z, 14, this.tom.cla, 1.2); },
  oficial(e, b, h) {
    const o = e.e, c = e.of.cor, ch = e.chefe, d = ch ? 2.7 : 1.65; this.ef.feixe(o.x, o.y, o.z, ch ? 6 : 3, ch ? 26 : 15, ch ? .9 : .5, c); this.ef.onda(0, o.x, o.y, o.z, ch ? 14 : 8, .9, c, 1.3); this.petalas(o.x, o.y + 1.2, o.z, ch ? 70 : 34, this.tom.esc.concat(c), 2, o.y); this.img.clareia(o.x, o.y + 2.6, o.z, parseInt(c, 16), 150, 2.4); this.cam.treme(.7); for (let i = 0; i < 14; i++) this.ef.p(2, o.x + entre(-1, 1), o.y + entre(0, 2), o.z + entre(-1, 1), entre(-3, 3), entre(0, 2), entre(-3, 3), entre(.8, 1.6), entre(.8, 1.5), um(this.tom.surge), 0, 2);
    const A = o.of.alt, D = (A * 1.75 + .7) * (o.of.longo || 1); this.cam.cena(d, u => { const a = o.yaw + mist(-.62, -.2, suave(u)); return { p: [o.x + Math.sin(a) * D, o.y + A * .42 + u * .3, o.z + Math.cos(a) * D], a: [o.x, o.y + A * .66, o.z], fov: 40 }; }, { ent: .2, sai: .42, foco: 1, em: o });
  },
  postura(e) { this.ef.onda(1, e.x, e.y, e.z, 3.4, .35, 'fff0b0', 1.6); this.ef.onda(0, e.x, e.e.y, e.z, 5, .6, 'ffd76a', 1.2); this.ef.jato(4, 24, e.x, e.y, e.z, { raio: .5, v0: 4, v1: 11, sobe: .6, t0: .6, t1: 1.3, s0: .07, s1: .18, cor: ['3a3550', 'ffd76a', '1c1a26'], g: 14, arr: .5, chao: e.e.y }); this.img.clareia(e.x, e.y, e.z, 0xffe0a0, 340, 5); this.fx.flash = .25; this.fx.ab = 1; this.cam.treme(.9); },
  oficialCaiu(e, b, h) {
    const c = e.of.cor, ch = e.of.chefe; this.fx.tinta = .16; this.fx.flash = .5; this.cam.treme(1.3); this.ef.feixe(e.x, e.y, e.z, ch ? 14 : 7, 30, ch ? 3 : 1.6, ch ? 'dff0ff' : c); this.ef.onda(0, e.x, e.y, e.z, ch ? 20 : 10, 1, c, 1.4); this.petalas(e.x, e.y + 1.4, e.z, ch ? 160 : 80, this.tom.esc.concat(this.tom.cla, c), 2.6, e.y); this.img.clareia(e.x, e.y + 2.4, e.z, 0xffffff, 520, 1.6);
    const o = e.e, A = e.of.alt, D = (A * 2.1 + 1) * (e.of.longo || 1); this.cam.cena(ch ? 4.6 : 1.9, u => { const a = Math.atan2(h.x - o.x, h.z - o.z) + .8 + u * .5; return { p: [o.x + Math.sin(a) * D, o.y + A * .5 + u * (ch ? 1.6 : .5), o.z + Math.cos(a) * D], a: [o.x, o.y + A * .5, o.z], fov: 42 }; }, { ent: .1, sai: .5, foco: 1, em: o });
  },
  copia(e) { for (let i = 0; i < 10; i++) this.ef.p(2, e.x + entre(-.4, .4), e.y + entre(-.8, .6), e.z + entre(-.4, .4), entre(-2, 2), entre(0, 1), entre(-2, 2), .8, entre(.5, .9), 'ff9ad8', 0, 2); this.petalas(e.x, e.y, e.z, 12, ['ff8ad0', 'ffd6ee'], 1.2); }, ilusao(e) { this.petalas(e.x, e.y + 1, e.z, 26, ['ff8ad0', 'ffd6ee', '2a1636'], 1.7); this.ef.onda(0, e.x, e.y, e.z, 5, .6, 'ff8ad0', 1.1); },
  fase(e, b, h) {
    this.fx.flash = .5; this.fx.tinta = .12; this.fx.ab = 1.6; this.cam.treme(1.6); this.ef.onda(0, e.x, e.y, e.z, 16, 1, this.tom.fase, 1.5); this.ef.feixe(e.x, e.y, e.z, 9, 28, 1.6, this.tom.fase); this.petalas(e.x, e.y + 1.4, e.z, 90, this.tom.esc.concat(this.tom.fase), 3, e.y); if (this.cen.dobrar && e.of.chefe) this.cen.dobrar();
    const o = b.ini.find(q => q.of === e.of && !q.copia) || e, A = e.of.alt, D = (A * 1.9 + 1) * (e.of.longo || 1); if (e.of.chefe) this.cam.cena(1.7, u => { const a = (o.yaw || 0) + .5 - u * .5; return { p: [o.x + Math.sin(a) * D, o.y + .7 + u * .4, o.z + Math.cos(a) * D], a: [o.x, o.y + A * .68, o.z], fov: 46 }; }, { ent: .16, sai: .4, foco: 1, em: o });
  },
  chamado(e) { this.ef.onda(0, e.x, e.y, e.z, 13, .8, 'ffb347', 1.1); this.cam.treme(.4); }, guardou(e) { this.ef.onda(1, e.e.x, e.e.y + 1.3, e.e.z, 1.6, .25, 'e8f0ff', 1); },
  prepara(e) { const o = e.e; if (e.g.pula) this.poeira(o.x, o.y, o.z, 1, 6); this.ef.onda(1, o.x, o.y + o.of.alt * .62, o.z, .9, .2, e.g.roxo ? 'c07bff' : 'ff5a48', 1.3); },
  batida(e) {
    const o = e.e, g = e.g, v = e.v, cor = g.roxo ? 'b06bff' : o.of.cor, a = g.anim && g.anim[0], r = Math.min(v.raio, 8), ef = this.ef; if (a && !v.eco && (o.x - v.x) ** 2 + (o.z - v.z) ** 2 < 60) ef.golpe({ x: o.x, y: o.y, z: o.z, yaw: o.yaw }, a.k === 'g' ? Object.assign({}, a, { v: 1 }) : a, a.k === 'p' ? v.raio : Math.min(v.raio, 7), cor, 1.5, o.of.alt / 1.9);
    if (v.f === 'alvo' || v.f === 'pulso' || v.f === 'anel') { ef.onda(0, v.x, v.y, v.z, v.raio * 1.08, .5, cor, 1.4); ef.onda(3, v.x, v.y, v.z, v.f === 'anel' ? v.raio * .9 : v.raio * .85, 1.8, cor, 1.3); this.poeira(v.x, v.y, v.z, v.raio * .8, 14); this.cam.treme(.8); this.img.clareia(v.x, v.y + 1.5, v.z, parseInt(cor, 16), 190, 5); }
    else if (v.f === 'salva') for (const [x, z] of v.pts) { const y = this.P.altura(x, z); ef.feixe(x, y, z, v.raio * 1.5, 8, .5, cor); ef.onda(0, x, y, z, v.raio * 1.1, .4, cor, 1.2); this.petalas(x, y + .4, z, 9, this.tom.esc.concat(cor), 1.5, y); }
    else if (v.f === 'linha') { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); for (let i = 1; i < v.raio / 1.7; i++) { const x = v.x + s * i * 1.7, z = v.z + c * i * 1.7, y = this.P.altura(x, z); ef.onda(3, x, y, z, v.medida * 1.7, 1.3, cor, 1); this.poeira(x, y, z, v.medida * .6, 2); if (i % 2) ef.jato(0, 5, x, y + .2, z, { dir: [0, 1, 0], abre: .5, v0: 4, v1: 10, t0: .2, t1: .5, s0: .03, s1: .05, cor, g: 18, arr: 1 }); } this.cam.treme(.55); }
    else if (v.f === 'cruz' || v.f === 'faixas') { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); if (v.f === 'cruz') for (let k = 0; k < 4; k++) { const a = v.yaw + k * PI / 2; for (let i = 1; i < 6; i++) ef.feixe(v.x + Math.sin(a) * i * v.raio / 6, v.y, v.z + Math.cos(a) * i * v.raio / 6, 2.2, 5, .45, cor); } else for (let q = -3; q < 4; q++) { const off = q * v.passoF - (v.desl || 0); if (Math.abs(off) > v.raio) continue; for (let i = -4; i < 5; i++) { const w = i * v.raio / 4.6, x = v.x + c * off + s * w, z = v.z - s * off + c * w; if (Math.hypot(x - v.x, z - v.z) < v.raio && rnd() < .8) ef.feixe(x, this.P.altura(x, z), z, 3.6, entre(5, 9), .55, cor); } } this.cam.treme(1); }
    else this.cam.treme(.3);
  },
  tentou(e) { this.ef.onda(1, e.x, e.y + 1, e.z, .6, .12, 'ff8a70', .5); }, flecha() {},
  pegou(e) { const c = e.k === 'dango' ? 'c8ffb0' : 'ffb14a'; this.ef.jato(5, e.k === 'dango' ? 12 : 3, e.x, e.y, e.z, { v0: .6, v1: 2.6, t0: .25, t1: .6, s0: .1, s1: .2, cor: c, g: -2 }); },
  cura(e, b, h) { for (let i = 0; i < 12; i++) { const a = rnd() * TAU; this.ef.p(5, h.x + Math.sin(a) * .7, h.y + rnd() * 1.4, h.z + Math.cos(a) * .7, 0, 1.6, 0, .7, .16, 'b8ffb0'); } },
  fonte(e, b, h) { this.ef.feixe(e.x, e.y, e.z, 6, 14, 1.4, 'a8f0ff'); this.ef.onda(0, e.x, e.y, e.z, 8, 1, '9fe8ff', 1.2); for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = entre(1, 4); this.ef.p(5, e.x + Math.sin(a) * r, e.y + rnd(), e.z + Math.cos(a) * r, 0, entre(1, 3), 0, 1.2, .18, 'c8f8ff'); } },
  capturada(e, b, h) {
    const y = this.P.altura(e.x, e.z), ef = this.ef, V = this.tom.vela; ef.feixe(e.x, y, e.z, 4.2, 42, 2.4, V[0]); ef.feixe(e.x, y, e.z, 1.3, 46, 2.8, V[1]); ef.onda(0, e.x, y, e.z, 9, .9, V[2], 1.5); this.img.clareia(e.x, y + 3.2, e.z, this.tom.luz, 460, .9); this.fx.flash = .3; this.cam.treme(.6); this.petalas(e.x, y + 2, e.z, 110, this.tom.cla, 2.8, y);
    for (let i = 0; i < 5; i++) this.mais(.2 + i * .16, () => this.petalas(e.x, y + 3, e.z, 30, this.tom.cla, 3.2, y));
    const a0 = Math.atan2(h.x - e.x, h.z - e.z); if (Math.hypot(h.x - e.x, h.z - e.z) < 34) { const va = this.cam.vao(e.x, e.z, a0 + .3, 14); this.cam.cena(2.5, u => { const a = va[0] + u * .3, d = va[1] * (.68 + u * .3); return { p: [e.x + Math.sin(a) * d, y + 2.4 + u * 4, e.z + Math.cos(a) * d], a: [e.x, y + 2.8 + u, e.z], fov: 54 }; }, { ent: .5, sai: .7, em: { x: e.x, y, z: e.z }, larg: 1.8 }); }
  },
  reforco(e, b, h) { this.petalas(h.x, h.y + 2, h.z, 30, this.tom.cla, 2); },
  selo() { for (const p of this.cen.portas) if (p.u.uSelo.value > .5 || p.d.sala === this.b.salaAtual) { const d = p.d; for (let i = 0; i < 26; i++) { const k = entre(-1, 1) * d.meia, x = d.x + d.nz * k, z = d.z - d.nx * k; this.ef.p(1, x, d.y + entre(.2, 4), z, d.nx * entre(-3, 1), entre(-1, 2), d.nz * entre(-3, 1), entre(1, 2), .1, um(this.tom.cla), 2, 1.6, d.y); } this.ef.onda(2, d.x, d.y + 2, d.z, 4, .8, '8fd0ff', 1.3, [d.nx, 0, d.nz]); } },
  abencoado(e, b, h) { const c = BT.BENCAOS[e.k].cor; this.ef.feixe(h.x, h.y, h.z, 4, 16, 1, c); this.ef.onda(0, h.x, h.y, h.z, 6, .8, c, 1.3); this.petalas(h.x, h.y + 1.2, h.z, 34, [c, 'ffffff'], 1.8, h.y); this.img.clareia(h.x, h.y + 2, h.z, parseInt(c, 16), 240, 2); },
  chamaCheia(e, b, h) { this.ef.feixe(h.x, h.y, h.z, 3, 10, .7, this.H.cor); this.ef.onda(0, h.x, h.y, h.z, 4, .6, this.H.cor, 1.3); },
  subir(e, b, h) { this.ef.feixe(h.x, h.y, h.z, 7, 40, 1.6, 'dff0ff'); this.fx.flash = .4; }
};
BT.PALCO_EV = EV;

/* ───────── Gestos de quem vive no Nexus ───────── */
const { p3 } = BT.POSE, PZ = BT.POSE, GESTO = {
  sorna: (p, n) => {
    const a = n.bigorna, sen = Math.sin(a.yaw), cos = Math.cos(a.yaw);
    const dx = a.x - n.x, dz = a.z - n.z;
    let u0 = 1;
    return (P, t, B) => {
      const u = t * .72 % 1, esc = B.m.esc;
      const bateu = u >= .65 && u0 < .65;
      // A face quente está em (+.158, .52, 0) no osso 13. No contato ela fica horizontal.
      const k = bateu ? 0 : u < .55 ? suave(u / .55) : u < .65 ? 1 - Math.pow((u - .55) / .1, 2)
        : u > .69 && u < .84 ? .077 * Math.sin((u - .69) / .15 * Math.PI) ** 2 : 0;
      const ang = k * 1.66;
      p3(P, PZ.GR, [(dx * cos - dz * sen) / esc, (a.y - n.y) / esc + .158 + .48 * k, (dx * sen + dz * cos) / esc - .52 - .17 * k]);
      p3(P, PZ.DR, [0, Math.sin(ang), Math.cos(ang)]);
      p3(P, PZ.ER, [0, -Math.cos(ang), Math.sin(ang)]);
      P[PZ.CP] = .28 - k * .22; P[PZ.HP] = .16;
      if (bateu) {
        p.ef.jato(0, 14, a.x, a.y + .015, a.z, { dir: [0, 1, 0], abre: .75, v0: 2, v1: 7, t0: .2, t1: .5, s0: .015, s1: .03, cor: ['ffb347', 'ffe0a0'], g: 14, arr: 1, i: 1.6 });
        if (BT.acentos && BT.acentoEvento) BT.acentoEvento(p, { t:'forja', x:a.x, y:a.y, z:a.z });
        p.som({ t: 'forja', x: a.x, z: a.z });
      }
      u0 = u;
      return true; // gesto já interpolado, com um quadro de contato mesmo em baixa frequência
    };
  },
  // O cajado vira batuta, e de tempos em tempos vem a mesura.
  bardo: () => (P, t) => {
    const b = t * 2.4, u = t % 14, m = u > 11 ? suave(lim((u - 11) / .5, 0, 1)) * suave(lim((13.8 - u) / .6, 0, 1)) : 0, k = 1 - m, s = Math.sin(b), v = Math.abs(Math.cos(b));
    P[PZ.GR] += s * .045 * k; P[PZ.GR + 1] += (.07 + v * .06) * k - .04 * m; P[PZ.GR + 2] += .05 * k; P[PZ.DR] += s * .2 * k - .25 * m; P[PZ.DR + 2] += .1 * k;
    P[PZ.GL] = mist(P[PZ.GL], .07, m); P[PZ.GL + 1] = mist(P[PZ.GL + 1] + v * .03, .86, m); P[PZ.GL + 2] = mist(P[PZ.GL + 2] + .06, .2, m);
    P[PZ.CP] = .5 * m; P[PZ.QP] = .12 * m; P[PZ.HP] = .02 + .24 * m; P[PZ.HR] = Math.sin(b * .5) * .09 * k; P[PZ.HT] = Math.sin(t * .37) * .2 * k; P[PZ.CR] = Math.sin(b * .5) * .035 * k; P[PZ.CT] = Math.sin(t * .37) * .1 * k;
  },
  // Inclina a cabeça e, às vezes, ergue o cajado. No rito, a gota vai ao alto, na direção das velas.
  elfa: p => { let k = 0; return (P, t) => {
    k += ((p.rito || 0) - k) * .08; const u = t % 12, a = u > 8.4 ? suave(lim((u - 8.4) / .7, 0, 1)) * suave(lim((11.6 - u) / .8, 0, 1)) : 0, e = Math.max(k, a * .45), y = P[PZ.GR + 1];
    P[PZ.GR] = mist(P[PZ.GR], -.3, e); P[PZ.GR + 1] = mist(y, 1.2, e) + Math.sin(t * 1.1) * .008; P[PZ.GR + 2] = mist(P[PZ.GR + 2], .27, e); P[PZ.DR] = mist(P[PZ.DR], -.05, a * .5) + .4 * k; P[PZ.DR + 2] = mist(P[PZ.DR + 2], .12, e);
    P[PZ.GL] = mist(P[PZ.GL], .42, e); P[PZ.GL + 1] = mist(P[PZ.GL + 1], .84, e); P[PZ.GL + 2] = mist(P[PZ.GL + 2], .2, e);
    P[PZ.HR] = mist(Math.sin(t * .42) * .13, .1, k); P[PZ.HT] = mist(Math.sin(t * .29) * .24, .45, k); P[PZ.HP] = mist(Math.sin(t * .5) * .03, -.14, k); P[PZ.CT] = mist(Math.sin(t * .29) * .06, .16, k); P[PZ.CR] = Math.sin(t * .42) * .02;
  }; },
  tabatha: () => (P, t) => { P[PZ.GR] += Math.sin(t * .8) * .012; P[PZ.GR + 1] += Math.sin(t * 1.1) * .012; P[PZ.HP] = .09 + Math.sin(t * .6) * .03; P[PZ.HT] = Math.sin(t * .37) * .2; }
};
// Fogo que anda com a pessoa: osso, lugar, tamanho e quanto cresce durante o rito.
const PAVIO = { tabatha: [13, 0, .625, .13, 0], elfa: [16, -.017, .615, .1, 1.2] };
})(typeof window !== 'undefined' ? window : globalThis);
