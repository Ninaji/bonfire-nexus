// X27 · Catedral soterrada. PROPOSTA de arte para Sant’Almira.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const veio=TIPOS.x26_t3,Anima=TIPOS.x16_t0.rig;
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
function modelo(chave,rig,esc,cab,sobe,faz,base,pintura){
  const T=TIPOS[chave];
  Object.assign(T,{rig,tema:'demonio',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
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
const tinta=['100f1e'],fundo=['222336'],sombra=['3d4158'],calcario=['e3dbc3'],cinza=['9ca1aa'],frio=['64718a'],
  barro=['8a412b'],cobre=['b66231',.56],ouro=['f7af4a',.54,.132],lume=['ffe281',.15,.89],
  fenda=['fd6821',.04,.82],fuligem=['322731'],veludo=['93382f'],pano=['bc452e'];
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
function cravo(F,x,y,z,r=.021){
 F.em(x,y,z,H).lofa([[-.013,r],[.009,r],[.021,.62*r]],6,perfil(cobre,ouro)).sai();
}


// Capacete da guarda de fundo. A fresta dourada e a crina dobrada fazem
// a ligação com o passo das quatro silhuetas vistas sob a telha.
const penumbra=['1e1726'],aco=['393149',.41],lamina=['626583',.47],couro=['582e39'],capa=['972535'],
      bordo=['61223b'],dobra=['c74e36'],metal=['c37a35',.56,.07],fio=['ffbf54',.43,.19],
      raio=['ffdf74',.08,.53],luz=['f87d22',.11,.31],sulco=['181221'];
function chave(F,k){
 F.em(0,0,0,0,0,0,k);
 placa(F,fio,0,.047,0,los(.089,.093),.029);
 placa(F,sulco,0,.047,.017,los(.048,.049),.02);
 placa(F,luz,0,.047,.031,los(.019,.026),.015);
 placa(F,metal,0,-.079,0,[[-.022,.068],[.023,.072],[.024,-.031],[-.002,-.071],[-.022,-.045]],.024);
 placa(F,fio,.038,-.092,.012,[[.018,-.016],[-.031,-.018],[-.029,.018],[.033,.022]],.017);
 F.sai();
}
function guarda(){
 const F=new Forma(2701);
 botas(F,penumbra,aco,metal,sulco,.111);
 manga(F,lamina,penumbra,metal,aco,.104);
 F.osso(0).lofa([[-.119,.204,.172],[.015,.209,.171],[.123,.221,.18],[.248,.27,.197],
    [.334,.315,.201],[.42,.273,.167],[.485,.216,.139],[.578,.134,.131]],9,perfil(couro,bordo,aco,lamina,aco,penumbra,bordo));
 farrapos(F,[[.079,.219,.174],[-.058,.259,.2],[-.186,.317,.238],[-.221,.321,.244]],
    [[penumbra,aco],[bordo,capa,bordo],[penumbra,dobra,metal]],[-.027,.011,-.031,.008,.019],.171,14);
 F.lofa([[-.014,.224,.184],[.005,.236,.202],[.073,.233,.191],[.092,.221,.182]],9,perfil(couro,metal,fio));
 placa(F,sulco,0,.042,.188,los(.087,.069),.03);
 placa(F,dobra,0,.042,.208,los(.057,.043),.024);
 F.em(0,.302,.191,.091);
 placa(F,sulco,0,0,.006,[[0,-.176],[-.166,.018],[-.146,.132],[.144,.127],[.17,.011]],.044);
 F.em(0,.002,.035);chave(F,1.01);F.sai().sai();
 F.em(0,.373,-.126,-.208);
 farrapos(F,[[.049,.228,.171],[-.212,.344,.174],[-.617,.374,.211],[-.722,.383,.239]],
  [[capa,dobra,capa],[bordo,capa,capa,bordo],[dobra,bordo,dobra]],[-.061,.031,-.011,.061,.002],1.54,11);
 F.sai();
 F.em(0,.471,.012,.159,0,.105);
 F.lofa([[-.077,.218,.193],[-.032,.296,.246],[.013,.317,.254],[.054,.252,.226],[.076,.191,.161]],10,perfil(bordo,capa,dobra,capa));F.sai();
 F.dois(s=>{
   F.em(s*.304,.413,0,0,.21*s,-s*.271);
   F.lofa([[-.093,.147,.156],[-.063,.163,.181],[-.031,.161,.169],[.032,.172,.174],[.089,.122,.148],[.134,.081,.108]],
      8,perfil(penumbra,fio,cobre,cobre,lamina));
   cravo(F,0,-.018,.171,.029);F.sai();
 });
 F.osso(2).lofa([[-.185,.121,.134],[-.13,.184,.195],[-.058,.224,.223],
   [.053,.228,.238],[.125,.207,.201],[.198,.161,.142]],9,perfil(aco,penumbra,sulco,aco,lamina));
 F.lofa([[.044,.25,.253],[.067,.259,.269],[.092,.238,.244],[.183,.19,.187],[.231,.114,.119],[.246,.04,.056]],
   10,perfil(metal,fio,cobre,lamina,aco));
 F.em(0,.203,-.006);
 F.lofa([[-.014,.064],[.038,.083],[.077,.062]],7,perfil(metal,fio));
 F.cor(...capa).curva([[0,.041,0],[0,.123,.017],[0,.149,-.083],[0,.109,-.259],[0,.028,-.335],[0,-.177,-.429]],[.047,.078,.112,.103,.078,.008],6);
 F.cor(...dobra).curva([[.011,.094,.04],[.011,.191,-.05],[.011,.16,-.217],[.011,.094,-.308],[.011,.041,-.404]],[.038,.06,.061,.039,.003],5);F.sai();
 F.dois(s=>{
   F.em(s*.108,.001,.214,0,.399*s,.183*s);
   placa(F,luz,0,0,.01,[[.118*s,.043],[-.09*s,.039],[-.081*s,-.024],[.086*s,-.028]],.03);
   placa(F,raio,0,.004,.03,[[s*.083,.022],[-s*.084,.027],[-s*.076,-.014],[s*.047,-.018]],.019);F.sai();
   F.em(s*.175,-.084,.102,.133,.862*s,.115*s);
   placa(F,lamina,0,0,.001,[[-s*.076,.038],[s*.096,.118],[s*.099,-.064],[-s*.006,-.128],[-s*.094,-.082]],.082,.22);
   cravo(F,s*.037,.029,.042,.033);F.sai();
 });
 F.em(0,-.045,.215,-.099);
 F.lofa([[-.147,.014,.023],[-.097,.047,.034],[.031,.032,.043],[.138,.054,.06],[.24,.014,.018,0,-.071]],6,perfil(metal,fio,metal,fio));F.sai();
 return F;
}
function infantaria(){
 const F=guarda();
 F.osso(13).lofa([[-.143,.019],[-.126,.049],[-.104,.047],[-.086,.032],[.132,.034],[.161,.053]],7,perfil(metal,fio,metal,couro,metal));
 F.em(0,.128,0);
 F.cor(...metal).curva([[-.181,.107,0],[-.12,.003,0],[.103,0,0],[.167,.047,0]],[.016,.045,.046,.023],6);
 placa(F,sulco,0,.017,0,los(.079,.08),.113);
 placa(F,luz,0,.018,.06,los(.041,.051),.017);F.sai();
 F.pele([[.153,-.059,.062,.035],[.279,-.091,.111,.046],[.716,-.075,.094,.041],[.875,-.048,.117,.036],[1.021,.043,.045,.002]]
    .map(([y,x,a,b])=>[[x,y,0],[x+.62*(a-x),y,b],[a,y,0],[x+.62*(a-x),y,-b]]),
    {cores:(j,i)=>i===1||i===2?fio:j===0?metal:lamina});
 // Leve falta de metal no aro do escudo, à esquerda do dono.
 F.osso(14).em(0,0,.055).cor(...couro).lofa([[-.141,.032,.092],[.154,.029,.086]],6).sai();
 const borda=[[-.218,.21],[-.146,.294],[.091,.312],[.231,.235],[.233,.126],[.186,.084],[.225,.055],[.19,-.154],[.012,-.351],[-.168,-.171]];
 placa(F,metal,0,0,.159,borda,.081,.079);
 placa(F,aco,0,0,.198,borda.map(([x,y])=>[x*.871,y*.892]),.052,.127);
 placa(F,penumbra,0,-.012,.222,los(.152,.252),.038);
 F.em(.002,.003,.245);chave(F,1.385);F.sai();
 F.dois(s=>cravo(F,s*.142,.172,.223,.026));
 return F;
}
class Carga extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const baixo=this.tipo==='x27_t0',alto=this.tipo==='x27_t5',pre=u*(1-g),bate=u*g*(1-.846*r);
   const h=.809+.025*w+.072*lim(baixa,-1,1)-.124*pre+.032*v*cos(2*a)-.209*cai-(baixo?.039:0);
   const giro=(alto?-.253:-.419)*pre+.339*bate+.089*lim(vira,-1,1)+.113*v*sin(a);
   passo(D,o,h,a,v,u,bate,.192);
   junta(D,o,0,15,0,h,.063*bate,giro,.096+.107*v+.072*lim(inclina,-1,1)-.116*pre+.192*bate+.217*cai-.264*dor,.034*w+.087*gira);
   junta(D,o,2,0,0,.72,.073,-.743*giro,-.107+.036*w-.079*v-.13*bate+.343*cai,.048*w-.182*dor+.038*v*sin(a));
   const A=ponto(D,o,0,-.336,.362,.036),E=ponto(D,o,0,.334,.373,.032);
   const d=distancia(e,this.m.esc,.61-(alto?.542:.479)*su((q+.015)/.015))-1.021;
   const mi=1.031+.042*w-.119*v*sin(a)-.252*cai+.153*dor;
   const frente=.467-.113*v*cos(a)+.096*dor;
   const M=[-.609-.161*pre+.567*bate, mi+(alto?.751:baixo?.142:.364)*pre+((alto?.677:baixo?.968:1.01)-mi)*bate,
            frente-.367*pre+(d-frente)*bate+.224*bate*(1-bate)*4+.135*Math.sin(PI*bate/2)*(1-su((q+.012)/.012))];
   const C=[-.64-.182*pre+.263*bate,.5*(A[1]+M[1])-.208+.132*bate,.51*(A[2]+M[2])-.215+.449*bate];
   punho(D,o,-1,A,C,M,-(.572+.291*pre)*(1-bate)-.427*bate*(1-su((q+.014)/.014)),.64-(alto?.812:.456)*pre+.931*bate,(.496+.441*pre)*(1-bate));
   const L=[.521-.101*pre+.096*bate+.086*cai,1.057+.047*w+.102*v*sin(a)-.251*cai+.136*pre-.061*bate,
            .434+.095*v*cos(a)+.109*dor+.144*pre-.196*bate];
   const O=[.629-.014*pre+.044*bate,.51*(E[1]+L[1])-.192,.521*(E[2]+L[2])-.168];
   punho(D,o,1,E,O,L,.518-.414*pre+.563*bate,-.183-.062*cai+.198*pre,.117*w-.124*v-.139*bate);
 }
}
modelo('x27_t0',Carga,.628,1.118,.041,infantaria);
modelo('x27_t2',Carga,.963,1.218,.047,null,'x27_t0',{'972535':'c01e45','c74e36':'ff5046','393149':'344366','626583':'778aa9','b66231':'a6b2c6','c37a35':'8291ad','ffbf54':'ffdc7d'});
modelo('x27_t5',Carga,1.411,1.237,.06,null,'x27_t0',{'393149':'71242b','626583':'c54223','972535':'562139','c74e36':'a6371e','b66231':'ac3121','c37a35':'e79931','ffbf54':'ffb445','ffdf74':'ffac49'});


// Arco da mesma guarda. Os nós das cordas acompanham os dois extremos
// da madeira. Na largada, o centro da ponta cede lugar ao projétil do jogo.
function arqueiro(){
 const F=pintar(guarda(),{'393149':'144551','626583':'318887','b66231':'b58d56','972535':'155c62','c74e36':'39ae99'});
 F.osso(0).em(.084,.199,-.347,-.128,0,-.644);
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
class Arco extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,q,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const dispara=e.est==='recupera',mira=u,estica=e.est==='carrega'?su(e.t/(e.dur||e.q.carga)*1.39):0;
   const h=.798+.025*w+.062*lim(baixa,-1,1)-.047*mira+.032*v*cos(2*a)-.217*cai;
   const giro=-.817*mira+.087*lim(vira,-1,1)+.098*v*sin(a);
   passo(D,o,h,a,v,mira,0,.181);
   junta(D,o,0,15,0,h,-.232*mira,giro,.087+.115*v+.041*lim(inclina,-1,1)-.122*mira+.25*cai-.33*dor,.035*w+.074*gira);
   junta(D,o,2,0,0,.711,.052,-.932*giro,-.098+.026*w-.091*v+.344*cai,.068*w-.182*dor-.143*mira);
   const A=ponto(D,o,0,-.336,.37,.031),E=ponto(D,o,0,.336,.37,.031);
   const L=[(.651+.063*v)*(1-mira)+.113*mira, (1.038+.033*w+.074*v*sin(a)-.109*cai)*(1-mira)+1.227*mira,
            (.448+.09*v*cos(a)+.117*dor)*(1-mira)+.622*mira];
   const O=[.673-.381*mira,.51*(E[1]+L[1])-.19+.157*mira,.51*(E[2]+L[2])-.132+.209*mira];
   punho(D,o,1,E,O,L,.349*(1-mira),.123*(1-mira),-.151*(1-mira));
   const T=ponto(D,o,14,-.113,.123,-.154);
   const pega=dispara?1-su(q/.118):estica;
   const N=[T[0],T[1],T[2]-.197*pega];
   const M=[(-.561-.089*v)*(1-mira)+(-.051-(dispara?.183:0))*mira,
      (.973+.041*w-.124*v*sin(a)-.213*cai+.161*dor)*(1-mira)+1.35*mira,
      (.459-.094*v*cos(a)+.086*dor)*(1-mira)+(dispara?.257:.468-.197*estica)*mira+.211*sin(PI*mira)];
   const C=[-.626+.18*mira,.5*(A[1]+M[1])-.197+.218*mira,.5*(A[2]+M[2])-.177+.339*mira];
   punho(D,o,-1,A,C,M,-.651*(1-mira),.66*(1-mira),.411);
   for(const s of [-1,1])entre(D,o,s<0?5:8,15,N,ponto(D,o,14,-.113,s*.764,-.154));
   const f=e.est==='carrega'?su((estica-.76)/.19):0;
   junta(D,o,1,15,...N,0,H,0,f,f*.429,f);
 }
}
modelo('x27_t3',Arco,1,1.244,.048,arqueiro);


// A chapa pende das duas correias. As duas baquetas repousam no aro,
// mas só as mãos indicadas por g.anim batem o bronze em cada ação.
const batida=2.12;
function batedor(){
 const F=pintar(guarda(),{'393149':'533340','626583':'ac6450','b66231':'ffad39','972535':'7a1c30','c74e36':'ff722e'});
 F.osso(0);
 F.dois(s=>{
   F.cor(...couro).curva([[s*.18,.438,.151],[s*.223,.341,.233],[s*.264,.188,.379],[s*.263,.12,.467]],.032,5);
   F.em(s*.241,.18,.451).cor(...metal).lofa([[-.046,.041],[.065,.039]],6);F.sai();
 });
 F.em(0,.131,.457);
 F.lofa([[-.122,.143],[-.086,.257],[-.056,.268],[.061,.299],[.09,.334],[.122,.323],[.133,.292]],
   12,perfil(sulco,metal,couro,metal,fio,cobre));
 F.lofa([[.109,.312],[.135,.301],[.141,.22]],12,perfil(metal,cobre));
 F.em(0,-.004,.288,.158,0,0,.532);chave(F,1);F.sai().sai();
 F.dois(s=>{
   F.osso(s<0?13:14).lofa([[-.136,.034],[-.113,.041],[-.094,.027],[.126,.031],[.144,.037],[.364,.029],
      [.386,.037],[.407,.039],[.436,.064],[.467,.072],[.501,.053],[.52,.033]],7,
      perfil(fio,metal,couro,metal,cobre,fio,sulco,metal,fio,raio,fio));
 });
 return F;
}
class Cadencia extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const ativo=e.g?.anim?.[0].arma||3,par=ativo===3,pre=u*(1-g),bate=u*g*(1-r*.926);
   const h=.81+.02*w+.056*lim(baixa,-1,1)-.054*pre+.031*v*cos(2*a)-.186*cai;
   const giro=(par?0:ativo===1?-1:1)*(.341*pre-.156*bate)+.043*lim(vira,-1,1)+.06*v*sin(a);
   passo(D,o,h,a,v,u,bate,.202);
   junta(D,o,0,15,0,h,.041*bate,giro,.055+.063*v+.056*lim(inclina,-1,1)-.117*pre+.107*bate+.164*cai-.173*dor,.026*w+.049*gira);
   junta(D,o,2,0,0,.723,.051,-.69*giro,-.07+.029*w-.047*v+.18*bate+.326*cai,-.161+.029*w-.164*dor+.041*v*sin(a));
   for(const s of [-1,1]){
     const j=s<0?3:6,usa=ativo&(s<0?1:2),arm=usa?pre:0,at=usa?bate:0,m=s<0?13:14;
     const A=ponto(D,o,0,.329*s,.36,.021);
     const X=.56+.081*arm+.038*v, Y=.257+.059*s+.088*v*cos(a)*s-.177*cai+.059*dor;
     const Z=.431+.063*v*sin(a)*s-.135*arm;
     const mao=[s*(X+(.49-X)*at),Y+.511*arm+(.5754191-Y)*at,Z+(.315-Z)*at];
     junta(D,o,m,0,...mao,-s*(.488+(.692*at)-.813*arm),.793-.864*arm+(batida-.793)*at,-s*.178*(1-at));
     const M=ponto(D,o,m,0,0,0);
     const C=[s*(.641+.165*arm+.061*at),.5*(A[1]+M[1])-.223+.161*arm,.522*(M[2]+A[2])-.201+.112*at];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
   }
 }
}
modelo('x27_o1',Cadencia,1.114,1.265,.079,batedor);

// Guarda da Corda. O cabo volta sob os três laços. A extremidade fica
// prensada entre o último nó e a ferragem da clava durante a varrida.
const cordao=['dfb876',.14],fibra=['9b623a',.07],lenho=['69383a'];
function guardaDaCorda(){
 const F=pintar(guarda(),{'393149':'332843','626583':'743048','b66231':'7a3442','972535':'472236','c74e36':'bb3f38','ffbf54':'eb8b4c'});
 F.osso(0);
 for(let i=0;i<3;i++){
   F.cor(...(i%2?fibra:cordao)).curva([[-.174+i*.04,.438,.167],[.024+i*.04,.263,.251],[.133+i*.04,.159,.213],[.184+i*.029,.05,.107]],.025,5);
 }
 F.osso(13).lofa([[-.194,.048],[-.16,.071],[-.118,.042],[.121,.041],[.183,.064],[.581,.081],
   [.633,.117],[.695,.157],[.722,.156],[1.083,.194],[1.144,.207],[1.208,.199],[1.251,.131]],
    9,perfil(metal,fio,couro,fibra,lenho,metal,aco,metal,aco,cobre,fio,lamina));
 const voltas=[];
 for(let i=0;i<=28;i++){
   const a=PI*.25*i;
   voltas.push([.089*sin(a),.288+.0087*i,.089*cos(a)]);
 }
 F.cor(...cordao).curva(voltas,.031,6);
 F.cor(...fibra).curva([[.041,.241,.023],[.084,.32,.087],[.071,.49,.096],[.011,.562,.062]],.023,5);
 for(let i=0;i<6;i++){
   F.em(0,.901,0,0,i*PI/3);
   F.lofa([[-.227,.029,.033,0,.137],[-.149,.059,.059,0,.157],[.148,.06,.064,0,.197],[.232,.032,.021,0,.188]],6,perfil(metal,lamina,cobre));
   placa(F,metal,0,.022,.219,los(.048,.114),.04);
   placa(F,luz,0,.025,.243,los(.026,.06),.021);F.sai();
 }
 F.osso(14);
 for(let i=0;i<3;i++){
   F.em(0,-.123+.026*i,-.003,.006,.12*i,0);
   F.cor(...(i===0?fibra:cordao)).curva(Array.from({length:13},(_,j)=>[.123*sin(j*PI/6),.107*cos(j*PI/6),i*.029+.0011*j]),.024,6,{t0:0,t1:0});F.sai();
 }
 return F;
}
class Corda extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,pisa=id==='pisada',raspa=id==='varrida',salta=id==='salto';
   const pre=u*(1-g),bate=u*g*(1-.836*r),passagem=raspa?u*g*r:0;
   const h=.812+.023*w+.062*lim(baixa,-1,1)-.074*pre+.03*v*cos(2*a)-.191*cai-.08*bate;
   const giro=(raspa?-.583:-.242)*pre+.221*bate+.112*lim(vira,-1,1)+.094*v*sin(a)+.139*passagem;
   passo(D,o,h,a,v,u,bate,.222,pisa?.392*pre:salta?.13*pre:0);
   junta(D,o,0,15,0,h,.049*bate,giro,.077+.096*v+.057*lim(inclina,-1,1)-.127*pre+.297*bate+.234*cai-.218*dor,.036*w+.083*gira);
   junta(D,o,2,0,0,.726,.068,-.732*giro,-.087+.051*w-.064*v-.127*bate+.345*cai,.058*w-.129*dor+.045*v*sin(a));
   const A=ponto(D,o,0,-.334,.363,.027),E=ponto(D,o,0,.338,.353,.034);
   const mi=.963+.045*w-.133*v*sin(a)-.211*cai+.167*dor;
   const M=[-.626-.179*pre+(pisa?.156:.542)*bate+.098*passagem,
            mi+(raspa?.179:pisa?.516:.766)*pre+((raspa?.831:pisa?1.221:.824)-mi)*bate,
            .446-.129*v*cos(a)-.343*pre+(raspa?.462:pisa?.143:.399)*bate+.167*passagem];
   const C=[-.672-.172*pre+.238*bate,.5*(A[1]+M[1])-.207+.16*bate,.521*(A[2]+M[2])-.202+.367*bate];
   punho(D,o,-1,A,C,M,-.479-(raspa?.897:.289)*pre+(pisa?.053:.479)*bate+1.504*passagem,.469-(raspa?-.652:.699)*pre+(raspa?1.143:pisa?.296:1.602)*bate+.827*passagem,.416*(1-bate));
   const L=[.628+.063*pre+.143*bate+.048*cai,1.059+.047*w+.117*v*sin(a)-.156*cai+.243*pre-.159*bate,
        .423+.127*v*cos(a)+.116*dor+.156*pre-.281*bate];
   const O=[.669-.026*pre+.11*bate,.507*(E[1]+L[1])-.202,.523*(E[2]+L[2])-.184];
   punho(D,o,1,E,O,L,.499-.298*pre+.44*bate,-.083-.062*cai+.134*pre,.117*w-.133*v-.121*bate);
 }
}
modelo('x27_o3',Corda,1.567,1.274,.068,guardaDaCorda);


// Os três Coletores usam o Veio de X26 inteiro. Na abertura da mão
// nasce um leque de cinco lascas. Fechado ele dá a ponta da estocada,
// aberto na luva esquerda protege o muro, e em par acompanha a dança.
const agata=['182237',.42],basalto=['263954',.37],reflexo=['4dabb5',.41,.12],
   pirita=['d89532',.39,.14],estrato=['b06441',.17,.07],brilho=['ffd35e',.22,1.33];
function leques(){
 const F=veio.faz();
 for(const j of [5,8]){
   F.osso(j);
   for(let i=-2;i<=2;i++){
     const a=-i*.379,l=.712-.086*Math.abs(i);
     F.em(.02*i,0,0,0,0,a);
     F.lofa([[-.029,.016,.009],[.129,.039,.023],[l*.801,.113,.045],[l*.909,.081,.022],[l,.002,.003]],
       5,{cores:(n,k)=>n===3?(i%2?reflexo:brilho):n===2?(i===0?pirita:reflexo):k%2?basalto:agata});
     F.em(0,l*.328,.025);
     placa(F,i%2?estrato:pirita,0,.131,0,los(.027,l*.209),.022);F.sai().sai();
   }
 }
 return F;
}
class Coletor extends comAparo(veio.rig){
 raiz(...args){
   const a=super.raiz(...args);
   // A franja mais longa do Veio não deve tocar o piso na quebra da máscara.
   a.cai*=.931;
   return this.estado=a;
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   const id=e.g?.id,danca=id==='danca',salva=id==='fitas',oficial=this.tipo==='x27_o2',muro=this.tipo==='x27_t4';
   const volta=danca&&e.est==='carrega'?4*PI*su(e.t/e.g.carga):0;
   super.escreve(D,o,x,y,z,yaw+volta,k,e,t);
   const {u,g,q,r,v,a,w,cai,dor}=this.estado;
   const pre=u*(1-g),bate=u*g*(1-.917*r),defesa=muro&&e.q?1:0;
   const lado=id==='leque2'?1:-1;
   for(const s of [-1,1]){
     const direito=s<0,ativo=danca||salva||s===lado,arm=ativo?pre:0,at=ativo?bate:0;
     const A=ponto(D,o,0,s*.241,.397,0);
     const escudo=!direito&&defesa;
     const xLeque=oficial?.953:direito?(muro?.591:.212):muro?1.117:.384;
     const yLeque=oficial?.962:direito?(muro?1.206:2.08):muro?1.093:.445;
     const fundo=oficial?.841:distancia(e,this.m.esc,.591-.449*su((q+.014)/.014))-.19-.712*yLeque;
     const X=s*(.519+.062*v+.107*dor+.213*arm-.204*escudo+.171*u*escudo);
     const Y=.943+.119*v*sin(a)*s+.047*w-.19*cai+.139*dor-.163*escudo;
     const Z=.434+.106*v*cos(a)*s+.218*escudo+.083*dor;
     const M=[X+((danca?1.003:salva?.548:.093)*s-X)*at,
       Y+(salva?.669:danca?.322:oficial?.401:.162)*arm+((salva?1.459:1.074)-Y)*at,
       Z-(oficial?.216:.307)*arm+((danca?.162:salva?.628:fundo)-Z)*at+.188*sin(PI*at)];
     const C=[s*(.599+.246*arm-.277*at+(danca?.469:salva?.28:0)*at),.481*(A[1]+M[1])-.207+.199*at,.512*(A[2]+M[2])-.176+.228*at];
     const az=(s*(.449+.417*arm)*(1-escudo))*(1-at)+(danca?s*H:0)*at;
     const incl=(escudo?.101:oficial?.722:direito?muro?.689:.497:1.341)*(1-at)+(danca?H:salva?.36:H)*at+arm*(oficial?-.872:.369);
     punho(D,o,s,A,C,M,az,incl,-s*(escudo?.113:oficial?.586:.368)*(1-at));
     junta(D,o,direito?5:8,direito?13:14,0,.19,0,0,0,0,xLeque,yLeque,.899);
   }
 }
}
function coletor(chave,esc,cores,base='x27_t1'){
 const T=TIPOS[chave];
 Object.assign(T,{rig:Coletor,tema:'demonio',base,m:{...veio.m,esc},faz:()=>pintar(leques(),cores)});
}
coletor('x27_t1',1,{'4dabb5':'45bebb','d89532':'5396a5','b06441':'326481','ffd35e':'8dffc9'},'x26_t3');
coletor('x27_t4',1.052,{'4dabb5':'6aa1da','d89532':'e6a74a','b06441':'874831','ffd35e':'ffd35d'});
coletor('x27_o2',1.094,{'4dabb5':'b55241','d89532':'fe9942','b06441':'ab3439','ffd35e':'ffd27d'});


// O único branco nas Ravinas. As nervuras do paramento e da mitra
// repetem o recorte das sete agulhas da catedral. Prata sempre fosca.
const neve=['f5f1df'],linho=['dfd8c8'],prega=['b4b3bd'],avesso=['8e8c9d'],grafite=['363747'],
  prata=['d6dce2',.29],aresta=['f2efe8',.22],estanho=['828da0',.26],chumbo=['565970',.21],
  galao=['bc8b43',.41],borda=['edc16e',.33],lacre=['70353e'],selo=['b54235',.17,.081];
function rosacea(F,k){
 F.em(0,0,0,0,0,0,k);
 placa(F,galao,0,0,0,los(.119,.149),.029,.11);
 placa(F,grafite,0,0,.018,los(.084,.108),.019,.14);
 placa(F,borda,0,0,.036,los(.054,.071),.024,.31);
 placa(F,lacre,0,0,.049,los(.03,.042),.019);F.sai();
}
function baculo(F){
 F.osso(13).lofa([[-.487,.016],[-.454,.039],[-.418,.042],[-.395,.027],[.101,.027],[.127,.041],[.159,.034],
   [.314,.03],[.933,.029],[1.117,.042],[1.143,.066],[1.231,.059],[1.263,.087],[1.324,.041]],
    9,perfil(estanho,prata,chumbo,grafite,prata,estanho,prata,estanho,prata,aresta,chumbo,prata,estanho));
 // Voluta aberta de báculo e o pequeno peso preso em seu interior.
 F.cor(...prata).curva([[-.003,1.257,0],[-.018,1.352,0],[-.121,1.444,0],[-.177,1.578,0],[-.151,1.716,0],
   [-.073,1.811,0],[.025,1.847,0],[.121,1.804,0],[.146,1.716,0],[.119,1.651,0],[.056,1.643,0],[.027,1.695,0]],
    [.053,.049,.055,.06,.051,.049,.046,.041,.038,.032,.026,.014],7);
 F.cor(...estanho).curva([[.031,1.232,0],[.071,1.326,0],[.163,1.456,0],[.172,1.517,0],[.158,1.613,0]],
   [.031,.051,.032,.024,.002],6);
 F.lofa([[1.289,.027],[1.397,.022],[1.438,.017],[1.593,.008]],7,perfil(chumbo,estanho,prata));
 for(let i=-1;i<=1;i++){
   F.em(i*.058,1.806-.014*Math.abs(i),0,0,0,-i*.41);
   F.lofa([[-.037,.027],[.054,.039],[i?.114:.144,.001]],5,perfil(estanho,aresta));F.sai();
 }
 for(const s of [-1,1]){
   F.em(.007,1.474,s*.019,0,s===1?0:PI);
   placa(F,prata,0,0,0,los(.078,.126),.03);
   placa(F,chumbo,0,0,.023,los(.054,.091),.024);
   placa(F,aresta,0,0,.041,los(.029,.057),.019);
   F.sai();
 }
}
function mitra(F){
 F.osso(2);
 // Véu de cinza compacta. As dobras vão da testa à gola, sem abertura.
 F.lofa([[-.24,.111,.091,0,.107],[-.172,.163,.112,0,.079],[-.061,.181,.189,0,.026],
    [.142,.192,.188],[.187,.131,.137]],10,perfil(estanho,chumbo,grafite,chumbo));
 for(let j=-2;j<3;j++){
    const d=Math.abs(j),l=.277-.027*d;
    F.em(.06*j,-.042,.202-.028*d,-.122,.273*j,.049*j);
    F.lofa([[-l,.037,.018,0,.021],[-.118,.054,.029,0,.014],[.122,.041,.029],[.219,.035,.016]],6,
      {cores:(a,i)=>i===0||i===1?estanho:i===5?chumbo:frio});F.sai();
 }
 F.dois(s=>{
   F.em(.121*s,.119,-.131,.095,.081*s,.024*s);
   F.lofa([[-.564,.05,.02,.027*s,-.047],[-.502,.073,.044,.006*s,-.066],[-.452,.079,.033,.012*s,-.049],[-.167,.069,.076],[.053,.061,.093]],6,
    perfil(galao,borda,prega,linho));F.sai();
 });
 F.lofa([[.08,.204,.198],[.118,.232,.231],[.139,.234,.229],[.191,.221,.202],[.218,.203,.179]],10,
   perfil(galao,borda,lacre,galao));
 for(const s of [-1,1]){
   F.em(0,.174,.109*s,.102*s,0,0);
   const torre=[[0,.501],[.192,.319],[.225,.136],[.209,-.018],[.026,-.084],[-.194,-.037],[-.221,.181],[-.168,.331]];
   placa(F,galao,0,0,0,torre,.096,.116);
   placa(F,neve,0,.012,s*.041,torre.map(([x,y])=>[x*.892,y*.913]),.076,.084);
   placa(F,borda,0,.173,s*.083,[[0,.265],[.033,.111],[.027,-.148],[0,-.224],[-.029,-.136],[-.032,.13]],.018,.23);
   F.sai();
 }
 F.em(0,.243,.209,-.154);rosacea(F,.754);F.sai();
}


// O barrado do manto pesa sobre o quadril. As mangas terminam antes
// das duas luvas, deixando livres os pontos de empunhadura da odachi.
function hierofante(){
 const F=new Forma(2707);
 botas(F,prega,grafite,galao,chumbo,.092);
 F.osso(0).lofa([[-.19,.186,.149],[-.041,.204,.152],[.191,.197,.154],[.352,.258,.188],[.458,.313,.181],
    [.536,.25,.165],[.661,.126,.103]],10,perfil(prega,linho,neve,linho,prega,linho));
 F.osso(1);
 farrapos(F,[[.164,.276,.196],[.026,.322,.243],[-.193,.421,.344],[-.538,.502,.413,0,-.043],[-.679,.527,.478,0,-.057],
   [-.705,.54,.482,0,-.059],[-.764,.554,.511,0,-.081]],
   [...Array(4).fill([linho,neve,prega,linho,neve,linho]),galao,[linho,borda,linho]],
   [.033,0,.019,-.03,.011],1.031,18);
 F.osso(0).em(0,.114,0,.028,0,.021);
 F.lofa([[-.114,.201,.168],[-.087,.229,.188],[.01,.222,.174],[.021,.207,.172]],9,
   perfil(galao,lacre,borda));F.sai();
 F.dois(s=>{
   F.em(s*.104,.367,.119,-.166,.187*s,-s*.038);
   F.lofa([[-.571,.021,.024,s*.052,.061],[-.498,.064,.024,s*.024,.036],[-.446,.077,.022,s*.023,.039],
    [-.387,.075,.026,s*.016,.047],[-.186,.062,.021,0,.036],[.126,.083,.033,0,.044]],6,
    perfil(galao,borda,linho,galao,linho));F.sai();
 });
 F.lofa([[.241,.223,.207],[.319,.367,.259],[.443,.422,.252],[.478,.416,.241],[.589,.279,.194],[.649,.172,.162]],
   11,perfil(prega,neve,galao,linho,neve));
 F.dois(s=>{
   F.em(s*.291,.415,-.022,-.06,0,-s*.222);
   F.lofa([[-.117,.152,.156],[-.089,.17,.174],[-.066,.158,.171],[.035,.164,.149],[.118,.123,.106],[.161,.048,.072]],
      8,perfil(galao,borda,prega,neve,linho));F.sai();
   F.cor(...galao).curva([[.267*s,.52,.121],[.159*s,.436,.229],[.109*s,.387,.246],[0,.351,.253]],.019,6);
 });
 F.em(0,.342,.254,.096);rosacea(F,.88);F.sai();
 F.dois(s=>{
   const j=s<0?3:6;
   F.osso(j).lofa([[-.121,.072],[.058,.125],[.326,.131],[.884,.088],[1.09,.067]],7,
     perfil(prega,neve,linho,avesso));
   F.osso(j+1).lofa([[-.172,.061],[.082,.102],[.364,.108],[.572,.128],[.621,.137],[.682,.144],[.733,.151],
     [.767,.078],[.839,.053],[1,.038]],7,perfil(avesso,linho,neve,borda,galao,linho,avesso,grafite,chumbo));
   F.osso(s<0?13:14).lofa([[-.082,.048],[-.047,.071],[.031,.076],[.066,.059]],7,perfil(chumbo,grafite,chumbo));
   F.em(-s*.041,.014,.049,-.141,.154*s,-s*.426).lofa([[-.047,.017],[.007,.025],[.039,.021]],5,perfil(estanho,grafite)).sai();
 });
 mitra(F);
 baculo(F);
 return F;
}


class Hierofante extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const id=e.g?.id,volta=id==='c2',agacha=id==='bote',disco=id==='lua',sobe=id==='petalas',pula=id==='queda';
   const vertical=id==='c3'||id==='dobras'||pula,lado=volta?1:-1;
   const arco=e.g?.anim?.[0],giro=disco&&e.est==='carrega'?2*PI*arco.v*su(e.t/e.g.carga):0;
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw+giro,k,e,t);
   const pre=u*(1-g),bate=u*g,passa=bate*r;
   const chama=['entra','fase'].includes(e.est)?sin(PI*lim(e.t/(e.est==='entra'?1.7:1.4),0,1)):0;
   const h=.883+.024*w+.063*lim(baixa,-1,1)-(agacha?.192:.089)*pre+.016*v*cos(2*a)-.196*cai;
   const torso=lado*((vertical?-.176:.314)*pre-.184*bate-.151*passa)+.062*lim(vira,-1,1)+.071*v*sin(a);
   passo(D,o,h,a,v,u,bate,.17,pula?.129*pre:0);
   junta(D,o,0,15,0,h,.031*bate,torso,.049+.087*v-.103*chama+.057*lim(inclina,-1,1)-.142*pre+.121*bate+.131*cai-.212*dor,.033*w+.053*gira);
   junta(D,o,1,15,0,h,0,.083*torso,.019+.038*v+.026*bate,0,1,Math.min(1,h/.878),1);
   junta(D,o,2,0,0,.806,.069,-.72*torso,.011+.051*w-.078*v-.147*bate+.349*cai-.15*chama,.054*w-.128*dor+.021*v*sin(a));
   const hM=h+.411+.025*w+.046*v*cos(a)+.098*dor+.193*chama;
   const zM=.661+.073*v+.072*cai+.033*w;
   const mx=vertical?-.074:lado*.229;
   const M=[(-.351+.069*v*sin(a))*(1-u)+mx*pre-.073*lado*passa,
     hM*(1-u)+(vertical?1.671:sobe?1.332:disco?1.074:agacha?.914:1.328)*pre+
       (sobe?1.836:.948)*bate+(sobe?-.362:.117)*passa,
     zM*(1-u)+(vertical?.867:.786)*pre+.921*bate+.034*passa];
   const grau=PI/180;
   const varre=vertical?.129:sobe?.102:Math.abs(Math.cos((arco?.p||0)*grau))*.714+.483;
   const direcao=-.948*(1-u)+lado*((volta?.196:varre)*pre-(volta?.751:.119)*passa);
   const sobeArma=(.352+.117*v+.064*w)*(1-u)+(vertical?.042:sobe?.211:disco?1.442:agacha?1.308:.737)*pre;
   const inclinaArma=sobeArma+(sobe?.213:vertical?1.964:agacha?1.812:1.873)*bate-(vertical?.218:.162)*passa;
   junta(D,o,13,15,...M,direcao,inclinaArma);
   junta(D,o,13,13,0,0,0,.859*(1-u)-H*(!sobe?1:0)*u);
   junta(D,o,14,13,0,POSE.GUARDA.odachi.lo,0);
   for(const s of [-1,1]){
     const A=ponto(D,o,0,s*.342,.418,.043),j=s<0?3:6;
     const P=s<0?M:ponto(D,o,14,0,0,0);
     const C=[s*(.511+.06*u+.027*v)+.093*P[0],
        .508*(A[1]+P[1])-.135+.04*u+.092*pre-.082*s,
        .451+.046*v+.063*cai+.079*pre+.129*bate];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,P);
   }
 }
}
modelo('x27_chefe',Hierofante,1.86,1.553,.181,hierofante);
})(window.BT);
