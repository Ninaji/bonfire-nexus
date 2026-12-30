// Tremaynor, Docas Altas. Atlas > Vigília Marítima e Fortaleza das Âncoras.
// PROPOSTA de arquitetura, heráldica e aparelhamento para as guarnições.
(function(B){
'use strict';
const {bloco,pau,cabo,aro}=B.KITLOCAL;
const {PI,sin,cos,hypot,atan2,abs}=Math, D=[-1,1];
const ferro='273047',aco='496078',breu='191b2c',mar='126578',onda='22979c',espuma='f9e9bc',
  chapa='ad653d',latao='f0b454',corda='c7985d',pinho='ac6840',carvalho='693730',cerne='432631',
  vinho='9a2f42',rubro='e35143',pedra='726e82',laje='aea1a0',sombra='474963',beiral='334663',
  telha='38617d',vidro='ffb85a';
function placa(F,c,x,y,z,pts,e,l=0){
  F.em(x,y,z).cor(c,0,l).chapa(pts,e).sai();
}
function travessa(F,c,a,b,w,d){
  const [x,y,z]=a,[u,v,t]=b;
  F.em((x+u)/2,(v+y)/2,(z+t)/2,-atan2(v-y,hypot(u-x,t-z)),atan2(u-x,t-z));
  bloco(F,c,0,0,0,w,d,hypot(u-x,t-z,v-y));F.sai();
}
function lanterna(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  F.cor(ferro).lofa([[-.53,.07],[-.35,.32],[-.25,.31]],6);
  F.cor(vidro,0,2.6).lofa([[-.27,.253],[.24,.33]],6);
  F.cor(latao,.4).lofa([[.21,.39],[.3,.39],[.53,.118],[.64,.06]],6);
  for(const q of D)pau(F,ferro,[q*.15,-.28,.222],[q*.195,.27,.26],.03,4);
  F.sai();
}
// Uma onda partida pela lança de farol. Escudo em relevo na porta e nas insígnias.
function divisa(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  const escudo=[[-.87,.78],[0,.95],[.87,.78],[.75,-.36],[0,-1.04],[-.75,-.36]];
  F.cor(latao,.25).chapa(escudo,.15);
  F.em(0,0,.089,0,0,0,.88).cor(mar).chapa(escudo,.065).sai();
  for(const d of D){
    placa(F,espuma,0,0,.14,[[.11*d,-.25],[.27*d,.09],[.69*d,.31],[.48*d,.03],[.67*d,.07],[.51*d,-.17]],.04);
    placa(F,onda,0,0,.137,[[.11*d,-.56],[.21*d,-.36],[.56*d,-.27],[.37*d,-.45]],.033);
  }
  placa(F,latao,0,0,.17,[[-.085,.12],[0,-.81],[.085,.12]],.065);
  placa(F,espuma,0,0,.17,[[0,.78],[.19,.29],[0,.092],[-.19,.29]],.067,.3);
  F.sai();
}
function portal(F,z,s=1,m=1){
  F.em(0,0,z,0,0,0,s);
  const arco=(i,r)=>[cos(i*PI/10)*r,2.1+sin(i*PI/10)*r];
  const borda=r=>[[r,0],...Array.from({length:11},(_,i)=>arco(i,r)),[-r,0]];
  placa(F,breu,0,0,.037,borda(1.59),.16);
  placa(F,carvalho,0,0,.121,borda(1.23),.09);
  for(let i=1;i<10;i++){
    const x=(i-5)*.243,y=2.1+Math.sqrt(1.5-x*x);
    bloco(F,i===5?ferro:cerne,x,y*.5,.173,i===5?.088:.031,y,.033);
  }
  for(let i=0;i<10;i++)placa(F,[laje,'c1aca1','9f9392'][i%3],0,0,.199,
    [arco(i+.031,1.27),arco(i+.031,1.65),arco(i+.969,1.65),arco(i+.969,1.27)],.28);
  placa(F,'dfc495',0,0,.31,[[-.15,3.29],[.15,3.29],[.26,3.84],[-.26,3.84]],.26);
  for(const d of D){
    for(let j=0;j<4;j++)bloco(F,j%2?laje:'a19595',1.465*d,j*.53+.253,.193,.44,.505,.35);
    ferragens(F,d);
    luzDoPortao(F,d);
  }
  function ferragens(F,d){
    bloco(F,ferro,d*1.471,2.093,.23,.58,.156,.46);
    for(const y of [.49,1.84,2.53]){
      const w=y>2?.87:1.036;
      bloco(F,ferro,d*.7,y,.212,w,.143,.09);
      for(const a of D)bloco(F,latao,d*.7+a*w*.4,y,.269,.073,.066,.043);
    }
    F.em(.277*d,1.164,.278,PI/2);aro(F,latao,0,0,0,.115,.034,8);F.sai();
    bloco(F,latao,.277*d,1.291,.24,.149,.123,.144);
  }
  function luzDoPortao(F,d){
    F.em(0,0,-.203*(s<1?1:0));
    bloco(F,ferro,1.98*d,2.48,.29,.132,.151,.79);
    pau(F,ferro,[1.98*d,2,.04],[1.98*d,2.46,.53],.067,4);
    lanterna(F,d*1.98,1.98,.66,.74);F.sai();
  }
  bloco(F,laje,0,.058,.406*m,3.29,.116,1.01*m);
  F.sai();
}
function seteira(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  placa(F,breu,0,0,.018,[[-.23,-.71],[.23,-.71],[.23,.48],[0,.78],[-.23,.48]],.105);
  bloco(F,vidro,0,-.05,.081,.126,1.05,.049,1.53);
  bloco(F,laje,0,-.748,.082,.62,.147,.29);
  F.sai();
}
function ameias(F,x,y,z,r,l,n){
  F.em(x,y,z,0,r);
  bloco(F,sombra,0,.18,0,l,.374,.48);
  for(let i=0;i<n;i++){
    const w=l/n,c=w*(i+.5)-l*.5;
    bloco(F,pedra,c,.62,0,w*.6,.579,.471);
    bloco(F,laje,c,.964,0,w*.672,.154,.541);
  }
  F.sai();
}
function sino(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  F.cor(chapa,.32).lofa([[-.56,.925],[-.31,.68],[.42,.52],[.58,.39],[.63,.16]],10);
  F.cor(latao,.42).lofa([[-.59,.93],[-.5,.93],[-.413,.8]],10);
  F.cor(latao,.34).lofa([[.21,.582],[.306,.57]],10);
  F.cor(ferro).lofa([[.59,.166],[.93,.166]],6);
  F.cor(latao).lofa([[-.884,.066],[-.724,.24],[-.54,.148]],7);
  F.sai();
}
function campanario(F){
  F.em(-5.08,0,2.777);
  F.cor(pedra).lofa([[0,2.7],[.83,2.6],[1.39,2.36],[5.89,2.36],[6.66,2.749]],12);
  for(const [h,r,c] of [[.05,2.775,sombra],[.76,2.669,laje],[4.1,2.424,sombra],[5.82,2.47,laje],[6.59,2.83,sombra],[6.805,2.813,laje]]){
    F.cor(c).lofa([[h,r],[h+.166,r]],12);
  }
  for(let i=0;i<12;i++){
    F.em(0,0,0,0,i*PI/6);
    if(i!==3&&i!==4&&i!==5&&i!==6&&i!==7){
      seteira(F,0,4.971,2.271,.81);
      if(i!==0)seteira(F,0,2.393,2.27,.86);
      if(i!==0)for(let j=0;j<4;j++)bloco(F,j%2?'898092':'655f79',j%2?-.37:.37,1.55+j*.59,2.28,.43,.231,.041);
    }
    if(i%2){
      bloco(F,ferro,0,7.921,2.106,.37,2.2,.385);
      bloco(F,chapa,0,7.173,2.106,.457,.41,.466);
      for(const d of D)travessa(F,carvalho,[0,8.236,2.111],[d*.765,8.974,1.741],.206,.218);
    }else{
      bloco(F,ferro,0,7.198,2.21,1.875,.163,.129);
    }
    F.sai();
  }
  bloco(F,carvalho,0,8.869,0,.32,.266,4.45);
  sino(F,0,7.978,0,1.083);
  F.cor(ferro).lofa([[8.851,2.346],[9.051,2.964],[9.187,2.96]],12);
  F.cor(telha).lofa([[9.178,2.92],[9.66,1.963],[10.96,.51]],12);
  F.cor(beiral).lofa([[9.635,2.089],[9.778,1.97],[10.986,.527]],12);
  for(let i=0;i<6;i++){
    const a=(i+.25)*PI/3;
    F.cor(chapa).curva([[sin(a)*2.94,9.194,cos(a)*2.94],[sin(a)*2.03,9.69,cos(a)*2.03],[sin(a)*.508,10.983,cos(a)*.508]],.061,4);
  }
  F.cor(latao,.34).lofa([[10.94,.62],[11.09,.4],[11.254,.179],[11.468,.202],[11.974,.026]],8);
  bloco(F,mar,0,3.137,2.507,1.336,2.941,.084);
  placa(F,mar,0,1.678,2.514,[[-.668,0],[.668,0],[0,-.66]],.069);
  bloco(F,latao,0,4.576,2.436,1.544,.112,.313);
  divisa(F,0,3.213,2.559,.745);
  F.sai();
}
// Balista de torção. Eixo +X local, manivelas atrás e cordame no gatilho.
function balista(F,x,z,angulo){
  F.em(x,4.137,z,0,angulo);
  F.cor(ferro).lofa([[0,1.04],[.16,1.035],[.36,.653],[.865,.46]],10);
  F.cor(chapa,.25).lofa([[.25,.859],[.369,.834]],10);
  F.em(0,1.12,0,0,0,.174);
  bloco(F,carvalho,0,-.151,0,3.878,.38,.471);
  bloco(F,ferro,.452,-.18,0,.568,.455,2.37);
  for(const d of D){
    F.em(.452,0,d*.955);
    F.cor(corda).lofa([[-.49,.252],[.469,.238]],8);
    for(const y of [-.47,.46])bloco(F,latao,0,y,0,.656,.186,.655);
    F.sai();
    const a=[.452,.083,.955*d],b=[.033,.088,1.698*d],t=[-.42,.163,1.969*d];
    travessa(F,pinho,a,b,.219,.243);travessa(F,chapa,b,t,.21,.218);
    pau(F,espuma,t,[-1.506,.155,0],.056,5);
    bloco(F,aco,-.004,.014,d*.219,3.874,.193,.104);
    placa(F,vinho,-1.222,.181,.081*d,[[-.42,.098],[-.3,.31],[.036,.209],[.211,0],[-.479,0]],.049);
  }
  pau(F,ferro,[-1.68,-.149,-.546],[-1.68,-.149,.546],.117,7);
  pau(F,corda,[-1.68,-.149,-.318],[-1.68,-.149,.318],.168,8);
  pau(F,pinho,[-1.507,.165,0],[2.159,.165,0],.109,6);
  F.em(2.063,.165,0,0,0,-PI/2).cor(latao,.4).lofa([[-.149,.193],[.064,.224],[.595,.01]],5).sai();
  F.sai().sai();
}
function portinhola(F,x,z,h){
  F.em(x,0,z);
  bloco(F,breu,0,h/2,.016,1.363,h,.166);
  bloco(F,carvalho,0,h*.476,.129,1.131,h*.943,.114);
  for(const i of [-1,0,1])bloco(F,pinho,i*.294,h*.475,.198,.03,h*.904,.056);
  for(const y of [.16,.765])bloco(F,ferro,0,y*h,.229,1.178,.114,.062);
  bloco(F,latao,.379,h*.474,.232,.169,.158,.132);
  bloco(F,laje,0,h,.039,1.507,.139,.393);F.sai();
}
function forte(F){
  bloco(F,pedra,0,2.028,-.26,15.24,4.056,9.52);
  for(const [y,w,h,d,c] of [[.26,15.76,.493,9.99,sombra],[.669,15.587,.321,9.86,laje],[3.639,15.57,.264,9.83,sombra],[3.998,15.881,.307,10.068,laje]]){
    bloco(F,c,0,y,-.26,w,h,d);
  }
  // Depósito recuado, com galeria de madeira sobre a cortina.
  F.em(-2.192,4.128,-2.42,0,PI/2);
  bloco(F,'897c87',0,1.306,0,4.61,2.65,9.945);
  bloco(F,cerne,0,2.568,0,4.98,.367,10.354);
  B.KITLOCAL.empena(F,4.698,10.04,2.745,1.747,telha,pedra,beiral,.491);
  for(const d of D){
    for(const z of [-4,-2,0,2,4]){
      F.em(d*2.308,0,z,0,d*PI/2);
      if(d<0&&z===2){portinhola(F,0,0,2.349);F.sai();continue;}
      bloco(F,cerne,0,1.46,0,1.036,1.469,.17);
      bloco(F,vidro,0,1.47,.1,.765,1.222,.084,1.54);
      bloco(F,ferro,0,1.457,.152,.092,1.28,.072);
      bloco(F,ferro,0,1.664,.165,.896,.084,.102);
      bloco(F,sombra,0,.715,.052,1.228,.19,.37);
      bloco(F,carvalho,.831,1.452,.009,.141,2.236,.217);
      F.sai();
    }
    F.em(0,0,d*4.979,0,d<0?PI:0);
    for(const x of [-1.32,0,1.32])seteira(F,x,1.409,0);
    divisa(F,0,3.272,.071,.52);
    F.sai();
  }
  F.sai();
  for(const q of D){
    for(let j=1;j<=3;j++)pau(F,beiral,[-7.389,8.731-.375*j,-2.42+q*.507*j],[3.011,8.731-.375*j,-2.42+q*.507*j],.061,4);
  }
  bloco(F,pedra,-3.438,8.032,-3.327,1.004,2.77,.882);
  bloco(F,sombra,-3.438,9.332,-3.327,1.283,.24,1.12);
  for(const d of D){
    bloco(F,carvalho,-3.438+d*.294,9.632,-3.327,.426,.466,.58);
    bloco(F,chapa,-3.438+d*.294,9.834,-3.327,.536,.141,.69);
    bloco(F,breu,-3.438+d*.294,9.913,-3.327,.331,.039,.521);
  }
  // Pórtico e terraço da guarda.
  bloco(F,sombra,0,2.319,4.146,4.973,4.638,1.284);
  bloco(F,laje,0,4.399,4.376,5.196,.321,1.632);
  ameias(F,0,4.549,4.795,0,5.157,5);
  portal(F,4.787);
  divisa(F,0,4.782,5.171,.786);
  ameias(F,5.13,4.135,4.42,0,5.279,5);
  ameias(F,7.489,4.139,-.27,PI/2,8.92,8);
  ameias(F,-.069,4.127,-4.947,PI,15.286,14);
  ameias(F,-7.569,4.135,-2.273,-PI/2,5.155,5);
  F.em(0,0,-5.016,0,PI);
  for(let j=-2;j<=2;j++){
    const x=j*3.075;
    seteira(F,x,2.279,0,1.19);
    for(const d of D){
      bloco(F,'948a98',x+.71*d,2.19+d*.387,.016,.535,.238,.07);
    }
  }
  for(let j=-2;j<=1;j++){
    F.em((j+.5)*3.075,1.971,.284);
    F.cor(sombra).caixa(.581,3.921,.777,.04,.8,.45);F.sai();
  }
  F.sai();
  for(const q of D){
    for(let i=0;i<6;i++){
      F.em(7.614*q,0,-4.051+1.474*i,0,q*PI/2);
      seteira(F,0,2.25,0,1.049);
      F.sai();
    }
    if(q>0)for(let i=0;i<3;i++)seteira(F,3.415+1.632*i,2.334,4.495);
  }
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)bloco(F,i===1?'8e8491':'686278',2.799+.824*j,1.146+i*.865,4.497,.332,.223,.068);
  campanario(F);
  balista(F,4.998,2.136,-.167);
  balista(F,5.032,-2.207,.084);
}
// As bandeiras, de duas faces, repetem o mesmo vento nos mastros e na proa.
function flâmula(F,x,y,z,L,H,cores,cauda=0){
  const p=(u,v)=>[x+L*u,y-H*v+H*(.146*sin(6.5*u)-.16*u),z+.243*sin(5.25*u)+(cauda ? .105*v*u : 0)];
  function tecido(c,a,b,f,g){
    F.cor(c);
    F.quad(a,b,f,g);F.quad(g,f,b,a);
  }
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const q=(n,m)=>{
      const t=n/6;
      return p(t*(1-(1-abs(m-1))*cauda),m*.5);
    };
    const cor=cores[j%cores.length][Math.floor(i/3)%cores[j%cores.length].length];
    tecido(cor,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1));
  }
}
function escada(F,x,z,h,n){
  for(const d of D){
    travessa(F,pinho,[x+.467*d,.00495,z+.365],[x+.467*d,h+.699,z+.034],.137,.139);
    for(const y of [.399,h-.483]){
      bloco(F,ferro,x+.467*d,y,z-.351,.182,.179,1.525);
    }
  }
  for(let i=0;i<n;i++){
    const y=.376+(h-.437)*i/(n-1);
    bloco(F,corda,x,y,z+.365-.331*y/(h+.699),1.04,.096,.109);
  }
}
function sinais(F){
  // O patamar, de cantos cortados, deixa a escada livre pela direita.
  const perna=(x,z,h,b)=>[[-x+b,h,z],[x-b,h,z],[x,h,z-b],[x,h,b-z],[x-b,h,-z],[b-x,h,-z],[-x,h,b-z],[-x,h,z-b]];
  F.cor(pedra).pele([perna(4.759,3.566,0,1.009),perna(4.759,3.566,3.843,1.009)]);
  for(const [h,x,z,t,c] of [[0,5.045,3.819,.454,sombra],[.436,4.94,3.747,.213,laje],[3.265,4.877,3.686,.26,sombra],[3.584,5.15,3.821,.251,laje],[3.818,5.226,3.861,.129,carvalho]]){
    F.cor(c).pele([perna(x,z,h,1.048),perna(x,z,h+t,1.048)]);
  }
  for(const d of D){
    F.em(d*4.754,0,0,0,d*PI/2);
    for(const x of [-1.539,0,1.539])seteira(F,x,1.939,0,.963);
    F.sai();
    F.em(d*4.252,0,3.054,0,d*PI/4);
    bloco(F,sombra,0,1.963,0,.924,2.584,.293);
    seteira(F,0,2.106,.144,.77);
    F.sai();
    F.em(d*4.252,0,-3.054,0,d*PI*.75);
    bloco(F,sombra,0,1.963,0,.924,2.584,.293);
    F.sai();
    for(const z of [-2.655,0,2.655]){
      bloco(F,carvalho,d*4.941,4.435,z,.23,1.036,.23);
      bloco(F,latao,d*4.941,4.973,z,.294,.156,.294);
    }
    bloco(F,carvalho,d*4.941,4.807,0,.175,.136,5.36);
    bloco(F,pinho,d*4.941,4.257,0,.146,.109,5.36);
  }
  F.em(0,0,-3.562,0,PI);
  for(let i=-2;i<=2;i++)seteira(F,i*1.577,1.94,0,1.054);
  F.sai();
  escada(F,2.78,3.897,3.944,10);
  bloco(F,sombra,0,1.657,3.619,3.908,3.293,.312);
  portal(F,3.775,.869,.764);seteira(F,-2.79,1.933,3.565);
  for(const x of [-3.78,-1.826,0,1.822,3.789]){
    bloco(F,carvalho,x,4.341,3.574,.211,.801,.23);
    bloco(F,chapa,x,4.769,3.574,.299,.165,.321);
  }
  bloco(F,carvalho,-.979,4.61,3.578,5.752,.172,.182);
  bloco(F,pinho,-.979,4.181,3.578,5.753,.127,.149);
  divisa(F,0,4.384,3.731,.78);
  for(const d of D)for(const j of D)for(const y of [4.274,4.801]){
    travessa(F,carvalho,[d*4.941,y,2.655*j],[d*3.789,y,3.574*j],.139,.143);
  }
  for(const d of D){
    bloco(F,carvalho,d*3.789,4.479,-3.574,.204,1.096,.196);
    bloco(F,chapa,d*3.789,5.026,-3.574,.267,.173,.28);
    for(const y of [4.274,4.801])bloco(F,carvalho,d*3.53,y,-3.574,.603,.137,.134);
    bloco(F,carvalho,d*3.273,4.43,-3.466,.148,.961,.338);
  }
  // Cabine de vigia recuada, com vigias abertas e sino de recolher.
  F.em(0,3.947,-1.866);
  bloco(F,cerne,0,1.099,0,6.992,2.215,2.968);
  for(const d of D){
    F.em(0,0,1.478*d,0,d<0?PI:0);
    for(let j=-2;j<=2;j++){
      const x=1.379*j;
      if(d>0&&j===2){portinhola(F,x,.058,2.037);continue;}
      bloco(F,mar,x,.481,.03,1.256,.795,.095);
      bloco(F,vidro,x,1.454,.026,1.172,.846,.139,1.47);
      bloco(F,ferro,x,1.446,.104,.091,.859,.066);
      bloco(F,laje,x,.911,.079,1.368,.13,.238);
    }
    F.sai();
    F.em(3.49*d,0,0,0,d*PI/2);
    for(const x of [-.677,.677])seteira(F,x,1.24,0,.9);
    F.sai();
  }
  F.cor(ferro).lofa([[2.142,5.443,2.635],[2.372,5.449,2.636]],4);
  F.cor(telha).lofa([[2.361,5.391,2.588],[3.485,3.844,.308]],4);
  bloco(F,chapa,0,3.529,0,5.575,.192,.499);
  for(const d of D){
    for(const j of D)travessa(F,beiral,[3.819*d,2.341,j*1.832],[2.694*d,3.539,j*.184],.132,.149);
  }
  F.sai();
  // Mastro encaixado no convés, travado por duas enxárcias e um estai.
  F.em(-.607,3.941,1.253);
  F.cor(carvalho).lofa([[0,.378],[1.1,.313],[7.741,.158],[9.591,.127]],8);
  for(const d of D){
    travessa(F,pinho,[1.064*d,0,0],[0,1.391,0],.218,.212);
    const x=d<0?-4.334:5.548;
    cabo(F,[x,1.019,-1.253],[0,7.864,0],.148,.047,corda);
  }
  for(const y of [.497,1.298,4.855,7.895,9.52]){
    const r=y>7?.211:y>4?.274:.413;
    F.cor(latao,.32).lofa([[y,r],[y+.146,r]],8);
  }
  F.cor(latao,.26).lofa([[9.604,.093],[9.772,.19],[10.011,.012]],7);
  flâmula(F,.038,9.429,.044,4.83,1.259,[[vinho,rubro],[rubro,vinho]],.232);
  pau(F,pinho,[-3.571,6.436,.198],[4.376,6.436,.198],.155,8);
  for(const x of [-3.264,3.998]){
    cabo(F,[x,6.454,.185],[0,8.249,0],.116,.046,corda);
    pau(F,latao,[x-.136,6.436,.198],[x+.127,6.436,.198],.192,7);
    const c=x<0?[[rubro,espuma],[espuma,rubro]]:[[mar],[latao]];
    const e=x<0?[[espuma],[mar]]:[[espuma,rubro],[espuma,rubro]];
    const lx=x<0?x:x-1.812;
    for(const xx of [lx,lx+1.812]){
      const z=xx===lx?.219:.01;
      pau(F,corda,[xx,6.443,.175],[xx,2.714,z],.033,5);
    }
    for(const [y,v] of [[6.107,c],[4.482,e]])flâmula(F,lx,y,.206,1.812,1.386,v);
    pau(F,chapa,[lx-.071,2.709,.22],[lx+1.911,2.709,.019],.057,6);
  }
  bloco(F,ferro,0,2.272,.497,.272,.243,1.165);
  sino(F,0,1.625,.909,.719);
  F.sai();
}
// Docas Altas e Estação de Triagem Umbral. Os lotes sensíveis ficam fechados.
function caixote(F,x,y,z,ang,s,selado){
  F.em(x,y,z,0,ang,0,s);
  bloco(F,selado?'554665':pinho,0,.558,0,1.302,1.017,1.078);
  for(const d of D){
    const c=selado?ferro:carvalho;
    bloco(F,c,0,.558+d*.49,0,1.373,.134,1.163);
    bloco(F,c,d*.481,.566,0,.133,1.132,1.214);
    if(!selado)travessa(F,carvalho,[-.446,.167,d*.548],[.446,.937,d*.548],.086,.137);
    else{
      bloco(F,chapa,d*.487,.909,.618,.079,.097,.035);
      bloco(F,chapa,d*.487,.221,.618,.079,.097,.035);
    }
  }
  if(selado){
    bloco(F,espuma,0,.642,.592,.264,1.016,.06);
    bloco(F,espuma,0,1.149,.018,.266,.053,1.188);
    F.em(0,.746,.639,PI/2).cor(vinho).lofa([[-.047,.193],[.043,.208]],9);
    F.cor(rubro).lofa([[.038,.158],[.066,.158]],8);F.sai();
    bloco(F,latao,0,.734,.721,.073,.144,.039);
  }
  F.sai();
}
function barrica(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  F.cor(pinho).lofa([[0,.46],[.591,.552],[1.157,.461]],10);
  for(const j of [0,.433,1.009]){
    const r=j===.433?.583:.518;
    F.cor(aco,.31).lofa([[j,r],[j+.14,r]],10);
  }
  bloco(F,carvalho,0,1.173,0,.751,.065,.136);
  F.sai();
}
function balanca(F,x,y,z){
  F.em(x,y,z);
  F.cor(ferro).lofa([[0,.438],[.121,.412],[.241,.17],[1.25,.059]],8);
  F.cor(latao,.42).lofa([[1.194,.107],[1.359,.073],[1.471,.003]],6);
  placa(F,latao,0,0,.042,[[-.833,1.067],[0,1.143],[.833,1.067],[.811,1.19],[0,1.312],[-.811,1.19]],.137);
  for(const d of D){
    F.em(d*.741,0,.045);
    F.cor(chapa,.47).lofa([[.362,.168],[.459,.375],[.506,.384],[.526,.326]],10);
    F.cor(latao,.3).lofa([[.488,.39],[.538,.39]],10);
    for(let i=0;i<3;i++)pau(F,latao,[0,1.163,0],[.35*sin(i*2*PI/3),.521,.35*cos(i*2*PI/3)],.019,4);
    if(d<0)F.cor(ferro).lofa([[.531,.168],[.719,.094],[.804,.124]],6);
    else bloco(F,'a09dae',0,.592,0,.264,.142,.283);
    F.sai();
  }
  F.sai();
}
function balcao(F){
  // Toldo de lona grossa com panos cosidos e bainha dourada.
  for(let i=0;i<9;i++){
    const x=(i-4)*.917,c=i%2?'e6c99b':mar;
    F.em(x,0,0,0,PI/2);
    F.cor(c).pele([[-2.53,3.185],[-1.341,3.477],[.251,4.233],[2.464,3.309]].map(([a,h])=>
      [[a,h-.123,-.4585],[a,h,-.4585],[a,h,.4585],[a,h-.123,.4585]]));
    F.sai();
    placa(F,c,x,0,2.479,[[-.456,3.159],[.456,3.159],[.449,2.822],[.227,2.666],[-.227,2.666],[-.449,2.822]],.086);
    placa(F,latao,x,0,2.541,[[-.417,2.912],[-.177,2.787],[.177,2.787],[.417,2.912],[.412,2.83],[.202,2.705],[-.202,2.705],[-.412,2.83]],.035);
  }
  pau(F,carvalho,[-4.223,4.195,-.252],[4.223,4.195,-.252],.119,7);
  for(const d of D){
    const x=3.618*d;
    for(const z of [-2.045,1.979]){
      bloco(F,carvalho,x,1.61,z,.211,3.22,.218);
      bloco(F,ferro,x,.224,z,.31,.448,.319);
      for(const y of [.419,2.611,2.859])bloco(F,chapa,x,y,z,.312,.105,.307);
      travessa(F,pinho,[x,2.299,z],[x-.761*d,3.126,z],.142,.144);
      travessa(F,pinho,[x,2.33,z],[x,3.158,z*.586],.178,.187);
    }
    bloco(F,carvalho,x,3.123,-.065,.229,.193,4.524);
    bloco(F,pinho,x,3.618,-.256,.207,1.067,.186);
    travessa(F,cerne,[x,4.037,-.252],[x,3.155,-2.409],.164,.146);
    travessa(F,cerne,[x,4.037,-.252],[x,3.29,1.338],.164,.146);
    travessa(F,cerne,[x,3.29,1.335],[x,3.011,2.443],.164,.146);
    lanterna(F,d*2.967,2.417,2.016,.833);
    pau(F,ferro,[d*2.967,3.146,2.016],[d*2.967,2.851,2.016],.046);
  }
  for(const z of [-2.063,1.969])bloco(F,cerne,0,3.097,z,7.794,.201,.305);
  // Arquivo do fiscal, com etiquetas de papel e livros de registro.
  bloco(F,cerne,0,1.436,-2.077,7.036,2.737,.136);
  for(let j=0;j<8;j++)bloco(F,j%2?'995739':'864934',0,.27+.336*j,-2.069,7.021,.312,.217);
  for(const x of [-2.813,2.813])travessa(F,carvalho,[x,.069,-2.213],[x*.229,2.827,-2.213],.132,.207);
  for(const x of [-3.47,1.364])bloco(F,carvalho,x,1.39,-1.729,.143,2.749,.607);
  for(const y of [.242,.968,1.771,2.562])bloco(F,pinho,-1.011,y,-1.659,4.927,.093,.631);
  for(let i=0;i<8;i++){
    const x=-2.981+.271*i,h=.536+.107*sin(2*i);
    bloco(F,[vinho,mar,beiral,carvalho][i%4],x,1.014+h/2,-1.639,.239,h,.416);
    bloco(F,espuma,x,1.313,-1.423,.142,.168,.032);
  }
  for(const x of [.098,.604,1.079]){
    F.em(x,1.813,-1.636).cor(mar).lofa([[0,.177],[.327,.218],[.455,.092],[.576,.092]],7);
    F.cor(corda).lofa([[.547,.115],[.653,.115]],7);F.sai();
  }
  for(const y of [.292,1.815]){
    for(let i=0;i<3;i++){
      const x=-2.785+i*.937;
      bloco(F,y<1?pinho:'deb981',x,y+.277,-1.639,.866,.549,.469);
      bloco(F,cerne,x,y+.281,-1.641,.116,.576,.492);
    }
  }
  for(let i=0;i<3;i++){
    const x=1.85+.511*i;
    F.em(x,1.75+i*.17,-1.941,0,0,.093*sin(i+1));
    bloco(F,espuma,0,0,0,.457,.757,.042);
    for(let j=0;j<3;j++)bloco(F,pinho,0,.177-j*.113,.024,.267,.037,.015);
    bloco(F,rubro,.083,-.213,.043,.122,.139,.051);F.sai();
  }
  // O fiscal entra pela lateral entre o poste e as barricas.
  F.em(-.786,0,1.15);
  bloco(F,cerne,0,.516,0,4.247,1.032,1.157);
  for(let i=0;i<11;i++)bloco(F,i%2?'965337':'a3613a',(i-5)*.376,.533,0,.357,.886,1.226);
  for(const y of [.143,.91])bloco(F,carvalho,0,y,0,4.273,.137,1.298);
  bloco(F,pinho,0,1.083,0,4.466,.174,1.517);
  bloco(F,mar,.243,.66,.664,1.09,.986,.071);divisa(F,.243,.598,.718,.486);
  balanca(F,-.837,1.172,0);
  // Livro aberto, tinteiro, pena e carimbo.
  F.em(1.071,1.176,.083,0,-.145);
  bloco(F,vinho,0,.029,0,1.066,.056,.797);
  for(const d of D){
    F.em(.243*d,.102,0,0,0,d*.066);
    bloco(F,espuma,0,0,0,.467,.116,.726);
    for(let i=0;i<4;i++)bloco(F,carvalho,0,.065,-.166+i*.102,.307,.019,.022);
    F.sai();
  }
  F.sai();
  F.em(1.776,1.172,-.156);
  F.cor(ferro).lofa([[0,.142],[.162,.151],[.24,.109]],7);
  placa(F,espuma,0,0,0,[[0,.188],[.103,.641],[.454,1.017],[.401,.605]],.041);
  pau(F,pinho,[0,.171,0],[.399,.963,0],.023,4);
  F.sai();
  F.em(1.859,1.17,.343).cor(chapa).lofa([[0,.148],[.076,.137],[.099,.056],[.219,.104],[.308,.053]],7).sai();
  F.sai();
  barrica(F,-3.224,0,-.759,.97);
  caixote(F,2.326,0,1.289,-.217,1.07,true);
  caixote(F,2.319,1.252,1.295,.074,.835,true);
  caixote(F,2.206,0,-1.183,.076,1.087,false);
  barrica(F,3.469,0,-.396,.969);
  caixote(F,.051,0,-1.062,.127,.819,false);
}
// Veleiro de serviço. O tabuado acompanha o tosamento e o estreitamento
// do casco nas duas extremidades. O vão no costado de estibordo recebe a prancha.
function veleiro(F){
  const conv=1.765,mastro=-1.907;
  // x, meia boca, elevação do convés, recuo até a quilha.
  const balizas=[[-7.234,1.228,.583,1.711],[-6.16,1.927,.337,1.305],[-4.29,2.294,.081,.731],
    [-2.861,2.479,0,.331],[-1.112,2.552,0,.112],[1.112,2.552,0,-.112],[2.823,2.427,0,-.363],
    [4.461,2.007,.091,-.593],[5.764,1.397,.322,-.936],[6.621,.712,.697,-1.083],[7.148,.138,1.16,-1.457]];
  function perfil(h,b,k){
    const flanco=d=>balizas.map(([x,z,y,a])=>[x+a*k,h+y*(1-k),z*b*d]);
    return [...flanco(1),...flanco(-1).reverse()];
  }
  const faixas=[[-1.739,.08,1,cerne],[-1.511,.504,.819,carvalho],[-.437,.799,.454,vinho],
    [.238,.893,.338,cerne],[.311,.926,.311,chapa],[.414,.93,.286,carvalho],[.566,.951,.225,cerne],
    [.662,.969,.201,mar],[1.185,.987,.127,cerne],[1.267,1.025,.109,latao],[1.368,1.016,.086,carvalho],
    [1.606,1.004,.032,cerne],[conv,1,0]];
  F.pele(faixas.map(q=>perfil(...q)),{cores:j=>[faixas[j][3]],t1:0});
  for(let i=1;i<balizas.length;i++){
    const [x,z,y]=balizas[i-1],[u,w,v]=balizas[i];
    const ponto=t=>[x,conv+y,z*t],fim=t=>[u,conv+v,w*t];
    for(let a=-6;a<6;a++){
      const l=a/6,r=(a+1)/6;
      F.cor(['b27145','b9784d','b87851','c28356'][abs(a)%4]);
      F.quad(ponto(l),ponto(r),fim(r),fim(l));
    }
    for(const d of D){
      if(i===5&&d>0)continue;
      const c=[x,conv+y+.066,d*z],e=[u,conv+v+.066,d*w];
      travessa(F,carvalho,c,e,.203,.223);
      const altura=(x,z,y)=>[x,conv+y+.641,z*d];
      const p=altura(x,z,y),q=altura(u,w,v);
      travessa(F,pinho,p,q,.145,.138);
      if(i===1||i===6&&d===1)bloco(F,cerne,p[0],p[1]-.219,p[2],.19,.744,.199);
      bloco(F,cerne,q[0],q[1]-.219,q[2],.19,.744,.199);
      if(i%2===0)bloco(F,latao,q[0],q[1]+.159,q[2],.214,.071,.213);
    }
  }
  for(const i of [0,10]){
    const [x,w,y]=balizas[i];
    bloco(F,carvalho,x,conv+y+.107,0,.211,.273,2*w);
    bloco(F,pinho,x,conv+y+.642,0,.177,.144,2*w);
  }
  // Roda de proa, cadaste e escotilhas do costado.
  for(const i of [0,10]){
    const q=faixas.map(([h,b,k])=>perfil(h,b,k)[i]);
    for(const d of D)F.cor(chapa).curva(q.map(([x,y,z])=>[x,y,z*d]),.101,6);
  }
  for(const d of D){
    for(const x of [-2.758,-1.363,0,1.363,2.758]){
      F.em(x,.929,d*(2.517-.01*x*x),PI/2*d,d*.065*x);
      F.cor(latao,.27).lofa([[-.07,.187],[.036,.188]],9);
      F.cor(breu).lofa([[.029,.127],[.055,.127]],9);
      F.sai();
    }
  }
  // Leme com ferragens e cana passando sob a toldilha.
  placa(F,carvalho,0,0,0,[[-7.957,-1.216],[-7.331,.963],[-6.819,1.418],[-6.491,.608],[-6.109,-1.707]],.291);
  for(const y of [-.483,.579])bloco(F,chapa,-6.889,y,0,1.131,.168,.373);
  travessa(F,cerne,[-7.194,.914,0],[-7.307,2.641,0],.171,.165);
  // Toldilha elevada na popa. Guarda-leme com vigias em três faces.
  F.em(-5.462,1.911,0,0,PI/2);
  bloco(F,carvalho,0,.809,0,2.817,1.925,2.462);
  bloco(F,mar,0,1.217,0,2.855,.889,2.531);
  for(const d of D){
    F.em(d*1.409,0,0,0,d*PI/2);
    for(const x of [-.782,0,.782]){
      bloco(F,cerne,x,1.188,.028,.647,.844,.111);
      bloco(F,vidro,x,1.215,.107,.484,.609,.063,1.571);
      bloco(F,ferro,x,1.217,.151,.066,.691,.047);
    }
    bloco(F,chapa,0,.806,.102,2.571,.109,.235);
    F.sai();
  }
  F.em(0,0,-1.247,0,PI);
  divisa(F,0,1.146,.031,.787);
  for(const d of D)seteira(F,d*.948,1.179,0,.619);
  F.sai();
  F.em(0,0,1.247);portinhola(F,0,0,1.584);F.sai();
  F.cor(ferro).lofa([[1.737,2.311,2.01],[1.917,2.386,2.087]],4);
  F.cor(mar).lofa([[1.911,2.347,2.075],[2.297,1.738,1.541]],4);
  bloco(F,latao,0,2.277,0,2.54,.134,2.283);
  F.sai();
  for(const d of D){
    pau(F,carvalho,[-6.552,2.166,d*1.608],[-6.552,4.012,d*1.608],.103,6);
    lanterna(F,-6.552,4.194,d*1.608,.817);
  }
  // Cabrestante, cargas lacradas e escotilha. Centro livre para estiva.
  caixote(F,1.925,conv,.749,-.083,1.118,true);
  caixote(F,1.927,conv+1.309,.731,.083,.747,true);
  caixote(F,3.206,conv,-.94,.088,.972,false);
  barrica(F,1.869,conv,-.932,1.116);
  barrica(F,-3.169,conv,-1.036,.928);
  bloco(F,cerne,.027,conv+.051,-1.266,1.566,.217,1.357);
  for(let i=-3;i<=3;i++)bloco(F,pinho,.206*i,conv+.155,-1.266,.109,.078,1.284);
  F.em(4.838,2.003,0);
  F.cor(ferro).lofa([[-.244,.447],[.198,.401],[.274,.259],[.795,.266],[.862,.469],[1.024,.419]],8);
  for(const a of [0,PI/3,2*PI/3])pau(F,pinho,[-sin(a),.924,-cos(a)],[sin(a),.924,cos(a)],.074,5);
  for(const y of [.362,.497,.624])aro(F,corda,0,y,0,.297,.073,10);
  F.sai();
  // Gurupés e pequeno lampião de regresso benzido na proa.
  pau(F,pinho,[6.241,2.369,0],[7.879,3.639,0],.159,8);
  pau(F,latao,[7.581,3.414,0],[7.861,3.638,0],.195,7);
  lanterna(F,6.621,3.687,-.712,.855);
  bloco(F,chapa,6.621,3.208,-.712,.234,.379,.237);
  // Mastro fora do eixo da prancha. Enxárcias com enfrechates na popa.
  F.em(mastro,0,0);
  F.cor(carvalho).lofa([[conv,.408],[2.211,.28],[9.914,.189],[15.549,.098]],9);
  F.cor(latao,.26).lofa([[15.409,.161],[15.619,.174],[15.961,.018]],8);
  F.cor(ferro).lofa([[conv,.527],[2.035,.523],[2.192,.395]],9);
  for(const y of [2.469,4.351,8.819,10.799,13.619,15.221]){
    const r=.321-.009*y;F.cor(chapa).lofa([[y,r],[y+.122,r]],8);
  }
  flâmula(F,0,15.268,0,3.388,.947,[[rubro],[vinho]],.262);
  F.sai();
  for(const d of D){
    const subida=(x,t)=>[x+(mastro-x)*t,2.417+8.366*t,d*(2.389+.087*(x+3.545))*(1-t)];
    for(const x of [-3.545,-2.152])pau(F,corda,subida(x,0),subida(x,1),.053);
    for(let i=0;i<15;i++)pau(F,pinho,subida(-3.545,.047*i),subida(-2.152,.047*i),.037,4);
    pau(F,corda,[-6.552,3.973,d*1.608],[mastro,14.421,0],.042);
  }
  pau(F,corda,[mastro,14.436,0],[7.833,3.599,0],.049);
  function pano(c,p,q,r,t){
    F.cor(c);F.quad(p,q,r,t);F.quad(t,r,q,p);
  }
  function redonda(y,larg,alt){
    const x=mastro+.258;
    pau(F,pinho,[x,y,-larg],[x,y,larg],.119,8);
    for(const d of D){
      pau(F,latao,[x,y,(larg-.215)*d],[x,y,(larg-.034)*d],.146,7);
      pau(F,corda,[mastro,y+1.714,0],[x,y,d*(larg-.162)],.044,5);
    }
    const pt=(i,j)=>{
      const u=i/5,v=j/8,c=1-u*u;
      const b=(.065+sin(PI*v)*.834)*c+.072*cos(i*PI)*sin(PI*v);
      return [x+.161*v+b,y-alt*(.557+.443*c)*v+.067*cos(i*PI)*v*v,(larg-.224)*u*(1-.086*v)];
    };
    for(let i=-5;i<5;i++)for(let j=0;j<8;j++){
      const c=j===6?latao:j>=5?mar:j===0?'d4ac72':i%2?espuma:'eedab0';
      pano(c,pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1));
    }
    for(const d of D){
      const a=pt(d*5,8);
      cabo(F,a,[x,y,d*(larg-.039)],.159,.034,corda);
      cabo(F,a,alt<3 ? [x,10.291,2.579*d] : [1.114,2.417,d*2.536],.175,.036,corda);
    }
  }
  redonda(13.536,2.018,2.294);
  redonda(10.291,2.648,3.998);
  // Buja presa ao estai com garrunchos. As três velas recebem o vento pela popa.
  const buja=(i,j)=>{
    const u=i/5,v=j/9;
    return [.418+v*(.367+6.106*u)+.468*sin(v*PI)*sin(u*PI),
      11.619-v*(7.359-.146*u)-.159*v*sin(PI*u),-.62*sin(PI*u)*v-.173*u*sin(PI*v)];
  };
  for(let i=0;i<5;i++)for(let j=0;j<9;j++){
    const c=j===8?mar:j===7?latao:i%2?'f4e5be':espuma;
    pano(c,buja(i,j),buja(i+1,j),buja(i+1,j+1),buja(i,j+1));
  }
  for(const j of [0,3,6,9]){
    const p=buja(5,j);
    pau(F,corda,p,[p[0],14.436-(p[0]-mastro)*10.837/(7.833-mastro),0],.047,5);
  }
  pau(F,corda,buja(0,9),[1.114,2.453,-2.53],.047);
  pau(F,corda,buja(5,9),[7.782,3.567,0],.049);
  // A prancha só vence a água entre a abertura do costado e a borda do cais.
  const topo=z=>1.86+.068*(4.25-z);
  for(let i=0;i<7;i++){
    const z=2.374+i*.268;
    F.em(0,0,0,0,-PI/2);
    F.cor(i%2?pinho:'bc7a49').chapa([[z,topo(z)],[z,topo(z)-.096],[z+.268,topo(z+.268)-.096],[z+.268,topo(z+.268)]],1.66);
    F.sai();
  }
  for(const d of D){
    travessa(F,carvalho,[d*.701,topo(2.395)-.148,2.395],[d*.701,topo(3.953)-.148,3.953],.146,.155);
    for(const z of [2.523,4.113])bloco(F,latao,d*.698,topo(z)+.009,z,.081,.024,.074);
    const x=5.33*d;
    F.em(x,1.86,4.32);
    F.cor(ferro).lofa([[0,.463],[.141,.469],[.221,.25],[.724,.256],[.799,.402],[.933,.397]],9);
    F.cor(latao).lofa([[.76,.397],[.824,.403]],9);
    for(const h of [.428,.572])aro(F,corda,0,h,0,.282,.074,10);
    F.sai();
    const a=d<0?[-4.29,2.49,2.294]:[4.461,2.495,2.007];
    bloco(F,ferro,a[0],a[1],a[2],.316,.476,.307);
    bloco(F,chapa,a[0],a[1]+.212,a[2],.42,.113,.362);
    aro(F,corda,...a,.219,.071,9);
    cabo(F,a,[x-.216*d,2.42,4.321],.242,.084,corda);
    cabo(F,[a[0]+.129*d,a[1]-.07,a[2]-.022],[x+.173*d,2.286,4.29],.21,.075,corda);
  }
}
B.vigilia=function(cen,F,p){
  if(p.k==='forte')forte(F);
  if(p.k==='sinais')sinais(F);
  if(p.k==='balcao')balcao(F);
  if(p.k==='veleiro')veleiro(F);
};
})(window.BT);


