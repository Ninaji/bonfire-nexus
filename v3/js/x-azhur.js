// Nehrasa • O segundo barco. Proposta visual sobre o atlas do Bonfire.
// Nehrasa / Equipamento e etiqueta, Poço dos Sete Selos, Criaturas Incomuns.
// As duas barcas usam o mesmo molde. A luz, a espuma e o reflexo são da cena.
(function(B){
'use strict';
const {PI,sin,cos}=Math, volta=2*PI, D=[-1,1];
const alcatrao='322537', cerne='72372e', cobre='b2643d', mel='db9558', bronze='a85b36',
  ouro='edb456', sol='ffdb87', linho='fff0bd', anil='163753', azul='1a6a80', agua='33bbb0',
  laca='a83232', ferro='283246', corda='e2ad6f';
const curva=(F,c,P,r,n=6,m=0,l=0)=>F.cor(c,m,l).curva(P,r,n);
const caixa=(F,c,x,y,z,a,b,d,e=.044,m=0)=>F.em(x,y,z).cor(c,m).caixa(a,b,d,e).sai();
const faixa=(cores)=>({cores:j=>[cores[j]]});
const pingente=(F,c,x,y,z,r,h,e,br=0)=>F.em(x,y,z).cor(c,.28,br)
  .chapa([[0,h],[-r,0],[0,-h],[r,0]],e,.18).sai();
const polar=(a,r,y)=>[r*sin(a),y,r*cos(a)];

// Forro contínuo até a amurada. O casco desce por fora da linha d'água,
// faz a volta pelo verdugo de latão e volta por dentro ao fundo de tábuas.
function casco(F,estacoes,fiadas,piso){
  const lado=estacoes.concat(estacoes.slice().reverse().map(([x,z,h])=>[x,-z,h]));
  const aneis=fiadas.map(([y,xr,zr,f])=>lado.map(([x,z,h])=>[x*xr,y+f*h,z*zr]));
  F.pele(aneis,{t0:0,t1:0,cores:(j,i)=>[fiadas[j][4],fiadas[j][5]||0]});
  const n=estacoes.length;
  for(const [j,t] of [[0,-1],[aneis.length-1,1]]){
    const R=aneis[j];
    for(let i=0;i<n-1;i++){
      const p=[R[i],R[i+1],R[R.length-2-i],R[R.length-1-i]];
      F.cor(t===1?piso[i%piso.length]:alcatrao).quad(...(t===1?p:p.reverse()));
    }
  }
}

// Lanterna de capuz com três janelas âmbar entre as nervuras.
// A boca do capuz cobre o vidro para manter a luz baixa na névoa.
function lanterna(F){
  F.lofa([[-.83,.17],[-.69,.33],[-.62,.47],[-.52,.47],[-.46,.38]],8,
    faixa([ferro,bronze,ouro,anil]));
  F.cor('ffd170',.02,1.65).lofa([[-.51,.345],[-.22,.412],[.34,.38],[.48,.31]],8);
  for(let i=0;i<4;i++){
    const a=(i+.24)*PI/2;
    curva(F,anil,[polar(a,.32,-.55),polar(a,.411,-.23),polar(a,.374,.44)],.055,5,.24);
  }
  F.lofa([[.29,.41],[.33,.585],[.425,.585],[.52,.41],[.71,.31],[.81,.13],[.93,.088]],8,
    faixa([cerne,ouro,anil,azul,ferro,ouro]));
}

function bateira(F,p){
  casco(F,[[-5.5,.27,.99],[-4.62,.87,.43],[-3.6,1.24,.18],[-2.45,1.48,.051],[-.8,1.57,0],
    [.92,1.55,.018],[2.52,1.45,.094],[3.74,1.14,.29],[4.87,.64,.73],[5.64,.14,1.53]],
    [[-1.13,.65,.26,.09,alcatrao],[-.86,.77,.59,.25,cerne],[-.42,.871,.789,.41,'884233'],
     [.11,.924,.917,.615,laca],[.23,.94,.948,.68,cobre],[.49,.958,.98,.78,cerne],
     [.56,.965,.992,.80,'a45737'],[.81,.98,1,.872,sol,.23],[.89,.983,1.005,.896,azul],
     [1.18,.991,1.015,.96,anil],[1.275,.995,1.035,.972,ouro,.28],[1.39,1,1.035,1,mel],
     [1.414,.96,.857,1,cerne],[1.29,.952,.832,.94,'9a5135'],[.42,.846,.76,0]],
     ['b96742','d28449','b86e42']);
  // Sobrequilha e as duas rodas. A proa curva acolhe a lamparina.
  curva(F,cerne,[[-5.66,2.44,0],[-5.12,.84,0],[-4.24,-.49,0],[-3.46,-1.04,0],
    [3.56,-1.054,0],[4.71,-.14,0],[5.49,1.18,0],[5.79,2.69,0],[5.57,3.28,0],[5.13,3.56,0]],
    [.25,.24,.17,.155,.155,.18,.241,.274,.266,.19],7);
  curva(F,ouro,[[4.79,-.06,0],[5.59,1.1,0],[5.989,2.7,0],[5.724,3.406,0],[5.124,3.72,0]],
    [.113,.149,.158,.14,.099],6,.4);
  curva(F,azul,[[-5.35,1.51,0],[-5.67,2.36,0],[-5.7,2.83,0],[-5.39,3.23,0]],
    [.28,.306,.29,.078],6);
  F.em(-5.68,2.65,0).cor(ouro,.36).lofa([[-.11,.343],[.1,.325]],7).sai();
  curva(F,anil,[[4.28,1.59,0],[4.68,2.66,0],[5.12,3.49,0],[5.12,3.97,0]], [.24,.16,.21,.15],8);
  p.luz=[5.12,4.37,0];
  F.em(...p.luz);lanterna(F);F.sai();

  // Três vãos de cada lado da borda recebem o código luminoso do piloto.
  for(const d of D){
    for(const [x,l,z,az,y] of [[-3.48,.71,1.28,-.216,1.188],[-.67,.95,1.582,0,1.02],[2.45,.79,1.473,.138,1.111]]){
      F.em(x,y,d*z,0,d>0?az:PI-az);
      pingente(F,ouro,0,0,0,l*.48,.174,.132);
      pingente(F,agua,0,0,.066,l*.226,.098,.068,.27);F.sai();
    }
    for(const [x,y,z,a] of [[-4.23,1.43,1.03,-.348],[3.56,1.356,1.22,.255]]){
      F.em(x,y,d*z,0,d>0?a:PI-a);
      pingente(F,anil,0,0,0,.485,.352,.155);
      pingente(F,ouro,0,.006,.063,.332,.267,.148);
      pingente(F,'0f5867',0,.01,.142,.21,.193,.093);
      pingente(F,linho,0,.023,.189,.083,.116,.052,.34);F.sai();
    }
    for(const [x,y,z] of [[-2.396,1.43,1.51],[1.9,1.45,1.515]]){
      curva(F,bronze,[[x-.19,y+.009,d*1.018],[x,y+.025,z*d],[x,y-.116,(z+.082)*d],
         [x+.039,y-.805,(z+.018)*d],[x+.111,y-1.12,(z-.134)*d]],.087,6,.23);
      curva(F,ouro,[[x,y-.273,(z+.047)*d],[x+.01,y-.273,(z+.19)*d]],.093,7,.34);
    }
  }
  for(const [x,w] of [[-3.35,2.47],[3.19,2.412]]){
    banco(F,x,w);
  }
  // Gole d'água do barqueiro. A ânfora viaja tampada no banco de popa.
  F.em(-3.43,1.25,-.13);
  F.lofa([[-.14,.225],[.14,.306],[.58,.517],[.69,.504],[.89,.253],[1.072,.193],[1.147,.257],[1.23,.257]],
    9,faixa([azul,agua,linho,agua,anil,azul,ouro]));
  F.cor(cerne).lofa([[1.174,.176],[1.349,.192]],7);
  for(const d of D)curva(F,ouro,[[0,.96,.136*d],[0,1.038,.488*d],[0,.863,.58*d],[0,.62,.417*d]],.076,5);
  F.sai();
  // Cabo enrolado no outro banco.
  const P=[];
  for(let j=0;j<=42;j++){
    const a=j*.51,r=.159+j*.0089;
    P.push([3.1+r*.69*sin(a),1.266+j*.004,r*cos(a)]);
  }
  curva(F,corda,P,.073,5);
  curva(F,corda,[P.at(-1),[3.41,1.335,.79],[3.71,1.746,1.207],[3.77,1.514,1.304],[3.9,.856,1.083]],.067,5);
  hadir(F,p);
}
function banco(F,x,w){
  for(const d of D)apoio(F,x,d*.74);
  caixa(F,mel,x,1.139,0,.904,.185,w,.049);
}
function apoio(F,x,z){caixa(F,cerne,x,.752,z,.356,.772,.201,.025);}

// Hadir trabalha de pé, com a perna de vante travada e o punho de baixo puxando a pá.
function hadir(F,p){
  const pele='c47a4a', barba='302038', sombra='5b2c32', seda='d94339', mar='196a76';
  for(const [a,b,c] of [[[-1.458,.607,.39],[-1.16,1.397,.39],[-.806,2.138,.302]],
                        [[.36,.602,-.386],[.283,1.438,-.28],[-.448,2.135,-.203]]]){
    F.em(...a,0,1.25);
    F.cor(alcatrao).lofa([[-.237,.244,.351,0,.103],[-.1,.273,.45,0,.15],[.102,.244,.41,0,.125],[.215,.223,.263]],8,{e:3.8});
    F.sai();
    curva(F,sombra,[a,b],[.234,.199],7);
    curva(F,anil,[b.map((q,j)=>.333*a[j]+.667*q),b,c],[.25,.346,.411],7);
    curva(F,ouro,[a.map((q,j)=>q*.603+b[j]*.397),a.map((q,j)=>q*.49+b[j]*.51)],.253,7,.2);
  }
  F.em(-.661,0,.026,0,1.048);
  F.lofa([[1.739,.662,.455],[1.87,.683,.477],[2.354,.524,.376],[2.58,.538,.36],
    [3.313,.71,.469,0,.088],[3.51,.762,.412,0,.081],[3.678,.323,.293,0,.108]],8,
    {...faixa([ouro,mar,anil,linho,linho,'dfb172']),e:3});
  F.lofa([[2.199,.604,.451],[2.36,.599,.445],[2.58,.551,.419],[2.65,.559,.428]],
    8,{...faixa([seda,cerne,ouro]),e:2.8});
  pingente(F,ouro,0,2.447,.44,.269,.204,.131);
  pingente(F,agua,0,2.45,.5,.15,.108,.061);
  F.em(-.481,2.3,.304,0,-.8,.06);caixa(F,cerne,0,0,0,.42,.474,.267);
  caixa(F,cobre,0,.129,.06,.434,.224,.225);pingente(F,ouro,0,.078,.188,.064,.077,.064);F.sai();
  // Capa impermeável curta, levantada pelo vento. Deixa ver o gesto do cotovelo.
  F.lofa([[2.079,.586,.083,0,-1.279],[2.144,.614,.129,0,-1.206],
    [2.65,.727,.161,0,-.78],[3.336,.84,.228,0,-.345],[3.624,.668,.485,0,.068],
    [3.746,.436,.39,0,.09]],8,faixa([ouro,azul,azul,mar,anil]));
  F.cor(pele).lofa([[3.506,.278,.229,0,.109],[4.214,.32,.265,0,.19]],7);
  F.lofa([[3.48,.596,.465,0,.111],[3.594,.644,.556,0,.107],[3.757,.573,.474,0,.133],
    [3.889,.451,.376,0,.175]],9,faixa([laca,seda,'bb2b34']));
  F.em(0,4.308,.196,.044,-.101);
  F.cor(pele).lofa([[-.568,.288,.338,0,.022],[-.369,.487,.469],[.081,.562,.504],
    [.447,.541,.47],[.612,.342,.287]],9,{e:3.4});
  F.cor(barba).lofa([[-.697,.218,.189,0,.25],[-.486,.416,.351,0,.142],
    [-.287,.497,.498,0,.054],[-.168,.526,.45,0,.03]],9,{e:3.5});
  F.cor(barba).lofa([[-.158,.58,.373,0,-.171],[.531,.597,.506,0,-.05]],9);
  F.em(0,-.138,.485).cor('ab5a35').lofa([[-.072,.106,.136,0,.027],[.027,.101,.126],[.184,.058,.032,0,-.027]],5).sai();
  for(const d of D){
    F.em(.522*d,-.087,-.036).cor(pele).bola(.131,.176,.131,7,4).sai();
    F.em(.562*d,-.237,.017).cor(ouro,.31).bola(.067,.091,.063,6,4).sai();
    F.em(d*.238,.009,.474,0,d*.244);
    caixa(F,barba,0,0,0,.115,.165,.086,.016);
    F.em(-.029,.044,.038).cor(linho,0,.41).caixa(.047,.046,.047,0).sai();
    F.em(0,.164,-.012,0,0,d*.189).cor(barba).caixa(.299,.081,.107,.018).sai();
    F.sai();
    curva(F,barba,[[0,-.188,.515],[d*.205,-.225,.546],[d*.393,-.297,.373]], [.064,.109,.056],6);
    curva(F,'907064',[[d*.357,-.275,.372],[d*.252,-.543,.365]], [.066,.018],5);
  }
  // Aba de palha encerada, faixa de piloto e duas pontas de pano ao vento.
  F.em(0,.34,-.017,-.058,0,.042);
  F.lofa([[-.076,.626,.592],[.079,.689,.654],[.135,1.079,.976],[.22,1.111,.993],
    [.376,.709,.653],[.617,.684,.616],[.682,.644,.587],[.864,.519,.44],[.927,.382,.347]],
    13,faixa([anil,'8c4429',ouro,'e4a55d',azul,anil,mel,'ffde88']));
  pingente(F,ouro,0,.473,.622,.205,.182,.126);
  pingente(F,seda,0,.475,.691,.09,.115,.047);
  for(const d of D)pingente(F,linho,d*.276,.484,.556,.048,.067,.098,.28);
  F.sai();F.sai();F.sai();
  for(const d of D){
    curva(F,d>0?seda:laca,[[-.986,3.693+.041*d,-.19],[-1.604,3.723+.063*d,-.425],[-2.298,3.662+d*.133,-.624],
      [-2.867,3.801+d*.19,-.753],[-3.572-.247*d,3.699+d*.304,-.884]],
      [.119,.186,.17,.128,.023],5);
  }

  p.ponta=[-3.871,-.509,2.138];
  const topo=[2.176,5.28,.955],remo=t=>p.ponta.map((q,j)=>q+t*(topo[j]-q));
  curva(F,mel,[remo(.188),topo],.108,8);
  for(const t of [.184,.546,.767,.904,.975])curva(F,t===.904?anil:ouro,[remo(t),remo(t+.021)],.137,8,.24);
  curva(F,cerne,[remo(.969),remo(1.026)],[.146,.178],8);
  const secoes=[[0,.209,.105],[.035,.361,.121],[.057,.382,.119],[.163,.286,.113],[.225,.112,.079]];
  F.pele(secoes.map(([t,r,e])=>{
    const [x,y,z]=remo(t);
    return [[x,y,z+e],[x+.69*r,y-.722*r,z],[x,y,z-e],[x-.69*r,y+.722*r,z]];
  }),{...faixa([ouro,anil,azul,ouro])});

  for(const [a,b,t] of [[[-.302,3.42,-.481],[.721,3.717,.009],.822],
                         [[-.901,3.413,.567],[-1.067,2.643,1.041],.612]]){
    const c=remo(t),pos=f=>b.map((q,j)=>q+f*(c[j]-q));
    curva(F,linho,[a,b,pos(.124)],[.342,.265,.233],7);
    curva(F,mar,[pos(.012),pos(.254)],[.318,.263],7);
    curva(F,pele,[pos(.189),c],[.211,.143],8);
    curva(F,sombra,[pos(.529),pos(.789)],[.225,.202],7);
    curva(F,ouro,[pos(.735),pos(.836)],.217,7,.25);
    F.em(...c,0,0,.761).cor(pele).caixa(.429,.415,.448,.081).sai();
    F.em(c[0]+.11,c[1]+.12,c[2]+.171).cor(pele).bola(.148,.128,.111,6,4).sai();
  }
}


// A artilharia está sendo transportada. Os munhões repousam em cunhas
// travadas contra os sarrafos. As peias prendem o tubo à chata, sem rodas.
function chata(F,p){
  const i=p.carga||0,lona=['cf5538','167d89','eba43b'][i], tinta=[laca,azul,'b76724'][i];
  const x=[.38,.931,-.141][i],z=[.061,-.211,.173][i],inclinacao=[.101,.058,.137][i];
  casco(F,[[-7.19,1.74,.244],[-6.34,2.347,.082],[-4.86,2.609,.021],[-3.11,2.653,.01],
    [-1.01,2.653,0],[1.47,2.65,.02],[3.841,2.614,.067],[5.64,2.336,.153],[6.94,1.47,.495],[7.26,.499,.774]],
    [[-1.079,.877,.799,.076,alcatrao],[-.788,.927,.879,.163,cerne],[-.17,.972,.957,.371,cobre],
     [.204,.983,.983,.633,tinta],[.392,.986,.997,.721,cerne],[.719,.99,1,.764,ouro,.31],
     [.825,.993,1.008,.823,anil],[1.146,.995,1.012,.906,tinta],[1.189,.997,1.033,.909,mel],
     [1.329,1,1.033,1,sol,.17],[1.373,.972,.907,1,cerne],[1.048,.961,.888,0]],
     ['ab653f','b26c39','b45e36']);
  for(let j=-5;j<=5;j++){
    const d=4.605-.419*Math.max(0,Math.abs(j)-3);
    caixa(F,['c78045','e49755','c07142'][(j+5)%3],j*1.092,1.037,0,1.067,.157,d,.011);
  }
  for(const d of D){
    // Cintões de ferro, defensas de corda e cabeços de amarração.
    for(const [u,w,h] of [[-5.784,2.43,.079],[-3.731,2.643,.031],[-.025,2.653,.004],[3.444,2.632,.082],[5.472,2.354,.159]]){
      curva(F,ferro,[[u,1.301+h,(w-.49)*d],[u,1.408+h,(w-.109)*d],
        [u,1.338+h,(w+.1)*d],[u,.971+h,(w+.1)*d],[u,-.031,(w-.012)*d],[u-.128,-.577,(w-.347)*d]],
        [.165,.174,.157,.141,.125,.097],5,.23);
      for(const y of [.54,1.016])curva(F,ouro,[[u,y+h,(w+.085)*d],[u,y+h,(w+.235)*d]],.071,6,.39);
    }
    for(const x of [-6.24,5.847]){
      const s=x<0?1.759:1.632;
      F.em(x,1,s*d).lofa([[-.17,.242],[.214,.242],[.291,.196],[.75,.182],[.823,.276],[.939,.253]],
        7,faixa([cerne,bronze,ferro,ouro,cerne])).sai();
      for(let j=0;j<2;j++)F.em(x,1.453+.141*j,s*d).cor(corda).lofa([[-.067,.251],[.069,.25]],7).sai();
    }
    for(const a of [-1,1]){
      const u=a*2.232;
      F.em(u,1.004,2.679*d,0,d===1?0:PI);
      pingente(F,ouro,0,0,0,.711,.202,.103);
      for(let j=0;j<=i;j++)pingente(F,'fff1b9',(j-.5*i)*.225,.002,.052,.092,.123,.048,.11);
      F.sai();
    }
    curva(F,corda,[[-6.23,1.561,d*1.755],[-5.605,1.466,2.431*d],[-5.124,1.432,2.71*d],
      [-4.711,.98,2.737*d],[-4.18,.733,2.724*d],[-3.718,1.312,2.746*d]],.068,5);
  }
  // Socaria sob a lona, guardada na popa. A dobra da bainha segue o volume da carga.
  const caixaX=[-5.772,-5.37,-5.894][i], e=[.684,.901,.572][i],altura=[1.238,.979,1.429][i];
  F.em(caixaX,1.087,-z*.57,0,0,0,[e,altura,1]);
  caixa(F,cerne,0,.289,0,1.894,.66,2.922);
  const folhas=[[-.063,1.005],[.316,1.034],[.402,1.036],[.786,.981],[.947,.759],[1.01,.42]];
  F.em(0,.107,0).lofa(folhas.map(([h,w])=>[h+.089,w,1.521*w]),10,
    {...faixa([tinta,linho,lona,lona,lona]),e:4}).sai();
  for(const d of D){
    curva(F,corda,[[d*.508,.043,-1.563],[d*.489,.734,-1.651],[d*.477,1.003,-1.513],[d*.469,1.161,-1.267],
      [d*.442,1.214,-.391],[d*.457,1.22,.713],[d*.481,1.159,1.218],[d*.492,1.014,1.529],[d*.501,.63,1.656],[d*.521,-.039,1.588]],.072,5);
  }
  F.sai();

  F.em(x,0,z);
  for(const u of [-3.125,-1.156,.791,2.82]){
    caixa(F,cerne,u,1.181,0,.537,.283,3.941);
    for(const d of D)caixa(F,bronze,u,1.291,d*1.777,.302,.194,.267,.033,.25);
  }
  for(const d of D){
    caixa(F,cobre,-.268,1.436,d*.942,6.914,.374,.547);
    caixa(F,cerne,-.463,1.637,d*.954,5.52,.221,.593);
    F.em(0,0,d*1.107).cor(cobre).chapa([[-2.671,1.519],[2.376,1.519],[1.339,2.369],[.811,3.186],
      [-.576,3.191],[-1.058,2.492],[-2.188,2.211]],.392,.044).sai();
    F.em(-.27,1.838,d*1.321).cor(mel).caixa(4.214,.213,.182,.026).sai();
    for(const a of [-1,1]){
      F.em(a*1.817,1.369,1.398*d,0,0,0).cor('9d4e30').chapa([[-.7,0],[.59,0],[.578,.194],[-.183,.713],[-.681,.703]],.321,.075).sai();
      curva(F,ferro,[[a*1.82,1.666,1.43*d],[a*1.82,1.667,1.641*d]],.095,6,.31);
    }
    curva(F,ferro,[[.073,3.135,d*.732],[.073,3.135,d*1.511]],.388,10,.3);
    curva(F,ouro,[[.073,3.135,d*1.409],[.073,3.135,d*1.603]],.283,9,.41);
    curva(F,anil,[[.073,3.135,d*1.537],[.073,3.135,d*1.643]],.176,7,.26);
  }
  F.em(0,3.171,0,0,0,inclinacao);
  // Recorte da alma e do lábio do cano num só perfil de revolução.
  F.em(0,0,0,0,0,-PI/2);
  const perfil=[[-4.133,.165],[-4.071,.331],[-3.777,.38],[-3.571,.251],[-3.467,.655],
    [-3.026,1.015],[-2.908,1.122],[-2.669,1.122],[-2.589,1.016],[-1.198,.984],
    [-1.143,1.068],[-.981,1.063],[-.892,.967],[.87,.882],[.934,.941],[1.116,.939],
    [1.187,.863],[3.867,.734],[3.996,.863],[4.412,.943],[4.53,.924],[4.616,.828],
    [4.616,.563],[4.529,.51],[3.672,.502],[3.341,.421]];
  const perfilCor=[bronze,ferro,ouro,ferro,'536579',bronze,ouro,bronze,'405268',bronze,ouro,bronze,'485f74',
    bronze,ouro,bronze,'435566',bronze,'bf6d37',ouro,bronze,'ffca66','7c4738','201e2c','100f1b'];
  F.lofa(perfil,14,{cores:j=>[perfilCor[j],.32]});
  F.sai();
  for(const d of D){
    F.em(.028,.191,.911*d,0,d===1?0:PI);
    pingente(F,bronze,0,0,0,.721,.377,.156);
    pingente(F,ouro,0,0,.068,.59,.294,.129);
    pingente(F,azul,0,0,.139,.39,.174,.062);
    pingente(F,sol,0,0,.167,.132,.122,.048);F.sai();
  }
  // Duas peias cruzadas sobre cada terço. Amarradas ao pé das travessas.
  for(const u of [-2.01,2.287]){
    const r=u<0?1.029:.851;
    for(const d of D){
      const P=[];
      for(let j=0;j<=10;j++){
        const a=(j/10-.5)*PI,s=u+d*.79*sin(a),w=r+.057+(d>0?.053:0)-.049*(s-u);
        P.push([s,w*cos(a),w*sin(a)]);
      }
      for(const f of D){
        const xPino=(u<0?[-3.125,-1.156]:[.791,2.82])[d===f?1:0],yPino=1.315-3.171;
        const q=[xPino*cos(inclinacao)+yPino*sin(inclinacao),yPino*cos(inclinacao)-xPino*sin(inclinacao),f*1.777];
        if(f===-1)P.unshift(q);else P.push(q);
      }
      curva(F,d>0?corda:'b37d4b',P,.085,6);
    }
  }
  F.sai();F.sai();
}


// Poço dos Sete Selos. A talha cria um tribunal aberto, com uma tribuna
// mais alta no fundo e dois lugares baixos enquadrando a entrada em +Z.
const calcario='ffdfac', ocre='bf784a', areia='e6b275', capa='287e86',
  esmalte='15516a', fundo='16283f';
// Cada marca é uma incisão independente dentro do rebaixo do medalhão.
// Coordenadas no plano do selo. A origem de cada desenho é o centro do aro.
const talha=[
  [[[-.05,.64],[-.43,.114],[-.46,-.18],[-.21,-.442],[.149,-.5],[.427,-.335],[.463,.02],[.199,.18],[-.089,.052],[-.089,-.122]]],
  [[[-.65,-.128],[-.315,.196],[0,.299],[.363,.162],[.647,-.134]],
   [[-.525,-.245],[0,-.452],[.522,-.242]],[[0,.156],[0,-.227]],[[0,.487],[0,.669]]],
  [[[-.614,.412],[-.047,.14],[.62,.406]], [[-.562,.044],[0,-.202],[.55,.03]],[[0,-.195],[0,-.639]]],
  [[[0,.65],[-.27,.282],[-.251,.056],[0,-.195],[.246,.058],[.259,.279],[.005,.647]],
   [[-.599,.152],[-.559,-.192],[0,-.576],[.557,-.205],[.614,.154]]],
  [[[-.648,-.1],[-.423,.054],[-.167,-.159],[.164,.125],[.473,-.063],[.635,.085]],
   [[-.407,.322],[0,.586],[.442,.336]], [[-.344,-.392],[.346,-.368]]],
  [[[-.322,.509],[-.518,.153],[-.418,-.234],[-.13,-.444],[.203,-.436],[.509,-.137],[.18,-.089],[-.081,.146],[-.098,.418]],
   [[.283,.316],[.54,.314]],[[.408,.455],[.408,.17]]],
  [[[-.548,-.499],[-.498,.085],[-.244,.454],[.222,.454],[.504,.085],[.552,-.49]],
   [[0,-.527],[0,.137]],[[-.184,-.129],[.194,-.123]]]
];
function selo(F,i){
  F.lofa([[-.304,.825],[-.184,1.063],[-.01,1.117],[.071,1.103],[.118,.993],
    [.206,.956],[.22,.847],[.126,.779],[.041,.743]],14,
    {cores:(j,k)=>[[ocre,calcario,bronze,ouro,esmalte,k%3?areia:calcario,bronze,fundo][j],.19]});
  F.cor('244359').lofa([[.016,.766],[.062,.772]],14);
  F.em(0,.059,0,0,0,0,[1,.62,1]);
  for(const r of talha[i])curva(F,'f4cc7f',r.map(([x,z])=>[x,0,z]),.082,6,.23,.19);
  F.sai();
  for(const j of D)F.em(0,.191,j*.895,-PI/2).cor(agua,.18,.28).chapa([[0,.142],[.081,.011],[0,-.12],[-.087,0]],.125,.24).sai();
}

function tribunal(F,p){
  // O perfil contorna o vão e fecha no subsolo, preservando a abertura.
  const borda=[[7.32,-.184],[7.312,.119],[7.164,.241],[6.72,.257],
    [6.611,.392],[6.371,.456],[6.229,.573],[6.092,.613],
    [3.82,.654],[3.736,.822],[3.637,.958],[3.62,1.092],[3.589,1.178],
    [3.227,1.188],[3.126,1.114],[3.112,.992],[3.032,.902],[3.046,.367],[3.035,-.178],[7.32,-.184]];
  const cores=[ocre,areia,calcario,ocre,esmalte,ouro,azul,areia,ocre,areia,esmalte,ouro,calcario,areia,bronze,capa,fundo,'101c32',ocre];
  F.giro(borda,42,{t0:0,t1:0,cores:(j,k)=>[(j===2||j===12)&&k%3===0?areia:cores[j],j===5||j===11?.29:0]});
  p.lamina=[0,.237,0,3.01];
  F.cor('0b1c33').lofa([[-.132,3.129],[.237,3.126]],42);
  p.selos=[];p.lanternas=[];
  for(let i=0;i<7;i++){
    const a=volta*(i+.5)/7, grau=3-Math.abs(i-3),
      y=[1.254,1.946,2.677,3.206][grau], topo=[2.188,3.574,5.866,7.347][grau],
      inc=[.138,.453,.751,.942][grau], h=topo-y;
    F.em(0,0,0,0,a);
    // Base de arenito e costas lavradas em degraus na forma de uma onda.
    F.em(0,0,5.099);
    const sup=y-.216-.724*sin(inc);
    F.lofa([[.386,1.459,1.371],[.666,1.442,1.369],[.792,1.34,1.203],
      [sup-.091,1.273,1.131],[sup,1.291,1.19],[sup+.094,1.242,1.086],
      [y-.071,1.157,.869,0,.395]],8,{...faixa([ocre,calcario,areia,ocre,calcario,areia]),e:4});
    F.em(0,y-.189,.064,-inc);
    F.lofa([[-.544,1.059,.873],[-.216,1.112,.924],[-.093,.891,.817]],9,
      faixa([ocre,areia]));F.sai();
    F.em(0,y-.206,1.023);
    const coluna=[[0,1.17,.669],[h*.382,1.182,.678],[h*.528,1.268,.733],
      [h*.599,1.067,.653],[h*.694,.903,.579],[h*.767,.703,.512],[h*.887,.553,.39],[h+.173,.105,.112]];
    F.lofa(coluna,8,{...faixa([areia,calcario,ocre,areia,areia,calcario,calcario]),e:3.4});
    for(const d of D){
      F.em(0,0,0,0,d===1?0:PI);
      // Nervura e cabochão das duas faces, também visíveis pelo lado de fora.
      F.lofa([[.031,.821,.263,0,.532],[.28*h,.863,.255,0,.54],[.522*h,.75,.249,0,.55],
        [.739*h,.429,.207,0,.453],[.966*h,.092,.139,0,.145]],7,
        {...faixa([azul,esmalte,capa,esmalte]),e:3.1});
      pingente(F,ouro,0,.487*h,.709,.375,.233*h,.202);
      pingente(F,agua,0,.507*h,.806,.237,.16*h,.127,.24);
      F.sai();
    }
    F.sai();F.sai();

    // O assento inclinado dá leitura aos selos de cima e da entrada sul.
    F.em(0,y,4.536,-inc);selo(F,i);F.sai();
    p.selos.push(polar(a,4.536-.116*sin(inc),y+.116*cos(inc)));
    F.sai();

    // Um losango no piso para cada assento.
    F.em(...polar(a,6.865,.253),-PI/2,a);
    pingente(F,bronze,0,0,0,.715,.277,.061);
    pingente(F,esmalte,0,0,.038,.493,.162,.044);F.sai();
    if(i===0)continue;
    const b=volta*i/7, alt=[0,1.781,2.914,3.975,3.975,2.914,1.781][i];
    F.em(...polar(b,5.728,0),0,b);
    F.lofa([[.456,.507],[.719,.524],[.83,.395],[alt-.546,.218],[alt-.373,.243],[alt-.286,.382]],
      7,faixa([ocre,calcario,esmalte,bronze,ouro]));
    F.em(0,alt+.157,0,0,0,0,.727);lanterna(F);F.sai();
    p.lanternas.push(polar(b,5.728,alt+.157));
    F.sai();
  }
}


// Juncais do Lótus. O predador real fica enraizado. O reflexo pode fechar
// só as duas coroas sem arrastar o caule, as folhas ou o miolo.
function folha(F,i){
  const P=[[.002,.12],[.577,.294],[.922,.723],[.924,1.227],
    [.651,1.641],[.223,1.781],[.016,1.267],[-.18,1.744],
    [-.656,1.604],[-.987,1.161],[-.918,.675],[-.517,.297]].reverse();
  const n=P.length, y=j=>.137+.071*sin(j*2.177+i*.51),centro=[0,.038,.821];
  const v=P.map(([x,z],j)=>[x,y(j),z]);
  for(let j=0;j<n;j++){
    const a=v[j],b=v[(j+1)%n],desce=q=>[q[0]*.978,q[1]-.163,q[2]-.025];
    F.cor((j+i)%3?'42976e':'69b35f').tri(centro,a,b);
    F.cor('c3cc5e').quad(a,desce(a),desce(b),b);
    F.cor('17534d').tri(desce(centro),desce(b),desce(a));
    if(j%2===0)curva(F,'9ece6c',[[0,.027,.817],[a[0]*.926,a[1]-.003,.821+(a[2]-.821)*.917]],[.038,.018],5);
  }
  curva(F,'256854',[[.042,-.491,-.957],[-.098,-.211,.045],[0,-.016,.817]],[.081,.103,.075],6);
}

// Secções fechadas em Z. O lábio claro se curva para dentro, a dobra
// central fica mais escura. A ponta inteira participa do mesmo giro.
function corola(F,interna,d){
  const s=interna?
    [[-.09,-.112,.166,.059],[.355,.114,.466,.111],[.851,.461,.647,.158],
     [1.31,.99,.573,.153],[1.654,1.571,.328,.097],[1.881,1.914,.033,.014]]:
    [[-.106,-.129,.207,.081],[.389,.005,.531,.139],[1.095,.204,.966,.214],
     [1.84,.633,1.04,.223],[2.264,1.245,.656,.138],[2.492,1.862,.038,.021]];
  const base=interna?['d03a56','fd7049','ff965f','ffc393','ffe4b4']:['972961','bd2c61','eb4568','fb6987','ff9caa'];
  const borda=interna?['f14f57','ff9863','ffe184','fff4ae','fff2ce']:['d73763','f86d77','ff94a3','ffb4a3','fff2cb'];
  const R=s.map(([z,y,w,e],j)=>{
    const x=d*.079*j/5;
    y+=d*.081*(j/5)**2;
    return [[x,y-e,z],[x+w*.729,y+.21*e,z],[x+w,y+1.756*e,z],
      [x+w*.821,y+1.978*e,z],[x+w*.188,y+.443*e,z],[x,y+.751*e,z],
      [x-w*.188,y+.443*e,z],[x-w*.821,y+1.978*e,z],[x-w,y+1.756*e,z],[x-w*.729,y+.21*e,z]];
  });
  F.pele(R,{t0:0,t1:0,cores:(j,k)=>[[2,4,5,7].includes(k)?borda[j]:base[j],0,(k===2||k===7)?.082:0]});
  const ponta=R.at(-1);
  for(const [a,b,c] of [[0,1,4],[1,2,3],[1,3,4],[4,5,6],[0,4,6],[0,6,9],[9,6,7],[9,7,8]]){
    F.cor(borda[4]).tri(ponta[a],ponta[b],ponta[c]);
    F.cor(base[0]).tri(R[0][a],R[0][c],R[0][b]);
  }
}

function predador(F,p){
  p.petalas=[];
  curva(F,'18585a',[[.067,-1.081,.103],[-.153,-.322,-.152],[-.179,.251,-.192],
    [.068,.775,-.044],[0,1.261,0]],[.195,.229,.158,.223,.375],8);
  for(let j=0;j<5;j++){
    const a=volta*j/5+.184,r=1.336+.16*sin(2*j),l=[1.098,1.244,.862,1.281,1.103][j];
    const ang=a+.213*sin(j*1.5),origem=polar(a,r,.002+j*.003);
    curva(F,'256854',[[-.064,-.622+.047*j,-.101],polar(a,r*.62,-.54),
       [origem[0]-.756*l*sin(ang),-.424,origem[2]-.756*l*cos(ang)]],.079,5);
    F.em(...origem,0,ang,0,[l,1,l]);folha(F,j);F.sai();
  }
  F.lofa([[.632,.165],[.852,.382],[1.038,.717],[1.307,.796],[1.406,.582]],12,
    faixa(['256752','478954','acc346','8d2f50']));
  for(let j=0;j<7;j++){
    const a=volta*j/7+.211;
    F.em(0,0,0,0,a);
    F.cor(j%2?'94be4f':'629f47').lofa([[.807,.117,.222,0,.171],
      [1.016,.34,.393,0,.641],[1.291,.29,.384,0,1.18],[1.704,.042,.058,0,1.787]],5,{t0:0});
    F.sai();
  }
  // A isca de néctar amarelo fica cercada pelos estames recurvos.
  F.lofa([[1.158,.438],[1.488,.641],[1.624,.593],[1.712,.486],[1.568,.349],[1.536,.294]],14,
    {cores:j=>[['9e2148','dc3e49','ff8e3d','911d3a','451d37'][j]]});
  for(let j=0;j<14;j++){
    const a=volta*j/14+.11, r=.534+.047*(j%2),h=1.982+.203*(j%2);
    F.em(0,0,0,0,a);
    F.lofa([[1.435,.088,.099,0,r-.02],[1.693,.118,.117,0,r+.025],
      [h-.151,.093,.094,0,r-.038],[h,.009,.015,0,r-.211]],5,
      {t0:0,cores:q=>[['fb843e','ffdd68','fff4bc'][q],0,.18]});
    F.sai();
  }
  F.em(.004,1.732,-.003).cor('ffc640',0,.74).bola(.267,.243,.256,8,4,{liso:0}).sai();
  for(let i=0;i<2;i++)for(let j=0;j<7;j++){
    const a=volta*(j+.51*i)/7+.211,origem=polar(a,i?.371:.436,i?1.342:1.148),ini=F.p.length/3;
    F.em(...origem,0,a);corola(F,i,sin(4.217*j+.7*i));F.sai();
    // Índices de vértice absolutos na Forma. O limite final não faz parte da pétala.
    p.petalas.push([ini,F.p.length/3,...origem,a]);
  }
}

// A haste inclina para trás até tocar o fundo arenoso. p.vara marca a
// interseção exata com a água para as pequenas ondas da corrente.
function piloteiro(F,p){
  const i=p.carga||0, pele=['bf754b','8c503c','dc9052'][i], pano=['b93941','208a8b','df8324'][i],
    faixaClara=['ff8b61','65d6c2','ffd566'][i],chumbo='30263a',
    tunica=['164568','faf0ce','286457'][i];
  const pos=[-4.853,-4.568,-4.997][i], alt=[3.194,3.091,3.236][i];
  const topo=[pos+1.437,5.281-i*.053,2.514],base=[pos-2.121,-4.267,3.339],
    vara=y=>base.map((q,j)=>q+(topo[j]-q)*(y-base[1])/(topo[1]-base[1]));
  p.vara=vara(0);p.vara[1]=0;
  curva(F,mel,[vara(-3.91),topo],.081,7);
  curva(F,ferro,[base,vara(-3.761)],[.084,.12],7,.24);
  for(const y of [1.683,1.944,4.396,4.89])curva(F,pano,[vara(y),vara(y+.148)],.103,6);
  curva(F,bronze,[vara(4.892),vara(topo[1]+.056)],.112,7,.24);
  // Em equilíbrio sobre os dois pés. O joelho de vante recebe o esforço da vara.
  const z=2.018;
  for(const d of D){
    const a=[pos+.527*d,1.27,z-.037*d],b=[pos+.194+.407*d,1.794,z-.074*d],c=[pos+.175*d,2.372,z-.089*d];
    F.em(...a,0,1.071);
    F.cor(chumbo).lofa([[-.181,.191,.278,0,.058],[-.049,.193,.338,0,.088],[.086,.161,.256],[.194,.146,.172]],7,{e:3.6});
    F.sai();
    curva(F,chumbo,[a,b],[.146,.201],7);
    curva(F,anil,[[a[0]+.061*d,1.504,a[2]],b,c],[.182,.28,.307],7);
    curva(F,faixaClara,[[a[0],1.433,a[2]],[a[0],1.537,a[2]]],.196,7);
  }
  F.em(pos,0,z,0,.681);
  F.lofa([[2.053,.478,.334],[2.139,.507,.341],[2.562,.401,.307],[alt,.533,.389,0,.058],
    [alt+.196,.506,.329,0,.078],[alt+.288,.343,.26,0,.098]],8,{...faixa([pano,tunica,tunica,tunica,linho]),e:3});
  F.lofa([[2.327,.474,.341],[2.412,.468,.36],[2.557,.44,.337],[2.603,.427,.333]],8,
    {...faixa([faixaClara,cerne,ouro]),e:3.4});
  pingente(F,ouro,0,2.471,.351,.127,.13,.072);
  F.lofa([[alt+.19,.386,.344,0,.072],[alt+.332,.494,.391,0,.089],[alt+.45,.387,.341,0,.11]],
    8,faixa([pano,faixaClara]));
  // Touca de linho cruzada na testa. Somente Hadir leva o chapéu de aba e barba cheia.
  F.em(0,alt+.81,.151,.081,.047);
  F.cor(pele).lofa([[-.443,.273,.291,0,.044],[-.3,.38,.374],[-.016,.421,.387],[.307,.416,.373],
    [.418,.309,.238]],8,{e:3.8});
  F.cor(chumbo).lofa([[-.276,.422,.247,0,-.176],[.344,.432,.36,0,-.068]],8);
  for(const d of D){
    F.em(.388*d,-.114,-.036).cor(pele).bola(.087,.144,.102,6,3).sai();
    F.em(.189*d,-.039,.364,0,d*.147);
    caixa(F,chumbo,0,0,0,.099,.136,.064,.011);
    F.em(0,.119,-.005,0,0,d*.057).cor(chumbo).caixa(.213,.053,.081,.009).sai();
    F.sai();
  }
  F.em(0,-.162,.381).cor(pele).lofa([[-.049,.085,.079],[.111,.049,.021]],5).sai();
  F.em(0,-.258,.351).cor('753431').caixa(.188,.04,.086,.007).sai();
  if(i===1)F.cor(chumbo).lofa([[-.514,.191,.16,0,.158],[-.425,.337,.288,0,.088],
    [-.297,.391,.372,0,.013]],7);
  F.em(0,0,0,-.057,.038,-.142);
  F.lofa([[.157,.423,.418],[.259,.499,.477],[.417,.513,.482],[.521,.452,.399],[.644,.31,.287]],
    9,faixa([linho,pano,faixaClara,pano]));
  F.sai();
  F.em(0,.329,.038,0,0,.284).cor(linho).lofa([[-.094,.485,.446],[.038,.497,.462]],9).sai();
  pingente(F,ouro,-.124,.298,.478,.118,.152,.083);
  F.sai();F.sai();
  // Mangas curtas e duas mãos em pontos calculados sobre a própria haste.
  for(const d of D){
    const a=[pos+.369*d,alt+.117,z+.037-.249*d],b=[pos+(d>0?.897:-.351),alt-.041+.326*d,2.468-.247*d],
      c=vara(alt+.259+.514*d),posicao=t=>b.map((x,j)=>x+(c[j]-x)*t);
    curva(F,tunica,[a,b],[.26,.217],7);
    curva(F,pano,[b,posicao(.254)],[.222,.197],6);
    curva(F,pele,[posicao(.107),c],[.162,.143],7);
    curva(F,cerne,[posicao(.522),posicao(.711)],[.175,.163],7);
    F.em(...c,0,0,-.227).cor(pele).caixa(.321,.324,.335,.059).sai();
  }
}
B.MARCOS.nehrasa=B.MARCOS.x15=function(cen,F,p){
  if(p.k==='escolta')bateira(F,p);
  if(p.k==='barcaca'){
    chata(F,p);
    if(!p.semPiloto)piloteiro(F,p);
  }
  if(p.k==='poco')tribunal(F,p);
  if(p.k==='lotus')predador(F,p);
};
})(BT);

