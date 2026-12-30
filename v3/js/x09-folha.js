// X09 · A marca das fadas. Só os invasores do Velino.
// A prensa da margem de Sîrhael dá forma às ferragens e aos cortes das folhas.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {GR,GL,DR,ER,DL,EL,HP,CP,FR,FL,LW,LO,QY,CT,HR}=POSE;
const H=Math.PI/2, tinta='191427',ferro='2f3651',couro='482837',bota='332338',
      ouro='ffc669',bronze='ab5938',lacre='da3043',linho='fff0c4',vinho='741f3a',
      folha='8cd844',verde='25835a',lima='e2ff86',prata='a1cacc',fio='deffff';
const satura=u=>suave(lim(u,0,1));
const cores=(...tons)=>({cores:(j,i)=>tons[j]});
const placa=(F,c,x,y,z,p,e=.01,b=0)=>F.em(x,y,z).cor(c).chapa(p,e,b).sai();
const los=(x,y)=>[[0,y],[x,0],[0,-y],[-x,0]];
const grade=(F,c,r,t,y,h,n=8)=>F.cor(c).lofa([[y,r,t],[y+h,r,t]],n,{e:2.6});
const disco=(F,c,x,y,z,r,t=.012,n=8)=>F.em(x,y,z,H).cor(c).lofa([[-t/2,r],[t/2,r]],n).sai();
const fita=(F,c,x,y,z,L,h,r=0)=>F.em(x,y,z,0,0,r).cor(c).caixa(L,h,.009,0).sai();
function selo(F,x,y,z,k=1){
  F.em(x,y,z,0,0,-.06,k);
  disco(F,vinho,0,-.006,0,.041,.022,7);disco(F,lacre,0,0,.011,.037,.015,7);
  placa(F,ouro,0,0,.022,los(.014,.022));F.sai();
}
function licenca(F,x,y,z,r=0,k=1){
  F.em(x,y,z,0,0,r,k);
  placa(F,linho,0,0,0,[[-.079,.112],[.052,.112],[.079,.083],[.08,-.087],[.04,-.096],[-.078,-.094]],.017);
  fita(F,couro,-.012,.056,.011,.093,.011);
  fita(F,bronze,0,.033,.012,.119,.008);
  fita(F,bronze,.005,.014,.012,.103,.006);
  selo(F,.016,-.069,.017); F.sai();
}
// Vazio losangular no limbo. A nervura separa a face voltada para o sol da face fria.
const verso=([x,y,z])=>[x,y,z-.005];
function mirnalor(F,x,y,z,r,k,ry=0,rx=0){
  F.em(x,y,z,rx,ry,r,k);
  for(const s of [-1,1]){
    const a=[0,.008,.01],b=[s*.095,.146,-.009],c=[s*.081,.236,-.017],d=[0,.35,-.038],
          e=[0,.119,.014],f=[s*.047,.179,.001],g=[0,.27,-.013];
    for(const [cor,X,Y,Z] of [[s<0?verde:folha,a,b,e],[s<0?folha:lima,e,b,f],[s<0?folha:lima,f,b,c],[s<0?folha:lima,f,c,g],[s<0?verde:folha,c,d,g]]){
      F.cor(cor,0,.13).tri(X,Y,Z);F.cor(verde).tri(verso(Z),verso(Y),verso(X));
    }
  }
  F.cor(lima,0,.12).curva([[0,-.05,.003],[0,.124,.014]],[.011,.005],4);
  F.sai();
}
function rolos(F,n){
  F.osso(0).em(.147,-.018,.157,.13,.46,-.25);
  for(let i=0;i<n;i++){
    F.em((i-.36)*.081,.036*(i%2),i===1?.004:-.014,0,0,-.114*i);
    F.lofa([[-.131,.036],[-.094,.045],[.115,.042],[.168,.05],[.17,.027],[.122,.023]],7,
      cores([verde],[folha],[verde],[lima,0,.16],[verde]));
    grade(F,bronze,.048,.048,-.032,.053,6);
    if(i===0)mirnalor(F,-.013,.043,.031,.31,.64);
    F.sai();
  }
  selo(F,.01,-.011,.055,.91);F.sai();
}
// Penteados construídos por mechas afiladas, cada uma com raiz, vinco e ponta.
function mecha(F,c,p,r){
  F.cor(c).curva(p,r,5,{ach:.84});
}
function rosto(F,o){
  const {pele,cabelo,reflexo,iris,barba,corte}=o,forte=o.w>1.1;
  F.osso(2).em(0,-.012,.018,0,0,0,o.cab);
  F.cor(pele).lofa([[.025,.088,.097,0,.045],[.071,.145,.145,0,.015],[.153,.177,.171],
      [.301,.176,.168],[.365,.124,.132]],8,{e:4});
  for(const s of [-1,1]){
    F.em(.172*s,.154,.003,0,0,-.19*s).cor(pele).lofa([[-.04,.024,.023],[.001,.041,.035],[.05,.031,.03]],6).sai();
    if(s<0||o.pares)disco(F,ouro,.191*s,.107,.028,.018);
    F.em(.075*s,.183,.166,0,.07*s,.185*s);
    placa(F,tinta,.001,.001,.004,[[-.056,-.026],[.055,-.026],[.064,.032],[-.058,.032]],.014);
    placa(F,'fff2d9',0,0,.013,[[-.047,-.021],[.047,-.021],[.052,.022],[-.049,.022]],.008);
    disco(F,iris,-s*.009,0,.017,.025,.007);
    disco(F,tinta,-s*.009,.002,.021,.016,.007);
    disco(F,'fff6c6',-.011*s-.007,.011,.025,.007,.005,5);
    F.em(.003*s,.037,.014,0,0,.101*s).cor(tinta).chapa([[-.071,-.012],[-.056,.014],[.062,.014],[.066,-.012]],.017).sai();
    F.sai();
  }
  F.cor(pele).lofa([[.118,.026,.022,0,.163],[.136,.025,.033,0,.164],[.184,.011,.007,0,.158]],5);
  if(barba){
    F.cor(cabelo).lofa([[-.046,.047,.055,0,.109],[.011,.108,.097,0,.073],[.092,.156,.16,0,.014]],8,{e:3});
    for(const s of [-1,1]){
      mecha(F,cabelo,[[0,.114,.17],[.081*s,.099,.169],[.151*s,.119,.141]],[.019,.036,.002]);
      mecha(F,s===1?reflexo:cabelo,[[.137*s,.146,.079],[.134*s,.055,.102],[.057*s,-.042,.118]],[.039,.058,.005]);
    }
    mecha(F,reflexo,[[0,.054,.141],[.016,.021,.175],[.01,-.061,.139]],[.044,.043,.002]);
  }else{
    F.em(0,.087,.165,.185,0,o.riso||.024);
    placa(F,'571f31',0,0,0,[[-.056,-.003],[-.038,.008],[.041,.008],[.061,-.006],[.002,-.011]],.009);
    if(o.riso)placa(F,linho,0,0,.006,[[-.04,.006],[.045,.006],[.021,-.004],[-.034,-.003]],.005);
    F.sai();
  }
  F.cor(cabelo).lofa([[.083,.13,.083,0,-.098],[.256,.198,.158,0,-.048],[.359,.197,.182,0,-.017],[.424,.111,.112,0,-.029]],9,{e:2.5});
  for(const s of [-1,1]){
    mecha(F,cabelo,[[.11*s,.318,.058],[.169*s,.247,.105],[.159*s,.121,.093]],[.072,.043,.009]);
    mecha(F,reflexo,[[.118*s,.35,.003],[.181*s,.247,-.068],[.21*s,.084,-.141]],[.054,.049,.002]);
  }
  if(corte==='coque'||corte==='alto'){
    grade(F,vinho,.207,.211,.258,.067);
    grade(F,o.cor,.211,.214,.281,.035);
    placa(F,ouro,-.104,.291,.207,los(.027,.033));
    for(const s of [-1,1])mecha(F,cabelo,[[s*.049,.389,.101],[s*.137,.35,.148],[s*.203,.342,.099]],[.073,.053,.003]);
    F.em(.006,.41,-.087,-.48);
    F.cor(ouro).lofa([[-.024,.068],[.057,.075]],7);
    if(corte==='coque'){
      F.lofa([[.041,.063],[.09,.116],[.175,.104],[.207,.054]],8,cores([cabelo],[cabelo],[reflexo]));
    }else{
      for(const s of [-1,0,1]){
        mecha(F,s===1?reflexo:cabelo,[[0,.043,-.009],[.045*s,.14,-.049],[.083*s,.177,-.216],[.14*s,.102,-.323]],[.063,.075,.051,.002]);
      }
    }
    F.sai();
    mecha(F,reflexo,[[.063,.369,.098],[.099,.317,.193],[.123,.211,.188]],[.05,.042,.003]);
  }else if(corte==='onda'){
    for(const s of [-1,1])mecha(F,cabelo,[[s*.094,.271,-.076],[s*.169,.13,-.135],[s*.255,-.06,-.214]],[.104,.098,.004]);
    for(let i=0;i<4;i++){
      const x=.138-.071*i;
      mecha(F,i%2?reflexo:cabelo,[[x,.33,.063],[x-.043,.423,.132],[x-.111,.395,.171],[x-.166,.263+.012*i,.133]],[.067,.074,.06,.004]);
    }
    mecha(F,cabelo,[[.102,.391,.146],[.028,.33,.201],[-.081,.27,.207],[-.133,.185,.205]],[.031,.043,.031,.003]);
  }else o.touca(F,o);
  F.sai();
}
function membros(F,m,o){
  for(const s of [-1,1]){
    const perna=s<0?7:10,braco=s<0?3:5,w=o.w;
    F.osso(perna).cor(ferro).lofa([[.039,.095*w,.109],[-.08,.122*w,.122*w],[-.259,.119*w,.131*w],[-.43,.084,.095]],7,{e:2.8});
    F.osso(perna+1).lofa([[-m.n-.009,.073,.085],[-.277,.071,.076],[-.121,.093,.106],[-.058,.104,.115],[-.023,.105,.114],[.061,.069,.077]],7,
      cores([bota],[couro],[o.tono],[bronze],[bota]));
    if(o.blinda){
      F.cor(ferro,.46).manto([[.029,.112,.127],[-.124,.112,.123],[-.322,.082,.097]],-1.28,1.28,5);
      placa(F,ouro,0,-.054,.128,los(.027,.047));
    }
    F.osso(perna+2);
    F.lofa([[-m.p,.095,.155,0,.055],[-m.p+.032,.104,.167,0,.057],[-.015,.096,.145,0,.046],[.065,.073,.081]],8,{e:4,...cores([tinta],[bota],[couro])});
    F.osso(braco).em(0,0,0,0,0,0,[w,1,w]);
    F.lofa([[-m.b-.037,.066],[-m.b+.028,.081],[-.145,.112],[-.076,.11],[.045,.108],[.078,.062]],7,{e:2.8,...cores([o.pele],[o.pele],[o.tono],[o.cor],[o.cor])});
    if(o.blinda||s>0){
      F.lofa([[-.157,.143],[-.131,.149],[-.083,.139],[.033,.141],[.093,.09]],8,{e:2.8,...cores([bronze,.37],[ferro,.45],[o.tono,.37],[ferro,.43])});
      placa(F,ouro,0,-.057,.14,los(.032,.046));
    }
    F.sai();
    F.osso(braco+1);
    F.lofa([[-m.a-.012,.067],[-m.a+.045,.081],[-m.a+.074,.08],[-.087,.091],[-.06,.098],[-.028,.074],[.038,.071]],7,
      cores([bota],[bronze,.29],[couro],[o.cor],[bota],[o.pele]));
    F.em(0,-m.a-.047,0);
    F.cor(bota).lofa([[-.082,.056,.058],[-.053,.084,.082],[.05,.08,.075],[.073,.057,.051]],7,{e:3});
    F.em(-.051*s,.015,.055,0,0,-s*.25).cor(couro).lofa([[-.052,.022],[.006,.042],[.039,.026]],5).sai().sai();
  }
}
function capa(F,o){
  const L=o.capa,r=.317*o.w;
  F.osso(15);
  for(const s of [-1,1]){
    const a=[0,.115,.094],b=[s*.22,.075,.103],c=[s*.254,-.162,-.063],d=[0,-.18,-.104],
          e=[s*r,-L*.83,-L*.43],f=[s*.106,-L,-L*.511],g=[s*.018,-L*.76,-L*.413];
    for(const [cor,x,y,z] of [[o.cor,a,b,c],[o.tono,a,c,d],[o.cor,d,c,e],[o.cor,d,e,f],[o.tono,d,f,g]]){
      F.cor(cor).tri(x,y,z);F.cor(o.tono).tri(verso(z),verso(y),verso(x));
    }
    F.cor(ouro).curva([c,e,f,g],[.011,.015,.016,.011],4);
  }
}
function uniforme(F,m,o){
  membros(F,m,o);capa(F,o);
  F.osso(0);
  F.lofa([[-.112,.232*o.w,.191],[-.073,.227*o.w,.177],[.024,.204*o.w,.158],[.058,.214*o.w,.169],[.127,.201*o.w,.157]],8,
    {e:2.6,...cores([o.tono],[o.cor],[tinta],[couro])});
  placa(F,bronze,0,.084,.169,los(.081,.067),.034,.13);
  placa(F,ouro,0,.084,.19,los(.053,.034));
  F.osso(1);
  F.lofa([[-.017,.162*o.w,.129],[.147,.179*o.w,.155],[.317,.229*o.w,.178],[.397,.228*o.w,.161],[.47,.113,.107],[.555,.079,.068]],8,
     {e:2.7,...cores([o.tono],[o.blinda?ferro:o.tono],[o.blinda?ferro:o.tono],[o.tono],[o.pele])});
  F.cor(couro).curva([[-.208*o.w,.39,.095],[-.15,.282,.169],[.114,.047,.153],[.189*o.w,.003,.056]],.041,5,{ach:1.18});
  F.em(0,.409,0,-.07,.01,.043);
  F.lofa([[-.09,.133,.181,0,.006],[-.051,.211,.193],[-.002,.289*o.w,.2],[.033,.246,.194],[.066,.155,.139]],9,{e:2.7,...cores([vinho],[o.cor],[o.tono],[o.cor])});
  F.sai();
  licenca(F,-.097,.241,.193,.235,.71);
  F.osso(1).em(.158,.363,.143,.15,.56);
  placa(F,ouro,0,0,.005,los(.058,.069),.034,.19);
  placa(F,vinho,0,0,.025,los(.033,.044));
  F.sai();rosto(F,o);
}
// A lâmina curva de poda tem o fio no lado de dentro. A guarda acompanha o gesto.
function podao(F,k,largura=1,papel=false){
  F.em(0,0,0,0,0,0,[k*largura,k,k]);
  F.lofa([[-.168,.036],[-.141,.055],[-.122,.04],[.112,.041],[.145,.071],[.184,.038]],7,
    cores([ouro,.4],[bronze],[couro],[bronze,.4],[ouro,.47]));
  F.cor(ouro,.49).curva([[-.145,.113,0],[-.071,.161,0],[.073,.153,0],[.139,.186,0]],[.006,.026,.028,.003],5);
  const p=[[.163,-.042,.038],[.388,-.099,.018],[.608,-.108,.049],[.754,-.044,.112],[.842,.074,.183],[.883,.247,.249]];
  const eixo=p.map(([y,a,b])=>[[a,y,0],[(a+b)*.5,y,.033],[b,y,0],[(a+b)*.5,y,-.033]]);
  F.pele(eixo,{cores:(j,i)=>i===1||i===2?[fio,.19,.37]:[prata,.47],t1:0});
  if(papel){
    F.em(.095,.163,.001,.075,.59,2.45,1.024);
    placa(F,linho,0,-.097,0,[[-.037,.11],[.034,.097],[.031,-.081],[-.042,-.137]],.012);
    seloFaca(F);
    F.em(0,0,0,0,H*2);seloFaca(F);F.sai();
    F.sai();
  }
  F.sai();
}
function seloFaca(F){
  selo(F,0,-.093,.016,.695);
  fita(F,vinho,0,-.166,.011,.047,.011);
}
class Velino extends B.Boneco{
  constructor(id,k,corpo){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
    this.antes=new Float32Array(this.P.length);this.posto=k.slice(4);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,j=this.posto;
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.206:-.095);
    }
    const arma=e.est==='carrega',volta=e.est==='recupera',bate=e.est==='bate';
    if(j==='t0'||j==='t2'||j==='t5'){
      const enxame=j==='t0',bruto=j==='t5';
      const f=volta?satura(e.t/.061)*(1-satura((e.t-.24)/.218)):0;
      const a=satura((P[GR+1]-this.C[1]+.088)/.421);
      P[LW]=0;P[HP]-=.079;
      if(enxame)P[QY]-=.099;
      P[GR]-=.083+.225*a;
      P[DR]-=.273*a+.176;
      P[GL]=.41+.23*f;P[GL+2]+=.082-.323*f;
      P[GR+2]+=.06+f*.287+(volta?.281*satura((e.t-.238)/.069)*(1-satura((e.t-.34)/.122)):0);P[GR+1]+=.162*f;
      P[DR+2]+=.72*f;
      if(bruto)P[GL+2]=.323-.34*f;
    }
    if(j==='t1'){
      const v=volta?satura(e.t/.069)*(1-satura((e.t-.306)/.16)):0;
      P[LW]=0;
      P[GR]-=.135+.205*v;P[GL]+=.087+.24*v;P[GL+1]-=.158*v;
      P[DR]+=.254*v-.076;P[GR+2]+=.139*v;
      P[DL]=0;P[DL+1]=1;P[DL+2]=.12;
      P[EL]=1;P[EL+1]=0;P[EL+2]=-.768;
    }
    if(j==='t3'){
      P[GR+2]+=.319;P[GR+1]-=.103;P[LO]=.168;
      if(e.est==='tonto')P[GR]-=.153;
      const u=arma?satura(e.t/.473):volta?1-satura((e.t-.025)/.119):0;
      P[CP]-=.127*u;
      for(const [n,X,Y,Z] of [[GR,0,1.272,.391],[DR,0,0,1],[ER,0,-1,0]]){
        P[n]+=(X-P[n])*u;P[n+1]+=(Y-P[n+1])*u;P[n+2]+=(Z-P[n+2])*u;
      }
    }
    if(j==='t4'){
      const a=arma?satura(e.t/.177):volta?1-satura((e.t-.282)/.231):0;
      const f=volta?satura((e.t-.039)/.035)*(1-satura((e.t-.3)/.146)):0;
      P[GR]-=.121+.272*f;P[DR]-=.169*(1-a);P[DR+2]+=.98*f;
      P[GL]+=.131+.699*a;P[GL+2]-=.341*a;P[GL+1]-=.312*a;
      P[GR+2]+=.249*a;P[DL+2]-=.18*a;P[EL+2]-=.91*a;
    }
    if(j[0]==='o')oficial(P,e,j,this.C);
    if(j==='chefe')saque(P,e);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    // A corrente longa do palco sai da mão. Enquanto está esticada,
    // o gancho recolhido deixa de aparecer junto ao punho.
    if(j==='o3'){
      const nome=e.g?.id,tempo=bate?e.t:volta?.16+e.t:-1;
      const solto=nome==='cirandar'&&(arma||e.est==='sopra')||
        (nome==='fisga'||nome==='chicote')&&(arma||tempo>=0&&tempo<(nome==='fisga'?.46:.54));
      for(let i=o+156;i<o+168;i+=4){
        const r=i+36,esc=solto?0:1;
        D[r]=D[i]*esc;D[r+1]=D[i+1]*esc;D[r+2]=D[i+2]*esc;D[r+3]=D[i+3];
      }
    }
    // O virote está na canaleta até o disparo. O projétil do jogo assume daí em diante.
    if(j==='t3')for(let i=o+156;i<o+168;i+=4){
      const r=i+36,v=volta&&e.t<.46?0:1;
      D[r]=D[i]*v;D[r+1]=D[i+1]*v;D[r+2]=D[i+2]*v;D[r+3]=D[i+3]-.078*D[i];
    }
    if(j==='chefe')papeis(this,D,o,e,t,y,yaw);
    P.set(this.antes);
  }
}
function posto(id,med,o,acessorios){
  const k='x09_'+id,T=TIPOS[k],q=B.TROPAS[k]||B.OFICIAIS[k];
  Object.assign(T,{rig:Velino,m:{...T.m,...med},faz(){
    const F=new Forma(9045+q.indice);
    uniforme(F,this.m,o);acessorios(F,o);
    return F;
  }});
}
posto('t0',{esc:.713,o:.263,a:.307,b:.307,cab:1.27,sobe:.055},
 {w:.936,cab:1.19,pele:'e79762',cabelo:'291a36',reflexo:'713855',iris:'eb8e1b',cor:'ed4936',tono:'872039',corte:'alto',capa:.581,riso:.14},
 F=>{rolos(F,2);F.osso(13);podao(F,.934)});
posto('t2',{esc:.956,o:.27,a:.302,b:.309,cab:1.19,sobe:.08},
 {w:1,cab:1.135,pele:'a85339',cabelo:'e7ab77',reflexo:'ffdb9c',iris:'1ec2b2',cor:'932747',tono:'392040',corte:'onda',capa:.793,riso:-.095},
 F=>{
   rolos(F,2);F.osso(13);podao(F,1.095);
   F.osso(1).em(.107,.31,.12,-.05,.33,.13);
   F.cor('d8bc91').chapa([[-.07,.055],[.086,.056],[.06,-.056],[-.043,-.25]],.033,.047);
   F.sai();
   F.osso(5); grade(F,'eab367',.114,.112,-.182,.039);
 });
posto('t5',{esc:1.311,o:.312,a:.329,b:.335,cab:1.32,sobe:.117},
 {w:1.202,cab:1.153,pele:'e39b6a',cabelo:'91312a',reflexo:'d6562b',iris:'b4d05f',cor:'e27036',tono:'6d2539',corte:'coque',capa:.656,barba:true,blinda:true},
 F=>{
   rolos(F,3);F.osso(13);podao(F,1.304,1.247);
   for(const a of [3,5]){
     F.osso(a).em(0,.028,0);
     F.lofa([[-.092,.184,.182],[-.073,.186,.18],[.01,.174,.176],[.083,.094,.109]],8,
       {e:2.7,...cores([ouro,.48],[bronze,.3],[couro])});
     F.sai();
   }
 });

// Chapas de prensa com as duas travessas, porcas de latão e o molde do corte.
function prensa(F,k){
  F.em(0,0,0,0,0,0,k);
  F.cor(couro).curva([[0,-.159,.132],[0,-.094,.002],[0,.085,.002],[0,.139,.12]],.032,6);
  F.em(0,0,.146);
  const bordo=[[-.334,-.43],[-.341,.388],[-.291,.472],[.291,.472],[.341,.388],[.334,-.43],[.254,-.531],[-.254,-.531]];
  F.cor('8f4730').chapa(bordo,.112,.093);
  for(const s of [-1,1]){
    fita(F,couro,s*.129,-.023,.057,.014,.946);
    F.em(0,s*.347,.019);
    F.cor(ferro,.45).caixa(.742,.1,.163,.017);
    for(const lado of [-1,1])disco(F,ouro,.278*lado,.001,.108,.032,.037,6);
    F.sai();
  }
  F.em(0,.017,.077);
  placa(F,ferro,0,0,0,los(.251,.314),.043,.1);
  placa(F,bronze,0,0,.027,los(.205,.259),.032);
  placa(F,tinta,0,0,.05,los(.172,.226),.027);
  mirnalor(F,0,-.185,.11,0,1.075);
  F.sai();
  licenca(F,.137,-.268,.122,-.19,1.01);
  F.sai().sai();
}
function celada(F,o){
  const mural=o.torre;
  F.lofa([[.254,.225,.219],[.272,.232,.226],[.316,.223,.217],[.399,.206,.211],[.46,.115,.131]],9,
    {e:2.9,...cores([ouro,.44],[o.cor],[ferro,.41],[o.tono,.31])});
  for(const s of [-1,1]){
    F.em(.196*s,.205,.043,0,s*1.22,-s*.08);
    placa(F,ferro,0,0,.009,[[-.063,.08],[.078,.072],[.068,-.035],[.012,-.105],[-.067,-.089]],.046,.119);
    disco(F,ouro,.012,.027,.039,.025,.012,6);
    F.sai();
  }
  placa(F,bronze,0,.314,.222,los(.07,.067),.031);
  placa(F,ouro,0,.324,.242,los(.037,.042),.023);
  if(mural){
    F.em(0,.452,-.011);
    grade(F,bronze,.111,.099,-.02,.056,6);
    F.cor(ferro).curva([[-.151,.056,0],[.151,.056,0]],.033,6);
    for(const s of [-1,1])F.em(s*.137,.056,0,0,0,H).cor(ouro).lofa([[-.024,.048],[.024,.048]],6).sai();
    F.sai();
    F.cor(ferro,.31).manto([[.13,.19,.202],[.088,.184,.207],[.014,.132,.194]],-1.34,1.34,6);
    for(const s of [-1,0,1])fita(F,bronze,.041*s,.078,.204-Math.abs(s)*.009,.011,.056);
  }else{
    mecha(F,lacre,[[0,.409,.013],[0,.515,-.011],[0,.536,-.179],[0,.449,-.39]],[.046,.065,.079,.009]);
    mecha(F,vinho,[[0,.442,.02],[0,.488,-.107],[0,.476,-.232],[0,.377,-.371]],[.037,.058,.067,.003]);
  }
}
function viseira(F,o){
  grade(F,vinho,.211,.213,.264,.061);
  F.lofa([[.297,.274,.276],[.318,.272,.27],[.341,.219,.219],[.432,.194,.196],[.489,.071,.084]],10,
    cores([ouro],[ferro,.27],[o.cor],[o.tono]));
  mecha(F,o.cabelo,[[0,.292,-.128],[-.036,.153,-.211],[-.091,-.053,-.243],[-.04,-.231,-.335]],[.127,.122,.074,.013]);
  disco(F,ouro,.109,.371,.184,.039,.04);
  F.cor(ouro,.48).em(-.024,.56,-.041,.31).lofa([[-.104,.029],[.033,.036],[.095,.001]],6).sai();
  F.em(-.076,.182,.208);
  disco(F,bronze,0,0,0,.061,.024);disco(F,'63f2df',0,0,.016,.048,.012);
  disco(F,linho,-.013,.022,.027,.012,.017,5);
  F.sai();
}
function forcado(F){
  F.osso(13);
  grade(F,'91542e',.036,.036,-.447,1.794);
  grade(F,bronze,.052,.052,-.466,.074,6);
  for(let i=0;i<3;i++)grade(F,i===2?ouro:couro,.046,.046,1.008+.106*i,.064,6);
  F.lofa([[1.272,.061],[1.345,.082],[1.391,.04]],6,cores([bronze,.34],[ouro,.51]));
  F.cor(prata,.47).fio([[1.34,-.041,.043,.05],[1.483,-.095,.095,.092],[1.858,-.002,.002,.005]]);
  for(const s of [-1,1]){
    F.cor(ouro,.43).curva([[0,1.364,0],[.113*s,1.393,0],[.152*s,1.517,0]],[.033,.042,.002],5);
    placa(F,ferro,0,1.486,.044*s,los(.029,.092),.017);
  }
  F.osso(14);prensa(F,.49);
}
function besta(F){
  F.osso(13);
  F.em(0,.094,0).cor('81412d').caixa(.1,.379,.114,.013).sai();
  F.em(.075,-.02,0,0,0,-.217).cor(couro).caixa(.172,.104,.08,.011).sai();
  F.em(0,.245,0).cor(ferro).caixa(.129,.095,.186,.016).sai();
  for(const s of [-1,1]){
    F.cor(ouro,.45).curva([[0,.258,s*.036],[0,.209,s*.231],[.01,.104,s*.372],[.01,.067,s*.461]],[.054,.043,.026,.012],6);
    F.cor(linho).curva([[.01,.067,s*.461],[-.063,-.071,s*.01]],.008,4);
    F.em(0,.184,s*.251,0,H,0);
    placa(F,ferro,0,0,.007,los(.123,.097),.064,.19);disco(F,ouro,0,0,.043,.027);
    F.sai();
  }
  F.osso(16).cor(linho).lofa([[-.058,.013],[.261,.013]],5);
  F.cor(prata).lofa([[.236,.028],[.27,.039],[.309,.002]],5);
  F.osso(15);
  for(const s of [-1,1])F.cor(couro).curva([[.133*s,.048,.063],[.155*s,.041,-.218],[.155*s,-.119,-.311],[.153*s,-.239,-.277],[.157*s,-.253,.019]],.031,5);
  F.em(0,-.148,-.244,-.337,Math.PI,.153);
  prensa(F,.685);F.sai();
}
function fuso(F){
  F.osso(13);
  grade(F,couro,.04,.04,-.128,.867);
  F.lofa([[.449,.053],[.535,.064],[.577,.073],[.871,.116],[.923,.145]],8,cores([ouro],[bronze],[ferro,.54],[ouro]));
  for(let i=0;i<3;i++)grade(F,bronze,.091+i*.011,.091+i*.011,.604+i*.098,.052,7);
  F.em(0,.95,0).cor(ferro,.39).caixa(.303,.131,.291,.019).sai();
  F.em(0,1.022,0).cor(ouro,.49).caixa(.346,.051,.332,.01).sai();
  F.em(0,1.051,0,-H);
  placa(F,ferro,0,0,0,los(.143,.144),.021,.12);
  placa(F,bronze,0,0,.013,los(.101,.099),.016);
  placa(F,ouro,0,0,.023,los(.061,.071),.013);
  F.sai();
  F.osso(14);prensa(F,1.081);
}
posto('t1',{o:.268,a:.301,b:.321,cab:1.203,sobe:.061},
 {w:1.016,cab:1.093,pele:'ce7559',cabelo:'482838',reflexo:'8c493c',iris:'f7a834',cor:'c6304d',tono:'4b3a64',touca:celada,blinda:true,capa:.82},forcado);
posto('t3',{o:.26,a:.309,b:.321,cab:1.18,sobe:.068},
 {w:.986,cab:1.103,pele:'a45a38',cabelo:'2e2037',reflexo:'57415a',iris:'7bebbd',riso:.073,cor:'445579',tono:'24365a',touca:viseira,blinda:true,capa:.631},besta);
posto('t4',{o:.301,a:.315,b:.324,cab:1.233,sobe:.062},
 {w:1.132,cab:1.136,pele:'ecae71',cabelo:'822b23',reflexo:'be5934',iris:'e38626',cor:'954136',tono:'273753',touca:celada,blinda:true,capa:.715,torre:true},fuso);

// Cesta de fasquias e aros de vime. O vão entre as folhas recebe o aço no saque.
function cesta(F,quadrada,aberta=false){
  const n=quadrada?8:10,exp=quadrada?6:2.36;
  const aro=[[-.278,.203,.173],[-.245,.22,.182],[-.189,.236,.199],[-.161,.245,.206],[.04,.272,.232],[.069,.281,.24],[.158,.294,.251],[.179,.308,.263],[.225,.312,.267],[.235,.267,.218],[.152,.255,.21]];
  if(aberta)aro.push([-.196,.176,.131]);
  F.lofa(aro,n,{e:exp,cores:(j,i)=>[j===0||j===2||j===4||j===7?'6c3930':j===8?'eeb66a':j>=9?couro:i%2?'ce8242':'ae6131']});
  for(let i=0;i<n;i++){
    const a=Math.PI*2/n*(i+.5),p=(y,r,t)=>[r*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**(2/exp),y,t*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**(2/exp)];
    F.cor('ecb663').curva([p(-.256,.218,.181),p(-.076,.256,.218),p(.166,.304,.258),p(.217,.308,.265)],[.013,.016,.016,.012],4);
  }
  for(const s of [-1,1]){
    mirnalor(F,.148*s,.12,.063,-.384*s,aberta&&s<0?.596:1.038,.22*s,.247);
    mirnalor(F,(aberta?.161:.069)*s,.13,-.092,-.219*s,1.193,.29*s,-.381);
  }
  if(!aberta)mirnalor(F,0,.14,0,.122,1.19,.28,-.06);
  if(!aberta){
    licenca(F,-.086,.113,.243,.147,1.16);
    licenca(F,.098,.064,.245,-.241,.96);
  }
}

function capuz(F,o){
  F.cor(o.tono).manto([[.434,.081,.091],[.36,.194,.203],[.148,.229,.231],[.028,.251,.224]],.91,5.374,10,{e:3,dentro:tinta});
  F.lofa([[.284,.239,.241],[.314,.249,.254],[.441,.18,.202],[.541,.088,.105,0,-.105],[.584,.015,.012,0,-.241]],9,
    {e:2.8,...cores([ouro],[o.cor],[o.tono],[o.cor])});
  F.cor(o.cor).manto([[.142,.198,.211],[.064,.19,.205],[-.006,.142,.182]],-1.42,1.42,6,{barra:u=>-.096*(1-Math.abs(2*u-1))});
  for(const s of [-1,1])mecha(F,s<0?o.reflexo:o.cabelo,[[s*.144,.291,.11],[s*.169,.187,.137],[s*.13,.022,.18]],[.042,.031,.006]);
  placa(F,ouro,0,.317,.253,los(.041,.063),.019,.079);
  placa(F,lacre,0,.319,.267,los(.023,.041));
}
function cacador(F,o){
  F.osso(0).em(.151,.014,.138,.227,.56,-.368);
  for(const i of [-1,0,1]){
    F.em(i*.065,.004*i,.012*i,0,0,-i*.218);
    F.lofa([[-.22,.012],[-.11,.037],[0,.036],[.021,.044],[.108,.024]],5,cores([couro],[ferro],[ouro],[couro]));
    F.sai();
  }
  F.sai();
  for(const s of [-1,1]){
    F.osso(s<0?13:14);podao(F,.887,.845,true);
  }
}
function pala(F,o){
  F.lofa([[.301,.347,.301],[.32,.381,.337],[.34,.348,.301],[.357,.218,.219],[.421,.209,.209],[.487,.145,.133]],11,
    {e:2.71,...cores([couro],[ouro],[ferro],[o.cor],[o.tono])});
  F.cor(couro).curva([[-.122,.136,.139],[-.148,.207,.203],[-.178,.343,.158]],[.026,.021,.024],5);
  disco(F,tinta,-.076,.182,.207,.068,.025,7);disco(F,bronze,-.075,.182,.222,.053);
  disco(F,tinta,-.075,.181,.23,.044);placa(F,ouro,-.074,.182,.242,los(.02,.029));
  mecha(F,'ce4130',[[.15,.364,.012],[.211,.484,-.009],[.251,.571,-.144],[.279,.537,-.282]],[.032,.058,.047,.003]);
  selo(F,.079,.391,.194,1.24);
}
function sentinela(F){
  F.osso(6).lofa([[-.276,.092],[-.244,.099],[-.097,.105],[-.072,.111]],8,cores([ouro],[lacre],[ouro]));
  placa(F,linho,0,-.17,.101,los(.049,.061));
  F.osso(13);
  grade(F,'874525',.052,.052,-.187,1.18);
  for(let i=0;i<8;i++){
    F.em(0,.202+.047*i,0,0,0,.165);
    grade(F,i%2?linho:'c28c4c',.061,.061,-.021,.043,7);
    F.sai();
  }
  F.lofa([[.614,.07],[.663,.123],[.733,.127],[.859,.132],[.917,.114],[1.063,.052]],8,
    cores([bronze],[ouro],[ferro],[ouro],[prata,.46]));
  for(const s of [-1,1]){
    F.em(0,.806,0,0,0,s*H);
    grade(F,bronze,.055,.055,.087,.15,6);
    grade(F,ouro,.075,.075,.191,.053,6);
    F.sai();
  }
  F.cor(prata,.47).fio([[1.011,-.053,.051,.052],[1.091,-.084,.084,.064],[1.313,-.001,.002,.004]]);
  grade(F,ouro,.064,.064,-.21,.062);
}
function boina(F,o){
  F.lofa([[.259,.234,.226],[.296,.241,.227],[.313,.242,.229],[.387,.29,.236,-.043,-.009],[.473,.211,.188,-.077,-.044],[.493,.078,.078,-.067,-.04]],10,
    {e:2.6,...cores([couro],[ouro],[o.tono],[o.cor],[o.cor])});
  F.em(-.139,.352,.207,-.057,-.37);
  selo(F,0,0,0,1.557);
  F.sai();
  F.em(.096,.341,.21);
  fita(F,ouro,0,.014,0,.092,.018);
  fita(F,ouro,0,-.021,0,.092,.018);F.sai();
}
function capataz(F){
  F.osso(15);
  for(const s of [-1,1]){
    F.cor(couro).curva([[.193*s,.032,.071],[.244*s,.053,-.153],[.226*s,-.297,-.229],[.147*s,-.383,.067]],.043,6);
  }
  F.em(0,-.146,-.266,-.144,Math.PI,0,1.226);
  cesta(F,true);F.sai();
  F.osso(13);
  grade(F,ouro,.073,.072,.076,.032,7);
  F.osso(16);
  F.lofa([[-.132,.05],[-.093,.057],[.107,.057],[.162,.078],[.209,.066]],7,cores([ouro],[couro],[ouro],[ferro]));
  for(let i=0;i<4;i++){
    F.em(0,.208+i*.091,0,0,H*i+.007*i);
    F.cor(prata,.59).curva([[0,-.079,0],[.052,-.032,0],[.052,.032,0],[0,.079,0],[-.052,.032,0],[-.052,-.032,0],[-.009,-.064,.007]],.016,5);
    F.sai();
  }
  F.cor(ouro,.3).curva([[0,.482,0],[-.028,.567,0],[.014,.722,0],[.134,.762,0],[.218,.676,0],[.204,.56,0]],[.022,.051,.053,.047,.03,.002],6);
  F.osso(14).em(0,.289,0,H*2,0);
  F.cor(couro).curva([[-.126,.058,0],[-.101,.244,0],[0,.289,0],[.104,.244,0],[.126,.058,0]],.022,5);
  F.lofa([[-.161,.094],[-.141,.135],[.022,.152],[.06,.147]],7,cores([ferro],[bronze],[ouro]));
  F.sai();
}
posto('o1',{o:.257,a:.304,b:.318,cab:1.275,sobe:.083},
 {w:.987,cab:1.162,pele:'d98756',cabelo:'f8b667',reflexo:'fee4a6',iris:'a2df72',cor:'814272',tono:'3f2351',capa:.935,touca:capuz},cacador);
posto('o2',{o:.292,a:.326,b:.332,cab:1.299,sobe:.115},
 {w:1.128,cab:1.195,pele:'944434',cabelo:'a699a4',reflexo:'ede1d5',iris:'ff984b',barba:true,cor:'297479',tono:'1c4052',capa:.947,blinda:true,touca:pala},sentinela);
posto('o3',{o:.321,a:.311,b:.334,cab:1.346,sobe:.1},
 {w:1.24,cab:1.23,pele:'e69d6f',cabelo:'3c2a36',reflexo:'8b5340',iris:'d97621',barba:true,cor:'bb353d',tono:'792034',capa:.807,blinda:true,touca:boina},capataz);
function oficial(P,e,j,C){
  const {est,g,t}=e,arma=est==='carrega',bate=est==='bate',volta=est==='recupera',gira=est==='sopra',
        inclina=est==='cai'||est==='quebrado',golpe=arma||bate||volta||gira;
  const alvo=arma?satura(t/.194):bate||gira?1:volta?1-satura((t-g.rec*.44)/.2):0;
  const f=bate?satura(t/.076):volta?1-satura((t-g.rec*.38)/.216):0;
  const dois=j==='o1',vigia=j==='o2',chefe=j==='o3';
  P[LW]=0;P[QY]=Math.max(P[QY],-.225);P[HP]-=.087;
  for(const s of [-1,1]){
    const h=s<0?GR:GL,d=s<0?DR:DL;
    const alto=satura((P[h+1]-C[1]+.193)/.411);
    P[h]+=s*(.105+alto*(vigia?.412:.306));
    P[h+2]+=.127*alvo+.218*f;
    P[d]+=.392*s*alto;
    P[d+1]=Math.max(-.547,P[d+1]);
    if(inclina){
      P[h]=s*.541;P[h+1]=.787;P[h+2]=.344;
      P[d]=s*.398;P[d+1]=-.273;P[d+2]=.885;
    }
  }
  if(dois){
    P[GL]+=.097;
    if(g?.id==='risco2'){P[GL+2]+=.228*f;P[GL]+=.103*f}
    P[DL]=Math.max(-.338,P[DL]+.284);P[DR]-=.139;
    if(golpe&&g.id==='facas'){
      const a=arma?satura(t/.17):bate?1-satura(t/.093):0;
      for(const s of [-1,1]){
        const h=s<0?GR:GL,d=s<0?DR:DL;
        P[h]=s*(.41+.203*a+.098*f);
        P[h+1]=1.146+.335*a+.138*f;
        P[h+2]=.328-.329*a+.38*f;
        P[d]=s*(.34+.278*a);
        P[d+1]=.562*a-.165*f;P[d+2]=.889-1.35*a+.43*f;
      }
    }else if(golpe){
      const esquerda=g.id==='risco2';
      const h=esquerda?GR:GL,d=esquerda?DR:DL,s=esquerda?-1:1;
      P[h]+=s*.152*alvo;P[d]+=s*.374*alvo;P[h+2]-=.461*alvo;
    }
  }
  if(vigia){
    const carga=g?.id==='bote'&&golpe;
    P[GL]+=.15*alvo;P[GL+2]-=.337*alvo;
    P[GR+1]=Math.max(.946,P[GR+1]);
    P[DR+1]=Math.max(-.36*Math.hypot(P[DR],P[DR+2]),P[DR+1]);
    P[GR]-=.137+.295*alvo;
    P[GR+2]+=.241;
    if(golpe&&g.id==='meia2'){
      const v=arma?satura(e.t/.064):bate?1-satura(e.t/.119):0;
      P[GR]=-.471+.235*v;P[GR+2]=.555+.144*v;
      P[DR]+=.541*v;P[DR+2]+=.91*v;
    }
    if(carga){
      const presenca=arma?satura(t/.255):bate?1:1-satura(t/.365);
      const avanco=arma?0:bate?satura(t/.053):1;
      P[GR]+=(-.553+.41*avanco-P[GR])*presenca;
      P[GR+1]+=(1.478-.298*avanco-P[GR+1])*presenca;
      P[GR+2]+=(.044+.737*avanco-P[GR+2])*presenca;
      P[DR]+=(-.167+.249*avanco-P[DR])*presenca;
      P[DR+1]+=(.273-.272*avanco-P[DR+1])*presenca;
      P[DR+2]+=(1-P[DR+2])*presenca;
    }
  }
  if(chefe){
    P[GL]=.486+.281*alvo;P[GL+1]=.997-.068*alvo;P[GL+2]=.212-.223*alvo;
    P[GR]-=.172*alvo;P[GR+2]+=.151*alvo+(volta?.229*satura(t/.239):0);
    P[DR+2]+=.973*f;P[DR]=Math.min(P[DR],.473);
    if(volta&&g.id==='colhe'){
      const afasta=satura((t-.239)/.1)*(1-satura((t-.566)/.178));
      P[GL]+=.219*afasta;P[GL+2]-=.195*afasta;
      P[GR]-=.141*afasta;P[GR+2]+=.218*afasta;
    }
    P[DL]=.25+.38*alvo;P[DL+1]=-.85;P[DL+2]=.017;
    if(g?.id==='cirandar'&&(gira||arma)){
      P[GR]=-.507;P[GR+1]=2.181;P[GR+2]=.048;
      P[DR]=-.017;P[DR+1]=1;P[DR+2]=.09;
      P[GL+1]+=.104*Math.sin(8.5*t);
      P[QY]=-.129;P[CP]=.162;P[CT]=.128*Math.sin(t*8.5);
    }
  }
}
// O diadema da Colhedora cita a prensa. Os fios claros seguem a curva da foice.
function coroa(F,o){
  for(const s of [-1,1]){
    mecha(F,o.cabelo,[[.112*s,.37,-.044],[.175*s,.214,-.133],[.196*s,.07,-.206],[.165*s,-.109,-.246]],[.102,.073,.068,.003]);
    mecha(F,o.reflexo,[[.091*s,.413,.043],[.159*s,.305,.149],[.182*s,.106,.124],[.216*s,.037,.169]],[.069,.057,.038,.003]);
    F.em(.204*s,.141,.047,.04,.2*s);
    disco(F,ouro,0,0,0,.031);
    placa(F,lacre,0,-.079,0,los(.025,.059),.02,.13);
    F.sai();
  }
  F.em(-.059,.369,-.15,-.671,.04,.424);
  grade(F,ouro,.091,.098,.001,.094,7);
  for(const s of [-1,0,1]){
    mecha(F,s===0?o.reflexo:o.cabelo,[[0,.086,-.003],[.034*s,.217,-.051],[.095*s,.212,-.226],[.143*s,.018,-.466],[.219*s,-.139,-.502]],[.074,.094,.084,.075,.003]);
  }
  F.sai();
  F.lofa([[.285,.229,.228],[.308,.241,.235],[.36,.234,.229],[.388,.216,.207]],10,
    {e:2.75,...cores([ouro,.5],[vinho],[bronze,.47])});
  for(const s of [-1,1]){
    F.em(.151*s,.381,.147,.097,.679*s,-.473*s);
    placa(F,ouro,0,0,0,[[0,-.072],[.042,.069],[0,.161],[-.043,.04]],.051,.245);
    placa(F,lacre,0,.033,.029,los(.022,.053));F.sai();
  }
  F.em(0,.362,.234);
  placa(F,ouro,0,0,0,los(.069,.109),.032,.145);
  placa(F,lacre,0,0,.021,los(.041,.07),.017,.121);
  placa(F,linho,0,0,.034,los(.016,.033));F.sai();
}
function colhedora(F){
  F.osso(16);licenca(F,0,0,0,.147,1.201);
  F.osso(17);licenca(F,0,0,0,-.241,1.102);
  // Guarda dourada, dorso esmaltado e fio que denuncia o saque.
  F.osso(13);
  F.lofa([[-.131,.049],[-.117,.061],[-.093,.039],[.085,.036],[.121,.057],[.14,.03]],8,
    cores([ouro],[lacre],[couro],[ouro],[bronze]));
  F.cor(ouro,.47).curva([[-.097,.069,0],[-.059,.104,0],[.059,.104,0],[.086,.173,0]],[.008,.021,.024,.009],6);
  const p=[[.11,-.038,.039],[.261,-.063,.053],[.462,-.081,.044],[.558,-.061,.067],[.647,.028,.097],[.677,.124,.126]];
  F.pele(p.map(([y,a,b])=>[[a,y,0],[(a+b)*.5,y,.026],[b,y,0],[(a+b)*.5,y,-.026]]),
    {cores:(j,i)=>i===1||i===2?[fio,.077,.83]:[prata,.37,.12],t1:0});
  F.osso(14);
  F.cor(couro).curva([[0,-.139,.094],[0,-.11,0],[0,.097,0],[0,.126,.101]],.027,6);
  F.em(0,0,.31);
  cesta(F,false,true);
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7;
    F.em(.184*Math.sin(a),.139,.147*Math.cos(a),0,a,-.043);
    F.lofa([[-.16,.041],[.061,.059],[.089,.054],[.091,.028],[.052,.026]],6,cores([verde],[folha],[lima,0,.07],[verde]));
    F.sai();
  }
  mirnalor(F,0,.166,.134,.075,1.072,-.133,.421);
  F.sai();
  for(const s of [-1,1]){
    F.osso(s<0?3:5);
    F.lofa([[-.142,.145],[-.111,.159],[-.028,.14],[.088,.144],[.144,.046]],9,
      cores([ouro,.48],[vinho],[lacre],[ouro,.52]));
  }
  F.osso(6).em(.036,-.182,.096,-.21,.19);licenca(F,0,0,0,-.153,.814);F.sai();
  F.osso(15);
  for(const s of [-1,1]){
    F.em(.111*s,-.325,-.153,.35,-.1*s,-.117*s);
    placa(F,linho,0,0,0,[[.047,.303],[.062,-.293],[.004,-.386],[-.068,-.276],[-.041,.332]],.017);
    seloFaca(F);F.sai();
  }
}
posto('chefe',{o:.281,a:.348,b:.334,cab:1.4,sobe:.169},
 {w:1.022,cab:1.205,pele:'bf613b',cabelo:'e7c58c',reflexo:'fff0d3',iris:'2bcebb',riso:.109,
  cor:'d52649',tono:'561533',capa:.968,blinda:true,pares:true,touca:coroa},colhedora);
// O cesto tem fundo oco e um corredor de folhas na vertical. O pulso sobe
// antes da rotação do cesto para retirar o fio por inteiro do aro de vime.
function saque(P,e){
  const {est,g,t}=e,id=g?.id,arma=est==='carrega',bate=est==='bate',volta=est==='recupera';
  const aparicao=est==='entra'||est==='fase',baixo=est==='quebrado'||est==='cai';
  const corta=arma||bate||volta;
  const u=arma?t/g.carga:0,rec=volta?t/g.rec:0;
  const sacando=arma?satura((u-(id==='saque'?.591:.143))/(id==='saque'?.393:.689)):bate?1:volta?1-satura((rec-.46)/.538):aparicao?satura(t/.35)*(1-satura((t-1.22)/.388)):baixo?1:0;
  const puxa=satura(sacando/.48),abre=satura((sacando-.517)/.483);
  const avanco=bate?satura(t/.077):volta?1-satura((rec-.233)/.419):0;
  const onda=.023*Math.cos(P[POSE.CX]*23);
  P[QY]=Math.max(P[QY],-.111);P[LW]=0;P[HP]=-.075;P[POSE.CR]*=.328;
  P[CT]*=.453*abre;P[CP]=.036+.419*(P[CP]-.036)*abre;
  const voltaCesto=1.172*abre;
  P[GL]=-.081+.761*abre;
  P[GL+1]=.977+onda-.203*puxa+.389*abre;
  P[GL+2]=.273+.041*abre;
  P[DL]=.349*abre;P[DL+1]=Math.cos(voltaCesto);P[DL+2]=Math.sin(voltaCesto);
  P[EL]=1;P[EL+1]=0;P[EL+2]=-.657*abre;
  const z=abre*(1-avanco),estocada=id==='tres';
  let mx=P[GR]-.261,my=Math.max(.803,P[GR+1]),mz=P[GR+2]+.177;
  let dx=P[DR]-.32,dy=Math.max(-.55,P[DR+1]),dz=P[DR+2];
  if(corta){
    const lado=id==='dois'?.294:-.435;
    mx=-.532+.461*avanco;
    my=1.381+.092*z-.199*avanco;
    mz=.26+.52*avanco;
    dx=lado*(1-avanco)+.116*avanco;
    dy=(estocada?.51:.179)*(1-avanco)-.135*avanco;
    dz=-.121+1.206*avanco;
    if(!estocada){
      dx=P[DR]-.41*(1-avanco);
      dy=Math.max(-.518,P[DR+1]);
      dz+=P[DR+2]*.621;
    }
  }else if(baixo){mx=-.51;my=.767;mz=.324;dx=-.471;dy=-.258;dz=.73}
  if(aparicao){mx=-.62;my=1.653;mz=.24;dx=-.671;dy=.622;dz=.165}
  if(!estocada&&corta){
    dx=Math.min(dx,.451*avanco-.311*(1-avanco));
    dz=Math.max(dz,.34+.558*avanco);
  }
  const arco=Math.sin(Math.PI*abre);
  P[GR]=-.123+(mx+.123)*abre-.12*arco;
  P[GR+1]=(1.525+onda+.339*puxa)*(1-abre)+my*abre;
  P[GR+2]=.557+(mz-.557)*abre+.219*arco;
  P[DR]=.087+(dx-.087)*abre;P[DR+1]=-1+(1+dy)*abre;P[DR+2]=.041+(dz-.041)*abre+.463*arco;
  P[ER]=-1+(P[ER]*.26+1)*abre;P[ER+1]=-.9*abre;P[ER+2]=.08*abre;
}
// Os dois papéis têm ossos próprios, sem criar itens ou projéteis.
// A trajetória usa a posição do cesto no instante do saque, mesmo depois da arrancada.
const licencas=new WeakMap();
function papeis(bo,D,o,e,t,y,yaw){
  let voo=licencas.get(e);
  const solta=e.g?.id==='saque'&&(e.est==='carrega'&&e.t>=.891*e.g.carga||e.est==='bate');
  if(!voo&&solta){
    voo={t,y,yaw,m:new THREE.Matrix4(),r:new THREE.Euler(),folhas:[
      bo.ponto(D,14,-.086,.113,.553),bo.ponto(D,14,.098,.064,.555)]};
    licencas.set(e,voo);
  }
  for(let n=0;n<2;n++){
    const b=o+(16+n)*12;
    if(!voo){
      for(let j=0;j<12;j+=4){
        const i=o+168+j;
        D[b+j]=D[i];D[b+j+1]=D[i+1];D[b+j+2]=D[i+2];
        D[b+j+3]=D[i+3]+(n?.098:-.086)*D[i]+(n?.064:.113)*D[i+1]+(n?.555:.553)*D[i+2];
      }
      continue;
    }
    const tempo=t-voo.t,vida=1-satura((tempo-.998-n*.13)/.32);
    if(vida<=0){D.fill(0,b,b+12);D[b+3]=e.x||0;D[b+7]=y+.08;D[b+11]=e.z||0;continue}
    const a=voo.folhas[n],h=a[1]-voo.y-.051,v=n?1.745:1.163,g=n?3.78:4.13,
          pouso=(v+Math.sqrt(v*v+4*g*Math.max(0,h)))/(2*g),u=Math.min(tempo,pouso),
          s=Math.sin(voo.yaw),c=Math.cos(voo.yaw),f=u*(1.612-n*.55),l=u*(1.263+n*.799)+Math.sin(9*u)*.097,
          z=a[2]+c*f-s*l,x=a[0]+s*f+c*l,w=Math.max(voo.y+.051,a[1]+v*u-g*u*u);
    const roda=satura(u/pouso);
    const M=voo.m.makeRotationFromEuler(voo.r.set(.397+(H+.397)*-roda+Math.sin(10*u)*(1-roda)*.879,
      voo.yaw+.39+u*(n?4.42:-3.57),.179+u*(n?-2.19:3.86),'YXZ')).elements;
    for(let j=0;j<3;j++){
      D[b+j*4]=M[j]*vida;D[b+j*4+1]=M[j+4]*vida;D[b+j*4+2]=M[j+8]*vida;
    }
    D[b+3]=x;D[b+7]=w;D[b+11]=z;
  }
}
})(window.BT);
