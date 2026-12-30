// X29 • O décimo terceiro bordo. PROPOSTA de cenário para a Floresta dos Bordos.
// Ferramentas de corte compartilhadas com as oficinas de X27 e X28.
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


const pinho='f2b778',casca='9b553c',cerne='c77641',raiz='63373a',breu='342330',noite='1c2935',verniz='862738',
  teca='e09552',acucena='ffe5a4',cobre=['df8841',.25],ouro=['ffcb62',.3,.14],fita='28ad6f',jade='15635a',floresta='183f40',
  carmim='c72d39',bordo='ff5234',alaranjado='ff862f',marfim='fff0c5',luz=['ffca63',0,1.02],papel=['ffedac',0,.43],musgo='728e64';
const ponto=([x,z])=>pt(x,0,z);
function volume(p,F){
  let a=Infinity,b=Infinity,c=Infinity,d=-Infinity,e=-Infinity,f=-Infinity,r=0;
  for(let i=0;i<F.p.length;i+=3){
    const x=F.p[i],y=F.p[i+1],z=F.p[i+2];
    a=Math.min(a,x);b=Math.min(b,y);c=Math.min(c,z);d=Math.max(d,x);e=Math.max(e,y);f=Math.max(f,z);r=Math.max(r,Math.hypot(x,z));
  }
  p.limites={min:pt(a,b,c),max:pt(d,e,f)};p.raio=r;
}
// Folha de sete pontas. Cada lobo dobra na nervura central.
function momiji(F,x,y,z,r,a=0,C=[carmim,bordo,alaranjado],alto=.12,livre=false){
  F.em(x,y,z,0,0,a,r);
  const L=[[0,1],[.125,.62],[.259,.649],[.221,.377],[.688,.679],[.593,.497],[.799,.529],[.541,.183],
    [.961,.213],[.826,.063],[.943,-.012],[.493,-.146],[.589,-.356],[.226,-.296],[.043,-.164],[.032,-.471]];
  const U=[...L,...L.slice(1).reverse().map(([i,j])=>[-i,j])];
  for(let j=0;j<U.length;j++){
    const b=[...U[j],0],v=[...U[(j+1)%U.length],0];
    cor(F,C[(j>14?1:0)+(j%4>=2?1:0)]);
    F.tri([0,0,alto],v,b);
    if(livre){cor(F,C[j%2]);F.tri([0,0,-alto],b,v);}
  }
  F.sai();
}
// Capuz rebatido, sem chama aparente. A última seção coincide com a viga de suspensão.
function capuz(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  perfil(F,0,0,[[-1.565,.038],[-1.48,.088,cobre],[-1.405,.075,ouro],[-1.405,.204,raiz],
    [-1.35,.254,noite],[-1.311,.245,ouro],[-1.074,.35,luz],[-1.035,.374,teca],[-.86,.374,papel],
    [-.665,.374,luz],[-.62,.354,teca],[-.485,.302,luz],[-.485,.452,cobre],[-.421,.461,noite],
    [-.315,.192,floresta],[-.244,.114,ouro],[-.244,.021,breu],[0,.021,raiz]],8,'t');
  momiji(F,0,-.859,.374,.183,.23,[verniz,carmim,bordo],.128);
  // O topo da nervura encosta na aresta mais saliente do papel.
  F.sai();
}
function sino(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  perfil(F,0,0,[[-1.32,.028],[-1.26,.075,cobre],[-1.18,.017,ouro],[-1.07,.017,acucena],
    [-1.07,.334,raiz],[-1.011,.342,ouro],[-.976,.3,verniz],[-.886,.24,cobre],[-.65,.196,ouro],
    [-.564,.12,acucena],[-.54,.056,ouro],[-.54,.02,breu],[0,.02,teca]],8,'t');
  F.sai();
}
// Painel de papel com travessas desenhadas e montantes talhados.
function painel(F,a,b,y,h,z,n,claro=papel){
  caixa(F,raiz,a,b,y,h,z,z+.082,'-');
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
    caixa(F,i%2?casca:cerne,u+.012,v-.012,y+.036,h-.036,z+.082,z+.12,'-');
    for(let l=0;l<3;l++){
      const k=y+.164+l*(h-y-.328)/3,m=k+(h-y-.328)/3-.046;
      caixa(F,claro,u+.098,v-.098,k,m,z+.12,z+.144,'-');
    }
  }
}
function esteio(F,x,z,a,b,r=.21){
  const h=b-a;
  perfil(F,x,z,[[a,r*1.59],[a+.147,r*1.54,raiz],[a+.19,r*1.32,teca],[a+.35,r*1.21,floresta],[a+.395,r*1.22,ouro],
    [a+.467,r,raiz],[a+h*.76,r,cerne],[b-.47,r,jade],[b-.415,r*1.18,ouro],[b-.23,r*1.18,verniz],
    [b-.11,r*1.64,casca],[b,r*1.64,teca]],8,'bt');
  placa(F,pinho,[[x-r*.227,a+.553],[x+r*.227,a+.553],[x+r*.368,a+h*.727],[x-r*.368,a+h*.727]],z+r,z+r+.024);
}
// Ferragens da viga e recorte côncavo. A cruzeta não ocupa o vão da porta.
function menda(F,x,y,z,t){
  F.em(x,y,z,0,t<0?PI:0);
  placa(F,casca,[[0,-.79],[.241,-.64],[.35,-.401],[.666,-.261],[.961,-.215],[1.208,0],[0,0]],-.116,.116,true);
  F.sai();
}
function mesa(F,x,z,y,w,d,h){
  const Y=y+h;
  for(const t of par){
    const u=x+t*(w/2-.369);
    caixa(F,raiz,u-.174,u+.174,y,y+.09,z-d*.428,z+d*.428);
    caixa(F,cerne,u-.136,u+.136,y+.09,Y-.224,z-d*.352,z+d*.352,'bt');
    moldura(F,ouro,u-.084,u+.084,y+.163,Y-.282,z+d*.352,.021);
  }
  caixa(F,raiz,x-w/2+.161,x+w/2-.161,Y-.224,Y-.149,z-d*.443,z+d*.443,'t');
  caixa(F,teca,x-w/2,x+w/2,Y-.149,Y-.054,z-d/2,z+d/2,'');
  moldura(F,ouro,x-w/2+.108,x+w/2-.108,Y-.132,Y-.093,z+d/2,.012);
  tabua(F,x-w/2+.041,x+w/2-.041,Y-.054,Y,z-d/2+.035,z+d/2-.035);
}

function moldura(F,c,a,b,y,Y,z,e){caixa(F,c,a,b,y,Y,z,z+e,'-');}
function tabua(F,a,b,y,Y,z,Z){caixa(F,pinho,a,b,y,Y,z,Z);}
function flechaTreino(F){
  F.em(0,0,0,H);
  perfil(F,0,0,[[0,0],[.031,.048,cerne],[.048,.055,raiz],[.089,.047,casca],[.099,.036,ouro],[.125,.035,marfim],
    [.136,.021,jade],[.395,.021,teca],[.422,.023,ouro],[.592,.023,floresta],[.613,.021,ouro],[.694,.021,teca],
    [.727,.021,fita],[.874,.021,marfim],[.9,.018,floresta]],8,'');
  for(const a of [0,H,PI,3*H]){
    F.em(0,0,0,0,a);
    placa(F,a===0||a===PI?marfim:fita,[[.021,.703],[.074,.783],[.074,.883],[.021,.862]],-.005,.005,true,[3]);
    F.sai();
  }
  F.sai();
}


// Casa do Eco Suave. As duas águas têm comprimentos diferentes. A viga se abre
// para proteger o banco. O espelho do frontão leva a sineta sobre fita verde.
function telhasEco(F){
  const G=[[-10.23,4.77],[-9.258,4.493],[-8.45,4.366],[-7.52,4.471],[-6.47,4.848],
    [-5.4,5.502],[-4.14,6.573],[-3.187,7.527],[-2.89,7.589],[-2.59,7.524],
    [-1.362,6.668],[.086,5.954],[1.587,5.353],[3.474,4.826],[5.854,4.484],
    [7.64,4.366],[8.544,4.401],[9.59,4.603],[10.404,4.934]];
  const U=G.map(([x,y],i)=>[x,i<2||i>16?y-.14:4.196]);
  
  const frente=3.138,fundo=-4.811,alvo=[-2.89,5.72];
  // Uma só pele de casca entre os beirais. Interior plano até a linha dos pilares.
  for(let i=1;i<G.length;i++){
    const p=U[i-1],q=U[i],a=G[i-1],b=G[i];
    cor(F,i%2?raiz:casca);F.quad([...p,fundo],[...q,fundo],[...q,frente],[...p,frente]);
    for(const z of [fundo,frente]){
      cor(F,i%2?'a24f36':'ba6137');
      F.quad(...(z===frente?[p,q,b,a]:[a,b,q,p]).map(e=>[...e,z]));
    }
  }
  for(const i of [0,G.length-1]){
    const a=G[i],b=U[i];cor(F,raiz);
    F.quad(...(i?[[...a,frente],[...a,fundo],[...b,fundo],[...b,frente]]:[[...a,fundo],[...a,frente],[...b,frente],[...b,fundo]]));
  }
  // Duas séries de telhas escuras, debrum açafrão e sobreface de madeira.

  const B=[[-5.966,.447],[-5.71,.27],[-5.329,.106],[fundo,0],[-3.593,0],[-2.11,0],[-.532,0],[.968,0],[2.376,0],[frente,0],[3.652,.11],[3.966,.286],[4.241,.466]];
  const bordas=[0,.079,.119,.267,.305,.508],cores=[verniz,ouro,noite,cobre,floresta];
  const J=(i,j,e)=>[G[i][0],G[i][1]+B[j][1]+e,B[j][0]];
  for(let i=1;i<G.length;i++){
    for(let j=1;j<B.length;j++){
      const A=(h,il=i,jl=j)=>[J(il-1,jl-1,h),J(il,jl-1,h),J(il,jl,h),J(il-1,jl,h)];
      cor(F,i===8||i===9?floresta:['233c46','324e53','2b474c'][(i+3*j)%3]);
      F.quad(...A(.508).reverse());
      if(j<=3||j>=10){cor(F,cerne);F.quad(...A(0));}
    }
    for(let l=1;l<bordas.length;l++){
      const b=bordas[l-1],h=bordas[l];cor(F,cores[l-1]);
      for(const j of [0,B.length-1]){
        const A=[J(i-1,j,b),J(i,j,b),J(i,j,h),J(i-1,j,h)];
        F.quad(...(j?A:A.reverse()));
      }
    }
  }
  for(const i of [0,G.length-1])for(let j=1;j<B.length;j++)for(let l=1;l<bordas.length;l++){
    const b=bordas[l-1],h=bordas[l];cor(F,cores[l-1]);
    const A=[J(i,j-1,b),J(i,j,b),J(i,j,h),J(i,j-1,h)];
    F.quad(...(i?A.reverse():A));
  }
  for(const t of par){
    F.em(alvo[0],alvo[1],t<0?fundo:frente,0,t<0?PI:0);
    for(const [z,e,r,c] of [[0,.073,1.36,raiz],[.073,.143,1.259,ouro],[.143,.19,1.167,floresta],[.19,.254,1.062,jade]]){
      placa(F,c,disco(0,0,r,24),z,e);
    }
    // Curvas de vento em pau-marfim abaixo do beiral.
    for(const t of par){

      placa(F,teca,[[t*1.33,-.74],[t*1.628,-.659],[t*2.534,-.664],[t*3.041,-.792],
        [t*2.748,-.841],[t*2.425,-.754],[t*1.701,-.763],[t*1.382,-.872]],0,.046);
      placa(F,pinho,[[t*1.047,-1.084],[t*1.699,-.909],[t*2.487,-.887],[t*3.277,-.964],
        [t*3.643,-.98],[t*3.331,-1.089],[t*2.449,-.961],[t*1.858,-1.013],[t*1.277,-1.216]],0,.055);
      placa(F,ouro,los(t*2.927,-1.228,.171,.083),0,.056);
    }
    // Uma sineta de folha sobre fita verde.
    momiji(F,0,.269,.254,.639,-.10,[acucena,ouro,marfim]);
    placa(F,ouro,[[-.395,-.37],[-.262,-.238],[-.178,-.102],[.178,-.102],[.262,-.238],[.395,-.37],[.389,-.429],[-.389,-.429]],.254,.321);
    placa(F,ouro,disco(0,-.55,.083),.254,.313);
    for(const d of par){
      placa(F,fita,[[.085*d,-.655],[.217*d,-.889],[.723*d,-.711],[.548*d,-.545]],.254,.284);
      placa(F,ouro,los(.811*d,0,.102,.141),.254,.331);
    }
    F.sai();
  }
}
function posto(F,p){
  // Vão da guarda atrás do balcão. Quatro bastões em berço de madeira.
  mesa(F,2.176,2.477,.54,4.641,1.111,.94);
  for(const d of par){
    const x=2.176+d*1.98;
    perfil(F,x,2.119,[[1.48,.092],[1.532,.092,raiz],[1.565,.042,ouro],[2.675,.042,cerne],[2.738,.064,jade]],6,'bt');
  }
  caixa(F,raiz,.048,4.304,2.738,2.824,2.062,2.178,'');
  for(const [x,s] of [[.51,.65],[1.071,.51],[3.29,.595],[3.785,.635]])sino(F,x,2.738,2.12,s);
  // Cartões de vento, carretéis de fio, nó do voto e rolo de seda.
  for(const d of [-1,0,1]){
    const x=1.346+d*.33;
    F.em(x,1.48,2.631,0,d*.123);
    caixa(F,casca,-.122,.122,0,.036,-.218,.218);
    caixa(F,marfim,-.104,.104,.036,.062,-.202,.202);
    for(let j=0;j<d+2;j++)caixa(F,verniz,-.073,-.045,.062,.078,-.138+j*.073,-.097+j*.073);
    F.sai();
  }
  for(const [x,z,c] of [[.322,2.676,teca],[.649,2.414,acucena],[3.977,2.637,fita],[3.471,2.477,jade]])
    perfil(F,x,z,[[1.48,.155],[1.519,.155,raiz],[1.519,.115,teca],[1.712,.115,c],[1.712,.155,teca],[1.756,.155,casca],[1.756,.069,cerne],[1.798,.069,pinho]],8);
  tabua(F,2.193,3.036,1.48,1.519,2.201,2.732);
  horizontal(F,fita,[[2.27,2.436],[2.41,2.322],[2.821,2.475],[2.942,2.666],[2.767,2.59],[2.609,2.609]],1.519,1.548);
  horizontal(F,jade,[[2.274,2.632],[2.623,2.426],[2.858,2.326],[2.799,2.475],[2.406,2.677]],1.548,1.578);
  horizontal(F,ouro,los(2.612,2.518,.108,.096),1.578,1.606);
  // Bandeirola com nó esmeralda na saia da mesa.
  for(const d of par){
    const x=2.176+d*1.286;
    placa(F,floresta,[[x-.237,1.34],[x+.237,1.34],[x+.237,.893],[x,.759],[x-.237,.893]],3.0325,3.061);
    momiji(F,x,1.046,3.061,.207,0,[ouro,acucena,marfim]);
  }
  p.guarda=pt(2.19,.54,.89);
  caixa(F,raiz,-7.215,-5.877,.54,.716,1.917,2.456);
  for(let j=0;j<4;j++){
    const x=-7.038+j*.326,h=2.425+[.1,.235,.064,.34][j];
    perfil(F,x,2.141,[[.716,.078],[.845,.072,raiz],[.916,.056,cobre],[h-.578,.056,teca],[h-.221,.073,floresta],
      [h-.174,.07,fita],[h,.104,casca],[h+.095,.057,pinho]],7);
  }
}
function assento(F,p){
  const x=6.5;
  mesa(F,x,1.54,.54,2.745,.873,.48);
  for(const d of par){
    const u=x+d*1.158;
    caixa(F,raiz,u-.081,u+.081,1.02,1.372,1.203,1.385,'bt');
    caixa(F,teca,u-.113,u+.113,1.372,1.444,1.159,1.829,'');
  }
  for(const [u,z,a,s] of [[5.74,1.743,.762,.158],[5.932,1.349,-.561,.189],[7.278,1.906,.147,.163]]){
    F.em(u,1.02,z,-H);
    momiji(F,0,0,0,s,a,[verniz,bordo,alaranjado],.23);
    F.sai();
  }
  p.banco={...pt(x,1.02,1.81),frente:pt(0,0,1),largura:2.745};
}


function eco(F,p){
  const a=-8.655,b=8.66,z=-4.655,Z=3.563,X=-2.89;
  caixa(F,'5d5753',a,b,-.39,.265,z,Z,'');
  caixa(F,raiz,a+.013,b-.013,.265,.43,z+.018,Z-.018);
  for(let i=0;i<16;i++){
    const l=z+.033+i*.509;
    caixa(F,['daa16e','e3aa72','edb87d','deb17a'][i%4],a+.028,b-.028,.43,.54,l,l+.505);
  }
  for(let i=0;i<2;i++){
    const Z0=3.983-.42*i;
    caixa(F,'80756c',X-2.056+i*.093,X+2.056-i*.093,-.312+i*.021,.126+i*.18,Z0,Z0+.42,'b-');
    caixa(F,pinho,X-2.093+i*.093,X+2.093-i*.093,.126+i*.18,.18+i*.18,Z0,Z0+.42,i?'b':'b-');
  }
  // Casa da Guarda. Madeira escura, painéis de papel e ripas de cerne.
  caixa(F,raiz,-7.937,4.7,.54,4.196,-4.224,-.489,'bt');
  for(const [x,y,n] of [[-7.716,-4.806,3],[-.935,1.904,3],[2.126,4.456,2]])painel(F,x,y,1.234,3.453,-.489,n);
  for(const t of par){
    const x=X+t*.886;
    caixa(F,casca,x-.886,x+.886,.54,3.43,-.489,-.333,'-b'+(t===1?'e':''));
    caixa(F,floresta,x-.812,x+.812,.639,3.363,-.333,-.286,'-');
    painel(F,x-.712,x+.712,1.643,3.179,-.286,3,marfim);
    placa(F,ouro,los(x-t*.558,1.408,.066,.139),-.286,-.23);
    momiji(F,x,.95,-.286,.291,-t*.24,[cerne,cobre,ouro]);
  }
  for(const [l,h,c] of [[.564,1.031,casca],[1.031,1.175,teca],[3.513,3.68,cerne],[3.737,3.974,teca]]){
    for(const [x,v] of [[-7.937,-4.703],[-1.086,4.7]])caixa(F,c,x,v,l,h,-.489,-.321,'-b');
  }
  for(const t of par){
    F.em(t<0?-7.937:4.7,0,-2.35,0,t*H);
    painel(F,-1.576,1.576,1.232,3.236,0,4);
    F.sai();
  }
  F.em(-1.62,0,-4.224,0,PI);
  for(const x of [-4,0,4])painel(F,x-1.776,x+1.776,1.555,3.449,0,4);
  for(const [y,Y,c] of [[.635,1.258,casca],[1.332,1.464,teca],[3.636,3.81,teca]])caixa(F,c,-6.284,6.284,y,Y,0,.165,'-');
  for(const x of [-5.64,-3.832,-2.195,-.213,2.397,4.114,5.625])momiji(F,x,.911,.165,.259,x*.921,[verniz,bordo,cobre]);
  F.sai();
  for(const [x,u] of [[-7.83,2.725],[-4.767,2.725],[-1.016,2.725],[4.699,2.725],[7.986,2.725],[7.986,-4.008]]){
    esteio(F,x,u,.54,4.196,.191);
  }
  for(const [x,s] of [[-6.188,1.142],[-1.673,.821],[4.012,.78],[6.394,.819]])capuz(F,x,4.196,2.769,s);
  for(let i=0;i<5;i++){
    const x=-.597+i*.961;
    placa(F,i%2?jade:floresta,[[x,4.196],[x+.929,4.196],[x+.929,3.462],[x+.464,3.251],[x,3.462]],2.178,2.235,true,[0]);
    momiji(F,x+.464,3.67,2.235,.344,-.246,[ouro,acucena,marfim]);
  }
  for(const x of [-2.223,-3.562])sino(F,x,4.196,2.821,.61);
  sino(F,-2.89,4.196,2.821,.868);
  telhasEco(F);posto(F,p);assento(F,p);
  p.sino={...pt(-2.89,4.196,2.821),eixo:pt(0,-1,0)};
  p.kaito=pt(-.23,0,5.49);p.flecha={comprimento:.9,espessura:.148,montar:flechaTreino};
  p.base=[[[a,z],[b,z],[b,Z],[X+1.963,Z],[X+1.963,3.983],[X+2.056,3.983],[X+2.056,4.403],[X-2.056,4.403],[X-2.056,3.983],[X-1.963,3.983],[X-1.963,Z],[a,Z]].map(ponto)];
  p.ancoras={guarda:p.guarda,kaito:p.kaito,sino:p.sino,banco:p.banco,escada:pt(X,0,4.403)};
}

// Ramos espessos subindo por seções horizontais de casca.
// Os garfos abrem setores da mesma seção. Não há tocos enterrados na madeira.
const tonsCasca=['602934','793933','8d4532','623239','512835','944736','552f39','7c3831'];
const tonsFundo=['412236','542f39','623138','451d2c','643438','733932','47242c','733a37'];
function veio(F,P,Q,C=tonsCasca,desvio=0){
  for(let j=0;j<P.length;j++){
    const k=(j+1)%P.length;
    cor(F,C[(j+desvio)%C.length]);F.quad(P[j],P[k],Q[k],Q[j]);
  }
  return Q;
}
function aroIrregular(x,y,z,r,n,a=0,d=.12,f=1){
  return seq(n,i=>{
    const u=a+i*2*PI/n,b=r*(1+d*(.61*cos(3*u+x)+.39*sin(5*u-y)));
    return [x+b*sin(u),y,z+b*f*cos(u)];
  });
}
function galho(F,P,rota,C=tonsCasca){
  for(const [x,y,z,r,s=0,f=1] of rota){
    const a=P.reduce((p,[x,y,z])=>[p[0]+x/P.length,p[1]+z/P.length],[0,0]);
    const t=Math.atan2(P[0][0]-a[0],P[0][2]-a[1]);
    P=veio(F,P,aroIrregular(x,y,z,r,P.length,t+s,.13,f),C);
  }
  return P;
}
// Divide a seção de um tronco em duas partes a partir de uma corda.
function garfo(P,i,j){
  const a=P.slice(i).concat(P.slice(0,i));
  return [a.slice(0,j+1),a.slice(j).concat([a[0]])];
}
// Cinco planos de folhas serrilhadas. O inferior nasce no último anel do ramo.
// Folhas apontando para o chão presas à borda por um pecíolo.
const tonsOutono=[
  ['581d35','7b2437','a42037','de2934','f54b27','ff8934','ffc84f'],
  ['642033','912436','b52b35','ec4322','f57620','ffa828','ffe476'],
  ['4c2036','712335','871835','ba2038','e63236','fc4f26','ff8939']
];
function copa(F,P,o){
  const [x,y,z,w,h,d,a=0,i=0,grande=false,poucas=false]=o, n=grande?64:44;
  const ang=j=>a+2*PI*j/n,C=tonsOutono[i];
  const R=seq(n,j=>{
    const t=ang(j),u=.897+.077*cos(5*t-.337)+.032*sin(13*t);
    return [w*u*sin(t),d*u*cos(t),.039*cos(t*5)+.069*sin(3*t+1.3)];
  });
  const E=(j,b,c,x1=0,z1=0)=>[x+R[j][0]*b+x1,y+h*(c+R[j][2]),z+R[j][1]*b+z1];
  const H=seq(n,j=>E(j,.647,.178+.021*cos(j*2.59)));
  // Triangulação de dois contornos com quantidades diferentes de vértices.
  let gi=0,gj=0;
  const v0=Math.atan2((P[0][0]-x)/w,(P[0][2]-z)/d);
  const ini=Math.round((v0-a)/(2*PI)*n)+n*2,next=()=>H[(gj+ini)%n];
  while(gi<P.length||gj<n){
    const u=P[gi%P.length],v=next();
    cor(F,C[(gi+gj)%3===0?2:1]);
    if((gi+1)/P.length<=(gj+1)/n){gi++;F.tri(u,P[gi%P.length],v);}
    else{gj++;F.tri(u,next(),v);}
  }
  const Q=seq(n,j=>E(j,j%2?.99:.885,j%2?.08+.04*cos(j*1.49):.208+.025*sin(j*1.9)));
  const A=seq(n,j=>E(j,.783,.321+.019*sin(j*2.39)));
  const B=seq(n,j=>E(j,j%2?.914:.994,j%2?.459:.379+.027*cos(j*1.7)));
  const D=seq(n,j=>E(j,.621+.039*cos(j*2.51),.558+.021*sin(j*2.28)));
  const K=seq(n,j=>E(j,j%2?.801:.696,j%2?.618+.013*cos(j*1.32):.685));
  const L=seq(n,j=>E(j,.386,.831+.037*sin(j*1.63),w*.025,-d*.049));
  const G=[H,Q,A,B,D,K,L],tons=[0,2,1,3,2,4];
  for(let k=0;k<n;k++){
    const t=(k+1)%n;
    for(let m=0;m<G.length-1;m++){
      const b=tons[m],u=G[m],v=G[m+1];
      cor(F,C[b+(k%3?1:0)]);F.tri(u[k],u[t],v[k]);
      cor(F,C[b+(k%4?0:1)]);F.tri(v[k],u[t],v[t]);
    }
    cor(F,C[k%4===1?6:5]);F.tri(L[k],L[t],[x-w*.074,y+h*.977,z-d*.074]);
    if(k%(poucas?8:4)===1){
      const u=ang(k),r=(grande?.283:.218)*(.83+.14*cos(k));
      F.em(...Q[k],-.213,u,PI);
      momiji(F,0,.471*r,0,r,0,[C[2],C[3],C[4]],.133,true);F.sai();
    }
  }
}
function velhosRamos(F,P,C){
  // Árvore de três braços. A primeira divisão recebe uma seção comum de 18 lados.
  const dividir=(i,j)=>[...seq(j+1,k=>P[(i+k)%P.length]),[.08,4.87,-1.75]];
  let dir=dividir(0,6),meio=dividir(6,6),esq=dividir(12,6);
  dir=galho(F,dir,[[1.954,5.446,-1.401,.886],[2.976,6.344,-1.612,.721],[4.527,7.139,-1.32,.558]],C);
  esq=galho(F,esq,[[-1.816,5.612,-1.094,.889],[-3.175,6.056,-1.114,.747],[-4.68,6.756,-1.255,.565]],C);
  meio=galho(F,meio,[[-.024,5.628,-3.717,.867],[.13,6.922,-3.291,.928],[-.538,7.95,-2.066,.809]],C);
  function parRamos(P,a,b){
    const j=P.reduce((r,v,k)=>v[0]>P[r][0]?k:r,0),[fundo,frente]=garfo(P,j,4);
    for(const [R,U] of [[frente,a],[fundo,b]]){
      const [rota,c]=U;
      copa(F,galho(F,R,rota,C),c);
    }
  }
  parRamos(dir,
    [[[5.229,7.43,.058,.43],[5.538,8.21,1.335,.312],[6.126,8.525,1.872,.211]],[6.126,8.525,1.872,3.825,2.491,2.643,.15,0]],
    [[[5.013,7.449,-2.451,.472],[5.33,8.641,-3.106,.367],[5.564,9.966,-4.098,.27]],[5.564,9.966,-4.098,4.483,2.659,3.201,.742,1]]);
  parRamos(esq,
    [[[-5.027,7.37,-.04,.447],[-5.248,7.561,1.338,.316],[-5.88,8.167,2.367,.213]],[-5.88,8.167,2.367,4.063,2.843,3.023,-.247,1]],
    [[[-5.081,7.761,-2.687,.396],[-5.878,8.278,-3.796,.29],[-5.561,9.816,-4.171,.193]],[-5.561,9.816,-4.171,4.221,2.821,3.628,.3,2]]);
  parRamos(meio,
    [[[-.765,8.491,-.567,.446],[-.412,9.624,.872,.35],[.164,10.294,3.397,.184]],[.164,10.294,3.397,2.967,2.203,3.337,-.038,2]],
    [[[-.666,8.788,-3.436,.652],[.419,10.435,-3.613,.532],[.122,11.662,-3.255,.404],[.824,12.569,-2.517,.287]],[.824,12.569,-2.517,6.212,3.788,5.928,.052,0,true]]);
}

// Contrafortes raízes. Cada um usa uma face aberta da base da árvore.
function baseViva(F,p,C){
  const J=anel(0,-.52,-1.7,2.124,18),K=anel(0,2.718,-1.7,2.124,18);
  p.base=[J.map(([x,y,z])=>pt(x,0,z))];
  const U=J.map(([x,y,z])=>[x,0,z]);
  for(let j=0;j<J.length;j++){
    const k=(j+1)%J.length,a=2*PI*(j+1)/18;
    const r=({1:2.446,3:3.12,5:2.73,7:2.375,9:2.208,11:2.34,13:3.18,14:1.139})[j];
    if(!r){cor(F,C[j%8]);F.quad(J[j],J[k],K[k],K[j]);continue;}
    const dx=sin(a),dz=cos(a),P=(x,y,z)=>[dx*x+dz*z,y,-1.7+dz*x-dx*z],sa=(j%4===1?.23:-.26);
    const c=P(2.124,.12,0),t=K[k],u=K[j];
    const forma=(w,d,h,b)=>{
      const A=2.124+d*r;
      return [P(A,-.52,b-w),P(A,-.52,b+w),P(A,h*.51,b+w*.766),P(A,h,b+w*.052),P(A,h*.645,b-w*.708)];
    };
    const T=[J[j],J[k],K[k],[.5*(t[0]+u[0]),u[1],.5*(t[2]+u[2])],K[j]];
    const A=forma(.44,.249,1.341,-sa*.51),B=forma(.432,.583,.674,sa*.48),D=forma(.31,.829,.357,sa*1.21),E=forma(.145,1,.068,sa*.89);
    let prev=T;
    for(const Q of [A,B,D,E]){
      for(let i=1;i<5;i++){
        cor(F,C[(j+i)%8]);F.quad(prev[i],prev[(i+1)%5],Q[(i+1)%5],Q[i]);
      }
      prev=Q;
    }
    for(let i=2;i<5;i++){cor(F,C[(j+i)%8]);F.tri(E[0],E[i-1],E[i]);}
    const A0=[J[j],A[0],B[0],D[0],E[0],E[1],D[1],B[1],A[1],J[k]];
    p.base.push(A0.map(([x,y,z])=>pt(x,0,z)));
  }
  let R=K;
  for(const [h,r,c] of [[2.904,1.963,C[1]],[2.94,2.029,raiz],[3.014,2.029,ouro],[3.401,2.029,jade],[3.475,2.029,ouro],[3.513,1.926,raiz]]){
    const P=anel(0,h,-1.7,r,18);
    cor(F,c);unir(F,R,P);R=P;
  }
  for(const d of [-1,0,1]){
    F.em(0,0,-1.7,0,d*PI/9);
    const n=d===1?3:5;
    placa(F,d===1?verniz:floresta,ret(0,3.209,.674,.331),2.029,2.063);
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*.119;
      placa(F,d===1?marfim:acucena,[[u-.041,3.108],[u+.012,3.108],[u+.041,3.311],[u-.01,3.311]],2.063,2.08);
    }
    F.sai();
  }
  return galho(F,R,[[.226,3.75,-1.752,1.963,.077],[.405,4.317,-1.865,1.779,-.135],[.08,4.87,-1.75,1.787,-.11653]],C);
}
function anelRaiz(F,p,C,r,a,b,n,h){
  const G=[],D=[];
  let P;
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n,u=Math.sin(PI*i/n)**.5,A=r+.145*sin(7*t)+.067*cos(13*t),
      H=.132+u*h*(.72+.286*cos(6*t)+.147*sin(17*t)),w=.117+u*(.292+.071*sin(11*t));
    const R=[[-w,-.317],[-w*.884,H*.599],[-w*.33,H],[w*.327,H*.933],[w*.94,H*.464],[w,-.317]];
    const Q=R.map(([l,y])=>[(A+l)*sin(t),y,-.98+(A+l)*cos(t)]);
    G.push(pt(Q[0][0],0,Q[0][2]));D.unshift(pt(Q[5][0],0,Q[5][2]));
    if(P)for(let j=0;j<5;j++){
      cor(F,C[(j+Math.floor(i/4))%C.length]);F.quad(P[j],P[j+1],Q[j+1],Q[j]);
    }
    if(!i||i===n){
      cor(F,C[2]);
      for(let j=2;j<Q.length;j++)F.tri(Q[0],Q[i?j-1:j],Q[i?j:j-1]);
    }
    P=Q;
  }
  p.base.push(G.concat(D));
}
// O nicho e as marcas ficam na parte plana do tronco.
function laco(F,x,y,z,c,t){
  F.em(x,y,z);
  for(const d of par){
    const w=d>0?.793:.612;
    placa(F,c,[[.02*d,-.033],[.132*d,-.105],[.158*d,-.451],[.39*d,-w],[.29*d,-w+.051],[.218*d,-w-.027],[.019*d,-.42]],0,.041);
    placa(F,c,[[.051*d,.019],[.36*d,.222],[.488*d,.181],[.527*d,.012],[.458*d,-.123],[.276*d,-.172],[.044*d,-.061]],.041,.097);
    placa(F,t,[[.174*d,.024],[.374*d,.137],[.444*d,.086],[.439*d,-.052],[.276*d,-.066]],.097,.133);
  }
  placa(F,t,disco(0,0,.158),.097,.162);
  placa(F,ouro,los(0,0,.094,.106),.162,.184);
  F.sai();
}
function cuidado(F){
  const M=[[0,.445],[.239,.227],[.192,-.162],[.065,-.418],[-.204,-.261],[-.239,.199]].reverse();
  cor(F,teca);unir(F,M.map(([x,y])=>[.191*x,.191*y,0]),M.map(q=>[...q,.042]));
  for(let i=2;i<M.length;i++)F.tri(...[0,i-1,i].map(j=>[...M[j],.042]));
  placa(F,acucena,[[-.137,-.202],[-.042,.31],[.153,.206],[.128,-.241]],.042,.073);
  momiji(F,0,-.079,.073,.174,-.11,[jade,fita,'8ce689']);
}
function trato(F){
  for(let i=0;i<3;i++){
    F.em(0,0,0,0,i*2*PI/3);
    horizontal(F,bordo,[[-.071,.044],[.058,.044],[.141,.235],[.144,.338],[.105,.427],[.003,.377],[-.071,.406],[-.14,.27]],0,.035);
    F.sai();
  }
  horizontal(F,marfim,[[.069,-.174],[.221,-.216],[.107,-.031],[.295,.069],[.053,.047],[.023,.174],[-.066,.105],[-.021,.028],[-.254,.039],[-.137,-.069],[-.172,-.214],[.006,-.118]],.035,.071);
}
function curar(F,p,cen){
  const T=THREE,lim=q=>Math.min(1,Math.max(0,q));
  const corte=[[.066,1.868],[.238,1.502],[.199,1.292],[.256,1.188],[.097,.778],[-.041,.607],
    [-.133,.907],[-.306,1.116],[-.268,1.392],[-.197,1.472],[-.154,1.689]];
  let z=.424;
  for(const [s,t,c] of [[1,.467,breu],[.887,.504,teca],[.773,.554,pinho],[.522,.577,cerne],[.417,.6,raiz]]){
    placa(F,c,corte.map(([x,y])=>[s*x,1.229+(y-1.229)*s]),z,t);z=t;
  }
  p.ferida=pt(0,1.229,z);
  const eixo=pt(.448,.162,Math.sqrt(1-.448**2-.162**2)),curso=.504;
  const extrair=t=>pt(t*eixo.x,1.229+t*eixo.y,z+t*eixo.z);
  const pega=q=>extrair(.521+curso*lim(q)),encaixe=extrair(0);
  p.flecha={comprimento:.9,espessura:.148,encaixe,eixo,curso,pega:pega(0),pegaEm:pega,montar:flechaTreino};
  p.kaito=pt(1.061,0,1.316);
  p.no=pt(0,2.471,.564);
  placa(F,verniz,ret(0,2.473,.647,.256),.424,.564);

  F.em(0,0,-1.7,0,-PI/9);
  placa(F,jade,ret(0,2.556,.636,.273),2.124,2.226);
  laco(F,-.395,2.588,2.226,'36d684',jade);
  F.sai();
  // Pétalas na laje de casca. Bacia de água e pote de sal ao lado.
  const x=-1.307,u=2.001;
  perfil(F,x,u,[[-.27,.662],[.159,.553,'6a5553'],[.193,.485,'b98859']],9);
  p.base.push(anel(x,0,u,.662,9).map(([x,y,z])=>pt(x,0,z)));
  p.rito=pt(x,.193,u);
  p.montarMovel=origem=>{
    const grupo=new T.Group(),malhas=[];
    const mat=cen?.materialFundo||origem.material||new T.MeshStandardMaterial({vertexColors:true});
    function parte(nome,criar,q){
      const f=new B.Forma(29);criar(f);
      const m=new T.Mesh(f.geo(),mat);m.name='Bordos.'+nome;m.position.copy(q);
      m.castShadow=m.receiveShadow=true;grupo.add(m);malhas.push(m);return m;
    }
    const flecha=parte('Flecha',flechaTreino,encaixe),remendo=parte('Casca',cuidado,p.ferida),
      rito=parte('Petalas',trato,p.rito),fita=parte('Restituicao',f=>laco(f,0,0,0,'27d07a',jade),p.no),segunda=parte('Voto',f=>laco(f,0,0,0,'f43939',verniz),p.no);
    flecha.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3().copy(eixo));
    const gesto=(q=0,c=0)=>{
      const t=lim(q),h=t>.98?lim(c):0;
      flecha.position.copy(extrair(curso*t));remendo.visible=h>.03;
      remendo.scale.setScalar(.22+.78*Math.min(1,h*2));
      fita.visible=h>.501;segunda.visible=!fita.visible;
      segunda.rotation.z=.284*Math.sin(Math.PI*t*.875);
      rito.visible=h<.995;
      return {pega:pega(t),eixo,ponta:extrair(t*curso),q:t,c:h};
    };
    origem.add(grupo);gesto();return {grupo,malhas,flecha,remendo,rito,fita,segunda,gesto,atualizar:gesto,pega};
  };
}
// Madeira viva que se abre em torno do nicho da Dríade.
function nicho(F,x,z,C){
  for(const t of par){
    const a=[x+t*.152,.327,z-.713],b=[x+t*.593,.646,z-.823],c=[x+t*.996,1.428,z-.762],
      d=[x+t*.906,2.347,z-.805],e=[x+t*.513,2.932,z-.798],u=[x+t*.279,3.136,z-.722];
    let P=aroIrregular(...a,.094,8);
    for(const [v,r] of [[b,.138],[c,.176],[d,.132],[e,.128],[u,.066]]){
      const Q=aroIrregular(...v,r,8);
      P=veio(F,P,Q,C,2);
    }
    cor(F,ouro);for(let j=2;j<P.length;j++)F.tri(P[0],P[j-1],P[j]);
    F.em(...u);momiji(F,0,.471*.268,0,.268,0,[verniz,bordo,alaranjado],.145,true);F.sai();
  }
}
function bacia(F,p,x,z,t){
  perfil(F,x,z,[[-.166,.263],[.119,.241,raiz],[.119,.213,cerne],[.157,.213,ouro],[.157,.169,verniz],
    [.282,.247,casca],[.309,.278,teca],[.334,.275,ouro],[.334,.232,marfim],[.307,.218,raiz]],9,'bt');
  const P=anel(x,.307,z,.218,9);
  cor(F,t?marfim:'79d3d6');
  for(let j=0;j<P.length;j++)F.tri([x,t?.384:.297,z],P[j],P[(j+1)%P.length]);
  p.base.push(anel(x,0,z,.263,9).map(([x,y,z])=>pt(x,0,z)));
  return pt(x,t?.384:.297,z);
}
function bordoAntigo(F,p,cen){
  const C=cen?.P?.andar===2?tonsFundo:tonsCasca;
  const P=baseViva(F,p,C);
  velhosRamos(F,P,C);
  anelRaiz(F,p,C,5.915,.385,5.884,49,.61);
  anelRaiz(F,p,C,7.187,.296,5.927,57,.403);
  const x=-2.688,z=.889;
  perfil(F,x,z,[[-.413,.901],[.129,.883,raiz],[.286,.827,casca],[.327,.816,teca]],10);
  p.base.push(anel(x,0,z,.901,10).map(([x,y,z])=>pt(x,0,z)));
  p.driade=pt(x,.327,z);p.druidas=[pt(-2.86,0,2.986),pt(2.921,0,2.537)];
  nicho(F,x,z,C);p.agua=bacia(F,p,1.973,2.501,false);p.sal=bacia(F,p,1.914,3.174,true);
  curar(F,p,cen);
  p.ancoras={kaito:p.kaito,driade:p.driade,druidas:p.druidas,ferida:p.ferida,no:p.no,rito:p.rito,agua:p.agua,sal:p.sal,entrada:pt(0,0,6.55)};
}

// Mesa de Lacas Cinabre. Oficina ao ar livre sem fogo exposto.
const laca=['bd252b',.306,.053], escarlate=['eb3723',.18,.047], escura=['52192b',.3],carvao=['242132',.24];
function canto(x,z,w,d,r){
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
  return [[a+r,v],[b-r,v],[b,v-r],[b,u+r],[b-r,u],[a+r,u],[a,u+r],[a,v-r]];
}
// Bordo alto polido por fora, lábio virado e fundo embutido.
function bandeja(F,x,y,z,w,d,estado=2,pigmento=escarlate){
  const sel=estado===0?[casca,cerne,pinho,teca]:estado===1?[escura,laca,escarlate,verniz]:[carvao,escura,ouro,pigmento];
  const R=(v,k)=>canto(x,z,w*k,d*k,d*.117*k).map(([u,t])=>[u,v+y,t]);
  let P=R(0,.829);
  const A=[[.047,.867],[.097,1],[.121,.99],[.121,.911],[.072,.836]];
  for(let i=0;i<A.length;i++){
    const Q=R(...A[i]);cor(F,sel[[0,1,2,2,1][i]]);unir(F,P,Q);P=Q;
  }
  cor(F,sel[3]);
  for(let i=2;i<P.length;i++)F.tri(P[0],P[i-1],P[i]);
  if(estado===2&&pigmento===escarlate){
    F.em(x,y+.072,z,-H);momiji(F,0,-d*.056,0,d*.325,.307,[teca,ouro,acucena]);F.sai();
  }
}
function cerda(F,x,y,z,a=0,s=1,corpo=floresta,ponta=verniz,vertical=false){
  F.em(x,y,z,0,a,0,s);
  perfil(F,0,0,[[0,.048],[.033,.063,ouro],[.154,.059,raiz],[.184,.059,cobre],[.501,.052,corpo],[.537,.051,ouro],[.617,.053,breu],
    [.673,.083,teca],[.742,.108,cobre],[.787,.095,ouro],[.861,.088,acucena],[.943,.073,marfim],[1.031,.045,ponta],[1.103,.003,ponta]],vertical?6:8,vertical?'b':'');
  F.sai();
}
function pincel(F,x,y,z,a,s=1,corpo=floresta,ponta=verniz){
  F.em(x,y,z,0,a,0,s);
  for(const [u,r] of [[-.339,.059],[.087,.052075]]){
    caixa(F,escura,u-.065,u+.065,0,.043,-.126,.126);
    perfil(F,u,0,[[.043,.055],[.068,.033,cobre],[.142-r,0,ouro]],6);
    for(const t of par)caixa(F,cobre,u-.048,u+.048,.043,.158,t*.112-.012,t*.112+.012);
  }
  F.em(-.493,.142,0,0,0,-H);cerda(F,0,0,0,0,1,corpo,ponta);F.sai();
  F.sai();
}
function pedraPapel(F,x,y,z){
  perfil(F,x,z,[[y,.068],[y+.044,.098,'524155'],[y+.092,.077,'706679'],[y+.131,.021,'aa8b77']],7);
}
function papelDeFolha(F,x,y,z,w,d,a,esboco=false){
  F.em(x,y,z,0,a);
  const U=(c,v,h,t)=>horizontal(F,c,canto(0,0,w*t,d*t,.024),v,h);
  U('cb9962',0,.034,1);U(acucena,.034,.053,.982);U(marfim,.053,.074,.95);
  for(const t of par)pedraPapel(F,t*w*.389,.074,-d*.336);
  F.em(0,.074,0,-H);
  if(esboco){
    placa(F,raiz,[[-w*.428,-d*.331],[-w*.183,-d*.156],[-w*.06,d*.028],[-w*.197,-d*.119],[-w*.411,-d*.212]],0,.013);
    momiji(F,w*.124,d*.052,0,.362,-.409,[verniz,laca,bordo],.098);
    momiji(F,-w*.276,.106,0,.17,.494,[carmim,bordo,alaranjado]);
    placa(F,laca,ret(w*.374,-d*.328,.124,.126),0,.017);
  }else{
    for(let j=0;j<4;j++)placa(F,[teca,alaranjado,escarlate,escura][j],ret(w*(j-1.5)*.188,.001,w*.141,d*.409),0,.011);
  }
  F.sai();F.sai();
}
function lampadaBaixa(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  perfil(F,0,0,[[0,.239],[.061,.277,raiz],[.132,.251,cobre],[.173,.252,floresta],[.206,.244,ouro],[.29,.266,luz],[.637,.266,papel],
    [.698,.231,luz],[.746,.231,bronzeLaca],[.746,.371,raiz],[.786,.386,ouro],[.874,.264,noite],[.944,.126,floresta],[1.017,.068,cobre]],8);
  momiji(F,0,.44,.266,.173,.061,[verniz,bordo,teca]);F.sai();
}
const bronzeLaca=['b86531',.361];
function trama(F){
  const A=-7.474,B=4.839,z=-3.844,Z=.548,y=3.442;
  for(const x of [A,B])for(const v of [z,Z])esteio(F,x,v,.156,y,.137);
  for(const x of [A,B]){
    caixa(F,raiz,x-.149,x+.149,y,y+.19,-4.253,1.193,'');
    for(const d of par){
      const v=d>0?1.193:-4.253;
      F.em(x,y+.095,v,0,d>0?0:PI);placa(F,ouro,los(0,0,.107,.072),0,.046);F.sai();
    }
  }
  const X=-8.181,Y=5.563,R=[[-4.521,3.959],[-4.449,3.959],[-4.272,3.897],[z-.137,3.833],[z+.137,3.833],
    [-3.109,3.911],[-2.396,4.267],[-1.25,5.016],[-.131,4.177],[.146,3.964],[Z-.137,3.833],[Z+.137,3.833],[1.275,3.891],[1.627,4.01],[1.688,4.01]];
  for(const v of [z,Z]){
    for(const x of [A,B])caixa(F,ouro,x-.123,x+.123,y+.19,3.687,v-.105,v+.105,'bt');
    caixa(F,casca,X,Y,3.687,3.833,v-.137,v+.137,'t');
  }
  // Tiras diferentes em cada pano. A trama passa por cima da borda de madeira.
  const faixa=(i,k,n)=>X+(Y-X)*(i+k)/n, n=9;
  const f=(x,j,b)=>[x,R[j][1]+b,R[j][0]];
  for(let i=0;i<n;i++){
    const a=faixa(i,0,n),b=faixa(i,1,n);
    let u=a;
    for(const [t,c] of [[.044,verniz],[.069,teca],[.932,i%2?'e6b774':'f5d08e'],[.957,teca],[1,verniz]]){
      const v=faixa(i,t,n);
      for(let j=1;j<R.length;j++){
        cor(F,j===1||j===R.length-1?(t===.932?carmim:verniz):c);
        F.quad(f(u,j-1,.066),f(u,j,.066),f(v,j,.066),f(v,j-1,.066));
        if(t===1){cor(F,acucena);F.quad(f(a,j-1,0),f(b,j-1,0),f(b,j,0),f(a,j,0));}
      }
      for(const j of [0,R.length-1]){
        cor(F,ouro);const Q=[f(u,j,0),f(v,j,0),f(v,j,.066),f(u,j,.066)];
        F.quad(...(j?Q:Q.reverse()));
      }
      u=v;
    }
    for(const t of par){
      const h=t>0?4.01:3.959;
      const x=(a+b)/2,v=t>0?1.663:-4.49,l=(b-a)/2-.014;
      F.em(x,h,v,0,t>0?0:PI);
      const d=i%2?.544:.784;
      placa(F,i%2?verniz:carmim,[[-l,0],[-l,-d*.732],[-l*.412,-d],[l*.412,-d],[l,-d*.732],[l,0]],-.018,.018,true,[5]);
      placa(F,ouro,[[-l+.031,-d*.636],[-l*.4,-d+.039],[l*.4,-d+.039],[l-.031,-d*.636],[l-.031,-d*.572],[l*.389,-d+.087],[-l*.389,-d+.087],[-l+.031,-d*.572]],.018,.036);
      if(i%2===0)momiji(F,0,-.428,.018,.383,.045,[ouro,acucena,marfim]);
      else for(const d of [-1,0,1])placa(F,pinho,los(d*.246,-.212,.089,.124),.018,.04);
      F.sai();
    }
  }
  for(const x of [X,Y])for(let j=1;j<R.length;j++){
    const Q=[f(x,j-1,0),f(x,j,0),f(x,j,.066),f(x,j-1,.066)];
    cor(F,casca);F.quad(...(x===X?Q:Q.reverse()));
  }
}
function secagem(F){
  const x=-6.223,z=-1.356,a=x-1.006,b=x+1.006,w=.61;
  const alturas=[.234,.88,1.276,1.655,2.03,2.386,2.74];
  let y=.156;
  for(let j=0;j<alturas.length;j++){
    const h=alturas[j],cor=j%2?casca:cerne;
    if(j>0)for(const t of par)caixa(F,raiz,x+.891*t-.072,x+.891*t+.072,y,h-.081,z-w+.038,z+w-.038,'bt');
    caixa(F,cor,a,b,j?h-.081:y,h,z-w,z+w,j?'':'b');
    if(j===0){
      for(const t of par){
        const u=x+t*.403;
        perfil(F,u,z,[[h,.231],[.307,.28,raiz],[.583,.324,verniz],[.656,.277,ouro],[.724,.25,escura]],8);
      }
    }
    else if(j<6)bandeja(F,x,h,z,1.51,.961,j<2?0:j<4?1:2,j===4?carvao:escarlate);
    y=h;
  }
  lampadaBaixa(F,x,2.74,z,.565);
}
// Amostras sobre a bandeja escura, com uma camada de verniz de verdade.
function amostras(F,p,Y){
  const A=[];
  for(let j=0;j<3;j++){
    const x=1.611+j*.382,z=.446;
    horizontal(F,raiz,canto(x,z,.357,.564,.039),Y,Y+.045);
    horizontal(F,pinho,canto(x,z,.317,.517,.033),Y+.045,Y+.064);
    horizontal(F,[alaranjado,escarlate,verniz][j],canto(x,z,.266,.464,.041),Y+.064,Y+.079);
    A.push(pt(x,Y+.079,z));
  }
  p.amostras=A;
  p.montarVidros=origem=>{
    const V=new B.Forma(29);
    for(const {x,y,z} of A)horizontal(V,'ffcc7c',canto(x,z,.235,.421,.043),y,y+.062);
    const t=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.147,transparent:true,opacity:.387,depthWrite:false});
    const m=new THREE.Mesh(V.geo(),t);m.name='Bordos.Verniz';origem.add(m);return m;
  };
}

function lacas(F,p){
  const L=canto(-.141,-.721,15.976,6.794,.311);
  horizontal(F,'665760',L,-.309,.067,true);
  horizontal(F,raiz,canto(-.141,-.721,15.86,6.635,.294),.067,.122);
  for(let i=0;i<16;i++){
    const z=-3.996+.409*i;
    caixa(F,['b67850','cd8a5d','c28758','cb8b58'][i%4],-7.754,7.498,.122,.156,z,z+.402);
  }
  p.base=[L.map(ponto)];
  trama(F);secagem(F);
  const y=1.086,x=-.33;
  mesa(F,x,0,.156,9.14,1.862,.93);
  for(const t of [-1,0,1]){
    const v=x+1.744*t;
    caixa(F,raiz,v-.151,v+.151,.156,.23,-.723,.723);
    caixa(F,cerne,v-.105,v+.105,.23,.862,-.605,.605,'bt');
  }
  // Peças polidas e tábua de amostras.
  bandeja(F,-3.975,y,.245,1.276,1.14,2);
  bandeja(F,-2.494,y,.264,1.392,1.087,1);
  bandeja(F,3.412,y,.396,1.217,.784,2,carvao);
  amostras(F,p,y);
  papelDeFolha(F,.357,y,.217,1.748,1.165,-.071,true);
  papelDeFolha(F,-1.156,y,.293,.876,1.003,-.144);
  bandeja(F,1.976,y,-.374,1.019,.677,2,laca);
  // Caixa de pigmentos e descanso de pincéis, junto do mestre.
  for(let j=0;j<3;j++){
    const u=.392*j-.084;
    bandeja(F,u,y,-.639,.344,.357,2,[verniz,laca,alaranjado][j]);
  }
  pincel(F,-1.157,y,-.522,-.117,1.224);
  pincel(F,3.353,y,-.269,.064,1.127,verniz,laca);
  pincel(F,3.362,y,-.644,.027,1.039,jade,carmim);
  pincel(F,-2.843,y,-.613,-.096,1.315,teca,carvao);
  lampadaBaixa(F,-4.514,y,-.581,.687);
  // Bancada de reserva. A cápsula de sal e a tigela são alcançáveis pela lateral.
  mesa(F,6.052,-2.592,.156,2.698,1.486,.79);
  bandeja(F,5.565,.946,-2.583,1.221,1.026,0);
  for(const t of par){
    const u=5.565+.25*t;
    perfil(F,u,-2.615,[[1.018,.169],[1.112,.193,raiz],[1.265,.214,t===1?cerne:jade],[1.309,.169,ouro],[1.356,.206,escura],[1.41,.124,teca]],8);
  }
  lampadaBaixa(F,6.867,.946,-2.63,1.132);
  for(const [u,v,s,c] of [[-6.308,.174,1.186,verniz],[-5.702,.441,1.043,floresta],[-6.916,-.048,1.186,carvao]]){
    perfil(F,u,v,[[.156,.199],[.241,.253,raiz],[.311,.231,ouro],[.927,.275,c],[1.018,.302,ouro],[1.078,.27,raiz]],8);
    for(let j=0;j<3;j++){
      const a=j*2*PI/3;
      cerda(F,u+.176*sin(a),1.078,v+.176*cos(a),a,s*(.818+j*.113),[cerne,noite,verniz][j],[escarlate,carmim,breu][j],true);
    }
  }
  p.tampo={...pt(x,y,0),largura:9.14,profundidade:1.862};
  p.mestre=pt(.32,.156,-1.743);p.aprendizes=[pt(-3.183,.156,-1.743),pt(3.015,.156,-1.743)];
  p.nicho=pt(5.565,1.018,-2.583);
  p.ancoras={mestre:p.mestre,aprendizes:p.aprendizes,tampo:p.tampo,nicho:p.nicho,saida:pt(6.437,.156,1.584)};
}

// Quartel Akagiri. Duas copas independentes, cada qual sustenta uma casa.
// Travessas sob o piso e duas longarinas contínuas sustentam o passadiço.
function arvoreSentinela(F,p,t){
  const x=t*7.218,z=-4.388,r=1.472,n=16,C=t>0?tonsCasca:tonsFundo;
  const base=seq(n,k=>{
    const a=(k+.5)*2*PI/n,b=[3.19,1.81,3.16,1.89,2.828,1.862,2.342,1.975][k%8];
    return [x+b*sin(a),-.581,z+b*cos(a)*(cos(a)<0?.798:1.12)];
  });
  p.base.push(base.map(([x,y,z])=>pt(x,0,z)));
  const U=base.map(([a,b,c],k)=>[x+(a-x)*.926,.186+.123*sin(k*3.827),z+(c-z)*.914]);
  let P=veio(F,base,U,C);
  P=veio(F,P,base.map(([a,b,c],k)=>[x+(a-x)*.721,.693+.363*cos(k*4),z+(c-z)*.633]),C,2);
  const B=anel(x,1.773,z,r,8);
  for(let i=0;i<n;i+=2){
    const a=P[i],b=P[i+1],c=P[(i+2)%n],u=B[i/2],v=B[(i/2+1)%8];
    cor(F,C[i%8]);F.tri(a,b,u);cor(F,C[(i+1)%8]);F.quad(b,c,v,u);
  }
  P=B;
  for(const [y,k,cores] of [[2.124,r,C],[2.169,r+.042,[cerne]],[2.23,r+.051,[ouro]],[2.396,r+.051,[floresta]],
    [2.458,r+.032,[teca]],[2.501,r,[raiz]],[5.512,r,C],[5.57,r+.062,[cerne]],[5.732,r+.054,[floresta]],
    [5.774,r+.037,[ouro]],[5.849,r,[raiz]],[6.829,1.232,C],[8.444,.973,C],[9.625,1.033,C]]){
    P=veio(F,P,anel(x,y,z,k,8),cores);
  }
  const [A,D]=garfo(P,7,4);
  const [fora,dentro]=t>0?[A,D]:[D,A];
  const h=t<0?12.39:11.852;
  const u=t*8.386;
  const V=galho(F,fora,[[x+t*.896,10.254,-4.14,.691],[x+t*1.187,h-.758,-3.354,.541],[u,h,-2.981,.352]],C);
  copa(F,V,[u,h,-2.981,4.207,t<0?3.435:3.296,3.955,.271*t,t<0?1:0,false,true]);
  const w=t*2.29,y=t<0?11.152:11.927;
  const R=galho(F,dentro,[[x-t*1.384,10.002,-4.49,.534],[x-t*2.796,10.697,-4.456,.461],[w,y,-4.257,.282]],C);
  copa(F,R,[w,y,-4.257,2.083,t<0?2.243:2.468,2.574,.684*t,t>0?1:2,false,true]);
  // A consola tem o topo cortado para encostar nas longarinas e a
  // extremidade de trás encaixada na face plana do bordo.
  F.em(x,0,z+r,0,H);
  placa(F,casca,[[0,2.634],[0,4.883],[-4.317,4.883],[-3.983,4.607],[-1.468,3.477]],-.26,.26,true,[0,1]);
  for(const s of par){
    F.em(0,0,s*.26,0,s<0?PI:0);
    placa(F,teca,[[-.169*s,3.072],[-.169*s,3.365],[-3.419*s,4.717],[-3.73*s,4.717]],0,.037);
    placa(F,ouro,los(-.476*s,4.335,.168,.162),0,.033);
    F.sai();
  }
  F.sai();
  caixa(F,raiz,x-.452,x+.452,4.883,5.395,-2.916,3.008,'-');
  placa(F,ouro,los(x,5.137,.221,.156),3.008,3.044);
}
// Na face de encosto omitir apenas a área coberta pela segunda viga.
function tabuas(F,c,x,X,y,Y,z,Z,apoios,emZ=false){
  caixa(F,c,x,X,y,Y,z,Z,'b');
  let u=emZ?z:x;
  const cobrir=v=>{
    if(v>u){
      const a=emZ?x:u,b=emZ?X:v,d=emZ?u:z,h=emZ?v:Z;
      F.quad([a,y,d],[b,y,d],[b,y,h],[a,y,h]);
    }
  };
  for(const [a,b] of apoios){cobrir(a);u=b;}
  cobrir(emZ?Z:X);
}
const vigas=[-10.37,-8.78,-6.295,-4.062,-1.407,1.407,4.062,6.295,8.78,10.37];
// Diagonais de casca. Saem da face dos troncos, contornam as consolas
// e recebem a viga frontal por baixo da varanda de chegada.
function escoras(F,t){
  const rota=[[6.733,3.141,-2.916,.106,.227,0],[6.326,3.283,-2.103,.159,.213,.224],
    [5.496,3.353,-1.177,.152,.19,.266],[4.245,3.819,.213,.151,.198,.467],
    [3.157,4.356,1.363,.164,.211,.771],[2.454,5.179,2.234,.191,.224,1.306],[2.376,5.395,2.398,.221,.221,H]];
  const S=([x,y,z,r,h,a])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x*t+r*u,y+v*h*cos(a),z-v*h*sin(a)]);
  let P=S(rota[0]);
  for(let j=1;j<rota.length;j++){
    const Q=S(rota[j]);
    if(j===2||j===4){
      const M=k=>P.map((p,i)=>p.map((v,l)=>v+(Q[i][l]-v)*k));
      const U=M(.228),V=M(.387),L=M(.441);
      cor(F,casca);unir(F,P,U);cor(F,jade);unir(F,U,V);cor(F,ouro);unir(F,V,L);
      cor(F,casca);unir(F,L,Q);
    }else{cor(F,j===5?teca:casca);unir(F,P,Q);}
    P=Q;
  }
}
function estrutura(F){
  for(const t of par)escoras(F,t);
  // Cintas passantes sobre as duas consolas.
  for(const z of [-2.01,2.398]){
    tabuas(F,casca,-10.882,10.882,5.395,5.802,z-.238,z+.238,[[-7.67,-6.766],[6.766,7.67]]);
    for(const t of par){
      const x=t*7.218;
      for(const s of par){
        const u=x+s*.257;
        caixa(F,teca,u-.118,u+.118,5.409,5.784,z+.238,z+.301,'-');
        caixa(F,ouro,u-.047,u+.047,5.435,5.758,z+.301,z+.345,'-');
      }
    }
  }
  for(const x of vigas){
    const v=Math.abs(x)<2?6.471:3.169;
    tabuas(F,raiz,x-.184,x+.184,5.802,6.127,-2.525,v,[[-2.248,-1.772],[2.16,2.636]],true);
    placa(F,teca,ret(x,5.943,.237,.176),v,v+.014);
  }
  const s=5.635/16;
  for(let j=0;j<16;j++){
    const a=-2.517+j*s;
    tabuas(F,[teca,'d69661','dea368','c28754'][j%4],-10.998,10.998,6.127,6.3,a,a+s-.012,vigas.map(x=>[x-.184,x+.184]));
  }
  for(let j=0;j<10;j++){
    const a=3.118+j*.3382;
    tabuas(F,j%2?cerne:teca,-1.746,1.746,6.127,6.3,a+.01,a+.3382,[[-1.591,-1.223],[1.223,1.591]]);
  }
}
function colunaBaixa(F,x,z,tipo=0){
  const r=tipo===2?.147:.086;
  perfil(F,x,z,[[6.3,r],[6.433,r,raiz],[6.466,r*.827,ouro],[6.905,r*.827,teca],[6.948,r*.872,floresta],
    [7.216,r*.872,casca],[7.267,r,ouro],[7.427,r,floresta],[7.465,r,ouro],[7.539,r*.656,teca]],8);
}
function caboVao(F,x,z,X,Z,y,k,t,h=.126){
  const p=(u,v)=>[x+(X-x)*u,y+(v?-k:0)-4*u*(1-u)*h,z+(Z-z)*u];
  const P=seq(7,i=>p(i/6,0)),Q=seq(7,i=>p(i/6,1));
  const W=([a,b,c])=>[a+(x===X?t:0),b,c+(x===X?0:t)];
  for(let j=1;j<P.length;j++){
    const a=P[j-1],b=P[j],c=Q[j],d=Q[j-1],u=W(a),v=W(b),w=W(c),e=W(d);
    const quad=(...q)=>F.quad(...(x===X?q:q.reverse()));
    cor(F,cerne);quad(a,b,c,d);quad(u,e,w,v);
    cor(F,pinho);quad(a,u,v,b);cor(F,casca);quad(d,c,w,e);
  }
}
function passadico(F,p){
  for(const t of par){
    const x=1.5*t;
    for(const z of [3.239,4.763,6.403])colunaBaixa(F,x,z);
    for(const [u,v] of [[3.325,4.677],[4.849,6.317]])for(const y of [7.34,6.783]){
      const flexa=y>7?.121:.077;
      const ajuste=y>7?0:.086*(1-.827);
      caboVao(F,x-.028,u-ajuste,x-.028,v+ajuste,y,y>7?.063:.042,.056,flexa);
    }
    // Balcão de proteção vazado. As bandeiras ficam fora do eixo de saída.
    const postes=[1.999,4.163,6.378,8.571,10.527].map(a=>a*t).sort((a,b)=>a-b);
    for(const u of postes)colunaBaixa(F,u,2.841);
    for(let j=1;j<postes.length;j++){
      const a=postes[j-1]+.086,b=postes[j]-.086;
      caboVao(F,a,2.818,b,2.818,7.34,.071,.046);
      caboVao(F,a-.086*(1-.827),2.818,b+.086*(1-.827),2.818,6.736,.044,.046,.076);
    }
    for(const z of [-2.172,-.011])colunaBaixa(F,10.527*t,z);
    for(const [a,b] of [[-2.086,-.097],[.075,2.755]])caboVao(F,10.527*t-.023,a,10.527*t-.023,b,7.34,.056,.046);
  }
  p.piso=6.3;p.retorno=pt(0,0,4.332);
  const centro=pt(0,6.3,6.5);
  p.ponte={...centro,centro,bordas:par.map(t=>pt(t*1.5,6.3,6.5)),postes:par.map(t=>pt(t*1.5,6.3,6.403)),
    frente:pt(0,0,1),largura:3,corrimao:7.34,livre:2.828};
  p.patrulha=[-5.538,-2.394,2.394,5.538].map((x,i)=>pt(x,6.3,i===1||i===2?1.718:1.911));
}


// As casas usam três quinas em vez de um canto reto em cada lado do telhado.
// As saias exteriores sobem nas pontas das folhas de casca.
function casinha(F,t){
  F.em(7.218*t,0,-.615);
  const h=t<0?9.307:9.116;
  const perfilCasa=(y,w,d,r,k=0)=>canto(0,0,w,d,r).map(([a,b],i)=>[a,y+(i%4===1||i%4===2?k*.944:k),b]);
  let P=perfilCasa(6.3,5.722,2.861,.489);
  const andamento=(y,w,d,r,c,k=0)=>{
    const R=perfilCasa(y,w,d,r,k);cor(F,c);unir(F,P,R);P=R;
  };
  for(const [y,c] of [[6.475,raiz],[6.537,cobre],[6.982,casca],[7.111,pinho],[h-.373,teca],[h-.262,cerne],[h-.217,ouro],[h,raiz]])
    andamento(y,5.722,2.861,.489,c);
  const v=1.4305;
  for(const s of par){
    const x=s*1.57;
    painel(F,x-.672,x+.672,7.245,h-.441,v,3);
    const u=s*.417;
    caixa(F,jade,u-.417,u+.417,6.362,h-.39,v,v+.115,s>0?'-e':'-');
    caixa(F,floresta,u-.353,u+.353,6.476,h-.482,v+.115,v+.163,'-');
    for(let j=0;j<3;j++)placa(F,papel,ret(u,h-.718-j*.221,.577,.166),v+.163,v+.181);
    placa(F,ouro,los(u-.233*s,7.394,.041,.169),v+.163,v+.197);
    momiji(F,u,6.949,v+.163,.244,t*.246,[cerne,cobre,ouro]);
    F.em(2.861*s,0,0,0,s*H);
    painel(F,-.784,.784,7.275,h-.415,0,3);F.sai();
  }
  F.em(0,0,-v,0,PI);
  for(const s of par)painel(F,s*1.167-.96,s*1.167+.96,7.277,h-.514,0,3);
  F.sai();
  // Beiral curvo de seis panos e lanternas sob os ombros.
  andamento(h,6.921,4.363,.788,casca);
  andamento(h+.112,7.04,4.456,.812,floresta);
  andamento(h+.143,7.049,4.477,.818,ouro);
  andamento(h+.267,7.076,4.497,.828,noite);
  andamento(h+.318,6.189,3.938,.732,jade);
  andamento(h+.355,5.811,3.709,.712,t<0?cobre:ouro);
  andamento(h+.568,4.606,2.884,.668,t<0?'24535a':'417070');
  andamento(h+.967,3.128,1.874,.513,t<0?'21414d':'34525b');
  const topo=h+(t<0?1.389:1.803);
  andamento(topo,1.342,.817,.287,floresta);
  andamento(topo+.052,1.467,.916,.312,ouro);
  andamento(topo+.148,1.413,.839,.309,noite);
  andamento(topo+.257,.729,.471,.153,jade);
  cor(F,floresta);
  for(let j=2;j<P.length;j++)F.tri(P[0],P[j-1],P[j]);
  perfil(F,0,0,[[topo+.257,.133],[topo+.32,.143,ouro],[topo+.53,.046,floresta],[topo+.669,.009,ouro]],7);
  for(const s of par)capuz(F,s*2.479,h,1.794,.66);
  // Folha sob o arco de vigia.
  placa(F,raiz,ret(0,h-.441,.196,.068),v+.115,v+.2,false,['frente']);
  placa(F,raiz,disco(0,h-.438,.398,12),v+.2,v+.274,true);
  placa(F,ouro,disco(0,h-.438,.363,12),v+.274,v+.323);
  placa(F,jade,disco(0,h-.438,.312,12),v+.323,v+.351);
  momiji(F,0,h-.497,v+.351,.277,0,[pinho,ouro,marfim]);
  F.sai();
}
// Aljavas fechadas para a chuva. Hastes sem ferros de guerra.
function aljava(F,x,z,a){
  perfil(F,x,z,[[6.3,.231],[6.433,.243,raiz],[6.499,.221,cobre],[7.078,.236,verniz],[7.126,.262,ouro],[7.217,.253,floresta],[7.233,.232,raiz]],7);
  for(let j=0;j<4;j++){
    const u=x+.115*sin(a+j*H),v=z+.115*cos(a+j*H),h=7.521+.061*j;
    perfil(F,u,v,[[7.233,.021],[h,.021,pinho],[h+.239,.021,teca]],8);
    for(const d of par){
      const i=.021*d;
      placa(F,d>0?fita:marfim,[[u+i,h+.027],[u+i+.042*d,h+.101],[u+i+.042*d,h+.232],[u+i,h+.193]],v-.006,v+.006,true,[3]);
    }
  }
}
function arcosTreino(F){
  caixa(F,raiz,-3.771,-1.072,6.3,6.422,-1.678,-.739);
  for(const x of [-3.423,-2.716,-2.021]){
    F.em(x,6.422,-1.233);
    const R=[[0,0],[.271,.259],[.426,.618],[.427,1.061],[.507,1.463],[.414,1.975],[.211,2.292],[0,2.413],
      [.044,2.297],[.286,1.919],[.346,1.493],[.284,1.091],[.309,.658],[.219,.341],[-.058,.021]];
    placa(F,cerne,R,-.048,.048,true);
    const baixo=x=>[x,.021+(x+.058)*.32/.277],alto=x=>[x,2.413-x*.116/.044];
    placa(F,acucena,[baixo(.011),baixo(.026),alto(.026),alto(.011)],-.011,.011,true,[0,2]);
    placa(F,floresta,[[.32,1.096],[.415,1.073],[.473,1.452],[.358,1.454]],.048,.076);
    F.sai();
  }
  for(const x of [-3.542,-1.334]){
    caixa(F,cerne,x-.058,x+.058,6.422,8.247,-1.551,-1.434,'bt');
    caixa(F,ouro,x-.096,x+.096,8.247,8.344,-1.579,-1.413,'');
  }
  caixa(F,teca,-3.553,-1.313,7.129,7.211,-1.434,-1.315,'-');
  for(const x of [-3.423,-2.716,-2.021]){
    caixa(F,floresta,x-.077,x+.079,6.422,6.581,-1.429,-1.281,'b+');
    caixa(F,cobre,x+.337,x+.393,7.141,7.201,-1.315,-1.281,'-+');
  }
  aljava(F,-1.451,-.276,.492);aljava(F,-2.121,-.352,.1);
  mesa(F,2.714,-.925,6.3,2.854,1.147,.831);
  // Cartão de vento, régua e haste sobre a mesa de manutenção.
  caixa(F,marfim,1.807,2.291,7.131,7.18,-1.275,-.552);
  for(const j of [0,1,2])caixa(F,j===2?verniz:fita,1.905,2.147,7.18,7.193,-.706-.092*j,-.671-.092*j);
  for(let i=0;i<3;i++){
    const u=-.709-i*.163;
    caixa(F,i%2?cerne:teca,2.498,3.866,7.131,7.189,u,u+.051);
    caixa(F,fita,3.473,3.669,7.189,7.246,u+.004,u+.047);
  }
  lampadaBaixa(F,1.58,7.131,-.87,.551);
}
function bandeirola(F,x,z,t){
  const h=t<0?11.116:10.137;
  perfil(F,x,z,[[6.3,.158],[6.552,.113,raiz],[6.607,.108,ouro],[6.687,.058,cerne],[h,.058,teca],[h+.107,.097,ouro],[h+.176,.022,raiz]],8);
  F.em(x+t*.058,h,z,0,t<0?PI:0);
  const L=[[0,-.16],[.511,-.093],[.986,-.274],[1.517,-.416],[1.783,-.268],[1.605,-.611],[1.97,-.882],
    [1.484,-.783],[.913,-.958],[.333,-.717],[0,-.818]];
  placa(F,fita,L,-.022,.022,true,[L.length-1]);
  for(const u of par){
    F.em(.548,-.552,u*.022,0,u<0?PI:0);
    momiji(F,0,0,0,.261,-.146,[acucena,ouro,marfim]);F.sai();
  }
  F.sai();
}

function quartel(F,p){
  p.base=[];
  for(const t of par)arvoreSentinela(F,p,t);
  estrutura(F);passadico(F,p);
  for(const t of par){casinha(F,t);bandeirola(F,t*3.438,2.011,t);}
  arcosTreino(F);
  p.ancoras={ponte:p.ponte,patrulha:p.patrulha,retorno:p.retorno};
}

B.MARCOS.x29=function(cen,F,p){
  const fazer={eco,bordo:bordoAntigo,lacas,quartel}[p.k];
  if(!fazer)return;
  const L=new B.Forma(291359);L.va=.039;
  fazer(L,p,cen);
  volume(p,L);
  F.gruda(L);
};
})(window.BT);

