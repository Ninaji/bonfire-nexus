// Velmourn, Hora Velada · infiltrados dos postos do toque falso.
// PROPOSTA de figurino. A chave e a mesura identificam o bando na neblina.
(function (BT) {
'use strict';
const tipo=BT.TIPOS.x07_o1;
const {FR,FL,CP,HP,HR,QY,GL,GR}=BT.POSE;
const couro='31203b',tinta='161321',casaca='373056',ameixa='5e3761',
  vinho='9e305a',seda='da4961',marfim='ffdfba',pele='d98d67',
  ouro=['f8bb52',.56,.19],latão=['b86b3c',.54],luz=['ffb64c',.45,.32];
const terno={e:3.4};
const aberto={e:3.2,t0:0,t1:0};

// Cartola baixa de serviço, viseira de couro e mecha sobre a máscara.
function rosto(F){
  F.osso(2).cor(pele).lofa([[.012,.064,.068,0,.055],[.056,.118,.107,0,.037],
    [.127,.154,.136,0,.014],[.219,.157,.137],[.285,.121,.118,0,-.01],[.32,.06]],10,terno);
  F.cor('281934').manto([[.32,.135,.122],[.254,.176,.165],[.132,.169,.16],[.038,.134,.13,0,-.022]],
    .93,5.35,10,{e:2.6,dentro:'22142b',barra:u=>.04*Math.sin(5*Math.PI*u)});
  for(const s of [-1,1]){
    F.em(.15*s,.13,-.01,0,.2*s,-.24*s).cor('c5785e').lofa([[-.045,.022,.019],[.013,.041,.048],[.057,.019,.03]],6).sai();
    F.cor('37243e').curva([[.13*s,.26,.068],[.157*s,.166,.066],[.143*s,.061,.05]],[.06,.035,.005],6,{ach:.8});
    F.cor('b48075').curva([[.169*s,.212,.047],[.175*s,.153,.043],[.153*s,.116,.043]],[.014,.011,.001],4);
    F.cor('402842').curva([[.117*s,.196,-.08],[.155*s,.101,-.111],[.213*s,.058,-.123]],[.079,.051,.002],6);
    F.em(.095*s,.164,.139,0,s*.25);
    const esp=q=>q.map(([x,y])=>[x*s,y]);
    F.cor(tinta).chapa(esp([[-.102,.021],[.015,.065],[.094,.094],[.055,-.019],[.002,-.053],[-.065,-.032]]),.033,.09);
    F.em(0,.001,.023).cor('ffb646',.03,1.1).chapa(esp([[-.064,.001],[.04,.032],[.018,-.008],[-.014,-.023],[-.049,-.016]]),.009).sai();
    F.em(-.019*s,.002,.031).cor('522039').chapa([[-.011,.013],[.012,.018],[.008,-.016],[-.009,-.02]],.006).sai();
    F.em(0,.032+(s>0?.009:0),.033).cor('211325').chapa(esp([[-.082,-.022],[.016,.028],[.059,.023],[.01,.009],[-.056,-.022]]),.013).sai();
    F.sai();
  }
  F.cor('ec9e6b').lofa([[.097,.023,.018,0,.15],[.111,.025,.029,0,.171],[.168,.011,.011,0,.154]],5);
  // Sorriso enviesado e cavanhaque aparado.
  F.em(0,0,.147).cor('5c2537').chapa([[-.067,.084],[.071,.091],[.04,.064],[0,.052],[-.039,.061]],.01).sai();
  F.em(0,0,.154).cor(marfim).chapa([[-.045,.079],[.055,.086],[.025,.069],[-.02,.067]],.005).sai();
  F.cor('352139').lofa([[-.042,.004,.003,.019,.144],[.01,.051,.039,.005,.114],[.04,.042,.022,0,.126]],6);
  F.em(-.18,.09,.016).cor(...ouro).lofa([[-.065,.002],[-.014,.022],[.008,.012]],5).sai();
  F.em(0,.272,-.007,.02,-.055,.082);
  F.cor(couro).lofa([[-.024,.172,.174],[.02,.19,.18],[.08,.17,.166],[.163,.201,.186],[.185,.179,.164]],12);
  F.cor(vinho).lofa([[.067,.18,.174],[.145,.2,.191],[.159,.194,.185]],12,{t0:0,t1:0});
  F.cor(...ouro).lofa([[.033,.188,.182],[.055,.184,.179]],12,{t0:0,t1:0});
  F.cor(...latão).lofa([[.148,.202,.193],[.162,.2,.19]],12,{t0:0,t1:0});
  F.em(0,-.011,.102,.215).cor(tinta).lofa([[-.019,.201,.172],[-.009,.214,.181],[.008,.207,.174]],12);
  F.cor(...ouro).lofa([[-.016,.21,.18],[-.007,.217,.185]],12,{t0:0,t1:0}).sai();
  F.em(0,.047,.176).cor(...ouro).lofa([[-.042,.022,.014],[.004,.044,.027],[.032,.031,.019],[.059,.004,.003]],5).sai();
  F.cor(...ouro).curva([[-.17,.04,.079],[-.111,.021,.151],[0,.01,.191],[.111,.021,.151],[.17,.04,.079]],.008,5);
  F.sai();
}

// Lombada vincada, pontas de veludo e forro. Osso de costas do bípede.
function capa(F){
  F.osso(15);
  const ponta=i=>(i%4===2?-.085:0)+.1*Math.pow((i-6)/6,2);
  const fileiras=[[.111,.184,.072,0],[.012,.283,-.037,0],[-.186,.307,-.108,.15],
    [-.368,.358,-.183,.85],[-.399,.363,-.194,.94],[-.425,.369,-.207,1]];
  const V=fileiras.map(([y,w,z,a])=>Array.from({length:13},(_,i)=>{
    const u=(i-6)/6;
    return [w*u,y+a*ponta(i),z+.085*u*u+(i%2?.027:-.012)*(.3+a)];
  }));
  const forro=p=>[p[0],p[1],p[2]+.014];
  for(let j=1;j<V.length;j++)for(let i=0;i<12;i++){
    const a=V[j-1][i],b=V[j-1][i+1],c=V[j][i+1],d=V[j][i];
    F.cor(j===4?'e3994d':j===5?'631e44':i%2?'962b53':'ad3254').quad(a,b,c,d);
    F.cor('481935').quad(...[d,c,b,a].map(forro));
    if(i===0)F.quad(a,d,forro(d),forro(a));
    if(i===11)F.quad(c,b,forro(b),forro(c));
    if(j===5)F.quad(d,c,forro(c),forro(d));
  }
}

// Talho quadrado dos dentes, arco vazado e tira que passa por dentro dele.
function chave(F){
  F.osso(0).em(-.146,.063,.132,0,-.28);
  F.em(0,.021,.037,-.124).cor('784333').caixa(.044,.118,.062,.008).sai();
  F.em(0,.044,.057).cor(...ouro).bola(.012,.012,.009,6,3).sai();
  F.sai();
  F.osso(16).em(0,-.06,0,0,0,-.075).cor(...luz);
  const aro=[];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    aro.push(Array.from({length:6},(_,j)=>{
      const b=(j+.5)*Math.PI/3,r=.06+.019*Math.cos(b);
      return [r*Math.sin(a),r*Math.cos(a),.019*Math.sin(b)];
    }));
  }
  F.pele([...aro,aro[0]],{t0:0,t1:0});
  F.lofa([[-.263,.017],[-.24,.021],[-.126,.018],[-.101,.03],[-.083,.032],[-.046,.017]],7);
  F.cor(...ouro).lofa([[-.117,.031],[-.104,.033]],7);
  for(const [y,w] of [[-.241,.088],[-.188,.065]])F.em(-w*.44,y,0).cor(...luz).caixa(w,.032,.033,.003).sai();
  F.sai();
}

function libré(F){
  F.osso(0).cor('262038').lofa([[-.118,.178,.131],[-.04,.211,.149],[.127,.168,.136]],10,terno);
  F.cor(couro).lofa([[.028,.208,.167],[.044,.213,.171],[.137,.192,.157],[.148,.184,.15]],10,terno);
  F.em(.021,.087,.165).cor(...ouro).caixa(.129,.088,.031,.006);
  F.em(0,0,.016).cor(couro).caixa(.084,.05,.014,.003).sai();
  F.em(-.03,0,.029).cor(...ouro).caixa(.056,.014,.01,.002).sai().sai();
  chave(F);
  F.osso(1).cor(casaca).lofa([[-.046,.172,.117],[.082,.162,.13],[.31,.214,.151],
    [.393,.245,.125],[.44,.156,.089],[.472,.09,.078]],10,terno);
  F.cor(ameixa).manto([[.427,.134,.144],[.351,.217,.163],[.137,.192,.153],[.005,.172,.138]],-.67,.67,6,{e:2.6});
  for(const s of [-1,1]){
    F.em(s*.1,.237,.148,0,s*.22,-s*.29);
    F.cor(vinho).chapa([[-s*.036,-.175],[s*.055,.054],[s*.081,.16],[-s*.003,.219]],.052,.22);
    F.sai();
    for(const y of [.079,.14,.201]) F.em(s*(.043+y*.08),y,.148+y*.067).cor(...ouro).bola(.016,.017,.013,6,3).sai();
  }
  F.cor('bf775f').lofa([[.39,.086,.078],[.52,.067,.062]],8);
  F.cor('ede0c8').lofa([[.424,.116,.11],[.486,.1,.098]],10,aberto);
  // Esclavina aberta e uma ponta de lenço sob o nó.
  F.cor(vinho).manto([[.502,.151,.112],[.457,.209,.174],[.391,.285,.186],[.332,.293,.197]],
    .48,5.8,12,{dentro:'561939',cores:(j,i)=>[j===2?'831f48':i%2?'b03055':vinho],barra:u=>.042*Math.sin(3*Math.PI*u)});
  F.dois(s=>{
    F.cor(seda).curva([[.061*s,.5,.092],[.089*s,.452,.158],[.151*s,.379,.18],[.225*s,.338,.158],[.27*s,.34,.08]],
      [.013,.021,.017,.014,.011],6);
    F.em(.136*s,.391,.18).cor(...ouro).bola(.032,.033,.021,7,3,{liso:0}).sai();
  });
  F.em(0,.37,.179,-.245).cor('ece0d0').lofa([[-.129,.008,.014,.023],[-.084,.057,.025],[-.054,.053,.022],
    [-.026,.071,.03],[.052,.031,.021]],7);
  F.cor(marfim).lofa([[.017,.032,.022],[.049,.059,.041],[.078,.043,.034]],7).sai();
  capa(F);
}

function pernas(F,s){
  const k=s<0?7:10;
  F.osso(k).cor('2c233f').lofa([[.066,.072,.08],[-.02,.115,.133],[-.17,.111,.116],
    [-.312,.089,.098],[-.406,.081,.087],[-.472,.053,.061]],8,terno);
  F.osso(k+1).cor(couro).lofa([[.042,.061,.074],[-.034,.087,.091],[-.162,.089,.096,0,-.014],
    [-.312,.062,.064],[-.444,.071,.072]],8,terno);
  F.cor('54324d').lofa([[-.015,.099,.113],[-.106,.102,.115],[-.126,.084,.094]],8,terno);
  F.cor(...latão).lofa([[-.021,.101,.115],[-.039,.102,.116]],8,aberto);
  F.cor('78454d').lofa([[-.305,.075,.078],[-.353,.078,.078]],8,aberto);
  F.em(.047*s,-.327,.061,0,.6*s).cor(...ouro).caixa(.045,.037,.011,.002).sai();
  F.osso(k+2).cor(tinta);
  const base=[[-.055,.165],[.055,.165],[.088,.108],[.081,-.051],[.056,-.08],[-.056,-.08],[-.081,-.051],[-.088,.108]];
  const planta=(y,k)=>base.map(([x,z])=>[x*k,y,z*k]);
  F.pele([planta(-.085,1),planta(-.056,1.04),planta(-.041,.98)]);
  F.cor('432741').lofa([[-.049,.087,.127,0,.047],[-.003,.091,.128,0,.052],[.028,.076,.088,0,.007],[.084,.071,.073]],8,{e:3.7});
}

function bracos(F,s){
  const k=s<0?3:5;
  F.osso(k).cor(casaca).lofa([[.062,.058,.061],[.024,.099,.097],[-.067,.105,.106],
    [-.19,.074,.082],[-.3,.071,.075],[-.331,.038,.04]],8,terno);
  F.osso(k+1).cor('423256').lofa([[.047,.036,.041],[.002,.077,.076],[-.14,.075,.077],[-.27,.05,.057]],8,terno);
  F.cor(vinho).lofa([[-.127,.094,.093],[-.221,.078,.08]],8,terno);
  F.cor(...ouro).lofa([[-.123,.096,.095],[-.147,.093,.093]],8,aberto);
  F.cor(marfim).lofa([[-.215,.069,.075],[-.252,.076,.077]],8,aberto);
  F.cor(tinta).lofa([[-.224,.048,.056],[-.293,.062,.065],[-.346,.065,.066],[-.383,.044,.044]],8,terno);
  F.em(-.046*s,-.305,.03,0,.23*s).cor(couro).bola(.036,.053,.04,6,4,{liso:0}).sai();
}

function adaga(F,b){
  F.osso(b).cor(couro).lofa([[-.122,.019],[-.094,.027],[.09,.024]],7);
  F.cor(...ouro).lofa([[-.151,.005],[-.127,.036],[-.103,.034],[-.088,.022]],6);
  F.curva([[-.114,.042,0],[-.071,.088,0],[.011,.091,0],[.081,.106,0],[.114,.15,0]],[.008,.016,.032,.017,.006],6);
  F.cor(...latão).lofa([[.076,.045,.031],[.127,.052,.03]],6);
  // Cada face vai da nervura escura ao fio claro, sem uma segunda lâmina sobreposta.
  const perfis=[[.115,-.034,.039,.022],[.159,-.061,.046,.025],[.218,-.053,.053,.019],
    [.364,-.022,.069,.014],[.509,.064,.065,.001]];
  const R=perfis.map(([y,x,d,z])=>{
    const c=x+(d-x)*.43, a=d-(d-c)*.36;
    return [[x,y,0],[c,y,z],[a,y,.45*z],[d,y,0],[a,y,-.45*z],[c,y,-z]];
  });
  F.pele(R,{t0:0,t1:0,cores:(j,i)=>i===2||i===3?['ffcef6',.32,.68]:i===1||i===4?['ba82ff',.29,.35]:['8c84b4',.66]});
}

function faz(){
  const F=new BT.Forma(7101);
  rosto(F);libré(F);
  for(const s of [-1,1]){pernas(F,s);bracos(F,s);adaga(F,s<0?13:14)}
  return F;
}

// O corpo original resolve pernas, braços, giros, corrida, sequências e janelas.
// A guarda individual deixa a mão esquerda junto ao peito, como numa mesura.
class Porteiro extends BT.Boneco {
  constructor(id,chave,corpo){
    super(id,'telhados',corpo||chave);
    this.tipo=chave;this.T=tipo;
    this.cortesia={...this.G,i:{g:[-.405,1.016,.144],d:[-.44,-.69,.63],e:[.58,-.55,-.43],
      l:[.094,1.258,.35],dl:[-.88,.16,.21],el:[0,-1,.15],ct:-.128,cp:.16}};
  }
  atualiza(dt,e,t,her){
    this.G=e.est==='anda'?this.cortesia:BT.POSE.GUARDA.adagas;
    super.atualiza(dt,e,t,her);
  }
  base(P,dt,vx,vz,yaw,t,o){
    super.base(P,dt,vx,vz,yaw,t,o);
    if(this.G===this.cortesia&&Math.hypot(vx,vz)<.2){
      const mesura=Math.max(0,Math.sin(1.52*t+this.sem*6))**4;
      P[CP]+=.085*mesura;
      P[HP]+=.125*mesura;
      P[HR]=-.096;
    }
  }
  escreve(D,o,x,y,z,yaw,esc,e,t){
    const P=this.P,yr=P[FR+1],yl=P[FL+1],quadril=P[QY];
    P[QY]+=Math.max(0,-.3-quadril)*.56;
    // O ponto de apoio migra do calcanhar à ponta da bota.
    for(const i of [FR,FL]){
      const v=P[i+3],s=Math.sin(v);
      P[i+1]+=.085*(Math.cos(v)-1)+s*(s>0?.165:-.08);
    }
    // A adaga cruza pela frente na entrada dos cortes. As mãos abrem ao
    // baixar a fumaça, deixando o fio passar por fora da aba da cartola.
    const dir=P[GR],esq=P[GL],dz=P[GR+2],ez=P[GL+2];
    if(e.g?.id==='fumaca'&&e.est==='recupera'){
      const v=.184*Math.sin(Math.PI*BT.lim((e.t-.18)/.202,0,1));
      P[GL]+=v;P[GR]-=v;
    }
    if(e.est==='carrega'&&e.t<.109){
      const v=.215*Math.sin(Math.PI*e.t/.109);
      if(e.g?.id==='risco2')P[GL+2]+=v;
      if(e.g?.id==='facas')P[GR+2]+=v;
    }
    super.escreve(D,o,x,y,z,yaw,esc,e,t);
    P[GL]=esq;P[GR]=dir;P[GR+2]=dz;P[GL+2]=ez;
    // A chave gira na tira de couro quando a coxa sobe. A tranca e o
    // arco acompanham o cinto em vez de atravessarem a calça no avanço.
    let frente=0,alto=0;
    const co=Math.cos(.28),si=Math.sin(.28);
    for(let i=o;i<o+12;i+=4){
      const perna=D[i+85];
      frente+=perna*(si*D[i]-co*D[i+2]);
      alto+=perna*D[i+1];
    }
    const a=BT.lim(Math.atan2(frente,alto)+.085,.305,1.49);
    const c=Math.cos(a),s=Math.sin(a);
    for(let i=o;i<o+12;i+=4){
      const j=i+192,u=D[i],v=D[i+1],w=D[i+2],fr=w*co-u*si;
      D[j]=co*u+si*w;D[j+1]=c*v-s*fr;D[j+2]=s*v+c*fr;
      D[j+3]=D[i+3]-.146*u+.063*v+.132*w+.054*fr;
    }
    P[QY]=quadril;P[FR+1]=yr;P[FL+1]=yl;
  }
}
Object.assign(tipo,{faz,rig:Porteiro,m:{...tipo.m,cab:1.13,sobe:.061}});
// Conserva a área e o tempo de defesa das adagas. Na saída do aviso
// o piso esmaece a tempo de distinguir as cinco facas em voo.
const tom=BT.TOM.x07,oficial=tom.oficial,batida=tom.ev.batida;
tom.oficial=function(p,b,e,q,dt){
  oficial.call(this,p,b,e,q,dt);
  if(e.tipo==='x07_o1'&&e.aviso){
    const v=e.aviso;
    v.forte=.8-.52*BT.suave(BT.lim((v.t/v.carga-.82)/.18,0,1));
  }
};
tom.ev.batida=function(ev,b,h){
  if(ev.e.tipo==='x07_o1'&&ev.v?.id_!=null)
    for(const a of this.ef.av)if(a.dono===ev.v.id_)a.fora=.112;
  batida.call(this,ev,b,h);
};
})(window.BT);
