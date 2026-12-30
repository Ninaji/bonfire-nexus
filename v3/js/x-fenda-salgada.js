// X30 • Vorugalath. O referencial é a coroa da carapaça, na sola da quilha.
// Peça única da baía. Nenhum relógio, colisão ou ator de combate próprio.
(function(B,T){
'use strict';
const V=T.Vector3,pi=Math.PI, TAU=pi*2;
const sat=v=>Math.min(1,Math.max(0,v||0));
const fundo='102537',sulco='103844',pele='18505b',verde='177077',patina='2c9996',
  marinho='204656',claro='7fd8bd',menta='54c3ae',osso='f8d692',dente='fff2cb';
const grad=(F,cores)=>({cores:(j,i)=>[cores[Math.min(j,cores.length-1)]]});
function grupo(raiz,nome,x=0,y=0,z=0){
  const g=new T.Group();
  g.name=nome; g.position.set(x,y,z); raiz.add(g);
  return g;
}
function lados(F,f){
  f(1); F.em(0,0,0,0,0,0,[-1,1,1]); F.inv=true;
  f(-1); F.inv=false; F.sai();
}
// Elipses no plano XY. A ordem positiva ao longo de Z fecha os dois extremos.
function seccoes(F,aneis,cores,n=8){
  F.pele(aneis.map(([z,x,y,a,b,incl=0])=>Array.from({length:n},(_,j)=>{
    const t=j*TAU/n,u=Math.cos(t)*a,v=Math.sin(t)*b;
    return [x+u*Math.cos(incl)-v*Math.sin(incl),y+v*Math.cos(incl)+u*Math.sin(incl),z];
  })),grad(F,cores));
}
function curva(F,aneis,cores,n=7,achat=1){
  F.curva(aneis.map(a=>a.slice(0,3)),aneis.map(a=>a[3]),n,{...grad(F,cores),ach:achat});
}
// Na coroa cada escudo nasce da sombra sob a fileira anterior.
function escudo(F,aneis,cores){
  const A=[[0,-.83],[.77,-.58],[1,.03],[.63,.69],[0,1],[-.63,.69],[-1,.03],[-.77,-.58]];
  F.pele(aneis.map(([z,x,y,a,b,i=0])=>A.map(([s,t])=>[x+a*s,y+b*t+s*i,z])),{
    cores:(j,i)=>[i===7||i===0?sulco:cores[Math.min(j,cores.length-1)]]
  });
}
function focinho(F){
  // Concavidade acima da comissura, ponte curta, narinas apontadas para o ar.
  const cranio=[
    [-2.05,.43,-.11,.87],[-1.68,1.20,-.44,1.35],[-1.12,1.61,-.58,1.64],
    [-.40,1.74,-.45,1.66],[.23,1.64,-.19,1.46],[.69,1.44,-.10,1.17],
    [1.13,1.15,-.16,.85],[1.52,1.04,-.25,.66],[1.96,1.10,-.29,.64],
    [2.27,1.11,-.30,.64],[2.56,.93,-.32,.50],[2.79,.57,-.44,.23],[2.88,.13,-.52,-.02]
  ];
  const A=[[0,0],[.59,.006],[.91,.07],[1,.33],[.932,.66],[.69,.88],[.31,.969],[0,1],
    [-.31,.969],[-.69,.88],[-.932,.66],[-1,.33],[-.91,.07],[-.59,.006]];
  F.pele(cranio.map(([z,r,y,Y])=>A.map(([x,t])=>[x*r,y+t*(Y-y),z])),{
    cores:(j,i)=>{
      const k=Math.min(i,13-i);
      if(k<2) return [j>9?'bb8356':'251d36'];
      if(j>9) return [[osso,'dca76c','d3985f','b4734d'][Math.min(3,k-2)]];
      if(k===2&&j>4) return ['c5844d'];
      return [[marinho,sulco,marinho,pele,verde,verde,patina][k]];
    }
  });
  // Bico córneo em gancho. A linha do gume sobe até o olho.
  lados(F,()=>{
    escudo(F,[
      [.14,1.35,-.083,.095,.07],[.68,1.25,-.041,.21,.14],[1.13,1.055,-.083,.186,.168],
      [1.55,.953,-.14,.173,.171],[2.03,.996,-.145,.165,.20],[2.31,1.005,-.166,.157,.19],
      [2.61,.855,-.208,.168,.204],[2.81,.535,-.224,.139,.23],[2.935,.18,-.356,.09,.14]
    ],['af7852','ddb276','dbab70',osso,osso,osso,'eabd7a','db9959']);
    F.em(.728,.432,2.416,-.64,.51,-.09);
    const r=[[1,0],[.68,.75],[-.06,.92],[-.75,.63],[-.94,.04],[-.6,-.68],[.04,-.97],[.85,-.69]];
    F.pele([[-.26,.365,.28],[.009,.36,.273],[.134,.282,.222],[.143,.18,.143],[.034,.143,.116],[-.016,.087,.073]]
      .map(([z,a,b])=>r.map(([s,t])=>[a*s,b*t,z])),grad(F,[pele,patina,menta,sulco,'0e1a2a']));
    F.sai();
    escudo(F,[[1.12,.51,.5,.32,.165,-.09],[1.65,.64,.533,.372,.163,-.09],[2.16,.71,.453,.276,.124,-.034]], [pele,verde]);
  });
  seccoes(F,[[2.53,0,-.115,.708,.31],[2.797,0,-.181,.62,.317],[2.981,0,-.289,.291,.292],
    [3.009,0,-.514,.148,.158],[3.011,0,-.677,.033,.031]],['d19554','f0c16d',osso,dente]);
  // Épura das placas medianas, entre as duas pálpebras.
  escudo(F,[[-1.74,0,1.226,.25,.22],[-1.22,0,1.645,.72,.358],[-.41,0,1.582,.89,.32],[.43,0,1.23,.28,.17]],
    [pele,verde,patina]);
  escudo(F,[[-.86,0,1.88,.18,.217],[-.294,0,1.767,.65,.297],[.41,0,1.419,.74,.255],[1.023,0,.97,.45,.228],[1.35,0,.711,.104,.113]],
    [menta,patina,verde,pele]);
  escudo(F,[[.477,0,1.493,.109,.186],[1.07,0,1.022,.416,.238],[1.53,0,.705,.483,.129],[1.92,0,.625,.232,.087],[2.175,0,.624,.094,.04]],
    [claro,menta,patina,verde]);
}
function coroa(F){
  // Par de cornos compridos, com anéis de crescimento mais fechados perto da ponta.
  lados(F,()=>{
    curva(F,[[.997,1.015,-.40,.43],[1.18,1.356,-.67,.563],[1.43,1.63,-1.08,.518],[1.58,1.815,-1.377,.458],
      [1.70,1.926,-1.592,.387],[1.79,2.026,-1.752,.406],[1.928,2.146,-1.974,.33],[2.125,2.393,-2.245,.246],
      [2.281,2.777,-2.464,.151],[2.352,3.211,-2.517,.049],[2.309,3.39,-2.501,.016]],
      [sulco,pele,verde,'895642','bc7643','d69753','ecb75c','ffe093',dente,dente],9,.94);
    // Os filetes de pátina seguem as três placas de cada face.
    escudo(F,[[-2.396,2.61,1.451,.032,.034],[-1.673,2.128,1.084,.377,.32,.18],
      [-.711,1.688,.865,.536,.537,.256],[.328,1.32,.728,.42,.389,.107],[.657,1.297,.676,.215,.105]],
      [claro,patina,verde,pele]);
    escudo(F,[[-2.73,2.817,.58,.027,.043],[-1.815,2.34,.462,.288,.231,.129],
      [-.959,1.942,.297,.487,.466,.208],[-.188,1.618,.275,.497,.479,.19],[.555,1.373,.392,.336,.245,.128]],
      [menta,patina,verde,pele]);
    escudo(F,[[-2.37,2.63,-.481,.034,.029],[-1.55,2.18,-.253,.298,.29,.079],
      [-.711,1.782,-.161,.44,.351,.132],[.176,1.546,-.027,.362,.353,.09],[.79,1.235,.187,.191,.211,.041]],
      [menta,patina,verde,pele]);
    // O arco das sobrancelhas dirige o olhar até os cornos.
    escudo(F,[[-.896,1.989,.637,.231,.159,.164],[-.172,1.761,.49,.384,.268,.174],
      [.431,1.51,.276,.261,.195,.057],[.938,1.299,.204,.212,.174,.049],[1.301,1.024,.251,.065,.109]],
      [patina,menta,'73cdb5',menta]);
    escudo(F,[[-1.619,1.938,2.167,.058,.073],[-.819,1.656,1.779,.419,.376,.155],
      [-.164,1.433,1.492,.557,.405,.154],[.51,1.187,1.298,.582,.32,.089],[1.047,.953,1.114,.477,.26,.078],
      [1.393,.686,.91,.213,.221,.027],[1.462,.624,.851,.07,.121]],
      [claro,menta,patina,patina,verde,pele]);
    // O segundo ramo córneo sob o olho marca a muda.
    curva(F,[[1.312,.014,.23,.215],[1.672,-.133,-.008,.206],[1.996,-.165,-.365,.148],
      [2.241,-.04,-.793,.083],[2.336,.106,-1.13,.017]],['a17651','e2ac6b',osso,dente],7);
  });
}
function mandibula(F){
  // Eixo fixo. A língua e o queixo se recolhem juntos sob o bico.
  const A=[[0,0],[.54,.052],[.865,.17],[1,.524],[.99,.8],[.886,1],[.68,.963],[0,.954],
    [-.68,.963],[-.886,1],[-.99,.8],[-1,.524],[-.865,.17],[-.54,.052]];
  const perfil=[[-1.19,.64,-.724,-.18],[-.54,1.266,-.896,-.077],[.145,1.395,-.882,-.084],
    [.617,1.265,-.887,-.128],[1.154,1.063,-.871,-.179],[1.725,.95,-.857,-.273],
    [2.24,.944,-.884,-.305],[2.511,.756,-.89,-.337],[2.696,.416,-.798,-.449],[2.741,.14,-.692,-.487]];
  F.pele(perfil.map(([z,r,y,Y])=>A.map(([x,t])=>[x*r,y+t*(Y-y),z])),{
    cores:(j,i)=>[[j<2?pele:'b69c71',j<2?verde:'dfc587',j<2?pele:'f2d596',j<3?patina:'e1ad65','623d41','2a243a','1c192e'][Math.min(i,13-i)]]
  });
  seccoes(F,[[.01,0,-.315,.528,.212],[.644,0,-.264,.796,.192],[1.422,0,-.365,.63,.175],[2.021,0,-.399,.45,.143],[2.29,0,-.418,.181,.084]],
    ['432740','66415c','935068','88445b']);
  lados(F,()=>{
    // Barbilhões longos e barba de sal.
    curva(F,[[1.055,-.385,.826,.24],[1.331,-.513,.534,.273],[1.48,-.908,.157,.219],
      [1.737,-1.378,-.182,.149],[1.885,-1.549,-.618,.084],[1.983,-1.631,-1.14,.021]],
      [pele,verde,patina,menta,claro],7,.82);
    curva(F,[[.426,-.761,2.032,.168],[.562,-1.001,1.854,.204],[.698,-1.24,1.665,.139],
      [.864,-1.447,1.384,.047],[.989,-1.463,1.21,.012]],
      ['cc955e','dfc081',osso,dente],6);
  });
  curva(F,[[0,-.724,2.247,.229],[0,-1.015,2.165,.227],[0,-1.386,1.955,.17],[0,-1.657,1.646,.083],[0,-1.792,1.321,.016]],
    ['a47152','deb775',osso,dente],8,1.44);
}

const contorno=[[.638,.085],[.459,.224],[.134,.317],[-.189,.288],[-.428,.154],[-.565,.036],
  [-.512,-.145],[-.307,-.262],[.022,-.307],[.311,-.245],[.521,-.117]];
function orbita(F){
  const aneis=[[-.43,.84,.96],[-.102,1.196,1.436],[.013,1.085,1.286],[.034,.994,1.011],[.031,.12,.14]];
  F.pele(aneis.map(([z,k,h])=>contorno.map(([x,y])=>[x*k,y*h,z-.089*x*x*k*k])),grad(F,[sulco,pele,fundo,'0b1c2a']));
}
function iris(F){
  const aneis=[[-.056,.936,.881],[.052,.925,.909],[.091,.816,.83],[.127,.569,.719],[.154,.068,.084]];
  F.pele(aneis.map(([z,k,h])=>contorno.map(([x,y])=>[x*k,y*h,z-.069*x*x*k*k])),{
    cores:(j,i)=>j===0?[fundo]:j===1?['a34a21',0,.32]:i<5?['ff9b29',0,.76]:['ffda5c',0,.91]
  });
}
function pupila(F){
  seccoes(F,[[-.096,0,0,.139,.203],[.009,0,0,.17,.237],[.041,0,0,.127,.21],[.057,0,0,.074,.141]],['92521f','5b321f','0c1a27'],10);
  seccoes(F,[[.035,-.055,.09,.059,.069],[.07,-.06,.093,.048,.056]],['ffffe5'],7);
  seccoes(F,[[.029,.06,-.098,.037,.049],[.066,.065,-.096,.025,.026]],['f3faff'],6);
}
// Teto do casco. A carena sobe em cinco escudos vertebrais e quatro pares costais.
// As peças marginais abrem como um leque. O lado posterior é mais serrilhado.
const RX=11.7,RZ=8.2;
const oval=(t,r=1)=>[RX*r*Math.sin(t),RZ*r*Math.cos(t)];
const altura=(x,z)=>{
  const r=x*x/(RX*RX)+z*z/(RZ*RZ);
  // A sela distribui o peso pelo meio do casco e se acentua junto das bordas.
  return -.057-1.412*r-.387*r*r*r;
};
function cracas(F,p,r,n,faces){
  const origem=new V(),a=new V(),b=new V(),c=new V(),v=new V();
  const raio=new T.Ray(origem,new V(0,-1,0));
  for(let j=0;j<n;j++){
    const t=j*2.317,k=j?.48+.14*(j%3):1,d=j?r*1.68:0;
    const x=p[0]+d*Math.cos(t),z=p[1]+d*Math.sin(t);
    origem.set(x,2,z);
    let y=-Infinity;
    for(let i=0;i<faces;i+=9){
      a.fromArray(F.p,i);b.fromArray(F.p,i+3);c.fromArray(F.p,i+6);
      if(raio.intersectTriangle(a,b,c,true,v))y=Math.max(y,v.y);
    }
    F.em(x,y,z,.062*z,.71*j,-.037*x,r*k);
    F.lofa([[-1.34,1.19],[.27,1.06],[.865,.673],[.903,.411],[.54,.318]],
      7,grad(F,['997e6e','dbc49c','f7e3b7','624e45']));
    F.sai();
  }
}
function carapaca(F){
  const casca=(y,rx,rz)=>Array.from({length:56},(_,j)=>[rx*Math.sin(j*TAU/56),y,rz*Math.cos(j*TAU/56)]);
  F.pele([
    casca(-4.002,8.93,5.468),casca(-3.267,10.693,6.983),
    casca(-2.524,11.21,7.742),casca(-2.331,11.329,7.905),casca(-1.853,11.1,7.78),
    ...[.83,.68,.5,.32,.08].map(r=>casca(altura(RX*r,0)-.181,RX*r,RZ*r))
  ],grad(F,[pele,'8b835e','c7b173',marinho,'103943','133b48','143e4b','16414a','17434a']));
  // Partir de um polígono convexo em vista alta. Virar as seções para Y positivo.
  const placa=(pol,cor,borda,centro=false,margem=false)=>{
    if(pol.reduce((s,p,i)=>s+p[0]*pol[(i+1)%pol.length][1]-p[1]*pol[(i+1)%pol.length][0],0)>0)pol.reverse();
    const N=pol.length,X=pol.reduce((s,v)=>s+v[0]/N,0),Z=pol.reduce((s,v)=>s+v[1]/N,0);
    const volta=(k,h)=>pol.map(([x,z])=>{
      const a=X+(x-X)*k,b=Z+(z-Z)*k;
      const costal=!margem&&Math.abs(Z)>2.3;
      const espigao=costal?Math.max(0,Math.min(1,(.91-k)*1.57))*.213:0;
      const sela=!margem&&!costal?.225*Math.max(0,1-(a/6)**2)*Math.max(0,1-(b/2.58)**2):0;
      const cota=Math.min(-.021-.012*b*b,altura(a,b)+sela);
      return [a,Math.min(-.016-.004*b*b,cota+h+espigao),b];
    });
    const fileiras=[volta(.848,-.562),volta(1,-.228),volta(.957,-.084),volta(.847,-.042),volta(.718,.001),volta(.654,.013)];
    if(centro){
      // A sola da quilha tem 1,92 m por 22 cm. Os oito pontos formam um retângulo.
      const topo=[[-.96,0,0],[-.96,0,.11],[0,0,.11],[.96,0,.11],[.96,0,0],[.96,0,-.11],[0,0,-.11],[-.96,0,-.11]];
      fileiras.push(topo.map(([x,y,z])=>[x*1.375,-.007,z*6.79]),topo);
    } else fileiras.push(volta(.237,margem?.074:.087));
    F.pele(fileiras,grad(F,[sulco,cor,borda,cor,margem?'427e7b':'346e72',cor]));
  };
  const faixas=[-10.06,-6.57,-2.837,2.993,6.55,10.06],larguras=[.827,1.62,2.03,2.03,1.62,.827];
  const centros=[],lombada=['236c73','207e7b','2b9384','227c7a','287579'];
  for(let i=0;i<5;i++){
    const a=faixas[i]+.03,b=faixas[i+1]-.03,c=(a+b)*.5,u=larguras[i],v=larguras[i+1],w=.57*(u+v)+.099;
    centros.push([c,w]);
    placa([[a,0],[a+.065,u],[c,w],[b-.065,v],[b,0],[b-.065,-v],[c,-w],[a+.065,-u]],
      lombada[i],i===2?'60bd9d':'4eab9c',i===2);
  }
  for(const l of [-1,1]){
    const ang=[-1.328,-.517,0,.514,1.328];
    for(let i=0;i<4;i++){
      const [a,u]=centros[i],[b,v]=centros[i+1],c=faixas[i+1];
      const A=ang[i]+.005,B=ang[i+1]-.005;
      const pol=[[a+.036,u+.045],[c,larguras[i+1]+.07],[b-.036,v+.045],
        oval(B,.844),oval(.67*B+.33*A,.845),oval(.33*B+.67*A,.845),oval(A,.844)];
      const costais=l<0?['1c666e','187773','277b79','236e76']:['1f6972','247575','1c7876','267078'];
      placa(pol.map(([x,z])=>[x,z*l]),costais[i],i%2?'429e91':'55ac95');
    }
  }
  const D=TAU/28;
  for(let i=0;i<28;i++){
    const a=i*D,c=Math.cos(a),b=a-D*.49,h=a+D*.49;
    const comprimento=i%7===0?1:.982-.011*Math.sin(i*1.553);
    const contorno=[oval(b,.854),oval(a,.853),oval(h,.854),oval(h,.948),
      oval(h-.021,.977),oval(a-(i%7?c*.043:0),comprimento),oval(b+.02,.962),oval(b,.939)];
    placa(contorno,['307771','2d847b','307872','286e71'][i%4],'82b89b',false,true);
  }
  // Cracas presas à superfície real dos escudos no momento da montagem.
  const faces=F.p.length;
  for(const [x,z,r,n] of [[-7.46,3.41,.183,4],[-6.73,3.71,.106,2],[-3.26,5.32,.159,4],
    [3.691,4.112,.142,3],[4.132,4.468,.104,2],[8.218,2.69,.145,5],[-8.067,-2.881,.162,4],
    [-3.167,-4.78,.184,3],[.75,-5.6,.137,3],[5.15,-4.467,.174,4],[5.86,-4.46,.087,2]]){
    cracas(F,[x,z],r,n,faces);
  }
}
function ventre(F){
  // O contorno do plastrão se fecha entre a pelve e os ombros.
  F.lofa([[-6.26,3.12,2.48,-.61],[-6.068,5.92,3.85,-.36],[-5.637,7.439,4.83,-.21],
    [-5.248,8.4,5.47,.19],[-4.357,9.085,6.12,.218],[-3.072,9.65,6.46,.12],[-2.436,8.163,5.46]],28,
    {e:2.32,...grad(F,['b6a573','c7b781','799679',pele,verde,marinho])});
  // As placas ventrais se alargam da cauda ao peito.
  for(let i=0;i<5;i++){
    const x=(i-2)*2.578,k=1-.081*(i-2)**2;
    for(const l of [-1,1]){
      F.em(x-.365,-6.261+.083*(i-2)**2,k*1.775*l,.0,0,.066*(i-2));
      F.lofa([[-.25,1,1.16*k],[-.163,1.219,1.648*k],[.14,1.267,1.722*k],[.623,1.192,1.495*k]],8,
        {e:3.36,...grad(F,['cabd80','e4cf95','9e946b'])});
      F.sai();
    }
  }
}
function pescoco(F){
  // Coluna em arco. O osso da base nasce entre a placa nucal e o plastrão.
  // As seções registram centro, ângulo da coluna e raios transversal e sagital.
  const coluna=[
    [7.068,-3.922,-.632,.046,1.937,2.136],[9.372,-3.762,-1.114,.082,1.741,1.942],
    [10.875,-3.488,-1.485,.192,1.649,1.751],[12.415,-3.041,-1.939,.419,1.596,1.603],
    [13.952,-2.251,-2.32,.627,1.562,1.522],[14.844,-1.27,-2.481,.963,1.509,1.438],
    [15.439,-.124,-2.638,1.202,1.449,1.409],[15.828,1.12,-2.689,1.366,1.424,1.328],
    [16.033,2.206,-2.608,1.443,1.409,1.301],[16.131,3.346,-2.376,1.549,1.356,1.224],
    [16.072,4.125,-2.111,1.658,1.221,1.081],[16.028,4.923,-1.933,1.679,1.002,.822]];
  const anel=([x,y,z,t,l,h],q)=>Array.from({length:16},(_,i)=>{
    const u=i*TAU/16,w=l*Math.sin(u),a=Math.cos(u);
    return [x+w*Math.sin(t),y-w*Math.cos(t)-q*.158*Math.max(0,a)**3,z+h*a];
  });
  const niveis=[];
  for(let j=0;j<coluna.length;j++){
    const p=coluna[j],q=coluna[j+1];niveis.push(anel(p,j>=5?1:0));
    if(j>=5&&q){
      const trans=p.map((x,i)=>x+(q[i]-x)*.147);
      trans[4]+=.025; trans[5]+=.092;
      niveis.push(anel(trans,1));
    }
  }
  F.pele(niveis,{cores:(j,i)=>{
    const k=Math.min(i,15-i);
    if(j<5)return [[verde,pele,pele,marinho,pele,verde,patina,verde][k]];
    const claros=['e4c184','dab57b','92b089',verde,pele,pele,verde,patina],
      sombras=['ae8259','ae8259','577963',pele,sulco,sulco,pele,verde];
    return [(j%2?sombras:claros)[k]];
  }});
  // As escamas laterais terminam apontando para a nuca, como as têmporas.
  const costas=[[15.258,-.49,-2.63,1.43],[15.821,.835,-2.697,1.375],
    [16.018,2.033,-2.61,1.365],[16.115,3.109,-2.38,1.202]];
  for(const [x,y,z,w] of costas){
    for(const l of [-1,1]){
      escudo(F,[[z-1.21,x+(w+.207)*l,y+.43,.039,.044],
        [z-.63,x+w*l,y+.228,.326,.366,.075*l],
        [z+.052,x+w*.911*l,y,.284,.507,.081*l],
        [z+.583,x+w*.777*l,y+.095,.211,.391,.046*l],
        [z+.874,x+w*.567*l,y+.264,.056,.119,.032*l]],[menta,patina,verde,pele]);
    }
    escudo(F,[[z-1.945,x,y+.528,.035,.022],[z-1.572,x,y+.296,.362,.307],
      [z-1.186,x,y+.155,.499,.571],[z-.741,x,y+.037,.35,.332]],[menta,patina,verde]);
  }
}
// A mesma pele se dobra com o crânio. A força do movimento cai até a clavícula.
// Mantém a geometria e os atributos, sem recriar peças a cada pose.
function articular(malha,cabeca){
  const A=malha.geometry.attributes,P=A.position,N=A.normal;
  const origem=P.array.slice(), pesos=new Float32Array(P.count);
  for(let i=0;i<P.count;i++){
    const h=sat((origem[i*3+1]+1.446)/5.263);
    pesos[i]=h*h*(3-2*h);
  }
  P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage);
  const g=malha.geometry;
  g.boundingSphere=new T.Sphere(new V(12,0,-1.8),9.48);
  const inversa=cabeca.matrix.clone().invert(),diferenca=new T.Matrix4();
  const u=new V(),v=new V(),w=new V();
  return ()=>{
    const e=diferenca.multiplyMatrices(cabeca.matrix,inversa).elements;
    for(let i=0;i<P.count;i++){
      const j=i*3,k=pesos[i],x=origem[j],y=origem[j+1],z=origem[j+2];
      if(!k) continue;
      P.setXYZ(i,x+k*(x*e[0]+y*e[4]+z*e[8]+e[12]-x),
        y+k*(x*e[1]+y*e[5]+z*e[9]+e[13]-y),
        z+k*(x*e[2]+y*e[6]+z*e[10]+e[14]-z));
    }
    for(let i=0;i<P.count;i+=3){
      u.fromBufferAttribute(P,i);v.fromBufferAttribute(P,i+1).sub(u);w.fromBufferAttribute(P,i+2).sub(u);
      v.cross(w).normalize();
      for(let k=0;k<3;k++)N.setXYZ(i+k,v.x,v.y,v.z);
    }
    P.needsUpdate=N.needsUpdate=true;
  };
}
function nadadeira(F,traseira){
  // Espátula da tartaruga marinha, com o bordo de ataque espesso e a ponta afilada.
  const coluna=traseira?
    [[-.87,.613,-.058,.909,.495],[.24,.144,0,1.241,.612],[1.243,-.415,-.086,1.391,.48],
      [2.326,-1.182,-.178,1.343,.381],[3.216,-1.844,-.192,1.053,.295],[3.869,-2.464,-.229,.576,.185],
      [4.261,-3.006,-.283,.13,.065]]:
    [[-1.386,.123,-.172,1.404,.791],[.132,.119,.037,1.73,.856],[1.852,.095,.126,1.897,.679],
      [3.645,-.316,.192,1.964,.529],[5.117,-1.163,.099,1.82,.445],[6.42,-2.294,-.109,1.58,.317],
      [7.365,-3.664,-.213,1.24,.235],[8.132,-5.013,-.107,.721,.168],[8.575,-6.018,-.005,.135,.086]];
  const P=[[1,.04],[.898,.591],[.551,.971],[.147,1],[-.347,.774],[-.844,.392],[-1,.038],
    [-.837,-.321],[-.364,-.597],[.166,-.868],[.579,-.755],[.889,-.456]];
  F.pele(coluna.map(([z,x,y,w,h])=>P.map(([a,b])=>[x+w*a,y+h*b,z])),{
    cores:(j,i)=>[j===coluna.length-2?menta:[claro,patina,verde,pele,verde,patina,'84bb9e','b8bd8b','ddcb91','ddcb91','9dbc8d',menta][i]]
  });
  for(let j=1;j<coluna.length-2;j++){
    const [z,x,y,w,h]=coluna[j],a=coluna[j-1],b=coluna[j+1];
    const m=(z-a[0])*.499,n=(b[0]-z)*.495;
    for(const l of [-1,1]){
      const pos=x+(l>0?.497:-.216)*w;
      escudo(F,[[z-m,pos+(a[1]-x)*.399,y+h*.624,.076*w,h*.213],
        [z-m*.488,pos+(a[1]-x)*.211,y+h*.725,.304*w,h*.392],
        [z+n*.566,pos+(b[1]-x)*.183,y+h*.753,.366*w,h*.435],
        [z+n,pos+(b[1]-x)*.382,y+h*.618,.151*w,h*.219]],
        l>0?[menta,patina,verde]:[patina,verde,pele]);
    }
  }
}
function cauda(F){
  // Leque terminal baixo, mais estreito que as nadadeiras.
  seccoes(F,[[-.99,0,0,1.72,1.069],[.093,.011,-.021,1.558,.906],[1.866,-.1,.006,1.264,.689],
    [3.606,-.366,.281,.963,.569],[5.167,-.993,.706,.712,.424],[6.215,-1.942,1.156,.469,.358],
    [6.923,-2.946,1.621,.265,.233],[7.208,-3.65,2.183,.031,.041]],[pele,pele,verde,verde,patina,menta,claro],10);
  for(const [x,y,z,k] of [[-.026,.904,.23,1.2],[-.1,.811,1.659,1.12],[-.318,.871,3.169,.998],
      [-.826,1.048,4.673,.872],[-1.69,1.409,5.918,.671]]){
    F.em(x,y,z,0,-.11*z,0,k);
    escudo(F,[[-.731,0,-.263,.133,.141],[-.226,0,-.044,.668,.28],[.561,0,.106,.472,.371],
      [1.127,0,.366,.026,.056]],[pele,patina,menta]);
    F.sai();
  }
}
function montar(raiz,mat){
  const g=grupo(raiz,'Vorugalath'),malhas=[];
  function construir(p,nome,f){
    const F=new B.Forma(309);F.va=.025;f(F);
    const m=new T.Mesh(F.geo(),mat);
    m.name=nome;m.receiveShadow=m.castShadow=true;
    p.add(m);malhas.push(m);return m;
  }
  const cabeca=grupo(g,'Cabeça'),eixo=grupo(cabeca,'Articulação da boca',0,-.164,-.415);
  const olhos=[],pupilas=[],irisAg=[], centros=[];
  const abertura=new V(),direcao=new V(),apoio=new V();
  const poseAtual={boca:abertura,direcao,olhos:centros,apoio};
  const baseOlho=[1.338,.667,.964],ang=.832;
  construir(cabeca,'Crânio e coroa',F=>{
    focinho(F);coroa(F);
    lados(F,()=>{F.em(...baseOlho,0,ang,0);orbita(F);F.sai();});
  });
  construir(eixo,'Maxilar inferior',F=>{F.em(0,.164,.415);mandibula(F);F.sai();});
  for(const l of [-1,1]){
    const o=grupo(cabeca,'Órbita',baseOlho[0]*l,baseOlho[1],baseOlho[2]);
    o.rotation.y=ang*l;
    const m=construir(o,'Pálpebra '+l,iris);m.scale.x=l;
    const p=construir(m,'Pupila '+l,pupila);
    olhos.push(o);irisAg.push(m);pupilas.push(p);centros.push(new V());
  }
  const casco=construir(g,'Carapaça e plastrão',F=>{carapaca(F);ventre(F);});
  const bracos=[],pernas=[];
  for(const l of [-1,1]){
    const lado=grupo(g,'Bordo '+l);lado.scale.z=l;
    const b=construir(lado,'Nadadeira dianteira '+l,F=>nadadeira(F,false));
    b.position.set(5.031,-4.119,4.013);bracos.push(b);
    const p=construir(lado,'Nadadeira traseira '+l,F=>nadadeira(F,true));
    p.position.set(-5.771,-4.195,4.32);pernas.push(p);
  }
  const rabo=construir(g,'Cauda',cauda);
  rabo.position.set(-8.491,-4.058,-.14);
  const colo=construir(g,'Pescoço flexível',pescoco);
  let flexao;
  const mira=new V(),perfil=new V(),qInv=new T.Quaternion(), pMax=new V(),pMin=new V();
  const capitao=new V(8.28,4.83,1.3), agua=new V(13,-2.04,8);
  function pose(op={}){
    const t=op.tempo||0,r=sat(op.respira??.5)-.5,a=sat(op.avanco),b=sat(op.boca),v=sat(op.giro),d=sat(op.baixa);
    cabeca.position.set(15.57-.25*a+.12*v,4.85+.267*r+1.482*b-1.016*d+.20*v,-.836+.917*a-.176*v);
    cabeca.rotation.set(.054+.265*b+.236*d-.046*r,-.36-.225*v+.066*b,-.038-.06*v+.038*d,'YXZ');
    eixo.rotation.x=.48*b;
    cabeca.updateMatrix();eixo.updateMatrix();
    if(flexao)flexao();
    const faseN=op.nadadeiras||0,forca=sat(op.pressao);
    for(let j=0;j<2;j++){
      const fase=faseN+j*pi;
      const impulso=-.373-.082*Math.sin(fase)-.143*Math.sin(forca*pi)+.51*forca**3;
      bracos[j].rotation.set(impulso,.136+.12*Math.cos(fase)+.101*forca,.018-.109*forca,'YXZ');
      pernas[j].rotation.set(.039+.168*Math.sin(fase-.47),-.186-.118*Math.cos(fase+.45),.014,'YXZ');
    }
    rabo.rotation.set(.165+.067*Math.cos(faseN-.451),-pi/2+.159*Math.sin(faseN),.038*r,'YXZ');
    pMax.set(0,-.55,2.843);pMin.set(0,-.272,3.086).applyMatrix4(eixo.matrix);
    abertura.copy(pMax).lerp(pMin,.5).applyMatrix4(cabeca.matrix);
    direcao.copy(agua).sub(abertura).normalize();
    const fase=t%7.4,fechar=Math.max(0,1-Math.abs(fase-2.4)/.162,1-Math.abs(fase-6.1)/.128);
    perfil.copy(op.olhar||capitao).sub(cabeca.position).applyQuaternion(qInv.copy(cabeca.quaternion).invert());
    for(let j=0;j<2;j++){
      const o=olhos[j],m=irisAg[j],p=pupilas[j];
      o.updateMatrix();m.scale.y=(1-.983*fechar**1.45)*(1-.084*b);m.scale.z=.41+.59*m.scale.y;m.visible=fechar<.956;
      mira.copy(perfil).sub(o.position).normalize().applyQuaternion(qInv.copy(o.quaternion).invert());
      p.position.set((j*2-1)*.233*mira.x,.133*mira.y,.139-.036*mira.x*mira.x);
      centros[j].copy(p.position).multiply(m.scale);
      centros[j].applyMatrix4(o.matrix).applyMatrix4(cabeca.matrix);
    }
    return poseAtual;
  }
  pose();
  flexao=articular(colo,cabeca);
  casco.geometry.computeBoundingBox();
  return {grupo:g,malhas,pose,apoio,casco,limites:new T.Box3(new V(-18,-9.5,-14.5),new V(19.65,11.35,14.5))};
}
B.VORUGALATH30={montar};
})(window.BT,window.THREE);
// X30 • Tributo de leme / Tribute at the Helm
// PROPOSTA de encenação da ficha de Fenda Salgada. Ver x30/RETOMADA.md.
// Recorte por planos, coleta da via e colisores conforme X24–29.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];

const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);



const trabalho=[
 ['escritura','fardos','troca','fonte','arpões','leilão','embarque'],
 ['taverna','barris','conchas','água','pérolas','sal','leme'],
 ['mantimentos','lastro','cabos','água','convés']
];
function poligono(p,w=p.w,d=p.d){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([l,n])=>ponto(p,p.t,n*d*.5,l*w*.5));
}
// Separação nos eixos dos dois polígonos. O vão livre inclui os parapeitos.
function separado(a,b,m=.63){
 for(const q of [a,b])for(let i=0;i<q.length;i++){
  const [x,z]=q[i],[u,v]=q[(i+1)%q.length],dx=z-v,dz=u-x;
  const va=a.map(r=>r[0]*dx+r[1]*dz),vb=b.map(r=>r[0]*dx+r[1]*dz);
  if(max(min(...vb)-max(...va),min(...va)-max(...vb))>m*hypot(dx,dz))return true;
 }
 return false;
}
function livre(P,p,m=.81,sem){
 const A=poligono(p);

 for(const f of P.formas){
   if(hypot(f.cx-p.x,f.cz-p.z)>f.R+p.r+4+m)continue;
   if(!separado(A,f.pts,m))return false;
 }
 for(const q of P.bacia.lotes.concat(P.bacia.reservas))if(q!==sem&&metros(p,q)<p.r+q.r+3&&!separado(A,poligono(q),1.97))return false;
 return true;
}
function setores(P,s){
 const pain=[],entrada=P.corr.find(c=>c.b===s.id)||P.corr[0],rumo=yaw(entrada);
 B.Cenario.prototype.arestas.call({P},s,.082,e=>{
  for(const [u,v] of e.tr){
   const l=(u+v)*.5,t=e.yaw,x=e.cx+l*cos(t),z=e.cz-l*sin(t);
   pain.push({x,y:s.y,z,t,w:v-u,rumo:atan2(x-s.cx,z-s.cz),i:e.i});
  }
 });
 const eixo=s.id?atan2(s.fx,s.fz):rumo;
 if(s.saida)for(const v of pain){
   const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-eixo);
   if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
   // A distância assinada de um ponto da aresta à linha da ponte é
   // base − u·dt. Os dois cortes devem cair na largura real do tabuleiro.
   v.saida={esq:lim((base-2.68)/dt,-v.w*.5,v.w*.5),dir:lim((base+2.68)/dt,-v.w*.5,v.w*.5)};
 }
 return {pain,eixo,rumo,obra:trabalho[P.andar][s.id],s};
}
function noMonte(e,x,z){
 return [(x-e.x)*cos(e.t)-(z-e.z)*sin(e.t),(z-e.z)*cos(e.t)+(x-e.x)*sin(e.t)];
}

// Fachadas na via e no fundo da arena. Medir contra os vértices de cada
// recinto, pois algumas curvas da trilha ficam em desnível e têm desvios.
function implantarMarcos(P,guardar){
 const b=P.bacia,a=P.andar;
 let sala=P.salas.at(-1).id;
 b.rota=[];
 while(sala){const i=P.corr.findIndex(c=>c.b===sala);b.rota.unshift(i);sala=P.corr[i].a;}
 const local=(k,id,x,y,z,t,w,d)=>({k,id,x,y,z,t,w,d,h:.73,r:hypot(w,d)/2});
 function margem(k,i,v,w,d,f,recuoMin,rampa=0,dy=0){
   const c=P.corr[i],u=mist(c.sa,c.sb,f);
   for(const delta of [0,1.19,2.68,4.31,6.91,10.66,14.43,20.43,25.56,32.41,43,59,76,107,155,223])for(const lado of [v,-v])for(const ds of [0,-1.25,2,-2.5,3.5,5,-5,7.4,-8.8]){
     const q=u+ds;
     if(q<c.sa+rampa+2.42||q>c.sb-rampa-2.42)continue;
     if(k==='canal'&&(q+8.5*lado<c.sa+2.12||q+8.5*lado>c.sb-2.12))continue;
     const recuo=max(recuoMin,.12+rampa*abs(c.ya-c.yb)/(c.sb-c.sa-2.4)/.242)+delta,t=yaw(c)-lado*PI/2,[x,z]=centro(c,q,lado*(c.meia+recuo+d/2));
     const p=local(k,c.a,x,cota(c,q)+dy,z,t,w,d);
     if(!livre(P,p,.758))continue;
     if(rampa||k==='canal'){
       const [x,z]=ponto(p,t,(p.d+recuo)*.5,k==='canal'?8.5:0);
       const m=local('rampa',p.id,x,p.y,z,t,(rampa||.766)*2+.31,recuo-.123);
       if(b.lotes.some(o=>!separado(poligono(m),poligono(o),.548)))continue;
       if(P.formas.some(o=>o!==c.f&&hypot(o.cx-x,o.cz-z)<m.r+o.R+1&&!separado(poligono(m),o.pts,.02)))continue;
       b.reservas.push(m);
     }
     return guardar(Object.assign(p,{i,u:q,v:lado,recuo,rampa}));
   }
   throw Error('Apoio '+k+' '+P.semente);
 }
 // Em cada via mede-se o volume atravessado, incluindo a pala na popa,
 // a descida da quilha e a saída dos outros cascos. Não se grava nó 3D em P.
 const s=P.salas.at(-1),c=P.corr.at(-1),t=yaw(c),M=b.nivel;
 const eixo=(k,l,d,w,h,y,ang=t+PI)=>{
   const [x,z]=ponto({x:s.cx,z:s.cz},t,d,l);
   return local(k,s.id,x,y,z,ang,w,h);
 };
 if(!a){
   const p=margem('moeda',0,-1,19.4,12.6,.433,1.57,2.228);
   margem('pregao',0,-p.v,19.52,10.18,.597,1.56,1.886);
   margem('arpoes',1,-1,18.91,10.16,.475,1.58,1.92);
   margem('cartorio',3,1,17.92,10.16,.475,1.57,1.83);
   margem('leilao',4,-1,17.92,10.16,.475,1.52,1.83);
   const q=margem('torre',5,-1,9.82,10.36,.229,1.361);
   margem('portao',5,-q.v,9.82,10.36,.229,1.361);
   margem('escolta',5,q.v,28.16,8.32,.633,14.22);
   margem('guindaste',5,-q.v,7.33,9.11,.804,1.44,1.287);
   const pal=margem('palacio',0,p.v,32.213,26.224,.711,23.842);
   pal.y+=8.36;
 }else if(a===1){
   const p=margem('recife',0,-1,19.8,11.6,.445,2.66,1.782);
   margem('cidade',0,-p.v,23.42,12.317,.528,2.12,1.551);
   margem('molhado',2,1,17.56,10.2,.51,1.42,1.964);
   margem('pratico',5,-1,12.58,8.24,.248,1.46,1.756);
   // Faixa reservada à popa, aos cofres falsos e ao canal profundo.
   const q=margem('canal',5,1,32.04,21.24,.476,1.28);
   const base=q.d*.5,recuo=q.recuo;
   const naBaia=(k,x,z,y,w,d)=>{
     const [X,Z]=ponto(q,q.t,z,x);
     const u=local(k,q.id,X,y,Z,q.t,w,d);
     return b[k]=Object.assign(u,{i:q.i,u:q.u+x*q.v,v:q.v,recuo:recuo+base-z-d*.5});
   };
   naBaia('escolta',-.5,base-13.391,M,27.62,7.562);
   naBaia('cobranca',8.5,base-2.39,cota(c,q.u+q.v*8.5),7.71,4.78).rampa=.766;
   naBaia('tubarao',-5.275,base-6.731,M,18.851,4.211);
   margem('piratas',4,-1,17.36,10.2,.513,1.6,1.664);
   margem('destroco',5,-q.v,19.634,10.541,.82,1.371).y=M;
 }else{
   // Caixa de movimento do animal, do navio e do primeiro avanço.
   const tTerra=t+PI-.142;
   const A=eixo('escolta',6.73,0,39.96,30.364,M,tTerra);
   const corte=max(...s.f.pts.map(([x,z])=>(x-s.cx)*c.dx+(z-s.cz)*c.dz));
   const caixa=min(...poligono(A).map(([x,z])=>(x-s.cx)*c.dx+(z-s.cz)*c.dz));
   const r=corte-caixa+1.153;
   A.x+=r*c.dx;A.z+=r*c.dz;
   if(!livre(P,A,.636))throw Error('Casco em rota '+P.semente);
   guardar(Object.assign(A,{frente:r,recuo:r-corte}));
   for(const [k,l,d,w,h,y] of [['farol',-25.205,r+16,14.08,20.972,6.354],['fortim',32.35,r+16.934,12.7,12.672,3.79],['frota',3,r+31.536,46.3,22,M]]){
     for(let j=0;j<20;j++){
       const p=eixo(k,l,d+j*3.754,w,h,y);
       if(livre(P,p)){guardar(p);break;}
     }
     if(!b[k])throw Error('Vigia sem costa '+k);
   }
   margem('cais',0,-1,22.1,12.56,.47,1.715,2.016);
   margem('vela',0,1,21.06,9.73,.45,2.4);
   margem('comando',1,-1,16.512,8.47,.453,1.74,1.942);
   margem('vigilia',2,1,16.512,9.47,.453,1.74,1.916);
 }
 if(!a||a===1){
    for(const [k,l,d,w,h,y] of (a?[['farol',-24,32,13.752,13.752,2.48],['fortim',23,39.426,12.7,12.72,1.71]]:[['farol',-46.815,51.242,13.752,13.752,M+4.674],['fortim',47.672,55.193,12.7,12.72,M+4.821]])){
      for(let j=0;j<32;j++){
        const p=eixo(k,l,d+j*3.91,w,h,y);
        if(livre(P,p)){guardar(p);break;}
      }
      if(!b[k])throw Error('Sinal sem ilha '+k);
    }
 }
 if(!a)b.escolta.y=M;
}
function bairro(P){
 const b=P.bacia,a=P.andar;
 function guardar(p){b.lotes.push(p);if(!b[p.k])b[p.k]=p;return p;}
 implantarMarcos(P,guardar);
 // Um patamar de serviço continua o eixo de saída e muda a direção da subida.
 for(const h of b.salas)if(h.s.saida){
   const s=h.s,t=atan2(s.fx,s.fz),w=a?19.4:49.2,d=a?14.4:28.8;
   const r=max(...s.f.pts.concat(geo.afasta(s.plat[0].f,s.plat[0].rampa+.056)).map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t)));
   for(const recuo of [1.29,2.36,5.261,8.722,13,16]){
     const R=recuo+r+d*.5;
     const p={x:s.cx+R*s.fx,y:s.y,z:s.cz+R*s.fz,w,d,id:s.id,k:'escada',t:t+PI,r:hypot(w,d)/2,h:.35,frente:R,l:0,recuo};
     if(!livre(P,p,.88))continue;
     h.porta=guardar(p);break;
   }
   if(!h.porta)throw Error('Sem patamar da saída '+P.semente+'/'+a);
 }
} 
function implantar(P){
 const b=P.bacia,a=P.andar;
 const e=b.eixo={x:P.salas[0].cx,z:P.salas[0].cz,y:0,t:0};
 const pts=P.formas.flatMap(f=>f.pts).concat(b.lotes.flatMap(p=>poligono(p))).map(([x,z])=>noMonte(e,x,z));
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
 Object.assign(e,{x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs)});
 e.oeste=min(-66,e.x0-15);e.leste=max(66,e.x1+15);e.norte=e.z0-17;e.sul=e.z1+17;
 for(const p of b.lotes)[p.X,p.Z]=noMonte(e,p.x,p.z);
}
function agrupar(P){

  const anteriores=[...new Set([...P.cel.values()].flat())];
  const nivel=min(...P.salas.map(s=>s.y))-[6.31,1.52,1.176][P.andar];
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);implantar(P);

  for(const s of P.salas){
    const h=bacia.salas[s.id];
    const ang=h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const opcoes=(p,r,t,g,vivo,ajuste=0)=>{
      // O herói tem 90 cm de diâmetro. A folga do parapeito continua livre
      // inclusive com as cargas intactas e a luz na base do poste.
      // As cargas reservam 54,5 cm na escolha de lugar, com 45 cm de colisão.

      if(s.saida&&p.t==='biombo')g=max(g,1.37);
      g=max(g,vivo?1.31+p.r-r:1.31);
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(2.971,max(3.19,s.R*.42)-.67*ajuste))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<max(1.117+r,c.w+r+.66-ajuste*.264)))return;
      const q={x,z,r,t};
      if(anteriores.some(o=>metros(q,o)<o.r+1.31+(vivo?p.r:r)))return;
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo){
        q.passo={x:x-1.32*u,z:z-1.32*v};
        if(s.id&&s.aoi&&metros(q.passo,s.aoi)<(s.aoi.fonte?2.269:1.627))return;
      }
      // O corpo de 90 cm precisa passar entre quaisquer
      // dois objetos fixos, incluindo os postos e os lampiões.
      q.luz=!!p.luz;
      q.fixo=!vivo;
      if(pos.some(b=>{
        
        const distancia=metros(q,b);
        return distancia<r+b.r+1.31||
          q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
          q.luz&&b.luz&&distancia<3.76;
      }))return;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
       for(const g of (ajuste>=3?[1.31,1.677,2.22,2.713,3.224,3.82,4.42,4.89,5.44,6.05,6.643,7.421]:vivo?[borda,1.81,3.21,4.71,6.82,8.33]:p.luz?[.337,2.411,3.367,5.11,6.83]:[borda,1.81,3.38,4.5,6.02,7.11])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'bacia');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.106+.073*sin(s.id*2.14),-1.537,2.824,1.933][r];
      const d=[.36,1.687,.81][j]+.183*(1+sin(2.7*i));
      assentar(p,p.r,a+lado*[0,.729,1.739][j]/s.R,h.obra,d);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries())assentar(p,p.t==='arvore'?.5:p.r,
      ang+(s.id%2?1:-1)*[.538,-1.867,2.155][floor(i/2)%3]+(i%2===0?.106:-.123),h.obra,[2.778,.497,1.996][i%3]);
  }
}
// Caixas com duas faces por plano. Emendas de madeira e cabos terminam
// dentro do suporte. Os perfis da oficina continuam com seus próprios moldes.
function bloco(F,c,x,y,z,w,h,d,l=0,m=0){
 const a=x-w*.5,b=x+w*.5,f=y-h*.5,g=y+h*.5,r=z-d*.5,s=z+d*.5;
 const A=[a,f,s],B=[b,f,s],C=[b,g,s],D=[a,g,s],E=[a,f,r],G=[b,f,r],H=[b,g,r],J=[a,g,r];
 F.cor(c,m,l);
 F.quad(A,B,C,D);F.quad(G,E,J,H);F.quad(B,G,H,C);
 F.quad(E,A,D,J);F.quad(D,C,H,J);F.quad(E,G,B,A);
}
function pau(F,c,a,b,r,n=5,l=0){
 F.cor(c,0,l).curva([a,b],r,min(n,r<.095?4:6),{t0:0,t1:0});
}
function cabo(F,u,v,flecha,r=.057,c='cc9c54'){
 const p=[],n=flecha>.3?6:flecha>.151?4:3;
 for(let j=0;j<=n;j++){
   const t=j/n;
   p.push([mist(u[0],v[0],t),mist(u[1],v[1],t)-4*t*(1-t)*flecha,mist(u[2],v[2],t)]);
 }
 F.cor(c).curva(p,r,4,{t0:0,t1:0});
}
// Manhã de pedra coral, fenda em contraluz e poente da escolta.
const cal='d9c6a0',areia='bfa485',ouro='edb54c',cobre='bd683b',breu='253442',verde='177574',linho='ffeab7',telha='b64931',cedro='784333',pauClaro='b97c4a',ferro='394354',marfim='fff0c9',coral='ec6047',tinta='192a3b',aguas='69e5d4';
const pisos=['c2ad8a','91806d','986044'],estradas=['d2b893','996145','b7784b'];
const suave=(a,b,x)=>{const q=lim((x-a)/(b-a),0,1);return q*q*(3-2*q);};
function ambiente(cen){
 const P=cen.P,a=P.andar,c=P.corr[0],t=yaw(c),g=a===2?yaw(P.corr.at(-1)):t;
 const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den,fh]=[
   ['2c75af','78c3d5','ffdb99','b9b6a1','ffdda1','c0e0ff','ad715d',2.31,1.09,.0108,1.48],
   ['27476d','59a6ba','ffe4ac','749eae','ffdda5','a5d8ff','905776',2.36,1.137,.0116,1.46],
   ['272656','c26773','ffb961','b1656d','ff9e56','aaa6e2','a6575f',2.34,1.166,.00895,1.64]
 ][a];
 const l=g+[.412,-.506,.506][a];
 cen.tema={...cen.tema,topo,meio,baixo,nev,luz,ceu,chao,mar:verde,fl,den,tema:'bruma',
   topoL:topo,meioL:meio,baixoL:baixo,denL:den*.814,bruma:den*.126,brumaL:den*.108,fh,
   dir:[.621*cos(g)-.339*sin(g),a===2?.586:.803,-.621*sin(g)-.339*cos(g)],lua:[sin(l),[.289,.342,.16][a],cos(l)],
   tamLua:[.088,.094,.116][a],sol:true,negra:0,corLua:a===2?'ffe8a7':'fff6cc',est:a===2?.36:0,grade:{exp,sat:1.093}};
 cen.k.luz=['ffbe61','ffbc54','ffaf4b'][a];
 cen.paletaFonte=[ferro,cal,ouro,'64ffe8'];
 for(const p of P.luzes){p.f=[.712,.698,.743][a];p.cor=parseInt(cen.k.luz,16);if(cen.k.ruina)p.y+=.36;}
}
// As juntas do calcário e o bronze da rosa dos ventos são parte do piso.
// Sorvedouro da maré no convés. A mesma fase da batalha alimenta o shader.
function textura(cen,q,a){
 const m=q.piso,base=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'fenda-marinha-'+a;
 m.onBeforeCompile=function(s){
   base.call(this,s);
   s.uniforms.uMar=cen.fase;
   const piso=[
     'if(k==5)return blocos(q,vec2(1.77,1.04),2.03);',
     'if(k==1)return blocos(q,vec2(5.94,.396),1.97);vec3 b=lajes(q*.784);return vec3(b.x*.634,.34+.398*b.y,.526*b.z);',
     'return blocos(q,vec2(5.92,.418),2.498);'
   ][a];
   const padrao=[
     `float r=length(c), ang=atan(c.y,c.x);
      float vento=max(0.,cos(8.*ang));
      float l=abs(r-3.863);
      float filete=min(min(l,abs(l-.327)),abs(r-1.036));
      float raio=1.-smoothstep(1.061+vento*(1.317+.493*cos(4.*ang)),1.136+vento*(1.317+.493*cos(4.*ang))+fw,r);
      float fio=max(raio,1.-smoothstep(.029,.046+fw*.793,filete));
      if(!ponte)diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.083,.341,.389),vec3(.846,.519,.152),step(.17,l)*step(1.,r)),.61*fio);
      diffuseColor.rgb*=mix(vec3(.77,.812,.95),vec3(1.06,1.01,.92),smoothstep(.241,.721,gg));`,
     `if(k==1){diffuseColor.rgb*=.969+.079*sin(60.*q.y+4.*f2(q*vec2(.553,6.)));}
      else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.52,.489),.202*smoothstep(.49,.758,gg));
      diffuseColor.rgb*=mix(vec3(.53,.626,.79),vec3(1.14,1.057,.942),smoothstep(.382,.694,fp));`,
     `float grao=f2(q*vec2(.493,6.42)),fio=.932+.092*sin(58.*q.y+4.*grao);
      diffuseColor.rgb*=mix(vec3(.644,.749,.916),vec3(1.128,1.,.894),smoothstep(.282,.77,gg))*fio;
      float r=length(c), ang=atan(c.y,c.x);
      if(!ponte){
        float l=min(abs(r-6.29),abs(r-6.51));
        float orla=1.-smoothstep(.033,.061+fw*.638,l);
        float g=max(0.,cos(12.*ang));
        float leme=(1.-smoothstep(6.35+.67*g,6.43+.67*g+fw,r))*smoothstep(6.16,6.36,r)*smoothstep(.748,.834,g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.397,.108),.622*max(leme,orla));
      }`
   ][a];
   const mare=`
     float fase=abs(uMar.x-5.);
     float rr=length(c);
     if(!ponte&&uMar.z>.0){
       float t=rr*.314+fase*.749-.179*gg+.035*f2(q*3.13);
       float rasgo=smoothstep(.74,.89,f2(c*vec2(.47,.62)+12.4)*1.217);
       float sal=1.-smoothstep(.019,.104,abs(fract(t)-.491));
       float raso=smoothstep(3.5,7.,rr)*uMar.z;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.109,.482,.491),raso*(.22+.223*sin(t*6.281)));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.621,.949,.881),.674*sal*raso*rasgo);
     }`;
   s.fragmentShader='uniform vec3 uMar;\n'+s.fragmentShader.replace('vec3 piso(int k,vec2 q,vec2 c){','vec3 piso(int k,vec2 q,vec2 c){ if(k>=0){'+piso+'}')
    .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','poca=0.;float musgo=0.;'+padrao+mare)
    .replace('float veia=smoothstep','float veia=.021*smoothstep')
    .replace('float metalnessFactor=k==9?', 'roughnessFactor=.884;float metalnessFactor=k==9?');
 };
}
function aguaLivre(cen){
 const a=cen.P.andar,p=cen.P.bacia[a===1?'tubarao':'escolta'],m=cen.mar.material;
 const t=cen.tema.lua;
 Object.assign(m.uniforms,{uMar:cen.fase,uSol:{value:new T.Vector2(t[0],t[2])},uCanal:{value:new T.Vector4(p.x,p.z,sin(p.t),cos(p.t))}});
 m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;
 cen.mar.renderOrder=-3;
 cen.mar.position.y=cen.nivel-.32;
 m.fragmentShader=`varying vec3 vW;uniform float uTempo;uniform vec3 uMar;uniform vec4 uCanal;uniform vec2 uSol;
 ${B.RUIDO}
 void main(){
   vec2 p=vW.xz;
   vec2 q=mat2(uCanal.w,uCanal.z,-uCanal.z,uCanal.w)*(p-uCanal.xy);
   float t=uTempo;
   float n=ruido(vec3(p*.133+vec2(.128*t,.082*t),t*.079));
   float fino=ruido(vec3(p*vec2(1.578,.581)+vec2(t*.267,.138*t),3.13));
   float b=ruido(vec3(p*.041+vec2(.244*t,.054*t),1.4));
   float sul=1.-smoothstep(${a===2?'13.,23.':'4.6,8.53'},length(vec2(q.x*.549,q.y)));
   float fundo=max(sul,smoothstep(.386,.749,b));
   vec3 base=mix(${a===2?'vec3(.023,.293,.316),vec3(.015,.052,.163)':'vec3(.023,.592,.551),vec3(.007,.098,.239)'},fundo);
   float d=length(cameraPosition-vW);vec3 vista=normalize(vW-cameraPosition);
   float v=abs(vista.y);
   float hora=max(.0,dot(uSol,normalize(vista.xz)));
   float espec=pow(hora,36.)*smoothstep(.367,.773,n*.56+fino*.535);
   vec3 k=base*(.677+.694*n+.113*fino)+vec3(.89,1.257,1.272)*smoothstep(.786,.901,fino*.71+n*.363);
   k+=vec3(${a===2?'1.538,.69,.279':'.918,.813,.462'})*espec;
   k=mix(k,${a===2?'vec3(.472,.203,.279)':'vec3(.327,.662,.691)'},smoothstep(32.,171.,d)*.928);
   float alpha=mix(.683,.838,smoothstep(.13,.64,fundo));
   float perto=(1.-smoothstep(8.,28.,d))*smoothstep(.024,.444,v);
   float claro=max(.364,${a===1?'sul':'.5'});
   alpha-=perto*(smoothstep(.28,.95,claro)*.372+.152);
   if(cameraPosition.y<vW.y)alpha=.183;
   gl_FragColor=vec4(k,mix(alpha,1.,max(smoothstep(16.,33.,d),1.-smoothstep(.037,.203,v))));
 }`;
 m.needsUpdate=true;
}
function ciclo(cen,b,dt){
 const a=b?.lei?.a,t=typeof a?.tempo==='number'?a.tempo%10:0;
 const fim=!!a?.concluiu||b?.fim==='vitoria';
 const pressao=!!a?.bloq&&!fim;
 const livre=!a||fim;
 const l=livre?0:suave(5,6.582,t)*(1-suave(8.496,10,t));
 const preco=livre?0:pressao?1:suave(5,6,t)*.321;
 const u=cen.fase.value;
 u.set(t,pressao?1:0,preco);
 const h=cen.nivel+.64*l-.32;
 if(livre)cen.M=mist(cen.M,h,1-Math.exp(-3.262*dt));
 else if(cen.foraDoRitmo&&dt>0&&abs(cen.M-h)>.0001)cen.M=mist(cen.M,h,1-Math.exp(-6.422*dt));
 else cen.M=h;
 cen.foraDoRitmo=livre||abs(cen.M-h)>.0001;
 cen.mar.position.y=cen.M;
 const sinal=livre?'verde':pressao?'vermelho':t>=5?'amarelo':'verde';
 cen.sinais.mare={M:cen.M,t,pressao,sinal};
 for(const v of cen.vigias)v.atualizar(sinal,cen.vento-v.t,(sinal==='verde'?.063:.251)*sin(4.161*t));
}
function lume(F,r,frio=false){
 F.em(0,0,0,0,0,0,r);
 F.cor(ferro,.39).lofa([[-1.641,.528],[-1.372,1.09],[-.913,.857]],6);
 F.cor(frio?'80fff2':'ffd276',0,1.477).lofa([[-.947,.832],[.828,.94]],6);
 for(let j=0;j<3;j++){
   const t=j*TAU/3+PI/6;
   pau(F,breu,[.814*sin(t),-.985,.814*cos(t)],[.953*sin(t),.895,.953*cos(t)],.105,4);
 }
 F.cor(ferro,.39).lofa([[.81,1.154],[1.039,1.138],[1.441,.412]],6);
 F.cor(ouro,.427).lofa([[1.409,.412],[1.87,.19]],6);F.sai();
}
function porFio(F,x,X,h,z,d,n){
 for(let i=0;i<n;i++){
   const l=(i+.5)/n,t=mist(x,X,l),w=(X-x)/n*.344,q=h-4*d*l*(1-l);
   F.em(t,q,z,0,0,atan2(4*d*(2*l-1),X-x));
   F.cor([coral,linho,verde,ouro][i%4]).chapa([[-w,.013],[w,.013],[w*.213,-w*1.91]],.034);
   F.sai();
 }
}
function palma(F,k,alta=false){
 const h=alta?4.28+1.56*sin(k*1.789)**2:3.214+1.321*sin(k*1.228)**2,x=alta?.933:.219;
 if(!alta){
    F.cor('756554').lofa([[-.17,.432],[.086,.5],[.279,.481]],9);
    F.cor(areia).lofa([[.252,.459],[.479,.409],[.523,.472],[.597,.492]],9);
 }
 F.cor('805233').lofa([[.16,.253],[h*.444,.191,.178,x*.593],[h,.146,.13,x]],7);
 for(let i=0;i<7;i++){
   const y=.549+i*(h-.564)/7,t=y/h;
   F.cor(i%2?'a97041':'ab794d').lofa([[y,.248-.083*t,.241-.075*t,x*t],[y+.102,.21-.084*t,.226-.083*t,x*t]],6);
 }
 F.em(x,h,0);
 const n=alta?10:9;
 for(let i=0;i<n;i++){
   const t=TAU*i/n,l=(alta?2.838:2.089)*(.863+.142*sin(i*7.41+k)),v=i%3;
   F.em(0,0,0,0,t);
   const pt=(u,e)=>[l*e*u*(1-u)*.634,l*(u*(.468+.288*v)-1.05*u*u)-.09*abs(e),u*l];
   F.o=.236;
   for(let j=0;j<5;j++){
      const a=j/5,b=a+.2;
      for(const z of D){
        const P=[pt(a,0),pt(b,0),pt(b,z),pt(a,z)];
        F.cor(['317348','4a943e','88ad41','398557'][(i+j%2)%4]).quad(...(z>0?P:P.reverse()));
        F.cor('235f44').quad(...P.reverse());
      }
   }
   F.o=0;F.sai();
 }
 for(const v of D)F.em(.146*v,-.122,.063).cor('92703e').bola(.142,.197,.141,5,3).sai();
 F.sai();
}
function fardo(F,x,y,z,w=.98,k=0){
 F.em(x,y,z,0,.071*sin(k),0,w);
 bloco(F,k%2?'ae693f':'ba8753',0,.398,0,.99,.796,.743);
 for(const v of D){
   bloco(F,cedro,0,.39,.361*v,.998,.129,.066);
   bloco(F,ferro,.298*v,.39,0,.072,.823,.789);
 }
 bloco(F,k%2?telha:verde,0,.399,.401,.232,.243,.046);
 F.em(0,.399,.436,PI*.5).cor(ouro,.384).lofa([[-.024,.086],[.026,.077]],6);F.sai().sai();
}
function barrica(F,x,y,z,k=1){
 F.em(x,y,z,0,0,0,k);
 F.cor(pauClaro).lofa([[0,.319],[.45,.393],[.849,.331]],9);
 for(const v of D){
   const h=.42+v*.291;
   F.cor(ferro,.422).lofa([[h-.044,.366],[h+.044,.371]],9);
 }
 F.sai();
}
function concha(F,t,x,y,z,r){
 F.em(x,y,z,0,0,t,r);F.cor(ouro,.334,.237).chapa([[-.136,-.655],[.143,-.655],[.696,.143],[.527,.581],[.016,.822],[-.512,.596],[-.716,.163]],.154);
 for(let j=-1;j<=1;j++)pau(F,cobre,[j*.033,-.524,.093],[j*.394,.538,.094],.047,4);
 F.sai();
}
function bacia(F,r){
 F.cor('897265').lofa([[-.073,.959*r],[.27,r],[.485,.91*r]],18);
 F.cor(cal).lofa([[.451,.923*r],[.569,.976*r],[.682,.943*r],[.674,.829*r],[.533,.81*r]],18,{t0:0,t1:0});
 F.cor('4bc5c0',.328,.216).lofa([[.384,.832*r],[.608,.837*r]],18);
 F.cor('927961').lofa([[.501,.724],[.839,.636],[.914,.497],[1.634,.311],[1.752,.47]],9);
 F.cor(verde,.374).lofa([[1.666,.412],[1.891,.949],[2.014,1.083],[2.08,.96],[1.914,.72]],12,{t1:0});
 F.cor('77eddf',.173,.301).lofa([[1.902,.81],[2.031,.978]],12);
 for(let j=0;j<4;j++){
   F.em(0,0,0,0,PI*j/2);
   F.cor('9ef8eb',.248,.384).curva([[0,1.981,.591],[0,2.206,.983],[0,2.071,1.395],[0,1.709,1.631],[0,.583,1.821]],.054,5);
   aro(F,'acf8eb',0,.627,1.819,.213,.018,9,.274);F.sai();
 }
}
function objeto(F,p,j,a){
 const r=p.t==='arvore'?.5:p.r;
 if(p.t==='arvore'){palma(F,j);return;}
 if(p.t==='lago'){bacia(F,r);return;}
 if(p.luz){
   const h=p.luzY,u=min(.337,r*.629);
   F.cor(ferro,.23).lofa([[-.112,r*.923],[.106,r],[.292,r*.741],[.385,.223*r],[h-u*.92,.207*r]],8);
   F.cor(ouro,.384).lofa([[.283,.71*r],[.384,.478*r]],8);
   F.em(0,h,0);lume(F,u,a===2&&j%3===1);F.sai();
   return;
 }
 F.cor(a===2?'633b33':'857264').lofa([[-.151,.969*r],[.168,r],[.239,.924*r]],8);
 if(a===2||p.t==='coluna'){
   const h=a===2?.911:1.796;
   F.cor(a===2?ferro:cedro).lofa([[.146,r*.591],[h,r*.492],[h+.127,r*.767]],7);
   for(let i=0;i<3;i++)aro(F,'d9af70',0,h-.138-i*.116,0,.493*r+i*.011,.067,9);
   return;
 }
 if(a===1){
   const h=p.t==='biombo'?1.61:1.168;
   for(const v of D)bloco(F,cedro,v*.668*r,h*.494,0,.184,h,.176);
   bloco(F,pauClaro,0,h-.091,0,1.788*r,.127,.162);
   if(h>1.391){
     bloco(F,j%2?verde:telha,0,h-.619,0,1.183*r,.945,.063);
     concha(F,.031,0,h-.618,.046,.402);
   }else{
     for(let k=0;k<4;k++){
       const x=(k-1.5)*.264*r;
       pau(F,linho,[x,1.09,.089],[x,.571,.113],.023);
       F.em(x,.571,.113).cor(k%2?aguas:marfim).bola(.106,.139,.092,6,3).sai();
     }
   }
   return;
 }
 if(j%3===0){F.em(0,.223,0,0,0,0,r*1.162);barrica(F,0,0,0);F.sai();}
 else {
   F.cor('9a7853').lofa([[.138,.813*r],[.513,.584*r],[.623,.367*r]],7);
   F.cor(verde).lofa([[.523,.414*r],[.816,.746*r],[.921,.693*r]],8);
   for(let k=0;k<8;k++){
     const t=k*2.513;
     F.em(.37*r*sin(t),.888,.37*r*cos(t),0,t);
     F.cor(k%2?'619743':'417260').chapa([[-.177,0],[0,.371],[.159,.056],[0,-.09]],.163);
     F.em(0,.217,.024).cor(k%2?coral:ouro).bola(.112,.107,.082,5,3).sai().sai();
   }
 }
}
function grupo(cen,F,nome){
 const g=new T.Group();g.name=nome;g.applyMatrix4(F.M);cen.g.add(g);return g;
}
function movel(cen,pai,f,nome){
 const m=new T.Mesh(f.geo(),cen.mat);m.name=nome;m.castShadow=m.receiveShadow=true;pai.add(m);return m;
}
function habitante(F,k,j=0,abre=false){
 const capitao=k==='romao',pratico=k==='pratico',agua=k==='sereia',pirata=k==='pirata';
 const pele=capitao?'c78355':agua?'69bdae':pratico?'89442c':['cd9168','d29b64','e3b782','95502e'][j%4];
 const cabelo=capitao?'503230':agua?'1b4262':j%2?'653124':'302631';
 const casaco=capitao?'165470':pirata?'813233':agua?'276570':[verde,'345369','725538','c28a51'][j%4];
 const fita=capitao?coral:pirata?ouro:pratico?telha:verde;
 for(const v of D){
   const z=v*(j%2?.082:.048);
   if(!agua){
     bloco(F,'493333',v*.128,.077,z,.196,.154,.316);
     F.cor('424659').lofa([[.117,.102,.104,v*.127,z-.026],[.462,.133,.127,v*.117,z-.04],[.794,.137,.155,v*.116,0]],6);
     F.cor(cedro).lofa([[.116,.114,.116,v*.127,z-.031],[.331,.124,.148,v*.114,z-.021]],6);
   }
 }
 F.cor(casaco,0,capitao?.214:0).lofa([[capitao?.475:.688,.337,.236,0,-.035],[.872,.234,.169],[1.213,.283,.192],[1.341,.307,.184],[1.41,.172,.128]],8,{e:2.723});
 F.cor(fita).lofa([[.831,.284,.214],[.984,.267,.208]],8,{e:2.749});
 bloco(F,ouro,0,.925,.212,.137,.091,.038);
 for(const v of D)pau(F,v===1?ouro:linho,[v*.143,1.361,.1],[-v*.088,1.016,.179],.035);
 F.cor(pele,0,capitao?.493:0).lofa([[1.31,.104],[1.514,.116]],6);
 F.em(capitao&&abre?-.064:0,1.59,capitao&&abre?-.054:.038,capitao?.131:.076,capitao&&abre?.176:.094*sin(j));
 F.cor(pele,0,capitao?.493:0).lofa([[-.181,.14,.124],[-.101,.191,.179],[.116,.207,.207],[.231,.153,.128]],8,{e:3});
 F.cor(cabelo).lofa([[-.137,.176,.149,0,-.087],[.036,.218,.219,0,-.036],[.166,.211,.202],[.246,.128,.128]],8);
 for(const v of D){
   bloco(F,'272531',v*.079,-.034,.185,.048,.04,.029);
   F.em(v*.083,.012,.19,0,0,v*.246);bloco(F,cabelo,0,0,0,.085,.024,.025);F.sai();
   if(agua){
     F.em(v*.19,0,-.007);
     F.cor('2cc7aa').chapa([[0,-.081],[v*.229,.163],[v*.143,-.037],[0,-.126]],.095);F.sai();
   }else if(pirata||capitao)F.em(v*.21,-.076,.011).cor(ouro,.337,.125).bola(.028,.061,.03,5,3).sai();
 }
 if(capitao||k==='anao'){
   F.cor(cabelo).lofa([[-(capitao?.261:.447),.089,.101,0,.074],[-.141,.167,.129,0,.062],[-.101,.171,.129,0,.063]],7);
   for(const v of D)pau(F,'634232',[0,-.085,.197],[v*.123,-.132,.169],.029);
 }
 F.cor(fita).lofa([[.064,.219,.223],[.141,.226,.241]],8);
 if(capitao){
   F.cor(breu).lofa([[.112,.351,.269],[.167,.413,.326],[.199,.281,.263],[.327,.219,.181]],9);
   F.cor(ouro,.218).lofa([[.147,.401,.319],[.182,.412,.333]],9);
   F.cor(breu).chapa([[-.362,.156],[.362,.156],[.135,.359],[0,.424],[-.135,.359]],.481);
   concha(F,0,0,.287,.257,.118);
   F.cor(coral).curva([[.211,.154,0],[.343,.348,-.113],[.402,.518,-.31],[.514,.556,-.441]],[.027,.074,.051,.005],5,{ach:.51});
 }else if(k==='escrivao'||pratico){
   F.cor(k==='escrivao'?cabelo:linho).lofa([[.132,.263],[.195,.248],[.262,.158]],8);
   if(pratico)F.em(0,.278,-.098).cor(cabelo).bola(.118,.124,.112,6,3).sai();
 }else if(pirata){
   for(let i=0;i<3;i++)pau(F,fita,[0,.107,-.162],[.367-.12*i,.043-.055*i,-.362],.037);
 }
 F.sai();
 for(const v of D){
   if(capitao){
     bloco(F,ouro,v*.307,1.334,0,.192,.068,.348);
     for(let i=0;i<4;i++)pau(F,ouro,[v*.386,1.335,-.132+i*.085],[v*.412,1.204,-.132+i*.085],.023);
   }
   if(abre&&v===1)continue;
   const om=[v*.254,1.277,.018],cot=[v*.366,1.051,.069],mao=[v*.321,.921,.213];
   if(capitao&&v===1)mao.splice(0,3,.202,1.162,.536);
   if(k==='escrivao')mao.splice(0,3,.243*v,1.076,.439);
   if(k==='arpoeiro')mao.splice(0,3,.337*v,1.116+v*.224,.437);
   if(agua||pratico)mao.splice(0,3,v*.443,1.218+v*.247,.429);
   F.cor(casaco,0,capitao?.214:0).curva([om,cot,mao],[.123,.116,.076],6);
   F.em(...mao).cor(pele).bola(.082,.088,.105,6,3).sai();
 }
 if(k==='arpoeiro'){
   const a=[-.879,.526,.437],b=[.973,1.763,.437];
   pau(F,cedro,a,b,.043);
   F.em(...b,0,0,-.982);F.cor('99ced2',.653).chapa([[-.105,0],[0,.432],[.103,0],[0,.044]],.062);F.sai();
 }
 if(pirata){
   F.em(.196,.807,.207).cor('54302d').bola(.149,.176,.111,6,4).sai();
   concha(F,.063,.197,.828,.318,.108);
 }
 return {pele,casaco};
}
function gente(cen,F,x,y,z,t,k,j=0,e=1){
 const a=F.p.length;
 F.em(x,y,z,0,t,0,e);habitante(F,k,j);
 const m=new T.Vector3().setFromMatrixPosition(F.M);
 F.sai();
 cen.sinais.pessoas.push({k,x:m.x,y:m.y,z:m.z,pontos:(F.p.length-a)/3});
}
function balcao(cen,F,p){
 const u=p.romao,v=p.escrivao,w=p.bandeja;
 if(!u||!v||!w)return;
 // Ranhuras de bronze na descida lateral usada para os carros de carga.
 const degrau=(x,s)=>[x,.48*(1-s)+.005,3.603+1.642*s];
 for(let i=0;i<5;i++){
   const t=.118+.187*i;
   F.cor('906742',.244).quad(degrau(5.907,t),degrau(5.907,t+.031),degrau(8.269,t+.031),degrau(8.269,t));
 }
 for(const x of [6.142,8.031])pau(F,'b58b56',degrau(x,.012),degrau(x,.989),.021,5);
 gente(cen,F,u.x-.411,u.y,u.z,atan2(w.x-u.x,w.z-u.z)-.657,'romao');
 gente(cen,F,v.x,v.y,v.z,.011,'escrivao',2);
 const d=[v.x-.236,v.y+1.076,v.z+.439];
 pau(F,'594137',d,[-.424,1.51,2.043],.023);
 // A vareta de aferição e o cordel acompanham a régua do escrivão.
 for(const X of [-4.677,-7.021]){
   bloco(F,cedro,X,1.047,3.184,.115,1.202,.115);
   bloco(F,ouro,X,1.587,3.184,.146,.129,.146);
 }
 cabo(F,[-4.677,1.58,3.184],[-7.021,1.58,3.184],.121,.031,linho);
 gente(cen,F,-5.47,.48,3.678,PI,'anao',3,.821);
}
function janela(F,x,y,z,h=1.44,clara=true){
 F.em(x,y,z,0,0,0,h);
 for(const [w,z,c] of [[.376,.018,areia],[.311,.041,breu],[.272,.067,clara?'f9cc78':'6594a0']]){
   F.em(0,0,z).cor(c,0,z>.065&&clara?.537:0).chapa([[-w,-.468],[w,-.468],[w,.253],[.713*w,.429],[0,.51],[-.713*w,.429],[-w,.253]],.043);F.sai();
 }
 bloco(F,breu,0,.006,.096,.048,.928,.032);
 bloco(F,breu,0,.069,.099,.569,.048,.031);
 bloco(F,cal,0,-.478,.051,.821,.081,.236);F.sai();
}
function telhado(F,w,d,h,y,c,j=4){
 const an=(r,h)=>[[-w/2+r,h,d/2-r],[w/2-r,h,d/2-r],[w/2-r,h,-d/2+r],[-w/2+r,h,-d/2+r]];
 F.em(0,y,0);const s=min(w,d)*.479;
 for(let i=0;i<j;i++){
   const b=i/j,f=(i+1)/j;
   F.cor(c).pele([an(b*s,h*b-.09),an(b*s-.036,h*b+.033),an(f*s,h*f)],{t0:i?0:1,t1:i===j-1?1:0});
 }
 bloco(F,c,0,h+.033,0,w-s*2+.179,.18,d-s*2+.164);F.sai();
}
function casa(F,w,d,j=0,piso=1,frente=true,velha=false){
 const h=2.962*piso,parede=velha?j%2?'895a3b':'b68255':[cal,'e9c594','ceb892','d7bd95'][j%4];
 const alto=velha?cedro:cal,guia=velha?pauClaro:areia;
 bloco(F,parede,0,h*.5-.021,0,w,h+.028,d);
 bloco(F,guia,0,.204,0,w+.062,.394,d+.075);
 bloco(F,cedro,0,h-.081,0,w+.414,.264,d+.443);
 for(let i=1;i<piso;i++)bloco(F,guia,0,2.963*i,0,w+.159,.216,d+.16);
 const cor=velha?'763431':['99412f','9b4833','af5336','955438'][j%4];
 if(velha)empena(F,w,d,h,1.85,cor,parede,cedro,.473);
 else telhado(F,w+.899,d+.824,min(1.87,w*.22),h+.039,cor,frente?5:2);
 const n=w>7.7?5:3;
 for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*(w-.639)/n;
   for(let k=0;k<piso;k++){
     if(!k&&i===(n-1)/2){
       bloco(F,cedro,x,1.154,d*.5+.063,1.48,2.368,.187);
       bloco(F,breu,x,1.071,d*.5+.171,1.291,2.158,.079);
       for(const v of D)bloco(F,pauClaro,x+.308*v,1.042,d*.5+.216,.591,2.132,.031);
       for(const v of D)bloco(F,ferro,x,1.021+v*.663,d*.5+.241,1.382,.123,.078);
       bloco(F,ouro,x+.176,.986,d*.5+.281,.094,.17,.092);
     }else if(frente)janela(F,x,1.614+2.963*k,d*.5+.011,1.457,(j+i+k)%3!==1);
     else bloco(F,(i+j)%3?'77abaf':linho,x,1.732+2.963*k,d*.5,.792,1.29,.122,.253);
   }
 }
 for(const v of D){
   bloco(F,velha?cedro:guia,v*(w*.5-.133),h*.5,0,.347,h-.28,d+.139);
   if(frente){
     F.em(v*w*.5,0,0,0,v*PI*.5);
     for(let i=0;i<piso;i++)for(const q of D)janela(F,q*d*.212,1.543+2.963*i,.009,1.314,false);
     F.sai();
   }
 }
 if(!frente)return;
 const r=w*.473,k=round(w)+1,corT=[telha,verde,'da8636','386c79'][j%4];
 for(let i=0;i<k;i++){
   const x=mist(-r,r,(i+.5)/k),c=i%2?linho:corT;
   F.em(x,2.665,d*.5+.828,.272);
   bloco(F,c,0,0,0,r*2/k,.122,1.819);F.sai();
   bloco(F,c,x,2.281,d*.5+1.696,r*2/k,.311,.086);
 }
 for(const v of D)bloco(F,cedro,v*(r-.128),1.167,d*.5+1.646,.108,2.362,.136);
}
function pregao(cen,F,p){
 const k=p.k,r=k==='arpoes',m=k==='pregao',j=r?3:m?2:k==='cartorio'?1:0;
 for(const v of D){
   F.em(v*p.w*.234,0,-1.763);casa(F,p.w*.419,4.459,j+(v===1?1:0),m||r?2:v>0?2:1);F.sai();
 }
 const h=p.d*.5;
 if(m){
   fardo(F,-2.954,0,h-2.187,1.415,1);fardo(F,-1.482,0,h-2.271,1.415);
   fardo(F,-2.218,1.145509,h-2.243,.844,1);
   barrica(F,.29,0,h-1.833,1.146);
   gente(cen,F,.97,0,h-2.054,-1.376,'pirata',3);
   gente(cen,F,-.484,0,h-1.424,2.438,'pirata',1);
   gente(cen,F,-4.264,0,h-1.991,1.348,'tsunari',2);
   gaivota(cen,F,-3.446,1.12634,h-2.342,-1);gaivota(cen,F,-.993,1.12634,h-2.39,1);
   F.em(-1.47,0,h-.986);lampiaoDoRato(cen,F);F.sai();
 }else if(r){
   for(const v of D){
     gente(cen,F,1.223*v,0,h-1.96,.217,'arpoeiro',v+2);
     for(let i=0;i<4;i++){
       const x=v*(4.219+i*.309);
       pau(F,'824735',[x,0,2.084],[x,2.551,2.342],.05);
       F.em(x,2.5,2.342).cor('a1b5bd',.4).lofa([[0,.121],[.384,.016]],5);F.sai();
     }
     bloco(F,cedro,v*4.682,.486,2.169,1.682,.967,.335);
   }
 }else {
   for(let i=0;i<3;i++)fardo(F,1.928+1.31*i,0,3.12,1.184,i);
   gente(cen,F,-.357,0,2.637,.638,'tsunari',2);
   barrica(F,-2.26,0,2.346);barrica(F,-1.933,0,3.223);
   barrica(F,-2.914,0,3.041);
 }
}
function palacio(F,p){
 const r=11.31;
 bloco(F,areia,0,3.628,0,22.8,7.31,13.65);
 bloco(F,cal,0,7.616,0,18.524,10.76,11.146);
 for(const v of D){
   bloco(F,verde,0,v>0?7.31:12.536,0,v>0?21.48:19.141,.69,13.256);
   for(const x of [-7,-5,-3,-1,1,3,5,7])janela(F,x,v>0?10.106:4.261,v>0?5.579:6.842,2.236);
 }
 telhado(F,21.17,14.592,3.687,12.793,verde,6);
 for(const x of [-r,0,r])for(const v of (x?D:[1])){
   const y=x?13.56:17.924;
   F.em(x,0,v*(x?6.538:0));
   F.cor(cal).lofa([[-.431,2.311],[y,2.083]],8);
   for(let j=0;j<8;j++){
      F.em(0,0,0,0,TAU*j/8);
      janela(F,0,y-1.974,1.977,1.763);
      F.sai();
   }
   F.cor(verde).lofa([[y-.112,2.858],[y+.571,2.637],[y+3.192,1.071],[y+5.22,.202]],8);
   F.cor(ouro,.238).lofa([[y+5.13,.241],[y+6.181,.014]],7);
   F.sai();
 }
 for(let i=0;i<16;i++)bloco(F,'a99677',0,.094*(i+1),11.763-i*.291,6.21,.188*(i+1),.291);
 bloco(F,breu,0,2.991,6.913,3.38,3.215,.326);
 for(let j=0;j<6;j++)bloco(F,'87422e',(j-2.5)*.49,2.944,7.096,.477,2.884,.173);
 bloco(F,verde,0,5.921,7.133,3.597,2.961,.456);
 for(const v of D)for(let i=0;i<3;i++)pau(F,coral,[0,5.12,7.393],[v*(.638+i*.353),6.96-i*.461,7.467],.125);
 for(let i=-4;i<=4;i++){
   const z=p.d*.5,x=i*3.363;
   const h=11.188;
   bloco(F,'786f64',x,-h*.522,z-.009,.642,h+.453,.932);
   for(let j=0;j<7;j++){
     bloco(F,j%2?areia:'987862',x,-.624-j*1.417,z+.384,.786,.223,.356);
   }
   if(i===4)continue;
   F.em(x+1.684,-3.11,z+.028);
   F.cor('443c42').chapa([[-1.299,-6.33],[1.299,-6.33],[1.299,.219],[.914,1.327],[0,1.634],[-.914,1.327],[-1.299,.219]],.087);
   for(let j=0;j<7;j++){
     const t=(j+.5)*PI/7;
     F.em(1.281*cos(t),1.447*sin(t)+.192,.132,0,0,t);
     bloco(F,j%2?'9c7960':'b79e78',0,0,0,.431,.626,.352);
     F.sai();
   }
   F.sai();
 }
 for(const v of D){
   for(let i=0;i<3;i++){
     F.em(v*(6.861+2.618*i),.002,p.d*.5-.918,0,.534*v);palma(F,i,true);F.sai();
   }
   for(let j=0;j<9;j++)bloco(F,'c4a984',v*(1.236+j*1.68),.353,p.d*.5-.261,.886,.782,.45);
 }
}
function guindaste(cen,F,p){
 const x=0;
 F.cor(ferro).lofa([[-.122,1.078],[.471,1.074],[.83,.721]],10);
 bloco(F,cedro,0,3.616,0,.547,6.598,.643);
 pau(F,pauClaro,[-.661,4.56,.112],[3.084,6.434,2.9],.216);
 pau(F,cedro,[.048,2.53,.162],[1.964,5.842,2.167],.174);
 const A=[0,6.899,.122],B=[2.841,6.301,2.723];
 cabo(F,A,B,.182,.053,linho);pau(F,linho,B,[2.841,1.672,2.723],.041);
 F.em(2.841,1.65,2.723).cor(ferro).bola(.153,.187,.171,6,3).sai();
 for(const v of D)pau(F,linho,[2.841,1.65,2.723],[2.841+v*.543,.947,2.723],.044);
 fardo(F,2.841,0,2.723,1.217);
 F.em(0,1.369,.444,PI/2);
 aro(F,pauClaro,0,0,0,.651,.102,12);
 for(let i=0;i<6;i++)pau(F,ouro,[0,0,0],[.664*cos(i*PI/3),0,.664*sin(i*PI/3)],.049);
 F.sai();
 gente(cen,F,-.54,0,1.034,2.317,'anao',2,.863);
 gente(cen,F,1.701,0,3.194,1.771,'pratico',3);
}
function poste(F,x,y,z,h){
 bloco(F,cedro,x,y+h*.5,z,.143,h,.141);
 bloco(F,ouro,x,y+h-.053,z,.176,.171,.171);
}
function lampiaoDoRato(cen,F){
 poste(F,.231,0,0,1.481);
 F.em(.231,1.791,0);lume(F,.233);F.sai();
 const g=grupo(cen,F,'Rato-de-Porão'),f=new Forma(2345);
 f.em(0,.126,0).cor('574440').bola(.172,.107,.095,6,3).sai();
 f.em(.142,.121,0).cor('694e40').bola(.104,.087,.081,5,3).sai();
 for(const v of D)f.em(.123,.172,.05*v).cor('a97b6a').bola(.036,.067,.03,5,3).sai();
 f.cor('896161').curva([[-.132,.092,0],[-.241,.052,.036],[-.352,.032,-.019]],.012,4);
 for(const x of D)for(const v of D)bloco(f,'4f3831',x*.103,.039,v*.054,.068,.078,.033);
 const m=movel(cen,g,f,'Rato sob os fardos');
 cen.movimentos.push(t=>{
   const u=t%6.79,ab=suave(1.383,1.717,u),volta=suave(4.6,5.504,u);
   m.position.set(-1.153+.843*(1-ab)*suave(.169,1.36,u)-1.342*(ab-volta),0,-.117);
   m.rotation.y=PI*(suave(1.068,1.398,u)-suave(4.169,4.603,u));
 });
}
function gaivota(cen,F,x,y,z,v){
 F.em(x,y,z,0,.73*v);
 const g=grupo(cen,F,'Gaivota-de-Salvado');F.sai();
 const A=new Forma(117);
 A.em(0,.292,0).cor('f8edcc').bola(.138,.18,.346,7,4).sai();
 A.em(0,.434,.209).cor(marfim).bola(.127,.139,.116,7,4).sai();
 for(const i of D){
   A.em(i*.066,.449,.313).cor(breu).bola(.019,.021,.022,5,3).sai();
   pau(A,ouro,[i*.079,.233,.082],[i*.082,.013,.069],.014);
   bloco(A,ouro,i*.082,.016,.121,.061,.028,.123);
 }
 A.em(0,.415,.316,PI/2).cor(ouro).lofa([[-.023,.05],[.176,.007]],5);A.sai();
 movel(cen,g,A,'Gaivota');
 const asas=[];
 for(const i of D){
   const a=new Forma(432);
   a.em(0,0,0,-PI*.5);
   a.cor('a2afbc').chapa([[0,-.168],[i*.341,-.13],[i*.456,-.193],[i*.68,.163],[i*.379,.099],[0,.232]],.048);
   a.cor(breu).chapa([[i*.429,-.129],[i*.845,.294],[i*.68,.153],[i*.52,.097]],.042);
   a.sai();
   const o=movel(cen,g,a,'Asa');o.position.set(i*.051,.339,.03);asas.push(o);
 }
 const pos=g.position.clone(),rumo=new T.Quaternion().setFromRotationMatrix(F.M);
 cen.movimentos.push(t=>{
    const u=(t+(v+1)*.353)%11.187,q=lim((u-1.66)/8.109,0,1),h=sin(PI*q);
    g.position.copy(pos);g.position.y+=h*5.816;
    const r=h*(2.84+v*.392);g.position.add(vetor(v*r*(.801+.566*cos(TAU*q)),0,r*(1.24+.448*sin(TAU*q))).applyQuaternion(rumo));
    for(let i=0;i<2;i++)asas[i].rotation.z=D[i]*(.046+suave(0,.201,h)*.627*sin(t*12.73));
 });
}
function placa(F,w,d,x,y,z,c,h=.48){bloco(F,c,x,y-h*.5,z,w,h,d);}
function pilares(F,w,d,h){
 for(const i of D)for(const v of D){
   const x=(w*.5-.448)*i,z=v*(d*.5-.48);
   bloco(F,cedro,x,-h*.5-.153,z,.411,h,.411);
   bloco(F,ferro,x,-.724,z,.438,.272,.438);
   pau(F,pauClaro,[x,-min(2.436,h*.91),z],[x-i*min(w*.41,2.376),-.418,z],.17,5);
 }
}
function ponteDeServico(cen,F,p){
 const c=cen.P.corr[p.i],H=p.d*.5,w=p.rampa,d=H+p.recuo-.074;
 const y=x=>cota(c,p.u+p.v*x)-p.y;
 const topo=[[w,0,H],[-w,0,H],[-w,y(-w),d],[w,y(w),d]],base=topo.map(([x,y,z])=>[x,y-.253,z]);
 F.cor(cen.P.andar?pauClaro:areia).quad(...topo);
 F.cor(cedro).quad(...base.slice().reverse());
 for(const v of D){
   const x=v*w;
   const s=[[x,0,H],[x,y(x),d],[x,y(x)-.253,d],[x,-.253,H]];
   F.cor(cedro).quad(...(v<0?s.reverse():s));
   if(d-H<2.48)continue;
   const n=ceil((d-H)/3.41);
   let antes;
   for(let j=0;j<=n;j++){
     const q=(.071+(j/n)*.858),z=mist(H,d,q),h=y(x)*q;
     bloco(F,cedro,x,h+.237,z,.162,.981,.162);
     if(j)cabo(F,antes,[x,h+.652,z],.119,.035,linho);
     antes=[x,h+.652,z];
   }
 }
}
function barreira(F,w,h,cidade,arco=false){
 if(w<.122)return;
 if(cidade){
   const n=max(1,round(w/3.35));
   bloco(F,'9b8067',0,-.116,.273,w,.527,.538);
   bloco(F,cal,0,h-.069,.292,w,.171,.486);
   for(let i=0;i<n;i++){
     const x=mist(-w*.5,w*.5,(i+.5)/n),l=w/n;
     bloco(F,areia,x,.252,.285,min(l*.764,.428),h*.846,.389);
     if(l<1.421)continue;
     for(const v of D){
       const r=x+v*l*.272;
       F.em(r,.106,.29).cor(cal).lofa([[0,.124],[h*.236,.172],[h*.44,.078],[h*.7,.128]],5);F.sai();
     }
   }
 }else{
   const n=max(1,round(w/4.072));
   bloco(F,cedro,0,-.192,.202,w,.545,.392);
   if(w<.887)return;
   for(let i=0;i<=n;i++){
     const x=mist(-w*.5+.176,w*.5-.176,i/n);
     bloco(F,cedro,x,h*.5-.263,.2,.266,h+.459,.262);
     bloco(F,arco?ferro:ouro,x,h-.127,.2,.286,.081,.283);
     if(i)cabo(F,[x-(w-.352)/n,h-.153,.2],[x,h-.153,.2],min(.16,w*.092),.039,linho);
   }
 }
}
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const P=cen.P,a=P.andar,t=yaw(c),lotes=cen.lotes.filter(p=>p.i===i),cidade=!a&&i!==5;
 for(const v of D){
   const inicio=lado(P.salas[c.a],v*w,1),final=lado(P.salas[c.b],v*w,-1);
   const cortes=[inicio,lim(c.sa+1.2,inicio,final),lim(c.sb-1.2,inicio,final),final];
   for(let j=1;j<cortes.length;j++){
     const u=cortes[j-1],q=cortes[j],x=v*w,h=cidade?-10:-.437;
     const face=[pt(x,u,h),pt(x,q,h),pt(x,q),pt(x,u)];
     F.cor(cidade?'8f7463':'623432').quad(...(v>0?face.reverse():face));
     pau(F,cidade?cal:ouro,pt(x,u,-.143),pt(x,q,-.143),.092);
   }
   const acessos=a===1&&i===5?lotes.concat(P.bacia.cobranca):lotes;
   // Quando a cobrança cai na quina, sobram dois pés de madeira
   // independentes para a luminária e a amarra.
   const vazios=acessos.filter(p=>p.v===v&&p.rampa).map(p=>[
     max(ini+.822,p.u-p.rampa-.193),min(fim-.822,p.u+p.rampa+.193)
   ]);
   const intervalos=[];
   let l=ini;
   for(const [e,h] of vazios.sort((a,b)=>a[0]-b[0])){
     if(e>l)intervalos.push([l,e]);l=max(l,h);
   }
   if(l<fim)intervalos.push([l,fim]);
   for(const [u,q] of intervalos){
     if(q-u<.579)continue;
     const n=max(1,round((q-u)/(cidade?3.084:4.32))),x=(w+.102)*v;
     let ultimo;
     for(let j=0;j<=n;j++){
       const d=mist(u+.156,q-.156,j/n),h=cidade?.674:i===5?.612:.855;
       const acesa=(j===0&&u===ini||j===n&&q===fim);
       F.em(...pt(x,d),0,t);
       const pe=cidade?-1.046:cen.nivel-cota(c,d)-3.2;
       bloco(F,cidade?areia:cedro,0,(h+pe)*.5,0,.289,h-pe,.278);
       bloco(F,cidade?cal:breu,0,h-.122,0,.324,.112,.313);
       bloco(F,cidade?cal:pauClaro,0,h,0,.356,.119,.34);
       if(acesa){F.em(0,h+.372,0);lume(F,.219);F.sai();}
       F.sai();
       if(j){
         const A=pt(x,ultimo,h-.156),B=pt(x,d,h-.156);
         if(cidade){
           pau(F,cal,A,B,.091,6);
           for(let k=1;k<=4;k++){
             const s=mist(ultimo,d,k/5);
             pau(F,'b29376',pt(x,s,-.29),pt(x,s,.508),.065,5);
           }
         }else{
           cabo(F,A,B,.187,.045,linho);
           pau(F,'623935',pt(x,ultimo,-1.78),pt(x,d,-.49),.126);
         }
       }
       ultimo=d;
     }
   }
   // Os estrados dos trabalhadores ficam fora da rua. A amarra cruza
   // cada rampa de serviço entre os dois cabeços do parapeito.
   const x=(w+.102)*v,h=cidade?.674:i===5?.612:.855;
   for(const [e,r] of vazios){
     const a=e-.156,b=r+.156;
     for(const d of [a,b]){
       F.em(...pt(x,d,h),0,t);
       bloco(F,cidade?ferro:cedro,0,.166,0,.226,.272,.227);
       bloco(F,cidade?cobre:ouro,0,.307,0,.302,.092,.289);
       F.sai();
     }
     cabo(F,pt(x,a,h+.19),pt(x,b,h+.19),min(.176,(b-a)*.041),.064,cidade?telha:linho);
   }
 }
 for(const p of lotes)instalar(cen,F,p);
}
function lateral(cen,s,F,b){
 const a=cen.P.andar,m=cen.nivel-s.y,pts=s.f.pts;
 const conves=a===2&&s.tipo==='arena';
 for(const [j,[x,z]] of pts.entries()){
   const [u,v]=pts[(j+1)%pts.length],y=s.y;
   const P=(x,z,q,r=1)=>[s.cx+(x-s.cx)*r,y+q,s.cz+(z-s.cz)*r];
   // Perfil naval. A cinta abraça a borda real do polígono.
   const perfil=conves?[[0,1],[-.463,1],[-.574,.992],[-1.614,.989],[-1.832,.982],[-3.23,.959],[m-.52,.827],[m-5,.371]]:[[0,1],[-.397,1],[-.603,.994],[m-4,.942]];
   const cores=conves?[cedro,ouro,'274957',ouro,'8f4126','5c302d',breu]:a===2?[cedro,ouro,'483332']:a?['aca184','877369','525d64']:['a38b76','e1bf85','685357'];
   for(let k=1;k<perfil.length;k++){
     const [q,r]=perfil[k-1],[h,l]=perfil[k];
     const f=[P(x,z,q,r),P(u,v,q,r),P(u,v,h,l),P(x,z,h,l)];
     F.cor(cores[k-1]).quad(...((v-z)*(x-s.cx)-(u-x)*(z-s.cz)>0?f:f.reverse()));
   }
 }
 for(const e of b.pain){
   F.em(e.x,s.y,e.z,0,e.t);
   const h=conves&&cos(e.t-cen.P.bacia.escolta.t)<-.41?.386:.802;
   function por(i,j){
     if(j-i<.115)return;
     F.em((i+j)*.5,0,0);barreira(F,j-i,h,!a);F.sai();
     if(conves)costado(F,(i+j)*.5,j-i,h,cos(e.t-cen.P.bacia.escolta.t));
   }
   if(e.saida){por(-e.w*.5,e.saida.esq);por(e.saida.dir,e.w*.5);}
   else por(-e.w*.5,e.w*.5);
   F.sai();
 }
 if(b.porta)instalar(cen,F,b.porta);
}
function patamar(cen,F,p){
 const {s}=cen.P.bacia.salas[p.id],a=cen.P.andar,H=7.2,recuo=p.d*.5-H;
 if(!a)portalDaMoeda(F,p);
 F.em(0,0,recuo);
 const r=2.68,xs=[-r,r],X=cos(p.t),Z=sin(p.t);
 for(const [x,z] of s.f.pts){
   const u=(x-s.cx)*X-(z-s.cz)*Z;
   if(abs(u)<r)xs.push(u);
 }
 const fim=x=>{
   const pto=ponto({x:s.cx,z:s.cz},p.t,0,x);
   let d=1e4;
   for(const f of s.f.pl){
     const v=-f.nx*Z-f.nz*X;
     if(v>.00001)d=min(d,(f.d-f.nx*pto[0]-f.nz*pto[1])/v);
   }
   return p.frente-d-recuo;
 };
 xs.sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++){
   const x=xs[i-1],u=xs[i];
   F.cor(a?pauClaro:areia).quad([x,0,H],[x,0,fim(x)],[u,0,fim(u)],[u,0,H]);
 }
 for(const x of [-r,r]){
   const y=fim(x);
   const face=[[x,0,H],[x,0,y],[x,-.566,y],[x,-.566,H]];
   F.cor(cedro).quad(...(x<0?face.reverse():face));
   for(const z of [H,y])bloco(F,cedro,x,.163,z,.252,1.18,.239);
   cabo(F,[x,.643,H],[x,.643,y],.134,.054,linho);
 }
 const n=13;
 for(let i=0;i<n;i++){
   const h=(i+1)*.18;
   bloco(F,i%2?'a69681':'bbaf9a',0,h*.5-.01,5.7-i*.435,5.713,h+.02,.435);
 }
 bloco(F,a?ferro:'97785f',0,1.152,-3.106,10.874,2.376,6.737);
 if(!a)for(const v of D){
   // Duas longarinas de pedra. O primeiro degrau nasce no piso e o
   // décimo terceiro encontra o patamar em Z=.2625 e Y=2.34.
   F.em(v*3.213,0,0,0,-PI*.5);
   F.cor(areia).chapa([[.194,-.062],[5.918,-.062],[5.918,.316],[.194,2.622]],.762);
   F.sai();
   bloco(F,cal,v*4.575,2.148,-.086,1.689,.39,.951);
   bloco(F,'ac8e74',v*4.557,1.126,.02,1.367,2.291,.574);
 }

 for(const v of D){
   F.em(v*3.462,2.339,.153);
   F.cor(cedro).lofa([[-.32,.597],[.433,.449],[4.324,.315]],7);
   F.cor(ouro,.23).lofa([[3.621,.356],[3.784,.393],[4.837,.034]],7);
   F.em(0,3.071,.542);lume(F,.362);F.sai();
   F.sai();
   pau(F,cal,[v*3.462,.74,5.56],[v*3.462,2.971,.14],.173);
   bloco(F,cedro,v*3.462,.134,5.56,.482,1.584,.398);
 }
 cabo(F,[-3.46,6.055,.143],[3.46,6.055,.143],.583,.082,linho);
 porFio(F,-3.46,3.46,6.055,.143,.583,9);
 F.sai();
}
function corredor(cen,c,i){
  const a=cen.P.andar,w=c.meia+.074,sa=cen.P.salas[c.a],sb=cen.P.salas[c.b];
  const {F,K}=cen.salas[c.a],t=yaw(c);
  const lado=(s,l,dir)=>{
    let q=1e4;
    const [x,z]=centro(c,dir>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*dir;
      if(k>.0001)q=min(q,(f.d-f.nx*x-f.nz*z)/k);
    }
    return dir>0?q:c.L-q;
  };
  const pontos=[-w,w];
  for(const s of [sa,sb])for(const [x,z] of s.f.pts){
    const l=(x-c.ax)*c.dz-(z-c.az)*c.dx;
    if(abs(l)<w-.001)pontos.push(l);
  }
  pontos.sort((a,b)=>a-b);
  const faixas=l=>{
    const p=lado(sa,l,1),q=lado(sb,l,-1);
    const m=max(p,c.sa+1.2),n=min(q,c.sb-1.2);
    return [[p,c.ya],[m,c.ya],[n,c.yb],[q,c.yb]].map(([u,y])=>{
      const [x,z]=centro(c,u,l);return [x,y,z];
    });
  };
  K.cor(estradas[a],t);K.o=12+[5,1,3][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('2e2438').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// O piso de cada passagem encontra as quinas de ambas as margens.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};

const ini=max(c.sa+.07,lado(sa,-w,1),lado(sa,w,1))+.393,fim=min(c.sb-.07,lado(sb,-w,-1),lado(sb,w,-1))-.393;
  via(cen,c,i,F,pt,w,ini,fim,lado);
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// Porto da Riqueza visto da rua alta. Fachadas e vielas de serviço em
// quarteirões ligados por escadas e pelo talude que encontra o cais.
function mato(F,x,y,z,k,r){
 const g=['245f44','307a3c','588b38','438343'];
 F.em(x,y,z,0,k*.372);
 for(let j=0;j<4;j++){
   const q=r*(.346+.223*sin(3.637*j+.311*k)**2),t=j*1.424;
   F.em(.547*r*cos(t),.224*q,.547*r*sin(t));
   F.cor(g[(j+k)%4]).lofa([[-q*.696,.684*q],[q*.191,q],[q*.826,.54*q]],6);
   F.sai();
 }
 if(k%3===0)for(let j=0;j<4;j++){
   const t=j*1.573;
   F.em(.467*r*sin(t),r*.377,.467*r*cos(t));
   F.cor(j%2?coral:ouro).bola(.133,.13,.17,5,3);
   F.sai();
 }
 F.sai();
}
function bairroAntigo(cen,F,pts){
 const P=cen.P,b=P.bacia,c=P.corr[5],k=min(...P.salas.map(s=>s.y))-1.39;
 const M=cen.nivel,u=b.torre.u+2;
 const [x,z]=centro(c,u);
 const vetr=(q,r)=>{const [x,z]=centro(c,u+q,r);return {x,z};};
 const e=P.salas[0],v=(e.cx-x)*c.dx+(e.cz-z)*c.dz;
 const h=abs(v)+48;
 // Perfil do litoral com recuo a cada doca e pórticos sob os espaldares.
 F.em(x,k,z,0,yaw(c));
 const n=39;
 for(let j=0;j<n;j++){
   const x=-106.04+(j+.5)*212.08/n,w=212.08/n;
   const d=-1.86-6.46*sin(.469*j+1.14)**2,l=x+w*.5,r=x-w*.5;
   const del=.689*sin(j*2.77);
   F.cor('7d8865').quad([r,0,d],[l,0,d],[l,0,-h],[r,0,-h]);
   F.cor('716155').quad([r,M-k-3,d],[l,M-k-3,d],[l,0,d],[r,0,d]);
   if(j){
     const z=-1.86-6.46*sin(.469*(j-1)+1.14)**2;
     const q=[[r,0,d],[r,0,z],[r,M-k-3,z],[r,M-k-3,d]];
     F.cor('827260').quad(...(z>d?q:q.reverse()));
   }
   if(abs(x)>13.511){
     basalto(F,x,del-.67,d-1.792,3.488,k-M+4.947,j);
     if(j%3)basalto(F,x-2.49,-1.142+del,d-1.143,2.71,k-M+4.062,j+1);
   }
 }
 F.sai();
 const livre=(q,r)=>imediato(P,q.x,q.z,r)&&pts.every(v=>metros(q,v)>(v.r||3)+r);
 // Depois de recuar pelo platô, os mesmos armazéns chegam à muralha.
 for(let i=0;i<15;i++)for(let j=0;j<floor(h/12);j++){
   const p=vetr(-17.234-12*j,12.81*(i-7)+(j%2?.8:0)),o=i*13+j;
   if(!livre(p,5.772))continue;
   p.r=5.851;pts.push(p);
   F.em(p.x,k,p.z,0,yaw(c));
   const y=1.57+(i<4||i>10?6.862:1.852)*sin(.711*o)**2;
   {
     bloco(F,'645851',0,y*.5-.549,0,9.192,y+.781,8.765);
     placa(F,9.53,9.02,0,y,0,'a8876b');
     const janelas=2+o%2;
     bloco(F,[cal,areia,'cda57e'][o%3],0,y+1.404*janelas,-.862,7.273,2.808*janelas,5.988);
     telhado(F,7.738,6.521,1.936,y+2.808*janelas,[telha,'90472e','a4452d','8c4937'][o%4],2);
     for(const v of D)for(let w=0;w<janelas;w++){
       bloco(F,w%2?breu:'a0795a',v*1.935,y+1.551+2.82*w,2.19,.994,1.471,.118);
       bloco(F,(w+o)%3?'798f94':'ffd888',v*1.935,y+1.553+2.82*w,2.274,.746,1.177,.134,.238);
     }
     bloco(F,cedro,0,y+1.208,2.19,1.43,2.443,.158);
     for(let i=0;i<5;i++)bloco(F,'a58d76',0,(i+.93)*y*.1,5.808-i*.272,2.512,(i+1)*y*.2,.273);
   }
   F.sai();
 }
 // Frentes de vegetação nas juntas entre o aterro e as casas.
 let ramos=0;
 for(const s of P.salas)if(s.id!==6){
   for(let i=0;i<32;i++){
     const t=TAU*i/32+.0471*s.id,r=s.R+4.277+3.649*(i%2),p={x:s.cx+r*sin(t),z:s.cz+r*cos(t)};
     if((p.x-x)*c.dx+(p.z-z)*c.dz>-9.652||!livre(p,1.52))continue;
     p.r=1.511;pts.push(p);
     F.em(p.x,k-.233,p.z,0,t);
     const H=1.121+.416*(1+cos(i*4.21));
     F.cor('605448').lofa([[0,1.773],[H,1.354]],6);
     mato(F,0,H,0,i,1.793);
     if(i%3===0)palma(F,i,true);
     F.sai();ramos++;
   }
 }
 cen.sinais.mato=ramos;
}
function muroDoPorto(cen,F){
 const P=cen.P,b=P.bacia,c=P.corr[5],p=b.torre,q=b.portao;
 // Travessa entre as torres. Soleira alta o suficiente para os avisos.
 const t=yaw(c),u=(p.u+q.u)*.5,[x,z]=centro(c,u),R=c.meia+1.361;
 if(abs(p.u-q.u)>.011||p.v===q.v)return;
 F.em(x,p.y,z,0,t+PI);
 for(const v of D){
    bloco(F,'94785e',v*(R+.512),2.468,0,2.138,9.886,1.885);
    bloco(F,cal,v*(R+.518),4.536,0,2.331,.416,2.111);
    const h=2.746;
    for(let i=0;i<6;i++){
      const t=PI*.5*(i+.501)/6,a=(R-.384)*cos(t),y=4.732+h*sin(t);
      F.em(v*a,y,0,0,0,-v*atan2(h*cos(t),(R-.384)*sin(t)));
      bloco(F,i%2?cal:'dfbc80',0,0,0,.963,.648,1.681);
      F.sai();
    }
    F.em(v*(R+.299),3.194,1.063);lume(F,.351);F.sai();
 }
 bloco(F,areia,0,7.921,0,R*2+3.238,.507,2.043);
 for(let i=-4;i<=4;i++)bloco(F,cal,i*1.321,8.569,0,.799,.833,1.916);
 concha(F,0,0,7.557,1.198,.936);
 F.sai();
}
function ruaAlta(cen,F){
 const b=cen.P.bacia,c=cen.P.corr[0];
 for(const v of D){
   const a=c.sa+1.42,q=c.sb-1.424;
   const x=v*(c.meia+.342);
   for(const u of [a,q]){
     const [X,Z]=centro(c,u,x);
     F.em(X,cota(c,u),Z,0,yaw(c));
     F.cor(cedro).lofa([[-.633,.129],[4.679,.127]],6);
     F.cor(ouro,.374).lofa([[4.26,.167],[4.617,.182],[4.831,.051]],6);
     F.em(v*.215,3.417,0);lume(F,.241);F.sai().sai();
   }
 }
 for(const u of [c.sa+1.42,c.sb-1.424]){
   const [x,z]=centro(c,u),w=c.meia+.342;
   F.em(x,cota(c,u),z,0,yaw(c));cabo(F,[-w,4.494,0],[w,4.494,0],.521,.039,linho);
   porFio(F,-w,w,4.494,0,.521,11);F.sai();
 }
}


// O passo do porto se fecha no portão do Distrito. A concha dourada
// do balcão é repetida nas duas bandeiras e sobre a chave do arco.
function portalDaMoeda(F,p){
 passeioDaMoeda(F,p);
 const fundo=p.d*.5-14.4;
 F.em(0,0,fundo);
 bloco(F,'977960',0,1.158,.123,11.453,2.329,4.416);
 bloco(F,'69514d',0,6.612,-.479,16.848,9.414,3.283);
 bloco(F,cal,0,11.572,-.466,17.162,.618,3.654);
 bloco(F,verde,0,12.119,-.459,17.547,.546,3.944);
 telhado(F,17.962,4.718,1.805,12.319,verde,3);
 // Túnel em sombra e portas de pranchas no topo dos treze degraus.
 F.em(0,0,1.166);
 F.cor('272732').chapa([[-4,2.298],[4,2.298],[4,6.144],[3.46,7.983],[2,9.417],[0,9.935],[-2,9.417],[-3.46,7.983],[-4,6.144]],.115);
 for(let i=-6;i<=6;i++){
   const x=i*.548,h=3.637+sqrt(12.814-x*x);
   bloco(F,i%2?'654036':'814f3a',x,2.31+h*.5,.074,.531,h,.092);
 }
 for(const v of D){
   bloco(F,areia,4.276*v,4.064,.209,1.144,4.222,.874);
   for(const y of [2.634,6.026]){
     bloco(F,cal,v*4.275,y,.238,1.431,.538,1.115);
     bloco(F,ferro,v*1.86,y+.334,.177,3.316,.202,.236);
   }
   bloco(F,ferro,v*1.071,4.347,.167,.491,.738,.246);
   F.em(v*1.071,4.412,.281,PI*.5);
   F.cor(ouro,.406).lofa([[-.154,.163],[-.055,.211],[.076,.298]],8);
   F.sai();
 }
 for(let j=0;j<13;j++){
   const t=(j+.5)*PI/13;
   F.em(4.235*cos(t),6.125+3.958*sin(t),.262,0,0,t);
   bloco(F,j%2?'e5c38b':'f1dcb0',0,0,0,1.104,1.042,1.007);
   F.sai();
 }
 bloco(F,areia,0,10.527,.664,1.728,1.865,.626);
 concha(F,0,0,10.49,1.017,1.472);F.sai();
 // Unidades externas da muralha e torres aos dois lados da porta.
 for(const v of D){
   bloco(F,'b89574',v*16.576,3.946,-2.592,15.752,7.972,6.125);
   bloco(F,areia,v*16.484,8.128,-2.592,15.964,.493,6.633);
   for(let i=0;i<8;i++){
     const x=v*(11.751+i*1.678);
     bloco(F,cal,x,8.731,.013,.998,.942,.997);
     if(i%2===0){
       bloco(F,'d2ad81',x,3.883,.609,1.274,7.924,1.462);
       bloco(F,cal,x,6.159,.786,1.476,.298,1.441);
     }else janela(F,x,5.348,.474,2.215,false);
   }
   F.em(v*8.597,0,1.256);
   F.cor('ceaa80').lofa([[-.127,3.795],[3.067,3.214],[13.872,3.214]],8);
   for(const y of [3.129,8.224,13.834]){
     F.cor(cal).lofa([[y-.332,3.237],[y-.114,3.572],[y+.24,3.482]],8);
     F.cor(verde).lofa([[y+.192,3.516],[y+.462,3.48]],8);
   }
   for(let j=-1;j<=1;j++){
     F.em(0,0,0,0,j*PI*.25);
     janela(F,0,11.042,2.986,2.449,false);
     if(j)janela(F,0,5.699,2.986,1.83);
     else{
       bloco(F,verde,0,5.833,3.321,2.214,4.057,.183);
       bloco(F,ouro,0,7.943,3.189,2.655,.221,.682);
       concha(F,0,0,5.936,3.449,1.146);
     }
     F.sai();
   }
   F.cor(verde).lofa([[14.193,4.027],[14.832,3.914],[17.476,1.682],[19.423,.453]],8);
   F.cor(ouro,.264).lofa([[19.257,.534],[20.212,.389],[21.311,.013]],8);F.sai();
   F.em(v*17.425,0,-8.435);
   ala(F,v);F.sai();
   F.em(v*16.597,0,3.827,0,v*.729);palma(F,3,true);F.sai();
 }
 // Cúpula palaciana em cobre oxidado atrás da galeria.
 F.em(0,0,-7.624);
 bloco(F,areia,0,6.519,0,17.511,13.078,9.211);
 F.cor(cal).lofa([[12.517,6.488],[17.395,6.02]],12);
 for(let i=-3;i<=3;i++){
   F.em(0,0,0,0,i*PI/6);janela(F,0,15.267,5.951,2.63);F.sai();
 }
 F.cor(verde).lofa([[16.748,6.497],[17.381,6.783],[20.041,6.157],[22.112,4.389],[23.681,1.916],[24.512,.308]],12);
 F.cor(ouro,.25).lofa([[17.123,6.757],[17.467,6.816],[17.627,6.75]],12);
 F.cor(ouro,.25).lofa([[23.555,2.171],[24.728,.338],[26.532,.013]],8);
 F.sai().sai();
 function ala(F,v){
   const h=v>0?12.515:10.431;
   bloco(F,cal,0,h*.5-.03,0,11.943,h,8.956);
   telhado(F,12.867,9.833,3.457,h,telha,3);
   for(let j=-2;j<=2;j++)janela(F,j*2.216,h-1.593,4.475,1.896);
 }
}

// Lajotas sobre lastro rebaixado. O alinhamento central da ponte prossegue
// até o pé da escada, com dois filetes de pedra mais clara nas margens.
function passeioDaMoeda(F,p){
 const w=p.w/2,d=p.d/2,pedra=['c0a183','bda086','b6977c','c2a789','c9ab8e'];
 const n=9;
 for(let j=0;j<n;j++){
   const z=1.126+(d-1.126)*(j+.5)/n,larg=(d-1.126)/n;
   for(let i=-10;i<=10;i++){
     const x=i*p.w/21;
     const a=x-p.w/42+.014,b=x+p.w/42-.014,c=z-larg/2+.014,e=z+larg/2-.014;
     F.cor(pedra[(i*i+11*j+j*j)%5]).quad([a,0,c],[a,0,e],[b,0,e],[b,0,c]);
   }
 }
 placa(F,p.w,d+1.126,0,0,(1.126-d)*.5,'b69977',.121);
 for(const v of D){
   const lado=w-3.087;
   F.em(v*(2.951+lado*.5),.004,d-.627);barreira(F,lado,1.041,true);F.sai();
   F.em(v*(w-.624),.004,(d-.172)*.5,0,v*PI*.5);barreira(F,d-1.212,1.041,true);F.sai();
   for(const i of [0,1,2,3]){
     const x=v*mist(2.983,w-.43,i/3),z=d-.482;
     bloco(F,'a48867',x,-2.871,z,.951,6.216,.959);
     bloco(F,cal,x,.546,z,.585,1.136,.64);
     bloco(F,areia,x,1.139,z,.832,.286,.779);
     if(i===3||!i){F.em(x,1.797,z);lume(F,.339);F.sai();}
   }
   placa(F,.232,7.067,v*2.764,.014,d-3.548,'dfc197',.114);
   for(let j=0;j<2;j++){
     const x=v*(9.962+j*9.633),z=9.678,w=j?6.032:5.334;
     canteiro(x,z,w,j);
   }
 }
 function canteiro(x,z,w,j){
   bloco(F,'8f765c',x,.336,z,w,.736,2.139);
   bloco(F,cal,x,.718,z,w+.236,.254,2.391);
   placa(F,w-.247,1.614,x,.891,z,'785841',.195);
   for(let k=0;k<4;k++)mato(F,x+(k-1.5)*(w-.633)/4,.991,z,k+j,1.021);
 }
}
// Basalto em juntas verticais. Cada coluna nasce no leito ou em cima
// do embasamento contínuo. Os pontões avançam além do último degrau.
function basalto(F,x,y,z,r,h,k,claro=false){
 F.em(x,y,z,0,.123*k);
 const v=claro?['a98a74','b99574','d3b091','d6c2a2']:['313641','404854','61606a','766769'];
 F.cor(v[k%3]).lofa([[-h,r],[min(-.76,-h*.19),r*.931],[0,r*.783]],6,{t1:0});
 F.cor(v[3]).lofa([[-.031,r*.789],[.196,r*.682]],6);F.sai();
}
function alicerce(cen,F,p){
 const h=p.y-cen.nivel+3.4,w=p.w,d=p.k==='farol'?min(14.68,p.d):p.d,a=cen.P.andar;
 const ilha=p.k==='farol'||p.k==='fortim';
 if(ilha){
   bloco(F,'49505a',0,-h*.5,0,w*.783,h,d*.781);
   for(let j=0;j<18;j++){
     const t=j*TAU/18;
     basalto(F,sin(t)*w*.428,-.729-.592*(1+sin(t*3.256)),cos(t)*d*.425,1.864,h,j);
   }
 }else if(a===0&&p.k!=='guindaste'){
   bloco(F,'75645b',0,-h*.5-.114,0,w-.141,h,d-.123);
   if(p.k==='escada')placa(F,w,d,0,-.068,0,'866e5d',.533);
   else placa(F,w,d,0,0,0,'b99f7d',.574);
   for(const v of D){
     const x=v*(w/2-.623);
     bloco(F,'957962',x,-h*.5,0,.923,h-.367,d+.158);
   }
 }else{
   const n=round(d/.427),l=d/n;
   for(let i=0;i<n;i++)placa(F,w,l,0,0,l*(i+.5)-d/2,['99613f','b5754b','b97b4f','a96849','ae724e'][i%5]);
   pilares(F,w,d,h);
   for(let j=0;j<5;j++)bloco(F,cedro,0,-.618,mist(-d/2+.219,d/2-.218,j/4),w+.143,.367,.389);
 }
 if(p.rampa)ponteDeServico(cen,F,p);
}
function imediato(P,x,z,r){
 if(P.formas.some(f=>hypot(x-f.cx,z-f.cz)<f.R+r+3&&geo.sd(f,x,z)<r))return false;
 for(const q of P.bacia.lotes.concat(P.bacia.reservas)){
   if(hypot(x-q.x,z-q.z)>q.r+r+.4)continue;
   const [u,v]=noMonte(q,x,z);
   if(abs(u)<q.w*.5+r&&abs(v)<q.d*.5+r)return false;
 }
 return true;
}
function casario(cen,F,pts){
 const P=cen.P,b=P.bacia,a=P.andar,M=b.nivel;
 const locais=[];
 for(const s of P.salas){
   if(!a&&s.id===6||a===1&&s.id>1||a===2&&s.id>0)continue;
   const n=s.R>15?9:7,t=yaw(P.corr[0]),esc=s.id!==0||a!==1;
   for(let j=0;j<n;j++){
     const ang=j*TAU/n+t+(.064*s.id);
     const d=s.R+7.782+1.164*sin(3.61*j),x=s.cx+d*sin(ang),z=s.cz+d*cos(ang);
     if(!imediato(P,x,z,6.923)||locais.some(q=>hypot(x-q.x,z-q.z)<13.914))continue;
     const y=s.y-1.413+2.138*sin(j*2.231)**2;
     locais.push({x,z,y});pts.push({x,z,r:6.887});const h=y-M+4.568;
     F.em(x,y,z,0,ang+PI);
     bloco(F,'645d5a',0,-h*.5-.171,0,10.346,h,8.624);
     placa(F,10.616,8.754,0,0,0,'978570');
     F.em(-.944,0,-.976);casa(F,6.676,5.238,j,1+(j+s.id)%2,s.id===0||j===1,!!a);F.sai();
     F.em(3.866,0,.831,0,1.396);palma(F,j,true);F.sai();
     for(let k=0;k<3;k++){
       basalto(F,3.712*(k-1),-.566,3.735,1.733,h,j+k);
     }
     F.sai();
   }
 }
 cen.sinais.casario=locais.length;
}
function costa(cen,F){
 const P=cen.P,a=P.andar,b=P.bacia,M=b.nivel,e=b.eixo;
 // Continuidade do platô. Abertura real para o casco além das muralhas.
 const pts=[];
 F.cor('0b3f50',0,.111).quad([e.oeste-236,M-14,e.norte-236],[e.oeste-236,M-14,e.sul+236],[e.leste+236,M-14,e.sul+236],[e.leste+236,M-14,e.norte-236]);
 casario(cen,F,pts);
 if(!a){bairroAntigo(cen,F,pts);muroDoPorto(cen,F);ruaAlta(cen,F);}
 for(const s of P.salas){
   if(a===2&&s.id!==0)continue;
   for(const [j,[x,z]] of s.f.pts.entries()){
     if(j%2===0&&s.R<12.53)continue;
     const t=atan2(x-s.cx,z-s.cz);
     const [X,Z]=ponto({x,z},t,3.061);
     if(!imediato(P,X,Z,1.682))continue;
     if(a===1&&s.id>1){rochedo(cen,F,X,Z,t,j);continue;}
     const h=s.y-.723+.368*sin(4.188*j);
     basalto(F,X,h,Z,2.854,h-M+5.8,j);
     if(!a&&j%2===0){F.em(X,h+.076,Z,0,t);palma(F,j,true);F.sai();}
     pts.push({x:X,z:Z});
   }
 }
 // Ilhas do Arquipélago de Meraghos.
 const limite=s=>imediato(P,s.x,s.z,s.r+1.6)&&pts.every(v=>metros(s,v)>(v.r||3)+s.r+1.611);
 for(const [i,u] of P.salas.entries())for(let j=0;j<7;j++){
   const t=TAU*(j+i*.527)/7,d=u.R+34.785+19.41*(1+cos(j*3.773));
   const s={x:u.cx+d*sin(t),z:u.cz+d*cos(t),r:10.932+3.312*sin(i*2.72+j*3.15)};
   if(!limite(s))continue;
   if(!a){const c=P.corr[5];if((s.x-c.ax)*c.dx+(s.z-c.az)*c.dz<b.torre.u+s.r+3.76)continue;}
   if(a===2){
     const [x,z]=noMonte(b.escolta,s.x,s.z);
     if(abs(x)<46&&z>0&&z<49)continue;
   }
   pts.push(s);
   const h=(a===2?2.47:4.38)+4.064*(1+sin(t*3.371));
   F.em(s.x,M,s.z,0,t+PI);
   F.cor('454659').lofa([[-5,s.r*.963],[h*.77,s.r*.824],[h,s.r*.752]],9);
   F.cor('4f7b44').lofa([[h-.197,s.r*.795],[h+.25,s.r*.666]],9);
   for(let q=0;q<8;q++){
     const ang=q*PI/4;
     basalto(F,s.r*.769*sin(ang),h*(.358+.238*sin(q)),s.r*.764*cos(ang),s.r*.279,h+4,q);
   }
   if(j%2===0&&!a){F.em(0,h+.25,0);casa(F,7.26,4.381,j,2,false);F.sai();}
   else{
     for(let l=0;l<5;l++){
       const a=l*TAU/5;
       F.em(s.r*.357*cos(a),h+.229,s.r*.357*sin(a));
       F.cor('518340').lofa([[-.151,1.92],[1.012,2.212],[1.686,.658]],6);
       F.sai();
     }
     F.em(0,h+.25,0);palma(F,i+j,true);F.sai();
   }
   F.sai();
 }
}
function esponjas(F,x,y,z,j){
 F.em(x,y,z,0,j*2.391);
 const c=[coral,'c44934','b44a65','e69c34','ed8e6d'][j%5];
 for(let i=0;i<5;i++){
   const t=TAU*i/5,d=i?.22:0,h=i?.274+.146*sin(t+1):.627;
   F.em(d*sin(t),-.111,d*cos(t),i?.32:0,t);
   F.cor(c).lofa([[0,.071],[.126,.083],[h+.12,.134],[h+.169,.126],[h+.173,.081],[h+.08,.064]],7,{t0:0,t1:0});
   F.cor('804435').lofa([[h-.018,.061],[h+.097,.069]],6);
   F.sai();
 }
 F.sai();
}
function coralLeque(F,x,y,z,j){
 F.em(x,y,z,0,j*.739);
 const c=[coral,'e57453','e29b42','a55b83'][j%4];
 for(let i=0;i<5;i++){
   const v=(i-2)*.368,h=.896+.46*cos(v*2.33),a=[v*.164,-.147,0],b=[v*.532,h*.537,.069*sin(i)],r=[v*.852,h*.726,.113*cos(i)];
   F.cor(c,0,.084).curva([a,b,r,[v,h,0]],[.11,.092,.062,.038],5);
   for(const d of D)F.cor(c).curva([b,[v*.768+d*.17,h*.64,.062*d],[v*.786+d*.212,h*.841,.09*d]],[.068,.056,.027],4);
 }
 F.sai();
}
function rochedo(cen,F,x,z,t,j){
 const y=cen.nivel;
 F.em(x,y,z,0,t);
 const h=.513+.628*sin(j*1.82);
 F.cor('71675d').lofa([[-4.18,2.733,2.121],[h-.408,2.151,1.754]],8);
 F.cor('c6a679').lofa([[h-.491,2.187,1.785],[h-.063,1.87,1.531],[h,1.627,1.373]],9);
 F.cor('f6da97').lofa([[h-.087,1.823,1.516],[h+.082,1.489,1.235]],8);
 for(let i=0;i<2;i++){
    const u=(i-.5)*1.373;
    if((j+i)%3)coralLeque(F,u,h+.063,-.267,j+i);
    else esponjas(F,u,h+.07,.054,j);
 }
 for(let i=0;i<4;i++){
   const x=(i-1.501)*.579;
   F.em(x,h+.115,.533);
   F.cor(i%2?'39736f':'47825e').lofa([[-.078,.254],[.072,.351],[.296+.17*sin(j+i),.127]],6);F.sai();
 }
 F.sai();
}
function toca(cen,F,h){
 // Uma boca escura marcada entre duas estacas. A cabeça volta para
 // dentro, sem percorrer a pista de esquiva.
 const x=5.244,z=4.41;
 F.em(x,h-.186,z);
 bloco(F,'354053',0,-1.189,0,2.136,2.368,2.153);
 for(const v of D){
   basalto(F,v*.68,.557,.447,.438,3.539,v+2);
   esponjas(F,v*.672,.741,.395,3+v);
 }
 F.em(0,.595,.278,0,.159,.071).cor('695968').bola(1.124,.277,.831,8,5).sai();
   F.em(0,.768,.097,0,.53,-.122).cor('98846e').bola(.661,.176,.533,6,4).sai();
   coralLeque(F,.032,.878,.104,3);
   for(const v of D){
     F.em(v*.887,.247,.417).cor('766967').bola(.692,.734,.667,7,5).sai();
     for(let j=0;j<4;j++)F.em(v*(.945-j*.132),.157+.057*j,1.117+.056*sin(j),.034,.241*j,v*.29).cor('21695d').lofa([[-.383,.174],[.064,.113],[.333,.027]],5).sai();
   }
 bloco(F,'192830',0,.266,-.169,1.278,.535,.379);
 const raiz=grupo(cen,F,'Moreia-de-Cais');
 const f=new Forma(343);
 f.cor('1b6861').curva([[-.019,.192,-.383],[-.071,.257,.344],[-.053,.325,.739],[.073,.376,1.068],[.02,.467,1.386],[.016,.489,1.613]],[.103,.122,.161,.156,.162,.21],7);
 f.em(.012,.487,1.69);
 f.cor('357d70').lofa([[-.169,.129,.246],[-.004,.193,.353],[.123,.182,.283],[.19,.104,.161]],7);
 f.em(0,-.057,.071).cor('182d31').bola(.189,.022,.281,7,3).sai();
 for(const v of D){
   f.em(.162*v,.093,.113).cor(ouro,0,.43).bola(.054,.054,.059,6,3).sai();
   f.em(.188*v,.104,.152).cor(breu).bola(.027,.026,.029,5,3).sai();
 }
 f.sai();
 for(let i=0;i<4;i++)f.em(.027,.464+.036*i,.848+.156*i).cor('94bd83').bola(.037,.037,.031,5,3).sai();
 const m=movel(cen,raiz,f,'Cabeça e corpo da moreia');
 cen.movimentos.push(t=>{
   const d=suave(1.627,1.992,t%6.524)*(1-suave(3.815,5.823,t%6.524));
   m.position.z=-.415*d;m.position.y=.023*sin(t*2.836);m.scale.z=1-.383*d;
 });
 F.sai();
}
function caranguejo(cen,F,x,y,z,k){
 F.em(x,y,z,0,0,.132*k);const g=grupo(cen,F,'Caranguejo-da-Fissura');F.sai();
 const f=new Forma(381+k);
 f.em(0,0,.091).cor('88422f').bola(.166,.131,.101,7,4).sai();
 for(const v of D){
   for(let i=0;i<4;i++){
     f.cor('692f27').curva([[v*.118,.037-i*.039,.101],[v*(.213+.013*i),.008-i*.068,.087],[v*(.243+.008*i),-.079-i*.064,0]],[.028,.023,.017],4);
   }
   pau(f,'6c3a29',[v*.128,.044,.093],[v*.24,.18,.12],.039);
   f.em(v*.245,.187,.118).cor('c25234').bola(.087,.065,.061,6,3).sai();
 }
 const m=movel(cen,g,f,'Caranguejo');
 cen.movimentos.push(t=>{m.position.y=.294*sin(.867*t+k)**2+max(0,cen.M-cen.nivel);});
}
function taverna(cen,F,p){
 const q={...p},h=cen.nivel-p.y;
 B.MARCOS.x30(cen,F,q);
 // As 12 vigas da oficina terminam no mesmo corte a prumo.
 bloco(F,'474654',0,-4.209,-4.106,p.w-.051,8.374,3.212);
 bloco(F,'485567',0,-9.671,1.141,p.w-.168,2.036,9.198);
 for(const a of q.basaltos){
   const y=a.y;
   bloco(F,'76646a',a.x,y,-2.482,.911,a.h+.252,.387);
   bloco(F,'323e4c',a.x,y,-2.279,.781,a.h+.144,.079);
   for(const v of D)bloco(F,'b67744',a.x+v*.323,y,-2.219,.073,.103,.066);
 }
 for(const a of q.apoios){
   bloco(F,'635c5b',a.x,-8.552,a.z,1.53,.492,1.469);
   bloco(F,'4c5a5b',a.x,-8.211,a.z,1.138,.222,1.087);
 }
 for(let i=0;i<9;i++){
   const x=(i-4)*2.157,H=10.178+3.347*sin(1.83*i);
   basalto(F,x,H,-4.454,1.363,H+1.523,i);
   if(i%2===0)mato(F,x,H+.043,-4.373,i,1.49);
 }
 for(const v of D){
   F.em(v*8.621,0,-.042);
   basalto(F,0,4.54,-3.729,1.174,7.298,v+3);
   F.sai();
 }
 for(const x of [-7.002,-3.482,3.482,7.002]){
   caranguejo(cen,F,x,h+.17,4.577,x+.563);
 }
 gente(cen,F,-3.176,0,3.923,-1.171,'pirata',3);
 gente(cen,F,-5.418,0,4.226,1.743,'marinheiro',2);
 gente(cen,F,2.94,0,4.026,1.561,'pirata',1);
 ponteDeServico(cen,F,{...p,d:11.272,recuo:p.recuo+.164});
 toca(cen,F,h);
 cen.sinais.estacas=q.apoios;cen.sinais.escoras=q.basaltos;
}
function novaFalha(cen,F){
 const P=cen.P,c=P.corr[0],h=cen.nivel;
 // A fenda é mais estreita na entrada. Os dois perfis se abrem ao sul.
 for(const v of D){
   const s=P.salas[0],t=yaw(c)-v*PI*.5;
   for(let i=0;i<21;i++){
     const u=-18.67+3.472*i;
     const r=3.217+.423*cos(i*1.821),d=(i===0?26:17.454)+r+2.283*sin(i*2.916);
     const [x,z]=centro(c,u,v*d);
     if(!imediato(P,x,z,r+.739))continue;
     const y=15+5.379*sin(i*1.537+v)+4.81*cos(i*.417);
     basalto(F,x,y,z,r*1.34,y-h+5.689,i);
     F.em(x,y+.172,z,0,t);
     if(i%3===0)mato(F,0,0,0,i,2.467);
     if(i%2===1){F.em(0,0,-.781);palma(F,i,true);F.sai();}
     F.sai();
   }
   for(let i=0;i<5;i++){
     const u=9.124+11.732*i,d=28.63+.648*cos(i*4.569);
     const [x,z]=centro(c,u,v*d);
     if(!imediato(P,x,z,7.48))continue;
     const y=13.713+4.42*sin(2.641*i+1.233*v);
     F.em(x,y,z,0,t);
     const q=y-h+4.221;
     bloco(F,'515364',0,-q*.5,-1.487,10.829,q,7.131);
     placa(F,10.588,9.392,0,.041,.712,cedro);
     for(const l of D)pau(F,pauClaro,[l*3.821,-4.173,1.32],[l*3.821,-.361,5.088],.286,6);
     F.em(0,.041,.329);casa(F,7.799,4.946,i,1+(i+3+v)%2,true,true);F.sai();
     F.sai();
   }
 }
}
function guias(cen,F,p){
 const H=p.d*.5,h=cen.nivel-p.y,W=p.w*.5;
 const r=p.k==='pratico';
 for(const v of D){
   const x=v*(W-.17);
   F.em(x,0,0,0,v*PI/2);barreira(F,p.d-.24,.881,false);F.sai();
   for(let i=0;i<(r?1:3);i++)barrica(F,x-v*(.628+i*.891),0,-1.155+(i%2)*.446,1.063);
   fardo(F,x-v*1.087,0,-2.544,1.55,r?3:0);
 }
 F.em(0,0,-H+.176,0,PI);barreira(F,p.w-.27,.831,false);F.sai();
 // Área de medição, com a rede dos colhedores esticada entre dois paus.
 const X=r?-3.648:-5.143;
 for(const v of D){
    const x=X+v*2.219;
    bloco(F,'935434',x,1.661,-H+.482,.151,3.387,.16);
    bloco(F,ouro,x,3.254,-H+.482,.249,.212,.232);
 }
 const ponto=(u,v)=>[X+u*2.219,3.089-(1-u*u)*.276-v*1.781,-H+.482+.123*v*sin(2.924*u)];
 for(let j=0;j<6;j++){
   const v=j/5;
   cabo(F,ponto(-1,v),ponto(1,v),.276,j?.019:.039,linho);
 }
 for(let j=0;j<=10;j++)pau(F,'d7a36c',ponto(.2*j-1,0),ponto(.2*j-1,1),.018);
 for(const j of [-4,-1,1,2,3])F.em(...ponto(.2*j,1)).cor(j%2?coral:ouro).bola(.104,.142,.11,7,4).sai();
 bloco(F,cedro,0,.454,-1.226,4.517,.938,1.156);
 bloco(F,pauClaro,0,.946,-1.226,4.873,.155,1.277);
 for(const v of D)esponjas(F,v*1.047,1.081,-1.273,v+2);
 for(let i=0;i<9;i++)F.em(1.679*cos(i),1.114,-1.267+.41*sin(i)).cor('ffe6b6',.6).bola(.128,.132,.121,5,3).sai();
 gente(cen,F,-1.206,0,1.44,1.016,'pratico',1);
 gente(cen,F,.879,0,1.172,-.961,'tsunari',2);
 // Um par de práticos do recife na passagem inundada.
 for(const v of D){
   F.em(v*3.714,0,H-.094);
   poste(F,0,0,0,2.417);
   for(let i=0;i<9;i++)bloco(F,i%3?linho:coral,0,.216+(.208*i),.078,.149,.063,.027);
   F.em(0,2.67,0);lume(F,.178,true);F.sai();
   F.sai();
 }
 for(const v of D){
    const senta=v<0,x=v*(W-1.583);
    if(senta){
      bloco(F,cedro,x,.192,H-.309,1.587,.414,.692);
      bloco(F,pauClaro,x,.436,H-.269,1.603,.139,.815);
    }
    F.em(x,senta?-.218:h-.428,H+(senta?-.143:.597),0,-v*.209);
    const g=grupo(cen,F,'Sereiano do Recife'),f=new Forma(584+v);
    if(senta){
      f.cor('29756b').curva([[.161,-.816,.653],[.121,-.282,.536],[.048,.364,.465],[.022,.588,.389],[.017,.671,.141],[0,.796,.027]],[.091,.176,.196,.216,.236,.247],7);
      for(const l of D)escama(f,'2c9688',[[.121,-.644,.582],[.163+l*.33,-.966,.683],[.213+l*.344,-1.341,.818],[.173,-1.141,.771]],[0,.02,.113]);
    }else f.cor('29756b').curva([[0,-.721,-.432],[0,-.183,-.264],[0,.291,-.062],[0,.792,0]],[.091,.176,.196,.277],7);
    habitante(f,'sereia',v+2);
    const m=movel(cen,g,f,'Guia de correnteza');
    if(!senta)cen.movimentos.push(t=>{m.position.y=cen.M-cen.nivel+.066*sin(t*2.14+v);});
    F.sai();
 }
}
function margemMarinha(cen,F,p){
 if(p.k==='cidade'){
   for(const v of D){
     F.em(4.931*v,0,-1.563);casa(F,8.144,5.87,2+v,v>0?2:1,true,true);F.sai();
     for(let i=0;i<3;i++)barrica(F,3.642*v+i,0,3.912,.927+.068*i);
   }
   gente(cen,F,-2.651,0,3.167,1.796,'pratico',2);
 }else if(p.k==='pratico'||p.k==='molhado')guias(cen,F,p);
 else if(p.k==='piratas'){
   F.em(2.32,0,-1.576);casa(F,8.214,5.174,1,1,true,true);F.sai();
   for(let j=0;j<4;j++)fardo(F,-5.103,0,-1.454+j*1.268,1.413,j);
   gente(cen,F,-3.56,0,2.428,1.643,'pirata',1);
   gente(cen,F,-1.235,0,2.546,-1.559,'pirata',3);
 }else guindaste(cen,F,p);
}
// Tubarão-Recifeiro Gigante. X transversal, Y dorsal e focinho em +Z.
// As seções, o dorso e a curva de propulsão são reaproveitáveis pelo elenco.
// Nenhum dado ou identificador de combate depende desta passagem no canal.
const peleT={dorso:'214965',lado:'3b7482',flanco:'66a9a9',barriga:'dfecd7',cauda:'255461',linha:'b7dfcf',olho:'f1c44f'};
function escama(F,c,p,w){
 const origem=p.reduce((q,v)=>q.map((k,i)=>k+v[i]/p.length),[0,0,0]);
 const q=origem.map((k,i)=>k+w[i]),r=origem.map((k,i)=>k-w[i]);
 F.cor(c);
 for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];
   F.tri(q,a,b);F.tri(r,b,a);
 }
}
function corpoT(F,t=peleT){
 // Contorno dorsal elíptico, ventre mais plano e boca sob o focinho.
 const perfil=[
   [-2.724,.156,.137,.049],[-2.357,.173,.189,.011],[-1.826,.285,.243,.016],
   [-1.164,.432,.371,.052],[-.723,.543,.462,.088],[-.261,.687,.527,.084],
   [.342,.741,.631,.079],[1.052,.769,.673,.021],[1.664,.692,.589,.009],
   [2.179,.589,.489,-.019],[2.498,.472,.342,-.05],[2.882,.325,.201,-.083],
   [3.061,.075,.067,-.097]
 ];
 const n=14;
 const rodelas=perfil.map(([z,r,h,y])=>Array.from({length:n},(_,i)=>{
   const a=i*TAU/n;
   return [sin(a)*r,y+(cos(a)>0?1.086:.883)*cos(a)*h,z];
 }));
 // No eixo longitudinal a ordem observada do focinho é a inversa da seção Y.
 F.inv=true;
 F.pele(rodelas,{cores:(j,i)=>[i===0||i===n-1?t.dorso:i===1||i===n-2?t.lado:i===2||i===n-3?t.flanco:i===3||i===n-4?t.linha:t.barriga]});
 F.inv=false;
 escama(F,t.dorso,[[.0,.558,-.816],[0,.823,-.496],[0,1.512,-.562],[0,1.452,-.389],[0,.693,.696],[0,.472,.738]],[.119,0,0]);
 escama(F,t.linha,[[0,1.356,-.544],[0,1.512,-.562],[0,1.452,-.389],[0,1.332,-.223]],[.067,0,0]);
 escama(F,t.dorso,[[0,.114,-2.317],[0,.417,-2.288],[0,.223,-1.891]],[.071,0,0]);
 escama(F,t.cauda,[[0,.049,-2.386],[0,.752,-2.862],[0,1.338,-3.713],[0,1.381,-3.964],[0,.486,-3.341],[0,.217,-3.27],[0,.054,-3.211],[0,-.083,-2.898],[0,-.188,-2.443]],[.107,0,0]);
 escama(F,t.cauda,[[0,-.011,-2.586],[0,-.081,-3.143],[0,-.224,-3.068],[0,-.664,-3.632],[0,-.765,-3.697],[0,-.523,-2.941],[0,-.149,-2.429]],[.091,0,0]);
 for(const v of D){
   const al=v>0?q=>q:q=>q.reverse();
   escama(F,t.lado,al([[v*.322,-.264,.957],[v*.694,-.304,.602],[v*1.673,-.482,-.336],[v*1.548,-.438,-.397],[v*.526,-.209,-.015]]),[0,.07,0]);
   escama(F,t.lado,al([[v*.241,-.16,-.678],[v*.581,-.27,-1.566],[v*.253,-.212,-1.194]]),[0,.064,0]);
   F.em(v*.485,.003,2.468,.035,.819*v);
   F.em(0,0,-.039).cor(t.dorso).bola(.128,.094,.089,7,4).sai();
   F.em(0,.004,.018).cor(t.olho,0,.343).bola(.096,.074,.054,8,4).sai();
   F.em(.021*v,.004,.052).cor('142b31').bola(.052,.055,.034,7,4).sai();
   F.em(.026*v,.033,.081).cor('ffedb9',0,.771).bola(.016,.016,.011,5,3).sai().sai();
   F.em(v*.237,-.146,2.928).cor('264656').bola(.061,.043,.038,5,3).sai();
   for(let j=0;j<5;j++){
     const z=1.778-j*.142,x=.666+.0198*j;
     F.cor('203e4b').curva([[v*(x-.057),.326,z-.116],[v*x,.105,z],[v*(x-.137),-.193,z-.014]],[.009,.035,.008],4);
   }
   F.cor('34545b').curva([[v*.506,-.282,2.07],[v*.433,-.323,2.347],[v*.315,-.262,2.642],[v*.163,-.219,2.851],[0,-.208,2.924]],[.024,.047,.049,.036,.022],5);

 }
}
function tubarao(raiz,mat,escala=1){
 const f=new Forma(30726);corpoT(f);
 const geo=f.geo(),m=new T.Mesh(geo,mat);m.name='Tubarão-Recifeiro Gigante';
 m.scale.setScalar(escala);m.castShadow=m.receiveShadow=true;raiz.add(m);
 // O deslocamento e a derivada no mesmo ponto corrigem posição e normal.
 const p=geo.attributes.position,n=geo.attributes.normal,resto=p.array.slice(),nor=n.array.slice();
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
 geo.computeBoundingSphere();geo.boundingSphere.radius+=.952;
 function pose(t,forca=1){
   for(let j=0;j<p.count;j++){
     const k=j*3,x=resto[k],z=resto[k+2];
     const u=(3.061-z)/7.025,q=u*u,w=t+z*1.234;
     const r=forca*(.033+.564*q),d=r*sin(w),dx=r*1.234*cos(w)-forca*.161*u*sin(w);
     const ang=atan2(dx,1),s=sin(ang),c=cos(ang);
     p.setXYZ(j,d+c*x,resto[k+1],z-s*x);
     n.setXYZ(j,c*nor[k]+s*nor[k+2],nor[k+1],c*nor[k+2]-s*nor[k]);
   }
   p.needsUpdate=true;n.needsUpdate=true;
 }
 return {grupo:raiz,malha:m,pose,comprimento:7.025*escala};
}
B.TUBARAO30={montar:tubarao,corpo:corpoT,pele:peleT};
function passagem(cen,p){
 const raiz=new T.Group();raiz.name='Canal de água funda';cen.g.add(raiz);
 const peixe=tubarao(raiz,cen.mat),t=p.t-PI/2;
 raiz.rotation.y=t;
 const espuma=new Forma(8873);
 for(const v of D){
   for(let j=0;j<4;j++){
     const d=.462+j*.066,z=.816-j*.719;
     const a=[v*d,.001,z],b=[v*(d+.123),.009,z-.328],c=[v*(d+.167),.002,z-.598],u=[v*(d+.037),.002,z-.32];
     espuma.cor(j%2?'c8f3de':aguas,0,.156).quad(...(v<0?[a,u,c,b]:[a,b,c,u]));
   }
 }
 const trilha=movel(cen,raiz,espuma,'Rastro');
 cen.ondaRecife=(relogio,b)=>{
   const s=cen.P.salas.at(-1),perto=s.ofi?.est==='carrega',livre=s.estado==='livre';
   const v=(relogio%7.31)/7.31,at=5.482-11.017*v;
   const mergulho=1-suave(0,.213,v)+suave(.674,.978,v);
   const z=.108*sin(TAU*v),h=.331+mergulho*2.349+(livre?2.43:0)+.046*sin(relogio*4.61);
   const [x,Z]=ponto(p,p.t,z,at);
   raiz.position.set(x,cen.M-h,Z);raiz.rotation.y=t+.062*sin(v*TAU);
   raiz.visible=h<2.628;peixe.pose(4.592*relogio,perto?1.16:.963);
   trilha.position.y=h+.036;trilha.visible=h<.961;
   cen.sinais.tubarao={x,y:cen.M-h,z:Z,h,t:v,largura:3.346,visivel:raiz.visible};
 };
}
// Botes de vela latina. Estações de proa a popa em metros.
// A embarcação varada nos recifes perdeu a pala nos gonzos.
function batel(F,j,roto=false){
 const perfil=[[-5.791,.064,.964],[-5.023,.728,.218],[-4.071,1.217,0],[-2.129,1.612,0],[.86,1.675,0],[3.18,1.455,0],[4.296,1.163,.184],[4.944,.966,.433]];
 const anel=perfil.map(([x,r,e])=>[[1.271,-1],[1.271,1],[1.166,1.02],[1.077,.984],[.973,.981],[.593,.998],[.523,.964],[.153,.913],[-.328,.665],[-.594,.13],[-.594,-.13],[-.328,-.665],[.153,-.913],[.523,-.964],[.593,-.998],[.973,-.981],[1.077,-.984],[1.166,-1.02]].map(([y,v])=>[x,y+e,r*v]));
 const tinta=roto?'625052':['285161','954635','296867'][j%3];
 const cores=[pauClaro,cedro,ouro,cedro,tinta,ouro,cedro,'483335','493031',breu];
 F.pele(anel,{cores:(j,i)=>[cores[min(i,18-i)]]});
 for(const v of D){
   const p=anel.map(e=>e[v>0?1:0]);
   F.cor(cedro).curva(p,.117,6);
   for(let i=1;i<p.length;i++){
     const [x,y,z]=p[i];
     if(i===3||i===4)continue;
     pau(F,cedro,[x,y-.062,z],[x,y+.318,z],.087,5);
     F.em(x,y+.339,z).cor(ouro).bola(.112,.077,.109,5,3).sai();
   }
   for(const y of [.406,.917])bloco(F,ferro,4.961,y,0,.164,.099,.854);
 }
 if(roto){
   F.cor('674336').lofa([[1.268,.231],[3.013,.169,.164,.144]],8);
   for(const v of D){
     F.em(.139*v+.132,2.917,0,.051,0,-.208*v);
     F.cor('b48050').chapa([[-.063,0],[.073,0],[.065,.517+.22*v]],.184);F.sai();
     cabo(F,[.106,2.876,0],[2.181*v,1.279,1.446*v],.317,.049);
   }
   F.em(-2.7,1.381,0,.007,.304,.016);bloco(F,cedro,0,0,0,5.218,.238,.213);
   for(let i=0;i<3;i++)bloco(F,'a9845d',i*.372,.008,0,.173,.274,.244);
   F.sai();
   return;
 }
 F.em(4.988,0,0,0,0,-.123);
 F.cor(cedro).chapa([[-.04,-.648],[.627,-.578],[.23,.722],[.042,1.071],[-.036,1.071]],.168);
 F.sai();
 // Mastro, antena oblíqua e a bainha de duas cores.
 F.em(-.511,0,0);
 F.cor(cedro).lofa([[1.247,.166],[6.769,.118],[8.113,.058]],7);
 for(let k=0;k<3;k++)F.cor(ouro,.284).lofa([[1.281+k*2.933,.189-k*.029],[1.442+k*2.933,.179-k*.028]],7);
 for(const v of D)cabo(F,[0,6.797,0],[3.692*v,1.277,1.233*v],.164,.032,linho);
 pau(F,pauClaro,[-4.13,3.724,.113],[2.279,9.171,.113],.091,6);
 const lona=(u,r)=>[mist(mist(-4.042,2.178,u),3.888,r),mist(mist(3.785,9.063,u),2.319,r),.178+.811*(1-r)*u*(1-u)*4+.56*r*(1-r)];
 for(let i=0;i<10;i++)for(let k=0;k<8;k++){
   const u=i*.1,v=k*.125,Q=[lona(u,v),lona(u+.1,v),lona(u+.1,v+.125),lona(u,v+.125)];
   F.cor(k===0||i===0||i===9?tinta:i===1||i===8?ouro:i%3?linho:'e2c094').quad(...Q);
   F.quad(...Q.reverse());
 }
 cabo(F,[3.89,2.322,.177],[4.051,1.352,.516],.096,.041);
 F.sai();
}
function naufragio(cen,F,p){
 // O recife cresce sobre um contraforte, em planos separados, aberto ao sul.
 F.cor('56616b').lofa([[-8.8,9.583,4.874],[-1.444,9.217,4.768],[-.335,8.694,4.228]],12);
 F.cor('c3a578').lofa([[-1.067,8.988,4.506],[-.045,8.363,4.288],[.094,7.976,3.864]],11);
 F.em(-2.161,.274,-.704,.51,-.194,-.134);
 batel(F,1,true);F.sai();
 // Gonzo ainda enrolado no toco da cana, com lascas no pau.
 F.em(4.428,.342,1.662,-.129,-.332,-1.179);
 F.cor('884535').chapa([[-.184,-1.372],[.943,-1.372],[.859,-.615],[.301,.398],[.269,1.337],[-.184,1.487]],.221);
 bloco(F,'a36534',-.149,.071,0,.201,3.211,.231);
 for(const y of [-1.074,-.193,.791]){
   bloco(F,ferro,.032,y,0,.613,.093,.254);
   F.em(.137,y,.119).cor(ouro).bola(.066,.046,.051,6,3).sai();
 }
 for(let j=0;j<3;j++)pau(F,'e6c089',[.357+j*.164,-.589,.114],[.216+j*.18,-1.26,.122],.022);
 F.sai();
 for(let i=0;i<13;i++){
   const t=i*.316+.142,x=6.951*cos(t),z=3.127*sin(t),h=.273+.482*sin(i*1.153)**2;
   F.em(x,h*.711,z,0,t*.818).cor(i%2?'b88159':'b78f71').bola(1.284,h,.949,7,4).sai();
   if(i%2===0)coralLeque(F,x,h*1.683,z,i);
   else esponjas(F,x,h*1.657,z,i);
   for(const d of D){
     F.em(x+.896*d,.107,z+.107,0,d*.62,-d*.317);
     F.cor(i%2?'337567':'3c7364').lofa([[-.247,.228],[.278,.189],[.737,.041]],6);F.sai();
   }
 }
}
function barco(cen,F,p){
 const q={...p};B.MARCOS.x30(cen,F,q);
 if(!q.montarNavio)return;
 const raiz=grupo(cen,F,'Quilha do navio de escolta'),nav=q.montarNavio(raiz);
 cen.navio={raiz,nav,q};
 if(cen.P.andar===2){
   // Aro escuro e reflexão dourada da moeda contra a água. Mantém-se o cunho.
   const m=cen.mat.clone();
   m.onBeforeCompile=s=>{
     cen.mat.onBeforeCompile(s);
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
       'outgoingLight+=vec3(2.81,1.092,.089)*smoothstep(.29,.91,vColor.r)*(.41+.544*abs(normal.z));\n#include <opaque_fragment>');
   };
   m.customProgramCacheKey=()=>'tributo-do-cais';
   nav.moeda.material=m;
 }
 if(cen.P.andar){
   const f=new Forma(129),o=q.romao;
   f.em(o.x,o.y,o.z,0,.54);
   const traje=habitante(f,'romao',0,true);f.sai();
   for(const [i,p] of q.tripulacao.entries()){
     f.em(p.x,p.y,p.z,0,[-.613,1.296,1.512,2.143][i]);habitante(f,i===2?'pratico':'marinheiro',i);f.sai();
   }
   movel(cen,nav.grupo,f,'Romão');
   cen.navio.mao=braco(cen,nav.grupo,q,traje);
   cen.navio.mao(q.pega,0,0);
   if(cen.P.andar===2){
     const raiz=grupo(cen,F,'Dorso de Vorugalath');
     const corpo=B.VORUGALATH30?.montar(raiz,cen.mat);
     cen.guardiao={corpo,raiz};
     cen.pressaoNaAgua=espumaDoLeme(cen,F);
   }
 }
}
function embarcacao(cen,F,p){
 const b=cen.P.bacia,a=cen.P.andar;
 if(p.k==='canal'){
   const u=b.cobranca,q={...u},H=p.d*.5;
   F.em(-.5,0,H-13.391);barco(cen,F,b.escolta);F.sai();
   F.em(8.5,u.y-p.y,H-2.39);
   B.MARCOS.x30(cen,F,q);
   ponteDeServico(cen,F,{...u,d:4.436,recuo:u.recuo+.172});
   bloco(F,'3d5260',0,-9.119,0,7.623,2.038,4.664);
   if(q.cobrador)gente(cen,F,q.cobrador.x,0,q.cobrador.z,1.234,'pirata',1);
   F.sai();
   passagem(cen,b.tubarao);
 }else barco(cen,F,p);
 cen.navegar=(t,b,dt)=>{
   if(cen.ondaRecife)cen.ondaRecife(t,b);
   const n=cen.navio;
   if(!n)return;
   if(a===2)tributo(cen,b||{},b?.t??t);
   else {
     n.raiz.position.y=cen.M;n.nav.girar(.187*sin(1.463*t));
     if(n.mao)n.mao(n.q.pega,0,0);
   }
 };
}
// O casco continua os vértices reais do convés. Cabos, escadas de prático,
// portinholas e dois mastros são montados pelo lado de fora da amurada.
function costado(F,x,w,h,al){
 if(w<1.288)return;
 F.em(x,0,0);
 const n=max(1,round(w/2.34));
 for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5);
   bloco(F,'6c3725',x,-1.068,-.251,1.097,1.009,.374);
   bloco(F,'241e2d',x,-1.061,-.038,.814,.721,.115);
   bloco(F,ouro,x,-1.414,.036,.867,.052,.077);
   F.em(x,-.688,.273,-.218);bloco(F,'9c5937',0,0,0,1.089,.106,.772);F.sai();
   for(const v of D)bloco(F,ferro,x+v*.337,-.586,.611,.072,.096,.131);
 }
 if(abs(al)<.257&&w>6.488){
   // O peso vai à sapata do lado de fora e daí à cinta do costado.
   const W=w*.411;
   bloco(F,cedro,0,-.874,.347,1.61,.361,1.518);
   pau(F,'65392c',[0,-3.001,-.627],[0,-.947,.926],.209,6);
   F.cor(cedro).lofa([[-.996,.228,.228,0,.798],[3.546,.211,.211,0,.798],[10.16,.132,.132,0,.798]],8);
   pau(F,pauClaro,[-W,8.946,.761],[W,8.946,.761],.142);
   pau(F,ouro,[-W*.789,4.061,.947],[W*.789,4.061,.947],.094);
   for(const v of D){
     const x=W*v;
     cabo(F,[x,.158,.231],[0,8.976,.807],.243,.055,linho);
     cabo(F,[x,.158,.231],[0,4.294,.835],.347,.052,linho);
     for(let j=1;j<6;j++){
       const y=4.297+j*.465;
       pau(F,linho,[x*(1-y/8.933),y,.529],[x*(1-y/8.933)*.398,y,.676],.024);
     }
   }
   const q=(u,v)=>[(u-.5)*2*W*(1-.216*v),8.967-4.923*v,.872+.051*v+3.311*v*(1-v)+.242*u*(1-u)];
   for(let j=0;j<9;j++)for(let i=0;i<7;i++){
      const u=j/9,v=i/7,R=[q(u,v),q(u+1/9,v),q(u+1/9,v+1/7),q(u,v+1/7)];
      F.cor(i===6||!i||!j||j===8?'145b66':j===4?ouro:j%2?'ffe39b':'e1c397').quad(...R);
      F.quad(...R.reverse());
   }
 }
 F.sai();
}
function embarcados(F,j){
 F.em(-3.344,1.271,0,0,-1.467);
 habitante(F,'pratico',j);
 // Astrolábio de bordo na mão do piloto.
 F.em(.457,1.232,.475,PI/2);
 aro(F,ouro,0,0,0,.236,.038,12);
 pau(F,ouro,[-.236,0,0],[.236,0,0],.024);
 pau(F,ouro,[0,0,-.236],[0,0,.247],.024);
 F.sai().sai();
 for(const v of D){
   F.em(1.476,1.271,v*.726,0,v>0?0:PI);
   habitante(F,'marinheiro',j+(v>0?2:0));
   pau(F,pauClaro,[.296,.958,.166],[1.529,-1.311,3.112],.061);
   F.cor(cedro).curva([[1.343,-1.005,2.761],[1.529,-1.311,3.112],[1.716,-1.637,3.463]],[.081,.192,.161],6,{ach:.37});F.sai();
 }
 for(const v of D)barrica(F,3.136,1.271,.512*v,.981);
}
function comboio(cen,F,p){
 const perto=p.k==='vela';
 const barcos=perto?[[.486,0,.038,1.059]]:[[-12.996,-2.48,.123,1.077],[.625,4.361,.051,.944],[14.6,-2.274,-.229,.852]];
 for(const [j,[x,z,t,e]] of barcos.entries()){
   F.em(x,cen.nivel-p.y,z,0,t,0,e);
   const g=grupo(cen,F,perto?'Barca dos pilotos':'Batel da escolta'),f=new Forma(721+j);
   batel(f,j);embarcados(f,j);
   const m=movel(cen,g,f,'Vela latina e pilotos');
   cen.frotas.push({g,m,j,perto,x:g.position.x,z:g.position.z,t:p.t+t});F.sai();
 }
}
function docas(cen,F,p){
 const k=p.k;
 if(k==='cais'){
   F.em(5.846,0,-1.164);guindaste(cen,F,p);F.sai();
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)fardo(F,-5.542-i*1.373,0,-.623+j*1.423,1.242,i+j);
   for(const v of D){
     F.em(-6.748+v*3.868,0,-1.361);
     poste(F,0,0,0,4.517);F.sai();
   }
   cabo(F,[-10.616,4.512,-1.361],[-2.88,4.512,-1.361],.486,.083,cedro);
   porFio(F,-10.616,-2.88,4.512,-1.361,.486,11);
   gente(cen,F,-4.374,0,2.749,.964,'arpoeiro',2);
   gente(cen,F,-2.544,0,3.072,-1.467,'marinheiro',3);
 }else if(k==='comando'){
   // Cartas costeiras e os dois sinais da passagem.
   bloco(F,cedro,0,.509,-.866,3.716,1.024,1.676);
   bloco(F,pauClaro,0,1.084,-.866,3.993,.184,1.937);
   bloco(F,linho,0,1.194,-.866,2.932,.041,1.643);
   for(let j=0;j<7;j++){
     const x=-1.289+j*.413,z=-.766+.371*sin(1.46*j);
     F.em(x,1.219,z).cor([verde,ouro,coral][j%3]).bola(.119,.064,.071,6,3).sai();
   }
   gente(cen,F,-.511,0,.653,PI,'pratico',1);
   gente(cen,F,.786,0,-2.329,-.127,'marinheiro',2);
   for(const v of D){
     F.em(v*4.328,0,-.137);F.cor(cedro).lofa([[0,.217],[5.322,.143]],7);
     pau(F,pauClaro,[-1.501,4.863,0],[1.517,4.863,0],.072);
     for(let i=0;i<6;i++)bloco(F,[verde,'9d392e',ouro][(i+1+v)%3],i*.429-1.067,3.902,.013,.429,1.901,.094);
     F.sai();
   }
 }else{
   for(const v of D){
     for(let i=0;i<5;i++)aro(F,'d9a261',v*5.179,.064+i*.101,-1.873,.788+.166*sin(i),.067,16);
     gente(cen,F,v*2.64,0,1.428,-v*.298,'arpoeiro',v+1);
   }
   // Equipamento de manobra recolhido antes da tempestade.
   for(let i=0;i<4;i++)bloco(F,i%2?linho:'ead4a3',0,.166+i*.281,-2.727,5.672,.302,1.126);
   for(const v of D)bloco(F,cedro,v*1.814,.551,-2.747,.193,1.301,1.256);
 }
 for(const v of D){
   F.em(v*(p.w/2-.192),0,0,0,v*PI/2);barreira(F,p.d-.319,.927,false);F.sai();
   F.em(v*2.243,0,p.d/2-.194);
   poste(F,0,0,0,2.16);
   F.em(0,2.462,0);lume(F,.197);F.sai().sai();
 }
 F.em(0,0,-p.d/2+.177,0,PI);barreira(F,p.w-.42,.807,false);F.sai();
}
function polvo(F,j){
 F.em(0,.349,-.019,-.21);
 F.cor(j===1?'248e94':'705590',0,.262).lofa([[-.387,.194,.167],[-.071,.296,.302],[.177,.343,.316],[.428,.183,.201],[.51,.081,.074]],8);
 for(const v of D){
   F.em(.16*v,-.123,.269).cor('a1f6e8',0,1.371).bola(.111,.118,.064,7,4).sai();
   F.em(.169*v,-.132,.32).cor(breu).bola(.064,.024,.032,6,4).sai();
 }
 F.sai();
 for(let i=0;i<8;i++){
   const t=i*TAU/8,h=.152*cos(t+j);
   F.em(0,0,0,0,t);
   F.cor(j===1?'2b8c95':'995f87',0,.331).curva([[0,.169,.069],[0,.061,.234],[.041,-.089,.411],[.109,-.249+h,.473],[.261,-.244+h,.466],[.286,-.081+h,.398]],[.086,.096,.083,.072,.047,.022],5);
   F.em(.173,-.243+h,.483).cor('78efc6',0,1.037).bola(.061,.056,.064,6,3).sai().sai();
 }
}
function faroleiros(cen,F,p,q){
 // A régua de maré fica na borda da plataforma do farol.
 const y=cen.nivel-p.y;
 for(let i=0;i<3;i++){
   const x=2.894*(i-1);
   F.em(x,y,8.658+.728*sin(i),0,.387*(i-1));
   const g=grupo(cen,F,'Base do farol'),f=new Forma(317+i);
   polvo(f,i);
   cen.fauna.push({i,m:movel(cen,g,f,'Polvo-Lanterna')});F.sai();
 }
 F.em(0,0,4.778);
 placa(F,3.561,2.236,0,.074,.336,'9b8a78',.492);
 for(const v of D){
   poste(F,v*1.441,0,1.223,1.589);
   F.em(v*1.441,1.879,1.223);lume(F,.211,true);F.sai();
 }
 gente(cen,F,.055,.074,.679,-.419,'pratico',1);F.sai();
}
function rumoDaFrota(cen,t,b){
 const M=cen.M,mar=cen.sinais.mare,marcha=cen.marcha||0;
 for(const o of cen.frotas){
   const d=o.perto?0:marcha*(1.64+.18*o.j);
   o.g.position.set(o.x-d*cos(o.t),M+.083*sin(1.66*t+o.j),o.z+d*sin(o.t));
   o.m.rotation.x=sin(1.413*t+o.j)*.062;
   o.m.rotation.z=.017*cos(1.577*t+o.j);
 }
 for(const {m,i} of cen.fauna){
   const q=mar.pressao?1.52:1;
   m.position.y=M-cen.nivel+.093+.088*sin(2.653*t+i)*q;
   m.rotation.y=.138*q*sin(t*2.54+i);
   m.rotation.x=.091*q*sin(t*2.844+i);
 }
}
// Movimento do tributo no referencial da escolta até a soltura.
// O cotovelo resolve dois segmentos rígidos até o pulso. O polegar
// e o indicador seguram o aro pelas duas faces livres da fresta.
const vetor=(x,y,z)=>new T.Vector3(x,y,z),V=p=>vetor(p.x,p.y,p.z);
function braco(cen,g,q,traje){
 const O=V(q.ombro),alto=vetor(0,1,0),L=.333,R=.342;
 function manga(j,h){
   const f=new Forma(882+j);
   f.cor(traje.casaco,0,.134).lofa([[-.054,.121],[h*.653,.105],[h+.028,j?.079:.101]],7);
   if(j)f.cor(ouro,.127,.217).lofa([[h-.071,.092],[h-.024,.088]],7);
   return movel(cen,g,f,j?'Manga e punho':'Braço do capitão');
 }
 const A=manga(0,L),B=manga(1,R),f=new Forma(348);
 f.em(0,.011,0).cor(traje.pele,0,.164).bola(.082,.067,.089,7,4).sai();
 f.cor(traje.pele,0,.189).curva([[.015,.019,.029],[.082,.004,.035],[.117,-.068,.044],[.089,-.085,.052]],[.041,.032,.024,.019],6);
 // Polpa do polegar na face +Z.
 f.cor(traje.pele,0,.198).curva([[.005,.013,.024],[.021,-.006,.117],[.066,-.078,.152]],[.043,.029,.024],6);
 const H=movel(cen,g,f,'Mão de Romão');
 return (moeda,fecho,solta)=>{
   const C=V(moeda).add(vetor(-.081,.152+.031*(1-fecho),-.106));
   if(solta)C.lerp(vetor(8.463,3.798,1.664),solta);
   const u=C.clone().sub(O),d=u.length();u.normalize();
   const p=vetor(.869,-.446,-.262);p.addScaledVector(u,-p.dot(u)).normalize();
   const x=(L*L-R*R+d*d)/(2*d);
   const E=O.clone().addScaledVector(u,x).addScaledVector(p,sqrt(max(0,L*L-x*x)));
   A.position.copy(O);A.quaternion.setFromUnitVectors(alto,E.clone().sub(O).normalize());
   B.position.copy(E);B.quaternion.setFromUnitVectors(alto,C.clone().sub(E).normalize());
   H.position.copy(C);H.rotation.set(-solta*.591,.16*solta,-.517*solta);
   cen.sinais.braco={ombro:O,cotovelo:E,pulso:C,trechos:[E.distanceTo(O),E.distanceTo(C)],abertura:d};
 };
}
const gravidade=9.81,atraso=.653;
function localParaMundo(p,h,x,y,z){
 const [X,Z]=ponto(p,p.t,z,x);
 return vetor(X,h+y,Z);
}
function animarMoeda(cen,r){
 const {nav,q,mao}=cen.navio,m=nav.moeda;
 const sobe=suave(.112,.364,r),traz=suave(.364,atraso,r),larga=suave(atraso,atraso+.346,r);
 const p=V(q.pega);p.y+=.24*sobe;p.lerp(q.soltura,traz);
 mao(p,suave(0,.107,r),larga);
 const voa=max(0,r-atraso);
 let agua,atingiu=false,entrada=0;
 if(r<atraso){
   m.position.copy(p);m.rotation.set(0,0,0);m.visible=true;
   cen.solta=null;
 }else{
   // A matriz do navio é a única origem da posição e da velocidade.
   if(!cen.solta){
     const direcao=vetor(1.82,2.08,4.18),v=direcao.length();
     const origem=nav.grupo.localToWorld(V(q.soltura));
     // Se a apresentação avançou direto ao último quadro, repõe a cota de soltura.
     origem.y=cen.M+3.12+q.soltura.y;
     cen.solta={origem,vel:velocidadeNoMundo(nav.grupo,direcao,v)};
   }
   const {origem,vel}=cen.solta;
   entrada=(vel.y+sqrt(vel.y*vel.y+2*gravidade*(origem.y-cen.M)))/gravidade;
   const u=min(voa,entrada);
   const ponto=origem.clone().addScaledVector(vel,u);ponto.y-=gravidade*u*u*.5;
   atingiu=voa>=entrada;
   agua=ponto.clone();m.position.copy(nav.grupo.worldToLocal(ponto));
   // A moeda chega a Y da superfície e some sob a ondulação.
   m.rotation.set(-3.15*u,7.36*u,1.93*u);m.visible=!atingiu;
 }
 const mundo=agua||m.getWorldPosition(vetor());
 cen.sinais.moeda={voa,entrada,atingiu,mundo,visivel:m.visible,local:m.position.clone()};
 return {contato:atingiu?voa-entrada:-1,mundo};
}
function velocidadeNoMundo(g,d,v){return d.transformDirection(g.matrixWorld).multiplyScalar(v);}
// A cena de X30 recebe o relógio que o próprio jogo usa até mostrar o resultado.
// A vitória mostra 3,67 s do movimento em 1,54 s reais. A trajetória usa 9,81 m/s².
B.MARE30=new WeakMap();
function tributo(cen,b,t){
 const s=cen.P.salas.at(-1),e=s.ofi,p=cen.P.bacia.escolta;
 if(e)B.MARE30.set(e,b);
 const j=window.jogo,noPalco=j?.pal?.cen===cen&&j.b===b;
 const venceu=b.fim==='vitoria';
 const fim=venceu?(noPalco?j.fimT||0:max(0,(s.fimT||0)-5.2)):0;
 const r=lim(fim,0,1.54)*2.384;
 const n=cen.navio,g=cen.guardiao;
 n.raiz.position.set(p.x,cen.M+3.12,p.z);
 const moeda=animarMoeda(cen,r);
 const recuo=moeda.contato;
 const Q=1-suave(0,.928,recuo),baixa=suave(.119,1.024,recuo);
 const marcha=suave(1.019,1.576,recuo),livre=suave(.75,1.173,recuo);
 const M=cen.M,eleva=M+3.12*Q;
 const ataque=acaoDaBaia(e,t),l=cen.sinais.mare.pressao?1:0;
 const leme=(1-livre)*(.023+.047*l)*sin(2.43*t)+.227*livre*sin(3.836*r);
 n.raiz.position.copy(localParaMundo(p,eleva,-1.798*marcha,0,.114*marcha));
 g.raiz.position.set(p.x,eleva-1.08-.673*suave(.93,1.55,recuo),p.z);
 n.nav.girar(leme);n.raiz.updateMatrixWorld(true);g.raiz.updateMatrixWorld(true);
 const olho=g.raiz.worldToLocal(moeda.mundo.clone());
 const al=vetor(8.094,5.081,1.547).lerp(olho,suave(.136,.609,r));
 const pose={tempo:t,respira:.5+.5*sin(1.957*t),nadadeiras:1.329*t,baixa,olhar:al,
   avanco:ataque.avanco,boca:ataque.boca,giro:ataque.giro,pressao:ataque.pressao};
 const partes=g.corpo?.pose(pose);
 g.raiz.updateMatrixWorld(true);
 cen.marcha=marcha;
 cen.sinais.rito={fim,r,Q,leme,baixa,marcha,eleva,apoio:g.raiz.position.y,ataque,pose};
 cen.pressaoNaAgua(e,s,partes,ataque,t,moeda,vigorDoLeme(l,livre,leme));
 if(venceu&&noPalco&&j.est!=='nexus'&&!j.pal.cam.fixa)quadroDaPopa(cen,j.img.cam,fim);
}
function vigorDoLeme(l,livre,leme){return .277+.433*l+.331*livre+.246*abs(leme);}
// Nenhuma mudança de protótipo ou de estado da câmera de jogo.
// Só a câmera de renderização do andar vitorioso, após o quadro normal do palco.
function quadroDaPopa(cen,c,t){
 cen.focoMar.value.w=0;
 const p=cen.P.bacia.escolta,u=suave(.081,.529,t),v=suave(.398,.929,t),w=suave(.862,1.393,t);
 const lente=(a,b,d,e)=>vetor(...a).lerp(vetor(...b),u).lerp(vetor(...d),v).lerp(vetor(...e),w);
 const olho=lente([9.428,7.932,4.021],[12.691,9.101,8.636],[18.813,8.752,14.394],[15.736,8.628,18.026]);
 const alvo=lente([8.372,7.069,1.668],[10.417,6.934,2.198],[12.113,3.367,4.624],[5.933,4.568,.811]);
 const pos=q=>localParaMundo(p,cen.M,q.x,q.y,q.z);
 c.position.copy(pos(olho));c.lookAt(pos(alvo));
 c.fov=43.321+7.669*u+7.146*w;c.updateProjectionMatrix();c.updateMatrixWorld();
 cen.sinais.tomada={olho,alvo,fov:c.fov};
}
// A preparação do golpe enche o jato e leva a ondulação ao bordo.
// A única fonte de tempo, posição e orientação do ataque é a criatura de jogo.
function acaoDaBaia(e,t){
 const est=e?.est,id=e?.g?.id,g=e?.g,parado=est==='quebrado'||est==='cai';
 const carga=est==='carrega'?lim(e.t/g.carga,0,1):0;
 const ativo=est==='bate'||est==='sopra',espera=est==='recupera';
 const fase=ativo?lim(e.t/(g.dura||g.corre||.16),0,1):0;
 const pulso=ativo?1:espera?1-suave(0,min(.372,g.rec),e.t):suave(.015,.931,carga);
 const jato=parado?0:ativo?1:suave(.366,.627,carga);
 const avanco=(id==='empurrao'?.98:id==='chave'?.606:.492)*pulso;
 const giro=id==='chave'?pulso:0,boca=id==='mangueira'?pulso:pulso*.821;
 const pressao=id==='valvula'?pulso:0;
 const onda=ativo?1:suave(.498,.993,carga);
 const yaw=e?.aviso?.yaw??e?.yaw??0;
 return {est,id,carga,ativo,fase,jato,onda,avanco,giro,boca,pressao,yaw};
}
function espumaDoLeme(cen,F){
 // A malha tem capacidade fixa. Não há geometria descartável por quadro.
 const p=cen.P.bacia.escolta,geo=new T.BufferGeometry();
 const pos=new T.BufferAttribute(new Float32Array(3300*3),3),cor=new T.BufferAttribute(new Float32Array(3300*3),3);
 geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));geo.setAttribute('color',cor.setUsage(T.DynamicDrawUsage));
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.868,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const m=new T.Mesh(geo,mat);m.name='Onda da baía';m.frustumCulled=false;m.renderOrder=1;cen.g.add(m);
 const praia=B.rgb('b9f5e7'),turq=B.rgb('36cdca'),frio=B.rgb('267a8d'),fraco=B.rgb('76b6b7');
 let n=0;
 function vert(p,c){pos.setXYZ(n,p.x,p.y,p.z);cor.setXYZ(n,c[0],c[1],c[2]);n++;}
 function face(a,b,c,d,k){vert(a,k);vert(b,k);vert(c,k);vert(a,k);vert(c,k);vert(d,k);}
 function onda(o,r,w,t,e=1){
   const q=(u,j)=>vetor(o.x+j*r*sin(u),o.y+.055+.034*sin(9*u+t),o.z+j*r*cos(u));
   for(let i=0;i<22;i++){
     const a=TAU*i/22+t,d=a+(.162+.076*sin(i*2.332))*e;
     if(i%4===1)continue;
     face(q(a,1),q(d,1),q(d+.019,1+w/r),q(a+.069,1+w*.168/r),i%3?praia:turq);
   }
 }
 function sopro(boca,dir,o,a,t){
   const q1=boca.clone().addScaledVector(dir,boca.distanceTo(o)*.528);
   let anterior;
   for(let i=0;i<13;i++){
     const v=a.jato*i/12,u=1-v;
     const c=boca.clone().multiplyScalar(u*u).addScaledVector(q1,2*u*v).addScaledVector(o,v*v);
     const D=q1.clone().sub(boca).multiplyScalar(u).addScaledVector(o.clone().sub(q1),v).normalize();
     const A=vetor(0,1,0).cross(D).normalize(),B=D.clone().cross(A).normalize(),s=[];
     const sinal=a.id==='mangueira'?.233:.341;
     for(let j=0;j<7;j++){
       const h=j*TAU/7+.671*v;
       const r=a.jato*(sinal+.117*v+.053*sin(26*v-12.1*t+j));
       s.push(c.clone().addScaledVector(A,r*cos(h)).addScaledVector(B,r*sin(h)));
     }
     if(i)for(let j=0;j<7;j++)face(anterior[j],anterior[(j+1)%7],s[(j+1)%7],s[j],j===0||j===4?praia:j%2?frio:turq);
     anterior=s;
   }
 }
 function rastro(e,s,o,a,t){
   // Partindo do centro da crista, o menor parâmetro positivo é a
   // primeira interseção com o polígono convexo do convés.
   const alvo=vetor(e.x,e.y,e.z),dx=o.x-e.x,dz=o.z-e.z,d=hypot(dx,dz);
   let l=1;
   for(const f of s.f.pl){
     const k=dx*f.nx+dz*f.nz;
     if(k>.000001)l=min(l,(f.d-e.x*f.nx-e.z*f.nz)/k);
   }
   const u=dx/d,v=dz/d,D=d*l,heroi=B.FOCO.value;
   const borda=vetor(e.x+D*u,s.y,e.z+D*v);
   const caminho=(q,y,w)=>vetor(e.x+u*q+v*w,y,e.z+v*q-u*w);
   // Traço ténue de espuma quebrada. Mantém a altura efetiva da plataforma.
   const p=(q,w)=>{
     const a=caminho(q,0,w);a.y=cen.P.altura(a.x,a.z)+.024;return a;
   };
   for(let i=0;i<38;i++){
     const q=D*(i+(t*1.621)%1)/38;
     if(q<max(.252,D*(1-a.onda))||q>D-.36)continue;
     const h=p(q,0);
     if(hypot(h.x-heroi.x,h.z-heroi.z)<1.613)continue;
     if(i%5===3)continue;
     const w=.029+.042*sin(i*2.168),x=.029*cos(q*1.11-2*t);
     const z=min(.777,D/42)*(.642+.32*sin(i*1.326-2*t));
     face(p(q,x-.009),p(q+z*.34,x-w),p(q+z,x+.009),p(q+z*.377,x+.051),fraco);
   }
   // Ondas curtas em mar aberto e subida pela borda, em faixas de cores frias.
   for(let i=0;i<9;i++){
     const q=(i+(t*2.214)%1)/9;
     if(q>suave(.016,.621,a.onda))continue;
     const x=mist(d,D+1.545,q),w=.643+1.06*q+.197*sin(i*1.528+t*3);
     const y=cen.M+.066+.186*sin(q*25.132-t*3.2)**2;
     const franja=(u,k)=>caminho(x+.483*u*u+k+.104*sin(3.81*u+3.2*t),y+.09*(1-u*u)+.139*sin(u*7.26+2.1*t)-.316*abs(k),w*u);
     for(let j=0;j<7;j++){
       const v=j/3.5-1,U=v+1/3.5;
       face(franja(v,0),franja(v,.224),franja(U,.224),franja(U,0),turq);
       if((j+2*i)%4)face(franja(v,-.091),franja(v,0),franja(U,0),franja(U,-.091),praia);
     }
   }
   const maximo=suave(.532,.883,a.onda);
   for(let i=0;i<14;i++){
     const q=i/14,v=(i+1)/14;
     if(q>maximo)continue;
     const k=(q,z)=>caminho(D+1.739*(1-q*q),mist(cen.M,s.y+.317,q),z*(1.01-q*.763)+.094*sin(q*14-t*4));
     face(k(q,-1),k(q,1),k(v,1),k(v,-1),i%3?turq:praia);
   }
   cen.sinais.onda={borda,alvo,D,l,largura:.191};
 }
 return (e,s,partes,a,t,moeda,vigor)=>{
   n=0;cen.sinais.onda=null;
   const M=cen.M;
   const popa=cen.navio.nav.grupo.localToWorld(vetor(11.514,0,.923));popa.y=M;
   onda(popa,1.182+.541*vigor,.234*vigor,t*.821);
   if(cen.solta&&moeda.contato<0){
     // Reflexo breve do aro na trajetória real, afinando para trás.
     const {origem,vel}=cen.solta,{voa}=cen.sinais.moeda;
     const q=(x,d)=>{
       const u=max(.001,voa-x);
       const k=origem.clone().addScaledVector(vel,u);k.y-=gravidade*u*u*.5;
       return k.addScaledVector(vetor(vel.z,0,-vel.x).normalize(),d);
     };
     if(voa>.036){
        face(q(.008,-.066),q(.008,.079),q(.032,.041),q(.049,-.006),[2.217,.318,.016]);
        face(q(.003,-.028),q(.002,.046),q(.017,.039),q(.029,.003),[3.336,1.679,.327]);
     }
   }
   if(moeda.contato>=0&&moeda.contato<1.266){
     onda(moeda.mundo,.061+moeda.contato*2.551,.163,.153*t);
     onda(moeda.mundo,.037+moeda.contato*1.686,.109,.633*t);
   }
   if(partes&&a.jato>.008){
     const g=cen.guardiao.raiz;
     const boca=g.localToWorld(V(partes.boca)),dir=V(partes.direcao).transformDirection(g.matrixWorld);
     const o=localParaMundo(p,M,13+.412*cos(a.yaw),0,8+.292*sin(a.yaw));
     sopro(boca,dir,o,a,t);
     if(a.onda>.016){onda(o,1.311,.294,t*.662);rastro(e,s,o,a,t);}
     cen.sinais.jato={boca,dir,o};
   }else cen.sinais.jato=null;
   geo.setDrawRange(0,n);m.visible=n>0;
   pos.needsUpdate=cor.needsUpdate=true;
 };
}
function instalar(cen,F,p){
 const k=p.k,a=cen.P.andar;
 F.em(p.x,p.y,p.z,0,p.t);
 if(k==='escolta'||k==='canal')embarcacao(cen,F,p);
 else if(k==='frota'||k==='vela')comboio(cen,F,p);
 else if(k==='recife')taverna(cen,F,p);
 else if(k==='destroco')naufragio(cen,F,p);
 else {
   alicerce(cen,F,p);
   if(k==='moeda'){
     const q={...p};B.MARCOS.x30(cen,F,q);balcao(cen,F,q);
   }else if(k==='escada')patamar(cen,F,p);
   else if(k==='guindaste')guindaste(cen,F,p);
   else if(k==='palacio')palacio(F,p);
   else if(k==='farol'||k==='fortim'||k==='torre'||k==='portao'){
     const q={...p,k:'vigia',tipo:k==='portao'?'torre':k};
     B.MARCOS.x30(cen,F,q);
     if(q.montarSinal){
       const m=q.montarSinal(grupo(cen,F,q.tipo));
       if(a===2&&q.tipo==='farol')faroleiros(cen,F,p,q);
       cen.vigias.push(Object.assign(m,{t:p.t}));
     }
   }else if(!a)pregao(cen,F,p);
   else if(a===2)docas(cen,F,p);
   else margemMarinha(cen,F,p);
 }
 F.sai();
}
function sala(cen,{s,F,K}){
 const P=cen.P,a=P.andar;
 L.esplanada(cen,s,K,pisos[a],a===2?3:5,estradas[a],pisos[a],a===2?3:5);
 lateral(cen,s,F,P.bacia.salas[s.id]);
 if(!s.id){
   const p=s.aoi;
   F.em(p.x,p.y,p.z,0,p.eixo);
   F.cor(ferro).lofa([[-.116,.724],[.166,.8],[.631,.562],[.781,.654]],8);
   bloco(F,pauClaro,0,.824,0,1.224,.159,.869);
   bloco(F,linho,0,.927,0,.837,.052,.604);
   for(const v of D)bloco(F,'ac8254',.421*v,.949,0,.119,.11,.724);
   concha(F,0,0,.627,.601,.207);F.sai();
 }else if(s.aoi&&!s.aoi.fonte&&s.tipo!=='tesouro'){
   const o=s.aoi;F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
   F.cor(ferro).lofa([[-.138,.723],[.269,.797],[.391,.533],[.979,.313],[1.271,.557]],8);
   F.cor(ouro,.43).lofa([[1.216,.571],[1.37,.476]],8);
   F.em(0,1.818,0);lume(F,.382,true);F.sai().sai();
   cen.chamas.push({x:o.x,y:o.y+1.822,z:o.z,k:'aoi',e:.688,sala:s.id,aoi:s});
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,0x89ffea);
 for(const [j,p] of s.props.entries()){
   if(p.solto)continue;
   const k=F.p.length;
   F.em(p.x,p.y,p.z,0,p.rot);
   objeto(F,p,j+3*s.id,a);
   if(p.t!=='arvore')caber(F,p,k);
   F.sai();
 }
}
B.CENARIOS.x30=class FendaSalgada extends B.CENARIOS.x30{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;this.sinais={pessoas:[]};
   this.mat=this.materialFundo;this.fase={value:new T.Vector3()};this.vigias=[];this.frotas=[];this.fauna=[];
   this.M=this.nivel-.32;this.vento=yaw(P.corr[0])+.582;
   ambiente(this);
   if(P.andar===2){
     // A única tomada sobre a moeda chega a menos de 3,4 m. O foco do
     // herói continua ativo no jogo. O fundo da baía tem uma cópia local.
     this.focoMar={value:new T.Vector4()};
     const antigo=this.mat.onBeforeCompile;
     this.mat.onBeforeCompile=s=>{antigo(s);s.uniforms.uFoco=this.focoMar;};
     this.mat.customProgramCacheKey=()=>'baia-da-riqueza';
   }
 }
 sala(q){sala(this,q)}
 ponte(c,i){corredor(this,c,i)}
 atualiza(dt,b){
   super.atualiza(dt,b);
   if(this.focoMar)this.focoMar.value.copy(B.FOCO.value);
   ciclo(this,b,dt);
   if(this.navegar)this.navegar(this.tempo.value,b,dt);
   if(this.P.andar===2)rumoDaFrota(this,this.tempo.value,b);
 }
 fundo(){
   const P=this.P,a=P.andar;
   for(const q of this.salas)textura(this,q,a);
   aguaLivre(this);
   const F=new Forma(P.semente+472);
   F.va=.063;
   costa(this,F);if(a===1)novaFalha(this,F);
   for(const p of this.lotes)if(p.i===undefined&&p.k!=='escada')instalar(this,F,p);
   this.serra=L.ancora(this,F);
   this.serra.name=['Distrito das Moedas','Recifes do sul','Baía da Riqueza'][a];
   this.serra.castShadow=true;
 }
};
})(window.BT,window.THREE);
