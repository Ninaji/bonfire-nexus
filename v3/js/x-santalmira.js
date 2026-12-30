// X27 · O sino de Sant’Almira / The Bell of Sant’Almira.
// Fontes de lore e limites de adaptação em build/locais-v3/x27/RETOMADA.md.
// PROPOSTA · Ravinas das Coroas Caídas, cobertura soterrada e nave.
// A pista, o recorte dos vãos e as reservas de carga seguem as técnicas de X24–26.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];

const ferro='343142',breu='1f1b29',aco='8494a7',cobre='b16b42',bronze='da9851',madeira='63433a',pinho='ae7351',ocre='99593e',osso='eee4c8',musgo='414143',luz='ffcb6a',sal='ede7db',sinal='9bfbfa',basalto='4b4451',pedra='807884',cal='d3c7b5',negro='252131',nacar='e7d9bc',granito='958880',barro='a64331',telha='d45734',vinho='893037';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);



const trabalho=[
 ['patamar','veluth','torre','salmoura','brennard','restauro','descida'],
 ['barro','madeira','ossatura','tramo','encontro','aramaria','tribuna'],
 ['coro','transepto','galeria','sacristia','nave']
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
function implantarMarcos(P,guardar,lado){
 const b=P.bacia;
 function junto(k,i,w,d,h,v,altura,tolerancias){
   const c=P.corr[i];
   for(const recuo of tolerancias)for(const l of [v,-v])for(const f of [.515,.44,.567,.39,.622,.31,.711]){
     const giro=k==='relogio'?-.437*l:0;
     const t=yaw(c)-l*PI*.5+giro,u=mist(c.sa,c.sb,f),[x,z]=centro(c,u,l*(c.meia+recuo+d*.5));
     const p={k,id:c.a,i,u,v:l,x,y:cota(c,u)+altura,z,t,w,d,r:hypot(w,d)*.5,h,recuo,giro};
     if(livre(P,p,k==='catedral'?.83:1.84))return guardar(p);
   }
   throw Error('Sem patamar para '+[k,P.semente,i]);
 }
 if(!P.andar){
   junto('relogio',0,21.68,13.96,.35,-1,-1.074,[7.189,8.18,9.44,12.6,15.3,18.5,22.4]);
   junto('descida',P.corr.length-1,15.46,13.36,7.22,1,4.325,[5.62,7.52,9.3,12.4,15.3,18.4]);
 }else if(P.andar===1){
   junto('catedral',0,34.46,18.56,13.85,lado,-.467,[1.78,2.58,3.59,4.69,5.8,6.88,8.1,9.13,10.2,13.1,16.4,21.2,27.8]);
 }else{
   const s=P.salas.at(-1),c=P.corr.at(-1);
   const w=21.32,d=12.64;
   for(const a of [.327,-.327,0,.81,-.81,1.1,-1.1]){
     const t=yaw(c)+a,raio=max(...s.f.pts.map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t)));
     const recuo=raio+7.921+d/2,[x,z]=ponto({x:s.cx,z:s.cz},t,recuo);
     const p={k:'sino',id:s.id,x,y:s.y,z,t:t+PI,w,d,r:hypot(w,d)*.5,h:.35,recuo};
     if(livre(P,p,2.24))return guardar(p);
   }
   throw Error('Sem nave em '+P.semente);
 }
}
// Os três núcleos estão em níveis distintos. O bairro do relógio é alcançado
// pela rua mais alta. A fileira de casas termina onde a escarpa cedeu.
function reservarBairros(P){
 if(P.andar)return;
 const b=P.bacia;
 const colocar=(k,i,l,altura,prof,alvo,W,H,giro=.0)=>{
   const c=P.corr[i],u=mist(c.sa,c.sb,alvo);
   for(const recuo of [prof,prof+7,prof+14,prof+21,prof+26,prof+34,prof+49,prof+71,prof+91,prof+139,prof+207,prof+316])for(const v of [l,-l])for(const delta of [0,-6,7,14,-15,22,-21,31,-32]){
     const [x,z]=centro(c,u+delta,v*(c.meia+recuo+H*.5));
     const t=yaw(c)-v*PI*.5+giro;
     const p={k,x,z,y:altura,t,w:W,d:H,id:c.a,r:hypot(W,H)*.5,h:.4};
     if(livre(P,p,9.35)){
       b.reservas.push(p);b[k]=p;return;
     }
   }
   throw Error('Sem rua para '+k+' '+P.semente);
 };
 const lado=b.relogio.v;
 colocar('veluth',0,-lado,3.32,13.3,.647,32,22,-.18);
 colocar('brennard',0,lado,-9.3,28.8,.713,42,27,.063);
 colocar('santalmira',P.corr.length-1,-b.descida.v,-18.4,10.8,.496,38,21,.059);
 b.fachadas=[];
 b.meiaRua=[];
 const e=b.escada,s=P.salas.at(-1);
 for(const lado of D)for(let j=0;j<3;j++){
   const d=[9.128,8.461,7.83][j],w=[7.378,9.138,8.638][j],z=[13.37,23.815,34.753][j];
   const borda=max(...s.f.pts.map(([x,z])=>lado*((x-s.cx)*cos(e.t)-(z-s.cz)*sin(e.t))));
   for(const margem of [1.927,4.372,8.541,11.377]){
     const [x,Z]=ponto(e,e.t,z,lado*(borda+d/2+margem));
     const p={x,z:Z,t:e.t-lado*PI/2,y:e.y-[1.742,2.478,3.36][j]-(lado>0?.983:0),k:'comercio',id:s.id,w,d,r:hypot(w,d)/2,lado,j};
     if(!livre(P,p,1.47))continue;
     b.meiaRua.push(p);b.reservas.push(p);break;
   }
 }
 const casas=[['patio',0,16,12,15.5],['torre',-3.2,20,11,13.6],['cisterna',-1.6,11,9,12.2],
              ['bairro',-3.72,18,15,10.2],['arca',.46,11,10,10.8],['rua',-.45,15,12,11.2]];
 for(const h of b.salas.slice(1)){
   const s=h.s,[tipo,y,w,d,af]=casas[s.id-1];
   const eixo=h.rumo+(s.id%2?-.31:.31);
   const cand=h.pain.filter(p=>!p.saida).sort((v,q)=>cos(q.rumo-eixo)-cos(v.rumo-eixo));
   for(const v of cand){
     const t=v.t+PI;
     const [x,z]=ponto(v,t,-af-d/2);
     const p={x,z,t,y:y+s.y,k:tipo,id:s.id,w,d,r:hypot(w,d)/2};
     if(!livre(P,p,8.85))continue;
     b.fachadas.push(p);b.reservas.push(p);break;
   }
 }
}
function reservarCortes(P){
 if(P.andar!==1)return;
 const b=P.bacia;
 for(const h of b.salas){
   const s=h.s,t=h.rumo+(.5+s.id%2)*PI;
   const ordem=h.pain.filter(p=>!p.saida).sort((p,q)=>cos(q.rumo-t)-cos(p.rumo-t));
   const [k,w,d]=[['arco',12.5,7.7],['claustro',18.1,8.9],['ruina',16.34,8.23],
     ['ripa',11.74,8.25],['portal',15.91,8.66],['trave',13.38,8.64],['beco',17.16,9.86]][s.id];
   busca:for(const recuo of [4.721,6.281,9.527,13.418])for(const q of ordem){
     const [x,z]=ponto(q,q.t,recuo+d*.5),p={x,z,k,w,d,t:q.t+PI,id:s.id,r:hypot(w,d)*.5,h:1.7};
     if(!livre(P,p,2.159))continue;
     b.reservas.push(p);break busca;
   }
 }
}
// Cada cota continua a do gerador para preservar o alcance de tiro e a esquiva.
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
  const nivel=-127;
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);reservarBairros(P);reservarCortes(P);implantar(P);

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
const linho='d8caa3';
function ordem(F,x,y,z,t=0,k=1){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'efca87',0,.062,0,.916,.146,.694);
  bloco(F,linho,0,.149,0,.903,.052,.725);
  bloco(F,'96392e',.147,.176,0,.138,.017,.739);
  F.em(.15,.188,.22);
  F.cor('b72d27',.141,.232).lofa([[-.017,.134],[.052,.119]],8);
  F.sai().sai();
}
function volume(F,c,x,y,z,w,h,d,b=0){
 F.em(x,y,z).cor(c,0,b).bola(w,h,d,8,5,{liso:0});F.sai();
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

// A patrulha fica no talude, fora dos dez papéis ativos.
function baliza(F,h,c,k=1){
 F.cor(basalto).lofa([[-.182,.27*k],[.143,.277*k],[.284,.191*k]],7);
 F.cor(madeira).lofa([[.23,.109*k],[h-.147,.08*k]],7);
 for(const y of [.315,h-.173])F.cor(cobre,.391).lofa([[y-.063,.147*k],[y+.068,.156*k]],7);
 F.cor(c,0,1.846).lofa([[h-.133,.184*k],[h+.121,.169*k],[h+.202,.081*k]],7);
 F.cor(ferro,.288).lofa([[h+.11,.277*k],[h+.204,.265*k],[h+.36,.067*k]],7);
 for(const v of D)bloco(F,cobre,.169*k*v,h,0,.042,.285,.052);
}

const zinabre="55807b";
function cisterna(F,r){
 const n=24,k=r/3.65;
 // Pedra abaixo das linhas de tiro. A ferragem é mais rasa que a base.
 F.em(0,0,0,0,0,0,[1,.845,1]);
 F.cor('605762').lofa([[-.117,r*.937],[.116,r],[.196,r*.976],[.953,r*.924]],n);
 const A=(t,d,y)=>[sin(t)*d,y,cos(t)*d];
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   const t=(i+(j%2)*.5)*TAU/n,u=t+.003,v=t+TAU/n-.003;
   const y=.146+j*.284,h=y+.277;
   const b=r*[.987,.97,.986][j],a=r*.754;
   const cor=[['928887','756e76','938986','756b6c'],['a0938c','9b8d87','aea199','92827f'],['c3b19e','d2beaa','b8a592','cbb7a5']][j][(i*3+j)%4];
   const V=[A(u,b,y),A(v,b,y),A(v,b,h),A(u,b,h),A(u,a,y),A(v,a,y),A(v,a,h),A(u,a,h)];
   F.cor(cor);
   for(const m of [[0,1,2,3],[3,2,6,7],[5,4,7,6],[4,0,3,7],[1,5,6,2],[4,5,1,0]])F.quad(...m.map(q=>V[q]));
 }
 F.em(0,.991*.57,0,0,0,0,[1,.43,1]);
 F.cor(ferro,.224).lofa([[.931,.795*r],[1.028,.791*r],[1.079,.741*r]],n);
 aro(F,'976542',0,1.068,0,.729*r,.05,n);
 for(const v of D){
   bloco(F,'495062',v*.328*r,1.112,0,.356,.083,1.762*r);
   for(const d of D){
     const x=v*.328*r,z=d*.773*r;
     bloco(F,ferro,x,1.17,z,.499,.101,.457);
     bloco(F,'bf7940',x,1.225,z,.382,.066,.379);
     F.em(x,1.231,z);F.cor(zinabre).lofa([[-.054,.087],[.051,.084]],6);F.sai();
   }
 }
 bloco(F,'45414f',0,1.219,0,1.815*r,.158,.409);
 F.cor('bd8347',.168).lofa([[1.043,.986*k],[1.308,.877*k]],10);
 F.cor(vinho).lofa([[1.304,.749*k],[1.359,.727*k]],10);
 // Insígnia em relevo. Uma ameia inteira e duas meias guardam o lacre.
 for(let i=-1;i<=1;i++)bloco(F,'f5c275',i*.241*k,1.395,.018,.149*k,.081,i?.512:.772,.218);
 bloco(F,'f4b967',0,1.372,.271,.766*k,.064,.127,.233);
 F.sai();
 for(let i=0;i<4;i++){
   F.em(0,0,0,0,i*PI*.5);
   bloco(F,'464554',0,.797,.948*r,.687,.593,.164);
   bloco(F,'575467',0,.805,.969*r,.534,.511,.129);
   lacreQuartel(F,r);
   F.sai();
 }
 F.sai();
}
function lacreQuartel(F,r){
 F.em(0,.808,.982*r,PI*.5);
 F.cor('b6743f',.218).lofa([[-.041,.228],[.066,.222]],8);
 F.cor(vinho).lofa([[.054,.167],[.092,.163]],8);
 F.sai();
 F.em(0,.808,.982*r+.103,0,0,PI*.25);
 bloco(F,'ebbb73',0,0,0,.146,.146,.054,.2);
 F.sai();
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
// Ligação das ruas suspensas às fundações antigas. Não há nova porta lógica.
function beiraSala(cen,s,F,h){
 const a=cen.P.andar;
 if(a===2)return recinto(cen,s,F,h);
 peDaRua(F,s.f.pts,s.y,a===0?124:16,s.id);
 for(const v of h.pain){
   F.em(v.x,s.y,v.z,0,v.t);
   const margem=(l,r)=>{
     const w=r-l;
     if(w<.098)return;
     const n=max(1,ceil(w/2.21)),q=w/n;
     for(let i=0;i<n;i++){
       const x=l+q*(i+.5),j=(s.id*7+v.i*2+i)%8;
       const m=(a?.32:.184)+.162*sin(4.003*j);
       const c=(a?['9e6550','955340','713c3c']:['a69a90','877a78','928181'])[j%3];
       bloco(F,c,x,m*.5-.154,.251,q-.011,m+.391,.504);
       if(!a&&q>1.45&&(j===4||j===5||j===3)){
         bloco(F,j===4?'9e7c69':'b9a181',x-.044,m+.231,.263,q*.93,.461,.422);
         if(j===4)bloco(F,cal,x-.054,m+.509,.265,q*.958,.127,.461);
       }
     }
   };
   if(v.saida){margem(-v.w/2,v.saida.esq);margem(v.saida.dir,v.w/2);}
   else margem(-v.w/2,v.w/2);
   F.sai();
 }
}
// Abóbada de volta inteira no vão entre dois pés de pedra.
// A primeira aduela também sustenta a borda oblíqua da rua.
function viaduto(F,pt,w,ini,fim){
 const R=fim-ini,n=max(1,round(R/10.2)),passo=R/n;
 const raio=(passo-1.381)/2;
 const lig=(s,u,h)=>pt(s,u,h);
 const cima=(s,u)=>lig(s,u,-.373);
 for(let i=0;i<n;i++){
   const c=ini+passo*(i+.5),A=ini+i*passo,B=A+passo;
   const arco=(s,j,r=raio)=>lig(s,c-r*cos(PI*j/12),-raio-1.284+r*sin(PI*j/12));
   for(let j=0;j<12;j++){
     const cor=['9b7061','b57e5a','ac7a63','925652'][(i*3+j)%4];
     for(const v of D){
       const a=arco(w*v,j),b=arco(w*v,j+1);
       const l=c-raio*cos(PI*j/12),r=c-raio*cos(PI*(j+1)/12);
       const f=[a,b,cima(w*v,r),cima(w*v,l)];
       F.cor(cor).quad(...(v>0?f.reverse():f));
       const g=[arco((w+.17)*v,j),arco((w+.17)*v,j+1),arco((w+.17)*v,j+1,raio+.584),arco((w+.17)*v,j,raio+.584)];
       F.cor(j===5?'deb780':'be9070').quad(...(v>0?[...g].reverse():g));
       const perfil=[g[3],g[2],arco((w-.05)*v,j+1,raio+.584),arco((w-.05)*v,j,raio+.584)];
       F.quad(...(v>0?perfil.reverse():perfil));
     }
     F.cor('61403e').quad(arco(w+.17,j),arco(w+.17,j+1),arco(-w-.17,j+1),arco(-w-.17,j));
   }
 }
 for(let i=0;i<=n;i++){
   const u=ini+i*passo;
   const y=pt(0,u)[1];
   const poste=(r,d,h,H,cor)=>{
     const p=[[-r,u+d],[r,u+d],[r,u-d],[-r,u-d]];
     for(let j=0;j<p.length;j++){
       const [x,z]=p[j],[X,Z]=p[(j+1)%p.length];
       F.cor(cor).quad(pt(x,z,h),pt(X,Z,h),pt(X,Z,H),pt(x,z,H));
     }
   };
   poste(w,.692,-raio-1.35,-.365,'886658');
   poste(w+.361,1.07,-raio-1.78,-raio-1.202,'d0a574');
   poste(w+.12,.956,-30,-raio-1.76,'885245');
   // Leito de blocos no pé da ponte. Abaixo, argila até o fundo.
   for(let j=0;j<4;j++){
     const a=pt(0,u),b=pt(0,u+.2);
     const t=atan2(b[0]-a[0],b[2]-a[2]);
     F.em(a[0],y,a[2],0,t);
     const H=[-133,-42,-22,-15.61,-11.82][j],h=[-42,-22,-15.61,-11.82][j];
     F.cor(['443749','644045','7a4342','8c524c'][j]).lofa([[H,6.7-.76*j,4.11-.58*j],[h,6.7-.76*(j+1),4.11-.58*(j+1)]],8,{e:5,t0:0,t1:j===3?1:0});
     F.sai();
   }
 }
}
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const P=cen.P,a=P.andar,t=yaw(c);
 if(a===2)return galeria(cen,c,i,F,pt,w,ini,fim,lado);
 if(!a){
   if(i===2||i===4)estreito(F,pt,w,ini,fim);
   else viaduto(F,pt,w,ini,fim);
 }
 if(a===1&&i>0)exposto(F,c,i,pt,w,ini,fim);
 for(const v of D){
   const ext0=lado(P.salas[c.a],v*w,1),ext1=lado(P.salas[c.b],v*w,-1);
   const cortes=[ext0,lim(c.sa+1.2,ext0,ext1),lim(c.sb-1.2,ext0,ext1),ext1];
   for(let j=1;j<cortes.length;j++){
     const u=cortes[j-1],b=cortes[j];
     if(b-u<.00001)continue;
     const h=a?14:.671,s=v*w;
     const cara=[pt(s,u,-h),pt(s,b,-h),pt(s,b),pt(s,u)];
     F.cor(a?'855142':'806665').quad(...(v>0?cara.reverse():cara));
   }
   const x=v*(w+.143),n=max(2,round((fim-ini)/5.78));
   let ant;
   // Uma viga acompanha cada tramo. Pontas embutidas no pé dos marcos de via.
   for(let m=0;m<n;m++){
     const r=mist(ini,fim,m/n),s=mist(ini,fim,(m+1)/n);
     for(let l=0;l<3;l++){
       const u=mist(r,s,l/3),b=mist(r,s,(l+1)/3);
       const borda=[pt(v*(w-.02),u),pt(v*(w+.36),u,.118),pt(v*(w+.36),b,.118),pt(v*(w-.02),b)];
       const [A,B,C,E]=borda;
       F.cor(a?'b27152':'bca78e').quad(...(v>0?[...borda].reverse():borda));
       const queda=[B,[B[0],B[1]-.571,B[2]],[C[0],C[1]-.571,C[2]],C];
       F.cor(a?'815046':'735959').quad(...(v>0?queda:queda.reverse()));
     }
   }
   for(let j=0;j<=n;j++){
     const u=mist(ini+.913,fim-.913,j/n);
     F.em(...pt(x,u),0,t);
     if(j===n||!j){
       baliza(F,1.368,cen.k.luz,.962);
       bloco(F,ferro,0,.192,0,.523,.129,.523);
     }else{
       bloco(F,madeira,0,.243,0,.168,1.426,.178);
       bloco(F,cobre,0,.819,0,.205,.23,.221);
       bloco(F,linho,0,.692,0,.191,.048,.225);
     }
     F.sai();
     if(j)cabo(F,pt(x,ant,.754),pt(x,u,.754),.153,.042,'cb995c');
     ant=u;
   }
 }
 for(const p of cen.lotes)if(p.i===i)marco(cen,p,F);
}
function saidaRavina(cen,F,p){
 const {s}=cen.P.bacia.salas[p.id],a=cen.P.andar;
 const W=p.w/2,H=p.d/2;
 const local=[[-W,H],[W,H],[W,-H],[-W,-H]];
 peDaRua(F,local,0,a?18:134,5,true);
 // Recorte exato da ligação no polígono da sala de chegada.
 const xs=[-2.68,2.68],X=cos(p.t),Z=sin(p.t);
 for(const [x,z] of s.f.pts){
   const u=(x-s.cx)*X-(z-s.cz)*Z;
   if(abs(u)<2.68)xs.push(u);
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
   F.cor('b1896b').quad([x,0,H],[x,0,fim(x)],[u,0,fim(u)],[u,0,H]);
 }
 for(const x of [-2.68,2.68]){
   const y=fim(x);
   F.cor('936553').quad([x,0,H],[x,0,y],[x,-8.4,y],[x,-8.4,H]);
   F.quad([x,0,y],[x,0,H],[x,-8.4,H],[x,-8.4,y]);
 }
 for(let i=0;i<13;i++){
   const h=(i+1)*.185;
   bloco(F,i%2?'895f4e':'926451',0,h*.5,4.978-i*.428,5.71,h,.428);
 }
 if(a===1)return abobada(F);
 const y=2.405;
 bloco(F,basalto,0,y*.5,-3.612,6.689,y,6.48);
 arco(F,0,y,-1.912,2.548,3.054,1.034,1.527,a?'ad7455':'c5a37d',13);
 bloco(F,breu,0,5.231,-5.58,6.917,6.029,.541);
 for(const v of D){
   F.em(v*3.511,0,3.169);
   baliza(F,2.123,luz);
   F.sai();
 }
 ruaPerdida(F,p,a);
}
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 if(p.k==='escada')saidaRavina(cen,F,p);
 else{
   const inicio=F.p.length;
   B.MARCOS.x27(cen,F,p);
   if(p.k==='relogio')pesTorre(cen,F,p);
   else if(p.k==='descida')paredeCabos(cen,F,p);
   else if(p.k==='catedral')corteDaFresta(cen,F,p,inicio);
   else if(p.k==='sino')tribuna(cen,F,p);
 }
 F.sai();
}
// Corte em camadas da ficha regional. Bordo claro de calcário em pó,
// faixa preta viva e argila fria. A irregularidade segue o vinco da rocha.
const suave=(a,b,x)=>{const u=lim((x-a)/(b-a),0,1);return u*u*(3-2*u);};
function peDaRua(F,P,y,H,indice,tampo=false){
 let x=0,z=0;
 for(const [a,b] of P){x+=a/P.length;z+=b/P.length;}
 const D=P.reduce((a,[X,Z],i)=>a+Z*P[(i+1)%P.length][0]-X*P[(i+1)%P.length][1],0);
 if(D<0)P=[...P].reverse();
 const anel=[];
 for(let i=0;i<P.length;i++){
   const [a,b]=P[i],[c,d]=P[(i+1)%P.length],n=ceil(hypot(c-a,d-b)/2.55);
   for(let j=0;j<n;j++){
     const r=j/n,u=mist(a,c,r),v=mist(b,d,r),k=hypot(u-x,v-z);
     const w=.832*sin(u*.548+v*.73+indice*4.25)+.649*cos(u*.864-v*.119);
     const a0=sin(u*.16+v*.3)+.21*w,g=sin(u*.194-v*.25+indice)-.36*w;
     const p=(r,h)=>[u+r*(u-x)/k,y-h,v+r*(v-z)/k];
     anel.push([p(0,0),p(.04,.42+.161*w),p(.14+.137*w,.679+.173*w),p(.33+.273*w,1.403+.291*a0),
       p(.22+.162*w,2.377+.348*a0),p(-.116+.23*w,2.77+.34*a0),p(.382+.34*w,3.12+.36*a0),
       p(.69+.51*w,3.56+.425*a0),p(.81+.849*w,6.31+g),p(.931+.734*w,7.83+g),
       p(1.08+.874*w,8.12+g),p(1.44+.911*w,11.23+.97*g),p(1.53+1.04*w,13.75+1.514*g),
       p(2.62+1.362*w,17.426+g),p(4.724+1.831*w,22.34+g),p(6.1+2.135*w,27.13+g),
       p(6.7+3.91*w,43.4+3.3*g),p(10.6+6.1*w,65.73+9*a0),p(18.2+9.2*g,H)]);
   }
 }
 const estratos=['a79b91','8d7a72','726267','2d2632','201e2c','39333f','a4543f','a64e3d','8b433f','cc7756','aa5648','894541','783f45','884443','a0594e','603949','563444','50415b'];
 const n=H<30?12:estratos.length;
 for(let i=0;i<anel.length;i++){
   const A=anel[i],B=anel[(i+1)%anel.length];
   for(let j=0;j<n;j++){
     F.cor(estratos[j],j===3?.368:0).quad(A[j+1],B[j+1],B[j],A[j]);
   }
   if(tampo)F.cor(['927875','887075','94817a','967473'][i%4]).tri(A[0],B[0],[x,y,z]);
 }
}
function pesTorre(cen,F,p){
 const esq=[[-10.74,4.92],[-7.426,5.511],[-4.227,5.05],[-3.825,3.117],[-3.83,-4.963],[-6.463,-6.352],[-10.74,-5.95]],
 dir=[[4.611,4.682],[7.22,5.761],[10.39,5.017],[10.74,.23],[10.4,-4.546],[6.374,-5.67],[4.429,-4.221]];
 peDaRua(F,esq,0,134,7,true);
 peDaRua(F,dir,0,134,8,true);
 // A rua do sobrado rompe onde acaba a alvenaria.
 for(let j=0;j<6;j++){
   const x=-10.126+j*.986;
   const h=[.064,.106,.077,.096,.063,.052][j];
   bloco(F,j%2?'bca98a':'b7a084',x,h*.5,4.443,.963,h,.736);
   if(j<4){
     bloco(F,'76584d',x,.132,4.919,.932,.282,.194);
     if(j===1)bloco(F,granito,x,.346,4.918,.882,.16,.173);
   }
 }
 // As duas escarpas encontram-se bem abaixo do vão.
 for(const [x,y,z,w,d,h,t] of [[4.99,-1.76,3.641,1.24,1.791,2.057,0],[8.432,-1.081,3.914,2.26,1.493,1.934,.33],[9.212,-1.01,2.094,1.172,1.906,2.113,1],
    [-9.32,-.493,4.461,1.546,.678,.919,.1],[-5.352,-.721,4.768,.897,.679,1.114,-.2],[-4.417,-.744,3.226,1.241,1.101,1.829,-.18]]){
   sedimento(F,x,y,z,w,d,h,t);
 }
 sedimento(F,.425,-34.6,0,12.716,7.33,19.12,-.29);
}
function paredeCabos(cen,F,p){
 const T=[[-6.294,2.021],[-2.022,4.452],[1.97,4.64],[3.321,2.744],[6.41,1.927],[6.44,-3.984],[4.844,-4.92],[-6.28,-4.82]];
 peDaRua(F,T,-7.172,133,8,true);
 // O muro posterior nasce na escarpa e entra por trás dos ganchos.
 const v=[[-6.31,-3.39,-.21],[-4.73,-3.391,.371],[-1.384,-3.391,1.647],[.433,-3.391,1.872],[2.715,-3.392,3.448],[4.504,-3.395,1.026],[6.398,-3.397,.538]];
 for(let i=1;i<v.length;i++){
   const fila=([x,z,h])=>[[x,-7.23,z+.042],[x,-3.22,z+.024],[x,-2.184,z+.027],[x,-.004,z+.139],[x,h,z-.6],[x,h+.228,-4.741],[x,-.233,-4.936],[x,-2.718,-4.691],[x,-3.668,-4.88],[x,-7.627,-4.742]];
   const A=fila(v[i-1]),B=fila(v[i]);
   for(let j=0;j<A.length-1;j++)F.cor(['784845','3d2c34','97523e','8b423f','b76037','b15a3c','784a3e','382437','934435'][j]).quad(A[j],B[j],B[j+1],A[j+1]);
   if(i===1||i===v.length-1){
     const P=i===1?A:[...B].reverse();
     for(let m=2;m<P.length;m++)F.cor('763b3c').tri(P[0],P[m-1],P[m]);
   }
 }
 for(const [x,y,z,w,d,h,t] of [
   [-5.771,-7.46,-1.376,1.507,3.147,8.422,.123],[-5.231,-7.275,1.031,1.699,1.443,5.21,-.1],[-3.122,-7.811,1.669,1.971,1.362,2.24,.293],
   [-4.642,-9.46,-5.214,2.632,1.632,8.81,.124],[2.325,-10.2,-4.978,2.667,1.458,10.742,-.127],[-.683,-7.681,-5.04,2.262,1.712,8.325,.127],
   [5.66,-7.862,-.873,1.627,2.482,6.488,-.17],[4.475,-7.942,.914,1.912,1.773,4.959,-.44],[6.14,-7.646,-2.665,1.362,2.137,10.555,-.178],
   [2.338,-7.81,3.336,1.237,.918,1.827,.23],[-1.598,-7.57,3.82,1.319,.864,1.448,.151]])sedimento(F,x,y,z,w,d,h,t);
}
function abismo(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo;
 const pontos=P.formas.flatMap(f=>f.pts).concat(b.lotes.concat(b.reservas).flatMap(p=>poligono(p)));
 const x=pontos.map(q=>q[0]),z=pontos.map(q=>q[1]);
 const x0=min(...x)-24,x1=max(...x)+24,z0=min(...z)-27,z1=max(...z)+27;
 F.cor('464156').quad([x0-140,-113,z0-140],[x0-140,-113,z1+140],[x1+140,-113,z1+140],[x1+140,-113,z0-140]);
 const perfil=[];
 for(const [a,c,d,h] of [[x1,z0,x0,z0],[x0,z0,x0,z1],[x0,z1,x1,z1],[x1,z1,x1,z0]]){
  const n=ceil(hypot(a-d,c-h)/5.4);
  for(let i=0;i<n;i++){
    const u=mist(a,d,i/n),v=mist(c,h,i/n);
    const r=u-.5*(x0+x1),s=v-.5*(z0+z1),k=hypot(r,s);
    const f=.483*sin(u*.093+v*.081)+.241*sin(u*.226-v*.128)+.162*cos(v*.39-u*.35);
    const g=.54*sin(u*.043+v*.031)+.31*cos(u*.147-v*.074);
    const t=sin(u*.616+v*.421),l=3.7*t+11.85*f;
    const R=1-suave(6,38,abs(u-P.salas[0].cx));
    const y=19+17.3*f+14.6*g+3.2*t-(v===z0?R*13.4:0);
    const p=(q,p)=>[u+q*r/k,p,v+q*s/k];
    const A=[p(-13+l*.41,-124),p(l-5,-38+9*g),p(l-2,-24+7*g),p(l-3,-22.4+7*g),
      p(l,-13+5.9*g),p(l+.6,-10.4+5.9*g),p(l+.9,-9.4+5.9*g),p(l+.35,-7.3+5.9*g),p(l+1.4,-5.5+5.9*g)];
    const topo=max(A.at(-1)[1]+7,y);
    A.push(p(l+8,topo-5),p(l+9,topo-4.6),p(l+10,topo-2.9),p(l+9.7,topo-.67),p(l+10,topo),p(28,min(topo+.79,topo+.74+t)),p(39,topo+6+2*g),p(61,topo+20.4+7*f),p(82,topo+21.2+7*f));
    perfil.push(A);
  }
 }
 const cores=['523b48','673841','a64e36','974531','85323b','b26042','84443c','ab5c45','93463c','b6674b','783842','241e30','514554','c59878','bb967a','784943','aa5c42'];
 for(let i=0;i<perfil.length;i++){
   const a=perfil[i],b=perfil[(i+1)%perfil.length];
   for(let j=0;j<cores.length;j++)F.cor(cores[j]).quad(a[j],a[j+1],b[j+1],b[j]);
 }
}
// Um único material para o vapor frio que sobe de dentro da camada preta.
// Cada fragmento dissolve nas bordas da pluma. As fontes ficam fora da pista.
function vapor(cen,pontos){
 const pos=[],uv=[],ind=[];
 for(const [x,y,z,r,h,t] of pontos){
   const inicio=pos.length/3;
   for(const i of [-1,1])for(const j of [-1,1]){
     pos.push(x,y,z);uv.push(j*r,i*h,t);
   }
   for(const i of [0,1,3,0,3,2])ind.push(inicio+i);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('fumaca',new T.Float32BufferAttribute(uv,3));g.setIndex(ind);
 const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
   uniforms:{tempo:cen.tempo},
   vertexShader:`attribute vec3 fumaca; varying vec3 P;uniform float tempo;
   void main(){int local=gl_VertexID%4;P=vec3(mod(float(local),2.)*2.-1.,float(local/2)*2.-1.,fumaca.z);
    vec4 centro=modelViewMatrix*vec4(position,1.);
    centro.xy+=fumaca.xy+vec2(.21*sin(fumaca.z+tempo*.52),.18*cos(fumaca.z+tempo*.46));
    gl_Position=projectionMatrix*centro;}`,
   fragmentShader:`varying vec3 P; uniform float tempo;
   float camada(vec2 p,float t){return sin(p.x*3.746+p.y*.88+t+sin(p.x*6.-.64*t)*1.34)*cos(p.y*5.56-t+.64*sin(p.x*4.12));}
   void main(){
    vec2 p=P.xy;float t=P.z+tempo*.39;
    float tom=.84+.37*camada(p,t)+.19*camada(p*2.2,t*.77)+.08*camada(p*4.4,t*1.34);
    float mascara=1.-smoothstep(.12,.99,dot(p,p));
    gl_FragColor=vec4(vec3(.537,.771,.986),mascara*tom*.221);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 m.forceSinglePass=true;
 const malha=new T.Mesh(g,m);malha.name='Vapor da faixa preta';malha.frustumCulled=false;cen.g.add(malha);
}
function ravinas(cen,F){
 const b=cen.P.bacia;
 abismo(cen,F);
 for(const p of [b.veluth,b.brennard,b.santalmira])ruaCoroa(F,p);
 for(const p of b.fachadas)fachada(F,p);
 for(const p of b.meiaRua)ruaMercado(F,p);
 const q=[];
 for(const p of [b.veluth,b.brennard,b.santalmira,...b.lotes]){
   const h=p.k==='descida'?-5.81:-1.5;
   for(const [u,z,y,r,d] of [[-.13,.51,-.45,7.68,1.72],[.26,.54,.078,3.97,2.61],[-.44,.559,.21,4.37,2.12],[.08,.538,-2.16,6.38,2.62]]){
     const [X,Z]=ponto(p,p.t,p.d*z,p.w*u);
     q.push([X,p.y+y+h,Z,r,d,q.length]);
   }
 }
 for(const s of cen.P.salas){
   for(const u of D)q.push([s.cx+u*s.R,s.y-3.16,s.cz,6.2,2.63,q.length]);
 }
 vapor(cen,q);
}
// Partes de três antigas cidades-coroa. A leitura vem do desenho dos telhados,
// da largura dos lotes e do corte na rua, sem texto ou novo ponto de interação.
function lanceta(F,x,y,z,w,h,c,acento,br=.09){
 F.em(x,y,z,0,0,0,[w,h,w]);
 const face=(u,f)=>{
    const P=[[-u,0],[u,0],[u,.694],[.7*u,.813],[0,.989],[-.7*u,.813],[-u,.694]];
    for(let j=1;j<P.length-1;j++)F.tri([...P[0],f],[...P[j],f],[...P[j+1],f]);
 };
 F.cor(c);face(.489,.018);
 F.cor(breu);face(.435,.036);
 F.cor(acento,0,br);face(.341,.059);
 bloco(F,c,0,.351,.079,.081,.735,.117);
 bloco(F,c,0,.557,.084,.764,.046,.127);
 bloco(F,c,0,.024,.075,1.124,.089,.179);
 F.sai();
}
function cumes(F,x,z,w,d,h,p,cor,virola,ang,rot,modo=0){
 F.em(x,-.172,z,.063*ang,rot,ang);
 const y=h+p;
 bloco(F,'bc9476',0,.5*h-1.314,0,w,h+2.628,d);
 const W=w*.5+.377,Dp=d*.5+.346;
 const topo=(s,i)=>[s*W*(1-i),h+i*p,Dp];
 for(const s of D){
   const a=topo(s,0),b=topo(0,1),c=[0,y,-Dp],u=[a[0],h,-Dp];
   const rachado=(s*ang>0&&abs(ang)>.115)||w>7;
   if(rachado){
     // A fiada cede nas duas águas mais inclinadas. Atrás dos cacos
     // há espessura real, os caibros à mostra e um forro de pranchas.
     const pt=(q,t,v=0)=>[W*s*(1-q),h+p*q+v,t*Dp];
     const revestir=(tom,q,r,t,v,e=0)=>{
       const A=pt(q,t,e),B=pt(q,v,e),C=pt(r,v,e),D=pt(r,t,e);
       F.cor(tom).quad(...(s>0?[A,D,C,B]:[A,B,C,D]));
     };
     revestir('342834',0,1,-1,1,-.297);
     const n=ceil(Dp*1.84);
     for(let i=0;i<=n;i++){
       const z=i*2/n-1;
       pau(F,'9f6744',pt(0,z,-.094),pt(1,z,-.094),.079);
     }
     const faixa=[0,.207,.39,.577,.754,.88,1];
     for(let i=0;i<faixa.length-1;i++){
       const q=faixa[i],r=faixa[i+1];
       for(let j=0;j<n;j++){
         if(i&&i<5&&abs(j-(.58+.24*i/6)*n)<((i===2||i===3)?1.684:.764))continue;
         const t=j*2/n-1,v=(j+1)*2/n-1;
         revestir(cor,q,r,t,v);
         F.cor('553334').quad(pt(q,t),pt(q,v),pt(q,v,-.074),pt(q,t,-.074));
       }
     }
   }else F.cor(cor).quad(...(s>0?[a,u,c,b]:[a,b,c,u]));
   const A=[a[0],h-.211,Dp],B=[u[0],h-.211,-Dp];
   F.cor(virola).quad(...(s>0?[A,B,u,a]:[a,u,B,A]));
   for(const i of [0,.39,.754]){
      const pt=topo(s,i);
      bloco(F,virola,pt[0],pt[1],0,.131,.162,d+1.091,.025,.18);
   }
   for(const j of D){
     const borde=Dp*j;
     pau(F,virola,[a[0],h,borde],[0,y,borde],.112);
   }
   F.em(0,0,0,0,s*PI/2);
   for(const i of [-1,0,1])lanceta(F,d*.291*i,h-2.268,w*.5,w*.198,1.71,'edd19e',modo?'cd8759':'6ba5a8',modo?.281:.061);
   F.sai();
 }
 for(const j of D){
   F.em(0,0,0,0,j>0?0:PI);
   for(const i of D)bloco(F,'91705a',i*(w*.5-.177),h*.5-.72,d*.5,.32,h+1.39,.355);
   F.cor('d8b583').tri([0,y-.027,d*.5+.051],[-W,h,d*.5+.051],[W,h,d*.5+.051]);
   for(const i of D)pau(F,virola,[i*(W-.041),h-.043,d*.5+.189],[0,y,d*.5+.189],.138);
   lanceta(F,0,h-.562,d*.5+.064,1.334,p*.632,cal,modo?'da854a':'4f858b',.198);
   for(const i of D)lanceta(F,i*w*.237,h-2.925,d*.5,w*.224,2.146,'e9be85',modo?'9a6346':'426c75',.268);
   for(let k=0;k<floor((h-1.77)/3.11);k++){
     const Y=h-3.42-k*3.129;
     bloco(F,'826650',0,Y,d*.5,w+.18,.226,.322);
     for(const i of [-1,0,1])lanceta(F,w*i*.272,Y-2.616,d*.5,1.053,2.071,'e8ba83','423a46');
   }
   bloco(F,'edd096',0,h-.134,d*.5,w+.165,.224,.31);
   F.sai();
 }
 bloco(F,virola,0,y,0,.21,.266,2*Dp+.512,.021,.28);
 F.sai();
}
function campanario(F,x,z,h,r,c,aro,queda,giro,tipo){
 F.em(x,-.63,z,queda*.338,giro,queda);
 const andar=h-4.31;
 bloco(F,'b09980',0,andar/2-1.14,0,r*2,andar+2.28,r*2);
 for(let i=0;i<4;i++){
   F.em(0,0,0,0,i*PI*.5);
   for(let j=0;j<3;j++)lanceta(F,0,andar-3.81-j*3.88,r,1.19,2.77,'e3cb9e','284853',.122);
   bloco(F,'7c6255',r-.176,andar/2-1.997,r-.179,.746,andar+3.991,.739);
   bloco(F,'bf9672',r-.233,h-2.129,r-.242,.762,4.411,.759);
   const a=(k,r0)=>[r0*cos(k*PI/8),h-1.891+r0*sin(k*PI/8)];
   for(let j=0;j<8;j++)entalhe(F,j===3?'ecd2a7':'b69268',0,0,r-.497,[a(j,r-.601),a(j,r-.268),a(j+1,r-.268),a(j+1,r-.601)],0,.717);
   F.sai();
 }
 for(const y of [andar-.172, h-.172])bloco(F,'ddbb85',0,y,0,2*r+.861,.57,2*r+.861);
 for(const y of [andar+.106,h-.343])bloco(F,aro,0,y,0,2*r+.957,.179,2*r+.957);
 if(tipo===1){
   for(let i=0;i<4;i++){
     F.em(0,h,0,0,PI*i*.5);
     for(const x of [-r,0])bloco(F,'cc986c',x,.523,r,.74,1.049,.731);
     F.sai();
   }
 }else{
   const e=r*1.764;
   F.cor(c).lofa([[h,e],[h+.497,e*.76],[h+1.331,e*.654],[h+6.291,e*.076]],4);
   F.cor(aro).lofa([[h+6.21,e*.097],[h+6.56,e*.099],[h+7.375,.012]],6);
   for(let i=0;i<4;i++){
     F.em(0,0,0,0,PI*i*.5);
     pau(F,aro,[e*.462,h+1.29,e*.462],[e*.053,h+6.337,e*.053],.097);
     F.sai();
   }
 }
 F.sai();
}
function ruaCoroa(F,p){
 const w=p.w/2,d=p.d/2;
 F.em(p.x,p.y,p.z,0,p.t);
 const q=[[-w,-d+.5],[-w,d*.402],[-w+.963,d*.916],[-w*.37,d-.612],[w*.13,d],[w*.77,d-.561],[w,d*.62],[w,-d*.851],[w*.71,-d]];
 peDaRua(F,q,0,134,3,true);
 const v=p.k==='veluth',b=p.k==='brennard';
 const ard=v?'285761':b?'9f422e':'524153',friso=v?'69a191':b?'da8b4f':'ab6353';
 for(let j=-4;j<=4;j++){
   const r=(2*w-3)/9,x=j*r;
   bloco(F,'85665a',x,.063,3.811,r-.037,.182,3.43);
   bloco(F,'ab8a6f',x,.19,5.581,r-.071,.209,.366);
   if((j+5)%3!==1)bloco(F,'b08d69',x*.985,.321,2.014,r-.099,.798,.533);
 }
 for(const x of [-.734,-.528,.206,.673]){
   const H=x<-.613?3.467:x>0?2.232:1.277;
   sedimento(F,w*x,-.661,d*.104+1.11,3.262,3.711,H,.24+x);
 }
 for(const x of [-.652,.295,.578])sedimento(F,w*x,-.79,d*.821-1.26,4.371,2.14,2.023-x,.077+x);
 if(v){
   campanario(F,-4.762,-1.226,14.53,1.996,ard,friso,.247,-.176,0);
   cumes(F,2.834,-3.124,7.662,8.522,7.641,5.44,ard,friso,.084,-.074);
   cumes(F,11.172,-1.841,4.774,5.568,4.996,2.662,'344456',friso,-.18,.188);
   cumes(F,-10.87,-3.974,5.621,6.627,2.496,3.684,'405e5f',friso,.073,-.281);
   cumes(F,-7.72,7.716,5.237,3.243,1.014,2.524,ard,friso,-.21,.19);
 }else if(b){
   campanario(F,12.556,-3.74,19.84,2.571,ard,friso,-.274,-.08,1);
   cumes(F,-1.672,-4.724,11.664,11.41,13.172,5.231,ard,friso,-.148,.131,1);
   cumes(F,-12.477,-3.522,5.83,7.94,8.642,3.33,ard,'bc7341',.027,.024,1);
   cumes(F,6.617,7.815,5.611,4.192,7.738,3.665,'754435',friso,-.251,.09,1);
   cumes(F,-7.494,8.372,6.321,4.633,5.668,3.11,'7a4942',friso,.183,-.137,1);
 }else{
   campanario(F,-6.129,-3.128,24.474,2.143,ard,'d79155',.23,-.244,0);
   cumes(F,.922,-3.98,6.772,8.518,10.232,5.182,ard,friso,.19,.059);
   cumes(F,10.742,-3.611,6.811,7.741,6.621,4.24,'484058',friso,-.174,.179);
   cumes(F,5.888,7.68,7.224,3.449,2.934,3.016,ard,friso,-.229,-.025);
 }
 F.sai();
}
// A meia rua acompanha o patamar antigo. As portas estão sob o barro.
function ruaMercado(F,p){
 const x=p.w*.5,z=p.d*.5;
 F.em(p.x,p.y,p.z,0,p.t);
 peDaRua(F,[[-x,-z],[-x,z-.39],[-.53*x,z],[x,.83*z],[x,-z]],0,131,p.j,true);
 const c=p.lado<0?'663e4f':'593e4e';
 if(p.j===0){
   cumes(F,.09,-.981,5.381,5.071,p.lado<0?6.334:10.821,4.136,c,'b56a43',p.lado*.157,.044);
 }else if(p.j===1){
   cumes(F,.121,-.973,6.065,4.268,p.lado<0?6.636:4.481,3.278,c,'ba7549',p.lado*-.223,.074);
 }else{
   F.em(.15,0,-1.118,.122,.028,.137*p.lado);
   bloco(F,'a7826b',0,1.728,0,6.179,5.061,3.918);
   for(const u of [-1,0,1])lanceta(F,u*1.762,1.573,1.979,1.119,1.934,'d1b594','4a3941');
   bloco(F,'b69870',0,4.296,0,6.35,.345,4.067);
   for(let i=0;i<5;i++){
     const h=[1.461,1.041,.554,.477,.986][i];
     bloco(F,i%2?'856446':'ac8260',i*1.161-2.332,4.429+h/2,1.621,1.147,h,.744);
   }
   F.sai();
 }
 const m=p.j*1.181+p.lado*.93;
 sedimento(F,-1.421,-1.18,z-.891,2.315,1.649,2.819+.91*cos(m),.029);
 sedimento(F,1.341,-1.537,z-1.217,2.511,1.936,3.783+1.24*sin(m),.196);
 F.sai();
}
// Ruas interrompidas da ficha regional. As inclinações e a ordem das fiadas
// são fixas por fachada. O pé das casas entra no depósito de argila.
function sedimento(F,x,y,z,w,d,h,t){
 F.em(x,y,z,0,t);
 const perfil=[[-.09,.876],[.29,1],[.59,.94],[.82,.756],[.931,.592],[1,.238]];
 const cores=['693942','95443a','aa543b','b96646','ca8055'];
 const P=perfil.map(([a,r],i)=>Array.from({length:9},(_,j)=>{
   const u=j*TAU/9,v=.864+.101*sin(5.41*j+x)+.026*sin(a*5+3*j+z);
   return [(v*r*sin(u)+.097*a)*w,(a+(.043+.074*a)*sin(x+i*.546-j*2.06))*h,(v*r*cos(u)+.086*a)*d];
 }));
 F.pele(P,{cores:j=>[cores[j]],t0:0});
 F.sai();
}
function estreito(F,pt,w,ini,fim){
 for(const v of D){
   const n=ceil((fim-ini)/1.672),l=v*w;
   const perfil=(j,u=mist(ini-.21,fim+.21,j/n))=>{
     const k=.696*sin(u*1.913)+.317*cos(u*.672);
     const p=(d,h)=>pt(l+v*d,u,h);
     return [p(0,-.413),p(.723+.24*k,-.904),p(.503+.32*k,-2.31),p(.716+.347*k,-2.546),p(.53+.328*k,-4.84),p(1.116+.41*k,-5.63),
       p(2.138+.792*k,-10.82-1.56*k),p(3.824+1.73*k,-24-2.84*k),p(9.345+2.87*k,-125)];
   };
   for(let i=0;i<n;i++){
     const A=perfil(i),B=perfil(i+1);
     for(let j=0;j<A.length-1;j++){
       const f=[A[j],B[j],B[j+1],A[j+1]];
       F.cor(['8f7774','745959','423740','241c2a','6d403b','9a4538','7f3535','603742'][j]).quad(...(v>0?f:f.reverse()));
     }
   }
 }
}
function fachada(F,p){
 F.em(p.x,p.y,p.z,0,p.t);
 const w=p.w/2,d=p.d/2;
 const q=[[-w+.32,-d],[-w,d*.621],[-w*.666,d-.49],[w*.156,d],[w*.792,d*.91],[w,d*.47],[w,-d*.687],[w*.641,-d]];
 peDaRua(F,q,0,131,p.id,true);
 const k=p.k;
 if(k==='patio'){
   cumes(F,1.956,-.712,8.61,6.523,6.991,4.728,'285561','73a58f',.3,.111);
   campanario(F,-5.038,-1.027,14.86,1.852,'364e54','a77746',.219,.215,0);
 }else if(k==='torre'){
   cumes(F,-4.175,-1.318,6.66,6.32,4.75,3.71,'823e38','da8151',.057,-.12,1);
   campanario(F,5.114,-1.726,17.71,2.138,'6e3533','c27544',.182,-.329,1);
 }else if(k==='cisterna'){
   F.em(0,-1.446,0,.072,.282,.164);
   arco(F,0,0,0,2.792,4.321,.794,.965,'b48869');
   F.sai();
   for(const x of [-3.62,3.66])bloco(F,'98664c',x,.634,-1.641,1.354,3.56,2.794);
 }else if(k==='bairro'){
   cumes(F,2.173,-1.862,7.112,6.66,7.462,4.99,'6d4650','ae704d',-.268,.037);
   cumes(F,-4.544,-.495,4.96,5.634,6.15,3.416,'8b3e35','ac734c',.014,-.317);
 }else if(k==='arca'){
   cumes(F,-.482,-1.232,5.765,5.9,3.815,3.414,'553e52','b7624c',-.32,-.048);
 }else{
   cumes(F,-1.352,-1.916,6.627,5.541,5.973,3.719,'654657','bd7a4e',.187,.117);
   campanario(F,4.241,-2.068,11.017,1.722,'4c384e','b36c44',-.215,-.227,0);
 }
 sedimento(F,-.27*w,-.37,2.676,.644*w,d*.45,2.771,.36);
 sedimento(F,.556*w,-.71,2.677,.32*w,d*.39,3.51,.191);
 for(let i=-2;i<=2;i++)bloco(F,i%2?'907363':'b88f71',w*.311*i,.112,d*.775,w*.306,.291,.94);
 F.sai();
}
function ruaPerdida(F,p,a){
 for(const v of D){
   // Ombreiras que prolongam a última arquivolta.
   bloco(F,'966146',v*3.669,1.226,-1.911,1.436,2.55,2.149);
   bloco(F,'c29b76',v*3.685,3.79,-1.947,1.184,2.493,1.706);
   bloco(F,'644738',v*3.695,5.384,-1.921,1.359,.801,1.897);
   bloco(F,'e6bc84',v*3.771,5.849,-1.867,1.364,.189,1.987);
   // Vestígios dos sobrados. Um trecho do andar alto ficou de pé.
   F.em(6.481*v,-.846,-1.606,0,.064*v,.093*v);
   const h=v<0?8.422:6.433;
   bloco(F,'ad8869',0,h*.5,0,4.461,h,6.48);
   bloco(F,'886248',0,h-.171,0,4.632,.479,6.632);
   for(const u of D){
     lanceta(F,u*.981,h-3.414,3.241,1.432,2.667,'d1ad82','56434d');
     bloco(F,'8c5c45',u*2.022,h*.5,3.111,.418,h+.316,.786);
   }
   for(let i=0;i<5;i++){
     const y=1.019+.956*cos(1.483*i+v);
     bloco(F,i%2?'aa7857':'94664b',1.433*(i%2?1:-1),h+.5*y,-2.381+i*1.11,.948,y,1.084);
   }
   if(v===-1){
     F.em(0,h,-1.02,0,0,-.378);
     bloco(F,'654054',0,.138,0,4.625,.31,4.393);
     for(const z of D)bloco(F,'b7764a',0,.278,z*1.952,4.864,.206,.273);
     F.sai();
   }
   F.sai();
   sedimento(F,7.637*v,-1.131,2.589,2.173,3.74,v<0?4.799:5.961,.146*v);
   sedimento(F,4.859*v,-.434,3.303,1.478,2.673,3.016,-.131*v);
   sedimento(F,7.543*v,-.877,-3.88,2.153,3.145,9.66,.176*v);
   sedimento(F,4.81*v,-1.133,-4.19,2.46,2.112,11.279,-.036*v);
   for(let k=0;k<4;k++){
     const x=3.046+.434*k,y=.469+.2*k;
     bloco(F,k%2?'996a4b':'b8855a',v*x,y*.5,4.927+.354*k,.51,y,.76);
   }
 }
 // Leito alto visível por trás da última aduela.
 sedimento(F,.113,-.77,-6.007,4.738,1.061,11.147,-.031);
 for(const x of [-1.658,-.841,0,.887,1.72])bloco(F,'5b4043',x,4.997,-4.855,.272,5.089,.298);
}
// Pedras de rua no primeiro plano, marga molhada no segundo,
// calcário com juntas de bronze no terceiro. O piso do combate é fosco.
const pisos=['a88978','956956','706374'],estradas=['b49479','a77a5e','80737e'];
function textura(q,a,cen){
 const m=q.piso,anterior=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'ravinas-santalmira-'+a;
 m.onBeforeCompile=function(s){
   anterior.call(this,s);
   const forma=[
     'vec3 b=blocos(q,vec2(1.592,.756),2.6);float exposto=smoothstep(.242,.601,f2(q*.264+2.7));return vec3(mix(.69,b.x,exposto),.325+.271*b.y,exposto*b.z*.674);',
     'float v=.6*n2(q*.263)+.4*f2(q*.72);return vec3(.612+.181*v,.427+v*.24,0.);',
     'vec3 b=blocos(q,vec2(2.23,1.392),1.41);return vec3(b.x,.372+.213*b.y,.57*b.z);'
   ][a];
   const cor=[
     'float po=smoothstep(.446,.713,fp+.08*gr); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.278,.222,.211),po*.56);',
     'float barro=smoothstep(.37,.719,gg+.115*gr); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.391,.172,.129),barro*.56);',
     'float cinza=smoothstep(.29,.826,gg); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.256,.221,.223),cinza*.48);'
   ][a];
   s.fragmentShader=s.fragmentShader.replace('vec3 piso(int k,vec2 q,vec2 c){','vec3 piso(int k,vec2 q,vec2 c){if(k>=0){'+forma+'}')
    .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','poca=0.;float musgo=0.;'+cor)
    .replace('float veia=smoothstep','float veia=.039*smoothstep')
    .replace('float metalnessFactor=k==9?', 'roughnessFactor=.952;float metalnessFactor=k==9?');
   if(a===1){
     const c=cen.P.bacia.catedral;
     const dx=c.x+cos(c.t)*c.passo.x-q.s.cx,dz=c.z-sin(c.t)*c.passo.x-q.s.cz;
     const t=q.s.id?atan2(q.s.fx,q.s.fz):atan2(dx,dz);
     s.uniforms.uEixo={value:new T.Vector4(sin(t),cos(t),q.s.R,q.s.id)};
     s.fragmentShader='uniform vec4 uEixo;\n'+s.fragmentShader.replace('float ve=abs',`
        vec2 vRua=vec2(dot(c,uEixo.yx*vec2(1.,-1.)),dot(c,uEixo.xy));
        float d=abs(vRua.x);
        float R=uEixo.z;
        float fio=abs(d-2.21);
        float rastro=smoothstep(-R*.72,-R*.29,vRua.y)*(1.-smoothstep(R*.428,R*.822,vRua.y));
        float solo=.46*gg+.163*gr+.377*f2(vec2(.821,1.491)*vRua*.482);
        float limite=1.-smoothstep(1.96,2.64,d);
        float lama=smoothstep(.319,.715,solo);
        vec3 pedraVelha=blocos(vRua,vec2(1.207,.873),.982);
        vec3 silhar=vec3(.277,.225,.201)*(.68+.414*pedraVelha.y+.186*gr)*(1.-.62*pedraVelha.z);
        float losango=abs(abs(fract(vRua.y*.692)-.5)+fio*.94-.258);
        vec3 friso=mix(vec3(.078,.065,.059),vec3(.491,.249,.108),max(1.-smoothstep(.028,.054,losango),1.-smoothstep(.027,.057,abs(fio-.377))));
        silhar=mix(silhar,friso,1.-smoothstep(.421,.473,fio));
        diffuseColor.rgb=mix(diffuseColor.rgb,silhar,rastro*limite*(1.-lama*.65)*(ponte?0.:1.));
        float vei=1.-smoothstep(.019,.048,abs(vRua.x+sin(vRua.y*.9)*.273+gr*.223-.417));
        diffuseColor.rgb*=1.-vei*.491*rastro*(ponte?0.:1.);
        float ve=abs`);
   }
   if(a===2){
     s.uniforms.uRoda={value:new T.Vector2(q.s.R,q.s.id)};
     s.fragmentShader='uniform vec2 uRoda;\n'+s.fragmentShader.replace('float ve=abs',`
       if(!ponte){
         float r27=uRoda.x;
         float an27=atan(c.y,c.x);
         float aa27=abs(dO-.741*r27);
         float arco27=r27*.741*6.283185;
         float b27=abs(fract(an27*floor(arco27/2.617)/6.283185)-.5)*2.;
         float los27=abs(b27+aa27*1.418-.863);
         float veia27=max(1.-smoothstep(.031,.067,los27),1.-smoothstep(.024,.056,abs(aa27-.691)));
         float faixa27=max(1.-smoothstep(.028,.055,abs(aa27-.853)),veia27);
         vec3 ouro27=vec3(.372,.21,.107)*(.68+.294*gr);
         diffuseColor.rgb*=1.-.46*(1.-smoothstep(.691,.921,aa27));
         diffuseColor.rgb=mix(diffuseColor.rgb,ouro27,faixa27*.772);
         float l27=smoothstep(.449,.906,dO/r27);
         float brilho27=.56+.49*cos(an27*19.-2.611*sin(an27*3.));
         vec3 vidro27=mix(vec3(.11,.212,.356),vec3(.37,.191,.049),smoothstep(-.38,.73,sin(an27*4.+uRoda.y)));
         diffuseColor.rgb+=l27*vidro27*brilho27*(.573+.271*gr);
       }
       float ve=abs`);
   }
   if(!a){
     s.uniforms.uBairros={value:q.s.R};
     s.fragmentShader='uniform float uBairros;\n'+s.fragmentShader.replace('float ve=abs',`
       if(!ponte){
          float beira=smoothstep(.422,.839,dO/uBairros);
          vec2 rua=q*.258;
          float terra=smoothstep(.31,.668,fp*.32+gg*.36+.31*f2(vec2(.34,1.18)*rua+.11*gr));
          terra=beira*smoothstep(.415,.889,terra);
          diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.333,.116,.059)*(.76+.39*gr),terra*.754);
          vec2 arrasto=vec2(.947*q.x+.319*q.y,-.319*q.x+.947*q.y);
          vec3 pedraSolta=blocos(arrasto,vec2(.784,.432),1.514);
          float tijolo=smoothstep(.628,.802,pedraSolta.y)*terra;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.343,.204,.151)*(.61+gr)*(1.-.62*pedraSolta.z),tijolo);
       }
       float ve=abs`);
   }
 };
}
const horas=[
 ['282c4d','925269','ffd486','a9808c','ffcf98','bdcce4','946b67',2.96,1.168,.00852,1.104],
 ['141935','344879','af727b','75637b','ffcb9b','a5bbe5','704958',2.49,1.123,.01137,1.112],
 ['211c36','362040','433245','60495b','ffbf7c','c9cde2','be8972',2.16,1.12,.00884,1.089]
];
function ambiente(cen){
 const P=cen.P,a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den,sat]=horas[a];
 const l=t+(!a?.199:a===1?-.218:.462);
 cen.tema={...cen.tema,topo,meio,baixo,nev,luz,ceu,chao,mar:basalto,fl,den,tema:'bruma',
   topoL:topo,meioL:meio,baixoL:baixo,denL:den*.873,bruma:den*.148,brumaL:den*.117,fh:[1.38,1.499,2.646][a],
   dir:[-.654,a===2?.73:.842,.421],lua:[sin(l),[.214,.316,.194][a],cos(l)],tamLua:[.097,.108,.112][a],sol:false,negra:1,
   corLua:['ffdda4','ffc07d','ffc168'][a],est:.418,grade:{exp,sat}};
 cen.k.luz=['ffcd6e','f8c467','ffb557'][a];
 cen.paletaFonte=[basalto,pedra,bronze,'91eeef'];
 for(const p of P.luzes){
    p.f=[.838,.789,.854][a];p.cor=parseInt(cen.k.luz,16);
    p.y+=.36;
 }
}
// Campo de cotas. A mesma triangulação posiciona as raízes, ferragens e ruínas.
// Uma célula inteira de reserva segura a malha abaixo dos vértices da pista.
function cobertura(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,a=P.andar;
 const passo=1.884;
 const sol=cen.terreno={passo};
 const n=ceil((e.leste-e.oeste+152)/passo),m=ceil((e.sul-e.norte+164)/passo);
 const X=e.oeste+e.x-76,Z=e.norte+e.z-82;
 const A=[],lotes=cen.lotes.map(p=>({...p,st:sin(p.t),ct:cos(p.t)}));
 const C=['54384a','6f4148','854847','a45b4b','bb6c50','cd8166'];
 const g=b.catedral;
 const medir=(x,z)=>{
   let d=1e4,y=0,teto=1e4;
   const mudar=(r,c,h=c)=>{
      if(r<d){d=r;y=c;}
      if(r<passo*1.56)teto=min(teto,h);
   };
   for(const s of P.salas){
     if(abs(x-s.cx)+abs(z-s.cz)>s.R*2+max(d,4)*1.57)continue;
     mudar(geo.sd(s.f,x,z),s.y-.24);
   }
   for(const c of P.corr){
     const dx=x-c.ax,dz=z-c.az,u=lim(dx*c.dx+dz*c.dz,c.sa,c.sb);
     const r=hypot(dx-c.dx*u,dz-c.dz*u)-c.meia,v=cota(c,u);
     mudar(r,v-.267,v-.34-abs(cota(c,u+passo*1.6)-cota(c,u-passo*1.6)));
   }
   for(const p of lotes){
     const dx=x-p.x,dz=z-p.z;
     let l=abs(dx*p.ct-dz*p.st)-p.w*.5,t=abs(dx*p.st+dz*p.ct)-p.d*.5;
     if(p.k==='catedral')continue;
     mudar(max(l,t),p.y-.43);
     if(!p.recuo)continue;
     const h=dx*p.st+dz*p.ct-p.d*.5;
     mudar(max(l+p.w*.5-(p.frente?2.7:2.31),h-p.recuo,-h),p.y-.84);
   }
   const s=.63*sin(.088*x+sin(.113*z))+.294*sin(z*.119+x*.051)+.092*cos(.58*z-x*.132);
   const r=sin(x*.026-z*.043)+.72*sin(z*.046+x*.014);
   const l=sin(.437*z+.131*x)+.9*sin(.35*x-.18*z);
   const delta=suave(1.116,8.6,d);
   const [u,v]=noMonte(g,x,z);
   const dist=max(abs(u)-13.87,abs(v)-5.27);
   const base=suave(4.02,22.63,d);
   const morro=.46+.273*s+.052*l+.094*r;
   const corte=morro+suave(.73,3.64,morro*2)*(2.3+.59*l)+.093*l;
   let h=y-.244+delta*(.863+.48*l)+base*(3.6+1.24*r+6.381*corte);
   // O barro envolve a ardósia abaixo da galeria. O corte frontal deixa ver as botas.
   const t=suave(8.4,15.2,abs(u)),lateral=suave(-1.12,-6.71,v);
   const banco=g.y-.298+t*(.921+.757*s)+lateral*(1.69+.38*s+.469*l);
   h=mist(banco,h,suave(.07,6.931,dist));
   // Visada da abertura desde a via inteira, inclusive quando o lote
   // precisou recuar para respeitar as duas salas nos extremos.
   if(v>-.211&&v<g.d*.5+g.recuo+6.2){
     const d=abs(u+5.166),abertura=mist(5.314,14.624,suave(2.34,18.7,v));
     const teto=g.y+.186+.094*l+.37*suave(5.27,20.8,v);
     h=mist(min(h,teto),h,suave(abertura,abertura+3.6,d));
   }
   if(abs(u)<16.742&&abs(v)<8.821)h=max(h,g.y-.72);
   return [x,min(h,teto),z,d,s,l];
 };
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)A.push(medir(X+passo*i,Z+passo*j));
 function pele(v,u,w){
   const q=(v[4]+u[4]+w[4])*.941+(v[5]+u[5]+w[5])*.232;

   const cor=C[lim(round(2.56+q-.039*(u[1]+v[1]+w[1])),0,C.length-1)];
   F.cor(cor).tri(v,u,w);
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const k=j*(n+1)+i,l=k+n+1;
    pele(A[k],A[l],A[k+1]);pele(A[l+1],A[k+1],A[l]);
 }
 const vert=(i,j)=>A[lim(i,0,n)+lim(j,0,m)*(n+1)];
 // A transição distante cresce a partir da última fileira, sem inserir outro plano debaixo.
 for(const d of D)for(const v of D){
   const N=v>0?n:m;
   let borda=[];
   for(let i=0;i<=N;i++)borda.push(v>0?vert(i,d>0?m:0):vert(d>0?n:0,i));
   for(let g=1;g<=6;g++){
     const faixa=borda.map(([x,y,z],i)=>{
       const u=(i/N-.5)*2,k=27+11*g;
       const h=2.7+g*2.17+3.33*sin(i*.192+d*3+g)-1.44*sin(i*.581)+sin(i*.073-g)*7.31;
       return [x+(v>0?u:d)*k,(h*(1-abs(u)**7)+abs(u)**7*(2.7+g*2.17))*1.64,z+(v>0?d:u)*k];
     });
     for(let i=1;i<=N;i++){
        const face=[borda[i-1],faixa[i-1],faixa[i],borda[i]];
        F.cor(g%2?C[1]:C[2]).quad(...(d===v?face:face.reverse()));
     }
     borda=faixa;
   }
 }
 sol.em=(x,z)=>{
   const u=lim((x-X)/passo,0,n-.00001),v=lim((z-Z)/passo,0,m-.00001),i=floor(u),j=floor(v);
   const dx=u-i,dz=v-j,k=j*(n+1)+i,l=k+n+1,r=dx+dz;
   return (r<=1?(1-r)*A[k][1]:(r-1)*A[l+1][1])+(r<=1?dx:1-dz)*A[k+1][1]+(r<=1?dz:1-dx)*A[l][1];
 };
 sol.livre=(x,z)=>medir(x,z)[3];
 sol.miolo={X,Z,n,m};
 const emitidas=[];
 for(const p of b.reservas)ruinaCoberta(cen,F,p,emitidas);
 if(emitidas.length)vapor(cen,emitidas);
}
// Sant’Almira. O corte não altera a geometria da oficina. O cobre do teto
// marca a mesma linha interrompida que aparecia na janela da Vigília.
function corteDaFresta(cen,F,p,inicio){
 const {fresta,passo}=p;
 const brilho={value:0};
 const m=cen.salas[p.id].solido,anterior=m.onBeforeCompile;
 // Chapas e pilaretes recebem luz só do lado de dentro. A mesma pulsação
 // bate no chão, na abóbada e na guarda, sem somar outra luz ao motor.
 const x=p.x+passo.x*cos(p.t)-.26*sin(p.t),z=p.z-passo.x*sin(p.t)-.26*cos(p.t);
 m.customProgramCacheKey=()=>'claustro-santalmira';
 m.onBeforeCompile=function(s){
   anterior.call(this,s);
   s.uniforms.uPasso=brilho;
   s.uniforms.uJanela={value:new T.Vector4(x,z,cos(p.t),sin(p.t))};
   s.uniforms.uGaleria={value:p.y+2.19};
   s.fragmentShader='uniform vec4 uJanela;uniform float uPasso,uGaleria;\n'+s.fragmentShader.replace('float tre=.88',`
      vec2 d=vW.xz-uJanela.xy;
      vec3 v=vec3(dot(d,uJanela.zw*vec2(1.,-1.)),vW.y-uGaleria,dot(d,uJanela.wz));
      float feixe=(1.-smoothstep(.4,2.48,abs(v.z)))*(1.-smoothstep(1.37,2.28,abs(v.y)))*(1.-smoothstep(2.83,4.37,abs(v.x)));
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(2.51,1.68,1.)*(.77+.37*uPasso)*feixe;
      float tre=.88`);
 };
 marcha(cen,p,brilho);
}
function lascas(F,p,r,j){
 // Fragmentos das bases de pilarete e aduelas com o raio da planta.
 if(p.t==='coluna'){
   F.cor('8e7367').lofa([[-.194,r],[.341,r],[.442,r*.81],[.84,r*.71],[.913,r*.839]],7);
   bloco(F,'b69976',0,.928,0,r*.939,.286,r*.934);
   return;
 }
 if(p.t==='suporte'){
   F.cor(basalto).lofa([[-.19,r*.996],[.219,r],[.391,r*.78]],8);
   bloco(F,'875e4e',0,.454,0,r*1.35,.279,r*.8);
   for(const x of D)bloco(F,cobre,x*.422*r,.521,0,.131,.243,r*.926);
   return;
 }
 const q=.124*sin(j*3.714);
 F.cor('774343').lofa([[-.144,r],[.174,r],[.504+q,r*.693,r*.611,.127*r,.019],[.611+q,r*.5,r*.322,.189*r,.024]],7);
 F.em(.338,.53+q,0,.123,0,.344);bloco(F,'554259',0,0,0,.468,.131,.493);F.sai();
}
function ruinaCoberta(cen,F,p,emitidas){
 const {k,w,d}=p;
 const y=cen.P.salas[p.id].y;
 const solo=(x,z)=>{const [a,b]=ponto(p,p.t,z,x);return cen.terreno.em(a,b);};
 const cota=solo(0,0);
 const elev=min(cota,y+3.97);p.y=elev;
 F.em(p.x,elev,p.z,0,p.t);
 const tombado=k==='claustro'||k==='portal'||k==='arco',queda=(p.id%2?-1:1)*[.21,.154,.138,.47,.28,.62,.193][p.id];
 F.em(0,-1.774,0,.134,0,queda);
 if(tombado||k==='beco'){
   const vao=k==='claustro'?2.279:2.785;
   for(const x of (k==='claustro'?[-3.155,3.155]:[0])){
     const H=5.211+sin(p.id)*1.151;
     arco(F,x,0,0,vao,H,.887,1.618,'ac8c77');
     for(const v of D){
       const l=x+v*(vao+.517);
       bloco(F,'8b7064',l,-.784,0,1.131,8.764,1.745);
       bloco(F,'4f4142',l,H-.861,0,1.173,.211,1.911);
       bloco(F,'b9875e',l,H-.696,0,1.176,.147,1.89);
       bloco(F,'795a49',l,H*.42,1.014,.532,H*1.083,.416);
       bloco(F,'cf9d60',l,H-.434,1.063,.744,.323,.764,.081);
     }
     bloco(F,'74514a',x,-.811,-1.361,2*vao+1.623,7.633,.993);
     for(const v of D)lanceta(F,x+v*1.116,1.03,-.837,.837,1.741,cal,'522e44',.12);
   }
 }else{
   // Sarrafos do telhado e duas traves inclinadas que escoram a parede.
   for(const v of D){
     bloco(F,'734837',v*3.118,.475,0,.491,11.823,.452);
     bloco(F,'523943',v*3.118,5.613,0,.617,.52,.574);
     pau(F,'774935',[v*3.11,5.913,.12],[v*4.836,-2.673,2.177],.245,6);
     pau(F,'b57842',[v*3.08,4.138,0],[0,7.337,0],.213,6);
     for(const h of [4.287,5.17])bloco(F,'bb8963',v*3.118,h,0,.621,.181,.618);
   }
   bloco(F,'714238',0,4.744,0,8.876,.521,.51);
   bloco(F,'8d5d4d',0,6.912,0,1.69,.341,.304);
   for(let j=0;j<6;j++){
      const x=-2.78+j*1.091,h=1.18+.439*cos(j*2.738);
      bloco(F,'694238',x,4.481-h*.5,-.16,.626,h,.212);
   }
 }
 F.sai();
 for(const v of D){
   const x=v*w*.307,z=.132*d;
   sedimento(F,x,-3.672,z,w*(.147+.014*v),2.488,5.177+sin(x*.671)*.491,queda);
   sedimento(F,x*.74,-2.681,z+1.013,w*.173,1.447,3.842,.18*v);
 }
 if(k==='ripa'||k==='portal'){
   const [x,z]=ponto(p,p.t,d*.404);
   emitidas.push([x,solo(0,d*.404)+.913,z,6.341,2.271,p.id]);
 }
 F.sai();
}
// Oito apoios no intervalo de 6,5 s entre as ondas do último encontro.
// O primeiro metal coincide com a sola no piso. O peso passa à perna de apoio.
const toque=6.5/8;
function cadencia(t){
 const fase=t/toque;
 return {fase,subida:sin(PI*fase),eco:Math.exp(-5.94*(fase-floor(fase)))};
}
function guardaDaFresta(){
 const F=new Forma(271);
 const pano='32233b',escuro='1e1726',fio='d58e41',armadura='393149',sol='ffd886';
 F.va=.032;
 F.cor(pano).lofa([[-.194,.283,.216],[-.112,.264,.187],[.087,.209,.148],[.416,.217,.178],[.508,.118,.114]],7);
 F.cor(armadura).lofa([[.011,.221,.161],[.315,.304,.194],[.421,.277,.168],[.48,.127,.134]],7);
 F.cor(fio).lofa([[-.021,.242,.189],[.034,.24,.196]],8);
 F.cor('764050').lofa([[-.242,.291,.232],[-.087,.264,.229]],7);
 F.cor(escuro).lofa([[-.259,.298,.24],[-.212,.291,.241]],7);
 F.cor('9c4e39').lofa([[-.359,.219,.099,0,-.231],[.312,.229,.126,0,-.147],[.454,.142,.09,0,-.102]],6);
 F.osso(1);
 F.cor(escuro).lofa([[-.227,.142,.136],[-.186,.18,.214],[.023,.222,.218],[.173,.114,.129]],8);
 F.cor(fio).lofa([[.046,.239,.241],[.176,.171,.201],[.222,.063,.091]],8);
 F.cor(sol).lofa([[-.021,.237,.246],[.041,.237,.252]],8);
 F.cor('572b40').curva([[0,.163,.017],[0,.265,-.037],[0,.237,-.209],[0,.081,-.303]],[.044,.069,.082,.024],5);
 bloco(F,fio,0,-.083,.208,.054,.192,.081);
 for(let i=0;i<2;i++){
   F.osso(2+5*i);
   F.cor(pano).lofa([[-1,.093],[0,.126]],7);
   F.osso(3+5*i);
   F.cor(armadura).lofa([[-1,.072],[-.387,.117],[.093,.107]],7);
   F.cor(fio).lofa([[-.288,.126],[-.139,.119]],7);
   F.osso(4+5*i);
   bloco(F,escuro,0,-.017,.048,.183,.152,.316);
   bloco(F,armadura,0,.005,.139,.179,.113,.143);
   bloco(F,'aa7741',0,-.049,.191,.192,.037,.061);
   F.osso(5+5*i);
   F.cor(escuro).lofa([[-1,.087],[.01,.109]],7);
   F.cor(fio).lofa([[-.515,.166],[-.203,.159],[.157,.101]],7);
   F.cor(sol).lofa([[-.564,.176],[-.481,.168]],7);
   F.osso(6+5*i);
   F.cor(armadura).lofa([[-1,.086],[-.228,.103],[.167,.083]],6);
   F.cor(escuro).lofa([[-1.163,.071],[-.956,.082]],6);
 }
 for(let k=0;k<F.c.length;k+=3){
   const r=.562+.211*F.n[k]+.492*F.n[k+1]+.339*F.n[k+2];
   for(let j=0;j<3;j++)F.c[k+j]*=max(.31,r);
 }
 return F.geo();
}
function marcha(cen,p,brilho){
 const V=T.Vector3,eixo=new V(0,-1,0),q=new T.Quaternion(),e=new V(),d=new V();
 const matriz=Array.from({length:12},()=>new T.Matrix4());
 function unir(i,a,b){
   const l=d.subVectors(b,a).length();
   matriz[i].compose(a,q.setFromUnitVectors(eixo,d.normalize()),e.set(1,l,1));
 }
 const g=guardaDaFresta(),m=new T.MeshBasicMaterial({vertexColors:true});
 m.customProgramCacheKey=()=>'coluna-da-umbra';
 m.onBeforeCompile=s=>{
   s.uniforms.uGestos={value:matriz};
   s.vertexShader='attribute vec4 aux; uniform mat4 uGestos[12];\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(uGestos[int(aux.x+.5)]*vec4(position,1.)).xyz;');
 };
 const grupo=new T.Group();
 grupo.position.set(p.x,p.y,p.z);grupo.rotation.y=p.t;
 grupo.name='Coluna da Umbra';cen.g.add(grupo);
 const corpos=[];
 for(const x of [-7.36,-6.25,-4.23,-3.12]){
   const o=new T.Mesh(g,m);o.name='Guarda da galeria';o.frustumCulled=false;
   o.position.set(x,p.passo.y,p.passo.z);o.rotation.y=PI*.446;
   grupo.add(o);corpos.push(o);
 }
 const aplicar=t=>{
   const {fase,subida,eco}=cadencia(t),f=abs(subida);
   brilho.value=eco;
   const y=.806+.044*f-.022*eco,z=.038*cos(PI*fase);
   matriz[0].makeRotationX(.057).setPosition(.047*subida,y,z);
   matriz[1].makeRotationX(.029+.079*eco).setPosition(.047*subida,y+.62,z+.046);
   let apoio=1e3;
   for(let i=0;i<2;i++){
     const v=i?1:-1,a=v*subida;
     const inicio=new V(v*.132+.047*subida,y,z);
     const fim=new V(v*.132,.093+.249*max(a,0),.234*max(a,0));
     const D=d.subVectors(fim,inicio),dist=D.lengthSq(),h=sqrt(max(0,.408**2-.25*dist));
     const joelho=new V(0,D.z,-D.y).normalize().multiplyScalar(h).addScaledVector(inicio,.5).addScaledVector(fim,.5);
     unir(2+5*i,inicio,joelho);unir(3+5*i,joelho,fim);matriz[4+5*i].makeTranslation(fim.x,fim.y,fim.z);
     const ombro=new V(v*.239+.047*subida,y+.379,z+.018);
     const cotovelo=new V(v*.284+.054*subida,y+.131+.061*f,z-.168*a);
     const mao=new V(v*.261+.044*subida,y+.038-.118*a,z+.169-.203*a);
     unir(5+5*i,ombro,cotovelo);unir(6+5*i,cotovelo,mao);
     apoio=min(apoio,fim.y-.093);
   }
   cen.sinais.coluna={tempo:t,fase,eco,apoio,altura:f*.249};
 };
 cen.umbra={aplicar,grupo,corpos,matriz};aplicar(0);
}
// O barro deixa à vista uma parte dos encontros da galeria. A abertura 
// continua livre. As rochas e os tirantes têm bases enterradas no talude.
function exposto(F,c,i,pt,w,ini,fim){
 const v=i%2?1:-1,t=yaw(c);
 const u=mist(ini,fim,i===2?.391:.614);
 const [x,y,z]=pt((w+3.941)*v,u);
 F.em(x,y,z,0,t-v*PI*.5);
 const n=i===1?3:i===5?4:2;
 for(let j=0;j<n;j++){
   const s=(j-(n-1)*.5)*3.417;
   const h=2.86+.917*sin(i*2.84+j*.936);
   F.em(s,0,0,.17*v,.097*j,.09*v);
   bloco(F,'7e584f',0,.411,0,3.327,4.938,1.113);
   bloco(F,'665062',0,2.938,0,3.376,.218,1.34);
   bloco(F,'ac7b53',0,3.111,0,3.326,.176,1.39);
   if(i===3||i===2){
     bloco(F,'493a3e',0,h-.411,.628,1.715,1.429,.182);
     for(const l of D)bloco(F,'80423a',.418*l,h-.446,.722,.741,1.344,.154);
     bloco(F,'c07e4c',0,h-.43,.822,1.767,.116,.163);
   }else{
     lanceta(F,0,.719,.557,1.361,2.21,'dab684','713b36',.436);
   }
   bloco(F,'684a3c',1.301,.543,.774,.382,6.91,.48);
   bloco(F,'c68951',1.301,3.167,.774,.471,.283,.568);
   pau(F,'926344',[1.301,2.942,1.011],[1.301,-.766,2.352],.162,5);
   F.sai();
   sedimento(F,s,-1.724,1.382,2.29,1.411,h*.517+1.318,.334);
 }
 F.sai();
}
// Arco ogival de seção facetada. O extradós se apoia na parede e 
// os pontos finais da moldura entram nas impostas de cada pilar.
function ogiva(F,x,y,z,r,h,alfa,esp,d,c,realce){
 const perfil=[[0,0],[.077,.281],[.21,.519],[.408,.749],[.681,.911],[1,1]];
 for(const l of D){
   const ponto=(i,e)=>[x+l*(1-perfil[i][0])*(r+e),y+h+perfil[i][1]*(alfa+e)];
   for(let i=0;i<perfil.length-1;i++){
     const A=ponto(i,0),B=ponto(i,esp),C=ponto(i+1,esp),E=ponto(i+1,0);
     entalhe(F,i===4?realce:i%2?c:'ac896d',0,0,z,[A,B,C,E],0,d,l);
   }
   bloco(F,c,x+l*(r+esp*.5),y+h*.5,z+d*.5,esp,h,d);
   bloco(F,realce,x+l*(r+esp*.5),y+h-.089,z+d*.5,esp+.236,.279,d+.26);
 }
}
function abobada(F){
 const h=2.405;
 bloco(F,'855d4e',0,h*.5,-3.612,6.481,h,6.48);
 bloco(F,'2b2332',0,5.516,-6.62,7.319,6.322,.372);
 for(let j=0;j<3;j++){
   const z=-1.77-j*1.866,y=h+j*.017;
   const r=[2.721,2.523,2.454][j];
   ogiva(F,0,y,z,r,2.811,3.441,.516,1.231,['b9997a','936e58','795349'][j],j?'86624d':'d4ae73');
   for(const v of D){
     if(!j){
       F.em(3.645*v,.0,3.762);
       baliza(F,1.62,'ffbf68',1.19);F.sai();
     }
     if(j)bloqueio(F,v*r,y,z+.132);
   }
 }
 const r=3.477;
 for(const v of D){
   bloco(F,'704848',v*r,4.238,-3.834,.684,8.527,5.996);
   bloco(F,'57424a',v*3.847,3.672,-1.662,1.276,7.588,2.712);
   bloco(F,'aa6e44',v*3.851,7.459,-1.666,1.431,.347,2.91);
   bloco(F,'d69954',v*3.73,6.119,-.248,.154,2.896,.256,.18,.41);
   for(let j=0;j<2;j++)lanceta(F,v*(5.74+j*1.613),2.72,-1.411,1.377,3.462,'b18561','8f553f',.53);
   bloco(F,'88614f',v*6.352,2.875,-2.273,4.479,7.468,1.717);
   // As duas vergas externas ainda sustentam o início da cruzaria.
   for(let j=0;j<3;j++){
     sedimento(F,(5.539+1.184*j)*v,-.859,-3.465+2.851*j,2.135,3.119,10.701-2.779*j+.242*v,.168*v);
   }
   sedimento(F,4.783*v,-1.085,2.17,1.42,2.72,4.368,.083*v);
   sedimento(F,2.371*v,-.538,-5.813,3.17,1.014,11.751,.067*v);
   pau(F,'553c3a',[v*4.21,6.18,-1.234],[0,9.748,-1.234],.313,7);
 }
 F.em(0,8.651,-.493,0,0,PI/4);
 bloco(F,'84492a',0,0,0,1.83,1.83,.416,.023,.286);
 bloco(F,'efad58',0,0,.238,1.219,1.219,.148,.281,.317);
 bloco(F,'4e3441',0,0,.324,.842,.842,.122);
 bloco(F,'ffd07e',0,0,.421,.406,.406,.144,.965);
 F.sai();
 // A descida da nave reaparece sob o último arco, além do eixo jogável.
 for(const x of [-1.406,0,1.406])lanceta(F,x,2.514,-6.417,1.197,4.384,'986540','e0602f',1.31);
 function bloqueio(F,x,y,z){
   const v=Math.sign(x);
   bloco(F,'673f32',x,y+1.114,z+.51,.221,.342,.496);
   F.em(x-v*.111,y+1.278,z+.51);
   F.cor('ffb14e',0,1.47).lofa([[0,.172],[.38,.111],[.586,.018]],7);F.sai();
 }
}
// Vitral de uma folha. Os losangos repetem o passo da galeria no telhado.
// Os pedaços de vidro pertencem à mesma malha opaca da alvenaria.
const esmaltes=[
 ['373a63','5578a8','62bad1','9371b6','4587a9','9bdde1'],
 ['693252','b45449','ec9449','ab4054','dd6931','ffd475'],
 ['453969','744894','af7aab','ac4e78','774a81','edad83']
];
function bandeira(F,x,y,z,w,h,k,j=0){
 const sanefa=esmaltes[k],altura=h-.874*w;
 const v=(a,b)=>[x+a*w,y+b,z];
 const cor=(i,b=.813)=>F.cor(sanefa[i],0,b);
 // Vidros entre filetes de chumbo. O losango de luz passa de folha a folha.
 for(const l of D){
   const face=(a,b,c,d)=>F.quad(...(l<0?[d,c,b,a]:[a,b,c,d]));
   for(let i=0;i<4;i++){
     const h=altura/4,t=h*i,q=h*(i+.5),s=t+h;
     const A=v(.431*l,t+.034),B=v(.431*l,q),C=v(.431*l,s-.034),P=v(.018*l,t+.034),Q=v(.018*l,s-.034);
     cor(i%2?2:1);
     face(P,A,B,v(.29*l,q));
     cor((i+j)%2?1:3,.713);
     face(v(.29*l,q),B,C,Q);
     cor(i%2===j%2?4:2,.917);
     face(v(.019*l,t+h*.115),v(l*.244,q),v(l*.019,s-h*.115),v(l*.019,q));
   }
   const p=v(.018*l,altura),r=v(.431*l,altura),a=v(.271*l,altura+.472*w),b=v(.018*l,h-.071*w);
   cor(2);F.tri(...(l<0?[a,r,p]:[p,r,a]));
   cor(4);F.tri(...(l<0?[b,a,p]:[p,a,b]));
   const f=(x2,y2)=>v(x2*l,y2);
   F.cor('bb8553',.324,.087);
   face(f(.445,0),f(.49,0),f(.49,altura),f(.445,altura));
   face(f(.445,altura),f(.49,altura),f(.323,altura+.493*w),f(.279,altura+.482*w));
   face(f(.279,altura+.482*w),f(.323,altura+.493*w),v(0,h+.024*w),v(0,h-.041*w));
 }
 for(let i=0;i<3;i++){
    const yy=(i+1)*altura/4,d=.087*w;
    F.cor(sanefa[5],0,1.194).quad([x,y+yy-d,z+.016],[x+d,y+yy,z+.016],[x,y+yy+d,z+.016],[x-d,y+yy,z+.016]);
 }
}
function losango(F,x,y,z,r,c,b=.6){
 F.cor(c,.237,b).quad([x,y-r,z],[x+r,y,z],[x,y+r,z],[x-r,y,z]);
}
// A rosácea desenha a mesma coroa escura visível nos outros dois pisos.
function rosacea(F,x,y,z,r,k=0,n=12){
 F.em(x,y,z);
 const c=esmaltes[k],passo=TAU/n;
 const p=(t,d,v=0)=>[r*cos(t*passo)*d,r*sin(t*passo)*d,v];
 const volta=(a,b,d,u,cor,luz=0)=>{
   F.cor(cor,.26,luz);
   for(let j=0;j<n*2;j++){
     const t=j*.5;
     F.quad(p(t,a,d),p(t,b,u),p(t+.5,b,u),p(t+.5,a,d));
   }
 };
 volta(.839,.891,0,.171,'6e5962');volta(.891,.932,.171,.179,'c99661',.25);
 volta(.932,.988,.179,.022,'946857');volta(.988,1.064,.022,-.159,'433949');
 volta(.198,.239,.048,.083,'e3b065',.863);volta(.774,.824,.019,.078,'d1965c',.443);
 for(let j=0;j<n;j++){
    const brilho=j%3===1?1.183:.92,centro=j+.5;
    const l=p(j+.052,.594),u=p(j+.948,.594),a=p(centro,.273),b=p(centro,.787);
    for(const d of D){
      const f=(...q)=>F.tri(...(d<0?q:q.reverse()));
      const P=t=>centro+t*d,L=d>0?u:l;
      F.cor(c[(j+1)%2?2:4],0,brilho);
      f(a,L,b);
      F.cor(c[(j+1)%2?4:3],0,.987);
      f(L,p(P(.443),.769),b);
      F.cor(c[j%2?1:3],0,.841);
      f(p(P(.443),.769),L,p(P(.443),.374));
      F.cor(c[1],0,.572);
      f(a,p(P(.443),.374),L);
      F.cor(c[j%2?5:2],0,1.183);
      f(p(centro,.532,.031),p(P(.138),.596,.031),p(centro,.694,.031));
    }
    F.cor(c[4],0,.82).tri(p(j,.262),p(j+.419,.262),p(j+.033,.483));
    F.cor(c[0],0,.22).tri([0,0,.024],p(j,.197,.034),p(j+1,.197,.034));
    const eixo=p(j,.842,.032);
    losango(F,...eixo,.042*r,c[5],1.183);
 }
 F.sai();
}
function remate(F,y,z,w){
 bloco(F,'322a3d',0,y,z,w,.432,.413);
 bloco(F,'ba8053',0,y+.243,z+.119,w*.994,.077,.317,.122,.31);
 const n=max(1,round(w/.762));
 for(let j=0;j<n;j++)losango(F,((j+.5)/n-.5)*w,y,z+.219,j%3===1?.146:.069,j%3===1?'ffbc5e':'c78d58',.64);
}
// Uma parede com proporção de galeria. O pé, a faixa de rocha preta
// e os caixilhos têm alturas diferentes no coro, no transepto e na nave.
function tramo(F,larg,h,i,sala,ponte=false){
 const al=larg-.155;
 if(al<1.28)return;
 const k=sala===4?(i%5===0?1:0):[1,0,2,1][sala];
 const c=sala===2?'625269':'5f515c',d=al*.5;
 const pilar=al>5.471;
 const H=h-1.18;
 if(pilar){
   const a=al>6.124?.482:.326;
   for(const l of D){
     const x=(d-1.29)*l;
     bloco(F,'493c4e',x,(H-5.2)/2,.344,a*1.442,H+5.2,.879);
     bloco(F,'8c746a',x,H*.5-.063,.866,a*.752,H-.126,.459);
     for(const y of [.377,H*.567,H-.239]){
       bloco(F,'6d5360',x,y,.615,a*1.621,.436,1.269);
       bloco(F,'c28b56',x,y+.179,.714,a*1.839,.146,1.179,.079);
     }
   }
 }
 const A=pilar?1.891:.832;
 if(d<A+.515)return;
 const r=d-A;
 const vitrail=(i+sala)%4;
 // Lambris de escória e ábaco de pedra. São contínuos sob o vidro.
 bloco(F,'2e2639',0,-2.443,.113,al-.913,7.041,.479);
 remate(F,1.211,.279,al-1.027);
 const yc=1.679;
 const n=r>=3.713?3:r>=2.39?2:1;
 const w=min(2.48,2*r/n-.18);
 const R=(2*r+(n-1)*.21)/n;
 if(r>1.24){
    // Filete claro na curva, com junta de aduela na mesma altura que o da fresta.
    const q=min(2.967,.821*r);
    const Rc=.267+r;
    const curva=(a,b,v)=>[a*Rc,H-q+q*b,v];
    for(const l of D){
      const pts=[[1,0],[.89,.411],[.57,.763],[0,1]];
      for(let i=0;i<3;i++){
        const [a,b]=pts[i],[u,v]=pts[i+1];
        const faces=[curva(a*l,b,.476),curva(u*l,v,.476),curva(u*l*1.042,v+.26/q,.476),curva(a*l*1.042,b+.26/q,.476)];
        F.cor(i===1?'d6b580':'c5956b',.153,.14).quad(...(l>0?faces.reverse():faces));
      }
      bloco(F,c,Rc*l,(yc+H-q)*.5,.206,.193,H-q-yc,.496);
    }
 }
 const superior=H-.967-min(2.341,.418*r),rosa=(!ponte&&r>2.69&&sala!==2&&H>12.741&&vitrail!==2);
 for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*R;
   const hh=rosa?superior-yc-4.025:superior-yc;
   if(hh>1.412)bandeira(F,x,yc,.065,max(.51,w),hh,k,i+j);
 }
 if(rosa)rosacea(F,0,superior-1.616,.116,1.863,vitrail===0?1:k,8);
 losango(F,0,H+.148,.491,.369,'cc8c4b',.619);
 losango(F,0,H+.148,.514,.181,'fcb44f',1.11);
}
// Nártex, transepto e ábside. A fundação e a abóbada usam o mesmo
// contorno externo. A reserva inclui o recuo da câmera do herói.
const afastamento=9.83,pecaDaGaleria=9.79,alturaDaNave=[12.47,16.91,14.78,12.31,20.89];
function carcaca(s){
 return geo.planos(geo.afasta(s.f,afastamento));
}
function episodio(F,p,r,j){
 const argila='92483e',a=r*(j%2?.821:.731);
 F.cor('645766').lofa([[-.126,r],[.321,r],[.438,r*.84]],8);
 if(j%3===1){
   F.cor('433d51').lofa([[.381,a],[.817,a*.83],[.936,a*.59]],8);
   F.cor('ce945a',.35).lofa([[.684,a*.943],[.768,a*.933]],8);
   if(a>.179)ordem(F,0,.935,0,.091,.848*a);
 }else{
   const t=j%3===0?.74:.537;
   F.cor('463a4e').lofa([[.349,a],[t,a*.814],[t+.162,a*.639]],8);
   F.cor(argila).lofa([[t+.091,a*.724],[t+.246,a*.658]],7);
   F.cor('bb8356',.41,.027).lofa([[t+.244,a*.652],[t+.301,a*.679]],7);
   if(j%2){
     for(const v of D){
       F.em(v*a*.224,t+.29,v*.012);
       const h=.247+.067*v;
       F.cor('d6b888').lofa([[-.022,.097],[h,.088]],6);
       F.cor(luz,.1,1.821).lofa([[h-.009,.066],[h+.146,.011,.011,.074,.032]],5);
       F.sai();
     }
   }
 }
}
function guarda(F,v,id){
 const h=[.64,.481,.514,.689,.426][id];
 const w=v.w;
 if(w<=.078)return;
 F.em(v.x,v.y,v.z,0,v.t);
 bloco(F,'332937',0,-5.017,.208,w-.035,10.318,.451);
 bloco(F,'514657',0,.034+h*.5,.291,w-.073,h,.481);
 bloco(F,'947057',0,h+.038,.282,w-.062,.128,.563,.061);
 const n=floor(w/3.14);
 for(let j=0;j<n;j++){
   const x=((j+.5)/n-.5)*w;
   if(v.roldana!=null&&abs(x-v.roldana)<.889)continue;
   bloco(F,'3a3043',x,h*.593,.326,.472,h+.289,.526);
   bloco(F,'be8755',x,h+.215,.356,.514,.142,.597);
   if((j+v.i)%4===1){
      F.em(x,h+.28,.322);
      F.cor('695360').lofa([[0,.211],[.146,.22],[.243,.142]],6);
      F.cor('ffbf61',0,1.348).lofa([[.241,.111],[.451,.102],[.599,.034,.029,.093,.031]],7);
      F.sai();
   }
 }
 F.sai();
}
function paineis(F,w,h,i,id,ponte){
 const n=max(1,round(w/(ponte?9.14:id===4?12.31:9.841)));
 const blocoAlto=h+1.279;
 // Plano de alvenaria no fundo das janelas. Suas faces terminam na quina,
 // sem sobrepor a parede seguinte nem a verga do corredor.
 F.cor(id===2?'433854':'3f354a').quad([-w/2,-14,0],[w/2,-14,0],[w/2,blocoAlto,0],[-w/2,blocoAlto,0]);
 for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5);
    F.em(x,0,0);
    tramo(F,w/n,h,i*3+j,id,ponte);
    F.sai();
 }
}
// Fecho radial com nervura de pedra e filetamento de bronze ao longo da aresta.
// Cada nervura termina na chave de abóbada ou na cornija do arco.
function cruzaria(F,s,f,h){
 const x=s.cx,z=s.cz,y=s.y+h,n=f.pts.length;
 const al=s.id===4?12.428:7.813;
 const perfil=[[1,.0],[.93,.376],[.799,.619],[.601,.822],[.374,.944],[.129,1]];
 const vertice=(j,k,o=0)=>{
    const [a,b]=f.pts[j%n],[d,t]=perfil[k];
    return [mist(x,a,d),y+al*t+o,mist(z,b,d)];
 };
 for(let i=0;i<n;i++){
   for(let k=0;k+1<perfil.length;k++){
      const A=vertice(i,k),B=vertice(i+1,k),C=vertice(i+1,k+1),D=vertice(i,k+1);
      F.cor(i%2?'564b63':'50425a',0,.094).quad(D,C,B,A);
      const a=vertice(i,k,-.071),b=vertice(i,k+1,-.071);
      pau(F,'7b6061',a,b,.471,6);
      pau(F,'a07b5e',vertice(i,k,-.489),vertice(i,k+1,-.489),.119,5,.069);
   }
   const l=perfil.length-1;
   F.cor('2b273d').tri(vertice(i+1,l),vertice(i,l),[x,y+al,z]);
 }
 F.em(x,y+al-.261,z);
 F.cor('735554').lofa([[-1.816,.943],[-1.46,1.974],[-.52,2.661],[-.164,3.477],[.452,3.897]],n);
 F.cor('c18a56',.338,.13).lofa([[-1.679,1.788],[-1.374,2.231]],n);
 F.sai();
}
function recinto(cen,s,F,h){
 const P=cen.P,p=P.bacia.sino,a=s.tipo==='arena',f=carcaca(s),H=alturaDaNave[s.id];
 const corr=P.corr.slice();
 // Abre-se um nicho exclusivo para o sino, sem porta ou passagem no mapa.
 if(a){
   corr.push({a:s.id,b:-1,ax:s.cx,az:s.cz,dx:-sin(p.t),dz:-cos(p.t),meia:12.7-pecaDaGaleria});
   p.reenvio=guiaDaPorta(P,p,h);
 }
 h.abside=f;
 for(const v of h.pain)guarda(F,v,s.id);
 const cornija=geo.afasta(f,-.981),filete=geo.afasta(f,-1.117);
 const q=(p,i,y)=>[p[i][0],s.y+H+y,p[i][1]];
 B.Cenario.prototype.arestas.call({P:{corr}},{...s,f},pecaDaGaleria,e=>{
   const l=e.i,r=(l+1)%f.pts.length;
   const faixa=(p,t,h,y,c)=>F.cor(c).quad(q(p,r,h),q(p,l,h),q(t,l,y),q(t,r,y));
   faixa(f.pts,cornija,-1.324,-1.313,'45364d');
   faixa(cornija,filete,-1.313,-1.123,'b98f65');
   faixa(filete,cornija,-1.123,-1.001,'805b58');
   faixa(cornija,cornija,-1.001,.34,'5e4657');
   faixa(cornija,f.pts,.34,.618,'77555e');
   for(const [l,r] of e.tr){
     const t=e.yaw,u=(l+r)/2,x=e.cx+cos(t)*u,z=e.cz-sin(t)*u;
     F.em(x,s.y,z,0,t+PI);
     paineis(F,r-l,H,e.i,s.id,false);
     F.sai();
   }
 });
 cruzaria(F,s,f,H);
 if(a)marco(cen,p,F);
}
// As arestas inclinadas do percurso atravessam a arcada sem degrau.
// A iluminação marca a borda da pista. Os pilares se afastam do combate.
function galeria(cen,c,i,F,pt,w,ini,fim,lado){
 const P=cen.P,t=yaw(c),a=P.bacia.salas[c.a],b=P.bacia.salas[c.b];
 const dist=c.meia+pecaDaGaleria;
 const A={f:a.abside},B={f:b.abside};
 const Y=min(c.ya,c.yb),H=13.631-Y+max(c.ya,c.yb);
 const pontos=[];
 for(const v of D){
   const ini0=lado(a.s,w*v,1),fim0=lado(b.s,w*v,-1);
   const bordas=[ini0,lim(c.sa+1.2,ini0,fim0),lim(c.sb-1.2,ini0,fim0),fim0];
   for(let j=1;j<bordas.length;j++){
     const y=bordas[j-1],z=bordas[j];
     if(z-y<.0001)continue;
     const p=(l,k,h)=>pt((w+l)*v,k,h);
     const face=(c,l,r,m,n)=>{
       F.cor(c).quad(...(v>0?[l,r,m,n]:[n,m,r,l]));
     };
     face('594a55',p(.137,y,-13),p(.137,y,.436),p(.137,z,.436),p(.137,z,-13));
     face('574855',p(0,y,.413),p(.341,y,.451),p(.341,z,.451),p(0,z,.413));
     face('696173',p(.337,y,.45),p(.337,y,-13),p(.337,z,-13),p(.337,z,.45));
     face('b8875d',p(.079,y,.439),p(.238,y,.461),p(.238,z,.461),p(.079,z,.439));
   }
   const n=max(2,round((fim-ini)/6.391));
   for(let j=0;j<n;j++){
      F.em(...pt(v*(w+.193),mist(ini,fim,(j+.5)/n)),0,t);
      bloco(F,'594755',0,.169,0,.498,.783,.524);
      bloco(F,'aa6c42',0,.582,0,.561,.163,.593);
      if((j+i)%2===1)baliza(F,1.321,'ffc167',.896);
      F.sai();
   }
   const u=lado(A,v*dist,1),r=lado(B,v*dist,-1);
   const [x,z]=centro(c,(u+r)*.5,v*dist);
   pontos.push([u,r]);
   if(r-u>.01){
      F.em(x,Y,z,0,t-PI*v*.5);
      paineis(F,r-u,H,i+v+1,i,true);
      F.sai();
   }
 }
 const l=min(...pontos.map(v=>v[0]))-4.843,r=max(...pontos.map(v=>v[1]))+4.819;
 const [x,z]=centro(c,(l+r)*.5);
 F.em(x,Y,z,0,t);
 const X=dist;
 // Abóbada de berço com arcos transversais que pousam nas ombreiras.
 const A1=[[-1,0],[-.881,.381],[-.619,.704],[-.352,.903],[0,1],[.352,.903],[.619,.704],[.881,.381],[1,0]];
 const p=(j,q,delta=0)=>[A1[j][0]*X,H-.641+A1[j][1]*4.951+delta,q];
 const b1=(r-l)/2;
 for(let j=0;j+1<A1.length;j++){
   F.cor('57415b').quad(p(j,+b1),p(j,-b1),p(j+1,-b1),p(j+1,b1));
 }
 const n=max(1,floor((r-l)/7.731));
 for(let i=0;i<n;i++){
   const u=(r-l)*((i+.5)/n-.5);
   for(let j=0;j+1<A1.length;j++){
     pau(F,'936e5b',p(j,u,-.198),p(j+1,u,-.198),.317,6);
     pau(F,'c5935d',p(j,u,-.506),p(j+1,u,-.506),.106,5);
   }
   for(const v of D)bloco(F,'5e4452',v*(dist-.348),H*.5-6,u,.873,H+11.416,.853);
 }
 F.sai();
}
// Fechamento da rocha atrás das janelas. Mantém o céu fora de todo
// o campo de visão, inclusive nos vãos entre dois capitéis.
function nave(cen,F){
 const e=cen.P.bacia.eixo;
 const W=e.leste-e.oeste+66,H=e.sul-e.norte+66;
 F.em(e.x+(e.oeste+e.leste)*.5,0,e.z+(e.sul+e.norte)*.5);
 for(const v of D){
   const p=(x,y,z)=>[v*x*W,y,v*z*H];
   F.cor('211c2e').quad(p(-.5,-9,-.5),p(.5,-9,-.5),p(.5,48,-.5),p(-.5,48,-.5));
   F.cor('211c2e').quad(p(.5,-9,-.5),p(.5,-9,.5),p(.5,48,.5),p(.5,48,-.5));
 }
 F.cor('2f2638').quad([-W/2,-9,H/2],[W/2,-9,H/2],[W/2,-9,-H/2],[-W/2,-9,-H/2]);
 F.cor('261c31').quad([-W/2,48,H/2],[-W/2,48,-H/2],[W/2,48,-H/2],[W/2,48,H/2]);
 F.sai();
 if(cen.mar)cen.mar.visible=false;
}
// A porta fica além do fosso. Uma segunda roldana entrega o laço à mão
// do cavaleiro, sobre o parapeito. Só a ferragem varia conforme o recorte.
function guiaDaPorta(P,p,h){
 const c=cos(p.t),s=sin(p.t);
 const postos=h.pain.map(v=>({v,u:(v.x-p.x)*c-(v.z-p.z)*s,r:cos(v.t-p.t)}));
 let reserva;
 for(let i=0;i<51;i++){
   const x=5.948+(i%2?1:-1)*ceil(i/2)*.241;
   for(const {v,u,r} of postos){
      if(r>-.65)continue;
      const q=(x-u)/r;
      if(abs(q)>v.w/2-.56)continue;
      const a=sin(v.t),b=cos(v.t),X=v.x+q*b,Z=v.z-q*a;
      const z=(X-p.x)*s+(Z-p.z)*c-.063;
      // A ferragem substitui um dos pequenos remates da balaustrada.
      const l={x,z};
      const livre=d=>!P.resolver({x:X-a*d,z:Z-b*d},.45);
      if(!livre(.47))continue;
      reserva??={v,q,l};
      if(!livre(.9)||!livre(1.33))continue;
      v.roldana=q;
      return l;
   }
 }
 if(reserva){
    reserva.v.roldana=reserva.q;
    return reserva.l;
 }
}
// O madeiramento da água vista no II ainda cobre a tribuna. O peso do
// barro quebra as ripas da direita e vem descendo até o batente do sino.
function forroDaTribuna(F){
 const perf=[[-11.72,7.74],[-9.15,11.62],[-5.41,14.91],[1.02,17.77],[5.44,16.25],[8.97,12.68],[11.72,7.91]];
 for(let i=0;i+1<perf.length;i++){
   const [x,y]=perf[i],[u,v]=perf[i+1];
   // A face do coro fecha a abóbada contra a cornija da nave.
   F.cor(i%2?'49364a':'463349').quad([x,y,4.314],[u,v,4.314],[u,20.936,4.314],[x,20.936,4.314]);
   pau(F,'805148',[x,y+.082,4.437],[u,v+.082,4.437],.506,6);
   pau(F,'c68d57',[x,y+.126,4.851],[u,v+.126,4.851],.109,5,.126);
   for(let j=0;j<3;j++){
     const z=-6.631+3.67*j,t=z+3.67;
     if(i===5&&j===2)continue;
     const A=[x,y,z],B=[u,v,z],C=[u,v,t],E=[x,y,t];
     F.cor(j%2?'503745':'473142').quad(A,B,C,E);
     if(i!==5||j===0){
       pau(F,'694739',[x,y-.14,t],[u,v-.14,t],.333,6);
       if(j<2)pau(F,'b97746',[x,y-.39,t+.167],[u,v-.39,t+.167],.068,4,.137);
     }
   }
   pau(F,'714a40',[x,y-.057,-6.72],[x,y-.057,4.47],.283,6);
 }
 for(const d of D){
   const x=11.716*d;
   bloco(F,'644b52',x,-.36,4.32,1.33,16.74,1.208);
   bloco(F,'76565a',x,6.971,4.32,1.72,1.12,1.59);
   bloco(F,'bd8156',x,7.583,4.32,1.838,.153,1.702,.13);
   pau(F,'734635',[x,5.272,4.31],[x*.746,d<0?11.957:12.998,4.31],.39,5);
   bloco(F,'49364a',x+d*.491,14.017,4.298,1.011,13.872,.434);
 }
 const p=1.02;
 entalhe(F,'80504a',p,17.731,4.638,[[-.351,-.841],[.357,-.841],[.669,1.015],[-.687,1.015]],0,.459);
 losango(F,p,17.777,5.107,.347,'d69353',.276);
 remate(F,19.522,4.455,25.39);
}
// Fratura em perfil. Só as faces recém-expostas mostram o miolo claro
// da madeira ou da pedra. Os pontos correm em sentido anti-horário.
function fratura(F,P,d,cor,miolo,cortes){
 const a=P.map(([x,y])=>[x,y,-d]),b=P.map(([x,y])=>[x,y,d]);
 for(let i=0;i<P.length;i++){
   const j=(i+1)%P.length;
   F.cor(cortes.includes(i)?miolo:cor).quad(a[i],a[j],b[j],b[i]);
 }
 F.cor(cor);
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(P.map(q=>new T.Vector2(...q)),[])){
   F.tri(b[i],b[j],b[k]);F.tri(a[k],a[j],a[i]);
 }
}
function arcoCaido(F){
 // A ponta clara casa com o dente quebrado do arco esquerdo da campana.
 // Junto dela caiu a outra metade da chave revestida de cobre.
 F.em(-9.653,1.323,4.729,-.38,.357,.188);
 fratura(F,[[-.695,.074],[.329,-.319],[.598,-.247],[.567,.053],[.755,-.063],[.704,.21],[-.594,.93]],.247,'cdb591','f1d8a9',[1,2,3,4]);
 F.cor('9f7560').quad([-.691,.092,.255],[.329,-.318,.255],[.493,-.272,.255],[-.673,.256,.255]);
 F.cor('edd7a6').tri([-.594,.93,.255],[-.61,.792,.255],[.704,.21,.255]);
 fratura(F,[[-1.138,-.059],[-.695,.074],[-.594,.93],[-.834,.929],[-.981,.776],[-.932,.384],[-1.098,.408]],.542,'b66d43','e8a358',[3,4,5,6]);
 F.cor('efba6b').quad([-.918,.125,.55],[-.797,.148,.55],[-.718,.869,.55],[-.825,.85,.55]);
 F.sai();
 F.em(-8.054,.771,4.446,.183,-.427,-.173);
 fratura(F,[[-.84,-.58],[.78,-.54],[.737,.281],[.319,.248],[.194,.48],[-.731,.416]],.46,'a17a69','d0ad89',[2,3,4]);
 F.sai();
 F.em(-6.79,.227,3.558,-.356,-.195,-.411);
 fratura(F,[[-.473,-.71],[.556,-.37],[.737,.146],[-.154,.453],[-.583,.197]],.415,'b89579','c7a786',[2,3]);
 F.cor('866050').quad([-.55,.11,.423],[.71,-.006,.423],[.737,.146,.423],[-.154,.453,.423]);
 F.sai();
}
function nervuraPartida(F){
 // A tala ainda prende o cobre abaixo da quebra. As fibras da peça
 // de cima se abriram quando a terça cedeu sobre o barro.
 F.em(8.34,4,4.49,-.252);
 fratura(F,[[-2.18,-3.43],[-1.428,-3.43],[.636,.666],[.269,.33],[.436,.987],[.002,.407],[-.119,.517]],.269,'64383a','c78a58',[2,3,4,5]);
 F.cor('cf8851').tri([.269,.33,.278],[.436,.987,.278],[.053,.355,.278]);
 F.cor('ae6942').quad([-2.043,-3.43,.278],[-1.943,-3.43,.278],[.124,.346,.278],[-.026,.291,.278]);
 F.em(-.381,-.65,0,0,0,-.487);
 bloco(F,'3d3040',0,0,0,.796,.326,.647);
 bloco(F,'9c6046',0,.113,0,.817,.087,.67);
 bloco(F,'be8550',0,-.047,.338,.125,.125,.071,.049,.293);
 F.sai();
 fratura(F,[[-.613,-.24],[-.281,.106],[-.328,-.211],[.088,.549],[.142,.338],[2.943,5.91],[2.286,5.91]],.253,'5d363a','d9935a',[0,1,2,3]);
 F.cor('c58857').tri([-.613,-.24,.262],[-.281,.106,.262],[-.179,.692,.262]);
 F.cor('af6d47').quad([-.271,.271,.262],[-.142,.403,.262],[2.466,5.91,.262],[2.367,5.91,.262]);
 F.sai();
}
function ferida(F){
 // A faixa preta é contínua sob a argila. O talude envolve o corte da
 // oficina, afunila contra a terça e cobre a base da parede rompida.
 const perfil=[
   [-6.11,4.67,8.73,0],[-.48,4.91,8.52,.14],[.77,5.74,7.87,.36],
   [1.22,6.373,7.19,.313],[2.04,7.76,6.91,.531],[2.32,8.83,6.38,.403],
   [4.89,9.71,5.64,.461],[5.71,9.99,4.859,.61],[6.031,10.15,4.811,.433],
   [8.222,10.82,4.317,.72],[9.086,10.42,4.144,.442],[10.133,9.67,3.891,.29],
   [11.62,9.12,2.589,.162]
 ];
 const tons=['49323e','63393b','372639','262033','5d343c','83473f','9b5d48','73413a','8d4e41','79483f','674440','533139'];
 const arco=[[0,.17],[.07,.51],[.251,.789],[.405,.832],[.59,.948],[.774,1],[.952,.891],[1,.426],[.891,-.138],[.48,-.289],[.206,-.124]];
 const planos=perfil.map(([y,x,z,e],j)=>arco.map(([u,v],i)=>[
   mist(x,13.124,u)+e*.49*cos(i*3.52+.58*j),y+e*sin(i*1.68+.332*j),z*v+e*.621*cos(i*2.211-.26*j)
 ]));
 // A borda da camada de argila dobrou sobre a faixa preta. No lado
 // baixo o barro encosta na nervura de madeira.
 planos[3][3]=[9.238,.936,6.812];planos[3][4]=[10.562,1.803,6.837];
 planos[4][2]=[8.134,1.47,5.551];planos[4][3]=[9.748,1.615,6.534];
 planos[5][2]=[8.301,2.053,5.193];planos[5][3]=[9.573,2.302,6.329];
 planos[6][2]=[9.564,4.322,4.647];planos[6][3]=[10.348,4.614,5.229];
 const dobra=planos[5].map((p,i)=>p.map((u,k)=>mist(u,planos[6][i][k],.569)));
 dobra[1]=[9.193,3.246,3.348];dobra[2]=[8.859,2.687,5.721];
 dobra[3]=[9.521,3.136,6.519];dobra[4]=[11.245,3.678,6.221];
 planos.splice(6,0,dobra);tons.splice(5,0,'743936');
 F.pele(planos,{cores:j=>[tons[j]],t0:0});
 // Uma fiada de aduelas afundadas no estuque da esquerda acompanha
 // a mesma argila que cobriu os pés da arcada no andar de cima.
 bloco(F,'514055',-9.19,-2.897,2.26,5.423,5.68,6.386);
 sedimento(F,-10.71,-1.746,1.891,3.98,5.05,3.391,.214);
 F.pele([
    [[-11.137,.354,5.186],[-10.061,.254,5.73],[-9.117,.38,5.362],[-9.383,.408,4.661],[-10.676,.66,4.593]],
    [[-10.883,1.132,5.35],[-10.221,1.339,5.575],[-9.543,1.227,5.211],[-9.491,1.071,4.705],[-10.64,1.238,4.812]]
 ],{cores:(j,i)=>[i?'a54e39':'b35a3f'],t0:0});
 arcoCaido(F);
 // A ponta da nervura de cobre desaparece na faixa escura sob o barro.
 F.cor('332634').lofa([[-4.33,2.42,2.87,7.84,5.87],[.079,2.37,2.435,7.793,5.742],
   [.916,1.623,2.244,7.461,5.284],[1.536,1.168,1.021,7.341,5.012],[1.762,.593,.64,7.673,4.801]],7);
 nervuraPartida(F);
}
// Limo e lascas de ardósia cobrem os degraus submersos. A argila acompanha
// o fundo da balaustrada e termina sempre do lado de fora da arena.
function peDaTribuna(F,p,f){
 const c=cos(p.t),s=sin(p.t),tons=['694044','54363b','45303a','342739'];
 const linha=x=>{
   const X=p.x+x*c,Z=p.z-x*s;
   let borda=-1e4;
   for(const a of f.pl){
     const k=s*a.nx+c*a.nz;
     if(k<-.001)borda=max(borda,(a.d-X*a.nx-Z*a.nz)/k);
   }
   return [0,.296,.519,.792,1].map((u,j)=>[x,-1.931-.867*u+.112*sin(x*3.23+j),mist(7.68,borda-.157,u)]);
 };
 let prev=linha(-12.72);
 for(let i=1;i<=16;i++){
   const x=-12.72+i*1.59,r=linha(x);
   for(let j=0;j<4;j++)F.cor(tons[j]).quad(prev[j],prev[j+1],r[j+1],r[j]);
   prev=r;
 }
 for(const [x,z,a,l] of [[-5.72,9.064,.178,3.93],[-1.61,9.661,-.132,1.811],[4.176,9.092,.382,2.341],[8.301,9.24,-.075,6.048]]){
   F.em(x,-2.162,z,a*.262,.243,a*.353);
   bloco(F,'5b4452',0,0,0,l,.763,1.238);
   bloco(F,'745358',0,.399,0,l-.072,.063,1.184);
   F.sai();
 }
}
// Juntas verticais nos limites do fuste. O trecho à esquerda afunda antes
// do pé da Vela de Cinza. A parede da direita ficou com a ferragem deitada.
function batentes(F){
 for(const v of D){
   const x=v<0?.659:5.131;
   const col=v<0?[1.897,2.299,1.753,1.336,.937,.583]:[2.61,2.129,1.779,2.257,1.805,1.346,.87];
   const w=v<0?.55:.61;
   const faixa=(a,b,y,h,r,c)=>{
      bloco(F,c,x+v*(a+b)/2,(y+h)/2,3.884,b-a,h-y,r);
   };
   faixa(.074,col.length*w+.167,0,.306,.893,'806466');
   faixa(0,col.length*w+.088,.306,.527,.741,'b68a61');
   for(let j=0;j<col.length;j++){
     const n=round((col[j]-.461)/.436),h=(col[j]-.527)/n;
     for(let i=0;i<n;i++){
       const c=['805e54','72575e','695061','8d6c60','826264'][(i+2*j)%5];
       faixa(w*j,w*(j+1),.527+i*h,.527+(i+1)*h,.579+.093*sin(i*5.617+j*2.48),c);
     }
   }
 }
}
function tribuna(cen,F,p){
 const q=cen.P.bacia.salas[p.id],f=q.abside,H=alturaDaNave[p.id];
 const y=-.31,w=12.7;
 // Pedra de fundação sob os quatro cantos do próprio piso do marco.
 bloco(F,'47374a',0,y-6,0,20.91,12,10.241);
 for(let j=0;j<8;j++){
    const z=5.257+.441*j,h=-.267-.207*j;
    bloco(F,j%2?'85625d':'6b5660',.91,h-4.417,z,12.608+.229*j,8.834,.441);
 }
 bloco(F,'322b3a',0,6.576,-7.83,25.76,30.85,.982);
 for(const v of D){
    let z=-1e4;
    const [x,t]=ponto(p,p.t,0,v*w);
    for(const a of f.pl){
       const k=sin(p.t)*a.nx+cos(p.t)*a.nz;
       if(k<-.001)z=max(z,(a.d-x*a.nx-t*a.nz)/k);
    }
    F.em(v*w,0,(z-7.521)/2,0,-v*PI*.5);
    paineis(F,z+7.521,H,1,4,false);
    F.sai();
 }
 forroDaTribuna(F);
 peDaTribuna(F,p,q.s.f);
 ferida(F);
 batentes(F);
 const x=p.eixo.x;
 // Círculo negro no vitral por trás da boca de bronze. Os vidros são
 // recortados pelo madeiramento e recebem a mesma hora do badalo.
 rosacea(F,x,13.817,-7.147,3.572,1,12);
 bloco(F,'201b2d',x,5.067,-7.098,12.984,10.371,.289);
 for(let i=0;i<3;i++)bandeira(F,-9.482+i*2.36,1.868,-7.208,2.137,13.544-i*1.231,i%2?2:0,i);
 for(const l of D){
   F.em(x+l*7.782,-.463,-6.518);
   F.cor('5e4755').lofa([[-8.096,1.069],[1.09,1.101],[1.512,.774],[15.22,.71],[16.036,1.053],[18.684,.862]],8);
   for(const b of [1.62,6.314,15.628])F.cor('b67f56',.273,.061).lofa([[b-.151,.93],[b+.17,.963]],8);
   F.sai();
 }
 ogiva(F,x,0,-7.02,7.351,9.552,7.791,.758,.821,'84695e','c79b65');
 F.em(0,0,-6.988);remate(F,18.56,.35,24.998);F.sai();
 penduloDaNave(cen,p);
}
// Os quatro avisos da lei continuam calculados pelo motor. Apenas se lê
// o relógio do encontro, com 8 passos a cada onda e 2 passos por período.
function penduloDaNave(cen,p){
 const raiz=new T.Group();
 raiz.position.set(p.x,p.y,p.z);raiz.rotation.y=p.t;
 cen.g.add(raiz);
 const corpo=p.montarMovel(raiz);
 const brilho={value:0},s=cen.P.salas.at(-1);
 const prox=cen.salas[p.id].solido;
 const preparar=material=>{
    const anterior=material.onBeforeCompile;
    material.customProgramCacheKey=()=>'campana-de-santalmira';
    material.onBeforeCompile=function(S){
       anterior.call(this,S);
       S.uniforms.uToque=brilho;
       S.uniforms.uMarco={value:new T.Vector4(p.x,p.z,cos(p.t),sin(p.t))};
       S.uniforms.uPe={value:p.y};
       S.uniforms.uLaco={value:new T.Vector3(p.pega.x,p.pega.y,p.pega.z)};
       S.fragmentShader='uniform vec4 uMarco;uniform vec3 uLaco;uniform float uToque,uPe;\n'+S.fragmentShader.replace('float tre=.88',`
         vec2 a27=vW.xz-uMarco.xy;
         vec3 p27=vec3(dot(a27,uMarco.zw*vec2(1.,-1.)),vW.y-uPe,dot(a27,uMarco.wz));
         float boca27=1.-smoothstep(.731,5.843,length((p27-vec3(3.181,6.422,.92))*vec3(1.33,.984,1.63)));
         float laco27=.56*(1.-smoothstep(.43,2.7,length(p27-vec3(2.895,3.328,3.56))));
         laco27+=.53*(1.-smoothstep(.19,2.516,length(p27-uLaco)));
         float vela27=1.-smoothstep(.197,2.145,length(p27-vec3(-2.753,1.821,2.594)));
         float tramo27=1.-smoothstep(1.31,4.618,length((p27-vec3(-5.72,2.,-2.78))*vec3(.624,1.,1.54)));
         float barro27=1.-smoothstep(1.6,5.3,length((p27-vec3(9.69,5.31,3.93))*vec3(1.,.64,.87)));
         totalEmissiveRadiance+=diffuseColor.rgb*vec3(.311,.206,.146)*barro27;
         totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.62,.958,.472)*(boca27*(.78+.54*uToque)+.91*laco27+1.067*tramo27)+vec3(2.48,1.68,.68)*vela27);
         float tre=.88`);
    };
 };
 preparar(prox);
 const corda=prox.clone(),bronze=prox.clone();
 corda.customProgramCacheKey=()=>'corda-de-santalmira';
 corda.onBeforeCompile=function(S){
   prox.onBeforeCompile.call(this,S);
   S.vertexShader=S.vertexShader.replace('vW=transformed;', 'vW=(modelMatrix*vec4(transformed,1.)).xyz;');
 };
 bronze.customProgramCacheKey=()=>'bronze-de-santalmira';
 bronze.onBeforeCompile=function(S){
   corda.onBeforeCompile.call(this,S);
   S.vertexShader='varying float vCava;\n'+S.vertexShader.replace('vAux=aux;', 'vCava=dot(position.xz,normal.xz);vAux=aux;');
   S.fragmentShader='varying float vCava;\n'+S.fragmentShader.replace('float tre=.88',`
     vec3 olho27=normalize(vViewPosition);
     float aba27=pow(1.-clamp(dot(normal,olho27),0.,1.),1.62);
     float veio27=abs(dot(normal,vec3(.883,.457,-.102)));
     float sol27=smoothstep(.36,.638,veio27)*(1.-smoothstep(.66,.791,veio27));
     float metal27=smoothstep(-.4,-.155,vCava)*(1.-smoothstep(7.278,7.952,p27.y));
     totalEmissiveRadiance*=.08+.498*metal27;
     totalEmissiveRadiance+=metal27*(.597+.36*uToque)*(vec3(1.27,.658,.198)*(aba27+.309*sol27)+diffuseColor.rgb*vec3(.47,.694,.731));
     float tre=.88`);
 };
 for(const m of corpo.malhas)m.material=(m===corpo.campana||m===corpo.badalo)?bronze:corda;
 let fim=null,transicao=null,ultimo=0;
 const aplicar=(t,b)=>{
   const a=b?.lei?.a;
   if(b&&fim==null&&(a?.chefe&&a.concluiu||s.ofi?.est==='cai'||b.fim==='vitoria'||s.estado==='livre')){
      fim={instante:cen.tempo.value,t:ultimo};
   }
   let amp=1;
   if(b&&fim){
      const u=max(0,cen.tempo.value-fim.instante),k=lim(u/.936,0,1);
      amp=1-k*k*(3-2*k);t=fim.t+u;
   }else if(a?.chefe){
      if(transicao==null)transicao=(ultimo+toque)%(2*toque)-toque;
      const l=lim(a.tempo/1.918,0,1);
      t=a.tempo+transicao*(1-l*l*(3-2*l));
   }
   ultimo=t;
   const {fase,eco}=cadencia(t);
   const q=amp*cos(PI*fase+.427),atraso=amp*cos(PI*fase);
   corpo.atualizar(q,atraso);
   brilho.value=amp*eco;
   cen.sinais.campana={q,b:atraso,amp,t,contato:abs(atraso)>.9999};
 };
 cen.sino={...corpo,raiz,aplicar,brilho};aplicar(0);
}
function assento(F,p,r,j,a){
 const sem=F.S.s;
 // As fiadas do poço são maiores. O resto acompanha a face da cunha
 // de pedra, a raiz chamuscada ou o pé da lanterna.
 const n=p.t==='lago'?24:p.luz?(a===1?6:8):a===1?7:9;
 const h=p.t==='lago'?.186:p.luz?.129:.104;
 const face=(k,x,y)=>{
   const t=TAU*k/n;
   return [x*cos(t),y,x*sin(t)];
 };
 const orla=i=>{
   const d=1-.036*(1+sin(i*3.886+j*1.331+a));
   const w=i%3===0||p.luz?r:r*d;
   const q=.081+(h-.081)*(.784+.213*sin(i*4.83+j));
   return [face(i,w*.953,-.119),face(i,w,q),face(i,w*.833,q+.049)];
 };
 const tons=a===2?['6c423b','895549','72443c']:a===1?['95614b','ab7b60','82604f']:['887970','94857e','746e74'];
 const topo=[0,h+.045,0];
 for(let m=0;m<n;m++){
   const A=orla(m),B=orla((m+1)%n);
   F.cor(p.luz?ferro:tons[m%3]).quad(A[0],A[1],B[1],B[0]);
   F.cor(p.luz?(a===1?'a38667':'ac724c'):tons[(m+1)%3]).quad(A[1],A[2],B[2],B[1]);
   F.cor(tons[0]).tri(topo,B[2],A[2]);
 }
 F.S.s=sem;
}
function mobilia(cen,s,F){
 const a=cen.P.andar;
 if(!s.id){
   F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
   F.cor('706068').lofa([[-.058,.74],[.203,.76],[.49,.617],[.637,.592]],8);
   ordem(F,0,.631,0,.104,.821);
   F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,0x91e5fd);
 let j=0;
 for(const p of s.props){
   if(p.solto)continue;
   const i=F.p.length,r=p.t==='arvore'?.5:p.r;
   F.em(p.x,p.y,p.z,0,p.rot);
   if(p.luz)baliza(F,p.luzY,cen.k.luz,p.luzY<1.2?.865:1.036);
   else if(p.t==='lago')cisterna(F,r);
   else if(!a&&p.t==='arvore'){
     F.cor('51424a').lofa([[-.126,.44],[.286,.367],[.736,.294],[1.326,.203,.149,.109],[1.744,.074,.113,.049]],7);
     pau(F,'674947',[.014,.639,0],[-.421,1.222,.113],.09);
     F.cor(cal).lofa([[.621,.313],[.731,.318]],7);
   }else if(!a){
     F.cor('78727b').lofa([[-.052,r],[.292,r],[.38,r*.752]],7);
     bloco(F,'a39791',0,.518,0,1.343*r,.358,.917*r);
     if(j++%2){
       bloco(F,'84685b',.154*r,.825,0,r*1.021,.277,.734*r);
       bloco(F,cal,.321*r,1.042,0,r*.754,.181,.571*r);
     }
   }else if(a===1)lascas(F,p,r,j++);
   else episodio(F,p,r,j++);
   // A rotina comum só reduz as saliências. Depois dela, completar a
   // fundação onde o corpo entre a canela e o ombro acaba antes da colisão.
   caber(F,p,i);
   let raio=0;
   for(let n=i;n<F.p.length;n+=3){
     const h=F.p[n+1]-p.y;
     if(h>=.08&&h<1.8)raio=max(raio,hypot(F.p[n]-p.x,F.p[n+2]-p.z));
   }
   if(raio<r-1e-6)assento(F,p,r,j,a);
   F.sai();
 }
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id];
 L.esplanada(cen,s,K,pisos[a],5,estradas[a],pisos[a],5);
 beiraSala(cen,s,F,u);
 if(u.porta)marco(cen,u.porta,F);
 mobilia(cen,s,F);
}
B.CENARIOS.x27=class SantAlmira extends B.CENARIOS.x27{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.sinais={};
   ambiente(this);
 }
 atualiza(dt,b){
   super.atualiza(dt,b);
   if(this.umbra)this.umbra.aplicar(b?.t??this.tempo.value);
   if(this.sino)this.sino.aplicar(b?.t??0,b);
 }
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)textura(q,this.P.andar,this);
   this.mar.visible=false;
   const F=new Forma(this.P.semente+563);
   F.va=.044;
   const a=this.P.andar;
   if(!a)ravinas(this,F);
   else if(a===1)cobertura(this,F);
   else nave(this,F);
   this.serra=L.ancora(this,F);
   this.serra.name=['Ravinas das Coroas Caídas','Barro de Sant’Almira','Coração Apagado'][a];
   this.serra.castShadow=false;
 }
};
})(window.BT,window.THREE);
