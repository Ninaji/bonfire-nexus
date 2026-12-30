// X26 · Coluna / In Single File. A última investida.
// https://bonfiretales.com.br/mundo/regioes/terras-devastadas/
// PROPOSTA · Vista norte de Agramar, passagem do Velino e Vigília. Recorte da pista de X24.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];

const ferro='343142',breu='1f1b29',aco='8494a7',cobre='b16b42',bronze='da9851',madeira='63433a',pinho='ae7351',ocre='99593e',osso='eee4c8',musgo='414143',luz='ffcb6a',sal='ede7db',sinal='9bfbfa',basalto='4b4451',pedra='807884',cal='d3c7b5',negro='252131',nacar='e7d9bc',granito='958880',barro='a64331',telha='d45734',vinho='893037';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);



const trabalho=[
 ['aceite','capelas','aldeia','retorno','aldeia','pocos','corte'],
 ['ribeirao','curva','talude','volta','leito','carga','saida'],
 ['linha','coluna','armas','voto','campo']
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
// Cada cota continua a do gerador para preservar o alcance de tiro e a esquiva.
function bairro(P){
 const b=P.bacia,a=P.andar,c=P.corr[0];
 function guardar(p){
   b.lotes.push(p);b[p.k]=p;return p;
 }
 // Bancadas em frente à passarela. Suas placas seguem a inclinação das bordas.
 function lateral(k,i,v,w,d,folga=3.78){
   const c=P.corr[i],t=yaw(c)-v*PI*.5;

   const pos=k==='capela'?.424:.521;
   for(const ang of [pos,.5,.44,.61,.392,.674,.321])for(const f of [folga,folga+3.76,folga+6.18,folga+9.2]){
     const u=mist(c.sa,c.sb,ang),[x,z]=centro(c,u,v*(c.meia+f+d*.5));
     const p={x,z,y:cota(c,u),w,d,r:hypot(w,d)*.5,h:.35,t,u,k,v,i,id:c.a,recuo:f};
     if(livre(P,p))return guardar(p);
   }
   throw Error('Sem encaixe na via '+[P.semente,a,i,k]);
 }
 if(a===0){
   const s=P.salas[0],z=max(...s.f.pts.map(q=>q[1]))+2.184+7.9;
   const g=guardar({x:s.cx,z,y:0,k:'aceite',t:PI,id:0,r:hypot(12.4,7.9),w:24.8,d:15.8,h:.35});
   // A torre avançada guarda a Brecha. Ela fica no lado onde a rota não dobra para o tesouro.
   const lado=P.salas[5].cx<s.cx?-1:1;
   g.avanco=lado;
   b.panos=[];
   for(const d of D){
     const av=d===lado;
     const pontos=av?[[12.4,0],[25,1],[29,20],[33,46],[61,48],[104,47],[159,81],[208,147],[238,232]]:
                       [[12.4,0],[32,-2],[61,-3],[91,-2],[135,26],[254,31],[289,67],[306,154]];
     let j=0;
     for(const [x,h] of pontos){
       if(j){
         const [X,H]=pontos[j-1],u=(x+X)*.5*d,v=(h+H)*.5-1.86,dist=hypot(x-X,h-H);
         const [a,bz]=ponto(g,PI,v,u),t=atan2(H-h,(x-X)*d);
         const pano={x:a,z:bz,t:PI+t,w:dist+2,d:8.84,r:dist/2+5,k:'pano',extremo:[x*d,h-1.86],dono:d,j};
         // Z local do primeiro encontro coincide com o pano central.
         b.panos.push(pano);b.reservas.push(pano);
       }
       j++;
     }
   }
   lateral('capela',0,-lado,14.6,11,2.688);
 }
 if(a===1){
   const p=lateral('tunel',0,1,21.2,14.8,3.628);
   busca:for(const af of [12.24,8.1,6.44,4.7,3.16,1.126,.481])for(const dx of [5.67,4.05,2.73,1.388,.524]){
      const [x,z]=ponto(p,p.t,-af*.5),w=p.w+2*dx,d=p.d+af;
      const q={x,z,t:p.t,w,d,r:hypot(w,d)*.5};
      if(livre(P,q,.253,p)){
        b.reservas.push(q);p.banco={...q,af,dx};break busca;
      }
   }
   if(!p.banco)throw Error('Sem encosta na Boca '+P.semente);
 }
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
 function cornija(h,k,w,d,ang,obrigatorio=false){
   const ranking=v=>3.21*cos(v.rumo-ang)+.707*min(11,v.w)-.21*abs(sin(v.rumo-v.t));
   const lista=h.pain.filter(v=>!v.k&&!v.saida&&v.w>3.57).sort((u,v)=>ranking(v)-ranking(u));
   for(const recuo of (obrigatorio?[3.174,1.669,5.24,7.83,11.352,14.89]:[1.531,3.426,5.178]))for(const v of lista){
    // Deslocar a entrada na mesma aresta quando a plataforma de combate
    // ocupa a linha central. A passagem de serviço não atravessa a rampa.
    const limite=v.w*.5-1.781;
    const opcoes=h.s.plat.length?[0,...D.flatMap(l=>[l*4.411,l*6.171,l*8.344,l*9.633,l*limite])]:[0];
    for(const lateral of opcoes){
     if(abs(lateral)>limite)continue;
     const [X,Z]=ponto(v,v.t,0,lateral);
     if(h.s.plat.some(q=>geo.sd(q.f,X,Z)<=q.rampa+1.851))continue;
     const origem={x:X,z:Z};
     const [x,z]=ponto(origem,v.t,recuo+d*.5),p={x,z,y:h.s.y,k,id:h.s.id,w,d,r:hypot(w,d)*.5,h:.35,t:v.t+PI,recuo,l:0,lateral};
     if(!livre(P,p))continue;
     const [xx,zz]=ponto(origem,v.t,recuo*.5,-(p.desvio||0)),lig={x:xx,z:zz,w:3.124,d:recuo,t:v.t,r:recuo*.5+1.59};
     if(b.lotes.concat(b.reservas).some(p=>!separado(poligono(p),poligono(lig),.47)))continue;
     b.reservas.push(lig);v.k=k;return v.lote=guardar(p);
    }
   }
   if(obrigatorio)throw Error('Sem lugar para '+[k,P.semente,a]);
 }

 if(a===2)cornija(b.salas[4],'vigilia',17.6,11.6,PI,true);
 for(const h of b.salas){
   const s=h.s,id=s.id,dir=h.rumo+(id%2?.48:-.55)*PI;
   if(s.tipo==='arena')continue;
   if(!id){
      if(a===0)cornija(h,'poco',10.27,7.4,h.rumo+b.aceite.avanco*PI*.37);
      continue;
   }
   const k=[['','vilarejo','poco','umbral','ruina','forno','ruina'],
    ['','queda','talhe','pedras','desvio','cais','talhe'],
    ['','escudos','coluna','juramento']][a][id];
   if(k)cornija(h,k,14.58,10.73,dir);
   if(!s.saida&&!a)cornija(h,id%2?'ruina':'pomar',15.6,11.23,dir+PI);
 }
}
// Nas duas sementes, a estrada passa entre o forno abandonado e a capela.
// A posição é um lote livre, ao norte da soleira, sem porta adicional na pista.
function aldeolas(P){
 if(P.andar)return;
 const b=P.bacia,c=P.corr[0],v=b.aceite.avanco,t=yaw(c)-v*PI*.5;
 for(const [k,i] of [['padaria',0],['moinho',1]]){
   const u=c.sa+(i?13.4:3.1);
   procura:for(const f of [2.073,3.25,4.5,6.85,9.14,11.25])for(const q of [u,u+1.36,u+3.04,u+6.15,u+8.24]){
     const w=i?8.9:9.18,d=i?6.43:6.34;
     const [x,z]=centro(c,q,v*(c.meia+d*.5+f));
     const p={k,x,z,w,d,t,id:0,y:cota(c,q)+(i?.28:.18),r:hypot(w,d)*.5,h:.35};
     if(!livre(P,p))continue;
     const risco={...p,w:p.w+1.16,d:p.d+1.811,x:p.x+sin(p.t)*.9055,z:p.z+cos(p.t)*.9055};
     if(P.formas.some(f=>!separado(poligono(risco),f.pts,.04)))continue;
     b.lotes.push(p);b[k]=p;
     break procura;
   }
 }
}
// Um só cortejo cerimonial na crista que corre paralela à primeira via.
// Não aparece em P.formas, no índice de combate nem nos alvos do jogador.
function horizonte(P){
 if(P.andar!==2)return;
 const b=P.bacia,g=b.vigilia,h=P.salas[0],lado=P.salas[2].cx<P.salas[1].cx?1:-1;
 busca:for(const l of [21.9,24.73,28.84,34.4,39.3,45.7,52]){
   for(const d of [34.8,30.2,27.1,37.45,42.26])for(const v of [lado,-lado]){
     const p={k:'cortejo',x:h.cx+l*v,y:1.674,z:h.cz-d,w:7.463,d:31.82,r:16.4,t:PI,n:5,v};
     if(!livre(P,p,8.72))continue;
     b.reservas.push(p);b.cortejo=p;break busca;
   }
 }
 if(!b.cortejo)throw Error('Sem crista na planície em '+P.semente);
 const [x,z]=ponto(g,g.t,-39.2,13.81);
 const p={k:'almira',x,y:g.y+2.744,z,w:35.22,d:18.9,r:20.1,t:g.t-.164};
 if(!livre(P,p,12.16))throw Error('Sobreposição no telhado de X27 em '+P.semente);
 b.reservas.push(p);b.almira=p;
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
  const nivel=-12;
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);aldeolas(P);implantar(P);horizonte(P);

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
// Cada via continua na cota física do jogo. Vedação baixa nas margens.
// A ligação de serviço termina com um nó de volta. A da saída fica livre.
function dobra(F,cor,A,B,h=.38){
 const v=[A[0],A[1]-h,A[2]],w=[B[0],B[1]-h,B[2]];
 F.cor(cor).quad(v,w,B,A);F.quad(w,v,A,B);
}
function unirEstrada(cen,F,p){
 const a=cen.P.andar,c=cen.P.corr[p.i],ini=p.d*.5,final=p.k==='aceite'?p.z-cen.P.salas[0].cz:p.frente?p.frente:ini+p.recuo;
 const r=p.k==='aceite'?2.2:p.frente?2.677:p.v?1.812:1.506;
 const base=(x,z)=>{
   const y=!c?0:cota(c,p.u+p.v*x)-p.y;
   return [x,mist(0,y-.012,(z-ini)/(final-ini)),z];
 };
 const d=p.frente?final:final+(c?-.064:.04),n=max(2,ceil((d-ini)/1.186));
 for(let i=0;i<n;i++){
   const z=mist(ini,d,i/n),Z=mist(ini,d,(i+1)/n);
   F.cor(a===2?'997862':a?'977265':['958a87','9e938d','8a8683'][i%3]);
   F.quad(base(-r,z),base(-r,Z),base(r,Z),base(r,z));
   for(const v of D)dobra(F,a?'71524d':'756d72',base(v*r,z),base(v*r,Z),11);
 }
 if(p.k==='tunel'&&p.carga)rastos(cen,F,p,base,d);
 if(!p.frente&&p.k!=='aceite'){
   const A=base(-r,d-.127),B=base(r,d-.127);
   for(const [x,y,z] of [A,B]){
     bloco(F,madeira,x,y+.343,z,.131,1.147,.156);
     bloco(F,cobre,x,y+.824,z,.168,.117,.191);
   }
   A[1]+=.776;B[1]+=.776;
   cabo(F,A,B,.147,.041,'b89162');
   const x=(A[0]+B[0])*.5;
   bloco(F,vinho,x,(A[1]+B[1])*.5-.224,A[2],.28,.237,.074);
   bloco(F,bronze,x,(A[1]+B[1])*.5-.231,A[2]+.052,.216,.078,.063,.207);
 }
}
function muroBaixo(F,a,u,w,n,altura){
 const cores=[['807678','918480','a0958b','776f71'],['76514d','976857','553e44','b17c60'],['785043','8c5942','a97657','63403c']][a];
 const passo=w/n;
 for(let i=0;i<n;i++){
   const x=u+passo*(i+.5),c=cores[(i+floor(w))%4],h=altura*(.63+.27*cos(i*2.7+u)+.1*sin(w*i+.64));
   const r=passo*.5,l=x-r,b=x+r,frente=.047,tras=.566;
   const t1=h*(.85+.14*sin(i*5)),t2=h*(.9+.1*sin(i*4.6));
   const A=[l,t1,frente],B=[b,t2,frente],C=[b,t2+.003,tras],E=[l,t1-.003,tras];
   F.cor(c).quad(A,E,C,B);
   for(const [U,V] of [[A,B],[B,C],[C,E],[E,A]]){
     F.cor(cores[(i+1)%4]).quad(U,V,[V[0],-.657,V[2]],[U[0],-.657,U[2]]);
   }
 }
}
function beira(cen,F,v){
 const a=cen.P.andar;
 F.em(v.x,v.y,v.z,0,v.t);
 const parcelas=(l,r)=>{
   const w=r-l;
   if(w<.084)return;
   const n=max(1,ceil(w/(a===1?2.81:1.72)));
   if(!a){
     // Vestígios de fundação e paredes derrubadas. Intervalos de fiada.
     muroBaixo(F,a,l,w,n,.271);
     if(w>2.56&&v.i%3!==2){
       const m=w>.8?floor(n*.674):1;
       for(let i=0;i<m;i++){
          const d=w/n,x=l+(i+.5)*d;
          bloco(F,i%2?'999087':'847c80',x,.226,.326,d-.024,.387,.452);
          if(i<m*.68&&m>=2)bloco(F,i%2?'888080':'a49690',x+.163,.519,.314,d-.021,.214,.389);
       }
     }
   }else if(a===1){
     muroBaixo(F,a,l,w,n,.771);
   }else{
     muroBaixo(F,a,l,w,n,.32);
     if(w>3.321&&v.i%3===1)traves(F,l,r);
   }
 };
 if(v.saida){parcelas(-v.w*.5,v.saida.esq);parcelas(v.saida.dir,v.w*.5);}
 else if(v.lote){const x=v.lote.lateral||0;parcelas(-v.w*.5,x-1.568);parcelas(x+1.568,v.w*.5);}
 else parcelas(-v.w*.5,v.w*.5);
 F.sai();
}
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const a=cen.P.andar,t=yaw(c),juntas=cen.lotes.filter(p=>p.i===i);
 for(const v of D){
   const l=w*v,g=juntas.find(p=>p.v===v),ext0=lado(cen.P.salas[c.a],l,1),ext1=lado(cen.P.salas[c.b],l,-1);
   const trechos=[ext0,lim(c.sa+1.2,ext0,ext1),lim(c.sb-1.2,ext0,ext1),ext1];
   for(let b=1;b<=3;b++){
     if(trechos[b]-trechos[b-1]<.001)continue;
     dobra(F,a===2?'945945':a?'80524a':'776b70',pt(l,trechos[b-1]),pt(l,trechos[b]),14);
   }
   const partes=g?[[ini,g.u-1.93],[g.u+1.93,fim]]:[[ini,fim]];
   for(const [r,s] of partes){
     const n=max(2,ceil((s-r)/3.43)),x=v*(w+.226);
     for(let j=0;j<n;j++){
       const u=mist(r,s,j/n),b=mist(r,s,(j+1)/n),m=(b+u)*.5;
       const k=(i*13+j*27+v*19)%7;
       F.em(...pt(x,m),0,t);
       if(a===1||k!==1){
         const alto=a===1?.27+.17*sin(k):.16+.069*cos(k*3.71);
         const d=(b-u)*.45;
         F.cor(a===2?'9a644e':a?'805749':'85797c').lofa([[-1.93,.277,d],[-.083,.322,d],[alto,.241,d*.92],[alto+.051,.117,d*.51]],6);
       }
       F.sai();
     }
     const m=max(2,round((s-r)/6.997));
     for(let j=0;j<=m;j++){
       const u=mist(r+.184,s-.184,j/m),anterior=mist(r+.184,s-.184,(j-1)/m);
       const extremo=j===0&&r===ini||j===m&&s===fim;
       F.em(...pt(x,u),0,t);
       if(extremo){
          if(!a)baliza(F,1.497,'ffd475',.877);
          if(a===1)parelha(F,v);
          if(a===2)escudo(F,v);
       }else if(a!==1){
          bloco(F,madeira,0,.214,0,.151,1.44,.163);
          bloco(F,a===2?cobre:cal,0,.796,0,.171,.141,.18);
       }
       F.sai();
       if(a!==1&&j>0){
         cabo(F,pt(x,anterior,.669),pt(x,u,.669),.164,.033,a?'7e5040':'af967e');
       }
     }
   }
 }
 for(const p of juntas)marco(cen,p,F);
}
// Campo de cotas. A mesma triangulação posiciona as raízes, ferragens e ruínas.
// Uma célula inteira de reserva segura a malha abaixo dos vértices da pista.
const suave=(a,b,x)=>{const k=lim((x-a)/(b-a),0,1);return k*k*(3-2*k);};
function leito(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,a=P.andar;
 const passo=a===1?2.27:2.68;
 const sol=cen.terreno={passo};
 const n=ceil((e.leste-e.oeste+152)/passo),m=ceil((e.sul-e.norte+164)/passo);
 const X=e.oeste+e.x-76,Z=e.norte+e.z-82;
 const A=[],lotes=cen.lotes.map(p=>({...p,st:sin(p.t),ct:cos(p.t)}));
 const C=[['625b67','756c72','82777a','8d817f','736a71','998a82'],['4e3947','614951','794f4c','7b544d','926354','a8795c'],['6d4743','784743','955046','a3614e','ab704e','be8358']][a];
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
     if(p.k==='aceite'&&l<0)t=max(-dz-p.d*.5,dz-26);
     mudar(max(l,t),p.y-.43);
     if(!p.recuo)continue;
     const h=dx*p.st+dz*p.ct-p.d*.5;
     mudar(max(l+p.w*.5-(p.frente?2.7:2.31),h-p.recuo,-h),p.y-.84);
   }
   const s=.63*sin(.088*x+sin(.113*z))+.294*sin(z*.119+x*.051)+.092*cos(.58*z-x*.132);
   const r=sin(x*.026-z*.043)+.72*sin(z*.046+x*.014);
   const l=sin(.437*z+.131*x)+.9*sin(.35*x-.18*z);
   const delta=suave(passo*1.48,12.41,d);
   let h=y+delta*(1.59*s+.241*l)+suave(8,36,d)*(1.41+1.61*r)-.131;
   if(a===1)h=orilha(x,z,d,y,s,r,l);
   if(a===2)h=campo(cen,x,z,d,y,s,r,l);
   if(a===0){
     const g=b.aceite;
     // Três terraços sob o Bastião. A boca da rua permanece no nível do Aceite.
     if(z>g.z-5)h=mist(h,-.49+suave(g.z+61,g.z+74,z)*5.27,suave(g.z-5,g.z+1,z));
   }
   return [x,min(h,teto),z,d,s,l];
 };
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)A.push(medir(X+passo*i,Z+passo*j));
 function pele(v,u,w){
   const q=(v[4]+u[4]+w[4])*.941+(v[5]+u[5]+w[5])*.232;
   if(a===1)return estrato(F,v,u,w);
   const cor=C[lim(round(2.54+q),0,C.length-1)];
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
       return [x+(v>0?u:d)*k,(h*(1-abs(u)**7)+abs(u)**7*(2.7+g*2.17))*(a===2?.618:1),z+(v>0?d:u)*k];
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
}
// Prolongamento vertical das lajes, enterrado até ao substrato.
function fundacao(F,pts,y,c){
 for(let i=0;i<pts.length;i++){
   const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length];dobra(F,c,[x,y,z],[u,y,v],16);
 }
}
function baseLote(F,p,marco){
 const w=p.w*.5,d=p.d*.5;
 const pts=[[-w,-d],[-w,d],[w,d],[w,-d]];
 if(!marco)F.cor(p.solo||'80767a').quad(...pts.map(([x,z])=>[x,0,z]));
 fundacao(F,pts,marco?-.31:0,p.solo||'66595c');
 if(p.k==='vigilia'||p.k==='capela'||p.k==='padaria'||p.k==='moinho')return;
 // Talude de cinza apoiado na fundação das paredes, com a mesma linha da soleira.
 for(let i=0;i<4;i++){
    const [x,z]=pts[i],[X,Z]=pts[(i+1)%4],n=ceil(hypot(X-x,Z-z)/1.76);
    const v=(u,k)=>[mist(x,X,u)*(1+k/w),k>0?-1.581:-.046-.127*(1+sin(u*37.31)),mist(z,Z,u)*(1+k/d)];
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n;
      if(i===1&&abs(mist(x,X,(a+b)*.5))<3.44)continue;
      F.cor(p.solo||pedra).quad(v(a,0),v(a,.946),v(b,.946),v(b,0));
    }
 }
}
function costura(cen,F,p){
 const k=p.k;
 F.em(p.x,p.y,p.z,0,p.t);
 const inicio=F.a.length;
 if(k==='aceite'||k==='capela'||k==='tunel'||k==='vigilia')B.MARCOS.x26(cen,F,p);
 if(k==='tunel')luzVelino(F,p,inicio);
 p.solo=['8a8182','805a4d','9d5d47'][cen.P.andar];
 baseLote(F,p,!!p.base);
 if(k==='aceite')saidaAgramar(cen,F,p);
 else if(k==='escada')passo(cen,F,p);
 else if(!cen.P.andar)aldeia(cen,F,p);
 else if(cen.P.andar===1)arvina(cen,F,p);
 else vigilia(cen,F,p);
 if(p.recuo||k==='aceite')unirEstrada(cen,F,p);
 F.sai();
}
function marco(cen,p,F){costura(cen,F,p);}
// A muralha continua em cunha. A ronda acompanha o V e cada junta é cortada
// na bissetriz dos dois panos. Oeste à direita de quem olha para o Bastião.
function torre(F,x,z,r,h,telhaAlta,olho){
 F.em(x,0,z);
 const n=12;
 const fiadas=[[-6,1.17],[1.37,1.17],[1.93,1.04],[h*.42,1],[h*.51,1.02],[h*.55,1],[h-3.61,.99],[h-3.1,1.09],[h-2.87,1.15],[h-.62,1.15],[h-.4,1.19],[h,1.19]];
 const mat=[basalto,pedra,'b8a99e','9e9490',cal,'baaea1','8f8382',nacar,cal,'966657',nacar];
 F.pele(fiadas.map(([y,R])=>Array.from({length:n},(_,i)=>[sin((i+.5)*TAU/n)*r*R,y,cos((i+.5)*TAU/n)*r*R])),{t0:0,cores:j=>[mat[j]||cal]});
 for(let i=0;i<n;i++){
   F.em(0,0,0,0,i*TAU/n);
   if(!telhaAlta)bloco(F,i%2?cal:nacar,0,h+.472,r*1.044,r*.381,.95,.606);
   for(const Y of (i%2?[h-1.68]:[h-1.68,h-5.5,h-10.23])){
     const l=Y>h-2?1.15:1;
     const z=r*l*cos(PI/n);
     bloco(F,basalto,0,Y,z,.49,1.325,.114);
     bloco(F,Y>h-2?'ffbb64':breu,0,Y,z+.052,.244,1.114,.053,Y>h-2?1.08:0);
     bloco(F,cal,0,Y-.727,z,.704,.173,.364);
   }
   F.sai();
 }
 if(telhaAlta){
    F.cor(breu).lofa([[h-.031,r*1.291],[h+.228,r*1.289]],n);
    const v=telhaAlta*r;
    for(let j=0;j<4;j++){
       const a=h+.228+j*v/4,b=v/4;
       F.cor(j%2?telha:barro).lofa([[a,r*(1.283-.301*j)],[a+b,r*(.93-.301*j)]],n,{t0:0,t1:0});
    }
    F.cor(bronze,.37).lofa([[h+.193+v,.116],[h+.51+v,.157],[h+1.267+v,0]],6);
 }else{
    F.cor(ferro).lofa([[h-.005,r*.436],[h+.67,r*.508],[h+1.05,r*.66]],n);
    F.cor('ffb554',0,1.64).lofa([[h+1.02,r*.6],[h+1.56,r*.538],[h+2.17,r*.126]],9);
    F.cor(ferro).lofa([[h+1.64,r*.57],[h+1.85,r*.592],[h+2.32,r*.085]],n);
    for(let j=0;j<6;j++){
      const x=sin(j*PI/3)*r*.54,z=cos(j*PI/3)*r*.54;
      bloco(F,cobre,x,h+1.306,z,.108,.738,.131);
    }
    if(olho){
      bloco(F,vinho,0,h-6.663,r+.036,1.741,4.314,.161);
      bloco(F,nacar,0,h-6.42,r+.134,1.295,3.743,.067);
      F.em(0,h-6.113,r+.196,0,0,.785);bloco(F,bronze,0,0,0,.773,.774,.106);F.sai();
      bloco(F,ferro,0,h-4.494,r,2.35,.203,.368);
    }
 }
 F.sai();
}
function vigias(cen,F,g){
 const b=cen.P.bacia;
 for(const d of D){
   const panos=b.panos.filter(p=>p.dono===d);
   const P=[[d*12.4,-1.86],...panos.map(p=>p.extremo)],N=P.slice(1).map(([x,z],i)=>{
     const [a,h]=P[i],r=hypot(x-a,z-h);
     return [d*(h-z)/r,d*(x-a)/r];
   });
   const M=P.map((v,i)=>{
     if(!i)return [0,1];
     if(i===N.length)return N[i-1];
     const [x,z]=N[i],[u,h]=N[i-1],k=1+x*u+z*h;return [(x+u)/k,(z+h)/k];
   });
   for(let j=0;j<panos.length;j++){
      const [x,z]=P[j],[X,Z]=P[j+1],[nx,nz]=N[j];
      const l=hypot(X-x,Z-z),k=atan2(nx,nz);
      const pt=(u,y,w)=>[mist(x,X,u)+w*mist(M[j][0],M[j+1][0],u),y,mist(z,Z,u)+w*mist(M[j][1],M[j+1][1],u)];
      const leva=(c,pts)=>F.cor(c).quad(...(d===1?pts:pts.reverse()));
      const tira=(c,a,h,b,H)=>{
        const A=pt(0,h,a),B=pt(1,h,a),C=pt(1,H,b),E=pt(0,H,b);
        leva(c,[A,B,C,E]);
      };
      const y=[-6,.75,1.164,2.72,4.31,5.9,7.2,8.49,9.12,9.38,9.6],cores=['676672','938d90','a5a0a0','bab0a3','d6c9b6','e6d9be','bab0a3','a5a0a0','676672','efe6d2'];
      for(let i=0;i<cores.length;i++)tira(cores[i],3.04,y[i],3.04,y[i+1]);
      tira(pedra,-3.04,9.6,-3.04,-7);
      tira('a79e93',3.04,9.6,-3.04,9.6);
      tira(cal,2.962,9.6,2.962,10.251);
      tira(nacar,2.962,10.251,2.59,10.251);
      tira(cal,2.59,10.251,2.59,9.6);
      tira(basalto,-2.684,9.6,-2.684,10.64);
      tira(cal,-2.684,10.64,-3.04,10.64);
      tira(pedra,-3.04,10.64,-3.04,9.6);
      const n=max(3,round(l/2.15));
      for(let i=0;i<n;i++){
        F.em(...pt((i+.5)/n,9.6,2.777),0,k);
        bloco(F,cal,0,1.044,0,1.281,.797,.429);
        bloco(F,nacar,0,1.487,0,1.39,.106,.509);
        F.sai();
      }
      const m=max(1,round(l/7.87));
      for(let i=0;i<m;i++){
        F.em(...pt((i+.5)/m,0,3.04),0,k);
        bloco(F,'b1a496',0,3.7,.166,.846,9.488,.432);
        bloco(F,cal,0,3.406,.413,.426,8.538,.197);
        bloco(F,basalto,0,8.556,.201,.977,.67,.668);
        bloco(F,ferro,0,8.591,.594,.323,.205,.67);
        F.em(0,8.477,.845);
        F.cor('ffe1a3',0,1.972).lofa([[-.288,.127],[-.11,.294],[.055,.33]],7);
        F.cor(cobre,.4).lofa([[.032,.392],[.149,.326],[.331,.139]],7);
        F.sai();
        if(j<4){
          bloco(F,cobre,0,4.213,.47,.718,.746,.142);
          F.em(0,4.213,.56,0,0,.785);bloco(F,'ffd887',0,0,0,.446,.446,.106,.533);F.sai();
        }
        F.sai();
      }
      // Os Olhos flanqueiam a ronda, que passa por trás deles em vez de cruzar o fuste.
      if(j<5||j===panos.length-1){
        const [mx,mz]=M[j+1],r=j===2?4.118:3.478;
        const v=j===1?1.9:2.061;
        torre(F,X+mx*v,Z+mz*v,r,16.241+(j===2?4.527:(j%2)*1.852),0,true);
      }
   }
 }
 // Rua da triagem, indo para sul sob os torreões da Cidadela.
 const gabarito=58;
 F.cor('817775').quad([-13,0,-gabarito],[-13,0,-7.9],[13,0,-7.9],[13,0,-gabarito]);
 fundacao(F,[[-13,-gabarito],[-13,-7.9],[13,-7.9],[13,-gabarito]],0,'655866');
 for(let i=0;i<12;i++){
   const a=7.9+i*(gabarito-7.9)/12,b=7.9+(i+1)*(gabarito-7.9)/12;
   bloco(F,i%2?cal:pedra,0,-.103,-(a+b)/2,4.388,.263,b-a-.012);
 }
 for(const d of D){
   torre(F,d*9.27,-13.127,3.12,15.26,2.53);
   torre(F,d*12.46,-23.31,3.184,19.34,2.29);
   torre(F,d*7.77,-29.67,3.72,23.284,2.018);
   bloco(F,'b3a899',d*8.44,5.72,-18.98,7.42,12.614,13.141);
   bloco(F,cal,d*8.45,11.693,-18.98,7.95,.653,13.59);
   bloco(F,barro,d*8.483,12.476,-18.948,6.484,1.082,12.939);
   for(let i=0;i<4;i++){
     const z=-9.732-3.628*i;
     bloco(F,ferro,d*3.463,1.07,z,.179,2.165,.177);
     bloco(F,luz,d*3.463,2.212,z,.398,.682,.389,1.617);
     bloco(F,ferro,d*3.463,2.591,z,.533,.124,.525);
   }
 }
 torre(F,-9.24,-41.816,5.429,26.824,1.83);
 torre(F,7.24,-45.816,4.16,19.824,1.543);
 for(const d of D){
   bloco(F,'96806e',d*3.724,.31,-43,.973,.97,28.3);
   for(let j=0;j<5;j++){
     const z=-31-j*5.171;
     bloco(F,madeira,3.7*d,1.524,z,.431,3.154,.483);
     bloco(F,cobre,3.7*d,3.102,z,.682,.383,.673);
     bloco(F,'ffad52',3.7*d,3.442,z,.391,.41,.493,1.617);
   }
 }
 arco(F,0,0,-54,2.453,3.248,.964,2.13,cal);

 arco(F,0,0,-24.856,3.274,3.028,1.493,3.67,nacar);
 bloco(F,cal,0,12.137,-24.839,21.861,10.694,5.738);
 bloco(F,basalto,0,17.575,-24.82,22.54,.287,6.081);
}
// Pedra de fundação que a cinza ainda não cobriu.
function pedraSolta(F,x,z,h,r,c,asa=.88){
 F.em(x,0,z,0,x*.31+z*2.44);
 F.cor(c).lofa([[-.125,r,asa*r],[h*.28,r*.909,r*asa*.94],[h*.86,r*.65,r*asa*.798,-.163*r],[h,r*.41,r*.517*asa,-.121*r]],6,{t0:0});
 F.sai();
}
function tronco(F,x,y,z,h,q,longe){
 F.em(x,y,z,0,q,0,h);
 const c=q%3<1?'48414a':q%3<2?'534a4f':'655c5b';
 F.cor(c).lofa([[-.097,.115],[.058,.078],[.373,.05,.044,-.04],[.672,.031,.024,.013],[.94,.014,.011,-.047],[1,0,0,-.043]],6,{t0:0});
 if(!longe)for(let i=0;i<4;i++){
   F.em(0,0,0,0,i*PI*.51);
   F.cor('453d46').lofa([[-.082,.099,.165,0,.117],[.061,.035,.099,0,.081],[.18,.021,.042,0,.047]],4);
   F.sai();
 }
 for(let j=0;j<(longe?3:5);j++){
   const y=.293+.111*j+.024*sin(q),r=.19+.082*sin(j+q*.55);
   F.em(y<.54?-.028:0,y,0,0,j*2.386);
   F.cor(c).curva([[0,0,0],[r*.621,.061,.033],[r,.197,0],[r*1.236,.261,.021]],[.031,.019,.012,.002],4,{t0:0,t1:0});
   if(!longe)F.cor(c).curva([[r*.621,.061,.033],[r*.686,.181,.051],[r*.717,.239,.039]],[.017,.01,.002],4,{t0:0,t1:0});
   F.sai();
 }
 F.sai();
}
function mata(cen,F){
 const P=cen.P,b=P.bacia,g=b.aceite,e=b.eixo,T=cen.terreno,S=new Sorte(P.semente+113);
 const ilhas=[[-27,-45,19,10],[32,-45,18,11],[-6,-87,29,20],[29,-115,30,23],[-61,-115,31,25],[-103,-77,34,18],[-134,-124,40,24],[54,-86,36,16],[77,-123,32,22],[0,-175,52,31]];
 const pos=[];
 for(const [cx,cz,l,w] of ilhas)for(let j=0;j<44;j++){
   const t=S.n()*TAU,d=sqrt(S.n()),x=e.x+cx+l*d*sin(t),z=e.z+cz+w*d*cos(t);
   const h=S.entre(3.55,10.37);
   if(T.livre(x,z)<3.1||pos.some(q=>hypot(q.x-x,q.z-z)<2.586))continue;
   if(b.panos.some(p=>{const [u,v]=noMonte(p,x,z);return abs(v)<8&&abs(u)<p.w*.5+2.29;}))continue;
   tronco(F,x,T.em(x,z),z,h,j+cx,hypot(x-e.x,z-e.z)>96);
   pos.push({x,z});
 }
 // Restos de cercas e carreiras baixas de alvenaria soterrada entre a estrada e a mata.
 for(let i=0;i<187;i++){
   const x=e.x+S.entre(-84,89),z=e.z-S.entre(2,144);
   if(T.livre(x,z)<3.73||pos.some(q=>hypot(q.x-x,q.z-z)<2.81))continue;
   if(b.panos.some(p=>{const [u,v]=noMonte(p,x,z);return abs(v)<8&&abs(u)<p.w*.5+2.29;}))continue;
   const n=S.int(3,7),t=PI/2*(i%2)+.208;
   for(let j=0;j<n;j++){
     const u=x+.897*(j-n/2)*cos(t),v=z-.897*(j-n/2)*sin(t);
     const h=T.em(u,v),d=1.13+.38*sin(i+j*.91);
     F.em(u,h,v,0,t);
     bloco(F,[cal,'968881','8d7774'][j%3],0,d*.5-.77,0,.892,d,.548);
     if(j===1||j===2)bloco(F,'c59780',0,d-.66,0,.882,.237,.514);
     F.sai();
   }
   pos.push({x,z});
 }
 cen.sinais.grupos=pos.length;
}
function poço(F,x,z,r=1.45){
 F.em(x,0,z,0,.213,0,r);
 F.cor(basalto).lofa([[-.05,1.01],[.22,1.034],[.66,.971],[.84,1.006],[.884,.734]],12);
 for(let i=0;i<12;i++){
   F.em(0,0,0,0,i*PI/6);
   bloco(F,[nacar,cal,'aaa198'][i%3],0,.78,.925,.386,.271,.284);
   F.sai();
 }
 F.cor('7b7171').lofa([[.831,.82],[.942,.813]],12);
 for(const v of D){
   bloco(F,ferro,v*.351,.959,0,.147,.107,1.881);
   for(const w of D)bloco(F,cobre,v*.351,1.013,w*.76,.097,.078,.092);
 }
 bloco(F,'67443d',0,1.038,.049,1.87,.102,.168);
 F.sai();
}
function resto(F,x,z,h,t,l,k){
 F.em(x,0,z,0,t);
 const n=ceil(l/1.131);
 bloco(F,basalto,0,.061,0,l,.364,.726);
 for(let j=0;j<h;j++)for(let i=0;i<n;i++){
   if(j>0&&i>=n-(k+j)%2-j*.443)continue;
   const w=(l-.25)/n;
   const y=.241+j*.346;
   bloco(F,[cal,'9a8b88','c7b49e','aa8778','ad9888'][(i*7+j+k)%5],(i-(n-1)/2)*w+(j%2?.121:-.12),y+.171,0,w-.011,.342,.598-j*.022);
 }
 for(let i=0;i<3;i++)pedraSolta(F,l*.42-i*.422,.584+.413*cos(i*.77),.209,.367,i%2?cal:pedra);
 F.sai();
}
function vila(F,k,r){
 const w=2.966,d=2.378;
 F.em(0,0,-.84,0,r);
 resto(F,0,-d,3,0,w*2+.612,k);
 resto(F,-w,0,2,PI*.5,d*2-.736,k+1);
 resto(F,w,0,3,PI*.5,d*2-.736,k+2);
 resto(F,-1.85,d,2,0,2.801,k+3);
 resto(F,2.46,d,1,0,1.533,k+1);
 // Mísulas desabadas para dentro, linha de telha no chão do antigo cômodo.
 bloco(F,madeira,-2.161,.633,1.551,.194,1.354,.271);
 F.em(-.604,.829,1.57,0,.024,-.271);
 bloco(F,madeira,0,0,0,3.562,.247,.254);
 F.sai();
 bloco(F,madeira,.94,.256,1.511,.223,.521,.27);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   F.em(-1.76+.602*i,0,-1.564+.584*j,0,0,.059*cos(i*2.262));
   bloco(F,[barro,telha,'a86148'][(i+j+k)%3],0,.031,0,.585,.127,.566);F.sai();
 }
 F.sai();
}
function aldeia(cen,F,p){
 if(['capela','padaria','moinho'].includes(p.k))poeira(cen,F,p);
 else migalhas(F,p);
 if(p.k==='padaria'||p.k==='moinho'){
   olaria(F,p.k==='padaria');return;
 }
 if(p.k==='capela'){
   if(p.vela)vigiaCapela(cen,F,p);
   return;
 }
 if(p.k==='pomar'){
   for(let k=0;k<3;k++)tronco(F,-4.83+4.634*k,0,-1.236+(k%2)*3.24,5.98+.73*k,p.id+k,false);
   resto(F,-2.73,3.728,2,0,6.617,2);return;
 }
 if(p.k==='poco'){
   poço(F,1.48,.788);
   resto(F,-2.71,-1.975,3,-.218,3.968,1);
   tronco(F,-2.463,0,.494,5.19,p.id+.54,false);
   return;
 }
 F.em(-2.35,0,-.124);vila(F,p.id,p.id%2?.188:-.229);F.sai();
 if(p.k==='vilarejo'||p.k==='forno'){
    F.em(-2.722,0,2.056,0,.226);
    for(const d of D)bloco(F,madeira,d*.975,1.037,0,.204,2.113,.236);
    bloco(F,pinho,0,2.178,0,2.54,.251,.324);
    bloco(F,ferro,.894,1.896,.144,.244,.157,.126);
    F.sai();
 }
 if(p.k==='umbral'){
   arco(F,3.387,0,-1.816,1.399,2.152,.442,.821,cal,9);
   for(const d of D){
     bloco(F,sal,3.387+d*1.61,2.146,-1.812,.51,.088,.991);
     F.em(3.387+d*1.61,1.916,-1.316,0,0,d*.181);
     bloco(F,sal,0,0,0,.094,.488,.047);
     F.sai();
   }
 }else if(p.k==='vilarejo')poço(F,3.31,-.176);
 else{
   resto(F,4.663,-1.928,p.k==='forno'?3:2,.17,3.39,4);
   if(p.k==='forno'){
     F.em(4.443,0,.446);
     F.cor(ocre).lofa([[-.023,1.723],[.793,1.693],[1.553,1.151],[1.884,.583]],8);
     bloco(F,barro,0,2.385,0,.681,1.072,.752);
     arco(F,0,0,1.497,.736,.521,.271,.393,cal,7);
     bloco(F,breu,0,.485,1.653,1.438,.97,.114);F.sai();
   }else tronco(F,4.411,0,1.11,5.656+.57*p.id,p.id,false);
 }
 resto(F,-4.036,3.718,1,.092,4.328,p.id);
}
function passo(cen,F,p){
 const a=cen.P.andar;
 for(const v of D){
   const x=v*4.226;
   for(let j=0;j<4;j++)pedraSolta(F,x+v*j*1.124,-1.29+.765*sin(j),3.713+j*.893,1.92+j*.238,a?'6b4643':'6f6266');
   if(!a)tronco(F,x*1.53,0,3.268,6.661,x,false);
   F.em(x*.828,0,2.413);baliza(F,1.721,'f2c273');F.sai();
 }
 for(let j=0;j<13;j++){
   const h=(j+1)*.192;
   bloco(F,j%2?'7e6862':'89706a',0,h*.5,4.674-j*.433,5.698,h,.433);
 }
 arco(F,0,2.496,-1.765,2.364,2.783,.857,1.191,a?'966047':cal);
 bloco(F,basalto,0,1.223,-3.81,6.676,2.546,6.143);
 bloco(F,negro,0,4.99,-4.16,5.814,6.187,.318);
}

// A cisterna do pátio tem o diâmetro do obstáculo, sem escalar a cota das
// três fiadas verticais. O selo de latão sobre a chapa reaparece nos fechos.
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
// A padaria perdeu a cobertura e o fundo do forno continua escurecido.
// O engenho conserva apenas a mó de pedra, sob os encaixes do telhado partido.
function olaria(F,padaria){
 const tijolo=(x,z,t,n,h)=>{
   F.em(x,0,z,0,t);
   const passo=.564;
   for(let i=0;i<n;i++){
     const X=(i+.5-n/2)*passo,H=h[i%h.length];
     for(let j=0;j<H;j++){
       const c=(i+3*j+(padaria?1:0))%7;
       const cor=!j?basalto:j===H-1?'ca9881':['b18670','d9c5a9','ad8b7b','974d44','b66f4b','e1bea0','a89185'][c];
       bloco(F,cor,X+(j%2?.071:0),.164+j*.316,0,.552,.312,.456+.015*cos(1.23*i));
     }
   }
   F.sai();
 };
 tijolo(-3.566,-.343,PI/2,8,padaria?[1,2,3,4,3,4,4,5]:[3,3,4,4,3,2,3,4]);
 tijolo(0,-2.329,0,11,[4,3,2,3,2,1,2,3,2,4,4]);
 tijolo(3.643,-.132,PI/2,8,[2,3,1,2,3,4,3,4]);
 tijolo(-2.073,2.165,0,6,padaria?[2,1,1,1,1,2]:[1,1,2,3,3,2]);
 tijolo(2.894,2.394,0,3,[1,3,2]);
 for(const d of D){
   const x=.812+d*1.016;
   bloco(F,madeira,x,1.176,1.828,.244,2.351,.297);
   bloco(F,'70463b',x,1.909,1.909,.276,.24,.173);
   bloco(F,ferro,x,.38,1.834,.257,.143,.336);
   bloco(F,cobre,x,1.924,2.021,.139,.092,.061);
 }
 bloco(F,pinho,.821,2.479,1.811,2.736,.274,.367);
 bloco(F,ferro,1.962,2.481,1.824,.213,.302,.377);
 if(padaria){
    F.em(-1.798,0,-.544);
    F.cor(ocre).lofa([[-.031,1.332],[.72,1.276],[1.597,.876],[1.856,.651]],8);
    F.cor('6e3e34').lofa([[.419,1.332],[.556,1.34]],8);
    bloco(F,barro,0,2.339,-.075,.774,1.038,.691);
    bloco(F,'926949',0,2.857,-.073,.887,.211,.782);
    arco(F,0,0,1.274,.557,.474,.235,.346,cal,7);
    bloco(F,breu,0,.385,1.341,1.141,.775,.112);
    F.em(0,.464,1.365,PI*.5);
    F.cor(breu).lofa([[-.049,.541],[.048,.547]],10);
    F.sai().sai();
    // O beiral descansa no batente alto e na extremidade da empena quebrada.
    const A=[1.778,2.564,1.744],B=[3.646,1.133,1.744];
    for(const d of [1.744,.493]){
      bloco(F,madeira,3.636,.558,d,.187,1.116,.185);
      pau(F,madeira,[A[0],A[1],d],[B[0],B[1],d],.136,5);
    }
    bloco(F,madeira,1.779,1.26,.493,.162,2.52,.231);
    F.em(2.743,1.852,1.21,0,0,-.644);
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)if(i+j<8){
       bloco(F,[telha,barro,'c85a34'][(i+j)%3],(i-2.5)*.444,.126,(j-1.5)*.497,.436,.107,.486);
    }
    F.sai();
 }else{
    F.em(-1.415,.438,-.211,0,.384);
    F.cor(pedra).lofa([[-.446,1.23],[.013,1.166],[.113,1.187]],10);
    F.cor('948576').lofa([[.11,1.278],[.32,1.247]],10);
    F.cor(madeira).lofa([[.288,.235],[1.422,.199]],6);
    bloco(F,pinho,0,1.122,0,3.77,.196,.233);
    F.sai();
    F.em(2.341,.846,-1.492,0,.253,-.433);
    bloco(F,madeira,0,0,0,3.488,.235,.291);F.sai();
    bloco(F,madeira,1.174,.719,-1.198,.231,1.441,.237);
    bloco(F,madeira,3.429,.18,-1.744,.192,.36,.211);
 }
 for(let i=0;i<4;i++){
    const x=-2.39+i*.772;
    pedraSolta(F,x,2.586,.219+.116*sin(i),.39,i%2?barro:cal);
 }
}
function migalhas(F,p){
 const w=p.w/2,d=p.d/2;
 for(const v of D){
   const n=ceil(p.w*.369);
   for(let j=0;j<n;j++){
     const x=mist(2.342,w-.313,(j+.58)/n)*v,r=.41+.143*cos(j*1.46+v*1.22);
     F.em(x,-.128,d+.122+.267*cos(j*2.608),0,j*1.33);
     F.cor(j%3?'95857d':'ac8f80').lofa([[-1.47,r*.897],[.026,r],[r*.517,r*.662],[r*.711,r*.337]],6);
     F.sai();
   }
 }
}

// Terra corrida da soleira aos pontos enterrados. Os taludes sobem sobre as
// quinas da alvenaria e continuam até a pedra do cordão, junto ao caminho.
function poeira(cen,F,p){
 const h=p.w/2,d=p.d/2;
 for(const v of D){
   const len=p.k==='capela'?1.855:0;
   const n=12;
   let ant;
   for(let j=0;j<=n;j++){
     const u=j/n,x=v*mist(len,h,u),a=sin(j*2.26+(j?v:0)),q=cos(1.334*j);
     const b=suave(.17,.92,u);
     const r=1.17+.49*a;
     const c=cen.P.corr[0];
     const y=p.k==='capela'?cota(c,p.u+p.v*x)-p.y-.263:-.365;
     const e=p.k==='capela'?2.611:1.777;
     const ida=[
       [x,-.071,d-.714*b-.058],[x,.139*b+.044*a,d-.086*b],
       [x+.161*v*b,.229*b+.071*q,d+.382+.113*a],
       [x+.33*v*b,mist(y,.036+.108*a,.771),d+r+.473],
       [x+.494*v*b,y,d+e],[x+.521*v*b,y-1.321,d+e+.022]
     ];
     if(p.k!=='capela')ida[3][2]=d+1.155+.267*q;
     if(ant)for(let k=0;k<ida.length-1;k++){
        const face=[ant[k],ant[k+1],ida[k+1],ida[k]];
        F.cor(k===4?'726465':k===1?'a89384':k%2?'9c887f':'917e77').quad(...(v>0?face:face.reverse()));
     }
     if(j===0&&len>0||j===n)for(let k=0;k<ida.length-1;k++)dobra(F,'857678',ida[k],ida[k+1],4.21);
     ant=ida;
   }
   for(let i=0;i<7;i++){
     const z=d-.591-i*(p.d-1.18)/6,r=.723+.158*sin(i*4.12+v);
     F.em(v*(h-.219+.138*cos(i*1.89)),-.044,z,0,i+v);
     F.cor(i%3?'93817c':'a08d82').lofa([[-1.81,r],[-.086,r*.918],[.078+.144*sin(i*2.887),r*.466]],6);
     F.sai();
   }
 }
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
function ronda(F,capuz=false){
 const couro='623e36',c=capuz?'696678':vinho;
 for(const v of D){
   F.em(.178*v,0,capuz?.055*v:0);
   bloco(F,breu,0,.107,.048,.231,.214,.38);
   F.cor(couro).lofa([[.179,.124],[.52,.132],[.606,.107]],7);
   F.cor(ferro).lofa([[.534,.124],[.946,.17]],7);
   bloco(F,cobre,0,.425,.109,.22,.068,.03);
   F.sai();
 }
 F.cor(c).lofa([[.337,.48,.234,0,-.269],[1.271,.407,.193,0,-.176],[1.628,.283,.132,0,-.139]],9);
 F.cor(capuz?'474554':aco,.23).lofa([[.752,.364,.24],[.968,.313,.226],[1.284,.396,.262],[1.504,.369,.209],[1.569,.15,.136]],8);
 F.cor(couro).lofa([[.911,.342,.258],[1.052,.342,.261]],8);
 bloco(F,bronze,0,.989,.249,.18,.108,.062);
 for(const v of D){
   F.em(v*.363,1.404,.01);
   F.cor(capuz?c:ferro,.2).lofa([[-.114,.198],[.093,.186],[.142,.08]],7);
   F.cor(capuz?cal:bronze).lofa([[-.121,.206],[-.053,.21]],7);
   F.sai();
 }
 F.em(0,0,0,0,capuz?0:1.36);
 F.cor(capuz?'73707b':ferro,.3).lofa([[1.477,.23,.229],[1.592,.292,.31],[1.902,.287,.29],[2.088,.172,.183],[2.142,.029,.053]],8);
 bloco(F,capuz?breu:'d88758',0,1.748,.22,.371,.382,.209,capuz?0:.218);
 if(!capuz){
    bloco(F,'4d3337',0,1.604,.322,.33,.13,.067);
    for(const v of D)bloco(F,breu,v*.103,1.793,.33,.057,.032,.021);
    F.cor(aco,.37).lofa([[1.887,.351,.396],[1.973,.316,.347],[2.039,.249,.254]],9);
    F.cor(bronze,.37).lofa([[1.93,.359,.399],[1.991,.348,.362]],9);
    F.cor(vinho).curva([[0,2.102,0],[0,2.209,-.089],[0,2.183,-.313],[0,2.026,-.44]],[.067,.099,.087,.011],6);
 }else{
    F.cor('7d7780').lofa([[1.88,.327,.354],[2.097,.211,.27],[2.175,.089,.119,0,-.089]],8);
    F.cor('d7ccb0').curva([[-.473,1.457,0],[-.266,1.215,.253],[-.113,.987,.27]],.034,6);
 }
 F.sai();
}
function braco(F,ombro,cotovelo,mao){
 F.cor('5e4950').curva([ombro,cotovelo],[.132,.107],7);
 F.cor('78554a').curva([cotovelo,mao],[.119,.073],7);
 volume(F,'623b31',...mao,.102,.114,.117);
}
function saidaAgramar(cen,F,p){
 vigias(cen,F,p);
 const {x,y,z}=p.bento;
 const rot=-2.21;
 F.em(x,y,z,0,rot);ronda(F);
 // De perfil para o muro. O ombro esquerdo aponta para o freio, o rosto para a estrada.
 F.sai();
 const globo=new T.PointLight(0xffc179,3.41,5.5,1.41);
 globo.position.set(2.33,2.293,6.081).applyMatrix4(F.M);cen.g.add(globo);
 const raiz=new T.Group();raiz.applyMatrix4(F.M);cen.g.add(raiz);
 const mov=p.montarMovel(raiz),pega=p.trava;
 const ombro=u=>[x+u*cos(rot)+.036*sin(rot),1.366,z+.036*cos(rot)-u*sin(rot)];
 const A=ombro(-.349),E=[x+.183,1.146,z-.602],B=[pega.x,pega.y,pega.z+.087];
 const base=ombro(.349),gesto=new Forma(221);
 braco(gesto,[0,0,0],[-.274,-.24,.118],[-.56,-.327,.379]);
 const guarda=new T.Mesh(gesto.geo(),cen.materialFundo);
 guarda.position.set(...base);guarda.castShadow=true;raiz.add(guarda);
 const br=new Forma(173);braco(br,A,E,B);
 const mao=new T.Mesh(br.geo(),cen.materialFundo);mao.castShadow=true;raiz.add(mao);

 // A grade fecha uma vez, sem mexer na câmera nem impedir a saída.
 cen.aceite={mov,raiz,mao,palma:B,inicio:2.62,duracao:1.689};
 cen.aceite.aplicar=t=>{
    const g=cen.aceite,q=1-suave(g.inicio,g.inicio+g.duracao,t);
    guarda.rotation.z=-.723*suave(.49,1.47,t)*(1-suave(2.48,3.41,t));
    mov.atualizar(q);cen.sinais.grade=q;
 };
 cen.aceite.aplicar(0);
}
function vigiaCapela(cen,F,p){
 const {x,y,z}=p.manto,vela=p.vela;
 F.em(x,y,z,0,2.014);ronda(F,true);
 braco(F,[-.361,1.343,.036],[-.469,1.157,.232],[-.251,1.238,.44]);
 braco(F,[.361,1.343,.036],[.472,1.131,.242],[.233,1.242,.44]);
 F.em(0,1.263,.461,.741);
 bloco(F,madeira,0,0,0,.574,.083,.423);
 bloco(F,'f5e1b4',0,.055,0,.533,.05,.407);
 bloco(F,ocre,0,.086,0,.018,.016,.412);
 for(let i=0;i<4;i++)for(const d of D)bloco(F,'806a62',.133*d,.087,.103-.071*i,.181,.009,.023);
 F.sai().sai();
 const globo=new T.PointLight(0xffb54d,3.66,3.25,1.59);
 globo.position.set(vela.x,vela.y+.427,vela.z).applyMatrix4(F.M);cen.g.add(globo);
 F.em(vela.x,vela.y,vela.z);
 F.cor(cobre).lofa([[0,.151],[.058,.165]],8);
 F.cor('afa198').lofa([[.057,.083],[.29,.074]],7);
 F.cor('ffc542',0,3.54).lofa([[.287,.031],[.367,.067],[.522,.003,.003,.028]],7);
 F.sai();
}
// II · A corrente antiga talhou um fundo de sedimento e terraços de argila.
// O degrau negro está no veio da parede. Abaixo dele fica o leito frio.
function orilha(x,z,d,y,s,r,l){
 const frente=d+suave(3.71,11,d)*(1.63*sin(z*.207+x*.079)+.96*l);
 const v=suave(3.46,6.7,frente),u=suave(6.67,9.33,frente),f=suave(10.67,15.31,frente),k=suave(18.34,26.52,frente);
 return y-.13+v*(1.369+.716*s+.174*l)+u*(7.22+1.071*r+.813*l)+f*(6.227+3.37*r+1.59*s)+k*(13.62+5.387*s+3.44*l+2.571*r);
}
// Cada vértice da curva mineral é compartilhado pelas duas faixas adjacentes.
// A fratura serpenteia na direção média do antigo ribeirão.
function estrato(F,A,B,C){
 const V=[A,B,C],k=(A[4]*1.72+B[5]+C[4]*1.37);
 const index=i=>lim(floor(1.46+i*.501),0,2);
 const cores=[['76544e','88604e','956648'][index(k)],'b07853','332735','221f2e','574050','93614c','b98659','d09d71','9e6951','81534b','c99165','e2b986','b08062'];
 const cortes=[.521,1.49,2.26,3.84,4.56,6.55,7.12,7.44,10.738,13.72,15.27,16.08,1e4];
 let ini=1e5,fim=-1e5;
 for(const q of V){
   if(q[6]===undefined)q[6]=q[1]+.78*sin(q[0]*.096+q[2]*.067)+.52*cos(q[2]*.174)+.098*q[5]-.738;
   ini=min(ini,q[6]);fim=max(fim,q[6]);
 }
 const telar=(P,i)=>{
    F.cor(cores[i]);for(let j=2;j<P.length;j++)F.tri(P[0],P[j-1],P[j]);
 };
 let face=V;
 for(let i=0;i<cortes.length;i++){
   const h=cortes[i];
   if(h<ini)continue;
   if(fim<=h){telar(face,i);break;}
   const baixo=[],alto=[];
   for(let j=0;j<face.length;j++){
     const a=face[j],b=face[(j+1)%face.length],u=a[6]<=h,v=b[6]<=h;
     (u?baixo:alto).push(a);
     if(u===v)continue;
     const t=(h-a[6])/(b[6]-a[6]),q=[mist(a[0],b[0],t),mist(a[1],b[1],t),mist(a[2],b[2],t),0,0,0,h];
     baixo.push(q);alto.push(q);
   }
   telar(baixo,i);face=alto;
 }
}
function lasca(F,x,z,w,d,h,c,inclina=0){
 F.em(x,0,z);
 F.cor(c).lofa([[-.193,w,d],[h*.287,w,d],[h*.726,w*.861,d*.884,inclina*.6],[h,w*.542,d*.81,inclina]],6);
 F.cor('c3a180').lofa([[h-.006,w*.561,d*.813,inclina],[h+.079,w*.481,d*.747,inclina]],6,{t0:0});
 F.sai();
}
function parelha(F,v){
 F.em(0,0,0,0,v*.128);
 lasca(F,0,-.436,.26,.323,.986,'917261',.019);
 F.em(0,0,.382,0,0,.035);
 lasca(F,0,0,.249,.352,.78,'705861',-.026);
 F.sai().sai();
}
function lascas(F,p,r,j){
 const v=j%2?-1:1;
 if(p.t==='coluna'){
    lasca(F,0,0,.493,.47,.99+.521*(j%3),'674e50',.121*v);
    F.cor('1e1c2b').lofa([[.397,.51,.488,.021*v],[.559,.498,.514,.047*v]],6);
    return;
 }
 if(p.t==='suporte'){
    lasca(F,-r*.441,0,r*.413,r*.551,1.052,'776366',r*.193);
    lasca(F,r*.452,.09,r*.378,r*.539,.796,'a37858',-r*.26);
    return;
 }
 lasca(F,0,0,r*.937,r*.723,.636+.071*cos(j),'925c4c',r*.069*v);
 lasca(F,r*.521,r*.461,r*.46,r*.372,.309,'623e41',0);
}
// Rebatimento da argila nas traves, nos patins e no lacre. A luz parou
// dois palmos depois da segunda escora e o último cotovelo é escuro.
function luzVelino(F,p,inicio){
 const c=cos(p.t),s=sin(p.t);
 for(let i=inicio;i<F.a.length;i+=4){
   const k=i*.75,x=F.p[k]-p.x,y=F.p[k+1]-p.y,z=F.p[k+2]-p.z;
   const u=c*x-s*z,v=c*z+s*x;
   const patins=1-suave(1.7,4.6,hypot(u+5.805,y-.96,v-4.816));
   const teto=1-suave(2.3,6.87,hypot(u-1,y-1.96,v+.993));
   F.a[i+2]+=.56*patins+.31*teto;
 }
}
function corteVelino(cen,F,p){
 const perfil=p.ancoras.perfil,{dx,af}=p.banco;
 // O topo continua o perfil de 24 cortes da oficina. A última faixa
 // mergulha na vertente sem fazer um segundo teto no cotovelo.
 const tramos=[0,.17,.386,.597,.839,1];
 const cores=['9a735e','53404a','ad7455','d1a274','ab7558'];
 const alturas=[0,1.41,4.63,8.774,9.141,9.382];
 const topo=(i,j)=>{
    const q=perfil[i],t=tramos[j],x=q.x*(1+dx*t/10.6),z=-7.4-af*t;
    return [x,q.y+alturas[j]*min(1,af/6.2)*(1+.237*sin(i*1.16)+.134*cos(j*.821+i*.419)),z];
 };
 for(let i=1;i<perfil.length;i++){
   for(let j=1;j<tramos.length;j++)F.cor(cores[j-1]).quad(topo(i-1,j-1),topo(i,j-1),topo(i,j),topo(i-1,j));
   dobra(F,'68484a',topo(i-1,5),topo(i,5),35);
 }
 const camadas=[0,.428,1.05,1.53,2.374,2.986,3.287,4.49,5.05];
 const tons=['796a63','978a7d','897267','262335','181923','493951','262335','55505e','92604d','aa785a','bd8b67','966650'];
 for(const v of D){
    const i=v<0?0:perfil.length-1,lado=v<0?p.ancoras.oeste:p.ancoras.leste;
    let anterior;
    for(let j=0;j<tramos.length;j++){
       const t=tramos[j],A=topo(i,j),x=A[0],z=2.07-t*5.54;
       const y=lado.alto+t*(2.646+1.742*cos(j*2.636));
       const arista=camadas.concat([5.05+(y-5.05)*.383,y]).map((u,k)=>{
         const l=k===0||k>=camadas.length?0:.131*t*sin(j*3.44+k*.81);
         return [x,u+l,z+l];
       });
       if(anterior){
          for(let k=1;k<arista.length;k++){
            const face=[anterior[k-1],arista[k-1],arista[k],anterior[k]];
            F.cor(tons[k-1]).quad(...(v>0?face:face.reverse()));
          }
          const face=[anterior.at(-1),arista.at(-1),A,topo(i,j-1)];
          F.cor(j%2?'986d55':'b38564').quad(...(v>0?face:face.reverse()));
       }
       if(j===tramos.length-1){
          const face=[arista[0],A.slice(),A,arista.at(-1)];face[1][1]=-1;
          F.cor('6b4e4b').quad(...(v>0?face:face.reverse()));
       }
       anterior=arista;
    }
    const base=(x,z)=>[x,0,z];
    const apoio=[base(v*10.6,2.07),base(v*10.6,7.4),base(v*(10.6+dx),5.47),base(v*(10.6+dx),-3.47)];
    for(let j=1;j<3;j++)dobra(F,'674444',apoio[j],apoio[j+1],16);
    F.cor('806052').quad(...(v>0?apoio:apoio.reverse()));
    for(let j=0;j<5;j++){
       const x=v*(10.6+dx*(j+.423)/5),z=3.73-j*.731;
       F.em(x,-.286,z);
       F.cor(['644344','b9815a','815244'][j%3]).lofa([[-3,.34*dx,.836],[.451,.267*dx,1.092],[.74+.3*sin(j),.184*dx,.67]],7);
       F.sai();
    }
 }
 const globo=new T.PointLight(0x93dbed,11.7,8.7,1.515);
 globo.position.set(.937,2.421,-2.072).applyMatrix4(F.M);cen.g.add(globo);
 const fundo=p.recuo+7.4;
 for(const v of D){
   const N=10;
   // O barranco acompanha o silte, deixa a soleira e a estrada livres.
   const face=(j,d)=>{
     const x=v*(1.82+8.78*j/N),z=mist(7.4,fundo-.432,d);
     const alt=cota(cen.P.corr[p.i],p.u+p.v*x)-p.y;
     return [x,mist(-.014,alt-.147-.228*sin(j*.867+v)*sin(j*.867+v),d)+.126*sin(d*3.1416)*sin(j*2.11+v),z];
   };
   for(let j=1;j<=N;j++){
     const a=face(j-1,0),b=face(j-1,.461),c=face(j-1,1),d=face(j,0),e=face(j,.461),g=face(j,1);
     F.cor(j%3?'94634e':'906150').quad(...(v>0?[a,b,e,d]:[d,e,b,a]));
     F.cor(j%4?'815041':'715047').quad(...(v>0?[b,c,g,e]:[e,g,c,b]));
     if(j===1)for(const [l,r] of [[a,b],[b,c]])dobra(F,'644345',l,r,2.14);
     if(j===N)for(const [l,r] of [[d,e],[e,g]])dobra(F,'644345',l,r,2.14);
     dobra(F,'644345',c,g,2.1);
   }
 }
 cen.sinais.trilho={bitola:p.leito.bitola,curva:p.leito.sulcos,perfil:perfil.length};
}
function rastos(cen,F,p,base,d){
 // As marcas mais gastas são as de quem chegou. As fundas continuam até a carga.
 const n=9;
 for(const v of D){
    const x=v*p.leito.bitola*.5;
    const pos=(i,w)=>{
       const z=mist(7.4,d,i/n),q=base(x+w,z);
       q[1]+=.014;return q;
    };
    for(let i=0;i<n;i++){
      const w=.064+.007*sin(i*4.714);
      F.cor(i%3?'4e3b3b':'503c3d').quad(pos(i,-w),pos(i+1,-w),pos(i+1,w),pos(i,w));
    }
 }
}
function arvina(cen,F,p){
 if(p.k==='tunel'){corteVelino(cen,F,p);return;}
 const q=p.k==='pedras'||p.k==='desvio';
 // Lâminas quebradas do leito antigo recuam juntas em três degraus.
 for(let i=-3;i<=3;i++){
   const h=1.861+1.128*sin(i*1.437+p.id*.914);
   F.em(i*1.881,0,-2.476+.319*sin(i*2.8),0,i*.081);
   F.cor('874f41').lofa([[-.035,1.173,1.775],[1.228,1.076,1.567]],7,{t1:0});
   F.cor('281f2c').lofa([[1.228,1.076,1.567],[1.653+h*.417,1.124,1.432,-.143]],7,{t0:0,t1:0});
   F.cor('734c47').lofa([[1.653+h*.417,1.124,1.432,-.143],[2.481+h,.938,1.324,-.21]],7,{t0:0,t1:0});
   F.cor('b78963').lofa([[2.481+h,.938,1.324,-.21],[2.553+h,.943,1.367,-.241]],7,{t0:0});
   F.sai();
 }
 if(q){
    for(const v of D)lasca(F,v*.763,2.63,.664,.584,1.33+.235*v,'806158',-.344*v);
 }else if(p.k==='cais'){
    for(let i=0;i<3;i++){
       bloco(F,madeira,-3.31+i*1.617,.548,2.368,1.497,1.096,1.372);
       for(const l of D)bloco(F,ferro,-3.31+i*1.617+l*.481,.553,2.368,.126,1.148,1.416);
       bloco(F,bronze,-3.31+i*1.617,.713,3.083,.289,.233,.086);
    }
    for(const d of D)bloco(F,madeira,3.34+d*.569,.127,1.934,.128,.254,4.144);
    for(let i=0;i<4;i++)bloco(F,pinho,3.34,.332,.374+i*1.038,1.749,.198,.266);
 }else {
    for(let j=0;j<11;j++){
      const t=j/10;
      F.em(-5.258+t*10.516,-.117,.712+2.113*sin(t*2.858),0,t*3.468);
      lasca(F,0,0,.834,.642,.256+.882*(1-t),j%2?'794847':'bf9168',.181);F.sai();
    }
 }
}
function garganta(cen,F){
 const P=cen.P,T=cen.terreno;
 for(const [i,c] of P.corr.entries()){
   for(const v of D)for(let j=0;j<43;j++){
     if(!i&&v===1)continue;
     const r=(j+.5)/43;
     const u=mist(c.sa+2,c.sb-2,r),l=v*(c.meia+.983+1.351*sin(i*.527+j*2.34)**2);
     const [x,z]=centro(c,u,l);
     if(T.livre(x,z)<.832||cen.lotes.some(p=>{const [X,Z]=noMonte(p,x,z);return abs(X)<p.w*.5+1.16&&abs(Z)<p.d*.5+2.661;}))continue;
     const h=T.em(x,z),w=.26+.251*cos(i*1.37+j*.73)**2;
     const cor=['c3ab95','b39487','aa7f59','ddbe92','d1c1a3','907a6e'][j%6];
     F.em(x,h-.032,z,0,yaw(c)+.38*sin(j*2.71));
     F.cor(cor).lofa([[-1.372,w*.61,w*.771],[-.013,w,w*1.41],[w*.411,w*.87,w*1.22],[w*.6,w*.523,w*.632]],7);
     F.sai();
   }
   for(const v of D)for(let j=0;j<25;j++){
     const r=(j+.5)/25,l=c.meia+1.96+.723*sin(j*.551+v*i),u=mist(c.sa,c.sb,r);
     const [x,z]=centro(c,u,v*l);
     if(T.livre(x,z)<1.01)continue;
     if(cen.lotes.some(p=>{const [X,Z]=noMonte(p,x,z);return abs(X)<p.w*.5+.58&&abs(Z)<p.d*.5+2.939;}))continue;
     const H=T.em(x,z);
     F.em(x,H,z,0,yaw(c)+.624*sin(j*.327));
     const w=.542+.164*sin(j);
     F.cor(j%3?'91604e':'a68572').lofa([[-1.692,w,.791],[.217,w,.673],[.386+.281*cos(j*.547),.381,.439]],6);
     F.sai();
   }
 }
}
// III · Campos do Último Estandarte. A linha do espigão corre a leste,
// em frente à vereda. A última visão é o telhado preso no barro.
const ferrugem='a64e32',zinabre='66716c',cascalho='8e5840',cobreVelho='b87941';
function campo(cen,x,z,d,y,s,r,l){
 const b=cen.P.bacia,p=b.cortejo,g=b.almira;
 const dist=suave(2.88,14,d);
 const nivel=.526+suave(83,171,-z)*5.11;
 const onda=.606*s+1.604*r+.157*l+.514*cos(x*.092-z*.256);
 let h=mist(y-.127,nivel-.367+onda,dist);
 // As alas de terra batida deixam o meio da planície vazio atrás da foice.
 const f=cen.P.salas[4],m=cen.P.salas[3],dir=f.cx>m.cx?1:-1;
 const flanco=(x-f.cx)*dir,afasta=abs(z-f.cz);
 const encosta=suave(27.88,36.747,flanco)*(1-suave(54,72,flanco))*suave(5.42,13.24,afasta)*(1-suave(36,51,afasta));
 h=mist(h,f.y+.389+suave(10.41,32.37,afasta)*2.883+.381*s+.261*l+.071*(flanco-35.3),encosta);
 const crista=max(abs(x-p.x)-4.56,abs(z-p.z)-18.14);
 h=mist(h,p.y,1-suave(0,9.83,crista));
 const [u,v]=noMonte(g,x,z);
 const barro=max(abs(u)-16.031,abs(v)-9.284);
 const margem=g.y+sin(u*.437+v*.09)*1.137+cos(u*.137-v*.355)*.882+1.73*suave(11.017,16.82,abs(u));
 return mist(h,margem,1-suave(0,13.81,barro));
}
function broquel(F,v,fino=false){
 const t=.137*v;
 F.em(0,.021,.014,t,0,-.103*v);
 const C=v>0?'693c3b':'6d5350';
 const esc=[[-.47,.356],[-.443,-.106],[-.363,-.36],[-.016,-.692],[.303,-.522],[.436,-.181],[.461,.488],[.129,.523],[.027,.384],[-.117,.437]];
 const molde=k=>esc.map(([x,y])=>[x*k,y*k]);
 entalhe(F,cobreVelho,0,0,-.067,esc,1,.144);
 entalhe(F,C,0,0,.075,molde(.89),1,.059);
 F.em(0,-.026,.141,-PI*.5);
 F.cor(zinabre,.2).lofa([[-.035,.172],[.039,.192],[.106,.126],[.139,.042]],7);
 F.sai();
 if(!fino){
   for(const d of D){
      bloco(F,'c18e55',d*.211,.099,.138,.051,.368,.034);
      bloco(F,'e1af72',d*.218,.238,.141,.131,.041,.042);
   }
 }
 F.sai();
}
function escudo(F,v){
 F.em(0,.44,.024,.074,.741*v,.178*v,.853);broquel(F,v,true);F.sai();
}
function elmo(F,c){
 F.cor(c,.194).lofa([[-.126,.321,.368],[.071,.353,.382],[.262,.278,.303],[.351,.112,.148]],7);
 F.cor('977144',.217).lofa([[.042,.378,.421],[.137,.365,.412]],7);
 bloco(F,'38303a',0,-.038,.328,.493,.143,.079);
 bloco(F,cobreVelho,0,-.079,.384,.087,.329,.079);
}
function arma(F,h,metade=false){
 const d=h*(metade?.423:.773);
 F.cor('754d3c').lofa([[-.286,.073],[h,.063]],6);
 F.cor(ferro,.12).lofa([[d-.03,.084],[d+.235,.088]],6);
 if(metade)return;
 entalhe(F,'8b7970',0,h-.167,-.037,[[-.144,0],[.146,0],[.073,.304],[.012,.694],[-.103,.326]],1,.073);
 bloco(F,cobreVelho,0,h-.114,0,.353,.124,.131);
}
function espada(F,h){
 F.em(0,0,0,0,0,0,[1,h/1.787,1]);
 entalhe(F,'79443b',0,0,-.037,[[-.116,-.281],[.102,-.27],[.109,1.227],[-.127,1.231]],1,.072);
 bloco(F,'b9683e',0,1.223,0,.658,.112,.134);
 bloco(F,madeira,0,1.43,0,.106,.474,.117);
 bloco(F,cobreVelho,0,1.711,0,.193,.162,.177);
 F.sai();
}
function traves(F,l,r){
 const x=mist(l,r,.538);
 F.em(x,.024,.323,0,.234,.268,.683);
 espada(F,1.447);F.sai();
 F.em(x+.32,.079,.411,.043,.786,0,.912);
 elmo(F,zinabre);F.sai();
}
function episodio(F,p,r,j){
 const v=j%2?1:-1;
 if(p.t==='coluna'){
   F.cor('5a413a').lofa([[-.051,r],[.248,r*.8],[.48,r*.52]],6);
   F.em(v*.117,.157,-.064,0,v*.65,v*.117);
   espada(F,1.419+.483*cos(j*.731));F.sai();
   F.em(-v*.14,.338,.101,.349,-v*.537,v*.243,.699);
   broquel(F,v,true);F.sai();
 }else {
   F.cor(j%2?'904e3e':'a7684b').lofa([[-.082,r*.92,r*.86],[.253,r*.875,r*.824],[.527,r*.399,r*.47]],6);
   if(j%3){
      F.em(0,.397,.013,.287*v,.77,.617*v);elmo(F,j%2?'895f44':zinabre);F.sai();
   }else {
      F.em(.081,.182,.044,.643*v,-1.14,v*.632,.823);broquel(F,v,true);F.sai();
   }
 }
}
// Cada faixa alcança uma ponta desigual. O lado de cima costura a travessa.
// O vento é o mesmo nos três registros da velha fileira.
const barras=[
 [1,.841,.812,.861,.332,.623,.709,.512,.354,.724,.613,.285,.431,.271],
 [.557,.613,.331,.628,.895,.917,.887,.524,.317,.722,.864,1,.519,.447],
 [.834,.781,1,.328,.558,.468,.621,.613,.739,.467,.339,.46,.486,.308],
 [.389,.578,.632,.841,.869,.628,.347,.459,.366,.658,1,.903,.662,.503],
 [.482,.417,.581,.356,.707,.933,.614,.709,1,.773,.368,.472,.724,.532],
 [.976,1,.884,.534,.381,.795,.706,.628,.581,.413,.523,.389,.472,.327],
 [.293,.511,.405,.668,.613,.329,.812,.863,.417,.634,.838,.88,1,.624],
 [.932,.874,.473,.662,.744,.311,.415,.699,.767,.933,1,.436,.574,.417],
 [.447,.624,.746,.659,.388,.782,1,.874,.591,.374,.688,.881,.49,.573],
 [.693,.327,.487,.562,.633,.667,.394,.606,.341,.446,.704,.867,.917,1],
 [.482,.509,.36,.626,.763,.674,.579,.48,.381,.846,.78,1,.667,.503],
 [.952,.571,.641,1,.792,.864,.816,.721,.294,.44,.506,.466,.317,.571],
 [.668,.798,.469,.621,.413,.301,.437,.616,.578,.775,1,.831,.71,.447]
];
function farrapo(F,w,h,c,acabamento,v=1,barra=0){
 const n=13;
 const p=(i,j)=>{
   const u=i/n,t=j/5;
   const rasgo=barras[barra][i];
   const a=t<.6?t*.414:mist(.2484,rasgo,(t-.6)/.4);
   return [v*(w*(u-.5)-.327*a-.24*a*a),-a*h,.266*a*(sin(8*u-3.13*t)+.4*sin(12*u+.813))];
 };
 for(let i=0;i<n;i++)for(let j=0;j<5;j++){
    const cor=j===0||i===0||i===n-1?acabamento:c;
    const face=[p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)];
    F.cor(cor).quad(...face);F.quad(...face.reverse());
 }
}
function estandarte(F,h,v){
 const w=h*.53;
 F.em(0,0,0,0,0,v*.237);
 F.cor('4e2f2c').lofa([[-.541,.132],[.543,.127],[h,.072]],7);
 F.cor(cobreVelho,.26).lofa([[h-.443,.087],[h-.271,.112],[h+.052,.118],[h+.353,.028]],7);
 pau(F,madeira,[-w*.536,h-.512,.061],[w*.536,h-.512,.061],.082);
 for(const d of D)pino(F,h,w,d);
 F.em(0,h-.542,.105);farrapo(F,w,h*.686,v>0?'6b4040':'754135','b3783d',-v);F.sai().sai();
}
function pino(F,h,w,d){
 F.em(d*w*.529,h-.512,.061,0,0,d*.117);
 F.cor('c18b54').lofa([[-.113,.109],[.122,.098]],6);F.sai();
}
function hostes(F,i,curta=false){
 const v=i%2?-1:1;
 F.cor('734439').lofa([[-1.31,1.267,.807],[-.154,1.343,.716],[.216,1.093,.542],[.383,.552,.467]],7);
 F.em(-.28,.019,.106,0,-.213,v*.398,.876);broquel(F,v,curta);F.sai();
 F.em(.578,.205,.336,.202,.346*v,.144*v,.813);elmo(F,i%3?'885943':zinabre);F.sai();
 F.em(v*.343,.218,-.258,.144,v*.184,v*.309);
 if(i%3===0)arma(F,1.034+(i%4)*.33,curta);else espada(F,1.763);
 F.sai();
 if(!curta){
   F.em(-.713,.083,.119,-.083,.711,-.761);
   espada(F,1.744);F.sai();
   F.em(.087,.191,-.167,.351,-.479,v*.756,.76);
   elmo(F,'7b5041');F.sai();
 }
}
function vigilia(cen,F,p){
 if(p.k==='vigilia'){
   // O monte tem o dorso mais alto a favor do vento. A janela da direita
   // permanece aberta e o primeiro bordo termina antes da guarda da via.
   for(const v of D){
     const h=p.w/2,d=p.d/2;
     const c=(x,z,y)=>[x*v,y,z];
     let ant;
     for(let j=0;j<=11;j++){
       const u=j/11,x=mist(1.533,h,u),a=sin(2.386*j+v),q=cos(1.74*j+v);
       const l=suave(.137,.87,u);
       const fila=[c(x,d-.113-l*(.86+.36*q),-.059),c(x,d-.09*l,.044+.192*l+.049*a),
         c(x+l*.151,d+.319+.071*q,.136+.17*l+.094*q),
         c(x+l*.373,d+1.073+.26*q,-.056+.116*a),c(x+l*.415,d+1.412,-1.423)];
       if(ant)for(let k=1;k<5;k++){
         const face=[ant[k-1],ant[k],fila[k],fila[k-1]];
         F.cor(k===2?'ac6748':k===3?'9d5a48':'84453e').quad(...(v>0?face:face.reverse()));
       }
       if(!j||j===11)for(let k=1;k<5;k++)dobra(F,'915144',fila[k-1],fila[k],1.437);
       ant=fila;
     }
     for(let i=0;i<10;i++){
       const z=d-.281-i*(p.d-.59)/9;
       F.em(v*(h-.117+.24*sin(i*1.4)),-.149,z,0,i);
       F.cor(i%4?'935841':'a3664f').lofa([[-1.027,.818],[.089,.973],[.247+.191*cos(i*2.356),.638]],6);
       F.sai();
     }
   }
   const globo=new T.PointLight(0xffda9c,6.4,5.1,1.51);
   globo.position.set(1.24,2.131,4.677).applyMatrix4(F.M);cen.g.add(globo);
   const {x,y,z}=p.sineta;
   F.em(x,y,z);
   F.cor(cobreVelho,.21).lofa([[0,.139],[.048,.139],[.077,.109],[.22,.072],[.227,.041]],8);
   F.cor(ferro).lofa([[.217,.038],[.41,.041]],6);
   F.cor('ab9373').curva([[0,.361,0],[.061,.422,0],[0,.413,.118],[-.019,.23,.123],[.018,.113,.157]],.018,5);
   F.sai();return;
 }
 const v=p.id%2===1?1:-1;
 for(let j=0;j<4;j++){
   const x=(j-1.5)*3.434;
   F.em(x,.015,.334+.529*cos(p.id+j),0,.143*v);
   hostes(F,j+p.id);F.sai();
 }
 F.em(v*3.144,.02,-2.98,0,-.037);
 estandarte(F,5.673,v);F.sai();
 if(p.k==='coluna'){
   for(let i=0;i<=4;i++){
      F.em(2.11-i*1.052,.012,-2.966,.117,0,-.084-i*.021);
      arma(F,2.618+.101*cos(i*4));F.sai();
   }
 }else if(p.k==='juramento'){
   F.em(-3.881,.058,-2.727,0,.153);
   F.cor('75433b').lofa([[-.068,1.162],[.612,1.054],[.812,.86]],6);
   F.cor('926c5a').lofa([[.804,.861],[.923,.881]],6);
   F.em(.211,1.061,.23,.137);elmo(F,'ac764c');F.sai().sai();
 }
}


// A cumeeira de Sant’Almira para reuso em X27. A bocarra assimétrica fica
// no segundo terço do telhado. O ressalto curto a oeste conserva duas nervuras.
const perfilAlmira=[
 [-16.7,-2.36],[-14.03,3.827],[-12.768,5.788],[-11.631,6.276],[-8.363,6.567],[-5.166,6.784],
 [-2.024,6.821],[-.856,6.756],[.022,5.927],[.834,6.312],[1.774,3.317],[3.178,4.015],
 [4.038,5.767],[5.151,5.313],[6.27,5.661],[8.68,5.454],[11.778,5.16],[13.54,4.362],[16.7,-2.429]
];
function santAlmira(cen,F){
 const p=cen.P.bacia.almira;
 F.em(p.x,p.y,p.z,0,p.t);
 const X=perfilAlmira;
 function perfil(i,v,l){
   const [x,h]=X[i],k=abs(v)/8.78;
   return [x,h-abs(v)*1.381+k*k*.976+l,v];
 }
 for(const d of D){
   const cortes=[0,.34,1.13,1.27,2.088,3.02,3.22,4.278,5.44,6.883,8.78];
   const cores=['b57a46','4a4350','937055','493845','633e42','95604b','55444c','403447','473846','3b3343'];
   for(let i=1;i<X.length;i++){
      for(let j=1;j<cortes.length;j++){
        const a=cortes[j-1]*d,b=cortes[j]*d;
        const face=[perfil(i-1,a,0),perfil(i-1,b,0),perfil(i,b,0),perfil(i,a,0)];
        F.cor(cores[j-1]).quad(...(d>0?face:face.reverse()));
      }
      const A=perfil(i-1,.338*d,.047),B=perfil(i,.338*d,.047);
      pau(F,'936246',A,B,.089,5);
   }
   for(const i of [2,3,4,5,6,7,12,14,15,16]){
     const a=perfil(i,0,.067),b=perfil(i,8.741*d,.067);
     F.cor('b58155',.116).curva([a,perfil(i,3.764*d,.121),b],i===3||i===15?.238:.157,5);
   }
 }
 for(let i=1;i<X.length;i++){
    const l=perfil(i-1,0,.07),r=perfil(i,0,.07);
    pau(F,'986041',l,r,.246,6);pau(F,'c3935c',perfil(i-1,0,.26),perfil(i,0,.26),.126,5);
 }
 for(const i of [3,4,5,6,14,15,16]){
   const [x,y]=X[i];
   F.em(x,y+.155,0);
   F.cor('806146').lofa([[-.078,.32,.313],[.46,.258,.293],[.74,.282,.286]],6);
   F.cor('d2a264',.19).lofa([[.711,.293,.302],[.961,.189,.162],[i===3||i===16?1.934:1.328,.017,.031]],6);
   F.sai();
 }
 F.sai();
 cen.sinais.almira={x:p.x,y:p.y,z:p.z,t:p.t,perfil:perfilAlmira};
}
function planicie(cen,F){
 const P=cen.P,T=cen.terreno,b=P.bacia;
 santAlmira(cen,F);
 const cortejo=b.cortejo;
 const grupos=alasDaHoste(cen,F);
 const vedado=(x,z,r)=>{
   if(T.livre(x,z)<r+1.2)return true;
   const s=P.salas[4],linha=s.cx>P.salas[3].cx?1:-1;
   if((x-s.cx)*linha>26&&abs(z-s.cz)<42)return true;
   for(const q of [...cen.lotes,b.almira,cortejo]){
     const [u,v]=noMonte(q,x,z);
     if(q===b.vigilia&&v<3.427&&abs(u)<48)return true;
     if(abs(u)<q.w*.5+r+2.377&&abs(v)<q.d*.5+r+2.377)return true;
   }
   return false;
 };
 // Lanças partidas em linhas diagonais, com lacunas na direção da investida.
 const lado=cortejo.v;
 for(const [x,z,n,t,haste] of [[-lado*15.26,-29,6,.133,1],[-lado*18.8,-36,6,.227,-1],
       [lado*48.73,-53,6,.211,4],[lado*54.14,-61.87,7,.211,-1],
       [-lado*49.3,-112,11,.773,8],[-lado*55.6,-115,9,.773,0],
       [-lado*98.56,-84.44,7,1.117,0],[-lado*105.47,-82.93,6,1.117,-1],
       [lado*47.55,-133.41,11,1.511,3],[lado*51.32,-141.627,8,1.511,6],
       [lado*39.53,4,8,-.441,1],[lado*39.67,12,9,-.441,-1]]){
   for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*3.933,d=.259*sin(i*1.611),w=x+u*cos(t)+d*sin(t),h=z+d*cos(t)-u*sin(t);
      const bandeira=i===haste;
      if(vedado(w,h,bandeira?4.173:1.384))continue;
      if(grupos.some(q=>hypot(w-q[0],h-q[1])<(q[2]||3.425)))continue;
      grupos.push([w,h]);
      F.em(w,T.em(w,h),h,0,t-.19);
      hostes(F,i,true);
      if(bandeira)estandarte(F,5.738+1.342*cos(w*.247+z),w<0?1:-1);
      F.sai();
   }
 }
 cen.sinais.cinzas=grupos.length;
 aparicoes(cen,cortejo);
}


// Duas alas de flâmulas em terraços. As duas fileiras perdem o pano
// de fora para dentro, com uma abertura axial diante do Ceifador.
function alasDaHoste(cen,F){
 const P=cen.P,s=P.salas[4],v=s.cx>P.salas[3].cx?1:-1,t=cen.terreno;
 const armadas=[],grupos=[];
 for(const d of D)for(const linha of [0,1]){
   for(let i=0;i<3;i++){
     const r=12.54+i*9.206+linha*7.561+(d<0?1.219:0);
     const x=s.cx+v*(37.231+linha*12.728+i*.961),z=s.cz+d*r;
     const H=t.em(x,z);
     const h=8.489+(i===1?2.8:i===2?1.163:0)-linha*1.626+.591*sin(i*1.235+d*1.17);
     const rot=-PI*v*.5-.154*d+.076*cos(i*3.56+linha);
     const ang=.29*d*v*(1+i*.367)*(linha?.72:1);
     F.em(x,H,z,0,rot);
     const w=h*.533, c=linha?'93532f':i===1?'7a3540':'823d32', fita=linha?'ca894a':'da9952';
     F.em(0,0,0,0,0,ang);
     F.cor('61402f').lofa([[-.912,.161],[.45,.17],[h-.664,.101],[h,.116]],7);
     F.cor(cobreVelho,.13).lofa([[h-.818,.14],[h-.519,.138],[h-.47,.231],[h-.443,.113],[h+.092,.165]],7);
     F.cor(zinabre).lofa([[h+.036,.097],[h+.292,.23],[h+.781,.036]],5);
     pau(F,'4b3830',[-w*.532,h-.554,.136],[w*.532,h-.554,.136],.093);
     for(const q of D){
       argolaDoCampo(F,q*.437*w,h-.574,.128);
       argolaDoCampo(F,q*.219*w,h-.574,.128);
     }
     F.em(0,h-.581,.224,0,0,0,[1,1,.24]);farrapo(F,w,h*.654,c,fita,v*d,1+i+linha*3+(d>0?6:0));F.sai().sai();
     // Dois aros de metal reforçam o pé de cada haste.
     for(const k of D){
       F.em(0,0,0,0,0,ang);
       F.cor(cobreVelho).lofa([[.883+k*.147,.194],[.986+k*.147,.191]],7);
       F.sai();
     }
     F.sai();
     for(const j of [-1,0,1]){
       const u=x-.851*v-.321*abs(j),w=z+2.471*j,h=t.em(u,w);
       F.em(u,h,w,0,rot-.103*j,0,1.291);
       F.em(0,.494,.711,-.179,.211*j,.071*d);
       broquel(F,j===0?-1:1,true);F.sai();
       hostes(F,i*4+j,true);F.sai();
     }
     armadas.push({x,z,H,h,ang,rot,r,linha});
     grupos.push([x,z,8.2]);
   }
 }
 cen.sinais.alas=armadas;
 return grupos;
}
function argolaDoCampo(F,x,y,z){
 F.em(x,y,z);
 F.cor(cobreVelho,.13).lofa([[-.147,.124],[.141,.134]],6);
 F.sai();
}
// Cinco silhuetas. Uma marcha e uma geometria compartilhadas pela formação.
// Os quatorze pivôs vivem só no cenário e não entram no índice dos combatentes.
const luar='f5d597',esmalte='77c2cf',sombra='37586e',brilho='c3ece9',frio='548690';
function cerimonial(){
 const F=new Forma(267);
 F.va=.023;
 // A cota da pelve é a origem do corpo.
 F.cor(sombra).lofa([[-.266,.386,.275],[.063,.316,.241],[.529,.373,.242],[.66,.143,.144]],8);
 F.cor(frio).lofa([[-.317,.459,.301],[-.149,.417,.296],[.062,.339,.258]],8);
 F.cor(luar).lofa([[-.332,.469,.312],[-.283,.463,.312]],8);
 F.cor(esmalte).lofa([[.073,.328,.252],[.379,.443,.316],[.617,.384,.247],[.689,.218,.197]],8);
 F.cor(luar).lofa([[.422,.434,.317],[.475,.433,.296]],8);
 F.cor('38475c').lofa([[.026,.379,.294],[.148,.375,.292]],8);
 bloco(F,luar,0,.097,.29,.169,.129,.047);
 for(const v of D){
   F.em(v*.383,.536,.014);
   F.cor(brilho).lofa([[-.116,.225,.24],[.097,.223,.221],[.183,.134,.14]],7);
   F.cor(luar).lofa([[-.136,.243,.253],[-.079,.244,.254]],7);F.sai();
 }
 // Mantelete, meia-lua de metal e fenda da viseira.
 F.cor(sombra).lofa([[-.592,.386,.133,.041,-.346],[.137,.398,.239,0,-.11],[.624,.316,.173,0,-.139]],8);
 F.osso(1);
 F.cor(sombra).lofa([[-.186,.229,.261],[.004,.306,.334],[.213,.279,.267],[.328,.113,.105]],8);
 F.cor(esmalte).lofa([[-.187,.256,.243,0,.071],[-.047,.326,.326,0,.078]],8);
 F.cor(brilho).lofa([[.021,.353,.411],[.208,.32,.344],[.324,.227,.248],[.381,.081,.119]],8);
 F.cor(luar).lofa([[.017,.362,.418],[.072,.368,.423]],8);
 bloco(F,luar,0,-.041,.365,.058,.231,.086);
 F.cor('74aebb').curva([[0,.316,0],[0,.508,-.064],[0,.518,-.258],[0,.347,-.462],[0,.083,-.519]],[.057,.103,.132,.093,.009],6);
 F.cor(luar).lofa([[.329,.089],[.414,.078]],7);
 F.osso(2);
 F.cor(luar).lofa([[-.653,.049],[2.743,.044]],6);
 F.cor(brilho).lofa([[2.714,.049],[2.858,.131],[3.129,.014]],6);
 for(const v of D)volume(F,brilho,0,v*.281,0,.121,.127,.134);
 // O pano corre no plano da marcha, sem levantar uma lança contra a estrada.
 F.osso(3);
 F.cor(luar).curva([[0,0,0],[-.184,0,0],[-.184,0,-2.18]],.042,5);
 F.em(-.184,-.008,-1.022,0,PI*.5,0,[1,1,.291]);
 farrapo(F,2.056,1.726,'72b2ba','dddfaa',1);
 F.sai();
 for(let i=0;i<2;i++){
    F.osso(4+i*3);
    F.cor(sombra).lofa([[-1,.124],[-.43,.149],[0,.132]],7);
    F.osso(5+i*3);
    F.cor(frio).lofa([[-1,.117],[-.76,.119],[-.442,.164],[-.068,.157],[.097,.13]],7);
    F.cor(luar).lofa([[-.211,.174],[-.109,.168]],7);
    bloco(F,brilho,0,.005,.146,.156,.161,.059);
    F.osso(6+i*3);
    bloco(F,sombra,0,-.017,.087,.251,.18,.394);
    bloco(F,esmalte,0,-.028,.191,.248,.112,.287);
    F.osso(10+i*2);
    F.cor(sombra).lofa([[-1,.091],[-.483,.107],[0,.127]],7);
    F.osso(11+i*2);
    F.cor(esmalte).lofa([[-1,.093],[-.35,.134],[.113,.115]],7);
    F.cor(luar).lofa([[-.79,.111],[-.654,.125]],7);
 }
 // A incidência é fixa na crista, com uma sombra fria sob o elmo.
 for(let k=0;k<F.c.length;k+=3){
    const v=.85+F.n[k]*.091+F.n[k+1]*.17+F.n[k+2]*.117;
    for(let j=0;j<3;j++)F.c[k+j]*=v;
 }
 return F.geo();
}
function aparicoes(cen,p){
 const V=T.Vector3,n=p.n,escala=1.179;
 const geo=cerimonial(),mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:true,opacity:.889});
 const postura=Array.from({length:14},()=>new T.Matrix4());
 const op={value:1},meio={value:p.y};
 mat.customProgramCacheKey=()=>'vultos-do-ultimo-estandarte';
 mat.onBeforeCompile=s=>{
   s.uniforms.uVulto={value:postura};
   s.uniforms.uRastro=op;s.uniforms.uCampo=meio;
   s.vertexShader=`attribute vec4 aux;
     uniform mat4 uVulto[14];
     varying vec3 vMarcha;
     `+s.vertexShader.replace('#include <begin_vertex>',`
       vec3 transformed=(uVulto[int(aux.x+.5)]*vec4(position,1.)).xyz;
       vMarcha=(modelMatrix*vec4(transformed,1.)).xyz;`);
   s.fragmentShader=`varying vec3 vMarcha;
     uniform float uRastro,uCampo;
     `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float cinza=vMarcha.y-uCampo;
       float resto=sin(vMarcha.z*2.8+vMarcha.y*7.42)+.38*cos(vMarcha.z*9.7+vMarcha.y*3.71);
       float borda=cinza+resto*.284-(1.-uRastro)*6.92+.524;
       float fio=1.-smoothstep(0.,.31,borda);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.93,.817),fio*.71);
       diffuseColor.a*=smoothstep(0.,.174,borda)*(.58+.42*smoothstep(.0,1.33,cinza));
       if(diffuseColor.a<.025)discard;`);
 };
 const grupo=new T.Group(),malhas=[];
 grupo.name='Vigília das Aparições';
 grupo.rotation.y=p.t;
 grupo.position.set(p.x,p.y,p.z);
 cen.g.add(grupo);
 for(let i=0;i<n;i++){
   const m=new T.Mesh(geo,mat);
   m.name='Aparição de Estandarte';
   m.scale.setScalar(escala);
   m.position.set(0,0,(i-(n-1)*.5)*4.836);
   m.frustumCulled=false;
   grupo.add(m);malhas.push(m);
 }
 const eixo=new V(0,-1,0),q=new T.Quaternion(),ext=new V(),dif=new V();
 function unir(i,a,b){
   const d=dif.subVectors(b,a).length();
   postura[i].compose(a,q.setFromUnitVectors(eixo,dif.normalize()),ext.set(1,d,1));
 }
 function posar(i,x,y,z,angulo=0){postura[i].makeRotationX(angulo).setPosition(x,y,z);}
 const duracao=14.786;
 const vozes=cen.aparicoes={n,p,escala,malhas,grupo,postura,duracao};
 const aplicar=t=>{
   const u=(t+1.241)%duracao;
   const avanco=lim((u-.43)/8.476,0,1);
   const pausa=suave(8.996,9.361,u),baixo=suave(9.562,10.834,u);
   op.value=suave(.021,.774,u)*(1-suave(11.494,13.686,u));
   const fase=avanco*6, r=fase*TAU;
   const y=.917-.028*cos(2*r)*(1-pausa)+.017*pausa;
   const z=.011*sin(r*2);
   const s=1-pausa;
   grupo.visible=op.value>.002;
   // Passo de 66 cm. O apoio permanece imóvel até o joelho subir.
   const deslocamento=escala*.664*2*(fase-3);
   grupo.position.z=p.z-deslocamento;
   posar(0,0,y,z,.027+.044*baixo);
   posar(1,0,y+.827,z+.009,.032+.246*baixo);
   const ang=.116+.027*sin(r)+1.018*baixo;
   const centro=new V(-.384,y+.302,z+.616);
   posar(2,centro.x,centro.y,centro.z,ang);
   const trave=new V(0,2.672,0).applyMatrix4(postura[2]);
   posar(3,trave.x,trave.y,trave.z,.027+.137*baixo);
   let apoio=1e4;
   for(let i=0;i<2;i++){
     const v=i?1:-1,k=(fase+i*.5)%1,w=suave(.5,1,k),h=max(0,-sin(k*TAU));
     const x=.174*v,dz=(.332-1.328*k+1.328*w)*s;
     const a=new V(x,y,z),b=new V(x,.107+.143*h*s,dz);
     const l=new V().subVectors(b,a),alt=sqrt(max(0,.451**2-.25*l.lengthSq()));
     const joelho=new V(0,l.z,-l.y).normalize().multiplyScalar(alt).addScaledVector(a,.5).addScaledVector(b,.5);
     unir(4+3*i,a,joelho);unir(5+3*i,joelho,b);posar(6+3*i,x,b.y,b.z);
     apoio=min(apoio,b.y-.107);
     const ombro=new V(.354*v,y+.533,z+.028);
     const mao=new V(0,-.281*v,0).applyMatrix4(postura[2]);
     const cotovelo=ombro.clone().lerp(mao,.49);cotovelo.x+=v*.134;cotovelo.y-=.219;
     unir(10+2*i,ombro,cotovelo);unir(11+2*i,cotovelo,mao);
   }
   cen.sinais.aparicoes={n,tempo:u,avanco,baixo,nevoa:op.value,angulo:ang,deslocamento,apoio};
 };
 vozes.aplicar=aplicar;
 cen.movimentos.push(aplicar);aplicar(0);
}
// O piso usa o grão e a iluminação do motor. A junta das lajes desaparece
// sob o pó. No leito seco, o veio corre pelas margens da antiga corrente.
const pisos=['837b80','916655','966048'],estradas=['988b85','af8068','a76c4c'];
function textura(q,a,cen){
 const m=q.piso,anterior=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'cinza-dos-campos-'+a;
 m.onBeforeCompile=function(s){
   anterior.call(this,s);
   const forma=[
     'vec3 b=blocos(q,vec2(1.2,.744),2.);float cota=smoothstep(.355,.673,f2(q*.166+2.7));return vec3(mix(.69,b.x,cota),.41+.143*b.y,cota*b.z*.48);',
     'float ab=abs(cos(q.x*.86+f2(q*.422)*.68+sin(q.y*.431)*.73+f2(q*.176)*1.33));return vec3(.802+.091*ab,.457+ab*.087,smoothstep(.975,.997,ab)*.066);',
     'float ab=.77*f2(q*.49)+.23*n2(q*vec2(.65,3.7));return vec3(.694+.131*ab,.371+ab*.272,0.);'
   ][a];
   const po=[
     'float gesso=smoothstep(.357,.761,gg+.11*gr); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.368,.329,.331),gesso*.55);',
     'float sal=smoothstep(.592,.783,fp+.041*gg); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.487,.309,.223),sal*.662);',
     'float po=smoothstep(.33,.711,gg); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.194,.104),po*.37);'
   ][a];
   s.fragmentShader=s.fragmentShader.replace('vec3 piso(int k,vec2 q,vec2 c){','vec3 piso(int k,vec2 q,vec2 c){if(k>=0){'+forma+'}')
    .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','poca=0.;float musgo=0.;'+po)
    .replace('float veia=smoothstep','float veia=.048*smoothstep')
    .replace('float metalnessFactor=k==9?', 'roughnessFactor=.936;float metalnessFactor=k==9?');
   if(a===1){
     const p=cen.P.bacia.tunel;
     s.uniforms.uLeito={value:new T.Vector4(p.x,p.z,cos(p.t),sin(p.t))};
     s.fragmentShader='uniform vec4 uLeito;\n'+s.fragmentShader.replace('float ve=abs',`
       vec2 dlt=vW.xz-uLeito.xy;
       vec2 lote=vec2(dot(dlt,uLeito.zw*vec2(1.,-1.)),dot(dlt,uLeito.wz));
       vec2 volta=lote-vec2(-3.16,11.028);
       float distTreno=volta.x<0.?abs(volta.y-3.16):abs(length(volta)-3.16);
       float sulco=abs(distTreno-.565);
       float arrasto=(1.-smoothstep(.049,.109,sulco))*smoothstep(-16.,-11.,lote.x)*smoothstep(-.17,.09,volta.y);
       diffuseColor.rgb*=1.-arrasto*(.469+.306*gg+.175*gr);
       float leito=lote.y-15.8+.36*sin(lote.x*.624)+.52*n2(vec2(lote.x*.74,.63))+.212*f2(vW.xz*2.);
       float dTrinca=abs(leito);
       float esp=.63*gr+1.53*smoothstep(.35,.896,fp)*(.7+.3*sin(lote.x*1.17));
       float lascas=mod(lote.x+5.,5.441);
       float ramo=abs(leito-.31*lascas+.313*sin(lascas*1.86));
       float abriu=1.-smoothstep(0.,2.831,lascas);
       float trinca=max(1.-smoothstep(.047,.119,dTrinca/esp),(1.-smoothstep(.031,.061,ramo))*abriu);
       float bisel=1.-smoothstep(.099,.184,dTrinca/esp);
       diffuseColor.rgb*=1.+.44*bisel*sign(leito);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.011,.022),trinca*(1.-smoothstep(16.,21.,abs(lote.x))));
       float ve=abs`);
   }
 };
}
const horas=[
 ['1f2339','545c75','e4aa88','898697','ffd4ac','bbcaeb','93807e',2.64,1.11,.00743,1.067],
 ['202742','476185','d09888','847282','ffad75','9eb8e7','774958',2.69,1.148,.00823,1.079],
 ['241c36','813f53','fea14d','b86655','ffac63','cea8b8','814442',2.77,1.082,.00694,1.061]
];
function ambiente(cen){
 const P=cen.P,a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den,sat]=horas[a];
 const l=t+(!a?.35*P.bacia.aceite.avanco:a===1?-.23:.412);
 cen.tema={...cen.tema,topo,meio,baixo,nev,luz,ceu,chao,mar:basalto,fl,den,tema:'bruma',
   topoL:topo,meioL:meio,baixoL:baixo,denL:den*.819,bruma:den*.154,brumaL:den*.091,fh:[1.33,1.45,1.46][a],
   dir:[-.677,a===2?.42:.896,-.57],lua:[sin(l),[.207,.329,.194][a],cos(l)],tamLua:[.103,.103,.132][a],sol:false,negra:1,
   corLua:['ffd7a4','ffcd83','ffc267'][a],est:.417,grade:{exp,sat}};
 cen.k.luz=['ffcd69','ead8b9','ffb656'][a];
 cen.paletaFonte=[basalto,pedra,bronze,'91eeef'];
 for(const p of P.luzes){
    p.f=[.829,.788,.814][a];p.cor=parseInt(cen.k.luz,16);
    // Desfaz a descida genérica das luzes das ruínas. A chama está na cota do gerador.
    p.y+=.36;
 }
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
 fundacao(F,s.f.pts,s.y,basalto);
 L.esplanada(cen,s,K,pisos[a],5,estradas[a],pisos[a],5);
 for(const v of u.pain){
    beira(cen,F,v);
    if(v.k)marco(cen,v.lote,F);
 }
 if(u.porta)marco(cen,u.porta,F);
 if(!s.id&&!a){
   for(const k of ['aceite','padaria','moinho'])if(cen.P.bacia[k])marco(cen,cen.P.bacia[k],F);
 }
 mobilia(cen,s,F);
}
B.CENARIOS.x26=class TerrasDevastadas extends B.CENARIOS.x26{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.sinais={};
   ambiente(this);
 }
 atualiza(dt,b){
   super.atualiza(dt,b);
   // A espera de foco e a pausa não gastam a janela em que a grade desce.
   if(this.aceite)this.aceite.aplicar(b?.t??0);
 }
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)textura(q,this.P.andar,this);
   this.mar.visible=false;
   const F=new Forma(this.P.semente+563);
   F.va=.044;
   leito(this,F);
   const a=this.P.andar;
   if(!a)mata(this,F);
   else if(a===1)garganta(this,F);
   else planicie(this,F);
   this.serra=L.ancora(this,F);
   this.serra.name=['Mata Cinza','Leito do Arvina','Campos da Vigília'][a];
   this.serra.castShadow=false;
 }
};
})(window.BT,window.THREE);
