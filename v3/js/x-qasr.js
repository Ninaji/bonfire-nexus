// Dharramir • Cidade soterrada. PROPOSTA de cena para Os seis canhões.
// Ficha dharramir, Capitania das Portas de Peso e Curadoria do Qasr Soterrado.
// Halima e a coluna de artilharia vêm da crônica de X11.
(function(B){
'use strict';
const {bloco,pau}=B.KITLOCAL;
const {PI,cos,sin,hypot,atan2}=Math, T=2*PI,L=[-1,1];
const ferro='34404c',cava='1b202e',aco='657681',latao='cd863c',ouro='ffcc6b',
  marfim='ffdfab',barro='bd4c30',rubi='9a2c32',azul='164559',turquesa='21958f',
  tronco='653a2c',tora='985030',cedro='c5793c',corda='d9a464';
function talha(F,c,x,y,z,w,h,d,b=.06){
  F.em(x,y,z).cor(c).caixa(w,h,d,Math.min(b,w/4.4,d/4.4,h/4.4)).sai();
}
function barra(F,c,a,b,w,d=w){
  const [x,y,z]=a,[u,v,r]=b;
  const l=hypot(u-x,r-z);
  F.em((x+u)/2,(y+v)/2,(z+r)/2,atan2(l,v-y),atan2(u-x,r-z));
  bloco(F,c,0,0,0,w,hypot(l,v-y),d);
  F.sai();
}
function eixo(F,c,x,y,z,r,h,n=8){
  F.em(x,y,z,PI/2).cor(c,.25).lofa([[-h/2,r],[h/2,r]],n).sai();
}
function aro(F,c,z,r1,r2,h,n=16){
  F.em(0,0,z,PI/2).cor(c,.19);
  const a=h/2;
  F.lofa([[-a,r2],[a,r2],[a,r1],[-a,r1],[-a,r2]],n,{t0:0,t1:0}).sai();
}
// Chapa vista de frente. Pedra com argola, sobre tijolo cozido.
function selo(F,x,y,z,r,t=0){
  F.em(x,y,z,0,t,0,r);
  eixo(F,latao,0,0,0,1,.22,10);
  eixo(F,barro,0,0,.088,.903,.168,10);
  eixo(F,azul,0,0,.141,.783,.154,10);
  F.em(0,.229,.034);aro(F,ouro,.22,.133,.235,.085,8);F.sai();
  F.em(0,-.056,.232).cor(marfim,.06,.12).chapa([[-.45,-.22],[.45,-.22],[.25,.25],[-.25,.25]],.13,.1).sai();
  bloco(F,ouro,0,-.42,.235,.78,.134,.127);
  for(const d of L)eixo(F,ouro,d*.577,.055,.211,.077,.145,4);
  F.sai();
}
function roda(F,s){
  // O aro externo, os aros de latão e as chapas dos raios são solidários.
  F.em(0,0,s*1.36,0,s<0?PI:0,.122);
  aro(F,ferro,0,1.35,1.6,.445,20);
  aro(F,tora,0,1.16,1.41,.484,20);
  aro(F,latao,.241,1.409,1.483,.057,20);
  for(let j=0;j<10;j++){
    F.em(0,0,0,0,0,j*T/10);
    F.em(0,0,0).cor(j%2?tora:cedro).chapa([[-.134,.451],[.134,.451],[.106,1.25],[-.106,1.25]],.233,.09).sai();
    bloco(F,ferro,0,1.21,.006,.225,.339,.305);
    eixo(F,ouro,0,1.295,.24,.075,.095,6);
    F.sai();
  }
  F.em(0,0,0,PI/2).cor(ferro,.33).lofa([[-.41,.38],[-.245,.535],[.114,.535],[.35,.412]],12).sai();
  aro(F,latao,.143,.461,.562,.109,12);
  eixo(F,aco,0,0,.345,.351,.174,10);
  eixo(F,ouro,0,0,.415,.213,.157,8);
  eixo(F,cava,0,0,.479,.132,.086,6);
  F.sai();
}
function tubo(F){
  // Torno de liga escura, alma vazada e anéis de reforço com facetas.
  F.em(-.58,1.12,0,0,.174,1.209);
  const fundir=(c,p,n=16)=>F.cor(c,.32).lofa(p,n,{t1:0});
  fundir(ferro,[[-2.78,.205],[-2.68,.405],[-2.43,.427],[-2.34,.293],[-2.18,.472],[-1.96,.81],[-1.63,.995],[-.55,.946],[.85,.856],[2.97,.682],[3.61,.72],[4.027,.813],[4.174,.748],[4.187,.573]],16);

  for(const [h,r,w] of [[-1.69,1.061,.26],[-1.23,1.017,.075],[-.78,.998,.084],[.66,.927,.278],[1.03,.883,.073],[2.67,.787,.154],[3.06,.769,.063],[3.62,.823,.167],[4.01,.891,.302]]){
    F.cor(w>.12?latao:ouro,.28).lofa([[h-w*.5,r-.158],[h-w*.31,r],[h+w*.28,r],[h+w*.5,r-.137]],16,{t0:0,t1:0});
  }
  F.cor(ouro,.27).lofa([[4.123,.765],[4.209,.718],[4.202,.58],[4.115,.547]],16,{t0:0,t1:0});
  F.cor(cava).pele([[4.187,.573],[4.103,.544],[3.184,.512],[2.564,.469]].map(([y,r])=>Array.from({length:16},(_,j)=>[sin(T*(j+.5)/16)*r,y,cos(T*(j+.5)/16)*r])),{t0:0});
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,j*T/8);
    F.em(0,1.84,.762,-.079).cor(latao,.25).chapa([[-.145,-.18],[0,-.67],[.145,-.18],[0,.695]],.108,.1).sai();
    diamante(F,0,1.719,.841,.108);
    F.sai();
  }
  for(const h of [-1.42,.408]){
    aroDeIcar(F,h);
  }
  F.sai();
}
function diamante(F,x,y,z,r){
  F.em(x,y,z,0,0,PI/4).cor(turquesa,.12,.09).caixa(r,r,.093,0).sai();
}
function aroDeIcar(F,h){
  F.em(1.069,h,0,0,0,.05);
  aro(F,latao,0,.132,.257,.215,10);
  bloco(F,latao,-.169,0,0,.205,.5,.268);
  F.sai();
}
function reparo(F){
  F.em(0,1.73,-.238,.235);
  eixo(F,ferro,-.63,0,0,.32,3.516,12);
  F.em(-.63,0,0);
  for(const d of L) roda(F,d);
  F.sai();
  tubo(F);
  for(const d of L){
    F.em(0,0,d*.782,0,d<0?PI:0);
    F.cor(tora).chapa([[-1.98*d,.11],[-1.875*d,1.235],[-1.26*d,1.429],[.437*d,1.267],[3.71*d,-.889],[3.73*d,-1.218],[3.043*d,-1.259],[.097*d,-.278]],.352,.039);
    barra(F,cedro,[.199*d,.989,.158],[3.476*d,-1.094,.158],.116,.087);
    diamante(F,1.407*d,.05,.195,.187);
    for(const i of [-1.579,.156,1.032,2.471,3.38])eixo(F,ouro,i*d,i<0?.85:.71-.52*i,.182,.084,.084,6);
    eixo(F,ferro,-.58*d,1.12,.194,.34,.236,10);
    eixo(F,latao,-.58*d,1.12,.287,.248,.18,8);
    F.sai();
  }
  for(const [x,y] of [[-1.471,.088],[.443,.064],[2.1,-.491],[3.467,-1.017]]){
    bloco(F,tronco,x,y,0,.329,.258,1.811);
  }
  F.sai();
}
function tambor(F){
  F.em(4.205,.098,1.19,0,-.113);
  const duela=(c,v)=>F.cor(c,.09).lofa(v,14);
  duela(tronco,[[-.182,.712],[.043,.823],[.241,.8],[1.279,.78]]);
  duela(rubi,[[.176,.785],[.431,.846],[.967,.847],[1.318,.782]]);
  duela(marfim,[[1.29,.796],[1.407,.829]]);
  for(const y of [.215,1.266]){
    duela(ferro,[[y-.1,.836],[y-.056,.901],[y+.074,.909],[y+.129,.837]]);
    duela(latao,[[y-.045,.879],[y-.036,.925],[y+.039,.929],[y+.054,.89]]);
  }
  for(let j=0;j<14;j++){
    F.em(0,0,0,0,j*T/14);
    for(const d of L)pau(F,corda,[0,.273,.878],[d*.198,1.241,.88],.031,5);
    diamante(F,0,.522,.872,.119);
    F.sai();
  }
  for(const d of L){
    const p=[d*.54,1.479,-.407];
    pau(F,tronco,[-d*.494,1.448,.381],p,.042,6);
    F.em(...p).cor(cedro).bola(.128,.111,.114,8,4).sai();
  }
  F.sai();
}
function icamento(F){
  // Cavalete de campanha, roldana, guincho e duas mãos de cabo.
  for(const [x,z] of [[-.031,-2.41],[3.928,-2.266],[3.252,.42]]){
    const a=[x,.041,z],b=[1.793,5.91,-1.533];
    barra(F,tronco,a,b,.337,.362);
    talha(F,ferro,x,.22,z,.609,.801,.598);
    bloco(F,latao,x,.426,z,.652,.129,.632);
    pau(F,cedro,[x,.512,z+.179],[1.784,5.497,-1.339],.057,5);
  }
  talha(F,tora,1.215,5.635,-.938,2.634,.515,2.119,.086);
  for(const x of [.292,1.67,2.31]){
    bloco(F,ferro,x,5.647,-.935,.193,.575,2.188);
    eixo(F,ouro,x,5.655,.171,.082,.083,6);
  }
  F.em(.339,4.788,-.23);
  eixo(F,ferro,0,0,0,.538,.27,14);
  eixo(F,cedro,0,0,.115,.443,.147,14);
  aro(F,corda,0,.472,.566,.135,14);
  for(const d of L){
    talha(F,latao,0,.354,d*.218,.316,.964,.12,.041);
    eixo(F,ferro,0,0,d*.269,.184,.176,8);
    eixo(F,ouro,0,0,d*.331,.103,.09,6);
  }
  F.sai();
  pau(F,corda,[-.173,4.913,-.217],[-.526,3.846,.295],.074,6);
  pau(F,corda,[.868,4.887,-.233],[2.618,2.236,-.338],.076,6);
  guincho(F);
  F.em(1.583,5.86,-1.084);
  pau(F,tronco,[0,-.201,0],[0,1.379,0],.074,7);
  F.em(0,1.301,0).cor(ouro).bola(.122,.144,.131,7,4).sai();
  F.em(0,0,0,0,-.244);
  F.cor(barro).chapa([[0,.281],[1.338,.676],[1.987,.915],[1.061,1.005],[0,1.191]],.064);
  F.em(.41,.797,.052,0,0,PI/4).cor(ouro).caixa(.319,.319,.057,.013).sai();
  F.sai().sai();
}
function guincho(F){
  eixo(F,tronco,2.647,2.224,-.407,.326,1.044,10);
  for(let i=0;i<6;i++)eixo(F,corda,2.647,2.224,-.723+i*.108,.376,.095,10);
  for(const d of L)eixo(F,ferro,2.647,2.224,-.399+d*.41,.473,.115,12);
  barra(F,latao,[2.631,2.207,.093],[3.094,2.493,.093],.134);
  eixo(F,cedro,3.094,2.493,.317,.088,.55,7);
  selo(F,2.783,3.504,-.072,.729,.04);
  pau(F,corda,[2.25,5.528,-.156],[2.428,3.914,-.114],.062,5);
  pau(F,corda,[2.25,5.505,-.151],[3.119,3.944,-.115],.062,5);
}
function sulco(F){
  // A boca de queda conserva uma garganta entre duas fileiras partidas.
  const piso=['b6764f','d6955d','dca56d','bc805d','dfae78'];
  F.em(-.415,.019,.069).cor('563535').lofa([[-.219,4.143,2.427],[.065,4.036,2.413]],9,{e:4}).sai();
  F.em(.151,.096,1.075,0,-.129).cor('241c29').lofa([[-.216,3.103,.87],[.042,3.165,.864]],10).sai();
  for(let i=0;i<8;i++){
    const x=i*1.005-3.897;
    for(let j=0;j<4;j++){
      const z=-1.919+j*1.182;
      if(j===2&&i>1&&i<7||j===3&&(i===3||i===4)||i===0&&j===0)continue;
      const f=j===3&&i>1&&i<7;
      F.em(x,.255+.026*sin(i*41+j*2),z+(f?.382:.024),f?-.31+.177*cos(i):.02,.064*sin(i+j),f?.13*cos(i):.033);
      talha(F,piso[(3*j+i)%5],0,0,0,.976,.507,f?.94:1.133,.082);
      F.sai();
    }
  }
  // Fratura do pavimento, com os dois lábios rebatidos para o eixo.
  F.em(-.514,.091,2.146,0,.047).cor('231e2a').lofa([[-.245,1.491,.577],[.053,1.411,.498]],8,{e:5}).sai();
  for(const d of L){
    F.em(-.496+d*.783,.244,2.027,-.234,.158*d,d*.362);
    F.cor(d===1?'ce8950':'b26d46').lofa([[-.234,.443,.509],[.143,.483,.551],[.336,.324,.401,.059*d,.046]],5,{e:3}).sai();
    F.em(-.574+d*.492,.158,2.439,.116,d*.471,d*.391);
    F.cor('d99c63').lofa([[-.196,.276,.319],[.156,.259,.27],[.194,.211,.23]],5).sai();
  }
  for(const [x,y,z,w,k] of [[-2.58,.206,.492,1.042,.48],[-.63,.074,.376,.76,-.3],[1.104,.152,.49,.93,.39],[1.863,.255,.882,1.107,.27],[2.378,.27,1.293,.957,.23],[.768,.129,1.63,.61,-.16],[-1.773,.22,1.586,.656,-.26]]){
    F.em(x,y,z,k,.187+x,.11).cor('aa653f').lofa([[-.035,w*.466,w*.59],[.02,w*.511,w*.63],[.291,w*.481,w*.51]],5).sai();
  }
  for(let j=0;j<22;j++){
    const x=-2.45+j*.219,z=1.411+.695*sin(j*34.27),r=.159+.115*cos(j*7.18);
    F.em(x,.092+.001*j,z,0,j*17).cor(piso[j%5]).lofa([[-.153,r,r*.75],[.073,r*1.076,r],[.167+r*.682,r*.593,r*.65,.057]],5).sai();
  }
}
function canhao(F){
  sulco(F);reparo(F);tambor(F);icamento(F);
  for(const d of L){
    barra(F,cedro,[2.463,.106,d*1.254],[1.583,1.537,d*.692],.25,.33);
    barra(F,tora,[-2.911,.193,d*1.15],[-1.642,2.224,d*.71],.299,.291);
    bloco(F,ferro,-2.841,.362,d*1.15,.604,.353,.425);
  }
}

// Galerias do Silêncio. A linha de tensão de cada lado termina em dois
// ferros fincados em pedra. Os três mancais do meio recebem as cordas móveis.
function montante(F,d){
  const pedra=['86513e','b77149','b9603c','915744','cf8952'];
  F.em(4.278*d,0,-.795);
  talha(F,'623f3a',0,.315,0,2.571,1.03,2.604,.179);
  talha(F,'e29d60',0,.842,0,2.281,.551,2.279,.128);
  talha(F,'754537',0,4.337,0,1.671,6.493,1.794,.132);
  for(let j=0;j<6;j++){
    const r=1.999-j*.059;
    talha(F,pedra[(j+(d<0?1:0))%5],0,1.598+j*.99,0,r,.973,r+.124,.07);
  }
  for(const [y,w,h,c] of [[1.271,2.21,.261,azul],[1.404,2.26,.127,latao],
    [6.735,2.1,.37,azul],[6.536,1.943,.106,latao],[7.121,2.497,.512,'ce7850'],[7.458,2.877,.382,'ffc784']]){
    talha(F,c,0,y,0,w,h,w-.11,.071);
  }
  for(const s of L){
    const x=s*1.109;
    barra(F,tronco,[x,.948,.497],[x,5.112,.46],.291,.866);
    barra(F,tora,[x,.937,-.651],[x,6.791,-.661],.276,.635);
    for(const y of [1.623,3.983,4.837]){
      bloco(F,ferro,x,y,.482,.356,.203,1.01);
      eixo(F,ouro,x,y,.995,.091,.096,6);
    }
    barra(F,tora,[x,4.654,.673],[s*1.675,7.741,1.787],.319,.488);
    barra(F,cedro,[x,4.819,.881],[s*1.664,7.7,1.981],.108,.175);
  }
  F.sai();
}
function guinchoLateral(F,d){
  F.em(d*4.252,4.712,1.15);
  eixo(F,ferro,0,0,-.395,.841,1.371,12);
  eixo(F,tora,0,0,-.155,.911,.693,12);
  aro(F,latao,0,.683,1.02,.51,14);
  aro(F,azul,.189,.641,.898,.23,14);
  for(let j=0;j<14;j++){
    F.em(0,0,0,0,0,j*T/14);
    bloco(F,ferro,0,1.082,-.041,.203,.251,.321);
    bloco(F,ouro,0,.783,.315,.098,.146,.107);
    if(j%2===0)bloqueio(F);
    F.sai();
  }
  eixo(F,ferro,0,0,.315,.362,.283,10);
  eixo(F,latao,0,0,.442,.251,.223,8);
  eixo(F,cava,0,0,.554,.141,.143,6);
  for(const s of L){
    const a=[s*.883,.069,-.155],b=[s*.573,-3.705,.705];
    pau(F,corda,a,b,.088,6);
    pau(F,cedro,[a[0],a[1],a[2]-.169],[b[0],b[1],b[2]-.149],.094,6);
    barra(F,ferro,[s*.686,-2.112,.228],[s*.741,-1.663,.181],.251,.388);
    barra(F,latao,[s*.713,-1.934,.216],[s*.719,-1.831,.209],.283,.419);
  }
  F.sai();
}
function bloqueio(F){
  bloco(F,aco,0,.457,.217,.139,.512,.213);
}
function estaca(F,d){
  F.em(4.252*d,0,1.543);
  talha(F,'814532',0,.293,0,2.845,.982,2.082,.149);
  talha(F,'e2985a',0,.812,0,2.506,.449,1.886,.124);
  bloco(F,azul,0,.931,0,2.598,.079,1.902);
  talha(F,ferro,0,1.212,-.122,2.063,.503,1.223);
  for(const s of L){
    F.em(.624*s,.758,.157,.133,-s*.097,-.095*s);
    F.cor(aco,.25).lofa([[-.72,.221],[.59,.263],[.872,.138]],8);
    F.cor(latao,.22).lofa([[.599,.209],[.696,.36],[.879,.371],[.978,.253]],8);
    eixo(F,cava,0,.41,.191,.193,.588,8);
    eixo(F,ouro,0,.41,.436,.111,.27,6);
    F.sai();
  }
  for(const s of L){
    barra(F,tronco,[s*1.066,.173,.527],[s*1.317,3.631,-1.248],.246,.279);
    barra(F,latao,[s*1.093,.653,.305],[s*1.105,.864,.205],.312,.368);
  }
  selo(F,0,1.629,.531,.597);
  F.sai();
}
function alcapaoDoQasr(F){
  // Tábuas separadas pela queda. Pontas partidas em alturas diferentes.
  for(const d of L){
    for(let j=0;j<6;j++){
      const x=(5.446-.744*j)*d;
      F.em(x,8.281-.069*j,-.237,j>3?.081*(5-j):0,.022*j,-d*(j>3?.143*j:.044));
      talha(F,j%2?cedro:tora,0,0,0,.723,.346,4.331,.052);
      talha(F,j%2?'b76343':'d08a51',0,.361,-.233,.717,.429,3.894,.055);
      F.sai();
    }
    for(let j=0;j<4;j++){
      F.em(d*(2.103+.018*j),7.814,-1.608+j*.753,-PI/2,0,d*.179);
      F.cor(j%2?tora:cedro).chapa([[.691*d,-.316],[-.885*d,-.287],[-(1.662-j*.18)*d,-.153],[-1.011*d,.23],[.671*d,.311]],.156);
      F.sai();
    }
    for(const z of [-1.966,1.132]){
      talha(F,tronco,d*3.913,7.802,z,4.537,.678,.665);
      talha(F,ferro,d*4.965,7.812,z,.343,.777,.743);
      talha(F,ferro,d*2.645,7.815,z,.384,.746,.759);
    }
    for(let j=0;j<3;j++){
      F.em(d*(4.011-.327*j),7.511,-1.928,.03,.026,-d*(.549+.22*j+(d>0?.05:-.026)));
      talha(F,j%2?tora:cedro,0,-1.534,0,.284,3.697,.387,.037);
      F.sai();
    }
  }
  // O eixo ainda emperrado nas tábuas segura a mesma roda vista na feira.
  F.em(-.211,8.071,-2.273,.153,-.162,-.102);
  roda(F,1);
  eixo(F,ferro,0,0,.978,.295,1.956,12);
  F.sai();
  for(const d of L){
    F.em(d*2.105,8.548,-.413,-.069,.049*d,.155*d);
    talha(F,'af6642',0,0,0,1.595,.603,1.963,.078);
    F.sai();
  }
  talha(F,tora,0,7.369,1.052,10.753,.465,.657,.057);
  bloco(F,cedro,0,7.518,1.362,9.679,.088,.165);
  for(const x of [-1.55,0,1.55]){
    talha(F,ferro,x,7.366,1.05,.631,.532,.784,.068);
    eixo(F,latao,x,7.363,1.442,.211,.146,10);
    eixo(F,cava,x,7.363,1.516,.122,.089,6);
  }
  for(const d of L){
    for(const x of [2.82,3.441,5.105]){
      bloco(F,ferro,d*x,7.415,1.058,.268,.638,.852);
      eixo(F,latao,d*x,7.415,1.463,.091,.145,6);
    }
    barra(F,tronco,[d*2.647,7.245,1.231],[d*3.238,4.414,.448],.338,.372);
    barra(F,latao,[d*2.837,6.443,1.007],[d*2.891,6.269,.956],.405,.445);
    for(const y of [2.087,6.097]){
      talha(F,tronco,d*4.378,y,-1.924,1.917,.281,.246,.042);
      for(const t of L)eixo(F,latao,d*4.378+t*.648,y,-2.067,.084,.103,6);
    }
    for(let j=0;j<3;j++){
      const x=d*(4.967-.387*j);
      barra(F,ferro,[x,.318,-1.795],[x-.385*d,7.518,-1.68],.25,.36);
    }
  }
}
function ancoras(F){
  for(const d of L){montante(F,d);guinchoLateral(F,d);estaca(F,d);}
  alcapaoDoQasr(F);
}

// Qasr Soterrado e Biblioteca de Areia Silente. O índice é de barro
// e os rolos ficam em cilindros de cerâmica nas prateleiras de pedra.
const adobe='c4774b',calcario='f5c489',arenito='e39859',mineral='604140';
function abobada(F){
  // Duas curvas de volta ultrapassada convergem em ponta sobre a lâmpada.
  const linhas=[[2.51,5.157],[2.72,5.722],[2.737,6.262],[2.562,6.824],
    [2.223,7.306],[1.703,7.686],[1.118,7.985],[.539,8.317],[0,8.74]];
  const cores=[barro,calcario,azul,calcario,barro,calcario,azul,calcario];
  for(const d of L){
    const p=(i,r)=>[d*linhas[i][0]*r,5.157+(linhas[i][1]-5.157)*r];
    for(let i=0;i<8;i++){
      const fiada=(k,r1,r2,z,e,gap)=>{
        const pontos=[p(i,r1),p(i,r2),p(i+1,r2),p(i+1,r1)];
        const cx=pontos.reduce((s,v)=>s+v[0],0)*.25,cy=pontos.reduce((s,v)=>s+v[1],0)*.25;
        F.em(0,0,z).cor(k).chapa(pontos.map(([x,y])=>[x+(cx-x)*gap,y+(cy-y)*gap]),e).sai();
      };
      fiada('92503a',.979,1.323,-.628,3.493,.001);
      fiada(ouro,.974,1.031,1.046,.48,.012);
      fiada(cores[i],1.028,1.208,1.144,.442,.029);
      fiada(turquesa,1.212,1.258,1.14,.268,.023);
      fiada(calcario,1.262,1.336,1.087,.714,.017);
      const a=p(i,1.115),b=p(i+1,1.115);
      F.em((a[0]+b[0])/2,(a[1]+b[1])/2,1.352,0,0,PI/4).cor(i%2?adobe:ouro).caixa(.217,.217,.094,0).sai();
    }
    const x=d*2.941;
    talha(F,adobe,x,2.487,-.408,.905,5.3,2.75,.087);
    F.em(x,0,1.065).cor(calcario).lofa([[-.157,.621],[.675,.605],[1.106,.433],[4.558,.379],[4.788,.518],[5.108,.532]],10).sai();
    for(const [h,w,y,c] of [[.54,1.252,.181,arenito],[.15,1.138,.517,latao],[.368,1.011,.726,azul],
      [.149,.923,1.046,latao],[.115,.901,4.417,latao],[.343,1.057,4.627,azul],[.394,1.323,4.961,calcario]]){
      talha(F,c,x,y,1.041,w,h,w*.811,.056);
    }
    for(let j=0;j<3;j++)diamante(F,x,2.433+.354*j,1.416,j===1?.312:.155);
  }
  F.em(0,9.134,1.461).cor(latao).chapa([[-.576,.539],[-.313,-.349],[0,-.728],[.313,-.349],[.576,.539]],.354,.07).sai();
  losangoDoFecho(F);
}
function losangoDoFecho(F){
  F.em(0,9.111,1.673,0,0,PI/4).cor(azul).caixa(.593,.593,.143,.031).sai();
  diamante(F,0,9.111,1.767,.279);
}
function ameias(F,x,y,z,w,n){
  talha(F,adobe,x,y-.421,z,w-.388,.483,3.766,.106);
  bloco(F,azul,x,y-.103,z,w-.156,.199,3.919);
  talha(F,calcario,x,y+.109,z,w,.266,4.021,.063);
  const t=w/n;
  for(let j=0;j<n;j++){
    const a=x+t*(j+.5)-w/2;
    F.em(a,y+.158,z+1.413);
    F.cor(arenito).chapa([[-.391,.032],[-.391,.548],[-.223,.553],[-.223,.742],[.223,.742],[.223,.553],[.391,.548],[.391,.032]],.793,.031);
    F.sai();
    F.em(a,y-.292,z+1.943,0,0,PI/4).cor(ouro).caixa(.212,.212,.142,0).sai();
  }
}
function estante(F,x,z,w,andares,cols,ID){
  const tons=['b75933','e8a763','a34b2f','f6bb76','be784a','de784f','ab663e','c4572f'];
  const c=.931,topo=c*andares+.323,t=w/cols;
  F.em(x,0,z);
  bloco(F,'3b2930',0,topo*.5,-.627,w+.082,topo+.364,.433);
  for(const d of L){
    talha(F,arenito,d*(w*.5+.025),topo*.5,-.117,.219,topo+.301,1.194,.056);
  }
  for(let j=0;j<=andares;j++){
    const h=.334+j*c;
    bloco(F,mineral,0,h,-.099,w+.264,.22,1.146);
    bloco(F,j===andares?calcario:adobe,0,h-.019,.463,w+.299,.166,.182);
    if(j===andares)break;
    for(let i=0;i<cols;i++){
      const k=ID*23+j*19+i*7,hb=h+.106,a=(i+.5)*t-w*.5;
      if((k*5+7)%17===0)continue;
      if((k+3)%6===0){
        const r=Math.min(t*.419,.174);
        for(let ii=0;ii<2;ii++){
          const yy=hb+r-.02+ii*r*1.895;
          F.em(a,yy,.034+ii*.055,PI/2);
          F.cor(ii?turquesa:'c87d49').lofa([[-.378,r],[.355,r]],7,{t1:0});
          F.cor(ouro).lofa([[.355,r],[.414,r*.613]],7,{t0:0,t1:0});
          F.cor(tronco).lofa([[.374,r*.618],[.414,r*.613]],7,{t0:0,t1:1}).sai();
        }
      }else{
        const cor=tons[k%8],altura=.44+.242*(.5+.5*sin(k*2.134));
        const inclinacao=(k%5===0?.157:.035*cos(k*.714));
        F.em(a,hb-.018,.138+.042*cos(k),-.071,.019,inclinacao);
        bloco(F,cor,0,altura*.5,.003,t*.862,altura,.473);
        if(k%3){
          const risco=(x,y,w,c)=>{
            F.cor(c).quad([x-w,y-.03,.238],[x+w,y-.03,.247],[x+w,y+.03,.247],[x-w,y+.03,.238]);
          };
          risco(0,altura*.644,t*.288,k%2?tronco:marfim);
          if(k%4===1)risco(-.036,altura*.418,t*.163,tronco);
        }else{
          F.em(0,altura*.554,.245).cor(k%2?turquesa:latao).quad([0,-.112,0],[.112,0,0],[0,.112,0],[-.112,0,-.007]);F.sai();
        }
        F.sai();
      }
    }
  }
  F.sai();
}
function lampadaDoIndice(F){
  // A cúpula meio soterrada sob a lâmpada é o sinal da Curadoria.
  F.em(0,5.972,-1.099);
  eixo(F,tronco,0,.359,-.412,1.031,.883,12);
  eixo(F,azul,0,.108,0,1.261,.348,16);
  aro(F,latao,.179,1.111,1.191,.211,16);
  F.em(0,.051,.157).cor(turquesa).lofa([[0,.98,.54],[.205,.942,.511],[.519,.715,.472],[.653,.448,.379],[.81,.101,.084]],10).sai();
  for(let j=0;j<3;j++)talha(F,j===1?arenito:calcario,.116*sin(j*4),-.089-j*.19,.372,2.18-.257*j,.218,.533,.04);
  F.sai();
  F.em(0,6.864,.659);
  pau(F,latao,[0,1.989,0],[0,1.199,0],.062,7);
  F.cor(ferro,.18).lofa([[-.258,.077],[.071,.433],[.189,.313]],8);
  F.cor('ffd37b',0,1.89).lofa([[.092,.264],[.72,.382],[.921,.362]],8);
  F.cor(latao,.31).lofa([[.842,.368],[.923,.489],[1.271,.138]],8);
  for(let i=0;i<6;i++)pau(F,ferro,[.265*sin(i*T/6),.073,.265*cos(i*T/6)],[.414*sin(i*T/6),.981,.414*cos(i*T/6)],.027,5);
  F.sai();
}
function mesaDeCopia(F){
  F.em(.381,0,1.875,0,-.11);
  for(const d of L){
    for(const h of L)bloco(F,tronco,d*1.242,.634,h*.473,.153,1.531,.153);
    bloco(F,cedro,d*1.247,.175,0,.286,.223,1.32);
    barra(F,tora,[d*1.237,.741,.467],[d*.766,1.383,.414],.091,.119);
  }
  talha(F,tora,0,1.382,0,3.283,.236,1.553,.049);
  bloco(F,latao,0,1.392,.773,3.146,.054,.042);
  bloco(F,azul,0,.962,.741,1.271,.721,.084);
  for(const j of L){
    bloco(F,ouro,j*.543,.917,.792,.073,.638,.029);
    F.em(j*.684,1.561,0,0,0,PI/2);
    F.cor('f0c37e').lofa([[-.142,.129],[.142,.125]],9);
    F.sai();
  }
  diamante(F,0,.936,.775,.374);
  F.em(.021,1.581,.021,0,.143);
  bloco(F,marfim,0,-.043,0,1.703,.064,.889);
  for(const d of L)eixo(F,calcario,d*.859,.043,0,.147,1.019,10);
  for(let i=0;i<5;i++){
    const w=.33+.75*(.5+cos(i*4.13)*.5);
    bloco(F,tora,-.5+w*.5,.002,.146*i-.333,w,.035,.042);
  }
  F.sai();
  F.em(1.274,1.482,-.223);
  F.cor(turquesa).lofa([[-.042,.149],[.214,.233],[.313,.144],[.386,.162]],9);
  pau(F,ouro,[0,.296,0],[.211,.904,.273],.034,5);
  pau(F,cedro,[.031,.299,.035],[-.121,.787,.089],.047,5);
  F.sai();
  F.sai();
}
function escadote(F){
  F.em(-4.731,.033,2.683,-.381,.042,-.051);
  for(const d of L){
    bloco(F,tronco,d*.499,2.778,0,.169,5.921,.169);
    bloco(F,ouro,d*.499,5.65,0,.207,.281,.21);
    bloco(F,latao,d*.499,.165,0,.207,.377,.21);
  }
  for(let i=0;i<11;i++){
    bloco(F,i%2?cedro:tora,0,.472+i*.478,.017,1.042,.125,.171);
  }
  F.sai();
}
function dunaDoIndice(F){
  // Cortes pelo talude. A crista segue os nichos do índice para a direita.
  const secoes=[[.443,.121,.334,1.236],[1.244,.334,.284,1.924],[2.234,.393,.817,2.268],
    [3.611,.851,.792,2.628],[4.281,1.528,.574,2.971],[4.837,1.956,.328,3.254],
    [5.447,2.179,.434,3.299],[6.074,2.211,.754,3.153],[6.462,1.98,1.166,2.967],
    [6.841,1.396,1.111,2.669],[7.023,.675,.611,1.937]];
  F.cor('edb060').pele(secoes.map(([x,h,z,b])=>[
    [x,-.174,b],[x,.019*h,b-.056],[x,.218*h,b*.747+z*.253],[x,.677*h,b*.348+z*.652],
    [x,.912*h,b*.151+z*.849],[x,h,z],[x,.976*h,z-.269],[x,.684*h,z-1.079],[x,-.142,z-1.128]
  ].reverse()));
  F.em(4.014,.618,1.962,-.39,-.104,-.436);
  talha(F,barro,0,0,0,.598,.971,.255,.041);
  bloco(F,marfim,0,.233,.122,.375,.061,.049);
  bloco(F,marfim,-.072,.074,.124,.231,.058,.047);
  F.sai();
}
function arquivo(F){
  // Fundo e retornos das três alas entalhadas. Duas pilastras amarram o tardoz.
  talha(F,'bd734c',0,4.841,-2.542,6.998,10.074,1.461,.148);
  bloco(F,mineral,0,6.977,-1.934,5.713,3.965,.741);
  for(const d of L){
    talha(F,adobe,d*5.109,4.257,-2.375,3.409,8.879,1.566,.141);
    talha(F,arenito,d*6.554,4.265,-.81,.716,8.918,3.886,.136);
    talha(F,adobe,d*3.864,4.466,-.722,.862,9.323,3.477,.09);
    for(const y of [.51,4.606,8.261]){
      talha(F,calcario,d*6.553,y,-.808,1.012,.314,4.288,.065);
      bloco(F,latao,d*6.545,y+.227,-.768,.814,.149,4.191);
    }
    talha(F,arenito,d*4.847,4.151,-3.041,.887,8.612,.603);
    talha(F,azul,d*4.847,6.519,-3.287,.676,3.228,.192);
    for(const y of [5.408,6.519,7.63])F.em(d*4.847,y,-3.313,0,0,PI/4).cor(latao).caixa(.325,.325,.162,0).sai();
    ameias(F,d*5.439,8.781,-.983,3.327,3);
    estante(F,d*5.22,.031,1.939,8,4,d<0?2:3);
  }
  talha(F,arenito,0,9.232,-.832,7.159,1.627,3.638,.123);
  ameias(F,0,10.276,-.908,7.833,7);
  estante(F,0,-1.239,4.89,5,10,5);
  abobada(F);
  lampadaDoIndice(F);
  escadote(F);mesaDeCopia(F);dunaDoIndice(F);
}

// Criaturas Muito Raras, Lindwurm de Casca de Pedra.
// O casco se abre em placas de basalto com lascas cor de sílex.
// Cabeça no eixo +X, caninos de mineral, narinas largas para o pó.
const basalto='3c3643',riolito='594751',ardosia='766069',silex='ac8170',
  veio='e4b378',cerne='302938',negro='211926',amarelo='ffaf37';
function crista(F,c,P,R,n=7){
  F.cor(c,.075).curva(P,R,n);
}
function lasca(F,c,x,y,z,h,w,e,a,d=1){
  // As pontas desiguais dão à borda o desenho de um bloco fraturado.
  F.em(x,y,z,0,0,a);
  F.cor(c).chapa([[-.64*w*d,.37*h],[-.17*w*d,.469*h],[.472*w*d,.208*h],
    [.413*w*d,-.284*h],[.061*w*d,-.51*h],[-.464*w*d,-.332*h]],e,.18);
  F.sai();
}
function anelDoCorpo(F,x,z,w,h,r,t){
  F.em(x,0,z,0,t);
  const P=[],R=[];
  for(let i=0;i<=9;i++){
    const a=i*PI/9;
    P.push([w*cos(a),-.051+h*sin(a),.08*sin(2*a)]);
    R.push(r*(1+.127*sin(a*2-.15)));
  }
  // Os extremos entram no leito quase na vertical.
  P[1][0]=w;P[8][0]=-w;
  F.cor(basalto).curva(P,R,9);
  for(let i=1;i<9;i++){
    const [x,y,z]=P[i],a=PI*i/9;
    F.em(x,y,z,0,0,a-PI/2);
    F.em(0,r*.534,0,0,.21+i*.031,.117);
    F.cor(i%2?ardosia:riolito).lofa([[-r*.458,r*.729,r*.85],[r*.26,r*.755,r*.902],[r*.731,r*.506,r*.703,-.098]],6,{e:3}).sai();
    if(i>1&&i<8)crista(F,i%2?ardosia:silex,[[-.06,r*.764,.019],[-.148,r*1.39,.051],[-.302,r*1.68,-.046]],[r*.429,r*.281,.028],5);
    for(const d of L){
      lasca(F,i%2?ardosia:riolito,-.017,.09,d*.793*r,h*.346,r*1.22,r*.576,-.129);
      lasca(F,i%2?silex:ardosia,-.008,.082-r*.632,d*.644*r,r*.692,r*.949,r*.561,-.178);
    }
    F.sai();
  }
  F.sai();
}
function gorja(F){
  F.em(-2.162,0,-.136);
  const pescoco=[[-.179,1.338,1.181,.257],[.488,1.446,1.335,.205],[1.291,1.352,1.226,-.072],
    [2.092,1.332,1.201,-.376],[2.768,1.193,1.021,-.209],[3.413,1.106,.951,.198],[3.829,.874,.833,.693]];
  F.cor(cerne).lofa(pescoco,11,{e:2.42});
  for(let j=0;j<5;j++){
    const [y,r,w,x]=pescoco[j+1];
    F.em(x+r*.747,y-.144,.054,0,0,j<3?.209:-.579);
    F.cor(j%2?silex:'966e61').lofa([[-.44,.263,w*.618],[-.317,.554,w*.738],[.126,.592,w*.632],[.344,.421,w*.586]],7,{e:3}).sai();
    for(const d of L){
      lasca(F,j%2?riolito:ardosia,x-.532,y+.104,d*w*.737,1.084,1.073,.606,.063-j*.072);
      lasca(F,j%2?ardosia:riolito,x+.118,y-.057,d*w*.929,.993,1.344,.559,.273-j*.095);
      lasca(F,j%2?riolito:ardosia,x+.796,y-.2,d*w*.737,.788,.786,.456,.26);
    }
    crista(F,j%2?ardosia:riolito,[[x-r*.667,y-.183,0],[x-r*1.144,y+.082,0],[x-r*1.473,y+.486,-.039]],[.484,.36,.047]);
  }
  F.sai();
}
function chifre(F,d){
  const p=(x,y,z)=>[x,y,z*d];
  const a=[p(-.422,.716,.608),p(-1.136,1.157,.904),p(-1.554,1.753,1.059),p(-2.091,2.081,1.151),p(-2.396,2.519,1.078)];
  crista(F,'885f55',a,[.486,.413,.296,.155,.029],8);
  crista(F,veio,[p(-1.354,1.451,.976),a[2],a[3],p(-2.438,2.584,1.047)],[.399,.327,.19,.024]);
  crista(F,silex,[p(-.485,.736,.634),a[1],p(-1.251,1.287,.92)],[.571,.504,.431]);
  crista(F,riolito,[p(-1.083,1.099,.895),p(-1.193,1.214,.93)],[.56,.501],8);
  crista(F,ardosia,[p(-.593,.319,.904),p(-1.371,.571,1.197),p(-2.199,1.073,1.304)],[.431,.303,.042]);
  crista(F,silex,[p(-1.598,.718,1.241),p(-2.246,1.122,1.31)],[.23,.033]);
}
function olho(F,d){
  F.em(.525,.409,1.008*d,0,.267*d);
  const perfil=(c,z,P,e,b,l=0)=>F.em(0,0,z*d).cor(c,0,l).chapa(P,e,b).sai();
  perfil(negro,0,[[-.796,.293],[-.521,-.248],[-.112,-.442],[.478,-.211],[.616,.004],[.053,.493]],.396,.161);
  perfil(amarelo,.179,[[-.515,.171],[-.312,-.161],[.008,-.252],[.452,-.137],[.144,.097],[-.169,.195]],.147,.104,1.341);
  perfil('fff07d',.241,[[-.307,.071],[-.16,-.113],[.054,-.173],[.363,-.118],[-.011,.058]],.076,.044,.87);
  perfil(negro,.271,[[.019,.124],[-.037,-.047],[.022,-.205],[.116,-.041]],.088,.03);
  perfil(ardosia,.178,[[-1.022,.712],[-.531,.228],[.156,.081],[.661,-.171],[.451,.265],[-.411,.734]],.338,.207);
  perfil(silex,.292,[[-.935,.738],[-.392,.486],[.417,.235],[-.213,.749],[-.88,.819]],.198,.141);
  perfil('dfa979',.189,[[-.733,.13],[-.351,-.387],[-.104,-.422],[-.472,-.031]],.142,.037);
  F.sai();
}
function maxilar(F,d){
  const q=(x,y,z)=>[x,y,z*d];
  F.em(.324,-.026,.771*d);
  F.cor(riolito).chapa([[-1.854,.201],[-1.332,-.329],[-.62,-.81],[.089,-.659],[.727,-.067],[-.225,.128],[-.843,.462]],.452,.168);
  F.sai();
  lasca(F,ardosia,-.442,-.056,1.079*d,.938,1.071,.472,.357);
  lasca(F,riolito,-1.039,.097,.948*d,.748,1.213,.484,.352);
  lasca(F,ardosia,-.661,-.589,.844*d,.706,.901,.469,.481);
  crista(F,silex,[q(-.451,-.437,.989),q(-.963,-.814,1.17),q(-1.494,-.861,1.394)],[.206,.153,.022],6);
  for(let j=0;j<4;j++){
    const x=1.089+.424*j;
    crista(F,marfim,[q(x,-.121,.704-.046*j),q(x-.066,-.485-.092*(j%2),.668-.045*j)],[.109+.027*(j%2),.018],5);
    if(j<3)crista(F,veio,[q(x+.119,-.648,.734-.052*j),q(x+.186,-.384,.741-.057*j)],[.105,.017],5);
  }
  // Narina oblíqua recortada e pequena presa nasal.
  F.em(2.432,.238,d*.543,0,.457*d,.113);
  eixo(F,silex,0,0,0,.271,.239,7);
  eixo(F,negro,.037,.024,d*.114,.158,.123,7);
  F.sai();
  crista(F,veio,[q(2.189,.352,.32),q(2.262,.826,.311)],[.19,.022],6);
}
function cranio(F){
  // Seções do crânio no sentido do focinho. Y e Z são alturas e larguras.
  function forma(c,P){
    F.em(0,0,0,0,0,-PI/2).cor(c).lofa(P.map(([x,y,h,w])=>[x,h,w,-y]),10,{e:3.3}).sai();
  }
  forma(riolito,[[-1.327,.162,.544,.604],[-.512,.237,.994,1.046],[.194,.194,1.023,1.118],[.881,.199,.704,.981],[1.374,.142,.448,.739]]);
  forma(basalto,[[.189,-.326,.306,.879],[1.394,-.367,.268,.742],[2.243,-.431,.222,.659],[2.703,-.421,.168,.492]]);
  forma(ardosia,[[.591,.253,.531,.858],[1.363,.174,.389,.829],[1.98,.07,.339,.721],[2.499,.121,.384,.679],[2.862,.073,.303,.513]]);
  forma(riolito,[[-.466,-.394,.324,.628],[.438,-.467,.38,.847],[1.138,-.664,.261,.757],[2.427,-.671,.219,.617],[2.712,-.591,.119,.377]]);
  forma(silex,[[.238,-.661,.191,.725],[.974,-.809,.194,.742],[1.927,-.884,.139,.607],[2.578,-.762,.137,.478]]);
  for(let j=0;j<4;j++){
    F.em(-.614+j*.617,1.141-j*.193,0,0,.071*cos(j),-.227);
    F.cor(j%2?ardosia:silex).lofa([[-.347,.477,.649],[.055,.553,.709],[.249,.287,.463]],6,{e:3}).sai();
  }
  for(const d of L){chifre(F,d);maxilar(F,d);olho(F,d);}
  crista(F,silex,[[-.497,.931,0],[-.893,1.693,0],[-1.369,2.086,.01]],[.361,.198,.028]);
}
function cavaleteDePassagem(F){
  F.em(4.184,0,.317,0,-.568);
  for(const d of L){
    for(const s of L){
      const a=[d*.811,.109,s*1.307],b=[d*.702,4.674,-s*.036];
      barra(F,tronco,a,b,.247,.289);
      talha(F,ferro,a[0],.243,a[2],.412,.856,.437,.053);
      bloco(F,latao,a[0],.431,a[2],.464,.143,.478);
    }
    bloco(F,cedro,d*.76,1.044,0,.293,.256,2.412);
    pinoDaEstaca(F,d);
  }
  talha(F,tora,0,4.539,0,2.653,.304,.404,.052);
  for(const d of L){
    bloco(F,latao,d*1.094,4.531,0,.137,.358,.456);
    pau(F,corda,[d*.679,4.612,.115],[d*.51,3.518,.484],.076,6);
    barra(F,cedro,[d*.863,1.254,-.938],[-d*.776,2.982,-.467],.147,.174);
  }
  F.em(0,2.706,.441,-.204);
  F.cor(rubi).chapa([[-.651,1.534],[-.651,-1.156],[0,-1.641],[.651,-1.156],[.651,1.534]],.138);
  selo(F,0,.243,.136,1.106);
  diamante(F,0,-1.074,.069,.338);
  F.sai();
  F.em(0,4.61,0);
  F.cor(ferro).lofa([[-.16,.224],[.249,.311],[.414,.179]],8);
  F.cor(ouro,.311).lofa([[.364,.098],[.659,.174],[.984,.022]],6);
  F.sai().sai();
}
function pinoDaEstaca(F,d){
  for(const z of L)eixo(F,latao,d*.76,1.044,z*1.179,.096,.203,6);
}
function lindwurm(F,p){
  anelDoCorpo(F,-3.863,-.926,1.189,1.834,.719,.561);
  anelDoCorpo(F,-3.084,1.117,1.672,1.083,.754,-.297);
  gorja(F);
  F.em(-1.29,3.697,.018,0,-.31,-.087);
  cranio(F);F.sai();
  p.focinho=[1.299,3.603,1.258];
  cavaleteDePassagem(F);
}
const obras={canhao,ancoras,arquivo,lindwurm};
B.MARCOS.qasr=function(cen,F,p){if(obras[p.k])obras[p.k](F,p);};
B.MARCOS.x11=B.MARCOS.qasr;
})(BT);
