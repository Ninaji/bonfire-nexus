// Vyrmheim · Debaixo da sombra / Under the Wing
// https://bonfiretales.com.br/mundo/regioes/vyrmhein/
// PROPOSTA de composição do recorte da Garganta ao Camarote. O trono fica fora da rota.
// O teste de margens e a distribuição das cargas seguem a oficina de X23.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);


const trabalho=[
 ['registro','vigilia','mineradores','fontes','vivendas','fundicao','subida'],
 ['espera','marcas','mercado','fontes','quartel','cartas','subida'],
 ['vassalos','saloes','escamas','fontes','ninho']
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
   const pos=k==='quartel'?.48:.564;
   for(const ang of [pos,.5,.44,.61,.392,.674,.321])for(const f of [folga,folga+3.76,folga+6.18,folga+9.2]){
     const u=mist(c.sa,c.sb,ang),[x,z]=centro(c,u,v*(c.meia+f+d*.5));
     const p={x,z,y:cota(c,u),w,d,r:hypot(w,d)*.5,h:k==='poco'?4.2:.35,t,u,k,v,i,id:c.a,recuo:f};
     if(!livre(P,p))continue;
     return guardar(p);
   }
   throw Error('Sem encaixe na via '+[P.semente,a,i,k]);
 }
 if(!a){lateral('quartel',0,-1,17.26,14.2,2.71);lateral('minas',0,1,20.812,13.5,4.16);}
 if(a===1){lateral('poco',0,1,19.13,22.47,2.968);lateral('espera',0,-1,18.27,13.9,6.73);}
 if(a===2)lateral('salao',0,1,23.15,14.24,3.78);
 if(a<2){
   for(const p of b.lotes.slice()){
     for(const [w,d,af] of [[34.619,21.94,3.43],[28.372,20.83,2.792],[24.471,18.526,2.191]]){
       const [x,z]=ponto(p,p.t,-(p.d+d)*.5-af);
       const q={x,z,t:p.t,r:hypot(w,d)*.5,w,d,y:p.y+4.329,h:.35,id:0,k:p.v>0?'ocidente':'oriente',v:p.v,af};
       if(!livre(P,q))continue;
       guardar(q);break;
     }
   }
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
     const [xx,zz]=ponto(origem,v.t,recuo*.5),lig={x:xx,z:zz,w:3.124,d:recuo,t:v.t,r:recuo*.5+1.59};
     if(b.lotes.some(p=>!separado(poligono(p),poligono(lig),.47)))continue;
     v.k=k;return v.lote=guardar(p);
    }
   }
   if(obrigatorio)throw Error('Sem lugar para '+[k,P.semente,a]);
 }
 if(a){
   const h=b.salas[4];
   const teto=cornija(h,'ninho',32.51,20.42,h.rumo+.37,true);
   teto.y-=6.26;
   if(a===1)cornija(b.salas[2],'quartel',17.26,14.2,b.salas[2].rumo-.91,true);
 }
 for(const h of b.salas){
   const s=h.s,x=h.rumo+PI*(s.id%2?.38:-.42);
   if(s.id===0&&a===2)cornija(h,'retorno',19.4,14.4,h.rumo+PI);
   if((s.tipo!=='arena'&&s.id)&&(!a||a<2&&s.id!==4||a===2&&s.id!==3))
      cornija(h,a===2?'gruta':s.id===2?'mercado':'lances',a===2?19.74:20.01,13.58,x);
   if(!s.saida){
    const k=!a?'casas':a===1?'abrigo':'estalactites';
    cornija(h,k,a===2?12.67:14.1,10.416,h.rumo-1.115);
    if(s.R>16||!s.id)cornija(h,k,13.89,10.134,h.rumo+1.235);
   }
 }
}
function implantar(P){
 const b=P.bacia,a=P.andar;
 const e=b.eixo={x:P.salas[0].cx,z:P.salas[0].cz,y:0,t:0};
 const pts=P.formas.flatMap(f=>f.pts).concat(b.lotes.flatMap(p=>poligono(p))).map(([x,z])=>noMonte(e,x,z));
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
 Object.assign(e,{x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs)});
 e.oeste=min(-88,e.x0-15);e.leste=max(88,e.x1+15);e.norte=e.z0-28;e.sul=e.z1+13;
 const x=(e.x0+e.x1)/2+3.14,z=e.norte-51.96,y=[61,47,24.53][a];
 const p=b.pinaculo={k:'pinaculo',x:e.x+x,z:e.z+z,y,t:0,w:43.8,d:34.3,h:.35,r:27.83};
 b.lotes.push(p);
 for(const p of b.lotes)[p.X,p.Z]=noMonte(e,p.x,p.z);
}
function agrupar(P){

  const anteriores=[...new Set([...P.cel.values()].flat())];
  const nivel=[-21.46,-42.37,-65.11][P.andar];
  const bacia=P.bacia={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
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
// Perfil dos degraus de gelo sobre basalto. As bases estreitam no balanço,
// alargam no sopé e acabam dentro do leito da Garganta.
const azul='294960',tinta='252439',ferrugem='834535',vinho='812938',ocreClaro='db9156',creme='dacda6',amarelo='ffbe67',gelo='78c3d5',geada='a3c8d8',agua='377b90',jade='447783',ceuFrio='507795';
const pedraFria=['324057','425666','4b5c71','384559','496077'];
function macico(F,borda,topo,pe,frio=false){
 const raios=[1.27,1.155,1.076,.964,1.028,1];
 const niveis=[pe,mist(pe,topo,.24),mist(pe,topo,.57),mist(pe,topo,.785),topo-1.317,topo];
 const a=borda.map(([x,z],i)=>1+.088*sin(i*22.365+x*.7+z*.18));
 const perfis=raios.map((r,j)=>borda.map(([x,z],i)=>{
   const e=j===5?1:r*(1+(a[i]-1)*(.9-.13*j));
   return [x*e,niveis[j]+(j===5?0:j===4?.374*sin(2.172*i):1.226*sin(1.37*i+j*.75)),z*e];
 }));
 F.pele(perfis,{t0:0,t1:0,cores:(j,i)=>[j===4?(frio?geada:'6b7c8e'):j<1?'252b40':frio&&i%4<2?(j===2?'427a91':'5c92aa'):pedraFria[(i+j+2*floor(i/2))%5]]});
}
function angulos(w,d){
 const x=w*.5,z=d*.5;
 return [[-x,z],[0,z],[x,z],[x,0],[x,-z],[0,-z],[-x,-z],[-x,0]];
}
function banco(cen,F,p){
 if(p.k==='poco'||p.k==='espera')return;
 coroa(F,p,cen.nivel);
 macico(F,angulos(p.w,p.d),-.517,cen.nivel-p.y-3.163,cen.P.andar>0);
 laje(F,basalto,0,-.169,0,p.w+.094,p.d+.114,.512);
 laje(F,cen.P.andar===2?geada:'83939b',0,0,0,p.w,p.d,.184);
 for(const v of D)for(const i of [-1,0,1]){
   const x=i*p.w*.381,z=v*(p.d*.5-.135);
   bloco(F,ferro,x,-.791,z,.578,1.53,.586);
   bloco(F,cobre,x,-.393,z,.607,.26,.661);
 }
}
function agulha(F,x,y,z,h,w,cor,ang=0,br=.026){
 F.em(x,y,z,0,0,-ang);
 F.cor(cor,.14,br).lofa([[-.139*w,.834*w,w],[.17*h,w,.93*w],[.756*h,w*.756,.823*w,h*.025],[h,0,0,h*.029]],5);
 F.sai();
}
// Um arco com cantaria saliente abre para o recuo frio ou a galeria de extração.
function mina(F,cor=amarelo){
 bloco(F,tinta,0,3.78,-4.57,15.55,7.792,2.85);
 arco(F,0,0,-1.491,3.251,3.462,.939,3.817,basalto,13);
 for(const v of D){
   bloco(F,madeira,v*2.914,1.481,-1.821,.373,3.331,.521);
   pau(F,pinho,[v*2.872,2.069,-1.761],[v*1.558,3.244,-1.761],.21,4);
   for(const x of [4.95,7.018,8.695]){
     const h=10.35+2.651*sin(x*3+.36*v);
     F.em(v*x,0,-3.345+sin(x*.533));
     F.cor('394257').lofa([[-.385,1.34,2.549],[4.571,1.227,2.596],[h*.885,.936,1.996],[h,.928,1.572]],6,{e:5});
     F.cor(gelo).lofa([[h-.873,.993,1.914],[h+.334,.866,1.662],[h+1.911,.356,.348]],6);
     F.sai();
   }
   for(const j of [0,1,2])agulha(F,v*(4.64+j*.542),-.133,1.212+.423*j,1.75+1.774*(j%2),.607,j%2?gelo:'69c8cb',.188*v,.18);
   pau(F,ferro,[v*.69,.137,-3.261],[v*.69,.137,5.111],.087,5);
 }
 for(let i=0;i<10;i++)bloco(F,pinho,0,.027,-2.86+i*.863,1.935,.136,.321);
 for(let i=-2;i<=2;i++){
   const x=i*1.616,h=8.12+.746*cos(i);
   F.em(x,0,-4.39);
   F.cor('455165').lofa([[7.441,.92,1.443],[h,1.12,2.077]],6);
   F.cor(geada).lofa([[h-.572,1.098,2.113],[h+.184,1.097,2.214],[h+.672,.784,1.634]],6);
   F.sai();
 }
 for(const [d,c] of [[6.51,'692d3c'],[5.4,'8b3b30'],[4.37,'b45031']]){
   F.em(0,3.085,-3.264+(6.51-d)*.037,PI*.5);
   F.cor(c,0,.247).lofa([[-.147,d*.47],[.084,d*.469]],12);
   F.sai();
 }
 for(let i=-3;i<=3;i++){
    const h=4.229-.117*i*i;
    bloco(F,'553537',i*.742,h*.5-.068,-2.668,.241,h,.314);
    agulha(F,i*.753,-.132,-2.786,2.441+.627*sin(i*2.24),.497,i%3?'fc9636':'ef6829',-.046*i,.746);
 }
 bloco(F,madeira,0,3.324,-1.838,6.228,.373,.488);
 for(const v of D){
   pau(F,ferro,[v*2.152,3.259,-1.484],[v*2.152,2.72,-1.379],.047);
   lampiao(F,v*2.152,2.438,-1.379,.982,cor);
 }
 // Carro sobre os dois trilhos.
 for(const v of D)for(const m of D){
   F.em(v*.693,.413,2.74+m*.721,0,0,PI*.5);
   F.cor(ferro,.34).lofa([[-.084,.264],[.084,.264]],9);F.sai();
 }
 F.em(0,.537,2.741);
 F.cor(madeira).lofa([[0,.883,1.165],[1.03,1.071,1.237]],8,{e:7});
 F.cor(ferro).lofa([[.904,1.097,1.258],[1.119,1.128,1.279]],8,{e:7});
 for(let i=-1;i<=1;i++)agulha(F,.36*i,.973,i*.363,.676+.18*(i+1),.319,'5abbd1',i*.28,.39);
 F.sai();
 for(const v of D)caixa(F,v*5.391,0,4.176,.94);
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
// Construção de serviço, de costas para a montanha.
function sobrado(F,x,y,z,t,k,n=2,telha='62425a',rural=false){
 F.em(x,y,z,0,t,0,k);
 const h=3.395*n;
 bloco(F,n===3?'444966':'536078',0,h*.5-.086,0,6.09,h+.207,4.243);
 for(const v of D){
   for(const i of [1,2]){
     const z=2.164*v;
     pau(F,'48313a',[0,h+1.759,z],[i===1?-2.791:2.791,h+.191,z],.129,4);
   }
   for(const y of [.337,h-.11])bloco(F,'342b38',v*3.066,y,0,.231,.273,4.518);
   for(const j of [-1,0,1]){
     const x=v*(1.84+j*.584);
     F.cor(geada).lofa([[h-.651-.213*cos(x*3),.019,.019,x,2.491],[h+.089,.112,.119,x,2.42]],4);
   }
 }
 for(const i of D){
   pau(F,pinho,[i*2.886,h-.131,-2.211],[i*.071,h-2.94,-2.211],.13,5);
   bloco(F,pinho,i*1.539,.387,-2.131,2.921,.317,.297);
 }
 for(const v of D){
   for(const j of D)bloco(F,'443039',2.873*v,h*.5,2.074*j,.41,h+.113,.394);
   for(let j=0;j<n;j++){
     const b=3.395*j;
     if(rural&&j===0){
       bloco(F,ferro,v*1.843,1.589,2.133,1.303,2.476,.177);
       for(let i=-2;i<=2;i++)bloco(F,madeira,v*1.843,1.578+.418*i,2.273,1.245,.322,.147);
       pau(F,pinho,[v*1.335,.506,2.357],[v*2.339,2.61,2.357],.09);
     }else vidroQuente(F,v*1.908,b+1.75,2.136,.998,1.287);
     F.em(3.047*v,b+1.829,.163,0,PI*v*.5);vidroQuente(F,0,0,0,1.16,1.094);F.sai();
   }
 }
 for(let j=1;j<n;j++){
   bloco(F,madeira,0,3.395*j,0,6.179,.262,4.482);
   vidroQuente(F,0,3.395*j+1.728,2.135,.841,1.331,'ffd994');
 }
 porta(F,0,2.189);
 empena(F,6.181,4.548,h,1.998,telha,'44374a','372235',.321);
 for(const v of D){
   F.em(1.588*v,h+.919,0,0,0,-v*.574);
   bloco(F,neve,0,.21,-.371,3.435,.151,4.097);
   bloco(F,neve,-.58*v,.201,1.891,2.01,.119,.489);
   F.sai();
 }
 bloco(F,basalto,-1.613,h+1.803,-1.14,.637,2.384,.791);
 bloco(F,ferro,-1.613,h+3.015,-1.14,.811,.174,.966);
 bloco(F,neve,-1.613,h+3.171,-1.14,.709,.141,.896);
 F.sai();
}
// Cada lance parte do patamar que o anterior deixou.
function lances(F,principal=false){
 const d=9.637,h=4.317,n=22;
 const largura=2.321;
 for(let j=0;j<3;j++){
   const m=j%2?-1:1,y=h*j,z=3.63-j*2.496;
   F.em(0,y+h*.5-.612,z,0,0,atan2(h*m,d));
   bloco(F,basalto,0,0,0,hypot(h,d),.42,largura);
   F.sai();
   for(let i=0;i<n;i++){
     const x=d*((i+.5)/n-.5)*m,a=y+h*(i+1)/n;
     bloco(F,i%4?'7c8798':'8d9baa',x,a-.379,z,d/n,.758,largura+.085);
   }
   for(const v of D){
     const b=z+v*(largura*.5-.046);
     for(const i of [0,7,14,21]){
       const x=d*((i+.5)/n-.5)*m,a=y+h*(i+1)/n;
       bloco(F,madeira,x,a+.437,b,.159,1.481,.191);
       bloco(F,cobre,x,a+1.054,b,.201,.147,.211);
     }
     pau(F,'be8351',[-4.633*m,y+1.178,b],[4.633*m,y+h+1.003,b],.077,6);
   }
   const a=y+h,x=m*(d*.5+1.605);
   laje(F,geada,x,a,z-(j===2?0:1.248),3.21,j===2?2.457:4.991,.54);
   F.em(x,0,z-(j===2?0:1.144));
   const curva=j===2?1.149:2.175;
   F.cor('43536b').lofa([[-.37,1.861,curva],[a*.614,1.45,curva*.884],[a*.834,1.577,curva],[a-.473,1.528,curva]],8,{e:5});
   fratura(F,2.632,0,curva-.575,a-.834,j);
   for(const v of D)F.cor('81c9e4',.16,.14).lofa([[a-1.614,.037,.019,.513*v,curva+.134],[a-.42,.213,.173,.431*v,curva]],5);
   bloco(F,ferro,x>0?1.319:-1.319,a+.481,0,.284,1.327,.297);
   lampiao(F,x>0?1.319:-1.319,a+1.425,0,.784);
   F.sai();
 }
 laje(F,geada,0,h*3,-4.549,16.11,3.917,.712);
 blocoEntre(F,'334759',0,-4.813,15.391,3.154,-.079,h*3-.562);
 for(let i=-2;i<=2;i++){
   F.em(i*3.084,0,-3.673);
   fratura(F,3.456,0,0,h*3-.333,i);
   F.sai();
 }
 sobrado(F,1.31,3*h,-4.751,0,.743,principal?2:1,'832c3a');
 for(const v of D){
   agulha(F,v*8.34,-.17,-4.742,15.73+v*1.457,1.061,'6faeca',.007*v);
   agulha(F,v*8.42,-.17,-4.308,11.821+v*1.186,.629,'42648a',-.026*v);
 }
 for(const v of D)for(const j of [0,1]){
   const i=v*(4.1+j*2.341);
   F.em(i,0,-3.12);
   F.cor(geada).lofa([[7.531+j*.37,.024,.012],[11.03,.251,.253],[12.294,.392,.326]],5);
   F.sai();
 }
}
// Frente contínua da geleira. Três dobras formam uma sela, uma cornija e
// uma crista recortada. As línguas de gelo avançam por dentro das fraturas.
function margem(F,w,h,fria,pe,norte=false,alto=false){
 const n=ceil(w/4.224),m=10;
 const crista=(x,i)=>{
   const k=abs(x/w),sela=.39*(1-abs(2*(i/17%1)-1)),vale=norte?lim((abs(x)-24)/27,0,1):1;
   return (18.477+h*(.686+.26*sin(x*.093)+.211*sin(x*.173+2.451)+sela)+17.98*abs(cos(i*.217))**7+2.164*sin(i*6.945))*(.271+vale*.729)*(alto?(norte?.697:.432+.281*cos(.051*x)+.158*sin(.143*x)):1);
 };
 const perfil=i=>{
   const x=w*(i/n-.5),r=max(8.35,crista(x,i)),d=2.122*cos(i*1.127)+.423*sin(x*.477),
   q=1.577*sin(i*.8297),f=cos(x*.117),pulso=4.632*cos(i*.236);
   return [[pe,6.243],[pe*.64,5.271],[pe*.33,.433],[r*.114,-.481],[r*.298,-.173],
      [r*.354,-2.437],[r*.418,-2.96],[r*.426,-9.215],[r*.493,-14.121],[r*.81,-23.191],[r,-28.497]]
     .map(([y,z],j)=>[x+q*j*.281+sin(j*1.78+x*.2)*.621,y+(j===0?0:1+.428*sin(i*3.211)+1.81*sin(j*2.728+i*.844)),
      z+d*cos(.269*j)+pulso+f]);
 };
 let linha=perfil(0);
 for(let i=1;i<=n;i++){
   const b=perfil(i);
   for(let j=0;j<m;j++){
     const fenda=sin(i*1.883)+sin(i*.376-.264*j);
     const geloVivo=fria&&j>=4||j>1&&j<7&&fenda>.287||j>6&&fenda>.71;
     const branco=j===6||j===9||j===8&&fenda>.14||j===7&&fenda>.88;
     const c=geloVivo?'5795ac':j<3?'334558':pedraFria[(3*i+j)%5];
     const a=branco?j===6?geada:neve:c;
     F.cor(a).tri(linha[j],b[j],linha[j+1]);
     F.cor(branco&&j===9?'d8e8ea':geloVivo&&j!==6?'7dbbcc':branco?geada:c).tri(b[j],b[j+1],linha[j+1]);
   }
   if(i%4===1||i%11===0){
     const [x,y,z]=b[5],l=2.65+1.66*cos(.78*i),a=2.194*cos(i*.982);
     F.em(x,y,z-1.77);
     const ponta=1.249+2.627*sin(i*1.638),s=6.713+4.672*sin(4.825*i);
     F.cor(i%3?'5797b4':'394e64').lofa([[-13-s,l*.386,1.977,a*1.619,1.413],[-s,l*.93,3.147,a,1.217],[ponta,l*1.223,3.864],[ponta+3.357,l,2.553,-a,-1.706]],5);
     F.cor(i%3?'83c6df':neve).lofa([[ponta+1.192,l*1.166,3.541,-.372*a,-.517],[ponta+3.761,l,2.814,-a,-1.569],[ponta+4.413,.841,1.279,-a-1.275,-2.354]],5);
     for(const j of [-1,0,1])F.cor('83cce6',.12,.1).lofa([[-s-7.42-1.891*j,.018,.018,j*.667,3.631],[-s+.316,.55,1.231,j*.58,2.92],[ponta,.496,2.51,j*.77,.674]],4);
     F.sai();
   }
   linha=b;
 }
}
function baseVale(F,e,a,b){
 // O solo sobe contra as duas paredes e a garganta escava uma passagem
 // entre elas. A cota das banquetas inferiores preserva o vão das pontes.
 const n=ceil((e.leste-e.oeste+120)/4.67),m=ceil((e.sul-e.norte+173)/4.484);
 let linha;
 for(let i=0;i<=m;i++){
   const pontos=[];
   for(let j=0;j<=n;j++){
     const x=mist(e.oeste-60,e.leste+60,j/n),z=mist(e.norte-71,e.sul+102,i/m);
     const calha=abs(x-6.712*sin((e.sul+69-z)/9.84*.812));
     
     const centro=lim((calha-6.814)/21.417,0,1);
     const margem=lim((23.263-min(x-e.oeste,e.leste-x,z-e.norte,e.sul+66-z))/32.241,0,1);
     const r=.192+.177*cos(x*.082+z*.21)+.114*sin(x*.231+z*.154)+.134*abs(cos(x*.314)*sin(z*.21));
     const y=b-2.03+abs(b)*min(.674,centro*(r+.36*margem));
     pontos.push([x,y,z]);
     if(j&&linha){
       const q=pontos[j],r=linha[j],s=linha[j-1],t=pontos[j-1];
       const cor=y<b+1.323?'36677b':y<b+6?'435a72':a?'6987a0':'57738f';
       F.cor(cor).tri(q,r,s);
       F.cor(y>b+5.37&&y-r[1]<.856?'7b99ae':cor).tri(s,t,q);
     }
   }
   linha=pontos;
 }
}
function fratura(F,w,y,z,h,i=0){
 const p=i*.731+h*.488;
 F.em(0,y,z);
 const anel=(r,b)=>[[-.532*w*r,b,-.462],[(-.295+.046*cos(p))*w*r,b+.574,1.194],[.222*w*r,b+.481,1.308],[.5*w*r,b,.029],[.456*w*r,b,-.693],[-.5*w*r,b,-.681]];
 const perfis=[anel(.941,-.438),anel(1.057,h*.291),anel(.913,h*.483),anel(1.044,h*.512),anel(.91,h*.641),anel(.787,h*.941)];
 F.pele(perfis,{cores:(j,i)=>[j===2?'70aabe':i===1&&j===4?'657e93':pedraFria[(i*3+j)%5]]});
 F.sai();
}
function coroa(F,p,nivel){
 const h=p.y-nivel;
 if(p.k==='oriente'||p.k==='ocidente'){
   for(const v of D)for(let i=-1;i<=1;i++){
     const alto=h*(.772+.101*cos(i*1.9+v*.722));
     F.em(v*(p.w*.5-.122),-h,p.d*i*.307,0,v*PI*.5);
     fratura(F,p.d*.446,0,.69,alto,4*i+v);
     F.sai();
   }
 }
 const l=p.d*.5;
 for(let j=-2;j<=2;j++){
   const x=j*p.w*.167;
   F.em(x,-h,l);
   const y=h*(.705+.184*sin(x*3+.742));
   fratura(F,p.w*.209,0,.916,y,j);
   if(j%2)agulha(F,0,y-.51,1.327,2.913,1.184,'69b9d4',-.391*cos(x*.39));
   F.sai();
 }
}
function maoFrancesa(F,x,y,z,h,cor=madeira){
 const dy=h*.522;
 pau(F,cor,[x,y-h,z],[x,y-.174,z+dy],.146,5);
 pau(F,ferro,[x,y-.173,z-.147],[x,y-.173,z+dy],.136,5);
}
function escadaFixa(F,x,z,y,alto,k=1.352,queda=.491){
 const n=ceil((alto-y)/.312);
 for(const v of D){
   const q=x+v*k*.5;
   pau(F,'80523b',[q,y-.018,z+queda],[q,alto,z],.081,5);
   pau(F,'ab7952',[q,alto-.072,z],[q,alto+.912,z],.081,5);
   pau(F,ferro,[q,alto-.203,z+.017],[q,alto-.203,z-.388],.063,6);
 }
 for(let i=1;i<=n;i++){
   const t=i/n;
   bloco(F,i%4?pinho:ocreClaro,x,mist(y,alto,t)-.05,z+queda*(1-t),k+.041,.102,.175);
 }
}
function escadaCurta(F,x,z,baixo,alto,d,k){
 const n=ceil((alto-baixo)/.245);
 F.em(x,baixo,z);
 const h=alto-baixo;
 for(const v of D){
   const u=v*(k*.5-.061);
   pau(F,madeira,[u,h-.227,-.068],[u,-.149,d+.063],.158,5);
   for(let j=0;j<3;j++)
     bloco(F,ferro,u,mist(h+.378,.483,j*.5),d*.5*j,.126,1.373,.135);
   pau(F,pinho,[u,h+1.071,0],[u,1.116,d],.078,6);
 }
 for(let j=0;j<n;j++){
   const u=(j+.5)/n,y=h*(1-j/n);
   bloco(F,j%3?'704639':'946148',0,y-.103,u*d,k,.206,d/n);
 }
 F.sai();
}
function aldeia(cen,F,p){
 const l=p.d*.5,z=l-5.91;
 if(!cen.P.andar&&p.v<0)escadaCurta(F,7.872,l,-4.329,0,p.af+.009,1.268);
 else if(!cen.P.andar)escadaCurta(F,9.61,l,-4.329,0,p.af+.009,1.268);
 F.em(0,0,z);
 lances(F,p.v<0);
 F.sai();
 // A cornija do fundo recebe os dois últimos lances fixos. O morro
 // se abre no centro para deixar solta a empena sobre a escadaria.
 for(const lado of D){
   if(p.w>29){
     const x=lado*12.329,k=lado<0?1.089:1.126,n=p.v===lado?3:2;
     sobrado(F,x,0,2.345,0,k,n,'583947');
     vapor(cen,F,x-1.613*k,k*(3.395*n+3.25),2.345-1.14*k,.771,5.788,0xc7d5da);
     laje(F,'657588',x,-.004,6.871,1.634,4.213,.15);
   }
   if(p.d<21)continue;
   const m=lado*6.072;
   F.em(m,0,z-11.837);
   F.cor('39475a').lofa([[-.271,6.154,3.373],[8.371,5.892,3.499],[13.211,5.611,3.476],[17.792,6.062,3.691],[18.263,5.95,3.719]],8,{e:4});
   F.cor(geada).lofa([[17.926,6.131,3.851],[18.462,5.937,3.91],[18.911,5.918,3.812]],8,{e:4});
   sobrado(F,0,18.911,-.311,0,1.103,lado>0?2:1,'762e40');
   for(const v of D)agulha(F,v*4.558,18.56,0,4.95+1.731*sin(v+2*lado),1.376,gelo,.129*v);
   F.sai();
   const x=4.955*lado;
   // Passadiço diante da porta. A volta por fora revela o acesso
   // para quem vem das pontes do sul.
   laje(F,'839aa9',lado*7.82,18.897,z-7.81,8.541,2.791,.322);
   for(const u of [6.82,9.51,11.891]){
     maoFrancesa(F,u*lado,18.804,z-9.317,5.283);
     bloco(F,madeira,u*lado,19.244,z-6.561,.196,1.334,.203);
     bloco(F,bronze,u*lado,19.921,z-6.561,.234,.129,.237);
   }
   cabo(F,[6.82*lado,19.797,z-6.561],[9.51*lado,19.797,z-6.561],.184,.074,ocreClaro);
   cabo(F,[9.51*lado,19.797,z-6.561],[11.891*lado,19.797,z-6.561],.184,.074,ocreClaro);
   F.em(12.023*lado,0,z-11.837,0,lado*PI*.5);
   fratura(F,6.114,0,.183,14.864,lado);
   fratura(F,4.719,0,.429,9.351,1-lado);
   F.sai();
   // A parede do fundo também recebe estratos e gelo antigo.
   F.em(lado*6.009,0,z-15.021,0,PI);
   for(let j=-1;j<2;j++){
     F.em(j*3.722,0,.29);
     fratura(F,4.424,0,.011,14.184+2.319*sin(j+lado),j);
     agulha(F,.385,10.523,1.076,5.867+1.353*cos(j+lado),1.052,gelo,.101*lado);
     F.sai();
   }
   F.sai();
   for(const v of D)maoFrancesa(F,x+v*1.032,18.804,z-8.833,4.33);
   escadaFixa(F,x,z-6.32,12.951,18.897,1.257,.749);
 }
}
function esteio(F,x,y,z,n){
 F.em(x,y,z);
 F.cor(ferro).lofa([[-.138,.481],[.251,.476],[.359,.278]],7);
 F.cor('714639').lofa([[.184,.267],[n,.196]],7);
 for(const h of [.416,n-1.25,n-.255])F.cor(ferro,.221).lofa([[h-.116,.285],[h+.106,.281]],7);
 F.cor(bronze,.296).lofa([[n-.06,.275],[n+.118,.237]],7);
 F.cor(geada).lofa([[n+.013,.235],[n+.133,.181],[n+.557,0]],5);
 F.sai();
}
function marca(F,x,y,z,t,k=1){
 F.em(x,y,z,0,t,0,k);
 esteio(F,0,0,0,4.995);
 pau(F,pinho,[-.035,4.621,0],[1.985,4.621,0],.094,5);
 pau(F,ferro,[.078,3.879,-.074],[1.236,4.607,-.061],.076,5);
 for(const x of [.487,1.612])bloco(F,bronze,x,4.539,.016,.154,.339,.17);
 const b=F.o;
 for(const v of D){
   const z=v*.049;
   const q=(x,y)=>[x,y,z];
   const faixa=(c,...pts)=>{const p=pts.map(([x,y])=>q(x,y));F.cor(c).quad(...(v>0?p:p.reverse()));};
   faixa(vinho,[.37,1.971],[1.757,2.467],[1.757,4.49],[.37,4.49]);
   F.em(0,0,v*.023);
   faixa(bronze,[.371,2.119],[1.756,2.613],[1.756,2.704],[.371,2.211]);
   faixa(ocreClaro,[.37,4.244],[1.757,4.244],[1.757,4.328],[.37,4.328]);
   for(const j of [0,1,2]){
     const y=3.744-.244*j;
     faixa(sal,[.684,y-.16],[1.481-.091*j,y+.078],[1.352-.088*j,y+.144],[.631,y]);
   }
   F.sai();
 }
 F.o=b;F.sai();
}
// Alinhamentos derivados do corte sul–norte de Vyrmheim. As câmaras do
// Andar Baixo continuam na margem do rio e recebem o calor das fendas.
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
     diffuseColor.a*=pow(max(0.,1.-r),2.)*smoothstep(2.4,6.,1./gl_FragCoord.w);`);
 };
 const o=new T.InstancedMesh(geo,m,v.length*6),g=new T.Object3D();
 o.name='Vapor térmico';o.frustumCulled=false;cen.g.add(o);
 v.forEach((q,j)=>{for(let i=0;i<6;i++)o.setColorAt(6*j+i,new T.Color(q.cor));});
 cen.movimentos.push(t=>{
  v.forEach(({eixo,raio,altura},j)=>{
    for(let i=0;i<6;i++){
      const k=(i/6+t*.157+.133*j)%1,r=raio*(.406+.765*k)*sin(PI*k)**.61;
      g.position.copy(eixo);g.position.y+=altura*k;
      g.position.x+=k*raio*(.413*sin(k*7+j)+.829*k);
      g.position.z+=k*raio*(.491*cos(k*8+j)+.277*sin(t+j));
      g.scale.set(r*(.84+.264*k),r*(1.69-.56*k),r);
      g.rotation.y=k*PI+.634*j;
      g.updateMatrix();o.setMatrixAt(6*j+i,g.matrix);
    }
  });o.instanceMatrix.needsUpdate=true;
 });
}
function ponteAlta(F,w,h,largura=4.11){
 const n=ceil(w/1.019);
 const y=x=>h-3.037*cos(PI*x/w);
 for(let j=0;j<n;j++){
   const a=w*(j/n-.5),b=a+w/n;
   F.em((a+b)*.5,(y(a)+y(b))*.5,0,0,0,atan2(y(b)-y(a),b-a));
   bloco(F,j%2?madeira:ocre,0,-.213,0,hypot(y(b)-y(a),b-a)-.016,.427,largura);
   F.sai();
 }
 for(const v of D){
   const z=v*(largura*.5-.18);
   for(const k of [-.458,.681,1.379]){
     const p=[];
     for(let i=0;i<27;i++){
       const x=(i/26-.5)*w,h=y(x);
       p.push([x,h+k,z]);
       if(k<0)bloco(F,madeira,x,h+.403,z,.146,2.069,.152);
     }
     F.cor(k>0?ocre:ferro).curva(p,k>0?.099:.194,5);
   }
 }
}
function penhasco(F,x,z,y,r,base,gelado=true){
 F.em(x,y,z);
 const c=Array.from({length:12},(_,i)=>[sin(i*PI/6)*r,cos(i*PI/6)*r*.791]);
 macico(F,c,-.391,base-y-3.169,gelado);
 F.cor(gelado?geada:pedra).lofa([[-.55,r*1.046,r*.81],[0,r*1.038,r*.806]],12,{t0:0});
 F.sai();
}
function costelas(F,x,y,z,angulo){
 F.em(x,y,z,0,angulo);
 for(let i=0;i<9;i++){
   const h=3.865+6.211*sin((i+.5)*PI/9),u=(i-4)*2.762;
   for(const v of D)F.cor(osso).curva([[u,-1.768,1.154*v],[u,h*.271,3.949*v],[u-.116,h*.763,4.53*v],[u-.47,h*.978,3.62*v],[u-.79,h,2.997*v]],[.673,.562,.467,.317,.014],6);
 }
 F.sai();
}
function garganta(cen,F){
 const e=cen.P.bacia.eixo,b=cen.nivel,a=cen.P.andar;
 const {oeste:u,leste:v,norte:n,sul:s}=e,x=(u+v)*.5,z=(s+n)*.5;
 const h=[36.127,25.691,8.623][a];
 for(const [X,Z,t,w,k] of [[u,z,PI/2,s-n+144,1],[v,z,-PI/2,s-n+144,1.126],[x,n,0,v-u+57,1.215]]){
   F.em(X,0,Z,0,t);
   margem(F,w,h*k,a===2,b-11,t===0,a===2);
   F.sai();
 }
 for(const p of cen.lotes){
   if(!['ocidente','oriente'].includes(p.k))continue;
   F.em(p.X,p.y,p.Z,0,p.t);
   banco(cen,F,p);
   aldeia(cen,F,p);
   F.sai();
 }
 cumes(cen,F,e);
 const gruta=e.sul+90;
 F.em(x,0,gruta,0,PI);
 margem(F,v-u+44,h*.51,true,b-8);
 F.sai();
 const p=cen.P.bacia.pinaculo;
 penhasco(F,p.X,p.Z,p.y,34.461,b);
 // A muralha termina em contrafortes inclinados sob o terraço da geleira.
 for(let i=-4;i<=4;i++){
   const t=i*.347,h=p.y-8.561-6.221*cos(i*1.863),k=1+.231*sin(i*3.639);
   F.em(p.X+31.143*sin(t),0,p.Z+24.442*cos(t),0,t);
   F.cor(i%3?'47728b':'34566c').lofa([[b,11,13,0,7],[.38*h,10*k,10.614,1.468,4.677],[h,6*k,6.112,0,2.465]],6);
   F.cor(i%3?'91bbcc':'6ea1ba').lofa([[h-7.227,7.613*k,7.903,.516,3.198],[h+1.09,6.274*k,6.328,0,2.813],[h+5.875,3.345*k,4.29,-1.62,-1.619]],6);
   F.sai();
 }
 F.em(p.X,p.y,p.Z);
 B.MARCOS.x24(cen,F,p);
 F.sai();
 const largura=v-u+263,prof=s-n+219;
 laje(F,'263043',x,b-.8,z,largura,prof,7.13);
 baseVale(F,e,a,b);
 const fluxo=k=>6.712*sin(.812*k);
 for(let i=0;i<34;i++){
   const w=9.84,zz=s+69-i*w;
   const q=(d,k)=>[fluxo(i+k)+d,b,zz-w*k];
   F.cor(i%2?'397790':'40778c',.21,.139).quad(q(-6,0),q(6,0),q(6,1),q(-6,1));
   for(const l of D){
     const u=fluxo(i)+l*8.233;
     F.em(u,b,zz);
     const r=1.604+1.621*(i%3);
     F.cor('477182').lofa([[-.974,r,6.102],[1.734,r*.833,5.71],[2.094,r*.543,4.826]],6);
     if(i%3===0){
       F.cor('ff823a',0,1.4).lofa([[1.884,.863,3.17],[2.347,.724,1.997]],7);
       vapor(cen,F,0,2.047,0,2.993,min(27.31,-b-3.44),0xffdfc2);
     }
     F.sai();
   }
 }
 // Boca da Garganta. As três pontes de tábua e corda unem os dois lados.
 for(const j of [0,1,2]){
   const z=s+14.75+j*19.473,y=(a===0?2.417:-6.73)+[0,1.214,13.616][j],w=88.176+6.126*j;
   F.em(0,0,z);ponteAlta(F,w,y,5.941);F.sai();
   for(const l of D){
     const x=(w*.5+16.27*1.038*cos(PI/12))*l;
     penhasco(F,x,z,y,16.27,b);
     // O primeiro par de vigas se prende à face de cada margem.
     for(const v of D){
       const Z=z+v*2.749;
       bloco(F,ferro,l*(w*.5-.634),y-.58,Z,3.738,.466,.427);
       pau(F,pinho,[l*(w*.5+4.414),y-3.93,Z],[l*(w*.5-2.024),y-.486,Z],.164,6);
       bloco(F,bronze,l*(w*.5-.064),y-.484,Z,.396,.687,.613);
     }
     sobrado(F,x,y,z,l*-PI*.5,1.377,j===2?3:2,j%2?'4e3950':'793039');
   }
 }
 if(!a){
    const z=s+24.4865;
    penhasco(F,-31.296,z,-3.983,17.491,b);
    costelas(F,-31.296,-3.983,z,.121);
 }
}
function figurante(F,n){
 const vigia=n==='hekla',mina=n==='kobold',tinta=vigia?'ab2e36':mina?'ad6f46':'37506d',pele=vigia?'ffb782':mina?'d0845d':'925d54';
 const b=(...u)=>bloco(F,...u);
 for(const v of D){
   b(negro,v*.182,.132,.063,.302,.263,.47);
   pau(F,'2e344d',[v*.188,.199,0],[v*.201,.83,0],.158,6);
   b(madeira,v*.195,.436,0,.346,.112,.309);
   b(aco,v*.189,.544,.118,.287,.171,.127);
 }
 F.cor(tinta).lofa([[.54,.475,.32],[.744,.427,.306],[1.085,.359,.246],[1.366,.429,.354],[1.503,.272,.216]],8);
 F.cor(madeira).lofa([[.812,.432,.323],[.967,.401,.288]],8);
 b(bronze,0,.891,.307,.19,.127,.075,.16);
 F.cor(vigia?'782638':ferro).lofa([[.364,.613,.088,0,-.357],[1.491,.38,.139,0,-.269]],7);
 if(mina)F.cor(pele).curva([[0,.68,-.28],[.03,.415,-.674],[.13,.437,-1.092],[.148,.617,-1.371]],[.145,.129,.075,.009],6);
 F.cor(pele,0,vigia?.594:.172).lofa([[1.364,.197],[1.519,.286,.348,0,.066],[1.873,.321,.362,0,.062],[2.007,.242]],8);
 F.cor(negro).lofa([[1.367,.326,.196,0,-.113],[1.821,.389,.346,0,-.058],[2.043,.315,.307],[2.119,.189]],8);
 for(const v of D){
   F.em(.447*v,1.368,.014,0,0,-v*.12);
   F.cor(ferro,.31).lofa([[-.183,.237,.253],[.028,.273,.297],[.137,.137,.136]],7);
   F.cor(vigia?creme:bronze).lofa([[-.044,.285,.323],[.037,.271,.319],[.184,.094,.083]],7);
   F.sai();
   const alto=vigia&&v===-1;
   const a=alto?[-.701,1.444,.268]:[.523*v,1.057,.211],q=alto?[-.241,1.922,.512]:[v*.286,1.121,.558];
   pau(F,tinta,[.437*v,1.317,.055],a,.145,7,.29);
   pau(F,vigia?'ad5c42':ferro,a,q,.129,6,vigia?.31:.07);
   volume(F,vigia?'dd895d':'523d3a',...q,.129,.124,.113,vigia?.43:.071);
   if(alto){
     b('af6542',-.078,1.926,.519,.397,.143,.164,.412);
     for(let i=0;i<3;i++)b('ffc083',.117,1.881+i*.043,.532,.101+.037*i,.041,.137,.312);
   }
   F.em(v*.133,1.706,.391,0,v*.243);
   b('ffecd1',0,0,0,.104,.113,.048,.459);
   b('29182d',-.011*v,0,.024,.071,.113,.046);
   b('ffdea7',-.012*v,.022,.048,.026,.033,.024,.369);
   F.em(0,.112,.016,0,0,v*.195);
   b('3c202b',0,0,0,.168,.045,.071);
   F.sai().sai();
   if(vigia){
     F.cor(negro).curva([[.16*v,2.066,0],[.292*v,1.773,.142],[.324*v,1.41,.116]],[.16,.136,.06],5);
     pau(F,'dda265',[v*.291,1.997,-.03],[v*.506,2.313,-.161],.084,5);
     F.cor(creme).curva([[v*.476,2.247,-.119],[v*.482,2.438,-.209]],[.094,.003],5);
   }else{
     b(pele,.347*v,1.852,-.041,.248,.153,.169);
     F.cor('e3c799').curva([[v*.171,1.941,-.067],[v*.336,2.3,-.192]],[.114,.002],5);
   }
 }
 if(mina)b(pele,0,1.624,.345,.483,.18,.295);
 else {
   b(pele,0,1.633,.424,.071,.068,.062,.283);
   b('752f35',0,1.558,.393,.127,.038,.042,.176);
 }
 F.cor(vigia?creme:tinta).lofa([[1.326,.379],[1.445,.448],[1.53,.334]],9);
 b(gelo,0,1.414,.413,.119,.177,.071,.72);
 if(vigia){
   F.cor('b3513e',0,.235).lofa([[1.883,.414],[2.052,.394],[2.155,.176]],9);
   F.cor('ffdfa7',0,.254).lofa([[1.871,.418],[1.966,.427]],9);
   b(bronze,0,1.96,.394,.177,.204,.096,.271);
   ordem(F,.319,1.086,.598,.197,.514);
 }else if(!mina)ordem(F,0,1.072,.603,.099,.733);
}
// Os mensageiros apoiam as duas patas na tábua.
function mensageiro(cen,p,apoio,j,pequeno=false){
 const escala=pequeno?.804:1.134;
 const g=new T.Group(),r=new T.Group();g.add(r);cen.g.add(g);
 const grupo=(nome,F,q=r)=>{
   const m=new T.Mesh(F.geo(),cen.materialFundo);
   m.name=nome;m.castShadow=false;m.receiveShadow=true;q.add(m);return m;
 };
 const F=new Forma(133+j);
 const b=(...args)=>bloco(F,...args);
 for(const v of D){
    b(ferro,.123*v,.029,.063,.08,.058,.241);
    b(negro,.123*v,.143,.018,.061,.236,.068);
 }
 F.em(0,.403,-.052,-.257);
 b('e8f1fc',0,0,0,.38,.376,.492,.19);
 b('d1e1f1',0,.04,-.231,.332,.283,.246,.134);
 b('dbe8f2',0,.143,.174,.411,.421,.314,.201);
 F.sai();
 b('ffffff',0,.738,.169,.359,.358,.354,.236);
 b('f6ffff',0,.89,.193,.319,.112,.267,.215);
 b('e7f3f4',0,.586,.318,.292,.238,.142,.14);
 b('322838',0,.728,.402,.214,.165,.156);
 b('453749',0,.721,.539,.164,.112,.128);
 b('251e2a',0,.666,.612,.114,.128,.071);
 b('241c2c',0,.653,.477,.144,.063,.191);
 b('b9d3e7',0,.298,-.488,.166,.078,.436,.189);
 for(const v of D){
    b('952335',.181*v,.795,.235,.048,.094,.108,.396);
    b('fe361d',.167*v,.793,.342,.052,.079,.045,.951);
    b('ffffff',.206*v,.816,.254,.014,.029,.029,.833);
    b('ccdeef',v*.106,.326,-.432,.109,.071,.336,.183);
 }
 if(!pequeno){
   b('af2939',.126,.145,.016,.111,.084,.097);
   F.em(.161,.166,-.032,.63);
   b('ffda91',.012,0,-.197,.096,.103,.41,.493);
   b('ad372d',.015,0,-.091,.111,.122,.075);
   F.sai();
 }
 grupo('Corvo de Gelo',F);
 const asas=D.map(v=>{
   const A=new Forma(271);
   for(let k=0;k<4;k++)bloco(A,['f4fbff','deedf8','c0e2f3','96beda'][k],v*(.074+k*.156),.003*k,.014-k*.021,.169,.137-k*.016,.347-k*.064,.15);
   const m=grupo('Penas de voo',A);
   m.position.set(v*.218,.515,.117);return m;
 });
 g.scale.setScalar(escala);g.rotation.y=p.t;
 const [x,z]=ponto(p,p.t,apoio.z,apoio.x);g.position.set(x,p.y+apoio.y,z);
 cen.movimentos.push(t=>{
    const fase=((t+1.89*j)%7.74)/7.74,u=lim((fase-.27)/.557,0,1),a=sin(PI*u)**2;
    const voo=j===0?a:0;
    if(pequeno){
      const x=p.saida.x-apoio.x,z=p.saida.z-apoio.z;
      r.position.set(voo*x*2.399/escala,voo*(1.619+.058*sin(13*t))/escala,voo*z*2.399/escala);
    }else r.position.set(-.386*voo*sin(PI*2*u),voo*(1.934+.093*sin(t*12)),voo*3.012);
    for(let i=0;i<2;i++){
      const curva=min(1,voo*7);
      asas[i].rotation.order='YXZ';
      asas[i].rotation.y=D[i]*mist(j===1?1.383:1.087,0,curva);
      asas[i].rotation.z=D[i]*mist(-.304,.839*sin(12*t),curva);
    }
    r.rotation.y=.178*sin(t*2+j)+.573*j-(pequeno?.762*min(1,voo*6):0);
    if(pequeno&&j===0)r.rotation.x=-.123*sin(u*2*PI);
    cen.sinais[p.k+j]=[voo,...r.position.toArray()];
 });
}
function correio(cen,F,p){
 const q=p.vigia;
 F.em(q.x,q.y,q.z,0,-.199);
 figurante(F,'hekla');
 F.sai();
 p.poleiros.forEach((a,j)=>mensageiro(cen,p,a,j));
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
  K.cor(['91614c','905c44','687895'][a],t);K.o=12+[1,1,5][a];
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
  via(cen,c,i,F,pt,w,ini,fim,lado);
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
function aproxima(cen,F,p){
 // O trecho lateral termina sobre a longarina, com altura amostrada nas duas pontas.
 const c=cen.P.corr[p.i],a=p.soleira&&p.k==='poco'?p.soleira.z:p.d*.5,b=p.frente?p.frente-p.r*.56:p.d*.5+p.recuo;
 const r=p.k==='poco'?1.771:p.frente?2.617:p.v?1.798:1.506;
 const h=(x,z)=>z===a?(p.k==='poco'||p.k==='espera'?0:-.014):c?cota(c,p.u+p.v*x)-p.y-.014:-.014;
 const q=(x,z,dy=0)=>[x,h(x,z)+dy,z+(z===a?(p.k==='poco'||p.k==='espera'?0:-.09):c?-.004:.173)];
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
     if(p.k==='poco'){
       const g=p.guias.find(g=>g.x*v>0);
       cabo(F,[g.x,g.y,g.z],q(x,a,.941),.071,.06,'c48956');
     }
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
   bloco(F,a===2?'86acc1':cobre,(l+r)*.5,.135,.199,w-.202,.154,.532);
   if(w>.81){
    for(let j=0;j<=n;j++){
      const x=mist(l+.236,r-.236,j/n),t=.226;
      bloco(F,madeira,x,.38,t,.233,1.367,.251);
      bloco(F,ferro,x,.97,t,.291,.207,.287);
      if(j===0||j===n)bloco(F,neve,x,1.093,t,.286,.09,.299);
      if(j>0){
        const u=mist(l+.236,r-.236,(j-1)/n);
        cabo(F,[u,.94,t],[x,.94,t],.26,.062,'c38c58');
        pau(F,ferro,[u,.341,t],[x,.341,t],.066,6);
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
     bloco(F,j%2?'52566c':'575f77',0,a===0?-.364:-.391,0,.629,.839,d-.008);
     if(!g||abs(g.u-u)>2.17)bloco(F,geada,0,.091,0,.686,.157,d-.012);
     bloco(F,ferro,0,-.694,0,.75,.161,d-.014);
     F.sai();
   }
   // Cabos inferiores presos aos encontros nas duas paredes.
   const cordao=[];
   for(let j=0;j<=16;j++){
     const u=mist(inicio,final,j/16),y=-.715-3.16*sin(PI*j/16);
     cordao.push(pt(l,u,y));
     if(j%2===1)pau(F,'9e6041',pt(l,u,-.537),pt(l,u,y),.086,5);
   }
   F.cor('76513c').curva(cordao,.149,7);
   for(const [r,s] of partes){
     const m=ceil((s-r)/4.976);
     for(let j=0;j<=m;j++){
       const u=mist(r+.24,s-.24,j/m),anterior=mist(r+.24,s-.24,(j-1)/m);
       const p=!j&&r===ini||j===m&&s===fim,h=p?1.923:1.178;
       F.em(...pt(l,u),0,t);
       bloco(F,'613e36',0,h*.5-.38,0,p?.412:.269,h+.817,p?.429:.284);
       for(const y of [.317,h-.151])bloco(F,y<.5?ferro:bronze,0,y,0,p?.489:.326,.185,p?.49:.336);
       if(p){
         lampiao(F,0,h+.417,0,.947,a===2?sinal:'ffc875');
         bloco(F,ferro,0,h+.841,0,.331,.17,.339);
         bloco(F,neve,0,h+.972,0,.364,.105,.366);
       }else bloco(F,geada,0,h+.057,0,.29,.139,.296);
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
// II • Escada entre o poço e as reentrâncias de descanso.
function morno(cen,F,p){
 const placa=p.ancoras[0],a=placa.z+.019;
 const q=cen.P.bacia.ocidente,prof=p.d*.5+(q?.af||0)+a;
 // A placa de ferro entra 19 mm na face de pedra e deixa as escoras à vista.
 bloco(F,'374356',0,(cen.nivel-p.y+2.187)*.5,a-prof*.5-.1245,6.172,2.187-cen.nivel+p.y,prof+.249);
 for(const v of D){
   F.em(v*4.932,0,a-1.237);
   F.cor('38445c').lofa([[cen.nivel-p.y-3,5.553,4.282],[-14.652,4.139,3.454],[-5.476,3.354,2.533],[.739,2.312,1.729],[6.772,1.801,1.067]],7,{e:3});
   F.cor('83b7cd').lofa([[-4.098,1.672,.842,v*.417,1.317],[1.584,1.892,1.27,v*.717,.672],[6.427,1.74,1.412,v*.426],[8.013,1.138,1.26,v*.24,-.454]],6);
   for(let j=0;j<3;j++){
     const s=j*.751;
     F.cor(gelo).lofa([[-7.135-1.716*j,.015,.022,s,2.21],[-2.721,.238,.345,s,2],[.676,.439,.509,s,1.449]],6,{t1:0});
   }
   F.sai();
 }
 if(q){
   const z=-p.d*.5-q.af;
   // Passagem de serviço ao patamar do fundo por cima da corda-guia.
   laje(F,'53697e',0,4.329,(z+a)*.5,5.457,a-z,.472);
   for(const v of D)maoFrancesa(F,v*1.74,4.212,z+.068,2*(a-z)+.022);
   for(const v of D)bloco(F,'43516e',2.39*v,2.98,a-1.244,.51,2.426,2.592);
   escadaFixa(F,1.139,a+.126,1.671,4.329,1.241,.189);
   laje(F,basalto,1.139,1.671,a+.597,2.126,1.256,.237);
   escadaCurta(F,1.139,a+1.225,0,1.671,2.258,1.619);
 }
 const e=p.escriba;
 F.em(e.x,0,e.z,0,PI,0,.897);
 figurante(F,'escriba');
 F.sai();
 const c=p.calor;
 for(const v of [-1,0,1])vapor(cen,F,c.x+.161*v,c.y+.097*v,c.z+.085*v,v?.581:.763,3.947-.39*v,0xffdaaf);
}
// Cada faixa da lona costurada apoia-se na haste central e nos esteios.
function pano(F,r,h,cor,cor2,fundo=false){
 const n=10,q=(i,d,y)=>[sin(TAU*(i+.5)/n)*d,y,cos(TAU*(i+.5)/n)*d];
 for(let i=0;i<n;i++){
   const c=i%2?cor:cor2,alto=h+r*.487,Y=h-.192;
   const a=q(i,r,h),b=q(i+1,r,h),u=q(i,r*.542,h+.127*r),v=q(i+1,r*.542,h+.127*r);
   function faixa(c,...p){
     if(p.length===3)F.cor(c).tri(...p);else F.cor(c).quad(...p);
     p=p.map(([x,y,z])=>[x,y-.049,z]).reverse();
     if(p.length===3)F.cor('62414a').tri(...p);else F.cor('62414a').quad(...p);
   }
   faixa(c,a,b,v,u);
   faixa(c,u,v,[0,alto,0]);
   faixa(c,q(i,r,Y),q(i+1,r,Y),b,a);
   const m=(a[0]+b[0])*.5,t=(a[2]+b[2])*.5;
   faixa(i%2?ocreClaro:linho,q(i,r,Y),[m,Y-.371,t],q(i+1,r,Y));
   if(fundo&&i>=2&&i<=6)faixa(c,q(i,r,.148),q(i+1,r,.148),b,a);
   if(i%2===0||i===9||i===1) {
     pau(F,pinho,q(i,r*.961,-.07),q(i,r*.961,h+.091),.101,6);
     const [x,_,z]=q(i,r*.961,0);
     bloco(F,ferro,x,.194,z,.255,.426,.249);
   }
   pau(F,madeira,q(i,r,h-.098),q(i+1,r,h-.098),.084,6);
 }
 pau(F,madeira,[0,-.117,0],[0,h+r*.487+.332,0],.143,7);
 F.cor(bronze,.21).lofa([[h+r*.487+.212,.211],[h+r*.487+.462,.182],[h+r*.487+.841,0]],7);
 for(const v of D){
   const i=v<0?9:0;
   const [x,_,z]=q(i,r*.961,0);
   pau(F,ferro,[x,h-.19,z],[x,h-.19,z+.369],.033,4);
   lampiao(F,x,h-.572,z+.343,.863,amarelo);
 }
}
function abrigo(cen,F,p){
 const l=p.w>14?-1:1;
 F.em(l*2.729,0,-.619,0,-.174*l);
 pano(F,3.535,3.584,l>0?'792e40':'225168',l>0?'994443':'347387',true);
 for(const v of D){
   F.em(v*1.914,0,-.371,0,-v*1.139);
   mesa(F,2.947,.716,0,.816,pinho);
   bloco(F,v>0?vinho:musgo,0,.77,0,2.081,.147,.731);
   F.sai();
 }
 if((p.id%2===0)===(l===1)){
   F.em(1.117,0,.65,0,-.563,0,.864);
   figurante(F,'kobold');F.sai();
 }
 F.sai();
 const x=-l*3.866;
 F.em(x,0,-.912,0,l*.429);
 if(l<0){
   marca(F,-.821,0,-1.649,-.244,.937);
   for(const v of D)caixa(F,v*.646,0,.536,.767,'765549');
   caixa(F,0,1.049,.538,.637);
 }else{
   mesa(F,3.048,1.131,0,1.201,pinho);
   for(let i=-1;i<2;i++)saco(F,i*.904,1.125,0,.627,i?'ab7144':'dcc6a1');
   for(const v of D)caixa(F,v*1.124,0,-1.381,.872);
 }
 F.sai();
 for(const v of D)bloco(F,'676778',v*1.964,.01,2.889,3.863,.053,1.032);
 bloco(F,'676778',0,.011,(p.d*.5+3.405)*.5,1.751,.052,p.d*.5-3.418);
}
function espera(cen,F,p){
 const n=16,l=cos(PI/n),w=9.113/l,d=p.d*.5/l;
 // Patamar ovalado, com as duas arestas retas nos encontros.
 const c=Array.from({length:n},(_,i)=>[sin((i+.5)*TAU/n)*w*.786,cos((i+.5)*TAU/n)*d*.746]);
 macico(F,c,-1.091,cen.nivel-p.y-4,true);
 F.cor('3d3647').lofa([[-1.247,w*.821,d*.828],[-.912,w*.906,d*.912],[-.559,w,d],[-.123,w,d]],n);
 F.cor(cobre).lofa([[-.524,w*1.009,d*1.009],[-.361,w*1.007,d*1.007]],n,{t1:0,t0:0});
 F.cor('776774').lofa([[-.149,w,d],[0,w,d]],n);
 for(const v of D){
   for(let i=0;i<8;i++){
     const t=(i+.5)*PI/8,pt=(k,h)=>[v*(w-.265)*sin(k),h,(d-.279)*cos(k)],a=pt(t,0);
     const z=a[2],x=a[0];
     bloco(F,madeira,x,.324,z,.248,1.597,.261);
     bloco(F,geada,x,1.149,z,.289,.127,.295);
     pau(F,pinho,[x,-.469,z],[x*.649,-3.863,z*.648],.198,5);
     if(i<7)cabo(F,pt(t,.98),pt(t+PI/8,.98),.19,.068,ocreClaro);
   }
   F.em(v*4.506,0,-.369,0,-v*.831);
   pano(F,3.672,3.945,v<0?'356180':'732739',v<0?'418097':'9f3943',true);
   F.em(0,0,-1.909);mesa(F,3.407,1.131,0,1.213,pinho);
   for(let i=-1;i<2;i++)ordem(F,i*1.011,1.131,0,-i*.166,.891);
   F.sai();
   F.em(-v*1.439,0,.763,0,.34*v,0,.915);figurante(F,'kobold');F.sai();
   F.sai();
 }
 if(cen.P.bacia.oriente)escadaCurta(F,0,-p.d*.5-cen.P.bacia.oriente.af,0,4.329,cen.P.bacia.oriente.af+.057,2.134);
}
function telhado(cen,F,p){
 const b=p.beiral;
 escadaFixa(F,b.x,b.z+.0875,0,b.y,1.241,1.8425);
 // Acessos distintos. A escada de madeira termina sobre o piso externo,
 // a móvel parte desse patamar e alcança as telhas.
 F.em(0,0,p.d*.5+p.recuo,0,PI);
 escadaCurta(F,0,0,0,6.26,p.recuo+1.226,2.337);
 F.sai();
 for(const v of D){
   const x=10.953*v;
   for(let i=0;i<6;i++){
     const z=8.138-3.112*i;
     bloco(F,'677484',x,-.031,z,1.314,.089,3.085);
   }
   marca(F,13.67*v,0,-1.412,-v*PI/2,.853);
   for(const i of [-1,0,1]){
     F.em(14.17*v,0,i*5.121);
     fratura(F,2.885,0,.19,2.163+1.839*cos(i+v*.224),i);
     F.sai();
   }
 }
 for(let j=0;j<6;j++)bloco(F,'657283',-j*1.032,-.023,7.753,1.008,.101,1.553);
 p.filhotes.forEach((a,j)=>mensageiro(cen,p,a,j,true));
 sentinela(cen,p);
}
// A sentinela e a oficial compartilham escultura, pose e material.
// Quando o duelo começa, a vigília termina no último gesto exibido.
function sentinela(cen,p){
 const grupo=new T.Group();grupo.name='Greatwyvern menor · repouso';
 grupo.position.set(p.x,p.y,p.z);grupo.rotation.y=p.t;
 cen.g.add(grupo);
 const encaixes={};
 for(const k of ['pouso','asa','bico','saida','ninho','recado','beiral']){
   const v=p[k],o=new T.Object3D();o.name='Encaixe · '+k;o.position.set(v.x,v.y,v.z);
   grupo.add(o);encaixes[k]=o;
 }
 const vigia=cen.abrigo=B.vigiaVyrmheim(grupo,p,encaixes);
 cen.movimentos.push(t=>{
   const b=cen.batalha;
   if(cen.P.andar===2&&(cen.P.salas.at(-1).ofi||b?.ini?.some(e=>e.tipo==='x24_chefe')))vigia.cedeu=true;
   grupo.visible=!vigia.cedeu;
   if(grupo.visible)vigia.espreita(t,janelaVoo(t));
   cen.sinais.asa=[grupo.visible,-.314*vigia.batida];
 });
}
function janelaVoo(t){return sin(PI*lim((t%7.74/7.74-.214)/.679,0,1))**2;}
// A volta da Escada do Vento nos Anéis de Repouso. O acesso continua
// centrado na soleira original. A segunda volta termina junto ao abrigo.
function voltaAlta(F){
 const N=36,R=6.437,r=4.036,H=13.392,h=H/(N*2),w=TAU/N;
 const ponto=(i,l,y)=>[l*sin(i*w),y,l*cos(i*w)];
 // Espigão onde as pontas internas das longarinas são chumbadas.
 F.cor('38546c').lofa([[-.47,3.942],[1.636,3.934],[4.46,3.507],[7.149,3.76],[9.075,3.408],[H-.736,3.969]],10);
 for(let i=0;i<11;i++){
   F.em(0,0,0,0,i*TAU/11);
   F.cor(i%2?'75b4c7':'92bfd0').lofa([[.471,.615,.563,0,3.487],[4.329,.541,.473,-.363,3.308],[7.972,.481,.512,.137,3.331],[12.824,.427,.266,-.256,3.417]],6);
   F.sai();
 }
 // O perfil de cada piso inclui o espelho aparente e o forro.
 for(let i=0;i<2*N;i++){
   const y=(i+1)*h,baixo=y-.459;
   const faixa=(j,b)=>[ponto(j,r,b),ponto(j,R,b),ponto(j+1,R,b),ponto(j+1,r,b)];
   const A=faixa(i,y),B=faixa(i,baixo);
   F.cor(['796354','855c44','946e4e'][i%3]).quad(...A);
   F.cor('393b52').quad(...B.slice().reverse());
   for(const j of [1,3]){
     const k=(j+1)%4;
     F.cor(j===1?'724034':ferro).quad(A[j],B[j],B[k],A[k]);
   }
   const c=i?y-h:0;
   F.cor(i%2?cobre:'ac734c').quad(ponto(i,r,c),ponto(i,R,c),A[1],A[0]);
   F.cor(ferro).quad(B[2],B[3],ponto(i+1,r,baixo+h),ponto(i+1,R,baixo+h));
   if(i%3===0){
     const t=i+.14;
     pau(F,madeira,ponto(t,3.159,y-1.923),ponto(t,R-.212,y-.358),.161,5);
     pau(F,basalto,ponto(t,3.167,y-.412),ponto(t,R+.033,y-.417),.164,6);
     const [x,_,z]=ponto(t,R-.164,0);
     bloco(F,madeira,x,y+.345,z,.193,1.785,.198);
     bloco(F,bronze,x,y+1.122,z,.216,.164,.231);
     if(i%9===0)lampiao(F,x,y+1.481,z,.715,amarelo);
     if(i)cabo(F,ponto(t-3,R-.164,y-3*h+1.079),ponto(t,R-.164,y+1.079),.146,.073,ocreClaro);
   }
 }
 const ponta=2*N-.161;
 const [x,_,z]=ponto(ponta,R-.164,0);
 bloco(F,madeira,x,H+.345,z,.193,1.785,.198);
 bloco(F,bronze,x,H+1.122,z,.216,.164,.231);
 cabo(F,ponto(2*N-3+.14,R-.164,H-2*h+1.079),ponto(ponta,R-.164,H+1.079),.146,.073,ocreClaro);
 // O patamar de cume encontra o último anel, sem prolongar o tabuleiro
 // sobre o espelho da volta anterior.
 const piso=Array.from({length:N},(_,i)=>ponto(i,r,H));
 F.cor('63728b').pele([piso.map(([x,y,z])=>[x,y-.91,z]),piso]);
 F.em(0,H,-.253,0,0,0,.926);
 pano(F,3.734,4.217,'922d41','bf4939',true);
 for(const v of D){
   F.em(v*1.821,0,-.647,0,-v*1.137);mesa(F,2.546,.713,0,.884,pinho);F.sai();
 }
 F.sai();
 for(const v of D){
   const x=v*7.959;
   // Pilares laterais de bandeira, com cabo que trava o anel.
   F.em(x,0,.106);
   F.cor(basalto).lofa([[-.15,1.02],[1.42,.796],[3.298,.527],[10.756,.422],[11.16,.632]],8);
   F.cor('71a6bc',.184).lofa([[.341,.782],[1.907,.769],[4.863,.659,.663,v*.217],[6.827,.446,.611]],7);
   F.em(0,11.159,0,0,v===-1?.092:PI-.092,0,1.378);
   marca(F,0,0,0,0,.972);
   F.sai().sai();
   for(const i of [0,1]){
     const a=(v===1?9:27)+i*N;
     const y=h*(a+1)-.284;
     pau(F,ferro,[x,y-.964,.106],[v*(R-.144),y,.107],.131,6);
     pau(F,bronze,[x,y+1.306,.106],[v*(R-.071),y,.107],.089,5);
   }
 }
}
function retornoAlto(F){
 const h=12.951;
 lances(F,true);
 // Balcão contínuo diante do fundo da casa, apoiado na contraface do talude.
 laje(F,basalto,.171,h,-7.412,12.447,1.809,.336);
 for(let j=-2;j<=2;j++){
   const x=.171+j*2.88;
   F.em(x,0,-6.147,0,PI);
   fratura(F,3.619,0,.184,8.749+1.942*cos(j*2.7),j);
   maoFrancesa(F,0,h-.038,-.442,4.769);
   F.sai();
   bloco(F,madeira,x,h+.327,-8.137,.172,1.508,.185);
   bloco(F,creme,x,h+1.089,-8.137,.233,.117,.247);
   if(j>-2)cabo(F,[x-2.88,h+.912,-8.137],[x,h+.912,-8.137],.16,.059,cobre);
 }
 for(const v of D)marca(F,7.371*v,0,5.479,v<0?.417:2.816,.873);
}
// PROPOSTA. Lâminas de escama no eixo, três penas de cada lado.
// Em pedra e metal foscos, sem cor de ataque ou luz emitida.
function brasao(F,y,z,k){
 F.em(0,y,z,0,0,0,k);
 const setor=(c,A)=>{
   const u=A.map(([x,z])=>[x,0,z]);
   const sinal=u.reduce((s,q,j)=>s+q[2]*u[(j+1)%u.length][0]-q[0]*u[(j+1)%u.length][2],0);
   const pts=sinal>0?u:u.reverse();
   F.cor(c,.256).quad(...pts);
 };
 for(let j=0;j<3;j++){
   const z=j*.694-.781;
   setor(j===1?'58384f':'5a3353',[[0,z-.511],[.367,z-.193],[0,z+.137],[-.367,z-.193]]);
 }
 for(const v of D){
   for(const j of [-1,0,1]){
     const m=j*.484,x=v*(1.742-.267*j),z=m-.724;
     setor(j===0?'634761':'764358',[[.461*v,m-.358],[x,z-.084],[x-v*.271,z+.238],[v*.511,m-.062]]);
   }
   setor('634761',[[.286*v,1.261],[.638*v,.861],[.954*v,.773],[.552*v,1.304]]);
 }
 F.sai();
}
function assento(F,x,y,z){
 F.em(x,y,z);
 bloco(F,'4b3652',0,.037,0,.947,.147,.493);
 bloco(F,'75445c',0,.109,0,.837,.078,.423);
 for(const v of D)bloco(F,bronze,v*.371,.155,0,.044,.018,.401);
 F.sai();
}
function relevoTribuna(F,Y,nivel){
 const h=Y-nivel;
 // Prateleiras quebradas ao pé do camarote, com gelo de degelo nas frestas.
 for(let i=-5;i<=5;i++){
   const a=.283*i,x=17.387*sin(a),z=13.541*cos(a);
   const y=-.818-.842*(1+sin(i*1.534+.448));
   F.em(x,0,z,0,a);
   F.cor(i%2?'3c536d':'485474').lofa([[-h,4.981,6.441],[.46*-h,3.739,4.463,.819,1.236],[y-6.734,3.851,3.509,-.793,.613],[y-1.12,3.119,2.934,-.114,.464],[y,2.987,1.734]],6);
   F.cor(i%2?'6295b4':'7ebcd9').lofa([[y-5.626,2.176,1.746,.519,1.644],[y-.116,3.022,2.071,.232,1.136],[y+.558,2.682,1.437,.033,.62]],6);
   for(const j of [-1,0,1])F.cor('8fcbdd').lofa([[y-8.784-3.372*sin(j+i),.015,.018,j*.69,3.233],[y-1.34,.641,.739,j*.938,2.417],[y,.926,.932,j*.714,1.271]],6,{t1:0});
   F.sai();
 }
}
// III • Da pedra escavada às aberturas no alto de Vyrmheim.
function bocaAlta(F,r,h,d,m,angulo=0){
 // A abertura é formada por três superfícies de corte. Os taludes e a
 // escarpa externa continuam o perfil do vão até voltar ao patamar.
 F.em(0,0,0,0,angulo);
 const n=16;
 function ponto(i,t){
   const a=i*PI/n-PI/2,u=i/n,f=sin(1.718*i+m),g=cos(.411*i-m*.817);
   const x=r*sin(a),y=(h-4.37)*cos(a)+4.37;
   const ext=1+.481*abs(sin(a))+.181*cos(a);
   const v=(i===0||i===n)?0:.377*f;
   const L=[
     [x*.941,y+.316+v,-d*.475],
     [x*.869+.031,y-.322+v,d*.074+.326*g],
     [x*.923,y+.231+v,d*.331+.27*g],
     [x*1.017,y+.992+v,d*.428+.417*g],
     [x*1.278,y*1.165+f*.437+1.271,d*.467+.972*g],
     [x*ext,y*1.114+f*1.366+g+3.47,d*.127+1.142*g],
     [x*ext*.894,y*1.087+f*.847+2.744,-d*.438-.341*g],
     [x*1.194,y+.816+v,-d*.554-.149*f]
   ];
   return L[t];
 }
 const perfis=[];
 for(let j=0;j<=n;j++){
   const b=Array.from({length:8},(_,k)=>ponto(j,k));
   perfis.push(b);
 }
 const baixo=q=>q.map(([x,y,z])=>[x*1.022,-.096,z*1.017]);
 perfis.unshift(baixo(perfis[0]));
 perfis.push(baixo(perfis.at(-1)));
 F.pele(perfis.reverse(),{t0:0,t1:0,cores:(i,j)=>{
   const gelo=(i===3||i===4||i===13||i===14);
   return [j===4?geada:j===5?neve:j===2?gelo?'86d7e7':'6ea5be':j===1&&gelo?'65a8c8':pedraFria[(i*3+j+m)%5],.042,j===2?.14:.007];
 }});
 // Bordas de gelo antigo. As raízes começam dentro da abóbada.
 for(const i of [2,3,6,10,11,14]){
   const [x,y,z]=ponto(i,2),w=.416+.218*sin(i*2.16);
   F.cor(i%2?'74c4d9':'96d9df',.111,.147).lofa([[y-1.594+.919*sin(i*4.121+m),.012,.016,x-.134,z-.136],[y+.051,w,.392,x,z-.14],[y+.894,w*1.629,.696,x+.074,z-.071]],5);
 }
 for(const v of D){
   const x=v*r*1.328;
   F.em(x,0,d*.294);
   F.cor('506780').lofa([[-.317,r*.349,1.771],[3.817,r*.276,1.419],[6.273,r*.303,1.524,v*.288],[8.005,r*.166,1.64,-.273*v]],7);
   for(const j of [-1,0,1]){
     const t=(j+1)*.439+.641;
     agulha(F,.327*j,.583,1.226+.673*j,t*3.146,.747,'95cae1',-.053*v-.064*j,.141);
   }
   F.sai();
 }
 F.sai();
}
function galeria(cen,F,p){
 const h=p.k==='salao';
 const r=h?6.724:5.579;
 F.em(0,0,h?-1.832:-1.412);
 bocaAlta(F,r,h?14.691:11.369,8.379,p.id+1);
 F.sai();
 for(const g of [2.375,3.011,3.269,4.017])aro(F,g>3.26?'aac6d6':'69ccdd',0,.016,1.643,g,g>3.26?.056:.086,24,.438);
 brasao(F,.031,1.643,.937);
 // Assentos de pedra em cunha, o centro do salão livre para o pouso.
 for(const v of D){
   F.em(v*r*.717,0,.521,0,-PI*v*.5);
   for(let j=0;j<4;j++){
     const a=(j+1)*.486,z=-j*.716;
     bloco(F,j%2?'5c6a86':'50637e',0,a*.5-.094,z,4.811-j*.163,a+.142,.714);
     bloco(F,j===3?'c4d6dd':'799db7',0,a-.013,z,4.823-j*.163,.189,.741);
     if(j!==3)for(const s of D)for(const k of [0,1])assento(F,s*(.576+k*1.043),a+.082,z);
     if(j===3){
       for(let i=-1;i<=1;i++){
         const x=i*1.427;
         bloco(F,'373c58',x,a+.472,z,1.392,.983,.484);
         bloco(F,'687f92',x,a+1.029,z,1.356,.169,.534);
       }
     }
   }
   F.sai();
   F.em(v*r*.96,0,4.949);
   F.cor('34435f').lofa([[-.207,.728],[.562,.661],[.858,.358],[2.352,.331],[2.562,.754]],7);
   F.cor('5a83a4').lofa([[2.479,.709],[2.81,.876]],7);
   F.cor('94eef4',.113,.931).lofa([[2.788,.628],[3.506,.362],[3.971,0]],6);
   for(const j of D)agulha(F,.511*j,2.669,.157,1.127,.279,'78c4de',.241*j,.331);
   F.sai();
 }
 // A abertura posterior termina numa estreita beirada de pouso.
 for(const v of D){
   F.em(v*3.16,0,-5.761);
   bloco(F,basalto,0,.179,0,3.623,.611,.744);
   bloco(F,geada,0,.488,0,3.651,.164,.761);
   F.sai();
 }
 if(h){
   for(const v of D) {
     F.em(v*3.491,0,-3.818,0,-.497*v,0,1.061);
     figurante(F,'escriba');
     F.sai();
   }
   const q=5.741;
   for(let k=0;k<5;k++){
     const c=k%2?'646585':'766680';
     bloco(F,c,0,.043,-q+k*.644,2.817,.091,.617);
   }
 }
}
function nicho(cen,F,p){
 const w=p.w,d=p.d,l=p.w>13?1:-1,h=6.71+2.506*sin(p.id*2+l);
 // Dente fixo e mísula de gelo. As galerias alternam o lado coberto.
 F.em(l*3.73,0,-1.588);
 const m=h*1.472;
 F.cor('44445f').lofa([[-.167,2.21,3.444],[2.714,1.914,3.228],[h*.817,1.521,2.374,-.614*l],[h,2.269,2.522,-1.313*l],[m,1.211,1.787,-2.614*l]],7,{e:4});
 F.cor('829fbc').lofa([[h*.816,1.322,2.321,-.617*l],[h+.264,2.274,2.653,-1.48*l],[m+.373,1.255,1.788,-2.611*l]],7,{e:3});
 F.cor('accadd').lofa([[h,3.074,2.588,-2.674*l],[h+.671,3.956,2.761,-2.926*l],[h+1.279,3.74,2.471,-2.872*l]],6,{e:5});
 for(let j=0;j<6;j++){
   const x=-(1.746+j*.883)*l,z=1.399+.315*cos(j+3*l);
   F.cor(j%2?'97cada':'7dc4e1',.127,.113).lofa([[h-2.198-.824*cos(j*2.422+l),.017,.018,x+.116,z],[h+.157,.364,.416,x,z],[h+.617,.438,.635,x,z-.048]],5);
 }
 F.sai();
 F.em(-l*3.361,0,-1.624);
 if(p.id%2===(l>0?1:0)){
   F.cor('6c7194').lofa([[-.139,2.144],[.638,1.97],[.789,1.924]],9);
   F.cor('b0dbef').lofa([[.76,1.977],[.913,1.901]],9);
   for(const x of D)agulha(F,x*1.537,.741,-.404,1.16,.347,gelo,.273*x);
 }else{
   F.cor('3a475e').lofa([[-.169,2.173],[1.667,1.821],[3.173,1.584,.931,.354*l]],7);
   for(let j=-1;j<=1;j++)agulha(F,j*.651,2.243,-.536,1.33+h*.298-.824*abs(j),.732,gelo,.184*j);
 }
 F.sai();
 for(const v of D)bloco(F,'646786',0,.037,2.358+v*.477,3.271,.086,.916);
}
function tribuna(cen,F,e){
 // A arena da Matriarca é uma prateleira separada entre o bairro e o trono.
 const X=(e.x0+e.x1)*.5+23.178,Z=e.norte+10.437,Y=11.634;
 cen.P.bacia.camarote={x:e.x+X,z:e.z+Z,y:Y,t:0,k:'camarote',X,Z};
 penhasco(F,X,Z,Y,19.249,cen.nivel);
 F.em(X,Y,Z);
 relevoTribuna(F,Y,cen.nivel);
 F.cor('435777').lofa([[-.362,16.704],[.652,16.173]],24);
 F.cor('7ca2bf').lofa([[.467,15.837],[.883,15.429]],24);
 const w=TAU/24;
 for(const i of [0,1,2,3]){
   const r=10.996+i*1.388,s=r+1.388,alto=2.134+i*1.719;
   const q=(j,r,h)=>[r*sin(j*w),h,r*cos(j*w)];
   for(let j=3+i;j<21-i;j++){
     const a=[q(j,r,.811),q(j,s,.811),q(j+1,s,.811),q(j+1,r,.811)];
     const d=[q(j,r,alto-.228),q(j,s,alto-.228),q(j+1,s,alto-.228),q(j+1,r,alto-.228)];
     const e=[q(j,r,alto),q(j,s,alto),q(j+1,s,alto),q(j+1,r,alto)];
     F.cor(i===3?geada:'9dbed5').quad(...e);
     for(let l=0;l<4;l++){
       if(l===0&&j!==3+i||l===2&&j!==20-i)continue;
       const u=(l+1)%4;
       F.cor(i%2?'554661':'393c60').quad(a[l],a[u],d[u],d[l]);
       F.cor('7194b1').quad(d[l],d[u],e[u],e[l]);
     }
     const t=w*(j+.5);
     F.em(...q(j+.5,(r+s)*.5,alto),0,t);
     for(const v of D)assento(F,v*.727,0,0);
     F.sai();
   }
 }
 brasao(F,.916,0,2.887);
 for(const i of [1,2,3,9])aro(F,i===9?'c7dbdb':'90e8ee',0,.901,0,9.11+.627*(i-4),.094,32,.294);
 for(const v of D){
   for(const i of [1,2,3]){
     const t=v*(.93+.261*i),x=16.927*sin(t),z=16.927*cos(t);
     F.em(x,0,z);
     F.cor('546886').lofa([[-.238,1.36],[1.72+i*1.879,1.327],[2.883+i*2.414,.846]],8);
     F.cor('7ae9ff',.16,.619).lofa([[2.876+i*2.414,.979],[3.771+i*2.414,.787],[5.021+i*2.414,0]],6);
     F.sai();
   }
 }
 F.sai();
}
// O vento à altura das cavernas desloca um banco de nuvens e a revoada.
// Não projetar sombras nos sinais da luta.
function cumes(cen,F,e){
 const a=cen.P.andar,b=cen.nivel;
 if(a!==2)return;
 tribuna(cen,F,e);
 const centro=(e.oeste+e.leste)*.5,n=ceil((e.sul-e.norte)/31.473);
 const R=new Forma(323);
 for(let i=0;i<n;i++)for(const l of D){
   const x=centro+l*(32.614+19.38*cos(i*1.588+l));
   const z=e.sul-i*32;
   R.em(x,-18.782+5.991*sin(i*2.714+l),z);
   const k=.72+.29*cos(.727*i-l);
   for(let j=-2;j<3;j++){
     const t=3.78*sin(i*3.917-j*2.556);
     R.em(j*8.07,.217*t,t,0,.289*sin(i+j));
     R.cor('849cbf',0,.14).lofa([[-5.133*k,10.472,12.437],[-2.475*k,14.219,14.407],[.967*k,13.344,10.179]],8);
     R.cor(j%2?'c1c4da':'c8c7db',0,.149).lofa([[-.274*k,14.529,12.418],[(1.82+t*.204)*k,12.12,9.298],[(4.351+t*.539)*k,6.747,5.677]],8);
     R.sai();
   }
   R.sai();
 }
 const bancoNuvens=new T.Mesh(R.geo(),cen.materialFundo);
 bancoNuvens.name='Nuvens sob os salões';bancoNuvens.castShadow=false;
 cen.g.add(bancoNuvens);
 cen.movimentos.push(t=>bancoNuvens.position.set(e.x+6.047*sin(t*.037),.319*sin(t*.137),e.z+4.893*cos(t*.033)));
 const asa=new Forma(815),asas=[];
 // Na silhueta distante, primárias abertas e cotovelo alto, bico e cauda escuros.
 asa.cor('5173a2').curva([[0,0,-.726],[0,.112,-.225],[0,.19,.473],[0,.18,.887]],[.104,.291,.178,.016],5);
 for(const v of D){
   const ombro=[v*.187,.16,.123],coto=[v*.72,.347,-.204],pulso=[v*1.063,.599,.107];
   const L=new Forma(825);
   L.em(-ombro[0],-ombro[1],-ombro[2]);
   L.cor('c5dbef',0,.226).curva([ombro,coto,pulso],[.236,.31,.167],5,{ach:.32});
   for(let j=0;j<4;j++)L.cor(j%2?'d7d5ed':'91accb',0,.267).curva([pulso,[v*(1.539-.118*j),.493,.084-.217*j],[v*(2.107-.166*j),.296,-.213-.304*j]],[.132,.177,.004],4,{ach:.394});
   L.sai();
   asas.push({v,L,ombro});
   asa.cor('87abcd').curva([[0,.021,-.571],[v*.147,.088,-1.139]],[.177,.043],4,{ach:.352});
 }
 const bandos=[[-47,6.7,34,1,9],[-115,10.92,31.73,-1,7],[-201,3.472,36.22,-1,8],[-288,7.35,38.18,1,6]];
 const o=new T.InstancedMesh(asa.geo(),cen.materialFundo,bandos.reduce((m,c)=>m+c[4],0));
 o.castShadow=false;o.frustumCulled=false;o.name='Revoada sobre as escarpas';cen.g.add(o);
 const g=new T.Object3D(),aero=new T.Object3D();
 for(const q of asas){
   const m=q.m=new T.InstancedMesh(q.L.geo(),cen.materialFundo,o.count);
   m.castShadow=false;m.frustumCulled=false;m.name='Remiges';cen.g.add(m);
 }
 cen.movimentos.push(t=>{
   let m=0;
   for(const [Z,f,r,v,n] of bandos)for(let i=0;i<n;i++){
     const u=.121*t*v+f+.124*ceil(i/2),raio=r+(i%2?1:-1)*ceil(i/2)*2.686;
     const h=18.624+2.876*sin(.413*t+i*.779)+.738*i+(Z< -220?8.713:0);
     g.position.set(e.x+centro+raio*sin(u),h,e.z+Z+raio*.541*cos(u));
     g.rotation.set(.133*cos(t*.45+i),atan2(v*cos(u),-v*.541*sin(u)),.247*cos(t*.728+i)-v*.161,'YXZ');
     g.scale.setScalar(.732+.11*cos(i*2.76));g.updateMatrix();o.setMatrixAt(m,g.matrix);
     for(const q of asas){
       aero.position.set(...q.ombro);
       const curso=t*4.776+i*.822+Z*.717;
       aero.rotation.z=q.v*(.496*sin(curso)*(.6+.4*cos(curso*.219))-.156);
       aero.updateMatrix();aero.matrix.premultiply(g.matrix);q.m.setMatrixAt(m,aero.matrix);
     }
     m++;
   }
   o.instanceMatrix.needsUpdate=true;for(const q of asas)q.m.instanceMatrix.needsUpdate=true;
 });
}
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 banco(cen,F,p);
 if(p.k==='salao'||p.k==='gruta')galeria(cen,F,p);
 else if(p.k==='estalactites')nicho(cen,F,p);
 else if(p.k==='retorno')retornoAlto(F);
 else if(p.k==='poco'){
   B.MARCOS.x24(cen,F,p);
   morno(cen,F,p);
 }else if(p.k==='espera')espera(cen,F,p);
 else if(p.k==='abrigo')abrigo(cen,F,p);
 else if(p.k==='ninho'){
   B.MARCOS.x24(cen,F,p);
   telhado(cen,F,p);
   F.sai();return;
 }else if(p.k==='quartel'){
   B.MARCOS.x24(cen,F,p);
   correio(cen,F,p);
   marca(F,-6.637,0,4.341,.34,.873);
   for(const lado of D)bloco(F,'798898',lado*.458,.013,4.457,.876,.051,5.032);
   vapor(cen,F,6.013,-8.976,8.186,1.164,13.111);
 }else if(p.k==='minas'){
   mina(F);
   marca(F,-7.87,0,3.417,-.462,.921);
   for(const v of D)vapor(cen,F,v*5.36,-8.63,7.66,1.257,13.048);
   for(const v of D){
     F.em(2.94*v,0,2.772+v*.836,0,v*-1.067,0,.647);
     figurante(F,'kobold');
     F.sai();
     vapor(cen,F,v*4.89,.641,1.17,.648,5.248,0xffd093);
   }
 }else if(p.k==='lances'||p.k==='escada'){
   if(cen.P.andar===1&&p.k==='escada')voltaAlta(F);
   else {
     lances(F,p.k==='escada');
     marca(F,-7.867,0,5.83,.314,.956);
     marca(F,7.927,0,5.83,2.846,.956);
   }
 }else if(p.k==='casas'){
   const deposito=p.w>14,a=(deposito?1:-1)*.042;
   const alto=deposito?2:(p.id%2?3:2);
   for(const v of D)sobrado(F,v*3.226,0,-1.52+v*.381,-v*a,.864,v>0?alto:deposito?1:5-alto,
    deposito?v>0?'23425b':'3c3b51':v>0?'813847':'2d4c70',deposito&&v<0);
   if(deposito){
     F.em(-5.284,0,.824);
     for(let i=0;i<3;i++){
       bloco(F,ferro,i*.326,.441,0,.089,.949,.987);
       bloco(F,gelo,i*.326,.865,0,.256,1.376-i*.214,.712,.117);
     }
     pau(F,pinho,[-.292,.797,.454],[.887,.797,.454],.082,5);
     F.sai();
   }
   for(let j=-1;j<2;j++)caixa(F,j*.962-4.142,0,3.581,.531);
   for(const l of D){
     bloco(F,'687b88',l*2.152,.013,1.715,4.148,.037,1.27);
     bloco(F,'687b88',l*3.226,.009,.738,1.36,.036,1.129);
   }
   bloco(F,'687b88',0,.009,p.d*.25+1.042,1.611,.035,p.d*.5-2.251);
   marca(F,5.927,0,3.132,2.716,.781);
   vapor(cen,F,1.82,alto===3?11.622:8.647,-2.12,.55,4.73,0xa7c2d8);
 }else if(p.k==='mercado'){
   for(const v of D){
     sobrado(F,v*5.26,0,-2.348,0,1.161,2,vinho);
     F.em(5.26*v,0,3.932);
     mesa(F,4.623,1.097,0,1.112,pinho);
     for(let j=-1;j<2;j++)saco(F,j*1.124,1.09,0,.684);
     F.sai();
   }
 }
 aproxima(cen,F,p);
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
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id],pad=s.tipo==='santuario'?4:[5,4,0][a];
 // Cada polígono do piso tem sua própria prateleira entalhada.
 const terreno=s.f.pts.map(([x,z])=>[x-s.cx,z-s.cz]);
 if(terreno.reduce((m,[x,z],i,l)=>m+x*l[(i+1)%l.length][1]-z*l[(i+1)%l.length][0],0)>0)terreno.reverse();
 F.em(s.cx,s.y,s.cz);
 const L0=terreno.flatMap(([x,z],i)=>{
   const [u,v]=terreno[(i+1)%terreno.length];return [[x,z],[(x+u)*.5,(z+v)*.5]];
 });
 macico(F,L0,-.207,cen.nivel-s.y-4.871,a>0);
 F.cor(ferro).pele([L0.map(([x,z])=>[x,-.46,z]),L0.map(([x,z])=>[x,0,z])],{t0:0,t1:0});F.sai();
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,pedra);
 else L.esplanada(cen,s,K,s.tipo==='santuario'?'374357':pisos[a],pad,a===2?'344c59':basalto,a===2?'536276':'69728a',pad);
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
 ['1e4269','69a7c6','f8dab5','89afc3','ffdcaa','e3f2ff','9caacb','25405a',3.62,1.057,.00664],
 ['355775','80aec5','e9dbc8','9bb9c9','ffdfb3','def5ff','c8abb1','30445e',3.424,1.051,.00632],
 ['332a62','7e6da6','ffbc92','c19ca7','ffcca0','f3dcee','808bbb','29364d',3.61,1.115,.00473]
];
const pisos=['7b8494','8c8790','8298aa'];
function textura(q,a){
 const m=q.piso,ant=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'escada-do-vento-'+a;
 m.onBeforeCompile=function(s){
   ant.call(this,s);
   s.fragmentShader=s.fragmentShader
   .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','float musgo=0.;')
   .replace('diffuseColor.rgb*=1.-poca*.55;',`
      float nevoa=smoothstep(.537,.828,gg+gr*.204+v.y*.021);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.704,.86),nevoa*(ponte?.366:.64));
      if(ponte){
         diffuseColor.rgb*=.961+.089*sin(q.y*24.+sin(q.x*.93)*3.89);
      }
   `)
   .replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.623);float metalnessFactor=k==9?');
 };
}
B.CENARIOS.x24=class Vyrmheim extends B.CENARIOS.x24{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.vapores=[];this.sinais={};
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.764,bruma:den*.146,brumaL:den*.114,fh:1.131,
     dir:[-c.dz*.676-c.dx*.281,1.077,c.dx*.676-c.dz*.281],lua:[sin(t+.611),a?.31:.297,cos(t+.611)],tamLua:.091,sol:true,
     corLua:luz,est:.13,grade:{exp,sat:1.091}};
   this.k.luz=['ffb964','ffcf72','87eaff'][a];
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
   this.serra.name='Garganta de Gelo';this.serra.castShadow=false;
   suspensao(this);
 }
};
})(window.BT,window.THREE);
