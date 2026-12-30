// Qassirah · X14. Medidas locais em metros. O lote é orientado pela rua.
// PROPOSTA · Triagem, observação e cisterna da crônica do Sino Âmbar.
(function(B){
'use strict';
const {PI,sin,cos}=Math, dois=[-1,1], tau=2*PI;
const cal='fff0cd', adobe='e5b683', siena='b36b4e', escuro='4b3032',
 madeira='814832', azul='194158', esmalte='16777e', vidro='64cebd',
 bronze='b6652d', lat='eeac51', ouro='ffd57f', tinta='282635';
const bloco=(F,c,x,y,z,w,h,d,b=.035,m=0,l=0,tx=1,tz=tx)=>
 F.em(x,y,z).cor(c,m,l).caixa(w,h,d,Math.min(b,w*Math.min(1,tx)*.21,d*Math.min(1,tz)*.21),tx,tz).sai();
const tubo=(F,c,p,r=.04,n=6,m=0,l=0)=>F.cor(c,m,l).curva(p,r,n);
const disco=(F,c,x,y,z,r,d,m=0,l=0,n=12)=>
 F.em(x,y,z,PI/2).cor(c,m,l).lofa([[-d/2,r*.91],[-d*.31,r],[d*.3,r],[d/2,r*.91]],n).sai();
const placa=(F,c,x,y,z,pts,d,b=.09,m=0,l=0)=>F.em(x,y,z).cor(c,m,l).chapa(pts,d,b).sai();
const diam=(F,c,x,y,z,w,h,d=.095,l=0)=>placa(F,c,x,y,z,[[-w,0],[0,h],[w,0],[0,-h]],d,.16,.16,l);
// Perfil aberto do arco. As quatro superfícies de cada aduela se encontram pelas arestas.
function arco(F,dentro,fora,z,d,paleta){
  const pt=([x,y],s)=>[x,y,z+d*s*.5];
  for(let i=0;i<dentro.length-1;i++){
    const [a,b,c,e]=[dentro[i],dentro[i+1],fora[i+1],fora[i]];
    F.cor(paleta[i%paleta.length]);
    F.quad(pt(a,1),pt(b,1),pt(c,1),pt(e,1));
    F.quad(pt(a,-1),pt(e,-1),pt(c,-1),pt(b,-1));
    F.quad(pt(a,1),pt(a,-1),pt(b,-1),pt(b,1));
    F.quad(pt(e,1),pt(c,1),pt(c,-1),pt(e,-1));
  }
}
// Um fragmento cresce até atravessar o Poço. O mesmo corte partido marca as três escalas.
function lasca(F,altura,r){
  const R=[[0,.27,.07],[.17,.76,0],[.42,1,-.08],[.76,.81,.12],[.88,.51,.28],[1,0,.48]];
  const pal=['654fc7','3c359d','60368a','9465df','3c50ae','8ca9ff','40cddd'];
  F.lofa(R.map(([t,a,b])=>[altura*t,r*a,r*.78*a,r*b,0]),7,
    {meio:0,t1:0,cores:(j,i)=>[j===4?(i%2?'a3ffef':'72d4ff'):pal[(i+(j===0?2:0))%7],.17,j>2 ? .53:.25]});
}
// Sino oco com aba em boca de trompa, badalo e freio de corda.
function sino(F,p){
  p.sino={x:0,y:4.68,z:1.2};
  F.em(0,4.68,1.2);
  const volta=[
    [-1.09,1.39],[-1.13,1.55],[-1.06,1.62],[-.96,1.62],[-.91,1.51],
    [-.78,1.38],[-.68,1.34],[-.65,1.39],[-.58,1.36],[-.54,1.28],
    [-.22,1.15],[.44,1.02],[.5,1.07],[.59,1.07],[.64,1.01],
    [.83,.98],[1,.87],[1.16,.54],[1.19,.22],[1.03,.21],[.91,.64],
    [.68,.81],[-.19,.97],[-.73,1.19],[-1.09,1.39]
  ];
  F.lofa(volta,20,{t0:0,t1:0,cores:j=>j>=18?['693323',.28]:
    [1,2,7,12,16].includes(j)?['ffbf42',.32,.56]:
    [0,4,6,11,14].includes(j)?[bronze,.5]:['f3911c',.45,.16]});
  for(let i=0;i<10;i++){
    F.em(0,0,0,0,tau*i/10);
    F.em(0,0,1.085,-.185);
    diam(F,'913911',0,.01,.005,.184,.312,.111);
    diam(F,ouro,0,.01,.069,.097,.188,.067,.5);
    F.sai().sai();
  }
  F.cor(escuro,.34).lofa([[-1.59,.088],[-1.54,.26],[-1.32,.33],[-1.14,.23],[-1.06,.107],[1.3,.089]],10);
  F.cor(lat,.42,.22).lofa([[-1.5,.291],[-1.41,.34],[-1.31,.343]],10);
  F.cor(bronze,.43).lofa([[1.12,.43],[1.29,.37],[1.36,.18],[1.68,.16]],10);
  jugo(F);
  F.sai();
  tubo(F,'d59b55',[[1.57,6.27,1.2],[1.66,4.41,1.47],[1.79,2.65,1.81],[2.3,1.4,2.14],[2.43,1.23,2.18]],.061,6);
  gancho(F);
}
function jugo(F){
  bloco(F,escuro,0,1.59,0,5.32,.39,.46,.065);
  for(const s of dois){
    bloco(F,bronze,s*.61,1.59,0,.22,.48,.55,.041,.52);
    disco(F,ouro,s*.61,1.59,.277,.08,.069,.27);
    tubo(F,madeira,[[s*2.48,.37,0],[s*1.46,1.59,0]],.116,6);
    disco(F,bronze,s*2.29,1.57,.06,.254,.56,.4);
  }
}
function gancho(F){
  tubo(F,escuro,[[2.45,1.26,1.8],[2.45,1.26,2.42]],.105,6);
  disco(F,bronze,2.45,1.26,2.43,.149,.097,.4);
}
// Artilheiro da crônica, desarmado, de vigia. Uma luneta fechada pende da bandoleira.
function artilheiro(F){
  const pele='a95d3d',luva='6e4237',farda='2d516a',couro='623632';
  F.em(3.82,0,2.01,0,-.47,0,1.24);
  for(const s of dois){
    F.em(.159*s,0,.061*s,0,.18*s);
    bloco(F,couro,0,.074,.047,.248,.195,.409,.045);
    F.cor(couro).lofa([[.085,.129,.139],[.38,.105,.124],[.438,.15,.147]],7,{e:4});
    F.cor(farda).lofa([[.41,.129,.129],[.57,.163,.161],[.83,.153,.172]],7,{e:3.5});
    F.sai();
  }
  F.cor(farda).lofa([[.59,.364,.26],[.89,.29,.225],[1.34,.363,.22],[1.41,.226,.193]],8,{e:4});
  F.cor(couro).lofa([[.846,.319,.25],[.966,.32,.243]],8,{e:4});
  bloco(F,lat,0,.9,.253,.16,.108,.04,.013,.4);
  tubo(F,bronze,[[.26,1.37,.12],[.081,1.19,.236],[-.259,.92,.185]],.075,6);
  tubo(F,couro,[[-.18,.744,.237],[.323,1.02,.232]],.069,8);
  tubo(F,lat,[[.19,.949,.232],[.339,1.035,.232]],.087,8,.49);
  // Manto de viagem dobrado nas costas.
  F.cor('79838c').manto([[1.38,.405,.253],[1.06,.443,.34],[.5,.474,.397,0,-.085]],1.2,5.09,8,{dentro:cal,barra:t=>.048*cos(t*5*PI)});
  for(const s of dois){
    const cot=[.46*s,1.038,.077],mao=s===1?[.2,1.172,.325]:[-.384,.702,.257];
    tubo(F,farda,[[s*.265,1.29,0],cot,mao.map((v,i)=>v*.81+cot[i]*.19)],[.158,.139,.107],7);
    tubo(F,lat,[[.338*s,1.313,0],[.397*s,1.227,.017]],.176,7,.24);
    F.em(...mao).cor(luva).bola(.115,.135,.115,7,4,{liso:0}).sai();
  }
  F.cor(cal).lofa([[1.28,.208,.218,0,.066],[1.38,.397,.258],[1.475,.259,.217]],8);
  F.em(0,1.405,0,0,.21);
  F.cor(pele).lofa([[.003,.143,.134],[.108,.227,.216],[.381,.248,.211],[.49,.166,.165]],8,{e:4});
  F.cor('3b282b').lofa([[.031,.117,.11,0,.089],[.085,.229,.187,0,.04],[.147,.234,.185,0,.045]],8,{e:3});
  for(const s of dois){
    bloco(F,tinta,.095*s,.245,.21,.056,.071,.029,.008);
    F.em(.107*s,.304,.21,0,0,s*.18);
    bloco(F,tinta,0,0,0,.124,.023,.035,.007);F.sai();
  }
  bloco(F,'c67649',0,.185,.225,.066,.075,.075,.01);
  F.cor('d2853e').lofa([[.318,.277,.249],[.429,.302,.282],[.552,.228,.237],[.582,.115]],9);
  F.em(0,.397,0,0,0,.154).cor(cal).lofa([[-.063,.294,.28],[.011,.312,.284],[.071,.299,.278]],9).sai();
  diam(F,lat,0,.396,.286,.073,.097,.063,.25);
  F.sai().sai();
}
function caixaDeAmostras(F){
  F.em(-1.4,0,2.16,0,.125);
  for(const s of dois){
    for(const j of dois)bloco(F,madeira,s*.898,.424,j*.442,.153,.926,.165,.018);
    bloco(F,escuro,s*.897,.32,0,.146,.127,.944,.016);
  }
  bloco(F,escuro,0,.855,0,2.36,.19,1.26,.051);
  bloco(F,madeira,0,.995,0,2.09,.153,1.12,.036);
  for(const s of dois){
    bloco(F,'b7703e',0,1.21,s*.511,2.083,.435,.122,.022);
    bloco(F,madeira,s*.987,1.213,0,.151,.462,1.039,.014);
    for(const j of dois)bloco(F,bronze,s*.803,1.226,j*.562,.135,.476,.066,.011,.47);
  }
  F.em(0,1.396,-.51,-.29);
  bloco(F,madeira,0,.51,0,2.047,1.083,.153,.025);
  bloco(F,escuro,0,.515,.081,1.838,.82,.082,.013);
  for(const s of dois)bloco(F,bronze,s*.816,.529,.116,.121,.88,.076,.021,.36);
  F.sai();
  for(const [x,z,a,r,h] of [[-.61,.22,.19,.205,.87],[-.27,-.12,.15,.243,1.12],[.46,0,-.243,.262,.817],[.196,.21,-.141,.173,.73]]){
    F.em(x,1.034,z,0,x,a);lasca(F,h,r);F.sai();
  }
  bloco(F,cal,.25,1.201,.577,.43,.299,.051,.006);
  disco(F,'cf432c',.24,1.224,.604,.104,.036,.24);
  F.sai();
}
function deposito(F,p){
  // Vãos de triagem e arcos de descarga em aduelas alternadas.
  bloco(F,'bf8159',0,2.32,-2.69,13.33,4.96,.658,.144,0,0,.992,1);
  bloco(F,adobe,0,4.97,-1.837,5.25,.659,2.727,.088);
  for(const s of dois){
    bloco(F,adobe,6.135*s,2.31,-.334,1.58,4.877,5.39,.102,0,0,.87,.965);
    bloco(F,siena,6.14*s,.311,-.33,1.721,.896,5.48,.086,0,0,.95,.99);
    ala(F,s);
    const x=2.537*s;
    bloco(F,siena,x,2.266,.964,.889,4.795,2.255,.096,0,0,1,1);
    bloco(F,adobe,x,2.293,1.377,.76,4.803,1.705,.084,0,0,1,1);
    bloco(F,cal,x,.401,1.151,1.041,1.143,2.484,.091,0,0,.901,.953);
    bloco(F,azul,x,.924,1.24,.991,.178,2.318,.025);
    bloco(F,cal,x,4.46,1.086,1.106,.561,2.381,.061,0,0,1.11,1.068);
    bloco(F,azul,x,4.184,1.23,.983,.159,2.328,.028);
    for(const y of [1.78,2.67,3.56]){
      diam(F,esmalte,x,y,2.226,.183,.318,.117);
      diam(F,cal,x,y,2.296,.083,.142,.055);
    }
  }
  // Perfil interno do arco e revestimento vidrado.
  const a=[[-2.19,4.58],[-2.19,5.93],[-2.04,6.58],[-1.7,7.02],[-1.09,7.41],[0,7.95]];
  const curva=(sx,sy,dy)=>a.concat(a.slice(0,-1).reverse().map(([x,y])=>[-x,y])).map(([x,y])=>[x*sx,4.58+(y-4.58)*sy+dy]);
  arco(F,curva(1,1,0),curva(1.35,1.265,0),.12,3.899,[adobe,cal,'f7d4a1']);
  arco(F,curva(1.035,1.018,.006),curva(1.123,1.086,.006),.123,4.027,[esmalte,azul]);
  arco(F,curva(1.267,1.178,.009),curva(1.36,1.26,.009),.145,4.012,[cal]);
  // Fundo da caixa de ressonância em azulejo escuro.
  placa(F,azul,0,0,-1.857,[[-2.62,4.72],[2.62,4.72],[2.55,6.65],[1.67,7.38],[0,8.29],[-1.67,7.38],[-2.55,6.65]],.354,.027);
  diam(F,esmalte,0,8.367,2.147,.408,.555,.294);
  diam(F,lat,0,8.367,2.295,.211,.32,.14,.42);
  sino(F,p);
  prateleira(F);
  caixaDeAmostras(F);
  artilheiro(F);
}
function ala(F,s){
  const x=4.535*s;
  bloco(F,adobe,4.685*s,4.982,-.542,4.245,.65,5.315,.088);
  bloco(F,esmalte,x,4.863,2.122,3.88,.316,.256,.056);
  bloco(F,cal,x,5.324,-.406,4.7,.262,5.452,.071);
  for(let i=0;i<4;i++){
    const u=s*(3.274+.868*i);
    bloco(F,escuro,u,4.58,-.28,.281,.335,5.529,.034,.06);
    diam(F,lat,u,4.9,2.256,.133,.116,.043);
  }
  bloco(F,cal,x,5.502,-2.616,4.276,.444,.41,.098);
  bloco(F,cal,s*6.496,5.576,-.027,.501,.603,4.909,.103);
  if(s<0){
    // Pequena torre de vento. As frestas transversais dão para as salas baixas.
    F.em(-4.637,5.05,-1.039);
    bloco(F,adobe,0,.993,0,2.61,2.29,2.731,.108,0,0,.85,.85);
    bloco(F,cal,0,2.088,0,2.471,.392,2.551,.061);
    bloco(F,azul,0,2.331,0,2.376,.182,2.46,.031);
    bloco(F,escuro,0,3.09,0,1.767,1.438,1.808,.075);
    for(let i=0;i<4;i++){
      F.em(0,0,0,0,i*PI/2);
      bloco(F,adobe,.935,3.05,.935,.368,1.521,.376,.061);
      for(const j of dois)bloco(F,cal,j*.276,3.046,1.009,.164,1.409,.272,.026);
      F.sai();
    }
    bloco(F,cal,0,3.845,0,2.422,.365,2.503,.078);
    bloco(F,esmalte,0,4.068,0,2.52,.244,2.596,.048,0,0,.93,.946);
    F.sai();
  }else{
    selo(F,6.134,2.72,2.302,.739);
  }
}
// Conselho do Véu Claro. Selo de três cores em bronze, o anel âmbar sinaliza parada.
function selo(F,x,y,z,r){
  F.em(x,y,z,0,0,0,r);
  diam(F,azul,0,0,.032,.859,1.619,.288);
  diam(F,lat,0,0,.115,.76,1.449,.215);
  disco(F,bronze,0,0,.219,1,.331,.49,0,20);
  disco(F,lat,0,0,.354,.913,.12,.42,0,20);
  disco(F,azul,0,0,.407,.862,.096,.24,0,20);
  F.em(0,0,.451,PI/2);
  for(const [rr,cc,b,l] of [[.729,'2fbe87',.083,0],[.497,'ffae15',.099,1.29],[.265,'ca352c',.073,.04]]){
    F.cor(cc,.22,l).lofa([[-.03,rr+b],[.044,rr+b],[.085,rr+.59*b],[.085,rr-.59*b],[.044,rr-b],[-.029,rr-b]],20,{t0:0,t1:0});
  }
  F.sai();
  disco(F,lat,0,0,.499,.119,.145,.53);
  F.sai();
}
function prateleira(F){
  for(const s of dois){
    const x=3.913*s;
    bloco(F,escuro,x,2.684,-3.022,2.516,1.611,.192,.062);
    bloco(F,cal,x,3.541,-3.108,2.862,.203,.367,.036);
    bloco(F,adobe,x,1.886,-3.109,2.721,.196,.358,.039);
    for(let b=-2;b<=2;b++)bloco(F,madeira,x+.465*b,2.677,-3.142,.121,1.617,.118,.018);
    bloco(F,escuro,x,1.684,-2.364,2.743,3.578,.343,.037);
    for(const i of dois)bloco(F,madeira,x+i*1.296,1.671,-1.942,.177,3.669,.951,.025);
    for(let j=0;j<3;j++){
      const y=.349+1.085*j;
      bloco(F,madeira,x,y,-1.959,2.582,.146,.912,.022);
      for(let m=0;m<3;m++){
        F.em(x+(m-1)*.778,y,-1.842);
        F.cor(['b5573e','ac7f54','6c8678'][(m+j)%3]).lofa([[.04,.211],[.231,.307],[.544,.33],[.712,.164],[.788,.18]],7);
        F.cor(cal).lofa([[.297,.331],[.427,.336]],7);
        F.cor(escuro).lofa([[.743,.107],[.822,.132]],7);
        F.sai();
      }
    }
  }
}
// Câmara de Véu. As reentrâncias no aro prendem a lâmina translúcida do integrador.
// R percorre o perfil fechado da moldura em torno do vão chanfrado.
function moldura(F){
  const perfil=[
    [4.31,2.78,.62,-1.94],[4.31,2.78,.62,1.732],[4.21,2.68,.55,1.89],
    [4.11,2.57,.507,1.89],[4.035,2.5,.46,1.972],[3.91,2.37,.43,1.976],
    [3.769,2.24,.39,1.751],[3.769,2.24,.39,1.467],[3.81,2.27,.408,1.373],
    [3.81,2.27,.408,-1.94],[4.31,2.78,.62,-1.94]
  ];
  const cores=[adobe,cal,esmalte,lat,azul,vidro,esmalte,lat,azul,escuro];
  F.em(0,3.72,0);
  F.pele(perfil.map(([x,y,b,z])=>[[-x+b,-y,z],[x-b,-y,z],[x,-y+b,z],[x,y-b,z],
    [x-b,y,z],[-x+b,y,z],[-x,y-b,z],[-x,-y+b,z]]),
    {cores:j=>[cores[j],j>2 ? .24:0,j===5 ? .17:0],t0:0,t1:0});
  for(const d of dois)for(const e of dois){
    F.em(d*3.705,e*2.107,1.94,0,0,-d*e*PI/4);
    bloco(F,bronze,0,0,0,.61,.396,.196,.038,.58);
    disco(F,ouro,0,0,.09,.109,.135,.43);
    F.sai();
  }
  F.sai();
}
function manometro(F,x,y,z,s){
  F.em(x,y,z);
  disco(F,escuro,0,0,0,.698,.317,.25,0,16);
  disco(F,bronze,0,0,.169,.646,.172,.44,0,16);
  disco(F,lat,0,0,.241,.579,.129,.44,0,16);
  disco(F,cal,0,0,.309,.516,.091,.14,0,16);
  for(let j=-4;j<=4;j++){
    F.em(0,0,0,0,0,-j*.497);
    bloco(F,j>2?'bf261e':azul,0,.411,.35,.051,.119,.033,.005);
    F.sai();
  }
  F.em(0,0,0,0,0,s===1?-1.36:-.373);
  placa(F,'b52f2a',0,0,.395,[[-.062,-.196],[.062,-.196],[.021,.411],[-.021,.411]],.053,.05);
  F.sai();
  disco(F,azul,0,0,.406,.096,.136,.33);
  F.sai();
}
// Duas taças de bronze suspensas em um travessão articulado e garfos de ressonância.
function balanca(F,p){
  p.cristal={x:0,y:3.68,z:.36};
  F.em(0,0,.36);
  F.cor(azul,.3).lofa([[1.072,1.146],[1.628,1.151],[1.866,.843],[2.006,.715]],12);
  F.cor(lat,.44).lofa([[1.805,.949],[1.941,.899],[2.073,.75],[2.117,.683]],12);
  F.cor(bronze,.51).lofa([[2.07,.413],[2.248,.316],[2.49,.218]],8);
  F.em(0,2.193,0);
  lasca(F,2.948,.702);
  F.sai();
  for(const s of dois){
    F.em(0,0,0,0,s*.887);
    tubo(F,lat,[[0,2.245,0],[s*.475,2.468,0],[s*.657,2.971,0],[s*.521,3.307,0]],[.146,.093,.096,.051],7,.51);
    F.sai();
    // Garfo cujos dois dentes medem o som do cristal.
    F.em(1.277*s,0,0);
    tubo(F,bronze,[[0,1.323,0],[0,2.356,0]],.107,8,.55);
    tubo(F,ouro,[[-.196,3.457,0],[-.196,2.475,0],[-.116,2.345,0],[.116,2.345,0],[.196,2.475,0],[.196,3.457,0]],.068,7,.52);
    F.cor(esmalte).lofa([[1.399,.378],[1.648,.336],[1.732,.195]],8);
    F.sai();
  }
  // Três cabos convergem para cada prato, com pesos graduados.
  const y=5.382;
  bloco(F,bronze,0,y,-.093,5.523,.214,.258,.048,.53);
  tubo(F,lat,[[-2.734,y,-.099],[-1.25,y+.209,-.099],[0,y+.243,-.099],[1.25,y+.209,-.099],[2.734,y,-.099]],.054,6,.58);
  disco(F,lat,0,y,-.087,.294,.453,.47);
  disco(F,esmalte,0,y,.16,.207,.131,.37);
  disco(F,ouro,0,y,.237,.096,.132,.51,.41);
  tubo(F,lat,[[0,y,-2.168],[0,y,-.11]],.128,7,.48);
  for(const s of dois){
    F.em(s*2.537,0,-.087);
    disco(F,ouro,0,y,0,.173,.345,.38);
    for(let i=0;i<3;i++){
      const a=2*PI*i/3+.87;
      tubo(F,lat,[[0,y-.037,0],[.734*sin(a),3.111,.734*cos(a)]],.029,5,.32);
    }
    F.cor(bronze,.49).lofa([[2.786,.203],[2.894,.527],[3.069,.769],[3.132,.79],[3.14,.666],[3.011,.433],[2.983,.202]],12,{t0:0,t1:0});
    F.cor(lat,.38).lofa([[3.078,.797],[3.164,.813],[3.161,.709]],12,{t0:0,t1:0});
    const h=s===1 ? .717:.429;
    F.cor(esmalte,.44).lofa([[2.889,.364],[3.013,.442],[3.02+h*.63,.39],[3.057+h*.7,.26],[3.088+h,.163]],8);
    F.cor(ouro,.33).lofa([[3.136,.443],[3.216,.43]],8);
    F.sai();
  }
  F.sai();
}
function camara(F,p){
  p.vidro={x:0,y:3.72,z:1.63,w:7.8,h:4.72};
  // O azul fica atrás dos instrumentos, recuado em relação à moldura.
  bloco(F,azul,0,3.791,-1.931,8.639,6.272,.533,.103);
  bloco(F,'20465d',0,.525,-.126,10.861,1.424,4.456,.114);
  bloco(F,cal,0,1.03,-.166,10.92,.483,4.629,.098);
  bloco(F,esmalte,0,.251,-.106,11.104,.339,4.473,.064);
  bloco(F,adobe,0,6.704,-.169,10.659,.783,4.221,.105);
  bloco(F,azul,0,7.043,-.154,10.893,.223,4.324,.035);
  bloco(F,cal,0,7.263,-.171,11.176,.35,4.514,.096);
  moldura(F);
  const pedra='d6ae91';
  for(const s of dois){
    const x=4.817*s;
    bloco(F,pedra,x,3.43,-.194,1.478,6.886,4.191,.109);
    bloco(F,cal,x,.552,-.071,1.717,1.496,4.374,.089);
    bloco(F,cal,x,6.358,-.174,1.677,1.094,4.337,.086);
    bloco(F,azul,x,3.536,1.912,1.263,4.697,.249,.059);
    for(const j of dois){
      const t=x+j*.404;
      tubo(F,bronze,[[t,1.136,2.036],[t,5.909,2.036]],.103,8,.37);
      for(const y of [1.597,5.478])disco(F,lat,t,y,2.078,.139,.213,.5);
    }
    manometro(F,x,3.949,2.178,s);
    // Válvula de alívio e ligação aos sensores traseiros.
    disco(F,bronze,x,2.277,2.109,.274,.286,.48);
    disco(F,lat,x,2.277,2.279,.131,.241,.38);
    F.em(x,2.277,2.391,0,0,s*.76);
    bloco(F,lat,0,0,0,.729,.124,.137,.023,.43);
    F.sai();
    for(let j=0;j<3;j++){
      const t=j*.251;
      tubo(F,j===1?lat:bronze,[[x+s*(.252-t),1.088,-2.113],[x+s*(.252-t),5.791-t,-2.122],
        [x-s*.68,6.503-t,-2.164],[s*(1.111+t),6.5-t,-2.172],[s*(.41+t),5.811-t,-2.138],
        [s*(.412+t),4.2-t,-2.183]],.071,7,.38);
    }
  }
  // Selo na chave de pedra, repetido em escala maior.
  placa(F,adobe,0,0,-.237,[[-3.73,7.221],[3.73,7.221],[1.011,8.178],[0,8.517],[-1.011,8.178]],3.739,.072);
  placa(F,azul,0,0,1.681,[[-3.269,7.245],[3.269,7.245],[0,8.298]],.339,.108);
  for(const s of dois){
    tubo(F,cal,[[0,8.393,1.723+s*.018],[3.31*s,7.292,1.723+s*.018]],.127,6);
    for(let j=0;j<3;j++)diam(F,lat,s*(1.38+.822*j),6.738,1.95,.232,.228,.152);
  }
  selo(F,0,7.016,1.993,.938);
  balanca(F,p);
}
// O Poço de Cristal. As aduelas deixam o interior aberto até o fundo.
// A água, o canal e o santuário pertencem ao integrador.
function cisterna(F){
  const perfil=[
    [-.21,5.367],[-.068,5.705],[.122,5.684],[.27,5.431],
    [.32,5.284],[.464,5.291],[.553,5.119],[.765,5.085],
    [.811,5.073],[1.188,5.068],[1.269,5.107],[1.367,5.215],
    [1.421,5.427],[1.618,5.414],[1.737,5.326],[1.815,5.209],
    [1.815,4.312],[1.696,4.173],[1.53,4.144],[1.429,4.161],
    [.423,4.162],[.234,4.041],[.159,3.74],[-.21,3.711],[-.21,5.367]
  ];
  const cor=['a67259',adobe,'e8c392',cal,'cf9763',lat,cal,azul,esmalte,azul,cal,adobe,
    'eac292',cal,cal,'fff5dd',cal,vidro,esmalte,'89bcb9','689ca2','437187','214861',tinta];
  const n=24;
  F.lofa(perfil,n,{t0:0,t1:0,cores:(j,i)=>{
    if([1,3,6,10,12,15,16].includes(j)&&i%2)return [j===1?'cd9462':'f0d8b2'];
    return [cor[j],j===5 ? .37:0,j===17 ? .15:0];
  }});
  // Pedra de fundo sob a lâmina de água.
  F.cor('1f5065').lofa([[-.179,4.072],[.176,4.01]],n);
  for(let i=0;i<24;i++){
    F.em(0,0,0,0,tau*i/n);
    if(i===2||i===22){
      // Duas bicas de bronze, com flange e tubo aberto de 45 cm de diâmetro útil.
      diam(F,azul,0,1.067,5.183,.628,.582,.409);
      disco(F,bronze,0,1.18,5.38,.458,.277,.53);
      disco(F,lat,0,1.18,5.494,.406,.205,.47);
      F.em(0,1.18,0,PI/2);
      F.lofa([[5.428,.338],[5.781,.316],[5.959,.286],[6.239,.296],[6.289,.362],
        [6.381,.364],[6.44,.336],[6.44,.228],[6.266,.225],[5.438,.224]],12,
        {t0:0,t1:0,cores:j=>[j>=7?tinta:j===4||j===6||j===1?lat:bronze,.44]});
      F.sai();
    }else if(i%6===0){
      diam(F,azul,0,.913,5.184,.768,.699,.344);
      diam(F,lat,0,.913,5.399,.594,.547,.272);
      diam(F,esmalte,0,.913,5.52,.497,.443,.203);
      diam(F,vidro,0,.913,5.616,.228,.27,.104,.3);
    }else{
      diam(F,lat,0,.984,5.04,.309,.196,.127);
      diam(F,azul,0,.984,5.108,.151,.089,.057);
    }
    if(i%3===0){
      F.em(0,0,0,0,PI/24);
      bloco(F,cal,0,.882,5.169,.473,1.221,.478,.064);
      bloco(F,adobe,0,.498,5.199,.575,.437,.456,.046);
      bloco(F,cal,0,1.347,5.217,.662,.239,.462,.047);
      F.sai();
    }
    F.sai();
  }
  // Filetes evidenciam as juntas radiais das pedras de arremate.
  for(let i=0;i<24;i++){
    F.em(0,0,0,0,(i+.5)*tau/n);
    tubo(F,'bc976e',[[0,1.805,4.215],[0,1.806,5.175],[0,1.716,5.338]],.028,5);
    F.sai();
  }
}
// Cada meia tampa está inclinada sobre a borda. O corte de fratura foi traçado no plano local.
function meiaTampa(F,s){
  const a=s<0 ? .637:.487;
  const r=4.883, raio=4.61;
  F.em(raio*s,2.057,0,0,0,-s*a);
  F.em(-raio*s,0,0,-PI/2);
  const arcoT=(i,d)=>[s*d*cos(.219*i),d*sin(.219*i)];
  const borda=Array.from({length:13},(_,i)=>arcoT(i-6,r));
  const rotura=s<0?[[.84,3.32],[1.427,2.36],[.769,1.733],[1.454,.77],[.782,-.03],[1.659,-1.21],[.833,-1.855],[1.371,-3.083]]:
   [[1.229,3.456],[.654,2.348],[1.494,1.651],[.887,.74],[1.542,-.276],[.744,-1.257],[1.789,-2.12],[1.071,-3.418]];
  const contorno=borda.concat(rotura.map(([x,y])=>[s*x,y]));
  // Pele biselada, com triangulação do recorte côncavo nas duas tampas.
  const tri=THREE.ShapeUtils.triangulateShape(contorno.map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const perfis=[[-.234,.966],[-.157,1],[.158,1],[.251,.962]];
  const partes=perfis.map(([z,k])=>contorno.map(([x,y])=>[x*k+2.58*s*(1-k),y*k,z]));
  for(const [i,j,k] of tri){
    F.cor('7f624b').tri(partes[0][i],partes[0][k],partes[0][j]);
    F.cor('e4cda9').tri(partes[3][i],partes[3][j],partes[3][k]);
  }
  F.pele(s>0?partes:partes.map(p=>p.slice().reverse()),{t0:0,t1:0,cores:(j,i)=>{
    const lado=s>0?i:contorno.length-2-i;
    return [lado<0||lado>=12?[adobe,'a77c5c',cal][j]:[azul,esmalte,lat][j],.12];
  }});
  // A cinta de cobre acompanha o arco do disco e termina nos dois lados da rachadura.
  for(const z of [.255,-.224]){
    tubo(F,bronze,Array.from({length:13},(_,i)=>[...arcoT(i-6,4.492),z]),.127,6,.43);
    for(const y of [-1.819,1.74]){
      bloco(F,azul,s*2.821,y,z,2.716,.333,.172,.04,.23);
      for(const x of [1.925,3.693])disco(F,lat,x*s,y,z*1.305,.107,.168,.43);
    }
  }
  // Estribo para levantar a tampa.
  tubo(F,bronze,[[s*3.364,-.628,.17],[s*3.364,-.628,.603],[s*3.364,-.476,.747],
    [s*3.364,.476,.747],[s*3.364,.628,.603],[s*3.364,.628,.17]],.098,7,.52);
  for(const y of [-.628,.628])disco(F,lat,s*3.364,y,.244,.235,.189,.31);
  F.sai().sai();
  // Pivô em ambos os lados do poço.
  for(const j of dois){
    const x=s*4.908;
    bloco(F,esmalte,x,1.997,.726*j,.609,.518,.384,.064,.22);
    disco(F,bronze,x,2.024,.734*j,.259,.492,.46);
    disco(F,lat,x,2.024,.971*j,.164,.124,.39);
  }
  tubo(F,bronze,[[4.885*s,2.008,-.769],[4.885*s,2.008,.778]],.143,8,.35);
}
// Refratação em facetas triangulares, com uma fenda luminosa que avança em zigue-zague.
function prisma(F){
  const indices=[0,.47,1,1.66,2.03,2.28,2.72,3.51,4.19,4.7,5.84];
  const perfil=[
    [.164,.609,0,0],[1.611,1.487,-.166,.153],[3.249,1.911,-.173,.053],[4.281,1.87,-.148,.019],
    [4.445,1.943,-.091,.022],[4.61,1.889,-.071,.03],[6.701,1.448,.237,-.131],
    [7.849,.979,.483,-.216],[8.956,0,.959,-.27]
  ];
  const anel=perfil.map(([y,r,x,z],j)=>indices.map((a,i)=>{
    const fase=[0,.38,-.03,.62,-.35,.66,.07,-.55,.187,.18,.487][i];
    const m=j===0||j===8?0:j===4||j===3||j===5?1:.56;
    return [x+r*sin(a),y+fase*m,z+r*.78*cos(a)];
  }));
  const c=['57d5ed','4d45c2','4d2e8b','643684','4d50d6','3aa4d2','799bfb','452878','542692','795cd4','878cf8'];
  const d=['8bf2ff','7062d3','a474e2','654499','6569ef','327fc5','abb8ff','723ba7','382398','9266ea','5069ce'];
  for(let j=0;j<anel.length-1;j++)for(let i=0;i<indices.length;i++){
    const k=(i+1)%indices.length;
    const a=anel[j][i],b=anel[j][k],e=anel[j+1][k],f=anel[j+1][i];
    if(j===3||j===4){
      F.cor(j===3?'261951':'9afff1',.09,j===3 ? .13:1.54).quad(a,b,e,f);
    }else{
      const l=.18+.041*j;
      F.cor(c[i],.23,l).tri(a,b,e);
      F.cor(j===7?'9afcff':d[i],.17,l+.09).tri(a,e,f);
    }
  }
}
function poco(F,p){
  p.agua={x:0,y:1.69,z:-.42,r:4.28};
  p.cristal={x:0,y:4.4,z:-.42};
  F.em(0,0,-.42);
  cisterna(F);
  for(const s of dois)meiaTampa(F,s);
  prisma(F);
  F.sai();
}
// Estrada de Mahrenai. Leão vivo em passada curta, cabeça voltada para o sino.
// A areia compactada da juba segue as placas da nuca e esfarela junto ao ombro.
const pelo='edb35e', mel='d68a3a', creme='ffe4a8', fulvo='a85b32', sombra='583235';
function patas(F,s,p){
  const t=s>0 ? .348:-.283;
  for(const frente of [true,false]){
    const inicio=F.p.length/3;
    const x=s*(frente ? .496:.455), z=frente?1.048+t:-1.21-t*.834;
    F.em(x,0,z,0,s*.077);
    F.cor(mel).lofa(frente?[
      [.128,.217,.239,0,.011],[.351,.201,.205],[.765,.181,.211,-s*.043,-.084-t*.332],
      [1.049,.287,.228,-s*.061,-.173-t*.87],[1.366,.338,.443,-s*.068,-t*.921],
      [1.762,.363,.453,-s*.126,-t],[2.035,.18,.203,-s*.197,-t]
    ]:[
      [.091,.218,.236],[.284,.199,.201,0,-.044],[.633,.151,.203,-s*.028,-.208+t*.308],
      [.827,.181,.257,-s*.044,-.284+t*.461],[1.175,.308,.345,-s*.062,.134+t*.785],
      [1.378,.377,.47,-s*.102,.124+t*.834],[1.822,.338,.434,-s*.118,t*.888],[2.004,.18,.214,-s*.166,t*.888]
    ],8,{e:3,cores:(j,i)=>[i>2&&i<5?mel:pelo]});
    // Tarso e dedos assentados, garras recolhidas.
    F.cor(pelo).lofa([[-.031,.254,.297,0,.085],[.085,.289,.322,0,.085],[.211,.262,.287,0,.094],[.302,.181,.205]],8,{e:3});
    for(let j=-1;j<=1;j++){
      F.em(j*.168,0,.313-.033*Math.abs(j),0,j*.119);
      F.cor('f5c579').lofa([[-.021+j*.005,.097,.137],[.079,.119,.168],[.178,.104,.134],[.233,.061,.076,0,-.06]],6,{e:3.2});
      F.sai();
    }
    F.sai();
    p.pernas.push([inicio,F.p.length/3,s,frente]);
  }
}
function juba(F){
  F.em(0,-.096,-.38,.14);
  F.cor(fulvo).lofa([[-1.282,.353,.358,0,-.199],[-.838,.781,.579,0,-.099],
    [-.252,.984,.783],[.374,.896,.749],[.832,.548,.562],[.976,.239,.245]],10,{e:2.47});
  // Quatorze mechas largas, com volume na base e um veio denso mais claro.
  for(let i=0;i<14;i++){
    const a=tau*i/14,alto=cos(a),x=sin(a);
    const r=alto>.65?1.054:alto<-.65?1.391:1.217;
    const d=(i%2===0 ? .074:-.033);
    F.em(0,0,0,0,0,a);
    F.lofa([[.452,.322,.517,0,.062],[.779,.363,.514,x*.051,.047],
      [r*.834,.304,.417,x*.152,.026],[r+d,.051,.111,x*.305,-.224]],
      6,{cores:(j,k)=>[k>2&&k<5?'80412d':i%3===0?'b36a35':j===1?'c47c40':'ab582b']});
    F.sai();
  }
  F.sai();
  // Pelagem curta junto às bochechas.
  for(const s of dois){
    F.em(s*.529,-.082,.104,0,s*.221,-s*.278);
    F.cor('cc7933').lofa([[-.813,.062,.125,-s*.084,-.106],[-.441,.264,.325],[.031,.299,.341],[.512,.143,.156]],6);
    F.sai();
    F.em(s*.587,.579,.069,-.137,s*.26,-s*.34);
    F.cor(fulvo).lofa([[-.239,.154,.126],[-.046,.257,.156],[.167,.206,.136],[.253,.09,.065]],8,{e:2.73});
    placa(F,sombra,0,0,.139,[[-.123,-.11],[.123,-.11],[.155,.101],[.045,.161],[-.102,.109]],.098,.18);
    F.sai();
  }
}
function rosto(F){
  F.cor(pelo).lofa([[-.568,.266,.318,0,.126],[-.324,.532,.494,0,.102],
    [-.039,.64,.552,0,.05],[.344,.622,.529,0,.034],[.609,.454,.327],[.692,.239,.159]],10,{e:3});
  // Queixo, linha da boca e almofadas dos bigodes.
  F.cor(creme).lofa([[-.653,.202,.213,0,.459],[-.521,.306,.296,0,.532],[-.382,.365,.268,0,.499]],8);
  F.cor(sombra).lofa([[-.486,.242,.189,0,.635],[-.409,.343,.245,0,.648],[-.311,.291,.186,0,.611]],8,{e:3});
  for(const s of dois){
    F.em(s*.189,-.281,.674);
    F.cor(creme).lofa([[-.167,.147,.184],[0,.232,.257],[.143,.195,.174],[.189,.083,.071]],8,{e:3});
    for(const [x,y] of [[.048,-.008],[.115,.053],[.122,-.071]])disco(F,fulvo,s*x,y,.229-.283*x,.022,.064,0,0,6);
    F.sai();
    F.em(.302*s,.114,.539,-.087,s*.235,0);
    // Olhos escuros com íris âmbar e o traço que desce ao focinho.
    placa(F,sombra,0,0,.034,[[-.165*s,.101],[.143*s,.165],[.277*s,.127],[.157*s,.033],
      [.108*s,-.068],[-.046*s,-.096],[-.183*s,-.025]],.103,.114);
    disco(F,'ffbc42',0,.012,.097,.11,.055,.09,.16,9);
    disco(F,'251f29',-.009*s,.02,.118,.074,.048,.11,0,9);
    disco(F,'fff3d1',-.037,.058,.143,.023,.025,0,.43,6);
    tubo(F,fulvo,[[-.128*s,-.019,.069],[-.162*s,-.094,.058],[-.133*s,-.177,.036]],[.036,.028,.014],5);
    F.sai();
  }
  F.cor('e5a445').lofa([[-.218,.223,.273,0,.536],[-.035,.148,.203,0,.51],[.318,.119,.105,0,.448]],7);
  placa(F,'46272c',0,-.157,.861,[[-.207,.07],[-.092,.125],[.092,.125],[.207,.07],[.079,-.093],[0,-.131],[-.079,-.093]],.166,.18);
  tubo(F,sombra,[[0,-.232,.874],[0,-.397,.878]],.024,5);
}
function leao(F,p){
  p.juba={x:0,y:2.45,z:1.2};
  // Da garupa ao peito, eixo longitudinal em +Z.
  F.em(0,0,0,PI/2);
  F.lofa([[-1.891,.288,.262,0,-1.576],[-1.673,.621,.487,0,-1.616],
    [-1.226,.766,.636,0,-1.601],[-.736,.653,.562,0,-1.573],[-.33,.598,.546,0,-1.546],
    [.241,.667,.658,0,-1.539],[.821,.773,.757,0,-1.593],[1.294,.701,.713,0,-1.572],[1.702,.401,.433,0,-1.601]],
    10,{e:2.7,cores:(j,i)=>[i===9?creme:i===0||i===8?'f4bf75':pelo]});
  F.sai();
  // Índices absolutos de vértice no lote, em intervalos [início,fim).
  p.pernas=[];
  for(const s of dois)patas(F,s,p);
  const raizCauda=F.p.length/3;
  const cauda=[[0,1.739,-1.684],[.107,1.529,-1.965],[.164,1.278,-2.203],
    [.279,.886,-2.473],[.452,.582,-2.733],[.794,.44,-2.959],[1.046,.552,-2.943],[1.229,.864,-2.761]];
  tubo(F,pelo,cauda,[.163,.142,.109,.094,.085,.077,.075,.077],7);
  tubo(F,fulvo,[[1.162,.711,-2.85],[1.227,.953,-2.732],[1.2,1.109,-2.58],[1.128,1.213,-2.414]],[.081,.175,.144,.021],7);
  const pescoco=F.p.length/3;
  p.cauda=[raizCauda,pescoco];
  F.em(.073,2.267,1.635,.046,.493);
  juba(F);
  rosto(F);
  F.sai();
  p.cabeca=[pescoco,F.p.length/3];
}
const marcos={deposito,camara,poco,leao};
B.MARCOS.qassir=B.MARCOS.x14=function(cen,F,p){
  if(marcos[p.k])marcos[p.k](F,p);
};
})(BT);
