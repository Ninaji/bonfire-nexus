// Seu baú: o inventário da praça. Troca o personagem, o povo e a arma, e mostra o que há na bolsa.
// Aqui é só tela: quem decide se a troca vale é BT.poeEmUso, em 01b-sorteio. A madeira e as armas que saem dele estão em 07d-bau.
(function (G) {
'use strict';
const BT = G.BT, t = BT.T, { mil, f } = BT.UI, ic = BT.icone, { X: A, estr } = BT.ALT, rnd = Math.random;

const X = {
  tit: ['Seu baú', 'Your chest'], quem: ['Personagem', 'Character'], povo: ['Povo', 'People'], arma: ['Arma', 'Weapon'], bolsa: ['Bolsa', 'Bag'],
  // Quem toma conta do baú é o Bardo, e o Bardo rima.
  diz: ['Eu guardo suas armas do frio e do sal; escolha a de hoje e me conte o final.', 'I keep all your blades from the salt and the rain; pick one for the road and come see me again.'],
  altar: ['Altar', 'Altar'], busca: ['Buscar mais no Altar das Velas', 'Find more at the Candle Altar'], uso: ['em uso', 'in use'],
  resina: ['Resina', 'Resin'], toco: ['Toco', 'Stub'], dobrado: ['Aço', 'Steel'], lasca: ['Lasca', 'Shard']
};

BT.Bau = class {
  constructor(j) { this.j = j; this.lendo = null; this.espera = 0; }
  get onde() { return this.j.nex.coisas[0]; }

  // Quem joga aparece do lado do baú, de frente, para ver a troca acontecer no próprio corpo.
  entra(sai) {
    const j = this.j, B = this.onde, h = j.b.her, q = B.em(-1.95, 0, 1.05); this.sai = sai; this.lendo = null; h.x = q[0]; h.z = q[2]; h.y = j.nex.altura(q[0], q[2]); h.yaw = B.yaw + .22; h.vx = h.vz = 0; j.pal.esconde = false;
    j.enq(...B.em(-1.05, 2.1, 7.7), ...B.em(-1.15, 1.24, .3), 40); j.pal.cen.encheBau(j.pf); const b = B.em(0, 1.1, .1); j.pal.ef.jato(5, 20, b[0], b[1], b[2], { raio: .8, v0: .4, v1: 1.8, sobe: 1.5, t0: .5, t1: 1.3, s0: .05, s1: .14, cor: ['ffd27a', 'ff962a'], g: 0 }); j.som.toca('metal', { v: .3, r: .8, w: .3 }); this.folha();
  }
  // Um brilho sobe de dentro dele enquanto há gente por perto.
  quadro(dt, h) {
    const B = this.onde; if ((this.espera -= dt) > 0 || Math.hypot(h.x - B.x, h.z - B.z) > 18) return; this.espera = .2; const q = B.em((rnd() - .5) * 1.6, 1.0, (rnd() - .5) * .6);
    this.j.pal.ef.p(5, q[0], q[1], q[2], 0, .3 + rnd() * .5, 0, 1.3, .06 + rnd() * .08, 'ffc860', 0, 0);
  }

  /* ───────── Folha ───────── */
  folha() {
    const pf = this.j.pf, c = pf.heroi, al = this.j.alt;
    this.j.ui.abre('folha bau', `<div class="papel"><header><span class="tampa">${ic('bau')}</span><div><h2>${t(X.tit)}</h2><small>“${t(X.diz)}”</small></div><button class="x" data-a="fechar" data-s="volta" aria-label="${t(A.fechar)}">✕</button></header>
      <p class="lin"><small>${t(X.quem)}</small></p><div class="trio" data-grade>${BT.ORDEM.map(k => `<button data-a="cls" data-v="${k}" aria-pressed="${k === c}" ${k === c ? 'data-foco data-entra' : ''} style="--c:#${BT.HEROIS[k].cor}">${al.cv('povos', BT.quemEm(pf, k) || 'humano_' + k)}<span>${t(BT.HEROIS[k].nome)}</span></button>`).join('')}</div>
      ${this.fileira('povos', c)}${this.fileira('acos', c)}${this.bolsa()}</div>`, { a: (x, v) => this.faz(x, v), fecha: () => this.sai() }); al.fotos();
  }
  // Uma fileira: em cima, o que está em uso e o Info; embaixo, doze vãos. O primeiro é o de sempre, os vazios são peças que ainda não vieram e o último leva ao altar.
  fileira(alt, c) {
    const pf = this.j.pf, al = this.j.alt, povos = alt === 'povos', C = povos ? pf.povos : pf.armas, base = povos ? 'humano_' + c : 'classe', uso = (povos ? BT.quemEm(pf, c) : BT.armaDe(pf, c)) || base, H = BT.HEROIS[c];
    const de = k => k === 'classe' ? { raro: 3, cor: H.cor, cor2: H.cor2, nome: A.cClasse } : BT.premio(alt, k), da = [5, 4].flatMap(r => BT.todos(alt, r)).filter(k => de(k).classe === c), tem = da.filter(k => C[k] != null), w = de(uso), n = C[uso] || 0, abre = this.lendo === alt && uso !== 'classe', nome = q => t(q.raca || q.nome);
    return `<p class="lin"><small>${t(povos ? X.povo : X.arma)}</small><b>${nome(w)}</b>${w.raro > 3 ? estr(w.raro) : ''}${uso === 'classe' ? '' : `<button data-a="info" data-v="${alt}" aria-expanded="${abre}">${t(A.info)}</button>`}</p>
      ${abre ? `<section class="desta" style="--c:#${w.cor};--c2:#${w.cor2}">${al.quadroDe(alt, uso)}${C[uso] == null ? '' : `<p class="px"><b>${al.velinhas(n)}${al.copia(n)}${n ? ': ' + f(A.agora, { n: Math.round(n * BT.POR_COPIA * 100) }) : ''}</b></p>`}</section>` : ''}
      <div class="vaos" data-grade>${[base, ...tem].map(k => { const q = de(k), m = C[k] || 0; return `<button data-a="poe" data-v="${alt}:${k}" aria-pressed="${k === uso}" ${k === uso ? 'data-entra' : ''} class="r${q.raro}" style="--c:#${q.cor}" title="${nome(q)}" aria-label="${nome(q)}, ${q.raro} ${t(A.estrelas)}${k === uso ? ', ' + t(X.uso) : ''}">${k === 'classe' ? al.cvClasse(c) : al.cv(alt, k)}${m ? `<em>${m}</em>` : ''}</button>`; }).join('')}${`<i aria-hidden="true">${ic(povos ? 'gente' : c)}</i>`.repeat(da.length - tem.length)}<button data-a="altar" data-v="${alt}" class="mais" title="${t(X.busca)}" aria-label="${t(X.busca)}">${ic('vela')}<span>${t(X.altar)}</span></button></div>`;
  }
  bolsa() {
    const pf = this.j.pf; return `<p class="lin"><small>${t(X.bolsa)}</small></p><ul class="mant">${[['brasa', pf.brasas, A.brasas], ['ambar', pf.ambar, A.ambar], ['vela', pf.velas, A.velas], ['cera', pf.cera, A.cera], ...['resina', 'toco', 'dobrado', 'lasca'].map(k => [k, pf.mat[k], X[k]])].map(([k, n, q]) => `<li>${ic(k)}<b>${mil(n)}</b><span>${t(q)}</span></li>`).join('')}</ul>`;
  }

  /* ───────── Trocar ───────── */
  faz(x, v) {
    const j = this.j, pf = j.pf; if (x === 'fechar') return this.sai(); if (x === 'altar') { j.alt.troca(v); return j.nexus('altar'); } if (x === 'info') { this.lendo = this.lendo === v ? null : v; return this.folha(); }
    const [alt, id] = x === 'cls' ? ['povos', BT.quemEm(pf, v) || 'humano_' + v] : v.split(':'), antes = this.agora(); if (BT.poeEmUso(pf, alt, id, pf.heroi) && this.agora() !== antes) this.veste(alt, id); this.folha();
  }
  agora() { const pf = this.j.pf, c = pf.heroi; return [c, BT.quemEm(pf, c), BT.armaDe(pf, c)].join(); }
  // A troca vale na hora: guarda, refaz o corpo no mesmo lugar e marca o chão com a cor do que entrou.
  veste(alt, id) {
    const j = this.j, w = BT.premio(alt, id) || BT.HEROIS[j.pf.heroi], e = j.pal.ef; j.salva(); j.refaz(); const h = j.b.her;
    e.onda(5, h.x, h.y + .03, h.z, 1.5, 1.1, w.cor, .8); e.jato(5, 16, h.x, h.y + .3, h.z, { raio: .7, v0: .2, v1: 1.2, sobe: 1.2, t0: .5, t1: 1.2, s0: .06, s1: .16, cor: [w.cor, w.cor2], g: 0 }); j.som.toca(alt === 'acos' ? 'aparo' : 'pega', { v: .4, w: .4 });
  }
};
})(window);
