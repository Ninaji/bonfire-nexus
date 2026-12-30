// X12 · Sairajah. Bandeira trocada. PROPOSTA de figurino, Sinais eólicos.
(function(B){
'use strict';
const {Forma,TIPOS,POSE,lim,suave}=B;
const {GR,GL,DR,ER,DL,EL,HP,CP,FR,FL,LW,QY,CT,HR}=POSE;
const {sin,cos,PI}=Math,H=PI/2,passo=u=>suave(lim(u,0,1));
const noite='162344',azul='224592',turquesa='169ca7',celeste='80efeb',
      marfim='fff1d6',linho='fbe5ad',rubi='bd2331',ouro='ffc35a',bronze='bc6634',
      latão='edac64',fio='ffdfac',couro='663331',sombra='291833';
// Pintura por pigmento e por osso. Um fator de luz por triângulo preserva o cinzelado.
// Só as cores da cópia mudam. Nunca modificar posição, normal, UV, osso ou material.
function tingir(F,tabela){
  const tintas=Object.entries(tabela).map(([cor,nova])=>[B.rgb(cor),nova]);
  const {a,c,p}=F;
  for(let i=0,j=0;i<c.length;i+=9,j+=12){
    if(a[j+3])continue;
    for(const [cor,nova] of tintas){
      const s=c[i]/cor[0];
      if(s<.66||s>1.14||Math.abs(c[i+1]-s*cor[1])>1e-10||Math.abs(c[i+2]-s*cor[2])>1e-10)continue;
      const tinta=typeof nova==='function'?nova(a[j],(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3):nova;
      if(tinta){const [r,g,b]=B.rgb(tinta);
        for(let l=i;l<i+9;l+=3){c[l]=s*r;c[l+1]=s*g;c[l+2]=s*b}
      }
      break;
    }
  }
  return F;
}
function trama(T,tabela){
  const faz=T.faz;
  T.faz=()=>tingir(faz.call(T),tabela);
}
// As três bitolas do cabo enrolado no cinto. A lâmina mantém o fio do podão.
for(const [j,adianta,pano,forro] of [[0,.066,'fc9424','224592'],[2,.057,'f28520','262964'],[5,.056,'ef651d','26368a']]){
  const id='x12_t'+j;
  B.variante(id,{base:'x09_t'+j,adianta,paleta:{pano,forro,acento:turquesa,armadura:noite,couro}});
  const T=TIPOS[id],Rig=T.rig;
  T.rig=class Cortador extends Rig{
    escreve(D,o,x,y,z,yaw,k,e,t){
      const P=this.P,gesto=this.emGolpe?this.leitura:e,volta=gesto.est==='recupera';
      const v=volta?passo(gesto.t/.052)*(1-passo((gesto.t-.274)/.15)):0;
      const r=P[DR+2],a=P[GR],b=P[GR+1],c=P[GR+2],d=P[GL+2],f=P[DR],g=P[POSE.QZ];
      if(j===0){P[POSE.QZ]+=.15*v;P[GR+2]+=.106*v}
      if(j===2)P[GL+2]+=.089;
      if(j===5){
        const fim=volta?passo((gesto.t-.25)/.067)*(1-passo((gesto.t-.37)/.09)):0;
        P[GR]-=.195*v+.126*fim;P[GR+1]-=.128*v;P[GR+2]+=.183*v+.087*fim;P[DR]+=.108*v-.32*fim;P[DR+2]+=1.55*fim;
        P[POSE.QZ]+=.108*v;
      }
      super.escreve(D,o,x,y,z,yaw,k,e,t);
      P[DR+2]=r;P[GR]=a;P[GR+1]=b;P[GR+2]=c;P[GL+2]=d;P[DR]=f;P[POSE.QZ]=g;
    }
  };
  trama(TIPOS[id],{
    '8cd844':linho,'25835a':'c57432','e2ff86':'fff3d2',
    'da3043':'187984','ab5938':bronze,'332338':'3d2733',
    [pano]:(o,x,y,z)=>o===15?(x<0?'fcaf33':pano):o===0&&z<.18?turquesa:null,
    [couro]:(o,x,y,z)=>o===0&&y>.052?(x*y>0?'e9a54e':'f6cf85'):null
  });
}
// X10 ainda não tem pigmentos no adaptador compartilhado. A máscara abaixo é
// exclusiva da escolta. As três costuras claras seguem os gomos da vela no capuz.
for(const [j,tecido,forro,tom,adianta] of [[1,'a52f41','601e33','128990',.076],[3,'317271','1b404d','0e7686',0],[4,'7963a2','422e52','136680',.061]]){
  const nome='x12_t'+j,T=TIPOS[nome],base='x10_t'+j,origem=TIPOS[base],arma=T.arma;
  const tinta={
    [tecido]:(o,x,y,z)=>o===2?(y>.268&&Math.abs(x)<.055?ouro:y<.125?tom:marfim):tom,
    [forro]:(o,x,y,z)=>o===2&&y>.13&&y<.323?azul:noite,
    '374455':(o,x,y,z)=>o===13?'835333':o===1||o===3||o===5?'455678':'784735',
    '4b2c27':(o,x,y,z)=>o===0&&y>.026?latão:o===14&&z>.127?ouro:'482533',
    'f2b550':ouro,'bc6339':bronze,'894035':turquesa,'72352f':noite,
    '962131':azul,'942330':azul,'db3427':turquesa,'ab293c':tom,'373344':noite,
    'eac68a':o=>o===14?rubi:marfim,'dd3823':celeste,'c94839':azul
  };
  class Anel extends origem.rig{
    constructor(id,k,corpo){
      super(id,base,corpo||k);this.T=T;this.tipo=k;this.G=POSE.GUARDA[arma];this.m.par=this.G.par;
    }
    atualiza(dt,e,t,her){
      const q=e.est==='carrega'?Math.min(-dt,e.t-(e.dur||e.q.carga)):e.est==='recupera'?e.t:1;
      this.avanca=adianta&&q>=-adianta&&q<.261;
      if(this.avanca){
        if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e)}
        e=this.leitura;e.est='recupera';e.t=q+adianta*(1-passo((q-.042)/.219));
      }
      super.atualiza(dt,e,t,her);
    }
    escreve(D,o,x,y,z,yaw,k,e,t){
      if(this.avanca&&e===this.fonte)e=this.leitura;
      const P=this.P,volta=e.est==='recupera',arma=e.est==='carrega';
      if(!this.guarda)this.guarda=new Float32Array(P.length);
      this.guarda.set(P);
      if(j===1){
        P[GL+2]+=.165;P[GL]+=.099;
      }
      if(j===3){
        // A ficha arma o arco. O trilho da besta se alinha ao disparo no
        // lugar da flecha, com a mão de apoio livre para baixar no susto.
        const u=arma?passo(e.t/.36):volta?1-passo((e.t-.048)/.2):0;
        P[LW]=e.est==='tonto'?0:1;
        P[GR+2]=Math.max(.117,P[GR+2]);
        P[GR+1]+=arma?.225*u:0;
        if(volta){P[GR+1]=Math.min(P[GR+1],1.137);P[GR]-=.186*(1-passo((e.t-.26)/.16))}
        P[CT]+=(-.387-P[CT])*u;
        P[DR]=.13*(1-u);P[DR+1]=-.038*(1-u);P[DR+2]=1;
        P[ER]=0;P[ER+1]=-1;P[ER+2]=P[DR+1];
        if(e.est==='tonto'){P[GL]+=.124;P[GL+1]-=.17}
      }
      if(j===4){
        P[GR]-=.059; P[GL+2]+=e.est==='tonto'?.297:.123;
      }
      super.escreve(D,o,x,y,z,yaw,k,e,t);
      P.set(this.guarda);
    }
  }
  Object.assign(T,{base,tema:B.temasInimigos.x12,rig:Anel,m:{...origem.m},faz:()=>tingir(origem.faz(),tinta)});
}
// O ombro do ladrão leva três faixas de cores a alturas distintas, como o sinal.
// O laçador traz a seda de retirada enrolada no punho. No avesso ela é marfim.
B.variante('x12_o1',{base:'x04_o2',paleta:{pano:'244187',forro:noite,manga:'da382c',acento:rubi}});
trama(TIPOS.x12_o1,{
  'da382c':(o,x,y,z)=>(o===3||o===5)?(y<-.112?celeste:y<-.04?ouro:rubi):null,
  'a72934':o=>o===2?turquesa:null,'641530':noite,'35425b':'362c44','174f53':noite,'c6b551':ouro,'20645a':turquesa,'758539':rubi,'91ab45':'db243b'
});
B.variante('x12_o2',{base:'x09_o3',paleta:{pano:'ad193b',forro:'4d2464',acento:celeste,armadura:noite,couro}});
trama(TIPOS.x12_o2,{
  '8cd844':linho,'25835a':bronze,'e2ff86':marfim,
  'fff0c4':(o,x)=>o===15?(x<0?turquesa:rubi):turquesa,
  'ce8242':azul,'ae6131':noite,'6c3930':'b46538','ecb663':ouro,'da3043':celeste,
  'a1cacc':(o,x,y,z)=>o===16?(x>.025?fio:'ea2246'):null,
  '332338':(o,x,y,z)=>o===4||o===6?(y>-.3?turquesa:azul):null,
  [couro]:(o,x,y,z)=>o===4||o===6?(y<-.2?rubi:linho):null,
  'ab5938':o=>o===4||o===6?marfim:bronze
});
// O cabo passa por fora do queixo ao descer. O laçador inclina a cabeça
// no giro para deixar a mão de trabalho acima da aba do turbante.
for(const j of [1,2]){
  const T=TIPOS['x12_o'+j],Rig=T.rig;
  T.rig=class Sinalista extends Rig{
    escreve(D,o,x,y,z,yaw,k,e,t){
      const P=this.P,rz=P[HR],f=P[DR+2],g=e.g?.id;
      if(g==='meia'&&e.est==='recupera')P[DR+2]+=.73*(1-passo((e.t-.11)/.17));
      if(g==='colhe'&&e.est==='recupera')P[DR+2]+=1.12*passo((e.t-.32)/.13)*(1-passo((e.t-.56)/.18));
      if(g==='cirandar'&&(e.est==='sopra'||e.est==='carrega'))P[HR]-=.26;
      super.escreve(D,o,x,y,z,yaw,k,e,t);
      P[HR]=rz;P[DR+2]=f;
    }
  };
}
// A linha estendida segue o gancho do palco. Duplicar somente o lote de
// desenho para a seda permite preservar todos os elos das outras expedições.
function laco(el){
  const lotes=el.tipos;
  if(lotes.sedaX12)return lotes.sedaX12;
  const {g:geo,m:original,cap,tris}=lotes.elo,g=geo.clone(),m=original.clone();
  const {position:p,color:c,iA:A,iB:S}=g.attributes;
  const rubra=B.rgb('df1843'),borda=B.rgb('ffe392'),luz=B.rgb('ff9581');
  for(let i=0;i<p.count;i+=3){
    const cor=p.getX(i)>.063?borda:p.getY(i)>.019?luz:rubra;
    for(let j=i;j<i+3;j++)c.setXYZ(j,...cor);
  }
  m.geometry=g;m.customDepthMaterial=original.customDepthMaterial;
  el.cena.add(m);
  const fita=lotes.sedaX12={g,m,cap,tris,k:0,A,B:S};
  lotes.x12_o2.g.addEventListener('dispose',()=>{
    m.removeFromParent();g.dispose();delete lotes.sedaX12;
  });
  return fita;
}
const tom=B.TOM.x12,oficial=tom.oficial;
tom.oficial=function(p,b,e,q,dt){
  if(e.tipo!=='x12_o2'||q.o<0||!e.g)return oficial.call(this,p,b,e,q,dt);
  const lotes=p.el.tipos,elo=lotes.elo;
  lotes.elo=laco(p.el);
  try{oficial.call(this,p,b,e,q,dt)}
  finally{lotes.elo=elo}
};
// Ofícios do Vento. Fole e diapasão têm a mesma empunhadura de couro.
const preto='21162b',aço='739daa',verde='177775',pele='b35836';
const liga=c=>[c,.39],cores=(...c)=>({cores:i=>Array.isArray(c[i])?c[i]:[c[i]]});
const los=(x,y)=>[[0,y],[x,0],[0,-y],[-x,0]];
const placa=(F,c,x,y,z,pts,e=.014,b=.13)=>F.em(x,y,z).cor(c).chapa(pts,e,b).sai();
const disco=(F,c,x,y,z,r,e=.018,n=9)=>F.em(x,y,z,H).cor(c,.35).lofa([[-e/2,r],[e/2,r]],n).sai();
function anel(F,c,y,r,h,n=9){
  F.cor(c,.33).lofa([[y,r],[y+h,r]],n);
}
function punho(F){
  F.osso(13).lofa([[-.17,.033],[-.139,.064],[-.104,.043],[.097,.042],[.137,.063],[.164,.052]],9,cores(liga(ouro),liga(bronze),couro,liga(bronze),liga(ouro)));
}
function vestir(F,m,chefe){
  const w=chefe?1:1.22,pano=chefe?azul:verde,dobra=chefe?turquesa:azul;
  for(const s of [-1,1]){
    const p=s<0?7:10,j=s<0?3:5;
    F.osso(p).lofa([[-m.c-.041,.079,.086],[-m.c+.114,.11*w,.127],[-.162,.134*w,.125],[-.018,.109*w,.11],[.055,.094,.09]],8,{e:3,...cores(couro,noite,noite,preto)});
    F.osso(p+1);
    F.lofa([[-m.n-.013,.078],[-m.n+.052,.083],[-.252,.097*w],[-.161,.111*w],[-.103,.115*w],[.042,.087]],8,{e:2.75,...cores(couro,pano,liga(bronze),liga(ouro),couro)});
    F.manto([[.039,.108*w,.129],[-.083,.137*w,.13],[-.267,.102*w,.106],[-.318,.092*w,.098]],-1.46,1.46,5,cores(liga(latão),liga(chefe?azul:bronze),liga(ouro)));
    placa(F,ouro,0,-.084,.126,los(.04,.068),.023);
    F.osso(p+2).lofa([[-m.p,.102*w,.159,0,.055],[-m.p+.034,.11*w,.171,0,.06],[-.006,.1*w,.153,0,.053],[.078,.086,.099]],8,{e:3.6,...cores(preto,couro,couro)});
    F.em(0,-.02,.168,.12).cor(chefe?latão:bronze,.38).caixa(.171*w,.081,.128,.023,.96).sai();
    F.osso(j).lofa([[-m.b-.037,.073],[-m.b+.025,.086],[-.209,.11*w],[-.088,.122*w],[.032,.128*w],[.102,.071]],8,{e:3,...cores(noite,dobra,pano,noite,pano)});
    if(chefe||s<0){
      F.lofa([[-.187,.143*w,.163*w],[-.155,.15*w,.166*w],[-.064,.145*w,.158*w],[.036,.161*w,.164*w],[.118,.074*w,.094*w]],8,{e:3,...cores(liga(ouro),pano,liga(chefe?turquesa:bronze),liga(latão))});
      placa(F,ouro,.025*s,-.041,.156*w,los(.049,.058),.024);
    }
    F.osso(j+1);
    F.lofa([[-m.a-.024,.071],[-m.a+.025,.086*w],[-m.a+.068,.091*w],[-.139,.102*w],[-.071,.115*w],[.026,.087]],8,{e:2.8,...cores(couro,liga(ouro),liga(chefe?noite:bronze),dobra,pano)});
    F.em(0,-m.a-.047,0);
    F.cor(preto).caixa(.141,.163,.146,.026,.95);
    F.em(-.057*s,.022,.061,0,0,-s*.28).cor(couro).caixa(.066,.106,.082,.01,.85).sai();
    for(const y of [-.043,0,.043])F.em(.019*s,y,.065).cor(couro).caixa(.081,.032,.053,.007).sai();
    F.sai();
  }
  F.osso(0);
  F.lofa([[-.158,.244*w,.184],[-.121,.249*w,.193],[-.036,.209*w,.169],[.036,.203*w,.16],[.115,.196*w,.153],[.151,.185*w,.146]],9,{e:2.7,...cores(liga(ouro),pano,dobra,couro,couro)});
  placa(F,bronze,0,.056,.168,los(.114,.081),.037);
  placa(F,ouro,0,.056,.191,los(.069,.056),.013);
  placa(F,chefe?rubi:turquesa,0,.056,.199,los(.036,.035),.013);
  F.osso(1);
  F.lofa([[-.042,.166*w,.132],[.052,.181*w,.143],[.161,.201*w,.171],[.279,.227*w,.184],[.388,.247*w,.165],[.471,.161*w,.123],[.536,.095,.097]],8,{e:3,...cores(noite,pano,pano,liga(chefe?azul:bronze),pano,pele)});
  for(const s of [-1,1]){
    F.cor(chefe?latão:ouro,.223).curva([[s*.211*w,.377,.12],[s*.158*w,.307,.182],[s*.04,.238,.192],[s*.022,.183,.169]],[.026,.021,.018,.014],5);
    F.cor(couro).curva([[s*.185*w,.402,.095],[s*.246*w,.414,.015],[s*.189*w,.387,-.13],[s*.086,.101,-.151]],[.038,.046,.043,.039],6);
  }
  disco(F,ouro,0,.232,.196,.075,.032);
  disco(F,noite,0,.232,.218,.055);
  placa(F,celeste,0,.232,.232,los(.031,.042));
  F.em(0,.422,0,-.066,0,.094);
  F.lofa([[-.092,.202*w,.19],[-.073,.224*w,.211],[.002,.249*w,.206],[.039,.19*w,.178],[.048,.176*w,.159]],9,{e:3,...cores(ouro,chefe?marfim:noite,dobra,linho)}).sai();
}
function face(F,chefe){
  const tez=chefe?'c86c3e':'9a4b36';
  F.osso(2).em(0,-.007,.006,0,0,0,chefe?1.125:1.17);
  F.cor(tez).lofa([[.018,.081,.103,0,.056],[.086,.156,.149,0,.024],[.199,.176,.172],[.281,.182,.175],[.352,.123,.108]],9,{e:3.8});
  for(const s of [-1,1]){
    F.em(.174*s,.158,0,0,.07*s,.26*s).cor(tez).lofa([[-.057,.028,.026],[.016,.042,.037],[.068,.034,.033]],6).sai();
    F.em(s*.081,.177,.171,0,.124*s,s*.21);
    placa(F,preto,0,.003,.008,[[-.062,.031],[.062,.031],[.057,-.029],[-.061,-.029]],.019);
    placa(F,marfim,0,.002,.019,[[-.052,.024],[.053,.024],[.047,-.022],[-.049,-.022]],.011);
    disco(F,chefe?turquesa:'da6f17',-.007*s,.003,.024,.027,.008);
    disco(F,preto,-.009*s,.004,.029,.017,.008);
    disco(F,marfim,-.008*s-.006,.013,.034,.007,.004,5);
    placa(F,preto,0,.042,.016,[[-.065,-.018],[-.066,.007],[-.01,.017],[.068,.011],[.061,-.013]],.017);
    F.sai();
  }
  F.cor(tez).lofa([[.114,.028,.02,0,.166],[.142,.03,.038,0,.17],[.182,.012,.013,0,.155]],5);
  if(!chefe){
    F.cor(preto).lofa([[-.113,.047,.051,0,.116],[-.023,.129,.098,0,.092],[.075,.178,.155,0,.031],[.115,.16,.143,0,.028]],8,{e:3});
    for(const s of [-1,1]){
      F.cor('502533').curva([[0,.114,.184],[s*.073,.098,.188],[s*.133,.118,.152],[s*.154,.134,.098]],[.018,.039,.023,.006],5);
      F.cor(preto).curva([[s*.148,.159,.078],[s*.128,.054,.111],[s*.048,-.113,.133]],[.028,.054,.003],5);
      F.em(s*.193,.136,.016,.14,.78*s,.21*s);
      disco(F,bronze,0,0,0,.058,.052);disco(F,ouro,0,0,.034,.041);F.sai();
    }
    F.em(0,-.071,.142);anel(F,ouro,-.027,.089,.033);F.sai();
  }else{
    F.em(.006,.086,.173,.116,0,-.093);
    placa(F,'521e2d',0,0,0,[[-.067,.008],[.068,.013],[.049,-.009],[-.042,-.002]],.015);
    placa(F,marfim,.016,.005,.009,[[-.041,.003],[.035,.005],[.02,-.004]],.006);
    F.sai();
  }
  F.sai();
}
function capacete(F){
  F.osso(2).em(0,0,-.016,0,0,0,1.17);
  F.cor(noite).manto([[.338,.146,.185],[.234,.197,.207],[.116,.205,.188],[-.02,.207,.2]],1.004,5.279,9,{e:3,dentro:preto});
  F.lofa([[.238,.221,.224],[.27,.229,.231],[.309,.226,.223],[.351,.209,.205],[.431,.15,.141],[.481,.072,.064],[.54,.011,.01]],10,
    {e:2.51,cores:(j,i)=>[liga(ouro),[azul],liga(bronze),i%2?liga(ouro):liga(latão),liga(bronze),liga(ouro)][j]});
  placa(F,bronze,0,.301,.228,[[-.122,.035],[0,.145],[.122,.035],[0,-.077]],.031,.21);
  placa(F,ouro,0,.32,.247,los(.054,.079));placa(F,turquesa,0,.318,.256,los(.031,.059));
  F.sai();
}
// Tubos abertos com boca de bronze batido e garganta escura.
function tubo(F,L,R){
  F.lofa([[0,R*.59],[L*.18,R*.63],[L*.28,R*.72],[L*.68,R*.71],[L*.753,R*.82],[L*.795,R*.81],[L*.855,R*.74],[L*.955,R],[L,R],[L-.006,R*.769],[L*.901,R*.54],[L*.76,R*.49]],9,
    {t1:0,cores:(j,i)=>[liga(bronze),liga(ouro),i%2?liga(latão):liga('d68942'),liga(bronze),[turquesa],liga(ouro),liga(bronze),liga(ouro),liga(linho),['86391f'],[preto]][j]});
  F.em(0,L*.78,0).cor(preto).lofa([[0,R*.55],[.006,R*.54]],9).sai();
}
function guarda(F,m){
  vestir(F,m,false);face(F,false);capacete(F);
  // Ombreira assimétrica. Os tubos prendem na braçadeira atrás da placa.
  F.osso(1).em(.389,.372,-.051,0,.223,-.09);
  F.lofa([[-.171,.178,.204],[-.138,.197,.217],[.032,.21,.219],[.144,.173,.182],[.163,.152,.167]],8,{e:2.75,...cores(liga(ouro),liga(bronze),liga(latão),liga(ouro))});
  for(const [x,z,h,r] of [[-.015,-.071,.742,.097],[.123,-.009,.583,.083],[.074,.11,.363,.066]]){
    F.em(x,.064,z,0,0,-.148);tubo(F,h,r);F.sai();
  }
  placa(F,noite,.048,.016,.202,los(.117,.153),.052);
  placa(F,ouro,.048,.019,.233,los(.082,.117));placa(F,turquesa,.048,.019,.245,los(.054,.086));F.sai();
  F.osso(15);
  F.cor(noite).manto([[.089,.238,.123,0,.05],[-.24,.31,.148,0,-.082],[-.945,.39,.17,0,-.24]],1.92,4.362,8,{dentro:azul,cores:(j,i)=>[i===0||i===7?ouro:j?verde:turquesa]});
  punho(F);F.em(0,.126,0);tubo(F,.824,.147);F.sai();
  for(const s of [-1,1])F.cor(ouro,.32).curva([[0,.282,0],[s*.138,.457,0],[s*.186,.54,0],[s*.106,.763,0]],[.047,.055,.026,.014],6);
  // Válvula de mão na guarda de bloqueio. O vão central deixa ver o volante.
  F.osso(14);
  F.cor(couro).curva([[0,-.147,.13],[0,-.095,0],[0,.093,0],[0,.143,.13]],.033,6);
  F.em(0,.036,.145,H);
  F.giro([[.254,-.089],[.306,-.054],[.332,.027],[.295,.091],[.25,.097],[.25,-.089]],10,
    {t0:0,t1:0,...cores(liga(ouro),liga(bronze),liga(latão),liga(ouro),liga(bronze))});
  for(let i=0;i<6;i++){
    F.em(0,.014,0,0,i*PI/3);
    F.em(0,0,.165).cor(i%2?verde:noite,.24).caixa(.073,.068,.241,.011).sai();
    F.em(0,.096,.28).cor(noite).lofa([[-.011,.03],[.018,.023]],6).sai();
    F.sai();
  }
  F.lofa([[-.065,.093],[.087,.125],[.127,.097],[.146,.077]],8,cores(liga(bronze),liga(ouro),[turquesa])).sai();
}
class Oficio extends B.Boneco{
  constructor(id,k,corpo){
    super(id,B.OFICIAIS[k].modelo,corpo||k);this.tipo=k;this.T=TIPOS[k];
    this.m={...this.m,...this.T.m};this.antes=new Float32Array(this.P.length);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,arma=e.est==='carrega',bate=e.est==='bate'||e.est==='sopra',fim=e.est==='recupera';
    const v=arma?passo(e.t/.23):bate?1:fim?1-passo((e.t-e.g.rec*.39)/.25):0;
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3],s=sin(a);
      P[i+1]+=this.m.p*(cos(a)-1)+s*(s>0?.209:-.095);
    }
    P[QY]=Math.max(-.287,P[QY]);P[LW]=0;
    this.gesto(P,e,t,v);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    if(this.pano)this.pano(D,o,yaw,k,e,t,v);
    P.set(this.antes);
  }
}
class Guarda extends Oficio{
  gesto(P,e,t,v){
    const barra=e.g?.id==='empurrao'||e.g?.id==='mangueira',mira=e.est==='sopra';
    const alto=passo((P[GR+1]-1.15)/.49);
    P[GR]-=.133+.396*alto;
    P[GR+2]+=.089+.259*v;
    P[DR]-= .37*alto;P[DR+1]=Math.max(P[DR+1],-.381);
    P[GL]=.572+(barra?.032:.251)*v;P[GL+1]=.932-.12*v;
    if(e.g?.id==='valvula')P[GL+1]-=.201*v;
    P[GL+2]=.438+(barra?.149:-.386)*v;
    if(e.g?.id==='chave'){
      const abre=e.est==='bate'?passo(e.t/.121):e.est==='recupera'?1-passo((e.t-.36)/.124):0;
      P[DR+2]+=1.273*abre;P[GR+2]+=.224*abre;
    }
    P[DL]=0;P[DL+1]=1;P[DL+2]=0;P[EL]=1;P[EL+1]=0;P[EL+2]=-.3-.64*v;
    if(barra&&v){
      P[GR]-=.156*v;P[DR]-=.196*v;
      if(mira){P[DR]=.09;P[DR+1]=-.171;P[DR+2]=1}
    }
    if(e.est==='cai'||e.est==='quebrado'){
      P[GL]=.649;P[GL+1]=.608;P[GL+2]=.468;P[GR]=-.548;P[GR+1]=.836;P[GR+2]=.384;P[DR]=-.373;P[DR+1]=-.257;P[DR+2]=1;
    }
  }
}
const vigia=TIPOS.x12_o3;
Object.assign(vigia,{rig:Guarda,tema:'deserto',m:{...vigia.m,o:.34,a:.325,b:.327,cab:1.327,sobe:.126,retSem:null},faz(){
  const F=new Forma(1203);guarda(F,this.m);return F;
}});
// Mestre de sinal falso. O turbante traz o alfinete de três alturas.
// A trança da nuca escapa da última volta do linho.
function turbante(F){
  F.osso(2).em(0,-.009,-.011,0,0,0,1.125);
  F.cor(preto).manto([[.349,.162,.176],[.276,.182,.19],[.136,.187,.203],[.024,.153,.174]],1.05,5.233,9,{dentro:sombra});
  for(const s of [-1,1]){
    F.cor(preto).curva([[.114*s,.298,.093],[.166*s,.205,.081],[.161*s,.096,.067],[.153*s,.063,.097]],[.061,.038,.019,.001],5);
    F.em(.204*s,.082,.064,H,-.31*s,.05);
    F.giro([[.043,-.008],[.052,0],[.041,.008],[.033,.001],[.043,-.008]],9,{t0:0,t1:0,...cores(liga(ouro),liga(latão),liga(ouro),liga(bronze))});
    F.sai();
  }
  F.cor(preto).curva([[-.096,.286,-.134],[-.16,.204,-.231],[-.219,.022,-.235],[-.181,-.079,-.246]],[.04,.078,.042,.012],6);
  F.em(0,.338,-.011,.08,0,.126);
  F.lofa([[-.091,.215,.216],[-.057,.244,.243],[.03,.265,.25],[.106,.243,.241],[.153,.161,.174],[.17,.082,.094]],11,
    {e:2.57,...cores(azul,marfim,linho,marfim,'ddd1b6')});
  F.sai();
  F.em(0,.314,.021,-.017,0,-.164);
  F.lofa([[-.061,.238,.228],[-.043,.25,.239],[.014,.271,.247],[.039,.265,.247],[.073,.262,.24]],11,
    {e:2.58,...cores(ouro,azul,turquesa,marfim)});
  F.sai();
  F.em(.089,.353,.235,0,.3,-.31);
  for(const [x,h] of [[-.038,.147],[0,.215],[.042,.089]]){
    F.em(x,h/2,.018);
    F.cor(ouro,.32).caixa(.024,h,.026,.005);
    F.em(.019,h/2-.023,.001).cor(x===0?rubi:turquesa).caixa(.048,.043,.017,0).sai().sai();
  }
  placa(F,ouro,0,0,.024,los(.083,.104),.033);
  placa(F,rubi,0,0,.044,los(.057,.069));placa(F,fio,0,0,.061,los(.018,.041));
  F.sai().sai();
}
function diapasao(F){
  punho(F);
  // A língua de bronze fica livre entre os dois braços do diapasão.
  F.lofa([[.151,.052],[.213,.071],[.283,.046],[.313,.075],[.365,.086]],8,cores(liga(latão),liga(bronze),[turquesa],liga(ouro)));
  F.cor(bronze,.41).curva([[-.164,.539,0],[-.152,.419,0],[-.081,.356,0],[.081,.356,0],[.152,.419,0],[.164,.539,0]],.053,7);
  for(const s of [-1,1]){
    F.em(.164*s,.503,0);
    F.lofa([[-.04,.043],[.048,.061],[.101,.048],[.567,.043],[.592,.062],[.677,.059],[.705,.047]],7,
       {e:3.2,...cores(liga(ouro),liga(bronze),liga(aço),liga(ouro),[turquesa,.31,.19],liga(ouro))});
    placa(F,celeste,0,.631,.054,los(.022,.029));
    F.sai();
  }
  F.em(0,.414,0);
  F.cor(ouro,.33).lofa([[-.082,.034],[.059,.024],[.133,.013]],6);
  F.lofa([[.108,.018],[.165,.049],[.249,.012]],6,cores([celeste,.33,.48],[marfim,.34,.212])).sai();
  for(const s of [-1,1]){
    disco(F,ouro,0,.356,.053*s,.071,.019);
    disco(F,azul,0,.356,.068*s,.052,.016);
    placa(F,marfim,0,.356,.079*s,los(.023,.038));
  }
}
// A bandeira usa três panos consecutivos. As duas orlas de cada junção têm
// exatamente a mesma largura e a mesma reta de dobra nos dois lados.
const largura=[.157,.344,.377,.327],trecho=.463;
function bandeira(F){
  // A costura prende a seda ao reforço da manga.
  F.osso(14);
  F.em(.069,0,0);
  F.cor(rubi).caixa(.085,.341,.13,.014);
  for(const s of [-1,1]){
    F.em(0,.132*s,0).cor(ouro,.21).caixa(.091,.033,.138,.005).sai();
    for(let i=-1;i<2;i++)F.em(.009,i*.068,.069*s,.0,.0,-.337).cor(marfim).caixa(.056,.012,.009,0).sai();
  }
  F.sai();
  for(let j=0;j<3;j++){
    F.osso(15+j);
    const x0=largura[j],x1=largura[j+1],tam=trecho;
    // O tecido da torre tem dois sinais convergentes e a orla amarela.
    for(const s of [-1,1]){
      const pt=(u,v)=>[tam*u,(x0+u*(x1-x0))*v,s*.004];
      const faixa=(a,b,c,d,cor)=>{
        F.cor(cor);
        if(s>0)F.quad(a,b,c,d);else F.quad(d,c,b,a);
      };
      for(let l=0;l<2;l++){
        const v=l*.86-.86,w=v+.86,h=l===0?.19:.72,k=l===0?.72:.19;
        if(j===0){
          faixa(pt(0,v),pt(1,v),pt(1,w),pt(0,w),l===0?'b31738':'df243d');
        }else{
          faixa(pt(0,v),pt(h,v),pt(k,w),pt(0,w),l===0?rubi:'ec2641');
          faixa(pt(h,v),pt(h+.14,v),pt(k+.14,w),pt(k,w),linho);
          faixa(pt(h+.14,v),pt(1,v),pt(1,w),pt(k+.14,w),l===0?'aa1537':'d22d3b');
        }
      }
      for(const v of [-1,.86])faixa(pt(0,v),pt(1,v),pt(1,v+.14),pt(0,v+.14),ouro);
    }
  }
  // Laço cosido na orla do último pano, sino de cristal e badalo.
  F.em(trecho,-largura[3]+.031,0);
  F.lofa([[-.083,.037],[-.027,.027],[.013,.026]],7,cores(liga(ouro),liga(bronze)));
  F.lofa([[-.203,.077],[-.173,.078],[-.101,.053],[-.072,.028]],8,cores(liga(ouro),['7de8e0',.311,.366],[marfim,.226,.184]));
  F.em(0,-.217,0).cor(ouro,.32).bola(.031,.036,.031,6,3).sai().sai();
}
function afinador(F,m){
  vestir(F,m,true);face(F,true);turbante(F);diapasao(F);bandeira(F);
  F.osso(1);
  // Xale cruzado sobre o uniforme. O nó desce pelo lado da ferramenta.
  F.cor(rubi).curva([[.172,.395,.117],[.109,.302,.154],[-.068,.161,.165],[-.161,.052,.119]],[.046,.063,.059,.042],6,{ach:.73});
  F.osso(0);
  F.em(-.17,.041,.136,-.217,.214,-.224);
  placa(F,azul,0,-.156,0,[[-.071,.159],[.052,.159],[.066,-.153],[.025,-.271],[-.057,-.147]],.03);
  placa(F,ouro,0,-.191,.018,los(.036,.091));disco(F,ouro,0,0,.019,.067);disco(F,turquesa,0,0,.039,.047);F.sai();
}
class Afinador extends Oficio{
  gesto(P,e,t,v){
    const u=e.est==='carrega'?passo(e.t/e.g.carga):e.est==='bate'?1-passo(e.t/.15):0;
    const salto=e.g?.pula;
    const golpe=e.est==='bate'?passo(e.t/.094):e.est==='recupera'?1-passo((e.t-.215)/.251):0;
    const recua=e.est==='quebrado'||e.est==='cai',sobe=passo((P[GR+1]-1.131)/.448);
    P[GR]-=.187+.311*sobe;P[GR+2]+=.063+.176*v;
    P[GR+1]=Math.max(.881,P[GR+1]);P[DR]-=.188*sobe;
    P[DR+1]=Math.max(-.386,P[DR+1]);P[DR+2]+=.186+.728*golpe;
    P[GL]=.531+.248*v;P[GL+1]=1.086+.059*sin(3.1*t)+.381*u-.168*golpe;
    P[GL+2]=.259-.294*v+.258*golpe;
    P[DL]=0;P[DL+1]=1;P[DL+2]=0;P[EL]=1;P[EL+1]=0;P[EL+2]=0;
    P[HP]-=.067;
    if(salto){
      const w=passo((e.t/e.g.carga-.69)/.30),pica=e.est==='carrega'?w:e.est==='bate'?1:golpe;
      P[DR]-=.294*v;P[GR]-=.135*golpe;
      P[CP]+=.31*pica;P[HP]-=.11*pica;
      P[GR+2]+=.248*pica;P[DR+2]+=1.253*pica;
      if(e.est==='carrega'){
        P[DR+1]+=(-.81-P[DR+1])*pica;
        P[GR+1]+=(1.146-P[GR+1])*pica;
        P[FR+1]+=.136*w*(1-w);P[FL+2]-=.159*w;
      }else if(e.est==='bate'){
        P[DR+1]+=(-.61-P[DR+1])*(1-passo(e.t/.151));
        P[GR+1]+=(1.115-P[GR+1])*(1-passo(e.t/.149));
      }
    }
    if(e.g?.id==='meia')P[DR+2]+=.846*v;
    if(!salto||e.est!=='carrega'){
      P[GR+2]=Math.max(.369+passo((P[CT]-.04)/.466)*.487+(salto&&e.est==='recupera'?.312*(1-passo((e.t-.556)/.201)):0),P[GR+2]);
      P[DR+2]=Math.max(.784,P[DR+2]);
    }
    if(recua){
      P[GR]=-.504;P[GR+1]=.711;P[GR+2]=.52;P[DR]=-.36;P[DR+1]=-.272;P[DR+2]=1;
      P[GL+1]=.965;
    }
  }
  pano(D,o,yaw,esc,e,t,v){
    const a=o+168,k=esc*this.m.esc,ang=yaw+this.giro;
    let x=D[a+3]+.093*D[a],y=D[a+7]+.093*D[a+4],z=D[a+11]+.093*D[a+8];
    const ar=e.est==='carrega'&&e.g.pula?lim((e.t/e.g.carga-.5)*2,0,1):0;
    const bate=e.est==='bate'?1-passo(e.t/.16):0;
    const corre=lim(Math.hypot(e.vx||0,e.vz||0)/4,0,1);
    const pulso=ar?sin(PI*(ar-.5))*passo(ar/.217):e.g?.pula?bate:0;
    for(let j=0;j<3;j++){
      const r=o+180+12*j,onda=t*6.72-j*1.41;
      const a=ang+.94+.27*corre-.584*v+.287*sin(onda)+.19*sin(onda*.65+j*.79);
      const dy=-.129+v*.227+pulso*.471+.149*sin(onda+1.57),m=Math.sqrt(1-dy*dy);
      const dx=cos(a)*m,dz=-sin(a)*m;
      D[r]=k*dx;D[r+1]=0;D[r+2]=k*sin(a);D[r+3]=x;
      D[r+4]=k*dy;D[r+5]=k;D[r+6]=0;D[r+7]=y;
      D[r+8]=k*dz;D[r+9]=0;D[r+10]=k*cos(a);D[r+11]=z;
      x+=trecho*k*dx;y+=trecho*k*dy;z+=trecho*k*dz;
    }
  }
}
const chefe=TIPOS.x12_chefe;
Object.assign(chefe,{rig:Afinador,tema:'deserto',asas:0,m:{...chefe.m,esc:1.25,o:.291,b:.326,a:.345,cab:1.365,sobe:.135},faz(){
  const F=new Forma(1213);afinador(F,this.m);return F;
}});
})(window.BT);
