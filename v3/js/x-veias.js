// Bonfire Nexus · Zar’Kantar · O novo portão · PROPOSTA
// Referencial do lote. Fachada +Z, piso de chegada Y0. As juntas não recebem tampas duplicadas.
(function(B){
'use strict';
const {PI,cos,sin,hypot}=Math, par=[-1,1], H=PI/2;
const pt=(x,y,z)=>({x,y,z}), seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const grafite='252639',breu='16182a',sombra='35354a',pedra='515064',cinza='686a7e',xisto='464859',
  granito='777b8b',ferro=['303748',.58],azulado=['516780',.53],niquel=['97b6cf',.43],prata=['bfdff2',.34],
  vinho=['6d1d32',.19],rubro=['a52b38',.24],lacre=['ce453c',.24],cobre=['a65434',.42],
  caldeira=['cb6e38',.38],fivela=['e3a356',.38],ouro=['ffd279',.32],madeira='8b5140',no='603536',pinho='ac704a',
  couro='6b372b',papel='ffdf9f',frio=['a9ebff',.14,.27],neve='e7f4ff',geada='a8cada',
  luz=['ffc15b',0,1.42],brasa=['ff6933',0,1],fornalha=['ffce64',0,2.28];
const cor=(F,c)=>Array.isArray(c)?F.cor(...c):F.cor(c);
const ret=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const los=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const pol=(x,y,r,n=8)=>seq(n,i=>[x+r*cos((2*i+1)*PI/n),y+r*sin((2*i+1)*PI/n)]);
function liga(F,A,D,f=''){
  for(let i=0;i<A.length;i++){
    if(f&&f.includes('bdte'[i]))continue;
    const j=(i+1)%A.length;
    F.quad(A[i],A[j],D[j],D[i]);
  }
}
// Blocos com pé e largura reais. b,t,e,d,-,+ omitem as faces de contato.
function b(F,c,x,y,z,w,h,d,f='b'){
  const A=ret(x,y+h/2,w,h).map(p=>[...p,z-d/2]),D=A.map(([u,v])=>[u,v,z+d/2]);
  cor(F,c);liga(F,A,D,f);
  if(!f.includes('-'))F.quad(...A.reverse());
  if(!f.includes('+'))F.quad(...D);
}
function chapa(F,c,P,z,d,tras=false,omitir=[]){
  if(P.reduce((s,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-y*u;},0)<0)P=P.slice().reverse();
  const A=P.map(p=>[...p,z]),D=P.map(p=>[...p,z+d]);
  cor(F,c);
  for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length;
    if(!omitir.includes(i))F.quad(A[i],A[j],D[j],D[i]);
  }
  if(P.length===4){F.quad(...D);if(tras)F.quad(...A.reverse());}
  else for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){
    F.tri(D[i],D[j],D[k]);if(tras)F.tri(A[i],A[k],A[j]);
  }
}
function caixaCortada(F,c,x,y,z,w,h,d,k,tampa=true,fundo=false){
  const u=w/2,v=d/2;
  cor(F,c).pele([0,h].map(j=>[[-u+k,v],[u-k,v],[u,v-k],[u,-v+k],[u-k,-v],[-u+k,-v],[-u,-v+k],[-u,v-k]]
    .map(([m,n])=>[x+m,y+j,z+n])),{t0:+fundo,t1:+tampa});
}
function coluna(F,c,x,y,z,r,h,n=8,f='b',rt=r){
  const s=1/cos(PI/n);
  cor(F,c).lofa([[y,r*s,r*s,x,z],[y+h,rt*s,rt*s,x,z]],n,{t0:+!f.includes('b'),t1:+!f.includes('t')});
}
function torno(F,x,z,faixas,tampa=1){
  const anel=(y,r)=>seq(8,i=>{const a=PI*(2*i+1)/8;return [x+r*sin(a)/cos(PI/8),y,z+r*cos(a)/cos(PI/8)];});
  let ultimo;
  for(const [y,h,r,c,t=r] of faixas){
    const A=anel(y,r),D=anel(y+h,t);
    cor(F,c);if(ultimo)liga(F,ultimo,A);
    liga(F,A,D);ultimo=D;
  }
  if(tampa)for(let i=2;i<8;i++)F.tri(ultimo[0],ultimo[i-1],ultimo[i]);
}
function pino(F,x,y,z,r=.074,c=fivela){chapa(F,c,pol(x,y,r,6),z,.046);}
function aro(F,c,x,y,z,ri,re,h,n=12,f=''){
  const fatia=(r,u)=>seq(n,i=>{
    const a=PI*(2*i+1)/n,s=r/cos(PI/n);return [x+sin(a)*s,y+u,z+cos(a)*s];
  });
  const a=fatia(ri,0),b=fatia(re,0),d=fatia(re,h),e=fatia(ri,h);
  cor(F,c);
  if(!f.includes('b'))liga(F,a,b);
  if(!f.includes('o'))liga(F,b,d);
  if(!f.includes('t'))liga(F,d,e);
  if(!f.includes('i'))liga(F,e,a);
}
function base(F,p,w,d){
  p.base=ret(0,0,w,d).map(([x,z])=>pt(x,-.3,z));
  b(F,xisto,0,-.30,0,w,.30,d,'');
}
function escama(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  const molde=[[0,-.62],[.46,-.16],[.53,.31],[0,.59],[-.53,.31],[-.46,-.16]];
  chapa(F,fivela,molde,0,.086);
  chapa(F,vinho,molde.map(p=>p.map(v=>v*.82)),.086,.051);
  chapa(F,frio,los(0,.02,.14,.303),.137,.03);
  F.sai();
}
// I · A dobradiça de bancada. O pino é uma peça única. Os quatro olhais alternam de folha.
function ferragem(F,p){
  F.em(-5.93,1.05,4.11);
  for(const s of par){
    const folha=[[.222,0],[.641,0],[.845,.132],[.845,.663],[.574,.836],[.222,.836]];
    chapa(F,azulado,folha.map(([x,y])=>[s*x,y]),-.066,.132,true,[s>0?0:4]);
    chapa(F,niquel,[[.274,.065],[.624,.065],[.781,.163],[.781,.622],[.545,.765],[.274,.765]].map(([x,y])=>[s*x,y]),.066,.034);
    for(const a of [.171,.586])pino(F,s*.372,a,.1,.059,ferro);
  }
  {
    torno(F,0,0,[[0,.889,.052,ferro],[.889,.063,.108,fivela,.079]]);
    for(let j=0;j<4;j++){
      const s=j%2?1:-1,y=.017+j*.204;
      aro(F,j%2?prata:niquel,0,y,0,.052,.113,.179,8,'i');
      b(F,j%2?niquel:azulado,.1675*s,y+.013,0,.109,.153,.083,'ed');
    }
  }
  // O recado de Vyrmheim permanece sob a presilha de couro.
  b(F,couro,.615,.235,.1145,.122,.309,.029,'+-');
  chapa(F,papel,[[.455,.206],[.787,.206],[.839,.555],[.469,.594]],.129,.026,true);
  chapa(F,madeira,ret(.594,.497,.19,.025),.155,.014);
  chapa(F,madeira,ret(.644,.426,.25,.018),.155,.014);
  chapa(F,madeira,ret(.58,.366,.123,.018),.155,.014);
  chapa(F,lacre,pol(.72,.308,.072),.155,.031);
  chapa(F,couro,ret(.61,.556,.126,.039),.155,.034);
  pino(F,.61,.557,.189,.023,ouro);
  F.sai();
  p.dobradica=pt(-5.93,1.05,4.11);p.recado=pt(-5.21,1.358,4.296);
  p.mao=pt(-5.93,2.002,4.11);p.eixoMao=pt(0,-1,0);
}
function balanca(F){
  F.em(-7.81,1.05,4.45);
  caixaCortada(F,ferro,0,0,0,.66,.102,.43,.087);
  coluna(F,cobre,0,.102,0,.125,.15,8,'b',.077);
  coluna(F,fivela,0,.252,0,.063,1.038,8,'bt');
  b(F,ferro,0,1.29,0,1.76,.109,.18,'');
  b(F,ouro,0,1.399,0,.174,.135,.158);
  chapa(F,fivela,los(0,1.349,.072,.045),.09,.06);
  pino(F,0,1.349,.15,.034,azulado);
  for(const s of par){
    const x=s*.7;
    // As duas alças abrem em V até a aba dos pratos.
    coluna(F,caldeira,x,.461,0,.14,.155,8,'',.355);
    for(const a of par){
      const u=x+a*.293,v=x+a*.047;
      chapa(F,fivela,[[u-.022,.616],[u+.022,.616],[v+.022,1.29],[v-.022,1.29]],-.018,.036,true,[0,2]);
    }
  }
  F.sai();
}
function vistoria(F,p){
  // A parede traseira toca a face sul da torre. O canal aflora entre duas braçadeiras.
  const x=-6.39;
  b(F,grafite,x,0,2.02,6.59,3.58,.3,'bt');
  for(let i=0;i<9;i++)b(F,i%2?no:madeira,x+(i-4)*.689,.1,2.209,.664,3.383,.078,'-');
  for(const s of par){
    const u=x+s*3.05;
    b(F,ferro,u,0,4.86,.423,.54,.47);
    b(F,no,u,.54,4.86,.276,2.621,.273,'bt');
    b(F,azulado,u,3.161,4.86,.418,.419,.467,'t');
    for(const y of [.207,3.369])pino(F,u,y,y<1?5.095:5.0935,.094);
  }
  // Consoles e testeira suportam uma cobertura de aço com neve soprada.
  b(F,ferro,x,3.58,3.742,6.8,.29,3.756,'');
  b(F,rubro,x,3.59,5.69,6.686,.198,.14,'-');
  for(let i=-3;i<=3;i++)pino(F,x+i*.931,3.682,5.76,.058);
  b(F,azulado,x,3.87,3.742,6.78,.108,3.748);
  const perfil=[[-9.71,3.978],[-3.077,3.978],[-3.34,4.064],[-4.36,4.164],[-6.07,4.074],[-8.41,4.207],[-9.66,4.166]];
  chapa(F,neve,perfil,1.886,3.698,true,[0]);
  for(const [u,h] of [[-9.42,.564],[-8.98,.296],[-8.62,.411],[-4.22,.373],[-3.72,.482]]){
    colunaHelada(F,u,3.58,5.49,h);
  }
  const canal=-7.041;
  torno(F,canal,2.57, [[0,.37,.25,ferro],[.37,.23,.206,caldeira],[.6,1.42,.169,cobre],[2.02,.13,.215,ferro],[2.15,.19,.168,brasa],[2.34,.1,.215,ferro],[2.44,.835,.169,cobre],[3.275,.305,.246,ferro]],0);
  p.veia=pt(canal,2.245,2.738);
  // O local do ferreiro fica à frente da Veia para receber a luz por trás.
  p.zelkar=pt(-5.93,0,3.508);
  for(const a of [-8.39,-4.272]){
    b(F,ferro,a,0,4.456,.329,.216,.846);
    b(F,no,a,.216,4.456,.249,.684,.684,'bt');
  }
  b(F,madeira,x,.9,4.456,4.93,.15,1.112,'');
  b(F,ferro,-6.331,.496,4.675,3.869,.178,.174,'ed');
  b(F,cobre,x,.914,5.034,4.871,.126,.044,'-');
  for(const u of [-8.41,-4.37])pino(F,u,.975,5.056,.055);
  ferragem(F,p);balanca(F);
  // Carimbo de Marca de Geada em descanso.
  const a=-4.491;
  torno(F,a,4.639,[[1.05,.093,.168,azulado],[1.143,.09,.122,prata,.067],[1.233,.183,.067,no,.096],[1.416,.081,.119,cobre]]);
  p.balcao=pt(x,1.05,5.012);p.carimbo=pt(a,1.497,4.639);
}
function colunaHelada(F,x,y,z,h){
  cor(F,geada).lofa([[y-h,.007,.007,x+.061,z],[y-.162*h,.089,.081,x,z],[y,.101,.082,x,z]],5,{t1:0});
}
function carga(F,p){
  F.em(5.84,0,3.989);
  for(const x of [-1.54,1.54]){
    b(F,no,x,0,0,.34,.271,2.059,'bt');
  }
  b(F,madeira,0,.271,0,4.884,.181,2.095,'');
  // Barras bem alinhadas. Tiras de couro apertam os dois flancos.
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const z=(j-2)*.359;
    b(F,[niquel,azulado,prata,azulado][(i+3*j)%4],0,.452+i*.256,z,4.421,.256,.334);
  }
  for(const x of [-1.54,1.54]){
    for(const s of par)b(F,couro,x,.452,s*.922,.218,.768,.074,s===1?'b-':'b+');
    b(F,couro,x,1.22,0,.218,.067,1.918,'b');
    chapa(F,fivela,ret(x,.916,.205,.234),.959,.038);
    pino(F,x,.916,.997,.071,ferro);
  }
  F.sai();
  p.carga=pt(5.84,1.22,3.989);
}

// O batedor reconhece a Marca de Geada pela presa branca cercada de gelo.
function marca(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  const molde=[[0,-.857],[.661,-.232],[.843,.376],[.49,.784],[-.49,.784],[-.843,.376],[-.661,-.232]];
  chapa(F,ferro,molde,0,.091);
  chapa(F,fivela,molde.map(([x,y])=>[x*.91,y*.91]),.091,.049);
  chapa(F,vinho,molde.map(([x,y])=>[x*.83,y*.83]),.14,.046);
  for(const a of par){
    chapa(F,prata,[[.066,-.141],[.488,.096],[.527,.385],[.247,.182]].map(([u,v])=>[a*u,v]),.186,.048);
    chapa(F,geada,[[.053,-.463],[.331,-.174],[.355,-.063],[.067,-.211]].map(([u,v])=>[a*u,v]),.186,.048);
  }
  chapa(F,frio,los(0,.299,.155,.275),.186,.084);
  F.sai();
}
function fresta(F,x,y,z,s=1){
  F.em(x,y,z,0,0,0,s);
  const moldura=[[-.365,0],[.365,0],[.365,1.387],[0,1.814],[-.365,1.387]];
  chapa(F,grafite,moldura,0,.143,false,[0]);
  chapa(F,azulado,moldura.map(([u,v])=>[u*.71,v*.87+.091]),.143,.027);
  for(const i of [0,1]){
    const v=.204+i*.515;
    if(i)chapa(F,luz,[[-.114,v],[.114,v],[.114,1.274],[0,1.515],[-.114,1.274]],.17,.022);
    else chapa(F,brasa,ret(0,v+.214,.228,.428),.17,.022);
  }
  b(F,niquel,0,-.113,.145,.901,.113,.29,'-');
  F.sai();
}
function torrePosto(F,s){
  const x=s*5.58;
  F.em(x,0,-1);
  // Cantos em chanfro, fiadas interrompidas pelo lintel da cancela.
  for(const [y,h,c] of [[0,.622,grafite],[.622,.162,azulado],[.784,3.573,xisto],[4.357,.178,ferro],[4.535,4.231,pedra],[8.766,.232,grafite],[8.998,.156,cobre],[9.154,.464,sombra]]){
    caixaCortada(F,c,0,y,0,5.72,h,5.72,.949,y<9.154);
  }
  // Frestas voltadas à estrada e aos dois flancos.
  for(const a of [0,s*H,PI]){
    F.em(0,0,0,0,a);
    for(const u of [-1.265,1.265]){
      if(a===PI&&s>0&&u>0)continue;
      fresta(F,u,6.366,2.86,.898);
      b(F,ferro,u,4.775,2.923,.28,1.111,.126,'-');
      pino(F,u,5.132,2.986);
    }
    if(a!==0||s>0){
      fresta(F,0,1.713,2.86,1.092);
      for(const u of [-1.59,1.59]){
        b(F,ferro,u,.251,2.91,.294,3.746,.1,'-');
        for(const y of [.491,3.697])pino(F,u,y,2.96,.11,niquel);
      }
    }
    if(a===0||a===PI&&s<0){
      const pano=[[-.69,8.463],[.69,8.463],[.69,5.284],[.359,5.396],[0,4.801],[-.359,5.396],[-.69,5.284]];
      chapa(F,vinho,pano,2.86,.061);
      chapa(F,rubro,[[0,4.916],[.558,5.849],[.558,8.127],[-.558,8.127],[-.558,5.849]],2.921,.057);
      marca(F,0,6.871,2.978,.777);
      b(F,cobre,0,8.208,2.967,1.312,.159,.092,'-');
      for(const r of par)pino(F,.527*r,8.285,3.013,.064,ouro);
    }
    F.sai();
  }
  F.em(0,0,0,0,-s*H);
  // Uma folha de cedro na extremidade da passarela.
  b(F,ferro,0,7.5,2.959,1.655,2.118,.198,'-bt');
  for(let i=-2;i<=2;i++)b(F,i%2?no:madeira,i*.256,7.546,3.092,.242,1.933,.068,'-');
  for(const y of [7.921,9.02])b(F,azulado,0,y,3.166,1.233,.137,.08,'-');
  pino(F,.366,8.456,3.126,.106);
  F.sai();
  caixaCortada(F,ferro,0,9.618,0,6.162,.318,6.162,1.033,true,true);
  caixaCortada(F,azulado,0,9.936,0,6.035,.204,6.035,1.022);
  caixaCortada(F,geada,0,10.14,0,5.927,.106,5.927,1.047);
  for(let i=0;i<4;i++){
    F.em(0,10.246,0,0,i*H);
    // Cada ameia tem seu próprio capuz de neve. O vento arrasta a crista para leste.
    for(const u of [-1.527,0,1.527]){
      const w=u?1.053:.91,h=u?1.201:.986;
      b(F,pedra,u,0,2.594,w,h,.655);
      b(F,ferro,u,.163,2.969,.163,h-.235,.095,'-');
      pino(F,u,h-.244,3.0165,.053,niquel);
      chapa(F,neve,[[u-w*.5,h],[u+w*.5,h],[u+w*.5,h+.077],[u+w*.28,h+.167],[u-w*.5,h+.115]],2.272,.638,true,[0]);
      if(u<0||i===2)colunaHelada(F,u,9.618-10.246,2.978,u?.58:.329);
    }
    F.sai();
  }
  // Sinaleiro de pulseira de cobre sobre o teto da torre.
  torno(F,0,0,[[10.246,.32,.488,ferro],[10.566,.156,.368,cobre],[10.722,.927,.23,ferro],[11.649,.271,.229,fivela,.501],
    [11.92,.57,.463,luz,.389],[12.49,.122,.388,cobre],[12.612,.446,.378,ferro,.069],[13.058,.175,.067,ouro,.02]]);
  F.sai();
}
function escadaPosto(F,p){
  // Lances de ferro em consola, 25 pisos e saída nivelada entre as duas guardas.
  // A via central continua livre sob toda a escada. A saída dobra para o adarve.
  b(F,ferro,0,7.116,-3.455,1.88,.384,1.41,'+-');
  b(F,xisto,1.945,7.116,-5.185,5.77,.384,2.05,'');
  for(const u of [3.812,4.714])b(F,ferro,u,7.116,-4.01,.111,.384,.3,'+-');
  // Duas mísulas de aço levam o balanço da varanda de volta à torre.
  for(const u of [3.812,4.714]){
    F.em(u-.13,0,0,0,H);
    chapa(F,azulado,[[3.86,5.363],[5.952,7.116],[3.86,7.116]],0,.26,true,[1,2]);
    F.sai();
  }
  F.em(0,0,-6.19,0,PI);
  for(let j=0;j<5;j++){
    const x=.472-j*1.211;
    b(F,azulado,x,7.547,.047,.203,.602,.094,'-');
    for(const y of [7.671,8.033])pino(F,x,y,.094,.053,fivela);
  }
  F.sai();
  for(const [x,z,w] of [[1.919,-6.116,5.698],[2.859,-4.244,3.694]]){
    b(F,ferro,x,7.5,z,w,.719,.148);
    b(F,neve,x,8.219,z,w,.061,.148);
  }
  for(const [x,z,d] of [[-.862,-4.373,3.224],[.862,-3.438,1.351]]){
    b(F,ferro,x,7.5,z,.131,.719,d);
    b(F,neve,x,8.219,z,.131,.061,d);
  }
  F.em(2.08,0,-5.16,0,-H);
  p.degraus=[];
  const n=25,d=.113,h=7.5/n;
  for(let i=0;i<n;i++){
    const z=-2.89-(n-i-1)*d,y=(i+1)*h;
    b(F,i%3?madeira:pinho,0,y-.119,z,1.376,.119,.28,i===n-1?'ed+':'ed');
    p.degraus.push(pt(2.08-z,y,-5.16));
  }
  const piso=-2.89-(n-1)*d-h*d/h;
  for(const s of par){
    const z=y=>piso+(d/h)*y;
    const tr=(y,dz)=>ret(.757*s,z(y)+dz,.138,.256).reverse().map(([x,v])=>[x,y,v]);
    cor(F,ferro).pele([tr(0,0),tr(7.5,0),tr(8.564,0)],{t0:0});
  }
  F.sai();p.pe=pt(2.08-piso,0,-5.16);p.alto=pt(4.83,7.5,-5.16);
}
function neveSoprada(F,x,z,w,d,h){
  const borda=[[-.51,.07],[-.26,.49],[.19,.4],[.49,.29],[.41,-.31],[.09,-.49],[-.33,-.38]];
  cor(F,geada).pele([[0,1,0],[.52,.87,0]].map(([y,s,a])=>borda.map(([u,v])=>[x+(u*s+a)*w,y*h,z+v*d*s])),{t0:0,t1:0});
  cor(F,neve).pele([[.52,.87,0],[.81,.55,-.11],[1,.23,-.19]].map(([y,s,a])=>borda.map(([u,v])=>[x+(u*s+a)*w,y*h,z+v*d*s])),{t0:0});
}
function posto(F,p){
  p.base=ret(0,0,19.6,12.8).map(([x,z])=>pt(x,-.30,z));
  b(F,xisto,0,-.30,0,19.6,.30,12.8,'t');
  // A pista corre rente às chapas do piso. Os rebordos são embutidos na própria fiada.
  const laje=(c,x,a,u,v)=>cor(F,c).quad([x,0,v],[u,0,v],[u,0,a],[x,0,a]);
  for(let i=0;i<10;i++){
    const a=-6.4+1.28*i,v=a+1.28;
    const X=[-9.8,-7.631,-5.86,-3.41,-2.17,-2.09,-1.923,-1.831,i%2?.77:-.77,1.831,1.923,2.09,2.17,3.41,5.86,7.631,9.8];
    for(let j=0;j<X.length-1;j++){
      const x=X[j],u=X[j+1],d=Math.min(j,15-j);
      if(d===4||d===6){laje(azulado,x,a,u,v);continue;}
      if(d===5){laje(i%2?caldeira:ferro,x,a,u,v);continue;}
      const c=d===7?[granito,'81889a','787e8f'][(i+j)%3]:[cinza,'60687b','666b7d','616579'][(i+j*3)%4];
      laje(c,x,a,u-.019,v-.018);
      laje(sombra,u-.019,a,u,v-.018);
      laje(sombra,x,v-.018,u,v);
    }
  }
  for(const [x,z,w,d,h] of [[-8.31,-5.04,2.68,1.65,.52],[-9.133,-2.63,.977,2.847,.489],[-9.178,.214,.744,2.947,.248],[9.113,1.258,1.221,2.754,.367],[8.977,3.54,.951,1.641,.308],[7.801,5.99,3.096,.731,.236],[-8.323,5.892,2.409,.891,.27]]){
    neveSoprada(F,x,z,w,d,h);
  }
  p.soleira={...pt(0,0,6.4),largura:4.6};p.traseira={...pt(0,0,-6.4),largura:4.6};
  p.ancoras=[{...pt(0,-.15,-6.4),largura:19.6,altura:.3}];
  for(const s of par){
    torrePosto(F,s);
    const f=s>0?'d':'e';
    b(F,ferro,2.51*s,0,-1,.42,5.891,2.923,'bt'+f);
    for(const t of [-1,1]){
      F.em(0,0,-1,0,t===1?0:PI);
      const u=2.51*s;
      b(F,azulado,u,.109,1.512,.377,5.547,.101,'-');
      for(const y of [.397,2.675,5.326])pino(F,u,y,1.5625,.115,fivela);
      b(F,cobre,u,5.929,t===1?2.035:1.815,.199,1.486,.13,'-');
      F.sai();
    }
  }
  b(F,sombra,0,5.891,-1,5.44,1.609,3.5,'ed');
  for(let j=-3;j<=3;j++){
    const x=.62*j;
    chapa(F,azulado,[[x-.136,5.891],[x,5.3],[x+.136,5.891]],.34,.236,true,[2]);
  }
  // Faixa externa da travessa. A insígnia fica toda acima da altura das cargas.
  {
    F.em(0,0,-1);
    b(F,ferro,0,5.924,1.86,5.414,1.491,.22,'-');
    for(const t of par){
      for(let i=0;i<3;i++){
        const w=1.141+i*.327;
        chapa(F,i?caldeira:ouro,[[w,6.127],[w+.214,6.282],[w+.486,7.226],[w+.244,6.977]].map(([x,y])=>[x*t,y]),1.97,.112);
      }
    }
    marca(F,0,6.697,1.97,1.231);
    F.sai();
  }
  // Parapeito contínuo à frente e duas guardas de 1,48 m na saída da escada.
  for(const [u,w,z] of [[0,4.752,.433],[-1.658,1.435,-2.584],[1.658,1.435,-2.584]]){
    b(F,ferro,u,7.5,z,w,.571,.274);
    b(F,pedra,u,8.071,z,w,.31,.269);
    b(F,neve,u,8.381,z,w-.043,.054,.251);
  }
  escadaPosto(F,p);vistoria(F,p);carga(F,p);
}


// I e II · Plataforma. Polias solidárias ao eixo X. A corrente à esquerda aciona o tambor.
// Os dois chanfros deixam o cais e o carro em contato só pela quina da soleira em repouso.
const eixoY=5.35,eixoZ=-1.9,R=1.6,cotaOlhal=3.75,desnivel=12,xc=1.86;
const zCab=-.30,zPeso=-3.50,yMotriz=1.30,zMotriz=2.795,raioCorrente=.65,xCorrente=-4.10;
function painelLateral(F,c,x,d,P,omite=[],tras=true){
  F.em(x,0,0,0,H);
  chapa(F,c,P,0,d,tras,omite);
  F.sai();
}
function sapata(F,s,z){
  // Guia inferior e trilho de correr. A aresta alta acompanha o patim.
  const x=s*1.516;
  b(F,ferro,x,0,z,.438,.113,.275);
  painelLateral(F,niquel,x-.201,.402,[[-z-.091,.113],[-z+.091,.113],[-z,.214]],[0]);
}
function meiaGuarda(F,s){
  // A base pousa na crista da sapata mesmo quando a folha recolhe para o lado.
  const x=s*.832;
  for(const y of [.214,1.169])b(F,y<1?ferro:fivela,x,y,0,1.646,.144,.13,'');
  for(const u of [.089,.815,1.57]){
    b(F,azulado,u*s,.358,0,.15,.4,.097,'bt');
    b(F,azulado,u*s,1.035,0,.15,.134,.097,'bt');
  }
  b(F,rubro,.832*s,.758,0,1.646,.277,.119,'');
  for(const a of [.183,1.42])pino(F,s*a,.89,.0595,.055,ouro);
}
function cais(F,y){
  F.em(0,y,0);
  painelLateral(F,xisto,-4.65,9.30,[[-5.50,-.42],[-1.68,-.42],[-1.68,-.081],[-1.60,0],[-5.50,0]],[3]);
  // Juntas escuras e duas fiadas de cobre marcam a entrada para quem chega.
  const laje=(c,a,b,u,v)=>cor(F,c).quad([a,0,v],[u,0,v],[u,0,b],[a,0,b]);
  const X=[-4.65,-4.181,-2.753,-1.336,-1.246,-1.16,1.16,1.246,1.336,2.753,4.181,4.65];
  for(let i=0;i<4;i++){
    const a=1.6+i*.975,z=a+.975;
    for(let j=0;j<11;j++){
      const k=Math.min(j,10-j),c=k===0?ferro:k===3?caldeira:k===4?azulado:k===5?(i%2?granito:cinza):[xisto,pedra,cinza][(i+j)%3];
      laje(c,X[j],a,X[j+1]-.019,z-.024);
      laje(sombra,X[j+1]-.019,a,X[j+1],z-.024);
      laje(grafite,X[j],z-.024,X[j+1],z);
    }
  }

  for(const s of par){
    sapata(F,s,1.934);
    // Grades paralelas à frente de embarque, por trás da guarda deslizante.
    for(const t of [1.312,2.756,4.308]){
      b(F,ferro,s*t,0,1.701,.161,1.133,.142);
      b(F,caldeira,t*s,1.133,1.701,.161,.18,.142);
    }
    for(const v of [.452,.936]){
      b(F,azulado,2.034*s,v,1.701,1.283,.137,.116,'ed');
      b(F,azulado,3.532*s,v,1.701,1.391,.137,.116,'ed');
    }
    for(const t of [2.105,3.522,5.279]){
      b(F,ferro,4.49*s,0,t,.222,1.226,.214,'b');
      b(F,caldeira,4.49*s,1.226,t,.222,.081,.214,'bt');
    }
    if(y===0&&s<0){
      b(F,niquel,-4.49,1.307,2.157,.241,.116,.513,'');
      b(F,niquel,-4.49,1.307,4.296,.241,.116,2.277,'');
    }else b(F,niquel,4.49*s,1.307,3.677,.241,.116,3.53,'');

  }
  // Baliza à direita do operador. A estação baixa recebe vidro cor de brasa.
  torno(F,4.49,2.105,[[1.423,.123,.09,ferro,.182],[1.546,.18,.185,cobre,.124],[1.726,.35,.113,ferro],
    [2.076,.104,.136,fivela,.241],[2.18,.426,.226,y?brasa:luz,.171],[2.606,.16,.214,ferro,.052],[2.766,.133,.052,cobre,.006]]);
  F.sai();
}
function mancal(F,x,y,z,r,d){
  // O furo de oito faces admite o veio ao longo de +X.
  const mold=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
  F.em(x,y,z,0,H);
  const P=mold.map(([a,b])=>[a*r,b*r]),Q=mold.map(([a,b])=>[a*.132/hypot(a,b),b*.132/hypot(a,b)]);
  const an=(A,u)=>A.map(p=>[...p,u]);
  const A=an(P,-d/2),D=an(P,d/2),C=an(Q,-d/2),E=an(Q,d/2);
  cor(F,ferro);liga(F,C,A);liga(F,D,E);liga(F,E,C);
  for(let i=2;i<8;i++){const j=(i+1)%8;F.quad(A[i],A[j],D[j],D[i]);}
  for(const a of par)for(const b of par)pino(F,a*.67*r,b*.67*r,d/2,.065,cobre);
  F.sai();
}
function portico(F,p){
  // As duas placas verticais e a travessa de fundo são as únicas faces fixadas à parede.
  const Y=-13.8;
  p.ancoras=par.map(s=>({...pt(s*3.05,-3.75,-5.50),largura:1.49,altura:20.10}));
  p.base=ret(0,-1.771,7.73,6.698).map(([x,z])=>pt(x,Y,z));
  b(F,sombra,0,Y,-1.771,7.73,.46,6.698,'-');
  p.guias=[];
  for(const s of par){
    b(F,pedra,3.05*s,Y,-5.31,1.49,20.10,.38,'');
    for(const z of [zCab,zPeso]){
      p.guias.push({...pt(s*2.413,-13.34,z),alto:4.49});
      b(F,niquel,2.413*s,-13.34,z,.156,17.83,.215,'bt');
      b(F,ferro,2.913*s,-13.34,z,.375,17.83,.407,'bt');
      for(const y of [-12.938,-6.117,1.82,3.693]){
        b(F,caldeira,s*2.913,y,z+.255,.36,.215,.103,'-');
        pino(F,s*2.913,y+.108,z+.3065,.065,ouro);
      }
    }
    b(F,azulado,s*2.925,4.49,eixoZ,1.224,.353,4.101,'');
    b(F,cobre,s*2.925,4.49,-4.53525,.997,.353,1.1695,'+-');
    for(const alta of [2.91,5.057]){
      b(F,ferro,3.02*s,alta,-5.05,1.244,.481,.14,'-');
      for(const u of [-.405,.405])pino(F,3.02*s+u,alta+.24,-4.98,.11,caldeira);
    }
    mancal(F,2.913*s,eixoY,eixoZ,.507,.553);
    // Pilares e tirantes em A. A base deixa livres os dois leitos dos cabos.
    const x=2.913*s-.133;
    for(const a of par)painelLateral(F,cobre,x,.266,
      [[eixoZ*-1+a*1.3965,-.971],[1.90+a*1.3965,.095],[1.90+a*.187,4.49],[1.90,4.49]].map(([v,y])=>[v,y]),
      [0,2]);
    for(const y of [0,-12]){
      b(F,ferro,s*3.442,y-.381,-1.72,.432,.269,6.8,'+-');
      // A costela triangular amarra o tabuleiro ao fundo de pedra.
      painelLateral(F,azulado,3.442*s-.143,.286,[[5.12,y-1.255],[5.12,y-.381],[-1.64,y-.381]],[0,1]);
    }
  }
  cais(F,0);cais(F,-12);
  const x=-4.489;
  b(F,ferro,x,0,zMotriz,.247,.984,.632,'b');
  mancal(F,x,yMotriz,zMotriz,.316,.247);
  // Pedestal da roda de corrente, deslocado para o lado de fora do comando.
}
function ferrule(F,x,z){
  torno(F,x,z,[[3.42,.095,.163,cobre],[3.515,.122,.14,ferro,.076],[3.637,.113,.078,ouro]]);
}
function cabine(F){
  painelLateral(F,ferro,-2.30,4.60,[[-1.524,-.308],[2.20,-.308],[2.20,-.095],[-1.524,-.095]]);
  for(let j=0;j<10;j++){
    const x=-2.3+j*.46;
    painelLateral(F,j%3===0?madeira:pinho,x,.46,[[-1.524,-.095],[2.2,-.095],[2.2,0],[-1.60,0]],[0],j===0);
  }
  for(const s of par){
    const u=s*2.104;
    for(const z of [-2.00,1.059])b(F,ferro,u,0,z,.181,1.222,.208,'bt');
    b(F,azulado,u,1.222,-.469,.208,.154,3.319,'');
    b(F,azulado,u,0,zCab,.208,1.222,.32,'bt');
    b(F,ferro,u,1.376,zCab,.208,1.707,.316,'bt');
    for(const y of [1.433,2.769]){
      b(F,cobre,u,y,-.089,.204,.194,.106,'-');pino(F,u,y+.097,-.036,.061);
    }
    b(F,ferro,u, .396,-1.178,.111,.18,1.436,'+-');
    b(F,ferro,u,.396,.4075,.111,.18,1.095,'+-');
    b(F,ferro,u,0,1.182,.174,1.18,.038,'-b');
    b(F,ferro,s*1.682,  .645,1.215,.92,.404,.028,'-');
    sapata(F,s,1.378);
    for(const i of par)b(F,caldeira,2.444*s,-.283,zCab+i*.205,.288,.167,.095,s>0?'e':'d');
    ferrule(F,xc*s,zCab);
  }
  b(F,ferro,0,3.083,zCab,4.54,.337,.425,'');
  b(F,cobre,0,3.162,-.0475,4.462,.17,.08,'-');
  escama(F,0,3.274,-.0075,.418);
  // Caixote de minério. O centro e a soleira ficam abertos para as mãos dos carregadores.
  b(F,no,0,0,-1.33,3.604,.791,1.292);
  for(let j=0;j<9;j++)b(F,j%2?pinho:madeira,(j-4)*.391,.062,-.632,.367,.646,.104,'-');
  for(const s of par)b(F,azulado,s*1.591,.079,-.546,.165,.611,.068,'-');
  b(F,azulado,0,.791,-1.33,3.604,.103,1.292);
  for(const a of par){
    b(F,no,a*1.742,.894,-1.33,.12,.268,1.277);
    b(F,madeira,0,.894,-1.33+a*.595,3.364,.26,.093,'bed');
  }
  // Duas cintas de aço de uma face à outra, abraçando a borda superior.
  for(const u of [-1.203,1.203]){
    b(F,ferro,u,.054,-.55,.16,.67,.06,'-t');
    pino(F,u,.276,-.52,.057,cobre);
    b(F,ferro,u,.724,-.587,.16,.439,.134,'t');
    b(F,ferro,u, .054,-2.014,.16,1.109,.076,'+t');
    b(F,azulado,u,1.163,-1.288,.16,.065,1.524,'');
  }
  // As seis pedras de baixo são cunhas. A face de fratura é o apoio inclinado
  // da pedra seguinte. Os contornos dos dois estratos são independentes.
  const calcario='a5a9ba',mafe='6f6b83',violeta='64425b';
  const corte=(x,z,w,d,contorno)=>contorno.map(([u,v])=>[x+w*u,z+d*v]);
  const fundo=()=>.894;
  function caco(P,base,topo,s,dx,dz,tom,face,veio){
    const x=P.reduce((q,p)=>q+p[0],0)/P.length,z=P.reduce((q,p)=>q+p[1],0)/P.length;
    const A=P.map(([u,v])=>[u,base(u,v),v]);
    const D=P.map(([u,v])=>{const a=x+s*(u-x)+dx,b=z+s*(v-z)+dz;return [a,topo(a,b),b];});
    const fila=t=>A.map((a,i)=>a.map((v,j)=>v*(1-t)+D[i][j]*t));
    const I=fila(.63),J=fila(.726);
    cor(F,tom);liga(F,A,I);cor(F,veio);liga(F,I,J);cor(F,tom);liga(F,J,D);
    cor(F,face);for(let i=2;i<D.length;i++)F.tri(D[0],D[i-1],D[i]);
    return D.map(([u,,v])=>[u,v]);
  }
  const a=(u,v)=>1.344+.253*(u+.76)-.147*(v+1.24);
  const b1=(u,v)=>1.493-.294*(u-.246)+.112*(v+1.393);
  const c=(u,v)=>1.31+.149*(u-.91)+.311*(v+1.17);
  const l=caco([[-1.042,-.807],[-.32,-.818],[-.284,-1.35],[-.531,-1.758],[-1.066,-1.523]],fundo,a,.96,.016,.02,mafe,calcario,cobre);
  const m=caco([[-.239,-.812],[.553,-.863],[.762,-1.44],[.254,-1.819],[-.234,-1.627]],fundo,b1,.939,-.004,.015,violeta,'ae7559',caldeira);
  const r=caco([[.635,-.814],[1.082,-.897],[1.093,-1.557],[.837,-1.507]],fundo,c,.971,-.011,.01,xisto,'7f849d',niquel);
  const meio=(P,k)=>P.map(([x,z])=>[x*k+(1-k)*P.reduce((q,p)=>q+p[0]/P.length,0),z*k+(1-k)*P.reduce((q,p)=>q+p[1]/P.length,0)]);
  caco(meio(l,.883),a,(u,v)=>1.717+.427*(u+.62)+.044*(v+1.194),.6,.159,.086,xisto,'c98c68',fivela);
  caco(meio(m,.753),b1,(u,v)=>1.958-.336*(u-.22)+.325*(v+1.304),.467,-.148,-.038,'654653','c3a9a3',cobre);
  caco(meio(r,.783),c,(u,v)=>1.674-.116*(u-.88)-.136*(v+1.246),.481,-.086,-.043,pedra,niquel,granito);
  for(const u of [-1.468,1.48]){
    const P=corte(u,-1.345,.143,.467,[[-1,.624],[-.337,1],[.833,.705],[1,-.581],[.104,-1],[-.86,-.724]]);
    caco(P,fundo,(x,z)=>1.394-.28*(z+1.318),.706,0,0,mafe,'a26d62',cobre);
  }
  caco([[-1.077,-1.587],[-.725,-1.761],[-.884,-1.862],[-1.103,-1.832]],fundo,(u,v)=>1.418+.12*u,.69,.054,0,violeta,'bb9971',fivela);
}
function contracarga(F){
  b(F,ferro,0,.173,zPeso,4.521,.307,1.409,'');
  for(let j=0;j<4;j++){
    const y=.48+j*.647;
    caixaCortada(F,[cinza,xisto,pedra,xisto][j],0,y,zPeso,4.301,.647,1.251,.116,j!==3);
  }
  for(const s of par){
    for(const t of par){
      const z=zPeso+t*.663;
      b(F,cobre,1.697*s,.48,z,.319,2.588,.075,t===1?'b-t':'b+t');
      for(const y of [.681,1.92,2.847]){
        F.em(0,0,zPeso,0,t<0?PI:0);
        pino(F,1.697*s,y,.7005,.095,fivela);F.sai();
      }
    }
    for(const i of par)b(F,caldeira,2.4195*s,.216,zPeso+i*.205,.318,.215,.095,s>0?'e':'d');
    ferrule(F,xc*s,zPeso);
  }
  b(F,azulado,0,3.068,zPeso,4.517,.352,1.46,'');
  for(const t of par){
    F.em(0,0,zPeso,0,t<0?PI:0);
    escama(F,0,2.038,.6255,1.347);
    F.sai();
  }
}

// O cubo prende os oito raios pelas faces planas e ambos os lábios cercam a garganta.
function polia(F,x,tipo){
  const grande=tipo==='polia',mao=tipo==='mao',n=grande?32:16;
  const r=grande?1.349:mao?.591:.433,w=grande?.108:.079,a=grande?.319:.191;
  const topo=grande?1.538*cos(PI/n):mao?.728:.558*cos(PI/n);
  F.em(x,0,0,0,0,-H);
  aro(F,ferro,0,-w,0,r,topo,2*w,n,grande?'bt':'');
  if(grande){
    for(const s of par){
      aro(F,cobre,0,s<0?-.169:.108,0,r,1.662,.061,n);
    }
  }
  aro(F,azulado,0,-w,0,.111,a,2*w,8,'i');
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,j*PI/4);
    b(F,j%2?caldeira:fivela,0,-w*.858,(a+r)*.5,grande?.161:.095,w*1.716,r-a,'+-');
    if(grande)for(const s of par){
      F.em(0,s*.169,1.504,s<0?PI:0);
      coluna(F,ouro,0,0,0,.052,.044,6);
      F.sai();
    }
    F.sai();
  }
  F.sai();
}
function eixo(F,grande){
  F.em(0,0,0,0,0,-H);
  const fim=grande?3.523:-3.426,ini=grande?-4.453:-4.842;
  coluna(F,niquel,0,ini,0,.111,fim-ini,8,'');
  F.sai();
  if(grande)for(const s of par)polia(F,s*xc,'polia');
  else polia(F,-3.595,'mao');
  polia(F,xCorrente,'corrente');
}
// A seção dos cabos não muda. Só os dois ramos retos correm nas suas guias de comprimento.
function sela(F){
  for(const s of par)cor(F,fivela).pele(seq(33,j=>{
    const a=PI*j/32;
    return seq(8,i=>{
      const b=(2*i+1)*PI/8,h=.058*(1/cos(PI/8)),r=R+h*cos(b);
      return [s*xc+h*sin(b),eixoY+r*sin(a),eixoZ+r*cos(a)];
    });
  }),{t0:0,t1:0});
}
function elo(F,d){
  const forma=(l,a)=>[[-.029,-l],[.029,-l],[a,.049-l],[a,l-.049],[.029,l],[-.029,l],[-a,l-.049],[-a,.049-l]];
  const face=(q,u)=>q.map(p=>[...p,u]);
  const A=forma(d*.661,.082),D=forma(d*.529,.052);
  const E=face(A,-.017),I=face(D,-.017),J=face(D,.017),K=face(A,.017);
  cor(F,niquel);liga(F,E,K);liga(F,J,I);
  cor(F,fivela);liga(F,K,J);liga(F,I,E);
}
function rodaElevador(cen,raiz){
  const T=THREE,mat=cen?.materialFundo||new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
  const malhas=[],guardas=[],olhais={cabine:[],peso:[]};
  function criar(nome,desenho,pai=raiz,n=0){
    const F=new B.Forma(251);desenho(F);
    const g=F.geo(),m=n?new T.InstancedMesh(g,mat,n):new T.Mesh(g,mat);
    m.name=nome;m.castShadow=m.receiveShadow=true;pai.add(m);malhas.push(m);return m;
  }
  const carro=criar('Carro de minério',cabine),peso=criar('Berço do contrapeso',contracarga);
  criar('Cabos nas gargantas',sela);
  const polias=criar('Tambor superior',F=>eixo(F,true)),motriz=criar('Roda motriz',F=>eixo(F,false));
  polias.position.set(0,eixoY,eixoZ);motriz.position.set(0,yMotriz,zMotriz);
  for(const s of par)for(const j of [0,1,2]){
    const m=criar(['Guarda do alto','Guarda do fundo','Guarda da cabine'][j],F=>meiaGuarda(F,s),j===2?carro:raiz);
    m.position.set(0,j===1?-12:0,j===2?1.378:1.934);guardas.push({m,s,j});
  }
  const ramos=[zCab,zPeso].map((z,j)=>{
    const m=criar(j?'Cabos do berço':'Cabos da cabine',F=>{
      for(const s of par)coluna(F,fivela,s*xc,0,z,.058,1,8,'bt');
    });
    const P=j?olhais.peso:olhais.cabine;
    for(const s of par)P.push(pt(s*xc,cotaOlhal,z));
    return {m,P};
  });
  // Duas tangentes de mesmo comprimento e dois semicírculos. O passo é de arco,
  // sem a compressão que apareceria se o giro fosse aproximado por uma poligonal.
  const dy=yMotriz-eixoY,dz=zMotriz-eixoZ,L=hypot(dy,dz),R2=raioCorrente;
  const meia=L+PI*R2,n=72,passo=2*meia/n,a0=Math.atan2(-dy,dz);
  const corrente=criar('Corrente de transmissão',F=>elo(F,passo),raiz,n);
  corrente.frustumCulled=false;
  const M=new T.Matrix4(),giro=new T.Matrix4().makeRotationY(H);
  function acionar(dist){
    for(let i=0;i<n;i++){
      const u=(dist+i*passo)%(2*meia),volta=u>=meia,t=u%meia;
      const a=a0+(volta?PI:0)+Math.max(0,t-L)/R2,v=Math.min(1,t/L);
      const y=(volta?yMotriz-v*dy:eixoY+v*dy)+R2*cos(a);
      const z=(volta?zMotriz-v*dz:eixoZ+v*dz)+R2*sin(a);
      M.makeRotationX(a+H);if(i%2)M.multiply(giro);M.setPosition(xCorrente,y,z);
      corrente.setMatrixAt(i,M);
    }
    corrente.instanceMatrix.needsUpdate=true;
  }
  const estado={u:0,curso:0,angulo:0,alto:0,baixo:0,passo,periodo:24,olhais,comprimentos:[0,0]};
  const suavizar=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function atualizar(t){
    const fase=((t%24)+24)%24,v=fase%12;
    const mover=suavizar((v-4)/8),u=fase<12?mover:1-mover;
    const a=suavizar((v-.1875)/.8125)*suavizar((3.8125-v)/.8125),d=u*desnivel;
    estado.u=u;estado.curso=d;estado.angulo=d/R;estado.alto=fase<12?a:0;estado.baixo=fase<12?0:a;
    carro.position.y=-d;peso.position.y=d-desnivel;
    polias.rotation.x=motriz.rotation.x=d/R;
    acionar(R2*d/R);
    for(const {m,s,j} of guardas)m.position.x=s*1.227*(j===0?estado.alto:j===1?estado.baixo:a);
    for(let j=0;j<2;j++){
      const {m,P}=ramos[j],y=cotaOlhal+(j?peso:carro).position.y;
      m.position.y=y;
      estado.comprimentos[j]=m.scale.y=eixoY-y;
      P[0].y=P[1].y=y;
    }
    return estado;
  }
  atualizar(0);
  return {carro,cabine:carro,peso,polias,motriz,guardas,corrente,ramos,malhas,olhais,estado,atualizar};
}
function contrapeso(cen,F,p){
  p.superior={...pt(0,0,5.5),largura:3.30};p.inferior={...pt(0,-12,5.5),largura:3.30};
  p.soleira=p.superior;p.eixos=par.map(s=>({...pt(s*xc,eixoY,eixoZ),raio:R}));
  p.operador=pt(-2.907,0,3.377);
  p.maos=[pt(-3.516,1.699,3.328),pt(-3.516,1.038,3.405)];
  p.envelope={min:pt(-4.842,-12.308,-4.25),max:pt(3.523,7.022,3.549)};
  portico(F,p);
  p.montarMovel=raiz=>rodaElevador(cen,raiz);
}


// II · Adro da Escama Carmesim. A primeira laje avança até a borda.
// A outra cota leva à frente da Veia rachada, por fora da carga do templo.
function guarda(F,a,x,y,z,h=1.12,c=caldeira){
  const n=Math.ceil((x-a)/2.05);
  for(let j=0;j<=n;j++){
    const u=a+j*(x-a)/n;
    b(F,ferro,u,y,z,.172,h,.173,'bt');
  }
  b(F,c,(x+a)*.5,y+h,z,x-a+.223,.122,.201,'');
  for(let j=0;j<n;j++){
    const u=a+(j+.5)*(x-a)/n;
    b(F,azulado,u,y+h*.416,z,(x-a)/n-.172,.134,.111,'ed');
  }
}
function pisoCamara(F,p){
  p.base=ret(0,-.113,20.60,15.374).map(([x,z])=>pt(x,-5.53,z));
  p.ancoras=[{...pt(0,-2.821,-7.80),largura:20.60,altura:4.658}];
  p.soleira={...pt(0,0,7.8),largura:3.50};
  b(F,sombra,0,-5.53,-.113,20.60,.38,15.374,'');
  b(F,grafite,0,-5.15,-7.474,20.60,4.658,.652,'bt');
  // Rebaixo sob a escada e o posto de trabalho. Quatro dentes de basalto sob a baia.
  for(const x of [2.4,4.69,7.114,9.65]){
    painelLateral(F,pedra,x-.336,.672,[[7.148,-5.15],[7.148,-4.019],[-7.355,-4.019],[-5.285,-5.15]],[0,1,3]);
  }
  b(F,xisto,6.055,-4.019,.326,8.49,.419,14.948,'-');
  // Pilares curtos em planta octogonal. A face superior de cada capitel encosta na laje.
  for(const [x,z,r] of [[-8.848,5.899,1.02],[-6.535,5.718,.808],[-4.488,6.024,.745],[-2.33,5.337,1.06],[.281,5.254,.96],
      [-8.907,.766,1.01],[-5.311,.912,1.225],[-1.954,.69,1.079],[-8.034,-4.93,1.272],[-3.854,-4.367,1.346],[.122,-4.806,1.015]]){
    torno(F,x,z,[[-5.15,.322,r,xisto,.874*r],[-4.828,2.612,.874*r,pedra,.711*r],
      [-2.216,.174,.738*r,ferro],[-2.042,.243,.719*r,cobre],[-1.799,1.307,.831*r,sombra,1.164*r]],0);
  }
  for(const x of [3.412,6.303,9.02]){
    b(F,pedra,x,-3.6,-2.173,1.13,3.108,1.511,'bt');
  }
  // Os painéis de piso terminam na frente da escada. A borda do serviço fica recuada.
  b(F,sombra,0,-.492,-3.31,20.60,.492,8.98,'t');
  b(F,grafite,-1.15,-.492,4.49,18.30,.492,6.62,'-t');
  const laje=(c,u,x,z,v)=>cor(F,c).quad([u,0,v],[x,0,v],[x,0,z],[u,0,z]);
  const X=[-10.30,-8.44,-6.414,-4.604,-2.809,-1.909,-1.832,-1.555,-1.477,1.477,1.555,1.832,1.909,2.809,4.604,6.414,8.0,8.44,10.30];
  for(const [a,z,n] of [[-7.8,1.18,6],[1.18,7.80,5]]){
    for(let i=0;i<n;i++)for(let j=0;j<X.length-1;j++){
      const x=X[j],u=X[j+1],b=a+(z-a)*i/n,d=a+(z-a)*(i+1)/n;
      if(x>=8&&a>0)continue;
      const k=Math.abs(j-8);
      const c=k===2?(a>0&&i>=3?caldeira:brasa):k===1||k===3?cobre:k===0?[grafite,sombra][i%2]:[xisto,pedra,'594954'][(i+j)%3];
      laje(c,x,u-.023,b,d-.02);laje(breu,u-.023,u,b,d-.02);laje(breu,x,u,d-.02,d);
    }
  }
  p.veia=par.map(a=>({...pt(a*1.694,0,4.951),tangente:pt(0,0,-1),largura:.254}));
  guarda(F,-9.992,-1.951,0,7.587,.913);
  guarda(F,1.951,7.424,0,7.587,.913);
  F.em(-10.045,0,0,0,H);guarda(F,-7.326,7.447,0,0,.958);F.sai();
  F.em(10.045,0,0,0,H);guarda(F,-.871,7.447,0,0,.958);F.sai();
}
function escadaTemplo(F,p){
  const z=1.18;
  p.degraus=[];p.servico=pt(9,0,z);
  // Piso inicial e patamar embaixo. O último espelho termina exatamente no piso da baia.
  b(F,xisto,9,-3.6,.863,1.982,3.108,.634,'bt');
  for(let i=0;i<17;i++){
    const y=-(i+1)*.2,u=z+i*.278;
    b(F,i%3===0?pedra:xisto,9,-3.60,u+.139,1.982,3.6+y,.278,'b-');
    p.degraus.push(pt(9,y,u+.139));
  }
  p.patamar=pt(9,-3.6,6.861);
  // Os dois corrimãos descem com a escada, apoiados nos próprios degraus.
  for(const s of par){
    const x=9+s*.874,Y=(u)=>-.2+.988-.2*(u-z-.139)/.278;
    for(const i of [0,4,8,12,16]){
      const y=-(i+1)*.2,u=z+i*.278+.139;
      const A=ret(x,y,.123,.14); // extremos de cada montante no plano XZ
      const forma=A.slice().reverse().map(([X,a])=>[X,u+a-y]);
      cor(F,ferro).pele([forma.map(([X,Z])=>[X,y,Z]),forma.map(([X,Z])=>[X,Y(Z),Z])],{t0:0,t1:0});
    }
    const a=z+.024,d=z+.278*17-.024;
    painelLateral(F,fivela,x-.079,.158,[[-d,Y(d)],[-a,Y(a)],[-a,Y(a)+.13],[-d,Y(d)+.13]]);
  }
  guarda(F,2.028,3.019,-3.6,7.579,.829);
  guarda(F,6.411,10.062,-3.6,7.579,.829);
  b(F,cobre,4.715,-3.315,7.579,3.22,.128,.126,'ed');
  // Guarda de manutenção. O cabo de solda chega por cima, fora da faixa de vapor.
  guarda(F,2.344,6.965,-3.6,6.178,.694,ferro);
}
function fissura(F,p){
  const y=-2.34,z=5.406,x=4.62,r=.56,k=.56*Math.tan(PI/8);
  const P=[[-k,r],[k,r],[r,k],[r,-k],[k,-r],[-k,-r],[-r,-k],[-r,k]];
  // Seções no plano YZ, de −X a +X. A face frontal recebe bordas independentes.
  function trecho(c,a,b,e=1,f=''){
    const A=P.map(([u,v])=>[a,y+u*e,z+v*e]),D=P.map(([u,v])=>[b,y+u*e,z+v*e]);
    cor(F,c);
    for(let i=0;i<8;i++){
      if(i===0&&f.includes('v'))continue;
      if(i===4&&f.includes('a'))continue;
      const j=(i+1)%8;
      F.quad(A[i],D[i],D[j],A[j]);
    }
    for(let i=1;i<7;i++){
      if(!f.includes('d'))F.tri(D[0],D[i+1],D[i]);
      if(!f.includes('e'))F.tri(A[0],A[i],A[i+1]);
    }
  }
  b(F,xisto,4.674,-3.6,4.115,5.301,3.108,.728,'bt');
  for(const a of [2.864,6.553]){
    // Dois colares em caixa, apoiados nas consolas e ajustados à rocha.
    b(F,ferro,a,y-.245,4.6055,.548,.49,.253,'+-');
    trecho(ferro,a-.309,a+.309,.674/.56,'');
  }
  trecho(azulado,2.025,2.555,1,'d');
  trecho(cobre,3.173,3.507,1,'e');
  trecho(ferro,3.507,3.619,1,'e');
  trecho(caldeira,3.619,5.723,1,'ev');
  trecho(rubro,5.723,5.932,1,'e');
  trecho(cobre,5.932,6.244,1,'ed');
  trecho(azulado,6.862,7.181,1,'e');
  // As duas curvas em esquadria atravessam flanges aparafusados no paredão.
  for(const [s,a] of [[-1,2.025],[1,7.181]]){
    const x0=a+s*.335,anel=(u,r=.45)=>P.map(([v,w])=>[x0+s*w*r,y+v*r,u]);
    b(F,xisto,s<0?1.662:7.609,-3.143,4.115,s<0?.723:.569,2.651,.728,s<0?'dt':'et');
    b(F,azulado,x0,-2.753,4.533,.756,.826,.108,'-');
    for(const u of par)for(const v of par)pino(F,x0+u*.301,y+v*.317,4.587,.052,ouro);
    const A=P.map(([v,w])=>[a,y+v*.45,z+w*.45]);
    const I=P.map(([v,w])=>[x0+s*w*.45,y+v*.45,z+w*.45]);
    const trecho=(t,A,D)=>{cor(F,t);if(s>0)liga(F,D,A);else liga(F,A,D);};
    trecho(cobre,A,I);trecho(azulado,I,anel(5.064));
    trecho(s<0?brasa:rubro,anel(5.064),anel(4.912));
    trecho(cobre,anel(4.912),anel(4.811));
    trecho(caldeira,anel(4.811),anel(4.718,.559));
    trecho(ferro,anel(4.718,.559),anel(4.587,.559));
  }
  for(const x0 of [2.864,6.553]){
    b(F,azulado,x0,-2.57,6.115,.495,.46,.07,'-');
    for(const a of par)for(const c of par)pino(F,x0+a*.129,-2.34+c*.134,6.15,.071,fivela);
  }
  const pos=seq(7,j=>({x:x+[-.105,-.036,-.064,0,-.009,.072,.084][j],y:y+(j-3)*k/3,z:z+r}));
  const e=.052;
  for(let i=0;i<6;i++){
    const a=pos[i],b=pos[i+1];
    for(const s of par){
      const m=s<0?3.619:5.723,l=a.x+s*e,h=b.x+s*e;
      const A=[l,a.y,z+r],D=[h,b.y,z+r],I=[l,a.y,z+r-.111],J=[h,b.y,z+r-.111];
      cor(F,caldeira);
      if(s<0)F.quad([m,a.y,z+r],A,D,[m,b.y,z+r]);
      else F.quad(A,[m,a.y,z+r],[m,b.y,z+r],D);
      cor(F,s>0?vinho:ferro);
      if(s<0)F.quad(A,I,J,D);else F.quad(I,A,D,J);
    }
    cor(F,brasa).quad([a.x-e,a.y,z+r-.111],[a.x+e,a.y,z+r-.111],[b.x+e,b.y,z+r-.111],[b.x-e,b.y,z+r-.111]);
  }
  for(const [j,a] of [[0,pos[0]],[6,pos[6]]]){
    const A=[a.x-e,a.y,z+r],D=[a.x+e,a.y,z+r],I=[a.x-e,a.y,z+r-.111],J=[a.x+e,a.y,z+r-.111];
    cor(F,vinho);if(j===0)F.quad(A,D,J,I);else F.quad(I,J,D,A);
  }
  p.fenda={a:pos[0],b:pos[6],normal:pt(0,0,1),linha:pos,largura:2*e,profundidade:.111};
  p.solda=pos[3];p.zelkar=pt(4.127,-3.60,6.727);
  p.ferramenta={de:pt(4.416,-2.026,6.478),ate:p.solda};
}

// As juntas das escamas são desencontradas. Os quatro planos do metal
// fazem uma nervura em relevo na parte central de cada escama.
function escamas(F,x,z,w,y,h,n,k){
  const dx=w/n,dy=h/k;
  for(let j=0;j<k;j++){
    const b=y+j*dy+.027,l=dy-.047,m=j%2;
    for(let i=0;i<n+m;i++){
      const u=Math.max(0,i-.5*m)*dx+x+.013,v=Math.min(n,i+1-.5*m)*dx+x-.013,t=(u+v)/2;
      const P=[[t,b],[v,b+l*.295],[v,b+l],[u,b+l],[u,b+l*.295]];
      const A=P.map(p=>[...p,z]),D=P.map(p=>[...p,z+.066]);
      cor(F,vinho);liga(F,A,D);
      const c=[rubro,['8c2639',.32],['ba3738',.39],['981d2e',.42]][(i+j*3)%4];
      for(let l=0;l<P.length;l++){
        cor(F,l===1||l===2?c:l===4?lacre:rubro);
        F.tri(D[l],D[(l+1)%P.length],[t,b+dy*.652,z+.184]);
      }
    }
  }
}
function mascara(F,x,y,z,s){
  F.em(x,y,z,0,0,0,s);
  const face=(c,P,z,d,a=1)=>chapa(F,c,P.map(([u,v])=>[a*u,v]),z,d);
  // O dragão votivo usa a mesma cor das placas. Focinho e dentes são volumes separados.
  chapa(F,fivela,pol(0,0,1.584,12),0,.096);
  chapa(F,ferro,pol(0,0,1.439,12),.096,.058);
  chapa(F,vinho,pol(0,0,1.331,12),.154,.034);
  for(const a of par){
    face(ouro,[[.33,.54],[.788,.268],[1.166,.611],[1.492,1.338],[.838,.866],[.574,.848]],.188,.243,a);
    face(cobre,[[.934,.619],[1.286,1.049],[1.147,.61],[.942,.428]],.431,.036,a);
    face(lacre,[[.507,-.627],[1.119,-.369],[.961,-.201],[1.305,.189],[.681,.133]],.188,.221,a);
  }
  b(F,vinho,0,-.578,.3275,.476,1.225,.279,'+-');
  const faceD=[[0,-1.183],[.433,-.842],[.625,-.208],[.941,.224],[.644,.631],[0,1.037],[-.644,.631],[-.941,.224],[-.625,-.208],[-.433,-.842]];
  chapa(F,rubro,faceD,.467,.188,true);
  for(const a of par){
    face(ferro,[[.115,-.27],[.476,-.109],[.754,.327],[.126,.083]],.655,.052,a);
    face(luz,[[.183,-.152],[.401,-.04],[.619,.193],[.233,.048]],.707,.031,a);
    face(fivela,[[.121,.127],[.755,.393],[.897,.625],[.324,.423]],.655,.131,a);
    face(ouro,[[.211,-.807],[.376,-1.075],[.426,-.746]],.655,.062,a);
  }
  chapa(F,lacre,los(0,.282,.066,.494),.655,.18);
  b(F,vinho,0,-.679,.7765,.295,.262,.243,'+-');
  chapa(F,caldeira,[[-.328,-.835],[.328,-.835],[.464,-.436],[0,-.249],[-.464,-.436]],.898,.133,true);
  for(const a of par)face(breu,[[.091,-.67],[.214,-.489],[.334,-.518],[.221,-.71]],1.031,.079,a);
  F.sai();
}
function agulha(F,x){
  F.em(x,0,3.706);
  torno(F,0,0,[[0,.51,1.255,grafite],[.51,.208,1.145,cobre],[.718,.224,1.115,ferro,.921],
    [.942,5.93,.921,vinho],[6.872,.234,.948,cobre],[7.106,1.966,.934,rubro],
    [9.072,.273,.903,ferro,1.184],[9.345,.133,1.16,caldeira],[9.478,.097,1.121,grafite],
    [9.575,1.928,1.181,rubro,.571],[11.503,.091,.581,cobre],[11.594,1.419,.642,lacre,.193],
    [13.013,.295,.192,fivela,.092],[13.308,.793,.091,ouro,.006]]);
  for(const a of [0,H,-H]){
    F.em(0,0,0,0,a);
    fresta(F,0,2.52,.921,.761);
    chapa(F,ferro,los(0,5.754,.304,.718),.921,.114);
    chapa(F,brasa,los(0,5.754,.178,.514),1.035,.061);
    chapa(F,ouro,los(0,8.038,.282,.75),.934,.078);
    chapa(F,luz,los(0,8.038,.167,.6),1.012,.046);
    F.sai();
  }
  F.sai();
}
function altar(F,p){
  p.altar=pt(0,1.462,-5.394);
  caixaCortada(F,grafite,0,0,-5.394,4.262,.273,2.381,.439);
  caixaCortada(F,cobre,0,.273,-5.394,3.78,.126,2.052,.331);
  caixaCortada(F,breu,0,.399,-5.394,3.316,.82,1.913,.236,false);
  b(F,grafite,0,1.219,-5.394,3.823,.243,2.031,'');
  for(const s of par){
    b(F,cobre,1.261*s,.497,-4.4035,.176,.624,.068,'-');
    chapa(F,brasa,los(.673*s,.794,.171,.291),-4.4375,.079);
  }
  escama(F,0,.839,-4.4375,.62);
  torno(F,0,-5.394,[[1.462,.244,.441,cobre,.791],[1.706,.16,.791,ferro],[1.866,.082,.715,fornalha]]);
  chama(F,0,1.948,-5.394,1.234);
  // A pedra do fundo fica aberta no centro sobre a chama.
  const D=[-.138,.072,-.451,.096,.44,.051,.295,-.539,.164];
  const y=i=>1.24+i*.819;
  for(let i=0;i<D.length-1;i++)for(const [c,l,z,d] of [[vinho,.524,-7.148,.112],[brasa,.317,-7.036,.075],[luz,.079,-6.961,.041]]){
    const q=D[i],r=D[i+1];
    chapa(F,c,[[q-l,y(i)],[q+l,y(i)],[r+l,y(i+1)],[r-l,y(i+1)]],z,d,false,i?[0]:[]);
  }
}
function chama(F,x,y,z,k){
  const fora=[[0,.324,.278,0],[.36,.402,.365,.017],[.988,.238,.259,-.194],[1.661,.009,.011,.08]];
  cor(F,brasa).lofa(fora.map(([a,r,t,u])=>[y+a*k,r*k,t*k,x+u*k,z]),6,{t0:0});
  const labareda=[[0,.102,.109,.51],[.22,.142,.116,.498],[.801,.006,.007,.367]];
  for(const a of par)cor(F,luz).lofa(labareda.map(([v,r,t,u])=>[y+v*k,r*k,t*k,x+a*u*k,z+.193*k]),5,{t0:0});
}
function lampada(F,x,z){
  torno(F,x,z,[[0,.233,.629,grafite],[.233,.194,.548,cobre,.308],[.427,.827,.32,ferro,.25],
    [1.254,.371,.298,cobre,.65],[1.625,.143,.65,ferro],[1.768,.085,.612,luz]]);
  chama(F,x,1.853,z,.782);
}
function templo(F,p){
  pisoCamara(F,p);escadaTemplo(F,p);fissura(F,p);
  p.entrada={...pt(0,0,2.034),largura:3.52,altura:5.266};
  const z=2.034;
  // Fundo talhado no paredão e duas ombreiras maciças.
  b(F,grafite,0,0,-7.474,12.858,8.601,.652,'bt');
  for(const s of par){
    b(F,sombra,4.9605*s,0,-3.137,2.937,8.601,8.022,'b-t+');
    b(F,vinho,4.2375*s,0,1.454,4.383,8.601,1.16,'bt');
    b(F,grafite,1.903*s,0,1.454,.286,5.266,1.16,s<0?'bet':'bdt');
    F.em(0,0,0,0,s>0?-H:H);
    for(const u of [-5.866,-2.393,.373]){
      fresta(F,s*u,2.122,3.492,1.086);
    }
    F.sai();
  }
  for(const s of par){
    const x=s>0?2.542:-6.344;
    escamas(F,x,z,3.802,1.199,6.707,4,8);
    b(F,ferro,s*4.447,0,2.147,3.802,.832,.226,'-b');
    b(F,caldeira,s*4.447,.832,2.138,3.802,.214,.208,'b-');
    b(F,ferro,2.172*s,0,2.25,.472,5.137,.432,'b-');
    for(const y of [.206,4.538]){
      b(F,cobre,2.172*s,y,2.548,.434,.423,.164,'-');
      pino(F,2.172*s,y+.212,2.63,.127,ouro);
    }
    agulha(F,s*5.199);
    lampada(F,3.126*s,3.764);
    // Arquibancada cega do lado da rocha. As estreitas janelas acompanham a fiada.
    F.em(6.429*s,0,0,0,s*H);
    for(const u of [-.221,2.189,5.69]){
      const x=s*u;
      fresta(F,x,2.833,0,1.274);
      b(F,cobre,x,5.24,.071,.276,2.618,.142,'-');
      pino(F,x,5.47,.142,.083,fivela);
    }
    F.sai();
  }
  b(F,breu,0,5.266,1.454,4.092,3.335,1.16,'edt');
  b(F,ferro,0,5.423,2.176,4.893,2.776,.284,'-');
  mascara(F,0,6.831,2.318,.862);
  b(F,grafite,0,8.601,-2.619,13.366,.312,9.778,'');
  b(F,cobre,0,8.913,-2.619,13.18,.133,9.685);
  // A cobertura em duas águas deixa a silhueta baixa entre as duas agulhas.
  painelLateral(F,vinho,-6.47,12.94,[[-2.109,9.046],[7.503,9.046],[7.503,9.382],[2.594,10.802],[-2.109,9.38]],[0]);
  b(F,cobre,0,9.096,2.16,12.912,.176,.102,'-');
  // Duas linhas de escamas de cobre nas ombreiras do brasão.
  for(const s of par){
    for(let j=0;j<2;j++){
      const u=1.612+j*.351;
      chapa(F,j?caldeira:fivela,[[u*s,6.11],[(u+.193)*s,6.352],[(u+.373)*s,7.465],[(u+.166)*s,7.295]],2.318,.086);
    }
  }
  altar(F,p);
}


// III · A bancada e o leito ficam em duas cotas. A água de fogo continua pela integração.
// O recuo da fenda permanece vazio para o Coração, antes e depois do combate.
const escoria='423140',hematita='684451',roxo='392836',latita='4a3642',barro='805248';
function leito(F,p){
  p.base=[[-12,-9.5],[12,-9.5],[12,1.35],[5.509,1.35],[5.509,-2.32],[-1.218,-2.32],[-1.218,1.35],[-12,1.35]].map(([x,z])=>pt(x,-8.5,z));
  p.ancoras=[{...pt(0,-4.25,-9.50),largura:24,altura:8.50}];
  p.canal=par.map(a=>({de:pt(12*a,-6.4,1.35),ate:pt(12*a,-6.4,9.5),tangente:pt(1,0,0),largura:8.15}));
  p.jato={...pt(2.20,-5.90,5.65),raio:1.15};
  p.berco={...pt(2.20,-3.85,1.35),raio:2.85,altura:5.70};
  b(F,roxo,0,-8.5,-5.91,24,7.86,7.18,'t');
  b(F,escoria,-6.609,-8.5,-.485,10.782,7.86,3.67,'t-');
  b(F,latita,8.7545,-8.5,-.485,6.491,7.86,3.67,'t-');
  // As nervuras sob o adro canalizam os filetes luminosos para a superfície da rocha.
  const P=[[-1.06,-7.321],[-.476,-5.684],[.38,-5.288],[.647,-4.228],[.408,-3.227],[1.828,-2.276],[1.651,-.768]];
  const Q=[[5.294,-6.728],[4.881,-5.319],[4.171,-4.729],[4.585,-3.243],[3.416,-2.842],[3.084,-1.665],[3.624,-.66]];
  function veio(P,l,c,z,h){
    for(let i=0;i<P.length-1;i++){
      const [x,y]=P[i],[u,v]=P[i+1];
      chapa(F,c,[[x-l,y],[x+l,y],[u+l,v],[u-l,v]],z,h,false,i?[0]:[]);
    }
  }
  for(const V of [P,Q]){
    veio(V,.148,cobre,-2.32,.162);veio(V,.071,brasa,-2.158,.054);
  }
  veio([[1.937,-7.42],[2.784,-5.963],[2.463,-5.188],[2.869,-4.347],[2.561,-3.968]],.14,brasa,-2.32,.091);
  // Costelas do berço. O teto até Z1,35 recebe pedra só acima de Y−1.
  for(const [x,a,w] of [[-.703,.303,.981],[.565,.19,1.26],[1.85,.339,1.26],[3.162,.251,1.348],[4.698,.322,1.562]]){
    b(F,x<1?latita:hematita,x,-.64-a,-.364,w,a,3.213,'t');
  }
  // A frente do basalto recua e avança em bandas. As seções de entrada e saída da lava
  // conservam Z1,35 em ambas as bordas. Cada junta encosta na parede de trás.
  const dentes=[
    [-11.94,-10.455,-2.162,1.221,barro],[-10.407,-9.406,-2.056,1.575,escoria],
    [-9.347,-7.808,-5.033,1.278,hematita],[-7.771,-6.44,-4.157,1.967,latita],
    [-6.371,-5.014,-5.213,1.678,hematita],[-4.95,-3.491,-3.676,2.791,escoria],
    [-3.424,-2.143,-4.183,2.395,barro],[-2.116,-1.333,-2.159,2.046,latita],
    [5.626,6.523,-3.551,3.337,escoria],[6.591,8.29,-2.06,2.271,barro],
    [8.316,9.478,-1.933,1.614,hematita],[9.523,10.83,-2.04,1.205,escoria],
    [10.91,11.915,-2.012,.949,hematita]
  ];
  for(const [i,[a,b,t,d,c]] of dentes.entries()){
    const x=(a+b)*.5,r=(b-a)*.5;
    const pt=(y,k,u,l)=>[[x-r*k+u,y,1.35+d*l*.80],[x-.231*r+u,y,1.35+d*l],
        [x+r*k+u,y,1.35+d*l*.709],[x+r*k+u,y,1.35],[x-r*k+u,y,1.35]];
    const A=[pt(-7.399,.996,0,1),pt(-6.06,.926,r*.071,.88),
      pt(t-.472,.927,-r*.062,.921),pt(t,.54,r*.111,.462)];
    cor(F,c);
    for(let j=0;j<A.length-1;j++)for(const k of [0,1,2,4]){
      const l=(k+1)%5;
      cor(F,j===2?c:k===1?c:(i+k)%2?latita:escoria);
      F.quad(A[j][k],A[j][l],A[j+1][l],A[j+1][k]);
    }
    cor(F,i%2?hematita:barro);for(let j=1;j<4;j++)F.tri(A[3][0],A[3][j],A[3][j+1]);
    cor(F,roxo);for(let j=1;j<4;j++)F.tri(A[0][0],A[0][j+1],A[0][j]);
  }
  // Agulhas internas de basalto. Arestas quebradas acompanham a direção de cada lasca.
  for(const s of par){
    const x=s<0?-1.218:5.509;
    F.em(x,0,0,0,-s*H);
    const rocha=(u,y,a,v,d,c,g)=>{
      const anel=(j,t,k,e)=>{
        const r=a*k;
        return [[s*u-r+e,j,0],[s*u+r+e,j,0],[s*u+r*.77+e,j,d*t*.65],
            [s*u+e-r*.13,j,d*t],[s*u-r*.82+e,j,d*t*.714]].reverse();
      };
      const A=[anel(y,.23,.42,-a*.235),anel(y+.74,.96,.91,-a*.067),anel(v-.677,1,.895,a*.072),anel(v,.284,.54,a*.186)];
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        if(i===3)continue;
        const n=(i+1)%5;
        cor(F,i===1?c:i===2?g:latita).quad(A[j][i],A[j][n],A[j+1][n],A[j+1][i]);
      }
      for(const [B,c] of [[A[3],barro],[A[0].slice().reverse(),roxo]])for(let i=2;i<5;i++)cor(F,c).tri(B[0],B[i-1],B[i]);
    };
    rocha(-1.55,-7.384,.574,s<0?-1.255:-2.67,1.056,escoria,hematita);
    rocha(-.454,-7.141,.463,s<0?-3.481:-1.117,.654,hematita,escoria);
    rocha(.616,s<0?-4.286:-6.961,.533,s<0?-1.141:-1.617,.311,escoria,latita);
    F.sai();
  }
  for(const [x,w] of [[-9.041,.326],[-5.836,.336]]){
    painelLateral(F,ferro,x-w/2,w,[[-1.35,-3.354],[-1.35,-.64],[-9.201,-.64]],[0,1]);
    // Placa lateral no apoio da passarela.
    F.em(x+w/2,0,0,0,H);
    chapa(F,caldeira,[[-1.677,-2.97],[-1.677,-2.675],[-6.89,-.82],[-7.61,-.82]],0,.074);
    for(const a of [2.025,4.246,6.03])pino(F,-a,-2.858+.338*(a-1.712),.074,.054);
    F.sai();
  }
  for(const [x,w] of [[-10.686,.417],[-2.041,.254],[7.027,.383],[10.787,.408]]){
    const v=x>0?-3.601:-4.662;
    painelLateral(F,cobre,x-w/2,w,[[-1.35,-1.737],[-1.35,-.64],[v,-.64]],[0,1]);
  }
}
function registro(F,p){
  const X=-3.85,Z=2.20;
  p.valvula={...pt(X,0,Z),raio:.61,luva:.23,normal:pt(0,1,0),altura:.38};
  p.zelkar=pt(-4.77,0,2.48);p.recuo=pt(-7.40,0,3.20);
  p.soltura={...pt(X,.38,Z),raio:.85,topo:3.80};
  F.em(X,0,Z);
  // Assento passante. A luva tem 23 cm livres em todas as direções, inclusive pela laje.
  const n=12;
  const anel=(y,r)=>seq(n,i=>[r*sin((2*i+1)*PI/n)/cos(PI/n),y,r*cos((2*i+1)*PI/n)/cos(PI/n)]);
  const Q=anel(0,1).map(([x,y,z])=>{const k=.71/Math.max(Math.abs(x),Math.abs(z));return [x*k,y,z*k];});
  cor(F,azulado);liga(F,Q,anel(0,.23));cor(F,ferro);liga(F,anel(0,.23),anel(-.64,.23));
  liga(F,anel(-.64,.23),Q.map(([x,,z])=>[x,-.64,z]));
  for(const [a,b,c,d] of [[-7.55,-.85,-.71,2.61],[.71,-.85,2.09,2.61],[-.71,-.85,.71,-.71],[-.71,.71,.71,2.61]]){
    F.quad([a,-.64,b],[c,-.64,b],[c,-.64,d],[a,-.64,d]);
  }
  aro(F,ferro,0,0,0,.23,.61*cos(PI/12),.128,12,'b');
  aro(F,caldeira,0,.128,0,.23,.356,.124,12,'b');
  aro(F,cobre,0,.252,0,.23,.304,.128,12,'b');
  for(let j=0;j<8;j++)coluna(F,fivela,.472*cos(j*PI/4),.128,.472*sin(j*PI/4),.062,.087,6);
  // Joelho aparafusado e retorno ao nível inferior do Anel.
  aro(F,azulado,0,-1.267,0,.23,.35,.627,12,'tb');
  b(F,ferro,0,-2.125,0,1.061,.858,1.059,'');
  for(const a of par)for(const d of par)pino(F,a*.377,-1.696+d*.251,.5295,.078);
  for(const s of par){
    F.em(s*.5305,-1.677,0,0,0,-s*H);
    torno(F,0,0,[[0,.129,.321,cobre],[.129,.174,.201,azulado],[.303,.094,.241,rubro],[.397,.059,.201,cobre]],0);
    const P=(j)=>seq(8,i=>{
      const a=(2*i+1)*PI/8,x=.201*sin(a)/cos(PI/8),z=.201*cos(a)/cos(PI/8);
      return [x,j===0?.456:.7695+z,j===2?-.685:z];
    });
    liga(F,P(0),P(1));liga(F,P(1),P(2));
    F.sai();F.em(s*1.3,-1.677,-.85,H);
    coluna(F,caldeira,0,0,0,.29,.165,8,'bt');
    F.sai();
  }
  F.sai();
  p.condutos=par.map(s=>({...pt(X+s*1.3,-1.677,1.35),tangente:pt(0,0,-1)}));
}
function plataformaForja(F,p){
  p.soleira={...pt(-7.40,0,9.5),largura:3.20};
  b(F,grafite,0,-.64,-4.075,24,.64,10.85,'t');
  b(F,ferro,-6.58,-.64,3.08,9.64,.64,3.46,'-tb');
  b(F,grafite,8.86,-.64,2.59,4.68,.64,2.48,'-t');
  b(F,ferro,-7.4,-.64,7.155,3.98,.64,4.69,'-t');
  function chao(a,z,u,v,n,m){
    const w=(u-a)/n,h=(v-z)/m;
    const laje=(c,x,y,l,t)=>cor(F,c).quad([x,0,y+t],[x+l,0,y+t],[x+l,0,y],[x,0,y]);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=a+w*i,y=z+h*j,c=[xisto,hematita,'61464c',pedra,'634951'][((i*7+j*3)%5)];
      laje(c,x,y,w-.031,h-.032);
      laje(grafite,x+w-.031,y,.031,h-.032);laje(grafite,x,y+h-.032,w,.032);
    }
  }
  chao(-12,-9.5,12,1.35,13,7);
  chao(-11.4,1.35,-4.56,4.81,4,2);
  chao(-4.56,1.35,-3.14,1.49,1,1);chao(-4.56,2.91,-3.14,4.81,1,1);
  chao(-3.14,1.35,-1.76,4.81,1,2);
  chao(6.52,1.35,11.2,3.83,3,2);
  chao(-9.39,4.81,-5.41,9.50,2,4);
  registro(F,p);
  for(const s of par){
    F.em(-7.4+1.86*s,0,0,0,H);
    guarda(F,-9.361,-5.007,0,0,.887);
    F.sai();
  }
  for(const [a,u,v] of [[-11.246,-9.698,4.653],[-5.196,-1.956,4.613],[-1.455,6.23,1.156],[6.814,11.039,3.661]]){
    guarda(F,a,u,0,v,.881,caldeira);
  }
  F.em(-1.913,0,0,0,H);guarda(F,-4.308,-1.509,0,0,.881);F.sai();
  F.em(6.719,0,0,0,H);guarda(F,-3.381,-1.509,0,0,.881);F.sai();
  // Travessas de amarração visíveis da garganta.
  for(const [a,b1,z] of [[-1.574,6.368,1.35],[-5.301,-1.924,4.81],[-11.268,-9.561,4.81],[6.687,11.123,3.83]]){
    b(F,cobre,(a+b1)*.5,-.538,z+.051,b1-a,.399,.102,'-');
    for(let u=a+.241;u<b1-.177;u+=1.067)pino(F,u,-.338,z+.102,.097,ferro);
  }
}

function ferrovia(F,p){
  const X=4.379,Z=-6.941;
  p.trilho={de:pt(-10.051,.253,Z),ate:pt(9.483,.253,Z),bitola:1.68,carro:pt(X,1.081,Z)};
  F.em(0,0,Z);
  for(let i=0;i<15;i++){
    const u=-9.77+i*1.351;
    b(F,i%2?madeira:no,u,0,0,.311,.116,2.516);
    for(const s of par)coluna(F,caldeira,u,.116,s*1.116,.069,.053,6);
  }
  for(const s of par){
    const z=s*.84,x=s<0?-10.051:9.483;
    b(F,azulado,-.284,.116,z,19.534,.137,.176,'bt');
    const mesa=(a,b,y)=>[[a,y,z-.088],[a,y,z+.088],[b,y,z+.088],[b,y,z-.088]];
    for(let i=0;i<=15;i++)F.quad(...mesa(i===0?-10.051:-9.77+1.351*(i-1)+.1555,i===15?9.483:-9.77+i*1.351-.1555,.116).reverse());
    const a=.372*Math.tan(PI/8);
    for(const [u,v] of [[-10.051,X-.949-a],[X-.949+a,X+.949-a],[X+.949+a,9.483]])F.quad(...mesa(u,v,.253));
    b(F,ferro,x+.272*s,0,0,.544,.513,2.341,s<0?'bd':'be');
    b(F,couro,x+.26*s,.513,0,.491,.612,2.068);
    b(F,caldeira,x+.26*s,1.125,0,.49,.099,2.066);
    for(const k of par)pino(F,x+s*(.26+k*.114),.815,1.034,.072);
  }
  F.em(X,0,0);
  // Calços travam a roda no próprio trilho durante a retirada dos lingotes.
  for(const s of par)for(const a of par){
    const x=s*(.949+.372+.182);
    b(F,rubro,x,.253,.84*a,.364,.291,.168,s>0?'be':'bd');
    b(F,caldeira,x+s*.081,.544,.84*a,.172,.086,.145);
  }
  for(const x of [-.949,.949]){
    F.em(x,.625,-.706,H);coluna(F,ferro,0,0,0,.128,1.412,8,'');F.sai();
    for(const s of par){
      F.em(x,.625,.706*s,H*s);
      aro(F,cobre,0,0,0, .128,.309,.268,8,'i');
      aro(F,azulado,0,.014,0,.309,.372,.24,8,'i');
      coluna(F,ferro,0,0,0,.128,.382,8,'b');
      coluna(F,fivela,0,.382,0,.086,.046,6);
      F.sai();
      b(F,cobre,x,.753,s*.429,.105,.328,.324,'bt');
    }
  }
  b(F,ferro,0,1.081,0,3.047,.18,2.12,'');
  for(const s of par){
    b(F,madeira,1.426*s,1.261,0,.186,.496,2.081,'b');
    b(F,cobre,1.426*s,1.757,0,.185,.107,2.078);
    for(const y of [1.261,1.509])b(F,y>1.3?pinho:madeira,0,y,.942*s,2.666, .248,.164,'bed');
    b(F,cobre,0,1.757,.942*s,2.633,.092,.139,'b');
    for(const a of par){
      b(F,ferro,a*1.12,1.278,1.073*s,.239,.468,.098,s>0?'-':'+');
      if(s>0)for(const v of [1.355,1.646])pino(F,a*1.12,v,1.122,.062);
    }
  }
  // Os lingotes quentes vêm do forno. A fileira de cima pousa sobre duas peças de cada vez.
  function lingote(x,y,z,c){const largura=y===1.576?.501:.591;
    cor(F,c).pele([[1,y===1.891?.185:.241],[.914,y===1.891?.14:.195]].map(([k,d],i)=>[[-k,d],[k,d],[k,-d],[-k,-d]].map(([u,v])=>[x+u*largura,y+.315*i,z+v])),{t0:0,t1:1});
  }
  for(const s of par){
    for(const j of [-1,0,1])lingote(.634*s,1.261,.533*j,j*s>0?vinho:caldeira);
    for(const a of par)lingote(.634*s,1.576,.2665*a,a*s<0?lacre:cobre);
  }
  for(const j of [-1,1])lingote(.025,1.891,j*.268,j>0?brasa:caldeira);
  F.sai();F.sai();
}
function forno(F){
  F.em(-5.09,0,-2.884);
  // Caixa refratária e boca funda, com o tijolo aceso atrás das brasas.
  caixaCortada(F,escoria,0,0,0,6.928,.343,3.83,.32);
  caixaCortada(F,ferro,0,.343,0,6.801,.519,3.732,.284);
  b(F,cobre,0,.488,1.912,5.983,.24,.092,'-');
  for(let j=-4;j<=4;j++)pino(F,j*.662,.613,1.958,.088,ferro);
  b(F,grafite,0,.862,-.561,6.121,3.553,2.158,'bt');
  const boca=[[-1.553,.862],[1.553,.862],[1.553,2.327],[.783,3.028],[0,3.326],[-.783,3.028],[-1.553,2.327]];
  chapa(F,brasa,boca,.518,.098,false,[0,1,2,3,4,5,6]);
  for(const s of par){
    b(F,ferro,s*2.30675,.862,1.115,1.5075,3.553,1.194,'bt-');
    const l=[[0,3.326],[.783,3.028],[1.553,2.327],[1.553,4.415],[0,4.415]];
    chapa(F,ferro,l.map(([x,y])=>[x*s,y]),.518,1.194,false,s>0?[2,3,4]:[0,1,4]);
    // Chapa de retenção, gume em latão e seis mãos de fixação.
    b(F,cobre,2.62*s,.892,1.81,.521,3.168,.196,'-');
    for(const h of [1.222,2.408,3.751]){
      b(F,caldeira,2.62*s,h-.128,1.957, .501,.256,.098,'-');
      pino(F,2.62*s,h,2.006,.091,ferro);
    }
    const faixa=(P,c,z,d)=>chapa(F,c,P.map(([x,y])=>[s*x,y]),z,d);
    faixa([[.057,3.361],[.817,3.058],[1.582,2.365],[1.582,.957],[1.954,.957],[1.954,2.599],[1.015,3.417],[.057,3.795]],caldeira,1.712,.259);
    faixa([[.107,3.552],[.914,3.216],[1.809,2.416],[1.709,2.612],[.953,3.336],[.107,3.683]],fivela,1.971,.074);
    // Chapa inclinada da coifa, presa aos grampos acima da boca.
    faixa([[.09,4.392],[1.313,3.632],[2.043,3.302],[2.295,4.096],[1.244,4.251],[.806,4.411]],vinho,1.712,.19);
    for(let j=0;j<3;j++){
      const u=1.362+j*.302,y=3.727+j*.094;
      faixa([[u,y],[u+.198,y-.13],[u+.22,y+.16],[u+.04,y+.243]],lacre,1.902,.063);
    }
  }
  // Feixes de fogo vistos entre os dentes da grelha.
  for(const [x,w,y,d] of [[-.985,.349,2.371,1.219],[.04,.522,2.909,.915],[1.089,.303,2.083,1.133]]){
    chapa(F,luz,[[x-w,.862],[x+w,.862],[x+w*.734,y*.834],[x+.096,y],[x-w*.37,y-.645],[x-w*.922,y-.453]],d,.182,true,[0]);
  }
  for(let i=-3;i<=3;i++)b(F,ferro,i*.417,.862,1.576,.156,.271+.104*(i%2===0),.239);
  b(F,cobre,0,.921,1.78,2.442,.151,.169,'-');
  // Chaminés de tiragem desiguais e ombreiras de escama batida.
  caixaCortada(F,caldeira,0,4.415,-.038,6.499,.285,3.677,.292,true,true);
  caixaCortada(F,vinho,0,4.70,-.038,6.321,.588,3.516,.299,false);
  caixaCortada(F,cobre,0,5.288,-.038,6.462,.135,3.614,.365,true,true);
  for(const s of par){
    const x=1.763*s,d=s>0?7.018:8.768;
    torno(F,x,-.208,[[5.423,.267,1.166,ferro],[5.69,.392,1.132,hematita,.919],[6.082,.222,.944,caldeira],[6.304,d-6.304,.826,escoria],[d,.145,.897,cobre],[d+.145,.346,.825,ferro],[d+.491,.307,.954,caldeira],[d+.798,.31,1.021,ferro]]);
    aro(F,cobre,x,d+1.108,-.208,.678,.983,.288,8,'b');
    for(const a of par){
      const u=x+a*.59;
      b(F,caldeira,u,4.722,1.762,.189,.538,.084,'-');
      pino(F,u,4.983,1.804,.071,ferro);
    }
  }
  F.sai();
}
function rodaOficina(F,p){
  // Roda de elos de placa. Os dois ramos entram nos carretéis do leito.
  const X=8.862,Y=3.832,Z=-1.362;
  p.roda={...pt(X,Y,Z),eixo:pt(0,0,1)};
  F.em(X,0,Z);
  caixaCortada(F,ferro,0,0,-1.211,4.749,.428,2.048,.185);
  chapa(F,escoria,[[-2.073,.428],[2.073,.428],[.607,4.396],[-.607,4.396]],-1.972,1.428,true,[0]);
  for(const a of par){
    chapa(F,cobre,[[a*1.581,.594],[a*1.891,.594],[a*.843,3.162],[a*.527,3.162]],-.544,.082);
    for(let j=0;j<3;j++){
      const r=1.636-j*.312;
      pino(F,a*r,.798+.778*j,-.462,.108);
    }
    b(F,ferro,a*2.076,0,.286,.726,.693,.756,'b');
    b(F,cobre,a*2.076,.693,.286,.661,.162,.595);
    for(const k of par)pino(F,a*2.076+k*.186,.517,.664,.104);
  }
  F.em(0,Y,-.544,H);
  torno(F,0,0,[[0,.212,.709,ferro],[.212,.29,.377,azulado],[.502,.711,.551,caldeira],[1.213,.132,.429,ferro],[1.345,.152,.234,fivela]]);
  F.sai();
  F.em(0,Y,0,H);
  aro(F,cobre,0,0,0,1.531,1.984,.51,16);
  aro(F,ferro,0,.51,0,1.608,1.933,.114,16,'b');
  F.sai();
  for(let j=0;j<8;j++){
    F.em(0,Y,0,0,0,PI*j/4);
    b(F,caldeira,0,.551,.26,.399,.98,.291,'bt');
    pino(F,0,1.731,.624,.125,caldeira);
    F.sai();
  }
  // Placas de tração facetadas e seus pinos de articulação.
  const A=PI/16,R=1.984,Q=2.168,h=Y-R*Math.tan(A);
  const v=(r,j)=>[r*cos(A*j)/cos(A),Y+r*sin(A*j)/cos(A)];
  for(let j=1;j<15;j+=2){
    chapa(F,azulado,[v(R,j),v(Q,j),v(Q,j+2),v(R,j+2)],.163,.361,true,[0,2,3]);

  }
  for(const s of par){
    const U=[s*R,Y+R*Math.tan(A)],V=[s*Q,Y+Q*Math.tan(A)];
    const P=s>0?[[R,h],[Q,h],V,U]:[[-Q,h],[-R,h],U,V];
    chapa(F,azulado,P,.163,.361,true,s>0?[0,2,3]:[0,1,2]);
    b(F,azulado,s*2.076,.855,.3435,.184,h-.855,.361,'bt');

  }
  const reta=s=>seq(6,j=>[s*2.076,.86+j*(h-.86)/5]);
  const corrente=[...reta(-1),...seq(8,j=>v(2.076,15-2*j)),...reta(1).reverse()];
  for(let i=1;i<corrente.length;i++){
    const [x,y]=corrente[i-1],[u,w]=corrente[i],d=hypot(u-x,w-y);
    F.em(x,y,.524,0,0,Math.atan2(w-y,u-x));
    chapa(F,i%2?azulado:ferro,[[.024,-.067],[.092,-.128],[d*.497,-.079],[d-.097,-.127],[d-.024,-.073],[d-.024,.068],[d-.097,.128],[d*.497,.078],[.092,.128],[.024,.063]],0,.112);
    for(const j of [.129,d-.129]){
      pino(F,j,0,.112,.088,i%2?ferro:caldeira);
      pino(F,j,0,.158,.046,i%2?niquel:fivela);
    }
    F.sai();
  }
  F.sai();
}
function martelo(F,p){
  F.em(1.672,0,-2.236);
  caixaCortada(F,ferro,0,0,0,3.96,.133,1.792,.214);
  for(const s of par){
    caixaCortada(F,cobre,s*1.248,.133,0,.875,.15,1.268,.126);
    b(F,madeira,s*1.248,.283,0,.717,.65,1.043,'bt');
    b(F,ferro,1.248*s,.517,.558,.705,.229,.073,'-');
    for(const a of par)pino(F,1.248*s+a*.234,.631,.5945,.076);
  }
  b(F,no,0,.467,0,1.779,.266,.4,'ed');
  caixaCortada(F,pinho,0,.933,0,4.378,.277,1.758,.177,true,true);
  for(const s of par)b(F,ferro,s*1.591,.952,.946,.326,.241,.134,'-');
  caixaCortada(F,ferro,.324,1.21,0,1.925,.193,1.372,.173);
  chapa(F,azulado,[[-.399,1.403],[1.031,1.403],[.709,1.72],[.756,1.873],[1.15,1.993],[-.557,1.993],[-.115,1.691]],-.438,.876,true,[0,4]);
  b(F,niquel,.223,1.993,0,2.318,.159,.975,'');
  // A ponta de dobrar ferro recebe um ombro na vertical da face da bigorna.
  const f=(x,y,r)=>seq(8,i=>[x,y-r*cos((i*2+1)*PI/8),r*sin((i*2+1)*PI/8)]);
  const A=f(-.936,2.071,.084),D=f(-1.094,2.03,.176),E=f(-1.601,2.089,.126),K=f(-1.918,2.192,.035);
  cor(F,azulado);liga(F,A,D);liga(F,D,E);cor(F,niquel);liga(F,E,K);
  for(let i=2;i<K.length;i++)F.tri(K[0],K[i-1],K[i]);
  p.martelo={...pt(2.309,2.152,-2.236),normal:pt(0,1,0)};
  F.em(.637,2.152,0);
  caixaCortada(F,ferro,0,0,0,.668,.621,.675,.092);
  b(F,caldeira,0,.027,.374,.222,.553,.073,'-');
  pino(F,0,.311,.4105,.071,ouro);
  F.em(-.334,.328,0,0,0,H);
  torno(F,0,0,[[0,.193,.127,cobre],[.193,.995,.087,pinho],[1.188,.117,.123,caldeira],[1.305,.418,.108,couro],[1.723,.168,.154,ferro]]);
  F.sai();F.sai();F.sai();
}
function forja(F,p){leito(F,p);plataformaForja(F,p);ferrovia(F,p);forno(F);rodaOficina(F,p);martelo(F,p);}
B.MARCOS.x25=function(cen,F,p){
  if(p.k==='posto')posto(F,p);
  else if(p.k==='contrapeso')contrapeso(cen,F,p);
  else if(p.k==='templo')templo(F,p);
  else if(p.k==='forja')forja(F,p);
};
})(window.BT);
