// X05 • Porto Espólio. As cintas, o lacre do Cálice e a lona seguem a
// barca de descarga e o depósito de apreensões de x-porto-espolio.js.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {GR,GL,DR,ER,DL,EL,HP,CP,FR,FL,LW,LO,QY,CT}=POSE;
const h=Math.PI/2,escuro='211a2b',botina='422532',pinho='874429',fita='cd2728',no='88182b',
      ferro='35425b',aco='899fba',fio='d3f4ec',bronze='d18338',ouro='ffcb62',linho='fff0cc',
      verde='174f53',cedro='ad6438',marinho='154974',folha='8cd844',lima='e2ff86',cera='b52126',seiva='cdf95e',lados=[-1,1];
const u=x=>suave(lim(x,0,1));
const cores=(...c)=>({cores:j=>typeof c[j]==='string'?[c[j]]:c[j]});
function lacre(f,x,y,z,r){
  f.em(x,y,z,h,0,0,r);
  f.cor(cera,.12,.12).lofa([[-.31,1],[.14,1],[.34,.72]],9);
  f.cor('ffb044',.23,.42).lofa([[.29,.5],[.39,.44]],7);
  f.sai();
}
// Bagagem amarrada em cruz, com o lacre sobre o nó.
function fardo(f,x,y,z,r,cor=cedro){
  f.em(x,y,z,0,Math.PI,0,r);
  f.cor(cor).caixa(.582,.411,.349,.024);
  for(const d of lados){
    f.em(.159*d,0,0).cor('dec48c').caixa(.041,.493,.383,0).sai();
    f.em(0,d*.208,0).cor('573731').caixa(.61,.061,.36,.008).sai();
  }
  f.cor('c49d5c').caixa(.596,.049,.373,0);
  lacre(f,.156,0,.206,.077);
  f.sai();
}
// A elevação do pescoço, o balanço do tronco e o impulso da Cria
// conduzem a ferramenta. O passo é o de um carregador bípede.
function pesado(P,e,b){
  const {QZ,QT}=POSE,V=b.cria.P,volta=e.est==='recupera';
  const ergue=u((V[7]-.72)/.83),d=volta?u((V[1]+.16)/.32):0;
  const arco=volta?u(e.t/.084)*(1-u((e.t-.284)/.364)):0;
  const vai=volta?u(e.t/.059)*(1-u((e.t-.275)/.326)):0;
  const gesto=arco*.83+.17*d*(1-u((e.t-.275)/.326));
  P[QZ]=V[1];P[QY]+=V[0]-.075*vai;
  P[CT]=-.318+.636*vai;P[QT]=P[CT]*.41;P[CP]=.17-V[2]+.22*vai;P[HP]=-V[11]*.36;
  P[GR]=-.487+.319*vai;P[GR+1]=1.144+.382*ergue-.21*vai;P[GR+2]=.241+.516*vai;
  P[GL]=.427+.143*vai;P[GL+2]=.183-.339*vai;P[LW]=0;
  const a=1.288+.617*ergue-1.64*gesto;
  P[DR]=-.192+.277*vai;P[DR+1]=Math.sin(a);P[DR+2]=Math.cos(a);
  P[ER]=0;P[ER+1]=-P[DR+2];P[ER+2]=P[DR+1];
}

class Malho extends B.Boneco{
  constructor(id,k,corpo){
    super(id,'oni',corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
    this.cria=new B.Quadrupede(id,'cria');
    this.antes=new Float32Array(this.P.length);
  }
  atualiza(dt,e,t,her){
    this.cria.atualiza(dt,e,t);super.atualiza(dt,e,t,her);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,volta=e.est==='recupera';
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.206:-.095);
    }
    pesado(P,e,this);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    P.set(this.antes);
  }
}
const fardos={pano:'ed5430',forro:'9d3926',acento:'ffbf4f',couro:'925134',armadura:'443045'};
const cais={pano:'188dd1',forro:'154974',acento:'edab47',couro:'754436',armadura:'224965',escudo:'176aa2'};
const contato={t0:.069,t1:.072,t2:.057,t4:.059,t5:.039};
for(const i of [0,1,2,3,4,5]){
  const k='t'+i;
  B.variante('x05_'+k,{base:i===5?'x04_t5':'x09_'+k,paleta:i===5?{...fardos,manga:'efb347',chapeu:'88302a',malho:'f6c948'}:[0,2].includes(i)?fardos:cais,adianta:contato[k],
    pose:i===5?Malho:null});
}
// Vazio losangular no limbo. A nervura separa a face voltada para o sol da face fria.
const verso=([x,y,z])=>[x,y,z-.005];
function mirnalor(F,x,y,z,r,k,ry=0,rx=0){
  F.em(x,y,z,rx,ry,r,k);
  for(const s of [-1,1]){
    const a=[0,.008,.01],b=[s*.095,.146,-.009],c=[s*.081,.236,-.017],d=[0,.35,-.038],
          e=[0,.119,.014],f=[s*.047,.179,.001],g=[0,.27,-.013];
    for(const [cor,X,Y,Z] of [[s<0?'25835a':folha,a,b,e],[s<0?folha:lima,e,b,f],[s<0?folha:lima,f,b,c],[s<0?folha:lima,f,c,g],[s<0?'25835a':folha,c,d,g]]){
      F.cor(cor,0,.13).tri(X,Y,Z);F.cor('25835a').tri(verso(Z),verso(Y),verso(X));
    }
  }
  F.cor(lima,0,.12).curva([[0,-.05,.003],[0,.124,.014]],[.011,.005],4);
  F.sai();

}

// Nó isolado e carga rompida. O corpo cresce dentro da mesma cera.
// A raiz escura e as fendas quentes repetem o depósito das Várzeas do Limo.
const casca='492f39',polpa='8e4530',corte='ca6f3c',brasa='ff6426',mel='f7a632',nata='ffd882';
const ramo=(f,p,r,c=casca,n=6)=>f.cor(c).curva(p,r,n);
function broto(f,x,y,z,s,k){
  f.em(x,y,z,0,.16*s,-.29*s,k);
  ramo(f,[[0,-.141,0],[s*.053,.034,.054],[-s*.021,.319,.034],[s*.121,.494,.025]],[.114,.108,.059,.003],polpa);
  ramo(f,[[.014*s,.092,.061],[s*.139,.218,.071],[s*.227,.421,.015]],[.073,.049,.002],casca,5);
  f.cor(brasa,0,1).curva([[.014,.011,.128],[s*.017,.159,.116],[-s*.011,.299,.092]],[.011,.023,.003],4);
  f.sai();
}

function noDeCera(f,g){
  f.osso(2).em(0,g?-.156:-.063,g?.278:.156,0,0,0,g?1.216:1);
  // Pingo torto com o lacre esmagado por dentro.
  f.lofa([[-.318,.103,.141,0,-.023],[-.24,.332,.244],[-.034,.41,.284],[.183,.349,.279,-.026],[.308,.248,.213,-.067],
          [.419,.146,.144,-.094],[.556,.068,.075,-.052],[.677,.004,.003,.078,-.043]],10,
    cores([casca],[polpa],['d84a23'],[mel],[mel],[nata],['ff8232',0,.25]));
  f.em(0,.017,.262,h,0,.197);
  f.lofa([[-.116,.312],[.002,.343],[.084,.271],[.096,.227]],10,cores(['c1201c',.18,.23],['f14229',.27,.155],[casca,.21]));
  f.cor(escuro).lofa([[.083,.22],[.105,.225]],10);
  f.cor(mel,.12,1.04).lofa([[.102,.161],[.118,.148]],8);
  f.sai();
  f.em(0,.035,.384,.025,0,-.08);
  f.cor('502136').chapa([[0,-.119],[.05,.013],[-.005,.127],[-.049,.013]],.027);
  f.em(-.049,.077,.021).cor('fffbb8',0,1).bola(.025,.027,.019,6,3).sai();
  f.sai();

  for(const s of lados){
    // Gotas de espessura desigual escorrem pela borda do anel.
    f.em(.235*s,.107,.332);
    f.cor(s<0?'ffc444':'ffe384',.08,.33).lofa([[-.298-.053*s,.009],[-.264-.053*s,.044],[-.184,.029],[-.046,.047],[.034,.056],[.082,.019]],7);
    f.sai();
    ramo(f,[[.083*s,.165,.347],[.225*s,.143,.314],[.32*s,.259,.21],[.427*s,.28,.117]], [.011,.055,.073,.003],casca);
    if(!g)broto(f,.292*s,-.074,-.079,s,.736);
  }
  if(!g){
    mirnalor(f,.071,.389,-.031,-.717,.958,.342,.169);
    mirnalor(f,-.113,.329,-.043,.739,.748,-.242,-.214);
  }
  f.sai();
}
function raiz(f,grande){
  const m=grande?.28:.29;
  f.osso(0);
  f.lofa([[-.264,.213,.268],[-.178,.367,.371],[-.042,.425,.45],[.182,.383,.376],[.361,.257,.225]],9,cores(casca,polpa,casca,polpa));
  f.osso(1);
  f.lofa([[-.194,.308,.239],[-.077,.386,.318],[.098,.372,.32],[.241,.262,.278],[.394,.225,.237]],9,cores(casca,[brasa,.16,.37],cera,polpa));
  for(const s of lados){
    const j=s===1?10:7,i=s===1?5:3;
    f.osso(j);
    ramo(f,[[.014*s,.052,0],[.144*s,-.123,.043],[.086*s,-m+.039,-.039],[0,-m-.029,.004]],[.138,.168,.14,.107]);
    f.osso(j+1);
    ramo(f,[[0,.049,.003],[.072*s,-.083,.039],[-.025*s,-.179,.033],[0,-.238,0]],[.084,.096,.057,.021],polpa);
    f.osso(j+2);
    f.lofa([[-.1,.154,.183,.038*s,.04],[-.051,.179,.198,.038*s,.044],[.04,.119,.141],[.12,.092,.088]],7,cores(casca,polpa,casca));
    for(let n=0;n<3;n++)ramo(f,[[.024*s,.042,.068],[s*(.095*n-.041),-.021,.174],[s*(.14*n-.087),-.075,.255-.042*n]],[.084,.059,.005],n===1?corte:casca,5);
    f.osso(i);
    ramo(f,[[.032*s,.074,0],[.108*s,-.074,.064],[.04*s,-.236,-.022],[0,-.386,0]],[.118,.14,.126,.092]);
    ramo(f,[[.087*s,.024,.007],[.165*s,-.043,.096],[.228*s,-.009,.154]],[.074,.058,.003],polpa,5);
    f.osso(i+1);
    ramo(f,[[0,.048,-.005],[.054*s,-.089,.036],[-.045*s,-.22,.011],[0,-.409,0]],[.089,.139,.114,.08],polpa);
    ramo(f,[[0,.009,.046],[-.112*s,-.088,.042],[-.113*s,-.233,.026],[0,-.338,.012]],[.062,.071,.061,.024]);
  }
  noDeCera(f,grande);

  // Nó azul-esverdeado guarda a seiva dos arremessos. Duas raízes
  // longas da carga ainda conservam os cacos de lacre nos punhos.
  for(const s of lados){
    const maior=grande&&s<0,k=maior?1.08:grande?.682:s<0?.579:.478;
    f.osso(s<0?13:14).em(0,0,0,0,0,0,k);
    ramo(f,[[0,-.146,-.01],[0,.055,.01],[-.089,.316,.033],[.049,.567,.016],[.031,.707,-.018]],[.107,.164,.134,.154,.11]);
    ramo(f,[[0,.02,.023],[.069,.248,-.037],[-.056,.516,.044],[.068,.839,.017]],[.062,.116,.085,.046],polpa);
    f.em(.035,.749,0);
    f.lofa([[-.24,.119],[-.156,.216],[-.028,.242],[.116,.217],[.174,.107]],8,
        cores(casca,polpa,[grande?cera:mel,.06,.208],[grande?mel:seiva,.2,.52]));
    for(const l of lados){
      ramo(f,[[.014,-.184,.103*l],[-.081,-.037,.207*l],[-.084,.145,.163*l],[.052,.25,.08*l],[.219,.193,.041*l]], [.127,.092,.069,.038,.003],casca,5);
      f.em(.153,-.023,.159*l,0,l*.604,.194);
      f.cor('fa9226',.17,.19).chapa([[-.079,.08],[.06,.072],[.121,-.051],[.004,-.098],[-.073,-.034]],.034);
      f.sai();
    }
    f.sai().sai();
  }
  if(!grande){
    f.osso(15);
    for(const s of lados)ramo(f,[[0,-.019,-.082],[.064*s,-.059,-.285],[.221*s,-.154,-.509],[.305*s,-.051,-.664],[.198*s,.123,-.678]],[.057,.093,.089,.061,.004],s===1?polpa:casca);
    return;
  }

  // A lona estoura para cima. A carga em si continua com as duas cintas,
  // as ripas e o selo do barco. As tiras rasgadas seguem o arco das raízes.
  f.osso(1).em(0,.388,-.265,.226,.048,-.077);
  fardo(f,0,.014,-.026,1.77);
  for(const s of lados){
    f.em(.321*s,.439,-.03,-.251,s*.108,-s*.374);
    f.cor('734132').caixa(.309,.272,.657,.041);
    f.em(0,.019,.042).cor('dac08c').caixa(.081,.303,.621,0).sai();
    f.sai();
    f.em(.273*s,.351,.249,-.35,.1*s,s*.39);
    f.cor(s===1?marinho:'3284a4').chapa([[-.217,0],[0,.009],[.096,.092],[.247,.207],[.021,.206],[-.109,.382],[-.134,.184]],.042);
    f.sai();
    f.em(s*.417,.493,.144,.099,0,-.583*s);
    f.cor(s===1?marinho:'3284a4').chapa([[-.09,0],[.104,.014],[.163,.213],[.105,.309],[.037,.224],[-.06,.452],[-.091,.189]],.061);
    f.sai();
    ramo(f,[[.171*s,.093,.113],[.409*s,.429,-.059],[.52*s,.716,-.177],[.385*s,.925,-.231],[.626*s,1.25,-.106]],[.184,.141,.116,.092,.004]);
    ramo(f,[[.427*s,.477,-.107],[.622*s,.739,-.186],[.703*s,.971,-.024]],[.102,.083,.002],polpa);
    ramo(f,[[.491*s,.638,-.057],[.453*s,.813,-.101],[.475*s,1.019,-.136],[.623*s,1.24,-.106]],[.026,.029,.017,.002],brasa,5);
    f.em(.583*s,.632,-.18,.101,0,-s*.38);
    f.cor(cera,.21,.09).lofa([[-.054,.129],[.04,.118]],8);
    f.em(0,-.059,0).cor(nata,.34).lofa([[-.019,.123],[.02,.133]],8).sai();
    f.sai();
    f.em(.469*s,.404,-.011,0,.467*s,-.563*s);
    f.cor(cera,.17,.09).curva([[0,0,0],[.234*s,.17,.043],[.497*s,.209,-.093],[.56*s,.334,-.191]],[.063,.071,.052,.008],4,{ach:.48});
    f.sai();
    mirnalor(f,.133*s,.421,.147,-.428*s,1.461,.36*s,-.056);
    mirnalor(f,.073*s,.42,.055,-.171*s,1.861,.126*s,-.212);
    broto(f,.062*s,.368,-.155,s,1.135);
  }
  f.sai();
  f.osso(0);
  for(const s of lados){
    ramo(f,[[.163*s,.032,-.156],[.503*s,-.046,-.335],[.648*s,-.219,-.57],[.813*s,-.163,-.938],[.703*s,-.017,-1.19],[.53*s,.013,-1.102]],[.176,.127,.107,.082,.045,.004]);
    ramo(f,[[.218*s,.112,-.222],[.38*s,.017,-.58],[.284*s,-.167,-.921],[.057*s,-.158,-1.129],[.115*s,-.081,-1.273]],[.166,.133,.11,.053,.004],polpa);
  }
}
function poseRaiz(P,e,g){
  const {est,g:golpe}=e;
  const prepara=est==='carrega',bate=est==='bate',volta=est==='recupera';
  const mostra=prepara?u(e.t/.183):bate?1:volta?1-u((e.t-.141)/.173):0;
  const avanca=bate?u(e.t/.087):volta?1-u((e.t-.176)/.215):0;
  const tomba=est==='cai'||est==='quebrado';
  P[LW]=0;
  P[QY]=Math.max(g?-.189:-.233,P[QY]-(g?.083:.115));
  P[CP]=lim(P[CP],-.193,.537);
  P[HP]*=.476;
  P[GL]=g?.994:.884;P[GL+1]=g?.584:.537;P[GL+2]=.58-.14*mostra;
  P[DL]=.351;P[DL+1]=-.164;P[DL+2]=.827;
  const levanta=est==='entra'||est==='fase';
  const peso=g?.89:.717;
  const base=1-mostra;
  P[GR]=P[GR]*mostra-peso*base-(g?.49:.43)*mostra+.145*avanca;
  P[GR+1]=P[GR+1]*mostra+(g?.545:.704)*base;
  P[GR+2]=P[GR+2]*mostra+.471*base+.228*avanca;
  P[DR]=P[DR]*mostra-.211*base-.471*mostra+.61*avanca;
  P[DR+1]=Math.max(g?-.267:-.402,P[DR+1]*mostra+.021*base);
  P[DR+2]=P[DR+2]*mostra+.782*base+.629*avanca;
  // Os nós passam ao largo do lacre e só fecham a pinça à frente dele.
  const abre=g?.968:.857;
  P[CT]*=.56;P[GR]=Math.min(P[GR],-abre+.071*avanca);
  P[GR+2]+=.181*mostra+.451*avanca;
  P[DR]=Math.min(P[DR],-.145+.621*avanca);
  if(g&&golpe?.id==='varre'){
    P[DR+2]+=.92*avanca;P[GR]-=.13*avanca;P[GR+2]+=.16*avanca;
  }
  if(levanta){
    const leva=u(e.t/.52);
    P[GR+1]+=.647*leva;P[GL+1]+=.791*leva;
    P[DR+1]+=.636*leva;P[DL+1]+=.891*leva;
  }
  if(tomba)P[HP]=.246;
  if(est==='tonto'){P[GR+1]+=.236;P[GL+1]+=.226}

}
class Raiz extends B.Boneco{
  constructor(id,k,corpo){
    super(id,B.OFICIAIS[k].modelo,corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
    this.antes=new Float32Array(this.P.length);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,g=this.tipo==='x05_chefe';
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3]*=.346,s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.22:-.137);
    }
    poseRaiz(P,e,g);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    P.set(this.antes);
  }
}
for(const k of ['x05_o1','x05_chefe']){
  const alvo=TIPOS[k],g=k==='x05_chefe';
  Object.assign(alvo,{rig:Raiz,m:{...alvo.m,o:g?.567:.466,b:.36,a:.356,cab:g?2.319:1.873,sobe:g?.013:.074,esc:g?1.377:1.031},
    faz(){const f=new Forma(g?513:507);raiz(f,g);return f}});
}



B.variante('x05_o2',{base:'x09_o3',paleta:{...cais,pano:'159e98',forro:'175453'}});
B.variante('x05_o3',{base:'x09_o1',paleta:{...fardos,pano:'f0842e',forro:'753228'}});
// A gota sai da face do malho só durante a carga de Porto Espólio.
// Usa o emissor de partículas já existente, sem novo corpo ou área de dano.
const tom=B.TOM?.x05;
if(tom&&!tom.gotaDoMalho){
  const anterior=tom.solto;
  tom.gotaDoMalho=true;
  tom.solto=function(p,b,h,dt){
    anterior.call(this,p,b,h,dt);
    for(const e of b.ini){
      if(e.tipo!=='x05_t5'||e.est!=='carrega'||e.t<e.dur*.64||e.t>=e.dur-.04)continue;
      const q=p.bon.get(String(e.id));
      if(!q||q.o<0||Math.floor(e.t*21)===Math.floor((e.t-dt)*21))continue;
      const a=q.b.ponto(p.el.dados,13,.287,1.162,.057);
      p.ef.p(4,a[0],a[1],a[2],.08,-.72,.08,.33,.096,seiva,9,.25,e.y,1.16);
    }
  };
}
})(window.BT);
