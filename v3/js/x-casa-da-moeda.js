// X30 · Fenda Salgada. PROPOSTA de cenário para Tributo de leme.
// Cortes de marcenaria e alvenaria compartilhados com a oficina de X29.
(function(B){
'use strict';
const {sin,cos,PI}=Math,H=PI/2,par=[-1,1],pt=(x,y,z)=>({x,y,z});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)), cor=(F,c)=>Array.isArray(c)?F.cor(...c):F.cor(c);
const ret=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const los=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const disco=(x,y,r,n=8)=>seq(n,i=>[x+r*cos((2*i+1)*PI/n),y+r*sin((2*i+1)*PI/n)]);
function unir(F,P,Q,sem=[]){
  for(let i=0;i<P.length;i++){
    const j=(i+1)%P.length;
    if(!sem.includes(i))F.quad(P[i],P[j],Q[j],Q[i]);
  }
}
// Extremos (e,d,b,t,-,+). Uma só tampa em cada junta entre sólidos.
function caixa(F,c,x,X,y,Y,z,Z,sem='b'){
  if(x>X)[x,X]=[X,x];
  const a=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],b=a.map(([u,v])=>[u,v,Z]);
  cor(F,c);unir(F,a,b,[...sem].map(k=>'bdte'.indexOf(k)));
  if(!sem.includes('-'))F.quad(...a.reverse());
  if(!sem.includes('+'))F.quad(...b);
}
function placa(F,c,P,z,Z,fundo=false,sem=[]){
  if(P.reduce((s,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-y*u;},0)<0){
    P=P.slice().reverse();sem=sem.map(i=>typeof i==='number'?(2*P.length-i-2)%P.length:i);
  }
  const a=P.map(q=>[...q,z]),b=P.map(q=>[...q,Z]);
  cor(F,c);unir(F,a,b,sem);
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){
    if(!sem.includes('frente'))F.tri(b[i],b[j],b[k]);if(fundo)F.tri(a[k],a[j],a[i]);
  }
}
function horizontal(F,c,P,y,Y,fundo=false,sem=[]){
  F.em(0,y,0,-H);placa(F,c,P.map(([x,z])=>[x,-z]),0,Y-y,fundo,sem);F.sai();
}
function anel(x,y,z,r,n){return seq(n,i=>{const a=(2*i+1)*PI/n;return [x+r*sin(a)/cos(PI/n),y,z+r*cos(a)/cos(PI/n)];});}
// Perfil contínuo especificado pela apótema. O material pertence à faixa anterior.
function perfil(F,x,z,A,n=10,sem='b',pouso=null){
  let P;
  for(const [y,r,c,v=x,u=z] of A){
    const Q=anel(v,y,u,r,n);
    if(P){cor(F,c);unir(F,P,Q,pouso?.(y,r)||[]);}
    else if(!sem.includes('b')){cor(F,A[1][2]);for(let i=2;i<n;i++)F.tri(Q[0],Q[i],Q[i-1]);}
    P=Q;
  }
  if(!sem.includes('t'))for(let i=2;i<n;i++)F.tri(P[0],P[i-1],P[i]);
}


const ponto=([x,z])=>pt(x,0,z);
function volume(p,F){
  let a=Infinity,b=Infinity,c=Infinity,d=-Infinity,e=-Infinity,f=-Infinity,r=0;
  for(let i=0;i<F.p.length;i+=3){
    const x=F.p[i],y=F.p[i+1],z=F.p[i+2];
    a=Math.min(a,x);b=Math.min(b,y);c=Math.min(c,z);d=Math.max(d,x);e=Math.max(e,y);f=Math.max(f,z);r=Math.max(r,Math.hypot(x,z));
  }
  p.limites={min:pt(a,b,c),max:pt(d,e,f)};p.raio=r;
}

// Paleta do porto de Meraghos. O esmalte verde marca o trabalho do Conselho.
const sal='ffedc4',calcario='e3d2af',pedra='b09a83',junta='786156',ardosia='494657',sombra='292537',
  lona='fff0c6',azul='203e51',oleo='265c65',esmalte='178988',agua='5ac6b4',vinho='842f37',
  telha='ad4930',barro='cb633d',madeira='915333',cedro='b87843',carvalho='663930',mel='e39e54',
  ferro=['42515e',.27],cobre=['be6837',.32],bronze=['eb9340',.3],ouro=['ffca58',.34,.12],
  luz=['ffbf58',.05,.65],vidro=['83cece',.13,.21],cera='eb4132';
const sapata=(x,X,z,Z,y=0)=>[[x,z],[X,z],[X,Z],[x,Z]].map(([u,v])=>pt(u,y,v));
function ombreira(F,c,x,y,z,w,h,a=0){
  F.em(x,y,z,0,a);
  const arco=(L,B,U)=>[[-L,B],[L,B],...seq(9,i=>[cos(PI*i/8)*L,U+sin(PI*i/8)*L])];
  placa(F,pedra,arco(w*.56,0,h-w*.5),0,.083,false,[0]);
  placa(F,c,arco(w*.5,.073,h-w*.51),.083,.161);
  placa(F,azul,arco(w*.401,.154,h-w*.54),.161,.204);
  for(const t of par){
    const L=w*.343,b=w*.036;
    placa(F,vidro,[[b*t,.237],[L*t,.237],[L*t,h-w*.561],...seq(5,j=>[t*(b+(L-b)*cos((j+1)*PI/10)),h-w*.561+(L-b)*sin((j+1)*PI/10)])],.204,.236);
    for(let i=1;i<3;i++){
      const v=.23+(h-w*.56-.23)*i/3;
      caixa(F,oleo,t*b,t*L,v,v+.059,.236,.269,'-');
    }

  }
  caixa(F,sal,-w*.62,w*.62,-.122,0,0,.335,'-');
  F.sai();
}
function porta(F,x,y,z,w,h,c=madeira){
  F.em(x,y,z,0,0,0,w/2);
  const H=h*2/w;
  const topo=R=>[[-R,0],[R,0],...seq(11,i=>[R*cos(i*PI/10),H-1+R*sin(i*PI/10)])];
  placa(F,sal,topo(1.152),0,.139,false,[0]);
  placa(F,carvalho,topo(1),.139,.226,false,[0]);
  placa(F,sombra,topo(.903),.226,.245,false,[0]);
  for(let i=0;i<8;i++){
    const a=-.855+.214*i,b=a+.191;
    const t=x=>H-1+Math.sqrt(.86*.86-x*x);
    placa(F,i%2?c:cedro,[[a,0],[b,0],[b,t(b)],[a,t(a)]],.245,.273,false,[0]);
  }
  for(const t of par){
    for(const v of [.32,H-1.07]){
      placa(F,ferro,[[.84*t,v],[.32*t,v],[.16*t,v+.078],[.31*t,v+.156],[.84*t,v+.156]],.273,.322);
      for(const u of [.39,.73])placa(F,bronze,disco(u*t,v+.078,.035,6),.322,.353);
    }
    placa(F,ouro,los(.175*t,.963,.092,.148),.273,.346);
  }
  F.sai();
}
function lampiao(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  perfil(F,0,0,[[-1.32,.024],[-1.22,.091,bronze],[-1.185,.081,cobre],[-1.143,.228,azul],[-1.06,.238,ouro],[-1.026,.212,oleo],[-.622,.263,luz],[-.566,.29,bronze],[-.52,.337,azul],[-.357,.107,oleo],[-.305,.114,ouro],[-.305,.025,ferro],[0,.025,carvalho]],8,'t');
  for(const a of [0,H,-H,PI]){
    F.em(0,0,0,0,a);
    cor(F,cobre);unir(F,[[-.021,-1.026,.212],[.021,-1.026,.212],[.021,-1.026,.238],[-.021,-1.026,.238]].reverse(),
      [[-.021,-.622,.263],[.021,-.622,.263],[.021,-.622,.289],[-.021,-.622,.289]].reverse(),[2]);
    F.sai();
  }
  F.sai();
}
// Selo de carga quadrado impresso na cera. A onda corta o lacre de ponta a ponta.
function selo(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  placa(F,vinho,los(0,0,.143,.173),0,.019);
  placa(F,cera,los(0,0,.124,.147),.019,.041);
  placa(F,sal,[[-.086,-.008],[-.021,.032],[.043,.006],[.078,.022],[.038,-.028],[-.029,-.01]],.041,.055);
  F.sai();
}
function fardo(F,x,y,z,s=1,a=0){
  F.em(x,y,z,0,a,0,s);
  caixa(F,cedro,-.53,.53,0,.711,-.404,.404,'bt');
  for(const [a,b] of [[-.53,-.407],[-.318,.318],[.407,.53]])F.cor(cedro).quad([a,.711,.404],[b,.711,.404],[b,.711,-.404],[a,.711,-.404]);
  for(const j of [0,1,2]){
    const v=.04+.217*j;
    for(const t of par){
      F.em(0,0,0,0,t<0?PI:0);
      caixa(F,j%2?mel:'d5904c',-.508,.508,v,v+.195,.404,.434,'-');
      F.sai();
    }
  }
  for(const t of par){
    caixa(F,carvalho,t*.318,t*.407,.711,.746,-.471,.471,'');
    for(const u of par){
      F.em(0,0,0,0,u<0?PI:0);
      caixa(F,carvalho,t*.318,t*.407,0,.711,.434,.471,'-bt');
      F.sai();
    }
  }
  caixa(F,carvalho,-.051,.051,0,.711,.434,.453,'-b');
  selo(F,0,.412,.453);
  F.sai();
}
// O pomo do fuso, os dois guias e o cunho ficam visíveis de frente e por trás.
function prensa(F,x,y,z,s=1,falsa=false){
  F.em(x,y,z,0,0,0,s);
  const c=falsa?madeira:oleo;
  caixa(F,carvalho,-.525,.525,0,.084,-.27,.27);
  caixa(F,c,-.49,.49,.084,.182,-.234,.234);
  for(const t of par){
    perfil(F,t*.368,0,[[.182,.091],[.253,.091,bronze],[.28,.057,c],[.775,.057,c],[.831,.088,bronze],[.856,.088,ouro]],8,'bt');
  }
  perfil(F,0,0,[[.182,.197],[.217,.197,cobre],[.23,.162,ouro],[.255,.142,cera]],10);
  caixa(F,c,-.486,.486,.856,.979,-.136,.136,'');
  perfil(F,0,0,[[.368,.139],[.417,.154,ouro],[.451,.129,cobre],[.509,.059,cobre],[.856,.059,ferro]],8,'t');
  perfil(F,0,0,[[.979,.117],[1.04,.117,bronze],[1.04,.055,ferro],[1.209,.055,ferro]],8,'bt');
  caixa(F,bronze,-.51,.51,1.209,1.266,-.05,.05,'');
  for(const t of par){
    perfil(F,t*.46,0,[[1.266,.052],[1.32,.071,c],[1.388,.033,ouro]],8);
    placa(F,ouro,los(t*.37,.918,.051,.043),.136,.161);
  }
  F.sai();
}
function balanca(F,x,y,z){
  F.em(x,y,z);
  perfil(F,0,0,[[0,.171],[.064,.172,cobre],[.111,.131,ouro],[.165,.039,cobre],[.733,.039,ouro]],8,'bt');
  caixa(F,bronze,-.524,.524,.733,.802,-.051,.051,'');
  placa(F,ouro,los(0,.767,.079,.081),.051,.095);
  perfil(F,0,0,[[.802,.038],[.933,.067,cobre],[1.03,.014,ouro]],8);
  for(const t of par){
    const x=t*.421;
    perfil(F,x,0,[[.171,.082],[.189,.121,cobre],[.261,.201,ouro],[.282,.201,bronze],[.282,.184,ouro],[.237,.116,cobre]],10,'');
    for(const j of [-1,0,1]){
      const a=2*PI*j/3;
      F.em(x,0,0,0,a);
      const h=(r,y,w)=>[[-w,y,r+w],[w,y,r+w],[w,y,r-w],[-w,y,r-w]];
      cor(F,bronze);unir(F,h(.196,.282,.009),h(.024,.733,.009));F.sai();
    }
  }

  F.sai();
}
// Encaixe rebaixado. Não há disco dourado ou segunda moeda no balcão.
function bandeja(F){
  F.em(-1.07,1.44,2.23);
  caixa(F,carvalho,-.448,.448,0,.058,-.262,.262);
  caixa(F,oleo,-.401,.403,.058,.095,-.221,.221);
  perfil(F,0,0,[[.095,.178],[.143,.15,bronze],[.143,.105,ouro],[.105,.105,azul]],16);
  for(const t of par)horizontal(F,cobre,los(.298*t,0,.067,.11),.095,.109);
  F.sai();
}
function livro(F){
  F.em(-.018,1.44,2.187,0,-.075);
  caixa(F,vinho,-.488,.488,0,.036,-.283,.283);
  for(const t of par){
    caixa(F,sal,.015*t,.467*t,.036,.112,-.26,.261);
    for(let j=0;j<4;j++){
      const u=-.2+j*.071;
      caixa(F,j===0?vinho:azul,.059*t,(.326+(j%2)*.081)*t,.112,.121,u,u+.016);
    }
  }
  perfil(F,.316,.142,[[.112,.093],[.154,.103,cobre],[.236,.067,bronze],[.241,.044,ouro]],8);
  caixa(F,vinho,-.013,.013,.036,.084,-.191,.378);
  F.sai();
}
function balcao(F){
  caixa(F,carvalho,-3.46,3.46,.48,.626,1.825,2.524);
  caixa(F,azul,-3.385,3.385,.626,1.216,1.878,2.472,'bt');
  caixa(F,bronze,-3.5,3.5,1.216,1.289,1.817,2.543,'t');
  caixa(F,cedro,-3.65,3.65,1.289,1.44,1.78,2.57,'');
  for(let i=-3;i<=3;i++){
    const x=i*.946;
    caixa(F,oleo,x-.432,x+.432,.681,1.145,2.472,2.513,'-');
    placa(F,agua,los(x,.914,.277,.176),2.513,2.549);
    placa(F,ouro,los(x,.914,.127,.119),2.549,2.572);
  }
  bandeja(F);livro(F);
  prensa(F,2.824,1.44,2.168);balanca(F,-2.598,1.44,2.17);
  // Régua presa ao tampo e cunho largado em pé junto ao registro.
  caixa(F,mel,.812,2.032,1.44,1.469,2.326,2.471);
  for(let i=0;i<15;i++)caixa(F,carvalho,.857+i*.08,.873+i*.08,1.469,1.479,2.352,2.398+(i%3?0:.047));
  perfil(F,1.782,2.063,[[1.44,.103],[1.473,.103,cera],[1.534,.112,bronze],[1.593,.062,cobre],[1.733,.043,carvalho],[1.77,.068,ouro]],8);
  fardo(F,1.217,.48,3.154,1,-.073);fardo(F,2.586,.48,3.358,1.112,.098);
}


function cupula(F){
  const z=-2.13;
  perfil(F,0,z,[[7.863,2.474],[8.042,2.474,bronze],[8.14,2.218,oleo],[8.234,2.243,ouro],[9.038,2.243,calcario],
    [9.185,2.46,pedra],[9.306,2.46,ouro],[9.403,2.382,cobre]],16,'bt');
  for(let j=0;j<16;j++){
    F.em(0,0,z,0,j*PI/8);
    placa(F,oleo,[[-.214,8.235],[.214,8.235],[.214,8.721],[0,8.938],[-.214,8.721]],2.243,2.286);
    placa(F,luz,los(0,8.655,.093,.189),2.286,2.311);
    F.sai();
  }
  // Os gomos se encontram pelas próprias nervuras. A face de cobre é um dos painéis do domo.
  let R;
  for(const [y,r] of [[9.403,2.382],[9.662,2.366],[10.267,2.257],[10.816,1.991],[11.297,1.547],[11.662,.994],[11.818,.552],[11.864,.277]]){
    const A=anel(0,y,z,r,16),Q=[];
    for(let i=0;i<16;i++){
      const [x,_,v]=A[i],mix=t=>[x*(1-t)+A[(i+1)%16][0]*t,y,v*(1-t)+A[(i+1)%16][2]*t];
      const k=y===9.403||y===11.864?1:1.033;
      Q.push([x*k,y,z+(v-z)*k],mix(.092),mix(.908));
    }
    if(R)for(let j=0;j<Q.length;j++){
      const k=(j+1)%Q.length;
      cor(F,[cobre,ouro,bronze][j%3]);F.quad(R[j],R[k],Q[k],Q[j]);
    }
    R=Q;
  }
  perfil(F,0,z,[[11.864,.277],[11.942,.327,bronze],[12.087,.252,oleo],[12.174,.106,ouro],[12.342,.152,cobre],[12.749,.017,ouro]],16);
}
function casaAlta(F){
  caixa(F,calcario,-2.91,2.91,5.131,7.54,-4.818,.558,'t');
  caixa(F,pedra,-3.096,3.096,7.54,7.673,-4.937,.677,'t');
  caixa(F,oleo,-3.121,3.121,7.673,7.754,-4.994,.734,'t');
  caixa(F,sal,-3.154,3.154,7.754,7.863,-5.021,.761,'');
  for(let j=0;j<4;j++){
    F.em(0,0,-2.13,0,j*H);
    const z=j%2?2.91:2.688;
    if(j%2===1){
      for(const u of [-1.561,0,1.561]){placa(F,oleo,los(u,7.018,.437,.316),z,z+.075);placa(F,ouro,los(u,7.018,.227,.166),z+.075,z+.099);}
      F.sai();continue;
    }
    if(j===0){
      // Brasão de balança de pratos sobre o balcão. As linhas são chapas recortadas.
      placa(F,pedra,[[-1.411,5.131],[1.411,5.131],[1.411,7.086],[0,7.408],[-1.411,7.086]],z,z+.097,false,[0]);
      placa(F,azul,[[-1.25,5.131],[1.25,5.131],[1.25,6.949],[0,7.264],[-1.25,6.949]],z+.097,z+.173,false,[0]);
      const p=P=>placa(F,ouro,P,z+.173,z+.251);
      p([[-.206,5.497],[.206,5.497],[.079,5.747],[.079,6.517],[.889,6.517],[.889,6.62],[.082,6.673],[0,6.89],[-.082,6.673],[-.889,6.62],[-.889,6.517],[-.079,6.517],[-.079,5.747]]);
      for(const t of par){
        p([[.353*t,5.894],[.968*t,5.894],[.844*t,5.712],[.574*t,5.662]]);
        p([[.412*t,5.953],[.64*t,6.472],[.707*t,6.472],[.913*t,5.953],[.843*t,5.953],[.673*t,6.353],[.487*t,5.953]]);
      }
      placa(F,cera,disco(0,6.588,.124),z+.251,z+.284);
    }else ombreira(F,cobre,0,5.45,z,1.252,1.782);
    for(const t of par)ombreira(F,sal,2.114*t,5.414,z,.752,1.716);
    F.sai();
  }
  cupula(F);
}
function beiral(F,t){
  F.em(0,0,-2.13,0,t<0?PI:0);
  // As águas de telha recuam em degraus até a cumeeira.
  const A=(a,b,y)=>[[2.91,y,Math.min(a,2.688)],[b,y,a],[b,y,-a],[2.91,y,-Math.min(a,2.688)]];
  let R=A(3.048,8.538,5.131);
  F.cor(carvalho).quad(...R.slice().reverse());
  for(let j=0;j<7;j++){
    const k=j/7,m=(j+1)/7;
    const Q=A(3.048-2.897*k,8.538-1.753*k,5.214+1.334*k),P=A(3.048-2.897*m,8.538-1.753*m,5.131+1.334*m);
    F.cor(j?telha:carvalho);unir(F,R,Q,[3]);
    F.cor(j%2?barro:'bc532e');unir(F,Q,P,[3]);
    R=P;
  }
  F.cor(barro).quad(...R);
  caixa(F,telha,2.91,6.785,6.465,6.602,-.148,.148,'be');
  F.sai();
}
function galeria(F){
  for(const x of [-7.588,-4.158,4.158,7.588]){
    perfil(F,x,2.984,[[.48,.361],[.624,.361,pedra],[.7,.307,sal],[.925,.291,oleo],[.994,.292,bronze],[1.077,.235,pedra],
      [2.908,.204,calcario],[2.963,.247,cobre],[3.065,.258,oleo],[3.273,.352,sal],[3.392,.352,pedra]],8,'bt');
  }
  caixa(F,carvalho,-7.969,7.969,3.392,3.596,2.619,3.349,'t');
  caixa(F,bronze,-7.981,7.981,3.596,3.675+.952*.042/3.15,2.597,3.318,'');
  for(const x of [-7.588,-4.158,4.158,7.588]){
    caixa(F,cedro,x-.176,x+.176,3.401,3.548,.21,2.619,'-+');
    for(const t of par)if(Math.abs(x+.65*t)<7.72){
      const a=x+t*.359,b=x+t*1.217;
      placa(F,carvalho,[[a,3.392],[b,3.392],[b,3.265],[x+t*.76,3.183],[x+t*.532,2.973],[x+t*.417,2.475],[a,2.475]],3.211,3.341,true,[0]);
    }
  }
  // Faixas de lona cosidas em um toldo. Cada faixa tem seu próprio recorte frontal.
  const n=17,w=16.4/n;
  for(let i=0;i<n;i++){
    const a=-8.2+w*i,b=a+w,m=(a+b)/2,c=i%2?esmalte:lona;
    const tr=(u,v,d)=>[[a,u,d],[b,u,d],[b,v,d],[a,v,d]],P=tr(4.627,4.736,.21),Q=tr(3.675,3.799,3.36);
    cor(F,c);unir(F,P,Q,[...(i?[3]:[]),...(i<n-1?[1]:[])]);
    if(i===0||i===n-1){const u=i===0?a:8.008,v=i===0?-8.008:b;F.quad([u,4.627,.21],[u,4.736,.21],[v,4.736,.21],[v,4.627,.21]);}
    placa(F,c,[[a,3.799],[b,3.799],[b,3.428],[m+.236,3.282],[m,3.225],[m-.236,3.282],[a,3.428]],3.36,3.439,true,[...(i?[6]:[])]);
  }
  for(const x of [-5.84,5.84])lampiao(F,x,3.392,2.99,.71);
}
function moeda(F,p){
  // Escada central e rampa lateral com retorno ao patamar sem degrau.
  caixa(F,pedra,-8.32,8.32,0,.48,-4.993,3.603);
  caixa(F,calcario,-8.32,5.857,0,.48,3.603,4.05,'b-');
  for(let j=0;j<3;j++){
    const a=4.05+j*.396;
    caixa(F,j===1?pedra:calcario,-3.32,3.32,0,.36-j*.12,a,a+.396,'b-');
  }
  F.em(5.857,0,3.603,0,H);
  placa(F,calcario,[[0,.48],[-1.642,0],[0,0]],0,2.463,false,[1,2]);
  F.cor(pedra).tri([-1.642,0,0],[-.447,.48*(1-.447/1.642),0],[-.447,0,0]);F.sai();
  caixa(F,calcario,-7.92,7.92,.48,4.847,-4.72,.21,'bt');
  caixa(F,sal,-8.187,8.187,4.847,4.984,-4.937,.458,'t');
  caixa(F,oleo,-8.243,8.243,4.984,5.131,-4.949,.476,'t');
  for(const t of par){
    F.em(7.92*t,0,-2.255,0,t*H);
    for(const x of [-1.172,1.172])ombreira(F,sal,x,1.336,0,1.421,2.485);
    F.sai();
    porta(F,t*5.739,.48,.21,1.889,2.594);
    for(const x of [1.119,2.965])ombreira(F,sal,x*t,1.192,.21,1.181,1.964);
    for(const x of [4.159,7.447])caixa(F,pedra,t*x-.139,t*x+.139,.48,3.3,.21,.386,'b-');
    beiral(F,t);
  }
  F.em(0,0,-4.72,0,PI);
  for(const x of [-6.522,-4.007,-1.471,1.471,4.007,6.522])ombreira(F,sal,x,1.338,0,1.337,2.556);
  F.sai();
  // Pilastras de canto, pedra de fecho e ameias de luz na linha dos beirais.
  for(const t of par){
    F.em(7.92*t,0,-2.255,0,t*H);
    for(const u of par)for(let j=0;j<8;j++)caixa(F,j%2?pedra:calcario,u*2.123,u*2.465,.48+j*.544,.99+j*.544,0,.088,j?'-':'-b');
    F.sai();
    F.em(0,0,-4.72,0,PI);
    for(let j=0;j<8;j++)caixa(F,j%2?pedra:calcario,t*7.524,t*7.92,.48+j*.544,.99+j*.544,0,.088,j?'-':'-b');
    F.sai();
  }
  casaAlta(F);galeria(F);balcao(F);
  p.moldeMoeda=()=>{const m=new B.Forma(31);cunho(m);return m;};
  p.base=[sapata(-8.32,8.32,-4.993,3.603),sapata(-8.32,5.857,3.603,4.05),sapata(-3.32,3.32,4.05,5.238),sapata(5.857,8.32,3.603,5.245)];
  p.ancoras={balcao:pt(0,.48,2.175),tampo:pt(0,1.44,2.175),escrivao:pt(-.25,.48,1.114),romao:pt(-1.18,.48,3.35),
    entrada:pt(5.739,.48,.56),rampa:pt(7.088,0,5.245),prensa:pt(2.824,1.44,2.168),bandeja:pt(-1.07,1.545,2.23)};
  Object.assign(p,p.ancoras);
}


// Coração de Kraken. As estacas assentam no fundo, as setas voltam à face do basalto.
function estaca(F,x,z,y,a,r){
  const b=a-y;
  F.em(x,y,z);
  perfil(F,0,0,[[0,r],[b*.24,r*.97,'47343b'],[b*.662,r,'564047'],[b*.684,r*1.12,'7a6659'],[b*.713,r*1.09,ferro],
    [b-.99,r,carvalho],[b-.944,r*1.13,ferro],[b-.837,r*1.13,cobre],[b-.732,r,carvalho],
    [b-.278,r,cedro],[b-.172,r*1.11,ferro],[b,r*1.11,ferro]],8,'bt');
  F.sai();
}
function passadico(F,p){
  const plataforma=(z,Z,y,Y,c='895437')=>caixa(F,c,-9.694,9.694,y,Y,z,Z,'');
  const esteios=[-8.739,-5.238,-1.795,1.795,5.238,8.739];
  p.apoios=[];p.basaltos=[];p.travessa=pt(0,-.622,4.359);
  const profundidade=8.1;
  for(const [z,V] of [[-1.025,[-8.741,-3.482,3.482,8.741]],[4.359,[-7.002,-3.482,3.482,7.002]]]){
    plataforma(z-.321,z+.321,-1.089,-.622,carvalho);
    for(const x of V){
      estaca(F,x,z,-profundidade,-1.089,.254);
      p.apoios.push(pt(x,-profundidade,z));
    }
  }
  for(const x of esteios){
    caixa(F,cedro,x-.208,x+.208,-.622,-.231,-2.5,5.452,'bt-');
    placa(F,ferro,ret(x,-.426,.336,.325),5.452,5.498);
    placa(F,bronze,disco(x,-.426,.076,6),5.498,5.547);
    p.basaltos.push({x,y:-.426,z:-2.5,w:.416,h:.391});
    // Escoras com corte a prumo no basalto e horizontal na viga.
    const curto=Math.abs(x)>8,b=curto?-1.753:-6.342,v=curto?-1.511:3.942,d=curto?.28:.412;
    F.em(x-.166,0,0,0,H);
    placa(F,curto?madeira:carvalho,[[2.5,b],[2.5,b+d],[-v+.422,-.622],[-v,-.622]],0,.332,true,[0,2]);
    F.sai();
    p.basaltos.push({x,y:b+d/2,z:-2.5,w:.332,h:d});
  }
  for(const x of [-7.002,-3.482,3.482,7.002]){
    for(const t of par){
      // O talão horizontal encosta na travessa. A outra ponta encosta numa face plana da estaca.
      const a=x+t*.254;
      placa(F,madeira,[[a,-4.368],[a,-3.924],[x+t*1.096,-1.089],[x+t*1.294,-1.089]],4.277,4.441,true,[0,2]);
    }
  }
  // O piso é contínuo, inclusive sob a área de manutenção.
  for(let i=0;i<24;i++){
    const z=-2.5+i*.339;
    caixa(F,['a66d46','bf824e','a97452','b57445','af7446'][i%5],-9.79,9.79,-.231,0,z,z+.339,'-');
  }
  p.base=p.apoios.map(t=>sapata(t.x-.254,t.x+.254,t.z-.254,t.z+.254,t.y));
  p.heroi=pt(.883,0,4.489);
}
// Madeiramento frontal, guarnições e corrimão aberto para a passarela de serviço.
function guardaCorpo(F,a,b,z,n){
  if(a>b)[a,b]=[b,a];
  for(let j=0;j<=n;j++){
    const x=a+(b-a)*j/n;
    caixa(F,carvalho,x-.1,x+.1,0,.95,z-.105,z+.105,'bt');
    placa(F,bronze,disco(x,.753,.064,6),z+.105,z+.136);
    if(j<n)caixa(F,cedro,x+.1,x+(b-a)/n-.1,.349,.458,z-.067,z+.067,'de');
  }
  caixa(F,cedro,a-.165,b+.165,.95,1.071,z-.149,z+.149,'');
}
function tonel(F,x,z,s=1){
  F.em(x,0,z,0,0,0,s);
  perfil(F,0,0,[[0,.345],[.064,.371,ferro],[.142,.369,ferro],[.441,.427,cedro],[.573,.438,madeira],[.671,.438,ferro],[.794,.424,cedro],[1.054,.378,madeira],[1.152,.371,ferro],[1.152,.328,cedro],[1.12,.328,carvalho]],10);
  perfil(F,.172,0,[[1.12,.049],[1.158,.049,carvalho]],6);
  F.sai();
}
function mesa(F,x,z){
  F.em(x,0,z);
  perfil(F,0,0,[[0,.396],[.069,.397,carvalho],[.117,.243,cedro],[.212,.085,carvalho],[.635,.089,cedro],[.747,.323,carvalho],[.747,.754,carvalho],[.813,.754,cedro],[.84,.714,mel]],10);
  for(const t of par){
    perfil(F,t*.247,-t*.164,[[.84,.071],[.948,.084,sal],[1.041,.077,lona],[1.041,.059,ouro],[1.019,.059,madeira]],8);
  }
  for(const t of par)perfil(F,t*.887,-.358,[[0,.117],[.056,.153,carvalho],[.382,.085,cedro],[.444,.245,carvalho],[.519,.245,cedro]],8);
  F.sai();
}
function brasaoKraken(F,z){
  // Animal de madeira laqueada. A testa tem forma de coração. Polvo e pontas são o mesmo recorte.
  F.em(0,5.407,z);
  const lados=[[0,1.392],[.364,1.658],[.771,1.556],[1.037,1.165],[.947,.646],[.708,.359],[.952,.17],
    [1.433,.297],[1.672,.669],[2.001,.678],[2.253,.427],[2.048,.553],[1.871,.475],[1.694,.131],
    [1.333,-.006],[.93,-.052],[1.228,-.265],[1.633,-.296],[2.173,.034],[2.645,.029],[2.901,-.286],[2.51,-.141],[2.139,-.288],
    [1.794,-.578],[1.365,-.603],[.795,-.338],[.687,-.393],[1.019,-.794],[1.439,-.902],[1.857,-.836],[1.591,-1.043],
    [1.156,-1.094],[.829,-.981],[.367,-.517],[.224,-.533],[.431,-.993],[.69,-1.128],[.384,-1.159],[.151,-1.055],[0,-.813]];
  const espelho=P=>[...P,...P.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  placa(F,carvalho,espelho(lados),0,.106);
  placa(F,'df7142',espelho(lados).map(([x,y])=>[x*.965,y*.941]),.106,.185);
  const testa=[[0,1.196],[.361,1.43],[.703,1.34],[.828,1.12],[.769,.881],[.314,.399],[0,.275]];
  placa(F,'af3533',espelho(testa),.185,.251);
  placa(F,ouro,los(0,.889,.232,.328),.251,.331);
  for(const t of par){
    placa(F,sombra,[[.129*t,.077],[.626*t,.426],[.688*t,.183],[.424*t,-.043],[.227*t,-.031]],.185,.284);
    placa(F,luz,los(.394*t,.128,.13,.101),.284,.327);
    for(const [x,y] of [[1.529,-.424],[1.93,-.316],[1.272,.148],[.786,-.703],[.592,-.515],[1.124,-.932],[.236,-.872]]){
      placa(F,ouro,disco(t*x,y,.056,7),.185,.222);
    }
  }
  F.sai();
}
function janelaCais(F,x,y,z,a=0){
  F.em(x,y,z,0,a);
  placa(F,carvalho,disco(0,0,1.014,12),0,.109);
  placa(F,bronze,disco(0,0,.941,12),.109,.162);
  placa(F,azul,disco(0,0,.849,12),.162,.221);
  const V=seq(4,i=>[.047+cos(i*PI/6)*.712,.047+sin(i*PI/6)*.712]);
  for(let j=0;j<4;j++){
    F.em(0,0,.221,0,0,j*H);
    placa(F,j%2?luz:['ffdda2',.03,.338],[[.047,.047],...V],0,.038);F.sai();
  }
  F.sai();
}
function taverna(F,p){
  const a=-1.877,b=2.297;
  caixa(F,carvalho,-6.472,6.472,0,4.066,a,b,'bt');
  for(const l of par){
    F.em(0,0,l===1?b:a,0,l>0?0:PI);
    for(let j=0;j<11;j++){
      const y=.042+j*.354;
      caixa(F,['b57648','a76945','a96d4a'][j%3],-6.471,6.471,y,y+.327,0,.064,'-');
    }
    for(const x of [-6.263,-2.185,2.185,6.263]){
      caixa(F,carvalho,x-.192,x+.192,0,3.936,.064,.212,'-bt');
      for(const v of [.437,3.64]){
        caixa(F,ferro,x-.181,x+.181,v-.094,v+.094,.212,.263,'-');
        placa(F,bronze,disco(x,v,.057,6),.263,.311);
      }
    }
    for(const t of par){
      janelaCais(F,4.223*t,2.226,.064);
      for(const u of par){
        const c=4.223*t;
        placa(F,carvalho,[[c+u*.38,.085],[c+u*.642,.085],[c+1.836*u,1.357],[c+1.836*u,1.689]],.064,.187);
      }
    }
    caixa(F,carvalho,-6.467,6.467,3.936,4.066,0,.246,'-t');
    if(l>0)porta(F,0,0,.064,2.309,3.11,vinho);
    else for(const t of par)ombreira(F,oleo,t*.941,1.119,.064,1.159,2.239);
    // Frontão de tábuas, fechado atrás da cumeeira.
    placa(F,l===1?'20505b':'764039',[[-6.472,4.066],[6.472,4.066],[0,7.748]],0,.221,false,[1,2]);
    for(const t of par){
      placa(F,cedro,[[t*6.422,4.066],[0,7.709],[0,7.453],[t*5.854,4.066]],.221,.274,false,[1]);
    }
    if(l===1)brasaoKraken(F,.221);
    else janelaCais(F,0,5.773,.221);
    F.sai();
  }
  for(const t of par){
    F.em(t*6.472,0,.21,0,t*H);
    janelaCais(F,0,1.974,0);
    for(const l of par){
      caixa(F,madeira,l*1.899,l*2.066,0,3.971,0,.126,'-b');
      for(const v of [.724,2.73])caixa(F,ferro,l*1.899,l*2.066,v,v+.149,.126,.181,'-');
    }
    F.sai();
  }
  // Cobertura de barro vermelho, vista tanto da rua quanto do fundo da fissura.
  F.em(0,0,.21);
  const k=3.682/6.472,ext=7.385;
  const v=x=>7.748-k*x;
  placa(F,carvalho,[[-ext,v(ext)],[0,7.748],[ext,v(ext)],[ext,v(ext)+.183],[0,7.931],[-ext,v(ext)+.183]],-2.687,3.282,true);
  for(const t of par){
    F.em(0,0,0,0,t<0?PI:0);
    const u=t>0?-2.687:-3.282,w=t>0?3.282:2.687;
    const B=(x,h,l,r)=>[[x,v(x)+.183,r],[x,v(x)+.183,l],[x,v(x)+h,l],[x,v(x)+h,r]];
    for(let j=0;j<13;j++){
      const x=ext*j/13,X=ext*(j+1)/13;
      const ch=t===-1&&(j===8||j===9);
      for(const [l,r] of ch?[[u,.638],[1.593,w]]:[[u,w]]){
        const P=B(x,.265,l,r),Q=B(X,.34,l,r);
        F.cor(j%2?'af3c32':'ca4a32');unir(F,P,Q,ch?[0,l===u?3:1]:[0]);
        if(j===12)F.quad(...Q);
        else if(!(t===-1&&j===7))F.quad([X,v(X)+.265,r],[X,v(X)+.265,l],Q[2],Q[3]);
        else for(const [L,R] of [[l,.638],[1.593,r]])F.quad([X,v(X)+.265,R],[X,v(X)+.265,L],[X,v(X)+.34,L],[X,v(X)+.34,R]);
      }
    }
    if(t===-1){
      // Duto de alvenaria com recorte próprio nas fileiras oito e nove do telhado.
      const a=8*ext/13,b=10*ext/13;
      placa(F,pedra,[[a,v(a)+.183],[b,v(b)+.183],[b,7.156],[a,7.156]],.638,1.593,true,[0,2]);
      caixa(F,carvalho,a-.062,b+.062,7.156,7.291,.566,1.665,'t');
      caixa(F,calcario,a-.13,b+.13,7.291,7.533,.493,1.738,'');
      caixa(F,sombra,a+.051,b-.051,7.533,7.578,.588,1.645);
      for(const z of [.638,1.593])for(const u of [a+.112,b-.112])caixa(F,ferro,u-.041,u+.041,7.578,7.875,z-.043,z+.043,'bt');
      caixa(F,carvalho,a-.088,b+.088,7.875,7.984,.56,1.673,'');
    }
    F.sai();
  }
  const g=.212,k0=8.013+(.075/ (ext/13)-k)*g;
  placa(F,vinho,[[-g,k0],[0,8.013],[g,k0],[g,8.128],[0,8.205],[-g,8.128]],-2.687,3.282,true,[0,1]);
  F.sai();
  // Lampião em cada ponta do frontão.
  for(const t of par){
    F.em(0,0,0);
    const x=3.671*t,u=x-.095,v=x+.095;
    const baixo=x=>7.748-Math.abs(x)*k;
    placa(F,carvalho,[[u,3.968],[v,3.968],[v,baixo(v)],[u,baixo(u)]],3.111,3.328,true,[2]);
    lampiao(F,x,3.968,3.225,.841);
    F.sai();
  }
  p.porta=pt(0,0,2.787);
}
function recife(F,p){
  passadico(F,p);taverna(F,p);
  for(const t of par){
    guardaCorpo(F,2.36*t,8.07*t,5.348,3);
    F.em(9.536*t,0,.115,0,t*H);
    guardaCorpo(F,-5.264*t,2.202*t,0,4);F.sai();
  }
  mesa(F,-4.346,3.804);
  tonel(F,5.445,3.341,1.177);tonel(F,4.253,3.464,.963);tonel(F,5.079,4.567,.959);
  p.ancoras={travessa:p.travessa,porta:p.porta,heroi:p.heroi,saida:pt(0,0,5.636),manutencao:pt(8.443,0,3.172)};
  Object.assign(p,p.ancoras);
}


// Pontão improvisado. O tablado é recortado para que a fresta mostre a carga de baixo.
function armadilha(F){
  const a=-3.101,b=-1.122,u=.547,v=1.938;
  const piso=(x,X,z,Z,c,sem='')=>caixa(F,c,x,X,-.23,0,z,Z,sem);
  for(let j=0;j<7;j++){
    const z=-2.218+.395*j;
    piso(-3.751,3.751,z,z+.395,j%2?madeira:'a76841',j?'-':'');
  }
  piso(-3.751,3.751,v,2.218,cedro);
  piso(-3.751,a,u,v,carvalho,'-+');for(let j=0;j<4;j++){
    const z=u+j*(v-u)/4;
    piso(b,3.751,z,z+(v-u)/4,j%2?'a76841':cedro,j===3?'-+':'-');
  }
  // Tampa empurrada para o canto, duas cintas de ferro e fecho quebrado.
  const t=a+.552;
  piso(a,t,u,v,cedro,'e-+');
  for(const z of [.822,1.642]){
    caixa(F,ferro,-3.288,t-.043,0,.047,z,z+.114);
    for(const x of [-3.205,-2.672])perfil(F,x,z+.059,[[.047,.03],[.069,.032,bronze]],6);
  }
  caixa(F,carvalho,a-.082,b+.082,-.847,-.739,u-.091,v+.091,'');
  const parede=(x,X,z,Z,s)=>caixa(F,carvalho,x,X,-.739,-.23,z,Z,s);
  parede(a-.082,b+.082,u-.091,u,'bt');
  parede(a-.082,b+.082,v,v+.091,'bt');
  parede(a-.082,a,u,v,'bt-+');parede(b,b+.082,u,v,'bt-+');
  // Duas sacolas de guichê com o mesmo lacre da praça, mas fechadas no vão.
  for(const [x,z,s] of [[-2.158,.998,1.21],[-1.494,1.552,1.157]]){
    F.em(x,-.739,z,0,0,0,s);
    perfil(F,0,0,[[0,.132],[.041,.201,vinho],[.188,.238,'ae3433'],[.266,.238,vinho],[.381,.086,vinho],[.423,.094,ouro],[.494,.135,vinho]],8);
    F.em(0,.261,.238,0,0,0,.642);
    placa(F,ouro,los(0,-.072,.128,.061),0,.029);F.sai();
    F.sai();
  }
  // Uma das caixas de lacres cabe por inteiro sob o piso.
  fardo(F,-2.839,-.739,1.442,.446);
  for(const [x,z,k] of [[-1.502,.829,6],[-1.375,1.057,4],[-2.242,1.683,3],[-2.187,1.455,4]]){
    const A=[[-.739,.088]];
    for(let j=0;j<k;j++)A.push([-.704+j*.048,.094,bronze],[-.691+j*.048,.088,ouro]);
    perfil(F,x,z,A,8);
  }
}
function torno(F,p){
  const x=2.32,y=.884,z=.53;
  F.em(x,y,z);
  for(const t of par){
    caixa(F,carvalho,t*.556,t*.812,-y,-.571,-.52,.52);
    placa(F,ferro,ret(t*.684,-.72,.237,.203),.52,.554);
    placa(F,bronze,disco(t*.684,-.72,.051,6),.554,.596);
    F.em(.582*t,0,0,0,H*t);
    placa(F,cedro,[[-.472,-.571],[.472,-.571],[.178,.134],[0,.22],[-.178,.134]],0,.191,true,[0]);F.sai();
  }
  F.em(0,0,0,0,0,-H);
  const sa=[[-.582,.123],[-.543,.126,ferro],[-.543,.469,cedro],[-.461,.469,madeira],[-.427,.334,ferro]];
  for(let i=-4;i<=4;i++)sa.push([i*.095-.042,.338,mel],[i*.095,.353,lona],[i*.095+.042,.338,mel]);
  sa.push([.427,.334,ferro],[.461,.469,madeira],[.543,.469,cedro],[.543,.126,ferro],[.582,.123,ferro]);
  perfil(F,0,0,sa,12,'bt');
  perfil(F,0,0,[[-.889,.092],[-.825,.135,bronze],[-.773,.096,ferro]],8,'t');
  perfil(F,0,0,[[.773,.094],[.864,.135,bronze]],8,'bt');
  F.sai();
  F.em(.864,0,0,0,H);
  placa(F,ferro,[[-.119,.027],[-.067,-.105],[.537,-.231],[.651,-.121],[.613,-.023],[-.059,.117]],0,.097,true);
  F.sai();
  F.em(0,-.116,-.548,0,0,-H);
  perfil(F,0,0,[[.961,.074],[1.023,.075,bronze],[1.067,.056,carvalho],[1.308,.055,madeira],[1.366,.067,bronze]],8);
  F.sai();
  F.sai();
  p.guincho=pt(x,y,z);
  const u=x-.504;
  const fio=[[u,y,z-.469,.034],[u,y,-.113,.063],[u-.093,.568,-.482,.067],[u-.231,.233,-.981,.07],
    [u-.539,.11,-1.479,.066],[u-.665,.082,-1.793,.082],[u-.665,.082,-1.936,.082]];
  F.cor(mel).pele(fio.map(([x,y,z,r])=>seq(7,j=>[x-r*sin(j*2*PI/7),y-r*cos(j*2*PI/7),z])),{t0:0});
  for(let i=0;i<7;i++){
    const a=i*2*PI/7,h=u-.665+cos(a)*.054,k=.082+sin(a)*.045;
    F.cor(i%2?lona:mel).curva([[h,k,-1.936],[h,k,-1.984],[h+.064*cos(a),k+.019*sin(a),-2.075-.041*(i%3)]],[.018,.017,.006],4,{t0:0});
  }
  p.amarra=pt(u-.665,.082,-2.157);
}
function panoRecolhido(F){
  for(const x of [-3.421,-.773]){
    caixa(F,carvalho,x-.096,x+.096,0,2.829,-1.834,-1.642,'bt');
    caixa(F,ferro,x-.064,x+.064,.139,.266,-1.642,-1.605,'-');
  }
  caixa(F,madeira,-3.607,-.601,2.829,3.052,-1.845,-1.014,'');
  F.em(-2.115,2.829,-1.319,0,0,-H);
  // Uma face plana do rolo toca a travessa.
  const A=[[-1.426,.191]];
  for(let j=0;j<9;j++){
    const u=-1.426+2.848*(j+1)/9;
    A.push([u,.191,j%2?lona:vinho]);
  }
  perfil(F,.191/cos(PI/10),0,A,10,'');F.sai();
  for(const x of [-3.312,-.93]){
    caixa(F,ferro,x-.051,x+.051,2.771,3.014,-1.014,-.978,'-');
    lampiao(F,x,2.771,-.998,.664);
  }
}
function cobranca(F,p){
  p.apoios=[];
  for(const z of [-1.695,1.466]){
    if(z<0)caixa(F,carvalho,-3.689,3.689,-.652,-.23,z-.182,z+.182,'t');
    else for(const [a,b] of [[-3.689,-3.183],[-1.04,3.689]])caixa(F,carvalho,a,b,-.652,-.23,z-.182,z+.182,a< -3.3?'td':'te');
    for(const x of [-3.486,.249,3.357]){
      estaca(F,x,z,-8.1,-.652,.161);
      p.apoios.push(pt(x,-8.1,z));
    }
  }
  armadilha(F);torno(F,p);panoRecolhido(F);
  caixa(F,carvalho,-3.294,-.911,0,.171,-.767,.136);
  caixa(F,oleo,-3.141,-1.064,.171,.762,-.684,.079,'bt');
  caixa(F,madeira,-3.329,-.877,.762,.896,-.796,.196,'');
  prensa(F,-2.587,.896,-.261,.841,true);
  fardo(F,-1.527,.896,-.293,.639);
  // O carimbo improvisado repete a marca do conselho na tábua clandestina.
  selo(F,-1.864,.433,.079,1.494);
  p.base=p.apoios.map(t=>sapata(t.x-.161,t.x+.161,t.z-.161,t.z+.161,t.y));
  p.ancoras={guincho:p.guincho,amarra:p.amarra,cobranca:pt(-2.587,.896,-.261),prensa:pt(-2.587,.896,-.261),
    fundo:pt(-1.842,-.739,1.134),cobrador:pt(-.128,0,.772),saida:pt(0,0,2.218),heroi:pt(.054,0,1.514)};
  Object.assign(p,p.ancoras);
}


// Escolta. Balizas [estação X, meia boca à cinta, sola da quilha, altura do tabuado].
const estacoes=[
  [-10.8,.185,1.316,3.806],[-10.238,.762,.297,3.327],[-9.483,1.416,-.182,2.861],[-8.347,2.118,-.542,2.48],
  [-6.583,2.632,-.766,2.48],[-4.786,2.924,-.929,2.48],[-2.822,3.077,-1.017,2.48],[-.96,3.1,-1.08,2.48],
  [.96,3.1,-1.08,2.48],[3.071,3.062,-1.012,2.48],[5.332,2.98,-.912,2.48],[7.152,2.858,-.781,2.48],
  [8.934,2.699,-.579,2.48],[10.8,2.422,-.317,2.48]
];
const alcatrao='392a34',isca='f2bb67',pavim=['ffda86',.18,.279],verm='bc3a36',proa='1d5366';
function secao(i){
  const [x,r,b,y]=estacoes[i],lado=[
    [1,.929,0],[.977,.986,0,bronze],[.947,.992,0,carvalho],[.935,.94,0,ouro],
    [.883,.941,0,proa],[.861,.977,0,isca],[.826,.948,0,azul],
    [.654,.958,0,cedro],[.632,1,0,carvalho],[.591,.998,0,ouro],[.565,.956,0,vinho],
    [.479,.919,0,madeira],[.371,.846,0,carvalho],[.316,.803,0,cobre],
    [.228,.715,0,alcatrao],[.154,.563,0,'462934'],[.094,.344,0,alcatrao],[.064,0,.131,carvalho],[0,0,.11,ferro]
  ];
  const C=lado.map(([h,m,d])=>[x,b+h*(y-b),d||r*m]);
  C[0][1]=y;
  const P=[...C,...C.slice().reverse().map(([x,y,z])=>[x,y,-z])];
  const cores=[...lado.slice(1).map(q=>q[3]),ferro,...lado.slice(1).reverse().map(q=>q[3])];
  return {P,cores};
}
function tabuado(F){
  const casco=estacoes.map((_,i)=>secao(i));
  for(let j=0;j<casco.length-1;j++){
    const {P,cores}=casco[j],Q=casco[j+1].P;
    for(let i=0;i<P.length-1;i++){
      const corDeTinta=i===6||i===30;
      cor(F,corDeTinta&&[0,1,2,11,12].includes(j)?proa:cores[i]);
      F.quad(P[i],P[i+1],Q[i+1],Q[i]);
    }
    // Dezoito tábuas contínuas, sem uma fenda física sob os pés dos marinheiros.
    const v=(P,k)=>[P[0][0],P[0][1],P[0][2]*(k/9-1)];
    for(let k=0;k<18;k++){
      const cores=['c18951','d49a5b','dfaf70','bc8553','e1a864'];
      F.cor(cores[(k+(j===2||j===5||j===11?1:0))%5]);
      F.quad(v(P,k),v(P,k+1),v(Q,k+1),v(Q,k));
    }
    for(const t of par){
      // O bordo baixa junto ao leme para revelar a mão e a moeda por cima dele.
      const amurada=i=>{
        const [x,r,b,y]=estacoes[i],z=r*.929,h=[.963,.909,.826,.805,.734,.614,.507,.458,.458,.556,.631,.468,.445,.696][i],
          w=Math.min(z,.184);
        return [[y,z],[y+h-.124,z],[y+h-.079,z+.033],[y+h,z+.033],[y+h,z-w],[y+h-.083,z-w],[y+h-.124,z-w+.023],[y,z-w+.023]].map(([u,v])=>[x,u,t*v]);
      };
      const A=amurada(j),B=amurada(j+1);
      // Na borda +Z, subir em Y e seguir em +X produz a normal de dentro.
      if(t>0){A.reverse();B.reverse();}
      for(let k=0;k<7;k++){
        cor(F,[oleo,bronze,carvalho,mel,bronze,proa,carvalho][t>0?6-k:k]);F.quad(A[k],A[k+1],B[k+1],B[k]);
      }
      for(const [p,rev] of [[A,j===0?-1:0],[B,j===casco.length-2?1:0]])if(rev){
        const U=p.map(q=>new THREE.Vector2(q[1],q[2]));
        F.cor(cedro);
        for(const [u,v,w] of THREE.ShapeUtils.triangulateShape(U,[]))F.tri(p[u],p[rev>0?v:w],p[rev>0?w:v]);
      }
      // Resplendor de bronze embutido nas cintas. Cada medalhão assenta no plano exato da baliza.
      if(j>=3&&j<=12){
        const R=t>0?[P[6],P[7],Q[7]]:[P[30],P[31],Q[31]],C=R.map(q=>new THREE.Vector3(...q));
        const U=C[1].clone().sub(C[0]),V=C[2].clone().sub(C[0]);
        const N=U.clone().cross(V).normalize();
        const ancho=(a,b,h)=>C[0].clone().addScaledVector(U,a).addScaledVector(V,b).addScaledVector(N,h).toArray();
        const losange=(m,h)=>[[.32,.132],[.13,.302],[.32,.491],[.56,.306]].map(([a,b])=>ancho(.32+(a-.32)*m,.306+(b-.306)*m,h));
        const base=losange(1,0).reverse(),contorno=losange(.866,.036).reverse(),pico=ancho(.32,.306,.082);
        
        cor(F,carvalho);unir(F,base,contorno);
        for(let k=0;k<4;k++){cor(F,k%2?ouro:bronze);F.tri(pico,contorno[k],contorno[(k+1)%4]);}
      }
    }
  }
  for(const i of [0,estacoes.length-1]){
    const P=casco[i].P;F.cor(i===0?carvalho:proa);
    const U=P.map(q=>new THREE.Vector2(q[1],q[2]));
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(U,[]))F.tri(P[a],P[i?b:c],P[i?c:b]);
  }
}
function ferragens(F){
  // Duas fêmeas de bronze prendem o eixo. O encaixe tem uma só superfície em cada junta.
  for(const v of [.067,1.237]){
    caixa(F,cobre,10.8,10.818,v,v+.209,-.039,.039,'de');
    perfil(F,10.93,0,[[v,.112],[v+.209,.112,bronze]],8,'');
  }
  F.em(10.8,0,0,0,H);
  for(const t of par){
    placa(F,carvalho,[[.246*t,.773],[1.765*t,.773],[2.108*t,1.222],[2.13*t,2.307],[.246*t,2.307]],0,.056);
    for(const v of [.934,2.084])placa(F,ouro,ret(1.034*t,v,1.391,.094),.056,.091);
    placa(F,oleo,ret(1.17*t,1.498,1.684,.877),.056,.079);
    for(const u of [.646,1.211,1.776]){
      placa(F,mel,disco(t*u,1.511,.242,8),.079,.114);
      placa(F,azul,disco(t*u,1.511,.192,8),.114,.163);
      placa(F,luz,disco(t*u,1.511,.144,8),.163,.188);
    }
  }
  F.sai();
}
function timoneira(F){
  const v=(a,b,c=ferro)=>perfil(F,0,0,[[a,.071],[b,.071,c]],8,(a===-.968?'':'b')+(b===3.47?'':'t'));
  v(-.968,.067);v(.276,1.237,cobre);v(1.446,3.47);
  // Lâmina recortada, ferrada e travada ao gualdropo. A borda de ataque fica a 0,147 m do eixo.
  const P=[[.147,-1.073],[.707,-1.31],[1.286,-1.178],[1.242,-.226],[1.068,.433],[.754,1.356],[.598,1.67],[.147,1.67]];
  placa(F,cedro,P,-.078,.078,true);
  for(const y of [-.794,.447,1.489]){
    caixa(F,ferro,.071,.147,y,y+.136,-.024,.024,'ed');
    for(const t of par){
      F.em(0,0,.078*t);
      const a=y<0?1.193:y<1?.877:.563;
      const T=ret((a+.174)/2,y+.068,a-.174,.148);
      placa(F,bronze,T,t<0?-.045:0,t<0?0:.045,t<0,t<0?['frente']:[]);
      for(const u of [.287,a-.061]){
        placa(F,ferro,disco(u,y+.073,.047,6),t<0?-.079:.045,t<0?-.045:.079,t<0,t<0?['frente']:[]);
      }
      F.sai();
    }
  }
  for(const t of par){
    F.em(0,0,.078*t);
    placa(F,proa,[[.283,-.539],[1.107,-.539],[.904,.303],[.283,.303]],t<0?-.034:0,t<0?0:.034,t<0,t<0?['frente']:[]);
    placa(F,ouro,los(.627,-.142,.242,.31),t<0?-.065:.034,t<0?-.034:.065,t<0,t<0?['frente']:[]);F.sai();
  }
  placa(F,carvalho,[[-.071,3.191],[-.439,3.194],[-1.334,3.394],[-2.127,3.48],[-2.14,3.615],[-1.236,3.566],[-.429,3.368],[-.071,3.368]],-.026,.026,true,[7]);
  for(const t of par){
    const P=[[-1.833,3.454],[-2.127,3.489],[-2.13,3.589],[-1.833,3.578]];
    placa(F,ouro,P,t>0?.026:-.071,t>0?.071:-.026,t<0,t<0?['frente']:[]);
  }
}
function cunho(F){
  // Diâmetro de 20 cm entre faces. Uma incisão escura corta o aro superior à direita.
  F.em(0,0,0,H);F.em(0,0,0,0,PI/16);
  perfil(F,0,0,[[-.017,.076],[-.017,.093,bronze],[-.011,.1*cos(PI/16),ouro],[.011,.1*cos(PI/16),cobre],[.017,.093,ouro],[.017,.076,bronze]],16,'');
  F.sai().sai();
  for(const t of par){
    F.em(0,0,.017*t,0,t<0?PI:0);
    placa(F,['ffcf51',.27,.571],los(0,0,.051,.065),0,.008);
    placa(F,cobre,los(0,0,.022,.039),.008,.016);
    placa(F,vinho,[[.036,.068],[.041,.064],[.07,.061],[.064,.067]],0,.009);F.sai();
  }
}
function fresta(F){
  // O ombro do gancho é a última face antes do convés. As chapas deixam 8 cm para o aro e os relevos.
  const x=8.51,z=1.77;
  F.em(x,2.48,z);
  for(const t of par){
    caixa(F,carvalho,t*.081,t*.151,0,.822,-.081,.098,'bt');
    caixa(F,cobre,t*.087,t*.145,.066,.13,.098,.128,'-');
  }
  caixa(F,cedro,-.174,.413,.822,.99,-.087,.134,'');
  for(const t of par){
    const P=[[-.174,.99],[.413,.99],[.413,1.184],[.183,1.155],[.127,1.099],[.068,1.126],[-.047,1.054],[-.152,1.079],[-.163,1.177],[-.174,1.183]];
    placa(F,t>0?madeira:mel,P,t>0?.04:-.087,t>0?.134:-.04,true,[0]);
  }
  for(const t of par){
    placa(F,ferro,ret((t<0?-.128:.326),.992,.076,.252),.134,.181);
    placa(F,ouro,disco((t<0?-.128:.326),.972,.029,6),.181,.204);
  }
  F.sai();
}


function malha(raiz,F,nome,mat){
  const m=new THREE.Mesh(F.geo(),mat||raiz.material);
  m.name=nome;m.castShadow=m.receiveShadow=true;raiz.add(m);return m;
}
function grupo(raiz,nome,x=0,y=0,z=0){
  const g=new THREE.Group();g.name=nome;g.position.set(x,y,z);raiz.add(g);return g;
}
function escolta(F,p,cen){
  tabuado(F);ferragens(F);fresta(F);armacao(F);
  const eixo=pt(10.93,0,0),a=PI/10;
  p.base=[sapata(-.96,.96,-.11,.11,-1.08)];
  p.ancoras={quilha:pt(0,-1.08,0),conves:pt(0,2.48,0),popa:pt(10.8,2.48,0),romao:pt(8.07,2.48,1.42),eixo,
    pega:pt(8.51,3.57,1.77),soltura:pt(8.40,4.05,1.87),ombro:pt(8.28,3.75,1.30)};
  Object.assign(p,p.ancoras);
  p.leme={eixo,min:-a,max:a,pala:{min:pt(10.8,-1.31,-.58),max:pt(12.32,1.67,.58)}};
  p.moeda={pega:p.pega,soltura:p.soltura,yaw:0,normal:pt(0,0,1),diametro:.2,espessura:.066};
  p.balizas=estacoes.map(q=>q.slice());
  p.tripulacao=[pt(-7.763,2.48,.006),pt(-1.284,2.48,.505),pt(2.221,2.48,-.938),pt(5.115,2.48,1.097)];
  p.lanternas=[pt(10.413,3.851,-1.673),pt(10.413,3.851,1.673)];
  const L=new B.Forma(30),M=new B.Forma(31);timoneira(L);cunho(M);
  // Caixa reservada para a pala, a cana e o navio até a restituição à água.
  const reserva={p:F.p.slice()};
  for(const t of [-a,0,a])for(let j=0;j<L.p.length;j+=3){
    const x=L.p[j],z=L.p[j+2];
    reserva.p.push(10.93+cos(t)*x+sin(t)*z,L.p[j+1],cos(t)*z-sin(t)*x);
  }
  reserva.p.push(10.93+Math.hypot(1.286,.078),-1.31,0);
  volume(p,reserva);p.curso={min:p.limites.min,max:pt(p.limites.max.x,p.limites.max.y+3.12,p.limites.max.z)};
  p.montarNavio=raiz=>{
    const g=grupo(raiz,'Escolta de Romão'),casco=malha(g,F,'Casco e convés',cen?.mat),
      leme=grupo(g,'Eixo do leme',10.93),pala=malha(leme,L,'Pala e cana',cen?.mat),
      cana=grupo(leme,'Empunhadura da cana',-2.011,3.532,0),
      moeda=malha(g,M,'Tributo de leme',cen?.mat);
    moeda.position.copy(p.pega);
    function girar(angulo){return leme.rotation.y=Math.max(-a,Math.min(a,angulo||0));}
    return {grupo:g,casco,leme,cana,pala,moeda,malhas:[casco,pala,moeda],girar};
  };
}


// Velas de espicha com as duas faces ligadas pelo debrum. A rosa dos ventos
// é costurada na própria barriga da vela, sem decalque ou plano repetido.
function panoDeVela(F,ponta,miolo,moldura){
  if(miolo===vinho){
    const N=12,M=13;
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
      const a=i/N,b=(i+1)/N,u=j/M,v=(j+1)/M;
      const P=[[a,u],[b,u],[b,v],[a,v]],Q=P.map(p=>ponta(...p,-1)),R=P.map(p=>ponta(...p,1));
      const c=j===M-1||j===0?miolo:i===N-1?verm:i===0?isca:i%3?'f7e1b6':lona;
      cor(F,c);F.quad(...R);F.quad(Q[0],Q[3],Q[2],Q[1]);
      if(!i)F.quad(Q[3],Q[0],R[0],R[3]);
      if(i===N-1)F.quad(Q[1],Q[2],R[2],R[1]);
    }
    return;
  }
  const M=[.5,.5],R=[];
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    const v=j/8;
    R.push([[v,0],[1,v],[1-v,1],[0,1-v]][i]);
  }
  const rings=[1,.941,.894,.832,.79,.732,-1,-2,.137];
  const anel=(k,t)=>R.map(([x,y],i)=>{
    let u=rings[k];
    if(u===-1)u=i%4===0?(i%8===0?.443:.679):i%2===0?.347:.282;
    if(u===-2)u=i%4===0?.255:.163;
    return ponta(.5+u*(x-.5),.5+u*(y-.5),t);
  });
  for(const t of par){
    const C=ponta(...M,t);
    let P;
    for(let k=0;k<rings.length;k++){
      const A=anel(k,t);
      if(P)for(let i=0;i<32;i++){
        const j=(i+1)%32;
        const c=
          [0,proa,ouro,proa,lona,esmalte,esmalte,i%4>1?bronze:ouro,proa][k];
        cor(F,c);
        const Q=[P[i],P[j],A[j],A[i]];
        if(t<0)[Q[1],Q[3]]=[Q[3],Q[1]];
        F.quad(...Q);
      }
      P=A;
    }
    for(let i=0;i<32;i++){
      cor(F,i%8<4?isca:bronze);
      F.tri(C,P[i],P[(i+t+32)%32]);
    }
  }
  // Direita, topo e rodapé são fechados pelo vergueiro e pelo mastro.
  const P=anel(0,-1),Q=anel(0,1);
  cor(F,moldura);unir(F,P,Q,seq(32,i=>i).filter(i=>i<8||i>=16&&i<24));
}
function espicha(F,x,a,b,h,H,s=1,grande=false){
  const r=.168,y=grande?16.397:12.081,w=b-a;
  perfil(F,x,0,[[2.48,.481],[2.557,.481,carvalho],[2.655,.396,bronze],[2.713,.271,azul],[2.998,.258,cedro],[3.072,.256,ouro],
    [3.171,r,carvalho],[y-1.777,r,cedro],[y-1.702,.211,ferro],[y-1.62,.188,bronze],[y-.127,.092,mel],[y,.051,ouro]],8);
  const L=5.086+(grande?0:.181),R=L+.213;
  const superior=t=>h+(H-h)*t,inferior=t=>L+(R-L)*t;
  // Uma face do mastro coincide com a testa do pano, a outra com a escota da proa.
  const B=a+w*(grande?.743:.31);
  const curve=(u,v,t)=>{
    const f=sin(v*PI),barriga=s*(grande?.918:1.034),d=s*(1.24+(grande?.503:.216)*sin(PI*u));
    const x=a+(w+(B-b)*v)*u-barriga*f*f*(1-.471*u)+.451*f*(1-u);
    const z=t*.028+d*f*(1-.25*u)+.043*f*sin(u*6*PI);
    return [x,superior(u)*v+inferior(u)*(1-v),z];
  };
  panoDeVela(F,curve,grande?esmalte:vinho,grande?proa:vinho);
  const c=.123*s;
  placa(F,carvalho,[[a,L-c],[b,R-c],[b,R],[a,L]],-.067,.067,true,[3]);
  placa(F,cedro,[[a,h],[B,H],[B,H+c],[a,h+c]],-.067,.067,true,[3]);
  // Espicha lateral, garrunchos de bronze e olhais bordados.
  for(const i of [0,1]){
    const y=i?H+c:R,x=i?B:b;
    caixa(F,ouro,x,x+.116,y-c,y,-.066,.066,'e');
  }
  // Linhas da adriça, cruzadas na base do pé do mastro.
  for(const t of par){
    const u=grande?2.316:2.033;
    for(const l of par){
      const X=x+l*(grande?1.904:1.378),z=t*u;
      perfil(F,X,z,[[2.48,.105],[2.574,.124,cobre],[2.731,.077,ferro],[2.823,.1,ouro]],8);
      // As seções do cabo são horizontais nas sapatas e verticais na chapa do topo.
      const Y=(t<0?(grande?12.921:9.552):4.146)+(l<0?.428:0);
      const A=anel(X,2.823,z,.029,6),B=anel(X+(x-X)*.456,2.823+(Y-2.823)*.471,z*.605,.031,6);
      const C=seq(6,i=>{
        const angle=(2*i+1)*PI/6;
        return [x+.036*sin(angle),Y+t*.036*cos(angle),r*t];
      });
      cor(F,t>0?mel:carvalho);unir(F,A,B);unir(F,B,C);
    }
  }

  // Flâmula torcida, presa à virola e voltada para o mesmo bordo nos dois mastros.
  const d=grande?2.164:1.463;
  const r0=y=>.188+(.092-.188)*(y+1.62)/1.493;
  const q=v=>[x-r0(v),y+v];
  placa(F,verm,[q(-.917),[x-d*.484,y-.992],[x-d*.836,y-.848],[x-d,y-.727],[x-d*.826,y-.648],
    [x-d*1.155,y-.284],[x-d*.646,y-.452],[x-d*.412,y-.361],q(-.337)],-.026,.026,true,[8]);
}
function velaDeProa(F){
  const a=-12.767,b=-3.321,u=5.473;
  // Gurupés de seção hexagonal aparente, calçado contra a roda de proa.
  const base=x=>3.14+(-x-10.8)*.737;
  const P=[[-13.687,base(-13.687)-.081],[-10.8,base(-10.8)-.187],[-10.8,base(-10.8)+.187],[-13.687,base(-13.687)+.081]];
  placa(F,cedro,P,-.106,.106,true,[1]);
  const topo=x=>base(x)+.187-(.187-.081)*(-x-10.8)/2.887;
  placa(F,ouro,[[a-.082,topo(a-.082)],[a,topo(a)],[a,u],[a-.082,u]],-.068,.068,true,[0]);
  const q=(x,y,t)=>[a+x*(b-a)-1.122*y*sin(PI*x),u+x*((4.986-u)+y*7.412)-.287*sin(x*PI),t*.024+1.114*x*(.42+sin(y*PI))*sin(x*PI)];
  const n=12,m=8;
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const l=j/n,r=(j+1)/n,u=i/m,v=(i+1)/m;
    for(const t of par){
      const P=[q(l,u,t),q(r,u,t),q(r,v,t),q(l,v,t)];
      cor(F,i===0||i===m-1||j===n-1?proa:j===n-2?bronze:j%2?'f4dcac':lona);
      if(t<0)[P[1],P[3]]=[P[3],P[1]];
      F.quad(...P);
    }
    if(!i)F.cor(azul).quad(q(l,u,-1),q(r,u,-1),q(r,u,1),q(l,u,1));
    if(i===m-1)F.cor(azul).quad(q(r,v,-1),q(l,v,-1),q(l,v,1),q(r,v,1));
  }
  // Entalhe de proa em forma de gaivota contra o céu. Os dois lados saem da mesma tábua.
  const ave=[[-10.8,1.712],[-11.434,2.168],[-11.822,2.664],[-12.217,2.964],[-12.984,3.129],[-12.596,3.386],
    [-12.114,3.412],[-11.771,3.177],[-11.323,3.109],[-10.8,2.666]];
  placa(F,bronze,ave,-.131,.131,true,[9]);
  for(const t of par){
    const p=(c,P,a,b)=>placa(F,c,P,t<0?-b:a,t<0?-a:b,t<0,t<0?['frente']:[]);
    p(proa,[[-11.117,2.277],[-11.49,2.526],[-11.82,2.974],[-11.384,2.818],[-10.945,2.51]],.131,.209);
    p(azul,disco(-12.19,3.229,.081),.131,.167);
  }
}
function armacao(F){
  espicha(F,-3.153,-2.985,2.716,12.553,14.714,1,true);
  espicha(F,3.477,3.645,7.421,9.286,11.166,.85);
  velaDeProa(F);
  for(const t of par){
    // Dois faróis de posição da popa, acima do rumo do leme.
    const z=1.673*t;
    perfil(F,10.413,z,[[2.48,.176],[2.766,.176,proa],[2.82,.185,ouro],[2.947,.128,cedro],[3.528,.117,carvalho],[3.611,.193,cobre],
      [3.648,.186,ouro],[3.887,.214,luz],[4.015,.218,pavim],[4.066,.246,bronze],[4.245,.072,proa],[4.323,.043,ouro]],8);
    caixa(F,carvalho,10.36,10.466,2.59,2.761,t>0?.509:-1.497,t>0?1.497:-.509,t>0?'+':'-');
  }
  // Carga amarrada ao pé de vante deixa o centro e a popa para a tripulação.
  fardo(F,-5.63,2.48,1.022,1.113);fardo(F,-6.82,2.48,1.024,.83);
  tonelConv(F,-6.666,-.621,.947);tonelConv(F,-5.731,-1.114,1.146);
  for(const x of [-7.832,.033,6.22]){
    const v=x<0?1.354:x>4?2.183:2.388;
    for(const t of par){
      perfil(F,x,v*t,[[2.48,.159],[2.577,.154,ferro],[2.614,.093,bronze],[2.884,.103,carvalho],[2.921,.157,bronze],[2.979,.155,ouro]],8);
    }
  }
}
function tonelConv(F,x,z,s){F.em(0,2.48,0);tonel(F,x,z,s);F.sai();}


// Farol do Mar, Fortim do Olho e torre de maré. Apótemas e alturas no referencial de cada base.
const xisto='626374',granito='83838a',cal='d6d1bd',prata='aab2b6',zinco='526071',mar='19606a',
  eter=['94ffff',.07,1.29],cristal=['46ccde',.09,.43],fanal=['ffecad',.05,1.43];
const dadosVigia={
  farol:{r:4.799,f:3.589,g:3.53,y:14.253,d:1.631,h:19.377,p:3.267,w:3.276,s:1,rua:4.687},
  fortim:{r:4.05,f:3.416,g:3.692,y:5.823,d:1.393,h:8.552,p:3.222,w:3.116,s:.919,rua:3.991},
  torre:{r:3.014,f:2.512,g:2.861,y:4.745,d:1.077,h:7.222,p:2.738,w:2.538,s:.759,rua:3.013}
};
// Alvenaria de juntas finas. Cada fiada alterna tons na própria pele da torre.
function pedraria(F,a,b,r,n,paleta){
  const B=[granito,prata,'999598','898b94'];
  for(let i=0;i<n;i++){
    const R=anel(0,a+(b-a)*i/n,0,r,16),S=anel(0,a+(b-a)*(i+1)/n,0,r,16);
    for(let j=0;j<16;j++){
      const k=(j+1)%16,tons=paleta||B;
      cor(F,tons[(i*7+j*3+(i*j%7))%tons.length]);
      F.quad(R[j],R[k],S[k],S[j]);
    }
  }
}
function torreBaixa(F,D,tipo){
  const {r,f,y,g}=D;
  const escuro=tipo!=='farol';
  const cores=escuro?['61616a','706e73','737376','766d6c']:null;
  perfil(F,0,0,[[0,r],[.151,r,xisto],[.221,r-.044,granito],[.277,r-.066,cal],[.277,f,prata]],16,'bt');
  pedraria(F,.277,3.026,f,6,cores);
  F.em(0,.277,f);
  porta(F,0,0,0,1.705,2.261,tipo==='farol'?mar:madeira);F.sai();
  // Os contrafortes vertem para a base. O terreiro em torno da porta pertence ao piso.
  for(let i=1;i<16;i++){
    const a=i*PI/8;
    F.em(0,0,0,0,a);
    if(i%2===0){
      const u=tipo==='farol'?.844:tipo==='torre'?.261:.477;
      const L=(k,w,d)=>[[-w,k,f+d],[w,k,f+d],[w,k,f],[-w,k,f]];
      let R=L(.277,.324,u);
      for(const [v,w,b,c] of [[.592,.324,u,zinco],[.7,.281,u*.93,escuro?pedra:prata],[2.656,.221,u*.443,granito],[2.87,.182,u*.041,cal]]){
        const P=L(v,w,b);cor(F,c);unir(F,R,P,[2]);R=P;
      }
      F.quad(...R);
    }else if(i!==1&&i!==15){
      const w=tipo==='torre'?.525:.721;
      ombreira(F,oleo,0,1.214,f,w,1.338);
    }
    F.sai();
  }

  if(tipo==='farol'){
    perfil(F,0,0,[[3.026,f],[3.166,3.607,xisto],[3.294,3.54,sal],[3.682,2.962,prata],[3.811,2.962,oleo],[3.893,2.732,bronze]],16,'bt');
    pedraria(F,3.893,7.384,2.732,7,['aba9a2','c4bcb3','bfbeb1','b2b0ae']);
    perfil(F,0,0,[[7.384,2.732],[7.492,2.791,zinco],[7.624,2.794,ouro],[7.705,2.673,mar],
      [8.498,2.538,oleo],[8.633,2.562,bronze],[8.86,2.284,cal]],16,'bt');
    pedraria(F,8.86,12.684,2.284,8,['aaa8a2','b7b3aa','bfbeb1','a3a6ae']);
    for(const [a,r,b,h] of [[0,2.732,4.422,2.398],[PI/4,2.284,9.359,2.441]]){
      for(let j=0;j<4;j++){
        F.em(0,0,0,0,a+j*H);
        ombreira(F,mar,0,b,r,r*.326,h);
        F.sai();
      }
    }
    perfil(F,0,0,[[12.684,2.284],[12.809,2.481,zinco],[12.908,2.473,cobre],[13.419,2.788,mar],
      [13.831,3.331,zinco],[13.966,g,carvalho],[14.158,g,bronze],[y,g,sal]],16);
  }else{
    const h=y-1.102;
    perfil(F,0,0,[[3.026,f],[3.134,f+.07,zinco],[3.281,f+.068,prata],[3.391,f-.19,granito]],16,'bt');
    pedraria(F,3.391,h,f-.19,tipo==='torre'?1:2,cores);
    perfil(F,0,0,[[h,f-.19],[h+.087,f-.074,zinco],[h+.22,f+.023,cobre],[y-.365,g-.017,ardosia],
      [y-.166,g,granito],[y,g,pedra]],16);
    for(let j=0;j<16;j++){
      F.em(0,0,0,0,j*PI/8);
      const r=f-.19;
      if(tipo==='fortim'){
        placa(F,azul,ret(0,4.031,.178,.761),r,r+.047);
        placa(F,luz,ret(0,4.064,.071,.599),r+.047,r+.076);
      }
      F.sai();
    }
  }
}
function balcaoDaVigia(F,D,tipo){
  const {g,y,s}=D;
  if(tipo==='farol'){
    function guarda(a,b,r,d,c){
      const Q=[[a,r+d],[b,r+d],[b,r-d],[a,r-d]].map(([v,u])=>anel(0,y+v,0,u,16));
      // Corte a meia peça nos dois vãos de acesso ao sino.
      for(const R of Q){R[0]=R[0].map((v,i)=>v*.651+.349*R[1][i]);R[15]=R[15].map((v,i)=>v*.651+.349*R[14][i]);}
      cor(F,c);
      for(let j=0;j<15;j++)unir(F,Q.map(P=>P[j+1]),Q.map(P=>P[j]));
      F.quad(...Q.map(P=>P[0]));F.quad(...Q.map(P=>P[15]).reverse());
    }
    guarda(.97,1.069,g-.259,.105,bronze);guarda(.385,.471,g-.259,.077,mar);
  }
  for(let j=1;j<16;j++){
    F.em(0,y,0,0,PI*j/8);
    if(tipo==='farol'){
      const z=g-.259;
      perfil(F,0,z,[[0,.118],[.119,.118,zinco],[.252,.066,mar],[.385,.064,oleo]],8,'bt');
      perfil(F,0,z,[[.471,.064],[.781,.054,oleo],[.851,.084,bronze],[.97,.083,cobre]],8,'bt');
    }else{
      const w=g*(j===1||j===15?tipo==='torre'?.04:.079:.106);
      caixa(F,granito,-w,w,0,.652*s,g-.385,g-.193,'bt');
      caixa(F,prata,-w-.052,w+.052,.652*s,.795*s,g-.444,g-.128,'');
    }
    F.sai();
  }
}
function capelaDeLuz(F,D,tipo,p){
  const {d,y,h}=D,z=y+(tipo==='farol'?1.251:.589),u=h-(tipo==='farol'?1.569:.943);
  const alto=tipo==='farol';
  perfil(F,0,0,[[y,d+.138],[y+.097,d+.138,bronze],[y+.19,d,zinco],
    [z-.116,d,oleo],[z,d+.119,ouro],[z,d,proa]],12,'bt');
  // Vidro facetado nos doze painéis da lanterna. Glifo de éter talhado nas faces externas.
  perfil(F,0,0,[[z,d],[u,d,cristal]],12,'bt');
  for(let i=0;i<12;i++){
    const w=d*Math.tan(PI/12),a=w*.791,b=(z+u)/2,k=(u-z)*.442;
    F.em(0,0,0,0,i*PI/6);
    placa(F,proa,ret(0,b,w*1.893,k*2.227),d,d+.036);
    placa(F,eter,[[0,b-k],[-a,b-k*.66],[-a,b+k*.694],[0,b+k],[a,b+k*.694],[a,b-k*.66]],d+.036,d+.066);
    placa(F,mar,los(0,b,a*.766,k*.846),d+.066,d+.097);
    placa(F,fanal,los(0,b,a*.501,k*.61),d+.097,d+.139);
    F.sai();
  }
  perfil(F,0,0,[[u,d],[u,d+.192,oleo],[u+.169,d+.192,ouro],[u+.212,d+.364,carvalho],[u+.282,d+.423,mar],
    [h-.261,.417,alto?oleo:telha],[h-.153,.289,bronze],[h,.201,ferro]],12);
  p.foco=pt(0,(z+u)/2,0);
}
function forca(F,D,p){
  const {y,s,g}=D,z=g-.64*s;
  F.em(0,y,z,0,0,0,s);
  for(const t of par){
    caixa(F,carvalho,t*.722,t*.882,0,1.945,-.118,.118,'bt');
    placa(F,bronze,ret(.802*t,.632,.135,.187),.118,.146);
    placa(F,ferro,disco(.802*t,.632,.052,6),.146,.174);
  }
  caixa(F,cedro,-.969,.969,1.945,2.119,-.156,.156,'');
  caixa(F,ferro,-.106,.106,1.565,1.945,-.137,.165,'t');
  F.em(0,1.69,.165,H);
  perfil(F,0,0,[[0,.079],[.119,.079,bronze]],8,'bt');
  F.sai();F.sai();
  p.sino=pt(0,y+1.69*s,z+.284*s);
}
function campana(F,s){
  F.em(0,0,0,0,0,0,s);
  caixa(F,cobre,-.108,.108,-.166,.101,0,.135,'b');
  perfil(F,0,.222,[[-1.197,.041],[-1.128,.091,cobre],[-1.042,.046,ouro],[-.981,.039,cobre],[-.981,.457,carvalho],[-.899,.483,ouro],
    [-.831,.429,bronze],[-.76,.362,ouro],[-.498,.322,cobre],[-.446,.335,ouro],[-.373,.315,bronze],[-.272,.192,cobre],[-.166,.141,ouro]],12,'');
  F.sai();
}
function bandeira(F,D){
  const {w,p}=D;
  perfil(F,0,0,[[0,.128],[.179,.128,ouro],[.26,.079,madeira],[p-.186,.079,cedro],[p-.118,.112,cobre],[p,.031,ouro]],8);
  const u=p-.383,h=w*.484;
  for(const v of [u,u-h])caixa(F,lona,.079,.191,v-.026,v+.026,-.023,.023,'de');
  // O cabo corre na face do punho. A bainha de cor clara permanece visível nos três sinais.
  caixa(F,sal,.191,.276,u-h-.051,u+.051,-.036,.036,'');
  const L=[[.276,0,0],[w*.224,.082,.179],[w*.482,-.163,.326],[w*.734,-.211,.081],[w,.059,-.116]];
  const contorno=(i,t)=>{const [x,y,z]=L[i];return [x,u+y-h*t,z];};
  const marca=F.c.length;
  for(let i=0;i<4;i++){
    const ponto=(i,t,m)=>{const q=contorno(i,t);q[2]+=m*.027;return q;};
    for(const t of par){
      const Q=[ponto(i,1,t),ponto(i+1,1,t),ponto(i+1,0,t),ponto(i,0,t)];
      F.cor('ffffff',0,.185);F.quad(...(t<0?Q.reverse():Q));
    }
    for(const t of [0,1]){
      const Q=[ponto(i,t,-1),ponto(i+1,t,-1),ponto(i+1,t,1),ponto(i,t,1)];
      F.cor('ffffff',0,.135);F.quad(...(t?Q:Q.reverse()));
    }
  }
  const a=contorno(4,0),b=contorno(4,1);
  F.quad([b[0],b[1],b[2]-.027],[a[0],a[1],a[2]-.027],[a[0],a[1],a[2]+.027],[b[0],b[1],b[2]+.027]);
  return marca;
}
function vigia(F,p,cen){
  const tipo=p.tipo||p.k,D=dadosVigia[tipo];
  const {g,s,y,h,r,w}=D;
  torreBaixa(F,D,tipo);balcaoDaVigia(F,D,tipo);capelaDeLuz(F,D,tipo,p);forca(F,D,p);
  const L=new B.Forma(315),C=new B.Forma(316),marca=bandeira(L,D);campana(C,s);
  p.base=[anel(0,0,0,r,16).map(([x,y,z])=>pt(x,y,z))];
  p.ancoras={galeria:pt(0,y,g-.582*s),foco:p.foco,haste:pt(0,h,0),sino:p.sino,entrada:pt(0,.277,D.f+.364),
    pano:[pt(.191,h+D.p-.383,0),pt(.191,h+D.p-.383-.484*w,0)]};
  Object.assign(p,p.ancoras);
  p[tipo]={base:p.base,...p.ancoras};
  p.heroi=pt(1.336,0,D.rua+.91);
  p.montarSinal=raiz=>{
    const A=grupo(raiz,'Sinais de maré'),flamula=malha(A,L,'Cor de passagem',cen?.mat),sino=malha(A,C,'Sino da Vigia',cen?.mat);
    flamula.position.copy(p.haste);sino.position.copy(p.sino);
    const cor=flamula.geometry.attributes.color;
    const cores={verde:B.rgb('31db73'),amarelo:B.rgb('ffcf33'),vermelho:B.rgb('ff4139')};
    let anterior;
    function atualizar(sinal='verde',vento=0,angulo=0){
      if(!Object.hasOwn(cores,sinal))sinal='verde';
      if(anterior!==sinal){
        for(let j=marca;j<L.c.length;j++)cor.array[j]=L.c[j]*cores[sinal][j%3];
        cor.needsUpdate=true;anterior=sinal;
      }
      flamula.rotation.y=vento;sino.rotation.z=Math.max(-.266,Math.min(.266,angulo));
    }
    atualizar();
    return {grupo:A,malhas:[flamula,sino],bandeira:flamula,sino,atualizar};
  };
}

B.MARCOS.x30=function(cen,F,p){
  const fazer={moeda,recife,cobranca,escolta,vigia,farol:vigia,torre:vigia,fortim:vigia}[p.k];
  if(!fazer)return;
  const L=new B.Forma(301173);L.va=.035;
  fazer(L,p,cen);
  if(p.k!=='escolta')volume(p,L);
  if(fazer===vigia){
    const D=dadosVigia[p.tipo||p.k],z=p.sino.z+D.s*(.222+.483);
    p.limites.max.y=D.h+D.p;p.limites.max.z=Math.max(p.limites.max.z,z);
    p.raio=Math.max(p.raio,Math.hypot(D.w,.143),Math.hypot(z,.786*D.s));
    p.curso={min:p.limites.min,max:p.limites.max,anguloSino:.266};
  }
  if(p.k!=='escolta')F.gruda(L);
};
})(window.BT);
