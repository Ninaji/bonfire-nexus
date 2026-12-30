// Brinvalde • X03. PROPOSTA de encenação sobre a planta sorteada do combate.
// Referências locais em mapas/cidades/brinvalde.js e mapas/brinvalde.jpg.
// Atlas do Bonfire, brinvalde • Regiões, O Código de Clarões, Casa de
// Passagem Boreal, Moinhos do Degelo e Casa do Mel & Resinas.
(function (B,T) {
'use strict';
const {Forma,geo,mist,lim,suave}=B, {PECAS,torto}=B.KITC;
const {sin,cos,atan2,hypot,PI,abs,max,min,ceil,floor}=Math, TAU=2*PI;
const lados=[-1,1], cal='ede3ce', granito='818487', viga='513636', freixo='a3653a',
  ferro='273945', bronze='cc8946', azul='296490', verde='287566', neve='e6f3ff', mel='ffb74f';
const degrau=(a,b,v)=>suave(lim((v-a)/(b-a),0,1));
const cota=(c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
const ponto=(c,t,u=0)=>[c.ax+c.dx*t+c.dz*u,c.az+c.dz*t-c.dx*u];
const rumo=c=>atan2(c.dx,c.dz);
function bloco(F,cor,x,y,z,w,h,d,luz=0) {
  F.em(x,y,z).cor(cor,0,luz).caixa(w,h,d,0).sai();
}
function vara(F,cor,p,q,r,luz=0,n=4) {F.cor(cor,0,luz).curva([p,q],r,n);}
function massa(F,cor,x,y,z,r,h,n=6) {
  F.em(x,y,z,0,F.S.n()*TAU).cor(cor); torto(F,r,n,3,.33,h/r); F.sai();
}

// A mesma malha cobre as praças, ruas, quintais e barrancos. Os quatro
// canais guardam distância à rua, distância à praça, raio e face da encosta.
function solo(a) {
  const m=new T.MeshStandardMaterial({roughness:.94});
  m.customProgramCacheKey=()=>'brinvalde-'+a;
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 via; varying vec4 vVia; varying vec3 vR;\n'+s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvVia=via;vR=position;');
    s.fragmentShader=`
      varying vec4 vVia; varying vec3 vR;
      float gr(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float mancha(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(gr(i),gr(i+vec2(1,0)),f.x),mix(gr(i+vec2(0,1)),gr(i+1.),f.x),f.y);
      }
      vec3 calcar(vec2 p,float aa){
        vec2 q=p/vec2(1.18,.64);q.x+=floor(q.y)*.5;
        vec2 id=floor(q),u=abs(fract(q)-.5);u=max(u-vec2(.372,.294),vec2(0.))*vec2(1.18,.64);
        float junta=smoothstep(.092-aa,.13+aa,length(u));
        return vec3(.77+gr(id)*.44,junta,0.);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=vR.xz;
      float lote=mancha(p*.12),meio=mancha(p*.53),grao=mancha(p*4.3)*.72+mancha(p*15.)*.28;
      float ruido=(meio-.5)*1.68+(grao-.5)*.77+(lote-.5)*1.96;
      float aa=min(.12,length(fwidth(p))*.43);
      float r=vVia.y, limite=min(vVia.x,r-vVia.z);
      float rua=1.-smoothstep(-.52,.47,limite+ruido);
      vec3 corvia=vec3(${B.rgb(['c3986f','8997a8','ac8264'][a])});
      vec3 corfora=vec3(${B.rgb(['7b9a47','d3e7fa','4f874c'][a])});
      vec3 laje=calcar(p+ruido*.046,aa);
      float desgaste=smoothstep(-1.75,.29,limite+ruido*1.46);
      vec3 calcada=corvia*mix(laje.x*(1.-.54*laje.y),1.,desgaste*.82+aa*.63);
      float anel=abs(r-vVia.z+.77);
      float bronze=1.-smoothstep(.026,.074+aa,min(anel,abs(anel-.29)));
      calcada=mix(calcada,vec3(.70,.38,.16),bronze*.7);
      vec3 relva=corfora*(.64+.62*lote+.22*meio);
      ${a===1 ? `
        relva*=vec3(.83+.27*grao,.9+.19*grao,1.);
        calcada=mix(calcada,relva,smoothstep(.5,.94,lote*.62+meio*.32+grao*.18)*.8);
      `:`
        relva*=mix(vec3(.41,.68,.79),vec3(1.3,1.14,.72),meio);
        relva=mix(relva,vec3(.53,.38,.082),smoothstep(.58,.94,grao)*.49);
      `}
      vec3 rocha=vec3(${B.rgb(a===1?'537da3':'866553')})*(.66+.58*meio+.39*mancha(vec2(p.x+p.y,vR.y*1.8)));
      vec3 terra=mix(relva,calcada,rua);
      ${a===0?'terra=mix(terra,vec3(.27,.19,.095),1.-smoothstep(-1.51,-.83,vR.y));':''}
      float umido=smoothstep(.61,.8,lote*.6+meio*.38+grao*.1)*rua*(1.-laje.y);
      diffuseColor.rgb=mix(terra,rocha,smoothstep(.57,.89,vVia.w))*(.78+.46*grao-.29*umido);
    `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.89-.59*umido;');
  };
  return m;
}

class Espigao {
  constructor(P) {
    this.P=P; this.a=P.andar; this.lotes=[]; this.pontes=new Map();
    this.S=new B.Sorte(P.semente*31+this.a+8);
    this.agua=min(...P.salas.map(s=>s.y))-1.65;
    this.x0=min(...P.salas.map(s=>s.cx)); this.x1=max(...P.salas.map(s=>s.cx));
    this.z0=min(...P.salas.map(s=>s.cz)); this.z1=max(...P.salas.map(s=>s.cz));
    if(!this.a)this.canal();
    if(this.a<2) this.mirante();
    else this.copas();
    for(const s of P.salas)this.bairro(s);
    this.terreno();
  }
  livre(x,z,r) {
    return this.P.formas.every(f=>geo.sd(f,x,z)>r+1.3) &&
      this.lotes.every(p=>hypot(x-p.x,z-p.z)>p.r+r+.55);
  }
  por(k,s,x,z,r,t,y) {
    if(!this.livre(x,z,r)||(!this.a&&abs(z-this.rio(x))<r+8&&k!=='moinho'))return;
    const p={k,s,x,z,r,t,y};this.lotes.push(p);return p;
  }
  rio(x) {return -31+2.14*sin(x*.071)+1.04*cos(x*.139+.72);}
  canal() {
    for(const c of this.P.corr) {
      if(abs(c.dz)<.85||this.P.salas[c.a].gy+this.P.salas[c.b].gy!==1)continue;
      let u=(c.sa+c.sb)*.5;
      for(let i=0;i<6;i++){const [x,z]=ponto(c,u);u+=(this.rio(x)-z)/c.dz;}
      this.pontes.set(c,[max(c.sa+1.2,u-13.3),min(c.sb-1.2,u+13.3)]);
      if(c.a===0) {
        for(const off of [-13.2,-16,14.6,18.4]){
          const x=ponto(c,u)[0]+off;
          if(this.por('moinho',this.P.salas[1],x,this.rio(x)-10.15,5.62,0,this.agua+.92))break;
        }
      }
    }
  }
  mirante() {
    // Prever a vista logo na chegada mesmo quando a receita começa a leste.
    const c=this.P.corr[0],alvo=this.P.salas[1];
    for(const t of [c.L+35,c.L+43,c.L+28,c.L+17,c.L+48]){
      for(const l of [21,-21,27,-28,35,-35]) {
        const [x,z]=ponto(c,t,l);
        if(this.por('farol',alvo,x,z,6.6,rumo(c)+PI,alvo.y+2.32))return;
      }
    }
  }
  copas() {
    for(const c of [this.P.corr[0],this.P.corr.at(-1)]) {
      const fim=c.a!==0,s=this.P.salas[c.b];
      for(const d of fim?[c.L+s.R+9,c.L+s.R+13]:[31,37,25]){
        const l=fim?14:10,u=ponto(c,d,l),v=ponto(c,d,-l);
        if(!this.livre(...u,5.1)||!this.livre(...v,5.1))continue;
        const a=this.por('copa',s,...u,5.1,rumo(c),s.y);
        a.ate=this.por('copa',s,...v,5.1,rumo(c),s.y);break;
      }
    }
  }
  bairro(s) {
    const a=this.a, S=this.S,c=this.P.corr.find(q=>q.b===s.id)||this.P.corr[0], e=s.id===0;
    const poe=(k,t,r,dist,h)=>{
      for(const d of [s.R+r+dist,s.R+r+dist+2.5,s.R+r+dist+5]){
        const p=this.por(k,s,s.cx+d*sin(t),s.cz+d*cos(t),r,t+PI,s.y+h);
        if(p)return p;
      }
    };
    const dir=rumo(c);
    if(e){
      for(const l of lados){
        const k=l===-1?(a===2?'elfo':'chale'):a===0?'campo':a===1?'posto':'mel';
        poe(k,dir+l*.76,k==='campo'?5.6:5.2,1.6,.24);
        poe(!a?(l===-1?'estufa':'chale'):a===1?'chale':'elfo',dir+l*1.51,5.36,2.25,.7);
      }
    }
    if(!a&&s.id===1)poe('casa',dir-.71,7.36,1.12,.25);
    if(s.tipo==='arena')for(const b of lados)poe('elfo',dir+b*.79,5.47,1.12,.42);
    const ks=a===0?['chale','banca','chale','posto','banca','chale']:
      a===1?['chale','posto','chale','posto']:['elfo','posto','mel','elfo','posto'];
    if(!e)for(let i=0;i<ks.length;i++){
      const k=ks[i],r=k==='banca'?3.4:k==='posto'?3.23:5.42;
      poe(k,dir+.56+i*TAU/ks.length,r,S.entre(1.4,3.8),S.entre(.06,.37));
    }
    if(a<2)for(let i=0;i<5;i++){
      const k=!a&&s.gy===0?'campo':'longe';
      poe(k,dir+i*1.27+.46,5.16,S.entre(12,18),k==='campo'?.94:S.entre(3.7,7.8));
    }
  }
  amostra(x,z) {
    let d=1e4, y=0, via=99, centro=99, raio=0;
    for(const s of this.P.salas){
      const l=geo.sd(s.f,x,z),r=hypot(x-s.cx,z-s.cz);
      if(l<d){d=l;y=s.y;}
      if(r<centro){
        centro=r;
        raio=s.R*(s.id===0?.47:s.tipo==='arena'?.86:.64);
      }
    }
    const sala=d;
    for(const c of this.P.corr){
      const dx=x-c.ax,dz=z-c.az,t=dx*c.dx+dz*c.dz,u=abs(dx*c.dz-dz*c.dx);
      const l=max(-t,t-c.L,u-c.meia);
      via=min(via,max(c.a===0?-t-22:-t,t-c.L,u-c.meia+.33));
      if(t<c.sa-.6||t>c.sb+.6||l>d)continue;
      d=l;y=cota(c,t);
    }
    // Mantém uma faixa plana além do último ponto de contato. No exterior
    // as cotas sobem em patamares de rocha e afloramentos assimétricos.
    const a=this.a,ruido=sin(.15*x-.09*z)+cos(.24*z+.13*x)+.45*sin(.46*x+.16*z);
    const ond=sin(x*.071)*cos(z*.048)+.58*sin((x+z)*.091),h=d+ruido;
    const alto=degrau(4,13,h)*(a===1?5.8:2.65)+degrau(13,19,h)*(a===1?4.5:2.7);
    y=y*(1-degrau(3,19,d))+degrau(2.31,9,d)*(alto+ond*1.5+ruido*.58);
    y+=degrau(25,87,h)*(15+ond*8+ruido*3.3);
    if(a!==2)y+=degrau(32,79,this.z0-z)*(15+12*ond+2*ruido);
    let nivel=y,encaixe=0;
    for(const p of this.lotes) {
      const dx=x-p.x,dz=z-p.z;
      if(abs(dx)>p.r+7||abs(dz)>p.r+7)continue;
      const l=hypot(dx,dz);
      const apoio=(1-degrau(p.r+.42,p.r+5.6,l))*degrau(2.29,3.2,d);
      if(apoio>encaixe){encaixe=apoio;nivel=p.y;}
      if(p.k!=='campo'&&p.k!=='copa'&&p.k!=='longe'){
        const c=cos(p.t),s=sin(p.t),v=dx*s+dz*c;
        via=min(via,max(-v,v-p.r-10,abs(dx*c-dz*s)-1.1));
      }
    }
    y=mist(y,nivel,encaixe);
    if(!a)y=mist(y,this.agua-1.66,(1-degrau(5.7,10.32,abs(z-this.rio(x))))*degrau(2.3,5,sala));
    return [y,via,centro,raio];
  }
  terreno() {
    const grade=(p,q)=>{
      const u=[];
      for(let j=floor(p)-32;j<q+33;j+=1.54)u.push(j);
      for(let j=0;j<22;j++){const k=1.54+j*.47;u.unshift(u[0]-k);u.push(u.at(-1)+k);}
      return u;
    };
    const X=this.X=grade(this.x0,this.x1),Z=this.Z=grade(this.z0,this.z1),H=this.H=[];
    const g=new T.BufferGeometry(),p=[],ind=[],v=[],w=X.length;
    for(let j=0;j<Z.length;j++)for(let i=0;i<w;i++){
      const n=H.length,x=X[i],z=Z[j],[y,via,r,l]=this.amostra(x,z);
      p.push(x,y,z); H.push(y);v.push(via,r,l,0);
      if(i&&j)ind.push(n-w-1,n-1,n,n-w-1,n,n-w);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ind);g.computeVertexNormals();
    for(let j=0;j<H.length;j++)v[j*4+3]=1.7*(1-g.attributes.normal.getY(j));
    g.setAttribute('via',new T.Float32BufferAttribute(v,4));
    this.chao=new T.Mesh(g,solo(this.a));this.chao.receiveShadow=true;
  }
  altura(x,z) {
    // Interpola nos próprios triângulos, inclusive nas encostas.
    const indice=(a,p)=>{
      let i=0,j=a.length-1;
      while(i+1<j){const k=(i+j)>>1;if(a[k]>p)j=k;else i=k;}
      return i;
    };
    const {X,Z,H}=this,i=indice(X,x),j=indice(Z,z),w=X.length,n=i+j*w;
    const u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j]);
    return H[n]*(1-max(u,v))+H[n+w+1]*min(u,v)+H[n+(u>v?1:w)]*abs(u-v);
  }
}

// Vidro grosso com cobertura de ferro. Nos caminhos, as luzes azuis são
// mantidas acima dos olhos. A luz de janela é cor de mel.
function lampiao(F,h,passo=false) {
  const cor=passo?'61e7ff':mel;
  bloco(F,ferro,0,h*.5-.16,0,.17,h+.24,.17);
  bloco(F,granito,0,.11,0,.47,.46,.47);
  F.cor(ferro).lofa([[h-.33,.14],[h-.24,.38],[h-.18,.37]],6);
  F.cor(cor,0,3.35).lofa([[h-.17,.24],[h+.29,.31]],6);
  F.cor(ferro).lofa([[h+.29,.45],[h+.38,.41],[h+.62,.08]],6);
  F.cor(bronze,.42).lofa([[h+.58,.11],[h+.79,.06]],6);
  if(passo) {
    for(const b of lados) {
      F.em(0,h-.58,0,0,0,b*.28);
      bloco(F,azul,b*.12,-.51,0,.16,.99,.074);
      bloco(F,'8fddff',b*.12,-.88,0,.17,.086,.079,.29);
      F.sai();
    }
    bloco(F,bronze,0,h-.58,0,.28,.14,.28);
  }
}
function janela(F,x,y,z,d=1) {
  F.em(x,y,z,0,0,0,d);
  bloco(F,viga,0,0,0,1.26,1.61,.16);
  bloco(F,mel,0,.03,.103,.94,1.27,.07,1.85);
  bloco(F,freixo,0,0,.16,.084,1.38,.08);
  bloco(F,freixo,0,.19,.16,1.05,.103,.08);
  bloco(F,viga,0,-.78,.13,1.54,.143,.34);
  F.sai();
}
function porta(F,z) {
  bloco(F,viga,0,1.41,z,1.98,2.89,.22);
  bloco(F,freixo,0,1.29,z+.15,1.56,2.48,.14);
  for(const y of [.36,2.02])bloco(F,ferro,0,y,z+.251,1.56,.11,.08);
  bloco(F,bronze,.52,1.19,z+.29,.14,.23,.12,.2);
  bloco(F,granito,0,-.16,z+.23,2.31,.62,1.16);
}
function telhado(F,w,h,y,d,cor,geada=false) {
  const a=atan2(h,w);
  for(const b of lados) {
    F.em(b*w/2,y+h/2,0,0,0,-b*a);
    const l=hypot(w,h);
    bloco(F,viga,0,-.152,0,l+.04,.31,d);
    bloco(F,cor,0,.067,0,l,.19,d+.09);
    if(geada)bloco(F,neve,-b*.31,.21,0,l-.61,.19,d-.12);
    for(const r of lados)bloco(F,freixo,0,-.06,r*(d*.5+.071),l+.06,.26,.12);
    F.sai();
  }
  bloco(F,geada?neve:cor,0,y+h+.18,0,.48,.35,d+.38);
}
function chale(F,k,gelo=false) {
  const casa=k==='casa',longe=k==='longe',h=casa?6.04:4.44;
  const parede=F.S.um([cal,'dfcea8','d4bf9d']),telha=F.S.um(['2b577c','284872','467093']);
  bloco(F,'746d68',0,-.92,0,6.83,2.77,5.8);
  bloco(F,parede,0,h*.5+.24,0,6.63,h-.39,5.57);
  F.em(0,h,0).cor(parede).chapa([[-3.32,-.1],[3.32,-.1],[0,3.42]],5.58).sai();
  telhado(F,4,4.01,h-.64,7.36,telha,gelo);
  bloco(F,'98533a',2.24,h+1.47,-1.45,.8,3.9,.87);
  bloco(F,'5f4240',2.24,h+3.48,-1.45,1.05,.26,1.06);
  for(const b of lados) {
    bloco(F,viga,0,h-.08,2.84*b,6.77,.27,.23);
    for(const z of lados)bloco(F,viga,3.27*b,h*.5,2.76*z,.24,h,.24);
    janela(F,b*2.1,1.91,2.82,.84);
    if(longe)continue;
    F.em(3.33*b,0,0,0,b*PI/2);
    for(const x of lados)janela(F,x*1.44,1.97,0,.83);
    F.sai();
    bloco(F,viga,b*1.18,h*.51,2.81,.19,h,.21);
    vara(F,viga,[b*1.18,h,2.86],[b*2.82,h-1.34,2.86],.14);
    if(casa)janela(F,b*2,4.55,2.81,.83);
  }
  janela(F,0,h+1.08,2.87,.91);
  if(k==='moinho'){
    // Eixo embutido na fachada do canal. A entrada dá para o pátio atrás.
    F.em(0,0,0,0,PI);porta(F,2.81);F.sai();
    bloco(F,viga,0,1.55,2.84,1.32,1.34,.23);
    return;
  }
  porta(F,2.81);
  if(!longe){
    F.em(0,3.23,3.46,.32);
    bloco(F,telha,0,0,0,3.37,.25,1.85);
    F.sai();
    for(const b of lados)pilar(F,b*1.42,4.08,2.97);
    if(casa) {
      for(const b of lados) {
        F.em(b*3.49,0,0);
        bloco(F,'caba93',b*.84,1.91,0,2.26,4,5.41);
        F.em(b*1.11,4.41,0,0,0,-b*.56);
        bloco(F,telha,0,0,0,4.29,.21,6.81);F.sai();
        janela(F,b*.83,1.87,2.72);
        F.sai();
      }
    }
  }
}
function pilar(F,x,z,h) {
  bloco(F,viga,x,h*.5-.2,z,.19,h+.45,.19);
  bloco(F,bronze,x,h-.36,z,.23,.19,.23);
}
function banca(F,posto) {
  const h=2.72;
  for(const b of lados)for(const q of lados)pilar(F,b*2.03,q*1.19,h);
  if(posto) {
    telhado(F,2.48,1.8,h,3.43,azul);
    bloco(F,'6a4435',0,1.26,-1.2,4.12,3.09,.25);
    bloco(F,freixo,0,.51,-.53,3.96,.26,.94);
    for(let i=0;i<3;i++) {
      bloco(F,viga,(i-1)*1.41,.147,-.58,.19,.67,.72);
      for(let j=0;j<2;j++)vara(F,'8f4b29',[1.26+j*.32,.34+i*.29,-.32],[1.26+j*.32,.34+i*.29,1.09],.19,0,6);
    }
    F.em(-1.68,0,.85);lampiao(F,1.82);F.sai();
  } else {
    const cor=F.S.um([azul,'aa4332',verde]);
    for(let i=-4;i<=4;i++){
      const x=i*.56,c=i%2?cal:cor;
      F.em(x,h+.2,0,.21);bloco(F,c,0,0,0,.557,.17,3.41);F.sai();
      bloco(F,c,x,h-.245,1.64,.557,.37,.11);
    }
    bloco(F,freixo,0,.35,.84,4.14,1.29,1.03);
    bloco(F,viga,0,1.02,.84,4.42,.16,1.19);
    for(let i=-4;i<=4;i++)massa(F,i<0?'ae4030':'e59c31',i*.43,1.33,.83,.264,.25,5);
  }
}

function estufa(F) {
  bloco(F,'857366',0,-.22,0,6.36,1.49,6.7);
  F.cor('83cdaa',.22,.23).chapa([[-3,.49],[3,.49],[3,2.9],[0,4.59],[-3,2.9]],6.5);
  for(const b of lados){
    for(const z of [-3.31,-1.64,0,1.64,3.31]) {
      bloco(F,ferro,b*3,1.67,z,.14,2.56,.13);
      vara(F,ferro,[b*3.12,2.88,z],[0,4.68,z],.11);
    }
    for(const x of [-1.53,0,1.53])bloco(F,ferro,x,1.78,b*3.29,.11,2.64,.12);
    bloco(F,ferro,0,2.94,b*3.29,6.2,.16,.12);
    bloco(F,ferro,b*3,2.94,0,.16,.16,6.8);
  }
  bloco(F,ferro,0,4.62,0,.21,.18,6.85);
}
function campo(F) {
  for(let i=-3;i<=3;i++){
    const cor=i%2?'d0a438':'a4aa36',x=i*1.11;
    bloco(F,'825637',x,-.4,0,1.08,1,7.41);
    for(let j=0;j<126;j++){
      const u=x+F.S.entre(-.41,.41),z=F.S.entre(-3.61,3.61),y=F.S.entre(.55,1.14);
      const p=[u-.138,.05,z],q=[u+.137,.05,z],r=[u+.19,y,z+.11];
      F.cor(j%2?'f5ce5b':cor).tri(p,q,r);F.tri(q,p,r);
    }
  }
}
function roda(cen,p) {
  const F=new Forma(357),r=2.86;
  for(let i=0;i<16;i++){
    F.em(0,0,0,0,0,i*TAU/16);
    bloco(F,freixo,0,r,0,1.11,.17,1.14);
    for(const b of lados) {
      bloco(F,viga,0,r-.15,.5*b,1.14,.34,.18);
      if(i%2===0)bloco(F,viga,0,1.4,.49*b,.22,2.69,.17);
    }
    F.sai();
  }
  vara(F,bronze,[0,0,-1.67],[0,0,.91],.39,0,8);
  const m=new T.Mesh(F.geo(),cen.materialFundo);
  m.position.set(p.x,cen.vale.agua+2.47,p.z+4.36);
  cen.g.add(m);cen.movimentos.push(t=>m.rotation.z=t*.32);
}
function torre(F,esc=1) {
  F.em(0,0,0,0,0,0,esc);
  F.cor('d7ccbc').lofa([[-12,2.8],[6.8,2.45],[7.04,2.8],[7.61,2.8]],10);
  F.cor('254267').lofa([[7.62,3.1],[8.28,2.6],[12.4,.08]],10);
  F.cor(bronze,.26).lofa([[12.3,.21],[13.36,.03]],6);
  for(let i=0;i<5;i++) {
    F.em(0,5.19,0,0,i*TAU/5);
    bloco(F,ferro,0,0,2.37,.38,1.34,.21);F.sai();
  }
  F.sai();
}
function farol(cen,F,p) {
  // A lanterna fica fixa. Seis braços levam os prismas ao redor dela.
  F.cor('919097').lofa([[-4,4.21],[.48,3.97],[.76,3.41],[1.29,3.35]],12);
  F.cor(cal).lofa([[1.28,3.16],[3.1,2.75],[13.2,2.14],[14.1,3.25],[14.68,3.22]],12);
  for(const [h,r] of [[1.4,3.46],[3.1,2.93],[12.71,2.38],[14.55,3.44]]) {
    F.cor(ferro).lofa([[h-.219,r],[h+.18,r]],12);
    F.cor(bronze,.43).lofa([[h+.08,r+.05],[h+.21,r+.05]],12);
  }
  for(let i=0;i<12;i++) {
    F.em(0,0,0,0,i*TAU/12);
    const h=4.3+(i%3)*2.87;
    bloco(F,ferro,0,h,2.67-(h-3.1)*.061,.38,1.48,.18);
    bloco(F,mel,0,h,2.78-(h-3.1)*.061,.19,1.14,.08,1.25);
    vara(F,ferro,[0,11.78,2.12],[0,14.08,3.13],.14);
    bloco(F,ferro,0,15.37,2.98,.11,1.31,.11);
    F.sai();
  }
  F.cor(ferro).lofa([[15.92,3.14],[16.06,3.14]],12,{t0:0,t1:0});
  F.cor('a0efff',0,4.3).lofa([[14.68,.49],[16.42,1.32],[18.66,.01]],8);
  const A=new Forma(171);
  for(let i=0;i<6;i++){
    A.em(0,0,0,0,i*TAU/6);
    vara(A,bronze,[0,-1.72,.32],[0,.08,3.68],.14);
    A.em(0,.52,3.78,-.41);
    A.cor(ferro).chapa([[0,-1.39],[.63,0],[0,2.1],[-.63,0]],.19);
    A.em(0,0,.14).cor('8edfff',.26,1.48).chapa([[0,-.96],[.48,0],[0,1.69],[-.48,0]],.09).sai();
    A.sai().sai();
  }
  const m=new T.Mesh(A.geo(),cen.materialFundo);
  m.position.set(p.x,p.y+16.48,p.z);cen.g.add(m);cen.movimentos.push(t=>m.rotation.y=t*.21);
}

function copa(F,alta=false) {
  const casca='634136',h=alta?15.6:7.6;
  F.cor(casca).lofa([[-2,alta?2.76:1.32],[.64,alta?1.85:.74],[h*.65,alta?1.24:.52],[h,.41,.53,.37]],8);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,i*TAU/6);
    const d=i?F.S.entre(.25,.38)*h:.07*h,y=i?F.S.entre(.83,1.07)*h:h*1.18;
    if(alta) {
      F.cor('754b37').curva([[1,5.47,0],[1.54,1.31,.2],[3.77,-.45,0]],[.77,.82,.29],5);
      F.cor(casca).curva([[0,h*.56,0],[d*.68,y-2,.23],[d,y,.4]],[1.24,.76,.32],6);
    } else vara(F,casca,[.18,3.56,0],[d,y,0],.22);
    massa(F,i%2?'23674c':'347549',d,y,0,h*.31,h*.213);
    massa(F,i%3?'679530':'91ae49',d+.32,y+h*.12,.09,h*.262,h*.16);
    F.sai();
  }
}
function suspensa(F,l) {
  const n=ceil((l-5)/.62), y=t=>8.16-1.62*sin(t*PI), x=t=>-2.5-(l-5)*t;
  for(let i=0;i<n;i++) {
    const t=i/n,m=(i+1)/n;
    F.em(x((t+m)*.5),y((t+m)*.5),0,0,0,atan2(y(t)-y(m),x(t)-x(m)));
    bloco(F,i%2?viga:freixo,0,0,0,hypot(x(t)-x(m),y(t)-y(m))-.02,.18,1.91);F.sai();
  }
  for(const b of lados) {
    for(const h of [0,1.31]){
      const q=[];
      for(let j=0;j<=n;j++){
        const t=j/n;
        q.push([x(t),y(t)+h,b*.94]);
        if(h&&j%3===0)bloco(F,freixo,x(t),y(t)+.61,b*.94,.104,1.56,.11);
      }
      F.cor('bc9259').curva(q,.089,4);
    }
    for(let j=0;j<=n;j+=4){
      const t=j/n;
      bloco(F,ferro,x(t),y(t)-.21,b*.94,.069,.51,.072);
      bloco(F,mel,x(t),y(t)-.63,b*.94,.26,.54,.28,3.21);
      bloco(F,bronze,x(t),y(t)-.94,b*.94,.36,.11,.38);
    }
  }
}
function casaElfa(F,loja) {
  const h=loja?6.25:8.67;
  F.cor('9b8161').lofa([[-2.1,3.37],[1.24,3.21]],10);
  F.cor('e6ce9e').lofa([[1.19,3.04],[h,2.88]],10);
  for(const y of [1.19,3.97,h])F.cor(viga).lofa([[y-.21,3.25],[y+.11,3.29]],10);
  F.cor(loja?'b4662b':verde).lofa([[h,3.89],[h+.61,3.17],[h+2.14,1.94],[h+6.61,.17]],10);
  F.cor(bronze,.25).lofa([[h+6.4,.22],[h+6.66,.32],[h+7.54,.02]],6);
  for(let i=0;i<10;i++){
    F.em(0,0,0,0,i*TAU/10);
    if(i===0)porta(F,2.92);
    else if(i%2)janela(F,0,2.53,2.87,.84);
    if(!(i%2))janela(F,0,h-1.46,2.79,1.04);
    bloco(F,freixo,1.03,h*.52,2.73,.13,h,.14);
    F.sai();
  }
  F.cor(freixo).lofa([[3.68,3.22],[3.94,4.14],[4.12,4.15]],10);
  for(let i=0;i<20;i++){
    F.em(0,0,0,0,i*TAU/20);
    bloco(F,viga,0,4.62,3.93,.114,1.08,.13);
    bloco(F,viga,0,5.12,3.93,1.29,.138,.14);
    F.sai();
  }
  if(loja){
    F.em(0,3.27,3.43,.42);bloco(F,verde,0,0,0,4.62,.21,1.96);F.sai();
    for(const b of lados){
      pilar(F,b*1.98,4.18,2.94);
      bloco(F,freixo,b*1.54,.33,3.85,1.17,1.18,.8);
      for(const x of lados)F.em(b*1.54+x*.26,.93,3.85).cor('e69a24',.1,.4).lofa([[0,.16],[.12,.22],[.42,.18],[.51,.137]],6).sai();
    }
  }
}
function abeto(F,alto=false) {
  F.cor(viga).lofa([[-1,.47],[5.86,.14]],6);
  for(let j=0;j<4;j++){
    const d=1.96-.32*j,h=1.15+1.37*j;
    F.em(0,h,0,0,j*1.89);
    const g=[[],[],[]];
    for(let i=0;i<12;i++) {
      const a=i*TAU/12,k=i%2?.67:1,r=k*d*F.S.entre(.84,1.12),b=(i%2?.38:-.09)+F.S.n()*.32;
      g[0].push([r*sin(a),b,r*cos(a)]);
      g[1].push([.87*r*sin(a),b+.35,.87*r*cos(a)]);
      g[2].push([.16*r*sin(a),2.72,.16*r*cos(a)]);
    }
    F.cor('1e5552').pele([g[0],g[1]],{t1:0});
    F.cor(alto?'d2ecfc':'9fcece').pele([g[1],g[2]],{t0:0});
    F.sai();
  }
}
function cerca(F,p,q,y,z,primeiro) {
  for(const h of [.36,.87])vara(F,freixo,[p[0],y+h,p[1]],[q[0],z+h,q[1]],.086);
  if(primeiro)bloco(F,viga,p[0],y+.28,p[1],.19,1.69,.18);
  bloco(F,viga,q[0],z+.28,q[1],.19,1.69,.18);
}
function mato(F,a,x,y,z) {
  if(a===1){massa(F,neve,x,y-.09,z,1.12,F.S.entre(.29,.66),5);return;}
  for(let j=0;j<8;j++) {
    const t=j*2.4,h=F.S.entre(.22,.63),u=sin(t),v=cos(t);
    const p=[x+u*.27-v*.12,y-.073,z+v*.27+u*.12],q=[x+u*.27+v*.12,y-.073,z+v*.27-u*.12],r=[x+u*.43,y+h,z+v*.43];
    F.cor(j%2?'8fac43':'4e823b').tri(p,q,r);F.tri(q,p,r);
  }
  if(F.S.n()<.3)massa(F,F.S.um(['f1b340','edeecf','ec7b48']),x,y+.29,z,.14,.15,4);
}

function casario(cen,F,s) {
  const v=cen.vale;
  for(const p of v.lotes){
    if(p.s!==s)continue;
    F.em(p.x,v.altura(p.x,p.z),p.z,0,p.t);
    switch(p.k) {
      case 'farol':farol(cen,F,p);break;
      case 'copa':
        copa(F,true);
        F.cor(freixo).lofa([[7.61,2.26],[7.98,3.32],[8.17,3.36]],10);
        if(p.ate)suspensa(F,hypot(p.ate.x-p.x,p.ate.z-p.z));
        break;
      case 'elfo':case 'mel':casaElfa(F,p.k==='mel');break;
      case 'posto':case 'banca':banca(F,p.k==='posto');break;
      case 'campo':campo(F);break;
      case 'estufa':estufa(F);break;
      case 'moinho':chale(F,p.k);roda(cen,p);break;
      default:chale(F,p.k,v.a===1);
    }
    F.sai();
  }
}
function ambiente(cen) {
  const v=cen.vale,{a,x0,x1,z0,z1,S,P}=v,F=new Forma(P.semente+73);
  // Muralha em arco, subindo o espigão atrás da rua mercantil.
  if(a<2) {
    const n=ceil((x1-x0+105)/23),p=[];
    for(let i=0;i<=n;i++){
      const u=i/n,x=mist(x0-53,x1+53,u),z=z0-43-5.4*sin(u*PI);
      const y=v.altura(x,z)+1.57;
      p.push([x,y,z]);F.em(x,y,z);torre(F,.87);F.sai();
      if(!i)continue;
      const [u0,h,w]=p[i-1];
      const r=atan2(w-z,x-u0), l=hypot(x-u0,z-w),m=ceil(l/3.8);
      for(let j=0;j<m;j++) {
        const k=(j+.5)/m;
        F.em(mist(u0,x,k),mist(h,y,k),mist(w,z,k),0,r);
        bloco(F,'d2c8b8',0,-4.49,0,l/m+.02,17.1,1.52);
        bloco(F,'aba69e',0,4.17,0,l/m+.03,.34,1.87);
        for(const b of lados)bloco(F,cal,b*l/m*.25,4.62,0,.93,.64,1.51);
        F.sai();
      }
    }
  }
  for(let z=z0-58;z<z1+62;z+=9)for(let x=x0-55;x<x1+57;x+=9){
    const X=x+S.entre(-3.6,3.6),Z=z+S.entre(-3.6,3.6);
    if(S.n()>[.41,.5,.87][a]||!v.livre(X,Z,2.6)||(!a&&abs(Z-v.rio(X))<10))continue;
    const y=v.altura(X,Z),t=S.entre(.86,1.77)+(a===2?.77:.04);
    if(v.lotes.some(p=>hypot(p.x-X,p.z-Z)<p.r+3.51*t))continue;
    if(a===2&&v.lotes.some(p=>p.ate&&hypot(X-(p.x+p.ate.x)*.5,Z-(p.z+p.ate.z)*.5)<14.5))continue;
    F.em(X,y,Z,0,S.n()*TAU,0,t);
    if(a===1||(!a&&Z<z0-21)){
      F.cor('245355').lofa([[-2.9,.36],[5.7,.19]],5);
      for(let i=0;i<3;i++){
        const r=1.94-.34*i,h=i*1.57+.96;
        F.em(0,h,0,0,i*2.1);
        F.cor('255352').lofa([[0,r],[.28,r*.9]],6);
        F.cor(i===0?'92b8c1':neve).lofa([[.26,r*.97],[.91,r*.6,r*.76,.11],[3.19,.09,.08,.26]],6);
        F.sai();
      }
    } else {
      F.cor(viga).lofa([[-2.53,.62],[.31,.52],[4.9,.33]],6);
      F.cor(S.um(['285740','396f4a','598a3f'])).lofa([[2.8,1.14],[4.81,3.22],[6.81,3.12],[8.48,.89,1.1,.54]],6);
      F.cor(S.um(['387546','679644'])).lofa([[3.26,.88,.84,1.69],[5.71,2.38,2.51,1.92],[6.98,1.17,1.15,2.08]],5);
    }
    F.sai();
  }
  // Dentes irregulares de rocha e gelo com neve por cima da linha de fratura.
  if(a<2)for(let i=0;i<50;i++) {
    const u=i/50*TAU,x=(x0+x1)*.5+sin(u)*((x1-x0)*.5+S.entre(88,116)),
      z=(z0+z1)*.5+cos(u)*((z1-z0)*.5+S.entre(88,116)),h=S.entre(32,68);
    if(!a&&cos(u)>.27)continue;
    F.em(x,-4,z,0,u);
    F.cor(a?'557596':'7e7473').lofa([[-9,34],[h*.45,21,17,4],[h*.8,11,13,2],[h,.41,.2,-3]],7);
    F.cor(a?'8ec0d6':'b2bdc2').lofa([[h*.47,22,19,4],[h*.79,11.92,14,2],[h+.81,.6,.42,-3]],7);
    F.cor(neve).lofa([[h*.71,15.62,16,2.43],[h+1,.79,.82,-3]],7);
    F.sai();
  }
  cen.g.add(new T.Mesh(F.geo(),cen.materialFundo));
}

function travessia(F,c,v) {
  const [a,b]=v.pontes.get(c), w=c.meia+.24, ro=rumo(c), n=ceil((b-a)/.54);
  const pt=(t,l,h=0)=>{const [x,z]=ponto(c,t,l);return [x,cota(c,t)+h,z];};
  const rx=-atan2(cota(c,b)-cota(c,a),b-a);
  F.em(...pt((a+b)*.5,0,-.235),rx,ro);
  bloco(F,viga,0,0,0,w*2+.36,.12,(b-a)/cos(rx));F.sai();
  for(let i=0;i<n;i++){
    const t=mist(a,b,(i+.5)/n);
    F.em(...pt(t,0,-.1),rx,ro);
    bloco(F,F.S.um(['a46948','935b3a','9c6039']),0,0,0,2*w+.47,.24,(b-a)/n/cos(rx)-.021);
    for(const l of lados)bloco(F,ferro,l*(w-.52),.119,0,.074,.021,.084);
    F.sai();
  }
  for(const l of lados){
    const u=l*w;
    vara(F,viga,pt(a,u,-.42),pt(b,u,-.42),.42);
    vara(F,viga,pt(a,u-.27*l,.024),pt(b,u-.27*l,.024),.094);
    const m=ceil((b-a)/3.32);
    for(let j=0;j<=m;j++){
      const t=mist(a,b,j/m),q=mist(a,b,(j+1)/m),h=cota(c,t)-v.agua+2.4;
      F.em(...pt(t,u),0,ro);
      bloco(F,viga,0,-h*.5,0,.57,h,.53);
      bloco(F,ferro,0,.51,0,.25,1.25,.25);
      for(const y of [.13,1.18])bloco(F,bronze,0,y,0,.32,.14,.32);
      if(j===0||j===m)lampiao(F,1.74);
      F.sai();
      if(j<m){
        for(const z of [.18,1.09])vara(F,ferro,pt(t,u,z),pt(q,u,z),.089);
        for(const z of [.18,1.09])for(const l of [.19,.81])
          vara(F,ferro,pt(mist(t,q,l),u,.633),pt(mist(t,q,.5),u,z),.056);
        for(const k of [.19,.81])vara(F,ferro,pt(mist(t,q,k),u,.18),pt(mist(t,q,k),u,1.09),.058);
        vara(F,bronze,pt(mist(t,q,.5),u,.18),pt(mist(t,q,.5),u,1.09),.064);
        vara(F,viga,pt(t,u,-2.03),pt(q,u,-.53),.21);
      }
    }
  }
}

// Dois esteios de passagem, espigões amarrados por uma peça de bronze.
function passagem(F,d,a) {
  const l=d.meia+.55;
  F.em(d.x,d.y,d.z,0,atan2(d.nx,d.nz));
  for(const b of lados) {
    const x=l*b;
    F.em(x,0,0);
    bloco(F,viga,0,2.4,0,.38,5.7,.42);
    bloco(F,'716e68',0,.29,0,.76,.96,.77);
    for(const h of [.88,3.14,4.52])bloco(F,bronze,0,h,0,.48,.16,.53);
    // As lamparinas ficam sob a travessa, sem cortar a passagem da câmera.
    bloco(F,ferro,-b*.38,3.53,0,1.05,.15,.21);
    bloco(F,'5be2ff',-b*.71,3.04,0,.39,.78,.39,3.4);
    bloco(F,ferro,-b*.71,2.58,0,.52,.15,.52);
    F.sai();
    vara(F,freixo,[x,3.92,0],[x-b*1.84,5.19,0],.18);
    F.em(x+b*.62,4.54,0);
    bloco(F,bronze,0,0,0,1.67,.13,.15);
    F.cor(a===2?verde:azul).chapa([[-.47,-.02],[.47,-.02],[.47,-1.76],[0,-2.15],[-.47,-1.76]],.081);
    F.em(0,-1.09,0,0,0,.785);bloco(F,'f6c568',0,0,0,.51,.51,.11,.21);F.sai().sai();
  }
  bloco(F,viga,0,5.17,0,2*l+.78,.32,.66);
  telhado(F,l+1.33,1.74,5.03,2.37,a===2?verde:azul,a===1);
  F.em(0,5.93,0,0,0,.785);
  bloco(F,bronze,0,0,0,1.07,1.07,.71);
  bloco(F,'81e3f3',0,0,0,.72,.72,.84,1.52);
  F.sai().sai();
}
function via(cen,c) {
  const F=cen.salas[c.a].F,v=cen.vale,a=v.a;
  if(v.pontes.has(c))travessia(F,c,v);
  else {
    const n=ceil((c.sb-c.sa-4)/2.8);
    for(const b of lados)for(let j=0;j<n;j++){
      const t=mist(c.sa+2,c.sb-2,j/n),u=(c.meia+.5)*b;
      const p=ponto(c,t,u),q=ponto(c,mist(c.sa+2,c.sb-2,(j+1)/n),u);
      const y=v.altura(...p),h=v.altura(...q);
      if((a===0&&b>0)||(a===2&&b<0))cerca(F,p,q,y,h,!j);
      else if(a===1) {
        vara(F,granito,[p[0],y+.12,p[1]],[q[0],h+.12,q[1]],.38);
        vara(F,neve,[p[0],y+.42,p[1]],[q[0],h+.42,q[1]],.18);
      }
      const [x,z]=ponto(c,t+.4,u+b*.62);mato(F,a,x,v.altura(x,z),z);
      if(j===floor(n/2)&&b===1){
        const [X,Z]=ponto(c,t,u+.61);
        F.em(X,v.altura(X,Z),Z,0,rumo(c));lampiao(F,2.53,true);F.sai();
      }
    }
  }
  for(const d of [c.pa,c.pb]) {
    cen.cortina(d);
    if(d.selo||(d===c.pb&&(c.a===0||v.P.salas[c.b].tipo==='arena'))){
      passagem(F,d,a);continue;
    }
    for(const b of lados) {
      const l=b*(d.meia+.55);
      F.em(d.x+d.nz*l,d.y,d.z-d.nx*l,0,atan2(d.nx,d.nz));
      lampiao(F,d.selo?3.24:2.63,true);
      F.sai();
    }
  }
}
function borda(cen,F,s) {
  const v=cen.vale,a=v.a,p=geo.afasta(s.f,.67);
  for(let i=0;i<p.length;i++){
    const l=p[i],r=p[(i+1)%p.length],n=ceil(hypot(l[0]-r[0],l[1]-r[1])/2.74);
    let primeiro=true;
    for(let j=0;j<n;j++){
      const u=[j/n,(j+.5)/n,(j+1)/n].map(t=>[mist(l[0],r[0],t),mist(l[1],r[1],t)]);
      if(cen.P.corr.some(c=>u.some(q=>geo.sd(c.f,...q)<.82))){primeiro=true;continue;}
      const [x,z]=u[1],y=v.altura(x,z);
      if(!a&&i%2===0&&i+1<p.length)cerca(F,u[0],u[2],v.altura(...u[0]),v.altura(...u[2]),primeiro);
      primeiro=false;
      if(a===1||F.S.n()<.39){
        massa(F,a===1?'8795a4':'727056',x,y+.05,z,1.16,.65,6);
        massa(F,a===1?neve:'7c9d3d',x,y+.42,z,.98,.36,5);
      }
      if(a===1&&F.S.n()<.23&&v.livre(x+(x-s.cx)*.26,z+(z-s.cz)*.26,1.4)) {
        const X=x+(x-s.cx)*.26,Z=z+(z-s.cz)*.26;
        F.em(X,v.altura(X,Z),Z,0,F.S.n()*TAU,0,F.S.entre(.81,1.39));abeto(F,true);F.sai();
      }
      for(let k=0;k<(a===1?1:5);k++){
        const X=x+F.S.entre(-1.18,1.18),Z=z+F.S.entre(-1.18,1.18);
        mato(F,a,X,v.altura(X,Z),Z);
      }
    }
  }
}
function esplanada(cen,F,K,s) {
  const a=cen.vale.a;
  for(const p of s.plat){
    const l=geo.afasta(p.f,p.rampa),r=p.f.pts;
    K.o=5; K.cor(a?'858c99':'987962');
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      const pts=[[l[i][0],s.y+.008,l[i][1]],[l[j][0],s.y+.008,l[j][1]],
        [r[j][0],s.y+p.h,r[j][1]],[r[i][0],s.y+p.h,r[i][1]]];
      if((l[j][1]-l[i][1])*(r[j][0]-l[i][0])<(l[j][0]-l[i][0])*(r[j][1]-l[i][1]))pts.reverse();
      K.quad(...pts);
    }
    cen.poligono(K,p.f,s.y+p.h,a===2?'936749':a?'a6a7ac':'b5966e',a===2?3:4);
    if(s.tipo==='arena') {
      // Mosaico da oficina de mel em faixas finas. O miolo fica desimpedido.
      const raio=p.f.R;
      F.em(p.f.cx,s.y+p.h+.017,p.f.cz,0,atan2(s.fx,s.fz));
      const ponto=(t,r)=>[sin(t)*raio*r,0,cos(t)*raio*r];
      for(let i=0;i<72;i++){
        const t=i*TAU/72,k=t+TAU/72;
        for(const [r,l] of [[.34,.012],[.39,.029],[.79,.019],[.84,.008]]){
          F.cor('efba60',.31,.18).quad(ponto(t,r),ponto(t,r+l),ponto(k,r+l),ponto(k,r));
        }
        if(i%6===0) {
          F.cor(i%12?'ca894c':'e7b058',.18,.24).quad(ponto(t,.06),ponto(t-.148,.17),ponto(t,.314),ponto(t+.148,.17));
          F.cor('447c69',.06,.08).quad(ponto(t,.445),ponto(t-.066,.53),ponto(t,.748),ponto(t+.066,.53));
        }
      }
      F.sai();
    }
  }
  // Rosa dos ventos de bronze do Mirante, embutida no piso.
  if(a===1&&(s.id===0||s.id===1)) {
    const r=s.R*.39;
    F.em(s.cx,s.y+.013,s.cz,0,cen.P.inicio.yaw);
    F.cor('b08953',.27).lofa([[-.05,r],[0,r]],32,{t1:0,t0:0});
    for(let i=0;i<16;i++){
      const d=i%4===0?r*.95:i%2===0?r*.74:r*.57;
      F.em(0,0,0,0,i*TAU/16);
      F.cor('ceab70',.36).tri([0,0,0],[-r*.081,0,r*.44],[0,0,d]);
      F.cor('627585',.13).tri([0,0,0],[0,0,d],[r*.081,0,r*.44]);
      bloco(F,bronze,0,-.004,r*.952,.08,.012,.27);F.sai();
    }
    F.sai();
  }
}
function mobilia(cen,F,s) {
  const a=cen.vale.a;
  for(const p of s.props){
    if(p.solto||p.t==='vazio')continue;
    F.em(p.x,p.y,p.z,0,atan2(s.cx-p.x,s.cz-p.z));
    if(p.luz) {
      if(p.t==='braseiro')F.gruda(PECAS.braseiro());
      else lampiao(F,p.luzY);
    } else if(p.t==='lago') {
      F.cor(granito).lofa([[-.12,p.r],[.44,p.r]],16);
      F.cor('40999b',.27,.24).lofa([[.42,p.r*.89],[.51,p.r*.89]],16);
      F.cor(cal).lofa([[.51,.77],[1.47,.37],[1.74,1.31],[1.93,1.34]],12);
      F.cor('8ac6cd',.24,.17).lofa([[1.91,1.2],[1.96,1.18]],12);
    } else if(p.t==='arvore'||p.t==='viga'){
      if(!s.id&&a===0)F.gruda(PECAS.barril());
      else{F.em(0,0,0,0,p.rot,0,a===2?.92:.77);copa(F);F.sai();}
    } else if(!a){
      F.em(0,0,0,0,p.rot,0,p.r);
      bloco(F,freixo,0,.51,0,1.24,1.07,1.29);
      for(const b of lados)bloco(F,viga,b*.48,.52,0,.13,1.14,1.36);
      F.sai();
    } else if(p.t==='coluna') {
      F.cor('798691').lofa([[-.12,.6],[.35,.59],[.58,.43],[1.45,.38]],8);
      F.cor(bronze).lofa([[1.45,.52],[1.63,.54]],8);
      F.cor('9de6ff',0,.84).lofa([[1.61,.15],[1.92,.41],[2.36,.02]],6);
    } else {
      massa(F,'687282',0,.24,0,p.r,.64);massa(F,neve,0,.67,0,p.r*.8,.37);
    }
    F.sai();
  }
  const o=s.aoi;
  if(!o)return;
  F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
  if(s.tipo==='tesouro')F.gruda(PECAS.bau());
  else if(o.fonte){
    F.cor(cal).lofa([[-.27,1.51],[.68,1.55],[.83,1.72]],12);
    F.cor('48a7b0',.25,.39).lofa([[.82,1.49],[.89,1.5]],12);
    F.em(0,.86,0);lampiao(F,1.82,true);F.sai();
  } else if(!s.id)F.cor('b09468').lofa([[-.1,.59],[.087,.56]],10);
  else{
    F.gruda(PECAS.braseiro());cen.chamas.push({x:o.x,y:o.y+1.4,z:o.z,k:'fogueira',e:.85,sala:s.id});
  }
  F.sai();
  if(!s.saida)return;
  const {x,z}=s.saida,y=cen.P.altura(x,z),rot=atan2(s.fx,s.fz);
  F.em(x,y,z,0,rot);
  telhado(F,3.4,1.69,4.05,2.22,azul,a===1);
  for(const b of lados){
    bloco(F,viga,b*2.58,2.32,0,.46,4.81,.54);
    bloco(F,granito,b*2.58,.47,0,.69,1.08,.81);
    F.em(b*2.19,0,-.66);lampiao(F,2.56,true);F.sai();
  }
  bloco(F,freixo,0,4.33,0,5.84,.38,.61);
  F.sai();
  window.BT.KITLOCAL.saida(cen,s,0x73cdff);
}

// O canal recebe o sol do degelo. Na crista, luz fria refletida pela neve.
// A floresta guarda o verde sob uma luz âmbar de fim de tarde.
const horas=[
  ['3679ab','8fcfe2','ffe3af','a4bbc4','ffe0a6','c2eaff','b07d63',2.98,1.29,.0082],
  ['243f78','649ac7','c0dfef','819bc1','c5e2ff','b6dafa','736d93',2.52,1.26,.0084],
  ['293875','598997','edbd86','629794','ffce87','b1dbfd','9d6757',3.26,1.44,.0118]
];
B.CENARIOS.x03=class Brinvalde extends B.CENARIOS.x03 {
  constructor(P) {
    super(P);
    const a=P.andar,c=P.corr[0],v=this.vale=new Espigao(P);
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    this.k.gelo=a===1;this.k.bosque=a===2;this.k.luz=a?'fdda8a':'ffe488';
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,
      denL:den*.81,bruma:[.006,.013,.014][a],brumaL:.007,mar:'148b9e',
      dir:[-c.dz*.73-c.dx*.23,.88,c.dx*.73-c.dz*.23],lua:[c.dx-c.dz*.29,.24,c.dz+c.dx*.29],
      est:a===1?.22:.02,corLua:luz,tamLua:.061,sol:true,grade:{exp,sat:1.11}});
    this.g.add(v.chao);
  }
  sala({s,F,K}) {
    esplanada(this,F,K,s);casario(this,F,s);borda(this,F,s);mobilia(this,F,s);
  }
  ponte(c){via(this,c);}
  fundo(){
    this.mar.position.y=this.vale.agua;
    this.mar.visible=this.vale.a===0;
    if(this.mar.visible) {
      // Pequenos filetes puxados pelo fluxo leste. Uniformes do céu original.
      this.mar.material.fragmentShader=`
        varying vec3 vW; uniform float uTempo; uniform vec3 uA,uB,uM,uF;
        ${B.RUIDO}
        void main(){
          vec2 p=vW.xz;
          p.x-=uTempo*1.27;
          float r=ruido(vec3(p*vec2(.23,.63),uTempo*.17));
          float s=ruido(vec3(p*vec2(.82,5.41)+r*2.47,uTempo*.41));
          vec3 c=mix(vec3(.011,.131,.21),uA*1.39,r);
          c+=mix(uB,uM,.71)*(.24*r+.51*smoothstep(.69,.84,s));
          gl_FragColor=vec4(mix(c,uF,smoothstep(37.,170.,distance(vW,cameraPosition))),1.);
        }`;
    }
    ambiente(this);
  }
};
})(window.BT,window.THREE);
