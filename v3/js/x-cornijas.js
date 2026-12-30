// Vyrmheim · Debaixo da sombra · PROPOSTA para o Bonfire Nexus
// Fachada +Z, piso na cota zero. As coordenadas de encaixe continuam locais.
(function(B){
'use strict';
const {PI,sin,cos,tan,hypot}=Math, par=[-1,1], seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const q=(x,y,z)=>({x,y,z}), meia=PI/2;
const breu='17192c', sombra='282639', pedra='494857', junta='343546', basalto='56576a',
  granito='777d92', ferro=['33405a',.52], aco=['607591',.37], prata=['b6cdde',.41],
  cedro='744339', cedro2='8d5240', trave='512f31', casca='a86a49', couro='ba7b46',
  bronze=['a35935',.46], latao=['d48a49',.39], ouro=['ffcb76',.35], mel=['ff933e',0,1.22],
  luz=['ffce77',0,1.62], vinho='762037', rubi='ab3141', sangue='521d31', cereja='cb534d',
  gelo='8fbfd5', neve='dfedf6', azul='507698', cristal=['b4edff',.17,.23];
const cor=(F,c)=>Array.isArray(c)?F.cor(...c):F.cor(c);
const ret=(x,y,l,h)=>[[x-l/2,y-h/2],[x+l/2,y-h/2],[x+l/2,y+h/2],[x-l/2,y+h/2]];
const los=(x,y,l,h)=>[[x,y-h],[x+l,y],[x,y+h],[x-l,y]];
const pol=(x,y,r,n=6)=>seq(n,i=>[x+cos((2*i+1)*PI/n)*r,y+sin((2*i+1)*PI/n)*r]);
function liga(F,A,B,omite=[]){
  for(let i=0;i<A.length;i++){
    if(omite.includes(i))continue;
    const j=(i+1)%A.length;
    F.quad(A[i],A[j],B[j],B[i]);
  }
}
// Aberturas também nas superfícies de contato, para não duplicar as faces.
function placa(F,c,P,z,d,omite=[],tras=false){
  if(P.reduce((a,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return a+x*v-y*u;},0)<0)P=P.slice().reverse();
  const A=P.map(p=>[...p,z]), D=P.map(p=>[...p,z+d]);
  cor(F,c);
  liga(F,A,D,omite);
  if(P.length===4){
    F.quad(...D);if(tras)F.quad(...A.reverse());
  }else{
    for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){
      F.tri(D[i],D[j],D[k]);if(tras)F.tri(A[i],A[k],A[j]);
    }
  }
}
function cx(F,c,x,y,z,l,h,d,o='-'){
  cor(F,c);
  const A=ret(x,y,l,h).map(p=>[...p,z]),D=A.map(([u,v])=>[u,v,z+d]);
  for(let i=0;i<4;i++){
    if(o.includes('brte'[i]))continue;
    const j=(i+1)%4;
    F.quad(A[i],A[j],D[j],D[i]);
  }
  if(!o.includes('-'))F.quad(...A.reverse());
  if(!o.includes('+'))F.quad(...D);
}
const pino=(F,x,y,z,r=.079,c=latao)=>placa(F,c,pol(x,y,r),z,.048);
function friso(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  placa(F,latao,los(0,0,.28,.61),0,.089);
  placa(F,vinho,los(0,0,.185,.427),.089,.045);
  placa(F,ouro,los(0,0,.087,.22),.134,.032);
  for(const a of par)for(let i=0;i<3;i++){
    const t=.35+i*.307;
    placa(F,i?latao:ouro,[[t*a,-.17+i*.091],[(t+.161)*a,-.02+i*.091],
       [(t+.382)*a,.55+i*.042],[(t+.193)*a,.33+i*.076]].map(([u,v])=>[u-a*i*.007,v]),0,.08);
  }
  F.sai();
}
function janela(F,x,y,z,w=1,h=1){
  F.em(x,y,z,0,0,0,[w,h,1]);
  const aro=(c,r,a,b,p,t)=>placa(F,c,[[-r,-a],[r,-a],[r,b],[0,a],[-r,b]],p,t,p===0?[0]:[]);
  aro(breu,.67,1.18,.57,0,.103);
  aro(aco,.573,1.08,.56,.103,.059);
  aro(sombra,.476,.95,.504,.162,.056);
  for(const a of par){
    placa(F,mel,[[a*.365,-.75],[a*.073,-.75],[a*.073,-.206],[a*.365,-.206]],.218,.025);
    placa(F,luz,[[a*.365,-.108],[a*.073,-.108],[a*.073,.749],[a*.365,.452]],.218,.025);
  }
  cx(F,granito,0,-1.25,0,1.51,.14,.34,'-');
  cx(F,neve,0,-1.146,.154,1.31,.068,.178,'b');
  F.sai();
}
function portal(F){
  // O piso da rua continua sob o vão, até as folhas recuadas.
  for(const a of par){
    cx(F,basalto,a*1.174,1.474,1.8,.452,3.148,.384);
    for(const [y,h] of [[.355,.461],[2.707,.33]]){
      cx(F,ferro,a*1.194,y,2.184,.374,h,.13);
      pino(F,a*1.174,y,2.314,.106);
    }
    cx(F,bronze,a*.968,1.343,2.184,.029,2.68,.091);
  }
  placa(F,junta,[[-1.65,3.048],[1.65,3.048],[1.65,3.343],[0,4.38],[-1.65,3.343]],1.8,.464,[0]);
  placa(F,vinho,[[-1.31,3.129],[1.31,3.129],[0,4.161]],2.264,.096);
  friso(F,0,3.456,2.36,.482);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.22;
    cx(F,i%2?trave:cedro,x,1.38,.338,.205,2.834,.058);
  }
  for(const a of par){
    for(const y of [.572,1.949]){
      cx(F,ferro,a*.44,y,.396,.798,.181,.07);
      for(const r of [.156,.672])pino(F,a*r,y,.466,.056);
    }
    placa(F,latao,los(a*.174,1.272,.087,.169),.396,.094);
    cx(F,mel,a*.443,2.504,.396,.63,.183,.041);
  }
}
function escada(F,p){
  const x=-3.55,H=5.82,z=y=>5.33-(5.33-4.112)*y/H;
  p.pe=q(x,0,5.33);p.alto=q(x,H,3.92);
  const r=.115;
  for(const a of par){
    F.em(x+a*.73,0,0,0,-meia);
    const lance=(c,h,j,zi=z(h),zj=z(j),o=[0,2])=>{
      placa(F,c,[[zi-r,h],[zi+r,h],[zj+r,j],[zj-r,j]],-.098,.196,o,true);
    };
    lance(ferro,-.154,.46,z(-.154),z(.46),[2]);
    lance(casca,.46,5.51);
    lance(ferro,5.51,H);
    lance(cedro2,H,6.663,z(H),z(H));
    lance(latao,6.663,6.828,z(H),z(H),[0]);
    // Sapata rente à viga do balcão.
    placa(F,aco,[[3.92,5.527],[z(5.527)-r,5.527],[z(5.748)-r,5.748],[3.92,5.748]],-.077,.154,[1,3],true);
    F.sai();
  }
  p.degraus=seq(18,i=>{
    const y=H*(i+1)/18,u=z(y-.054);
    cx(F,i===17?aco:i%3?cedro2:casca,x,y-.054,u-.08,1.264,.108,.16,'re');
    if(i%3===2)cx(F,latao,x,y-.054,u+.08,1.186,.061,.025);
    return {...q(x,y,u),largura:1.264,profundidade:.16};
  });
}
function vigia(F,p){
  // Desembarque de 1,264 m. A prancha da vigia avança além da água do telhado.
  cx(F,trave,0,5.499,-4.79,13.92,.298,8.71,'b');
  cx(F,cedro,0,5.734,-4.79,13.92,.172,8.71,'bt');
  for(let i=0;i<24;i++)cx(F,[cedro2,casca,cedro][i%3],-6.67+.58*i,5.82,-4.79,.58,0,8.71,'ber+-');
  for(const a of par){
    F.cor(trave);
    const u=a*6.96,v=a*6.6;
    if(a===1)F.quad([u,5.35,3.92],[u,5.35,-4.79],[v,5.35,-4.79],[v,5.35,3.92]);
    else F.quad([u,5.35,-4.79],[u,5.35,3.92],[v,5.35,3.92],[v,5.35,-4.79]);
  }
  for(const [u,v] of [[-4.79,-4.36],[1.8,3.92]])F.quad([-6.6,5.35,u],[6.6,5.35,u],[6.6,5.35,v],[-6.6,5.35,v]);
  for(const x of [-6.18,-4.802,-2.292,2.24,4.032,6.18]){
    F.em(x,0,0,0,-meia);
    placa(F,cedro,[[1.8,3.69],[3.49,5.04],[1.8,5.04]],-.156,.312,[1,2],true);
    cx(F,trave,2.846,5.195,-.201,2.092,.31,.402,'te');
    cx(F,bronze,3.799,5.19,-.251,.167,.212,.05,'+');
    cx(F,bronze,3.799,5.19,.201,.167,.212,.05);
    F.sai();
  }
  const apoios=[-6.632,-4.659,-2.442,-.882,.83,3.12,4.526,6.632];
  p.poleiros=[.83,3.12].map(x=>q(x,7.28,3.77));
  p.vigia=q(5.68,5.82,2.845);
  for(const [i,x] of apoios.entries()){
    const pouso=i===4||i===5,alto=pouso?7.06:6.867;
    cx(F,cedro,x,(alto+5.82)/2,3.656,.235,alto-5.82,.228,'bt');
    cx(F,ferro,x,5.952,3.884,.207,.226,.032);
    pino(F,x,5.952,3.916,.059);
    cx(F,pouso?latao:aco,x,alto+.067,3.631,pouso?.805:.281,.134,.278,pouso?'t':'');
    cx(F,pouso?casca:neve,x,alto+.177,pouso?3.618:3.639,pouso?.933:.268,.086,pouso?.304:.262,pouso?'':'b');
    if(!i||i===2)continue;
    const u=apoios[i-1];
    for(const y of i===7?[6.088]:[6.092,6.648])
      cx(F,y<6.2?trave:cedro2,(x+u)/2,y,3.695,x-u-.235,.129,.15,'re');
  }
  for(const a of par){
    for(const z of (a<0?[2.62]:[-4.48,-2.045,.54,2.224])){
      cx(F,ferro,6.632*a,6.308,z-.117,.235,.976,.234,'bt');
      cx(F,neve,6.632*a,6.843,z-.134,.274,.094,.268,'');
    }
    const pontos=a<0?[2.62,3.77]:[-4.48,-2.045,.54,2.224,3.77];
    for(let i=1;i<pontos.length;i++)for(const y of [6.09,6.608]){
      const u=pontos[i-1]+.117,v=pontos[i]-(i===pontos.length-1?.114:.117);
      cx(F,cedro,6.632*a,y,u,.134,.126,v-u,'+-');
    }
  }
  for(const y of [6.09,6.608])cx(F,cedro,5.051,y,-4.55,2.927,.126,.14,'re');
  cx(F,ferro,3.47,6.322,-4.597,.235,1.004,.234,'b');
}
function telhado(F){
  const x=-2.03, H=9.63, m=.617, W=5.19, h=t=>H-m*t;
  F.em(x,0,0);
  const w=4.39,fundo=-4.279,frente=1.536,beiral=-4.928,beira=1.85;
  placa(F,cedro,[[-w,5.82],[w,5.82],[w,h(w)],[0,H],[-w,h(w)]],fundo,frente-fundo,[0,2,3],true);
  for(const a of par){
    // Losangos de cobre e nervuras na empena.
    F.em(0,0,a===1?frente:fundo,0,a===1?0:PI);
    cx(F,trave,0,6.124,0,8.73,.223,.129);
    for(const lado of par){
      for(const [u,y,l] of [[1.616,7.27,2.06],[2.438,6.995,1.51],[3.268,6.759,1.017]]){
        cx(F,trave,u*lado,y,0,.181,l,.11);
      }
      placa(F,latao,[[lado*1.616,6.825],[lado*3.268,6.395],[lado*3.268,6.503],[lado*1.616,7.057]],.11,.07);
    }
    placa(F,breu,los(0,7.592,1.395,1.332),0,.128);
    placa(F,latao,los(0,7.592,1.261,1.227),.128,.077);
    placa(F,sangue,los(0,7.592,1.09,1.06),.205,.069);
    for(const b of par)for(const j of par)
      placa(F,b===j?mel:luz,[[.069*b,7.592+.069*j],[.873*b,7.592+.069*j],[.069*b,7.592+.853*j]],.274,.084);
    F.sai();
  }
  // Cada fileira termina no espelho da próxima. O bordo alterna neve e barro.
  const cores=[rubi,'902838','bb4047','83253a',vinho,cereja];
  for(const a of par){
    function face(c,A,B,C,D){cor(F,c);if(a===1)F.quad(A,B,C,D);else F.quad(A,D,C,B);}
    const pt=(t,j,z)=>[a*t,h(t)+j,z];
    // Forro só nas partes visíveis do telhado.
    for(const [u,v,z,d] of [[0,W,beiral,fundo],[0,W,frente,beira],[w,W,fundo,frente]])
      face(trave,pt(u,0,z),pt(v,0,z),pt(v,0,d),pt(u,0,d));
    const r=(W-.285)/8;
    const faixas=[[0,.285,.393,.393],...seq(8,i=>[.285+i*r,.285+(i+1)*r,.241,.315])];
    for(const [i,[u,v,y,Y]] of faixas.entries()){
      const fim=i===0?.241:i===8?0:.241;
      const n=12;
      for(let j=0;j<n;j++){
        const z=beiral+(beira-beiral)*j/n,d=beiral+(beira-beiral)*(j+1)/n;
        const nevou=i===0||((i>=2&&i<=5)&&j<2+(i%3))||((i===7||i===8)&&j>8+i%2);
        const telha=nevou?(i===0?neve:j===0?gelo:'c3dcea'):cores[(i*11+j*7+(i*j)%5)%6];
        face(telha,pt(u,y,z),pt(u,y,d),pt(v,Y,d),pt(v,Y,z));
        face(i===8?ferro:nevou?gelo:sangue,pt(v,Y,z),pt(v,Y,d),pt(v,fim,d),pt(v,fim,z));
      }
      face(i===0?ouro:bronze,pt(u,0,beira),pt(v,0,beira),pt(v,Y,beira),pt(u,y,beira));
      face(i===0?ouro:bronze,pt(u,0,beiral),pt(u,y,beiral),pt(v,Y,beiral),pt(v,0,beiral));
    }
    for(const lado of par){
      F.em(0,0,lado===1?beira:beiral,0,lado===1?0:PI);
      const ptr=(u,d)=>[a*u,h(u)+d];
      placa(F,ferro,[ptr(.116,.022),ptr(W-.135,.022),ptr(W-.135,.19),ptr(.116,.19)],0,.109);
      placa(F,latao,[ptr(.957,.085),ptr(W-.269,.085),ptr(W-.269,.123),ptr(.957,.123)],.109,.027);
      // As pontas de ferro da cumeeira lembram os ferrões do Coro.
      placa(F,aco,[ptr(.14,.077),ptr(.744,.068),[a*1.008,10.375],[a*.437,9.905]],.109,.113);
      placa(F,ouro,[[a*.462,9.661],[a*.594,9.457],[a*.876,10.104]],.222,.053);
      F.sai();
    }
    for(const [z,l,r] of [[-3.95,.68,.103],[-3.675,.415,.11],[-3.36,.861,.123],[-2.736,.348,.069],
      [.356,.504,.076],[.591,.78,.122],[.897,.44,.093],[1.193,.66,.103]]){
      const u=W-.211;
      const D=seq(5,i=>pt(u+r*cos(i*2*PI/5),0,z+r*sin(i*2*PI/5)));
      for(let j=0;j<D.length;j++){
        cor(F,j%2?gelo:cristal);
        F.tri(D[a>0?j:(j+1)%5],D[a>0?(j+1)%5:j],[a*u,h(u)-l*(a===1?.55:1),z+.024]);
      }
    }
  }
  F.sai();
}
function quartel(F,p){
  p.soleira=q(0,0,1.8);
  // Corpo de pedra negra. Recorte de 1,896 m na fachada, sem piso duplicado.
  const fres=1.8;
  cx(F,pedra,0,2.525,-4.36,13.2,5.65,6.16,'+t');
  for(const a of par){
    cor(F,pedra);
    const x=a*.948,u=a*6.6;
    const A=[[x,-.3,fres],[u,-.3,fres],[u,3.048,fres],[x,3.048,fres]];
    F.quad(...(a===1?A:A.reverse()));
    const L=[[x,-.3,fres],[x,3.048,fres],[x,3.048,.338],[x,-.3,.338]];
    F.quad(...(a===1?L:L.reverse()));
  }
  cor(F,pedra);
  F.quad([-6.6,3.048,fres],[6.6,3.048,fres],[6.6,5.35,fres],[-6.6,5.35,fres]);
  cor(F,sombra);
  F.quad([-.948,3.048,.338],[.948,3.048,.338],[.948,3.048,fres],[-.948,3.048,fres]);
  F.quad([-.948,-.3,.338],[.948,-.3,.338],[.948,3.048,.338],[-.948,3.048,.338]);
  portal(F);
  for(const a of par){
    // Paredes curtas com pilares, bandeiras do Coro e contrafortes.
    F.em(a*6.6,0,-1.28,0,a*meia);
    for(const b of par){
      janela(F,1.347*b,2.681,0,1.106,1.153);
      cx(F,junta,2.662*b,2.535,0,.582,5.63,.26,'-t');
      cx(F,basalto,2.662*b,2.381,.26,.43,5.022,.224);
      for(const y of [.43,4.43])cx(F,aco,2.662*b,y,.484,.426,.32,.093);
    }
    cx(F,ferro,0,4.623,0,4.718,.394,.18,'-');
    cx(F,latao,0,4.719,.18,4.613,.062,.039);
    cx(F,junta,0,.346,0,4.734,1.194,.32);
    cx(F,basalto,0,.464,.32,4.661,.874,.132);
    cx(F,granito,0,.97,.452,4.596,.159,.091);
    placa(F,sangue,[[-.515,4.409],[-.515,1.737],[0,1.204],[.515,1.737],[.515,4.409]],0,.114);
    placa(F,rubi,[[-.434,4.347],[-.434,1.786],[0,1.356],[.434,1.786],[.434,4.347]],.114,.063);
    friso(F,0,3.163,.177,.284);
    placa(F,latao,los(0,2.2,.109,.462),.177,.053);
    F.sai();
    for(const x of [a*3.073,a*5.211])janela(F,x,2.54,fres,1.04,1.122);
    cx(F,junta,a*4.018,.302,fres,5.074,1.104,.241);
    for(let i=0;i<4;i++)cx(F,i%2?basalto:pedra,a*(2.133+i*1.26),.275,2.041,1.198,1.028,.121);
    cx(F,granito,a*4.018,.821,2.162,4.977,.165,.088);
    for(const x of [1.979,4.103,6.192])cx(F,junta,a*x,2.255,fres,.273,2.69,.187);
    for(const [x,h] of [[a===1?3.188:3.413,1.087],[5.38,.707]]){
      cx(F,trave,x*a,4.412,fres,h,.279,.197);
      cx(F,latao,x*a,4.412,fres+.197,h*.88,.055,.058);
    }
  }
  F.em(0,0,-4.36,0,PI);
  for(let i=0;i<6;i++)janela(F,(i-2.5)*1.985,2.557,0,.965,1.166);
  for(let i=0;i<7;i++){
    const x=(i-3)*1.985;
    cx(F,junta,x,2.247,0,.448,5.034,.234);
    cx(F,basalto,x,2.324,.234,.333,4.791,.237);
    cx(F,aco,x,4.226,.471,.302,.227,.073);
    pino(F,x,4.226,.544);
    if(i===6)continue;
    cx(F,junta,x+.9925,.33,0,1.537,1.134,.272,'re-');
    cx(F,granito,x+.9925,.816,.272,1.442,.162,.106);
  }
  cx(F,trave,0,5.057,0,13.01,.363,.344);
  F.sai();
  vigia(F,p);escada(F,p);telhado(F);
}

// II · O calor sobe da Garganta pelo duto que atravessa a raiz da cornija.
function mapa(F,c,A){cor(F,c);for(let i=1;i<A.length-1;i++)F.tri(A[0],A[i],A[i+1]);}
const an=(n,y,r,t=0)=>seq(n,i=>[r*sin(t+2*i*PI/n),y,r*cos(t+2*i*PI/n)]);
function volta(F,n,P,topo=false,base=false,t=0){
  let A=an(n,P[0][0],P[0][1],t);
  if(base)mapa(F,P[1][2],A.slice().reverse());
  for(let i=1;i<P.length;i++){
    const [y,r,c]=P[i],Q=an(n,y,r,t);
    cor(F,c);liga(F,A,Q);A=Q;
  }
  if(topo)mapa(F,P.at(-1)[2],A);
}
function plataforma(F,p){
  const N=20,R=8.85,Z=R*cos(PI/10);
  function perimetro(y){
    const a=an(N,y,R);
    a[0][2]=Z;a[10][2]=-Z;return a;
  }
  const fundo=perimetro(-.71),raiz=an(N,-.71,1.218),topo=perimetro(0);
  let a=fundo;
  for(const [y,c] of [[-.524,ferro],[-.421,bronze],[-.105,trave],[0,aco]]){
    const b=perimetro(y);cor(F,c);liga(F,a,b);a=b;
  }
  cor(F,junta);liga(F,raiz,fundo);
  const via=['836c6b','85635a','785851','986e5c'];
  let U=an(N,0,2.425);
  for(const [r,c] of [[2.83,basalto],[2.948,latao],[3.733,granito],[3.827,junta],[5.813,pedra],
    [5.96,granito],[6.524,basalto],[6.641,junta],[8.265,via],[8.393,ferro],[R,cedro]]){
    const V=r===R?topo:an(N,0,r);
    for(let i=0;i<N;i++){
      const j=(i+1)%N;
      cor(F,c===via?via[i%4]:c);
      if(r===3.733){
        const t=i+.5,D=[3.63*sin(t*PI/10),0,3.63*cos(t*PI/10)];
        F.tri(U[i],V[i],D);F.tri(V[i],V[j],D);F.tri(V[j],U[j],D);
        cor(F,i%5===0||j%5===0?ouro:basalto);F.tri(U[i],D,U[j]);
      }else F.quad(U[i],V[i],V[j],U[j]);
    }
    U=V;
  }
  // Soleira e placa de ancoragem com face plana para o encaixe da ponte e da rocha.
  const l=2.236;
  cx(F,cedro,0,-.384,Z,l*2,.652,8.805-Z,'-');
  cx(F,aco,0,-.029,Z,l*2,.058,8.805-Z,'-b');
  p.soleira={...q(0,0,8.805),largura:2*l};
  cx(F,ferro,0,-2.107,-8.785,4.848,3.98,8.785-Z,'+');
  cor(F,ferro);F.quad([-2.424,-4.097,-Z],[2.424,-4.097,-Z],[2.424,-.71,-Z],[-2.424,-.71,-Z]);
  p.ancoras=[{...q(0,-2.107,-8.785),largura:4.848,altura:3.98}];
  for(const lado of par){
    F.em(lado*1.922,0,0,0,-meia);
    // Mãos-francesas abertas entre o tirante de baixo e a longarina da borda.
    cx(F,trave,-.51,-.935,-.252,2*(Z-.51),.45,.504,'et');
    const y=z=>-3.921+(z+Z)*2.33/(Z+6.5);
    placa(F,aco,[[-Z,y(-Z)],[6.78,y(6.78)],[6.78,-1.16],[6.5,-1.16],[-Z,y(-Z)+.431]],-.202,.404,[2,4],true);
    for(const z of [-6.517,-3.342,0,3.4]){
      placa(F,cedro,[[z-.165,y(z-.165)+.431],[z+.165,y(z+.165)+.431],[z+.165,-1.16],[z-.165,-1.16]],-.159,.318,[0,2],true);
    }
    for(const z of [-6.517,-3.342,0,3.4,6.48]){
      if(lado===1||z<-6||z>6)cx(F,bronze,z,-.936,.252,.516,.281,.062);
      if(lado===-1||z<-6||z>6)cx(F,bronze,z,-.936,-.314,.516,.281,.062,'+');
      if(lado===1||z<-6||z>6)pino(F,z,-.936,.314,.085);
    }
    F.sai();
    // Escoras laterais de retorno em três cotas de carga.
    for(const z of [-3.342,0,3.4]){
      F.em(0,0,z,0,lado===1?0:PI);
      placa(F,junta,[[2.174,-1.153],[6.674,-.965],[6.674,-.71],[2.174,-.71]],-.125,.25,[2,3],true);
      F.sai();
    }
  }
  // Cotovelo de ferro. A curva conserva o diâmetro útil do canal no pé da plataforma.
  const tubos=[[-.71,0,1.218,0],[-.974,0,1.218,0,ferro],[-1.075,0,.761,0,bronze],
    [-1.386,0,.761,0,aco],[-2.195,-.303,.761,PI/4,ferro],[-2.498,-1.13,.761,meia,aco],
    [-2.498,-2.72,.761,meia,ferro],[-2.498,-2.72,.899,meia,bronze],[-2.498,-3.1,.899,meia,bronze],
    [-2.498,-3.1,.761,meia,bronze],[-2.498,-7.983,.761,meia,ferro],[-2.498,-7.983,1,meia,latao],[-2.498,-Z,1,meia,bronze]];
  let V=raiz;
  for(const [y,z,r,t,c] of tubos.slice(1)){
    const W=an(N,0,r).map(([x,_,u])=>[x,y-u*sin(t),z+u*cos(t)]);
    cor(F,c);liga(F,W,V);V=W;
  }
}
function guias(F,p){
  const raio=8.128, v=an(20,0,raio);
  v[10][2]=-8.038;
  const r=.145;
  for(const [i,[x,_,z]] of v.entries()){
    if(i===0)continue;
    const ponta=i===1||i===19;
    cx(F,ferro,x,.14,z-.207,.415,.28,.414,'b');
    cx(F,cedro,x,.677,z-r,r*2,.794,r*2,'bt');
    cx(F,aco,x,1.145,z-.177,.354,.142,.354,'');
    if(ponta){
      cx(F,bronze,x,1.287,z-.15,.3,.142,.3,'b');
      cx(F,cristal,x,1.477,z-.112,.224,.238,.224,'bt');
      cx(F,ferro,x,1.644,z-.157,.314,.096,.314,'');
    }else cx(F,neve,x,1.271,z-.167,.334,.11,.334,'b');
    if(i===1)continue;
    // As pontas têm corte rente à face do poste, inclusive na mudança de eixo.
    const [X,__,Z]=v[i-1],dx=x-X,dz=z-Z,m=Math.max(Math.abs(dx),Math.abs(dz));
    const sec=(t,y)=>{
      const u=X+t*dx,b=Z+t*dz,s=.055;
      const D=Math.abs(dx)>=Math.abs(dz)?[0,0,-Math.sign(dx)*s]:[Math.sign(dz)*s,0,0];
      return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([j,k])=>{
        const l=t<.25?1:t>.75?-1:0;
        const corrige=(delta,offset)=>offset?l*Math.sign(delta)*Math.min(0,r-s-.006-Math.abs(delta)*r/m):0;
        const du=corrige(dx,D[0]),dv=corrige(dz,D[2]);
        return [u+j*D[0]+du,y+k*s,b+j*D[2]+dv];
      });
    };
    let a=sec(r/m,.91);
    for(const [t,y] of [[.32,.764],[.5,.723],[.68,.764],[1-r/m,.91]]){
      const b=sec(t,y);cor(F,couro);liga(F,a,b);a=b;
    }
  }
  p.guias=[19,1].map(i=>q(v[i][0],.91,v[i][2]+r));
}
function boca(F,p){
  volta(F,20,[[0,2.425],[.208,2.425,ferro],[.304,2.316,latao],[.649,2.316,basalto],
    [.746,2.428,bronze],[.89,2.428,aco],[.981,2.258,granito],[.981,1.978,latao],
    [.861,1.791,bronze],[.861,1.625,ferro],[.521,1.625,sombra],
    [.495,1.391,mel],[.236,1.391,'be4a2e'],[.147,1.19,luz],[-.127,.86,mel],[-.402,.43,luz]],true);
  // Grade radial em torno da boca, deixando o centro permeável ao vapor.
  const N=20;
  for(let i=0;i<N;i++){
    const t=PI*i/10;

    // Cavaletes presos à bancada metálica externa da grelha.
    F.em(0,0,0,0,t+PI/20);
    cx(F,ferro,0,.913,1.652,.147,.104,.077,'b');
    const inicio=.74*cos(PI/20);
    cx(F,aco,0,1.031,inicio,.148,.132,1.775-inicio,'b-');
    cor(F,ferro);F.quad([-.074,.965,inicio],[.074,.965,inicio],[.074,.965,1.652],[-.074,.965,1.652]);
    F.quad([-.074,.965,1.729],[.074,.965,1.729],[.074,.965,1.775],[-.074,.965,1.775]);
    F.sai();
  }
  volta(F,20,[[.947,.74],[1.186,.74,bronze],[1.186,.632,latao],[.947,.632,bronze],[.947,.74,ferro]]);
  p.calor=q(0,1.12,0);
  // Duas estações de recarga. A coleira do primeiro viajante e o segundo encaixe vazio.
  for(const [i,t] of [PI*.35,PI*.45].entries()){
    F.em(0,0,0,0,t);
    cx(F,ferro,0,1.176,1.989,.364,.39,.221,'b');
    cx(F,bronze,0,1.526,2.021,.174,.31,.154,'bt');
    cx(F,aco,0,1.738,1.947,.47,.114,.316,'');
    if(i===0){
      F.em(0,1.795,2.105);
      volta(F,10,[[0,.224],[.052,.224,ferro],[.077,.24,prata],[.232,.24,cristal],[.257,.225,prata],
        [.294,.225,aco],[.294,.168,prata],[0,.168,azul]],false,false,PI/10);
      F.sai();
    }else p.coleira=q(2.105*sin(t),1.795,2.105*cos(t));
    F.sai();
  }
}
function escrivania(F,p){
  const x=-3.387,z=-4.657;
  p.escriba=q(x,0,z+1.415);
  F.em(x,0,z);
  // Balcão de cedro e livro de marcas aberto, com lacre e linhas no papel.
  for(const a of par){
    cx(F,trave,a*1.247,.526,-.473,.23,1.052,.946,'bt');
    cx(F,aco,a*1.247,.197,.473,.224,.265,.058);
    pino(F,a*1.247,.197,.531);
    cx(F,cedro2,a*1.865,1.801,-.858,.235,3.602,.235,'bt');
    cx(F,ferro,a*1.865,.412,-.623,.221,.601,.077);
    cx(F,latao,a*1.865,.639,-.546,.187,.066,.059);
  }
  cx(F,cedro,0,.589,.081,2.264,.729,.221,'re');
  cx(F,vinho,0,.621,.302,1.855,.575,.091);
  friso(F,0,.619,.393,.391);
  cx(F,casca,0,1.138,-.626,3.235,.172,1.252,'');
  cx(F,bronze,0,1.154,.626,2.903,.067,.045);
  F.em(.053,1.224,.046,-meia,-.123);
  cx(F,sangue,0,0,0,1.536,.964,.056);
  for(const a of par){
    cx(F,'f7e4b8',.361*a,0,.056,.695,.896,.061);
    for(let i=0;i<4;i++)cx(F,cedro,.362*a,.248-i*.118,.117,.52-(i%2)*.116,.032,.009);
    if(a<0)placa(F,rubi,pol(a*.407,-.275,.116),.117,.043);
    else placa(F,bronze,los(a*.411,-.268,.089,.123),.117,.022);
  }
  F.sai();
  for(const a of par){
    F.em(a*1.166,1.224,-.235);
    volta(F,8,[[0,.157],[.098,.157,ferro],[.144,.136,bronze],[.383,.136,a<0?azul:cedro2],
      [.414,.161,latao],[.448,.161,latao],[.448,.089,aco],[.358,.089,breu]],true);
    F.sai();
  }
  // Parede de proteção, ripas sobre as colunas e toldo com passamanaria.
  cx(F,trave,0,1.822,-.837,3.495,3.56,.159,'ret');
  for(let i=0;i<7;i++)cx(F,i%2?cedro:cedro2,(i-3)*.491,1.832,-.902,.46,3.412,.065,'+');
  cx(F,sangue,0,2.629,-.678,3.12,1.407,.085);
  friso(F,0,2.671,-.593,.921);
  for(const a of par){
    cx(F,aco,a*1.47,2.487,-.593,.232,.873,.293);
    cx(F,luz,a*1.47,2.461,-.3,.194,.488,.083);
    cx(F,ferro,a*1.47,2.811,-.3,.215,.131,.168);
    cx(F,bronze,a*1.47,2.134,-.3,.215,.131,.168);
  }
  cx(F,trave,0,3.714,-1.069,4.25,.224,2.255,'t');
  for(const i of par){
    F.em(i*1.862,0,0,0,-meia);
    placa(F,cedro,[[-.623,2.632],[.901,3.602],[-.623,3.602]],-.108,.216,[1,2],true);
    F.sai();
  }
  const b=2.31;
  // Cada água ocupa uma metade do toldo. O gelo se acumula na cumeeira.
  placa(F,vinho,[[-b,3.826],[b,3.826],[0,4.869]],-1.265,2.74,[1,2],true);
  for(const a of par){
    for(const [u,v,d,c] of [[0,.235,.141,neve],[.235,1.839,.141,rubi],[1.839,2.215,.141,vinho],[2.215,b,.141,latao]]){
      const h=x=>4.869-x*1.043/b;
      const P=[[u*a,h(u)],[v*a,h(v)],[v*a,h(v)+d],[u*a,h(u)+d]];
      const B=P.map(j=>[...j,-1.265]),D=P.map(j=>[...j,1.475]);
      cor(F,c);
      if(a>0){F.quad(...D);F.quad(...B.slice().reverse());F.quad(B[2],B[3],D[3],D[2]);}
      else{F.quad(...B);F.quad(...D.slice().reverse());F.quad(D[2],D[3],B[3],B[2]);}
      if(v===b){
        if(a>0)F.quad(B[1],B[2],D[2],D[1]);
        else F.quad(D[1],D[2],B[2],B[1]);
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const u=.646*i;
    placa(F,i%2?rubi:vinho,[[u-.299,3.826],[u-.299,3.514],[u,3.241],[u+.299,3.514],[u+.299,3.826]],1.362,.094,[4],true);
    placa(F,latao,los(u,3.561,.098,.16),1.456,.046);
  }
  friso(F,0,4.19,1.475,.514);
  F.sai();
}
function banco(F){
  F.em(5.477,0,-2.957,0,-1.053);
  for(const a of par){
    cx(F,basalto,1.74*a,.256,-.49,.373,.512,.98,'bt');
    cx(F,ferro,1.74*a,.291,.49,.287,.23,.055);
    pino(F,1.74*a,.291,.545,.081);
  }
  cx(F,trave,0,.604,-.608,4.703,.184,1.216,'');
  for(const z of [-.164,.228])cx(F,casca,0,.753,z,4.598,.114,.361,'b');
  for(const a of par){
    cx(F,ferro,a*2.027,1.188,-.567,.203,.984,.24,'bt');
    cx(F,neve,a*2.027,1.729,-.578,.215,.098,.263,'');
  }
  for(const y of [1.142,1.458])cx(F,cedro2,0,y,-.503,3.851,.231,.145,'re');
  F.sai();
}
function poco(F,p){
  plataforma(F,p);guias(F,p);boca(F,p);escrivania(F,p);banco(F);
}

// II e III · Um segundo edifício. O patamar seco do telhado recebe as patas.
// A escada móvel, as aves, a asa e a sombra pertencem à cena.
function traves(F){
  cx(F,junta,0,2.055,-4.25,18.66,4.71,8.5,'t');
  for(const a of par){
    F.em(0,0,4.25*a,0,a===1?0:PI);
    for(let i=-3;i<=3;i++){
      const x=i*2.925;
      cx(F,basalto,x,2.125,0,.639,4.57,.303,'-t');
      cx(F,cedro,x,2.109,.303,.423,4.602,.154,'-t');
      for(const y of [.293,3.578]){
        cx(F,ferro,x,y,.457,.399,.532,.075);
        pino(F,x,y,.532,.105);
      }
      if(i===3)continue;
      const u=x+1.4625;
      cx(F,pedra,u,.268,0,2.286,1.032,.216,'-er');
      cx(F,granito,u,.828,0,2.286,.088,.382,'-ber');
      cx(F,neve,u,.917,.081,2.18,.09,.29,'b');
      fresta(F,u,2.313);
      cx(F,trave,u,3.981,0,2.286,.422,.211,'-er');
      for(const b of par)placa(F,cedro2,[[u+b*.242,3.77],[u+b*1.143,3.038],[u+b*1.143,3.77]],0,.196,b===1?[1,2]:[0,2]);
    }
    F.sai();
    F.em(a*9.33,0,0,0,a*meia);
    for(const z of [-3.783,-1.261,1.261,3.783]){
      cx(F,basalto,z,2.09,0,.529,4.64,.18,'-t');
      cx(F,aco,z,3.809,.18,.392,.761,.097);
      pino(F,z,3.843,.277,.089);
    }
    for(const z of [-2.522,0,2.522]){
      fresta(F,z,2.416);
      cx(F,granito,z,.607,0,1.993,.331,.245,'-re');
      cx(F,trave,z,3.983,0,1.993,.32,.211,'-re');
    }
    F.sai();
  }
  // O dente que sustenta a escada fica na linha da testeira.
  cx(F,trave,0,4.567,-4.93,19.68,.314,9.86,'t');
  cx(F,ferro,0,4.803,-4.93,19.68,.158,9.86,'bt');
  cx(F,cedro,0,4.941,-4.93,19.68,.118,9.86,'bt');
  for(const a of par){
    F.em(0,0,a*4.93,0,a===1?0:PI);
    for(const x of [-8.775,-2.925,0,2.925,5.85,8.775]){
      cx(F,bronze,x,4.641,0,.522,.349,.068);
      pino(F,x,4.641,.068,.115,ouro);
    }
    F.sai();
  }
}
function fresta(F,x,y){
  placa(F,breu,los(x,y,.947,1.073),0,.123);
  placa(F,aco,los(x,y,.828,.953),.123,.066);
  placa(F,vinho,los(x,y,.69,.793),.189,.059);
  for(const a of par)placa(F,a===1?mel:luz,[[x+a*.058,y-.539],[x+a*.51,y],[x+a*.058,y+.539]],.248,.054);
}
function telhas(F){
  const argila=['742537','792638','7f2d3c','732235','712035','812638'];
  function fiada(x,z,w,d,y,Y,n,c,j){
    const passo=w/n;
    for(let i=0;i<=n;i++){
      const desl=[0,.517,.152,.637][j%4];
      const a=x+passo*Math.max(i-desl,0),b=x+passo*Math.min(i+1-desl,n);
      if(b-a<.007)continue;
      const C=c[(i*7+j*3+i*i*2)%c.length];
      // Cada aresta horizontal de um lado tem exatamente os vértices do outro.
      // A diferença de cota nas águas vai na testa da própria telha.
      const P=[[a,y,z],[b,y,z],[b,Y,z-d],[a,Y,z-d]];
      cor(F,C);
      if(y===5&&Y===5&&n>1){
        const cortes=k=>seq(n,u=>x+passo*(u+1-[0,.517,.152,.637][(k+4)%4])).filter(t=>t>a+.001&&t<b-.001);
        const cima=[P[0],...cortes(j-1).map(t=>[t,y,z]),P[1]];
        const baixo=[P[2],...cortes(j+1).reverse().map(t=>[t,Y,z-d]),P[3]];
        for(let q=1;q<cima.length;q++)F.tri(cima[q-1],cima[q],P[3]);
        for(let q=1;q<baixo.length;q++)F.tri(baixo[q-1],baixo[q],P[1]);
      }else{
        F.quad(...P);
        if(y>5){
          cor(F,sangue);
          F.quad([a,y,z],[a,y+.073,z],[b,y+.073,z],[b,y,z]);
        }
      }
    }
  }
  // O centro da cama substitui o telhado no recorte, sem superfície escondida em Y5.
  const d=9.86/13,limite=4.93-4*d;
  for(let j=0;j<13;j++){
    const z=4.93-j*d;
    fiada(-6.174,z,1.675,d,5,5,1,[['92513e','84463a','93523b'][j%3]],0);
    if(j<4||j>8)fiada(-4.499,z,4.575,d,5,5,3,argila,j);
    fiada(.076,z,8.681,d,5,5,6,argila,j);
  }
  const v=(x,z)=>new THREE.Vector2(x,z);
  const cercas=[v(-4.499,limite),v(.076,limite),v(.076,-limite),v(-4.499,-limite)];
  const circulo=an(24,5,1.21).map(([x,_,z])=>v(x-2.5,z));
  const tris=THREE.ShapeUtils.triangulateShape(cercas,[circulo]),pontos=cercas.concat(circulo).map(v=>[v.x,5,v.y]);
  cor(F,vinho);
  for(const [a,b,c] of tris)F.tri(pontos[a],pontos[c],pontos[b]);
  // A água escura que protege as penas volta-se para a viga do recado.
  function agua(x,z,w,d,n,m,h,c){
    for(let j=0;j<n;j++){
      const y=5+h*j/n,Y=5+h*(j+1)/n+.073,u=z-d*j/n,v=u-d/n;
      fiada(x,u,w,d/n,y,Y,m,c,j);
      cor(F,trave);
      // O oitão compartilha os dois cantos do espelho com a fiada de cima.
      for(const b of [x,x+w]){
        const lados=[[b,5,u],[b,y,u],[b,Y,v],[b,Y-.073,v],[b,5,v]];
        for(let i=1;i<4;i++)F.tri(lados[0],lados[b===x?i:i+1],lados[b===x?i+1:i]);
      }

      cor(F,sangue);

      if(j===n-1)F.quad([x,5,v],[x,Y,v],[x+w,Y,v],[x+w,5,v]);
    }
  }
  agua(-6.025,-2.645,7.959,2.285,5,8,.968,[sangue,'652035','582038','5c2030','672438']);
  F.em(-6.174,0,0,0,meia);
  agua(-4.93,0,9.86,3.666,7,9,1.455,['912735','8b2935','892b3e','822635','943440']);
  F.sai();
  // Restos de neve compactada junto às telhas mais frias.
  for(const [x,y,w,h] of [[-1.2,4.627,1.14,.221],[1.475,4.871,1.723,.251],[4.42,4.817,.955,.237],
    [7.049,4.615,1.069,.197],[-7.049,4.721,.678,.209]]){
    placa(F,gelo,[[x-w/2,y],[x-w*.212,y-h*.62],[x+w/2,y+h*.23],[x+w*.32,y+h*.45]],4.93,.09);
  }
  // Neve empurrada para uma só ponta pelo vento, cobrindo a última fiada.
  const H=[[.02,.058],[.24,.423],[.114,.216],[.052,.118],[.309,.561],[.3,.617],
    [.168,.488],[.157,.269],[.239,.44],[.271,.526],[.102,.379],[.23,.517],[.119,.297]];
  const A=H.map(([a,b],i)=>{
    const z=-4.93+9.86*i/(H.length-1);
    return [[8.757,5,z],[8.89+a,5+a*.64,z],[9.519+a,5+b,z],[9.84,5+b*.78,z],[9.84,5,z]];
  });
  for(let i=1;i<A.length;i++){
    const a=A[i-1],b=A[i];
    for(let j=0;j<4;j++){
      cor(F,[gelo,'cce4f4',neve,'6891af'][j]);
      F.quad(a[j],b[j],b[j+1],a[j+1]);
    }
  }
  mapa(F,gelo,A[0]);mapa(F,gelo,A.at(-1).slice().reverse());
}
function tiras(F,p){
  // A dobra de cada tira é retida pelo caibro no encontro com as telhas.
  for(const [z,l,d] of [[.61,1.311,.437],[-.34,1.055,.364],[-1.475,.803,.294]]){
    const x=-6.174;
    cx(F,'fae4bc',x+l/2,5.016,z-d/2,l,.032,d,'be');
    F.em(x,5.032,z,-meia);
    for(let j=0;j<4;j++)cx(F,cedro,l*(.15+j*.137),0,0,.023,d*(.76-(j%2)*.18),.013);
    placa(F,rubi,pol(l*.8,0,d*.297),0,.046);
    F.sai();
    cx(F,ferro,x+.046,5.087,z-d*.47,.092,.11,d*.94,'b');
    if(z===.61)p.recado=q(x+l,5.032,z);
  }
}
function cesto(F,p){
  const x=-2.5,N=24;
  p.ninho=q(x,5,0);
  p.asa=q(-.52,5.53,.33);
  p.bico=q(-1.42,5.48,-1.14);
  p.pouso=q(5.84,5,-1.30);
  p.filhotes=[q(-2.969,5,.399),q(-2.047,5,.271),q(-2.636,5,-.568)];
  F.em(x,0,0);
  // Três voltas alternadas de ramos, com palha presa na dobra interna.
  const longos=[.08,.01,-.027,.092,-.025,.012,0,.031,-.077,0,.083,-.043,.028,.121,-.045,.076,.04,.09,-.021,.055,-.037,.012,.046,-.061];
  const altos=[.03,.01,-.054,-.028,0,0,0,.029,0,0,0,.136,.19,.254,.186,.122,.058,.023,-.034,-.068,-.075,-.093,-.068,-.046];
  const palha=[casca,'cd8e50','cc7541','e1aa66','b97a44','dfa568'],madeira=[trave,'553030',cedro,'713632','8b4934','72382b'];
  const contorno=(r,y,k=0,l=1)=>seq(N,i=>{
    const t=2*PI*i/N,u=r+longos[i]*l;
    return [sin(t)*u,5+y+k*altos[i],cos(t)*u];
  });
  // Os ramos longos nascem nas facetas da trama e atravessam uma ou duas mechas.
  function ramo(a,b,v,j,altura,comprimento,c){
    const t=2*PI/N*(j+.5),u=sin(t),d=cos(t);
    const ponto=(f,g)=>a.map((x,i)=>x*(1-f-g)+b[i]*f+v[i]*g);
    const base=[ponto(.16,.084),ponto(.61,.084),ponto(.222,.66),ponto(.096,.66)];
    const centro=ponto(.327,.281);
    const s=comprimento*.81,r=.38;
    const ponta=[centro[0]+s*d+u*r,centro[1]+altura*.25,centro[2]-s*u+d*r];
    for(let i=0;i<4;i++){
      cor(F,i===1?'d99f65':c);F.tri(base[i],base[(i+1)%4],ponta);
    }
  }
  let A=contorno(2.008,0);
  for(const [i,[r,y,k,l,c]] of [
    [2.162,.095,.17,1,madeira],[2.096,.169,.31,1,palha],[2.208,.211,.52,.88,madeira],
    [2.123,.265,.68,.83,palha],[2.235,.302,.83,.77,madeira],[2.212,.323,1,.78,palha],
    [2.027,.323,1,.7,palha],[1.91,.323,1,.64,madeira],[1.795,.323,1,.63,palha],
    [1.66,.323,1,.61,madeira],[1.559,.323,1,.6,palha],[1.413,.323,1,.59,madeira],
    [1.283,.323,1,.63,palha],[1.221,.234,.62,.58,madeira],
    [1.31,.131,.33,.56,palha],[1.275,0,0,.55,madeira]].entries()){
    const D=contorno(r,y,k,l);
    if(i>=6&&i<=11){
      for(let j=0;j<N;j++){
        // A ponta da asa e a dobra do bico precisam de dois assentos planos.
        if([4,5,6,8,9,10,21].includes(j))continue;
        const trama=sin(i*1.59+j*PI*.56),g=sin(i*2.11+j*.98);
        D[j][1]+=.038+.083*trama;
        D[j][0]+=g*.046*sin(2*PI*j/N);
        D[j][2]+=g*.046*cos(2*PI*j/N);
      }
    }
    for(let j=0;j<N;j++){
      const u=(j+1)%N;
      cor(F,c[(j+i*2)%c.length]);F.tri(A[j],A[u],D[u]);
      cor(F,c[(j+i*2+1)%c.length]);F.tri(A[j],D[u],D[j]);
      if((i===0&&[0,2,5,7,9,13,15,20,22].includes(j))||(i===4&&[1,3,6,10,12,14,20,22].includes(j)))
        ramo(A[j],A[u],D[u],j,i===4?.061+.039*(j%3):.034,.68+.131*(j%3),i===4?casca:cedro);
    }
    A=D;
  }
  // A palha mantém o nível dos pés dos três pequenos. Mechas claras atravessam
  // as fibras escuras e curvam junto da volta de dentro, fora dos pousos.
  const feno=['ad7848','af723f','ba8050','c08656','97633e','c58750'];
  let T=an(24,5,1.21);
  for(let j=0;j<5;j++){
    const Q=an(N,5,1.21-(j+1)*.215,(j%2?.023:.187));
    for(let i=0;i<N;i++){
      const u=(i+1)%N;
      cor(F,feno[(i+j)%6]);F.tri(T[i],T[u],Q[u]);
      cor(F,feno[(i+j*3+1)%6]);F.tri(T[i],Q[u],Q[i]);
    }
    T=Q;
  }
  mapa(F,feno[2],T);
  for(let i=0;i<15;i++){
    const t=i*2*PI/15,a=1.055+(i%2)*.057;
    const v=(r,u)=>[r*sin(t)+u*cos(t),r*cos(t)-u*sin(t)];
    const l=i%3===0?.237:.131;
    const pts=[v(a,-l),v(a-.061,l*.44),v(a+.012,l),v(a+.028,.021)];
    F.em(0,5,0,-meia);
    placa(F,i%2?'e5bf7c':'845437',pts.map(([x,z])=>[x,-z]),0,.042);
    F.sai();
  }
  // Duas dobras reforçadas têm tampo de contato plano, inclusive em toda a borda.
  for(const [a,r] of [[p.asa,.147],[p.bico,.105]]){
    F.em(a.x-x,0,a.z);
    volta(F,10,[[5.323,r+.028],[a.y-.062,r+.033,cedro2],[a.y,r,casca]],true);
    F.sai();
  }
  F.sai();
  const t=21*2*PI/N;
  p.saida=q(x+2.06*sin(t),5+.323+altos[21],2.06*cos(t));
}
function ninho(F,p){
  p.beiral=q(-5.24,5,4.93);
  traves(F);telhas(F);tiras(F,p);cesto(F,p);
}

// Alto da cordilheira · O Trono é uma superfície a céu aberto.
// As agulhas deixam a frente livre para uma sombra projetada sobre o vale.
function geleira(F,p){
  const planta=[[-4.16,15.79],[3.56,15.87],[7.35,14.754],[11.86,13.306],[16.59,10.734],
    [18.01,6.977],[19.771,2.639],[19.14,-3.359],[18.326,-7.914],[15.38,-10.848],
    [12.512,-13.738],[7.095,-14.673],[2.314,-15.684],[-4.141,-15.625],[-9.73,-14.117],
    [-14.661,-12.979],[-17.72,-9.619],[-18.356,-5.278],[-19.802,-1.881],[-19.245,3.38],
    [-18.734,7.523],[-16.096,10.839],[-10.784,13.272],[-7.634,14.583]];
  const M=planta.length;
  p.base=planta.map(([x,z])=>q(x,-.29,z));
  const perfil=(y,k,h=0,m=0)=>planta.map(([x,z],i)=>{
    const u=[.1,.4,-.7,1,-.5,.89,.14,-.1][i%8],a=k+.023*m*u;
    return [a*x,y+h*[.74,-.46,.21,-.97,.081,1][i%6],a*z];
  });
  const rocha=[junta,'263958','3c5376',pedra,'283453'], marinho=['558ab5','345787','416da4','3e709a','497692'],
    geada=['99d2eb','b0e2f6','7daccc','afd8e5','cdeafb'],ice=[neve,gelo,'b5ddfa','b5e7ed'];
  let A=perfil(-.29,1);
  mapa(F,rocha[0],A.slice().reverse());
  for(const [j,[y,k,h,m,C]] of [
    [2.12,.949,1.1,.82,rocha],[4.535,.974,.994,.84,marinho],
    [6.568,.907,.768,.791,geada],[8.072,.941,.589,.842,marinho],[9.01,.925,0,0,ice]].entries()){
    const D=perfil(y,k,h,m);
    for(let i=0;i<M;i++){
      const r=(i+1)%M;
      cor(F,C[(i*3+j)%C.length]);F.tri(A[i],A[r],D[r]);
      cor(F,C[(i+2*j+1)%C.length]);F.tri(A[i],D[r],D[i]);
    }
    A=D;
  }
  // Assento plano cortado na geleira. O gelo escuro permanece no centro do corte.
  for(let i=0;i<M;i++){cor(F,ice[i%4]);F.tri([0,9.01,0],A[i],A[(i+1)%M]);}
}
function agulha(F,x,z,r,h,coroa=false){
  F.em(x,9.01,z);
  // Apótema r na raiz, seção octogonal para encostar as galerias.
  const n=8,ap=r/cos(PI/n),a=h-9.01,pat=a*.565;
  const sec=([u,v])=>an(n,u,v*ap,PI/n);
  const perf=[[0,1.177],[.902,1.1,azul],[1.156,1.119,gelo],[1.495,1,neve],
    [pat-.981,1,vinho],[pat-.492,1.114,sangue],[pat,1.133,ferro],
    [pat+.194,1.128,gelo],[pat+.323,.83,neve],[pat+1.811,.83,rubi],
    [pat+2.007,.96,sangue],[pat+2.288,.96,breu],[a-1.107,.108,'381936'],
    [a-.891,.116,bronze],[a,.0,rubi]];
  let A=sec(perf[0]);
  for(let i=1;i<perf.length;i++){
    const B=sec(perf[i]);
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      let c=perf[i][2];
      if(i===4)c=[rubi,'8a2536',vinho,'8b2433'][j%4];
      if(i===12)c=[sangue,'351b33','612333','31192d'][j%4];
      cor(F,c);F.quad(A[j],A[k],B[k],B[j]);
    }
    A=B;
  }
  for(let i=0;i<n;i+=coroa?1:2){
    F.em(0,0,0,0,i*PI/4);
    const t=pat-2.112;
    const w=r*.163;
    placa(F,sombra,[[0,t-1.317],[w,t],[0,t+.872],[-w,t]],r,.119);
    placa(F,luz,[[0,t-.652],[w*.456,t],[0,t+.523],[-w*.456,t]],r+.119,.061);
    if((coroa&&i!==2&&i!==6)||i===0)placa(F,mel,los(0,pat+1.036,w*.348,.505),r*.83,.067);
    // Agulhas de gelo que descem da cornija superior.
    if(i%2===0){
      const d=(coroa?1.435:.719)+.079*i;
      const raiz=[[w,pat,r*1.133],[w*1.71,pat,r*1.133],[w*1.71,pat+.194,r*1.128],[w,pat+.194,r*1.128]];
      const ponta=[w*1.19,pat-d,r*1.133+.218];
      for(let j=0;j<4;j++){cor(F,j%2?cristal:gelo);F.tri(raiz[j],raiz[(j+1)%4],ponta);}
    }
    F.sai();
  }
  if(coroa){
    for(const lado of par){
      F.em(0,0,0,0,lado*meia);
      const u=pat+.49;
      F.em(0,u,.83*r,0,-meia);
      placa(F,ferro,[[0,0],[1.767,.63],[2.951,4.762],[1.661,3.255],[0,.772]],-.454,.908,[4],true);
      placa(F,rubi,[[.836,.549],[1.457,.913],[2.523,3.842],[1.921,3.144]],.454,.082);
      F.sai();F.sai();
    }
  }
  F.sai();
}
function trono(F,p){
  F.em(0,0,4.24);
  // Aro de gelo antigo, lavrado para projetar a sombra do alto.
  const n=16;
  volta(F,n,[[9.01,8.19],[9.843,7.067,azul],[10.41,6.899,'b9cfe0'],
    [10.607,6.901,neve],[11.581,7.386,sangue],[11.953,7.802,rubi],
    [12.156,8.083,ferro],[12.431,8.157,vinho],[12.654,8.37,gelo],[12.86,8.257,neve]],false);
  let U=an(n,12.86,8.257);
  for(const [r,c] of [[7.798,neve],[7.618,vinho],[6.136,'a1d1e4'],[5.819,azul],[5.211,'8bbcd7'],[.918,'699abc']]){
    const V=an(n,12.86,r);
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      cor(F,c);F.tri(U[i],U[k],V[k]);
      cor(F,r===6.136?'6694b6':r===.918?'78afcb':c);F.tri(U[i],V[k],V[i]);
    }
    U=V;
  }
  mapa(F,gelo,U);
  p.trono=q(0,12.86,4.24);
  F.sai();
}
function pinaculo(F,p){
  geleira(F,p);
  agulha(F,0,-7.89,3.263,43.84,true);
  p.cume=q(0,43.84,-7.89);
  for(const a of par){
    agulha(F,8.416*a,-7.89,2.376,a>0?35.481:31.634);
    agulha(F,13.05*a,.576,2.722,a>0?29.696:34.599);
    agulha(F,10.624*a,7.843,1.649,a>0?22.715:20.844);
    F.em(0,9.01,-7.89,0,a>0?0:PI);
    // A fresta contínua da galeria une as três agulhas de trás.
    const w=6.04-3.263,x=(6.04+3.263)/2;
    cx(F,sangue,x,4.851,-.804,w,6.712,1.608,'re');
    cx(F,vinho,x,1.179,-.721,1.473,.632,1.442,'t');
    cx(F,azul,x,.4315,-.678,1.387,.863,1.356,'bt');
    cx(F,basalto,x,8.357,-.798,w-.232,.3,1.596,'b');
    cx(F,gelo,x,8.616,-.722,w-.43,.218,1.444,'b');
    F.sai();
  }
  // Fendas que ficaram expostas no corte dos sete fustes.
  for(const lado of par){
    for(const [x,z,r,h,u] of [
      [14.661,-5.61,.864,6.284,.395],[15.974,-4.68,.625,3.878,.108],[13.57,-4.279,.612,3.047,-.184],
      [11.054,-3.356,.581,4.216,-.249],[10.095,-2.776,.457,2.488,-.086],
      [14.59,5.851,.879,3.91,.321],[14.567,7.297,.437,2.51,.282],[13.367,5.187,.482,1.67,-.066],
      [7.932,-3.823,.62,3.944,.438],[6.738,-3.362,.466,2.497,.153],
      [4.874,-10.803,.893,5.875,-.418],[5.706,-11.88,.437,2.866,.23],
      [8.113,10.037,.677,2.314,.037],[7.421,10.825,.354,1.787,.141]
    ]){
      const L=h*(lado<0?.836:1);
      const Q=(f,g)=>an(5,9.01+L*f,r*g).map(([b,y,c])=>[lado*(x+u*f)+b,y,z+c]);
      const A=Q(0,1),B=Q(.643,.68),P=[lado*(x+u),9.01+L,z+.144];
      for(let i=0;i<5;i++){
        const k=(i+1)%5;cor(F,[azul,gelo,neve,'789bc2',azul][i]);F.quad(A[i],A[k],B[k],B[i]);
        cor(F,i%2?neve:cristal);F.tri(B[i],B[k],P);
      }
    }
  }
  trono(F,p);
}
B.MARCOS.x24=function(cen,F,p){
  if(p.k==='quartel')quartel(F,p);
  if(p.k==='poco')poco(F,p);
  if(p.k==='ninho')ninho(F,p);
  if(p.k==='pinaculo')pinaculo(F,p);
};
})(BT);
