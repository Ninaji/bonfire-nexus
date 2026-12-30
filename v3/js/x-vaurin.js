// Sopro Invernal · O eco chega antes / The Echo Comes First
// https://bonfiretales.com.br/mundo/regioes/sopro-invernal/
// https://bonfiretales.com.br/mundo/regioes/ecos-de-vaurin/
// PROPOSTA de percurso, cenografia, vigília de Célio e resposta do escudo.
// A divisão da planta e os limites de circulação seguem o método de Kaldorae.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);


const trabalho=[
 ['guarda','tropa','arcos','fontes','armazem','cargas','vigias'],
 ['registro','amostras','coleta','fontes','prata','cargas','vigias'],
 ['vigias','lascas','veios','fontes','cristal']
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
 if(P.bacia.forte&&!separado(A,poligono(P.bacia.forte),1.17))return false;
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
   if(s.id===1)margem('bateria',16.41,10.78,rumo-.866);
   if(s.id===2)margem('navio',24.177,11.94,rumo+.485);
   if(s.id===4)margem('patrulha',17.276,10.729,rumo-.94);
 }
 if(a===1){
   if(!s.id)margem('iolan',14.315,9.34,rumo+.988);
   if(s.id===1)margem('sineta',19.73,10.91,rumo-.96);
   if(s.id===2)margem('cinco',18.067,10.19,rumo+.736);
   if(s.id===4)margem('surdo',15.026,10.882,rumo-1.16);
 }
 if(a===2){
   if(!s.id)margem('fenda',21.397,13.625,rumo+PI);
   if(s.id===2)margem('auditor',14.391,9.48,rumo-.963);
   if(s.tipo==='arena')margem('voz',18.1,7.76,rumo+.84);
 }
 if(s.saida){
   // Um único eixo para o botão de saída, a soleira e o próximo recinto.
   const t=atan2(s.fx,s.fz),k=a?'sul':'descida',w=a?18.349:15.272,d=a?8.63:8.391;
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
 if(!P.andar&&!s.id)return;
 h.frente=reservar(obra,rumo+(s.id%2?.78:-.83),7.24,4.68);
 if(s.R>14)reservar(['guardas','bastoes','silencio'][P.andar],eixo-1.74,5.46,3.92);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'relogio':'dardos',rumo+1.25,6.38,4.28);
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
  const nivel=[-4.58,-5.49,-12.796][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const bacia=P.bacia={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  if(!P.andar){
    const c=P.corr[0],limiar=max(...P.salas[0].f.pts.map(([x,z])=>(x-c.ax)*c.dx+(z-c.az)*c.dz));
    const u=max(limiar+9.873,c.sa+.415*(c.sb-c.sa));
    const [x,z]=centro(c,u),y=cota(c,u),t=yaw(c)+PI;
    bacia.portao={k:'portao',x,y,z,t,w:23.6,d:7.8,h:.35,r:12.43,u,id:0};
    const [xf,zf]=centro(c,(u-78)*.5);
    bacia.forte={x:xf,z:zf,t,w:65,d:u+91};
    const inserir=(k,x0,z0,w,d,rot=0,piso=0)=>{
      const [x,z]=centro(c,-z0,-x0);
      const p={x,z,y:piso,t:t+rot,k,w,d,r:hypot(w,d)*.5,h:.35,id:0,X:x0,Z:z0};
      bacia.lotes.push(p);return p;
    };
    bacia.farois=[];
    for(const d of D){
      inserir('vigia'+d,d*7.985,-u,7.737,7.881,0,y);
      for(const perto of [true,false]){
        const q=inserir('farol',d*(perto?23:26),perto?-u:20,9.42,9.42,PI,perto?y:8.17);
        q.longe=!perto;bacia.farois.push(q);
      }
      inserir('quartel'+d,d*22.322,0,12.128,7.874,-d*PI*.5);
    }
    bacia.sino=inserir('sino',-7,48,9.764,9.742,PI,8.17);
    const distancia=max(limiar+3.113,min(u-6.76,c.sa+4.15));
    bacia.celio=inserir('celio',-5.826,-distancia,3.947,4.204,0,cota(c,distancia));
    bacia.celio.u=distancia;
  }
  for(const h of bacia.salas)lotes(P,h);
  for(const h of bacia.salas)repartir(P,h);
  if(P.andar===1){
    const p=bacia.sul,d=p.d*.5+6.702,[x,z]=ponto(p,p.t,-d);
    bacia.descidaSul={k:'fenda',x,z,y:p.y-3.6,t:p.t+PI,w:26.347,d:13.165,recuo:10.71,id:p.id};
  }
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
    p.customProgramCacheKey=()=>'vaurin-granito-'+a;
    p.onBeforeCompile=function(s){
      antes.call(this,s);
      s.fragmentShader=s.fragmentShader.replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','float musgo=0.;').replace('diffuseColor.rgb*=1.-poca*.55;',a===0&&!q.s.id?'float neve=smoothstep(.50,.76,gg+gr*.21); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.68,.79),neve*.64);':'diffuseColor.rgb*=1.-poca*.23;').replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.613);float metalnessFactor=k==9?');
    };
  }
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'vaurin-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*'+(a===1?'vec3(.28,.235,.214)':a===2?'vec3(.163,.151,.15)':'vec3(.061)')+'; float tre=');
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
  if(!a){caixa(F,0,.226,0,.576);ordem(F,0,1,0,.033,.914);}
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
    else if(p.t==='arvore'&&a===0&&!s.id)pinha(F,0,0,0,1.487);
    else if(p.t==='biombo')cristais(F,1.04);
    else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
    else if(!a&&s.id&&p.t==='arvore'){
      F.cor(pinho).lofa([[-.017,.162],[1.71,.147],[2.16,.016]],6);
      F.cor(ferro).lofa([[1.342,.154],[1.473,.166]],6);
      F.em(.095,1.721,0);
      F.cor(casaca).chapa([[-.102,0],[.316,-.096],[-.102,-.25]],.037);F.sai();
    }else if(p.t==='coluna'||p.t==='arvore')cristais(F,.57+.1*q);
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
     F.cor(a===1?(h< -1?'b68769':'dbbc99'):cor,.117,.059).tri(Q[0],Q[1],Q[2]);
     F.cor(a===1?(h< -1?'ac785a':'dbbc99'):cor,.11,.021).tri(Q[0],Q[2],Q[3]);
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
   if(!a&&!i&&v===1){
     const u=cen.P.bacia.celio.u;
     aberturas.push([max(ini,u-1.66),min(fim,u+1.66)]);
   }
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
       bloco(F,a===2?vidro:!i?neve:'b99065',0,.842,0,.639,.118,d-.021);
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
 if(a===2)gruta(cen,F,pt,i,c,w,ini,fim);

 if(a===1)trilha(cen,c,i,F,pt,w,ini,fim);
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
 if(cen.P.andar===1)baseRochosa(cen,F,p);
 if(!cen.P.andar&&p.w<8){
   // A chapa de carga é a extremidade de um talude, fora da vala.
   const r=p.w*.5+.074,d=p.d*.5+.113;
   F.cor('b37b56').lofa([[b-.064,r+1.569,d+2.104],[-1.446,r+.982,d+.975],[-.137,r+.593,d+.504]],8,{e:6});
   for(const v of D){
    F.em(v*(r+.239),0,-.427);
    F.cor('c99a6c').lofa([[-1.453,.748,1.432],[-.075,.617,1.131],[.169,.194,.717]],6);
    F.sai();
    bloco(F,madeira,v*(r-.371),.296,0,.13,.701,p.d-.278);
    for(const u of D)bloco(F,ferro,v*(r-.359),.273,u*(d-.614),.261,.869,.241);
   }
 }
 if(p.k==='navio'){
   F.cor('ad805e').lofa([[b-.021,12.855,7.53],[-.393,12.2,6.219],[.172,11.436,5.527]],11,{e:5});
 }
 blocoEntre(F,cen.P.andar===1?'b08e75':pizarra,0,0,p.w-.48,p.d-.48,b-.371,-.319);
 laje(F,p.k==='patrulha'||p.k==='bateria'?'bb875d':cen.P.andar===2?'344863':cen.P.andar?'bdac98':'727e94',0,0,0,p.w,p.d,.378);
 const g=p.recuo+.309;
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
   blocoEntre(F,P.andar===1?'b68f76':basalto,0,(g-3.283*k)*.5,w,6.592*k,cen.nivel-.15,p.y-.224);
   laje(F,granito,0,p.y-.017,0,w,2*g,.291);
   abrigo(cen,F,p,j);
   const altura=p.y-cen.nivel;
   escadaria(F,0,cen.nivel,-g-2.897,PI,3.236,altura-.017,5.772);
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
// Sentinela da frente. As solas e a cota da mesa de tiro compartilham a origem.
function soldado(F,x,z,t=0,posto='vigia',k=1){
 F.em(x,0,z,0,t,0,k);
 const chefe=posto==='celio',escreve=posto==='cartografo',pat=posto==='sinaleiro',rosto=chefe?'e09b76':pat?'734c42':'ce8b62';
 const c=chefe?'af5331':escreve?'437374':pat?'ac8739':'24547a';
 for(const v of D){
   if(posto==="passo")continue;
   bloco(F,negro,v*.175,.117,.056,.267,.235,.463);
   pau(F,ferro,[v*.175,.161,0],[v*.192,.783,0],.146,6);
   bloco(F,madeira,v*.175,.397,.008,.282,.105,.295);
   bloco(F,aco,v*.178,.493,.113,.252,.186,.078);
 }
 F.cor(c).lofa([[.495,.46,.327],[.862,.345,.255],[1.277,.407,.286],[1.399,.25,.216]],8);
 F.cor(ferro,.29).lofa([[.91,.378,.299],[1.185,.453,.358],[1.388,.428,.291]],8);
 F.cor('765247').lofa([[.766,.399,.319],[.923,.373,.302]],8);
 bloco(F,bronze,0,.849,.31,.196,.117,.063);
 F.cor(c).lofa([[.27,.52,.081,0,-.339],[1.351,.414,.125,0,-.235]],6);
 for(const v of D){
   F.em(v*.438,1.342,.031,0,0,v*-.12);
   F.cor(chefe?bronze:aco,.4).lofa([[-.118,.25,.271],[.008,.305,.324],[.157,.177,.206]],7);
   F.sai();
   const m=chefe&&v>0,n=escreve||pat;
   if(posto==='passo'||posto==='calibrador'||posto==='campeao'||posto==='cavaleiro'){
    const opera=posto==='calibrador',bate=posto==='cavaleiro'&&v<0;
    const q=opera&&v>0?[.249,1.2155,.737]:[v*.317,.976,.437];
    const a=bate?[.016,1.271,.879]:[v*.488,.983,.228];
    pau(F,c,[v*.431,1.302,.028],a,.15,7);
    if(!bate){pau(F,c,a,q,.131,7);volume(F,rosto,...q,.117,.116,.117);}
    else volume(F,casaca,...a,.153,.158,.16);
    continue;
   }
   const pulso=[v*(n?.301:v>0?.731:.397),n?1.119:v>0?1.165:.973,n?.545:v>0?.322:.461];
   const cotovelo=m?[.65,1.324,.808]:[v*.535,.981,.188];
   pau(F,c,[v*.438,1.251,0],cotovelo,.16,7);
   if(m){volume(F,'984326',.65,1.324,.807,.161,.162,.167);continue;}
   pau(F,c,cotovelo,pulso,.132,5);
   volume(F,chefe?madeira:rosto,...pulso,.127,.137,.142);
   if(!chefe&&!n&&v===1)lanca(F,.732,.036,.332,.924);
 }
 if(escreve||pat)ordem(F,0,1.105,.551,0,.719);
 else if(!chefe&&!['passo','calibrador','campeao','cavaleiro'].includes(posto))escudo(F,-.397,.994,.493,.676);
 F.cor(rosto,0,chefe?.616:0).lofa([[1.32,.197],[1.445,.267],[1.802,.327],[1.939,.247]],9);
 F.cor(chefe?'352235':madeira).lofa([[1.394,.251,.189,0,-.15],[1.77,.366,.326,0,-.061],[1.917,.337,.349],[2.014,.16]],9);
 for(const v of D){
   bloco(F,negro,v*.122,1.657,.287,.059,.086,.056);
   F.em(v*.117,1.751,.3,0,0,v*.129);
   bloco(F,'442d29',0,0,0,.157,.041,.053);
   F.sai();
 }
 F.cor(chefe?linho:c).lofa([[1.311,.351],[1.421,.397],[1.504,.309]],9);
 bloco(F,rosto,0,1.576,.296,.088,.073,.063,chefe?.341:0);
 if(chefe){
  F.cor('332431').lofa([[1.448,.237,.187,0,.17],[1.51,.304,.232,0,.101],[1.554,.269,.181,0,.115]],7);
  bloco(F,'733736',0,1.505,.342,.136,.021,.033);
  F.cor('1d3b52').lofa([[1.827,.376],[2.04,.35],[2.181,.211,.181,0,-.069]],9);
  F.cor(linho).lofa([[1.781,.406],[1.914,.413],[1.942,.359]],11);
  F.em(0,1.88,.41,0,0,PI/4);
  bloco(F,bronze,0,0,0,.169,.169,.038);
  bloco(F,vidro,0,0,.021,.106,.106,.042,.417);
  F.sai();
 }else{
  F.cor(ferro,.42).lofa([[1.742,.386],[1.92,.362],[2.137,.072]],8);
  F.cor(bronze,.38).lofa([[1.737,.395],[1.798,.394]],8);
  for(const v of D)bloco(F,aco,v*.299,1.591,.174,.125,.312,.141);
 }
 F.sai();
}
function celio(cen,F,p){
 // Inclinação fixa da sentinela junto ao abrigo. Braço e imagem têm a mesma luva.
 const t=.731,k=1.215,H=.132,rot={...p,t:p.t+t,y:p.y+H};
 F.em(0,H,0,0,t,0,k);
 soldado(F,0,0,0,'celio');
 const x=-.405,y=.948,z=.693,ang=.838;
 F.em(x,y,z,PI*.5);
 F.cor(ferro,.31).lofa([[-.151,.568],[-.089,.656],[.019,.654],[.058,.614]],20);
 F.cor(bronze,.33).lofa([[.012,.658],[.091,.622],[.091,.547],[.039,.543]],20,{t0:0,t1:0});
 F.cor('22536b',.37,.17).lofa([[.049,.556],[.062,.551]],20,{t0:0});
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  bloco(F,linho,.58*sin(a),.093,.58*cos(a),.044,.026,.047,.197);
 }
 F.sai();
 for(let i=0;i<10;i++){
   const a=TAU*i/10;
   F.cor(i===4||i===8?'76abc8':i%2?'5389ac':'47739b',.211,.146).tri([x,y,z+.063],[x+.542*sin(a+.628),y+.542*cos(a+.628),z+.064],[x+.542*sin(a),y+.542*cos(a),z+.064]);
 }
 F.sai();
 function manga(A,ref){
   const pele=ref?'97cce2':'633b2f',c=ref?'265078':'ad4f2c',cinto=ref?'80b3d2':bronze,l=ref?.205:0;
   A.cor(c,0,l).lofa([[-.025,.152,.141],[.26,.138,.146],[.411,.113,.13]],7);
   A.cor(cinto,.21,l).lofa([[.313,.159],[.416,.152]],8);
   bloco(A,pele,0,.493,.032,.242,.166,.212,l);
   for(const v of [-1.5,-.5,.5,1.5])bloco(A,pele,.069*v,.603,.036,.049,.117-.019*abs(v),.167,l);
   bloco(A,pele,.147,.501,.094,.086,.141,.127,l);
 }
 const mao=new Forma(401),eco=new Forma(402);
 mao.em(0,0,0,0,0,0,k);manga(mao,false);mao.sai();
 // Os dois planos continuam dentro da moldura. Não há projeção no ar.
 eco.em(0,0,0,0,0,0,[k*1.146,k*1.571,k*.028]);manga(eco,true);eco.sai();
 const a=movel(cen,rot,[.65*k,1.324*k,.808*k],mao,'Célio · luva direita');
 const b=movel(cen,rot,[(x-.425*sin(ang))*k,(y-.425*cos(ang))*k,(z+.072)*k],eco,'Célio · imagem presa ao escudo');
 b.rotation.z=-ang;
 const curva=a=>a*a*(3-2*a);
 cen.movimentos.push(t=>{
   const f=(t+3.6)%3.6,contato=f>=1.37&&f<1.862;
   const vai=curva(lim((f-.844)/.526,0,1))-curva(lim((f-1.862)/.861,0,1));
   a.rotation.z=.044+vai*1.442;
   a.rotation.x=.082+.061*vai;
   b.visible=f>.128&&f<1.37;
   b.scale.y=.563+.371*curva(lim((f-.156)/.5,0,1));
   cen.sinais.celio={f,contato,alcance:b.scale.y,imagem:b.visible,luva:a.rotation.z};
 });
}
function rocha(F,x,y,z,w,d,h,n,cor,topo=neve,plato=false){
 const frentes=plato?18:11;
 const aneis=plato?[[0,1.658],[.285,1.282],[.43,1.16],[.527,1.071],[.588,1.011],[.767,.963],[.836,1.021],[.917,1.038],[.997,.987],[1,.874]]:[[0,1.111],[.338,.821],[.657,.527],[.782,.421],[.93,.201],[1,.051]];
 let u;
 for(const [j,[A,r]] of aneis.entries()){
   const v=Array.from({length:frentes},(_,i)=>{
      const t=i*TAU/frentes,k=1+sin(i*7.337+n)*.058+sin(i*4.17+n*3)*.035;
      return [x+w*(sin(t)*r*k+(plato?0:A*.171*sin(n))),y+h*A*(plato?1:1+.087*sin(n*3.1+i)),z+d*r*cos(t)*k];
   });
   if(u)for(let i=0;i<u.length;i++){
     const k=(i+1)%u.length,c=j>=(plato?8:3+(i%3===0))?topo:plato&&[3,5,7].includes(j)?j===3?'8c5946':j===5?'cb9371':'c99778':cor;
     F.cor(c).tri(u[i],u[k],v[k]);
     F.cor(i%4===0&&j<3&&!plato?basalto:c).tri(u[i],v[k],v[i]);
   }
   u=v;
 }
 if(plato)for(let j=0;j<15;j++){
  const t=TAU*j/15,s=1.116+.21*sin(j*7+n);
  F.em(x+sin(t)*w*s,y-.59,z+cos(t)*d*s,0,t*.41);
  F.cor(j%2?'bd8261':'a27965').lofa([[-.311,w*.423,d*.257],[h*.163,w*.278,d*.211],[h*(.289+.144*sin(j*1.765)),w*.189,d*.131]],6);
  F.sai();
 }
 for(let i=0;i<u.length;i++)F.cor(topo).tri([x,y+h,z],u[i],u[(i+1)%u.length]);
}
const casaca='215679',lapis='273b6d',vinho='813e4d',fardao='354159',gelo='96dffe',louro='d49b52';
function bandeirola(F,x,y,z,c=vinho,w=.745,h=1.563){
 F.em(x,y,z);
 pau(F,madeira,[-w*.68,0,0],[w*.68,0,0],.084,5);
 F.cor(c).chapa([[-w*.5,0],[w*.5,0],[w*.5,-h*.814],[0,-h],[-w*.5,-h*.814]],.048);
 for(const v of D){
  pau(F,bronze,[v*w*.5,-h*.814,0],[0,-h,.017],.041,5);
  pau(F,neve,[0,-h*.225,.03],[v*w*.272,-h*.465,.03],.037,5);
  pau(F,neve,[v*w*.272,-h*.465,.03],[0,-h*.679,.03],.037,5);
 }
 bloco(F,bronze,0,-h*.444,.051,w*.22,w*.22,.084);
 F.sai();
}
function janela(F,x,y,z,w,h,cor=luz){
 bloco(F,negro,x,y,z,w+.158,h+.16,.174);
 bloco(F,cor,x,y,z+.091,w,h,.046,cor===sinal?.433:.734);
 bloco(F,ferro,x,y,z+.141,.091,h+.113,.075);
 bloco(F,madeira,x,y+.151*h,z+.142,w+.088,.104,.069);
 bloco(F,cal,x,y-.5*h-.11,z+.112,w+.429,.139,.33);
}
function caserna(F,x,y,z,t,w,h,d,cor,adornos=true){
 F.em(x,y,z,0,t);
 blocoEntre(F,fardao,0,0,w+.19,d+.19,-.206,.75);
 blocoEntre(F,cor,0,0,w,d,.712,h);
 for(const m of [.824,h-.22])bloco(F,ferro,0,m,0,w+.316,.271,d+.348);
 const v=d*.5;
 for(const j of D){
  bloco(F,basalto,j*(w*.5-.201),h*.5,v,.594,h-.014,.62);
  bloco(F,cal,j*(w*.5-.201),1.177,v,.717,.316,.753);
  ventana(j);
 }
 function ventana(j){
   const r=adornos?w*.268:w*.254;
   for(let i=0;i<h-2.279;i+=3.168)janela(F,r*j,i+2.062,v,.923,1.333);
   if(adornos){
    F.em(j*w*.5,0,0,0,j*PI/2);
    for(const d of D)janela(F,d*v*.527,2.261,0,.892,1.492,sinal);
    F.sai();
   }
 }
 bloco(F,negro,0,1.497,v,2.49,3.014,.251);
 for(const j of D){
   bloco(F,madeira,j*.469,1.391,v+.115,.891,2.793,.193);
   bloco(F,aco,j*1.168,1.44,v+.142,.277,2.914,.278);
   for(const b of [.478,2.392])bloco(F,bronze,j*.632,b,v+.242,.593,.149,.13);
 }
 bloco(F,neve,0,3.069,v+.149,3.076,.225,.746);
 for(const j of D){
   const s=atan2(1.963,v+.52);
   F.em(0,h+.932,j*(v+.52)*.5,j*s);
   const prof=hypot(v+.52,1.963);
   bloco(F,lapis,0,0,0,w+1.019,.317,prof);
   bloco(F,neve,0,.161,0,w+1.046,.151,prof+.048);
   if(adornos)for(let i=-3;i<=3;i++)bloco(F,aco,i*w/6,.174,0,.084,.221,prof+.137);
   F.sai();
   F.em(j*w*.5,h,0,0,j*PI/2);
   F.cor(fardao).chapa([[-v,-.22],[v,-.22],[0,1.971]],.279);
   F.sai();
 }
 if(adornos){
  for(const j of D)bandeirola(F,j*(w*.5-.197),h-.337,v+.389,casaca,1.096,2.649);
  bloqueChamine(F,w*.293,h+1.35,-v*.406);
 }
 F.sai();
}
function bloqueChamine(F,x,y,z){
 bloco(F,basalto,x,y,z,1.216,3.332,1.127);
 bloco(F,cal,x,y+1.697,z,1.493,.257,1.347);
 bloco(F,negro,x,y+1.841,z,1.047,.087,.931);
}
function sinoGrande(F,x,y,z){
 F.em(x,y,z);
 blocoEntre(F,fardao,0,0,8.976,8.976,-.323,8.745);
 for(let j=0;j<4;j++){
   F.em(0,0,0,0,PI*j/2);
   for(let i=-1;i<=1;i++)janela(F,i*2.61,5.139,4.473,.892,2.96,'ffb266');
   F.sai();
 }
 bloco(F,aco,0,8.477,0,9.579,.667,9.579);
 for(const m of D)for(const e of D){
  bloco(F,ferro,m*3.826,12.398,e*3.834,.891,8.176,.879);
  bloco(F,bronze,m*3.826,9.334,e*3.834,1.203,.654,1.168);
 }
 bloco(F,madeira,0,16.041,0,9.778,.698,9.778);
 F.cor('cb8043',.311,.322).lofa([[10.058,2.629],[10.482,2.793],[10.773,2.289],[12.881,1.755],[13.667,1.44],[14.551,.273],[15.786,.241]],14);
 for(const [h,r] of [[11.139,2.21],[13.283,1.64]])aro(F,bronze,0,h,0,r,.167,18,.241);
 volume(F,negro,0,9.917,0,.651,.654,.617);
 F.cor(lapis).lofa([[16.112,7.347],[18.211,4.623],[23.786,.296]],4);
 F.cor(neve).lofa([[16.251,7.403],[16.618,6.953],[18.347,4.717],[23.876,.267]],4,{t0:0});
 tora(F,bronze,0,23.314,0,.183,2.271);
 F.sai();
}
function muralha(F,ax,az,bx,bz,y,alto){
 const d=hypot(bx-ax,bz-az);
 F.em((ax+bx)/2,0,(az+bz)/2,0,atan2(az-bz,bx-ax));
 blocoEntre(F,'4e5b74',0,0,d,3.475,y,alto);
 for(const h of [alto-.393,alto-2.369])bloco(F,ferro,0,h,0,d+.043,.462,3.792);
 const n=ceil(d/2.807);
 for(let i=0;i<n;i++){
   const x=d*((i+.5)/n-.5);
   if(i%2===1){
     blocoEntre(F,basalto,x,0,1.069,4.018,y+.159,alto-.341);
     bloco(F,aco,x,alto-1.786,0,1.431,.389,4.135);
     if(i%4===1)for(const j of D){
       F.em(x,alto-1.101,j*2.124,0,j<0?PI:0);
       bandeirola(F,0,0,0,casaca,1.356,3.804);F.sai();
     }
   }
   for(const v of D){
     bloco(F,aco,x,alto+.294,v*1.513,1.556,.891,.664);
     bloco(F,neve,x,alto+.784,v*1.513,1.663,.156,.766);
   }
 }
 F.sai();
}
// Dos bastiões da frente até a rua coberta. O trecho inicial repousa nos pinos do Portão.
function rede(cen,F){
 const b=cen.P.bacia,e=b.eixo,m=b.portao;
 const guia=[],dados=cen.sinais.rede=[];
 for(const v of D){
   const onde=(p,a)=>{const q=noLote(p,[a.x,a.y,a.z]);const [x,z]=noMonte(e,q[0],q[2]);return [x,q[1],z]};
   const far=b.farois.filter(p=>v*p.X>0);
   const fr=onde(far[0],far[0].amarras.find(q=>q.x*v>0)),tr=onde(far[1],far[1].amarras.find(q=>q.x*v>0));
   const port=onde(m,m.amarras.find(q=>q.x*v>0));
   const medio=[v*16.196,11.736,1.04];
   blocoEntre(F,ferro,medio[0],medio[2],.397,.397,6.42,11.961);
   bloco(F,bronze,medio[0],11.715,medio[2],.585,.607,.583);
   const linha=[port,medio,tr];
   guia.push(linha);
   dados.push({port,fr,medio,tr});
   for(const [p,q,h] of [[port,fr,.573],[fr,medio,.746],[medio,tr,.55],[fr,tr,1.247]])cabo(F,p,q,h,.101,ferro);
 }
 // Olhais transversais e cabos de queda compartilham a mesma parábola discretizada.
 for(let k=0;k<2;k++){
   const n=k?7:12,passo=16;
   const pos=(i,j)=>{
    const f=j/n,t=i/passo;
    const a=guia[0][k],b=guia[1][k],c=guia[0][k+1],d=guia[1][k+1];
    const q=a.map((v,l)=>mist(mist(v,b[l],t),mist(c[l],d[l],t),f));
    q[1]-=4*f*(1-f)*(k?.55:.74)+4*t*(1-t)*(k===0?1.71:.992)*min(j,1);
    return q;
   };
   for(let i=0;i<=passo;i++){
    const pts=Array.from({length:n+1},(_,j)=>pos(i,j));
    if(i>0&&i<passo)pts.shift();
    F.cor(ferro).curva(pts,i%4?.047:.088,5);
   }
   for(let j=1;j<=n;j++){
    const pts=Array.from({length:passo+1},(_,i)=>pos(i,j));
    F.cor('273748').curva(pts,j%3?.052:.091,5);
    for(let i=2;i<passo;i+=4){
      const q=pts[i];bloco(F,aco,...q,.173,.193,.181);
    }
   }
 }
}
function luzLazuli(cen,p){
 const q=noLote(p,[p.foco.x,p.foco.y,p.foco.z]);
 const geo=new T.CylinderGeometry(6.614,1.037,72,12,1,true);
 geo.translate(0,36,0);geo.rotateX(PI*.5);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying float altura;void main(){altura=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float altura;void main(){ float k=1.-smoothstep(.0,1.,altura);gl_FragColor=vec4(.158,.53,.988,.085*k*k);}'});
 const m=new T.Mesh(geo,mat);m.position.set(...q);m.rotation.order='YXZ';m.rotation.y=p.t;
 m.name='Feixe estável · Irmandade do Sino';cen.g.add(m);
}
// Sarjetas de neve em degelo, cortes no talude e travessas. A malha inclui a base dos muros.
// Cada cota de jogo veta a elevação do terreno até uma célula para fora de sua aresta.
function trincheiras(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,H=cen.nivel,u=b.portao.u;
 const norte=min(-205,e.z0-64),oeste=min(-135,e.x0-64),leste=max(135,e.x1+64),sul=max(96,e.z1+29);
 const paso=2.113;
 const corte=(v,x,z)=>[x*cos(v.t-e.t)-z*sin(v.t-e.t),x*sin(v.t-e.t)+z*cos(v.t-e.t)];
 const bocas=P.corr.map(c=>{
   const [x,z]=noMonte(e,c.ax,c.az);
   return {x,z,t:yaw(c),c};
 });
 const salas=P.salas.map(s=>{const [x,z]=noMonte(e,s.cx,s.cz);return {x,z,r:s.f.R+.82,y:s.y}});
 const margem=(p,x,z)=>{const [l,q]=corte(p,x-p.X,z-p.Z);return max(abs(l)-p.w*.5,abs(q)-p.d*.5)};
 const navio=b.navio;
 const altura=(x,z)=>{
  const r1=sin(.167*x+.09*z),r2=sin(.274*z-.104*x);
  const op=abs(x)-32.271,z1=z+u;
  const v0=.38*sin(x*.77+z*.16)+.32*cos(z*.53);
  let y=1.128+2.973*r1+1.228*r2+.814*v0,d=1e3;
  if(z1>-21&&op<6)y=min(y,-.579+.4*v0-.31*max(0,-z1-3));
  if(z1>-.3&&abs(x)<42)y=min(y,-1.2);
  if(z1>0&&abs(x)<31&&z<88)return H;
  for(const q of salas){
    const f=hypot(x-q.x,z-q.z)-q.r;d=min(d,f);
    if(f<12)y=min(y,q.y-.289+.063*v0+.533*max(0,f-3.72));
  }
  for(const q of bocas){
    const [l,f]=corte(q,x-q.x,z-q.z),c=q.c;
    const t=abs(l)-c.meia;
    if(f<-4||f>c.L+4||t>=13)continue;
    d=min(t,d);
    y=min(y,min(cota(c,f-3.63),cota(c,f+3.63))-.266+.47*max(0,t-3.74));
  }
  for(const p of b.lotes){
    if(abs(p.X-x)>p.r+14||abs(p.Z-z)>p.r+14)continue;
    const m=margem(p,x,z);
    d=min(d,m);
    y=min(y,p.y-.278+.523*max(0,m-4.17));
  }
  for(const p of e.casas){
    if(abs(p.X-x)>20||abs(p.Z-z)>20)continue;
    const [l,q]=corte(p,x-p.X,z-p.Z);
    const m=max(abs(l)-p.w*.5,abs(q-2)-p.d*.5-2);
    y=min(y,p.y-.309+.416*max(0,m-4.731));
    y=min(y,H+.66*max(0,hypot(l,q+p.d*.45+6)-4.017));
    d=min(d,m);
  }
  // Em volta da praça o fosso dá a volta por trás da primeira linha de estacas.
  const vala=abs(z1+12.6+2.502*r1+1.22*r2);
  if(abs(x)>4.75)y=min(y,-3.672+1.519*max(0,vala-1.963));
  if(abs(x)>18&&abs(x)<28&&z1<0&&z1>-20)y=H;
  const cap=1.073*max(0,min(x-oeste,leste-x,z-norte,sul-z)-1.09);
  return max(H,min(y,H+cap));
 };
 const xs=ceil((leste-oeste)/paso),zs=ceil((sul-norte)/paso);
 let antes;
 for(let j=0;j<=zs;j++){
   const z=mist(norte,sul,j/zs),linha=[];
   for(let i=0;i<=xs;i++){
     const x=mist(oeste,leste,i/xs);
     const y=altura(x,z);
     linha.push([x,y,z]);
     if(j&&i){
       const f=antes[i-1],g=antes[i],h=linha[i],m=linha[i-1];
       const nu=.598*sin(x*.143+z*.221)+.413*cos(x*.191-z*.16)+.186*sin(x*.597);
       const neve=z+u+13+nu*8-abs(x)*.184+5.496*sin(x*.213)+6.01*cos(z*.251);
       const gelo=margem(navio,x,z)<1.94+nu*2;
       const cor=gelo?'a8c1d2':neve>3?'c2d5df':neve>-3?'c2bcab':y<H+2.561?'8a5946':nu<-.47?'b7815d':nu>.4?'b67d50':'bd8a64';
       F.cor(cor).tri(f,m,h);F.cor(cor).tri(f,h,g);
     }
   }
   antes=linha;
 }
 for(const [x0,x1,z0,z2,c] of [[-395,oeste,norte,sul,'ac8368'],[leste,395,norte,sul,'aa7957'],[-395,395,-396,norte,'b28562'],[-395,395,sul,395,'c3cfd8']]){
  F.cor(c).quad([x0,H,z0],[x0,H,z2],[x1,H,z2],[x1,H,z0]);
 }
 for(const v of D){
   for(const w of [0,1]){
    const z=-u-(w?17.862:6.431);
    for(let i=0;i<13;i++){
      const x=v*(5.328+i*1.02);
      F.em(x,H,z+.42*sin(i*.462),0,0,v*.093);

      F.cor(i%2?'573837':'765346').lofa([[-.413,.257],[5.386,.231],[6.116+.24*sin(i*3),.015]],5);
      F.cor(aco).lofa([[5,.263],[5.208,.286]],5);
      F.sai();
    }
    for(let i=0;i<5;i++)pau(F,i%2?'9b6a3d':'794933',[v*4.931,H+4.533-i*.737,z-.251],[v*17.821,H+4.513-i*.737,z-.281],.381,7);
   }
 }
}
// Vista da cidadela voltada à Frente Oriental. Terreno circundante abaixo das cotas da pista.
function fortaleza(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,p=b.portao,c=P.corr[0],u=p.u,y=p.y;
 const ch=min(c.ya,c.yb)-.145;
 blocoEntre(F,'c3d5db',0,(31-u)/2,60.651,31+u,cen.nivel-.32,ch);
 F.em(0,y,-u);B.MARCOS.x23(cen,F,p);
 F.em(p.vigia.x,p.vigia.y,p.vigia.z);soldado(F,0,0,PI,'vigia',.889);F.sai().sai();
 for(const v of D){
   const x=v*8.25;
   blocoEntre(F,basalto,x,-u,7.816,7.167,cen.nivel-.31,y);
   muralha(F,v*11.107,-u,v*20.275,-u,cen.nivel-.137,7.824);
   muralha(F,v*25.67,-u,v*30.274,-u,cen.nivel-.137,7.841);
   muralha(F,v*30.211,-u,v*30.211,39.84,cen.nivel-.321,7.801);
   // Escada de serviço e cobertura dos dois quartéis.
   caserna(F,v*22.322,0,0,-v*PI/2,11.796,7.186,7.25,v>0?'73778a':'736962');
   blocoEntre(F,granito,v*21.782,0,9.691,12.575,cen.nivel-.129,0);
   blocoEntre(F,cal,v*15.408,0,4.141,3.371,ch-.22,-.029);
   blocoEntre(F,madeira,v*16.196,1.04,.52,.51,-.051,7.616);
   pau(F,ferro,[v*16.196,6.945,1.04],[v*18.84,6.846,1.04],.174);
   for(let j=0;j<4;j++)bloco(F,'d9ebef',v*17.483,6.986-j*.103,1.063-j*1.012,3.106,.246,1.098);
   for(const i of [-1,1]){
     soldado(F,v*17.628,i*2.61,-v*PI/2,'vigia',.971);
     if(i===v)for(let j=0;j<2;j++)caixa(F,v*(18.11-j*1.211),0,i*4.05,.683);
   }
   blocoEntre(F,granito,v*17.829,-u-2.219,11.689,7.251,cen.nivel-.137,y-.036);
   blocoEntre(F,basalto,v*23,-u,9.191,11.827,cen.nivel-.174,y);
   escadaria(F,v*23,cen.nivel,-u-10.967,PI,3.735,y-cen.nivel-.026,10.324);
   blocoEntre(F,'637385',v*26,20,9.61,12.693,cen.nivel-.248,8.17);
   for(const [h,c,w] of [[7.481,ferro,.594],[7.824,aco,.261],[5.974,cal,.311],[2.174,basalto,.262]]){
     bloco(F,c,v*26,h,20,9.895,w,12.823);
   }
   for(const l of D)bloco(F,granito,v*(26+l*3.746),3.946,13.652,.783,7.881,.506);
   escadaria(F,v*27.178,ch,4.077,PI,2.032,8.143-ch,19.28);
   cen.sinais.acessos??=[];
   cen.sinais.acessos.push(
    {x:23*v,z:-u,largura:3.735,de:cen.nivel,fim:y-.026,apoio:y,chegada:-u-5.805,patamar:-u-5.914},
    {x:27.178*v,z:20,largura:2.032,de:ch,fim:8.143,apoio:8.17,chegada:13.717,patamar:13.654}
   );
   // Serviço do farol usa a passagem rebaixada por trás da estacada.
   for(let i=0;i<7;i++)bloco(F,pinho,v*23,cen.nivel+.023,-u-16.27-i*.397,3.363,.156,.373);
   // Duas torres da Linha do Norte e a plataforma superior.
   F.em(v*23.26,8.17,42.117);
   F.cor(fardao).lofa([[-.267,5.318],[2.176,4.432],[10.641,4.427],[10.927,4.938],[13.24,4.933]],9);
   for(let i=0;i<9;i++){F.em(0,0,0,0,TAU*i/9);janela(F,0,9.014,4.126,.97,2.477,sinal);F.sai();}
   F.cor(lapis).lofa([[13.19,5.862],[15.39,3.231],[23.528,.241]],9);
   F.cor(neve).lofa([[13.268,5.927],[15.627,3.291],[23.724,.143]],9,{t0:0});F.sai();
 }
 for(const q of b.farois){
   F.em(q.X,q.y,q.Z,0,PI);
   B.MARCOS.x23(cen,F,q);
   F.sai();luzLazuli(cen,q);
 }
 const q=b.celio;
 F.em(q.X,q.y,q.Z);
 blocoEntre(F,basalto,0,0,3.91,4.172,ch-q.y-.136,.01);
 blocoEntre(F,granito,0,0,3.934,4.193,.006,.132);
 for(const v of D)bloco(F,ferro,-1.711,1.917,v*1.732,.287,3.882,.291);
 bloquePuesto(F);celio(cen,F,q);F.sai();
 const [A,Z]=[q.u,3.061];
 const corte=(l,r)=>[r?-Z:-3.98,r?cota(c,A+l)-.023:q.y+.117,-A-l];
 const pont=[corte(-1.641,false),corte(-1.641,true),corte(1.641,true),corte(1.641,false)];
 F.cor(louro).quad(...pont);
 for(let i=0;i<4;i++){
    const a=pont[i],b=pont[(i+1)%4];
    F.cor(madeira).quad(a,[a[0],ch-.038,a[2]],[b[0],ch-.038,b[2]],b);
 }
 blocoEntre(F,basalto,0,53.21,60.806,46.17,cen.nivel-.14,7.86);
 blocoEntre(F,neve,0,53.22,61.14,46.51,7.81,8.17);
 escadaria(F,0,ch,23.517,PI,7.336,8.143-ch,12.98);
 for(const v of D){
   for(let i=0;i<6;i++){
     const x=v*(7.711+i*3.75);
     blocoEntre(F,'52617c',x,29.854,1.687,.984,ch-.23,7.928);
     bloco(F,aco,x,7.89,29.85,1.987,.431,1.149);
     if(i%2===0)bandeirola(F,x,6.781,29.21,lapis,1.193,3.67);
   }
 }
 caserna(F,7.61,8.17,49,PI,13.713,12.165,11.837,'515c76');
 sinoGrande(F,-7,8.17,48);
 caserna(F,-11,8.17,64,PI,18.332,9.491,9.16,'766e79',false);
 caserna(F,12,8.17,63,PI,12.111,8.048,9.524,fardao,false);
 for(const v of D){
   for(let j=0;j<5;j++){
     F.em(14.16*v,8.17,33+j*3.122);
     pinha(F,0,0,0,3.643+.762*sin(j*2));F.sai();
   }
   for(const i of D){
    F.em(v*12.893,ch,(-u+7.695)*.49+i*3.841);
    pinha(F,0,0,0,5.128+v*.627);F.sai();
   }
 }
 rede(cen,F);
}
function bloquePuesto(F){
 for(const v of D)pausa(v);
 function pausa(v){
   pau(F,ferro,[-1.718,2.311,v*1.717],[.46,3.624,v*1.697],.118,5);
   bloco(F,madeira,0,3.641,1.71*v,3.839,.206,.217);
 }
 bloco(F,casaca,0,3.772,0,3.986,.198,4.204);
 bloco(F,neve,0,3.926,0,3.849,.149,4.094);
 bandeirola(F,-1.703,3.48,1.917,lapis,.786,1.706);
 lampiao(F,1.329,3.28,1.677,1.072);
}
function terreno(cen,F){
 const e=cen.P.bacia.eixo,H=cen.nivel;
 const u=cen.P.bacia.portao.u;
 trincheiras(cen,F);
 for(let i=-7;i<=7;i++)rocha(F,i*16,H-.312,94+12*sin(i),15,11,41+23*cos(i*2.13),i,'596882');
 for(const [x,z,n] of [[e.x0-47,-31,3],[e.x1+32,-97,5],[19,e.z0-38,6],[e.x1+46,-54,3],[e.x0-48,-123,6]]){
  for(let i=0;i<n;i++)rocha(F,x+i*6,H-.271,z+sin(i)*6.21,4.361,6.3,23+8*sin(i*1.229),i,'87594a','e1b282',true);
 }
}
// A quilha está encalhada na Frente Oriental. Da amurada de bombordo restam poucas tábuas.
function navio(F){
 const sec=[
  [-10.1,1.82,1.875,4.416],[-9.374,2.629,1.041,4.069],[-7.634,3.258,.374,4.228],
  [-5.854,3.596,.148,3.693],[-4.084,3.875,.083,4.147],[-2.196,4.012,.031,3.754],
  [-.465,4.031,.116,4.312],[1.227,3.866,.189,3.847],[3.116,3.492,.362,4.117],
  [4.822,3.116,.612,4.536],[6.463,2.379,1.016,4.904],[8.052,1.447,1.663,5.418],
  [9.387,.53,2.422,5.917],[10.396,.066,3.27,6.716]
 ];
 // Lesões antigas da madeira por torção. A seção de proa se fecha em cunha.
 const face=(i,l,k,regua=false)=>{
  const [x,r,y,h]=sec[i];
  const partido=l>0&&i>2&&i<10&&!regua;
  const H=partido?1.79+cos(4.03*i)*.687:h;
  const f=k/5,curva=[0,.417,.73,.906,1,1.015][k];
  return [x+.116*f*sin(i),y+(H-y)*f*(.45+.55*f),-.439+l*curva*(r+(regua?.099:0))];
 };
 F.cor('4b2d2b').curva(sec.map(([x,r,y])=>[x,y-.137,-.452]),.368,6);
 for(let i=0;i<sec.length;i++)for(const v of D){
   const pts=[0,1,2,3,4,5].map(k=>face(i,v,k));
   F.cor(i%2?'935330':'61342a').curva(pts,[.267,.245,.239,.221,.212,.174],6);
   if(i%3===0)bloco(F,ferro,...pts[3],.468,.366,.44);
 }
 for(let j=1;j<=5;j++)for(const l of D){
   const inicio=l>0&&j>2?9:j===5?7:0;
   const pts=[];
   for(let i=inicio;i<sec.length;i++)pts.push(face(i,l,j,true));
   if(l>0&&j===2)pts.splice(4,2);
   F.cor(j%2?'965938':'734832').curva(pts,.266,5,{ach:1.13});
 }
 pau(F,madeira,[-10.411,1.311,-.438],[-10.863,4.679,-.438],.556,7);
 pau(F,madeira,[8.172,1.312,-.438],[10.713,7.456,-.438],.477,7);
 pau(F,pinho,[9.408,4.711,-.438],[11.711,6.804,-.438],.208,6);
 for(let j=0;j<3;j++)pau(F,ferro,[10.043+j*.221,5.604+j*.619,-.438],[10.191+j*.221,5.961+j*.619,-.438],.529,7);
 for(let j=0;j<6;j++)bloco(F,j%2?pinho:madeira,-9.172+j*.481,3.456,-.44,.416,.186,4.728);
 for(const l of D)pau(F,ferro,[-9.671,3.421,l*2.014-.439],[-9.671,4.953,l*2.014-.439],.108);
 pau(F,ferro,[-9.671,4.951,-2.477],[-9.671,4.951,1.621],.122);
 pau(F,madeira,[-2,.108,-.521],[1.037,8.569,-1.819],.414,8);
 pau(F,pinho,[-3.891,5.45,-1.479],[4.621,6.847,-1.509],.234,6);
 cabo(F,[-9.671,4.951,-2.477],[1.032,8.474,-1.771],1.592,.077,linho);
 cabo(F,[10.311,6.781,-.51],[1.032,8.474,-1.771],2.617,.067,madeira);
 for(let j=0;j<6;j++){
   const a=-3.56+j*.596;
   F.em(a,5.493+j*.099,-1.42);
   F.cor(j%2?'d7be9c':'b89a7d').chapa([[0,0],[.62,.11],[.592,-.916-.431*sin(j*7)],[.136,-1.74-.59*cos(j*3)]],.041);
   F.sai();
 }
 for(const l of D){
  F.em(l*2.47,.717,1.341);
  F.cor(l<0?'d2d5ce':'a9b7bb').lofa([[-.233,6.049,2.103],[.227,5.179,1.943],[.482,3.177,1.071],[.667,.406,.541]],8);F.sai();
 }
 for(let i=0;i<7;i++){
   F.em(-7+i*2.232,.654,3.576+.51*sin(i));
   F.cor(i%3?'bea47b':'b5c5cd').lofa([[-.26,1.965,1.235],[.22,1.618,.978],[.419+.16*sin(i*7),.419,.19]],7);
   F.sai();
 }
}
// O acampamento é de serviço. As barracas têm entrada sobre o tablado e abertura para o lance de trás.
function tenda(F,k,i,c,d=5.864){
 F.em(0,0,0,0,0,0,k);
 const w=2.981,h=i%3===1?4.231:3.793,H=h-.753;
 for(const v of D){
   F.em(0,0,v*d*.5);
   for(const l of D){
     pau(F,pinho,[l*w,0,0],[0,h,0],.097,5);
     const face=[[l*1.034,0,.029*v],[l*w,0,.029*v],[0,h,.029*v],[l*1.031,2.703,.029*v]];
     F.cor(c).quad(...(v*l<0?face.reverse():face));
   }
   F.cor(c).tri(...(v>0?[[-1.033,2.703,0],[1.033,2.703,0],[0,h,0]]:[[1.033,2.703,0],[-1.033,2.703,0],[0,h,0]]));
   bloqueMarco(F);
   F.sai();
 }
 function bloqueMarco(F){
   for(const l of D){
     bloqueViga(l);
   }
   function bloqueViga(l){bloco(F,madeira,1.024*l,1.384,0,.124,2.774,.176)}
   bloco(F,madeira,0,2.635,0,2.359,.186,.22);
 }
 for(const l of D){
   F.em(l*w*.5,h*.5,0,0,0,l*atan2(w,h));
   const b=hypot(w,h);
   bloco(F,c,0,0,0,.102,b,d+.354);
   for(const v of D)bloco(F,linho,0,0,v*d*.419,.122,b+.113,.224);
   F.sai();
 }
 pau(F,pinho,[0,h,-d*.5-.383],[0,h,d*.5+.417],.122,6);
 pau(F,ferro,[-1,2.624,d*.5],[0,H+.579,d*.5],.067,5);
 lampiao(F,-.568,2.181,d*.5+.193,.79);
 if(i%3!==2){
   tora(F,ferro,0,h,d*.409,.058,1.426,5);
   F.em(0,h+1.167,d*.409);
   F.cor(i%2?casaca:vinho).chapa([[0,0],[1.757,-.127],[1.083,-.442],[1.37,-.648],[0,-.521]],.048);
   F.sai();
 }
 F.sai();
}
function abrigo(cen,F,p,j){
 F.em(0,p.y-.017,0);
 if(cen.P.andar===1)posto(F,p,j);
 else{
   tenda(F,p.k,j,['b56434','42667a','b3864e','a6453c','61775e'][j%5]);
   if(j%3===1)caixa(F,1.937*p.k,0,2.997*p.k,.361);
 }
 F.sai();
}
function balista(F,x,z,t,k=1){
 F.em(x,0,z,0,t,0,k);
 F.cor(ferro).lofa([[-.014,1.202],[.216,1.219],[.41,.816],[1.316,.388],[1.637,.516]],10);
 aro(F,bronze,0,.291,0,1.078,.089,11);
 F.em(0,1.763,0,-.51);
 bloco(F,madeira,0,0,.158,.477,.463,3.96);
 for(const l of D){
   bloco(F,aco,l*.238,.222,.221,.096,.213,3.804);
   F.cor(pinho).curva([[0,.069,1.489],[l*.696,.066,1.68],[l*1.772,.067,1.566],[l*2.581,.067,.864]],[.18,.22,.167,.091],6);
   pau(F,linho,[l*2.581,.067,.864],[0,.32,-1.367],.046,5);
   bloco(F,ferro,l*.653,.079,1.586,.293,.522,.487);
 }
 pau(F,pinho,[0,.392,-1.381],[0,.392,2.684],.133,6);
 F.em(0,.392,2.66,PI*.5);F.cor(aco,.39).lofa([[-.283,.064],[0,.326],[.939,.012]],5);F.sai();
 F.sai().sai();
}
function estacas(cen,F,p){
 const q=2.397;
 for(let i=-4;i<=4;i++){
   const x=i*1.777;
   F.em(x,0,-3.781);
   F.cor(pinho).lofa([[-.02,.204],[2.412,.193],[2.963,.01]],6);
   F.cor(ferro).lofa([[1.767,.207],[1.932,.217]],6);
   F.em(.419,2.287,0);
   F.cor(i===1?linho:casaca).chapa([[-.422,0],[.578,-.217],[-.422,-.386]],.04);F.sai();
   if(i===1){
     for(const v of D){
       const d=new Forma(937);
       d.cor(aco).curva([[0,0,0],[v*.197,.363,0],[v*.186,.828,.02],[.029*v,1.049,.083]],[.071,.135,.092,.014],5);
       const m=movel(cen,p,[x+.13*v,.431,-3.723],d,'Estaca Viva');
       cen.movimentos.push(t=>m.rotation.z=-v*.659*max(0,sin(t*1.373))**5);
     }
   }
   F.sai();
 }
}
function frente(cen,p,F){
 const k=p.k;
 if(k==='navio'){
   F.em(0,-.431,0);navio(F);F.sai();
   F.em(-1.221,.099,.617);
   F.cor('bba283').lofa([[-.225,10.877,4.854],[.257,9.584,4.381],[.664,7.287,3.292],[.918,4.473,2.362]],10,{e:3.7});
   F.sai();
   return;
 }
 if(k==='bateria'){
   for(const l of D){
    balista(F,l*4.146,-.674,cen.P.bacia.eixo.t+PI-p.t,1.126);
    soldado(F,l*6.471,2.717,PI,'sinaleiro');
   }
   for(const v of D)for(let i=0;i<3;i++)caixa(F,v*(2.781+i*1.52),0,3.857,.887);
 }else if(k==='patrulha'){
   estacas(cen,F,p);
   for(let i=0;i<4;i++)soldado(F,6.512-i*1.511,4.137,PI,'vigia',1.149);
   F.em(-4.439,0,.239);tenda(F,.887,2,'b85332',5.31);F.sai();
 }else if(k==='descida'){
   for(const v of D){
      F.em(v*4.391,0,.067);
      F.cor(basalto).lofa([[-.17,1.21],[.428,1.13],[.631,.899],[5.871,.66],[5.937,.932],[6.261,.931]],7);
      bandeirola(F,0,5.123,.884,casaca,1.136,2.352);
      lampiao(F,0,6.971,0,1.66,sinal);
      soldado(F,v*1.606,2.719,0);
      F.sai();
   }
   cabo(F,[-4.391,5.419,0],[4.391,5.419,0],.983,.091);
   for(const l of D){
     F.em(l*3.744,0,-3.728);cristais(F,2.479);F.sai();
   }
 }else if(k==='guardas'||k==='vigias'||k==='tropa'){
  soldado(F,-1.082,.123,.61);
  soldado(F,.979,.113,-.64,'sinaleiro');
 }else{
   for(const l of D)caixa(F,l*1.332,0,-.539,.821);
   if(k==='arcos'||k==='dardos'){
     for(let i=-1;i<2;i++)pau(F,linho,[-1.726+i*.332,1.118,-1.071],[-1.597+i*.34,1.123,.029],.081,6);
     soldado(F,-.076,-1.341,0,'cartografo',.935);
     for(let i=-2;i<=2;i++)lanca(F,1.335+i*.18,1.07,-.523,.736);
   }else{
     saco(F,-1.332,1.098,-.549,.683);
     lampiao(F,1.332,1.541,-.52,.939);
   }
 }
}
// O mesmo veio olha para o céu e para a argila. A faixa larga muda de cor com o observador.
function iridescente(m,chave,escuro){
 const antes=m.onBeforeCompile;
 m.customProgramCacheKey=()=>chave;
 m.onBeforeCompile=function(s){
   antes.call(this,s);
   s.fragmentShader=s.fragmentShader.replace('float tre=',`
    if(pal==17){
      float tempo=mod(uTempo-.732-.023*max(0.,vW.y-6.),1.364);
      float reagir=smoothstep(.0,.097,tempo)*(1.-smoothstep(.12,.472,tempo));
      vec3 nacre=mix(vec3(.34,.79,.93),vec3(.809,.44,.992),.54+.428*cos(vW.y*.761+vW.x*.244));
      totalEmissiveRadiance+=nacre*(.196+1.774*reagir);
    }
    if(pal==16){
      vec3 v=normalize(vViewPosition);
      float fresnel=1.-clamp(abs(dot(normal,v)),0.,1.);
      float faixa=dot(vW,vec3(.413,.827,-.157))+v.x*.63;
      vec3 arco=.5+.5*cos(vec3(.6,2.7,4.92)+2.51*fresnel+faixa*.37+v.y*3.8);
      float reflexo=smoothstep(.95,1.,sin(faixa*.86-6.*v.y+2.73*v.x));
      totalEmissiveRadiance+=(.097+.33*fresnel)*arco*vec3(.61,.76,1.)+${escuro?'.087':'.173'}*reflexo*arco;
      diffuseColor.rgb*=vec3(.71)+.53*arco;
    } float tre=`);
 };
}
function arcoCoro(F,w,y,v){
 // Uma costela de seis faces nasce do veio e se dobra em direção ao som.
 const rad=w+.567,r=v<0?1.184:1.36,n=v<0?7:10,part=[];
 for(let i=0;i<=n;i++){
   const t=i*.132,X=v*rad*cos(t),h=y-1.984+(9.731+v*.446)*sin(t);
   const aro=[],k=r*(1-i/(n+1)*.409)*(i===n?.571:1);
   for(let j=0;j<7;j++){
     const a=TAU*j/7,f=cos(a)*k;
     aro.push([X+f*cos(t),h+v*f*sin(t),.89*k*sin(a)]);
   }
   part.push(aro.reverse());
 }
 const C=['83d4dd','9d90cb','657c9d','ddc5e0','80a4bf','9edcd6','dbc5f4'];
 F.pele(part,{cores:(i,j)=>[C[(j+(v<0?1:4))%7],.186,.221,16]});
}
function bracos(cen,c,i,F,w,ini,fim){
 const u=mist(ini,fim,i===0?.453:.619),[x,z]=centro(c,u),h=cota(c,u);
 F.em(x,h,z,0,yaw(c));
 for(const v of D){
   const p=v*(w+3.784),a=7.748+v*.439;
   F.em(p,0,0);
   F.cor('bca586').lofa([[cen.nivel-h-.724,3.311,3.167],[-.96,2.764,2.491],[.384,2.273,1.729]],9);
   calice(F,0,-.067,0,1.684,a+1.184,.147,-v*1.034);
   calice(F,v*.825,-.107,-1.611,.979,5.819,.219,v*1.461);
   calice(F,-v*.624,-.214,1.329,.692,4.326,.23,-v*.714);
   F.sai();
   arcoCoro(F,w+2.371,a,v);
 }
 F.sai();
}
function pedreira(F,x,y,z,t,s){
 F.em(x,y,z,0,t,0,s);
 const o=['b79b79','93745e','dac2a2'];
 for(let i=0;i<6;i++){
   const l=sin(i*4.178+s)*3.718,d=cos(i*2.341+s)*1.25;
   F.em(l,-.075,d,0,i*1.813);
   F.cor(o[i%3]).lofa([[-2.164,1.544,1.641],[.557,1.197,.923],[1.881+.546*sin(i*7),.789,.479]],6);
   F.sai();
 }
 F.sai();
}
function baseRochosa(cen,F,p){
 const y=cen.nivel-p.y,x=p.w*.5,z=p.d*.5;
 F.cor('896856').lofa([[y-.281,x+1.922,z+1.877],[-1.87,x+1.388,z+1.278],[-1.316,x+.851,z+1.061]],10,{e:7});
 F.cor('d7b78e').lofa([[-1.497,x+1.049,z+1.011],[-.556,x+.899,z+.934],[-.209,x+.251,z+.527]],10,{e:6});
 for(const v of D)for(let i=0;i<4;i++){
   const h=.583+.357*sin(i*2.461+v*1.771)+i*.033;
   F.em(v*(x-.317),0,z*(i/2-.85),0,1.481*i);
   F.cor(i%2?'bf986c':'ceb38d').lofa([[y-.11,1.635,1.72],[-1.809,1.58,1.756],[-.211,1.149,1.43],[h,.457,.749]],6);
   if((i+v)%3===0)calice(F,.025,-.198,.038,.425,2.412+h,.47,v*.388);
   F.sai();
 }
}
// Câmara Mãe. O auditório fica num compartimento inteiro do lado oposto à primeira guarnição.
// O raio acompanha a planta; o circuito da expedição continua nas salas e corredores.
const marmore='ded4bc',alva='ece3ca',ocreRosa='a56343',argila='cd966d',veio='8e72af';
function folga(cen,x,z){
 const b=cen.P.bacia,e=b.eixo,[X,Z]=ponto(e,e.t,z,x);
 let d=512;
 for(const f of cen.P.formas){
   const l=hypot(f.cx-X,f.cz-Z);
   if(l-f.R<d)d=min(d,geo.sd(f,X,Z));
 }
 for(const p of [...b.lotes,...e.casas,...(b.descidaSul?[b.descidaSul]:[])]){
   const [u,v]=noMonte(p,X,Z);
   const afastamento=hypot(max(0,abs(u)-p.w*.5),max(0,abs(v)-p.d*.5-(p.recuo||5)));
   d=min(d,p===b.descidaSul?afastamento-9.125:afastamento);
 }
 return d;
}
function calice(F,x,y,z,r,h,t,c,repouso=false,frio=false,canto=false){
 // Uma face de cor cheia, uma fria e uma de reflexão estreita por terço do mineral.
 F.em(x,y,z,0,t);
 const cores=frio?['4b5081','6c78ae','3d5277','528999','72c9cd','a3bef9','716496','acc3cd']:
  ['5b528a','b483ba','edd9ed','9ae1d4','6cadd1','5d778e','d0bceb','a9b4f7'];
 const perfil=[[-.381,.86,0],[h*.115,1.014,c*.067],[h*.747,.806,c*.763],[h*.881,.592,c*.897],[h,repouso?.41:.047,c]];
 const pts=perfil.map(([a,u,k],n)=>Array.from({length:8},(_,i)=>{
   const ang=(i+.22)*PI*.25,fac=i%3?.982:1.041;
   return [fac*sin(ang)*u*r+k,a+(n===3?.058*h*cos(ang*2):0),fac*cos(ang)*u*r*.773];
 }));
 for(let j=1;j<pts.length;j++)for(let i=0;i<8;i++){
   const q=(i+1)%8,a=pts[j-1][i],b=pts[j-1][q],d=pts[j][i],h=pts[j][q];
   const k=(i+floor(t*10+281))%8;
   F.cor(cores[k],.212,j===4?.441:.161,16).tri(a,b,h);
   F.cor(cores[(k+(j<3?0:1))%8],.346,j===4?.493:.214,16).tri(a,h,d);
   if(k===2||k===5){
     const v=sin((i+.22)*PI*.25)*.013,w=cos((i+.22)*PI*.25)*.013;
     const p=(a,b,t)=>[mist(a[0],b[0],t)+v,mist(a[1],b[1],t),mist(a[2],b[2],t)+w];
     const fim=canto?.157:.052;
     F.cor('def6f3',0,canto?.21:.627,canto?17:0).quad(p(a,b,.01),p(a,b,fim),p(d,h,fim),p(d,h,.01));
     if(canto)F.cor('af91e2',.21,.13,17).quad(p(a,b,.386),p(a,b,.458),p(d,h,.458),p(d,h,.386));
   }
 }
 for(let i=0;i<8;i++)F.cor(cores[6],.23,.39).tri([c,h,0],pts[4][i],pts[4][(i+1)%8]);
 F.sai();
}
function anfiteatro(F,x,z,y,r,t=0){
 F.em(x,y,z,0,t);
 const n=68,p=(a,k,h)=>[sin(a)*r*k,h,cos(a)*r*k];
 const cores=[alva,'d7cbb2','c6b79c',marmore,'cfbfa7','dbcdb5','c69b7d'];
 for(let i=0;i<n;i++){
  const a=TAU*i/n,b=TAU*(i+1)/n;
  let nivel=-6.56,ini=.267;
  F.cor('b39a89').tri([0,nivel,0],p(a,ini,nivel),p(b,ini,nivel));
  for(let k=0;k<7;k++){
    const prox=ini+(1-.267)/7,subida=1-(k+1)/7,y1=-6.56*subida;
    const q=(i<4||i>n-5||abs(i-n*.51)<2),u=q?4:1;
    for(let l=0;l<u;l++){
      const m=mist(ini,prox,l/u),s=mist(ini,prox,(l+1)/u),j=mist(nivel,y1,l/u),h=mist(nivel,y1,(l+1)/u);
      F.cor(q?'bca892':k%2?'a98775':'907259').quad(p(a,m,j),p(a,m,h),p(b,m,h),p(b,m,j));
      F.cor(q?'e5cdaf':cores[k]).quad(p(a,m,h),p(a,s,h),p(b,s,h),p(b,m,h));
    }
    nivel=y1;ini=prox;
  }
 }
 for(let i=0;i<12;i++){
   const a=PI+TAU*(i-5.5)/18,h=10.5+6.7*sin(i*3.81)**2+(i===5||i===6?7.944:0);
   const [u,y,v]=p(a,.657,-2.8114);
   calice(F,u,y,v,1.56+.373*sin(i*2.72),h,a+.24,2.653*sin(i*4.71));
   for(let j=-1;j<=1;j++)calice(F,u+.931*j,y,v+1.049,.564,h*(.21+.123*cos(j*5+i*2.712)),a+.502*j,j*1.437);
 }
 for(const v of D){
   F.em(v*1.437,-6.558,0);
   F.cor(ferro).lofa([[-.117,.418],[.411,.334],[1.447,.096]],7);
   F.cor(v<0?aco:bronze).lofa([[1.248,.236],[1.496,.159],[1.907,.029]],6);
   F.sai();
 }
 calice(F,0,-6.543,0,.887,5.421,.726,.123);
 F.sai();
}
function localizarMae(cen){
 const b=cen.P.bacia,e=b.eixo;
 const d=b.cinco.X>0?-1:1,y=cen.nivel;
 let x,z,r=0;
 for(const dist of [42,47,54,61,69,79,92,105,124,143,162,181]){
   for(const m of [-42,-51,-57,-33,-68,-79,-87,-95,-29]){
     const q=folga(cen,d*dist,m)-4.178;
     if(q>r){x=d*dist;z=m;r=q}
   }
   if(r>24.927)break;
 }
 r=min(32.68,r);
 const [X,Z]=ponto(e,e.t,z,x);
 return {x:X,y,z:Z,t:e.t-.547*d,X:x,Z:z,r,d};
}
function bacia(cen,F){
 const b=cen.P.bacia,e=b.eixo;
 b.mae=localizarMae(cen);cen.sinais.mae=b.mae;
 const {X:x,Z:z,r,d,y}=b.mae;
 anfiteatro(F,x,z,y,r,-.547*d);
 const n=68;
 // Anéis em patamares. A cota da borda sobe onde o jogador não passa.
 const series=[ [r,y,marmore],[r+1.791,y,'c9bcaa'],[r+4.921,y,'bb896c'],[r+8.741,y,'cfa281'] ];
 for(let i=0;i<7;i++){
   const raio=r+16.211+34*i;
   series.push([raio,y+3.671*i,i%2?'b79d81':'b99975'],[raio+4.137,y+3.671*i+2.19,'946451'],
   [raio+9.244,y+3.671*i+3.628,'dfbc8c'],[raio+26.133,y+3.671*i+3.628,i%2?'ba9174':'c19879']);
 }
 let base;
 for(const [j,[R,H,c]] of series.entries()){
   const v=[];
   for(let i=0;i<n;i++){
     const a=TAU*i/n;
     const s=lim((R-r)/29,0,1);
     const rr=R+(6.617*sin(a*5)+4.033*sin(a*12)+1.162*cos(a*21))*s;
     const u=x+rr*sin(a-.547*d),l=z+rr*cos(a-.547*d);
     const f=folga(cen,u,l);
     const [tx,tz]=ponto(e,e.t,l,u);
     const margemSul=hypot(tx-b.descidaSul.x,tz-b.descidaSul.z)-53.842;
     const h=y+min(max(0,min(f-21,margemSul))*.64,max(0,H-y+1.781*sin(a*6.103)+.972*cos(a*3.156)))*s;
     v.push([u,h,l]);
   }
   if(base)for(let i=0;i<n;i++){
     const k=(i+1)%n;
     F.cor(c).quad(base[i],v[i],v[k],base[k]);
   }
   if(j>8&&j%3===1)for(let i=0;i<n;i++){
     const [u,h,l]=v[i];
     if(h<y+1.936||i%4===0||folga(cen,u,l)<18)continue;
     const a=TAU*i/n-.547*d;
     pedreira(F,u,h-.823,l,a,1.52+.471*cos(3.42*i+j));
     if(i%2===0)calice(F,u,h-1.724,l,1.453,7.227+4.17*cos(a*7+j),a-.522,3.552*sin(i*5));
   }
   base=v;
 }
 // Afloramentos em arcos interrompidos. O eixo de cada braço deixa o campo de luta livre.
 const usados=[];
 for(let an=0;an<4;an++){
   const n=19+an*14,R=r+2.846+[0,22,51,94][an];
   for(let i=0;i<n;i++){
     const a=TAU*(i+.46*sin(i*2.361))/n;
     const D=R+(an?sin(i*2.146)*3.19:0),u=x+D*sin(a),l=z+D*cos(a);
     const w=(an<2?1.63:2.192)+.643*(1+sin(i*4.517)),c=4.973*(.183+sin(i*2.741));
     const h=(an===3?23:15)+8.27*cos(i*2.98)+3.619*sin(i*3.268);
     if(folga(cen,u,l)<w+abs(c)+2.37||usados.some(q=>hypot(u-q.x,l-q.z)<q.w+w+1.178))continue;
     if(!an&&cos(a+.547*d)>.71)continue;
     usados.push({x:u,z:l,w});
     calice(F,u,y,l,w,h,a+1.39,c);
     pedreira(F,u,y-.234,l,a,.657+w*.107);
     for(let j=0;j<4;j++){
       const t=.773+j*1.934+i*2.783;
       calice(F,u+w*.771*sin(t),y,l+w*.736*cos(t),w*(.323+.073*j),h*(.124+.131*j+.082*sin(i*3.147)),a+t,-c*.482+sin(t)*1.734);
     }
   }
 }
 for(let i=0;i<29;i++){
   const t=i*TAU/29;
   const R=244+15*sin(i*4.297);
   const [u,v]=ponto(e,e.t,z+R*cos(t),x+R*sin(t));
   const margem=i%5===0?89:69;
   const raio=hypot(u-b.descidaSul.x,v-b.descidaSul.z)<margem?R+54:R;
   const [X,Z]=ponto(e,e.t,z+raio*cos(t),x+raio*sin(t));
   if(hypot(X-b.descidaSul.x,Z-b.descidaSul.z)<margem)continue;
   rocha(F,x+raio*sin(t),y-2.741,z+raio*cos(t),27+9*sin(i*2.714),23+8*cos(i*3.42),55+23*cos(i*2.561),i,'a77e6d','dac9aa',i%5===0);
 }
 cen.sinais.colunas=usados.length;
}
// Pássaros de cristal das placas. A Ave de Coro Vazio permanece no alto da Câmara Mãe.
function ave(F,vazia=false){
 const pluma=vazia?'d2dade':'293655',asa=vazia?'9bb3c8':'394679',bico=vazia?'bc8f62':'91c2bb';
 const r=vazia?.327:.239,h=vazia?1.426:.343;
 for(const l of D){
   F.cor(vazia?'f1c491':bico,0,vazia?.371:0).curva([[l*r*.46,.029,.081],[l*r*.461,h,.03]],vazia?.057:.028,5);
   for(const m of D)pau(F,bico,[l*r*.46,.028,.081],[l*r*.46+m*.067,.019,.296],vazia?.036:.019,5);
 }
 F.cor(pluma,.18,.123).curva([[0,h+.163,-.543],[0,h+.034,.094],[0,h+.206,.324]],[.032,r,.169],6);
 const topo=vazia?h+1.417:h+.4;
 F.cor(pluma).curva([[0,h+.12,.218],[0,mist(topo,h,.58),.416],[0,topo,.354]],[.175,.084,.156],7);
 volume(F,pluma,0,topo,.393,.195,.178,.241);
 for(const l of D){
   bloco(F,vazia?ferro:neve,l*.152,topo+.023,.476,.058,.059,.071,.171);
   for(let j=0;j<4;j++)F.cor(j%2?asa:pluma,.261,.096).curva([[l*r*.76,h+.105,.129],[l*(r+.033),h+.209-.058*j,-.166],[l*r*.503,h+.207-.061*j,-.992+.089*j]],[.129,.106,.015],5);
 }
 F.cor(bico).curva([[0,topo,.526],[0,topo-.036,.712],[0,topo-.082,vazia?1.143:.815]],[.087,.071,.017],5);
}
function mensageiro(cen,F,p){
 const origem=[2.866,2.64,-1.964],destino=[-3.851,2.64,-1.964];
 for(const q of [origem,destino]){
   bloco(F,ferro,q[0],1.248,q[2],.241,2.513,.224);
   laje(F,bronze,q[0],2.64,q[2],1.113,.763,.194);
   bloco(F,aco,q[0],2.233,q[2]+.138,.615,.672,.076);
   for(const v of D)bloco(F,madeira,q[0]+v*.099,2.29,q[2]+.189,.032,.311,.042);
 }
 const A=new Forma(83);ave(A);
 const m=movel(cen,p,origem,A,'Mensageiro Cristalino',-PI/2);
 const asas=D.map(l=>{
  const f=new Forma(129);
  for(let j=0;j<4;j++)f.cor(j%2?lapis:'334b71',.261,.145).curva([[0,0,.095-j*.079],[l*.572,.111,-.107-j*.084],[l*(1.155-.063*j),.25,-.41-j*.082]],[.082,.096,.01],5);
  const q=L.ancora(cen,f);m.add(q);q.position.set(.145*l,.487,.02);return q;
 });
 cen.movimentos.push(t=>{
   const v=t%8.6,b=v>=4.3,k=lim((v%4.3-.924)/2.385,0,1),u=b?1-k:k;
   const e=sin(k*PI),q=noLote(p,[mist(origem[0],destino[0],u),origem[1]+1.413*e,origem[2]]);
   m.position.set(...q);m.rotation.y=p.t+(b?1:-1)*PI/2;
   for(const [j,a] of asas.entries()){
     a.visible=e>.041;
     a.rotation.z=D[j]*(.146+.661*sin(t*12.129));a.scale.x=.241+.759*min(1,e*4);
   }
 });
}
function eco(cen,F,p){
 // Volta do abrigo à placa, continuando até a sineta por trás da coluna.
 const x=4.561,z=-2.976;
 F.em(7.432,0,1.543,0,PI);tenda(F,.673,2,casaca);F.sai();
 const via=[[7.432,-.388],[7.432,-2.687],[6.462,-3.126],[4.879,-3.163],[2.685,-3.002],[.238,-2.976],[.238,-.965]];
 const faixa=[[1.04,0],[1.14,-.54],[.354,-1.07],[0,-1.109],[0,-1.138],[-1.211,-1.019],[-1.156,0]];
 for(let i=1;i<via.length;i++){
   const corte=(l,u)=>[via[l][0]+u*faixa[l][0],.016,via[l][1]+u*faixa[l][1]];
   F.cor(i%2?'b19474':'ab8b70').quad(corte(i-1,-1),corte(i-1,1),corte(i,1),corte(i,-1));
 }
 const pedra=new Forma(81);soldado(pedra,0,0,0,'passo');
 const guarda=movel(cen,p,[x,.016,z],pedra,'Patrulha de Marco · vigia');
 const pernas=[];
 for(const d of D){
   const perna=new Forma(39);pau(perna,ferro,[0,.59,0],[0,.111,0],.126,6);
   bloco(perna,negro,0,.106,.093,.256,.212,.379);
   pernas.push(movel(cen,p,[x,.016,z],perna,'Passo apoiado'));
 }
 const A=new Forma(517);
 A.cor('bbe0dc').lofa([[.184,.431,.21],[.863,.348,.251],[1.347,.478,.292],[1.453,.207,.162]],9);
 volume(A,alva,0,1.711,0,.314,.378,.326);
 for(const v of D){
   A.cor(cal).curva([[v*.401,1.314,0],[v*.493,1.059,.129],[v*.425,.846,.16]],[.149,.134,.097],6);
   pau(A,cal,[v*.17,.432,0],[v*.17,.066,v*.131],.098,6);
 }
 const m=movel(cen,p,[x,.049,z],A,'Eco Ambulante · trilha exterior',-PI/2);
 const tempo={value:0};
 m.material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tempo},
  vertexShader:'varying vec3 N;uniform float tempo;void main(){N=normalMatrix*normal;vec3 p=position;p.z+=.033*sin(p.y*16.+tempo*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec3 N; uniform float tempo;void main(){float a=1.-abs(normalize(N).z);gl_FragColor=vec4(.67,.95,.98,(.096+.447*a)*(.72+.183*sin(tempo*3.72)));}'});
 m.castShadow=false;
 cen.movimentos.push(t=>{
   tempo.value=t;
   const trilha=(m,t,fantasma)=>{
     const fase=(t+10)%10;
     const r=fase>=5;
     const g=lim((fase%5-.244)/4.174,0,1);
     const u=r?g:1-g;
     const dx=1.36+5.308*u,dz=z+.081*sin(u*TAU);
     const yaw=r?PI/2:-PI/2;
     const f=sin(6*PI*g),q=.051*abs(f);
     m.position.set(...noLote(p,[dx,.016+q,dz+(fantasma?.674:-.221)]));m.rotation.y=p.t+yaw;
     if(fantasma){
       m.visible=g>.042&&g<.947;
     }else for(const [i,o] of pernas.entries()){
       const e=D[i];
       o.position.set(...noLote(p,[dx+.232*e*f,.017+max(0,e*f)*.129,dz-.221+e*.171]));
       o.rotation.y=m.rotation.y;
     }
   };
   trilha(guarda,t,false);trilha(m,t-.74,true);
 });
}
function escudoMarcha(cen,F,p){
 // O cavaleiro, à direita, guarda a corneta e mede o passo sobre o escudo do companheiro.
 const x=-5.58,z=1.364;
 F.em(x,0,z);
 soldado(F,-.68,0,.361,'campeao',1.05);soldado(F,1.127,.077,-.365,'cavaleiro',1.04);
 escudo(F,-.043,1.068,.659,1.106,vinho);
 F.cor(bronze,.313).curva([[1.556,1.393,.208],[1.624,1.014,.239],[1.796,.877,.372],[1.982,.931,.578]],[.046,.067,.118,.219],7);
 pau(F,linho,[1.556,1.365,.19],[1.114,1.44,.167],.054);
 F.sai();
 const A=new Forma(721);
 pau(A,casaca,[.02,0,0],[-.382,-.139,.099],.146,7);
 pau(A,bronze,[-.296,-.101,.079],[-.41,-.159,.113],.149,7);
 volume(A,pinho,-.521,-.184,.038,.166,.133,.124);
 const m=movel(cen,p,[x+.827,1.329,z+.941],A,'Cavaleiro · marca o passo');
 cen.movimentos.push(t=>{
   const f=t%1.364;
   const u=lim((f-.08)/.311,0,1)-lim((f-.502)/.467,0,1);
   m.rotation.z=-1.121*(1-u);m.rotation.x=-.14*(1-u);
   cen.sinais.passo={f,toque:u===1};
 });
}
function calibrar(cen,p,F){
 B.MARCOS.x23(cen,F,p);
 // A luva direita envolve a argola. A fita do marco permanece branca.
 soldado(F,.58,2.302,PI,'calibrador');
 const A=new Forma(56);
 aro(A,'dfb878',0,0,0,.518,.021,16,.428);
 const m=movel(cen,p,[p.sino.x,p.sino.y+.031,p.sino.z],A,'Ressonância da sineta');
 const lascas=[];
 for(let i=0;i<6;i++){
   const l=new Forma(i+801);
   calice(l,0,0,0,.18+.039*cos(i),.738+.341*sin(i*4.733),i,.137);
   const x=3.747+.428*i,z=.867+.442*sin(i*1.995);
   lascas.push(movel(cen,p,[x,0,z],l,'Lasca Cantante'));
 }
 cen.movimentos.push(t=>{
   const f=t%1.364;
   m.scale.setScalar(1+.024*sin(t*47.11)*(f>.391&&f<.823));
   for(const [j,q] of lascas.entries()){
    const k=(f-.732-.023*j);
    q.rotation.z=k<0?0:.038*Math.exp(-5*k)*sin(71*k);
   }
   cen.sinais.eco={batida:.391,retorno:.732,f,intervalo:.341};
 });
 escudoMarcha(cen,F,p);eco(cen,F,p);
}
// Abrigos curtos, sem casas de moradia. As placas ficam voltadas ao serviço de aferição.
function posto(F,p,j){
 const k=p.k;
 F.em(0,0,0,0,0,0,k);
 if(j%4===1)tenda(F,1,j,casaca);
 else{
   for(const v of D){
    for(const w of D)bloco(F,ferro,v*2.342,1.387,w*2.664,.182,2.793,.18);
    bloco(F,pinho,v*2.342,2.692,0,.239,.238,5.672);
    F.em(v*1.254,3.084,0,0,0,-.276*v);
    bloco(F,j%2?linho:'8b5c41',0,0,0,2.693,.167,6.02);
    for(const w of D)bloco(F,bronze,0,.058,w*2.47,2.568,.104,.199);
    F.sai();
   }
   pau(F,madeira,[0,3.317,-3.059],[0,3.317,3.069],.123,6);
   for(const l of D){
    const x=l*1.889;
    if(l>0){
      for(let i=0;i<4;i++)caixa(F,x,0,(i-1.5)*1.081,.612);
    }else{
      F.em(x,0,0,0,PI/2);mesa(F,3.691,.947,0,.916,pinho);
      ordem(F,-.953,.947,0);
      for(let i=0;i<3;i++)calice(F,.1+i*.431,.956,0,.153,.64+.212*sin(i*2.917),i,.056);
      F.sai();
    }
   }
   lampiao(F,2.097,2.311,2.664,.911);
 }
 F.sai();
}
function marcoIolan(F){
 F.em(-1.11,0,-.772);
 F.cor('aa886b').lofa([[-.051,2.184],[.41,2.07],[.72,1.817],[1.171,1.316],[5.641,1.179],[5.833,1.494],[6.16,1.497]],8);
 for(const r of [.481,1.081,5.327])aro(F,bronze,0,r,0,r<1?1.919:r<2?1.415:1.212,.102,8);
 calice(F,0,6.127,0,.861,3.281,.833,.912);
 for(let j=0;j<3;j++){
   F.em(0,2.016+j*1.247,1.157-j*.036);
   bloco(F,bronze,0,0,0,1.783,.979,.188);
   bloco(F,ferro,0,0,.107,1.677,.881,.084);
   for(let i=0;i<6;i++){
     const x=(i-2.5)*.234;
     pau(F,linho,[x-.084,-.216,.163],[x+.084,.215,.163],.029,4);
     pau(F,linho,[x-.071,.15,.161],[x+.058,.043*cos(i*3+2*j),.161],.032,4);
   }
   F.sai();
 }
 F.sai();
 mesaRegistro(F,3.271,.291);
 soldado(F,2.874,-.792,0,'cartografo',.968);
}
function mesaRegistro(F,x,z){
 F.em(x,0,z);mesa(F,3.148,1.106,0,1.143,madeira);
 ordem(F,.235,1.106,0,.327,.91);
 lampiao(F,1.183,1.537,0,.944);
 for(const v of D)calice(F,-.981+v*.158,1.108,0,.117,.421+v*.094,.263,v*.08);
 F.sai();
}
function camara(cen,p,F){
 if(p.k==='iolan')return marcoIolan(F);
 if(p.k==='sineta')return calibrar(cen,p,F);
 if(p.k==='cinco'){
    for(const l of D){
      F.em(l*6.057,0,-.629,0,-.191*l);tenda(F,.838,l+2,l<0?casaca:linho);F.sai();
    }
    mensageiro(cen,F,p);
    soldado(F,-.922,1.579,.573,'cartografo');
    soldado(F,.894,1.742,-.583,'sinaleiro');
    return;
 }
 if(p.k==='surdo'){
   // A parede opaca é duplicada sob a cornija. Faixa de areia sob os vãos.
   blocoEntre(F,alva,0,-1.29,12,6,-.071,3.871);
   bloco(F,'c6a175',0,.041,2.172,12.591,.228,1.346);
   bloco(F,linho,0,3.976,-1.273,12.786,.428,6.912);
   for(const j of D){
     bloco(F,cal,j*3.531,1.927,1.81,4.841,3.826,.453);
     bloco(F,ferro,j*.507,1.462,1.823,.946,2.861,.33);
     janela(F,j*3.605,2.089,2.016,1.15,.763,luz);
     for(const x of [1.249,5.697])bloco(F,pinho,j*x,1.969,1.968,.328,3.782,.534);
   }
   return;
 }
 if(p.k==='sul'){
   partidaSul(cen,p,F);
   for(const v of D)for(let i=0;i<3;i++)calice(F,v*(4+i*1.818),-.084,.947-i*1.714,1.291,8.242+3.168*sin(i*3.73),.023,-v*(i===1?3.591:.711));
   for(const v of D){
     soldado(F,v*3.143,3.16,-v*.568);
     pau(F,ferro,[v*2.499,-.12,1.125],[v*2.499,2.53,1.125],.116);
     F.em(v*2.488,2.267,1.127);
     F.cor(neve).chapa([[0,0],[v*1.079,-.147],[v*.911,-.421],[0,-.264]],.041);F.sai();
   }
   return;
 }
 if(['prata','registro','coleta','relogio'].includes(p.k)){
   mesaRegistro(F,0,.26);
   soldado(F,-.719,-.871,.334,'cartografo',.94);
 }else if(p.k==='bastoes'||p.k==='vigias'){
   for(const v of D){
      const x=v*1.123;
      calice(F,x,0,-.517,.771,2.563,.54,v*.41);
      tora(F,v<0?aco:bronze,x,.017,.629,.093,2.39);
      lampiao(F,x,2.705,.629,.815,sinal);
   }
 }else for(let j=-1;j<=1;j++)calice(F,j*1.432,-.031,-.201,.952,4.294-abs(j)*1.672,1.713*j,.263*j);
}
function trilha(cen,c,i,F,pt,w,ini,fim){
 if(i===0)bracos(cen,c,i,F,w,ini,fim);
 // O perfil inclinado marca ambos os lados da travessia.
 for(const v of D){
   const b=.256*(fim-ini)+ini;
   if(i===0||i===5){
     const [x,y,z]=pt(v*(w+1.986),b);
     F.em(x,0,z,0,yaw(c));
     F.cor('bf9878').lofa([[cen.nivel-.181,2.678,3.17],[y-.891,1.782,2.862],[y-.19,1.377,2.192]],8);
     calice(F,0,y-.28,0,.981,5.668+3.431*(i>0),.133,v*.629);
     F.sai();
   }
 }
}
// Cota comum entre o último degrau, a laje do exterior e a base do Coro.
// A abertura continua livre até a rocha da Câmara Mãe, ao norte do flanco sul.
const pedraFria=['32354c','403e5a','534e68','71677b','536386','978591'];
// A galeria desvia para a direita na rocha depois da laje inferior.
function voltaDaCripta(F,b){
 const arcos=[[0,6.397,0,4.566],[0,8.668,0,3.773],[-.242,10.167,-.275,3.323],[-1.247,12.131,-.745,2.961],[-3.214,13.451,-1.164,2.763],[-5.067,13.934,-1.547,2.694],[-7.357,13.936,-PI*.5,2.67],[-10.143,13.936,-PI*.5,2.642]];
 const perfil=[[-1,0],[1,0],[1.134,1.121],[1.013,1.829],[1.083,2.112],[1.164,3.86],[.916,4.866],[.944,5.32],[.518,5.783],[.117,6.593],[-.645,5.979],[-.937,5.41],[-1.27,3.611],[-1.111,2.634],[-1.25,1.87],[-1.126,1.096]];
 const cores=['75647b','8c7f87','ab9698','dfbba7','938698','766377','afa0a2','89798c','706879','675a77','9b89a0','8c8196','aea1a7','76667d','928191','685c73'];
 let antes;
 for(const [i,[x,z,t,r]] of arcos.entries()){
   const fatia=perfil.map(([w,h],j)=>{
     const l=r*w;
     return [x+cos(t)*l,h+(h?.163*sin(i*1.771+j*.481):0),z-sin(t)*l];
   });
   if(antes)for(let j=0;j<perfil.length;j++){
     const l=(j+1)%perfil.length;
     F.cor(i>5?'211e34':i>3?'39354c':cores[j],.041,.036)
      .quad(antes[j],fatia[j],fatia[l],antes[l]);
     if(j===3||j===12)F.cor('cc93bd',.21,.143,17).curva([antes[j],fatia[j]],.076,5);
   }
   antes=fatia;
 }
 for(let i=1;i<antes.length-1;i++)F.cor('161326').tri(antes[0],antes[i+1],antes[i]);
 blocoEntre(F,'655668',-1.862,12.263,16.717,11.737,b-.16,-.147);
 for(let i=0;i<6;i++){
    const x=-10.64+3.862*i;
    F.em(x,0,21.104+.343*sin(i*1.866));
    F.cor(i%2?'b49679':'a77d66').lofa([[b-.349,4.648,3.833],[3.471,3.127,1.796],[7.687+.936*cos(i*1.42),2.956,2.027]],8);
    F.sai();
 }
 // O banco de calcário une os ombros da curva.
 F.em(-1.516,0,13.723);
 F.cor('966e5b').lofa([[6.934,11.623,9.021],[7.766,11.793,8.73],[9.487,8.741,6.361]],9);
 F.cor('b78e77').lofa([[8.617,10.451,7.693],[9.244,10.284,7.274],[10.113,7.614,5.533]],9);
 F.sai();
}
// O mesmo corte no alto da bacia, invertido para o sentido da descida.
function partidaSul(cen,p,F){
 const q=cen.P.bacia.descidaSul;
 F.em(0,-3.6,-p.d*.5-6.702,0,PI);
 B.MARCOS.x23(cen,F,q);
 const b=cen.nivel-q.y;
 blocoEntre(F,'85798a',0,-.1525,20.71,13.099,b-.084,-.138);
 voltaDaCripta(F,b);
 for(const v of D)for(let j=0;j<7;j++){
   if(v<0&&j===6)continue;
   F.em(9.617*v,0,-4.949+2.926*j);
   const h=5.532+1.548*sin(j*1.563)+.491*v;
   F.cor(j%2?'b48f79':'bfab96',.079,.068).lofa([[b-.316,5.617,2.764],[2.461,4.017,2.174],[h,2.372,1.749]],7);
   F.sai();
 }

 cen.sinais.sul={cotaAlta:q.y+3.6,cotaBaixa:q.y,pe:noLote(q,[0,0,q.pe.z]),alto:noLote(q,[0,3.6,q.alto.z])};
 F.sai();
}
function sinaisFenda(cen,p,F){
 const l=cen.nivel-p.y;
 B.MARCOS.x23(cen,F,p);
 // Apoio interno sob as 17 lajes, acabado 13,8 cm abaixo do primeiro piso.
 blocoEntre(F,pedraFria[0],0,-.1525,20.71,13.099,l-.084,-.138);
 const W=p.pe.z,T=p.alto.z;
 const z=p.d*.5+p.recuo+.382;
 const corpo=(z,w,y)=>[[-w,l-.213,z],[w,l-.213,z],[w,y,z],[-w,y,z]];
 F.cor('797584').pele([corpo(W,4.613,p.pe.y),corpo(W+.572,3.638,-.016),corpo(z,1.267,-.031)]);
 // Saia pela linha externa N[11] da oficina. Uma região funda de cada crista
 // corresponde à fundação e ao maciço que abraça o perfil até a caverna.
 const zeta=[6.397,5.643,4.891,4.367,3.537,2.498,1.91,1.209,.657,-.227,-1.099,-1.703,-2.264,-3.174,-4.147,-4.969,-5.524,-6.702];
 const alturas=[[6.77,7.34,8.38,8.674,9.53,9.22,9.861,10.396,9.936,9.497,9.468,9.123,8.477,8.23,7.982,7.425,6.933,6.031],
 [5.51,6.19,6.94,7.15,8.685,8.902,9.82,9.828,10.319,9.504,10.16,10.294,9.944,9.279,9.187,8.729,8.406,7.755]];
 const rocha=[.21,-.09,.044,.194,-.017,-.087,.131,-.042,.32];
 for(const [j,v] of D.entries()){
   const cortes=zeta.map((z,i)=>{
     const h=alturas[j][i],d=rocha[(1+j+5*i)%9],x=9.62+2.02*rocha[(3*j+2*i)%9]-2.033;
     const k=sin(i*.791+j*1.481),m=cos(i*.523);
     return [[v*(x-.241),h-.684,z],[v*(x+.618),h+.647,z],[v*(11.941+k),h+1.489+.742*k,z],[v*(16.314+1.49*m),h+3.34+1.2*m,z],[v*19.4,h+2.8+m,z],[v*19.408,l-.144,z],[v*(x-.223),l-.144,z]];
   });
   F.pele(v===1?cortes:cortes.reverse(),{cores:(i,k)=>[pedraFria[[3,4,3,2,1,1,0][k]],0,.049]});
   for(let i=0;i<4;i++){
     F.em(v*(6.86+3.15*i),0,7.381+.271*sin(i));
     const h=5.32+i*1.417;
     F.cor('585365').lofa([[l-.154,3.092,1.442],[2.316,2.787,1.197],[h*.71,2.313,1.14],[h,1.676,.894]],7);
     F.cor('918492').lofa([[h*.421,2.791,1.27],[h*.446,2.693,1.231]],7);
     F.sai();
   }
 }
 for(const [i,a] of p.veios.entries()){
   const A=new Forma(i+114);
   volume(A,'84deec',0,0,0,.094,.124,.099,1.246);
   const m=movel(cen,p,[a.x,a.y,a.z],A,'Veio da fenda '+i);
   cen.movimentos.push(t=>m.scale.setScalar(.392+.739*max(0,cos(.997*t+.29*i))**4));
 }
 // A cota 3,6 de saída segue no patamar, a soleira é o corte final do próprio lote.
 blocoEntre(F,'d6c19f',0,T-24.253,54.233,48.506,l-.093,3.6);
 for(const v of D){
   blocoEntre(F,'8c7982',v*7.434,T+.246,5.837,.506,l-.173,3.45);
   for(let i=0;i<3;i++)calice(F,v*(8.476+3.458*i),3.536,T-2.158-i*4.166,1.831+i*.426,8.335+5.467*i,.135,-v*1.727);
 }
 // Diâmetro visto pela fenda. A pedra de trás se ergue em três fileiras.
 for(let j=0;j<4;j++){
   const R=8.682+j*2.636;
   for(let i=0;i<23;i++){
     const t=PI+(i-11)*.125;
     F.em(R*sin(t),3.6,-27.688+R*cos(t),0,t);
     blocoEntre(F,j%2?'c4ac8f':'d5c5aa',0,0,R*.131,2.719,-.158,.694+j*1.238+.018*(i%2));
     F.sai();
   }
 }
 const penacho=[-.227,11.693,-24.342];
 const [x,y,v]=penacho;
 calice(F,x,3.591,v,1.837,y-3.591,.272,0,true);
 F.em(...penacho,0,.429,0,1.236);ave(F,true);F.sai();
 for(const l of D){
   for(let j=0;j<3;j++){
     calice(F,x+l*(.838+j*.658),3.534,v+.152-j*.629,.916-.145*j,5.116-j*1.174,.4,l*.672);
   }
 }
 for(const l of D)for(let i=0;i<4;i++){
   const z=-32.714-i*2.67;
   calice(F,l*(3.295+i*2.242),3.578,z,1.391+i*.237,11.383+3.278*sin(1.321*i),i,l*2.541);
 }
 cen.sinais.ave={pouso:penacho,local:noLote(p,penacho),inclinacao:.429};
}
// Câmaras baixas de pedra fraturada. O recorte das paredes acompanha o da câmera do jogo.
function estrato(F,x,y,z,w,H,t,frio,raras=false){
 F.em(x,y,z,0,t);
 const n=ceil(w/2.23),k0=sin(x*.513+z*.461);
 const seco=['58546d','847585','998b93','ccadac','a1929a','877690','6a6582','7f748f','685c74'];
 const cortes=[[0,0],[.12,.418],[.209,1.49],[.284,.58],[.323,.035],[.521,1.671],[.711,.546],[.812,-.521],[.896,-.882],[1,-1.04]];
 let a;
 for(let i=0;i<=n;i++){
   const l=w*(i/n-.5),q=sin(l*.782+k0*7.961);
   const b=cortes.map(([f,r],j)=>[l,H*f+(j===0||j===9?0:sin(q*1.612+j*.322)*.489),r+.716*q+.362*cos(i*.413+j*1.271)]);
   if(a)for(let j=0;j<b.length-1;j++){
     const cor=seco[j];
     F.cor(cor,.083,.039).tri(a[j],a[j+1],b[j+1]);F.cor(cor,.084,.062).tri(a[j],b[j+1],b[j]);
     if(j===2&&!raras){
       const beira=(p,q)=>[mist(p[0],q[0],.79),mist(p[1],q[1],.79),mist(p[2],q[2],.79)-.037];
       F.cor('c1a7de',.181,.137,17).curva([beira(a[j],a[j+1]),beira(b[j],b[j+1])],.068,5);
     }
     if(j===3||j===6){
       const v=(q,k)=>[q[0],q[1],q[2]-k];
       F.cor(j===3?'dec2b7':'b2a3bd',.131,.186).quad(v(a[j],.082),v(a[j+1],.088),v(b[j+1],.088),v(b[j],.082));
     }
   }
   a=b;
 }
 // Dos estratos contínuos brotam pontas. Uma linha de mineral une as bases.
 if(w>6){
   for(let i=0;i<max(1,floor(w/5));i++){
     const x=w*((i+.613)/max(1,floor(w/5))-.5)*.87,f=sin(i*2.17+k0*11.413);
     const h=(frio?.264:.365)*H;
     calice(F,x,-.021,-.816,1.374,h+f*1.452,.722,f*1.37,false,true);
     for(const v of D)calice(F,x+.85*v,-.133,-1.518,.686,h*(.41-.165*v)+f*.43,.317,v*.943,false,true);
   }
 }
 F.sai();
}
function bocaGruta(cen,v,F,s){
 if(v.k||v.modelo||v.w<.737)return;
 const fundo=s.tipo==='arena';

 const H=(fundo?12.062:15.318)-s.y*.316;
 const d=fundo?7.312:5.839;
 // O talude, as lascas inclinadas e o rodapé só entram em trechos livres.
 const [x,z]=ponto(v,v.t,d+.249);
 const teste={x,z,w:v.w+2.43,d:8.962,r:hypot(v.w+2.43,8.962)*.5,t:v.t};
 if(!livre(cen.P,teste,.588))return;
 F.em(v.x,v.y,v.z,0,v.t);
 blocoEntre(F,'696074',0,d+.311,v.w+.682,8.476,cen.nivel-s.y-.128,-.291);
 estrato(F,0,-.342,d,v.w+.316,H,0,true,fundo);
 F.em(0,0,d+2.614);
 blocoEntre(F,'353349',0,0,v.w+.293,2.275,-1.164,19.74-s.y);
 F.sai().sai();
}
function gruta(cen,F,pt,i,c,w,ini,fim){
 for(const l of D){
   const p=pt(l*(w+6.87),(ini+fim)/2),dist=fim-ini;
   const baixo=min(c.ya,c.yb)-.53-.046*i-.01*l;
   F.em(p[0],0,p[2],0,yaw(c)+l*PI/2);
   blocoEntre(F,'353247',0,1.821,dist+3.876,2.972,cen.nivel-.25,21.143+i*.049+l*.017);
   blocoEntre(F,'4e465a',0,-.516,dist+2.37,7.16,cen.nivel-.171,baixo);
   estrato(F,0,baixo,0,dist+1.174,17.171-baixo,0,false);
   F.sai();
 }
 // O teto aproveita fraturas naturais transversais. Não há vigas ou cabeamento.
 for(let j=0;j<3;j++){
   const d=mist(ini,fim,.156+.337*j),[x,y,z]=pt(0,d);
   F.em(x,y,z,0,yaw(c));
   for(const l of D){
     F.em(l*(w+4.056),0,0);
     F.cor(j===1?'ad9395':'b8a399',.137,.193).lofa([[-2.338,2.128,1.576],[1.73,1.803,1.418],[3.78,1.673,1.827],[4.262,1.573,1.873],[7.681,1.13,1.33,-l*1.513,0],[9.195,2.183,1.957,-l*2.984,0],[9.576,1.81,1.865,-l*3.623,0],[11.289,2.562,2.491,-l*4.219,0],[20.381-y,3.731,3.217,-l*5.542,0]],7,{t1:0});
     F.cor('e0d2c7',.12,.21).lofa([[3.41,1.76,1.913],[3.767,1.71,1.886],[4.13,1.634,1.921]],7);
     F.cor('8c7690',.061,.142).lofa([[8.79,2.022,1.892,-l*2.813,0],[9.569,2.497,2.128,-l*3.126,0],[11.281,2.293,2.448,-l*4.188,0]],7);
     F.cor('657599',.184,.23,17).curva([[-l*1.428,3.81,.442],[-l*1.916,5.784,.548],[-l*2.557,7.379,.461],[-l*3.873,8.739,.194],[-l*4.794,9.881,.193]],[.058,.127,.144,.097,.032],5);
     F.sai();
   }
   F.sai();
 }
}
function cripta(cen,p,F){
 if(p.k==='fenda')return sinaisFenda(cen,p,F);
 const x=p.w*.5,d=p.d*.5;
 if(p.k==='auditor'){
   for(const v of D){
     soldado(F,3.832*v,.186,-v*.553,'vigia',1.051);
     calice(F,v*5.911,0,-1.858,.976,5.372,.412,-v*.694,false,true);
   }
   soldado(F,0,.366,0,'cartografo',1.17);
 }else{
   if(p.k==='voz')orgao(cen,p,F);
   else for(let i=0;i<3;i++)calice(F,(i-1)*1.206,-.097,-.112,.751,2.376+.564*sin(2.72*i+p.id),.147,(i-1)*.39,false,true);
 }
 const H=19.57-p.y;
 estrato(F,0,-.526,-d-.917,p.w+2.047,H,PI,false);
 if(p.k==='voz'||p.k==='auditor')for(const v of D){
   const lado=p.k==='voz'?1.783:1.228;
   F.em((x-.075)*v,0,-d+1.96,0,v*PI*.5);
   F.cor('807489',.14,.127).lofa([[cen.nivel-p.y-.178,4.526,2.375],[.417,4.735,1.746],[H*.314,4.72,1.613],[H*.489,5.786,1.254],[H*.74,5.133,2.479],[H+1.057,5.977,3.484]],8,{t1:0});
   F.sai();
   estrato(F,v*(x+lado),-.433,-d+2.237,8.147,H+.66,v*PI*.5,true,true);
 }
}
function orgao(cen,p,F){
 // Tubos lascados dos dois lados da fratura e um leito comum estriado.
 const notas=[[-7.06,-1.57,6.928,1.161,-.928],[-5.619,-1.34,10.621,1.458,-1.547],[-4.231,.112,8.388,.901,-.899],[-3.21,-.964,7.892,1.009,-.561],[-2.08,.539,5.41,.752,-.346],[-.588,-1.51,4.312,.867,.381],[.718,-.616,4.782,.578,-.462],[1.95,-1.221,6.052,.946,.484],[3.225,-1.594,8.196,1.166,1.073],[4.756,-1.618,9.64,1.127,1.541],[6.248,-1.383,8.753,1.012,1.66],[6.755,.462,4.141,.842,1.852]];
 for(const [i,[x,z,h,r,v]] of notas.entries()){
   calice(F,x,-.263,z,r,h,.23*sin(i*6.134),v,false,true,true);
   for(let j=0;j<2;j++)calice(F,x+.643*j-.42,-.157,z+r+.53,.633-j*.146,h*(.276+.123*sin(i*4.114+j)+.179*j),.812*j,v*(1.293-j*.741),false,false,true);
 }
 for(let j=0;j<13;j++){
   const x=1.312*(j-6),z=.271+1.546*sin(j*2.371),h=.46+abs(x)*.34+.47*cos(j*.967);
   F.em(x,0,z,0,sin(j*.794)*.328);
   F.cor(j%2?'bca49e':'898190',.14,.18).lofa([[-.714,1.661,2.871],[.146,1.41,2.211],[h,1.176,1.732],[h+.184,.763,1.203]],7);
   F.cor('c1a8bb',.18,.12,17).curva([[-1.249,h*.282,1.137],[-.413,h*.317,2.064],[.196,h*.441,1.959],[.414,h*.73,1.893],[1.207,h*.822,1.044]],[.033,.097,.082,.12,.037],5);
   F.sai();
 }
 cen.movimentos.push(t=>{cen.sinais.voz={batida:.391,retorno:.732,f:t%1.364,tubos:notas.length}});
}
function caverna(cen,F){
 const b=cen.P.bacia,e=b.eixo,f=b.fenda,H=cen.nivel,R=312;
 F.em(f.X,f.y,f.Z,0,f.t-e.t);
 blocoEntre(F,'292842',0,0,765,700,H-2.482,H);
 // O rasgo acima dos degraus deixa o céu somente no fundo.
 bloco(F,'252139',0,21.716,R*.5+5.39,2*R,5.273,R);
 for(const v of D){
   // A linha do maciço se afasta da fenda, abrindo a curva das salas laterais.
   const arcos=[[9.224,-.092],[23,-.092],[61,-38.092],[271,-38.092],[271,271],[0,271]];
   for(let i=1;i<arcos.length;i++){
     const [x,z]=arcos[i-1],[X,Z]=arcos[i];
     const q=[[x*v,H-.29,z],[X*v,H-.29,Z],[X*v,23.24,Z],[x*v,23.24,z]];
     F.cor('524461').quad(...(v>0?q:q.reverse()));
   }
   blocoEntre(F,'413a52',v*152.137,-18.137,266,49.52,19.024,22.715);
   estrato(F,17.719*v,H,.249,16.64,35.211,PI,true);
 }
 // Leito fraturado da boca, contínuo com os dois ombros.
 for(const v of D){
   const plano=[];
   for(let i=0;i<=13;i++){
     const x=v*i*1.782,d=5.721+.713*sin(i*3.672),y=13.464-min(4.8,i*.754)+.638*sin(i*2.146);
     plano.push([[x,y-.112,d-2.283],[x,y,d+.201],[x,y+.939,d+1.26],[x,y+1.279,d+1.027],[x,y+3.317,d+2.716],[x,22.441,d+3.589],[x,22.433,d-2.446]]);
   }
   F.pele(v===1?plano:plano.reverse(),{cores:(i,k)=>[['655674','96899c','d2b9b9','9b8192','706278','675470','493e55'][k],.07,.153]});
 }
 // Fundo exterior de pedra clara. As encostas fecham a vista lateral no recorte.
 for(let j=0;j<12;j++){
   const x=(j-5.5)*11.472;
   rocha(F,x,H-.331,-60.981+3.873*cos(j),9.731,11.618,29.52+9.219*sin(j*4.238),j,'95684e','c89161',true);
 }
 F.sai();
 for(const s of cen.P.salas){
   const [x,z]=noMonte(e,s.cx,s.cz),h=s.tipo==='arena'?17.316:15.628;
   // Fraturas no teto. Apenas a câmara de chegada recebe o rasgo claro vindo de fora.
   const n=s.tipo==='arena'?24:15;
   for(let j=0;j<n;j++){
      const a=j*TAU/n,t=a+e.t;
      if(!s.id&&cos(t-f.t)<-.134)continue;
      const r=s.R*.841+2.228*sin(j*1.725);
      F.em(x+r*sin(a),0,z+r*cos(a),0,a);
      const y=h+1.474*sin(j*3.771)-1.796;
      F.cor(j%2?'67566f':'574f68',.07,.086).lofa([[y,3.041,2.614],[y+1.157,4.891,4.139],[h+2.1,4.671,3.721],[21.24,4.491,5.187]],7,{t1:0});
      F.cor(j%2?'ab8e92':'9b8694',.15,.135).lofa([[y-.132,2.941,2.56],[y+.618,4.237,3.64],[y+.928,4.579,3.84]],7);
      F.sai();
   }
   for(let i=0;i<24;i++){
     const a=TAU*i/24,t=a+e.t;
     if(!s.id&&cos(t-f.t)<-.212)continue;
     // Anel cego bem fora da pista; o piso cobre a base em cada entroncamento.
     const d=s.R+14.672,u=x+d*sin(a),l=z+d*cos(a);
     if(folga(cen,u,l)<7.183)continue;
     F.em(u,0,l,0,a);
     F.cor('716478',.183,.171).lofa([[H-.183,6.513,5.369],[5.256,4.832,5.179],[8.162,4.247,4.452],[9.537,5.33,5.416],[13.773,4.916,5.662],[15.647,6.123,6.985,0,-1.873],[21.56,6.623,7.675,0,-4.772]],8,{t1:0});
     F.sai();
   }
 }
}
const horas=[
 ['284664','87b6c4','efb68e','9fb9c9','ffddaf','d3ecff','98a9c9','32617e',3.617,1.058,.00693],
 ['345264','85b1c0','fdcaaa','c3b3b1','ffdaae','e6f6ff','bba598','264068',3.365,1.031,.00681],
 ['2c4167','578c9d','f0c798','756b8f','ebdfeb','eddde5','9e95a6','11203a',3.317,1.112,.00992]
];
const pisos=['747f92','b69d85','85869b'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 if(p.k!=='fenda')plataforma(cen,p,F);
 if(cen.P.andar===0)frente(cen,p,F);
 else if(cen.P.andar===1)camara(cen,p,F);
 else cripta(cen,p,F);
 F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.bacia.salas[s.id],pad=s.tipo==='santuario'?4:[5,4,0][a];
 apoio(cen,s,F);
 if(s.saida)pisoDaEscada(cen,s,K,pad,a?pisos[a]:'997c65',ferro,pedra);
 else L.esplanada(cen,s,K,s.tipo==='santuario'?'374357':!a&&s.id?'9b8171':pisos[a],pad,a===2?'344c59':basalto,a===2?'536276':'69728a',pad);
 for(const v of u.pain)recorte(cen,s,F,v,()=>{
   peitoril(cen,s,F,v);
   if(a===2)bocaGruta(cen,v,F,s);
   if(v.modelo)marco(cen,v.banca,F);
   if(v.k)marco(cen,v.lote,F);
 });
 if(u.porta)marco(cen,u.porta,F);
 if(s.tipo==='santuario')for(const r of [2.161,4.712,7.64])aro(F,a===2?'83e9ea':sinal,s.cx,s.y+.009,s.cz,r,.032,52,.637);
 mobilia(cen,s,F);
}
B.CENARIOS.x23=class SoproInvernal extends B.CENARIOS.x23{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;
   this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:1.063,
     dir:[-c.dz*.633-c.dx*.23,1.04,c.dx*.633-c.dz*.23],lua:[sin(t+.713),a?.31:.263,cos(t+.713)],tamLua:.079,sol:a<2,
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
   if(!this.P.andar){terreno(this,F);fortaleza(this,F);povoar(this,F);}
   else if(this.P.andar===1){bacia(this,F);povoar(this,F);}
   else caverna(this,F);
   F.sai();
   this.serra=L.ancora(this,F);
   if(this.P.andar){
     iridescente(this.materialFundo,'cristal-'+this.P.andar,this.P.andar===2);
     for(const q of this.salas)iridescente(q.solido,'corte-cristal-'+this.P.andar,this.P.andar===2);
   }this.serra.name='Sopro Invernal e Vaurin';this.serra.castShadow=false;

 }
};
})(window.BT,window.THREE);
