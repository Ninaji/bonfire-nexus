// X29 • O décimo terceiro bordo / The Thirteenth Maple
// PROPOSTA de ocupação da Floresta dos Bordos. Ver x29/RETOMADA.md.
// O recorte dos vãos e as reservas de objetos físicos seguem X24–28.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];

const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);



const trabalho=[
 ['recepção','sineta','cartões','papel','fio de seda','seiva','subida'],
 ['nascente','sal','bastões','fitas','água','casca','cura'],
 ['verniz','cinabre','pincéis','papel','círculo']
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
 for(const q of P.bacia.lotes.concat(P.bacia.reservas))if(q!==sem&&!separado(A,poligono(q),1.97))return false;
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
   // A distância assinada de um ponto da aresta à linha da ponte é
   // base − u·dt. Os dois cortes devem cair na largura real do tabuleiro.
   v.saida={esq:lim((base-2.68)/dt,-v.w*.5,v.w*.5),dir:lim((base+2.68)/dt,-v.w*.5,v.w*.5)};
 }
 return {pain,eixo,rumo,obra:trabalho[P.andar][s.id],s};
}
function noMonte(e,x,z){
 return [(x-e.x)*cos(e.t)-(z-e.z)*sin(e.t),(z-e.z)*cos(e.t)+(x-e.x)*sin(e.t)];
}

// Fachadas na via e no fundo da arena. Medir contra os vértices de cada
// recinto, pois algumas curvas da trilha ficam em desnível e têm desvios.
function implantarMarcos(P,guardar){
 const b=P.bacia,a=P.andar;
 let sala=P.salas.at(-1).id;
 b.rota=[];
 while(sala){const i=P.corr.findIndex(c=>c.b===sala);b.rota.unshift(i);sala=P.corr[i].a;}
 const local=(k,id,x,y,z,t,w,d)=>({k,id,x,y,z,t,w,d,h:.73,r:hypot(w,d)/2});
 function margem(k,i,v,w,d,f,recuoMin,rampa=0,dy=0){
   const c=P.corr[i],u=mist(c.sa,c.sb,f);
   for(const delta of [0,1.19,2.68,4.31,6.91,10.66,14.43,20.43,25.56,32.41,43,59,76,107,155,223])for(const lado of [v,-v])for(const ds of [0,-1.25,2,-2.5,3.5,5,-5,7.4,-8.8]){
     const q=u+ds;
     if(q<c.sa+rampa+2.42||q>c.sb-rampa-2.42)continue;
     const recuo=max(recuoMin,.12+rampa*abs(c.ya-c.yb)/(c.sb-c.sa-2.4)/.242)+delta,t=yaw(c)-lado*PI/2,[x,z]=centro(c,q,lado*(c.meia+recuo+d/2));
     const p=local(k,c.a,x,cota(c,q)+dy,z,t,w,d);
     if(!livre(P,p,.758))continue;
     if(k==='quartel'){
       const E=[[-1.946,7.61],[-1.946,11.48],[12.591,11.48],[12.591,7.61]].map(([x,z])=>ponto(p,p.t,z,x));
       if(P.formas.some(o=>!separado(E,o.pts,.776))||b.lotes.some(q=>!separado(E,poligono(q),.782)))continue;
     }
     if(rampa){
       const [x,z]=ponto(p,t,(p.d+recuo)*.5);
       const m=local('rampa',p.id,x,p.y,z,t,rampa*2+.31,recuo-.123);
       if(b.lotes.some(o=>!separado(poligono(m),poligono(o),.548)))continue;
       if(P.formas.some(o=>o!==c.f&&hypot(o.cx-x,o.cz-z)<m.r+o.R+1&&!separado(poligono(m),o.pts,.02)))continue;
       b.reservas.push(m);
     }
     return guardar(Object.assign(p,{i,u:q,v:lado,recuo,rampa}));
   }
   throw Error('Apoio '+k+' '+P.semente);
 }
 if(a===0){
   const p=margem('eco',0,-1,22.2,14.22,.436,1.82,2.233);
   const arv=margem('bordo',0,-p.v,21.42,18.42,.542,.96,1.67);
   arv.ordem=13;
   const c=margem('nascente',5,1,16.56,12.6,.483,1.22,2.18);
   const alto=margem('quartel',5,-c.v,26.68,15.22,.503,6.126,1.533);
   alto.terra=11.48;
   margem('folhas',2,-1,21.87,10.53,.587,5.434,1.38);
   margem('pincel',4,1,21.87,10.53,.514,4.751,1.38);
 }else if(a===1){
   const p=margem('bordo',2,1,21.42,18.42,.632,1.38,2.02);
   p.ordem=13;
   margem('nascente',2,-p.v,17.32,13.89,.455,1.316,2.08);
   const bicho=margem('lobos',5,-1,12.842,7.622,.658,6.78,0,.652);
   margem('tengu',5,-bicho.v,16.41,5.22,.443,1.22,1.401);
   const setor=margem('folhas',0,1,21.87,10.53,.534,5.18,1.38);
   margem('queda',0,-setor.v,21.58,14.69,.537,.984,0);
 }else{
   const via=P.corr.at(-1),s=P.salas.at(-1);
   function arena(k,l,w,d,recuo,lig){
     const u=yaw(via)-l,t=u+PI;
     const ext=max(...s.f.pts.map(([x,z])=>(x-s.cx)*sin(u)+(z-s.cz)*cos(u)));
     const frente=ext+recuo+d*.5,[x,z]=ponto({x:s.cx,z:s.cz},u,frente);
     return guardar(Object.assign(local(k,s.id,x,s.y,z,t,w,d),{frente,recuo,lig}));
   }
   arena('bordo',-.811,22.44,18.92,1.889,2.46).ordem=13;
   arena('lacas',.891,18.43,12.18,1.92,2.93);
   arena('quartel',0,27.43,15.38,20.8,7.85);
   margem('pincel',0,-1,21.87,10.53,.509,4.34,1.38);
   margem('folhas',2,1,21.87,10.53,.532,4.34,1.38);
 }
}

// Bordos velhos no trajeto obrigatório. Um registro por raiz viva marcada.
// O percurso dobra pelas laterais quando dois lotes ocupam o mesmo trecho.
function numerar(P){
 const b=P.bacia,trilha=b.trilha=[],longa=b.rota.length===3;
 const aceito=(x,z,r)=>{
   for(const f of P.formas)if(geo.sd(f,x,z)<r)return false;
   for(const p of b.lotes.concat(b.reservas)){
     const [u,v]=noMonte(p,x,z);
     if(abs(u)<p.w*.5+2.706&&abs(v)<(p.terra||p.d*.5)+2.74)return false;
     if(p.frente&&abs(u)<6.56&&v>0&&v<p.frente)return false;
   }
   return trilha.every(p=>(p.x-x)**2+(p.z-z)**2>3.847**2);
 };
 const plantar=(x,z,t,id,i,passo,faixa)=>{
   if(!aceito(x,z,2.766))return false;
   trilha.push({x,z,t,id,i,passo,faixa,ordem:trilha.length+1});
   return true;
 };
 function volta(s,i,n){
   const c=P.corr[i],eixo=yaw(c)+(c.a===s.id?PI:0);
   const fita=trilha.length;
   for(let h=0;h<7&&trilha.length<fita+n;h++){
     const R=s.R+5.084+h*4.084,arco=TAU-1.128,passos=floor(arco*R/4.02);
     for(let j=0;j<passos&&trilha.length<fita+n;j++){
       const v=j%2===0?1:-1;
       const t=eixo+v*(.538+arco*(floor(j/2)+.23+.286*(v===-1))/passos+.067*h);
       const r=R+.449*sin((j+h)*3.834),x=s.cx+r*sin(t),z=s.cz+r*cos(t);
       plantar(x,z,t+PI,s.id,i,j,h);
     }
   }
   if(trilha.length!==fita+n)throw Error('Volta '+P.semente+' '+i+' '+n);
 }
 function caminho(i,n,inicio=0,fim=1){
   const c=P.corr[i],t=yaw(c),fita=trilha.length;
   const A=mist(c.sa,c.sb,inicio),B=mist(c.sa,c.sb,fim),q=max(1,floor((B-A)/4.36));
   const ord=[];
   for(let h=0;h<3&&trilha.length<fita+n;h++)for(let j=0;j<2*q&&trilha.length<fita+n;j++){
     const v=j%2===0?1:-1;
     const u=mist(A,B,(floor(j/2)+(v===1?.28:.671))/q);
     const [x,z]=centro(c,u,v*(c.meia+3.62+4.376*h+.609*sin(j+h*3.923)));
     if(plantar(x,z,t-v*PI*.5,c.a,i,u,h))ord.push(trilha.at(-1));
   }
   if(ord.length)trilha.splice(fita,ord.length,...ord.sort((a,b)=>a.passo-b.passo));
   if(ord.length<n)volta(P.salas[c.b],i,n-ord.length);
 }
 const c=P.corr[0],u=(b.bordo.u-c.sa)/(c.sb-c.sa);
 volta(P.salas[0],0,10);
 caminho(0,2,0,u);
 trilha.push(b.bordo);
 caminho(0,9,u,1);
 volta(P.salas[1],0,longa?10:18);
 if(longa)caminho(2,14);
 caminho(5,longa?12:16);
 volta(P.salas.at(-1),5,longa?12:14);
 trilha.forEach((q,j)=>q.ordem=j+1);
}

function bairro(P){
 const b=P.bacia,a=P.andar,c=P.corr[0];
 function guardar(p){
   b.lotes.push(p);b[p.k]=p;return p;
 }
 const lado=P.salas[2].cx<P.salas[1].cx?1:-1;
 implantarMarcos(P,guardar,lado);
 // Um patamar de serviço continua o eixo de saída e muda a direção da subida.
 for(const h of b.salas)if(h.s.saida){
   const s=h.s,t=atan2(s.fx,s.fz),w=19.4,d=14.4;
   const r=max(...s.f.pts.concat(geo.afasta(s.plat[0].f,s.plat[0].rampa+.056)).map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t)));
   for(const recuo of [1.29,2.36,5.261,8.722,13,16]){
     const R=recuo+r+d*.5;
     const p={x:s.cx+R*s.fx,y:s.y,z:s.cz+R*s.fz,w,d,id:s.id,k:'escada',t:t+PI,r:hypot(w,d)/2,h:.35,frente:R,l:0,recuo};
     if(!livre(P,p,.88))continue;
     h.porta=guardar(p);break;
   }
   if(!h.porta)throw Error('Sem patamar da saída '+P.semente+'/'+a);
 }
} 
function implantar(P){
 const b=P.bacia,a=P.andar;
 const e=b.eixo={x:P.salas[0].cx,z:P.salas[0].cz,y:0,t:0};
 const pts=P.formas.flatMap(f=>f.pts).concat(b.lotes.flatMap(p=>poligono(p))).map(([x,z])=>noMonte(e,x,z));
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
 Object.assign(e,{x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs)});
 e.oeste=min(-66,e.x0-15);e.leste=max(66,e.x1+15);e.norte=e.z0-17;e.sul=e.z1+17;
 for(const p of b.lotes)[p.X,p.Z]=noMonte(e,p.x,p.z);
}
function agrupar(P){

  const anteriores=[...new Set([...P.cel.values()].flat())];
  const nivel=-14;
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);implantar(P);if(!P.andar)numerar(P);

  for(const s of P.salas){
    const h=bacia.salas[s.id];
    const ang=h.eixo,pos=[];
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
// Caixas com duas faces por plano. Emendas de madeira e cabos terminam
// dentro do suporte. Os perfis da oficina continuam com seus próprios moldes.
function bloco(F,c,x,y,z,w,h,d,l=0,m=0){
 const a=x-w*.5,b=x+w*.5,f=y-h*.5,g=y+h*.5,r=z-d*.5,s=z+d*.5;
 const A=[a,f,s],B=[b,f,s],C=[b,g,s],D=[a,g,s],E=[a,f,r],G=[b,f,r],H=[b,g,r],J=[a,g,r];
 F.cor(c,m,l);
 F.quad(A,B,C,D);F.quad(G,E,J,H);F.quad(B,G,H,C);
 F.quad(E,A,D,J);F.quad(D,C,H,J);F.quad(E,G,B,A);
}
function pau(F,c,a,b,r,n=5,l=0){
 F.cor(c,0,l).curva([a,b],r,min(n,r<.095?4:6),{t0:0,t1:0});
}
function cabo(F,u,v,flecha,r=.057,c='cc9c54'){
 const p=[],n=flecha>.3?6:flecha>.151?4:3;
 for(let j=0;j<=n;j++){
   const t=j/n;
   p.push([mist(u[0],v[0],t),mist(u[1],v[1],t)-4*t*(1-t)*flecha,mist(u[2],v[2],t)]);
 }
 F.cor(c).curva(p,r,4,{t0:0,t1:0});
}
// Outono de momiji. Altos galhos contra o ouro da manhã, penumbra fria do
// riacho e poente cinabre com lamparinas na oficina. A luz física conserva Y.
const cedro='753b29',cereja='c14125',madeira='d38845',telha='22363b',sombra='26353b',palha='edb864',ouro='f6ad40',linho='fff1c3',jade='37bb89',pedra='73705e',cal='c3af90',brasa='ffc963',sal='ffeac0';
const pisos=['b89971','747369','8c6954'],estradas=['c8a779','96684d','ae7750'];
const suave=(a,b,x)=>{const q=lim((x-a)/(b-a),0,1);return q*q*(3-2*q);};
function ambiente(cen){
 const P=cen.P,a=P.andar,c=P.corr[0],t=yaw(c);
 const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den,fh]=[
   ['537aa4','f6ba6a','ffdf91','c58045','ffdf9f','cfdae5','b76254',2.38,1.146,.0142,1.69],
   ['214668','82a8a2','ffd69a','62898b','ffe39f','add2df','905965',2.04,1.135,.0162,1.45],
   ['201e46','c76560','ffb960','93465b','ffa657','a8bbdf','9e667e',2.37,1.158,.0116,1.48]
 ][a];
 const l=t+[-.37,.342,-.57][a];
 cen.tema={...cen.tema,topo,meio,baixo,nev,luz,ceu,chao,mar:telha,fl,den,tema:'bruma',
   topoL:topo,meioL:meio,baixoL:baixo,denL:den*.823,bruma:den*.12,brumaL:den*.089,fh,
   dir:[.644*cos(t)-.26*sin(t),.78,-.644*sin(t)-.26*cos(t)],lua:[sin(l),a?.22:.47,cos(l)],
   tamLua:[.075,.113,.123][a],sol:a!==1,negra:0,corLua:a===2?'ffbc63':'fff2bd',est:a===1?.81:0,grade:{exp,sat:1.057}};
 cen.k.luz=['ffba58','ffc475','ffb357'][a];
 cen.paletaFonte=[sombra,cal,ouro,'7fffe2'];
 for(const p of P.luzes){
   p.f=[.836,.72,.73][a];p.cor=parseInt(cen.k.luz,16);
   if(cen.k.ruina)p.y+=.36;
 }
}
function textura(q,a){
 const m=q.piso,base=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'bordos-cinabre-'+a;
 m.onBeforeCompile=function(s){
   base.call(this,s);
   const piso=[
     'vec3 b=lajes(q*.71);return vec3(.73*b.x,.33+.42*b.y,.611*b.z);',
     'if(k==1)return blocos(q,vec2(4.95,.38),2.86); vec3 b=blocos(q,vec2(.92,.61),1.742);return vec3(.41+b.x*.42,.38+.31*b.y,.67*b.z);',
     'vec3 b=blocos(q,vec2(2.27,1.45),2.078);return vec3(.71*b.x,.346+.286*b.y,.63*b.z);'
   ][a];
   const manchas=[
     'float luz=.13+1.067*smoothstep(.344,.69,.56*gg+.41*fp+.16*gr); diffuseColor.rgb*=vec3(.986,.909,.906)*(.455+luz*.84);',
     'diffuseColor.rgb*=mix(vec3(.54,.63,.79),vec3(1.16,1.01,.98),smoothstep(.32,.731,fp));',
     'diffuseColor.rgb*=mix(vec3(.656,.689,.799),vec3(1.146,1.061,1.01),smoothstep(.37,.713,gg+.058*gr));'
   ][a];
   s.fragmentShader=s.fragmentShader.replace('vec3 piso(int k,vec2 q,vec2 c){','vec3 piso(int k,vec2 q,vec2 c){ if(k>=0){'+piso+'}')
    .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','poca=0.;float musgo=0.;'+manchas)
    .replace('float veia=smoothstep','float veia=.035*smoothstep')
    .replace('float metalnessFactor=k==9?','roughnessFactor=.943;float metalnessFactor=k==9?')
    .replace('float ve=abs',`
      vec2 campo=vW.xz*1.78;
      vec2 cel=floor(campo);
      float semente=h2(cel+1.);
      float ang=semente*59.7;
      vec2 localP=fract(campo)-.17-.639*vec2(h2(cel+3.),h2(cel+9.));
      vec2 folha=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*localP;
      float len=length(folha); vec2 vF=folha/max(.001,len);
      float fio=max(max(vF.y,abs(vF.x)*.638+vF.y*.611),abs(vF.x)*.757-vF.y*.077);
      float coroa=max(.18,fio)*(.72+.28*cos(8.4*acos(clamp(vF.y,-1.,1.))));
      float pec=(1.-smoothstep(.004,.014,abs(folha.x)))*step(-.154,folha.y)*step(folha.y,0.);
      float orla=smoothstep(.22,.682,gg+.081*gr);
      float p=max(.74*pec,1.-smoothstep(.172*coroa,.196*coroa+fw*.23,len))*smoothstep(${a===1?'.297':'.482'},1.,semente+.19*orla)*(1.-smoothstep(.052,.144,fw));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.798,.064,.019),vec3(1.,.416,.017),h2(cel+13.)),.868*p);
      float ve=abs`);
 };
}
// Sementes e lanternas usam o emissor da campanha. Os fachos nascem nas
// aberturas da copa. A névoa translúcida se desfaz antes da cintura.
function fachos(cen,raios){
 const a=cen.P.andar,F=new Forma(169),TOM=['ffe389','92efff','ff8648'][a];
 F.va=0;
 for(const [x,y,z,r,idx] of raios){
   const ang=idx*1.629,t=.071*sin(ang),d=.194*cos(ang);
   F.em(x,y,z);
   F.cor(TOM);
   const n=7;
   for(let j=0;j<n;j++){
     let p=j*TAU/n,q=(j+1)*TAU/n;
     const v=(w,h)=>[r*cos(w)+d*h,h,r*sin(w)+t*h];
     F.quad(v(p,0),v(p,16),v(q,16),v(q,0));
   }
   F.sai();
 }
 const g=F.geo(),uv=[];
 for(const [x,y,z,r] of raios)for(let i=0;i<42;i++)uv.push([0,1,1,0,1,0][i%6]);
 g.setAttribute('coluna',new T.Float32BufferAttribute(uv,1));
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{uT:cen.tempo,uCor:{value:new T.Color('#'+TOM)},uPeso:{value:[.052,.051,.037][a]}},
   vertexShader:`attribute float coluna;varying float u; varying vec3 pos;void main(){u=coluna;pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float u;varying vec3 pos;uniform float uT,uPeso; uniform vec3 uCor;
   void main(){float d=distance(cameraPosition,pos),v=smoothstep(1.2,7.,d)*(1.-smoothstep(34.,70.,d));
   float l=smoothstep(.0,.31,u)*(1.-smoothstep(.54,1.,u))*(.842+.158*sin(.6*uT+pos.z));
   gl_FragColor=vec4(uCor,l*v*uPeso);}`}));
 m.name='Luz das copas';cen.g.add(m);
}
// Imanta o solo às cotas da luta e dos patamares sem escrever em P.altura.
// Usa o mesmo triângulo da malha para assentar cada tronco.
function jardim(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,a=P.andar;
 const passo=2.82,X=e.x0+e.x-52,Z=e.z0+e.z-52;
 const n=ceil((e.x1-e.x0+104)/passo),m=ceil((e.z1-e.z0+104)/passo);
 const A=[],lotes=b.lotes.map(p=>({...p,st:sin(p.t),ct:cos(p.t)}));
 const C=[['344b36','465b3d','6e6c3a','898344','9b7d42'],['163f4a','2c5149','326959','637447','ae7f42'],['323243','383a3c','45574a','766a3e','ac6035']][a];
 function medir(x,z){
   let d=1e4,y=0,teto=1e4;
   const margem=(r,c,h=c)=>{
     if(r<d){d=r;y=c;}
     if(r<passo*1.54)teto=min(teto,h);
   };
   for(const s of P.salas)margem(geo.sd(s.f,x,z),s.y-.217);
   for(const c of P.corr){
     const u=lim((x-c.ax)*c.dx+(z-c.az)*c.dz,0,c.L);
     const r=hypot(x-c.ax-u*c.dx,z-c.az-u*c.dz)-c.meia;
     const v=cota(c,u);
     margem(r,v-.242,min(cota(c,u-passo*1.53),cota(c,u+passo*1.53))-.295);
   }
   for(const p of lotes){
     const dx=x-p.x,dz=z-p.z;
     const l=abs(dx*p.ct-dz*p.st)-p.w*.5,v=dx*p.st+dz*p.ct;
     margem(max(l,abs(v)-p.d*.5),p.y-(p.k==='nascente'||p.k==='queda'?.476:.229));
     if(p.terra&&v>0&&v<p.terra+4.2&&abs(dx*p.ct-dz*p.st)<16.93)teto=min(teto,p.y-.258);
     if(p.lig&&abs(l+p.w*.5)<p.lig+4.19&&v>0&&v<p.frente)teto=min(teto,p.y-.274);
     if(p.recuo)margem(max(l+p.w*.5-(p.frente?2.84:2.43),v-p.d*.5-p.recuo,p.d*.5-v),p.y-.501);
   }
   let ruido=.564*sin(.115*x+.24*sin(z*.36))+.43*sin(z*.126+x*.063)+.16*cos(x*.64-z*.39);
   const banco=(.86+.32*ruido)*(.756+.24*sin(.073*x-z*.123));
   let h=y-.16+.119*sin(x*1.22+z*.451)+suave(1.3,14.6,d)*(6.08*banco+.857*cos(z*.54+x*.11)) +suave(14.6,38,d)*(13.3+10.751*ruido);
   return [x,min(h,teto),z,d,ruido];
 }
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)A.push(medir(X+i*passo,Z+j*passo));
 const piso=(u,v,w)=>{
   const f=.44*(u[4]+v[4]+w[4])+.54*sin(.427*u[2]+v[0]*1.47);
   F.cor(C[lim(round(1.97+f*1.4),0,4)],0,0,7).tri(u,v,w);
 };
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const k=j*(n+1)+i,l=k+n+1;
   piso(A[k],A[l],A[k+1]);piso(A[l+1],A[k+1],A[l]);
 }
 const sol=cen.terreno={passo,X,Z,n,m};
 sol.em=(x,z)=>{
   const u=lim((x-X)/passo,0,n-.00001),v=lim((z-Z)/passo,0,m-.00001),i=floor(u),j=floor(v);
   const dx=u-i,dz=v-j,k=j*(n+1)+i,l=k+n+1,r=dx+dz;
   return (r<=1?(1-r)*A[k][1]:(r-1)*A[l+1][1])+(r<=1?dx:1-dz)*A[k+1][1]+(r<=1?dz:1-dx)*A[l][1];
 };
 sol.livre=(x,z)=>medir(x,z)[3];
 floresta(cen,F,sol);
}
// Área externa ao combate. Terra e folhas recebem a sombra das mesmas
// copas. A água usa o relógio do cenário, sem superfície duplicada.
function musgo(m,p){
 const [x,z]=ponto(p,p.t,1.661,-.319);
 const calor={value:new T.Vector3(x,p.y+1.436,z)};
 const base=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'bordo-terra';
 m.onBeforeCompile=function(s){
   base.call(this,s);
   s.uniforms.calor29=calor;
   s.vertexShader=s.vertexShader.replace('vW=transformed;', `
    #ifdef USE_INSTANCING
      vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #else
      vW=(modelMatrix*vec4(transformed,1.)).xyz;
    #endif
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    uniform vec3 calor29;
    float solo29(vec2 x){
      vec3 p=fract(x.xyx*vec3(.1724,.6487,.1289));
      p+=dot(p,p.yzx+17.45);return fract((p.x+p.y)*p.z);
    }
    float ruido29(vec2 x){
      vec2 u=floor(x),v=fract(x);v=v*v*(3.-2.*v);
      return mix(mix(solo29(u),solo29(u+vec2(1.,0.)),v.x),
                 mix(solo29(u+vec2(0.,1.)),solo29(u+1.),v.x),v.y);
    }`)
   .replace('float tre=.88+',`
     vec3 d29=vW-calor29;
     float calor=1.-smoothstep(.49,19.88,dot(d29,d29));
     totalEmissiveRadiance+=vec3(.461,.283,.172)*calor*diffuseColor.rgb;
     float tre=.88+`)
   .replace('int pal=int(vAux.w+.5);',`int pal=int(vAux.w+.5);
    if(pal==9){
      float a=ruido29(vW.xz*vec2(4.37,5.3)+vW.y*.182+uTempo*.311);
      float b=ruido29(vW.xz*1.97+vW.y*.713+uTempo*2.317);
      diffuseColor.rgb=mix(vec3(.116,.433,.496),vec3(.711,.991,.901),smoothstep(.181,.801,a*.686+b*.432));
    }
    if(pal==7||pal==8){
      vec2 q=vW.xz;
      float a=ruido29(q*.29),b=ruido29(q*.951),
            c=ruido29(q*3.13);
      float claro=smoothstep(.28,.832,.52*a+.39*b+.18*c);
      if(pal==7){
        float sombra=ruido29(q*.796-15.)*.285;
        diffuseColor.rgb*=mix(vec3(.522,.58,.641),vec3(1.31,1.096,.919),claro)*(.763+sombra+.218*c);
        vec2 l=q*1.272,cel=floor(l);float ang=solo29(cel)*124.;
        vec2 f=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*(fract(l)-.206-vec2(solo29(cel+2.),solo29(cel-2.))*.59);
        float u=length(f),r=f.y/max(.001,u);
        float orla=(.144+.068*r)*(.722+.278*cos(8.8*acos(clamp(r,-1.,1.))));
        float folha=(1.-smoothstep(orla-.027,orla+.016,u))*smoothstep(.34,.78,solo29(cel+3.)+.172*claro);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.634,.034,.009),vec3(1.,.37,.057),solo29(cel+5.)),folha*.87);
      }else{
        float agua=ruido29(q*vec2(.89,3.762)+uTempo*vec2(.174,-.204));
        float facho=smoothstep(.605,.743,.52*b+.647*agua);
        diffuseColor.rgb=mix(vec3(.022,.153,.168),vec3(.13,.582,.487),claro*.758+agua*.423);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.456,.225),smoothstep(.39,.831,a+.34*agua)*.37);
        diffuseColor.rgb+=vec3(.531,.769,.833)*facho*.42;
      }
    }`);
 };
}
function touceira(F,x,y,z,t,r){
 F.em(x,y,z,0,t,0,r);
 for(let i=0;i<7;i++){
   const a=i*2.274+.03,h=.366+sin(i*2.146)**2*.411,d=.287+.427*cos(i*.297)**2;
   const p=(l,u,v)=>[l*d*sin(a)+v*cos(a),u,l*d*cos(a)-v*sin(a)];
   const A=p(0,-.117,0),B=p(.425,h*.905,.074),C=p(1,h,0),E=p(.57,h*.733,-.102);
   F.cor(['41633d','749249','315d42'][i%3]).quad(A,B,C,E);F.quad(A,E,C,B);
 }
 F.sai();
}
function samambaia(F,x,y,z,t,r){
 F.em(x,y,z,0,t,0,r);
 for(let j=0;j<4;j++){
   F.em(0,0,0,0,j*1.631,0,.811+.241*sin(t+j));
   const c=i=>[0,.57*sin(i*.372)-.049,.119*i];
   F.cor('729133').curva(Array.from({length:7},(_,i)=>c(i)),.019,3,{t0:0,t1:0});
   for(let i=1;i<7;i++){
     const u=c(i),w=.211-.017*i;
     for(const d of D){
       const a=[w*d,u[1]-.033,u[2]+.187],b=[.485*w*d,u[1]+.053,u[2]-.017];
       F.cor(i%2?'799637':'517a44');F.tri(u,a,b);F.tri(u,b,a);
     }
   }
   F.sai();
 }
 F.sai();
}
function patamar(cen,F,p){
 const {s}=cen.P.bacia.salas[p.id],a=cen.P.andar;
 const W=p.w/2,H=p.d/2;
 const local=[[-W,H],[W,H],[W,-H],[-W,-H]];
 if(!p.lig)placa(F,p.w,p.d,0,0,0,'75837a');

 // Recorte exato da ligação no polígono da sala de chegada.
 const r=p.lig||2.68,xs=[-r,r],X=cos(p.t),Z=sin(p.t);
 for(const [x,z] of s.f.pts){
   const u=(x-s.cx)*X-(z-s.cz)*Z;
   if(abs(u)<r)xs.push(u);
 }
 const fim=x=>{
   const pto=ponto({x:s.cx,z:s.cz},p.t,0,x);
   let d=1e4;
   for(const f of s.f.pl){
     const v=-f.nx*Z-f.nz*X;
     if(v>.00001)d=min(d,(f.d-f.nx*pto[0]-f.nz*pto[1])/v);
   }
   return p.frente-d;
 };
 xs.sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++){
   const x=xs[i-1],u=xs[i];
   F.cor(p.lig?'9c7656':'8e9785',0,0,p.lig?7:0).quad([x,0,H],[x,0,fim(x)],[u,0,fim(u)],[u,0,H]);
 }
 for(const x of [-r,r]){
   const y=fim(x);
   F.cor('53605b').quad([x,0,H],[x,0,y],[x,-8.4,y],[x,-8.4,H]);
   F.quad([x,0,y],[x,0,H],[x,-8.4,H],[x,-8.4,y]);
 }
 if(p.lig)return;
 for(let i=0;i<13;i++){
   const h=(i+1)*.185;
   bloco(F,i%2?'9a9587':'868981',0,h*.5,4.978-i*.428,5.71,h,.428);
 }
  abrir(F,a); 
}
function nuvem(F,x,y,z,w,h,d,pal,idx,n=7){
 const A=[[-.79,.53],[-.23,1],[.513,.769],[.981,.263]].map(([dy,r],i)=>Array.from({length:n},(_,j)=>{
   const t=(j+i*.16)*TAU/n,l=r*(.94+.118*cos(3.16*j+idx)+.086*sin(2.24*j+i));
   return [x+w*(l*sin(t)+.116*dy),y+h*(dy+.169*sin(j*2.34+i*.67+idx)),z+d*(l*cos(t)+.081*dy)];
 }));
 F.pele(A,{cores:(i,j)=>[pal[min(pal.length-1,i+(j%4===2?1:0))]]});
}
const folhas=[['163f3f','2e613c','70884a','a2ab59'],['294135','46573a','537347','90a95e'],['19333b','254f48','517647','85ac6c']];
const outono=[['72172b','b22323','d53a15','fc731a'],['581127','811432','ce232c','f44528'],['97311b','cc4422','f0801e','ffbb3d'],['5b1a27','a21b2b','de3026','ff5a18']];
// Cinco lóbulos apontados e um pecíolo que nasce no encontro das nervuras.
function momiji(F,x,y,z,a,r,cor,em=.108){
 F.em(x,y,z,0,0,a,r);
 const ponto=(t,d,h=0)=>[d*sin(t),d*cos(t),h];
 for(let i=-2;i<=2;i++){
   const t=i*.787,d=1-.124*abs(i);
   const O=[0,0,0],L=ponto(t-.394,.326),V=ponto(t+.394,.326),A=ponto(t,d,.069);
   F.cor(cor,0,em);
   F.quad(O,V,A,L);F.quad(L,A,V,O);
 }
 F.cor(cor,0,em).tri([-.049,.059,0],[.036,-.616,0],[.041,.059,0]);F.sai();
}
// Lascas de casca e véu verde ao redor do tronco. Uma barra comprida por
// dezena e uma curta por unidade. Somente os 70 marcos recebem a faixa.
function faixa(F,n){
 const d=floor(n/10),u=n%10;
 F.cor('296344').lofa([[1.168,.598],[1.578,.598]],8,{t0:0,t1:0});
 bloco(F,'29373b',0,1.38,.555,.672,.336,.062);
 for(let i=0;i<d;i++)bloco(F,ouro,(i-(d-1)/2)*.087,1.443,.594,.056,.119,.021,.197);
 for(let i=0;i<u;i++)bloco(F,'fff1cd',(i-(u-1)/2)*.063,1.305,.594,.034,.067,.021,.223);
 for(const l of D){
   F.em(.392*l,1.274,.392,0,l*.652,l*.232);
   F.cor(l>0?'51895c':'89a94a').chapa([[-.092,.113],[.093,.12],[.052,-.461],[-.011,-.378],[-.089,-.495]],.026);
   F.sai();
 }
}
function arvore(F,tipo,j,clara=false){
 const pequena=tipo===0,longe=tipo===2,velha=tipo===3;
 const h=longe?9.59:pequena?5.36:velha?6.53:7.84;
 const r=pequena?.48:velha?.71:longe?.98:.88;
 const pal=outono[pequena?(j+1)%3:velha?(j-9)%4:clara?2:j%2],tronco=['483134','4a3231','54362b'][j%3];
 const x=.79*r*sin(j+1.06),z=.721*r*cos(j*1.305);
 if(longe){
   F.cor(tronco).lofa([[-2.92,1.36],[1.56,.91],[h+.633,.394,.403,x,z]],5,{t0:0,t1:0});
   nuvem(F,x,h+2.27,z,7.596,4.51,7.65,pal,j,6);return;
 }
 const base=pequena?-.151:-1.67;
 F.cor(tronco).lofa([[base,r],[.229,r],[.822,.75*r],[1.881,.741*r],[h*.56,.565*r,.551*r,x,-z],[h+.656,.221*r,.236*r,x,z]],7,{t0:0,t1:0});
 if(!pequena)for(let i=0;i<4;i++){
   const t=i*1.57+j*.461,R=r*(1.72+.349*sin(j+i));
   F.cor(tronco).curva([[0,.974,0],[sin(t)*R*.663,.309,cos(t)*R*.663],[sin(t)*R,-.742,cos(t)*R]],[r*.524,r*.367,r*.173],4,{t0:0,t1:0});
 }
 const R=pequena?1.723:velha?2.227:3.344;
 for(let i=0;i<(pequena||velha?3:4);i++){
    const t=i*2.39+j*.629,l=R*(.984+.171*sin(i*4.819+j)),dx=l*sin(t),dz=l*cos(t);
    const y=h+.7*cos(i*2.371+j*.46),X=x+dx,Z=z+dz;
    const A=[x,h*.553,-z],B=[x+dx*.649,y-.892,z*.11+dz*.549],C=[X,y,Z];
    F.cor(tronco).curva([A,B,C],[.442*r,.263*r,.141*r],5,{t0:0,t1:0});
    nuvem(F,X,y,Z,.857*R,.421*R,.749*R,pal,j*3+i,6);
    if(i===1||i===3){
      const a=X+dz*.63,b=Z-dx*.58;
      F.cor(tronco).curva([B,[a,y-.313,b]],[.202*r,.088*r],4,{t0:0,t1:0});
      nuvem(F,a,y-.526,b,.645*R,.31*R,.53*R,outono[(i+j)%4],i+j,6);
    }
    if(pequena||velha)for(let u=0;u<2;u++){
      const t=(u+j+i)*2.456;
      const q=[X+R*.43*sin(t),y-R*.412-.09*u,Z+R*.441*cos(t)];
      pau(F,tronco,[X,y,Z],q,.029,3);
      F.em(...q,0,t);momiji(F,0,-.089,.013,2.92+.219*i,.37+.038*u,pal[3]);F.sai();
    }
 }
 nuvem(F,x,h+R*.586,z,R*1.191,R*.665,R*1.167,pal,j,7);
}

function floresta(cen,F,sol){
 const a=cen.P.andar,b=cen.P.bacia,c=cen.P.corr[0],t=yaw(c),raios=[];
 const troncos=cen.troncos=[],lista=Array.from({length:13},()=>[]);
 const claro=(x,z,r)=>{
   if(sol.livre(x,z)<r)return false;
   if(b.lotes.some(p=>{
     const [u,v]=noMonte(p,x,z);

     if(p.k==='nascente'&&r>3&&abs(u)<12.53&&abs(v)<11.73)return true;
     if(p.lig&&abs(u)<p.lig+1.72&&v>0&&v<p.frente)return true;

     if(abs(u)<p.w*.5+1.34*r&&abs(v)<(p.terra||p.d*.5)+1.34*r)return true;
     if(v<p.d*.5)return false;
     if((p.k==='eco'||p.k==='bordo')&&v<=p.d*.5+p.recuo+8&&abs(u)<p.w*.5+4)return true;
     if(p.lig&&abs(u)<p.w*.5+2&&v<p.d*.5+12)return true;
     return !!(p.recuo&&abs(u)<2.61+r&&v<p.d*.5+p.recuo+3);
   }))return false;
   return true;
 };
 for(const p of b.trilha||[]){
   if(p.k)continue;
   const j=p.ordem,x=p.x,z=p.z,y=p.y=sol.em(x,z);
   const escala=p.esc=1.063+.159*sin(3.56*j);
   const k=9+(j*3+floor(j/4))%4;
   lista[k].push([x,y,z,p.t,escala]);troncos.push({x,y,z,r:2.27,ordem:j});
   F.em(x,y,z,0,p.t,0,escala);
   faixa(F,j);F.sai();
 }
 function plantar(x,z,j,porta=0){
   const d=sol.livre(x,z),perto=d<10.52,tipo=perto?1:2;
   if(!claro(x,z,porta?4.61:5.37)||d>41)return;
   const ang=j*2.399,esc=(tipo===1?.958:1.214)+.127*sin(ang*2.14);
   const r=tipo===1?3.71:4.78;
   if(troncos.some(p=>hypot(p.x-x,p.z-z)<p.r+r))return;
   const y=sol.em(x,z),florir=tipo===1&&(a===1||j%3!==1||hypot(x-c.ax,z-c.az)<39);
   const k=(tipo===2?6:0)+(florir?3:0)+j%3;
   lista[k].push([x,y,z,ang,esc]);troncos.push({x,y,z,r});
   if(perto&&j%2===0){
    const u=x+2.33*cos(ang),v=z-2.33*sin(ang);
     raios.push([u,sol.em(u,v)-.064,v,.439+.311*sin(ang),j]);
   }
 }
 for(const s of cen.P.salas){
   const n=ceil((s.R+8.4)*TAU/9.08);
   for(let i=0;i<n;i++){
     const u=t+(i+.38)*TAU/n+.025*sin(i*2.4),r=s.R+8.29+.982*sin(i*2.491+s.id);
     plantar(s.cx+sin(u)*r,s.cz+cos(u)*r,31*s.id+i);
   }
 }
 for(const [i,v] of cen.P.corr.entries())for(const lado of D){
   const n=round((v.sb-v.sa)/10.62);
   for(let j=0;j<n;j++){
     const k=23*i+3*j+2+lado;
     const u=mist(v.sa,v.sb,(j+(lado>0?.372:.621))/n);
     const [x,z]=centro(v,u,lado*(v.meia+6.28+1.21*cos(k)));
     plantar(x,z,k,true);
   }
 }
 for(let i=0;i<sol.n*.327;i++)for(let j=0;j<sol.m*.327;j++){
   const k=i*123+j;
   const x=sol.X+9.13*i+1.89*cos(k*6.681),z=sol.Z+j*9.14+1.93*sin(k*2.059);
   plantar(x,z,573+k);
 }
 cen.renques=cen.renques||[];
 for(const [k,l] of lista.entries()){
   if(!l.length)continue;
   const g=new Forma(k+561);g.va=.141;
   arvore(g,k>=9?3:k>=6?2:1,k,k>=3&&k<=5);
   const m=new T.InstancedMesh(g.geo(),cen.materialFundo,l.length),o=new T.Object3D();
   m.name=k>=9?'Setenta Bordos':'Copa Vermelha';m.receiveShadow=true;
   for(const [i,[x,y,z,t,s]] of l.entries()){
     o.position.set(x,y,z);o.rotation.y=t;o.scale.set(s,k>=9?s:s*(1+.182*sin(t)),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   }
   cen.g.add(m);cen.renques.push(m);
 }
 subBosque(cen,F,sol,claro);
 fachos(cen,raios);
}
function subBosque(cen,F,sol,claro){
 const a=cen.P.andar,b=cen.P.bacia,plantas=[];
 const canteiro=(x,z,j,m=1)=>{
   if(!claro(x,z,.668)||plantas.some(p=>hypot(x-p.x,z-p.z)<p.r))return;
   const y=sol.em(x,z);
   const tam=m*(1.088+.264*sin(j*4.799));
   F.em(x,y,z,0,1.571*j,0,tam);
   // Samambaias de folhas recurvadas, folhas de momiji, pedras e capim marcam
   // o pé do barranco. A base do talo entra no solo medido.
   for(let i=0;i<9;i++){
      const t=i*2.43,h=.39+.353*sin(2.651*i+j),r=.412+.207*cos(1.164*j-i*1.17);
      const l=(d,z,y)=>[r*d*sin(t)+z*cos(t),y,r*d*cos(t)-z*sin(t)];
      const A=l(0,0,-.179),B=l(.35,-.135,h*.779),C=l(1,0,h),D=l(.31,.137,h*.639),M=l(.48,0,h*.82);
      F.cor(['356348','638845','8ea55b'][i%3]);F.tri(A,B,C);
      F.cor(['466a40','466f50','759143'][i%3]);F.tri(A,C,D);
   }
   if(j%5===2)touceira(F,0,0,0,j*.785,1.184);
   if(j%3===0){
     nuvem(F,0,.254,0,.971,.598,.886,folhas[j%3],j,5);
     if(j%2===0){
       nuvem(F,-.249,.52,.159,.54,.372,.643,outono[2],j,5);
       momiji(F,.319,.643,.43,.53,.286,ouro);
     }
   }else if(j%4===0){
     F.cor('65685d').lofa([[-.41,.878,.73],[.324,.723,.66],[.736,.358,.327,.152]],6,{t0:0});
   }
   F.sai();plantas.push({x,z,r:1.683*tam});
 };
 for(const [i,c] of cen.P.corr.entries()){
    for(const v of D)for(let j=0;j<ceil((c.sb-c.sa)/1.836);j++){
      const k=i*153+j*3+1+v;
      const [x,z]=centro(c,c.sa+1.83*j,v*(c.meia+2.53+1.231*cos(k*.771)));
      canteiro(x,z,k,1.141);
    }
 }
 for(const h of b.salas)for(const v of h.pain){
    for(let j=1;j<ceil(v.w/2.281);j++){
       const k=h.s.id*239+v.i*23+j;
       const [x,z]=ponto(v,v.t,1.939+.71*sin(j*2.457),j*2.281-v.w*.5);
       canteiro(x,z,k,1.147);
    }
 }
 for(const [i,v] of cen.troncos.entries())if(v.r<4.12){
   for(let j=0;j<3;j++){
      const t=j*1.86+i*3.841,r=1.772+.643*sin(t*4.164);
      canteiro(v.x+sin(t)*r,v.z+cos(t)*r,4*(i+17)+j,1.881);
   }
 }
}
// Nenhum destes guias entra nos grupos de combate ou nas listas de alvos.
function grupo(cen,F,nome){
 const raiz=new T.Group();raiz.name=nome;raiz.applyMatrix4(F.M);cen.g.add(raiz);return raiz;
}
function movel(cen,pai,f,nome){
 const m=new T.Mesh(f.geo(),cen.materialFundo);
 m.name=nome;m.castShadow=m.receiveShadow=true;pai.add(m);return m;
}
function arco(F,k){
 const p=[[-.033,-.756,-.224],[.043,-.667,-.091],[.067,-.295,.065],[.047,-.112,.073],[.045,.143,.084],[.068,.331,.069],[.035,.773,-.101],[-.024,.913,-.223]];
 F.cor(k?ouro:madeira).curva(p,[.018,.034,.037,.039,.04,.037,.028,.019],5);
 pau(F,linho,p[0],p.at(-1),.008,3);
 pau(F,telha,p[3],p[4],.046,6);
}
function galhada(F,x,y,z,v,k=1){
 F.em(x,y,z,0,0,0,[v*k,k,k]);
 const perfis=[
  [[0,0,0],[.119,.217,-.017],[.31,.321,-.065],[.512,.457,-.107],[.588,.746,-.158],[.563,.954,-.091]],
  [[.09,.188,-.008],[.022,.367,.117],[.056,.543,.148]],
  [[.325,.335,-.055],[.312,.538,-.124],[.372,.765,-.127]],
  [[.562,.658,-.153],[.737,.783,-.111],[.824,.944,-.023]]
 ];
 if(v<0)F.inv=true;
 for(const q of perfis){
   F.cor('8f2132',0,.173).curva(q,t=>(1-t)*.063+.012,6);
   const n=q.length;F.cor('ff512c',0,.654).curva(q.slice(n-2),[.033,.004],5);
 }
 for(const [a,b,c] of [[.14,.229,-.039],[.517,.474,-.107],[.683,.749,-.124]]){
   F.cor('e93127',0,.243).lofa([[b-.106,.06,.047,a,c],[b,.092,.081,a,c],[b+.075,.047,.052,a,c]],6);
   pau(F,'fac457',[a,b,c],[a,b-.153,c],.012,4,.71);
 }
 F.inv=false;F.sai();
}
function figura(F,m,j=0,livre=0,marcha=false){
 const kaito=m==='kaito',arqueiro=kaito||m==='patrulha',men=m==='menvari',fauno=m==='faunari',dri=m==='driade',elfo=dri||m==='druida'||m==='akagiri';
 const pele=dri?'8d3029':['e7a37a','c68e61','eabd96','b4784f'][j%4],cab=dri?'a62032':men?'ead2a2':m==='druida'?'ead886':j===2?'944032':'231f2c';
 const pano=kaito?'155055':arqueiro?'263e51':dri?'672335':m==='druida'?'3a6950':men?'729448':fauno?'26756a':['93513e','496c62','c47d3e'][j%3];
 const fita=kaito?'f14e28':arqueiro?'55a778':elfo?'eebb61':fauno?palha:'a63d2c';
 if(!marcha)for(const v of D){
   const z=v*(.041+.039*sin(j));
   bloco(F,telha,v*.123,.041,z,.178,.082,.306);
   bloco(F,arqueiro?'684132':linho,v*.123,.144,z-.042,.157,.198,.235);
   F.cor(pano).lofa([[.187,.096,.104,v*.121,z],[.38,.121,.135,v*.127,z*.96],[.639,.132,.135,v*.103,0]],6);
 }
 const y=arqueiro||fauno?.471:.172;
 F.cor(pano).lofa([[y,.341,.26],[.821,.249,.183],[1.063,.231,.175],[1.288,.301,.18],[1.381,.176,.133]],8,{e:2.76});
 F.cor(fita).lofa([[y+.066,.341,.274],[y+.137,.331,.25]],8,{e:2.74});
 F.cor(fita).lofa([[.818,.269,.219],[.989,.248,.206]],8,{e:2.7});
 bloco(F,ouro,0,.921,.203,.164,.061,.042);
 for(const v of D)pau(F,v>0?linho:fita,[v*.133,1.357,.088],[-v*.089,.995,.171],.041,4);
 F.cor(pele).lofa([[1.293,.094],[1.527,.099]],7);
 F.em(0,1.597,.018,kaito?livre?.09:.256:.051,kaito?livre*1.024:.097);
 F.cor(pele).lofa([[-.184,.119,.122],[-.121,.184,.186],[.106,.208,.197],[.223,.118,.124]],8,{e:3});
 for(const v of D){
   bloco(F,dri?'ffd383':'33232d',v*.082,-.042,.184,.052,.031,.031,dri?1.41:0);
   if(elfo||fauno)F.cor(pele).curva([[v*.136,-.031,.021],[v*.218,.021,-.013],[v*.343,.107,-.117]],[.054,.056,.004],5);
   if(men){
     F.cor(cab).curva([[v*.124,.111,0],[v*.18,.41,-.023],[v*.259,.694,-.119],[v*.281,.775,-.138]],[.069,.103,.068,.009],6);
     F.cor('ce8270').curva([[v*.166,.229,.041],[v*.208,.419,.058],[v*.253,.638,-.034]],[.026,.049,.017],5);
   }
   if(fauno)galhada(F,v*.111,.119,0,v,.57);
 }
 F.cor(cab).lofa([[-.172,.18,.147,0,-.089],[.042,.226,.222,0,-.016],[.176,.198,.211],[.229,.142,.149]],8);
 if(!men){
   F.cor(cab).lofa([[.14,.061,.085,0,-.079],[.236,.127,.127,0,-.111],[.337,.085,.086,0,-.084]],7);
   pau(F,ouro,[-.179,.257,-.079],[.197,.216,-.075],.017,4);
 }
 if(arqueiro||men){
   F.cor(fita).lofa([[.026,.229,.238],[.098,.228,.232]],8);
   momiji(F,.018,.065,.223,.091,.087,ouro);
   if(kaito)for(const v of D){
     F.cor(fita).curva([[0,.063,-.224],[.301*v,.031,-.25],[.469*v,-.093,-.321],[.582*v,-.177,-.354]],[.036,.049,.036,.013],4,{ach:.47});
   }
 }
 if(dri)for(let i=0;i<13;i++){
   const t=i*2.416,l=.158+.145*sin(i*2.378)**2;
   const x=l*sin(t),z=l*cos(t);
   const q=[x,.161+.117*sin(i*2.8),z];
   pau(F,cab,[0,.172,0],q,.067,4);
   F.em(...q,0,t);momiji(F,0,.061,.021,.418*sin(i),.243,outono[i%4][2],.23);F.sai();
 }
 F.sai();
 if(arqueiro){
   for(const v of D){
     for(let j=0;j<3;j++)bloco(F,j===2?ouro:'3d302e',v*(.27+.021*j),1.342-.083*j,-.01,.221,.072,.385);
   }
   F.em(-.117,1.029,-.241,0,0,.347);
   F.cor('773c30').lofa([[-.311,.132],[.296,.114]],7);
   F.cor(ouro).lofa([[.221,.129],[.274,.128]],7);
   for(const v of [-1,0,1]){
     const x=v*.064,u=.607+.044*v;
     pau(F,palha,[x,.237,0],[x,u,0],.014);
     F.cor(v===0?jade:linho).curva([[x,u-.173,0],[x,u-.058,0],[x,u,0]],[.009,.044,.02],4);
   }
   F.sai();
   F.em(-.012,1.054,-.393,0,.07,-.86);arco(F,kaito);F.sai();
 }
 for(const v of D){
   if(livre===v)continue;
   const q=[v*.265,1.258,.017],p=[v*.329,.99,.022],h=[v*(fauno&&v===1?.423:.189),fauno?.984:.892,.257];
   F.cor(pano).curva([q,p,h],[.148,.158,.113],6);
   pau(F,linho,h,[h[0],h[1]-.043,h[2]+.011],.126,6);
   bloco(F,pele,h[0],h[1]-.049,h[2]+.091,.14,.126,.138);
   if(fauno&&v===1){
     pau(F,'754031',[.425,0,.39],[.425,1.652,.39],.038,6);
     F.cor(ouro).lofa([[1.637,.053,.053,.425,.39],[1.747,.092,.092,.425,.39],[1.853,.023,.023,.425,.39]],6);
   }
 }
}
function ator(cen,F,p,o,m,t=0,j=0,s=1,livre=0){
 F.em(o.x,o.y,o.z,0,t,0,s);figura(F,m,j,livre);F.sai();
 cen.sinais.pessoas.push({k:p.k,m,j,x:o.x,y:o.y,z:o.z});
}
function retorno(cen,F,p){
 const g=grupo(cen,F,'A terceira volta');
 ator(cen,F,p,p.guarda,'menvari',-.173,1,.859);
 ator(cen,F,p,p.kaito,'kaito',.173);
 const f=new Forma(238);p.flecha.montar(f);
 const m=movel(cen,g,f,'Flecha de treino');
 // A ponta macia e a pena mais baixa tocam juntas o terreiro. Determinar
 // a rotação pelas alturas reais de ambos os contatos e não pela caixa.
 const suporte=(r)=>{
   let ponta=1e4,pena=1e4;
   for(let i=0;i<f.p.length;i+=3){
     const y=f.p[i+1]*cos(r)-f.p[i+2]*sin(r);
     if(f.p[i+2]<.28)ponta=min(ponta,y);else pena=min(pena,y);
   }
   return {ponta,pena};
 };
 let a=-.22,b=.22;
 for(let i=0;i<23;i++){
   const q=(a+b)*.5,{ponta,pena}=suporte(q);
   if(ponta>pena)b=q;else a=q;
 }
 const incl=(a+b)*.5,base=-suporte(incl).ponta;
 cen.flecha=m;
 cen.movimentos.push(t=>{
   // Um único objeto é arrastado pelo vento, volta duas vezes e repousa
   // após a terceira aterrissagem. Ciclo observado de fora do combate.
   const tempo=t%12,k=min(2,floor(tempo/1.881)),u=lim((tempo-k*1.881)/1.281,0,1);

   const a=sin(PI*u),v=k===2?-.238:.087;
   const x=.224+1.932*sin(TAU*u)*a+.69*a;
   const z=5.921+.34*a+.096*sin(TAU*u);
   m.position.set(x,base+1.17*a*a,z);
   m.rotation.set(incl-.169*a, -1.307+v*a+.243*sin(TAU*u)*a,0,'YXZ');
   cen.sinais.flecha={vez:k+1,u,posicao:m.position.toArray(),incl,base};
 });
}
// O corte e os dois nós são do marco. A mão de Kaito segue o ponto de
// pega da haste. O cotovelo descreve a interseção dos dois comprimentos.
function ferida(cen,F,p,mov){
 const a=cen.P.andar,g=mov.grupo,{x,z}=p.kaito,t=-.504;
 ator(cen,F,p,p.kaito,'kaito',t,0,1,-1);
 ator(cen,F,p,p.driade,'driade',.851,1,1.096);
 if(a===2)for(const [i,u] of p.druidas.entries())ator(cen,F,p,u,'druida',i?-2.134:2.337,i,1.041);
 const ombro=new T.Vector3(x-.265*cos(t)+.017*sin(t),1.274,z+.265*sin(t)+.017*cos(t));
 const cima=new T.Vector3(0,1,0),descer=new T.Vector3(),v=new T.Vector3(),cotovelo=new T.Vector3();
 const m=new Forma(291);
 m.cor('155055').lofa([[-.041,.125],[.116,.152],[.358,.122],[.387,.104]],7);
 m.cor('e0ab62').lofa([[.233,.149],[.284,.139]],7);
 const n=new Forma(292);
 n.cor('26202f').lofa([[-.044,.105],[.039,.132],[.251,.083],[.368,.067]],7);
 n.cor('c87135').lofa([[.039,.133],[.209,.099]],7);
 n.cor(linho).lofa([[.25,.091],[.311,.085]],7);
 const h=new Forma(293);
 h.cor('dc996e').lofa([[-.077,.086,.081],[.037,.102,.089],[.073,.076,.067]],6);
 for(let i=0;i<3;i++)bloco(h,'edbd8e',-.041,-.045+.042*i,.055,.138,.035,.097);
 const braco=movel(cen,g,m,'Manga do guia'),ante=movel(cen,g,n,'Braçadeira'),mao=movel(cen,g,h,'Pega');
 mao.quaternion.setFromUnitVectors(cima,new T.Vector3().copy(p.flecha.eixo));
 const unir=(m,u,w)=>{
   m.position.copy(u);
   m.quaternion.setFromUnitVectors(cima,v.copy(w).sub(u).normalize());
 };
 const posicionar=(q,c=0)=>{
   const o=mov.gesto(q,c);
   const H=mao.position.copy(o.pega),d=H.distanceTo(ombro);
   v.copy(H).sub(ombro).normalize();descer.set(-.04,-1,.266);
   descer.addScaledVector(v,-descer.dot(v)).normalize();
   cotovelo.copy(H).lerp(ombro,.5).addScaledVector(descer,sqrt(max(0,.383**2-.25*d*d)));
   unir(braco,ombro,cotovelo);unir(ante,cotovelo,H);
   cen.sinais.fenda={q:o.q,c:o.c,pega:o.pega,cotovelo:cotovelo.toArray(),d,verde:mov.fita.visible,casca:mov.remendo.visible};
 };
 cen.ferida={p,mov,braco,ante,mao,ombro,posicionar};
 posicionar(0);
 if(a===1){
   // O pano divide-se à altura da flecha. O vento abre a ponta esquerda
   // sobre o vão e deixa ver a fenda entre as duas fitas de patrulha.
   const f=new Forma(299);
   const fita=[[0,0,.047,.035],[-.117,-.36,.082,.101],[-.157,-.747,.089,.114],
      [-.124,-1.029,.116,.123],[-.119,-1.36,.148,.118],[-.127,-1.589,.119,.103]];
   for(let j=1;j<fita.length;j++){
     const v=(i,x)=>[fita[i][0]+x*fita[i][3],fita[i][1],fita[i][2]];
     for(const [l,r,c] of [[-1,.611,'d72428'],[.611,.786,ouro],[.786,1,'901327']]){
       const A=v(j-1,l),B=v(j,l),C=v(j,r),D=v(j-1,r);
       f.cor(c,0,.12).quad(A,B,C,D);f.quad(A,D,C,B);
     }
   }
   const cauda=movel(cen,g,f,'Vento do vale');
   cauda.position.copy(p.no);
   cen.movimentos.push(t=>{
     const solta=suave(-.109,.728,sin(.912*t-.927));
     cauda.rotation.z=-.013-.877*solta-.012*sin(t*3.27);
     cauda.rotation.x=-.071*solta;
     cen.sinais.vento=solta;
   });
 }else{
   resina(cen,g,p);
   let inicio=null;
   cen.retirar=t=>posicionar(suave(.134,1.653,t));
   cen.aproximar=b=>{
     const sala=cen.P.salas.at(-1);
     if(!b?.her||cen.fimDoRito!=null)return;
     if(inicio==null&&(b.salaAtual===sala.id||geo.sd(sala.f,b.her.x,b.her.z)<5.67))inicio=cen.tempo.value;
     if(inicio!=null&&cen.sinais.fenda.q<1)cen.retirar(cen.tempo.value-inicio);
   };
 }
}
function cervo(cen,F){
 const pelo='432833',meia='cc7957',ponta='2c2025';
 F.cor(pelo).lofa([[.79,.155,.46],[.919,.296,.681],[1.223,.242,.699],[1.316,.176,.481]],8);
 for(const v of D)for(const d of D){
   const x=.157*v,z=.493*d+.082*v;
   F.cor(pelo).lofa([[.109,.041,.051,x,z],[.37,.064,.069,x,d*.427+.051*v],[.639,.072,.081,x,d*.46],[.931,.126,.142,x,d*.465]],6,{t1:0});
   F.cor(ponta).lofa([[0,.071,.088,x,z+.018],[.138,.048,.067,x,z]],6);
   F.cor(meia).lofa([[.126,.051,.071,x,z],[.19,.054,.062,x,z]],6);
 }
 F.cor(meia).curva([[0,1.136,-.582],[0,1.243,-.734],[0,1.356,-.81]],[.088,.113,.02],6);
 for(const v of D)for(let i=0;i<7;i++){
   const u=i/6;
   bloco(F,'ffac51',v*(.25-.094*(u-.22)**2),1.162-.064*(i%2),-.394+u*.69,.066,.058,.056,.312);
 }
 const g=grupo(cen,F,'Cervo-Espírito'),f=new Forma(408);
 f.cor(pelo).curva([[0,1.109,.426],[0,1.322,.563],[0,1.573,.718],[0,1.68,.812]],[.238,.178,.124,.167],7);
 f.cor(pelo).curva([[0,1.659,.702],[0,1.685,.928],[0,1.53,1.212]],[.148,.195,.093],7);
 f.cor(meia).curva([[0,1.519,1.187],[0,1.526,1.266]],[.081,.049],6);
 for(const v of D){
   galhada(f,v*.119,1.756,.852,v,1.14);
   f.cor(meia).curva([[v*.103,1.731,.852],[v*.282,1.79,.785],[v*.403,1.875,.746]],[.054,.074,.006],5);
   f.em(v*.143,1.679,1.018,0,v*.51);
   bloco(f,'ffc349',0,0,0,.052,.053,.076,1.17);f.sai();
 }
 f.cor('165c52').lofa([[1.421,.179,.182,0,.624],[1.492,.171,.169,0,.671]],7);
 momiji(f,0,1.371,.845,.103,.114,ouro,.68);
 const m=movel(cen,g,f,'Saudação');
 cen.movimentos.push(t=>{
   const a=.023+.26*suave(.2,2.12,t%9)*(1-suave(2.34,3.91,t%9))+.022*sin(1.173*t);
   m.rotation.x=a;m.position.set(0,1.112*(1-cos(a))+.446*sin(a),.446*(1-cos(a))-1.112*sin(a));
 });
}
// Corvo-Tengu e Mestre partilham o desenho do bico e o nó da faixa.
// Só a figura menor deixa o solo para mostrar o rumo da travessia.
function tengu(cen,F,p,mestre=false){
 const piv=grupo(cen,F,mestre?'Tengu Mestre da Trilha':'Corvo-Tengu da Crista'),g=new T.Group();piv.add(g);
 const pes=[],corpo=new Forma(744),cor='272032',ala='283049',tecido=mestre?'ae302a':'356469';
 corpo.cor(ala).lofa([[.348,.293,.244],[.716,.196,.187],[1.061,.286,.218],[1.229,.242,.191]],7);
 corpo.cor(tecido).lofa([[.628,.236,.223],[.759,.245,.231]],8);
 corpo.cor(cor).lofa([[1.192,.133,.142],[1.383,.219,.218],[1.584,.173,.191],[1.651,.107,.132]],7);
 corpo.cor('9a6246').curva([[0,1.416,.121],[0,1.392,.337],[0,1.259,.412]],[.137,.082,.011],6);
 corpo.cor('a72c24').lofa([[1.586,.179],[1.689,.127],[1.759,.085]],6);
 for(const v of D){
   bloco(corpo,brasa,.097*v,1.456,.176,.057,.032,.067,.91);
   const pe=mestre?new Forma(758):corpo;
   pe.cor(cor).curva([[v*.123,.45,0],[v*.146,.234,.012],[v*.173,.051,-.051]],[.096,.051,.033],5);
   for(let l=-1;l<=1;l++)pe.cor('9a6246').curva([[v*.174,.049,-.051],[v*.174+l*.056,.043,.103],[v*.174+l*.079,.009,.161]],[.044,.028,.011],4);
   if(mestre){
     let h=1e4;
     for(let k=1;k<pe.p.length;k+=3)h=min(h,pe.p[k]);
     for(let k=1;k<pe.p.length;k+=3)pe.p[k]-=h;
     pes.push(movel(cen,g,pe,'Passos do Mestre'));
   }
   const h=[v*(v<0?.144:.347),v<0?1.317:.772,v<0?.356:.224];
   manga(corpo,v,h);
   if(!mestre)corpo.cor(tecido).curva([[v*.153,.686,-.146],[v*.217,.584,-.38],[v*.46,.459,-.858]],[.053,.079,.017],5,{ach:.42});
   for(let j=0;j<3;j++)corpo.cor(j===1?tecido:ala).curva([[v*.113,1.456,.034],[v*(.188+.022*j),1.429+j*.06,-.149],[v*(.216+.047*j),1.418+.084*j,-.319]],[.051,.079,.004],4);
 }
 function manga(f,v,h){
   f.cor(cor).curva([[v*.244,1.15,0],[v*.331,.942,.091],h],[.102,.113,.062],6);
   pau(f,'96745a',h,[h[0],h[1]+(v<0?.106:-.071),h[2]+.036],.047);
 }
 const torso=new T.Group();g.add(torso);
 movel(cen,torso,corpo,mestre?'Mestre':'Corvo-Tengu');
 const asas=[];
 for(const v of D){
   const f=new Forma(856);f.cor(ala).curva([[0,0,0],[.571*v,.282,-.012],[1.121*v,.223,-.016]],[.113,.162,.062],6);
   for(let i=0;i<11;i++){
     const u=i/10,r=v*(.097+u*1.018),h=.228*sin(PI*u*.65),d=.164+1.672*u;
     const e=[d*v,.011+.262*u,-1.239+.865*u];
     f.cor(mestre?(i%2?'982832':'3a2030'):i%2?'293853':'172337').curva([[r,h,-.023],[(r+d*v)*.54,h,-.298+.223*u],e],[.123,.151,.01],4,{ach:.71});
   }
   const m=movel(cen,torso,f,'Asa');m.position.set(v*.141,1.118,-.087);
   if(mestre)m.rotation.set(.129,v*1.421,v*-.76,'ZYX');
   asas.push([m,v]);
 }
 if(mestre){
   g.userData={corpo:torso,pes};return g;
 }
 if(!mestre){
   cen.voo=g;
   cen.movimentos.push(t=>{
     const v=p.v||1,d=.537*t+1.05;
     g.position.set(v*3.574*sin(d),3.673+.188*cos(2.48*t),1.468+1.527*cos(d));
     g.rotation.set(-.343+.042*cos(2.48*t),atan2(v*3.834*cos(d),-2.011*sin(d)),v*.16*cos(d), 'YXZ');
     for(const [m,l] of asas)m.rotation.z=l*(.242+.362*sin(3.59*t));
   });
 }
}
function nascente(cen,F,p){
 const a=cen.P.andar,W=p.w/2,H=p.d/2,N=16;
 // Um veio de água em declive na margem. Os terraços e o leito seguem
 // o mesmo recorte poligonal. A espuma e os remansos ficam abaixo do vau.
 placa(F,p.w,p.d,0,-.564,0,'466668');
 const ponto=(i,v)=>{
   const x=-W+2*W*i/N,t=x*.521,u=.51*sin(t-.693),r=1.42+.442*cos(2.29*t);
   return [x,v*(r+.36)+u];
 };

 for(let i=0;i<N;i++){
   const [x,r]=ponto(i,1),[X,R]=ponto(i+1,1),l=ponto(i,-1)[1],L=ponto(i+1,-1)[1];
   for(const v of D){
     const b=v>0?r:l,B=v>0?R:L,face=q=>v>0?q:q.reverse();
     F.cor(['6d7549','697749','64764a'][i%3],0,0,7).quad(...face([[x,0,b],[x,0,v*H],[X,0,v*H],[X,0,B]]));
     F.cor('566454').quad(...face([[x,-.561,b-v*.666],[x,0,b],[X,0,B],[X,-.561,B-v*.666]]));
     F.cor('594e41').quad(...face([[x,0,v*H],[x,-.588,v*H],[X,-.588,v*H],[X,0,v*H]]));
     if(abs(x)>2.19&&i>0){
       const z=b+v*.029,h=.166+.153*cos(x+v);
       F.cor(i%3===1?'939082':'615c54').lofa([[-.508,.717,.563,x,z],[.076,.53,.433,x,z],[h+.093,.343,.349,x+.086,z]],6);
       if(i%2)nuvem(F,x,.14,z+v*.329,.612,.456,.561,folhas[i%3],i,5);
     }
   }
   F.cor('438d88',.285,.231,8).quad([x,-.183,l],[x,-.183,r],[X,-.183,R],[X,-.183,L]);
   if(i!==0&&abs(x)>1.7){
     for(let k=0;k<3;k++){
       const z=mist(l,r,(k+1)/4)+.112*sin(i*2.83),u=x+.16*k;
       pau(F,k===1?'b2d4b6':'6bb6a0',[u,-.172,z],[u+.47,-.17,z+.036],.011,3,.312);
     }
   }
 }
 for(const l of D){
   const x=l*W,i=l>0?N:0,r=ponto(i,1)[1],u=ponto(i,-1)[1];
   F.cor('615c4e').quad([x,0,-H*l],[x,0,H*l],[x,-.571,H*l],[x,-.571,-H*l]);
   for(let j=0;j<5;j++)F.cor('635950').lofa([[-.625,.447,.674,x-l*.316,mist(r,u,j/4)],[.224+.148*sin(j*2.739),.354,.598,x-l*.316,mist(r,u,j/4)]],5);
 }
 for(let j=0;j<5;j++){
    const x=.31*sin(j*1.575),z=-1.978+.858*j;
    F.cor(['bbaf98','958c76','b9a389'][j%3]).lofa([[-.496,.788,.492,x,z],[.057+.043*sin(j*2.56),.728,.414,x,z]],7);
 }
 const f=p.v;
 F.em(-2.152*f,0,-3.279,0,.77*f,0,1.223);cervo(cen,F);F.sai();
 cen.sinais.cervo={x:-2.152*f,z:-3.279};
 ator(cen,F,p,{x:2.635*f,y:0,z:-3.869},'faunari',-.481*f,2,1.025);
 if(a===1)ator(cen,F,p,{x:-4.487*f,y:0,z:3.344},'menvari',.769*f+PI,1,.911);
 else tengu(cen,F,p);
 for(const v of D)for(let i=0;i<6;i++){
   const x=(i*.894+2.761)*v,z=H-1.234+.615*sin(i*2.15);
   const s=.36+.412*(1+cos(i*1.87))*.5;
   if(i%2)nuvem(F,x,.117,z,s,.461,s*.931,folhas[(i+1)%3],i,5);
   touceira(F,x,0,z+.333,x*.313,1.173);
   if(i%3===1)samambaia(F,x-.339,0,z-.314,x*1.99,1.118);

 }
 for(let i=0;i<18;i++){
   const x=(i-8.49)*.865,z=-H+.271+.426*sin(i*2.174);
   const h=.158+.919*(.536+.394*cos(i*.947));
   F.cor(i%3===0?'5b5d4a':'5f6054').lofa([[-.835,.77,.688,x,z],[.147,.71,.658,x,z],[h,.504,.431,x-.046,z-.086]],6,{t0:0});
   if(i%2===0)nuvem(F,x,h-.092,z,.812,.445,.664,folhas[i%3],i,6);
   touceira(F,x+.277,0,z+.492,i,1.163);
 }
 for(const v of D){
   const x=v*6.235;
   F.em(x,0,-H+1.759,0,v*.882,0,[1.232,1.381,1.113]);
   arvore(F,0,v+1);F.sai();
 }
}
// Marcha por apoios alternados. O pé de base fica no mesmo ponto do
// patamar até a troca. Aceleração curta na saída e repouso dos dois pés.
function caminhar(ator,fase,n,passo){
 const u=lim(fase,0,1)*(n+1),i=min(n,floor(u)),v=u-i;
 const s=passo*(i===0?.5*v*v:i===n?n-.5*(1-v)**2:u-.5);
 for(const [j,m] of ator.pes.entries()){
   const vai=j===i%2;
   m.position.z=passo*(vai?mist(max(0,i-1),min(n,i+1),suave(0,1,v)):i)-s;
   m.position.y=vai?.096*sin(PI*v)**2:0;
 }
 ator.corpo.position.y=.019*sin(PI*v)**2;
 ator.corpo.rotation.z=.038*(i%2?-1:1)*sin(PI*v);
 return s;
}
function lobo(cen,F,p,x,z,t,j,s,descanso){
 F.em(x,0,z,0,t,0,s);
 const H=descanso?.262:.615,pelo=['788483','b3a595','898485'][j],nuca=['d3c8ac','e7d6b4','cbc8ba'][j];
 F.cor(pelo).lofa([[H-.198,.159,.522],[H-.064,.193,.692],[H+.186,.224,.66],[H+.253,.176,.426]],8);
 F.cor(nuca).lofa([[H-.195,.113,.121,0,.531],[H+.094,.248,.219,0,.504],[H+.342,.258,.254,0,.533],[H+.511,.18,.165,0,.57]],7);
 for(const v of D){
   for(const k of D){
     const z=(k===-1?-.411:.464)+.095*v,c=z+(descanso?.417:.029);
     F.cor(pelo).curva([[v*.128,H+.062,z],[v*.137,H*.547,z-.113],[v*.127,.047,c]],[.123,.086,.048],6);
     F.cor(nuca).lofa([[0,.079,.155,v*.127,c+.072],[.067,.076,.137,v*.127,c+.072],[.121,.044,.063,v*.127,c]],6);
   }
   for(let k=0;k<3;k++)F.cor(k%2?nuca:pelo).curva([[.085*v,H+.417-.131*k,.538],[v*.209,H+.338-.139*k,.476],[v*.242,H+.254-.127*k,.282]],[.135,.086,.009],5);
 }
 const A=[[0,H+.087,-.479],[-.071,H+.059,-.787],[-.328,H*.643,-.91],[-.593,.159,-.853],[-.723,.061,-.622]];
 F.cor(pelo).curva(A,[.117,.129,.148,.105,.031],7);
 F.cor(nuca).curva(A.slice(-2),[.107,.023],7);
 const f=new Forma(j+2961),pai=grupo(cen,F,'Lobo de ladeira');
 f.cor(pelo).lofa([[-.158,.112,.126],[-.079,.22,.205],[.101,.196,.184],[.181,.118,.117]],7);
 f.cor(nuca).curva([[0,-.06,.075],[0,-.094,.247],[0,-.057,.362]],[.137,.103,.072],6);
 bloco(f,telha,0,-.033,.359,.129,.091,.081);
 for(const v of D){
   f.cor(pelo).curva([[v*.104,.058,-.074],[v*.167,.168,-.095],[v*.197,.31,-.143]],[.104,.073,.011],5);
   f.cor('ae755e').tri([v*.118,.123,.01],[v*.193,.241,-.066],[v*.184,.099,.014]);
   bloco(f,'2a2423',v*.097,.031,.166,.056,.034,.057);
   bloco(f,ouro,v*.097,.031,.196,.026,.019,.017,.364);
 }
 const cabeca=movel(cen,pai,f,'Vigia da encosta');
 cabeca.position.set(0,H+.411,.636);
 cen.movimentos.push(u=>{
   cabeca.rotation.y=(descanso?.272:.662)*cos(u*.748+j*2.128);
   cabeca.rotation.x=(descanso?.226:.057)+.131*sin(u*.969+j*5.43);
 });
 cen.sinais.pessoas.push({k:p.k,m:'lobo',x,y:0,z,j});
 F.sai();
}
function vale(cen,F,p){
 const lobos=p.k==='lobos',w=p.w*.5,d=p.d*.5;
 placa(F,p.w,p.d,0,0,0,null);
 F.cor(lobos?'826642':'595945',0,0,7).quad([-w,0,-d],[-w,0,d],[w,0,d],[w,0,-d]);
 for(const v of D){
   const x=(w-.917)*v;
   F.em(x,0,-d+1.186,0,v*1.388,0,lobos?1.087:1.341);
   arvore(F,v<0?2:1,v+1);F.sai();
   for(let i=0;i<4;i++){
     if(i===3&&!lobos)continue;
     const l=(w-.859-i*1.108)*v;
     const z=d-.582+.19*sin(i*1.491);
     if(!i||i===2)pedras(F,l,z,v,i);
     else samambaia(F,l,.008,z,i+v,.973);
     touceira(F,l+.391,0,z,3.58*i,.795);
   }
   if(!lobos){
     F.em(v*2.517,0,d-.48);lanternim(F,.571);F.sai();
   }
 }
 if(lobos){
   for(let j=0;j<12;j++){
     const x=(j-5.5)*.989,z=d-.157+.162*cos(j*4.663),r=.609+.187*sin(j*1.857),h=.107+.162*sin(j*3.921);
     F.cor(['615953','615e4f','5f5650'][j%3]).lofa([[-1.274,r*.956,.699,x,z],[h-.175,r,.634,x,z],[h+.089,r*.684,.441,x+.129,z]],6,{t0:0});
     if(j%3===2)nuvem(F,x,h+.041,z,.673,.327,.631,folhas[j%3],j,5);
     if(j%2)touceira(F,x,h-.062,z+.19,j,.876);
   }
   lobo(cen,F,p,-3.453,.223,1.007,0,1.331,true);
   lobo(cen,F,p,.794,-.024,-.889,1,1.45,false);
   lobo(cen,F,p,2.925,-1.517,1.853,2,1.113,false);
   for(let i=0;i<9;i++)pedras(F,(-4+i)*1.056,-d+.328,1,i);
 }else{
   const u=tengu(cen,F,p,true),c=cen.P.corr[p.i];
   const guia={u,corpo:u.userData.corpo,pes:u.userData.pes};u.userData={};
   const s=1.321;
   u.scale.setScalar(s);u.rotation.y=p.v*PI/2;
   let tempo=null;
   const marcha=t=>{
     const fase=lim(t/4.917,0,1);
     const x=(-3.802+s*caminhar(guia,fase,14,.411))*p.v;
     u.position.set(x,0,.197);
     cen.sinais.guia={fase,x,y:0,z:.197};
   };
   marcha(0);cen.mestre={guia,marcha};
   cen.aproximar=b=>{
     if(!b?.her)return;
     const x=(b.her.x-c.ax)*c.dx+(b.her.z-c.az)*c.dz,z=(b.her.x-c.ax)*c.dz-(b.her.z-c.az)*c.dx;
     if(tempo==null&&abs(z)<4.73&&x>c.sa&&p.u-x<8.74&&!c.pa.fechada)tempo=cen.tempo.value;
     if(tempo!=null)marcha(cen.tempo.value-tempo);
   };
 }
}
// O veio desce da abertura entre duas escarpas. Três arcos de raiz
// gravados na margem antecipam o Anel diante do décimo terceiro tronco.
function cascata(cen,F,p){
 const W=p.w*.5,H=p.d*.5;
 placa(F,p.w,p.d,0,-.682,0,'324c46');
 F.cor('417c80',.27,.29,8).quad([-W,-.183,-H],[-W,-.183,H],[W,-.183,H],[W,-.183,-H]);
 const pedra=(x,z,r,h,k,copa=true)=>{
    const c=['4a4e46','545b58','605c53','63584a'][k%4];
    F.cor(c).lofa([[-1.211,r*1.057,r*.933,x,z],[.05*h,r,r*.921,x,z],
      [.716*h,r*.818,r*.86,x+.183*r,z-.083*r],[h,r*.618,r*.668,x+.111*r,z-.028*r]],6,{t0:0});
    if(copa){
      nuvem(F,x+.111*r,h-.061*r,z,r*.761,r*.266,r*.781,folhas[k%3],k,7);
      touceira(F,x,h,z+.317*r,k*2.57,min(1.39,.641*r));
    }
 };
 for(let i=0;i<16;i++){
   const x=(i-7.5)*1.314,z=H-.425+.291*cos(i*1.771),h=.093+.221*cos(i*2.34)+.472*(x/W)**2;
   pedra(x,z,1.096,h+.074,i,i%4>1);
   if(i%3)touceira(F,x,-.172,z-.614,i*2.23,1.126);
   if(i%2)samambaia(F,x,.02,z-.223,i,1.151);
 }
 for(const v of D){
   for(let i=0;i<8;i++){
     const x=v*(W-1.456-.353*sin(i*2.17)),z=-H+1.789+i*1.486;
     const h=(7.215+1.72*v)*(1-i*.129)+1.14*sin(i*1.97)**2;
     pedra(x,z,2.033-.084*i,h,i);
   }
   const y=v<0?5.46:7.44;
   pedra(v*6.24,-3.761,2.887,y,2+v);
   F.em(v*6.33,y,-3.779,0,v*.81,0,1.24);
   arvore(F,1,2+v,v<0);F.sai();
   pedra(v*3.784,-4.23,2.72,y+1.628,1+v);
   pedra(v*4.882,.62,2.143,2.39-.688*v,4+v);
   pedra(v*6.714,1.897,1.917,1.093-.521*v,3+v);
   for(let j=0;j<6;j++){
     const x=(4.717+.655*j)*v,z=3.872-.664*j;
     pedra(x,z,.891,.334+.399*cos(j*2.371),j,j%2===0);
   }
 }
 // Fonte de pedra, calha e lâmina. A espuma começa no mesmo plano do lago.
 pedra(.034,-5.492,2.569,5.988,1,false);
 for(let i=0;i<17;i++){
   const k=i+1;
   function jato(j){
     const x=(j-8.5)*.24,h=6.132-.091*cos(j*2.847),d=.14*sin(j*1.992);
     return [[x*.914,h,-5.934],[x,h,-3.188],[x*1.015,h-.537,-2.519+d],[x*1.032,h*.487,-1.837+d],[x*1.087,-.252,-1.418+d]];
   }
   const A=jato(i),B=jato(k);
   for(let j=1;j<A.length;j++)F.cor('81c9d1',.111,.176,9).quad(A[j-1],A[j],B[j],B[j-1]);
   const u=A.at(-1)[0],z=A.at(-1)[2];
   F.cor(i%3?'aeebd9':'7db8b9',0,.411).lofa([[-.257,.41,.39,u,z],[.125+.047*sin(i*2.96),.269,.343,u,z],[.241+.133*cos(i*1.99),.119,.142,u,z+.081]],6);
   const x=1.42*u,r=.364+.496*sin(i*2.277);
   for(let j=0;j<3;j++)pau(F,j===2?'95d3cb':'d2f6d9',[x,-.167,z+r+.53+j*.272],[x+.283,-.171,z+r+.55+j*.272],.015,3,.219);
 }
 for(let i=0;i<3;i++){
   const w=3.472+1.77*i,h=4.247+1.55*i;
   const raiz=Array.from({length:13},(_,j)=>{
     const t=j*PI/12;
     return [w*cos(t),h*sin(t)-.423,.512+i*.631+.293*sin(j*.781+i)];
   });
   F.cor(i===1?'753e27':'4e3224').curva(raiz,t=>.26+.072*i+.34*(2*t-1)**4,7);
   for(const j of [2,5,9]){
     const q=raiz[j];
     nuvem(F,q[0],q[1]+.16,q[2],.879,.437,.592,folhas[(i+j)%3],j,6);
   }
   if(i!==1)continue;
   for(const [j,x] of [3,9].entries()){
     const u=raiz[x],h=u[1]-.771;
     pau(F,'ce8b4a',u,[u[0],h,u[2]],.023);
     F.em(u[0],h-.247,u[2]);
     chochin(F,.251,true);F.sai();
   }
 }
 for(let i=0;i<14;i++){
   const x=(i%2===0?-1:1)*(1.49+1.212*floor(i%6/2)+.19*cos(i*1.272)),z=3.036+1.078*floor(i/6)+.19*sin(i*1.184);
   F.cor(i%2?'34775a':'4d9366').lofa([[-.203,.363,.291,x,z],[-.146+.02*sin(i*2.129),.413,.341,x,z]],7);
   F.em(x,-.112,z,-PI*.5);momiji(F,0,0,0,i*.645,.226,outono[i%3][2]);F.sai();
 }
}
function pavilhao(cen,F,p){
 const aula=p.k==='pincel',h=aula?3.826:5.41;
 placa(F,p.w,p.d,0,0,0,null);
 const A=p.w*.5,C=p.d*.5;
 F.cor('6a6f43',0,0,7).quad([-A,0,-C],[-A,0,C],[A,0,C],[A,0,-C]);
 for(const v of D)for(let i=0;i<8;i++){
   const x=(i+2.667)*v,z=C-1.356+.428*sin(i*4.27);
   if(i%2)pedras(F,x,z,v,i);else touceira(F,x,0,z,x,1.62);
   if(i===4||i===7)samambaia(F,x,.002,z+.182,x*2.31,1.27);
 }
 for(const v of D){
   const x=v*7.192;
   F.em(x,0,-.554,0,v*1.341,0,[1.21,1.534,1.186]);arvore(F,1,v+1,true);F.sai();
   for(const u of D){
     pau(F,cedro,[x,1.9,-.554],[x-2.11*v,h-.117,1.932*u],.198);
   }
   bloco(F,cedro,x-2.141*v,h-.262,.361,.417,.312,6.471);
   for(let i=0;i<2;i++)bloco(F,madeira,x-1.511*v+i*v,h-.173,.361,.25,.206,6.335);
 }
 for(let j=0;j<15;j++)bloco(F,j%2?'a45830':'ab6239',0,h-.13,-2.811+.423*j,15.659,.26,.422);
 for(const v of D){
   bloco(F,cedro,0,h+.042,3.449*v,15.896,.233,.222);
   for(let i=0;i<=6;i++){
     const x=(i-3)*2.577,z=v*3.424;
     if(v>0&&i===3)continue;
     bloco(F,telha,x,h+.469,z,.14,1.166,.144);
     bloco(F,ouro,x,h+1.076,z,.163,.11,.174,.164);
     if(i>=1&&!(v>0&&i===4))cabo(F,[x-2.577,h+.981,z],[x,h+.981,z],.137,.042,palha);
   }
   for(const u of D){
     const x=4.306*v,z=2.223*u;
     bloco(F,cedro,x,h+1.32,z,.236,2.71,.231);
     bloco(F,palha,x,h+2.464,z,.362,.24,.338);
     if(v===1)bloco(F,cedro,0,h+2.735,z,10.68,.31,.342);
   }
   F.em(4.287*v,h+1.97,2.806);
   pau(F,cedro,[0,.287,0],[0,.862,0],.033);chochin(F,.277,true);F.sai();
   bloco(F,cedro,4.32*v,h+2.703,0,.253,.308,6.015);
 }
 teto(F,0,h+2.754,0,10.58,6.198,1.91);
 for(let j=0;j<5;j++){
   const x=(j-2)*1.622;
   bloco(F,'e2c18a',x,h+1.311,-2.027,1.611,2.664,.115,.28);
   for(let i=0;i<4;i++)bloco(F,cedro,x-.759+.416*i,h+1.376,-1.966,.064,2.56,.092);
   bloco(F,cedro,x,h+1.378,-1.956,1.631,.076,.143);
   if(j!==0&&j!==4){
     bloco(F,aula?'164c45':'952432',x,h+1.719,-1.832,1.287,1.53,.066);
     momiji(F,x,h+1.744,-1.79,.233*(j-1),.441,ouro);
   }
 }
 for(const v of D){
   bloco(F,cedro,v*.715,h*.5,3.632,.156,h+.213,.152);
   bloco(F,ouro,v*.715,h,3.632,.176,.167,.176);
   ator(cen,F,p,{x:3.254*v,y:h,z:v>0?.67:1.34},v===1?'akagiri':'menvari',-v*1.162,aula?1:2,v>0?1:.85);
 }
 for(let j=0;j<h/.298;j++)bloco(F,madeira,0,.197+.298*j,3.646,1.526,.121,.179);
 bloco(F,madeira,0,h+.749,-.218,5.496,.157,1.06);
 for(const v of D)for(const z of [-.488,.02])bloco(F,cedro,2.365*v,h+.382,z,.145,.755,.144);
 for(let i=-2;i<=2;i++){
   F.em(i*1.032,h+.847,-.198,0,i*.039);bloco(F,linho,0,0,0,.713,.039,.722);
   if(aula){
     F.cor('ad2724').lofa([[.012,.097,.104,.21,.157],[.142,.116,.116,.211,.149]],6);
     pau(F,palha,[.21,.073,.14],[.114,.528,.164],.021);
   }else{
     F.em(0,.024,0,-PI/2);momiji(F,0,0,0,-.25,.16,cereja);F.sai();
   }
   F.sai();
 }
}
function pedras(F,x,z,v,j){
 F.em(x,0,z,0,v*.977);
 const c=['787365','666450','93846c'][j%3];
 F.cor(c).lofa([[-.449,.782,.637],[.242,.612,.578],[.479+.128*sin(j),.399,.299]],7,{t0:0});
 nuvem(F,.256,.299,-.368,.709,.468,.523,folhas[j%3],j,5);
 touceira(F,.532,0,.182,.5+v,1.073);
 if(j%2)samambaia(F,-.391,0,.423,j*1.644,1.187);
 F.sai();
}
function pouso(F,p,meio,orla){
 const R=p.w*.5,H=p.d*.5,n=15,m=10;
 placa(F,p.w,p.d,0,0,0,null);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const d=2*R/n,b=2*H/m,x=-R+i*d,z=-H+j*b;
   const k=Math.abs(i-7),q=j*13+i;
   F.cor(j===0||i===0||i===n-1||j===m-1&&k>1?orla:k===2&&j>5?'b99968':meio,0,0,7);
   F.quad([x,0,z],[x,0,z+b],[x+d,0,z+b],[x+d,0,z]);
 }
 for(const v of D){
   if(p.k==='eco'){
     F.em(v*4.893,0,H-.852);lanternim(F,.583);F.sai();
   }
   for(let i=0;i<8;i++){
     const z=(i-3.5)*H*.23,x=v*(R-.381-.092*cos(i));
     touceira(F,x,0,z,i*.377,1.247);
     if(i%3===1)nuvem(F,x,.254,z,.573,.487,.837,folhas[i%3],i,6);
   }
   const n=p.k==='eco'?3:5;
   for(let j=0;j<n;j++)pedras(F,(R-.929-j*.982)*v,H-1.163+.391*sin(j*2.776),v,j);
 }
}
function instalacao(cen,F,p){
 F.em(p.x,p.y,p.z,0,p.t);
 if(p.lig||p.k==='escada')patamar(cen,F,p);
 if(p.k==='nascente')nascente(cen,F,p);
 else if(p.k==='queda')cascata(cen,F,p);
 else if(p.k==='folhas'||p.k==='pincel')pavilhao(cen,F,p);
 else if(['eco','bordo','lacas','quartel'].includes(p.k)){
   pouso(F,p,p.k==='bordo'?'806347':'a9845a','80714d');
   B.MARCOS.x29(cen,F,p);
   if(p.k==='eco')retorno(cen,F,p);
   if(p.k==='bordo'){
     const mov=p.montarMovel(grupo(cen,F,'Anel de Raiz'));
     if(cen.P.andar)ferida(cen,F,p,mov);
   }
   if(p.k==='quartel')quartel(cen,F,p);
   if(p.k==='lacas')oficina(cen,F,p);
 }else if(p.k==='tengu'||p.k==='lobos')vale(cen,F,p);
 if(p.rampa)passeio(cen,F,p);
 F.sai();
}
function lanternim(F,r){
 F.cor('385258').lofa([[-.102,r],[.149,r],[.261,.816*r]],8);
 F.cor(pedra).lofa([[.242,r*.623],[.594,r*.384],[.76,r*.623]],7);
 F.cor(cal).lofa([[.719,r*.723],[.821,r*.861],[.908,r*.716]],7);
 F.cor(brasa,0,1.618).lofa([[.887,r*.503],[1.239,r*.516]],6);
 F.cor(telha).lofa([[1.208,r*.93],[1.342,r*.854],[1.537,r*.23],[1.647,.121]],8);
 for(const v of D)bloco(F,cedro,.465*r*v,1.074,0,.084,.412,r*.58);
}
function chochin(F,r,fora=false){
 F.em(0,0,0,0,0,0,r);
 F.cor('ffcf79',0,1.19).lofa([[-1.211,.437],[-.922,.838],[-.326,1],[.456,.982],[1.024,.758],[1.213,.445]],8);
 for(const v of D){
   F.cor(sombra).lofa([[v*1.146,.593],[v*1.369,.557]],8);
   F.cor('c0773a',0,.138).lofa([[v*.616,.97],[v*.683,.961]],8);
 }
 if(fora)momiji(F,0,.063,.997,-.19,.72,cereja);
 F.sai();
}
function teto(F,x,y,z,w,d,h){
 F.em(x,y,z);
 const a=w*.5,b=d*.5;
 const ponto=(i,l,f=0)=>{
   const u=i/10,X=(u*2-1)*a,c=abs(2*u-1)**3;
   return [X,h*(1-abs(l))+.651*c*(.32+abs(l)*.68)+f,l*b];
 };
 for(const v of D)for(let i=0;i<10;i++){
   for(const [l,o] of [[0,.61],[.61,1]]){
      const A=ponto(i,v*l),B=ponto(i+1,v*l),C=ponto(i+1,v*o),D1=ponto(i,v*o);
      const borda=[A,B,C,D1],f=q=>[q[0],q[1]-.214,q[2]];
      F.cor(telha).quad(...(v>0?[...borda].reverse():borda));
      F.cor(cedro).quad(...(v>0?borda.map(f):borda.map(f).reverse()));
      if(i===0||i===9){
        const [u,r]=i===0?[A,D1]:[C,B];
        const face=[u,f(u),f(r),r];F.cor(sombra).quad(...(v>0?face:face.reverse()));
      }
      if(o===1){
        const face=[D1,C,f(C),f(D1)];
        F.cor(cedro).quad(...(v>0?face.reverse():face));
        pau(F,palha,D1,C,.068,4);
      }
      pau(F,'557174',A,D1,.061,5);
   }
   if(v>0)pau(F,sombra,ponto(i,0),ponto(i+1,0),.167,6);
 }
 F.sai();
}
function abrir(F,a){
 const e=2.405;
 bloco(F,sombra,0,e*.5,-3.674,8.2,e,6.604);
 for(const v of D){
   const x=v*3.301;
   bloco(F,cedro,x,e+2.391,-1.124,.462,4.926,.593);
   for(let j=0;j<5;j++)bloco(F,cereja,x,e+.48+j*.331,-.285,.144,.174,2.134);
   F.em(x,0,3.888);lanternim(F,.619);F.sai();
   for(let j=0;j<3;j++){
     const u=v*(2.136+.76*j);
     F.em(u,e+3.42,-.436);pau(F,cedro,[0,.391,0],[0,1.338,0],.042,4);chochin(F,.326,true);F.sai();
   }
   F.em(x,e,-.089);
   F.cor(linho).chapa([[-.247,.419],[.228,.233],[.241,3.851],[-.27,3.871]],.047);
   momiji(F,0,2.465,.037,.032,.34,cereja);F.sai();
 }
 bloco(F,madeira,0,e+4.662,-.995,8.167,.348,1.514);
 teto(F,0,e+4.648,-1.979,9.463,4.778,1.06);
}
function placa(F,w,d,x,y,z,c){
 const a=x-w*.5,b=x+w*.5,r=z-d*.5,s=z+d*.5;
 const A=[a,y,r],B=[a,y,s],C=[b,y,s],D=[b,y,r];
 if(c)F.cor(c).quad(A,B,C,D);
 const p=[A,B,C,D];
 for(let i=0;i<4;i++){
   const [x,y,z]=p[i],[X,Y,Z]=p[(i+1)%4];
   F.cor('59615b').quad([x,y,z],[x,y-8,z],[X,Y-8,Z],[X,Y,Z]);
 }
}
// A entrada lateral recorta a lateral da via e pousa exatamente no patamar.
function passeio(cen,F,p){
 const c=cen.P.corr[p.i],z=p.terra||p.d*.5,Z=p.d*.5+p.recuo-.074;
 const a=p.rampa||1.273;
 const pt=x=>[x,cota(c,p.u+x*p.v)-p.y,Z];
 const A=[-a,0,z],B=[a,0,z],C=pt(a),D=pt(-a);
 const n=max(2,round((Z-z)/.389)),linha=(x,t)=>[x,(cota(c,p.u+x*p.v)-p.y)*t,mist(z,Z,t)];
 const bordas=[-a,-a+.139,-a+.183,a-.183,a-.139,a];
 for(let j=0;j<n;j++){
   const u=j/n,v=(j+.942)/n,h=(j+1)/n;
   for(let k=1;k<bordas.length;k++){
     const x=bordas[k-1],X=bordas[k];
     F.cor(k===3?(j%2?'c69363':'cc9c70'):k===2||k===4?palha:cedro)
       .quad(linha(x,u),linha(x,v),linha(X,v),linha(X,u));
     F.cor('523734').quad(linha(x,v),linha(x,h),linha(X,h),linha(X,v));
   }
 }
 for(const [u,v] of [[D,A],[B,C]]){
   F.cor('615859').quad(u,[u[0],-6,u[2]],[v[0],-6,v[2]],v);
 }
 // A mesma tábua não avança sobre o piso de luta. Um apoio de cedro
 // rebaixado une os vértices onde o tabuleiro encontra uma aresta longa.
 for(const v of [0,1]){
    const q=(x,d)=>[x,linha(x,v)[1]-.016,mist(z,Z,v)+d];
    F.cor(cedro).quad(q(-a,-.051),q(-a,.051),q(a,.051),q(a,-.051));
 }
}
// A varanda Akagiri pousa por cima de dois bordos. Na trilha a escada
// vira para a lateral. No regresso a patrulha alcança o patamar pela frente.
function quartel(cen,F,p){
 const P=cen.P,a=P.andar,H=p.piso,b=p.ponte,L=p.d*.5;
 const ini=b.z,h=b.corrimao-H,R=b.largura/2;
 const z=a?12.838:9.568,w=1.594,zip=z-w,fim=z+w;
 const esc=a?0:PI/2,n=30,e=H/(n+1),d=.314;

 if(!a){
   // Completar o chão sob a escada até as duas longarinas. O acesso
   // chega ao nível de serviço no eixo entre os postes da varanda.
   const m=11.48,l=-1.946,r=12.591;
   const A=[l,0,L],B=[l,0,m],C=[r,0,m],D=[r,0,L];
   F.cor('837050',0,0,7).quad(A,B,C,D);
   for(const [u,v] of [[A,B],[B,C],[C,D]])F.cor('504c40').quad(u,[u[0],-6,u[2]],[v[0],-6,v[2]],v);
 }
 // Tronco de transição, braços terminando nas travessas sob o patamar.
 F.em(0,0,z);
 F.cor('4a3130').lofa([[-.368,.617],[.17,.642],[.899,.415],[H*.659,.343],[H-.236,.319]],8);
 for(const v of D)for(const u of D){
   const x=v*1.277,l=u*1.242;
   F.cor('64393a').curva([[0,H*.536,0],[.661*v,H*.733,.571*u],[x,H-.363,l]],[.241,.204,.146],5);
 }
 for(const v of D){
   bloco(F,cedro,v*1.273,H-.312,0,.217,.311,3.161);
   if(v>0)F.cor(ouro).lofa([[.61,.486],[.746,.465]],8);
 }
 bloco(F,madeira,0,H-.104,0,w*2,.208,w*2);
 F.sai();
 const rail=(x,z,X,Z,y=H,Y=H)=>{
   const u=[x,y+h,z],v=[X,Y+h,Z];
   pau(F,madeira,u,v,.066,6);
   cabo(F,[x,y+h*.56,z],[X,Y+h*.56,Z],.079,.039,palha);
 };
 const poste=(x,z,y=H)=>{
   F.cor(cedro).lofa([[y-.229,.105,.105,x,z],[y+h+.053,.094,.094,x,z]],7);
   F.cor(ouro).lofa([[y+h+.017,.117,.117,x,z],[y+h+.102,.125,.125,x,z],[y+h+.169,.031,.031,x,z]],7);
 };
 // A última tábua termina na quina da meseta. As duas cordas em cada
 // lado começam no poste original da varanda.
 const q=ceil((zip-ini)/.331);
 for(let i=0;i<q;i++){
   const u=mist(ini,zip,i/q),v=mist(ini,zip,(i+1)/q);
   bloco(F,i%3===1?'c67d42':'ae6938',0,H-.089,(u+v)*.5,2*w,.178,v-u);
 }
 for(const v of D){
   const x=v*R;
   bloco(F,cedro,x*.886,H-.268,(ini+zip)*.5,.168,.261,zip-ini+.09);
   poste(x,zip);poste(x,fim-.101);
   rail(x,ini-.092,x,zip);
   if(a||v<0)rail(x,zip,x,fim-.101);
 }
 if(!a)rail(-R,fim-.101,R,fim-.101);
 // Escada, dois apoios intermediários sob cada longarina e corrimãos.
 F.em(0,0,z,0,esc);
 const cota=i=>H-(i+1)*e;
 for(let i=0;i<n;i++){
   bloco(F,i%3===0?'a25d32':'b87946',0,cota(i)-.063,w+(i+.5)*d,2*w,.126,d-.002);
 }
 for(const v of D){
   const x=R*v;
   pau(F,cedro,[x*.886,H-.214,w-.096],[x*.886,-.14,w+n*d+.129],.19,6);
   for(const i of [8,21])bloco(F,cedro,x*.886,(cota(i)-.178)*.5,w+(i+.54)*d,.256,cota(i)-.043,.271);
   let l=w-.1,y=H;
   for(const i of [5,12,19,26,29]){
     const Z=w+(i+.48)*d,u=cota(i);
     poste(x,Z,u);rail(x,l,x,Z,y,u);
     l=Z;y=u;
   }
 }
 F.sai();
 for(const [j,o] of p.patrulha.entries())ator(cen,F,p,o,'patrulha',(1-2*(j%2))*.483,j,1);
 cen.sinais.ponte={ini,largura:R*2-.21,H,zip,z,fim,pe:w+d*n,chegada:a?z+w+d*n:z};
 if(a)patrulha(cen,F,p);
}
// A Mesa mantém o corredor de serviço aberto diante das amostras.
function oficina(cen,F,p){
 p.montarVidros(grupo(cen,F,'Cinabre'));
 ator(cen,F,p,p.mestre,'akagiri',-.192,0,1.116);
 for(const [i,u] of p.aprendizes.entries())ator(cen,F,p,u,i?'menvari':'akagiri',i?-.367:.394,1+i,i?.939:.975);
 for(const v of D){
   F.em(v*4.844,0,4.334);lanternim(F,.515);F.sai();
 }
}
function conjunto(cen,pai,f,nome,n,material=cen.materialFundo){
 const m=new T.InstancedMesh(f.geo(),material,n);
 m.name=nome;m.frustumCulled=false;
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 pai.add(m);
 (cen.renques=cen.renques||[]).push(m);
 const o=new T.Object3D();
 return {m,atualizar(func){
   for(let j=0;j<n;j++){
     func(o,j,j/n);o.updateMatrix();m.setMatrixAt(j,o.matrix);
   }
   m.instanceMatrix.needsUpdate=true;
 }};
}
// Luzes em dois filetes no fundo do ancoradouro. Elas se movem em uma
// única chamada de desenho e não disputam os lugares de luz da arena.
function vagalumes(cen,g){
 const f=new Forma(2891);
 f.cor('ffe090',0,3.824).lofa([[-.051,.024],[0,.06],[.052,.021]],5);
 f.cor('ffcf42',0,1.259).curva([[-.134,-.01,0],[0,.018,0],[.073,.061,0]],[.009,.021,.007],4);
 const m=conjunto(cen,g,f,'Vaga-lumes do quartel',67);
 cen.movimentos.push(t=>{
   m.atualizar((o,j,v)=>{
     const lado=j%2?1:-1,u=(v+.0224*t)%1,d=TAU*u,x=lado*(6.112+2.61*cos(d));
     o.position.set(x+.291*sin(t+j),4.613+2.779*sin(2*d)+.226*sin(2.482*t-j),11.472+6.155*sin(d));
     o.scale.setScalar((.708+.535*sin(j*2.57+2.812*t))*(.863+.347*sin(j*2.145)));
     o.rotation.y=d;
   });
 });
}
function folhasNaGuarda(cen,g,estado){
 const lote=(cor,i,n)=>{
    const f=new Forma(318+i);
    momiji(f,0,0,0,0,1,cor,.272);
    const m=conjunto(cen,g,f,'Espiral de folhas',n);
    return t=>{
      const {solta}=estado;m.m.visible=solta<1;
      if(solta>=1)return;
      m.atualizar((o,j,v)=>{
        const k=j*2+i,d=t*(1.437+.023*sin(k))+i*1.622+v*12.492+1.192*sin(k*2.97);
        const r=1+.061*sin(t*2.07+1.961*j);
        const eixo=-4.06+3.14*solta;
        const x=eixo+cos(d)*r*(3.197+.611*solta);
        const z=26.215-4.857*solta+sin(d)*r*2.008;
        const y=.34+2.594*((k*.619)%1)+.104*cos(2.161*t+k)+.231*sin(2*d)+6.611*solta;
        o.position.set(x,y,z);o.rotation.set(k+t*1.268,d,t*.541+3.864*j);
        o.scale.setScalar((.116+.161*(.5+.5*sin(3.82*k)))*(1-suave(.521,1,solta)));
      });
    };
 };
 const cobre=lote('eb4223',0,126),ouro=lote('ffad36',1,67);
 estado.espiral=t=>{cobre(t);ouro(t);};
 cen.movimentos.push(estado.espiral);
}
// Vê-se o primeiro pouso no chão antes do tabuleiro. Os intervalos entre
// fileiras permanecem abertos enquanto as folhas sobem e o caminho volta.
function patrulha(cen,F,p){
 const g=grupo(cen,F,'De volta à Copa Vermelha'),e=cen.passos={fileira:[],solta:0};
 vagalumes(cen,g);
 folhasNaGuarda(cen,g,e);
 for(let j=0;j<4;j++){
   const u=new T.Group();g.add(u);u.rotation.y=PI*.5;
   const l=j%2,h=floor(j/2),x=-2.994-l*2.144,z=25.517+1.433*h;
   const f=new Forma(310+j);figura(f,'patrulha',j,0,true);
   const corpo=movel(cen,u,f,'Guarda dos Passos de Seda');
   const pes=[];
   for(const lado of D){
     const m=new Forma(3031+j),x=.129*lado;
     bloco(m,telha,x,.039,.007,.158,.078,.284);
     bloco(m,'684132',x,.144,-.019,.154,.169,.227);
     m.cor('263e51').lofa([[.162,.096,.103,x,-.019],[.346,.124,.134,x,0],[.596,.133,.155,x,0]],6);
     pes.push(movel(cen,u,m,'Sandália'));
   }
   e.fileira.push({u,pes,corpo,x,z,l,h});
 }
 // A primeira fila chega à boca da escada. A segunda permanece uma
 // passada atrás. O início da marcha é posterior à elevação das folhas.
 const atualizar=t=>{
   e.solta=suave(0,1.614,t);
   for(const q of e.fileira){
     const fase=lim((t-.748-.152*q.l-.116*q.h)/2.561,0,1);
     q.u.position.set(q.x+caminhar(q,fase,10,.361),0,q.z);
   }
   const c=suave(.366,2.441,t);
   if(t>0)cen.ferida.posicionar(1,c);
   if(cen.nevoa)cen.nevoa(c);
   if(cen.sinais.desfecho?.solta!==e.solta)e.espiral(cen.tempo.value);
   cen.sinais.desfecho={t,solta:e.solta,c,x:e.fileira.map(q=>q.u.position.x)};
 };
 cen.partida=atualizar;
 atualizar(0);
 // Duas margens de pedra ancoram a escada e conduzem o olhar ao quartel.
 for(const v of D){
   F.em(v*2.761,0,22.854);lanternim(F,.523);F.sai();
   for(let i=0;i<14;i++){
     const z=8.651+i*1.147,x=(6.918+.307*cos(i*1.011))*v;
     if(i%4===0){F.em(x,0,z);lanternim(F,.441);F.sai();}
     else if(i%4===1)pedras(F,x,z,v,i);
     else {
       touceira(F,x,0,z,i*1.351,.913);
       nuvem(F,x,.273,z,.698,.576,.724,folhas[(i+1)%3],i,5);
     }
   }
 }
}
// Fumaça breve de resina e pétalas. A animação pertence apenas ao rito
// e se recolhe antes do último passo da formação.
function resina(cen,g,p){
 const f=new Forma(2876);
 f.cor('d7dbce').lofa([[-.71,.333,.287],[-.169,.746,.617],[.373,.511,.544],[.72,.263,.239]],6);
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.148,depthWrite:false});
 const l=conjunto(cen,g,f,'Resina',11,m);
 cen.nevoa=c=>{
   l.m.visible=c>0&&c<1;
   if(!l.m.visible)return;
   l.atualizar((o,j,v)=>{
     const t=(v+1.456*c)%1,u=3.476*j+4.951*c;
     o.position.set(p.rito.x+.281*sin(u)*t,p.rito.y+.121+1.396*t,p.rito.z+.192*cos(u)*t);
     o.rotation.set(1.2*t,u,1.358*j);
     o.scale.setScalar((.121+.35*t)*sin(PI*t)*sin(PI*c));
   });
 };
 cen.nevoa(0);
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
  K.cor(estradas[a],t);K.o=12+[5,1,7][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('2e2438').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// O piso de cada passagem encontra as quinas de ambas as margens.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};

const ini=max(c.sa+.07,lado(sa,-w,1),lado(sa,w,1))+.393,fim=min(c.sb-.07,lado(sb,-w,-1),lado(sb,w,-1))-.393;
  via(cen,c,i,F,pt,w,ini,fim,lado);
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// A chama original da campanha fica atrás do vidro. A projeção máxima
// do efeito corresponde a 1,82 vezes a escala passada pelo Palco.
function capuz(cen,F,s,p,r,h,voto){
 const vidro=cen.vidro||(cen.vidro=new Forma(28282));
 const u=r*.515,t=.36*r;
 F.cor(sombra).lofa([[-.143,r*.923],[.157,r],[.25,r*.793]],8);
 F.cor('6e4837').lofa([[.188,r*.601],[h-u*1.317,r*.242],[h-u*1.103,r*.572]],8);
 F.cor('ad6340').lofa([[h-u*1.241,.697*r],[h-u*1.039,.789*r],[h-u*.937,.602*r]],8);
 F.cor(ouro).lofa([[h-u*1.294,r*.456],[h-u*1.238,r*.479]],8);
 const q=F.M.clone();
 vidro.em();
 vidro.M=q;
 vidro.cor('ffca72').lofa([[h-u,.613*r],[h+u,.611*r]],8,{t0:0,t1:0});
 vidro.sai();
 for(let i=0;i<4;i++){
   const k=PI*.25+i*PI*.5;
   bloco(F,cedro,.574*r*sin(k),h,.574*r*cos(k),.073,2.11*u,.073);
 }
 F.cor('35424a').lofa([[h+u*.961,r*.91],[h+u*1.182,r*.894],[h+u*1.881,r*.265]],8);
 F.cor('df9a40').lofa([[h+u*1.805,r*.31],[h+u*1.932,r*.337],[h+u*2.227,r*.087]],7);
 F.cor('ffae44',0,.84).lofa([[h-u*.963,r*.241],[h-u*.517,r*.184]],7);
 const k=voto?'aoi':'fogo',e=t/(voto?.62:.8);
 const y=p.y+h-.799*t;
 cen.chamas.push({x:p.x,y,z:p.z,k,e,sala:s.id,aoi:voto?s:undefined});
 cen.sinais.lampadas.push({s:s.id,k,x:p.x,z:p.z,pe:y-.18*t,teto:y+1.82*t,base:p.y+h-u*.937,capuz:p.y+h+u*.961,cota:p.y+h});
}
function vidraria(cen){
 if(!cen.vidro)return;
 const m=new T.Mesh(cen.vidro.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.12,transparent:true,opacity:.43,depthWrite:false,emissive:0xde7924,emissiveIntensity:.51}));
 m.name='Luz sob o capuz';cen.g.add(m);
 delete cen.vidro;
}
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const P=cen.P,a=P.andar,t=yaw(c);
 const lotes=cen.lotes.filter(p=>p.i===i);
 for(const v of D){
   const inicio=lado(P.salas[c.a],v*w,1),final=lado(P.salas[c.b],v*w,-1);
   const cortes=[inicio,lim(c.sa+1.2,inicio,final),lim(c.sb-1.2,inicio,final),final];
   for(let j=1;j<cortes.length;j++){
     const u=cortes[j-1],q=cortes[j],x=v*w;
     const face=[pt(x,u,-8),pt(x,q,-8),pt(x,q),pt(x,u)];
     F.cor('665c59').quad(...(v>0?face.reverse():face));
   }
   const vazios=[];
   for(const p of lotes){
      if(!p.rampa)continue;
      if(p.v!==v)continue;
      const d=p.rampa+.188;
      vazios.push([p.u-d,p.u+d]);
   }
   const intervalos=[];
   let l=ini;
   for(const [e,h] of vazios.sort((a,b)=>a[0]-b[0])){
      if(e>l)intervalos.push([l,e]);
      l=max(l,h);
   }
   if(l<fim)intervalos.push([l,fim]);
   for(const [u,q] of intervalos){
     if(q-u<.677)continue;
     const n=max(1,round((q-u)/4.78)),x=(w+.129)*v;
     let ultimo;
     for(let j=0;j<=n;j++){
       const d=mist(u+.19,q-.19,j/n),h=(a===1&&lotes.length)?.392:.85;
       const acesa=h>.516&&(j===0&&u===ini||j===n&&q===fim);
       F.em(...pt(x,d),0,t);
       bloco(F,cedro,0,(h-1.134)/2,0,.241,h+1.134,.212);
       bloco(F,ouro,0,h-.289,0,.258,.115,.229);
       bloco(F,telha,0,h,0,.292,.152,.263);
       if(acesa){
          F.em(0,h+.369,0);
          chochin(F,.226);F.sai();
       }
       F.sai();
       if(j){
         const A=pt(x,ultimo,h-.096),B=pt(x,d,h-.096);
         cabo(F,A,B,.144,.038,linho);
         const k=(ultimo+d)/2;
         if(h>.561){
           F.em((A[0]+B[0])/2,(A[1]+B[1])/2-.144,(A[2]+B[2])/2,0,t);
           F.cor(linho).chapa([[-.069,.033],[.044,.049],[.083,-.376],[.009,-.456],[-.061,-.213]],.023);F.sai();
         }
       }
       ultimo=d;
     }
   }
 }
 for(const p of lotes)instalacao(cen,F,p);
}
function entornos(cen,s,F,b){
 const a=cen.P.andar;
 const pts=s.f.pts;
 for(const [j,[x,z]] of pts.entries()){
   const [u,v]=pts[(j+1)%pts.length],t=s.y;
   const face=[[x,t,z],[u,t,v],[u,t-8,v],[x,t-8,z]];
   F.cor('566455').quad(...((v-z)*(x-s.cx)-(u-x)*(z-s.cz)<0?face:face.reverse()));
 }
 for(const p of b.pain){
   const pal=a===2?cen.P.bacia.quartel:null;
   if(pal&&s.id===pal.id&&cos(p.rumo-pal.t)<-.14)continue;
   F.em(p.x,s.y,p.z,0,p.t);
   let m=0;
   function margem(e,h){
     const w=h-e;
     if(w<.102)return;
     const n=max(1,round(w/2.681)),q=w/n;
     for(let i=0;i<n;i++){
       const j=s.id*23+p.i*11+i;
       const x=e+q*(i+.5);
       const H=.217+.096*sin(3.23*j);
       bloco(F,['888675','6d7269','999382'][j%3],x,H*.5-.368,.294,q-.014,H+.73,.59);
       if(q>1.264&&j%3===1){
         F.em(x,0,.425,0,j*2.125);
         const cor=j%5===0?outono[(i+2)%3]:folhas[j%3];
         nuvem(F,0,.212,0,.641,.544,.492,cor,j,5);
         F.sai();
       }
     }
     if(w>5.641&&m++===0&&p.i%2===0&&a!==1){
       for(const d of D){
         F.em((e+h)/2+d*(w*.5-.458),0,.384);
         bloco(F,cedro,0,.463,0,.179,1.136,.187);
         bloco(F,palha,0,1.031,0,.239,.117,.252);F.sai();
       }
       cabo(F,[e+.458,.937,.384],[h-.458,.937,.384],.281,.038,linho);
     }
   }
   if(p.saida){margem(-p.w*.5,p.saida.esq);margem(p.saida.dir,p.w*.5);}
   else margem(-p.w*.5,p.w*.5);
   F.sai();
 }
 if(b.porta)instalacao(cen,F,b.porta);
}
function bacia(F,r,j){
 F.cor('6a726d').lofa([[-.134,r*.978],[.184,r],[.294,r*.972]],16);
 F.cor(cal).lofa([[.238,r*.957],[.419,r*.982],[.478,r*.937],[.471,r*.819],[.284,r*.802]],16,{t0:0,t1:0});
 F.cor('699b96',.283,.219).lofa([[.281,r*.823],[.382,r*.813]],16);
 for(let i=0;i<7;i++){
   const t=i*2.41,w=(i%2?.63:.336)*r;
   F.em(w*sin(t),.383,w*cos(t));
   F.cor('478263').lofa([[-.014,.266],[.022,.28]],6);
   F.em(0,.022,0,-PI/2);momiji(F,0,0,0,t,.193,outono[i%3][2]);F.sai();
   F.sai();
 }
 const x=-.659*r;
 for(const u of D){
   bloco(F,cedro,x,.529,u*.446,.153,1.091,.139);
   bloco(F,madeira,x,.864,u*.446,.193,.113,.183);
   for(const l of D)bloco(F,cedro,x+l*.314,.664,u*.446,.226,.897,.202);
 }
 pau(F,'a49661',[x-.514,.996,0],[x+.721,.854,0],.115);
 pau(F,'c6ede0',[x+.702,.842,0],[x+.702,.378,0],.035,4,.228);
 for(const v of D)pau(F,madeira,[x+v*.103,.882,-.49],[x+v*.103,.882,.494],.069);
}
function objeto(F,p,j,a){
 const r=p.t==='arvore'?.5:p.r;
 if(p.t==='arvore'){arvore(F,0,j,j%4!==2);return;}
 if(p.t==='lago'){bacia(F,r,j);return;}
 if(p.luz){
   const h=p.luzY,u=min(.312,r*.683);
   F.cor(sombra).lofa([[-.117,r*.91],[.13,r],[.229,r*.714]],8);
   F.cor(cedro).lofa([[.18,r*.42],[h-u,r*.256]],7);
   F.cor(ouro,.236).lofa([[.341,r*.476],[.431,r*.433]],7);
   F.em(0,h,0);chochin(F,u,true);F.sai();
   F.cor('315058').lofa([[h+u*1.24,r*.93],[h+u*1.57,r*.931],[h+u*1.97,r*.177]],8);
 }else if(p.t==='coluna'){
   // As estelas guardam amostras de papel do Pavilhão.
   F.cor('586462').lofa([[-.158,r],[.249,r],[.312,.768*r],[1.221,.562*r],[1.316,.472*r]],8);
   F.cor(cal).lofa([[1.199,.674*r],[1.328,.702*r],[1.536,.193*r]],8);
   F.cor('a56649').lofa([[.727,.691*r],[.864,.667*r]],8);
   momiji(F,0,.873,.697*r,.337,.201,cereja);
 }else if(p.t==='biombo'||p.t==='suporte'||p.t==='viga'){
   F.cor('696a66').lofa([[-.156,r],[.106,r],[.258,r*.92]],8);
   const h=p.t==='viga'?1.41:p.t==='biombo'?1.728:1.329;
   for(const v of D){
     const x=.668*r*v;
     bloco(F,cedro,x,h*.5,0,.124,h,.151);
     bloco(F,ouro,x,h-.087,0,.153,.11,.173,.084);
   }
   bloco(F,madeira,0,h-.198,0,r*1.74,.134,.159);
   if(p.t==='biombo'){
     bloco(F,'2e6565',0,h-.671,0,r*1.22,.871,.036);
     for(let i=0;i<3;i++)momiji(F,(i-1)*.291,h-.694,.052,.176*i,.131,palha);
     bloco(F,'b5b690',0,h-1.046,0,r*1.229,.055,.072);
   }else for(let i=0;i<4;i++){
     const x=(i-1.5)*.232*r,z=.102*sin(i),u=.686+.062*cos(i*i+j);
     pau(F,ouro,[x,h-.196,.046],[x,h-u,z],.016);
     F.em(x,h-u,z,0,.231*cos(i*1.328));
     bloco(F,i%2?linho:palha,0,-.138,0,.164,.382,.039,.041);
     bloco(F,cereja,0,-.218,.019,.046,.088,.036,.019);
     F.sai();
   }
 }else{
   F.cor('62665f').lofa([[-.156,r*.949],[.116,r],[.237,r*.837]],7);
   F.cor(['8f9284','9a928a','807d75'][j%3]).lofa([[.211,.81*r,.779*r],[.491,.688*r,.622*r],[.621+.459*sin(.812*j)**2,.426*r,.455*r,.179*r]],7);
   if(j%3===0){
     F.cor(linho).lofa([[.382,.762*r,.738*r],[.467,.735*r,.688*r]],7);
     F.cor('b5482d').lofa([[.392,.784*r,.758*r],[.413,.776*r,.741*r]],7);
   }
 }
}
function sala(cen,{s,F,K}){
 const P=cen.P,a=P.andar;
 L.esplanada(cen,s,K,pisos[a],5,estradas[a],pisos[a],5);
 entornos(cen,s,F,P.bacia.salas[s.id]);
 for(const p of P.bacia.lotes)if(p.lig&&p.id===s.id)instalacao(cen,F,p);
 if(!s.id){
   const p=s.aoi;
   F.em(p.x,p.y,p.z,0,p.eixo);
   F.cor('5c615b').lofa([[-.174,.788],[.164,.8],[.577,.623],[.73,.761]],8);
   bloco(F,cal,0,.764,0,1.23,.142,.867);
   for(let i=0;i<3;i++){
     F.em(.301*i-.301,.835,0,-PI/2,0,.197*i);momiji(F,0,0,0,0,.173,cereja);F.sai();
   }
   F.sai();
 }else if(s.aoi&&!s.aoi.fonte&&s.tipo!=='tesouro'){
   const o=s.aoi;
   F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
   capuz(cen,F,s,o,.754,1.936,true);
   F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,0x87ffe7);
 for(const [j,p] of s.props.entries()){
   if(p.solto)continue;
   const k=F.p.length;
   F.em(p.x,p.y,p.z,0,p.rot);
   if(p.t==='braseiro')capuz(cen,F,s,p,p.r,p.luzY,false);
   else objeto(F,p,j+3*s.id,a);
   if(p.t!=='arvore')caber(F,p,k);
   F.sai();
 }
}
B.CENARIOS.x29=class FlorestaDosBordos extends B.CENARIOS.x29{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;this.sinais={pessoas:[],lampadas:[]};
   ambiente(this);
   musgo(this.materialFundo,P.bacia.bordo);for(const q of this.salas)musgo(q.solido,P.bacia.bordo);
 }
 sala(q){sala(this,q)}
 ponte(c,i){corredor(this,c,i)}
 atualiza(dt,b){
   super.atualiza(dt,b);
   if(this.aproximar)this.aproximar(b);
   if(this.P.andar===2&&this.partida&&b){
     const s=this.P.salas.at(-1);
     if(this.fimDoRito==null&&(s.ofi?.est==='cai'||b.fim==='vitoria'||s.fimT>0||s.estado==='livre'))
       this.fimDoRito=this.tempo.value;
     if(this.fimDoRito!=null)this.partida(this.tempo.value-this.fimDoRito);
   }
 }
 fundo(){
   const a=this.P.andar;
   for(const q of this.salas)textura(q,a);
   this.mar.visible=false;
   const F=new Forma(this.P.semente+362);
   F.va=.074;
   vidraria(this);jardim(this,F);
   this.serra=L.ancora(this,F);
   this.serra.name=['Trilha dos Setenta Bordos','Vale dos Anéis','Mesa de Lacas Cinabre'][a];
   this.serra.castShadow=false;
 }
 fora(){
   for(const m of this.renques||[]){m.dispose();m.geometry.dispose();}
   super.fora();
 }
};
})(window.BT,window.THREE);
