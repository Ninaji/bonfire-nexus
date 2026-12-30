// Sopro Invernal e os Ecos de Vaurin · O eco chega antes · PROPOSTA do Bonfire.
// Forma posicionada pela cena. Encaixes em metros locais, fachada +Z e rua Y0.
(function(B){
'use strict';
const {PI,sin,cos,tan,hypot}=Math,par=[-1,1],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const abismo='131e35',aço='36465e',lousa='505e77',pedra='697693',granito='909cb2',
  prata='b8d9e6',neve='e1f2ff',gelo='94d6ef',azul='2964a0',lapis='1d4178',cobre='b57545',
  bronze='91533a',ouro='edb266',linho='ffedd3',ambar='ffb450',carvalho='654132',
  ada=[aço,.63],metal=['7498b0',.62],latão=[cobre,.52],quente=[ambar,.09,1.31],
  luz=['82edff',.09,.54],nucleo=['f6fcff',.13,.74];
const ponto=(x,y,z)=>({x,y,z});
const quadrado=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const circulo=(x,y,r,n=8,t=PI/n)=>seq(n,i=>[x+r*cos(2*i*PI/n+t),y+r*sin(2*i*PI/n+t)]);
const losango=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const aponta=(x,y,w,h,b=h*.24)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h-b],[x,y+h],[x-w/2,y+h-b]];
function pinta(F,c){if(Array.isArray(c))F.cor(...c);else F.cor(c);}
function orienta(A){
  const s=A.reduce((a,[x,y],i)=>{const [u,v]=A[(i+1)%A.length];return a+x*v-y*u;},0);
  return s<0?A.slice().reverse():A;
}
function liga(F,P,Q,omite=[]){
  for(let i=0;i<P.length;i++)if(!omite.includes(i)){const j=(i+1)%P.length;F.quad(P[i],P[j],Q[j],Q[i]);}
}
// Relevos aderem somente pelo perímetro. A parede continua como fundo.
function chapa(F,c,A,z,d,tras=false,omite=[]){
  A=orienta(A);pinta(F,c);
  const P=A.map(a=>[...a,z]),Q=A.map(a=>[...a,z+d]);
  liga(F,P,Q,omite);
  if(A.length===4){F.quad(...Q);if(tras)F.quad(...P.reverse());}
  else{
    const T=THREE;
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(A.map(a=>new T.Vector2(...a)),[])){
      F.tri(Q[i],Q[j],Q[k]);if(tras)F.tri(P[i],P[k],P[j]);
    }
  }
}
function barra(F,c,x,y,w,h,z,d,tras=false,omite=[]){chapa(F,c,quadrado(x,y,w,h),z,d,tras,omite);}
function rebite(F,x,y,z,r=.08,c=ouro,d=.05){chapa(F,[c,.68],circulo(x,y,r,6),z,d);}
function calota(F,A,inverte=false){
  if(inverte)A=A.slice().reverse();
  for(let i=1;i<A.length-1;i++)F.tri(A[0],A[i],A[i+1]);
}
// Perfil de torno em Y. Cada par [altura, apótema] define uma fiada ou virola.
// As tampas que encostam em outros corpos ficam abertas por construção.
function torno(F,n,R,topo=true,base=false){
  const sec=([y,r])=>seq(n,i=>{
    const a=(2*i+1)*PI/n;return [r*sin(a)/cos(PI/n),y,r*cos(a)/cos(PI/n)];
  });
  let P=sec(R[0]);
  if(base){pinta(F,R[1][2]);calota(F,P,true);}
  for(let j=1;j<R.length;j++){
    const Q=sec(R[j]);pinta(F,R[j][2]);liga(F,P,Q);P=Q;
  }
  if(topo)calota(F,P);
}
function mesa(F,x,z,R,topo=true,base=false){
  const sec=([y,w,d,t])=>[[t-w/2,d/2],[w/2-t,d/2],[w/2,d/2-t],[w/2,t-d/2],
    [w/2-t,-d/2],[t-w/2,-d/2],[-w/2,t-d/2],[-w/2,d/2-t]].map(([u,v])=>[x+u,y,z+v]);
  let P=sec(R[0]);
  if(base){pinta(F,R[1][4]);calota(F,P,true);}
  for(let j=1;j<R.length;j++){const Q=sec(R[j]);pinta(F,R[j][4]);liga(F,P,Q);P=Q;}
  if(topo)calota(F,P);
}
// Degraus saem da parede. A primeira face desce até a fundação.
function degraus(F,z,w,y,n,p){
  const marca=(u,v)=>[[-w/2,v,u],[w/2,v,u]];
  let [a,b]=marca(z+n*p,-.12);
  for(let i=0;i<n;i++){
    const [c,d]=marca(z+(n-i)*p,(i+1)*y),[e,f]=marca(z+(n-i-1)*p,(i+1)*y);
    F.cor(i%2?pedra:lousa);F.quad(a,b,d,c);F.cor(granito);F.quad(c,d,f,e);
    F.cor(pedra);const [g,h]=marca(z+(n-i-1)*p,-.12),[j,k]=marca(z+(n-i)*p,-.12);
    F.quad(j,c,e,g);F.quad(k,h,f,d);a=e;b=f;
  }
}

// Tubo de seção octogonal e aros de ferro por revolução.
function aro(F,n,R){
  const sec=([y,r])=>seq(n,i=>{const a=PI*(2*i+1)/n;return [r*sin(a)/cos(PI/n),y,r*cos(a)/cos(PI/n)];});
  let P=sec(R.at(-1));
  for(const q of R){const Q=sec(q);pinta(F,q[2]);liga(F,P,Q);P=Q;}
}
function moeda(F,x,y,z,n,R){
  F.em(x,y,z,PI/2);torno(F,n,R);F.sai();
}
function faca(F,c,P,z,d,proj){
  P=orienta(P);const A=P.map(q=>[...q,z]),Q=P.map(q=>[...q,z+d]);pinta(F,c);liga(F,A,Q);
  for(let i=0;i<Q.length;i++){
    if(Array.isArray(proj[3]))pinta(F,proj[3][i]);
    F.tri(Q[i],Q[(i+1)%Q.length],proj);
  }
}
// I. O Anel da Vigília. O pino traseiro e a trava dianteira seguram a folha aberta.
function folha(F,s){
  F.em(4.85*s,0,.73,0,-s*PI/2);
  const cx=t=>s*(t-.73),placa=(P,c,z,d)=>chapa(F,c,P.map(([x,y])=>[cx(x),y]),z,d);
  barra(F,ada,0,3.775,5.06,7.25,0,.41,true);
  for(let i=0;i<6;i++){
    const x=cx(-1.36+i*.831);
    barra(F,i%2?'664338':'74503d',x,3.755,.78,6.985,.41,.041);
  }
  for(const y of [.74,3.76,6.79]){
    barra(F,ada,0,y,4.883,.46,.451,.14);
    barra(F,metal,0,y+.147,4.78,.075,.591,.03);
    for(const x of [-1.45,.047,1.28,2.925])rebite(F,cx(x),y-.044,.591,.113,ouro,.059);
  }
  for(const [x,d] of [[-1.42,1],[2.87,-1]]){
    barra(F,[aço,.38],cx(x),2.247,.293,2.416,.451,.121);
    barra(F,[aço,.38],cx(x),5.266,.293,2.416,.451,.121);
    const u=x+.212*d,v=x+3.65*d;
    placa([[u,1.052],[u,1.445],[v,3.458],[v,3.079]].map(([a,b])=>[a,b+(d<0?3.017:0)]),metal,.451,.103);
  }
  // Dois capuzes e uma ferragem de retenção. Só as quatro faces laterais entre a muralha e a folha.
  for(const [z,y] of [[-1.48,1.324],[-1.48,6.79],[1.365,3.76],[1.553,6.79]]){
    const u=cx(z);
    pinta(F,ada);liga(F,quadrado(u,y,.496,.685).map(q=>[...q,-.5]),quadrado(u,y,.496,.685).map(q=>[...q,-.377]));
    pinta(F,latão);liga(F,quadrado(u,y,.496,.685).map(q=>[...q,-.377]),quadrado(u,y,.496,.685).map(q=>[...q,-.277]));
    pinta(F,ada);liga(F,quadrado(u,y,.496,.685).map(q=>[...q,-.277]),quadrado(u,y,.496,.685).map(q=>[...q,0]));
  }
  F.sai();
  // Quina e testeira visíveis desde o caminho.
  for(const f of par){
    F.em(4.645*s,0,.73+f*2.53,0,f<0?PI:0);
    barra(F,metal,0,3.75,.284,7.034,0,.113);
    for(const y of [.74,3.76,6.79])barra(F,latão,0,y,.27,.437,.113,.062);
    F.sai();
  }
}
function posto(F){
  // Seteiras iluminadas. A parte baixa dos escudos de vento tem duas pontas livres.
  chapa(F,ada,aponta(0,1.57,1.062,2.55,.56),0,.19);
  chapa(F,abismo,aponta(0,1.696,.719,2.156,.45),.19,.063);
  chapa(F,quente,aponta(0,1.85,.355,1.837,.368),.253,.043);
  barra(F,ada,0,2.73,.341,.106,.296,.025);
  barra(F,granito,0,1.417,1.365,.198,0,.329);
  barra(F,neve,0,1.531,1.23,.03,0,.295,false,[0]);
  const pano=(w,y,t)=>[[-w,9.368],[w,9.368],[w,y],[w*.54,y+.565],[0,t],[-w*.54,y+.565],[-w,y]];
  chapa(F,azul,pano(1.067,5.938,5.456),0,.079);
  chapa(F,lapis,[[-.934,9.08],[.934,9.08],[.934,6.316],[.565,6.769],[0,5.792],[-.565,6.769],[-.934,6.316]],.079,.026);
  for(const s of par){
    chapa(F,prata,[[.075,7.75],[.91,8.624],[.76,8.104],[.297,7.582]].map(([x,y])=>[s*x,y]),.105,.049);
    chapa(F,gelo,[[.072,7.214],[.776,7.568],[.529,7.123],[.072,6.84]].map(([x,y])=>[s*x,y]),.105,.049);
  }
  chapa(F,neve,losango(0,8.366,.18,.416),.105,.049);
  barra(F,ada,0,9.239,2.03,.194,.079,.11);
  for(const s of par)rebite(F,s*.847,9.234,.189);
  for(const s of par){
    const x=s*1.469;
    chapa(F,abismo,aponta(x,9.943,.463,1.319,.249),0,.118);
    chapa(F,quente,aponta(x,10.04,.232,1.038,.168),.118,.056);
  }
}
function torrePortao(F,s){
  F.em(8.25*s,0,0);
  mesa(F,0,0,[[-.28,6.342,6.439,1.192],[.562,6.342,6.439,1.192,aço],
    [.758,6.206,6.339,1.143,granito],[.848,5.8,5.8,.965,lousa],[4.48,5.8,5.8,.965,pedra],
    [4.66,5.8,5.8,.965,granito],[4.82,5.8,5.8,.965,aço],[5.077,5.8,5.8,.965,lousa],
    [11.744,5.8,5.8,.965,pedra],[11.942,6.306,6.306,1.382,granito],[12.064,6.536,6.536,1.41,aço],
    [12.367,6.536,6.536,1.41,lousa],[12.461,6.422,6.422,1.394,granito]]);
  for(const r of par){
    F.em(0,0,r*2.9,0,r<0?PI:0);posto(F);F.sai();
    for(const j of par){
      // Nervura facetada nas quinas entre as fiadas de reforço.
      F.em(j*2.4175,0,r*2.4175,0,Math.atan2(j,r));
      for(const [a,b] of [[.974,4.405],[5.18,11.623]]){
        barra(F,lousa,0,(a+b)/2,.738,b-a,0,.124);
        barra(F,aço,0,(a+b)/2,.401,b-a-.19,.124,.058);
        for(const y of [a+.364,b-.364])rebite(F,0,y,.182,.091,granito);
      }F.sai();
    }
  }
  // Merlões alternados, casquete de neve, enfiadura da Rede de Aço.
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    const w=i%2?1.333:1.673,z=i%2?3.001:2.668,h=i%2?13.844:13.494;
    mesa(F,0,z,[[12.461,w,.848,.118],[h-.334,w,.848,.118,pedra],[h-.219,w+.154,.938,.135,granito],
      [h,w+.154,.938,.135,lousa],[h+.069,w+.196,.969,.17,gelo],[h+.194,w-.037,.861,.228,neve]]);
    barra(F,aço,0,12.864,.72,.531,z+.424,.063);
    barra(F,abismo,0,12.867,.223,.427,z+.487,.045);
    F.sai();
  }
  F.em(s*2.668,13.688,0);
  torno(F,8,[[0,.381],[.222,.286,ada],[.344,.286,latão],[.42,.149,ada],[1.15,.149,ada],
    [1.19,.28,metal],[1.427,.28,latão],[1.55,.133,prata]]);F.sai();F.sai();
}
function grade(F){
  // Cada fiada encosta na próxima sem tampa na junta. Os dentes permanecem no alto.
  for(const [a,b] of [[7.813,8.091],[9.011,9.277]]){
    barra(F,['5499cc',.26,.22],0,(a+b)/2,8.267,b-a,-.332,.664,true);
    for(const s of par){F.em(0,0,s*.332,0,s<0?PI:0);barra(F,luz,0,b-.068,8.162,.075,0,.029);F.sai();}
  }
  for(let i=-4;i<=4;i++){
    const x=i*.938,y=6.654+(Math.abs(i)%2)*.218+.035*Math.abs(i);
    F.em(x,0,0);
    torno(F,6,[[y,0],[7.351,.223,['78bcdf',.09,.46]],[7.603,.223,prata],[7.743,.271,gelo],[7.813,.271,luz]],false);
    for(const [a,b] of [[8.091,9.011],[9.277,9.692]])torno(F,6,[[a,.221],[b,.221,['a1eeff',.21,.48]]],false);
    for(const s of par){F.em(0,0,s*.221,0,s<0?PI:0);chapa(F,luz,losango(0,8.54,.103,.296),0,.055);F.sai();}
    F.sai();
  }
}
function tambor(F,s){
  F.em(s*4.043,10.631,1.6);
  moeda(F,0,0,0,12,[[0,.864],[.177,.864,ada],[.223,.794,latão],[.284,.764,metal],
    [.284,.679,bronze],[.327,.679,abismo],[.327,.612,ouro],[.399,.612,latão],[.399,.524,bronze],[.419,.524,ada]]);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,0,i*PI/3);
    barra(F,metal,0,.377,.108,.227,.419,.085); F.sai();
  }
  rebite(F,0,0,.419,.253,ouro,.185);rebite(F,0,0,.604,.14,lousa,.067);
  F.sai();
}
// No verso das saliências só há tampas acima e abaixo da face do lintel.
function costasLivres(F,A,z){
  for(const [y,f] of [[9.692,-1]]){
    const P=orienta(A).reverse(),Q=[];
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length],u=f*(a[1]-y),v=f*(b[1]-y);
      if(u>=0)Q.push([...a,z]);
      if(u*v<0)Q.push([a[0]+u/(u-v)*(b[0]-a[0]),y,z]);
    }
    calota(F,Q);
  }
}
function guincho(F){
  // A carcaça fecha por cima e pelo lado dos Terraplenos. Uma chave liga o par de carretéis.
  const P=[[-1.771,11.442],[-1.771,12.296],[-1.001,13.032],[0,13.398],[1.001,13.032],[1.771,12.296],[1.771,11.442]];
  chapa(F,ada,P,-1.6,3.2,false,[6]);
  chapa(F,metal,[[-1.535,11.739],[-1.535,12.18],[-.878,12.824],[0,13.131],[.878,12.824],[1.535,12.18],[1.535,11.739]],1.6,.084);
  moeda(F,0,12.328,1.684,8,[[0,.463],[.131,.463,ada],[.231,.333,latão],[.231,.212,ouro],[.263,.212,abismo]]);
  for(const s of par){
    barra(F,lousa,s*.997,12.111,.837,.212,1.684,.084);
    rebite(F,s*1.189,12.113,1.768,.079);
  }
}
function escama(F){
  // Lâminas de adamásico seguram a escama pelo dorso. Os veios brancos têm uma única crista.
  const face=[[-1.201,11.793],[-1.032,12.311],[-.621,12.542],[-.182,12.474],[.223,12.646],
    [.86,12.404],[1.174,11.967],[1.113,11.169],[.77,10.501],[.322,9.91],[-.044,9.391],[-.81,10.38],[-1.129,11.086]];
  const base=[[-1.771,11.042],[-1.771,12.296],[-1.001,13.032],[0,13.398],[1.001,13.032],
    [1.771,12.296],[1.771,11.042],[1.138,9.937],[0,8.646],[-1.138,9.937]];
  chapa(F,ada,base,1.6,.335);costasLivres(F,base,1.6);
  chapa(F,metal,base.map(([x,y])=>[x*.934,11+(y-11)*.935]),1.935,.077);
  chapa(F,abismo,base.map(([x,y])=>[x*.874,11+(y-11)*.876]),2.012,.094);
  const A=orienta(face),P=A.map(q=>[...q,2.106]),Q=A.map(([x,y])=>[x*.969,11+(y-11)*.965,2.257]);
  pinta(F,prata);liga(F,P,Q);
  const cores=['effbff','c8e3fc','e2f3ff','fafcff','ffffff','e9fdff','b7d6ec','9dbfde','bbd1f4','d1e6ff','f1feff','cfe2ff','e1faff'];
  for(let i=0;i<Q.length;i++){
    const j=(i+1)%Q.length;
    F.cor(cores[i],.15,.463);F.tri(Q[i],Q[j],[-.154,11.471,2.753]);
  }
}
function portao(F,p){
  for(const s of par){torrePortao(F,s);folha(F,s);}
  // Lintel de pedra entre os dois fustes. O eixo do piso pertence à integração.
  barra(F,aço,0,10.567,10.7,1.75,-1.6,3.2,true,[1,3]);grade(F);
  for(const f of par){
    F.em(0,0,0,0,f<0?PI:0);
    for(const s of par){
      tambor(F,s);
      const asa=[[1.823,10.914],[2.762,10.327],[3.038,10.431],[3.014,10.756],[2.018,11.354],[1.823,11.398]];
      chapa(F,metal,asa.map(([x,y])=>[x*s,y]),1.6,.22);
      chapa(F,latão,[[1.851,10.327],[2.681,9.857],[3.052,10.031],[2.088,10.593]].map(([x,y])=>[x*s,y]),1.6,.157);
    }
    if(f>0)escama(F);else{
      guincho(F);
      barra(F,ada,0,10.577,3.091,1.425,1.6,.235);
      for(let i=-4;i<=4;i++)barra(F,i%2?latão:metal,i*.323,10.564,.142,1.124,1.835,.129);
    }
    F.sai();
  }
  for(const s of par){
    // Freios de corrente em cima da travessa.
    mesa(F,4.125*s,0,[[11.442,1.382,2.629,.233],[11.882,1.208,2.512,.174,ada],[11.979,1.182,2.454,.197,prata]]);
    F.em(4.125*s,11.979,0);
    torno(F,8,[[0,.509],[.299,.509,latão],[.419,.336,ada],[.759,.336,metal],[.912,.197,neve]]);
    F.sai();
  }
  p.grade=ponto(0,6.654,0);p.escama=ponto(-.154,11.471,2.753);p.vigia=ponto(8.25,12.461,.85);
  p.amarras=par.map(s=>ponto(10.918*s,14.678,.149));
}
// I. Farol Lazúli. A sucessão de frestas acompanha a escada interna até o alçapão da ronda.
function entradaFarol(F,longa){
  degraus(F,2.98,2.196,.177,3,.451);
  F.em(0,.531,2.98);
  chapa(F,ada,aponta(0,0,2.079,3.005,.703),0,.079,false,[0]);
  chapa(F,latão,aponta(0,.056,1.842,2.78,.633),.079,.031);
  chapa(F,carvalho,aponta(0,.101,1.563,2.579,.62),.11,.024);
  if(!longa){
    for(let i=-2;i<=2;i++){
      const x=.307*i,a=2.611-Math.abs(i)*.245;
      chapa(F,i%2?'8d6145':'9e7251',[[x-.129,.167],[x+.129,.167],[x+.129,a-.12*Math.sign(i)],[x-.129,a+.12*Math.sign(i)]],.134,.018);
    }
    for(const y of [.437,1.708]){
      barra(F,ada,0,y,1.401,.144,.152,.035);
      for(const i of [-1,0,1])rebite(F,i*.578,y,.187,.05);
    }
    rebite(F,.443,1.017,.152,.115,ouro,.084);
    chapa(F,ada,losango(0,2.166,.306,.35),.152,.039);
    chapa(F,quente,losango(0,2.166,.227,.263),.191,.023);
  }
  F.sai();
}
function otica(F,p){
  const n=p.longe?8:16;
  // Duas colunas continuam até as tangentes da armadura. O polo traseiro olha para a chama.
  F.em(0,14.38,2.443);
  if(p.longe){
    for(const [y,h] of [[12.278,1.044],[16.3515,.783]])barra(F,latão,0,y-14.38,.477,h,-.168,.336,true,[0,2]);
  }else{
    torno(F,8,[[-2.624,.412],[-2.453,.412,ada],[-2.301,.312,latão],[-1.783,.243,metal],
      [-1.71,.296,latão],[-1.58,.296,ada]],false);
    torno(F,8,[[1.58,.271],[1.739,.271,latão],[1.799,.185,ada],[2.279,.185,aço],
      [2.363,.286,latão]],false);
  }
  F.em(0,0,0,PI/2);
  aro(F,n,p.longe?[[.22,1.21,latão],[-.22,1.21,ada],[-.22,1.58,latão],[.22,1.58,ada]]:
    [[.228,1.21,ouro],[-.228,1.21,ada],[-.333,1.372,latão],[-.286,1.58,metal],
    [.286,1.58,ada],[.317,1.48,latão],[.317,1.324,azul]]);
  const foco=[['319cff',.14,.8],['48ccff',.14,1.42],['81edff',.08,1.58]];
  torno(F,n,p.longe?[[-.449,0],[0,1.21,foco[0]],[.631,.73,foco[1]],[.81,0,nucleo]]:
    [[-.449,0],[-.395,.533,foco[2]],[-.221,.98,foco[1]],[0,1.21,foco[0]],
     [.243,1.171,['2464dc',.18,.69]],[.419,1.052,foco[0]],[.496,.873,foco[1]],
     [.573,.79,foco[0]],[.656,.632,foco[1]],[.724,.377,foco[2]],[.81,0,nucleo]],false);
  F.sai();
  if(!p.longe)for(let i=0;i<12;i++){
    F.em(0,0,0,0,0,i*PI/6);
    chapa(F,i%3?[gelo,.18,.51]:[ouro,.41,.25],losango(0,1.408,.089,.071),.317,.055);
    F.sai();
  }
  F.sai();p.foco=ponto(0,14.38,3.253);p.direcao=ponto(0,0,1);
}
function chamaFarol(F,longe){
  const brasa=['ff7f2b',.02,1.25],fogo=['ffde7a',.04,1.34];
  torno(F,longe?6:10,longe?[[11.756,.64],[12.894,.58,ada],[13.434,.828,latão],
    [13.434,.451,abismo],[14.426,.536,brasa],[15.458,0,fogo]]:
    [[11.756,.82],[11.98,.82,ada],[12.173,.476,latão],[12.957,.476,metal],
     [13.028,.689,latão],[13.309,.831,ada],[13.421,.831,ouro],[13.434,.571,abismo],
     [13.758,.697,brasa],[14.138,.652,fogo],[14.494,.431,fogo],[14.938,.359,quente],[15.458,0,brasa]],false);
  if(!longe){
    // Tubo de captação do calor. Janelas abertas a três ventos.
    torno(F,10,[[15.693,.86],[15.812,.86,latão],[16.291,.406,ada],[16.743,.406,metal]],false,true);
    for(const s of par){
      F.em(0,0,0,0,s*PI/2);
      F.em(0,0,2.41);
      torno(F,6,[[11.756,.179],[11.99,.179,latão],[12.084,.108,ada],[16.451,.108,prata],[16.743,.184,latão]],false);
      F.sai();F.sai();
    }
  }
}
function rondaFarol(F,p){
  for(const s of par)for(const r of par){
    F.em(s*1.738,0,r*1.738);
    torno(F,p.longe?4:8,p.longe?[[11.756,.247],[16.743,.247,ada]]:
      [[11.756,.401],[12.338,.401,aço],[12.464,.316,metal],[12.578,.283,latão],
      [12.711,.217,ada],[15.901,.217,ada],[16.051,.296,latão],[16.175,.315,metal],
      [16.552,.374,aço],[16.743,.439,ada]],false);
    F.sai();
  }
  p.amarras=par.map(s=>ponto(s*3.161,12.843,.175));
  for(const s of par){
    F.em(s*3.161,0,0);
    torno(F,p.longe?4:8,p.longe?[[11.756,.175],[13.046,.175,latão]]:
      [[11.756,.264],[12.349,.264,ada],[12.528,.175,latão],[12.984,.175,metal],[13.046,.232,latão]]);
    F.sai();
  }
  if(p.longe)return;
  // Guarda de aço ao redor da galeria. As peças se unem pelas quinas.
  for(const s of par){
    
    for(const j of par){
      F.em(1.252*j,0,3.08*s);
      torno(F,6,[[11.756,.133],[12.411,.133,ada],[12.479,.151,latão],[12.557,.11,prata]],false);
      F.sai();
      F.em(3.08*j,0,1.252*s);
      torno(F,6,[[11.756,.133],[12.411,.133,ada],[12.479,.151,latão],[12.557,.11,prata]],false);
      F.sai();
    }
    F.em(0,0,0,0,s===1?0:PI);
    const canto=tan(PI/8);
    const P=(i,r)=>[[-r,0],[-r,canto*r],[-canto*r,r],[canto*r,r],[r,canto*r],[r,0]]
      .map(([x,z],j)=>[x,i,z||.398]);
    const A=P(12.557,2.903),B=P(12.557,3.257),C=P(12.662,3.257),D=P(12.662,2.903);
    for(let j=0;j<5;j++){
      F.cor(aço); F.quad(A[j],A[j+1],B[j+1],B[j]); F.quad(B[j],B[j+1],C[j+1],C[j]);
      F.cor(granito);F.quad(C[j],C[j+1],D[j+1],D[j]); F.quad(D[j],D[j+1],A[j+1],A[j]);
    }
    F.quad(A[0],B[0],C[0],D[0]);F.quad(A[5],D[5],C[5],B[5]); F.sai();
  }
  // Alçapão do patamar superior.
  F.em(0,11.756,-1.779,-PI/2);
  barra(F,ada,0,0,1.321,1.595,0,.057);
  for(let i=-2;i<=2;i++)barra(F,i%2?carvalho:'83563c',.235*i,0,.208,1.397,.057,.031);
  for(const s of par)barra(F,metal,0,.541*s,1.093,.102,.088,.047);
  F.sai();
}
function farol(F,p){
  const e=p.longe;
  torno(F,8,e?[[-.273,2.98],[3.665,2.98,pedra],[4.064,2.492,aço],[10.668,2.492,pedra],
    [11.476,3.514,aço],[11.756,3.514,granito]]:
    [[-.273,2.98],[.562,2.98,aço],[.704,2.98,granito],[3.665,2.98,pedra],[3.804,3.143,granito],
    [3.924,3.143,aço],[3.961,2.629,metal],[4.064,2.492,latão],[10.368,2.492,pedra],
    [10.668,2.663,lousa],[11.244,3.321,aço],[11.346,3.514,metal],[11.557,3.514,ada],
    [11.683,3.514,latão],[11.756,3.514,granito]]);
  entradaFarol(F,e);p.soleira=ponto(0,0,4.333);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    const y=4.558+.375*i;
    if(!e){
      if(i&&i%2===0){
        chapa(F,ada,aponta(0,1.08,.824,2.018,.343),2.98,.146);
        chapa(F,quente,aponta(0,1.21,.408,1.665,.259),3.126,.039);
        barra(F,neve,0,1.008,1.034,.098,2.98,.233);
      }
      if(i%2){
        const U=[[-.607,.872],[.607,.872],[.337,2.805],[0,3.389],[-.337,2.805]];
        chapa(F,lousa,U,2.98,.179);
        chapa(F,ada,[[0,1.017],[.312,1.426],[.182,2.636],[0,2.924],[-.182,2.636],[-.312,1.426]],3.159,.093);
        for(const h of [1.501,2.336])rebite(F,0,h,3.252,.099);
      }
      if(i<3){
        const h=i===0?8.821:9.488;
        if(i===0){
          chapa(F,lapis,[[0,h-.994],[.789,h-.399],[.789,h+1.217],[-.789,h+1.217],[-.789,h-.399]],2.492,.124);
          chapa(F,latão,losango(0,h+.428,.343,.517),2.616,.058);
          chapa(F,luz,losango(0,h+.428,.18,.317),2.674,.031);
          for(const s of par)chapa(F,prata,[[s*.057,h-.324],[s*.655,h+.436],[s*.566,h-.137],[s*.057,h-.614]],2.616,.052);
        }else{
          chapa(F,ada,losango(0,h,.41,.592),2.492,.144);chapa(F,metal,losango(0,h,.239,.363),2.636,.068);
        }
      }
      const P=aponta(0,y,1.014,2.761,.457);
      chapa(F,lousa,P,2.492,.107);
      chapa(F,ada,aponta(0,y+.161,.78,2.456,.368),2.599,.091);
      chapa(F,quente,aponta(0,y+.304,.409,2.126,.279),2.69,.053);
      barra(F,ada,0,y+1.556,.377,.112,2.743,.043);
      barra(F,aço,0,y-.135,1.116,.197,2.492,.283);
      barra(F,neve,0,y-.081,1.031,.044,2.775,.049);
    }else if(i%2===0)chapa(F,quente,aponta(0,y+.304,.424,2.126,.297),2.492,.079);
    F.sai();
  }
  rondaFarol(F,p);chamaFarol(F,e);otica(F,p);
  torno(F,e?8:12,e?[[16.743,3.18],[17.131,3.18,aço],[18.595,2.124,azul],[19.418,.31,lapis],[19.94,0,ouro]]:
   [[16.743,3.18],[16.916,3.237,ada],[17.041,3.237,latão],[17.189,3.074,gelo],
    [17.243,2.991,neve],[17.965,2.733,lapis],[18.089,2.682,metal],[18.52,2.219,azul],
    [18.952,1.541,'387db8'],[19.275,.819,azul],[19.409,.299,lapis],[19.634,.299,latão],[19.94,0,neve]],false,true);
}

// II. Pedra clara do Ofício. A fita branca indica passagem normal nos dois sentidos.
const osso='dfceb0',calcita='f4e7cb',sombra='93877d',ocre='b19272',ferro=['39414d',.61],
  agua=['75c9c9',.47],frasca=['cdf7fd',.49],estanho=['6892a3',.53],tinta='335262';
function bastao(F,s){
  const a=s<0?frasca:[ouro,.6],b=s<0?estanho:latão,c=s<0?agua:[bronze,.61];
  // Sapata cravada. A prata usa o garfo duplo, o bronze termina em disco ressonante.
  torno(F,8,[[-.279,.103],[.051,.103,ferro],[.051,.174,b],[.13,.174,b],[.174,.103,a],
    [.27,.103,c],[.345,.069,b],[.799,.069,a],[.822,.09,b],[.893,.09,b],[.916,.078,ferro],
    [1.237,.078,carvalho],[1.261,.094,b],[1.324,.094,a],[1.409,.064,b],[1.634,.064,a],
    [1.729,.122,c],[1.745,.122,b],[1.779,.055,b]],false);
  if(s<0){
    barra(F,b,0,1.844,.52,.13,-.101,.202,true);
    for(const j of par){
      F.em(.184*j,1.909,0);
      torno(F,6,[[0,.058],[.42,.058,a],[.493,.058,agua],[.556,.039,a]]);
      F.sai();
    }
    rebite(F,0,1.844,.101,.047,neve,.022);
  }else{
    F.em(0,2.049,0,PI/2);
    aro(F,12,[[.06,.173,ouro],[-.06,.173,c],[-.06,.27,b],[.06,.27,b]]);
    F.sai();
    for(const j of par){
      F.em(0,2.049,0,0,0,j*PI/2);
      torno(F,6,[[.055,.022],[.173,.022,ferro]],false); F.sai();
    }
    F.em(0,2.049,0,PI/2);
    torno(F,8,[[-.059,.033],[-.035,.055,c],[.036,.055,b],[.062,.031,a]],true,true);
    F.sai();
  }
}
function recibo(F){
  // Uma página na face da pedra, dois registros de pulso, selo de verniz e cantos livres.
  const P=[[-.391,-.574],[.265,-.574],[.389,-.435],[.389,.533],[.321,.594],[-.391,.594]];
  chapa(F,'956842',P.map(([x,y])=>[x*1.09,y*1.055]),0,.023);
  chapa(F,linho,P,.023,.021);
  chapa(F,osso,[[.254,-.549],[.268,-.428],[.36,-.428]],.044,.017);
  for(const s of par){
    barra(F,ocre,.326*s,.048,.02,.839,.044,.015);
    const x=s*.165;
    chapa(F,tinta,[[x-.095,.352],[x,.472],[x+.095,.352],[x,.217]],.044,.017);
    chapa(F,calcita,losango(x,.346,.043,.057),.061,.015);
    barra(F,tinta,x,.014,.042,.321,.044,.016);
    for(let j=0;j<2;j++){
      F.em(x,.113-j*.147,.044);
      chapa(F,tinta,[[.038,0],[.113,.084],[.113,.019],[.038,-.061]].map(([u,v])=>[s*u,v]),0,.016);
      F.sai();
    }
    barra(F,ocre,s*.227,-.321,.09,.029,.044,.018);
  }
  rebite(F,0,-.346,.044,.13,'217779',.045);chapa(F,linho,losango(0,-.346,.049,.083),.089,.018);
}
function fita(F){
  // Fita com espessura. A dobra sai da fivela e afina junto à ponta.
  const perfil=([x,h,z,n])=>[[x,h-n,z+.016],[x,h-n,z-.016],[x,h+n,z-.016],[x,h+n,z+.016]];
  const P=[[1.263,3.823,.53,.104],[1.491,3.849,.53,.183],[1.804,3.783,.664,.196],
    [2.197,3.861,.546,.202],[2.539,3.782,.381,.171],[2.931,3.609,.468,.113]];
  let R=perfil(P[0]);
  for(const q of P.slice(1)){
    const Q=perfil(q);
    F.cor('fffcfa',0,.235);liga(F,R,Q);R=Q;
  }
  calota(F,R);
}
function coroa(F){
  // Arco de ferro sobre dois pés, rematado por três dentes de altura diferente.
  const U=[[-.932,2.018],[-.592,2.018],[-.592,3.266],[-.252,3.543],[.252,3.543],[.592,3.266],
    [.592,2.018],[.932,2.018],[.932,3.961],[.673,3.672],[.314,3.885],[0,4.309],[-.314,3.885],[-.673,3.672],[-.932,3.961]];
  chapa(F,ferro,U,.098,.91,true,[0,6]);
  for(const j of par){
    F.em(0,0,j>0?1.008:.098,0,j===1?0:PI);
    for(const s of par){
      barra(F,metal,s*.763,2.157,.298,.211,0,.038);
      barra(F,metal,s*.763,3.129,.298,.121,0,.038);
      barra(F,latão,s*.763,3.229,.278,.049,0,.029);
      rebite(F,s*.763,2.157,.038,.057);
      chapa(F,estanho,[[s*.692,2.641],[s*.763,2.359],[s*.833,2.641],[s*.763,2.931]],0,.048);
      chapa(F,metal,[[s*.858,3.373],[s*.781,3.561],[s*.332,3.796],[s*.246,3.694]],0,.067);
    }
    chapa(F,latão,losango(0,3.867,.191,.242),0,.073);
    chapa(F,agua,losango(0,3.867,.096,.133),.073,.044);
    F.sai();
  }
}
function sinoMae(F){
  // Perfil oco. A gola interna prende o eixo sem fechar a boca da sineta.
  torno(F,12,[[3.194,0],[3.194,.127,bronze],[3.065,.198,bronze],[2.728,.271,bronze],
    [2.545,.396,cobre],[2.456,.438,latão],[2.456,.505,ouro],[2.518,.505,latão],
    [2.556,.493,ouro],[2.585,.448,latão],[2.668,.386,latão],[2.708,.362,ouro],[2.849,.326,[cobre,.37]],
    [3.045,.31,[ouro,.43]],[3.108,.317,bronze],[3.147,.305,ouro],[3.273,.197,latão],[3.301,.125,ouro],
    [3.371,.125,bronze],[3.371,.082,ferro],[3.543,.082,metal]],false);
  // Eixo transversal, badalo, corda e argola. O comando fica à frente da pedra.
  torno(F,8,[[3.137,.024],[3.194,.066,ferro]],false);
  F.em(0,3.077,0,0,0,PI/2);
  torno(F,8,[[-.081,.06],[.081,.06,metal]],true,true);
  F.sai();
  torno(F,8,[[2.191,.039],[2.216,.088,ferro],[2.266,.109,ferro],[2.35,.109,metal],
    [2.412,.075,ferro],[2.445,.037,ferro],[3.017,.021,ferro]],false,true);
  F.cor('ab8355').curva([[0,2.191,0],[0,2.094,0],[0,1.875,.254],[0,1.628,.423],[0,1.522,.423]],.024,6,{t0:0,t1:0});
  F.em(0,1.35,.423,PI/2);
  aro(F,12,[[.035,.097,ouro],[-.035,.097,latão],[-.035,.172,latão],[.035,.172,ouro]]);
  F.sai();
}
function sineta(F,p){
  mesa(F,0,.044,[[-.297,3.079,2.334,.429],[.287,3.079,2.334,.429,sombra],[.473,2.876,2.255,.36,ocre],
    [.551,2.823,2.173,.377,calcita],[.624,2.732,2.043,.431,sombra],[1.77,2.732,2.043,.431,osso],
    [1.821,2.768,2.102,.423,ocre],[1.939,2.872,2.239,.353,osso],[2.018,2.813,2.197,.326,calcita]]);
  F.em(-.382,1.19,1.0655,0,0,0,[1,.843,1]);recibo(F);F.sai();
  F.em(0,1.159,-.9775,0,PI);
  chapa(F,sombra,losango(0,0,.756,.421),0,.069);
  chapa(F,calcita,losango(0,0,.572,.303),.069,.042);
  for(const s of [-1,0,1])barra(F,ferro,.234*s,0,.079,s?.201:.391,.111,.023);
  F.sai();
  F.em(.331,0,0);coroa(F);F.sai();
  // A fivela prende a fita pelo flanco externo da coroa.
  barra(F,latão,1.199,3.633,.112,.142,1.008,.049);
  rebite(F,1.199,3.633,1.057,.049,prata,.039);
  fita(F);
  barra(F,ferro,.331,3.577,.418,.068,1.008,.199);
  F.em(.331,0,1.107);sinoMae(F);F.sai();
  p.sino=ponto(.331,2.456,1.107);p.badalo=ponto(.331,2.307,1.107);p.papel=ponto(-.382,1.19,1.1095);
  p.toque=ponto(.331,1.2155,1.565);
  p.bastoes=par.map(s=>{
    F.em(1.828*s,0,.341);
    bastao(F,s);
    F.sai();
    return ponto(s<0?-1.644:1.828,s<0?2.465:2.319,.341);
  });
}

// III. A fratura no flanco da bacia. Cada linha indica cota, Z da borda, recuos esquerdo e direito,
// altura das cristas e avanço das duas paredes. O perfil se abre de novo para o poste do fundo.
const corte=[
 [0,6.397,4.11,4.526,6.77,5.51,.48,.99],
 [.183,5.643,3.847,4.057,7.34,6.19,.87,.41],
 [.419,4.891,3.336,3.884,8.38,6.94,1.49,1],
 [.631,4.367,3.436,3.46,8.674,7.15,1.52,1.376],
 [.943,3.537,3.134,3.095,9.53,8.685,1.842,1.206],
 [1.108,2.498,3.085,3.361,9.22,8.902,2.323,1.237],
 [1.33,1.91,3.311,3.766,9.861,9.82,2.464,1.891],
 [1.542,1.209,3.635,3.703,10.396,9.828,2.775,2.56],
 [1.836,.657,3.325,3.287,9.936,10.319,2.713,2.464],
 [2.025,-.227,3.277,3.236,9.497,9.504,2.483,2.805],
 [2.228,-1.099,3.259,3.175,9.468,10.16,1.931,2.816],
 [2.465,-1.703,3.666,3.465,9.123,10.294,1.121,2.378],
 [2.738,-2.264,3.876,3.654,8.477,9.944,.683,1.881],
 [2.918,-3.174,3.314,3.148,8.23,9.279,.625,1.199],
 [3.138,-4.147,3.478,3.029,7.982,9.187,1.041,1.309],
 [3.394,-4.969,3.859,3.177,7.425,8.729,.712,.684],
 [3.6,-5.524,4.24,3.523,6.933,8.406,.378,.561],
 [3.6,-6.702,4.364,4.022,6.031,7.755,.177,.422]
];
const palido=['c3b6a2','ccbfaa','dbcbb0','d5c2a7','e2d1b9'],cinza=['a39898','968e9a','aba1a0','9d999f'],
  antigo=['786a77','806d73','917978','967f7a'],frio=['504f6a','5f5f77','777084','646580'],
  timbre=[['aacdf5',.28,.34],['88dae6',.31,.43],['cebef4',.28,.41],['88a6df',.29,.38],['cbeefe',.2,.51]];
const mistura=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t),amostra=(L,i)=>L[(Math.abs(i)+L.length)%L.length];
function lajes(F,p){
  // As fraturas da borda reaparecem no verso da laje anterior. A mesma linha fecha o espelho inteiro.
  const frentes=corte.map((q,i)=>{
    const cols=[-q[2],-2.554,-1.42,-.293,.773,1.714,2.58,q[3]],
      r=[0,.163,-.109,-.156,.124,.063,-.143,.18,-.04];
    return cols.map((x,j)=>[x+(j>=2&&j<=5?amostra(r,j*3+i*2):0),
      q[1]+(i&&i<corte.length-1&&j&&j<7?amostra(r,i*5+2*j):0)]);
  });
  const elev=(P,h)=>P.map(([x,z])=>[x,h,z]);
  const ze=(R,op)=>op(...R.map(a=>a[1]));
  p.degraus=[];
  for(let i=0;i<corte.length-1;i++){
    const h=corte[i][0],f=frentes[i],b=frentes[i+1],y=i?corte[i-1][0]:-.292;
    const A=elev(f,y),B=elev(f,h),C=elev(b,h),U=elev(f,-.292),V=elev(b,-.292);
    for(let j=0;j<7;j++){
      const l=j+1;
      F.cor(amostra(antigo,i*4+j));F.quad(A[j],A[l],B[l],B[j]);
      const e=i%4===1?cinza:palido,c=amostra(e,(i+1)*7+3*j);
      F.cor(c);F.tri(B[j],B[l],C[l]);
      F.cor((i*3+j)%4===1?amostra(e,7*i+2*j):c);F.tri(B[j],C[l],C[j]);
      F.cor(fundoPedra); F.quad(U[j],V[j],V[l],U[l]);
    }
    const ini=ze(f,Math.min),fim=ze(b,Math.max);
    p.degraus.push({x:0,y:h,z:+((ini+fim)/2).toFixed(5),profundidade:+(ini-fim).toFixed(5),largura:4.9,
      frente:f,fundo:b});
    if(i===corte.length-2)for(let j=0;j<7;j++){
      F.cor(amostra(antigo,j*7));F.quad(V[j+1],V[j],C[j],C[j+1]);
    }
  }
  p.pe=ponto(0,0,corte[0][1]);p.alto=ponto(0,3.6,corte.at(-1)[1]);
}
const fundoPedra='766e7e';
function falha(F,p,s){
  // As faces rochosas são contínuas da fundação ao topo. A crosta clara se rompe em bancos escuros.
  const j=s<0?0:1,sec=corte.map(([y,z,...q],i)=>{
    const x=q[j],h=q[j+2],u=q[j+4],a=[.21,-.09,.044,.194,-.017,-.087,.131,-.042,.32],
      b=amostra(a,3*j+2*i),c=amostra(a,6*j+i),d=amostra(a,1+j+i*5);
    const k=y+.381,t=h-k,r=9.62+2.02*b;
    // Pontos correspondentes na parede interna e no flanco de fora.
    const M=[[x,-.292],[x,k],[x+.387-b,k+.17*t],[x+.154+c,k+.246*t],[x+.416+c,k+.291*t],
      [x+.376+d,k+.533*t],[x+.131-b,k+.601*t],[x+.161-b,k+.676*t],[x+.46-u*.81,k+.797*t],
      [x+.126-u,k+.84*t],[x+.417-u,k+.912*t],[x+.849-u,h]];
    const N=[[r,-.292],[r+.092,k*.839],[r+.047-c,k*.911+.107*t],[r-.363,k+.183*t],
      [r-.148,k+.251*t],[r-.147-d,k+.432*t],[r-.651,k+.509*t],[r-.566,k+.57*t],
      [r-.427-c,k+.71*t],[r-.86,k+.802*t],[r-1.147,k+.848*t],[r-2.033,h-.11-.361*d]];
    const coord=([x,y])=>[s*x,y,z];
    if(i>=12||i<=4)for(const a of M)if(a[1]<y+5.7)a[0]=Math.max(a[0],2.627+.283*c);
    const V=M.map(coord),W=N.map(coord);
    if(i===0||i===17){
      for(let k=1;k<=11;k++){
        const e=[.072,.24,.081,.104,.329,.092,.223,.264,.197,.076,.228,.201];
        V[k][2]+=(i===0?-1:1)*amostra(e,k+3*j)*(k===1?.01:1);
        W[k][2]+=(i===0?-1:1)*amostra(e,k+4*j)*1.362;
      }
      V[1][2]=z;
    }
    return {M:V,N:W,i,b,c,d};
  });
  // Dividir as camadas que passam pelos cortes das duas bocas. As lascas fazem parte da rocha.
  const camadas=[frio,antigo,cinza,palido,antigo,cinza,frio,palido,antigo,cinza,palido];
  // Um prisma quebrado substitui parte de uma face. A base segue o recorte exato da rocha.
  function veio(A,B,C,h,variante,marca){
    const H=mistura(mistura(A,B,.49),C,.342),b=mistura(B,C,.343),a=mistura(C,A,.39),c=mistura(A,B,.553);
    const V=[A,c,B,b,C,a],L=V.map((q,i)=>mistura(H,q,[.788,.685,.442,.637,.827,.476][i]));
    const R=L.map((q,i)=>{
      const t=mistura(H,q,.777);
      t[0]+=h[0]*(i%2?.847:1);t[1]+=h[1];t[2]+=h[2];
      return t;
    });
    const T=mistura(H,C,.292).map((v,i)=>v+1.29*h[i]);
    for(let i=0;i<6;i++){
      const k=(i+1)%6;
      F.cor(amostra(frio,i+variante));F.quad(V[i],V[k],L[k],L[i]);
      F.cor(amostra(['675c91','55709c','6d6592','8174b3'],i+variante),.21,.121);F.quad(L[i],L[k],R[k],R[i]);
      pinta(F,amostra(timbre,i+variante));F.tri(R[i],R[k],T);
      if(marca&&i===2)p.veios.push(ponto(...mistura(mistura(R[i],R[k],.51),T,.39)));
    }
  }
  function banco(A,B,C,D,k,m,sentido=1,mineral=false,incisao=null){
    const g=camadas[k],P=[A,B,C,D];
    if(s*sentido<0)P.reverse();
    const tom=(n)=>mineral?amostra(timbre,m*3+n):amostra(g,m+n*3);
    if(incisao){
      veio(P[0],P[1],P[2],incisao,m,k===4);pinta(F,tom(1));F.tri(P[0],P[2],P[3]);
    }else{
      pinta(F,tom(0));F.tri(P[0],P[1],P[2]);pinta(F,tom(1));F.tri(P[0],P[2],P[3]);
    }
  }
  for(let i=0;i<sec.length-1;i++){
    const A=sec[i],D=sec[i+1];
    for(const key of ['M','N']){
      const L=A[key],Q=D[key];
      for(let k=0;k<11;k++){
        const mineral=key==='M'&&((k===3&&((j?i>=2:i>=4)&&i<13))||
          (k===8&&(j?i>=8&&i<13:i>=3&&i<9)));
        const joia=key==='M'&&((k===4&&[2,6,11,13].includes(i+j))||(k===7&&[4,7,9].includes(i+j)));
        banco(L[k],L[k+1],Q[k+1],Q[k],k,5*j+2*i+k,key==='M'?1:-1,mineral,
          joia?[-s*.264,.024,.012]:null);
      }
    }
    banco(A.M[0],D.M[0],D.N[0],A.N[0],0,i,1);
    const a=mistura(A.M[11],A.N[11],.427),d=mistura(D.M[11],D.N[11],.427);
    a[1]-=.079+A.b*.433;d[1]-=.079+D.b*.433;
    banco(A.M[11],a,d,D.M[11],2,i);
    banco(a,A.N[11],D.N[11],d,1,i+1);
  }
  for(const l of [0,1]){
    const R=l?sec.at(-1):sec[0],m=R.M,n=R.N;
    const t=m.map((a,k)=>{
      const v=mistura(a,n[k],.427);
      if(k===11)v[1]-=.079+R.b*.433;
      if(k&&k<11){
        const e=[.25,.47,.356,.449,.256,.313,.091,.345,.497,.278,.39,.184];
        v[2]+=(l?1:-1)*amostra(e,k+6*j);
        v[0]+=(j?1:-1)*(.8-3*amostra(e,k));
      }
      return v;
    });
    for(let k=0;k<11;k++){
      for(const [U,V] of [[m,t],[t,n]]){
        const a=U[k],b=V[k],c=V[k+1],d=U[k+1];
        const rachadura=(!l&&U===m&&[2,3,4,8].includes(k))||(U===t&&k===(j?6:7));
        banco(a,b,c,d,k,k+j+l*7,l?-1:1,false,rachadura?[0,.037,l?-.088:.264]:null);
      }
    }
  }
}
function fenda(F,p){
  p.veios=[];lajes(F,p);
  for(const s of par)falha(F,p,s);
}

B.MARCOS.x23=function(cen,F,p){
  if(p.k==='fenda')fenda(F,p);
  if(p.k==='sineta')sineta(F,p);
  if(p.k==='farol')farol(F,p);
  if(p.k==='portao')portao(F,p);
};
})(BT);
