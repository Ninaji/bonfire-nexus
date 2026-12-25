// Malha: modelador por peças (lofts, tornos, chapas, lâminas) e o desenho em massa dos corpos.
// Cada vértice guarda o osso, o metal, o brilho e se aceita tinta do time.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, TAU = Math.PI * 2, cache = {};
const BRANCO = [.375, .125, .375, .125, .375, .125];
const rgb = h => { if (Array.isArray(h)) return h; if (!cache[h]) { const c = new T.Color(typeof h === 'string' ? '#' + h : h); cache[h] = [c.r, c.g, c.b]; } return cache[h]; };
BT.rgb = rgb;

BT.Forma = class {
  constructor(sem) { this.p = []; this.n = []; this.c = []; this.a = []; this.M = new T.Matrix4(); this.pilha = []; this.S = new BT.Sorte(sem || 5); this.o = 0; this.co = [1, 1, 1]; this.me = 0; this.br = 0; this.ti = 0; this.va = .06; this.ch = true; }
  osso(i) { this.o = i; this.M.identity(); return this; }
  // metal 0..1, brilho 0..n (luz própria), tinta 0..1 (muda com a cor do time)
  cor(h, metal, brilho, tinta) { this.co = rgb(h); this.me = metal || 0; this.br = brilho || 0; this.ti = tinta || 0; return this; }
  em(x, y, z, rx, ry, rz, s) { this.pilha.push(this.M.clone()); const m = new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s || 1, s || 1, s || 1)); this.M.multiply(m); return this; }
  sai() { this.M = this.pilha.pop(); return this; }
  // Mesma peça dos dois lados. O lado direito do corpo é -X.
  dois(f) { f(-1); f(1); return this; }
  tri(a, b, c, na, nb, nc) {
    const e = this.M.elements, X = q => [e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12], e[1] * q[0] + e[5] * q[1] + e[9] * q[2] + e[13], e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14]];
    let A = X(a), B = X(b), C = X(c);
    if (this.inv) { const t = B; B = C; C = t; const u = nb; nb = nc; nc = u; }
    let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const l = Math.hypot(nx, ny, nz); if (l < 1e-10) return; nx /= l; ny /= l; nz /= l;
    // Sombra de canto barata: faces viradas para baixo ficam mais escuras, e cada face varia um pouco.
    const v = (this.fv != null ? this.fv : 1 + (this.S.n() - .5) * 2 * this.va) * (this.br ? 1 : .86 + .14 * ny), k = this.co;
    const N = q => { if (!q) return [nx, ny, nz]; const x = e[0] * q[0] + e[4] * q[1] + e[8] * q[2], y = e[1] * q[0] + e[5] * q[1] + e[9] * q[2], z = e[2] * q[0] + e[6] * q[1] + e[10] * q[2], m = Math.hypot(x, y, z) || 1; return [x / m, y / m, z / m]; };
    this.p.push(...A, ...B, ...C); this.n.push(...N(na), ...N(nb), ...N(nc));
    for (let i = 0; i < 3; i++) { this.c.push(k[0] * v, k[1] * v, k[2] * v); this.a.push(this.o, this.me, this.br, this.ti); }
    // Corpos com pintura (u) guardam o lugar de cada ponto na folha. Quem não tem pintura aponta para o canto branco.
    if (this.u) this.u.push(...(this.uv || BRANCO));
  }
  quad(a, b, c, d, na, nb, nc, nd) { this.fv = 1 + (this.S.n() - .5) * 2 * this.va; this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); this.fv = null; }
  // Liga anéis de pontos. liso = normais suaves.
  pele(R, o) {
    o = o || {}; const n = R[0].length, cen = R.map(r => { const c = [0, 0, 0]; for (const q of r) { c[0] += q[0] / n; c[1] += q[1] / n; c[2] += q[2] / n; } return c; });
    const nor = (j, i) => { if (!o.liso) return null; const q = R[j][i], c = cen[j]; let x = q[0] - c[0], y = q[1] - c[1], z = q[2] - c[2]; const a = cen[Math.max(0, j - 1)], b = cen[Math.min(R.length - 1, j + 1)], r = k => Math.hypot(R[k][i][0] - cen[k][0], R[k][i][1] - cen[k][1], R[k][i][2] - cen[k][2]), l = Math.hypot(x, y, z) || 1, L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, s = (r(Math.max(0, j - 1)) - r(Math.min(R.length - 1, j + 1))) / L; return [x / l + (b[0] - a[0]) / L * s, y / l + (b[1] - a[1]) / L * s, z / l + (b[2] - a[2]) / L * s]; };
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; if (o.cores) this.cor(...o.cores(j, i)); this.quad(R[j][i], R[j][k], R[j + 1][k], R[j + 1][i], nor(j, i), nor(j, k), nor(j + 1, k), nor(j + 1, i)); }
    if (o.t0 !== 0) for (let i = 0; i < n; i++) this.tri(cen[0], R[0][(i + 1) % n], R[0][i]);
    if (o.t1 !== 0) { const L = R.length - 1; for (let i = 0; i < n; i++) this.tri(cen[L], R[L][i], R[L][(i + 1) % n]); }
    return this;
  }
  // Seções [y, raioX, raioZ, x, z]; e = quanto a seção puxa para o quadrado (2 = elipse, 4 = quase caixa).
  lofa(s, n, o) {
    o = o || {}; n = n || 8; if (s[0][0] > s[s.length - 1][0]) { s = s.slice().reverse(); const t = o.t0; o = Object.assign({}, o, { t0: o.t1, t1: t }); }
    const k = 2 / (o.e || 2), m = o.meio === 0 ? 0 : .5;
    return this.pele(s.map(q => { const [y, rx, rz = rx, x = 0, z = 0] = q, r = []; for (let i = 0; i < n; i++) { const a = (i + m) / n * TAU, c = Math.sin(a), d = Math.cos(a); r.push([x + Math.sign(c) * Math.pow(Math.abs(c), k) * rx, y, z + Math.sign(d) * Math.pow(Math.abs(d), k) * rz]); } return r; }), o);
  }
  giro(p, n, o) { return this.lofa(p.map(q => [q[1], q[0], q[0]]), n || 12, o); }
  bola(rx, ry, rz, n, m, o) { n = n || 8; m = m || 5; ry = ry || rx; rz = rz || rx; const s = []; for (let j = 0; j <= m; j++) { const a = -Math.PI / 2 + Math.PI * j / m; s.push([Math.sin(a) * ry, Math.max(.001, Math.cos(a)) * rx, Math.max(.001, Math.cos(a)) * rz]); } return this.lofa(s, n, Object.assign({ liso: 1, t0: 0, t1: 0 }, o)); }
  caixa(w, h, d, b, tx, tz) {
    b = b == null ? .02 : b; b = Math.min(b, w / 2.2, d / 2.2, h / 2.2); tx = tx == null ? 1 : tx; tz = tz == null ? tx : tz;
    const an = (y, k, q) => { const W = w / 2 * (y > 0 ? tx : 1) - q, D = d / 2 * (y > 0 ? tz : 1) - q; return [[-W + b, D], [W - b, D], [W, D - b], [W, -D + b], [W - b, -D], [-W + b, -D], [-W, -D + b], [-W, D - b]].map(p => [p[0], y, p[1]]); };
    return this.pele(b < .004 ? [an(-h / 2, 0, 0), an(h / 2, 0, 0)] : [an(-h / 2, 0, b), an(-h / 2 + b, 0, 0), an(h / 2 - b, 0, 0), an(h / 2, 0, b)]);
  }
  // Tubo ao longo de pontos; o raio pode ser função de u.
  curva(P, r, n, o) {
    n = n || 6; o = o || {}; const V = P.map(p => new T.Vector3(...p)), R = []; let N = null;
    for (let i = 0; i < V.length; i++) {
      const t = V[Math.min(V.length - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize();
      if (!N) N = Math.abs(t.z) < .9 ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0);
      N = N.clone().addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N), k = typeof r === 'function' ? r(i / (V.length - 1)) : Array.isArray(r) ? r[i] : r, g = [];
      for (let j = 0; j < n; j++) { const a = (j + .5) / n * TAU, c = Math.cos(a) * k, s = Math.sin(a) * k * (o.ach || 1); g.push([V[i].x + N.x * c + B.x * s, V[i].y + N.y * c + B.y * s, V[i].z + N.z * c + B.z * s]); }
      R.push(g);
    }
    return this.pele(R, o);
  }
  arco(pts, m) { const V = pts.map(p => new T.Vector3(...p)); return new T.CatmullRomCurve3(V, false, 'centripetal').getPoints(m || 6).map(v => [v.x, v.y, v.z]); }
  // Lâmina: seções [y, dorso, fio, espessura]. O fio fica em +X.
  fio(s) { return this.pele(s.map(([y, a, b, e]) => { const m = a + (b - a) * .4; return [[m, y, e / 2], [b, y, 0], [m, y, -e / 2], [a, y, 0]]; })); }
  // Chapa: contorno no plano XY com espessura em Z e borda chanfrada.
  chapa(pts, e, b) {
    b = b || 0; let cx = 0, cy = 0; for (const q of pts) { cx += q[0] / pts.length; cy += q[1] / pts.length; }
    let ar = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (ar < 0) pts = pts.slice().reverse();
    const f = pts.map(q => [cx + (q[0] - cx) * (1 - b), cy + (q[1] - cy) * (1 - b)]), n = pts.length, h = e / 2;
    for (let i = 0; i < n; i++) { const k = (i + 1) % n; this.tri([cx, cy, h], [...f[i], h], [...f[k], h]); this.tri([cx, cy, -h], [...f[k], -h], [...f[i], -h]); const z = b ? h * .4 : h; if (b) { this.quad([...f[i], h], [...pts[i], z], [...pts[k], z], [...f[k], h]); this.quad([...f[k], -h], [...pts[k], -z], [...pts[i], -z], [...f[i], -h]); } this.quad([...pts[i], z], [...pts[i], -z], [...pts[k], -z], [...pts[k], z]); }
    return this;
  }
  // Fileiras de placas laqueadas presas por cordões: ombreiras, saiotes, golas.
  // De cima (y0, raio r0) para baixo (y1, raio r1), do ângulo a0 ao a1 (0 = frente, + = lado +X).
  lamelar(y0, y1, r0, r1, a0, a1, filas, n, cores, o) {
    o = o || {}; const rz = o.rz || 1, h = (y0 - y1) / filas, pt = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r * rz + (o.z || 0)];
    for (let j = 0; j < filas; j++) {
      const ya = y0 - j * h, yb = ya - h * 1.04, ra = r0 + (r1 - r0) * j / filas, rb = r0 + (r1 - r0) * (j + 1) / filas + .014;
      for (let i = 0; i < n; i++) {
        const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n, c = cores[j % cores.length];
        this.cor(...c); this.quad(pt(u, rb, yb), pt(v, rb, yb), pt(v, ra, ya), pt(u, ra, ya));
        this.quad(pt(u, rb - .022, yb), pt(v, rb - .022, yb), pt(v, rb, yb), pt(u, rb, yb));
        const w = this.co; this.co = [w[0] * .3, w[1] * .3, w[2] * .3]; this.quad(pt(v, rb - .022, yb), pt(u, rb - .022, yb), pt(u, ra - .02, ya), pt(v, ra - .02, ya)); this.co = w;
        if (i === 0) this.quad(pt(u, rb - .022, yb), pt(u, rb, yb), pt(u, ra, ya), pt(u, ra - .02, ya)); if (i === n - 1) this.quad(pt(v, rb, yb), pt(v, rb - .022, yb), pt(v, ra - .02, ya), pt(v, ra, ya));
      }
    }
    return this;
  }
  // Casca aberta em volta do eixo (capuz, casaco, saia, aba de elmo). Seções de cima para baixo: [y, raioX, raioZ, x, z].
  manto(p, a0, a1, n, o) {
    o = o || {}; const e = 2 / (o.e || 2), k = this.co, bar = o.barra || (() => 0), R = p.map((q, j) => { const [y, rx, rz = rx, x = 0, z = 0] = q, r = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.sin(a), d = Math.cos(a); r.push([x + Math.sign(c) * Math.pow(Math.abs(c), e) * rx, y + (j === p.length - 1 ? bar(i / n) : 0), z + Math.sign(d) * Math.pow(Math.abs(d), e) * rz]); } return r; });
    const N = (j, i) => { if (!o.liso) return null; const a = a0 + (a1 - a0) * i / n, u = R[Math.max(0, j - 1)][i], v = R[Math.min(R.length - 1, j + 1)][i], s = (Math.hypot(v[0] - (p[Math.min(R.length - 1, j + 1)][3] || 0), v[2]) - Math.hypot(u[0] - (p[Math.max(0, j - 1)][3] || 0), u[2])) / (Math.abs(u[1] - v[1]) || 1); return [Math.sin(a), s, Math.cos(a)]; };
    const den = o.dentro ? rgb(o.dentro) : k.map(v => v * .35);
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) {
      if (o.cores) this.cor(...o.cores(j, i));
      const A = R[j][i], B = R[j][i + 1], C = R[j + 1][i + 1], D = R[j + 1][i];
      this.quad(D, C, B, A, N(j + 1, i), N(j + 1, i + 1), N(j, i + 1), N(j, i));
      const w = this.co, b = this.br; this.co = den; this.br = 0; const g = q => [q[0] * .965, q[1], q[2] * .965]; this.quad(g(A), g(B), g(C), g(D)); this.co = w; this.br = b;
    }
    return this;
  }
  // Cola outra forma já pronta, girada e escalada. É assim que um kit pequeno enche o castelo.
  cola(f, x, y, z, rot, esc, tom) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), k = esc || 1, w = tom || 1, P = f.p, N = f.n;
    for (let i = 0; i < P.length; i += 3) { this.p.push(x + (P[i] * c + P[i + 2] * s) * k, y + P[i + 1] * k, z + (-P[i] * s + P[i + 2] * c) * k); this.n.push(N[i] * c + N[i + 2] * s, N[i + 1], -N[i] * s + N[i + 2] * c); this.c.push(f.c[i] * w, f.c[i + 1] * w, f.c[i + 2] * w); }
    for (let i = 0; i < f.a.length; i++) this.a.push(f.a[i]);
    return this;
  }
  // Como cola, mas dentro da posição atual da forma (respeita em/sai).
  gruda(f, x, y, z, ry, s, tom) {
    const M = new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry || 0), new T.Vector3(s || 1, s || 1, s || 1)).premultiply(this.M), e = M.elements, P = f.p, N = f.n, w = tom || 1;
    for (let i = 0; i < P.length; i += 3) {
      const a = P[i], b = P[i + 1], c = P[i + 2], g = N[i], h = N[i + 1], k = N[i + 2], X = e[0] * g + e[4] * h + e[8] * k, Y = e[1] * g + e[5] * h + e[9] * k, Z = e[2] * g + e[6] * h + e[10] * k, l = Math.hypot(X, Y, Z) || 1;
      this.p.push(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]); this.n.push(X / l, Y / l, Z / l); this.c.push(f.c[i] * w, f.c[i + 1] * w, f.c[i + 2] * w);
    }
    for (let i = 0; i < f.a.length; i++) this.a.push(f.a[i]);
    return this;
  }
  geo(G_) {
    const g = G_ || new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('aux', new T.Float32BufferAttribute(this.a, 4)); if (this.u) g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    return g;
  }
};

/* ───────── Elenco: todos os corpos em cena, com os ossos numa textura só ───────── */
const RUIDO = `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float ruido(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
BT.RUIDO = RUIDO;
const OSSO = `
attribute vec4 aux; attribute vec4 iA; attribute vec4 iB; uniform highp sampler2D uOssos;
varying vec4 vAux; varying vec4 vIA; varying vec4 vIB; varying vec3 vPL;
mat4 osso(float b){ ivec2 q=ivec2(int(b+.5)*3,int(iB.w+.5)); vec4 a=texelFetch(uOssos,q,0),c=texelFetch(uOssos,q+ivec2(1,0),0),d=texelFetch(uOssos,q+ivec2(2,0),0); return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.); }`;

BT.Elenco = class {
  constructor(cena, max) {
    this.cena = cena; this.max = max || 192; this.w = 54; this.dados = new Float32Array(this.w * 4 * this.max);
    this.tex = new T.DataTexture(this.dados, this.w, this.max, T.RGBAFormat, T.FloatType); this.tex.needsUpdate = true;
    this.un = { uOssos: { value: this.tex }, uBorda: { value: new T.Color(.62, .74, 1.25) }, uFrente: { value: new T.Color(.62, .66, .86) }, uDisso: { value: new T.Color(.75, .3, 1.4) }, uTempo: { value: 0 }, uHol: { value: new T.Vector4(0, 0, 0, 0) }, uHolR: { value: 2 }, uVao: { value: new T.Vector4(0, 0, 0, 0) } };
    this.tipos = {}; this.n = 0;
    const m = this.mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.un);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + OSSO)
        .replace('#include <beginnormal_vertex>', 'mat4 Mo=osso(aux.x); vec3 objectNormal=normalize(mat3(Mo)*normal);')
        .replace('#include <begin_vertex>', 'vAux=aux; vIA=iA; vIB=iB; vPL=position+aux.x*.37; vec3 transformed=(Mo*vec4(position,1.)).xyz; transformed.y+=iA.y*iA.y*.35*fract(iA.w*7.+aux.x*.31);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vAux; varying vec4 vIA; varying vec4 vIB; varying vec3 vPL; uniform vec3 uBorda,uDisso,uFrente; uniform vec4 uHol; uniform float uHolR;' + RUIDO)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float bordaD=0.; if(vIA.y>.001){ float n=ruido(vPL*8.+vIA.w*40.)*.75+ruido(vPL*21.)*.25, k=vIA.y*1.12-.06; if(n<k) discard; bordaD=1.-smoothstep(0.,.16,n-k); }
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vIB.rgb*2.,vAux.w);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.82,.36,vAux.y);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vAux.y*.8;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vAux.z*vIA.z+uDisso*bordaD*2.2;')
        .replace('#include <opaque_fragment>', `float ri=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); vec3 nW=inverseTransformDirection(normal,viewMatrix);
          // Holofote de cena: o assunto do plano fica claro e quem está em volta escurece.
          float ho=1.-smoothstep(uHolR*.7,uHolR*1.35,length(vViewPosition+uHol.xyz)), hf=mix(1.,mix(.55,1.9,ho),uHol.w), hb=mix(1.,mix(.5,1.6,ho),uHol.w); vec3 al=mix(diffuseColor.rgb,diffuseColor.rgb*7./(1.+6.*diffuseColor.rgb),ho*uHol.w);
          outgoingLight+=uBorda*hb*ri*(.35+.65*saturate(nW.y+.35))*(diffuseColor.rgb*.7+.3)+uFrente*hf*al*(.35+.65*saturate(dot(normal,normalize(vViewPosition))))*(1.-vAux.y*.4);
          outgoingLight=mix(outgoingLight,vec3(1.25,1.05,.86)*(.4+.6*saturate(nW.y*.6+.5)),saturate(vIA.x)*saturate(vIA.x)*.55);
          if(vIA.z>9.) outgoingLight=vIB.rgb*(ri*3.2+.3); // rastro do herói
          #include <opaque_fragment>`);
    };
    const d = this.prof = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    d.onBeforeCompile = s => {
      s.uniforms.uOssos = this.un.uOssos;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + OSSO).replace('#include <begin_vertex>', 'vIA=iA; vPL=position+aux.x*.37; vec3 transformed=(osso(aux.x)*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vIA; varying vec3 vPL;' + RUIDO).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vIA.y>.001&&ruido(vPL*8.+vIA.w*40.)<vIA.y) discard;');
    };
  }
  // O mesmo material, com uma folha de pintura por cima da cor das faces.
  pintado(tela) { if (!this.matP) { const m = this.matP = this.mat.clone(); m.map = tela; m.onBeforeCompile = this.mat.onBeforeCompile; } return this.matP; }
  // Para corpo muito grande: o que fica entre a câmera e quem joga se pontilha. uVao guarda o ponto e a abertura.
  vazado() {
    if (!this.matV) {
      const m = this.matV = this.mat.clone(), base = this.mat.onBeforeCompile; m.onBeforeCompile = s => {
        base(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uVao;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if(uVao.w>.01){ vec3 hv=(viewMatrix*vec4(uVao.xyz,1.)).xyz,fv=-vViewPosition; float ret=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))),hl=length(hv),al=dot(fv,hv/hl); if(al<hl-.7&&al>0.&&ret>smoothstep(.5,1.,length(fv-hv/hl*al)/(mix(.6,1.8,al/hl)*uVao.w))) discard; }`);
      };
    }
    return this.matV;
  }
  registra(id, forma, cap, vazado) {
    const g = forma.geo(new T.InstancedBufferGeometry()); cap = cap || 8;
    g.setAttribute('iA', new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('iB', new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new T.Mesh(g, forma.tela ? this.pintado(forma.tela) : vazado ? this.vazado() : this.mat); m.customDepthMaterial = this.prof; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.cena.add(m);
    this.tipos[id] = { g, m, cap, k: 0, A: g.attributes.iA, B: g.attributes.iB, tris: forma.p.length / 9 };
  }
  inicio() { this.n = 0; for (const t in this.tipos) this.tipos[t].k = 0; }
  // Reserva uma linha na textura e devolve onde escrever os 16 ossos (12 números cada).
  poe(id, flash, some, brilho, sem, r, g, b) {
    const t = this.tipos[id]; if (!t || t.k >= t.cap || this.n >= this.max) return -1;
    const i = t.k++ * 4, A = t.A.array, B = t.B.array; A[i] = flash; A[i + 1] = some; A[i + 2] = brilho; A[i + 3] = sem; B[i] = r; B[i + 1] = g; B[i + 2] = b; B[i + 3] = this.n;
    return this.n++ * this.w * 4;
  }
  fim() { for (const k in this.tipos) { const t = this.tipos[k]; t.g.instanceCount = t.k; t.m.visible = t.k > 0; if (t.k) { t.A.needsUpdate = true; t.B.needsUpdate = true; } } this.tex.needsUpdate = true; }
};
})(typeof window !== 'undefined' ? window : globalThis);
