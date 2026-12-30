// Batalha: as regras da luta, sem tela. Recebe comandos, devolve posições e uma lista de acontecimentos.
// No Roblox isto roda no servidor; o que é desenho, som e tela escuta só os acontecimentos (this.ev).
(function (G) {
'use strict';
const BT = G.BT, { lim, mist, suave, volta, segue, gira, Sorte } = BT, sd = BT.geo.sd, PI = Math.PI, RAD = PI / 180;

BT.novaCorrida = function (perfil, heroi, grau, semente, andar, exp) {
  const h = BT.HEROIS[heroi], m = perfil.melhorias || {}, bo = BT.bonus(perfil, heroi), povo = BT.povoDe(perfil, heroi), peca = BT.armaDe(perfil, heroi), arma = peca ? BT.ARMAS[peca].base : null; // a luta só conhece o desenho da arma
  const max = Math.round(h.hp * (1 + .12 * (m.vida || 0)) * (1 + bo.vida));
  return {
    povo, arma, peca, forte: 1 + bo.dano, exp: BT.EXPEDICOES[exp] ? exp : 'tsunari',
    semente, grau, andar: andar || 0, heroi, hp: max, max, chama: 45 + 45 * (m.chama || 0), chamaMax: 200, bencaos: {}, m,
    ko: 0, tempo: 0, cadeiaMax: 0, dano: 0, missoes: 0, brasas: 0, oficiais: 0, silabas: [], reviver: m.volta ? 1 : 0, salas: 0, venceu: false, suzume: false
  };
};

const novo = o => Object.assign({ vivo: true, t: 0, flash: 0, lento: 0, vx: 0, vz: 0, vy: 0, yaw: 0, cd: 0, passo: 0, fi: 0, some: 0, gx: 0, gz: 0, gira: 0 }, o);

// Quem luta voando (o dragão): acima de m metros a lâmina não alcança. Salto comum de oficial não conta.
const voa = (e, m) => !!e.modo && e.alto > m;
const longe_ = q => !!q.longe, vt = q => q.tiro ? q.tiro.v : 17;

BT.Batalha = class {
  constructor(run, plano) {
    this.run = run; this.P = plano; this.H = BT.HEROIS[run.heroi]; this.grau = BT.GRAUS[run.grau];
    this.ex = plano.ex || BT.EXPEDICOES.tsunari; this.pp = this.ex.papel; this.cfg = plano.cfg || { vida: 1, mistura: { lanca: 1 }, aoi: 0 };
    this.S = new Sorte(run.semente * 31 + plano.andar * 977 + 7);
    this.ini = []; this.ali = []; this.proj = []; this.avisos = []; this.itens = []; this.zonas = []; this.depois = []; this.mis = []; this.ev = [];
    this.ids = 0; this.t = 0; this.parada = 0; this.lentaT = 0; this.lenta = 1; this.cadeia = 0; this.cadeiaT = 0; this.acertos = 0; this.acesas = 0; this.tambores = 0;
    this.limite = 78; this.fim = null; this.salaAtual = -1; this.tCam = 0; this.nexus = plano.andar < 0;
    // O povo dá a sexta habilidade; a arma sorteada dá força e um efeito.
    this.hab = BT.POVOS[run.povo].hab; this.arma = run.arma; this.va = run.arma ? BT.ACOS[run.arma].v : 0;
    this.ritmo = this.arma === 'ligeira' ? 1 + this.va : 1; this.fogos = []; this.nDobra = this.nTrovao = 0;
    const i = plano.inicio;
    this.her = novo({ x: i.x, z: i.z, y: plano.altura(i.x, i.z), yaw: i.yaw, r: .45, hp: run.hp, max: run.max, ac: null, n: 0, nT: 0, cargas: 2, cT: 0, inv: 0, gua: false, guaT: 9, cds: [0, 0, 0], cdP: 0, furia: 0, pedra: 0, pedraT: 0, ar: false, alto: 0, fila: null, sede: 0, trava: null, ferT: 0, vel: 0, incl: 0 });
    if (this.nexus) for (const [x, z] of [[-9.5, 11.5], [-6.6, 13.2], [-12.4, 10.4]]) this.palha(x, z);
    if (plano.cruz) this.prepararCruz();
    if (plano.cai) { const h = this.her; h.ar = true; h.y += 22; h.vy = -2; h.inv = 1.3; }
    this.tropaLados = [];
    if (run.suzume && !this.nexus) this.suzume(i.x - 1.5, i.z + 1);
  }
  e(t, o) { o = o || {}; o.t = t; this.ev.push(o); return o; }
  drena() { const v = this.ev; this.ev = []; return v; }
  mais(t, f) { this.depois.push({ t, f }); }
  b(k) { return this.run.bencaos[k]; }
  sala(e) { return this.P.salas[e.sala]; }

  /* ───────── Tempo ───────── */
  passo(dtr, en) {
    if (this.pausa) return;
    dtr = Math.min(dtr, .05);
    let dt = dtr;
    if (this.parada > 0) { this.parada -= dtr; dt *= .05; }
    if (this.lentaT > 0) { this.lentaT -= dtr; dt *= this.lenta; }
    const h = this.her, cena = h.ac && h.ac.d.corteCena && h.ac.t < h.ac.d.corteCena;
    if (!this.nexus && !this.fim) this.run.tempo += dtr;
    this.t += dt;
    this.heroi(dt, en); if (this.cruz) this.acidoDaCruz(dt);
    const dm = cena ? 0 : dt;
    if (dm > 0) {
      this.organizar(dt);
      for (const e of this.ini) e.of ? this.oficial(e, dm) : this.tropa(e, dm);
      for (const e of this.ali) this.aliado(e, dm);
      this.separar(dm);
      this.voos(dm); this.zona(dm); if (this.fogos.length) this.raposas(dm); this.coisas(dm); this.salas(dm); this.missoes(dm);
      for (let i = this.depois.length - 1; i >= 0; i--) { const q = this.depois[i]; q.t -= dm; if (q.t <= 0) { this.depois.splice(i, 1); q.f(); } }
      if (this.cadeiaT > 0 && (this.cadeiaT -= dm) <= 0) { if (this.cadeia > 20) this.e('fimCadeia', { n: this.cadeia }); this.cadeia = 0; }
    }
    this.ini = this.ini.filter(e => !e.fora); this.ali = this.ali.filter(e => !e.fora);
    this.run.hp = h.hp;
  }
  freia(s) { this.parada = Math.max(this.parada, s); }
  devagar(k, s) { this.lenta = k; this.lentaT = Math.max(this.lentaT, s); }

  /* ───────── Herói ───────── */
  heroi(dt, en) {
    const h = this.her, H = this.H, P = this.P, b = this.run.bencaos;
    h.inv = Math.max(0, h.inv - dt); if (h.corro > 0) h.corro -= dt; h.flash = Math.max(0, h.flash - dt * 5); h.sede = Math.max(0, h.sede - dt);
    for (let i = 0; i < 3; i++) h.cds[i] = Math.max(0, h.cds[i] - dt * (b.pressa ? 1.43 : 1));
    h.cdP = Math.max(0, h.cdP - dt * (b.pressa ? 1.43 : 1)); h.furia = Math.max(0, h.furia - dt); if (h.pedraT > 0 && (h.pedraT -= dt) <= 0) this.fimPedra();
    const maxC = 2 + (b.vento ? 1 : 0);
    if (h.cargas < maxC) { h.cT += dt * (this.arma === 'gato' ? 1 + this.va : 1) / (.95 * (1 - .15 * (this.run.m.folego || 0))); if (h.cT >= 1) { h.cargas++; h.cT = 0; } } else h.cT = 0;
    if (h.morto) { h.t += dt; h.vx *= .9; h.vz *= .9; return; }
    if (en.esq) h.fila = { a: 'esq', t: .2 }; else if (en.tec) h.fila = { a: 'tec', k: en.tec, t: .3 }; else if (en.forte) h.fila = { a: 'forte', t: .3 }; else if (en.atq) h.fila = { a: 'atq', t: .26 }; else if (en.pula) h.fila = { a: 'pula', t: .16 };
    if (h.fila && (h.fila.t -= dt) <= 0) h.fila = null;
    if (!h.fila && en.atqS && (!h.ac || h.ac.k === 'n')) h.fila = { a: 'atq', t: .02 };
    if (h.trava && (!h.trava.vivo || Math.hypot(h.trava.x - h.x, h.trava.z - h.z) > (this.cruz ? 46 : 26))) h.trava = null;
    if (en.trava) h.trava = h.trava ? null : this.alvoTrava();
    const ml = Math.hypot(en.mx, en.mz), mx = ml > .1 ? en.mx / ml : 0, mz = ml > .1 ? en.mz / ml : 0;
    h.nT = Math.max(0, h.nT - dt); if (h.nT <= 0 && !h.ac) h.n = 0;
    if (h.ferT > 0) { h.ferT -= dt; h.vx = segue(h.vx, 0, 7, dt); h.vz = segue(h.vz, 0, 7, dt); this.anda(dt); if (h.fila && h.fila.a === 'esq' && h.ferT < .2) this.esquiva(mx, mz); return; }
    // Guarda: o começo é a janela de aparar.
    const podeG = !h.ar && (!h.ac || h.ac.k === 'n' && h.ac.i0 > 0);
    if (en.gua && podeG) { if (!h.gua) { h.gua = true; h.guaT = 0; h.ac = null; this.e('guarda'); } h.guaT += dt; } else h.gua = false;
    this.comandos(mx, mz);
    const a = h.ac;
    if (a) this.agir(a, dt, mx, mz);
    else {
      const v = H.vel * (b.vento ? 1.12 : 1) * (h.gua ? .34 : 1);
      h.vx = segue(h.vx, mx * v, h.ar ? 5 : 15, dt); h.vz = segue(h.vz, mz * v, h.ar ? 5 : 15, dt);
      if (h.gua || h.trava && ml < .1) { const am = h.gua && this.cruz && this.ameaca(), q = am || h.trava || this.perto(h.x, h.z, 7); if (q) h.yaw = gira(h.yaw, Math.atan2(q.x - h.x, q.z - h.z), am ? 26 : 14, dt); else if (ml > .1) h.yaw = gira(h.yaw, Math.atan2(mx, mz), 10, dt); }
      else if (ml > .1) { const y0 = h.yaw; h.yaw = gira(h.yaw, Math.atan2(mx, mz), 13, dt); h.incl = segue(h.incl, lim(volta(h.yaw - y0) / Math.max(dt, .001) * .06, -.4, .4), 10, dt); } else h.incl = segue(h.incl, 0, 10, dt);
    }
    this.anda(dt);
  }
  anda(dt) {
    const h = this.her, P = this.P;
    // Investidas andam em pedaços curtos para não pular paredes nem portas.
    const n = Math.ceil(Math.hypot(h.vx, h.vz) * dt / .3) || 1, a = h.ac, beira = this.cruz && this.cruz.nivel > .5 && a && a.k !== 'esq' && !(a.cruza && a.t < a.cruza) && !h.ar && h.alto < .35;
    // Com ácido em volta, golpe nenhum leva para fora da plataforma: só andando, pulando ou levando pancada.
    for (let i = 0; i < n; i++) { const px = h.x, pz = h.z; h.x += h.vx * dt / n; h.z += h.vz * dt / n; P.resolver(h, h.r); if (beira && this.noAcido(h.x, h.z) && !this.noAcido(px, pz)) { h.x = px; h.z = pz; break; } }
    const g = P.altura(h.x, h.z);
    if (h.ar) {
      h.vy -= 27 * dt; h.y += h.vy * dt;
      if (h.y <= g && h.vy < 0) { h.y = g; h.ar = false; h.vy = 0; if (h.ac && h.ac.k === 'ar') this.pousar(); else this.e('pouso', { x: h.x, y: g, z: h.z }); }
    } else h.y = segue(h.y, a && a.cruza && a.t < a.cruza ? Math.max(g, a.y0) : g, 18, dt);
    const v = Math.hypot(h.vx, h.vz); h.vel = v; h.passo += v * dt;
  }
  comandos(mx, mz) {
    const h = this.her, H = this.H, f = h.fila, a = h.ac;
    if (!f) return;
    if (a && (a.k === 'esp' || a.k === 'ar')) return;
    if (f.a === 'esq') { if (h.cargas > 0 && !(a && a.k === 'esq' && a.t < .16)) { h.fila = null; this.esquiva(mx, mz); } return; }
    if (h.ar) { if (f.a === 'atq' || f.a === 'forte') { h.fila = null; h.vy = -25; this.agora(H.ar, 'ar', mx, mz); this.e('golpe', { k: 'ar', d: H.ar }); } return; }
    if (f.a === 'pula') { if (!a || a.t >= a.d.corta) { h.fila = null; h.ac = null; h.ar = true; h.vy = 9.6; h.gua = false; this.e('pulo', { x: h.x, y: h.y, z: h.z }); } return; }
    const solta = !a || a.t >= a.d.corta;
    if (f.a === 'tec') {
      if (!solta && !(a.k === 'n' && a.i0 > 0)) return;
      h.fila = null;
      if (f.k === 4) {
        if (this.run.chama < 100) { this.e('semChama'); return; }
        this.run.chama -= 100; h.inv = H.esp.inv; h.gua = false; this.agora(H.esp, 'esp', mx, mz); this.e('especial', { d: H.esp }); return;
      }
      if (f.k === 5) {
        const d = this.hab; if (h.cdP > 0) { this.e('recarga', { i: 4 }); return; }
        h.cdP = d.cd; h.gua = false; this.agora(d, 'povo', mx, mz); if (d.inv) h.inv = Math.max(h.inv, d.inv); this.e('golpe', { k: 'povo', d }); return;
      }
      const d = H.tec[f.k - 1];
      if (h.cds[f.k - 1] > 0) { this.e('recarga', { i: f.k - 1 }); return; }
      h.cds[f.k - 1] = d.cd; h.gua = false; this.agora(d, 'tec', mx, mz); h.ac.slot = f.k - 1;
      if (d.inv) h.inv = Math.max(h.inv, d.inv);
      this.e('golpe', { k: 'tec', d, i: f.k - 1 }); return;
    }
    if (!solta) return;
    h.gua = false;
    if (f.a === 'atq') {
      h.fila = null;
      const i = h.n % H.n.length; h.n = i + 1; this.agora(H.n[i], 'n', mx, mz); h.ac.i = i; this.e('golpe', { k: 'n', d: H.n[i], i });
    } else if (f.a === 'forte') {
      h.fila = null;
      const i = Math.min(h.n, 4), d = H.f[i]; h.n = 0; this.agora(d, 'f', mx, mz); h.ac.i = i;
      if (d.inv) h.inv = Math.max(h.inv, d.inv);
      this.e('golpe', { k: 'f', d, i });
    }
  }
  // Mira de ajuda: o alvo é quem está para onde você aponta; senão, o mais próximo.
  mirar(mx, mz, alc, alto) {
    const h = this.her;
    if (h.trava && (alto || !voa(h.trava, 2.6))) return h.trava;
    const yaw = mx || mz ? Math.atan2(mx, mz) : h.yaw; let m = 1e9, q = null;
    for (const e of this.alvos()) {
      const dx = e.x - h.x, dz = e.z - h.z, d = Math.hypot(dx, dz) - e.r;
      if (d > alc || !alto && voa(e, 2.6)) continue;
      const g = Math.abs(volta(Math.atan2(dx, dz) - yaw)), v = d + g * (mx || mz ? 3.4 : 1.5) - (e.of ? 1.2 : 0);
      if (g < 1.9 && v < m || d < 1.4 && v < m) { m = v; q = e; }
    }
    return q;
  }
  *alvos() {
    for (const e of this.ini) if (e.vivo && e.est !== 'nasce' && e.est !== 'voo' && e.est !== 'caido') yield e;
    const s = this.P.salas[this.salaAtual];
    if (s && s.tambores) for (const t of s.tambores) if (t.hp > 0) yield t;
  }
  alvoTrava() { const h = this.her; let m = 1e9, q = null; for (const e of this.ini) if (e.vivo && e.est !== 'palha') { const d = Math.hypot(e.x - h.x, e.z - h.z) - (e.of ? 14 : 0); if (d < m && d < 22) { m = d; q = e; } } return q; }
  perto(x, z, r) { let m = r * r, q = null; for (const e of this.ini) if (e.vivo && e.est !== 'nasce') { const d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < m) { m = d; q = e; } } return q; }
  agora(d, k, mx, mz) {
    const h = this.her, alvo = k === 'esq' ? null : this.mirar(mx, mz, d.salto ? d.salto[2] + 2 : k === 'n' ? 5.4 : 7.5, this.cruz && (d.salto || d.chama || d.hit && d.hit.some(q => q.f === 'proj')));
    if (alvo) h.yaw = Math.atan2(alvo.x - h.x, alvo.z - h.z); else if (mx || mz) h.yaw = Math.atan2(mx, mz);
    const ac = { d, k, t: 0, i0: 0, yaw: h.yaw, alvo, vai: 0, i: 0, lista: new Set(), ini: { x: h.x, z: h.z } };
    if (d.passo) {
      let v = d.passo[2];
      if (alvo && v > 0 && v < 3.6) v = lim(Math.hypot(alvo.x - h.x, alvo.z - h.z) - alvo.r - 1.35, 0, v + (k === 'n' ? 2.4 : 1.6));
      if (d.chifres && alvo && alvo.of) v = lim(Math.hypot(alvo.x - h.x, alvo.z - h.z) - alvo.r - .4, 1.5, v);
      ac.vai = v;
    }
    if (d.salto) { const q = alvo ? Math.hypot(alvo.x - h.x, alvo.z - h.z) - .6 : 6; ac.vai = lim(q, 0, d.salto[2]); }
    h.ac = ac; h.nT = 0; if (this.cruz && k !== 'esq') this.ajeitar(ac, ac.vai > 4 ? 2.6 : 0);
    if (k !== 'esq') { h.vx *= .3; h.vz *= .3; }
    return ac;
  }
  agir(a, dt, mx, mz) {
    const h = this.her, d = a.d, t0 = a.t; a.t += a.k === 'n' ? dt * this.ritmo : dt;
    if (d.mira) { const q = mx || mz ? Math.atan2(mx, mz) : a.alvo && a.alvo.vivo ? Math.atan2(a.alvo.x - h.x, a.alvo.z - h.z) : a.yaw; a.yaw = h.yaw = gira(h.yaw, q, 4.5, dt); }
    let v = 0;
    if (d.passo && a.t > d.passo[0] && t0 < d.passo[1]) v = a.vai / (d.passo[1] - d.passo[0]);
    if (d.salto && a.t > d.salto[0] && t0 < d.salto[1]) v = a.vai / (d.salto[1] - d.salto[0]);
    h.vx = Math.sin(a.yaw) * v; h.vz = Math.cos(a.yaw) * v;
    if (d.anda) { h.vx += mx * this.H.vel * d.anda; h.vz += mz * this.H.vel * d.anda; }
    else if (a.k === 'n' && (mx || mz)) a.yaw = h.yaw = gira(h.yaw, a.alvo && a.alvo.vivo ? Math.atan2(a.alvo.x - h.x, a.alvo.z - h.z) : Math.atan2(mx, mz), a.i0 ? 0 : 5, dt);
    const s = d.salto || d.alto;
    h.alto = s ? (d.salto ? s[3] : s[2]) * (t => t > 0 && t < 1 ? 4 * t * (1 - t) : 0)((a.t - s[0]) / (s[1] - s[0])) : 0;
    if (a.k === 'esq') { if (a.t >= d.dur) { h.ac = null; } return; }
    while (a.i0 < d.hit?.length && a.t >= d.hit[a.i0].t) { this.golpear(d.hit[a.i0], a); a.i0++; }
    if (d.chama && !a.cham && a.t >= d.chama.t) { a.cham = 1; this.chamar(d.chama, a); }
    if (d.rastro && v > 0) { a.rt = (a.rt || 0) - dt; if (a.rt <= 0) { a.rt = .045; this.zonas.push({ t: 1.5, x: h.x, z: h.z, y: h.y, r: 1.7, d: .4, tk: 0, k: 'fogo' }); this.e('chamas', { x: h.x, y: h.y, z: h.z, r: 1.5, dur: 1.5 }); } }
    if (a.k !== 'ar' && a.t >= d.dur) { h.ac = null; h.alto = 0; if (a.k === 'n') h.nT = .5; else h.n = 0; }
  }
  pousar() {
    const h = this.her, a = h.ac, d = this.H.ar.pouso;
    this.golpear(d, a); h.ac = { d: { dur: .34, corta: .2, seg: [], hit: [], pousou: 1 }, k: 'f', t: 0, i0: 0, yaw: h.yaw, lista: new Set() };
    this.e('impacto', { x: h.x, y: h.y, z: h.z, r: d.r, forca: d.treme || .5, gelo: d.gelo });
  }
  esquiva(mx, mz) {
    const h = this.her, yaw = mx || mz ? Math.atan2(mx, mz) : h.yaw;
    h.cargas--; h.ferT = 0; h.gua = false; h.alto = 0;
    if (this.b('rastro')) { const x = h.x, z = h.z, y = h.y; this.mais(.16, () => { this.explodir(x, z, 3.6, 1.5, { e: 7, s: 5, fogo: 1 }); }); }
    const ac = this.agora({ dur: .36, corta: .2, passo: [0, .25, 6.4], seg: [] }, 'esq', mx, mz);
    ac.yaw = h.yaw = yaw; h.inv = Math.max(h.inv, .3); h.n = 0; if (this.cruz) this.ajeitar(ac, 3.4);
    this.e('esquiva', { x: h.x, y: h.y, z: h.z, yaw });
  }

  /* ───────── Acertos ───────── */
  forca(a) { const b = this.run.bencaos, p = a && a.k !== 'n'; return this.H.forca * (1 + .08 * (this.run.m.fio || 0)) * (this.arma ? 1 + BT.ACOS[this.arma].forca : 1) * (this.her.furia > 0 ? 1 + this.furiaK : 1) * (p && b.pesada ? 1.35 : 1) * this.run.forte; }
  golpear(d, a) {
    const h = this.her, b = this.run.bencaos, pes = a.k !== 'n', yaw = (a.yaw || 0) + (d.ang || 0) * RAD, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const k = (pes && b.pesada ? 1.2 : 1) * (a.k === 'f' && this.arma === 'bocarra' ? 1 + this.va : 1);
    if (d.f === 'proj') { this.atirar(d, yaw, a); return; }
    const x = h.x + fx * (d.fr || 0), z = h.z + fz * (d.fr || 0);
    const n = this.area(d, x, z, fx, fz, k, this.forca(a) * d.d, pes, a);
    if (n) {
      this.freia(pes ? lim(.035 + n * .004, 0, .085) * (d.d < 1 ? .5 : 1) : lim(.016 + n * .003, 0, .045));
      if (a.d.devolve && a.slot != null && this.ultimoKo === this.t) h.cds[a.slot] *= a.d.devolve;
    }
    if (d.dreno && n) { if (a.dre == null) a.dre = a.d.dreno; const v = Math.min(n * d.dreno, a.dre); a.dre -= v; if (v > 0) this.curar(v, true); }
    if (d.chao) { a.nc = (a.nc || 0) + 1; const q = .8 + a.nc * 2.2; this.queimar(h.x + fx * q, h.z + fz * q, 1.9, .4, 2.6); }
    this.efeitoDaArma(d, a, n, x, z, fx, fz, yaw);
    if (d.treme || d.vis || d.fogo) this.e('impacto', { x, y: h.y, z, yaw, r: d.r * k, l: d.l, forca: d.treme || .3, vis: d.vis, fogo: d.fogo, gelo: d.gelo, f: d.f });
    // Bênçãos presas ao golpe
    if (a.k === 'n' && a.i === this.H.n.length - 1 && b.brasa && a.i0 === a.d.hit.length - 1) { const px = h.x + fx * 2, pz = h.z + fz * 2; this.mais(.05, () => this.explodir(px, pz, 4.2, 1.8, { e: 9, s: 7, fogo: 1 })); }
    if (a.k === 'f' && b.lua && a.i0 === 0) this.atirar({ v: 24, alc: 14, l: 2.4, d: 1, e: 6, s: 2.5, q: 5, vis: 'lua' }, a.yaw, a);
    if (a.k === 'esp' && b.duas && a.i0 === a.d.hit.length - 1) { const dd = Object.assign({}, a.d.hit.reduce((m, q) => q.d > m.d ? q : m)); this.mais(.45, () => { a.k = 'eco'; this.golpear(dd, a); this.freia(.06); }); }
  }
  // Armas sorteadas que respondem ao golpe: a Dobra repete o corte e a Brasa deixa fogo no chão.
  efeitoDaArma(d, a, n, x, z, fx, fz, yaw) {
    if (this.arma === 'dobra' && n && a.k === 'n' && !a.dob) {
      a.dob = 1; if (++this.nDobra % 5) return;
      const h = this.her; this.mais(.2, () => { this.e('dobra', { x: h.x, y: h.y, z: h.z, yaw }); this.area({ f: 'arco', r: (d.r || 3.6) * 1.2, m: 110, e: 5, s: 2, q: 5 }, h.x, h.z, fx, fz, 1, this.forca() * this.va, true, a); this.freia(.03); });
    }
    if (this.arma === 'brasa' && a.k === 'f' && a.i0 === a.d.hit.length - 1) { const q = d.fr ? 0 : Math.min(2.4, (d.r || 3) * .5); this.queimar(x + fx * q, z + fz * q, 2.4, this.va, 3); }
  }
  queimar(x, z, r, d, t) { const y = this.P.altura(x, z); this.zonas.push({ t, x, z, y, r, d, tk: .1, k: 'fogo' }); this.e('chamas', { x, y, z, r, dur: t }); }
  // Testa uma área contra todos. Devolve quantos foram atingidos.
  area(d, x, z, fx, fz, k, dano, pes, a) {
    let n = 0;
    const r = (d.r || 0) * k, l = (d.l || 1) * k, cm = Math.cos((d.m || 180) * RAD), h = this.her;
    const toca = (o, R) => {
      const dx = o.x - x, dz = o.z - z, q = Math.hypot(dx, dz);
      if (d.f === 'linha') { const p = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); return p > -.8 - R && p < r + R && s < l + R ? q : -1; }
      if (q > r + R) return -1;
      if (d.f === 'arco' && q > .9 && (dx * fx + dz * fz) / q < cm - R / Math.max(q, 1) * .5) return -1;
      return q;
    };
    for (const e of this.ini) {
      if (!e.vivo || e.est === 'nasce' || e.imune > 0 || (this.cruz ? BT.noAlto(e, h.y + h.alto) : Math.abs(e.y - h.y) > 3.4)) continue;
      const q = toca(e, e.r); if (q < 0) continue;
      let kx = e.x - h.x, kz = e.z - h.z, m = Math.hypot(kx, kz) || 1; kx /= m; kz /= m;
      if (d.f === 'linha' && d.e > 0) { const s = Math.sign((e.x - x) * fz - (e.z - z) * fx) || 1; kx = fx * .8 + fz * s * .6; kz = fz * .8 - fx * s * .6; }
      const emp = d.puxa ? -Math.min(-d.e, m * 4.6) * (d.puxa > 1 ? 1 : 1) : d.e;
      this.acertar(e, dano, kx, kz, emp, d.s || 0, d.q || (pes ? 6 : 2), { pes, gelo: d.gelo, tonto: d.tonto, segura: d.segura, puxa: d.puxa });
      n++;
    }
    const s = this.P.salas[this.salaAtual] || this.P.salas[0];
    if (s.tambores) for (const t of s.tambores) if (t.hp > 0 && toca(t, t.r) >= 0) { this.baterTambor(s, t, dano); n++; }
    for (const q of s.quebra) if (q.vivo && toca(q, q.r) >= 0) this.quebrar(q, s);
    for (const p of this.proj) if (p.ini && !p.fora && toca(p, .5) >= 0) { p.fora = true; this.e('apagou', { x: p.x, y: p.y, z: p.z }); }
    return n;
  }
  explodir(x, z, r, d, o) {
    const y = this.P.altura(x, z);
    this.e('impacto', { x, y, z, r, forca: .35, fogo: o.fogo, gelo: o.gelo, vis: o.vis });
    for (const e of this.ini) {
      if (!e.vivo || e.est === 'nasce' || e.imune > 0 || voa(e, 2.6) && !o.ceu) continue;
      const dx = e.x - x, dz = e.z - z, q = Math.hypot(dx, dz) || 1; if (q > r + e.r) continue;
      this.acertar(e, this.forca() * d, dx / q, dz / q, o.e || 4, o.s || 0, o.q || 4, { pes: true, gelo: o.gelo, eco: 1, cadeia: o.cadeia });
    }
    const s = this.P.salas[this.salaAtual];
    if (s) { for (const q of s.quebra) if (q.vivo && Math.hypot(q.x - x, q.z - z) < r) this.quebrar(q, s); if (s.tambores) for (const t of s.tambores) if (t.hp > 0 && Math.hypot(t.x - x, t.z - z) < r + 1) this.baterTambor(s, t, this.forca() * d); }
  }
  acertar(e, dano, kx, kz, emp, sobe, q, o) {
    const h = this.her, b = this.run.bencaos, run = this.run;
    if (e.lento > 0 && b.gelo) dano *= 1.2;
    o.frio = e.lento > 0; if (e.of && this.arma === 'quebra') dano *= 1 + this.va;
    if (o.gelo || b.gelo || this.arma === 'inverno' || this.arma === 'sereno' && !o.eco && this.S.n() < this.va) e.lento = Math.max(e.lento, o.gelo > 1 ? 3.5 : 2.2);
    let bloq = false;
    if (e.escudo > 0 && e.est !== 'tonto' && (h.x - e.x) * Math.sin(e.yaw) + (h.z - e.z) * Math.cos(e.yaw) > 0) {
      if (o.pes) { e.escudo = 0; e.est = 'tonto'; e.t = 0; e.tt = 1.3; e.ataca = false; dano *= .7; emp *= .5; sobe = 0; this.e('escudo', { x: e.x, y: e.y + 1, z: e.z }); } else { dano *= .12; bloq = true; }
    }
    if (e.of) {
      if (e.est === 'entra' || e.est === 'cai') return;
      if (e.est === 'guarda') {
        if (o.pes) { q *= 2.2; e.est = 'anda'; e.t = 0; } else {
          dano *= .1; bloq = true; e.batidas = (e.batidas || 0) + 1;
          if (e.batidas > 4) { e.batidas = 0; e.est = 'anda'; e.prox = e.of.golpes.find(g => g.id === 'um') || e.of.golpes[0]; e.pronto = 0; }
        }
      }
      if (e.of.muralha && (e.est === 'anda' || e.est === 'carrega')) { // o escudo segura a frente; as costas ficam abertas
        if ((h.x - e.x) * Math.sin(e.yaw) + (h.z - e.z) * Math.cos(e.yaw) > 0) { if (o.pes) { dano *= .55; q *= 1.7; } else { dano *= .22; bloq = true; } } else dano *= 1.3;
      }
      if (e.est === 'quebrado') dano *= 1.75;
      else { e.post -= q * (e.est === 'recupera' ? 1.5 : 1) * (e.modo && e.modo !== 'chao' ? .6 : 1); if (e.post <= 0) this.quebrarPostura(e); }
      if (e.copia) dano = Math.max(dano, 40);
    }
    if (e.est === 'palha') { e.flash = 1; e.bal = 1; e.balX = kx; e.balZ = kz; this.e('acerto', { x: e.x, y: e.y + 1.1, z: e.z, kx, kz, dano: Math.round(dano), pes: o.pes, i: e.id }); this.somar(e, .9); return; }
    e.hp -= dano; e.flash = 1; e.ult = this.t;
    if (!bloq) this.somar(e, e.of ? 1.3 : .62);
    this.e(bloq ? 'bloq' : 'acerto', { x: e.x, y: e.y + (e.q ? e.q.alt : e.of.alt) * .6, z: e.z, kx, kz, dano: Math.round(dano), pes: o.pes, of: !!e.of, i: e.id, puxa: o.puxa });
    if (h.sede > 0 && !bloq) this.curar(.7, true);
    if (b.raio && !o.eco && ++this.acertos % 12 === 0) this.mais(.02, () => this.raios(4, 2));
    if (this.arma === 'trovao' && !o.eco && ++this.nTrovao % 10 === 0) this.mais(.02, () => this.raios(3, this.va));
    if (e.hp <= 0) { this.derrubar(e, kx, kz, emp, sobe, o); return; }
    if (e.of) {
      if (!e.of.firme && o.pes && e.est === 'anda' && q >= 8) { e.est = 'tonto'; e.t = 0; e.tt = .34; }
      if (!e.of.firme || e.est === 'quebrado') { e.vx += kx * lim(emp, -6, 5) * .5; e.vz += kz * lim(emp, -6, 5) * .5; }
      return;
    }
    if (bloq) { e.vx += kx * 1.2; e.vz += kz * 1.2; return; }
    if (e.q.firme) { if (o.pes || o.tonto) { e.ataca = false; e.est = 'tonto'; e.t = 0; e.tt = o.tonto || (q >= 14 ? .8 : .36); e.vx += kx * lim(emp, -7, 6) * .5; e.vz += kz * lim(emp, -7, 6) * .5; } return; }
    e.ataca = false; if (e.aviso) { e.aviso.fora = true; e.aviso = null; }
    if (o.segura) { e.est = 'tonto'; e.t = 0; e.tt = .6; e.vx = e.vz = 0; return; }
    if (sobe > 0 || Math.abs(emp) >= 7 && !o.puxa) this.lancar(e, kx, kz, emp / e.q.peso, sobe / e.q.peso || 3.2);
    else if (e.est === 'voo') { e.vy = Math.max(e.vy, 3.6); e.vx = kx * emp; e.vz = kz * emp; }
    else { e.est = 'tonto'; e.t = 0; e.tt = o.tonto || .4; e.vx = kx * emp / e.q.peso; e.vz = kz * emp / e.q.peso; }
  }
  lancar(e, kx, kz, emp, sobe) {
    e.est = 'voo'; e.t = 0; e.vy = sobe; e.vx = kx * emp; e.vz = kz * emp; e.y += .05; e.quica = 0; e.trombos = 0;
    e.gx = kz; e.gz = -kx; e.gv = (5 + this.S.n() * 6) * (emp < 0 ? -.4 : 1); e.gira = 0; e.gy = (this.S.n() - .5) * 6;
  }
  somar(e, c) {
    const run = this.run;
    this.cadeia++; this.cadeiaT = 2.7; run.cadeiaMax = Math.max(run.cadeiaMax, this.cadeia);
    if (!(this.her.ac && this.her.ac.k === 'esp')) { const v = run.chama; run.chama = Math.min(run.chamaMax, run.chama + c * (run.bencaos.sede ? 1.5 : 1) * (this.arma === 'pavio' ? 1 + this.va : 1)); if (Math.floor(v / 100) < Math.floor(run.chama / 100)) this.e('chamaCheia'); }
  }
  curar(v, q) { const h = this.her, a = h.hp; if (h.hp <= 0) return; h.hp = Math.min(h.max, h.hp + v); if (!q && h.hp > a) this.e('cura', { v: Math.round(h.hp - a) }); }
  raios(n, d) {
    const h = this.her, l = this.ini.filter(e => e.vivo && e.est !== 'nasce' && Math.hypot(e.x - h.x, e.z - h.z) < 13).sort((a, b) => (b.of ? 9 : 0) - (a.of ? 9 : 0) || a.sem - b.sem).slice(0, n);
    for (const e of l) { this.e('raio', { x: e.x, y: e.y, z: e.z }); this.acertar(e, this.forca() * d, 0, 0, 2, 4, 6, { pes: true, eco: 1 }); }
  }
  derrubar(e, kx, kz, emp, sobe, o) {
    if (!e.vivo) return;
    e.vivo = false; e.ataca = false; e.hp = 0; if (e.aviso) { e.aviso.fora = true; e.aviso = null; }
    if (e.of) { this.cairOficial(e); return; }
    const run = this.run, b = run.bencaos, s = this.P.salas[e.sala];
    e.morto = true; if (s) s.baixas = (s.baixas || 0) + 1;
    this.lancar(e, kx, kz, lim(Math.abs(emp) < 6 ? 6.5 : emp, -9, 17) / Math.sqrt(e.q.peso), lim(Math.max(sobe, 4), 4, 12) / Math.sqrt(e.q.peso));
    if (!o.mudo) {
      run.ko++; this.ultimoKo = this.t;
      this.e('ko', { x: e.x, y: e.y + 1, z: e.z, n: run.ko, tipo: e.tipo, pes: o.pes });
      if (run.ko % 100 === 0) this.e('marco', { n: run.ko });
      if (b.seiva && run.ko % 25 === 0) this.curar(10);
      if (b.petala && !(o.cadeia > 2)) { const c = (o.cadeia || 0) + 1, x = e.x, z = e.z; this.mais(.12, () => this.explodir(x, z, 2.3, .55, { e: 4, vis: 'petala', cadeia: c })); }
      if (this.arma === 'inverno' && o.frio && !(o.cadeia > 1)) { const c = (o.cadeia || 0) + 1, x = e.x, z = e.z; this.mais(.1, () => this.explodir(x, z, 2.7, this.va, { e: 5, s: 4, gelo: 1, vis: 'estilhaco', cadeia: c })); }
      const r = this.S.n();
      if (r < .016 || e.q.firme && r < .5) this.item('dango', e.x, e.z); else if (r < .1 || e.q.firme) this.item('brasa', e.x, e.z);
      for (const m of this.mis) if (m.est === 'ativa' && m.id === 'contagem') m.n++;
    }
    if (e.mens) this.fecharMissao('mensageiro', true);
  }
  item(k, x, z) { const a = this.S.n() * 6.28; this.itens.push({ k, x, z, y: this.P.altura(x, z) + 1, vx: Math.sin(a) * 2.5, vz: Math.cos(a) * 2.5, vy: 5, t: 0 }); }
  quebrar(q, s) { q.vivo = 0; q.ob.fora = true; this.e('quebrou', { x: q.x, y: q.y, z: q.z, k: q.t }); if (q.t === 'tonel') this.mais(.14, () => this.explodir(q.x, q.z, 4.4, 1.9, { e: 9, s: 6, q: 12, vis: 'acido' })); const r = this.S.n(); if (r < .22) this.item('dango', q.x, q.z); else for (let i = 0; i < 2; i++) this.item('brasa', q.x, q.z); }
  baterTambor(s, t, dano) {
    if (t.imune > this.t) return; t.imune = this.t + .06; t.hp -= dano; t.bate = 1;
    this.e('tambor', { x: t.x, y: t.y + 1.4, z: t.z, fim: t.hp <= 0 }); this.somar(t, .5);
    if (t.hp <= 0) { t.ob.fora = true; this.explodir(t.x, t.z, 5, 1.5, this.ex.desce ? { e: 9, s: 6, vis: 'acido' } : { e: 9, s: 6, fogo: 1 }); const m = this.mis.find(m => m.id === 'tambores' && m.est === 'ativa'); if (m) { m.n++; if (m.n >= m.alvo) this.fecharMissao('tambores', true); } }
  }
  atirar(d, yaw, a) { const h = this.her, t = a.alvo && voa(a.alvo, 1.4) ? a.alvo : null; this.proj.push({ vy: t ? (t.y + t.alto + t.of.alt * .4 - h.y - 1.1) / Math.max(.15, Math.hypot(t.x - h.x, t.z - h.z) / d.v) : 0, x: h.x + Math.sin(yaw), z: h.z + Math.cos(yaw), y: h.y + 1.1, vx: Math.sin(yaw) * d.v, vz: Math.cos(yaw) * d.v, yaw, l: d.l, d, resta: d.alc, lista: new Set(), pes: a.k !== 'n', dano: this.forca(a) * d.d }); this.e('tiro', { vis: d.vis }); }
  chamar(c, a) {
    const h = this.her;
    if (c.tipo === 'sede') { h.sede = c.dur; this.e('sede'); }
    // Habilidades dos povos
    if (c.tipo === 'jeito') { for (let i = 0; i < 3; i++) h.cds[i] = 0; this.curar(c.cura); this.run.chama = Math.min(this.run.chamaMax, this.run.chama + c.chama); this.e('jeito'); }
    if (c.tipo === 'raposa') { for (let i = 0; i < c.n; i++) { const g = i / c.n * PI * 2; this.fogos.push({ x: h.x + Math.sin(g) * .4, y: h.y + 1.2, z: h.z + Math.cos(g) * .4, ang: g, i, nt: 0, sai: .45 + i * .16, voa: 0, vx: 0, vy: 0, vz: 0, r: c.r, d: c.d, q: c.q, alvo: null }); } this.e('raposa', { x: h.x, y: h.y, z: h.z }); }
    if (c.tipo === 'planar') { this.curar(c.cura); this.e('planar', { x: h.x, y: h.y, z: h.z }); }
    if (c.tipo === 'furia') { h.furia = c.dur; this.furiaK = c.k; this.e('furia', { x: h.x, y: h.y, z: h.z, dur: c.dur }); }
    if (c.tipo === 'luar') { this.zonas = this.zonas.filter(z => z.k !== 'luar'); this.zonas.push({ k: 'luar', t: c.dur, dur: c.dur, x: h.x, z: h.z, y: h.y, r: c.r, d: c.d, cura: c.cura, tk: .2 }); this.e('luar', { x: h.x, y: h.y, z: h.z, r: c.r, dur: c.dur }); }
    if (c.tipo === 'pedra') { h.pedra = h.pedraM = c.v; h.pedraT = c.dur; h.pedraC = c; this.e('pedra', { x: h.x, y: h.y, z: h.z }); }
    if (c.tipo === 'sucata') {
      const l = this.ini.filter(e => { if (!e.vivo || e.est === 'nasce') return false; const dx = e.x - h.x, dz = e.z - h.z, d = Math.hypot(dx, dz); return d < 13 && (dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)) > d * .2; }).sort((q, w) => (w.of ? 99 : 0) - (q.of ? 99 : 0) || q.sem - w.sem);
      for (let i = 0; i < c.n; i++) { const e = l[i % Math.max(1, l.length)], g = a.yaw + (i - 2) * .32, x = e && i < l.length ? e.x : h.x + Math.sin(g) * (5 + i % 2 * 2.4), z = e && i < l.length ? e.z : h.z + Math.cos(g) * (5 + i % 2 * 2.4), t = .45 + i * .11; this.e('bomba', { x0: h.x, y0: h.y + 1.3, z0: h.z, x, y: this.P.altura(x, z), z, demora: t, i }); this.mais(t, () => this.explodir(x, z, c.r, c.d, { e: 8, s: 7, q: c.q, fogo: 1, vis: 'sucata' })); }
    }
    if (c.tipo === 'orbitais') { this.zonas = this.zonas.filter(z => z.k !== 'orbita'); this.zonas.push({ k: 'orbita', t: c.dur, r: c.r, d: c.d, tk: 0, ang: 0 }); this.e('orbitais'); }
    if (c.tipo === 'revoada') {
      const l = this.ini.filter(e => e.vivo && e.est !== 'nasce' && Math.hypot(e.x - h.x, e.z - h.z) < c.alc).sort((a, b) => (b.of ? 99 : 0) - (a.of ? 99 : 0) || Math.hypot(b.x - h.x, b.z - h.z) - Math.hypot(a.x - h.x, a.z - h.z));
      for (let i = 0; i < c.n; i++) {
        const e = l[Math.floor(i * l.length / c.n)], x = e ? e.x : h.x + Math.sin(a.yaw + (i - 2) * .3) * 7, z = e ? e.z : h.z + Math.cos(a.yaw + (i - 2) * .3) * 7;
        this.e('cai', { x, y: this.P.altura(x, z), z, demora: .34 + i * .09 }); this.mais(.34 + i * .09, () => this.explodir(x, z, c.r, c.d, { e: 6, s: 6, gelo: 1, vis: 'lanca', ceu: 1 }));
      }
    }
  }

  // Fogo de Raposa: gira em volta de quem chamou, escolhe um alvo e persegue até explodir.
  raposas(dt) {
    const h = this.her;
    for (const f of this.fogos) {
      f.nt += dt;
      if (!f.alvo) {
        f.ang += dt * 3.6; const R = 1.55 + .22 * Math.sin(f.nt * 5 + f.i), k = 1 - Math.exp(-11 * dt), ax = f.x, az = f.z; f.x += (h.x + Math.sin(f.ang) * R - f.x) * k; f.z += (h.z + Math.cos(f.ang) * R - f.z) * k; f.y += (h.y + 1.35 + .28 * Math.sin(f.nt * 4 + f.i * 2) - f.y) * k;
        if (f.nt > 9) { f.fora = true; continue; } if (f.nt < f.sai) continue;
        let m = 1e9; for (const e of this.ini) { if (!e.vivo || e.est === 'nasce' || e.est === 'palha' && !this.nexus) continue; let n = 0; for (const q of this.fogos) if (q !== f && !q.fora && q.alvo === e) n++; const d = Math.hypot(e.x - f.x, e.z - f.z) + n * (e.of ? 1.5 : 7) - (e.of ? 5 : 0); if (d < m && Math.hypot(e.x - h.x, e.z - h.z) < 15) { m = d; f.alvo = e; } }
        if (f.alvo) { f.voa = 0; f.vx = (f.x - ax) / dt * .8; f.vz = (f.z - az) / dt * .8; f.vy = 3; this.e('foguinho', { x: f.x, y: f.y, z: f.z }); }
        continue;
      }
      const a = f.alvo; if (!a.vivo) { f.alvo = null; f.sai = f.nt; f.ang = Math.atan2(f.x - h.x, f.z - h.z); continue; }
      f.voa += dt; const dx = a.x - f.x, dy = a.y + (a.modo ? a.alto : 0) + 1 - f.y, dz = a.z - f.z, d = Math.hypot(dx, dy, dz) || 1, v = Math.min(24, 9 + f.voa * 26), k = 1 - Math.exp(-(4 + f.voa * 16) * dt);
      f.vx += (dx / d * v - f.vx) * k; f.vy += (dy / d * v - f.vy) * k; f.vz += (dz / d * v - f.vz) * k; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
      if (d < a.r + .55 + v * dt || f.voa > 2.5) { f.fora = true; this.explodir(a.x, a.z, f.r, f.d, { e: 6, s: 5, q: f.q, vis: 'raposa', ceu: 1 }); }
    }
    this.fogos = this.fogos.filter(f => !f.fora);
  }
  // Pele de pedra: o que sobrou dela estoura quando o tempo acaba ou quando racha.
  fimPedra() { const h = this.her, c = h.pedraC, u = h.pedraM ? h.pedra / h.pedraM : 0; h.pedra = h.pedraT = 0; this.e('pedraFim', { x: h.x, y: h.y, z: h.z, u }); this.explodir(h.x, h.z, c.r, c.d * (.45 + .55 * u), { e: 10, s: 5, vis: 'pedra' }); }

  /* ───────── Dano no herói ───────── */
  ferir(dano, x, z, o) {
    const h = this.her; o = o || {};
    if (h.morto || this.fim || this.resta > 0) return false;
    if (h.ac && h.ac.k === 'esq' && h.ac.t < .24) { if (!h.ac.perf) { h.ac.perf = 1; this.devagar(.28, .42); this.run.chama = Math.min(this.run.chamaMax, this.run.chama + 8); this.e('perfeita', { x: h.x, y: h.y, z: h.z }); } return false; }
    if (h.inv > 0) return false;
    const fr = Math.sin(h.yaw) * (x - h.x) + Math.cos(h.yaw) * (z - h.z);
    if (h.gua && !o.roxo && fr > -.3) {
      const l = Math.hypot(h.x - x, h.z - z) || 1;
      if (h.guaT < (this.b('espelho') ? .36 : .22) + (o.folga || 0)) {
        this.run.chama = Math.min(this.run.chamaMax, this.run.chama + 12); h.inv = .35; h.guaT = 0;
        this.devagar(.3, .22); this.freia(.07); this.e('aparo', { x: h.x + Math.sin(h.yaw), y: h.y + 1.2, z: h.z + Math.cos(h.yaw) });
        if (o.de) { const q = o.de; if (q.of && q.modo === 'ar') this.derrubarDoAr(q); else if (q.of) { q.post -= 30; if (q.post <= 0) this.quebrarPostura(q); else { if (q.aviso) { q.aviso.fora = true; q.aviso = null; } q.est = 'tonto'; q.t = 0; q.tt = q.modo === 'agua' ? 1.7 : .8; } } else if (q.vivo) { q.ataca = false; q.est = 'tonto'; q.t = 0; q.tt = 1.2; } }
        if (this.b('espelho')) this.explodir(h.x, h.z, 5.2, 1.4, { e: 11, s: 5 });
        return false;
      }
      h.vx = (h.x - x) / l * 5; h.vz = (h.z - z) / l * 5; h.x += h.vx * .03; h.z += h.vz * .03; this.e('defesa', { x: h.x + Math.sin(h.yaw) * .7, y: h.y + 1.2, z: h.z + Math.cos(h.yaw) * .7 });
      return false;
    }
    dano = Math.round(dano * this.grau.dano * (this.tambores ? 1.15 : 1) * (h.corro > 0 ? 1.2 : 1) * (h.ac && h.ac.d.res || 1));
    if (h.pedraT > 0) { const s = Math.min(h.pedra, dano); h.pedra -= s; dano -= s; h.inv = .22; this.e('pedraBate', { x: h.x, y: h.y + 1.1, z: h.z, v: Math.round(s) }); if (h.pedra <= 0) this.fimPedra(); if (dano <= 0) return false; }
    h.hp -= dano; this.run.dano += dano; h.flash = 1; h.inv = .5;
    const l = Math.hypot(h.x - x, h.z - z) || 1, forte = dano >= 11 && !(h.ac && h.ac.d.arm);
    if (forte) { h.ac = null; h.alto = 0; h.ferT = .36; h.gua = false; h.vx = (h.x - x) / l * 8; h.vz = (h.z - z) / l * 8; }
    this.e('ferido', { v: dano, forte, x: h.x, y: h.y + 1.1, z: h.z, de: o.de || o.por });
    if (h.hp <= 0) this.semVida(x, z);
    return true;
  }
  semVida(x, z) {
    const h = this.her, l = Math.hypot(h.x - x, h.z - z) || 1;
    {
      if (this.run.reviver) { this.run.reviver = 0; h.hp = Math.round(h.max * .5); h.inv = 2.2; this.explodir(h.x, h.z, 9, 4, { e: 14, s: 9, fogo: 1 }); this.devagar(.25, .7); this.e('puxao'); }
      else { h.hp = 0; h.morto = true; h.t = 0; h.ac = null; h.vx = (h.x - x) / l * 4; h.vz = (h.z - z) / l * 4; this.devagar(.25, 1.6); this.e('morte'); this.run.fimT = 0; this.fim = 'derrota'; }
    }
  }

  /* ───────── Ácido: o que voa em arco e o que fica no chão ───────── */
  // Avisa onde vai cair, fere quem ficou e deixa a poça. Com alvo, mira na hora de sair.
  jogar(o) {
    const sai = () => {
      if (o.de && !o.de.vivo || this.fim) return;
      const P = this.P, a = o.alvo, q = { x: (a ? a.x + (a.vx || 0) * o.T * .45 : 0) + o.x, z: (a ? a.z + (a.vz || 0) * o.T * .45 : 0) + o.z, fi: 0 }; P.resolver(q, .4);
      const y = P.altura(q.x, q.z), v = { f: 'alvo', x: q.x, z: q.z, y, yaw: 0, raio: o.r, medida: 0, t: 0, carga: o.T, cor: 'c8f04a', solto: true, jogado: 1 };
      this.avisos.push(v); this.e('arremesso', { k: o.k, x0: o.x0, y0: o.y0, z0: o.z0, x: q.x, y, z: q.z, demora: o.T, r: o.r }); this.mais(o.T, () => this.cair(v, o));
    };
    if (o.espera) this.mais(o.espera, sai); else sai();
  }
  cair(v, o) {
    if (v.fora) return; v.fora = v.bateu = true; const h = this.her;
    if (Math.hypot(h.x - v.x, h.z - v.z) < v.raio + h.r * .6 && h.y - v.y < 1.6) this.ferir(o.dano, v.x, v.z, { por: o.de || o.k });
    for (const a of this.ali) if (a.vivo && Math.hypot(a.x - v.x, a.z - v.z) < v.raio + a.r) this.ferirAliado(a, o.dano);
    if (o.poca) this.poca(v.x, v.z, v.raio * .92, o.poca); this.e('respingo', { k: o.k, x: v.x, y: v.y, z: v.z, r: v.raio });
  }
  poca(x, z, r, t) {
    if (!this.P.dentro(x, z, .2) || this.cruz && this.noAcido(x, z)) return; const L = this.zonas.filter(q => q.k === 'acido'); if (L.length > 17) L[0].t = Math.min(L[0].t, .3);
    const y = this.P.altura(x, z); this.zonas.push({ k: 'acido', x, z, y, r, t, dur: t, tk: 0 }); this.e('poca', { x, y, z, r, dur: t });
  }
  // Pisar no ácido tira pouca vida, mas amolece a defesa por alguns segundos.
  corroer(tira) {
    const h = this.her; if (h.morto || this.fim || this.resta > 0 || h.inv > 0 || h.ac && h.ac.k === 'esq') return; h.corro = 3;
    const v = (tira || 1.7) * this.grau.dano; if (h.pedraT > 0) { h.pedra -= v; if (h.pedra <= 0) this.fimPedra(); return; }
    h.hp -= v; this.run.dano += v; h.flash = Math.max(h.flash, .55); this.e('corroi', { x: h.x, y: h.y, z: h.z, v, fundo: !!tira }); if (h.hp <= 0) this.semVida(h.x - Math.sin(h.yaw), h.z - Math.cos(h.yaw));
  }

  /* ───────── Tropa ───────── */
  nascer(tipo, x, z, sala, est, o) {
    const q = BT.TROPAS[tipo], v = q.aliado ? 1 : this.grau.vida * this.cfg.vida, S = this.S;
    const e = novo(Object.assign({ id: ++this.ids, tipo, q, x, z, sala, est: est || 'nasce', r: q.raio, hp: q.hp * v, max: q.hp * v, cd: S.entre(.3, 2), sem: S.n(), escudo: q.escudo ? 1 : 0, espera: 0 }, o));
    this.P.resolver(e, q.raio); e.y = this.P.altura(e.x, e.z);
    (q.aliado ? this.ali : this.ini).push(e);
    return e;
  }
  palha(x, z) { const q = { hp: 1e9, raio: .5, alt: 1.8, peso: 9, vel: 0 }; const e = novo({ id: ++this.ids, tipo: 'palha', q, x, z, y: this.P.altura(x, z), sala: 0, est: 'palha', r: .5, hp: 1e9, max: 1e9, sem: this.S.n(), yaw: Math.atan2(-x, -z), bal: 0 }); this.ini.push(e); }
  tipoDe() { const sl = this.P.salas[this.salaAtual], m = sl && sl.mistura || this.cfg.mistura, S = this.S; let t = 0; for (const k in m) t += m[k]; let r = S.n() * t; for (const k in m) if ((r -= m[k]) <= 0) return k; return this.pp.linha; }
  organizar(dt) {
    // Quem ataca agora. O resto cerca, para a multidão pressionar sem virar injustiça.
    let c = 0, a = 0;
    for (const e of this.ini) if (e.vivo && e.ataca) e.q.longe ? a++ : c++;
    this.nc = c; this.na = a;
    this.maxC = 3 + this.grau.ataca + (this.P.andar > 0 ? 1 : 0) + (this.tambores ? 1 : 0); this.maxA = 2 + this.grau.ataca;
    // Primeira partida: a tropa cerca e espera a pessoa ler os comandos.
    if (this.calma > 0) { this.calma -= dt; if (this.run.ko > 0) this.calma = Math.min(this.calma, 1.2); this.maxC = this.maxA = 0; }
    this.tNav = (this.tNav || 0) - 1;
    if (this.tNav <= 0) { this.tNav = 15; this.P.caminho(this.her.x, this.her.z); }
  }
  alvoDe(e) {
    const h = this.her; let m = Math.hypot(h.x - e.x, h.z - e.z), q = h;
    if (h.morto) m = 99;
    for (const a of this.ali) if (a.vivo && a.sala === e.sala) { const d = Math.hypot(a.x - e.x, a.z - e.z) * (e.id % 3 ? 1.9 : .8) * (a.isca ? .6 : 1); if (d < m && d < 14) { m = d; q = a; } }
    return q;
  }
  tropa(e, dt) {
    const q = e.q, P = this.P, S = this.S;
    e.t += dt; e.flash = Math.max(0, e.flash - dt * 7); if (e.lento > 0) e.lento -= dt; if (e.cd > 0) e.cd -= dt;
    if (!e.morto && e.est === 'anda' && P.salas[e.sala].estado === 'luta') { if (sd(P.salas[e.sala].f, e.x, e.z) > .6) { if ((e.perd = (e.perd || 0) + dt) > 1.6) { const b = S.um(P.salas[e.sala].bocas); e.x = b.x; e.z = b.z; e.y = P.altura(b.x, b.z); e.perd = 0; e.est = 'nasce'; e.t = 0; } } else e.perd = 0; }
    const k = (e.lento > 0 ? .55 : 1) * (this.tambores ? 1.18 : 1) * (this.frenesi > this.t ? 1.28 : 1);
    let ax = 0, az = 0;
    switch (e.est) {
      case 'palha': e.bal = Math.max(0, e.bal - dt * 1.6); return;
      case 'nasce': if (e.t > .5) { e.est = 'anda'; e.t = 0; } break;
      case 'forma': if (e.t > e.espera) { e.est = 'anda'; e.t = 0; } break;
      case 'anda': {
        if (e.mens) { this.correrMensageiro(e, dt, k); return; }
        const a = this.alvoDe(e), dx = a.x - e.x, dz = a.z - e.z, d = Math.hypot(dx, dz) || 1;
        let ux = dx / d, uz = dz / d; e.alvo = a;
        if (d > 7 && P.salaEm(e.x, e.z) !== P.salaEm(a.x, a.z)) { const v = P.rumo(e.x, e.z); if (v[0] || v[1]) { ux = v[0]; uz = v[1]; } }
        const longe = !!q.longe, anel = longe ? 8.5 + (e.id % 4) * 1.3 : q.dist + .75 + (e.id % 4) * .95, alvo = e.ataca ? (longe ? q.alc - 3 : q.dist) : anel;
        let v = 0, lat = 0;
        if (d > alvo + .35) v = q.vel * k * (d > 9 ? 1.25 : 1); else if (d < alvo - .7) v = -q.vel * .5 * k; else if (!e.ataca) lat = Math.sin(this.t * .6 + e.sem * 40) > .15 ? (e.id % 2 ? 1 : -1) * q.vel * .28 : 0;
        ax = ux * v - uz * lat; az = uz * v + ux * lat;
        e.yaw = gira(e.yaw, d < 11 ? Math.atan2(dx, dz) : Math.atan2(ux, uz), 9, dt);
        if (!e.ataca && e.cd <= 0 && d < anel + 1.6 && (longe ? this.na < this.maxA : this.nc < this.maxC)) { e.ataca = true; e.tA = 0; longe ? this.na++ : this.nc++; }
        if (e.ataca) {
          e.tA = (e.tA || 0) + dt;
          if (d <= (longe ? q.alc - 1.5 : q.dist + .5) + (a.r || 0)) {
            e.est = 'carrega'; e.t = 0; e.dur = q.carga / (this.tambores ? 1.15 : 1);
            if (q.firme) { e.aviso = { f: 'arco', x: e.x, z: e.z, y: e.y, yaw: e.yaw, raio: q.alc, medida: 62, t: 0, carga: e.dur, cor: 'ff6a4a' }; this.avisos.push(e.aviso); }
          } else if (e.tA > 2.6) { e.ataca = false; e.cd = S.entre(.6, 1.4); }
        }
        break;
      }
      case 'carrega': {
        const a = e.alvo || this.her;
        if (e.t < e.dur * .55) e.yaw = gira(e.yaw, Math.atan2(a.x - e.x, a.z - e.z), 10, dt);
        if (e.aviso) { e.aviso.t = e.t; e.aviso.yaw = e.yaw; }
        if (e.t >= e.dur) {
          e.est = 'recupera'; e.t = 0; e.ataca = false; e.cd = S.entre(1.5, 3.4) - this.grau.ataca * .3; e.dur = q.firme ? .9 : .55;
          if (e.aviso) { e.aviso.fora = true; e.aviso = null; }
          if (q.joga) { const j = q.joga; this.jogar({ k: j.k, alvo: a, x: 0, z: 0, x0: e.x, y0: e.y + q.alt, z0: e.z, T: j.T, r: j.r, dano: q.dano, poca: j.poca }); }
          else if (longe_(q)) {
            const y = Math.atan2(a.x - e.x + (a.vx || 0) * .25, a.z - e.z + (a.vz || 0) * .25); e.yaw = y;
            this.proj.push({ ini: true, x: e.x + Math.sin(y) * .7, z: e.z + Math.cos(y) * .7, y: e.y + 1.35, vx: Math.sin(y) * vt(q), vz: Math.cos(y) * vt(q), yaw: y, l: .35, resta: 24, dano: q.dano, de: e, vis: q.tiro && q.tiro.vis }); this.e('flecha', { x: e.x, y: e.y, z: e.z });
          } else {
            const at = this.varrer(e, q.alc, q.firme ? 62 : 48, q.dano, e); if (q.cospe) this.poca(e.x + Math.sin(e.yaw) * 2.4, e.z + Math.cos(e.yaw) * 2.4, 1.5, 3);
            this.e(q.firme ? 'impacto' : 'tentou', { x: e.x + Math.sin(e.yaw) * 1.8, y: e.y, z: e.z + Math.cos(e.yaw) * 1.8, r: 2.4, forca: .35, at });
          }
        }
        break;
      }
      case 'recupera': if (e.t >= e.dur) { e.est = 'anda'; e.t = 0; } break;
      case 'tonto': e.vx = segue(e.vx, 0, 6, dt); e.vz = segue(e.vz, 0, 6, dt); e.x += e.vx * dt; e.z += e.vz * dt; P.resolver(e, e.r); e.y = segue(e.y, P.altura(e.x, e.z), 14, dt); if (e.t >= e.tt) { e.est = 'anda'; e.t = 0; e.vx = e.vz = 0; } return;
      case 'voo': {
        e.vy -= 23 * dt; e.x += e.vx * dt; e.z += e.vz * dt; e.y += e.vy * dt; e.gira += e.gv * dt; e.yaw += e.gy * dt * .3;
        const v = Math.hypot(e.vx, e.vz);
        if (P.resolver(e, e.r) && v > 9 && !e.quica) { e.vx *= -.2; e.vz *= -.2; e.quica = 1; this.e('parede', { x: e.x, y: e.y + .8, z: e.z }); }
        const g = P.altura(e.x, e.z);
        if (e.y <= g && e.vy < 0) {
          e.y = g;
          if (e.vy < -6 && e.quica < 2) { e.vy *= -.32; e.vx *= .55; e.vz *= .55; e.quica = 2; this.e('queda', { x: e.x, y: g, z: e.z }); }
          else { e.est = 'caido'; e.t = 0; e.vy = 0; }
        }
        if (e.morto && e.t > .42) e.some = Math.min(1, e.some + dt * 2.6);
        if (e.some >= 1) { e.fora = true; this.e('sumiu', { x: e.x, y: e.y + .5, z: e.z }); }
        return;
      }
      case 'caido':
        e.vx = segue(e.vx, 0, 8, dt); e.vz = segue(e.vz, 0, 8, dt); e.x += e.vx * dt; e.z += e.vz * dt; P.resolver(e, e.r);
        if (e.morto) { e.some = Math.min(1, e.some + dt * 3); if (e.some >= 1) { e.fora = true; this.e('sumiu', { x: e.x, y: e.y + .3, z: e.z }); } }
        else if (e.t > .7) { e.est = 'levanta'; e.t = 0; }
        return;
      case 'levanta': if (e.t > .45) { e.est = 'anda'; e.t = 0; e.cd = Math.max(e.cd, .5); } return;
    }
    e.vx = segue(e.vx, ax, 7, dt); e.vz = segue(e.vz, az, 7, dt);
    e.x += e.vx * dt; e.z += e.vz * dt; P.resolver(e, e.r);
    e.y = segue(e.y, P.altura(e.x, e.z), 14, dt); e.passo += Math.hypot(e.vx, e.vz) * dt;
  }
  // Golpe de inimigo em arco: herói e aliados.
  varrer(e, alc, meio, dano, de) {
    const t = o => { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz); return d < alc + (o.r || .4) && Math.abs(o.y - e.y) < 2.4 && (d < .8 || (dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / d > Math.cos(meio * RAD)); };
    let n = 0;
    if (t(this.her) && this.ferir(dano, e.x, e.z, { de })) n++;
    for (const a of this.ali) if (a.vivo && t(a)) this.ferirAliado(a, dano);
    return n;
  }
  separar(dt) {
    const N = this.ini.length, cab = this.cab || (this.cab = new Int32Array(4096)), prox = this.prox && this.prox.length >= N ? this.prox : (this.prox = new Int32Array(N + 64));
    cab.fill(-1);
    const L = 1.7, ch = (x, z) => ((x & 63) * 64 + (z & 63));
    const vale = e => e.vivo && e.est !== 'voo' && e.est !== 'caido' && e.est !== 'palha' && !(e.modo && (e.alto > 1.6 || e.alto < -2));
    for (let i = 0; i < N; i++) { const e = this.ini[i]; if (!vale(e)) continue; const k = ch(Math.floor(e.x / L), Math.floor(e.z / L)); prox[i] = cab[k]; cab[k] = i; }
    const h = this.her;
    for (let i = 0; i < N; i++) {
      const e = this.ini[i], voa = e.est === 'voo' && !e.of && Math.hypot(e.vx, e.vz) > 7 && e.trombos < 3;
      if (!vale(e) && !voa) continue;
      const cx = Math.floor(e.x / L), cz = Math.floor(e.z / L);
      for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let j = cab[ch(cx + p, cz + q)]; j >= 0; j = prox[j]) {
        if (voa ? j === i : j <= i) continue;
        const o = this.ini[j], dx = o.x - e.x, dz = o.z - e.z, m = e.r + o.r + .16, d2 = dx * dx + dz * dz;
        if (d2 >= m * m) continue;
        if (voa) { // boliche: corpo arremessado derruba quem estiver no caminho
          if (o.of || o.q.firme || Math.abs(o.y - e.y) > 1.6) continue;
          e.trombos++; o.hp -= 5; o.flash = .7; o.ataca = false;
          if (o.hp <= 0) { this.derrubar(o, e.vx / 12, e.vz / 12, 8, 4, {}); } else this.lancar(o, e.vx / 14, e.vz / 14, 7, 3.4);
          e.vx *= .72; e.vz *= .72; if (e.trombos >= 3) break; continue;
        }
        const d = Math.sqrt(d2) || .01, f = (m - d) * .5 * Math.min(1, dt * 14), pe = (o.of ? 9 : o.q.peso), pi = (e.of ? 9 : e.q.peso), t = pe + pi;
        e.x -= dx / d * f * 2 * pe / t; e.z -= dz / d * f * 2 * pe / t; o.x += dx / d * f * 2 * pi / t; o.z += dz / d * f * 2 * pi / t;
      }
      if (vale(e)) { const dx = e.x - h.x, dz = e.z - h.z, m = e.r + h.r, d = Math.hypot(dx, dz) || .01; if (d < m && !(h.ac && (h.ac.k !== 'n'))) { const f = m - d, k = e.of ? .3 : 1; e.x += dx / d * f * k; e.z += dz / d * f * k; if (e.of) { h.x -= dx / d * f * .7; h.z -= dz / d * f * .7; } } }
    }
    for (let i = 0; i < this.ali.length; i++) for (let j = i + 1; j < this.ali.length; j++) { const a = this.ali[i], o = this.ali[j], dx = o.x - a.x, dz = o.z - a.z, d = Math.hypot(dx, dz) || .01; if (d < .95) { const f = (.95 - d) * .3; a.x -= dx / d * f; a.z -= dz / d * f; o.x += dx / d * f; o.z += dz / d * f; } }
  }

  /* ───────── Aliados: a guarda do lugar e quem a pessoa salvou ───────── */
  suzume(x, z) { const p = this.pp, e = this.nascer(p.aliado, x, z, this.P.salaEm(x, z), 'anda', { nome: p.nome, hp: p.hpAmigo, max: p.hpAmigo, forte: 1 }); this.run.suzume = true; return e; }
  ferirAliado(a, dano) { a.hp -= dano * (a.forte ? .8 : 1); a.flash = 1; if (a.hp <= 0 && a.vivo) { a.vivo = false; a.est = 'recua'; a.t = 0; this.e('aliadoCaiu', { nome: a.nome, x: a.x, y: a.y, z: a.z }); if (a.forte) { this.run.suzume = false; this.fecharMissao('resgate', false); } } }
  aliado(e, dt) {
    const P = this.P, h = this.her, q = e.q; e.t += dt; e.flash = Math.max(0, e.flash - dt * 6); if (e.cd > 0) e.cd -= dt;
    if (!e.vivo) { e.some = Math.min(1, e.some + dt * 1.4); if (e.some >= 1) e.fora = true; return; }
    e.sala = P.salaEm(e.x, e.z);
    const sh = P.salas[this.salaAtual]; if (sh && sh.estado === 'luta' && e.sala !== sh.id && (e.perd = (e.perd || 0) + dt) > 1) { e.perd = 0; e.x = h.x + this.S.entre(-1.5, 1.5); e.z = h.z + this.S.entre(-1.5, 1.5); e.fi = 0; }
    let ax = 0, az = 0;
    if (e.est === 'carrega') {
      if (e.t >= q.carga) {
        e.est = 'recupera'; e.t = 0; e.cd = this.S.entre(.5, 1.1);
        const d = q.dano * (e.forte ? 2 : 1) * (this.b('estandarte') ? 2 : 1), alc = q.alc + (e.forte ? .8 : 0); let n = 0;
        for (const o of this.ini) { if (!o.vivo || o.est === 'nasce' || o.est === 'entra') continue; const dx = o.x - e.x, dz = o.z - e.z, l = Math.hypot(dx, dz) || 1; if (l < alc + o.r && (dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / l > .3 && n < (e.forte ? 6 : 2)) { n++; const c = this.cadeia, t = this.cadeiaT; this.acertar(o, d, dx / l, dz / l, 5, n === 1 ? 3 : 0, 1, { eco: 1 }); this.cadeia = c; this.cadeiaT = t; } }
      }
    } else if (e.est === 'recupera') { if (e.t > .35) { e.est = 'anda'; e.t = 0; } }
    else {
      let a = null, m = 15;
      for (const o of this.ini) if (o.vivo && o.est !== 'nasce' && o.est !== 'voo' && o.sala === e.sala && !voa(o, 2.6)) { const d = Math.hypot(o.x - e.x, o.z - e.z); if (d < m) { m = d; a = o; } }
      const dh = Math.hypot(h.x - e.x, h.z - e.z);
      if (a && (dh < 20 || e.isca)) {
        const dx = a.x - e.x, dz = a.z - e.z; e.yaw = gira(e.yaw, Math.atan2(dx, dz), 10, dt);
        if (m > q.dist + a.r) { ax = dx / m * q.vel; az = dz / m * q.vel; } else if (e.cd <= 0) { e.est = 'carrega'; e.t = 0; }
      } else if (dh > 4 + (e.id % 3)) {
        let ux = (h.x - e.x) / dh, uz = (h.z - e.z) / dh;
        if (e.sala !== P.salaEm(h.x, h.z)) { const v = P.rumo(e.x, e.z); if (v[0] || v[1]) { ux = v[0]; uz = v[1]; } }
        const v = q.vel * (dh > 9 ? 1.35 : 1); ax = ux * v; az = uz * v; e.yaw = gira(e.yaw, Math.atan2(ux, uz), 9, dt);
        if (dh > 34) { e.x = h.x + this.S.entre(-2, 2); e.z = h.z + this.S.entre(-2, 2); e.fi = 0; }
      }
      if (!a && e.hp < e.max) e.hp = Math.min(e.max, e.hp + dt * 14);
    }
    e.vx = segue(e.vx, ax, 8, dt); e.vz = segue(e.vz, az, 8, dt); e.x += e.vx * dt; e.z += e.vz * dt; P.resolver(e, e.r); e.y = segue(e.y, P.altura(e.x, e.z), 14, dt); e.passo += Math.hypot(e.vx, e.vz) * dt;
    if (this.cruz) e.alto = segue(e.alto || 0, this.noAcido(e.x, e.z) && Math.hypot(e.vx, e.vz) > 1.5 ? 1.2 : 0, 9, dt); // passa os canais aos pulos
  }

  /* ───────── Oficiais ───────── */
  chamarOficial(s, id, x, z, o) {
    const of = BT.OFICIAIS[id], v = this.grau.vida * this.cfg.vida * (of.chefe ? .625 : 1);
    const e = novo(Object.assign({ id: ++this.ids, tipo: id, of, q: null, x, z, sala: s.id, est: 'entra', r: of.raio, hp: of.hp * v, max: of.hp * v, post: of.postura, postM: of.postura, sem: this.S.n(), fase: 1, esp: {}, pronto: 1, y: this.P.altura(x, z), yaw: Math.atan2(this.her.x - x, this.her.z - z) }, o));
    this.ini.push(e);
    if (!e.copia) { s.ofi = e; this.devagar(.35, of.chefe ? 2.3 : 1.3); this.her.inv = Math.max(this.her.inv, of.chefe ? 1.9 : 1.3); this.e('oficial', { e, of, chefe: of.chefe }); }
    return e;
  }
  quebrarPostura(e) { if (e.est === 'cai') return; if (e.modo && e.modo !== 'chao') { this.quebrarFora(e); return; } if (e.aviso) { e.aviso.fora = true; e.aviso = null; } e.est = 'quebrado'; e.t = 0; e.post = e.postM; e.alto = 0; this.devagar(.3, .35); this.e('postura', { x: e.x, y: e.y + e.of.alt * .6, z: e.z, e }); }
  cairOficial(e) {
    if (e.modo) { e.q0 = { x: e.x, z: e.z, alto: e.alto }; this.cruz.limpa = 1; }
    e.est = 'cai'; e.t = 0; if (!e.modo) e.alto = 0; e.morto = true;
    if (e.copia) { this.e('copia', { x: e.x, y: e.y + 1, z: e.z }); e.some = .4; return; }
    this.run.oficiais++; this.run.ko++; this.freia(.12); this.devagar(.18, 1.3); this.her.inv = Math.max(this.her.inv, 2);
    // Afasta o herói do corpo que cai, para a cena mostrar os dois.
    if (!e.modo) { const h = this.her, m = e.of.raio + 1.7; if (Math.hypot(h.x - e.x, h.z - e.z) < m) { const g = Math.atan2(h.x - e.x, h.z - e.z); for (const k of [0, .5, -.5, 1, -1, 1.7, -1.7]) { const x = e.x + Math.sin(g + k) * m, z = e.z + Math.cos(g + k) * m; if (this.P.livreEm(x, z)) { h.x = x; h.z = z; break; } } } }
    for (const a of this.avisos) a.fora = true;
    for (const o of this.ini) if (o.copia && o.vivo) { o.vivo = false; this.cairOficial(o); }
    this.e('oficialCaiu', { e, of: e.of, x: e.x, y: e.y, z: e.z });
    const m = this.mis.find(m => m.id === 'duelo' && m.est === 'ativa'); if (m) this.fecharMissao('duelo', true);
    this.curar(12);
  }
  escolher(e, d, ang) {
    const L = e.of.golpes.filter(g => (g.fase || 1) <= e.fase && !(g.ate < e.fase) && (!e.modo || g.modo === e.modo) && !g.seg && (!g.costas || ang > 1.9) && (e.esp[g.id] || 0) <= this.t && d >= (g.min || 0) - 1 && d <= g.max * 1.7 && g.id !== e.ant && !['leque2', 'bate2', 'dois', 'tres', 'c2', 'c3'].includes(g.id));
    if (!L.length) return e.of.golpes.find(g => !e.modo || g.modo === e.modo);
    // Quem está dentro do alcance pesa mais.
    let t = 0; const w = L.map(g => { const v = (d <= g.max ? 3 : 1) + (g.espera ? 4 : 0); t += v; return v; });
    let r = this.S.n() * t; for (let i = 0; i < L.length; i++) if ((r -= w[i]) <= 0) return L[i];
    return L[0];
  }
  oficial(e, dt) {
    if (e.of.ciclo && this.cruz && this.dragao(e, dt)) return;
    const of = e.of, P = this.P, h = this.her, S = this.S;
    e.t += dt; e.flash = Math.max(0, e.flash - dt * 6); if (e.lento > 0) e.lento -= dt; if (e.pronto > 0) e.pronto -= dt; if (e.imune > 0) e.imune -= dt;
    if (e.est !== 'quebrado') e.post = Math.min(e.postM, e.post + dt * 2.2);
    const a = this.alvoDe(e), dx = a.x - e.x, dz = a.z - e.z, d = Math.hypot(dx, dz) || 1, k = (e.lento > 0 ? .75 : 1) * (e.fase > 2 ? 1.18 : 1) * (e.esc > 1.2 ? .8 : 1), ang = Math.abs(volta(Math.atan2(dx, dz) - e.yaw));
    let ax = 0, az = 0;
    // Bebeu a poção errada: fica enorme e troca de golpes.
    if (of.cresce && e.fase === 1 && e.hp < e.max * of.cresce.em && (e.est === 'anda' || e.est === 'recupera')) { e.fase = 2; e.est = 'fase'; e.t = 0; e.imune = 1.7; e.post = e.postM; e.prox = null; e.seq = false; this.devagar(.4, .6); this.e('cresceu', { e, of, x: e.x, y: e.y, z: e.z }); this.explodirInimigo(e.x, e.z, 5); }
    if (of.chefe && e.est !== 'cai' && (e.fase === 1 && e.hp < e.max * .62 || e.fase === 2 && e.hp < e.max * .28) && e.est !== 'carrega' && e.est !== 'bate' && e.est !== 'sopra') if (e.modo) { if (e.modo === 'chao' && (e.est === 'anda' || e.est === 'recupera')) this.virarFase(e, 7); } else {
      e.fase++; e.est = 'fase'; e.t = 0; e.imune = 2; e.post = e.postM; this.her.inv = Math.max(this.her.inv, .6); this.devagar(.4, .7);
      this.e('fase', { n: e.fase, e, of, x: e.x, y: e.y, z: e.z }); this.explodirInimigo(e.x, e.z, 7);
      const s = P.salas[e.sala]; for (let i = 0; i < 16; i++) { const b = S.um(s.bocas); this.nascer(this.tipoDe(), b.x + S.entre(-2, 2), b.z + S.entre(-2, 2), s.id); }
    }
    switch (e.est) {
      case 'entra': if (e.t > (of.chefe ? 2 : 1.3)) { e.est = 'anda'; e.t = 0; e.pronto = .3; } break;
      case 'fase': if (of.cresce) { e.esc = mist(1, of.cresce.esc, suave(e.t / 1.2)); e.r = of.raio * e.esc; } if (e.t > 1.6) { e.est = 'anda'; e.t = 0; e.pronto = .2; } break;
      case 'anda': {
        if (of.ilude && !e.copia && e.fase < 3 && e.hp < e.max * (e.fase === 1 ? .66 : .33)) { e.fase++; for (let i = -1; i < 2; i += 2) this.chamarOficial(P.salas[e.sala], e.tipo, e.x + dz / d * i * 2.4, e.z - dx / d * i * 2.4, { copia: true, est: 'anda', hp: 60, max: 60, pronto: S.entre(.4, 1.2) }); this.e('ilusao', { x: e.x, y: e.y, z: e.z }); }
        if (of.chama && (e.tc = (e.tc || 5) - dt) <= 0) { e.tc = 10; const s = P.salas[e.sala]; for (let i = 0; i < 8; i++) { const b = S.um(s.bocas); this.nascer(this.tipoDe(), b.x + S.entre(-1.5, 1.5), b.z + S.entre(-1.5, 1.5), s.id); } this.e('chamado', { x: e.x, y: e.y + 2, z: e.z }); }
        const gc = of.giro && ang > 1.9 && of.golpes.find(g => g.costas); if (gc && d < gc.max && e.ant !== gc.id) { if (e.prox !== gc) e.tp = 0; e.prox = gc; }
        if (!e.prox) { e.prox = this.escolher(e, d, ang); e.tp = 0; }
        const g = e.prox; e.tp += dt;
        if (!g.costas) e.yaw = gira(e.yaw, Math.atan2(dx, dz), of.giro || 8, dt);
        const quer = Math.min(g.max * .72, g.f === 'arco' ? g.raio * .7 + (g.avanca || 0) * .7 : 99);
        if (of.arisco && e.fase === 1 && d < of.arisco) { ax = -dx / d * of.vel * .92; az = -dz / d * of.vel * .92; }
        else if (of.giro) { const v = d > quer ? of.vel * k * (ang < 1 ? 1 : .35) : 0; ax = Math.sin(e.yaw) * v; az = Math.cos(e.yaw) * v; }
        else if (d > quer) { ax = dx / d * of.vel * k; az = dz / d * of.vel * k; } else if (g.min && d < g.min) { ax = -dx / d * of.vel * .8; az = -dz / d * of.vel * .8; }
        else { const s = e.id % 2 ? 1 : -1; ax = -dz / d * s * of.vel * .3; az = dx / d * s * of.vel * .3; }
        if (e.tp > 3) e.prox = null;
        else if (e.pronto <= 0 && d <= Math.max(quer + .6, 2.5) && d >= (g.min || 0) * .8 && (!of.giro || g.costas || ang < .6)) {
          if (of.apara && S.n() < .3 && !e.seq) { e.est = 'guarda'; e.t = 0; e.batidas = 0; e.prox = null; e.pronto = .3; this.e('guardou', { e }); break; }
          this.preparar(e, g, a);
        }
        break;
      }
      case 'guarda': e.yaw = gira(e.yaw, Math.atan2(dx, dz), 9, dt); if (d > 5) { ax = dx / d * of.vel * .5; az = dz / d * of.vel * .5; } if (e.t > 1.25) { e.est = 'anda'; e.t = 0; } break;
      case 'carrega': {
        const g = e.g, u = e.t / g.carga, v = e.aviso;
        if (u < (g.mergulha ? .66 : .5) && (g.joga || g.f !== 'salva' && g.f !== 'faixas' && g.f !== 'placa') && !g.costas) { e.yaw = gira(e.yaw, Math.atan2(dx, dz), of.giro ? of.giro * 1.4 : 9, dt); if (g.f === 'alvo') { v.x = a.x; v.z = a.z; v.y = P.altura(a.x, a.z); } }
        v.t = e.t; if (g.f !== 'alvo' && g.f !== 'salva' && g.f !== 'faixas') { v.x = e.x; v.z = e.z; v.y = e.y; v.yaw = e.yaw + (g.vira ? PI : 0); }
        if (g.some) this.sumir(e, v, a, u); if (g.mergulha) this.mergulhar(e, v, u);
        if (g.pula && u > .5) { const w = lim((u - .5) / .5, 0, 1); if (e.p0 == null) e.p0 = { x: e.x, z: e.z }; e.alto = (of.asas ? 5.5 : 4) * 4 * w * (1 - w); e.x = mist(e.p0.x, v.x, suave(w)); e.z = mist(e.p0.z, v.z, suave(w)); P.resolver(e, e.r); }
        if (e.t >= g.carga) this.soltar(e, g, a);
        break;
      }
      case 'bate': {
        const g = e.g, T = g.corre || .16;
        if (g.avanca) {
          const v = g.avanca / T; e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; const bt = P.resolver(e, e.r);
          // Corrida: fere quem estiver no caminho, derrama ácido e, se achar uma parede, fica tonto.
          if (g.corre) {
            if (!e.pegou && Math.hypot(h.x - e.x, h.z - e.z) < e.r + h.r + .55) { e.pegou = 1; this.ferir(g.dano, e.x - Math.sin(e.yaw), e.z - Math.cos(e.yaw), { de: e, roxo: g.roxo }); if (e.est !== 'bate') break; }
            for (const q of this.ali) if (q.vivo && q.atrop !== e.nAt && Math.hypot(q.x - e.x, q.z - e.z) < e.r + q.r + .4) { q.atrop = e.nAt; this.ferirAliado(q, g.dano); }
            if ((e.tpo = (e.tpo || 0) - dt) <= 0) { e.tpo = .1; this.poca(e.x, e.z, 1.15, 3); }
            if (bt && g.tromba && e.t > .06) { e.est = 'tonto'; e.t = 0; e.tt = 1.8; e.prox = null; e.vx = e.vz = 0; this.e('trombou', { x: e.x, y: e.y, z: e.z, e }); break; }
          }
        }
        if (e.t >= T) { e.est = 'recupera'; e.t = 0; e.vx = e.vz = 0; }
        break;
      }
      // Golpe que fica ligado: varre de um lado ao outro ou anda atrás do alvo, batendo a cada tique.
      case 'sopra': {
        const g = e.g, v = e.aviso, w = e.t / g.dura; if (!v) { e.est = 'anda'; e.t = 0; break; }
        if (g.varre) e.yaw = e.yaw0 + e.lado * (2 * suave(w) - 1) * g.varre * RAD;
        if (g.anda) { e.yaw = gira(e.yaw, Math.atan2(dx, dz), 5, dt); if (d > 1.2) { ax = dx / d * of.vel * g.anda; az = dz / d * of.vel * g.anda; } }
        v.x = e.x; v.z = e.z; v.y = e.y; v.yaw = e.yaw; v.t = v.carga;
        // O tempo que passou do pulso conta para o seguinte. Com o passo limitado
        // a 50 ms e tiques de pelo menos 260 ms, cabe um pulso por quadro.
        if ((e.tq -= dt) <= 1e-9) {
          e.tq += g.tique; e.nq++; this.e('sopro', { e, g, v });
          if (this.dentroAviso(v, h.x, h.z, h.r) && !(h.ar && h.y - P.altura(h.x, h.z) > 1.4)) this.ferir(g.dano, e.x, e.z, { de: e, roxo: g.roxo });
          for (const q of this.ali) if (q.vivo && this.dentroAviso(v, q.x, q.z, q.r)) this.ferirAliado(q, g.dano * .7);
          if (g.poca && e.nq % 2) { const l = S.entre(.38, .92) * g.raio; this.poca(e.x + Math.sin(e.yaw) * l, e.z + Math.cos(e.yaw) * l, g.raio * .13, g.poca); }
        }
        if (e.est === 'sopra' && e.t >= g.dura) { v.fora = true; e.aviso = null; e.est = 'recupera'; e.t = 0; }
        break;
      }
      case 'recupera': if (e.t >= e.g.rec / k) {
        e.est = 'anda'; e.t = 0; e.pronto = e.g.seq ? 0 : S.entre(.25, .8) / (1 + this.grau.ataca * .25); e.ant = e.g.id; e.seq = !!e.g.seq;
        if (e.g.seq) { const i = of.golpes.indexOf(e.g); e.prox = of.golpes[i + 1]; e.tp = 0; if (d > e.prox.max * 1.3) { e.prox = null; e.seq = false; } } else e.prox = null;
      } break;
      case 'tonto': if (e.t >= e.tt) { e.est = 'anda'; e.t = 0; e.prox = null; } break;
      case 'quebrado': if (e.t >= (e.queb || 2.7)) { if (e.modo && e.queb) { e.hpM = e.hp; e.tm = 0; } e.queb = 0; e.est = 'anda'; e.t = 0; e.prox = null; e.pronto = .2; } break;
      case 'cai': if (e.t > (of.chefe ? 2.4 : 1.1)) e.some = Math.min(1, e.some + dt * (of.chefe ? .5 : .9)); if (e.some >= 1) e.fora = true; break;
    }
    if (e.modo && e.modo !== 'chao') this.assentar(e, dt); else if (e.est !== 'carrega') { const H = of.alt * 1.3; e.alto = !of.emerge ? 0 : e.est === 'entra' ? -H * (1 - suave(e.t / 1.2)) : e.est === 'cai' ? -Math.max(0, e.t - 1.7) * 2.4 : 0; e.p0 = null; e.sumido = 0; }
    e.vx = segue(e.vx, ax, e.est === 'quebrado' || e.est === 'tonto' ? 5 : 8, dt); e.vz = segue(e.vz, az, 8, dt);
    e.x += e.vx * dt; e.z += e.vz * dt; if (e.modo === 'ar') [e.x, e.z] = BT.geo.prende(P.salas[e.sala].f, e.x, e.z, 2.6); else P.resolver(e, e.r); e.y = segue(e.y, P.altura(e.x, e.z), e.modo === 'ar' ? 3 : 14, dt); e.passo += Math.hypot(e.vx, e.vz) * dt;
  }
  preparar(e, g, a) {
    const S = this.S, s = this.P.salas[e.sala]; e.est = 'carrega'; e.t = 0; e.g = g; e.tp = 0; if (g.espera) e.esp[g.id] = this.t + g.espera;
    const v = { f: g.f, x: g.f === 'alvo' ? a.x : e.x, z: g.f === 'alvo' ? a.z : e.z, y: e.y, yaw: e.yaw + (g.vira ? PI : 0), raio: g.raio, medida: (g.medida || 0) + (g.varre || 0), t: 0, carga: g.carga, cor: g.roxo ? 'b14dff' : e.of.avisa || e.of.cor, roxo: g.roxo, de: e.id };
    if (g.passo) v.passo = g.passo; if (g.joga) { v.f = 'nada'; v.oculto = 1; } if (g.some) v.oculto = 1;
    if (v.f === 'salva') { v.pts = [[a.x, a.z]]; for (let i = 1; i < g.n; i++) { const w = i / (g.n - 1) * 6.283 + S.n(), r = g.medida * S.entre(.6, 1.2); v.pts.push([a.x + Math.sin(w) * r, a.z + Math.cos(w) * r]); } v.pts = v.pts.filter(p => sd(s.f, p[0], p[1]) < 0); }
    if (g.f === 'placa') { v.q = this.escolherPlacas(e, g); v.pl = v.q.map(i => s.plat[i].f); v.x = v.pl[0].cx; v.z = v.pl[0].cz; v.y = s.y + s.cruz.h; v.raio = v.pl[0].R; }
    if (g.f === 'faixas') { v.x = s.cx; v.z = s.cz; v.y = this.P.altura(s.cx, s.cz); v.yaw = S.n() * PI; v.n = g.n; v.passoF = 7.4; v.desl = 0; }
    this.avisos.push(v); e.aviso = v; this.e('prepara', { e, g });
  }
  // Uma área de aviso acerta este ponto?
  dentroAviso(v, x, z, r) {
    const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz), fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), p = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); if (v.oculto) return false;
    switch (v.f) {
      case 'linha': return p > -.5 && p < v.raio + r && s < v.medida + r * .6;
      case 'arco': return d < v.raio + r && (d < 1 || p / d > Math.cos(v.medida * RAD));
      case 'garra': return p > -.5 && p < v.raio + r && Math.abs(s - (s > v.passo / 2 ? v.passo : 0)) < v.medida + r * .5;
      case 'pulso': case 'alvo': return d < v.raio + r * .6;
      case 'anel': return d < v.raio + r * .6 && d > v.medida - r * .4;
      case 'cruz': return Math.abs(p) < v.raio && s < v.medida + r * .6 || s < v.raio && Math.abs(p) < v.medida + r * .6;
      case 'salva': return v.pts.some(q => Math.hypot(x - q[0], z - q[1]) < v.raio + r * .5);
      case 'placa': return v.pl.some(f => sd(f, x, z) < .25);
      case 'faixas': { const q = ((dx * fz - dz * fx + v.desl) / v.passoF); return Math.abs(q - Math.round(q)) * v.passoF < v.medida + r * .5; }
    }
    return false;
  }
  soltar(e, g, a) {
    const v = e.aviso;
    if (g.dura) { e.est = 'sopra'; e.t = 0; e.tq = .05; e.nq = 0; v.ativo = 1; v.medida = g.medida || 0; e.yaw0 = e.yaw; e.lado = this.S.n() < .5 ? -1 : 1; this.e('batida', { v, g, e, x: v.x, y: v.y, z: v.z, dura: 1 }); return; }
    v.fora = true; v.bateu = true; e.aviso = null; e.est = 'bate'; e.t = 0;
    if (g.joga || g.atira) { this.arremessar(e, g, a); this.e('batida', { v, g, e, x: e.x, y: e.y, z: e.z, joga: 1 }); return; }
    if (g.corre) { e.pegou = 0; e.nAt = (e.nAt || 0) + 1; this.e('batida', { v, g, e, x: v.x, y: v.y, z: v.z, corre: 1 }); return; }
    const dano = g.dano * (e.copia ? .5 : 1), h = this.her;
    if (g.puxa || g.empurra || g.poca || g.berra) { this.soltarExtra(e, g, v, dano); return; }
    if (this.dentroAviso(v, h.x, h.z, h.r) && !(h.ar && (g.f === 'anel' || g.f === 'faixas' || g.f === 'pulso') && h.y - this.P.altura(h.x, h.z) > .9)) this.ferir(dano, e.x, e.z, { de: e, roxo: g.roxo });
    for (const q of this.ali) if (q.vivo && this.dentroAviso(v, q.x, q.z, q.r)) this.ferirAliado(q, dano * 1.4);
    this.e('batida', { v, g, e, x: v.x, y: v.y, z: v.z });
    if (g.f === 'faixas' && !v.eco) {
      const w = Object.assign({}, v, { t: 0, carga: .7, desl: v.passoF / 2, fora: false, bateu: false, eco: 1 }); this.avisos.push(w); w.solto = true;
      this.mais(.7, () => { if (w.fora) return; w.fora = true; w.bateu = true; if (this.dentroAviso(w, h.x, h.z, h.r) && !(h.ar && h.y - this.P.altura(h.x, h.z) > .9)) this.ferir(dano, h.x + 1, h.z, { roxo: 1 }); this.e('batida', { v: w, g, e, x: w.x, y: w.y, z: w.z }); });
    }
  }
  // Golpes com consequência: puxam, empurram, deixam ácido ou enfurecem a tropa.
  soltarExtra(e, g, v, dano) {
    const h = this.her, dentro = this.dentroAviso(v, h.x, h.z, h.r) && !(h.ar && (g.f === 'anel' || g.f === 'pulso') && h.y - this.P.altura(h.x, h.z) > .9), rola = h.ac && h.ac.k === 'esq', pegou = dentro && this.ferir(dano, e.x, e.z, { de: e, roxo: g.roxo });
    for (const q of this.ali) if (q.vivo && this.dentroAviso(v, q.x, q.z, q.r)) this.ferirAliado(q, dano * 1.4);
    this.e('batida', { v, g, e, x: v.x, y: v.y, z: v.z, pegou });
    const dx = h.x - e.x, dz = h.z - e.z, d = Math.hypot(dx, dz) || 1;
    if (g.puxa && pegou && !h.morto) { const l = Math.max(0, d - 2.1) * 7.6; h.ac = null; h.gua = false; h.ferT = .36; h.vx = -dx / d * l; h.vz = -dz / d * l; h.alto = 0; this.e('puxou', { e }); }
    if (g.empurra && dentro && !rola && !h.morto && (pegou || h.gua)) { const l = g.empurra * (pegou ? 1 : .45); h.vx = dx / d * l; h.vz = dz / d * l; if (pegou) { h.ac = null; h.ferT = Math.max(h.ferT, .4); } }
    if (g.berra) { this.frenesi = this.t + g.berra; this.e('berro', { x: e.x, y: e.y, z: e.z, e }); }
    if (g.poca) {
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), S = this.S;
      if (g.f === 'garra') for (let k = -1; k < 2; k++) for (const l of [3, 5.6, 8.2]) this.poca(v.x + fx * l + fz * k * g.passo, v.z + fz * l - fx * k * g.passo, .95, g.poca);
      else if (g.f === 'alvo') { const n = g.raio > 5 ? 5 : 0; this.poca(v.x, v.z, g.raio * (n ? .4 : .62), g.poca); for (let i = 0; i < n; i++) { const w = i / n * 6.283 + S.n(); this.poca(v.x + Math.sin(w) * g.raio * .8, v.z + Math.cos(w) * g.raio * .8, g.raio * .27, g.poca); } }
      else for (const [l, q] of [[.35, 0], [.62, .3], [.66, -.3], [.92, 0]]) this.poca(v.x + Math.sin(v.yaw + q) * g.raio * l, v.z + Math.cos(v.yaw + q) * g.raio * l, 1.3, g.poca);
    }
  }
  arremessar(e, g, a) {
    const S = this.S, s = this.P.salas[e.sala], k = e.esc || 1, x0 = e.x + Math.sin(e.yaw) * e.of.raio * k, z0 = e.z + Math.cos(e.yaw) * e.of.raio * k, y0 = e.y + (e.alto > 0 ? e.alto : 0) + e.of.alt * k * .85, bo = e.modo === 'ar' ? 1 : 0;
    if (g.atira) { const q = g.atira; for (let i = 0; i < q.n; i++) { const w = e.yaw + (i - (q.n - 1) / 2) * q.abre * RAD, sx = Math.sin(w), cz = Math.cos(w); this.proj.push({ ini: true, x: e.x + sx * .7, z: e.z + cz * .7, y: e.y + 1.15, vx: sx * q.v, vz: cz * q.v, yaw: w, l: .35, resta: 20, dano: g.dano, de: e, vis: q.vis }); } this.e('flecha', { x: e.x, y: e.y, z: e.z }); return; }
    const n = g.n || 1, gira_ = S.n() * 6.283;
    for (let i = 0; i < n; i++) { const w = gira_ + i * 2.4, r = i ? g.medida * S.entre(.55, 1.2) : 0, x = Math.sin(w) * r, z = Math.cos(w) * r; if (i && sd(s.f, a.x + x, a.z + z) > -.3) continue; this.jogar({ k: g.joga, de: e, alvo: a, x, z, x0: x0 + Math.sin(e.yaw) * 1.5 * bo, y0: y0 - .1 * bo, z0: z0 + Math.cos(e.yaw) * 1.5 * bo, T: g.voa, r: g.raio, dano: g.dano, poca: g.poca, espera: i * (g.atraso || 0) }); }
  }
  // Some na fumaça e reaparece nas costas do alvo.
  sumir(e, v, a, u) {
    if (u < .44) { if (!e.sumido) { e.sumido = 1; this.e('fumacinha', { x: e.x, y: e.y, z: e.z }); } e.imune = Math.max(e.imune || 0, .06); v.oculto = 1; return; }
    if (e.sumido !== 1) return; e.sumido = 2; v.oculto = 0; const P = this.P;
    for (const k of [0, .7, -.7, 1.4, -1.4, 2.3, -2.3, PI]) { const w = a.yaw + PI + k, x = a.x + Math.sin(w) * 2.4, z = a.z + Math.cos(w) * 2.4; if (P.livreEm(x, z)) { e.x = x; e.z = z; break; } }
    e.y = P.altura(e.x, e.z); e.yaw = Math.atan2(a.x - e.x, a.z - e.z); v.x = e.x; v.z = e.z; v.y = e.y; v.yaw = e.yaw; this.e('fumacinha', { x: e.x, y: e.y, z: e.z });
  }
  // Afunda no ácido, nada por baixo do piso e sai embaixo do alvo.
  mergulhar(e, v, u) {
    const H = e.of.alt * 1.3; if (e.p0 == null) { e.p0 = { x: e.x, z: e.z }; this.e('afunda', { x: e.x, y: e.y, z: e.z, r: e.of.raio }); }
    e.alto = u < .2 ? -H * suave(u / .2) : u < .9 ? -H : -H * (1 - suave((u - .9) / .1)); if (u > .1 && u < .92) e.imune = Math.max(e.imune || 0, .06);
    if (u > .2) { const w = suave(lim((u - .2) / .62, 0, 1)); e.x = mist(e.p0.x, v.x, w); e.z = mist(e.p0.z, v.z, w); this.P.resolver(e, e.r); }
  }
  explodirInimigo(x, z, r) { const h = this.her, d = Math.hypot(h.x - x, h.z - z) || 1; if (d < r) { h.vx = (h.x - x) / d * 14; h.vz = (h.z - z) / d * 14; h.ac = null; h.ferT = .3; } }

  /* ───────── Voos, áreas e coisas no chão ───────── */
  voos(dt) {
    for (const p of this.proj) {
      if (p.fora) continue;
      const v = Math.hypot(p.vx, p.vz) * dt; p.x += p.vx * dt; p.z += p.vz * dt; if (p.vy) p.y += p.vy * dt; p.resta -= v;
      if (p.resta <= 0 || !this.P.dentro(p.x, p.z, -.1)) { p.fora = true; continue; }
      if (p.ini) {
        const h = this.her;
        if (Math.hypot(h.x - p.x, h.z - p.z) < h.r + .25 && Math.abs(h.y + 1 - p.y) < 1.2) { const ap = h.gua && h.guaT < .22; if (h.inv > 0 || h.ac && h.ac.k === 'esq') { this.ferir(p.dano, p.x - p.vx, p.z - p.vz, { por: 'tiro' }); continue; } this.ferir(p.dano, h.x - p.vx, h.z - p.vz, { por: 'tiro' }); if (ap) { p.ini = false; p.vx *= -1.6; p.vz *= -1.6; p.yaw += PI; p.resta = 20; p.l = .8; p.dano = 40; p.pes = true; p.lista = new Set(); p.d = { e: 9, s: 4 }; } else p.fora = true; continue; }
        for (const a of this.ali) if (a.vivo && Math.hypot(a.x - p.x, a.z - p.z) < .7) { this.ferirAliado(a, p.dano); p.fora = true; break; }
      } else {
        const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
        for (const e of this.ini) { if (!e.vivo || e.est === 'nasce' || p.lista.has(e.id) || e.imune > 0 || voa(e, 1.4) && Math.abs(p.y - e.y - e.alto - e.of.alt * .4) > 2.4) continue; const dx = e.x - p.x, dz = e.z - p.z, f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); if (Math.abs(f) < 1 + v && l < p.l + e.r) { p.lista.add(e.id); this.acertar(e, p.dano, s, c, p.d.e || 4, p.d.s || 0, p.d.q || 3, { pes: p.pes, gelo: p.d.gelo }); if (p.lista.size === 1) this.freia(.02); } }
        const sl = this.P.salas[this.salaAtual]; if (sl) { for (const q of sl.quebra) if (q.vivo && Math.hypot(q.x - p.x, q.z - p.z) < p.l + .5) this.quebrar(q, sl); if (sl.tambores) for (const t of sl.tambores) if (t.hp > 0 && !p.lista.has(t) && Math.hypot(t.x - p.x, t.z - p.z) < p.l + 1) { p.lista.add(t); this.baterTambor(sl, t, p.dano); } }
      }
    }
    this.proj = this.proj.filter(p => !p.fora);
    for (const v of this.avisos) if (v.solto) v.t += dt;
    this.avisos = this.avisos.filter(v => !v.fora);
  }
  zona(dt) {
    const h = this.her;
    for (const z of this.zonas) {
      z.t -= dt; z.tk -= dt;
      if (z.k === 'acido') { if (this.t > (this.tAcido || 0) && z.t > .25 && z.dur - z.t > .2 && !h.ar && Math.hypot(h.x - z.x, h.z - z.z) < z.r && Math.abs(h.y - z.y) < 1) { this.tAcido = this.t + .5; this.corroer(); } continue; }
      if (z.k === 'luar') { // luar: acalma quem está dentro e cura quem chamou
        if (h.hp < h.max && Math.hypot(h.x - z.x, h.z - z.z) < z.r + .4) this.curar(z.cura * dt, true);
        if (z.tk <= 0) { z.tk = .5; for (const e of this.ini) if (e.vivo && e.est !== 'nasce' && !voa(e, 2.6) && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.r) { e.lento = Math.max(e.lento, 1.3); if (!e.of && e.ataca && e.est === 'anda' && this.S.n() < .7) { e.ataca = false; e.cd = 1.4; } this.acertar(e, this.forca() * z.d, 0, 0, 0, 0, 1, { eco: 1, gelo: 1 }); } }
      } else if (z.k === 'orbita') { z.ang += dt * 5.2; if (z.tk <= 0) { z.tk = .2; for (const e of this.ini) if (e.vivo && e.est !== 'nasce' && !voa(e, 2.6)) { const dx = e.x - h.x, dz = e.z - h.z, d = Math.hypot(dx, dz) || 1; if (d < z.r + 1 && d > z.r - 2.6) this.acertar(e, this.forca() * z.d, dx / d, dz / d, 3, 0, 1.4, { eco: 1, gelo: 1 }); } } }
      else if (z.tk <= 0) { z.tk = .28; for (const e of this.ini) if (e.vivo && e.est !== 'nasce' && e.est !== 'voo' && !voa(e, 2.6) && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.r) { if (e.queima > this.t) continue; e.queima = this.t + .26; this.acertar(e, this.forca() * z.d, 0, 0, 0, 0, .5, { eco: 1 }); } }
    }
    this.zonas = this.zonas.filter(z => z.t > 0);
  }
  coisas(dt) {
    const h = this.her;
    for (const i of this.itens) {
      i.t += dt; const g = this.P.altura(i.x, i.z) + .45, dx = h.x - i.x, dz = h.z - i.z, d = Math.hypot(dx, dz) || 1;
      if (i.t > .55 && (i.k === 'brasa' || d < 3.4 && h.hp < h.max)) { const v = Math.min(22, 5 + i.t * 12); i.x += dx / d * v * dt; i.z += dz / d * v * dt; i.y = segue(i.y, h.y + 1, 7, dt); } else { i.vy -= 16 * dt; i.y += i.vy * dt; i.x += i.vx * dt; i.z += i.vz * dt; if (i.y < g) { i.y = g; i.vy *= -.35; i.vx *= .5; i.vz *= .5; } }
      if (d < 1 && i.t > .3 && (i.k === 'brasa' || h.hp < h.max)) { i.fora = true; if (i.k === 'brasa') this.ganhar(1); else this.curar(20); this.e('pegou', { k: i.k, x: i.x, y: i.y, z: i.z }); }
    }
    this.itens = this.itens.filter(i => !i.fora);
  }
  ganhar(n) { this.run.brasas += n; }

  /* ───────── Salas ───────── */
  salas(dt) {
    const P = this.P, h = this.her, S = this.S, id = P.salaEm(h.x, h.z);
    if (this.nexus) { this.salaAtual = 0; return; }
    if (this.resta > 0 && (this.resta -= dt) <= 0) { this.run.venceu = true; this.fim = 'vitoria'; }
    if (id >= 0 && sd(P.salas[id].f, h.x, h.z) < -1.9 && id !== this.salaAtual) this.entrar(P.salas[id]);
    for (const s of P.salas) {
      if (s.onda > 0 && s.onda < s.R * 2.6) s.onda += dt * 21;
      if (s.tambores) for (const t of s.tambores) t.bate = Math.max(0, (t.bate || 0) - dt * 5);
      if (s.estado !== 'luta') continue;
      s.tt += dt; s.ts -= dt;
      let viv = 0; for (const e of this.ini) if (e.vivo && e.sala === s.id && !e.of) viv++;
      const nascidosAntes = s.nasc;
      const lim_ = Math.min(this.limite, s.tipo === 'patio' ? 78 : s.tipo === 'tesouro' ? 30 : 62);
      const duelo = s.ofi && s.ofi.vivo && s.tipo !== 'arena';
      const caiu = s.oficial && s.ofi && !s.ofi.vivo;
      if (caiu) { /* sem oficial, ninguém mais chega */ } else if (s.nasc < s.tropa && viv < lim_ && s.ts <= 0) this.esquadra(s, Math.min(S.int(12, 17), s.tropa - s.nasc, lim_ - viv + 4));
      else if (duelo && viv < 34 && s.ts <= 0) this.esquadra(s, S.int(9, 13)); // o reforço só para quando o oficial cai
      // A última onda já conta neste passo, antes de decidir se a porta abre.
      viv += s.nasc - nascidosAntes;
      s.vivos = viv;
      // As últimas cascas perdem a força sozinhas: ninguém precisa caçar sobrevivente.
      if (!s.oficial && s.nasc >= s.tropa && viv > 0 && viv <= 7 && (s.fimR = (s.fimR || 0) + dt) > 2.5) { s.fimR = -9; this.desabar(s); }
      if (s.oficial && !s.ofi && (s.baixas >= s.tropa * .38 || s.tt > 42)) { const q = s.cruz ? { x: s.cx, z: s.cz } : this.ex.desce && s.tipo === 'arena' ? { x: s.cx + s.fx * 6, z: s.cz + s.fz * 6 } : this.lugar(s, 9); this.chamarOficial(s, s.oficial, q.x, q.z); if (!BT.OFICIAIS[s.oficial].chefe && S.n() < .6) this.abrirMissao('duelo', { t: 45, sala: s.id }); }
      if (s.tipo === 'guarnicao' && !s.mens && s.baixas > s.tropa * .2 && S.n() < dt * .16) { s.mens = 1; this.soltarMensageiro(s); }
      const venceu = s.oficial ? caiu : s.nasc >= s.tropa && viv === 0;
      if (s.oficial && BT.OFICIAIS[s.oficial].chefe && !s.ofi && s.tt > .4) { this.chamarOficial(s, s.oficial, s.cx + (s.cruz ? 0 : s.fx * 5), s.cz + (s.cruz ? 0 : s.fz * 5)); }
      // As bombas de ácido cospem em quem chegou, uma de cada vez, até quebrarem.
      if (s.tambores && this.ex.desce && s.tt > 3 && (s.tb = (s.tb || 0) - dt) <= 0) { const L = s.tambores.filter(t => t.hp > 0); if (L.length) { s.tb = 4.4 - L.length * .75; const t = S.um(L); this.jogar({ k: 'jato', alvo: h, x: 0, z: 0, x0: t.x, y0: t.y + 2.3, z0: t.z, T: 1.1, r: 2.1, dano: 6, poca: 3 }); } }
      if (venceu && s.tipo === 'arena') { if (!s.fimT) s.fimT = 1; else if ((s.fimT += dt) > (this.ex.limpa ? 4 : 5.2)) { if (this.ex.limpa) this.limpar(s); else { this.run.venceu = true; this.fim = 'vitoria'; } } if (s.fimT === 1) this.desabar(s); continue; }
      // A tropa desaba em volta do oficial caído; só depois a vela acende.
      if (venceu && s.oficial) { if (!s.fimT) this.desabar(s); s.fimT = (s.fimT || 0) + dt; if (s.fimT < .85) continue; }
      if (venceu) this.capturar(s);
    }
    const s = P.salas[this.salaAtual];
    if (s) {
      if (s.tipo === 'santuario' && !s.usada && Math.hypot(h.x - s.cx, h.z - s.cz) < 3.4) { s.usada = true; this.curar(h.max * .5); this.run.chama = Math.min(this.run.chamaMax, this.run.chama + 50); this.e('fonte', { x: s.cx, y: s.y, z: s.cz }); }
      if (s.saida && s.estado === 'livre' && !this.fim && !this.devendo && Math.hypot(h.x - s.saida.x, h.z - s.saida.z) < 2.6) { this.fim = 'andar'; this.e(this.ex.desce ? 'descer' : 'subir', { x: s.saida.x, y: s.y, z: s.saida.z }); }
    }
  }
  lugar(s, m) { const h = this.her, S = this.S; let b = null, bd = 1e9; for (const q of s.bocas) { const d = Math.abs(Math.hypot(q.x - h.x, q.z - h.z) - m - 3) + S.n() * 5; if (d < bd) { bd = d; b = q; } } return b; }
  entrar(s) {
    const antes = this.salaAtual; this.salaAtual = s.id; s.vista = true; const P = this.P, S = this.S, h = this.her, pp = this.pp;
    for (const v of s.vizinhas) P.salas[v].conhecida = true;
    if (s.estado !== 'bruma') { this.e('voltou', { s }); return; }
    if (s.tipo === 'santuario') { s.estado = 'livre'; s.onda = .1; this.run.salas++; this.e('sala', { s, paz: 1 }); return; }
    s.estado = 'luta'; s.tt = 0; s.ts = 2.4; s.nasc = 0; s.baixas = 0;
    if (s.tipo !== 'entrada' || (this.ex.num && s.tropa > 0)) for (const p of P.portas) if (p.sala === s.id && !p.fechada) { p.fechada = true; p.prende = 1; }
    this.e('sala', { s });
    if (s.tipo === 'arena') return;
    // A tropa espera em fileiras, de frente para quem entra, e parte junto.
    const dx = s.cx - h.x, dz = s.cz - h.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    const n = Math.min(s.tropa, s.tipo === 'entrada' ? 18 : s.tipo === 'tesouro' ? 18 : s.tipo === 'patio' ? 60 : 44), col = s.R < 13 ? 6 : 10;
    for (let i = 0; i < n; i++) {
      const c = i % col - (col - 1) / 2, f = Math.floor(i / col), x = s.cx - ux * (2.5 - f * 1.6) - uz * c * 1.45, z = s.cz - uz * (2.5 - f * 1.6) + ux * c * 1.45;
      if (sd(s.f, x, z) > -1) continue;
      let t = s.tipo === 'entrada' ? (i < 9 ? pp.enxame : pp.linha) : f === 0 && this.P.andar > 0 && S.n() < .3 ? pp.muro : this.tipoDe();
      if (s.tipo === 'tesouro' && i < 2) t = pp.bruto; else if (t === pp.bruto && i > 3) t = pp.corpo;
      this.nascer(t, x, z, s.id, 'forma', { yaw: Math.atan2(-ux, -uz), espera: .75 + f * .22 + S.n() * .25 }); s.nasc++;
    }
    if (s.tipo === 'patio') this.abrirMissao('contagem', { alvo: Math.round(s.tropa * .62), t: 42, sala: s.id });
    if (s.tipo === 'resgate') { const e = this.suzume(s.aoi.x - s.fx * 2.2, s.aoi.z - s.fz * 2.2); e.isca = true; this.abrirMissao('resgate', { sala: s.id }); this.e('fala', Object.assign({ ret: this.pp.amigo }, this.ex.falas.resgate)); }
    if (s.tipo === 'tambores') { this.tambores = 1; this.abrirMissao('tambores', { alvo: 3, sala: s.id }); }
    if (this.P.andar === 1 && s.tipo === 'guarnicao' && !this.jaCad) { this.jaCad = 1; this.abrirMissao('cadeia', { alvo: 100, t: 60, sala: s.id }); }
  }
  esquadra(s, n) {
    const q = this.lugar(s, 9), S = this.S; s.ts = S.entre(.8, 1.7);
    this.e('boca', { x: q.x, y: this.P.altura(q.x, q.z), z: q.z });
    for (let i = 0; i < n; i++) { const a = S.n() * 6.28, r = S.entre(.3, 3); this.nascer(i === 0 && this.P.andar > 0 && S.n() < .16 ? this.pp.bruto : this.tipoDe(), q.x + Math.sin(a) * r, q.z + Math.cos(a) * r, s.id, 'nasce', { t: -i * .05, yaw: Math.atan2(s.cx - q.x, s.cz - q.z) }); s.nasc++; }
  }
  desabar(s) {
    const c = s.ofi || s.aoi || { x: s.cx, z: s.cz };
    for (const e of this.ini) if (e.vivo && e.sala === s.id && !e.of) { const d = Math.hypot(e.x - c.x, e.z - c.z); e.ataca = false; e.cd = 9; this.mais(.25 + d * .045, () => { if (!e.vivo) return; const l = d || 1; this.derrubar(e, (e.x - c.x) / l, (e.z - c.z) / l, 6, 5, {}); }); }
  }
  // O chefe se foi pelo ralo: a água limpa corre pela sala antes do fim.
  limpar(s) { s.estado = 'livre'; s.onda = .1; this.resta = 2.7; for (const z of this.zonas) if (z.k === 'acido') z.t = Math.min(z.t, .5); this.e('limpou', { s, x: s.ofi.x, y: this.P.altura(s.ofi.x, s.ofi.z), z: s.ofi.z, amiga: this.ali.some(a => a.nome && a.vivo) }); }
  capturar(s) {
    s.estado = 'livre'; s.onda = .1; this.run.salas++; this.desabar(s); for (const z of this.zonas) if (z.k === 'acido') z.t = Math.min(z.t, .5);
    for (const p of this.P.portas) if (p.prende && p.sala === s.id) { p.fechada = false; p.prende = 0; }
    this.e('capturada', { s, x: s.aoi ? s.aoi.x : s.cx, y: s.y, z: s.aoi ? s.aoi.z : s.cz });
    const S = this.S, ax = s.aoi ? s.aoi.x - s.fx * 2.4 : s.cx, az = s.aoi ? s.aoi.z - s.fz * 2.4 : s.cz;
    const br = { entrada: 3, patio: 12, guarnicao: 10, tesouro: 26, resgate: 8, tambores: 10, escada: 16 }[s.tipo] || 0;
    this.mais(.7, () => { for (let i = 0; i < br; i++) this.item('brasa', ax, az); for (let i = 0; i < (s.tipo === 'patio' ? 2 : 1); i++) this.item('dango', ax, az); });
    if (s.tambores) { this.tambores = 0; this.fecharMissao('tambores', s.tambores.every(t => t.hp <= 0)); }
    this.mis.forEach(m => { if (m.est === 'ativa' && m.sala === s.id && m.id !== 'resgate' && m.id !== 'cadeia') this.fecharMissao(m.id, m.id === 'contagem' ? m.n >= m.alvo : false); });
    if (s.tipo === 'resgate') { this.fecharMissao('resgate', this.run.suzume); for (const a of this.ali) a.isca = false; }
    if (s.tipo === 'guarnicao') {
      this.acesas++; const n = 2 + (this.b('estandarte') ? 3 : 0);
      this.mais(1.1, () => { for (let i = 0; i < n && this.ali.length < 9; i++) this.nascer(this.pp.aliado, ax + S.entre(-2, 2), az + S.entre(-2, 2), s.id, 'anda'); this.e('reforco', { n }); });
      if (this.acesas >= this.cfg.aoi) this.mais(1.9, () => { for (const p of this.P.portas) if (p.selo) { p.fechada = false; p.selo = 0; } this.e('selo'); });
    }
    if (s.tipo === 'escada') this.run.silabas.push(this.cfg.silaba);
    if (s.tipo === 'guarnicao' || s.tipo === 'escada' || s.tipo === 'tesouro') { this.devendo = true; this.mais(2.3, () => { this.devendo = false; this.e('bencao'); }); }
  }
  sortearBencaos(n) { const l = Object.keys(BT.BENCAOS).filter(k => !this.run.bencaos[k]); return this.S.baralha(l).slice(0, n || 3); }
  abencoar(k) { this.run.bencaos[k] = 1; if (k === 'vento') this.her.cargas++; this.e('abencoado', { k }); }

  /* ───────── Missões no meio da batalha ───────── */
  abrirMissao(id, o) { if (this.mis.some(m => m.id === id && m.est === 'ativa')) return; const m = Object.assign({ id, est: 'ativa', n: 0, alvo: 0, t: 0 }, o); m.max = m.t; this.mis.push(m); this.e('missao', { m }); return m; }
  fecharMissao(id, ok) {
    const m = this.mis.find(m => m.id === id && m.est === 'ativa'); if (!m) return;
    m.est = ok ? 'feita' : 'falhou'; m.fimT = 0; this.e('missaoFim', { m, ok });
    if (ok) { this.run.missoes++; const h = this.her; for (let i = 0; i < 8; i++) this.item('brasa', h.x + this.S.entre(-2, 2), h.z + this.S.entre(-2, 2)); this.run.chama = Math.min(this.run.chamaMax, this.run.chama + 25); }
    else if (id === 'mensageiro') { const s = this.P.salas[m.sala]; s.tropa += 14; s.ts = 0; const q = this.lugar(s, 9); for (let i = 0; i < 2; i++) this.nascer(this.pp.bruto, q.x + i, q.z, s.id); }
  }
  missoes(dt) {
    for (const m of this.mis) {
      if (m.est !== 'ativa') { m.fimT += dt; continue; }
      if (m.id === 'contagem' && m.n >= m.alvo) { this.fecharMissao(m.id, true); continue; }
      if (m.id === 'cadeia') { m.n = Math.max(m.n, this.cadeia); if (m.n >= m.alvo) { this.fecharMissao(m.id, true); continue; } }
      if (m.max && (m.t -= dt) <= 0) this.fecharMissao(m.id, false);
    }
    this.mis = this.mis.filter(m => m.est === 'ativa' || m.fimT < 3);
  }
  soltarMensageiro(s) {
    const h = this.her; let a = s.bocas[0], b = s.bocas[0], m = -1;
    for (const p of s.bocas) for (const q of s.bocas) { const d = Math.hypot(p.x - q.x, p.z - q.z) - Math.hypot(q.x - h.x, q.z - h.z) * -.3; if (d > m) { m = d; a = p; b = q; } }
    const e = this.nascer(this.pp.enxame, a.x, a.z, s.id, 'anda', { mens: b, hp: 34 * this.grau.vida, max: 34 * this.grau.vida }); e.dist0 = Math.hypot(b.x - a.x, b.z - a.z);
    this.abrirMissao('mensageiro', { sala: s.id, e });
  }
  correrMensageiro(e, dt, k) {
    const b = e.mens, dx = b.x - e.x, dz = b.z - e.z, d = Math.hypot(dx, dz) || 1, v = 3.3 * k;
    if (d < 1.2) { e.vivo = false; e.fora = true; this.e('boca', { x: e.x, y: e.y, z: e.z }); this.fecharMissao('mensageiro', false); return; }
    const w = Math.sin(this.t * 3 + e.sem * 9) * .5; e.vx = segue(e.vx, (dx / d - dz / d * w) * v, 8, dt); e.vz = segue(e.vz, (dz / d + dx / d * w) * v, 8, dt);
    e.x += e.vx * dt; e.z += e.vz * dt; this.P.resolver(e, e.r); e.yaw = gira(e.yaw, Math.atan2(e.vx, e.vz), 10, dt); e.y = segue(e.y, this.P.altura(e.x, e.z), 14, dt); e.passo += v * dt;
  }
};

/* ───────── Robô: joga sozinho. Serve para testar as regras sem abrir o navegador e para a demonstração. ───────── */
BT.Robo = class {
  constructor(b, S) { this.b = b; this.S = S || new Sorte(b.run.semente + 99); this.t = 0; this.hab = .8; this.nav = null; }
  // Quando vale gastar a habilidade do povo: cura espera a vida cair; dano espera gente em volta.
  querPovo(near, of, d) { const b = this.b, h = b.her, u = h.hp / h.max, k = b.hab.id, gente = near > 6 || of && d < 6; if (k === 'jeito') return h.cds.filter(c => c > 2).length >= 2 || u < .5; if (k === 'planar' || k === 'luar') return u < .8 && near > 1 || near > 12; if (k === 'noite') return u < .75 || near > 11; return gente; }
  pensa(dt) {
    const b = this.b, h = b.her, P = b.P, S = this.S, en = { mx: 0, mz: 0 };
    this.t -= dt; this.tn = (this.tn || 0) - dt;
    const p = b.perto(h.x, h.z, 30), s = P.salas[b.salaAtual];
    if (b.cruz && b.cruz.nivel > .1 && s === b.cruz.s && s.ofi) return this.naCruz(dt, en);
    if (this.perigo(dt, en)) return en;
    if (h.hp < h.max * .45) { let q = null, m = 24; for (const i of b.itens) if (i.k === 'dango') { const d = Math.hypot(i.x - h.x, i.z - h.z); if (d < m) { m = d; q = i; } } if (q) { en.mx = q.x - h.x; en.mz = q.z - h.z; if (S.n() < .3) return en; } }
    let alvo = null; const of = s && s.ofi && s.ofi.vivo ? s.ofi : null;
    if (of && S.n() < .97) alvo = of; else if (p) alvo = p;
    if (s && s.tambores && s.estado === 'luta') for (const t of s.tambores) if (t.hp > 0) { alvo = t; break; }
    if (alvo) {
      const dx = alvo.x - h.x, dz = alvo.z - h.z, d = Math.hypot(dx, dz) || 1; en.mx = dx / d; en.mz = dz / d;
      const near = b.ini.filter(e => e.vivo && Math.hypot(e.x - h.x, e.z - h.z) < 5).length;
      if (d < 3 + alvo.r || near > 2) { if (d < 2.4) en.mx = en.mz = 0; this.bater(en, near, of, d); }
      return en;
    }
    return this.andar_(en, s, dt);
  }
  // Escolhe o golpe da vez.
  bater(en, near, of, d) {
    const b = this.b, h = b.her, S = this.S; if (this.t > 0) return; this.t = S.entre(.09, .2);
    const r = S.n();
    if (b.run.chama >= 100 && (near > 11 || of && d < 7)) en.tec = 4;
    else if (h.cdP <= 0 && r < .3 && this.querPovo(near, of, d)) en.tec = 5;
    else if (r < .1) { const k = S.int(1, 3); if (h.cds[k - 1] <= 0) en.tec = k; else en.atq = 1; }
    else if (h.n >= 3 && r < .5 || r < .16) en.forte = 1; else en.atq = 1;
  }
  perigo(dt, en) {
    const b = this.b, h = b.her, S = this.S;
    // Perigo: esquiva ou apara conforme a cor do aviso.
    for (const v of b.avisos) { const f = v.carga - v.t; if (f < .2 && f > .02 && !v.visto && !v.pl && v.k == null && b.dentroAviso(v, h.x, h.z, .6)) { v.visto = 1; if (S.n() < this.hab) { if (v.roxo || S.n() < .5) { const a = Math.atan2(h.x - v.x, h.z - v.z) + 1.2; en.mx = Math.sin(a); en.mz = Math.cos(a); en.esq = 1; return en; } this.gua = .3; } } }
    // Ácido no chão e golpe contínuo: sai de dentro antes de voltar a bater.
    for (const v of b.avisos) if (v.ativo && b.dentroAviso(v, h.x, h.z, 1) && S.n() < this.hab) { const a = Math.atan2(h.x - v.x, h.z - v.z) + (v.f === 'pulso' ? 0 : 1.3); en.mx = Math.sin(a); en.mz = Math.cos(a); if (S.n() < .12) en.esq = 1; return en; }
    if (!(this.gua > 0)) for (const z of b.zonas) if (z.k === 'acido' && z.t > .3) { const dx = h.x - z.x, dz = h.z - z.z, d = Math.hypot(dx, dz) || .01; if (d < z.r + .1) { if (this.fugaZ !== z) { this.fugaZ = z; this.foge = S.n() < this.hab; } if (this.foge) { en.mx = dx / d; en.mz = dz / d; return en; } } }
    if (this.gua > 0) { this.gua -= dt; en.gua = true; return en; }
    return null;
  }
  // Sem ninguém por perto: segue para a próxima sala.
  andar_(en, s, dt) {
    const b = this.b, h = b.her, P = b.P; let q = null;
    if (s && s.estado === 'livre' && s.saida) q = s.saida;
    else {
      const ok = x => P.corr.some(c => (c.a === x.id && P.salas[c.b].vista || c.b === x.id && P.salas[c.a].vista) && !(c.pa.selo || c.pb.selo));
      const l = P.salas.filter(x => x.estado === 'bruma' && ok(x)).sort((a, c) => (a.tipo === 'escada' ? 1e3 : 0) - (c.tipo === 'escada' ? 1e3 : 0) || Math.hypot(a.cx - h.x, a.cz - h.z) - Math.hypot(c.cx - h.x, c.cz - h.z));
      if (l[0]) q = { x: l[0].cx + (l[0].tipo === 'santuario' ? 2.4 : 0), z: l[0].cz };
      if (s && s.tipo === 'santuario' && !s.usada) q = { x: s.cx, z: s.cz + 2.6 };
    }
    if (q) {
      if (!this.nav) { this.nav = new BT.Plano(0, 0); }
      const n = this.nav; n.nav = Object.assign({}, P.nav, { dist: n.nav ? n.nav.dist : new Int16Array(P.nav.dist.length), fila: n.nav ? n.nav.fila : new Int32Array(P.nav.fila.length) });
      if (this.tn <= 0) { this.tn = .5; n.caminho(q.x, q.z); }
      const d = Math.hypot(q.x - h.x, q.z - h.z);
      let v = d < 3.5 ? [(q.x - h.x) / (d || 1), (q.z - h.z) / (d || 1)] : n.rumo(h.x, h.z);
      // Duas casas diagonais podem ficar separadas mesmo cabendo um herói
      // entre os obstáculos. Só o piloto procura uma rota em escala mais fina.
      if (d >= 3.5 && !v[0] && !v[1]) {
        if (!this.guiaFina) {
          this.guiaFina = Object.create(P);
          this.guiaFina.prepararCaminho(P.nav.L / 2);
        }
        const g = this.guiaFina;
        if (q.x !== g.alvoX || q.z !== g.alvoZ) {
          g.caminho(q.x, q.z);
          g.alvoX = q.x; g.alvoZ = q.z;
        }
        v = g.rumo(h.x, h.z);
      }
      en.mx = v[0]; en.mz = v[1];
      // Andou reto contra um objeto redondo e parou: contorna pelo lado por um instante.
      this.pt = (this.pt || 0) + dt; if (this.pt > .4) { this.des = Math.hypot(h.x - this.px, h.z - this.pz) < .25 ? (this.des > 0 ? this.des : .7) : 0; this.pt = 0; this.px = h.x; this.pz = h.z; }
      if (this.des > 0) { this.des -= dt; const c = Math.cos(1.25), z = Math.sin(1.25); [en.mx, en.mz] = [en.mx * c + en.mz * z, en.mz * c - en.mx * z]; }
    }
    return en;
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
