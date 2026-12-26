// Jogo: comandos, estados e o laço que liga batalha, palco, som e telas.
(function (G) {
'use strict';
const BT = G.BT, { lim, volta } = BT, t = BT.T, X = BT.TEXTO, PI = Math.PI, D = document, GUARDA = 'bonfire-nexus-2', ANTIGA = 'bonfire-nexus-1', rnd = Math.random;
const NOMES = { atq: ['Atacar', 'Attack'], forte: ['Golpe forte', 'Strong attack'], esq: ['Esquivar', 'Dodge'], gua: ['Guarda', 'Guard'], pula: ['Pular', 'Jump'], t1: ['Técnica 1', 'Technique 1'], t2: ['Técnica 2', 'Technique 2'], t3: ['Técnica 3', 'Technique 3'], t4: ['Especial', 'Special'], t5: ['Habilidade do povo', "People's ability"], fala: ['Conversar', 'Talk'], pausa: ['Pausar', 'Pause'] };
const quadro = () => new Promise(r => { let f = 0; const q = () => { if (!f) { f = 1; r(); } }; requestAnimationFrame(q); setTimeout(q, 120); });
const TODOS = ['campeao', 'cavaleiro', 'sombra', 'lobo', 'sorna', 'elfa', 'bardo', 'tabatha', 'suzume', 'guarda', 'dente', 'mascara', 'vigia', 'tambor', 'muda', 'senhor'];
// Lições da primeira sala: cada uma some quando a pessoa faz.
const LICOES = [
  { k: [['W', 'A', 'S', 'D'], ['W', 'A', 'S', 'D']], x: ['Ande. O mouse gira a câmera.', 'Move. The mouse turns the camera.'], ok: (g, e) => !e && g.b.her.passo > 9 },
  { k: [['Clique esquerdo'], ['Left click']], x: ['Sequência de golpes. Pode segurar.', 'Combo string. You can hold it.'], ok: (g, e) => e && e.t === 'golpe' && e.k === 'n' && e.i >= 2 },
  { k: [['Clique direito'], ['Right click']], x: ['Golpe forte. No meio da sequência, cada momento dá um final diferente.', 'Strong attack. Each step of the string gives a different finisher.'], ok: (g, e) => e && e.t === 'golpe' && e.k === 'f' },
  { k: [['Q'], ['Q']], x: ['Esquiva. No último instante, o tempo desacelera.', 'Dodge. At the last instant, time slows down.'], ok: (g, e) => e && e.t === 'esquiva' },
  { k: [['E'], ['E']], x: ['Guarda. Aperte na hora do golpe para aparar.', 'Guard. Press as the blow lands to parry.'], ok: (g, e) => e && e.t === 'guarda' },
  { k: [['1', '2', '3'], ['1', '2', '3']], x: ['Técnicas da sua classe.', "Your class's techniques."], ok: (g, e) => e && e.t === 'golpe' && e.k === 'tec' },
  { k: [['X'], ['X']], x: ['Habilidade do seu povo.', "Your people's ability."], ok: (g, e) => e && e.t === 'golpe' && e.k === 'povo' },
  { k: [['4'], ['4']], x: ['Especial. Bata até o anel do retrato fechar.', 'Special. Keep hitting until the ring around your portrait closes.'], ok: (g, e) => e && e.t === 'especial' }
];

BT.Jogo = class {
  constructor() {
    this.tela = D.getElementById('tela'); this.pf = this.le(); BT.lingua = this.pf.lingua ? 1 : 0; D.documentElement.lang = BT.lingua ? 'en' : 'pt-BR';
    this.toque = G.matchMedia('(pointer:coarse)').matches && !G.matchMedia('(any-pointer:fine)').matches; this.q = this.pf.q != null ? this.pf.q : this.toque ? 0 : (navigator.hardwareConcurrency || 4) >= 8 ? 2 : 1; this.raiz = D.getElementById('telas'); if (this.toque) this.raiz.classList.add('toque');
    this.img = new BT.Imagem(this.tela, this.q); this.img.escolhida = this.pf.q != null; this.pal = new BT.Palco(this.img); this.som = new BT.Som(this.pf); this.pal.som = e => this.som.ev(e, this.b); this.ui = new BT.Telas(this.raiz, this); this.ui.hud.hidden = true; this.alt = new BT.Altar(this); this.bau = new BT.Bau(this); this.jan = new BT.Janela(this);
    this.k = new Set(); this.ap = {}; this.seg = {}; this.stk = { x: 0, y: 0, cx: 0, cy: 0 }; this.est = 'carrega'; this.erros = 0; this.grau = lim(this.pf.grau | 0, 0, 2); this.ts = performance.now(); this.tam(); this.comandos(); this.laco = this.laco.bind(this); requestAnimationFrame(this.laco);
  }
  // Esta versão guarda em separado. Na primeira visita ela copia o progresso da versão anterior, sem mexer nele.
  le() { const p = BT.PERFIL(); try { const v = JSON.parse(localStorage.getItem(GUARDA) || localStorage.getItem(ANTIGA)); if (v && v.v === p.v) Object.assign(p, v); } catch (e) { /* sem memória, segue com o perfil novo */ } if (!BT.HEROIS[p.heroi]) p.heroi = 'campeao'; return BT.arruma(p); }
  salva() { try { localStorage.setItem(GUARDA, JSON.stringify(this.pf)); } catch (e) { /* sem memória */ } }
  tam() { const w = G.innerWidth, h = G.innerHeight; if (!w || !h) return; this.img.tam(w, h); this.ui.tam(w, h); this.jan.gira(); if (this.est === 'titulo') this.enquadra(); const m = this.mirou; if (m && this.pal.cam.fixa === m.f) m.de ? m.de() : this.enq(...m.q, true); }

  /* ───────── Lugares ───────── */
  async monta(P, b, tit, sub, sil, antes) {
    this.est = 'carrega'; this.limpa(); this.ui.fecha(1); this.ui.zera(); this.ui.hud.hidden = true; this.ui.carga(tit, sub, sil); this.b = null; await quadro(); await quadro();
    const cen = BT.cenario(P); let t0 = performance.now(); for (const u of cen.monta()) { this.ui.andou(u * .8); if (performance.now() - t0 > 12) { await quadro(); t0 = performance.now(); } }
    cen.encheBau(this.pf); this.pal.entra(P, cen, b); if (antes) await antes(); this.pal.quadro(.016, .016); this.ui.andou(.95); await quadro(); this.pal.quadro(.016, .016); this.ui.andou(1); await quadro(); await quadro(); this.b = b; this.ts = performance.now();
  }
  async abre() {
    this.nex = BT.gerarNexus(); await this.monta(this.nex, null, 'Bonfire Nexus', t(X.conceito), '', async () => {
      this.som.prepara(); const L = this.pal.retratos(TODOS); let r, i = 0; while (!(r = L.next()).done) { this.ui.rt = r.value; if (++i % 2) { this.ui.andou(.8 + .15 * i / TODOS.length); await quadro(); } } while (this.som.passoDeFila(14)) await quadro();
    }); this.titulo();
  }
  // Abertura: os três em volta da fogueira, com o Lobo e os portais ao fundo.
  titulo() {
    const p = this.pal; this.est = 'titulo'; this.b = null; p.b = null; p.tira(); p.esconde = false; this.ui.hud.hidden = true; p.figura('campeao', 1.25, 5.2, -.5); p.figura('cavaleiro', -2.1, 4.4, .1); p.figura('sombra', 1.05, 2.8, -.45);
    const c = p.cam; this.enquadra(); c.o = [c.fixa.p[0] - 3, 4.2, 17]; c.l = [c.fixa.a[0], 3.4, 0]; c.fov = c.fixa.fov + 8; this.som.clima('calmo', .3); this.ui.carga(null);
    this.ui.titulo((a, v) => { if (a === 'lingua') { this.lingua(); this.titulo(); } else if (a === 'cheia') this.jan.alterna(); else if (a === 'entrar') { this.prende(); this.nexus(); } else if (a === 'direto') { this.prende(); this.comeca(0, 0, false, v); } else if (a === 'altar') this.nexus('altar'); else this.comeca(0, 0, true); });
  }
  // Em tela larga o texto fica à esquerda e a cena à direita; em pé, a cena sobe e o texto desce.
  enquadra() { const a = this.ui.w / this.ui.h; this.pal.cam.fixa = a > 1.05 ? { p: [-3.1, 1.75, 12.4], a: [-1.75, 2.25, 0], fov: lim(Math.atan(.683 / a) * 360 / PI, 42, 62), k: 1.6, luz: .45 } : { p: [-.3, 2.1, 13.6], a: [0, -1.5, 0], fov: 60, k: 1.6, luz: .45 }; }
  lingua() { this.pf.lingua = BT.lingua = BT.lingua ? 0 : 1; D.documentElement.lang = BT.lingua ? 'en' : 'pt-BR'; this.salva(); }
  // Praça do Nexus: mesma batalha, sem inimigos, com bonecos de treino e gente para conversar.
  async nexus(refaz) {
    const altar = refaz === 'altar'; if (refaz && !altar || this.pal.P !== this.nex) { this.nex = BT.gerarNexus(); await this.monta(this.nex, null, 'Nexus', t(['A fogueira continua acesa.', 'The bonfire is still burning.']), ''); this.ui.carga(null); }
    const run = BT.novaCorrida(this.pf, this.pf.heroi, 0, 1, -1); run.chama = 100; const b = this.b = new BT.Batalha(run, this.nex); this.run = run; this.pal.esconde = false; this.pal.joga(b); this.ui.fecha(1); this.ui.veste(run); this.ui.hud.hidden = false; this.est = 'nexus'; this.robo = null; this.som.lugar(null); this.som.clima('calmo', .3); if (this.dedos) this.dedos.veste(run);
    if (altar) { const h = b.her, n = this.nex.gente.find(q => q.acao === 'velas'), q = this.nex.altar.em(-2.2, 0, 3.6); h.x = q[0]; h.z = q[2]; h.yaw = Math.atan2(n.x - h.x, n.z - h.z); this.pal.cam.poe(h.x, h.y, h.z, h.yaw); this.conversa(n); }
  }
  async comeca(andar, grau, robo, exp) {
    const pf = this.pf; if (BT.EXPEDICOES[exp]) pf.exp = exp; pf.viu[pf.exp] = 1; const run = this.run = BT.novaCorrida(pf, pf.heroi, grau, (rnd() * 1e6 | 0) + 1, andar, pf.exp); if (!robo) pf.idas++; this.salva(); this.comRobo = !!robo;
    // Quem começa mais acima, para testar, recebe as bênçãos que teria ganhado no caminho.
    const S = new BT.Sorte(run.semente); if (andar) for (const k of S.baralha(Object.keys(BT.BENCAOS)).slice(0, andar * 4)) run.bencaos[k] = 1; if (andar) run.chama = 100; this.inicio = andar; await this.andar();
  }
  async andar() {
    const run = this.run, ex = BT.EXPEDICOES[run.exp], a = ex.andares[run.andar], P = BT.gerarAndar(run.semente, run.andar, run.exp), b = new BT.Batalha(run, P);
    await this.monta(P, b, t(a.nome), t(a.frase), a.silaba, async () => { this.som.lugar(run.exp, a.tema); await this.rostos(ex.retratos); while (this.som.passoDeFila(14)) await quadro(); });
    this.ui.veste(run); this.ui.hud.hidden = false; this.pal.esconde = false; this.est = 'andar'; this.fimT = 0; this.b = b; if (this.comRobo) { this.robo = new BT.Robo(b); this.robo.hab = .85; } else this.robo = null; if (this.dedos) this.dedos.veste(run); this.som.clima('tenso', .3); this.ui.carga(null);
    this.lic = !this.robo && run.andar === 0 && !this.pf.viu.licoes ? 0 : -1; this.licT = 0; this.licOk = false; if (this.lic === 0) b.calma = 12; this.mostraLicao(); if (run.m.bencao && run.andar === this.inicio && !Object.keys(run.bencaos).length) setTimeout(() => { if (this.b === b) this.bencao(); }, 900);
  }
  // Retratos de quem só existe nesta expedição: feitos uma vez, com a tela de carga andando.
  async rostos(L) { L = L.filter(k => !this.ui.rt[k]); if (!L.length) return; const F = this.pal.retratos(L); let r; while (!(r = F.next()).done) await quadro(); Object.assign(this.ui.rt, r.value); }
  mostraLicao() { const l = LICOES[this.lic]; if (l && !this.toque) this.ui.dica(l.k[BT.lingua], t(l.x)); else this.ui.dica(); }
  licao(e) { const l = LICOES[this.lic]; if (!l || this.licOk) return; if (l.ok(this, e)) { this.licOk = true; this.licT = .7; } }
  passaLicao(dt) { if (this.lic < 0) return; if (!this.licOk) { this.licao(null); return; } if ((this.licT -= dt) > 0) return; this.licOk = false; if (++this.lic >= LICOES.length) { this.lic = -1; this.pf.viu.licoes = 1; this.salva(); } this.mostraLicao(); }

  /* ───────── Escolhas e menus ───────── */
  bencao() {
    const b = this.b, L = b.sortearBencaos(3); if (!L.length) return; if (this.robo) { b.abencoar(L[rnd() * L.length | 0]); return; }
    b.pausa = true; this.est = 'bencao'; this.solta(); this.esc = L; this.ui.bencaos(L, k => { this.ui.fecha(1); b.pausa = false; b.abencoar(k); this.est = 'andar'; this.prende(); });
  }
  pausa() {
    if (this.est !== 'andar' && this.est !== 'nexus') return; const de = this.est, b = this.b; this.est = 'pausa'; b.pausa = true; this.solta(); this.som.baixa(.35, 3600);
    this.ui.pausa({ nexus: de === 'nexus' }, (a, v) => {
      if (a === 'q') { this.pf.q = +v; this.img.escolhida = true; this.img.qualidade(+v); this.salva(); this.ui.menu.querySelectorAll('[data-a=q]').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); return; }
      if (a === 'cheia') { this.jan.alterna(); return; }
      if (a === 'lingua') { this.lingua(); this.est = de; this.ui.c = {}; this.ui.e.cadT.textContent = t(X.seguidos); this.pausa(); return; }
      this.ui.fecha(1); b.pausa = false; this.est = de; this.som.baixa(1, 0); this.salva(); if (a === 'desiste') { this.nexus(1); return; } this.prende();
    });
  }
  ajuste(k, v) { this.pf[k] = v; this.som.ajusta(); clearTimeout(this.gt); this.gt = setTimeout(() => this.salva(), 400); }
  // Põe o assunto no meio da parte da tela que a folha deixa livre. Com corte, a câmera já nasce no lugar.
  // O pedido fica guardado: quem vira o celular com a folha aberta ganha um enquadramento novo.
  enq(x, y, z, ax, ay, az, fov, corte) {
    const q = [x, y, z, ax, ay, az, fov];
    const { w: tw, h: th } = this.ui, livre = Math.min(1, this.larg * parseFloat(getComputedStyle(D.documentElement).fontSize) / tw), cm = this.pal.cam, dx = ax - x, dz = az - z; if (tw < th) { ay -= Math.hypot(dx, dz) * .42; fov *= 1.5; } else { const k = livre * Math.tan(fov * PI / 360) * tw / th; ax -= dz * k; az += dx * k; }
    if (corte) { cm.o = [x, y, z]; cm.l = [ax, ay, az]; cm.fov = fov; } else if (!cm.fixa) { cm.o = [...cm.o]; cm.l = [...cm.l]; } cm.fixa = { p: [x, y, z], a: [ax, ay, az], fov, k: 4.2, luz: .3 }; this.mirou = { q, f: cm.fixa };
  }
  // Conversa: a câmera enquadra quem fala e o papel abre ao lado.
  conversa(n, exp) {
    const a = n.acao, h = this.b.her; this.est = 'conversa'; this.solta(); this.pal.esconde = true; h.trava = null; const s = Math.sin(n.yaw), c = Math.cos(n.yaw); this.larg = a === 'velas' ? 35 : 31;
    const alt = a === 'fogueira' ? .9 : 1.35; this.enq(n.x + s * 3.5 - c * .9, n.y + alt + .35, n.z + c * 3.5 + s * .9, n.x, n.y + alt, n.z, 40);
    const sai = () => { this.ui.fecha(1); this.pal.esconde = false; this.dem = null; this.pal.cen.encheBau(this.pf); const cm = this.pal.cam; if (cm.fixa) { const p = [...cm.o], l = [...cm.l], f = cm.fov; cm.fixa = null; cm.cena(.55, () => ({ p, a: l, fov: f }), { ent: .001, sai: .54, mudo: 1 }); } this.est = 'nexus'; this.prende(); };
    if (a === 'fogueira') { const f = () => this.ui.fogueira((x, v) => { if (x !== 'compra') return sai(); const m = BT.MELHORIAS[v], q = this.pf.melhorias[v] || 0, pr = m.preco[q]; if (q < m.max && this.pf.brasas >= pr) { this.pf.brasas -= pr; this.pf.melhorias[v] = q + 1; this.salva(); this.som.toca('fogo', { v: .6, w: .3 }); this.pal.ef.jato(3, 26, 0, .6, 0, { raio: 1, v0: 1, v1: 5, sobe: 1, t0: .6, t1: 1.6, s0: .1, s1: .3, cor: ['ff7a2e', 'ffc060'], g: -3 }); this.refaz(); } f(); }); f(); }
    else if (a === 'arsenal') { let id = this.pf.heroi, aba = 'classe', bateu = false; const f = () => this.ui[aba === 'forja' ? 'forja' : 'arsenal'](...(aba === 'forja' ? [] : [id]), (x, v) => { if (x === 'aba') { aba = v; f(); } else if (x === 'forja') { if (BT.forjar(this.pf, v)) { bateu = true; this.salva(); this.som.toca('aparo', { v: .55, w: .4 }); this.som.toca('fogo', { v: .35, w: .3 }); this.pal.ef.jato(3, 24, -16.45, 1.5, 4.45, { raio: .4, v0: 1, v1: 4, sobe: 1.4, t0: .4, t1: 1.2, s0: .06, s1: .18, cor: ['ff7a2e', 'ffc060'], g: 2 }); } f(); } else if (x === 'classe') { id = v; this.mostra(id); f(); } else if (x === 'usar') { this.pf.heroi = v; this.salva(); this.refaz(1); this.som.toca('aparo', { v: .4, w: .4 }); sai(); } else { if (bateu || this.b.run.heroi !== this.pf.heroi) this.refaz(1); sai(); } }); this.onde = { x: h.x, z: h.z, yaw: h.yaw }; this.mostra(id); f(); }
    else if (a === 'expedicao') { let ex = exp || this.pf.exp; const f = () => this.ui.expedicao(ex, this.grau, (x, v) => { if (x === 'exp') { ex = v; this.pf.viu[ex] = 1; f(); } else if (x === 'grau') { this.grau = this.pf.grau = +v; this.salva(); f(); } else if (x === 'partir') { this.pal.esconde = false; this.prende(); this.comeca(+v, this.grau, false, ex); } else sai(); }); f(); }
    else if (a === 'velas') { this.onde = { x: h.x, z: h.z, yaw: h.yaw }; this.alt.entra(sai); }
    else if (a === 'bau') this.bau.entra(sai);
    else this.ui.feitos(() => sai());
  }
  // Depois de comprar ou trocar de classe, o corpo e o placar mudam na hora.
  refaz(lugar) { const v = this.b.her, run = this.run = BT.novaCorrida(this.pf, this.pf.heroi, 0, 1, -1); run.chama = 100; const b = new BT.Batalha(run, this.nex), h = b.her, o = lugar && this.onde || v; h.x = o.x; h.z = o.z; h.y = this.nex.altura(o.x, o.z); h.yaw = o.yaw; this.b = this.pal.b = b; this.pal.heroi(run.heroi, run.povo, run.arma); this.ui.veste(run); if (this.dedos) this.dedos.veste(run); }
  // Sorna mostra a classe lutando de verdade, ao lado da forja.
  // Com alvo, mostra um personagem ou uma arma que a pessoa ainda nem tem.
  mostra(id, alvo) { const pf = Object.assign({}, this.pf); if (alvo && alvo.quem) { pf.quem = Object.assign({}, pf.quem, { [id]: alvo.quem }); pf.povos = Object.assign({ [alvo.quem]: 0 }, pf.povos); } if (alvo && alvo.arma) { pf.equipa = Object.assign({}, pf.equipa, { [id]: alvo.arma }); pf.armas = Object.assign({ [alvo.arma]: 0 }, pf.armas); } const run = BT.novaCorrida(pf, id, 0, 1, -1); run.chama = 100; const b = new BT.Batalha(run, this.nex), h = b.her; this.lug = { x: -9.5, z: 9.75, yaw: 0 }; h.x = this.lug.x; h.z = this.lug.z; h.yaw = this.lug.yaw; this.b = this.pal.b = b; this.run = run; this.pal.heroi(id, run.povo, run.arma); this.ui.veste(run); this.pal.esconde = false; this.dem = { t: 0, n: 0, i: -1, k: alvo ? alvo.quem ? 'povo' : 'arma' : null }; if (this.ui.w > this.ui.h) this.enq(-3.2, 1.9, 11.2, -9.3, 1.25, 10, 46, !!alvo); else this.enq(-3.6, 2.1, 12.2, -9.3, 1.1, 9.9, 50, !!alvo); }
  demo(dt) {
    const d = this.dem, h = this.b.her, e = { mx: 0, mz: 0 }; d.t += dt; const o = this.lug, dx = h.x - o.x, dz = h.z - o.z, l = Math.hypot(dx, dz), k = l > 1 ? 1 / l : 1 - Math.min(1, dt * (h.ac ? 1.5 : 5)); h.x = o.x + dx * k; h.z = o.z + dz * k; if (!h.ac) h.yaw = BT.gira(h.yaw, o.yaw, 6, dt);
    if (d.k === 'povo') { if (d.i < 0 && d.t >= .9) { d.i = 0; e.tec = 5; } if (d.t > 4.1 && d.t < 5.2) e.atqS = true; if (d.t > 6.4) { d.t = 0; d.i = -1; h.cdP = 0; this.run.hp = h.hp = Math.round(h.max * .55); } return e; }
    if (d.k === 'arma') { if (d.t > .4 && d.t < 3.1) e.atqS = true; for (const [i, q] of [3.4, 4.9].entries()) if (d.i < i && d.t >= q) { d.i = i; e.forte = 1; } if (d.t > 6.2) { d.t = 0; d.i = -1; } return e; }
    if (d.t > .5 && d.t < 2.9) e.atqS = true; const R = [[3.7, () => { e.tec = d.n % 3 + 1; }], [5.2, () => { e.tec = 5; }], [7.5, () => { e.atq = 1; }], [7.8, () => { if (d.n % 2) e.atq = 1; }], [8.1, () => { e.forte = 1; }]]; for (let i = 0; i < R.length; i++) if (d.i < i && d.t >= R[i][0]) { d.i = i; R[i][1](); } if (d.t > 9.8) { d.t = 0; d.i = -1; d.n++; h.cds = [0, 0, 0]; h.cdP = 0; } return e;
  }
  resultado() {
    const run = this.run, g = BT.GRAUS[run.grau], pf = this.pf, ganho = Math.round((run.brasas + (run.venceu ? 60 : 0)) * g.brasa), ambar = this.comRobo ? 0 : BT.ambarDaIda(run, this.inicio), passos = this.comRobo ? 0 : BT.passosDaIda(run, this.inicio); this.est = 'fim'; this.solta(); this.ui.hud.hidden = true; this.ui.zera(); if (!this.comRobo) { pf.brasas += ganho; pf.ambar += ambar; pf.passe.passos += passos; pf.koTotal += run.ko; if (run.venceu) pf.vitorias++; const n = BT.nota(run).letra, O = 'SABCD', M = BT.melhores(pf, run.exp); if (run.venceu && !this.inicio && (!M[run.grau] || O.indexOf(n) < O.indexOf(M[run.grau]))) M[run.grau] = n; this.salva(); }
    this.som.clima(run.venceu ? 'calmo' : 'tenso', .2); this.som.toca(run.venceu ? 'sino' : 'gongo', { v: .8, w: .7, fixo: 1 }); const r = this.comRobo; this.ui.resultado(run, ganho, ambar, passos, a => { if (a === 'altar') { this.nexus('altar'); return; } this.prende(); if (a === 'nexus') this.nexus(1); else this.comeca(this.inicio, run.grau, r, run.exp); });
  }

  /* ───────── Laço ───────── */
  laco(ts) {
    requestAnimationFrame(this.laco); const dt = lim((ts - this.ts) / 1000, 0, .1); this.ts = ts; try { this.som.quadro(dt); this.jan.quadro(); if (this.est !== 'carrega') this.passo(dt); } catch (e) { if (this.erros++ < 5) console.error(e); }
  }
  passo(dt) {
    const b = this.b, p = this.pal; if (!b) { if (!this.ui.menu.hidden) this.controle(dt); p.quadro(dt, dt); return; } const joga = this.est === 'andar' || this.est === 'nexus'; this.controle(dt); let en = joga ? this.entrada(dt) : this.dem ? this.demo(dt) : { mx: 0, mz: 0 }; if (joga && this.robo) en = this.robo.pensa(dt);
    // Com o mouse solto ou o celular em pé, a luta espera.
    const a = b.t; if (!(joga && this.jan.espera())) b.passo(dt, en); this.ap = {}; for (const e of b.drena()) { p.ev(e); this.som.ev(e, b); this.ui.ev(e, b); if (e.t === 'bencao') this.bencao(); if (this.lic >= 0) this.licao(e); }
    if (this.b !== b) return; if (this.alt.r) this.alt.quadro(dt); if (this.alt.espera.length) this.alt.retrata(); p.quadro(dt, b.t - a); this.ui.quadro(dt, b, this.img.cam); if (this.dedos) this.dedos.quadro(b); this.clima(b); this.passaLicao(dt);
    if (b.nexus) this.bau.quadro(dt, b.her); if (this.est === 'nexus') this.vizinho(b); else this.ui.prox = null;
    this.ui.aviso(!joga || p.cam.cin && !p.cam.cin.mudo ? '' : this.robo ? t(this.toque ? X.roboT : X.robo) : '');
    if (b.fim && this.est === 'andar') { this.fimT += dt; if (b.fim === 'andar' && this.fimT > 1.1) { const run = this.run; run.andar++; run.hp = Math.min(run.max, run.hp + Math.round(run.max * .2)); this.andar(); } else if (b.fim === 'derrota' && this.fimT > 3.3 || b.fim === 'vitoria' && this.fimT > 1.6) this.resultado(); }
  }
  vizinho(b) { const h = b.her; let m = 3, q = null; for (const n of this.nex.gente.concat(this.nex.coisas)) { const d = Math.hypot(n.x - h.x, n.z - h.z); if (d < m) { m = d; q = n; } } if (!q) for (const n of this.nex.portais) { const d = Math.hypot(n.x - h.x, n.z - h.z); if (d < 3.4) { q = n; n.portal = 1; } } this.ui.prox = q; if (this.ap2) { this.ap2 = 0; if (q && !q.portal) this.conversa(q); else if (q && q.ativo) this.conversa(this.nex.gente.find(n => n.acao === 'expedicao'), q.id); } }
  // A música segue a luta: quanto mais gente em volta, mais instrumentos.
  clima(b) {
    const s = this.som, h = b.her, c = this.pal.cam; s.ouv.x = h.x; s.ouv.z = h.z; s.ouv.yaw = c.yaw; if (b.nexus) { s.fogo = 1 / (1 + Math.max(0, Math.hypot(h.x, h.z) - 3) * .14); return; } s.fogo = 0; if (this.est !== 'andar') return; const q = b.P.salas[b.salaAtual]; if (b.fim === 'derrota') return s.clima('tenso', .1); if (b.resta != null) return s.clima('calmo', .3); if (!q || q.estado !== 'luta') return s.clima('tenso', .3); const of = q.ofi && q.ofi.vivo ? q.ofi : null; if (q.tipo === 'arena' && !of) return s.clima('tenso', .4);
    let n = 0; for (const e of b.ini) if (e.vivo && (e.x - h.x) ** 2 + (e.z - h.z) ** 2 < 190) n++; s.clima(of ? of.of.chefe ? 'chefe' : 'oficial' : 'luta', lim(.3 + n / 45 + b.cadeia / 260 + (of ? .3 : 0) + (of && of.fase > 1 ? .2 : 0), .3, 1));
  }

  /* ───────── Comandos ───────── */
  prende(clique) { this.jan.prende(clique); }
  limpa() { this.k.clear(); this.seg = {}; this.ap = {}; }
  solta() { this.jan.solta(); this.limpa(); }
  assume() { if (!this.robo) return false; this.robo = null; this.comRobo = false; this.pf.idas++; this.pal.cam.mao = 1; return true; }
  comandos() {
    const jogando = () => this.est === 'andar' || this.est === 'nexus'; G.addEventListener('resize', () => this.tam()); D.addEventListener('contextmenu', e => e.preventDefault()); D.addEventListener('pointerdown', () => this.som.liga(), true); D.addEventListener('keydown', () => this.som.liga(), true);
    D.addEventListener('visibilitychange', () => { if (D.hidden) { if (jogando() && !this.robo) this.pausa(); this.som.dorme(1); } else this.som.dorme(0); }); G.addEventListener('blur', () => { this.k.clear(); this.seg = {}; if (this.jan.semMouse && !this.toque && !this.robo && jogando()) this.pausa(); });
    const ACAO = { KeyQ: 'esq', ShiftLeft: 'esq', ShiftRight: 'esq', KeyL: 'esq', Space: 'pula', Tab: 'trava', KeyJ: 'atq', KeyK: 'forte' }, TEC = { Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4, KeyR: 4, KeyX: 5, Digit5: 5, Numpad5: 5, Numpad1: 1, Numpad2: 2, Numpad3: 3, Numpad4: 4 };
    D.addEventListener('keydown', e => {
      const c = e.code; if (e.ctrlKey || e.metaKey || e.altKey) return; if (c === 'F11' && this.jan.podeCheia) { e.preventDefault(); if (!e.repeat) this.jan.alterna(); return; } this.mando = false; if (!this.ui.menu.hidden) { if (c === 'Escape' || c === 'KeyP' && this.est === 'pausa') { e.preventDefault(); if (!e.repeat && (this.est === 'pausa' || this.est === 'conversa' || this.est === 'revela')) this.ui.fecha(); } else if (this.est === 'bencao' && /^(Digit|Numpad)[123]$/.test(c)) { const q = this.ui.menu.querySelectorAll('.ofuda')[+c.slice(-1) - 1]; if (q) q.click(); } else if (/^Arrow/.test(c) && D.activeElement.tagName !== 'INPUT') { e.preventDefault(); this.ui.anda(/Down|Right/.test(c) ? 1 : -1, /Up|Down/.test(c)); } return; }
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault(); if (e.repeat || !jogando()) return; if (this.assume()) return; if (c === 'Escape' || c === 'KeyP' || c === 'KeyM') { this.pausa(); return; } this.k.add(c); if (ACAO[c]) this.ap[ACAO[c]] = 1; if (TEC[c]) this.ap.tec = TEC[c]; if (c === 'KeyF' || c === 'Enter') this.ap2 = 1;
    }); D.addEventListener('keyup', e => this.k.delete(e.code));
    this.tela.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { if (!this.dedos) this.poeDedos(); return; } if (!jogando()) return; this.mando = false; if (this.assume()) { this.prende(1); return; } if (!this.jan.preso) { const s = this.jan.semMouse; this.prende(1); if (!s) return; } if (e.button === 0) { this.ap.atq = 1; this.seg.atq = 1; } else if (e.button === 2) this.ap.forte = 1; else { e.preventDefault(); this.ap.trava = 1; } });
    G.addEventListener('pointerup', e => { if (e.button === 0) this.seg.atq = 0; });
    G.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !jogando()) return; if (this.jan.preso || this.jan.semMouse) { const s = .0009 + .0042 * (this.pf.sens == null ? .5 : this.pf.sens), dx = lim(e.movementX, -160, 160), dy = lim(e.movementY, -160, 160); this.pal.cam.olha(dx * s, dy * s * .8); } this.ct = { x: e.clientX / this.ui.w, y: e.clientY / this.ui.h }; });
    document.addEventListener('pointerleave', () => { this.ct = null; });
    if (this.toque) this.poeDedos();
  }
  // Quem está no controle vê o botão escolhido, mesmo que tenha usado o mouse antes.
  get mando() { return this.mando_; }
  set mando(v) { if (v !== this.mando_) { this.mando_ = v; this.raiz.classList.toggle('mando', !!v); } }
  // Controle: analógicos andam e olham; botões seguem o costume de jogos de ação.
  controle(dt) {
    let g = null; try { for (const q of navigator.getGamepads ? navigator.getGamepads() : []) if (q && q.connected) { g = q; break; } } catch (e) { /* sem permissão */ } const z = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82, o = this.gp || (this.gp = {}); if (!g) return; const s = this.stk; s.x = z(g.axes[0] || 0); s.y = z(g.axes[1] || 0); s.cx = z(g.axes[2] || 0); s.cy = z(g.axes[3] || 0); if (s.x || s.y || s.cx || s.cy) this.mando = true;
    const bt = i => { const v = !!(g.buttons[i] && g.buttons[i].pressed), n = v && !o[i]; o[i] = v; return n; }, men = !this.ui.menu.hidden, L = [0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14, 15].map(i => [i, bt(i)]).filter(q => q[1]).map(q => q[0]); if (L.length) this.mando = true; if (men) { for (const i of L) { const q = D.activeElement; if ((i === 14 || i === 15) && q.type === 'range') { q.value = +q.value + (i === 15 ? .1 : -.1); q.dispatchEvent(new Event('input', { bubbles: true })); } else if (i > 11) this.ui.anda(i % 2 ? 1 : -1, i < 14); else if (i === 0) D.activeElement.click(); else if (i === 1 || i === 9) this.ui.fecha(); } return; }
    if (L.length && this.assume()) return; for (const i of L) { if (i === 0) this.ap.pula = 1; else if (i === 1) this.ap.esq = 1; else if (i === 2) { this.ap.atq = 1; if (this.est === 'nexus' && this.ui.prox) this.ap2 = 1; } else if (i === 3) this.ap.forte = 1; else if (i === 5 || i === 12) this.ap.tec = 1; else if (i === 6 || i === 15) this.ap.tec = 2; else if (i === 13) this.ap.tec = 3; else if (i === 7) this.ap.tec = 4; else if (i === 14) this.ap.tec = 5; else if (i === 11) this.ap.trava = 1; else if (i === 9) this.pausa(); } this.gg = o[4]; this.ga = o[2];
    if (s.cx || s.cy) this.pal.cam.olha(s.cx * 3.1 * dt, s.cy * 1.9 * dt);
  }
  entrada(dt) {
    const k = this.k, c = this.pal.cam, s = this.stk, a = this.ap, tem = (...l) => l.some(q => k.has(q)); let f = (tem('KeyW') ? 1 : 0) - (tem('KeyS') ? 1 : 0) - s.y, d = (tem('KeyD') ? 1 : 0) - (tem('KeyA') ? 1 : 0) + s.x; const gx = (tem('ArrowRight') ? 1 : 0) - (tem('ArrowLeft') ? 1 : 0), gy = (tem('ArrowDown') ? 1 : 0) - (tem('ArrowUp') ? 1 : 0); if (gx || gy) c.olha(gx * 2.4 * dt, gy * 1.3 * dt);
    if (this.jan.semMouse && this.ct && !this.jan.preso) { const b = v => v < .1 ? (v - .1) * 10 : v > .9 ? (v - .9) * 10 : 0, x = b(this.ct.x); if (x) c.olha(x * 2.6 * dt, 0); }
    c.livre = this.jan.preso; const S = Math.sin(c.yaw), C = Math.cos(c.yaw); return { mx: S * f - C * d, mz: C * f + S * d, atq: a.atq, atqS: this.seg.atq || k.has('KeyJ') || this.ga || this.seg.dedo, forte: a.forte, esq: a.esq, gua: k.has('KeyE') || k.has('KeyI') || this.gg || this.seg.gua, tec: a.tec, pula: a.pula, trava: a.trava };
  }
  /* Toque: o polegar esquerdo anda, o direito olha, e os botões ficam em arco no canto. */
  poeDedos() {
    this.toque = true; this.raiz.classList.add('toque'); this.jan.gira(); const g = D.createElement('div'); g.className = 'dedos'; g.innerHTML = '<div class="bola"><i></i></div>'; this.raiz.insertBefore(g, this.ui.menu); const bola = g.firstChild, ci = bola.firstChild; let an = null, ol = null; const rem = () => parseFloat(getComputedStyle(D.documentElement).fontSize);
    const poe = (x, y) => { bola.style.left = x + 'px'; bola.style.top = y + 'px'; }, casa = () => { poe(6.4 * rem(), this.ui.h - 6.2 * rem()); ci.style.transform = ''; }; casa();
    this.tela.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (this.assume()) return; if (e.clientX < this.ui.w * .42 && !an) { an = { id: e.pointerId, x: e.clientX, y: e.clientY }; poe(an.x, an.y); } else if (!ol) ol = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    G.addEventListener('pointermove', e => { if (an && e.pointerId === an.id) { const r = 3.2 * rem(), dx = e.clientX - an.x, dy = e.clientY - an.y, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / r); this.stk.x = dx / l * k; this.stk.y = dy / l * k; ci.style.transform = `translate(${dx / l * k * r}px,${dy / l * k * r}px)`; } else if (ol && e.pointerId === ol.id) { const s = .4 + 1.2 * (this.pf.sens == null ? .5 : this.pf.sens); this.pal.cam.olha((e.clientX - ol.x) * .0062 * s, (e.clientY - ol.y) * .0042 * s); ol.x = e.clientX; ol.y = e.clientY; } });
    const larga = e => { if (an && e.pointerId === an.id) { an = null; this.stk.x = this.stk.y = 0; casa(); } if (ol && e.pointerId === ol.id) ol = null; }; G.addEventListener('pointerup', larga); G.addEventListener('pointercancel', larga);
    const B = [['atq', 5.6, 5.4, 5.6], ['forte', 11.2, 3.9, 4.4], ['esq', 9.9, 8.6, 4.4], ['gua', 5.4, 11.2, 4.2], ['pula', 1.6, 10.4, 3.6], ['t1', 14.7, 7.2, 3.5], ['t2', 14.1, 11.2, 3.5], ['t3', 10.2, 13.2, 3.5], ['t4', 1.4, 14.4, 4.6], ['t5', 6.3, 15.4, 3.7], ['fala', 5.6, 5.4, 5.6], ['pausa', 0, 0, 3]], bt = {}; const SVG = { atq: 'fio', forte: 'pesada', esq: 'vento', gua: 'espelho', pula: 'pressa', fala: 'folego' };
    for (const [k, r, y, s] of B) { const q = D.createElement('button'); q.style.cssText = k === 'pausa' ? 'right:10.6rem;top:.8rem;width:2.8rem;height:2.8rem' : `right:${r - s / 2 + 1}rem;bottom:${y - s / 2}rem;width:${s}rem;height:${s}rem`; q.innerHTML = k === 'pausa' ? 'II' : SVG[k] ? BT.icone(SVG[k]) : ''; q.setAttribute('aria-label', t(NOMES[k])); if (k === 'pausa') q.dataset.a = k; g.appendChild(q); bt[k] = q; q.addEventListener('pointerdown', e => { e.preventDefault(); if (this.assume()) return; q.classList.add('on'); if (k === 'atq') { this.ap.atq = 1; this.seg.dedo = 1; } else if (k === 'gua') this.seg.gua = 1; else if (k[0] === 't' && k.length === 2) this.ap.tec = +k[1]; else if (k === 'fala') this.ap2 = 1; else if (k === 'pausa') this.pausa(); else this.ap[k] = 1; }); const up = () => { q.classList.remove('on'); if (k === 'atq') this.seg.dedo = 0; if (k === 'gua') this.seg.gua = 0; }; q.addEventListener('pointerup', up); q.addEventListener('pointercancel', up); q.addEventListener('pointerleave', up); }
    // Tela cheia precisa de um toque completo, por isso escuta o clique e não o dedo encostando.
    if (this.jan.podeCheia) { const q = D.createElement('button'); q.dataset.a = 'cheia'; q.dataset.i = 1; q.style.cssText = 'right:14.2rem;top:.8rem;width:2.8rem;height:2.8rem'; q.innerHTML = BT.icone('cheia'); q.setAttribute('aria-label', this.jan.nome()); q.addEventListener('click', () => this.jan.alterna()); g.appendChild(q); }
    this.dedos = { veste: run => { const H = BT.HEROIS[run.heroi]; H.tec.forEach((q, i) => { bt['t' + (i + 1)].innerHTML = BT.icone(q.id); }); bt.t4.innerHTML = BT.icone(H.esp.id); bt.t5.innerHTML = BT.icone((BT.POVOS[run.povo] || BT.POVOS.humano).hab.id); }, quadro: b => { for (let i = 0; i < 3; i++) bt['t' + (i + 1)].style.opacity = b.her.cds[i] > 0 ? .4 : 1; bt.t4.style.opacity = b.run.chama >= 100 ? 1 : .4; bt.t5.style.opacity = b.her.cdP > 0 ? .4 : 1; const n = this.ui.prox, f = !!n && !(n.portal && !n.ativo); bt.fala.style.display = f ? '' : 'none'; bt.atq.style.display = f ? 'none' : ''; g.hidden = !this.ui.menu.hidden || !!this.robo; } }; if (this.run) this.dedos.veste(this.run);
  }
};
})(window);
