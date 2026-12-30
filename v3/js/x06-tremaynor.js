// X06 · O casco que voltou. PROPOSTA para a expedição de Dimas.
// Os tons da nau e o emblema vêm de x-nau-tremaynor. Toda a pintura fica no elenco.
(function(B){
'use strict';
const {Forma,TIPOS,POSE,suave,lim}=B;
const {GR,GL,DR,ER,DL,EL,FR,FL,LW,CT,CP,CR,HR,HP,QY,QZ,QT}=POSE;
const {tronco,bracos,pernas,braco,perna}=B.PECAS;
const h=Math.PI/2,pi=Math.PI,lados=[-1,1],u=v=>suave(lim(v,0,1));
const breu='171728',roxo='26223b',cobre='995029',latao='e1a14e',ouro='ffdb88',bruma='59edda',
  mogno='8a433c',tinta='711638',vermelho='b3283a',piche='2d1721',ferro='363653',aco='53526a';
const caixa=(f,x,y,z,w,a,d,b=0)=>f.em(x,y,z).caixa(w,a,d,b).sai();
const disco=(f,x,y,z,r,t,n=10)=>f.em(x,y,z,h).giro([[r,-t*.5],[r,t*.5]],n).sai();
const paletas={
  t0:['5fd6c2','215b65','304477','ee7052','85ed59','96ffe9','203047','266582'],
  t2:['73a9e8','384580','6e244c','ffb54c','8adc49','77fffd','321e45','ae4351'],
  t5:['599ec2','193c5f','25495a','acd638','53c75b','dcff65','361f36','9f492d'],
  o2:['96eeef','3f6789','3040a2','ffd147','2fceb4','caffff','272844','ffe18a']
};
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
// A leitura de tempo usa o relógio da pose, como em x04-seara. A ficha não é escrita.
class Convés extends B.Boneco{
  constructor(id,tipo,corpo){
    const ficha=B.TROPAS[tipo]||B.OFICIAIS[tipo];
    super(id,ficha.cospe?'band':ficha.modelo,corpo||tipo);
    this.tipo=tipo;this.T=TIPOS[tipo];this.posto=tipo.slice(4);
    this.m={...this.T.m,par:this.G.par};
    this.alt=this.m.c+this.m.n+this.m.p;
    this.C[1]=this.alt+this.m.w+this.m.k*.5-.02;
    this.antes=new Float32Array(this.P.length);
    this.adianta=({t0:.0565,t2:.061,t5:.075,t1:.0785})[this.posto]||0;
    if(ficha.cospe)this.cria=new B.Quadrupede(id,'cria');
  }
  atualiza(dt,e,t,her){
    this.delta=1;
    if(this.adianta&&(e.est==='carrega'||e.est==='recupera')){
      const q=e.est==='carrega'?Math.min(-dt,e.t-(e.dur||e.q.carga)):e.t;
      this.delta=q;
      if(q>=-this.adianta&&q<.261){
        if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e)}
        e=this.leitura;e.est='recupera';e.t=q+this.adianta*(1-u((q-.042)/.219));
      }
    }
    this.cria?.atualiza(dt,e,t);
    super.atualiza(dt,e,t,her);
    if(this.posto==='o2')this.oca=0;
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,d=this.delta,j=this.posto;
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.21:-.095);
    }
    if(j==='t5'){
      // O pescoço e o corpo da Cria dão a elevação e o impulso do golpe pesado.
      const V=this.cria.P,ergue=u((V[7]-.72)/.83);
      const ataque=u((d+.106)/.126)*(1-u((d-.096)/.289));
      const ang=1.046+.82*ergue-1.87*ataque;
      P[QZ]=.747*ataque+V[1]*.6;P[QY]+=V[0]-.154*ataque;
      P[CT]=-.305+.88*ataque;P[QT]=P[CT]*.41;P[CP]=.173-V[2]+.439*ataque;P[HP]=-V[11]*.33;
      P[GR]=-.533+.423*ataque;P[GR+1]=1.18+.453*ergue-.114*ataque;P[GR+2]=.238+(1.397+.12*u((d+.014)/.014))*ataque;
      P[GL]=.446+.151*ataque;P[GL+2]=.237-.32*ataque;P[LW]=0;
      P[DR]=-.262+.318*ataque;P[DR+1]=Math.sin(ang);P[DR+2]=Math.cos(ang);
      P[ER]=0;P[ER+1]=-P[DR+2];P[ER+2]=P[DR+1];
      P[FR+2]+=.797*ataque;P[FL+2]+=.501*ataque;
    }else if(j==='t1'){
      const vai=u((d+.114)/.123)*(1-u((d-.097)/.213));
      P[GR+2]+=.222*vai;P[QZ]+=.213*vai;P[GR]-=.124+.12*vai;P[DR]+=.267*vai;P[GR+2]+=.211*vai;
    }else if(j==='t3'){
      // A mão esquerda fica sob a coronha. O virote sai da calha em +Y local.
      P[POSE.LO]=.132;P[LW]=1;
      const sobe=e.est==='carrega'?u(e.t/.54):e.est==='recupera'?1-u((e.t-.018)/.22):0;
      P[CT]=P[CT]*(1-sobe)-.472*sobe;P[POSE.QX]=.284*sobe;
      P[CP]=P[CP]*(1-sobe)+.13*sobe;P[QY]+=.026*sobe;
      P[GR]=-.294*(1-sobe);
      P[GR+1]=.988+.312*sobe;
      P[GR+2]=.354+.016*sobe;
      P[POSE.LO]=.139-.04*sobe;
      P[DR]=.41*(1-sobe);P[DR+1]=P[DR+1]*(1-sobe);P[DR+2]=1;
      P[ER]=0;P[ER+1]=-1;P[ER+2]=0;
    }else{
      P[HR]-=.137;P[CR]-=.073;P[CP]+=.063;
      const alta=u((P[GR+1]-1.29)/.31),voltada=u((.29-P[DR+2])/.61);
      P[LW]=0;
      P[GR]-=.258*alta+.13*voltada;
      P[GR+2]=Math.max(P[GR+2],P[QZ]+.416-.301*voltada);
      P[DR]-=.27*alta;
      P[DR+2]+=.192*(1-voltada);
      if(e.est==='quebrado'||e.est==='cai')P[DR+2]+=.8;
      if(j==='o2'){
        // Desviar o arco do tricórnio durante o salto e a recuperação.
        const baixa=u((1.33-P[GR+1])/.42);
        P[QY]=Math.max(-.305,P[QY]);P[CP]=lim(P[CP],-.2,.405);
        P[CT]=lim(P[CT],-.64,.64);P[GR]=Math.min(-.22,P[GR])-.155*baixa;
        P[GR+2]=Math.max(.39,P[GR+2])+.19;
        P[GR+1]=Math.max(.79,P[GR+1]);
        P[DR+2]=Math.max(.24+.465*baixa,P[DR+2]);
      }
      if(j==='t2'||j==='t0'){
        const vai=u((d+.11)/.103)*(1-u((d-.056)/.187));
        P[QZ]+=.164*vai;P[GR+2]+=.161*vai;P[GR+2]+=.267*u(d/.049)*(1-u((d-.313)/.175));
      }
    }
    super.escreve(D,o,x,y,z,yaw,k,e,t);P.set(this.antes);
  }
}
// O mesmo molde pode vestir os Afogados da Fenda (X30) sem registrar nada lá.
TIPOS.x06_t0.fazPele=afogado;
for(const [posto,paleta] of Object.entries(paletas)){
  const T=TIPOS['x06_'+posto];
  Object.assign(T,{quad:null,cauda:0,rig:Convés,m:{...TIPOS.band.m},tema:'medieval',
    faz:()=>TIPOS.x06_t0.fazPele(paleta)});
  if(posto!=='t0')T.base='x06_t0';
}
// Bando pirata. Os dois uniformes de Velaryn têm tinta de time. Alterar só RGB.
// A cor branca do sal acompanha a borda da bandana e a bainha da capa.
function tingir(original,cores){
  const mascara=Object.entries(cores).map(([a,b])=>[...B.rgb(a),...B.rgb(b)]);
  return ()=>{
    const f=original.faz(),{a,c,p}=f;
    for(let i=0,j=0;i<c.length;i+=9,j+=12){
      if(a[j+2]||a[j]===13)continue;
      for(const [r,g,b,x,y,z] of mascara){
        const v=c[i]/r;
        if(v<.67||v>1.13||Math.abs(c[i+1]-g*v)>1e-10||Math.abs(c[i+2]-b*v)>1e-10)continue;
        const sal=a[j]===2&&a[j+3]&&p[i+1]<.226&&p[i+4]<.25||a[j]===0&&p[i+1]<-.475&&a[j+3];
        for(let k=i;k<i+9;k+=3){
          c[k]=(sal?.489:x)*v;c[k+1]=(sal?.348:y)*v;c[k+2]=(sal?.214:z)*v;
        }
        break;
      }
    }
    return f;
  };
}
for(const [j,base,cores] of [
  ['t1','arpao',{'3b4660':'981f3d','4d4438':roxo,'4a3a44':'292a53','6a5058':latao,'3f7f7a':ouro,'b5342c':'f02544','28314c':roxo}],
  ['t3','besta',{'2c5058':'ce2046','16252a':tinta,'3a4048':'323458','55606a':'e5ac57','2b3f48':'2b335b','8a5a35':'ffbd61','3a3346':roxo}]
]){
  const fonte=TIPOS[base];
  Object.assign(TIPOS['x06_'+j],{base,tema:'medieval',rig:Convés,m:{...fonte.m},faz:tingir(fonte,cores)});
}
B.variante('x06_t4',{base:'x09_t4',adianta:.059,paleta:{
  pano:'d82a46',forro:'302749',acento:'ffbd57',couro:'642439',armadura:'2b2957',escudo:'9a2742'
}});
// A criatura recebe a mesma sequência do oficial. A inclinação do tronco e o arco
// da mão dirigem as articulações. A base fica no plano do chão.
class Mare extends B.Boneco{
  constructor(id,k,corpo){
    super(id,B.OFICIAIS[k].modelo,corpo||k);
    this.T=TIPOS[k];this.tipo=k;this.m={...this.m,...this.T.m};
    this.rot=new Float32Array(9);this.prepara=0;this.golpe=0;
  }
  atualiza(dt,e,t,her){
    super.atualiza(dt,e,t,her);
    const a=e.est==='carrega',b=e.est==='bate'||e.est==='sopra',r=e.est==='recupera';
    const carga=a?u(e.t/(e.g?.carga||1)):0;
    const vai=b?1:r?1-u(e.t/(e.g?.rec||.39)):0;
    this.prepara+=(carga-this.prepara)*(1-Math.exp(-23*dt));
    this.golpe+=(vai-this.golpe)*(1-Math.exp(-32*dt));
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const A=Math.cos(yaw),S=Math.sin(yaw),R=this.rot,P=this.P;
    const osso=(n,a,b,c,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{
      POSE.rot(R,ry,rx,rz);
      const i=o+n*12;
      for(let j=0;j<3;j++){
        const m=(j===0?sx:j===1?sy:sz)*k;
        D[i+j]=m*(A*R[j]+S*R[j+6]);D[i+j+4]=m*R[j+3];D[i+j+8]=m*(A*R[j+6]-S*R[j]);
      }
      D[i+3]=x+(A*a+S*c)*k;D[i+7]=y+b*k;D[i+11]=z+(A*c-S*a)*k;
    };
    const est=e.est,g=e.g?.id,carga=this.prepara,vai=this.golpe;
    const reage=est==='tonto'?1-u(e.t/(e.tt||.4)):0;
    const cai=est==='cai'||est==='quebrado'?u(e.t/.432):0;
    const fase=e.fase||1,entra=est==='entra'||est==='fase'?Math.sin(pi*u(e.t/1.27)):0;
    this.T.movimento(osso,P,t,g,carga,vai,cai,reage,fase,entra,this.giro||0);
  }
}
function registrar(k,faz,movimento,cab,sobe){
  const T=TIPOS['x06_'+k];
  Object.assign(T,{rig:Mare,m:{...T.m,cab,sobe,esc:1},tema:'medieval',faz,movimento});
}
// O pé da água fica sempre deitado. Marolas em alturas distintas deixam a junção
// visível sem usar material transparente ou textura adicional.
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
// Braço do Lance Cinzento. Os elos do golpe original saem do argolão na ponta.
const juntas=[1,3,4,5,6,7,8,9,10,11,12,13],nJ=juntas.length;
const raio=i=>.347-.0214*i+.026*Math.sin(i*.714);
function lula(){
  const f=new Forma(617);
  agua(f,.895,'155e82','6bfbe6');
  for(let i=0;i<nJ;i++){
    const r=raio(i),b=raio(i+1);
    f.osso(juntas[i]);
    f.lofa([[-.043,r*.873],[.067,r],[.211,b],[.255,b*.843]],10,{
      t0:i===0?1:0,t1:i===nJ-1?1:0,
      cores:(j,q)=>q===9||q===8||q===0?['f78353',.14]:q===1||q===7?['ec4a49',.23]:[i%4===0?'932553':'b1284f',.31]});
    for(const s of lados){
      // Duas fileiras de ventosas com borda alta.
      f.em(.392*r*s,.118,.792*r,0,.419*s,0,r);
      f.cor('ffb779',.19).em(0,0,0,h).giro([[.294,-.062],[.426,.187],[.409,.249],[.286,.29],[.253,.14]],9,{t0:0,t1:0});
      f.cor('751a45',.35).giro([[.242,.125],[.255,.172]],9).sai().sai();
      if(i%2===0)f.cor('ffb75e',.1,.37).em(s*r*.93,.149,-.018,0,h*s).bola(r*.142,r*.193,r*.091,6,3).sai();
    }
  }
  f.osso(13).cor('9b2653',.3).lofa([[.18,.093],[.32,.066,0.05,.021],[.395,.017,.02,.073]],8);
  f.cor(cobre,.52).lofa([[-.084,.154],[-.015,.183],[.072,.159]],10);
  f.cor(latao,.47).lofa([[-.05,.178],[-.017,.192],[.022,.182]],10,{t0:0,t1:0});
  for(const s of lados)disco(f.cor(ouro,.39),s*.091,-.01,.162,.028,.035,6);
  f.cor(aco,.47).curva([[-.09,.003,.121],[-.091,.004,.218],[0,.004,.262],[.092,.004,.224],[.093,.004,.115]],.028,6);
  return f;
}
function curvaLula(osso,P,t,g,carga,vai,cai,reage,fase,entra,giro){
  osso(0,0,0,0);
  let x=0,y=.052,z=0;
  const ondula=t*1.935,alvo=lim(.56*P[GR+2]+.35*P[DR+2],-.53,.68);
  for(let i=0;i<nJ;i++){
    const a=i/(nJ-1),onda=.122*Math.sin(ondula+.83*i);
    const pesa=u(i/3);
    const rx=(.17-.263*Math.sin(5.1*a)+.135*P[CP]+onda+.27*carga+.614*vai*alvo)*(1-cai)*pesa+cai*1.32*pesa;
    const rz=(.912*Math.sin(a*6.51-.6)-a*.73+onda-.32*carga+.32*reage-.14*entra+.19*P[CT])* (1-.47*vai)*pesa;
    const ang=.26*Math.sin(ondula*.51)+giro;
    const dx=-Math.sin(rz),dy=Math.cos(rx)*Math.cos(rz),dz=Math.sin(rx)*Math.cos(rz);
    const dx1=dx*Math.cos(ang)+dz*Math.sin(ang),dz1=dz*Math.cos(ang)-dx*Math.sin(ang);
    osso(juntas[i],x,y,z,rx,ang,rz);
    if(i===6)osso(2,x+.219,y,z);
    x+=dx1*.202;y+=dy*.202;z+=dz1*.202;
  }
}
registrar('o1',lula,curvaLula,2.92,.19);
// Sombra de Casco. A mancha engrossa na frente da quilha e escoa pela popa.
// Um par de reflexos frios acompanha as duas bordas altas da onda.
function sombra(){
  const f=new Forma(633);
  agua(f,.842,'1c2145','897af4');
  f.osso(1);
  f.lofa([[.027,.528,.421],[.134,.472,.452],[.382,.218,.374,0,-.063],[.62,.186,.35,0,-.097],[.787,.261,.38]],9,
    {cores:(j,q)=>[q===8?'524398':q===1?'252653':'161933',.39]});
  for(const s of lados){
    f.cor('383576',.19).curva([[.34*s,.128,.028],[.167*s,.277,.153],[.252*s,.667,-.051],[.473*s,.865,-.386]],[.124,.051,.084,.027],7);
    f.cor('8b6bef',.17,.48).curva([[.368*s,.072,.12],[.174*s,.28,.195],[.226*s,.537,.09]],[.024,.032,.004],5);
  }
  f.osso(2);
  // Laçada pelo centro, como a peça de baixo da embarcação vista contra o céu.
  const casco=[[-1.27,.027,.032,.275],[-.772,.303,.193,.106],[-.188,.506,.309,.052],[.233,.512,.362,.055],[.682,.365,.311,.172],[1.04,.126,.216,.409],[1.209,.019,.047,.626]];
  f.em(0,0,0,h).lofa(casco.map(([z,x,y,k])=>[z,x,y,0,-k]),8,
    {e:3,cores:(j,q)=>[q===7?'484590':q===3?'1c1434':['12162c','13132b','211943','251c50','191637','17234f'][j],.44]});
  f.sai();
  f.cor('433577',.51).curva([[0,-.065,-.87],[0,-.272,-.21],[0,-.316,.224],[0,-.185,.681],[0,.167,1.05],[0,.61,1.202]],[.03,.143,.141,.13,.081,.013],6,{ach:.64});
  for(const s of lados){
    f.cor('3e388e',.21).curva([[.05*s,.492,1.125],[.313*s,.306,.765],[.528*s,.21,.207],[.513*s,.174,-.306],[.216*s,.294,-.951]],[.018,.087,.076,.064,.009],6);
    f.em(.255*s,.147,.854,0,.64*s,.355*s);
    f.cor('101326',.26).chapa([[-.224,.069],[.218,.059],[.089,-.089],[-.125,-.099]],.123,.17);
    f.em(.008*s,-.005,.063).cor('72feff',.12,2.19).chapa([[-.179,.031],[.169,.047],[.049,-.037],[-.071,-.044]],.024,.085).sai().sai();
    f.cor('7e72eb',.13,.91).curva([[.061*s,.46,1.12],[.317*s,.354,.792],[.53*s,.247,.261],[.514*s,.21,-.237]],[.007,.03,.021,.006],5);
    f.osso(s<0?13:14);
    for(let i=0;i<3;i++){
      const z=.36-.238*i,y=.071-.115*i,ext=1.195-.138*i;
      const curva=[[0,y,z],[s*.356,y+.011,z-.453],[s*.614,y+.251,z-.863],[s*.693,y+.414,z-ext],[s*.621,y+.725,z-ext-.234]];
      f.cor(i===0?'26244e':i===1?'3d2781':'201739',.36).curva(curva,[.126,.169,.124,.073,.009],6,{ach:.549});
      f.cor(i===1?'59edda':'8171ff',.17,.69).curva(curva.map(([x,a,b],k)=>[x+.044*s,a+.027,b+.076-.016*k]),[.013,.027,.021,.014,.006],4);
    }
    f.osso(2);
  }
  return f;
}
function correrSombra(osso,P,t,g,carga,vai,cai,reage,fase,entra,giro){
  const a=Math.sin(2.16*t)*.038,cruza=g==='cruz'?vai:0;
  const salto=.794+a+.258*entra-.288*carga+.19*vai-.214*reage;
  const yaw=P[CT]*.438+giro,rol=P[CR]+.126*Math.sin(t*2.26)+.292*carga;
  const avanco=P[QZ]*.4+.19*vai-.166*carga;
  osso(0,0,0,0);
  osso(1,0,0,0,0,.21*Math.sin(t),0,1,salto/.705*(1-.46*cai),1);
  osso(2,0,salto*(1-.522*cai),avanco,.084+P[CP]*.306-.154*carga+.183*vai,yaw,rol,1,1-.545*cai,1);
  for(const s of lados){
    const dx=s*.358,dz=-.096;
    osso(s<0?13:14,dx*Math.cos(yaw)+dz*Math.sin(yaw),salto*(1-.52*cai)+s*.261*rol+.027,avanco+dz*Math.cos(yaw)-dx*Math.sin(yaw),
      .145+.214*Math.cos(t*2.26+.77*s)-.196*vai,yaw-s*(.323*carga+.188*cruza),rol+s*P[CT]*.191,1,1-cai*.64,1);
  }
}
registrar('o3',sombra,correrSombra,2.72,.142);
})(window.BT);
