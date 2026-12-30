// X04 · A noite dos espantalhos. O corte da farda, o lenço e o aro de bronze
// acompanham os bonecos de palha dos talhões em x-terras-ferteis.js.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {GR,GL,DR,ER,DL,EL,HP,CP,FR,FL,LW,LO,QY,CT}=POSE;
const h=Math.PI/2,escuro='211a2b',botina='422532',pinho='874429',fita='cd2728',no='88182b',
      ferro='35425b',aco='899fba',fio='d3f4ec',bronze='d18338',ouro='ffcb62',linho='fff0cc',
      verde='174f53',trigo='f6c86b',mel='de9332',lados=[-1,1];
const u=x=>suave(lim(x,0,1));
const cores=(...c)=>({cores:j=>typeof c[j]==='string'?[c[j]]:c[j]});
const faixa=(f,c,y,w,d,l,n=8)=>f.cor(c).lofa([[y,w,d],[y+l,w,d]],n,{e:3});
const disco=(f,c,x,y,z,r,d=.014,n=7)=>f.em(x,y,z,h).cor(c).lofa([[-d/2,r],[d/2,r]],n).sai();
const chapa=(f,c,x,y,z,a,e=.011,b=0)=>f.em(x,y,z).cor(c).chapa(a,e,b).sai();
const mecha=(f,c,p,r,n=5)=>f.cor(c).curva(p,r,n,{ach:.82});
const los=(x,y)=>[[0,y],[x,0],[0,-y],[-x,0]];
function espiga(f,x,y,z,r,k=1){
  f.em(x,y,z,0,0,r,k);
  f.cor(mel).curva([[0,-.08,0],[0,.127,0]],.009,4);
  for(const s of lados)for(let i=0;i<3;i++){
    f.em(s*.019,i*.038,.005,0,0,-s*.68);
    f.cor(i%2?ouro:trigo).lofa([[-.037,.005],[0,.022],[.045,.001]],4).sai();
  }
  f.cor(linho).lofa([[.084,.009],[.113,.02],[.174,.001]],4).sai();
}
function cara(f,o){
  const {pele,pelo,luz,olho,queixo=.11,corte}=o;
  f.osso(2).em(0,.001,.008,0,0,0,o.cab);
  f.cor(pele).lofa([[.014,.69*queixo,.086,0,.054],[.058,queixo,.13,0,.021],
      [.133,.176,.164],[.261,.178,.166],[.35,.134,.124]],8,{e:4.5});
  for(const s of lados){
    f.em(s*.172,.144,-.002,0,0,-.24*s).cor(pele).lofa([[-.046,.019],[.012,.042,.028],[.05,.027,.024]],5).sai();
    if(s===1||o.par)disco(f,ouro,s*.191,.104,.016,.017,.018,5);
    f.em(s*(o.separa||.074),.173,.161,0,s*.112,s*o.bravo);
    const a=o.olhar||.025;
    chapa(f,escuro,0,0,.001,[[-.062,-a],[.061,-a],[.065,a+.009],[-.058,a+.009]],.013);
    chapa(f,'fff8dd',0,0,.01,[[-.049,-a+.005],[.047,-a+.004],[.054,a-.004],[-.053,a-.004]],.008);
    disco(f,olho,-s*.011,0,.015,a,.007);
    disco(f,'161125',-s*.011,.003,.021,a*.68,.007);
    disco(f,'ffffea',-s*.01-.008,.012,.026,.006,.004,5);
    f.em(.002*s,a+.012,.011,0,0,s*.098).cor(pelo).chapa([[-.065,-.012],[-.069,.013],[.05,.015],[.073,-.009]],.018).sai();
    f.sai();
  }
  const nariz=o.nariz||.026;
  f.cor(pele).lofa([[.111,nariz,.02,0,.155],[.129,nariz,.038,0,.161],[.175,.009,.007,0,.152]],5);
  if(corte==='barbudo'||corte==='patilhas'){
    if(corte==='barbudo')f.cor(pelo).lofa([[-.016,.064,.049,0,.086],[.038,.142,.115,0,.049],[.097,.161,.142,0,.012]],8,{e:3});
    for(const s of lados){
      mecha(f,pelo,[[.006*s,.103,.17],[.078*s,.086,.169],[.169*s,.12,.136]],[.016,.038,.003]);
      mecha(f,luz,[[.17*s,.169,.049],[.155*s,.085,.081],[.098*s,.023,.116]],[.038,.045,.003]);
      if(corte==='barbudo')mecha(f,s===1?luz:pelo,[[.077*s,.051,.127],[.044*s,.015,.145],[.02*s,-.041,.126]],[.054,.057,.004]);
    }
  }else{
    f.em(.003,.079,.154,.16,0,o.riso||0);
    chapa(f,'4a1b25',0,0,0,[[-.056,-.003],[-.034,.01],[.037,.007],[.057,-.005],[.002,-.013]],.01);
    if(o.riso>0)chapa(f,linho,0,0,.006,[[-.038,.007],[.042,.004],[.016,-.006],[-.025,-.002]],.005);
    f.sai();
  }
  f.cor(pelo).lofa([[.081,.129,.099,0,-.095],[.228,.195,.152,0,-.047],[.346,.186,.169,0,-.012],[.388,.111,.109]],9,{e:3});
  for(const s of lados){
    mecha(f,pelo,[[s*.11,.317,.067],[s*.17,.238,.095],[s*.169,.134,.078]],[.069,.049,.004]);
    mecha(f,luz,[[s*.116,.334,-.066],[s*.162,.177,-.092],[s*.206,.055,-.134]],[.056,.054,.002]);
    if(corte==='trancas') {
      mecha(f,pelo,[[s*.145,.221,-.074],[s*.171,.092,-.133],[s*.155,-.043,-.168],[s*.186,-.122,-.2]],[.084,.072,.052,.016],6);
      f.em(.161*s,-.04,-.172,.26).cor(ouro).lofa([[-.026,.052],[.026,.063]],6).sai();
    }
  }
  if(corte==='franja'||corte==='trancas'){
    for(let i=0;i<3;i++)mecha(f,i===1?luz:pelo,[[.138-.086*i,.341,.091],[.094-.072*i,.287,.159],[.02-.076*i,.223+Math.abs(1-i)*.025,.175]],[.078,.044,.002]);
  }
  if(corte==='franja'){
    for(const s of lados)mecha(f,pelo,[[s*.121,.23,-.01],[s*.178,.114,-.034],[s*.243,.073,-.066]],[.07,.055,.003]);
  }
  f.sai();
}
function chapeu(f,o){
  const R=o.aba,H=o.topo,n=20;
  f.osso(2).em(0,.307*o.cab,-.014,-.086,0,o.inclina||0,o.cab);
  // Cada ponta da aba recebe uma dobra própria. Abaixo aparece o forro.
  const anel=(r,y,t)=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n,raio=r*(1+t*.036*Math.cos(7*a));
    return [Math.sin(a)*raio,y+t*(.013*Math.cos(5*a)-.027*Math.sin(a*2)),Math.cos(a)*raio*.918];
  });
  const orla=anel(R,.007,1);
  f.pele([anel(.192,.017,0),anel(R,-.014,1),orla,anel(.218,.04,0)],{
    t0:0,t1:0,cores:(j,i)=>[j===0?'532732':j===1?i%3?mel:trigo:i%4?o.feltro:pinho]});
  for(let i=0;i<n;i++){
    const p=orla[i],q=orla[(i+1)%n],r=1.14+.062*Math.sin(4*i);
    if(i%3===1)continue;
    mecha(f,i%3?trigo:mel,[[p[0]*.938,p[1]-.011,p[2]*.938],[(p[0]*.66+q[0]*.34)*r,p[1]-.05+.045*Math.cos(i),p[2]*r]],[.023,.001],4);
  }
  f.lofa([[-.011,.221,.213],[.048,.238,.226],[H-.043,.21,.2,o.copa],[H,.161,.159,o.copa]],10,cores([pinho],[o.feltro],[o.tope]));
  f.lofa([[.044,.246,.237],[.074,.244,.235],[.103,.241,.23]],10,cores([bronze,.32],[o.banda]));
  f.em(.162,.102,.164,0,.79,0);
  disco(f,bronze,0,0,.011,.057,.025,7);
  disco(f,ouro,0,0,.026,.034,.012,6);
  espiga(f,.022,.085,.016,-.49,o.largo?1.19:.92);
  f.sai().sai();
}
function pano(f,o,m){
  const w=o.w;
  f.osso(0).em(0,0,0,0,0,0,[w,1,w]);
  f.lofa([[-.102,.181,.132],[-.046,.19,.146],[.096,.161,.131],[.181,.163,.119]],8,{e:3,...cores([ferro],[o.sombra],[o.tecido])});
  faixa(f,botina,.021,.214,.166,.087);
  chapa(f,bronze,0,.066,.169,[[-.065,0],[-.034,.044],[.052,.044],[.059,-.04],[-.052,-.041]],.027,.145);
  chapa(f,escuro,0,.066,.185,los(.037,.025));
  f.em(.175,.061,.115,0,.65,.098);
  f.cor(pinho).caixa(.136,.139,.081,.016);
  f.em(0,.031,.037).cor(botina).caixa(.147,.054,.018,0).sai();
  disco(f,ouro,0,.019,.049,.012,.008,5);f.sai().sai();
  f.osso(1).em(0,0,0,0,0,0,[w,m.k/.47,w]);
  f.lofa([[-.035,.172,.114],[.096,.192,.134],[.276,.222,.154],[.393,.231,.15],[.447,.118,.096]],8,{e:3,...cores([o.sombra],[o.tecido],[o.tecido],[o.sombra])});
  f.em(-.027,.187,.134,-.09,0,.771);
  f.cor(botina).caixa(.06,.499,.026,0,.91);
  f.em(0,.021,.015).cor(bronze).caixa(.07,.055,.014,0).sai().sai();
  f.cor(o.pele).lofa([[.361,.081],[.562,.079]],7);
  f.lofa([[.31,.149,.16,0,.023],[.382,.235,.184,0,.016],[.438,.212,.182],[.482,.152,.141]],9,
    cores([o.gola||no],[o.lenco||fita],[o.gola||no]));
  f.em(-.107,.348,.16,.184,0,-.41);
  f.cor(o.lenco||fita).chapa([[-.044,.032],[.051,.017],[.067,-.154],[.012,-.205],[-.038,-.133]],.026);
  disco(f,o.gola||no,0,.012,.01,.058,.047,6);
  f.sai().sai();
}
function membros(f,m,o){
  const w=o.w;
  for(const s of lados){
    const i=s<0?7:10,j=s<0?3:5;
    f.osso(i).em(0,0,0,0,0,0,[w,1,w]);
    f.lofa([[-m.c-.026,.079,.093],[-m.c*.66,.108,.12],[-.079,.115,.131],[.026,.106,.105]],7,{e:3,...cores([escuro],[o.calca||ferro],[o.calca||ferro])});
    f.sai();
    f.osso(i+1).em(0,0,0,0,0,0,[w,1,w]);
    f.lofa([[-m.n-.018,.072,.081],[-m.n*.62,.077,.083],[-.118,.091,.101],[-.085,.103,.117],[-.047,.106,.119],[.041,.072,.082]],7,{e:3,...cores([botina],[o.bota||pinho],[botina],[bronze],[escuro])});
    if(o.greva){
      f.cor(ferro,.35).manto([[.043,.108,.12],[-.091,.111,.13],[-m.n+.076,.082,.093]],-1.06,1.06,5);
      chapa(f,ouro,0,-.039,.126,los(.023,.051));
    }
    f.sai();
    f.osso(i+2);
    f.lofa([[-m.p,.098*w,.157,0,.055],[-m.p+.031,.109*w,.166,0,.057],[-.012,.101*w,.145,0,.047],[.063,.074*w,.084]],8,{e:4,...cores([escuro],[botina],[o.bota||pinho])});
    f.osso(j).em(0,0,0,0,0,0,[w,1,w]);
    f.lofa([[-m.b-.026,.066],[-m.b+.069,.077],[-.164,.114],[-.116,.123],[.052,.126],[.087,.075]],7,
        {e:3,...cores([o.pele],[o.sombra],[o.manga],[o.manga],[o.tecido])});
    if(o.aba){
      f.lofa([[-.1,.143],[-.065,.148],[.064,.149],[.096,.087]],7,cores([pinho],[o.sombra],[o.tecido]));
      for(let k=0;k<8;k++){
        const a=k*.785,dx=Math.sin(a),dz=Math.cos(a);
        mecha(f,k%2?trigo:mel,[[.082*dx,.067,.094*dz],[.148*dx,-.028,.157*dz],[.168*dx,-.179-.034*(k%3),.174*dz]],[.039,.054,.004],4);
      }
      faixa(f,o.lenco||fita,-.061,.182,.188,.041,8);
    }
    f.sai();
    f.osso(j+1);
    f.lofa([[-m.a-.015,.061],[-m.a+.036,.079],[-m.a+.065,.084],[-.079,.092],[-.056,.094],[-.026,.079],[.036,.068]],7,
        cores([botina],[bronze,.32],[botina],[o.tecido],[botina],[o.pele]));
    f.em(0,-m.a-.049,0);
    f.cor(o.luva||botina).lofa([[-.078,.055,.057],[-.053,.084,.08],[.041,.079,.077],[.073,.056,.058]],7,{e:3});
    f.em(-.055*s,.013,.056,0,0,-s*.29).cor(o.luva||pinho).lofa([[-.049,.023],[.009,.043],[.036,.027]],5).sai().sai();
  }
}
function haste(f,a,b,k=.037){
  f.lofa([[a,k*1.24],[a+.042,k*1.33],[a+.065,k],[b-.083,k],[b-.052,k*1.12],[b,k*1.17]],7,
      cores([bronze,.4],[botina],[pinho],[ferro,.36],[ouro,.38]));
}
function podao(f,L,D){
  f.osso(13);
  haste(f,-.155,L*.61);
  const perfil=[[L*.54,-.048,.051,.051],[L*.705,-.069,.103,.084],[L*.94,-.093,.143,.068],
    [L,-.045,.229,.051],[L*.914,.213,.338,.039],[L*.797,.349,.35,.005]];
  f.em(0,0,0,0,0,0,[D,1,1]);
  f.cor(aco,.5).fio(perfil);
  for(const s of lados){
    const r=perfil.map(([y,a,b,e])=>[a+(b-a)*.4,y,s*e*.5]),q=perfil.map(([y,a,b])=>[b,y,0]);
    for(let i=0;i<perfil.length-1;i++){
      const cor=i>2?linho:fio;
      f.cor(cor,.24,.27);
      const m=i=>r[i].map((x,j)=>x*.34+q[i][j]*.66+(j===2?s*.0018:0));
      const n=i=>q[i].map((x,j)=>x+(j===2?s*.0018:0));
      f.quad(...(s===1?[m(i),n(i),n(i+1),m(i+1)]:[m(i+1),n(i+1),n(i),m(i)]));
    }
    disco(f,ouro,.012,L*.68,.043*s,.026,.016,6);
  }
  f.sai();
}
function malho(f){
  f.osso(13);haste(f,-.173,1.151,.045);
  f.em(0,1.162,0,0,0,-h);
  f.lofa([[-.235,.101,.128],[-.214,.14,.158],[-.146,.144,.163],[-.134,.139,.163],
      [.12,.139,.154],[.162,.157,.181],[.251,.168,.187],[.293,.139,.144]],8,
      {e:3,...cores([aco,.49],[ferro,.43],[bronze,.46],[pinho],[bronze,.48],[ferro,.5],[aco,.47])});
  for(const s of lados){
    disco(f,ferro,0,-.006,.151*s,.061,.042,7);
    disco(f,ouro,0,-.006,.178*s,.034,.017,6);
  }
  f.sai();
}
// A curva de golpe cruza o alvo depois de começar a descer. Avançar só a
// leitura da pose local põe essa passagem no final da carga. A folga volta
// a zero durante a recuperação, sem escrever no relógio da batalha.
const contato={t0:.065,t1:.059,t2:.061,t4:.075,t5:.059};
class Seara extends B.Boneco{
  constructor(id,k,corpo){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};this.posto=k.slice(4);
    this.antes=new Float32Array(this.P.length);
  }
  atualiza(dt,e,t,her){
    this.emGolpe=false;
    const avanco=contato[this.posto];
    if(avanco&&(e.est==='carrega'||e.est==='recupera')){
      const tempo=e.est==='carrega'?Math.min(-dt,e.t-(e.dur||e.q.carga)):e.t;
      if(tempo>=-avanco&&tempo<.261){
        if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e)}
        this.leitura.est='recupera';
        this.leitura.t=tempo+avanco*(1-u((tempo-.042)/.219));
        this.emGolpe=true;
        e=this.leitura;
      }
    }
    super.atualiza(dt,e,t,her);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    if(this.emGolpe&&this.fonte===e)e=this.leitura;
    const P=this.P,j=this.posto;
    this.antes.set(P);
    // Compensa a ponta da bota ao levantar o calcanhar.
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.2064:-.0964)+(j==='o1'&&s>0?s*.083:0);
    }
    const volta=e.est==='recupera';
    if(j==='t0'||j==='t2'||j==='t5'){
      const alto=u((P[GR+1]-this.C[1]+.085)/.412);
      const vai=volta?u(e.t/.057)*(1-u((e.t-.229)/.199)):0;
      const traz=volta?u((e.t-.225)/.068)*(1-u((e.t-.325)/.127)):0;
      P[LW]=0;P[HP]-=.055;P[GR]-=.122+.281*alto;
      P[GR+2]+=.092+.209*vai+.296*traz;
      P[DR]-=.235+.284*alto;P[DR+2]+=.736*vai;
      P[GR+1]+=.147*vai;
      P[GL]=.421+.198*vai;P[GL+2]+=.086-.311*vai;
      if(j==='t5'){
        P[GL+2]=.295-.274*vai;
        // Segue o arco pela frente antes de devolver o malho ao ombro.
        const abre=volta?u((e.t-.062)/.044)*(1-u((e.t-.346)/.142)):0;
        P[DR+2]+=.882*abre;
        const torce=volta?u((e.t-.037)/.043)*(1-u((e.t-.312)/.109)):0;
        P[ER]+=(.953-P[ER])*torce;P[ER+1]+=(-.42-P[ER+1])*torce;P[ER+2]*=1-torce;
        P[GR+2]+=.165*abre;
        P[DR]-=.24*traz+.137*abre+.087*vai;P[GR]-=.145*abre;
      }else{
        P[DR]-=.224*(1-vai);
        if(j==='t0')P[GR]+=.141*vai;
        P[DR+1]-=.18*(1-vai)*(1-alto);
      }
    }
    if(j==='t1'){
      const vai=volta?u(e.t/.071)*(1-u((e.t-.305)/.151)):0;
      P[GR]-=.134+.157*vai;P[GR+2]+=.145*vai;
      P[DR]+=.159*vai-.068;
      P[LW]=0;P[GL]+=.059+.247*vai;P[GL+1]-=.137*vai;P[GL+2]-=.454*vai;
    }
    if(j==='t3'){
      // Conserva a puxada do arco. O punho esquerdo desliza para a canaleta.
      const mira=e.est==='carrega'?u(e.t/.489):volta?1-u((e.t-.033)/.19):0;
      const avanco=e.est==='carrega'?1:volta?1-u((e.t-.221)/.282):0;
      P[GR]=-.186+.186*mira;P[GR+1]=1.024+.248*mira;P[GR+2]=.398-.007*mira;
      P[DR]=.186*(1-mira);P[DR+1]=-.112*(1-mira);P[DR+2]=1;
      P[ER]=0;P[ER+1]=-1;P[ER+2]=0;P[LW]=1;P[LO]=.168;
      P[CP]-=.115*mira;P[CT]=-.173-.061*avanco;
    }
    if(j==='t4'){
      const abre=e.est==='carrega'?u(e.t/.194):volta?1-u((e.t-.282)/.224):0;
      const vai=volta?u((e.t-.037)/.035)*(1-u((e.t-.3)/.148)):0;
      P[GR]-=.13+.279*vai;P[DR]-=.187*(1-abre);P[DR+2]+=1.011*vai;
      P[GL]+=.193+.715*abre;P[GL+2]-=.337*abre;P[GL+1]-=.315*abre;
      P[GR+2]+=.25*abre;P[DL+2]-=.173*abre;P[EL+2]-=.934*abre;
    }
    if(j[0]==='o'||j==='chefe')oficial(P,e,j,this.C);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    if(j==='t3')for(let i=o+156;i<o+168;i+=4){
      const r=i+36,v=volta&&e.t<.462?0:1;
      D[r]=D[i]*v;D[r+1]=D[i+1]*v;D[r+2]=D[i+2]*v;D[r+3]=D[i+3]-.078*D[i];
    }
    if(j==='chefe'){
      // Recolhe a barra quando o líder se ajoelha. A gola continua no ombro.
      const i=o+184,altura=D[i+3]-y-.094;
      const baixo=Math.abs(D[i])*.581+D[i+1]*1.14+Math.abs(D[i+2])*.482;
      if(baixo>altura&&altura>0)for(let n=i;n<i+3;n++)D[n]*=altura/baixo;
    }
    P.set(this.antes);
  }
}
function posto(id,med,o,aderecos){
  const k='x04_'+id,T=TIPOS[k],q=B.TROPAS[k]||B.OFICIAIS[k];
  Object.assign(T,{rig:Seara,m:{...T.m,...med},faz(){
    const f=new Forma(417+q.indice);
    if(o.humano!==false){
      membros(f,this.m,o);pano(f,o,this.m);cara(f,o);
      if(o.aba)chapeu(f,o);
    }
    aderecos(f,o);return f;
  }});
}
posto('t0',{esc:.758,o:.243,a:.309,b:.313,cab:1.39,sobe:.081},
 {w:.934,cab:1.17,pele:'b9643e',pelo:'451e2a',luz:'a3422e',olho:'4bbda7',corte:'trancas',riso:.175,bravo:.18,
  tecido:'d78943',sombra:'803725',manga:'eead52',calca:'343253',aba:.379,topo:.212,copa:-.038,inclina:-.146,feltro:'914027',tope:'ac5331',banda:fita},
 f=>podao(f,.882,.95));
posto('t2',{esc:.929,o:.263,a:.301,b:.324,cab:1.265,sobe:.114},
 {w:1,cab:1.08,pele:'eeaa73',pelo:'272337',luz:'53506a',olho:'f29634',corte:'franja',queixo:.134,riso:-.11,bravo:.26,
  tecido:'ad5029',sombra:'693029',manga:'d98a44',greva:true,aba:.42,topo:.234,copa:.024,inclina:.054,feltro:'642c26',tope:'914428',banda:verde},
 f=>{
   podao(f,1.119,1.043);
   f.osso(1).em(.117,.304,.144,-.188,.36,-.095);
   f.cor('f0c284').chapa([[-.055,.021],[.047,.022],[.048,-.13],[.008,-.163],[-.04,-.132]],.025);
   chapa(f,verde,0,-.071,.017,los(.028,.05),.007);
   f.sai();
 });
posto('t5',{esc:1.344,o:.344,a:.329,b:.341,cab:1.34,sobe:.148},
 {w:1.228,cab:1.177,pele:'82432f',pelo:'865338',luz:'ddae69',olho:'edbf55',corte:'barbudo',queixo:.155,bravo:.096,nariz:.039,olhar:.023,
  tecido:'b3662c',sombra:'723223',manga:'d6904b',greva:true,largo:true,aba:.448,topo:.184,copa:.007,inclina:-.042,feltro:'75311b',tope:'a34931',banda:no},
 malho);

// Canal · juncos amarrados em camadas sobre o manto. No broche e no
// escudo a roda de oito braços repete o mecanismo da comporta da estrada.
const agua='31a495',alga='20645a',oliva='758539',cana='c6b551';
function roda(f,x,y,z,k=1){
  f.em(x,y,z,0,0,0,k);
  disco(f,botina,0,0,0,.075,.031,8);
  disco(f,bronze,0,0,.011,.069,.019,8);
  disco(f,verde,0,0,.024,.056,.011,8);
  for(let i=0;i<4;i++)f.em(0,0,.031+i*.0011,0,0,Math.PI*i/4).cor(ouro).caixa(.127,.011,.006,0).sai();
  disco(f,mel,0,0,.036,.026,.011,7);
  disco(f,linho,0,0,.043,.012,.011,6);
  f.sai();
}
function juncos(f,o){
  const w=o.w;
  f.osso(1).em(0,0,0,0,0,0,[w,1,w]);
  const cores=[cana,alga,oliva,'91ab45'];
  for(let i=0;i<18;i++){
    const a=i*.349,dx=Math.sin(a),dz=Math.cos(a),y=.169+.082*dx*dx;
    f.em(0,0,0,0,a,0);
    const folhagem=cores[(i+o.tom)%4];
    f.cor(folhagem).lofa([[y-.031*(i%3),.006,.011,-.024,.211+dx*dx*.134],
       [y+.067,.065,.027,-.024,.211+dx*dx*.103],[.389,.071,.041,-.005,.172+dx*dx*.052],[.429,.031,.013,0,.15]],4,{e:3});
    f.sai();
  }
  roda(f,.026,.319,.228,.89);f.sai();
  f.osso(15).em(0,.049,0,0,0,.086);
  f.cor(verde).manto([[.048,.158,.123,0,.068],[-.221,.272,.131,0,-.026],[-o.longo,.323,.154,0,-.126]],1.93,4.38,9,
    {barra:t=>.062*Math.sin(t*28)});
  for(let i=-4;i<=4;i++){
    const x=i/4;
    mecha(f,cores[(i+5+o.tom)%4],[[.164*x,.026,.02],[.236*x,-.21,.052*x*x-.138],[.312*x,-o.longo+.075,.057*x*x-.265],[.347*x,-o.longo-.033*(i%3),.067*x*x-.306]],[.056,.069,.05,.002],4);
  }
  f.sai();
}
function toucado(f,o){
  f.osso(2).em(0,0,.006,0,0,0,o.cab);
  if(o.elmo){
    f.lofa([[.24,.208,.215],[.27,.232,.241],[.315,.228,.214],[.387,.173,.171],[.435,.071,.062]],9,
      cores([botina],[bronze,.4],[ferro,.38],[aco,.32]));
    for(const s of lados){
      f.em(s*.186,.201,-.005,0,h*s,.074);
      chapa(f,ferro,0,0,0,[[-.122,.086],[.086,.071],[.061,-.041],[.024,-.108],[-.078,-.122]],.049,.14);
      disco(f,ouro,0,-.039,.025,.027,.012,6);f.sai();
    }
  }else{
    f.lofa([[.246,.194,.204],[.273,.207,.213],[.315,.203,.214],[.378,.17,.169],[.411,.099,.092]],9,
      cores([o.gola],[o.lenco],[o.gola],[o.lenco]));
    for(let i=0;i<3;i++){
      const x=.086*(i-1);
      mecha(f,i%2?o.luz:o.pelo,[[x,.36,-.074],[x*1.31-.053,.459,-.087],[x*1.52-.094,.49+.056*Math.cos(i),-.216]],[.089,.069,.003]);
    }
  }
  plumaDeJunco(f,o);
  f.sai();
}
function plumaDeJunco(f,o){
  f.em(-.114,.29,.159,0,-.575,.345);
  for(let i=0;i<3;i++){
    const x=(i-1)*.078;
    mecha(f,[cana,alga,oliva][i],[[0,-.028,.026],[x*.6,.069,.021],[x-.051,.161+i*.048,-.06]],[.02,.042,.002],4);
  }
  disco(f,ouro,0,0,.051,.037);f.sai();
}

function lanca(f,o){
  juncos(f,o);toucado(f,o);
  f.osso(13);haste(f,-.38,1.429,.035);
  f.cor(ferro,.51).lofa([[1.322,.043],[1.419,.066],[1.52,.041]],7);
  f.cor(aco,.4).fio([[1.442,-.024,.024,.048],[1.579,-.112,.112,.098],[1.994,-.002,.002,.009]]);
  for(const s of lados){
    f.cor(ouro,.39).curva([[s*.038,1.415,0],[s*.14,1.482,0],[s*.161,1.68,0]],[.021,.036,.002],5);
    f.em(0,1.614,s*.044,0,s<0?Math.PI:0,0);
    chapa(f,verde,0,0,0,los(.05,.094),.016);
    disco(f,trigo,0,-.011,.012,.021,.014,6);f.sai();
  }
  f.cor(fita).lofa([[1.247,.038],[1.312,.055],[1.333,.043]],7);
  mecha(f,no,[[.023,1.291,0],[.127,1.195,0],[.154,1.022,.094]],[.038,.048,.003]);
}
function besta(f,o){
  juncos(f,o);toucado(f,o);
  f.osso(13).em(.013,.076,0).cor(pinho).caixa(.125,.398,.117,.019).sai();
  f.em(.087,-.027,0,0,0,-.274).cor(botina).caixa(.186,.109,.094,.011).sai();
  f.em(.009,.23,0).cor(ferro).caixa(.132,.099,.217,.019).sai();
  for(const s of lados){
    f.em(.007,.048,s*.056).cor(bronze).caixa(.096,.283,.022,.004).sai();
    f.cor(bronze,.51).curva([[0,.268,s*.036],[0,.208,s*.256],[0,.12,s*.34],[0,.064,s*.446]],[.059,.046,.034,.016],6);
    f.cor(linho).curva([[0,.067,s*.446],[-.074,-.073,s*.009]],.009,4);
    f.em(0,.198,s*.229,-s*.55,h,0);
    chapa(f,verde,0,0,0,los(.12,.086),.063,.17);
    disco(f,ouro,0,0,.036,.031,.014,7);f.sai();
  }
  f.osso(16).cor(linho).lofa([[-.07,.014],[.264,.014]],5);
  f.cor(aco,.4).lofa([[.227,.032],[.259,.039],[.309,.001]],5);
}
function guarda(f,o){
  juncos(f,o);toucado(f,o);
  f.osso(13);haste(f,-.146,.348);
  f.em(0,.233,0,0,h,.047).cor(bronze).caixa(.307,.057,.094,.013).sai();
  f.cor(aco,.52).fio([[.263,-.039,.037,.046],[.412,-.102,.096,.061],[.883,-.161,.039,.055],[1.034,-.195,-.19,.008]]);
  f.osso(14);
  f.cor(botina).curva([[0,-.127,.094],[0,-.097,0],[0,.097,0],[0,.127,.094]],.033,6);
  const contorno=[[-.323,.322],[-.248,.461],[0,.518],[.248,.461],[.323,.322],[.319,-.259],[.168,-.446],[0,-.559],[-.168,-.446],[-.319,-.259]];
  f.em(0,0,.146);
  f.cor(ferro,.44).chapa(contorno,.137,.086);
  f.em(0,0,.079,0,0,0,.937).cor(bronze,.43).chapa(contorno,.046,.049).sai();
  f.em(0,0,.104,0,0,0,.866).cor(alga).chapa(contorno,.026).sai();
  for(let i=-2;i<=2;i++){
    f.em(i*.103,0,.119).cor(i%2?verde:alga).caixa(.095,.854-.091*Math.abs(i),.015,0).sai();
  }
  for(const s of lados){
    f.em(0,s*.275,.129).cor(ferro).caixa(.514,.059,.039,.008).sai();
    for(const z of lados)disco(f,ouro,z*.223,s*.274,.154,.019,.016,6);
  }
  roda(f,0,0,.158,2.767);
  f.sai();
}
posto('t1',{o:.26,a:.311,b:.312,cab:1.233,sobe:.099},
 {w:1.017,cab:1.084,pele:'b87652',pelo:'472338',luz:'93352d',olho:'df7538',corte:'patilhas',queixo:.138,bravo:.225,
  tecido:alga,sombra:verde,manga:agua,lenco:'d54a2b',gola:no,elmo:true,tom:2,longo:.61},
 lanca);
posto('t3',{o:.247,a:.322,b:.324,cab:1.241,sobe:.113},
 {w:.961,cab:1.079,pele:'eb995f',pelo:'99251a',luz:'e47432',olho:'19b3ac',corte:'trancas',riso:.196,bravo:.158,
  tecido:'1e6871',sombra:'173e54',manga:'399480',lenco:'884368',gola:'492244',tom:1,longo:.533},
 besta);
posto('t4',{o:.309,a:.31,b:.333,cab:1.201,sobe:.093},
 {w:1.123,cab:1.13,pele:'935933',pelo:'281735',luz:'764256',olho:'e3b23c',corte:'barbudo',queixo:.152,bravo:.211,nariz:.039,olhar:.023,
  tecido:verde,sombra:'162f45',manga:alga,lenco:'db7329',gola:'8d2726',greva:true,elmo:true,tom:0,longo:.737},
 guarda);

// A criatura das águas paradas foge com o saco de ferramentas e o pino.
// As orelhas têm três nervuras, como uma nadadeira dobrada.
function trasgo(f){
  const pele='1e9996',sombra='16536a',menta='8ce6ad',lima='ffed65';
  f.osso(2).em(0,.079,.027,0,0,0,1.193);
  f.lofa([[-.042,.104,.122,0,.074],[.034,.194,.183,0,.039],[.106,.244,.225],
    [.234,.26,.193],[.323,.219,.189],[.387,.107,.095]],9,{e:2.78,...cores([menta],[pele],[pele],[pele],['137b84'])});
  for(const s of lados){
    f.em(s*.212,.186,-.04,0,s*.396,0);
    const borda=[[0,-.112],[s*.159,-.084],[s*.309,-.013],[s*.412,.24],[s*.204,.148],[0,.125]];
    f.cor(sombra).chapa(borda,.087,.143);
    f.em(0,.017,.044,0,0,0,.869).cor(pele).chapa(borda,.018).sai();
    for(let i=0;i<3;i++){
      const t=s*(.359-i*.056),y=.206-i*.102;
      f.em(0,0,.056+i*.0018).cor(i===0?ouro:i===1?'f69344':'cb5840').chapa([[s*.017,.064-i*.03],[t,y],[t-s*.069,y-.095],[s*.012,-.003-i*.025]],.016).sai();
      mecha(f,menta,[[s*.016,.063-i*.038,.068],[t,y,.074]],[.021,.002],4);
    }
    f.sai();
    f.em(s*.121,.167,.19,0,.309*s,.227*s);
    disco(f,sombra,0,0,.002,.092,.036,8);
    f.em(0,0,.027).cor(lima,.04,.68).lofa([[-.058,.022,.026],[-.031,.056,.049],[.029,.061,.052],[.054,.039,.033]],7).sai();
    disco(f,escuro,-.008*s,.003,.075,.036,.023,7);
    disco(f,linho,-.013*s-.011,.019,.089,.012,.008,6);
    f.em(0,.062,.039,0,0,s*.203).cor(sombra).chapa([[-.1,-.019],[-.077,.023],[.072,.023],[.103,-.018]],.066).sai();
    f.sai();
    f.em(s*.151,.091,.159,.347,.476*s).cor(menta).lofa([[-.019,.047,.028],[.003,.065,.044],[.021,.047,.037]],6).sai();
  }
  f.cor(menta).lofa([[.068,.065,.046,0,.213],[.104,.085,.064,0,.212],[.158,.032,.037,0,.192]],7);
  for(const s of lados)disco(f,sombra,s*.038,.091,.269,.012,.013,5);
  f.em(0,.032,.225,.184,0,-.07);
  chapa(f,escuro,0,0,0,[[-.115,-.013],[-.061,.019],[.057,.024],[.111,-.014],[.022,-.029]],.019);
  for(const s of lados)chapa(f,linho,s*.071,.003,.013,[[-.017,-.016],[.004,.046],[.018,-.017]],.014);
  f.sai();
  for(let i=0;i<4;i++){
    const a=i*.077;
    mecha(f,i%2?'eb8141':'db5541',[[0,.279,.115-a],[0,.445,.032-a],[0,.542-i*.051,-.064-a]],[.058,.046,.003],5);
  }
  f.sai();
  f.osso(1);
  f.lofa([[-.034,.155,.147],[.128,.198,.189],[.29,.183,.161],[.414,.162,.132],[.556,.139,.126]],8,
    cores([sombra],[pele],[pele],[pele]));
  f.em(0,.174,.134).cor(menta).lofa([[-.171,.076,.035],[-.048,.131,.072],[.066,.126,.051],[.14,.081,.025]],7).sai();
  f.lofa([[.293,.193,.183],[.363,.226,.18],[.41,.173,.162]],8,cores([no],[fita]));
  for(const s of lados){
    f.osso(1);mecha(f,pinho,[[s*.131,.149,-.318],[s*.143,.386,-.119],[s*.136,.383,.041],[s*.104,.206,.189],[s*.081,-.002,.146]],[.053,.046,.041,.033,.036]);
    const i=s<0?7:10,b=s<0?3:5;
    f.osso(i).lofa([[-.465,.063],[-.367,.092],[-.218,.11],[-.087,.13],[.021,.098]],7,
      cores([pele],[pele],[sombra],[verde]));
    f.osso(i+1).lofa([[-.436,.075],[-.28,.071],[-.216,.088],[-.098,.094],[.046,.073]],7,
      cores([sombra],[bronze],[pele],[pele]));
    f.osso(i+2).cor(pele).lofa([[-.085,.098,.157,0,.055],[-.049,.114,.168,0,.067],[.051,.067,.075]],8,{e:4});
    for(let n=-1;n<=1;n++)mecha(f,menta,[[n*.061,-.039,.101],[n*.082,-.051,.212],[n*.101,-.071,.273-.032*Math.abs(n)]],[.046,.042,.011],5);
    f.osso(b).lofa([[-.348,.066],[-.226,.078],[-.076,.089],[.034,.076]],7,cores([pele],[pele],[pele]));
    f.osso(b+1).lofa([[-.348,.075],[-.218,.081],[-.194,.089],[-.059,.094],[.038,.064]],7,
      cores([sombra],[bronze],[pele],[pele]));
    f.em(0,-.349,0).cor(pele).lofa([[-.079,.056],[-.04,.1],[.047,.093],[.084,.061]],7).sai();
    for(let r=0;r<3;r++)mecha(f,menta,[[-.044*s,-.391+r*.043,.051],[.012*s,-.395+r*.043,.1],[.068*s,-.393+r*.041,.067]],[.026,.021,.011]);
  }
  f.osso(0).lofa([[-.15,.194,.164],[-.083,.196,.16],[.017,.178,.166],[.101,.174,.15]],8,
    cores([pinho],[botina],[bronze]));
  roda(f,0,.047,.162,.86);
  f.osso(15).em(0,-.123,-.332,-.369,0,.089);
  f.lofa([[-.547,.198,.154],[-.419,.306,.239],[-.187,.354,.274],[.096,.324,.249],
     [.261,.224,.154],[.329,.234,.178],[.411,.287,.171]],10,
     cores([botina],[pinho],['bb6935'],['aa532e'],[trigo],[pinho]));
  for(const s of lados){
    mecha(f,trigo,[[0,-.429,-.195],[s*.226,-.281,-.234],[s*.327,-.111,-.109],[s*.261,.121,.141],[s*.137,.161,.221]],[.029,.032,.026,.038,.034],5);
  }
  // Ferramentas roubadas presas na boca do saco.
  for(const s of lados){
    f.em(s*.121,.213,-.042,-.525,.283*s,-.507*s);
    haste(f,0,.523,.043);
    if(s===1)f.em(0,.536,0).cor(ferro,.53).caixa(.384,.141,.148,.024).sai();
    else tenaz(f,.546,1.29);
    f.sai();
  }
  f.em(.012,.301,.027,-.119,0,.132);haste(f,-.023,.537,.065);
  roda(f,0,.587,.038,1.931);f.sai().sai();
  for(const b of [13,14]){
    f.osso(b);haste(f,-.104,.322,.035);
    if(b===13)tenaz(f,.356,.89);
    else f.em(0,.352,0).cor(aco,.49).caixa(.271,.107,.115,.016).sai();
  }
}
function tenaz(f,y,k){
  f.em(0,y,0,0,0,0,k);
  f.cor(aco,.43).lofa([[-.103,.033],[-.044,.117,.052],[.035,.118,.066]],7);
  for(const s of lados)mecha(f,fio,[[s*.071,-.018,0],[s*.114,.066,0],[s*.113,.174,0]],[.064,.05,.028]);
  f.sai();
}
posto('o1',{esc:.793,o:.232,a:.299,b:.307,cab:1.427,sobe:.119},{humano:false},trasgo);
function eclusa(f,o){
  juncos(f,o);
  f.osso(2).em(0,0,0,0,0,0,o.cab);
  f.cor(o.lenco).lofa([[.249,.207,.206],[.309,.219,.201],[.365,.168,.174],[.403,.116,.117]],9);
  f.cor(o.gola).lofa([[.253,.213,.212],[.279,.217,.213]],9);
  for(let i=0;i<5;i++){
    const x=(i-2)*.064;
    mecha(f,i%2?o.pelo:o.luz,[[x,.358,.059],[x-.017,.489,.047],[x+.137,.549+Math.cos(i)*.052,-.074],[x+.219,.399-i*.022,-.173]],[.072,.079,.057,.003]);
  }
  f.em(.073,.174,.166,0,.097,.139);
  disco(f,escuro,0,0,.025,.069,.033);
  disco(f,bronze,0,0,.042,.028,.009);
  f.cor(botina).curva([[-.121,.088,-.039],[0,.023,.034],[.116,-.006,-.052]],.018,5);
  f.sai().sai();
  for(const i of [8,11]){
    f.osso(i).lofa([[-.404,.078,.089],[-.221,.091,.118],[-.087,.116,.138],[.044,.117,.127],[.081,.128,.147]],8,
       cores([botina],[pinho],[botina],[bronze,.42]));
  }
  f.osso(13);
  haste(f,-.114,.776,.04);
  // Gancho curvado da eclusa com ponta de aço e contra-fio interno.
  mecha(f,aco,[[0,.668,0],[-.042,.888,0],[.018,1.058,0],[.196,1.111,0],[.316,1.012,0],[.302,.881,0],[.212,.768,0]],[.046,.082,.091,.079,.068,.048,.004],7);
  f.em(0,.729,0).cor(bronze).caixa(.17,.072,.145,.014).sai();
  disco(f,ouro,0,.729,.079,.023);
  f.osso(14);haste(f,-.116,.154,.032);
  f.cor(aco,.44).fio([[.134,-.024,.022,.039],[.19,-.071,.05,.05],[.429,-.084,-.068,.007]]);
}
posto('o2',{o:.286,a:.328,b:.315,cab:1.321,sobe:.10},
 {w:1.061,cab:1.145,pele:'c7784c',pelo:'bfb4b1',luz:'f5dfbb',olho:'4fdcd4',corte:'franja',riso:.156,bravo:.192,queixo:.151,par:true,
  tecido:'225572',sombra:'17243c',manga:'479e99',lenco:'a72934',gola:'641530',tom:3,longo:.747},
 eclusa);
function cerca(f,o){
  // Uma raspa de cerca vira ombreira. As ripas quebradas ficam inclinadas
  // para trás. O ferro que ligava as tábuas agora trava o conjunto.
  for(const b of [3,5]){
    const d=b===3?-1:1;
    f.osso(b).em(0,0,0,0,0,0,b===3?1.18:.82);
    f.lofa([[-.215,.158,.174],[-.179,.173,.19],[.036,.186,.177],[.099,.113,.129]],8,
       cores([bronze,.37],[ferro,.42],[botina]));
    for(let i=-1;i<=1;i++){
      f.em(d*.172,.006,i*.134,0,0,-d*.216);
      f.em(0,0,0,0,h,0);
      const y=.229-.06*Math.abs(i)+.028*i;
      f.cor(i===0?'c06a32':'99522c').chapa([[-.064,-.196],[.065,-.189],[.063,y-.044],[.01,y+.042],[-.061,y]],.083,.114);
      f.sai().sai();
    }
    for(const y of [-.112,.034]){
      f.em(d*(.228+y*.221),y,0,0,0,-d*.216);
      f.cor(ferro,.42).caixa(.046,.067,.449,.009);
      for(const i of [-1,0,1]){
        f.em(d*.031,0,i*.131,0,h,0);
        disco(f,ouro,0,0,0,.019,.024,5);f.sai();
      }
      f.sai();
    }
    f.sai();
  }
  f.osso(2).em(0,0,0,0,0,0,o.cab);
  f.lofa([[.253,.219,.219],[.286,.241,.246],[.397,.199,.2],[.466,.095,.102]],9,
     cores([bronze,.33],[ferro,.48],[aco,.41]));
  f.em(0,.366,.188,.33,0,0);
  f.cor(bronze).caixa(.124,.232,.059,.012);disco(f,ouro,0,-.035,.037,.033);f.sai().sai();
  f.osso(13);haste(f,-.191,.782,.047);
  f.em(0,.801,0,0,0,-h);
  f.lofa([[-.221,.12,.131],[-.197,.151,.17],[-.129,.153,.169],[.139,.155,.169],
    [.215,.153,.17],[.246,.126,.139]],8,{e:4,...cores([aco,.42],[ferro,.5],[pinho],[ferro,.51],[aco,.42])});
  disco(f,bronze,0,0,.164,.047,.021);f.sai();
}
posto('o3',{o:.378,a:.324,b:.326,cab:1.417,sobe:.121},
 {w:1.293,cab:1.282,pele:'d9955c',pelo:'73212c',luz:'c35032',olho:'d9964d',corte:'barbudo',queixo:.153,bravo:.21,nariz:.043,
  tecido:'be572a',manga:'7d4130',sombra:'673032',gola:no,lenco:'e9722f',greva:true},cerca);
function oficial(P,e,j,C){
  const {est,g,t}=e,arma=est==='carrega',bate=est==='bate',volta=est==='recupera',
        inclina=est==='cai'||est==='quebrado',golpe=arma||bate||volta;
  const alvo=arma?u(t/.191):bate?1:volta?1-u((t-g.rec*.44)/.21):0;
  const vai=bate?u(t/.081):volta?1-u((t-g.rec*.38)/.218):0;
  const trasgo=j==='o1',vigia=j==='o2',cerca=j==='o3',lider=j==='chefe';
  P[LW]=0;P[QY]=Math.max(P[QY],-.224);P[HP]-=.08;
  for(const s of lados){
    const h=s<0?GR:GL,d=s<0?DR:DL;
    const alto=u((P[h+1]-C[1]+.199)/.419);
    P[h]+=s*(.116+alto*(vigia?.428:.347));
    P[h+2]+=.121*alvo+.225*vai;
    P[d]+=.41*s*alto;
    P[d+1]=Math.max(-.49,P[d+1]);
    if(inclina){
      P[h]=s*.553;P[h+1]=.78;P[h+2]=.363;
      P[d]=s*.382;P[d+1]=-.247;P[d+2]=.896;
    }
  }
  if(trasgo){
    P[GL]+=.087;
    P[DL]=Math.max(-.332,P[DL]+.306);P[DR]-=.172;
    if(golpe&&g.id==='fitas'){
      const a=arma?u(t/.254):bate?1-u(t/.106):0;
      for(const s of lados){
        const h=s<0?GR:GL,d=s<0?DR:DL;
        P[h]=s*(.352+.333*a+.03*vai);
        P[h+1]=1.153+.293*a+.125*vai;
        P[h+2]=.34-.292*a+.399*vai;
        P[d]=s*(.273+.519*a);
        P[d+1]=.541*a-.178*vai;P[d+2]=.924-1.339*a+.411*vai;
      }
    }else if(golpe&&g.id!=='danca'){
      const esq=g.id==='leque2';
      const h=esq?GR:GL,d=esq?DR:DL,s=esq?-1:1;
      P[h]+=s*.174*alvo;P[d]+=s*.407*alvo;P[h+2]-=.141*alvo;
      const i=esq?GL:GR,n=esq?DL:DR;
      P[i+2]+=.293*alvo+.17*vai;
      P[n+2]+=1.291*vai;
    }else if(golpe){
      for(const s of lados){
        const i=s<0?GR:GL,d=s<0?DR:DL;
        P[i]+=s*.207*alvo;P[d]+=s*.413*alvo;
      }
    }
  }
  if(vigia){
    P[GL]+=.16*alvo;P[GL+2]-=.352*alvo;P[DL]+=.219;
    P[GR+1]=Math.max(.973,P[GR+1]);
    P[DR+1]=Math.max(-.37*Math.hypot(P[DR],P[DR+2]),P[DR+1]);
    P[GR]-=.117+.317*alvo;
    P[GR+2]+=.207;
    if(golpe&&g.id==='meia2'){
      const v=arma?u(t/.063):bate?1-u(t/.119):0;
      P[GR]=-.478+.176*v;P[GR+2]=.566+.14*v;
      P[DR]+=.517*v;P[DR+2]+=.928*v;
    }
    if(golpe&&g.id==='bote'){
      const carga=arma?u(t/.263):bate?1:1-u(t/.365);
      const avanco=arma?0:bate?u(t/.071):1;
      P[GR]+=(-.553+.417*avanco-P[GR])*carga;
      P[GR+1]+=(1.438-.262*avanco-P[GR+1])*carga;
      P[GR+2]+=(.059+.722*avanco-P[GR+2])*carga;
      P[DR]+=(-.176+.25*avanco-P[DR])*carga;
      P[DR+1]+=(.282-.278*avanco-P[DR+1])*carga;
      P[DR+2]+=(1-P[DR+2])*carga;
    }
  }
  if(cerca||lider){
    P[GL]=.465+.27*alvo;P[GL+1]=1.014-.078*alvo;P[GL+2]=.236-.216*alvo;
    P[GR]-=.137*alvo+.064;P[GR+2]+=.141*alvo+(volta?.22*u(t/.238):0);
    P[DR+2]+=1.06*vai;P[DR]=Math.min(P[DR],.457);
    P[DR+1]=Math.max(-.436*Math.hypot(P[DR],P[DR+2]),P[DR+1]);
    if(cerca){
      P[QY]=Math.max(P[QY],-.122);
      const guarda=arma?1-u(t/.197):bate?0:volta?u((t-g.rec*.44)/.25):1;
      if(!inclina){
        P[GR]+=(-.638-P[GR])*guarda;
        P[GR+2]+=(.436-P[GR+2])*guarda;
        P[DR]+=(-.543-P[DR])*guarda;
        P[DR+1]+=(.898-P[DR+1])*guarda;
        P[DR+2]+=(.228-P[DR+2])*guarda;
      }
      if(golpe&&g.id==='pancada'){
        P[GR]+=.328*vai;P[DR]+=.208*vai;
      }
      if(volta){
        const abraco=u((t-.263)/.067)*(1-u((t-.497)/.152));
        P[DR+2]+=1.235*abraco;P[GR+2]+=.226*abraco;
      }
    }
    if(lider){
      // Mostra a chave de perfil na guarda e vira o pente para o golpe.
      const a=arma?u(t/.195):bate?1:volta?1-u((t-g.rec*.38)/.278):0;
      const erguida=est==='entra'||est==='fase'?u(t/.391):0;
      const pega=1-a;
      P[GR]+=(-.685-P[GR])*pega;
      P[GR+1]+=((inclina?.782:1.013+.484*erguida)-P[GR+1])*pega;
      P[GR+2]+=(.35-P[GR+2])*pega;
      P[DR]+=(-.472-.39*erguida-P[DR])*pega;
      P[DR+1]+=(.974-.27*erguida-P[DR+1])*pega;
      P[DR+2]+=(.153-P[DR+2])*pega;
      P[ER]+=(.941-P[ER])*pega;P[ER+1]+=(.262-P[ER+1])*pega;
      P[ER+2]+=(.184-P[ER+2])*pega;
      P[GR]-=.163*a;P[DR]-=.286*a;
      if(volta)P[DR+2]+=.635*u((t-.315)/.055)*(1-u((t-.492)/.112));
      const golpeFrente=g?.id!=='varrida';
      P[GR+2]+=.216*a;
      if(golpeFrente){
        P[GR]+=.29*vai;P[DR]+=.327*vai;
        P[DR+2]+=.475*vai;
      }
    }
    if(cerca&&golpe&&g.id==='atropela'){
      P[CT]+=.281*alvo;
      P[GR]-=.169*alvo;P[GR+1]-=.144*alvo;
      P[GR+2]-=.23*alvo;P[DR]-=.328*alvo;
    }
  }
}


// Chave da comporta. O ferro forma um crescente aberto. O pente em degraus
// na haste encaixa na trava, com um aro de sustentação sob a mão.
function chave(f){
  f.osso(13);
  f.lofa([[-.203,.058],[-.174,.069],[-.122,.052],[.137,.049],[.184,.078],[.226,.071],
    [.293,.057],[.738,.054],[.863,.078],[.932,.107]],9,
    cores([ferro,.5],[bronze,.47],[botina],[bronze,.47],[ouro,.42],[ferro,.49],[aco,.56],[ferro,.5],[bronze,.5]));
  const segmentos=14;
  const curva=(a,r,z)=>[r*Math.cos(a),1.174+r*Math.sin(a),z];
  for(let i=0;i<segmentos;i++){
    const ang=j=>-.992+(-Math.PI*2+1.984)*j/segmentos;
    const anel=j=>{
      const a=ang(j),v=Math.sin(Math.PI*j/segmentos),b=.343+.028*v,c=.332-.174*v;
      return [curva(a,b,.021),curva(a,b-.004-v*.039,.078),curva(a,c,.063),curva(a,c,-.063),
        curva(a,b-.004-v*.039,-.078),curva(a,b,-.021)];
    };
    const tons=[[fio,.41,.15],[ferro,.51],[ouro,.49,.29],[ferro,.51],[fio,.41,.15],[aco,.51]];
    f.pele([anel(i),anel(i+1)],{t0:i===0?1:0,t1:i===segmentos-1?1:0,cores:(j,k)=>tons[k]});
  }
  for(const s of lados){
    f.em(-.024,.838,s*.071,0,s>0?0:Math.PI,0);
    roda(f,0,0,0,1.16);
    f.sai();
  }
  for(let i=0;i<3;i++){
    const w=[.229,.153,.268][i];
    f.em(w*.487,.412+.119*i,0);
    f.cor(ferro,.5).caixa(w,.091,.103,.019);
    f.em(w*.5-.025,0,0).cor(bronze,.48).caixa(.057,.107,.117,.011).sai().sai();
  }
  const argola=Array.from({length:11},(_,i)=>Array.from({length:6},(_,k)=>{
    const a=i*Math.PI/5,b=k*Math.PI/3,r=.094+.027*Math.sin(b);
    return [r*Math.sin(a),-.269+r*Math.cos(a),.027*Math.cos(b)];
  }));
  f.cor(bronze,.49).pele(argola,{t0:0,t1:0});
}
function lider(f,o){
  chave(f);
  f.osso(15);
  const pontos=[[-1,.055],[-.72,-.058],[-.44,.068],[-.206,-.137],[.087,-.059],[.283,.046],[.542,-.109],[.783,.073],[1,.169]];
  // As costuras em contraforte separam as tiras de duas fardas reaproveitadas.
  const paineis=pontos.map(([x,y],i)=>{
    const z=i%2?.044:-.034;
    return [[x*.241,.163,.094],[x*.346,-.036,-.108+z],[x*.411,-.51,-.256+z],[x*.521,-.852+y,-.381+z],[x*.548,-.891+y,-.402+z],[x*.58,-.994+y,-.474+z]];
  });
  for(let i=0;i<paineis.length-1;i++){
    const a=paineis[i],b=paineis[i+1],tons=[['863027','ab532a','c97439',ouro,no],[no,'903522','ac5325',bronze,'5e1730']][i%2];
    for(let n=0;n<5;n++){
      f.cor(tons[n]).quad(a[n],b[n],b[n+1],a[n+1]);
      const dentro=p=>[p[0],p[1],p[2]+.009];
      f.cor(no).quad(dentro(a[n+1]),dentro(b[n+1]),dentro(b[n]),dentro(a[n]));
    }
    if(!(i%2))mecha(f,'edae58',a.slice(1,5),[.012,.014,.012,.01],4);
  }
  for(const s of lados){
    f.osso(s<0?3:5).em(0,.015,0,0,0,0,1.12);
    f.lofa([[-.092,.185,.181],[-.066,.195,.189],[.028,.182,.174],[.117,.109,.114]],8,
       {e:3,...cores([bronze,.5],[ferro,.52],[pinho])});
    disco(f,ouro,.013*s,-.024,.18,.042,.021);f.sai();
  }
  f.osso(1).em(.107,.363,.211,0,.223,.061);
  roda(f,0,0,0,1.196);f.sai();
  f.osso(2).em(.181,.453,.159,0,.615,-.247,o.cab);
  for(let i=0;i<3;i++){
    const x=i*.061;
    mecha(f,i===1?ouro:linho,[[.043,.038,.041],[.073+x,.181,-.01],[.064+x*1.436,.345-i*.027,-.097]],[.016,.049,.003],5);
  }
  f.sai();
}
posto('chefe',{esc:1.568,o:.373,a:.364,b:.358,cab:1.406,sobe:.174},
 {w:1.242,cab:1.135,pele:'b8643f',pelo:'473146',luz:'e5cfaf',olho:'59dfcb',corte:'barbudo',queixo:.164,bravo:.251,nariz:.043,olhar:.026,par:true,
  tecido:'963623',sombra:'4f2228',manga:'dc8932',calca:'242139',lenco:'e03321',gola:'9d162a',greva:true,largo:true,aba:.436,topo:.254,copa:-.028,inclina:.057,feltro:'431f2a',tope:'79392e',banda:fita},
 lider);

})(window.BT);
