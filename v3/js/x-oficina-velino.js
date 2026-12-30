// Casa da Pústula • PROPOSTA cenográfica para os três andares de X10.
// A tigela da casa volta como insígnia dos paladinos. Coordenadas locais, frente +Z.
(function(B){
'use strict';
const {bloco,pau}=B.KITLOCAL, {sin,cos,PI,abs,atan2,hypot}=Math;
const D=[-1,1],tau=PI*2;
const breu='261e2b', ferro='3e3b49',aco='626272',bronze='b76539',ouro='efb65b',luz='ffe89a',
  nogueira='543034',escuro='40252c',cedro='89472f',mel='ba713f',pinho='d99a55',
  cal='ffe2ae',verde='2c7770',celadon='8ecba4',lona='993d35';
function caixa(F,c,x,y,z,w,h,d,b=.03,m=0){
  F.em(x,y,z).cor(c,m).caixa(w,h,d,b).sai();
}
function torno(F,c,x,y,z,perfil,n=10,m=0,l=0,o){
  F.em(x,y,z).cor(c,m,l).lofa(perfil,n,o).sai();
}
function barra(F,c,x1,y1,x2,y2,z,w,h){
  F.em((x1+x2)/2,(y1+y2)/2,z,0,0,atan2(y2-y1,x2-x1));
  bloco(F,c,0,0,0,hypot(x2-x1,y2-y1),w,h);
  F.sai();
}
function prego(F,x,y,z,r=.053,c=ouro){
  F.em(x,y,z,PI/2).cor(c,.39).lofa([[-.032,r],[.024,r],[.056,r*.58]],5,{t0:0}).sai();
}
// Lâmina de madeira ou pedra com recortes na silhueta.
function placa(F,c,z,d,p,b=0,m=0){
  F.em(0,0,z).cor(c,m).chapa(p,d,b).sai();
}
// Faixas de perfil em torno do eixo Z. Os aros fechados usam os mesmos vértices na costura.
function arco(F,c,x,y,z,r1,r2,d,n=12,a=0,b=tau,m=.24){
  const anel=(r,u,v)=>[x+cos(u)*r,y+sin(u)*r,z+v*d*.5];
  F.cor(c,m);
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n;
    for(const [r,s,q,t] of [[r1,1,r2,1],[r2,1,r2,-1],[r2,-1,r1,-1],[r1,-1,r1,1]]){
      F.quad(anel(r,u,s),anel(q,u,t),anel(q,v,t),anel(r,v,s));
    }
  }
  if(abs(b-a-tau)>.0001){
    for(const t of [a,b]){
      const p=[anel(r1,t,-1),anel(r2,t,-1),anel(r2,t,1),anel(r1,t,1)];
      F.quad(...(t===a?p:p.reverse()));
    }
  }
}
function tigela(F,x,y,z,s,c=verde){
  F.em(x,y,z,0,0,0,s);
  F.cor(c).lofa([[-.014,.185],[.08,.2],[.14,.31],[.36,.44],[.39,.397],[.18,.274],[.1,.15]],9);
  F.cor(cal).lofa([[.305,.417],[.348,.456],[.391,.455],[.396,.396],[.356,.39]],9,{t0:0,t1:0});
  F.sai();
}
// Marcação em relevo sobre metal ou madeira. Os vincos saem do caldo e se curvam para dentro.
function sinal(F,x,y,z,s,c){
  F.em(x,y,z,0,0,0,s);
  placa(F,c,0,.078,[[-.87,0],[.87,0],[.61,-.41],[.26,-.55],[-.26,-.55],[-.61,-.41]],.06,.23);
  bloco(F,c,0,.058,.021,1.92,.15,.1,.11,.36);
  bloco(F,c,0,-.588,.016,.87,.135,.09,.09,.38);
  for(const v of [-1,0,1]){
    const h=v===0?1.06:.79;
    F.cor(c,.2,.3).curva([[v*.41,.21,.005],[v*.46-.1,.24*h+.14,.013],[v*.39+.084,.68*h+.06,.014],[v*.38-.031,h,.003]],
      [.045,.093,.066,.014],4,{t0:0});
  }
  F.sai();
}
function lanterna(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  F.cor(ferro,.21).lofa([[-.94,.09],[-.84,.23],[-.755,.235]],6);
  F.cor('ffae45',0,1.65).lofa([[-.77,.206],[-.39,.252]],6);
  F.cor(bronze,.3).lofa([[-.433,.302],[-.365,.302],[-.199,.094]],6);
  F.cor(ouro,.39).lofa([[-.811,.24],[-.748,.241]],6);
  for(let i=0;i<3;i++){
    const t=(i+.25)*tau/3;
    pau(F,ferro,[.203*cos(t),-.79,.203*sin(t)],[.26*cos(t),-.4,.26*sin(t)],.026,4);
  }
  arco(F,ferro,0,-.112,0,.093,.128,.056,8);
  F.sai();
}
function pao(F,x,y,z,s,t){
  F.em(x,y,z,0,t,0,s);
  F.cor('cd6d29').lofa([[-.018,.34,.186],[.088,.513,.274],[.224,.465,.218],[.31,.279,.104]],10);
  for(const i of [-1,0,1]){
    F.em(.219*i,.243,0,.04,.4,-.19*i).cor('ffcc66').lofa([[-.018,.066,.201],[.057,.046,.148],[.081,.017,.08]],6,{t0:0}).sai();
  }
  F.sai();
}
function pote(F,x,y,z,s,c){
  F.em(x,y,z,0,0,0,s);
  F.cor(c).lofa([[-.02,.22],[.07,.28],[.37,.39],[.54,.337],[.665,.163],[.762,.181]],8);
  F.cor(cal).lofa([[.417,.377],[.49,.352]],8,{t0:0,t1:0});
  F.cor(cedro).lofa([[.74,.19],[.829,.199]],8);
  F.sai();
}
function pano(F,x,y,z,w,h,c){
  // Toalha sobre o tampo, dobrada na quina e com borda em duas cores.
  const ring=(u,v)=>[w*u,y+(v>=0?-v:.021)+.026*cos(23*u),z+(v<0?v:.032)+.024*sin(24*u)];
  F.em(x,0,0);
  for(let i=0;i<9;i++){
    const a=i/9-.5,b=(i+1)/9-.5;
    for(const [r,t,k] of [[-.94,0,c],[0,h-.17,c],[h-.17,h-.104,cal],[h-.104,h,c]]){
      const pt=(p,v)=>{const q=ring(p,v);if(v>=0)q[1]+=.038*cos(13*p)*v/h;return q;};
      F.cor(i===1||i===7?'d69e51':k).quad(pt(a,r),pt(a,t),pt(b,t),pt(b,r));
    }
  }
  F.sai();
}
// I • Casa de sopa. Arco de aduelas de cantaria, coifa, tirante e fogão a lenha.
function fogao(F){
  const pedra=['9a7062','ac7962','c19477','a78072','8e675b'];
  bloco(F,'5d4243',0,2.23,-2.309,5.61,4.79,.98);
  for(let j=0;j<8;j++){
    const n=5+j%2,w=5.58/n;
    for(let i=0;i<n;i++)bloco(F,j<4?['703c39','783e36','9b5240'][(i+j*2)%3]:pedra[(i+j*3)%5],
      (i+.5)*w-2.79,.294+j*.564,-1.802,w-.023,.543,.132);
  }
  for(const v of D){
    bloco(F,'6e5252',2.46*v,1,-.715,.669,2.29,2.424);
    for(let i=0;i<4;i++){
      const w=i===0||i===3?.911:.808;
      caixa(F,pedra[(2*i+v+1)%5],2.46*v,.234+i*.546,-.671,w,.536,2.483+.011*i);
    }
    for(let i=0;i<6;i++){
      const a=PI*.5*i/6+.003, b=PI*.5*(i+1)/6-.003,r=1.98, R=i===5?2.9:2.802;
      const pt=(q,t)=>[v*cos(t)*q,2.131+sin(t)*q*.802];
      placa(F,pedra[(i*3+1+v)%5],-.586,2.514+(i%2)*.072,[pt(r,a),pt(R,a),pt(R,b),pt(r,b)],.032);
    }
  }
  // Linha interna escura e cornija sustentam a coifa afunilada.
  F.em(0,2.134,-.7,0,0,0,[1,.802,1]);
  arco(F,'523945',0,0,0,1.87,2.078,2.51,16,0,PI,.03);F.sai();
  caixa(F,escuro,0,4.429,-.889,6.01,.308,3.832,.063);
  caixa(F,mel,0,4.656,-.89,5.885,.234,3.694,.05);
  F.em(0,5.425,-.956).cor('954132',.25).caixa(5.739,1.654,3.578,.081,.356,.696).sai();
  for(let i=-2;i<=2;i++)pau(F,'cf7443',[i*1.157,4.731,.82],[i*.43,6.184,.311],.064,5);
  caixa(F,bronze,0,6.249,-.956,2.419,.287,2.807,.043);
  caixa(F,'734e54',0,6.95,-.956,1.908,1.428,2.171,.074);
  for(let i=0;i<3;i++){
    for(let j=0;j<2;j++)bloco(F,pedra[i*2%5],j*.932-.466,6.573+i*.345,.119,.905,.323,.129);
  }
  caixa(F,'c29a7a',0,7.546,-.956,2.335,.239,2.614);
  caixa(F,'794a44',0,7.736,-.956,2.487,.158,2.837);
  // Brasão da tigela na boca da coifa.
  F.em(0,5.122,.944,.239);
  F.em(0,0,0,PI/2).cor(escuro).lofa([[-.444,.814],[.118,.852]],10).sai();
  arco(F,ouro,0,0,.121,.74,.823,.101,10);
  sinal(F,0,-.081,.145,.653,ouro);
  F.sai();
  for(const v of D)for(let i=0;i<3;i++)prego(F,v*(1.515+i*.588),4.436,1.043,.072);
  // Pedras junto ao fogo e toras com cerne.
  caixa(F,'66494a',0,.137,.297,4.008,.474,3.547,.084);
  for(let i=0;i<5;i++)bloco(F,pedra[(i+2)%5],(i-2)*.804,.372,1.857,.788,.269,.563);
  torno(F,'bc3930',0,.37,.544,[[0,1.243],[.187,1.281]],12,0,.56);
  for(let i=0;i<9;i++){
    const t=i*tau/9;
    F.em(1.001*sin(t),.568,1.007*cos(t)+.5,-.063,t);
    F.em(0,0,0,PI/2).cor(i%2?cedro:nogueira).lofa([[-.548,.174],[.462,.186]],6).sai();
    F.em(0,0,.453,PI/2).cor('dfa65b').lofa([[-.02,.129],[.023,.126]],6).sai();
    F.em(0,0,-.15);
    F.cor('f66924',0,.84).lofa([[.034,.153],[.304,.208],[.646+i%3*.089,.025,.038,.138,.152]],5);
    F.cor('ffca44',0,1.13).lofa([[.062,.092,.124,0,.128],[.217,.136,.119,0,.131],[.496,.014,.026,.054,.186]],5);
    F.sai().sai();
  }
  for(const v of D){
    pau(F,ferro,[v*1.528,.293,.583],[v*1.218,1.945,.583],.128,6);
    pau(F,ferro,[v*1.21,1.887,.566],[v*1.628,1.864,.566],.106,6);
  }
  // As asas repousam nas forquilhas laterais. A concha é apoiada na borda.
  F.em(0,0,.554);
  panela(F);
  torno(F,'e58229',0,0,0,[[2.089,1.17],[2.216,1.174]],14,0,.23);
  for(let i=0;i<13;i++){
    const t=i*2.4, r=.22+.062*i;
    F.em(sin(t)*r,2.205,cos(t)*r,.18,t,.2);
    bloco(F,['edc361','b0bd40','c84724'][i%3],0,0,0,.194,.094,.107);F.sai();
  }
  F.cor(pinho).curva([[.351,2.007,-.21],[1.26,2.419,-.331],[1.694,2.767,-.423]],[.105,.074,.116],6);
  F.sai();
}
function panela(F){
  F.cor('383441',.38).lofa([[1.037,.748],[1.23,1.085],[1.738,1.338],[2.227,1.213],[2.375,1.341],[2.389,1.171],[2.027,1.107],[1.553,.801]],14);
  F.cor(bronze,.34).lofa([[2.088,1.217],[2.11,1.263],[2.192,1.254],[2.314,1.369]],14,{t0:0,t1:0});
  F.cor(ouro,.31).lofa([[2.303,1.361],[2.406,1.386],[2.418,1.149],[2.36,1.154]],14,{t0:0,t1:0});
  F.cor(bronze,.43).lofa([[1.322,1.114],[1.333,1.181],[1.391,1.203],[1.416,1.146]],14,{t0:0,t1:0});
  for(const v of D){
    F.cor(ferro,.42).curva([[v*1.13,1.834,-.319],[v*1.637,2.121,-.227],[v*1.683,2.124,.207],[v*1.133,1.834,.324]],.111,6);
    prego(F,v*1.189,1.842,.427,.09);
  }
}
function cozinha(F,p){
  const x=-1.898;
  F.em(x,0,0);fogao(F);F.sai();
  p.vapor=[x,2.216,.554];
  // Despensa em enxaimel e nicho de serviço com duas prateleiras.
  F.em(3.337,0,0);
  bloco(F,'c09b76',0,2.139,-2.434,4.538,4.56,.442);
  for(const v of D){
    bloco(F,nogueira,v*2.113,2.296,-2.116,.271,4.918,.383);
    barra(F,cedro,v*2.142,2.989,v*.811,4.796,-2.174,.188,.21);
    bloco(F,mel,v*1.969,.985,-1.701,.176,2.247,.271);
  }
  caixa(F,nogueira,0,4.464,-2.078,4.772,.321,1.073);
  caixa(F,cedro,0,4.722,-2.142,4.861,.196,1.398);
  for(const y of [.88,2.076,3.177]){
    caixa(F,cedro,0,y,-1.775,4.279,.179,.91);
    for(const v of D)bloco(F,nogueira,v*1.613,y-.176,-1.946,.235,.239,.57);
  }
  for(let i=0;i<5;i++){
    pote(F,(i-2)*.766,.954,-1.69,.964+i%2*.27,i%2?'ba5c39':'633730');
    pote(F,(i-2)*.766,3.252,-1.727,.71+i%2*.303,[verde,bronze,'e4ae68'][i%3]);
  }
  for(let j=-1;j<=1;j++)for(let i=0;i<(j===0?2:3);i++)tigela(F,j*.973,2.175+i*.116,-1.751,.898,j===0?lona:verde);
  for(const v of D){
    bloco(F,escuro,1.951*v,4.411,-.961,.149,.174,1.379);
    lanterna(F,1.95*v,4.392,-.377,1.215);
  }
  // Madeira da frente com pinos, barras e toalha.
  bloco(F,escuro,0,.592,1.499,4.619,1.314,1.242);
  for(let i=0;i<10;i++)bloco(F,i%2?cedro:'995533',(i-4.5)*.455,.592,2.107,.438,1.194,.117);
  for(const v of D){
    caixa(F,nogueira,2.254*v,.609,1.494,.199,1.395,1.513);
    bloco(F,mel,0,.609+.454*v,2.203,4.659,.169,.131);
    for(const s of D)prego(F,2.171*v,.609+.454*s,2.272);
  }
  caixa(F,'c77c44',0,1.272,1.497,4.924,.198,1.666,.058);
  pano(F,.82,1.391,2.372,1.619,.989,lona);
  caixa(F,'8f4c32',1.025,1.458,1.788,2.047,.144,.982);
  pao(F, .554,1.528,1.801,1.024,-.21);pao(F,1.463,1.528,1.727,.853,.71);pao(F,1.068,1.746,1.821,.917,.28);
  for(let i=0;i<3;i++)tigela(F,-1.692,1.372+i*.124,1.43,.96);
  tigela(F,-.678,1.371,1.809,.921,lona);
  torno(F,'d57727',-.678,1.374,1.809,[[.212,.273],[.307,.356]],9);
  F.em(-.654,1.395,1.482);
  torno(F,verde,.087,0,-.308,[[-.04,.2],[.449,.238],[.485,.209]],8);
  torno(F,cal,.087,0,-.308,[[.377,.235],[.435,.25]],8);
  pau(F,pinho,[.064,.221,-.32],[-.085,.901,-.35],.051,5);
  concha(F);
  F.sai().sai();
  lenha(F);
  for(let j=0;j<3;j++)ramo(F,2.162+.413*j,4.341,-1.366,.656+.122*(j%2));

}
function concha(F){
  F.em(.061,.095,-.286,0,-.303,-.264);
  F.cor(ferro,.36).lofa([[0,.082],[.642,.066],[.986,.079]],6);
  F.cor(bronze,.41).lofa([[.912,.074],[1.007,.191],[1.187,.231],[1.179,.184],[1.083,.072]],8);
  F.sai();
}
function lenha(F){
  F.em(-4.876,0,1.711,0,-.093);
  for(const v of D){
    bloco(F,escuro,.77*v,.565,0,.136,1.198,.227);
    bloco(F,nogueira,0,.069,.444*v,1.737,.179,.195);
  }
  for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
    const x=(i-(3-j)*.5)*.354,d=.615+.073*sin(i*5+j);
    F.em(x,.303+j*.288,0,PI/2).em(0,0,0,0,i*.87+j*.53);
    F.cor((i+j)%2?'704634':'69312b').lofa([[-.716+.029*cos(i*1.27+j),.194],[d,.194]],6);
    F.cor('e3a060').lofa([[d-.015,.145],[d+.017,.146]],6);
    F.sai().sai();
  }
  F.sai();
}
function ramo(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  pau(F,pinho,[0,.056,-.406],[0,-.269,0],.048,5);
  for(let i=0;i<5;i++){
    F.em(0,-.241,0,0,i*tau/5,0);
    F.cor(['65792f','8fa43d','3f7144'][i%3]).lofa([[-.593-.159*(i%2),.013,.015,0,.181],[-.383,.162,.079,0,.148],[-.203,.088,.054,0,.112],[0,.034]],4,{t1:0});
    F.sai();
  }
  torno(F,ouro,0,-.218,0,[[-.084,.093],[.034,.092]],6);
  F.sai();
}
// I • Abastecimento. Duas rodas por eixo com aro de ferro, cubo e chaveta.
function roda(F,x,z,s){
  F.em(x,.974,z,0,s===1?0:PI);
  arco(F,cedro,0,0,0,.748,.961,.236,16,0,tau,.04);
  arco(F,ferro,0,0,0,.925,.998,.262,16);
  arco(F,mel,0,0,.112,.774,.847,.046,16);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,0,i*PI/4);
    placa(F,i%2?mel:cedro,0,.12,[[-.066,.181],[.066,.181],[.049,.612],[.058,.81],[-.059,.81],[-.049,.612]]);
    prego(F,0,.878,.121,.042,ouro);
    F.sai();
  }
  F.em(0,0,0,PI/2);
  F.cor(nogueira).lofa([[-.206,.219],[.11,.241],[.21,.182]],10);
  F.cor(bronze,.38).lofa([[.101,.244],[.172,.25],[.225,.201]],10);
  F.cor(ferro,.45).lofa([[.218,.124],[.31,.11]],8);
  F.sai();
  pau(F,ouro,[0,-.147,.268],[0,.156,.268],.033,5);
  F.sai();
}
// Pano da capota esticado em nervuras, sanefa ondulada nos dois costados.
function capota(F){
  const x0=.801,dx=.456,n=6;
  const pt=(x,t,r,h=0)=>[x,2.454+sin(t)*r+h,cos(t)*r];
  for(let i=0;i<=n;i++){
    const x=x0+dx*i;
    if(i%2===0){
      const pontos=Array.from({length:13},(_,j)=>pt(x,j*PI/12,1.201));
      F.cor(cedro).curva(pontos,.074,6);
      for(const v of D)bloco(F,cedro,x,2.141,v*1.159,.151,.752,.134);
    }
    if(!i)continue;
    for(let j=0;j<12;j++){
      const a=PI*j/12,b=PI*(j+1)/12;
      for(const v of D){
        const r=v>0?1.266:1.249;
        const q=[pt(x-dx,a,r),pt(x,a,r),pt(x,b,r),pt(x-dx,b,r)];
        F.cor(v>0?(i%2?'c65534':'f2c883'):(i%2?'863c33':'b28353')).quad(...(v>0?q:q.reverse()));
      }
    }
    for(const v of D){
      F.em(x-dx*.5,2.454,v*1.263,0,v>0?0:PI);
      placa(F,i%2?'ab3e2d':'efb84f',0,.048,[[-.227,.024],[.227,.024],[.214,-.182],[0,-.302],[-.213,-.182]]);
      prego(F,0,-.171,.021,.039,i%2?ouro:cedro);
      F.sai();
    }
  }
}
function abobora(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  for(let i=0;i<8;i++){
    const t=i*tau/8;
    F.em(0,0,0,0,t);
    F.cor(i%2?'da6423':'ef8128').lofa([[-.016,.078,.111,0,.215],[.139,.146,.173,0,.24],[.406,.158,.204,0,.237],[.581,.078,.159,0,.192],[.614+.003*i,.062,.065,0,.124]],6,{t0:0});
    F.sai();
  }
  F.cor('dd6e27').lofa([[-.008,.252],[.201,.299],[.6265,.113]],8);
  F.cor('70632d').curva([[0,.354,0],[0,.666,0],[.108,.794,.016]],[.104,.072,.048],5);
  F.sai();
}
function repolho(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  F.cor('92b440').lofa([[-.01,.22],[.274,.378],[.497,.255],[.547,.132]],8);
  for(let i=0;i<6;i++){
    F.em(0,.056,0,0,i*tau/6);
    F.cor(i%2?'5f9936':'3f752f').lofa([[.014,.161,.112,0,.15],[.186,.226,.121,0,.279],[.318,.226,.072,0,.317],[.484+.056*sin(i),.04,.024,0,.327]],5,{t0:0});
    F.sai();
  }
  F.sai();
}
function saco(F,x,y,z,s,c='c6935e',aberto=false){
  F.em(x,y,z,0,0,0,s);
  const ponta=aberto?[[1.138,.472,.46,.035],[1.229,.57,.522,.062],[1.271,.479,.446,.057],[1.026,.428]]:[[1.173,.293,.266,.062],[1.412,.113,.12,.066],[1.576,.278,.23,.127]];
  F.cor(c).lofa([[-.045,.433],[.214,.606],[.793,.598,.54,-.062],...ponta],9);
  if(aberto){
    F.cor('594134').lofa([[.967,.461],[1.139,.454,.463,.027]],9);
    F.cor(cal).lofa([[1.128,.484,.481,.044],[1.192,.545,.503,.057]],9,{t0:0,t1:0});
  }else{
    torno(F,nogueira,.062,1.354,0,[[-.033,.183],[.059,.181]],8);
    F.cor(cedro).curva([[.101,1.379,.119],[.225,1.294,.152],[.276,1.077,.297]],.031,5);
  }
  // Emenda costurada e faixa de tecido.
  F.cor(mel).curva([[.296,.169,.498],[.23,.722,.474],[.245,1.039,.368]],.028,4);
  F.sai();
}
function cenouras(F,x,y,z,t){
  F.em(x,y,z,0,t);
  for(let i=-1;i<=1;i++){
    F.em(i*.19,.109,.022*i,1.436,.205*i,0);
    F.cor(i===0?'f98221':'d95821').lofa([[-.32,.103],[-.239,.126],[.338,.021]],6);
    for(let j=-1;j<=1;j++)F.cor(j===1?'809c32':'5d8226').curva([[0,-.287,0],[j*.04,-.443,.05],[j*.145,-.604,.026]],[.031,.066,.012],4);
    F.sai();
  }
  F.sai();
}
function carroca(F){
  // Chassi e varais do carro estacionado.
  const eixos=[-.893,2.45];
  for(const x of eixos){
    pau(F,ferro,[x,.974,-1.66],[x,.974,1.66],.132,8);
    bloco(F,escuro,x,1.05,0,.427,.284,2.52);
    for(const v of D)roda(F,x,v*1.514,v);
  }
  for(const v of D){
    bloco(F,nogueira,.869,1.219,.803*v,5.365,.271,.211);
    F.em(-2.584,.886,.836*v,0,0,.208);
    caixa(F,cedro,0,0,0,2.572,.198,.179);
    for(const d of D)bloco(F,ferro,d*.915,0,0,.17,.232,.207);
    F.sai();
    bloco(F,escuro,-2.503,.443,.849*v,.142,.983,.12);
  }
  bloco(F,mel,-3.652,.686,0,.137,.185,1.973);
  bloco(F,cedro,.87,1.368,0,5.351,.175,2.258);
  for(const v of D){
    for(let j=0;j<3;j++){
      const y=1.561+j*.24;
      taipal(F,y,j,v);
    }
    bloco(F,pinho,.87,2.14,v*1.114,5.484,.104,.159);
    for(const x of [-1.672,-.162,.775,2.592,3.416]){
      bloco(F,nogueira,x,1.771,v*1.194,.175,.864,.104);
      F.em(x,1.787,v*1.245,0,v<0?PI:0);
      for(const d of D)prego(F,0,d*.241,0,.044);
      F.sai();
    }
  }
  // Caixotes cheios até acima dos taipais.
  bloco(F,'78452e',-.427,1.702,0,2.251,.518,1.991);
  for(const v of D)for(let j=0;j<3;j++)bloco(F,j%2?mel:cedro,-.46,1.604+j*.265,v*.985,2.433,.22,.139);
  for(const [x,z,s] of [[-1.17,.491,1.066],[-.39,.477,.918],[-1.109,-.371,.976],[-.709,.032,1.131]])
    abobora(F,x,x===-.709?2.427:1.961,z,s);
  cenouras(F,-.123,1.96,-.421,.806);
  F.em(-.104,2.486,.776,1.16,-.28,.249);cenouras(F,0,0,0,0);F.sai();
  repolho(F,.423,1.95,.528,.942);
  repolho(F,.541,1.951,-.367,.853);
  repolho(F,.199,2.344,.159,.846);
  saco(F,1.302,1.463,.485,.891);
  saco(F,1.554,1.46,-.427,.939,'b2764c');
  saco(F,2.259,1.474,.486,.88,'dbb777');
  saco(F,2.672,1.482,-.394,1.125);
  saco(F,3.092,1.461,.589,.737,'ad7753');
  capota(F);
  bloco(F,nogueira,-1.674,2.582,1.098,.164,1.521,.169);
  bloco(F,mel,-1.931,3.27,1.107,.829,.117,.164);
  barra(F,cedro,-2.08,3.264,-1.701,2.932,1.11,.094,.128);
  lanterna(F,-2.219,3.229,1.113,.888);
  for(const v of D){
    F.em(.173,1.757,1.309*v,0,v<0?PI:0);
    placa(F,'704339',0,.105,[[-.448,-.32],[.448,-.32],[.448,.293],[0,.422],[-.448,.293]],.074);
    sinal(F,0,-.062,.054,.37,ouro);
    F.sai();
  }
}
function taipal(F,y,j,v){
  bloco(F,[cedro,'975437',mel][j],.873,y,v*1.095,5.296,.221,.118);
  bloco(F,j%2?cedro:mel,.869+v*2.656,y,0,.116,.21,2.203);
}
// II • A oficina. A mesma ordem lacrada aparece no cavalete e na mesa.
const tinta='2f2142', lacre='bd2e32', marfim='ffdd96', musgo='90b640';
function documento(F,x,y,z,s,rx,rz,ouroFresco=false,frota=false){
  F.em(x,y,z,rx,0,rz,s);
  placa(F,marfim,0,.032,[[-.664,-.817],[.465,-.834],[.651,-.739],[.67,.868],[-.639,.884]]);
  bloco(F,'ac6c42',0,.665,.019,1.132,.047,.015);
  if(frota){
    placa(F,tinta,.023,.026,[[-.515,.049],[.469,.054],[.311,-.083],[-.368,-.069]]);
    bloco(F,tinta,-.062,.348,.019,.039,.569,.02);
    placa(F,verde,.018,.018,[[-.019,.599],[-.018,.13],[.4,.133]]);
    placa(F,lona,.019,.016,[[-.132,.511],[-.364,.147],[-.124,.147]]);
  }else for(let i=0;i<5;i++){
    const w=[.911,1.084,.674,.959,.813][i];
    bloco(F,'875746',-.529+w*.5,.481-i*.104,.018,w,.036,.017);
  }
  // Rubrica abstrata e lacre, sem texto em imagem.
  F.cor(tinta).curva([[-.519,-.433,.016],[-.26,-.161,.026],[-.335,-.486,.022],[-.154,-.33,.028],[-.106,-.432,.026],[.096,-.341,.022]],.026,4);
  barra(F,tinta,-.512,-.543,.158,-.461,.018,.032,.024);
  for(const v of D){
    placa(F,'942c33',.03+.006*v,.032,[[.364+.026*v,-.394],[.467+.022*v,-.401],[.488+.154*v,-.948+.097*v],[.343+.113*v,-.9+.071*v]]);
  }
  F.em(.389,-.411,.053,PI/2);
  F.cor(lacre).lofa([[-.043,.207],[.026,.224],[.079,.183]],11);
  F.cor('e86439').lofa([[.066,.136],[.095,.141]],9);
  F.sai();
  F.em(.389,-.411,.153,0,0,.79);
  bloco(F,ouroFresco?ouro:lacre,0,0,0,.131,.131,.034);
  F.sai().sai();
}
function carimbo(F,x,y,z,s,c){
  F.em(x,y,z,0,0,0,s);
  F.cor(bronze,.37).lofa([[-.018,.246],[.114,.257],[.201,.105]],8);
  F.cor(c).lofa([[.162,.108],[.328,.079],[.617,.191],[.723,.168],[.764,.08]],8);
  F.cor(ouro,.39).lofa([[.186,.116],[.24,.125]],8);
  F.sai();
}
function pergaminho(F,x,y,z,s,t){
  F.em(x,y,z,0,t,PI/2,s);
  F.cor(marfim).lofa([[-.753,.133],[.773,.133]],8);
  F.cor(lacre).lofa([[-.116,.146],[.099,.146]],8);
  for(const v of D)torno(F,'a77755',0,v*.759,0,[[-.021,.082],[.026,.082]],6);
  F.sai();
}
function tinteiro(F,x,y,z){
  F.em(x,y,z);
  F.cor(tinta,.32).lofa([[-.02,.346],[.116,.402],[.423,.376],[.574,.218],[.701,.222]],8,{e:4});
  F.cor('6651a9',.18).lofa([[.139,.41],[.362,.395]],8,{e:4,t0:0,t1:0});
  F.cor(ouro,.32).lofa([[.57,.239],[.7,.246],[.727,.156]],8);
  F.cor(breu).lofa([[.716,.166],[.735,.169]],8);
  F.em(0,.668,0,.083,.126,-.132);
  // Pena talhada com reentrâncias no vexilo.
  const r=y=>.129*y*y-.138*y;
  const p=(y,u,h)=>[r(y)+u,y,h];
  const a=[[.424,.024],[.759,.177],[1.051,.278],[1.083,.207],[1.174,.291],[1.588,.315],[1.629,.212],[1.791,.231],[2.256,.022]];
  for(const v of D){
    for(let j=1;j<a.length;j++){
      const [y,w]=a[j-1],[h,d]=a[j];
      const pt=[p(y,0,.047),p(y,v*w*(v===1?.72:1),-.038),p(h,v*d*(v===1?.72:1),-.038),p(h,0,.047)];
      F.cor(j>=7?'39bba5':v===1?'a2f1cc':'ecffe3').quad(...(v===1?pt:pt.reverse()));
      F.cor('427991').quad(...pt.reverse().map(([x,y,z])=>[x,y,z-.007]));
    }
  }
  const spine=[[0,0,.044],...a.map(([y])=>p(y,0,.048))];
  F.cor(ouro).curva(spine,t=>.041-.032*t,5);
  F.sai().sai();
}
function vela(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  F.cor(bronze,.32).lofa([[-.012,.259],[.107,.169],[.318,.069],[.441,.219],[.49,.228]],8);
  F.cor(marfim).lofa([[.466,.134],[1.112,.118]],8);
  F.cor('ff9326',0,1.31).lofa([[1.093,.05],[1.223,.118],[1.524,.016,.012,.044]],6);
  F.sai();
}
function fungo(F,x,y,z,s,t,c,b,pend=.112){
  F.em(x,y,z,0,t,pend,s);
  F.cor('eac592').lofa([[-.117,.15],[.265,.12],[.473,.079,.112,.081],[.677,.131,.132,.096]],6);
  F.em(.099,.56,0,.106,0,.071);
  F.cor(b,0,.22).lofa([[0,.152],[.068,.389],[.104,.456]],8,{t1:0});
  F.cor(c).lofa([[.078,.47],[.169,.413],[.312,.251],[.368,.103]],8,{t0:0});
  F.sai().sai();
}
function carga(F,x,y,z,s,c){
  saco(F,x,y,z,s,c,true);
  F.em(x,y,z,0,0,0,s);
  for(const [u,v,d,k] of [[.124,.249,.401,.112],[-.159,-.167,.489,.318],[.247,-.115,.52,-.221],[-.219,.168,.334,.46],[.025,.037,.631,.181]])
    fungo(F,u,1.063,v,d,k*5,d>.45?'a64e30':'d5863c',marfim,k);
  F.sai();
}
function caixote(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  bloco(F,nogueira,0,.558,0,1.391,1.188,1.201);
  for(let i=0;i<5;i++)bloco(F,i%2?mel:cedro,(i-2)*.267,.589,.602,.254,1.027,.08);
  for(const v of D){
    bloco(F,cedro,0,.571+v*.518,0,1.508,.163,1.368);
    bloco(F,mel,v*.66,.55,.61,.132,1.181,.14);
  }
  barra(F,mel,-.589,.089,.589,1.044,.675,.164,.084);
  F.sai();
}
function prensa(F){
  // Prensa de lacres, fuso exposto preso ao travessão e bandeja de latão.
  F.em(-3.445,0,.012);
  caixa(F,escuro,0,.584,0,2.311,1.332,1.786,.063);
  for(const v of D){
    caixa(F,cedro,0,.612+v*.286,.904,2.122,.519,.153,.038);
    arco(F,ouro,0,.561+v*.286,1.025,.109,.146,.056,9);
    prego(F,0,.692+v*.286,.993,.061);
  }
  caixa(F,mel,0,1.296,0,2.538,.234,1.986);
  caixa(F,ferro,0,1.487,0,1.943,.178,1.503,.028,.24);
  for(const v of D){
    caixa(F,nogueira,v*.91,2.683,0,.334,2.674,.422,.061);
    for(const j of D)caixa(F,bronze,v*.91,2.782+j*.834,0,.38,.153,.447,.026,.31);
    torno(F,ouro,v*.91,3.939,0,[[.019,.166],[.225,.204],[.411,.035]],6,.3);
  }
  caixa(F,cedro,0,3.902,0,2.619,.477,.661,.086);
  for(const v of D)prego(F,v*.91,3.89,.335,.111);
  F.cor(ferro,.29).lofa([[2.084,.211],[4.718,.196]],10);
  const rosca=[];
  for(let i=0;i<=72;i++){
    const a=tau*i/10;
    rosca.push([sin(a)*.221,2.227+i*.021,cos(a)*.221]);
  }
  F.cor(bronze,.38).curva(rosca,.05,4);
  F.cor(bronze,.32).lofa([[1.922,.528],[2.031,.538],[2.322,.235]],10);
  F.cor(ouro,.36).lofa([[1.887,.536],[1.981,.559]],10);
  F.cor(ouro,.43).lofa([[4.065,.287],[4.235,.328],[4.312,.211]],10);
  F.cor(mel).lofa([[4.296,.217],[4.681,.284],[4.776,.106]],8);
  pau(F,pinho,[-1.117,4.507,0],[1.117,4.507,0],.096,8);
  for(const v of D)torno(F,bronze,v*1.111,4.509,0,[[-.131,.087],[0,.178],[.153,.073]],8,.31);
  documento(F,.022,1.588,.003,.954,-PI/2,.072);
  F.sai();
}
function copista(F){
  prensa(F);
  // Balcão de trabalho e painel com os dois despachos, ambos com a rubrica de Lia.
  F.em(.309,0,0);
  for(const v of D){
    for(const u of D){
      const h=u===1?1.43:4.358;
      caixa(F,nogueira,v*2.118,h*.5-.029,u*.893,.252,h+.116,.278);
      bloco(F,bronze,v*2.118,.208,u*.893,.277,.175,.29);
    }
    bloco(F,cedro,v*2.119,.468,0,.197,.237,1.872);
    barra(F,cedro,1.278*v,1.34,2.086*v,.611,.867,.184,.216);
  }
  bloco(F,escuro,0,.464,-.845,4.321,.24,.263);
  caixa(F,nogueira,0,1.217,0,4.73,.327,2.389);
  caixa(F,mel,0,1.429,0,4.878,.187,2.526);
  for(let i=0;i<5;i++)bloco(F,i%2?'764237':'844934',0,2.943+i*.303,-.914,4.28,.284,.161);
  caixa(F,nogueira,0,4.411,-.927,4.734,.244,.427);
  for(const v of D){
    bloco(F,mel,v*2.112,4.316,-.381,.145,.159,1.36);
    lanterna(F,v*2.11,4.252,.179,.939);
    documento(F,v*.682,3.579,-.818,.833,-.007,v===1?.091:-.123,true,v===1);
    prego(F,v*.681,4.204,-.794,.062,lacre);
  }
  // Livro em cavalete, rubrica repetida, selos e tinta à mão.
  pano(F,.208,1.552,1.292,1.753,1.187,verde);
  F.em(.165,1.66,.103,-.953,.061);
  caixa(F,escuro,0,.747,0,1.573,1.788,.157);
  documento(F,0,.777,.093,.951,0,.026,true);
  bloco(F,bronze,0,-.024,.083,1.749,.164,.224);
  F.sai();
  tinteiro(F,1.43,1.522,.483);
  for(let i=0;i<3;i++)carimbo(F,-1.761+i*.468,1.52,.836,.872-.13*(i%2),[lacre,verde,escuro][i]);
  vela(F,-1.884,1.521,-.232,.872);
  pergaminho(F,-1.184,1.645,.031,.729,-.119);
  pergaminho(F,-1.196,1.645,.286,.669,-.136);
  pergaminho(F,-1.213,1.808,.181,.669,-.132);
  // Ordens em trânsito: o alto da folha repousa na escrivaninha, a dobra cai sobre a toalha.
  bloco(F,marfim,.181,1.599,.956,1.011,.056,.884);
  documento(F,.181,1.006,1.382,.769,.011,.009);
  pergaminho(F,.181,1.731,1.009,.864,.033);
  for(const v of D){
    bloco(F,cedro,.165+v*.55,1.902,-.813,.14,.842,.148);
    prego(F,.181+v*.419,1.431,1.397,.039,bronze);
  }
  F.sai();
  caixote(F,3.765,0,-1.086,1.239);
  carga(F,3.787,1.432,-1.111,1.426,'b47a49');
  saco(F,3.947,.024,.311,1.088,'dca466');
  carga(F,3.154,.027,1.248,.989,'c79557');
  carga(F,4.232,.027,1.457,.922,'af7241');
}
// III • Atrás da porta de serviço. Equipamento em suportes de madeira, com a haste
// do cavalete exposta entre as peças vazias. Latão manchado, azinhavre e fungos.
const liga='415559',sombra='233138',patina='427968',latão='c28740',borda='eda94a',ferrugem='92422f',
      liquen='aeca4a',lima='cdfc7a',folha='6d9237';
function limo(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  for(let i=0;i<5;i++){
    const d=.178+.071*cos(34*i);
    F.em(.206*(i-2),.074*sin(17*i),.031*cos(23*i),.115,0,.216*sin(i));
    F.cor([folha,'4b752d',musgo,'659637','90a92c'][i]).lofa([[-d-(i%2?.1:.036),.038],[-.034,d*.808],[.108,d],[d+.092,.086]],5);
    F.sai();
  }
  F.sai();
}
function colônia(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  limo(F,0,0,.055,1.081);
  fungo(F,-.036,.044,0,1.135,.469,'1ca07a',lima,.134);
  fungo(F,.213,.061,.262,.747,-.285,'58b754',lima,-.36);
  fungo(F,-.39,.047,.301,.495,.21,liquen,lima,.332);
  F.sai();
}
function escudo(F,x,z,t){
  F.em(x,0,z,0,t);
  bloco(F,escuro,0,.115,0,1.474,.344,1.277);
  bloco(F,cedro,0,1.592,-.326,.244,2.814,.258);
  for(const v of D){
    barra(F,mel,.092*v,1.184,.63*v,.189,-.355,.159,.154);
    bloco(F,latão,.426*v,.473,.122,.135,.452,.69);
    prego(F,.426*v,.497,.459,.052);
  }
  bloco(F,nogueira,0,2.73,-.24,1.347,.274,.344);
  // Escudo de pavês. Costelas de bronze fecham o contorno do ferro.
  F.em(0,.349,.264,-.125);
  const sil=[[-.412,.208],[-.827,.664],[-1.034,3.107],[-.631,3.346],[0,3.925],[.636,3.346],[1.034,3.107],[.825,.664],[.412,.208],[0,-.059]];
  const recorte=(s,q=0)=>sil.map(([a,h])=>[a*s,(h-1.898)*s+1.898+q]);
  placa(F,sombra,0,.263,sil,.043,.23);
  placa(F,latão,.123,.134,recorte(.966),.047,.37);
  placa(F,'1f3b40',.191,.083,recorte(.876),.035,.23);
  for(const v of D){
    const p=[[.048,.32],[.602,.862],[.789,2.929],[.059,3.386]];
    placa(F,v===1?liga:patina,.237,.058,p.map(([u,h])=>[v*u,h]),.021,.21);
    for(let i=0;i<3;i++)prego(F,v*(.76+.048*i),1.125+i*.786,.185,.065,borda);
    for(const d of D)barra(F,latão,v*.379,1.923+d*.396,v*.735,1.923+d*1.047,.26,.067,.065);
  }
  placa(F,latão,.289,.096,[[0,.272],[-.132,1.591],[-.091,2.936],[0,3.55],[.106,2.941],[.132,1.599]],.054,.31);
  F.em(0,1.904,.272,PI/2);
  F.cor(bronze,.24).lofa([[-.011,.648],[.117,.688],[.167,.61]],10);
  F.cor(sombra).lofa([[.138,.578],[.19,.532]],10);
  F.sai();
  // O emblema invertido lembra as lamelas de um chapéu de cogumelo.
  F.em(0,1.979,.465,0,0,PI);sinal(F,0,0,0,.48,liquen);F.sai();
  limo(F,-.518,3.291,.173,.624);
  limo(F,.726,.613,.186,.517);
  F.sai();
  colônia(F,-.418,.253,.487,.556);
  F.sai();
}
function peitoral(F){
  // Cavalete e base de pedra.
  torno(F,'47414a',0,0,0,[[-.111,1.339],[.182,1.339],[.28,1.196]],10);
  torno(F,'826451',0,0,0,[[.244,1.196],[.368,1.257],[.407,1.174]],10);
  caixa(F,nogueira,0,1.011,0,.331,1.314,.312);
  for(const v of D)barra(F,cedro,.811*v,.384,.061*v,1.188,-.007,.161,.246);
  caixa(F,cedro,0,3.293,0,.249,4.224,.221);
  caixa(F,mel,0,3.816,0,2.782,.235,.211);
  F.cor(bronze,.24).lofa([[1.121,.238],[1.322,.231]],8);
  // Fitões gastos por baixo do saiote.
  for(const v of D)placa(F,v>0?lona:'6d2f29',.42,.086,[[v*.059,1.773],[v*.353,1.752],[v*.354,.78],[v*.04,1.077]]);
  F.cor(sombra,.23).lofa([[1.497,1.151,.707],[2.447,.786,.567],[3.146,.798,.518],[3.761,1.044,.597],[4.156,.639,.498]],10);
  for(let i=0;i<3;i++){
    const h=1.392+i*.311,r=1.287-i*.113,d=r*.631;
    F.cor([liga,'3b535c',patina][i],.39).lofa([[h,r,d],[h+.353,r-.121,d-.073]],10,{t0:0,t1:0});
    F.cor(i===0?latão:bronze,.28).lofa([[h-.027,r+.028,d+.022],[h+.066,r+.015,d+.014]],10);
  }
  F.cor(nogueira).lofa([[2.274,.979,.626],[2.646,.926,.585]],10);
  for(const d of D){
    for(const h of [2.346,2.568])prego(F,d*.451,h,.505,.061,ouro);
    barra(F,latão,d*.744,2.666,.134*d,2.33,.556,.064,.104);
  }
  F.em(0,2.439,.616,0,0,.786);
  caixa(F,borda,0,0,0,.438,.431,.126,.024,.35);
  bloco(F,patina,0,0,.063,.248,.248,.062);
  F.sai();
  // Corselete facetado com gola de metal dobrada e uma das ombreiras carcomida.
  F.cor(liga,.4).lofa([[2.631,.852,.612],[3.061,1.069,.687],[3.712,1.19,.841],[4.106,.902,.614],[4.329,.58,.398]],10);
  F.cor(latão,.31).lofa([[2.605,.901,.638],[2.743,.949,.664]],10,{t0:0,t1:0});
  F.cor(sombra,.32).lofa([[4.042,.744,.677],[4.409,.827,.591],[4.441,.53,.462],[4.206,.491,.418]],10);
  F.cor(borda,.42).lofa([[4.314,.828,.627],[4.426,.868,.638],[4.472,.701,.519]],10,{t0:0,t1:0});
  for(const v of D){
    F.em(v*1.132,0,0,0,0,-v*.073);
    for(let i=0;i<3;i++){
      const h=3.25+i*.329,r=.46+.083*i;
      F.cor([sombra,liga,patina][i],.41).lofa([[h,r,.536+i*.09],[h+.216,r*.959,.467+i*.108],[h+.524,r*.411,.319]],8);
      F.cor(i===2?latão:bronze,.32).lofa([[h-.013,r+.041,.575+i*.096],[h+.114,r+.006,.562+i*.096]],8);
    }
    F.sai();
    F.cor(latão,.28).curva([[v*1.047,3.838,.413],[v*.648,3.468,.711],[0,2.971,.694]],.073,5);
    F.cor(v>0?'b9954d':'ac7740',.36).curva([[v*.19,4.076,.599],[v*.911,3.819,.593],[v*.596,3.649,.719]],.055,5);
  }
  F.em(0,3.557,.714,PI/2);
  F.cor(bronze,.32).lofa([[-.147,.552],[.122,.589],[.21,.486]],8);
  F.cor(sombra,.33).lofa([[.173,.454],[.245,.433]],8);
  F.sai();
  F.em(0,3.612,.963,0,0,PI);sinal(F,0,0,0,.414,liquen);F.sai();
  colônia(F,-.928,4.392,.034,.783);
  limo(F,1.432,4.164,.314,.724);
  limo(F,.465,1.49,.665,.59);
  colônia(F,.48,.391,.611,.679);
  elmo(F);
}
function elmo(F){
  F.em(0,4.762,0);
  F.cor(sombra,.25).lofa([[0,.576,.491],[.399,.661,.638],[1.016,.591,.576],[1.268,.263,.341]],10);
  F.cor(liga,.31).lofa([[-.021,.526,.449],[.419,.694,.723],[.64,.675,.667]],10);
  F.cor(latão,.32).lofa([[-.064,.545,.479],[.056,.605,.561]],10);
  F.cor(patina,.31).lofa([[.876,.813,.8],[1.069,.729,.643],[1.395,.389,.457],[1.512,.086,.214]],10);
  F.cor(borda,.42).lofa([[.814,.826,.805],[.922,.834,.842]],10);
  F.cor(breu).lofa([[.623,.692,.699],[.872,.728,.696]],10);
  for(const v of D){
    for(let i=0;i<3;i++){
      const x=v*(.141+i*.104);
      barra(F,breu,x,.459,x*.764,.201,.634-i*.038,.049,.083);
    }
    F.em(v*.651,.682,0,0,v*PI/2);
    prego(F,0,0,.044,.151,latão);
    F.sai();
    placa(F,latão,.133,.204,[[v*.547,.819],[v*.947,1.135],[v*.888,1.578],[v*.708,1.299],[v*.497,1.21]],.086,.38);
  }
  placa(F,latão,.739,.113,[[-.143,1.02],[0,1.337],[.143,1.02],[.082,.608],[0,.529],[-.082,.608]],.064,.38);
  prego(F,0,.919,.79,.086,liquen);
  limo(F,-.45,1.022,.524,.43);
  F.sai();
}
function avental(F){
  F.em(3.498,4.751,-.396,0,.016,-.028);
  F.cor(pinho).curva([[-.366,-.781,.002],[-.28,-.299,.016],[0,-.041,.051],[.331,-.351,.016],[.366,-.781,.002]],.052,5);
  placa(F,'c95031',0,.07,[[-.371,-.67],[.37,-.67],[.412,-1.174],[.639,-1.666],[-.61,-1.661],[-.357,-1.273]]);
  // Saia em pregas e faixa abotoada.
  F.em(0,-1.56,0);
  const pt=(i,h)=>[(i/10-.5)*(1.246+.121*h),-h+.038*cos(1.33*i)*h,.089+.061*sin(i*2)+h*.071];
  for(let i=0;i<10;i++){
    for(const [a,b,c] of [[0,1.571,'ae4231'],[1.571,1.69,cal],[1.69,1.86,'b6482e']]){
      const p=[pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a)];
      F.cor(i===1||i===8?latão:c).quad(...p);
      F.cor('712c2b').quad(...p.reverse().map(([x,y,z])=>[x,y,z-.008]));
    }
  }
  bloco(F,nogueira,0,-.057,.053,1.336,.166,.236);
  for(const v of D){
    prego(F,v*.49,-.062,.183,.054);
    F.cor(mel).curva([[.613*v,-.023,.061],[.743*v,-.13,-.162],[.685*v,-.526,-.209]],.057,4);
  }
  F.sai();
  sinal(F,0,-1.172,.037,.327,marfim);F.sai();
}
function cabide(F,v){
  const h=v>0?4.874:6.167;
  for(const x of [1.945,4.087]){
    caixa(F,escuro,x*v,h*.5-.021,-1.611,.241,h+.246,.264);
    bloco(F,cedro,x*v,.082,-1.611,.406,.342,1.371);
    barra(F,nogueira,x*v,h-.671,(x+(x>3?-.632:.632))*v,h,-1.601,.188,.211);
  }
  caixa(F,cedro,v*3.046,h,-1.573,2.603,.256,.331);
  for(const x of [1.945,4.087])prego(F,v*x,h,-1.394,.071,bronze);
}
function armaria(F){
  cabide(F,-1);cabide(F,1);
  F.em(-.603,0,.072);peitoral(F);F.sai();
  escudo(F,-3.234,.252,.177);
  escudo(F,1.904,.492,-.135);
  // O caldeirão velho está pendurado por uma alça. Serve como par do avental.
  bloco(F,ferro,-3.123,6.101,-.981,.137,.126,1.536);
  pau(F,bronze,[-3.123,6.201,-.341],[-3.123,5.957,-.341],.065,6);
  F.em(-3.123,3.753,-.359,0,.031,0,.624);
  panela(F);
  arco(F,ferro,0,2.071,0,1.517,1.623,.145,12,0,PI);
  F.sai();
  bloco(F,ferro,3.498,4.762,-.956,.121,.115,1.431);
  prego(F,3.498,4.76,-.213,.093);
  avental(F);
  colônia(F,3.371,.039,.634,1.003);
  colônia(F,3.919,.043,.036,.597);
  colônia(F,-1.896,.032,1.164,1.143);
  colônia(F,1.189,.023,1.259,.841);
}
// pecas
B.MARCOS.x10=function(cen,F,p){
  if(p.k==='cozinha')cozinha(F,p);
  else if(p.k==='carroca')carroca(F);
  else if(p.k==='copista')copista(F);
  else if(p.k==='armaria')armaria(F);
};
})(BT);
