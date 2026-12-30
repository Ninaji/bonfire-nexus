// X28 · Cortejo duplicado. PROPOSTA de figurino para a Procissão Branca.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const Anima=TIPOS.x16_t0.rig;
const {sin,cos,PI}=Math,H=PI/2,su=x=>suave(lim(x,0,1));
const los=(w,h)=>[[0,h],[w,0],[0,-h],[-w,0]];
const placa=(F,c,x,y,z,pts,d=.014,b=.1)=>F.em(x,y,z).cor(...c).chapa(pts,d,b).sai();
const perfil=(...c)=>({e:2.74,cores:i=>c[i]});
function pintar(F,cores){
  const pares=Object.entries(cores).map(([a,b])=>[B.rgb(a),B.rgb(b)]),v=F.c;
  for(let i=0;i<v.length;i+=9)for(const [a,b] of pares){
    const j=a[0]?0:a[1]?1:2,k=v[i+j]/a[j];
    if(k<.65||k>1.14||Math.abs(k*a[0]-v[i])>1e-10||Math.abs(k*a[1]-v[i+1])>1e-10||Math.abs(k*a[2]-v[i+2])>1e-10)continue;
    for(let j=i;j<i+9;j+=3){v[j]=b[0]*k;v[j+1]=b[1]*k;v[j+2]=b[2]*k}
    break;
  }
  return F;
}
// A matriz de cada junta é relativa à anterior. A raiz 15 permanece no piso.
const R=new Float64Array(9);
function junta(D,o,id,mae,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){
  POSE.rot(R,ry,rx,rz);
  for(let j=0;j<12;j+=4){
    const b=o+mae*12+j,i=o+id*12+j,A=D[b],B=D[b+1],C=D[b+2];
    D[i]=sx*(A*R[0]+B*R[3]+C*R[6]);
    D[i+1]=sy*(A*R[1]+B*R[4]+C*R[7]);
    D[i+2]=sz*(A*R[2]+B*R[5]+C*R[8]);D[i+3]=D[b+3]+x*A+y*B+z*C;
  }
}
// Segmento de manga. As pontas locais (0,0,0) e (0,1,0) são as juntas.
function entre(D,o,id,mae,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,z);
  junta(D,o,id,mae,...a,Math.atan2(x,z),Math.atan2(h,y),0,1,Math.hypot(y,h),1);
}

function ponto(D,o,id,x,y,z){
  const l=o+12*id,i=o+180,k=D[i+5]||1;
  const A=D[l+3]+D[l]*x+D[l+1]*y+D[l+2]*z-D[i+3];
  const Y=D[l+7]+D[l+4]*x+D[l+5]*y+D[l+6]*z-D[i+7];
  const C=D[l+11]+D[l+8]*x+D[l+9]*y+D[l+10]*z-D[i+11];
  return [(A*D[i]+C*D[i+8])/(k*k),Y/k,(A*D[i+2]+C*D[i+10])/(k*k)];
}
// Cada perna tem dois trechos e uma sola inteira. O passo do boneco original
// governa a passada. A sola de apoio sempre permanece na cota da raiz.
function passo(D,o,h,a,v,pre,planta,base,levanta=0){
  for (const s of [-1,1]){
    const j=s<0?9:11,subida=.183*Math.max(0,s*cos(a))*v+(s>0?levanta:0);
    const z=.258*sin(a)*v*s+(.055+.099*pre)*-s+.106*planta;
    const pe=[s*base,.112+subida,z];
    const joelho=[s*(base+.031),h*.49+.054+subida*.56,z*.5+.135+.171*pre];
    junta(D,o,s<0?16:17,15,s*base,subida,z,s*.137);
    entre(D,o,j,15,[s*.72*base,h,0],joelho);entre(D,o,j+1,15,joelho,pe);
  }
}
function manga(F,base,dobra,aro,palma,r=.093){
 F.dois(s=>{
   const j=s<0?3:6;
   F.osso(j).lofa([[-.124,r*.74],[.07,r*1.18],[.316,r*1.22],[.844,r],[1.17,r*.76]],7,perfil(dobra,base,base,dobra));
   F.osso(j+1).lofa([[-.17,r*.63],[.076,r*.97],[.57,r*1.13],[.652,r*1.19],[.794,r*1.23],[.901,r*.71],[1,r*.67]],7,
    perfil(dobra,base,dobra,aro,dobra,palma));
   F.osso(s<0?13:14).lofa([[-.084,.046],[-.04,.077,.071],[.039,.079,.073],[.083,.059,.052]],7,perfil(fundo,palma,dobra));
   F.em(-s*.052,.033,.047,0,-s*.318,-s*.21).cor(...palma).lofa([[-.042,.017],[.011,.037],[.044,.029]],5).sai();
 });
}
function botas(F,calca,couro,aro,sola,r=.096){
 F.dois(s=>{
   const j=s<0?9:11;
   F.osso(j).lofa([[-.083,r],[.317,r*1.14],[.812,r*.99],[1.15,r*.74]],7,perfil(calca,calca,sombra));
   F.osso(j+1).lofa([[-.171,r*.63],[.092,r*.96],[.252,r*1.03],[.312,r*1.05],[.777,r*.793],[1.085,r*.684]],7,perfil(sombra,couro,aro,couro,sola));
   F.osso(s<0?16:17).lofa([[0,r*.94,.152,0,.046],[.041,r*1.03,.169,0,.051],[.089,r,.161,0,.052],[.144,r*.866,.113,0,.021],[.193,r*.71,.092]],7,
    perfil(sola,couro,couro,aro));
 });
}
// Tela aberta em gomos. As pontas desiguais da bainha vêm do mesmo pano.
function farrapos(F,an,cores,caida,a=.01,n=14){
 F.cor(...cores[0]).manto(an,a,2*PI-a,n,{dentro:'191625',cores:(j,i)=>cores[j][0] instanceof Array?cores[j][i%cores[j].length]:cores[j],barra:p=>caida[Math.round(n*p)%caida.length]});
}
function punho(D,o,s,A,C,M,ang,inclina,torce){
 const j=s<0?3:6;
 entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
 junta(D,o,s<0?13:14,15,...M,ang,inclina,torce);
}
function distancia(e,esc,folga=.22){
 const d=e.q?.dist||1.5,a=e.alvo,ajuste=a?lim(Math.hypot(e.x-a.x,e.z-a.z)-d,-.089,.141):0;
 return (d+ajuste-folga)/esc;
}
// Ao aparar, o jogo pula diretamente da carga para tonto ou quebrado.
// Só a postura visual termina o último instante do corte e recolhe o braço.
const comAparo=Base=>class extends Base{
 atualiza(dt,e,t){
   super.atualiza(dt,e,t);
   const atingido=e.est==='tonto'||e.est==='quebrado';
   if(!atingido)this.rebate=false;
   else if(this.fimDaCarga)this.rebate=true;
   this.fimDaCarga=e.est==='carrega'&&!e.g?.roxo&&e.t>=(e.g?.carga||e.dur||e.q?.carga||1)-Math.max(.053,dt*1.25);
 }
 raiz(D,o,x,y,z,yaw,k,e,t){
   const a=super.raiz(D,o,x,y,z,yaw,k,e,t);
   if(this.rebate&&e.t<.294){
     a.q=e.t;a.u=1-su(e.t/.294);a.g=1;a.r=su(e.t/.209);
     a.cai*=1-a.u;a.dor*=1-a.u;
   }
   return a;
 }
};
const Aparo=comAparo(Anima);


// Quimono de serviço, golas trespassadas e sandálias com meia branca.
// O losango de latão identifica a fileira do estandarte das almas.
const tinta=['11132a'],fundo=['192342'],sombra=['2c3653'],aco=['334069',.41],penumbra=tinta,
   cobre=['a4552d',.55],metal=['df9039',.46,.043],fio=['ffda7e',.4,.14],couro=['472235'],
   raio=['b8fff1',.08,.68],lume=['fff1a2',.08,.82],luz=['ff9235',.13,.34],jade=['45ceb9',.14,.32],
   dobra=['ff6346',.09,.118],vermelho=['c72e31',.1,.16],laca=['78162f'],
   tecido=['256684'],beira=['6ab8ba'],pano=['f0e6cb'],prata=['c2dbe2',.38],metalFrio=['679fb0',.31];
function modelo(id,rig,esc,corpo,equip,tintas,base,cab=1.125){
 const T=TIPOS['x28_'+id];
 Object.assign(T,{rig,tema:'japao',m:{...T.m,esc,cab,sobe:.024,retSem:null},faz(){
    const F=corpo();
    if(tintas)pintar(F,tintas);
    equip(F);
    return F;
 }});
 if(base)T.base='x28_'+base;
}
function traje(F,cor,aba,forro){
 botas(F,fundo,pano,metal,tinta,.095);
 manga(F,cor,forro,aba,sombra,.094);
 F.osso(0).lofa([[-.094,.19,.161],[.053,.216,.161],[.244,.252,.18],[.362,.31,.167],
   [.417,.286,.171],[.469,.184,.141],[.573,.134,.126]],8,perfil(forro,cor,cor,cor,forro,tinta));
 farrapos(F,[[.069,.218,.178],[-.057,.267,.211],[-.222,.321,.25],[-.261,.328,.259]],
   [[cor,cor,forro],[forro,cor],[aba]],[-.015,.017,.016,-.008],.158,12);
 F.lofa([[-.016,.235,.193],[.012,.243,.204],[.081,.237,.197],[.096,.221,.183]],9,perfil(aba,laca,metal));
 placa(F,cobre,0,.046,.189,los(.091,.074),.045);
 placa(F,fio,0,.047,.217,los(.053,.043),.024);
 placa(F,tinta,0,.048,.233,los(.027,.023),.012);
 F.dois(s=>{
    F.em(s*.048,.308,.17,-.031,s*.226,-s*.626);
    placa(F,forro,0,-.008,0,[[-.067,-.193],[.066,-.192],[.051,.151],[-.057,.154]],.044);
    placa(F,aba,0,-.008,.021,[[-.03,-.191],[.03,-.191],[.029,.153],[-.029,.151]],.011);
    F.sai();
 });
 F.em(0,.428,.004,.15,0,-.057);
 F.lofa([[-.041,.224,.191],[.014,.28,.227],[.056,.237,.202],[.081,.177,.154]],10,perfil(laca,vermelho,dobra)).sai();
 return F;
}
// Chōchin. O aro escuro interrompe o brilho. O único olho no papel e a
// alça de cobre se leem mesmo de costas, longe das lanternas claras do caminho.
function lanterna(){
 const F=traje(new Forma(2801),tecido,beira,fundo);
 F.osso(2);
 const malha=[[-.237,.149],[-.222,.189],[-.191,.204],[-.155,.246],[-.115,.267],[-.105,.267],
   [-.042,.283],[-.03,.283],[.028,.283],[.04,.283],[.1,.272],[.111,.271],[.166,.243],
   [.192,.192],[.205,.207],[.226,.204],[.238,.168],[.245,.13]];
 const cor=[tinta,metal,vermelho,dobra,laca,dobra,laca,dobra,laca,dobra,laca,dobra,vermelho,
    tinta,fio,tinta,aco];
 F.lofa(malha,12,{cores:(j,i)=>j>1&&j<=12&&(i===2||i===8)?laca:cor[j]});
 F.cor(...metal).curva([[-.158,.211,0],[-.131,.318,-.009],[-.072,.369,-.01],[.07,.369,-.01],
   [.135,.312,-.007],[.159,.211,0]],.019,6);
 F.em(0,.237,0).lofa([[-.013,.065],[.023,.047],[.047,.027]],7,perfil(cobre,metal)).sai();
 // Olho pintado sobre a casca, pupila em fenda e pinceladas laterais.
 F.em(0,.006,.267,H);
 F.lofa([[-.062,.164],[.004,.162],[.026,.135],[.041,.116],[.043,.089]],
   12,{cores:j=>[laca,tinta,metal,lume][j]});
 F.lofa([[.028,.082],[.049,.076],[.052,.058]],10,{cores:j=>j?jade:raio}).sai();
 placa(F,tinta,0,.005,.322,los(.033,.083),.011);
 placa(F,lume,.036,.043,.332,los(.019,.026),.011);
 F.dois(s=>{
   F.em(s*.177,.002,.201,0,s*.685);
   placa(F,tinta,0,.052,.021,[[-.102*s,-.023],[.014*s,.047],[.103*s,.074],[.052*s,.009],[-.102*s,-.051]],.023);
   placa(F,vermelho,0,-.065,.007,[[-.066*s,.031],[.093*s,.046],[.022*s,-.023],[-.063*s,-.003]],.02);
   F.sai();
   F.em(s*.258,.067,-.023,0,H*s);
   F.lofa([[-.048,.054],[.019,.047],[.054,.021]],6,perfil(cobre,fio));
   F.em(0,-.085,.072,-.57,0,.134);
   F.lofa([[-.099,.041,.021],[-.084,.043,.026],[-.013,.027],[.042,.023],[.091,.019]],5,perfil(metal,vermelho,fio,tinta)).sai().sai();
 });
 F.em(0,0,-.261,0,PI);
 placa(F,tinta,0,.009,0,los(.091,.157),.059);
 placa(F,fio,0,.012,.03,los(.053,.084),.018);F.sai();
 return F;
}
// Espiga de metal escuro e fio de jade. A ponta coincide com a distância
// que cada montagem usa na passagem da preparação ao golpe.
function lamina(F,l,r=.065){
 F.lofa([[-.182,.031],[-.153,.047],[-.123,.036],[.094,.032],[.127,.051],[.132,.102,.065],
   [.156,.107,.066],[.168,.051],[.212,.047]],7,perfil(metal,fio,couro,metal,tinta,fio,cobre,metal));
 F.cor(...prata).fio([[.176,-r,r,.042],[l*.55,-r,r,.057],[l*.82,-1.43*r,.68*r,.044],[l,-r*1.31,-r*1.15,.007]]);
 F.cor(...raio).fio([[.19,r*.73,1.2*r,.029],[l*.55,r*.714,r*1.26,.045],
   [l*.82,r*.449,r*1.029,.026],[l-.005,-r*1.249,-r*1.04,.006]]);
}
function adaga(F){lamina(F.osso(13),.961)}
function adagas(F){for(const j of [13,14])lamina(F.osso(j),.802)}


function yumi(F){
 F.osso(0);
 // As duas alças abraçam a aljava e se prendem ao obi e à ombreira.
 F.cor(...couro).curva([[-.102,.086,-.119],[-.04,.077,-.286],[-.022,.093,-.366]],.042,6);
 F.cor(...couro).curva([[.123,.344,-.098],[.163,.299,-.303],[.188,.314,-.345]],.039,6);
 F.em(.084,.199,-.347,-.128,0,-.644);
 F.lofa([[-.291,.053],[-.232,.096],[.111,.114],[.159,.122],[.232,.112],[.245,.083]],8,
    perfil(metal,couro,metal,penumbra,fio));
 for(let i=-1;i<2;i++){
   F.em(i*.047,.226,-.021*Math.abs(i),0,0,-.107*i);
   F.lofa([[-.024,.014],[.168,.014],[.192,.035],[.286,.022],[.318,.015]],5,
      perfil(cobre,fio,i?dobra:raio,metal));F.sai();
 }
 F.sai();
 F.osso(14).lofa([[-.181,.04],[-.129,.042],[-.099,.029],[.098,.031],[.119,.043],[.182,.049]],7,
   perfil(metal,fio,couro,metal,fio));
 for(const s of [-1,1]){
   F.cor(...aco).curva([[0,s*.141,0],[0,s*.294,.072],[0,s*.486,.064],[0,s*.658,-.056],[-.113,s*.764,-.154]],
      [.039,.055,.039,.029,.013],6);
   F.cor(...fio).curva([[0,s*.147,.034],[0,s*.295,.111],[0,s*.489,.092],[0,s*.657,-.036],[-.113,s*.764,-.154]],
      [.014,.021,.017,.011,.005],5);
   F.em(-.016,.31*s,.102,.015,-.973,0);
   placa(F,metal,0,0,0,los(.056,.138),.053);
   placa(F,raio,0,.003,.03,los(.024,.084),.014);F.sai();
   F.em(-.113,s*.764,-.154).cor(...fio).bola(.03,.033,.034,6,3).sai();
 }
 for(const j of [5,8])F.osso(j).cor(...lume).lofa([[0,.005],[1,.005]],4);
 F.osso(1).lofa([[0,.011],[.117,.016],[.773,.015],[.811,.042],[.889,.042],[1,.002]],5,
   perfil(fio,metal,aco,luz,raio));
 return F;
}


// O ritmo e as variações de tronco vêm de Boneco. A leitura de fim da
// carga move o braço e a lâmina, sem mudar o tempo da ficha de combate.
class Marcha extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const clava=this.tipo==='x28_t5',sabre=this.tipo==='x28_t2';
   const id=e.g?.id,esq=id==='risco2',dupla=id==='costas'||id==='facas'||id==='fumaca',
         ponta=id==='risco3',solta=id==='fumaca'||id==='facas';
   const pre=u*(1-g),bate=u*g*(1-.899*r),lado=esq?1:-1;
   const h=.793+.018*w+.084*lim(baixa,-1,1)-.098*pre+.032*v*cos(2*a)-.197*cai;
   const giro=(.446*pre-(dupla?.037:.343)*bate)*lado+.097*lim(vira,-1,1)+.113*v*sin(a);
   passo(D,o,h,a,v,u,bate,.176);
   junta(D,o,0,15,0,h,.067*bate,giro,.069+.14*v+.063*lim(inclina,-1,1)-.151*pre+.27*bate+.268*cai-.28*dor,.026*w+.085*gira);
   junta(D,o,2,0,0,.734,.042,-.749*giro,-.086+.028*w-.113*v-.196*bate+.343*cai,.06*w-.268*dor+.054*v*sin(a));
   for(const s of [-1,1]){
     const ativo=dupla||lado===s,puxa=ativo?pre:0,b=ativo?bate:0;
     const A=ponto(D,o,0,s*.299,.363,.031);
     const X=.535+.057*v+.103*dor+.211*puxa+.094*(ativo?0:bate);
     const Y=1.031+.063*w+.124*v*sin(a)*s-.239*cai+.167*dor;
     const Z=.393+.105*v*cos(a)*s+.087*dor;
     const fecha=su((q+.017)/.017);
     const fundo=e.of?.913:distancia(e,this.m.esc,sabre?.151-.097*su((q+.008)/.008):.568-.427*fecha)-(clava?1.159:sabre?1.082:.953);
     const M=[s*(X+((dupla?.296:sabre?.031:.057)-X)*b),Y+(clava?.763:solta?.556:ponta?.035:sabre?.391:.216)*puxa+
          ((clava?.681:solta?1.327:.983)-Y)*b,Z-.306*puxa+(fundo-Z)*b+.161*sin(PI*b)];
     const C=[s*(.609+.221*puxa-.23*b+(solta?.151*b:0)),.5*(A[1]+M[1])-.179+.198*b-(solta?.158*b:0),.51*(A[2]+M[2])-.167+.264*b];
     const az=s*((.538+.592*puxa)*(1-b)+(sabre?.874:.41)*b*(1-fecha));
     const rx=.623+(clava?-.836:.25-1.05*solta)*puxa+(solta?.424:.944)*b;
     punho(D,o,s,A,C,M,az,rx,-s*(.464+.393*puxa)*(1-b));
   }
 }
}
modelo('t0',Marcha,.618,lanterna,adaga);
modelo('t3',TIPOS.x27_t3.rig,1,lanterna,yumi,{'ff6346':'f6a334','c72e31':'d4601e','256684':'213f6b','6ab8ba':'ffbf4f'},'t0');
modelo('o1',Marcha,1.023,lanterna,adagas,{'ff6346':'f5e4bb','c72e31':'b28756','256684':'d14439','6ab8ba':'ffde76','192342':'702332'},'t0');


// A fita dá duas voltas por cima da máscara. As duas pontas ficam atrás
// das ombreiras, com um vinco e uma bainha na cor do posto.
const agua=['1a978c'],nevoa=['a9eece',.04,.17],musgo=['134148'],marfim=['fff2cc',.06,.21],pincel=['a33131'];
function faixa(F,s,c,b,d){
 // Duas bordas de uma tira contínua dobrada em oito. Alternar as faces
 // claras com o avesso de laca preserva os vãos entre as duas voltas.
 const an=[
    [.016,.17,.017,.064,.134,.062],[.168,.269,.063,.181,.207,.11],
    [.318,.356,.017,.332,.286,.061],[.399,.327,-.031,.438,.261,.012],
    [.405,.232,-.075,.458,.187,-.04],[.313,.157,-.099,.35,.109,-.047],
    [.186,.139,-.066,.194,.084,-.026],[.019,.161,.005,.073,.113,.051]];
 const secoes=an.map(([x,y,z,u,v,w])=>[[s*x,y,z-.013],[s*u,v,w-.013],[s*u,v,w+.013],[s*x,y,z+.013]]);
 if(s<0)secoes.forEach(q=>q.reverse());
 F.pele(secoes,{cores:(j,i)=>i%2===1?b:(j===3?d:c)});
 F.em(0,.115,-.126,0,0,s*.067);
 F.lofa([[-.551,.016,.016,s*.409,-.372],[-.496,.081,.024,s*.396,-.351],
          [-.457,.073,.028,s*.401,-.335],[-.247,.064,.023,s*.33,-.221],[-.177,.065,.029,s*.347,-.162],
          [-.089,.057,.027,s*.282,-.075],[.046,.044,.039,s*.109,.024]],5,
         perfil(c,d,b,c,b,c)).sai();
}
function fita(){
 const F=traje(new Forma(2811),agua,marfim,musgo);
 F.osso(0);
 F.em(0,.033,-.173).lofa([[-.078,.091,.076],[.025,.133,.115],[.096,.096,.088]],6,perfil(cobre,marfim)).sai();
 F.osso(2).lofa([[-.218,.108,.133],[-.135,.168,.185],[.038,.203,.197],[.11,.201,.186],
    [.172,.182,.17],[.209,.126,.142],[.22,.062,.111]],9,perfil(tinta,musgo,tinta,tecido,agua,fundo));
 // Maquiagem escura sobre porcelana. A fenda afunila até a têmpora.
 F.em(0,-.039,.118,.141);
 F.lofa([[-.178,.045,.058,0,.046],[-.132,.121,.086,0,.036],[-.025,.181,.099,0,.026],
   [.052,.202,.095,0,.018],[.107,.194,.082],[.148,.182,.057]],8,perfil(metalFrio,pano,pano,marfim,pano));
 F.dois(s=>{
   F.em(s*.087,.025,.112,-.162,s*.295,s*.21);
   placa(F,tinta,0,0,0,[[-s*.071,.008],[-s*.034,-.034],[s*.046,-.022],[s*.1,.046],[s*.004,.031]],.033);
   placa(F,lume,-s*.003,0,.023,[[-s*.051,.009],[-s*.024,-.019],[s*.024,-.012],[s*.062,.018]],.014);
   placa(F,pincel,s*.006,-.063,-.005,[[-s*.041,.009],[s*.067,.026],[s*.004,-.022]],.023);
   F.sai();
 });
 placa(F,pincel,0,-.108,.123,los(.029,.011),.021);
 F.sai();
 F.dois(s=>faixa(F,s,marfim,agua,metal));
 F.em(0,.131,.168,-.12);
 placa(F,tinta,0,0,0,los(.123,.113),.112);
 placa(F,metal,0,0,.056,los(.089,.095),.047);
 placa(F,jade,0,0,.082,los(.041,.056),.019);
 F.sai();
 return F;
}
function yari(F){
 F.osso(13).lofa([[-.282,.021],[-.26,.048],[-.231,.043],[-.209,.027],[-.112,.026],
   [.097,.031],[.133,.041],[.161,.027],[1.033,.026],[1.066,.038],[1.185,.032],[1.229,.068],
   [1.302,.044],[1.323,.061],[1.359,.042]],7,perfil(cobre,metal,fio,tinta,couro,metal,fio,aco,metal,vermelho,
   metal,agua,fio,metal));
 F.em(0,1.257,0,.067,0,.022);
 F.cor(...prata).fio([[.07,-.041,.04,.064],[.17,-.09,.096,.07],[.298,-.055,.061,.046],[.506,-.006,.004,.006]]);
 F.cor(...raio).fio([[.102,.053,.068,.021],[.165,.064,.133,.041],[.301,.036,.091,.033],[.503,.003,.01,.004]]);
 F.sai();
}
function tate(F){
 lamina(F.osso(13),.934,.051);
 F.osso(14).lofa([[-.123,.027],[.116,.027]],6,perfil(couro));
 F.dois(s=>F.cor(...metal).curva([[0,s*.089,0],[.01,s*.112,.055],[.02,s*.106,.164]],.021,5));
 F.em(.032,0,.14);
 const sil=(x,y)=>[[0,y*1.13],[x,y*.884],[x*1.04,-y*.641],[0,-y*1.101],[-x*1.04,-y*.641],[-x,y*.884]];
 placa(F,cobre,0,0,0,sil(.313,.476),.076);
 placa(F,marfim,0,0,.039,sil(.285,.443),.026);
 placa(F,musgo,0,0,.058,sil(.259,.428),.019);
 F.dois(s=>placa(F,agua,0,0,.077+s*.004,[[-s*.235,.351],[-s*.107,.334],[s*.228,-.261],[s*.12,-.284]],.024));
 placa(F,metal,0,.04,.089,los(.139,.191),.038);
 placa(F,tinta,0,.039,.108,los(.116,.152),.026);
 placa(F,raio,0,.037,.119,los(.059,.084),.024);
 F.sai();
}
function katana(F){
 lamina(F.osso(13),1.326,.057);
 F.osso(0).em(.231,.037,.172,1.248,-.121,-.083);
 F.lofa([[-1.113,.024,.029],[-1.073,.041,.043],[-1.01,.046,.044],[-.274,.047,.046],
    [-.164,.057,.049],[-.016,.047,.042],[.049,.051,.044],[.07,.042,.043]],7,
    perfil(metal,fio,tinta,metal,vermelho,cobre,fio)).sai();
}
class Faixa extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const id=e.g?.id,guarda=this.tipo==='x28_t4',lanca=this.tipo==='x28_t1',
      volta=id==='cruz'&&e.est==='carrega'?2*PI*su(e.t/e.g.carga):0;
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw+volta,k,e,t);
   const pre=u*(1-g),bate=u*g*(1-.89*r),alto=id==='tres',baixo=id==='dois'||id==='saque';
   const h=.801+.018*w+.073*lim(baixa,-1,1)-.105*pre+.029*v*cos(2*a)-.198*cai;
   const giro=-(lanca?.391:.513)*pre+.413*bate+.092*lim(vira,-1,1)+.106*v*sin(a);
   passo(D,o,h,a,v,u,bate,.188);
   junta(D,o,0,15,0,h,.088*bate,giro,.074+.149*v+.054*lim(inclina,-1,1)-.122*pre+.253*bate+.279*cai-.314*dor,.03*w+.078*gira);
   junta(D,o,2,0,0,.721,.031,-.659*giro,-.092+.033*w-.108*v-.192*bate+.341*cai,.063*w-.239*dor+.047*v*sin(a));
   const A=ponto(D,o,0,-.302,.358,.031),E=ponto(D,o,0,.308,.371,.034);
   const fecha=su((q+.016)/.016),comprimento=lanca?1.756:guarda?.93:1.32;
   const fundo=e.of?.891:distancia(e,this.m.esc,.577-.427*fecha-(guarda?.117*su((q+.008)/.008):0))-comprimento;
   const X=.602+.054*v+.111*dor+.163*pre,Y=1.01+.054*w-.102*v*sin(a)-.217*cai+.161*dor;
   const Z=.423-.096*v*cos(a)+.079*dor;
   const M=[-X+(X-(guarda?.098-.059*su((q+.008)/.008):.098))*bate,Y+(alto?.792:baixo?-.203:.182)*pre+(.996-Y)*bate,
            Z-(lanca?.133:.316)*pre+(fundo-Z)*bate+(lanca?.354:.132)*sin(PI*bate)];
   const C=[-.645-.137*pre+.329*bate,.5*(A[1]+M[1])-.197+.196*bate,.51*(A[2]+M[2])-.177+.245*bate];
   const az=-((.498+.597*pre)*(1-bate)+.339*bate*(1-fecha));
   const rx=(lanca?1.191:.621)*(1-bate)+(alto?-.791:baixo?.748:.202)*pre+H*bate;
   punho(D,o,-1,A,C,M,az,rx,(lanca?.18:.431)*(1-bate));
   const L=[(guarda?.303:.554)+.101*dor+(guarda?.365:.083)*u,
      (guarda?.841:1.048)+.043*w+.127*v*sin(a)-.216*cai+.134*pre-.061*bate,
      (guarda?.66:.429)+.076*v*cos(a)+.143*dor+.099*pre-(guarda?.259:.151)*bate];
   const O=[.623+.107*pre+.062*bate,.51*(E[1]+L[1])-.176,.483*(E[2]+L[2])-.127];
   punho(D,o,1,E,O,L,guarda?.126+.562*pre+.783*bate:.493-.287*pre+.572*bate,
          guarda?-.111:-.282-.066*cai+.167*pre,.114*w-.122*v-.121*bate);
 }
}
modelo('t1',Faixa,.974,fita,yari,null,null,1.285);
modelo('t4',Faixa,1.018,fita,tate,{'1a978c':'477caa','134148':'20345a','fff2cc':'c7faff','f0e6cb':'a4c8e9'},'t1',1.285);
modelo('o2',Faixa,1.026,fita,katana,{'1a978c':'902144','134148':'542039','fff2cc':'ffcb62','f0e6cb':'fff6dd'},'t1',1.285);



// O chapéu da fileira sob os degraus, com a divisa de duas penas. Os olhos
// acesos distinguem a sentinela em atividade da guarda que encerra a marcha.
const preto=['14172c',.19],bronze=['bc6735',.41],cinabrio=['d2442d',.04,.081],
      vermelhoEscuro=['79303a'],verde=['248b80',.31],teal=['194957',.19],assinatura=['72f6dd',.23,.45];
function cortejo(){
 const F=traje(new Forma(2821),teal,assinatura,preto);
 F.osso(0);
 for(let i=0;i<3;i++){
   const y=.392-.09*i,a=1.147-.056*i;
   F.lamelar(y,y-.089,.291-.013*i,.278-.013*i,-a,a,1,6,[[preto,teal,verde][i]],{rz:.828});
 }
 placa(F,bronze,0,.264,.229,los(.084,.103),.038);
 placa(F,tinta,0,.264,.249,los(.059,.079),.017);
 placa(F,assinatura,0,.264,.26,los(.027,.046),.017);
 F.dois(s=>{
   F.osso(s<0?3:6);
   // Os braços articulam entre as pontas 0 e 1, com a ombreira acima do cotovelo.
   F.lofa([[-.109,.084],[-.012,.133],[.09,.133],[.184,.14],[.248,.139],[.389,.149],[.477,.152],[.51,.132]],
          7,perfil(preto,teal,bronze,preto,teal,verde,metal));
 });
 F.osso(2).lofa([[-.239,.111,.149],[-.189,.176,.181],[-.098,.186,.201],[.003,.192,.205],
      [.082,.209,.217],[.159,.177,.166]],10,perfil(preto,teal,tinta,preto,teal));
 F.em(0,-.112,.097,.067);
 F.lofa([[-.104,.068,.053,0,.047],[-.073,.133,.091,0,.032],[-.037,.16,.104,0,.022],[.011,.174,.122],[.031,.175,.11]],
      8,perfil(verde,teal,preto,metal));
 placa(F,bronze,0,-.014,.115,los(.057,.046),.023);
 F.sai();
 F.dois(s=>{
    F.em(s*.087,-.028,.194,-.131,s*.291,s*.14);
    placa(F,assinatura,0,0,0,[[-.068*s,.011],[-.039*s,-.031],[.016*s,-.034],[.081*s,.016]],.02);
    placa(F,raio,-.017*s,-.01,.012,los(.023,.024),.011);
    F.sai();
 });
 // Jingasa, forro de laca e rebordo dobrado.
 F.lofa([[.031,.191],[.048,.312],[.063,.373],[.084,.382],[.091,.363],
    [.143,.261],[.171,.221],[.205,.168],[.242,.077],[.251,.049]],
    12,perfil(tinta,vermelhoEscuro,assinatura,verde,preto,cinabrio,teal,preto,metal));
 F.manto([[.043,.204,.212],[-.031,.221,.217],[-.101,.257,.235],[-.141,.259,.24]],
   .934,2*PI-.934,9,{cores:j=>[preto,teal,verde][j],dentro:'151327'});
 F.em(0,.128,.272,-.36);
 F.dois(s=>{
   placa(F,bronze,0,0,0,[[0,.024],[s*.082,.168],[s*.194,.247],[s*.161,.102],[s*.053,-.019]],.038);
   placa(F,assinatura,0,0,.018,[[s*.038,.04],[s*.094,.157],[s*.173,.222],[s*.137,.111]],.019);
 });
 placa(F,metal,0,.017,.017,los(.071,.077),.048);
 placa(F,raio,0,.018,.041,los(.036,.038),.021);F.sai();
 return F;
}
function kanabo(F){
 F.osso(13).lofa([[-.229,.042],[-.202,.057],[-.167,.053],[-.146,.039],[.179,.041],[.217,.059],
    [.274,.054],[.316,.068],[.453,.079],[.493,.12],[.537,.123],[.59,.147],[.713,.143],
    [.768,.151],[.851,.158],[.99,.171],[1.059,.178],[1.106,.159],[1.164,.101]],8,
   perfil(metal,fio,cobre,couro,metal,vermelho,metal,tinta,cobre,laca,metal,aco,cobre,aco,teal,metal,preto,assinatura));
 for(let n=0;n<6;n++)for(let j=0;j<2;j++){
   F.em(0,.654+.291*j,0,0,(n+.5*j)*PI/3);
   placa(F,metal,0,0,.119+.022*j,los(.056,.109),.051);F.sai();
 }
}
function taiko(F){
 F.osso(0);
 F.dois(s=>{
   F.cor(...couro).curva([[s*.166,.436,.137],[s*.212,.358,.233],[s*.266,.196,.376],[s*.267,.117,.461]],.029,5);
   F.em(s*.246,.163,.443).cor(...metal).lofa([[-.052,.039],[.058,.033]],6).sai();
 });
 F.em(0,.131,.457);
 F.lofa([[-.126,.196],[-.103,.24],[-.068,.269],[-.051,.269],[.066,.302],[.091,.329],[.122,.323],[.133,.29]],
   12,perfil(tinta,metal,cobre,laca,metal,preto,cobre));
 F.lofa([[.113,.307],[.137,.3],[.141,.276]],12,perfil(metal,pano));
 for(let i=0;i<10;i++){
   F.em(0,0,0,0,i*PI/5);
   placa(F,cobre,0,.02,.28,los(.033,.081),.035);
   F.sai();
 }
 F.sai();
 F.dois(s=>{
   F.osso(s<0?13:14).lofa([[-.136,.034],[-.113,.041],[-.094,.027],[.126,.031],[.144,.037],[.364,.029],
      [.386,.037],[.407,.039],[.436,.064],[.467,.072],[.501,.053],[.52,.033]],7,
      perfil(fio,metal,couro,metal,bronze,fio,preto,metal,fio,raio,fio));
 });
}
modelo('t2',Marcha,.973,cortejo,F=>lamina(F.osso(13),1.087,.056),null,null,1.252);
modelo('t5',Marcha,1.371,cortejo,kanabo,{'194957':'94272e','248b80':'e14c29','72f6dd':'ffb543',
    '14172c':'411e36','79303a':'3d1d33'},'t2',1.252);
modelo('o3',TIPOS.x27_o1.rig,1.112,cortejo,taiko,{'194957':'b84426','248b80':'d7b37f',
    '72f6dd':'ffe98b','14172c':'491b35','79303a':'802b29'},'t2',1.252);



// Os Onryōs respondem em coro. No centro, as duas faces menores ficam
// presas à travessa da coroa. Cada eco repete só a face que conduz o gesto.
const carmim=['ad283b'],seda=['e1e8d6',.04,.037],ouro=['ecb055',.52,.108],noite=['192a44'],
   porcelana=['fff0d2',.03,.134],algas=['217c81'],cabelo=['13192a',.17],sangria=['772640'];
function rosto(F,claro){
 F.lofa([[-.241,.057,.082,0,.06],[-.181,.129,.117,0,.052],[-.091,.179,.133,0,.043],
    [.035,.204,.155,0,.029],[.091,.205,.15,0,.018],[.181,.161,.113],[.207,.086,.111]],
    10,perfil(claro?prata:verde,claro?seda:teal,claro?porcelana:noite,claro?porcelana:teal,claro?seda:verde,noite));
 F.dois(s=>{
   F.em(s*.089,.003,.168,-.039,s*.319,s*.242);
   placa(F,claro?cabelo:preto,0,0,0,[[-s*.071,-.018],[-s*.034,-.045],[s*.039,-.035],[s*.107,.053],[s*.025,.037],[-s*.061,.016]],.039);
   placa(F,claro?assinatura:lume,-.004,-.003,.022,[[-.057*s,-.001],[-.029*s,-.019],[.023*s,-.016],[.061*s,.019]],.013);
   placa(F,claro?carmim:ouro,0,.071,-.008,[[-.058*s,.023],[.019*s,.011],[s*.079,-.012],[-s*.028,-.016]],.027);
   placa(F,claro?carmim:assinatura,.009*s,-.081,-.006,[[s*.021,.056],[s*.003,-.063],[-s*.017,.029]],.024);
   F.sai();
 });
 placa(F,claro?carmim:ouro,0,-.16,.17,[[-.053,.014],[0,.002],[.053,.014],[.022,-.014],[-.022,-.014]],.013);
 F.em(0,-.071,.179,.217);
 F.lofa([[-.036,.032,.016],[-.012,.021,.038],[.063,.008,.008]],5,perfil(claro?seda:verde,claro?porcelana:teal)).sai();
}
function companhia(){
 const F=traje(new Forma(2841),seda,carmim,algas);
 // A sobrepeliz se abre à frente no passo do oficial.
 F.osso(0);
 farrapos(F,[[.042,.231,.19],[-.132,.312,.239],[-.381,.367,.344],[-.478,.379,.378],[-.511,.411,.399]],
    [[seda,algas],[seda,algas,seda],[ouro,algas],[carmim,ouro]],[-.039,.039,-.012,.016],.864,12);
 F.em(0,.349,-.106,-.194);
 farrapos(F,[[.097,.204,.159],[-.081,.326,.202],[-.332,.387,.266],[-.614,.426,.288],[-.697,.447,.319]],
   [[noite],[algas,teal],[noite,teal,algas],[ouro,carmim,ouro]],[-.069,.016,-.048,.03],1.651,12);F.sai();
 F.dois(s=>{
   F.osso(s<0?3:6).lofa([[-.095,.077],[-.016,.143],[.048,.146],[.228,.161],[.262,.146],[.378,.149],[.401,.122]],
      8,perfil(ouro,noite,teal,ouro,algas,carmim));
   F.osso(s<0?4:7).lofa([[-.114,.051],[.036,.118],[.286,.132],[.539,.148],[.641,.151],
      [.714,.116],[.731,.089]],8,perfil(noite,seda,porcelana,carmim,ouro,noite));
 });
 F.osso(2);
 F.lofa([[-.21,.133,.142,0,-.046],[-.092,.203,.19,0,-.036],[.102,.228,.196],
   [.202,.194,.171],[.24,.096,.127]],10,perfil(cabelo,noite,cabelo,preto));
 F.em(0,-.002,.088,.006);rosto(F,true);F.sai();
 F.em(0,.106,.024);
 F.lofa([[-.049,.218,.223],[.005,.234,.221],[.078,.207,.192],[.089,.197,.183]],10,
    perfil(ouro,noite,carmim));
 F.dois(s=>{
   F.em(s*.186,.018,.041,.082,s*.751,s*.109);
   F.lofa([[-.213,.024,.044],[-.149,.076,.047],[-.103,.081,.059],[.005,.093,.046],[.023,.064,.052]],6,
     perfil(ouro,algas,carmim,ouro)).sai();
 });
 F.sai();
 // Frontão recortado em magnólia no espelho da coroa.
 F.em(0,.162,.224,-.221);
 placa(F,cabelo,0,.007,0,[[-.222,.052],[0,.129],[.222,.052],[.109,-.044],[0,-.09],[-.109,-.044]],.067);
 F.dois(s=>{
   placa(F,ouro,0,.022,.032,[[s*.013,.09],[s*.208,.039],[s*.099,-.026],[s*.013,.024]],.024);
 });
 placa(F,carmim,0,.012,.056,los(.074,.085),.031);
 placa(F,raio,0,.008,.071,los(.031,.051),.018);F.sai();
 F.osso(1);
 F.cor(...ouro).curva([[-.291,.203,-.051],[-.152,.183,-.094],[0,.15,-.069],[.152,.183,-.094],[.291,.203,-.051]],.04,6);
 F.dois(s=>{
   F.em(s*.267,.229,-.062,-.161,s*.739,-s*.324,.636);
   F.lofa([[-.194,.117,.094],[-.062,.187,.133],[.125,.202,.149],[.195,.112,.079]],8,
    perfil(ouro,noite,carmim));
   F.em(0,.02,.064);rosto(F,false);F.sai();
   placa(F,ouro,0,.179,.094,los(.136,.072),.062);F.sai();
 });
 // Cocar de três pétalas, com uma borda de ouro e um segundo gomo turquesa.
 F.em(0,.208,.019,-.291);
 for(const i of [-1,0,1]){
   F.em(.044*i,0,-.024*Math.abs(i),0,0,-.483*i);
   const L=i?.209:.277;
   placa(F,ouro,0,.054,0,[[-.038,-.06],[-.063,L*.496],[0,L],[.064,L*.491],[.039,-.057]],.062);
   placa(F,i?marfim:assinatura,0,.069,.032,los(.037,L*.724),.019);
   F.sai();
 }
 F.sai();
 for(const j of [13,14]){
   F.osso(j).lofa([[-.179,.029],[-.146,.049],[-.111,.032],[.084,.031],[.132,.057],[.166,.033]],7,
      perfil(ouro,assinatura,couro,metal,fio));
   F.osso(j===13?5:8);
   const n=10,pt=(i,r)=>{const a=(i-n/2)*.186;return [sin(a)*r,cos(a)*r,.041*(i%2)]};
   // Frente e verso partilham as mesmas varetas. As pregas são de fato dobradas.
   const raios=[.039,.233,.279,.483,.564,.635,.673];
   for(let i=0;i<n;i++){
     for(let j=0;j<raios.length-1;j++){
        const a=raios[j],b=raios[j+1],A=pt(i,a),B=pt(i+1,a),C=pt(i+1,b),D=pt(i,b);
        const c=[noite,ouro,i%2?porcelana:seda,i%2?cinabrio:carmim,i%2?teal:algas,ouro][j];
        F.cor(...c).quad(A,B,C,D);
        const v=q=>[q[0],q[1],q[2]-.012];
        F.cor(...c).quad(v(A),v(D),v(C),v(B));
     }
   }
   for(let i=0;i<=n;i+=2)F.cor(...metal).curva([pt(i,.019),pt(i,.684)],[.011,.012],5);
   F.em(0,.034,.023,H).lofa([[-.079,.041],[.006,.073],[.047,.055],[.053,.039]],8,
       perfil(cobre,ouro,assinatura)).sai();
 }
 return F;
}
class Onryo extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const id=e.g?.id,danca=id==='danca',fitas=id==='fitas',dupla=danca||fitas;
   const volta=danca&&e.est==='carrega'?4*PI*su(e.t/e.g.carga):0;
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw+volta,k,e,t);
   const pre=u*(1-g),bate=u*g*(1-.921*r),lado=id==='leque2'?1:-1;
   const apresenta=e.est==='entra'||e.est==='fase'?su(e.t/.591)*(1-su((e.t-1.044)/.587)):0;
   const h=.817+.021*w+.054*lim(baixa,-1,1)-.061*pre+.023*v*cos(2*a)-.118*cai;
   const giro=(dupla?0:lado)*(.521*pre-.289*bate)+.058*lim(vira,-1,1)+.086*v*sin(a);
   passo(D,o,h,a,v,u,bate,.183);
   junta(D,o,0,15,0,h,.051*bate,giro,.081+.103*v+.049*lim(inclina,-1,1)-.14*pre+.13*bate+.224*cai-.239*dor,.031*w+.062*gira);
   junta(D,o,2,0,0,.746,.044,-.712*giro,-.066+.023*w-.094*v-.117*bate+.369*cai,.049*w-.183*dor+.047*v*sin(a));
   const aparicao=e.copia?0:1;
   junta(D,o,1,2,0,0,0,0,0,0,aparicao,aparicao,aparicao);
   for(const s of [-1,1]){
     const ativo=dupla||s===lado,b=ativo?bate:0,puxa=ativo?pre:0;
     const A=ponto(D,o,0,.323*s,.365,.021);
     const X=.593+.057*v+.112*dor+.152*puxa+.182*apresenta;
     const Y=1.037+.049*w+.101*v*sin(a)*s-.207*cai+.162*dor+.318*apresenta;
     const Z=.409+.089*v*cos(a)*s+.113*dor;
     const M=[s*(X+((danca?.919:fitas?.592:.101)-X)*b),
        Y+(fitas?.638:danca?.419:.298)*puxa+((fitas?1.341:1.015)-Y)*b,
        Z-(fitas?.069:.217)*puxa+((danca?.142:fitas?.654:.922)-Z)*b+.191*sin(PI*b)];
     const C=[s*(.634+.193*puxa-(dupla?-.069:.314)*b+.111*apresenta),
       .487*(A[1]+M[1])-.167+.121*b,.523*(A[2]+M[2])-.161+.233*b];
     const az=s*(.326+.26*puxa)*(1-b)+(danca?s*H:0)*b;
     const incl=.513-(fitas?.764:.407)*puxa+((fitas?.217:danca?1.338:H)-.513)*b-.201*apresenta;
     punho(D,o,s,A,C,M,az,incl,-s*(.691+.193*puxa)*(1-b));
     const fecha=(1-.127*v-.134*cai+.038*w-.204*puxa);
     junta(D,o,s<0?5:8,s<0?13:14,0,.109,0,0,0,0,fecha,1,1);
   }
 }
}
modelo('chefe',Onryo,1.047,companhia,()=>{},null,null,1.345);


})(window.BT);
