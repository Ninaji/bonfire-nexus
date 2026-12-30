// Skjoldrun · O mapa sob o gelo
// https://bonfiretales.com.br/mundo/regioes/skjoldrun/
// A cidade está sobre a lâmina que atravessa o maciço.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);

const trabalho=[
 ['mapa','correio','curtume','fonte','lenha','estagem','oficina'],
 ['rancho','fendas','cristal','fonte','piche','carga','sinos'],
 ['rito','portal','votos','fonte','pique']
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
 if(!a&&!s.id)margem('mesa',19.14,10.242,rumo+1.21);
 if(a===1&&s.id===1)margem('fosso',19.49,11.11,rumo-.943);
 if(a===2&&s.tipo==='arena')margem('chama',23.51,11.844,rumo);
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



const noDorso=(o,x,z)=>(x-o.x)*cos(o.t)-(z-o.z)*sin(o.t);
const deLado=(o,x,z)=>(x-o.x)*sin(o.t)+(z-o.z)*cos(o.t);
const sobre=(o,x,z)=>[noDorso(o,x,z),deLado(o,x,z)];
const guardaX=1176,meioX=610,larga=145;
const larguraX=x=>min(larga,max(0,x*.924));
const funda=x=>min(1,max(0,x*.015625));
function molde(P){
 const mapa=[];
 for(const f of P.formas)mapa.push(...f.pts);
 for(const p of P.bacia.lotes)mapa.push(...poligono(p));
 return mapa;
}
function linhaDaSerra(P){
 const a=P.andar,b=P.bacia,s=P.salas[0],r=P.salas.at(-1),m=molde(P);
 const base=P.inicio.yaw-PI*.5,sa=atan2(s.cz-r.cz,r.cx-s.cx);
 const zproj=t=>m.map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t));
 let op,menor=Infinity;
 const t0=a===2?b.chama.t+PI*.5:base;
 for(let i=a<2?-21:0;i<=(a<2?21:0);i++){
   const t=t0+i*PI/54,frente=(r.cx-s.cx)*cos(t)-(r.cz-s.cz)*sin(t);
   if(frente<25)continue;
   const esp=zproj(t),z0=min(...esp),z1=max(...esp);
   if(z1-z0>255)continue;
   // Nas pontas do caminho o fio de vidro fica logo atrás do parapeito.
   const Z=a===2?-(r.cx-s.cx)*sin(t)-(r.cz-s.cz)*cos(t):
     lim(-.5*(z1+z0),-127-z0,127-z1);
   const Xs=m.map(([x,z])=>(x-s.cx)*cos(t)-(z-s.cz)*sin(t)),x0=min(...Xs),x1=max(...Xs);
   const ini=a===0?max(46-x0,...Xs.map((x,j)=>(abs(esp[j]+Z)+13.4)/.924-x)):
     a===1?meioX-(x1+x0)*.5:1146.4-x1;
   if(a===0&&ini+x1>=438||a===1&&x1-x0>295)continue;
   const nota=a===0?ini+abs(i)*.84-.137*frente+.32*(z1-z0):a===1?abs(i)*.81+.097*abs(166-frente)+.29*(z1-z0):0;
   if(nota>=menor)continue;
   menor=nota;
   const x=s.cx-ini*cos(t)-Z*sin(t),z=s.cz+ini*sin(t)-Z*cos(t);
   op={x,y:-2.57,z,t,partida:ini,rua:true,miolo:meioX,faixa:[ini+x0,ini+x1,Z+z0,Z+z1],dist:frente};
 }

 if(!op){
   // O eixo comprido do tabuleiro é paralelo a uma das linhas da malha.
   // As duas receitas ramificadas medem no máximo 2 x 68 m em Z,
   // somados 10 m de variação total e os dois bordos das placas.
   const t=a===2?PI*.5:r.cx<s.cx?PI:0;
   const xs=m.map(([x,z])=>x*cos(t)-z*sin(t)),zs=m.map(([x,z])=>x*sin(t)+z*cos(t));
   const x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs);
   const U=a===0?max(81,(z1-z0+23)*.5/.924)-x0:a===1?meioX-.5*(x0+x1):1146.4-x1,V=-(z1+z0)*.5;
   op={x:-U*cos(t)-V*sin(t),y:-2.57,z:U*sin(t)-V*cos(t),t,partida:U+s.cx*cos(t)-s.cz*sin(t),rua:true,miolo:meioX,faixa:[U+x0,U+x1,V+z0,V+z1],dist:(r.cx-s.cx)*cos(t)-(r.cz-s.cz)*sin(t),alinhado:true};
 }
 b.eixo=op;
 for(const p of b.lotes) [p.X,p.Z]=sobre(op,p.x,p.z);
 if(a===0){
   const c=P.corr[0],u=mist(c.sa,c.sb,.411);
   const [x,z]=centro(c,u);
   b.ponta={k:'ponta',x,y:cota(c,u),z,t:yaw(c)-PI*.5,g:0,w:5.53,d:18.99};
   [b.ponta.X,b.ponta.Z]=sobre(op,x,z);
 }
}
function agrupar(P){
  const nivel=-2.57;
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const bacia=P.bacia={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  for(const h of bacia.salas)lotes(P,h);
  for(const h of bacia.salas)if(P.andar!==2||h.s.id===4)repartir(P,h);
  linhaDaSerra(P);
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
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'gelo-azul-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.061; float tre=');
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
  const piso=q.piso,pigmento=piso.onBeforeCompile;
  const arena=q.s.tipo==='arena';
  piso.customProgramCacheKey=()=>'gelo-azul-baixo-'+a+(arena?'-rampa':'');
  piso.onBeforeCompile=function(s){
    pigmento.call(this,s);
    if(a===0){
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'poca*=.16; float musgo=')
       .replace('float roughnessFactor=', 'float roughnessFactor=!ponte?.828:')
       .replace('// veias da bruma', `
        if(!ponte){
          float borda=smoothstep(8.82,15.21,length(c)+2.76*(gr-.5)+1.43*(gg-.4));
          float faixa=smoothstep(.28,.74,fp+.22*gg);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.586,.674,.77),borda*faixa*.824);
        }
        // veias da bruma`);
    }
    if(a===1){
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'poca*=.293; float musgo=')
       .replace('float roughnessFactor=', 'float roughnessFactor=!ponte?.793:')
       .replace('totalEmissiveRadiance+=uVeia.rgb*veia*', 'if(k==5&&!ponte)totalEmissiveRadiance+=diffuseColor.rgb*.159; totalEmissiveRadiance+=uVeia.rgb*veia*');
    }
    if(!arena||a===2){
      // Fraturas laminadas no próprio vidro da arma. A faixa comum segue pelas praças.
      const e=cen.P.bacia.eixo;
      const f=n=>Number(n).toFixed(7);
      const eixo='vec2('+f(sin(e.t))+','+f(cos(e.t))+')';
      const origem='vec2('+f(e.x)+','+f(e.z)+')';
      s.fragmentShader=s.fragmentShader
       .replace('float roughnessFactor=', 'float roughnessFactor=.456+.08*gg; float rugAntiga=')
       .replace('if(det>.01){','if(false){')
       .replace('// veias da bruma',`
          vec2 dir=${eixo};
          vec2 dist=vW.xz-${origem};
          float lat=abs(dot(dir,dist));
          float lon=dot(vec2(dir.y,-dir.x),dist);
          vec2 m0=vec2(lat,lon);
          float onda=f2(m0*vec2(.512,.041)+.37*gg);
          float fibra=f2(m0*vec2(1.49,.082)+1.2*onda);
          float quina=abs(fract(.281*lat+.162*onda+.44*fibra+.169*gg)-.5);
          float veio=(1.-smoothstep(.003,.027,quina))*.34;
          vec3 azul=mix(vec3(.056,.177,.31),vec3(.152,.423,.664),vec3(onda*onda*.6+.23*gg+.12*gr+veio));

          vec2 s0=vec2(dot(dir,dist),lon);
          vec2 f1=(mat2(.871,-.492,.492,.871)*s0)*vec2(.394,.12);
          float b0=smoothstep(1.32,5.3,lat);
          float facet=floor(f1.x-1.7*floor(f1.y-1.))*.633;
          float t0=fract(f1.y),t1=fract(f1.x-1.7*floor(f1.y-1.));
          float neve=fract(facet+floor(f1.y)*.556+step(t0,t1)*.271);
          float linha=abs(fract(f1.x+.2*f1.y+floor(f1.y)*.327+.035*gg)-.5);
          float fita=.19*(1.-smoothstep(.0005,.013,linha))*smoothstep(.33,.675,fibra);
          float gelo=abs(t0-t1);
          float corte=.191*(1.-smoothstep(.0002,.009,gelo))*smoothstep(.21,.71,neve);
          diffuseColor.rgb=mix(azul,vec3(.57,.861,1.),b0*(.31*neve*neve+fita+corte)*det + .073*veio );
          poca=.06;
          // veias da bruma`);
    }
    if(a===1&&!arena){
      // Clarão da pedreira refletido no cristal. A luz corre rente às guias,
      // enfraquece no centro e atravessa as mesmas facetas do gelo.
      s.fragmentShader=s.fragmentShader.replace('poca=.06;',`
          float margem=ponte?vAux.w-abs(q.x-vAux.z):11.8-length(c);
          float lume=1.-smoothstep(.05,ponte?2.47:6.13,margem+.66*(gg-.5));
          float reflexo=lume*(.68+.26*fibra+.16*neve);
          float veioVerde=(fita+corte+veio*.32)*det;
          diffuseColor.rgb*=vec3(.5,.961,.79);
          diffuseColor.rgb+=vec3(.004,.217,.122)*reflexo;
          totalEmissiveRadiance+=vec3(.009,.303,.174)*(reflexo*(.424+.578*onda)+veioVerde);
          poca=.06;`);
    }
    if(arena){
      // A rampa do círculo é talhada em pedra fosca. A iluminação não deve encobrir a entrada do salão.
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'if(k==5&&!ponte)poca=0.; float musgo=')
        .replace('float roughnessFactor=', 'float roughnessFactor=(k==5&&!ponte)?.923:')
        .replace('totalEmissiveRadiance+=uVeia.rgb*veia*', 'if(k==5&&!ponte)totalEmissiveRadiance+=diffuseColor.rgb*.151; totalEmissiveRadiance+=uVeia.rgb*veia*');
    }
    s.fragmentShader=s.fragmentShader.replace('// veias da bruma',`

      float talha=f2(q*vec2(.124,.363)+.128*gr);
      diffuseColor.rgb*=.946+.115*talha;
      if(!ponte){
        float t=length(c);
        float fio=1.-smoothstep(.026,.114,abs(t-5.16));
        float aro=(1.-smoothstep(.04,.128,abs(t-5.48)))*step(.1,sin(18.*atan(c.y,c.x)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.587,.477,.305),(fio*.472+aro*.391)*smoothstep(.175,.55,gr));
      }
      // veias da bruma`);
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
  // Na segunda etapa, os dois últimos canais do piso dão centro e largura de cada rua.
  if(a===1)K.cor(pisos[a],t,c.ax*cos(t)-c.az*sin(t),w);
  else K.cor(pisos[a],t);
  K.o=12+[1,0,5][a];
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
  {
    for(const d of D){
      const entradas=casario(cen.P).filter(q=>q.via===i&&q.v===d);
      const borda=(l,r)=>{
        if(r-l<.172)return;
        for(const [y,b,cor] of [[-.154,.317,vidroNorte],[.066,.082,brilhoGelo]])pau(F,cor,pt(d*(w+.253),l,y),pt(d*(w+.253),r,y),b,7,.153);
        if(r-l<.48)return;
        const n=ceil((r-l)/4.14),e=d*(w+.224);
        for(let j=0;j<=n;j++){
          const p=mist(l+.105,r-.105,j/n);
          pau(F,a===1?ferro:madeira,pt(e,p,-.328),pt(e,p,.883),.121,5);
          pau(F,bronze,pt(e,p,.794),pt(e,p,.943),.143,5);
          if(j)cabo(F,pt(e,mist(l+.105,r-.105,(j-1)/n),.702),pt(e,p,.702),.147,.048,'cfa465');
        }
      };
      let u=ini-.112;
      const esp=cen.P.bacia.ponta;
      if(esp&&i===0)entradas.push({u:mist(c.sa,c.sb,.411),portao:true});
      entradas.sort((a,b)=>a.u-b.u);
      for(const s of entradas){
        if(s.portao){borda(u,s.u-2.812);u=max(u,s.u+2.812);continue}
        borda(u,s.u-1.348);u=max(u,s.u+1.348);
      }
      borda(u,fim+.112);
    }
    for(const d of D){
      const L=max(2,ceil((fim-ini)/4.87));
      const h=cen.nivel-.12;
      const inf=q=>[q[0],h,q[2]];
      for(let j=0;j<L;j++){
        const k=d*(w-.12);
        const u=mist(ini-1.29,fim+1.29,j/L),v=mist(ini-1.29,fim+1.29,(j+1)/L);
        const q=pt(k,u,-.043),r=pt(k,v,-.043),l=pt(k+d*.471,v),m=pt(k+d*.471,u);
        const lados=[q,r,inf(l),inf(m)];
        if(d===1)lados.reverse();
        F.cor('538cad',.133,.027).quad(...lados);
      }
    }
    if(a===1){
      const J=cen.P.bacia.eixo;
      for(const d of D){
        const l=d*(w-.195),h=-.531;
        pau(F,ferro,pt(l,ini-2,h),pt(l,fim+2,h),.323,6);
        pau(F,aco,pt(l,ini-2,h-1.707),pt(l,fim+2,h-1.707),.21,5);
        for(let j=0;j<10;j++){
          const p=mist(ini-2,fim+2,j/10),q=mist(ini-2,fim+2,(j+1)/10);
          pau(F,ferro,pt(l,p,h),pt(l,(p+q)*.5,h-1.745),.163,5);
          pau(F,ferro,pt(l,q,h),pt(l,(p+q)*.5,h-1.745),.163,5);
          if(d>0)pau(F,ferro,pt(l,p,h),pt(-l,p,h),.238,4);
        }
      }
    }
    for(const o of [c.pa,c.pb])cen.cortina(o);
    return;
  }
}
// A linha do corrimão fica além da borda percorrível, inclusive nas curvas.
function apoio(cen,s,F){
 const a=cen.P.andar;
 const anel=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);


 const P=cen.P,o=P.bacia.eixo;
 const R=new Sorte(s.id*1298+517*a+173);
 let inf=anel(0,-.004);
 for(const [d,h,cor] of [[.084,-.164,'c5efff'],[.147,-.457,'6fa2bb'],[.739,-.912,'488aa7'],[1.365,o.y-s.y-.13,'347090']]){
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
  bloco(F,a===2?vidro:a?'308c93':pedra,0,.077,0,w+.089,.291,.348,a===1?.213:0);
  if(a===2)bloco(F,a===1?ferro:vidro,0,h*.45,0,w+.075,h-.07,.289);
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

function plataforma(cen,p,F){
 const {w,d}=p,h=max(5,p.y-cen.nivel+2.4),g=p.recuo||1.108,x=p.l||0;
 const setor=(a,b,f,m)=>{
   bloco(F,pedra,(a+b)*.5,-.237,(f+m)*.5,b-a,.471,m-f);
   bloco(F,ferro,(a+b)*.5,-.634,(f+m)*.5,b-a-.053,.385,m-f-.052);
   bloco(F,basalto,(a+b)*.5,-h*.5-.693,(f+m)*.5,b-a-.143,h,m-f-.155);
 };
 if(p.k==='fosso'){
   setor(-w*.5,-5.79,-d*.5,d*.5);
   setor(5.79,w*.5,-d*.5,d*.5);
   setor(-5.79,5.79,-d*.5,-2.163);
   setor(-5.79,5.79,2.577,d*.5);
   bloco(F,basalto,0,-.5*h-.844,.207,11.67,h,4.835);
   bloco(F,'163a5d',0,-.796,.207,11.657,.268,4.817);
 }else setor(-w*.5,w*.5,-d*.5,d*.5);
 for(const v of D){
   if(v>0)for(const k of [-.32,.337]){
    const u=w*k;
    bloco(F,ferro,u,-h*.5,d*.5-.102,1.13,h-.82,.662);
    bloco(F,aco,u,-1.016,d*.5-.058,1.317,.27,.804);
   }
   bloco(F,ferro,x+.779*v,-.353,d*.5+g*.5,.199,.398,g+.397);
   const q=[x+v*1.08,.796,d*.5],r=[x+v*1.08,.526,d*.5+g];
   pau(F,ferro,[q[0],-.302,q[2]],q,.068,5);cabo(F,q,r,min(.237,g*.092),.049,'b88353');
 }
 const n=ceil(g/.413);
 for(let j=0;j<n;j++)bloco(F,pinho,x,-.096,d*.5+g*(j+.5)/n,2.397,.172,g/n-.012);
}
const vidroNorte='94d9ff', brilhoGelo='a0f6ff', claridade='eafaff', safira='3478aa', marfim='ffdf9a';
function painel(F,c,a,b,d,e,v=1,m=0,l=0){
 F.cor(c,m,l);
 if(v===1)F.quad(a,b,d,e);else F.quad(e,d,b,a);
}
function corpoEspada(F){
 const perfil=x=>{
   const r=larguraX(x),b=funda(x),g=min(10,r*.251),fio=max(g,r-12.65*b);
   const p=(z,y)=>[x,y,z];
   const um=v=>[p(v*g,0),p(v*fio,0),p(v*r,-14.873*b),p(v*r,-15.107*b),p(v*r*.62758,-39*b),p(v*g,-39*b)];
   return [...um(-1).reverse(),...um(1)];
 };
 const cores=['285584','438fc2','60b3db','88d4f7','97c2d1','bddff7','9ac6dc','c9f4ff','6dbbef','4583af','246398','173a5e'];
 let ant=perfil(0);
 const R=new Sorte(12083);
 for(let j=1;j<=83;j++){
   const x=j<=15?145/.924*j/15:mist(145/.924,guardaX-22.04,(j-15)/68),q=perfil(x);
   for(let i=0;i<q.length;i++){
     const k=(i+1)%q.length;
     const c=cores[i];
     const rosto=i>=4&&i<=6;
     painel(F,c,ant[i],ant[k],q[k],q[i],1,rosto?.171:.27,rosto?.021:.131);
   }
   ant=q;
 }
 // O fio é contínuo e facetado até a guarda. O gelo pende só fora da área útil.
 for(const v of D)for(let j=0;j<166;j++){
    const x=19+j*6.78+R.entre(0,2.037),r=larguraX(x)-R.entre(1.517,7.194)*funda(x);
    F.em(x,-15.36*funda(x),v*(r-.495),0,0,-R.entre(-.113,.078));
    const h=R.entre(3,14.911);
    F.cor(j%2===0?'8fc6e8':'6499cc',.218,.128).lofa([[-h,.019],[-1.09,1.763,1.23],[1.384,1.831,.76]],5);F.sai();
 }
}
function patamar(F,p,h){
 const d=p.d,w=p.w;
 bloco(F,'486e8e',0,h*.5-.19,0,w,h+.31,d);
 bloco(F,'93c3d3',0,h-.116,0,w+.146,.202,d+.138);
}
function marcosFixos(cen,F,atos){
 const o=cen.P.bacia.eixo;
 function inserir(k,x,y,z,ang){
   const [X,Z]=ponto(o,o.t,z,x);
   const p=cen.P.bacia[k]={x:X,y:o.y+y,z:Z,X:x,Z:z,k,t:o.t+ang,g:0,w:5.53,d:18.99};
   F.em(x,y,z,0,ang);
   if(k==='ponta')for(const d of D){
     bloco(F,'608198',0,-y*.5-.025,d*7.225,5.633,y+.009,5.467);
     const c=atos[0].corr[0],u=mist(c.sa,c.sb,.411);
     const lado=(x,w)=>[x,w===0?cota(c,u+x)-o.y-y-.007:-.025,d*(w===0?c.meia+.074:4.58)];
     const r=[lado(-2.813,0),lado(-2.813,1),lado(2.813,1),lado(2.813,0)];
     if(d<0)r.reverse();
     F.cor('819ca9').quad(...r);
     const baixo=q=>[q[0],-y-.058,q[2]];
     for(let i=0;i<4;i++){
       const a=r[i],b=r[(i+1)%4];
       F.cor('527793').quad(a,baixo(a),baixo(b),b);
     }
   }
   B.MARCOS.x20(cen,F,p);
   if(k==='guarda')engaste(F);
   F.sai();
 }
 inserir('guarda',guardaX,0,0,0);
 const u=atos[0].bacia.ponta;
 inserir('ponta',u.X,u.y-o.y,u.Z,u.t-atos[0].bacia.eixo.t);
}
function atlas(P){
 return [0,1,2].map(i=>P.andar===i?P:B.gerarAndar(P.semente,i,'x20'));
}
function patamares(F,P,e){
 const o=P.bacia.eixo;
 function p(x,h,z){const [X,Z]=sobre(o,x,z);return [X,h-e.y,Z]}
 for(const s of P.salas){
   const m=p(s.cx,s.y,s.cz);
   for(let i=0;i<s.f.pts.length;i++){
    const f=([x,z])=>p(x,s.y,z),t=f(s.f.pts[i]),u=f(s.f.pts[(i+1)%s.f.pts.length]);
    const q=[m,t,u];
    if((u[0]-t[0])*(m[2]-t[2])>(u[2]-t[2])*(m[0]-t[0]))q.reverse();
    F.cor('45849c').tri(...q);
    const A=[u[0],-.01,u[2]],B0=[t[0],-.01,t[2]];
    const n=[t,u,A,B0];
    if(q[0]!==m)n.reverse();
    F.cor('39678b').quad(...n);
   }
 }
 for(const c of P.corr){
    const t=yaw(c)-o.t;
    const [x,z]=centro(c,c.L/2);
    const y=(c.ya+c.yb)/2-e.y;
    F.em(...p(x,(c.ya+c.yb)/2,z),0,t);
    F.em(0,-.179,0,-Math.atan2(c.yb-c.ya,c.L));bloco(F,'5197ae',0,0,0,2*c.meia,.294,c.L);F.sai().sai();
 }
 for(const k of ['mesa','chama']){
   const cp=P.bacia[k];if(!cp)continue;
   F.em(cp.X,0,cp.Z,0,cp.t-o.t);
   patamar(F,cp,cp.y-e.y);
   F.em(0,cp.y-e.y,0);B.MARCOS.x20(null,F,{k});F.sai().sai();
 }
}

function interligar(F,atos){
 for(let k=0;k<2;k++){
   const caminhos=transito(atos[k],atos[k+1]);
   const lados=caminhos.map(([x,z,h],j)=>{
     const [x0,z0]=caminhos[max(0,j-1)],[x1,z1]=caminhos[min(caminhos.length-1,j+1)];
     const p=j===0||j===caminhos.length-1?2.24:2.953;
     const t=atan2(x1-x0,z1-z0);
     return D.map(v=>[x+v*cos(t)*p,h-.072,z-v*sin(t)*p]);
   });
   for(let j=1;j<caminhos.length;j++){
     const [a,b]=lados[j-1],[c,d]=lados[j];
     const solo=q=>[q[0],-.073,q[2]];
     F.cor('508ca9',.17,.088).quad(a,c,d,b);
     for(const [q,r] of [[a,c],[d,b]]){
       F.cor('326384').quad(q,solo(q),solo(r),r);
       if(j===1||j===caminhos.length-1)continue;
       const n=max(1,floor(hypot(r[0]-q[0],r[2]-q[2])/10.79));
       pau(F,vidroNorte,q,r,.184,6,.143);
       for(let i=0;i<n;i++){
         const [x,y,z]=q.map((u,k)=>mist(u,r[k],(i+.5)/n));
         bloco(F,aco,x,y+.701,z,.279,1.728,.311);
         bloco(F,marfim,x,y+1.794,z,.406,.682,.438,.881);
       }
     }
   }
 }
}
function alto(cen){
 const F=new Forma(537),P=cen.P,e=P.bacia.eixo,atos=atlas(P);
 F.em(e.x,e.y,e.z,0,e.t);
 corpoEspada(F);
 marcosFixos(cen,F,atos);
 for(const a of atos){
   if(a!==P)patamares(F,a,e);
   bairros(F,a,P);
 }
 interligar(F,atos);
 povoar(cen,F,atos);
 const mont=new Forma(842);
 mont.em(e.x,e.y,e.z,0,e.t);
 montanha(mont,P);
 mont.sai();
 const rocha=L.ancora(cen,mont);rocha.name='Furo do cristal';rocha.castShadow=false;cen.serra=rocha;
 F.sai();
 const grupo=L.ancora(cen,F);grupo.name='Skjoldrun · a lâmina habitada';grupo.castShadow=false;
}
function montanha(F,P){
 const N=48,R=new Sorte(277341),rua=P.andar===2,ax=P.bacia.eixo;
 const altura=0,base=-193;
 // Um só maciço, com o furo aberto nas duas faces. A galeria acompanha a praça de combate.
 const pedra=['44596e','476781','5987a0','384b6a','7496a7','466785'];
 const capa=['e7f7ff','9dc8df','91b2d4','c4e3ef','def3fa'];
 const alto=413;
 const refs=[];
 for(let i=0;i<N;i++){
   const a=i*TAU/N,h=sin(a),r=cos(a),s=r<0?-1:1;
   refs.push({h,r,t:R.entre(.941,1.095),c:R.entre(-1.3,1.348),p:R.entre(-.51,.64),e:R.entre(.89,1.075)});
 }
 const reserva=158.32;
 ax.reserva=reserva;
 const crista=refs.map(({r,h,t,c,p,e},i)=>[
   meioX+17.51*cos(.69*i)-h*16.1,
   5+altura+(h>0?alto:313)*h*(h>0?(1.03-.27*r)*e:1.201)+1.899*c,
   (r>0?486:438)*r*t-57.34*h
 ]);
 function fora(i,v,j){
   if(j===5)return crista[i];
   const {r,h,t,c,p,e}=refs[i];
   const ext=j>1,ceu=max(0,h);
   let largura=[reserva,reserva+7.12,reserva+21.52,265.61,358.07][j];
   let Y=2.45+h*(h>0?[83.3,90.44,121.07,246.94,330.8][j]:[55.92,66.493,127.04,257.27,313.5][j])*(h>0?(1-.21*r)*e:1);
   const X=meioX+v*([93.973,100.034,99.538,96.438,72.185][j]+(ext?R.entre(-5.21,5.141):1.24*c)-[2.14,1.922,3,18.11,14.225][j]*ceu);
   let z=largura*r*(ext?t:1)+.36*c-ceu*(ext?7.6:2.28);
   const y=Y+.69*p;
   return [X,y,z];
 }
 const bocas={};
 for(const v of D){
   let antigo;
   for(let j=0;j<=5;j++){
     const atual=refs.map((_,i)=>fora(i,v,j));
     if(!j)bocas[v]=atual;
     else for(let i=0;i<N;i++){
       const q=(i+1)%N;
       const c=[antigo[i],antigo[q],atual[q],atual[i]];
       if(v<0)c.reverse();
       for(const k of [0,1]){
         const [A,B,C]=[c[0],c[1+k],c[2+k]];
         const nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]);
         const ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
         const nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
         const branco=j>1&&ny>hypot(nx,nz)*.878;
         const pal=j===1?['69adce','3e86b9','c8eeff','98d4ed']:branco?capa:pedra;
         F.cor(pal[(i+3*j+2*k)%pal.length],j===1?.391:.062,j===1?.24:0).tri(A,B,C);
       }
     }
     antigo=atual;
   }
 }
 for(let i=0;i<N;i++){
   const q=(i+1)%N;
   const letra=(k,i)=>bocas[-1][i].map((v,j)=>mist(v,bocas[1][i][j],k));
   for(let j=0;j<8;j++){
     const a=j/8,b=(j+1)/8;
     const pal=['253a50','263956','18314a','344a64','2c465e','335872'];
     const t=letra(a,i),u=letra(a,q),v=letra(b,q),w=letra(b,i);
     F.cor(pal[(i+4*j)%6],.288,.074).tri(t,u,v);
     F.cor(pal[(3*i+j)%6],.277,.085).tri(t,v,w);
     if(j===1||j===7)pau(F,brilhoGelo,t,u,.226,6,.342);
     if(j===0||j===1){
       const rocha=bocas[j?1:-1];
       pau(F,'8edbff',rocha[i],rocha[q],.657,6,.872);
     }
   }
 }
 function espora(x,z,r,h,dx,dz,n,chao=base,estreito=1,protegido=0){
   let ant;
   const fase=R.entre(0,1.241);
   const pts=Array.from({length:n},(_,i)=>{const t=fase+TAU*i/n;return [cos(t)*R.entre(.881,1.193),sin(t)*R.entre(.92,1.092),R.entre(-.053,.069)]});
   for(const [j,[k,w,alto]] of [[-.03,1.343,0],[.26,1.071,0],[.554,.826,0],[.81,.544,0],[.852,.52,1],[1,.058,1]].entries()){
     const b=pts.map(([u,v,p])=>[x+dx*k+r*w*u,chao+(k+p)*(h-chao),Math.sign(z)*max(protegido,abs(z)+Math.sign(z)*(dz*k+r*w*v*estreito))]);
     if(j)for(let i=0;i<n;i++){
       const q=(i+1)%n;
       const par=alto?capa:pedra;
       F.cor(par[(i+j+2)%par.length]).tri(ant[i],b[i],b[q]);
       F.cor(par[(3*i+j+1)%par.length]).tri(ant[i],b[q],ant[q]);
     }
     ant=b;
   }
   for(let i=2;i<n;i++)F.cor(neve).tri(ant[0],ant[i],ant[i-1]);
 }
 // A sela toca o fundo da espada. O veio claro da abertura continua pelo teto e pelos pilares.
 F.em(meioX,0,0);
 F.cor('436482').lofa([[-204,229,181],[-113,185,155],[-58,121,98],[-38,91,65]],12);
 F.cor('80afc3',.22).lofa([[-63,127,104],[-48,116,91],[-38.41,96,67]],12);
 F.sai();
 // Troncos principais, ombros e vales laterais. Fora da faixa do cristal os espigões ocupam o vale.
 for(const v of D){
   const nivel=v<0?1.13:.8;
   for(const [x,z,r,h,dx,dz] of [
    [484,341,162,168,78,-101],[681,414,217,238,-61,-73],[547,426,186,279,19,-82],
    [448,312,123,114,42,-52],[798,347,187,176,-76,-47],[856,413,124,94,-42,-23],
    [349,329,132,81,48,-37],[314,361,97,29,12,-26],[922,392,96,19,-29,-66],
    [577,179,113,282,29,-58],[670,229,136,287,-12,-33],[636,336,124,226,-54,-29],
    [513,191,69,138,36,-22],[724,195,102,156,-49,-14],[476,217,74,74,13,-27]
   ])espora(x+(v<0?.27:-.81)*R.entre(0,39),z*v,r,h*nivel+R.entre(-29,21),dx,dz*v,9,base,.798,z<249?169:193);
   for(let j=0;j<39;j++){
     const x=R.entre(285,949),z=R.entre(195,512),b=min(1,abs(x-meioX)/297),r=R.entre(25,69);
     espora(x,z*v,r,R.entre(82,244)*(1-b)-72,R.entre(-33,39),R.entre(-32,37)*v,6,base,.731,188);
   }
   // Quebras menores no gelo junto às duas bocas.
   for(let j=0;j<13;j++){
     const z=R.entre(177,281),x=meioX+v*R.entre(67,101),b=R.n()<.5?-1:1;
     espora(x,z*b,R.entre(24,54),R.entre(98,228),-v*R.entre(17,39),-21*b,6,base,.799,161);
   }
 }
 // O pé de cada agulha fica cravado no maciço, as cristas tombam com o vento.
 for(const [x,z,w,h,dx,dz] of [[593,-128,107,511,-22,-18],[613,-61,102,472,-11,-13],
       [604,65,119,433,37,-34],[609,162,91,391,12,-17],[611,-246,119,419,-27,-13],
       [574,214,69,291,29,-39],[634,267,57,257,-19,-43]])espora(x,z,w*.75,h,dx,dz,9,162,.771);
}
function morada(F,n,w,h,d,k,alto=true){
 // Toda fachada ativa olha para o Sulco. O limiar é o zero do piso.
 const pal=[['a2bac5','335f79','072f46'],['bb9668','80482d','53382b'],['8eafc3','306b8d','1c5372'],['ccc9bc','6d392c','61352e']];
 const [Cc,t0,friso]=pal[k],l=w*.5,g=d*.5;
 const t=!alto?['453128','63352a','89523a'][n%3]:n%4===0?'295268':n%4===1?'734333':t0,C=n%3?Cc:['d3bb9b','a2acbb','afb5b1','b08c68'][k];
 const a=n%5;

 bloco(F,'63717b',0,-.783,0,w+.139,1.548,d+.146);
 bloco(F,C,0,h*.499-.019,0,w,h,d);
 const beiral=.336,H=h+1.81,r=l+beiral,m=g+.217;
 for(const v of D){
   const e=g*v;
   const tri=[[l,h-.041,e],[0,H,e],[-l,h-.041,e]];
   F.cor(C).tri(...(v===1?tri:tri.reverse()));
   F.em(0,0,e,0,v===1?0:PI);
   for(const s of D)bloco(F,friso,s*(l-.058),h*.483,0,.169,h*.98,.189);
   if(v===1){
     bloco(F,madeira,0,1.046,.069,1.149,2.092,.211);
     bloco(F,friso,0,2.133,.1,1.464,.189,.287);
     bloco(F,pedra,0,-.046,.173,1.364,.092,.542);
     bloco(F,bronze,.364,1.052,.182,.129,.114,.083);
     if(alto){
       for(const s of D){
         bloco(F,friso,s*.609,1.951,.126,.129,.463,.182);
         bloco(F,ferro,0,1.034+s*.634,.179,1.009,.083,.069);
         if(n%2===0)pau(F,friso,[s*.833,2.148,.229],[0,2.677,.327],.096,4);
       }
       bloco(F,pinho,0,.974,.191,.044,1.832,.042);
       if((n+k)%3===0){
         const D=w*.43;
         F.em(0,2.963,.432,.418);
         bloco(F,k%2?'854d3a':'396987',0,0,0,D*1.96,.12,1.157);
         for(const l of [-3,-1,1,3])bloco(F,'e4d4bb',l*D*.232,.062,0,.206,.027,1.082);
         F.sai();
         for(const v of [-1,1])pau(F,madeira,[D*v*.91,2.249,.08],[D*v*.91,2.712,.91],.068,5);
       }
     }
     for(const s of D){
       bloque(F,s*w*.308,1.659,.075,.621,1.114,k);
       if(h>4.39)bloque(F,s*w*.244,3.432,.057,.557,.941,k);
     }
     if(alto){
       if(n%3===0)bloco(F,friso,0,h-.173,.13,w+.062,.126,.172);
       if(n%3===1){
         for(const t of [-1,1])pau(F,friso,[t*(l-.105),h-.829,.123],[t*.57,h+.921,.124],.069,4);
         bloque(F,0,h+.33,.092,.641,.724,k);
       }else if(k===0){
         for(const x of [-.69,.69])bloque(F,x,h+.185,.08,.245,.572,k);
         bloque(F,0,h+.32,.079,.384,.91,k);
       }else if(k===1){
         bloque(F,0,h+.401,.121,.853,.786,k);
         for(const z of [-.292,.292])pau(F,ocre,[z*2,h-.424,.51],[z*2,h+.933,.113],.087,5);
       }else if(k===2){
         F.em(0,h+.34,.224,0,0,PI/4);
         bloco(F,friso,0,0,0,.932,.927,.212);
         bloco(F,brilhoGelo,0,0,.121,.711,.711,.061,.983);F.sai();
       }else{
         for(const s of D)pau(F,'dfbe6b',[s*.797,h-.207,.173],[-s*.797,h+.913,.173],.071,4);
         bloco(F,friso,0,h+.615,.113,.784,.881,.199);
       }
     }
   }else{
     bloque(F,0,1.618,.083,alto?.972:1.474,alto?.772:1.087,k);
     if(!alto)for(const v of D)bloco(F,madeira,l*v*.913,h*.491,.135,.379,h,.256);
     bloque(F,0,h+.335,.084,.633,.845,k);
     if(n%2)for(const s of D)pau(F,friso,[s*l*.98,h-.098,.074],[s*.832,.015,.093],.094,4);
   }
   F.sai();
   if(alto){
     F.em(l*v,0,0,0,v*PI*.5);
     bloco(F,friso,0,.377,.046,d-.11,.206,.137);
     bloco(F,friso,0,h-.441,.074,d-.094,.177,.152);
     for(const u of D){
       const m=u*d*.225;
       if(n%3!==2||u>0)bloque(F,m,1.785,.044,.538,.771,k);
       if(h>4.77)bloque(F,m,3.601,.041,.52,.714,k);
     }
     if(n%3===2||k===2){
       const x0=-.231*d;
       for(const u of D)pau(F,friso,[x0+u*.741,.418,.114],[x0-u*.76,h-.459,.141],.099,4);
     }
     if(k===2&&n%2===0){
       bloco(F,friso,.183,2.674,.512,.146,.158,1.05);
       for(const s of D)pau(F,bronze,[.183,2.671,.701+s*.19],[.183,2.356,.701+s*.19],.032,4);
       F.em(.183,1.999,.701,0,0,.129);
       bloco(F,'173245',0,0,0,.131,.643,.653);
       F.em(.072,0,0,.785);
       bloco(F,brilhoGelo,0,0,0,.034,.397,.397,.52);
       F.sai().sai();
     }
     F.sai();
   }
   const a=[r*v,h-.224,-m],b=[r*v,h-.224,m],c=[0,H+.073,m],q=[0,H+.073,-m];
   painel(F,t,a,b,c,q,-v);
   for(const z of D)pau(F,alto?neve:'593724',[r*v,h-.224,z*m],[0,H+.085,z*m],alto?.117:.254,4);
 }
 bloco(F,neve,0,H+.061,0,.334,.241,d+.481);
 if(n%3!==1){
   bloco(F,basalto,l*.416,H-.312,.472,.653,1.971,.622);
   bloco(F,aco,l*.416,H+.674,.472,.809,.311,.72);
 }
 function bloque(F,x,y,z,w,h,k){
   bloco(F,friso,x,y,z,w+.187,h+.153,.157);
   bloco(F,k===2?brilhoGelo:marfim,x,y,z+.099,w,h,.059,.979);
   if(alto&&w>.513)bloco(F,friso,x,y+.115,z+.124,w+.018,.077,.033);
 }
}
function posto(cen,v,F){
 const b=v.banca;
 F.em(b.x,b.y,b.z,0,b.t);
 plataforma(cen,b,F);
 const a=cen.P.andar,m=b.w*.5,r=b.id;
 if(a===1){
   // Vagonete travado sobre dois trilhos curtos.
   for(const v of D)bloco(F,ferro,0,.046,v*.812,b.w-.233,.134,.144);
   for(const u of D)for(const v of D){
     F.em(u*1.271,.424,v*.809,PI*.5);
     F.cor(basalto).lofa([[-.143,.326],[.143,.326]],8);
     F.cor(cobre).lofa([[-.17,.139],[.17,.139]],7);F.sai();
   }
   bloco(F,pinho,0,.819,0,3.732,.292,2.193);
   for(const v of D){
     bloco(F,madeira,v*1.658,1.179,0,.215,.862,2.088);
     bloco(F,ocre,0,1.244,v*.964,3.517,.824,.188);
     bloco(F,ferro,0,1.656,v*.964,3.679,.156,.231);
     for(const i of D)bloco(F,ferro,v*1.386,1.225,i*1.031,.186,1.077,.203);
   }
   for(let j=-2;j<=2;j++)veio(F,j*.53,1.038,0,1.097+.431*sin(j*3.263+r)+.351,.349,-j*.144,j%2?vidroNorte:vidro);
 }else if(!a&&r%3===1)abrigo(F,{w:b.w-.746,d:b.d-.86,h:4.89});
 else if(a===2){
   for(const i of [-1,0,1]){
     F.em(i*m*.557,0,-.274);
     vigia(F,i?2.234:3.349);F.sai();
   }
   for(const v of D)lampiao(F,v*m*.563,.456,.639,.953,brilhoGelo);
 }else{
   caixa(F,-1.19,-.01,-.434,1.046);saco(F,1.25,0,0);
   if(r%2)ordem(F,-1.18,1.423,-.362,.291,.824);
   else caixa(F,.271,-.017,.227,.728);
 }
 F.sai();
}



const enderecos=new WeakMap();
function casario(P){
 if(enderecos.has(P))return enderecos.get(P);
 const o=P.bacia.eixo,R=new Sorte(4171+P.andar),casas=[];
 for(const [i,c] of P.corr.entries()){
   if(P.andar===2&&c.b===4)continue;
   const t=yaw(c);
   for(const v of D){
     let fachadas=0;
     const inicial=c.sa+3.247+R.entre(0,1.351);
     for(let u=inicial;u<c.sb-3.136;u+=R.entre(6.752,8.649)){
       const w=R.entre(4.426,5.149),h=R.entre(3.23,4.514)+(R.n()<.31?1.545:0),d=R.entre(3.81,4.361);
       const grupo=(fachadas+i+(v>0?2:0))%5;
       const k=P.andar===0?c.a===0?(v>0?fachadas?1:3:fachadas?1:0):R.n()<.41?0:1:
         P.andar===1?(i===0&&!fachadas&&v>0?3:[2,1,2,3,0][grupo]):[1,0,2,0,3][grupo];
       for(let m=0;m<3;m++){
         const folga=4.579+.782*((m+(P.andar===1?[0,1,0,2,1][grupo]:0))%3);
         const [x,z]=centro(c,u,v*(c.meia+folga));
         const [X,Z]=sobre(o,x,z);
         const p={x,z,X,Z,u,v,w,d,h,r:4.53,t:t-v*PI*.5,k,j:0,n:casas.length,via:i,piso:cota(c,u),folga};
         const area=poligono(p,6.015,6.684);
         if(area.some(([x,z])=>{
          const [X,Z]=sobre(o,x,z);
          return X>1147||X<19||abs(Z)>larguraX(X)-13.28;
         }))continue;
         if(!livre(P,{...p,w:6.015,d:6.684},.842))continue;
         if(P.bacia.ponta&&!separado(area,poligono(P.bacia.ponta),1.29))continue;
         if(casas.some(m=>hypot(x-m.x,z-m.z)<m.r+p.r+.16&&!separado(area,poligono(m,6.015,6.684),.16)))continue;
         casas.push(p);fachadas++;break;
       }
     }
   }
 }
 enderecos.set(P,casas);
 return casas;
}
function soleira(F,p,c,h){
 const w=1.313,z=2.684,q=p.folga-.074;
 // A soleira fica no prumo. A descida em duas facetas acompanha cada bordo da rua.
 const y=x=>cota(c,p.u+p.v*x)-p.piso+h-.009;
 const a=[-w,h-.019,z],b=[w,h-.019,z],d=[-w,y(-w),q],e=[w,y(w),q];
 const chao=u=>[u[0],-.068,u[2]];
 F.cor('81adbd').tri(a,d,b);F.cor('92b6bf').tri(d,e,b);
 for(const [l,r] of [[a,d],[e,b],[d,e],[b,a]])F.cor('557c8f').quad(l,chao(l),chao(r),r);
 for(const v of D){
   const x=v*1.173;
   pau(F,pinho,[x,h-.066,z-.022],[x,y(x)-.036,q-.043],.097,4);
 }
}
function bairros(F,A,P){
 const o=A.bacia.eixo,perto=A===P;
 const casas=casario(A);
 if(perto)o.casas=casas;
 let orcamento=14;
 for(const p of casas){
   if(orcamento>0&&(p.via===0||p.n%3===1)){p.especial=true;orcamento--}
   const {w,h,d,piso,X,Z,t,k,n}=p,c=A.corr[p.via];
   const base=piso-o.y;
   F.em(X,0,Z,0,t-o.t);
   patamar(F,{w:5.751,d:5.291},base);
   soleira(F,p,c,base);
   F.em(0,base,0);
   if(perto){
     const casa=['vigia','estagem','cristal','guia'][k];
     if(B.MARCOS.x20_casas&&p.especial&&modelosAtivos.includes(casa))B.MARCOS.x20_casas(F,{k:casa,lado:p.v*(p.n%3===1?-1:1)});
     else morada(F,n,w,h,d,k);
     for(const v of D){
       bloco(F,basalto,v*2.527,-base*.501-.058,2.597,.387,base-.124,.263);
       bloco(F,bronze,v*2.527,-.232,2.581,.443,.162,.372);
       if(base>1.45)pau(F,'39556d',[v*1.307,-.271,2.606],[v*2.445,-base*.83,2.608],.111,5);
     }
   }else{
     casaDistante(F,w,d,h,k,true);
   }
   F.sai().sai();
 }
}
const modelosAtivos=['vigia','estagem','cristal','guia'];
// Eixo de serviço entre as escadas do anel e as entradas de cada ato.
function transito(a,b){
 const s=a.salas.at(-1),q=b.salas[0];
 const [x,z]=sobre(a.bacia.eixo,s.saida.x,s.saida.z),[u,v]=sobre(b.bacia.eixo,q.cx,q.cz);
 const dx=x+18.226,du=u-q.R-14.221;
 const l=a.altura(s.saida.x,s.saida.z)-a.bacia.nivel,r=q.y-b.bacia.nivel;
 return [[x,z,l],[dx,z,l],[mist(dx,du,.433),mist(z,v,.28),mist(l,r,.456)],[du,v,r],[u-q.R*.693,v,r]];
}
// Esplanadas octogonais esculpidas em torno do caminho de abastecimento.
// A via de serviço pode dobrar em qualquer semente. O cais termina antes dela.
function concelho(atos){
 const R=new Sorte(1872),vedados=[],vias=[],quadras=[],cais=[];
 const ret=(x,z,l,h)=>({x,z,l,h}),dist=(p,q)=>max(abs(p.x-q.x)-p.l-q.l,abs(p.z-q.z)-p.h-q.h);
 function reserva(pts){
   const u=pts.map(p=>p[0]),v=pts.map(p=>p[1]);
   vedados.push(ret((min(...u)+max(...u))*.5,(min(...v)+max(...v))*.5,(max(...u)-min(...u))*.5+1.798,(max(...v)-min(...v))*.5+1.798));
 }
 for(const A of atos){
   const o=A.bacia.eixo;
   const borda=p=>reserva(p.map(([x,z])=>sobre(o,x,z)));
   for(const f of A.formas)borda(f.pts);
   for(const p of A.bacia.lotes)borda(poligono(p));
   for(const p of casario(A))borda(poligono(p,6.21,6.82));
   if(!A.andar)borda(poligono(A.bacia.ponta));
   if(A.andar<2){
     const link=transito(A,atos[A.andar+1]);
     for(let j=1;j<link.length;j++){
       const [x,z]=link[j-1],[u,v]=link[j];
       const n=ceil(hypot(u-x,v-z)/5.21);
       for(let i=0;i<=n;i++)vias.push(ret(mist(x,u,i/n),mist(z,v,i/n),6.532,6.532));
     }
   }
 }
 for(const [x,d] of [[351,-1],[405,1],[765,-1],[756,1],[1021.5,1],[936,-1]]){
   const z=d*124.13,emb=ret(x,z,15.11,8.037);
   if(vedados.concat(vias).some(q=>dist(emb,q)<1.1))continue;
   let fim=11;
   for(const q of [...vedados,...vias])if(abs(q.x-x)<q.l+3.83)fim=max(fim,q.z*d+q.h+1.47);
   fim=min(ceil((fim+11.68)/4.5)*4.5,112.5);
   fim=max(54,fim);
   vedados.push(emb,ret(x,d*(124.13+fim)/2,3.93,(124.13-fim)/2));
   cais.push({x,z,d,fim,vao:124.13-fim});
 }
 // Vãos largos alternados com grupos mais fechados deixam legível o fio nos dois lados.
 const limites=vedados.concat(vias);
 for(let z of [-98,98,-44,44,0]){
   for(let x=R.entre(118,167);x<1124;x+=R.entre(57,79)){
     const l=R.entre(20.31,21.364),q=ret(round(x/4.5)*4.5,round((z+R.entre(-3,3))/4.5)*4.5,22.51,l);
     if(abs(q.z)+l>larguraX(q.x-q.l)-15.96||vedados.some(p=>dist(p,q)<.92)||vias.some(p=>dist(p,q)<.55))continue;
     const mina=x>487&&x<734,r=R.n(),desnivel=R.entre(.534,1.219);
     const tipo=mina?'mina':r<.173?'feira':r<.331?'vigia':r<.51?'pátio':r<.726?'armazém':'moradas';
     const casas=[];
     for(const v of D){
       const n=(tipo==='mina'&&v===1)||(tipo==='vigia'&&v===-1)||(tipo==='armazém'&&v===-1)||R.n()<.216?1:2;
       for(let i=0;i<n;i++){
         const w=n===1?R.entre(10.521,14.516):R.entre(6.234,9.173),d=R.entre(5.467,7.228);
         const x0=n===1?0:(i?1:-1)*6.651,z0=R.entre(9.86,10.818);
         const t=atan2(-x0*.323,-z0*v);
         const cargo=(tipo==='feira'||tipo==='armazém'||tipo==='mina')&&v===1;
         const k=tipo==='vigia'&&v===-1?'torre':tipo==='mina'&&v===1?'corte':cargo&&i===0?'carga':n===1?'galpão':'casa';
         casas.push({x:x0,z:v*z0,w,d,t,k,h:R.entre(4.364,7.757)+(n===1?2.506:0),c:floor(R.n()*5)});
       }
     }
     const quadra={...q,tipo,desnivel,casas};
     quadras.push(quadra);vedados.push(quadra);
   }
 }
 // Uma curva da primeira rua pode separar um trecho do bico. Só aceitamos
 // terreno com passagem à guarda. Procuramos o lote vizinho mais próximo
 // para as mesmas casas antes de montar o rodapé de qualquer uma delas.
 const rede={quadras,cais,limites};
 let teste=trilhas(rede);
 if(teste.bairros>2)for(const q of teste.isoladas){
   const antigo=q.x,comeca=q.z;
   let ligado=false;
   for(let i=1;i<=222&&!ligado;i++)for(const delta of [0,49.5,-49.5,99,-99]){
     const x=antigo+4.5*i,z=comeca+delta;
     if(x>1116||abs(z)+q.h>larguraX(x-q.l)-15.96)continue;
     const alvo={...q,x,z};
     if(vedados.some(p=>p!==q&&dist(p,alvo)<1.64)||vias.some(p=>dist(p,alvo)<.72))continue;
     Object.assign(q,{x,z});const novo=trilhas(rede);
     if(novo.bairros<teste.bairros){ligado=true;teste=novo;break}
     Object.assign(q,{x:antigo,z:comeca});
   }
 }
 rede.implantacao=teste;
 return rede;
}
function casaDistante(F,w,d,h,k,perto=false){
 const u=w/2,v=d/2,t=perto?2.13:1.876+w*.132;
 const muros=['99856a','b8b6a5','b79470','7192a8','aeb7b3'],telhas=['542e26','874633','633a39','29455a','34505d'];
 bloco(F,muros[k],0,h*.5-.182,0,w,h+.305,d);
 for(const s of D){
   const z=s*v;
   const a=[-u,h-.041,z],b=[u,h-.041,z],c=[0,h+t,z];
   F.cor(muros[k]).tri(...(s>0?[a,b,c]:[b,a,c]));
   const V=v+.406,U=s*(u+.366);
   painel(F,telhas[k],[U,h-.241,-V],[U,h-.241,V],[0,h+t+.049,V],[0,h+t+.049,-V],-s);
   bloco(F,ferro,s*(u-.131),h*.478,0,.306,h-.054,d+.163);
   bloco(F,k===3?sinal:marfim,s*u,1.926,-.261,.089,1.338,d*.44,.547);
   bloco(F,friso(k),0,h-.329,z,w+.239,.304,.245);
   bloco(F,k===3?sinal:marfim,0,h+.482,z,.956,1.245,.176,.557);
   for(const j of D)bloco(F,k===3?sinal:marfim,j*w*.317,1.781,z,.789,1.172,.151,.53);
   if(h>5.27)bloco(F,marfim,0,h-1.37,z,.44*w,.835,.19,.467);
 }
 bloco(F,madeira,0,1.342,v,w*.273,2.742,.348);
 bloco(F,neve,0,h+t+.063,0,.416,.293,d+.867);
 if(!perto&&k%2===0){
   bloco(F,basalto,w*.198,h+t-.518,-.661,.961,3.137,.955);
   bloco(F,aco,w*.198,h+t+1.092,-.661,1.177,.373,1.19);
 }
 function friso(k){return k>2?'25475c':'633c31'}
}
function abrigo(F,c){
 const {w,d,h}=c,H=h*.69;
 for(const u of D)for(const v of D){
   const x=(w/2-.46)*u,z=(d/2-.44)*v;
   bloco(F,madeira,x,H*.5-.013,z,.38,H+.34,.374);
   pau(F,pinho,[x,H-1.7,z],[x-u*1.376,H,z],.186,4);
 }
 bloco(F,'613929',0,H,0,w+.36,.52,d+.24);
 bloco(F,neve,0,H+.254,0,w+.453,.149,d+.387);
 bloco(F,pinho,0,H*.5,-d*.5+.223,w,H+.063,.216);
 for(const v of D)caixa(F,v*w*.223,0,-.55,1.381);
 bloco(F,ferro,0,H-.675,d*.5,.318,1.144,.26);
 bloco(F,marfim,0,H-1.213,d*.5,.514,.599,.543,.627);
}
function torre(F){
 F.cor('69859c').lofa([[-.1,4.48],[1.703,4.214],[2,3.93],[12,3.325],[13.11,3.746]],8);
 F.cor('f3d494',.148,.36).lofa([[12.71,3.59],[14.06,3.77]],8);
 F.cor('2b495e').lofa([[13.989,4.443],[20.822,.095]],8);
 for(let i=0;i<8;i++){
   F.em(0,0,0,0,TAU*i/8);
   bloco(F,ferro,0,13.493,3.709,.36,1.781,.485);
   bloco(F,marfim,0,6.15,3.737,.47,1.819,.159,.552);
   F.sai();
 }
 bloco(F,basalto,0,1.863,4.109,2.43,3.813,1.156);
 bloco(F,madeira,0,1.654,4.633,1.858,3.395,.216);
}
// O pavimento de cada bairro nasce na rua da soleira. A expansão para a rua
// seguinte usa apenas o dorso plano e contorna salas, pilares, guinchos e escadas.
function trilhas({quadras,cais,limites}){
 const N=256,n=N*61,passo=4.5;
 const ocupado=new Uint8Array(n),anel=new Int16Array(n),caminhos=[],terminais=[];
 const m=(x,z)=>round(x/passo)+(round(z/passo)+30)*N;
 const X=i=>(i%N)*passo,Z=i=>(floor(i/N)-30)*passo;
 for(let i=0;i<n;i++)if(X(i)>1148||abs(Z(i))+2.26>larguraX(X(i)-2.26)-12.83)ocupado[i]=1;
 for(const q of limites){
   const l=q.l+2.234,h=q.h+2.234;
   for(let j=ceil((q.z-h)/passo);j<=floor((q.z+h)/passo);j++){
     for(let i=ceil((q.x-l)/passo);i<=floor((q.x+l)/passo);i++)ocupado[i+(j+30)*N]=1;
   }
 }
 for(const q of quadras){
   const i=m(q.x,q.z);
   for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(dz)ocupado[i+dx+dz*N]=1;
   for(let j=i-5;j<=i+5;j++)ocupado[j]=0;
   terminais.push({i,largura:4});
 }
 for(const p of cais){
   const i=m(p.x,p.fim*p.d);
   if(abs(Z(i))+2.31<larguraX(X(i)-2.31)-13){
     ocupado[i-1]=ocupado[i]=ocupado[i+1]=0;
     terminais.push({i,largura:1});
   }
 }
 for(const d of D)terminais.push({i:m(1147.5,d*67.5),largura:0});
 const queue=new Int32Array(n),visitado=new Int16Array(n),prev=new Uint16Array(n);
 const passos=[1,-1,N,-N],unidades=new Set();
 let j=0;
 for(const p of terminais.sort((a,b)=>X(a.i)-X(b.i))){
   let a=0,b=0,oi=0;
   j++;
   for(let i=p.i-p.largura;i<=p.i+p.largura;i++){
     queue[b++]=i;visitado[i]=j;prev[i]=0;
     if(anel[i])oi=i;
   }
   while(a<b&&!oi&&j>1){
     const u=queue[a++],dir=u-prev[u];
     for(let e=-1;e<4;e++){
       const v=e<0?dir:passos[e];if(!prev[u]&&e<0)continue;
       const i=u+v;
       if(ocupado[i]||visitado[i]===j)continue;
       prev[i]=u;visitado[i]=j;
       queue[b++]=i;
       if(anel[i]){oi=i;break}
     }
   }
   let zona=anel[oi]||j;
   if(!oi)unidades.add(zona);
   for(let i=p.i-p.largura;i<=p.i+p.largura;i++)anel[i]=zona;
   for(let i=oi;prev[i];i=prev[i])anel[i]=zona;
 }
 for(let i=N;i<n-N;i++){
   if(!anel[i])continue;
   const a=i;
   while(anel[i+1])i++;
   caminhos.push([X(a)-passo/2,X(i)+passo/2,Z(i)]);
 }
 const guardas=D.map(d=>anel[m(1147.5,67.5*d)]);
 const isoladas=quadras.filter(q=>!guardas.includes(anel[m(q.x,q.z)]));
 return {caminhos,bairros:unidades.size,isoladas};
}
function patio(F,q){
 F.em(q.x,0,q.z);
 for(const c of q.casas){
   const h=q.desnivel+(c.z<0?.27:0);
   F.em(c.x,0,c.z,0,c.t);
   // Cada abrigo assenta sobre o rodapé correspondente ao próprio contorno.
   const w=c.k==='torre'?10.324:c.w+1.32,d=c.k==='torre'?10.263:c.d+1.47;
   bloco(F,'527188',0,h*.5-.125,0,w-.17,h+.183,d-.162);
   bloco(F,'9dbfce',0,h-.153,0,w,.306,d);
   const n=ceil(h/.173),trecho=(abs(c.z)-1.737)/abs(cos(c.t))-d/2;
   for(let i=0;i<n;i++){
     const b=.076+(h-.076)*(1-(i+1)/n),p=trecho/n;
     bloco(F,i%2?'608b9d':'7494a3',0,b/2-.027,d/2+(i+.5)*p,3.751,b+.054,p+.013);
   }
   F.em(0,h,0);
   if(c.k==='torre')torre(F);
   else if(c.k==='carga')abrigo(F,c);
   else if(c.k==='corte'){
     for(let j=-2;j<=2;j++){
       F.em(j*2.163,0,-1,0,j*.56,-j*.145);
       F.cor(j%2?'3b5675':'68819a').lofa([[-.208,2.222],[3.87,1.951],[5.36+(2-abs(j))*3.3,.043]],6);
       F.sai();
     }
     for(const v of D){
       bloco(F,pinho,v*4.337,2.41,1.12,.583,4.971,.637);
       bloco(F,sinal,v*4.337,4.158,1.57,.535,.847,.497,.679);
     }
     bloco(F,madeira,0,4.933,1.128,10.168,.714,.958);
     bloco(F,'143044',0,2.282,1.176,8.266,4.613,.241);
     for(const v of D)bloco(F,aco,v*.916,.057,2.413,.224,.193,2.503);
   }else casaDistante(F,c.w,c.d,c.h,c.c);
   F.sai().sai();
 }
 for(const v of D){
   const x=v*(q.h-2.752);
   const z=v*3.293;
   bloco(F,'425c71',x,.281,z,1.35,.613,1.278);
   bloco(F,ferro,x,2.274,z,.411,3.603,.391);
   bloco(F,sinal,x,4.349,z,.69,1.074,.69,.664);
   bloco(F,ferro,x,4.958,z,.862,.223,.802);
 }
 if(q.tipo==='pátio'){
   F.em(15.23,0,7.834);
   F.cor('344558').lofa([[-.1,1.476],[.796,1.212],[1.642,1.917]],8);
   F.cor('ff8737',0,1.423).lofa([[1.621,1.674],[3.783,.79],[4.688,.037]],7);
   F.sai();
 }
 F.sai();
}
function povoar(cen,F,atos){
 const rede=concelho(atos),{quadras,cais}=rede,P=cen.P;
 const {caminhos,bairros}=rede.implantacao;
 P.bacia.eixo.vila={quadras:quadras.length,casas:quadras.reduce((n,q)=>n+q.casas.length,0),cais,bairros,ruas:caminhos.length};
 const vel=F.va;F.va=0;
 for(const [x,u,z] of caminhos)bloco(F,'538ba4',(x+u)/2,.003,z,u-x,.086,4.5);
 F.va=vel;
 for(const d of D){
   // As faixas claras sobem 11,5 cm na união entre lâmina e travessa.
   bloco(F,'538ba4',1151.83,.008,d*67.5,4.16,.119,4.497);
   bloco(F,'4d899f',1165.001,.118,d*67.5,22.446,.118,4.495);
   bloco(F,'4d899f',1176,.103,d*167,4.52,.103,198.56);
   for(const v of D)for(let i=0;i<19;i++){
      const z=d*(38.82+12.223*i),x=1176+v*19.75;
      bloco(F,ferro,x,.426,z,2.018,.724,2.032);
      bloco(F,basalto,x,2.277,z,1.017,3.661,1.044);
      bloco(F,bronze,x,3.827,z,1.348,.46,1.329);
      bloco(F,brilhoGelo,x,4.626,z,1.147,1.386,1.153,.747);
      bloco(F,ferro,x,5.347,z,1.44,.267,1.407);
      if(i)pau(F,'447396',[x,2.144,z],[x,2.144,z-d*12.223],.254,5);
   }
 }
 for(const q of quadras)patio(F,q);
 for(const p of cais)guinchos(cen,F,p);
}
function guinchos(cen,F,p){
 const o=cen.P.bacia.eixo;
 const {x,z,d,vao}=p;
 F.em(x,0,z,0,d===1?0:PI);
 bloco(F,'7ea1b7',0,.531,0,29.41,1.139,15.142);
 bloco(F,ferro,0,.965,0,29.79,.44,15.678);
 const via=vao-6.476;
 bloco(F,pinho,0,1.202,-via*.5,6.432,.214,via);
 bloco(F,'638698',0,.54,-via*.5,5.791,1.227,via-.046);
 for(let i=0;i<10;i++){
   const h=1.309*(1-(i+.52)/10);
   bloco(F,i%2?madeira:pinho,0,h*.5-.043,-via-.441*(i+.5),5.984,h+.086,.446);
 }
 for(const l of D){
   bloco(F,'7398a6',l*2.768,.509,-via*.5,.644,1.261,via-.009);
   bloco(F,ferro,l*2.734,1.396,-via*.5,.196,.21,via-.059);
 }
 for(const v of D){
   const X=7.446*v;
   for(const u of D){
      const b=X+u*3.154;
      bloco(F,ferro,b,7.889,1.031,.616,14.238,.815);
      bloco(F,'694130',b,15.111,9.104,.54,.882,30.75);
      pau(F,aco,[b,4.355,1.031],[b,14.913,16.65],.371,5);
      pau(F,madeira,[b,1.027,-6.94],[b,11.413,1.013],.422,6);
   }
   for(const z of [1.03,23.771]){
      pau(F,cobre,[X-3.447,15.144,z],[X+3.447,15.144,z],.651,8);
      pau(F,ferro,[X-1.038,15.144,z],[X+1.038,15.144,z],1.274,10);
   }
   pau(F,linho,[X,16.384,1.031],[X,16.384,23.771],.125,6);
   pau(F,linho,[X,16.344,1.031],[X,3.17,-4.739],.126,6);
   pau(F,madeira,[X-2.425,3.17,-4.739],[X+2.425,3.17,-4.739],1.87,12);
   for(const u of D)bloco(F,ferro,X+u*2.34,2.23,-4.689,.497,2.436,1.269);
   const C=new Forma(66),H=new Forma(57);
   bloco(C,'825939',0,.112,0,3.742,.317,3.572);
   for(const l of D){
     bloco(C,pinho,l*1.781,.714,0,.241,1.278,3.653);
     bloco(C,madeira,0,.721,l*1.736,3.703,1.278,.238);
     for(const u of D)pau(C,linho,[l*1.684,1.224,u*1.689],[0,3.971,0],.083,5);
   }
   bloco(C,bronze,0,1.344,0,3.986,.236,3.841);
   pau(H,linho,[0,-1,0],[0,0,0],.141,6);
   const topo=[x+d*X,15.29,z+24.963*d],cesto=movel(cen,o,topo,C,'Cesto do Eco',d===1?0:PI),cabo=movel(cen,o,topo,H,'Guincho do Eco');
   cen.movimentos.push(t=>{
     const r=11.73+23.31*(1+v*sin(t*.324+x));
     cabo.scale.y=r;
     cesto.position.y=cabo.position.y-r-3.926;
   });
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

function sinais(cen){if(cen.P.andar===2)despertar(cen)}

function baciaGelo(cen){
 const F=new Forma(683),P=cen.P,b=P.bacia,o=b.eixo,R=new Sorte(24554);
 F.em(o.x,b.nivel-164,o.z,0,o.t);
 bloco(F,'688aa5',610,-1.67,5,9200,3.26,9200,.277);


 function pico(x,z,w,h,v,i){
   F.em(x,0,z,0,R.entre(-.615,.597));
   const cortes=['455970','4b6986','6683a4','3f5976','6e8ba0'];
   const manto=['a8c3d8','e5f5ff','c9e0f3','7195ae'];
   const dx=R.entre(-.722,.792)*w,dz=R.entre(-.271,.42)*w;
   const n=7,geada=R.entre(.42,.78);
   const V=Array.from({length:n},(_,k)=>{
      const t=k*TAU/n;
      return [cos(t)*R.entre(.79,1.172),sin(t)*R.entre(.653,1.147),geada+R.entre(-.172,.168),R.entre(.93,1.13)];
   });
   let a;
   for(let j=0;j<4;j++){
     const p=V.map(([u,v,g,c],k)=>{
       const b=[-.24,g*.72,g,1][j],f=[1.371,1-b*.873,1-b,.091][j];
       return [dx*b+w*u*f,b*h*(j===3?c:1),dz*b+w*v*f];
     });
     if(a)for(let k=0;k<n;k++){
       const l=(k+1)%n,pal=j===3&&k%5!==i%5?manto:cortes;
       F.cor(pal[(k+2*j+i)%pal.length]).tri(a[k],p[k],p[l]);
       const cor=j===2&&k%3===1&&i%4!==1?manto[(i+j)%4]:j===3&&k%3===2?cortes[(k+i)%5]:pal[(k+3*j+i)%pal.length];
       F.cor(cor).tri(a[k],p[l],a[l]);
     }
     a=p;
   }
   for(let j=2;j<n;j++)F.cor(manto[(i+j)%4]).tri(a[0],a[j],a[j-1]);
   F.sai();
 }
 for(let i=0;i<46;i++){
   const x=-282+45.98*i,z=R.entre(-623,-439),w=R.entre(115,185);
   const h=149+127*(.5+.5*cos(x*.052))+36*R.n();
   pico(x,z,w,h,1,i);
 }
 for(const v of D)for(let i=0;i<11;i++){
   const x=v<0?-396:1794,z=-416+i*92;
   pico(x,z,R.entre(62,110),R.entre(142,296),v,i);
 }
 for(let i=0;i<25;i++)pico(-313+i*87,697,R.entre(137,202),R.entre(157,349),1,i);
 F.sai();
 const m=L.ancora(cen,F);m.castShadow=false;
}
// A cópia de Lia e a passagem escondida no risco da estrada.
// As duas pranchas usam a mesma escala e os mesmos marcos de referência.
function carta(F,original=false){
 const papel=original?'cfdcc4':'ffe2af',rota=original?'225078':'b94733';
 bloco(F,'684536',0,.015,0,1.922,.091,1.138);
 bloco(F,papel,0,.063,0,1.798,.034,1.086,.159);
 for(const d of D){
   pau(F,'cc9358',[d*.871,.102,-.532],[d*.871,.102,.531],.079,8);
   for(const q of D)pau(F,cobre,[d*.871,.103,.452*q],[d*.871,.103,.586*q],.089,7);
 }
 const montes=[[-.58,-.273],[-.4,-.322],[-.257,-.274],[.383,.218],[.528,.203],[.638,.28]];
 for(const [x,z] of montes)F.cor('6c8582').tri([x-.105,.092,z+.054],[x,.092,z-.129],[x+.097,.092,z+.053]);
 const pt=original?[[-.651,.314],[-.382,.194],[-.17,.211],[.112,-.249],[.549,-.363]]:[
  [-.651,.314],[-.382,.194],[-.15,.162],[.224,-.182],[.456,-.091],[.28,.04]];
 for(let i=1;i<pt.length;i++){
   const q=([x,z])=>[x,.096,z];
   pau(F,rota,q(pt[i-1]),q(pt[i]),.021,5);
 }
 for(const v of D)pau(F,'9e3427',[pt.at(-1)[0]+.066*v,.117,pt.at(-1)[1]-.073],
  [pt.at(-1)[0]-.066*v,.117,pt.at(-1)[1]+.069],.017,5);
 F.em(-.652,.092,.312);
 F.cor('a82d19',.28,.067).lofa([[-.013,.119],[.032,.113]],9);
 F.cor('efbc6c',.37).lofa([[.019,.053],[.047,.032]],6);
 F.sai();
}
function suporteCarta(F,x,y,z,k,t){
 F.em(x,y,z,0,0,0,k);
 const a=.532*cos(t),b=.532*sin(t);
 bloco(F,madeira,0,.043,0,1.733,.145,a*1.82);
 for(const v of D)bloco(F,madeira,v*.686,b,-a*.787,.081,2*b,.079);
 F.em(0,b+.089,0,t);
 carta(F,k>1);
 F.sai().sai();
}
function raposa(F,x,z,s){
 // Quatro patas, ventre estreito, focinho negro e a cauda de inverno com ponta de neve.
 F.em(x,0,z,0,s===1?.231:PI-.185,0,s===1?1:.903);
 const claro='e0eaf3',prata='a8c3d4',frio='7497b0',pe='32465d';
 for(const i of D)for(const j of D){
   const a=i*.227+.027*j,b=j*.104;
   bloco(F,prata,a,.203,b,.104,.374,.109);
   bloco(F,pe,a+.024,.052,b,.145,.123,.113);
 }
 volume(F,claro,-.027,.391,0,.371,.211,.18);
 volume(F,neve,.207,.464,0,.189,.245,.155);
 F.em(.341,.623,.031,0,s===1?-.345:.263,-.105);
 volume(F,claro,0,0,0,.217,.214,.204);
 for(const i of D){
   F.em(-.061,.104,i*.136,i*.323);
   F.cor(prata).lofa([[0,.103,.083],[.253,.019,.018,-.046,.012]],4);
   F.cor('b97972').tri([.081,.016,.057],[.081,.016,-.057],[-.019,.21,.011]);
   F.sai();
   bloco(F,breu,.167,.032,.126*i,.048,.055,.052);
   bloco(F,brilhoGelo,.19,.042,.136*i,.011,.021,.019,.27);
 }
 volume(F,'f8faff',.181,-.038,0,.148,.09,.112);
 volume(F,breu,.308,-.024,0,.041,.039,.058);
 F.sai();
 const t=[[-.227,.361,-.028],[-.39,.317,.002],[-.535,.266,.093],[-.638,.351,.175],[-.744,.487,.208]];
 F.cor(prata).curva(t,[.092,.138,.162,.149,.091],7);
 F.cor(claro).curva([t[3],t[4],[-.794,.644,.194]],[.151,.114,.009],7);
 F.sai();
}
function cartografia(cen,F,p){
 suporteCarta(F,0,1.06,1.35,.914,.734);
 for(const [i,[x,y,z]] of p.bolsas.entries()){
   const d=i?1:-1;
   raposa(F,x,z,d);
   for(let j=0;j<6;j++){
     const w=x-d*(.597+j*.251),l=z+(j%2?.079:-.078)+j*.18;
     F.em(w,.002,l,0,-d*.718);
     F.cor('506c84').lofa([[-.006,.062,.086],[.008,.039,.068]],5);
     for(const m of [-1,0,1])bloco(F,'506c84',m*.041,.004,-.092+abs(m)*.013,.026,.011,.031);
     F.sai();
   }
 }
 cen.sinais.mesa={cartas:noLote(p,p.cartas),raposas:p.bolsas.map(u=>noLote(p,u))};
}
function veio(F,x,y,z,h,r,g,c){
 F.em(x,y,z,0,sin(x*37+z),g);
 F.cor(c,.267,.223).lofa([[-r*.56,.82*r],[r*.12,r],[h*.74,r*.86],[h,r*.032,r*.039,r*.12,.03]],5);
 F.sai();
}
function picareta(F,k){
 F.em(0,0,0,0,0,0,k);
 pau(F,pinho,[0,0,0],[0,1.773,0],.084,7);
 pau(F,ferro,[0,.067,0],[0,.474,0],.099,7);
 for(const i of [0,1,2])pau(F,cobre,[0,.107*i+.119,0],[0,.107*i+.154,0],.11,7);
 F.cor(aco,.471).curva([[-.902,1.322,0],[-.559,1.537,0],[0,1.607,0],[.51,1.566,0],[.89,1.386,0]],[.018,.129,.126,.09,.018],6);
 bloco(F,ferro,0,1.611,0,.397,.352,.307);
 bloco(F,bronze,0,1.589,.135,.168,.18,.077);
 F.sai();
}
function pedreira(cen,F,p){
 const R=new Sorte(345188);
 // Duas paredes de rocha com um rebaixo para a galeria de extração.
 for(const d of D){
   for(let j=0;j<7;j++){
     const x=2.716+1.021*j,h=R.entre(3.853,6.744)*(1-.047*j);
     F.em(x*d,0,-3.748,0,j*.626);
     F.cor(j%2?'37546a':'30455b').lofa([[-.217,1.049,1.256],[2.142,1.046,1.08],[h,.834,.811],[h+.818,.352,.152]],6);
     F.sai();
     if(j%2)veio(F,x*d,h-.676,-3.65,R.entre(1.306,3.44),.527,-.277*d,'6bbade');
   }
   for(let j=0;j<11;j++){
     const z=-1.773+j*.498,x=R.entre(6.487,8.794)*d;
     veio(F,x,0,z,R.entre(.662,3.482),.467,-d*.371,j%3?'518eb0':'74c9db');
   }
   bloco(F,madeira,d*2.197,2.016,-2.488,.506,4.331,.696);
   bloco(F,aco,d*2.197,.478,-2.488,.564,1.013,.731);
   pau(F,pinho,[d*2.214,2.292,-2.256],[d*.862,4.222,-2.256],.196,5);
   lampiao(F,d*1.821,2.753,-2.011,1.312,sinal);
   pau(F,ferro,[d*2.24,3.476,-2.347],[d*1.821,3.169,-2.011],.074,6);
   for(const j of [-1,1]){
     bloco(F,basalto,5.28*d,.513,2.82*j+.228,.494,1.174,.488);
     bloco(F,cobre,5.28*d,1.077,2.82*j+.228,.617,.211,.603);
   }
   for(const j of [-1,1]){
     const x=d*(3.087+j*1.418);
     bloco(F,madeira,x,-.208,.233,.315,.503,5.827);
   }
   for(let j=0;j<14;j++)bloco(F,j%3?pinho:ocre,3.141*d,.071,-2.229+j*.399,3.446,.193,.383);
   for(const k of [-1,1])bloco(F,aco,d*3.141+k*.702,.194,.364,.213,.134,5.596);
   for(const j of [0,1,2]){
     const z=j*2.82-2.592;
     if(j===1)bloco(F,madeira,5.224*d,.221,z,.355,1.817,.347);
     if(j) cabo(F,[d*5.237,.974,z-2.82],[d*5.237,.974,z],.145,.06,linho);
   }
 }
 bloco(F,'102033',0,2.167,-4.676,5.678,4.512,.76);
 bloco(F,madeira,0,4.307,-2.516,6.744,.572,.838);
 bloco(F,pinho,0,4.679,-2.551,6.247,.225,.878);
 bloco(F,'384e64',0,4.843,-3.766,6.796,1.393,2.346);
 for(let j=-3;j<=3;j++){
   const h=2.163+(3-abs(j))*.472;
   veio(F,j*.891,5.354,-3.627,h,.605,-.153*j,j%2?'488aba':'62c9d7');
 }
 for(let i=-3;i<=3;i++){
   bloco(F,'4f8098',i*.572,2.006,-3.723,.152,4.182,.207);
   bloco(F,'32618a',0,2.097+i*.585,-3.842,4.5,.138,.196);
 }
 for(let j=0;j<5;j++){
   const z=-1.641+j*.944;
   bloco(F,j%2?'2f6e8a':'24648c',0,-.612,z,11.583,.125,.951,.148,.339);
   for(let i=0;i<4;i++){
     const x=R.entre(-1.094,.604);
     pau(F,'98eaff',[x,-.554,z],[x+.487,-.553,z-.118],.019,5,.293);
   }
 }
 for(let j=0;j<14;j++){
   const x=R.entre(-1.06,1.027),z=R.entre(-1.709,1.794);
   veio(F,x,-.637,z,R.entre(.868,2.177),R.entre(.169,.429),-x*.273,j%2?'4faadd':'89dbee');
 }
 for(const v of D){
   bloco(F,'25465b',v*4.421,.176,3.557,2.148,.428,1.632);
   bloco(F,'7291a4',v*4.421,.444,3.557,2.288,.18,1.674);
   for(let j=0;j<4;j++)veio(F,v*(3.881+j*.368),.533,3.457,.754+.177*sin(j*3.1),.237,v*.286,vidroNorte);
 }
 // Batida do redutor. A haste fica presa ao eixo do cavalete.
 const origem=[4.915,1.548,3.383],H=new Forma(644);
 for(const v of D){
   bloco(F,madeira,5.094,1.092,3.383+v*.32,.292,1.23,.143);
   pau(F,aco,[5.102,1.511,3.383+v*.352],[4.915,1.548,3.383],.112,6);
 }
 picareta(H,.861);
 const pic=movel(cen,p,origem,H,'Picareta do açude');
 cen.movimentos.push(t=>{pic.rotation.z=1.056+.295*(1+cos(t*4.333))});
 const besouros=[];
 for(let i=0;i<5;i++){
   const I=new Forma(i+791);
   volume(I,'8edfe5',0,.104,0,.144,.104,.189,.713);
   volume(I,'2f7599',0,.102,.152,.083,.073,.097);
   for(const v of D){
     for(let j=-1;j<=1;j++)pau(I,ferro,[0,.094,.09*j],[v*.216,0,.095*j],.017,4);
     pau(I,brilhoGelo,[0,.15,.149],[v*.093,.241,.278],.016,4);
   }
   const x=-2.897+i*1.426,z=4.662+.351*sin(i*.834);
   const u=movel(cen,p,[x,0,z],I,'Inseto do Cristal',.41*sin(i));
   besouros.push([x,z]);
   cen.movimentos.push(t=>{
     const recuo=(1-cos(t*4.333-i*.143))*.159;
     u.position.set(...noLote(p,[x+.193*sin(t*2.163+i),0,z+recuo]));
     u.rotation.y=p.t+.41*sin(i)+.233*sin(t*5+i);
   });
 }
 cen.sinais.fosso={nivel:p.y-.55,picareta:noLote(p,origem),besouros};
}
function voto(cen,F,p){
 const C=new Forma(682);
 C.cor('ff6b29',0,1.739).lofa([[-.248,.342],[.075,.686],[.581,.57,.52,-.038],[1.221,.215,.177,.173],[1.593,.023,.017,-.102]],8);
 for(const d of D){
   C.em(.264*d,0,.319,0,0,-.147*d);
   C.cor(d<0?'fff38f':'ffa334',0,1.717).lofa([[-.14,.283],[.176,.323],[.428,.263,.219,-.072],[1.077,.016,.014,.117]],6);
   C.sai();
 }
 const fogo=movel(cen,p,p.chama,C,'Chama Skjoldr');
 cen.movimentos.push(t=>{fogo.scale.y=.895+.092*sin(7.181*t)+.04*sin(16.313*t);fogo.rotation.y=p.t+.573*t});
 const [x,y,z]=p.mapa;
 const a=.497;
 suporteCarta(F,x-.378,y,z,1.262,a);
 // A prancha ficou presa sob uma camada inclinada. A lâmina de gelo
 // repousa na mesma inclinação, sem tocar nas letras nem no lacre.
 const H=new T.BoxGeometry(2.678,.148,1.654),M=new T.MeshStandardMaterial({
   color:0x67caff,roughness:.276,metalness:.094,transparent:true,opacity:.337,depthWrite:false
 });
 const camada=new T.Mesh(H,M);
 const b=1.262*(.089+.532*sin(a)),g=.327;
 const topo=[x-.378,y+b+g*cos(a),z+g*sin(a)];
 camada.position.set(...noLote(p,topo));camada.rotation.order='YXZ';camada.rotation.set(a,p.t,0);
 camada.name='Sob o gelo';cen.g.add(camada);
 F.em(...topo,a);
 for(const s of D){
   bloco(F,vidroNorte,s*1.286,-.093,0,.131,.348,1.672,.278);
   bloco(F,'6bb7d8',0,-.132,s*.789,2.621,.334,.117,.123);
 }
 F.cor('e7fcff',.18,.613).curva([[1.311,.073,.396],[.876,.078,.264],[.671,.076,.003],[.271,.076,-.16],[.153,.076,-.327]],[.031,.022,.014,.011,.004],5);
 F.sai();
 const G=new Forma(348);
 pau(G,pinho,[0,0,0],[.644,-1.674,0],.089,7);
 pau(G,ferro,[0,.049,0],[.183,-.491,0],.108,7);
 for(let j=0;j<3;j++)pau(G,cobre,[.031+j*.054,-.09-j*.14,0],[.046+j*.054,-.132-j*.14,0],.118,6);
 G.cor('b4c9cf',.477).curva([[-.345,-2.068,0],[.066,-1.736,0],[.647,-1.623,0],[1.115,-1.661,0],[1.344,-1.763,0]],[.014,.113,.17,.112,.028],6);
 bloco(G,ferro,.611,-1.588,0,.397,.316,.322);
 bloco(G,cobre,.611,-1.588,.16,.147,.153,.089);
 const pivo=[x+.689,y+2.443,z+.64];
 bloco(F,ferro,x+1.771,y+.166,z-.192,.415,.413,.518);
 bloco(F,madeira,x+1.771,y+1.331,z-.192,.171,2.458,.212);
 pau(F,pinho,[x+1.771,y+1.488,z-.192],[x+.769,y+2.422,z-.192],.105,5);
 bloco(F,madeira,x+1.218,y+2.443,z-.192,1.475,.185,.173);
 pau(F,bronze,[x+.689,y+2.443,z-.239],[x+.689,y+2.443,z+.794],.138,8);
 const ferramenta=movel(cen,p,pivo,G,'Haste do Velino');
 // O golpe atinge a cobertura junto ao canto direito da carta.
 const cav=cen.sinais.voto={fogo:noLote(p,p.chama),mapa:noLote(p,p.mapa),picareta:noLote(p,pivo)};
 cen.movimentos.push(t=>{
   const r=ritmo(cen,t);
   ferramenta.rotation.z=-.187+.873*(1-lim((r-.271)/.493,0,1)**2)+.041*sin(r*39)*Math.exp(-max(0,r-.8)*2.11);
   cav.impacto=r>.764;
 });
}

// O relâmpago se propaga pelo contorno do cristal. O relevo do guardião
// solta-se da parede e deixa a cavidade para o início do confronto.
function ritmo(cen,t){
 if(cen.batalha?.salaAtual===4&&cen.inicioRito==null)cen.inicioRito=t;
 return cen.inicioRito==null?0:max(0,t-cen.inicioRito);
}
// A moldura abraça o cristal, com a antiga travessa inteira abaixo dela.
// A faixa entre 5 e 15 m da face frontal permanece livre para o Guardião.
function engaste(F){
 const plano=(x,y,z,q)=>[[-x+q,y,z],[x-q,y,z],[x,y,z-q],[x,y,-z+q],[x-q,y,-z],[-x+q,y,-z],[-x,y,-z+q],[-x,y,z-q]];
 const fileira=(a,c)=>F.pele(a.map(p=>plano(...p)),{cores:i=>[c[i],.339,.017],t0:0,t1:0});
 const ferroAzul='162d48',fio='758da7';
 fileira([[17.225,3.521,26.79,9.851],[19.23,4.06,28.842,9.857],[19.02,4.74,28.16,9.737],
          [18.916,4.96,28.073,9.716],[16.683,5.121,25.971,10.342]],
   [ferroAzul,'35506b',cobre,'14263c']);
 fileira([[16.585,14.604,23.238,9.455],[17.991,14.736,24.876,9.953],[18.157,15.427,25.086,9.994],
          [18.185,15.71,25.101,9.987],[17.414,16.367,24.386,9.5],[16.627,16.549,23.636,9.316]],
    [ferroAzul,'283f57',cobre,'19344f',fio]);
 const a=[[16.88,16.337,23.813,9.417],[14.566,19.87,19.491,8.354],[9.44,23.456,12.981,5.021],[2.981,26.117,4.969,2.113]];
 const pal=['2a6395','133755','3f96c5','568fc3','519dbd','1e4974','28608f','4879af','225478','316eb5'];
 const faixas=a.map((p,j)=>{
    const u=plano(...p),R=[];
    for(let i=0;i<8;i++){
     const v=u[i],w=u[(i+1)%8];
     const n=i%2===0?4:2;
     for(let k=0;k<n;k++){
       const b=k/n,h=k===0?1:1+.019*((k+j)%3);
       R.push([mist(v[0],w[0],b)*h,v[1]+(k?.227*sin(j*7.221+i*3.17+k):0),mist(v[2],w[2],b)*h]);
     }
    }
    return R;
 });
 for(let j=1;j<faixas.length;j++)for(let i=0;i<24;i++){
   const k=(i+1)%24,l=faixas[j-1],u=faixas[j];
   const v=[l[i],l[k],u[k],u[i]];
   if(i%2)v.push(v.shift());
   F.cor(pal[(3*j+i*7)%10],.31,.129).tri(v[0],v[1],v[2]);
   F.cor(pal[(5*j+i*7+1)%10],.23,.112).tri(v[0],v[2],v[3]);
   if(j===3)F.cor('447bae',.318,.229).tri(u[i],u[k],[0,26.787,0]);
 }
 for(let i=0;i<24;i+=3){
   const P=faixas.map(r=>r[i]);
   F.cor(ferroAzul,.319).curva(P,[.441,.33,.181,.086],5);
 }
 for(const volta of [-1,1]){
   F.em(0,0,0,0,volta*PI*.5);
   for(const v of D){
     const U=[[15.716,4.258,17.473],[14.918,10.261,17.338],[13.663,15.155,17.759],
              [10.118,19.175,15.271],[5.269,23.281,9.91],[2.731,25.443,4.525]];
     const linha=U.map(([x,y,z])=>[v*x,y,z]);
     F.cor('18334b',.421).curva(linha,[1.249,1.087,.996,.777,.616,.253],6);
     F.cor('b88141',.458).curva(linha.map(([x,y,z],j)=>[x,y+.142*j,z+[1.052,.895,.804,.675,.477,.202][j]]),[.228,.188,.165,.157,.115,.082],5);
     for(let j=0;j<4;j++){
       const [x,y,z]=linha[j];
       F.em(x,y,z,0,0,PI/4);
       bloco(F,ferroAzul,0,0,0,1.929,1.896,2.382);
       bloco(F,cobre,0,0,1.17,1.29,1.29,.26);
       bloco(F,'a9eaf7',0,0,1.336,.769,.769,.177,.193);
       F.sai();
     }
   }
   F.em(0,15.913,17.632,0,0,PI/4);
   bloco(F,ferroAzul,0,0,0,2.347,2.347,1.671);
   bloco(F,bronze,0,0,.774,1.763,1.763,.358);
   bloco(F,'478fbd',0,0,.932,1.373,1.373,.381,.183);
   F.sai().sai();
 }
}
function despertar(cen){
 const p=cen.P.bacia.guarda,c=new Forma(131),q=new Forma(521),r=new Forma(614),R=new Sorte(7813);
 const pontos=[[-2.641,-4.56],[-4.18,-2.366],[-3.668,.413],[-1.465,1.035],[-1.954,2.993],[-1.234,4.637],[.133,4.212],[1.036,4.501],[2.142,2.556],[1.547,1.032],[4.199,-.113],[4.632,-2.654],[2.922,-4.634]];
 for(let i=0;i<pontos.length;i++){
   const [x,y]=pontos[i],[u,v]=pontos[(i+1)%pontos.length];
   c.cor(i%2?'194467':'23516b').tri([u,v,.061],[x,y,.061],[0,0,.11]);
   pau(c,'6caed2',[x,y,.056],[u,v,.056],.074,5,.301);
   if(i%2===1||y<-1){
     const a=[x,y,.106],b=[x*1.536,y*.837+.386,.111],d=[x*1.884,y*.799-.41,.083];
     const e=[lim(x*2.784,-12.765,12.765),lim(y*1.141+R.entre(-2.17,2.27),-4.642,4.811),.029];
     r.cor('a7f7ff',0,1.717).curva([a,b,d,e],[.139,.094,.077,.019],5);
     r.cor('88e7ff',0,1.43).curva([b,[b[0]+1.214,b[1]-.861,.073],[b[0]+1.113,b[1]-1.709,.052]],[.077,.045,.006],4);
   }
 }
 for(const v of D)r.cor('b7f0ff',0,1.45).curva([[v*2.813,4.717,1.382],[v*2.291,4.194,.154],[v*2.596,3.468,.087],[v*1.687,2.601,.108]],[.138,.124,.093,.039],6);
 q.cor('36597c',.337).lofa([[-4.981,2.167,1.392,-.117,.266],[-1.733,2.719,2.146,0,.644],[.274,2.436,2.137,0,.723],[.851,1.482,1.417,0,.328]],7);
 q.cor('234a6a',.237).lofa([[.329,.936,.941,0,.736],[1.348,1.671,1.572,0,.799],[3.249,1.713,1.514,0,.931],[4.169,1.233,.812,-.163,.536]],7);
 for(const v of D){
   q.em(v*3.384,-1.492,.787,0,0,.241*v);
   q.cor('56869b',.312).lofa([[-3.633,1.242,1.794,0,1.057],[-1.151,1.026,1.521,0,1.144],[.516,1.267,1.341],[1.292,.97,1.033]],6);
   for(let j=0;j<3;j++)veio(q,-.706*v+j*.519*v,.924,.29,1.761-.408*j,.517,-v*.521,j%2?'a2dce5':'6fb4e2');
   q.sai();
   q.em(v*.697,2.221,2.143,0,.28*v,.287*v);
   bloco(q,'193954',0,0,0,1.358,.649,.487);
   bloco(q,'aaf6ff',0,-.023,.247,.832,.199,.168,1.623);
   bloco(q,'4d8cad',.045,.492,0,1.607,.461,.741);
   q.sai();
   for(let j=0;j<3;j++)pau(q,j%2?'618ca8':'386589',[0,-.914*j,.44+2.47],[v*(1.977-j*.159),.665-.931*j,1.917],.169,5);
 }
 q.em(0,-1.221,2.871,0,0,PI/4);
 bloco(q,ferro,0,0,0,1.541,1.547,.642);
 bloco(q,'76edff',0,0,.317,1.102,1.102,.361,1.183);
 q.sai();
 veio(q,0,3.567,1.517,1.105,.417,0,'87cae7');
 const fazer=(F,n)=>movel(cen,p,p.joia,F,n,-PI*.5);
 fazer(c,'Negativo no cristal');
 const corpo=fazer(q,'Guardião da Montanha'),fendas=fazer(r,'Ruptura da joia');
 cen.sinais.joia={local:noLote(p,p.joia),ruptura:false};
 cen.movimentos.push(t=>{
   const d=ritmo(cen,t),u=B.suave(lim((d-.798)/1.417,0,1)),v=B.suave(lim((d-3.117)/1.772,0,1));
   corpo.scale.z=.071+.931*u*(1-v);
   corpo.visible=v<1;fendas.visible=d>.743;
   fendas.scale.x=fendas.scale.y=.333+.667*B.suave(lim((d-.733)/.655,0,1));
   cen.sinais.joia.ruptura=fendas.visible;
 });
}
const horas=[
 ['386991','83bada','eaf9ff','99cee4','ffe3b8','d8edff','bed1e1','335772',3.551,1.072,.00103],
 ['335575','7c95b3','97bfdf','9ecee8','d8ecff','cedbfe','acc0d6','273d52',3.422,1.073,.001096],
 ['0c1831','3a5272','658cb5','81aad5','bef0ff','c2dbf8','97abc6','17283e',3.171,1.136,.00141]
];
const pisos=['a5bdce','7796a5','49708b'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 B.MARCOS.x20(cen,F,p);
 if(p.k==='mesa')cartografia(cen,F,p);
 if(p.k==='fosso')pedreira(cen,F,p);
 if(p.k==='chama')voto(cen,F,p);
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
B.CENARIOS.x20=class Skjoldrun extends B.CENARIOS.x20{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   if(P.andar===2&&P.ex.salas)P.ex.salas.arena=[['Joia da Guarda','Guard Jewel']];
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
   alto(this);baciaGelo(this);sinais(this);
 }
};
})(window.BT,window.THREE);
