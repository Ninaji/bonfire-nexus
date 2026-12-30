// Tremaynor III. Geometria do escaler e dos Afogados Inquietos.
(function(B){
'use strict';
const {Forma,TIPOS,POSE,suave,lim}=B;

const {tronco,bracos,pernas,braco,perna}=B.PECAS;
const h=Math.PI/2,pi=Math.PI,lados=[-1,1],u=v=>suave(lim(v,0,1));
const breu='171728',roxo='26223b',cobre='995029',latao='e1a14e',ouro='ffdb88',bruma='59edda',
  mogno='8a433c',tinta='711638',vermelho='b3283a',piche='2d1721',ferro='363653',aco='53526a';
const caixa=(f,x,y,z,w,a,d,b=0)=>f.em(x,y,z).caixa(w,a,d,b).sai();
const disco=(f,x,y,z,r,t,n=10)=>f.em(x,y,z,h).giro([[r,-t*.5],[r,t*.5]],n).sai();
// Tecido da rede de pesca no dorso. A curva de cada corda segue o casaco.
function rede(f,alga){
  const ponto=(a,b)=>[.57*(a-.5),.399-.605*b,-.174-.148*b+.077*Math.pow(a*2-1,2)];
  f.osso(1).cor('a6aa71');
  for(const s of lados)for(let i=-4;i<4;i++){
    const pts=[];
    for(let j=0;j<=4;j++){
      const a=(j+i+1)/5;
      if(a>=0&&a<=1)pts.push(ponto(s===1?a:1-a,j/4));
    }
    if(pts.length>1)f.curva(pts,.009,4);
  }
  for(let i=0;i<6;i++){
    const [x,y,z]=ponto(i/5,1);
    f.em(x,y,z).cor(i%2?'af7743':'dfbd73').bola(.025,.031,.026,5,3).sai();
    if(i===1||i===3||i===5){
      const a=.095+.053*i;
      f.cor(alga,.16).curva([[x,y,z],[x-.027,y-.068,z-.028],[x+.024,y-a*.61,z-.063],[x-.048,y-a,z-.093]],[.016,.037,.025,.002],5,{ach:.52});
    }
  }
}
// Painel da âncora. Os quatro uniformes têm as mesmas faces, mesmo nas partes sem tinta.
function distintivo(f,cor,marca){
  f.osso(5).em(.047,.02,0,0,.73,-.12).cor(breu).caixa(.232,.228,.19,.035);
  f.em(0,-.001,.097).cor(cor).chapa([[-.109,.078],[.109,.078],[.094,-.06],[0,-.131],[-.094,-.06]],.019,.05);
  f.cor(marca);
  disco(f,0,.039,.014,.023,.008,7);
  f.cor(cor);disco(f,0,.039,.019,.010,.005,7);
  f.cor(marca);
  ancora(f);
  f.sai().sai();
}
function ancora(f){
  pinta(0,-.026,.021,.11,.012);
  pinta(0,.004,.117,.019,.014);
  function pinta(x,y,w,a,z){caixa(f,x,y,z,w,a,.008)}
  f.curva([[-.069,-.04,.015],[-.047,-.066,.015],[0,-.086,.015],[.047,-.066,.015],[.069,-.04,.015]],.012,5);
  for(const s of lados)f.em(s*.072,-.039,.016).chapa([[-.02,-.01],[.02,-.01],[.005*s,.019]],.008).sai();
}
// Afogado Inquieto, inclusive os da Vigília. Uma só montagem com a mesma semente.
function afogado([pele,fundo,casaco,faixa,alga,luz,touca,marca]){
  const f=new Forma(606),m=TIPOS.band.m;
  tronco(f,m,{larg:1.1,roupa:[casaco],quadril:[breu]});
  pernas(f,m,{larg:1.08,calca:[roxo],canela:['45323b'],bota:['573439'],sola:'211a30'});
  bracos(f,m,{larg:1.24,manga:[casaco],ante:[pele,.21],mao:[pele,.22]});
  for(const s of lados){
    const p=perna(s);
    f.osso(p+1).cor('6d4041').lofa([[-.157,.089,.098,0,-.01],[-.065,.111,.119,0,-.01],[-.047,.098,.105]]);
    f.cor(cobre,.47).lofa([[-.133,.099,.108,0,-.01],[-.11,.104,.113,0,-.01]],8,{t0:0,t1:0});
    f.osso(braco(s)+1).cor(breu).lofa([[-.24,.076],[-.137,.092],[-.121,.079]]);
    f.cor(latao,.52).lofa([[-.224,.082],[-.201,.085]],8,{t0:0,t1:0});
    f.osso(braco(s)).cor(faixa).lofa([[-.22,.094],[-.173,.105],[-.152,.096]],8);
  }
  f.osso(0).cor(faixa).lofa([[-.043,.213,.172],[.09,.207,.16],[.116,.198,.152]],10,{e:3});
  f.cor(piche).em(0,.039,0,0,0,-.116).lofa([[-.031,.224,.175],[.036,.218,.171]],10,{e:3}).sai();
  // Lâmpada de plantão presa no cós.
  f.em(-.099,.03,.164,0,0,-.124).cor(cobre,.64).lofa([[-.107,.065],[-.09,.074],[.031,.07],[.064,.044]],6);
  f.cor(luz,.1,.21).lofa([[-.079,.075],[.012,.074]],6);
  f.cor(latao,.59);
  for(const s of lados)caixa(f,.04*s,-.034,.064,.015,.118,.015);
  f.sai();
  f.osso(1).cor(casaco).manto([[.41,.236,.148],[.225,.242,.176],[.04,.227,.201],[-.244,.304,.279]],1.57,4.76,10,{dentro:breu,barra:i=>.044*Math.cos(i*31)+.047*Math.sin(i*15)});
  f.cor(fundo).lofa([[.33,.166,.166],[.49,.099,.101]],8,{e:2.6});
  f.cor(faixa).lofa([[.342,.14,.161],[.392,.195,.197],[.443,.179,.18]],10);
  f.cor(touca).lofa([[.366,.181,.186],[.387,.199,.201]],10,{t0:0,t1:0});
  f.cor('b5a06a').curva([[-.23,.383,-.064],[-.227,.419,.036],[-.169,.359,.147],[-.048,.225,.199],[.168,.09,.14]],.024,5);
  for(const s of lados){
    f.cor(faixa).curva([[s*.183,.35,.133],[s*.12,.25,.17],[s*.093,.08,.151]],.016,5);
    for(let i=0;i<2;i++)disco(f.cor(latao,.63),s*.119,.14+.081*i,.158,.018,.024,6);
  }
  f.osso(3).cor(touca).lofa([[.09,.081],[.052,.16],[-.062,.171],[-.119,.137]],8,{e:3});
  f.cor(cobre,.4).lofa([[-.094,.155],[-.065,.175]],8,{e:3});
  for(let i=0;i<3;i++){
    f.cor('bbc687').curva([[-.132,.013,.119-i*.087],[-.091,.079,.113-i*.087],[.019,.099,.107-i*.087],[.119,.016,.107-i*.087]],.014,5);
    const z=.081-i*.079;
    f.cor(i===1?'2a9567':alga,.13).curva([[-.137,.07,z],[-.181,-.003,z+.025],[-.194,-.125,z-.015],[-.167,-.231-i*.031,z+.02]],[.017,.045,.038,.002],5,{ach:.55});
  }
  distintivo(f,casaco,marca);
  rede(f,alga);
  // Pele molhada e sombra da Lua Negra, dois olhos vazios sob a aba quebrada.
  f.osso(2).cor(pele,.22).lofa([[-.017,.082,.099,0,.042],[.062,.146,.152,0,.033],[.142,.175,.155,0,.022],[.244,.177,.166],[.314,.14,.133]],10,{e:3.4});
  f.cor(fundo).em(0,.034,.178,.175).chapa([[-.079,.017],[.069,.011],[.054,-.008],[-.03,-.015],[-.061,-.002]],.017).sai();
  f.cor(fundo,.27).em(0,.092,.179).chapa([[-.027,-.013],[.025,-.013],[.01,.042]],.046,.18).sai();
  for(const s of lados){
    f.em(.079*s,.145,.171,0,s*.31,s*.234);
    f.cor('111928').chapa([[-.067,.026],[ .065,.032],[.06,-.009],[.021,-.048],[-.042,-.035]],.031,.12);
    f.cor(luz,0,2.42).em(0,.001,.015).chapa([[-.049,.014],[.046,.024],[.032,-.012],[-.004,-.024],[-.038,-.013]],.015).sai();
    f.cor(fundo).em(0,.042,.016,0,0,s*.072).caixa(.14,.032,.03,.0047).sai();
    f.cor(luz,0,.47).em(.014,-.053,.008).chapa([[-.014,.018],[.003,.022],[.012,-.035]],.009).sai().sai();
    f.cor(fundo).em(.163*s,.141,.012).bola(.036,.069,.046,6,4).sai();
    f.cor('186453',.19).curva([[s*.137,.252,.046],[s*.166,.129,.074],[s*.151,.041,.061],[s*.173,-.031,.1]],[.051,.038,.044,.005],6);
    for(let i=0;i<3;i++){
      const x=s*(.105+.033*i),z=-.153+.05*i;
      f.cor(i===1?alga:'208259',.18).curva([[x,.251,z],[x+.034*s,.162,z-.051],[x,.081,z-.064],[x+.057*s,-.08-.036*i,z-.114]],[.027,.06,.039,.009],5,{ach:.55});
    }
  }
  f.em(0,.24,0,-.08,.02,-.123);
  f.cor(touca).lofa([[-.034,.185,.19],[.074,.192,.192],[.184,.145,.131],[.204,.097,.093]],10,{e:3});
  f.cor(faixa).lofa([[-.023,.191,.2],[.037,.205,.204]],10,{t0:0,t1:0});
  if(touca!=='bf193a'){
  // Tricórnio com a lua eclipsada. A aba é estreita junto à mão de ataque.
  const aba=[[-.331,.122],[-.167,.131],[-.104,.135],[.004,.163],[.115,.133],[.154,.135],[.347,.143],[.203,.008],[0,-.012],[-.211,.016]];
  f.em(0,.006,.163,.31);
  f.cor(touca).chapa(aba,.063,.117);
  f.cor(latao,.51).curva(aba.slice(0,7).map(([x,y])=>[x*.955,y-.012,.027]),.012,5);
  disco(f.cor(luz,0,.71),.004,.071,.038,.061,.015,12);
  disco(f.cor('0d1328'),-.007,.081,.045,.052,.017,12);
  f.sai();
  for(const s of lados){
    f.cor(touca).curva([[s*.272,.089,.19],[s*.197,.035,-.059],[s*.096,.108,-.241]],[.038,.075,.057],5);
    f.cor(latao,.3).curva([[s*.304,.097,.212],[s*.245,.084,-.06],[s*.117,.15,-.243]],.012,5);
  }
  }
  f.sai();
  // Facão de abordagem, guarda rebatida e sal no fio.
  f.osso(13).cor('4d2836').lofa([[-.174,.025],[.104,.025]],7);
  f.cor(latao,.59).lofa([[-.179,.04],[-.136,.036]],7).lofa([[.072,.088,.041],[.101,.114,.043]],8);
  f.cor(cobre,.5).curva([[.091,.091,0],[.127,.052,0],[.111,-.089,0],[.014,-.156,0]],.018,5);
  f.cor('6898b4',.66).fio([[.099,-.029,.04,.036],[.426,-.057,.059,.043],[.657,-.107,.041,.039],[.798,-.146,-.009,.028],[.91,-.171,-.161,.006]]);
  f.cor(luz,.21,.59).fio([[.107,.032,.045,.013],[.425,.042,.07,.017],[.656,.016,.054,.017],[.791,-.034,.005,.012],[.906,-.162,-.153,.004]]);
  f.cor(ouro,.6);disco(f,0,.183,0,.023,.039,7);
  return f;
}

function agua(f,r,cor,fio){
  f.osso(0);
  f.cor('10162e',.37).lofa([[.004,r,r*.82],[.023,r*.94,r*.74],[.068,r*.51,r*.46]],15);
  f.cor(cor,.32).lofa([[.026,r*.917,r*.695],[.039,r*.74,r*.573],[.105,r*.384,r*.301]],15);
  for(let i=0;i<3;i++){
    const pontos=[];
    for(let j=0;j<8;j++){
      const z=i*2.097+j*.246;
      pontos.push([r*Math.sin(z)*.837,.045+.007*Math.sin(i+j*.8),r*Math.cos(z)*.644]);
    }
    f.cor(fio,.14,.47).curva(pontos,v=>.005+.018*Math.sin(v*pi),5);
    for(let j=0;j<2;j++){
      const a=i*2.097+.22+j*.68;
      f.cor(j?fio:cor,.21,.23).em(Math.sin(a)*r*.581,.069,Math.cos(a)*r*.429).bola(.046+j*.041,.062,.071,6,3).sai();
    }
  }
}

// Casco Reanimado. A grade iluminada se arqueia com o tabuado, depois desce.
// O elmo com losango, as asas de ouro e o olhar vêm da maior vela da nau.
const veios=['967156','a47d60','9d7456','a97b5d','915f4b','9d6951','94694e','986c4d'];
function tabua(f,w,l,d,i,lasca=false){
  const x=w*.5,L=l*.5,z=d*.5,cor=veios[i%veios.length];
  if(lasca){
    f.cor(cor).chapa([[-x,-L],[x,-L],[x,L*.64],[x*.16,L],[-x,L*.83]],d,.05);
  }else f.cor(cor).caixa(w,l,d,.014);
  const ponta=lasca?l*.68:l*.975;
  f.cor('dbab76');
  caixa(f,-x+.024,-L+ponta*.5+.007,z+.002,.016,ponta-.019,.009);
  f.cor('542638');
  for(let j=0;j<2;j++){
    const a=.247+.082*Math.cos(i*17+j*43),b=.137+.057*Math.sin(i*54+j*73);
    f.em(w*(.061+.211*j-.253),ponta*(j*.18+a-.45),z+.004,0,0,.022*j-.02);
    f.quad([0,-b*.51,0],[.009,0,0],[0,b*.53,0],[-.005,.018,0]);f.sai();
  }
}
function prego(f,x,y,z,r=.023){disco(f.cor('efb05e',.52),x,y,z,r,.028,7)}
function brasao(f){
  const placa=(c,z,pts,w=.051)=>f.em(0,0,z).cor(c,.25).chapa(pts,w,.088).sai();
  f.osso(2);
  // Bandeira pintada na face da quilha.
  placa(roxo,0,[[-.702,-.101],[-.539,-.349],[0,-.452],[.539,-.349],[.702,-.101],[.69,.239],[.284,.482],[-.28,.482],[-.69,.239]],.249);
  placa(tinta,.11,[[-.602,.184],[-.296,.418],[.314,.418],[.618,.184],[.451,-.144],[0,-.383],[-.451,-.144]],.056);
  placa(breu,.14,[[-.416,.045],[-.379,.296],[-.227,.427],[0,.51],[.227,.427],[.379,.296],[.416,.045],[.349,-.197],[.192,-.328],[0,-.385],[-.192,-.328],[-.349,-.197]],.085);
  placa('ffe5b1',.186,[[-.341,.166],[.341,.166],[.306,-.108],[.177,-.184],[.145,-.303],[0,-.344],[-.145,-.303],[-.177,-.184],[-.306,-.108]],.068);
  for(const s of lados){
    const espelho=pts=>pts.map(([x,y])=>[s*x,y]);
    placa(breu,.227,espelho([[.023,.025],[.299,.123],[.265,-.071],[.164,-.123],[.073,-.077]]),.04);
    f.em(.174*s,-.004,.254,0,0,s*.283).cor(bruma,.06,1.61).chapa([[-.089,.033],[.102,.042],[.071,-.043],[-.016,-.065],[-.084,-.013]],.03,.16).sai();
    placa(breu,.226,espelho([[.019,-.095],[.063,-.166],[.015,-.189]]),.022);
    placa(latao,.176,espelho([[.279,.029],[.543,.156],[.741,.429],[.527,.308],[.342,.306]]),.061);
    placa(ouro,.211,espelho([[.389,.141],[.533,.187],[.677,.34],[.531,.256]]),.029);
  }
  placa(vermelho,.219,[[-.355,.143],[-.246,.345],[0,.445],[.246,.345],[.355,.143],[0,.061]],.054);
  for(const s of lados)placa(ouro,.246,[[.008*s,.12],[.363*s,.194],[.364*s,.139],[.008*s,.063]],.045);
  placa('ffe5b1',.273,[[0,.534],[.053,.324],[.168,.275],[.041,.222],[0,.075],[-.041,.222],[-.168,.275],[-.053,.324]],.049);
  placa(latao,.302,[[0,.381],[.04,.273],[0,.177],[-.04,.273]],.024);
  for(const x of [-.083,0,.083])f.cor(breu).em(x,-.296+Math.abs(x)*.227,.22).chapa([[-.015,-.044],[.014,-.044],[0,.042]],.017).sai();
}
function casco(){
  const f=new Forma(669);
  f.osso(13).cor(ferro,.58).lofa([[-.117,.145],[.557,.145],[.804,.127],[.912,.153]],10);
  f.cor(latao,.56).lofa([[.802,.139],[.832,.171],[.912,.184],[.945,.16]],10);
  f.cor('0a0b18').lofa([[.939,.14],[.951,.133]],10);
  f.cor('141122').lofa([[.946,.096],[.953,.089]],10);
  for(const v of [.288,.442,.621]){
    f.cor(v===.442?cobre:latao,.46).lofa([[v-.029,.162],[v,.181],[v+.029,.162]],10);
  }
  brasao(f);
  return f;
}
const {Matrix4:M4,Euler}=THREE;
const ladosB=[-1,1],postos=[
  {id:'arpoador',x:-.247,y:.89,z:.077,k:.57,cap:false},
  {id:'imediata',x:.227,y:1.11,z:-.369,k:.583,cap:true}
];
const matriz=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new M4()
  .makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
function recorte(origem,osso,novoOsso=osso,largura=1,altura=1){
  const f=new Forma(5);
  for(let i=0,j=0;i<origem.p.length;i+=3,j+=4){
    if(origem.a[j]!==osso)continue;
    // Fica apenas a base da lâmina sobre a virola. Retira a tampa interna da virola.
    if(origem!==cascoBase&&Math.abs(origem.p[i+1]-1.2)<1e-6&&origem.n[i+1]>.999)continue;
    const y=origem.p[i+1];
    f.p.push(origem.p[i]*largura,y*altura*(origem!==cascoBase&&y<0?.072:1),origem.p[i+2]*largura);
    for(const a of ['c','n'])f[a].push(...origem[a].slice(i,i+3));
    f.a.push(novoOsso,...origem.a.slice(j+1,j+4));
  }
  return f;
}
function tripulante(cap){
  const f=afogado(cap?['6bb2ff','34386b','9c2649','ffb444','7acc69','82ffff','211e42','ffbe60']
    :['68e1ca','23596a','28477e','ff6040','83de62','87ffe7','bf193a','ffd996']);
  // O facão troca de mão. O arpoador usa a haste e as farpas do Pirata do Sinal.
  if(!cap){
    const i=f.a.indexOf(13)/4;
    for(const a of ['c','p','n'])f[a].length=i*3;
    f.a.length=i*4;
    f.gruda(recorte(TIPOS.arpao.faz(),13,13,1.72,1.10));
    f.osso(13).cor(latao,.41);
    for(const y of [.114,.52,.589,1.15])f.lofa([[y-.019,.045],[y+.019,.044]],7);
    f.cor(bruma,.15,.85).fio([[1.345,-.008,.014,.038],[1.43,-.024,.018,.042],[1.69,0,.002,.004]]);
    f.osso(2).cor('e4293a').em(-.105,.27,-.15).bola(.076,.065,.061,6,4).sai();
    for(const s of ladosB){
      const v=s<0?.18:.05;
      f.cor(s<0?'d72039':'ff683e').curva([[-.11,.264,-.168],[-.155-v,.224,-.267],[-.185-v,.275-v,-.424],[-.245-v,.22-v,-.56]],
        [.038,.06,.042,.004],5,{ach:.51});
    }
    // Argola presa à orelha.
    f.cor(ouro,.62).em(-.197,.114,.034,0,0,.13,1.11);
    eloOvado(f,.026,.05,.011,{t0:0,t1:0});f.sai();
  }else{
    // Punho curto com a guarda voltada para a frente.
    for(let i=0;i<f.a.length;i+=4)if(f.a[i]===13){
      f.a[i]=14;
      const j=i*3/4;
      if(f.p[j+1]<0)f.p[j+1]*=.37;
    }
    f.osso(2).em(.19,.335,-.021,0,.32,-.39);
    const pluma=[[0,0,0],[.013,.118,-.04],[.124,.217,-.074],[.21,.244,-.078],[.266,.21,-.089]];
    f.cor('ef3641').curva(pluma,[.025,.052,.058,.032,.004],6,{ach:.38});
    f.cor('ffb450').curva(pluma.map(([x,y,z])=>[x-.014,y+.006,z+.016]),[.011,.012,.01,.005,.001],4);
    f.sai();
    // Lenço de comando.
    f.osso(1).cor('ec2947').curva([[.132,.391,-.066],[.227,.31,-.23],[.325,.38,-.45],[.44,.324,-.611],[.49,.37,-.734]],[.032,.058,.071,.049,.008],6,{ach:.55});
  }
  return f;
}
let cascoBase;
// Mantém o traçado e o passo dos elos da oficina. A secção no fecho da curva é contínua.
function eloOvado(f,a,Y,r,o){
    const v=Array.from({length:11},(_,i)=>{
      const t=(i%10)*pi/5,X=Math.sin(t),Z=Math.cos(t);
      return Array.from({length:5},(_,j)=>{
        const b=j*2*pi/5;
        return [(a+r*Math.cos(b))*X,(Y+r*Math.cos(b))*Z,r*Math.sin(b)];
      });
    });
    f.pele(v,o);
}
function correnteBote(f,pts){
  const elo=Object.create(f);
  elo.curva=(p,r,n,o)=>eloOvado(f,p[1][0],p[0][1],r,o);
  elo.em=(...q)=>{f.em(...q);return elo};
  elo.sai=()=>{f.sai();return elo};
  B.OFICINA.corrente(elo,pts,1.52);
}
function cascoBote(){
  const f=new Forma(677);
  cascoBase=casco();
  f.osso(0);
  // Estações emparelhadas de bordo. Quatro fiadas de madeira sob a amurada.
  const molde=[[0,1.46],[.42,1.22],[.758,.79],[.878,.266],[.862,-.772],[.714,-1.225],[.475,-1.398]];
  const perfil=[...molde,...molde.slice(1).reverse().map(([x,z])=>[-x,z])];
  const anel=(y,l,p)=>perfil.map(([x,z])=>[x*l,y,z*p]);
  const faixa=(a,b,cor,me=0,luz=0)=>f.cor(cor,me,luz).pele([anel(...a),anel(...b)],{t0:0,t1:0});
  f.cor('15182c').pele([anel(.032,.54,.59),anel(.246,.821,.816),anel(.867,.98,.986)],{});
  const linhas=[[.183,.794,.81],[.348,.871,.86],[.505,.923,.911],[.676,.979,.96],[.836,1.003,1.007]];
  for(let i=0;i<4;i++){
    const [a,l,p]=linhas[i],[y,m,n]=linhas[i+1];
    faixa([a,l,p],[y-.008,m+.01,n+.01],['28213a','69343b','ac5637','904433'][i],.12);
    faixa([y-.008,m+.01,n+.01],[y,m,n],'301f34',.18);
  }
  faixa([.271,.868,.853],[.323,.891,.88],latao,.38);
  faixa([.667,1,.98],[.758,1.013,1.013],roxo,.28);
  faixa([.725,1.016,1.014],[.761,1.02,1.017],ouro,.39);
  // Tábua corrida, mais o banco alto da popa. No recorte, a face decorada olha para +Z.
  for(let i=-3;i<=3;i++){
    const n=Math.abs(i),a=[-1.32,-1.302,-1.201,-1.019][n],b=[1.33,1.15,.951,.616][n];
    f.em(.216*i,.849,(a+b)*.5,-h);tabua(f,.214,b-a,.082,i+3);f.sai();
  }
  f.cor('51313a');caixa(f,0,.963,-.716,1.364,.173,.89,.024);
  for(let i=-3;i<=3;i++){
    f.em(i*.203,1.069,-.722,-h);tabua(f,.201,.907,.082,i+2);f.sai();
  }
  const contorno=(p,y,l=1,a=0)=>p.map(([x,z])=>[x*l,y+.105*Math.max(z,0)**2+Math.max(-z-.43,0)*.212+a,z*l]);
  const volta=[...perfil,perfil[0]];
  f.cor(roxo,.2).curva(contorno(volta,.9),.09,8);
  f.cor(latao,.52).curva(contorno(volta,.965,1.02),.032,5);
  f.cor('682938').curva(contorno(volta,.853),.093,7);
  for(const s of ladosB){
    f.cor('bb6c42').curva([[.457*s,.757,1.209],[.433*s,.944,1.213],[.402*s,1.11,1.195]],.062,6);
    f.cor(roxo,.51).curva([[.315*s,.161,.879],[.389*s,.518,1.087],[.444*s,.736,1.232],[.429*s,1.08,1.235]],.068,6);
    f.cor('e68e43').curva([[.351*s,.2,.899],[.425*s,.494,1.122],[.482*s,.743,1.278],[.467*s,1.09,1.281]],.018,5);
    for(const z of [-.975,-.192,.49]){
      const x=Math.abs(z)>.9?.796:.881;
      const linha=[[.662*x*s,.115,z*.758],[.91*x*s,.35,z*.874],[1.038*x*s,.792,z],[x*s,.966+Math.max(-z-.43,0)*.212,z]];
      f.cor('502943').curva(linha,.067,6);
      f.cor('d67740').curva(linha.map(([x,y,z])=>[x+.056*s,y,z]),.018,5);
      f.em(x*s,.837,z,0,h*s);prego(f,0,0,.093,.042);f.sai();
    }
    for(const z of [-.644,.173,.797]){
      const x=(z>.72?.711:.834);
      f.em(s*x,.546,z,0,s*(z>.72?.961:1.55),0);
      disco(f.cor('382037'),0,0,.01,.129,.081,10);
      disco(f.cor('d8874c',.51),0,0,.058,.11,.042,10);
      disco(f.cor('19334a'),0,0,.081,.085,.018,10);
      disco(f.cor(bruma,0,.85),0,0,.094,.066,.012,10);
      f.sai();
    }
    const corrente=[[.497*s,1.009,1.166],[.68*s,.761,.968],[.837*s,.704,.787],[.939*s,.776,.464],[.955*s,.928,.277]];
    f.cor('d3ab73',.66);correnteBote(f,corrente);
    for(const [x,y,z] of [corrente[0],corrente.at(-1)]){
      f.cor(latao,.49).em(x,y,z).bola(.069,.074,.066,7,3).sai();
    }
    // Cabos de amarração presos aos dois cabeços da popa.
    f.cor(roxo).em(s*.61,1.079,-1.227).lofa([[-.282,.096],[.104,.074],[.137,.093]],7);
    f.cor(latao,.47).lofa([[.105,.089],[.142,.098]],7);
    for(let j=0;j<2;j++)f.cor('c19061').lofa([[.027+j*.035,.087],[.057+j*.035,.087]],8);
    f.sai();
  }
  // Brasão alado e canhão do estudo da reserva.
  f.cor(breu,.23).curva([[0,.11,.83],[0,.346,1.235],[0,.616,1.387],[0,1.119,1.478]],.114,7);
  f.em(0,.914,1.448,-.076,0,0,.716).gruda(recorte(cascoBase,2,0)).sai();
  f.em(0,.391,1.049,h,0,0,[.75,.66,.75]).gruda(recorte(cascoBase,13,0)).sai();
  return f;
}
function marola(){
  const f=new Forma(622);
  agua(f,1.19,'145668',bruma);
  f.osso(0).cor('135067',.23).lofa([[.016,.921,1.43],[.086,.846,1.397],[.201,.713,1.131]],14);
  for(const s of ladosB)for(let j=0;j<2;j++){
    const a=[[.12,.099,1.383],[.378,.12,1.265],[.753,.164,.921],[.864,.117,.188],[.877,.132,-.696],[.779,.078,-1.147],[.58,.082,-1.614]];
    f.cor(j?'247384':'5af6f4',.21,j?.24:.39).curva(a.map(([x,y,z])=>[s*(x+j*.055),y-j*.032,z-.09*j]),[.019,.049,.064,.047,.064,.046,.004].map(x=>x*(1+j*.24)),6,{ach:.7});
    const crista=[[.266,.135,1.268],[.733,.183,.929],[.873,.196,.444],[.95,.31,.277],[.984,.302,.146]];
    if(!j)for(let i=0;i<2;i++){
      f.cor(i?'298498':'38c4c4',.13,i?.3:.56).curva(crista.map(([x,y,z],k)=>[s*(x+.025*i),y-.025*i,z-i*.045-.368*i*k]),[.021,.051,.064,.031,.004],6);
    }
  }
  return f;
}
function pose(b,cap,c,g,r,t){
  const P=b.P,q=POSE,A=Math.sin(2.34*t+(cap?.28:2.41));
  b.giro=0;
  P.fill(0);
  // A base aberta e os joelhos absorvem o recuo. Os quatro pés ficam em coordenadas do barco.
  P[q.QY]=-.123-.031*c-.033*g-.045*r+.008*A;
  P[q.QZ]=-.059*c+.068*g-.046*r;
  P[q.CT]=cap?.232+.18*g:-.315-.259*c+.35*g;
  P[q.CP]=cap?.104+.12*c+.374*g-.32*r:.23-.28*c+.317*g-.21*r;
  P[q.CR]=(cap?-1:1)*(.033+.041*c+.09*r);
  P[q.HR]=(cap?.089:-.069)+.049*A;
  P[q.HP]=.014+.1*c-.11*g+.112*r;
  P[q.HT]=(cap?-.18:.118)+.064*A;
  const dir=cap?-1:1;
  q.p3(P,q.FR,[-.172,b.m.p+.001,-.115*dir]);q.p3(P,q.FL,[.172,b.m.p+.001,.115*dir]);
  if(cap){
    q.p3(P,q.GR,[-.334,1.038-.03*c,.359+.09*g]);
    q.p3(P,q.GL,[.503+.047*c,1.21+.302*c-.103*g,.374-.276*c+.348*g]);
    q.p3(P,q.DL,[.714-.435*g,.778+.372*c-1.011*g-.26*r,.51-.599*c+.442*g]);
    q.p3(P,q.EL,[.84,-.66,.593]);
  }else{
    q.p3(P,q.GR,[-.458+.189*g-.083*c,1.056+.233*c+.043*g,.358-.212*c+.449*g]);
    q.p3(P,q.DR,[-.212-.096*c+.622*g,.727+.283*c-.566*g,.47-.24*c+.53*g]);
    q.p3(P,q.ER,[.932,.35,0]);
    q.p3(P,q.GL,[.321,1.141+.08*c,.377+.017*g-.328*r]);
  }
}
function gravar(D,o,M){
  const A=M.elements;
  for(let a=0;a<3;a++)for(let k=0;k<4;k++)D[o+4*a+k]=A[4*k+a];
}
function compor(D,o,M){
  const v=new M4();
  for(let b=0;b<16;b++){
    const i=o+b*12;
    for(let a=0;a<3;a++)for(let k=0;k<4;k++)v.elements[4*k+a]=D[i+4*a+k];
    gravar(D,i,v.premultiply(M));
  }
}

// A nau desenha a madeira translúcida em -34. O escaler entra em -32,
// depois da nau e antes dos avisos no convés. A água e os dois piratas
// compartilham o pré-passe de profundidade e uma única mistura de cor.
function espectro(el,tipo){
  const T=THREE,m=tipo.m;
  const popa=new T.DataTexture(new Float32Array(192*tipo.cap),48,tipo.cap,T.RGBAFormat,T.FloatType);
  popa.needsUpdate=true;
  const uniforms={oss:el.un.uOssos,popa:{value:popa},tempo:el.un.uTempo,olhar:el.un.uVao};
  const vertexShader=`
    uniform highp sampler2D oss,popa;
    attribute vec4 aux,iA,iB;
    varying vec3 pos,norm,base,tinta;
    varying vec4 attr,co;
    mat4 pega(highp sampler2D tex,int b,int linha){
      ivec2 q=ivec2(b*3,linha);
      vec4 a=texelFetch(tex,q,0),c=texelFetch(tex,q+ivec2(1,0),0),d=texelFetch(tex,q+ivec2(2,0),0);
      return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);
    }
    void main(){
      int b=int(aux.x+.5);
      mat4 M=b<18?pega(oss,b,int(iB.w+.5)):pega(popa,b-18,gl_InstanceID);
      vec4 p=modelViewMatrix*M*vec4(position,1.);
      pos=p.xyz;norm=normalize(normalMatrix*mat3(M)*normal);
      attr=aux;co=iA;base=color;tinta=iB.rgb;
      gl_Position=projectionMatrix*p;
    }
  `;
  const fragmentShader=`
    uniform float tempo;
    uniform vec4 olhar;
    varying vec3 pos,norm,base,tinta;
    varying vec4 attr,co;
    void main(){
      if(co.y>=.999)discard;
      #ifdef FUNDO
        gl_FragColor=vec4(1.);
      #else
        vec3 noite=vec3(.006,.021,.054),mar=vec3(.020,.122,.263);
        vec3 espectro=vec3(.127,.623,.871),espuma=vec3(.434,.905,1.);
        float luz=dot(base,vec3(.26,.54,.20)),osso=attr.x;
        float metal=attr.y,brilho=attr.z;
        float casco=1.-step(.4,abs(osso-14.)),onda=1.-step(.4,abs(osso-15.));
        float arma=1.-step(.4,min(abs(osso-13.),min(abs(osso-16.),abs(osso-32.))));
        float roupa=1.-max(arma,max(onda,casco));
        vec3 n=normalize(norm),olho=normalize(-pos);
        float luzAlta=max(0.,dot(n,normalize(vec3(-.45,.89,.56))));
        float perfil=pow(1.-clamp(abs(dot(n,olho)),0.,1.),3.5);
        float verniz=smoothstep(.009,.155,luz);
        float prata=smoothstep(.165,.52,luz);
        float tecido=smoothstep(.35,.71,base.r)*smoothstep(.23,.49,base.r-base.g);
        float claridade=smoothstep(.15,.83,brilho);
        vec3 cor=mix(noite*.52,mar*.80,verniz);
        cor=mix(cor,espectro,.73*prata+.133*metal+.102*tecido);
        cor=mix(cor,espuma,.71*smoothstep(.41,.75,luz));
        cor*=.62+.65*luzAlta;
        float pulso=.5+.5*sin(tempo*2.9+pos.y*4.+co.w*5.);
        cor+=espectro*(.033+.024*pulso+.083*roupa+.097*arma);
        cor+=onda*vec3(.011,.304,.765)*(.34+.47*pulso+.94*brilho);
        cor+=casco*espectro*(.042+.14*perfil);
        cor+=perfil*mix(espectro,espuma,.34)*(.39+.37*metal+.23*arma);
        cor+=mix(espectro,espuma,.57)*brilho*(.51+.71*smoothstep(.91,1.6,brilho));
        cor+=espuma*(.57*max(0.,co.z-1.)*(.24+.84*arma+.55*perfil)+.62*co.x);
        cor*=mix(vec3(1.),tinta*2.,.33);
        float alpha=clamp(.661+.044*roupa+.1*arma+.202*perfil+.118*prata+.11*claridade-.051*onda,.55,.966);
        // Se o barco atravessa a linha de visão, ainda se vê o herói sob a carena.
        if(olhar.w>.01){
          vec3 h=(viewMatrix*vec4(olhar.xyz,1.)).xyz;
          float d=length(h),f=dot(pos,h/max(d,.001));
          float tapa=(1.-smoothstep(.34,.97,length(pos-h*f/max(d,.001))))*smoothstep(.52,1.,d-f);
          alpha*=1.-.76*tapa*olhar.w;
        }
        gl_FragColor=vec4(cor,alpha*(1.-smoothstep(0.,1.,co.y)));
      #endif
    }
  `;
  const fundo=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{FUNDO:1},
    vertexColors:true,colorWrite:false,depthWrite:true,blending:T.NoBlending});
  const cor=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,vertexColors:true,
    transparent:true,depthFunc:T.EqualDepth,depthWrite:false,forceSinglePass:true});
  m.material=cor;
  m.userData.profundidade=fundo;
  m.renderOrder=-32;
  m.castShadow=false;
  m.onBeforeRender=(r,cena,cam,g)=>{
    m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);
    m.normalMatrix.getNormalMatrix(m.modelViewMatrix);
    r.renderBufferDirect(cam,cena,g,fundo,m,null);
  };
  const lote={tipo,popa,fundo,cor};
  lotes.set(el.dados,lote);
  const liberar=()=>{
    tipo.g.removeEventListener('dispose',liberar);
    m.onBeforeRender=()=>{};
    cor.dispose();fundo.dispose();popa.dispose();
    if(lotes.get(el.dados)===lote)lotes.delete(el.dados);
  };
  tipo.g.addEventListener('dispose',liberar);
}

// Um espaço no elenco por adversário. Os ossos da imediata usam a linha
// da mesma instância em uma textura auxiliar, sem consumir vaga da horda.
const posto='x06_t5',T=TIPOS[posto],ficha=B.TROPAS[posto],X=THREE;
const original={faz:T.faz,rig:T.rig,m:T.m},nomeOriginal=ficha.nome;
const nomeEscaler=['Escaler de Abordagem','Boarding Skiff'],lotes=new WeakMap();
const altura=.55;
function reduzir(f,osso){
  for(let i=0,j=0;i<f.p.length;i+=3,j+=4){
    f.a[j]=osso;
    const x=f.p[i]*.602,z=f.p[i+2]*.47,r=Math.hypot(x,z);
    // Afina a popa e traz a boca do canhão para dentro da circunferência do bruto.
    const k=r>.718?(.718+.041*Math.tanh((r-.718)/.043))/r:1;
    const proa=osso===14?.128*u((f.p[i+2]-.811)/.624)*u(f.p[i+1]/.87):0;
    f.p[i]=x*k;f.p[i+1]=f.p[i+1]*altura+proa;f.p[i+2]=z*k;
    const a=f.n[i]/.602,b=f.n[i+1]/altura,c=f.n[i+2]/.47,l=Math.hypot(a,b,c)||1;
    f.n[i]=a/l;f.n[i+1]=b/l;f.n[i+2]=c/l;
  }
  return f;
}
function construir(){
  const f=tripulante(false),cap=tripulante(true);
  for(let i=0,j=0;i<f.p.length;i+=9,j+=12){
    if(f.a[j]!==13)continue;
    // Ponta rígida. Somente a haste espectral avança entre a mão e a ponteira.
    if(Math.min(f.p[i+1],f.p[i+4],f.p[i+7])>.94)f.a[j]=f.a[j+4]=f.a[j+8]=16;
    for(let n=i;n<i+9;n+=3){
      if(f.p[n+1]<0)f.p[n+1]*=.37;
      if(f.a[j]===16){f.p[n]*=1.26;f.p[n+2]*=1.26}
    }
  }
  for(let j=0;j<cap.a.length;j+=4)cap.a[j]+=18;
  f.cola(reduzir(cascoBote(),14),0,0,0);
  f.cola(reduzir(marola(),15),0,0,0);
  f.cola(cap,0,0,0);
  cascoBase=null;
  return f;
}
function impulsionar(D,o,e,x,y,z,yaw,k,acao){
  const i=o+156,j=o+192,A=Math.sin(yaw),C=Math.cos(yaw);
  const hx=D[i+3],hy=D[i+7],hz=D[i+11];
  const a=e.alvo,dx=a?a.x-x:0,dz=a?a.z-z:0;
  const ang=Math.atan2(dx*C-dz*A,dx*A+dz*C);
  // A direção da IA fica travada na carga. A estocada não segue quem saiu do aviso.
  const dentro=a&&Math.abs(ang)<.53&&Math.hypot(dx,dz)<e.q.alc+(a.r||.4)&&a.ac?.k!=='esq';
  const dist=dentro?Math.max(1.18,Math.hypot(dx,dz)+.027):e.q.dist-.085;
  const desvia=dentro?ang:0;
  const v=new X.Vector3(x+dist*Math.sin(yaw+desvia)-hx,y+1.316*k-hy,z+dist*Math.cos(yaw+desvia)-hz);
  const comprimento=v.length(),m=.594*k,v0=new X.Vector3(D[i+1],D[i+5],D[i+9]).normalize();
  const n=v0.lerp(v.normalize(),acao).normalize(),f=new X.Vector3(D[i+2],D[i+6],D[i+10]).normalize();
  const borda=n.clone().cross(f).normalize(),normal=borda.clone().cross(n);
  const alonga=(comprimento-1.716*m)*acao,haste=m+alonga/1.265;
  for(let p=0;p<3;p++){
    const a=i+4*p,b=j+4*p,s=n.getComponent(p);
    D[a]=D[b]=borda.getComponent(p)*m;
    D[a+1]=s*haste;D[b+1]=s*m;
    D[a+2]=D[b+2]=normal.getComponent(p)*m;
    D[b+3]=D[a+3]+alonga*s;
  }
}
class Escaler extends B.Boneco{
  constructor(numero,tipo,corpo){
    super(numero,'band',corpo||tipo);
    this.tipo=tipo;this.T=T;this.m=T.m;
    this.cria=new B.Quadrupede(numero,'cria');
    this.dupla=[new B.Boneco(numero,'band'),new B.Boneco(numero+1,'band')];
    this.popa=new Float32Array(192);
  }
  atualiza(dt,e,t){
    this.cria.atualiza(dt,e,t);
    const d=e.est==='carrega'?Math.min(-dt,e.t-(e.dur||e.q.carga)):e.est==='recupera'?e.t:1;
    const V=this.cria.P;
    this.gesto=u((d+.139)/.138)*(1-u((d-.058)/.204));
    this.antecipa=u((V[7]-.72)/.83)*(1-this.gesto);
    this.retorno=u((d-.036)/.133)*(1-u((d-.196)/.237));
    // A última parte da estocada fica para a troca de estado que aplica o dano.
    this.alcance=d<0?.792*u((d+.109)/.109):1-u((d-.035)/.173);
    this.reage=e.est==='tonto'?1-u(e.t/(e.tt||.42)):0;
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const lote=lotes.get(D),R=this.popa,V=this.cria.P;
    const c=this.antecipa,g=this.gesto,r=this.retorno,tremer=this.reage;
    const afunda=e.est==='caido'?1:e.est==='levanta'?1-u(e.t/.441):0;
    const l=k*(1-.26*afunda),v=t*3.5+this.sem*6.28;
    const passo=.039*g-.036*c-.032*r;
    const rx=-.087*c+.054*g-.051*r+.012*Math.sin(v)+.063*tremer;
    const rz=.021*Math.cos(v*.77)+.016*V[3]+.042*tremer;
    const alt=.014+.006*Math.sin(v)+.454*Math.abs(rx)+.28*Math.abs(rz);
    const mundo=matriz(x,y,z,0,yaw).scale(new X.Vector3(l,l,l));
    const deck=mundo.clone().multiply(matriz(0,alt+.33,passo,rx,0,rz)).multiply(matriz(0,-.33,0));
    for(let j=0;j<2;j++){
      const b=this.dupla[j],p=postos[j],destino=j?R:D,inicio=j?0:o;
      pose(b,p.cap,c,g,r+.48*tremer,t+this.sem);
      b.escreve(destino,inicio,p.x,p.y*altura,p.z,0,p.k,e,t);
      compor(destino,inicio,deck);
    }
    gravar(D,o+14*12,deck);
    gravar(D,o+15*12,mundo.multiply(matriz(0,0,passo)));
    impulsionar(D,o,e,x,y,z,yaw,l,this.alcance);
    if(lote){
      const linha=lote.tipo.k-1;
      if(linha>=0){
        lote.popa.image.data.set(R,linha*192);
        if(linha===0)lote.popa.needsUpdate=true;
      }
    }
  }
}
const armado={faz:construir,rig:Escaler,m:{...T.m,cab:2.07,sobe:-.4,esc:1}};
const entrar=B.Palco.prototype.entra;
B.Palco.prototype.entra=function(P,...args){
  const el=this.el,antes=el.tipos[posto],ativa=P.ex?.id==='x06'&&P.andar===2;
  const lote=lotes.get(el.dados);
  if(antes&&!!lote!==ativa){
    antes.m.removeFromParent();
    antes.g.dispose();
    delete el.tipos[posto];
  }
  Object.assign(T,ativa?armado:original);
  ficha.nome=ativa?nomeEscaler:nomeOriginal;
  const res=entrar.call(this,P,...args);
  if(ativa&&!lotes.has(el.dados))espectro(el,el.tipos[posto]);
  return res;
};
})(window.BT);

