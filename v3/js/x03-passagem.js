// X03 · Passagem boreal. Arte da patrulha perdida, na escala de Boneco (+Z).
(function(B){
'use strict';
const {Forma,TIPOS,lim,suave,POSE}=B;
const {GR,DR,ER,GL,DL,EL,LW,FR,FL,CP,CT,HP,HT,QP,QY,QZ,CR,QT,QR,HR,p3}=POSE;
const pi=Math.PI,h=pi/2,curva=x=>suave(lim(x,0,1)),secoes=(...cores)=>({e:2.75,cores:i=>cores[i]});
const breu=['101328'],aço=['456485',.54],bronze=['c47735',.67],ouro=['ffce70',.61],couro=['492b37'],
  gelo=['57caea',.27,.13],neve=['d3fcff',.07,.11],cerne=['287696',.15],olho=['ffba37',0,1.76],sinal=['fff7ab',0,2.1],
  la=['eddfc2'],fio=['9ceffc',.25,.37],pano=['ba3848'],forro=['651e39'],casaco=['253963'];
const diam=(x,y)=>[[0,y],[-x,0],[0,-y],[x,0]];
const placa=(f,c,x,y,z,p,e=.016,b=0)=>f.em(x,y,z).cor(...c).chapa(p,e,b).sai();
const anel=(f,c,y,r,dy)=>f.cor(...c).lofa([[y,r],[y+dy,r]],7);
function tingir(f,tintas){
  const tintasRGB=Object.entries(tintas).map(([de,para])=>[...B.rgb(de),...B.rgb(para)]);
  const c=f.c;
  for(let i=0;i<c.length;i+=9)for(const m of tintasRGB){
    const k=c[i]/m[0];
    if(k<.67||k>1.13||Math.abs(m[1]*k-c[i+1])>1e-10||Math.abs(m[2]*k-c[i+2])>1e-10)continue;
    for(let j=i;j<i+9;j+=3){c[j]=m[3]*k;c[j+1]=m[4]*k;c[j+2]=m[5]*k}
    break;
  }
  return f;
}
const corpo={q:.12,o:.278,b:.328,a:.307,c:.404,n:.388,p:.113,w:.115,k:.458,cab:1.173,sobe:.086};
function botas(f,s,larg=1){
  const i=s<0?7:10;
  f.osso(i).lofa([[.065,.085,.098],[-.069,.121,.124],[-.35,.097,.107],[-.436,.079]],7,secoes(casaco,casaco,breu));
  f.osso(i+1).em(0,0,0,0,0,0,[larg,1,larg]);
  f.lofa([[.055,.068],[-.013,.099],[-.11,.11],[-.339,.079],[-.413,.075]],7,secoes(breu,breu,couro,couro));
  f.lofa([[-.056,.111],[-.085,.125],[-.141,.114],[-.155,.11]],7,secoes(la,la,bronze));
  f.em(0,-.236,0,0,0,s*.24).cor(...breu).lofa([[-.039,.104,.109],[.024,.107,.113]],7).sai();
  placa(f,ouroBota,0,-.236,.108,diam(.045,.049));
  f.sai().osso(i+2).em(0,0,0,0,0,0,[larg,1,1]);
  f.lofa([[-.113,.109,.189,0,.068],[-.079,.116,.197,0,.068],[-.064,.114,.193,0,.068],[-.019,.111,.192,0,.064],[.04,.098,.117,0,.015],[.066,.086,.079]],8,{...secoes(breu,bronze,couro,couro,breu),e:4});
  f.cor(...aço).em(0,-.032,.186,-.08).caixa(.209,.079,.147,.018,.9).sai().sai();
}
const ouroBota=['dfa452',.52];
function manga(f,s,nevoa){
  const i=s<0?3:5;
  f.osso(i).lofa([[.065,.056],[-.026,.103,.116],[-.18,.092],[-.33,.064]],7,secoes(casaco,nevoa?cerne:casaco,nevoa?gelo:pano));
  f.osso(i+1).lofa([[.048,.055],[-.028,.087],[-.20,.093],[-.275,.068],[-.329,.06]],7,secoes(nevoa?gelo:pano,nevoa?cerne:casaco,aço,bronze));
  if(nevoa)for(const offset of [0,pi]){
    const a=Array.from({length:7},(_,j)=>[.109*Math.sin(offset+j*.78)*s,-.29+j*.059,.117*Math.cos(offset+j*.78)-.016*j]);
    f.cor(...(offset?gelo:neve)).curva(a,[.006,.031,.036,.026,.018,.012,.001],4,{ach:.44});
  }
  f.cor(...breu).em(0,-.35,0).caixa(.143,.15,.143,.029,.87).sai();
  f.cor(...couro).em(-s*.058,-.342,.041).caixa(.068,.088,.083,.016).sai();
}
function rosto(f,ang=0){
  f.osso(2).cor(...breu).lofa([[-.015,.092,.119],[.103,.161,.178],[.264,.158,.163],[.33,.092]],9,{e:2.75});
  f.dois(s=>{
    f.em(s*.072,.166,.174,0,s*.205,s*(.33+ang));
    placa(f,olho,0,0,0,[[-.053,-.004],[-.033,-.043],[.043,-.036],[.058,.025],[-.054,.035]],.019,.1);
    placa(f,sinal,0,-.007,.013,diam(.016,.034),.009);
    placa(f,breu,0,.043,.011,[[-.071,-.015],[.071,-.017],[.077,.032],[-.057,.041]]);
    f.sai();
  });
  f.lofa([[.003,.107,.14,0,.032],[.062,.153,.187,0,.024],[.107,.159,.188,0,.01]],9,secoes(forro,pano));
}
function abrigo(f,espectro){
  f.osso(0).lofa([[-.156,.269,.184],[-.113,.264,.183],[.006,.22,.162],[.075,.188,.144]],9,secoes(pano,casaco,casaco));
  f.osso(1).lofa([[-.114,.19,.141],[-.019,.207,.166],[.238,.248,.177],[.36,.263,.157],[.438,.169,.125]],8,secoes(couro,casaco,espectro?cerne:casaco,casaco));
  f.em(0,.14,.17,0,0,-.67).cor(...couro).caixa(.082,.437,.045,.008).sai();
  f.osso(0).lofa([[.023,.228,.171],[.049,.225,.173],[.119,.221,.17]],9,secoes(breu,couro));
  placa(f,bronze,0,.08,.175,[[-.064,.048],[.064,.048],[.061,-.04],[0,-.061],[-.061,-.04]]);
  placa(f,ouroBota,0,.076,.192,diam(.033,.043));
  f.osso(1).lofa([[.294,.201,.194],[.35,.324,.216],[.398,.334,.226],[.485,.246,.216]],9,secoes(forro,pano,pano));
  f.dois(s=>{botas(f,s);manga(f,s,espectro)});
}
function raspador(f){
  f.osso(13).cor(...couro).lofa([[-.116,.038],[.113,.031],[.981,.046]],7);
  anel(f,ouroBota,-.125,.05,.036);anel(f,bronze,.124,.044,.043);
  anel(f,ouroBota,.817,.055,.056);
  f.cor(...aço).lofa([[.903,.053],[1.073,.086],[1.146,.059],[1.301,.001,.001,-.032]],6);
  placa(f,cerne,.008,1.015,0,[[-.194,.023],[-.069,.105],[.236,.142],[.315,-.084],[.251,-.159],[.146,-.112],[-.107,-.065]],.113,.15);
  placa(f,gelo,.008,1.015,0,[[.127,.114],[.318,.244],[.423,-.044],[.344,-.235],[.211,-.232],[.167,-.094]],.067,.25);
  f.cor(...fio).fio([[.762,.246,.258,.016],[.789,.261,.356,.034],[.971,.369,.438,.032],[1.259,.313,.327,.018]]);
  for(const s of [-1,1])placa(f,ouro,.043,1.033,.059*s,diam(.069,.085),.021,.18);
}
function rastro(){
  const f=new Forma(312);
  abrigo(f,true);rosto(f);
  f.osso(2).lofa([[.208,.204,.218],[.284,.211,.223],[.368,.166,.189,0,-.038],[.464,.052,.079,-.023,-.15],[.49,.003,.01,-.073,-.215]],9,secoes(aço,casaco,cerne,gelo));
  f.dois(s=>{
    f.em(s*.167,.152,-.041,0,0,-s*.16).lofa([[-.135,.028,.121],[.094,.052,.159],[.13,.037,.134]],6,secoes(aço,cerne)).sai();
    f.cor(...gelo).curva([[s*.167,.25,.046],[s*.247,.32,-.005],[s*.292,.4,-.157]],[.054,.039,.001],5);
    f.cor(...neve).curva([[s*.014,.262,.178],[s*.154,.279,.113],[s*.22,.32,.011]],[.035,.033,.005],4);
  });
  placa(f,bronze,0,.289,.207,diam(.079,.091),.028,.2);
  placa(f,ouroBota,0,.293,.226,diam(.039,.059),.015);
  f.osso(15).cor(...pano).curva([[.04,.066,.028],[.146,.031,-.165],[.27,.092,-.382],[.317,.039,-.567],[.476,.181,-.899]],[.043,.095,.083,.061,.002],5,{ach:.31});
  raspador(f);return f;
}
function pes(P){
  for(const i of [FR,FL]){
    const a=P[i+3],s=Math.sin(a);
    P[i+1]+=.113*(Math.cos(a)-1)+s*(s>0?.256:-.116);
  }
}
class Boreal extends B.Boneco{
  constructor(id,k,cor){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,cor||k);
    this.T=TIPOS[k];this.tipo=k;this.m={...this.T.m,par:this.G.par};
    this.alt=this.m.c+this.m.n+this.m.p;
    this.C=[0,this.alt+this.m.w+this.m.k*.5-.02,.04];
    this.pose=new Float32Array(this.P.length);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const antigo=this.P,P=this.pose;
    P.set(antigo);this.P=P;
    const v=lim(Math.hypot(e.vx,e.vz)/5.2,0,1);
    const car=e.est==='carrega',bate=e.est==='bate',rec=e.est==='recupera';
    const dur=e.g?.carga||e.dur||e.q?.carga;
    const u=car?curva(e.t/(dur*.57)):bate?1:rec?1-curva((e.t-.151)/.22):0;
    const q=car?Math.min(-.008,e.t-dur):bate?e.t:rec?e.t+(e.of?.16:0):-.3;
    const g=lim(1+q/.118,0,1)**(q<0?9.2:1),r=curva((q-.018)/.131);
    const onda=Math.sin(this.fase)*v;
    P[FR]-=.042;P[FL]+=.042;
    P[QY]-=.068+.027*Math.max(onda,0);
    const apoio=Math.max(0,Math.min(P[FR+1],P[FL+1])-this.m.p);
    if(!e.alto&&e.est!=='voo'&&e.est!=='caido'){
      P[FR+1]-=apoio;P[FL+1]-=apoio;
    }
    P[CR]+=.037*onda;P[QR]+=.049*onda;
    P[FL+1]-=Math.max(0,P[FL+1]-this.m.p)*.27;
    pes(P);
    this.mov(P,e,t,u,g,r,onda,v,q);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    this.P=antigo;
  }
}
function mescla(P,i,v,u){
  for(let a=0;a<3;a++)P[i+a]+=(v[a]-P[i+a])*u;
}
class Rastro extends Boreal{
  mov(P,e,t,u,g,r,onda,v,q){
    const bruto=this.tipo==='x03_t5',leve=this.tipo==='x03_t0';
    const a=(bruto?1.85:leve?1.46:1.59)*(1-g)-.701*r;
    const lateral=bruto?.85:leve?.49:.68;
    const carga=e.est==='carrega'||e.est==='recupera';
    p3(P,GR,[-.476,1.033+.118*v,.313-.074*v]);
    p3(P,DR,[-.319,.832,.617-.89*v]);p3(P,ER,[.23,-.536,1]);
    p3(P,GL,[.361,1.036+.079*v,.224+.121*onda]);P[LW]=0;
    if(carga){
      P[CP]+=(.04+.138*g-.10*r-P[CP])*u;
      P[CT]+=(-.712+.942*g-.131*r-P[CT])*u;
      P[QT]=P[CT]*.44;
      P[HP]=-.39*P[CP];P[QZ]=(-.082+.083*g-.054*r)*u;
      mescla(P,GR,[-.472+.336*g+.309*r,1.536-.404*g-.116*r,.502+(bruto?.1:leve?.06:.065)*g+.055*r],u);
      mescla(P,DR,[-lateral*Math.sin(a),Math.sin(a)*.82,Math.cos(a)],u);
      mescla(P,ER,[lateral*Math.cos(a),-.82*Math.cos(a),Math.sin(a)],u);
      P[LW]=u;P[39]=-.091;
    }
  }
}
function familia(Rig,faz,lista){
  const base='x03_'+lista[0][0];
  for(const [s,esc,paleta] of lista){
    const id='x03_'+s,T=TIPOS[id];
    Object.assign(T,{rig:Rig,tema:'nordico',asas:0,iai:0,m:{...corpo,esc},
      faz:paleta?()=>tingir(TIPOS[base].faz(),paleta):faz});
    if(paleta)T.base=base;
  }
}
familia(Rastro,rastro,[['t0',.724],['t2',.997,{'ba3848':'4175dc','651e39':'293967','253963':'273353','287696':'29638d'}],['t5',1.415,{'ba3848':'e58e25','651e39':'752a26','253963':'302545','287696':'486cac'}]]);

// Batedor · o equipamento está sempre nas mesmas juntas. A pose prende a
// lança, o arco e o escudo ao arnês ou à respectiva mão.
function batedor(){
  const f=new Forma(313);
  abrigo(f,false);rosto(f,-.08);
  f.osso(2).cor(...la).manto([[.374,.15,.148,0,-.058],[.272,.221,.249],[.078,.22,.214],[.006,.221,.212]],.785,2*pi-.785,10,{e:2.5,dentro:'304461'});
  f.lofa([[.243,.215,.232],[.344,.191,.182,0,-.022],[.409,.144,.139,0,-.053],[.485,.009,.008,.015,-.188]],9,secoes(la,neve,neve));
  f.dois(s=>{
    f.cor(...neve).curva([[s*.177,.034,.142],[s*.189,.159,.173],[s*.156,.262,.189],[0,.296,.213]],[.046,.05,.049,.036],5);
    f.osso(s<0?3:5).lofa([[-.127,.146,.155],[-.094,.157,.17],[.067,.138,.146],[.101,.063]],7,secoes(aço,gelo,neve));
    for(const j of [-1,0,1]){
      const x=s*(j?.063:.103);
      f.cor(...(j?gelo:neve)).curva([[x,-.027,j*.081],[x+s*.041,.052,j*.086],[x+s*.137,.119-j*.068,j*.09]],[.052,.057,.002],5);
    }
    f.osso(2);
  });
  placa(f,forro,0,.318,.205,diam(.058,.073),.027);
  placa(f,ouro,0,.321,.222,diam(.029,.043));
  f.osso(15).cor(...couro).em(0,-.104,-.045).caixa(.325,.413,.148,.036).sai();
  f.cor(...bronze).em(0,-.024,-.13).caixa(.123,.144,.068,.016).sai();
  // O engate das costas segura a ferragem por fora do aro do broquel.
  f.osso(14).cor(...bronze).em(0,.084,.088).caixa(.076,.093,.141,.013).sai();
  // Haste de passagem à ponta de cristal, presa por duas virolas.
  f.osso(13).cor(...couro).lofa([[-.102,.035],[.72,.026],[1.612,.031]],6);
  anel(f,ouroBota,-.106,.047,.051);anel(f,ouroBota,.116,.039,.049);anel(f,bronze,1.525,.048,.073);
  f.cor(...cerne).fio([[1.565,-.021,.021,.047],[1.703,-.103,.09,.075],[1.918,-.027,.056,.045],[2.038,.023,.029,.008]]);
  f.cor(...fio).fio([[1.699,.084,.093,.028],[1.722,.073,.133,.024],[1.937,.049,.068,.027],[2.045,.026,.032,.004]]);
  f.osso(14);
  f.cor(...couro).lofa([[-.175,.036],[.175,.036]],7);
  f.dois(s=>{
    f.em(0,0,0,0,0,s<0?pi:0);
    f.cor(...cerne).curva([[0,.121,0],[0,.36,.086],[0,.489,.057],[0,.699,-.091],[0,.802,-.073]],[.055,.071,.059,.023,.009],6);
    f.cor(...fio).curva([[0,.13,.041],[0,.37,.145],[0,.53,.079],[0,.697,-.058]],[.008,.024,.016,.007],5);
    f.cor(...ouroBota).lofa([[.112,.053],[.177,.055]],7).sai();
  });
  f.cor(...fio).curva([[0,-.706,-.091],[-.121,.003,-.238],[0,.706,-.091]],.007,4);
  f.osso(17).cor(...couro).lofa([[0,.012],[.457,.012]],5);
  f.cor(...fio).fio([[.449,-.043,.044,.031],[.57,0,.003,.003]]);
  f.osso(16).em(0,0,.079,h).lofa([[-.036,.333],[-.017,.371],[.043,.371],[.069,.321],[.083,.102],[.131,.075],[.155,.051]],10,secoes(couro,bronze,ouroBota,pano,aço,ouro)).sai();
  for(let i=0;i<8;i++){
    f.em(0,0,.154,0,0,i*pi/4);
    placa(f,ouroBota,0,.188,0,diam(.043,.108),.017);
    f.sai();
  }
  return f;
}

// A base de arma 13 segura a lança e 14 segura o arco. No bloqueio,
// a mão esquerda passa ao escudo e o arco fica no estojo de costas.
const giroAux=new Float32Array(9);
function prende(D,o,osso,origem,x,y,z,a=0,p=0,r=0){
  const i=o+12*osso,j=o+12*origem;
  const R=giroAux;POSE.rot(R,a,p,r);
  for(let l=0;l<12;l+=4){
    const A=D[j+l],B=D[j+l+1],C=D[j+l+2];
    for(let m=0;m<3;m++)D[i+l+m]=A*R[m]+B*R[m+3]+C*R[m+6];
    D[i+l+3]=A*x+B*y+C*z+D[j+l+3];
  }
}
class Batedor extends Boreal{
  mov(P,e,t,u,g,r,onda,v,q){
    const tiro=this.tipo==='x03_t3',muro=this.tipo==='x03_t4';
    P[LW]=0;
    if(tiro){
      const mira=e.est==='carrega'?curva(e.t/.262):e.est==='recupera'?1-curva(e.t/.209):0;
      
      P[QZ]+=.043*mira;P[CP]=.084+.17*v-.066*mira;P[CT]=-.34-.539*mira;
      p3(P,GL,[.399,1.195,.617]);p3(P,DL,[.425,1,.081]);p3(P,EL,[1,-.43,0]);
      mescla(P,GL,[.10475,1.2893,.7],mira);
      mescla(P,DL,[.48,.877,0],mira);mescla(P,EL,[.877,-.48,0],mira);
      mescla(P,GR,[0,1.35,.462],mira);
    }else{
      const mira=muro?-.32:-.661;
      const curso=g*g-.92*r;
      P[CT]=mira-(muro?.39:.148)*u+(muro?.604:.61)*curso*u;
      P[QZ]=-.125*u+.241*curso*u;
      P[CP]=.08+.12*v+.04*curso*u;
      p3(P,GR,muro?[-.462,1.038,.184]:[-.343,1.083,.232]);
      p3(P,DR,muro?[-.162,.935,-.43]:[-.161,.121,1]);
      p3(P,ER,[1,0,0]);
      if(muro){
        const a=1.57*(1-g)-.73*r;
        mescla(P,GR,[-.621+.515*g+.28*r,1.258-.147*g,.516+.045*g+.086*r],u);
        mescla(P,DR,[-Math.sin(a),.36*Math.sin(a),Math.cos(a)],u);
        mescla(P,ER,[Math.cos(a),-.36*Math.cos(a),Math.sin(a)],u);
        p3(P,GL,[.214+.359*u,1.116+.102*u,.465-.627*u]);
        p3(P,DL,[0,1,.037]);p3(P,EL,[1,0,-.289-1.2*u]);
      }else{
        mescla(P,GR,[-.315+.118*curso-.012*r,1.06+.118*curso,-.042+.571*curso+.089*r],u);
        mescla(P,DR,[-.234+.313*curso,.224-.2*curso,1],u);
        P[LW]=1;P[39]=.326-.196*curso*u;
      }
    }
  }
  armaNaMao(D,o,e){
    const arco=this.tipo==='x03_t3',muro=this.tipo==='x03_t4';
    // As peças guardadas cruzam o centro do arnês. A ordem importa
    // porque a junta 14 da mão esquerda também é o encaixe do broquel.
    if(muro)prende(D,o,16,14,0,0,0);
    else prende(D,o,16,15,0,-.136,-.162,pi);
    if(arco)prende(D,o,13,15,.296,-.677,-.412,0,-.018,.624);
    else prende(D,o,14,15,-.082,-.082,muro?-.318:-.524,0,0,.91);
    if(arco&&e.est==='carrega'&&e.t>.226)prende(D,o,17,14,-.121,.003,-.238,0,h,0);
    else prende(D,o,17,15,-.127,-.251,-.144,0,0,-.15);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    this.armaNaMao(D,o,e);
  }
}
familia(Batedor,batedor,[['t1',1],['t3',1,{'ba3848':'2ead93','651e39':'1d5962','253963':'294458','287696':'267571'}],['t4',1.054,{'ba3848':'e08e24','651e39':'912f28','253963':'583552','287696':'393969'}]]);

// Oficiais · insígnia de oito pontas, com anel de latão e estandarte azul.
function insignia(f,x,y,z,esc,ang,velha){
  f.em(x,y,z,0,0,ang,esc);
  f.em(0,0,0,h).lofa([[-.024,.091],[.004,.118],[.032,.117],[.043,.095],[.052,.075]],10,secoes(bronze,bronze,ouro,casaco)).sai();
  for(let i=0;i<8;i++){
    f.em(0,0,0,0,0,i*pi/4);
    placa(f,velha?ouro:neve,0,.082,.061,diam(.021,i%2?.042:.082),.013);
    f.sai();
  }
  placa(f,velha?olho:fio,0,0,.079,diam(.052,.061),.027,.16);
  placa(f,velha?casaco:cerne,0,-.151,-.011,[[-.063,.102],[.063,.102],[.068,-.066],[.009,-.117],[-.061,-.073]],.038);
  placa(f,ouro,0,-.186,.016,diam(.035,.051),.01);
  f.sai();
}
function viseira(f,c){
  f.osso(2).lofa([[.228,.198,.201],[.258,.223,.226],[.351,.19,.192,0,-.019],[.421,.087,.124,0,-.046],[.447,.003,.052,0,-.101]],10,secoes(ouro,c,c,aço));
  f.dois(s=>{
    f.em(s*.179,.134,-.04,0,-s*.08,-s*.126);
    f.lofa([[-.15,.028,.089],[-.001,.053,.161],[.161,.046,.142]],7,secoes(c,bronze));
    f.cor(...neve).curva([[0,.097,.094],[s*.058,.136,.072],[s*.106,.205,-.041],[s*.137,.287,-.198]],[.046,.063,.046,.001],5);
    f.sai();
  });
}
function facaDeCristal(f,i){
  f.osso(i).cor(...couro).lofa([[-.139,.027],[.166,.03]],6);
  anel(f,ouro,-.131,.04,.047);
  placa(f,bronze,.012,.106,0,[[-.123,.076],[-.036,-.021],[.043,-.025],[.168,.013],[.109,.052]],.085,.2);
  f.cor(...cerne).fio([[.145,-.054,.047,.044],[.267,-.108,.073,.073],[.541,-.082,.042,.055],[.817,.104,.107,.003]]);
  f.cor(...fio).fio([[.156,.039,.051,.027],[.354,.051,.099,.041],[.615,.032,.081,.025],[.819,.104,.11,.004]]);
  placa(f,ouro,.005,.176,.026,diam(.042,.078),.014);
}
function guia(){
  const f=new Forma(331);
  abrigo(f,false);rosto(f);viseira(f,casaco);
  f.osso(2).cor(...pano).curva([[0,.38,-.052],[.061,.458,-.163],[.25,.509,-.274],[.318,.395,-.332],[.39,.378,-.428]],[.043,.074,.081,.052,.002],5,{ach:.49});
  f.osso(1).cor(...la).manto([[.437,.246,.176],[.378,.378,.219],[.264,.415,.224]],.41,2*pi-.41,12,{barra:x=>.042*Math.cos(12*pi*x)});
  f.em(.244,.296,.185,0,.36,0);insignia(f,0,0,0,.824,-.28,false);f.sai();
  f.osso(8).em(0,-.211,.102,-.04);
  placa(f,aço,0,0,0,[[-.073,.182],[0,.214],[.088,.154],[.061,-.124],[0,-.176],[-.072,-.113]],.052,.19);
  placa(f,gelo,0,.069,.035,diam(.049,.097));f.sai();
  f.osso(15).cor(...casaco).manto([[.082,.159,.062],[.011,.317,.168],[-.265,.33,.27,0,-.141],[-.68,.43,.361,-.101,-.219]],1.92,4.37,10,{barra:x=>.167*Math.sin(4*pi*x)});
  facaDeCristal(f,13);facaDeCristal(f,14);
  return tingir(f,{'ba3848':'f08721','651e39':'743e42','253963':'203254'});
}
function vulto(){
  const f=new Forma(332);
  abrigo(f,true);rosto(f);viseira(f,aço);
  // A segunda face nasce de placas do gelo do lado esquerdo. A primeira
  // mantém o olhar à frente, a outra se vira para a vereda falsa.
  f.osso(2).em(.246,.178,-.026,0,.875,.088);
  f.lofa([[-.194,.048,.107],[-.058,.16,.174],[.109,.169,.184],[.256,.092,.076],[.331,.014,.013]],7,secoes(aço,cerne,gelo,neve));
  for(const s of [-1,1]){
    f.em(s*.068,.006,.158,0,s*.34,s*.317);
    placa(f,breu,0,0,0,diam(.072,.047));placa(f,fio,0,0,.014,diam(.056,.027));f.sai();
  }
  f.sai();
  f.osso(15);
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const k=j*.12;
    f.cor(...(j%2?gelo:cerne)).curva([[s*.103,0,0],[s*(.276+k*.35),.128-k,-.183],[s*(.38+k*.46),.411-1.57*k,-.344-k],[s*(.553+k*.94),.646-k*2.134,-.446-k]],[.083,.127,.113,.002],5,{ach:.583});
  }
  f.osso(13).cor(...breu).lofa([[-.145,.039],[1.02,.029]],7);
  anel(f,ouro,-.144,.061,.087);anel(f,ouro,.794,.066,.059);
  f.cor(...aço).fio([[.837,-.054,.034,.081],[1.034,-.121,.116,.089],[1.381,-.047,.067,.066],[1.661,.076,.081,.002]]);
  f.cor(...neve).fio([[.944,.059,.077,.042],[1.128,.088,.189,.048],[1.324,.067,.123,.044],[1.664,.074,.082,.009]]);
  return tingir(f,{'ba3848':'7d53af','651e39':'342957','253963':'292346','ffba37':'4fffee','fff7ab':'ccffff'});
}
function andarilho(){
  const f=new Forma(333);
  abrigo(f,true);rosto(f,-.119);
  f.osso(2).lofa([[.224,.174,.178],[.293,.19,.202],[.377,.123,.126,-.042,-.012],[.416,.057,.049,-.088,-.069]],7,secoes(cerne,gelo,neve));
  for(const s of [-1,1]){
    f.cor(...cerne).curva([[s*.105,.085,-.033],[s*.17,.206,.011],[s*.159,.292,0]],[.084,.071,.051],4);
    f.cor(...gelo).curva([[s*.089,.003,.109],[s*.096,.098,.143],[s*.019,.125,.184]],[.048,.042,.004],4);
  }
  // Rasgos presos ao gelo do quadril. A bota que fica para trás pesa mais.
  f.osso(0);
  for(let j=0;j<9;j++){
    const a=(j+.5)*pi*2/9;
    f.em(0,0,0,0,a,.047*Math.cos(a*4));
    f.cor(...(j%2?pano:forro)).curva([[0,.078,.138],[.026,-.172,.219],[.049,-.233,.248],[-.055,-.248-.131*Math.abs(Math.sin(3*a)),.348]],[.031,.048,.037,.003],4,{ach:2.384});
    f.sai();
  }
  for(const i of [8,3,4]){
    f.osso(i).lofa([[-.347,.067],[-.294,.128,.143],[-.103,.163,.17],[-.024,.101]],7,secoes(aço,cerne,gelo));
    for(let j=0;j<4;j++){
      const a=j*pi/2;
      f.em(0,-.094,0,0,a).cor(...(j%2?gelo:neve)).curva([[0,-.096,.086],[0,.009,.148],[.018,.094,.188]],[.043,.07,.001],4).sai();
    }
  }
  f.osso(15);
  for(let j=0;j<5;j++){
    const w=(j-2)*.117;
    f.cor(...(j%2?cerne:gelo)).curva([[w*.58,-.123,0],[w,.063,-.238],[w*1.226,.327+.163*Math.sin(j*6.72),-.391],[w*1.672,.798-.05*j,-.507]],[.054,.144,.108,.005],5,{ach:.764});
  }
  f.osso(13).lofa([[-.083,.075],[.093,.146],[.333,.164],[.618,.134,.117,.051],[.965,.003,.004,.171]],6,secoes(aço,cerne,gelo,neve));
  for(const s of [-1,1])f.cor(...gelo).curva([[.049,.217,s*.067],[.093,.365,s*.161],[.197,.681,s*.203]],[.092,.097,.003],4);
  return tingir(f,{'ba3848':'986246','651e39':'5e3e43','253963':'293c47','287696':'225f77','ffba37':'a8fffd'});
}
class Oficial extends Boreal{
  mov(P,e,t,u,g,r,onda,v,q){
    const guia=this.tipo==='x03_o1',bruto=this.tipo==='x03_o3',n=e.g?.id;
    const x=bruto?.177:0;
    P[CT]=.119+.116*onda-.231*u;
    P[CP]=.089+.083*v-.123*u+.287*g*u;
    P[HP]=-.37*P[CP];
    P[QT]=.45*P[CT];
    P[QY]=Math.max(-.281,P[QY]);
    P[QZ]=-.027+.072*g*u;
    if(guia)P[CT]=.084*onda-.138*u;
    if(bruto){
      P[CP]+=.247-.134*u;P[HP]-=.11;
      P[QR]+=.063;P[CR]+=.09;
      P[FR+2]=P[FR+2]*.717-.178;
      P[FR+1]=Math.max(this.m.p,P[FR+1]);
    }
    if(e.est==='cai'||e.est==='quebrado')P[QY]=-.327;
    const ativo=(e.est==='carrega'||e.est==='bate'||e.est==='recupera')&&e.g;
    const gesto=ativo?.anim?.[0],duplo=guia&&(gesto?.arma===3||n==='costas');
    P[LW]=0;
    const decai=e.est==='recupera'?1-curva(e.t/Math.min(.247,e.g.rec*.869)):1;
    const sair=ativo?u*decai:0;
    for(const s of [-1,1]){
      const mao=s<0?GR:GL,dir=s<0?DR:DL,lado=s<0?ER:EL;
      const alcance=bruto?.483:guia?.412:.371;
      const bate=ativo&&(duplo||s===(gesto?.arma===2?1:-1));
      
      p3(P,mao,[s*(.478+x*.24),1.028-.152*(s<0?x*5:0)+.097*s*onda,alcance+.107*s*onda]);
      p3(P,dir,[s*.386,bruto?-.294:guia?.192:.766,.752]);
      p3(P,lado,[s*-.203,-1,.139]);
      if(bate){
        const avanco=n==='risco3'||n==='bico';
        const a=curva((q+.117)/.119),volta=curva((q-.009)/.151);
        const torce=(n==='meia'||n==='dois')?-1:1;
        const arco=avanco?0:((1-a)*1.182-(duplo?.092:.842)*volta)*torce;
        const altura=n==='mergulho'||n==='tres'?.971:bruto?.281:.468;
        mescla(P,mao,[s*(.597-.405*a+.203*volta),1.116+altura*(.384-.354*a)-.117*volta,.402+.194*a+.046*volta],sair);
        mescla(P,dir,[s*Math.sin(arco),avanco?.03:altura*(1-a-.52*volta),Math.cos(arco)],sair);
        mescla(P,lado,[-s*Math.cos(arco)*torce,-altura,Math.sin(arco)*torce],sair);
      }
    }
  }
}
familia(Oficial,guia,[['o1',1.029]]);
familia(Oficial,vulto,[['o2',1.069]]);
familia(Oficial,andarilho,[['o3',1.158]]);

// Onryō. Duas abas de lã azul e o avesso vermelho fazem a curva do vento.
// As quatro bordas compartilham os pontos do mesmo molde. Os galões fecham
// a barra e dão continuidade à espiral até a ponta desfiada.
function asaManto(f,s){
  const indigo=['1f2754'], rubi=['98334f'], vinagre=['601c40'];
  f.osso(s<0?16:17);
  const bandas=[0,.055,.43,.72,.921,1], fora=[ouroBota,indigo,casaco,cerne,fio],dentro=[bronze,rubi,vinagre,forro,neve];
  const curvas=[ // afastamento, queda, caimento atrás, largura, torção
    [.0,.015,.00,.083,.06],[.237,-.074,.081,.203,.22],
    [.36,-.236,.259,.256,.61],[.386,-.488,.378,.233,1.21],
    [.226,-.693,.554,.201,1.66],[.084,-.806,.73,.154,1.96],
    [-.057,-.762,.823,.084,2.23],[-.109,-.608,.827,.011,2.71]];
  const pt=(j,i,l)=>{
    const [x,y,z,r,a]=curvas[j],u=(bandas[i]*2-1)*r,w=l*.012;
    return [s*(x+Math.cos(a)*u+Math.sin(a)*w),y+u*.31,-z+Math.sin(a)*u-Math.cos(a)*w];
  };
  for(let j=0;j<curvas.length-1;j++)for(let i=0;i<5;i++){
    const a=[j,i],b=[j,i+1],c=[j+1,i+1],d=[j+1,i];
    const face=(cor,p,q,r,t)=>{if(s<0)f.cor(...cor).quad(p,t,r,q);else f.cor(...cor).quad(p,q,r,t)};
    const x=p=>pt(...p,1),y=p=>pt(...p,-1);
    face(fora[i],x(a),x(b),x(c),x(d));
    face(dentro[i],y(d),y(c),y(b),y(a));
    if(!i)face(bronze,x(d),y(d),y(a),x(a));
    if(i===4)face(fio,x(b),y(b),y(c),x(c));
    if(!j)face(casaco,x(a),y(a),y(b),x(b));
    if(j===curvas.length-2)face(fio,x(c),y(c),y(d),x(d));
  }
}

function leque(f,s){
  f.osso(s<0?13:14);
  f.cor(...couro).lofa([[-.134,.034],[.171,.032]],7);
  anel(f,ouro,-.137,.043,.04);anel(f,bronze,.11,.055,.048);
  for(let i=-2;i<=2;i++){
    const a=(i*.203+.07)*s,l=.682-.046*i*i;
    f.em(0,.111,0,0,0,-a);
    f.cor(...(i%2?cerne:gelo)).fio([[.003,-.013,.014,.021],[l*.45,-.041,.046,.046],[l*.786,-.06,.069,.054],[l,.022,.028,.005]]);
    f.cor(...(i%2?ouro:fio)).fio([[.071,-.004,.007,.011],[l*.76,-.013,.015,.079],[l+.023,.023,.028,.003]]);
    f.sai();
  }
  for(const a of [-1,1])placa(f,ouroBota,0,.147,a*.027,diam(.074,.102),.031,.16);
}
function onryo(){
  const f=new Forma(334);
  abrigo(f,true);rosto(f,-.17);
  f.osso(2).lofa([[.226,.217,.222],[.301,.231,.224],[.379,.191,.198,0,-.033],[.473,.107,.157,0,-.11],[.531,.006,.006,-.032,-.213]],9,secoes(ouro,aço,casaco,cerne));
  f.cor(...casaco).manto([[.336,.212,.195,0,-.014],[.166,.247,.249],[.04,.235,.221],[-.059,.278,.228]],.85,2*pi-.85,11,{e:2.7});
  f.dois(s=>{
    f.cor(...gelo).curva([[s*.143,.051,.172],[s*.188,.207,.168],[s*.165,.298,.131],[0,.372,.178]],[.022,.039,.053,.017],5);
    f.cor(...cerne).curva([[s*.161,.211,-.013],[s*.292,.269,-.056],[s*.347,.432,-.094],[s*.302,.609,-.191]],[.044,.078,.061,.002],6);
    f.cor(...neve).curva([[s*.236,.23,-.009],[s*.318,.342,-.01],[s*.341,.431,-.049],[s*.302,.613,-.192]],[.027,.04,.031,.001],4);
    f.cor(...bronze).curva([[s*.202,.171,-.019],[s*.337,.214,-.044],[s*.431,.325,-.131]],[.032,.048,.001],5);
  });
  placa(f,ouroBota,0,.316,.221,diam(.073,.121),.032,.1);
  placa(f,olho,0,.318,.244,diam(.033,.077),.013,.14);
  f.osso(1).cor(...la).manto([[.482,.236,.207],[.426,.401,.282],[.321,.446,.276],[.273,.398,.245]],.32,2*pi-.32,16,{e:2.46,barra:x=>.053*Math.cos(14*pi*x)});
  f.cor(...forro).manto([[.379,.41,.226],[.287,.483,.239],[.189,.406,.226]],.75,2*pi-.75,14,{barra:x=>.052*Math.cos(8*pi*x)});
  insignia(f,.075,.325,.246,1.167,-.116,true);
  f.osso(0).cor(...casaco).manto([[.065,.235,.184],[-.224,.317,.243],[-.37,.344,.362]],.586,2*pi-.586,15,{barra:t=>.078*Math.cos(t*pi*6),dentro:'833543',cores:(j,i)=>i===0||i===14?bronze:j?cerne:casaco});
  f.osso(15).cor(...forro).manto([[.077,.232,.099],[.021,.389,.142],[-.31,.308,.227,0,-.106],[-.684,.346,.379,0,-.24]],1.694,4.58,13,{barra:t=>.153*Math.cos(6*pi*t),cores:(j,i)=>j===2?pano:forro});
  for(const s of [-1,1]){asaManto(f,s);leque(f,s)}
  return tingir(f,{'ba3848':'b43441','651e39':'712142','253963':'272852','ffba37':'68f4f7','fff7ab':'d4fffb'});
}
class Onryo extends Boreal{
  mov(P,e,t,u,g,r,onda,v,q){
    const cai=e.est==='quebrado'||e.est==='cai',fase=e.est==='fase'||e.est==='entra';
    const sopra=e.g?.id==='danca',fitas=e.g?.id==='fitas',lado=e.g?.id==='leque'? -1:1;
    const giro=curva((q+.143)/.153),fim=curva((q-.031)/.172);
    const volta=e.est==='recupera'?1-curva(e.t/(e.g.rec*.72)):1;
    const abre=fase?Math.sin(curva(e.t/1.54)*pi):u*volta;
    this.vento=abre*(sopra?1:fitas?.887:.72);
    if(cai)P[QY]=-.297;
    P[LW]=0;
    P[CP]=cai?.415:.048+.138*v-.159*abre+.199*u*g;
    P[CT]=.128*onda+(sopra?.085:lado*(.231-.362*g))*u;
    P[QT]=P[CT]*.48;
    P[HP]=cai?.411:-.45*P[CP]-.064*abre;
    for(const s of [-1,1]){
      const mao=s<0?GR:GL,dir=s<0?DR:DL,lateral=s<0?ER:EL;
      p3(P,mao,[s*(cai?.44:.529),cai?.593:1.038+.054*onda*s,.439-.091*s*onda]);
      p3(P,dir,[s*.591,cai?-.332:-.197,.76]);
      p3(P,lateral,[s*.77,.313,-.58]);
      if(fase||sopra||fitas){
        mescla(P,mao,[s*(.699+.065*g),1.384+.156*s*(sopra?g:.412),.308+.029*g],abre);
        mescla(P,dir,[s*.893,.858-.737*g,.231+.245*g],abre);
        mescla(P,lateral,[s*.153,-.81,.525],abre);
      }else if(lado===s){
        const arco=(1-giro)*1.317-.556*fim;
        mescla(P,mao,[s*(.626-.48*giro+.145*fim),1.509-.395*giro,.424+.202*giro],u);
        mescla(P,dir,[s*Math.sin(arco),.45*(1-giro)-.176*fim,Math.cos(arco)],u);
        mescla(P,lateral,[s*Math.cos(arco),.647,-Math.sin(arco)],u);
      }
    }
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    const vento=this.vento;
    for(const s of [-1,1]){
      const abre=.14+vento*.95+.051*Math.sin(3.6*t+s);
      prende(D,o,s<0?16:17,15,s*.241,.003,-.139,s*abre*.285,.08+abre*.174,s*abre+.216*vento);
    }
  }
}
familia(Onryo,onryo,[['chefe',1.607]]);
})(window.BT);




