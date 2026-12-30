// Bonfire Nexus v3 | Acabamento das técnicas. Somente leitura do relógio de batalha.
// A pose já está no esqueleto. Usar o osso 13 para a direita e o 14 para a esquerda.
// Cada marca cruza o relógio uma vez, inclusive em hit stop. Cancelar a ação descarta o resto.
(function (BT) {
'use strict';
const tau = 2 * Math.PI, sin = Math.sin, cos = Math.cos, up = [0,1,0];
const brasa = 'ff601a', ouro = 'ffd684', frio = '7bdcff', luar = 'deffff', violeta = 'ad69ff', rosa = 'ff8ab9';
const tecnicas = Object.create(null);

// Tinta de volume · um lote para todas as pinceladas. A seção em losango evita
// perder o fio visto de perfil. Cada pincelada vive no mundo, inclusive após o ataque.
const chama=['431023','b42119','ff5910','ffce27','fff8bc'];
const geada=['121144','2443b6','19baff','8ffeff','eeffff'];
const noite=['190e33','50189c','ae40ff','ff89ce','fff5ed'];
const prata=['1c1128','583773','a1a3fb','ffdfac','ffffff'];
const soma=(a,b,v=1)=>[a[0]+v*b[0],a[1]+v*b[1],a[2]+v*b[2]];
const dif=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const normal=(a,b)=>{
  const x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0],k=1/(Math.hypot(x,y,z)||1);
  return [x*k,y*k,z*k];
};
const matiz=new Map();
function corDe(c) {
  if(!matiz.has(c))matiz.set(c,new THREE.Color('#'+c).toArray());
  return matiz.get(c);
}
function pincel(p) {
  const T=THREE, g=new T.BufferGeometry(), max=3800, n=8;
  const pos=new T.BufferAttribute(new Float32Array(max*n*3),3).setUsage(T.DynamicDrawUsage);
  const tinta=new T.BufferAttribute(new Float32Array(max*n*3),3).setUsage(T.DynamicDrawUsage);
  const idx=new T.BufferAttribute(new Uint16Array(max*n*6),1).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('pigmento',tinta);g.setIndex(idx);
  const m=new T.ShaderMaterial({side:T.FrontSide,depthWrite:true,transparent:true,
    vertexShader:'attribute vec3 pigmento; varying vec3 v; void main(){v=pigmento;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 v; void main(){gl_FragColor=vec4(v,1.);}'});
  m.forceSinglePass=true;
  const mesh=new T.Mesh(g,m);
  mesh.name='Nexus • rastros de volume';mesh.frustumCulled=false;mesh.renderOrder=8;mesh.visible=false;
  p.img.cena.add(mesh);
  const list=[];
  let tempo=0,ultimo=-1,mapa;
  function empilha(f,vida,cor,w,esp,atraso,k){
    if(list.length<120)list.push({f,vida,cor,w,esp,t0:tempo+atraso,k});
  }
  const traco=(A,B,C,w,vida,cor,face=up,atraso=0,esp=.32)=>{
    const v=dif(C,A),lado=normal(face,v),eixo=normal(v,lado);
    empilha(u=>{
      const h=1-u;
      return [[0,1,2].map(j=>h*h*A[j]+2*u*h*B[j]+u*u*C[j]),eixo,lado];
    },vida,cor,w,esp,atraso,14);
  };
  const arco=(O,X,Y,a,b,r,w,vida,cor,dt=0,esp=.32,subida=0)=>{
    const Z=b<a?normal(Y,X):normal(X,Y);
    empilha(u=>{
      const v=a+(b-a)*u, dir=[0,1,2].map(j=>X[j]*cos(v)+Y[j]*sin(v));
      return [soma(soma(O,dir,r),Z,subida*(u-.5)),dir,Z];
    },vida,cor,w,esp,dt,Math.min(48,12+Math.ceil(Math.abs(b-a)*7)));
  };
  const acende=(q,dt)=>{
    if(mapa!==p.P || p.ef.t<ultimo) list.length=0;
    mapa=p.P;ultimo=p.ef.t;tempo+=Math.max(0,dt);
    if(q)q({arco,traco});
    let i=0,o=0;
    for(let j=list.length-1;j>=0;j--){
      const b=list[j],a=(tempo-b.t0)/b.vida;
      if(a>=1){list.splice(j,1);continue}
      if(a<0||i/n+b.k+1>=max)continue;
      const hi=Math.min(1,.16+a*3.7),lo=Math.pow(a,1.54)*.99;
      const rel=1-Math.pow(a,1.7),flick=Math.floor(a*10);
      for(let l=0;l<=b.k;l++){
        const h=l/b.k,u=lo+(hi-lo)*h,[P,V,N]=b.f(u);
        const d=Math.pow(Math.max(0,sin(h*Math.PI)),.64)*b.w*rel;
        const recorte=.17*sin(20*u-flick*.74)+.24*sin(27*u-flick*.3)+.13*cos(12*u);
        for(let k=0;k<n;k++){
          const f=k<5?k:n-k,limite=f===0?-1-recorte:f===1?-.74-recorte*.92:f===2?.012-recorte*.83:f===3?.66-recorte*.38:1;
          const x=d*limite*.5,z=d*b.esp*(k<5?1:-1)*[0,.7,1,.65,0][f];
          const c=corDe(b.cor[f]),luz=(f===4?2.13:f===3?1.05:.89)*(k<5?1:.78);
          pos.setXYZ(i,...[0,1,2].map(t=>P[t]+V[t]*x+N[t]*z));
          tinta.setXYZ(i,c[0]*luz,c[1]*luz,c[2]*luz);
          if(l){
            const next=k===n-1?i-n+1:i+1;
            idx.array[o++]=i-n;idx.array[o++]=next-n;idx.array[o++]=i;
            idx.array[o++]=next-n;idx.array[o++]=next;idx.array[o++]=i;
          }
          i++;
        }
      }
    }
    mesh.visible=o>0;
    if(!o)return;
    for(const a of [pos,tinta,idx]){
      a.clearUpdateRanges(); a.addUpdateRange(0,a===idx?o:i*3); a.needsUpdate=true;
    }
    g.setDrawRange(0,o);
  };
  return {acende,mesh};
}

function quadro(p,b,h,a,dt) {
  const ink=p.tintaVolume || (p.tintaVolume=pincel(p));
  const emitir = draw => ink.acende(kit=>{
    if (draw) draw(kit);
    if (p.v3eventos?.length) {
      for(const v of p.v3eventos) if(v.b===b && respostas[v.e.t]) respostas[v.e.t](p,v.e,kit);
      p.v3eventos.length=0;
    }
    if (p.v3orbita) p.v3orbita(p,b,h,kit);
    if (p.v3facas) p.v3facas(p,b,h,kit);
  },dt);
  const id = a?.d?.id, criar = tecnicas[id];
  if (!criar || !(a.k === 'esp' || a.k === 'tec')) { p.acento = null; emitir(null); return; }
  if (p.acento?.acao !== a) p.acento = { acao:a, anterior:-1, x:h.x, z:h.z };
  const q = p.acento, t = a.t, ant = q.anterior;
  if (t <= ant) { emitir(null); return; }
  const e = p.ef, s = sin(a.yaw), c = cos(a.yaw), frente = [s,0,c], lado = [c,0,-s];
  const local = (x,y,z) => [h.x+x*c+z*s,h.y+y,h.z-x*s+z*c];
  const chao = (x,z,dy=.08) => {
    const v = local(x,0,z);
    v[1] = p.P.altura(v[0],v[2])+dy;
    return v;
  };
  const mao = (dist,osso=13) => p.her.ponto(p.el.dados,osso,0,dist,0);
  const em = tempo => ant < tempo && t >= tempo;
  const som = (nome,v,r=1,m=h) => p.som({t:'acento',som:nome,v,r,x:m.x,z:m.z});
  // Distribuição determinística independente da semente da masmorra e do número de quadros.
  const serie = (inicio,passo,n,f) => {
    let i = Math.max(0, Math.floor((ant-inicio)/passo)+1);
    for (; i<n && inicio+i*passo<=t+1e-7; i++) f(i);
  };
  const jorro = (o,n,cor,v=4,alto=3,vida=.42,k=0) => {
    for(let i=0;i<n;i++) {
      const a=i*2.39996+t*.8, r=v*(.4+.6*((i*13)%19)/19);
      e.p(k,...o,sin(a)*r,alto*(.4+.12*(i%8)),cos(a)*r,vida*(.72+.07*(i%7)),
        (k===0?.041:k===4?.109:.139)*(.78+.1*(i%5)),cor[i%cor.length],k===3?-1:9,1.4,h.y,1.2);
    }
  };
  const risco = (A,B,w,vida,cor,forca=1) => {
    const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],r=Math.hypot(x,y,z);
    if(r<.04)return;
    const plano = Math.abs(y)<r*.82?up:lado;
    e.corte(A,[x/r,y/r,z/r],plano,0,0,w,r,vida,cor,forca,1);
  };
  emitir(({arco,traco})=>criar({arco,traco,p,b,h,a,q,t,e,em,serie,local,chao,frente,lado,mao,jorro,risco,som}));
  q.anterior=t; q.x=h.x; q.z=h.z;
}
BT.acentos=quadro;
const respostas=Object.create(null);
BT.acentoEvento=(p,e)=>{
  if(!respostas[e.t])return;
  const fila=p.v3eventos || (p.v3eventos=[]);
  if(fila.length<32)fila.push({b:p.b,e});
};

// 01 · O desenho está em 11e-corte. O disparo de áudio permanece no relógio original.
tecnicas.corte = ({em,som}) => { if(em(.08)) som('soproBrasa',.52); };

// 02 · Giro de Brasas. As cristas e o contato com os alvos seguem a pose em 11g-giro.
tecnicas.giro = ({em,som}) => {
  if(em(.09)) som('soproBrasa',.58,.73);
  if(em(.72)) som('soproBrasa',.39,1.3);
  if(em(1.28)) som('acertoP',.64,.76);
};

// 03 · Salto Meteoro. O som antecipa o contato. A cratera em 11h só nasce no impacto.
tecnicas.salto = ({em,som}) => { if(em(.59)) som('impactoSolo',.94,.93); };

// 04 · Lâmina do Filho Ardente. Uma coroa se fecha no aço antes da descarga.
// O segundo impacto percorre a fenda, que já é desenhada pelo palco.
tecnicas.lamina = ({arco,traco,t,em,e,h,serie,mao,local,chao,frente,lado,risco,som,jorro}) => {
  serie(.15,.056,17,i=>{
    const C=mao(1.68),v=i*1.84,r=2.2-.082*i;
    const A=[C[0]+r*cos(v),C[1]+r*sin(v),C[2]-r*cos(v)];
    risco(A,C,.14,.33,i%2?brasa:ouro,.74);
    jorro(A,3,[brasa,ouro],.85,1,.45,3);
  });
  if(em(.76)){
    const A=mao(1.8);
    for(let j=0;j<9;j++){
      const u=tau*j/9;
      const dir=soma([0,sin(u),0],lado,cos(u));
      const perp=soma([0,cos(u),0],lado,-sin(u));
      arco(A,lado,up,u,u+.57,1.64,.37,.69,chama,.009*j,.29);
      traco(soma(A,dir,1.35),soma(soma(A,dir,2.13),perp,.7),soma(A,dir,j%3?2.45:3.14),.58,.62,chama,perp,.04);
      e.corte(A,lado,up,u,u+.48,1.2,1.38,.63,ouro,1.15);
    }
    som('soproBrasa',.64,.94);
  }
  serie(1.37,.024,10,i=>{
    for(const l of [-1,1]){
      const A=chao(l*(1.72+.38*sin(i*7)),1.6+i*2.14);
      traco(A,soma(A,up,2.8),chao(l*(2.37+i%2*.83),2.97+i*2.13,1.75+sin(i*9)*1.12),.855,.54,chama,lado,.045,.39);
      jorro(A,5,['ffb44a','a74c24','532c37'],3.1,7.2,.84,4);
    }
  });
  if(em(1.71))som('impactoSolo',.56,1.12);
};

// 05 · Gancho Arcano. NS_Elo alterna planos. A trava fecha no alcance máximo.
// A retração segue o trilho da estocada sem mover os inimigos pelo render.
tecnicas.gancho = ({arco,traco,e,t,em,mao,jorro,serie,som,local,frente,lado}) => {
  if(em(.057))som('corrente',.51,1.94);
  if(em(.111)){
    traco(mao(.35),local(.12,1.65,5.4),local(0,1.31,14.8),.68,.25,geada,up);
    for(let i=0;i<17;i++){
      const a=local(0,1.25+.14*sin(i*.74),.89+i*.815);
      const eixo=i%2?up:lado;
      arco(a,frente.map(x=>x*1.54),eixo,.024,6.27,.344,.235,.36-i*.008,geada,i*.005,.52);
    }
  }
  if(em(.19)){
    som('trava',.67,1.15);
    for(let i=0;i<3;i++){
      const n=i*tau/3,x=sin(n),y=cos(n);
      traco(local(0,1.29,14.92),local(x*2.7,1.29+y*2.7,13.1),local(x*.66,1.29+y*.66,11.84),.89,.34,geada,lado);
    }
  }
  serie(.222,.026,8,i=>{
    const a=local(0,1.29,14-i*1.77);
    jorro(a,4,[luar,frio],3,2,.28,4);
    if(i%2===0)arco(a,lado,up,i,i+5.7,1.06,.41,.199,geada,0,.42);
  });
};

// 06 · Revoada. Usar a própria previsão de queda. O acerto pertence à lança,
// pode chegar quando a animação da mão já acabou.
tecnicas.revoada=({em,som,mao,jorro})=>{
  if(em(.15)){jorro(mao(1.29),12,[frio,luar],2.4,6,.53,4);som('celeste',.49,1.49)}
};
respostas.cai=(p,v,{traco,arco})=>{
  const C=[v.x,v.y+.08,v.z];
  const a=v.demora*21.3, I=[sin(a),0,cos(a)], J=[cos(a),0,-sin(a)];
  for(let j=0;j<3;j++){
    arco(C,I,J,j*2.095,j*2.095+1.63,1.81,.25,v.demora,geada,.01,.25);
  }
  const P=soma(C,up,9.1),Q=soma(C,up,4.47);
  traco(P,Q,C,.53,.305,geada,I,Math.max(0,v.demora-.163),.4);
  for(let j=0;j<4;j++){
    const d=[sin(a+j*1.57),0,cos(a+j*1.57)];
    traco(C,soma(C,d,.86),soma(soma(C,d,1.42),up,1.67+(j%2)*.64),.34,.31,geada,up,v.demora,.35);
  }
};

// 07 · Espectrais. Cinco rastros de geada, presos às cinco hastes.
// O relógio pertence à zona. Ao terminar, as peças recolhem junto com os modelos.
tecnicas.orbitais=({p,em,som})=>{
  if(em(.165)){som('celeste',.64,.86);}
};
respostas.orbitais=p=>{p.v3orbita=vigilia};
function vigilia(p,b,h,{arco}){
  const z=b.zonas.find(v=>v.k==='orbita');
  if(!z){p.v3orbita=null;return}
  if(p.cam.cin?.perto || p.orbitaAcao===z && p.ef.t<p.orbitaEm)return;
  p.orbitaAcao=z;p.orbitaEm=p.ef.t+.065;
  const u=Math.min(1,z.t*2),v=u*u*(3-2*u);
  if(v<.09)return;
  for(let j=0;j<5;j++){
    const a=z.ang+j*tau/5;
    const C=[h.x,h.y+h.alto+1.15+sin(2*a)*.15,h.z];
    arco(C,[0,0,1],[1,0,0],a-1.06,a+.13,3.1*v+.4,.584*v,.208,geada,0,.46,.25*v);
    if(j%2===0)arco(C,[0,0,1],[1,0,0],a-.97,a-.1,3.46*v+.4,.117*v,.21,prata);
  }
}

// 08 · Sentença. Cada portal tem seu próprio relógio, anel partido e dente de gelo.
tecnicas.sentenca=({e,t,em,serie,arco,traco,local,h,a,jorro,som})=>{
  const O=local(0,4.4,0);
  const portal=j=>{
    const v=j*tau/7+a.yaw,D=[sin(v),0,cos(v)],X=[cos(v),0,-sin(v)];
    return [soma(O,D,8.6),X,D];
  };
  serie(.50,.04,7,i=>{
    const [A,X,D]=portal(i);
    for(let j=0;j<3;j++){
      const u=2.094*j+.29*i;
      arco(A,X,up,u,u+1.85,2.05,.53,1.9,geada,.01,.5);
      arco(A,X,up,u+.27,u+1.71,2.43,.13,1.23,prata,.09);
    }
  });
  serie(.82,.20,7,i=>{
    const [A,X,D]=portal(i*3%7);
    for(const l of [-1,1]){
      const B=soma(A,X,l*1.84);
      traco(B,soma(soma(A,X,l*.6),D,-2),soma(A,D,-3.17),.56,.29,geada,X);
    }
    jorro(A,9,[frio,luar],5,4,.57,4);
  });
  if(em(2.48)){
    som('ruptura',.67,.8);
    for(let j=0;j<15;j++){
      const u=j*tau/15, X=[cos(u),0,-sin(u)],D=[sin(u),0,cos(u)];
      const A=soma(local(0,.13,0),D,1.84);
      traco(A,soma(A,D,5.23),soma(soma(A,D,7.7+sin(3*j)),up,2.1+1.56*sin(7*j)),.98,.66,geada,up,.02*(j%4),.46);
    }
  }
};

// 09 · Passo Sombrio. Talhos curvos em planos alternados, no espaço atravessado.
tecnicas.passo=({a,h,em,serie,lado,frente,q,jorro,arco,traco,local,som})=>{
  if(em(.045))som('sombra',.39,1.39);
  serie(.05,.023,7,i=>{
    const u=(i+.3)/7, C=[q.x+(h.x-q.x)*.45,h.y+1.13,q.z+(h.z-q.z)*.45];
    const d=i%2?1:-1, X=[lado[0]*.84,.52*d,lado[2]*.84];
    arco(C,frente,X,1.88*d,-1.48*d,1.36+u*.84,.51,.255,noite,.02*(i%3),.31,d*.94);
    traco(local(-1.27*d,1.87,-.69),C,local(1.41*d,.19,.94),.23,.241,prata,up,.04);
    jorro(C,4,[violeta,rosa],3.45,2,.39,3);
  });
  if(em(.236)){som('dardo',.31,1.67);jorro(local(0,1,0),11,[violeta,rosa,luar],4,3.21,.32)}
};

// 10 · Fumaça. Anéis assimétricos recortam as nuvens e se abrem por fora.
// O miolo permanece livre para ler o próximo movimento da Sombra.
tecnicas.fumaca=({e,arco,traco,em,local,som,jorro})=>{
  if(em(.14))som('fumaca',.78,.97);
  if(!em(.18))return;
  const sombra=['0f0c21','211435','351846','5c3477','ac6eda'];
  for(let i=0;i<9;i++){
    const n=tau*i/9,L=[cos(n),0,-sin(n)],r=2.09+.67*sin(i*7.8);
    const C=local(r*sin(n),.61+.37*cos(i*4),r*cos(n));
    const u=.64+.31*sin(i*5);
    e.p(2,...C,1.32*sin(n),.63+.93*u,1.32*cos(n),1.29,1.42*u+.53,'412358',-.31,1.65,C[1]-.7,1.8);
    arco(C,L,up,.28,3.42,.93*u,.28,.57+.18*sin(i*4),sombra,.018*(i%4),.53,.39);
    if(i%3===0)arco(local(0,.41,0),[1,0,0],[0,0,1],n,n+1.75,3.87,.44,.51,noite,.013*i,.48,.44);
    jorro(C,3,[rosa,violeta],2,2,.66,3);
  }
};

// 11 · Chuva de Facas. Um risco de prata no próprio projétil, no seu eixo e na sua altura.
tecnicas.leque=({p,serie,som,mao,jorro})=>{
  serie(.112,.16,3,i=>{
    som('dardo',.37,1.51+.14*i);
    jorro(mao(.41,i===1?14:13),4,[rosa,luar],2.73,1.5,.27);
  });
};
respostas.tiro=(p,v)=>{if(v.vis==='faca')p.v3facas=facas};
function facas(p,b,h,{traco}){
  let viu=false;
  if(p.ateFaca>p.ef.t && p.ateFaca-p.ef.t<.046)return;
  p.ateFaca=p.ef.t+.044;
  for(const o of b.proj){
    if(o.ini||o.d?.vis!=='faca')continue;
    viu=true;
    const P=[o.x,o.y,o.z],V=[o.vx,o.vy||0,o.vz];
    const m=soma(P,V,-.04);m[1]+=.13;
    traco(soma(P,V,-.084),m,soma(P,V,.002),.21,.098,Math.abs(o.d.ang)<12?prata:noite,up,0,.39);
  }
  if(!viu)p.v3facas=null;
}

// 12 · Mil Cortes. Desenhar cada fenda no alvo real. Cruzar todas no último instante.
tecnicas.cortes=({h,em,t,serie,e,arco,traco,som,local,jorro,b})=>{
  const C=local(0,1,0);
  if(em(.49)){
    for(let i=0;i<3;i++)arco(C,[1,0,0],[0,.4,1],i*2.1,i*2.1+1.96,2.7,.36,.46,noite,.016*i,.41,.95);
  }
  serie(.9,.12,9,i=>{
    const alvos=b.ini.filter(v=>v.vivo&&Math.hypot(v.x-h.x,v.z-h.z)<11.5);
    const v=alvos[i%Math.max(1,alvos.length)];
    const O=v?[v.x,v.y+1.13,v.z]:C, a=2.4*i;
    const F=[sin(a),.43*cos(i*3.5),cos(a)], X=[cos(a),.51,-sin(a)];
    const A=soma(O,F,-5),B=soma(O,F,5),passo=i%2?1:-1;
    traco(A,soma(O,X,passo*.52),B,.49,.27,noite,up);
    traco(A,O,B,.103,.17,prata,X,.034);
    if(i%2)traco(O,soma(O,X,.68),soma(O,X,2.27),.16,.31,prata,up,.072);
  });
  if(em(2.177)){
    som('ruptura',.74,1.32);
    for(let j=0;j<10;j++){
      const a=tau*j/10, V=[sin(a),.18*cos(j*3.6),cos(a)];
      traco(soma(C,V,-1),soma(C,V,3),soma(C,V,9.81),j%2 ? .37 : .6,.43,j%3?noite:prata,up,(j%3)*.014);
      jorro(soma(C,V,3.31),6,[luar,violeta,rosa],6,6,.72,4);
    }
  }
};
// Aparo. De frente a aresta dourada quebra em quatro, a esquiva deixa duas luas frias no chão.
respostas.aparo=(p,v,{arco,traco})=>{
  const a=p.b.her.yaw, L=[cos(a),0,-sin(a)], O=[v.x,v.y,v.z];
  const sol=['47133c','9f3321','ff9c18','ffed73','fffce1'];
  for(let j=0;j<4;j++){
    const t=j*tau/4+.31,V=[L[0]*cos(t),sin(t),L[2]*cos(t)];
    arco(O,L,up,t-.72,t+.52,1.03,.19,.25,sol,.017*j);
    traco(soma(O,V,.32),soma(O,V,.93),soma(O,V,j%2?1.67:2.07),.23,.19,sol,L,.015);
  }
};
respostas.perfeita=(p,v,{arco})=>{
  const O=[v.x,v.y+.41,v.z];
  for(let j=0;j<2;j++){
    const a=j*Math.PI;
    arco(O,[1,.26,0],[0,0,1],a,a+2.88,1.39,.105,.4,geada,.063*j,.43,.26);
  }
};
// Raio. Trajetória única até o ponto de impacto, com bifurcações que apagam primeiro.
respostas.raio=(p,v,{traco})=>{
  const base=[v.x,v.y+.06,v.z], X=[1,0,.25];
  const arco=['38115c','8742de','ffa835','fff08c','fffef2'];
  let A=base;
  for(let i=1;i<=11;i++){
    const B=soma(soma(base,up,i*.67),X,.43*sin(i*4.36));
    traco(soma(A,up,-.16),soma(A,X,.07),soma(B,up,.12),.23,.29,arco,X,.006*(11-i));
    if(i%3===2){
      const D=soma(A,X,cos(i)*1.6);
      traco(A,D,soma(D,up,-.84),.108,.165,prata,X,.03);
    }
    A=B;
  }
};
respostas.cura=(p,v,{arco})=>{
  const h=p.b.her, O=[h.x,h.y+.91,h.z];
  const jade=['083447','199777','63f0ac','cbffc8','fffffa'];
  for(let j=0;j<2;j++){
    const t=j*Math.PI;
    arco(O,[1,0,0],[0,0,-1],t,t+5.5,.79,.078,.61,jade,j*.082,.56,1.55);
  }
};
// Sorna. Usar a mesma travessia do martelo que dispara o som.
respostas.forja=(p,v,{traco,arco})=>{
  const O=[v.x,v.y+.03,v.z];
  arco(O,[1,0,0],[0,0,1],0,tau,.27,.055,.15,chama);
  for(let i=0;i<9;i++){
    const a=i*2.4+p.t, V=[cos(a),0,sin(a)], d=.47+.093*(i%5);
    const meio=soma(soma(O,V,d*.53),up,.18+i%3*.135);
    const fim=soma(soma(O,V,d),up,.09+(i%4)*.052);
    traco(O,meio,fim,i%2?.052:.031,.24+.028*(i%3),chama,up,(i%3)*.014);
  }
};
// Cerâmica. Filetes da borda esmaltada acompanham a poeira da peça real.
respostas.quebrou=(p,v,{traco})=>{
  if(v.k!=='jarro')return;
  const O=[v.x,v.y+.59,v.z], esmalte=['362245','824531','c0784f','6ca6cf','ffe6ab'];
  for(let i=0;i<7;i++){
    const a=i*2.4,V=[cos(a),0,sin(a)];
    traco(soma(O,V,.16),soma(soma(O,V,.8),up,.74+.115*(i%4)),
          soma(soma(O,V,1.18+(i%3)*.21),up,-.48),.054,.34+.049*(i%3),esmalte,up,.024*(i%2));
  }
};
})(window.BT);
