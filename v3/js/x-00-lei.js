// Encaixe das leis de lugar. Entra depois do motor e antes das outras x-*.js. O motor continua igual.
// A expedição traz ex.lei com o que precisar destas funções. "l" é a memória da lei neste andar.
//   comeca(b, l)          uma vez, quando o andar começa
//   antes(b, dt, en, l)   antes do passo da luta: pode mudar os comandos em "en" (mão ocupada, passo contado)
//   evento(b, e, l)       cada aviso do motor: sala, capturada, oficial, oficialCaiu, ferido, golpe...
//   depois(b, dt, l)      depois do passo: conta tempo, muda a tropa, decide o fim
//   robo(r, dt, en, l)    o robô segue a lei. Devolva true quando ela decidir o comando da vez
(function (G) {
'use strict';
const BT = G.BT, B = BT.Batalha.prototype, R = BT.Robo.prototype, passo = B.passo, pensa = R.pensa;
const daVez = b => b.nexus || b.pausa || b.fim ? null : b.ex.lei;
B.passo = function (dt, en) {
  const L = daVez(this); if (!L) return passo.call(this, dt, en);
  if (!this.lei) { this.lei = {}; if (L.comeca) L.comeca(this, this.lei); }
  const l = this.lei, q = Math.min(dt, .05), fila = this.ev, n = fila.length;
  if (L.antes) L.antes(this, q, en, l);
  passo.call(this, dt, en);
  if (L.evento) for (let i = n; i < fila.length; i++) L.evento(this, fila[i], l);
  if (L.depois && !this.fim) L.depois(this, q, l);
};
R.pensa = function (dt) {
  const b = this.b, L = daVez(b), en = { mx: 0, mz: 0 };
  return L && L.robo && b.lei && L.robo(this, dt, en, b.lei) ? en : pensa.call(this, dt);
};
})(typeof window !== 'undefined' ? window : globalThis);
