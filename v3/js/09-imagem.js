// Imagem: luz, sombra e acabamento do quadro. Desenha em alta faixa e fecha com oclusão, bruma rasteira, brilho e cor.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, { lim, mist, segue } = BT;
const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
const passe = (fs, un, o) => new T.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: 'varying vec2 vU;\n' + fs, uniforms: un, depthTest: false, depthWrite: false, blending: T.NoBlending }, o));
const v = x => ({ value: x }), cor = h => new T.Color(typeof h === 'string' ? '#' + h : h);

const PROF = `uniform sampler2D tD; uniform vec2 uTan; uniform vec2 uNF;
uniform vec2 uRes;
float lin(vec2 u){ float d=texture2D(tD,u).x; return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
vec3 vis(vec2 u){ u=(floor(u*uRes)+.5)/uRes; float z=lin(u); return vec3((u*2.-1.)*uTan*z,-z); }`;

const AO = PROF + `
uniform vec2 uPx;
void main(){ vec2 U=vU+uPx*.25;
  float d=texture2D(tD,U).x; if(d>=.99999){ gl_FragColor=vec4(1.,1.,0.,1.); return; }
  vec3 p=vis(U),a=vis(U+vec2(uPx.x,0.))-p,b=p-vis(U-vec2(uPx.x,0.)),c=vis(U+vec2(0.,uPx.y))-p,e=p-vis(U-vec2(0.,uPx.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
  float R=1.15,R2=R*R,rs=min(R/(-p.z)/uTan.y*.5,.16),asp=uTan.y/uTan.x,g=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,o=0.;
  for(int i=0;i<11;i++){ float k=(float(i)+.6)/11.,t=g+float(i)*2.39996; vec3 q=vis(U+vec2(cos(t)*asp,sin(t))*rs*k)-p; float l=dot(q,q),f=max(R2-l,0.); o+=f*f*f*max((dot(n,q)-.012-.0016*(-p.z))/(.02+l),0.); }
  gl_FragColor=vec4(max(0.,1.-o*2.6/(R2*R2*R2)*5./11.),clamp(-p.z/120.,0.,1.),0.,1.);
}`;
const AOB = `uniform sampler2D tA; uniform vec2 uPx;
void main(){ vec2 c=texture2D(tA,vU).xy; float s=0.,w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 q=texture2D(tA,vU+(vec2(x,y)+.5)*uPx).xy; float k=1./(.0004+abs(q.y-c.y)); s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`;

const DESCE = `uniform sampler2D tA; uniform vec2 uPx; uniform float uPri;
vec3 q(vec2 o){ return min(texture2D(tA,vU+o*uPx).rgb,vec3(24.)); }
vec3 karis(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); }
void main(){
  vec3 a=q(vec2(-2,2)),b=q(vec2(0,2)),c=q(vec2(2,2)),d=q(vec2(-2,0)),e=q(vec2(0)),f=q(vec2(2,0)),g=q(vec2(-2,-2)),h=q(vec2(0,-2)),i=q(vec2(2,-2)),j=q(vec2(-1,1)),k=q(vec2(1,1)),l=q(vec2(-1,-1)),m=q(vec2(1,-1)),s;
  if(uPri>.5){ s=karis((j+k+l+m)*.25)*.5+karis((a+b+d+e)*.25)*.125+karis((b+c+e+f)*.25)*.125+karis((d+e+g+h)*.25)*.125+karis((e+f+h+i)*.25)*.125; s=s/max(1.-max(s.r,max(s.g,s.b)),.04); float L=max(s.r,max(s.g,s.b)),x=clamp(L-.55,0.,.9); s*=max(x*x/1.8,L-1.)/max(L,1e-4); }
  else s=(j+k+l+m)*.125+e*.125+(b+d+f+h)*.0625+(a+c+g+i)*.03125;
  gl_FragColor=vec4(max(s,0.),1.);
}`;
const SOBE = `uniform sampler2D tA; uniform vec2 uPx; uniform float uF;
void main(){ vec3 s=texture2D(tA,vU).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?1.:-1.,i==0||i==2?1.:-1.); s+=texture2D(tA,vU+o*uPx).rgb; } s+=2.*(texture2D(tA,vU+vec2(uPx.x,0.)).rgb+texture2D(tA,vU-vec2(uPx.x,0.)).rgb+texture2D(tA,vU+vec2(0.,uPx.y)).rgb+texture2D(tA,vU-vec2(0.,uPx.y)).rgb); gl_FragColor=vec4(s/16.*uF,1.); }`;

const FECHA = PROF + BT.RUIDO + `
uniform sampler2D tC,tA,tB; uniform mat4 uCW; uniform vec3 uSalas[9]; uniform vec3 uNev,uNevL,uSom,uLuz; uniform float uTempo,uExp,uBrilho,uAO,uDen,uDenL,uBase,uAlt,uAb,uDes,uVer,uFlash,uLin,uTinta,uVin,uSat,uGrao,uFoco,uFocoD,uRecorta,uFun,uLonge; uniform vec2 uPx; uniform vec3 uCorF;
vec3 aces(vec3 c){ c*=.62/.6; c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
void main(){
  vec2 q=vU-.5; float r2=dot(q,q); vec3 c;
  if(uAb>.0005){ vec2 o=q*uAb*(.4+r2*3.); c=vec3(texture2D(tC,vU+o).r,texture2D(tC,vU).g,texture2D(tC,vU-o).b); } else c=texture2D(tC,vU).rgb;
  float d=texture2D(tD,vU).x,z=lin(vU);
  if(uFoco>.001){ float bo=clamp(abs(z-uFocoD)/uFocoD-.18,0.,1.)*uFoco; vec3 s=c; float w=1.; for(int i=0;i<18;i++){ float t=float(i)*2.4,k=sqrt((float(i)+.5)/18.)*bo*11.; vec3 e=texture2D(tC,vU+vec2(cos(t),sin(t))*k*uPx).rgb; s+=min(e,vec3(9.)); w+=1.; } c=s/w; }
  float ao=texture2D(tA,vU).x; float L=dot(c,vec3(.3,.55,.15)); c*=mix(vec3(1.),mix(vec3(.16,.12,.24),vec3(1.),ao),uAO*(1.-smoothstep(.7,2.4,L)));
  if(d<.99999){
    vec3 V=vec3((vU*2.-1.)*uTan*z,-z),P=(uCW*vec4(V,1.)).xyz,C=uCW[3].xyz; float D=length(P-C);
    float a=(C.y-uBase)/uAlt,b=max((P.y-uBase)/uAlt,uFun),k=b-a,m=(abs(k)<.01?exp(-a):(exp(-a)-exp(-b))/k)*D;
    float l=0.; for(int i=0;i<9;i++){ float e=distance(P.xz,uSalas[i].xy); l=max(l,smoothstep(e-3.,e+3.,uSalas[i].z)); }
    float n=ruido(vec3(P.x*.24+uTempo*.16,P.y*.3-uTempo*.05,P.z*.24+uTempo*.08))*.62+ruido(vec3(P.x*.66-uTempo*.12,P.y*.7,P.z*.66+uTempo*.2))*.38; n=mix(smoothstep(.24,.78,n),.5,uLonge*smoothstep(26.,80.,D));
    float f=1.-exp(-m*mix(uDen,uDenL,l)*(.12+n*1.65)); c=mix(c,mix(uNev,uNevL,l)*(.72+n*.55),clamp(f,0.,mix(.86,.7,l)));
  }
  c+=texture2D(tB,vU).rgb*uBrilho; c*=uExp;
  c=aces(c);
  float g=dot(c,vec3(.2627,.678,.0593)); c=mix(vec3(g),c,uSat*(1.-uDes*.8)); c=mix(c*uSom,c*uLuz,smoothstep(.0,.62,g)); c=mix(c,c*c*(3.-2.*c),.24);
  if(uLin>.01){ float an=atan(q.y,q.x*1.6),h=fract(sin(floor(an*46.)*91.7+floor(uTempo*22.)*13.1)*43758.5),w=fract(an*46.); float li=step(.62,h)*smoothstep(.0,.35,w)*smoothstep(1.,.55,w)*smoothstep(.12,.42,length(q*vec2(1.15,1.))-(1.-h)*.3); c=mix(c,vec3(.95,.96,1.),li*uLin*.62); }
  if(uTinta>.01){ float s=smoothstep(.10,.30,g+(fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9,78.2)))*43758.5)-.5)*.10); vec3 t=mix(vec3(.05,.04,.08),vec3(.93,.89,.80),s); float hot=smoothstep(.55,.95,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))*.5); t=mix(t,uCorF,hot); c=mix(c,t,uTinta); }
  float vi=smoothstep(.98,.22,length(q*vec2(1.08,1.18))); c*=mix(1.,vi,uVin); c=mix(c,vec3(.55,.02,.04)*(.25+g),uVer*smoothstep(.36,.78,length(q))); c=mix(c,vec3(1.,.97,.92),uFlash);
  c=clamp(c,0.,1.); c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))); vec3 gh=fract(vec3(gl_FragCoord.xyx+fract(uTempo*7.3)*97.)*.1031); gh+=dot(gh,gh.yzx+33.33); gl_FragColor=vec4(c+(fract((gh.x+gh.y)*gh.z)-.5)*uGrao,uRecorta>.5&&z>60.?0.:1.);
}`;

BT.Imagem = class {
  constructor(tela, q) {
    const r = this.r = new T.WebGLRenderer({ canvas: tela, antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' });
    r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false; r.setClearColor(0x05060e, 1);
    this.tela = tela; this.q = q == null ? 2 : q; this.esc = 1; this.t = 0; this.med = 16; this.quadro = 0; this.auto = true; this.gpu = 0; this.eq = r.getContext().getExtension('EXT_disjoint_timer_query_webgl2'); this.prova = this.espera = 0;
    this.cena = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, .15, 900); this.cena.fog = new T.FogExp2(0x20203a, .01);
    this.fsq = new T.Mesh(new T.BufferGeometry(), null); this.fsq.geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.fsq.geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.fsq.frustumCulled = false; this.camF = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cf = new T.Scene(); this.cf.add(this.fsq);
    const pr = { uTan: v(new T.Vector2()), uNF: v(new T.Vector2()), uRes: v(new T.Vector2()), tD: v(null) };
    this.pAO = passe(AO, Object.assign({ uPx: v(new T.Vector2()) }, pr)); this.pAB = passe(AOB, { tA: v(null), uPx: v(new T.Vector2()) }); this.pD = passe(DESCE, { tA: v(null), uPx: v(new T.Vector2()), uPri: v(0) }); this.pS = passe(SOBE, { tA: v(null), uPx: v(new T.Vector2()), uF: v(1) }, { blending: T.AdditiveBlending, transparent: true });
    this.u = Object.assign({ tC: v(null), tA: v(null), tB: v(null), uCW: v(this.cam.matrixWorld), uSalas: v(Array.from({ length: 9 }, () => new T.Vector3(1e4, 1e4, 0))), uNev: v(cor('4b4180')), uNevL: v(cor('9fc4e8')), uSom: v(new T.Vector3(.95, .96, 1.1)), uLuz: v(new T.Vector3(1.05, 1.0, .95)), uTempo: v(0), uExp: v(1.15), uBrilho: v(.55), uAO: v(1), uDen: v(.05), uDenL: v(.012), uBase: v(0), uAlt: v(.75), uAb: v(0), uDes: v(0), uVer: v(0), uFlash: v(0), uLin: v(0), uTinta: v(0), uVin: v(.62), uSat: v(1.12), uGrao: v(.016), uFoco: v(0), uFocoD: v(8), uRecorta: v(0), uFun: v(-2.2), uLonge: v(0), uPx: v(new T.Vector2()), uCorF: v(cor('d8402a')) }, pr);
    this.pF = passe(FECHA, this.u);
    // Luzes: lua com sombra, céu e chão, lanternas mais próximas e um clarão para os golpes.
    const s = this.sol = new T.DirectionalLight(0xffffff, 2.4); s.castShadow = true; const m = this.q > 1 ? 2048 : 1024; s.shadow.mapSize.set(m, m); this.raioS = 25; Object.assign(s.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 110 }); s.shadow.bias = -.0005; s.shadow.normalBias = .045; s.shadow.radius = 2.2; this.cena.add(s, s.target);
    this.ceu = new T.HemisphereLight(0x8090ff, 0x402c40, 1); this.cena.add(this.ceu);
    this.lamp = []; for (let i = 0; i < 6; i++) { const l = new T.PointLight(0xffa850, 0, 15, 1.7); l.userData = { a: null, f: 0 }; this.lamp.push(l); this.cena.add(l); } this.luzes();
    this.clarao = new T.PointLight(0xffa850, 0, 17, 1.6); this.cena.add(this.clarao); this.cl = { f: 0, k: 6 }; this.fontes = [];
    this.limpo = 0; this.tam(tela.clientWidth || 800, tela.clientHeight || 600);
  }
  luzes() { this.nl = this.q > 1 ? 6 : this.q > 0 ? 4 : 2; this.lamp.forEach((l, i) => { l.visible = i < this.nl; }); }
  rt(w, h, o) { return new T.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }, o)); }
  tam(w, h) {
    this.w = w; this.h = h; const pr = Math.min(G.devicePixelRatio || 1, this.q > 1 ? 1.75 : 1.25); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const W = Math.round(w * pr * this.esc), H = Math.round(h * pr * this.esc); if (this.W === W && this.H === H) return; this.W = W; this.H = H; this.solta();
    const dt = new T.DepthTexture(W, H, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter; this.A = this.rt(W, H, { depthBuffer: true, depthTexture: dt, samples: this.q > 0 ? 4 : 0 });
    const w2 = Math.ceil(W / 2), h2 = Math.ceil(H / 2), o = { type: T.UnsignedByteType }; this.O = this.rt(w2, h2, o); this.O2 = this.rt(w2, h2, o); this.B = []; let a = w2, b = h2; for (let i = 0; i < 6; i++) { this.B.push(this.rt(a, b)); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
  }
  solta() { for (const k of ['A', 'O', 'O2']) if (this[k]) { if (this[k].depthTexture) this[k].depthTexture.dispose(); this[k].dispose(); } if (this.B) this.B.forEach(b => b.dispose()); }
  // Ajusta luz e bruma ao lugar e assa o céu num mapa de reflexo.
  tema(tm, cen, luzes) {
    const c = this.cena; this.tm = tm; this.cen = cen; this.fontes = luzes || []; for (const l of this.lamp) { l.userData.a = null; l.userData.f = 0; l.intensity = 0; } this.limpo = tm.negra ? 1 : 0;
    this.sol.color.set('#' + tm.luz); this.dir = new T.Vector3(...tm.dir).normalize(); this.ceu.color.set('#' + tm.ceu); this.ceu.groundColor.set('#' + tm.chao); c.fog.color.set('#' + tm.nev); this.fogA = cor(tm.nev); this.fogB = cor(tm.baixoL || tm.baixo).lerp(cor(tm.meioL || tm.meio), .55);
    this.u.uNev.value.copy(cor(tm.nev)).multiplyScalar(tm.nevF || .8); this.u.uNevL.value.copy(cor(tm.baixoL || tm.baixo)).lerp(cor(tm.meioL || tm.meio), .4).multiplyScalar(.62); const q = tm.grade || {}; this.u.uSom.value.set(...(q.som || [.92, .95, 1.12])); this.u.uLuz.value.set(...(q.luz || [1.06, 1.0, .94])); this.u.uExp.value = q.exp || 1.42; this.u.uFun.value = tm.fundoB == null ? -2.2 : tm.fundoB; this.u.uLonge.value = tm.longe || 0; this.u.uSat.value = q.sat || 1.12;
    this.u.uSalas.value.forEach((s, i) => { const r = cen.P.salas[i]; r ? s.set(r.cx, r.cz, 0) : s.set(1e4, 1e4, 0); });
    if (this.amb) this.amb.dispose(); const pm = new T.PMREMGenerator(this.r), e = new T.Scene(), pai = cen.dome.parent; e.add(cen.dome);
    const lz = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color(5.5, 2.6, .9) })); for (const [x, y, z, s] of [[9, 1.4, 3, 2], [-8, 1.6, -5, 2], [3, 1.2, -9, 1.6], [-4, 2, 9, 1.8]]) { const m = lz.clone(); m.position.set(x, y, z); m.scale.setScalar(s); e.add(m); } const ch = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: cor(tm.chao).multiplyScalar(.5) })); ch.position.y = -2; e.add(ch);
    try {
      this.amb = pm.fromScene(e, .03, .1, 900);
    } finally {
      if (pai) pai.add(cen.dome); else e.remove(cen.dome);
      lz.geometry.dispose(); lz.material.dispose(); ch.geometry.dispose(); ch.material.dispose();
      pm.dispose();
    }
    c.environment = this.amb.texture;
  }
  clareia(x, y, z, c, f, k) { f *= .3; if (f < this.cl.f * .7) return; this.clarao.position.set(x, y, z); this.clarao.color.set(c); this.cl.f = f; this.cl.k = k || 7; }
  // Luz e bruma acompanham quem joga.
  segue(alvo, P, dt, s) {
    this.t += dt; const u = this.u, x = alvo.x, y = alvo.y, z = alvo.z, tm = this.tm, L = s ? lim(s.onda / (s.R * .9), 0, 1) : tm.negra ? 1 : this.limpo; this.limpo = segue(this.limpo, L, 2.2, dt); const k = this.limpo; if (this.cen.uCeu) this.cen.uCeu.uLimpo.value = k;
    const R = this.raioS, m = this.sol.shadow.mapSize.x, tx = 2 * R / m, a = new T.Vector3(), dir = this.dir, dr = a.crossVectors(new T.Vector3(0, 1, 0), dir).normalize().clone(), up = new T.Vector3().crossVectors(dir, dr), p = new T.Vector3(x, y, z), q = Math.round(p.dot(dr) / tx) * tx, w = Math.round(p.dot(up) / tx) * tx, e = p.dot(dir); p.copy(dr).multiplyScalar(q).addScaledVector(up, w).addScaledVector(dir, e);
    this.sol.target.position.copy(p); this.sol.position.copy(p).addScaledVector(dir, 55); this.sol.target.updateMatrixWorld(); this.sol.intensity = tm.fl * mist(.82, 1.18, k); this.ceu.intensity = tm.fh * mist(.86, 1.3, k);
    this.cena.fog.color.copy(this.fogA).lerp(this.fogB, k * .75).multiplyScalar(.8); this.cena.fog.density = mist(tm.den, tm.denL, k); u.uBase.value = segue(u.uBase.value, y, 3, dt); u.uDen.value = tm.bruma == null ? .055 : tm.bruma; u.uDenL.value = tm.brumaL == null ? .014 : tm.brumaL;
    if (P && P.tema !== 'nexus') P.salas.forEach((r, i) => { if (i < 9) u.uSalas.value[i].z = r.onda || (r.cruz ? -4 : 0); }); else u.uSalas.value[0].z = 99;
    // As lanternas mais próximas ganham luz de verdade; a troca é gradual para não piscar.
    const n = this.nl, d = this.fontes.map(f => [f, (f.x - x) ** 2 + (f.z - z) ** 2 - f.f * 14]).sort((g, h) => g[1] - h[1]).slice(0, n).map(g => g[0]);
    for (const l of this.lamp) { const o = l.userData; if (!l.visible) continue; if (o.a && !d.includes(o.a)) { o.f -= dt * 3; if (o.f <= 0) { o.a = null; o.f = 0; } } else if (o.a) o.f = Math.min(1, o.f + dt * 2.5); if (!o.a) { const g = d.find(f => !this.lamp.some(j => j.userData.a === f)); if (g) { o.a = g; o.f = 0; l.position.set(g.x, g.y, g.z); l.color.set(g.cor); } } else if (o.a.muda) l.color.set(o.a.cor); l.intensity = o.a ? 17 * o.a.f * o.f * (.86 + .14 * Math.sin(this.t * 9 + o.a.x) * Math.sin(this.t * 5.3 + o.a.z)) : 0; }
    this.cl.f *= Math.exp(-this.cl.k * dt); this.clarao.intensity = this.cl.f;
  }
  passa(m, alvo) { this.fsq.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cf, this.camF); }
  // Troca a qualidade sem recarregar: resolução, sombra, suavização e oclusão.
  qualidade(q) { this.q = q; this.esc = 1; this.gpu = 0; this.prova = this.espera = 0; this.luzes(); const m = q > 1 ? 2048 : 1024, s = this.sol.shadow; if (s.mapSize.x !== m) { s.mapSize.set(m, m); if (s.map) { s.map.dispose(); s.map = null; } } this.W = 0; this.tam(this.w, this.h); }
  // Copia o quadro para uma tela 2D com o fundo transparente.
  foto() { const W = this.W, H = this.H, rt = this.rt(W, H, { type: T.UnsignedByteType }), b = new Uint8Array(W * H * 4); this.u.uRecorta.value = 1; this.desenha(0, rt); this.u.uRecorta.value = 0; this.r.readRenderTargetPixels(rt, 0, 0, W, H, b); rt.dispose(); this.r.setRenderTarget(null); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const d = g.createImageData(W, H); for (let y = 0; y < H; y++) d.data.set(b.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(d, 0, 0); return c; }
  desenha(dt, alvo) {
    const r = this.r, c = this.cam, u = this.u, W = this.W, H = this.H, cron = this.cronometra(dt); r.info.reset(); c.updateMatrixWorld(); const t = Math.tan(c.fov * Math.PI / 360); u.uTan.value.set(t * c.aspect, t); u.uNF.value.set(c.near, c.far); u.uRes.value.set(W, H); u.uTempo.value = this.t;
    r.setRenderTarget(this.A); r.clear(); r.render(this.cena, c); u.tD.value = this.A.depthTexture; r.autoClear = false;
    if (this.q > 0) { this.pAO.uniforms.uPx.value.set(1 / W, 1 / H); this.passa(this.pAO, this.O); this.pAB.uniforms.tA.value = this.O.texture; this.pAB.uniforms.uPx.value.set(2 / W, 2 / H); this.passa(this.pAB, this.O2); u.uAO.value = 1; } else u.uAO.value = 0;
    const B = this.B, D = this.pD.uniforms, S = this.pS.uniforms; let a = this.A; for (let i = 0; i < B.length; i++) { D.tA.value = a.texture; D.uPx.value.set(1 / a.width, 1 / a.height); D.uPri.value = i ? 0 : 1; this.passa(this.pD, B[i]); a = B[i]; }
    for (let i = B.length - 1; i > 0; i--) { S.tA.value = B[i].texture; S.uPx.value.set(1 / B[i].width, 1 / B[i].height); S.uF.value = .86; this.passa(this.pS, B[i - 1]); }
    u.tC.value = this.A.texture; u.tA.value = this.O2.texture; u.tB.value = B[0].texture; u.uPx.value.set(1 / W, 1 / H); this.passa(this.pF, alvo || null); r.autoClear = true;
    if (cron) r.getContext().endQuery(this.eq.TIME_ELAPSED_EXT); if (this.auto && dt > 0 && dt < .2) this.dosa(dt);
  }
  // A própria placa conta o tempo de um quadro em cada seis.
  cronometra(dt) {
    const E = this.eq, g = this.r.getContext(); if (!E || !this.auto || !(dt > 0)) return false; if (this.pq) { if (!g.getQueryParameter(this.pq, g.QUERY_RESULT_AVAILABLE)) return false; if (!g.getParameter(E.GPU_DISJOINT_EXT)) { const v = g.getQueryParameter(this.pq, g.QUERY_RESULT) / 1e6; if (v < 200) this.gpu += (v - this.gpu) * (this.gpu ? .22 : 1); } g.deleteQuery(this.pq); this.pq = null; }
    if (this.quadro % 6) return false; g.beginQuery(E.TIME_ELAPSED_EXT, this.pq = g.createQuery()); return true;
  }
  // Baixa a resolução quando a placa não acompanha e devolve quando sobra. O intervalo entre quadros sozinho engana: há navegador que trava em 30 por segundo com a placa folgada.
  dosa(dt) {
    this.med += (dt * 1000 - this.med) * .04; if (++this.quadro < 90) return; this.quadro = 0; let e = this.esc; if (this.gpu) { if (this.gpu > 12.5) { if (e > .56) e = Math.max(.55, e * Math.max(.8, Math.sqrt(10.5 / this.gpu))); else if (this.q > 0 && !this.escolhida) { this.qualidade(this.q - 1); return; } } else if (this.gpu < 7.5) e = Math.min(1, e + .08); }
    else if (this.prova) { this.prova = 0; if (this.med > this.antes * .92) { e = this.escA; this.espera = 20; } } else if (this.med > 21 && e > .56 && --this.espera < 0) { this.prova = 1; this.antes = this.med; this.escA = e; e = Math.max(.55, e - .2); } else if (this.med < 13.5) e = Math.min(1, e + .06);
    if (e !== this.esc) { this.esc = e; this.tam(this.w, this.h); }
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
