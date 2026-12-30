// Janela: mouse preso, tela cheia, cursor desenhado pelo jogo e o pedido de virar o celular.
// O navegador solta o mouse no Esc e só prende de novo com um clique, passado 1,25 s. Por isso a luta nunca anda
// com o mouse solto: ela espera. Em tela cheia o Esc vira tecla do jogo e o mouse fica preso até nos menus.
(function (G) {
'use strict';
const BT = G.BT, { lim } = BT, t = BT.T, D = document, { cria } = BT.UI, RECUSA = 1300;
const X = {
  cheia: ['Tela cheia', 'Full screen'], sai: ['Sair da tela cheia', 'Exit full screen'],
  dEsc: ['Em tela cheia, o Esc pausa e o mouse continua preso.', 'In full screen, Esc pauses and the mouse stays captured.'],
  dP: ['Neste navegador, o Esc sai da tela cheia. Para pausar sem sair, use P.', 'In this browser, Esc leaves full screen. To pause without leaving, use P.'],
  clique: ['Clique para voltar ao jogo', 'Click to return to the game'], cliqueS: ['Depois do Esc, o navegador só prende o mouse com um clique.', 'After Esc, the browser only captures the mouse on a click.'], voltando: ['Voltando…', 'Returning…'],
  vira: ['Vire o celular', 'Turn your phone sideways'], viraS: ['O jogo foi feito para a tela deitada.', 'This game is made for a sideways screen.'], trava: ['Se a tela não virar, desligue a trava de rotação do aparelho.', 'If the screen does not turn, switch off the rotation lock on your device.'],
  viraB: ['Virar em tela cheia', 'Turn in full screen'], emPe: ['Jogar em pé mesmo assim', 'Play upright anyway']
};
const SETA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 3L28 14.500L17.500 17.800L13 28Z" fill="#f4f1fc" stroke="#1c1838" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const FONE = '<svg class="fone" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" aria-hidden="true"><rect x="19" y="6" width="26" height="52" rx="5"/><path d="M29 51.500h6" stroke-linecap="round"/></svg>';

BT.Janela = class {
  constructor(j) {
    this.j = j; this.tela = j.tela; this.preso = this.quer = this.nosso = this.on = this.meu = false; this.tem = !!j.tela.requestPointerLock; this.semMouse = !this.tem; this.nrec = 0; this.escT = this.pedT = -1e9; this.espT = 0; this.segura = false;
    this.podeCheia = !!(D.fullscreenEnabled || D.webkitFullscreenEnabled); this.podeEsc = !!(navigator.keyboard && navigator.keyboard.lock); this.travaEsc = this.queria = this.emPe = this.pulou = false;
    this.x = this.y = null; this.k = 1; this.sm = this.sc = 0; this.alvo = this.sobre = this.baixo = this.pega = null;
    this.veu = cria('div', 'volta', j.raiz, '<div><b></b><span></span></div>'); this.vira = cria('div', 'vira', j.raiz); this.ponta = cria('div', 'ponta', j.raiz, SETA); this.veu.hidden = this.vira.hidden = this.ponta.hidden = true; this.liga();
  }
  get cheia() { return !!(D.fullscreenElement || D.webkitFullscreenElement); }

  /* ───────── Mouse ───────── */
  // clique: o pedido nasceu de um clique na tela do jogo. Só a recusa desses faz desistir de prender.
  prende(clique) {
    const n = performance.now(); if (this.j.toque || this.j.robo) return; this.quer = true; if (this.queria && !this.cheia) this.alterna(true); if (this.preso || !this.tem || this.semMouse && !(clique && n - this.pedT > 6000)) return;
    this.cl = !!clique; this.marca(this.escT + RECUSA - n);
  }
  // Fechar um menu com o Esc ainda apertado faria o navegador soltar o mouse outra vez ao subir a tecla: espera ela subir.
  marca(ms) { clearTimeout(this.tm); this.tm = 0; if (this.segura) return; if (ms > 0) this.tm = setTimeout(() => { this.tm = 0; this.pede(); }, ms); else this.pede(); }
  pede() {
    if (!this.quer || this.preso) return; this.pedT = performance.now(); let r; try { r = this.tela.requestPointerLock(); } catch (e) { this.recusou(); return; }
    if (r && r.catch) r.catch(() => this.recusou()); else this.antigo = true;
  }
  // Logo depois do Esc a recusa é passageira: tenta de novo quando o prazo acaba.
  recusou() { const n = performance.now(); if (n - this.escT < RECUSA) this.marca(this.escT + RECUSA - n + 40); else if (this.cl && ++this.nrec > 1) this.semMouse = true; }
  // Menu aberto: em janela o mouse volta a ser da pessoa; em tela cheia continua preso e o jogo desenha o cursor.
  solta() { this.quer = false; clearTimeout(this.tm); this.tm = 0; if (this.preso && !this.travaEsc) this.larga0(); }
  larga0() { this.nosso = true; D.exitPointerLock(); }
  espera() { const j = this.j; return this.emPe || !this.preso && !this.semMouse && !j.toque && !j.robo && !j.mando; }

  liga() {
    const j = this.j, jogando = () => j.est === 'andar' || j.est === 'nexus';
    D.addEventListener('pointerlockchange', () => {
      const p = D.pointerLockElement === this.tela; if (p === this.preso) return; this.preso = p;
      if (p) { this.nrec = 0; this.semMouse = false; if (!this.quer && !this.travaEsc) this.larga0(); return; }
      if (!this.nosso) this.escT = performance.now(); this.nosso = false; if (this.quer && jogando()) { this.quer = false; j.pausa(); }
    });
    D.addEventListener('pointerlockerror', () => { if (this.antigo) this.recusou(); });
    D.addEventListener('keydown', e => { if (e.code === 'Escape') this.segura = !this.travaEsc; }, true); const sobe = () => { if (!this.segura) return; this.segura = false; if (this.quer && !this.preso && jogando()) this.marca(Math.max(60, this.escT + RECUSA - performance.now())); };
    D.addEventListener('keyup', e => { if (e.code === 'Escape') sobe(); }, true); G.addEventListener('blur', sobe);
    // Sair com o Esc travado (segurando a tecla) é vontade da pessoa. Sem a trava, o Esc de pausar sai junto, e "Continuar" traz a tela cheia de volta.
    const muda = () => { if (this.cheia) { this.queria = true; if (this.podeEsc) navigator.keyboard.lock(['Escape']).then(() => { this.travaEsc = this.cheia; this.rotula(); }, () => {}); } else { if (this.travaEsc) { this.queria = this.travaEsc = false; navigator.keyboard.unlock(); if (this.preso && !this.quer) this.larga0(); } } this.rotula(); };
    D.addEventListener('fullscreenchange', muda); D.addEventListener('webkitfullscreenchange', muda);
    G.addEventListener('pointermove', e => { if (this.meu || e.pointerType === 'touch') return; if (this.on) this.move(e.movementX / this.k, e.movementY / this.k); else if (!this.preso) this.mede(e); });
    G.addEventListener('pointerdown', e => { if (!this.meu && this.on && e.button === 0) this.aperta(); }); G.addEventListener('pointerup', e => { if (!this.meu && this.on && e.button === 0) this.larga(); });
    G.addEventListener('wheel', e => { if (!this.on) return; let q = this.alvo; while (q && q !== j.raiz && !(q.scrollHeight > q.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(q).overflowY))) q = q.parentElement; if (q && q !== j.raiz) q.scrollTop += e.deltaY * (e.deltaMode ? 32 : 1); }, { passive: true });
    this.vira.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'vira') this.alterna(true); else { this.pulou = true; this.gira(); } };
  }

  /* ───────── Um quadro ───────── */
  quadro() {
    const j = this.j, n = performance.now(), on = this.preso && !j.ui.menu.hidden; if (on !== this.on) this.cursor(on); if (on) this.sente();
    // O aviso só aparece se a espera durar: prender o mouse leva alguns quadros.
    const esp = (j.est === 'andar' || j.est === 'nexus') && !this.emPe && this.espera(); if (!esp) this.espT = n; const ve = esp && n - this.espT > 260, k = !ve ? 0 : this.tm ? 1 : 2; if (k === this.vk) return; this.vk = k; this.veu.hidden = !ve; if (!ve) return;
    const [b, s] = this.veu.firstChild.children; b.textContent = t(k === 1 ? X.voltando : X.clique); s.textContent = k === 1 ? '' : t(X.cliqueS); s.hidden = k === 1;
  }

  /* ───────── Cursor do jogo ───────── */
  cursor(on) { this.on = on; this.ponta.hidden = !on; if (on) { const u = this.j.ui; if (this.x == null) { this.x = u.w / 2; this.y = u.h / 2; } this.move(0, 0); } else { this.troca(null); this.baixo = this.pega = null; } }
  // Em telas com escala do sistema, o quanto o mouse anda e o quanto o cursor anda podem ter unidades diferentes.
  mede(e) { if (this.cx != null) { this.sm += Math.abs(e.movementX); this.sc += Math.abs(e.clientX - this.cx); if (this.sc > 240) { this.k = lim(this.sm / this.sc, .5, 4); this.sm = this.sc = 0; } } this.cx = e.clientX; }
  move(dx, dy) { const u = this.j.ui; this.x = lim(this.x + dx, 0, u.w - 2); this.y = lim(this.y + dy, 0, u.h - 2); this.ponta.style.transform = `translate(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px)`; this.sente(); if (this.pega) this.arrasta(); else if (this.alvo) this.manda(this.alvo, 'pointermove', true); }
  manda(a, tipo, sobe) { this.meu = true; try { a.dispatchEvent(new PointerEvent(tipo, { bubbles: sobe, cancelable: sobe, clientX: this.x, clientY: this.y, pointerType: 'mouse' })); } finally { this.meu = false; } }
  sente() { const e = D.elementFromPoint(this.x, this.y); this.troca(e && this.j.ui.menu.contains(e) ? e : null); }
  troca(a) {
    const antes = this.alvo; if (a === antes) return; this.alvo = a; for (let q = antes; q && q !== this.j.raiz && !(a && q.contains(a)); q = q.parentElement) this.manda(q, 'pointerleave', false);
    const b = a && a.closest('button,summary,input'); if (b !== this.sobre) { if (this.sobre) this.sobre.classList.remove('sobre'); if (b) b.classList.add('sobre'); this.sobre = b; this.ponta.classList.toggle('mao', !!b && !b.disabled); } if (a) this.manda(a, 'pointerover', true);
  }
  aperta() { const a = this.baixo = this.alvo; if (!a) return; this.manda(a, 'pointerdown', true); const b = a.closest('button,summary,input'); if (b) b.focus({ preventScroll: true }); if (b && b.type === 'range') { this.pega = b; this.arrasta(); } }
  larga() { const a = this.baixo, b = this.alvo, c = q => q && (q.closest('button,summary,label') || q); this.baixo = null; if (this.pega) { this.pega = null; return; } if (a && c(a) === c(b)) this.manda(b, 'click', true); }
  arrasta() { const i = this.pega, r = i.getBoundingClientRect(), a = +i.min, z = +i.max, p = +i.step || .01, u = lim((this.x - r.left - 8) / (r.width - 16), 0, 1); i.value = Math.round((a + (z - a) * u) / p) * p; i.dispatchEvent(new Event('input', { bubbles: true })); }

  /* ───────── Tela cheia e celular em pé ───────── */
  async alterna(liga) {
    if (!this.podeCheia) return; if (liga == null) liga = !this.cheia; const e = D.documentElement;
    try { if (!liga) { this.queria = false; await (D.exitFullscreen || D.webkitExitFullscreen).call(D); return; } if (!this.cheia) await (e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen()); if (screen.orientation && screen.orientation.lock && this.fone()) await screen.orientation.lock('landscape'); } catch (x) { /* o navegador não deixou; segue como está */ }
  }
  nome() { return t(this.cheia ? X.sai : X.cheia); }
  botao(cls) { return this.podeCheia ? `<button${cls ? ` class="${cls}"` : ''} data-a="cheia">${this.nome()}</button>` : ''; }
  dica() { return this.podeCheia && !this.j.toque ? `<p class="dcheia">${t(this.podeEsc ? X.dEsc : X.dP)}</p>` : ''; }
  rotula() { for (const b of this.j.raiz.querySelectorAll('[data-a=cheia]')) if (b.dataset.i) b.setAttribute('aria-label', this.nome()); else b.textContent = this.nome(); }
  fone() { return this.j.toque || navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600; }
  // Primeira tela que a pessoa vê no celular, antes de poder escolher a língua: por isso traz as duas.
  gira() {
    const em = this.fone() && !this.pulou && G.innerHeight > G.innerWidth * 1.05, j = this.j; if (em === this.emPe) return; this.emPe = em; this.vira.hidden = !em; if (!em) return;
    if (j.est === 'andar' || j.est === 'nexus') j.pausa(); const v = this.vira, o = BT.lingua ? 0 : 1; v.textContent = ''; cria('div', 'gfone', v, FONE); cria('h2', '', v).textContent = t(X.vira); cria('small', '', v).textContent = X.vira[o]; cria('p', '', v).textContent = t(X.viraS);
    if (this.podeCheia && screen.orientation && screen.orientation.lock) { const b = cria('button', 'vb', v); b.dataset.v = 'vira'; b.textContent = t(X.viraB); } cria('p', 'tr', v).textContent = t(X.trava); const q = cria('button', 'vp', v); q.dataset.v = 'pula'; q.textContent = t(X.emPe);
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
