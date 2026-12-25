// A trupe da Roda: a Elfa do Caminho e o Bardo da Roda, com as formas e a pintura dos modelos do Roblox.
// As medidas seguem as de lá, em milésimos de stud e com a frente em -Z. O em() gira e escala para o corpo do conceito.
// Ossos a mais: 16 é a joia que flutua no cajado, 17 são as pálpebras. O 15 (costas) leva o cabelo comprido.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, { tipo, braco, perna } = BT.PECAS, { sin, cos, hypot, min, max, sign, abs, pow, sqrt, asin, PI } = Math, TAU = PI * 2;
const K = .00029, HY = .176, RC = .1775; // 1 stud vale 29 cm; altura do centro da cabeça; raio da cabeça
const lim = BT.lim, lista = (n, f) => Array.from({ length: n }, (_, i) => f(i)), volta = (n, f) => lista(n, i => f(i * TAU / n, i));

/* ───────── Pintura: roupas e rostos desenhados uma vez, numa folha só ───────── */
const OURO = '#ffbd4d', CLARO = '#ffe7a2', TINTA = '#351b33', PELE = '#f9c498', LEITE = '#fff2d0', RUBI = '#b1244a', LARANJA = '#e76421', AMEIXA = '#4c2446', AGUA = '#165154', FOLHA = '#32827a', NOITE = '#102439';
let c, pronta = null;
const rect = (k, a, b, w, h) => { c.fillStyle = k; c.fillRect(a, b, w, h); };
const forma = (k, d, s, w) => { const p = new Path2D(d); if (k) { c.fillStyle = k; c.fill(p); } if (s) { c.lineWidth = w || 1; c.strokeStyle = s; c.stroke(p); } };
const linha = (s, w, d) => forma(null, d, s, w);
const pingo = (k, a, b, w, h) => { c.fillStyle = k; c.beginPath(); c.ellipse(a, b, w, h || w, 0, 0, TAU); c.fill(); };
const grupo = (a, b, w, h, f) => { c.save(); c.translate(a, b); c.scale(w, h); f(); c.restore(); };
const astro = (a, b, w, h, k) => grupo(a, b, w, h, () => forma(k || OURO, 'M0 -1Q.11 -.14 1 0Q.12 .12 0 1Q-.12 .12 -1 0Q-.12 -.12 0 -1Z'));
const tons = (h, ...k) => { const g = c.createLinearGradient(0, 0, 0, h); k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q)); return g; };
const broche = (a, b, r) => grupo(a, b, r, r, () => { forma('#77322d', 'M0 -1.26L1 0 0 1.28 -1 0Z'); forma(OURO, 'M0 -1.15L.9 0 0 1.16 -.9 0Z'); forma(CLARO, 'M0 -1.15L0 0 -.9 0Z'); forma(RUBI, 'M0 -.84L.63 0 0 .84 -.63 0Z'); forma('#f25049', 'M0 -.84L.63 0 -.63 0Z'); forma('#8e203c', 'M.63 0L0 .84 -.15 0Z'); pingo(LEITE, -.13, -.27, .12); });
const espelho = (w, f) => { for (const i of [0, 1]) grupo(i * w, 0, i ? -1 : 1, 1, f); };
const broto = (a, b, s) => grupo(a, b, s, s, () => { forma(AGUA, 'M0 17Q-16 14 -18 -5 Q-1 1 0 13Q5 -1 18 -7Q17 13 0 17Z', OURO, 1.8); forma(FOLHA, 'M1 15L13 1 11 9ZM-1 15L-14 0 -9 12'); forma('#dc4b1e', 'M1 6Q-9 2 -3 -13L2 -22Q12 3 1 6Z', CLARO, 1.5); astro(0, -3, 4, 8, LEITE); });

const ROUPA_ELFA = {
  rosto() {
    rect('#0d0e22', 0, 0, 384, 384);
    for (const i of [-1, 1]) grupo(192 + i * 71, 192, i, 1, () => { pingo('#ffaf4d', 0, 0, 24, 44); pingo('#ffe379', 0, -1, 22, 40); pingo('#ffef9c', 0, 14, 18, 23); astro(-6, -15, 8, 13, '#fffbe1'); });
    linha('#ffd059', 11, 'M158 253C163 274 185 272 192 254C201 274 223 273 228 252'); linha('#fff3a0', 7, 'M158 251C164 270 185 271 192 252C202 271 222 271 228 250');
  },
  tronco(l) {
    const largo = l === 'F' || l === 'B', w = largo ? 128 : 64; rect(tons(125, '#ffc854', '#fc8a23', '#cc4621', '#e67019'), 0, 0, w, 128);
    if (largo) {
      espelho(128, () => {
        forma('#c6491a', 'M0 50Q24 91 39 75L13 123H0Z'); forma('#ffe68a', 'M0 28Q22 31 36 69Q18 57 8 40Z'); linha('#ed6818', 2, 'M22 79L39 56M26 87L38 70');
        forma(AGUA, 'M-2 0H65V40L37 36Q13 26 1 5Z'); forma(NOITE, 'M-2 0H65V29Q15 18 7 0Z'); forma(FOLHA, 'M6 9Q25 28 62 30L24 27Z'); linha(CLARO, 2.4, 'M0 6Q18 33 64 39');
        if (l === 'F') { forma(AGUA, 'M64 43L32 32 59 63 64 122Z', OURO, 1.8); linha(CLARO, 1.6, 'M10 18Q23 39 46 40'); astro(22, 23, 3, 6, LEITE); }
        else { linha('#fff197', 3, 'M58 78L37 69Q26 58 35 50Q34 67 54 66'); astro(42, 48, 3, 6, LEITE); }
      });
      if (l === 'F') { linha(NOITE, 2, 'M64 46V97'); broto(64, 44, .91); astro(64, 71, 4, 6, CLARO); } else broto(64, 63, 1.15);
    }
    rect(AGUA, 0, 87, w, 41); rect(FOLHA, 0, 87, w, 6); rect(OURO, 0, 92, w, 2); rect(NOITE, 0, 109, w, 19); linha(CLARO, 1.8, 'M0 104H' + w);
    if (l === 'F') { forma(AGUA, 'M0 76L128 101V114L0 91Z', OURO, 2); astro(96, 102, 12, 14, CLARO); astro(35, 90, 4, 7, LEITE); }
  },
  manga(l) {
    rect(tons(120, '#ffb539', '#f88718', '#d34519'), 0, 0, 64, 128); forma('#c44320', 'M0 57Q18 76 32 46Q46 74 64 57V70L33 82 0 71Z'); linha('#ffdf84', 2, 'M0 56Q19 69 32 42Q49 69 64 56');
    if (l === 'R' || l === 'L') { broto(32, 25, .85); astro(11, 35, 3, 6); astro(53, 35, 3, 6); }
    forma(NOITE, 'M0 74L32 87 64 74V129H0Z'); forma(AGUA, 'M0 77L32 90 64 77V111L32 117 0 111Z'); forma(FOLHA, 'M0 91L32 112 64 91V100L32 118 0 100Z'); linha(CLARO, 2.4, 'M0 78L32 92 64 78M0 116H64'); astro(32, 101, 8, 12); astro(32, 101, 4, 7, LEITE); rect(OURO, 0, 121, 64, 2);
  },
  perna(l) {
    rect(PELE, 0, 0, 64, 128); rect(NOITE, 0, 0, 64, 31); rect(AGUA, 0, 26, 64, 6); rect(tons(120, '#12313a', '#27625d', '#103644'), 0, 68, 64, 60); rect(NOITE, 0, 68, 64, 2); rect(OURO, 0, 71, 64, 4); rect(CLARO, 0, 72, 64, 1); rect('#98e3bc', 0, 78, 64, 1.4);
    if (l === 'F') { astro(32, 78, 6, 10); astro(32, 77, 3, 5, LEITE); } rect('#412035', 0, 104, 64, 24); rect(OURO, 0, 104, 64, 2);
  }
};
const ROUPA_BARDO = {
  rosto() {
    rect(PELE, 0, 0, 384, 384);
    for (const i of [-1, 1]) grupo(192 + i * 74, 200, -i, 1, () => {
      const k = i === -1 ? ['#52241d', '#a85022', '#f1a73a'] : ['#073738', '#138865', '#6ed454'];
      pingo('#ff705c52', -23, 55, 29, 9); for (let q = -1; q <= 1; q++) linha('#ef8a75', 3, 'M' + (-23 + q * 10) + ' 51l-4 8');
      forma('#342031', 'M-33 -67Q-5 -91 27 -71Q25 -64 19 -66Q-2 -76 -33 -67'); forma('#fffae8', 'M-41 -16Q-13 -48 26 -27Q46 2 19 35Q-20 49 -41 -16'); pingo('#24192a', 0, 1, 35, 46);
      grupo(0, -39, 1, 1, () => pingo(tons(80, ...k), 1, 42, 30, 39)); forma(i === -1 ? '#fec658' : '#9feb95', 'M-24 20Q-2 39 25 16Q4 57 -24 20'); pingo('#21172b', 3, -6, 17, 31);
      forma('#24192a', 'M-56 -40L-35 -35 -47 -54 -27 -40Q11 -67 36 -22L40 -5Q22 -36 -2 -33Q-22 -35 -33 -9Z'); pingo('#fffdec', -12 * i, -20, 12, 13); astro(13 * i, 11, 5, 7, '#fffce3'); pingo('#fffde2', -17 * i, 16, 3.5);
    });
    linha('#702f31', 6, 'M162 272Q193 299 226 263'); linha('#ac5453', 3, 'M220 262L231 265');
  },
  tronco(l) {
    const w = l === 'F' || l === 'B' ? 128 : 64; rect(tons(128, '#f68829', LARANJA, '#be361c', '#7e2937'), 0, 0, w, 128);
    if (l === 'F') {
      forma('#792439', 'M16 0H112L86 51 79 97H49L42 51Z'); forma(LEITE, 'M24 0H104L75 46 81 95H47L53 46Z'); forma('#edb577', 'M39 0H89L64 29Z'); forma('#683048', 'M0 79Q36 62 64 83Q90 63 128 79V100H0Z');
      espelho(128, () => {
        forma('#9b3031', 'M0 0H23L51 58 42 86 2 73 19 69 9 34Z'); forma(tons(84, '#ff9e34', '#e8501d', '#991e2d'), 'M0 0H25L41 51 36 79 4 70 0 61Z'); forma('#742843', 'M22 0L57 42 44 70 9 17 20 16 12 0Z'); forma(AMEIXA, 'M22 0L50 42 44 60 13 20 25 20 14 0Z', OURO, 2);
        forma(OURO, 'M20 0L55 39 49 51 48 38 32 24Z'); forma('#ffdf9d', 'M24 0L64 18 48 35Z'); forma(LEITE, 'M27 0L64 13 48 29Z'); forma('#45203c', 'M60 22L30 33 37 49 55 38 42 61 53 59 64 40Z', OURO, 1.4); forma('#8b2950', 'M60 27L36 36 39 43Z');
        linha(OURO, 1.7, 'M8 62L37 72 46 58M20 35L28 52 25 60'); for (let k = 0; k < 3; k++) { pingo('#89242e', 18 + k * 5, 36 + k * 10, 3); pingo(CLARO, 18 + k * 5, 35 + k * 10, 2); } forma('#e9581e', 'M1 73L39 84 56 84 41 92 0 85Z'); for (let k = 0; k < 2; k++) linha('#f5c487', 1.6, 'M' + (5 + k * 4) + ' 17l9 15');
      });
      rect(AMEIXA, 61, 42, 6, 36); for (const v of [50, 61, 72]) pingo(OURO, 64, v, 2); broche(64, 30, 13);
    } else if (l === 'B') {
      forma('#a93625', 'M0 15L28 23 64 84 98 22 128 15 128 34 112 38 85 91H39L15 38 0 34Z'); forma(AMEIXA, 'M-1 0H129V19L96 29 64 80 32 29 -1 19Z', OURO, 2.5); forma('#70314a', 'M17 0L64 27 111 0Z', OURO, 2); forma('#da561c', 'M64 21L84 35 64 67 44 35Z', OURO, 2); pingo(TINTA, 64, 39, 14); pingo(OURO, 64, 39, 12); pingo(AMEIXA, 64, 39, 9); astro(64, 39, 8, 14, CLARO);
      espelho(128, () => linha(OURO, 2, 'M0 61L28 71 34 80'));
    } else { forma('#ba3e23', 'M0 0H64V72L33 90 0 72Z'); linha(OURO, 2, 'M0 61L32 72 64 61'); }
    rect(TINTA, 0, 85, w, 43); rect(AMEIXA, 0, 91, w, 25); for (const v of [87, 109]) { rect(OURO, 0, v, w, 3.4); rect(CLARO, 0, v, w, 1); } for (let i = 0; i < w; i += 16) forma('#78324b', 'M' + i + ' 100l8 -7 8 7 -8 6Z');
    if (l === 'F') { pingo('#34192d', 64, 99, 17); pingo(OURO, 64, 99, 15); pingo(TINTA, 64, 99, 12); astro(64, 99, 13, 17, CLARO); }
    if (l === 'B') { forma('#722047', 'M64 99L34 89 35 110 60 102 68 102 93 110 94 89Z', OURO, 2); broche(64, 99, 8); }
  },
  manga(l) {
    rect(tons(128, '#ff9d35', '#ef5a17', '#ce391f', '#862638'), 0, 0, 64, 128); espelho(64, () => { forma('#ff9d3370', 'M1 8L11 17 19 69 9 54 14 83 0 84Z'); forma('#b9322360', 'M0 60L19 88 0 78Z'); }); forma('#45203b', 'M0 0H64V13L32 26 0 13Z', OURO, 2); forma('#792445', 'M0 0H64V7L32 18 0 7Z');
    if (l !== 'B') { broche(32, 22, 8); astro(32, 41, 3, 8, CLARO); for (const i of [-1, 1]) grupo(32, 18, i, 1, () => linha(CLARO, 1.4, 'M10 4L18 3 16 11 12 13')); }
    for (const v of [67, 73]) linha('#ffad49', 2, 'M0 ' + v + 'Q32 ' + (v + 12) + ' 64 ' + v); rect(TINTA, 0, 83, 64, 45); rect(AMEIXA, 0, 87, 64, 19); for (const v of [85, 104]) { rect(OURO, 0, v, 64, 3); rect(CLARO, 0, v, 64, 1); } for (let u = 0; u < 64; u += 16) astro(u + 8, 96, 5, 6, u === 16 ? CLARO : OURO);
    rect('#d9946c', 0, 108, 64, 20); for (let u = 0; u < 64; u += 16) forma(LEITE, 'M' + u + ' 108h16v11l-8 5 -8 -5Z');
  },
  perna(l) {
    rect(PELE, 0, 0, 64, 128); rect(AMEIXA, 0, 0, 64, 25); rect(TINTA, 0, 19, 64, 4); rect(tons(128, '#33192c', '#693051', '#3e203f'), 0, 51, 64, 77); rect(TINTA, 0, 51, 64, 1.5); rect(OURO, 0, 53, 64, 3.3); rect(CLARO, 0, 53, 64, 1.1);
    if (l === 'F') grupo(0, -3, 1, 1, () => { forma(OURO, 'M32 70L43 82 32 96 21 82Z'); forma(AMEIXA, 'M32 73L40 82 32 93 24 82Z'); astro(32, 82, 5, 9, CLARO); astro(10, 80, 2, 5); astro(54, 80, 2, 5); });
    else if (l === 'B') { linha('#9c5263', 2, 'M32 68V99'); astro(32, 77, 4, 6); } rect('#743a2f', 0, 98, 64, 7); rect(OURO, 0, 99, 64, 2); rect('#4d2731', 0, 104, 64, 24);
  }
};
// A folha tem uma metade para cada personagem: tronco, mangas, pernas e rosto. O canto branco serve às peças de cor lisa.
const FAIXA = { tronco: [0, [1, 171, 256, 427, 511]], manga: [256, [1, 128, 256, 384, 511]], perna: [512, [1, 128, 256, 384, 511]] };
function folha() {
  if (pronta) return pronta; const tela = G.document.createElement('canvas'); tela.width = tela.height = 1024; c = tela.getContext('2d'); c.lineJoin = c.lineCap = 'round'; rect('#fff', 0, 0, 1024, 1024);
  [ROUPA_ELFA, ROUPA_BARDO].forEach((R, k) => {
    const quadro = (x, y, w, h, W, H, f) => { c.save(); c.beginPath(); c.rect(k * 512 + x, y, w, h); c.clip(); grupo(k * 512 + x, y, w / W, h / H, f); c.restore(); };
    [['F', 0, 171, 128], ['L', 171, 85, 64], ['B', 256, 171, 128], ['R', 427, 85, 64]].forEach(([l, x, w, W]) => quadro(x, 0, w, 256, W, 128, () => R.tronco(l)));
    ['F', 'L', 'B', 'R'].forEach((l, i) => { quadro(i * 128, 256, 128, 256, 64, 128, () => R.manga(l)); quadro(i * 128, 512, 128, 256, 64, 128, () => R.perna(l)); }); quadro(0, 768, 256, 256, 384, 384, () => R.rosto());
  });
  pronta = new T.CanvasTexture(tela); pronta.colorSpace = T.SRGBColorSpace; pronta.anisotropy = 4; return pronta;
}

/* ───────── Corpo ───────── */
// Triângulo com pintura: a, b e c são { p ponto, n normal } e u são os três pontos na folha.
const pinta = (F, a, b, d, u) => { F.uv = u; F.tri(a.p, b.p, d.p, a.n, b.n, d.n); F.uv = null; };
// Caixa de cantos redondos com a pintura dando a volta: frente, esquerda, costas, direita. Seções de cima para baixo: [y, meia largura, meia fundura, x, z].
function veste(F, S, faixa, v0, v1, e) {
  const [Y, X] = FAIXA[faixa], n = 16, p = 2 / (e || 4), q = pow(.5, p / 2), L = S.length - 1, y0 = S[0][0], h = y0 - S[L][0], mx = q * max(...S.map(s => s[1])), mz = q * max(...S.map(s => s[2])), va = F.va; F.va = 0; F.cor('ffffff');
  const A = S.map(([y, rx, rz, x = 0, z = 0], j) => { const a = S[max(0, j - 1)], b = S[min(L, j + 1)], k = (b[1] - a[1]) / (a[0] - b[0] || 1); return lista(n + 1, i => { const g = (i / n - .125) * TAU, s = sin(g), d = cos(g), px = sign(s) * pow(abs(s), p) * rx, pz = sign(d) * pow(abs(d), p) * rz, nx = sign(s) * pow(abs(s), 2 - p) / rx, nz = sign(d) * pow(abs(d), 2 - p) / rz, m = hypot(nx, nz) || 1; return { x: px, z: pz, v: 1 - (Y + (v0 + (y0 - y) / h * (v1 - v0)) * 256) / 1024, p: [x + px, y, z + pz], n: [nx / m, k, nz / m] }; }); });
  for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) {
    const l = i * 4 / n | 0, u = w => { const f = [w.x / mx, -w.z / mz, -w.x / mx, w.z / mz][l]; return [(F.bloco * 512 + X[l] + min(1, max(0, (f + 1) / 2)) * (X[l + 1] - X[l])) / 1024, w.v]; }, a = A[j + 1][i], b = A[j + 1][i + 1], d = A[j][i + 1], f = A[j][i];
    pinta(F, a, b, d, [...u(a), ...u(b), ...u(d)]); pinta(F, a, d, f, [...u(a), ...u(d), ...u(f)]);
  }
  F.va = va;
}
// Cabeça clássica: um cilindro de cantos macios, com o rosto projetado na frente.
function cabeca(F) {
  const n = 28, h = .1805, S = [[-1, .6], [-.95, .76], [-.84, .91], [-.66, 1], [.44, 1], [.62, .93], [.8, .8], [.94, .6]], va = F.va; F.osso(2); F.em(0, HY, 0); F.va = 0; F.cor('ffffff');
  const A = S.map(([y, r], j) => { const a = S[max(0, j - 1)], b = S[min(S.length - 1, j + 1)], k = (a[1] - b[1]) * RC / ((b[0] - a[0]) * h); return volta(n, g => ({ p: [sin(g) * r * RC, y * h, cos(g) * r * RC], n: [sin(g), k, cos(g)] })); });
  const u = w => w.p[2] < -.02 ? [(F.bloco * 512 + 8) / 1024, 1 - 776 / 1024] : [(F.bloco * 512 + lim((w.p[0] / (.93 * RC) + 1) / 2, .02, .98) * 256) / 1024, 1 - (768 + lim((1 - w.p[1] / RC) / 2, .02, .98) * 256) / 1024];
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, q = [A[j][i], A[j][k], A[j + 1][k], A[j + 1][i]], tras = q.some(w => w.p[2] < -.02), v = w => tras ? [(F.bloco * 512 + 8) / 1024, 1 - 776 / 1024] : u(w); pinta(F, q[0], q[1], q[2], [...v(q[0]), ...v(q[1]), ...v(q[2])]); pinta(F, q[0], q[2], q[3], [...v(q[0]), ...v(q[2]), ...v(q[3])]); }
  F.va = va; F.sai();
}
// Pálpebra: um pedaço de rosto que cobre o olho e o traço do olho fechado. O osso 17 fica recolhido até a hora de piscar.
function palpebras(F, o) {
  F.osso(17); F.em(0, HY, 0); const un = 1.86 * RC / 384, y = u => RC - u * 2 * RC / 384;
  F.dois(s => { const g = u => asin(s * u * un / RC), a = [g(o.x - o.w), g(o.x + o.w)].sort((p, q) => p - q), R = RC * 1.012; F.cor(o.pele).manto([[y(o.y - o.h), R], [y(o.y), R], [y(o.y + o.h), R]], a[0], a[1], 6, { liso: 1 }); F.cor(...o.traco).curva(o.arco.map(([u, v]) => { const t = g(o.x + u); return [sin(t) * RC * 1.02, y(o.y + v), cos(t) * RC * 1.02]; }), o.grosso, 5); });
  F.sai();
}
function corpo(F, m, o) {
  F.osso(0); veste(F, [[m.w + .02, .168, .104], [.03, .18, .11], [-.07, .188, .113], [-.1, .15, .09]], 'tronco', .78, .99);
  F.osso(1); veste(F, [[m.k + .004, .05, .045], [m.k - .012, .125, .08], [m.k * .87, .176, .1], [m.k * .72, .192, .112], [m.k * .44, .186, .115], [m.k * .14, .172, .107], [-.04, .168, .104]], 'tronco', .004, .81);
  F.cor(o.pescoco).lofa([[m.k - .02, .062], [m.k + .03, .056]], 12, { liso: 1, t0: 0, t1: 0 });
  F.dois(s => {
    const B = braco(s), C = perna(s);
    F.osso(B); veste(F, [[.066, .016, .016], [.055, .048, .046], [.024, .069, .064], [-.05, .073, .067], [-m.b * .72, .066, .061], [-m.b - .02, .056, .054]], 'manga', .01, .44, 3);
    F.osso(B + 1); veste(F, [[.034, .05, .048], [.0, .06, .057], [-m.a * .5, .062, .059], [-m.a * .95, .067, .064], [-m.a, .058, .055]], 'manga', .42, .955, 3);
    F.cor(o.pele); F.em(0, -m.a - .05, 0, 0, 0, 0, 1.12); F.lofa([[.05, .036, .038], [.02, .05, .046], [-.03, .053, .05], [-.066, .036, .042]], 10, { e: 2.8, liso: 1 }); F.em(s * -.036, .004, .045, 0, 0, s * .3); F.lofa([[.032, .018], [-.026, .021], [-.048, .013]], 7, { liso: 1 }); F.sai().sai();
    F.osso(C); veste(F, [[.07, .088, .09], [0, .1, .102], [-m.c * .6, .097, .1], [-m.c - .012, .088, .092]], 'perna', .01, .415);
    F.osso(C + 1); veste(F, [[.03, .086, .088], [-.02, .093, .096], [-m.n * .55, .091, .095], [-m.n + .012, .08, .085], [-m.n - .02, .07, .076]], 'perna', .4, .83);
    o.pe(F, m, C + 2);
  });
  cabeca(F); palpebras(F, o.olho);
}
// Sapato: seções da ponta do pé ao calcanhar, [z, meia largura, altura]. A cor muda de faixa em faixa.
function sapato(F, m, osso, S, cor) { F.osso(osso); solido(F, S.map(([z, w, h]) => volta(12, a => { const s = sin(a), d = cos(a); return [sign(s) * pow(abs(s), .72) * w, -m.p + (d > 0 ? pow(d, .72) * h : 0) + .002, z]; })), cor.map(k => () => k)); }

/* ───────── Peças por anéis ───────── */
// Paletas por canal, da sombra à luz: s tecido, w detalhe, g ouro, r joia. t('s3', 1) é um passo mais claro.
const paleta = (luz, ...L) => { const P = {}; L.forEach((q, i) => { const k = 'swgr'[i]; P[k] = q.toLowerCase().split(' ').map(h => [h, ...(luz[k] || [0, 0])]); }); return (k, d) => { const Q = P[k[0]]; return Q[min(Q.length - 1, max(0, +k.slice(1) + (d || 0)))]; }; };
const listra = (t, s, d) => { const Q = s.split(' ').map(k => t(k, d)); return i => Q[i % Q.length]; };
// Sólido por anéis: um de um ponto só é ponta e um com metade dos pontos estreita a volta. O lado de fora sai do volume.
function solido(F, R, C, o) {
  o = o || {}; const L = [], faixa = (a, b, cor) => {
    const n = a.length, m = b.length, k = max(n, m);
    if (n === 2 * m) for (let i = 0; i < m; i++) { const j = (i + 1) % m, y = a[2 * i + 1]; L.push([cor(i), a[2 * i], y, b[i], b[i], y, b[j], y, a[2 * j], b[j]]); }
    else for (let i = 0; i < k; i++) { const j = (i + 1) % k; L.push(n === 1 ? [cor(i), a[0], b[j], b[i]] : m === 1 ? [cor(i), a[i], a[j], b[0]] : [cor(i), a[i], a[j], b[j], a[i], b[j], b[i]]); }
  }, tampa = (a, cor, s) => { const n = a.length; if (n > 1) for (let i = 1; i < n - 1; i++) L.push(s ? [cor, a[0], a[i], a[i + 1]] : [cor, a[0], a[i + 1], a[i]]); };
  for (let j = 0; j < R.length - 1; j++) faixa(R[j], R[j + 1], C[j]); if (o.anel) faixa(R[R.length - 1], R[0], C[R.length - 1]); else { tampa(R[0], o.fundo || C[0](0), 0); tampa(R[R.length - 1], o.fundo || C[R.length - 2](0), 1); }
  let V = 0; for (const t of L) for (let i = 1; i < t.length; i += 3) { const [p, q, r] = [t[i], t[i + 1], t[i + 2]]; V += p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0]); }
  for (const t of L) { F.cor(...t[0]); F.fv = 1 + (F.S.n() - .5) * 2 * F.va; for (let i = 1; i < t.length; i += 3) V < 0 ? F.tri(t[i], t[i + 2], t[i + 1]) : F.tri(t[i], t[i + 1], t[i + 2]); } F.fv = null;
}
// Perfil de seções: cada linha vira um anel e o último ponto fecha a peça.
const fuso = (F, t, L, anel, cores, ponta, corP, o) => { const R = L.map(anel), C = cores; if (ponta) { R.push([ponta]); C.push(corP); } solido(F, R, C, o); };
const roblox = (F, osso, x, y, z, k) => F.osso(osso).em(x, y, z, 0, PI, 0, k || K);
const PANO = [0, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 0], FIO = [1, 0, 0, -1, -2, -1, 0, 1, 1, 0, -1, 0], ESTRELA = [[0, 1], [.22, .23], [.76, 0], [.22, -.22], [0, -1], [-.22, -.22], [-.76, 0], [-.22, .23]];
// Chapéu: forro, aba, fita e copa num corpo só, do centro do forro ao bico.
function chapeu(F, t, ini, aba, fAba, copa, fCopa, ponta) {
  const R = [[ini]], C = [], mais = (n, k, f) => { C.push(i => t(k, (k[0] === 'g' ? FIO : PANO)[i % 12])); R.push(volta(n, f)); };
  for (const q of aba) mais(24, q[5], a => fAba(q, sin(a), cos(a), a)); for (const q of copa) mais(q[8] || 24, q[7], a => { const s = sin(a), d = cos(a), v = fCopa(q, a), k = (1 + s) / 2; return [q[0] + (q[2] - q[0]) * k + s * v, q[1] + (q[3] - q[1]) * k + .3 * v, q[5] - (q[4] + v) * d]; });
  C.push(i => t('s4', PANO[i % 12] - 1)); R.push([ponta]); solido(F, R, C);
}
// Saia: um quarto do molde (cós x e z, barra x e z, comprimento) e uma linha por volta. A última volta encontra a primeira por dentro.
function saia(F, t, molde, m, L, cor) {
  const n = m * 2, ponto = (j, u, y, r) => { const i = j % m, [x, z, bx, bz, h] = molde[min(i, m - i)], a = x + (bx - x) * u + r * min(1, x / 1045), b = z + (bz - z) * u + r * min(1, z / 557); return [(j < m ? 1 : -1) * a, y - u * (h - 668), b * (j < m / 2 || j >= m * 1.5 ? -1 : 1)]; };
  solido(F, L.map(([u, y, r]) => lista(n, j => ponto(j, u, y, r))), L.map(q => { const Q = q[3].split(' '); return j => cor(Q, j); }), { anel: 1 });
}
const haste = (F, t, L, faixas, n) => { solido(F, L.map(([y, r, g]) => volta(n || 10, a => [r * cos(a + g), y, r * sin(a + g)])), L.slice(1).map(q => listra(t, faixas[q[3]])), { fundo: t('g2') }); };
// Joia de quatro lados: cresce do centro para as pontas e fecha no brilho.
const centelha = (F, t, x, y, lx, ly, z, L, alto) => { solido(F, [[[x, y, z]], ...L.map(([k, d]) => ESTRELA.map(([u, v]) => [x + u * lx * k, y + v * ly * k, z - d])), [[x, y + 4, z - alto]]], [...L.map(q => (i => t(q[2], [1, 0, -1, -1, -2, -1, 0, 1][i]))), i => t('g6', [0, -1, 0, -1, 0, -1, 0, 1][i])]); };

/* ───────── M3 • Elfa do Caminho ───────── */
const ACAFRAO = '8D282B AD3520 C94917 E75C12 F67B1C FF962B FFAC46', PETROLEO = '102532 11353A 144248 165356 1B6662 28827A 53A08B', LATAO = '90502A BA6D2C D99032 F6B543 FFD468 FFE89A FFF4C7';
function chapeuElfa(F) {
  const t = paleta({}, ACAFRAO, PETROLEO, LATAO, '28172D 361B33 48203A 5A2743 713451 884461 A05B73');
  chapeu(F, t, [0, 485, 32], [[464, 464, 451, 9, 4, 'r0'], [695, 695, 438, 23, 9, 'r1'], [944, 896, 433, 45, 29, 'r3'], [1121, 1009, 409, 56, 39, 'r3'], [1224, 1068, 388, 64, 43, 'r2'], [1244, 1083, 391, 64, 43, 'g2'], [1250, 1090, 404, 65, 43, 'g4'], [1242, 1083, 436, 66, 43, 'g5'], [1225, 1070, 447, 66, 43, 'g4'], [1114, 1008, 489, 69, 40, 's4'], [978, 924, 556, 72, 33, 's5'], [866, 845, 609, 75, 25, 's4'], [770, 758, 650, 78, 15, 's4']],
    ([rx, rz, y, q, o], s, d, a) => [rx * s, y + q * s + o * (.88 * d + cos(2 * a) + .14 * sin(3 * a + .21)), -rz * d],
    [[-728, 592, 731, 753, 726, 3, 3, 's3'], [-715, 607, 720, 767, 714, 4, 3, 'g3'], [-696, 634, 702, 791, 698, 6, 3, 'g5'], [-701, 647, 705, 806, 700, 7, 4, 'w2'], [-622, 792, 651, 931, 625, 16, 6, 'w3'], [-613, 808, 645, 945, 620, 17, 6, 'w4'], [-599, 811, 629, 948, 603, 17, 5, 'w2'], [-577, 844, 612, 980, 581, 22, 9, 's3'], [-516, 923, 564, 1112, 531, 35, 15, 's4'], [-396, 1028, 479, 1279, 450, 51, 20, 's4'], [-292, 1097, 350, 1414, 366, 53, 21, 's5'], [-295, 1159, 140, 1501, 288, 43, 17, 's5', 12], [-371, 1171, -91, 1533, 232, 29, 15, 's5', 12], [-473, 1144, -374, 1498, 193, 6, 12, 's5', 12], [-585, 1093, -615, 1397, 159, -23, 10, 's4', 12], [-681, 1008, -795, 1258, 126, -46, 8, 's4', 12], [-766, 911, -907, 1080, 92, -71, 6, 's4', 12], [-846, 855, -951, 923, 55, -92, 4, 's3', 12]],
    (q, a) => q[6] * (.65 * sin(5 * a + .27) + .3 * sin(3 * a - .84)), [-982, 781, -138]);
  // Duas centelhas na fita, inclinadas com ela
  for (const [a, y, r, k] of [[.54, 810, 679, 191], [-.7, 697, 664, 109]]) {
    const p = (u, v, h) => { const R = r + h - .38 * v; return [R * sin(a) + u * cos(a), y + v + .11 * u, 12 - R * cos(a) + u * sin(a)]; }, L = [[.79, -46, 'g1'], [1, 9, 'g2'], [.97, 34, 'g4'], [.82, 42, 'g6'], [.51, 54, 'g5']];
    solido(F, [[p(0, 0, -92)], ...L.map(([q, h]) => ESTRELA.map(([u, v]) => p(u * q * k, v * q * k, h))), [p(-5, 7, 73)]], [...L.map(q => (i => t(q[2], [1, 0, -1, -1, -2, -1, 0, 1][i]))), i => t('g6', -(i % 2))]);
  }
}
const MECHA = [[-1, 0], [-.66, .69], [-.25, .96], [.13, 1], [.69, .64], [1, 0], [.5, -.77], [-.43, -.85]];
const melElfa = paleta({}, '86452C A85C30 C67A36 DE963E EFAD49 F8C25D FFD77E', 'B16A33 D68D42 E6AC55 FBC870 FFDB8B FFEAA9 FFF6CC');
const cabe = (x, y, z) => { const k = min(1, (684 + .7 * max(0, 420 - y)) / max(hypot(x, z), 1)); return [x * k, y, z * k]; };
// Mecha: centro, semilargura em X e Z, espessura e inclinação de cada corte. O reflexo claro corre entre duas facetas de mel.
function mecha(F, L, ponta, luz, frente) {
  solido(F, [...L.map(([x, y, z, dx, dz, d, dy]) => { const h = (frente ? -1 : 1) * d / hypot(dx, dz); return MECHA.map(([u, v]) => cabe(x + u * dx - v * h * dz, y + u * dy, z + u * dz + v * h * dx)); }), [cabe(...ponta)]], L.map((_, i) => listra(melElfa, 's1 s2 w3 s2 s1 s0 s0 s1', +luz[i])), { fundo: melElfa('s1') });
}
const lados = (F, L, ponta, luz, frente) => { for (const s of [-1, 1]) mecha(F, L.map(([x, y, z, dx, dz, d, dy]) => [s * x, y, z, dx, s * dz, d, s * dy]), ponta(s), luz, frente); };
function franjaElfa(F) {
  const t = melElfa, linhaC = [312, 287, 261, 121, -239, -132, 94, -134, -404, -510, -546, -558, -552, -541, -534, -503, -411, -135, 94, -127, -245, 118, 260, 303], anel = (r, y) => volta(24, (a, j) => [r * sin(a), y.length ? y[j] : y, -r * cos(a)]);
  solido(F, [[[-97, 657, 45]], anel(317, 631), anel(516, 554), anel(612, 449), anel(640, 344), anel(626, linhaC), anel(509, linhaC.map(y => y + 54)), [[0, 331, 0]]], ['s4 s5 s4 s4', 's4 s5 s5 s4', 's4 s4 s3 s4', 's3 s3 s4 s3', 's2 s2 s3 s2', 's1', 's0'].map(q => listra(t, q)));
  mecha(F, [[-182, 505, -398, 108, -39, 79, 35], [-123, 434, -529, 104, -17, 99, 72], [-23, 350, -610, 89, 0, 110, 104], [123, 305, -629, 64, 5, 103, 115], [267, 281, -594, 57, 10, 91, 106], [398, 258, -541, 40, 20, 70, 88], [503, 229, -449, 25, 23, 42, 62]], [599, 151, -332], '0123321', 1);
  mecha(F, [[-126, 494, -403, 91, -27, 81, -36], [-196, 411, -518, 96, -31, 95, -65], [-286, 333, -575, 69, -31, 102, -98], [-379, 275, -554, 61, -34, 93, -91], [-473, 202, -490, 55, -32, 66, -74], [-544, 151, -416, 37, -26, 48, -51]], [-606, 66, -305], '012321', 1);
  lados(F, [[396, 449, -379, 109, 82, 102, 19], [487, 326, -443, 114, 95, 116, 16], [542, 125, -459, 119, 91, 125, 9], [550, -90, -468, 127, 80, 126, -5], [518, -297, -527, 122, 64, 113, -12], [532, -475, -590, 120, 51, 106, -8], [597, -666, -637, 125, 33, 108, 9], [639, -844, -653, 130, 13, 107, 29], [621, -1018, -679, 121, -15, 98, 43], [541, -1160, -681, 92, -23, 78, 48], [457, -1255, -654, 52, -13, 43, 19]], s => [s * 358, -1314 + 22 * s, -604], '01232112321', 1);
  lados(F, [[509, 187, -355, 76, 83, 90, 0], [608, -30, -366, 91, 65, 101, -11], [647, -293, -431, 93, 57, 91, -24], [626, -528, -566, 92, 43, 83, -26], [695, -717, -620, 78, 31, 73, 10], [761, -876, -631, 61, 22, 54, 31], [766, -1008, -592, 35, 13, 35, 14]], s => [s * 694, -1123 + 29 * s, -537], '1221123', 1);
}
// Ondas compridas: cinco de fundo, duas de cada lado. Seguem o tronco, para não varrerem os ombros quando ela vira a cabeça.
function ondasElfa(F) {
  const COL = [[492, 373, 141, 135, 96, -91], [343, 557, 174, 168, 114, -53], [68, 639, 208, 181, 121, -5], [-257, 675, 224, 194, 134, 34], [-549, 711, 228, 186, 122, 12], [-836, 726, 225, 183, 118, -32], [-1124, 735, 227, 178, 114, -52], [-1427, 775, 242, 187, 121, -18], [-1678, 802, 248, 177, 109, 46], [-1864, 784, 234, 153, 98, 61], [-2006, 729, 212, 109, 78, 23], [-2104, 687, 203, 58, 52, -19]];
  [[-19, 152, -338, -2116, 669, '012321123221'], [18, 39, -337, -2225, 734, '012221012321'], [32, 0, -124, -2280, 717, '012321122321'], [-23, 85, 197, -2175, 678, '011221013211'], [6, 126, 511, -2128, 742, '012321122211']].forEach(([de, su, x, y, z, luz], i) => { const n = i - 2; mecha(F, COL.map(([cy, cz, l, w, d, b], j) => { const u = j / 11, k = min(1, max(0, (j - 6) / 5)); return [n * l + b + de * sin(TAU * u), cy + su * k, cz - (43 - 28 * u) * n * n + de, w, -n * (57 - 37 * u), d, 13 * n]; }), [x, y, z], luz); });
  lados(F, [[436, 464, 220, 65, -140, 109, 22], [573, 277, 221, 84, -169, 111, 11], [629, 64, 258, 97, -159, 123, 5], [642, -258, 342, 109, -149, 127, -15], [594, -513, 499, 144, -129, 125, -19], [559, -778, 618, 162, -100, 117, -9], [597, -1067, 693, 161, -74, 123, 15], [669, -1352, 727, 148, -59, 117, 34], [671, -1623, 716, 133, -42, 98, 36], [620, -1836, 684, 105, -21, 83, 11], [579, -1966, 628, 59, 15, 49, 4]], s => [s * 608, -2071 + 37 * s, 579], '01232112231');
  lados(F, [[395, 430, 357, 77, -106, 81, 30], [522, 241, 428, 94, -127, 106, 41], [547, -5, 526, 120, -112, 114, 67], [492, -258, 650, 132, -100, 110, 82], [371, -505, 770, 139, -67, 100, 62], [254, -758, 828, 126, -19, 90, 32], [226, -982, 837, 88, 12, 67, -13], [265, -1145, 831, 48, 6, 38, -21]], s => [s * 366, -1268 + 48 * s, 782], '01232122');
}
function orelhasElfa(F) {
  const t = paleta({}, 'B9765C DD9874 F2B588 FFD1A6', '91494A BE5D57 E9826F FFA080');
  const B = [[1.27, .344], [1.13, .296], [.958, .229], [.792, .157], [.669, .112], [.567, .078], [.484, .036], [.477, -.067], [.513, -.162], [.6, -.236], [.677, -.265], [.753, -.24], [.821, -.169], [.883, -.067], [1.009, .045], [1.155, .176]], D = [[1.12, .224], [1.038, .19], [.925, .14], [.798, .09], [.681, .052], [.63, .035], [.594, .014], [.588, -.046], [.593, -.101], [.638, -.145], [.688, -.166], [.729, -.165], [.775, -.124], [.827, -.043], [.925, .049], [1.05, .16]], cx = .713, cy = -.046;
  for (const s of [1, -1]) {
    const p = (x, y, h) => [s * (.477 + (x - .477) * (.623 / .793)) * 1000, (.79 * y - .086 * (x - .67)) * 1000, (-.04 + .09 * (x - 1.27) - .015 * (y - .344) + .79 * h * min(1, 3.85 * (1.292 - x))) * 1000], L = (u, f, h) => B.map(([x, y], i) => { const a = x + u * (D[i][0] - x), b = y + u * (D[i][1] - y); return p(cx + (a - cx) * f, cy + (b - cy) * f, h); });
    solido(F, [[p(cx, cy, .03)], L(1, .52, .028), L(1, .85, .004), L(1, 1, -.078), L(.58, 1, -.096), L(.23, 1, -.056), L(0, 1, 0), L(.31, 1, .068), L(1, 1, .108), [p(cx, cy, .122)]], [i => t(i > 4 && i < 10 ? 'w0' : 'w1'), ...['w2', 'w3', 's3', 's2', 's1', 's0', 's1', 's2'].map(k => (() => t(k)))]);
  }
}
function saiaElfa(F) {
  const t = paleta({}, ACAFRAO, PETROLEO, LATAO, '213736 28544A 357662 50A377 7DC887 B5E898 E4F7AD');
  saia(F, t, [[0, 566, 0, 867, 710], [117, 565, 152, 859, 683], [236, 564, 306, 841, 649], [374, 565, 468, 794, 611], [510, 565, 586, 746, 574], [609, 564, 694, 765, 598], [699, 563, 800, 791, 633], [778, 563, 909, 794, 667], [858, 562, 1040, 771, 692], [933, 561, 1166, 714, 665], [999, 559, 1270, 642, 632], [1045, 557, 1345, 532, 608], [1062, 460, 1331, 432, 577], [1069, 347, 1394, 345, 605], [1073, 229, 1447, 247, 636], [1074, 114, 1488, 129, 662], [1072, 0, 1502, 0, 678]], 32,
    [[0, 90, 0, 'w4'], [0, 76, 11, 'w3'], [0, -18, 14, 'g5'], [.01, -46, 11, 'g2'], [.015, -61, 2, 's4 s4 s3 w2'], [.378, -299, 18, 's5 s4 s3 w3'], [.696, -464, 27, 'g5 g5 g4 w3'], [.747, -497, 27, 's5 s4 s3 w3'], [.843, -556, 25, 's2 s2 s1 w2'], [.841, -578, 6, 'w4 w4 w3 w2'], [.98, -653, 8, 'w5 w4 w3 w3'], [1, -668, -10, 'w2'], [.973, -645, -44, 'w2 w1 w1 w0'], [.018, -64, -33, 'w1'], [0, 89, -33, 'w2']], (Q, j) => t(Q[min(j % 8, 7 - j % 8) % Q.length]));
  // Broto preso na faixa
  const b = [[-36, 66], [0, 136], [36, 66], [37, 17], [79, 24], [100, 26], [73, -53], [0, -133], [-73, -53], [-100, 26], [-79, 24], [-37, 17]], anel = (k, d) => b.map(([x, y]) => [390 + k * x, -92 + k * y, -d + .34 * k * y]);
  solido(F, [anel(1, 560), anel(1, 646), anel(.95, 665), anel(.81, 676), anel(.69, 671), [[390, -111, -733]]], [listra(t, 'w2'), listra(t, 'g3'), listra(t, 'g5'), listra(t, 'g2'), listra(t, 'g6 g5 g4 r2 r4 r5 r3 r2 r4 r6 r3 g5')]);
}
function cajadoElfa(F, parte) {
  const t = paleta({ r: [0, 1.15] }, '311C28 49212B 602E29 803D27 9B4F28 C26C33 E79A49', '102833 13353B 174641 1B5951 237467 389681 79C29B', '7E3E26 9D5426 C17426 EDA238 FFBC4E FFDB79 FFF1B7', 'BA3021 E74416 FD6317 FF8A1E FFBA2E FFE365 FFFAD2');
  if (parte === 'joia') { // a gota de fogo, com a luz na base
    const fogo = [[114, 2885], [161, 2753], [218, 2646], [270, 2554], [292, 2454], [280, 2354], [234, 2269], [157, 2210], [47, 2182], [-51, 2207], [-124, 2262], [-158, 2360], [-145, 2470], [-103, 2565], [-37, 2663], [47, 2778]], q = (k, z) => fogo.map(([x, y]) => [68 + k * (x - 68), 2390 + k * (y - 2390), z]), L = [[.965, 36, 'g4'], [.86, 76, 'g5'], [.68, 116, 'r2'], [.47, 140, 'r3'], [.39, 151, 'r5'], [.25, 162, 'r6']], luz = [1, 0, 0, 0, -1, -1, -1, -1, 0, 0, 1, 1, 1, 1, 1, 1], cor = L.map(([k, , h]) => (i => t(h, k > .4 ? luz[i % 16] : 0)));
    solido(F, [[[57, 2371, -170]], ...L.slice().reverse().map(([k, z]) => q(k, -z)), q(1, 0), ...L.map(([k, z]) => q(k, z)), [[57, 2371, 170]]], [() => t('r6'), ...cor.slice().reverse(), ...cor, () => t('r6')]); return;
  }
  const S = [[0, .24], [.12, .75], [.35, 1], [.54, .93], [.67, .97], [.9, .64], [1, 0], [.9, -.64], [.67, -.97], [.54, -.93], [.35, -1], [.12, -.75]], ramo = (L, p) => solido(F, [...L.map(([x, y, u, v, z, h]) => S.map(([q, w]) => [x + q * (u - x), y + q * (v - y), z + w * h])), [p]], [...L.slice(1).map((_, i) => i === L.length - 2 ? listra(t, 'g2 g3 g4 g6 g4 g2 g2 g4 g6 g4 g3 g2') : listra(t, 's2 s4 s5 g4 s3 s1 s1 s3 g4 s5 s4 s2', i === 3 || i === 4 || i === 8 ? 1 : 0)), listra(t, 'g2 g4 g5 g6 g4 g2 g2 g4 g6 g5 g3 g2')], { fundo: t('s1') });
  ramo([[69, 1516, -93, 1494, 6, 66], [21, 1654, -185, 1583, 16, 94], [-54, 1775, -294, 1677, 27, 112], [-137, 1872, -399, 1789, 38, 121], [-211, 1978, -474, 1936, 50, 118], [-258, 2115, -494, 2091, 53, 106], [-263, 2237, -471, 2228, 47, 96], [-236, 2356, -418, 2376, 33, 85], [-198, 2473, -343, 2492, 16, 74], [-178, 2569, -293, 2572, -5, 57], [-184, 2640, -268, 2641, -14, 42], [-206, 2707, -253, 2713, -21, 26]], [-257, 2784, -29]);
  ramo([[-110, 1567, 69, 1459, 3, 72], [-67, 1698, 146, 1537, 15, 96], [45, 1781, 251, 1603, 34, 112], [162, 1832, 369, 1671, 62, 110], [269, 1880, 480, 1764, 76, 98], [371, 1947, 569, 1874, 78, 87], [454, 2036, 628, 2015, 69, 76], [492, 2138, 631, 2143, 54, 65], [496, 2244, 603, 2252, 17, 54], [482, 2324, 560, 2348, -8, 42], [482, 2386, 526, 2405, -24, 23]], [512, 2481, -43]);
  const fo = [[-1, 0], [-.75, .41], [-.35, .63], [-.07, .79], [0, 1], [.08, .77], [.59, .46], [1, 0], [.67, -.54], [.08, -.78], [0, -1], [-.09, -.81], [-.63, -.57]], FL = [[-63, 1547, 38, -7, -63, 28], [-32, 1642, 89, -34, -92, 47], [27, 1732, 123, -60, -108, 61], [114, 1803, 132, -84, -109, 72], [211, 1856, 117, -93, -98, 64], [277, 1919, 90, -83, -83, 53], [328, 1994, 48, -53, -62, 40], [368, 2074, 34, -26, -41, 27], [394, 2143, 16, -8, -22, 13]];
  solido(F, [...FL.map(([x, y, a, b, z, d]) => fo.map(([u, v]) => [x + a * u, y + b * u, z - d * v])), [[398, 2233, -9]]], [...FL.slice(1).map(() => listra(t, 'w3 w5 w4 g5 g4 w3 w2 w2 w3 g4 g5 w4 w3')), listra(t, 'w4 w6 w5 g6 g5 w4 w3 w3 w4 g5 g6 w5 w4')], { fundo: t('w1') });
  haste(F, t, [[-2450, 14, 0, 'ouro'], [-2390, 36, 0, 'luz'], [-2223, 79, 0, 'ouro'], [-2196, 84, 0, 'fundo'], [-2159, 86, 0, 'folha'], [-2115, 97, 0, 'ouro'], [-2102, 86, 0, 'luz'], [-2091, 73, 0, 'fundo'], [-1941, 62, .08, 'cerne'], [-1485, 56, .36, 'veio'], [-1020, 60, .65, 'veio'], [-721, 65, .73, 'cerne'], [-659, 74, .73, 'cerne'], [-643, 83, .73, 'ouro'], [-615, 81, .73, 'luz'], [-606, 75, .73, 'fundo'], [-536, 75, .73, 'folha'], [-523, 87, .73, 'fundo'], [-484, 86, .73, 'ouro'], [-475, 60, .73, 'luz'], [475, 60, .73, 'couro'], [484, 86, .73, 'fundo'], [522, 87, .73, 'ouro'], [535, 75, .73, 'luz'], [598, 74, .73, 'folha'], [610, 81, .73, 'fundo'], [634, 82, .73, 'luz'], [655, 70, .73, 'ouro'], [748, 64, .65, 'cerne'], [1077, 71, .36, 'veio'], [1237, 81, .09, 'veio'], [1258, 94, 0, 'fundo'], [1294, 94, 0, 'ouro'], [1305, 83, 0, 'luz'], [1398, 97, 0, 'folha'], [1424, 118, 0, 'fundo'], [1481, 136, 0, 'ouro'], [1499, 147, 0, 'luz'], [1544, 163, 0, 'folha'], [1594, 176, 0, 'folha'], [1621, 178, 0, 'ouro'], [1639, 159, 0, 'luz'], [1664, 112, 0, 'cerne']],
    { cerne: 's2 s3 s4 s5 s3 s2 s3 s4 s5 s3', veio: 's3 s4 s5 g3 s4 s3 s4 s5 g3 s4', couro: 'w1 w2 w2 w3 w1', folha: 'w2 w3 w4 w5 w3', fundo: 'g1 g2 g2 g3 g2', ouro: 'g2 g3 g4 g5 g4', luz: 'g4 g5 g5 g6 g5' });
  sepalas(F, t, [[56, 1425, 36, -8, 77], [88, 1501, 50, -20, 116], [125, 1583, 54, -29, 145], [179, 1658, 53, -36, 139], [241, 1716, 47, -43, 113], [301, 1772, 28, -32, 81]], [394, 1858]);
  centelha(F, t, 0, 1548, 129, 138, -101, [[.87, 62, 'g2'], [1, 85, 'g4'], [.81, 98, 'g6'], [.59, 104, 'g4']], 128);
}
// Folhas de reforço de cada lado do encaixe
const sepalas = (F, t, L, p) => { for (const s of [-1, 1]) solido(F, [...L.map(([x, y, a, b, d]) => [[-1, 0], [-.67, .78], [-.16, 1], [.53, .87], [1, 0], [.53, -.87], [-.16, -1], [-.67, -.78]].map(([u, v]) => [s * (x + a * u), y + b * u, d * v])), [[s * p[0], p[1], 0]]], [...L.slice(1).map(() => listra(t, 'g3 g5 g4 g2 g2 g4 g5 g3')), listra(t, 'g3 g6 g4 g2 g2 g4 g6 g3')], { fundo: t('g1') }); };

tipo('elfa', { arma: 'broto', trupe: 1, med: { q: .104, o: .218, b: .235, a: .21, c: .33, n: .32, p: .075, w: .12, k: .365, esc: 1.12, cab: 1.42 } }, (F, m) => {
  F.u = []; F.tela = folha(); F.bloco = 0; F.va = .03;
  corpo(F, m, { pescoco: '1b5a66', pele: 'f6c6a4', olho: { x: 71, y: 192, w: 31, h: 52, pele: '0d0e22', traco: ['ffdc78', 0, .5], grosso: .0055, arco: [[-25, 6], [-13, -4], [0, -8], [13, -4], [25, 6]] },
    pe: (F, m, b) => sapato(F, m, b, [[.176, .03, .02], [.166, .062, .045], [.14, .083, .066], [.126, .087, .073], [.118, .088, .076], [.066, .09, .09], [.058, .09, .092], [-.02, .092, .104], [-.085, .088, .1], [-.104, .07, .07]], [['d99032', .3], ['f6b543', .3], ['ffd468', .3], ['8c422c'], ['165154'], ['ffbd4d', .3], ['512540'], ['412035'], ['351a2d']]) });
  roblox(F, 2, 0, HY, 0); franjaElfa(F); orelhasElfa(F); chapeuElfa(F); F.sai();
  roblox(F, 15, 0, m.k + .01 + HY - .3, .17); ondasElfa(F); F.sai();
  roblox(F, 0, 0, .02, 0, [K * .72, K * 1.015, K * .8]); saiaElfa(F); F.sai();
  roblox(F, 13, 0, 0, 0); cajadoElfa(F); F.sai(); roblox(F, 16, 0, 0, 0); cajadoElfa(F, 'joia'); F.sai();
});

/* ───────── M2 • Bardo da Roda ───────── */
function chapeuBardo(F) {
  const t = paleta({ r: [0, .35] }, '772041 A2302D BC4022 DF5619 F47821 FF942D FFAC49', '351B32 481D38 59213D 702749 86335B A84765 BA5267', '743338 A05026 C4762D EA9B36 FFB94F FFDA78 FFF1AF C58459 EAB977 FFDB92 FFE7AD FFF3CA FFFAE2', '6A1637 8D1437 B8183C E52A37 FF4936 FF8061 FFD2A1');
  chapeu(F, t, [0, 458, 0], [[485, 482, 447, 21, 0, 'w0'], [702, 696, 469, 49, 5, 'w1'], [899, 819, 492, 94, 34, 'w2'], [1138, 988, 543, 153, 85, 'w3'], [1166, 1004, 540, 157, 93, 'g2'], [1174, 1010, 551, 158, 94, 'g4'], [1162, 1001, 583, 156, 92, 'g5'], [1137, 983, 592, 151, 88, 'g4'], [928, 854, 601, 110, 47, 's4'], [761, 738, 620, 91, 17, 's3']],
    ([rx, rz, y, q, o], s, d, a) => [rx * s + o * .39, y - q * s + o * (-.55 * cos(2 * a) + .23 * sin(3 * a + .21) - .26 * d), -rz * d + o * .18],
    [[-755, 732, 760, 547, 743, 0, 1, 'w1'], [-748, 755, 739, 573, 728, 0, 2, 'g4'], [-740, 759, 725, 580, 717, 0, 3, 'g5'], [-654, 908, 623, 728, 625, 14, 6, 'w3'], [-643, 915, 608, 740, 615, 13, 5, 'w4'], [-628, 913, 585, 741, 597, 14, 5, 'w2'], [-607, 974, 514, 855, 549, 24, 12, 's4'], [-571, 1044, 394, 1003, 477, 38, 17, 's4'], [-539, 1081, 301, 1117, 401, 45, 22, 's4'], [-523, 1114, 174, 1216, 324, 47, 25, 's4'], [-510, 1137, 19, 1277, 257, 41, 19, 's4', 12], [-501, 1158, -153, 1286, 194, 33, 14, 's4', 12], [-497, 1170, -286, 1268, 154, 26, 11, 's3', 12], [-505, 1181, -352, 1334, 132, 15, 9, 's4', 12], [-517, 1186, -461, 1368, 99, 0, 6, 's4', 12], [-604, 1175, -620, 1317, 64, -9, 3, 's4', 12]],
    (q, a) => q[6] * (.68 * sin(5 * a + .12) + .27 * sin(3 * a - .9) + .16 * sin(2 * a)), [-877, 1127, -40]);
  // Pluma de marfim, com a borda quebrada
  const L = [[462, 656, -588, 37, 30, 14], [517, 699, -609, 61, 70, 26], [576, 741, -609, 95, 101, 36], [618, 786, -603, 118, 122, 43], [660, 831, -593, 138, 153, 49], [677, 851, -589, 142, 65, 49], [696, 878, -581, 150, 152, 52], [726, 922, -564, 141, 145, 52], [754, 975, -539, 48, 131, 49], [769, 1005, -522, 129, 130, 47], [783, 1044, -503, 121, 102, 41], [805, 1109, -471, 89, 42, 35], [816, 1149, -455, 60, 24, 27]];
  solido(F, [...L.map(([x, y, z, g, d, h], i) => { const q = i / (L.length - 1); return [[-1, 0], [-.48, .77], [-.08, .85], [.03, 1.17], [.54, .76], [1, 0], [.26, -.66], [-.39, -.62]].map(([u, v]) => { const l = (u < 0 ? g : d) * u; return [x + l * (.7 + .26 * q), y - l * (.73 - .52 * q), z - v * h + l * (.22 + .16 * q)]; }); }), [[831, 1240, -427]]], L.map(() => listra(t, 'g10 g11 g12 g10 g9 g8 g9 g10')), { fundo: t('g7') });
  // Broche facetado
  const p = (u, v, w) => [428 + .855 * u + .518 * w, 646 + v, -575 + .518 * u - .855 * w], b = [[0, 181], [-109, 79], [-124, 17], [-84, -54], [0, -176], [78, -62], [132, 26], [112, 85]], Q = [[.83, -62, 'w0'], [1, 4, 'g2'], [1, 61, 'g3'], [.92, 78, 'g5'], [.81, 75, 'g4'], [.75, 60, 'w1'], [.68, 91, 'r3'], [.48, 135, 'r4']];
  solido(F, [[p(0, 0, -98)], ...Q.map(([k, h]) => b.map(([u, v]) => p(u * k, v * k, h - .22 * v * k))), [p(15, 33, 151)]], [...Q.map(q => (i => t(q[2], [1, 0, -1, -2, -2, -1, 1, 2][i]))), i => t('r4', [1, 0, -1, -2, -1, 0, 1, 2][i])]);
}
function cabeloBardo(F) {
  const t = paleta({ g: [.2, 0] }, '0F0D1C 16142B 1D1C36 252543 2E2E50 3B3A59 464566', '292A42 323351 3C3F64 494C76 585B8C 6E6F9D 878BB1', LATAO, '4F1C34 6A2544 85305A A03C6C B84F7E D06A94 E890B0');
  const cabe = (x, y, z) => { const k = min(1, (690 + max(0, 400 - y) * .61) / max(hypot(x, z), 1)); return [x * k, y, z * k]; }, polar = (g, y, r, u) => { const a = g * PI / 180; return cabe(r * sin(a) + (u || 0) * cos(a), y, -r * cos(a) + (u || 0) * sin(a)); }, solto = (R, luz) => solido(F, R, luz.map(q => listra(t, q)), { fundo: t('s0') });
  const L = [224, 215, 215, 126, -189, -382, -475, -508, -519, -530, -543, -518, -543, -520, -539, -522, -505, -518, -488, -432, -241, 92, 235, 220], anel = (y, r) => lista(24, j => polar(j * 15, y.length ? y[j] : y, y.length && r === 633 && y[j] <= 0 ? 640 : r));
  solto([[cabe(-138, 655, -51)], anel(616, 371), anel(522, 556), anel(353, 642), anel(L, 633), anel(L.map(y => y + 46), 498), [[0, 311, 0]]], ['s3 s4 s3 w0 s3 s4', 's3 s3 s4 s3 s2 s3', 's2 s3 s2 s3', 's1 s2 s1 s2', 's1', 's0']);
  // Leques da nuca, de comprimentos diferentes
  const Q = [[-1, 0], [-.57, .78], [.2, 1], [1, 0], [.06, -1]];
  [[40, 53, 65, 62, 53, -415, 685], [63, 78, 88, 82, 67, -469, 687], [84, 102, 111, 109, 93, -561, 724], [108, 128, 139, 134, 122, -565, 735], [134, 155, 166, 161, 145, -590, 739], [170, 186, 196, 192, 173, -664, 746], [205, 217, 221, 217, 205, -596, 738], [238, 241, 248, 243, 223, -564, 748], [267, 272, 273, 268, 254, -589, 761], [299, 301, 299, 294, 279, -488, 750]].forEach(([a, b, d, e, f, y, r], i) => solto([[.4 * a + .6 * b, 476, 537, 154, 117], [b, 246 - i % 3 * 21, 627, 199, 105], [d, -79 + i % 3 * 30, 642, 210, i % 2 ? 114 : 91], [e, y + 151, 639, 180, 93], [f, y, r, 0, 0]].map(([g, h, R, l, k]) => l ? Q.map(([u, v]) => polar(g, h, R + k * v, l * u)) : [polar(g, h, R)]), ['s1 s3 s3 s1 s0', i % 3 !== 1 ? 's2 w2 s4 s1 s0' : 's1 w1 s3 s1 s0', 's2 s4 s3 s0 s0', 's1 s3 s2 s0 s0']));
  // Franja em onda, da risca para o lado do olho verde
  const onda = (P, ponta, forte) => solto([...P.map(([x, y, z, dx, dy, dz, d]) => [[-1, 0], [-.54, .81], [.34, 1], [.7, .77], [1, 0], [0, -1]].map(([u, v]) => cabe(x + dx * u, y + dy * u, z + dz * u - d * v))), [cabe(...ponta)]], ['s1 s3 s3 s2 s1 s0', 's2 s4 w1 s3 s1 s0', forte ? 's2 w1 w3 s3 s1 s0' : 's2 s4 w2 s3 s1 s0', 's1 s3 s4 s2 s1 s0', 's0 s2 s3 s1 s0 s0']);
  onda([[-337, 425, -427, 72, 30, -64, 62], [-274, 356, -523, 114, 60, -56, 92], [-134, 253, -608, 116, 101, -42, 97], [-5, 205, -643, 55, 86, -6, 69], [149, 188, -641, 4, 47, 5, 51]], [332, 221, -590], 1); onda([[-81, 530, -428, 120, 42, -40, 89], [30, 411, -547, 134, 49, -25, 95], [159, 316, -632, 105, 83, 2, 99], [315, 246, -594, 45, 81, 23, 94], [478, 229, -510, 2, 73, 19, 64]], [598, 303, -389], 1);
  onda([[-313, 471, -431, 108, 52, -50, 68], [-429, 340, -448, 119, 7, -74, 98], [-507, 174, -449, 110, -8, -82, 120], [-537, 14, -420, 94, -9, -77, 103], [-514, -103, -446, 54, -4, -36, 70]], [-458, -209, -464], 1); onda([[408, 417, -392, 94, 21, 80, 66], [488, 306, -436, 110, 39, 94, 84], [539, 160, -429, 106, 37, 92, 89], [530, 2, -447, 75, 9, 66, 78], [527, -124, -436, 47, -6, 46, 58]], [586, -275, -380]);
  // Trança curta sobre o ombro direito, com duas virolas
  const E = [[-280, 545, -152, -124], [-128, 597, -256, -252], [0, 634, -338, -408], [132, 639, -403, -566], [255, 654, -525, -690], [374, 695, -670, -736], [515, 746, -817, -726], [670, 745, -968, -724], [780, 725, -1080, -716]], em = u => { let i = 0; while (i < E.length - 2 && u > E[i + 1][0]) i++; const a = E[i], b = E[i + 1], k = (u - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + k * (b[j] - a[j])); }, no = (u, l, d) => { const [x, y, z] = em(u), a = em(u - 75), b = em(u + 75), dy = b[1] - a[1], dz = b[2] - a[2], m = hypot(dy, dz); return cabe(x + l, y - d * dz / m, z + d * dy / m); };
  [[-276, 336, 153], [-175, 321, 164], [-60, 301, 156], [42, 310, 150], [152, 298, 145], [260, 295, 137], [368, 271, 123], [472, 249, 114], [572, 198, 88]].forEach(([u0, passo, w], i) => { const s = i % 2 ? -1 : 1; solto([[0, .01, -.46, 0], [.25, .31, -.1, .77], [.47, .22, .13, .84], [.76, -.24, .24, .68], [1, -.58, -.08, 0]].map(([q, x, f, r]) => (r ? Q : [[0, 0]]).map(([u, v]) => no(u0 + passo * q - u * r * w * .24, (x + r * u) * w * s, (f + r * v) * w))), ['s1 s3 s2 s0 s0', 's2 w2 w1 s0 s1', 's2 w1 s3 s0 s1', 's1 s2 s2 s0 s1']); });
  for (const [u, r, h] of [[111, 176, 48], [673, 111, 43]]) solido(F, [[-1, .86], [-.59, 1], [.59, 1], [1, .86]].map(([d, k]) => volta(8, a => no(u + d * h, r * k * cos(a), r * k * sin(a)))), ['g4 g5 g6 g4 g3 g3 g3 g4', 'r3 r4 r5 r3 r2 r2 r3 r3', 'g2 g3 g4 g3 g2 g2 g2 g2'].map(q => listra(t, q)), { fundo: t('g2') });
  onda([[743, -968, -712, 66, 0, 0, 67], [737, -1010, -717, 90, 3, 0, 81], [714, -1060, -719, 87, -5, -8, 78], [681, -1114, -713, 66, -4, -4, 57], [637, -1164, -709, 39, -4, 2, 38]], [562, -1203, -697]);
}
function saiaBardo(F) {
  const t = paleta({}, '78213B 9F3129 C44619 DD561D F47821 FF952E FFAD49', '2C172C 391E36 492343 602746 75314F 8E385B A74761', '773536 A75024 C3782B EFA13F FFBF4C FFD876 FFF0AB', '4F1C34 7C2530 9F3022 C03F20 D9511C ED6722 FF9442');
  saia(F, t, [[0, 566, 0, 862, 715], [160, 564, 193, 843, 682], [219, 562, 318, 742, 638], [276, 564, 430, 824, 664], [440, 565, 625, 819, 694], [596, 563, 797, 790, 666], [646, 561, 883, 687, 631], [701, 563, 1002, 742, 651], [878, 561, 1216, 674, 685], [1045, 557, 1368, 562, 652], [1061, 461, 1287, 420, 628], [1070, 376, 1427, 352, 657], [1073, 229, 1460, 229, 695], [1072, 77, 1448, 106, 665], [1070, 0, 1352, 0, 634]], 28,
    [[0, 90, 0, 'w4'], [0, 76, 11, 'w3'], [0, -18, 14, 'g5'], [.01, -46, 11, 'g2'], [.015, -61, 2, 's3 w1 w2 r3'], [.378, -299, 9, 's4 w2 w3 r4'], [.794, -537, 0, 'g5 g2 g3 g4'], [.83, -559, 2, 'w3 w0 w1 w2'], [.918, -614, 5, 'g5 g2 g3 g4'], [.983, -655, 6, 'g4 g1 g2 g3'], [1, -668, -10, 'g2 g0 g1 g2'], [.971, -646, -42, 'w2 w0 w1 w2'], [.015, -64, -33, 'w1 w0 w0 w1'], [0, 89, -33, 'w2']], (Q, j) => { const n = j < 28 ? j : 55 - j, k = Q[n % 4 % Q.length]; return t(k, Q.length > 1 && n >= 10 && n < 18 && /[sg]/.test(k[0]) ? -1 : 0); });
}
function cajadoBardo(F, parte) {
  const t = paleta({ r: [0, 1.1], g: [.25, .12] }, '221522 361E28 522331 6E342B 90402B B05A2E DF8043', '22132A 321832 49203F 64244A 823158 A23B63 C85270', '632637 8D4028 B66027 DD852D FFAE3C FFD875 FFF3B4', '651338 971333 C51D39 E93232 FF5335 FF9465 FFF3A9');
  if (parte === 'joia') { // rubi lapidado e as três linguetas que tocam a roda
    const g = [[0, 367], [-259, 103], [-205, -131], [0, -344], [205, -131], [259, 103]], q = (k, z) => g.map(([x, y]) => [k * x, 2360 + k * y, z]), L = [[.977, 38, 'g5 g3 g2 g1 g2 g4'], [.927, 51, 'g6 g5 g4 g3 g4 g5'], [.879, 46, 'g2 g2 g1 g0 g1 g2'], [.836, 76, 'r5 r4 r2 r1 r1 r3'], [.658, 126, 'r5 r3 r3 r2 r1 r4']], cor = L.map(k => listra(t, k[2])), fim = listra(t, 'r6 r5 r4 r2 r1 r4');
    solido(F, [[[50, 2426, -182]], ...L.slice().reverse().map(([k, z]) => q(k, -z)), q(1, 0), ...L.map(([k, z]) => q(k, z)), [[50, 2426, 182]]], [fim, ...cor.slice().reverse(), ...cor, fim]);
    const U = [[-1, .58], [-.84, 1], [.36, .94], [1, .42], [1, -.42], [.36, -.94], [-.84, -1], [-1, -.58]], C = ['g5 g4 g2 g1 g2 g4 g5 g2', 'w4 w3 w2 w1 w2 w3 w4 w2', 'g6 g5 g4 g3 g4 g5 g6 g4', 'g5 g4 g3 g2 g3 g4 g5 g3', 'g6 g5 g3 g2 g3 g5 g6 g4', 'g6 g5 g4 g3 g4 g5 g6 g5'];
    for (const [P, p] of [[[[-179, 2772, 41, 15, 32], [-192, 2799, 58, 22, 47], [-201, 2827, 57, 21, 48], [-209, 2843, 60, 22, 51], [-247, 2951, 72, 23, 53], [-268, 3022, 65, -25, 44]], [-316, 3124, -3]], [[[0, 2822, 45, -3, 35], [-5, 2851, 63, -6, 53], [-7, 2882, 62, -6, 54], [-11, 2899, 65, -6, 56], [-19, 3054, 72, -16, 61], [-34, 3164, 65, -38, 53]], [-46, 3280, -4]], [[[182, 2764, 39, -14, 32], [191, 2791, 56, -20, 45], [201, 2818, 55, -21, 46], [206, 2834, 58, -21, 50], [237, 2954, 67, -20, 53], [251, 3042, 58, 21, 46]], [247, 3154, 5]]]) solido(F, [...P.map(([x, y, a, b, h]) => U.map(([u, v]) => [x + a * u, y + b * u, h * v])), [p]], C.map(k => listra(t, k)), { fundo: t('g2') });
    return;
  }
  // Lira aberta em cima
  const A = [[0, 1912, 0, 1697, 117], [90, 1918, 132, 1704, 115], [174, 1937, 248, 1736, 109], [252, 1969, 359, 1788, 102], [321, 2011, 454, 1861, 97], [381, 2070, 538, 1959, 95], [423, 2132, 601, 2071, 93], [451, 2201, 640, 2193, 91], [464, 2277, 658, 2310, 89], [463, 2357, 656, 2414, 88], [448, 2432, 632, 2518, 89], [421, 2503, 590, 2618, 92], [389, 2558, 523, 2695, 88], [369, 2594, 461, 2742, 66]], V = [[0, .38], [.092, .81], [.21, 1], [.61, .89], [.69, .78], [.79, .77], [.88, .89], [1, .46]]; V.push(...V.slice().reverse().map(([u, v]) => [u, -v]));
  solido(F, lista(A.length * 2 - 1, i => { i += 1 - A.length; const [a, b, x, y, h] = A[abs(i)], s = i < 0 ? -1 : 1; return V.map(([u, v]) => [s * (a + u * (x - a)), b + u * (y - b), v * h]); }), lista(A.length * 2 - 2, i => { i += 2 - A.length; const k = max(abs(i - 1), abs(i)), d = [3, 4, 9, 10, 11].includes(k) ? 1 : [1, 6, 7].includes(k) ? -1 : 0, l = ['g4', 'g5', 'g4', 'g3'].map(q => t(q, d)).concat((k < 12 ? ['w2', 'g4', 'g3'] : ['g4', 'g5', 'g4']).map(q => t(q))), Q = [...l, t('g2'), ...l.slice().reverse(), t('g3')]; return j => Q[j % Q.length]; }), { fundo: t('g3') });
  haste(F, t, [[-2430, 15, 0, 'sombra'], [-2380, 36, 0, 'bisel'], [-2206, 83, 0, 'latao'], [-2163, 93, 0, 'sombra'], [-2134, 92, 0, 'ameixa'], [-2118, 98, 0, 'latao'], [-2085, 95, 0, 'bisel'], [-2074, 73, 0, 'sombra'], [-1930, 60, .08, 'verniz'], [-1410, 54, .31, 'madeira'], [-739, 64, .52, 'madeira'], [-655, 70, .57, 'verniz'], [-634, 82, .57, 'latao'], [-610, 81, .57, 'bisel'], [-598, 74, .57, 'sombra'], [-535, 75, .57, 'ameixa'], [-522, 87, .57, 'sombra'], [-484, 86, .57, 'latao'], [-475, 60, .57, 'bisel'], [475, 60, .57, 'cordao'], [484, 86, .57, 'sombra'], [522, 87, .57, 'latao'], [535, 75, .57, 'bisel'], [598, 74, .57, 'ameixa'], [610, 81, .57, 'sombra'], [634, 82, .57, 'bisel'], [655, 70, .57, 'latao'], [733, 63, .5, 'verniz'], [1154, 67, .13, 'madeira'], [1266, 74, 0, 'verniz'], [1281, 89, 0, 'sombra'], [1325, 89, 0, 'latao'], [1338, 79, 0, 'bisel'], [1405, 85, 0, 'ameixa'], [1435, 105, 0, 'sombra'], [1498, 111, 0, 'latao'], [1518, 126, 0, 'bisel'], [1622, 151, 0, 'ameixa'], [1659, 182, 0, 'latao'], [1698, 189, 0, 'bisel'], [1768, 155, 0, 'sombra'], [1814, 108, 0, 'latao']],
    { madeira: 's2 s3 s2 s5 s3 s2 s3 s2 s5 s3', verniz: 's1 s2 s3 s4 s3 s1 s2 s3 s4 s3', ameixa: 'w1 w2 w3 w4 w3 w1 w2 w3 w4 w3', cordao: 'w0 w1 w2 w1 w1', sombra: 'g1 g2 g2 g3 g2', latao: 'g2 g3 g4 g5 g4', bisel: 'g4 g5 g5 g6 g5' });
  sepalas(F, t, [[46, 1530, 32, -11, 113], [82, 1614, 47, -19, 135], [150, 1692, 47, -39, 143], [241, 1764, 37, -54, 127], [330, 1825, 26, -45, 112]], [435, 1906]);
  centelha(F, t, 0, 1627, 133, 128, -120, [[1, 72, 'g2'], [.77, 85, 'g6']], 104);
}

tipo('bardo', { arma: 'compasso', trupe: 1, med: { q: .104, o: .218, b: .235, a: .21, c: .33, n: .32, p: .075, w: .12, k: .365, esc: 1.12, cab: 1.42 } }, (F, m) => {
  F.u = []; F.tela = folha(); F.bloco = 1; F.va = .03;
  corpo(F, m, { pescoco: 'e9b48c', pele: 'f9c498', olho: { x: 74, y: 196, w: 60, h: 54, pele: 'f9c498', traco: ['24192a'], grosso: .0055, arco: [[-36, 6], [-20, 18], [0, 23], [20, 18], [36, 6]] },
    pe: (F, m, b) => { sapato(F, m, b, [[.176, .035, .026], [.164, .066, .054], [.13, .086, .078], [.07, .09, .09], [.02, .092, .1], [-.02, .092, .104], [-.085, .088, .1], [-.104, .07, .07]], [['9f5638'], ['9f5638'], ['8a4a33'], ['743a2f'], ['5b3031'], ['4d2731'], ['42222b']]); F.cor('ffbc63', .2); F.dois(s => F.curva([[s * -.045, -m.p + .094, .058], [0, -m.p + .101, .03], [s * .048, -m.p + .105, .002]], .006, 5)); } });
  roblox(F, 2, 0, HY, 0); cabeloBardo(F); chapeuBardo(F); F.sai();
  roblox(F, 0, 0, .02, 0, [K * .72, K * 1.015, K * .8]); saiaBardo(F); F.sai();
  roblox(F, 13, 0, 0, 0); cajadoBardo(F); F.sai(); roblox(F, 16, 0, 0, 0); cajadoBardo(F, 'joia'); F.sai();
});
})(typeof window !== 'undefined' ? window : globalThis);
