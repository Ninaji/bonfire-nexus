// Volgranndur · Trono vazio
// https://bonfiretales.com.br/mundo/regioes/volgranndur/
// Do Pé da Garganta à Coroa de Grondhal.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);

const trabalho=[
 ['vistoria','pedreiro','guarda','fonte','guincho','estagem','oficina'],
 ['brasa','bomba','trilho','fonte','roda','carga','sinos'],
 ['desfile','pilar','votos','fonte','trava']
];
function poligono(p,w=p.w,d=p.d){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([l,n])=>ponto(p,p.t,n*d*.5,l*w*.5));
}
// Separação nos eixos dos dois polígonos. O bordo livre inclui os parapeitos.
function separado(a,b,m=.63){
 for(const q of [a,b])for(let i=0;i<q.length;i++){
  const [x,z]=q[i],[u,v]=q[(i+1)%q.length],dx=z-v,dz=u-x;
  const va=a.map(r=>r[0]*dx+r[1]*dz),vb=b.map(r=>r[0]*dx+r[1]*dz);
  if(max(min(...vb)-max(...va),min(...va)-max(...vb))>m*hypot(dx,dz))return true;
 }
 return false;
}
function livre(P,p,m=.81,sem){
 const A=poligono(p);
 for(const f of P.formas){
   if(hypot(f.cx-p.x,f.cz-p.z)>f.R+p.r+4+m)continue;
   if(!separado(A,f.pts,m))return false;
 }
 for(const q of P.bacia.lotes)if(q!==sem&&!separado(A,poligono(q),1.97))return false;
 return true;
}
function setores(P,s){
 const pain=[],entrada=P.corr.find(c=>c.b===s.id)||P.corr[0],rumo=yaw(entrada);
 B.Cenario.prototype.arestas.call({P},s,.082,e=>{
  for(const [u,v] of e.tr){
   const l=(u+v)*.5,t=e.yaw,x=e.cx+l*cos(t),z=e.cz-l*sin(t);
   pain.push({x,y:s.y,z,t,w:v-u,rumo:atan2(x-s.cx,z-s.cz),i:e.i});
  }
 });
 const eixo=s.id?atan2(s.fx,s.fz):rumo;
 if(s.saida)for(const v of pain){
   const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-eixo);
   if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
   v.saida={esq:lim((-2.68-base)/dt,-v.w*.5,v.w*.5),dir:lim((2.68-base)/dt,-v.w*.5,v.w*.5)};
 }
 return {pain,eixo,rumo,obra:trabalho[P.andar][s.id],s};
}
// As passarelas ligam uma margem ao talude do lote, já reservado além da pista.
function lotes(P,h){
 const {s,rumo,pain}=h,a=P.andar,b=P.bacia;
 function margem(k,w,d,angulo){
  const nota=v=>4.68*cos(v.rumo-angulo)+1.85*min(1,v.w/w)-.31*abs(sin(v.rumo-v.t));
  const faces=pain.filter(v=>!v.saida&&!v.k&&v.w>1.9).sort((u,v)=>nota(v)-nota(u));
  for(const recuo of [2.876,1.09,4.925,6.78,9.42,14,18,23])for(const v of faces){
   for(const l of [0,-1.4,1.4,-3,3,-5,5]){
    if(abs(l)>v.w*.44)continue;
    const [x,z]=ponto(v,v.t,recuo+d*.5,l),p={k,x,y:s.y,z,t:v.t+PI,w,d,r:hypot(w,d)*.5,id:s.id,recuo,l};
    if(!livre(P,p,.83))continue;
    {
      const [x,z]=ponto(p,p.t,-d*.5-5.004);
      if(!livre(P,{k:'borda',x,z,t:p.t,w:w-.08,d:6,r:hypot(w-.08,6)*.5},.71))continue;
    }
    Object.assign(v,{k,lote:p});b.lotes.push(p);b[k]=p;
    return;
   }
  }
  throw Error('Sem margem em '+[P.semente,a,k]);
 }
 if(a===0&&!s.id)margem('obelisco',11.349,11.224,rumo+.91);
 if(a===0&&s.id===1)margem('obras',15.432,8.741,rumo-1.276);
 if(a===1&&!s.id)margem('ordens',13.24,7.119,rumo-.985);
 if(a===1&&s.id===1)margem('forja',19.173,8.564,rumo+.487);
 if(a===2&&s.id===3)margem('trono',18.231,10.748,rumo-.841);
 if(a===2&&s.tipo==='arena')margem('fecho',20.52,12.743,rumo);
}
function repartir(P,h){
 const {s,pain,eixo,rumo,obra}=h;
 const reservar=(tipo,ang,w,d)=>{
  const nota=v=>cos(ang-v.rumo)*2.7+.32*min(10,v.w);
  const opcoes=pain.filter(v=>!v.k&&!v.modelo&&!v.saida&&v.w>=w+.42).sort((a,b)=>nota(b)-nota(a));
  for(const v of opcoes){
   const [x,z]=ponto(v,v.t,d*.5+1.108),p={k:tipo,x,y:s.y,z,t:v.t+PI,w,d,id:s.id,r:hypot(w,d)*.5};
   if(!livre(P,p,.53))continue;
   v.modelo=tipo;v.banca=p;P.bacia.lotes.push(p);return v;
  }
 };
 h.frente=reservar(obra,rumo+(s.id%2?.78:-.83),7.24,4.68);
 if(s.R>14)reservar(['mercearia','trilho','prata'][P.andar],eixo-1.74,5.46,3.92);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'penhor':'fardo',rumo+1.25,6.38,4.28);
}




function noMonte(e,x,z){
 return [(x-e.x)*cos(e.t)-(z-e.z)*sin(e.t),(z-e.z)*cos(e.t)+(x-e.x)*sin(e.t)];
}
function implantar(P){
 const a=P.andar,b=P.bacia,c=P.corr[0];
 const t=yaw(c)+PI,e=b.eixo={x:c.ax,y:0,z:c.az,t};
 const pts=P.formas.flatMap(f=>f.pts).concat(b.lotes.flatMap(p=>poligono(p))).map(([x,z])=>noMonte(e,x,z));
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
 const z=min(-183,min(...zs)-23);
 Object.assign(e,{x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs),arco:z});
 for(const p of b.lotes)[p.X,p.Z]=noMonte(e,p.x,p.z);
}
function quintal(p){
 const [x,z]=ponto(p,p.t,-2.831);
 return {...p,x,z,d:p.d+5.662,r:p.r+4};
}
function moradias(P){
 const e=P.bacia.eixo,lista=e.casas=[];
 if(P.andar!==0)return;
 const R=new Sorte(1237);
 for(const [i,c] of P.corr.entries())for(const v of D){
   const t=yaw(c)-v*PI*.5;
   const n=max(1,floor((c.sb-c.sa-1.3)/11.56)),du=(c.sb-c.sa-3.2)/n;
   for(let j=0;j<n;j++){
     const u=c.sa+1.6+(j+.5)*du;
     if(i===0&&(v>0&&j===0||v<0&&j===n-1))continue;
     const tipo=(i+j+(v<0))%3;
     const k=R.entre(1.057,1.233),folga=8.291+1.517*((i+2*j+(v<0))%3);
     const [x,z]=centro(c,u,v*(c.meia+folga));
     const p={x,y:cota(c,u),z,t,u,v,i,k,tipo,folga,w:7.766*k,d:6.979*k,r:5.472};
     if(!livre(P,quintal(p),.468)||lista.some(q=>!separado(poligono(quintal(q)),poligono(quintal(p)),.23)))continue;
     const [ex,ez]=centro(c,u,v*(c.meia+folga*.5+.31));
     const faixa={x:ex,z:ez,t,w:4.9,d:folga-.679,r:folga*.65};
     if(!livre(P,faixa,.086)||lista.some(q=>!separado(poligono(q),poligono(faixa),.063)))continue;
     [p.X,p.Z]=noMonte(e,x,z);
     lista.push(p);
   }
 }
}
function agrupar(P){
  const nivel=[-3.2,-10.54,-126.781][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const bacia=P.bacia={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  for(const h of bacia.salas)lotes(P,h);
  for(const h of bacia.salas)repartir(P,h);
  implantar(P);moradias(P);
  for(const s of P.salas){
    const h=bacia.salas[s.id];
    const ang=h.pain.find(v=>v.modelo)?.rumo??h.frente?.rumo??h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const opcoes=(p,r,t,g,vivo,ajuste=0)=>{
      // O herói tem 90 cm de diâmetro. A folga do parapeito continua livre
      // inclusive com as cargas intactas e a luz na base do poste.
      // As cargas reservam 54,5 cm na escolha de lugar, com 45 cm de colisão.
      if(s.saida&&p.t==='biombo')g=max(g,1.37);
      g=max(g,vivo?1.31+p.r-r:1.31);
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(2.971,max(3.19,s.R*.42)-.67*ajuste))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<max(1.117+r,c.w+r+.66-ajuste*.264)))return;
      const q={x,z,r,t};
      if(anteriores.some(o=>metros(q,o)<o.r+1.31+(vivo?p.r:r)))return;
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo){
        q.passo={x:x-1.32*u,z:z-1.32*v};
        if(s.id&&s.aoi&&metros(q.passo,s.aoi)<(s.aoi.fonte?2.269:1.627))return;
      }
      // O corpo de 90 cm precisa passar entre quaisquer
      // dois objetos fixos, incluindo os postos e os lampiões.
      q.luz=!!p.luz;
      q.fixo=!vivo;
      if(pos.some(b=>{
        
        const distancia=metros(q,b);
        return distancia<r+b.r+1.31||
          q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
          q.luz&&b.luz&&distancia<3.76;
      }))return;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
       for(const g of (ajuste>=3?[1.31,1.677,2.22,2.713,3.224,3.82,4.42,4.89,5.44,6.05,6.643,7.421]:vivo?[borda,1.81,3.21,4.71,6.82,8.33]:p.luz?[.337,2.411,3.367,5.11,6.83]:[borda,1.81,3.38,4.5,6.02,7.11])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'veio');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.106+.073*sin(s.id*2.14),-1.537,2.824,1.933][r];
      const d=[.36,1.687,.81][j]+.183*(1+sin(2.7*i));
      assentar(p,p.r,a+lado*[0,.729,1.739][j]/s.R,h.obra,d);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries())assentar(p,p.t==='arvore'?.5:p.r,
      ang+(s.id%2?1:-1)*[.538,-1.867,2.155][floor(i/2)%3]+(i%2===0?.106:-.123),h.obra,[2.778,.497,1.996][i%3]);
  }
}
const linho='d8caa3';
function saco(F,x,y,z,e=1,cor='cc9358'){
  F.em(x,y,z,0,0,0,e);
  F.cor(cor).lofa([[-.034,.491],[.29,.63],[.861,.566],[1.17,.312],[1.28,.137],[1.46,.331]],8);
  F.cor('794130').lofa([[1.19,.242],[1.27,.236]],7);
  F.cor('63433a').lofa([[1.422,.199],[1.484,.228]],7);
  F.sai();
}
function caixa(F,x,y,z,k,cor='9b5c38'){
  F.em(x,y,z,0,0,0,k);
  bloco(F,cor,0,.675,0,1.51,1.35,1.507);
  for(const v of D){
    bloco(F,'693e32',0,.68+v*.562,.769,1.58,.16,.088);
    bloco(F,'b6804e',v*.658,.69,0,.18,1.404,1.545);
  }
  pau(F,'543031',[-.624,.146,.808],[.65,1.2,.808],.091,4);
  F.sai();
}
function mesa(F,w,y,z,d,c,altura=.172){
  const x=w*.5-.245;
  bloco(F,c,0,y-altura*.5,z,w,altura,d);
  for(const v of D)for(const q of D)
    bloco(F,madeira,v*x,y*.5-.086,z+q*(d*.5-.151),.205,y-.116,.198);
  bloco(F,madeira,0,y*.27,z,w-.34,.163,.156);
  for(const v of D)bloco(F,madeira,x*v,y*.27,z,.153,.143,d-.19);
}
function ordem(F,x,y,z,t=0,k=1){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'efca87',0,.062,0,.916,.146,.694);
  bloco(F,linho,0,.149,0,.903,.052,.725);
  bloco(F,'96392e',.147,.176,0,.138,.017,.739);
  F.em(.15,.188,.22);
  F.cor('b72d27',.141,.232).lofa([[-.017,.134],[.052,.119]],8);
  F.sai().sai();
}
function lampiao(F,x,y,z,k,c=luz){
 F.em(x,y,z,0,0,0,k);
 F.cor(ferro,.39).lofa([[-.487,.105],[-.381,.232],[-.283,.251],[-.227,.168]],8);
 F.cor(c,.19,1.47).lofa([[-.242,.185],[-.077,.233],[.212,.198],[.252,.114]],8);
 F.cor(cobre,.36).lofa([[.195,.23],[.242,.263],[.326,.11],[.377,.085]],8);
 for(const d of D)for(const e of D)bloqueio(d*.155,e*.155);
 function bloqueio(x,z){bloco(F,ferro,x,-.014,z,.029,.51,.029)}
 F.sai();
}
function base(F,r,cor){
 const n=r>2?32:12;
 F.cor(cor,.17).lofa([[-.061,r*.913],[.113,r],[.187,r*.989],[.235,r*.873]],n,{t0:0});
 F.cor(bronze,.37).lofa([[.073,r*.973],[.14,r*.998],[.168,r*.981]],n,{t0:0,t1:0});
}
function volume(F,c,x,y,z,w,h,d,b=0){
 F.em(x,y,z).cor(c,0,b).bola(w,h,d,8,5,{liso:0});F.sai();
}


function pinha(F,x,y,z,h){
 F.em(x,y,z,0,sin(x+z),0,h);
 F.cor('453834').lofa([[-.016,.055],[.708,.047]],6);
 for(let i=0;i<4;i++){
  const r=.289-.045*i,b=.241+i*.182;
  F.em(0,b,0,0,i*.567);
  F.cor(i%2?'214452':'2b4957').lofa([[-.067,r*.81],[0,r],[.293,.021]],7);
  F.cor(neve).lofa([[.041,r*.994],[.083,r*.866],[.312,.009]],7,{t0:0});
  F.sai();
 }
 F.sai();
}
function cristais(F,h){
 for(const i of [-1,0,1]){
   F.em(i*.272,0,.071*i,0,.389,-.197*i,h);
   F.cor(i===0?'6997b3':pedra,.206,.15).lofa([[-.125,.214],[1.58-.461*abs(i),.219],[1.974-.46*abs(i),0]],5);
   F.sai();
 }
}
function pisoDaEscada(cen,s,K,pad,cor,base,superior){
  cen.poligono(K,s.f,s.y,cor,pad);
  const p=s.plat[0],n=14,step=p.h/n;
  K.o=5;
  let A=geo.afasta(p.f,p.rampa),antes=s.y;
  for(let i=0;i<n;i++){
    const B=geo.afasta(p.f,p.rampa*(1-(i+1)/n)),h=s.y+step*(i+.5);
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length,a=A[j],b=A[k],c=B[k],d=B[j];
      const P=(a,y)=>[a[0],y,a[1]];
      K.cor(i%2?'5b645e':'6a7673').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(i%2?'948a9b':'918c95').quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
    }
    antes=h;A=B;
  }
  cen.poligono(K,p.f,antes,superior,7);
}
// A face inteira de uma parede, inclusive sua mobília, abre para a câmera
// quando esta cruza o plano. A fachada continua intacta no enquadramento oposto.
function recorte(cen,s,F,w,fn){
  const ini=F.p.length/3;
  fn();
  const a=sin(w.t),b=cos(w.t);
  cen.cortes[s.id].push({ini,fim:F.p.length/3,plano:[a,b,w.x*a+w.z*b]});
}
function preparar(cen,q){
  const a=cen.P.andar,m=q.solido,ant=m.onBeforeCompile;
  if(a===2){
    const p=q.piso,antes=p.onBeforeCompile;
    p.customProgramCacheKey=()=>'volgrath-granito-coroa';
    p.onBeforeCompile=function(s){
      antes.call(this,s);
      s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>').replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.613);float metalnessFactor=k==9?');
    };
  }
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'volgrath-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*'+(a===1?'vec3(.28,.235,.214)':'vec3(.061)')+'; float tre=');
    s.fragmentShader='varying vec3 vFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 N=vFace.xy;
      float pg=dot(cameraPosition.xz,N)-vFace.z;
      float pf=dot(uFoco.xz,N)-vFace.z;
      if(dot(N,N)>.75&&uFoco.w>0.&&pf<.4&&pg>-.38&&distance(vW.xz,uFoco.xz)<16.)discard;
      if(vAux.x>8.){
        vec2 X=vec2(dot(vW.xz,vec2(N.y,-N.x)),vW.y);
        float dx=vAux.x<9.5?1.59:1.12;
        vec2 tex=X/vec2(dx,.66*dx);tex.x+=.47*mod(floor(tex.y),2.);
        vec2 f=abs(fract(tex)-.5); float ve=max(f.x,f.y);
        vec2 ix=floor(tex);float r=fract(17.31*fract(ix.x*.45712+ix.y*.6951));
        float luz=.884+.26*r+.077*sin(dot(X,vec2(1.31,3.72)));
        float g=1.-smoothstep(.018,.097,fwidth(ve));
        luz*=1.-g*.46*smoothstep(.457,.5,ve);
        diffuseColor.rgb*=luz;
      }`);
  };
}
function vigia(F,h=2.34){
 F.em(0,0,0,0,0,0,h/2.3);
 F.cor(negro,.24).lofa([[-.017,.443,.299],[.34,.396,.271],[1.988,.34,.234],[2.277,.128,.108]],5,{e:4});
 for(let i=0;i<4;i++){
   F.em(0,.771+.267*i,.212,0,0,.78);
   bloco(F,i%2?sinal:sal,0,0,0,.188,.172,.085,.31);
   F.sai();
 }
 F.cor('bc8a57',.6).lofa([[.381,.414,.283],[.479,.393,.28]],5,{e:4});
 F.sai();
}
function mobilia(cen,s,F){
 const a=cen.P.andar;
 if(!s.id){
  F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
  base(F,.8,ferro);caixa(F,0,.214,0,.664);
  ordem(F,0,1.143,0,-.24,.76);F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)portal(cen,s,F);
 let j=0;
 for(const p of s.props){
   if(p.solto)continue;
   const i=F.p.length,r=p.t==='arvore'?.5:p.r;
   F.em(p.x,p.y,p.z,0,p.rot);
   base(F,r,p.luz?ferro:a===2?negro:a===1?pedra:madeira);
   if(p.luz){
     const t=p.luzY;
     F.cor(ferro,.39).lofa([[.175,r*.58],[.352,r*.66],[.419,.086],[t-.245,.083]],7,{t0:0});
     F.cor(bronze,.27).lofa([[t*.57,.109],[t*.67,.113]],7);
     lampiao(F,0,t,0,p.luzY<1.2?.84:1,cen.k.luz);
   }else if(p.t==='lago'){
     F.cor(ferro).lofa([[.17,r-.32],[.795,r-.24],[.797,r-.58],[.41,r-.68]],24,{t1:0});
     F.cor(negro).lofa([[.314,r-.58],[.401,r-.57]],24,{t0:0});
     for(let i=0;i<9;i++){
       F.em(0,.35,0,0,i*TAU/9+.38);
       F.cor(i%2?cinza:aco,.14,.21).lofa([[-.12,.364,.245,0,r*.497],[.58,.336,.249,0,r*.498],[1.148+.588*sin(i*3.6),.017,.019,0,r*.541]],5);
       F.sai();
     }
   }else{
    const q=j++%3;
    F.em(0,.217,0);
    if(a===2)vigia(F,1.66+.27*q);
    else if(p.t==='arvore'&&a===0)pinha(F,0,0,0,1.487);
    else if(p.t==='biombo')cristais(F,1.04);
    else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
    else if(p.t==='coluna'||p.t==='arvore')cristais(F,.57+.1*q);
    else if(!q)caixa(F,0,0,0,.69);
    else if(q===1)cristais(F,.832);
    else saco(F,0,0,0,min(1.08,r*1.388),'d8c299');

    F.sai();
   }
   F.sai();caber(F,p,i);
 }
}
function portal(cen,s,F){
 const a=cen.P.andar,{x,z}=s.saida;
 F.em(x,cen.P.altura(x,z)-.119,z,0,atan2(s.fx,s.fz)+PI);
 for(const d of D){
  const u=d*2.923;
  bloco(F,pedra,u,2.527,0,.897,5.342,1.22);
  for(const j of [0,1,2])bloco(F,a?negro:ferro,u,j*2.302+.361,0,1.096,.387,1.394);
  pau(F,basalto,[u,3.58,.214],[d*1.493,5.043,.214],.361,5);
  lampiao(F,u,3.125,.821,1.19,a?cinza:luz);
 }
 bloco(F,ferro,0,5.112,0,7.13,.627,1.54);
 bloco(F,cal,0,5.47,0,7.445,.181,1.756);
 for(let i=0;i<3;i++)bloco(F,a?cinza:vidro,0,5.886+i*.218,0,6-i*1.56,.264,1.654);
 F.em(0,5.438,.874,PI/2);
 F.cor(ferro).lofa([[-.116,.986],[.072,.927]],8);
 for(const d of D)pau(F,sinal,[d*.559,.106,-.193],[0,.106,.45],.097,5,1.1);
 F.sai().sai();saida(cen,s,a?0xb995ff:0xffdb85);
}
function corredor(cen,c,i){
  const a=cen.P.andar,w=c.meia+.074,sa=cen.P.salas[c.a],sb=cen.P.salas[c.b];
  const {F,K}=cen.salas[c.a],t=yaw(c);
  const lado=(s,l,dir)=>{
    let q=1e4;
    const [x,z]=centro(c,dir>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*dir;
      if(k>.0001)q=min(q,(f.d-f.nx*x-f.nz*z)/k);
    }
    return dir>0?q:c.L-q;
  };
  const pontos=[-w,w];
  for(const s of [sa,sb])for(const [x,z] of s.f.pts){
    const l=(x-c.ax)*c.dz-(z-c.az)*c.dx;
    if(abs(l)<w-.001)pontos.push(l);
  }
  pontos.sort((a,b)=>a-b);
  const faixas=l=>{
    const p=lado(sa,l,1),q=lado(sb,l,-1);
    const m=max(p,c.sa+1.2),n=min(q,c.sb-1.2);
    return [[p,c.ya],[m,c.ya],[n,c.yb],[q,c.yb]].map(([u,y])=>{
      const [x,z]=centro(c,u,l);return [x,y,z];
    });
  };
  K.cor(pisos[a],t);K.o=12+[5,0,7][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('523536').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// O piso de cada passagem encontra as quinas de ambas as margens.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};

const ini=max(c.sa+.07,lado(sa,-w,1),lado(sa,w,1))+.393,fim=min(c.sb-.07,lado(sb,-w,-1),lado(sb,w,-1))-.393;
  via(cen,c,i,F,pt,w,ini,fim);
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// A linha do corrimão fica além da borda percorrível, inclusive nas curvas.
function apoio(cen,s,F){
 const a=cen.P.andar;
 const anel=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);


 const P=cen.P,o=P.bacia.eixo;
 const R=new Sorte(s.id*1298+517*a+173);
 let inf=anel(0,-.004);
 for(const [d,h,cor] of [[.084,-.164,'b8b8ab'],[.147,-.457,'6c6264'],[.739,-.912,'4a4858'],[1.365,cen.nivel-s.y-.13,'4b4754']]){
   const prox=anel(d,h);
   for(let j=0;j<inf.length;j++){
     const i=(j+1)%inf.length,Q=[inf[j],inf[i],prox[i],prox[j]];
     if((inf[i][2]-inf[j][2])*(inf[j][0]-s.cx)<(inf[i][0]-inf[j][0])*(inf[j][2]-s.cz))Q.reverse();
     F.cor(cor,.117,.059).tri(Q[0],Q[1],Q[2]);
     F.cor(cor,.11,.021).tri(Q[0],Q[2],Q[3]);
   }
   inf=prox;
 }
}
function peitoril(cen,s,F,v){
 const a=cen.P.andar,W=v.w*.5;
 F.em(v.x,v.y,v.z,0,v.t+PI);
 function grade(x,w,baixo=false){
  if(w<.072)return;
  const h=baixo?.615:a===1?1.116:.94,n=max(1,round(w/3.62));
  F.em(x,0,-.157);
  bloco(F,a===2?granito:a?ferro:pedra,0,.077,0,w+.089,.291,.348,0);
  if(a===2)bloco(F,granito,0,h*.45,0,w+.075,h-.07,.289);
  bloco(F,a===1?aco:a?pedra:neve,0,h,0,w+.08,.13,.397);
  for(let j=0;j<=n;j++){
    const l=(j/n-.5)*w;
    bloco(F,a===1?ferro:a?negro:madeira,l,h*.5,0,.314,h+.311,.371);
    bloco(F,a===2?sal:bronze,l,h+.157,0,.357,.105,.421);
    if(a<2&&j<n)cabo(F,[l,h-.161,0],[l+w/n,h-.161,0],min(h*.43,w/n*.127),.059,'dfbf81');
  }
  if(a===2)bloco(F,sal,0,h+.068,-.089,w,.034,.126,.22);
  
  F.sai();
 }
 if(v.saida)for(const [u,r] of [[-W,v.saida.esq],[v.saida.dir,W]]){if(r>u)grade((r+u)*.5,r-u)}
 else if(v.k||v.modelo){
   const abertura=min(W,1.21);
   for(const d of D)grade(d*(abertura+W)*.5,W-abertura,true);
   bloco(F,a?basalto:madeira,0,-.082,-.147,2*abertura+.072,.153,.367);
   if(W>1.38){
     for(const d of D)bloco(F,bronze,d*abertura,.343,-.162,.239,.643,.412);
     for(const d of D)bloco(F,ferro,d*abertura,.682,-.162,.291,.084,.461);
   }
 }else grade(0,v.w);
 F.sai();
}
// Cantaria do caminho. A face de fora acompanha os trechos inclinados.
const pizarra='445160',granito='777580',nacar='c2bdad',brasa='ff9b37',fogon='ff5f18',seda='a1392d',sombra='1c2433';
function laje(F,c,x,y,z,w,d,h=.366){
 bloco(F,c,x,y-h/2,z,w,h,d);
}
function tora(F,c,x,y,z,r,h,n=8){
 F.em(x,y,z);F.cor(c).lofa([[-.013,r],[h,r]],n);F.sai();
}
function blocoEntre(F,c,x,z,w,d,y,v){
 bloco(F,c,x,(y+v)*.5,z,w,abs(y-v),d);
}
function via(cen,c,i,F,pt,w,ini,fim){
 const a=cen.P.andar,t=yaw(c);
 for(const v of D){
   const l=(w+.208)*v,casas=cen.P.bacia.eixo.casas.filter(p=>p.i===i&&p.v===v);
   const aberturas=casas.map(p=>[p.u-1.865,p.u+1.865]);
   const cortes=[ini,...aberturas.flat(),fim].sort((x,y)=>x-y);
   const blocos=[],postos=[];
   for(let b=1;b<cortes.length;b+=2){
     const q=cortes[b-1],r=cortes[b],n=ceil((r-q)/3.53);
     for(let i=0;i<n;i++)blocos.push([mist(q,r,i/n),mist(q,r,(i+1)/n)]);
     for(let i=0;i<=n;i++)if(i===n||i%2===0||a===1)postos.push(mist(q+.329,r-.329,i/n));
   }
   for(const [j,[q,m]] of blocos.entries()){
     const s=pt(l,q),r=pt(l,m),h=(s[1]+r[1])*.5;
     F.em((s[0]+r[0])*.5,h,(s[2]+r[2])*.5,0,t);
     const a0=atan2(r[1]-s[1],m-q);
     F.em(0,0,0,-a0);
     const d=hypot(r[1]-s[1],m-q);
     bloco(F,a===1?ferro:granito,0,-.468,0,.673,1.183,d-.013);
     bloco(F,a===1?bronze:nacar,0,.181,0,.716,.164,d-.017);
     if(a!==1){
       bloco(F,j%2?pizarra:basalto,0,.497,0,.499,.484,d-.021);
       bloco(F,a===2?bronze:aco,0,.753,0,.583,.069,d-.019);
       bloco(F,a===2?nacar:neve,0,.842,0,.639,.118,d-.021);
     }
     if(a===1)for(const y of [.475,.914])bloco(F,y>.5?bronze:ferro,0,y,0,.106,.119,d+.08);
     F.sai().sai();
   }
   for(const [j,s] of postos.entries()){
     const b=pt(l,s);
     F.em(...b,0,t);
     bloco(F,a===1?ferro:basalto,0,.462,0,.714,1.429,.691);
     bloco(F,bronze,0,a===1?1.123:1.108,0,.787,.146,.789);
     bloco(F,a===1?ferro:neve,0,1.241,0,.783,.121,.769);
     if(!j||j===postos.length-1||a===1&&j%3===0)lampiao(F,0,1.682,0,.799,a===2?sinal:luz);
     F.sai();
   }
 }
 if(a===2){travessia(cen,c,F,w,ini,fim);return;}
 const passos=ceil((fim-ini+5.21)/4.12);
 for(let j=0;j<passos;j++){
   const p=ini-2.61+(j+.5)*(fim-ini+5.21)/passos;
   const [x,y,z]=pt(0,p);
   F.em(x,y,z,0,t);
   const h=y-cen.nivel;
   bloco(F,j%2?basalto:pizarra,0,-h*.5-.14,0,w*2+.19,h-.07,(fim-ini+5.21)/passos+.095);
   for(const v of D)bloco(F,granito,(w+.199)*v,-h*.5-.173,0,.934,h-.15,.831);
   F.sai();
 }
}
function plataforma(cen,p,F){
 const b=cen.nivel-p.y;
 blocoEntre(F,pizarra,0,0,p.w-.48,p.d-.48,b-.371,-.319);
 laje(F,granito,0,-.012,0,p.w,p.d,.378);
 const g=p.recuo+.309;
 laje(F,nacar,p.l,-.021,(p.d+g)*.5,2.413,g,.374);
 for(const v of D)bloco(F,basalto,p.l+v*1.148,-.324,(p.d+g)*.5,.173,.413,g+.016);
}
function entalhe(F,c,x,y,z,w,h,d,v=1,l=0){
 // Perfil em X e Y com espessura ao longo de Z.
 const n=w.length;
 for(let j=0;j<n;j++){
   const k=(j+1)%n,A=w[j],B=w[k];
   const q=[[x+A[0],y+A[1],z+d],[x+A[0],y+A[1],z],[x+B[0],y+B[1],z],[x+B[0],y+B[1],z+d]];
   F.cor(c,0,l).quad(...(v<0?q.reverse():q));
 }
 for(let j=1;j<n-1;j++){
   const q=[w[0],w[j],w[j+1]].map(([a,b])=>[x+a,y+b,z+d]);
   F.cor(c,0,l).tri(...(v<0?[...q].reverse():q));
   F.cor(c,0,l).tri(...(v<0?q:[...q].reverse()).map(([a,b])=>[a,b,z]));
 }
}
function arco(F,x,y,z,r,h,e,d,c,cunhas=11){
 F.em(x,y,z);
 for(const v of D){
   bloco(F,c,v*(r+e*.5),h*.5,0,e,h+.03,d);
   bloco(F,nacar,v*(r+e*.5),h-.11,0,e-.024,.393,d+.44);
 }
 const p=(a,k)=>[k*cos(a),h+k*sin(a)];
 for(let j=0;j<cunhas;j++){
   const a=j*PI/cunhas,b=(j+1)*PI/cunhas;
   const meio=j===floor(cunhas/2);
   entalhe(F,meio?nacar:j%2?c:granito,0,0,-d*.5,[p(a,r),p(a,r+e),p(b,r+e),p(b,r)],0,d+(meio?.332:.039));
 }
 F.sai();
}
function habitacao(F,x,y,z,t,j,k=1,perto=false){
 const c=['747686','9b8679','857e79','aaa69c','8e7d78'][j%5],p=['435366','374452','783f36','474460','384957'][j%5];
 const h=j%4===1?6.53:j%5===0?3.62:4.1;
 F.em(x,y,z,0,t,0,k);
 bloco(F,basalto,0,.384,0,6.82,1.246,5.87);
 bloco(F,c,0,h*.5+.591,0,6.286,h,5.524);
 const a=h+.5;
 entalhe(F,c,0,a,-2.761,[[-3.14,0],[3.14,0],[0,2.341]],0,5.522);
 for(const v of D){
   F.em(v*1.728,a+1.066,0,0,0,-v*.624);
   bloco(F,p,0,0,0,4.631,.378,6.36);
   bloco(F,neve,0,.197,-.081,4.603,.199,6.171);
   F.sai();
   for(const b of D)bloco(F,basalto,2.997*v,h*.5+.597,b*2.63,.375,h+.127,.417);
   for(let i=0;i<(h>5.4?2:1);i++){
     bloco(F,ferro,v*2.021,2.133+i*2.705,2.788,1.161,1.613,.203);
     bloco(F,j%3?luz:brasa,v*2.021,2.141+i*2.705,2.886,.825,1.283,.111,.933);
     bloco(F,negro,v*2.021,2.17+i*2.705,2.951,.131,1.362,.063);
   }
 }
 bloco(F,madeira,0,1.322,2.855,1.939,2.718,.313);
 bloco(F,bronze,0,2.781,2.949,2.332,.198,.391);
 bloco(F,cal,0,.154,3.224,2.077,.345,.701);
 bloco(F,pedra,1.822,h+1.9,-1.19,.913,2.334,.877);
 bloco(F,basalto,1.822,h+3.064,-1.19,1.184,.27,1.159);
 if(perto)fachada(F,j,h,p);
 F.sai();
}
function bastiao(F,x,y,z,h,r,c=basalto){
 F.em(x,y,z);
 F.cor(c).lofa([[-3,r*1.16],[h*.2,r*1.15],[h*.25,r],[h-1.31,r],[h-.96,r*1.097],[h,r*1.097]],10);
 F.cor(granito).lofa([[h*.39,r*1.034],[h*.407,r*1.034]],10);
 F.cor(bronze).lofa([[h-1.32,r*1.04],[h-.821,r*1.113]],10);
 for(let j=0;j<10;j++){
   F.em(0,0,0,0,(j+.5)*TAU/10);
   bloco(F,c,0,h+.57,r*.91,r*.41,1.269,r*.321);
   bloco(F,neve,0,h+1.27,r*.91,r*.426,.216,r*.346);
   bloco(F,luz,0,h*.69,r*.971,.524,1.826,.388,1.529);
   F.sai();
 }
 F.cor(bronze).lofa([[h-.36,r*.489],[h+1.32,r*.631]],8);
 F.cor(brasa,0,1.76).lofa([[h+1.25,r*.521],[h+2.264,r*.315],[h+4.177,.168,.352,-.765,0]],8);
 F.sai();
}
function cidadela(F,x,y,z,v){
 F.em(x,y,z,0,-v*.154);
 bloco(F,pizarra,0,5.66,0,39,11.71,25);
 bloco(F,granito,0,11.7,0,40,1.37,26);
 for(const i of D)for(const k of D)bastiao(F,19.44*i,0,11.27*k,k>0?17.75:22.62,4.364);
 bloco(F,ferro,0,4.05,12.67,9.892,8.17,1.63);
 for(const v of D){
   bloco(F,seda,v*9.26,7.63,12.731,4.696,8.427,.922);
   F.em(v*9.26,8.48,13.21,0,0,PI/4);bloco(F,bronze,0,0,0,2.042,2.033,.125);F.sai();
 }
 F.sai();
}
function sobreAbismo(F,y,z){
 F.em(0,y,z);
 const n=10,u=18.77,r=7.67,h=17.23,e=(u-2*r)*.5;
 const y0=h+r+e;
 for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*u;
   arco(F,x,0,0,r,h,e,10.92,pizarra,9);
   for(const v of D){
     const perfil=[[0,y0],[r*.479,y0-.84],[r*.795,y0-2.54],[r*1.222,y0-6.81],[r*1.222,y0+.882],[0,y0+.882]];
     entalhe(F,i%2?granito:basalto,x,0,-4.975,perfil.map(([a,b])=>[v*a,b]),0,9.95,v);
   }
   bloco(F,basalto,x,y0+.69,0,u-.013,1.241,12.02);
   for(const v of D)bloco(F,nacar,x,y0+1.637,v*5.72,u-.019,.926,.812);
 }
 for(let i=0;i<=n;i++){
   const x=(i-n/2)*u;
   blocoEntre(F,basalto,x,0,4.038,11.54,-63,h+.06);
   bloco(F,granito,x,1.869,0,5.814,4.382,13.006);
   bloco(F,bronze,x,h*.561,0,4.513,1.316,12.111);
 }
 F.sai();
}

function povoar(cen,F){
 const P=cen.P,e=P.bacia.eixo;
 for(const [j,p] of e.casas.entries()){
   const c=P.corr[p.i],k=p.k;
   F.em(p.X,0,p.Z,0,p.t-e.t);
   const w=k*7.356,long=p.folga+.024,g=3.286*k;
   blocoEntre(F,basalto,0,(g-3.283*k)*.5,w,6.592*k,cen.nivel-.15,p.y-.224);
   laje(F,granito,0,p.y-.017,0,w,2*g,.291);
   habitacao(F,0,p.y-.017,0,0,j,k,true);
   const altura=p.y-cen.nivel;
   escadaria(F,0,cen.nivel,-g-2.897,PI,3.236,altura-.017,5.772);
   F.em(0,p.y-.017,-2.934*k,0,PI);
   bloco(F,madeira,0,1.477,.032,1.945,2.983,.309);
   for(const v of D){
     bloco(F,pinho,v*1.051,1.561,.142,.214,3.143,.464);
     for(const h of [.459,2.156]){
       bloco(F,ferro,v*.791,h,.227,.496,.167,.142);
       bloco(F,bronze,v*.829,h,.311,.086,.088,.051);
     }
     pau(F,madeira,[v*1.051,2.389,.262],[v*1.051,3.035,1.347],.119,4);
   }
   bloco(F,negro,0,1.425,.209,.057,2.866,.096);
   bloco(F,bronze,.293,1.137,.277,.253,.096,.144);
   bloco(F,pinho,0,2.98,.113,2.754,.219,.567);
   F.em(0,3.284,.611,.287);
   bloco(F,ferro,0,0,0,3.24,.181,1.984);
   bloco(F,neve,0,.103,0,3.297,.142,1.953);
   F.sai().sai();
   for(const v of D)bloco(F,granito,v*(w*.5-.514),p.y-.481,-g,.812,1.234,.821);
   // Duas metades inclinadas pousam diretamente no bordo da passagem.
   const b=1.856;
   const q=(v,r)=>[v*b,r?cota(c,p.u+v*b*p.v)-.009:p.y-.037,r?long:g-.057];
   const faces=[q(-1,0),q(-1,1),q(1,1),q(1,0)];
   F.cor(nacar).quad(...faces);
   const baixo=([x,y,z])=>[x,cen.nivel-.029,z];
   for(let k=0;k<4;k++){
     const a=faces[k],b=faces[(k+1)%4];
     F.cor(basalto).quad(a,baixo(a),baixo(b),b);
   }
   F.sai();
 }
}
function fundador(F){
 // Barba talhada em mechas, coroa de granito e lâminas cruzadas.
 const c='b3ac9a',esc='645e63',ouro='d7a65b',luz='dfc68d';
 for(const v of D){
   pau(F,esc,[v*1.233,-2.3,0],[-v*.889,-1.038,.08],.138,6);
   pau(F,ouro,[v*1.235,-2.3,.127],[v*.942,-2.117,.145],.169,6);
   entalhe(F,granito,0,0,-.22,[[v*.472,-1.295],[v*1.426,-1.674],[v*1.225,-.915],[v*.486,-.648]],0,.54,v);
   bloco(F,ouro,1.084*v,-1.107,.338,.281,.362,.099);
 }
 F.cor(c).lofa([[-1.01,.552,.381,0,.163],[-.36,.933,.632,0,.164],[.792,.923,.638,0,.165],[1.194,.716,.468,0,.172]],7);
 for(const v of D){
   bloco(F,negro,.404*v,.096,.746,.526,.251,.139);
   bloco(F,c,.433*v,.066,.827,.296,.079,.069);
   F.em(.439*v,.326,.727,0,0,.195*v);bloco(F,luz,0,0,0,.788,.187,.293);F.sai();
   F.em(v*.398,-.543,.841,0,0,-v*.328);bloco(F,esc,0,0,0,.939,.316,.351);F.sai();
   bloco(F,ouro,v*.87,-.191,.462,.119,.741,.239);
 }
 for(let j=-2;j<=2;j++){
   const h=abs(j);
   F.em(j*.271,-.711,.585,0,0,j*.098);
   F.cor(j%2?'736d67':granito).lofa([[-1.122+h*.283,.094,.114],[0,.211,.275]],5);
   F.sai();
 }
 F.cor(nacar).lofa([[-.414,.263,.273,0,.848],[.317,.118,.117,0,.775]],5);
 bloco(F,ouro,0,.921,.424,2.11,.316,.906);
 for(let j=-2;j<=2;j++){
   const h=j===0?.804:j%2?.267:.629;
   entalhe(F,j%2?bronze:ouro,.443*j,1.024,.17,[[-.192,0],[.187,0],[.126,h*.761],[0,h],[-.147,h*.826]],0,.668);
 }
}
function obelisco(F){
 const c='485066';
 for(let i=0;i<3;i++)tora(F,[granito,pizarra,nacar][i],0,i*.217-.05,0,2.564-i*.296,.236,12);
 F.cor(c).lofa([[.586,2.13,2.13],[1.477,1.986,1.986],[2.012,1.737,1.737],[9.186,1.467,1.467],[11.414,.019,.019]],4);
 F.cor(bronze,.436).lofa([[8.928,1.534,1.534],[9.149,1.526,1.526]],4);
 for(let i=0;i<4;i++){
   F.em(0,0,0,0,i*PI/2);
   F.em(0,6.364,1.11);fundador(F);F.sai();
   for(const v of D)bloco(F,bronze,v*.994,3.01,1.194,.069,1.719,.081);
   for(let j=0;j<4;j++)for(let k=0;k<7;k++){
     if((k*3+j)%11===0)continue;
     const a=(k+j*2)%4;
     F.em((k-3)*.226,2.448+j*.367,1.232,0,0,(a-2)*.31);
     bloco(F,a===2?nacar:bronze,0,0,0,.084,.195,.07);
     F.sai();
   }
   F.sai();
 }
 for(const [n,r] of [[22,3.323],[29,4.696]]){
   for(let i=0;i<n;i++){
     F.em(0,0,0,0,TAU*i/n);
     bloco(F,i%2?granito:pizarra,0,.035,r,2*(r-.26)*Math.tan(PI/n)-.013,.131,.57);
     bloco(F,i%5?cal:bronze,0,.113,r,.162,.032,.423,.068);
     F.sai();
   }
   aro(F,bronze,0,.093,0,r+.321,.063,60,.041);
 }
}
function monte(F,x,z,y,h,w,d,seed,vulcao=false,patamar=false){
 const N=vulcao?33:16,R=new Sorte(seed),inclina=R.entre(-.29,.29)*w;
 const laterais=['534e5b','6b6974','595863','464856','6e6868','847675'];
 const frias=['d2e0e5','c3d2d8','e4e7df','abbdcc'];
 const col=[];
 for(let i=0;i<N;i++)col.push({t:i*TAU/N,r:R.entre(.854,1.104),h:R.entre(.92,1.034),c:floor(R.n()*6)});
 const aneis=patamar?[[0,1.174],[.34,1.113],[.67,1.039],[.996,.997],[1,.979]]:
  vulcao?[[0,1.38],[.41,1.074],[.59,.859],[.763,.574],[.88,.442],[1,.314],[.88,.235],[.823,.033]]:
  [[0,1.3],[.46,.856],[.618,.74],[.767,.518],[.859,.385],[1,.091]];
 let a;
 const rampa=[];
 for(const [k,[b,r]] of aneis.entries()){
   const q=col.map(({t,r:i,h:j})=>[
     x+w*i*r*sin(t)+(patamar?0:inclina*b),
     y+h*b*(patamar&&k>=3?1:j),
     z+d*i*r*cos(t)+(vulcao&&t===0&&k<6?4:0)]);
   if(a)for(let i=0;i<N;i++){
     const j=(i+1)%N;
     const lava=vulcao&&k>=6,nevada=!patamar&&(k>=5||k===4&&col[i].c%2===0)||patamar&&k===4;
     const cor=lava?fogon:nevada?frias[(i+seed)%4]:laterais[col[i].c];
     const cor2=lava?brasa:nevada?frias[(i+k)%4]:laterais[(col[i].c+k)%6];
     F.cor(cor,0,lava?.926:0).tri(a[i],a[j],q[j]);
     F.cor(cor2,0,lava?1.471:0).tri(a[i],q[j],q[i]);
   }
   if(k<=5)rampa.push(q[0]);
   a=q;
 }
 for(let i=0;i<N;i++)F.cor(vulcao?brasa:neve,0,vulcao?1:0).tri([x+(patamar?0:inclina),y+h*(vulcao?.81:1),z],a[i],a[(i+1)%N]);
 return rampa;
}
function capital(cen,F){
 const e=cen.P.bacia.eixo,z=e.arco,R=new Sorte(412731);
 const fundo=z-153;
 for(let j=0;j<22;j++){
   const t=j*TAU/22;
   monte(F,487*sin(t),435*cos(t)-85,-116,R.entre(141,256),R.entre(77,161),119,j+82);
 }
 const calha=monte(F,-6,fundo,-34,188,89,71,4701,true);
 for(const v of D){
   monte(F,92*v,fundo+12,-68,181,64,68,381+v);
   monte(F,157*v,fundo+21,-48,186,97,71,312+v);
   monte(F,257*v,fundo+78,-48,138,69,96,71+v);
   monte(F,117*v,z-14,-94,137,52,47,417+v,false,true);
   monte(F,241*v,z+61,-124,147,38,43,421+v,false,true);
   cidadeAlta(F,117*v,z-12,v,43);
   elevador(F,92*v,z+30,v,43);
   cidadeAlta(F,241*v,z+61,v,23);
 }
 const pr=calha.slice().reverse().slice(0,5);
 const a=pr.at(-1),b=calha[0],u=(8-a[1])/(b[1]-a[1]);
 pr.push([mist(a[0],b[0],u),8,mist(a[2],b[2],u)]);
 F.cor('672b23',0,.41).curva(pr,[2.781,3.54,4.82,5.21,5.79,5.74],7);
 F.cor('ff7619',0,1.21).curva(pr.map(([x,y,z])=>[x,y+1.3,z+1.67]),[2.11,3.26,3.54,4.51,4.21,4.4],8);
 // Ombreiras chumbadas à encosta. A calha deságua abaixo da casa de válvulas.
 for(let i=1;i<pr.length;i++){
   const [x,y,z]=pr[i-1],[u,h,w]=pr[i],r=3.105+i*.484;
   for(const v of D){
     pau(F,basalto,[x+v*(r-.286),y,z+1.38],[u+v*r,h,w+1.38],1.697,7);
     pau(F,granito,[x+v*(r-.286),y+.65,z+2.692],[u+v*r,h+.65,w+2.692],.826,6);
     bloco(F,ferro,u+v*r,h,w-2.33,4.717,4.34,13.119);
     bloco(F,bronze,u+v*r,h,w+4.161,4.903,1.121,1.361);
     bloco(F,nacar,u+v*r,h,w+5.008,1.628,1.716,.544);
   }
   if(i===3){
     bloco(F,pizarra,u,h-2.723,w+2.24,18.4,5.683,12.218);
     bloco(F,ferro,u,h-.269,w+8.4,17.154,2.483,2.069);
     bloco(F,fogon,u,h+.877,w+5.637,6.159,1.124,8.347,1.395);
     bloco(F,brasa,u,h-4.685,w+9.146,4.938,11.312,1.562,1.124);
     for(const v of D)bastiao(F,u+v*8.567,h-9.224,w+2.106,12.88,2.496);
   }
 }
 const [x,y,Z]=pr.at(-1);
 bastiao(F,x,0,Z,11,7.6);
 for(let i=0;i<5;i++){
   const p=[mist(x,42,i/5),9,mist(Z,z-6,i/5)],q=[mist(x,42,(i+1)/5),9,mist(Z,z-6,(i+1)/5)];
   pau(F,ferro,p,q,2.292,8);
   bloco(F,bronze,p[0],9,p[2],5.7,5.112,1.67);
 }
 sobreAbismo(F,15.327,z-29);
 bloco(F,pizarra,0,1.757,z-18,72,8.448,54);
 F.em(0,5.976,z);
 if(B.MARCOS.x21.garganta)B.MARCOS.x21(cen,F,{k:'garganta'});
 else{
   arco(F,0,0,0,8.3,11.99,5.57,12,basalto);
   for(const v of D)bastiao(F,v*19.723,0,1.206,21.25,5.086);
 }
 for(const v of D){
   bloco(F,pizarra,v*8.434,6.567,-14.631,3.24,13.315,18.264);
   for(let j=0;j<4;j++)bloco(F,j%2?brasa:bronze,v*6.743,5.461,-7.177-j*3.31,.383,8.76,.497,j%2?1.149:.23);
 }
 bloco(F,ferro,0,13.089,-14.487,15.18,3.122,18.064);
 bloco(F,'763622',0,6.336,-22.446,13.717,12.89,.359,.216);
 for(const v of D)for(let i=0;i<5;i++)bloco(F,i%2?ferro:brasa,v*(.633+1.371*i),5.023,-22.122,1.023,10.118,.413,i%2?.084:.616);
 F.sai();
 for(let i=0;i<34;i++){
   const t=(i-16.5)*.068,u=217*sin(t),v=159*(1-cos(t));
   if(abs(u)<31||abs(abs(u)-92)<12.1||abs(abs(u)-117)<32)continue;
   const r=R.entre(.78,1.079);
   const h=5.926+.019*abs(u);
   F.em(u,h,z+v,0,-t*.634);
   blocoEntre(F,pizarra,0,-6,22.92,35,-38,-.371);
   laje(F,granito,0,0,-6,22.87,34.81,.51);
   F.sai();
   if(i%3===1){
     F.em(u,h,z+v,0,-t*.634);
     serralheria(F,i,.786);F.sai();
   }else habitacao(F,u,h,z+v,-t*.634,i,r);
   if(i%4===1)habitacao(F,u+3.68,h,z+v-12.662,-t*.634,i+3,r*1.476);
   if(i%4===0)bastiao(F,u-4.32,h,z+v-15.66,12.11,3.214);
 }
}
function cidadeAlta(F,x,z,v,y){
 F.em(x,y,z);
 if(abs(x)>200)cidadela(F,0,0,0,v);
 else if(v<0)conselho(F,0,0,-2.445,v);
 else antigaCasa(F,0,0,-3.857);
 for(let j=-3;j<=3;j++)habitacao(F,j*7.837,0,21.116-.176*j*j,0,j+6,.908);
 F.sai();
}
function paisagem(cen){
 const F=new Forma(937),e=cen.P.bacia.eixo;
 F.em(e.x,0,e.z,0,e.t);
 bloco(F,'697c84',0,-133,-114,5300,12,5300);
 if(cen.P.andar===1){entalharGaleria(cen,F);maquinas(cen,F);}
 else if(cen.P.andar===2)coroa(cen,F);
 else{planalto(F,cen);capital(cen,F);povoar(cen,F);arredores(cen,F);}
 F.sai();
 const grupo=L.ancora(cen,F);grupo.name='Pilares de Grondhal';grupo.castShadow=false;cen.serra=grupo;
}
function fachada(F,j,h,p){
 const c=[seda,'246475','7f5e29'][j%3];
 for(const v of D){
   F.em(3.148*v,.05,0,0,v*PI*.5);
   for(const b of D)bloco(F,basalto,b*2.011,h*.5+.581,0,.221,h+.13,.323);
   for(let i=0;i<(h>5?2:1);i++){
     const y=i*2.76;
     bloco(F,ferro,0,2.414+y,.047,2.562,1.556,.189);
     bloco(F,luz,0,2.429+y,.15,2.277,1.259,.123,.823);
     for(const x of [-.693,0,.693])bloco(F,madeira,x,2.461+y,.213,.105,1.378,.091);
     bloco(F,pinho,0,2.738+y,.245,2.434,.103,.074);
     bloco(F,granito,0,1.593+y,.076,3.122,.221,.533);
   }
   for(let i=0;i<3;i++)bloco(F,granito,0,.501+.332*i,0,3.336,.218,.313);
   for(const b of D)pau(F,madeira,[b*1.221,h-.729,.112],[b*2.46,h+.698,.173],.113,4);
   F.sai();
 }
 bloco(F,aco,0,1.114,3.035,1.861,.104,.107);
 bloco(F,negro,0,1.411,3.024,.095,2.623,.094);
 for(const v of D){
   bloco(F,madeira,v*1.054,1.491,2.977,.247,2.934,.337);
   bloco(F,c,v*1.574,h-.343,2.897,.536,1.809,.126);
   bloco(F,bronze,v*1.566,h-.892,2.984,.583,.125,.097);
 }
 F.em(0,3.21,3.055,.419);
 bloco(F,p,0,0,0,3.21,.134,1.437);
 bloco(F,cal,0,.061,0,3.276,.064,1.407);
 F.sai();
 for(const v of D)pau(F,ferro,[v*1.034,2.265,2.891],[v*1.034,2.914,3.682],.072,5);
 const y=h+1.319;
 F.em(0,y,2.813,0,0,.785);
 bloco(F,negro,0,0,0,1.362,1.364,.173);
 bloco(F,c,0,0,.126,1.111,1.115,.123);
 F.sai();
 if(j%3===0){
   bloco(F,bronze,0,y+.097,3.033,1.071,.191,.146);
   bloco(F,bronze,0,y-.142,3.033,.432,.361,.141);
 }else if(j%3===1){
   for(const v of D)pau(F,nacar,[-v*.322,y-.353,3.051],[v*.337,y+.361,3.051],.091,5);
 }else{
   F.em(0,y,3.041,PI*.5);F.cor(nacar).lofa([[-.062,.381],[.084,.364]],8);F.sai();
 }
}
function planalto(F,cen){
 const e=cen.P.bacia.eixo;
 const rocha=['525565','807675','686673','9c918a','615d69','837973'],R=new Sorte(552);
 const z0=(e.arco+43)*.5,w=max(abs(e.x0)+36,e.x1+36,222.6),h=(43-e.arco)*.5+49;
 const f=x=>Math.sign(x)*Math.pow(abs(x),.353);
 let v;
 const N=52,C=[];
 for(let i=0;i<N;i++)C.push([R.entre(.995,1.035),R.entre(.989,1.032),R.entre(-8,.227)]);
 for(const [k,y] of [[1.324,-144],[1.161,-67],[1.104,-32],[1.018,-23],[1.006,-6],[1,cen.nivel]]){
   const a=C.map(([j,m,n],i)=>{
     const t=i*TAU/N;return [w*f(sin(t))*j*k,y+(y===cen.nivel?0:n),z0+h*f(cos(t))*m*k];
   });
   if(v)for(let i=0;i<N;i++){
     const u=(i+1)%N;
     F.cor(rocha[i%6]).tri(v[i],v[u],a[i]);F.cor(rocha[(i+1)%6]).tri(v[u],a[u],a[i]);
   }
   v=a;
 }
 for(let i=0;i<N;i++)F.cor(i%3?'bfcbce':'c4ced4').tri(v[i],v[(i+1)%N],[0,cen.nivel,z0]);

 // Cada fiada acaba no eixo do próximo contraforte.
 const borda=t=>[211*sin(t),52.68-62*(1-cos(t))];
 for(let v of D)for(let i=0;i<15;i++){
   const [x,z]=borda((i+.594)*.054*v),[u,w]=borda((i+1.594)*.054*v);
   const l=hypot(u-x,w-z);
   F.em((x+u)*.5,cen.nivel+((i%3)-1)*.142,(z+w)*.5,0,atan2(z-w,u-x));
   bloco(F,basalto,0,3.582,0,l+.24,8.186,5.136);
   bloco(F,nacar,0,7.805,0,l+.23,.63,5.738);
   const n=ceil(l/2.967);
   for(let j=0;j<n;j++)bloco(F,pizarra,l*((j+.5)/n-.5),8.796,0,1.766,1.581,4.784);
   if(i%3===1)bastiao(F,0,0,0,11.43,4.272);
   F.sai();
 }
}
function elevador(F,x,z,v,h){
 F.em(x,-3.231,z);
 const H=h+3.231;
 for(const k of D)for(const j of D){
   const a=5.777*k,b=4.938*j;
   bloco(F,pizarra,a,H*.5,b,2.31,H+2.421,2.306);
   bloco(F,ferro,a*.841,H*.5,b*.927,.346,H+2.14,.421);
   for(let i=0;i<=6;i++)bloco(F,granito,a,i*H/6,b,2.777,.977,2.792);
 }
 for(let i=0;i<6;i++){
   const y=i*H/6;
   for(const j of D)pau(F,bronze,[-5.728,y,-4.927*j],[-5.728,y+H/6,4.927*j],.27,6);
 }
 for(const k of D){
   const u=k*3.121;
   F.em(u,H+2.147,0,0,0,PI*.5);
   F.cor(ferro).lofa([[-.631,2.371],[.63,2.371]],12);
   F.cor(bronze).lofa([[-.426,2.481],[.427,2.481]],12);F.sai();
   for(const v of D){
     const y=v>0?H*(x>0?.251:.761):H*(x>0?.749:.239);
     pau(F,ferro,[u,y,2.441*v],[u,H+2.147,2.441*v],.174,6);
     if(v===1){
       bloco(F,ferro,u,y+2.284,2.462,.316,4.57,.384);
       for(const g of D)pau(F,bronze,[u,y+4.138,2.46],[u,y+.118,2.472+g*1.67],.103,6);
     }
   }
 }
 const y=H*(x>0?.251:.761);
 bloco(F,granito,0,H-y,-2.445,8.529,3.36,2.269);
 for(const u of D)bloco(F,bronze,u*3.095,H-y,-2.446,.414,3.77,2.451);
 bloco(F,madeira,0,y,2.468,8.933,.612,4.21);
 for(let j=0;j<4;j++)caixa(F,-2.782+1.81*j,y+.321,2.242,1.06);
 bloco(F,basalto,0,H+.127,0,14.821,1.434,13.054);
 bloco(F,basalto,0,H-.851,-14.2,11.132,1.729,17.33);
 for(const k of D)bloco(F,bronze,5.123*k,H-.236,-14.22,.321,1.983,17.779);
 bloco(F,ferro,0,H+4.671,0,13.52,.569,9.591);
 for(const g of D)for(const k of D)bloco(F,ferro,g*4.885,H+2.453,k*4.013,.528,4.458,.569);
 for(const b of D)bloco(F,sinal,b*4.952,5.093,5.967,.443,7.66,.343,.492);
 F.sai();
}
function escadaria(F,x,y,z,t,w,h,d){
 const lado=w>5?w*.5-.54:w*.5-.076,post=w>5?.895:.34;
 F.em(x,y,z,0,t);
 const n=ceil(h/.264);
 for(let j=0;j<n;j++){
   const k=(j+.5)/n;
   const q=d*(.5-k),a=h*(j+1)/n;
   blocoEntre(F,j%3?granito:'837872',0,q,w,d/n+.022,-.527,a);
   for(const v of D){
     if(j%7===0||j===n-1)bloco(F,basalto,v*lado,a+.362,q,post,1.493,post+.036);
   }
 }
 for(const v of D)pau(F,nacar,[v*lado,1.052,d*.51],[v*lado,h+1.094,-d*.5],w>5?.188:.104,5);
 F.sai();
}
function arredores(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,z=e.arco;
 const obstaculos=P.formas.map(f=>f.pts.map(([x,z])=>noMonte(e,x,z)));
 for(const q of b.lotes)obstaculos.push(poligono(q).map(([x,z])=>noMonte(e,x,z)));
 for(const q of e.casas)obstaculos.push(poligono(quintal(q)).map(([x,z])=>noMonte(e,x,z)));
 const R=new Sorte(7301);
 function reserva(x,z,t,w,d){
   const p=poligono({x,z,t,w,d});
   if(obstaculos.some(q=>!separado(p,q,1.894)))return false;
   obstaculos.push(p);return true;
 }
 const H=cen.nivel;
 for(const v of D)for(const l of [32.621,96.88,156.333])obstaculos.push(poligono({x:l*v,z:(z+25)*.5,t:0,w:6.28,d:abs(z)+25}));
 escadaria(F,0,H,z+18.37,0,20.176,6.012-H,18.894);
 for(const v of D){
   bastiao(F,v*13.375,H,z+23.215,8.64,2.986);
   bastiao(F,v*27.694,H,z+16.171,12.672,3.661);
 }

 const cota=(j,x)=>z+32+47*j+.00187*x*x*(1-.218*j);
 for(let j=0;j<4;j++){
   const Y=H+.109+.079*j;
   const n=22-j*2,limite=[180,168,178,145][j],dx=2*limite/n;
   for(let i=0;i<n;i++){
     const X=dx*i-limite,q=X+dx,Z=cota(j,X),r=cota(j,q);
     if(Z>24||r>24)continue;
     const t=atan2(Z-r,q-X),l=(X+q)*.5,a=(Z+r)*.5;
     faixa(F,j%2?'88766b':'897b6e',X,Z,q,r,Y+.021*(i%2),9.687,.659);
     for(const v of D){
       if(v<0&&j===0||abs(l)<19||(j+i)%9===2)continue;
       const x=l+v*10.814*sin(t),z=a+v*10.814*cos(t),p=t+(v===1?PI:0);
       if(!reserva(x,z,p,13.71,14.49))continue;
       grupo(F,R,i,j,x,Y+.192+.039*(i%3)+(v<0?.02:0),z,p);
     }
   }
 }
 for(const v of D){
   for(let i=0;i<3;i++){
     const x=v*[32.621,96.88,156.333][i];
     const a=i===1?z+33:cota(0,x),b=i===2?cota(2,x):cota(3,x);
     faixa(F,'9d9387',x,a,x,b,H+.162+.115*i,7.618,.566);
   }
 }
 faixa(F,'a9a094',0,z+27,0,59,H+.439,11.741,.712);
}
function serralheria(F,j,escala=1){
 F.em(0,0,0,0,0,0,escala);
 const c=j%2?'874b31':'826357';
 bloco(F,granito,0,.484,0,12.173,1.138,8.913);
 bloco(F,c,0,2.583,0,11.83,4.813,8.621);
 for(let i=-1;i<=1;i++){
   const x=i*3.961;
   entalhe(F,basalto,x,4.928,-4.261,[[-1.991,0],[1.962,0],[-1.986,2.363]],0,8.541);
   F.em(x,6.327,0,0,0,-.531);
   bloco(F,ferro,0,0,0,4.946,.198,9.075);
   bloco(F,aco,0,.116,0,4.893,.134,8.641);F.sai();
   bloco(F,luz,x-1.04,5.493,4.354,1.176,.414,.231,.612);
   bloco(F,pizarra,x-1.65,2.564,4.389,.416,5.097,.409);
   bloco(F,negro,x,2.151,4.406,2.562,3.713,.366);
   bloco(F,i===0?fogon:ferro,x,2.08,4.668,2.127,3.512,.221,i===0?.369:.054);
   if(i)for(let l=0;l<3;l++)bloco(F,brasa,x,2.714+.418*l,4.803,1.76,.245,.143,1.106);
   bloco(F,basalto,x,4.23,4.557,3.137,.327,.65);
 }
 for(const d of D){
   F.em(5.934*d,2,0,0,d*PI*.5);
   for(let i=0;i<4;i++)bloco(F,brasa,1.673*i-2.413,1.13,0,.901,1.498,.366,.743);
   F.sai();
 }
 F.em(4.763,0,-3.066);
 F.cor('573a32').lofa([[-.017,1.116],[5.931,1.084],[6.891,.93],[13.75,.534]],8);
 for(const i of [9.623,12.729,13.91])F.cor(ferro).lofa([[i-.312,1.157-.035*i],[i+.21,1.123-.035*i]],8);
 F.cor(fogon,0,1.241).lofa([[13.981,.542],[14.511,.221]],6);F.sai();
 F.sai();
}
function conselho(F,x,y,z,v){
 F.em(x,y,z,0,v*.103);
 for(let j=0;j<4;j++)bloco(F,granito,0,j*.389+.177,-j*.379,31.18-j*.917,.435,19.76-j*.893);
 bloco(F,pizarra,0,6.837,-3.264,25.44,10.961,10.415);
 for(let j=-2;j<=2;j++){
   const X=j*4.234;
   bloco(F,negro,X,5.735,2.226,2.425,7.512,.383);
   bloco(F,j%2?seda:luz,X,5.793,2.471,1.658,6.266,.226,j%2?.079:.594);
 }
 for(let j=0;j<8;j++){
   F.em((j-3.5)*3.423,1.512,6.784);
   F.cor(nacar).lofa([[0,1.319],[.712,1.321],[1.128,.912],[9.267,.846],[9.772,1.289],[10.842,1.278]],8);
   F.cor(bronze).lofa([[1.012,1.118],[1.769,1.078]],8);
   F.sai();
 }
 bloco(F,nacar,0,12.912,-.124,28.615,1.471,17.178);
 entalhe(F,basalto,0,13.461,-8.708,[[-14,0],[14,0],[0,6.188]],0,17.261);
 for(const d of D){
   F.em(d*7.331,16.66,0,0,0,-d*.415);
   bloco(F,bronze,0,0,0,16.59,.615,18.984);
   bloco(F,neve,0,.372,0,16.584,.32,18.64);F.sai();
 }
 F.em(0,15.421,8.576,0,0,PI*.25);bloco(F,bronze,0,0,0,2.361,2.392,.439);F.sai();
 F.sai();
}
function antigaCasa(F,x,y,z){
 F.em(x,y,z);
 habitacao(F,0,0,-1.421,0,17,3.4);
 for(const s of D){
   habitacao(F,s*14.966,0,0,0,21,1.614);
   bloco(F,pinho,s*6.211,5.639,8.539,1.304,11.728,2.246);
   bloco(F,seda,s*6.211,8.456,9.73,2.747,6.694,.321);
   bloco(F,bronze,s*6.211,6.733,9.958,2.779,.569,.421);
 }
 F.sai();
}
function faixa(F,cor,x1,z1,x2,z2,y,largura,h=.391){
 F.em((x1+x2)*.5,y,(z1+z2)*.5,0,atan2(z1-z2,x2-x1));
 laje(F,cor,0,0,0,hypot(x2-x1,z2-z1)+.492,largura,h);
 F.sai();
}
function grupo(F,R,i,j,x,y,z,t){
 const oficina=j<=1,compr=oficina?13.524:13.248;
 F.em(x,y,z,0,t);
 // Pátio partilhado, a frente dá na rua.
 laje(F,oficina?'827678':'99918b',0,0,.6,compr,14.188,.637);
 if(oficina){
   serralheria(F,i,.927);
   for(const k of D){
     if(k<0)caixa(F,-4.335,.009,5.679,1.233);
     else for(let a=0;a<3;a++)bloco(F,a%2?ferro:aco,4.312,.188+a*.312,5.647,2.744,.311,.917);
   }
 }else if((j*2+i)%5===0){
   for(const v of D)for(const k of D)pinha(F,v*2.968,.063,k*2.945,R.entre(4.4,9.921));
   laje(F,pinho,0,.735,4.293,5.612,1.045,.163);
   for(const v of D)bloco(F,madeira,v*2.392,.346,4.312,.262,.753,.673);
 }else{
   habitacao(F,-2.797,.015,-.842,.082,i+4*j,R.entre(.836,.966));
   if((j+i)%3===1)pinha(F,3.49,.09,-1.51,7.648);
   else habitacao(F,3.313,.015,-1.49,-.073,i+j+3,.743);
   for(const v of D){
     laje(F,'b6ad99',v*2.663,.038,4.983,2.111,6.098,.117);
     bloco(F,pinho,v*6.181,.379,4.871,.168,.734,4.338);
   }
   saco(F,.199,.009,3.438,.816);
 }
 F.sai();
}
function noLote(p,[x,y,z]){
 const [X,Z]=ponto(p,p.t,z,x);return [X,p.y+y,Z];
}
function movel(cen,p,o,F,n,t=0){
 const m=L.ancora(cen,F);m.position.set(...noLote(p,o));m.rotation.order='YXZ';m.rotation.y=p.t+t;m.name=n;
 return m;
}
function canteiro(F,cen,p,x,z,t,malho=false){
 F.em(x,-.013,z,0,t);
 const pele=malho?'bf7655':'915448',barba=malho?'663430':'30202c',pano=malho?'99432e':'356276';
 for(const v of D){
   bloco(F,negro,v*.193,.117,.052,.298,.24,.423);
   bloco(F,pizarra,v*.194,.396,-.026,.249,.427,.38);
 }
 F.cor(pano).lofa([[.514,.444,.321],[.646,.384,.308],[1.115,.468,.349],[1.192,.278,.229]],7);
 bloco(F,madeira,0,.779,.242,.541,.607,.126);
 bloco(F,bronze,0,.681,.324,.209,.101,.056);
 for(const v of D){
   if(malho&&v===1)continue;
   pau(F,pano,[v*.359,1.082,0],[v*.568,.92,.147],.178,6);
   pau(F,pele,[v*.579,.92,.169],[v*.477,.86,.554],.123,6);
   bloco(F,barba,v*.462,.869,.511,.237,.211,.238);
 }
 F.cor(pele).lofa([[1.103,.201],[1.291,.32],[1.582,.346],[1.701,.272]],8);
 F.cor(barba).lofa([[.893,.106,.143,0,.264],[1.189,.336,.298,0,.105],[1.379,.351,.304,0,.093]],8);
 for(const v of D){
   bloco(F,negro,v*.138,1.463,.294,.066,.079,.056);
   bloco(F,barba,v*.14,1.538,.287,.208,.067,.072);
 }
 bloco(F,pele,0,1.384,.367,.182,.113,.121);
 F.cor(ocre).lofa([[1.569,.414],[1.662,.419],[1.847,.242],[1.881,.134]],8);
 F.cor(bronze,.34).lofa([[1.571,.466],[1.639,.449]],8);
 lampiao(F,0,1.726,.331,.343);
 F.sai();
 if(!malho)return;
 const A=new Forma(185);
 pau(A,pano,[0,0,0],[.121,-.108,.366],.169,6);
 pau(A,pele,[.127,-.1,.363],[.014,.031,.752],.129,6);
 bloco(A,madeira,.016,.263,.755,.103,.924,.106);
 bloco(A,barba,.01,.031,.761,.241,.216,.222);
 bloco(A,basalto,.016,.744,.751,.263,.238,.493);
 bloco(A,aco,.016,.745,.981,.281,.272,.083);
 const m=movel(cen,p,[x+.365*cos(t),1.075,z-.365*sin(t)],A,'Talhe da pedra',t);
 cen.movimentos.push(t=>m.rotation.x=.235+.639*sin(4*t));
}
function mastim(F,cen,p,x,z,t){
 const pelo='676872',dorso='414551',face='b2b2b2';
 F.em(x,-.013,z,0,t);
 for(const a of D)for(const v of D){
   const b=a<0?-.11:.12;
   bloco(F,dorso,v*.228,.091,a*.504+b,.263,.21,.355);
   pau(F,pelo,[v*.228,.149,a*.504+b],[v*.22,.687,a*.463],.129,6);
   volume(F,pelo,v*.214,.566,a*.429,.179,.329,.244);
 }
 volume(F,pelo,0,.721,0,.381,.354,.721);
 volume(F,dorso,0,.729,.399,.443,.472,.439);
 pau(F,pelo,[0,.768,-.496],[.126,.544,-1.021],.106,6);
 pau(F,face,[.126,.544,-1.021],[.114,.712,-1.29],.074,6);
 F.em(0,.998,.56,.585);
 F.cor(ocre).lofa([[-.193,.405],[-.011,.404]],8);
 bloco(F,bronze,0,-.116,.41,.14,.177,.076);F.sai().sai();
 const A=new Forma(185);
 volume(A,pelo,0,.012,.048,.407,.368,.423);
 for(const v of D){
   bloco(A,dorso,v*.276,.053,-.042,.192,.388,.195);
   bloco(A,negro,v*.172,.069,.373,.129,.082,.063);
   bloco(A,luz,v*.17,.068,.411,.043,.062,.028,.691);
 }
 bloco(A,face,0,-.102,.428,.437,.191,.493);
 bloco(A,negro,0,-.024,.663,.212,.132,.103);
 bloco(A,dorso,0,-.279,.41,.378,.096,.423);
 for(const v of D)bloco(A,nacar,v*.138,-.224,.584,.064,.083,.06);
 const m=movel(cen,p,[x+.663*sin(t),1.211,z+.663*cos(t)],A,'Cão-de-Pedra',t);
 cen.movimentos.push(u=>{m.rotation.x=.036-.137*max(0,sin(3.83*u))+.021*sin(48*u);m.rotation.y=p.t+t+.162*sin(1.11*u)});
}
// O tabuleiro é sustentado por arcos completos, com a mesma largura da pista.
function vao(F,meio,cota,r,e,w,h,cor,alt=0){
 const z=w*.5,y=cota-h-e-r;
 F.em(meio,0,0);
 arco(F,0,y,0,r,h,e,w,cor,13);
 for(const v of D){
   const a=[0,.302,.542,.741,.874,.963,1].map(q=>[(r+e)*q*v,y+h+(r+e)*sqrt(1-q*q)-.173]);
   a.push([v*(r+e),cota+.273+alt*v],[0,cota+.273]);
   for(let j=0;j<a.length-3;j++){
     const [x,u]=a[j],[X,U]=a[j+1];
     const perfil=[[x,u],[X,U],[X,cota+.272+alt*X/(r+e)],[x,cota+.272+alt*x/(r+e)]];
     entalhe(F,j%2?'5b5261':'625d66',0,0,-z+.158,perfil,0,w-.316,v);
   }
   const X=v*(r+e*.504);
   blocoEntre(F,pizarra,X,0,e*.94,w*.864,-127,y+.161);
   bloco(F,granito,X,y+.48,0,e*.982,1.874,w+.158);
 }
 F.sai();
}
function travessia(cen,c,F,w,ini,fim){
 const a=c.sa-1.744,b=c.sb+1.744,k=b-a<20?1:2,r=(b-a)/k*.5-1.18;
 const [x,z]=centro(c,(a+b)*.5);
 F.em(x,0,z,0,yaw(c)-PI*.5);
 const altura=q=>cota(c,a+q*(b-a));
 for(let j=0;j<k;j++){
   const u=altura(j/k),v=altura((j+1)/k),h=(u+v)*.5;
   const X=(j-(k-1)*.5)*(r+1.18)*2;
   vao(F,X,h-2.337,r,1.18,2*w+.437,29.361,granito,(v-u)*.5);
 }
 for(const v of D){
   const d=v*(w+.163);
   for(let j=0;j<18;j++){
     const x=((j+.5)/18-.5)*(b-a),u=altura(j/18),h=altura((j+1)/18);
     bloco(F,pizarra,x,(u+h)*.5-1.264,d,(b-a)/18+.015,2.282,.872);
     bloco(F,bronze,x,(u+h)*.5-1.732,d,(b-a)/18-.023,.261,1.184);
   }
 }
 const n=14;
 for(let j=0;j<n;j++)bloco(F,'534859',((j+.5)/n-.5)*(b-a),(altura(j/n)+altura((j+1)/n))*.5-1.363,0,(b-a)/n+.037,2.251,2*w+.144);
 F.sai();
}
function estandarte(F,x,y,z,v,c){
 F.em(x,y,z,0,v*.147);
 tora(F,basalto,0,-.128,0,.617,.371,8);
 tora(F,ferro,0,.138,0,.114,6.547);
 tora(F,bronze,0,6.593,0,.205,.343);
 pau(F,bronze,[-1.431,6.49,0],[1.449,6.49,0],.104,6);
 entalhe(F,c,0,2.341,.062,[[0,0],[1.221,.861],[1.188,4.168],[-1.19,4.168],[-1.221,.861]],0,.084);
 for(const u of D){
   bloco(F,bronze,u*1.023,4.756,.174,.085,3.344,.087);
   pau(F,bronze,[u*.817,3.367,.171],[0,2.831,.171],.071,5);
   pau(F,linho,[u*.58,5.715,.174],[-u*.548,4.591,.174],.169,4);
   F.em(u*.522,5.681,.162,0,0,-u*.612);
   bloco(F,bronze,0,0,0,.555,.412,.261);
   F.sai();
 }
 F.sai();
}
function coroa(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,p=b.fecho,R=new Sorte(7911);
 const x=(e.x0+e.x1)*.5,z=(e.z0+e.z1)*.5;
 const w=(e.x1-e.x0)*.5,d=(e.z1-e.z0)*.5;
 for(let i=0;i<34;i++){
   const t=i*TAU/34,dist=R.entre(144,257);
   monte(F,x+(w+dist+87)*sin(t),z+(d+dist+118)*cos(t),-133,R.entre(149,264),R.entre(51,118),R.entre(53,123),9321+i);
 }
 for(const [i,s] of P.salas.entries()){
   const [X,Z]=noMonte(e,s.cx,s.cz),a=s.R;
   monte(F,X,Z,-142,128+i*.152,a*1.653,a*1.573,6713+i,false,true);

 }
 for(const v of D){
   const X=x+v*(w+62),Z=z+1.254*v;
   monte(F,X,Z,-135,135+p.y-.067,49,69,111+v,false,true);
   F.em(X,p.y-.067,Z,0,-v*PI*.5);
   casaDoCla(F,v);
   F.sai();
 }
 const lado=p.X>x?1:-1;
 const desvio=max(0,158*sin(p.t-e.t)*lado);
 const X=p.X-lado*max(80+desvio,1.664*abs(x-p.X)),Z=z-d-76;
 monte(F,X,Z,-142,142+p.y-.064,55,44,6631,false,true);
 F.em(X,p.y-.064,Z);
 conselho(F,0,0,0,1);
 for(const v of D){
   bastiao(F,v*27.544,0,-1.716,24.154,4.512);
   estandarte(F,v*16.288,0,9.581,v,seda);
   for(let j=0;j<3;j++)habitacao(F,v*(18.224+j*9.763),0,-16.863,-v*.284,j+v+3,1.151);
   for(let i=0;i<5;i++){
     const b=v*(6.713+i*7.34);
     pinha(F,b,.017,23.996-abs(b)*.031,4.183+sin(i*.864)*2.642);
   }
   for(let k=0;k<6;k++){
     bloco(F,nacar,v*(8.612+k*5.311),.526,19.944,5.278,1.153,.664);
     if(k%2===1)lampiao(F,v*(8.612+k*5.311),1.826,19.947,1.517,luz);
   }
 }
 laje(F,nacar,0,.19,11.771,11.536,6.532,.347);
 F.sai();
 // O trem de abastecimento cruza o vale para atingir a pedra central.
 F.em(p.X,p.y,p.Z,0,p.t-e.t);
 const u=18.786,n=8;
 F.em(0,0,-p.d*.5,0,PI*.5);
 for(let i=0;i<n;i++){
   const a=(i+.5)*u;
   vao(F,a,-1.872,u*.5-1.781,1.781,14.171,38.141,granito);
   laje(F,basalto,a,-.139,0,u-.008,14.482,2.13);
   for(let j=0;j<13;j++)for(let v=-2;v<=2;v++){
     const X=a+u*((j+.5)/13-.5);
     const cores=[granito,nacar,'948894','868495','897d75'];
     laje(F,cores[(i+j*3+v+2)%5],X,-.028,v*2.811,u/13-.036,2.769,.163);
   }
   bloco(F,ferro,a,-.024,0,u-.016,.113,.681);
   for(let j=0;j<60;j++)bloco(F,bronze,a+u*((j+.5)/60-.5),.054,0,.146,.077,.526);
   for(const v of D){
     bloco(F,basalto,a,.636,6.69*v,u-.016,1.383,.968);
     bloco(F,bronze,a,1.39,6.68*v,u-.017,.211,1.064);
     bloco(F,ferro,a,-.012,2.104*v,u-.024,.11,.316);
     bloco(F,aco,a,.054,2.104*v,u-.026,.05,.204);
     if(i%2===0){bastiao(F,a,-.031,8.24*v,5.712,2.32);tora(F,pizarra,a,-128,8.24*v,3.14,127.737,10);}
     if(i%2===1)estandarte(F,a,.021,5.374*v,v,v<0?seda:'195870');
   }
 }
 F.sai();
 const K=-p.d*.5-u*n-21;
 monte(F,0,K,-139,138.953,46,42,1267,false,true);
 conselho(F,0,-.047,K+4,1);
 for(const v of D){
   bastiao(F,17.335*v,-.047,K+6,21.551,4.421);
   habitacao(F,21.315*v,-.047,K-6,-v*.461,21,1.116);
 }
 F.sai();
 const fimX=p.X+K*sin(p.t-e.t),fimZ=p.Z+K*cos(p.t-e.t);
 const v=p.X>x?1:-1;
 const c=x-v*(w+40.151),g=x+v*(w+40.151),j=X+v*39.56;
 const C=Z+14.598,U=fimZ+15.406,Y=p.y+.084;
 // Os caminhos públicos dão a volta pelos terraços da Coroa até o posto de carga.
 ruaAlta(F,[c,z+2],[c,C],[j,C],[j,U],[fimX,U],[g,U],[g,z+2],Y);
}
function ruaAlta(F,...pontos){
 const y=pontos.pop();
 for(let i=1;i<pontos.length;i++){
   const [x,z]=pontos[i-1],[u,v]=pontos[i],d=hypot(u-x,v-z);
   if(d<.06)continue;
   const t=atan2(z-v,u-x),n=max(1,round(d/17.464)),k=d/n;
   const b=y+i*.013;
   F.em(x,0,z,0,t);
   for(let j=0;j<n;j++){
     const a=(j+.5)*k;
     if(k>6)vao(F,a,b-1.64,k*.5-1.31,1.31,6.823,26.123+i*.213,granito);
     else blocoEntre(F,basalto,a,0,k,6.472,-127,b-1.37);
     laje(F,j%2?'947f81':'968a84',a,b,0,k-.016,6.742,1.821);
     if(!(i===2||i===5)&&j&&j<n-1){
       for(const s of D){
         bloco(F,basalto,a,b+.318,3.112*s,k-.017,.803,.429);
         bloco(F,bronze,a,b+.784,3.089*s,k-.024,.135,.506);
         lampiao(F,a,b+1.386,3.077*s,1.176,luz);
       }
     }
   }
   F.sai();
   if(i<pontos.length-1){
     laje(F,cal,u,b+.089,v,7.478,7.491,2.113);
     tora(F,basalto,u,-127,v,4.716,126+b);
   }
 }
}
function casaDoCla(F,v){
 baseDoCla(F,v);
 for(const s of D){
   estandarte(F,20.44*s,0,20.11,s,v>0?'2c6373':seda);
   for(let i=0;i<4;i++)habitacao(F,26.9*s,0,14.663-8.699*i,-s*.681,8+i,1.075);
   bastiao(F,30.11*s,0,-26.468,17.312,3.717);
 }
}
function baseDoCla(F,v){
 if(v<0)antigaCasa(F,0,0,-3);
 else cidadela(F,0,0,-4,v);
}
function vigilia(cen,F,p){
 const [x,y,z]=p.vacancia;
 claridade(cen,p,[x-1.116,y+2.331,z+3.023],2.677,0xe9e4ff);
 for(const [a,b,c] of p.vigias){
   const v=Math.sign(a);
   F.em(a,b,c,0,-v*.683);
   const f=F.p.length;
   for(const k of D){
     bloco(F,ferro,k*.18,.116,.096,.291,.253,.414);
     bloco(F,aco,k*.18,.397,.003,.239,.384,.289);
     bloco(F,bronze,k*.181,.287,.158,.274,.067,.065);
   }
   F.cor('392949').lofa([[.213,.479,.278,0,-.17],[1.41,.411,.278,0,-.08]],6);
   F.cor(basalto,.31).lofa([[.574,.466,.291],[1.416,.437,.352]],7);
   bloco(F,ferro,0,1.624,0,.542,.644,.411);
   bloco(F,aco,0,1.729,0,.584,.329,.457);
   bloco(F,bronze,0,1.612,.243,.569,.053,.044);
   for(const k of D){
     bloco(F,sal,k*.122,1.529,.218,.107,.037,.041,.452);
     bloco(F,aco,k*.459,1.187,.056,.388,.334,.376);
     pau(F,basalto,[k*.482,1.188,.097],[k*.107,.995,.471],.134,5);
     bloqueia(k);
   }
   function bloqueia(k){bloco(F,madeira,k*.101,1.002,.471,.177,.176,.157);}
   pau(F,aco,[0,.007,.487],[0,1.186,.487],.075,4);
   bloco(F,bronze,0,.779,.481,.559,.099,.123);
   F.sai();
 }
 // Dois rastros com ritmos diferentes, sempre fora do raio da Pedra.
 for(let k=0;k<3;k++){
   const A=new Forma(63+k*172);
   for(let j=0;j<9;j++){
     const t=(j*.103+k*.317)*TAU,r=2.013+.273*sin(j*33.27+k);
     volume(A,j%2?'b6f4fe':'fbffc7',r*cos(t),r*sin(t),1.221+.493*sin(j*1.63),.051,.054,.054,4.317);
   }
   const m=movel(cen,p,p.vacancia,A,'Vagalumes do Trono');
   cen.movimentos.push(t=>{m.rotation.z=t*(k===0?.288:k===1?-.218:.147);m.position.y=p.y+y+.168*sin(t*1.73+k*1.322)});
 }
}
function rodado(F){
 F.em(0,0,0,-PI/2);
 F.cor(ferro,.5).lofa([[-.144,.635],[-.144,.804],[.145,.804],[.146,.635],[-.144,.635]],24,{t0:0,t1:0});
 F.cor(pinho).lofa([[-.122,.507],[-.122,.672],[.122,.672],[.122,.507],[-.122,.507]],24,{t0:0,t1:0});
 F.cor(bronze,.49).lofa([[-.224,.189],[.224,.189]],8);
 F.sai();
 for(let j=0;j<5;j++){
   F.em(0,0,0,0,0,j*PI/5);bloco(F,madeira,0,0,0,.104,1.165,.157);F.sai();
 }
}
function caravana(cen,F,p){
 const A=new Forma(915);
 const via=p.d*.5+5.216,meio=-p.d*.5+via*.5;
 bloco(F,ferro,0,-.021,meio,.674,.117,via-.024);
 for(let j=0;j<37;j++)bloco(F,bronze,0,.062,meio+via*((j+.5)/37-.5),.533,.076,.148);
 for(const v of D){
   bloco(F,ferro,2.104*v,-.007,meio,.307,.109,via-.026);
   bloco(F,aco,2.104*v,.057,meio,.201,.044,via-.026);
   bloco(F,basalto,2.104*v,.194,5.282,.548,.413,.238);
   bloco(F,bronze,2.104*v,.431,5.283,.514,.082,.253);
   for(let j=0;j<8;j++)bloco(F,j%2?pizarra:'665f66',v*3.072,.007,-p.d*.5+1.687*j,1.031,.069,1.58);
 }
 // Eixos, lanças e leito da primeira carroça.
 for(const v of D){
   pau(A,ferro,[-2.33,.804,v*1.717],[2.33,.804,v*1.717],.138,8);
   bloco(A,madeira,v*1.198,.92,0,.259,.314,5.154);
   bloco(A,bronze,v*1.198,.913,2.471,.324,.371,.279);
 }
 bloco(A,ferro,0,1.078,0,3.626,.206,5.034);
 for(const v of D){
   for(let j=0;j<3;j++){
     bloco(A,j%2?madeira:pinho,v*1.716,1.372+j*.324,0,.216,.313,5.238);
     bloco(A,j%2?pinho:madeira,0,1.38+j*.324,v*2.488,3.191,.309,.231);
   }
   for(let i=-1;i<2;i++){
     bloco(A,ferro,v*1.777,1.699,i*2.329,.257,1.217,.238);
     bloco(A,bronze,v*1.777,2.341,i*2.329,.287,.133,.254);
   }
   lampiao(A,v*1.566,2.464,2.486,.824,luz);
 }
 for(let j=0;j<5;j++)for(let k=0;k<(j<=2?5:j===3?4:3);k++){
   const n=j<3?5:j===3?4:3;
   const x=(k-(n-1)*.5)*.621;
   for(const v of D){
     bloqueia(v);
   }
   function bloqueia(v){
     bloco(A,j%2?'536578':'7e8995',x,1.413+j*.448,v*1.139,.606,.445,2.254,.118,.558);
     bloco(A,'b6bec3',x,1.545+j*.448,v*2.21,.57,.087,.19,.129,.417);
   }
 }
 for(const d of D){
   bloco(A,bronze,0,3.416,d*1.503,1.964,.084,.164);
   for(const v of D)pau(A,bronze,[v*.94,3.416,d*1.503],[v*1.587,2.093,d*1.503],.076,4);
 }
 bloco(A,ferro,0,.921,2.394,1.512,.51,.666);
 rodaDentada(A,0,.94,2.828,.339,bronze,8);
 for(const v of D)bloco(A,brilho,.533*v,.971,2.741,.184,.229,.116,1.284);
 const corpo=movel(cen,p,[0,.079,-1.687],A,'Primeira carroça de ferro'),rodas=[];
 for(const v of [-1,0,1])for(const j of D){
   const R=new Forma(741);
   if(v){
     rodado(R);
     R.em(0,0,-v*.144,-PI*.5);
     R.cor(aco,.532).lofa([[-.022,.694],[-.023,.848],[.021,.848],[.022,.693],[-.022,.694]],24,{t0:0,t1:0});
     R.sai();
   }else rodaDentada(R,0,0,0,.796,bronze,16);
   const m=movel(cen,p,[0,0,0],R,'Roda');corpo.add(m);
   m.position.set(v*2.104,.804,j*1.717);m.rotation.y=PI*.5;rodas.push(m);
 }
 const selo=[];
 for(const v of D){
   const L=v<0?brasa:brilho,XYZ=v<0?p.brasa:p.roda;
   const x=v*5.166,z=4.135;
   bloco(F,basalto,x,.766,z,1.594,1.572,1.337);
   bloco(F,v<0?seda:agua,x,.986,z+.69,1.163,1.023,.147);
   bloco(F,bronze,x,1.612,z,1.755,.142,1.466);
   const H=new Forma(371);
   H.em(0,0,0,PI/2);
   H.cor(bronze,.41).lofa([[0,.447],[.189,.447],[.208,.408]],16);
   H.cor(v<0?'803323':'17405c',0,.297).lofa([[.204,.358],[.222,.368]],16);H.sai();
   if(v<0){
     bloco(H,linho,0,-.082,.247,.538,.078,.055,.976);
     bloco(H,linho,0,-.176,.246,.147,.145,.054,.985);
     bloco(H,linho,0,-.25,.244,.3,.057,.051,.937);
     for(let j=-1;j<2;j++)entalhe(H,j?brasa:luz,j*.139,0,.215,[[-.068,.071],[0,.024],[.071,.086],[.027,j?.232:.308]],0,.069,1,2.14);
   }else{
     rodaDentada(H,0,.056,.266,.236,L);
     bloco(H,L,0,-.216,.269,.431,.079,.081,.92);
   }
   const m=movel(cen,p,[x,2.13,z],H,v<0?'Selo da Brasa':'Selo das Engrenagens');
   selo.push({m,inicio:[x,2.13,z],alvo:XYZ});
   estandarte(F,v*8.711,-.013,4.696,v,v<0?seda:'2a7784');
   claridade(cen,p,[v*3.294,8.663,4.293],2.166,v<0?0xffb461:0x93f8ff);
 }
 claridade(cen,p,[0,3.51,4.995],1.881,0xffaf61);
 // A transição usa o mesmo relógio de encerramento da luta, apenas para as peças da cena.
 const curva=(v)=>{const u=lim(v,0,1);return u*u*(3-2*u);};
 cen.movimentos.push(t=>{
   const fim=cen.P.salas[p.id].fimT||0;
   const curso=curva((fim-2.846)/1.583)*2.776;
   corpo.position.set(...noLote(p,[0,.079,-1.687+curso]));
   for(const r of rodas)r.rotation.z=curso/.804;
   for(let j=0;j<2;j++){
     const {m,inicio,alvo}=selo[j],k=curva((fim-1.083-j*.213)/1.454);
     const q=inicio.map((a,i)=>mist(a,alvo[i],k));
     q[1]+=1.416*sin(k*PI);q[2]+=2.103*sin(k*PI);
     m.position.set(...noLote(p,q));m.rotation.z=2*PI*k;
   }
   cen.sinais.selo=fim>=2.75;cen.sinais.marcha=curso;
 });
}
// Cinco ordens de serviço, um só arco.
function instrucao(F,x,y,z,j){
 const tinta=['96253c','1e6c69','484680','916416','743059'][j];
 F.em(x,y,z);
 bloco(F,linho,0,0,.027,1.754,2.772,.106,.376);
 for(const v of D){
   pau(F,cobre,[-.944,v*1.374,.043],[.944,v*1.374,.043],.074,7);
   bloco(F,tinta,v*.368,.941,.097,.165,.818,.079);
   bloco(F,negro,v*.559,-.397,.113,.185,.714,.058);
 }
 F.em(0,.793,.129,-PI*.5);
 F.cor(tinta).lofa([[-.048,.302],[.126,.298]],8);
 F.sai();
 for(let k=0;k<7;k++){
   const t=PI*(k+.5)/7;
   F.em(cos(t)*.556,sin(t)*.556-.091,.116,0,0,t-PI*.5);
   bloco(F,k===3?cobre:negro,0,0,0,.216,.186,.061);F.sai();
 }
 for(const v of D)bloco(F,negro,v*.312,-1.149,.108,.566,.042,.07);
 const risco=(x,y,u,v,c=tinta)=>pau(F,c,[x,y,.209],[u,v,.209],.076,6,.138);
 if(j===0)for(const v of D)risco(-.633,v*.697,.633,-v*.697);
 else if(j===1){
   risco(0,-.774,0,.18);
   for(const v of D)risco(0,.188,.259*v,-.173);
 }else if(j===2){
   for(const v of D)risco(v*.153,-.767,v*.153,.137);
 }else if(j===3){
   risco(-.639,-.454,.637,-.454);
   for(const v of D)risco(.63,-.455,.341,-.452+v*.229);
 }else{
   risco(-.512,-.88,.511,-.88);
   for(const v of D)risco(0,.167,v*.514,-.871);
 }
 F.sai();
}
function claridade(cen,p,xyz,f,cor){
 const [x,y,z]=noLote(p,xyz);cen.P.luzes.push({x,y,z,f,cor,sala:p.id});
}
function conflito(cen,F,p){
 claridade(cen,p,[-1.228,3.645,3.433],2.357,0xffb56e);
 bloco(F,ferro,0,3.942,-2.74,11.432,3.526,.582);
 for(const v of D){
   const x=v*5.593;
   bloco(F,basalto,x,3.052,-2.634,.776,6.271,1.327);
   bloco(F,cobre,x,.329,-2.571,1.187,.748,1.529);
   bloco(F,bronze,x,5.731,-2.577,1.061,.511,1.448);
   pau(F,pinho,[x,.262,-.783],[x,2.369,-2.421],.183,5);
   bloco(F,pinho,x,.157,-1.872,.583,.392,2.79);
   lampiao(F,x,6.563,-2.71,1.277,brilho);
 }
 bloco(F,cobre,0,5.953,-2.706,12.35,.557,.793);
 bloco(F,madeira,0,2.194,-2.515,11.54,.253,.938);
 for(let j=0;j<5;j++)instrucao(F,(j-2)*2.129,3.967,-2.399,j);
 mesa(F,7.246,1.192,1.037,2.427,pinho);
 bloco(F,ferro,0,1.25,1.115,3.717,.131,1.481);
 arco(F,0,1.287,1.099,.934,.488,.309,.678,basalto,9);
 for(const v of D){
   bloco(F,bronze,v*1.262,1.435,1.087,.753,.374,1.039);
   ordem(F,v*2.662,1.201,1.404,v*.298,.939);
   lampiao(F,v*3.187,1.596,.227,.841);
 }
 const X=-4.863;
 bloco(F,basalto,X,1.542,1.073,1.978,3.202,1.743);
 bloco(F,ferro,X,2.137,1.741,2.094,2.059,1.431);
 rodaDentada(F,X,2.23,2.768,1.117,bronze);
 bloco(F,agua,X,1.032,2.442,2.769,.207,1.54);
 for(const v of D)bloco(F,brilho,X+v*1.221,1.234,2.476,.301,.448,1.632,.863);
 bloco(F,azul,X,1.166,2.597,2.146,.086,1.311,1.09);
 canteiro(F,cen,p,4.496,1.442,-.408);
 caixa(F,5.598,-.014,.526,.725);
 caixa(F,5.395,-.012,2.084,.815);
}
function borboleta(A,v){
 // Duas asas radiais por lado e uma pinta de brasa azul.
 for(const i of [0,1]){
   const q=i?-.217:.115;
   const pontos=i?[[.009,.011],[.122,-.122],[.313,-.183],[.278,.094],[.084,.148]]:[[.014,0],[.168,-.107],[.441,-.074],[.372,.174],[.25,.232],[.056,.096]];
   A.em(0,0,q);
   for(let j=1;j<pontos.length-1;j++){
     const a=[0,.013,0],b=[pontos[j][0]*v,0,pontos[j][1]],c=[pontos[j+1][0]*v,0,pontos[j+1][1]];
     A.cor(j%2?cal:aco,.138,.385).tri(a,b,c);A.tri(a,c,b);
   }
   if(!i)volume(A,brilho,v*.285,.004,.049,.069,.031,.079,1.261);
   A.sai();
 }
}
function descarga(cen,F,p){
 claridade(cen,p,[-2.1,3.953,3.119],3.77,0xff8d33);
 claridade(cen,p,[5.434,4.417,3.462],2.968,0xffbb68);
 const [x,y,z]=p.calha;
 const [w,h]=p.boca;
 F.em(x,y,z);
 bloco(F,ferro,0,0,-2.21,w,h,4.438);
 bloco(F,'fb6231',0,.534,-2.135,w-.465,h*.312,4.249,1.313);
 for(const v of D)bloco(F,cobre,v*1.086,.742,-2.274,.345,.349,4.541);
 bloco(F,ferro,0,-.067,-4.576,3.162,2.437,2.08);
 blocoEntre(F,'623a3b',0,-4.603,2.157,1.952,cen.nivel-y-p.y-.273,-1.04);
 for(const v of D)blocoEntre(F,brasa,v*.737,-3.681,.314,.419,cen.nivel-y-p.y,-1.184);
 // A Calha-Geo deixa à vista o captador e o respiro junto ao ombro do forno.
 const u=-3.976;
 pau(F,cobre,[0,0,-4.564],[u,0,-4.564],.564,10);
 pau(F,ferro,[u,0,-4.564],[u,6.517,-4.564],.891,9);
 for(let j=0;j<6;j++)tora(F,cobre,u,j*1.137,-4.564,.973,.226,9);
 for(const v of D)bloco(F,azul,u+v*.413,3.143,-3.793,.162,5.234,.178,.957);
 pau(F,cobre,[u,6.545,-4.564],[u,6.545,2.918],.514,10);
 for(const b of [-4.562,-1.619,2.845])tora(F,bronze,u,5.878,b,.673,1.334,9);
 pau(F,ferro,[u,5.882,2.874],[u,2.437,2.874],.474,9);
 bloco(F,agua,u,2.304,2.877,1.36,1.496,1.142);
 bloco(F,'2681e4',u,2.303,3.466,1.075,1.257,.156,.9);
 for(const v of D)pau(F,brilho,[u+v*.416,2.513,3.552],[u,1.932,3.572],.061,5,1.21);
 F.sai();
 const pos=[x+u,3.156,z+3.813];
 for(let i=0;i<6;i++){
   const A=new Forma(i+59);
   volume(A,breu,0,0,0,.054,.042,.238);
   for(const v of D)pau(A,linho,[0,0,.131],[v*.094,.064,.301],.022,4,.56);
   const nucleo=movel(cen,p,pos,A,'Sino-Mariposa '+(i+1));
   const asas=D.map(v=>{
      const f=new Forma(55+i);borboleta(f,v);
      const m=movel(cen,p,pos,f,'Asa de cinza');nucleo.add(m);m.position.set(0,0,0);
      return m;
   });
   cen.movimentos.push(t=>{
      const s=(11+t+.039*i)%11,ausencia=s>7.771&&s<9.76;
      nucleo.visible=!ausencia;
      const q=lim((s-7.35)/.42,0,1)-lim((s-9.76)/.811,0,1),a=t*1.374+i*1.371;
      nucleo.position.set(...noLote(p,[pos[0]+1.287*cos(a)-q*1.286,pos[1]+.909+i*.343+.574*sin(3.18*a)+q*3.137,pos[2]+1.61+.921*sin(a)+q*.992]));
      nucleo.rotation.y=p.t+a+1.591;
      nucleo.scale.setScalar((.729+.086*i)*(1-.925*q));
      for(const [k,m] of asas.entries()){m.rotation.y=0;m.rotation.z=D[k]*(.248+.664*sin(28*t+i));}
   });
 }
 // Abaixo do vapor há a gola de metal escura na boca do respiro.
 tora(F,ferro,x+u,8.184,z+2.845,.438,.18,9);
 baforada(cen,p,[x+u,8.334,z+2.845]);
}
function baforada(cen,p,boca){
 // Fitas com a mesma origem. O topo acompanha o vento até se desfazer.
 const pontos=[],indices=[],uv=[];
 for(let k=0;k<6;k++){
   const a=k*2.399;
   for(let j=0;j<=16;j++){
     const f=j/16,r=f*(.322+.113*k);
     for(const v of D){
       const l=r*cos(a)+v*(.139+.137*f+.088*sin(PI*f));
       pontos.push(l,f*(3.014+1.221*sin(a)+.074*k),r*sin(a)+v*(.154*cos(4*a)));
       uv.push(v,f,k*.416);
     }
     if(j){const i=pontos.length/3-4;indices.push(i,i+1,i+2,i+1,i+3,i+2);}
   }
 }
 const g=new T.BufferGeometry(),u={fase:{value:0}};
 g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
 g.setAttribute('fio',new T.Float32BufferAttribute(uv,3));g.setIndex(indices);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:u,
   vertexShader:`attribute vec3 fio; varying vec3 vFio;uniform float fase;
   void main(){
    vFio=fio;
    vec3 p=position;
    float s=fio.y;
    p.x+=s*(.32*sin(9.*s-8.*fase+fio.z)+.118*cos(13.*s-6.*fase)+.69*fase);
    p.z+=s*.34*cos(5.*s+5.*fase-fio.z);
    p.y*=.33+.86*smoothstep(0.,.617,fase);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec3 vFio;uniform float fase;
   void main(){
     float h=vFio.y,x=vFio.x;
     float vida=smoothstep(.0,.09,fase)*(1.-smoothstep(.48,1.,fase));
     float fio=1.-smoothstep(.18,.99,abs(x+.24*sin(15.*h-9.*fase+vFio.z)));
     float vento=.75+.25*cos(18.*h-8.*fase+vFio.z);
     float corpo=(1.-smoothstep(.34,.99,h))*smoothstep(-.07,.16,h-.57*max(0.,fase-.49));
     gl_FragColor=vec4(mix(vec3(.35,.67,.87),vec3(.94,.94,.96),h),.519*vida*fio*vento*corpo);
   }`
 });
 const nuvem=new T.Mesh(g,m);
 nuvem.position.set(...noLote(p,boca));nuvem.rotation.y=p.t;
 nuvem.name='Respiro da Calha';cen.g.add(nuvem);
 cen.movimentos.push(t=>{
   const s=(t%11-8.024)/1.315;
   cen.sinais.vapor=nuvem.visible=s>0&&s<1;
   if(nuvem.visible)u.fase.value=s;
 });
}
// Entranhas de Grondhal. A galeria segue os três patamares do salão.
const azul='4bceff',agua='4a9da5',brilho='9df9f4',cinzaQuente='644643',cortico='814f39';
function rodaDentada(F,x,y,z,r,c=cobre,n=12){
 F.em(x,y,z,0,0,0,r);
 F.em(0,0,0,PI/2);
 F.cor(ferro,.435).lofa([[-.135,.293],[.142,.283]],8);
 F.cor(bronze,.341).lofa([[.131,.144],[.177,.135]],8);
 F.cor(c,.411).lofa([[-.123,.69],[-.121,.904],[.109,.904],[.113,.693],[-.123,.69]],n*2,{t0:0,t1:0});
 F.sai();
 for(let i=0;i<n;i++){
   F.em(0,0,0,0,0,i*TAU/n);
   bloco(F,c,.937,0,0,.17,.227,.222);
   if(i%2===0)bloco(F,c,.489,0,.003,.485,.137,.174);
   F.sai();
 }
 F.sai();
}
function berco(F,x,y,z,h,c,numero){
 F.em(x,y,z);
 const R=new Sorte(152+numero*263),w=10.632;
 blocoEntre(F,basalto,0,-2.861,w+.92,6.236,-9,h);
 for(let a=0;a<3;a++){
   F.em(0,a*6.232,a*-.411);
   bloco(F,c,0,2.624,1.49,w,5.696,3.891);
   bloco(F,ferro,0,.213,3.29,w+.417,.583,5.862);
   bloco(F,cobre,0,.282,6.274,w+.428,.311,.247);
   for(const v of D){
     bloco(F,pizarra,v*4.84,2.94,3.574,.79,6.871,1.027);
     pau(F,ferro,[v*4.839,-2.584,1.997],[v*4.816,.149,5.433],.381,5);
   }
   if(a===0&&numero%3===1){
     bloco(F,ferro,0,2.534,3.565,6.913,4.235,1.434);
     bloco(F,fogon,0,2.526,4.476,5.11,3.435,.637,1.086);
     for(let b=-2;b<=2;b++)bloco(F,ferro,1.115*b,2.538,4.976,.361,3.712,.411);
   }else{
     for(let b=-2;b<=2;b++){
       const h=b?2.184:3.148,l=R.n();
       bloco(F,'332b36',b*1.776,2.053+(b?.522:0),3.518,1.534,h+.377,.521);
       bloco(F,!b?madeira:l<.216?'6d3b2b':l>.857?agua:brasa,b*1.776,2.074+(b?.511:0),3.87,1.139,h,.298,b===0?.029:l<.216?.132:.892);
     }
     bloco(F,ferro,0,1.676,6.073,w,.163,.273);
     for(let b=-3;b<=3;b++)bloco(F,ferro,b*1.73,1.072,6.092,.171,1.347,.193);
   }
   F.sai();
 }
 bloco(F,pizarra,0,18.524,1.294,w+.333,1.266,7.663);
 F.sai();
}
function vigaGigante(F,x,y,z,topo){
 F.em(x,y,z);
 const n=topo-y,patamares=[.153,.695,.716,.916];
 F.cor('4e3d42').lofa([[-1,3.446],[1.219,3.449],[2.84,2.162],[n-.68,2.446],[n+.188,3.612]],8);
 for(const h of patamares)F.cor(cobre,.36).lofa([[n*h-.293,2.587],[n*h+.228,2.609]],8);
 for(let j=0;j<8;j++){
   F.em(0,0,0,0,j*TAU/8);
   bloco(F,ferro,0,n*.541,2.277,.352,n*.918,.467);
   bloco(F,j%2?brasa:fogon,0,n*.413,2.531,.104,n*.454,.164,1.32);
   pau(F,basalto,[0,n*.769,1.626],[0,n+.691,8.18],1.129,5);
   F.sai();
 }
 F.sai();
}
function entalharGaleria(cen,F){
 const e=cen.P.bacia.eixo,R=new Sorte(4078);
 const x=(e.x0+e.x1)*.5,z=(e.z0+e.z1)*.5;
 const w=(e.x1-e.x0)*.5+42,d=(e.z1-e.z0)*.5+38;
 F.em(x,0,z);
 bloco(F,'4a3638',0,-15.728,0,3*w,10.544,3*d);
 const lados=['483641','584043','6c5451','3b3540','493946','75574d'];
 const n=52;
 const l=x=>Math.sign(x)*Math.pow(abs(x),.517);
 const long=[];
 for(let i=0;i<n;i++)long.push([R.entre(.976,1.118),R.entre(.959,1.082),R.entre(.955,1.1),floor(R.n()*6)]);
 let prev;
 for(const [j,[f,h]] of [[1.19,-16],[1.125,1],[1.04,17],[1.02,25],[1.014,32],[.71,43],[.689,47],[.39,55],[.004,61]].entries()){
   const pts=long.map(([a,b,c],i)=>[a*w*f*l(sin(TAU*i/n)),h*c,b*d*f*l(cos(TAU*i/n))]);
   if(prev)for(let i=0;i<n;i++){
     const k=(i+1)%n,c=long[i][3];
     F.cor(lados[(c+j)%6],.057,.062).tri(prev[i],pts[k],prev[k]);
     F.cor(lados[(c+j*2)%6],.047,.066).tri(prev[i],pts[i],pts[k]);
   }
   prev=pts;
 }
 bloco(F,basalto,0,61.321,0,23,16,22);
 for(let i=0;i<4;i++){
   F.em(0,0,0,0,PI*.5*i);
   const a=i%2?d:w,b=i%2?w:d,N=floor(a*.703/11.648)*2;
   for(let j=0;j<N;j++){
     const u=(j-(N-1)*.5)*11.648;
     const q=b*(.852-.131*(u/a)**4);
     berco(F,u,-4+i*.018,-q,23.17,R.n()>.5?'70473a':'503f45',j+15*i);
     if(j%4===2){
       vigaGigante(F,u,-11,-q+13.117,48.133+i*.019);
       bloco(F,ferro,u,22.338,-q+4.15,4.431,2.137,33.75);
     }
   }
   for(let j=0;j<2;j++){
     const y=17.932+j*2.173;
     pau(F,j?ferro:bronze,[-a,y,-b*.811],[a,y,-b*.811],.931,10);
     for(let k=0;k<9;k++)bloco(F,j?cobre:ferro,a*(k/4-1),y,-b*.811,1.386,2.3,2.321);
   }
   F.sai();
 }
 // As grandes tesouras levam o empuxo até a parede da câmara.
 for(let j=-2;j<=2;j++){
   const X=w*j*.237;
   for(const v of D){
     pau(F,ferro,[X,15.033,d*v*.93],[X,34.316,d*v*.63],1.269,6);
     pau(F,bronze,[X,34.316,d*v*.63],[X,36.322,0],.963,6);
   }
   for(let k=-2;k<=2;k++){
     const Z=d*k*.216,y=19.233+R.entre(-2,7),m=36.321-abs(k)*.694;
     pau(F,ferro,[X,m,Z],[X,y,Z],.143,6);
     tora(F,cobre,X,y-1.376,Z,1.861,1.484);
     tora(F,brasa,X,y-1.873,Z,1.373,.762);
     volume(F,luz,X,y-1.926,Z,.792,.72,.792,1.625);
   }
 }
 F.sai();
}
function maquinas(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,O=b.lotes.map(p=>poligono(p));

 for(const [i,c] of P.corr.entries())for(const v of D){
   const s=centro(c,.5*(c.sa+c.sb),v*(c.meia+7.97));
   const p={x:s[0],z:s[1],w:12.57,d:10.96,r:9.015,t:yaw(c)-v*PI*.5};
   if(!livre(P,p,1.907)||O.some(q=>!separado(q,poligono(p),1.576)))continue;
   O.push(poligono(p));
   const [x,z]=noMonte(e,...s);
   F.em(x,0,z,0,p.t-e.t);
   if(v>0){
     vigaGigante(F,0,-10.727,0,67.44);
     for(const y of [-.19,11.213]){
       tora(F,ferro,0,y,0,4.117,.526);
       tora(F,bronze,0,y+.231,0,4.188,.223);
     }
   }else {
     blocoEntre(F,basalto,0,0,9.38,7.64,-10.821,8.77);
     bloco(F,madeira,0,8.319,0,10.426,.69,8.198);
     bloco(F,ferro,0,3.224,3.778,7.671,6.598,.276);
     rodaDentada(F,0,3.189,4.496,2.939,bronze);
     for(const v of D){
       bloco(F,ferro,v*3.811,13.079,0,.886,20.666,.874);
       bloco(F,brilho,v*3.818,15.361,.382,.332,8.633,.316,.721);
       pau(F,ferro,[v*3.81,22.771,0],[v*3.78,68.083,0],.261,5);
     }
     bloco(F,cobre,0,22.779,0,9.367,1.168,2.073);
     for(let j=0;j<3;j++)bloco(F,j%2?ferro:basalto,0,19.373-j*1.667,0,6.889,1.819,3.87);
     for(const v of D)pau(F,madeira,[v*1.824,22.391,0],[v*1.824,19.291,0],.136,6);
   }
   F.sai();
 }
 for(const c of P.corr){
   const m=(c.sa+c.sb)*.5,n=c.sb-c.sa+1.842;
   const [x,z]=noMonte(e,...centro(c,m));
   F.em(x,-6.923,z,0,yaw(c)-e.t);
   for(const v of D){
     const l=v*(c.meia+1.679);
     bloco(F,ferro,l,-2.02,0,3.641,7.274,n);
     bloco(F,'db4616',l,1.622,0,2.438,.21,n-.011,.958);
     for(const d of D)bloco(F,cobre,l+d*1.242,1.709,0,.195,.517,n+.003);
     for(let i=0;i<12;i++)bloco(F,'ff8b1c',l+.437*sin(i),1.74,n*(i-5.5)/12,1.158,.056,2.143,1.216);
   }
   F.sai();
 }
}
function obra(F,cen,p){
 // O pórtico é aberto no meio, o gancho passa entre as duas longarinas.
 for(const v of D){
   for(let e=0;e<3;e++){
     const x=v*(5.352-.149*e);
     bloco(F,e===1?pizarra:granito,x,.39+e*.796,-.469,2.317,.817,2.326);
     bloco(F,pedra,x,.344+e*.796,.711,1.719,.296,.094);
   }
   for(const k of D){
     const X=v*3.811,Z=k*1.582;
     bloco(F,pinho,X,3.569,Z,.392,7.206,.393);
     bloco(F,ferro,X,.227,Z,.529,.501,.509);
     for(const y of [.513,3.574,6.689])bloco(F,bronze,X,y,Z,.471,.195,.476);
     pau(F,madeira,[X,1.499,Z],[v*2.659,3.694,Z],.168,5);
     pau(F,madeira,[X,5.132,Z],[v*2.318,6.973,Z],.179,5);
   }
   for(const y of [3.497,6.906])bloco(F,madeira,v*3.81,y,0,.479,.366,3.843);
   for(let k=0;k<6;k++)bloco(F,pinho,v*3.1,3.782,-1.558+.631*k,2.517,.248,.602);
   for(const z of [-1.692,1.692])bloco(F,madeira,v*2.975,3.562,z,2.463,.273,.274);
   bloco(F,madeira,0,7.162,v*1.562,9.155,.569,.692);
   bloco(F,pinho,v*.503,7.552,0,.454,.433,4.173);
   bloco(F,cobre,v*.493,7.205,0,.237,.861,.746);
   for(const k of D)pau(F,negro,[v*.288,4.891,0],[v*.865,2.862,k*.779],.067,6);
 }
 pau(F,ferro,[-.818,6.883,0],[.819,6.883,0],.24,8);
 pau(F,bronze,[-.314,6.888,0],[.311,6.888,0],.523,10);
 for(const v of D)pau(F,madeira,[0,6.893,v*.433],[0,4.951,v*.232],.084,5);
 pau(F,ferro,[-.376,4.883,0],[.376,4.883,0],.292,8);
 bloco(F,granito,0,2.294,0,2.356,1.217,2.44);
 for(const v of D){
   bloco(F,bronze,v*.868,2.277,0,.171,1.334,2.515);
   bloco(F,ferro,0,1.608,v*.826,2.528,.181,.211);
 }
 // Assento do bloco e corta-pés da oficina.
 for(const v of D)bloco(F,pinho,v*.789,.27,0,.416,.585,2.32);
 caixa(F,5.769,-.017,2.446,.819);
 canteiro(F,cen,p,-2.322,1.486,.124,true);
 bloco(F,nacar,-1.858,.285,2.688,1.404,.624,1.01);
 bloco(F,granito,-1.925,.636,2.684,1.039,.088,.706);
 canteiro(F,cen,p,2.348,1.741,-1.067);
 ordem(F,1.964,.883,2.008,-1.064,.676);
 mastim(F,cen,p,4.582,2.215,-.653);
 lampiao(F,2.928,4.298,1.067,.872);
}
function posto(cen,v,F){
 const p=v.banca;
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,{...p,l:0,recuo:1.134},F);
 const w=p.w;
 for(const u of D){
   bloco(F,basalto,u*(w*.5-.47),1.443,0,.537,3.013,2.764);
   bloco(F,pinho,u*(w*.5-.47),2.481,.162,.711,.31,3.39);
 }
 bloco(F,granito,0,2.948,0,w,.396,3.298);
 bloco(F,neve,0,3.187,0,w+.087,.192,3.375);
 bloco(F,pizarra,0,1.419,-1.427,w-.847,2.863,.283);
 mesa(F,w-.873,1.058,1.012,1.141,pinho);
 ordem(F,.346,1.093,1.07,.24,.733);
 lampiao(F,-w*.235,1.529,1.041,.835);
 F.sai();
}
const horas=[
 ['305477','729fcb','edf2e8','b1c9db','ffdb9c','dceeff','abbbcf','334e6a',3.608,1.076,.001367],
 ['301d28','65372f','985031','693933','ffc091','ffd3a8','fca96c','381f2e',2.437,1.069,.00441],
 ['1c2048','7f5375','f89a66','ab8799','f9c8bd','e3dafa','978fa4','382847',3.064,1.127,.00227]
];
const pisos=['959099','65564f','9d8c87'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 if(p.k==='obelisco')obelisco(F);
 else if(p.k==='obras')obra(F,cen,p);
 else if(p.k==='ordens')conflito(cen,F,p);
 else {
   B.MARCOS.x21(cen,F,p);
   if(p.k==='forja')descarga(cen,F,p);
   if(p.k==='trono')vigilia(cen,F,p);
   if(p.k==='fecho')caravana(cen,F,p);
 }
 F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id],pad=[5,0,4][a];
 apoio(cen,s,F);
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,pedra);
 else L.esplanada(cen,s,K,pisos[a],pad,s.tipo==='arena'?'968e92':ferro,a===2?basalto:pedra,pad);
 for(const v of u.pain)recorte(cen,s,F,v,()=>{
   peitoril(cen,s,F,v);
   if(v.modelo)posto(cen,v,F);
   if(v.k)marco(cen,v.lote,F);
 });
 mobilia(cen,s,F);
}
B.CENARIOS.x21=class Volgranndur extends B.CENARIOS.x21{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   if(P.andar===2&&P.ex.salas)P.ex.salas.arena=[['Ponte das Mil Lajes','Bridge of a Thousand Slabs']];
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:1.04,
     dir:[-c.dz*.612-c.dx*.28,1.04,c.dx*.612-c.dz*.28],lua:[sin(t+.756),a?.31:.34,cos(t+.756)],tamLua:.104,sol:a===0,
     corLua:luz,est:[.018,.15,.784][a],grade:{exp,sat:1.037}};
   this.k.luz=['ffcd86','51f7dc','cf9cff'][a];
   this.paletaFonte=[basalto,pedra,bronze,'7cefe3'];
   for(const p of P.luzes){p.f=[.47,.812,1.069][a];p.cor=[0xffbe56,0x4fffd5,0xc68dff][a];}
 }
 atualiza(dt,b){this.heroi=b?.her;this.batalha=b;super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)preparar(this,q);
   this.mar.position.y=this.nivel-167;
   paisagem(this);
 }
};
})(window.BT,window.THREE);
