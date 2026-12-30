// Khazrundel. PROPOSTA visual da campanha X18 em metros, com a fachada em +Z.
// A oficina cuida da cantaria e das ferragens. Os encaixes locais seguem em p.
(function (BT) {
'use strict';
const {PI,sin,cos,hypot}=Math, D=[-1,1], T=2*PI;
const ferro='293546',breu='142032',aco='4a6371',zinco='8fa9a5',
  bronze='ae6134',cobre='dc8941',ouro='ffca67',cal='e8dab9',
  pedra='948673',rocha='615e5e',ardosia='414552',areia='c8ac85',
  vidro='428fc3',lago='215487',mar='12395c',gelo='a0f5ee',azul='52d1dd',
  noz='673534',tabua='a66238',mel='dc9851',pinho='2f726a',verde='578764';
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function bloco(F,c,x,y,z,w,h,d,m=0){
  const a=s=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+w*u/2,y+h*s/2,z+d*v/2]);
  const l=a(-1),t=a(1);
  F.cor(c,m);
  for(let i=0;i<4;i++){let j=(i+1)%4; F.quad(l[i],l[j],t[j],t[i]);}
  F.quad(...l.reverse()); F.quad(...t);
}
function haste(F,c,a,b,r,n=5,m=.17){
  F.cor(c,m).curva([a,b],r,n,{t0:0,t1:0});
}
function torno(F,x,y,z,s,n,cores,o={},rx=0,m=.3){
  F.em(x,y,z,rx).cor(cores.at(-1),m).lofa(s,n,{cores:(j,i)=>[cores[j%cores.length],m],...o}).sai();
}
function placa(F,c,z,pts,d,m=.15){
  F.em(0,0,z).cor(c,m).chapa(pts,d).sai();
}
function disco(F,c,x,y,z,r,d,n=8,m=.2){
  F.em(x,y,z,PI/2).cor(c,m).lofa([[-d/2,r],[d/2,r]],n).sai();
}
function fonte(F,p){
  // Um tubo de captação, flange atrás da coluna e lábio em bronze vazado.
  F.em(-9.9,0,0);
  const cy=10.98;
  torno(F,0,cy,-3.22,[[0,.57],[.16,.57],[.21,.47],[.35,.47],[.41,.409],
    [2.34,.409],[2.4,.51],[2.56,.51],[2.63,.432],[2.83,.426],[2.88,.36],
    [2.88,.318],[2.62,.318],[2.61,.001]],12,
    [bronze,ouro,ferro,cobre,aco,cobre,ouro,bronze,ferro,cobre,ouro,breu,'071429'],{t0:1,t1:0},PI/2);
  for(const u of D) {
    bloco(F,ardosia,u*.59,4.5,-2.24,.44,9.32,1.09);
    bloco(F,pedra,u*.59,9.86,-2.24,.41,1.63,.78);
    bloco(F,cobre,u*.59,9.26,-2.24,.52,.15,.88,.32);
    bloco(F,ferro,u*.59,10.58,-2.24,.53,.28,.98,.36);
    for (const y of [1.43,4.89,7.9]) {
      bloco(F,rocha,u*.59,y,-1.44,.32,.61,.93);
      bloco(F,aco,u*.59,y,-2.22,.5,.29,1.24,.34);
    }
    for(const y of [3.1,6.47,10.13]){
      const z=-2.712+u*.079;
      haste(F,bronze,[u*.59,y-.82,z],[u*-.59,y+.82,z],.113,4);
      for(const t of D)disco(F,ferro,u*t*.59,y-.797*t,-2.746,.142,.331,6);
    }
  }
  bloco(F,ferro,0,10.43,-2.2,1.81,.395,1.28,.24);
  bloco(F,lago,0,10.21,-2.26,1.78,.153,1.13,.16);
  for (const z of [-2.58,-1.7]){
    torno(F,0,cy,z,[[-.074,.394],[-.072,.452],[.072,.452],[.074,.396]],10,[bronze,ouro,bronze],{t0:0,t1:0},PI/2);
  }
  F.sai();
  p.entrada=[-9.9,cy,-3.22,.41];
  p.vertente=[-9.9,cy,-.338];
}
function cuba(F,p,i){
  const x=+(3.3*(i-3)).toFixed(3), y=+(9.7-i*1.35).toFixed(3);
  const filtros=['b57449','e4b85b','403446','e7decb','9ad7c9','5db6e2','74e7ed'];
  const c=filtros[i],q=PI/12;
  F.em(x,0,0);
  // Arestas dos doze setores em comum. A face de saída só sobe até o
  // fundo da calha. O espelho e o vertedouro passam no mesmo plano Y.
  const s=[[-.13,1.455],[.20,1.455],[.32,1.31],[.51,1.31],[.61,1.19],
    [y-.81,1.19],[y-.72,1.358],[y-.56,1.358],[y-.48,1.417],
    [y-.27,1.417],[y-.21,1.48],[y+.13,1.48],[y+.207,1.416],
    [y+.207,1.055],[y-.21,1.055],[y-.35,1.055]];
  const pal=[ardosia,rocha,pedra,areia,pedra,rocha,ferro,bronze,c,ouro,pedra,cal,areia,rocha,'514444'];
  const R=s.map(([h,r])=>serie(12,k=>[r*sin(q*(k*2+1)),h,r*cos(q*(k*2+1))]));
  for(let j=0;j<s.length-1;j++){
    for(let k=0;k<12;k++){
      if(i!==6&&k===2&&j>=10&&j<=13)continue;
      let t=(k+1)%12;
      const cor=j===4&&k%2?'a79a83':j===10&&k%2?'bba687':pal[j];
      F.cor(cor,j>5&&j<10?.24:.04).quad(R[j][k],R[j][t],R[j+1][t],R[j+1][k]);
    }
  }
  for(let k=0;k<12;k++)F.cor(c).tri([0,y-.32,0],R[15][k],R[15][(k+1)%12]);
  p.tanques.push([x,y,0,1.019]);
  if(i<6){
    for(const a of D){
      const k=a>0?2:3,P=j=>R[j][k];
      const face=(a,b,c,d)=>F.cor(bronze,.3).quad(...(k===2?[a,b,c,d]:[d,c,b,a]));
      face(P(10),P(12),P(13),P(14)); F.tri(...(k===2?[P(10),P(11),P(12)]:[P(10),P(12),P(11)]));
    }
    F.cor(ferro).quad(R[14][2],R[10][2],R[10][3],R[14][3]);
    bloco(F,ferro,1.995,y-.2,0,1.194,.163,.802,.25);
    for(const a of D){
      bloco(F,bronze,1.982,y-.04,a*.332,1.215,.277,.14,.3);
      bloco(F,ouro,1.99,y+.101,a*.339,1.206,.071,.124,.25);
      haste(F,ferro,[1.16,y-.673,a*.235],[2.25,y-.245,a*.235],.084,4);
      bloco(F,cobre,2.501,y-.095,a*.409,.162,.307,.058,.34);
    }
    p.canais.push([+(x+.984).toFixed(3),y,0]);
    p.bicas.push([[+(x+2.614).toFixed(3),y,0],[+(x+2.614).toFixed(3),+(y-1.35).toFixed(3),0]]);
  }
  if(i<5){
    // Cintas de cantaria contra o empuxo dos tanques e descarga traseira de limpeza.
    const h=.574+(y-1.385)/2;
    for(const t of [-1,1]){
      F.em(0,0,0,0,t*1.32);
      bloco(F,rocha,0,h,1.122,.35,y-1.375,.245);
      bloco(F,areia,0,h,1.234,.179,y-1.688,.109);
      F.sai();
    }
    torno(F,0,h,0,[[-.16,1.183],[-.117,1.248],[.117,1.248],[.16,1.183]],12,[ardosia,rocha,areia],{t0:0,t1:0},0,.06);
    if(i){
      const z=-1.224;
      bloco(F,ferro,0,h,z,.631,y-1.244,.26,.24);
      bloco(F,cobre,0,h,-1.345,.191,y-1.373,.115,.26);
      for(const a of [h-.41,h+.41])bloco(F,aco,0,a,-1.326,.676,.159,.202,.21);
    }
  }
  // A câmara sob a peneira recebe uma amostra legível mesmo da rua baixa.
  const a=i===6?.88:y-1.282, z=1.191;
  if(i===6)F.em(0,.88*.35,z*.35,0,0,0,.65);
  torno(F,0,a,z,[[-.13,.53],[.12,.583],[.215,.48],[.224,.427],[.172,.38]],8,[ferro,cobre,ouro,bronze],{t0:0},PI/2);
  disco(F,mar,0,a,z+.167,.388,.039,8);
  const ench=(cor,dx,dy,r,n=5)=>disco(F,cor,dx,a+dy,1.391,r,.042,n);
  if(i===0||i===2){
    [[-.166,-.05,.122],[.068,-.135,.137],[.15,.098,.118],[-.086,.166,.09]].forEach(([u,v,r],j)=>{
      ench(i===2?['54475b','392c34','675365','342439'][j]:[areia,bronze,tabua,pedra][j],u,v,r);
    });
  }else if(i===1||i===3){
    placa(F,c,1.389,[[-.295,-.085+a],[0,a+.148],[.295,a-.085],[.149,a-.229],[-.148,a-.229]],.043);
    ench(c,-.16,.119,.044); ench(c,.068,.217,.039);
  }else if(i===4){
    for (const t of [-1,0,1]){
      F.em(0,a,1.397,0,0,.52);
      bloco(F,c,t*.141,0,0,.087,.487,.046);
      F.sai();
    }
  }else if(i===5){
    for(let j=0;j<6;j++)haste(F,gelo,[.29*cos(j*PI/3),a+.29*sin(j*PI/3),1.393],[.079*cos(j*PI/3),a+.079*sin(j*PI/3),1.393],.046,5);
    ench(gelo,0,0,.12,6);
  }else{
    placa(F,gelo,1.394,[[-.19,a-.037],[0,a+.28],[.19,a-.037],[.13,a-.187],[0,a-.238],[-.135,a-.187]],.049);
  }
  if(i===6)F.sai();
  // Costelas de travamento e relógio de nível externo em vidro graduado.
  if(i<6){
    const h=a-.4;
    for (const u of D){
      F.em(0,0,0,0,u*.524);
      bloco(F,rocha,0,h/2+.19,1.193,.308,h+.317,.266);
      bloco(F,areia,0,h/2+.205,1.323,.184,h+.089,.085);
      bloco(F,ferro,0,h+.302,1.304,.371,.241,.256,.25);
      bloco(F,cobre,0,h+.247,1.43,.228,.084,.048,.34);
      F.sai();
    }
    if(i<5){
      const b=a-.697;
      bloco(F,ferro,0,(b+.5)/2,1.186,.46,b-.486,.188,.28);
      bloco(F,lago,0,(b+.72)/2,1.275,.291,b-.743,.141,.11);
      bloco(F,azul,-.053,(b+.58)/2,1.347,.075,b-.82,.029,.19);
      for(let j=.926;j<b-.02;j+=.4)bloco(F,cal,.126,j,1.353,.105,.055,.035);
      for(const v of [.708,b])bloco(F,bronze,0,v,1.247,.519,.174,.237,.3);
    }
  }
  F.sai();
}

function aguaBoa(F,p){
  // Cavalete independente no degrau mais baixo. O badalo entra por baixo.
  F.em(9.9,0,-2.17);
  for(const s of D){
    const x=s*1.1;
    bloco(F,rocha,x,.36,0,.73,1.016,1);
    bloco(F,pedra,x,.934,0,.61,.317,.82);
    bloco(F,ferro,x,2.924,0,.421,3.94,.49,.35);
    bloco(F,bronze,x,2.807,.238,.227,3.428,.112,.35);
    for(const h of [1.337,3.589,4.757]){
      bloco(F,cobre,x,h,0,.561,.174,.559,.35);
      disco(F,ouro,x,h,.287,.073,.051,6);
    }
    for(const v of D)haste(F,aco,[x,3.77,v*.172],[s*.566,4.881,v*.172],.116,4);
  }
  bloco(F,ferro,0,4.947,0,3.22,.344,.759,.29);
  bloco(F,cobre,0,5.092,0,3.291,.126,.811,.28);
  torno(F,0,5.1,0,[[.01,1.898,1.028],[.177,1.911,1.051],[.234,1.89,1.03],[.45,1.417,.79],[.91,.58,.39],[.96,.417,.346]],
    8,[ferro,cobre,mar,lago,azul],{e:5});
  torno(F,0,6.011,0,[[0,.295],[.198,.286],[.274,.209],[.594,.036]],8,[bronze,ouro,cobre]);
  const s=3.403;
  torno(F,0,s,0,[[0,.767],[.12,.78],[.163,.693],[.31,.59],[.863,.506],[1,.462],[1.129,.352],[1.172,.12],[1.422,.124]],
    12,[ouro,cobre,bronze,cobre,ouro,cobre,bronze,ferro],{t0:0,t1:0});
  const inv=F.inv; F.inv=!inv;
  torno(F,0,s,0,[[0,.767],[0,.659],[.262,.492],[.802,.403],[1.05,.294],[1.052,.001]],12,
    [cobre,bronze,'6e3428','4b2221',breu],{t0:0,t1:0,cores:j=>[[cobre,bronze,'6e3428','4b2221',breu][j],.19]});
  F.inv=inv;
  for(const v of D){
    disco(F,ouro,0,s+.581,v*.518,.161,.086,4);
    disco(F,vidro,0,s+.583,v*.567,.086,.055,4);
  }
  F.sai();
  p.sino=[9.9,s,-2.17];
  F.em(9.9,0,0);
  // Régua do tanque de repouso. A travessa marca exatamente a linha de água.
  bloco(F,ferro,.941,1.18,1.17,.399,2.604,.262,.21);
  bloco(F,cal,.941,1.36,1.298,.323,2.113,.097);
  for(let i=0;i<=12;i++)bloco(F,i===8?lago:ferro,i%4===0?.93:.977,.4+i*.15,1.359,i%4===0?.297:.185,.051,.051);
  placa(F,cobre,1.354,[[.581,1.46],[.822,1.6],[.581,1.74]],.079);
  bloco(F,cobre,.941,2.464,1.172,.472,.121,.317,.3);
  F.em(-.334,0,2.45);
  for(const u of D){
    bloco(F,tabua,u*.61,.394,0,.227,.979,.718);
    bloco(F,ferro,u*.61,.138,0,.306,.198,.776,.25);
    bloco(F,mel,u*.607,.744,0,.235,.142,1.054);
    disco(F,cobre,u*.61,.744,.538,.06,.046,6);
  }
  bloco(F,noz,0,.385,0,1.497,.143,.199);
  bloco(F,tabua,0,.901,0,1.73,.206,1.017);
  for(const u of D)bloco(F,ferro,u*.762,.926,0,.111,.189,1.063,.22);
  F.sai().sai();
  p.banco=[9.566,1.004,2.45];
}
function cisterna(F,p){
  p.tanques=[];p.bicas=[];p.canais=[];p.largura=.524;
  for(let i=0;i<7;i++)cuba(F,p,i);
  fonte(F,p); aguaBoa(F,p);
}

// Sobrebrejo. Um pórtico ventilado entre dois hortos de cúpulas desiguais.
function folha(F,x,y,z,a,l,h,w,c){
  F.em(x,y,z,0,a);
  const b=[0,0,0],o=[0,h*.79,l*.52],t=[0,h,l];
  for(const u of D){
    const e=[u*w,h*.56,l*.39];
    F.cor(u>0?c:verde);
    F.tri(b,...(u<0?[e,o]:[o,e]));
    F.tri(t,...(u<0?[o,e]:[e,o]));
  }
  F.sai();
}
function canteiro(F,x,y,z,s,k){
  F.em(x,y,z,0,k*.24,0,s);
  torno(F,0,0,0,[[-.17,.684],[.09,.68],[.215,.489],[.268,.263]],7,[pinho,verde,'91ab51'],{t0:0},0,0);
  for(let i=0;i<6;i++)
    folha(F,.19*cos(i),.13,.19*sin(i),i*T/6,.633+.171*(i%3),.34+.24*((i+k)%3),.184,i%2?'c4ca60':'65b666');
  for(const [u,v,h,a] of [[-.22,-.13,1.31,.42],[.28,.152,.788,.28],[-.252,.392,.563,.202]]){
    const tintas=[['952745','e84932'],['a73d1c','ff9f2d'],['64528f','bb78c9']][k%3];
    torno(F,u,.187,v,[[0,.102],[h*.676,.109],[h*.748,a],[h*.916,a*.658],[h*.98,a*.413],[h,a*.12]],h>1?6:5,
      [cal,'ffe4ab',tintas[0],tintas[1],'ffc96d'],{t0:0},0,0);
  }
  F.sai();
}
function colmeia(F,p,u){
  const x=u*4.73,z=-.81,h=u<0?4.23:3.18,r=2.405;
  F.em(x,0,z);
  // Uma sequência de caixilhos voltados para o canal, com duas janelas
  // abertas acima dos canteiros. O vidro é facetado para ler a distância.
  const n=10,pt=(i,d,y)=>[d*sin(T*(i+.5)/n),y,d*cos(T*(i+.5)/n)];
  const arcos=[[h-.36,2.455],[h-.17,2.53],[h,2.61],[h+.109,2.603],
    [h+.22,2.429],[h+1.109,2.169],[h+1.786,1.617],[h+2.216,.85],
    [h+2.246,.606],[h+2.37,.589],[h+2.453,.429],[h+2.659,.364],[h+2.798,.078]];
  const cores=[noz,tabua,cobre,ferro,mar,lago,'3d9faf',vidro,ferro,ouro,pinho,cobre];
  torno(F,0,0,0,arcos,n,cores,{cores:(j,i)=>{
    const cs=j>=4&&j<8?(i%3===2?[lago,'3584ac','73c7bd',azul]:['166584','3298a3','67bac2',azul])[j-4]:cores[j];
    return [cs,j>3&&j<8?.065:.17];
  }});
  const piso=[[.019,r-.08],[.36,r-.01],[.497,r+.015],[.615,r-.009]];
  torno(F,0,0,0,piso,n,[noz,tabua,mel],{t0:0});
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    const [a,,b]=pt(i,r,0);
    const aberto=i===9||i===0||i===8||i===(u<0?2:6);
    const q=pt(i,r,.594),w=pt(j,r,.594),e=pt(j,r,h-.355),t=pt(i,r,h-.355);
    if(!aberto){
      F.cor(i%2?'3b8996':'6ea8aa',.09).quad(q,w,e,t);
      const a=d=>[d[0]*.986,d[1],d[2]*.986];
      F.cor(i%2?'356271':'294c66',.07).quad(a(q),a(t),a(e),a(w));

    }
    F.cor(noz).curva([q,t],.132,5,{t0:0,t1:0});
    const A=arcos.slice(4,9).map(([v,d])=>pt(i,d+.022,v));
    F.cor(i%2?bronze:ferro,.25).curva([[a,h-.466,b],...A],.082,5,{t0:0,t1:0});
    if(!aberto)haste(F,tabua,pt(i,r+.036,.858),pt(j,r+.036,.858),.073,5);
  }
  // Balcão sob a janela. A condensação sai do beiral pelo canal de bambu.
  bloco(F,tabua,0,.76,1.31,3.68,.392,1.21);
  for(const t of D)bloco(F,noz,t*1.812,.483,1.194,.16,.928,1.363);
  bloco(F,mel,0,.903,1.901,3.903,.159,.157);
  for(const t of D)canteiro(F,t*.996,.939,1.29,u===-1?1.23:.979,u===t?0:2);
  const dy=h-.037;
  bloco(F,noz,0,dy-.119,3.004,.47,.226,1.393);
  for(const t of D){
    bloco(F,cobre,t*.195,dy+.02,3.032,.097,.153,1.346,.2);
    haste(F,tabua,[t*.763,h-1.46,2.27],[t*.176,dy-.15,3.453],.077,5);
  }
  const c=3.794;
  torno(F,0,0,c,[[.013,.388],[.215,.44],[.37,.477],[.413,.49],[.713,.54],
    [.738,.571],[.828,.576],[.856,.486],[.78,.461],[.719,.393]],10,
    [noz,tabua,mel,tabua,noz,mel,noz,rocha,'403a39'],{t0:0},0,.025);
  for(let i=0;i<10;i++){
    const a=T*(i+.5)/10;
    haste(F,i%2?tabua:mel,[.399*sin(a),.112,c+.399*cos(a)],[.551*sin(a),.785,c+.551*cos(a)],.037,4);
  }
  for(const s of D){
    for(const t of D)
      torno(F,s*.143,.69,c+t*.157,[[0,.133],[.073,.127],[.129,.067]],4,
        ['474248',s===t?'74604c':'574850'],{t0:0},0,.02);
  }
  p.gotas.push([[x,+(dy+.022).toFixed(3),2.895],[x,.837,2.984]]);
  F.sai();
}
function nave(F){
  // O arco do viveiro se apoia em duas fiadas, fechado no fundo.
  const o=[[-2.421,3.858],[-2.366,4.962],[-2.006,5.893],[-1.417,6.571],[-.73,7.078],
    [0,7.418],[.73,7.078],[1.417,6.571],[2.006,5.893],[2.366,4.962],[2.421,3.858]];
  const vidro=o.map(([x,y])=>[x,y+.02]);
  const f=-3.6,b=2.12;
  for(const j of [-1,1]){
    const x=2.163*j;
    for(const z of [f,-.863,b]){
      bloco(F,noz,x,1.952,z,.351,3.851,.328);
      bloco(F,mel,x,2.433,z,.151,2.618,.412);
      for(const h of [.569,3.59])bloco(F,ferro,x,h,z,.427,.207,.468);
    }
    bloco(F,tabua,x,3.942,-.753,.715,.337,6.38);
    bloco(F,mel,x,4.084,-.753,.754,.091,6.42);
    haste(F,tabua,[x,2.847,b],[j*1.357,4.327,b],.142,5);
    haste(F,tabua,[x,2.257,b],[x,3.931,b-1.52],.143,5);
    bloco(F,noz,x,1.709,.373,.131,2.96,2.661);
    bloco(F,noz,x,1.733,-2.919,.138,3.262,1.238);
    bloco(F,tabua,x,3.18,-1.631,.232,.261,1.635);
    for(const [t,y] of [[1.713,.197],[2.158,.289],[2.561,.396]])
      bloco(F,tabua,j*t,y,-1.618,.397,2*y-.075,1.073);
  }
  const a=[f,-1.615,.064,b];
  for(let j=0;j<3;j++)for(let i=0;i<o.length-1;i++){
    const q=k=>[...vidro[k],a[j]],w=k=>[...vidro[k],a[j+1]];
    F.cor([lago,'267396','388e9d','4ca69e','72ccbd'][Math.min(i,9-i)],.12).quad(q(i),w(i),w(i+1),q(i+1));

  }
  for(const z of a)F.cor(z===b?cobre:ferro,.246).curva(o.map(v=>[...v,z]),z===b?.151:.109,6);
  for(const i of [2,5,8])haste(F,cobre,[...o[i],f-.069],[...o[i],b+.073],.12,5);
  placa(F,pinho,f,[[-2.278,.052],[2.278,.052],...o.slice().reverse()],.162);
  // Portas do herbário e bandeira de venezianas no fundo. Os batentes
  // continuam até o forro, onde o ar sai pelo chapéu da cumeeira.
  for(const u of D){
    bloco(F,noz,u*1.183,2.536,f,.216,5.03,.481);
    for(const j of [0,1,2])bloco(F,j===1?'ac7244':tabua,u*(.19+.363*j),1.644,f,.349,3.127,.219);
    for(const v of D){
      const z=f+v*.147;
      for(const y of [.469,2.693])bloco(F,noz,u*.63,y,z,1.217,.199,.124);
      disco(F,cobre,u*.252,1.394,z,.11,.21,5);
      haste(F,mel,[u*1.086,.514,z],[u*.081,2.668,z],.092,4);
    }
  }
  bloco(F,tabua,0,3.281,f,3.992,.218,.357);
  bloco(F,tabua,0,5.028,f,2.854,.179,.373);
  placa(F,'a7e9cd',f,[[-1.321,3.293],[1.321,3.293],[1.249,5.233],[.68,5.896],[0,6.173],
    [-.68,5.896],[-1.249,5.233]],.248,.065);
  for(const h of [-.53,0,.53])
    bloco(F,noz,h,4.649,f,.099,2.743-Math.abs(h)*.596,.334);
  for(const z of [f+.152,f-.152])
    F.cor(tabua).curva([[-1.193,4.992,z],[-.689,5.824,z],[0,6.19,z],[.689,5.824,z],[1.193,4.992,z]],.119,5);
  bloco(F,noz,0,4.91,f,2.276,.131,.349);
  // Bancada de repicagem. A face de entrada preserva o corredor central.
  for(const z of [-.429,1.453])bloco(F,noz,1.736,.444,z,.446,.812,.17);
  bloco(F,mel,1.718,.916,.513,.71,.174,2.288);
  bloco(F,tabua,1.745,1.108,.521,.502,.246,1.989);
  for(let i=0;i<3;i++){
    const z=.124+i*.508;
    for(const a of [-1.72,0,1.666])folha(F,1.726,1.209,z,a+i,.29,.29+.107*i,.127,i%2?'c4d450':'63db78');
  }
  // A travessa suporta o caixilho frontal e o óculo de ventilação com a folha.
  bloco(F,noz,0,4.029,b,4.71,.38,.445);
  bloco(F,cobre,0,4.133,b,4.842,.131,.468,.17);
  placa(F,mar,b-.124,[[2.393,4.026],...o.slice(1,-1).reverse(),[-2.393,4.026]],.143);
  for(const j of D){
    for(const i of [0,1,2]){
      const t=j*(.235+i*.592);
      bloco(F,'468b99',t,4.974-i*.155,b-.052,.457,1.821-i*.4,.098);
    }
    haste(F,tabua,[j*1.115,4.094,b],[j*1.958,5.987,b],.107,5);
  }
  const y=5.842;
  torno(F,0,y,b,[[-.163,1.092],[.14,1.226],[.246,1.159],[.28,.999],[.227,.927]],12,
    [ferro,bronze,ouro,ferro],{t0:0},PI/2);
  disco(F,pinho,0,y,b+.223,.94,.052,12);
  for(const s of D)placa(F,s===1?'97d878':'d8e678',b+.278,
    [[0,y-.655],[s*.471,y+.077],[s*.379,y+.563],[s*.053,y+.735],[s*.08,y+.134]],.068);
  haste(F,ouro,[0,y-.828,b+.302],[0,y+.642,b+.302],.043,5);
  torno(F,0,7.361,-.753,[[0,.481],[.164,.51],[.276,.411],[.824,.411],[1.096,.734],[1.39,.185],[1.711,.057]],8,
    [ferro,cobre,mar,lago,pinho,ouro],{t0:0});
  for(const s of D)for(const v of [-1,0,1])bloco(F,azul,v*.165,7.891,-.753+.359*s,.086,.362,.093);
}
function estufa(F,p){
  p.pousos=[]; p.gotas=[]; p.eixo=0;
  // Duas amarrações de ferro sob o tabuado. O pé das estacas externas fica com o cenário.
  for(const x of [-6.978,-3.42,-1.20,1.20,3.42,6.978])
    bloco(F,ferro,x,-.088,0,.334,.183,8.387,.26);
  for(let i=0;i<20;i++)
    bloco(F,[tabua,'ac6f40','b2754a','985832'][i%4],0,-.007,(i-9.5)*.412,15.219,.154,.398);
  for(const z of [-4.158,4.158])bloco(F,noz,0,-.069,z,15.464,.228,.203);
  for(const u of D){
    bloco(F,noz,7.586*u,-.060,0,.188,.269,8.232);
    colmeia(F,p,u);
  }
  nave(F);
  for(const [x,h,z] of [[-6.572,.612,2.997],[2.981,.72,3.064],[6.591,.466,3.365]]){
    torno(F,x,0,z,[[.026,.513],[h-.128,.58],[h-.11,.627],[h-.024,.621],[h,.56]],
      8,[noz,tabua,mel,verde],{t0:0},0,0);
    p.pousos.push([x,h,z]);
  }
  for(const [x,z,k,s] of [[-2.621,3.102,1,1.125],[-6.837,1.429,2,.819],[6.98,1.298,0,.896],[3.023,1.617,1,.771]]){
    canteiro(F,x,.119,z,s,k);
  }
}


// Cantaria das Galerias. As aduelas e os dois arcos moldados usam a
// mesma linha de intradorso, sem uma parede escondida fechando o vão.
const risco='be4030',via='a4adae',duto='1f7bb0';
function abobada(F){
  const ponto=(a,r,h,z)=>[r*sin(a),3.006+h*cos(a),z];
  const N=11, ang=i=>PI*(i/N-.5);
  for(let i=0;i<N;i++){
    const S=ang(i),T=ang(i+1),v=z=>[ponto(S,2.83,2.351,z),ponto(T,2.83,2.351,z),
      [4.08*sin(T),6.74,z],[4.08*sin(S),6.74,z]];
    const l=v(-3.56),r=v(1.08);
    F.cor(i%3?rocha:ardosia).quad(l[0],l[1],r[1],r[0]);
    F.cor(i%2?pedra:'817569').quad(...r);
    F.cor(rocha).quad(...l.reverse());
    for(const z of [-3.763,-1.119,1.301]){
      const a=S+.0028,b=T-.0028,k=i===5?1:0;
      const P=(x,d)=>ponto(x,d?3.752+k*.232:2.68,d?3.188+k*.289:2.166-k*.11,
        z+(z===1.301?.354:.124)*d);
      const e=pt=>[P(pt,0),P(pt,1)];
      const m=.41+k*.127;
      const [[A,D],[B,C]]=[e(a),e(b)],zv=t=>[t[0],t[1],t[2]+m],zr=t=>[t[0],t[1],t[2]-m];
      F.cor(i%2?rocha:ardosia).quad(zr(A),zr(B),zv(B),zv(A));
      F.cor(i%2?areia:pedra).quad(zr(D),zv(D),zv(C),zr(C));
      for(const a of [zv,zr]){
        const q=[a(A),a(B),a(C),a(D)];
        F.cor(k?cobre:i%2?areia:pedra).quad(...(a===zv?q:q.reverse()));
      }
      F.cor(rocha).quad(zr(A),zv(A),zv(D),zr(D));
      F.cor(rocha).quad(zr(B),zr(C),zv(C),zv(B));
    }
  }
  for(const u of D){
    const x=u*3.426;
    const face=z=>[[u*2.83,3.006,z],[u*4.08,2.997,z],[u*4.08,6.74,z]];
    const l=face(-3.56),r=face(1.08);
    F.cor(rocha).tri(...(u>0?r:r.slice().reverse()));
    F.tri(...(u<0?l:l.slice().reverse()));
    const cost=[l[1],l[2],r[2],r[1]];
    F.cor(ardosia).quad(...(u>0?cost:cost.reverse()));
    bloco(F,rocha,x,1.461,-1.232,1.204,3.14,4.755);
    for(const [z,h] of [[-3.683,.883],[-1.11,.862],[1.357,1.15]]){
      bloco(F,pedra,u*3.252,1.416,z,1.172,3.129,h);
      bloco(F,rocha,u*3.277,.333,z,1.358,.883,h+.153);
      bloco(F,areia,u*3.262,2.927,z,1.364,.233,h+.296);
    }
    for(const y of [1.066,2.381])
      bloco(F,y>2?via:aco,u*2.804,y,-1.27,.132,.171,4.538,.17);
    // Corrediça da porta de isolamento, lâmina travada na alvenaria alta.
    bloco(F,ferro,u*2.736,2.204,1.816,.393,4.647,.482,.29);
    bloco(F,aco,u*2.769,2.154,2.024,.246,4.259,.251,.32);
    bloco(F,risco,u*2.757,2.194,2.152,.093,4.121,.098);
    for (const y of [.778,3.121]){
      bloco(F,ferro,u*2.834,y,2.032,.611,.314,.436,.3);
      disco(F,cobre,u*2.819,y,2.25,.128,.105,6);
    }
    for(const z of [1.33,-3.78]){
      const a=u*3.538,b=z>0?2.043:-4.207;
      bloco(F,ferro,a,1.667,b,.61,1.7,.234);
      bloco(F,via,a,1.641,b,.475,1.465,.28);
      for(const y of [1.293,1.798])for(const t of D){
        F.em(a+t*.149,y,b,0,0,-t*.747);
        bloco(F,ferro,0,0,0,.094,.309,.323);
        F.sai();
      }
    }
  }
  placa(F,aco,1.675,[[-2.79,3.948],[2.804,3.948],[2.73,5.497],[-2.829,5.497]],.318,.26);
  bloco(F,ferro,0,4.019,1.69,5.518,.317,.421,.25);
  bloco(F,via,0,3.907,1.728,5.174,.186,.427,.23);
  for(let i=-4;i<=4;i++){
    F.em(i*.49,4.087,1.904,0,0,-.42);
    bloco(F,risco,0,0,0,.237,.285,.074);
    F.sai();
  }
  bloco(F,ardosia,0,6.796,-1.184,8.315,.358,5.16);
  bloco(F,rocha,0,7.011,-1.169,8.106,.154,4.931);
  // Cunha de fecho e brasão do Escudo.
  const brasao=(c,z,w,h,d)=>placa(F,c,z,[[-w*.76,5.939+h],[w*.76,5.939+h],
    [w,5.939+h*.71],[w*.831,5.939-h*.42],[0,5.939-h],[-w*.831,5.939-h*.42],[-w,5.939+h*.71]],d);
  brasao(ferro,2.033,1.331,1.376,.356);
  brasao(cobre,2.249,1.221,1.218,.16);
  brasao(lago,2.357,1.069,1.087,.121);
  for(const a of D)placa(F,via,2.444,[[a*.074,5.097],[a*.396,5.406],[a*.367,6.647],[a*.087,6.726]],.087);
  for(const a of D)placa(F,ouro,2.45,[[a*.406,5.536],[a*.849,5.907],[a*.886,6.374],[a*.439,6.509]],.084);
  for(const j of [-1,1]){
    F.em(0,0,0,0,j*PI/2);
    for(let i=-1;i<=1;i++)
      bloco(F,rocha,1.168*j+1.618*i,7.167,3.774,1.536,.353,.467);
    F.sai();
  }
}
function vento(F){
  // Poço com defletor de quatro bocas e venezianas viradas para o poente.
  F.em(-5.317,0,-2.914,0,0,0,[.946,1,.913]);
  const A=[[-.133,1.821],[.519,1.819],[.703,1.637],[6.39,1.553],[6.888,1.618],
    [7.184,1.778],[7.423,1.741],[7.66,1.312],[9.103,1.288],[9.301,1.727],[9.51,1.757],
    [9.797,1.529],[10.384,.793],[10.498,.635],[10.753,.654],[11.117,.416],[11.29,.168]];
  torno(F,0,0,0,A,8,[ardosia,rocha,pedra,rocha,areia,aco,cobre,breu,ferro,bronze,ferro,lago,vidro,ferro,cobre,ouro],{e:3.6},0,.18);
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,i*PI/2);
    for(const s of D)bloco(F,aco,s*.854,8.391,1.122,.178,1.819,.233,.29);
    for(const h of [7.921,8.328,8.735]){
      F.em(0,h,1.276,-.49);
      bloco(F,zinco,0,0,0,1.881,.127,.39,.35);
      F.sai();
    }
    bloco(F,rocha,0,4.27,1.489,1.33,3.763,.172);
    bloco(F,ferro,0,4.391,1.57,1.15,3.627,.134);
    for(const u of D)bloco(F,vidro,.205*u,4.529,1.62,.291,3.137,.118,.079);
    F.sai();
  }
  F.sai();
}
function moagem(F,p){
  F.em(-6.539,0,.078);
  // Calha de alimentação e duas mós. Um redutor encaixa a árvore
  // horizontal na caixa do moinho e deixa a gaiola de ferro visível.
  torno(F,0,0,0,[[-.154,2.317],[.27,2.324],[.544,2.218],[.687,2.168],[.81,2.013],
    [1.173,2.013],[1.22,1.823],[1.469,1.859],[1.541,1.791],[2.86,1.796],
    [3.071,2.063],[3.432,2.114],[3.572,1.672],[3.759,1.612],[3.814,1.472]],
    12,[rocha,areia,ardosia,ferro,pedra,rocha,ferro,cobre,ardosia,rocha,areia,ferro,bronze,aco],{e:3.1},0,.063);
  torno(F,-.639,3.781,.526,[[-.093,.784],[.273,.718],[.455,.826],[1.574,1.583],[1.711,1.674],[1.915,1.691],[1.951,1.506],[1.719,1.44],[1.649,1.118],[1.733,.546]],
    8,[ferro,cobre,tabua,noz,ferro,cobre,rocha,cal,cal],{t0:0},0,.101);
  for(const s of D){
    bloco(F,ferro,-.621+s*1.081,4.391,.623,.183,1.924,.217);
    haste(F,bronze,[-.621+s*1.075,4.083,.648],[-.702+s*.214,5.509,1.764],.082,5);
  }
  const y=2.336;
  torno(F,0,y,1.819,[[-.334,.47],[.197,.64],[.322,.522],[.432,.252],[1.18,.236],[1.263,.352],[1.413,.339],[1.499,.236]],10,
    [aco,ferro,bronze,ferro,cobre,ferro,ouro],{t0:0},PI/2);
  torno(F,0,y,2.732,[[-.12,1.877],[.153,1.884],[.256,1.786],[.256,1.602],[.147,1.53],[-.121,1.53],[-.12,1.877]],
    16,[ferro,bronze,cobre,bronze,ferro,aco],{t0:0,t1:0},PI/2);
  for(let i=0;i<8;i++){
    F.em(0,y,2.757,0,0,i*PI/4);
    bloco(F,tabua,0,.922,0,.177,1.376,.234);
    bloco(F,mel,.004,.953,.121,.087,1.184,.067);
    bloco(F,aco,0,1.873,.002,.309,.372,.303,.37);
    disco(F,ouro,0,1.703,.214,.09,.169,6);
    F.sai();
  }
  F.sai();
  p.saco=[-4.27,1.029,3.42];
  torno(F,-4.27,0,3.42,[[-.109,.41],[.122,.524],[.47,.542],[.816,.451],
    [.878,.482],[.924,.501],[1.023,.483],[1.052,.406],[.913,.363],[.989,.293],[1.029,.131]],
    10,[tabua,areia,areia,tabua,noz,mel,cal,rocha,cal,'fff4db'],{t0:0},0,0);
  for(const q of [[-.159,.217,.13],[.244,-.221,.135],[.216,.143,.083]]){
    const [x,z,r]=q;
    torno(F,-4.27+x,.917,3.42+z,[[0,r],[r*.8,r*.719],[r,.046]],4,[cal,'fff3de'],{t0:0});
  }
}
function secagem(F,p){
  F.em(6.061,0,-1.007);
  bloco(F,rocha,0,2.204,0,4.469,4.726,4.42);
  bloco(F,ardosia,0,.313,.01,4.606,.907,4.564);
  bloco(F,pedra,0,.883,.01,4.705,.288,4.653);
  bloco(F,aco,0,4.429,0,4.891,.414,4.813,.33);
  bloco(F,rocha,.312,4.628,0,5.318,.247,4.983);
  torno(F,.118,4.737,-.449,[[-.079,1.699],[.233,1.833],[.423,1.688],[1.557,1.602],
    [1.647,1.836],[1.872,1.784],[1.986,1.553],[2.913,.652],[3.107,.666],[3.397,.53]],
    12,[ferro,cobre,lago,mar,ferro,bronze,aco,ouro,ferro]);
  for(let i=0;i<12;i++){
    F.em(.118,4.737,-.449,0,T*(i+.5)/12);
    bloco(F,zinco,0,1.144,1.627,.106,1.539,.113,.22);
    F.sai();
  }
  const pontos=[[.4,7.578,-.486],[2.241,7.578,-.486],[2.839,7.021,-.486],
    [2.839,1.941,-.486],[2.839,1.323,-.072],[2.839,1.323,2.439]];
  F.cor(duto,.253).curva(pontos,.438,10,{t0:0,t1:0});
  for(const h of [2.149,4.053,5.642,6.78]){
    torno(F,2.839,h,-.486,[[-.15,.415],[-.12,.506],[.12,.506],[.15,.415]],10,
      [ferro,cobre,ferro],{t0:0,t1:0});
    if(h<5)bloco(F,ardosia,2.402,h,-.486,.583,.34,.78);
  }
  torno(F,2.839,1.323,2.333,[[-.081,.451],[.154,.549],[.258,.51],[.289,.416],[.227,.353]],
    10,[ferro,cobre,ouro,breu],{t0:0},PI/2);
  for(const u of D){
    const z=u*2.218;
    bloco(F,ferro,.111,2.671,z,3.947,2.508,.285,.22);
    bloco(F,lago,.118,2.753,z,3.697,2.062,.319,.06);
    for(let j=-2;j<=2;j++)
      bloco(F,duto,j*.54,2.692,z,.247,1.443-.188*Math.abs(j),.413);
    for(const h of [1.841,3.603])bloco(F,aco,.062,h,z,3.837,.186,.471,.34);
  }
  F.sai();
  // Sapatas fora da área de oscilação. Ambas seguem até a cantaria.
  for(const u of D){
    const x=6.02+u*2.648;
    bloco(F,rocha,x,1.993,.5,.668,4.316,1.843);
    bloco(F,ferro,x,3.884,2.542,.312,.289,2.359,.33);
    bloco(F,bronze,x,3.929,3.626,.431,.416,.524,.33);
    haste(F,aco,[x,u>0?2.111:2.844,u>0?1.321:1.698],[x,3.833,3.573],.131,5,.31);
    disco(F,ouro,x,3.952,3.888,.122,.124,6);
    bloco(F,cobre,x,u>0?2.263:2.824,u>0?1.453:1.752,.458,.391,.298,.345);
  }
  F.cor(tabua).curva([[3.096,3.928,3.72],[8.946,3.928,3.72]],.127,8);
  p.rede=[[3.67,3.81,3.72],[8.37,3.81,3.72]];
}
function guincho(F){
  // Transmissão da porta de lâmina. As duas correntes descem pelo lado
  // externo do arco e terminam nos sapatos da lâmina, fora do vão de carga.
  const y=8.124;
  F.em(0,y,.42,0,0,-PI/2);
  torno(F,0,0,0,[[-3.347,.213],[-3.211,.313],[-2.813,.34],[-2.755,.208],
    [-1.525,.208],[-1.315,.559],[-1.121,.559],[-1.035,.424],
    [1.035,.424],[1.121,.559],[1.315,.559],[1.525,.208],[2.755,.208],
    [2.813,.34],[3.211,.313],[3.347,.213]],10,
    [cobre,aco,cobre,ferro,bronze,cobre,ferro,tabua,ferro,cobre,bronze,ferro,cobre,aco,cobre]);
  F.sai();
  for(let i=-3;i<=3;i++){
    F.em(i*.27,y,.42,0,0,PI/2);
    torno(F,0,0,0,[[-.084,.415],[-.047,.468],[.047,.468],[.084,.415]],
      10,[bronze,mel,bronze],{t0:0,t1:0});
    F.sai();
  }
  for(const t of D){
    const x=t*2.439, apoio=t*1.841;
    for(const a of [-1.759,1.483]){
      bloco(F,ferro,apoio,7.568,a,.389,1.178,.48,.32);
      bloco(F,bronze,apoio,7.179,a,.567,.172,.613,.33);
    }
    bloco(F,tabua,apoio,7.719,.267,.326,.268,4.389);
    bloco(F,ferro,apoio,8.069,.42,.441,.842,.703,.26);
    bloco(F,cobre,apoio,8.175,.44,.483,.174,.746,.31);
    bloco(F,ferro,t*2.263,7.633,2.309,1.28,.218,.306,.27);
    for(const k of D)
      haste(F,tabua,[apoio,7.212,.099+k*1.279],[apoio,7.93,.099+k*.175],.121,4);
    F.em(x,y,.42,0,0,-PI/2);
    torno(F,0,0,0,[[-.343,.41],[-.3,.802],[-.182,.861],[-.114,.801],[-.114,.639],
      [.114,.639],[.114,.801],[.182,.861],[.3,.802],[.343,.41]],12,
      [ferro,cobre,bronze,ferro,aco,ferro,bronze,cobre,ferro]);
    F.sai();
    F.cor(aco,.375).curva([[x,8.531,.922],[x,7.997,1.456],[x,7.649,2.362],[t*2.718,4.099,2.358]],.091,5,{t0:0,t1:0});
    bloco(F,ferro,x,7.678,2.362,.423,.376,.367,.27);
    disco(F,cobre,x,7.712,2.556,.129,.111,6);
    bloco(F,ferro,t*2.736,4.252,2.188,.372,.473,.531,.25);
    disco(F,cobre,t*2.738,4.215,2.478,.098,.118,6);
    for(const h of [4.544,5.057,5.57,6.083,6.596,7.109])
      bloco(F,bronze,t*(2.718-(h-4.099)*.078),h,2.364,.187,.134,.203,.376);
  }
}
function galeria(F,p){
  abobada(F);vento(F);moagem(F,p);secagem(F,p);guincho(F);
}


// Espinha Oca. A marca do centro é uma contrapesa de obsidiana em repouso.
// O campo de projeção não tem dentes, olhos ou qualquer criatura exposta.
const obs='18182b',lousa='30334c',fumaca='494960',prata='9ca4b3',osso='d9ceae',sal='fff3cf';
// Nervura lavrada a partir de cortes perpendiculares à linha de força.
// Cada corte traz o eixo, a meia-largura, o avanço e a profundidade.
function nervura(F,P,cores){
  const a=P.map(([x,y,w,z,d],i)=>{
    const A=P[Math.max(0,i-1)],B=P[Math.min(i+1,P.length-1)];
    const u=B[0]-A[0],v=B[1]-A[1],h=hypot(u,v);
    return [[-.66,1],[-1,.61],[-1,-.7],[1,-.7],[1,.61],[.66,1]].reverse().map(([k,m])=>
      [x+v*w*k/h,y-u*w*k/h,z+d*m]);
  });
  F.cor(cores[0],.11).pele(a,{cores:(j,i)=>[cores[[1,0,1,0,1,2][i]],.11]});
}
function ranura(F,a,b,c,z=1.228,w=.106,d=.019,junta=0){
  const x=b[0]-a[0],y=b[1]-a[1];
  F.em((a[0]+b[0])*.5,(a[1]+b[1])*.5,z,0,0,Math.atan2(y,x));
  bloco(F,c,0,0,0,hypot(x,y)+junta,w,d,.17);
  F.sai();
}
function fecho(F,p){
  p.porta=[0,8.12,1.2];
  p.selos=[[-3.48,1.84,1.216],[0,3.4,1.216],[3.48,1.84,1.216]];
  // No terço inferior, a luz percorre um triângulo nos dois sentidos. Os
  // pares são as pontas antes de cada encaixe. A integração liga ao aro.
  p.sulcos=[
    [[-2.26,2.387,1.245],[-2.132,1.84,1.245]],
    [[-1.22,2.853,1.245],[1.22,2.853,1.245]],
    [[2.26,2.387,1.245],[2.132,1.84,1.245]]
  ];
  // Dois grandes batentes. Faces adjacentes usam os mesmos cortes em Y.
  for(const u of D){
    const R=[[.025,-.091],[5.929,-.091],[5.929,11.788],[.025,11.788]];
    const Q=R.map(([x,y])=>[u*x,y,1.2]);
    const M=R.map(([x,y])=>[u*(1.537+x*.488),1.546+y*.691,1.2]);
    const L=R.map(([x,y])=>[u*x,y,-.213]);
    const face=(c,pts)=>F.cor(c,.141).quad(...(u<0?pts.reverse():pts));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(['22283e','252b40','30324a','212439'][i],[Q[i],Q[j],M[j],M[i]]);
      face(ferro,[Q[i],L[i],L[j],Q[j]]);
    }
    face('292c44',M); face(obs,L.reverse());
    // Soleira segmentada e junta de sal, separadas das sedes.
    bloco(F,ferro,u*2.999,.132,1.245,5.979,.413,.263,.31);
    bloco(F,prata,u*2.98,.338,1.274,5.883,.1,.271,.33);
    bloco(F,sal,u*2.97,.394,1.239,5.847,.057,.108);
    // Agrafes enterrados no lado que guarda a fenda.
    for (const y of [1.666,6.145,10.732]){
      bloco(F,ferro,u*3.593,y,-.596,5.357,.631,.861,.31);
      bloco(F,aco,u*3.574,y,-1.021,5.111,.307,.169,.23);
      for(const x of [1.76,3.549,5.382])disco(F,cobre,u*x,y,-1.157,.135,.209,6);
    }
    // Frisos finos à volta do campo da sombra.
    for (const [a,b] of [[[5.659,.694],[5.659,11.299]],[[5.59,.674],[4.366,.674]],[[5.54,11.695],[1.406,11.695]]])
      ranura(F,[a[0]*u,a[1]],[b[0]*u,b[1]],prata,1.207,.061,.023);
    for(const h of [1.84,9.051]){
      const x=u*5.644;
      placa(F,bronze,1.212,[[x-.128,h],[x,h+.385],[x+.128,h],[x,h-.385]],.035);
    }
  }
  bloco(F,obs,0,5.695,.071,.481,11.586,1.397);
  bloco(F,rocha,0,11.883,-.498,12.242,.482,3.679);
  for(const y of [1.666,6.145,10.732]){
    bloco(F,bronze,0,y,-1.071,2.723,.921,.577,.34);
    disco(F,ouro,0,y,-1.407,.352,.218,8);
    disco(F,obs,0,y,-1.528,.201,.116,4);
  }
  for(const [x,y] of p.selos){
    // A sede em baixo-relevo começa no plano da folha e tem fundo escuro.
    disco(F,'0a0d1a',x,y,1.207,.796,.018,16);
    torno(F,x,y,1.2,[[-.011,.985],[.018,1.018],[.041,.966],[.045,.818],[.026,.783],[.025,.748],[.006,.737]],16,
      [ferro,bronze,cobre,ouro,aco,obs],{t0:0,t1:0},PI/2);
    for(let i=0;i<8;i++){
      F.em(x,y,0,0,0,i*PI/4);
      bloco(F,i%2?ferro:cal,0,.883,1.245,.071,.115,.009,.21);
      F.sai();
    }
  }
  for(const [i,j,k,t] of [[0,0,1,0],[1,1,2,0],[0,1,2,1]]){
    const a=p.sulcos[i][j],b=p.sulcos[k][t];
    ranura(F,a,b,obs,1.203,.212,.022,.051);
    ranura(F,a,b,prata,1.218,.083,.024);
  }
  for(const u of D){
    ranura(F,[4.776*u,1.836],[5.399*u,1.836],prata,1.21,.179,.026);
    ranura(F,[3.481*u,.504],[3.481*u,.771],bronze,1.21,.173,.028);
  }
}
function arcada(F){
  for(const s of D){
    // Três comprimentos de nervura em cada flanco. Os extremos voltados
    // para o centro assentam no bloco da chave superior.
    const linhas=[
      [[6.56,-.113,.676,1.406,.631],[6.56,8.524,.647,1.425,.547],[6.52,11.675,.718,1.44,.703],[5.796,12.508,.617,1.488,.643],[1.381,13.411,.476,1.633,.522]],
      [[8.181,-.111,.768,.371,.746],[8.164,5.361,.734,.436,.712],[8.11,9.764,.771,.504,.739],[7.23,12.915,.671,.597,.713],[5.161,14.046,.52,.447,.622],[2.066,14.133,.232,.401,.442]],
      [[10.168,-.124,.677,-.316,.856],[10.153,4.493,.655,-.389,.983],[9.563,8.115,.639,-.439,.814],[8.837,10.771,.421,-.336,.653],[8.598,12.629,.087,-.317,.157]]
    ];
    for(const [i,a] of linhas.entries()){
      const perfil=a.map(([x,...v])=>[s*x,...v]);
      nervura(F,perfil,[[ardosia,prata,osso],[rocha,pedra,areia],[ardosia,rocha,prata]][i]);
    }
    // Contenção em profundidade. Entre os arcos ficam vigias de vidro azul.
    F.em(s*7.571,0,-1.118);
    torno(F,0,0,0,[[-.143,2.761,2.526],[.37,2.757,2.522],[.695,2.343,2.187],
      [1.18,2.315,2.218],[1.429,2.054,1.977],[8.54,2.02,1.926],
      [9.712,1.818,1.635],[11.272,1.487,1.434],[12.541,.617,.807]],
      8,[rocha,pedra,ardosia,aco,lousa,fumaca,lousa,obs],{e:4.3},0,.153);
    for(const h of [2.183,7.868]){
      torno(F,0,h,0,[[-.253,1.967,1.88],[-.168,2.132,2.03],[.113,2.125,2.043],[.261,1.976,1.88]],
        8,[ferro,bronze,cobre],{t0:0,t1:0,e:4.3});
    }
    // Escama de vidro orientada para a face de trás.
    for(const a of [-.695,.695]){
      bloco(F,ferro,a,5.164,-1.826,1.081,4.207,.427);
      bloco(F,lago,a,5.161,-2.013,.732,3.861,.156);
      bloco(F,azul,a,5.276,-2.089,.155,3.652,.131);
      for(const y of [3.76,6.627])bloco(F,bronze,a,y,-2.011,.943,.189,.344,.35);
    }
    F.sai();
    // Espalda da verga. O console une o degrau da torre à chave e
    // recompõe a vedação nas duas quinas atrás dos pilares.
    placa(F,lousa,-1.655,[[s*5.112,10.952],[s*7.522,10.662],[s*7.58,12.354],
      [s*6.271,13.577],[s*5.12,13.47]],1.765);
    bloco(F,aco,s*5.856,11.969,-2.504,2.983,.322,.391,.234);
    for(const x of [4.729,6.203])disco(F,cobre,s*x,11.966,-2.713,.129,.097,6);
    // A lâmina vertical faz a junção do portal e da primeira nervura.
    bloco(F,ferro,s*5.931,5.869,.913,.496,11.873,1.124,.235);
    bloco(F,bronze,s*5.952,5.867,1.453,.266,11.703,.197,.34);
    for(const h of [1.026,5.619,9.734,11.512]){
      bloco(F,ferro,s*6.479,h,1.766,1.547,.471,.889,.33);
      bloco(F,cobre,s*6.457,h,2.141,1.205,.289,.201,.32);
      disco(F,ouro,s*6.459,h,2.26,.161,.117,6);
    }
    for(const a of [4.43,8.378]){
      F.em(s*8.258,a,1.284);
      const losango=(c,z,w,h,e)=>placa(F,c,z,[[0,-h],[-w,0],[0,h],[w,0]],e,.199);
      losango(ferro,-.28,.607,1.614,.839);
      losango(cobre,.198,.498,1.329,.269);
      losango(lago,.351,.373,1.153,.123);
      losango(azul,.412,.154,.778,.089);
      F.sai();
    }
    // Contrafortes oblíquos como pontas de rocha fincadas na turfa.
    const p=[[10.389,-.114,1.222,-1.334,1.983],[10.389,1.271,1.183,-1.389,1.52],
      [10.784,3.456,.787,-1.634,1.241],[10.922,5.16,.489,-1.601,.87],
      [11.466,6.769,.137,-1.781,.303]];
    nervura(F,p.map(([x,...r])=>[x*s,...r]),[obs,lousa,fumaca]);
  }
}
function vigilia(F,p){
  p.lampadas=[];
  for(const s of D){
    F.em(s*8.4,0,3.66);
    torno(F,0,0,0,[[-.152,1.198],[.217,1.195],[.432,1.068],[.546,.861],
      [.639,.847],[.725,.783],[1.132,.698],[2.291,.56],[2.378,.739],
      [2.551,.767],[2.682,.609],[2.773,.609],[2.972,.933],[3.193,1.094],
      [3.386,1.096],[3.52,.973],[3.52,.872],[3.42,.855],[3.277,.756],[3.214,.569]],
      12,[ardosia,pedra,areia,obs,prata,lousa,ferro,bronze,cobre,ouro,ferro,bronze,cobre,
        ferro,bronze,ouro,rocha,bronze,breu],{t0:0},0,.241);
    for(let i=0;i<6;i++){
      F.em(0,0,0,0,i*T/6);
      placa(F,cobre,.62,[[0,.761],[.134,1.22],[.117,2.123],[0,2.438],[-.117,2.123],[-.134,1.22]],.188);
      disco(F,ouro,0,3.296,1.057,.116,.121,6);
      F.sai();
    }
    F.sai();
    p.lampadas.push([s*8.4,3.52,3.66]);
  }
}
function vigiaAlta(F){
  // Contrapesa nervurada com óculo azul de dupla lâmina abaixada.
  F.em(0,13.856,0);
  placa(F,ardosia,-.484,[[-6.321,-1.921],[6.321,-1.921],[6.288,-.212],
    [2.214,1.059],[0,2.088],[-2.214,1.059],[-6.288,-.212]],3.12);
  for(const s of D){
    const P=[[.682,1.264,.481,.282,.763],[2.053,1.373,.464,.302,.701],
      [3.347,1.726,.351,.323,.561],[4.021,2.449,.206,.453,.52],[4.407,3.048,.062,.54,.162]];
    nervura(F,P.map(([x,...r])=>[x*s,...r]),[ferro,prata,osso]);
    for(let j=0;j<3;j++){
      const x=s*(2.737+j*.831),t=.479-.244*j;
      F.em(x,t,1.163,0,0,-s*.24);
      bloco(F,'605e6a',0,0,0,.362,1.056-j*.099,.747);
      bloco(F,cobre,0,.203,.246,.391,.217,.511);
      F.sai();
    }
  }
  torno(F,0,0,1.303,[[-3.847,1.541],[-3.583,1.996],[-3.316,2.161],
    [.175,2.169],[.453,2.084],[.579,1.957],[.592,1.771],[.457,1.702],[.638,1.46],
    [.678,1.326],[.811,1.169],[.889,.989]],16,
    [aco,bronze,lousa,ferro,bronze,ouro,ferro,obs,prata,cobre,mar],{t0:1},PI/2,.23);
  for(let i=0;i<12;i++){
    F.em(0,0,0,0,0,i*T/12);
    bloco(F,i%3?ferro:osso,0,1.756,1.848,.162,.339,.247,.226);
    F.sai();
  }
  placa(F,lago,2.201,[[-1.101,.256],[0,.661],[1.101,.256],[.471,-.262],[0,-.357],[-.471,-.262]],.098);
  for(const s of D){
    ranura(F,[s*.021,-.187],[s*1.087,.224],gelo,2.296,.104,.138);
    ranura(F,[s*.506,-.027],[s*.664,-.415],azul,2.274,.103,.128);
  }
  placa(F,ouro,2.272,[[-.237,-.522],[0,-.354],[.237,-.522],[0,-.932]],.181);
  torno(F,0,0,-2.612,[[-.357,.989],[-.211,1.316],[.072,1.706],[.324,1.807]],12,[ferro,cobre,aco],{t1:0},PI/2);
  disco(F,prata,0,0,-3.006,.684,.163,8);
  disco(F,lousa,0,0,-3.137,.427,.154,4);
  F.sai();
}
function ossario(F,p){
  fecho(F,p);arcada(F);vigilia(F,p);vigiaAlta(F);
}

const marcos={cisterna,estufa,galeria,ossario};
BT.MARCOS ||= {};
BT.MARCOS.x18=(cen,F,p)=>{marcos[p.k]?.(F,p);};
})(BT);
