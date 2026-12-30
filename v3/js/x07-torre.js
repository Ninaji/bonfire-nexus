// Hora Velada • proposta visual de Velmourn. Só troca os modelos de X07.
// A lâmina vive em +Y da arma, o fio em +X. A frente do corpo é +Z.
(function(BT){
'use strict';
const {Forma,TIPOS,POSE}=BT, H=Math.PI/2;
const {FR,FL,GR,GL,EL,DL,LW,LO,QY}=POSE;
const ferro=['39445f',.54],sombra=['222337',.25],prata=['9aaec6',.72],ouro=['d39a57',.7], 
  osso=['ead5aa'],pele=['978682'],piche=['171325'],cera=['ad2846'],brasa=['ff4660',0,1.35],fio=['def0ff',.58,.23];
const anel=(F,c,y,h,r,w=r,n=7)=>F.cor(...c).lofa([[y,r,w],[y+h,r,w]],n,{e:2.55});
const chapa=(F,c,x,y,z,p,d=.012,b=0)=>F.em(x,y,z).cor(...c).chapa(p,d,b).sai();
const losango=(x,y)=>[[0,y],[x,0],[0,-y],[-x,0]];
const corPor=(...cores)=>({e:2.6,cores:j=>cores[j]});
const braco=s=>s<0?3:5,perna=s=>s<0?7:10;
// O lacre quebrado aparece como uma fenda em cruz no metal. Só o chefe leva o selo inteiro.
function marca(F,x,y,z,k){
  F.em(x,y,z,0,0,0,k);
  chapa(F,piche,0,0,0,losango(.093,.132),.034,.18);
  chapa(F,cera,0,0,.019,losango(.072,.103));
  chapa(F,brasa,0,-.002,.027,[[0,.1],[.017,.018],[.053,.009],[.015,-.005],[0,-.095],[-.014,-.007],[-.054,.012],[-.015,.021]],.008);
  F.sai();
}
// A borda dianteira sobe no bico. O giro da bota muda o apoio para a ponta.
function bota(F,m,s,c,w=1){
  const p=m.p;
  F.osso(perna(s)+2).em(0,0,0,0,0,0,[w,1,1]);
  F.lofa([[-p,.082,.134,0,.045],[-p+.028,.089,.151,0,.051],[-.013,.083,.142,0,.052],[.042,.072,.076]],8,corPor(piche,c,c));
  F.cor(...sombra).manto([[.015,.079,.135,0,.04],[-.044,.09,.169,0,.041]],-1.24,1.24,4,{e:3});
  F.sai();
}
function punho(F,m,s,c,larg=1){
  F.osso(braco(s)+1).em(0,-m.a-.05,0,0,0,0,larg);
  F.cor(...c).lofa([[-.071,.048,.047],[-.035,.07,.062],[.048,.063,.058],[.081,.05]],6,{e:3});
  F.em(-.042*s,.01,.042,0,0,s*.47).lofa([[-.044,.018],[.023,.027],[.038,.018]],5).sai().sai();
}
function morto(F,m,posto){
  const arco=posto===3,muro=posto===4,lar=muro?1.1:arco?.92:1, pano=[arco?'73334f':muro?'492e53':'8e2c44'];
  // Pernas com joelho de marfim, caneleiras de metal e as chapas de quadril rasgadas.
  F.dois(s=>{
    F.osso(perna(s)).lofa([[-m.c-.038,.062],[-m.c+.056,.08,.085],[-.164,.102*lar,.12],[-.09,.134*lar,.142],[.065,.106,.126]],7,corPor(pele,sombra,pano,pano));
    F.osso(perna(s)+1).lofa([[-m.n-.01,.064],[-m.n*.71,.076],[-.124,.083,.091],[-.091,.099,.094],[-.047,.095,.093],[.059,.061]],7,corPor(sombra,ferro,prata,ferro,pele));
    chapa(F,ferro,0,-.046,.088,[[0,.101],[.082,.036],[.063,-.045],[0,-.107],[-.064,-.043],[-.081,.035]],.05,.31);
    bota(F,m,s,sombra,lar);
    F.osso(braco(s)).lofa([[-m.b-.032,.058],[-m.b+.071,.062],[-.122,.089],[.04,.095],[.083,.055]],6,corPor(pele,sombra,pano,pano));
    if(!arco||s===1){
      const w=muro?1.14:arco?.84:1;
      F.em(0,.005,0,0,0,0,w).lofa([[-.15,.115,.122],[-.118,.139,.14],[-.086,.133,.138],[-.021,.159,.161],[.071,.133,.129],[.111,.082,.08]],7,corPor(sombra,ferro,ouro,ferro,prata)).sai();
    }
    F.osso(braco(s)+1).lofa([[-m.a-.032,.049],[-.222,.066],[-.198,.076],[-.075,.089],[-.051,.083],[-.032,.066],[.035,.06]],7,corPor(pele,ouro,ferro,prata,sombra,pele));
    punho(F,m,s,osso,.94);
  });
  F.osso(0).lofa([[-.142,.14,.11],[-.05,.198,.144],[.036,.192,.146],[.109,.186,.145],[.135,.15,.128]],8,corPor(sombra,pano,piche,ouro));
  chapa(F,ouro,0,.062,.145,losango(.069,.056),.031,.24);
  F.osso(1).em(0,0,0,0,0,0,[lar,1,1]);
  F.lofa([[-.034,.161,.129],[.042,.174,.146],[.124,.19,.16],[.17,.199,.164],[.251,.235,.197],[.375,.24,.168],[.42,.191,.145],[.5,.09,.094]],9,corPor(sombra,ferro,sombra,ferro,ferro,prata,piche));
  F.dois(s=>{
    chapa(F,prata,0,0,.179,[[.018*s,.254],[.197*s,.342],[.174*s,.294],[.04*s,.205]],.026,.18);
  });
  marca(F,0,.266,.198,.87);
  F.lofa([[.347,.19,.171],[.38,.244,.199],[.431,.215,.192],[.46,.153,.151],[.503,.133,.114]],9,corPor(pano,pano,cera,pano));
  F.sai();
  // Rosto de marfim, com órbitas cavadas sob a viseira.
  F.osso(2).em(0,.017,.016);
  F.lofa([[-.036,.079,.078,0,.066],[.012,.119,.101,0,.073],[.083,.133,.129,0,.048],[.127,.167,.156,0,.019],[.224,.171,.164],[.285,.126,.131]],9,corPor(pele,osso,osso,osso,pele));
  chapa(F,piche,0,.041,.175,[[-.1,-.007],[-.091,.015],[-.028,.018],[.088,.015],[.099,-.004],[.017,-.021]],.021);
  for(let i=-2;i<=2;i++)chapa(F,osso,.032*i,.055,.19,[[.014,.012],[.013,-.008],[0,-.019],[-.014,-.01],[-.015,.012]],.012);
  chapa(F,piche,0,.09,.183,[[0,.026],[.027,-.013],[0,-.009],[-.028,-.015]]);
  F.dois(s=>{
    F.em(s*.08,.149,.158,-.06,s*.36);
    chapa(F,piche,0,0,.006,[[-.068*s,.021],[-.055*s,-.022],[-.004*s,-.046],[.053*s,-.028],[.07*s,.047],[-.03*s,.044]],.045,.19);
    chapa(F,brasa,-s*.004,-.002,.034,[[-.04*s,.002],[-.004*s,-.024],[.027*s,-.012],[.04*s,.019]],.009);
    chapa(F,['ffdd91',0,2],-s*.004,-.003,.042,losango(.013,.022),.009);
    F.sai();
  });
  // Ameias irregulares sobre a testeira, com uma dobra marcada à esquerda.
  F.em(0,0,-.009,-.045,0,muro?.055:-.07);
  F.lofa([[.179,.182,.195],[.192,.226,.232],[.216,.223,.228],[.243,.193,.196],[.343,.181,.178],[.372,.122,.134]],10,corPor(sombra,ouro,prata,ferro,sombra));
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.09,alto=.395+(i===5?-.047:i===0?.034:0);
    F.em(Math.sin(a)*.162,.301,Math.cos(a)*.163,i===5?-.32:.12,a,i===1?-.19:0)
      .lofa([[-.038,.065,.029],[alto-.326,.067,.032],[alto-.301,.063,.029]],5,corPor(ferro,prata)).sai();
  }
  F.dois(s=>{
    F.em(s*.166,.116,.03,.18,s*1.1,s*-.17);
    chapa(F,ferro,0,0,0,[[-.1*s,.101],[.103*s,.1],[.129*s,-.062],[.04*s,-.136],[-.063*s,-.085]],.042,.28);
    chapa(F,ouro,0,.043,.024,losango(.027,.029));
    F.sai();
  });
  if(muro)chapa(F,prata,0,.201,.221,[[0,.065],[.038,.016],[.021,-.04],[0,-.081],[-.018,-.041],[-.034,.015]],.028,.3);
  F.sai().sai();
  if(arco)arcoTorre(F);
  else if(muro)escudoTorre(F);
  else lancaTorre(F);
}
function lancaTorre(F){
  F.osso(13).lofa([[-.867,.015],[-.789,.039],[-.71,.032],[1.48,.027],[1.552,.053],[1.65,.044],[1.719,.057]],6,corPor(prata,ouro,['512d36'],ouro,cera,ouro));
  F.cor(...fio).fio([[1.68,-.06,.064,.072],[1.76,-.12,.12,.064],[1.838,-.084,.086,.055],[2.32,-.001,.002,.005]]);
  F.cor(...brasa).fio([[1.716,-.024,.025,.081],[1.794,-.056,.055,.079],[2.029,-.002,.003,.028]]);
  F.dois(s=>F.cor(...panoLanca).curva([[0,1.55,0],[s*.097,1.494,-.024],[s*.126,1.385,-.038],[s*.166,1.295,-.08]],[.034,.042,.022,.001],4));
}
const panoLanca=['ae324d'];
function arcoTorre(F){
  F.osso(1).em(-.075,.251,-.169,-.225,0,.64);
  F.lofa([[-.31,.049],[-.276,.092],[.17,.098],[.202,.107],[.248,.101]],7,corPor(ouro,['52303a'],ouro,piche));
  for(let i=-1;i<=1;i++){
    F.em(i*.043,.238,i===0?.027:-.032,0,0,-i*.124);
    const y=.212+(.057*i);
    anel(F,osso,0,y,.009,.009,4);
    chapa(F,cera,0,y-.035,0,[[0,-.077],[-.031,-.031],[-.024,.057],[0,.04],[.028,.061],[.031,-.02]],.017);
    F.sai();
  }
  F.sai();
  F.osso(14);
  anel(F,piche,-.142,.284,.035);
  F.dois(s=>{
    const pts=[[0,.115*s,0],[0,.23*s,.068],[0,.435*s,.066],[0,.598*s,-.027],[0,.751*s,-.222],[0,.854*s,-.199]];
    F.cor(...ouro).curva(pts,[.04,.061,.055,.041,.026,.006],6);
    F.cor(...cera).curva(pts.slice(1,4),[.064,.057,.046],6);
    anel(F,prata,.119*s-.029,.058,.054);
    F.osso(s<0?16:17).cor(...osso).lofa([[0,.006],[1,.006]],4);
    F.osso(14);
  });
  // Flecha de preparo. A partir da soltura só existe o projétil da batalha.
  F.osso(13).lofa([[-.046,.021],[.081,.013],[.89,.014],[.898,.04],[1.033,.001]],5,corPor(cera,osso,prata,fio));
}
function escudoTorre(F){
  F.osso(14);
  anel(F,piche,-.176,.352,.033);
  F.dois(s=>F.cor(...ouro).curva([[0,s*.121,0],[0,s*.14,.114]],.026,5));
  const p=[[-.419,.368],[-.337,.474],[-.13,.47],[0,.536],[.131,.464],[.334,.474],[.419,.366],[.37,-.349],[.272,-.55],[0,-.708],[-.273,-.55],[-.372,-.35]];
  chapa(F,prata,0,0,.137,p,.093,.07);
  chapa(F,ferro,0,0,.192,p.map(([x,y])=>[x*.896,y*.88]),.04,.13);
  F.dois(s=>{
    chapa(F,sombra,0,0,.219,[[.041*s,.26],[.303*s,.383],[.28*s,-.274],[.125*s,-.428]],.03,.19);
    chapa(F,ouro,0,0,.243,[[.032*s,.06],[.353*s,.222],[.319*s,.127],[.073*s,-.051]],.022);
    for(const y of [.339,-.31])chapa(F,ouro,s*.318,y,.237,losango(.026,.028),.03,.2);
  });
  marca(F,0,.025,.28,2.01);
  F.osso(13);
  anel(F,piche,-.157,.272,.032);
  anel(F,ouro,-.18,.057,.045);
  chapa(F,ouro,0,.083,0,[[-.178,.052],[-.129,-.016],[0,-.047],[.143,-.009],[.169,.05],[.012,.063]],.06,.22);
  F.cor(...fio).fio([[.123,-.067,.067,.044],[.255,-.086,.087,.06],[1.041,-.064,.054,.038],[1.335,-.001,.002,.002]]);
  F.cor(...brasa).fio([[.128,-.023,.024,.075],[.223,-.046,.048,.069],[.678,-.001,.002,.056]]);
}
// Liga um extremo do arco à corda na mão. Usa os dois ossos livres da mesma instância.
function segmento(D,o,b,ax,ay,az,bx,by,bz,s){
  const x=bx-ax,y=by-ay,z=bz-az,r=s/(Math.hypot(x,y)||1),xx=y*r,xy=-x*r,k=1/(Math.hypot(x,y,z)||1);
  const i=o+b*12;
  D[i]=xx;D[i+1]=x;D[i+2]=xy*z*k;D[i+3]=ax;
  D[i+4]=xy;D[i+5]=y;D[i+6]=-xx*z*k;D[i+7]=ay;
  D[i+8]=0;D[i+9]=z;D[i+10]=(xx*y-xy*x)*k;D[i+11]=az;
}
function corda(D,o,e,esc){
  const a=o+156,b=o+168,puxada=e.est==='carrega',r=puxada?Math.min(1,e.t*10):e.est==='recupera'?Math.max(0,1-e.t*28):0;
  const arco=(k,u)=>D[b+k+3]+D[b+k+1]*u-.222*D[b+k+2];
  const meio=k=>(1-r)*arco(k,0)+r*D[a+k+3];
  const x=meio(0),y=meio(4),z=meio(8);
  for(const s of [-1,1])segmento(D,o,s<0?16:17,x,y,z,arco(0,s*.751),arco(4,s*.751),arco(8,s*.751),esc);
  if(!puxada||e.t<.101){D.fill(0,a,a+12);return}
  const dx=D[b+3]+.046*D[b+1]-x,dy=D[b+7]+.046*D[b+5]-y,dz=D[b+11]+.046*D[b+9]-z;
  const w=esc/(Math.hypot(dx,dy,dz)||1);
  segmento(D,o,13,x,y,z,x+dx*w,y+dy*w,z+dz*w,esc);
}
// Abertura sem sal. Moldura de pedra, duas sombras no vão e olhos de lamparina.
const breu=['0c091b'],seda=['35214f'],dobra=['542f78'],orla=['946fc2'],vulto=['201635'],
  lume=['ff9a30',0,1.75],pavio=['fff1ad',0,2.18],eter=['ac78ff',0,1.19],peltre=['675c8c',.55];
function vao(F,k,pequeno,grande){
  const frente=[[0,.42],[.127,.383],[.198,.303],[.219,.224],[.218,-.011],[.138,-.063],[-.144,-.064],[-.221,-.017],[-.217,.217],[-.197,.304],[-.131,.383]];
  const aro=(r,z,des=0)=>frente.map(([x,y])=>[x*r+des,.163+(y-.163)*r,z]);
  F.osso(2).em(0,0,0,-.03,0,pequeno?-.098:0,k);
  // O fundo é recuado. A luz da fresta acompanha toda a volta do batente.
  const R=[aro(.73,.113),aro(.763,.202),aro(.81,.21),aro(.874,.199),aro(.965,.23),aro(1.045,.186),
    aro(1.129,-.024),aro(.889,-.173),aro(.56,-.239,-.03)];
  F.pele(R,{cores:(j,i)=>[breu,eter,vulto,grande?peltre:dobra,grande?prata:orla,i%3?dobra:seda,seda,vulto][j]});
  F.dois(s=>{
    F.em(s*.074,.176,.124,0,s*.09,0);
    chapa(F,lume,0,0,0,[[-.06*s,.009],[-.015*s,-.034],[.026*s,-.031],[.054*s,.013],[.062*s,.044]],.025,.14);
    chapa(F,pavio,0,.002,.016,losango(.018,.036),.008);
    chapa(F,seda,s*.042,-.072,.005,[[0,.041],[.021*s,.02],[.009*s,-.066],[-.004*s,-.01]]);
    F.sai();
    // As duas goteiras conservam o prumo da porta quando a cabeça vira.
    F.em(.195*s,.094,.218);
    F.lofa([[-.194,.003],[-.096,.035,.027],[-.04,.022,.025],[.073,.026,.024],[.099,.047,.031],[.134,.039,.031]],5,corPor(dobra,orla,peltre,grande?ouro:orla,dobra)).sai();
  });
  chapa(F,grande?ouro:peltre,0,.374,.228,[[-.066,.065],[.063,.064],[.023,-.024],[0,-.072],[-.027,-.022]],.053,.24);
  chapa(F,eter,0,.377,.262,losango(.019,.046));
  if(pequeno)F.dois(s=>F.cor(...dobra).curva([[s*.157,.25,.036],[s*.248,.31,-.051],[s*.346,.329,-.098],[s*.406,.414,-.144]],[.074,.061,.029,.002],5));
  if(grande)F.dois(s=>{
    F.em(s*.203,.254,.018,-.12,0,-s*.27);
    F.lofa([[-.043,.074],[.037,.101],[.089,.084],[.153,.096],[.27,.013]],6,corPor(seda,peltre,ouro,dobra));
    F.sai();
  });
  F.sai();
}
function trapos(F,m,lar,pequeno,grande){
  const h=m.c+m.n+m.p-.093-(pequeno?.1:0);
  // Pregas independentes. As pontas acompanham o passo e se desmancham no chão.
  F.osso(16);
  const n=20;
  const anel=(r,y,z,c)=>Array.from({length:n},(_,i)=>{
    const a=i/n*2*Math.PI,b=i%2?r*.853:r;
    return [Math.sin(a)*b*lar,y+c*(i%2?.093+.16*(i%3):.025*(i%5)),Math.cos(a)*b*.88-z];
  });
  const ar=anel(.174,.139,0,0),me=anel(.267,-h*.34,.033,.056),be=anel(.395,-h*.896,.142,1),fim=anel(.45,-h*.947,.185,.99);
  m.barra=fim;
  F.pele([fim,be,me,ar],{t0:0,cores:(j,i)=>j===0?(i%4===0?['a173e4',0,.46]:orla):j===1?(i%3===2?seda:vulto):i%2?seda:dobra});
  F.cor(...breu).lofa([[-h*.615,.161*lar,.157,0,-.066],[-h*.32,.222*lar,.193],[.15,.173,.128]],9);
  F.dois(s=>{
    F.osso(perna(s)).cor(...vulto).lofa([[-m.c-.024,.091],[-.098,.117,.14],[.052,.12]],7);
    F.osso(perna(s)+1).lofa([[-m.n-.021,.079],[-m.n*.76,.084],[-m.n*.43,.115],[.016,.102]],7,corPor(breu,seda,vulto));
    F.osso(perna(s)+2).lofa([[-m.p,.112,.141,0,.041],[-.038,.136,.19,0,.017],[.082,.097,.094]],7,corPor(seda,vulto));
    F.cor(...dobra).curva([[s*.055,.076,.019],[s*.1,.048,-.054],[s*.167,.008,-.116],[s*.245,-.047,-.177]],[.054,.052,.036,.001],4);
    F.cor(...seda).curva([[0,.038,-.054],[s*.034,.002,-.17],[s*.071,-.03,-.288],[s*.162,-.049,-.41]],[.067,.078,.036,.002],5);
  });
  F.osso(15);
  F.dois(s=>{
    F.cor(...dobra).curva([[.084*s,.051,.028],[s*.163,-.093,-.094],[s*.271,-.284,-.181],[s*.323,-.455,-.328],[s*.307,-.492,-.473],[s*.428,-.478,-.595]],[.082,.099,.071,.052,.027,.001],5,{ach:.51});
    F.cor(...seda).curva([[s*.117,0,.044],[s*.127,-.146,-.128],[s*.182,-.344,-.212],[s*.117,-.557,-.331],[s*.214,-.684,-.543]],[.098,.08,.112,.047,.002],5);
  });
}
function soleira(F,m,i){
  const pequeno=i===0,grande=i===5,lar=grande?1.335:pequeno?.968:1;
  trapos(F,m,lar,pequeno,grande);
  F.osso(1).em(0,0,0,0,0,0,[lar,m.k/.47,1]);
  F.lofa([[-.063,.178,.134],[.039,.19,.159],[.122,.179,.145],[.28,.221,.184],[.385,.252,.159],[.488,.155,.151]],10,corPor(vulto,dobra,seda,vulto,breu));
  // Tranca em negativo na fivela. Pares de fitas na gola.
  F.lofa([[.015,.179,.158],[.049,.197,.167],[.085,.184,.166],[.103,.174,.15]],9,corPor(peltre,sombra,peltre));
  chapa(F,ouro,0,.063,.17,losango(.055,.069),.026,.22);
  chapa(F,breu,0,.059,.19,[[0,.035],[.016,.019],[.008,.003],[.015,-.021],[-.013,-.021],[-.007,.006],[-.014,.019]]);
  F.lofa([[.275,.22,.189],[.357,.275,.193],[.391,.257,.176],[.431,.284,.209],[.515,.243,.214]],10,corPor(dobra,orla,seda,grande?peltre:dobra));
  F.dois(s=>{
    chapa(F,orla,0,0,.192,[[s*.016,.275],[s*.187,.327],[s*.099,.224],[s*.051,.199]],.023,.16);
    chapa(F,eter,s*.089,.244,.211,losango(.014,.038));
  });
  F.sai();
  F.dois(s=>{
    const w=grande?1.41:pequeno?.88:1;
    F.osso(braco(s)).em(0,0,0,0,0,0,[w,1,w]);
    F.lofa([[-m.b-.027,.068],[-.21,.085],[-.169,.116],[-.013,.124],[.061,.114],[.086,.06]],7,corPor(vulto,dobra,seda,orla,seda));
    if(grande||!pequeno&&s>0){
      F.lofa([[-.168,.13],[-.115,.142],[-.094,.14],[-.036,.158],[.051,.151],[.105,.122],[.151,.041]],7,corPor(vulto,orla,peltre,dobra,grande?ouro:peltre,peltre));
      if(grande)F.em(.072*s,.039,.045,0,0,-s*.71).lofa([[-.04,.059],[.085,.057],[.188,.003]],5,corPor(peltre,orla)).sai();
    }
    F.sai();
    F.osso(braco(s)+1).em(0,0,0,0,0,0,[w,1,w]);
    F.lofa([[-m.a-.036,.051],[-m.a+.039,.077],[-m.a+.102,.092],[-.11,.106],[-.066,.097],[.024,.064]],7,corPor(breu,grande?ouro:peltre,dobra,orla,seda));
    F.sai();
    punho(F,m,s,breu,w);
    F.dois(d=>{F.em(d*.027,-m.a-.068,.059,0,0,-.16*d);F.cor(...orla).lofa([[-.069,.003],[0,.017],[.033,.015]],5).sai()});
  });
  vao(F,pequeno?1.17:grande?1.28:1.05,pequeno,grande);
  F.osso(13);
  anel(F,sombra,grande?-.214:pequeno?-.116:-.189,grande?1.42:.386,grande?.042:.033);
  anel(F,ouro,grande?-.229:pequeno?-.141:-.203,.046,grande?.065:.049);
  if(grande){
    // Malho de arrombar. Tambores de aço, estrias de pedra e dois batentes.
    F.em(0,1.167,0,0,0,-H);
    F.lofa([[-.447,.138],[-.385,.221],[-.334,.227],[-.306,.193],[-.223,.171],[.172,.175],[.209,.206],[.34,.218],[.374,.26],[.457,.247],[.488,.203]],8,corPor(peltre,prata,ouro,dobra,vulto,peltre,seda,ouro,peltre,prata));
    F.dois(s=>{
      F.em(0,s<0?-.224:.282,0).lofa([[-.029,.21],[.022,.21]],8,corPor(eter)).sai();
      F.em(0,0,.182*s,0,s<0?Math.PI:0);
      chapa(F,ouro,0,0,0,losango(.17,.212),.056,.18);
      chapa(F,breu,0,0,.036,losango(.115,.154),.012);
      chapa(F,eter,0,0,.051,losango(.071,.116),.022,.25);
      F.sai();
    });
    F.sai();
  }else if(pequeno){
    F.em(0,0,0,0,0,0,[1,1.26,1]);
    // Lâmina de gancho para o golpe curto. O gume curva para a mão.
    F.cor(...peltre).fio([[.103,-.041,.041,.05],[.49,-.068,.049,.061],[.657,-.094,.083,.088],[.768,-.091,.262,.071],[.853,-.055,.198,.056],[.918,-.062,-.041,.008]]);
    F.cor(...eter).fio([[.535,.332,.349,.012],[.689,.179,.313,.057],[.766,.043,.287,.089],[.815,.09,.232,.061],[.868,.151,.181,.019]]);
    anel(F,ouro,.123,.076,.064);F.sai();
  }else{
    F.lofa([[.067,.046],[.144,.089],[.194,.077]],7,corPor(ouro,peltre));
    F.dois(s=>F.cor(...peltre).curva([[0,.131,0],[s*.098,.119,0],[s*.158,.187,0]],[.048,.046,.007],5));
    F.cor(...fio).fio([[.163,-.069,.07,.045],[.263,-.109,.111,.071],[.772,-.068,.087,.048],[.89,-.096,.093,.044],[1.138,.003,.009,.004]]);
    F.cor(...dobra).fio([[.161,-.055,.056,.075],[.269,-.064,.077,.078],[.89,-.037,.051,.055],[1.047,-.002,.009,.013]]);
    F.cor(...eter).fio([[.239,-.019,.028,.09],[.312,-.044,.048,.092],[.446,-.016,.025,.08],[.967,-.004,.008,.048]]);
  }
}

// O Profanador carrega o lacre inteiro na esquerda. Na direita fica a lâmina
// do saque de Muda. A corda de badalo costura os dois lados do casaco.
const vinho=['701a39'],carmim=['aa2446'],rubro=['e84b53'],onix=['191224'],ameixa=['362235'],
  bronze=['996339',.64],latão=['efb956',.62],lua=['f4e4bc',.31],nevoa=['bec1dc'],cabelo=['6f668b'];
function selo(F){
  F.osso(14);
  anel(F,bronze,-.137,.376,.031);
  anel(F,latão,-.143,.052,.046);
  F.em(0,.243,.017);
  F.em(0,0,0,H).lofa([[-.051,.129],[-.032,.175],[.017,.185],[.038,.164],[.043,.138]],10,corPor(bronze,latão,bronze,latão)).sai();
  F.dois(s=>{
    F.em(0,0,.042*s,0,s<0?Math.PI:0);
    F.em(0,0,0,H).lofa([[-.015,.149],[.02,.134],[.031,.114]],10,corPor(vinho,cera)).sai();
    for(let i=0;i<4;i++){
      F.em(0,0,-.024,0,0,i*H);
      chapa(F,latão,0,.167,0,[[0,.069],[.048,.012],[.025,-.035],[0,-.06],[-.026,-.036],[-.048,.01]],.042,.25);
      chapa(F,brasa,0,.179,.022,losango(.018,.031));
      F.sai();
    }
    marca(F,0,0,.042,1.02);
    F.sai();
  });
  F.sai();
}
function cordao(F,pts,r){
  const A=F.arco(pts,18);
  F.cor('b47a3e').curva(A,r,7);
  for(let i=0;i<A.length-1;i++){
    const p=A[i],q=A[i+1],v=p.map((x,k)=>x+(q[k]-x)*.52);
    F.cor('f3cd83',.12).curva([p,v],[r*1.16,r*1.089],5,{t0:0,t1:0});
  }
}
function mantoNegro(F,m){
  F.osso(15);
  // A bainha pende longa do lado do selo e deixa a passagem da espada livre.
  const alto=[[-.193,.096,.062],[-.077,.126,.061],[.063,.134,.049],[.156,.137,.043],[.226,.132,.108],[.249,.09,.152]];
  const meio=[[-.126,-.28,-.059],[-.041,-.27,-.136],[.094,-.296,-.107],[.232,-.292,-.139],[.337,-.268,-.054],[.341,-.225,.031]];
  const baixo=[[-.097,-.546,-.192],[-.067,-.832,-.322],[.191,-1.011,-.27],[.374,-1.112,-.326],[.496,-.97,-.209],[.539,-1.039,-.098]];
  const fim=baixo.map(([x,y,z])=>[x+.025,y-.078,z-.018]);
  m.caudaCapa=fim;
  const faixa=[alto,meio,baixo,fim];
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const A=faixa[j][i],B=faixa[j][i+1],C=faixa[j+1][i+1],D=faixa[j+1][i];
    F.cor(...(j===2?latão:i===0||i===4?vinho:i%2?ameixa:onix)).quad(A,B,C,D);
    const forro=([x,y,z])=>[x,y,z+.006];
    F.cor(...(j===2?bronze:i%2?vinho:carmim)).quad(forro(D),forro(C),forro(B),forro(A));
    if(i===0)F.quad(A,D,forro(D),forro(A));
    if(i===4)F.quad(B,forro(B),forro(C),C);
    if(j===2)F.quad(D,C,forro(C),forro(D));
  }
}
function face(F){
  const tez=['b6898f'],palida=['d5afa4'];
  F.osso(2);
  F.lofa([[-.025,.056,.06,0,.048],[.027,.104,.107,0,.037],[.133,.151,.146,0,.019],[.243,.14,.139],[.31,.105,.108]],9,corPor(tez,palida,palida,tez));
  F.lofa([[.035,.127,.086,0,-.076],[.169,.166,.14,0,-.052],[.286,.173,.149,0,-.036],[.356,.107,.114,0,-.069],[.386,.049,.065,0,-.121]],11,corPor(ameixa,cabelo,nevoa,lua));
  F.dois(s=>{
    F.em(s*.071,.151,.154,-.05,s*.38);
    const refl=q=>q.map(([x,y])=>[x*s,y]);
    chapa(F,onix,0,0,.003,refl([[-.056,.009],[-.013,-.037],[.034,-.022],[.068,.038],[.011,.023]]),.024);
    chapa(F,brasa,0,0,.018,refl([[-.044,0],[-.006,-.019],[.025,-.011],[.046,.019]]),.012);
    chapa(F,pavio,0,0,.027,losango(.009,.018),.008);
    chapa(F,ameixa,0,.024,.018,refl([[-.062,-.011],[-.012,-.014],[.069,.033],[.028,.034]]),.014);
    F.sai();
    F.cor(...cabelo).curva([[s*.132,.204,-.043],[s*.174,.132,-.065],[s*.211,.072,-.086],[s*.219,-.084,-.193],[s*.294,-.144,-.229]],[.048,.066,.047,.044,.002],5);
    F.cor(...nevoa).curva([[s*.105,.287,.062],[s*.148,.206,.104],[s*.163,.116,.081],[s*.151,.067,.149],[s*.168,-.04,.173]],[.061,.052,.041,.029,.002],6);
    F.cor(...lua).curva([[0,.319,.074],[s*.073,.335,.058],[s*.124,.291,.043],[s*.188,.191,-.013],[s*.25,.138,-.121]],[.07,.063,.048,.046,.001],6);
    F.em(.148*s,.081,.054);
    anel(F,latão,-.091,.11,.012);
    chapa(F,carmim,0,-.106,.002,losango(.026,.059),.028,.25);
    F.sai();
  });
  // Véu puxado para a maçã do rosto. A tiara partida segue a linha das sobrancelhas.
  F.lofa([[-.061,.08,.097,0,.038],[.019,.126,.136,0,.039],[.089,.151,.153,0,.029],[.103,.146,.151,0,.03]],10,corPor(onix,ameixa,bronze));
  chapa(F,onix,0,.068,.183,[[0,.066],[.072,.006],[.037,-.043],[0,-.097],[-.037,-.043],[-.071,.006]],.025,.2);
  chapa(F,latão,0,.064,.201,losango(.014,.053));
  F.em(0,.247,0,0,0,-.11);
  F.lofa([[-.033,.174,.184],[.017,.205,.192],[.044,.194,.183]],10,corPor(bronze,latão));
  F.dois(s=>{
    F.em(.144*s,.002,.076,.023,s*.41,-s*.35);
    F.lofa([[0,.069,.055],[.052,.072,.057],[.133,.055,.041],[s<0?.283:.181,.003,.004]],5,corPor(bronze,latão,bronze));
    chapa(F,brasa,0,.089,.05,losango(.018,.057),.016);
    F.sai();
  });
  chapa(F,latão,-.022,.03,.187,[[0,.156],[.067,.048],[.061,-.004],[0,-.071],[-.057,.008],[-.068,.067]],.053,.26);
  chapa(F,cera,-.022,.041,.223,losango(.045,.081),.025,.21);
  chapa(F,brasa,-.022,.047,.238,losango(.021,.052));
  F.sai();
}
function profanador(F,m){
  F.dois(s=>{
    F.osso(perna(s)).lofa([[-m.c-.044,.067],[-m.c+.096,.083],[-.186,.107,.116],[-.121,.125,.148],[.044,.119,.122]],8,corPor(onix,ameixa,onix,ameixa));
    F.osso(perna(s)+1).lofa([[-m.n-.013,.071],[-m.n*.76,.082],[-m.n*.59,.073],[-.098,.095,.108],[-.066,.109],[-.03,.097],[.037,.064,.062]],8,corPor(onix,bronze,sombra,latão,ameixa,onix));
    chapa(F,peltre,0,-.037,.095,[[0,.153],[.093,.04],[.066,-.093],[0,-.202],[-.063,-.084],[-.081,.044]],.043,.22);
    chapa(F,bronze,0,-.035,.124,losango(.047,.118),.018,.21);
    bota(F,m,s,ameixa,1.14);
    F.osso(braco(s)).lofa([[-m.b-.031,.068],[-.235,.099],[-.175,.089],[-.092,.119],[.035,.107],[.071,.067]],7,corPor(onix,bronze,vinho,carmim,ameixa));
    F.osso(braco(s)+1).lofa([[-m.a-.029,.058],[-.234,.078],[-.183,.066],[-.083,.098],[-.047,.103],[.026,.073]],7,corPor(onix,latão,ameixa,bronze,onix));
    F.em(0,-.137,.072);
    chapa(F,latão,0,0,0,losango(.061,.123),.035,.23);
    chapa(F,cera,0,.006,.019,losango(.038,.074),.022,.23);
    F.sai();
    punho(F,m,s,onix,1.08);
    for(let i=-1;i<=1;i++){
      F.em(i*.032,-m.a-.056,.059);
      F.cor(...bronze).lofa([[-.031,.013],[.016,.016]],5).sai();
    }
  });
  F.osso(0).lofa([[-.123,.126,.132],[-.078,.179,.15],[.017,.196,.152],[.063,.189,.146],[.117,.188,.152],[.156,.151,.121]],10,corPor(ameixa,vinho,bronze,onix,latão));
  F.dois(s=>{
    F.em(.116*s,0,0,-.097,s*.471,.158*s);
    F.lofa([[-(s<0?.341:.519),.049,.036,0,.196],[-.219,.126,.075,0,.149],[-.062,.124,.097,0,.074],[.023,.104,.086]],6,corPor(vinho,carmim,ameixa));
    F.sai();
  });
  chapa(F,latão,0,.054,.163,losango(.094,.08),.047,.25);
  chapa(F,cera,0,.049,.193,losango(.062,.061),.014,.2);
  F.osso(1).lofa([[-.034,.171,.134],[.052,.187,.143],[.169,.196,.159],[.223,.232,.168],[.358,.248,.17],[.424,.177,.136],[.511,.095,.086]],10,corPor(onix,ameixa,vinho,ameixa,vinho,onix));
  F.lofa([[.301,.226,.177],[.366,.278,.196],[.426,.235,.191],[.47,.175,.148]],10,corPor(vinho,carmim,vinho));
  F.dois(s=>{
    F.em(.16*s,.411,-.11,-.32,s*.51,-s*.618);
    F.lofa([[-.047,.123,.111],[.082,.126,.098],[.174,.102,.069],[.203,.092,.067],[.326,.009,.008]],6,corPor(ameixa,carmim,latão,vinho));
    F.sai();
  });
  F.osso(3).lofa([[-.143,.118],[-.086,.139],[-.046,.143],[.036,.125],[.089,.063]],7,corPor(onix,bronze,peltre,bronze));
  F.osso(5).lofa([[-.202,.151,.139],[-.169,.167,.164],[-.144,.143,.149],[-.062,.194,.179],[-.041,.191,.182],[.073,.154,.148],[.138,.084,.099]],8,corPor(bronze,latão,peltre,latão,bronze,latão));
  F.osso(1);
  cordao(F,[[.163,.412,-.117],[.191,.466,.037],[.166,.385,.167],[.064,.289,.197],[-.062,.185,.198],[-.148,.072,.147],[-.162,-.013,.093]],.033);
  cordao(F,[[-.158,.06,.133],[-.208,-.008,.184],[-.233,-.114,.173],[-.169,-.166,.156],[-.132,-.042,.131],[-.151,.053,.146]],.019);
  F.em(-.159,.039,.149,0,0,-.38);
  anel(F,bronze,-.042,.071,.049);
  F.sai();
  mantoNegro(F,m);face(F);selo(F);
  F.osso(0).em(-.174,.072,.111,-.394,0,-.37).cor(...bronze).caixa(.152,.114,.093,.021).sai();
  F.osso(16).lofa([[.137,.093,.051],[.177,.091,.05],[.228,.089,.047],[.811,.081,.041,-.019],[1.112,.077,.042,-.081],[1.247,.057,.038,-.142],[1.289,.056,.034,-.161],[1.347,.024,.021,-.192]],8,corPor(latão,vinho,onix,ameixa,onix,vinho,latão));
  F.osso(13);
  anel(F,onix,-.192,.337,.032);
  anel(F,latão,-.21,.057,.042);
  F.dois(s=>F.cor(...latão).curva([[0,.098,0],[s*.093,.105,0],[s*.152,s>0?.172:.056,0]],[.043,.035,.003],6));
  F.cor(...fio).fio([[.119,-.051,.057,.034],[.279,-.064,.069,.054],[.808,-.084,.036,.044],[1.124,-.139,-.02,.032],[1.307,-.186,-.179,.004]]);
  F.cor(...vinho).fio([[.112,-.029,.032,.061],[.246,-.047,.046,.069],[.829,-.068,.008,.051],[1.14,-.124,-.047,.041],[1.253,-.159,-.148,.014]]);
  F.cor(...brasa).fio([[.151,-.024,.016,.073],[.279,-.036,.027,.081],[.774,-.057,-.023,.063],[1.159,-.114,-.109,.039]]);
}

class Torre extends BT.Boneco{
  constructor(id,k,corpo){
    super(id,(BT.TROPAS[k]||BT.OFICIAIS[k]).modelo,corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
    if(k==='x07_chefe')this.G={...this.G,
      i:{...this.G.i,g:[-.321,1.121,.23],d:[-.256,-.491,-1],e:[.097,1,-.49],l:[.448,1.37,.326],ct:.22},
      r:{...this.G.r,g:[-.359,1.10,.212],d:[-.31,-.378,-1],e:[.088,1,-.39],l:[.442,1.34,.271],ct:.207}};
    if(k==='x07_t0')this.G={...this.G,lo:-.096,i:{...this.G.i,g:[-.422,.949,.182],d:[-.212,.846,.482]}};
    if(k==='x07_t5')this.G={...this.G,lo:-.164,i:{...this.G.i,g:[-.467,1.158,.183],d:[-.433,.719,-.512]}};
    if(k==='x07_t1')this.G={...this.G,lo:.398,
      i:{g:[-.3,1.02,.25],d:[-.129,1,.23],e:[1,0,0],l:[.31,1,.1],lw:0,ct:-.19,cp:.11},
      r:{g:[-.32,.91,.12],d:[.022,.76,.81],e:[1,0,0],l:[.33,1,.2],lw:0,ct:-.23,cp:.22}};
    if(k==='x07_t3')this.G={...this.G,i:{...this.G.i,l:[.347,1.145,.362],dl:[.32,.98,.032],el:[.8,-.4,-.53]}};
    if(k==='x07_t4')this.G={...this.G,i:{...this.G.i,g:[-.39,1.035,.11],d:[-.2,.84,.57]},r:{...this.G.r,d:[-.25,.55,.81]}};
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,yr=P[FR+1],yl=P[FL+1],q=P[QY];
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.174:-.084);
    }
    const peso=P[LW],armando=e.est==='carrega',voltando=e.est==='recupera';
    const t3=this.tipo==='x07_t3',t4=this.tipo==='x07_t4';
    // Ajustes de empunhadura depois de amostrar a animação, sem gravá-los
    // de volta na pose. A flecha real nasce a 0,70 m da raiz e a 1,35 m de altura.
    const chefe=this.tipo==='x07_chefe';
    const encaixe=chefe||(t3||t4)&&(armando||voltando);
    if(encaixe){
      const antes=this.antes||(this.antes=new Float32Array(18));
      for(let i=0;i<18;i++)antes[i]=P[GR+i];
      const u=BT.suave(BT.lim(armando?e.t/.152:1-(e.t-(t4?.365:.013))/(t4?.166:.149),0,1));
      const mover=(i,x,y,z,f=u)=>{
        P[i]+=(x-P[i])*f;P[i+1]+=(y-P[i+1])*f;P[i+2]+=(z-P[i+2])*f;
      };
      if(chefe){
        // O selo pesa na mão livre. Ergue na cruz e na entrada de fase.
        const cruz=e.g?.id==='cruz',solta=voltando||e.est==='bate',fase=e.est==='fase'||e.est==='entra';
        const ergue=cruz?armando?BT.suave(BT.lim(e.t/e.g.carga,0,1)):solta?BT.lim(1-e.t/.72,0,1):0:fase?Math.sin(Math.min(1,e.t/1.6)*Math.PI):0;
        const abatido=e.est==='quebrado'||e.est==='cai';
        const corte=!cruz&&armando?BT.suave(Math.min(1,e.t/.18)):!cruz&&e.est==='bate'?1:!cruz&&voltando?BT.lim(1-e.t/.26,0,1):0;
        P[LW]=0;
        const {QX,QT,QP,QR,DR,ER}=POSE;
        if(P[QY]<-.31)P[QY]+=.72*(-.31-P[QY]);
        const rot=this.quadril||(this.quadril=new Float32Array(9));
        POSE.rot(rot,P[QT],P[QP],P[QR]);
        const apoio=armando?1-BT.suave(Math.min(1,e.t/.09)):voltando?BT.suave(BT.lim((e.t-e.g.rec+.195)/.195,0,1)):e.est==='anda'?1:0;
        const agacha=e.g?.id==='tres'&&(armando||solta);
        if(fase||abatido)P[GR]-=.225;
        if(e.g?.id==='saque'&&solta){
          P[GR+2]+=.185;
          if(voltando&&e.t>.28){
            const arco=Math.sin(Math.PI*BT.lim((e.t-.28)/.44,0,1));
            P[GR]-=.293*arco;P[GR+1]-=.25*arco;
          }
        }
        if(agacha){
          const u=armando?BT.suave(Math.min(1,e.t/.073)):voltando?1-BT.suave(BT.lim((e.t-.413)/.24,0,1)):1;
          P[GR]-=.372*u;P[GR+2]+=.052*u;
        }
        if(apoio){
          for(let r=0;r<3;r++){
            const X=rot[r*3],Y=rot[r*3+1],Z=rot[r*3+2];
            const v=-.216*X+.224*Y+.301*Z+P[QX+r]+(r===1?this.alt-.02:0);
            P[GR+r]+=(v-P[GR+r])*apoio;
            P[DR+r]+=(-.176*X-.398*Y-.9*Z-P[DR+r])*apoio;
            P[ER+r]+=(.9145*Y-.4043*Z-P[ER+r])*apoio;
          }
        }
        // Só o excesso do ângulo final sobe. A base do sabre permanece no punho.
        const horizontal=Math.hypot(P[DR],P[DR+2]);
        P[DR+1]=Math.max(P[DR+1],-horizontal*Math.max(.332,(P[GR+1]-.245)/1.15));
        const segundo=e.g?.id==='dois';
        // Ao recolher o sabre, o punho do selo sobe para o cabo passar livre.
        const saque=e.g?.id==='saque'&&voltando?Math.sin(Math.min(1,e.t/.55)*Math.PI):0;
        mover(GL,.582+.196*corte+.18*saque,
          abatido?.836:1.394+.379*ergue+(segundo?.424:-.247)*corte+.022*Math.sin(t*2.3)+.52*saque,
          .318+.049*ergue-(segundo?.031:.687)*corte-.24*saque,1);
        mover(DL,.106,1,.041,1);mover(EL,1,0,.186,1);
      }else if(t3){
        const puxar=armando?BT.suave(BT.lim(e.t/(e.dur*.69),0,1)):1;
        mover(GR,0,1.35,.491-.276*puxar);
        mover(GL,.0023,1.304,.664);
      }else{
        // Abrir o flanco do escudo antes que o sabre passe por ele.
        mover(GL,.511,1.063,-.204);
        mover(EL,-.144,0,-1);mover(DL,0,1,.041);
      }
    }
    const cp=P[POSE.CP],dy=P[POSE.DR+1],gx=P[GR],gy=P[GR+1],gz=P[GR+2];
    if(this.T.m.barra){
      const u=armando?BT.suave(BT.lim(e.t/.054,0,1)):voltando?1-BT.suave(BT.lim(e.t/.047,0,1)):0;
      // O batente inclina para trás quando o punho passa sob a face.
      const v=voltando?BT.suave(Math.min(1,e.t/.092))*(1-BT.suave(BT.lim((e.t-.294)/.135,0,1))):0;
      if(this.tipo==='x07_t0'){
        P[GR]-=.235*u;P[GR+1]-=.073*u;
        P[POSE.CP]-=.31*v;
        if(dy<-.215)P[POSE.DR+1]=-.215;
      }else if(this.tipo==='x07_t2'){
        P[GR]-=.085*u;P[GR+2]+=.083*u*(1-BT.suave(BT.lim(e.t/.18,0,1)));
        P[POSE.CP]-=.125*v;
      }else if(voltando){
        P[GR+1]-=.095*Math.sin(Math.min(1,e.t/.16)*Math.PI);
        P[POSE.CP]-=.174*v;
      }
    }
    // Na extensão da estocada a palma de apoio corre pelo cabo.
    const lo=P[LO];
    if(this.tipo==='x07_t1'&&P[LW]>.001){
      const u=BT.lim((P[GR+2]+.07)/.7,0,1);
      P[LO]=.426-.221*u;P[GR+2]-=.164*u;
      super.escreve(D,o,x,y,z,yaw,k,e,t);
      P[LO]=lo;P[GR+2]+=.164*u;
    }else super.escreve(D,o,x,y,z,yaw,k,e,t);
    if(encaixe)for(let i=0;i<18;i++)P[GR+i]=this.antes[i];
    P[LW]=peso;
    if(chefe){
      // Bainha na presilha do quadril. Mesmo alinhamento da empunhadura inicial.
      for(let r=o;r<o+12;r+=4){
        const x=D[r],y=D[r+1],z=D[r+2],q=r+192;
        D[q]=.9145*y-.4043*z;D[q+1]=-.176*x-.398*y-.9*z;
        D[q+2]=-.9844*x+.0712*y+.161*z;
        D[q+3]=D[r+3]-.216*x+.224*y+.301*z;
      }
      // A capa dobra ao joelho sem entrar no piso.
      const a=o+180;
      let fator=1;
      if(this.ang===0)for(const [u,v,w] of this.T.m.caudaCapa||[]){
        const altura=D[a+7]-y+u*D[a+4]+w*D[a+6];
        if(D[a+5]>.001)fator=Math.min(fator,(altura-.014)/(-v*D[a+5]));
      }
      D[a+1]*=fator;D[a+5]*=fator;D[a+9]*=fator;
    }
    P[FR+1]=yr;P[FL+1]=yl;P[QY]=q;if(!chefe){P[GR]=gx;P[GR+1]=gy;P[GR+2]=gz;P[POSE.CP]=cp;P[POSE.DR+1]=dy;}
    if(this.tipo==='x07_t3')corda(D,o,e,k*this.m.esc);
    if(this.T.m.barra){
      // A barra encurta quando o quadril abaixa. O início continua no cinto.
      let fator=1;
      if(this.ang===0)for(const [a,b,c] of this.T.m.barra){
        const v=D[o+5]*(.139-b);
        if(v>0)fator=Math.min(fator,(D[o+7]-y+D[o+4]*a+D[o+6]*c+D[o+5]*.139-.008)/v);
      }
      for(let j=o;j<o+12;j+=4){
        D[j+192]=D[j];D[j+193]=D[j+1]*fator;D[j+194]=D[j+2];D[j+195]=D[j+3]+D[j+1]*(1-fator)*.139;
      }
    }
  }
}
for(const i of [1,3,4,0,2,5]){
  const tipo=TIPOS['x07_t'+i];
  Object.assign(tipo,{rig:Torre,m:{...tipo.m,cab:i===5?1.43:i===0?1.26:1.1,sobe:i===5?.13:.065},faz(){
    const F=new Forma(7070+i);(i===1||i===3||i===4?morto:soleira)(F,tipo.m,i);return F;
  }});
}
const chefe=TIPOS.x07_chefe;
Object.assign(chefe,{rig:Torre,m:{...chefe.m,cab:1.61,sobe:.119},faz(){
  const F=new Forma(7011);profanador(F,chefe.m);return F;
}});
// A forma, o tipo de bloqueio e a cor do aviso pertencem à batalha. Nos
// últimos instantes da carga o piso perde força para a lâmina continuar legível.
const tom=BT.TOM.x07,oficial=tom.oficial,batida=tom.ev.batida;
tom.oficial=function(p,b,e,q,dt){
  oficial.call(this,p,b,e,q,dt);
  if(e.tipo==='x07_chefe'&&e.aviso){
    const v=e.aviso;
    v.forte=1-.78*BT.suave(BT.lim((v.t/v.carga-.832)/.168,0,1));
  }
};
tom.ev.batida=function(ev,b,h){
  if(ev.e.tipo!=='x07_chefe')return batida.call(this,ev,b,h);
  const ef=this.ef,v=ev.v,cruz=v.f==='cruz',antes=ef.iC;
  if(v.id_!=null)for(const a of ef.av)if(a.dono===v.id_)a.fora=.112;
  // O reservatório de feixes é compartilhado. Só os recém-emitidos da cruz
  // recebem o ajuste de largura e altura, sem reduzir o raio indicado no piso.
  const anteriores=cruz&&ef.feixes.map(f=>f.un.uS.value);
  batida.call(this,ev,b,h);
  if(ef.iC!==antes)ef.cK.array[ef.iC*4+3]*=cruz?.39:.55;
  if(cruz)ef.feixes.forEach((f,i)=>{
    if(f.un.uS.value===anteriores[i])return;
    f.m.scale.set(.67,1.48,1);
  });
};
})(window.BT);
