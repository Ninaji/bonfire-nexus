// X08 • Presságios lunares. PROPOSTA de encenação para a crônica dos três andares.
// Lunaris — Várzea dos Espelhos, Claustro das Marés, Anel do Zênite e Observatório da Tríplice Lente.
(function (BT) {
'use strict';
const {PI,sin,cos,hypot}=Math, volta=PI*2, lados=[-1,1];
const perola='ebddcc', gelo='b4b7bd', basalto='4a4d69', cobalto='23487a', noite='192b50',
      cobre='d59948', mel='ffd58a', bronze='89523c', prata='c4e9f5', ceruleo='458ac0', mar='5ce0f6';

BT.MARCOS.lunareth=function(cen,F,p){
  if(p.k==='vigia') varanda(F);
  if(p.k==='nima') espelho(F);
  if(p.k==='falsa') falsa(F,p);
};

function placa(F,c,x,y,z,w,h,d,b=0,m=0){
  F.em(x,y,z).cor(c,m).caixa(w,h,d,b).sai();
}
function recorte(F,c,x,y,z,pts,d,b=0,m=0,l=0){
  F.em(x,y,z).cor(c,m,l).chapa(pts,d,b).sai();
}
function joia(F,c,x,y,z,w,h,d,l=0){
  recorte(F,c,x,y,z,[[0,h],[w,0],[0,-h],[-w,0]],d,.43,.18,l);
}
function linha(F,c,r,pts,n=5,m=0,l=0){
  F.cor(c,m,l).curva(pts,r,n);
}
function disco(F,c,x,y,z,r,d,n=12,m=0,l=0){
  F.em(x,y,z,PI/2).cor(c,m,l).lofa([[-d/2,r],[d/2,r]],n).sai();
}
// Perfil torneado contínuo. A cor de cada linha pertence à superfície acima dela.
function torno(F,n,perfil,m=0){
  F.lofa(perfil.map(([y,r])=>[y,r]),n,{cores:j=>[perfil[j][2]||cobre,m]});
}
// Arcos no plano do mostrador. As quatro arestas fazem o aro fechar sem costura.
function arco(F,c,r,w,z,d,a=0,b=volta,n=24,m=.28,l=0){
  const secoes=[];
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n;
    secoes.push([[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,k])=>
      [(r+s*w/2)*cos(t),(r+s*w/2)*sin(t),z+k*d/2]));
  }
  const tampa=b-a<volta-1e-6?1:0;
  F.cor(c,m,l).pele(secoes,{t0:tampa,t1:tampa});
}
function lua(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  const tiras=[];
  for(let i=0;i<=12;i++){
    const t=-1+i/6, a=t*1.94, b=t*1.3;
    const ventre=[sin(a),-cos(a)], ponta=i===0||i===12?ventre:[.85*sin(b),.62-.87*cos(b)];
    const e=ponta===ventre?.11:.07;
    tiras.push([[...ponta,e],[...ventre,.11],[...ventre,-.11],[...ponta,-e]]);
  }
  F.cor(mel,.34).pele(tiras);
  F.sai();
}
function lanterna(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  F.lofa([[-.59,.025],[-.4,.16],[-.33,.23],[-.24,.23],[.19,.32],[.25,.37],[.31,.36],[.58,.085],[.68,.06]],8,
    {cores:j=>[[cobre,noite,cobre,prata,cobre,noite,cobalto,cobre][j],j===3?.06:.24,j===3?.33:0]});
  for(let i=0;i<4;i++){
    const a=(i+.25)*PI/2;
    linha(F,cobre,.023,[[.217*sin(a),-.28,.217*cos(a)],[.294*sin(a),.24,.294*cos(a)]],4,.4);
  }
  F.sai();
}
function varanda(F){
  placa(F,basalto,0,.015,-.1,9.52,.33,5.5,.09);
  placa(F,perola,0,.225,-.1,9.38,.16,5.39,.046);
  placa(F,'818ba2',0,.306,-.1,9.01,.07,5.06,.021);
  placa(F,prata,0,.344,-.1,.095,.026,5.04,0,.3);
  for(const d of lados){
    placa(F,cobre,d*.154,.343,-.1,.029,.022,5.02,0,.33);
    placa(F,basalto,4.2*d,.343,-.1,.16,.023,4.97);
    placa(F,cobre,4.2*d,.355,-.1,.06,.014,4.93);
  }
  // O dossel deixa a visada lateral livre. No fundo ficam as tábuas de leitura.
  F.em(-1.61,0,-1.4);
  const meio=[[0,5.59],[.9,5.11],[1.58,4.67],[2.03,4.29],[2.41,3.83]];
  const ogiva=meio.slice(1).reverse().map(([x,y])=>[-x,y]).concat(meio);
  for(const z of [-.8,.85]){
    linha(F,perola,.258,ogiva.map(([x,y])=>[x,y,z]),8);
    linha(F,cobre,.07,ogiva.map(([x,y])=>[x,y+.012,z+.228]),5,.35);
  }
  for(const d of lados){
    for(const z of [-.8,.85]){
      F.em(d*2.42,0,z);
      F.lofa([[.29,.422],[.62,.422],[.73,.32],[.86,.32],[.93,.237],[3.51,.202],[3.61,.255],
        [3.69,.249],[3.87,.4],[4.08,.379],[4.34,.28]],8,
        {cores:j=>[[basalto,gelo,cobalto,cobre,perola,cobre,cobalto,gelo,perola,cobre][j],j===3||j===5?.3:0]});
      for(const k of lados){
        const p=k*(.218+z*.002);
        joia(F,cobre,0,3.18,p,.1,.299,.079);
        joia(F,cobalto,0,3.18,p*1.14,.056,.181,.044);
        linha(F,cobre,.019,[[0,3.03,p],[0,.852,.205*k]],4,.3);
      }
      F.sai();
    }
    // Perfil do beiral em ponta, tirantes de cobre e caibros sobre o vão.
    const caminho=[[.127,5.895],[.57,5.55],[1.14,5.18],[1.82,4.85],[2.43,4.62],[3.03,4.54]];

    for(let i=0;i<5;i++){
      const [a,ha]=caminho[i],[b,hb]=caminho[i+1];
      F.em(d*(a+b)/2,(ha+hb)/2,0,0,0,d*Math.atan2(hb-ha,b-a));
      placa(F,i%2?cobalto:'2d5895',0,0,0,hypot(b-a,hb-ha)+.088,.278,2.78-i*.012,.038);
      F.sai();
    }
    for(const z of [-1.375,1.375]){
      linha(F,cobre,.073,caminho.map(([x,y])=>[d*x,y-.014,z]),6,.37);
      F.em(2.825*d,4.57,z*.926);
      torno(F,7,[[-.172,.129,bronze],[.077,.131,cobre],[.25,.158,mel],[.59,.008]],.25);
      F.sai();
    }
    placa(F,basalto,2.43*d,4.26,0,.595,.394,2.24,.055);
    placa(F,cobre,2.43*d,4.118,0,.626,.07,2.26,0,.41);
    for(const z of [-.84,.86]){
      linha(F,ceruleo,.057,caminho.map(([x,y])=>[d*x,y+.123,z]),5,.18);
    }
  }
  placa(F,bronze,0,5.982,0,.31,.35,2.97,.066);
  placa(F,cobre,0,6.121,0,.247,.17,2.99,.036,.3);
  lua(F,0,6.765,.89,.73);
  joia(F,prata,0,6.91,.89,.139,.379,.145,.16);
  // Charneira do sinal: uma luz coberta pendente e a vigília do eclipse.
  linha(F,bronze,.042,[[-1.62,4.79,.87],[-1.62,3.78,.87]]);
  lanterna(F,-1.62,3.15,.87,1.02);
  linha(F,cobre,.072,[[.4,3.68,-.8],[2.44,3.68,-.8]],7,.23);
  recorte(F,noite,1.31,3.71,-.8,[[-.74,0],[.74,0],[.68,-1.82],[0,-2.52],[-.68,-1.82]],.075,.04);
  lua(F,1.31,2.8,-.756,.455);
  joia(F,prata,1.31,2.895,-.732,.094,.228,.075);
  linha(F,cobre,.034,[[.66,3.69,-.76],[.716,1.98,-.76],[1.31,1.345,-.76],[1.904,1.98,-.76],[1.96,3.69,-.76]],4);
  F.sai();
  atlas(F);
  luneta(F);
  F.em(-.7,.334,.64,0,.11,0,1.18);
  aenora(F);
  F.sai();
}
function atlas(F){
  F.em(-2.927,0,.43,0,-.205);
  F.cor(noite).lofa([[.291,.79,.41],[.487,.64,.35],[.63,.33,.248],[1.19,.29,.24],[1.38,.66,.411]],8,{e:4});
  F.cor(cobre,.32).lofa([[.46,.676,.388],[.535,.626,.374]],8,{e:4});
  F.em(0,1.39,0,.29);
  placa(F,bronze,0,0,0,1.92,.17,1.13,.049);
  placa(F,cobre,0,.076,0,1.84,.058,1.071,.018,.29);
  placa(F,'344267',0,.1,0,1.75,.046,.98);
  const pes=[[-.72,.14,.17],[-.48,.14,-.18],[-.175,.14,-.066],[.14,.14,-.32],[.59,.14,.06],[.328,.14,.242]];
  linha(F,prata,.011,pes,4,.15);
  for(const [x,y,z] of pes){
    F.em(x,y-.018,z).cor(mel,.14,.17).lofa([[-.012,.056],[.025,.046],[.048,.012]],6).sai();
  }
  for(const d of lados)linha(F,perola,.069,[[d*.806,.152,-.477],[d*.806,.152,.484]],7);
  F.sai().sai();
}
function luneta(F){
  F.em(2.194,0,.889,0,1.011);
  F.lofa([[.281,.89],[.53,.89],[.67,.72],[.735,.719],[.84,.47],[1.394,.3],
    [1.475,.471],[1.62,.49],[1.72,.39]],10,{cores:j=>[[basalto,gelo,cobre,perola,cobalto,cobre,noite,cobre][j],.15]});
  for(const d of lados){
    F.em(.513*d,0,0,0,PI/2);
    recorte(F,bronze,0,1.42,0,[[-.55,-.136],[.55,-.136],[.302,.9],[0,1.176],[-.3,.9]],.21,.112,.22);
    F.em(0,2.245,0);
    arco(F,cobre,.718,.132,0,.16,3.31,6.11,13);
    F.sai();
    disco(F,noite,0,2.245,d*.098,.335,.19,12,.22);
    disco(F,cobre,0,2.245,d*.211,.232,.133,10,.42);
    disco(F,prata,0,2.245,d*.29,.103,.054,8,.27);
    F.sai();
  }
  F.em(0,2.245,0,PI/2-.505);
  torno(F,16,[[-1.976,.179,bronze],[-1.84,.186,mel],[-1.8,.14,noite],[-1.54,.154,cobre],[-1.5,.208,cobre],
    [-1.35,.208,bronze],[-1.276,.288,cobalto],[-.745,.32,cobre],[-.679,.385,cobre],[-.533,.389,noite],
    [-.38,.42,cobre],[-.25,.43,cobalto],[.618,.46,cobre],[.7,.527,mel],[.755,.523,cobre],
    [.829,.486,noite],[1.56,.545,cobre],[1.72,.694,bronze],[1.81,.731,cobalto],
    [2.17,.772,cobre],[2.287,.77,mel],[2.307,.639,noite],[2.118,.601]],.27);
  F.cor('249aca',.22,.16).lofa([[2.105,.594],[2.178,.607],[2.221,.48],[2.242,.278],[2.246,.01]],16);
  F.em(0,2.215,0,-PI/2);
  arco(F,prata,.469,.055,.01,.059,.43,1.93,7,.14,.25);
  joia(F,prata,-.23,.19,.022,.074,.147,.059,.19);
  F.sai();
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    linha(F,cobre,.032,[[0,.78,.475],[0,1.61,.555]],5,.22);
    joia(F,mel,0,1.984,.744,.088,.165,.094);
    F.sai();
  }
  F.sai().sai();
}
// Orelhas recortadas sob a faixa do cabelo. O rosto e as mechas são sólidos facetados.
function rosto(F,pele,cabelo,tufo,iris){
  F.cor(pele).lofa([[-.222,.077,.115,0,.059],[-.166,.175,.19,0,.024],[-.051,.239,.224],
    [.122,.247,.224],[.221,.168,.163],[.249,.065,.069]],10,{e:2.66});
  F.cor(cabelo).lofa([[-.163,.17,.1,0,-.123],[.048,.268,.224,0,-.045],[.138,.271,.251,0,-.016],
    [.223,.226,.22,0,-.022],[.29,.111,.116,0,-.057],[.306,.025,.031,0,-.062]],10);
  for(const d of lados){
    F.em(.195*d,-.026,-.024,0,d*.21,-d*.96);
    F.cor(pele).lofa([[-.024,.054,.034],[.084,.078,.041],[.253,.007,.007,.041*d,-.034]],6);
    F.sai();
    joia(F,mel,.296*d,-.026,.003,.027,.072,.044);
    F.em(.092*d,-.042,.208,0,d*.256,d*.058);
    recorte(F,'302039',0,.01,.005,[[-.046,.046],[.045,.051],[.042,-.024],[.023,-.048],[-.026,-.048],[-.04,-.025]],.03);
    disco(F,iris,.003,-.002,.02,.031,.011,8,0,.17);
    disco(F,'fff6e7',-.011,.019,.027,.013,.009,6,0,.28);
    linha(F,'503048',.012,[[d*-.054,.096,-.006],[d*.029,.105,.002],[d*.061,.095,-.004]],4);
    F.sai();
    F.cor(tufo).lofa([[-.207,.011,.015,.209*d,.164],[-.029,.059,.064,.209*d,.117],
      [.094,.091,.094,.192*d,.113],[.209,.059,.101,.165*d,.08]],6);
    linha(F,tufo,[.075,.067,.013],[[0,.244,.109],[.111*d,.183,.181],[.209*d,.068,.175]],6);
  }
  linha(F,'9e5457',.008,[[-.038,-.139,.215],[.005,-.148,.218],[.043,-.136,.21]],4);
}
function aenora(F){
  const pele='eba780', nevoa='e4eafc', sombra='a4b1d2';
  for(const d of lados){
    F.em(.163*d,0,.064*d,0,.32*d);
    F.cor('3a2940').lofa([[-.012,.107,.17,0,.034],[.098,.113,.177,0,.041],[.18,.089,.101],[.562,.122,.124]],8,{e:3});
    F.cor(bronze,.22).lofa([[.254,.114,.127],[.344,.122,.129]],8);
    F.sai();
  }
  F.lofa([[.348,.349,.239],[.409,.346,.238],[.462,.333,.23],[.815,.233,.172],[.937,.185,.15],
    [1.017,.212,.17],[1.267,.311,.189],[1.343,.284,.14],[1.4,.14,.136]],10,
    {cores:j=>[[noite,cobre,cobalto,cobalto,bronze,'eddbba',perola,prata][j],j===1?.32:0]});
  recorte(F,ceruleo,0,.85,.203,[[-.124,.09],[.124,.09],[.142,-.383],[0,-.582],[-.152,-.392]],.087,.156);
  joia(F,mel,0,.591,.244,.053,.155,.035);
  joia(F,cobre,0,.966,.18,.131,.118,.076);
  joia(F,mar,0,.966,.219,.052,.079,.04,.16);
  F.cor('173665').manto([[1.336,.298,.126],[1.092,.338,.151,0,-.099],[.641,.46,.23,-.059,-.223],
    [.124,.655,.305,-.161,-.32]],.91,volta-.91,13,{barra:u=>Math.abs(u-.5)*.37,dentro:'641f48'});
  F.cor(pele).lofa([[1.289,.116],[1.518,.093]],7);
  F.cor(noite).lofa([[1.17,.32,.229],[1.289,.424,.256],[1.355,.403,.256],[1.447,.189,.171]],10);
  F.cor(cobre,.27).lofa([[1.206,.355,.247],[1.25,.388,.256]],10);
  joia(F,cobre,0,1.298,.238,.123,.14,.091);
  joia(F,mar,0,1.298,.286,.062,.082,.049,.12);
  F.em(.019,1.664,.024,-.046,.14,-.04,1.123);
  linha(F,sombra,[.143,.186,.145,.099,.016],[[0,.133,-.136],[-.043,.12,-.319],[-.169,-.209,-.403],[-.199,-.442,-.457],[-.276,-.637,-.36]],7);
  linha(F,mel,.093,[[-.094,.132,-.296],[-.119,.062,-.32]],7,.33);
  rosto(F,pele,sombra,nevoa,'4fade2');
  linha(F,cobre,.022,[[-.244,.088,.108],[-.135,.137,.234],[0,.074,.226],[.149,.143,.229],[.254,.119,.109]],5,.28);
  joia(F,mar,0,.089,.232,.036,.063,.035,.18);
  F.sai();
  for(const d of lados){
    const ombro=[d*.319,1.251,0], cotovelo=[d*.413,.937,.091],
          pulso=d<0?[-.29,1.071,.348]:[.655,1.136,.228];
    linha(F,cobalto,[.129,.106,.099],[ombro,cotovelo,pulso],7);
    linha(F,bronze,[.126,.092],[[cotovelo[0],.975,.151],pulso],7,.15);
    linha(F,cobre,[.109,.113],[pulso,[pulso[0]*.98,pulso[1]-.047,pulso[2]-.048]],7,.31);
    F.em(...pulso).cor(pele).bola(.088,.091,.103,7,4,{liso:0}).sai();
    F.em(...ombro).cor('739dd3',.27).lofa([[-.084,.143],[.055,.164],[.132,.098]],7).sai();
  }
  // Uma mão segura a efeméride. A outra protege a lanterna de sinal.
  linha(F,perola,.067,[[-.419,1.254,.381],[-.109,.871,.321]],8);
  linha(F,cobre,.073,[[-.411,1.244,.38],[-.39,1.219,.377]],7,.31);
  linha(F,cobre,.022,[[.541,.75,.243],[.517,.99,.243],[.666,1.135,.243],[.779,1.002,.243],[.756,.75,.243]],5,.35);
  lanterna(F,.656,.578,.243,.501);
}

// II • Claustro das Marés. O eixo que atravessa os dois cavaletes é a dobradiça do espelho.
function espelho(F){
  const eixo=2.836;
  F.em(0,0,-.17);
  F.lofa([[-.15,3.937,2.311],[.116,3.943,2.309],[.201,3.853,2.222]],12,{e:3.12,cores:j=>[[basalto,gelo][j]]});
  F.lofa([[.166,3.687,1.917],[.32,3.69,1.924],[.393,3.631,1.866]],12,{e:3.28,cores:j=>[[basalto,perola][j]]});
  F.lofa([[.354,3.317,1.527],[.516,3.363,1.581],[.602,3.324,1.546],[.667,3.265,1.481]],12,
    {e:3.52,cores:j=>[[cobalto,cobre,gelo][j],j===1?.38:0]});
  // Escala de inclinação em meia-lua sobre o limbo inferior. Pinos e montantes laterais.
  for(const d of lados){
    F.em(2.28*d,0,0,0,d*PI/2);
    for(const k of lados){
      F.em(0,0,0,0,k<0?PI:0);
      F.em(.85,.58,0);
      F.lofa([[0,.328,.349],[.184,.333,.362],[.261,.283,.312],[.354,.233,.244]],8,
        {e:3.14,cores:j=>[[basalto,cobre,perola][j],.18]});
      F.sai();
      const perfil=[[.71,.275,.216,.876],[.935,.244,.208,.842],[1.151,.219,.185,.783],[2.169,.139,.162,.448],
        [2.665,.233,.231,.268],[2.918,.137,.188,.141]];
      F.lofa(perfil,8,{e:2.72,cores:j=>[[basalto,cobre,cobalto,bronze,cobre][j],.18]});
      linha(F,mel,.035,[[.843,.832,.201],[.801,1.075,.196],[.453,2.16,.151],[.28,2.666,.22]],5,.21);
      joia(F,prata,.656,1.511,.17,.086,.19,.09);
      F.sai();
    }
    F.em(0,eixo,0);
    disco(F,bronze,0,0,-.112,.243,.837,10,.21);
    disco(F,noite,0,0,.216,.407,.168,12,.23);
    disco(F,cobre,0,0,.33,.363,.169,10,.31);
    disco(F,cobalto,0,0,.438,.27,.119,10,.24);
    joia(F,mar,0,0,.507,.125,.203,.112,.18);
    arco(F,cobre,.972,.124,.049,.126,3.406,6.016,16);
    for(let i=-4;i<=4;i++){
      F.em(0,0,0,0,0,i*.279);
      placa(F,i?mel:prata,0,-.91,.125,.042,i%2?.145:.223,.055,0,.33);
      F.sai();
    }
    F.sai().sai();
    // A gravura na frente alinha o eixo com a meridiana.
    F.em(2.28*d,0,.88);
    recorte(F,cobre,0,0,0,[[-.177,.94],[.172,.94],[.126,1.32],[0,1.651],[-.121,1.32]],.19,.14,.21);
    joia(F,cobalto,0,1.273,.092,.091,.252,.056);
    joia(F,prata,0,1.256,.121,.05,.148,.042,.1);
    F.sai();
  }
  F.em(0,.658,0,PI/2);
  arco(F,cobalto,1.239,.09,0,.036,0,volta,32);
  arco(F,cobre,1.337,.034,0,.032,0,volta,32);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,0,i*PI/4);
    recorte(F,prata,0,0,-.006,[[-.107,.92],[0,.334],[.107,.92],[0,1.18]],.025,0,.3);
    F.sai();
  }
  F.sai();
  F.em(0,eixo,0,-.297);
  // Espelho prateado. Os campos de cor acompanham a inclinação da superfície.
  arco(F,bronze,1.786,.34,0,.367,0,volta,32);
  arco(F,cobalto,1.789,.244,.162,.109,0,volta,32);
  arco(F,cobre,1.931,.089,.027,.381,0,volta,32);
  arco(F,mel,1.646,.065,.189,.136,0,volta,32);
  arco(F,prata,1.727,.017,.208,.04,0,volta,32);
  arco(F,cobre,1.831,.093,-.204,.119,0,volta,32);
  // Reverso com tirantes radiais, cavilha central e contrapeso.
  disco(F,noite,0,0,-.09,1.687,.129,32);
  disco(F,cobre,0,0,-.189,.435,.177,12,.37);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,0,i*PI/4);
    recorte(F,bronze,0,0,-.169,[[-.145,.297],[.145,.297],[.058,1.721],[-.058,1.721]],.127,.083,.24);
    joia(F,mel,0,1.804,.237,.093,.105,.071);
    for(const k of lados){
      F.em(0,0,0,0,0,.196*k);
      disco(F,prata,0,1.812,.218,.041,.047,6,.19);
      F.sai();
    }
    F.sai();
  }
  F.em(0,0,0,PI/2);
  F.lofa([[-.056,1.688],[.075,1.677],[.15,1.445],[.187,.931],[.195,.43]],32,
    {cores:(j,i)=>[j<2?'5782ab':['73aacb','8fcbdf','a8dbea','8cc0d6','689aca','5789af','467ba9','5c94b6'][i>>2],.25,.07]});
  F.sai();
  arco(F,'e7fbff',1.435,.088,.155,.057,.58,1.685,10,.13,.23);
  arco(F,prata,1.396,.044,.16,.031,3.569,4.277,6,.18,.18);
  joia(F,'fbffff',1.251,.553,.167,.093,.199,.091,.18);
  // Pequena objetiva azul junto ao vidro do espelho.
  disco(F,bronze,0,0,.181,.713,.194,20,.21);
  arco(F,mel,.639,.124,.269,.131,0,volta,20);
  arco(F,noite,.553,.061,.299,.103,0,volta,20);
  F.em(0,0,0,PI/2);
  F.lofa([[.224,.571],[.303,.542],[.368,.411],[.4,.215],[.412,.03]],16,
    {cores:j=>[['204b7e','349fc1',mar,'cbfdff'][j],.19,.25]});
  F.sai().sai();
  // O poleiro é o próprio aro. As pernas de Nima passam pela frente e uma asa toca a objetiva.
  fada(F);
  F.sai();
}

// Cada nervura termina em outro ponto do contorno. A lâmina dobrou para frente da lente.
function asa(F,secoes,lado){
  const topo=[],dorso=[],base=[],aros=[];
  for(const [x,y,z,u,v,w] of secoes){
    const a=[x,y,z], b=[u,v,w], c=[x*.54+u*.46,y*.54+v*.46,(z+w)/2+.079], d=[c[0],c[1],c[2]-.162];
    topo.push(a);dorso.push(c);base.push(b);
    aros.push(lado>0?[a,c,b,d]:[b,c,a,d]);
  }
  F.pele(aros,{cores:(j,i)=>[i>1?'287972':(i===0)===(lado>0)?
      ['278d70','60cf95','a5efa0','e2fbab','eaffd1'][j]:['176269','2d9991','52be98','8dd97b','9ed99a'][j],.09,.146]});
  linha(F,'23525a',.033,topo,5,.18);
  linha(F,'236858',.027,base,5,.18);
  linha(F,'fff6ba',.021,dorso,5,.06,.18);
  for(let i=1;i<dorso.length-1;i++){
    linha(F,'329676',.018,[base[i+1],dorso[i]],4,.14);
    linha(F,'eaffb9',.017,[dorso[i],[topo[i+1][0],topo[i+1][1],topo[i+1][2]+.004]],4,.12,.19);
  }
}
function fada(F){
  asa(F,[[-1.492,4.475,-.218,-1.49,4.28,-.206],[-1.941,5.179,-.874,-1.731,4.421,-.631],
    [-2.531,5.64,-1.132,-2.34,4.614,-.877],[-3.096,5.801,-1.304,-2.785,4.809,-.991],
    [-3.533,5.788,-1.466,-3.294,5.231,-1.212],[-3.724,5.662,-1.489,-3.642,5.531,-1.396]],-1);
  asa(F,[[-1.56,4.414,-.202,-1.564,4.309,-.213],[-2.012,4.465,-.619,-1.943,3.966,-.488],
    [-2.467,4.403,-.776,-2.071,3.801,-.542],[-2.857,4.258,-.893,-2.486,3.721,-.641],
    [-3.022,4.111,-.91,-2.815,3.821,-.794],[-3.115,3.977,-.918,-3.06,3.917,-.894]],-1);
  // A asa posterior dobra rente ao aro. O bordo externo ainda aparece acima da outra.
  asa(F,[[-1.364,4.464,-.246,-1.394,4.318,-.233],[-1.02,4.555,-.219,-1.065,4.213,-.154],
    [-.654,4.561,-.222,-.643,4.054,-.094],[-.295,4.482,-.237,-.354,4.003,-.025],
    [.035,4.318,-.174,-.101,3.992,.019],[.175,4.133,-.091,.143,4.037,-.028]],1);
  asa(F,[[-1.321,4.467,-.308,-1.397,4.317,-.233],[-.708,4.275,-.04,-1.011,3.75,.016],
    [.072,3.823,.124,-.526,3.188,.309],[.636,3.23,.384,-.147,2.482,.532],
    [.984,2.616,.572,.172,2.133,.638],[1.096,1.934,.765,.894,1.92,.781]],1);
  const pele='d28b64', cor='217a68', folhas='89ce5d';
  F.em(-1.476,4.021,-.172,0,.137,0,.88);
  F.lofa([[-.104,.292,.242],[.047,.284,.212],[.237,.142,.108],[.429,.184,.118],
    [.514,.171,.096],[.543,.074,.072]],8,{cores:j=>[[cor,folhas,cor,folhas,'f5d67e'][j]]});
  for(let i=0;i<7;i++){
    F.em(0,0,0,0,i*volta/7);
    F.cor(i%2?'aadb60':'5cb961').fio([[-.151,.31,.349,.036],[.052,.198,.324,.251],[.221,.139,.172,.031]]);
    F.sai();
  }
  F.cor(pele).lofa([[.492,.083],[.652,.071]],7);
  F.em(.045,.823,.035,.22,.289,-.145);
  rosto(F,pele,'903753','e26446','62d792');
  F.em(-.062,.261,-.175).cor('b64236').bola(.228,.201,.193,7,5,{liso:0}).sai();
  for(let i=-1;i<=1;i++){
    F.em(i*.097,.191,.176,0,.32*i,-.485*i);
    F.cor(i?'61ad48':'acd959').fio([[-.081,-.026,.027,.042],[.11,-.082,.074,.111],[.248,-.024,-.008,.016]]);
    F.sai();
  }
  joia(F,mel,0,.138,.231,.057,.079,.05,.14);
  F.sai();
  for(const d of lados){
    const joelho=[d*.122,-.158,.339+d*.032], pe=[d*.183,-.516+.055*d,.394+.092*d];
    linha(F,pele,[.094,.082,.058],[[.121*d,.014,.04],joelho,pe],7);
    linha(F,cor,[.083,.089,.028],[[pe[0],pe[1]+.107,pe[2]-.019],pe,[pe[0]+.068*d,pe[1]-.04,pe[2]+.179]],7);
    const mao=d<0?[-.339,-.063,.068]:[.468,.262,.459];
    linha(F,pele,[.07,.066,.042],[[d*.132,.444,0],[d*.314,.232,.145+d*.092],mao],7);
    F.em(...mao).cor(pele).bola(.069,.071,.064,6,4,{liso:0}).sai();
    F.em(d*.185,.397,.021).cor(folhas).lofa([[-.079,.099],[.027,.123],[.104,.051]],7).sai();
  }
  joia(F,mel,0,.42,.117,.046,.074,.054);
  F.sai();
}

// III • Anel do Zênite. A imagem é quebrável na campanha, mas o fenômeno do céu não se move.
function falsa(F,p){
  // O vértice frontal do vidro fica a z=.513. A projeção do ambiente parte logo à frente dele.
  p.foco=[0,3.7,.54];
  F.lofa([[-.15,4.386,2.385],[.103,4.389,2.387],[.211,4.31,2.307],[.282,4.24,2.201]],16,
    {e:3.18,cores:j=>[[basalto,gelo,perola][j]]});
  F.lofa([[.237,4.042,1.962],[.417,4.038,1.961],[.493,3.917,1.88]],16,
    {e:3.72,cores:j=>[[noite,cobre][j]]});
  F.lofa([[.442,3.912,1.859],[.555,3.872,1.812],[.615,3.826,1.758]],16,
    {e:3.82,cores:j=>[[basalto,'83899b'][j]]});
  F.lofa([[.592,1.39,1.355],[.72,1.425,1.391],[.83,1.318,1.221],[1.02,1.207,.943],
    [1.114,1.286,.907],[1.223,1.284,.868],[1.301,1.235,.818],[1.401,1.182,.757]],12,
    {cores:j=>[[noite,cobre,basalto,noite,cobre,bronze,cobalto][j],.192]});
  for(const d of lados){
    F.em(0,0,-.162);
    grua(F,d);
    F.sai();
  }
  F.em(0,3.7,0);
  // Escala externa em dois segmentos. As hastes da base seguram o eixo de ajuste.
  arco(F,bronze,3.074,.183,-.244,.248,-.751,PI+.751,42,.27);
  arco(F,mel,3.149,.064,-.137,.096,-.748,PI+.748,42,.31);
  arco(F,cobre,2.986,.079,-.169,.178,PI+.93,volta-.93,16,.21);
  for(const d of lados){
    F.em(d*3.279,0,-.131,0,d*PI/2);
    disco(F,bronze,0,0,0,.365,1.645,12,.34);
    disco(F,cobre,0,0,.727,.474,.279,12,.28);
    disco(F,noite,0,0,.864,.387,.241,10,.21);
    disco(F,prata,0,0,.979,.27,.128,10,.27);
    disco(F,cobre,0,0,1.059,.131,.08,8,.3);
    F.sai();
  }
  // Carcaça de bronze, banda de esmalte e parafusos radiais.
  arco(F,'71443d',2.418,.516,-.072,.859,0,volta,40);
  arco(F,cobre,2.63,.144,.038,.791,0,volta,40);
  arco(F,mel,2.563,.064,.396,.122,0,volta,40);
  arco(F,noite,2.399,.297,.379,.113,0,volta,40);
  arco(F,cobre,2.264,.093,.407,.161,0,volta,40);
  arco(F,bronze,2.203,.085,.354,.176,0,volta,40);
  for(let i=0;i<40;i++){
    F.em(0,0,0,0,0,i*volta/40);
    if(i===20){
      joia(F,bronze,0,2.605,.889,.284,.351,.428);
      joia(F,mel,0,2.605,1.097,.202,.273,.144);
      joia(F,cobalto,0,2.605,1.176,.108,.162,.092);
    }else if(i%5===0){
      recorte(F,bronze,0,0,.343,[[-.225,2.528],[0,2.087],[.221,2.52],[.161,2.744],[-.117,2.753]],.454,.098,.32);
      joia(F,cobre,0,2.468,.569,.161,.295,.126);
      joia(F,prata,0,2.466,.633,.06,.113,.071,.08);
      recorte(F,cobre,0,0,-.231,[[-.137,2.593],[.146,2.581],[.066,3.085],[-.076,3.093]],.232,.072,.27);
      disco(F,mel,0,3.079,-.123,.087,.108,8,.2);
    }else{
      placa(F,i%2?cobre:mel,0,2.426,.438,.045,i%2?.134:.207,.041,0,.32);
      if(i<15||i>25)placa(F,cobre,0,3.017,-.088,.046,i%2?.208:.126,.095,0,.31);
    }
    F.sai();
  }
  // Duas lâminas de prata e a placa de referência sobre a abertura do alto.
  joia(F,bronze,0,2.95,.019,.228,.459,.334);
  joia(F,mel,0,2.986,.172,.155,.376,.175);
  joia(F,mar,0,3.017,.256,.08,.207,.064,.09);
  F.em(0,0,0,PI/2);
  // Convexidade rala no meio e quebra de cor curta sob o bisel de vidro turquesa.
  F.lofa([[-.501,.087],[-.475,1.524],[-.338,2.24],[.202,2.256],[.309,2.19],[.36,2.116],
    [.407,2.039],[.431,1.947],[.469,1.724],[.496,1.373],[.509,.831],[.513,.143]],40,
    {cores:(j,i)=>[[basalto,noite,'223e5b','2e98b8','7effff','17cbec','0986a6','123659',
      '101e39','090d1b','060919'][j],j<3?.17:.24,j>=3&&j<=6?.23:0]});
  F.sai();
  arco(F,mar,2.108,.065,.362,.065,0,volta,40,.14,.29);
  arco(F,'c7ffff',2.036,.054,.412,.038,.616,1.532,7,.16,.21);
  arco(F,'4792c1',1.889,.046,.44,.042,3.213,4.311,8,.19,.06);
  // Cobertura externa e tirantes vistos por trás da lente.
  disco(F,noite,0,0,-.492,2.294,.167,20,.18);
  arco(F,cobre,2.547,.162,-.459,.171,0,volta,32,.31);
  arco(F,bronze,1.815,.155,-.543,.167,0,volta,24);
  disco(F,bronze,0,0,-.621,.729,.202,12,.21);
  disco(F,cobre,0,0,-.737,.555,.145,12,.21);
  disco(F,basalto,0,0,-.799,.357,.106,12,.25);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,0,i*PI/3);
    recorte(F,basalto,0,0,-.579,[[-.155,.552],[.166,.559],[.144,2.423],[-.137,2.418]],.147,.074,.19);
    disco(F,cobre,0,1.811,-.651,.123,.104,8,.32);
    F.sai();
  }
  F.sai();
  folha(F);
}

function grua(F,d){
  F.em(3.055*d,0,0);
  F.lofa([[.563,.731,.901],[.839,.747,.892],[.976,.628,.768],[1.204,.571,.684],[1.295,.526,.614],
      [1.42,.472,.588],[2.926,.309,.481,.251*d],[3.064,.351,.46,.274*d],
      [3.27,.436,.547,.31*d],[3.65,.443,.587,.344*d],[3.913,.427,.527,.363*d],
      [4.092,.304,.478,.417*d],[4.225,.295,.451,.469*d],[4.71,.211,.297,.576*d],
      [5.248,.193,.216,.692*d],[5.79,.021,.053,.774*d]],8,
    {e:2.614,cores:j=>[[basalto,gelo,perola,cobre,noite,perola,cobre,cobalto,basalto,gelo,cobre,
      cobalto,perola,gelo,prata][j],.137]});
  // Alavanca presa à forquilha. Contra-arco aberto na direção do zênite.
  F.em(.31*d,3.687,.548);
  disco(F,bronze,0,0,0,.436,.216,12,.22);
  disco(F,cobre,0,0,.154,.354,.175,10,.29);
  disco(F,cobalto,0,0,.243,.237,.093,10,.19);
  joia(F,prata,0,0,.302,.097,.174,.116,.09);
  F.sai();
  linha(F,bronze,[.243,.178,.127,.105,.02],[[0,.956,.057],[-.451*d,1.204,.071],
      [-1.462*d,1.457,.108],[-1.852*d,1.857,.094],[-1.988*d,2.124,.092]],7,.21);
  linha(F,cobre,.076,[[.327*d,3.97,.108],[.307*d,4.621,.142],[.185*d,5.132,.108],
      [-.383*d,5.671,.089],[-.798*d,5.953,.083]],6,.27);
  F.em(0,0,.542,0,0,-d*.142);
  joia(F,cobre,-.208*d,1.975,.003,.276,.709,.201);
  joia(F,cobalto,-.208*d,1.984,.118,.174,.472,.104);
  joia(F,prata,-.208*d,1.987,.172,.089,.249,.079);
  F.sai().sai();
}

// Única folha da clareira de Mírnalor. O pecíolo ficou preso por baixo da trava do aro.
function folha(F){
  linha(F,'705326',.056,[[1.508,2.143,.475],[1.681,2.134,.667],[1.856,2.236,.751],[1.961,2.174,.772]],6);
  linha(F,mel,.051,[[1.56,2.295,.328],[1.53,2.214,.657],[1.643,2.036,.731],[1.76,1.875,.669],[1.863,1.849,.463]],6,.31);
  const folhas=[
    [1.902,2.235,.811,.043,.056],[2.004,2.137,.88,.224,.282],
    [2.074,1.987,.964,.35,.571],[2.16,1.878,1.023,.404,.489],
    [2.204,1.734,1.079,.549,.64],[2.271,1.582,1.146,.461,.515],
    [2.318,1.447,1.188,.511,.527],[2.42,1.283,1.214,.384,.354],
    [2.548,1.075,1.252,.323,.259],[2.678,.893,1.264,.183,.109],
    [2.847,.689,1.172,.019,.011]
  ];
  const vol=folhas.map(([x,y,z,a,b])=>[
    [x-a,y-a*.4,z-.212*a],[x,y,z-.195],[x+b,y+b*.399,z+.057*b],[x,y,z]]);
  F.pele(vol,{cores:(j,i)=>[(i<2?'287840':i===2?
    ['478f39','65ba43','7dc640','72b542','61a83b','479339','59a736','87bf37','9fc83e','b6d855'][j]:
    ['36813e','3d9847','4fad4d','3c9848','298746','247b47','328749','4a9b4a','75b849','90bd41'][j]),.045,.12]});
  linha(F,'deee70',u=>.041-u*.026,vol.map(p=>p[3]),5,.04,.135);
  for(const i of [2,4,6,8]){
    linha(F,'bce464',.019,[vol[i][3],vol[i+1][0]],4,.04,.141);
    linha(F,'c7f066',.02,[vol[i][3],vol[i+1][2]],4,.04,.158);
  }
}
})(window.BT);
