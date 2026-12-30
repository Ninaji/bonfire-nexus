// X28 • Procissão Branca. PROPOSTA de campanha, floresta de Shi-no-mori.
// +Z é a vista de chegada. Métodos de corte da oficina de X27.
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

const magnolia='ffda9d',pinho='e9b073',cerne='bb7248',cedro='86523d',sombra='4d3132',breu='241f2b',
  linho='fff5dc',neve='fffcf1',seda='f1e6d4',areia='dbc3a8',
  cal='dfd8c8',pedra='b0aca4',base='818284',fundo='4c4b57',
  palha='e4bd78',ouro=['ffce72',.26,.09],latao=['d9964a',.28],bronze=['a86639',.39],
  tinta='28313d',fuligem='313744',verde='184349',jade='2b7b77',azinho='70b4a3',mare='245f62',
  telha='31484f',lousa='465f67',marfim=['ffedbb',0,.17],luz=['ffc25e',0,1.38],papel=['ffe492',0,1.05],
  aceito=['acfff0',0,.26],perola=['fffaf0',0,.17],cinabrio='b13137';
function completar(p,forma,t){
  p.base=forma.map(([x,z])=>pt(x,0,z));
  p.ancoras={frente:pt(0,0,t),cantos:p.base};
}
function fita(F,c,P,z,e=.028,verso=true,omitir=[]){placa(F,c,P,z,z+e,verso,omitir);}
// Pluma talhada. A nervura é uma dobra contínua entre as duas barbas.
// Nas aplicações, o dorso assenta na superfície onde foi bordada.
function pena(F,x,y,z,a,s=1,livre=false,clara=true){
  F.em(x,y,z,0,0,a,s);
  const U=[[0,0,.018,.018],[.026,.19,.108,.084],[.041,.34,.162,.137],[.049,.39,.069,.152],
    [.051,.394,.166,.153],[.055,.51,.175,.148],[.051,.526,.173,.083],[.044,.564,.166,.142],
    [.016,.72,.132,.12],[-.039,.861,.083,.076],[-.132,1,0,0]];
  for(const d of par)for(let i=1;i<U.length;i++){
    const ajustar=(q,t)=>[q[0]+d*q[d<0?2:3]*t,q[1],t||q[1]===1?0:.027];
    const a=ajustar(U[i-1],0),b=ajustar(U[i-1],1),c=ajustar(U[i],1),e=ajustar(U[i],0);
    cor(F,clara?(d<0?(i<5?'89bfc7':aceito):i<4?'bfbfdd':perola):(d<0?verde:jade));
    F.quad(...(d>0?[a,b,c,e]:[e,c,b,a]));
    if(livre){
      const u=a.slice(),v=e.slice();u[2]=u[1]===1?0:-.027;v[2]=v[1]===1?0:-.027;
      cor(F,d>0?azinho:linho);F.quad(...(d<0?[u,b,c,v]:[v,c,b,u]));
      if(i===1)F.tri(...(d<0?[u,b,a]:[a,b,u]));
    }
  }
  F.sai();
}
// Lanternas-de-Penas. Nervuras e aros fazem parte do perfil do papel encerado.
function chochin(F,x,y,z,s=1,simples=false){
  F.em(x,y,z,0,0,0,s);
  const l=simples?8:10;
  perfil(F,0,0,[[0,.016],[.16,.016,linho],[.16,.09,ouro],[.22,.09,mare],[.22,.188,tinta],
    [.31,.188,latao],[.36,.245,luz],[.50,.305,papel],[.535,.31,pinho],[.84,.31,luz],[.875,.305,pinho],
    [1.01,.245,papel],[1.06,.188,luz],[1.145,.188,mare],[1.17,.188,ouro],[1.17,.025,tinta],[1.38,.025,latao]],l,'t');
  if(!simples)pena(F,0,.51,.31,-.09,.33);
  F.sai();
}
// Karahafu sobre o acesso. A frente se abre a partir da aresta da mesma telha.
// O arco fica cada vez mais raso até desaparecer na cumeeira.
function frontao(F,P,y,z){
  const flecha=[4.664,4.381,3.537,2.326,1.382,.884,.729,.624,0];
  const base=y+.442;
  const arco=(A,f)=>A.map(([x,h,u],i)=>{
    const d=Math.abs(i-16),r=flecha[d]||0;
    return [x,h+r*f,u];
  });
  const B=arco(P,1);
  let ultimo=P;
  for(const [alt,saia,tom] of [[.839,0,verde],[.737,.093,ouro],[.55,.121,cerne],
    [.435,.211,magnolia],[.363,.236,ouro],[.114,.225,mare],[.069,.138,latao],[0,0,telha]]){
    const C=B.map(([x,h,u],i)=>{
      const k=Math.min(1,(h-P[i][1])/1.25);
      return [x,h-k*alt,u+k*saia];
    });
    cor(F,tom);
    for(let i=8;i<24;i++)F.quad(ultimo[i],ultimo[i+1],C[i+1],C[i]);
    ultimo=C;
  }
  // A flor de magnólia fica presa ao painel, no mesmo eixo do selo de baixo.
  F.em(0,base+1.722,z);
  placa(F,latao,disco(0,0,1.289,16),0,.061);
  placa(F,verde,disco(0,0,1.187,16),.061,.099);
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,0,j*PI/4);
    placa(F,j%2?linho:neve,[[0,.247],[.17,.466],[.257,.756],[.207,.917],[.034,1.042],
        [-.148,.948],[-.245,.759],[-.174,.542]],.099,.191);
    placa(F,j%2?azinho:areia,[[0,.349],[.088,.648],[-.018,.85],[-.073,.694]],.191,.21);
    F.sai();
  }
  placa(F,ouro,disco(0,0,.21),.099,.248);
  placa(F,mare,disco(0,0,.134),.248,.279);
  F.sai();
  for(const t of par){
    const P=[[1.417,.646],[1.918,.427],[2.91,.197],[3.64,.198],[3.042,.326],[1.81,.785]];
    placa(F,ouro,P.map(([x,h])=>[x*t,h+base]),z,z+.063);
    placa(F,marfim,los(1.595*t,base+1.061,.214,.142),z,z+.075);
  }
  return arco;
}
// A borda de cada água sobe nas pontas. As nervuras descem a partir da cumeeira.
// A moldura da base, o avesso do beiral e as fiadas partilham a mesma borda.
function telhado(F,w,d,y,h,escuro=false){
  const n=escuro?32:26,m=escuro?14:12;
  const an=(x,z,a,b,r=0)=> {
    const lado=(p,i,N)=>p*(2*i/N-1),alt=(u,v,i)=>a+b*Math.pow(Math.max(0,(Math.abs(u/x)+Math.abs(v/z)-1.59)/.41),2)
      +(i%2?r:0);
    const P=[];
    for(const t of [1,-1]){
      for(let i=0;i<n;i++){const u=t*lado(x,i,n);P.push([u,alt(u,z,i),z*t]);}
      for(let i=0;i<m;i++){const v=t*lado(z,i,m);P.push([x*t,alt(x,v,i),-v]);}
    }
    return P;
  };
  let A=an(w*.886,d*.828,y,0);
  cor(F,cedro);F.tri(A[0],A[n+m],A[n]); // piso do forro, visto de baixo
  F.tri(A[0],A[2*n+m],A[n+m]);
  const volta=(P,c,variar=false)=>{
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      cor(F,variar&&(i+5)%4<2?(escuro?'313e4e':'374f57'):c);F.quad(A[i],A[j],P[j],P[i]);
    }
    A=P;
  };
  const b=escuro?.97:.75,q=w-d*.85;
  volta(an(w-.17,d-.16,y-.078,b*.82),cerne);
  volta(an(w-.095,d-.085,y-.046,b*.94),magnolia);
  volta(an(w-.09,d-.08,y+.07,b*.94),sombra);
  volta(an(w-.065,d-.055,y+.135,b*.98),latao);
  volta(an(w-.045,d-.03,y+.29,b*.99),verde);
  volta(an(w,d,y+.352,b),ouro);
  volta(an(w,d,y+.442,b,.046),escuro?fuligem:lousa);
  const arco=escuro?frontao(F,A,y,d):null;
  if(arco)A=arco(A,1);
  for(const [t,r] of [[.21,.076],[.47,.226],[.68,.433],[.87,.747],[1,1]]){
    const X=w+(q-w)*t,Z=d+(.22-d)*t;
    const P=an(X,Z,y+.442+(h-.442)*r,b*(1-t)**4,t===1?0:.078);
    volta(arco?arco(P,1-t**1.55):P,escuro?'262e3c':telha,true);
  }
  // A cumeeira é uma peça só, com pontas de madeira viradas para o céu.
  cor(F,escuro?fuligem:telha);F.quad(A[0],A[n],A[n+m],A[2*n+m]);
  const R=y+h;
  for(const [Y,l,C] of [[.116,.22,escuro?tinta:verde],[.177,.203,latao],[.33,.18,escuro?fuligem:lousa]]){
    const a=Y===.116?0:Y===.177?.116:.177;
    caixa(F,C,-q,q,R+a,R+Y,-l,l);
  }
  for(const t of par){
    const X=u=>t*(q+u);
    const ponta=[[0,0],[.36,.04],[.84,.34],[.89,.71],[.12,.415],[0,.33]].map(([x,v])=>[X(x),R+v]);
    placa(F,escuro?verde:mare,ponta,-.17,.17,true,[5]);
    for(const u of par){
      F.em(0,0,0,0,u===1?0:PI);
      placa(F,ouro,los(X(.41)*u,R+.292,.15,.105),.17,.208);F.sai();
    }
  }
}
// Travessas em balanço. O corpo da coluna termina na primeira mão-francesa.
function coluna(F,x,z,y,Y,s=1){
  F.em(x,y,z,0,0,0,s);
  const h=(Y-y)/s;
  let a=0;
  for(const [b,r,c] of [[.166,.333,pedra],[.229,.314,cal],[.47,.24,verde],[.52,.24,ouro],[h-.64,.215,magnolia],
     [h-.56,.236,cerne],[h-.51,.253,latao],[h-.35,.353,cedro],[h-.23,.444,pinho],[h-.17,.471,verde],[h,.586,cerne]]){
    const topo=a<.52?'b':a===.52?'bt':'t';
    const l=Math.min(r,.303);
    caixa(F,c,-r,r,a,b,-l,l,topo);
    a=b;
  }
  for(const u of par){
    F.em(0,0,0,0,u<0?PI:0);
    if(u*z>0){caixa(F,cerne,-.037,.037,.52,h-.64,.215,.237,'bt-');}
    placa(F,ouro,los(0,.338,.119,.103),.24,.263);
    placa(F,ouro,ret(0,h-.085,.205,.102),.303,.342);
    F.sai();
  }
  F.sai();
}
function travessas(F,x,z,y,Y,w){
  for(const u of par)caixa(F,cedro,-w,w,y,Y,u*z-.32,u*z+.32,'t');
  for(const t of [-x,-x/2,0,x/2,x])caixa(F,cerne,t-.19,t+.19,y+.044,Y,-z+.32,z-.32,'t-+');
  const n=Math.floor(w*4);
  for(let i=0;i<n;i++){
    const t=(i+.5)*2*w/n-w;
    caixa(F,magnolia,t-.111,t+.111,Y,Y+.135,-z-1.005,z+1.005,'t');
    for(const d of par){
      if(d<0&&w>10&&i%2)continue;
      F.em(0,0,0,0,d<0?PI:0);placa(F,latao,ret(t*d,Y+.068,.118,.095),z+1.005,z+1.041);F.sai();
    }
  }
}
// Painel translúcido de papel. Réguas dos dois lados, encaixadas nas longarinas.
function shoji(F,x,z,w,y,Y,n=5,verso=true){
  const b=y+.64,h=Y-b;
  F.em(x,0,z);
  caixa(F,cedro,-w/2,w/2,y,b,-.079,.079,'bed');
  caixa(F,marfim,-w/2,w/2,b,Y,-.029,.029,'bted');
  for(const t of verso?par:[1]){
    F.em(0,0,0,0,t<0?PI:0);
    for(let i=0;i<=3;i++){
      const u=b+i*h/3;caixa(F,cerne,-w/2,w/2,u-(i?.059:0),u+(i===3?0:.059),.029,.075,'-ed'+(i===0?'b':i===3?'t':''));
      if(i===3)break;
      for(let j=1;j<n;j++){
        const v=w*(j/n-.5);
        caixa(F,pinho,v-.032,v+.032,u+.059,u+h/3-.059,.029,.064,'-bt');
      }
    }
    for(let j=0;j<n;j++){
      const v=w*((j+.5)/n-.5);
      placa(F,cerne,ret(v,y+.31,w/n-.065,.45),.079,.103);
    }
    F.sai();
  }
  F.sai();
}

// Nó de luto com duas laçadas e dois fios soltos.
function luto(F,x,y,z){
  F.em(x,y,z);
  for(const d of par)caixa(F,linho,d*.037,d*.215,-.062,.062,-.022,0,d<0?'d-':'e-');
  placa(F,seda,ret(0,0,.398,.124),0,.044);
  for(const t of par){
    placa(F,linho,[[t*.052,.018],[t*.153,.062],[t*.195,.03],[t*.182,-.034],[t*.052,-.017]],.044,.081,false,[4]);
    placa(F,neve,[[t*.024,-.06],[t*.051,-.06],[t*.22,-.319],[t*.202,-.53],[t*.127,-.557],[t*.152,-.318]],.053,.076,true,[0]);
  }
  placa(F,perola,ret(0,0,.104,.12),.044,.101);
  F.sai();
}
// O tinteiro sob uma pena é o selo dos escribas, do lado de fora da Casa.
function timbre(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  placa(F,linho,[[-.25,-.421],[.25,-.421],[.33,-.242],[.207,-.13],[-.207,-.13],[-.33,-.242]],0,.018);
  placa(F,ouro,ret(0,-.085,.402,.068),0,.018);
  placa(F,verde,los(0,-.28,.113,.079),.018,.033);
  pena(F,-.276,.055,0,-.88,.84);
  F.sai();
}
function sandalias(F,x,y,z){
  for(const d of par){
    F.em(x+d*.112,y,z,0,.106*d);
    const contorno=[[-.055,-.18],[.055,-.18],[.085,-.115],[.067,.027],[.087,.104],[.067,.166],[0,.196],[-.067,.166],[-.087,.104],[-.067,.027],[-.085,-.115]];
    horizontal(F,cerne,contorno,0,.025);horizontal(F,palha,contorno,.025,.049);
    for(const k of [-.125,-.082,.102,.145])trama(F,k);
    // Duas tiras em V. Os extremos repousam na trama, com altura para o pé.
    for(const s of par){
      cor(F,verde);
      const P=[[s*.054,.049,.054],[s*.048,.11,-.008],[0,.092,-.063],[0,.049,-.063]];
      const J=P.map(([x,y,z])=>[x+s*.018,y,z-.009]);
      for(let i=1;i<P.length;i++){
        const Q=[P[i-1],P[i],J[i],J[i-1]];
        F.quad(...(s===1?Q.reverse():Q));
      }
    }
    F.sai();
  }
  function trama(F,k){caixa(F,magnolia,-.06,.06,.049,.059,k-.007,k+.007);}
}
function balcao(F,p){
  const y=.46;
  F.em(0,y,2.84);
  for(const t of par){
    caixa(F,cedro,1.396*t,1.633*t,0,.805,-.32,.322,'bt');
    caixa(F,verde,1.397*t,1.632*t,0,.122,.322,.361,'b-');
    placa(F,latao,los(1.52*t,.319,.075,.095),.322,.357);
  }
  caixa(F,cerne,-1.396,1.396,.271,.798,.074,.257,'ed');
  placa(F,verde,ret(0,.532,2.52,.34),.257,.276);
  for(let i=-3;i<=3;i++)placa(F,i===0?linho:ouro,los(.352*i,.532,.093,.106),.276,.295);
  caixa(F,sombra,-1.782,1.782,.805,.902,-.48,.48,'t');
  caixa(F,pinho,-1.798,1.798,.902,.976,-.486,.486,'');
  // Registro aberto em duas folhas. Os sinais são manchas de tinta e dois selos.
  F.em(-.57,.976,.012,0,-.098);
  caixa(F,verde,-.461,.461,0,.032,-.31,.31);
  for(const t of par){
    caixa(F,palha,.012*t,.442*t,.032,.08,-.29,.29);
    caixa(F,linho,.012*t,.442*t,.08,.092,-.29,.29);
    for(let i=0;i<6;i++)for(const d of [0,1]){
      const L=.117+(i*7%4)*.015;
      const x=t*(i*.056+.084);
      caixa(F,tinta,x-.007,x+.007,.092,.1,-.236+.208*d,-.236+.208*d+L);
    }
    caixa(F,cinabrio,.304*t,.385*t,.092,.101,.151,.231);
  }
  F.sai();
  perfil(F,.206,-.051,[[.976,.098],[1.026,.119,tinta],[1.089,.102,mare],[1.103,.064,verde],
   [1.135,.064,ouro],[1.135,.044,tinta],[1.109,.044,breu]],8);

  // Apoio de porcelana para pincel de pelo escuro.
  for(const x of [.56,.749])caixa(F,azinho,x-.03,x+.03,.976,1.042,-.108,.064);
  F.em(.368,1.042+.025/cos(PI/8),-.023,0,0,-H);F.em(0,0,0,0,PI/8);
  perfil(F,0,0,[[0,.003],[.09,.032,breu],[.131,.032,linho],[.14,.025,ouro],[.192,.025,cerne],[.381,.025,cerne],[.48,.025,cerne],[.504,.025,tinta]],8,'');
  F.sai();F.sai();
  sandalias(F,1.213,.976,.036);
  F.sai();
  p.mesa={...pt(-1.389,1.436,2.84),largura:.528,profundidade:.76,livre:[-1.653,-1.125,2.46,3.22],tampo:[-1.798,1.798,2.354,3.326]};
  p.registro=pt(-.57,1.528,2.852);p.tinteiro=pt(.206,1.569,2.789);p.sandalias=pt(1.213,1.436,2.876);
}
// Cordão duplo com folga entre os nós. A campânula de bronze fica sem badalo.
function cortina(F,y,z){
  F.em(0,y,z);
  for(const t of par){
    const P=[[-2.04,0],[-1.89,-.326],[-1.34,-.535],[-.73,-.65],[-.082,-.681],[.082,-.681],[.73,-.65],[1.34,-.535],[1.89,-.326],[2.04,0]];
    const tecido=(t>0?linho:magnolia);
    const frente=P.map(([x,a])=>[x,a,t*.044]),verso=P.map(([x,a])=>[Math.abs(x)===.082?x:x*.986,a*.94,t*.044]);
    for(let i=1;i<P.length;i++){
      if(i===5)continue;
      const [a,b,c,d]=[frente[i-1],frente[i],verso[i],verso[i-1]];
      cor(F,tecido);F.quad(...(t===1?[a,b,c,d]:[d,c,b,a]));
    }
  }
  for(const t of par)for(const [x,h] of [[.73,-.65],[1.34,-.535],[1.89,-.326]]){
    F.em(x*t,h,.044);
    pena(F,0,0,0,PI+t*.183,x>1?.424:.536,true);
    F.sai();
  }
  caixa(F,ouro,-.082,.082,-.716,-.62,-.082,.082,'');
  perfil(F,0,0,[[-1.133,.181],[-1.083,.178,ouro],[-1.039,.138,bronze],[-.875,.119,latao],[-.829,.073,ouro],
    [-.801,.026,bronze],[-.716,.026,linho]],10,'bt');
  F.sai();
}
function recado(F,p){
  const Z=-1.35,H0=.46,W=8.55,D=3.75;
  completar(p,[[-W,Z+D],[-4.02,Z+D],[-4.02,4.12],[4.02,4.12],[4.02,Z+D],[W,Z+D],[W,Z-D],[-W,Z-D]],4.12);
  p.guarda={...pt(2.393,H0,.622),largura:1.1,altura:2.35};
  p.troca=par.map(t=>pt(t*2.528,.34,3.222));
  p.fileiras=[5.2,7.35].map(z=>({...pt(0,0,z),largura:11,profundidade:1.5}));
  p.soleira={...pt(0,.34,3.222),largura:7.8,profundidade:1.36};
  F.em(0,0,Z);
  caixa(F,base,-W,W,-.33,.104,-D,D);
  caixa(F,pedra,-W,W,.104,.287,-D,D);
  caixa(F,cal,-W,W,.287,.349,-D,D);
  caixa(F,cedro,-W,W,.349,.392,-D,D);
  for(let i=0;i<14;i++){
    const z=(i/7-1)*D,d=D/7;
    caixa(F,i%2?pinho:magnolia,-W,W,.392,H0,z,z+d,'b'+(i?'-':''));
  }
  // Leito do balcão ligado ao alpendre por pedra. A pedra da rua termina em Z4,12.
  caixa(F,pedra,-4.02,4.02,-.33,.149,D,5.47,'b-');
  caixa(F,cal,-3.99,3.99,.149,.204,D,5.47,'b-');
  caixa(F,cedro,-3.94,3.94,.204,.302,D,5.268,'b-');
  caixa(F,pinho,-3.9,3.9,.302,.34,D,5.264,'b-');
  caixa(F,cerne,-1.992,1.992,.34,.46,D,4.892,'b-');
  for(const t of par){
    for(const x of [-7.12,-3.45,3.45,7.12])coluna(F,x,2.65*t,H0,3.932);
    // Somente o vão central e os dois extremos recebem papel iluminado.
    F.em(7.12*t,0,0,0,t*H);
    shoji(F,0,0,4.87,.98,3.292,8);
    caixa(F,sombra,-2.31,2.31,.46,.98,-.113,.113,'bt');
    F.sai();
    for(const z of [-2.65,2.65]){
      const x=5.285*t;
      shoji(F,x,z,3.24,.98,3.292,5);
      caixa(F,sombra,x-1.48,x+1.48,.46,.98,z-.154,z+.154,'bt');
    }
    F.em(5.285*t,0,2.847);
    fita(F,verde,[[-.852,3.932],[.852,3.932],[.852,1.881],[.621,1.808],[.03,1.879],[-.807,1.763]],0,.047,true,[0]);
    for(const d of par)placa(F,azinho,ret(.738*d,2.853,.061,1.928),.047,.061);
    placa(F,ouro,ret(0,2.032,1.381,.046),.047,.059);timbre(F,0,2.775,.047,1.087);
    F.sai();
    luto(F,t*3.45,1.46,2.887);
    chochin(F,t*2.477,2.552,2.8);

  }
  shoji(F,0,-2.65,6.47,.98,3.292,12);
  caixa(F,sombra,-3.105,3.105,.46,.98,-2.81,-2.49,'bt');
  travessas(F,7.12,2.65,3.932,4.245,8.164);
  cortina(F,3.932,2.725);
  telhado(F,9.45,4.62,4.38,2.757);
  F.sai();
  balcao(F,p);
}

// Voto no centro. Os contornos recortados sobrevivem à leitura do verso.
// Cada vão deixa o número de penas da sua posição no caminho.
function travessaBranca(F){
  const W=6.65, X=[-W,-6.08,-5.07,-3.65,0,3.65,5.07,6.08,W];
  const curva=[.55,.312,.112,.023,0,.023,.112,.312,.55];
  const linhas=[[0,.318,magnolia],[.352,.318,neve],[.426,.332,latao],[.614,.366,verde],[.672,.388,ouro],[.793,.408,tinta]];
  const P=(i,j,d)=>[X[i],7.93+linhas[j][0]+curva[i],linhas[j][1]*d];
  for(let i=0;i<X.length-1;i++){
    cor(F,magnolia);F.quad(P(i,0,-1),P(i+1,0,-1),P(i+1,0,1),P(i,0,1));
    for(let j=1;j<linhas.length;j++)for(const d of par){
      cor(F,linhas[j][2]);
      const q=[P(i,j-1,d),P(i+1,j-1,d),P(i+1,j,d),P(i,j,d)];
      F.quad(...(d===1?q:q.reverse()));
    }
    cor(F,telha);F.quad(P(i,5,1),P(i+1,5,1),P(i+1,5,-1),P(i,5,-1));
  }
  for(const d of par){
    const i=d<0?0:X.length-1;
    for(let j=1;j<linhas.length;j++){
      cor(F,linhas[j][2]);F.quad(P(i,j-1,d),P(i,j-1,-d),P(i,j,-d),P(i,j,d));
    }
  }
}
// Encontro do capitel com a face curva do remate.
function cabeca(F){
  const ponta=7.93+.112,altura=x=>ponta-(5.07-x)*(.112-.023)/(5.07-3.65);
  placa(F,linho,[[4.409,7.341],[4.991,7.341],[4.991,7.776],[4.409,7.776]],-.262,.262,true,[0,2]);
  placa(F,magnolia,ret(4.7,7.813,.728,.074),-.301,.301,true,[]);
  placa(F,linho,[[4.337,7.85],[5.063,7.85],[5.063,altura(5.063)],[4.337,altura(4.337)]],-.291,.291,true,[0,2]);
}
function lateral(F,x){
  // Dois consoles presos à parede plana do fuste.
  placa(F,cerne,[[5.037,3.122],[5.321,3.29],[5.695,3.522],[5.037,3.522]],-.107,.107,true,[2,3]);
  caixa(F,linho,5.037,6.202,3.522,3.706,-.117,.117,'e');
  caixa(F,ouro,6.202,6.283,3.54,3.689,-.105,.105,'e');
  chochin(F,x,3.522-1.38*1.218,0,1.218,true);
  for(const t of par){
    F.em(x,0,0,0,t===1?0:PI);
    pena(F,0,.51*1.218+3.522-1.38*1.218,.31*1.218,-.09,.41);
    F.sai();
  }
}
function soleiraTorii(F,x,apoio){
  caixa(F,base,x-.54,x+.54,-.578+apoio,.106+apoio,-.54,.54);
  const A=[[.106+apoio,.512],[.239+apoio,.512,cal],[.342+apoio,.447,pedra],[.427+apoio,.447,cal],
    [.427+apoio,.39,verde],[.748+apoio,.39,mare],[.796+apoio,.39,ouro],[.84+apoio,.337,verde],
    [1.232,.337,neve],[1.232,.362,mare],[1.273,.362,ouro],[1.473,.362,linho],[1.515,.362,mare],[1.515,.337,mare],
    [5.996,.337,neve],[6.054,.364,ouro],[6.13,.37,verde],[6.218,.364,linho],[6.768,.35,linho]];
  perfil(F,x,0,A,8,'bt');
  // Veio e cinta de luto, nas duas faces onde não estão os consoles.
  for(const t of par){
    F.em(x,0,0,0,t===1?0:PI);
    placa(F,areia,[[-.086,1.68],[-.06,1.77],[-.08,3.649],[-.11,4.668],[-.109,3.648],[-.08,1.742]],.337,.349);
    placa(F,'e2d5bd',[[.064,3.719],[.068,5.801],[.112,5.511],[.085,5.202]],.337,.349);
    placa(F,ouro,los(0,.596+apoio,.104,.104),.39,.413);
    placa(F,verde,los(0,1.372,.126,.13),.362,.392);
    placa(F,ouro,los(0,1.372,.067,.069),.392,.41);
    for(const b of par){
      const P=[[.022,1.306],[.103,1.306],[.22,1.088],[.191,.881],[.087,.796],[.137,1.082]];
      placa(F,neve,P.map(([x,y])=>[x*b,y]),.413,.441,true,[0]);
      caixa(F,cerne,.025*b,.048*b,1.306,1.324,.392,.441,'-b');
    }
    F.sai();
  }
}
function repouso(F,p,x){
  const Y=.184,h=p.pes[0].y;
  F.em(0,h,0);
  caixa(F,base,x-.414,x+.414,-.314,.106,.54,1.236,'b-');
  caixa(F,cal,x-.414,x+.414,.106,Y,.575,1.236);
  const z=.904;
  if(p.ordem===1){
    perfil(F,x,z,[[Y,.176],[.289,.176,verde],[.32,.176,ouro],[.378,.236,neve],[.54,.265,perola],
      [.796,.265,seda],[.94,.236,neve],[.972,.182,perola],[1.042,.182,verde],[1.066,.182,latao]],8);
    F.em(x,0,z);
    fita(F,cedro,[[-.154,1.066],[-.154,1.221],[-.076,1.308],[.076,1.308],[.154,1.221],[.154,1.066],
      [.112,1.066],[.112,1.19],[.054,1.268],[-.054,1.268],[-.112,1.19],[-.112,1.066]],-.023,.046,true,[5,11]);
    pena(F,0,.541,.265,-.035,.256,false,false);
    F.sai();p.esquecida=pt(x,Y+h,z);
  }
  if(p.ordem===4){
    perfil(F,x,z,[[Y,.259],[.284,.259,pedra],[.365,.184,cal],[.744,.184,linho],[.809,.276,pedra],
      [.947,.276,cal],[.947,.218,magnolia],[.886,.199,areia]],8);
    horizontal(F,perola,[[x-.157,z],[x-.044,z-.079],[x+.101,z-.077],[x+.175,z+.005],[x+.055,z+.086],[x-.097,z+.078]],.886,.909);
    horizontal(F,ouro,[[x-.112,z],[x+.007,z-.015],[x+.108,z+.005],[x-.005,z+.018]],.909,.92);
    p.quarto=pt(x,.886+h,z);
  }
  F.sai();
}
function torii(F,p){
  const j=p.ordem,a=p.lado===-1?-1:1;
  if(!(j>=1&&j<=7&&Number.isInteger(j)))throw Error('Ordem esperada de 1 a 7');
  p.vao={largura:8.2,altura:6.35};p.pes=[];p.penas=[];
  p.voto=['silêncio','paciência','humildade','lembrança','reparo','despedida','aceite'][j-1];
  for(const t of par){
    const x=t*4.7,h=p.cotas?.[t===1?1:0]||0;
    soleiraTorii(F,x,h);
    p.pes.push({...pt(x,h,0),largura:1.08,profundidade:1.08,profundidadeBase:.578});
    F.em(0,0,0,0,t===1?0:PI);
    if(j!==7||a!==t)lateral(F,5.806);
    cabeca(F);
    F.sai();
  }
  travessaBranca(F);
  // Fio de palha torcido sob a travessa. Deixa suficiente altura para a câmera.
  const catenaria=[[-3.918,6.768],[-3.302,6.702],[-2.279,6.642],[-1.023,6.598],[0,6.585],
    [1.023,6.598],[2.279,6.642],[3.302,6.702],[3.918,6.768]];
  let ultimo;
  for(const [i,[x,y]] of catenaria.entries()){
    const U=[[x,y,.143],[x,y,.222],[x,y-.062,.222],[x,y-.062,.143]];
    if(i===0||i===8)for(const q of U)if(q[1]<y){q[0]+=(i===0?-.061:.061);q[1]=y;}
    if(ultimo){cor(F,i%2?palha:magnolia);unir(F,ultimo,U);}
    ultimo=U;
    if(i===0||i===8||i===4)continue;
    const d=x>0?1:-1;
    const pts=[[0,0],[.019,-.007],[.128,-.04],[.082,-.062],[.182,-.115],[.019,-.166],[-.098,-.101],[-.043,-.076],[-.142,-.033]];
    placa(F,neve,pts.map(([u,v])=>[x+u*d,y+v-.062]),.145,.219,true);
  }
  caixa(F,linho,-5.942,5.942,6.768,7.341,-.39,.39,'');
  for(const t of par){
    caixa(F,ouro,5.942*t,6.031*t,6.794,7.312,-.344,.344,t===1?'e':'d');
    F.em(0,0,0,0,t===1?0:PI);
    for(const u of par){
      placa(F,cerne,[[4.143*u,6.886],[4.28*u,6.829],[4.28*u,7.304],[4.143*u,7.304]],.39,.445);
      placa(F,ouro,los(5.413*u,7.039,.191,.146),.39,.423);
    }
    placa(F,verde,ret(0,7.051,7.391,.427),.39,.422);
    for(let i=0;i<j;i++){
      const v=(i-(j-1)/2)*.868;
      F.em(v,7.051,.422,0,0,-.882);
      placa(F,linho,[[0,-.257],[.087,-.105],[.073,.032],[.021,.083],[.067,.078],[-.027,.271],[-.12,.076],[-.104,-.129]],0,.042);
      F.sai();
      if(t>0)p.penas.push(pt(v,7.051,.464));
    }
    F.sai();
  }

  caixa(F,magnolia,-.288,.288,7.341,7.93,-.226,.226,'bt');
  for(const t of par){
    F.em(0,0,0,0,t===1?0:PI);
    placa(F,ouro,ret(0,7.641,.434,.523),.226,.258);
    placa(F,verde,ret(0,7.641,.356,.419),.258,.293);
    placa(F,perola,los(0,7.641,.104,.159),.293,.324);
    F.sai();
  }
  if(j===1||j===4)repouso(F,p,-4.7);
  if(j===7)p.suporte={...pt(a*6.64,0,0),lado:a,giro:0};
  p.base=p.pes.map((P,i)=>{
    const canto=[[-.54,.54],[.54,.54],[.54,-.54],[-.54,-.54]];
    if(!i&&(j===1||j===4))canto.splice(1,0,[-.414,.54],[-.414,1.236],[.414,1.236],[.414,.54]);
    return canto.map(([x,z])=>pt(x+P.x,P.y,z));
  });
  p.ancoras={pes:p.pes,via:pt(0,0,0)};
}


// Assinaturas de pincel, sem caracteres ou nomes. Uma única folha.
// A cada linha de encontro das tintas, abre-se uma nova faixa de papel.
// Os contornos em cinábrio substituem a tinta escura onde se sobrepõem.
function assinaturas(F,z){
  const listas=[],Y=[-1,1];
  const risco=(c,P)=>{
    const linhas=[];
    for(let i=0;i<P.length;i++){
      const [x,y]=P[i],[u,v]=P[(i+1)%P.length];
      Y.push(y);
      if(y===v)continue;
      const m=(u-x)/(v-y);
      linhas.push({m,b:x-m*y,lo:Math.min(y,v),hi:Math.max(y,v)});
    }
    listas.push({linhas,c});
  };
  // Gesto comprido e descendente, com duas marcas curtas de pincel.
  risco(breu,[[-.84,.596],[-.685,.843],[-.47,.901],[-.211,.833],[.017,.671],[.563,.63],
    [.742,.706],[.589,.439],[.335,.283],[-.208,-.027],[-.555,-.278],[-.581,-.415],
    [-.446,-.453],[.093,-.369],[.361,-.438],[.462,-.621],[.36,-.813],
    [-.14,-.917],[.164,-.752],[.241,-.581],[.095,-.532],[-.409,-.641],
    [-.746,-.547],[-.852,-.353],[-.679,-.102],[-.033,.226],[.258,.439],
    [-.131,.49],[-.487,.699],[-.629,.688]]);
  risco(breu,[[-.921,.269],[-.614,.415],[-.398,.364],[-.596,.222],[-.839,.119]]);
  risco(breu,[[.412,.026],[.799,.208],[.869,.134],[.696,-.037],[.5,-.103]]);
  // Segundo pulso, mais leve e inclinado no sentido contrário.
  risco(cinabrio,[[.518,.922],[.35,.75],[.108,.36],[.031,.1],[.267,-.039],
    [.737,-.221],[.882,-.373],[.791,-.498],[.389,-.576],[.053,-.546],
    [-.246,-.614],[-.535,-.792],[-.843,-.861],[-.546,-.659],[-.212,-.455],
    [.071,-.39],[.555,-.422],[.658,-.367],[.48,-.277],[-.122,-.064],[-.251,.038],
    [-.166,.289],[.054,.606],[.204,.825]]);
  risco(cinabrio,[[-.566,.632],[-.753,.385],[-.758,.179],[-.594,.267],[-.472,.515]]);
  risco(cinabrio,[[.643,-.634],[.875,-.531],[.801,-.778],[.629,-.863]]);
  const todas=listas.flatMap(a=>a.linhas);
  for(let i=0;i<todas.length;i++)for(let j=0;j<i;j++){
    const a=todas[i],b=todas[j];
    if(a.m===b.m)continue;
    const y=(b.b-a.b)/(a.m-b.m);
    if(y>Math.max(a.lo,b.lo)&&y<Math.min(a.hi,b.hi))Y.push(y);
  }
  Y.sort((a,b)=>a-b);
  const ponto=(r,y)=>[(r.m*y+r.b)*.278,2.097+y*.395,z],v=F.va;
  F.va=0;
  for(let i=1;i<Y.length;i++){
    const a=Y[i-1],b=Y[i],h=(a+b)/2;
    if(b-a<1e-8)continue;
    const col=[{m:0,b:-1},{m:0,b:1}],d=l=>l.m*h+l.b;
    for(const r of listas){
      r.cruza=r.linhas.filter(l=>l.lo<h&&l.hi>h);col.push(...r.cruza);
    }
    col.sort((l,r)=>d(l)-d(r));
    for(let j=1;j<col.length;j++){
      const l=col[j-1],r=col[j],x=(d(l)+d(r))/2;
      let tom=papel;
      for(const q of listas)if(q.cruza.filter(u=>d(u)<x).length%2)tom=q.c;
      // O mesmo vértice dos dois lados de cada encontro elimina frestas estreitas ao girar.
      const borda=y=>{
        const P=ponto(l,y),Q=ponto(r,y),meio=todas.filter(u=>u.lo<=y&&u.hi>=y)
          .map(u=>ponto(u,y)).filter(q=>q[0]>P[0]+1e-8&&q[0]<Q[0]-1e-8);
        return [P,...meio.sort((v,w)=>v[0]-w[0]),Q];
      };
      const L=borda(a),U=borda(b);
      cor(F,tom);
      for(let k=1;k<L.length;k++)F.tri(L[k-1],L[k],U[U.length-1]);
      for(let k=1;k<U.length;k++)F.tri(L[0],U[k],U[k-1]);
    }
  }
  F.va=v;
}
// A pega de madeira torneada é coaxial ao pino que corre sob a longarina.
function lampiao(F,gira){
  const virola=gira?verde:cedro;
  perfil(F,0,0,[[1.052,.052],[1.087,.076,latao],[1.121,.075,ouro],[1.157,.042,mare],
    [1.332,.042,cerne],[1.37,.072,ouro],[1.406,.081,virola],[1.406,.203,virola],
    [1.448,.241,ouro],[1.537,.241,virola]],8,'t');
  let A;
  for(const [y,r,c] of [[1.537,.69],[1.591,.863,luz],[1.656,.969,marfim],[1.678,.983,ouro],
    [1.702,1,virola],[2.492,1,gira?papel:marfim],[2.516,.983,virola],[2.538,.969,ouro],
    [2.606,.856,marfim],[2.665,.69,luz]]){
    const P=[[.278,.376],[.446,.189],[.446,-.189],[.278,-.376],[-.278,-.376],
      [-.446,-.189],[-.446,.189],[-.278,.376]].map(([x,z])=>[x*r,y,z*r]);
    if(A){
      cor(F,c);unir(F,A,P,gira&&y===2.492?[3]:[]);
    }else{
      cor(F,virola);for(let i=2;i<8;i++)F.tri(P[0],P[i],P[i-1]);
    }
    A=P;
  }
  cor(F,virola);for(let i=2;i<8;i++)F.tri(A[0],A[i-1],A[i]);
  // Sobre a cera, fitas laterais e quatro talas de bambu.
  for(const t of par){
    F.em(0,0,0,0,t===1?0:PI);
    for(const s of par)placa(F,virola,ret(.259*s,2.097,.024,.79),.376,.391);
    if(t>0||!gira){
      placa(F,gira?mare:verde,los(0,2.092,.221,.354),.376,.39);
      pena(F,-.045,1.833,.39,-.215,.513);
    }else assinaturas(F,.376);
    F.sai();
    F.em(0,0,0,0,t*H);
    for(const y of [1.774,1.923,2.094,2.265,2.415]){
      const c=gira?latao:cerne;
      const U=[[-.278,.376],[-.446,.189],[-.446,-.189],[-.278,-.376]];
      const R=[[-.278,.386],[-.456,.194],[-.456,-.194],[-.278,-.386]];
      const an=(A,d)=>A.map(([x,z])=>[-z,y+d,-x]);
      const L=an(U,-.009),Q=an(U,.009),A=an(R,-.009),C=an(R,.009);
      cor(F,c);
      for(let i=0;i<3;i++){
        F.quad(L[i+1],A[i+1],A[i],L[i]);
        F.quad(A[i+1],C[i+1],C[i],A[i]);
        F.quad(C[i],C[i+1],Q[i+1],Q[i]);
      }
      F.quad(A[0],C[0],Q[0],L[0]);F.quad(Q[3],C[3],A[3],L[3]);
    }
    F.sai();
  }
  perfil(F,0,0,[[2.665,.241],[2.756,.241,virola],[2.792,.234,ouro],[2.792,.077,virola],
    [2.827,.072,mare],[2.989,.041,latao],[3.047,.091,virola],[3.083,.121,ouro],[3.128,.121,verde]],8,'bt');
}
function nomes(cen,F,p){
  const T=THREE,a=p.lado===-1?-1:1;
  // Pés armados por trás da luz. A longarina encaixa nos dois consolos.
  caixa(F,base,-1.35,1.35,-.318,.053,-.812,.314);
  caixa(F,cal,-1.35,1.35,.053,.153,-.812,.314);
  caixa(F,pedra,-1.316,1.316,.153,.214,-.778,.279);
  for(const t of par){
    const x=t*1.15;
    caixa(F,verde,x-.146,x+.146,.214,.379,-.758,-.466);
    caixa(F,ouro,x-.146,x+.146,.379,.427,-.758,-.466);
    caixa(F,pinho,x-.123,x+.123,.427,2.948,-.735,-.489,'bt');
    caixa(F,verde,x-.163,x+.163,2.948,3.082,-.775,-.449,'t');
    caixa(F,latao,x-.172,x+.172,3.082,3.128,-.784,-.44,'t');
    caixa(F,cerne,x-.135,x+.135,3.128,3.266,-.811,-.042,'t+');
    F.em(x,0,0,0,H);
    placa(F,magnolia,[[.489,2.495],[.489,2.87],[.411,2.944],[.302,3.128],[.12,3.128],[.254,2.799]],
      -.097,.097,true,[0,3]);
    F.sai();
    placa(F,cerne,ret(x,1.119,.068,1.297),-.489,-.467);
    placa(F,mare,ret(x,2.237,.203,.426),-.489,-.471);
    placa(F,ouro,los(x,2.237,.08,.15),-.471,-.438);
  }
  caixa(F,verde,-1.342,1.342,3.128,3.266,-.042,.302,'t');
  caixa(F,magnolia,-1.348,1.348,3.266,3.411,-.812,.325,'t');
  caixa(F,ouro,-1.348,1.348,3.411,3.45,-.812,.325,'t');
  caixa(F,telha,-1.35,1.35,3.45,3.522,-.827,.331,'');
  for(const t of par){
    const x=t*1.164;
    placa(F,verde,ret(x,3.338,.201,.118),.325,.36);
    placa(F,ouro,los(x,3.338,.08,.053),.36,.384);
  }
  placa(F,latao,ret(0,3.191,2.414,.043),.302,.321);
  for(const t of par)for(const x of [.519,.861]){
    placa(F,ouro,ret(x*t,3.191,.068,.04),.321,.336);
  }
  caixa(F,mare,-.258,.258,3.522,3.606,-.165,.168);
  for(const x of [-.137,.137])placa(F,ouro,los(x,3.562,.06,.035),.168,.19);
  completar(p,[[-1.35,.314],[1.35,.314],[1.35,-.812],[-1.35,-.812]],.314);
  const limita=q=>Math.min(1,Math.max(0,q));
  const estado=(giro=0,separacao=0)=>{
    const ang=a*PI*limita(giro),x=-a*(.519+.342*limita(separacao)),z=.131;
    return {ang,eixo:pt(x,3.128,z),outra:pt(-x,3.128,z),
      pega:pt(x+.042*sin(ang),1.244,z+.042*cos(ang)),
      papel:pt(x-.376*sin(ang),2.097,z-.376*cos(ang)),
      pegada:pt(x,0,.909)};
  };
  const inicial=estado(),revela=estado(1);
  p.estado=estado;p.pega=inicial.pega;p.pegada=inicial.pegada;
  p.eixo={...inicial.eixo,angulo:a*PI};
  p.papel={...revela.papel,largura:.556,altura:.79};
  p.movimento={min:pt(-1.357,1.052,-.365),max:pt(1.357,3.128,.627)};
  p.ancoras.alca=inicial.pega;
  p.montarMovel=raiz=>{
    const grupo=new T.Group(),malhas=[],mat=cen?.materialFundo||raiz.material||new T.MeshStandardMaterial({vertexColors:true});
    for(const giro of [true,false]){
      const f=new B.Forma(286);lampiao(f,giro);
      const m=new T.Mesh(f.geo(),mat);
      m.name=giro?'ShiNoMori.Recado':'ShiNoMori.Familia';
      m.castShadow=m.receiveShadow=true;grupo.add(m);malhas.push(m);
    }
    function atualizar(giro=0,separacao=0){
      const s=estado(giro,separacao);
      malhas[0].position.set(s.eixo.x,0,s.eixo.z);malhas[0].rotation.y=s.ang;
      malhas[1].position.set(s.outra.x,0,s.outra.z);
      return s;
    }
    raiz.add(grupo);atualizar();return {grupo,malhas,atualizar};
  };
}

// Templo Velado. A passagem lateral continua pela direita do engawa.
// Escada com patamar largo de vigília após o quinto espelho.
function escadaria(F,p,x){
  const W=5.15,B=5.785,D=9.94,passo=.183;
  let z=D;
  p.escada=[];
  const perfil=[[-D,-.358]];
  for(let j=1;j<=9;j++){
    const y=passo*j,Z=j===5?z-1.38:z-.44;
    caixa(F,j%2?cal:'c7c3bc',-W,W,-.358,y,Z,z,'b-ed');
    // A testeira é parte da pedra. O friso sobe com a escadaria até o passeio.
    placa(F,pedra,ret(0,y-.105,W*1.997,.076),z,z+.017);
    perfil.push([-z,y+.361],[-Z,y+.361]);
    p.escada.push({n:j,y,z:(Z+z)/2,profundidade:z-Z,
      poligono:[[x-W,z],[x+W,z],[x+W,Z],[x-W,Z]].map(([u,v])=>pt(u,y,v))});
    z=Z;
  }
  const patamar=p.escada[4];p.vigilia=[-3.01,0,3.01].map(t=>pt(x+t,patamar.y,patamar.z));
  perfil.push([-z,-.358]);
  for(const d of par){
    F.em(0,0,0,0,H);
    const a=d===1?W:-B,b=d===1?B:-W;
    placa(F,pedra,perfil,a,b,true,[perfil.length-1,perfil.length-2]);
    F.sai();
    for(const i of [0,4,8]){
      const t=p.escada[i],X=d*5.462;
      F.em(X,t.y+.361,t.z);
      const r=i===4?.277:.204;
      caixa(F,cal,-r,r,0,.142,-r,r);
      caixa(F,verde,-r+.061,r-.061,.142,.388,-r+.061,r-.061);
      caixa(F,ouro,-r+.061,r-.061,.388,.448,-r+.061,r-.061);
      if(i===4){
        caixa(F,cerne,-.153,.153,.448,.61,-.153,.153);
        caixa(F,papel,-.153,.153,.61,1.146,-.153,.153,'bt');
        caixa(F,verde,-.214,.214,1.146,1.234,-.214,.214,'');
        caixa(F,ouro,-.11,.11,1.234,1.319,-.11,.11);
        placa(F,mare,los(0,.882,.089,.143),.153,.17);
        placa(F,linho,los(0,.882,.043,.084),.17,.19);
      }
      F.sai();
    }
  }
}
function colunasTemplo(F,x,z){
  perfil(F,x,z,[[1.83,.554],[2.112,.554,pedra],[2.207,.516,cal],[2.278,.419,pedra],
    [2.751,.419,mare],[2.831,.408,ouro],[2.916,.39,cerne],[6.608,.357,magnolia],[6.73,.357,pinho],
    [6.822,.392,ouro],[7.056,.41,verde],[7.129,.46,cedro],[7.224,.505,latao],
    [7.397,.548,cerne],[7.513,.628,pinho],[7.604,.654,mare],[7.817,.707,cerne]],8,'bt');
  for(const t of par){
    F.em(x,0,z,0,t===1?0:PI);
    placa(F,latao,los(0,2.51,.123,.172),.419,.452);
    placa(F,marfim,los(0,2.51,.068,.115),.452,.479);
    F.sai();
  }
}
// Painel de shoji encastrado. Caixilhos, montantes e argamassa têm a sua espessura.
function paineis(F,w,n,x=0){
  const s=w/n,y=2.896,Y=6.691;
  for(let i=0;i<n;i++){
    const t=x-w/2+s*(i+.5),a=t-s*.486,b=t+s*.486;
    placa(F,cerne,ret(t,4.83,b-a,5.843),0,.081);
    placa(F,pinho,ret(t,2.39,s*.844,.682),.081,.108);
    placa(F,marfim,ret(t,(y+Y)/2,s*.861,Y-y),.081,.119);
    placa(F,pinho,ret(t,7.131,s*.857,.573),.081,.121);
    for(let j=1;j<=3;j++){
      const a=y+(Y-y)*j/4;
      placa(F,cerne,ret(t,a,s*.861,.078),.119,.159);
    }
    for(const q of (n===6?[-.215,.215]:[-.261,0,.261]))for(let j=0;j<4;j++){
      const A=y+(Y-y)*j/4+(j===0?0:.039),B=y+(Y-y)*(j+1)/4-(j===3?0:.039);
      caixa(F,pinho,t+q*s-.043,t+q*s+.043,A,B,.119,.147,'-bt');
    }
    for(const d of par)placa(F,sombra,ret(t+s*.31*d,7.132,.131,.358),.121,.149);
    placa(F,mare,los(t,7.132,.264,.203),.121,.158);
    placa(F,ouro,los(t,7.132,.154,.101),.158,.177);
  }
}
// Duas faixas seladas sobre o par de portas, sem fechadura.
// O papel de baixo é interrompido exatamente pelo cruzamento do papel superior.
function seloPorta(F){
  for(const t of par){
    placa(F,sombra,ret(1.899*t,4.721,3.754,5.751),0,.123);
    for(let i=0;i<6;i++){
      const x=t*(.368+i*.596);
      placa(F,i%2?'683f3e':'79403a',ret(x,4.735,.566,5.533),.123,.165);
    }
    placa(F,mare,ret(t*4.115,4.808,.544,5.81),0,.201);
    for(const y of [2.268,6.99])placa(F,ouro,los(t*4.115,y,.18,.252),.201,.232);
  }
  const cx=0,cy=4.542;
  const faixas=(ang,trechos,corPapel)=>{
    F.em(cx,cy,.165,0,0,ang);
    for(const [a,b] of trechos){
      placa(F,corPapel,ret(0,(a+b)/2,.679,b-a),0,.077);
      for(const d of par)placa(F,latao,ret(d*.286,(a+b)/2,.036,b-a),.077,.089);
      for(const t of par){
        const Y=t*2.514;
        if(Y>a&&Y<b)placa(F,cinabrio,ret(0,Y,.416,.484),.077,.094);
        for(let i=0;i<4;i++){
          const y=t*(1.311+.252*i);
          if(y>a&&y<b)placa(F,cinabrio,los(0,y,.153,.094),.077,.101);
        }
      }
    }
    F.sai();
  };
  faixas(PI/4,[[-3.04,-.35],[.35,3.04]],seda);faixas(-PI/4,[[-3.04,3.04]],neve);
  placa(F,cedro,disco(cx,cy,.226,12),.242,.266,false,['frente']);
  placa(F,verde,disco(cx,cy,.971,16),.266,.341,true);
  placa(F,ouro,disco(cx,cy,.896,16),.341,.403);
  placa(F,cinabrio,disco(cx,cy,.797,16),.403,.454);
  for(let i=0;i<8;i++){
    F.em(cx,cy,0,0,0,i*PI/4);
    placa(F,linho,[[0,.176],[.128,.369],[.137,.511],[0,.695],[-.137,.511],[-.128,.369]],.454,.486);
    F.sai();
  }
  placa(F,ouro,disco(cx,cy,.145),.454,.498);
}
function cortinado(F){
  // As pregas laterais desenham a entrada e ficam atrás da linha das lanternas.
  for(const d of par){
    F.em(3.28*d,0,0);
    const cont=[[-.564,7.817],[.564,7.817],[.564,4.009],[.132,3.671],[-.564,3.874]];
    placa(F,verde,cont,-.082,-.02,true,[0]);
    for(const u of par)placa(F,latao,ret(.49*u,5.941,.046,3.705),-.02,.002);
    placa(F,ouro,los(0,5.76,.362,.736),-.02,.028);
    placa(F,mare,los(0,5.76,.307,.633),.028,.05);
    pena(F,-.058,5.267,.05,-.264,.928);
    F.sai();
    chochin(F,d*2.025,7.817-1.38*1.364,.041,1.364);
  }
  for(const x of [-1.313,-.656,0,.656,1.313]){
    const y=6.869+.238*Math.abs(x);
    const P=[[x-.275,7.817],[x+.275,7.817],[x+.275,y],[x,y-.124],[x-.275,y]];
    placa(F,linho,P,-.059,.013,true,[0]);
    placa(F,latao,los(x,y+.172,.166,.19),.013,.045);
  }
}
function mesaCinabrio(F,p,x){
  const u=x+7.368;
  F.em(u,1.83,2.745);
  for(const d of par){
    caixa(F,verde,d*.607,d*.795,0,.757,-.304,.304,'bt');
    placa(F,ouro,ret(.701*d,.37,.045,.68),.304,.328);
  }
  caixa(F,cerne,-.987,.987,.757,.876,-.436,.436,'');
  caixa(F,magnolia,-.987,.987,.876,.914,-.436,.436);
  perfil(F,0,0,[[.914,.156],[.97,.156,ouro],[1.152,.272,latao],[1.166,.276,ouro],
    [1.166,.228,linho],[1.143,.222,areia],[1.143,.221,cinabrio]],12);
  for(let j=0;j<3;j++){
    F.em(0,0,0,0,j*PI*2/3);
    horizontal(F,perola,[[0,.019],[.048,.098],[.064,.159],[.005,.197],[-.057,.163],[-.048,.095]],1.143,1.16);
    F.sai();
  }
  F.sai();
  p.mesa={...pt(u,2.744,2.745),tigela:pt(u,2.973,2.745),petalas:3};
}
// Coifa de palha marfim. Os feixes mudam de altura e de tom ao longo das quatro abas.
function palhoca(F){
  const n=14;
  function cont(w,d,y,franja=0){
    const P=[];
    for(const t of par){
      for(let j=0;j<n;j++)P.push([w*(2*j/n-1)*t,y+franja*(j%2),d*t]);
      for(let j=0;j<n;j++)P.push([w*t,y+franja*(j%2),d*(1-2*j/n)*t]);
    }
    return P;
  }
  let A=cont(4.16,3.344,4.644);
  cor(F,cedro);F.quad(A[0],A[3*n],A[2*n],A[n]);
  for(const [w,d,y,f,c] of [[5.15,4.402,4.347,.151,palha],[5.154,4.416,4.603,.047,linho],
    [4.96,4.214,4.763,.061,areia],[4.912,4.166,4.846,.032,seda],
    [4.682,3.957,4.98,.029,linho],[3.74,3.051,5.61,.041,neve],[3.698,3.007,5.704,.042,palha],
    [2.43,1.832,6.51,.039,linho],[2.408,1.787,6.606,.019,palha],[1.18,.221,7.528,0,seda]]){
    const P=cont(w,d,y,f);
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length;
      cor(F,f&&j%3===0&&c===linho?cal:f&&j%3===2&&c===neve?'e8dcc7':c);F.quad(A[j],A[k],P[k],P[j]);
    }
    A=P;
  }
  cor(F,magnolia);F.quad(A[0],A[n],A[2*n],A[3*n]);
  caixa(F,cerne,-1.173,1.173,7.528,7.676,-.219,.219);
  caixa(F,linho,-1.161,1.161,7.676,7.846,-.206,.206);
  for(const x of [-.729,0,.729])caixa(F,latao,x-.052,x+.052,7.846,7.896,-.189,.189);
}
function crisol(F,p,x,z){
  F.em(0,0,z);
  perfil(F,0,0,[[.186,1.403],[.294,1.403,cal],[.378,1.32,pedra],[.378,.807,fundo],
    [.441,.777,latao],[.506,.743,ouro],[.647,.524,bronze],[.725,.598,mare],
    [.782,.642,ouro],[.882,.967,bronze],[1.092,1.263,latao],[1.258,1.263,ouro],
    [1.351,1.279,mare],[1.412,1.32,bronze],[1.471,1.32,ouro],[1.471,1.182,latao],
    [1.386,1.173,bronze],[1.303,1.139,sombra],[1.302,1.122,'5b3236']],16);
  // Pegas fundidas na faixa horizontal e duas marcas nas faces de inspeção.
  for(const t of par){
    F.em(0,0,0,0,t===1?0:PI);
    placa(F,latao,[[1.263,1.12],[1.444,1.138],[1.613,1.314],[1.621,1.53],[1.571,1.609],
      [1.472,1.572],[1.471,1.428],[1.404,1.259],[1.263,1.224]],-.105,.105,true,[8]);
    placa(F,ouro,los(1.551,1.474,.061,.079),.105,.14);
    placa(F,mare,ret(0,1.176,.413,.131),1.263,1.311);
    placa(F,ouro,los(0,1.176,.131,.054),1.311,1.343);
    F.sai();
  }
  // Carvão escuro, linha incandescente e brasa baixa na cinza de macieira.
  for(const [x,z,w,d,a] of [[.689,.125,.246,.13,.117],[-.637,-.119,.293,.111,-.431],
    [.207,.59,.269,.139,-.166],[-.328,-.621,.304,.146,-.54],[-.442,.387,.182,.147,.721],
    [.625,-.496,.314,.118,.734],[-.135,.855,.156,.083,.092],[.143,-.96,.163,.059,.212],
    [.181,.151,.187,.104,1.61],[-.134,-.127,.166,.16,.085]]){
    F.em(x,1.302,z,0,a,0,[w,1,d]);
    F.cor('3c2930').lofa([[0,1,1],[.039,.97,.9],[.059,.794,.768,.101],[.082,.622,.681,.065],[.112,.38,.531,.029]],6,
      {t0:0,cores:(i,j)=>[ ['432536',0],['fd6334',0,.687],j%2?['ad4a31',0,.214]:['713535',0],['322937',0] ][i]});
    if(x===.181||x===-.134)perfil(F,.028,0,[[.112,.24],[.129,.223,['ff8b43',0,1.177]],[.168,.015,['ffc46b',0,1.765],.17,0]],5);
    F.sai();
  }
  F.sai();
  p.crisol={...pt(x,.186,z),boca:pt(x,1.471,z),diametro:2.64};
  p.brasas={...pt(x,1.302,z),altura:.168};
}
function camara(F,p){
  const x=12.995,Z=.31,W=4.665,D=4.08;
  F.em(x,0,Z);
  caixa(F,base,-W,W,-.386,.092,-D,D);
  caixa(F,cal,-W,W,.092,.186,-D,D);
  caixa(F,pedra,-3.981,3.981,.186,1.186,-3.302,-2.758);
  caixa(F,cal,-3.981,3.981,1.186,1.284,-3.302,-2.758);
  for(const t of par){
    caixa(F,pedra,t*3.437,t*3.981,.186,1.186,-2.758,3.014,'-b');
    caixa(F,cal,t*3.437,t*3.981,1.186,1.284,-2.758,3.014,'-b');
    for(const v of par){
      F.em(t*3.709,0,v*2.629);
      caixa(F,verde,-.198,.198,1.284,1.461,-.198,.198);
      caixa(F,ouro,-.198,.198,1.461,1.538,-.198,.198);
      caixa(F,magnolia,-.165,.165,1.538,3.969,-.165,.165,'bt');
      caixa(F,cerne,-.242,.242,3.969,4.174,-.242,.242,'t');
      caixa(F,verde,-.286,.286,4.174,4.25,-.286,.286,'t');
      F.sai();
    }
    caixa(F,pinho,-4.072,4.072,4.25,4.644,t*2.629-.304,t*2.629+.304,'t');
    chochin(F,t*2.698,2.87,2.629,1);
  }
  palhoca(F);
  crisol(F,p,x,Z);
  F.sai();
  p.camara={...pt(x,0,Z),extremos:[x-W,x+W,Z-D,Z+D],passos:3,intervalo:2.22};
  p.lanternas=pt(11.4,0,7.24);
}
function templo(F,p){
  const x=-5.25,Z=-2.13,W=11.36,D=7.17;
  p.engawa={...pt(x,1.83,4.211),faixas:[
    [x-W,x+W,3.395,5.04],[x+9.86,x+W,Z-D,3.395],[x-W,x-9.86,Z-D,3.395],[x-9.86,x+9.86,Z-D,-7.652]]};
  F.em(x,0,0);
  escadaria(F,p,x);
  F.em(0,0,Z);
  caixa(F,base,-W,W,-.386,.192,-D,D);
  caixa(F,pedra,-W,W,.192,.495,-D,D);
  caixa(F,cal,-W,W,.495,.59,-D,D);
  caixa(F,pedra,-W,W,.59,1.176,-D,D);
  caixa(F,cal,-W,W,1.176,1.416,-D,D);
  caixa(F,sombra,-W,W,1.416,1.615,-D,D);
  caixa(F,cerne,-W,W,1.615,1.728,-D,D);
  for(let i=0;i<27;i++)caixa(F,i%2?pinho:'d69561',-W,W,1.728,1.83,(2*i/27-1)*D,(2*(i+1)/27-1)*D,i?'b-':'b');
  for(const t of par)for(const u of [-9.12,-4.579,4.579,9.12])colunasTemplo(F,u,4.78*t);
  caixa(F,cedro,-8.128,8.128,1.83,7.838,-3.798,3.798);
  for(const t of par){
    F.em(8.128*t,0,0,0,t*H);
    paineis(F,7.49,3);
    F.sai();
  }
  F.em(0,0,-3.798,0,PI);paineis(F,16.155,6);F.sai();
  F.em(0,0,3.798);
  for(const t of par)paineis(F,3.605,2,t*6.256);
  seloPorta(F);F.sai();
  F.em(0,0,4.78);cortinado(F);F.sai();
  travessas(F,9.12,4.78,7.817,8.187,10.723);
  telhado(F,12.781,8.169,8.322,3.905,true);
  F.sai();F.sai();
  mesaCinabrio(F,p,x);
  camara(F,p);
  p.base=[[[x-W,Z-D],[x+W,Z-D],[x+W,5.04],[x+5.785,5.04],[x+5.785,9.94],[x-5.785,9.94],[x-5.785,5.04],[x-W,5.04]],
    [[8.33,-3.77],[17.66,-3.77],[17.66,4.39],[8.33,4.39]]].map(A=>A.map(([x,z])=>pt(x,0,z)));
  p.ancoras={escada:pt(x,0,9.94),camara:pt(12.995,.186,4.39),soleira:pt(x,1.83,Z+3.798),lanternas:p.lanternas};
}


B.MARCOS.x28=function(cen,F,p){
  if(p.k==='recado')recado(F,p);
  if(p.k==='torii')torii(F,p);
  if(p.k==='nomes')nomes(cen,F,p);
  if(p.k==='templo')templo(F,p);
};
})(window.BT);
