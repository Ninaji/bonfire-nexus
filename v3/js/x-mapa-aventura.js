// A Lua que Parou • Carta de aventura do portal de campanha.
// Fonte cartográfica e fichas das cidades em referencias/mapa.
(function(B) {
'use strict';
const C=B.Campanha, X=B.TEXTO, t=B.T;
const tt=(pt,en)=>t([pt,en]);
const nomesEN={
  1:'Wall of Agramar',4:'Fertile Lands',5:'Spoils Harbor',9:'Eternal Forest',10:'Muddy Mushroom House',
  13:'Näga Desert',23:'Winter Breath',26:'Devastated Lands',29:'Maple Forest',30:'Salt Rift'
};
const nome=x=>B.lingua&&nomesEN[x.num]||x.local;
// Cinéria • atlas do portal e fichas locais em referencias/mapa.
// A projeção é a da camada 0, a meia escala. Ordem dos pontos de markers.json.
// A coluna final distingue cidades, portos, áreas, fortes, capitais e vilas.
const atlas=[
  ["Volgranndur",454.5,141.5,0],["Bastião Rochaeterna",555,366,3],["Crystalis",768,273,3],
  ["Drûmhuldar",531,234,4],["Sylvereth",227,497,0],["Shaerelyn",99,551,0],
  ["Elyrenna",265,576,0],["Elenharis",129,409,4],["Terras Devastadas",627,286,2],
  ["Vyrmheim",732.5,139.5,4],["Fjarnok",701,207.5,5],["Zar’Kantar",825.5,205,0],
  ["Tarnubek",929,980.5,1],["Vila Incandecente",1278.5,786.5,0],["Sophonemm",895,788.5,0],
  ["Ferlanden",1248.5,766.5,4],["Velaryn",613,474,4],["Brinvalde",764,400,0],
  ["Nexovar",1235,988,4],["Terras Férteis",701,500,5],["Solmarion",396,437,3],
  ["Zahrak",747.5,785,0],["Vilaterra",810,538,0],["Porto Espólio",981,509,0],
  ["Thurvangar",883,152.5,3],["Floresta Eterna",812.5,476.5,2],["Sairajah",802.5,789.5,0],
  ["Muralha de Agramar",658,382,3],["Bestarok",1011,477.5,0],["Dharramir",720,813.5,0],
  ["Agrabbar",774,796,4],["Yokuyama",1476,453,5],["Aurevalis",1145,609.5,1],
  ["Auralon",973,600,4],["Nexurith",1183.5,545,2],["Solcastros",714,665.5,0],
  ["Ilha Udo",1103,624,2],["Nehrasa",772,824.5,0],["Shi-no-mori",1427.5,540,5],
  ["Kurohime",1410,562.5,2],["Lunaris",901.5,448.5,4],["Skjoldrun",373.5,174.5,0],
  ["Tremaynor",1362.5,712.5,1],["Geleiras Infinitas",577,135,2],["Drakhaenor",989,915.5,4],
  ["Tensai-nyo-ki",1455,230.5,4],["Hanryo",1373,265,3],["Deserto das Nägas",1112,790.5,2],
  ["Floresta dos Bordos",1403,294.5,2],["Tsurei",1454,377,2],["Thamarezzin · Thamar",314.5,742,4],
  ["Mizunaga",1303,402,1],["Velmourn",1431,801,4],["Thamarezzin · Solcastros",709,723,0],
  ["Zhelkar",615,832,3],["Vel Badran",243.5,793,1],["Caldeirão do Mar",1162,440,1],
  ["Castelo de Brumhal",883,273,4],["Selat'Mura",419.5,708,0],["Sopro Invernal",989.5,162,3],
  ["Khazrundel",427,524.5,4],["Qassirah",410,752.5,0],["Kaer Vantor",332.5,400.5,4],
  ["Kaldorae",323.5,232,3],["Fenda Salgada",1218,327.5,1],["Arquipélago de Meraghos",1180.5,283.5,2],
  ["Montes Dorskal",368.5,260,2],["Deserto Kobálico",358.5,1006,2],["Deserto de Khurzahir",773.5,886.5,2],
  ["Cume das Nevascas",980,252,2],["Ecos de Vaurin",1144,93,0],["Velquessar",553,738.5,0],
  ["Deserto de Mahrenai",472.5,769,2],["Campos de Umetsu",1363,366,2],
];
const sitios=[27,22,17,19,23,42,52,40,25,16,29,26,47,61,37,21,12,60,3,41,0,63,59,9,11,8,-1,38,48,64];
// X10 Casa do Cogumelo Barrento fica em Velaryn. X24 Vyrmheim usa o ponto 9 do atlas.
// X27 Sant'Almira tem localização aproximada dentro do anel das Terras Devastadas.
// Os dois primeiros casos usam o pino do atlas. O terceiro é só da campanha.
const ancora=n=>atlas[sitios[n-1]]||["Sant'Almira",665,255];
const rotas=[
  {vista:[514,302,592,324],p:[[462,431],[166,122],[386,166],[335,311],[649,344]],
   c:['C345 487 225 460 208 408 S208 320 195 279 S152 209','C242 65 313 177','C420 230 282 223','C424 254 460 305 530 286 S613 287']},
  {vista:[404,258,1140,666],p:[[665,318],[693,436],[387,125],[267,283],[136,151]],
   c:['C738 362 646 387','C559 452 544 174','C358 216 291 163','C173 263 204 164']},
  {vista:[254,531,1017,570],p:[[277,345],[475,159],[687,254],[124,194],[462,332],[304,197],[604,434]],
   c:['C305 258 486 274','C602 132 591 261','C675 42 311 26 228 102 S165 105','C96 456 353 457','C480 277 427 184','C306 440 484 434']},
  {vista:[184,0,934,642],p:[[212,428],[311,259],[164,176],[347,131],[108,280],[715,170],[531,136],[566,281]],
   c:['C282 473 228 321','C294 182 232 246','C232 155 254 110','C293 200 69 174','C39 144 597 78','C716 235 572 251','C462 204 595 177']},
  {vista:[457,171,352,237],p:[[290,367],[541,175]],c:['C283 208 403 294 426 225 S480 185']},
  {vista:[1010,116,616,548],p:[[567,414],[519,151],[245,220]],
   c:['C411 342 603 252','C409 36 330 266']}
];
const mundo=[-106,-2,1748,1156];
// Costa e relevo desenhados a partir da planta local mundo/vistas/mundo.png.
// As quebras finas, bosques, cristas e ondas são gravura vetorial determinística.
const costa=[
 [154,260,202,238,226,213,288,204,343,215,353,157,392,148,389,117,456,110,525,121,591,120,666,154,713,118,748,119,779,139,838,139,903,115,962,119,1044,104,1048,81,1115,62,1172,68,1185,108,1162,146,1248,145,1257,166,1235,216,1178,217,1121,258,1097,295,1063,322,1079,383,1131,429,1169,413,1188,431,1180,446,1197,459,1198,568,1245,611,1213,666,1233,714,1281,720,1269,759,1303,775,1284,800,1214,797,1178,833,1151,856,1127,803,1107,814,1108,870,1142,878,1084,905,1013,883,1005,929,1038,910,1067,918,1045,951,971,980,899,993,847,1005,811,961,774,986,757,932,682,932,612,910,598,870,565,838,571,801,516,791,450,809,424,790,399,810,396,831,265,843,232,767,246,729,323,709,333,693,296,670,268,609,228,565,195,557,161,612,81,650,43,624,71,583,95,567,112,506,88,436,164,387,149,330,205,325,203,296],
 [1307,378,1346,310,1346,270,1394,209,1462,200,1495,231,1472,323,1480,424,1492,486,1450,583,1426,612,1378,561,1383,530,1330,479,1323,407],
 [1360,730,1373,690,1418,695,1490,738,1485,785,1508,809,1485,872,1454,900,1403,891,1360,826,1379,782],
 [1136,1023,1197,991,1254,949,1321,953,1331,979,1362,996,1357,1048,1290,1078,1255,1068,1200,1087,1145,1058],
 [214,1024,312,967,359,975,422,959,447,1002,488,1009,496,1041,410,1047,392,1077,333,1062,287,1049,222,1042],
 [0,0,256,0,199,24,63,62,14,131,43,252,0,326],
 [1251,222,1287,212,1316,222,1322,246,1274,238,1262,251],
 [1284,547,1301,517,1323,567,1306,611]
];
const ilhas=[[418,1078,49,18],[545,1084,11,6],[630,1068,8,5],[680,1050,8,10],[151,59,15,8],[542,104,20,8],[628,84,14,7],[1220,309,19,22],[1256,292,9,10],[1269,357,8,23],[1144,359,16,14],[1171,373,12,7],[1142,327,13,8],[1107,313,9,8],[1093,349,8,7],[1165,277,13,11],[1223,246,9,6],[1215,263,6,6],[1173,400,11,9],[1143,399,6,5],[1214,411,14,10],[1228,383,11,10],[1240,517,8,14],[1248,551,11,14],[1256,591,6,10],[1350,525,9,9],[1355,624,14,8],[1454,640,6,4],[1233,829,23,6],[1254,837,22,6],[1178,871,8,4],[1159,981,10,6],[1183,964,5,7]];
const norte=[107,343,206,325,266,334,310,315,378,304,449,346,481,323,521,359,589,374,691,391,733,375,776,401,847,346,923,357,999,389,1110,388,1220,250,1133,30,140,21];
const yermo=[542,345,534,269,566,228,623,209,670,219,719,250,714,309,692,380,628,369,593,376];
const sur=[267,666,320,632,369,672,449,641,504,679,567,646,652,667,744,657,804,679,877,698,962,756,1051,777,1144,821,1083,1057,391,983,167,824];
const brasas=[982,757,1048,723,1137,729,1243,694,1342,756,1274,886,1104,908,1022,870];
const bosque=[739,474,777,412,850,362,937,356,966,406,1024,442,985,520,942,492,905,513,827,556,773,536];
const rios=[
 [6,'M607 462q-6 19-1 45M648 542C678 539 674 489 701 506S728 535 750 519S783 516 799 528S834 536 844 507S879 462 893 476S901 531 943 525S993 513 1008 528S1055 521 1074 505S1100 523 1121 541S1168 527 1185 523L1209 522'],
 [3,'M913 392q47-40-6-85t29-52 M908 384q-1 42-21 93M417 254q42 43-6 65t-62 68q-16-20-46-11T142 381M728 126q-27 61-16 84 M1009 247q-13 62 5 82t57 22M1135 617q28 41 83 48M242 592q51-21 71-48t-16-54 M995 236q-76 33-81 56M1206 998q31-10 40 65M1415 278q43 44 32 122'],
 [4,'M689 705q12 42 42 52t43 69q39 6 61 0t45 25q20 29 31-1t52 26l20 37M1347 405q48 50 102 15M1305 1011Q1253 986 1240 997']
];
const lagos=[
 [548,508,591,497,605,484,628,486,652,521,647,550,618,568,574,557],
 [1070,617,1094,598,1123,608,1155,612,1130,632,1123,655,1073,654,1082,631],
 [758,832,763,821,784,819,803,829,801,847,768,847],
 [375,539,404,534,419,547,454,539,434,562,396,568],
 [909,385,922,381,936,388,929,401,912,400],
 [1444,365,1461,358,1473,392,1463,405,1452,390],
 [686,723,698,718,708,735,690,741],
 [581,837,598,845,615,852,603,859,589,855]
];
function gravura() {
  const s=new B.Sorte(348),r=(a,b)=>s.entre(a,b),n=v=>+v.toFixed(1);
  const d=(x,y)=>n(x)+' '+n(y);
  const faixa=(p,k=.09)=>{
    let linha='M'+d(p[0],p[1]);
    const aresta=(x,y,u,v)=>{
      const a=u-x,b=v-y,l=Math.hypot(a,b);
      if(l<5){linha+='L'+d(u,v);return;}
      const z=r(-k,k),i=(u+x)/2+b*z,j=(v+y)/2-a*z;
      aresta(x,y,i,j);aresta(i,j,u,v);
    };
    for(let i=0;i<p.length;i+=2)aresta(p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length]);
    return linha+'Z';
  };
  const ilha=([x,y,w,h])=>faixa(Array.from({length:9},(_,i)=>{
    const a=i*Math.PI*2/9;return [x+w*Math.cos(a)*r(.78,1.2),y+h*Math.sin(a)*r(.81,1.15)];
  }).flat());
  const terra=costa.map(v=>faixa(v)).join('')+ilhas.map(ilha).join('');
  const agua=lagos.map(v=>faixa(v,.12)).join('');
  const cor=(id,...tons)=>`<linearGradient id="cin-${id}" x2=".24" y2="1">${tons.map((t,i)=>`<stop offset="${i/(tons.length-1)}" stop-color="#${t}"/>`).join('')}</linearGradient>`;
  const trilha=(p,fill,stroke='none',w=1,op=1)=>`<path d="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${op}"/>`;
  const linha=(p,c,w,op=1)=>trilha(p,'none',c,w,op);
  const zona=(p,c,o=1)=>trilha(faixa(p),c,'none',0,o);
  const contornos=(id,...cores)=>cores.map(([c,w,op=1])=>`<use href="#cin-${id}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${op}"/>`).join('');
  let ondas='',relva='',sombras='',areia='';
  for(let i=0;i<85;i++){
    ondas+='M'+d(r(0,227),r(0,158))+'q6-1 13 0t9 0';
    relva+='M'+d(r(0,153),r(0,118))+'l6-1 5 1';
    sombras+='M'+d(r(0,172),r(0,127))+'q12-8 19-3t18 3q-11 4-23 1Z';
    areia+='M'+d(r(0,143),r(0,101))+'q8-2 13-7q4 5 12 7q-10-1-12-3q-4 2-13 3Z';
  }
  let campos='';
  for(const [x,y,rot] of [[649,472,-21],[701,545,-8],[664,558,28],[721,471,17],[759,566,10],[919,579,-17],[1006,563,17],[621,427,-19],[516,506,20]]) {
    campos+=`<g transform="translate(${x} ${y}) rotate(${rot})">`;
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const p=`M${i*13} ${j*12}h12v11h-12Z`;
      campos+=trilha(p,['#e4c96e','#e8d890','#b6b659','#9c9b4c'][s.int(0,3)],'#78692d',.4,.83)+trilha(p,'url(#cin-sulco)');
    }
    campos+='</g>';
  }
  // Serras, escarpas e dunas acompanham as linhas de cumeada do mapa.
  const serra=(centros,tons,tamanho)=>{
    const picos=[];
    for(let i=2;i<centros.length;i+=2){
      const x=centros[i-2],y=centros[i-1],u=centros[i],v=centros[i+1];
      for(let k=0;k<1;k+=r(.28,.67)*tamanho/Math.hypot(u-x,v-y))
        picos.push([x+(u-x)*k+r(-3,3),y+(v-y)*k+r(-6,7),r(.52,1.3)*tamanho]);
    }
    picos.sort((a,b)=>a[1]-b[1]);
    let fig='';
    for(const [x,y,z] of picos){
      const p=(u,v)=>d(x+u*z,y+v*z),a=r(-.21,.2);
      const alto=`M${p(-.95,.1)}L${p(-.46,-.37)} ${p(-.27,-.53)} ${p(a,-.98)} ${p(.37,-.6)} ${p(.5,-.54)} ${p(.98,.08)}`;
      fig+=trilha(alto+'Q'+p(.15,-.14)+' '+p(-.95,.1),tons[0],tons[3],.65)+
        trilha(`M${p(-.95,.1)}L${p(-.27,-.53)} ${p(a,-.98)} ${p(-.07,-.46)} ${p(.03,-.4)} ${p(-.35,-.12)}Z`,tons[1])+
        trilha(`M${p(-.28,-.55)}L${p(a,-.98)} ${p(.43,-.54)} ${p(.21,-.65)} ${p(.21,-.46)} ${p(.04,-.65)} ${p(-.08,-.53)} ${p(-.13,-.65)}Z`,tons[2])+
        linha(`M${p(.24,-.36)}L${p(.47,-.13)}M${p(.28,-.48)}L${p(.68,-.06)}M${p(.08,-.32)}L${p(.18,-.18)}`,tons[3],.75,.67);
    }
    return fig;
  };
  const neve=['#738299','#c7d1d1','#fffdf2','#2e394d'];
  const pedra=['#786451','#c6a271','#e5c787','#4d4443'];
  const cinza=['#423542','#8f7b77','#bea898','#312b3d'];
  const serras=serra([193,289,312,251,394,158,475,139,496,182],neve,37)+
    serra([509,337,486,308,524,237,613,205,698,232,741,267,710,372,772,405],neve,28)+
    serra([781,306,826,209,889,176,991,148],neve,29)+
    serra([861,317,957,250,1021,286,1051,360],neve,36)+
    serra([1022,126,1145,88,1218,202],pedra,27)+
    serra([560,323,604,276,657,283,698,322],cinza,13)+
    serra([160,354,206,341,241,348],pedra,20)+
    serra([373,540,414,515,462,554],pedra,19)+
    serra([291,658,353,672,432,653,504,683,557,657,613,679,661,664,714,688,757,666,813,703,892,722,936,733,987,771],pedra,21)+
    serra([874,510,904,467,959,443,974,502],pedra,15)+
    serra([978,771,1048,754,1113,755,1182,731,1257,751],cinza,31)+
    serra([1374,715,1436,724,1481,789],cinza,24)+
    serra([1359,298,1398,279,1416,291,1380,369,1373,456,1432,492],pedra,21);
  // Bosques densos, coníferas altas e copas cor de cobre em Tsunari.
  const mata=(locais,cores,pinho=false)=>{
    let arvores=[];
    for(const [x,y,w,h,qt] of locais)for(let i=0;i<qt;i++){
      const a=r(0,Math.PI*2),k=Math.sqrt(r(0,1));
      arvores.push([x+Math.cos(a)*w*k,y+Math.sin(a)*h*k,r(2.3,5.7)]);
    }
    arvores.sort((a,b)=>a[1]-b[1]);
    let fig='';
    for(let i=0;i<arvores.length;i+=24){
      let sombra='',corpo='',luz='';
      for(const [x,y,k] of arvores.slice(i,i+24)){
        const p=(u,v)=>d(x+k*u,y+k*v);
        sombra+='M'+p(-1,0)+'q4 3 12 0l-4-3Z';
        corpo+=pinho?`M${p(-1,0)}L${p(-.5,-1.4)} ${p(-.8,-1.3)} ${p(0,-3.4)} ${p(.75,-1.5)} ${p(.5,-1.6)} ${p(1,0)}Z`:
          `M${p(-.8,-.2)}Q${p(-1.4,-1.6)} ${p(-.5,-1.7)}Q${p(.3,-2.7)} ${p(.85,-1.5)}Q${p(1.8,-.1)} ${p(.37,0)}Z`;
        luz+=pinho?`M${p(-.78,-.3)}L${p(0,-3)} ${p(-.1,-.55)}Z`:`M${p(-.75,-.7)}Q${p(-.6,-2.3)} ${p(.38,-1.7)}L${p(-.24,-1.3)}Z`;
      }
      fig+=trilha(sombra,'#342d2b','none',0,.26)+trilha(corpo,cores[(i/24)%2],cores[2],.62)+trilha(luz,cores[3]);
    }
    return fig;
  };
  const copas=mata([[222,505,102,59,128],[323,451,38,54,75],[462,366,104,31,87],[526,486,32,52,37],[552,569,44,17,25],[532,392,63,24,44],[691,408,33,12,17],[772,487,31,39,74],[842,428,74,48,203],[927,412,50,43,98],[995,461,47,29,63],[859,530,44,23,53],[782,534,25,15,28],[916,562,33,16,30],[1063,443,37,39,52],[1096,570,44,20,57],[1006,644,53,31,55],[1366,388,34,44,45],[1450,451,33,64,75]],['#346043','#477547','#283e36','#b2bb65'])+
    mata([[357,312,79,13,57],[491,347,29,13,26],[735,390,34,20,33],[815,383,46,31,42],[1029,387,50,35,47],[1426,544,29,32,71],[1143,1022,70,31,26]],['#446a60','#32544e','#293c36','#a1b37f'],true)+
    mata([[1404,304,54,33,137],[1451,272,29,22,53],[1450,350,31,19,43]],['#b4542d','#983331','#672c27','#fcc75c']);
  const leitos=rios.map(([w,p])=>linha(p,'#615e48',w+2.6,.76)+linha(p,'#b2e9d6',w+1.25)+linha(p,'#2f8d9f',w)+linha(p,'#a4e4db',.85,.83)).join('');
  const zonaNoite=zona([1314,678,1519,666,1548,918,1319,927],'#68716c');
  const muralha='M534 352L556 355L573 368L604 373L621 370L643 376L665 377L681 386L695 381L712 385';
  const torres=Array.from({length:14},(_,i)=>{const x=535+13.4*i,y=352+[0,2,6,16,19,21,20,20,25,26,28,34,30,33][i];return `<g transform="translate(${n(x)} ${y})"><path d="M-2 1v-8h4v8Z" fill="#ccc7b8" stroke="#39333d"/><path d="M-3-7l3-4 3 4Z" fill="#893d2b"/></g>`;}).join('');
  return `<defs>
   ${cor('mar','103457','1d5371','143d55','113045')}
   ${cor('prado','a6b477','94a957','bac16c','8ca95b')}
   ${cor('gelo','c7e1e3','ebf0e9','ccdedf','90b6b7')}
   ${cor('seco','b77d46','e9bc75','e8c67f','cb8c54')}
   ${cor('cinza','3f3244','65525a','594848')}
   <pattern id="cin-ondas" width="227" height="158" patternUnits="userSpaceOnUse">${linha(ondas,'#abe4e0',.88,.23)}</pattern>
   <pattern id="cin-areia" width="143" height="101" patternUnits="userSpaceOnUse">${trilha(areia,'#9d5e2b','none',0,.27)}</pattern>
   <pattern id="cin-relva" width="172" height="127" patternUnits="userSpaceOnUse">${trilha(sombras,'#eedb88','none',0,.13)}${linha(relva,'#595434',.9,.22)}</pattern>
   <pattern id="cin-sulco" width="2.7" height="3" patternTransform="rotate(32)" patternUnits="userSpaceOnUse"><path d="M1 0v3" stroke="#526124" stroke-width=".7" opacity=".51"/></pattern>
   <path id="cin-terra" d="${terra}"/><path id="cin-lagos" d="${agua}"/>
   <clipPath id="cin-continente"><use href="#cin-terra"/></clipPath>
  </defs>
  <g stroke-linejoin="round" stroke-linecap="round">
   <rect x="-2500" y="-2500" width="6500" height="6000" fill="url(#cin-mar)"/>
   <rect x="-2500" y="-2500" width="6500" height="6000" fill="url(#cin-ondas)"/>
   ${contornos('terra',['#4d9fa1',28,.19],['#45b6ae',18,.42],['#5cd0ca',11,.47],['#a2f3d9',6,.92])}
   <use href="#cin-terra" fill="url(#cin-prado)"/>
   <g clip-path="url(#cin-continente)">
    ${zona(norte,'url(#cin-gelo)')}${zona([1015,58,1052,231,1140,249,1290,196,1227,43],'#b77a45')}
    ${zona(sur,'url(#cin-seco)')}${zona(sur,'url(#cin-areia)')}
    ${zona(brasas,'url(#cin-cinza)')}${zona(yermo,'url(#cin-cinza)')}
    ${zona(bosque,'#406b3d',.72)}${zonaNoite}
    ${zona([1345,266,1467,263,1485,321,1441,371,1383,329],'#c67636',.82)}
    ${zona([1347,531,1435,501,1471,537,1440,590],'#435457')}
    ${zona([179,923,524,937,546,1113,173,1113],'#be7244')}
    <rect width="1536" height="1152" fill="url(#cin-relva)"/>
    ${campos}${serras}${copas}
    ${linha(muralha,'#352f3b',7)}${linha(muralha,'#99928b',5)}${linha(muralha,'#f2d6a0',2)}${torres}
    ${contornos('terra',['#ffe7ae',6,.85],['#524838',1.85])}
    ${leitos}
    <use href="#cin-lagos" fill="#28788e" stroke="#405956" stroke-width="1.5"/>
    ${contornos('lagos',['#71c6be',4,.57],['#caead1',1])}
   </g>
  </g>`;
}
const toponimos={
 'Bastião Rochaeterna':'Everstone Keep','Terras Devastadas':'Devastated Lands','Vila Incandecente':'Blazing Village',
 'Terras Férteis':'Fertile Lands','Porto Espólio':'Spoils Harbor','Floresta Eterna':'Eternal Forest',
 'Muralha de Agramar':'Wall of Agramar','Ilha Udo':'Udo Island','Geleiras Infinitas':'Endless Glaciers',
 'Deserto das Nägas':'Näga Desert','Floresta dos Bordos':'Maple Forest','Caldeirão do Mar':'Sea Cauldron',
 'Castelo de Brumhal':'Brumhal Castle','Sopro Invernal':'Winter Breath','Fenda Salgada':'Salt Rift',
 'Arquipélago de Meraghos':'Meraghos Archipelago','Montes Dorskal':'Dorskal Mountains',
 'Deserto Kobálico':'Kobalic Desert','Deserto de Khurzahir':'Khurzahir Desert',
 'Cume das Nevascas':'Blizzard Peak','Ecos de Vaurin':'Echoes of Vaurin',
 'Deserto de Mahrenai':'Mahrenai Desert','Campos de Umetsu':'Umetsu Fields'
};
let papel;
function abreCarta(mapa) {
  // Preserva o relevo ao mudar de ato. Um ponto do atlas não é uma expedição.
  const pinos=atlas.map(([nome,x,y,tipo],i)=>`<g data-lugar="${i}" transform="translate(${x} ${y})">
    <title>${B.lingua&&toponimos[nome]||nome}</title>
    <path d="${['M0-4a4 4 0 1 1-.01 0','M0-6L5-1L0 4L-5-1Z','M-6 3L0-6L6 3Z','M-4-4h8v8h-8Z','M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z','M0-3a3 3 0 1 1-.01 0'][tipo]}" fill="${['#643930','#225c78','#3d5e49','#43384a','#ac4a24','#695438'][tipo]}" stroke="#ffefbd" stroke-width="1.6"/>
    <circle r="9" fill="transparent"/></g>`).join('');
  const comando=(v,titulo,desenho)=>`<button type="button" data-a="visao" data-v="${v}" title="${titulo}" aria-label="${titulo}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="${desenho}"/></svg></button>`;
  mapa.innerHTML=`<svg class="carta-costa" preserveAspectRatio="none" viewBox="0 0 820 540" aria-hidden="true">
   <g class="cin-terreno">${papel??=gravura()}</g>
   <g class="cin-pontos">${pinos}</g>
   <g class="cin-rotas" pointer-events="none"></g>
  </svg>
  <div class="cin-destinos"></div>
  <div class="cin-comandos">
   ${comando('mundo',tt('Ver Cinéria','View Cinéria'),'M12 2a10 10 0 1 1-.01 0M2 12h20M12 2q-10 10 0 20q10-10 0-20')}
   ${comando('ato',tt('Enquadrar o ato','Fit act'),'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M12 9a3 3 0 1 1-.01 0')}
   ${comando('mais',tt('Aproximar','Zoom in'),'M4 12h16M12 4v16')}
   ${comando('menos',tt('Afastar','Zoom out'),'M4 12h16')}
  </div><span class="cin-legenda" hidden></span>`;
  const busca=q=>mapa.querySelector(q),relevo=busca('.cin-terreno'),vias=busca('.cin-rotas');
  const pontos=Array.from(mapa.querySelectorAll('[data-lugar]')),alvos=busca('.cin-destinos'),legenda=busca('.cin-legenda');
  const limite=(v,a,b)=>Math.min(b,Math.max(a,v));
  let rota,vista,botoes,tracado,pedra,origem,ato,pedido=0;
  function projeta() {
    pedido=0;
    const [x,y,w,h]=vista, [u,v,l,t]=rota.vista;
    const a=820/w,b=540/h,distante=w>l*1.12;
    mapa.classList.toggle('distante',distante);
    relevo.setAttribute('transform',`scale(${a} ${b}) translate(${-x} ${-y})`);
    pontos.forEach((p,i)=>{
      const [,lon,lat]=atlas[i],px=(lon-x)*a,py=(lat-y)*b;
      const oculto=px<-12||px>832||py<-12||py>552||origem.includes(i);
      p.style.display=oculto?'none':'';
      if(!oculto)p.setAttribute('transform',`translate(${px} ${py}) scale(${distante?.75:1.03})`);
    });
    const posicoes=botoes.map((botao,i)=>{
      const [,lon,lat]=ancora(C.atos[ato][i]),cx=(lon-x)*a,cy=(lat-y)*b;
      // A legenda tem espaço reservado no enquadramento inicial. No detalhe
      // as ilustrações se aproximam do pino e o ponto fino não se move.
      const zoom=l/w, k=distante?0:Math.min(zoom,1/zoom);
      const px=cx+(rota.p[i][0]-(lon-u)*820/l)*k,py=cy+(rota.p[i][1]-(lat-v)*540/t)*k;
      botao.style.setProperty('--u',px/8.2+'%');
      botao.style.setProperty('--v',py/5.4+'%');
      pedra[i].setAttribute('d',`M${px} ${py}L${cx} ${cy}m0-3a3 3 0 1 1-.01 0`);
      return [px,py];
    });
    for(let i=0;i<tracado.length;i++){
      const [px,py]=posicoes[i],[qx,qy]=posicoes[i+1];
      const curvas=rota.c[i].replace(/-?\d+/g,(n,j,txt)=>{
        const eixo=txt.slice(0,j).match(/-?\d+/g)?.length%2;
        return eixo?((+n*t/540+v-y)*b):((+n*l/820+u-x)*a);
      });
      tracado[i].setAttribute('d',`M${px} ${py} ${curvas} ${qx} ${qy}`);
    }
  }
  function atualiza(proxima) {
    let [x,y,w,h]=proxima;
    x=limite(x,-w*.42,1536-w*.58);y=limite(y,-h*.42,1152-h*.58);
    vista=[x,y,w,h];legenda.hidden=true;
    if(!pedido)pedido=requestAnimationFrame(projeta);
  }
  function zoom(f,cx=.5,cy=.5) {
    const [x,y,w,h]=vista,l=limite(w*f,190,mundo[2]);
    if(l===mundo[2])return atualiza(mundo);
    const t=l*rota.vista[3]/rota.vista[2];
    atualiza([x+(w-l)*cx,y+(h-t)*cy,l,t]);
  }
  function comandoVisao(v) {
    if(v==='mundo')atualiza(mundo);
    else if(v==='ato')atualiza(rota.vista);
    else zoom(v==='mais'?.76:1.32);
  }
  const gestos=new Map();
  let arrastou=false;
  const ponteiro=e=>{
    const r=mapa.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  };
  mapa.onwheel=e=>{
    e.preventDefault();e.stopPropagation();
    zoom(Math.exp(limite(e.deltaY*(e.deltaMode?.05:.00155),-.45,.45)),...ponteiro(e));
  };
  mapa.onpointerdown=e=>{
    if(e.target.closest('.cin-comandos')||e.button!==0)return;
    if(!gestos.size)arrastou=false;
    gestos.set(e.pointerId,ponteiro(e));
    if(gestos.size>1)arrastou=true;
  };
  mapa.onpointermove=e=>{
    const m=gestos.get(e.pointerId);
    if(!m){
      const lugar=e.target.closest('[data-lugar]');
      legenda.hidden=!lugar;
      if(lugar){
        const [x,y]=ponteiro(e);
        legenda.textContent=lugar.querySelector('title').textContent;
        legenda.style.left=limite(x*100,25,75)+'%';
        legenda.style.top=limite(y*100,23,94)+'%';
      }
      return;
    }
    const [x,y]=ponteiro(e),dx=x-m[0],dy=y-m[1];
    if(!arrastou&&Math.hypot(dx*mapa.clientWidth,dy*mapa.clientHeight)<5)return;
    arrastou=true;mapa.classList.add('arrasta');mapa.setPointerCapture(e.pointerId);
    if(gestos.size===2){
      const [u,v]=Array.from(gestos.values()).find(z=>z!==m);
      const dist=(a,b)=>Math.hypot((a-u)*mapa.clientWidth,(b-v)*mapa.clientHeight);
      zoom(limite(dist(...m)/Math.max(1,dist(x,y)),.8,1.25),u,v);
    }else atualiza([vista[0]-dx*vista[2],vista[1]-dy*vista[3],vista[2],vista[3]]);
    gestos.set(e.pointerId,[x,y]);
  };
  mapa.onpointerleave=e=>{legenda.hidden=true;if(!mapa.hasPointerCapture(e.pointerId))gestos.delete(e.pointerId);};
  mapa.onpointercancel=mapa.onpointerup=e=>{
    gestos.delete(e.pointerId);
    if(!gestos.size)mapa.classList.remove('arrasta');
  };
  mapa.addEventListener('click',e=>{
    if(arrastou&&e.detail&&!e.target.closest('.cin-comandos')){
      e.preventDefault();e.stopPropagation();arrastou=false;
    }
  },true);
  mapa.onfocusin=e=>{
    if(!e.target.classList.contains('marco'))return;
    const x=parseFloat(e.target.style.getPropertyValue('--u')),y=parseFloat(e.target.style.getPropertyValue('--v'));
    if(x<8||x>92||y<8||y>92)comandoVisao('ato');
  };
  function enquadra(a,pf,atual) {
    ato=a;rota=rotas[a];vista=rota.vista;
    origem=C.atos[a].map(n=>sitios[n-1]);
    mapa.dataset.ato=ato;
    const lista=C.atos[a].map(C.id);
    alvos.innerHTML=lista.map((k,i)=>local(k,rota.p[i],pf,atual)).join('');
    botoes=Array.from(alvos.children);
    vias.innerHTML=lista.map(()=>'<path fill="#ffe8b0" stroke="#412f2d" stroke-width="1.4" opacity=".87"/>').join('')+
      lista.slice(1).map((k,i)=>`<g fill="none" stroke-linecap="round"><defs><path id="cin-via-${i}"/></defs><use href="#cin-via-${i}" stroke="#ffefcb" stroke-width="9"/><use href="#cin-via-${i}" stroke="#4c3643" stroke-width="4.4" stroke-dasharray="3 10" data-via="${k}" data-de="${lista[i]}"/></g>`).join('');
    pedra=Array.from(vias.querySelectorAll(':scope > path'));
    tracado=Array.from(vias.querySelectorAll('defs > path'));
    legenda.hidden=true;
    projeta();
  }
  return {enquadra,comandoVisao};
}

// Silhuetas em nanquim, orientadas pelo tipo de lugar da expedição.
function marco(n) {
  const torre=(x,y,r=1,c='#c85437')=>`<g transform="translate(${x} ${y}) scale(${r})">
    <path fill="#fbdfaa" d="M-8 2V-31H8V2Z"/><path fill="#b38874" stroke="none" d="M2 1v-31h5V1Z"/>
    <path fill="${c}" d="M-11-30L0-48L11-30Z"/><path d="M0-11v-6M0-47v-10l10 3-10 3" fill="${c}"/></g>`;
  const casa=(x,y,r=1,c='#ce6744')=>`<g transform="translate(${x} ${y}) scale(${r})">
   <path fill="#ffeac4" d="M-17 0V-17L-6-28L15-18V0Z"/><path fill="#b88669" d="M4-17H16V0H4Z"/>
   <path fill="${c}" d="M-21-16L-8-32H9L21-16H4L-8-27L-17-16Z"/>
   <path d="M-10-1V-10H-4V-1M9-10h3M-7-20v3" fill="#705067"/></g>`;
  const arvore=(x,y,r=1,c='#62976d')=>`<g transform="translate(${x} ${y}) scale(${r})">
   <path fill="${c}" d="M-11-11Q-24-22-13-30Q-9-46 3-41Q12-44 14-28Q26-15 10-11Z"/>
   <path d="M0-23V1M-5-21L0-15L7-23" fill="none"/>
   <path stroke="none" d="M-10-28Q-8-40 1-37L-4-28Z" fill="#f0e897" opacity=".7"/></g>`;
  const cidade=cor=>torre(-10,-4,.99,cor)+torre(6,-10,1.15,cor)+casa(12,2,.82,cor)+casa(-15,4,.76,cor);
  // Vinhetas baseadas nas fichas de regions_lore.json e nas plantas de
  // assets/modelos/Place3/mapas. Cada uma identifica a função do lugar.
  const chama=(x,y)=>`<g transform="translate(${x} ${y})"><path fill="#e65a25" d="M-5-1Q-10-7-5-13L-3-9L0-20Q13-4 4-1Z"/><path fill="#ffdf70" stroke="none" d="M-3 0L0-10L3 0Z"/></g>`;
  const vigia=(x,y)=>`<g transform="translate(${x} ${y})">
    <path fill="#d0cbba" d="M-8 0V-29L-10-33V-39H-5V-35H-2V-39H2V-35H5V-39H10V-33L8-29V0Z"/>
    <path fill="#777083" stroke="none" d="M2-31H8V-1H2Z"/><path d="M-4-23V-18M-4-11V-6"/>
    ${chama(0,-39)}</g>`;
  const montes=`<path d="M-42 0L-28-47L-19-32L-7-67L6-38L21-57L43 1Z" fill="#5b6984"/><path d="M-21-28L-7-67L6-38L-2-43L-9-34L-11-45Z M13-46L21-57L31-34L23-42L20-39Z" fill="#fffdf6"/>`;
  const mar=`<path d="M-39 3q6-6 13 0t13 0t13 0t13 0t13 0t13 0" fill="none" stroke="#27455b" stroke-width="3"/>`;
  const vela=`<path d="M-31-10L27-9L36-15L22 2H-19Z" fill="#8a5740"/><path d="M-6-9V-60L8-56L-6-51" fill="#b44638"/><path d="M-4-49Q20-44 24-14L-3-17Z" fill="#f6e8b8"/><path d="M-9-40L-31-15H-9Z" fill="#cc6045"/>`;
  let f;
  if(n===1)f=`<path fill="#9d95a0" d="M-40-25H40V0H-40Z"/><path fill="#e3dcc5" d="M-40-27H40V-21H-40Z"/><path d="M-21 0V-9Q-15-22-9-9V0M9 0V-9Q15-22 21-9V0" fill="#413547"/>`+vigia(-30,1)+vigia(30,1)+vigia(0,-7);
  else if(n===2)f=arvore(-10,-12,1.37)+arvore(21,-11,.96)+`
   <path fill="#697e44" d="M-42 0Q-44-29-17-31Q-1-51 24-30Q40-30 43 0Z"/>
   <path fill="#fbdda1" d="M-37-1V-17L-27-25L-13-18V0ZM-10 2V-22L8-34L27-23V2Z"/>
   <path fill="#9faa4c" d="M-41-16Q-33-31-25-28L-10-21Q2-41 12-37L33-23L28-20L9-31L-8-18L-25-22Z"/>
   <path fill="#815132" d="M1 2V-14L6-18H11L16-14V2Z M-28-2V-12H-21V-2Z"/>
   <path d="M5-12V0M11-12V0"/><path fill="#ffbe5c" d="M-6-13h4v6h-4ZM19-13h4v6h-4Z"/>
   <path fill="#b96b47" d="M-14 1H-5V-6H-14ZM31 0V-12H38V0Z"/>`;
  else if(n===3)f=montes+`<path fill="#936343" d="M-14 3L-9-36H10L15 3Z"/>
   <path fill="#ffb341" d="M-13-33V-50H13V-33Z"/><path d="M-6-48V-34M6-48V-34M-10-30L10-10M10-30L-10-10"/>
   <path fill="#fff7cd" d="M-18-49L1-64L18-49L9-46L2-50L-6-47Z"/>`+casa(-22,3,.87,'#f1f0e3')+casa(23,2,.84,'#c6e6e5');
  else if(n===4)f=`<path d="M-42 3L-34-19L28-19L43 3Z" fill="#e9b64e"/><path d="M-24-17L-32-1M-15-17L-20 0M25-17L31 0" stroke="#a46c35"/>
    <path d="M-17 0L-12-29L-5-44L4-29L9 0Z" fill="#ffefcc"/><path d="M-18-30L-5-50L8-30Z" fill="#b95632"/>
    <path d="M-5-30L20-53L25-45L-5-30L17-8L8-3L-5-30L-30-9L-35-17L-5-30L-28-51L-18-58Z" fill="#fff8de"/>
    <circle cx="-5" cy="-30" r="4" fill="#ce6535"/>`+casa(24,1,.74);
  else if(n===5)f=`<path fill="#925039" d="M-34 0V-53H-27V0ZM-39-51L5-61V-55L-39-45Z"/><path d="M-5-54V-34M-27-31L-12-53"/>
   <path fill="#dc9b4d" d="M-13-35H2V-19H-13Z"/><path d="M-12-34L0-19M-12-20L0-34"/>
   <path fill="#af713e" d="M-43-12H20V-7H-43Z M-37-6H-30V3H-37Z M-16-6H-9V3H-16Z"/>`+`<g transform="translate(17 0) scale(.8)">${vela}</g>`+mar;
  else if(n===6)f=`<path fill="#48445a" d="M-37 0L-29-40L-15-24L-9-39L14 0Z"/>`+vela+mar;
  else if(n===30)f=`<path fill="#d39557" d="M-40 1L-33-36L-19-44L-6-33L-17 2ZM9-16L22-35L39-21L42 2L7 1Z"/>`+casa(-26,-31,.63,'#c05d41')+`<g transform="translate(1 3) scale(.74)">${vela}</g>`+mar;
  else if(n===10)f=torre(-12,-7,.89,'#36736e')+casa(7,1,1.37,'#407778')+`<path d="M-33 0L-32-20H-14L-17 1Z" fill="#c8b3a0"/><path d="M-37-19Q-38-35-23-35Q-7-35-8-19Z" fill="#97744e"/><path d="M-30-26h1M-23-30h1M-17-24h1" stroke="#f7dda2" stroke-width="4"/>`;
  else if(n===18)f=montes+`<path fill="#c4b692" d="M-28-3V-27L0-45L28-27V-3L17-4V-18L0-30L-17-18V-3Z"/><path d="M-15-3L-15-16L0-26L15-16V-3Z" fill="#27243e"/>`+mar;
  else if(n===8)f=`<path fill="#ffcc71" d="M16-65A23 23 0 1 0 31-28Q-2-19 16-65Z"/>`+cidade('#546793');
  else if(n===20)f=arvore(-24,-1,1.12,'#faf8ef')+casa(7,-1,1.26,'#6586aa')+casa(-11,2,.83,'#486279');
  else if(n===16)f=`<path d="M-39 0L-10-45H9L38 0Z" fill="#6f5658"/><path d="M-21-32L-10-45L-13-59L-3-51L4-65L7-48L18-55L10-43L20-26L8-34L3-20L-1-40Z" fill="#ed7c34"/>`+casa(-6,2,.75);
  else if(n===22)f=torre(-13,-2,1.05,'#477583')+torre(13,-2,1.05,'#477583')+casa(0,2,.89,'#6782b7');
  else if(n===23)f=arvore(-20,1,1.1,'#95bcdb')+arvore(20,0,1.14,'#f7f2ed')+torre(0,2,1.23,'#42618a');
  else if(n===24)f=montes+casa(-4,-16,.72,'#354f75')+casa(19,2,.85,'#386c95');
  else if(n===7)f=cidade('#784862');
  else if(n===19)f=montes+torre(-13,0,.73,'#577598')+torre(13,0,.73,'#577598')+`<path d="M-8 0V-17L0-24L8-17V0Z" fill="#423848"/>`;
  else if(n===25)f=montes+cidade('#c34425');
  else if([9,29].includes(n))f=arvore(-21,-3,1.08,n===9?'#568c72':'#bb4c35')+arvore(21,0,.92,n===9?'#488465':'#b54636')+arvore(1,3,1.46,n===9?'#98ae65':'#db782e');
  else if(n===12)f=torre(-17,1,.74,'#e8a351')+torre(0,1,1.19,'#bc6635')+torre(17,1,.93,'#e8a351');
  else if(n===15)f=arvore(-23,-1,1.13,'#88a865')+torre(13,-2,1.1,'#33837c')+casa(-5,1,.92,'#d18532')+mar;
  else if(n===17)f=torre(20,-3,.92,'#9a3425')+casa(14,1,.81)+`<g transform="translate(-14 0) scale(.88)">${vela}</g>`+mar;
  else if(n===21)f=montes+torre(-22,-11,.72,'#66507a')+torre(19,-11,.72,'#66507a')+`<path fill="#dfbc82" d="M-30-23H28V-14L18-13Q0-24-19-13H-29Z"/>`+casa(0,-21,.61,'#703e4a');
  else if(n===11||n===14)f=torre(-25,1,.76,'#44948f')+torre(25,1,.76,'#44948f')+`<path d="M-18 2V-25H18V2Z" fill="#f7d49d"/><path d="M-21-24Q-20-42 0-51Q20-44 21-24Z" fill="${n%2?'#33837c':'#cd7634'}"/><path d="M-6 2V-9L0-16L6-9V2M0-50v-10" fill="#735464"/>`;
  else if(n===27)f=torre(-22,0,.92,'#724259')+torre(22,0,.92,'#724259')+`<path d="M-19 0V-36L0-61L19-36V0Z" fill="#aa97a1"/><path d="M-7 0V-16L0-24L7-16V0" fill="#423752"/><circle cy="-36" r="7" fill="#d68342"/>`;
  else if(n===28)f=`<path fill="#d14b2a" d="M-23 0V-45H-15V0ZM15 0V-45H23V0ZM-33-31H33V-26H-33Z"/><path fill="#5c3040" d="M-42-51Q0-42 42-51L33-40H-33Z"/><path fill="#d9b374" d="M-5-41H5V-26H-5Z"/>`;
  else f=`<path d="M-36 1L-23-32L-12-16L0-57L17-22L25-32L37 1Z" fill="${n===13?'#b58e71':'#736080'}"/><path d="M-16 0L-6-19Q0-25 6-19L16 0M-3-29L0-45L5-30" fill="#34304c"/>`;
  return `<svg class="carta-lugar" viewBox="-48 -74 96 86" aria-hidden="true"><ellipse rx="38" ry="8" fill="#333044" opacity=".25"/><g stroke="#342d47" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${f}</g></svg>`;
}
const cadeado=`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 9V6a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.3"/><rect x="3" y="8" width="14" height="11" rx="2" fill="currentColor"/></svg>`;
function local(k,a,pf,atual) {
  const x=C.exp[k],r=C.aberta(pf,k),feita=pf.jornada.vitorias[k],agora=k===atual&&!feita;
  const estado=feita?tt('Concluída','Completed'):agora?tt('Missão atual','Current quest'):r?tt('Disponível','Available'):tt('Bloqueada','Locked');
  return `<button class="marco${r?'':' trancado'}${agora?' agora':''}" data-a="passagem" data-v="${k}" aria-label="${nome(x)}, ${estado}" style="--u:${a[0]/8.2}%;--v:${a[1]/5.4}%">
    ${marco(x.num)}<span>${feita?'✓ ':r?'':cadeado}${nome(x)}</span></button>`;
}
// PROPOSTA · Pedidos, pistas e chegada ao chefe na margem do mapa. Fontes em docs/astra/CRONICA-V3.md.
const cronicas={
  x02:[["Dita, intendente da escolta","Dita, convoy quartermaster"],
       ["Eu tenho quarenta lanceiros pra levar a Agramar. Sabe quantos passaram pela ponte? Dois. Preciso de vocês pra tirar os salteadores de lá.","I’ve got forty lancers bound for Agramar. Know how many made it over the bridge? Two. I need your help clearing those bandits out."],
       ["O Campeão pagou o pedágio pra ver o que acontecia. Deixaram ele passar. Quando o lanceiro atrás dele pisou na ponte, baixaram a cancela.","The Champion paid the toll to see what would happen. They let him through. As soon as the lancer behind him stepped onto the bridge, the gate came down."],
       ["A Alma Sombria seguiu o cobrador até o bosque. O Velino já tinha pago ao Capitão dos Salteadores pra barrar a tropa. Os três heróis foram enfrentar o capitão.","Shadow Soul tailed the toll collector into the woods. The Vellum had paid the Bandit Captain to stop the troops. All three heroes went to face him."]],
  x01:[["Bento, sargento da muralha","Bento, wall sergeant"],
       ["Quem tá aí embaixo? Dita? Manda os aventureiros subirem. Perdi a primeira torre pra Umbra e a névoa já tá entrando na segunda.","Who’s down there? Dita? Send the adventurers up. I lost the first tower to the Umbra and the mist’s creeping into the second."],
       ["Dois vigias davam o mesmo alarme, cada um de uma ponta do muro. O Cavaleiro Arcano viu uma bandeira na névoa e reconheceu a que a guarda tinha perdido.","Two sentries sounded the same alarm at opposite ends of the wall. The Arcane Knight spotted the guard’s missing banner in the mist."],
       ["A bandeira veio marchando sozinha pela brecha, com uma tropa inteira atrás. O Campeão juntou os lanceiros na escada pra deter o Estandarte Vivo.","The banner marched through the breach on its own with an army at its heels. The Champion rallied the lancers on the steps to stop the Living Standard."]],
  x03:[["Mirela, guia da patrulha","Mirela, patrol guide"],
       ["Saí daqui com seis batedores. Na volta achei as pegadas dos seis indo pro Norte. Agramar fica pro outro lado. Vocês vêm comigo buscar a patrulha?","I set out with six scouts. Now all six sets of tracks head north. Agramar’s the other way. Come help me find my patrol?"],
       ["No mirante, a Alma Sombria encontrou os batedores seguindo um sétimo par de pegadas. Um guia com a insígnia da guarda tinha dado a ordem de desvio.","At the lookout, Shadow Soul found the scouts following a seventh set of tracks. A guide wearing a guard badge had ordered the detour."],
       ["Mirela conhecia aquela insígnia. Estava no abrigo desde o inverno passado. O Onryō do Caminho Perdido fechou a trilha assim que ela tentou pegar o grupo de volta.","Mirela knew that badge. It had hung in the lodge since last winter. The Spirit of the Lost Road blocked the trail as she tried to lead her scouts back."]],
  x04:[["Dalva, capitã da milícia","Dalva, militia captain"],
       ["Pus farda nos espantalhos pra enganar os saqueadores. Agora tem um batalhão no meu milharal. Dá pra segurar a cerca enquanto eu tiro as carroças de trigo?","I dressed the scarecrows in uniform to fool the raiders. Now there’s a battalion in my corn. Can you hold the fence while I get the grain wagons out?"],
       ["Na primeira fileira só havia palha. Na segunda, homens do Velino usavam os chapéus dos bonecos pra chegar ao canal sem chamar a atenção da milícia.","The first rank was all straw. In the second, Vellum men wore scarecrow hats to slip past the militia and reach the canal."],
       ["O líder dos saqueadores arrancou a trava da comporta. Quando ele girou a chave, a água correu na direção das carroças de Dalva.","The raider leader broke the sluice lock. He turned the key and sent the water straight at Dalva’s wagons."]],
  x05:[["Vicente, fiscal do cais","Vicente, port inspector"],
       ["Segurem a partida dos barcos pra mim. Aqui na guia diz que isso é uma caixa de flechas. Desde quando flecha dá coice?","I need you to hold those boats. The manifest says that’s a case of arrows. Since when do arrows kick?"],
       ["Os caixotes do exército tinham ido parar na ilha das comportas. No lugar das flechas, a Alma Sombria achou fardos quentes com folhas de Mírnalor.","The army’s crates had been taken to Sluice Island. In place of arrows, Shadow Soul found warm bales of Mírnalor leaves."],
       ["Vicente viu a lona se rasgar e correu pra soltar as amarras. A Aberração de Carga Quente já tinha uma raiz no barco que levava as flechas.","The canvas tore. Vicente ran to cast off, but the Hot Cargo Horror already had a root wrapped around the boat carrying the arrows."]],
  x06:[["Dimas, piloto da Vigília","Dimas, Vigil pilot"],
       ["Aquele navio pirata levou a tripulação do nosso barco de sinais. Meu bote passa por baixo dos canhões. Quem vem comigo tirar o pessoal de lá?","That pirate warship took the crew of our signal boat. My skiff fits under the guns. Who’s coming with me to get them out?"],
       ["Das Docas Altas, Dimas assobiou o toque da Vigília. O último marinheiro do cais jurou que a resposta veio debaixo da escotilha do navio pirata.","From the High Docks, Dimas whistled the Vigil call. The last sailor on the quay swore the answer came from beneath the pirate ship’s hatch."],
       ["Dimas deixou o bote no cais. O convés se dobrou sobre a escotilha. Pra tirar os marinheiros de lá, os heróis iam ter que enfrentar o próprio navio.","Dimas left the skiff at the quay. The deck folded over the hatch. To get the sailors out, the heroes would have to fight the ship itself."]],
  x07:[["Sabine, oficial vampira","Sabine, vampire officer"],
       ["Duas batidinhas na porta e o sino toca a retirada. Foi assim ontem. Hoje deixei dois vampiros na portaria. Quero vocês de olho na torre.","Two taps on the door and the bell sounds the retreat. That’s how it went yesterday. I’ve posted two vampires at the gate. I need you watching the tower."],
       ["Nas Baixas do Lobo, Sabine ouviu as batidas outra vez. O Cavaleiro Arcano viu uma luz piscar na janela do castelo. Alguém avisava a torre pelo espelho.","Sabine heard the taps again in the Wolf Quarter. The Arcane Knight caught a flash in a castle window. Someone was signaling the tower with a mirror."],
       ["O Profanador do Véu tinha roubado o selo de Sabine. Quando a porta cedeu, ele largou o espelho e se pendurou na corda do sino.","The Veil Defiler had stolen Sabine’s seal. When the door gave way, he dropped the mirror and threw his weight on the bell rope."]],
  x08:[["Aenora, vigia élfica","Aenora, elven lookout"],
       ["Meu turno no observatório acabou faz horas. Se eu sair agora, vão mandar a retirada de novo. Vocês podem seguir a luz com a Nima?","My shift at the observatory ended hours ago. If I leave, they’ll send the retreat signal again. Can you follow the light with Nima?"],
       ["Lunaris, 1249. Nima cobriu a lente com uma asa. A luz continuou piscando na lagoa, bem onde o reflexo da Lua Negra tinha parado em 1236.","Lunaris, 1249. Nima covered the lens with one wing. The light kept flashing on the lake, right where the Black Moon’s reflection had stopped in 1236."],
       ["A mancha na Lua continuava no mesmo lugar. Na lente falsa, um pedaço da escuridão ganhou corpo. O Cavaleiro levantou o escudo.","The shadow on the moon stayed still. A piece of darkness took shape on the false lens. The Knight raised his shield."]],
  x09:[["Nima, fada batedora","Nima, fairy scout"],
       ["Abaixa um pouquinho. Tá vendo esse corte na folha de Mírnalor? É o sinal das fadas pra deixar passar a guarda. Quero saber quem ensinou isso ao Velino.","Bend down a little. See that cut in the Mírnalor leaf? That’s how we fairies let the guard through. I want to know who taught the Vellum."],
       ["Em Sîrhael, a Alma Sombria pegou uma patrulha seguindo as marcas do inimigo. Uma prensa copiava o corte das fadas em centenas de folhas.","In Sîrhael, Shadow Soul caught a patrol following enemy marks. A press was copying the fairies’ cut onto hundreds of leaves."],
       ["Na clareira de Solaelin, a Colhedora do Velino virou o último cesto no chão. Enquanto os soldados corriam atrás dos papéis, ela sacou a lâmina.","In the Solaelin clearing the Vellum Harvester tipped out her last basket. As the soldiers chased the loose papers, she drew her blade."]],
  x10:[["Olívia, cabo da guarda","Olívia, guard corporal"],
       ["Eu mesma revirei cada carroça que entra no abrigo. Só trazem comida. Quero vocês no porão enquanto eu confiro o que sai daqui.","I searched every wagon going into the shelter myself. Just food. I need you in the cellar while I check what’s going out."],
       ["Atrás dos sacos de cogumelos, a Alma Sombria encontrou Lia, copista do Velino. Era ela que assinava por Bento. A tinta ainda tava fresca na ordem pra frota.","Behind sacks of mushrooms, Shadow Soul found Lia, a Vellum scribe. She’d been signing Bento’s name. The ink on the order to the fleet was still wet."],
       ["Lia mostrou onde guardavam os carimbos. Na porta do túnel, o homem que servia a sopa vestiu a armadura do culto de Mórbus e chamou os paladinos.","Lia showed them where the stamps were kept. At the tunnel entrance, the man who served the soup put on the armor of the cult of Mórbus and called his paladins."]],
  x11:[["Halima, chefe de sapadores","Halima, chief sapper"],
       ["O Sul prometeu seis canhões pra Agramar. Trouxe o primeiro até aqui e a roda atravessou o chão da feira. Alguém desce comigo pra ver o tamanho do estrago?","The South promised Agramar six guns. I got the first one this far and a wheel went through the market floor. Who’ll come down and check the damage?"],
       ["O Campeão ergueu o eixo pra Halima tirar a roda. Pela abertura dava pra ver as âncoras da praça balançando no ritmo do tambor da artilharia.","The Champion lifted the axle so Halima could free the wheel. Through the hole she saw the square’s anchors swinging in time with the artillery drum."],
       ["A ordem de silêncio correu pela coluna. Lá no fundo a pedra ainda tremia. A Mãe das Mil Vibrações vinha pela galeria que sustentava o resto dos canhões.","The column fell silent on command. Deep below, the stone still shook. The Mother of a Thousand Tremors was coming up the gallery beneath the other guns."]],
  x12:[["Amir, mestre de sinais","Amir, signal master"],
       ["Escuta. Duas notas pra avançar. Fui eu que toquei. Agora presta atenção na terceira. Preciso que alguém lá na torre descubra quem tá mandando a tropa voltar.","Listen. Two notes to advance. I played those. Now listen for the third. I need someone in the tower to find out who’s calling the troops back."],
       ["Do alto do Anel Médio, os heróis viram uma bandeira de retirada presa nos tubos do órgão. O vento fazia a seda bater no mesmo tubo a cada rajada.","From the Middle Ring the heroes saw a retreat flag caught in the organ pipes. Every gust slapped the silk against the same pipe."],
       ["A Coluna de Sopro atravessou a ponte. Quando a seda baixou, Amir viu o afinador puxar a bandeira para dar outra ordem de retirada.","The wind column swept over the bridge. As the silk fell, Amir saw the tuner tug the flag for another retreat."]],
  x13:[["Tamur, guia da coluna","Tamur, column guide"],
       ["Eu mandei tirar os guizos de todos os arreios. Tem alguma coisa tocando debaixo da areia e as mulas empacaram. Vocês vão na frente?","I had every bell taken off the harnesses. Something’s ringing under the sand and the mules won’t budge. Will you go ahead?"],
       ["A cada passo do Cavaleiro, o sininho da bandeira respondia ao som das dunas. A Alma Sombria seguiu o barulho até as marcas de uma carroça do Velino.","At every step the Knight’s little bell answered the sound in the dunes. Shadow Soul followed the ringing to the tracks of a Vellum wagon."],
       ["O Ídolo-Mor ainda dormia, mas uma escama dele se enrolou na roda da carroça. O Cavaleiro correu pra soltar a carga antes que os sinos acordassem o gigante.","The Great Idol still slept, but one of its scales coiled around the wagon wheel. The Knight rushed to free the cargo before the bells woke the giant."]],
  x14:[["Tabatha, do Nexus","Tabatha, Nexus liaison"],
       ["Meu bem, se ouvir minha voz mandando a artilharia voltar, pode ignorar. Eu vou ficar aqui com o artilheiro. Você dá uma olhada no depósito pra mim?","Dear, if you hear my voice telling the gunners to turn back, pay it no mind. I’ll be right here with them. Would you check the warehouse for me?"],
       ["Na Câmara de Véu, uma peça de cristal repetiu a ordem na voz de Tabatha. O Cavaleiro encostou o sininho na porta e ouviu a resposta da frota.","In the Veil Chamber, a crystal relic repeated the order in Tabatha’s voice. The Knight held the little bell to the door and heard the fleet answer."],
       ["Pra cortar a ligação, era preciso tirar a peça do poço. Assim que o Campeão estendeu a mão, a Aberração de Artefato Despertado atravessou a tampa.","They had to lift the relic out of the well to break the link. As the Champion reached for it, the Awakened Relic burst through the lid."]],
  x15:[["Hadir, barqueiro da escolta","Hadir, escort boatman"],
       ["Recebi duas ordens pra levar os canhões pelo lago. Uma de vocês, outra de um barqueiro igualzinho a mim. Subam a bordo que eu mostro onde ele tá.","I’ve had two orders to ferry the guns across the lake. One from you, one from a boatman who looks just like me. Come aboard. I’ll show you."],
       ["Nos juncos, a luz da Lua Vermelha atravessou o fundo do outro barco. Era uma miragem. Três barcaças carregadas já seguiam a cópia rumo aos bancos de areia.","In the reeds, the Red Moon shone through the other boat. A mirage. Three loaded barges were already following it toward the sandbars."],
       ["Hadir cortou o caminho da primeira barcaça. O outro barqueiro perdeu a sombra e virou uma onda com um remo no meio.","Hadir cut across the lead barge. The other ferryman lost his shadow and turned into a wave with an oar at its center."]],
  x16:[["Irsara, vidreira da armada","Irsara, fleet glassmaker"],
       ["Terminei as lentes que o Cavaleiro pediu. Só falta tirar as duas da fornalha. Quem me leva até lá? A guarda de vidro expulsou meus ajudantes.","I finished the Knight’s lenses. All I have to do is take them out of the furnace. Who’ll get me there? The glass guard drove my helpers out."],
       ["Irsara girou uma das lentes até os dois pontos de luz virarem um só no espelho. Duas fendas na parede se acenderam com o brilho do magma.","Irsara turned one lens until the two points of light became one in the observatory mirror. Two cracks in the wall lit up with the glow of magma."],
       ["O Guardião Vidrado da Forja Anterior se plantou na saída. Irsara embrulhou as lentes no avental e esperou o Campeão abrir caminho.","The Glazed Forge Warden planted himself in the doorway. Irsara wrapped the lenses in her apron and waited for the Champion to clear the way."]],
  x17:[["Navoris, correio da frota","Navoris, fleet courier"],
       ["A lente da capitânia tá na última carroça. Apostei com Dimas que entregava antes da maré virar. Se vocês pegarem os salteadores, eu ainda ganho essa.","The flagship’s lens is in the last wagon. I bet Dimas I’d deliver it before the tide turned. Catch those raiders for me and I might still win."],
       ["No pátio, os ladrões devolveram a sacola por conta própria. O primeiro navio de guerra já virava de lado. Por baixo dele passava uma sombra maior que o píer.","In the yard the thieves handed the bag back willingly. The first warship was listing. A shadow longer than the pier passed beneath it."],
       ["A sombra voltou. Dimas correu com a lente pelo píer enquanto os aventureiros atraíam o Leviatã de Recife pra longe da capitânia.","The shadow came back. Dimas sprinted down the pier with the lens while the adventurers drew the Reef Leviathan away from the flagship."]],
  x18:[["Rilka, guarda dos selos","Rilka, keeper of the seals"],
       ["Bah, a porta de Agramar vai cair na próxima carga. Eu tenho uma galeria que leva direto às minas de ferro. Tu me ajuda a liberar a passagem?","Agramar’s gate won’t take another charge. I’ve got a gallery straight through to the iron mines. Will you help me clear it?"],
       ["Rilka achou o primeiro selo do ossário no forro da bota de um ladrão. Os outros dois serviam de peso pra rede de pesca. Já dava pra ouvir as asas lá embaixo.","Rilka found one ossuary seal in a thief’s boot. The other two weighed down a fishing net. Wingbeats already echoed below."],
       ["Rilka já ia encaixar os três selos quando a sombra deles abriu as asas na porta do ossário. O Cavaleiro puxou a espada e foi pra cima do Dragão-Ossário do Eco.","Rilka was about to fit the three seals when their shadow spread its wings across the ossuary door. The Knight drew his sword and charged the Ossuary Dragon Echo."]],
  x19:[["Torgun, mestre da mina","Torgun, mine foreman"],
       ["Duas pancadas pra subir o ferro. Eu nem encostei o martelo na viga e o guincho já tá puxando. Quem desce comigo pra parar isso?","Two taps to haul up the iron. My hammer hasn’t touched the beam and the winch is already turning. Who’s coming down to stop it?"],
       ["Torgun largou o martelo. A pedra continuou batendo. Dessa vez a Alma Sombria sentiu a parede vibrar um instante antes de o guincho soltar a corrente.","Torgun put down his hammer. The rock kept knocking. This time Shadow Soul felt the wall shake just before the winch dropped its chain."],
       ["No Profundário, dois Elementais de Pedra Anciã batiam no mesmo apoio. O Campeão passou a corrente no ombro e esperou os dois erguerem os punhos.","In the deep chamber, two Elder Stone Spirits pounded the same support. The Champion shouldered the chain and waited for them to raise their fists."]],
  x20:[["Lia, copista do Velino","Lia, Vellum copyist"],
       ["Fui eu que troquei o mapa da escolta. Escondi o de verdade no gelo, lá perto das torres da guarda. Me levem até lá que eu ainda consigo salvar o comboio.","I switched the escort’s map. I hid the real one in the ice by the towers on the crossguard. Get me there and I can still save the convoy."],
       ["A Alma Sombria abriu o mapa falso contra a luz. Por baixo da estrada que acabava no vale, dava pra ver os riscos de uma passagem sob a muralha.","Shadow Soul held the false map up to the light. Beneath the road that ended in the valley, faint lines traced a passage under the wall."],
       ["Uma picareta do Velino acertou o gelo bem na base da espada. O Guardião da Montanha saiu da parede. Enquanto Lia soltava o mapa, o Campeão correu pra enfrentar o gigante.","A Vellum pick struck the ice at the base of the sword. The Mountain Warden stepped out of the wall. As Lia worked the map loose, the Champion charged the giant."]],
  x21:[["Volrik, engenheiro da ponte","Volrik, bridge engineer"],
       ["Cinco candidatos ao trono e nenhum quer consertar a ponte do outro. Eu faço o serviço se vocês tirarem a guarda da forja de cima dos meus pedreiros.","Five claimants to the throne and none will fix another man’s bridge. I’ll do the job if you get the forge guard off my masons’ backs."],
       ["Volrik mostrou aos heróis as cinco ordens de serviço. Onde uma mandava erguer o arco, a outra mandava derrubar. A máquina da forja cumpria as duas.","Volrik showed the heroes all five orders. One said to build the arch, another to tear it down. The forge machine was following both."],
       ["A primeira carroça de ferro já tava na ponte quando o Construto-Mestre da Forja agarrou a pedra do meio. Os dois sindicatos vinham com o Selo do Dobro. O Campeão foi pra cima da máquina.","The first iron wagon was already on the bridge when the Forge Master Construct grabbed the keystone. Both guilds were on their way with the Double Seal. The Champion charged the machine."]],
  x22:[["Inácia, costureira da guarda","Inácia, guard seamstress"],
       ["Pega a ponta desse fio pra mim. Tá sentindo o puxão? Alguém lá dentro da academia tá desmanchando as capas de inverno da guarda.","Hold the end of this thread for me. Feel that tug? Someone in the academy is unraveling the guard’s winter cloaks."],
       ["A linha entrava na cripta por baixo da porta. A cada ponto que escapava, o frio voltava a entrar nas capas. A tropa não ia passar do primeiro vale.","The thread ran under the crypt door. Every lost stitch let more cold through the cloaks. The troops wouldn’t get past the first valley."],
       ["O Devorador de Trama puxou a agulha e a capa do Campeão foi junto. Inácia agarrou a outra ponta da linha pra dar tempo aos heróis de chegar perto.","The Weave Eater tugged its needle, dragging the Champion’s cloak along. Inácia caught the other end to give the heroes time to close in."]],
  x23:[["Célio, sentinela do vale","Célio, valley sentry"],
       ["Se ouvirem minha voz mandando virar à esquerda, façam um favor pra mim. Vão atrás dela. Eu vou ficar aqui impedindo o pessoal de obedecer.","If you hear my voice calling for a left turn, do me a favor and follow it. I’ll stay here and keep the men from obeying."],
       ["O eco chamou os soldados antes mesmo de Célio abrir a boca. O Cavaleiro guardou a corneta e passou a marcar o passo no escudo do Campeão.","The echo called out to the soldiers before Célio opened his mouth. The Knight put his horn away and beat time on the Champion’s shield."],
       ["Na Cripta Reversa, o Horror Maior dos Ecos aprendeu o ritmo do escudo. A coluna começou a virar pra esquerda. Os heróis correram pra calar a criatura.","In the Reverse Crypt, the Greater Echo Horror picked up the beat. The column started turning left. The heroes rushed to silence the creature."]],
  x24:[["Hekla, vigia dos telhados","Hekla, rooftop lookout"],
       ["Os corvos de gelo levaram as mensagens pro telhado. A última é pra forja de Zar’Kantar. Tem alguém aí que sobe essa escada mais depressa do que eu?","The ice ravens took the dispatches up to the roof. The last one’s for the forge at Zar’Kantar. Anyone here faster up a ladder than me?"],
       ["Do alto do quartel, Hekla viu as tiras de papel entre as telhas de um ninho. Debaixo da asa de uma Greatwyvern, os filhotes dos corvos aprendiam a voar.","From the barracks roof Hekla saw dispatches tucked between the tiles of a nest. Beneath a Greatwyvern’s wing, young ravens were learning to fly."],
       ["A Greatwyvern menor cobriu o ninho quando a escada bateu na beirada. A Alma Sombria foi pelo telhado buscar o recado. Cabia aos outros segurar a fera.","The Lesser Greatwyvern shielded the nest as the ladder hit the ledge. Shadow Soul went over the roof for the dispatch. The others had to hold the beast off."]],
  x25:[["Zelkar, ferreiro do portão","Zelkar, gate smith"],
       ["O ferro chegou e o fogo apagou. Olha essa dobradiça. Se o portão ficar pronto hoje, ainda dá pra salvar a muralha. Me ajudem a acordar a forja.","The iron’s here and the fire’s out. Look at this hinge. If we finish the gate today, we can still save the wall. Help me wake the forge."],
       ["Por baixo das galerias, o calor fugia por um cano rachado. Enquanto Zelkar fazia a solda, os heróis ouviram a primeira batida vir do fundo do poço.","Heat was escaping through a cracked pipe beneath the galleries. As Zelkar welded it shut, the heroes heard the first beat from the bottom of the pit."],
       ["O Coração de Forja Adormecido acordou de uma vez. Um jato de fogo arrancou a válvula do chão. Zelkar precisava dos heróis entre ele e o coração.","The Sleeping Forge Heart woke with a start. A blast of fire tore the valve loose. Zelkar needed the heroes between him and the heart."]],
  x26:[["Bento, sargento da muralha","Bento, wall sergeant"],
       ["Toda vez que aquele sino toca, a Umbra se junta de novo. Vou abrir o portão só o tempo de vocês saírem. Preciso saber de onde vem o toque.","Every time that bell rings, the Umbra regroups. I’ll open the gate just long enough to let you out. I need to know where the sound’s coming from."],
       ["Na Boca da Cicatriz, a Alma Sombria encontrou o túnel do mapa de Lia. Por ali o Velino levava relíquias da catedral e a tropa da Umbra voltava pro muro.","At the Mouth of the Scar, Shadow Soul found the tunnel on Lia’s map. The Vellum used it to smuggle relics from the cathedral. The Umbra used it to reach the wall."],
       ["O Cavaleiro ouviu o sino sob o telhado de Sant’Almira. O Ceifador de Hábito ergueu a foice e a coluna inteira se virou na direção dos heróis.","The Knight heard the bell beneath the roof of Sant’Almira. The Reaper in Robes raised its scythe and the whole column turned on the heroes."]],
  x27:[["Lirana Solveigh, do Nexus","Lirana Solveigh, Nexus commander"],
       ["A muralha aguenta mais uma carga. Duas eu já não garanto. Preciso que vocês calem o sino da catedral antes da próxima.","The wall can take one more charge. I can’t promise two. I need you to silence the cathedral bell before the next one."],
       ["O Hierofante achava que chamava a antiga guarda da catedral. Pela fresta do telhado, a Alma Sombria viu a tropa da Umbra marcar o passo a cada toque.","The Hierophant thought he was calling the old cathedral guard. Through a gap in the roof, Shadow Soul saw the Umbra march in step with each peal."],
       ["O Campeão abriu a porta pro Cavaleiro Arcano alcançar a corda. O Hierofante de Sant’Almira ergueu o báculo contra os três e o sino começou a balançar.","The Champion forced the door so the Arcane Knight could reach the rope. The Hierophant of Sant’Almira raised his staff against all three as the bell began to swing."]],
  x28:[["Kohana, guarda do cortejo","Kohana, procession guard"],
       ["Meus guardas contaram duas fileiras na Procissão Branca. Eu só organizei uma. Preciso que vocês escoltem o cortejo até o templo.","My guards counted two lines in the White Procession. I only formed one. I need you to escort the procession to the temple."],
       ["No sétimo portão, Kohana virou uma das lanternas. Dois nomes se sobrepunham no papel. Uma companhia de espíritos seguia o estandarte errado.","At the seventh gate Kohana turned a lantern around. Two names overlapped on the paper. A company of spirits was following the wrong banner."],
       ["Os Onryōs Trazidos por Engano tomaram a escada do templo como se ainda estivessem de guarda. Nem Kohana conseguiu convencer a tropa a baixar as armas.","The Misplaced Spirits took the temple steps as if they were still on duty. Even Kohana couldn’t persuade the troops to lower their weapons."]],
  x29:[["Kaito, guia dos arqueiros","Kaito, archers’ guide"],
       ["Meus arqueiros deixaram flechas na trilha pra marcar a volta. Essa aqui veio parar aos meus pés três vezes. Vocês me levam até o vale?","My archers marked the way back with arrows. This one has landed at my feet three times. Will you take me to the valley?"],
       ["Na terceira curva Kaito reconheceu a fita da patrulha. Debaixo do nó, uma flecha de treino tinha aberto um corte no décimo terceiro bordo.","At the third bend Kaito recognized the patrol ribbon. Beneath the knot, a practice arrow had cut into the thirteenth maple."],
       ["Kaito tirou a flecha. O Tatarigami de Bordo Antigo respondeu com uma rajada de folhas e cercou os arqueiros no meio do vale.","Kaito pulled the arrow free. The Ancient Maple Spirit answered with a gale of leaves and surrounded the archers in the valley."]],
  x30:[["Romão, capitão da escolta","Romão, escort captain"],
       ["Me faltou uma moeda pra dar passagem à frota. Já paguei a minha no cais. Vão atrás dos cobradores pra mim? A tartaruga tá de olho no meu leme.","I’m one coin short of getting the fleet through. I paid my share at the docks. Will you go after those collectors? That turtle’s eyeing my rudder."],
       ["Os cobradores eram piratas. Ficavam com o tributo e esperavam nos recifes pelos navios que perdiam o leme. Romão reconheceu a própria moeda entre as tábuas.","The collectors were pirates. They kept the tribute and waited on the reefs for ships that lost their rudders. Romão spotted his coin between the planks."],
       ["Vorugalath ergueu o navio com o casco. A escolta precisava manter a tartaruga longe do leme até Romão alcançar a moeda.","Vorugalath lifted the ship on its shell. The escort had to keep the great turtle away from the rudder until Romão could reach the coin."]],
};
function destino(id,pf,grau) {
  const [npc,pedido,pista,fim]=cronicas[id];
  const trechos=[`<strong>${t(npc)}</strong> “${t(pedido)}”`,t(pista),t(fim)];
  const x=C.exp[id],livre=C.aberta(pf,id),m=pf.outras?.[id]||{},venceu=pf.jornada.vitorias[id];
  if(venceu)trechos[2]=t(x.desfecho);
  const requer=x.ato===5?'x02':C.ordem[C.ordem.indexOf(id)-1];
  const status=livre?(venceu?tt('Concluída','Complete'):id===C.proxima(pf)?tt('Missão atual','Current quest'):tt('Disponível','Available')):tt('Bloqueada','Locked');
  return `<div class="carta-local"><strong>${nome(x)}</strong><span>${livre?'':cadeado}${status}</span></div>
    <h2>${t(x.nome)}</h2>
    <ol class="andares">${x.andares.map((q,i)=>`<li><em>${q.silaba}</em><div><b>${t(q.nome)}</b><span>${trechos[i]}</span></div></li>`).join('')}</ol>
    ${livre?'':`<p class="carta-trava">${tt('Vença','Complete')} <b>${t(C.exp[requer].nome)}</b> ${tt('em','in')} ${nome(C.exp[requer])}.</p>`}
    <div class="carta-partida">
     <h3>${t(X.densa)}</h3>
     <div class="graus" data-grade>${B.GRAUS.map((q,i)=>`<button data-a="grau" data-v="${i}" aria-pressed="${i===grau}"><b>${t(q.nome)}</b><span>${t(X.brasas)} ×${q.brasa}${m[i]?' · '+m[i]:''}</span></button>`).join('')}</div>
     <button class="vai" data-a="partir" data-v="0" ${livre?'':'disabled'}>${t(X.partir)}</button>
     <p class="atalho"><span>${t(X.atalho)}</span> <button data-a="partir" data-v="1" ${livre?'':'disabled'}>${t(X.andarN).replace('{n}','2')}</button> <button data-a="partir" data-v="2" ${livre?'':'disabled'}>${t(X.oChefe)}</button></p>
    </div>`;
}
C.mapa=function(j) {
  const ui=j.ui,pf=j.pf,atual=C.proxima(pf),vitorias=pf.jornada.vitorias;
  let carta,id=atual,ato=C.exp[id].ato,grau=j.grau;
  const total=Object.keys(C.exp).filter(k=>vitorias[k]).length;
  const buscar=v=>ui.menu.querySelector(v);
  const fecha=()=>{j.ap2=0;j.est='nexus';j.prende();};
  const completa=C.ordem.every(k=>vitorias[k]);
  const acoes=(a,v,q)=>{
    if(a==='fechar')return ui.fecha();
    if(a==='visao')return carta.comandoVisao(v);
    if(a==='ato'){
      if(ato===+v)return;
      ato=+v;
      const lista=C.atos[ato].map(C.id);
      id=lista.includes(atual)?atual:lista.find(k=>C.aberta(pf,k)&&!vitorias[k])||lista[0];
      desenha();
    } else if(a==='atual'){
      id=atual;ato=C.exp[id].ato;desenha();
    } else if(a==='passagem'){
      id=v;escolhe();
    } else if(a==='grau'){
      grau=+v;
      for(const b of ui.menu.querySelectorAll('[data-a=grau]'))b.setAttribute('aria-pressed',b===q);
    } else if(a==='partir'&&C.aberta(pf,id)){
      j.grau=pf.grau=grau;
      ui.fecha(1);j.ap2=0;j.prende();
      j.comeca(+v,grau,false,id);
    }
  };
  function escolhe(){
    for(const b of ui.menu.querySelectorAll('[data-a=passagem]'))b.setAttribute('aria-pressed',b.dataset.v===id);
    buscar('.carta-margem').innerHTML=destino(id,pf,grau);
  }
  function desenha(){
    const lista=C.atos[ato].map(C.id);
    for(const b of ui.menu.querySelectorAll('[data-a=ato]'))b.setAttribute('aria-pressed',+b.dataset.v===ato);
    buscar('.carta-ato').textContent=(ato===5?'':tt('Ato ','Act ')+C.siglas[ato]+' · ')+t(C.nomes[ato]);
    buscar('.carta-progresso').textContent=lista.filter(k=>vitorias[k]).length+' / '+lista.length;
    carta.enquadra(ato,pf,atual);
    for(const p of ui.menu.querySelectorAll('[data-via]')){
      if(vitorias[p.dataset.de])p.setAttribute('stroke','#bc462f');
      if(vitorias[p.dataset.via]&&vitorias[p.dataset.de])p.setAttribute('stroke-dasharray','none');
    }
    escolhe();
  }
  j.est='conversa';j.solta();
  ui.abre('mapa-aventura',`<div class="papel carta-folha">
   <header>
    <h2>${tt('A Lua que Parou','The Moon That Stopped')}</h2>
    <span>${total} / 30 ${tt('expedições','expeditions')}</span>
    <button class="x" data-a="fechar" data-s="volta" aria-label="${t(X.fechar)}">✕</button>
   </header>
   <div class="carta-corpo">
    <section class="carta-mapa">
     <nav class="abas" data-grade>${C.atos.map((_,i)=>`<button data-a="ato" data-v="${i}" aria-label="${i===5?tt('Paralelas','Side quests'):tt('Ato ','Act ')+C.siglas[i]}">${i===5?tt('Paralelas','Side quests'):C.siglas[i]}</button>`).join('')}</nav>
     <div class="carta-mundo"></div>
     <footer><h3 class="carta-ato"></h3><b class="carta-progresso"></b><button data-a="atual">${completa?tt('Última missão','Final quest'):tt('Missão atual','Current quest')}</button></footer>
    </section>
    <section class="carta-margem" aria-live="polite"></section>
   </div>
  </div>`,{a:acoes,fecha});
  carta=abreCarta(buscar('.carta-mundo'));
  desenha();
  if(!j.toque)buscar('[data-a=passagem][aria-pressed=true]').focus({preventScroll:true});
};
})(window.BT);
