// Travessia das Terras Devastadas. PROPOSTA de cenário para Coluna, ato V.
// Eixos do lote em metros. Y0 é o piso pronto, +Z aponta para o visitante.
(function(B){
'use strict';
const {sin,cos,PI,hypot}=Math,H=PI/2,par=[-1,1],pt=(x,y,z)=>({x,y,z});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)), cor=(F,c)=>Array.isArray(c)?F.cor(...c):F.cor(c);
const linho='fff4d9',creme='e6d9be',giz='efe6d2',cal='d6c9b6',calcario='bab0a3',chuva='938d90',
  laje='676672',marmore='a5a0a0',xisto='504e5b',grafite='33303d',breu='1d1b26',sombra='262332',
  barro='b94632',ceramica='d65f33',terra='8b3534',rubro='a12638',vinho='641d32',
  madeira='865443',viga='613931',cedro='a86442',pinho='c78c59',couro='674336',erva='9d856a',
  ferro=['313142',.49],aco=['485369',.49],azul=['6682a6',.4],frio=['b6d7e8',.42],
  cobre=['ae6039',.43],latao=['dd9445',.39],ouro=['ffd27a',.38],fogo=['ffb14e',0,1.15],eter=['ffe9ab',0,2.05];
const ret=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const los=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const disco=(x,y,r,n=8)=>seq(n,i=>[x+r*cos((2*i+1)*PI/n),y+r*sin((2*i+1)*PI/n)]);
function unir(F,P,Q,sem=[]){
  for(let i=0;i<P.length;i++){
    const j=(i+1)%P.length;
    if(!sem.includes(i))F.quad(P[i],P[j],Q[j],Q[i]);
  }
}
// Extremos (e,d,b,t,-,+). Uma só tampa em cada junta entre sólidos.
function caixa(F,c,x,X,y,Y,z,Z,sem='b'){
  if(x>X)[x,X]=[X,x];
  const a=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],b=a.map(([u,v])=>[u,v,Z]);
  cor(F,c);unir(F,a,b,[...sem].map(k=>'bdte'.indexOf(k)));
  if(!sem.includes('-'))F.quad(...a.reverse());
  if(!sem.includes('+'))F.quad(...b);
}
function placa(F,c,P,z,Z,fundo=false,sem=[]){
  if(P.reduce((s,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-y*u;},0)<0){
    P=P.slice().reverse();sem=sem.map(i=>(2*P.length-i-2)%P.length);
  }
  const a=P.map(q=>[...q,z]),b=P.map(q=>[...q,Z]);
  cor(F,c);unir(F,a,b,sem);
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){
    if(!sem.includes('frente'))F.tri(b[i],b[j],b[k]);if(fundo)F.tri(a[k],a[j],a[i]);
  }
}
function horizontal(F,c,P,y,Y,fundo=false,sem=[]){
  F.em(0,y,0,-H);placa(F,c,P.map(([x,z])=>[x,-z]),0,Y-y,fundo,sem);F.sai();
}
function pino(F,x,y,z,r=.06,c=latao){placa(F,c,disco(x,y,r,6),z,z+.036);}
function anel(x,y,z,r,n){return seq(n,i=>{const a=(2*i+1)*PI/n;return [x+r*sin(a)/cos(PI/n),y,z+r*cos(a)/cos(PI/n)];});}
// Perfil contínuo especificado pela apótema. O material pertence à faixa anterior.
function perfil(F,x,z,A,n=10,sem='b',pouso=null){
  let P;
  for(const [y,r,c,v=x,u=z] of A){
    const Q=anel(v,y,u,r,n);
    if(P){cor(F,c);unir(F,P,Q,pouso?.(y,r)||[]);}
    else if(!sem.includes('b')){cor(F,A[1][2]);for(let i=2;i<n;i++)F.tri(Q[0],Q[i],Q[i-1]);}
    P=Q;
  }
  if(!sem.includes('t'))for(let i=2;i<n;i++)F.tri(P[0],P[i-1],P[i]);
}
function poste(F,c,x,y,z,r,h,n=8,sem='b'){perfil(F,x,z,[[y,r],[y+h,r,c]],n,sem);}
function piso(F,p,x,z,c=xisto){
  p.base=ret(0,0,2*x,2*z).map(([x,z])=>pt(x,-.31,z));
  p.ancoras={oeste:pt(-x,0,0),leste:pt(x,0,0),fundo:pt(0,0,-z)};
  p.soleira={...pt(0,0,z),largura:2*x};
  caixa(F,c,-x,x,-.31,0,-z,z,'');
}
// I · Terceira câmara do Aceite. O lado quente do reino fica para trás.
function pendao(F){
  const P=[[-.65,0],[0,-.39],[.65,0],[.65,2.46],[-.65,2.46]];
  placa(F,vinho,P,0,.054);
  placa(F,rubro,P.map(([x,y])=>[.94*x,1+(y-1)*.97]),.054,.096);
  placa(F,giz,P.map(([x,y])=>[.78*x,1+(y-1)*.87]),.096,.14);
  placa(F,ouro,los(0,1.18,.386,.736),.14,.18);
  placa(F,rubro,los(0,1.18,.278,.539),.18,.212);
  placa(F,linho,los(0,1.18,.135,.281),.212,.238);
  caixa(F,ferro,-.494,.494,2.084,2.207,.14,.249,'-');
  for(const s of par)pino(F,s*.37,2.148,.249,.061,ouro);
}
function fresta(F,x,y,z,s=1,acesa=false){
  F.em(x,y,z,0,0,0,s);
  const P=[[-.36,0],[.36,0],[.36,1.24],[0,1.59],[-.36,1.24]];
  placa(F,chuva,P,0,.074);
  placa(F,grafite,P.map(([a,b])=>[.75*a,.12+.809*b]),.074,.118);
  placa(F,acesa?fogo:breu,P.map(([a,b])=>[.314*a,.25+.642*b]),.118,.138);
  caixa(F,creme,-.46,.46,-.155,0,0,.224,'-t');
  F.sai();
}
function torre(F,x){
  const z=3.39,N=12;
  caixa(F,cal,x-.384,x+.384,7.658,9.361,1.18,1.5,'+-');
  perfil(F,x,z,[
    [0,2.18],[.61,2.18,laje],[.79,2.105,marmore],[1.13,2.105,chuva],[1.44,1.89,calcario],
    [2.54,1.89,marmore],[3.37,1.89,calcario],[4.2,1.89,cal],[5.08,1.89,calcario],[5.9,1.89,cal],
    [6.01,1.996,laje],[6.21,1.996,cobre],[6.27,1.89,grafite],[7.12,1.89,creme],[8.05,1.89,cal],
    [9.09,1.89,creme],[9.69,1.89,cal],[9.83,2.14,marmore],[10.06,2.14,creme],
    [10.21,2.01,laje],[11.15,2.01,cal],[12.11,2.01,creme],[12.37,2.01,giz],
    [12.37,2.32,viga],[12.59,2.32,grafite],[12.69,2.21,latao],
    [13.57,1.66,barro],[13.57,1.79,terra],[14.63,1.283,barro],[14.63,1.39,terra],
    [15.65,.88,ceramica],[15.65,.981,terra],[17.658,.165,barro],[17.813,.165,latao],
    [17.88,.269,ouroVelho],[18.096,.164,ouro],[18.096,.089,cobre],[18.728,.008,latao]
  ],N);
  // Face sudeste e sudoeste junto à parede ficam cegas. As seteiras têm verga e pingadeira.
  for(let i=-3;i<=3;i++){
    F.em(x,0,z,0,i*PI/6);
    if(i%2===0){
      fresta(F,0,3,1.89,.87);
      if(i===0){F.em(0,6.951,1.89);pendao(F);F.sai();}
      else fresta(F,0,7.26,1.89,.92);
    }else{
      placa(F,calcario,[[-.39,9.666],[-.13,8.081],[-.079,8.851],[.075,7.09],[.148,9.045],[.327,9.666]],1.89,1.903);
      for(const s of par)placa(F,chuva,[[s*.17,2.013],[s*.29,3.517],[s*.325,2.636],[s*.388,4.103],[s*.458,2.155]],1.89,1.904);
    }
    fresta(F,0,10.63,2.01,.93,i%2===0);
    F.sai();
  }
}
const ouroVelho=['d9893b',.36];
function capuz(F,p,x,y,z){
  // Bocal de bronze aberto embaixo. Suporte ligado ao pano de pedra pelo dorso.
  caixa(F,ferro,x-.147,x+.147,y+.35,y+.548,z,z+.65,'-b');
  p.lanternas.push(pt(x,y-.077,z+.65));
  perfil(F,x,z+.65,[
    [y-.149,.154],[y-.027,.287,eter],[y+.091,.287,fogo],[y+.091,.39,cobre],
    [y+.214,.39,latao],[y+.231,.36,ferro],[y+.338,.271,aco],[y+.35,.21,ferro]
  ],8,'');
}
function dentes(F,a,b,z,Z,n,s=1){
  const largura=(b-a)/n;
  for(let j=0;j<n;j++){
    const u=a+j*largura+largura*.225,v=u+largura*.55;
    caixa(F,cal,u,v,s,s+.751,z,Z,'bt');
    caixa(F,giz,u-.052,v+.052,s+.751,s+.91,z-.052,Z+.052,'');
  }
}
function pano(F,p){
  // Muramento lateral. Canais em cunha sob a chuva, cordões fendidos e cinta à altura dos olhos.
  const cores=[laje,chuva,marmore,calcario,cal,creme,calcario,marmore,laje,giz];
  const Y=[0,.75,1.164,2.72,4.31,5.9,7.2,8.49,9.12,9.38,9.6];
  for(const s of par){
    for(let j=0;j<cores.length;j++){
      const a=Y[j],b=Y[j+1];
      caixa(F,cores[j],2.2*s,12.4*s,a,b,-4.9,1.18);
      for(const x of [5.13,7.12,10.84]){
        caixa(F,j===3?calcario:cores[j],x*s-.32,x*s+.32,a,b,-4.986,-4.9,'+b');
      }
    }
    for(const i of [0,1,2]){
      const x=s*(9.545+.687*i);
      placa(F,calcario,[[x-.334,8.381],[x-.103,6.103-i*.371],[x+.02,7.19],[x+.146,4.57-i*.527],[x+.225,7.792],[x+.3,8.381]],1.18,1.194);
    }
    contraforte(F,s);
    capuz(F,p,s*10.813,9.113,1.18);
    caixa(F,calcario,2.2*s,12.4*s,9.6,10.251,.73,1.108);
    dentes(F,s===1?2.2:-8.5,s===1?12.4:-2.2,.73,1.103,s===1?7:4,10.251);
    if(s<0)dentes(F,-12.4,-11.39,.73,1.18,1,10.251);
    torre(F,s*6.86);
  }
  for(const [a,b] of [[-12.4,7.77],[9.29,12.4]]){
    caixa(F,laje,a,b,9.6,10.48,-4.9,-4.54);
    caixa(F,calcario,a,b,10.48,10.66,-4.978,-4.49);
  }
}

function contraforte(F,s){
  for(const [a,b,c,d] of [[0,.63,laje,.52],[.63,1.163,marmore,.44],[1.163,5.582,calcario,.35],[5.582,5.811,creme,.411],[5.811,8.485,cal,.35],[8.485,9.002,giz,.463]]){
    apoioLateral(F,c,11.76*s,d,a,b,1.18,1.18+d);
  }
}
function apoioLateral(F,c,x,r,y,Y,z,Z){caixa(F,c,x-r,x+r,y,Y,z,Z,'-b');}

function servico(F,p){
  const x=8.53;
  for(const s of par){
    const u=x+.622*s;
    caixa(F,ferro,u-.078,u+.078,0,10.986,-5.51,-5.33,'bt');
    for(const y of [.43,3.438,6.634,9.177])caixa(F,aco,u-.077,u+.077,y,y+.165,-5.33,-4.9,'+-');
    caixa(F,latao,u-.087,u+.087,10.986,11.101,-5.53,-5.31,'');
    for(const y of [9.845,10.345])caixa(F,aco,u-.067,u+.067,y,y+.09,-5.33,-4.9,'+-');
    caixa(F,ferro,u-.067,u+.067,9.6,10.765,-4.9,-4.717);
    for(const y of [9.886,10.488])caixa(F,aco,s===1?x+.689:x-.76,s===1?x+.76:x-.689,y,y+.117,-4.888,-4.752,'ed');
  }
  for(let j=0;j<30;j++){
    const y=(j+1)*.32;
    caixa(F,j%4?madeira:pinho,x-.544,x+.544,y-.092,y,-5.49,j===29?-4.90:-5.36,j===29?'ed+':'ed');
  }
  p.escada={pe:pt(x,0,-5.89),degraus:30,passo:.32,desembarque:pt(x,9.6,-4.90),livre:1.088};
}
function artilharia(F,p){
  // Balista Selada. O arco deixa livre a merlatura e a pista de operação.
  F.em(-9.97,9.6,-.284);
  perfil(F,0,0,[[0,.536],[.22,.536,ferro],[.31,.386,cobre],[.66,.292,viga],[.846,.433,latao],[.951,.433,aco]],8,'bt');
  caixa(F,madeira,-.336,.336,.951,1.121,-.996,.832,'');
  caixa(F,ferro,-.127,.127,1.121,1.332,-.919,1.164);
  for(const s of par){
    const M=[[.127,.457],[.417,.49],[.902,.456],[1.465,.197],[1.886,-.281],[1.812,-.361],[1.352,.044],[.857,.302],[.37,.28],[.127,.245]];
    horizontal(F,cedro,M.map(([u,v])=>[s*u,v]),1.19,1.312,true,[9]);
    horizontal(F,linho,[[s*1.775,-.361+.037*.405/.46],[s*1.812,-.361],[s*.127,-.841],[s*.127,-.794]],1.234,1.264,true,[0,2]);
    perfil(F,.287*s,.463,[[1.312,.093],[1.58,.093,aco],[1.58,.057,latao],[1.651,.057,ouro]],8);
  }
  caixa(F,pinho,-.052,.052,1.332,1.446,-.769,1.56,'b+');
  horizontal(F,ferro,[[0,2.06],[.159,1.56],[-.159,1.56]],1.298,1.475,true);
  for(const s of par)caixa(F,vinho,.052*s,.137*s,1.34,1.437,-.693,-.339,s>0?'e':'d');
  placa(F,cobre,los(0,1.04,.265,.077),.832,.88);
  pino(F,0,1.04,.88,.067,fogo);
  F.sai();
  p.balista={pe:pt(-9.97,9.6,-.284),ponta:pt(-9.97,10.984,1.776),servente:pt(-9.97,9.6,-2.17),direcao:pt(0,0,1)};
}
function glifo(F,x,y,z,u){
  // O losango da guarda, ladeado pelos traços do Cinturão.
  F.em(x,y,z,0,0,0,u);
  placa(F,latao,los(0,0,.254,.424),0,.047);
  placa(F,vinho,los(0,0,.17,.295),.047,.088);
  placa(F,fogo,los(0,0,.077,.149),.088,.122);
  for(const s of par)placa(F,ouro,[[.19*s,.26],[.37*s,0],[.19*s,-.26],[.31*s,-.26],[.49*s,0],[.31*s,.26]],0,.062);
  F.sai();
}
function dente(F,x,y,z,r){
  cor(F,aco).pele([[y,.014],[y+.275,r],[y+.41,r*.713]].map(([v,a])=>[[x-a,v,z+a],[x+a,v,z+a],[x+a,v,z-a],[x-a,v,z-a]]),{t0:0});
}
function interior(F,p){
  // Câmara de registro, de triagem e de soltura. O vão é contínuo de ponta a ponta.
  caixa(F,marmore,-2.2,2.2,6.4,9.11,-4.90,1.18,'ed');
  caixa(F,laje,-2.2,2.2,9.11,9.38,-4.9,1.18,'ebd');
  caixa(F,giz,-2.2,2.2,9.38,9.6,-4.9,1.18,'ebd');
  for(const [i,z] of [-4.27,-1.14].entries()){
    caixa(F,ferro,-2.2,2.2,5.823,6.4,z-.186,z+.186,'ted');
    for(const lado of par){
      for(let k=-2;k<=2;k++){
        F.em(k*.772,6.105,z+.186*lado,0,lado<0?PI:0);glifo(F,0,0,0,.576);F.sai();
      }
    }
    const y=5.105+i*.082;
    for(let k=-4;k<=4;k++){
      const u=k*.487;
      dente(F,u,y,z,.133);
      caixa(F,ferro,u-.089,u+.089,y+.41,5.823,z-.089,z+.089,'bt');
    }
    caixa(F,cobre,-2.2,2.2,5.705,5.805,z+.089,z+.141,'-ed');
    for(const s of par){
      F.em(s*(i?4.15:3.06),0,-4.9,0,PI);fresta(F,0,2.21,0,.917,true);F.sai();
    }
  }
  // Pedra de identificação por fora do reino.
  F.em(0,0,-4.9,0,PI);
  placa(F,ferro,ret(0,7.561,4.351,.971),0,.091);
  for(let i=-1;i<=1;i++)glifo(F,i*1.427,7.561,.091,1.01);
  F.sai();
  p.internas=[pt(0,5.105,-4.27),pt(0,5.187,-1.14)];
}
function gaveta(F,p){
  // Divisão dos pilares em três montantes deixa um rasgo livre até o tambor.
  for(const s of par){
    const fora=s<0?'e':'d';
    const x=3.827*s;
    for(const [y,Y,c] of [[0,.669,laje],[.669,1.196,chuva],[1.196,3.038,calcario],[3.038,4.76,cal],[4.76,5.1,creme],[5.1,6.4,chuva],[6.4,8.04,calcario],[8.04,9.6,cal],[9.6,12.191,calcario]]){
      caixa(F,c,2.2*s,x,y,Y,1.18,2.09,'b'+(y<9.6?'-':''));
      caixa(F,ferro,2.566*s,x,y,Y,2.09,2.75,'b-+');
      caixa(F,c,2.2*s,x,y,Y,2.75,3.68,'b');
    }
    caixa(F,ferro,2.2*s,2.565*s,.151,10.896,2.09,2.133,'-');
    caixa(F,ferro,2.2*s,2.565*s,.151,10.896,2.706,2.75,'+');
    for(const [y,Y,c] of [[0,.568,laje],[.568,.914,marmore],[.914,4.65,xisto],[4.65,4.836,cobre],[4.836,5.1,ferro]]){
      caixa(F,c,2.25*s,2.634*s,y,Y,3.68,3.853,'b-');
    }
    placa(F,latao,ret(2.444*s,2.844,.091,3.295),3.853,3.904);
    mancal(F,s);
    capuz(F,p,s*3.434,5.94,3.68);
    for(const y of [8.662,10.327])glifo(F,s*(s>0?3.357:3.13),y,3.68,.746);
    // Mísula para o mancal fixo.
    caixa(F,aco,1.993*s,2.2*s,11.004,11.962,1.287,2.086,fora);
    caixa(F,cobre,1.938*s,1.993*s,11.181,11.814,1.638,2.186,fora);
  }
  caixa(F,grafite,-2.2,2.2,5.1,6.4,1.18,2.09,'de');
  caixa(F,cal,-2.2,2.2,6.4,9.6,1.18,2.09,'deb-');
  // Viga da grade com aparelho em arco rebaixado. As aduelas são as próprias faces.
  const arco=a=>6.573-(1.473/4.84)*a*a;
  for(const [z,Z,Y,c] of [[2.75,3.68,8.14,xisto]]){
    for(let j=-4;j<=4;j++){
      const a=(j-.5)/9*4.4,b=(j+.5)/9*4.4;
      placa(F,c,[[a,arco(a)],[b,arco(b)],[b,Y],[a,Y]],z,Z,true,j===4?[1,3]:[3]);
    }
  }
  for(let i=-4;i<=4;i++){
    const u=i/9*4.4;
    const x=u-.239,y=u+.239;
    const h=a=>arco(a)+.046;
    placa(F,i%2?creme:cal,[[x,h(x)],[y,h(y)],[y,h(y)+.585],[x,h(x)+.585]],3.68,3.861);
    placa(F,i%2?latao:fogo,los(u,h(u)+.286,.106,.141),3.861,3.91);
  }
  // Sigilo do Portão, visível a partir da Trilha da Cicatriz.
  placa(F,ferro,ret(0,7.58,4.386,.691),3.68,3.79);
  for(const i of [-2,-1,1,2])glifo(F,i*.849,7.583,3.79,.728);
  glifo(F,0,7.616,3.79,.84);
  // Parapeito contínuo da ronda, visível pelo vão entre os suspensores.
  caixa(F,chuva,-2.2,2.2,9.6,10.251,.73,1.108,'edb');
  caixa(F,calcario,-2.2,2.2,10.251,10.457,.73,1.108,'bt');
  caixa(F,giz,-2.2,2.2,10.457,10.637,.714,1.127,'');
  p.ronda.parapeito={...pt(0,10.637,.92),x:[-2.2,2.2],z:[.714,1.127]};
  caixa(F,creme,-3.827,3.827,12.191,12.548,1.18,3.68,'b');
  caixa(F,vinho,-3.827,3.827,12.548,12.699,1.18,3.68,'bt');
  caixa(F,creme,-3.894,3.894,12.699,12.907,1.098,3.759,'');
  dentes(F,-3.814,3.814,1.16,3.69,5,12.907);
  p.grade={frente:2.706,costa:2.133,batente:2.566,centro:pt(0,0,2.42),curso:5.10,largura:4.4,alt:5.51};
  p.eixo={...pt(0,11.46,1.97),raio:.45,raioMax:.593,vetor:pt(1,0,0)};
}
function mancal(F,s){
  caixa(F,ferro,2.75*s,3.637*s,11.071,11.783,3.68,3.816,'-');
  pino(F,(s===1?3.375:3.1935)*s,11.389,3.816,.19,cobre);
}

function sarilho(F,p){
  for(const s of par){
    // O cabo parte da tangente frontal da gola. A largura do entalhe segura uma cinta por lado.
    F.em(0,p.eixo.y,p.eixo.z,PI/16,0,-H*s);
    perfil(F,0,0,[[1.378,.462],[1.431,.462,cobre],[1.431,.4*cos(PI/16),ferro],[1.638,.4*cos(PI/16),aco],[1.638,.463,latao],[1.727,.463,cobre],[1.727,.139,ferro],[1.938,.139,aco]],16,'t');
    F.sai();
  }
  // Caixa do freio. Folhas de aço azulado e pino vertical vindos da forja de Zar’Kantar.
  const x=2.896;
  caixa(F,aco,2.774,3.624,1.014,1.779,3.68,3.817,'-');
  for(const s of par){
    const u=3.293;
    const P=[[.115,1.042],[.274,1.042],[.289,1.184],[.289,1.548],[.242,1.699],[.115,1.699]];
    placa(F,azul,P.map(([v,y])=>[u+s*v,y]),3.817,3.887);
    for(const y of [1.171,1.56])pino(F,u+s*.183,y,3.887,.044,frio);
    for(let j=0;j<2;j++){
      const y=1.077+(2*j+(s>0?1:0))*.151;
      caixa(F,frio,u-.115,u+.115,y,y+.131,3.817,4.012,'-ed');
    }
  }
  for(let i=0;i<=4;i++){
    const y=i===0?1.024:1.057+i*.151;
    poste(F,cobre,3.293,y,3.921,.059,i===0?.053:i===4?.081:.02,8,i===0?'t':i===4?'b':'bt');
  }
  caixa(F,latao,x-.088,x+.088,1.212,1.64,3.817,4.194,'-');
  caixa(F,rubro,x-.063,x+.063,1.64,11.389,4.048,4.139,'bt');
  caixa(F,aco,x-.078,x+.078,11.389,11.544,3.816,4.181,'-');
  // O botão avança à frente da caixa e deixa a direita e a esquerda livres para a mão.
  placa(F,madeira,disco(x,1.37,.099),4.194,4.343);
  pino(F,x,1.37,4.343,.077,ouro);
  p.trava=pt(x,1.37,4.379);p.dobradica=pt(3.293,1.377,3.921);
  p.bento=pt(3.071,0,5.153);
}
function mover(raiz,cen,p){
  const T=THREE, malhas=[],mat=cen?.materialFundo||new T.MeshStandardMaterial({vertexColors:true,roughness:.61});
  const grupo=new T.Group();grupo.name='Aceite • sarilho e grade exterior';raiz.add(grupo);
  function parte(nome,G){
    const m=new T.Mesh(G.geo(),mat);
    m.name=nome;m.castShadow=m.receiveShadow=true;malhas.push(m);grupo.add(m);return m;
  }
  // A margem das lâminas acaba no berço de pedra. Travessas alternadas prendem a grade pelas duas faces.
  const F=new B.Forma(261),z=2.42;
  for(let i=-4;i<=4;i++){
    const x=.511*i;
    dente(F,x,0,z,.157);
    caixa(F,ferro,x-.099,x+.099,.41,5.196,z-.1,z+.1,'bt');
    for(const y of [.59,2.484,4.612])pino(F,x,y,z+.192,.064,ouroVelho);
  }
  for(const y of [.59,2.484,4.612]){
    const cortes=[-2.467,-2.044,2.044,2.467];
    for(let i=0;i<3;i++){
      caixa(F,aco,cortes[i],cortes[i+1],y-.102,y+.102,z+.1,z+.192,i?'-e':'-');
      caixa(F,madeira,cortes[i],cortes[i+1],y-.088,y+.088,z-.193,z-.1,i?'+e':'+');
    }
  }
  caixa(F,ferro,-2.483,2.483,5.196,5.51,z-.181,z+.181,'');
  placa(F,cobre,ret(0,5.352,4.798,.138),z+.181,z+.206);
  const folha=parte('Dentes e travessas',F);
  const D=new B.Forma(262);D.em(0,0,0,0,0,-H);
  D.pele([-1.378,1.378].map(u=>anel(0,u,0,.397,16)),{t0:0,t1:0,cores:(j,i)=>[i%4===0?pinho:i%2?cedro:viga]});
  for(const v of [-1.141,0,1.141]){
    const P=[anel(0,v-.087,0,.397,16),anel(0,v-.087,0,.513,16),anel(0,v+.087,0,.513,16),anel(0,v+.087,0,.397,16)];
    cor(D,v===0?latao:aco).pele(P,{t0:0,t1:0});
    for(let j=0;j<8;j++){
      D.em(0,v,0,0,j*PI/4);pino(D,0,0,.513,.061,j%2?cobre:ouro);D.sai();
    }
  }
  D.sai();
  const tambor=parte('Tambor de freio',D);tambor.position.set(0,p.eixo.y,p.eixo.z);
  const c=new B.Forma(263);
  caixa(c,latao,-.061,0,0,1,-.05,.05,'bt');
  caixa(c,cobre,0,.061,0,1,-.05,.05,'bte');
  const cabos=par.map(s=>{
    const m=parte('Suspensor '+s,c);m.position.set(s*1.531,5.51,z);return m;
  });
  function atualizar(q){
    const h=Math.max(0,Math.min(1,q))*p.grade.curso;
    folha.position.y=h;tambor.rotation.x=-h/p.eixo.raio;
    for(const m of cabos){m.position.y=5.51+h;m.scale.y=p.eixo.y-m.position.y;}
  }
  atualizar(0);
  return {grupo,folha,tambor,cabos,malhas,atualizar};
}
function aceite(cen,F,p){
  // As lajes das duas margens e da via partilham as juntas. A pista sai inteira em Y0.
  p.base=ret(0,0,24.8,15.8).map(([x,z])=>pt(x,-.31,z));
  p.ancoras={oeste:pt(-12.4,0,-1.86),leste:pt(12.4,0,-1.86),fundo:pt(0,0,-7.9),z:[-4.9,1.18]};
  p.soleira={...pt(0,0,7.9),largura:4.4};
  p.ronda={...pt(0,9.6,-3.08),largura:2.8,extremos:par.map(s=>pt(12.4*s,9.6,-3.08))};
  p.lanternas=[];
  for(const s of par){
    caixa(F,laje,s*2.2,s*12.4,-.31,0,-7.9,7.9,'');
    caixa(F,cobre,s*2.09,s*2.2,-.31,0,-7.9,7.9,s>0?'d':'e');
  }
  for(let i=0;i<14;i++){
    const z=-7.9+i*15.8/14,Z=z+15.8/14;
    const cor=[chuva,marmore,calcario][i%3];
    const x=i%2?.54:-.611;
    caixa(F,cor,-2.09,x,-.31,0,z,Z,i?'e-':'e');
    caixa(F,i%3?calcario:marmore,x,2.09,-.31,0,z,Z,i?'ed-':'ed');
  }
  pano(F,p);servico(F,p);artilharia(F,p);interior(F,p);gaveta(F,p);sarilho(F,p);
  p.montarMovel=raiz=>mover(raiz,cen,p);
}
// II · Capela do Cinturão. A empena do sino caiu para +X e a parede da nave cedeu com ela.
const sal='fffbec',po='817678',mofo='888677',bronze=['9d633d',.29],azinhavre=['4a796d',.3],meiaLuz=['784431',.2];
// Pó de aldeia e de leito. O revestimento substitui a tampa do embasamento.
function sedimentar(F,p,w,d,pal,linha){
  p.base=ret(0,0,2*w,2*d).map(([x,z])=>pt(x,-.31,z));
  p.ancoras={oeste:pt(-w,0,0),leste:pt(w,0,0),fundo:pt(0,0,-d)};
  p.soleira={...pt(0,0,d),largura:2*w};
  caixa(F,xisto,-w,w,-.31,0,-d,d,'t');
  const T=linha.map((x,i)=>seq(7,j=>[x+(i===0||i===linha.length-1?0:.312*sin(j*2.331+i*5)),0,d*(j/3-1)]));
  for(let i=1;i<T.length;i++){
    for(let j=1;j<7;j++){
      const c=pal[(i+j*5)%pal.length];
      cor(F,c).quad(T[i-1][j-1],T[i-1][j],T[i][j],T[i][j-1]);
    }
  }
}
function alvenaria(F){
  // As faces quebradas da parede seguem o rumo do telhado. O fiamento troca para tijolo no miolo da ruína.
  const P=[[-3.67,0],[-1.932,0],[-1.932,3.649],[-2.36,3.57],[-2.218,3.278],[-2.669,3.133],[-2.74,2.68],[-3.396,2.573],[-3.541,2.15],[-3.67,2.15]];
  placa(F,cal,P,.612,1.432,true,[0]);
  const quebra=[[-3.654,.189],[-3.339,.195],[-3.186,.515],[-2.793,.533],[-2.739,.735],[-2.333,.829],[-2.295,1.134],[-2.232,1.173],[-2.531,1.96],[-3.138,2.037],[-3.043,1.714],[-3.399,1.63],[-3.63,1.307]];
  placa(F,giz,quebra,.48,.612,true,['frente']);
  for(const [x,y,w,h] of [[-3.127,2.395,.317,.219],[-3.289,2.112,.447,.21],[-2.111,.628,.291,.363],[-2.54,.431,.373,.290],[-2.328,2.85,.361,.388]]){
    placa(F,calcario,ret(x,y,w,h),1.432,1.469);
  }
  const fendas=[[-2.721,2.645],[-2.816,2.115],[-2.632,1.89],[-2.795,1.13],[-2.72,1.82],[-2.92,2.087]];
  placa(F,chuva,fendas,1.432,1.458);
  // Pequenas travas entre as fiadas seguram o ombro do arco pelo lado que restou em pé.
  for(const [a,b] of [[0,.609],[.609,1.188],[1.188,1.921],[2.32,2.819]]){
    caixa(F,calcario,-1.932,-1.877,a,b,.631,1.391,a===2.32?'ed':'bed');
  }
  caixa(F,calcario,1.877,1.959,0,1.568,.658,1.352,'bed');
  placa(F,creme,[[-3.578,.027],[-2.082,.027],[-2.092,.191],[-2.437,.217],[-2.615,.229],[-3.486,.254]],1.432,1.481);
  placa(F,marmore,[[-3.475,1.713],[-3.134,1.812],[-3.066,2.005],[-3.498,1.943]],1.432,1.501);
  placa(F,giz,[[-2.489,2.531],[-2.082,2.604],[-2.002,2.415],[-2.504,2.351]],1.432,1.49);
  // Meio poste de umbral na ponta direita, com o corte denteado do assentamento.
  placa(F,calcario,[[1.959,0],[3.231,0],[3.296,.437],[2.886,.712],[2.786,1.429],[2.269,1.319],[2.296,1.749],[1.959,2.064]],.563,1.383,true,[0]);
  placa(F,giz,[[2.027,.243],[2.923,.212],[2.967,.466],[2.514,.716],[2.45,1.102],[2.027,1.308]],1.383,1.423);
  // Ombreira em pé pelo lado esquerdo e baixo muro no fundo da nave.
  F.em(-3.173,0,0,0,-H);
  const costado=[[-3.741,0],[.468,0],[.468,2.178],[-.114,2.21],[-.148,1.675],[-.478,1.532],[-.56,.994],[-2.41,.994],[-2.51,2.347],[-2.342,2.658],[-2.489,3.014],[-3.343,2.876],[-3.343,1.916],[-3.741,1.916]];
  placa(F,giz,costado,0,.583,true,[0]);
  placa(F,creme,ret(-1.479,1.083,1.64,.178),.032,.575,true,[0]);
  
  
  F.sai();
  for(const [x,X,h,H,c] of [[-3.75,-2.48,0,1.345,creme],[-2.48,-.218,0,.95,cal],[-.218,1.167,0,.637,calcario],[1.167,2.928,0,.472,cal],
     [-3.645,-2.491,1.345,1.572,cal],[-2.468,-1.757,.95,1.181,calcario],[1.386,2.334,.472,.608,calcario]]){
    caixa(F,c,x,X,h,H,-4.513,-3.741,'b'+(x===-3.75||x===-3.645?'+':'')+(h===0&&x> -3.75?'e':''));
  }
  // O contraforte sobrevivente segura o canto por onde caiu o alto da janela.
  for(const [a,b,w,c] of [[0,.6,.699,calcario],[.6,1.712,.573,creme],[1.712,1.886,.64,giz],[1.886,2.655,.532,cal]]){
    caixa(F,c,-3.756-w,-3.756,a,b,-3.158,-2.587,'bd');
  }
}
function arcoCapela(F){
  // Curvatura real desde os dois pés do arco. Uma face de junta por aduela.
  const a=2.855,r=1.1,R=1.877,n=11;
  for(const s of par){
    for(const [y,Y,c] of [[0,.431,chuva],[.431,.634,calcario],[.634,.988,creme],[.988,1.477,giz],[1.477,1.878,calcario],[1.878,2.349,chuva],[2.349,2.642,giz],[2.642,a,calcario]]){
      caixa(F,c,1.1*s,R*s,y,Y,.543,1.46);
    }
    const plaqueta=[[1.172,.68],[1.362,.68],[1.362,1.824],[1.237,1.694],[1.172,1.078]];
    placa(F,calcario,plaqueta.map(([x,y])=>[s*x,y]),1.46,1.499);
    placa(F,marmore,ret(1.485*s,2.747,.72,.162),1.46,1.621);
  }
  const u=(j,d)=>[d*cos(PI*j/n),a+d*sin(PI*j/n)];
  for(let i=0;i<n;i++){
    const p=[u(i,r),u(i,R),u(i+1,R),u(i+1,r)];
    placa(F,[creme,giz,cal,linho][i%4],p,.543,1.46,true,i===n-1?[0,2]:[0]);
    placa(F,i%3?calcario:laje,[u(i+.012,1.144),u(i+.012,1.254),u(i+.988,1.254),u(i+.988,1.144)],1.46,1.532);
    if(i%2===0)placa(F,giz,[u(i+.13,1.694),u(i+.13,1.811),u(i+.87,1.811),u(i+.87,1.694)],1.46,1.557);
  }
  // O espigão partido ainda conserva a rosácea do lado da estrada.
  const tambor=seq(8,j=>u(9-j,R));
  placa(F,cal,[...tambor,[1.654,4.214],[1.286,4.481],[1.218,4.715],[.895,4.788],[.993,5.123],[.658,5.253],[.681,5.866],[.313,5.986],[.214,6.078],[-.221,6.281],[-.887,5.937],[-1.139,5.469],[-1.476,5.318],[-1.312,4.811],[-1.614,4.691]],.621,1.39,true,[0,1,2,3,4,5,6]);
  placa(F,creme,[[-.887,5.937],[-.221,6.281],[-.34,6.488],[-.99,6.16]],.72,1.322,true,[0]);
  placa(F,giz,[[-1.308,4.653],[-.785,4.795],[-.618,5.203],[-1.278,5.11]],1.39,1.452);
  placa(F,calcario,[[.613,4.937],[.873,4.794],[.912,5.061],[.617,5.189]],1.39,1.471);
  placa(F,chuva,disco(-.047,5.323,.551,12),1.39,1.459);
  placa(F,creme,disco(-.047,5.323,.492,12),1.459,1.514);
  placa(F,laje,disco(-.047,5.323,.432,12),1.514,1.572);
  for(let i=0;i<8;i++){
    const a=PI/4*i;
    F.em(-.047,5.323,1.572,0,0,a);
    placa(F,i%3===0?mofo:cal,[[0,.108],[.096,.249],[.076,.338],[0,.396],[-.076,.338],[-.096,.249]],0,.054);
    F.sai();
  }
  placa(F,ouroVelho,disco(-.047,5.323,.078,8),1.572,1.617);
  F.em(0,0,.621,0,PI);
  placa(F,marmore,disco(.047,5.323,.553),0,.093);
  placa(F,giz,disco(.047,5.323,.436),.093,.135);
  placa(F,chuva,los(.047,5.323,.219,.359),.135,.158);
  F.sai();
  placa(F,laje,los(0,4.375,.198,.25),1.46,1.576);
  placa(F,latao,los(0,4.375,.118,.211),1.576,1.635);
  placa(F,creme,los(0,4.375,.056,.114),1.635,1.673);
}
function laço(F,p){
  // Fita de linho preso no umbral. A dobra devolve o pano sobre o nó, sem ponta rota.
  const x=-1.518,y=2.104;
  caixa(F,sal,-1.877,-1.1,1.971,2.253,1.46,1.506,'-');
  caixa(F,cal,-1.877,-1.1,1.971,2.253,.488,.543,'+');
  caixa(F,linho,-1.909,-1.877,1.971,2.253,.488,1.506,'d');
  const P=[[-.197,-.091],[-.163,-.194],[.167,-.194],[.201,-.099],[.183,.105],[.068,.171],[-.105,.186],[-.209,.088]];
  F.em(x,y,1.506);
  placa(F,linho,P,0,.187);
  placa(F,sal,[[-.121,-.114],[.082,-.133],[.139,.044],[.007,.141],[-.099,.067]],.187,.255);
  // Duas laçadas laterais afunilam em direção ao nó.
  for(const s of par){
    placa(F,giz,[[.207*s,.041],[.293*s,.224],[.372*s,.272],[.379*s,.076],[.347*s,-.028],[.21*s,-.036]],0,.089);
    placa(F,sal,[[.253*s,.144],[.29*s,.19],[.349*s,.246],[.356*s,.185]],.089,.152);
    placa(F,calcario,[[.271*s,.038],[.302*s,.096],[.35*s,.115],[.35*s,.058]],.089,.112);
    const A=s>0?[[.082,-.194,.049,.069],[.123,-.412,.133,.098],[.194,-.78,.156,.084],[.156,-1.163,.087,.095],[.171,-1.261,.094,.081]]:
      [[-.09,-.194,.064,.065],[-.146,-.414,.082,.118],[-.161,-.819,.159,.107],[-.25,-1.166,.093,.123],[-.298,-1.515,.127,.126]];
    cor(F,sal).pele(A.map(([u,v,w,d])=>[[u-d,v,w-.025],[u+d,v,w-.025],[u+d,v,w+.025],[u-d,v,w+.025]]),{t0:0});
  }
  F.sai();
  p.fita=pt(x,y,1.761);
}
function campana(F,p){
  // A boca de bronze repousa no barro, a coroa ainda está presa ao pedaço quebrado da trave.
  const x=4.695,y=.926,z=3.45,t=.398;
  F.em(x,0,z,0,t);
  const trave=[[-2.12,0],[1.584,0],[1.718,.15],[1.438,.282],[1.828,.41],[1.453,.554],[1.536,.759],[.822,.848],[.46,1.159],[-.565,1.159],[-.831,.782],[-2.056,.763],[-2.281,.543],[-1.926,.457],[-2.337,.271],[-1.911,.187]];
  placa(F,madeira,trave,-1.756,-1.357,true,[0]);
  for(const a of [-1.528,1.082]){
    placa(F,ferro,ret(a,.397,.202,.699),-1.357,-1.289);
    for(const y of [.154,.557])pino(F,a,y,-1.289,.057,cobre);
  }
  placa(F,ferro,ret(0,.937,.682,.417),-1.357,-1.202);
  placa(F,latao,ret(0,.94,.404,.284),-1.202,-1.067);
  F.em(0,y,0,H);
  // Do dorso ao intradorso. O sino tem boca aberta e borda espessa.
  perfil(F,0,0,[
    [-1.067,.293],[-.989,.393,bronze],[-.927,.566,azinhavre],[-.759,.607,bronze],[-.714,.63,latao],
    [-.651,.612,cobre],[-.539,.57,ouroVelho],[-.377,.572,bronze],[-.042,.617,azinhavre],[.292,.692,azinhavre],
    [.497,.743,bronze],[.572,.814,latao],[.628,.814,meiaLuz],[.654,.863,cobre],[.731,.926,latao],[.862,.926,bronze],
    [.918,.87,ouroVelho],[.918,.767,latao],[.846,.714,meiaLuz],[.583,.653,meiaLuz],[.162,.532,viga],
    [-.37,.448,couro],[-.739,.413,meiaLuz]
  ],12,'b',y=>y===.862?[11]:[]);
  // O badalo pende para a face inferior sem cruzar a boca metálica.
  perfil(F,0,0,[[-.739,.061],[-.598,.064,aco,0,.055],[.338,.064,ferro,0,.331],[.438,.122,cobre,0,.36],[.571,.147,bronze,0,.473],[.678,.106,latao,0,.537],[.708,.052,ferro,0,.55]],8);
  F.sai();
  F.sai();
  p.sino={...pt(x,y,z),boca:pt(x+.918*sin(t),y,z+.918*cos(t)),trave:pt(x-1.357*sin(t),y,z-1.357*cos(t)),mudo:true};
}
// Telhado tombado no exterior da parede. As telhas viradas conservam a ordem de cada fiada.
function pinoSarrafado(F,x,z){poste(F,ferro,x,.267,z,.031,.042,6);}
function queda(F){
  // Viga triangular abatida, sem vértices enterrados. Cobertura voltada para o lado em que a empena caiu.
  F.em(4.44,0,-1.622,0,-.181);
  const perfilT=[[-1.739,0],[1.761,0],[1.411,.291],[.946,.261],[.772,.437],[.357,.492],[.051,.721],[-.329,.741],[-.69,1.066],[-1.369,1.157],[-1.739,1.311]];
  for(const z of [-1.31,1.294]){
    placa(F,calcario,perfilT,z-.127,z+.127,true,[0]);
  }
  // Base em cunha apoia o madeiramento no mesmo plano inclinado da cobertura.
  const P=[[-1.744,0],[1.685,0],[1.685,.268],[-1.744,1.521]];
  for(const z of [-.803,.806])placa(F,viga,P,z-.106,z+.106,true,[0,2]);
  const a=Math.atan2(-1.253,3.429),l=hypot(1.253,3.429);
  F.em(-1.744,1.521,0,0,0,a);
  const madeiraPartida=[[0,-1.612],[l-.387,-1.564],[l-.168,-1.415],[l-.471,-1.176],[l,-1.028],
    [l,.923],[l-.422,1.021],[l-.324,1.146],[l-.873,1.204],[l-.644,1.326],[l-.771,1.507],[l-1.174,1.49],[l-1.11,1.629],[.69,1.602],[.383,1.429],[.483,1.259],[0,1.188]];
  horizontal(F,madeira,madeiraPartida,0,.163,true);
  horizontal(F,pinho,[[2.416,1.079],[3.286,1.079],[3.233,1.173],[3.121,1.152],[3.043,1.205],[2.416,1.205]],.163,.267);
  pinoSarrafado(F,2.518,1.142);
  pinoSarrafado(F,2.956,1.142);
  for(let i=0;i<6;i++){
    const u=i*.598+.039;
    for(let j=0;j<5;j++){
      const z=-1.543+j*.623;
      if(i===5&&(j<2||j>=3)||i===0&&j===4||i===4&&(j===0||j===4))continue;
      if(i===4&&j===3){
        horizontal(F,terra,[[u,z+.016],[u+.442,z+.044],[u+.471,z+.186],[u+.302,z+.157],[u+.361,z+.348],[u+.193,z+.269],[u+.067,z+.482],[u,z+.446]],.163,.253);
        continue;
      }
      const forma=[[u,z+.016],[u+.475,z+.036],[u+.563,z+.197],[u+.548,z+.445],[u+.459,z+.588],[u,z+.601]];
      horizontal(F,[terra,barro,'b05a43','953f38'][(i+j*3)%4],forma,.163,.249);
    }
  }
  F.sai();F.sai();
  // Duas telhas se desprenderam do canto descoberto e pararam no barro ao lado da madeira.
  horizontal(F,'aa4b3c',[[6.071,-1.921],[6.614,-2.026],[6.77,-1.629],[6.686,-1.399],[6.215,-1.331]],0,.115);
  horizontal(F,'ab5139',[[6.471,-1.176],[6.691,-1.292],[6.902,-1.109],[6.936,-.872],[6.647,-.976],[6.619,-.894]],0,.094);
  // Escombros pesados assentados nos vazios do desabamento.
  for(const [x,z,w,h,d,t,c] of [
    [-4.338,1.691,1.031,.518,.684,-.445,cal],[-5.195,2.197,.59,.265,.434,.129,marmore],
    [-5.157,-.422,.641,.357,.924,.415,creme],[-5.689,.487,.34,.38,.444,-.118,calcario],
    [1.961,-1.421,.591,.491,.663,.347,giz],[2.002,-2.757,.697,.431,.679,-.348,calcario],
    [3.962,-4.312,.831,.534,.761,-.22,creme],[5.415,-3.97,.48,.37,.955,.176,calcario],
    [6.447,-.499,.519,.372,.516,-.259,cal],[6.795,.751,.746,.466,.481,.042,cal],
    [1.913,2.037,.672,.27,.787,.209,creme],[6.549,2.282,.558,.382,.572,-.379,giz],
    [2.367,4.229,.833,.303,.716,.017,calcario]
  ]){
    F.em(x,0,z,0,t);
    const C=[[-.46,.368],[.167,.448],[.481,.239],[.414,-.283],[.212,-.46],[-.418,-.401],[-.51,-.294]];
    cor(F,c).pele([0,.717,1].map((v,j)=>C.map(([a,b],i)=>[w*a*(1-v*.217),h*v*(j===1?.87+.06*i:1),d*b*(1-v*.117)])),{t0:0});
    F.sai();
  }
}
function capela(cen,F,p){
  sedimentar(F,p,7.3,5.5,['867978','837779','7e7375','827578','867b76'],[-7.30,-5.39,-3.97,-1.376,1.193,3.547,5.729,7.30]);
  p.soleira.largura=2.20;
  alvenaria(F);arcoCapela(F);laço(F,p);campana(F,p);queda(F);
  // Nicho de pedra para a Vela de Cinza da patrulha.
  const x=-1.694,z=3.775;
  perfil(F,x,z,[[0,.31],[.382,.29,calcario],[.431,.253,chuva],[.534,.247,cal],[.578,.353,giz],[.673,.353,creme],[.711,.293,marmore],[.711,.177,laje],[.76,.177,bronze]],8);
  p.manto=pt(-2.815,0,3.62);p.vela=pt(x,.76,z);
  p.umbral=pt(0,0,1.46);p.queda=pt(1,0,.18);
}
// III · O Arvina seco. Piso de silte, cascalho, faixa de pressão e escoras da passagem clandestina.
const cinzas='978a7d',silte='8e8075',leito='796a63',argila='a57e65',limo='746354',
  basalto='262335',veio='181923',filao='493951',quartzo='7b5666',folhelho='55505e',ocre='db9a54';
function ravina(F,p){
  // O perfil do leito é compartilhado pela crista, pelos cortes e pelo interior da garganta.
  const x=[2.74,3.356,4.221,4.979,6.225,6.638,7.837,8.524,9.678,10.6];
  const trajetoria=[[1.423,0],[-1.575,0],[-2.606,.313],[-3.876,.856],[-4.714,1.207],[-5.38,1.609],[-5.978,2.46],[-6.627,3.883],[-7.4,5.861]];
  const camadas=[0,.428,1.05,1.53,2.374,2.986,3.287,4.49,5.05];
  const tons=[leito,cinzas,'897267',basalto,veio,filao,basalto,folhelho];
  const topoL=[8.721,9.466,9.723,9.294,8.762,8.54,7.184,7.386,7.65,7.25];
  const topoR=[8.521,8.375,8.001,7.783,8.305,7.159,7.394,7.283,6.171,6.6];
  const ZL=[1.423,1.04,.758,1.364,1.964,1.253,2.414,2.317,2.706,2.07];
  const ZR=[1.423,1.047,.926,1.81,2.326,2.56,1.672,2.102,1.843,2.07];
  const curva=[-.043,.134,-.021,.074,-.262,-.199,-.183,-.103,.031];
  const cortes=[],sombraFundo=['4a4042','433949','3f3540','443540','413142','352c3c','211d2a','141119'];
  const curvaInterna=trajeto=>trajeto.map(([x,,z],i)=>camadas.map((y,j)=>{
    const r=i===0||j===0||j===8?0:.217*sin(.42*j+1.347*i);
    return [x,y+r,z];
  }));
  for(const s of par){
    const Z=s<0?ZL:ZR,alto=s<0?topoL:topoR;
    const linhas=camadas.map((y,j)=>x.map((u,i)=>{
      const d=i>0&&i<x.length-1;
      const w=d?.139*sin(i*3.716+j*.49+s*1.805):0;
      const v=d&&j>0&&j<8?.192*sin(i+j*.28+s*.7):0;
      return [(u+w)*s,y+v,Z[i]+(d?curva[j]+.22*sin(i*.67+2*j+s):0)];
    }));
    const parede=(A,D,c)=>{
      for(let i=1;i<A.length;i++){
        const a=[A[i-1],A[i],D[i],D[i-1]];if(s<0)a.reverse();
        cor(F,c).quad(...a);
      }
    };
    for(let j=1;j<linhas.length;j++)parede(linhas[j-1],linhas[j],tons[j-1]);
    const ultima=linhas.at(-1);
    cortes.push(ultima.map(([u,v,w],i)=>[u,v,w,alto[i]]));
    const fim=trajetoria.at(-1)[1]+2.74*s;
    const f=trajetoria.map(([z,x])=>[x+s*2.74,0,z]);
    const miolo=curvaInterna(f);
    for(let i=1;i<f.length;i++)for(let j=1;j<camadas.length;j++){
      const a=miolo[i-1],b=miolo[i],d=[a[j-1],b[j-1],b[j],a[j]];
      const k=j===1?1.24:j===4||j===6?.56:j===5?.41:j===7?.61:1;
      if(s>0)d.reverse();F.cor(B.rgb(sombraFundo[i-1]).map(c=>c*k)).quad(...d);
    }
    cor(F,limo).quad(...(s>0?[[s*10.6,0,2.07],[s*10.6,0,-7.4],[s*10.6,alto.at(-1),-7.4],[s*10.6,alto.at(-1),2.07]]:
      [[s*10.6,0,-7.4],[s*10.6,0,2.07],[s*10.6,alto.at(-1),2.07],[s*10.6,alto.at(-1),-7.4]]));
    // Face de encontro com a encosta, até o teto da curva.
    const a=[[fim,0,-7.4],[s*10.6,0,-7.4],[s*10.6,5.05,-7.4],[fim,5.05,-7.4]];
    if(s>0)a.reverse();cor(F,folhelho).quad(...a);
  }
  // Teto do corredor. A primeira curva retira a visão do exterior e o último estrato fica sem luz direta.
  for(let i=1;i<trajetoria.length;i++){
    const [z,x]=trajetoria[i-1],[w,u]=trajetoria[i];
    cor(F,i===1?grafite:veio).quad([x-2.74,5.05,z],[u-2.74,5.05,w],[u+2.74,5.05,w],[x+2.74,5.05,z]);
  }
  const U=[...cortes[0].reverse(),[-1.861,5.05,1.423,9.779],[-.671,5.05,1.423,9.943],[.796,5.05,1.423,8.954],[2.03,5.05,1.423,8.732],...cortes[1]];
  const M=[0,.148,.322,.408,.738,.804,1].map((t,j)=>U.map(([x,y,z,Y],i)=>{
    const extremo=i===0||i===U.length-1;
    return [x,y+(Y-y)*t,z+(extremo||j===0?0:([0,.119,-.235,-.206,-.96,-.826,-1.27][j]+.27*sin(i*1.48+j*.533)))];
  }));
  for(let j=1;j<M.length;j++){
    const a=M[j-1],b=M[j];
    for(let i=1;i<a.length;i++)cor(F,[folhelho,'76616a','a17963','bd9875','806456','a17e68'][j-1]).quad(a[i-1],a[i],b[i],b[i-1]);
  }
  const A=M.at(-1),borda=A.map(([x,y,z],i)=>[x,y+(i>0&&i<A.length-1?.243+.337*sin(i*.34):0),-3.357]),C=A.map(([x,y])=>[x,y,-7.4]);
  for(let i=1;i<A.length;i++){
    cor(F,cinzas).quad(A[i-1],A[i],borda[i],borda[i-1]);
    cor(F,silte).quad(borda[i-1],borda[i],C[i],C[i-1]);
    cor(F,limo).quad([C[i][0],5.05,-7.4],[C[i-1][0],5.05,-7.4],C[i-1],C[i]);
  }
  cor(F,'0b0b18').quad([3.121,0,-7.4],[8.601,0,-7.4],[8.601,5.05,-7.4],[3.121,5.05,-7.4]);
  p.ancoras.oeste={...pt(-10.6,0,-2.665),frente:2.07,fundo:-7.4,alto:7.25,veio:[1.53,4.49]};
  p.ancoras.leste={...pt(10.6,0,-2.665),frente:2.07,fundo:-7.4,alto:6.6,veio:[1.53,4.49]};
  p.ancoras.perfil=C.map(t=>pt(...t));
  p.curva=trajetoria.map(([z,x])=>pt(x,0,z));
  p.desvio={...pt(3.45,0,1.8),largura:1.5};
}
// Faixas de arrasto recortadas no próprio piso, da bitola do trenó até a curva.
function arrasto(F,p){
  const via=[[-6.641,5.063],[-4.552,4.444],[-3.61,4.163],[-2.635,3.874],[-1.376,3.191],[-.641,2.434],[-.216,1.535],[-.063,.276],[.201,-1.566],[.928,-3.997],[1.699,-5.226],[2.543,-5.979],[3.277,-6.312],[4.283,-6.588]];
  p.leito={...pt(0,0,1.423),sulcos:via.map(([x,z])=>pt(x,0,z)),bitola:1.13};
  const contorno=ret(0,0,21.2,14.8),furos=[];
  const mostrar=(P,c)=>{
    const A=P.map(([x,z])=>new THREE.Vector2(x,z));
    for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(A,[])){
      cor(F,c).tri([A[a].x,0,A[a].y],[A[d].x,0,A[d].y],[A[b].x,0,A[b].y]);
    }
  };
  const faixa=(d,i)=>{
    const [x,z]=via[i],[a,b]=via[Math.max(i-1,0)],[u,v]=via[Math.min(i+1,via.length-1)],t=d/hypot(u-a,v-b);
    return [x-t*(v-b),z+t*(u-a)];
  };
  for(const s of par){
    const A=[-.093,-.031,.094].map(w=>via.map((v,i)=>faixa(.565*s+w*(.91+.07*sin(i*3.735)),i)));
    furos.push([...A[0],...A[2].slice().reverse()]);
    for(let j=1;j<A.length;j++)for(let i=1;i<via.length;i++)mostrar([A[j-1][i-1],A[j][i-1],A[j][i],A[j-1][i]],i>9?(j===1?'695051':'392a35'):j===1?'b39478':'624f49');
  }
  const marca=[[7.463,4.535],[8.073,4.381],[8.695,4.786],[8.583,5.568],[8.131,5.781],[7.351,5.287]];
  furos.push(marca);p.impressao=pt(8.058,0,5.117);
  const dentro=marca.map(([x,z])=>[8.058+(x-8.058)*.762,5.117+(z-5.117)*.731]);
  for(let i=0;i<marca.length;i++){
    const j=(i+1)%marca.length;
    mostrar([marca[i],marca[j],dentro[j],dentro[i]],i>1?'62504a':argila);
  }
  mostrar(dentro,'776156');
  // Os bancos de silte clareiam pela direção da corrente extinta. No fundo o solo escurece.
  for(const [x,z,l,h] of [[-7.73,3.255,1.071,.403],[-3.176,6.913,2.11,.309],[5.612,3.72,1.577,.231],[7.417,3.235,1.135,.305],[9.127,6.07,1.183,.201],[-8.659,6.854,1.451,.243],[1.088,5.07,1.731,.29],[2.619,4.136,.979,.259],[-1.102,-2.415,.571,.426]]){
    const P=[[x-l*.61,z-h*.45],[x-l*.32,z-h*.59],[x+l*.17,z-h*.37],[x+l*.58,z+h*.19],[x+l*.27,z+h*.089],[x-l*.07,z+h*.37]];
    furos.push(P);mostrar(P,z<0?leito:'a48774');
  }
  const bv=P=>P.map(([x,z])=>new THREE.Vector2(x,z));
  const l=bv(contorno),h=furos.map(bv),faces=THREE.ShapeUtils.triangulateShape(l,h),v=[...l,...h.flat()];
  for(const [i,j,k] of faces){
    const z=(v[i].y+v[j].y+v[k].y)/3;
    cor(F,z< -5.66?'292332':z< -4?'4c4047':z< -1?'645659':z<.71?'756667':silte).tri([v[i].x,0,v[i].y],[v[k].x,0,v[k].y],[v[j].x,0,v[j].y]);
  }
  caixa(F,folhelho,-10.6,10.6,-.31,0,-7.4,7.4,'t');
  p.base=contorno.map(([x,z])=>pt(x,-.31,z));
  p.ancoras={};p.soleira={...pt(0,0,7.4),largura:3.2};
}
function grampos(F,p,interno){
  const x=interno?1.005:0,z=interno?-4.234:1.072;
  const made=interno?couro:cedro,borda=interno?ferro:aco;
  F.em(x,0,z);
  for(const s of par){
    // A madeira entra no sapato com a largura do apoio metálico. A mão francesa fica acima da passagem.
    for(const [a,b,w,c] of [[0,.362,interno?.375:.417,laje],[.362,.583,.381,marmore],[.583,.849,.339,borda],
      [.849,1.075,.314,cobre],[1.075,3.172,.266,made],[3.172,3.481,.299,borda],[3.481,4.258,.266,made],[4.258,4.469,.355,ferro]]){
      const u=s*2.126;
      caixa(F,c,u-w,u+w,a,b,-.285,.285,b===4.469?'bt':'b');
      if(c===borda||c===ferro||c===cobre)pino(F,u,(a+b)/2,.285,.092,c===cobre?ferro:latao);
    }
    const corte=[[1.86,interno?3.707:3.561],[1.86,4.218],[1.724,4.218],[1.724,4.469],[.944,4.469]];
    placa(F,madeira,corte.map(([u,v])=>[s*u,v]),-.237,.237,true,[0,3]);
    placa(F,borda,[[s*1.744,3.842],[s*1.744,4.149],[s*1.552,4.385],[s*1.217,4.385]],.237,.306);
    for(const [u,v] of [[1.389,4.302],[1.673,4.041]])pino(F,s*u,v,.306,.061,ouroVelho);
    const u=2.126*s;
    placa(F,madeira,[[u-.152,2.945],[u-.038,2.84],[u-.088,1.178],[u-.11,2.113],[u-.181,2.199]],.285,.297);
    placa(F,pinho,[[u+.148,1.227],[u+.171,2.123],[u+.137,2.896],[u+.028,2.671]],.285,.301);
    // Encaixe da vedação à frente das escoras.
    if(!interno){
      caixa(F,ferro,s*1.694,s*1.896,.124,4.283,.344,.498,'');
      for(const v of [.258,1.346,2.937,3.882])caixa(F,aco,s*1.879,s*1.891,v,v+.143,.285,.344,'+-');
    }
  }
  caixa(F,made,-2.548,2.548,4.469,4.932,-.361,.361,'');
  caixa(F,viga,-2.545,2.545,4.932,5.05,-.337,.337,'bt');
  for(const s of par){
    placa(F,ferro,ret(s*2.153,4.709,.426,.429),.361,.427);
    pino(F,2.153*s,4.709,.427,.109,latao);
  }
  if(!interno){
    caixa(F,ferro,-1.884,1.884,4.283,4.539,.378,.496);
    placa(F,breu,ret(0,4.751,1.482,.342),.361,.41);
    for(const s of par)placa(F,ocre,[[.586*s,4.584],[.153*s,4.585],[.274*s,4.714],[.554*s,4.816]],.41,.455);
    p.boca={...pt(x,0,z+.498),largura:3.2,altura:3.8};
    p.vedacao={...pt(0,0,z+.498),largura:3.388,altura:4.283,profundidade:.15};
  }
  p.escoras??=[];
  p.escoras.push({sapatas:par.map(s=>pt(x+s*2.126,0,z)),contatos:par.map(s=>pt(x+s*2.126,5.05,z)),travessa:pt(x,4.469,z)});
  F.sai();
}
function contrabando(F,p){
  const x=-5.805,z=4.816,t=.288;
  F.em(x,0,z,0,t);
  const patim=[[-1.504,0],[1.486,0],[1.894,.194],[2.017,.444],[1.892,.559],[1.49,.318],[-1.448,.318],[-1.869,.476],[-1.982,.319]];
  for(const s of par){
    const a=s*.565;
    placa(F,viga,patim,a-.127,a+.127,true,[0]);
    for(const x of [-1.433,1.365]){
      F.em(x,.148,a+.127*s,0,s<0?PI:0);
      placa(F,aco,ret(0,0,.165,.227),0,.055);
      pino(F,0,0,.055,.059,latao);F.sai();
    }
  }
  for(let j=0;j<7;j++){
    const u=-1.412+j*.403;
    caixa(F,j%3?madeira:cedro,u,u+.389,.318,.449,-.689,.689);
  }
  // Caixa do Velino, com a ferragem de duas chapas curtas e uma tampa de couro sobre os relicários.
  for(const [a,b,c] of [[.449,.57,viga],[.57,.852,madeira],[.852,1.126,cedro],[1.126,1.267,viga],[1.267,1.456,couro]]){
    caixa(F,c,-1.312,-.067,a,b,-.541,.541);
  }
  for(const u of [-1.164,-.219]){
    placa(F,aco,ret(u,.961,.118,.959),.541,.614);
    for(const v of [.567,1.349])pino(F,u,v,.614,.043,ouro);
    caixa(F,ferro,u-.059,u+.059,1.456,1.50,-.485,.535);
  }
  placa(F,bronze,[[-.911,.917],[-.492,.917],[-.492,1.296],[-.927,1.296]],.541,.618);
  placa(F,ouro,los(-.697,1.123,.179,.224),.618,.681);
  pino(F,-.697,1.133,.681,.083,vinho);
  // Redoma facetada no relicário menor, na parte de cima da caixa.
  perfil(F,-.695,0,[[1.456,.261],[1.535,.31,cobre],[1.616,.286,ouroVelho],[1.834,.247,azinhavre],[1.89,.31,ouro],[2.015,.127,latao],[2.054,.064,ouro],[2.162,.039,latao]],8);
  caixa(F,vinho,.076,1.296,.449,1.552,-.555,.555);
  for(const lado of par){
    F.em(.686,0,.555*lado,0,lado>0?0:PI);
    placa(F,cobre,ret(0,.631,1.185,.174),0,.064);
    placa(F,latao,ret(0,.648,1.168,.061),.064,.094);
    placa(F,ouro,los(0,.889,.156,.15),0,.039);
    F.sai();
  }
  // O pano de lã toca a tampa e se dobra sobre três quinas da caixa.
  const mat=['356468','284d5e','44736d','375868','243f50','446968'];
  const tramos=[[.057,.985],[.201,.837],[.326,.969],[.457,1.176],[.674,1.091],[.859,.946],[1.01,.869],[1.188,.927],[1.31,.753]];
  const tiras=tramos.map(([u,h],j)=>{
    const a=.044*cos(j*2.881),r=.126+.081*sin(j*1.131);
    return [[u,1.14-a,-.697-r*.55],[u,1.592,-.661],[u,1.626,-.513],
      [u,[1,4,7].includes(j)?1.573:1.649+a,-.098],[u,1.622,.512],[u,1.579,.657],[u,h+.066,.662+r],[u,h,.672+r]];
  });
  // O forro da capa assenta sobre o tampo alto.
  
  for(let i=1;i<tiras.length;i++){
    const a=tiras[i-1],b=tiras[i];
    for(let j=1;j<a.length;j++){
      const c=j===7?ocre:mat[(i+j%2)%mat.length];
      const v=[b[j-1],a[j-1],a[j],b[j]],w=v.map(([x,y,z])=>[x,y-.021,z]);
      cor(F,c).quad(...v);cor(F,j===7?couro:'20373e').tri(w[0],w[2],w[1]);F.tri(w[0],w[3],w[2]);
      if(i===1)cor(F,c).quad(a[j-1],w[1],w[2],a[j]);
      if(i===tiras.length-1)cor(F,c).quad(b[j],w[3],w[0],b[j-1]);
      if(j===1)cor(F,c).quad(a[0],b[0],w[0],w[1]);
      if(j===7)cor(F,ocre).quad(b[j],a[j],w[2],w[3]);
    }
  }
  F.sai();
  p.carga={...pt(x,.449,z),t,frente:pt(x+1.892*cos(t),.559,z-1.892*sin(t)),peso:pt(x,0,z)};
}

function parDeRumo(F,p){
  const a=pt(5.101,0,5.115),b=pt(6.707,0,4.777);
  for(const [s,o] of [[1,a],[-1,b]]){
    F.em(o.x,0,o.z,0,s>0?.274:-.203);
    const C=[[-.524,.39],[.203,.534],[.494,.33],[.533,-.185],[.204,-.564],[-.411,-.427],[-.603,-.143]];
    // A lasca inclinada de uma pedra aponta para a da parceira.
    const Q=C.map(([u,v])=>[u*.91,0,v*.938]);
    const R=C.map(([u,v],i)=>[u*.807+s*.163,.748+.067*sin(i*3.752),v*.874]);
    const T=C.map(([u,v],i)=>[u*.487+s*.377,(s>0?1.619:1.368)-.43*u*s+.05*sin(i),v*.572-.036]);
    cor(F,leito);
    unir(F,Q,R);cor(F,calcario);unir(F,R,T);
    cor(F,creme);for(let i=2;i<T.length;i++)F.tri(T[0],T[i-1],T[i]);
    F.sai();
  }
  p.parelha=[a,b];p.parelha[1].anterior=p.impressao;
}
function tunel(cen,F,p){
  arrasto(F,p);ravina(F,p);grampos(F,p,false);grampos(F,p,true);
  contrabando(F,p);parDeRumo(F,p);
}
// IV · Vigília do Nome Apagado. A faixa livre no lado nascente pertence à vista distante da ravina.
const ferrugem=['874a38',.21],crosta=['ab623d',.23],ferroVelho=['4b4650',.34],
  estanho=['756c65',.38],fioGasto=['ad9482',.31],seco='ae6538',palha='cf8f4b',osso='e5c795';
function haste(F,p){
  const t=.244,x=-2.196,z=-.948;
  const lugar=([u,v,w])=>pt(x+u*cos(t)-v*sin(t),u*sin(t)+v*cos(t),z+w);
  // A fibra segue a inclinação, mas o pé é cortado horizontalmente para o contato com o barro firme.
  F.em(x,0,z,0,0,t);
  const P=anel(0,0,0,.253,8).map(([u,y,w])=>[u,-u*Math.tan(t),w]);
  cor(F,ferroVelho);unir(F,P,anel(0,.627,0,.229,8));
  perfil(F,0,0,[
    [.627,.229],[.776,.229,ferrugem],[.776,.183,ferroVelho],[1.482,.183,madeira],[1.608,.187,viga],
    [1.634,.223,crosta],[1.785,.223,ferroVelho],[1.797,.18,estanho],[3.627,.168,madeira],
    [4.111,.168,pinho],[4.306,.168,cedro],[4.417,.165,viga],[5.651,.165,madeira],[5.669,.19,crosta],
    [5.772,.19,ferroVelho],[5.794,.162,crosta],[7.148,.162,madeira],[7.148,.209,ferroVelho],
    [7.277,.209,crosta],[7.277,.162,ferroVelho],[8.216,.162,viga],[8.216,.221,ferrugem],
    [8.475,.221,ferroVelho],[8.492,.174,estanho],[8.716,.174,madeira],[8.738,.22,cobre],
    [8.817,.22,ouroVelho],[8.841,.083,ferroVelho],[8.924,.083,estanho],[9.093,.316,crosta],
    [9.243,.253,ferrugem],[9.721,.012,estanho]
  ],8);
  pino(F,0,1.716,.223,.048,crosta);
  placa(F,cedro,[[-.042,4.592],[.04,4.837],[.049,5.341],[-.023,5.186]],.165,.182);
  // Travessa a meia madeira, com duas chapas de esforço no apoio.
  for(const [u,v,c] of [[-2.497,-2.355,ferroVelho],[-2.355,-.162*Math.tan(PI/8),cedro],[-.162*Math.tan(PI/8),.162*Math.tan(PI/8),madeira],[.162*Math.tan(PI/8),2.355,cedro],[2.355,2.472,ferrugem]]){
    caixa(F,c,u,v,7.763,8.061,.162,.419,(u===-2.497?'':'e')+(u===-.162*Math.tan(PI/8)?'-':''));
  }
  placa(F,ferroVelho,ret(0,7.911,.659,.292),.419,.519);
  for(const s of par)pino(F,.221*s,7.911,.519,.072,ouroVelho);
  // O desenho em fios de duas cores é parte da trama, inclusive atrás e nos rasgos.
  const U=[-2.153,-2.021,-1.849,-1.534,-1.231,-.893,-.612,-.347,-.134,.117,.42,.719,1.05,1.34,1.643,1.841,2.031,2.112];
  const V=[0,.233,.428,.751,1.034,1.362,1.653,1.974,2.233,2.484,2.739,3.017,3.234,3.514,3.731,4.023,4.281,4.551,4.923];
  const dobras=[.04,.032,-.03,.061,.352,.278,.043,.083,.25,.138,-.043,.192,.273,.245,-.058,.105,.216,.12];
  const borda=[13,16,16,18,15,17,13,9,15,17,16,14,17,18,15,16,11];
  const C=U.map((u,i)=>V.map((v,j)=>{
    const d=v*(1+.014*sin(i*1.277)),p=d/5;
    const rasgo=j>11?.025*sin(i*2.339+j*.612):0;
    return [u-d*sin(t)-p*(.278+.143*sin(j*.525))+rasgo,7.446-d*cos(t)-p*.09*cos(i*.82),
      .512+(j===0?0:dobras[i]*(.457+p)+.136*(1-cos(j*.424))+.054*sin(i*.642+j*.55))];
  }));
  const ha=(i,j)=>i>=0&&i<borda.length&&j>=0&&j<borda[i]&&!(i===16&&j>=4&&j<7||i===15&&j===5||i===0&&j>7&&j<11||i===2&&j===9||i===13&&j===10);
  const bege='e9d5a7',luzDePano='dbac64',corDeChao='9a5132';
  // Pontos na bainha. Cada fio pousa nos vértices baricêntricos da face externa.
  function ponto(a,b,c){
    const V=(u,v,h)=>a.map((x,i)=>x*(1-u-v)+u*b[i]+v*c[i]+(i===2?h:0));
    const P=[[.137,.267],[.249,.237],[.283,.583],[.148,.654]];
    const A=P.map(([u,v])=>V(u,v,0)),D=P.map(([u,v])=>V(u,v,.019));
    cor(F,osso);unir(F,A,D);F.quad(...D);
  }
  // Três pontas gastas no estandarte da antiga batalha. As incisões são vazadas.
  function tinta(i,j,h){
    const borda=i===1||i===15||j===1;
    if(borda)return j===10||i===4?palha:osso;
    if(i===0||i===16||j===0)return corDeChao;
    if(j===10&&i>3&&i<13)return bege;
    if(j===9&&i>3&&i<13)return seco;
    if(j===8&&i>=4&&i<=12)return bege;
    if(j===7&&i>=4&&i<=12)return i===8?seco:bege;
    if(j===6&&(i===4||i===5||i===7||i===8||i===9||i===11||i===12))return bege;
    if(j===5&&(i===4||i===8||i===12))return bege;
    if(j===5&&(i===7&&h===1||i===9&&h===0))return bege;
    if(j===4&&i===8)return bege;
    if(j===3&&(i===4||i===12))return osso;
    return [palha,'bd783c',luzDePano,'c38746','bb7841'][Math.floor(i/2)%5];
  }
  const R=v=>[v[0],v[1],v[2]-.033];
  for(let i=0;i<borda.length;i++)for(let j=0;j<borda[i];j++){
    if(!ha(i,j))continue;
    const a=C[i][j],b=C[i][j+1],c=C[i+1][j+1],d=C[i+1][j];
    const t1=tinta(i,j,0),t2=tinta(i,j,1);
    cor(F,t1).tri(a,b,c);cor(F,t2).tri(a,c,d);
    cor(F,t1===bege?osso:seco).tri(R(a),R(c),R(b));cor(F,t2===bege?osso:seco).tri(R(a),R(d),R(c));
    cor(F,osso);
    if(!ha(i-1,j))F.quad(a,R(a),R(b),b);
    if(!ha(i,j+1))F.quad(b,R(b),R(c),c);
    if(!ha(i+1,j))F.quad(c,R(c),R(d),d);
    if(!ha(i,j-1))F.quad(d,R(d),R(a),a);
    if(j===0&&i>0&&i<16||i===0&&j<8&&j!==3||i===16&&j>0)ponto(a,b,c);
  }
  // Alças de cânhamo presas à travessa. A peça de couro faz a volta até o verso.
  for(const u of [-1.966,-1.196,-.596,.584,1.231,1.922]){
    caixa(F,couro,u-.061,u+.061,7.446,7.763,.479,.512,'bt');
    caixa(F,osso,u-.067,u+.067,7.763,8.061,.419,.534,'-');
    caixa(F,couro,u-.064,u+.064,8.061,8.145,.113,.514);
    caixa(F,palha,u-.061,u+.061,7.795,8.061,.093,.162,'+');
    pino(F,u,7.877,.534,.042,ferroVelho);
  }
  F.sai();
  const bordaBaixa=borda.map((j,i)=>lugar(C[i][j]));
  p.estandarte={pe:pt(x,0,z),planta:P.map(lugar),ponta:lugar([0,9.721,0]),borda:bordaBaixa,
    baixa:bordaBaixa.reduce((a,b)=>a.y<b.y?a:b),queda:pt(-sin(t),cos(t),0),travessa:par.map(s=>lugar([2.36*s,7.917,.29]))};
  p.janela={x:[4.30,8.80],z:[-5.8,5.8],largura:4.50};
}
function elmo(F,x,y,z,t){
  // Elmo vazio na fileira, com respiro, aba de bronze e duas guardas caídas.
  F.em(x,y,z,0,t);
  perfil(F,0,0,[[0,.433],[.078,.442,ferroVelho],[.11,.422,crosta],[.33,.422,ferroVelho],[.388,.48,estanho],
    [.444,.485,ferrugem],[.489,.421,crosta],[.719,.327,ferroVelho],[.818,.177,estanho],[.846,.036,crosta]],10);
  for(const s of par){
    placa(F,breu,[[.027*s,.197],[.118*s,.222],[.132*s,.303],[.026*s,.292]],.422,.442);
    F.em(0,0,0,0,s*PI/5);
    placa(F,breu,[[-.126,.227],[.11,.188],[.132,.267],[-.131,.301]],.422,.443);
    F.sai();
    F.em(0,0,0,0,s*PI*.4);
    placa(F,ferrugem,[[-.096,.123],[.103,.123],[.129,.273],[-.103,.315]],.422,.484);
    pino(F,0,.209,.484,.057,crosta);F.sai();
  }
  placa(F,crosta,ret(0,.219,.051,.202),.422,.488);
  F.sai();
}
function broquel(F,x,y,z,t){
  // A orla metálica assenta sobre a aresta baixa. No verso restam as duas presilhas.
  F.em(x,y,z,0,t);
  const P=[[-.411,0],[-.279,0],[-.243,.075],[-.19,.011],[-.137,.052],[-.09,.014],[.403,0],[.55,.134],[.521,.203],[.587,.173],[.687,.26],[.775,.982],[.666,1.321],[.123,1.469],[-.483,1.39],[-.753,1.186],[-.727,.397]];
  placa(F,estanho,P,-.083,.083,true,[0]);
  for(const [u,v,w] of [[.504,.539,.044],[-.508,.866,.036],[-.233,1.125,.083]]){
    placa(F,crosta,[[u-w,v],[u-.02,v-.034],[u+.041,v+.046],[u+w,v+.11],[u+.005,v+.051]],.168,.192);
  }
  placa(F,ferroVelho,P.map(([u,v])=>[u*.894,.723+(v-.723)*.895]),.083,.135);
  placa(F,ferrugem,P.map(([u,v])=>[u*.778,.723+(v-.723)*.788]),.135,.168);
  placa(F,ocre,[[-.453,.536],[-.406,.952],[-.112,.839],[-.067,1.219],[.096,1.223],[.126,.83],[.423,.999],[.376,.514],[.054,.319]],.168,.192);
  placa(F,ferroVelho,disco(0,.742,.293,10),.192,.233);
  placa(F,estanho,disco(0,.742,.236,10),.233,.313);
  pino(F,0,.742,.313,.124,crosta);
  for(const [u,v] of [[-.391,.332],[-.459,1.04],[.336,.318],[.386,1.091]])pino(F,u,v,.168,.035,fioGasto);
  F.em(0,0,-.083,0,PI);
  for(const s of par){
    const u=.287*s;
    placa(F,viga,ret(u,.739,.156,.595),0,.064);
    for(const v of [.522,.948])pino(F,u,v,.064,.061,estanho);
  }
  F.sai();F.sai();
}
function espada(F,x,y,z,lado,s){
  // Lâminas antigas cravadas nas cinzas até o primeiro chanfro. Nenhuma arma solta da pilha.
  F.em(x,y,z,0,lado*.25,0,s);
  const A=[[0,-.165*lado,.045],[.52,-.032*lado,.107],[.672,.025*lado,.135],[.713,.038*lado,.136,.041],[.748,.052*lado,.14,.086],[.773,.063*lado,.138],[.978,.103*lado,.136],[1.015,.107*lado,.135,.083],[1.05,.11*lado,.134],[1.204,.123*lado,.123],[1.278,.123*lado,.086]];
  cor(F,ferrugem).pele(A.map(([v,u,w,d=w])=>[[u,v,.052],[u+d,v,0],[u,v,-.052],[u-w,v,0]]),{t0:0,t1:0,cores:(j,i)=>i===0||i===2?crosta:estanho});
  const k=.123*lado;
  const P=[[-.449,1.132],[-.109,1.278],[.105,1.278],[.432,1.171],[.394,1.316],[.101,1.429],[-.11,1.429],[-.418,1.273]];
  placa(F,ferroVelho,P.map(([u,v])=>[u+k,v]),-.117,.117,true);
  pino(F,k,1.352,.117,.068,crosta);
  perfil(F,k,0,[[1.429,.089],[1.517,.097,estanho],[1.517,.072,viga],[1.871,.072,couro],[1.887,.119,crosta],[1.982,.119,ferrugem],[2.016,.073,estanho]],8);
  F.sai();
}
function cinzasDasHostes(F,p){
  // Duas fiadas no mesmo rumo. Nos montes mais altos os broquéis empilhados apoiam os elmos.
  const montes=[[-4.727,1.118,.413,-.23],[-.768,1.004,.253,.304],[1.828,.621,.154,.447]];
  for(const [x,z,h,t] of montes){
    perfil(F,x,z,[[0,.747],[h*.61,.691,leito],[h,.574,po],[h+.076,.616,ferroVelho],[h+.149,.607,ferrugem],[h+.182,.523,estanho]],10);
    // Cascas de cinza sedimentada no lado a sotavento do broquel.
    const A=anel(x,h*.61,z,.691,10),D=anel(x,h,z,.574,10);
    for(const i of [0,8,9]){
      const j=(i+1)%10,U=A[i],V=A[j],L=D[i],R=D[j];
      const W=(u,v,w)=>U.map((q,k)=>(1-v)*(q*(1-u)+V[k]*u)+v*(L[k]*(1-u)+R[k]*u)+(k===2?w:0));
      const k=.116*sin(i*4.12+x*9.1),q=.649+k*2;
      const C=[W(.03,.014,0),W(.972,.039,0),W(.867+k,q,0),W(.159+k,.784-k*1.4,0)];
      const E=[W(.182+k,.11,.093-k*.43),W(.73,.083,.096+k*.51),W(.839+k,q*.94,.079+k*.389),W(.36,.656-k,.085-k*.239)];
      cor(F,i===8?'827568':i===9?'958777':'877970');unir(F,C,E);F.quad(...E);
    }
    elmo(F,x,h+.182,z,t);
  }
  broquel(F,-6.376,0,1.151,-.136);
  broquel(F,-2.853,0,1.031,.158);
  for(const q of [[-7.512,0,.618,-1,1.12],[-5.778,0,.349,1,.911],[-3.773,0,1.621,-1,.674],[-1.952,0,.291,1,1.032],[.419,0,.631,1,.792],[3.235,0,.137,1,.877]])espada(F,...q);
  p.alinhamento={origem:pt(-7.512,0,.618),fim:pt(3.235,0,.137),montes:montes.map(([x,z,h])=>pt(x,h,z)),sentido:pt(.999,0,-.045)};
}
function vigiliaDoNome(F,p){
  const x=.515,z=3.787;
  F.em(x,0,z);
  for(const u of [-1.667,1.667]){
    caixa(F,laje,u-.386,u+.386,0,.219,-.554,.554);
    caixa(F,calcario,u-.282,u+.282,.219,.627,-.446,.446,'bt');
    for(const i of [-1,0,1])placa(F,chuva,ret(u+.139*i,.42,.054,.268),.446,.465);
  }
  placa(F,cal,[[-2.274,.683],[-2.214,.627],[2.191,.627],[2.301,.719],[2.221,.917],[-2.169,.917],[-2.309,.848]],-.651,.651,true);
  placa(F,marmore,ret(0,.76,4.238,.17),.651,.704);
  p.tigelas=[];
  // Três recipientes de mesma altura, água, sal e cinza, no limite dos Campos.
  for(const [j,u] of [-1.119,0,1.119].entries()){
    const perfilTigela=[[.917,.18],[.977,.215,estanho],[1.019,.183,ferroVelho],[1.097,.328,crosta],
      [1.266,.426,ferrugem],[1.296,.437,ouroVelho],[1.335,.416,cobre],[1.335,.358,ouroVelho],[1.258,.322,meiaLuz],[1.241,.305,['72aead','f4e6d3','605c60'][j]]];
    perfil(F,u,0,perfilTigela,10);
    p.tigelas.push({...pt(x+u,1.241,z),conteudo:['agua','sal','cinza'][j]});
    if(j>0)perfil(F,u,0,[[1.241,.304],[1.319,.144,j===1?giz:chuva],[1.367,.048,j===1?sal:laje]],10);
    for(const lado of par){
      F.em(u,0,0,0,lado>0?0:PI);
      placa(F,creme,los(0,.768,.114,.068),lado>0?.704:.651,lado>0?.729:.688);
      F.sai();
    }
  }
  // Assento liso para a sineta da patrulha. O gesto e a sineta são da integração.
  perfil(F,1.861,0,[[.917,.252],[.952,.242,bronze],[.987,.209,vinho]],8);
  p.sineta=pt(x+1.861,.987,z);
  p.mesa={...pt(x,.917,z),largura:4.442,profundidade:1.302};
  F.sai();
}
function vigilia(cen,F,p){
  sedimentar(F,p,8.8,5.8,['766b60','7a6e5d','75675b','827264','706460'],[-8.8,-6.05,-4.133,-1.419,.753,3.091,5.573,8.8]);
  haste(F,p);cinzasDasHostes(F,p);vigiliaDoNome(F,p);
}

B.MARCOS.x26=function(cen,F,p){
  const construir={aceite,capela,tunel,vigilia}[p.k];if(construir)construir(cen,F,p);
};
})(BT);
