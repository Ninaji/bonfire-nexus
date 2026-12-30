// Kaldorae · O fio que acaba
// https://bonfiretales.com.br/mundo/regioes/kaldorae/
// Adaptação de campanha. Inácia e o fio desfeito unem os três recintos.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);


const trabalho=[
 ['patrulha','armaduras','arsenal','fontes','livreiros','cargas','vigias'],
 ['leituras','instrumentos','arquivo','fontes','velas','livreiros','vigias'],
 ['vigias','placas','velas','fontes','oracao']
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
    const [x,z]=ponto(v,v.t,recuo+d*.5,l),p={k,x,y:s.y,z,t:v.t+PI,w,d,r:hypot(w,d)*.5,id:s.id,recuo,l,h:.3};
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

 if(a===0){
   if(!s.id)margem('uniformes',14.215,8.733,rumo+.97);
   if(s.id===1)margem('lancas',16.891,10.73,rumo-1.226);
   if(s.id===2)margem('lanterna',19.85,12.347,rumo+.614);
   if(s.id===4)margem('lojas',17.591,10.793,rumo-.955);
 }
 if(a===1){
   if(!s.id)margem('academia',18.712,9.361,rumo+.796);
   if(s.id===1)margem('observatorio',22.746,22.72,rumo+.91);
   
 }
 if(a===2){
   if(!s.id)margem('cripta',19.07,8.77,rumo+PI);
   if(s.id===2)margem('ecos',15.735,9.865,rumo+.726);
   if(s.tipo==='arena')margem('costura',15.458,8.316,rumo-.926);
 }
 if(s.saida){
   // Um único eixo para o botão de saída, a soleira e o próximo recinto.
   const t=atan2(s.fx,s.fz),k=a?'cripta':'ladeira',w=a?19.014:13.12,d=a?8.63:8.391;
   const r=max(...s.f.pts.concat(geo.afasta(s.plat[0].f,s.plat[0].rampa+.056)).map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t)));
   for(const l of [1.17,2.23,4.64,7.3,11.06,15.1]){
     const R=l+r+d*.5;
     const p={x:s.cx+R*s.fx,y:s.y,z:s.cz+R*s.fz,w,d,id:s.id,k,t:t+PI,r:hypot(w,d)/2,h:.3,frente:R,l:0,recuo:l};
     if(!livre(P,p,.89))continue;
     b.lotes.push(p);b[k]=p;h.porta=p;return;
   }
   throw Error('Sem patamar de chegada '+P.semente+'/'+a);
 }
}
function repartir(P,h){
 const {s,pain,eixo,rumo,obra}=h;
 const reservar=(tipo,ang,w,d)=>{
  const nota=v=>cos(ang-v.rumo)*2.7+.32*min(10,v.w);
  const opcoes=pain.filter(v=>!v.k&&!v.modelo&&!v.saida&&v.w>=w+.42).sort((a,b)=>nota(b)-nota(a));
  for(const v of opcoes){
   const [x,z]=ponto(v,v.t,d*.5+1.108),p={k:tipo,x,y:s.y,z,t:v.t+PI,w,d,id:s.id,r:hypot(w,d)*.5,h:.3,recuo:1.108,l:0};
   if(!livre(P,p,.53))continue;
   v.modelo=tipo;v.banca=p;P.bacia.lotes.push(p);return v;
  }
 };
 h.frente=reservar(obra,rumo+(s.id%2?.78:-.83),7.24,4.68);
 if(s.R>14)reservar(['uniforme','leituras','placas'][P.andar],eixo-1.74,5.46,3.92);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'instrumentos':'arsenal',rumo+1.25,6.38,4.28);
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
 if(P.andar===2)return;

 for(const [i,c] of P.corr.entries())for(const v of D){
   const t=yaw(c)-v*PI*.5;
   const n=max(1,floor((c.sb-c.sa-1.3)/11.56)),du=(c.sb-c.sa-3.2)/n;
   for(let j=0;j<n;j++){
     const u=c.sa+1.6+(j+.5)*du;
     if(i===0||P.andar===1&&i===5)continue;
     const tipo=(i+j+(v<0))%3;
     const k=1.082+.054*((i+j+(v>0))%3),folga=8.291+1.517*((i+2*j+(v<0))%3);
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
  const nivel=[-4.58,-7.49,-12.796][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const bacia=P.bacia={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  if(!P.andar){
    const c=P.corr[0],u=c.sa+.547*(c.sb-c.sa);
    const [x,z]=centro(c,u);
    bacia.portao={k:'portao',x,y:cota(c,u),z,t:yaw(c)+PI,w:18,d:7,h:.3,u};
    for(const v of D){
      const [x,z]=centro(c,u,v*6.848);
      bacia.lotes.push({...bacia.portao,k:'vigia'+v,x,z,w:6.004,d:8.31,r:5.26,id:0});
    }
  }
  for(const h of bacia.salas)lotes(P,h);
  for(const h of bacia.salas)repartir(P,h);
  implantar(P);moradias(P);
  const e=bacia.eixo;
  for(const p of e.casas){
   const s=quintal(p),A=poligono(s).map(([x,z])=>noMonte(e,x,z));
   for(const [x,z] of A){e.x0=min(x,e.x0);e.x1=max(x,e.x1);e.z0=min(z,e.z0);e.z1=max(z,e.z1);}
  }
  e.oeste=e.x0-24;e.leste=e.x1+24;e.norte=e.z0-17;e.sul=e.z1+19;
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
      if(h.obra==='velas'&&p.t==='suporte')g=max(g,1.71);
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
      K.cor(i%2?'506580':'596882').quad(P(a,h),P(b,h),P(c,h),P(d,h));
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
  {
    const p=q.piso,antes=p.onBeforeCompile;
    p.customProgramCacheKey=()=>'kaldorae-granito-'+a;
    p.onBeforeCompile=function(s){
      antes.call(this,s);
      s.fragmentShader=s.fragmentShader.replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','float musgo=0.;').replace('diffuseColor.rgb*=1.-poca*.55;',a===0?'float neve=smoothstep(.50,.76,gg+gr*.21); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.68,.79),neve*.64);':'diffuseColor.rgb*=1.-poca*.23;').replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.613);float metalnessFactor=k==9?');
    };
  }
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'kaldorae-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*'+(a===1?'vec3(.28,.235,.214)':'vec3(.061)')+'; float tre=');
    if(a===2&&q.s.tipo==='arena'){
      const c=noLote(cen.P.bacia.costura,[3.141,.761,1.211]).map(v=>v.toFixed(5)).join(',');
      s.fragmentShader=s.fragmentShader.replace('float tre=', 'float lume=length(vW-vec3('+c+'));totalEmissiveRadiance+=diffuseColor.rgb*vec3(2.31,1.254,.54)*(1.0-smoothstep(.31,4.188,lume))*(1.0+.06*sin(uTempo*4.21));float tre=');
    }
    s.fragmentShader='varying vec3 vFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 N=vFace.xy;
      float pg=dot(cameraPosition.xz,N)-vFace.z;
      float pf=dot(uFoco.xz,N)-vFace.z;
      if(dot(N,N)>.75&&vW.y>uFoco.y-.53&&uFoco.w>0.&&pf<.4&&pg>-.38&&distance(vW.xz,uFoco.xz)<16.)discard;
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
  base(F,.8,ferro);
  if(!a){carretel(F,0,.223,0,1.812);carretel(F,-.454,.23,-.274,.78,lapis);}
  else if(a===1){caixa(F,0,.219,0,.666);ordem(F,0,1.135,0,.381,.84);}
  else vigia(F,2.44);
  F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,a?0xffbb80:0x7feaff);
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
    else if(p.t==='pedra'&&s.id<3){lanca(F,.06,0,-.025,.68);escudo(F,0,.58,.126,min(.89,r*1.377));}
    else if(p.t==='arvore'&&a===0)pinha(F,0,0,0,1.487);
    else if(p.t==='biombo')cristais(F,1.04);
    else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
    else if(p.t==='coluna'||p.t==='arvore')cristais(F,.57+.1*q);
    else if(!q)caixa(F,0,0,0,min(.762,r*.836));
    else if(q===1)cristais(F,.832);
    else saco(F,0,0,0,min(1.08,r*1.388),'d8c299');

    F.sai();
   }
   F.sai();caber(F,p,i);
 }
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
     for(let i=0;i<=n;i++)if(r-q>.79&&(i===n||i%2===0||a===1))postos.push(mist(q+.329,r-.329,i/n));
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
       bloco(F,a===2?aco:bronze,0,.753,0,.583,.069,d-.019);
       bloco(F,a===2?vidro:neve,0,.842,0,.639,.118,d-.021);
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
 if(a===2)nervuras(cen,F,pt,i,c,w,ini,fim);
 if(!a&&!i)portao(cen,F,cen.P.bacia.portao);
 if(a===1&&(i===0||i===5))galeria(cen,c,i,F,pt,w,ini,fim);
 const passos=ceil((fim-ini+5.21)/4.12);
 for(let j=0;j<passos;j++){
   const p=ini-2.61+(j+.5)*(fim-ini+5.21)/passos;
   const [x,,z]=pt(0,p),ds=(fim-ini+5.21)/passos*.5+.111;
   const y=min(pt(0,p-ds)[1],pt(0,p+ds)[1]);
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
 laje(F,p.k==='lancas'||p.k==='lanterna'?neve:cen.P.andar===2?'344863':cen.P.andar?'777697':'727e94',0,0,0,p.w,p.d,.378);
 const g=p.recuo+.309;
 if(p.k==='academia'||p.k==='observatorio'||p.k==='lanterna'){
   // O descanso largo recebe todo o lance. O chanfro absorve a diferença
   // entre o eixo da escada e o corte de passagem no parapeito.
   const a=p.k==='academia',L=p.k==='lanterna',base=p.d*.5;
   const W=a?3.97:L?1.878:2.347,l=L?-5.027:0,m=min(.957,g*.52);
   const corte=(x,w,z,y)=>[[x-w,-.489,z],[x+w,-.489,z],[x+w,y,z],[x-w,y,z]];
   const apoio=[[l,W,base-.037,-.011],[l,W,base+m,-.011],[p.l,1.196,base+g,-.025]];
   F.cor(cal).pele(apoio.map(q=>corte(...q)));
   for(const v of D){
     F.cor(basalto).pele(apoio.map(([x,w,z])=>corte(x+v*(w-.114),.148,z+.009,-.139).map(([a,b,c])=>[a,b-.237,c])));
   }
   if(L){
     const A=[[l,1.316,2.722,.017],[l,1.849,4.491,.017],[l,1.878,base,.017]];
     F.cor(nacar).pele(A.map(([x,w,z,y])=>corte(x,w,z,y).map(([a,b,c])=>[a,max(b,-.177),c])));
   }
   p.acesso=apoio;
   return;
 }
 if(p.frente){
   const z=p.d*.5,h=p.frente-cen.P.salas[p.id].R*.52;
   laje(F,pizarra,0,-.028,(h+z)/2,5.269,h-z+.025,.594);
   for(const v of D)laje(F,basalto,2.422*v,-.022,(h+z)/2,.271,h-z+.051,.863);
   return;
 }
 laje(F,cal,p.l,-.016,(p.d+g)*.5,2.413,g,.374);
 for(const v of D)bloco(F,basalto,p.l+v*1.148,-.324,(p.d+g)*.5,.173,.413,g+.016);
}
function escadaria(F,x,y,z,t,w,h,d){
 const lado=w>5?w*.5-.54:w*.5-.076,post=w>5?.895:.34;
 F.em(x,y,z,0,t);
 const n=ceil(h/.264);
 const o=atan2(h,d);
 F.em(0,h*.5-.397,0,o);
 bloco(F,basalto,0,0,0,w-.054,.741,hypot(h,d)+.092);
 F.sai();
 for(const v of D){
   F.em(v*(w*.5-.132),h*.5-.391,0,o);
   bloco(F,granito,0,0,0,.321,.769,hypot(h,d)+.128);
   F.sai();
 }
 for(let j=0;j<n;j++){
   const k=(j+.5)/n;
   const q=d*(.5-k),a=h*(j+1)/n;
   blocoEntre(F,j%3?granito:'7c8da1',0,q,w,d/n+.011,max(-.527,a-.51),a);
   for(const v of D){
     if(j%7===0||j===n-1)bloco(F,basalto,v*lado,a+.362,q,post,1.493,post+.036);
   }
 }
 for(const v of D)pau(F,nacar,[v*lado,1.052,d*.51],[v*lado,h+1.094,-d*.5],w>5?.188:.104,5);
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
   morada(F,0,p.y-.017,0,0,j,k,P.andar===1?'arquivo':p.i<3?'guarda':'loja',true);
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
function janelinha(F,x,y,z,w,h,c=luz,perto=false){
 bloco(F,ferro,x,y,z,w+.24,h+.238,.178);
 bloco(F,c,x,y,z+.063,w,h,.137,c===vidro?.47:1.23);
 bloco(F,lapis,x,y,z+.144,.077,h+.153,.049);
 if(perto){
   bloco(F,lapis,x,y+.139,z+.146,w+.085,.069,.047);
   bloco(F,neve,x,y-h*.5-.111,z+.086,w+.351,.111,.356);
 }
}
function telha(F,h,w,d,r,cor,perto=false){
 const t=atan2(r,w*.5),larg=hypot(r,w*.5);
 for(const v of D){
   F.em(v*w*.251,h+r*.502,0,0,0,-v*t);
   bloco(F,cor,0,0,0,larg+.682,.249,d+.594);
   bloco(F,neve,0,.178,-.041,larg+.521,.171,d+.412);
   if(perto){
    for(let i=-1;i<=1;i++)bloco(F,cor,-.138,.244,i*d*.427,.11,.086,.075);
    for(const k of D)bloco(F,cor,0,-.057,k*(d*.5+.28),larg+.73,.263,.135);
   }
   F.sai();
 }
 bloco(F,cor,0,h+r+.101,0,.237,.452,d+.758);
 if(perto)for(const v of D){
   for(let j=0;j<5;j++){
     const z=.319*d-j*.272;
     F.em(v*(w*.5+.214),h-.035,z);
     F.cor(gelo,.138,.173).lofa([[-.24-.135*(j%3),.007],[0,.067]],5);
     F.sai();
   }
 }
}
function morada(F,x,y,z,t,n,k,tipo,perto=false){
 const loja=tipo==='loja',arquivo=tipo==='arquivo',guarda=tipo==='guarda',marmore=tipo==='paco';
 const h=guarda?3.291+n%2*.49:loja?4.486+n%3*.822:arquivo?6.106+.73*(n%3):7.28;
 const w=6.146,d=5.426,r=guarda?1.217:loja?2.771:3.038;
 const c=guarda?'7787a2':marmore?'d6e5ef':arquivo?'b3bdd4':['ca9f7b','a27258','e3b976'][n%3];
 const teto=guarda?(n%3?lapis:vinho):loja?n%2?vinho:'a64634':arquivo?'365796':n%2?vinho:'3a5c96';
 F.em(x,y,z,0,t,0,k);
 bloco(F,basalto,0,.293,0,6.542,.823,5.733);
 bloco(F,c,0,h*.5+.308,0,w,h-.48,d);
 const H=h+.061;
 entalhe(F,c,0,H-.044,-2.698,[[-w*.5,0],[w*.5,0],[0,r]],0,d-.024);
 telha(F,H,w,d,r,teto,perto);
 for(const v of D){
   const c2=loja?madeira:guarda?lapis:cal;
   for(const u of D)bloco(F,c2,v*2.954,h*.493,u*2.613,.438,h+.068,.419);
   janelinha(F,v*1.927,1.821,2.759,guarda?.558:.846,guarda?1.119:1.395,arquivo?sinal:luz,perto);
   if(!guarda&&h>5.19)janelinha(F,v*1.68,4.186,2.762,.856,1.459,luz,perto);
   F.em(w*v*.5,0,0,0,v*PI/2);
   for(const j of D)janelinha(F,j*1.152,1.967,.041,.817,.86,luz);
   F.sai();
 }
 if(arquivo||marmore){
   F.em(0,H+.753,2.683,0,0,PI/4);bloco(F,lapis,0,0,0,1.501,1.497,.241);
   bloco(F,sinal,0,0,.136,.932,.932,.106,.623);F.sai();
   if(perto)for(const v of D){
     F.em(v*2.954,0,2.58);
     F.cor(aco).lofa([[h-.331,.511],[h+.619,.58]],8);
     F.cor(teto).lofa([[h+.617,.669],[h+3.525,.016]],8);F.sai();
   }
 }else if(n%2===1||perto){
   bloco(F,basalto,-1.474,h+r-.158,-1.653,.727,2.737,.738);
   bloco(F,vinho,-1.474,h+r+1.133,-1.653,.961,.26,.921);
   bloco(F,neve,-1.474,h+r+1.291,-1.653,.937,.097,.897);
 }
 bloco(F,madeira,0,1.347,2.786,1.717,2.755,.278);
 bloco(F,teto,0,2.669,2.961,2.041,.335,.436);
 for(const v of D){
   bloco(F,ferro,v*.841,1.369,2.932,.153,2.746,.172);
   bloco(F,bronze,v*.232,1.173,2.962,.164,.137,.143);
 }
 bloco(F,pedra,0,.076,3.066,2.124,.19,.461);
 if(perto){
   for(const u of D){
     for(const h of [.387,1.811])bloco(F,ferro,u*.616,h,2.937,.541,.146,.088);
     pau(F,teto,[u*2.946,H-.596,2.884],[u*1.179,H+r*.511,2.793],.117,4);
   }
   bloco(F,negro,0,1.215,2.921,.073,2.397,.087);
   if(guarda)escudo(F,0,H+.112,2.962,.738,vinho);
   else if(loja){
     for(const v of D)bloco(F,ferro,v*2.487,2.103,2.964,.116,2.248,.217);
     F.em(0,3.37,2.913,.087);
     for(let i=-4;i<=4;i++)bloco(F,i%2?vinho:linho,i*.621,0,0,.608,.143,.972);
     F.sai();
   }
 }
 F.sai();
}
function livros(F,x,y,z,n=7,t=0,k=1){
 F.em(x,y,z,0,t,0,k);
 for(let i=0;i<n;i++){
   const h=.452+.119*((i*5+2)%4),p=i*.211;
   bloco(F,[vinho,lapis,ocre,'22606d'][i%4],p,h*.5,.032,.193,h,.443);
   bloco(F,bronze,p,.162,.262,.176,.042,.032);
 }
 F.sai();
}
function cobertura(F,w,d,h,c,fechada=false){
 const g=d*.5-.228,u=w*.5-.233;
 bloco(F,lapis,0,h*.5,-g,w-.307,h+.013,.421);
 for(const v of D){
   bloco(F,fechada?pedra:madeira,v*u,h*.5,-.545,.328,h-.044,d-1.126);
   bloco(F,ferro,v*u,h*.5,g,.36,h+.068,.344);
   bloco(F,bronze,v*u,.226,g,.415,.496,.423);
   pau(F,pinho,[u*v,h-.959,g],[v*(u-.962),h-.061,g],.111);
   bloco(F,c,v*u,h*.813,g,.421,.358,.411);
 }
 entalhe(F,basalto,0,h-.127,-g,[[-u,0],[u,0],[0,w*.184]],0,2*g);
 telha(F,h-.155,w-.661,d-.83,w*.188,c);
 bloco(F,c,0,h-.157,g,w-.152,.328,.341);
 bloco(F,bronze,0,h-.236,g+.195,w-.388,.076,.06);
}
function atelie(F,p){
 // A gola pende sob o cabide. O último ponto da manga parte da ponta da agulha.
 F.em(0,0,-1.104);
 cobertura(F,13.328,6.678,4.931,vinho,true);
 for(const v of D){
    for(let i=0;i<3;i++)janelinha(F,v*(1.96+1.482*i),2.68,-2.796,1.098,2.511,luz,true);
    bloco(F,aco,v*5.29,.894,-2.371,1.861,1.752,.784);
    for(let j=0;j<4;j++)carretel(F,v*(5.96-j*.438),1.768,-2.211,.744,[lapis,vinho,linho,casaca][j]);
 }
 F.em(0,5.467,3.104,PI/2);
 F.cor(ferro).lofa([[-.161,1.017],[.381,.987]],10);
 F.cor(vinho).lofa([[.367,.897],[.411,.911]],10);F.sai();
 bordado(F,0,5.458,3.548,.839,true);
 for(const v of D)lampiao(F,v*6.398,2.711,3.416,1.3);
 F.sai();
 F.em(-3.514,0,2.687);
 mesa(F,4.554,1.063,0,1.482,madeira);
 for(let i=0;i<3;i++)carretel(F,-1.739+i*.475,1.067,.285,.86,[lapis,vinho,linho][i]);
 carretel(F,1.741,1.069,-.197,1.105);
 for(let j=0;j<3;j++)bloco(F,[vinho,cal,casaca][j],.064,1.118+.097*j,.369,.963,.118,.654);
 F.sai();
 pessoa(F,-2.737,1.544,.516,'inacia',1.197);
 cabide(F,.987,0,2.625,1.309,true);
 cabide(F,4.472,0,.414,.8);
 const io=F.arco([[-1.773,1.379,2.489],[-1.973,1.452,2.217],[-1.697,1.267,2.683],[.834,.483,3.128],[1.481,.827,3.107],[2.434,1.741,3.079]],18);
 F.cor(fio,0,1.11).curva(io,.039,5);
 p.ponta={x:2.461,y:1.732,z:3.084};
 p.entre=[[2.674,.997,3.325],[2.442,.238,3.704],[2.154,.034,3.931],[1.687,.024,4.226],[p.l,.023,4.326]];
}
function treinamento(F,p){
 for(let j=0;j<2;j++){
   const z=-3.769+j*1.521;
   bloco(F,aco,0,.068,z,14.42,.168,.497);
   for(let i=-4;i<=4;i++)lanca(F,i*1.584,.127,z,1.416-j*.224);
 }
 for(const u of D){
   F.em(u*5.79,0,.783);
   for(const v of D){
     const d=v*1.071;
     bloco(F,madeira,d,.841,0,.199,1.749,.226);
     pau(F,madeira,[d,.023,-.62],[d,.86,0],.143,4);
     escudo(F,d,1.557,.139,1.139,v<0?vinho:lapis);
   }
   F.sai();
   for(let i=0;i<2;i++){
     const x=(i+1)*1.782*u;
     bloco(F,aco,x,.016,1.81,.116,.049,6.257);
     for(let z of [-.818,4.531])bloco(F,lapis,x,.054,z,.496,.047,.126);
   }
 }
 pessoa(F,-.751,1.512,.447,'ronda',1.118);
 pessoa(F,1.422,2.314,-1.676,'aluno',1.07);
}
function lojaDeRua(cen,F,p){
 for(const v of D){
   F.em(v*4.844,0,-1.052,0,-v*.241);
   morada(F,0,0,0,0,v<0?2:1,.991,'loja',true);
   const nv=-v*.241;
   const loc={...p};
   [loc.x,loc.z]=ponto(p,p.t,-1.052,v*4.844);loc.t+=nv;
   insetos(cen,loc,-v*1.872,2.014,3.479,4);
   F.em(1.374*v,0,4.121);
   mesa(F,2.773,.931,0,1.153,pinho);
   if(v<0){
     livros(F,-1.141,.94,0,8);ordem(F,.828,.94,.216,-.264,.934);
   }else{
     for(let i=0;i<3;i++)carretel(F,.729-i*.671,.932,.161,1.2,[vinho,lapis,mecha][i]);
   }
   F.sai();
   F.sai();
 }
 for(const v of D){
   laje(F,cal,v*2.115,.027,3.157,4.127,1.27,.11);
   pinha(F,v*.813,-.084,-2.354,v>0?4.074:2.795);
 }
}
function banca(F,p){
 const n=p.k;
 if(n==='arsenal'||n==='patrulha'){
   for(const v of D){
     bloco(F,basalto,v*1.61,.514,-.87,.42,1.052,.694);
     for(let j=0;j<(n==='arsenal'?3:2);j++)lanca(F,v*(1.246+j*.421),.114,-.921,1.12);
   }
   bloco(F,lapis,0,.129,-.886,4.725,.276,.528);
   bloco(F,bronze,0,1.033,-.904,4.657,.097,.198);
   if(n==='patrulha'){pessoa(F,-.656,.566,.158);pessoa(F,1.238,.216,-.511);}
   else{escudo(F,-1.51,.832,-.524);escudo(F,1.448,.815,-.504,.81,casaca);}
 }else if(n==='uniforme')cabide(F,0,0,-.217,1.048);
 else if(n==='armaduras'){
   cobertura(F,6.564,4.419,3.765,'3d516a');
   for(const v of D){
     bloco(F,ferro,1.483*v,1.041,-1.41,.233,2.102,.37);
     escudo(F,1.483*v,1.815,-.99,1.23,casaca);
   }
   mesa(F,3.98,1.116,.593,1.419,basalto);
   bloco(F,aco,0,1.26,.761,1.025,.312,.437);
   F.cor(aco,.523).lofa([[1.131,.469,.291,-1.088,.731],[1.374,.422,.267,-1.088,.731],[1.631,.053,.046,-1.088,.731]],8);
   for(const v of D)lampiao(F,v*2.983,2.341,2.052,.947);
 }else if(n==='livreiros'||n==='leituras'){
   cobertura(F,5.23,3.652,3.184,lapis);
   mesa(F,3.986,.987,.601,1.219,madeira);
   livros(F,-1.636,1,.377,7);
   ordem(F,.846,.986,.817,.281,1.1);
   lampiao(F,1.653,1.419,.519,.946);
 }else if(n==='vigias'){pessoa(F,-1.354,0,.148);pessoa(F,1.295,0,-.216);}
 else if(n==='fontes'){
   for(const v of D){pinha(F,v*1.83,-.043,-.771,3.568);lampiao(F,v*1.892,.491,.817,1.104);}
 }else{caixa(F,-1.11,0,-.25,1.164);caixa(F,.538,0,-.673,.928);saco(F,1.711,0,.702,.929);}
}
// O mesmo bordado de quatro pontas acompanha toda a patrulha.
const fio='ff9444',mecha='ffdf77',trama='ac4928',casaca='184863',lapis='30466a',vinho='90354b',gelo='a0e7f6';
function noLote(p,[x,y,z]){
 const [X,Z]=ponto(p,p.t,z,x);return [X,p.y+y,Z];
}
function movel(cen,p,o,F,n,t=0){
 const m=L.ancora(cen,F);m.position.set(...noLote(p,o));m.rotation.order='YXZ';m.rotation.y=p.t+t;m.name=n;
 return m;
}
function floco(F,x,y,z,r,c=sinal,l=.73,n=6){
 for(let i=0;i<n;i++){
   F.em(x,y,z,0,0,i*TAU/n);
   const w=.08*r;
   bloco(F,c,0,r*.58,0,w,.837*r,w,l);
   for(const v of D)pau(F,c,[0,r*.524,0],[v*r*.205,r*.721,0],w*.631,4,l);
   F.sai();
 }
 volume(F,c,x,y,z,r*.199,r*.197,r*.163,l);
}
function bordado(F,x,y,z,r,cores=false,n=4){
 for(let j=0;j<n;j++){
   F.em(x,y,z,0,0,j*PI/2, r);
   F.cor(cores?mecha:fio,0,cores?1.27:.55).curva([[0,.045,0],[.182,.383,0],[0,.92,0],[-.182,.383,0],[0,.045,0]],.057,5);
   F.sai();
 }
}
function carretel(F,x,y,z,k=1,c=fio){
 F.em(x,y,z,0,0,0,k);
 F.cor(pinho).lofa([[-.018,.263],[.069,.265],[.09,.143],[.446,.144],[.452,.254],[.511,.256]],10);
 F.cor(c,0,c===fio?.69:.091).lofa([[.056,.225],[.178,.206],[.239,.222],[.439,.231],[.468,.201]],10);
 for(const y of [.133,.244,.359])aro(F,c===fio?mecha:linho,0,y,0,.214,.018,11,.38);
 F.cor(madeira).lofa([[.481,.082],[.531,.081]],8);
 F.sai();
}
function lanca(F,x,y,z,k=1){
 F.em(x,y,z,0,0,0,k);
 F.cor('392637').lofa([[-.093,.075],[2.642,.068]],7);
 for(const h of [.396,1.017,1.235,2.148,2.336])F.cor(bronze,.43).lofa([[h,.085],[h+.092,.082]],7);
 F.cor(aco,.37).lofa([[2.357,.087],[2.651,.276,.133],[3.324,.012]],4);
 F.cor(sinal,0,.947).lofa([[2.491,.062,.053,0,.109],[2.69,.126,.084,0,.103],[3.119,.014,.023,0,.039]],4);
 for(const v of D)pau(F,bronze,[0,2.492,0],[v*.276,2.303,.024],.051,4);
 F.sai();
}
function escudo(F,x,y,z,k=.78,c=vinho){
 F.em(x,y,z,0,0,0,k);
 F.em(0,0,0,PI*.5);
 F.cor(ferro,.34).lofa([[-.126,.629],[.055,.647],[.139,.579]],12);
 F.cor(c).lofa([[.124,.534],[.169,.528]],12);
 F.sai();
 floco(F,0,0,.174,.479,bronze,.211,4);F.sai();
}
function capa(F,x,y,z,k=1,rasgada=false,c=casaca,verso=false){
 // Bainha recortada em panos, gola, mangas, quatro pontos de proteção.
 F.em(x,y,z,0,0,0,k);
 const bainha=[.28,.18,.11,.09,.13,.08,.143,.08,.183,.15,.269];
 const frente=(i,h)=>{
   const v=(i-5)/5;
   return [v*(.957-.351*h),h*1.818+(h?0:bainha[i]+(rasgada&&i>=7?.27:0)),.114+.043*cos(i*PI)-h*.047];
 };
 for(let i=0;i<10;i++){
   const b=frente(i,0),d=frente(i+1,0),A=frente(i,1),C=frente(i+1,1);
   F.cor(i%3?c:'255673').quad(b,d,C,A);F.quad(...[A,C,d,b].map(([x,y,z])=>[x,y,z-.013]));
   if(!rasgada||i<7)pau(F,i===6&&rasgada?fio:bronze,b,d,.035,5,.39);
 }
 for(const v of D){
   const o=rasgada&&v===1;
   pau(F,c,[v*.507,1.625,.013],[v*1.061,1.213,.037],.184,6);
   pau(F,c,[v*1.063,1.228,.027],[v*1.138,o?1.063:.765,.098],.171,6);
   pau(F,o?neve:bronze,[v*1.137,o?1.094:.805,.101],[v*1.124,o?1.021:.732,.102],.181,6,.232);
   pau(F,linho,[0,1.651,.103],[v*.649,1.758,.084],.123,7);
   if(o)for(let j=0;j<4;j++)pau(F,j%2?aco:casaca,[1.021+j*.061,1.044,.137],[1.018+j*.083,.82+.064*cos(j*4),.122],.031,4);
 }
 if(!verso)bordado(F,0,1.061,.173,.542,false,rasgada?3:4);
 volume(F,bronze,0,1.674,.256,.112,.123,.043,.351);
 F.sai();
}
function cabide(F,x,y,z,k=1,rasgada=false){
 F.em(x,y,z,0,0,0,k);
 for(const v of D){
   bloco(F,madeira,v*1.465,1.239,0,.147,2.513,.164);
   bloco(F,madeira,v*1.465,.074,0,.394,.162,1.094);
   pau(F,pinho,[v*1.465,1.841,0],[v*.957,2.347,0],.072);
   bloco(F,bronze,v*1.465,2.419,0,.195,.227,.242);
 }
 bloco(F,pinho,0,2.361,0,3.26,.15,.22);
 pau(F,bronze,[0,2.437,.169],[0,1.892,.145],.069);
 for(const v of D)pau(F,bronze,[0,2.274,.147],[v*.634,2.044,.18],.049);
 capa(F,0,.282,.231,1,rasgada);
 F.sai();
}
function pessoa(F,x,z,t,oficio='ronda',k=1){
 F.em(x,-.012,z,0,t,0,k);
 const ela=oficio==='inacia',aluno=oficio==='aluno',guarda=oficio==='ronda',estuda=oficio==='mestre'||aluno;
 const pele=ela?'b16c4b':aluno?'8b533e':'df996d',pano=ela?'963f52':aluno?lapis:estuda?'a7b1c9':casaca;
 for(const v of D){
   bloco(F,negro,v*.167,.128,.039,.255,.265,.447);
   pau(F,ferro,[v*.167,.167,0],[v*.199,.783,0],.148,6);
   bloco(F,madeira,v*.166,.397,.008,.287,.125,.312);
 }
 F.cor(pano).lofa([[estuda||ela?.156:.593,.44,.332],[.871,.342,.251],[1.277,.412,.305],[1.404,.267,.218]],8);
 F.cor(madeira).lofa([[.766,.386,.307],[.923,.368,.293]],8);
 bloco(F,bronze,0,.852,.313,.196,.119,.058);
 if(ela){
   F.cor('28636c').lofa([[.243,.348,.093,0,.268],[.806,.289,.103,0,.209],[1.272,.207,.079,0,.236]],7);
   bloco(F,linho,0,.674,.354,.314,.184,.029);
   for(const v of D)pau(F,linho,[v*.178,1.187,.286],[v*.26,1.34,.192],.044);
 }
 if(guarda){
   F.cor(aco,.39).lofa([[.918,.331,.31],[1.163,.428,.353],[1.347,.459,.289]],7);
   for(const v of D)volume(F,lapis,.44*v,1.324,0,.251,.164,.317);
   bordado(F,0,1.143,.369,.186);
   F.em(0,.185,-.294,0,PI,0,.672);capa(F,0,0,0,1,false,casaca,true);F.sai();
 }
 for(const v of D){
   const a=guarda&&v===1,b=ela||estuda;
   const p=[v*.426,1.245,0],q=[v*(a?.578:.536),a?1.111:.938,.185],r=[v*(a?.732:b?.258:.435),a?1.197:b?1.143:.778,b?.536:a?.322:.383];
   pau(F,pano,p,q,.156,6);pau(F,pano,q,r,.129,6);
   volume(F,guarda?madeira:pele,...r,.115,.112,.142);
   if(a)lanca(F,.732,.031,.35,.88);
 }
 if(estuda)ordem(F,0,1.145,.552,0,.666);
 if(guarda)escudo(F,-.432,.878,.495,.687);
 F.cor(pele).lofa([[1.292,.184],[1.439,.267],[1.782,.322],[1.899,.251]],9);
 F.cor(ela?'28202c':'4b3430').lofa([[1.358,.248,.194,0,-.151],[1.762,.366,.317,0,-.061],[1.909,.331,.347],[2.014,.162]],9);
 for(const v of D){
   bloco(F,negro,v*.125,1.611,.277,.061,.081,.048);
   bloco(F,'50282a',v*.117,1.713,.285,.128,.034,.049);
   if(ela){
     volume(F,negro,v*.281,1.733,.084,.113,.24,.156);
     volume(F,bronze,v*.306,1.493,.086,.053,.078,.049,.285);
   }
 }
 bloco(F,pele,0,1.539,.294,.08,.074,.058);
 bloco(F,'803b37',0,1.456,.273,.143,.025,.034);
 if(ela){
   volume(F,'291f31',-.061,1.969,-.235,.266,.24,.244);
   pau(F,bronze,[-.391,2.14,-.21],[.266,1.855,-.163],.035);
   pau(F,mecha,[.253,1.147,.545],[-.485,1.384,.505],.032,5,.589);
 }else if(guarda){
   F.cor(aco,.46).lofa([[1.729,.386],[1.924,.349],[2.118,.063]],8);
   F.cor(bronze,.4).lofa([[1.706,.389],[1.79,.381]],8);
   for(const v of D)bloco(F,aco,v*.299,1.574,.174,.122,.313,.15);
 }else if(estuda){
   F.cor(pano).lofa([[1.746,.392],[1.831,.34],[2.073,.154,.136,0,-.114]],7);
   F.cor(bronze).lofa([[1.775,.394],[1.864,.368]],7);
 }
 F.sai();
}
// A linha de Inácia é contínua, com relevo de só alguns centímetros na passagem.
// O parâmetro de cada vértice é a distância pela costura. A cintilação segue
// essa distância em vez de cortar caminho em uma virada da planta.
function guiar(cen,F,pontos,r=.043){
 const d=[0];
 for(let i=1;i<pontos.length;i++){
   const p=pontos[i],q=pontos[i-1];d.push(d.at(-1)+hypot(...p.map((v,i)=>v-q[i])));
 }
 const i=F.a.length;
 F.cor(fio,0,.871).curva(pontos,r,5,{t0:0,t1:0});
 for(let j=i;j<F.a.length;j+=4){
   const t=(j-i)/4,h=[0,0,1,0,1,1][t%6]+floor(t/30);
   F.a[j+3]=24+(cen.comprimento||0)+d[h];
 }
 cen.comprimento=(cen.comprimento||0)+d.at(-1);
}
function percurso(cen){
 const P=cen.P,b=P.bacia,a=P.andar;
 const F=new Forma(272),fioPiso=[],caminho=[];
 let h=P.salas.length-1;
 while(h){const c=P.corr.find(c=>c.b===h);caminho.unshift(c);h=c.a;}
 const ini=[b.uniformes,b.academia,b.cripta][a],fim=[b.ladeira,b.cripta,b.costura][a];
 // Fio preso à manga e à maçaneta, entrada e saída sob a porta.
 const primeiro=ini.ponta||{x:0,y:.035,z:ini.d*.5};
 const ultimo=fim.ponta||{x:0,y:.035,z:fim.d*.5};
 const pLot=(p,q)=>noLote(p,[q.x,q.y,q.z]);
 const pontoLimite=p=>noLote(p,[p.l,.011,p.d*.5+p.recuo+.243]);
 const inicio=pontoLimite(ini),saida=pontoLimite(fim);
 const piso=(x,z)=>fioPiso.push([x,P.altura(x,z)+.026,z]);
 const via=(c,u,l)=>{const [x,z]=centro(c,u,l);return [x,z]};
 const tracar=(A,B,flecha=0)=>{
   const [x,z]=A,[u,w]=B,s=u-x,r=w-z,L=hypot(s,r);
   if(L<.005)return;
   const n=ceil(L/.562);
   for(let i=1;i<=n;i++){
     const t=i/n,f=sin(PI*t)*flecha/L;
     piso(x+s*t+f*r,z+r*t-f*s);
   }
 };
 const pes=p=>[p[0],p[2]];
 piso(...pes(inicio));
 for(const [i,c] of caminho.entries()){
   const A=P.salas[c.a],p=via(c,c.sa+1.216,.968);
   if(A.aoi?.fonte){
     const t=atan2(fioPiso.at(-1)[0]-A.cx,fioPiso.at(-1)[2]-A.cz);
     const dt=yaw(c)-t,w=atan2(sin(dt),cos(dt));
     for(let j=0;j<=9;j++){
       const r=t+w*j/9;
       tracar(pes(fioPiso.at(-1)),[A.cx+sin(r)*2.975,A.cz+cos(r)*2.975]);
     }
   }else{
     const q=via(c,1.43,i===0?-.347:1.847);
     tracar(pes(fioPiso.at(-1)),q,i===0?.83:-.51);
   }
   tracar(pes(fioPiso.at(-1)),p,.98);
   const l=c.sb-c.sa-2.432,n=ceil(l/.71);
   for(let j=1;j<=n;j++){
     const v=j/n;
     piso(...via(c,c.sa+1.216+v*l,.968+.513*sin(2*PI*v)+.267*sin(4*PI*v)));
   }
 }
 const sa=P.salas.at(-1),c=caminho.at(-1);
 tracar(pes(fioPiso.at(-1)),via(c,c.L-1.963,1.152),-.87);
 // A projeção sobre as lajes reais acompanha os 14 espelhos da escada.
 if(sa.saida){
   const t=atan2(sa.fx,sa.fz),u=sa.R*.56;
   const alvo=(v,l)=>[sa.cx+v*sa.fx+l*sa.fz,sa.cz+v*sa.fz-l*sa.fx];
   tracar(pes(fioPiso.at(-1)),alvo(u-8,1.14),.078);
   // Cada espelho mede a folga real do contorno octogonal. O piso
   // de saída pode estender o degrau final além do limite de caminhada.
   const pat=sa.plat[0],n=14,dy=pat.h/n;
   const [X,Z]=alvo(0,1.14),espelho=(lado,j)=>{
      const d=pat.rampa*(1-j/n);
      return lado*min(...pat.f.pl.map(m=>{
         const c=lado*(m.nx*sa.fx+m.nz*sa.fz);
         return c>.0001?(m.d+d-X*m.nx-Z*m.nz)/c:1e4;
      }));
   };
   const degrau=(d,y)=>{
      const [x,z]=alvo(d,1.14);
      fioPiso.push([x,sa.y+y,z]);
   };
   for(const lado of D){
      const q=[];
      for(let j=0;j<n;j++){
        const d=espelho(lado,j),h=(j+.5)*dy;
        q.push([d+lado*.039,max(0,h-dy)+.026],[d+lado*.027,h+.006],[d-lado*.009,h+.028]);
      }
      if(lado>0)q.reverse();
      for(const p of q)degrau(...p);
   }
   const q=fim.frente-fim.d*.5;
   const [x,z]=alvo(q-.21,.117);
   fioPiso.push([x,sa.y+.001,z]);
 }else{
   tracar(pes(fioPiso.at(-1)),pes(sa.saida||saida),1.31);
 }
 // Dissolver as quinas no chão, sem atravessar a fonte ou os espelhos.
 for(let k=0;k<32;k++){
   const raio=fioPiso.map(q=>q.slice());
   for(let j=1;j+1<raio.length;j++){
     const [x,y,z]=raio[j],a=raio[j-1],b=raio[j+1];
     if(abs(a[1]-b[1])>.000001||abs(y-a[1])>.000001)continue;
     const X=.41*x+.295*(a[0]+b[0]),Z=.41*z+.295*(a[2]+b[2]);
     if(abs(P.altura(X,Z)+.026-y)<.0001)fioPiso[j]=[X,y,Z];
   }
 }
 const final=pLot(fim,ultimo),topo=pLot(ini,primeiro);
 const trecho=[topo,...(ini.entre||[]).map(q=>noLote(ini,q)),...fioPiso,...(fim.ate||[]).map(q=>noLote(fim,q)),final];
 const frente=trecho.filter((q,k)=>!k||hypot(...q.map((v,i)=>v-trecho[k-1][i]))>.012);
 guiar(cen,F,frente);
 const m=L.ancora(cen,F);
 // Fio sob a porta, sem colisão. Instância independente do recorte de parede.
 m.name='O fio que acaba';
 const mat=m.material=m.material.clone(),ant=cen.materialFundo.onBeforeCompile;
 mat.customProgramCacheKey=()=>'kaldorae-linha';
 mat.onBeforeCompile=function(s){
   ant.call(this,s);
   s.fragmentShader=s.fragmentShader.replace('float tre=', 'float veio=pow(max(0.,cos(vAux.w*.683-uTempo*3.88)),7.); totalEmissiveRadiance+=vec3(.86,.41,.09)*veio; float tre=');
 };
 cen.sinais.fio={primeiro:topo,ultimo:final,metros:cen.comprimento,amostras:frente.length,salas:caminho.map(c=>c.a).concat([sa.id])};
}
function pinaculo(F,x,y,z,h,r,c=vinho,guarda=false){
 F.em(x,y,z,0,PI/8);
 F.cor(guarda?'849cb3':'aebbd0').lofa([[-.317,r*1.103],[h*.27,r*1.068],[h*.297,r],[h-.962,r],[h-.438,r*1.127],[h,r*1.127]],8);
 F.cor(guarda?lapis:pedra).lofa([[h-.737,r*1.102],[h-.434,r*1.164]],8);
 F.cor(bronze,.45).lofa([[h-.341,r*1.142],[h-.184,r*1.142]],8);
 F.cor(c).lofa([[h-.032,r*1.286],[h+.184,r*1.357],[h+r*1.289,r*.701],[h+r*3.001,.071]],8);
 F.cor(neve).lofa([[h+.183,r*1.381],[h+.308,r*1.311]],8);
 for(let j=0;j<8;j++){
   F.em(0,0,0,0,(j+.5)*PI/4);
   const k=r*.926;
   bloco(F,ferro,0,h*.673,k,.484,h*.216,.19);
   bloco(F,guarda?sinal:luz,0,h*.673,k+.088,.237,h*.188,.107,1.483);
   if(guarda){
     pau(F,bronze,[0,h+.167,r*1.26],[0,h+r*1.289,r*.662],.065);
     pau(F,bronze,[0,h+r*1.289,r*.662],[0,h+r*3.01,.087],.058);
   }
   F.sai();
 }
 F.cor(bronze).lofa([[h+r*2.71,.234],[h+r*3.08,.243]],6);
 F.cor(guarda?sinal:luz,.132,1.086).lofa([[h+r*3.069,.183],[h+r*3.19,.291],[h+r*3.563,0]],6);
 F.sai();
}
function portao(cen,F,p){
 // O arco está sobre a pista. As bases completas ficam fora da área jogável.
 F.em(p.x,p.y,p.z,0,p.t);
 const h=cen.nivel-p.y;
 for(const v of D){
   F.em(6.848*v,0,0);
   blocoEntre(F,basalto,0,0,5.96,8.13,h-.325,.055);
   laje(F,neve,0,.137,0,5.884,8.028,.194);
   pinaculo(F,0,.133,-.86,12.716,2.239,'b33939',true);
   for(const y of [2.284,5.981,9.086]){
     bloco(F,lapis,0,y,1.228,2.838,.33,.568);
     bloco(F,bronze,0,y+.196,1.241,2.91,.123,.621);
   }
   bloco(F,vinho,0,7.562,1.643,1.991,2.819,.091);
   entalhe(F,vinho,0,6.148,1.609,[[-.995,0],[0,-.994],[.995,0]],0,.082);
   floco(F,0,7.587,1.713,.838,luz,.617,6);
   pessoa(F,v*.717,2.797,-v*.273,'ronda',1.111);
   if(v<0)pessoa(F,.921,3.131,.687,'aluno');
   else{
     bloco(F,ferro,-.924,1.302,3.135,.171,2.428,.177);
     lampiao(F,-.924,2.904,3.135,1.392);
   }
   F.sai();
 }
 arco(F,0,0,0,3.986,5.214,.943,3.18,'758aa6',15);
 for(const v of D){
    bloco(F,lapis,v*4.681,2.65,1.661,1.329,5.247,.751);
    bloco(F,'a3c6da',v*4.61,.432,1.762,1.46,.871,.92);
    bloco(F,neve,v*4.64,.886,1.763,1.503,.125,.936);
    for(let i=0;i<4;i++){
      const y=1.524+i*.94;
      F.em(v*4.654,y,2.088,0,0,PI/4);bloco(F,sinal,0,0,0,.351,.351,.127,1.416);F.sai();
    }
    pau(F,ferro,[v*5.754,9.437,1.178],[0,11.958,1.185],.381,5);
    pau(F,neve,[v*5.74,9.756,1.178],[0,12.312,1.185],.16,5);
    entalhe(F,lapis,0,10.112,-.997,[[0,-.572],[v*5.428,-.811],[v*5.427,-.364],[0,1.88]],0,2.035,v);
 }
 const curva=(r,z)=>Array.from({length:23},(_,i)=>[r*cos(i*PI/22),5.214+r*sin(i*PI/22),z]);
 F.cor(ferro).curva(curva(4.317,1.671),.226,6);
 F.cor(sinal,0,1.24).curva(curva(4.316,1.886),.083,5);
 for(let j=0;j<15;j++){
   const t=.21+(PI-.42)*j/14;
   if(abs(t-PI*.5)<.257)continue;
   F.em(4.033*cos(t),5.214+4.033*sin(t),1.323);
   F.cor(gelo,.226,.337).lofa([[-.469-.25*(j%3),.011],[.17,.164]],5);F.sai();
 }
 F.em(0,9.707,1.889,PI*.5);
 F.cor(ferro,.463).lofa([[-.66,1.493],[.179,1.507]],8);
 F.cor(bronze,.313).lofa([[.174,1.392],[.268,1.347]],8);
 F.cor(casaca).lofa([[.25,1.243],[.325,1.217]],8);F.sai();
 floco(F,0,9.707,2.241,1.025,sinal,1.216);
 F.sai();
}
function ladeira(F,p){
 for(const v of D){
   pinaculo(F,4.989*v,0,.672,6.469,1.173,'355795');
   lampiao(F,3.116*v,2.728,1.487,1.1,sinal);
 }
 arco(F,0,0,.315,2.896,3.792,.771,2.279,aco);
 const q=Array.from({length:21},(_,j)=>[3.159*cos(j*PI/20),3.792+3.159*sin(j*PI/20),1.559]);
 F.cor(sinal,0,.91).curva(q,.073,6);
 bloco(F,casaca,0,3.526,-1.488,6.012,7.076,.51);
 for(const v of D)bloco(F,lapis,3.357*v,3.246,-1.176,1.237,6.711,.912);
 entalhe(F,'354a6b',0,6.643,-2.12,[[-4.35,-1],[4.35,-1],[4.35,.11],[0,1.269],[-4.35,.11]],0,2.113);
 entalhe(F,casaca,0,4.982,-1.429,[[-2.979,-1.228],[2.979,-1.228],[2.086,1.379],[0,1.958],[-2.086,1.379]],0,.294);
 for(const v of D)pau(F,bronze,[v*3.534,6.571,-.051],[0,7.942,-.051],.186);
 floco(F,0,6.627,1.712,.644,luz,.49);
 
 for(const v of D)for(let i=0;i<2;i++)bloco(F,bronze,1.35*v,1.111+i*2.76,-1.169,2.388,.177,.16);
 for(let j=0;j<3;j++){
   const t=j*PI/3;
   pau(F,sinal,[cos(t)*1.651,3.519+sin(t)*1.651,-1.109],[-cos(t)*1.651,3.519-sin(t)*1.651,-1.109],.048,5,.88);
 }
 p.ponta={x:0,y:.038,z:-1.283};
 p.ate=[[.524,.028,p.d*.48],[.547,.032,.77]];
}
function rocha(F,x,y,z,w,d,h,n,cor,topo=neve,plato=false){
 const frentes=plato?18:11;
 const aneis=plato?[[0,1.218],[.395,1.097],[.843,1.041],[.976,1.02],[1,1]]:[[0,1.111],[.338,.821],[.657,.527],[.782,.421],[.93,.201],[1,.051]];
 let u;
 for(const [j,[A,r]] of aneis.entries()){
   const v=Array.from({length:frentes},(_,i)=>{
      const t=i*TAU/frentes,k=1+sin(i*7.337+n)*.058+sin(i*4.17+n*3)*.035;
      return [x+w*(sin(t)*r*k+(plato?0:A*.171*sin(n))),y+h*A*(plato?1:1+.087*sin(n*3.1+i)),z+d*r*cos(t)*k];
   });
   if(u)for(let i=0;i<u.length;i++){
     const k=(i+1)%u.length,c=j>=(plato?4:3+(i%3===0))?topo:cor;
     F.cor(c).tri(u[i],u[k],v[k]);
     F.cor(i%4===0&&j<3?basalto:c).tri(u[i],v[k],v[i]);
   }
   u=v;
 }
 for(let i=0;i<u.length;i++)F.cor(topo).tri([x,y+h,z],u[i],u[(i+1)%u.length]);
}
function paço(F,x,y,z){
 F.em(x,y,z);
 for(let i=0;i<4;i++)laje(F,i%2?aco:cal,0,.352*i+.317,-.728*i,28.315-i*.443,17.866-i*1.7,.451);
 F.em(0,1.373,-2.821);
 for(let j=-1;j<=1;j++)morada(F,j*7.361,0,0,0,j+1,1.069,'paco');
 for(const u of D)for(const v of D)pinaculo(F,u*11.48,0,5.187*v,v===1?9.537:12.387,1.87,v===1?'b6383e':'3b5799');
 for(let j=0;j<6;j++){
   F.em((j-2.5)*3.201,0,4.786);
   F.cor('d7e8ef').lofa([[-.054,.66],[.582,.618],[.772,.407],[4.726,.397],[4.95,.594]],8);F.sai();
 }
 bloco(F,aco,0,5.229,5.051,19.937,.67,3.112);
 bloco(F,neve,0,5.597,5.041,20.036,.164,3.118);
 F.sai().sai();
}
function orla(cen,F){
 const e=cen.P.bacia.eixo,{oeste:O,leste:L,norte:N,sul:S}=e,C=(O+L)*.5,M=(N+S)*.5;
 const a=cen.P.andar,b=cen.P.bacia,y=cen.nivel;
 const A=O-59,leste=L+59,H=N-105,J=S+39;
 // Platô de pedra negra. O mar da Coroa fica a norte, entre as duas geleiras.
 plato(cen,F);
 ruas(cen,F);
 laje(F,'1f526f',C,-33.05,N-141,1250,846,11.9);
 for(const v of D){
   for(let j=0;j<8;j++){
     const z=H-67+j*58.836,x=(v<0?A:leste)+v*(99+28*(j%3));
     rocha(F,x,-43,z,77,66,98+37*(j%3)+17*sin(j),j+v*21,'414f68');
   }
   for(let j=0;j<4;j++)rocha(F,(v<0?O:L)+v*87,-39,M+(j-1.5)*53,35,45,43+6*(j%2),j*17+v*31,'394460');
 }
 for(let j=-6;j<=6;j++){
   const x=j*34.164,z=N-142-41.336*(j%3);
   rocha(F,x,-44,z,17+3*(j%3),15,j===1?70:22+5*(j%2),j+17,'287498',gelo);
   if(j===1)for(const v of D)rocha(F,x+v*9,-39,z+4,10,8,58,8+v,'488fa6',gelo);
   for(let k=0;k<2;k++){
     F.em(x-16*k,-34.221,N-70-37*k+14*sin(j*3),0,j*1.871);
     F.cor('74c5dd').lofa([[-2,15,8],[3,14,6],[3.71,12.83,5.9]],6);
     F.cor(neve).lofa([[3.52,13.335,6.054],[3.926,12.612,5.706]],6);
     F.sai();
   }
 }
 for(let j=0;j<6;j++)rocha(F,C+(j-2.5)*61,-41,J+168,72,85,83+27*(j%3),j,'435369');
 // Dois patamares no horizonte situam a ladeira e as Vésperas em lados opostos.
 for(const v of D){
   const x=lim(0,O+73,L-76)+(v<0?-32:37),z=N-59,h=v<0?15.614:8.965;
   const topo=h+(a?-.536:0);
   rampaAlta(F,x,z,y,topo);
   caminho(F,[x,z+50.335],[x,N+1.482],y+.033,5.976,'7f90ad');
   if(v>0)paço(F,x,topo,z-6);
   else if(!a){
     const [X,Z]=ponto(e,e.t,z-4,x),p=b.observatorio={k:'observatorio',x:X,y:topo,z:Z,t:e.t,h:.3,r:11,id:0};
     F.em(x,topo,z-4);B.MARCOS.x22(cen,F,p);F.sai();
     for(const v of D)pinaculo(F,x+v*13,topo,z-5,7.181,1.539,'a2333d');
   }else{
     for(let j=-1;j<=1;j++)morada(F,x+j*8.69,topo,z-5,0,j+3,1.209,'arquivo');
   }
   laje(F,aco,x,topo+.028,z+8,6.394,10.093,.166);
   for(const k of D){
     morada(F,x+k*9.294,topo,z+9.474,-k*.521,3,1.077,v>0?'paco':'arquivo');
     laje(F,cal,x+k*5.433,topo+.044,z+12.436,5.972,1.982,.187);
   }
 }
}
function aurora(cen){
 const m=new T.Mesh(new T.CylinderGeometry(496,496,182,121,1,true),new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:cen.tempo},
   vertexShader:'varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 uvv;uniform float t;
   void main(){
     float x=uvv.x*6.28318,h=uvv.y-.225-.071*sin(x*6.+t*.16)-.056*sin(x*21.+t*.234)-.103*cos(x*3.-t*.132);
     float veil=exp(-abs(h)*(h<0.?44.:6.8))*(.69+.11*sin(x*94.+t)+.065*sin(x*387.+t*.58));
     vec3 c=mix(vec3(.041,.68,.56),vec3(.491,.155,.623),smoothstep(.012,.227,h));
     gl_FragColor=vec4(c,veil*smoothstep(.0,.11,uvv.y)*smoothstep(1.,.721,uvv.y)*.786);
   }`
 }));
 m.position.y=107;cen.g.add(m);
}
// A base segue a orla rochosa. As torres e a trilha usam o mesmo eixo,
// com postes entre as nove rondas das Vilas Externas.
function corteDePedra(F,A,B,cor){
 for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length;
   F.cor(i%4?cor:basalto).tri(A[i],A[j],B[i]);
   F.cor(i%3?cor:'53627e').tri(A[j],B[j],B[i]);
 }
}
function caminho(F,p,q,y,w,c,d=.173){
 const [x,z]=p,[u,v]=q,r=hypot(u-x,v-z);
 F.em((x+u)*.5,y,(z+v)*.5,0,atan2(u-x,v-z));
 laje(F,c,0,0,0,w,r+.273,d);F.sai();
}
function rampaAlta(F,x,z,y,topo){
 // Perfil quebrado com espigão de acesso na frente. A escada nasce na rua
 // e assenta no patamar da última fiada, livre da face rochosa.
 const borda=[[0,21],[8,21],[17,18],[25,15],[28,9],[31,2],[29,-7],[24,-15],[18,-22],[2,-25],[-14,-22],[-26,-16],[-31,-9],[-30,2],[-26,14],[-18,17],[-9,21]];
 function contorno(h,r,k){return borda.map(([a,b],i)=>[x+r*a,h,z+r*b+k*sin(i*12.13)])}
 let A=contorno(y-3.07,1.132,.647);
 for(const [h,r,c,f] of [[.376,1.079,'434e69',.817],[.478,1.113,'293551',.67],[.742,1.019,'4c566e',.51],[.918,1.051,'6e778b',.46],[.97,1.016,'b5cadc',.197],[1,1,neve,0]]){
   const Q=contorno(mist(y,topo,h),r,f);
   corteDePedra(F,A,Q,c);
   A=Q;
 }
 for(let j=0;j<A.length;j++)F.cor(neve).tri([x,topo,z],A[j],A[(j+1)%A.length]);
 const D=29.751,g=20.782;
 escadaria(F,x,y+.021,z+g+D*.5,0,7.383,topo-y+.014,D);
 laje(F,aco,x,topo+.059,z+16.731,6.73,8.68,.164);
 for(const v of [-1,1]){
   for(let j=0;j<3;j++){
     const X=x+v*(6.676+9.347*j),Z=z+21.174-3*j;
     rocha(F,X,y-2.71,Z,3.966,3.649,(topo-y)*(.717-.159*j)+3,j*5,'475976',neve);
     tuia(F,X+v*2.571,y,Z+7.312,4.211+1.929*j);
   }
   for(let j=0;j<4;j++){
     const u=(j+.334)/4;
     blocoEntre(F,'4c5b74',x+4.58*v,z+g+D*u,1.078,1.457,y-.101,mist(topo,y,u)+1.064);
     lampiao(F,x+4.58*v,mist(topo,y,u)+1.534,z+g+D*u,1.073);
   }
 }
}
function plato(cen,F){
 const e=cen.P.bacia.eixo,{oeste:O,leste:L,norte:N,sul:S}=e,C=(O+L)*.5,M=(N+S)*.5-25;
 const y=cen.nivel,rx=(L-O)*.5+55,rz=(S-N)*.5+71;
 const curva=(t,l,ir=0)=>{
   const pi=t=>Math.sign(t)*Math.pow(abs(t),.532);
   const v=(1.9+ir)*sin(t*9+.764)+ir*1.12*sin(t*17+.73);
   return [C+pi(sin(t))*(rx+l+v),M+pi(cos(t))*(rz+l+v*.715)];
 };
 const anel=(l,h,q=0,n=99)=>Array.from({length:n},(_,i)=>{
   const [x,z]=curva((i+.25)*TAU/n,l,q);return [x,h,z];
 });
 let A=anel(22,-38,9);
 for(const [l,h,q,c] of [[16,-23,7,'313951'],[7,-15,6,'465776'],[11,-14,5,'292f48'],[5,y-1.321,5,'7185a3'],[0,y,5,neve]]){
   const B=anel(l,h,q);corteDePedra(F,A,B,c);A=B;
 }
 for(let j=0;j<A.length;j++)F.cor('b4c6d8').tri([C,y,M],A[j],A[(j+1)%A.length]);
 const b=cen.P.bacia;b.anel=[];
 // As nove torres de ronda voltam as portas à própria trilha.
 const n=90;
 for(let i=0;i<n;i++){
   const t=(i+.263)*TAU/n,u=t+TAU/n;
   const U=curva(t,-23),V=curva(u,-23),mi=curva(t,-34),mf=curva(u,-34);
   const mr=atan2(mf[0]-mi[0],mf[1]-mi[1]),d=hypot(mf[0]-mi[0],mf[1]-mi[1]);
   if(i%10===1){
     const [x,z]=curva(t,-14),a=atan2(U[0]-x,U[1]-z),[X,Z]=ponto(e,e.t,z,x);
     const p={k:'lanterna',x:X,y,z:Z,t:e.t+a,longe:true,h:.3,id:i,r:4.11};
     b.anel.push(p);
     F.em(x,y,z,0,a);B.MARCOS.x22(cen,F,p);F.sai();
     caminho(F,[x+3.874*sin(a),z+3.874*cos(a)],U,y+.036,2.198,'91a7bf');
   }else if(i%2){
     const [x,z]=curva(t,-12);
     for(let j=-1;j<2;j++){
       const recuo=1.771*sin(1.3*i+j*4.19);
       tuia(F,x+5.052*j*sin(mr)+recuo*cos(mr),y,z+5.052*j*cos(mr)-recuo*sin(mr),6.347+1.372*((j+i*5)%4));
     }
   }
   caminho(F,U,V,y+.049+(i%3)*.006,3.311,i%2?'8fa2b6':'96a8bd');
   const uu=atan2(V[0]-U[0],V[1]-U[1]);
   if(i%2===0){
     const x=U[0]+1.52*cos(uu),z=U[1]-1.52*sin(uu);
     bloco(F,ferro,x,y+.83,z,.164,1.714,.164);lampiao(F,x,y+1.982,z,.758);
   }
   // A muralha vira com o relevo. Vãos de ronda seguem os acessos ao anel.
   if(mi[1]<N-9||abs(mi[0]-C)>(L-O)*.5+30||d<1.41)continue;
   F.em((mi[0]+mf[0])*.5,y,(mi[1]+mf[1])*.5,0,mr);
   const h=6.457+.427*sin(i*.77);
   if(i%10===1){
     F.em(0,0,0,0,PI/2);arco(F,0,0,0,2.281,3.132,.617,1.972,pedra);
     for(const v of D){
       const q=d*.5-2.87;
       if(q>.1)bloco(F,pedra,v*(2.85+q*.5),h*.5-.012,0,q+.33,h+.096,1.689);
     }
     F.sai();
   }else bloco(F,'677893',0,h*.5-.067,0,1.719,h+.127,d+.88);
   bloco(F,basalto,0,h,0,2.067,.551,d+.631);
   laje(F,neve,0,h+.411,0,2.097,d+.578,.162);
   if(i%5===3)pinaculo(F,0,.072,0,9.176,1.992,vinho);
   else for(let j=1;j<4;j++)bloco(F,pedra,0,h+.649,(j/4-.5)*d,1.234,.872,min(1.698,d*.148));
   F.sai();
 }
}
function ruas(cen,F){
 const P=cen.P,e=P.bacia.eixo,y=cen.nivel,O=e.oeste,L=e.leste,S=e.sul,N=e.norte;
 const ocupados=P.formas.map(p=>p.pts.map(([x,z])=>noMonte(e,x,z)));
 function reservar(p){ocupados.push(poligono(p).map(([x,z])=>noMonte(e,x,z)))}
 for(const p of P.bacia.lotes)reservar(p);
 for(const p of e.casas){
   const [x,z]=ponto(p,p.t,(p.folga-3.286*p.k-5.7)*.5);
   reservar({...p,x,z,d:p.folga+3.286*p.k+5.7});
 }
 const livres=e.vilas=[];
 const xmin=O+11,xmax=L-11;
 function livre(x,z,w,d){
   const q={x,z,w,d,t:0},A=poligono(q);
   if(ocupados.some(B=>!separado(A,B,.109)))return false;
   ocupados.push(A);return true;
 }
 // Ruas paralelas em cotas baixas, com duas faces sobre uma calçada comum.
 let casas=0;
 for(let i=0;i<=floor((xmax-xmin)/11.189);i++){
   const x=i%2===0?xmin+11.189*floor(i/2):xmax-11.189*floor(i/2);
   for(let j=0,z=N+17;z<S-5;j++,z+=15.691){
     const k=i+j*3,frente=j%2===0?1:-1;
     if(!livre(x,z,10.683,15.491))continue;
     const guarda=x>-4&&z>N+35,livro=P.andar===1;
     const tipo=livro?'arquivo':guarda?'guarda':'loja';
     const c=y+.049+(k%3)*.008;
     F.em(x,c,z,0,frente===1?0:PI);
     // Calçada compactada na neve e entrada de pedra.
     laje(F,'8c9cb4',0,0,5.864,10.661,3.731,.189);
     laje(F,'b1bcc5',0,.024,2.571,2.784,3.134,.219);
     if((i+3*j)%5===1||casas>53){
       for(const v of D)tuia(F,v*1.973,-.11,-.211+v*2.14,6.384+2.27*v);
       laje(F,pinho,0,.623,3.558,4.632,.677,.125);
       for(const v of D)bloco(F,madeira,v*1.639,.236,3.533,.216,.793,.428);
     }else{
       casas++;casario(F,k,tipo);
       if(guarda&&k%2===1){
         bloco(F,basalto,3.996,.14,1.203,1.1,.414,2.95);
         for(let a=-1;a<=1;a++)lanca(F,3.962,.315,1.22+a*.889,.867);
       }else tuia(F,-4.147,-.164,-4.677,3.542);
     }
     F.sai();
     livres.push({x,z,tipo});
   }
 }
 // Pequenas manchas de pinho nas folgas das ruas e atrás das oficinas.
 for(let i=0,x=O+4;x<L-3;i++,x+=7.745)for(let j=0,z=N+7;z<S-1;j++,z+=8.723){
   if((i+2*j)%4===0||!livre(x,z,5.427,5.793))continue;
   const h=4.736+((i*7+11*j)%4)*1.194;
   tuia(F,x+.718*sin(5*i+j),y,z+.771*cos(2.338*i-4*j),h);
   if((i+j)%2===0)tuia(F,x+1.98,y,z-1.613,h*.491);
 }
}
// Silhuetas das vilas e dos pinhais atrás das ruas.
function tuia(F,x,y,z,h){
 F.em(x,y,z,0,sin(x*.73+z),0,h);
 F.cor(madeira).lofa([[-.037,.054],[.231,.047]],5,{t0:0,t1:0});
 for(let i=0;i<3;i++){
   const r=.292-i*.061,k=i*.219+.171;
   F.cor(i%2?'173947':'2d4c58').lofa([[k,r],[k+.082,r*.861]],6,{t1:0});
   F.cor(neve).lofa([[k+.076,r*.883],[k+.392,.003]],6,{t0:0,t1:0});
 }
 F.sai();
}
function casario(F,k,tipo){
 const a=tipo==='arquivo',g=tipo==='guarda';
 const c=a?'bccce3':g?'8494af':['b78c71','976a51','cfa37d'][k%3],teto=a?'3e568b':g?lapis:vinho,h=a?7.738:g?3.812:4.458+.783*(k%3),r=a?3.417:g?1.54:2.758;
 F.em(0,-.087,-.922);
 bloco(F,basalto,0,.327,0,7.336,.753,6.538);
 bloco(F,c,0,h*.51+.227,0,6.83,h-.278,6.229);
 entalhe(F,c,0,h+.044,-3.099,[[-3.414,0],[3.414,0],[0,r]],0,6.197);
 telha(F,h+.057,6.837,6.271,r,teto);
 bloco(F,madeira,0,1.215,3.172,1.71,2.441,.286);
 bloco(F,teto,0,2.578,3.284,2.332,.331,.516);
 for(const v of D){
   bloco(F,teto,v*2.239,1.938,3.157,1.153,1.647,.225);
   bloco(F,luz,v*2.239,1.943,3.277,.831,1.337,.112,.927);
   if(!g)bloco(F,luz,v*1.538,h-1.216,3.142,.73,1.047,.124,.737);
   bloco(F,luz,v*3.418,1.973,0,.116,1.179,1.054,.862);
 }
 F.sai();
}
function insetos(cen,p,x,y,z,n){
 // Os insetos mantêm-se próximos das janelas. Corpo e asas em uma única chamada.
 const M=new Forma(13);
 for(let j=0;j<n;j++){
   const s=M.a.length;
   for(const v of D){
     const P=[[0,.022,0],[v*.218,.157,.041],[v*.296,.053,.067],[v*.124,-.031,.026],[v*.164,-.161,.042],[v*.053,-.127,.011],[0,-.055,0]];
     for(let i=1;i+1<P.length;i++)M.cor(i%2?'b6fcfb':'e6fff4',0,.914).tri(P[0],P[i],P[i+1]);
   }
   pau(M,bronze,[0,-.093,0],[0,.087,0],.032,4,.71);
   for(let k=s;k<M.a.length;k+=4)M.a[k]=j;
 }
 const m=movel(cen,p,[x,y,z],M,'Mariposas de Fulgor');
 m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
 m.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.836,side:T.DoubleSide,depthWrite:false});
 m.material.onBeforeCompile=function(s){
    s.uniforms.t=cen.tempo;
    s.vertexShader='attribute vec4 aux; uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float i=aux.x, u=t*(1.143+.067*i)+2.378*i;
      float a=.63+.56*sin(27.51*t+1.721*i);
      transformed.z+=abs(position.x)*sin(a);
      transformed.x*=cos(a);
      transformed+=vec3(.53*sin(1.327*u)+.24*sin(2.29*u),.471*cos(u)+.375*cos(1.863*u),.23*sin(u*1.57));
    `);
 };
}
// A tese, as bancadas e a luz do Observatório. Não criam comandos de batalha.
function leitura(cen,p){
 const {foco:q,direcao:n}=p;
 const V=new T.Vector3(n.x,n.y,n.z),Q=new T.Vector3(q.x,q.y,q.z);
 const foco=new Forma(579);
 for(let j=0;j<4;j++){
   foco.em(0,0,0,0,0,j*PI/4);
   const r=j%2===0?.997:.606;
   foco.cor('ffbfdf',0,1.616).lofa([[-r,0],[0,.127],[r,0]],4);
   foco.sai();
 }
 const M=movel(cen,p,Q.clone().addScaledVector(V,3.82).toArray(),foco,'Leitura de aurora');
 const medidor=new Forma(899);
 medidor.cor('ff9adc',0,1.042).curva([Q.toArray(),Q.clone().addScaledVector(V,3.824).toArray()],.065,6);
 movel(cen,p,[0,0,0],medidor,'Eixo da lente');
 cen.movimentos.push(t=>{M.scale.setScalar(.89+.121*sin(t*2.21));M.rotation.z=t*.217;});
 for(const [j,o] of p.aneis.entries()){
   const R=new T.Vector3(o.normal.x,o.normal.y,o.normal.z),U=new T.Vector3(0,0,1).cross(R).normalize(),W=R.clone().cross(U);
   const A=new Forma(782);volume(A,j===1?mecha:gelo,0,0,0,.166,.142,.163,1.784);
   const feixe=movel(cen,p,[0,0,0],A,'Índice do aro '+j);
   cen.movimentos.push(t=>{
     const a=t*(j===1?-.411:.387)+1.68*j;
     const P=new T.Vector3(0,o.centro.y,0).addScaledVector(R,.482).addScaledVector(U,cos(a)*o.raio).addScaledVector(W,sin(a)*o.raio);
     feixe.position.set(...noLote(p,P.toArray()));
   });
 }
}
function aula(cen,F,p){
 const m=p.mestre,u=p.aluno,g=p.guia;
 F.em(0,m.y,0);
 pessoa(F,m.x-1.368,m.z+.328,.438,'mestre',1.094);
 F.sai();
 F.em(0,u.y,0);
 pessoa(F,u.x,u.z,2.384,'aluno',1.124);
 F.sai();
 cabide(F,g.x,g.y,g.z,.967,true);
 // Da anotação do aluno à capa presa ao cavalete.
 const c=p.caderno;
 F.cor(fio,0,.833).curva([[c.x+.54,c.y+.034,c.z],[.846,1.683,-1.893],[1.266,1.2,-2.017],[1.796,.552,-2.047],[2.273,.451,-1.897],[2.642,.611,-1.156],[2.817,1.327,-.528],[3.216,1.311,-.221],[3.399,1.316,.267],[3.487,1.235,.45],[3.681,.984,.887],[3.811,.968,1.347],[3.829,.761,1.981],[4.155,.554,2.87],[4.94,.738,3.095],[5.913,1.563,2.986]],.038,6);
 p.ponta={x:5.948,y:1.631,z:3.011};
 p.entre=[[5.94,.722,3.233],[5.673,.397,3.448],[3.43,.389,3.556],[2.04,.393,3.614],[1.386,.395,3.725],[1.332,.395,4.105],[1.33,.388,4.161],[1.328,.362,4.173],[1.322,.245,4.171],[1.318,.211,4.179],[1.285,.215,4.512],[1.283,.209,4.572],[1.28,.184,4.581],[1.275,.063,4.581],[1.269,.031,4.589],[1.227,.022,4.724],[1.12+.17*p.l,.019,4.991],[p.l,.012,p.d*.5+p.recuo+.053]];
 for(const j of [0,p.janelas.length-1]){
   const q=p.janelas[j];
   if(q)insetos(cen,p,q.x,q.y,q.z+.622,5);
 }
}
function arquivo(F,w,d){
 const h=5.15;
 cobertura(F,w-.257,d-.287,h,lapis);
 F.em(0,0,-d*.5+.662);
 for(let i=0;i<5;i++){
   const y=.262+i*.757;
   bloco(F,madeira,0,y,0,w-.952,.143,.74);
   for(let j=-2;j<=2;j++){
      if(i===2&&j===0)continue;
      livros(F,j*1.024-.32,y+.069,.058,5,0,.889);
   }
 }
 ordem(F,0,1.857,.043,0,.747);
 F.sai();
 for(const v of D)lampiao(F,v*(w*.5-.427),3.279,d*.5-.14,.922,sinal);
}
function instrumento(F,tocha){
 mesa(F,4.616,.96,.433,1.431,madeira);
 if(tocha){
   for(const v of D){
     ordem(F,1.613*v,.964,.436,.127*v,.92);
     for(let j=0;j<3;j++){
       const h=.582+.149*j, x=v*(.437+j*.237);
       tora(F,linho,x,.961,.393,.076,h);
       volume(F,luz,x,.966+h,.393,.066,.153,.074,1.351);
     }
   }
   bloco(F,lapis,0,2.431,-1.102,1.379,4.947,.392);
   floco(F,0,3.456,-.842,.654,bronze,.627);
   return;
 }
 ordem(F,-1.361,.962,.481,-.147,.947);
 carretel(F,-.576,.963,.646,.97);
 F.em(.896,.966,.406);
 tora(F,ferro,0,0,0,.761,.263,9);
 for(const v of D)pau(F,bronze,[v*.431,.202,0],[v*.876,1.104,0],.069);
 F.em(0,1.133,0,PI*.5);
 aro(F,bronze,0,0,0,.87,.076,20);
 aro(F,aco,0,0,0,.584,.046,16);
 for(let j=0;j<3;j++)pau(F,bronze,[.834*cos(j*PI/3),0,.834*sin(j*PI/3)],[-.834*cos(j*PI/3),0,-.834*sin(j*PI/3)],.039);
 F.sai();
 volume(F,sinal,0,1.133,0,.136,.141,.151,.879);
 F.sai();
}
function entradaCripta(cen,F,p){
 p.aberta=cen.P.andar===2;B.MARCOS.x22(cen,F,p);
 p.ponta={x:0,y:.03,z:1.151};
 // Junta de oito faces exatamente sobre a aresta final do segmento da oficina.
 const a=p.linha.entrada,Y=a.y;
 const q=(z,y)=>Array.from({length:8},(_,i)=>{
   const t=(i+.5)*PI/4,r=.042/cos(PI/8);return [r*cos(t),y+r*sin(t),z];
 });
 F.cor(fio,.11,.73).pele([q(.88,Y),q(.923,Y),q(1.151,.03)],{t0:0,t1:0});
 // A luva de latão fecha a mudança de seção entre o fio de rua e o da porta.
 F.em(0,.03,1.151,PI*.5);
 F.cor(bronze,.644).lofa([[-.072,.056],[-.053,.072],[.05,.072],[.073,.055]],8);
 F.sai();
 if(p.aberta){
   retorno(F,p);
   F.cor(fio,.11,.73).pele([q(-4.324,.027),q(-1.318,.029),q(-.931,Y),q(-.88,Y)],{t0:0,t1:0});
   p.entre=[[.227,.026,1.92],[.893,.027,3.091],[p.l,.023,4.267]];
 }else{
   p.ate=[[.838,.019,p.d*.5+.017],[.371,.024,3.056],[.068,.026,1.951]];
 }
}
function estudo(cen,p,F){
 if(p.k==='academia'){B.MARCOS.x22(cen,F,p);aula(cen,F,p);}
 else if(p.k==='observatorio'){
   B.MARCOS.x22(cen,F,p);leitura(cen,p);
   laje(F,cal,0,.028,9.881,4.586,3.024,.169);
   for(const v of D){
     F.em(5.976*v,0,7.277);
     for(let i=0;i<2;i++)tora(F,i?lapis:pedra,0,.243*i,0,1.209-i*.173,.264);
     floco(F,0,.239,1.094,.181);
     F.cor(sinal,.29,.351).lofa([[.467,.362],[1.817,.637],[3.455,.014]],6);
     F.sai();
   }
 }else if(p.k==='cripta')entradaCripta(cen,F,p);
 else if(p.k==='arquivo')arquivo(F,p.w,p.d);
 else if(p.k==='instrumentos'||p.k==='velas')instrumento(F,p.k==='velas');
 else banca(F,p);
}
function galeria(cen,c,i,F,pt,w,ini,fim){
 const t=yaw(c),n=max(2,round((fim-ini-1.534)/6.36)),L=(fim-ini-1.534)/n;
 // O vidro repousa sobre os arcos transversais. A cumeeira corre paralela ao piso.
 const R=w+.063,h=4.682,altura=h+R+.67;
 for(let j=0;j<=n;j++){
   const u=ini+.767+j*L;
   F.em(...pt(0,u),0,t);
   arco(F,0,-.024,0,R,h,.639,.978,lapis,9);
   for(const v of D){
     const X=v*(R+.342);
     for(const y of [1.337,4.128])bloco(F,bronze,X,y,0,.869,.216,1.072);
     bloco(F,sinal,X,2.848,0,.714,1.317,.693,.42);
   }
   if(j%2===0){
     bloco(F,bronze,0,altura-1.018,0,.093,1.933,.089);
     lampiao(F,0,altura-2.36,0,1.282);
     for(const v of D)for(const u of D)pau(F,bronze,[0,altura-1.936,0],[v*.572,altura-2.594,u*.571],.046);
   }
   F.sai();
   if(j===n)continue;
   for(const v of D){
     const P=(x,y,z)=>pt(v*x,u+z,y);
     for(const [x,y] of [[.031,altura],[2.412,altura-.878],[R+.432,h]])pau(F,bronze,P(x,y,0),P(x,y,L),.097,6);
     const faces=[P(.019,altura-.13,0),P(.019,altura-.13,L),P(2.434,altura-1.045,L),P(2.434,altura-1.045,0)];
     F.cor(j%2?'4b80a3':'32658e',.286,.167).quad(...(v>0?faces.reverse():faces));
     if(i===0){
       const X=R+.673;
       const b=pt(v*X,u+L*.5);
       F.em(...b,0,t+(v>0?-PI*.5:PI*.5));
       const d=L-.863;
       bloco(F,lapis,0,2.694,0,d+.178,5.593,.536);
       for(let k=-1;k<=1;k++)janelinha(F,k*d*.309,3.186,.268,d*.204,2.683,(k||j%2)?sinal:luz,true);
       bloco(F,bronze,0,5.289,0,d+.219,.327,.812);
       F.sai();
     }
   }
 }
}
// Escada de pedra que sobe, para trás do umbral, até os vitrais da Academia.
// Os sete metros livres além da soleira ficam reservados pela planta.
function retorno(F,p){
 const z=p.d*.5,n=10,h=.229,d=.497,c=4.847,f=c+n*d;
 const passo=(j,l)=>.479*sin(j*.226)+.092*l;
 const guia=[];
 const A=4.324,G=11.636;
 blocoEntre(F,lapis,0,-(z+G)*.5,10.13,G-z+.017,-13.412,-.091);
 laje(F,calota,0,-.013,-(z+c)*.5,9.713,c-z+.031,.432);
 for(let j=0;j<n;j++){
   const k=c+j*d,y=(j+1)*h,X=passo(j,0);
   blocoEntre(F,j%3?'64718a':'75849a',0,-k-d*.5,8.122,d+.009,-.126-j*.006,y);
   guia.push([X,y-h+.022,-k+.036],[X,y-.028,-k+.032],[X,y+.024,-k+.018],[X,y+.027,-k-.037]);
   for(const v of D){
     bloco(F,bronze,v*2.674,y-.012,-k-.016,1.676,.054,.066,.113);
     bloco(F,ferro,v*3.737,y+.053,-k-d*.5,.512,.317,d+.017);
     if(j===2||j===8)lampiao(F,v*3.739,y+.763,-k-.236,1.178,'ffd578');
   }
 }
 const H=n*h;
 blocoEntre(F,lapis,0,-(f+G)*.5,9.65,G-f,-.136,H-.012);
 for(const v of D){
   bloco(F,lapis,v*4.741,3.796,-(z+G)*.5,1.572,8.687,G-z);
   for(let j=0;j<3;j++){
      const z=-5.58-j*2.611;
        bloco(F,aco,v*4.17,3.651,z,.927,8.557,.807);
        bloco(F,bronze,v*4.169,6.452,z,1.211,.451,1.106);
        bloco(F,gelo,v*3.688,4.693,z,.152,2.079,.508,.541);
   }
 }
 bloco(F,lapis,0,4.112,-G,11.443,8.963,.676);
 arco(F,0,H-.121,-G+.639,2.697,3.122,.653,.587,basalto,13);
 for(const v of D){
   bloco(F,ferro,v*1.332,H+1.707,-G+.496,2.628,3.567,.228);
   for(let i=0;i<3;i++)bloco(F,'ffd675',v*(.535+i*.813),H+2,-G+.639,.538,2.137,.133,.778);
   for(const y of [.511,3.282])bloco(F,bronze,v*1.333,H+y,-G+.647,2.656,.171,.236);
 }
 bloco(F,calota,0,8.841,-6.728,11.598,1.616,9.912);
 arco(F,0,0,-3.029,3.887,4.883,.833,1.166,lapis,15);
 F.em(0,6.715,-G+.669,PI*.5);
 tora(F,ferro,0,0,0,1.213,.237,12);
 tora(F,lapis,0,.209,0,1.031,.149,12);
 F.sai();
 floco(F,0,6.672,-G+1.115,.892,luz,.837);
 p.retorno={base:A,metros:G-A,n,h,d,f,topo:H};
 guia.push([.761,H+.026,-10.378],[.117,H+.024,-10.924]);
 F.cor(fio,.071,.747).curva([[0,.027,-A],...guia],.043,8,{t0:0,t1:0});
}
// O gelo mais velho envolve a câmara funda. A luz vem de suas fraturas e dos Servos.
const geada='6cebd6',calota='225a75',lagoa='318297',sombraFria='142743',topazio='42c9d7';
function faceta(F,x,y,z,r,h,k,c=lagoa){
 F.em(x,y,z,0,k);
 const v=h<0?-1:1,a=h*-.085;
 F.cor(c,.176,.104).lofa([[a,r,r*.83],[h*.676,r*.804,r*.711,r*.49,.024],[h,.016,.021,r*.613,.018]],5);
 const p=[[.073*r,a,.652*r],[.555*r,h*.67,.572*r],[.613*r,h,.018]];
 F.cor(gelo,.09,.228).curva(p,[.091*r,.058*r,.008],4);
 F.sai();
}
function votiva(F,x,y,z,h=1){
 F.em(x,y,z,0,0,0,h);
 tora(F,bronze,0,-.059,0,.164,.115);
 tora(F,osso,0,.034,0,.123,.594);
 volume(F,mecha,0,.717,0,.079,.162,.091,1.275);
 F.sai();
}
function lapide(F,x,y,z,h,r=0){
 F.em(x,y,z,0,r,0,h/3);
 bloco(F,basalto,0,.127,0,2.038,.335,1.175);
 bloco(F,aco,0,.394,0,1.79,.247,.871);
 const A=(w,b,t)=>[[-w,b],[w,b],[w,t-.489],[0,t],[-w,t-.489]];
 for(const [c,w,b,t,z] of [[fundo,.793,.489,3.388,-.297],[bronze,.642,.603,3.176,.297],[calota,.587,.651,3.109,.38]])
  entalhe(F,c,0,0,z,A(w,b,t),0,z<0?.598:.092);
 floco(F,0,2.354,.499,.399,gelo,.411);
 for(let j=0;j<4;j++){
    const n=[5,4,5,2][j];
    for(let i=0;i<n;i++){
      const w=.127+.017*sin(i+j),y=1.696-j*.204;
      bloco(F,nacar,(i-n*.5+.5)*.188,y,.48,w,.077,.032,.149);
    }
 }
 for(const v of D)votiva(F,v*.757,.291,.351,v<0?.93:.719);
 F.sai();
}
function servo(cen,p,F,x,z,h,t){
 const G=new Forma(160),c='4b9fbb',d='b3fff4';
 G.em(0,0,0,0,0,0,h);
 for(const v of D){
   G.cor(lagoa,.093,.288).curva([[.237*v,.86,0],[.222*v,.487,.118],[.242*v,.082,.162]],[.198,.131,.067],5);
   G.cor(gelo,.071,.419).curva([[.464*v,1.479,0],[.543*v,1.173,.21],[.273*v,1.319,.54]],[.166,.115,.073],6);
   volume(G,d,.223*v,1.316,.555,.086,.093,.12,.713);
   G.cor(c,.162,.293).lofa([[.157,.072,.059,.421*v,-.211],[1.204,.252,.239,.396*v,-.098],[1.573,.198,.155,.412*v,.023]],5);
 }
 G.cor(c,.177,.367).lofa([[.559,.358,.247],[1.081,.312,.216],[1.491,.507,.276],[1.618,.278,.181]],7);
 G.cor(topazio,.121,.314).lofa([[1.511,.19,.186],[1.73,.319,.298],[2.015,.345,.341],[2.277,.034,.109,0,-.067]],8);
 G.cor(calota,.11,.07).lofa([[1.603,.052,.115,0,.214],[1.928,.216,.137,0,.218],[2.051,.148,.097,0,.212]],6);
 for(const v of D){
   bloco(G,d,.091*v,1.868,.346,.084,.033,.057,1.193);
   G.cor(d,.094,.826).curva([[0,.793,.213],[.142*v,1.148,.262],[.164*v,1.352,.286],[.389*v,1.519,.208]],.026,4);
 }
 G.sai();
 const M=movel(cen,p,[x,.067,z],G,'Servo de Essência',t);
 const A=new Forma(331);
 A.cor(d,.019,1.574).lofa([[-.372,0],[.058,.171],[.312,.042]],6);
 const Q=movel(cen,p,[x,0,z],A,'Luz interior',t);
 cen.movimentos.push(u=>{
   const a=.5+.5*cos(1.011*u+x*.543),Y=.056+.135*a;
   M.position.y=p.y+Y;
   Q.position.set(...noLote(p,[x+.49*h*sin(t),1.414*h+Y,z+.49*h*cos(t)]));
   Q.scale.setScalar(h*(.688+a*.267));Q.rotation.y=u*.633;
 });
}
function silencio(cen,p,F){
 const h=5.622;
 for(const v of D){
   arco(F,v*3.606,0,-2.929,2.643,h,.951,1.247,calota,13);
   for(let j=-1;j<=1;j++)lapide(F,v*(3.21+j*1.726),0,-2.669,j?2.656:3.517,-v*.136);
   for(let j=0;j<3;j++)faceta(F,v*(6.381+.37*sin(j*3.31)),0,.127+j*1.482,.766,3.832+sin(j*2.764),v*1.443);
   for(let j=0;j<4;j++)votiva(F,v*(.591+j*.332),0,-.208+.191*cos(j),.63+.283*cos(j*3.258));
   servo(cen,p,F,v*3.416,.398,v<0?1.257:1.136,-v*.859);
 }
 const A=new Forma(491);
 for(let j=0;j<4;j++){
   const z=j*.181;
   A.cor(gelo,.014,.323).curva([[-.97,.14,z],[0,.031,z+.036],[.61,.071,z],[1.14,.161,z-.261]],[.001,.017,.015,.001],4);
 }
 const V=movel(cen,p,[0,0,0],A,'Corrente na cripta');
 cen.movimentos.push(t=>{
   const a=(t*.173)%1;
   V.position.set(...noLote(p,[11.19*(a-.5),.718+.192*sin(t*2.212),2.912+.356*cos(.625*t)]));
   V.scale.setScalar(sin(a*PI));
 });
}
function costura(cen,p,F){
 const s=cen.P.salas[p.id];
 const y=0,z=-.576,X=.35;
 // O mesmo cavalete de Inácia. A agulha do inimigo fica fora do cenário.
 p.ponta={x:X+1.143,y:1.367,z:z+.343};
 p.ate=[[p.l,.024,p.d*.5+.023],[1.277,.029,3.629],[1.835,.03,2.403],[2.04,.048,1.314],[1.988,.23,.545],[1.707,.914,.117]];
 const estado=cen.sinais.costura={reparada:false,neve:1,pontos:0};
 const muda=[];
 for(const pronta of [false,true]){
   const G=new Forma(821);cabide(G,0,0,0,1,!pronta);
   const m=movel(cen,p,[X,y,z],G,pronta?'Proteção refeita':'Bainha desfeita');m.visible=pronta===false;muda.push(m);
 }
 pessoa(F,2.586,.197,-.917,'inacia',1.149);
 tora(F,bronze,3.141,-.033,1.211,.322,.146);
 tora(F,ferro,3.141,.091,1.211,.221,.293);
 lampiao(F,3.141,.761,1.211,.853,'ffc578');
 for(const v of D){
    const x=v*6.86;
    bloco(F,calota,x,.107,1.533,1.137,.244,4.92);
    bloco(F,lapis,v*4.78,.195,3.853,4.73,.408,.352);
    for(let j=0;j<3;j++)votiva(F,v*(3.125+j*.374),.39,3.854,.617+.338*cos(1.76*j));
 }
 for(const v of D){
   lapide(F,v*5.73,0,-2.186,3.772,-v*.284);
   for(let j=0;j<3;j++)votiva(F,v*(5.57+j*.412),0,-1.083+.284*sin(j*2.32),.61+.377*sin(j*1.67));
   for(let j=0;j<3;j++)faceta(F,v*(6.861+.373*sin(j*2.45)),0,.226+1.326*j,.438,1.311+.781*sin(3.57*j+.6),j*1.23);
 }
 arco(F,0,0,-2.618,3.934,4.264,.814,1.243,calota,15);
 const neveiros=new Forma(131);
 for(const [x,z,t] of [[-3.663,1.201,.793],[-2.758,-.539,.518],[4.147,1.624,-.843]]){
   pessoa(F,x,z,t,'ronda',1.111);
   neveiros.em(x,0,z,0,t,0,1.111);
   for(const v of D)volume(neveiros,sal,v*.444,0,0,.242,.107,.262);
   neveiros.sai();
 }
 const N=movel(cen,p,[0,1.606,0],neveiros,'Neve da ronda');
 const E=[];
 for(let j=0;j<4;j++){
   const G=new Forma(299);
   G.em(0,0,0,0,0,j*PI/2);
   G.cor(mecha,.027,1.411).curva([[0,.017,0],[.098,.212,0],[0,.497,0],[-.098,.212,0],[0,.017,0]],.037,6);
   G.sai();
   const M=movel(cen,p,[X,1.343,z+.421],G,'Ponto '+(j+1));M.visible=false;E.push(M);
 }
 cen.movimentos.push(t=>{
   const u=s.fimT||0;
   const pronta=u>=2.146;
   const pontos=min(4,max(0,1+floor((u-1.141)/.334)));
   const k=lim((3.779-u)/1.545,0,1);
   Object.assign(estado,{reparada:pronta,neve:k,pontos});
   muda[0].visible=!pronta;muda[1].visible=pronta;
   E.forEach((m,j)=>m.visible=pontos>j);
   N.scale.y=k;N.position.y=p.y+1.483+.123*k;N.visible=k>.014;
 });
}
function profundo(cen,p,F){
 if(p.k==='cripta')entradaCripta(cen,F,p);
 else if(p.k==='ecos')silencio(cen,p,F);
 else if(p.k==='costura')costura(cen,p,F);
 else if(p.k==='velas')instrumento(F,true);
 else if(p.k==='vigias'){
    lapide(F,.103,0,-1.032,3.348);
    for(const v of D)pessoa(F,v*2.032,.207,-v*.639);
 }else{
    lapide(F,0,0,-.662,2.943);
    for(const v of D){
       if(p.k==='placas')lapide(F,v*1.736,0,-.563,2.273,-v*.136);
       else faceta(F,v*1.977,0,-.441,.78,2.783,-v*.87);
       for(let j=0;j<2;j++)votiva(F,v*(.337+j*.384),0,.76+.272*cos(j),.579+j*.247);
    }
 }
}
// A criatura adormecida continua para além dos pilares, isolada pelo gelo antigo.
function adormecida(F,x,y,z){
 F.em(x,y,z,.177,.094,-.137);
 const c='36617f',d='538aa4',q='43889c',m='81b9cf',t='91d4ca';
 F.cor(c,.112,.127).lofa([[-6,19,8],[2,17,7],[6,14.8,6],[10,9,5]],11);
 F.cor(d,.18,.123).lofa([[2,3.6,3.5,0,3.5],[5.372,7.638,6.8],[11.68,8.841,6.94],[16.57,6.93,5.37],[18,3.462,3.16]],10);
 for(const v of D){
   F.em(v*3.302,9.247,6.173,0,v*.312,v*.072);
   // Pálpebras fechadas, traços facetados.
   F.cor(sombraFria).curva([[-2,.45,-.16],[0,0,.177],[2,.45,-.16]],[.137,.293,.133],6);
   F.cor(t,.192,.41).curva([[-1.934,.511,-.077],[0,.219,.331],[1.94,.526,-.089]],[.059,.081,.062],5);
   F.cor(c,.153,.097).curva([[-2.383,1.981,-.827],[0,1.748,-.371],[2.97,2.451,-.432]],[.307,.773,.814],6);
   F.sai();
   for(let j=0;j<4;j++){
     const h=21.786+4.98*cos(j*2.076);
     faceta(F,v*(1.812+j*1.891),11.964-j*.336,3.762-.837*j,2.55,h-10,-.383*v+j*.877,j%2?d:q);
   }
   F.cor(q,.236,.164).curva([[6.777*v,13.561,2.447],[8.594*v,9.732,2.755],[7.148*v,4.885,4.482],[4.477*v,1.32,5.365]],[2.243,2.672,1.986,.067],6);
   faceta(F,7.329*v,9.211,0,2.593,8.42,-v*.813,m);
   // Falanges sobre a borda do rochedo.
   volume(F,c,13.991*v,2.437,7.199,6.338,4.122,5.644,.081);
   for(let i=0;i<4;i++){
     const x=v*(9.88+2.74*i),k=1.2*cos(i*1.081);
     F.cor(i%2?d:c,.154,.124).curva([[x,4.34+k,8.531],[x-.63*v,4.826+k,13.707],[x-.817*v,3.29+k,15.681],[x-.734*v,-.661+k,15.182]],[1.679,1.532,1.267,.688],6);
     F.cor(m,.174,.172).curva([[x+.58,5.863+k,10.081],[x-.493,6.14+k,13.778],[x-1.128,3.61+k,16.687]],.068,5);
   }
 }
 F.cor(m,.27,.076).lofa([[6.347,1.619,1.356,0,6.455],[7.447,1.466,1.736,0,6.692],[10.112,.299,.329,0,6.673]],5);
 F.cor(c).curva([[-1.927,4.842,6.442],[0,5.023,7.248],[1.927,4.842,6.442]],[.099,.164,.099],6);
 floco(F,0,13.581,6.432,2.881,t,.32);
 F.sai();
}
function nervuras(cen,F,pt,i,c,w,ini,fim){
 const n=i===0?4:3;
 for(let j=0;j<n;j++){
   const d=mist(ini+1.884,fim-1.884,j/(n-1)),t=yaw(c);
   const origem=pt(0,d);
   F.em(...origem,0,t);
   const r=w+.751,h=4.456+.737*sin(PI*j/(n-1));
   arco(F,0,-.041,0,r,h,.882,1.225,calota,13);
   for(const v of D){
     const x=v*(r+.414);
     const y=cen.nivel-origem[1];
     blocoEntre(F,calota,v*(w+.907),0,1.731,2.133,y-.223,-.433);
     blocoEntre(F,lapis,x,0,1.438,1.919,-.647,.227);
     for(const h of [.344,1.223,3.771]){
       bloco(F,ferro,x,h,0,1.352,.337,1.718);
       bloco(F,h<1?aco:bronze,x,h+.031,0,1.407,.086,1.78);
     }
     F.em(x,0,0);
     F.cor('7aadc5',.224,.159).lofa([[1.357,.565,.723],[2.385,.674,.916],[3.646,.549,.742]],8);
     for(const i of D){
       for(const d of D)pau(F,ferro,[d*.399,1.372,i*.586],[d*.422,3.724,i*.62],.083,6);
       F.em(0,2.391,i*.761,0,i<0?PI:0);
       const marcas=[[0,-.813],[.417,0],[0,.891],[-.417,0]];
       entalhe(F,ferro,0,0,-.169,marcas,0,.277);
       entalhe(F,calota,0,0,.099,marcas.map(([x,h])=>[x*.863,h*.864]),0,.066);
       entalhe(F,gelo,0,0,.153,marcas.map(([x,h])=>[x*.519,h*.648]),0,.054,1,.833);
       F.sai();
     }
     F.sai();
     for(let k=0;k<4;k++){
       const l=1.274+.81*sin(k*7.941+j);
       const dx=r-1.14-k*.564;
       faceta(F,v*dx,h+sqrt(r*r-dx*dx)+.225,.155,.37,-min(l,.377+sqrt(r*r-dx*dx)*.477),t*.57+k*1.926);
     }
   }
   F.sai();
 }
}
function caverna(cen,F){
 const P=cen.P,e=P.bacia.eixo,y=cen.nivel;
 const X=(e.x1+e.x0)/2,Z=(e.z1+e.z0)/2,W=(e.x1-e.x0)/2+39,Dz=(e.z1-e.z0)/2+39;
 const Q=n=>Math.sign(n)*Math.pow(abs(n),.334),N=60;
 const anel=(h,k,j)=>Array.from({length:N},(_,i)=>{
   const t=i*TAU/N,d=k*(1+.032*cos(7*t+.731*j)+.017*sin(19*t+1.86*j));
   return [X+W*d*Q(sin(t)),h+2.661*cos(4*t-j)+1.586*sin(12*t+j*.842),Z+Dz*d*Q(cos(t))];
 });
 const H=[[y-12,1],[3,1.062],[21,1.044],[39,1.015],[48,.859],[53,.584],[48,.219],[49,.001]];
 const A=H.map(([h,k],i)=>anel(h,k,i));
 for(let i=0;i<N;i++){
   const n=(i+1)%N;
   for(let j=1;j<A.length;j++){
     const k=(i+3*j)%6;
     F.cor(['182939','284765','2e4668','183553','203555','273d57'][k],.068,.089).quad(A[j][i],A[j][n],A[j-1][n],A[j-1][i]);
   }
   const a=A[3][i],b=A[0][i],t=atan2(X-b[0],Z-b[2]);
   if(i%3)faceta(F,a[0],a[1]+4,a[2],9.18,-24.76-8.834*sin(i*1.535),t,i%4?calota:lagoa);
   faceta(F,b[0],y-1,b[2],8.74,34.17+6.72*sin(i*3.49),t,i%3?calota:lagoa);
   if(i%2){
     const a=A[5][i];faceta(F,a[0],a[1]+2,a[2],4.673,-14.686-6.729*sin(i*5.55),i*.746,calota);
   }
 }
 bloco(F,sombraFria,X,55,Z,.23*W,5.625,.23*Dz);
 // Bacia de gelo e veios, muito abaixo do caminho.
 bloco(F,'183754',X,y-.618,Z,2.58*W,1.18,2.58*Dz);
 const [xa]=noMonte(e,P.salas[4].cx,P.salas[4].cz);
 const x=lim(xa,e.x0+12,e.x1-12),z=e.z0-28;
 adormecida(F,x,3.92,z);
 cen.sinais.sentinela={x,z,y:3.92};
 for(let j=0;j<12;j++){
   const k=j-5.5;
   faceta(F,x+k*4.311,y,z+21+.722*sin(j*1.637),4.691,14.682+6.731*abs(k/6)+4.631*sin(4.117*j),j*.526,j%2?calota:lagoa);
 }
 // Pilares nos vazios entre as alas. Reservar todo o passeio, não só as salas.
 const ocupados=[];
 for(let i=0;i<6;i++)for(let j=0;j<9;j++){
   const X=mist(e.x0-11,e.x1+11,(i+.237*sin(j*3.48))/5),Z=mist(e.z1+13,e.z0-1,(j+.21*cos(i*1.39))/8);
   const [x,z]=ponto(e,e.t,Z,X),q={x,z,t:e.t,w:13,d:13,r:9.27};
   if(!livre(P,q,2.41)||ocupados.some(a=>metros(a,q)<14))continue;
   ocupados.push(q);
   F.em(X,0,Z,0,i*.234+j*.363);
   const c=(i*j)%3?'213b55':'29415a';
   F.cor(c,.171,.129).lofa([[y-.823,6],[3,4.79],[13,3.72],[28,3.94],[42,5.72],[61,10]],8);
   for(const h of [2,26])for(const m of [-1.441,0,1.198]){
     F.cor(m?calota:sombraFria,.179,.082).lofa([[h+m,5.143],[h+m+.662,5.271]],8);
   }
   for(let k=0;k<5;k++){
     const t=k*TAU/5,a=4.164*sin(t),b=4.164*cos(t);
     faceta(F,a,y,b,2.336,22.16+4.832*cos(k*2.237+j*.214),t,k%2?calota:lagoa);
     faceta(F,a,43,b,2.176,-17.933-7.238*sin(k*2.016+i),t);
   }
   F.sai();
 }
 cen.sinais.pilares=ocupados.length;
}
// Capas, lanças e a ronda de Kaldorae.
function lobos(cen,p,F){
 const u={...p};
 [u.x,u.z]=ponto(p,p.t,-1.217,-5.027);
 F.em(-5.027,0,-1.217);B.MARCOS.x22(cen,F,u);F.sai();
 p.vidro={x:u.vidro.x-5.027,y:u.vidro.y,z:u.vidro.z-1.217};
 p.patamar={x:u.patamar.x-5.027,y:u.patamar.y,z:u.patamar.z-1.217};
 p.soleira={x:u.soleira.x-5.027,y:u.soleira.y,z:u.soleira.z-1.217};
 for(let j=0;j<3;j++)pessoa(F,-1.221,j*1.683+.762,PI/2,'ronda',1.051);
 const mastro=new Forma(517);
 lampiao(mastro,0,0,0,1.266,sinal);
 bloco(F,ferro,.346,1.111,1.178,.223,2.239,.217);
 movel(cen,p,[.346,2.537,1.178],mastro,'Lanterna de ronda');
 const foco=new Forma(792);
 volume(foco,gelo,0,0,0,.276,.231,.266,2.45);
 const focoM=movel(cen,p,[.346,2.537,1.178],foco,'Luz da patrulha');
 cen.movimentos.push(t=>focoM.scale.setScalar(.729+.791*max(0,sin(t*1.042))));
 for(let i=0;i<3;i++){
   const X=4.342+1.22*(i%2),Z=(i-1)*2.312+.465;
   const M=new Forma(451),q='83a2be',f='e8f2fb',d='596f93';
   volume(M,q,0,.817,-.073,.355,.384,.895);
   volume(M,f,0,.787,.374,.381,.462,.473);
   volume(M,q,0,1.043,.553,.367,.457,.436);
   M.cor(f).curva([[0,.973,.295],[0,1.286,.677],[0,1.292,.972],[0,1.141,1.272]],[.236,.334,.271,.106],7);
   for(const v of D){
     M.cor(d).lofa([[1.413,.124,.157,v*.211,.715],[1.861,.016,.046,v*.243,.539]],5);
     M.cor(q).lofa([[1.419,.108,.089,v*.222,.812],[1.802,.017,.036,v*.241,.601]],5);
     bloco(M,d,.162*v,1.277,.996,.107,.066,.089);
     bloco(M,sinal,.176*v,1.285,1.032,.051,.046,.053,.739);
     M.cor(f).lofa([[.854,.061,.083,.295*v,.456],[1.223,.164,.178,.238*v,.612]],5);
   }
   bloco(M,negro,0,1.161,1.272,.193,.107,.146);
   M.cor(q).curva([[0,.849,-.677],[.079,.758,-.971],[.164,.469,-1.271],[.183,.404,-1.597]],[.127,.205,.173,.025],6);
   M.cor(f).curva([[.156,.488,-1.251],[.17,.421,-1.531],[.211,.376,-1.754]],[.164,.103,.013],6);
   const lugar=t=>[X+t,0,Z],corpo=movel(cen,p,lugar(0),M,'Lobo de Geada '+i,-PI/2);
   const patas=[];
   for(const v of D)for(const j of D){
     const A=new Forma(922);
     pau(A,q,[0,.756,0],[0,.391,j*.144],.139,6);
     pau(A,f,[0,.411,j*.144],[0,.093,.036],.096,5);
     bloco(A,d,0,.09,.109,.221,.178,.326);
     patas.push({v,j,m:movel(cen,p,[X-.47*j,0,Z+.193*v],A,'Passo do lobo',-PI/2)});
   }
   cen.movimentos.push(t=>{
     const a=lim((sin(t*1.042-i*.086)+.52)*.79,0,1),passo=1.47*a;
     corpo.position.set(...noLote(p,lugar(passo)));
     corpo.rotation.x=.073*a+.024*sin(t*2.32+i);
     for(const {m,v,j} of patas){
       const fase=passo*11.13+v*j*PI/2,vai=sin(a*PI);
       m.position.set(...noLote(p,[X-.468*j+passo+.138*sin(fase)*vai,.116*max(0,cos(fase))*vai,Z+.193*v]));
     }
   });
 }
}
const horas=[
 ['182942','427988','efc494','829fbb','ffddaf','d3ecff','98a9c9','32617e',3.246,1.057,.001976],
 ['13193c','33497f','a4809f','667fac','ffd493','c6e4ff','9d94bf','264068',2.821,1.082,.002931],
 ['10182e','122242','21345b','2d4269','9fc4ff','becaff','667699','11203a',2.674,1.086,.0051]
];
const pisos=['747f92','776e87','485966'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 if(p.k==='uniformes')atelie(F,p);
 else if(p.k==='lancas')treinamento(F,p);
 else if(p.k==='ladeira')ladeira(F,p);
 else if(p.k==='lojas')lojaDeRua(cen,F,p);
 else if(p.k==='lanterna')lobos(cen,p,F);
 else if(cen.P.andar===1)estudo(cen,p,F);
 else if(cen.P.andar===2)profundo(cen,p,F);
 else banca(F,p);
 F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id],pad=s.tipo==='santuario'?4:[5,7,0][a];
 apoio(cen,s,F);
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,pedra);
 else L.esplanada(cen,s,K,s.tipo==='santuario'?'374357':pisos[a],pad,a===2?'344c59':basalto,a===2?'536276':'69728a',pad);
 for(const v of u.pain)recorte(cen,s,F,v,()=>{
   peitoril(cen,s,F,v);
   if(v.modelo)marco(cen,v.banca,F);
   if(v.k)marco(cen,v.lote,F);
 });
 if(u.porta)marco(cen,u.porta,F);
 if(s.tipo==='santuario')for(const r of [2.161,4.712,7.64])aro(F,a===2?mecha:sinal,s.cx,s.y+.009,s.cz,r,.032,52,.637);
 mobilia(cen,s,F);
}
B.CENARIOS.x22=class Kaldorae extends B.CENARIOS.x22{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:1.063,
     dir:[-c.dz*.633-c.dx*.23,1.04,c.dx*.633-c.dz*.23],lua:[sin(t+.713),a?.31:.263,cos(t+.713)],tamLua:.097,sol:a===0,
     corLua:luz,est:[.169,.817,.013][a],grade:{exp,sat:1.061}};
   this.k.luz=['ffda8c','92deff','7bffed'][a];
   this.paletaFonte=[basalto,pedra,bronze,'7cefe3'];
   for(const p of P.luzes){p.f=[.556,.723,.836][a];p.cor=[0xffc06a,0x91ceff,0x6bfcd2][a];}
 }
 atualiza(dt,b){this.heroi=b?.her;this.batalha=b;super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)preparar(this,q);
   this.mar.position.y=this.nivel-169;
   const F=new Forma(298),e=this.P.bacia.eixo;
   F.em(e.x,0,e.z,0,e.t);
   if(this.P.andar===2)caverna(this,F);
   else{orla(this,F);povoar(this,F);aurora(this);}
   F.sai();
   this.serra=L.ancora(this,F);this.serra.name='Platô de Kaldorae';this.serra.castShadow=false;
   percurso(this);
 }
};
})(window.BT,window.THREE);
