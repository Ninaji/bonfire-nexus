// Zar’Kantar · O novo portão / The New Gate
// https://bonfiretales.com.br/mundo/regioes/zarkantar/
// PROPOSTA · Inspeção, galeria e anel, sobre o corte do atlas. O perigo real é o da lei de combate.
// Separação de cargas e recorte das margens seguem o contrato de X24.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);


const trabalho=[
 ['inspecao','vigia','caravana','cais','pouso','oficiais','cota'],
 ['troca','galeria','ordem','sinos','banho','treino','cais'],
 ['tunel','fundicao','trilhos','tempera','valvula']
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
   const pos=k==='posto'?.398:k==='contrapeso'?.615:.492;
   for(const ang of [pos,.5,.44,.61,.392,.674,.321])for(const f of [folga,folga+3.76,folga+6.18,folga+9.2]){
     const u=mist(c.sa,c.sb,ang),[x,z]=centro(c,u,v*(c.meia+f+d*.5));
     const p={x,z,y:cota(c,u),w,d,r:hypot(w,d)*.5,h:k==='contrapeso'?13.8:k==='templo'?5.6:.35,t,u,k,v,i,id:c.a,recuo:f};
     if(!livre(P,p))continue;
     if(k==='contrapeso'){
       const [X,Z]=ponto(p,p.t,-6.74);
       const muro={x:X,z:Z,t:p.t,w:20.8,d:2.51,r:10.622};
       if(!livre(P,muro))continue;
       // O cais de triagem ocupa 2,62 m além do limite da máquina.
       const [x,z]=ponto(p,p.t,6.812,4.37);
       const cais={x,z,w:12.56,d:2.676,t:p.t,r:6.43};
       if(!livre(P,cais))continue;
       b.reservas.push(muro,cais);
     }
     if(k==='templo'){
       const [X,Z]=ponto(p,p.t,-8.328);
       const tardoz={x:X,z:Z,w:20.607,d:1.057,t:p.t,r:10.319};
       if(!livre(P,tardoz))continue;
       b.reservas.push(tardoz);
     }
     return guardar(p);
   }
   if(k==='basalto')return;
   throw Error('Sem encaixe na via '+[P.semente,a,i,k]);
 }
 // O eixo +Z do posto mira a pista. Pelo vão aberto vê-se a torre
 // da margem oposta, com a travessia de serviço no mesmo alinhamento.
 if(!a){
   const p=lateral('posto',0,1,19.6,12.8,2.87);
   for(const [w,d,af] of [[25,17.4,32],[20,15.6,25],[18.2,14.4,16],[15.4,11.2,10.12],[13,10,4]]){
      const [x,z]=ponto(p,p.t,-(p.d+d)*.5-af);
      const q={x,z,y:p.y,t:p.t,w,d,r:hypot(w,d)*.5,h:.35,k:'guarita',af,id:0};
      const [X,Z]=ponto(p,p.t,-(p.d+af)*.5);
      if(!livre(P,q)||!livre(P,{x:X,z:Z,t:p.t,w:4.9,d:af,r:af*.5+2.45},.45,p))continue;
      b.reservas.push({x:X,z:Z,t:p.t,w:4.9,d:af});guardar(q);break;
   }
   if(!b.guarita)throw Error('Vigia do Posto '+P.semente);
 }
 if(a===1)lateral('templo',0,1,21.2,15.6,9.666);
 if(a!==2)lateral('contrapeso',0,-1,21.65,11,4.144);
 if(a===2)lateral('mina',0,1,22.3,16.27,4.21);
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
     // À esquerda do poço, o lance desce junto ao paredão e deixa
     // o eixo de visão pelo meio do tabuleiro inteiramente desimpedido.
     if(k==='forja'){
       const margem=min(3.62,max(0,limite-lateral));
       p.desvio=-margem;p.lateral+=margem;
     }
     const [xx,zz]=ponto(origem,v.t,recuo*.5,-(p.desvio||0)),lig={x:xx,z:zz,w:3.124,d:recuo,t:v.t,r:recuo*.5+1.59};
     if(b.lotes.concat(b.reservas).some(p=>!separado(poligono(p),poligono(lig),.47)))continue;
     b.reservas.push(lig);v.k=k;return v.lote=guardar(p);
    }
   }
   if(obrigatorio)throw Error('Sem lugar para '+[k,P.semente,a]);
 }
 if(a===2)cornija(b.salas[4],'forja',45.74,32.8,b.salas[4].rumo,true);
 if(a===1)for(const i of [2,4,1,5]){
    const l=P.corr[i].dx>0?1:-1;
    if(lateral('basalto',i,l,24.7,15.5,4.26)||lateral('basalto',i,-l,24.7,15.5,4.26))break;
 }
 for(const h of b.salas){
   const s=h.s,id=s.id,dir=h.rumo+(id%2?.48:-.55)*PI;
   if(s.tipo==='arena')continue;
   if(!id){
     cornija(h,['vila','troca','tempera'][a],20.21,12.03,h.rumo+PI*.64);
     cornija(h,['armazem','casas','tunel'][a],16.32,11.49,h.rumo-PI*.71);
     continue;
   }
   const k=[['','vigia','pouso','balista','vigia','vila','pouso'],
     ['','troca','casas','sede','treino','casas','dutos'],
     ['','fornalha','tempera','tunel']][a][id];
   if(k)cornija(h,k,18.26,13.62,dir);
   if(!s.saida)cornija(h,[id%3===2?'armazem':id%3?'pouso':'vigia',id%2?'casas':'dutos',id%2?'trilhos':'fornalha'][a],15.6,11.23,dir+PI);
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
  const nivel=[-40.4,-24.4,-6.4][P.andar];
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);implantar(P);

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
const azul='294960',tinta='252439',ferrugem='834535',vinho='812938',ocreClaro='db9156',creme='dacda6',amarelo='ffbe67',gelo='78c3d5',geada='a3c8d8',agua='377b90',jade='447783',ceuFrio='507795';
const pedraFria=['324057','425666','4b5c71','384559','496077'];
function macico(F,borda,topo,pe,frio=false){
 const raios=[1.26,1.156,1.071,.978,1.006,1];
 const niveis=[pe,mist(pe,topo,.24),mist(pe,topo,.57),mist(pe,topo,.785),topo-1.317,topo];
 const a=borda.map(([x,z],i)=>1+.062*sin(i*22.365+x*.7+z*.18));
 const perfis=raios.map((r,j)=>borda.map(([x,z],i)=>{
   const e=j===5?1:r*(1+(a[i]-1)*(.9-.13*j));
   return [x*e,niveis[j]+(j===5?0:j===4?.374*sin(2.172*i):1.226*sin(1.37*i+j*.75)),z*e];
 }));
 F.pele(perfis,{t0:0,t1:0,cores:(j,i)=>[j===4?(frio?'617e91':'463d48'):j<1?'432e39':frio&&i%4<2?(j===2?'365569':'44657b'):pedraFria[(i+j+2*floor(i/2))%5]]});
}
function angulos(w,d){
 const x=w*.5,z=d*.5;
 return [[-x,z],[0,z],[x,z],[x,0],[x,-z],[0,-z],[-x,-z],[-x,0]];
}
function agulha(F,x,y,z,h,w,cor,ang=0,br=.026){
 F.em(x,y,z,0,0,-ang);
 F.cor(cor,.14,br).lofa([[-.139*w,.834*w,w],[.17*h,w,.93*w],[.756*h,w*.756,.823*w,h*.025],[h,0,0,h*.029]],5);
 F.sai();
}
function porta(F,x,z,h=2.641,w=1.806){
 bloco(F,negro,x,h*.499,z,w+.254,h,.261);
 for(const v of D){
   bloco(F,madeira,x+v*w*.248,h*.481,z+.128,w*.481,h*.969,.163);
   for(const y of [.562,h-.417])bloco(F,ferro,x+v*w*.334,y,z+.227,w*.351,.122,.086);
   bloco(F,bronze,x+v*.155,1.213,z+.251,.103,.265,.091,.214);
 }
 bloco(F,pinho,x,h+.095,z,w+.627,.239,.474);
}
function vidroQuente(F,x,y,z,w,h,cor=amarelo){
 bloco(F,negro,x,y,z,w+.28,h+.251,.161);
 bloco(F,cor,x,y,z+.052,w,h,.091,1.065);
 bloco(F,madeira,x,y,z+.136,.079,h+.135,.086);
 bloco(F,madeira,x,y+.184,z+.134,w+.07,.096,.099);
 bloco(F,geada,x,y-h*.5-.115,z+.086,w+.28,.149,.36);
}
function vapor(cen,F,x,y,z,raio,altura,cor=0xffe0bb){
 const eixo=new T.Vector3(x,y,z).applyMatrix4(F.M);
 cen.vapores.push({eixo,raio,altura,cor});
}
function suspensao(cen){
 const v=cen.vapores;
 if(!v.length)return;
 // Plumas de vapor com miolo difuso. O decaimento radial evita as
 // arestas retas do casco de uma forma opaca sobre a silhueta da via.
 const geo=new T.PlaneGeometry(2,2);
 const m=new T.MeshBasicMaterial({transparent:true,opacity:.145,depthWrite:false,vertexColors:false});
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 pluma;\n'+s.vertexShader.replace('#include <project_vertex>',`
     pluma=position.xy;
     vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
     mvPosition.xy+=pluma*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
     gl_Position=projectionMatrix*mvPosition;`);
   s.fragmentShader='varying vec2 pluma;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float r=dot(pluma,pluma);
     diffuseColor.a*=pow(max(0.,1.-r),2.)*smoothstep(.46,1.87,1./gl_FragCoord.w);`);
 };
 const o=new T.InstancedMesh(geo,m,v.length*6),g=new T.Object3D();
 o.name='Vapor térmico';o.frustumCulled=false;cen.g.add(o);
 v.forEach((q,j)=>{for(let i=0;i<6;i++)o.setColorAt(6*j+i,new T.Color(q.cor).multiplyScalar(q.normal?1.843:1));});
 cen.movimentos.push(t=>{
  v.forEach(({eixo,raio,altura},j)=>{
    for(let i=0;i<6;i++){
      const k=(i/6+t*.157+.133*j)%1,r=(v[j].fator??1)*raio*(.406+.765*k)*sin(PI*k)**.61;
      g.position.copy(eixo);
      if(v[j].normal){
        // Na fratura o jorro parte pela normal do duto antes de subir.
        g.position.addScaledVector(v[j].normal,raio*(1.973*k-.449*k*k+.099*sin(t*4.76+k*5.37)*k));
        g.position.y+=altura*k*k;
      }else{
        g.position.y+=altura*k;
        g.position.x+=k*raio*(.413*sin(k*7+j)+.829*k);
        g.position.z+=k*raio*(.491*cos(k*8+j)+.277*sin(t+j));
      }
      g.scale.set(r*(.84+.264*k),r*(1.69-.56*k),r);
      g.rotation.y=k*PI+.634*j;
      g.updateMatrix();o.setMatrixAt(6*j+i,g.matrix);
    }
  });o.instanceMatrix.needsUpdate=true;
 });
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
  K.cor(['627587','98624b','695966'][a],t);K.o=12+[5,1,7][a];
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
function aproxima(cen,F,p){
 // O trecho lateral termina sobre a longarina, com altura amostrada nas duas pontas.
 const c=cen.P.corr[p.i],a=p.soleira?.z??p.d*.5,b=p.frente?p.frente-p.r*.56:p.d*.5+p.recuo;
 const r=p.frente?2.617:p.v?1.798:1.506;
 const h=(x,z)=>z===a?(p.soleira?0:-.014):c?cota(c,p.u+p.v*x)-p.y-.014:-.014;
 const q=(x,z,dy=0)=>[x,h(x,z)+dy,z+(z===a?(p.soleira?0:-.09):c?-.004:.173)];
 const A=q(-r,b),B=q(r,b),C=q(r,a),E=q(-r,a);
 // Uma peça por tábua. As cintas de ferro prendem a primeira
 // e a última à longarina, sem outra face inteira no topo.
 const largura=.735,passos=max(3,ceil((B[2]-C[2])/largura));
 const trecho=(lado,t)=>lado.map((v,i)=>mist(v,(lado===A?E:C)[i],t));
 for(let j=0;j<passos;j++){
   const u=j/passos,v=(j+1)/passos;
   F.cor(['945d43','84503a','925b3f','9f684a'][j%4]).quad(trecho(A,u),trecho(B,u),trecho(B,v),trecho(A,v));
   if(j>=1||!c)continue;
   for(const l of D)for(const t of [.5/passos,1-.5/passos]){
     const [x,y,z]=trecho(l>0?B:A,t);
     F.em(x-l*.324,y,z);
     bloco(F,ferro,0,.019,0,.269,.079,.423);
     for(const d of D)F.cor(bronze,.67).lofa([[.051,.069,.069,0,d*.124],[.09,.058,.058,0,d*.124]],6);
     F.sai();
   }
 }
 // A travessia lateral pertence ao serviço, atrás da barreira real do jogo.
 // Um cabo com selo de bronze fecha a passagem junto à linha de colisão.
 if(!p.frente){
   const a=q(-r,b,.92),c=q(r,b,.92),e=a.map((x,i)=>(x+c[i])*.5);
   cabo(F,a,c,.104,.071,'e2ab55');
   bloco(F,'84302c',e[0],e[1]-.19,e[2],.421,.402,.137);
   bloco(F,bronze,e[0],e[1]-.127,e[2]+.082,.292,.112,.079,.144);
 }
 const baixo=v=>[v[0],v[1]-.328,v[2]];
 F.cor(madeira).quad(...[E,C,B,A].map(baixo));
 for(const v of D){
   const x=r*v,P=q(x,b),Q=q(x,a);
   F.cor(ferro).quad(...(v>0?[P,baixo(P),baixo(Q),Q]:[Q,baixo(Q),baixo(P),P]));
   pau(F,basalto,q(x*.929,b,-.281),q(x*.929,a,-.281),.193,6);
   if(!p.frente){
     for(const z of [a,b]){
       const [X,Y,Z]=q(x,z);
       bloco(F,madeira,X,Y+.397,Z,.164,1.328,.184);
       bloco(F,bronze,X,Y+1.034,Z,.19,.132,.203);
     }
     cabo(F,q(x,a,.976),q(x,b,.976),.124,.061,'c48956');
   }else{
     // A escada de saída recebe o vão verdadeiro de cada lado da ponte.
     const s=cen.P.salas[p.id],dx=sin(p.t),dz=cos(p.t);
     const [u,w]=ponto(p,p.t,0,x);
     let fim=0;
     for(const f of s.f.pl){
       const k=dx*f.nx+dz*f.nz;
       if(k<-.001)fim=max(fim,(f.d-u*f.nx-w*f.nz)/k);
     }
     const inicio=a+.063,final=fim-.379;
     if(final-inicio>.357){
       for(const z of [inicio,final]){
         bloco(F,madeira,x,.403,z,.189,1.363,.201);
         bloco(F,bronze,x,1.061,z,.231,.137,.239);
       }
       cabo(F,[x,.963,inicio],[x,.963,final],.124,.063,'c48956');
     }
   }
 }
}
function beira(cen,F,v,cantos){
 const a=cen.P.andar;
 F.em(v.x,v.y,v.z,0,v.t);
 const barras=(l,r)=>{
   const w=r-l;
   if(w<.035)return;
   const n=w>.81?max(1,round(w/4.913)):0;
   for(const [u,t] of [[l,n?l+.236:(l+r)/2],[r,n?r-.236:(l+r)/2]]){
     const [X,Z]=ponto(v,v.t,0,u),[x,z]=ponto(v,v.t,.226,t);
     const chave=round(X*1e4)+'/'+round(Z*1e4);
     if(!cantos.has(chave))cantos.set(chave,[]);
     cantos.get(chave).push([x,v.y+.94,z]);
   }
   if(!n){
     bloco(F,madeira,(l+r)*.5,.38,.226,min(w+.063,.23),1.367,.251);
     bloco(F,ferro,(l+r)*.5,.975,.226,min(w+.086,.284),.205,.281);
     return;
   }
   bloco(F,basalto,(l+r)*.5,-.201,.173,w-.165,.553,.572);
   bloco(F,a===2?'a66742':a?'be6040':geada,(l+r)*.5,.135,.199,w-.202,.154,.532);
   if(a===2){
      // Visto de dentro do Anel, o calor aparece entre as travessas,
      // abaixo do primeiro cabo e do lado de fora da faixa de luta.
      const h=v.y>5.8;
      bloco(F,ferro,(l+r)*.5,.257,.158,w-.214,.167,.309);
      for(let j=0;j<n;j++){
        const x=mist(l+.236,r-.236,(j+.5)/n);
        const d=(w-.472)/n-.393;
        if(d<.112)continue;
        bloco(F,h?'ff8035':'db5e39',x,.261,.005,d,.086,.058,h?1.351:.694);
      }
   }
   if(w>.81){
    for(let j=0;j<=n;j++){
      const x=mist(l+.236,r-.236,j/n),t=.226;
      bloco(F,a===2?ferro:madeira,x,.38,t,.233,1.367,.251);
      bloco(F,ferro,x,.97,t,.291,.207,.287);
      if(j===0||j===n)bloco(F,a?bronze:neve,x,1.093,t,.286,.09,.299);
      if(j>0){
        const u=mist(l+.236,r-.236,(j-1)/n);
        cabo(F,[u,.94,t],[x,.94,t],.26,.062,a===2?'976046':'c38c58');
        pau(F,ferro,[u,.363,t],[x,.363,t],.066,6);
      }
    }
   }
 };
 if(v.saida){barras(-v.w*.5,v.saida.esq);barras(v.saida.dir,v.w*.5);}
 else if(v.lote){const x=v.lote.lateral||0;barras(-v.w*.5,x-1.568);barras(x+1.568,v.w*.5);}
 else barras(-v.w*.5,v.w*.5);
 F.sai();
}
// Diante das portas a pista é plana. Os degraus de pedra sustentam o tabuleiro contínuo.
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const a=cen.P.andar,t=yaw(c),larg=c.meia,juntas=cen.lotes.filter(p=>p.i===i);
 const n=max(6,ceil((fim-ini)/1.47));
 for(const v of D){
   const l=v*(larg+.184);
   const g=juntas.find(p=>p.v===v);
   const partes=g?[[ini,g.u-1.942],[g.u+1.942,fim]]:[[ini,fim]];
   const inicio=ini-.471,final=fim+.471;
   for(const d of [inicio,final]){
     const dir=d===inicio?1:-1;
     const margem=lado(cen.P.salas[dir===1?c.a:c.b],l,dir);
     const extremidade=margem-dir*.936;
     const apoio=d+dir*1.683,dist=abs(apoio-extremidade);
     const h=min(cota(c,extremidade),cota(c,apoio));
     const [X,Z]=centro(c,(extremidade+apoio)*.5,l);
     F.em(X,h-.715,Z,0,t);
     bloco(F,basalto,0,-.379,0,.946,1.862,dist);
     bloco(F,'52637b',0,-1.788,0,.612,.962,dist-.316);
     pau(F,ferro,[0,-2.217,-dir*(dist*.5-.318)],[0,-1.189,dir*(dist*.5-.191)],.134,6);
     F.sai();
   }
   for(let j=0;j<n;j++){
     const u=mist(inicio,final,(j+.5)/n),d=(final-inicio)/n;
     F.em(...pt(l,u),0,t);
     bloco(F,j%2?'52566c':'575f77',0,a===0?-.364:!g||abs(g.u-u)>2.907?-.391:-.586,0,.629,.839,d-.008);
     if(!g||abs(g.u-u)>2.17)bloco(F,a===2?cobre:a?ferro:aco,0,.091,0,.686,.157,d-.012);
     bloco(F,ferro,0,-.694,0,.75,.161,d-.014);
     F.sai();
   }
   // As linhas de calor ficam dentro das laterais, abaixo do piso.
   if(a!==1)for(let j=0;j<n;j++){
     const A=pt(l+.319*v,mist(inicio,final,(j+.02)/n),-.213);
     const B=pt(l+.319*v,mist(inicio,final,(j+.98)/n),-.213);
     pau(F,a?'ff771a':'ffaa62',A,B,.061,5,1.33);
   }
   // Cabos inferiores presos aos encontros nas duas paredes.
   const cordao=[];
   for(let j=0;j<=16;j++){
     const u=mist(inicio,final,j/16),y=-.715-3.16*sin(PI*j/16);
     cordao.push(pt(l,u,y));
     if(j%2===1)pau(F,'9e6041',pt(l,u,-.427),pt(l,u,y),.086,5);
   }
   F.cor('76513c').curva(cordao,.149,7);
   for(const [r,s] of partes){
     const m=ceil((s-r)/4.976);
     for(let j=0;j<=m;j++){
       const u=mist(r+.24,s-.24,j/m),anterior=mist(r+.24,s-.24,(j-1)/m);
       const p=!j&&r===ini||j===m&&s===fim,h=p?1.923:1.178;
       F.em(...pt(l,u),0,t);
       bloco(F,a===1?madeira:ferro,0,h*.5-.38,0,p?.412:.269,h+.817,p?.429:.284);
       for(const y of [.317,h-.151])bloco(F,y<.5?ferro:bronze,0,y,0,p?.489:.326,.185,p?.49:.336);
       if(p){
         lampiao(F,0,h+.417,0,.947,a===2?'94ceff':'ffc875');
         bloco(F,ferro,0,h+.841,0,.331,.17,.339);
         bloco(F,a?cobre:neve,0,h+.972,0,.364,.105,.366);
       }else bloco(F,a?bronze:geada,0,h+.057,0,.29,.139,.296);
       F.sai();
       if(j>0){
         const q=j===1&&r===ini?1.74:1.019,hh=j===m&&s===fim?1.74:1.019;
         cabo(F,pt(l,anterior,q),pt(l,u,hh),.232,.083,'cf8b56');
         cabo(F,pt(l,anterior,.671),pt(l,u,.671),.16,.052,'89543b');
       }
     }
   }
 }
 // Travessas de carvalho aparafusadas à pedra.
 for(let j=0;j<n;j++){
   const u=mist(ini,fim,(j+.5)/n);
   F.em(...pt(0,u,-.538),0,t);
   bloco(F,madeira,0,0,0,2*larg+1.561,.304,.37);
   for(const v of D)bloco(F,bronze,(larg+.586)*v,0,0,.161,.328,.397);
   F.sai();
 }
 for(const p of juntas)marco(cen,p,F);
}
// Fraturas em feixes. Cada pé fica sob a margem e cada cabeça se
// encaixa no paredão. A pedra mais longa acompanha a vertical da carga.
function feixe(F,x,y,z,h,w,k,frio=true,detalhe=4){
 F.em(x,y,z,0,0,0,[w,1,w]);
 for(let j=0;j<detalhe;j++){
   const f=j/3-.5,dx=f*.886,l=.178+.044*cos(k+j*1.22),r=.291+.073*cos(k*.71+j*4.628);
   const altura=h*(.659+.272*cos(j*1.94+k));
   F.em(dx,0,.329*r,0,j*.431);
   F.cor(pedraFria[(j+k+300)%5]).lofa([[-.413,r*.88,r*1.33,0,-.041],
      [altura*.61,r*.85,r*1.1,0,.026],
      [altura,l,r*.921,-.049,-.057]],5,{t0:0});
   if(frio&&j===0){
     F.cor(geada).lofa([[altura-.593,l*.98,r*.946,-.047,-.061],[altura+.346,.052,.081,-.06,-.073]],5);
   }
   F.sai();
 }
 F.sai();
}
function cantaria(F,w,d,base,frio){
 const h=-base;
 if(h<6)return;
 for(const s of D){
   F.em(0,0,0,0,s>0?0:PI);
   for(const j of [-1,1]){
     feixe(F,w*.331*j,base,d*.5-.347,h-.662,min(w*.358,5.714),j+2*s,frio);
     feixe(F,w*.035*j,base,d*.5+.184,h*.751,min(w*.353,6.24),j+5*s,frio,3);
   }
   F.em(0,0,0,0,PI*.5);
   feixe(F,0,base,w*.5-.232,h-.753,d*.523,s*7,frio);
   F.sai().sai();
 }
}
function baseDaSala(F,u,b,a){
 const h=u.s.y-b;
 if(h<7)return;
 for(const [i,v] of u.pain.entries()){
   if(v.w<3.7||v.k||v.saida)continue;
   const w=min(v.w*.73,9.87);
   F.em(v.x,b,v.z,0,v.t);
   feixe(F,0,0,.247,h-1.419,w,i+u.s.id,!a,4);
   if((i+u.s.id)%3===0){
     // Tubulações levam calor das oficinas às paredes altas.
     const x=-w*.18;
     for(const d of D){
       bloco(F,d>0?ferro:'945636',x+d*.422,h*.5,2.611,.536,h*.961,.547);
       bloco(F,'fc7531',x+d*.422,h*.5,2.905,.174,h*.902,.064,.982);
     }
     for(let j=1;j<=4;j++){
       const y=h*j/4-.833;
       bloco(F,ferro,x,y,1.314,1.742,.426,3.822);
       bloco(F,cobre,x,y,3.234,1.861,.318,.12);
     }
   }
   F.sai();
 }
}
function rochedos(F,b,e,a,oficina){
 const n=ceil((e.leste-e.oeste)/6.14),m=ceil((e.sul-e.norte+135)/6.132);
 let linha;
 for(let j=0;j<=m;j++){
   const q=[];
   for(let i=0;i<=n;i++){
     const x=mist(e.oeste-4,e.leste+4,i/n),z=mist(e.norte-6,e.sul+129,j/m),
       r=.693+.28*sin(i*1.66+j*.984)+.182*sin(j*1.76-i*.624)+.23*cos(j*.313+i*.639);
     const u=min(abs(z-(e.sul+50+4.627*sin(.048*x))),abs(z-e.canal-3.462*sin(.054*x)));
     // Um anel de nós baixos garante que nenhum dos triângulos do
     // leito antigo entre nas duas bocas do canal escavado sob a oficina.
     let fator=1;
     if(oficina){
        const [u,v]=noMonte(oficina,x+e.x,z+e.z);
        fator=lim(max(abs(u)-26.6,abs(v-5.425)-13.159)/5.31,0,1);
     }
     const y=b-1.638+lim((u-9)/12.462,0,1)*(a===2?1.762:5.277)*max(.06,r)*fator;
     const p=[x,y,z];
     q.push(p);
     if(i&&linha){
       const c= y<b+.874?'44333e':r>.81?'454453':'353647';
       F.cor(c).tri(q[i-1],p,linha[i]);
       F.cor(c).tri(q[i-1],linha[i],linha[i-1]);
     }
   }
   linha=q;
 }
}
// Margens quentes, placas escuras de escória e veios de fogo irregulares.
// As duas bordas são amostradas da mesma linha em todos os segmentos.
function magma(F,x0,x1,z0,b,largura,curva){
 const n=ceil((x1-x0)/3.159);
 const ponto=(i,j)=>{
   const x=mist(x0,x1,i/n),u=sin(i*.877+1.971),v=sin(i*1.661+1.83),c=curva(x);
   const drift=sin(i*.368)*.23+u*.091;
   const z=[-1.272-.093*v,-.904-.083*u,-.736-.151*v,-.459+.081*u+.171*v,drift-.107+.09*u,drift+.08+.071*v,.572+.088*v+.135*u,.846+.057*v,.96+.081*u,1.265+.14*v];
   const ys=[-2,.197+.311*u,-.117,0,.018,.012,.012,-.137,.36+.15*u,-2];
   return [x,b+ys[j],z0+c+largura*z[j]];
 };
 for(let i=0;i<n;i++){
   for(let j=0;j<=8;j++){
     const orla=j<2||j>6,brasa=j===2||j===6;
     const mat=orla?(i%2?'5b3741':'58333c'):brasa?'c73a1a':j===4?(i%7>3?'ffa12f':'ff7d14'):j===3?'fa5716':'f2611d';
     const p=ponto(i,j),q=ponto(i+1,j),r=ponto(i+1,j+1),s=ponto(i,j+1);
     F.cor(mat,.124,orla?.104:brasa?.816:1.39).quad(p,s,r,q);
   }
   if(i%3===0)continue;
   const t=(i*3)%7,x=mist(x0,x1,(i+.437)/n),z=z0+curva(x),r=.439+.34*(i%4);
   F.em(x,b,z+largura*(i%2?.655:-.71),0,.685*i);
   F.cor('3b2c35').lofa([[-.53,r,r*.443],[.204,r*.843,r*.414],[.365,r*.481,r*.282]],6);
   F.sai();
 }
}
function varandas(cen,F,x,b,g,j,alto){
 F.em(x,b,g);
 const escolha=(j+300)%5;
 const k=escolha===2?.844:.972;
 const cor=alto?geada:'706370';
 // As casas geminadas encontram a rua por uma mesma varanda.
 laje(F,cor,0,.174,.619,16.63,7.966,.583);
 for(const s of D){
   F.em(s*3.782,.174,-.832,0,0,0,.861);
   abrigo(F,k,s>0?1+escolha%3:escolha%2+1,alto,j+(s+2),true);F.sai();
   const z=4.365;
   bloco(F,ferro,s*7.844,.607,z,.249,1.37,.314);
   bloco(F,bronze,s*1.452,.584,z,.184,1.37,.234);
   pau(F,'b07446',[s*7.844,1.168,z],[s*1.453,1.168,z],.083,5);
   if(!alto){
     for(const u of [2.77,6.58]){
       F.cor('393647').lofa([[-13.32,1.22,1.956,u*s,3.725],[-2.556,1.077,1.332,u*s,3.256],[-.381,1.683,1.538,u*s,3.21]],6);
     }
   }
 }
 laje(F,'88624a',0,.081,5.4,2.771,1.624,.361);
 F.sai();
}
function alinhamento(cen,F,w,indice,curva,alto,b){
 const n=max(3,floor((w-90)/26.5)),esp=(w-84)/n;
 for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*esp,g=curva(x),k=j+indice*3;
    const t=-atan2(curva(x+3)-curva(x-3),6);
    if(indice<2&&(j%3===1||j===0)||indice>1&&j%5===1){
       F.em(x,alto,g-19.6,0,t);
       torre(F,17.28+3.071*sin(j*3.126),.887,true);F.sai();
    }else if(k%3===0){
       F.em(x,0,g-19.6,0,t);varandas(cen,F,0,alto,0,j,true);F.sai();
    }else {
       for(let i=-1;i<=1;i++){
         const X=x+4.574*i;
         pinha(F,X,alto,curva(X)-20.497+1.137*i,6.222+1.937*sin(i*2.386+k));
       }
    }
    if(k%3===2){
      F.em(x,0,g-4.8,0,t);varandas(cen,F,0,b+19,0,j,false);F.sai();
    }else if(k%3===1){
      feixe(F,x,b+19,g-10.61,18.736,10.018,k,true,5);
      for(const s of D){
        F.em(x+8.32*s,b+19,curva(x+8.32*s)-6.119);
        abrigo(F,.876,1+(1+s)/2,false,k,true);F.sai();
      }
    }else {
      // A escada liga a via da Colunata ao Anel da Forja.
      const viga=max(...Array.from({length:21},(_,i)=>curva(x+i-10)))+1.932;
      F.em(x,b+6.4,viga);
      const a=12.6,m=52;
      for(let i=0;i<m;i++){
        const x=18.721*((i+.5)/m-.5),y=a*(i+1)/m;
        const l=x-18.721/(2*m),r=x+18.721/(2*m);
        F.cor(i%2?'725e5b':'826e62').quad([l,y,1.135],[r,y,1.135],[r,y,-1.135],[l,y,-1.135]);
        F.cor('6a5357').quad([l,y-.26,-1.135],[l,y-.26,1.135],[l,y,1.135],[l,y,-1.135]);
        for(const v of D){
          const q=[[l,y,v*1.135],[l,y-.476,v*1.135],[r,y-.223,v*1.135],[r,y,v*1.135]];
          F.quad(...(v>0?q:q.reverse()));
        }
      }
      F.em(0,6.013,0,0,0,atan2(12.6,18.721));
      bloco(F,ferro,0,0,0,hypot(18.721,12.6),.302,2.184);F.sai();
      for(const v of D)pau(F,bronze,[-9.17,1.301,v],[9.183,13.685,v],.085,5);
      for(const i of [0,13,26,39,51]){
        const x=18.721*((i+.5)/m-.5),y=a*(i+1)/m;
        for(const v of D)bloco(F,ferro,x,y+.491,v,.136,1.296,.169);
        if(i)blocoEntre(F,'393444',x,0,1.232,1.814,-.577,y-.297);
      }
      const d=viga-curva(x+10.796)+2.544;
      laje(F,'726765',10.796,12.586,1.133-d*.5,2.871,d,.487);
      for(const s of D)for(const t of [0,1])blocoEntre(F,'534958',10.796+.921*s,-t*(d-2.47),.453,.467,-.113,12.184);
      laje(F,'79685e',-10.746,.122,.496,2.771,3.272,.327);
      F.sai();
    }
    if(k%3===1){
      F.em(x,b+6.4,g+3.918,0,t);abrigo(F,1.13,1,false,k+1,true,true);F.sai();
    }
    if(k%4===2){
      const X=x-9;
      F.em(X,b+6.4,curva(X)+4.713);
      F.cor(pizarra).lofa([[-.522,1.264],[4.182,1.14],[8.38,.623]],7);
      F.cor('ef6533',.14,.84).lofa([[8.03,.799],[8.41,.746]],7);
      vapor(cen,F,0,8.37,0,2.348,10.775);F.sai();
    }
 }
}
// Recorte da planta, ao longo das duas margens do G. O abismo pertence ao
// cenário. Apenas as salas e as vias recebem o herói e a IA do jogo.
function chaoPedra(cen,F,p){
 const a=cen.P.andar,b=cen.nivel-p.y,w=p.w,d=p.d;
 const posto=p.k==='posto';
 macico(F,angulos(w,d),-.53,b-3.7,!a);
 cantaria(F,w,d,b-1.77,!a);
 laje(F,'333748',0,posto?-.3:-.149,0,w+.09,d+.094,.582);
 if(!posto)laje(F,!a?'7793a3':a===1?'8c756b':'574a50',0,0,0,w,d,.223);
 for(const s of D){
  for(const j of D){
    const x=s*(w*.5-.816),z=j*(d*.5-.091);
    bloco(F,ferro,x,-.708,z,.424,.775,.63);
    bloco(F,cobre,x,-.622,z,.47,.151,.66);
    if(!a)F.cor(gelo).lofa([[-2.347,.017,.018,x,z+.445*j],[-1.041,.174,.142,x,z+.338*j],[-.721,.238,.287,x,z+.17*j]],5);
  }
 }
}
// Pedra de sustentação em cinco fiadas. Arestas do topo horizontais fazem
// o encaixe do piso e os edifícios assentam na própria cornija.
function parede(cen,F,w,orientacao,indice){
 const a=cen.P.andar,n=ceil(w/4.49),b=cen.nivel,alto=b+40.4;
 const curva=x=>3.21*sin(.076*x+indice)+1.48*cos(.189*x+indice*.71);
 const fio=(x,j)=> {
   const canto=lim(1-(w*.5-abs(x))/37,0,1),f=1-canto;
   const g=f*curva(x),c=f*.496*cos(x*.3),r=f*sin(.356*x);
   const pico=24+f*(11*cos(.04*x)+7*sin(.133*x+3.7)+2.33*r+17*abs(sin(x*.062))**3);
   const valores=[[b-4,13+r],[b+2,11.82+c],[b+5.7,10+c],[b+6.4,10],[b+6.4,-.5],
   [b+11.19+r,-1+c],[b+18.6,-.17],[b+19,-.8],[b+19,-11.6],
   [b+26.9+r,-12.45+c],[alto-1,-12.6],[alto,-13.5],[alto,-25.5],
   [alto+3.3+r,-26.71],[alto+6+c,-28],[alto+6.84+c,-28.78],[alto+7+1.3*r,-34],
   [alto+7+.561*pico,-42+3.16*r],[alto+10+pico,-61-4*c]];
   const [y,z]=valores[j];
   return [x-Math.sign(x)*canto*(z+g),y,z+g];
 };
 let ultimo;
 for(let i=0;i<=n;i++){
   const x=w*(i/n-.5),p=Array.from({length:19},(_,j)=>fio(x,j));
   if(i)for(let j=0;j<18;j++){
      let c1=['333042','484257','373544','42505b','3a4555'][(i*3+j)%5],c2=c1;
      if(j===0)c1=c2='562f37';
      if(j===3)c1=c2='64525b';
      if(j===7)c1=c2='69616a';
      if(j===11)c1=c2=geada;
      if(j===10||j===13)c1=c2='548098';
      if(j>=14){c1=j===17&&i%3?'55768e':neve;c2=j===17&&i%3?'466883':'9ac3d1';}
      F.cor(c1).tri(ultimo[j],p[j],ultimo[j+1]);
      F.cor(c2).tri(p[j],p[j+1],ultimo[j+1]);
   }
   if(i>9&&i<n-9&&i%4===1){
     const z=curva(x);
     F.em(x,alto,z-26.9);
     F.cor('407988').lofa([[-1.6,2.3,1.4],[4.77,1.73,1.65],[6.418,1.124,1.171]],5);
     F.cor('9bc5d6').lofa([[4.927,1.831,1.682],[6.722,1.464,1.58],[7.322,1,1.31]],5);
     for(const s of D)F.cor('78b1c6').lofa([[2.652,.01,.01,s*.626,1.42],[5.39,.36,.44,s*.617,1.21]],4);
     F.sai();
   }
   ultimo=p;
 }
 alinhamento(cen,F,w,indice,curva,alto,b);
}
// Ponte alta com o arco apoiado nos dois maciços. Nas galerias, madeira e
// cabos acompanham a flecha. Todas as pontas encontram os dois cais.
function tabuleiro(F,w,h,l,arco,principal=false){
 const n=max(8,ceil(w/(principal?1.46:.89))),y=x=>h+arco*4*x*(1-x);
 for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n,dy=y(v)-y(u),d=w/n;
   F.em(0,(y(v)+y(u))*.5,w*((v+u)*.5-.5),-atan2(dy,d));
   const esp=principal?.725:.274;
   bloco(F,principal?(i%2?'495566':'506073'):(i%2?'7f5040':'93614a'),0,-esp*.5,0,l,esp,hypot(dy,d)-.006);
   if(principal)for(const s of D){
     bloco(F,ferro,s*l*.411,-.389,0,.768,.93,hypot(dy,d)-.013);
     bloco(F,'f69b54',s*l*.411,.089,0,.096,.051,hypot(dy,d)-.017,.873);
   }
   F.sai();
 }
 for(const s of D){
   const X=s*(l*.5-.226),p=(k,b)=>[X,y(k)+b,w*(k-.5)],m=ceil(w/3.56);
   const rumo=[];
   for(let i=0;i<=m;i++){
     const k=i/m;
     bloco(F,principal?ferro:madeira,...p(k,.497),.194,1.684,.19);
     bloco(F,bronze,...p(k,1.255),.226,.102,.236);
     rumo.push(p(k,-.361));
     if(i)for(const a of [.57,1.168])pau(F,a>.6?bronze:madeira,p((i-1)/m,a),p(k,a),principal?.088:.072,5);
   }
   F.cor(ferro).curva(rumo,principal?.42:.142,6);
   if(principal){
      for(let j=0;j<=16;j++){
        const k=j/16;
        rumo[j]=[X-.344*s,y(k)-.996-7.37*(1-4*k*(1-k)),w*(k-.5)];
        if(j%2===0&&j!==8)pau(F,'37475c',rumo[j],[X-.344*s,y(k)-.284,w*(k-.5)],.31,5);
      }
      F.cor('37465c').curva(rumo.slice(0,17),.693,7);
   }
   for(const j of D){
     bloco(F,ferro,X,h-.441,j*w*.5,.66,.441,2.838);
     pau(F,cobre,[X,h-2.3,j*(w*.5+1)],[X,h-.478,j*(w*.5-1.317)],.178);
   }
 }
}
function pontesSobreG(cen,F,e){
 const z=e.sul+51,x=(e.oeste+e.leste)*.5,b=cen.nivel;
 for(const [i,dx,d,h,l,arco] of [[0,0,63,b+40.4,8.62,3.67],[1,-33,52,b+19,3.846,-3.72],[2,27,39,b+6.4,3.58,-1.862]]){
   F.em(x+dx,0,z);tabuleiro(F,d,h,l,arco,!i);
   for(const j of D){
     F.em(0,h,j*(d+16)*.5,0,j===1?PI:0);
     const w=i?14.83:22.4;
     macico(F,angulos(w,16),-.381,b-h-5,!i);
     cantaria(F,w,16,b-h-2.58,!i);
     laje(F,i?'6c665e':geada,0,0,0,w,16,.55);
     if(!i)for(const v of D){
       F.em(7.62*v,0,-1.1);torre(F,13.14,.881,true);F.sai();
     }else{
       F.em(0,0,-3);abrigo(F,.961,1,false,i+j,true,i===2);F.sai();
     }
     // O acesso de manutenção segue a lateral das casas em cada margem.
     const cx=i?4.914:0;
     const comprimento=!i?9.2:i===1?8.42:8.37;
     F.em(cx,0,-8-comprimento*.5);tabuleiro(F,comprimento,0,2.687,-.71);F.sai();
     F.em(cx,0,-8-comprimento-5.28);
     macico(F,angulos(9.842,10.56),-.245,b-h-3.446,!i);
     laje(F,i?'57495b':'8eacbc',0,0,0,9.842,10.56,.453);
     F.em(0,0,-1.512);abrigo(F,.774,1+(i+j+3)%2,!i,i+2*j+4,true);F.sai();
     F.sai().sai();
   }
   F.sai();
 }
}
function garganta(cen,F){
 const e=cen.P.bacia.eixo,a=cen.P.andar,b=cen.nivel;
 const {oeste:u,leste:v,norte:n,sul:s}=e,x=(u+v)*.5,z=(s+n+116)*.5;
 laje(F,'302c39',x,b-2,z,v-u+250,s-n+361,7);
 for(const [i,X,Z,t,w] of [[0,x,n-6,0,v-u+14],[1,x,s+122,PI,v-u+14],[2,u-7,z,PI*.5,s-n+128],[3,v+7,z,-PI*.5,s-n+128]]){
   F.em(X,0,Z,0,t);parede(cen,F,w,i<2,i);F.sai();
 }
 // Três picos no quadrante noroeste, na entrada da Tumba Quebrada.
 for(const [X,Z,h] of [[u+12,n-72,112],[u+66,n-83,92],[u-66,n+41,86]]){
   F.em(X,b,Z);
   F.cor('385569').lofa([[-1,61,49],[45,49,39],[.86*h,19,16,-4,5],[h,1.6,1.9,-9,3]],8);
   F.cor('a7cad6').lofa([[.832*h,21.14,18.91,-3,4],[h,4.14,3.84,-9,3],[h+4,.7,.7,-10,2]],8);
   F.sai();
 }
 pontesSobreG(cen,F,e);
 leito(cen,F,e);
}
function leito(cen,F,e){
 const b=cen.nivel,z0=e.sul+50,curva=x=>4.627*sin(.048*x);
 const c=cen.P.corr[0];
 e.canal=centro(c,(c.sa+c.sb)*.5)[1]-e.z;
 rochedos(F,b,e,cen.P.andar,cen.P.bacia.forja?.anel);
 magma(F,e.oeste-8,e.leste+8,e.canal,b,6.773,x=>3.462*sin(.054*x));
 for(let x=e.oeste+13;x<e.leste;x+=24.8){
   vapor(cen,F,x,b,e.canal+3.462*sin(.054*x),2.721,17.734);
 }
 magma(F,e.oeste-11,e.leste+11,z0,b,8.98,curva);
 for(let i=0;i<11;i++){
   const x=mist(e.oeste,e.leste,(i+.312)/11);
   vapor(cen,F,x,b,z0+curva(x)+3.7*cos(i*2.45),2.03,10.538);
 }
}
// A Guarda da Geada leva o floco partido sobre uma lança. A mesma cor
// de lacre passa para as faixas das torres e os toldos junto à estrada.
const lacre='a73430',rubra='692331',latão='e9ae57',polares=['183c4c','283851','31334a','52424a'];
function insígnia(F,x,y,z,k){
 F.em(x,y,z,0,0,0,k);
 F.cor(latão,.31,.135).chapa([[0,-.92],[-.068,.49],[-.172,.504],[0,.94],[.172,.504],[.065,.49]],.067);
 for(const v of D)for(const d of [-1,0,1]){
   const h=.61*d;
   F.em(.131*v,.071,.056,0,0,v*h);
   bloco(F,'a7e3ea',.384*v,0,0,.764,.092,.05,.216);
   for(const t of D)pau(F,'d4ffff',[.403*v,0,.013],[.591*v,t*.169,.013],.047,4,.218);
   F.sai();
 }
 F.sai();
}
function pendao(F,x,y,z,k=1,emblema=false){
 F.em(x,y,z,0,0,0,k);
 bloco(F,latão,0,0,0,2.682,.133,.168);
 for(const v of D)bloco(F,ferro,v*.83,-.047,.035,.185,.346,.212);
 const ponta=[[0,-3.869],[-1.104,-3.061],[-1.104,0],[1.104,0],[1.104,-3.061]];
 F.cor(rubra).chapa(ponta,.113);
 F.em(0,-.096,.071,0,0,0,.937);
 F.cor(lacre).chapa(ponta,.07);
 for(const v of D)bloco(F,'d98a47',.969*v,-1.634,.043,.044,2.798,.033);
 if(emblema)insígnia(F,0,-1.424,.073,.981);
 else F.em(0,-1.553,.039).cor('eea564',.28,.15).chapa([[0,-.945],[-.532,.366],[0,.714],[.532,.366]],.058).sai();
 F.sai().sai();
}
function torre(F,h,k=1,longe=false){
 F.em(0,0,0,0,0,0,k);
 F.cor('333846').lofa([[-.231,4.26],[.643,4.33],[1.063,3.764],[h-2.54,3.417],[h-1.044,4.144],[h,4.132]],10);
 for(const y of [.79,h-1.54,h-.25])F.cor(y<1?ferro:bronze,.267).lofa([[y-.134,y<1?4.196:y<h-1?4.048:4.217],[y+.109,y<1?4.194:y<h-1?4.091:4.218]],10,{t0:0,t1:0});
 const m=floor(h/4);
 for(let j=0;j<10;j++){
   F.em(0,0,0,0,TAU*j/10);
   bloco(F,'445367',0,h+.731,3.59,1.451,1.53,.624);
   bloco(F,neve,0,h+1.549,3.577,1.522,.145,.731);
   if(!longe&&!(j%2))bloco(F,'ad713e',0,h+.707,3.941,.207,1.036,.092);
   if(!j&&!longe)porta(F,0,3.518,2.912,2.07);
   for(let i=!j&&!longe?1:0;i<m-1;i++){
     const y=2.463+i*3.982,z=mist(3.575,3.252,(y-1.06)/(h-3.6));
     if(j===0&&i===m-2||j===5&&i===m-2)continue;
     if(longe){
       F.cor('ffb666',.067,1.461).quad([-.27,y-.79,z+.191],[.27,y-.79,z+.191],[.27,y+.79,z+.12],[-.27,y+.79,z+.12]);
       continue;
     }
     bloco(F,'1e2232',0,y,z,.762,2.1,.493);
     bloco(F,'f28837',0,y,z+.254,.49,1.62,.069,1.04);
     bloco(F,luz,0,y+.195,z+.308,.327,1.049,.067,1.46);
   }
   if(!(j%2)&&!longe){
     bloco(F,ferro,.954,h*.5,3.503,.294,h-2,.444);
     bloco(F,cobre,.961,h*.5,3.731,.201,h-2.049,.115);
     for(let i=0;i<m-1;i++)bloco(F,'ff783e',.958,2.426+i*3.68,3.792,.163,1.874,.064,1.43);
   }
   if(j===0||!longe&&j===5)pendao(F,0,h-1.112,4.097,1.074,!longe);
   F.sai();
 }
 F.cor(ferro).lofa([[h-.117,.689],[h+1.262,.47],[h+1.833,1.175],[h+2.091,1.218]],8);
 F.cor('ffb844',.07,1.959).lofa([[h+2.081,1.17],[h+2.884,.792],[h+3.373,.041]],8);
 bloco(F,madeira,1.897,h+2.627,-1.442,.142,5.651,.162);
 F.em(1.939,h+5.354,-1.428,0,-.249);
 F.cor('c83e33').chapa([[0,0],[2.666,-.163],[3.663,-.833],[1.041,-1.394],[0,-1.316]],.083);
 F.sai().sai();
}
function abrigo(F,k,n,frio,j,longe=false,forja=false){
 F.em(0,0,0,0,0,0,k);
 const h=3.47*n,cor=polares[(j+8)%4],telha=frio?['315565','39555a','663837'][(j+4)%3]:forja?'733930':'7a3032';
 bloco(F,cor,0,h*.5-.077,0,7.05,h+.157,5.23);
 for(const v of D){
   if(!longe)bloco(F,ferro,v*3.316,h*.5,2.635,.461,h+.141,.451);
   if(!longe)bloco(F,cobre,v*3.316,h*.5,2.876,.122,h-.142,.084);
   for(let i=0;i<n;i++){
      const y=i*3.47+1.687;
      if(longe){
        const x=v*2.217;
        F.cor(i%2?'ffc674':'ffad5d',0,1.11).quad([x-.509,y-.755,2.638],[x+.509,y-.755,2.638],[x+.509,y+.755,2.638],[x-.509,y+.755,2.638]);
      }
      else{
        vidroQuente(F,v*2.217,y,2.676,1.263,1.533);
        F.em(3.546*v,y,0,0,PI*v*.5);vidroQuente(F,0,0,0,1.772,1.315);F.sai();
      }
   }
 }
 for(let i=1;i<n;i++){
   bloco(F,ferro,0,3.47*i,0,7.412,.248,5.786);
   if(!longe)vidroQuente(F,0,3.47*i+1.792,2.676,1.52,1.248);
 }
 if(!longe)porta(F,0,2.7);
 else bloco(F,forja?'ff9244':madeira,0,1.274,2.674,1.899,2.543,.163,forja?.842:0);
 F.cor(telha).lofa([[h,4.77,3.79],[h+.446,4.852,3.851],[h+2.238,2.34,1.227],[h+2.466,1.738,.599]],8,{e:7});
 if(frio)F.cor(neve).lofa([[h+.604,4.818,3.841],[h+2.404,2.437,1.352],[h+2.699,1.811,.843]],8,{e:7});
 bloco(F,ferro,-2.071,h+1.53,-1.11,.782,3.727,.815);
 bloco(F,frio?neve:cobre,-2.077,h+3.522,-1.114,1.133,.292,1.148);
 if(!longe){
   for(const v of D){
     pau(F,madeira,[v*2.96,h-1.033,2.82],[v*2.868,h+.282,3.412],.111,5);
     bloco(F,bronze,v*3.289,.629,2.655,.534,.257,.487);
     if(!frio)continue;
     for(let j=0;j<3;j++){
       const x=v*(1.66+.408*j);
       F.cor('8accdf',.16,.112).lofa([[h-.551-.313*cos(x*7),.014,.013,x,3.435],[h+.617,.121,.114,x,3.407]],5);
     }
   }
   if(n===1){bloco(F,madeira,0,2.991,2.84,2.976,.24,.622);lampiao(F,1.304,2.172,2.879,.856);}
   else pendao(F,0,h+.05,3.448,.784,true);
 }
 F.sai();
}
function balista(F,x,z,t){
 F.em(x,0,z,0,t);
 F.cor(basalto).lofa([[0,1.391],[.237,1.467],[1.347,.615]],9);
 F.cor(bronze,.17).lofa([[1.246,.772],[1.62,.847]],9);
 F.em(0,1.838,0,-.147);
 bloco(F,madeira,0,0,-.151,.787,.661,4.691);
 for(const v of D){
   pau(F,ferro,[v*.296,.185,-2.337],[v*.296,.185,2.34],.083,5);
   F.cor(pinho).curva([[0,0,1.344],[v*1.81,0,1.032],[v*3.117,0,.292]],[.239,.17,.104],6);
   pau(F,latão,[v*3.117,0,.292],[0,.218,-2.016],.033,5);
 }
 pau(F,'ccc2aa',[0,.317,-1.794],[0,.317,2.913],.11,6);
 F.cor(aco).curva([[0,.317,2.43],[0,.317,3.451]],[.337,.009],5);
 F.sai().sai();
}
function raiz(cen,F,nome){
 const g=new T.Group();
 g.name=nome;g.applyMatrix4(F.M);cen.g.add(g);return g;
}
function peca(cen,g,F,nome,x=0,y=0,z=0){
 const m=new T.Mesh(F.geo(),cen.materialFundo);
 m.name=nome;m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;g.add(m);return m;
}
function draconico(F,tipo,bracos=true,pernas=true){
 const kob=tipo==='kobold',zel=tipo==='zelkar',vig=tipo==='vigia',pele=kob?'ce854e':zel?'bd4b31':'9a3b37',pano=vig?'28546b':kob?'826242':'5e2529';
 const b=(...args)=>bloco(F,...args);
 if(pernas)for(const v of D){
   b(negro,v*.22,.143,.046,.351,.286,.528);
   b('7d5540',v*.221,.323,.032,.352,.186,.4);
   pau(F,ferro,[v*.23,.28,0],[v*.22,.98,-.066],.192,7);
   b(aco,v*.214,.534,.178,.274,.236,.114);
 }
 F.cor(pano,.04,.128).lofa([[.731,.482,.342],[.937,.466,.333],[1.27,.403,.313],[1.69,.542,.392],[1.793,.383,.262]],8);
 F.cor('522c24',0,.126).lofa([[.921,.481,.348],[1.07,.49,.354]],9);
 if(zel){
   F.em(0,.992,.37).cor('9c5632',.08,.126).chapa([[-.385,-.36],[-.412,.138],[-.315,.566],[.305,.566],[.417,.138],[.385,-.36]],.078,.041).sai();
   for(const v of D)pau(F,pinho,[v*.274,1.46,.375],[v*.302,1.728,.162],.066,5);
   for(let i=0;i<3;i++)b('d7a35e',.19+.069*i,.937,.413,.048,.194,.029,.21);
   b(ferro,-.324,.983,.386,.163,.238,.077);
 }else b(cobre,0,1.017,.353,.208,.137,.084);
 if(kob)F.cor(pele).curva([[0,.917,-.226],[.078,.429,-.654],[-.096,.364,-1.042],[-.119,.626,-1.328]],[.177,.14,.083,.011],6);
 if(zel)F.em(.114,.106,-.059);
 F.cor(pele,.06,.213).lofa([[1.645,.23],[1.87,.356,.354,0,.081],[2.146,.361,.397,0,.026],[2.356,.283,.325],[2.397,.198,.188]],8);
 b('ec9461',0,1.929,.334,.432,.246,.305,.269);
 b('76302a',0,1.849,.468,.381,.043,.072,.09);
 if(zel)F.sai();
 F.cor(vig?ferro:kob?'70533c':'762e29',.117).lofa([[1.703,.432,.431],[1.863,.441,.439],[1.921,.298,.312]],9);
 b(bronze,0,1.82,.437,.187,.206,.095,.26);
 for(const v of D){
   if(zel)F.em(.114,.106,-.059);
   F.em(v*.159,2.122,.379,0,v*.361);
   b('fff2c4',0,0,0,.161,.125,.086,.67);
   b('2b2024',v*-.022,.01,.041,.052,.136,.094);
   b('fffdee',.043*v,.036,.082,.04,.033,.034,.526);
   F.em(0,.096,.035,0,0,v*.212);
   b('511b22',0,0,0,.231,.057,.085);
   F.sai().sai();
   b('47242a',.097*v,1.991,.487,.047,.034,.027);
   F.cor('8e3631',.093,.118).curva([[.243*v,2.131,.003],[.473*v,2.163,-.162],[.629*v,2.284,-.267]],[.146,.098,.009],5);
   F.cor(osso,.133,.181).curva([[.221*v,2.227,-.056],[.282*v,2.434,-.183],[.363*v,2.587,-.41],[.397*v,2.693,-.436]],[.119,.089,.045,.006],6);
   if(zel)F.sai();
   F.em(v*.482,1.618,0,0,0,-.215*v);
   F.cor(vig?'4f7180':'713532',.238,.132).lofa([[-.155,.22,.269],[.014,.248,.315],[.16,.154,.198]],7);
   F.cor(bronze,.32,.202).lofa([[-.101,.257,.306],[-.041,.261,.332]],7);
   F.sai();
   if(!bracos)continue;
   const a=[.587*v,1.296,.148],t=vig&&v===1?[.672,1.384,.528]:[v*.383,1.197,.584];
   pau(F,pano,[.48*v,1.627,.052],a,.149,7);
   pau(F,'86503a',a,t,.118,7,.126);
   b('d5924a',...t,.234,.247,.223,.158);
 }
 if(vig){
   F.cor('425e6d',.214).lofa([[2.223,.388,.45],[2.432,.323,.325],[2.525,.113]],8);
   F.cor(bronze,.26,.117).lofa([[2.228,.401,.465],[2.288,.393,.45]],8);
   if(bracos){
     pau(F,ferro,[.669,0,.532],[.669,3.02,.532],.067,6);
     F.cor(sinal,.27,.211).lofa([[2.898,.167,.14,.669,.532],[3.557,.008,.013,.669,.532]],5);
   }
 }
 if(zel){
   F.em(.114,.106,-.059);
   F.cor('4b2927').lofa([[2.263,.374,.406],[2.414,.291,.337],[2.465,.195,.222]],8);
   for(const v of D){
     b(ferro,.178*v,2.337,.334,.283,.187,.107);
     b('85d5dc',v*.174,2.34,.404,.201,.126,.031,.49);
   }
   F.sai();
 }
}
function corvo(cen,F,x,y,z,j,k=1){
 F.em(x,y,z,0,-.285,0,k);
 const g=raiz(cen,F,'Corvo de Geada'),B=new Forma(732);
 F.sai();
 const b=(...args)=>bloco(B,...args);
 for(const v of D){
   b('453447',.131*v,.033,.029,.08,.066,.266);
   b('30303b',.129*v,.169,.016,.063,.256,.063);
   b('697386',.089*v,.356,-.449,.145,.09,.478);
 }
 b('8794a8',0,.431,.013,.41,.374,.521);
 b('b9cbd8',0,.579,.164,.381,.346,.342);
 b('bdccde',0,.781,.182,.394,.379,.39);
 b('8297a9',0,.945,.123,.387,.124,.291);
 b('232039',0,.741,.452,.228,.138,.229);
 b('16162c',0,.693,.604,.128,.111,.129);
 for(const v of D){
   b('2b3750',.191*v,.817,.287,.068,.123,.169);
   b('eab366',.212*v,.827,.316,.041,.078,.079,.511);
 }
 if(!j){
   b('e9b866',0,.645,.555,.051,.101,.044,.283);
   b(lacre,0,.571,.566,.268,.099,.049,.203);
 }
 peca(cen,g,B,'Plumagem de geada');
 const asas=D.map(v=>{
   const A=new Forma(735);
   for(let i=0;i<5;i++)bloco(A,['8ca2b2','8295aa','687889','43536a','274055'][i],v*(.063+.128*i),.006*i,.016-i*.047,.145,.136-.01*i,.571-.062*i);
   return peca(cen,g,A,'Asa',v*.204,.548,.149);
 });
 cen.movimentos.push(t=>{
   const u=lim(((t+1.05*j)%8.53-2.74)/3.167,0,1),a=j?0:sin(PI*u)**2;
   g.position.set(x-.213*a*sin(2*PI*u),y+a*(2.377+.115*sin(t*14)),z+2.212*a).applyMatrix4(g.userData.referencia);
   for(let i=0;i<2;i++){
     const v=D[i],q=min(1,a*8);
     asas[i].rotation.order='YXZ';asas[i].rotation.y=v*mist(1.246,0,q);
     asas[i].rotation.z=v*mist(-.203,.846*sin(t*14),q);
   }
   cen.sinais['corvo'+j]=a;
 });
 g.userData.referencia=F.M.clone();
}
function montaria(cen,F,x,z,t,k,anima){
 // Quatro membros. As garras de repouso suportam o peito, as duas asas
 // dobradas deixam a sela, as rédeas e o ferrão livres para o cavaleiro.
 F.em(x,0,z,0,t,0,k);
 const cor='1a4656',claro='56828b',gola='628c9f',marfim='ffd29a';
 F.cor(cor).lofa([[.804,.67,1.007],[1.462,1.234,1.512],[2.584,1.131,1.36],[2.928,.746,.813]],8,{e:3});
 F.cor(claro).curva([[0,1.763,.773],[0,2.622,1.269],[0,3.24,1.17],[0,3.573,1.376]],[.877,.626,.537,.487],7);
 F.cor(cor).lofa([[3.094,.494,.537,0,1.575],[3.477,.677,.753,0,1.672],[3.956,.679,.732,0,1.587],[4.131,.512,.569,0,1.485]],7,{e:4});
 bloco(F,claro,0,3.498,2.335,.93,.59,1.078);
 bloco(F,'456372',0,3.255,2.279,.877,.258,1.037);
 bloco(F,negro,0,3.347,2.786,.856,.07,.201);
 F.cor(cor).curva([[0,1.682,-1],[.538,1.283,-1.885],[.934,.73,-2.847],[.606,.451,-3.528],[-.384,.572,-3.981],[-1.487,1.001,-3.648]],[.786,.599,.415,.288,.211,.12],6);
 F.cor('7ccde4',.31,.172).curva([[-1.19,.89,-3.826],[-1.573,1.081,-3.611],[-1.869,1.568,-3.011]],[.246,.32,.013],5);
 for(const v of D){
   F.cor(claro).curva([[v*.621,1.872,-.42],[1.154*v,1.228,-.237],[1.132*v,.852,-.339],[v*1.045,.313,.209]],[.592,.487,.265,.252],7);
   bloco(F,'1e3946',v*1.035,.197,.433,.823,.394,1.141);
   for(const i of [-1,0,1])bloco(F,marfim,v*1.039+i*.297,.123,.998,.178,.246,.376);
   F.cor(marfim).curva([[.443*v,3.84,1.275],[.811*v,4.212,.928],[1.201*v,4.49,.162]],[.227,.18,.01],6);
   F.em(.496*v,3.811,2.119,0,v*.48,v*.133);
   bloco(F,negro,0,0,0,.44,.289,.27);
   bloco(F,'9cf7ff',0,-.007,.153,.351,.236,.111,1.02);
   bloco(F,'16252e',-.053*v,0,.226,.078,.229,.068);
   bloco(F,'e7fffc',.037*v,.019,.266,.067,.066,.046,.869);
   bloco(F,'608dab',0,.161,.013,.516,.112,.338,.063);F.sai();
   bloco(F,negro,.246*v,3.724,2.832,.134,.077,.132);
   for(let j=0;j<3;j++){
     F.cor(j===1?claro:'547490').curva([[v*.414,3.591-j*.169,1.363],[v*.704,3.726-j*.121,.963],[v*.855,3.815-j*.148,.661]],[.194,.131,.02],5);
     F.cor('6f91a1').lofa([[1.698+j*.286,.233,.393,v*.519,1.483],[1.948+j*.289,.276,.381,v*.503,1.454],[2.13+j*.309,.196,.27,v*.478,1.337]],6);
   }
   for(const j of [-1,0,1])F.cor('294358').curva([[.417*v,3.892,1.1+j*.124],[.667*v,4.209,1.053+j*.147],[.811*v,4.331,.976+j*.169]],[.151,.116,.01],5);
   pau(F,marfim,[v*.356,3.419,2.717],[v*.35,3.144,2.821],.065,5);
   pau(F,marfim,[v*.356,3.419,2.337],[v*.35,3.21,2.422],.047,5);
   cabo(F,[v*.513,3.376,2.285],[v*.573,2.938,-.262],.761,.052,cobre);
   const A=anima?new Forma(381):F;
   if(!anima)A.em(v*.786,2.168,.447);
   const ombro=[0,0,0],cotovelo=[.965*v,.483,-1.095],dedo=[1.422*v,1.343,-.17];
   A.cor(cor).curva([ombro,cotovelo,dedo],[.356,.245,.176],7);
   A.cor(claro).curva([cotovelo,[v*1.262,1.017,-.536],dedo],[.214,.153,.117],6);
   A.cor(marfim).curva([dedo,[v*1.448,1.618,.036],[v*1.46,1.636,.331]],[.168,.116,.014],5);
   const pontas=[[.102,-.862,-1.716],[.713,-1.13,-2.834],[1.376,-.734,-3.771],[1.894,.117,-4.253],[2.15,.933,-3.921],[2.174,1.488,-2.997]].map(([i,y,z])=>[v*i,y,z]);
   const dedos=pontas.map(([x,y,z],i)=>{
     const u=[mist(dedo[0],x,.397)+v*.37,mist(dedo[1],y,.413)+.151,mist(dedo[2],z,.398)];
     const w=[mist(dedo[0],x,.746)+v*.275,mist(dedo[1],y,.748)+.082,mist(dedo[2],z,.694)];
     const falanges=[dedo,u,w,[x,y,z]];
     A.cor(i%2?cor:'285773').curva(falanges,[.154,.117,.081,.035],6);
     return falanges;
   });
   for(let j=1;j<dedos.length;j++){
      const a=dedos[j-1],b=dedos[j];
      const dobra=a.map((p,i)=>p.map((c,d)=>(c+b[i][d])*.5+(i===0?0:d===0?-v*(i===3?.214:.131):d===2&&i===3?.353:.014)));
      for(let i=0;i<3;i++){
        for(const [k,m,t] of [[a,dobra,'4284a1'],[dobra,b,'70adc0']]){
          const q=[k[i],m[i],m[i+1],k[i+1]];
          A.cor(t,0,.119).quad(...q);A.quad(...q.reverse());
        }
      }
   }
   if(anima){
     const g=raiz(cen,F,'Wyvern de Patrulha');
     const asa=peca(cen,g,A,'Asa dobrada',v*.786,2.168,.447);
     cen.movimentos.push(t=>{asa.rotation.z=v*(.048+.074*sin(1.67*t));});
   }else A.sai();
 }
 // Arção, peitoral, estribos e rédea presos à sela da patrulha.
 F.cor('993331').lofa([[2.232,1.228,.917,0,-.331],[2.617,1.25,1.03,0,-.293],[2.931,.922,.948,0,-.284]],8,{e:4});
 for(const v of D){
   F.cor('633830').curva([[v*.721,2.826,-.642],[v*1.228,2.536,-.227],[1.237*v,1.653,.153],[v*.717,1.029,.466],[0,.863,.576]],[.173,.167,.13,.118,.116],5);
   bloco(F,latão,v*1.279,2.153,.064,.115,.272,.33);
   pau(F,ferro,[1.294*v,2.137,.066],[1.412*v,1.443,.306],.048,5);
   F.em(v*1.412,1.25,.311,0,0,PI*.5);aro(F,bronze,0,0,0,.234,.044,9);F.sai();
 }
 bloco(F,'732e24',0,2.834,-.498,1.548,.393,1.477);
 bloco(F,'9f5131',0,3.103,-1.072,1.431,.296,.354);
 bloco(F,bronze,0,2.95,.127,1.621,.283,.312);
 F.sai();
}
// Contato de trabalho medido em coordenadas locais de cada marco.
const vetor=p=>[p.x,p.y,p.z];
function mundo(p,q){
 const [x,z]=ponto(p,p.t,q.z,q.x);return {x,y:p.y+q.y,z};
}
function peZelkar(cen,F,p){
 F.em(...vetor(p.zelkar));
 draconico(F,'zelkar',false);
 // O ferreiro toca apenas o topo do pino. A mão vem por cima da folha.
 const x=p.mao.x-p.zelkar.x,y=p.mao.y-p.zelkar.y,z=p.mao.z-p.zelkar.z;
 const ombro=[-.48,1.625,0],cotovelo=[-.676,1.834,.351],punho=[-.312,y+.106,z-.022];
 pau(F,'833426',ombro,cotovelo,.167,7,.193);
 pau(F,'624339',cotovelo,punho,.139,7,.105);
 pau(F,bronze,[-.424,y+.059,z-.099],[-.361,y+.096,z-.064],.159,8);
 bloco(F,'8e522d',-.233,y+.134,z,.246,.191,.195,.134);
 bloco(F,'e2a167',-.091,y+.127,z,.212,.089,.082,.369);
 bloco(F,'eeb476',x,y+.079,z,.08,.158,.075,.471);
 const b=[.652,1.278,.224],d=[.602,1.346,.366];
 pau(F,'833426',[.48,1.61,0],b,.163,7,.133);
 pau(F,'573937',b,d,.119,7,.156);
 bloco(F,'bb7f49',...d,.214,.202,.169,.079);
 F.sai();
 cen.oficios.push({nome:'Zelkar',pe:mundo(p,p.zelkar),mao:mundo(p,p.mao),lado:p.k});
}
function cabina(cen,F,lote){
 // O segundo trecho mostra a mesma máquina vista da parada de baixo.
 // As duas docas de serviço têm porta, guarda e ligação na rocha.
 const alto=cen.P.andar===1?12:0;
 const p=lote.maquina={...lote,y:lote.y+alto};
 F.em(0,alto,0);
 sistema(cen,F,p);
 F.sai();
 lote.soleira=alto?{x:0,y:0,z:8.114,largura:3.30}:p.superior;
}
function sistema(cen,F,p){
 B.MARCOS.x25(cen,F,p);
 if(!p.montarMovel)return;
 const g=raiz(cen,F,'Plataforma de Contrapeso'),maquina=p.montarMovel(g);
 cen.elevador=maquina;
 cen.movimentos.push(t=>{
    const e=maquina.atualizar(t);
    cen.sinais.carga=[e.curso,e.alto,e.baixo,e.comprimentos[0],e.comprimentos[1]];
 });
 // O operador, à parte da carga, segura a borda externa da roda.
 F.em(...vetor(p.operador),0,-PI*.5,0,.836);
 draconico(F,'kobold',false);F.sai();
 for(const [i,q] of p.maos.entries()){
   const v=i===0?-1:1,x=p.operador.x;
   const u=[x,1.368,p.operador.z+v*.421],a=[x-.243,q.y-.114,q.z+v*.324];
   const b=[q.x+.078,q.y,q.z];
   pau(F,'9a512b',u,a,.117,7);pau(F,'734835',a,b,.091,6);
   bloco(F,'dc9152',...b,.156,.163,.173,.13);
 }
 cen.oficios.push({nome:'Operador',pe:mundo(p,p.operador),maos:p.maos.map(q=>mundo(p,q)),lado:p.k});
 // Os contrafortes apoiam toda a superfície das duas placas e não cruzam
 // o curso vertical da cabine de minério ou o do contrapeso.
 const y=cen.nivel-p.y;
 blocoEntre(F,'344454',0,-6.608,10.263,2.216,y-2,6.782);
 blocoEntre(F,'262836',0,-1.852,8.146,7.296,y-2,-13.8);
 laje(F,cen.P.andar?pedra:geada,0,6.934,-6.655,10.361,2.376,.161);
 for(const v of D){
   const x=7.711*v;
   F.em(x,0,-4.041);
   macico(F,angulos(4.643,6.371),-.276,y-2,false);
   laje(F,basalto,0,0,0,4.642,6.371,.433);
   feixe(F,.127,0,-3.043,12.19,3.834,5+v,true);
   F.sai();
   F.em(0,0,-6.676,0,v*PI*.5);
   pau(F,ferro,[0,-10,4.61],[0,6.56,4.61],.379,7);
   F.sai();
 }
 // Laje contígua à parada baixa e baia de triagem. A guarda lateral
 // se interrompe na largura útil da cabine, com desembarque em +Z.
 laje(F,'625253',4.379,-12,6.807,12.502,2.614,.583);
 for(const z of [5.696,7.933]){
   const l=z<7||cen.P.andar?1.719:-1.732;
   for(const x of [l,4.137,8.412])bloco(F,ferro,x,-11.558,z,.156,1.387,.147);
   pau(F,cobre,[l,-10.961,z],[8.412,-10.961,z],.086);
 }
 bloco(F,ferro,-1.732,-11.558,5.696,.167,1.413,.161);
 if(cen.P.andar)bloco(F,ferro,-1.732,-11.558,7.933,.167,1.413,.161);
 pau(F,cobre,[-1.732,-11.013,5.696],[-1.732,-11.013,7.933],.084);
 for(const x of [-1.175,3.714,8.824])blocoEntre(F,'383642',x,6.861,1.23,1.812,y-2,-12.492);
 blocoEntre(F,'3d414a',9.142,2.931,2.774,4.127,y-2,-11.875);
 bloco(F,ferro,9.142,-10.336,4.815,2.421,3.152,.443);
 F.em(9.311,-12,5.126);porta(F,0,0,2.734,1.413);F.sai();
 F.em(7.276,-12,6.975,0,-PI*.47,0,.562);draconico(F,'kobold');F.sai();
 bloco(F,madeira,10.526,-10.581,6.631,.228,3.221,2.602);
 for(const x of [7.908,10.451]){
   bloco(F,ferro,x,-10.283,4.931,.284,3.432,.449);
   lampiao(F,x,-9.513,5.32,.954);
 }
 laje(F,basalto,9.138,-8.324,3.411,3.006,7.33,.436);
 for(const x of [7.951,10.31])blocoEntre(F,ferro,x,6.89,.267,.318,-12,-8.736);
 if(cen.P.andar){
   laje(F,'785e51',4.379,0,6.807,12.502,2.614,.583);
   for(const [ino,fim,z] of [[-1.732,1.736,7.933],[1.736,5.417,7.933],[5.417,8.412,7.933],
     [1.719,4.989,5.696],[4.989,7.841,5.696]]){
      for(const l of (ino===-1.732||ino===1.719?[ino,fim]:[fim]))
         bloco(F,ferro,l,.447,z,.146,1.375,.153);
      pau(F,cobre,[ino,1.049,z],[fim,1.049,z],.086);
   }
   bloco(F,ferro,-1.732,.447,5.696,.167,1.361,.161);
   pau(F,cobre,[-1.732,1.002,5.696],[-1.732,1.002,7.933],.081);
   for(const x of [-1.175,3.714,7.319]){
     blocoEntre(F,ferro,x,7.684,.273,.312,-12,-.417);
     pau(F,cobre,[x,-3.92,7.681],[x+1.615,-.512,7.681],.123);
   }
   casaDaCarga(F);
 }
}
function casaDaCarga(F){

   blocoEntre(F,'3b4051',9.142,2.931,2.774,4.127,-8.523,4.014);
   bloco(F,ferro,9.142,1.615,4.815,2.421,3.238,.427);
   F.em(9.311,0,5.126);porta(F,0,0,2.734,1.413);F.sai();
   bloco(F,madeira,10.526,1.69,6.631,.228,3.421,2.602);
   for(const x of [7.908,10.451]){
     bloco(F,ferro,x,1.817,4.931,.284,3.728,.449);
     lampiao(F,x,2.487,5.32,.954);
   }
   laje(F,basalto,9.138,4.259,3.851,3.006,6.935,.436);
   for(const x of [7.951,10.31]){
     blocoEntre(F,ferro,x,6.89,.267,.318,-.07,3.847);
     blocoEntre(F,ferro,x,6.89,.326,.373,-8.411,-.472);
   }
}
// O calor escapa da rachadura real do duto pelo lado de fora da guarda.
// O filete se deposita uma vez e a pluma cessa quando o ferro esfria.
const suave=u=>{u=lim(u,0,1);return u*u*(3-2*u)};
function entre3(a,b,t){return a.map((v,i)=>mist(v,b[i],t));}
function cordao(cen,F,p){
 const g=raiz(cen,F,'Baia de serviço'),linha=p.fenda.linha.map(vetor),mao=vetor(p.ferramenta.de);
 const yaw=atan2(p.solda.x-p.zelkar.x,p.solda.z-p.zelkar.z),v=p.zelkar;
 F.em(v.x,v.y,v.z,0,yaw);
 draconico(F,'zelkar',false);
 const xyz=(x,y,z)=>[v.x+cos(yaw)*x+sin(yaw)*z,v.y+y,v.z-sin(yaw)*x+cos(yaw)*z];
 F.sai();
 for(const d of D){
   const a=xyz(.491*d,1.593,.028),b=xyz(d*.539,1.277,.18),q=mao.map((x,j)=>x+(j===1?.074*d:0));
   pau(F,'8c4936',a,b,.156,7,.136);pau(F,'5f3432',b,q,.128,7,.141);
   bloco(F,'b77442',...q,.219,.154,.174,.147);
 }
 // A extremidade do ferro percorre os sete pontos da fratura. A base
 // fica no mesmo punho, acima da guarda de manutenção durante toda a solda.
 const A=new Forma(654),S=new Forma(894),E=new Forma(654);
 A.cor(ferro,.45).lofa([[0,.093],[.41,.083],[.72,.058],[.96,.022],[1,.01]],7);
 A.cor('dc8641',.27,.237).lofa([[.17,.107],[.321,.101]],7);
 const ferramenta=peca(cen,g,A,'Ferro de solda',...mao);
 // O metal preenche os 10,4 cm entre as duas bordas. A costura
 // fica nivelada nas laterais e convexa no centro, com 48 escamas.
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const borda=t=>{
      const [x,y,z]=entre3(linha[j],linha[j+1],t);
      return [[x-.052,y,z],[x-.026,y,z+.031],[x+.026,y,z+.031],[x+.052,y,z]];
   };
   const a=borda(i/8),b=borda((i+1)/8);
   S.cor(i%2?'b17851':'cf8950',.42,.195);
   for(let l=0;l<=2;l++)S.quad(a[l],a[l+1],b[l+1],b[l]);
 }
 const junta=peca(cen,g,S,'Filete de solda');
 E.cor('ffe6b3',.18,2.31).bola(.108,.113,.112,7,5);
 const ponto=peca(cen,g,E,'Contato');
 // No rasgo do pavimento, o brilho corre até o bordo do adro uma vez.
 const percurso=5.786,material=new T.MeshBasicMaterial({color:0xffbb62,transparent:true,depthWrite:false});
 const reflexos=p.veia.map(v=>{
   const m=new T.Mesh(new T.BoxGeometry(.217,.031,.853),material);
   m.position.set(v.x,.012,v.z);g.add(m);
   return m;
 });
 const faíscas=new T.InstancedMesh(new T.OctahedronGeometry(.021),new T.MeshBasicMaterial({color:0xffc551}),13);
 g.add(faíscas);faíscas.frustumCulled=false;
 const objeto=new T.Object3D();
 const de=new T.Vector3(...mao),vetorY=new T.Vector3(0,1,0),dir=new T.Vector3();
 const arco=new T.Vector3(...vetor(p.solda)).applyMatrix4(F.M);
 const luz=new T.PointLight(0xff924a,.002,3.21);luz.position.set(p.solda.x,p.solda.y+.084,p.solda.z+.401);g.add(luz);
 vapor(cen,F,p.solda.x,p.solda.y,p.solda.z,.672,1.361,0xa9dafa);
 const pluma=cen.vapores.at(-1);
 pluma.normal=new T.Vector3(1,.116,.319).transformDirection(F.M);
 const andamento=cen.servico={inicio:null,fechada:false};
 // Só começa na aproximação pela via, antes de alcançar a fenda.
 const gesto=t=>{
   const h=cen.batalha?.her;
   if(h&&andamento.inicio===null&&hypot(h.x-arco.x,h.z-arco.z)<19.685)andamento.inicio=t;
   const dt=andamento.inicio===null?0:max(0,t-andamento.inicio);
   const q=suave((dt-.309)/3.475),k=q*6,i=min(5,floor(k)),u=k-i;
   const contacto=entre3(linha[i],linha[i+1],u),terminou=dt>3.784;
   const ponta=contacto.slice();ponta[2]+=.119*suave((dt-3.784)/.881);
   dir.set(...ponta).sub(de);
   ferramenta.scale.y=dir.length();ferramenta.quaternion.setFromUnitVectors(vetorY,dir.normalize());
   ponto.position.set(...contacto);ponto.visible=q>0&&!terminou;
   ponto.scale.setScalar(.913+.198*sin(34*t));
   junta.geometry.setDrawRange(0,18*floor(k*8));
   const pulso=lim((dt-3.619)/1.38,0,1);
   const brilho=sin(PI*pulso)**.693;
   material.opacity=.902*brilho;
   for(const m of reflexos){
      m.position.z=1.485+pulso*percurso;m.visible=brilho>.001;
   }
   pluma.fator=1-suave((dt-2.172)/1.701);
   luz.position.set(...contacto);luz.position.z+=.222;
   luz.intensity=(ponto.visible?1.576+.659*sin(26*t):.021)+brilho*1.626;
   faíscas.visible=ponto.visible;
   for(let j=0;j<13;j++){
     const v=(j*.214+t*2.131)%1;
     objeto.position.copy(ponto.position);objeto.position.x+=v*(.374+.431*abs(sin(j)));
     objeto.position.y+=v*(1.787*cos(j*7.214)-1.798*v);
     objeto.position.z+=v*(.757+.286*cos(j*1.233));
     objeto.scale.set(1-v,1-v,3*(1-v));objeto.updateMatrix();faíscas.setMatrixAt(j,objeto.matrix);
   }
   faíscas.instanceMatrix.needsUpdate=true;andamento.fechada=terminou;
   const erro=terminou?0:new T.Vector3(0,1,0).applyQuaternion(ferramenta.quaternion).multiplyScalar(ferramenta.scale.y).add(de).distanceTo(ponto.position);
   cen.sinais.solda={dt,q,terminou,pluma:pluma.fator,brilho,erro,ponta,filete:junta.geometry.drawRange.count};
 };
 gesto(0);cen.movimentos.push(gesto);
 cen.oficios.push({nome:'Zelkar',pe:mundo(p,v),mao:mundo(p,p.ferramenta.de),lado:p.k});
}
function templo(cen,F,lote){
 const p=lote.camara={...lote,y:lote.y+3.2};
 F.em(0,3.2,0);camara(cen,F,p);F.sai();
 // O adro se eleva, a baia aparece na altura de quem cruza a via.
 // O primeiro patamar nivela as tábuas em declive. O segundo toca o portal.
 lote.soleira={x:0,y:0,z:15.456,largura:3.36};
 laje(F,basalto,0,0,14.774,3.36,1.364,.372);
 laje(F,'82645a',0,3.2,8.386,3.36,1.172,.391);
 F.em(0,0,0);
 corredorDePedra(F,3.36,0,14.092,16,3.2,.32);
 const h=cen.nivel-lote.y;
 for(const x of D){
    guarda(F,x*1.587,7.949,x*1.587,8.826,3.2);
    guarda(F,x*1.587,14.282,x*1.587,15.341,0);
    for(const z of [8.427,11.432,14.628])
       blocoEntre(F,'393a4a',x*1.126,z,.832,1.011,h-2,z<9?2.978:-.243);
    pau(F,cobre,[x*1.224,-1.961,8.462],[x*1.224,-.257,11.472],.211);
    pau(F,cobre,[x*1.224,-1.964,11.294],[x*1.224,-.25,14.542],.218);
 }
 laje(F,'433947',0,-.044,11.512,3.36,5.262,.384);
 F.sai();
}
function camara(cen,F,p){
 B.MARCOS.x25(cen,F,p);
 const h=cen.nivel-p.y;
 F.em(0,0,-.113);macico(F,angulos(20.583,15.324),-5.84,h-2.9);F.sai();
 laje(F,'343043',0,-5.53,-.113,20.704,15.51,.739);
 F.em(0,-5.53,-.113);cantaria(F,20.37,15.233,h+5.53,false);F.sai();
 blocoEntre(F,'363342',0,-8.328,20.606,1.056,h-.843,-.394);
 cordao(cen,F,p);
}
// Na Colunata vê-se luz sobre os beirais, as residências da fiada média
// e a forja muito abaixo das bases. A escada chega ao adro entre as varandas.
function guarda(F,x,z,u,v,y,n=1){
 for(let i=0;i<=n;i++){
   const q=mist(x,u,i/n),r=mist(z,v,i/n);
   bloco(F,ferro,q,y+.486,r,.17,1.312,.186);
   bloco(F,bronze,q,y+1.118,r,.206,.142,.239);
 }
 for(const h of [.361,1.023])pau(F,h<.4?madeira:cobre,[x,y+h,z],[u,y+h,v],.085,6);
}
function morador(F,x,y,z,t,k,tipo='kobold'){
 F.em(x,y,z,0,t,0,k);draconico(F,tipo);F.sai();
}
function corredorDePedra(F,largura,y,z,n,h,d){
 const l=largura*.5;
 for(let i=0;i<n;i++){
   const a=z-(i+.5)*d,b=y+h*(i+1)/n;
   laje(F,i%2?'887470':'796b6b',0,b,a,largura,d,b-y+.094);
   for(const v of D)if(i%7===0||i===n-1)
     bloco(F,ferro,v*(l-.093),b+.442,a,.177,1.351,.182);
 }
 for(const v of D){
   const x=v*(l-.093);
   pau(F,'d59958',[x,y+h/n+1.041,z-d*.5],[x,y+h+1.041,z-(n-.5)*d],.082,6);
   if(h>4)for(let i=1;i<n;i+=4){
      const b=z-(i+.5)*d;
      bloco(F,latão,v*(l-.261),y+(i+1)*h/n+.009,b,.226,.048,d*.68,.074);
   }
 }
}
function colunata(cen,F,p){
 const h=6.08;
 for(const v of D){
   // Nove colunas em cada metade. A forma vem da fratura do basalto,
   // com veios escuros e placa de memória sobre a coluna da frente.
   for(let i=0;i<9;i++){
     const x=v*(3.584+3.623*(i%3)),z=5.364*(1-floor(i/3));
     F.em(x,0,z,0,.238*sin(i*6.711+v));
     const r=1.209+.145*sin(i*1.355-v),a=.178*cos(i*5.112);
     F.cor(i%2?'262439':'343043').lofa([[-.332,r*1.11,r*1.197],
       [.604,r,r*.962],[2.681+a,r*.791,r*.878,a*.63,.081],
       [4.717+a,r*.733,r*.821,-.117,-a],[5.163,r*.856,r*.902],
       [5.881,r*1.122,r*1.068]],6);
     F.cor('4a4151').lofa([[.047,r*1.213],[.43,r*1.167]],6);
     F.cor('876046').lofa([[4.993,r*.903],[5.124,r*.943]],6);
     if(i<3){
       bloco(F,ferro,0,1.775,r*.878,1.09,1.454,.464);
       bloco(F,'805340',0,1.775,r*1.065,.896,1.238,.084);
       for(let j=0;j<5;j++)bloco(F,'c99558',0,1.368+.206*j,r*1.103,.479+.112*sin(j*7.883),.066,.047,.241);
     }
     F.sai();
   }
   const x=7.192*v;
   laje(F,basalto,x,h-.143,0,10.039,15.433,.554);
   laje(F,'966a4b',x,h,0,10.036,15.431,.176);
   for(const q of [-.718,-.386]){
     bloco(F,q<-.5?ferro:cobre,x,h+q,7.531,10.013,.212,.467);
   }
   guarda(F,v*2.416,7.438,v*11.96,7.438,h,3);
   guarda(F,v*2.416,7.145,v*2.416,-5.621,h,4);
   guarda(F,v*11.956,7.151,v*11.956,-6.568,h,4);
   for(const z of [.829,6.198])for(const i of [-3.622,3.622])
      pau(F,madeira,[x+i,h-1.521,z-.847],[x+i,h-.512,z+.463],.157,5);
   for(const i of D){
     const u=x+i*3.691;
     bloco(F,madeira,u,h+1.639,2.176,.209,3.616,.211);
     lampiao(F,u,h+2.69,2.374,.948);
     pau(F,madeira,[u,h+2.593,2.17],[u,h+3.291,.318],.111,6);
   }
   laje(F,'406871',x,h+3.611,1.472,7.667,2.368,.324);
   F.em(x,h,-2.383);abrigo(F,.987,v>0?1:2,false,v+4);F.sai();
   morador(F,x+2.261*v,h,5.767,-.82*v,.893,v<0?'vigia':'kobold');
   morador(F,x-1.125*v,h,4.685,.913*v,.757);
   for(let i=0;i<2;i++)cesto(F,x+2.426*v,h,1.164+i*1.184,.72+.11*i);
   // Duas luzes sob a varanda localizam as entradas entre pilares.
   for(const i of [-1.773,1.773]){
     bloco(F,cobre,x+i,5.014,5.622,.081,.861,.098);
     lampiao(F,x+i,4.387,5.622,1.071);
   }
 }
 laje(F,'866755',0,h,-6.718,4.345,1.996,.518);
 guarda(F,-2.117,-7.536,2.117,-7.536,h);
 corredorDePedra(F,4.345,0,5.8,32,6.08,.36);
 morador(F,-1.936,0,6.834,.697,.747,'vigia');
}
function cesto(F,x,y,z,k){
 F.em(x,y,z,0,0,0,k);
 F.cor('985639').lofa([[-.036,.63],[.633,.758],[1.375,.623]],10);
 for(const t of [.286,1.107])F.cor('4c3832').lofa([[t-.049,.744],[t+.054,.742]],10);
 F.cor('d3b763').lofa([[1.338,.523],[1.493,.412],[1.671,.12]],8);F.sai();
}
function muda(F,w,z,cor){
 // Cabides e mantos pendem do fio curvado pelos próprios pesos.
 const x=w*.5;
 for(const v of D){
    bloco(F,madeira,x*v,1.866,z,.191,3.878,.178);
    bloco(F,bronze,x*v,3.437,z,.267,.246,.251);
    pau(F,ferro,[x*v,.649,z],[x*v,0,z+.729],.082);
 }
 const arr=[];
 for(let i=0;i<=10;i++){
   const t=i/10;arr.push([mist(-x,x,t),3.461-4*t*(1-t)*.472,z]);
 }
 F.cor(ocreClaro).curva(arr,.046,4,{t0:0,t1:0});
 for(let j=1;j<=4;j++){
   const [xx,y,zz]=arr[j*2];
   const c=['5ba0a7','ddddbd','c1783a','265268','f2bc72'][(j+cor)%5];
   F.em(xx,y,zz,0,.118*cos(j*4.313));
   pau(F,ferro,[0,.019,0],[0,-.29,0],.034);
   for(const d of D){
     pau(F,madeira,[0,-.238,0],[.384*d,-.393,0],.049);
     pau(F,c,[d*.364,-.413,0],[d*.518,-1.284,.124],.157,6);
   }
   F.cor(c).lofa([[-1.887-.197*cos(j),.477,.289,0,.132],[-1.268,.362,.212,0,.097],
     [-.536,.476,.183],[-.376,.364,.146],[-.309,.189,.139]],7);
   F.cor(creme).lofa([[-.489,.398,.205],[-.408,.449,.232],[-.301,.243,.17]],7);
   pau(F,'ecbd81',[0,-.494,.194],[0,-1.697,.376],.029);
   F.sai();
 }
}
function troca(F,p){
 const k=min(.948,p.w*.054);
 F.em(-p.w*.237,0,-1.581);
 abrigo(F,k,p.id?2:1,false,p.id+3);limiar(F,0,k*2.764);
 F.sai();
 F.em(p.w*.221,0,-.974);
 const w=min(7.616,p.w*.417);
 for(const x of D)for(const z of D){
   const y=4.076-z*2.986*Math.tan(.146);
   bloco(F,pinho,x*w*.464,y*.5,z*2.986,.243,y+.094,.261);
   pau(F,madeira,[x*w*.464,y-.958,z*2.981],[x*(w*.464-1.023),y-.038,z*2.976],.103,6);
 }
 bloco(F,'544547',0,2.214,-2.982,w,4.461,.437);
 for(let i=0;i<7;i++){
   const c=i%2?'206876':'d9b573',d=.146;
   F.em(w*((i+.5)/7-.5),4.076,0,d);
   bloco(F,c,0,0,0,w/7,.237,7.41);F.sai();
   bloco(F,c,w*((i+.5)/7-.5),3.402,3.637,w/7,.379,.218);
 }
 muda(F,w-.968,1.816,p.id);
 for(let i=0;i<3;i++)caixa(F,i*1.561-1.569,0,-1.799,.883);
 F.sai();
 morador(F,-1.823,0,3.604,.76,.906,'vigia');
 morador(F,2.636,0,3.772,-.837,.733);
 for(let j=0;j<2;j++)cesto(F,-p.w*.364,0,2.734+j*1.461,.93-j*.094);
}
function casasMedias(F,p){
 const k=min(.884,p.w*.046);
 for(const d of D){
   F.em(d*p.w*.244,0,-1.717);
   abrigo(F,k,d>0?1+p.id%2:2+(p.id+1)%2,false,p.id+d+4);limiar(F,0,k*2.782);
   F.sai();
 }
 for(const d of D){
   const x=d*p.w*.447;
   luzDeRua(F,x);
 }
 function luzDeRua(F,x){
   bloco(F,pinho,x,1.534,2.895,.174,3.155,.166);
   lampiao(F,x,3.417,2.895,.806);
 }
 morador(F,-2.311,0,3.211,.739,.732);
 morador(F,-1.101,0,3.681,-1.958,.866,'vigia');
 for(let j=0;j<3;j++)cesto(F,p.w*.316-1.179*j,0,3.617,1-j*.102);
}
function dutos(F,p){
 const z=-p.d*.5+1.311,r=p.w*.5;
 bloco(F,'393448',0,2.632,z,p.w-.311,5.338,2.198);
 laje(F,'5b5362',0,5.319,z+.186,p.w-.116,2.878,.431);
 const l=z+1.571;
 for(const d of D){
    const x=(r-1.659)*d;
    F.cor('a96542',.354).curva([[x,0,1.115],[x,2.382,1.115],[x,3.192,.707],[x,3.551,l+.731],[x-d*.487,3.743,l],[.271*d,3.743,l]],.484,8);
    pau(F,'f08234',[x-d*.494,3.743,l+.479],[.233*d,3.743,l+.479],.083,5,1.371);
    for(let j=1;j<=3;j++){
       const xx=d*(x*d-.961)*(j-.53)/3;
       bloco(F,ferro,xx,3.742,z+1.209,.312,1.187,1.872);
       bloco(F,bronze,xx,3.736,l+.612,.408,1.077,.289);
    }
    F.em(x,0,1.108);F.cor(ferro).lofa([[-.074,.751],[.442,.734]],8);F.sai();
    lampiao(F,d*1.968,3.716,l+.96,.819);
 }
 bloco(F,ferro,0,3.743,l,.79,1.413,1.234);
 porta(F,0,z+1.132,2.945,2.324);
 F.em(-2.752,0,.683);mesa(F,4.772,1.054,0,1.419,'854a34');ordem(F,0,1.06,0,.084,.737);F.sai();
 morador(F,-3.461,0,-.619,.147,.703);
 morador(F,2.768,0,2.681,-.414,.693);
 for(let j=0;j<2;j++)caixa(F,4.486,0,-.221-j*1.5,.789);
}
function reparticao(F,p){
 const treino=p.k==='treino';
 if(treino){
   F.em(-3.446,0,-2.712);abrigo(F,1.013,1,false,4);limiar(F,0,2.792);F.sai();
   for(let i=0;i<2;i++){
     const x=3.411+i*2.687;
     tora(F,ferro,x,0,-1.11,.876,.287);
     bloco(F,madeira,x,1.648,-1.11,.34,3.183,.353);
     bloco(F,madeira,x,2.041,-1.11,2.171,.249,.292);
     F.em(x,1.381,-1.103);
     F.cor('a56833').lofa([[-.603,.458],[-.211,.698],[.893,.658],[1.056,.524]],8);
     for(const d of D)F.cor('573625').lofa([[d*.472-.076,.686],[d*.472+.076,.694]],8);
     F.sai();
     if(!i)postura(F,x);
     else morador(F,x-.41,0,2.183,PI-.224,.931,'vigia');
   }
 }else{
   F.em(0,0,-2.414);abrigo(F,1.426,2,false,1);limiar(F,0,3.85,4.366);F.sai();
   for(const v of D){
     morador(F,v*3.163,0,3.907,v*-.328,.932,'vigia');
     bloco(F,ferro,6.974*v,3.064,2.746,.271,6.44,.271);
     pendao(F,6.974*v,5.991,2.913,.94,true);
   }
 }
}
function peitoril(F,p,cor='7d6555'){
 const x=p.w*.5-.298,z=p.d*.5-.324;
 // A guarda percorre o fundo em uma peça. Os corrimãos laterais
 // terminam nos montantes de quina sem um segundo poste no encontro.
 const n=ceil(x/2.264);
 guarda(F,-x,-z,x,-z,0,n);
 for(const v of D){
    const u=x*v;
    const m=ceil(z/2.017);
    for(let j=1;j<=m;j++){
       const a=mist(-z,z,j/m);
       bloco(F,ferro,u,.453,a,.186,1.301,.191);
       bloco(F,bronze,u,1.098,a,.219,.155,.221);
    }
    for(const y of [.404,.991])pau(F,y<.5?madeira:cobre,[u,y,-z],[u,y,z],.089,5);
    // O acesso entre os dois moirões continua livre no meio da fachada.
    const origem=v*1.899;
    if(x-1.899>1.042){
       bloco(F,ferro,origem,.463,z,.158,1.23,.201);
       for(const y of [.349,1.039])pau(F,cor,[origem,y,z],[u,y,z],.071,5);
    }
 }
}
function limiar(F,x,z,w=2.861){
 // Soleira de dois blocos apoiada na chapa de ferro da varanda.
 for(const v of D){
    laje(F,v===1?'967764':'8d6e60',x+v*w*.25,.112,z+.564,w*.5-.019,1.269,.142);
    bloco(F,cobre,x+v*w*.45,.106,z+.574,.137,.081,1.17);
 }
 for(let j=0;j<3;j++)laje(F,j%2?'6d5451':'86624d',x,.061,z+1.387+j*.357,w-.154,.341,.084);
}
function postura(F,x){
 // Lança de treino. A mão de trás ergue a base até o eixo do ombro,
 // a outra guia a ponta para o círculo do boneco.
 const z=2.099,t=PI-.251;
 F.em(x-.716,0,z,0,t);
 draconico(F,'vigia',false);
 const cabo1=[-.254,1.431,.422],cabo2=[-.146,1.489,1.151];
 pau(F,'28546b',[-.49,1.616,.085],[-.719,1.181,.089],.157);
 pau(F,'805841',[-.719,1.181,.089],cabo1,.116);
 pau(F,'28546b',[.496,1.597,.053],[.426,1.481,.644],.167);
 pau(F,'805841',[.426,1.481,.644],cabo2,.133);
 for(const m of [cabo1,cabo2])bloco(F,'db9554',...m,.231,.214,.227);
 const a=u=>cabo1.map((v,i)=>mist(v,cabo2[i],u));
 pau(F,'916240',a(-.893),a(2.659),.068);
 F.cor(aco).curva([a(2.567),a(2.667),a(2.779)],[.08,.133,.013],5);
 F.sai();
}
function galeria(cen,F,p){
 if(!['basalto','dutos'].includes(p.k))peitoril(F,p);
 switch(p.k){
   case 'troca':troca(F,p);break;
   case 'casas':casasMedias(F,p);break;
   case 'basalto':colunata(cen,F,p);break;
   case 'dutos':dutos(F,p);break;
   default:reparticao(F,p);break;
 }
}
// Cristal de Gelo Arcano à saída da mina. Os carros terminam nos
// batentes da baia e deixam livre a via de serviço, à direita.
function carro(F,x,z,len,altura=0){
 F.em(x,altura,z);
 for(let i=0;i<9;i++){
   const u=len*((i+.5)/9-.5);
   bloco(F,madeira,0,.061,u,3.477,.163,.32);
 }
 for(const v of D){
    bloco(F,aco,1.073*v,.213,0,.154,.161,len);
    for(const w of D)bloco(F,'674139',1.073*v,.414,w*(len*.5-.21),.421,.662,.406);
    for(const w of D){
       F.em(1.101*v,.621,w*1.117,0,0,PI*.5);
       F.cor(ferro,.32).lofa([[-.173,.351],[.196,.35]],9);
       F.cor(cobre,.363).lofa([[-.239,.163],[.256,.171]],8);
       F.sai();
    }
 }
 laje(F,ferro,0,.952,0,3.201,3.532,.321);
 for(const v of D){
    bloco(F,'814837',1.416*v,1.431,0,.282,1.021,3.561);
    bloco(F,'87553b',0,1.406,v*1.656,2.588,1.01,.223);
    for(const j of D)bloco(F,ferro,v*1.441,1.516,j*1.434,.391,1.182,.361);
 }
 for(let i=0;i<6;i++){
    const u=(i%3-1)*.834,v=i>=3?.7:-.69;
    agulha(F,u,1.008,v,2.08+.514*sin(i*1.79),.594,i%2?'529db6':'8bdefe',.132*u,.352);
 }
 F.sai();
}
function mina(cen,F,p){
 const cam=p.k==='mina',k=cam?1:.71;
 F.em(-.716,0,-p.d*.5+.113,0,0,0,k);
 bloco(F,'211d2b',0,3.621,1.431,13.092,7.373,2.794);
 arco(F,0,0,3.115,3.506,3.021,1.295,1.772,basalto);
 for(const d of D){
    feixe(F,d*6.667,0,2.868,12.891,6.411,d+3,false);
    feixe(F,2.73*d,0,1.173,15.132,4.657,6+d,false);
    for(let j=0;j<3;j++){
       const x=d*(6.314+.988*j),z=5.763+1.276*cos(j*4.917);
       agulha(F,x,0,z,2.147+.955*j,.711,j===1?'3b7997':'77d8fc',d*.097*j,.671);
    }
    for(let j=0;j<3;j++){
       const u=3.466+j*2.071;
       porticoDaMina(F,d,u);
    }
    lampiao(F,4.068*d,2.399,4.198,1.128,'93eeff');
    pendao(F,d*5.458,6.158,4.268,.786,true);
    vigaDaMina(F,d);
 }
 function vigaDaMina(F,d){
    bloco(F,ferro,d*5.431,6.124,3.313,.241,.265,2.05);
 }
 function porticoDaMina(F,d,u){
    bloco(F,madeira,d*3.047,2.227,u,.321,4.575,.361);
    pau(F,madeira,[d*3.024,3.244,u],[d*1.917,4.467,u],.16,5);
    if(d>0)bloco(F,'613f38',0,4.455,u,6.683,.237,.438);
 }
 for(const x of [-2.173,2.173])bloco(F,ferro,x,4.666,5.562,.28,.317,4.837);
 carro(F,0,8.314,10.832);
 morador(F,-3.286,0,10.84,.785,.732);
 morador(F,3.747,0,9.328,-.229,.667);
 for(const j of [0,1])caixa(F,5.226,0,8.742+1.74*j,.964);
 F.sai();
}
function tempera(F,p){
 const w=p.w*.5,z=-p.d*.5;
 bloco(F,'322938',0,2.786,z+1.349,p.w-.302,5.711,2.367);
 laje(F,'5a464b',0,5.737,z+1.452,p.w-.178,2.789,.397);
 porta(F,0,z+2.559,3.113,2.434);
 for(const d of D){
   const frio=d<0,x=w*.583*d,c=frio?'7cddf6':'ff741a';
   F.em(x,0,z+4.871);
   const h=2.013;
   for(const s of D){
     bloco(F,ferro,s*1.724,1.006,0,.379,h,3.501);
     bloco(F,'614140',0,1.017,1.601*s,3.076,1.999,.282);
     bloco(F,cobre,s*1.4,1.145,1.811,.213,2.381,.173);
   }
   bloco(F,c,0,1.812,0,3.217,.137,3.376,1.343);
   if(frio)for(let j=0;j<6;j++){
      agulha(F,(j%3-1)*.846,1.819,j<3?-.581:.45,1.623+.541*sin(j*2.73),.461,j%2?'4eabd0':'b5edff',.086,.423);
   }else chamas(F);
   morador(F,-d,0,3.183,-d*2.31,.747);
   F.sai();
   lampiao(F,d*1.842,2.491,z+2.842,.983,c);
 }
 limiar(F,0,z+2.646);
 peitoril(F,p);
}
function chamas(F){
 for(let j=-1;j<=1;j++){
    F.cor(j?'ff611b':'ffaa29',.12,1.76).lofa([[1.871,.649,.477,j,.151],[2.476,.449,.354,j*.813,.218],[3.831-.539*abs(j),.021,.014,j*.671-.318,.329]],6);
 }
}
function oficina(cen,F,p){
 if(p.k==='mina'||p.k==='tunel')mina(cen,F,p);
 else if(p.k==='tempera')tempera(F,p);
 else if(p.k==='trilhos'){
   carro(F,-2.687,0,p.d-.619);dutosDeCarga(F,p);
 }else if(p.k==='fornalha'){
   F.em(0,0,-2.08);abrigo(F,1.114,1,false,5,true,true);F.sai();
   for(const v of D){
      F.em(v*6.044,0,-1.418);
      F.cor(ferro).lofa([[-.213,1.487],[2.721,1.326],[4.013,.912],[9.177,.801]],9);
      F.cor(bronze).lofa([[8.456,.851],[8.617,.939]],9);
      F.cor('ff7211',.17,1.883).lofa([[9.092,.826],[9.337,.752]],9);
      vapor(cen,F,0,9.317,0,1.771,7.419);F.sai();
      morador(F,v*3.768,0,2.531,-v*1.067,.731);
   }
   F.em(0,0,3.118);mesa(F,4.81,1.144,0,1.536,madeira);F.sai();
   for(const i of [-1,0,1])bloco(F,i?'77443a':'fa8431',i*1.195,1.279,3.151,.994,.272,.584,i?.104:1.075);
   peitoril(F,p);
 }
}
function dutosDeCarga(F,p){
 F.em(3.112,0,-1.857);abrigo(F,.837,1,false,p.id);F.sai();
 morador(F,1.741,0,2.988,-1.815,.72);
 for(const i of [-1,0,1])caixa(F,4.767+i*1.327,0,3.523,.841);
 peitoril(F,p);
}
function operario(cen,g,p){
 // Os pés alternam a carga em seis passadas no recuo e na volta.
 const A=new Forma(189);
 draconico(A,'zelkar',false,false);
 const corpo=peca(cen,g,A,'Zelkar'),artes=[];
 const eixoY=new T.Vector3(0,1,0),variacao=new T.Vector3();
 const alinhar=(m,a,b)=>{
   variacao.subVectors(b,a);m.position.copy(a);m.scale.y=variacao.length();
   m.quaternion.setFromUnitVectors(eixoY,variacao.normalize());
 };
 const braco=(c,r,nome)=>{
   const a=new Forma(761);a.cor(c,.102,.087).lofa([[0,r],[1,r*.879]],7);
   return peca(cen,g,a,nome);
 };
 for(const v of D){
   const S=new Forma(92),L=new Forma(93);
   bloco(S,negro,0,.136,.021,.313,.272,.471);
   bloco(S,'854932',0,.291,.043,.318,.164,.38);
   bloco(S,cobre,0,.383,.008,.323,.08,.373);
   bloco(L,'965731',0,0,0,.232,.226,.264,.111);
   bloco(L,'dda060',0,.063,.101,.202,.131,.116,.222);
   const bota=peca(cen,g,S,'Bota'),perna=braco(ferro,.178,'Perna');
   const ombro=braco('943326',.154,'Manga'),punho=braco('714438',.138,'Braçadeira'),mao=peca(cen,g,L,'Luva');
   artes.push({v,bota,perna,ombro,punho,mao});
 }
 const pe=vetor(p.zelkar),retiro=vetor(p.recuo),angulo=atan2(p.valvula.x-p.zelkar.x,p.valvula.z-p.zelkar.z);
 pe[0]-=.129;
 const ponto=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(corpo.quaternion).add(corpo.position);
 const gesto=(t,q,dt,pos,manete)=>{
   const a=angulo-.634*q;
   const estica=suave((pos-.937)/.416)*(1-suave((pos-3.107)/.443));
   const fechar=suave((pos-2.267)/.497);
   const centro=entre3(pe,retiro,q);
   const altura=.056*sin(q*PI*6)**2+.023*sin(t*3.226);
   corpo.position.set(...centro);corpo.position.y+=altura;
   corpo.rotation.y=a;
   for(const {v,bota,perna,ombro,punho,mao} of artes){
     const fase=lim(q*6-(v>0?1:0),0,6);
     const passo=floor(fase*.5),u=lim(fase-passo*2,0,1);
     const r=(passo+suave(u))/3;
     const base=entre3(pe,retiro,r);
     bota.position.set(base[0]+.219*v*cos(a),.162*sin(PI*u),base[2]-.219*v*sin(a));
     bota.rotation.y=a;mao.rotation.y=a;
     alinhar(perna,bota.position.clone().add(new T.Vector3(0,.297,0)),ponto(v*.221,.906,0));
     const origem=ponto(v*.483,1.576,.044);
     const cotovelo=ponto(.617*v,1.202+.19*q,.152+.176*q);
     const livre=ponto(.339*v,1.407+.167*q,.524-.113*q);
     if(v<0){
       livre.lerp(manete,estica);
       cotovelo.y+=.131*estica;
     }else{
       const ang=2.731+.694*fechar-.822*suave((pos-3.192)/.466);
       const borda=new T.Vector3(p.valvula.x+.527*cos(ang),1.438,p.valvula.z+.527*sin(ang));
       const tocar=suave((pos-2.38)/.566)*(1-suave((pos-3.497)/.379));
       livre.lerp(borda,tocar);
     }
     mao.position.copy(livre);alinhar(ombro,origem,cotovelo);alinhar(punho,cotovelo,livre);
   }
 };
 return {gesto,corpo,artes,posicao:()=>corpo.position.toArray()};
}
function jorro(cen,g,p){
 const B=new Forma(713),C=new Forma(753),D0=new Forma(9876),base=p.jato;
 for(let i=0;i<7;i++){
   const t=i*TAU/7,r=i?.434:0,X=r*cos(t),Z=r*sin(t);
   const a=sin(t+.361)*.162,h=i?.893+.104*sin(i*2.184):1;
   B.cor(i%3?'ff6712':'ffb832',.07,1.69).lofa([[-.057,.472,.437,X,Z],[.164,.529,.501,X,Z],
     [.41,.296,.298,X+a,Z-a],[h*.792,.201,.143,X-a,Z+a],[h,.013,.016,X+a,Z+a]],6);
 }
 const fogo=peca(cen,g,B,'Jato do Poço',base.x,-6.533,base.z);
 C.cor('ffa21c',.11,1.807).curva([[0,0,0],[.025,.32,0],[.212,.74,.12],[.48,1,.25]],[.117,.159,.099,.004],7);
 const fuga=peca(cen,g,C,'Refluxo',p.valvula.x,.213,p.valvula.z);
 for(let i=0;i<16;i++){
   const t=i*2.41;
   D0.cor('ffd185',0,2.127).lofa([[.218+.021*i,.021,.034,.646*cos(t),.461*sin(t)],[.216+.023*i,.047,.032,.654*cos(t),.463*sin(t)],[.332+.025*i,.001,.001,.727*cos(t),.547*sin(t)]],4);
 }
 const faisca=peca(cen,g,D0,'Centelhas',base.x,-5.387,base.z);
 const quente=new T.PointLight(0xff7524,.001,8.66,1.39);
 quente.position.set(base.x,-2.846,base.z-.91);g.add(quente);
 const luz=new T.PointLight(0xff9337,.001,4.366,1.48);
 luz.position.set(p.valvula.x+.11,1.729,p.valvula.z+1.056);g.add(luz);
 return (t,dt,pos)=>{
    const solta=suave((dt-.714)/.614)*(1-suave((dt-1.488)/.738));
    const pingo=suave((dt-1.344)/.224)*(1-suave((dt-1.683)/.817));
    const ligado=cen.forja.cedeu?0:(.5+.5*sin(4.177*t))**5;
    const frio=1-suave((pos-.19)/2.551);
    const h=1.432+.352*sin(2.634*t)+frio*(1.79*ligado+7.832*solta);
    fogo.scale.y=h;fogo.rotation.y=.479*sin(t*2.4);
    faisca.scale.y=h+.28;faisca.rotation.y=1.68*t;
    faisca.position.y=-6.338+.466*h;
    fuga.visible=pingo>.001;fuga.scale.y=1.418*pingo;
    quente.intensity=4.121+frio*(11.032+13.2*ligado+31*solta);
    luz.intensity=1.464+5.44*solta+2.88*pingo;

    return {altura:h,pingo,solta,ligado,frio};
 };
}
// A galeria atrás da oficina recebe o calor do Anel. As bocas ficam
// acima da linha da arena, emoldurando a silhueta de quem luta no centro.
// A volta do duto entra na alvenaria atrás do trilho de minério.
function fundicao(cen,F,p){
 const h=8.464;
 blocoEntre(F,'372e3d',0,-10.873,23.672,2.177,3.012,6.443);
 for(const d of D){
   const x=d*7.521;
   F.em(x,0,-10.815);
   const perfil=[[-.912,3.27],[.917,3.27],[2.054,7.13],[3.02,8.019],
      [3.511,12.339],[2.271,16.074],[-2.271,16.074],[-3.511,12.339],
      [-3.02,8.019],[-2.054,7.13]];
   entalhe(F,'43313f',0,0,-1.097,perfil,0,2.213);
   // Pilares talhados na parede. Cada fiada termina ao encontrar a
   // faixa de cobre que prende as duas folhas de ferro da boca.
   for(const v of D){
     const a=v*3.498;
     F.cor(v===d?'342b3d':'3e303f').lofa([[2.904,1.147,1.123,a*.988,.032],
        [5.346,1.061,1.08,a,-.036],[9.158,.91,1.097,a,.023],
        [13.643,.859,1.055,a,-.019],[15.741,.684,.996,a,.074]],7);
     bloco(F,ferro,a,10.984,1.019,.874,9.671,.678);
     for(let i=0;i<4;i++){
       const y=h-.591+1.829*i;
       bloco(F,'874737',a,y,1.14,.963,.23,.572);
       bloco(F,'efa049',a,y+.032,1.429,.537,.096,.08,.181);
     }
   }
   laje(F,ferro,0,h,1.164,7.36,1.262,.453);
   // Da brasa ao amarelo no centro, o brilho está recuado atrás da grade.
   const boca=[[-2.193,0],[2.193,0],[2.193,2.248],[1.691,3.433],[.913,4.244],
     [0,4.486],[-.913,4.244],[-1.691,3.433],[-2.193,2.248]];
   F.em(0,h,1.174);
   F.cor('d43b14',.034,1.42).chapa(boca,.129);
   F.em(0,.039,.098,0,0,0,.864);
   F.cor('ff7119',.083,1.484).chapa(boca,.147);F.sai();
   for(let i=-2;i<=2;i++){
      const u=i*.653,alt=2.878-.412*abs(i)+.291*sin(i*7.657+d);
      F.cor(abs(i)===1?'ff941d':'ffc23f',.024,1.634).lofa([[.015,.361,.129,u,.168],
        [.682,.529,.144,u+.083,.174],[alt*.69,.364,.113,u-.037,.191],
        [alt,.019,.038,u+.178,.148]],6);
   }
   arco(F,0,0,.251,2.162,2.297,.617,.676,'683e37',11);
   for(let j=-2;j<=2;j++){
      const a=j*.774,y=2.297+sqrt(2.162**2-a*a);
      bloco(F,'622f2c',a,y*.5,.551,.139,y+.122,.174);
   }
   for(const y of [.552,1.946])bloco(F,'78372a',0,y,.667,4.892,.193,.167);
   for(const v of D){
     for(let i=0;i<4;i++)bloco(F,'efa452',2.541*v,.479+i*.564,.618,.267,.187,.102,.382);
   }
   F.sai();
   // Ombreira acima do arco e chaminé curta com quebra-fagulha metálico.
   laje(F,'493340',0,14.398,.497,7.82,2.676,.407);
   laje(F,'955233',0,14.55,.521,7.416,2.537,.181);
   for(const v of D){
     bloco(F,ferro,v*2.377,15.127,.516,1.029,1.401,2.013);
     bloco(F,cobre,v*2.377,15.921,.516,1.124,.271,2.116);
   }
   bloco(F,'372d3d',0,15.129,.552,3.943,1.324,1.966);
   for(let i=-1;i<=1;i++){
     bloco(F,'fd8928',i*.724,15.067,1.544,.244,.751,.079,1.145);
   }
   // A soleira recebe o escoamento antes da descida pela calha central.
   bloco(F,'603236',0,h-.109,1.833,5.012,.616,.549);
   bloco(F,'ff6d16',0,h-.136,2.104,4.488,.264,.131,1.257);
   const veio=[[0,h-.14,2.108],[0,h-.827,1.804],[0,5.731,1.693],[.919*d,4.769,1.626],[.919*d,3.686,1.538],[.919*d,3.321,1.15]];
   for(const v of D)F.cor('753e37').curva(veio.map(([a,b,c])=>[a+v*.276,b,c-.143]),.172,5);
   F.cor('f95717',.16,1.299).curva(veio,.181,6);
   for(const y of [5.849,7.578])bloco(F,ferro,0,y,1.522,1.283,.284,1.102);
   vapor(cen,F,0,15.993,.167,2.368,7.871,0xe0936f);
   F.sai();
 }
 // A ligação só ocupa a face de fundo, acima dos batentes do trilho.
 laje(F,'3c3345',0,6.713,-10.626,8.128,2.481,.424);
 for(const i of [-1,0,1]){
   bloco(F,'56333b',i*2.578,4.858,-9.577,1.949,2.891,.362);
   bloco(F,'ca5528',i*2.578,5.011,-9.369,.251,2.112,.107,.573);
 }
}
// A oficina é um bairro construído sobre duas margens. A rocha e os eixos
// pertencem à cena. A entidade e os golpes são propriedade exclusiva do elenco.
function anel(cen,F,lote){
 const dx=7.4+lote.desvio;
 const [x,z]=ponto(lote,lote.t,-4.336,dx);
 const p=lote.anel={...lote,x,y:0,z};
 F.em(dx,-lote.y,-4.336);
 B.MARCOS.x25(cen,F,p);
 if(!p.valvula)throw Error('Falta a oficina do Anel');
 canalDaForja(cen,F,p);fundicao(cen,F,p);
 mecanismo(cen,F,p);
 F.sai();
 acessoAoAnel(cen,F,lote);
}
function acessoAoAnel(cen,F,lote){
 // A escada segue o lado de X negativo do Anel, alinhada com a
 // passarela do registro. O descanso superior chega até a borda da arena.
 const d=lote.desvio,h=lote.y,b=cen.nivel-h;
 lote.soleira={x:d,y:0,z:16.4,largura:3.012};
 F.em(d,0,0);
 laje(F,'6c5351',0,0,15.342,3.186,2.116,.391);
 F.em(0,-h,5.164,0,PI);corredorDePedra(F,3.186,0,0,30,h,.304);F.sai();
 for(const v of D){
   guarda(F,v*1.497,14.458,v*1.497,16.196,0);
   pau(F,cobre,[v*1.497,1.041,14.132],[v*1.497,1.023,14.458],.072,5);
   pau(F,cobre,[v*1.491,-h+1.149,5.335],[v*1.844,-h+.869,5.019],.072,5);
 }
 laje(F,ferro,0,-h-.046,9.72,3.111,9.143,.428);
 for(const [z,nivel] of [[6.294,-h-.361],[10.211,-h-.328],[14.778,-.289]]){
   blocoEntre(F,'373443',0,z,2.476,2.369,b-2.43,nivel);
   bloco(F,cobre,0,nivel-.464,z,2.803,.279,2.651);
 }
 for(const v of D)for(const z of [7,11]){
   pau(F,'844935',[v*1.011,-h-2.727,z],[v*1.011,-h-.267,z+2.667],.229);
 }
 F.sai();
}
function canalDaForja(cen,F,p){
 // Entre os dois túneis o canal cruza todo o vão do Anel sem estreitar.
 const y=cen.nivel;
 const c=p.canal[0],z=c.de.z,largura=c.ate.z-z;
 const pontos=(i,j)=>{
   const x=-17.8+i*1.78,r=sin(i*1.882)+.311*sin(i*2.964);
   const v=[-.38,-.18,0,.074,.327+.09*r,.505+.085*r,.583+.089*r,.881,1,1.14,1.32];
   const h=[-2.331,.514,0,.011,.043,0,.015,.007,0,.633,-2.851];
   return [x,y+h[j],z+v[j]*largura];
 };
 for(let i=0;i<20;i++)for(let j=0;j<10;j++){
   const borda=j<=1||j>=8,miolo=j===5;
   const cor=borda?'5e3542':miolo?'ffb135':j===2||j===7?'ca391c':i%3?'f15816':'ee521b';
   F.cor(cor,.148,borda?.167:miolo?1.69:1.162).quad(pontos(i,j),pontos(i,j+1),pontos(i+1,j+1),pontos(i+1,j));
 }
 blocoEntre(F,'252537',0,-10.712,24.064,2.424,y-2.614,3.114);
 for(const d of D){
   F.em(d*14.702,y,z+largura*.5,0,-PI*.5*d);
   arco(F,0,-.494,0,4.134,1.877,1.176,4.664,'353343',13);
   bloco(F,'1c1e2d',0,3.366,-2.501,10.464,9.921,.394);
   bloco(F,'ff6635',0,.706,-2.241,6.979,1.39,.167,1.659);
   laje(F,'464255',0,7.143,0,10.812,4.934,.639);
   for(const s of D){
      agulha(F,4.306*s,.068,1.69,6.274,1.19,basalto);
      trava(F,4.377*s);
   }
   function trava(F,x){
      bloco(F,ferro,x,6.422,.114,.912,1.698,4.937);
      bloco(F,cobre,x,6.311,.192,.987,.272,5.138);
   }
   F.sai();
   F.em(14.427*d,.566,-5.272,0,PI*.5*-d);
   chamines(F,d);
   F.sai();
 }
 function chamines(F,d){
   blocoEntre(F,'2e293e',0,0,12.316,5.389,y-2.2,-.262);
   laje(F,'6c514d',0,0,0,12.407,5.427,.532);
   for(const v of D){
     F.em(3.319*v,0,-.628);
     F.cor('32293e').lofa([[-.168,2.227],[3.117,2.137],[5.612,1.75],[9.237+v*1.24,1.153]],8);
     const h=9.119+v*1.24;
     F.cor('a54b28').lofa([[h-.237,1.394],[h+.377,1.311]],8);
     F.cor('ff9833',.224,1.366).lofa([[h+.273,1.116],[h+.511,1.113]],8);
     for(let i=0;i<8;i++){
        F.em(0,0,0,0,i*PI/4);
        pau(F,'8a4f42',[0,1.072,1.986],[0,h-.247,1.123],.228,5);
        pau(F,'f4732e',[0,1.132,2.196],[0,h-.247,1.324],.078,5,1.214);
        F.sai();
     }
     for(const y of [1.34,3.862,h-.482]){
       const r=mist(2.343,1.436,(y-1.34)/(h-1.822));
       F.cor(ferro,.412).lofa([[y-.173,r],[y+.154,r]],8);
       F.cor(cobre,.368).lofa([[y-.047,r+.031],[y+.072,r+.031]],8);
     }
     vapor(cen,F,0,h+.443,0,2.369,9.546,0xf3a778);
     F.sai();
   }
 }
}
function registo(F,p){
 const [x,y,z]=vetor(p.valvula);
 F.em(x,y,z);
 // Um batente com guia telescópica apanha o volante arrancado.
 // Todos os apoios ficam atrás do raio de abertura da luva.
 for(const v of D){
   const a=v*.913;
   bloco(F,'393348',a,1.713,-.667,.187,3.479,.246);
   bloco(F,cobre,a,.198,-.667,.377,.447,.36);
   pau(F,ferro,[a,2.714,-.669],[a*.406,3.228,-.671],.113);
 }
 bloco(F,ferro,0,3.254,-.671,2.126,.283,.291);
 bloco(F,'7a4743',0,3.296,-.317,.389,.297,1.079);
 F.cor(bronze,.41).lofa([[3.043,.209],[3.261,.218]],10);
 // Trava do freio. O braço curto fica ao alcance do ferreiro.
 bloco(F,ferro,-.336,.467,.878,.247,.989,.24);
 bloco(F,cobre,-.336,.953,.878,.312,.213,.322);
 F.sai();
}
function mecanismo(cen,F,p){
 registo(F,p);
 const g=raiz(cen,F,'Anel da Forja');
 const encaixes={};
 for(const k of ['berco','jato','recuo','zelkar','valvula','martelo','soleira']){
    const o=new T.Object3D();o.name='Encaixe · '+k;o.position.set(...vetor(p[k]));g.add(o);encaixes[k]=o;
 }
 const fixo=p.valvula,x=fixo.x,z=fixo.z;
 const A=new Forma(123);
 A.cor(aco,.57).lofa([[-.859,.182],[.49,.182],[.577,.197],[1.519,.104]],9);
 for(const h of [.596,.947,1.182,1.422])A.cor(bronze,.43).lofa([[h-.064,.201],[h+.057,.187]],9);
 const anilo=Array.from({length:17},(_,i)=>[.532*cos(i*PI/8),1.415,.532*sin(i*PI/8)]);
 A.cor('a92e24',.42,.257).curva(anilo,.101,7,{t0:0,t1:0});
 for(let i=0;i<8;i++){
   const a=i*PI/4;
   pau(A,cobre,[0,1.415,0],[.524*cos(a),1.415,.524*sin(a)],.047,5);
 }
 A.cor(ferro).lofa([[1.362,.244],[1.594,.206]],10);
 A.cor('f5b855',.21,.297).lofa([[1.581,.139],[1.691,.124]],8);
 const eixo=peca(cen,g,A,'Registro móvel',x,0,z);
 const B0=new Forma(114);B0.cor(aco,.522).lofa([[0,.066],[1,.066]],8);
 const guia=peca(cen,g,B0,'Retenção do registro',x,0,z);
 const C=new Forma(115);
 pau(C,ferro,[0,0,0],[-.074,.483,0],.073);
 pau(C,'ff9632',[-.074,.392,0],[-.095,.544,0],.087,7,.325);
 const alavanca=peca(cen,g,C,'Liberação do freio',x-.336,.953,z+.878);
 const ferreiro=operario(cen,g,p),jato=jorro(cen,g,p);
 const estado=cen.forja={grupo:g,encaixes,p,eixo,guia,alavanca,ferreiro,acordou:null,venceu:null,cedeu:false};
 cen.oficios.push({nome:'Zelkar',pe:mundo(p,p.zelkar),lado:p.k});
 estado.aplicar=(t,tempo=-1,apos=-1)=>{
   const volta=suave((apos-.124)/1.164),recuo=suave((tempo-.06)/.991)*(1-volta);
   const subir=lim((tempo-1.097)/.336,0,1);
   const abaixar=suave((apos-1.719)/1.021);
   const altura=(1-(1-subir)**2)*(1-abaixar)*1.362;
   const trava=suave((apos-1.327)/.447)*(1-suave((apos-2.734)/.428));
   alavanca.rotation.z=.682*trava;
   eixo.position.y=altura;
   eixo.rotation.y=1.34*suave(subir)+2.721*suave((apos-2.707)/1.071);
   guia.position.y=altura+1.651;guia.scale.y=3.169-guia.position.y;
   const manete=new T.Vector3(-.094,.511,0).applyQuaternion(alavanca.quaternion).add(alavanca.position);
   ferreiro.gesto(t,recuo,tempo,apos,manete);
   const fluxo=jato(t,tempo,apos);
   cen.sinais.registro={t,tempo,apos,altura,recuo,trava,fluxo,pe:ferreiro.posicao(),guia:guia.scale.y,cedeu:estado.cedeu};
 };
 estado.aplicar(0);
 cen.movimentos.push(t=>{
   const s=cen.P.salas.at(-1),b=cen.batalha,chefao=s.ofi||b?.ini?.some(e=>e.tipo==='x25_chefe');
   if(chefao)estado.cedeu=true;
   if(estado.acordou===null&&(s.estado==='luta'||chefao))estado.acordou=t;
   if(estado.venceu===null&&s.fimT>0)estado.venceu=t;
   estado.aplicar(t,estado.acordou===null?-1:t-estado.acordou,estado.venceu===null?-1:t-estado.venceu);
 });
}
function avancado(cen,F,p){
 chaoPedra(cen,F,p);B.MARCOS.x25(cen,F,p);peZelkar(cen,F,p);
 const q=cen.P.bacia.guarita;
 F.em(0,0,-p.d*.5-q.af*.5);
 tabuleiro(F,q.af,0,4.492,.843,true);F.sai();
 F.em(0,0,-p.d*.5-q.af-q.d*.5);
 chaoPedra(cen,F,q);
 const k=min(1,q.d/15.82,q.w/21);
 F.em(0,0,-1.2);torre(F,24.56,k);F.sai();
 for(const d of D){
   F.em(d*q.w*.316,0,-q.d*.157,0,-d*.198);
   torre(F,d<0?18.8:14.53,.62*k,true);F.sai();
   F.em(d*q.w*.369,0,q.d*.317,0,-d*.444,0,.804);
   draconico(F,'vigia');F.sai();
 }
 F.sai();
 for(let j=0;j<2;j++){
   const x=j?-8.341:2.862;
   bloco(F,madeira,x,.671,5.957,.171,1.342,.193);
   bloco(F,bronze,x,1.231,5.958,.24,.121,.243);
   bloco(F,madeira,x,1.414,5.967,1.311,.173,.438);
   corvo(cen,F,x,1.5005,5.967,j,j?.855:.949);
 }
}
function descanso(cen,F,p){
 const a=cen.P.andar;
 const l=3.6,n=17,h=3.06,z=4.97;
 for(let i=0;i<n;i++){
   const y=(i+1)*h/n,t=z-(i+.5)*.36;
   laje(F,i%2?'667787':'697e8b',0,y,t,2*l,.36,y+.052);
 }
 const e=z-n*.36,d=p.d*.5+e;
 laje(F,'744e43',0,h,e-d*.5,p.w-.261,d,h+.135);
 for(const j of D){
   const x=l*j;
   for(const v of [0,8,16])bloco(F,ferro,x,.52+(v+1)*h/n,z-(v+.5)*.36,.187,1.224,.174);
   pau(F,bronze,[x,1.19,z-.18],[x,h+1.01,z-16.5*.36],.083,5);
   F.em(j*6.694,0,2.28);
   torre(F,12.346,.57,true);
   F.sai();
 }
 arco(F,0,h,-4.339,2.277,3.257,1.08,4.411,basalto,13);
 bloco(F,ferro,0,h+2.801,-6.718,5.99,5.612,.376);
 for(const d of D){
   bloco(F,madeira,d*1.057,h+2.118,-6.453,2.083,4.236,.336);
   lampiao(F,2.791*d,h+2.113,-2.006,1.313,a?'ffba55':'9cf3fe');
   pendao(F,d*5.769,h+5.019,-2.351,.893,true);
   bloco(F,basalto,d*5.932,h+2.669,-4.493,5.48,5.338,3.931);
 }
}
function casas(cen,F,p){
 const vila=p.k==='vila',q=min(vila?.972:.865,p.w*.0465);
 for(const v of D){
   F.em(p.w*v*.242,0,-1.772,0,v*-.049);
   abrigo(F,q,v<0?2:1,true,p.id+(v>0?2:0));
   F.sai();
 }
 for(const i of [-1,0,1])caixa(F,p.w*.31+i*1.157,0,3.793,.59);
 F.em(-p.w*.353,0,3.72,0,.471,0,.762);draconico(F,'vigia');F.sai();
}
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 const a=cen.P.andar;
 if(p.k==='posto')avancado(cen,F,p);
 else if(p.k==='contrapeso')cabina(cen,F,p);
 else if(p.k==='forja')anel(cen,F,p);
 else if(p.k==='templo')templo(cen,F,p);
 else {
   chaoPedra(cen,F,p);
   if(p.k==='escada')descanso(cen,F,p);
   else if(a===1)galeria(cen,F,p);
   else if(a===2)oficina(cen,F,p);
   else if(p.k==='vigia'||p.k==='balista'){
     F.em(0,0,-1.418);torre(F,p.k==='vigia'?19.3:13.331,.91);F.sai();
     if(p.k==='balista')balista(F,4.31,2.434,.372);
     else {
       F.em(4.959,0,1.985,0,-.132,0,.887);
       draconico(F,'vigia');F.sai();
     }
     F.em(-5.507,0,2.174,0,.503,0,.804);draconico(F,'vigia');F.sai();
   }else if(p.k==='pouso'){
     // Tábuas aparafusadas e bordo livre ao centro para a patrulha.
     for(let j=0;j<16;j++){
       bloco(F,j%2?'745240':'795a47',.167,.06,8.624*((j+.5)/16-.5),p.w-1.138,.127,.531);
     }
     for(const v of D)for(const u of D){
       const x=v*(p.w*.5-1.047);
       pau(F,ferro,[x,0,4.304*u],[x,-1.715,3.424*u],.176,5);
       bloco(F,ferro,x,.131,u*2.214,.344,.096,4.277);
       for(let j=1;j<=3;j++)tora(F,cobre,x,.164,u*(j+.5),.099,.04,6);
     }
     F.em(0,.1235,0);
     montaria(cen,F,1.527,-.158,.741,1.176,p.id===1);
     F.em(-2.716,0,1.174,0,1.237,0,.967);draconico(F,'vigia');F.sai();
     for(const v of D){
        const x=(p.w*.5-.95)*v;
        bloco(F,madeira,x,2.486,-3.377,.233,5.496,.241);
        bloco(F,bronze,x,5.274,-3.377,.364,.237,.337);
        pendao(F,x,5.133,-3.238,.764,true);
     }
     for(let i=0;i<3;i++)saco(F,-5.31+.427*cos(i*3),0,-3.27+i*1.314,.92);
     F.sai();
   }else casas(cen,F,p);
 }
 if(p.desvio)F.em(p.desvio,0,0);
 aproxima(cen,F,p);if(p.desvio)F.sai();
 F.sai();
}
function mobilia(cen,s,F){
 const a=cen.P.andar;
 if(!s.id){
   F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
   base(F,.8,ferro);caixa(F,0,.219,0,.621);ordem(F,0,1.06,0,.218,.93);
   F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,0x8ceaff);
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
       F.cor(i%2?gelo:aco,.14,.21).lofa([[-.12,.364,.245,0,r*.497],[.58,.336,.249,0,r*.498],[1.148+.588*sin(i*3.6),.017,.019,0,r*.541]],5);
       F.sai();
     }
   }else{
     const q=j++%3;
     F.em(0,.217,0);
     if(p.t==='biombo'||p.t==='coluna'||p.t==='arvore')cristais(F,.691+.118*q);
     else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
     else if(!q)caixa(F,0,0,0,min(.762,r*.836));
     else if(q===1)cristais(F,.832);
     else saco(F,0,0,0,min(1.08,r*1.388),'cba576');
     F.sai();
   }
   F.sai();caber(F,p,i);
 }
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id],pad=s.tipo==='santuario'?4:[5,6,7][a];
 // Cada polígono do piso tem sua própria prateleira entalhada.
 const terreno=s.f.pts.map(([x,z])=>[x-s.cx,z-s.cz]);
 if(terreno.reduce((m,[x,z],i,l)=>m+x*l[(i+1)%l.length][1]-z*l[(i+1)%l.length][0],0)>0)terreno.reverse();
 F.em(s.cx,s.y,s.cz);
 const L0=terreno.flatMap(([x,z],i)=>{
   const [u,v]=terreno[(i+1)%terreno.length];return [[x,z],[(x+u)*.5,(z+v)*.5]];
 });
 macico(F,L0,-.207,cen.nivel-s.y-4.871,!a);
 F.cor(ferro).pele([L0.map(([x,z])=>[x,-.46,z]),L0.map(([x,z])=>[x,0,z])],{t0:0,t1:0});F.sai();
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,pedra);
 else L.esplanada(cen,s,K,s.tipo==='santuario'?'374357':pisos[a],pad,a===2?'344c59':basalto,a===2?'536276':'69728a',pad);
 baseDaSala(F,u,cen.nivel,a);
 const cantos=new Map();
 for(const v of u.pain){
   beira(cen,F,v,cantos);
   if(v.k)marco(cen,v.lote,F);
 }
 // Amarração contínua só nas quinas partilhadas por dois panos.
 // Pontas isoladas marcam o limite de uma das entradas.
 for(const pontos of cantos.values()){
   if(pontos.length!==2)continue;
   const [a,b]=pontos;
   if(hypot(a[0]-b[0],a[2]-b[2])<.144)continue;
   cabo(F,a,b,.052,.061,'c38c58');
 }
 if(u.porta)marco(cen,u.porta,F);
 if(s.tipo==='santuario')for(const r of [2.161,4.712,7.64])aro(F,sinal,s.cx,s.y+.009,s.cz,r,.032,52,.637);
 mobilia(cen,s,F);
}
const horas=[
 ['123356','4c9bb8','eac39c','78a8bc','ffdfbf','e0f5ff','a3acbf','1b3643',3.42,1.077,.00712],
 ['293959','7293b2','edb592','869db7','ffdeb8','d1ebff','cd9c93','2b3649',3.11,1.063,.00757],
 ['1b274c','407291','bb9084','5b778e','cae8ff','cfedff','ed8661','292437',3.06,1.029,.00698]
];
const pisos=['8099a8','907c78','706672'];
function textura(q,a){
 const m=q.piso,ant=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'marca-de-geada-'+a;
 m.onBeforeCompile=function(s){
   ant.call(this,s);
   s.fragmentShader=s.fragmentShader
   .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','float musgo=0.;')
   .replace('diffuseColor.rgb*=1.-poca*.55;',`
      float nevoa=smoothstep(.537,.828,gg+gr*.204+v.y*.021);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.704,.86),nevoa*(ponte?.012:.591)*${a?'0.':'1.'});
      if(ponte){
         diffuseColor.rgb*=.961+.089*sin(q.y*24.+sin(q.x*.93)*3.89);
      }
   `)
   .replace('float veia=smoothstep', 'float veia=.127*smoothstep')
   .replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.623);float metalnessFactor=k==9?');
 };
}
B.CENARIOS.x25=class ZarKantar extends B.CENARIOS.x25{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.vapores=[];this.sinais={};this.oficios=[];
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.764,bruma:den*.146,brumaL:den*.114,fh:1.131,
     dir:[-c.dz*.676-c.dx*.281,1.077,c.dx*.676-c.dz*.281],lua:[sin(t+.611),a?.31:.297,cos(t+.611)],tamLua:.091,sol:true,
     corLua:luz,est:.13,grade:{exp,sat:1.091}};
   this.k.luz=['ffbd77','ffe190','97e2ff'][a];
   this.paletaFonte=[basalto,pedra,bronze,'7cefe3'];
   for(const p of P.luzes){p.f=[.567,.634,.716][a];p.cor=parseInt(this.k.luz,16);}
 }
 atualiza(dt,b){this.batalha=b;super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)textura(q,this.P.andar);
   this.mar.visible=false;
   const F=new Forma(412),e=this.P.bacia.eixo;
   F.em(e.x,0,e.z,0,e.t);
   garganta(this,F);
   F.sai();
   this.serra=L.ancora(this,F);
   this.serra.name='Tumba Quebrada';this.serra.castShadow=false;
   suspensao(this);
 }
};
})(window.BT,window.THREE);
