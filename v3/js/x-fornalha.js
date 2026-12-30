// Zahrak · Vidro vulcânico. Marcos estáticos em metros, fachada voltada para +Z.
(function (BT) {
'use strict';
const {PI,cos,sin} = Math, lados = [-1,1];
const noite='232331', basalto='3d3943', corte='615965', cinza='81777b',
      fuligem='181720', ferro='343444', aco='777481', cobre='ac5730',
      bronze='d48a4b', ouro='f8be67', argila='ac412e', telha='dc6040',
      calor='f74a16', brasa='ffaa32', vidro='82d5df', prata='ceeff2';

// Fiadas com quinas cortadas. Cada seção traz altura, largura, fundo e chanfro.
function talha(F,cor,x,z,secoes,m=0,b=0) {
  F.cor(cor,m,b).pele(secoes.map(([y,w,d,r=.12,s=r])=>{
    const u=w/2,v=d/2;
    return [[r-u,v],[u-r,v],[u,v-s],[u,s-v],[u-r,-v],[r-u,-v],[-u,s-v],[-u,v-s]]
      .map(([i,j])=>[x+i,y,z+j]);
  }));
}
function caixa(F,c,x,y,z,w,h,d,m=0,b=0) {
  F.em(x,y,z).cor(c,m,b).caixa(w,h,d,0).sai();
}
function placa(F,c,x,y,z,p,d,m=.2,b=0,chanfro=.06) {
  F.em(x,y,z).cor(c,m,b).chapa(p,d,chanfro).sai();
}
function haste(F,c,p,r,m=.3,b=0,n=6) {
  F.cor(c,m,b).curva(p,r,n);
}
function disco(F,c,x,y,z,r,t,m=.35,b=0,n=12) {
  F.em(x,y,z,PI/2).cor(c,m,b).giro([[r,-t/2],[r,t*.27],[r*.87,t/2]],n).sai();
}
// O perfil percorre a seção de fora para dentro, deixando o vão desimpedido.
function aro(F,c,x,y,z,r,R,t,m=.4,b=0,n=24,vertical=true) {
  const anel=(q,h)=>Array.from({length:n},(_,i)=>{
    const a=(i+.5)*2*PI/n;
    return [sin(a)*q,h,cos(a)*q];
  });
  const A=anel(R,-t/2);
  F.em(x,y,z,vertical?PI/2:0).cor(c,m,b)
    .pele([A,anel(R,t/2),anel(r,t/2),anel(r,-t/2),A],{t0:0,t1:0}).sai();
}
function aduelas(F,x,y,z,r,R,t,n,cores) {
  for(let i=0;i<n;i++){
    const u=PI*(i+.018)/n, v=PI*(i+.982)/n;
    const chave=2*i===n-1, q=R+(chave?.19:0);
    placa(F,cores[i%cores.length],x,y,z+(chave?.06:0),
      [[r*cos(u),r*sin(u)],[q*cos(u),q*sin(u)],[q*cos(v),q*sin(v)],[r*cos(v),r*sin(v)]],t,.14,0,.09);
  }
}
function losango(F,c,x,y,z,w,h,d,m=.4,b=0) {
  placa(F,c,x,y,z,[[0,-h/2],[w/2,0],[0,h/2],[-w/2,0]],d,m,b,.22);
}

// I · Oficina de Irsara. O fole recebe ar pelo lado esquerdo da boca.
function fole(F) {
  F.em(-4.59,0,.54);
  talha(F,basalto,0,0,[[-.09,2.4,2,.25],[.3,2.42,2.02,.28],[.7,1.76,1.52,.19],[1.22,1.64,1.43,.18]]);
  talha(F,cobre,0,0,[[1.14,1.7,1.52,.25],[1.29,2.57,1.91,.31],[1.47,2.57,1.91,.31]],.35);
  // Cinco dobras de couro, presas às duas tábuas.
  const s=[[1.43,1.97,1.5,.34]];
  for(let i=0;i<5;i++){
    const y=1.44+i*.32, w=.18*sin((i+.5)*PI/5);
    s.push([y+.15,2.38+w,1.78+w,.39],[y+.32,1.99,1.47,.32]);
  }
  talha(F,'78342c',0,0,s,.07);
  talha(F,bronze,0,0,[[2.99,2.64,2,.37],[3.16,2.63,2,.37],[3.23,2.34,1.75,.25]],.38);
  haste(F,cobre,[[.73,1.45,0],[1.65,1.45,0],[1.93,1.86,-.36],[2.45,1.92,-.41]],[.32,.28,.24,.2]);
  for(const d of lados){
    haste(F,ferro,[[.85,1.26,d*.76],[.88,3.33,d*.74]],[.107,.14]);
    disco(F,ouro,.88,3.27,d*.79,.115,.18);
  }
  haste(F,ferro,[[1.04,3.27,0],[-1.22,3.55,0],[-2.02,3.94,0]],[.15,.17,.11]);
  haste(F,bronze,[[-1.87,3.87,0],[-2.33,4.09,0]],.147);
  F.sai();
}
function bigorna(F,p) {
  p.bigorna=[4.95,1.31,2.54];
  F.em(4.95,0,2.54);
  talha(F,basalto,0,0,[[-.105,1.85,1.3,.21],[.45,1.7,1.18,.19],[.52,1.54,1.12,.15]]);
  talha(F,ferro,0,0,[[.46,1.84,1.18],[.61,1.84,1.18],[.82,.99,.71],[.93,.98,.68],[1.13,2,.93]],.46);
  talha(F,aco,0,0,[[1.08,2.14,1.06],[1.26,2.14,1.06],[1.31,2.05,1,.042]],.45);
  haste(F,aco,[[-.93,1.146,0],[-1.32,1.17,0],[-1.93,1.27,0]],[.157,.119,.022],.38,0,8);
  losango(F,bronze,0,.8,.38,.33,.35,.128);
  F.sai();
}
function pinca(F,d) {
  // As duas hastes convergem na cavilha, com a lente apoiada nas garras curvas.
  F.em(d*.86,2.32,1.03);
  disco(F,'e66b33',0,0,0,.618,.23,.22,.61,16);
  disco(F,'ff9548',0,0,.12,.514,.12,.23,.65,16);
  aro(F,ouro,0,0,.105,.51,.607,.116,.36,.24,16);
  for(const q of lados){
    haste(F,ferro,[[q*.551,.27,.06],[q*.62,-.12,.08],[q*.47,-.428,.12],
      [-q*.041,-.95,.48],[-q*.166,-1.053,1.27]],[.105,.077,.07,.085,.053],.31);
    haste(F,cobre,[[-q*.149,-1.038,1.19],[-q*.22,-1.124,1.93]],.087);
  }
  disco(F,bronze,0,-.938,.494,.147,.212);
  haste(F,prata,[[-.32,.16,.176],[-.23,.29,.183],[.012,.384,.18]],[.028,.062,.022],.07,.74);
  F.sai();
}
function forno(F,p) {
  p.brasa=[0,2.23,1.03];
  talha(F,basalto,0,-.61,[[-.16,6.43,5.7,.69],[.35,6.34,5.62,.76],[.84,5.83,5.43,.71]]);
  talha(F,corte,0,-.02,[[.71,5.98,5.42,.53],[.96,6.17,5.71,.55],[1.09,5.96,5.56,.54]]);
  // Soleira de apoio das pinças e garganta em tijolo refratário.
  caixa(F,ferro,0,1.095,2.53,2.66,.126,.26,.47);
  talha(F,'6d3430',0,-1.47,[[.75,5.53,3.81,.69],[4.59,5.46,3.8,.72],[5.36,4.8,3.16,.59]]);
  caixa(F,'c93418',0,1.703,.385,3.67,1.37,.27,.04,.52);
  disco(F,calor,0,2.48,.445,1.808,.166,.03,.76,22);
  disco(F,brasa,0,2.143,.55,1.217,.133,.02,1.25,20);
  for(let i=-2;i<=2;i++) {
    const u=i*.48;
    placa(F,i%2?'ffba33':'ff9621',u,2.4,.552+i*.009,
      [[-.375,-.7],[.284,-.88],[.255,.375],[-.117,1.477-.164*Math.abs(i)+.094*sin(i*2.1)],[-.16,.47]],
      .091,.05,.83,.0);
  }
  for(const d of lados){
    talha(F,corte,d*2.212,.297,[[.96,1.04,1.32,.16],[2.59,.87,1.32,.16]]);
    cinta(F,d*2.202,2.39,.372,1.05,.219,1.45,bronze);
    pinca(F,d);
  }
  aduelas(F,0,2.487,.564,1.73,2.38,1.045,11,['834336','b55235','924033']);
  // Cinta da coifa e anel do fole.
  talha(F,noite,0,-1.137,[[4.39,5.55,4.04,.78],[4.76,5.84,4.45,.85],[5.11,5.57,4.28,.86]],.14);
  talha(F,bronze,0,-1.152,[[4.98,5.71,4.39,.8],[5.19,5.76,4.45,.81]],.39);
  talha(F,argila,0,-1.163,[[5.12,5.68,4.43,.8],[6.14,4.66,3.95,.89],[7.45,2.53,2.45,.53]]);
  F.em(0,0,-1.17);
  F.cor(basalto).giro([[1.57,7.15],[1.44,7.98],[1.265,10.25],[1.47,10.77]],10,{t1:0});
  for(const y of [7.36,10.24]) aro(F,bronze,0,y,0,1.17,y<9?1.65:1.54,.274,.43,0,10,false);
  aro(F,noite,0,10.86,0,1.044,1.67,.57,.26,0,10,false);
  aro(F,cobre,0,11.19,0,1.08,1.68,.152,.35,0,10,false);
  F.cor(calor,.01,.8).giro([[1.25,10.593],[1.251,10.631]],10);
  F.sai();
  // Insígnia do Círculo dos Moldadores. Martelo sobre chama de quatro pontas.
  disco(F,cobre,0,6.08,.686,1.068,.636,.34);
  disco(F,noite,0,6.08,1.014,.921,.26,.13);
  for(const i of [-1.5,-.5,.5,1.5]){
    const u=i*.265;
    placa(F,i<0?telha:brasa,0,6.08,1.15,
      [[u*.68,-.6],[u-.151,-.02],[u*1.33,.839-Math.abs(u)],[u+.104,.017]],.112,.21,.42);
  }
  F.em(0,6.06,1.236,0,0,-.79);
  caixa(F,ouro,0,-.107,0,.132,1.26,.12,.37);
  caixa(F,ouro,0,.401,0,.78,.323,.17,.36);
  F.sai();
  for(const d of lados) {
    haste(F,ferro,[[d*1.6,5.93,-1.85],[d*2.31,6.443,-1.85],[d*4.83,5.46,-1.85]],.284);
    alpendre(F,d);
  }
  fole(F);
  bigorna(F,p);
}
function cinta(F,x,y,z,w,h,d,c) {
  F.em(x,y,z).cor(c,.29).caixa(w,h,d,.045).sai();
}
function alpendre(F,d) {
  const x=d*6.545;
  for(const z of [-2.51,2.31]){
    talha(F,basalto,x,z,[[-.137,1.27,1.36,.19],[.53,1.14,1.24,.19],[1.13,.79,.84,.12],
      [4.62,.733,.74,.14],[5.19,1.01,.95,.15]]);
    for(const y of [.67,4.45,4.81])
      cinta(F,x,y,z,1.25,.167,1.28,y<1?cobre:bronze);
    haste(F,ferro,[[x,3.77,z],[d*5.18,5.84,z]],.166);
  }
  // Duas águas de argila ladeiam a chaminé. Cada fiada avança sobre a inferior.
  F.em(d*4.66,5.92,-.155,0,0,-d*.353);
  caixa(F,noite,0,-.1,0,5.192,.414,6.234,.12);
  for(let i=0;i<5;i++){
    const x=d*(i-2)*1.016;
    F.em(x,.23,0,0,0,d*.128);
    caixa(F,[argila,'bc4b34','cb5037'][i%3],0,0,0,1.195,.294,6.497-i*.031);
    F.sai();
  }
  for(const z of [-3.199,3.151])cinta(F,0,.032,z,5.365,.39,.275,cobre);
  for(let i=0;i<6;i++)disco(F,ouro,d*(i-2.5)*.9,.043,3.29,.082,.102);
  F.sai();
  const u=d*6.554;
  // Lanternas ígneas sobre os gonzos das colunas dianteiras.
  losango(F,cobre,u,3.59,2.689,.72,1.327,.31);
  losango(F,brasa,u,3.59,2.867,.4,.881,.141,.08,1.33);
}


// II · A face da prata começa em z = -2,44 e avança até a borda côncava.
function espelho(F) {
  const raios=[0,.96,1.88,2.47], z=[0,.044,.221,.411], n=24;
  const cores=[['c2edf0','91c5d8','658ea9'],['a3d6df','80b8cf','4e7d9a'],
               ['def9f9','97d1dc','6facc1'],['c6e3ef','91b7d8','627eab']];
  F.em(0,5.3,-2.44);
  disco(F,ferro,0,0,-.18,2.594,.318,.42,0,n);
  // Gomos de vidro martelado. A curvatura se lê nas mudanças de tom e de normal.
  for(let i=0;i<n;i++){
    const pt=(j,k)=>[raios[j]*cos(k*2*PI/n),raios[j]*sin(k*2*PI/n),z[j]];
    for(let j=0;j<3;j++){
      const c=cores[(i<3||i>20)?3:i<9?1:i<14?2:0][j];
      F.cor(c,.27,.22).quad(pt(j,i),pt(j+1,i),pt(j+1,i+1),pt(j,i+1));
    }
  }
  aro(F,ferro,0,0,.131,2.39,2.85,.894,.39,0,n);
  aro(F,ouro,0,0,.509,2.415,2.52,.233,.47,.18,n);
  aro(F,cobre,0,0,.269,2.741,2.985,.59,.37,0,n);
  for(let i=0;i<16;i++){
    F.em(0,0,0,0,0,i*PI/8);
    const tamanho=i%4===0?1.08:i%2===0?.68:.364;
    losango(F,bronze,0,2.802,.569,i%2?.22:.505,tamanho,.239,.45);
    if(i%4===0) losango(F,vidro,0,2.777,.712,.203,.436,.111,.19,.61);
    F.sai();
  }
  F.sai();
}

function ocular(F,d) {
  F.em(d*2.54,0,1.85);
  // Banco e mancais da lente. Os dentes do tambor ficam fora do disco do integrador.
  talha(F,noite,0,0,[[-.14,4.63,3.21,.66,.53],[.38,4.52,3.18,.49,.44],[.72,3.84,2.47,.46,.4]]);
  talha(F,bronze,0,0,[[.62,3.986,2.563,.41,.353],[.79,3.941,2.49,.46,.37]],.35);
  talha(F,corte,0,0,[[.74,3.76,2.28,.45,.345],[1.16,3.28,1.94,.39,.286],[1.59,2.11,1.42,.28,.213]]);
  talha(F,cobre,0,0,[[1.51,1.87,1.154,.13,.101],[1.81,1.54,1.27,.13,.107],[1.945,1.16,1.09,.135,.109]],.43);
  for(const s of lados) {
    haste(F,ferro,[[s*.97,.91,0],[s*1.807,2.242,0],[s*1.856,3.53,0]],[.322,.218,.249]);
    haste(F,bronze,[[s*1.26,1.379,.029],[s*1.396,1.581,.028]],.306);
    disco(F,cobre,s*1.803,3.51,0,.371,1.039,.49,0,8);
    disco(F,ouro,s*1.803,3.51,.542,.217,.166,.43,0,8);
  }
  const y=3.51;
  // Apótema de 1,23 m nos 32 lados interiores.
  const r=1.23/cos(PI/32);
  aro(F,bronze,0,y,0,r,1.482,.673,.46,0,32);
  aro(F,ferro,0,y,.02,1.456,1.714,.462,.42,0,32);
  aro(F,ouro,0,y,.274,1.429,1.507,.161,.35,.12,32);
  for(let i=0;i<20;i++){
    F.em(0,y,0,0,0,i*PI/10);
    if(i%5!==0)caixa(F,i%2?cobre:bronze,0,1.64,.172,.217,i%2?.21:.311,.278,.45);
    if(i%5===0){
      placa(F,cobre,0,0,.29,[[-.21,1.38],[0,1.262],[.21,1.38],[.13,1.81],[-.13,1.81]],.29,.37);
      disco(F,ouro,0,1.529,.439,.102,.086);
    }
    F.sai();
  }
  // Alavanca de ajuste no lado externo de cada conjunto.
  haste(F,cobre,[[d*1.835,y,-.048],[d*2.47,y,0],[d*2.989,2.858,.425]],[.199,.132,.087]);
  haste(F,ferro,[[d*2.867,3.009,.315],[d*3.293,2.491,.62]],.145);
  disco(F,bronze,d*2.467,y,0,.169,.359);
  losango(F,cobre,0,1.08,.951,.799,.689,.447);
  losango(F,vidro,0,1.08,1.181,.314,.34,.102,.19,.69);
  F.sai();
}
function lentes(F,p) {
  p.espelho=[0,5.3,-2.44];
  p.juntas=lados.map(d=>[3.7*d,5.25,-2.4,6.4]);
  talha(F,basalto,0,-2.48,[[-.15,14.21,3.65,.65],[.52,14.21,3.61,.58],[.96,13.61,3.21,.51]]);
  talha(F,noite,0,-3.491,[[.73,9.15,1.632,.21],[8.56,8.65,1.594,.26],[9.14,7.42,1.45,.33]]);
  // As fendas são rebaixos contínuos entre os contrafortes e o bloco central.
  talha(F,'34313a',0,-3.336,[[.7,7,1.409,.25],[8.58,7,1.462,.198],[9.38,5.54,1.526,.269],
    [10.242,2.53,1.32,.37]],.21);
  for(const d of lados){
    caixa(F,fuligem,d*3.7,5.25,-2.704,.504,6.727,.551,.18);
    for(const s of lados){
      haste(F,corte,[[3.7*d+s*.255,1.799,-2.405],[3.7*d+s*.255,8.689,-2.398]],.094);
    }
    talha(F,ferro,d*4.752,-3.012,[[.63,1.828,2.3,.174],[7.994,1.674,2.264,.177],[9.385,1.499,1.923,.203],
      [10.158,.467,1.234,.179]],.24);
    talha(F,basalto,d*5.926,-2.742,[[.74,1.701,2.8,.331],[5.961,1.586,2.374,.325],[7.421,.715,1.961,.249]]);
    talha(F,cobre,d*4.743,-3.019,[[7.978,1.827,2.434,.22],[8.427,1.754,2.395,.249]],.38);
    talha(F,cobre,d*6.038,-2.065,[[.643,1.89,2.573,.273],[1.155,1.898,2.623,.312],[1.506,1.727,2,.226]],.29);
    talha(F,basalto,d*6.119,-1.822,[[1.322,1.603,2.331,.25],[2.1,1.417,2.042,.246],
      [5.189,.914,1.447,.226],[6.085,.474,1.189,.182]]);
    losango(F,cobre,d*4.761,5.971,-1.886,1.103,3.024,.45);
    losango(F,bronze,d*4.761,5.971,-1.666,.681,2.25,.274);
    losango(F,noite,d*4.761,5.971,-1.535,.441,1.274,.165);
    for(const y of [1.704,8.803])losango(F,bronze,d*3.7,y,-2.279,.534,.511,.512);
    // Os dois bancos correm sobre trilhos embutidos na rocha.
    talha(F,ferro,d*2.54,-.414,[[-.089,2.78,6.677,.327],[.213,2.516,6.233,.259]]);
    ocular(F,d);
  }
  losango(F,cobre,0,9.356,-2.378,2.026,2.813,.866);
  losango(F,vidro,0,9.356,-1.899,.756,1.871,.226,.21,.73);
  espelho(F);
}


// III · Véu de Zharad. O canal divide o piso, a pedra se une acima da queda.
function cume(F,x,y,z,r,h,escZ=1) {
  F.em(x,y,z,0,0,0,[r,h,r*escZ]);
  F.cor(noite).giro([[.799,-.08],[.934,.04],[.942,.127],[.856,.159]],12);
  F.cor(bronze,.38).giro([[.979,.087],[.959,.152]],12);
  F.cor(argila,.18).giro([[.832,.144],[.996,.331],[.958,.478],[.779,.597],[.297,.773],[.093,.858]],12);
  F.cor(cobre,.43).giro([[.348,.744],[.166,.816],[.079,.972],[.009,1.117]],8);
  F.cor(ouro,.43).giro([[.088,.901],[.161,.912],[.147,.957],[.081,.978]],8);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,i*PI/3);
    haste(F,cobre,[[0,.146,.816],[0,.339,.969],[0,.48,.926],[0,.598,.764],[0,.776,.277]],
      [.027,.035,.029,.024,.015],.29,0,5);
    F.sai();
  }
  F.sai();
}
function chamaBranca(F,x,y,z,r) {
  F.em(x,y,z,0,0,0,r);
  talha(F,basalto,0,0,[[-.37,1.33,.897],[.025,2.349,1.32],[.187,2.473,1.397]]);
  talha(F,bronze,0,0,[[.112,2.566,1.515],[.264,2.739,1.61]],.45);
  talha(F,cinza,0,0,[[.178,2.089,1.16],[.357,1.714,.997],[.433,.952,.716]]);
  F.cor('ffe9ac',.07,1.12).lofa([[.294,.39,.25],[.861,.63,.43,-.07],[1.226,.486,.395,-.18],
    [1.92,.265,.197,.069],[2.677,.009,.007,-.148]],6);
  for(const d of lados) {
    F.cor('ffb457',.07,.95).lofa([[.341,.16,.127,.39*d],[.71,.259,.213,.569*d],
      [1.075,.146,.127,.742*d],[1.59+.143*d,.024,.017,.698*d]],5);
  }
  F.sai();
}
function torreVotiva(F,d,traseira) {
  const h=traseira?13.8:10.56;
  F.em(d*9.84,0,traseira?-3.58:3.77);
  talha(F,noite,0,0,[[-.177,4,4,.647],[.58,3.958,3.971,.544],[1.139,3.412,3.477,.522],
    [2.117,3.319,3.287,.53],[2.84,2.759,2.693,.386]]);
  talha(F,corte,0,0,[[1.772,3.5,3.497,.523],[2.089,3.531,3.504,.55],[2.4,3.211,3.204,.491]]);
  talha(F,basalto,0,0,[[2.276,2.99,2.94,.431],[h-1.34,2.42,2.47,.397],
    [h-.53,3.437,3.343,.556],[h,3.461,3.356,.576]]);
  for(const y of [2.53,h-.547]){
    const r=y>3?3.642:3.169;
    talha(F,cobre,0,0,[[y-.129,r,r,.534],[y+.133,r,r,.522]],.439);
  }
  for(const s of lados) {
    haste(F,corte,[[s*1.047,2.348,1.442],[s*.865,h-1.208,1.202]],[.172,.114]);
  }
  losango(F,ferro,0,h*.57,1.331,1.46,5.047,.38);
  losango(F,bronze,0,h*.57,1.531,.991,3.791,.276);
  losango(F,brasa,0,h*.57,1.685,.5,2.463,.182,.17,1.01);
  if(traseira) cume(F,0,h,0,1.906,3.724);
  else {
    F.cor(noite,.07).giro([[1.763,h-.199],[1.639,h+.417],[1.311,h+.93],[.6,h+1.14]],8);
    chamaBranca(F,0,h+.926,0,1.173);
  }
  F.sai();
}

function naves(F,d) {
  torreVotiva(F,d,true);
  torreVotiva(F,d,false);
  // A galeria lateral sobe do pátio às torres da montanha.
  const x=9.84*d;
  haste(F,noite,[[x,9.08,4],[x,9.66,2],[x,11.866,-2.16],[x,12.026,-3.58]],.874,.18,0,8);
  haste(F,cobre,[[x,9.58,3.471],[x,10.267,2.083],[x,12.528,-2.137],[x,12.79,-3.679]],.526,.27,0,8);
  // O intradorso deixa altura contínua de 7,2 m para avistar a câmara.
  const u=d*6.17;
  F.em(u,7.415,-3.54);
  const v=(r,t,z)=>[cos(t)*r,sin(t)*r,z];
  F.cor(noite);
  for(let i=0;i<12;i++){
    const a=i*PI/12, b=(i+1)*PI/12;
    F.quad(v(2.901,a,.898),v(2.901,b,.898),v(2.901,b,-.898),v(2.901,a,-.898));
    F.quad(v(2.901,b,.898),v(2.901,a,.898),v(3.619,a,.898),v(3.619,b,.898));
    F.quad(v(2.901,a,-.898),v(2.901,b,-.898),v(3.619,b,-.898),v(3.619,a,-.898));
    F.quad(v(3.619,a,-.898),v(3.619,b,-.898),v(3.619,b,.898),v(3.619,a,.898));
  }
  aduelas(F,0,0,.919,2.775,3.747,.876,11,[corte,basalto,'514c58']);
  aduelas(F,0,0,-.917,2.781,3.712,.688,11,[corte,basalto]);
  losango(F,cobre,0,3.288,1.411,.842,1.756,.383);
  losango(F,brasa,0,3.288,1.584,.391,.886,.204,.12,.67);
  F.sai();
  // Balcão de pedra sobre a arcada.
  talha(F,noite,u,-3.569,[[10.716,6.604,2.356,.451],[11.465,6.832,2.598,.41],
    [11.833,7.154,2.821,.483]]);
  talha(F,cobre,u,-3.598,[[11.531,7.174,2.815,.428],[11.746,7.364,3.021,.501]],.32);
  for(const s of lados){
    const a=u+s*1.854;
    talha(F,basalto,a,-3.606,[[11.717,.972,1.853,.24],[12.111,.984,1.869,.22],[12.949,.376,1.178,.118]]);
  }
}
function veu(F,p) {
  p.queda=[0,11.8,-1.9,2.4];
  for(const d of lados){
    naves(F,d);
    const x=2.627*d;
    talha(F,noite,x,-3.64,[[-.148,2.184,4.024,.375],[.876,2.157,3.955,.399],[1.681,1.932,3.484,.271],
      [7.163,1.847,3.389,.343],[8.731,1.754,3.379,.291],[12.757,2.181,3.573,.314],
      [14.791,2.142,3.619,.393]]);
    for(const y of [1.227,7.533,12.647])
      talha(F,corte,x,-3.622,[[y-.51,2.031,3.673,.348],[y-.223,2.248,3.932,.381],[y+.122,2.23,3.91,.362]]);
    talha(F,bronze,x,-3.609,[[7.029,2.269,3.811,.314],[7.206,2.274,3.878,.328]],.439);
    talha(F,basalto,x,-2,[[1.318,1.266,1.038,.216],[2.567,.931,1.093,.159],
      [6.267,.797,.964,.115],[7.084,1.163,1.013,.17]]);
    losango(F,cobre,x,4.365,-1.51,.935,3.727,.396);
    losango(F,calor,x,4.365,-1.325,.49,2.519,.248,.11,.85);
    losango(F,corte,x,9.988,-1.912,1.827,4.831,.634);
    losango(F,cobre,x,9.983,-1.618,1.195,3.671,.342);
    losango(F,brasa,x,9.98,-1.473,.54,2.584,.263,.09,1.04);
  }
  talha(F,fuligem,0,-4.15,[[-.139,4.741,3.28,.437],[11.743,4.471,3.144,.261],[14.661,5.085,3.117,.247]]);
  // A peça horizontal termina exatamente na cota onde começa a cortina do integrador.
  talha(F,corte,0,-3.399,[[10.583,4.01,1.897,.372],[11.173,4.175,2.472,.341],
    [11.696,4.649,2.969,.305]]);
  caixa(F,calor,0,11.699,-2.981,2.4,.202,2.162,.03,.88);
  caixa(F,brasa,0,12.299,-2.649,2.679,1.184,.179,.09,.92);
  disco(F,calor,0,12.784,-2.585,1.356,.194,.07,.71,18);
  aduelas(F,0,12.741,-2.169,1.299,2.011,1.617,9,[cobre,bronze,cobre]);
  for(const d of lados) cinta(F,d*1.52,12.21,-2.224,.635,1.215,1.581,cobre);
  talha(F,basalto,0,-3.638,[[14.363,7.333,3.785,.565],[14.814,7.61,4.053,.686],[15.043,7.654,4.139,.831]]);
  talha(F,bronze,0,-3.683,[[14.67,7.719,4.227,.618],[14.867,7.898,4.297,.758]],.39);
  cume(F,0,15.013,-3.627,3.876,5.039,.562);
}


// Observatório da Cinza Estelar · torre da montanha vizinha.
function rotunda(F) {
  // Parede vazada nos dois setores dianteiros. Exterior, soleira, interior,
  // coroamento e duas ombreiras compõem um único volume aberto para a rua.
  const perfil=[[9.531,-.193,noite],[9.531,.693,basalto],[8.813,1.32,corte],
    [8.793,1.841,noite],[8.183,2.37,basalto],[7.731,8.414,ferro],[6.939,8.414,noite],
    [6.939,-.193,noite]];
  const pt=(i,j)=>{
    const [r,y]=perfil[j];
    return [r*sin(i*PI/8),y,r*cos(i*PI/8)];
  };
  for(let j=0;j<perfil.length;j++){
    const k=(j+1)%perfil.length;
    F.cor(perfil[j][2]);
    for(let i=1;i<15;i++) F.quad(pt(i,j),pt(i+1,j),pt(i+1,k),pt(i,k));
    if(j<5)for(const i of [1,15]) {
      const interno=q=>[6.939*sin(i*PI/8),perfil[q][1],6.939*cos(i*PI/8)];
      const face=[interno(j),pt(i,j),pt(i,k),interno(k)];
      F.quad(...(i===1?face:face.reverse()));
    }
  }
  F.cor(ferro,.15).giro([[7.892,8.214],[8.269,8.832],[8.29,9.442],
    [7.435,10.029],[7.267,15.561],[8.138,15.979]],16,{meio:0});
  for(const y of [8.821,15.662]) aro(F,cobre,0,y,0,7.206,y<9?8.439:7.819,.423,.35,0,16,false);
  for(let i=0;i<16;i++){
    F.em(0,0,0,0,(i+.5)*PI/8);
    // Janelas de cristal entre contrafortes escuros.
    placa(F,noite,0,12.757,7.124,[[-.936,-2.513],[.936,-2.513],[.891,1.247],
      [0,2.496],[-.891,1.247]],.574,.19);
    placa(F,Math.min(i,15-i)%2?brasa:vidro,0,12.757,7.457,[[-.417,-1.962],[.417,-1.962],
      [.402,1.171],[0,1.773],[-.402,1.171]],.189,.17,.69);
    cinta(F,0,10.483,7.376,2.186,.328,.725,cobre);
    if(i!==0&&i!==15) {
      if(Math.min(i,15-i)%2) {
        talha(F,noite,0,8.397,[[-.184,2.664,3.16,.469,.388],[1.841,2.259,2.834,.398,.354],
          [2.613,1.753,2.364,.39,.298],[7.358,1.627,1.227,.277,.208],[8.117,1.325,.779,.219,.163]]);
        talha(F,corte,0,8.873,[[1.156,2.637,2.036,.338,.259],[1.65,2.436,1.955,.283,.247]],.12);
        losango(F,cobre,0,4.541,9.293,1.321,3.825,.666);
        losango(F,bronze,0,4.541,9.61,.624,2.395,.272);
      } else {
        losango(F,noite,0,5.245,7.795,2.084,4.565,.855);
        losango(F,brasa,0,5.245,8.212,.596,2.812,.244,.21,.556);
      }
    }
    F.sai();
  }
  // Arcada da entrada e dois pilares de apoio.
  for(const d of lados){
    talha(F,basalto,3.36*d,7.392,[[-.114,2.281,3.281,.426,.294],[.883,2.277,3.173,.347,.27],
      [1.464,1.765,2.627,.328,.237],[5.597,1.65,2.457,.274,.216],
      [6.717,2.267,2.729,.363,.286],[8.147,1.862,2.357,.243,.197]]);
    for(const y of [1.624,5.53])cinta(F,d*3.367,y,7.548,1.999,.339,2.658,bronze);
    losango(F,cobre,d*3.367,3.615,8.661,1.161,3.51,.622);
    losango(F,vidro,d*3.367,3.615,8.974,.648,2.069,.252,.19,.82);
  }
  aduelas(F,0,5.36,7.597,2.532,3.568,2.529,11,[corte,basalto,corte,cobre]);
  losango(F,bronze,0,8.419,8.931,1.683,2.581,.613);
  losango(F,vidro,0,8.419,9.217,.909,1.727,.325,.17,.855);
}

function mirante(F) {
  F.cor(basalto).giro([[7.14,15.713],[9.18,16.283],[9.285,16.944],[8.719,17.258]],16);
  aro(F,bronze,0,16.943,0,8.115,9.367,.259,.43,0,16,false);
  F.cor(noite,.28).giro([[4.548,17.146],[4.038,18.237],[4.119,21.183],[5.377,21.789]],12);
  for(let i=0;i<12;i++){
    F.em(0,0,0,0,(i+.5)*PI/6);
    talha(F,ferro,0,7.217,[[17.032,2.078,1.976,.267,.192],[17.86,1.438,1.486,.244,.187],
      [20.456,1.233,1.231,.183,.201],[21.387,2.788,2.216,.35,.233],[22.017,3.097,2.67,.435,.348]]);
    for(const y of [17.726,20.777]) anelPilar(F,y);
    losango(F,cobre,0,19.334,4.019,1.332,4.018,.79);
    losango(F,vidro,0,19.334,4.355,.713,2.839,.322,.25,.935);
    F.sai();
  }
  F.cor(noite,.21).giro([[7.826,21.333],[9.393,21.987],[9.573,22.357],
    [9.694,23.421],[8.796,23.996]],16);
  aro(F,cobre,0,22.218,0,8.964,9.669,.447,.47,0,16,false);
  aro(F,ouro,0,23.464,0,8.977,9.758,.28,.47,0,16,false);
}
function anelPilar(F,y) {
  cinta(F,0,y,7.247,1.846,.272,1.721,bronze);
}


// Oito pétalas independentes. Cada nervura nasce num munhão do anel do teto,
// arqueia para fora e carrega um espelho voltado ao céu na face interna.
function petala(F,i) {
  F.em(0,0,0,0,(i+.5)*PI/4);
  const alta=i%4===1||i%4===2;
  const ponta=alta?32.073:28.667;
  const contorno=[
    [22.688,8.241,1.734,.82],[24.617,9.248,2.421,.931],
    [alta?27.229:26.113,10.369,3.128,.79],
    [alta?29.392:27.574,12.261,2.487,.612],
    [ponta,14.351,.125,.079]
  ];
  const secao=([y,z,w,t])=>[[-w,y,z],[0,y,z+t],[w,y,z],
    [w*.878,y,z-.373],[0,y,z-t-1.016],[-w*.878,y,z-.373]];
  F.cor(ferro,.41).pele(contorno.map(secao),{cores:(j,k)=>[
    k<2?(j===3?cobre:k===0?'464253':'5e6174'):
    k===2||k===5?bronze:k===3?'87b8cf':'bee8e9',.36,k===3||k===4?.255:0]});
  // Dobradiça com dois anéis e nervuras de bronze.
  haste(F,cobre,[[-2.694,23.178,8.795],[2.694,23.178,8.795]],.82,.49,0,8);
  for(const d of lados){
    haste(F,ouro,[[d*2.096,23.178,8.795],[d*2.592,23.178,8.795]],.938,.37,0,8);
    haste(F,bronze,contorno.map(([y,z,w])=>[w*d,y,z]),[.178,.209,.212,.17,.076],.53);
  }
  haste(F,cobre,contorno.map(([y,z,w,t])=>[0,y,z+t]),[.297,.334,.292,.204,.082],.47);
  disco(F,bronze,0,23.287,9.502,.694,.858,.37,.09,8);
  disco(F,vidro,0,23.287,9.903,.333,.253,.18,.777,8);
  F.sai();
}
function cristal(F,p) {
  p.cristal=[0,30,0];
  F.cor(cobre,.41).giro([[5.393,23.661],[5.611,24.294],[4.054,24.87],
    [3.232,25.223],[2.466,26.827]],12);
  aro(F,ouro,0,25.06,0,2.729,3.919,.237,.47,0,12,false);
  aro(F,bronze,0,26.77,0,2.033,2.696,.455,.43,0,12,false);
  const tons=[['386499','6a9cc7','85d5d9'],['59abc2','83eef3','4d9dc6'],
              ['a7fbfa','6dcbf0','d3fff5'],['b7f5f1','8aeeff','e6ffff']];
  F.cor(vidro,.17,1).lofa([[26.251,1.137],[28.261,2.595],[31.125,2.893],[33.513,1.635],[35.846,.039]],7,
    {cores:(j,k)=>[tons[j][(k+j)%3],.19,.508+.145*j]});
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,(i+.5)*PI/3);
    F.cor(ferro,.38).lofa([[24.256,1.042,.719,0,3.376],[25.879,.783,.457,0,3.116],
      [27.839,.331,.361,0,2.682],[29.37,.031,.054,0,2.495]],6);
    haste(F,bronze,[[0,24.479,3.93],[0,25.79,3.576],[0,27.631,3.052],[0,29.26,2.552]],
      [.183,.184,.132,.054],.43);
    F.sai();
  }
}
function observatorio(F,p) {
  rotunda(F);
  mirante(F);
  for(let i=0;i<8;i++) petala(F,i);
  cristal(F,p);
}

BT.MARCOS.fornalha = BT.MARCOS.x16 = function (cen,F,p) {
  if(p.k==='forno') forno(F,p);
  if(p.k==='lentes') lentes(F,p);
  if(p.k==='veu') veu(F,p);
  if(p.k==='observatorio') observatorio(F,p);
};
})(BT);
