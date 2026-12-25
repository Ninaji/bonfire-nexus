// Dragão do esgoto: a arena em cruz, o ácido que sobe e o ciclo de luta em três modos.
// No ar (só desce na rasante) → aparou, ele cai → no chão, de perto → no ácido, nadando na cruz → no ar outra vez.
// São ganchos da batalha comum: sem P.cruz nada daqui roda, e o Castelo Dobrado continua igual.
(function (G) {
'use strict';
const BT = G.BT, { lim, mist, suave, volta, segue, gira } = BT, sd = BT.geo.sd, PI = Math.PI, RAD = PI / 180, B = BT.Batalha.prototype, hip = Math.hypot;

/* ───────── A cruz ───────── */
// Traz o ponto para dentro de um contorno convexo, a m metros da borda.
const prende = BT.geo.prende = (f, x, z, m) => { for (let k = 0; k < 8; k++) { let ok = 1; for (const q of f.pl) { const d = q.nx * x + q.nz * z - q.d + m; if (d > 1e-3) { x -= q.nx * d; z -= q.nz * d; ok = 0; } } if (ok) break; } return [x, z]; };
const NAGUA = -1.12; // quanto o corpo afunda quando nada: só as costas, o pescoço e as asas ficam de fora

B.prepararCruz = function () { const s = this.P.cruz; this.P.nivelA = null; this.cruz = { s, c: s.cruz, nivel: 0, alvo: 0, y0: s.y - .3, y1: s.y + s.cruz.y, dentro: 0, prox: 0 }; };
// Em qual plataforma está o ponto, contando m metros para dentro da borda. -1 é canal ou parede.
B.platEm = function (x, z, m) { const L = this.cruz.s.plat; for (let i = 0; i < L.length; i++) if (sd(L[i].f, x, z) < -(m || 0)) return i; return -1; };
B.platPerto = function (x, z) { const L = this.cruz.s.plat; let m = 1e9, r = 0; L.forEach((p, i) => { const d = sd(p.f, x, z); if (d < m) { m = d; r = i; } }); return r; };
B.noAcido = function (x, z) { const c = this.cruz; return !!c && c.nivel > .5 && sd(c.s.f, x, z) < .6 && this.P.altura(x, z) < this.P.nivelA - .05; };
// Coordenadas da cruz: a corre no braço da entrada, b no braço que atravessa.
B.emCruz = function (x, z) { const s = this.cruz.s, c = this.cruz.c, dx = x - s.cx, dz = z - s.cz; return [dx * c.ux + dz * c.uz, dx * c.vx + dz * c.vz]; };
B.daCruz = function (a, b) { const s = this.cruz.s, c = this.cruz.c; return [s.cx + c.ux * a + c.vx * b, s.cz + c.uz * a + c.vz * b]; };
// O ponto dos canais mais perto de alguém: onde o dragão encosta para morder.
B.canalPerto = function (x, z) { const [a, b] = this.emCruz(x, z), L = this.cruz.c.bracos, ma = a > 0 ? L[2].l : L[0].l, mb = b > 0 ? L[1].l : L[3].l, pa = lim(a, -ma + 3.4, ma - 3.4), pb = lim(b, -mb + 3.4, mb - 3.4), da = hip(a - pa, b), db = hip(a, b - pb); return da < db ? { a: pa, b: 0, d: da } : { a: 0, b: pb, d: db }; };

B.encher = function () { const c = this.cruz; if (!c || c.alvo) return; c.alvo = 1; this.e('encheu', { s: c.s, T: 3.2 }); };
// O nível sobe devagar para dar tempo de subir numa plataforma. Quem fica dentro queima enquanto não sair.
B.acidoDaCruz = function (dt) {
  const c = this.cruz, P = this.P, h = this.her, a = h.ac; if (c.nivel !== c.alvo) { c.nivel = c.alvo > c.nivel ? Math.min(c.alvo, c.nivel + dt / 3.2) : Math.max(c.alvo, c.nivel - dt / 2.4); P.nivelA = mist(c.y0, c.y1, c.nivel); }
  if (c.limpa || c.nivel < .55 || h.morto || h.ar || h.alto > .35 || a && (a.k === 'esq' || a.cruza && a.t < a.cruza) || !this.noAcido(h.x, h.z)) { c.dentro = 0; return; }
  if (!c.dentro) this.e('pisouAcido', { x: h.x, y: P.nivelA, z: h.z }); c.dentro += dt; if (c.dentro < .1 || this.t < c.prox) return; c.prox = this.t + .42; this.corroer(5.2);
};
/* Todo avanço que terminaria no ácido se ajeita: se há outra plataforma logo ali, o passo estica até ela; se não há, para na beira.
   Devolve o tamanho do avanço e se ele atravessa o canal. */
B.alcance = function (x, z, yaw, v, mais) {
  const s = Math.sin(yaw), c = Math.cos(yaw), em = (d, m) => this.platEm(x + s * d, z + c * d, m); let molha = false; for (let d = .2; d <= v + .01 && !molha; d += .2) molha = this.noAcido(x + s * d, z + c * d); if (!molha) return { v, cruza: 0 };
  for (let d = v; d <= v + mais; d += .15) if (em(d, .14) >= 0) return { v: d + .06, cruza: 1 };
  if (em(0) >= 0) for (let d = v; d > 0; d -= .1) if (em(d, .02) >= 0) return { v: d, cruza: 0 };
  return { v, cruza: 0 };
};
// Prende o avanço de uma ação ao que alcance() decidir.
B.ajeitar = function (ac, mais) { const h = this.her, d = ac.d, f = d.salto ? d.salto[1] : d.passo ? d.passo[1] : 0; if (!this.cruz || this.cruz.nivel < .5 || !(ac.vai > 0)) return; const q = this.alcance(h.x, h.z, ac.yaw, ac.vai, mais); ac.vai = q.v; ac.cruza = q.cruza ? f + .06 : 0; ac.y0 = h.y; };

/* ───────── O ciclo ───────── */
// Devolve true quando cuidou do quadro; false deixa o oficial comum trabalhar (no chão e nos golpes de sempre).
B.dragao = function (e, dt) {
  const of = e.of, C = of.ciclo, P = this.P, h = this.her, S = this.S, c = this.cruz, s = c.s, k = (e.lento > 0 ? .8 : 1) * (e.fase > 2 ? 1.14 : 1);
  if (e.tm == null) { e.modo = e.modo || 'nasce'; e.tm = 0; e.hpM = e.hp; e.ip = 0; e.nr = 0; e.volta = 0; e.lado = S.n() < .5 ? -1 : 1; e.altoQ = 0; e.orb = Math.atan2(e.x - h.x, e.z - h.z); }
  const dx = h.x - e.x, dz = h.z - e.z, d = hip(dx, dz) || 1, rumo = Math.atan2(dx, dz), ang = Math.abs(volta(rumo - e.yaw)); e.olha = Math.atan2(h.y + h.alto + 1.1 - e.y - (e.alto || 0) - 2.3, Math.max(2, d - 1.5));
  const conta = () => { e.t += dt; e.flash = Math.max(0, e.flash - dt * 6); if (e.lento > 0) e.lento -= dt; if (e.pronto > 0) e.pronto -= dt; if (e.imune > 0) e.imune -= dt; };
  const mover = (ax, az, f, dentro) => { e.vx = segue(e.vx, ax, f, dt); e.vz = segue(e.vz, az, f, dt); e.x += e.vx * dt; e.z += e.vz * dt; [e.x, e.z] = prende(s.f, e.x, e.z, dentro || 2.6); e.passo += hip(e.vx, e.vz) * dt; };
  if (e.est !== 'quebrado') e.tm += dt;
  switch (e.est) {
    case 'entra': conta(); { const H = of.alt * 1.3; e.alto = -H * (1 - suave(lim(e.t / 1.2, 0, 1))); } if (e.t > .8) this.encher(); if (e.t > 2) this.decolar(e, 1); return true;
    // Sobe do tanque num jorro. É na decolagem que a tropa sai do ácido.
    case 'decola': {
      conta(); const T = e.seco ? 1 : 1.55, a = e.seco ? 0 : .32, u = e.t / T; e.imune = Math.max(e.imune || 0, .06); e.yaw = gira(e.yaw, rumo, 4, dt); [e.x, e.z] = [segue(e.x, s.cx, 5, dt), segue(e.z, s.cz, 5, dt)]; e.y = segue(e.y, P.altura(e.x, e.z), 10, dt);
      if (u < a) e.alto = mist(e.a0, -3.4, suave(u / a)); else { if (!e.saiu) { e.saiu = 1; this.e('decolou', { e, x: e.x, y: P.nivelA || e.y, z: e.z }); this.reforcoDoAcido(e.volta > 1 ? 7 + e.fase : 6); } const w = (u - a) / (1 - a); e.alto = mist(e.seco ? e.a0 : -3.4, 5.3, 1 - Math.pow(1 - lim(w, 0, 1), 2.4)); }
      if (u >= 1) { this.mudarModo(e, 'ar'); e.est = 'anda'; e.t = 0; e.nr = 0; e.altoQ = 5; e.pronto = .35; e.orb = Math.atan2(e.x - h.x, e.z - h.z); } return true;
    }
    // Aparado no ar: capota por cima do herói e arrasta o peito numa plataforma.
    case 'queda': {
      conta(); const T = .66, u = lim(e.t / T, 0, 1), q = e.q0, r = e.q1; e.x = mist(q.x, r.x, 1 - Math.pow(1 - u, 1.7)); e.z = mist(q.z, r.z, 1 - Math.pow(1 - u, 1.7)); e.y = segue(e.y, P.altura(e.x, e.z), 12, dt); e.alto = mist(q.alto, 0, u * u) + 5.2 * u * (1 - u); e.vx = e.vz = 0;
      if (u >= 1) { e.alto = 0; e.y = P.altura(e.x, e.z); e.est = 'quebrado'; e.t = 0; e.queb = C.tonto; this.mudarModo(e, 'chao'); this.e('tombou', { e, x: e.x, y: e.y, z: e.z }); e.hp = Math.max(1, e.hp - e.max * C.queda); e.flash = 1; this.empurrarTropa(e.x, e.z, 5, 9); } return true;
    }
    // Pula de volta para o canal mais fundo ao alcance.
    case 'salta': {
      conta(); const u = lim(e.t / .92, 0, 1), q = e.q0, r = e.q1, w = suave(u); e.imune = Math.max(e.imune || 0, .06); e.x = mist(q.x, r.x, w); e.z = mist(q.z, r.z, w); e.yaw = gira(e.yaw, Math.atan2(r.x - q.x, r.z - q.z), 9, dt); e.y = segue(e.y, P.altura(e.x, e.z), 10, dt); e.alto = mist(q.alto, NAGUA, u * u * u) + 10 * u * (1 - u); e.vx = e.vz = 0;
      if (u >= 1) { e.y = s.y; this.e('mergulhou', { e, x: e.x, y: P.nivelA, z: e.z }); this.mudarModo(e, 'agua'); e.est = 'anda'; e.t = 0; e.prox = null; e.pronto = .4; e.altoQ = NAGUA; } return true;
    }
    // O último salto é sempre para o ralo do meio.
    case 'cai': { e.t += dt; const u = lim(e.t / .95, 0, 1), q = e.q0; e.x = mist(q.x, s.cx, suave(u)); e.z = mist(q.z, s.cz, suave(u)); e.y = segue(e.y, P.altura(e.x, e.z), 10, dt); if (u < 1) e.yaw = gira(e.yaw, Math.atan2(s.cx - q.x, s.cz - q.z), 7, dt); else if (!e.caiuN) { e.caiuN = 1; this.e('mergulhou', { e, x: e.x, y: P.nivelA, z: e.z, fim: 1 }); } e.alto = u < 1 ? mist(q.alto, -.7, u * u) + 7 * u * (1 - u) : -.7 - Math.max(0, e.t - 1.7) * 2.2; e.flash = Math.max(0, e.flash - dt * 6); if (e.t > 2.4) e.some = Math.min(1, e.some + dt * .5); if (e.some >= 1) e.fora = true; return true; }
    case 'fase': if (e.modo === 'chao') return false; conta(); e.yaw = gira(e.yaw, rumo, 4, dt); mover(0, 0, 4); e.alto = segue(e.alto, e.modo === 'agua' ? -.6 : 4.4, 4, dt); if (e.t > 1.6) { e.est = 'anda'; e.t = 0; e.pronto = .3; } return true;
    case 'rasa': conta(); return this.rasar(e, dt, k);
  }
  if (e.modo === 'chao') { if (e.est === 'anda' && !e.seq && (e.tm > C.chao.t || e.hp < e.hpM - e.max * C.chao.tira)) { this.saltarNoAcido(e); return true; } return false; }
  if (e.est === 'anda' && (e.fase === 1 && e.hp < e.max * .62 || e.fase === 2 && e.hp < e.max * .28)) { this.virarFase(e, e.alto < 2 ? 7 : 0); return true; }
  if (e.est === 'carrega' && (e.g.rasa || e.g.baleia || e.g.f === 'placa')) { conta(); return e.g.rasa ? this.mirarRasante(e, dt, rumo, d) : e.g.baleia ? this.baleia(e, dt) : this.carregarPlaca(e, dt, rumo, mover); }
  if (e.est !== 'anda') { if (e.est === 'recupera' && e.g.rasa) { conta(); e.yaw = gira(e.yaw, rumo, 2.4, dt); mover(0, 0, 6); e.y = segue(e.y, P.altura(e.x, e.z), 6, dt); const u = e.t / e.g.rec; e.alto = segue(e.alto, u < .82 ? 1 : 3, u < .82 ? 7 : 3, dt); if (u >= 1) { e.est = 'anda'; e.t = 0; e.prox = null; e.pronto = S.entre(.2, .5); if (e.nr >= C.rasantes) this.saltarNoAcido(e); } return true; } return false; }
  conta(); e.post = Math.min(e.postM, e.post + dt * 2.2); if (!e.prox) { e.prox = this.proximoGolpe(e); e.tp = 0; } const g = e.prox; e.tp += dt;
  if (e.modo === 'ar') {
    // Ronda em volta do herói, sempre de frente para ele, e só sai da altura quando mergulha.
    e.orb += e.lado * .5 * dt * k; const R = g.rasa ? 12.5 : 10.5; let [tx, tz] = prende(s.f, h.x + Math.sin(e.orb) * R, h.z + Math.cos(e.orb) * R, 3.6); if (hip(tx - h.x, tz - h.z) < 6.5) e.orb += e.lado * 1.6 * dt;
    if (g.f === 'placa') { const q = s.plat[this.platPerto(h.x, h.z)].f; tx = mist(q.cx, s.cx, .3); tz = mist(q.cz, s.cz, .3); }
    const ex = tx - e.x, ez = tz - e.z, q = hip(ex, ez) || 1, v = Math.min(9 * k, q * 2.4); e.yaw = gira(e.yaw, rumo, 3.8, dt); mover(ex / q * v, ez / q * v, 3.2); e.y = segue(e.y, P.altura(e.x, e.z), 2.5, dt); e.alto = segue(e.alto, 5 + Math.sin(this.t * 1.7) * .3, 2.6, dt);
    if (e.pronto <= 0 && ang < .5 && e.alto > 3.9 && (!g.rasa || d > 7.5 || e.tp > 2.6)) { this.preparar(e, g, h); if (g.rasa) { e.L = 0; e.travou = 0; } }
    if ((e.tr = (e.tr || 7) - dt) <= 0) { e.tr = 7; if (this.ini.filter(o => o.vivo && !o.of).length < 5) this.reforcoDoAcido(3); } return true;
  }
  // Depois do salto de baleia ele está atolado na plataforma: volta para o canal antes de seguir a lista.
  if (e.fora_) { e.fora_ = 0; this.saltarNoAcido(e); return true; }
  // Nada só pelos canais: para trocar de braço, passa pelo tanque do meio.
  const [a, b] = this.emCruz(e.x, e.z), al = g.centro ? { a: 0, b: 0 } : this.canalPerto(h.x, h.z), noA = Math.abs(b) < 2.4, noB = Math.abs(a) < 2.4, mesmo = al.b === 0 && noA || al.a === 0 && noB, ta = mesmo ? al.a : 0, tb = mesmo ? al.b : 0, [tx, tz] = this.daCruz(ta, tb), ex = tx - e.x, ez = tz - e.z, q = hip(ex, ez), chegou = q < .5 && (mesmo || g.centro);
  if (chegou) { e.yaw = gira(e.yaw, rumo, 6.5, dt); mover(ex * 3, ez * 3, 8, 2.2); if (g.decola) { this.decolar(e); return true; } if (e.pronto <= 0 && ang < .4) this.preparar(e, g, h); }
  else { const v = Math.min((e.pronto > 0 ? 7 : 11.5) * k, q * 3.4 + 1.5); mover(ex / (q || 1) * v, ez / (q || 1) * v, 5, 2.2); if (q > .8) e.yaw = gira(e.yaw, Math.atan2(ex, ez), 5.5, dt); }
  e.y = segue(e.y, s.y, 10, dt); e.alto = segue(e.alto, chegou ? -.85 : NAGUA - .12, 5, dt); if (e.tp > 5 && !g.decola) e.prox = null; return true;
};
B.mudarModo = function (e, m) { if (e.modo === m) { e.ant = null; e.prox = null; return; } e.modo = m; e.tm = 0; e.ip = 0; e.hpM = e.hp; e.ant = null; e.seq = false; e.prox = null; if (m === 'ar') e.volta++; this.e('modo', { e, modo: m }); };
B.decolar = function (e, seco) { e.est = 'decola'; e.t = 0; e.seco = seco ? 1 : 0; e.saiu = 0; e.a0 = e.alto; e.vx = e.vz = 0; e.prox = null; if (!seco) this.e('afunda', { x: e.x, y: this.P.nivelA, z: e.z, r: e.of.raio }); };
B.saltarNoAcido = function (e) { const q = this.canalPerto(e.x, e.z); let { a, b } = q; if (Math.abs(a) + Math.abs(b) > 9) { a *= .62; b *= .62; } const [x, z] = this.daCruz(a, b); if (e.aviso) { e.aviso.fora = true; e.aviso = null; } e.est = 'salta'; e.t = 0; e.q0 = { x: e.x, z: e.z, alto: e.alto }; e.q1 = { x, z }; e.prox = null; e.seq = false; this.e('saltou', { e, x: e.x, y: e.y + Math.max(0, e.alto), z: e.z }); };
// A ordem dos golpes é fixa em cada modo, para dar para aprender. A fase só troca a lista.
B.proximoGolpe = function (e) {
  const C = e.of.ciclo, T = C[e.modo], L = T[Math.min(e.fase, T.length) - 1], id = L[e.ip % L.length]; e.ip++; if (e.modo === 'agua' && e.ip > L.length) return { id: 'decola', centro: 1, decola: 1 };
  let g = e.of.golpes.find(q => q.id === id); // quem se esconde no fundo da plataforma leva o jato em vez da mordida
  if (g.id === 'bote' && this.canalPerto(this.her.x, this.her.z).d > 7.2) g = e.of.golpes.find(q => q.id === 'jato'); return g;
};
B.virarFase = function (e, r) {
  e.fase++; e.est = 'fase'; e.t = 0; e.imune = 2; e.post = e.postM; e.prox = null; e.seq = false; this.her.inv = Math.max(this.her.inv, .6); this.devagar(.4, .7); this.e('fase', { n: e.fase, e, of: e.of, x: e.x, y: e.y + (e.alto || 0), z: e.z }); if (r) this.explodirInimigo(e.x, e.z, r); this.reforcoDoAcido(6);
};
// Kobolds e crias saem de dentro dos canais: são os únicos que aguentam o ácido.
B.reforcoDoAcido = function (n) { const s = this.cruz.s, S = this.S, viv = this.ini.filter(o => o.vivo && !o.of).length; n = Math.min(n, 20 - viv); for (let i = 0; i < n; i++) { const b = s.bocas[(i + (this.nBoca || 0)) % s.bocas.length], x = b.x + S.entre(-1, 1), z = b.z + S.entre(-1, 1); this.mais(.1 + i * .09, () => { if (this.fim || s.ofi && !s.ofi.vivo) return; this.nascer(this.tipoDe(), x, z, s.id, 'nasce', { yaw: Math.atan2(this.her.x - x, this.her.z - z) }); this.e('brotou', { x, y: this.P.nivelA || s.y, z }); }); } this.nBoca = (this.nBoca || 0) + n; };
B.empurrarTropa = function (x, z, r, f) { for (const o of this.ini) if (o.vivo && !o.of && o.est !== 'nasce' && o.est !== 'voo') { const dx = o.x - x, dz = o.z - z, d = hip(dx, dz) || 1; if (d < r) this.lancar(o, dx / d, dz / d, f, 4.5); } };

/* ───────── No ar: a rasante ───────── */
// Mira enquanto recua; a linha trava pouco antes de ele descer.
B.mirarRasante = function (e, dt, rumo, d) {
  const g = e.g, v = e.aviso, h = this.her, s = this.cruz.s, T = g.carga * (e.fase > 2 ? .78 : e.fase > 1 ? .88 : 1), u = e.t / T; if (u < .74) e.yaw = gira(e.yaw, rumo, 8, dt); const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw);
  e.vx = segue(e.vx, -fx * 2.4, 5, dt); e.vz = segue(e.vz, -fz * 2.4, 5, dt); e.x += e.vx * dt; e.z += e.vz * dt; [e.x, e.z] = prende(s.f, e.x, e.z, 2.6); e.alto = segue(e.alto, 5.9, 3, dt); e.y = segue(e.y, this.P.altura(e.x, e.z), 3, dt);
  if (u < .74) { e.dh = Math.max(3, (h.x - e.x) * fx + (h.z - e.z) * fz); let L = e.dh + 6.4; while (L > e.dh + 1 && sd(s.f, e.x + fx * L, e.z + fz * L) > -2.7) L -= .3; e.L = L; }
  v.x = e.x; v.z = e.z; v.y = e.y; v.yaw = e.yaw; v.raio = e.L + 1; v.t = Math.min(e.t, g.carga * .98); v.k = .02; v.forte = u < .74 ? 1 : 1.7;
  if (u >= 1) { e.est = 'rasa'; e.t = 0; e.s = 0; e.vs = 8; e.a0 = e.alto; e.p1 = { x: e.x, z: e.z }; e.pegou = 0; e.nr++; e.vx = e.vz = 0; v.ativo = 1; this.e('rasou', { e, x: e.x, y: e.y + e.alto, z: e.z }); } return true;
};
// Desce pela linha, passa rente ao chão e freia logo depois do herói, baixo o bastante para apanhar.
B.rasar = function (e, dt, k) {
  const g = e.g, v = e.aviso, h = this.her, P = this.P, fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), baixo = Math.max(2, e.dh - 2.6);
  e.vs = segue(e.vs, 21 * Math.min(k, 1.1), 5.5, dt); if (e.s > e.dh) e.vs = Math.min(e.vs, Math.sqrt(Math.max(.2, 2 * 44 * (e.L - e.s)))); const passo = e.vs * dt; e.s = Math.min(e.L, e.s + passo); e.x = e.p1.x + fx * e.s; e.z = e.p1.z + fz * e.s; e.y = segue(e.y, P.altura(e.x, e.z), 7, dt); e.passo += passo; e.vx = e.vz = 0;
  e.alto = e.s < baixo ? mist(e.a0, .45, suave(e.s / baixo)) : mist(.45, 1, lim((e.s - baixo) / Math.max(1, e.L - baixo), 0, 1)); if (v) { v.k = lim((e.s + 1.2) / v.raio, 0, 1) * .85; v.forte = mist(1.6, .25, v.k); v.y = e.y; }
  const px = e.x + fx, pz = e.z + fz;
  if (!e.pegou && e.alto < 2.4 && hip(h.x - px, h.z - pz) < e.r + h.r + .3 && h.y + h.alto - e.y < 3.4) { e.pegou = 1; this.ferir(g.dano, e.x - fx * 2, e.z - fz * 2, { de: e, folga: .1 }); if (e.est !== 'rasa') return true; }
  if (e.alto < 2) { for (const q of this.ali) if (q.vivo && q.atrop !== e.nr && hip(q.x - px, q.z - pz) < e.r + q.r + .2) { q.atrop = e.nr; this.ferirAliado(q, g.dano * .8); } for (const o of this.ini) if (o.vivo && !o.of && o.est !== 'voo' && o.est !== 'nasce' && hip(o.x - px, o.z - pz) < 2) this.lancar(o, fx * .6 + (o.x - px) * .4, fz * .6 + (o.z - pz) * .4, 8, 5); }
  if (e.s >= e.L - .06) { if (v) { v.fora = true; e.aviso = null; } e.est = 'recupera'; e.t = 0; e.pronto = 0; this.e('freou', { e, x: e.x, y: e.y, z: e.z }); } return true;
};
// Aparo na rasante, ou postura quebrada fora do chão: ele cai na plataforma do herói.
B.derrubarDoAr = function (e) {
  const h = this.her, s = this.cruz.s, i = this.platPerto(h.x, h.z), f = s.plat[i].f, g0 = e.est === 'rasa' ? e.yaw : Math.atan2(f.cx - e.x, f.cz - e.z); if (e.aviso) { e.aviso.fora = true; e.aviso = null; }
  let m = -1e9, b = [f.cx, f.cz]; for (const w of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) { const [x, z] = prende(f, h.x + Math.sin(g0 + w) * 5.4, h.z + Math.cos(g0 + w) * 5.4, 2.5), d = hip(x - h.x, z - h.z), v = Math.min(d, 5) * 2 - Math.abs(w); if (v > m) { m = v; b = [x, z]; } }
  const ras = e.est === 'rasa'; e.est = 'queda'; e.t = 0; e.post = e.postM; e.q0 = { x: e.x, z: e.z, alto: e.alto }; e.q1 = { x: b[0], z: b[1] }; e.prox = null; e.seq = false; e.vx = e.vz = 0; e.gq = e.modo === 'ar' ? 1 : 0; this.devagar(.24, .5); this.e('derrubou', { e, ras, x: e.x, y: e.y + e.alto + 1, z: e.z }); this.e('postura', { x: e.x, y: e.y + e.alto + e.of.alt * .6, z: e.z, e });
};

// Postura quebrada: no ar ele cai; nadando, perde o fôlego com o pescoço largado na beirada.
B.quebrarFora = function (e) { if (e.est === 'queda' || e.est === 'salta' || e.est === 'decola') return; if (e.modo === 'ar') { this.derrubarDoAr(e); return; } if (e.aviso) { e.aviso.fora = true; e.aviso = null; } e.est = 'tonto'; e.t = 0; e.tt = 2.3; e.post = e.postM; e.vx = e.vz = 0; this.devagar(.3, .3); this.e('postura', { x: e.x, y: e.y + e.of.alt * .6, z: e.z, e }); };

/* ───────── Plataformas inteiras em perigo ───────── */
// alaga: do alto, só a plataforma do herói. mare: do tanque, a dele e mais uma ou duas.
B.escolherPlacas = function (e, g) { const L = [this.platPerto(this.her.x, this.her.z)], n = Math.min(3, g.placas + (e.fase > 2 && g.placas > 1 ? 1 : 0)), r = this.S.baralha([0, 1, 2, 3].filter(i => i !== L[0])); while (L.length < n) L.push(r.pop()); return L; };
B.carregarPlaca = function (e, dt, rumo, mover) {
  const g = e.g, v = e.aviso, s = this.cruz.s, P = this.P; v.t = e.t; e.yaw = gira(e.yaw, e.modo === 'ar' ? Math.atan2(v.x - e.x, v.z - e.z) : rumo, 5, dt); if (e.modo === 'ar') { const q = s.plat[v.q[0]].f, tx = mist(q.cx, s.cx, .42), tz = mist(q.cz, s.cz, .42); mover((tx - e.x) * 1.8, (tz - e.z) * 1.8, 4); e.alto = segue(e.alto, 5.6, 3, dt); e.y = segue(e.y, P.altura(e.x, e.z), 3, dt); } else { mover((s.cx - e.x) * 3, (s.cz - e.z) * 3, 6, 2); e.alto = segue(e.alto, e.t < g.carga * .8 ? -.35 : .5, 5, dt); }
  if (e.t >= g.carga) { this.soltar(e, g, this.her); if (g.encharca) for (const i of v.q) { const f = s.plat[i].f; for (let k = 0; k < 6; k++) { const w = k * 1.05 + this.S.n() * .4, r = k ? f.R * .5 : 0, [x, z] = prende(f, f.cx + Math.sin(w) * r, f.cz + Math.cos(w) * r, 1.6); this.poca(x, z, 2.3, g.encharca); } } if (e.modo === 'agua') for (const i of v.q) { const f = s.plat[i].f; for (const o of this.ini) if (o.vivo && !o.of && o.est !== 'voo' && sd(f, o.x, o.z) < 0) this.lancar(o, (o.x - s.cx) / 20, (o.z - s.cz) / 20, 9, 6); } } return true;
};

/* ───────── No ácido: o salto de baleia ───────── */
// Afunda no canal, corre por baixo até perto e cai de barriga em cima de quem ficou parado. Fica um tempo atolado na plataforma.
B.baleia = function (e, dt) {
  const g = e.g, v = e.aviso, h = this.her, s = this.cruz.s, P = this.P, u = e.t / g.carga; v.t = e.t;
  if (u < .56) { v.x = segue(v.x, h.x, 9, dt); v.z = segue(v.z, h.z, 9, dt); const i = this.platPerto(h.x, h.z), q = prende(s.plat[i].f, v.x, v.z, 1.9); v.x = q[0]; v.z = q[1]; v.y = P.altura(v.x, v.z); e.alto = segue(e.alto, -3.6, 7, dt); if (u > .12) e.imune = Math.max(e.imune || 0, .06); const c = this.canalPerto(h.x, h.z), [a, b] = this.emCruz(e.x, e.z), ok = c.b === 0 && Math.abs(b) < 2.4 || c.a === 0 && Math.abs(a) < 2.4, [tx, tz] = this.daCruz(ok ? c.a : 0, ok ? c.b : 0), dx = tx - e.x, dz = tz - e.z, d = hip(dx, dz) || 1, m = Math.min(d, 13 * dt); e.x += dx / d * m; e.z += dz / d * m; e.q0 = null; }
  else { if (!e.q0) { e.q0 = { x: e.x, z: e.z, alto: e.alto }; this.e('decolou', { e, x: e.x, y: P.nivelA, z: e.z, k: 'baleia' }); } const w = lim((u - .56) / .44, 0, 1), q = e.q0; e.x = mist(q.x, v.x, w); e.z = mist(q.z, v.z, w); e.yaw = gira(e.yaw, Math.atan2(v.x - q.x, v.z - q.z), 12, dt); e.alto = mist(q.alto, 0, suave(w)) + 21 * w * (1 - w); e.y = segue(e.y, P.altura(e.x, e.z), 9, dt); if (w > .9) e.imune = 0; }
  if (u >= 1) { e.alto = 0; e.y = P.altura(e.x, e.z); e.fora_ = 1; this.soltar(e, g, h); this.empurrarTropa(e.x, e.z, 6, 9); } return true;
};
// Altura do corpo nos golpes comuns, quando ele não está no chão.
B.assentar = function (e, dt) { const q = e.modo === 'ar' ? 5.1 : e.fora_ ? 0 : e.est === 'carrega' ? -.5 : e.est === 'sopra' ? -.3 : e.est === 'tonto' ? -.4 : -.55; e.alto = segue(e.alto, q, e.fora_ ? 20 : 5, dt); e.p0 = null; e.sumido = 0; };
// Durante a rasante a guarda acompanha o dragão sozinha: a pessoa só precisa acertar o tempo.
B.ameaca = function () { const e = this.cruz && this.cruz.s.ofi; return e && e.vivo && (e.est === 'rasa' || e.est === 'carrega' && e.g.rasa) ? e : null; };
// Alto demais para lâmina: conta a altura do corpo e a de quem bate.
BT.noAlto = (e, y) => (e.alto || 0) > .9 ? e.y + e.alto - y > 2.7 : Math.abs(e.y - y) > 3.4;
BT.NAGUA = NAGUA;

/* ───────── Robô na cruz ───────── */
// Fica em pé nas plataformas, troca de uma para outra com a esquiva, apara a rasante e bate da beirada quando o dragão nada.
const R = BT.Robo.prototype;
R.ir = function (en, x, z) { const h = this.b.her, dx = x - h.x, dz = z - h.z, d = hip(dx, dz) || .01; en.mx = dx / d; en.mz = dz / d; return d; };
R.atravessar = function (en, j) {
  const b = this.b, h = b.her, f = b.cruz.s.plat[j].f, [x, z] = prende(f, h.x, h.z, .9), d = this.ir(en, x, z), mol = m => b.noAcido(h.x + en.mx * m, h.z + en.mz * m); if (d > .4 && (mol(.7) || mol(1.5)) && !h.ar) { if (h.cargas > 0) en.esq = 1; else if (h.vel > 5) en.pula = 1; } return en;
};
R.naCruz = function (dt, en) {
  const b = this.b, h = b.her, S = this.S, s = b.cruz.s, L = s.plat, e = s.ofi, i = b.platEm(h.x, h.z, .05); if (h.ac && h.ac.k === 'esq' || h.ar && !this.quer) return en;
  if (i < 0) { const [x, z] = prende(L[b.platPerto(h.x, h.z)].f, h.x, h.z, .8), d = this.ir(en, x, z); if (d > 1.5 && h.cargas > 0 && b.noAcido(h.x, h.z) && S.n() < .3) en.esq = 1; return en; }
  // Plataforma condenada: escolhe a vizinha livre mais perto e pula.
  const v = b.avisos.find(q => q.pl && !q.fora); if (v) { if (this.placa !== v) { this.placa = v; this.sai = S.n() < .4 + .6 * this.hab; this.demora = S.entre(.2, .65); } if (v.q.includes(i) && this.sai && v.t > this.demora) { let m = 1e9, j = -1; L.forEach((p, k) => { if (v.q.includes(k)) return; const d = sd(p.f, h.x, h.z); if (d < m) { m = d; j = k; } }); if (j >= 0) return this.atravessar(en, j); } }
  // Rasante: decide uma vez se apara ou se sai da linha, e espera o tempo certo.
  const am = b.ameaca(); if (am) {
    const id = am.volta * 100 + am.nr + (am.est === 'rasa' ? 0 : 1); if (this.ras !== id) { this.ras = id; const r = S.n(); this.plano = r < this.hab * .6 ? 'apara' : r < this.hab ? 'desvia' : 'erra'; this.erro = S.entre(-.07, .07) * (1.5 - this.hab); }
    if (am.est === 'rasa' && !am.pegou) { const fx = Math.sin(am.yaw), fz = Math.cos(am.yaw), falta = (hip(h.x - am.x - fx, h.z - am.z - fz) - am.r - h.r - .3) / Math.max(8, am.vs); if (this.plano === 'apara' && falta < .16 + this.erro) this.gua = Math.max(this.gua || 0, .22); if (this.plano === 'desvia' && falta < .15 + this.erro && h.cargas > 0) { const l = b.platEm(h.x + fz * 4, h.z - fx * 4, .3) >= 0 ? 1 : -1; en.mx = fz * l; en.mz = -fx * l; en.esq = 1; this.plano = 'foi'; return en; } }
    if (this.gua > 0) { this.gua -= dt; en.gua = true; return en; } if (am.est === 'rasa' || am.t > .3) { const [x, z] = prende(L[i].f, h.x, h.z, 2.6); if (this.ir(en, x, z) < .5) en.mx = en.mz = 0; return en; }
  }
  if (this.perigo(dt, en)) return en;
  if (h.hp < h.max * .5) for (const q of b.itens) if (q.k === 'dango' && q.t > .6 && b.platEm(q.x, q.z, 0) === i) { this.ir(en, q.x, q.z); if (S.n() < .5) return en; }
  const gente = b.ini.filter(o => o.vivo && !o.of && hip(o.x - h.x, o.z - h.z) < 5), baixo = e.vivo && !(e.alto > 2.4) && !(e.alto < -2.2) && e.est !== 'entra' && e.est !== 'cai';
  if (baixo) { // encosta na beirada mais perto dele e bate dali
    const j = b.platEm(e.x, e.z, 0) >= 0 ? b.platEm(e.x, e.z, 0) : sd(L[i].f, e.x, e.z) < 4 ? i : b.platPerto(e.x, e.z), d0 = hip(e.x - h.x, e.z - h.z); if (j !== i && d0 > e.r + 3.4) { if (h.cargas > 1 || e.est === 'quebrado' || e.modo === 'chao') return this.atravessar(en, j); }
    const [x, z] = prende(L[i].f, e.x, e.z, .75), d = this.ir(en, x, z), D = hip(e.x - h.x, e.z - h.z); if (d < .5 || D < 2.4 + e.r * .4) en.mx = en.mz = 0; if (D < 3.1 + e.r) { en.mx = (e.x - h.x) / D * .2; en.mz = (e.z - h.z) / D * .2; this.bater(en, gente.length, e, D); return en; } if (d > .5) return en;
  }
  if (gente.length) { const o = gente.sort((p, q) => hip(p.x - h.x, p.z - h.z) - hip(q.x - h.x, q.z - h.z))[0], [x, z] = prende(L[i].f, o.x, o.z, .9), d = hip(o.x - h.x, o.z - h.z); if (this.ir(en, x, z) < .4 || d < 2.4) en.mx = en.mz = 0; if (d < 3.4) this.bater(en, gente.length, null, d); return en; }
  // Ninguém ao alcance: espera no miolo da plataforma, do lado do tanque.
  { const f = L[i].f, x = mist(f.cx, s.cx, .22), z = mist(f.cz, s.cz, .22); if (this.ir(en, x, z) < 1) en.mx = en.mz = 0; } return en;
};
})(typeof window !== 'undefined' ? window : globalThis);
