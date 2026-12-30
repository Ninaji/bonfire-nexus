// Planta: monta cada andar de uma expedição a partir de uma semente. Só geometria e regras, sem desenho.
// Salas são polígonos convexos em alturas diferentes; corredores são rampas em qualquer ângulo.
// Colisão, altura do chão e caminho dos inimigos saem das mesmas formas, então não existe parede "de mentira".
(function (G) {
'use strict';
const BT = G.BT, { lim, suave, Sorte } = BT;

function planos(pts) {
  let cx = 0, cz = 0;
  for (const q of pts) { cx += q[0]; cz += q[1]; }
  cx /= pts.length; cz /= pts.length;
  const pl = pts.map((a, i) => {
    const b = pts[(i + 1) % pts.length];
    let nx = b[1] - a[1], nz = a[0] - b[0];
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    if (nx * (cx - a[0]) + nz * (cz - a[1]) > 0) { nx = -nx; nz = -nz; }
    return { nx, nz, d: nx * a[0] + nz * a[1] };
  });
  let R = 0;
  for (const q of pts) R = Math.max(R, Math.hypot(q[0] - cx, q[1] - cz));
  return { pts, pl, cx, cz, R };
}
const sd = (f, x, z) => { let m = -1e9; for (const p of f.pl) { const v = p.nx * x + p.nz * z - p.d; if (v > m) m = v; } return m; };
function regular(cx, cz, n, R, rot, ax = 1, az = 1) {
  const pts = [], co = Math.cos(rot), si = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * Math.PI * 2, x = Math.sin(a) * R * ax, z = Math.cos(a) * R * az;
    pts.push([cx + x * co + z * si, cz - x * si + z * co]);
  }
  return planos(pts);
}
function chanfrado(cx, cz, a, b, c, rot) {
  const co = Math.cos(rot), si = Math.sin(rot);
  return planos([[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]
    .map(([x, z]) => [cx + x * co + z * si, cz - x * si + z * co]));
}
// Fica com o lado em que nx·x + nz·z >= d.
function corta(L, nx, nz, d) { const R = [], v = q => q[0] * nx + q[1] * nz - d; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], p = v(a), q = v(b); if (p >= 0) R.push(a); if (p * q < 0) { const u = p / (p - q); R.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } return R; }
// O mesmo contorno, com cada lado andando m para fora (ou para dentro, se m for negativo).
function afasta(f, m) { const n = f.pts.length, R = []; for (let i = 0; i < n; i++) { const a = f.pl[(i + n - 1) % n], b = f.pl[i], q = a.nx * b.nz - a.nz * b.nx, da = a.d + m, db = b.d + m; R.push(Math.abs(q) < 1e-4 ? [f.pts[i][0] + b.nx * m, f.pts[i][1] + b.nz * m] : [(da * b.nz - db * a.nz) / q, (a.nx * db - b.nx * da) / q]); } return R; }
BT.geo = { planos, sd, regular, chanfrado, corta, afasta };

/* Receitas: o esqueleto do andar é escolhido à mão para sempre ter bifurcação e portão selado à vista.
   O sorteio muda espelho, posição, forma, altura, enfeite e quem mora em cada sala. */
const RECEITAS = [
  [
    { s: [[1, 0, 'entrada'], [1, 1, 'patio'], [0, 1, 'guarnicao'], [0, 2, 'tesouro'], [2, 1, 'guarnicao'], [2, 2, 'resgate'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6]] },
    { s: [[0, 0, 'entrada'], [0, 1, 'guarnicao'], [1, 1, 'patio'], [1, 0, 'santuario'], [2, 1, 'guarnicao'], [2, 2, 'resgate'], [1, 2, 'escada'], [0, 2, 'tesouro']], l: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [2, 6], [1, 7]] },
    { s: [[1, 0, 'entrada'], [1, 1, 'guarnicao'], [0, 1, 'resgate'], [2, 1, 'santuario'], [1, 2, 'patio'], [2, 2, 'guarnicao'], [0, 2, 'tesouro'], [1, 3, 'escada']], l: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 6], [4, 7]] }
  ], [
    { s: [[1, 0, 'entrada'], [1, 1, 'patio'], [0, 1, 'tambores'], [0, 2, 'guarnicao'], [2, 1, 'guarnicao'], [2, 0, 'tesouro'], [2, 2, 'santuario'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6], [1, 7]] },
    { s: [[0, 0, 'entrada'], [1, 0, 'tambores'], [1, 1, 'guarnicao'], [0, 1, 'tesouro'], [2, 1, 'patio'], [2, 2, 'guarnicao'], [2, 0, 'santuario'], [1, 2, 'escada']], l: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [2, 7]] }
  ], [
    { s: [[0, 0, 'entrada'], [0, 1, 'santuario'], [0, 2, 'arena']], l: [[0, 1], [1, 2]], esp: 53 }
  ]
];
const RAIO = { entrada: 12, patio: 21, guarnicao: 19, tesouro: 11.5, santuario: 10.5, resgate: 15.5, tambores: 18, escada: 18, arena: 25 };
// Quantos inimigos cada sala guarda, por andar.
const TROPA = { entrada: [18, 18, 0], patio: [150, 165, 0], guarnicao: [105, 120, 0], tesouro: [34, 40, 0], santuario: [0, 0, 0], resgate: [80, 90, 0], tambores: [95, 105, 0], escada: [100, 115, 0], arena: [0, 0, 0] };

BT.Plano = class {
  constructor(semente, andar) {
    this.semente = semente; this.andar = andar;
    this.salas = []; this.corr = []; this.portas = []; this.formas = []; this.luzes = [];
    this.cel = new Map();
  }
  altura(x, z) {
    let m = 1e9, s = null;
    for (const r of this.salas) { const v = sd(r.f, x, z); if (v < m) { m = v; s = r; } }
    if (m > .05) {
      for (const c of this.corr) {
        const dx = x - c.ax, dz = z - c.az, t = dx * c.dx + dz * c.dz, l = Math.abs(dx * c.dz - dz * c.dx);
        if (l < c.meia + .4 && t > c.sa - .5 && t < c.sb + .5) return BT.mist(c.ya, c.yb, lim((t - c.sa - 1.2) / (c.sb - c.sa - 2.4), 0, 1));
      }
    }
    let y = s.y;
    for (const p of s.plat) y += p.h * lim(1 - Math.max(0, sd(p.f, x, z)) / p.rampa, 0, 1);
    return y;
  }
  // Onde os desenhos rentes ao chão se apoiam: por cima do líquido e sem afundar na beira das plataformas.
  superficie(x, z) { const y = this.altura(x, z), s = this.cruz; if (!s || sd(s.f, x, z) > 1) return y; let m = Math.max(y, this.nivelA || -99); for (const p of s.plat) if (sd(p.f, x, z) < 1.05) m = Math.max(m, s.y + p.h); return m; }
  salaEm(x, z) { for (const r of this.salas) if (sd(r.f, x, z) <= 0) return r.id; return -1; }
  dentro(x, z, m) { for (const f of this.formas) if (Math.abs(x - f.cx) < f.R + 1 && Math.abs(z - f.cz) < f.R + 1 && sd(f, x, z) <= -m) return true; return false; }
  obstaculo(x, z, r, o) {
    return this.indexar(Object.assign({x,z,r},o));
  }
  indexar(it){
    const {x,z,r}=it;
    for (let i = Math.floor((x - r - 1) / 4); i <= Math.floor((x + r + 1) / 4); i++) for (let j = Math.floor((z - r - 1) / 4); j <= Math.floor((z + r + 1) / 4); j++) {
      const k = i * 4096 + j; if (!this.cel.has(k)) this.cel.set(k, []); this.cel.get(k).push(it);
    }
    return it;
  }
  // Empurra o corpo para dentro da área livre. Devolve true quando encostou em algo.
  resolver(e, r) {
    let ok = false, bateu = false, best = 1e9, bf = null;
    const u = this.formas[e.fi | 0];
    if (u && sd(u, e.x, e.z) <= -r) ok = true;
    else for (let i = 0; i < this.formas.length; i++) {
      const f = this.formas[i];
      if (Math.abs(e.x - f.cx) > f.R + 3 || Math.abs(e.z - f.cz) > f.R + 3) continue;
      const v = sd(f, e.x, e.z);
      if (v <= -r) { e.fi = i; ok = true; break; }
      if (v < best) { best = v; bf = f; }
    }
    if (!ok && bf) {
      for (let k = 0; k < 2; k++) for (const p of bf.pl) { const v = p.nx * e.x + p.nz * e.z - p.d; if (v > -r) { e.x -= p.nx * (v + r); e.z -= p.nz * (v + r); } }
      bateu = true;
    }
    for (const p of this.portas) {
      if (!p.fechada) continue;
      const dx = e.x - p.x, dz = e.z - p.z, l = Math.abs(dx * p.nz - dz * p.nx), d = dx * p.nx + dz * p.nz, m = r + .4;
      if (l < p.meia + 1 && d > -m && d < 4.5) { e.x -= p.nx * (d + m); e.z -= p.nz * (d + m); bateu = true; }
    }
    const ob = this.cel.get(Math.floor(e.x / 4) * 4096 + Math.floor(e.z / 4));
    if (ob) for (const o of ob) {
      if (o.fora) continue;
      const dx = e.x - o.x, dz = e.z - o.z, m = o.r + r, q = dx * dx + dz * dz;
      if (q < m * m) { const d = Math.sqrt(q) || .01; e.x = o.x + dx / d * m; e.z = o.z + dz / d * m; bateu = true; }
    }
    return bateu;
  }
  // Campo de caminho: distância de cada quadro até o alvo, contornando paredes.
  prepararCaminho(L = 1.5) {
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const f of this.formas) { x0 = Math.min(x0, f.cx - f.R); z0 = Math.min(z0, f.cz - f.R); x1 = Math.max(x1, f.cx + f.R); z1 = Math.max(z1, f.cz + f.R); }
    const w = Math.ceil((x1 - x0) / L) + 2, h = Math.ceil((z1 - z0) / L) + 2;
    const livre = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + (i + .5) * L, z = z0 + (j + .5) * L;
      if (!this.dentro(x, z, .75)) continue;
      const ob = this.cel.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4));
      if (ob && ob.some(o => !o.fora && Math.hypot(x - o.x, z - o.z) < o.r + .5)) continue;
      livre[j * w + i] = 1;
    }
    this.nav = { L, w, h, x0, z0, livre, dist: new Int16Array(w * h), fila: new Int32Array(w * h) };
  }
  // Verdadeiro quando um corpo cabe ali: longe de parede e de objeto.
  livreEm(x, z) { const n = this.nav, i = Math.floor((x - n.x0) / n.L), j = Math.floor((z - n.z0) / n.L); return i >= 0 && j >= 0 && i < n.w && j < n.h && !!n.livre[j * n.w + i]; }
  caminho(x, z) {
    const n = this.nav, { w, h, livre, dist, fila } = n;
    dist.fill(-1);
    let i = lim(Math.floor((x - n.x0) / n.L), 1, w - 2), j = lim(Math.floor((z - n.z0) / n.L), 1, h - 2), a = 0, b = 0;
    // Alvo encostado em parede ou em cima de um objeto: parte do quadro livre mais perto dele.
    if (!livre[j * w + i]) { let m = 1e9, u = i, v = j; for (let q = -4; q <= 4; q++) for (let p = -4; p <= 4; p++) { const s = i + p, k = j + q; if (s < 1 || k < 1 || s > w - 2 || k > h - 2 || !livre[k * w + s]) continue; const e = p * p + q * q; if (e < m) { m = e; u = s; v = k; } } i = u; j = v; }
    fila[b++] = j * w + i; dist[j * w + i] = 0;
    while (a < b) {
      const k = fila[a++], d = dist[k] + 1;
      for (const v of [k - 1, k + 1, k - w, k + w]) if (v > 0 && v < dist.length && livre[v] && dist[v] < 0) { dist[v] = d; fila[b++] = v; }
    }
  }
  rumo(x, z) {
    const n = this.nav, w = n.w, i = lim(Math.floor((x - n.x0) / n.L), 1, w - 2), j = lim(Math.floor((z - n.z0) / n.L), 1, n.h - 2), ok = (p, q) => n.dist[(j + q) * w + i + p] >= 0;
    let m = 1e9, bx = 0, bz = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      if (!ok(p, q) || p && q && ok(0, 0) && (!ok(p, 0) || !ok(0, q))) continue;
      const v = n.dist[(j + q) * w + i + p] + (p && q ? .3 : 0);
      if (v < m) { m = v; bx = p; bz = q; }
    }
    // Num canto apertado nenhum quadro vizinho é livre: procura o mais perto que tenha caminho.
    if (m > 1e8) { let p2 = 1e9; for (let q = -7; q <= 7; q++) for (let p = -7; p <= 7; p++) { const u = i + p, v = j + q; if (u < 0 || v < 0 || u >= w || v >= n.h || n.dist[v * w + u] < 0) continue; const e = p * p + q * q; if (e < p2) { p2 = e; m = 1; bx = p; bz = q; } } }
    if (m > 1e8) return [0, 0];
    const dx = n.x0 + (i + bx + .5) * n.L - x, dz = n.z0 + (j + bz + .5) * n.L - z, l = Math.hypot(dx, dz) || 1;
    return [dx / l, dz / l];
  }
};

// O sorteio de formas, tropas e recompensas termina antes desta etapa.
// Mantém cada elemento no setor original se houver passagem junto à parede.
// O raio é o da colisão (inclusive nos troncos) e não o da copa.
function reservarPassos(P, filtro){
  const fisicos=[...new Set([...P.cel.values()].flat())],min=1.31;
  for(const s of P.salas){
    if(P.ex.id==='x06'&&P.andar===2&&s.tipo==='arena')continue;
    const vias=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    const bocas=vias.map(c=>{
      const u=c.a===s.id?c.sa-1.92:c.sb+1.92;
      return {x:c.ax+c.dx*u,z:c.az+c.dz*u,dx:c.dx,dz:c.dz,larg:c.meia-.68};
    });
    const proximos=fisicos.filter(o=>Math.abs(o.x-s.cx)<=s.R*1.55&&Math.abs(o.z-s.cz)<=s.R*1.55&&sd(s.f,o.x,o.z)<=0);
    const fixos=s.props.filter(p=>!p.solto).map(p=>({p,o:proximos.find(o=>o.x===p.x&&o.z===p.z&&o.t===p.t)})).filter(t=>t.o);
    const itens=fixos.sort((a,b)=>b.o.r-a.o.r).concat(s.quebra.map(p=>({p,o:p.ob})));
    if(s.tipo==='entrada'){
      const o=proximos.find(b=>b.t==='aoi');
      if(o)itens.unshift({p:s.aoi,o});
    }
    const livres=new Set(itens.map(t=>t.o));
    const postos=proximos.filter(o=>!livres.has(o));
    // A pedra do Limiar também disputava o ponto de partida. Reservar
    // toda a primeira passada até o centro, em qualquer direção de chegada.
    const dx=P.inicio.x-s.cx,dz=P.inicio.z-s.cz;
    function cabe(x,z,r){
      if(!s.id){
        const k=Math.max(0,Math.min(1,((x-s.cx)*dx+(z-s.cz)*dz)/(dx*dx+dz*dz||1)));
        if((x-s.cx-k*dx)**2+(z-s.cz-k*dz)**2<(r+1.05)**2)return false;
      }
      if(sd(s.f,x,z)>-min-r)return false;
      for(const porta of bocas){
        const u=x-porta.x,v=z-porta.z;
        const d=Math.max(0,Math.abs(u*porta.dz-v*porta.dx)-porta.larg);
        if((u*porta.dx+v*porta.dz)**2+d*d<(r+.51)**2)return false;
      }
      for(const q of postos)if((q.x-x)**2+(q.z-z)**2<(r+q.r+min)**2)return false;
      return true;
    }
    for(const {p,o} of itens){
      const {x,z,r}=o;
      if(!cabe(x,z,r)){
        const t=Math.atan2(x-s.cx,z-s.cz);
        const propor=(a,b)=>{
          if(!cabe(a,b,r)||Math.hypot(a-P.inicio.x,b-P.inicio.z)<r+1.63)return false;
          if(s.plat.some(q=>sd(q.f,a,b)<q.rampa+r+.17))return false;
          if(s.tipo!=='santuario'&&s.tipo!=='tesouro'&&s.bocas.some(q=>(a-q.x)**2+(b-q.z)**2<(r+.72)**2))return false;
          if(vias.some(c=>(c.a===s.id?1:-1)*((a-s.cx)*c.dx+(b-s.cz)*c.dz)>0&&Math.abs((a-s.cx)*c.dz-(b-s.cz)*c.dx)<r+(s.tipo==='santuario'||s.tipo==='tesouro'?2.20:o.t==='lago'?2.84:c.meia+.8)))return false;
          if(filtro&&!filtro(s,o,a,b))return false;
          const l=p.luz&&P.luzes.find(e=>e.sala===s.id&&e.x===x&&e.z===z);
          p.x=o.x=a;p.z=o.z=b;p.y=P.altura(a,b);
          if(l)Object.assign(l,{x:a,z:b,y:p.y+p.luzY});
          if(o.t==='aoi'&&p.eixo==null){const d=Math.hypot(a-s.cx,b-s.cz);s.fx=(a-s.cx)/d;s.fz=(b-s.cz)/d;}
          if(p.eixo!=null){
            const d=Math.atan2(a-s.cx,b-s.cz)-t;
            p.eixo+=d;if(o.t==='aoi'){s.fx=-Math.sin(p.eixo);s.fz=-Math.cos(p.eixo);}
            else if(!p.vivo)p.rot+=d;
          }
          return true;
        };
        // Recuo pela normal da parede, depois ao longo dela, perto da origem.
        const face=s.f.pl.reduce((a,b)=>a.nx*x+a.nz*z-a.d>b.nx*x+b.nz*z-b.d?a:b);
        const falta=Math.max(.03,min+r+x*face.nx+z*face.nz-face.d+.001);
        if(!propor(x-falta*face.nx,z-falta*face.nz)){
          let pronto=false;
          busca:for(const d of [.32,.65,1,1.36,1.81,2.29,2.94,3.86,5.13,6.67,8.58,11.1,14.46,18,23,28]){
            const n=Math.ceil(13+d*4);
            for(let i=0;i<n;i++){
              const a=t+Math.PI+(i%2?-1:1)*Math.ceil(i*.5)*6.283185307/n;
              if(propor(x+d*Math.sin(a),z+d*Math.cos(a))){pronto=true;break busca;}
            }
          }
          // Entre a fonte e as portas uma curva pode não atingir a faixa livre.
          // Examina toda a borda em vez de desistir com a peça no caminho.
          if(!pronto){
            borda:for(let h=min+.002;h<s.R*.7;h+=.29)for(let j=0;j<180;j++){
              const a=t+(j%2?-1:1)*Math.ceil(j*.5)*Math.PI/90;
              const u=Math.sin(a),v=Math.cos(a);
              let d=s.R*2;
              for(const w of s.f.pl){
                const k=w.nx*u+w.nz*v;
                if(k>0)d=Math.min(d,(w.d-s.cx*w.nx-s.cz*w.nz-r-h)/k);
              }
              if(d>0&&propor(s.cx+d*u,s.cz+d*v))break borda;
            }
          }
        }
      }
      postos.push(o);
    }
  }
  // A quebra e o índice espacial devem continuar apontando ao mesmo objeto.
  P.cel.clear();
  for(const o of fisicos)P.indexar(o);
}

// Tremaynor. Conserva os lotes sorteados, os raios e a carga quebrável.
// Os acessos recebem luzes aos pares. Os fardos ficam em linhas curtas
// junto de um bordo com espaço de manobra pela frente, fora das saídas.
function lotesVigilia(P,s) {
  const itens=s.props.filter(p=>!p.solto), luzes=itens.filter(p=>p.luz);
  const postos=itens.filter(p=>!p.luz).sort((a,b)=>b.r-a.r);
  const vias=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
    const u=c.a===s.id?1:-1;
    return {x:c.dx*u,z:c.dz*u,meia:c.meia,rot:Math.atan2(c.dx*u,c.dz*u)};
  });
  const fixos=[], bordo=s.f.pl.map(q=>Math.atan2(q.nx,q.nz));
  const r0=vias[0].rot, d=(s.id===2||s.id===5)?-1:1;
  const q=(p,a,h,grupo)=>{
    const u=Math.sin(a),v=Math.cos(a);
    const r=p.vivo?.65:p.r;
    // Incentiva o alinhamento por face, inclusive nos ladrilhos dos trapiches.
    let L=1e4;
    for(const f of s.f.pl){
      const n=f.nx*u+f.nz*v;
      if(n>.0001)L=Math.min(L,(f.d-s.cx*f.nx-s.cz*f.nz-r-h)/n);
    }
    const x=s.cx+L*u,z=s.cz+L*v;
    if(L<s.R*.41||s.aoi&&Math.hypot(x-s.aoi.x,z-s.aoi.z)<r+2.17)return false;
    for(const t of vias)if(t.x*u+t.z*v>0&&L*Math.abs(t.x*v-t.z*u)<t.meia+r+.87)return false;
    for(const o of s.plat)if(sd(o.f,x,z)<r+o.rampa+.14)return false;
    const f={p,x,z,r,rot:a+Math.PI,grupo};
    if(p.vivo){f.cx=x-u*1.51;f.cz=z-v*1.51;}
    for(const b of fixos){
      if(Math.hypot(x-b.x,z-b.z)<r+b.r+.117)return false;
      if(b.cx!=null&&Math.hypot(x-b.cx,z-b.cz)<r+.64)return false;
      if(f.cx!=null&&Math.hypot(f.cx-b.x,f.cz-b.z)<b.r+.64)return false;
    }
    fixos.push(f);return true;
  };
  const melhor=(p,a,grupo)=>{
    for(const h of [.81,.41,2.41,3.96,5.11])for(let i=0;i<104;i++){
      const ang=a+(i%2?1:-1)*Math.ceil(i*.5)*Math.PI/52;
      if(q(p,ang,h,grupo))return true;
    }
    return false;
  };
  const montar=()=>{
    if(postos[0]?.t==='lago'&&!melhor(postos.shift(),r0+2*d,'tanque'))return;
    for(let i=0;i<luzes.length;i++){
      const c=vias[(i>>1)%vias.length],b=i%2?-1:1;
      const a=c.rot+b*(Math.asin(Math.min(.92,(c.meia+1.68)/(s.R-1.43)))+((i>>1)>=vias.length?.52:0));
      if(!melhor(luzes[i],a,'baliza'))return;
    }
    let j=0;
    for(const p of s.quebra){
      const ang=r0+d*(j<4?1.42:-1.68);
      if(!melhor(p,ang,j<4?'carga':'carga2'))return;
      j++;
    }
    for(let i=0;i<postos.length;i++)if(!melhor(postos[i],r0+d*(i%5===4?1.23:i%2?.93:-2.23),'posto'))return;
    return true;
  };
  if(montar())for(const {p,x,z,rot,grupo} of fixos){
    if(p.luz){
      const f=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
      if(f)Object.assign(f,{x,z,y:s.y+p.luzY});
    }
    if(!p.vivo)p.rot=rot;
    Object.assign(p,{x,z,y:s.y,setor:grupo});
  }
  for(const p of itens)P.obstaculo(p.x,p.z,p.r,{t:p.t});
  for(const p of s.quebra)p.ob=P.obstaculo(p.x,p.z,p.r,{t:'quebra'});
}


function semearSala(P, s, S, tema) {
  const vigilia=P.ex.id==='x06'&&P.andar<2;
  const casa=(P.ex.id==='x07'||P.ex.id==='x08'||P.ex.id==='x10'||P.ex.id==='x11'||P.ex.id==='x12'||P.ex.id==='x13'||P.ex.id==='x14'||P.ex.id==='x15'||P.ex.id==='x16'||P.ex.id==='x17'||P.ex.id==='x18'||P.ex.id==='x19'||P.ex.id==='x20'||P.ex.id==='x21'||P.ex.id==='x22'||P.ex.id==='x23'||P.ex.id==='x24'||P.ex.id==='x25'||P.ex.id==='x26'||P.ex.id==='x27'||P.ex.id==='x28'||P.ex.id==='x29'||P.ex.id==='x30')&&BT.CENARIOS?.[P.ex.id]?.agrupar;
  const f = s.f, R = s.R;
  // Longe das bocas dos corredores e do que já está no chão.
  const livre = (x, z, r, borda) => {
    if (sd(f, x, z) > -borda) return false;
    for (const c of P.corr) if (c.a === s.id || c.b === s.id) {
      const dx = x - c.ax, dz = z - c.az, t = dx * c.dx + dz * c.dz;
      if (t > -4 && t < c.L + 4 && Math.abs(dx * c.dz - dz * c.dx) < c.meia + r + .8) return false;
    }
    for (const o of s.props) if (Math.hypot(o.x - x, o.z - z) < (o.r || .5) + r + 1.4) return false;
    if (s.aoi && Math.hypot(s.aoi.x - x, s.aoi.z - z) < 4.5 + r) return false;
    for (const p of s.plat) if (sd(p.f, x, z) < r + 1.8) return false;
    return true;
  };
  const por = (t, n, r, borda, fundo, o) => {
    let k = 0;
    for (let i = 0; i < 90 && k < n; i++) {
      const a = S.n() * 6.283, d = S.entre(Math.max(0, R - fundo), R), x = f.cx + Math.sin(a) * d, z = f.cz + Math.cos(a) * d, rr = Array.isArray(r) ? S.entre(r[0], r[1]) : r;
      if (!livre(x, z, rr, borda + rr)) continue;
      const it = Object.assign({ t, x, z, r: rr, rot: S.n() * 6.283, esc: S.entre(.85, 1.2), y: P.altura(x, z) }, o);
      const oratorio=P.ex.id==='x09'&&!P.andar&&!s.id&&BT.CENARIOS?.x09?.agrupar;
      if (!it.solto&&!vigilia&&!oratorio&&!casa) P.obstaculo(x, z, t === 'arvore' ? .5 : rr, { t });
      s.props.push(it); k++;
      if (it.luz) P.luzes.push({ x, z, y: it.y + it.luzY, cor: it.luz, f: it.forca || 1, sala: s.id });
    }
    return k;
  };
  const grande = R > 14;
  if (P.cais) {
    // Os objetos sólidos nascem em pequenos setores de serviço. Nunca no
    // embarque, nas duas faixas de circulação ou em cima da ronda.
    const lote=(t,x,z,r)=>{
      const c=Math.cos(s.rot),a=Math.sin(s.rot),u=s.cx+c*x+a*z,v=s.cz+c*z-a*x;
      if(!livre(u,v,r,r+.29))return false;
      const it={t,x:u,z:v,r,rot:s.rot,esc:1,y:P.altura(u,v)};
      if(t==='andon'){
        it.luz=0xff9854;it.luzY=1.25;
        P.luzes.push({x:u,y:it.y+it.luzY,z:v,cor:it.luz,f:1,sala:s.id});
      }
      P.obstaculo(u,v,r,{t});s.props.push(it);return true;
    };
    for(const [d,q] of [[-1,-1],[1,1]]){
      const x=d*(R-2.17),z=q*R*.39;
      if(s.id===0)lote('caixas',x,z,.92);
      if(s.id===1){
        lote('caixas',x,z,1.19);lote('caixas',x,z-q*3.76,1.05);
        lote('rolo',x-3.42*d,z,.921);
      }
      if(s.id===2){lote('caixas',x,z,.97);lote('andon',x,z-q*3.46,.429);}
      if(s.id===3&&d===1){lote('rolo',x,z,.79);}
    }
  } else if (tema === 'patio') {
    if (grande && s.tipo !== 'escada' && S.n() < .62) por('lago', 1, [3.4, 4.6], 2.4, R * .8);
    por('arvore', grande ? S.int(4, 6) : 2, .9, 1.3, 6);
    por('lanterna', grande ? 5 : 3, .5, .8, 5, { luz: 0xffa850, luzY: 1.5, forca: 1 });
    por('pedra', grande ? 4 : 2, [.6, 1.25], .4, 6);
    por('estandarte', grande ? 6 : 2, .12, .5, 4, { solto: 1 });
  } else if (tema === 'salao') {
    // Colunas em anel, sempre longe das passagens.
    const n = grande ? 8 : 0;
    for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * 6.283 + (s.rot || 0), d = R * .64, x = f.cx + Math.sin(a) * d, z = f.cz + Math.cos(a) * d;
      if (!livre(x, z, .6, 1.5)) continue;
      s.props.push({ t: 'coluna', x, z, r: .55, rot: s.rot || 0, esc: 1, y: P.altura(x, z) }); if(!vigilia&&!casa)P.obstaculo(x, z, .55, { t: 'coluna' });
    }
    por('andon', grande ? 6 : 3, .35, .7, 4, { luz: 0xffb45c, luzY: 1, forca: 1 });
    por('biombo', grande ? 3 : 1, 1, .5, 4);
    por('suporte', grande ? 3 : 1, .8, .4, 3.5);
    por('estandarte', grande ? 5 : 2, .12, .5, 3, { solto: 1 });
  } else if (tema === 'terraco') {
    if (grande && s.tipo === 'patio') por('chafariz', 1, 2.2, 2.6, R * .7);
    por('lampiao', grande ? 6 : 3, .3, .8, 5, { luz: 0xffc878, luzY: 3, forca: 1.1 });
    por('canteiro', grande ? 5 : 2, [.9, 1.3], .6, 6);
    por('banca', grande ? S.int(2, 3) : 0, 1.35, .7, 6);
    por('caixas', grande ? 3 : 1, .85, .4, 4);
    por('pinheiro', grande ? 4 : 2, .7, 1, 5);
    por('flamula', grande ? 5 : 2, .12, .5, 4, { solto: 1 });
  } else if (tema === 'galeria') {
    const n = grande ? 8 : 0;
    for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * 6.283 + (s.rot || 0), d = R * .66, x = f.cx + Math.sin(a) * d, z = f.cz + Math.cos(a) * d;
      if (!livre(x, z, .8, 1.7)) continue;
      s.props.push({ t: 'pilar', x, z, r: .75, rot: a, esc: 1, y: P.altura(x, z) }); P.obstaculo(x, z, .75, { t: 'pilar' });
    }
    por('lampiao', grande ? 5 : 3, .3, .8, 5, { luz: 0xffc878, luzY: 3, forca: 1 });
    por('caldeira', grande ? 2 : 1, 1.1, .8, 5);
    por('caixas', grande ? 5 : 2, .85, .4, 5);
    por('banca', grande ? S.int(1, 3) : 0, 1.35, .7, 6);
    por('bandeirola', grande ? 5 : 2, .12, .5, 4, { solto: 1 });
  } else if (tema === 'esgoto') {
    por('cogumelo', grande ? 7 : 4, [.5, .8], .6, 6, { luz: 0x8dff5a, luzY: .9, forca: .42 });
    if (s.tipo !== 'arena') { por('ninho', grande ? 3 : 1, 1.25, .8, 6); por('engrenagem', grande ? 3 : 1, 1, .6, 5); }
    por('entulho', grande ? 5 : 3, [.7, 1.1], .5, 5);
    por('bandeirola', grande ? 4 : 1, .12, .5, 4, { solto: 1 });
  } else {
    por('braseiro', grande ? 7 : 3, .7, 1, 5, { luz: 0xff7a30, luzY: 1.7, forca: 1.5 });
    por('viga', grande ? 5 : 2, 1, .6, 5);
    por('estandarte', grande ? 6 : 2, .12, .5, 4, { solto: 1 });
  }
  if (s.tipo !== 'arena') {
    const n = grande ? S.int(6, 9) : S.int(3, 5);
    for (let i = 0, k = 0; i < 80 && k < n; i++) {
      const a = S.n() * 6.283, d = S.entre(R * .6, R);
      let x = f.cx + Math.sin(a) * d, z = f.cz + Math.cos(a) * d;
      if(P.cais&&i<44){
        // Duas pilhas nas beiradas da praça. Os quebráveis continuam
        // com sorteio de tipo, quantidade e recompensa da campanha.
        const lado=i%2?1:-1, j=Math.floor(i/2), k=j%5;
        const u=lado*(R-1.07-Math.floor(j/5)*1.21),v=-lado*(R*(s.id===3?.764:.478)-1.264*k);
        x=s.cx+u*Math.cos(s.rot)+v*Math.sin(s.rot);
        z=s.cz+v*Math.cos(s.rot)-u*Math.sin(s.rot);
      }
      if (!livre(x, z, .45, .7)) continue;
      const it = { t: (P.ex && P.ex.quebra || ['jarro', 'barril'])[S.n() < .5 ? 0 : 1], x, z, r: .45, rot: S.n() * 6, esc: S.entre(.85, 1.15), y: P.altura(x, z), vivo: 1 };
      if(!vigilia&&!casa&&!(P.ex.id==='x09'&&BT.CENARIOS?.x09?.agrupar))it.ob = P.obstaculo(x, z, .45, { t: 'quebra' });
      s.quebra.push(it); k++;
    }
  }
  if(vigilia)lotesVigilia(P,s);
}

/* Arena em cruz: dois canais se cruzam num tanque e sobram quatro plataformas, uma em cada canto. A entrada dá no pé da cruz.
   c.w meia largura do canal, c.c distância do centro até a quina cortada, c.h altura das plataformas, c.y nível do líquido cheio. */
function cruzDeAcido(P, s, S, c) {
  const ux = s.fx, uz = s.fz, vx = uz, vz = -ux, Q = Math.SQRT1_2, borda = (dx, dz) => { let m = 1e9; for (const p of s.f.pl) { const k = p.nx * dx + p.nz * dz; if (k > 1e-4) m = Math.min(m, (p.d - p.nx * s.cx - p.nz * s.cz) / k); } return m; };
  P.cruz = s; s.cruz = Object.assign({ ux, uz, vx, vz, bracos: [[-ux, -uz], [vx, vz], [ux, uz], [-vx, -vz]].map(([dx, dz], i) => ({ dx, dz, l: borda(dx, dz), porta: i === 0 })) }, c); s.mistura = c.mistura;
  for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
    const mx = (ux * a + vx * b) * Q, mz = (uz * a + vz * b) * Q; let L = s.f.pts.map(q => [q[0] - s.cx, q[1] - s.cz]); L = corta(L, ux * a, uz * a, c.w); L = corta(L, vx * b, vz * b, c.w); L = corta(L, mx, mz, c.c);
    // Cantos quase colados viram um só: um lado sem comprimento não tem direção.
    L = L.filter((q, i) => { const p = L[(i + L.length - 1) % L.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]) > .45; }); s.plat.push({ f: planos(L.map(q => [q[0] + s.cx, q[1] + s.cz])), h: c.h, rampa: .42, ilha: 1, a, b, mx, mz });
  }
  // De onde a tropa sai: dentro dos canais, longe da porta.
  for (const q of s.cruz.bracos) for (const k of q.porta ? [.52] : [.4, .74]) s.bocas.push({ x: s.cx + q.dx * q.l * k, z: s.cz + q.dz * q.l * k });
  // Cogumelos que iluminam e entulho encostados na parede, dois ou três por plataforma.
  s.plat.forEach((p, i) => { const g0 = Math.atan2(p.mx, p.mz), L = [['cogumelo', -.52, .7], ['cogumelo', .5, .62], ['entulho', S.entre(-.2, .24), S.entre(.75, 1)]]; if (i % 2) L.push(['bandeirola', S.entre(-.36, -.3), .12]); else L.push(['bandeirola', S.entre(.3, .36), .12]);
    for (const [t, da, r] of L) { const g = g0 + da + S.entre(-.03, .03), dx = Math.sin(g), dz = Math.cos(g), d = borda(dx, dz) - r - .75, x = s.cx + dx * d, z = s.cz + dz * d; if (sd(p.f, x, z) > -r - .3) continue; const it = { t, x, z, r, rot: S.n() * 6.283, esc: S.entre(.9, 1.15), y: P.altura(x, z) }; if (t !== 'bandeirola') P.obstaculo(x, z, r, { t }); else it.solto = 1; s.props.push(it); if (t === 'cogumelo') P.luzes.push({ x, z, y: it.y + .9, cor: 0x8dff5a, f: .5, sala: s.id }); } });
}

// Sem expedição, monta o Castelo Dobrado, e o sorteio dele não muda: as sementes antigas continuam valendo.
BT.reservarPassos=reservarPassos;
BT.gerarAndar = function (semente, andar, exp) {
  const S = new Sorte(semente * 7919 + andar * 104729 + 13), ex = BT.EXPEDICOES[exp] || BT.EXPEDICOES.tsunari, cfg = ex.andares[andar], P = new BT.Plano(semente, andar);
  P.ex = ex; P.tema = cfg.tema; P.cfg = cfg; P.cai = !!ex.desce && andar > 0;
  const rec = S.um((ex.receitas || RECEITAS)[andar]), esp = rec.esp || 62, espelho = S.n() < .5 ? -1 : 1;
  // Tremaynor. Quatro setores do cais descem ao embarque lateral. Só a luta final ocupa a nau.
  const conves = exp === 'x06' && andar === 2;
  const cais = conves && [[206,-112,19.8],[148,-54,10.42],[109,4.2,4.8],[62,6.72,0],[0,6.72,0]];
  if (conves) P.cais = true;
  const oficiais = ex.oficiais ? ex.oficiais(semente, andar) : S.baralha(cfg.oficiais);
  let mx = 0; for (const q of rec.s) mx = Math.max(mx, q[0]);
  let nOf = 0;
  rec.s.forEach(([gx, gy, tipo], id) => {
    const raio = (ex.raio && ex.raio[tipo] || RAIO[tipo]) * S.entre(.95, 1.06), dx = S.entre(-5, 5), dz = S.entre(-5, 5);
    const R = conves && id === 4 ? 17.04 : raio;
    const cx = conves ? cais[id][0] + (id < 3 ? dx * .56 : 0) : (gx - mx / 2) * esp * espelho + dx;
    const cz = conves ? cais[id][1] + (id < 3 ? dz * .68 : 0) : -gy * esp + dz;
    const cota = ex.desce ? 0 : tipo === 'arena' ? 6 : tipo === 'entrada' ? 0 : Math.round(S.entre(-2, 3)) * .9 + gy * .8;
    const y = conves ? cais[id][2] : cota;
    let f, rot = S.entre(-.3, .3);
    const q = S.n();
    if (conves) {
      // Planta, barreira, área de navegação e minimapa usam o mesmo limite.
      if (tipo === 'arena') f = chanfrado(cx, cz, 19.88, R, 2.7, 0);
      else if (tipo === 'santuario') f = chanfrado(cx, cz, R, R * 1.08, 2.34, 0);
      else {
        rot = [-Math.PI/4,-.713,-1.134][id];
        f = chanfrado(cx, cz, R, R * .92, R * .265, rot);
      }
      if (id>=3) rot=0;
    } else if (tipo === 'arena') f = regular(cx, cz, 14, R, 0);
    else if (cfg.tema === 'esgoto') f = regular(cx, cz, q < .6 ? 12 : 9, R, rot);
    else if (cfg.tema === 'salao' || cfg.tema === 'galeria') f = q < .62 ? chanfrado(cx, cz, R, R * S.entre(.74, .92), S.entre(2, 4.5), rot) : regular(cx, cz, 6, R * 1.04, rot);
    else f = q < .42 ? regular(cx, cz, 9, R, rot) : q < .72 ? chanfrado(cx, cz, R, R * S.entre(.78, .95), S.entre(4, 8), rot) : regular(cx, cz, 6, R * 1.05, rot);
    const s = { id, gx, gy, tipo, f, cx, cz, R, rot, y, plat: [], props: [], quebra: [], bocas: [], vizinhas: [], estado: 'bruma', tropa: (ex.tropa && ex.tropa[tipo] || TROPA[tipo])[andar], onda: 0, vista: tipo === 'entrada' };
    P.salas.push(s); P.formas.push(f); f.sala = id;
  });
  rec.l.forEach(([a, b]) => {
    const A = P.salas[a], B = P.salas[b], L = Math.hypot(B.cx - A.cx, B.cz - A.cz), dx = (B.cx - A.cx) / L, dz = (B.cz - A.cz) / L;
    const sai = (f, x, z, ux, uz) => { let m = 1e9; for (const p of f.pl) { const k = p.nx * ux + p.nz * uz; if (k > 1e-4) m = Math.min(m, (p.d - p.nx * x - p.nz * z) / k); } return m; };
    const sa = sai(A.f, A.cx, A.cz, dx, dz), sb = L - sai(B.f, B.cx, B.cz, -dx, -dz);
    // Descendo: cada passagem leva mais para baixo, sem nunca virar um tobogã.
    if (ex.desce && !B.posta) { B.posta = 1; const dg = B.gy - A.gy, q = dg > 0 ? S.entre(B.tipo === 'arena' ? 4 : 2.8, B.tipo === 'arena' ? 5 : 4.3) : dg < 0 ? -S.entre(1.4, 2.4) : S.entre(-.6, 1.4), m = (sb - sa - 2.4) * .34; B.y = A.y - lim(q, -m, m); }
    const meia = B.tipo === 'arena' || B.tipo === 'escada' ? 3.6 : 3, nx = -dz * meia, nz = dx * meia;
    const f = planos([[A.cx + nx, A.cz + nz], [B.cx + nx, B.cz + nz], [B.cx - nx, B.cz - nz], [A.cx - nx, A.cz - nz]]);
    const c = { a, b, ax: A.cx, az: A.cz, dx, dz, L, sa, sb, meia, ya: A.y, yb: B.y, f };
    P.corr.push(c); P.formas.push(f);
    const porta = (sala, t, k) => { const q = { sala, x: A.cx + dx * t, z: A.cz + dz * t, nx: dx * k, nz: dz * k, meia, fechada: false, corr: P.corr.length - 1, y: 0 }; q.y = P.altura(q.x, q.z); P.portas.push(q); return q; };
    c.pa = porta(a, sa + 1.1, 1); c.pb = porta(b, sb - 1.1, -1);
    A.vizinhas.push(b); B.vizinhas.push(a);
    if (B.tipo === 'escada') { c.pa.selo = 1; c.pa.fechada = true; }
    if (A.tipo === 'escada') { c.pb.selo = 1; c.pb.fechada = true; }
  });
  for (const s of P.salas) {
    // Fundo da sala: lado oposto à primeira passagem. É onde ficam a vela, o trono e a escada.
    const c = P.corr.find(q => q.b === s.id) || P.corr.find(q => q.a === s.id);
    const ux = c.b === s.id ? c.dx : -c.dx, uz = c.b === s.id ? c.dz : -c.dz;
    s.fx = ux; s.fz = uz;
    if (['guarnicao', 'patio', 'resgate', 'tambores', 'tesouro', 'entrada', 'escada'].includes(s.tipo)) {
      const outras = P.corr.filter(q => q.a === s.id || q.b === s.id).map(q => q.a === s.id ? [q.dx, q.dz] : [-q.dx, -q.dz]);
      // Procura o rumo mais afastado de qualquer porta.
      let bm = -9, ba = 0;
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * 6.283, vx = Math.sin(a), vz = Math.cos(a);
        let m = 9; for (const o of outras) m = Math.min(m, 1 - (vx * o[0] + vz * o[1]));
        m += .25 * (vx * ux + vz * uz);
        if (m > bm) { bm = m; ba = a; }
      }
      const vx = Math.sin(ba), vz = Math.cos(ba), d = s.R * (s.R > 14 ? .56 : .42);
      s.fx = vx; s.fz = vz;
      if (s.tipo === 'guarnicao' || s.tipo === 'escada') s.plat.push({ f: regular(s.cx + vx * d, s.cz + vz * d, 8, s.tipo === 'escada' ? 6 : 5.2, ba), h: s.tipo === 'escada' ? 1.2 : .8, rampa: 1.7 });
      const ax = s.cx + vx * d, az = s.cz + vz * d;
      s.aoi = { x: ax, z: az, y: P.altura(ax, az) };
      if (s.tipo === 'escada') { s.saida = { x: s.cx + vx * (d + 2), z: s.cz + vz * (d + 2) }; const re = ex.desce ? 1.75 : 1; s.aoi = { x: s.cx + vx * (d - re), z: s.cz + vz * (d - re), y: 0 }; s.aoi.y = P.altura(s.aoi.x, s.aoi.z); }
      if(!(s.tipo==='entrada'&&(exp==='x07'||exp==='x08'||exp==='x09'||exp==='x10'||exp==='x11'||exp==='x12'||exp==='x13'||exp==='x14'||exp==='x15'||exp==='x16'||exp==='x17'||exp==='x18'||exp==='x19'||exp==='x20'||exp==='x21'||exp==='x22'||exp==='x23'||exp==='x24'||exp==='x25'||exp==='x26'||exp==='x27'||exp==='x28'||exp==='x29'||exp==='x30')&&BT.CENARIOS?.[exp]?.agrupar))P.obstaculo(s.aoi.x, s.aoi.z, s.tipo === 'tesouro' ? 1.1 : .8, { t: 'aoi' });
    } else if (s.tipo === 'santuario') { s.aoi = { x: s.cx, z: s.cz, y: s.y, fonte: 1 }; P.obstaculo(s.cx, s.cz, 1.7, { t: 'fonte' }); }
    if (s.tipo === 'tambores') {
      s.tambores = [];
      const saidas = P.corr.filter(q => q.a === s.id || q.b === s.id).map(q => q.a === s.id ? [q.dx, q.dz] : [-q.dx, -q.dz]);
      const naPassagem = a => { const x = Math.sin(a) * s.R * .66, z = Math.cos(a) * s.R * .66; return saidas.some(([dx, dz]) => x * dx + z * dz > 0 && Math.abs(x * dz - z * dx) < 2.2); };
      for (let i = 0; i < 3; i++) {
        let a = Math.atan2(s.fx, s.fz) + (i - 1) * 1.35; for (let k = 1; k < 9 && naPassagem(a); k++) a += (k % 2 ? 1 : -1) * k * .12;
        const x = s.cx + Math.sin(a) * s.R * .66, z = s.cz + Math.cos(a) * s.R * .66;
        if (Math.hypot(x - s.aoi.x, z - s.aoi.z) < 3) { s.aoi.x = s.cx; s.aoi.z = s.cz; }
        s.tambores.push({ x, z, y: P.altura(x, z), hp: 110, max: 110, rot: a + Math.PI, r: 1.1, ob: P.obstaculo(x, z, 1.1, { t: 'tambor' }) });
        s.props.push({ t: 'vazio', x, z, r: 1.6, solto: 1 });
      }
    }
    if (s.tipo === 'arena' && ex.cruz) { cruzDeAcido(P, s, S, ex.cruz); s.oficial = cfg.guardiao; continue; }
    if (!(conves && s.tipo === 'arena')) {
      if (s.tipo === 'arena') s.plat.push({ f: regular(s.cx, s.cz, 14, s.R * .74, 0), h: .45, rampa: 1.4 });
      semearSala(P, s, S, cfg.tema);
    }
    // Bocas de bruma: de onde a tropa sai, junto às paredes e longe da entrada.
    for (let i = 0; i < 60 && s.bocas.length < 6; i++) {
      const a = S.n() * 6.283, d = s.R - 3.2, x = s.cx + Math.sin(a) * d, z = s.cz + Math.cos(a) * d;
      if (sd(s.f, x, z) > -1.6 || (x - s.cx) * ux + (z - s.cz) * uz < -s.R * .3 || s.bocas.some(b => Math.hypot(b.x - x, b.z - z) < s.R * .55)) continue;
      s.bocas.push({ x, z });
    }
    if (!s.bocas.length) s.bocas.push({ x: s.cx + s.fx * s.R * .5, z: s.cz + s.fz * s.R * .5 });
    if (s.tipo === 'guarnicao') s.oficial = oficiais[nOf++ % oficiais.length];
    if (s.tipo === 'escada' || s.tipo === 'arena') s.oficial = cfg.guardiao;
  }
  const e = P.salas[0], v = P.corr[0];
  const recuo = e.R * (conves ? .29 : .55);
  P.inicio = { x: e.cx - v.dx * recuo, z: e.cz - v.dz * recuo, yaw: Math.atan2(v.dx, v.dz) };
  if (conves) {
    P.inicio.pit = .026;
    P.inicio.x=e.cx+v.dx*e.R*.62;
    P.inicio.z=e.cz+v.dz*e.R*.62;
    P.inicio.yaw = Math.atan2(-P.inicio.x, 15 - P.inicio.z);
  }
  // Em Sîrhael o traçado dos leitos determina a margem disponível para as cargas.
  if(exp==='x07'||exp==='x08'||exp==='x09'||exp==='x10'||exp==='x11'||exp==='x12'||exp==='x13'||exp==='x14'||exp==='x15'||exp==='x16'||exp==='x17'||exp==='x18'||exp==='x19'||exp==='x20'||exp==='x21'||exp==='x22'||exp==='x23'||exp==='x24'||exp==='x25'||exp==='x26'||exp==='x27'||exp==='x28'||exp==='x29'||exp==='x30')BT.CENARIOS?.[exp]?.agrupar?.(P);
  if(/^x0[1-8]$/.test(exp))reservarPassos(P);
  P.prepararCaminho();
  return P;
};

// Nexus: uma praça só, em dois níveis. Usa as mesmas regras de chão e parede dos andares.
BT.gerarNexus = function () {
  const P = new BT.Plano(1, -1); P.tema = 'nexus';
  const f = regular(0, 0, 16, 25, 0), s = { id: 0, tipo: 'nexus', f, cx: 0, cz: 0, R: 25, rot: 0, y: 0, plat: [], props: [], quebra: [], bocas: [], vizinhas: [], estado: 'livre', onda: 99, vista: true, tropa: 0 };
  P.salas.push(s); P.formas.push(f);
  s.plat.push({ f: chanfrado(0, -19.5, 13, 5.2, 2.4, 0), h: 1.5, rampa: 2.6 });
  P.obstaculo(0, 0, 2.6, { t: 'fogueira' });
  // Um corredor livre entre as pedras e os utensílios do acampamento.
  const suporte = { t: 'suporte', x: -4.66, z: 1.22, rot: .67, esc: .9 };
  P.acampamento = [suporte, P.obstaculo(4.38, -.42, .41, { t: 'barril', rot: 0, esc: 1 }),
    P.obstaculo(4.56, .38, .33, { t: 'jarro', rot: 0, esc: .9 })];
  for (const dx of [-.62, -.31, 0, .31, .62])
    P.obstaculo(suporte.x + dx * Math.cos(suporte.rot), suporte.z - dx * Math.sin(suporte.rot), .175, { t: 'suporte' });
  P.luzes.push({ x: 0, z: 0, y: 2.6, cor: 0xff8a3c, f: 3.2, sala: 0 });
  P.gente = [
    { id: 'lobo', x: 4.4, z: 2.6, acao: 'fogueira', nome: ['Lobo da Fogueira', 'Bonfire Wolf'] },
    { id: 'sorna', x: -13.6, z: 3.4, acao: 'arsenal', nome: ['Sorna', 'Sorna'] },
    { id: 'tabatha', x: 4.6, z: -14.4, acao: 'expedicao', nome: ['Tabatha', 'Tabatha'] },
    { id: 'bardo', x: 12.4, z: 6.2, acao: 'feitos', nome: ['Bardo da Roda', 'Bard of the Wheel'] }];
  // Altar das Velas. em() leva um ponto do altar (direita, altura, frente) para a praça; palco é onde o prêmio aparece.
  { const A = P.altar = { x: 11.8, z: -7.6, yaw: -.92 }, c = Math.cos(A.yaw), s = Math.sin(A.yaw); A.em = (x, y, z) => [A.x + x * c + z * s, y, A.z - x * s + z * c];
    A.palco = A.em(0, .48, .55); A.velas = Array.from({ length: 10 }, (_, i) => { const a = (-63 + 14 * i) * Math.PI / 180; return A.em(Math.sin(a) * 2.15, 1.42, .2 - Math.cos(a) * 2.15); });
    const q = A.em(-1.72, 0, 1.42); P.gente.push({ id: 'elfa', x: q[0], y: .34, z: q[2], yaw: A.yaw + .3, acao: 'velas', nome: ['Elfa do Caminho', 'Elf of the Path'] }); P.obstaculo(A.x, A.z, 2.8, { t: 'altar' }); const l = A.em(0, 2.3, -.4); P.luzes.push({ x: l[0], y: l[1], z: l[2], cor: 0xffb46a, f: 1.5, sala: 0 }); }
  for (const n of P.gente) { if (n.y == null) n.y = P.altura(n.x, n.z); if (n.yaw == null) n.yaw = Math.atan2(-n.x, -n.z); P.obstaculo(n.x, n.z, .5, { t: 'npc' }); }
  P.portais = [
    { id: 'tsunari', x: 0, z: -20.6, ativo: 1, cor: 0x9a5cff, tinta: 'a56bff', nome: ['Tsunari · Castelo Dobrado', 'Tsunari · The Folded Castle'] },
    { id: 'velaryn', x: -8, z: -20, ativo: 1, cor: 0x4ae0c0, tinta: '5fd0c8', fecho: '2f8a8c', nome: ['Entranhas de Velaryn', 'Depths of Velaryn'] },
    { id: 'campanha', x: 8, z: -20, ativo: 1, cor: 0x9fd8ff, tinta: '9fd8ff', nome: ['Campanha · A Lua que Parou', 'Campaign · The Moon That Stopped'] }];
  for (const p of P.portais) { p.y = P.altura(p.x, p.z); P.obstaculo(p.x - 2.1, p.z, .5, { t: 'portal' }); P.obstaculo(p.x + 2.1, p.z, .5, { t: 'portal' }); if (!p.ativo) P.obstaculo(p.x, p.z, 1.4, { t: 'portal' }); }
  // A bigorna fica no eixo da mão direita. A face superior do tarugo é o alvo do martelo.
  const ferreira = P.gente.find(n => n.id === 'sorna');
  const senF = Math.sin(ferreira.yaw), cosF = Math.cos(ferreira.yaw);
  const bigorna = ferreira.bigorna = {
    x: ferreira.x + .96 * senF - .32 * cosF, z: ferreira.z + .96 * cosF + .32 * senF,
    y: ferreira.y + .97, yaw: ferreira.yaw
  };
  P.obstaculo(bigorna.x, bigorna.z, .40, { t: 'bigorna' });
  P.obstaculo(bigorna.x + .49 * cosF, bigorna.z - .49 * senF, .17, { t: 'bico' });
  P.obstaculo(-16.4, 4.6, 2.2, { t: 'forja' }); P.obstaculo(15, 7.6, 1.8, { t: 'barraca' });
  for (let i = 0; i < 12; i++) {
    const a = (i + .5) / 12 * 6.283, x = Math.sin(a) * 22, z = Math.cos(a) * 22;
    if (z < -12) continue;
    s.props.push({ t: 'poste', x, z, r: .4, rot: a, esc: 1, y: 0 }); P.obstaculo(x, z, .4, { t: 'poste' });
    P.luzes.push({ x: x * .97, z: z * .97, y: 3.1, cor: 0xffa850, f: 1, sala: 0 });
  }
  P.inicio = { x: 0, z: 11, yaw: Math.PI };
  P.prepararCaminho();
  return P;
};
})(typeof window !== 'undefined' ? window : globalThis);
