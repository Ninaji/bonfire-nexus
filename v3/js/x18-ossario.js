// X18 · Luz e sal. Ecos do brejo sob a Borda de Pedra.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B,{sin,cos,PI}=Math,H=PI*.5,sat=t=>suave(lim(t,0,1));

// Pintura sobre o pigmento do molde. Cada triângulo conserva o sombreado original.
function pintar(F,tabela){
 const lista=Object.entries(tabela).map(([de,tinta])=>[B.rgb(de),tinta]),{c,a,p}=F;
 for(let i=0,j=0;i<c.length;i+=9,j+=12){
   if(a[j+3])continue;
   for(const [cor,para] of lista){
     const s=c[i]/cor[0];
     if(s<.65||s>1.14||Math.abs(c[i+1]-s*cor[1])>1e-10||Math.abs(c[i+2]-s*cor[2])>1e-10)continue;
     const tinta=typeof para==='function'?para(a[j],(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3):para;
     if(tinta){
       const [r,g,b]=B.rgb(tinta);
       for(let l=i;l<i+9;l+=3){c[l]=s*r;c[l+1]=s*g;c[l+2]=s*b}
     }
     break;
   }
 }
 return F;
}
// A rede sai no tecido. Os cortes do cano e da sola retêm lama de turfa.
const sal='ffecb3',cera='ffad43',lodo='865038',trilho='554253',azul='62ded6';
for(const [k,pano,forro] of [['t0','a3c331','395d2d'],['t2','3da356','184237'],['t5','ebad1d','436132'],['o1','833a75','2b2346']]){
 const id='x18_'+k,of=k==='o1',base=of?'x04_o2':'x09_'+k;
 // O impulso do podão e o corte baixo seguem a mesma marca dos bandidos de Tarnubek.
 const pose=of?TIPOS.x12_o1.rig:TIPOS['x17_'+k].rig;
 B.variante(id,{base,pose:class Brejo extends pose{
   constructor(n,t,corpo){super(n,t,corpo);this.T=TIPOS[t]}
 },paleta:{pano,forro,acento:of?azul:'93c94c',armadura:'2f5443',couro:'805026',manga:'11685b'}});
 const T=TIPOS[id],faz=T.faz;
 const barra=(j,x,y,z)=>j===9||j===12?of&&j===9&&z>.057?(Math.abs(x)<.057?azul:cera):lodo:j===8||j===11?trilho:null;
 const trama=(j,x,y,z)=>j===3||j===5||j===1&&y>.315?Math.cos((x+y)*39)*Math.cos((y-x)*39)>.34?cera:null:null;
 T.faz=()=>pintar(faz.call(T),{
  [pano]:(j,x,y,z)=>!of&&j===2?'b7dd4c':trama(j,x,y,z),[forro]:j=>!of&&j===1?'a9cb4f':null,'11685b':(j,x,y,z)=>j===3||j===5?(y<-.103?lodo:trama(j,x,y,z)):null,
  '8cd844':sal,'25835a':'15706e','e2ff86':azul,'da3043':'70e9ce','ab5938':'ce8053',
  '332338':barra,'422532':barra,'211a2b':barra,'191427':barra,
  'a72934':j=>j===2?azul:null,'641530':forro,'35425b':'28304e','174f53':'134749','c6b551':sal,'20645a':'327d84','758539':cera,'91ab45':azul,
  'a1cacc':(j,x,y)=>j===13||j===14?(y<.31?sal:'499fa8'):null
 });
}


const R=new Float64Array(9);
function junta(D,o,id,mae,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){
 POSE.rot(R,ry,rx,rz);
 for(let j=0;j<12;j+=4){
   const b=o+mae*12+j,i=o+id*12+j,A=D[b],B=D[b+1],C=D[b+2];
   D[i]=sx*(A*R[0]+B*R[3]+C*R[6]);D[i+1]=sy*(A*R[1]+B*R[4]+C*R[7]);
   D[i+2]=sz*(A*R[2]+B*R[5]+C*R[8]);D[i+3]=D[b+3]+x*A+y*B+z*C;
 }
}
function entre(D,o,id,a,b){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 junta(D,o,id,15,...a,Math.atan2(x,z),Math.atan2(Math.hypot(x,z),y),0,1,Math.hypot(x,y,z),1);
}
// A mancha assume o contorno de uma lanterna do Sobrebrejo. Entre as
// nervuras dá para ver o pavio e, através dele, o brejo do outro lado.
const tons=(...t)=>({cores:i=>t[i]}),abismo=['151129',.23],noite=['27213d',.31],
 roxo=['4b3870',.29],ferro=['474360',.41],latão=['bc693b',.5],ouro=['ffb545',.55,.11],
 lume=['89ffee',.1,.69],claro=['e4ffd7',.12,1.08],orla=['65bbcf',.1,.16];
const Anima=TIPOS.x16_t0.rig;
function lampada(cor,metal,acento){
 const F=new Forma(1811),borda=[metal,.42,.12],pulso=[cor,.1,.67],vidro=[acento,.27,.16];
 F.osso(2);
 F.lofa([[-.342,.096],[-.313,.229],[-.282,.297],[-.243,.305],[-.213,.246],[-.201,.073]],8,
   tons(noite,ferro,borda,abismo,vidro));
 F.lofa([[.217,.182],[.236,.327],[.264,.358],[.316,.309],[.397,.151],[.439,.088],[.468,.082],[.497,.047]],8,
   tons(noite,borda,noite,vidro,roxo,borda,ferro));
 F.cor(...ferro).curva(Array.from({length:13},(_,i)=>[.109*sin((i-6)*.474),.563+.111*cos((i-6)*.474),0]),.022,5,{t0:0,t1:0});
 for(const d of [-1,1])for(const s of [-1,1]){
   const arco=[[-.248,.149,.178],[-.132,.233,.204],[.118,.249,.206],[.217,.193,.184],[.257,.123,.182]];
   F.curva(arco.map(([y,x,z])=>[d*x,y,s*z]),[.05,.044,.044,.047,.055],6,tons(borda,noite,ferro,borda));
   F.em(d*.238,-.011,s*.205,0,d*.58,0,s>0?1:.79);
   F.cor(...borda).chapa([[0,-.121],[-.056,0],[0,.138],[.056,0]],.057,.32);
   F.em(0,0,.034).cor(...pulso).chapa([[0,-.071],[-.025,0],[0,.059],[.025,0]],.018).sai().sai();
 }
 F.osso(0).lofa([[-.211,.024],[-.142,.104],[-.064,.145],[.081,.122],[.181,.052,.046,-.026,0],[.239,.009,.009,.023,0]],8,tons(vidro,pulso,abismo,pulso,vidro));
 for(const s of [-1,1])F.em(.063*s,.009,.124,0,s*.47,s*.49).cor(...claro).chapa([[-.046,0],[0,-.031],[.046,0],[0,.027]],.018).sai();
 for(let i=0;i<5;i++){
   const d=i-2,k=d%2?.89:1;
   F.osso(3+i).em(0,0,0,0,0,0,k).curva([[0,.022,0],[.031*d,-.117,.017],[.03*d,-.226,-.044],[.054*d,-.389,-.124],[.067*d,-.496,-.183],[.068*d,-.56,-.114],[.08*d,-.62,-.06]],
      [.034,.048,.043,.041,.034,.024,.004],6,tons(abismo,roxo,noite,vidro,noite,pulso)).sai();
 }
 for(const d of [-1,1]){
   F.osso(d<0?13:14);
   F.lofa([[-.032,.027],[.097,.046],[.125,.086],[.161,.082],[.195,.076],[.25,.003]],6,tons(roxo,borda,noite,vidro,pulso));
   F.osso(d<0?8:9);
   F.curva([[0,0,0],[.075*d,.18,0],[.071*d,.51,-.04],[.042*d,.79,-.048],[0,1,0]],[.052,.059,.043,.04,.033],6,tons(noite,roxo,vidro,noite));
   F.curva([[0,0,0],[-.024*d,.24,-.06],[-.015*d,.48,-.087],[.014*d,.74,-.091],[0,1,0]],[.027,.032,.02,.018,.016],5,tons(vidro,abismo,noite,borda));
 }
 return F;
}
class Pavio extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,q,v,w,dor,vira,cai}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const muro=this.tipo==='x18_t4',tiro=this.tipo==='x18_t3',at=tiro?u:u*(.741*sat((q+.113)/.113)+.259*sat((q+.008)/.008))*(1-sat((q-.062)/.226));
   const amarra=1/this.m.esc,h=1.255+.072*w-(tiro?.208:.12)*u+.096*at+.1*dor-.11*cai;
   const f=.21*at-.093*u+.029*w;
   junta(D,o,2,15,0,h,f,.18*vira,.246*v+.077*w-.18*u+.35*at-.252*dor,.134*sin(2.4*t+this.sem));
   junta(D,o,0,2,0,0,0,0,0,.057*w,1+.21*u,1,1+.16*u);
   for(let i=0;i<5;i++){
     const d=i-2;
     junta(D,o,3+i,2,.089*d,-.275,-.038*Math.abs(d),.033*d,.14+.84*v+.17*sin(4*t+i),.122*d+.073*cos(3.1*t+i*.5));
   }
   for(const d of [-1,1]){
     const j=d<0?13:14,batida=tiro?d>0:!muro?d<0:true;
     const a=batida?at:0,limite=tiro?.7*amarra-.25:muro?1.269:2.139;
     const largura=d*(muro?.373:.566+.103*u+.039*w);
     const B=[largura*(1-a)+d*(tiro?0:muro?.18:.073)*a,h-.147+.067*w+(muro?d*.243:0),f+(muro?.635:.326-.196*u)];
     B[1]+=a*((tiro?1.35*amarra:muro?1.09+d*.155:1.18)-B[1]);
     B[2]+=a*(limite-B[2])+(tiro?.238*sin(a*PI):0);
     const i=o+12*2;
     const u0=.151*d;
     const A=[0,4,8].map(j=>(D[i+j]*u0-D[i+j+1]*.246+D[i+j+2]*.172+D[i+j+3]-D[o+183+j])/(k*this.m.esc||1));
     // Os pontos do suporte precisam estar no sistema da raiz, inclusive de perfil.
     const X=A[0],Z=A[2];
     A[0]=X*cos(yaw)-Z*sin(yaw); A[2]=X*sin(yaw)+Z*cos(yaw);
     entre(D,o,d<0?8:9,A,B);
     junta(D,o,j,15,...B,d*(muro?-.064:.383)*(1-a),H+(muro?-.673*d:.318)*(1-a),0);
   }
 }
}
for(const [k,tamanho,...tintas] of [['t1',1,'5de3ee','d19649','3e859f'],['t3',.934,'cc9dff','c987c7','7748a0'],['t4',1.151,'ffcb4c','e78029','77504b']]){
 const id='x18_'+k,T=TIPOS[id];
 Object.assign(T,{tema:'gotico',rig:Pavio,m:{...T.m,esc:tamanho,cab:2.198,sobe:.068},faz:()=>lampada(...tintas)});
 if(k!=='t1')T.base='x18_t1';
}



// Colônia da estufa. As lamelas se distendem com a inalação. A copa,
// os dois brotos de cima e cada raiz acompanham a inclinação do talo.
const raiz=['39223a'],fibra=['7d393e'],turfa=['9b5340'],caule=['ebb97b'],linho=['ffe396'],
 cobre=['c1483f'],coral=['e66036'],sol=['ffb142',0,.19],visco=['bfd156',0,.29],poro=['ffff99',0,.94];
function broto(F,raio,altura){
 F.em(0,0,0,0,0,0,[raio,altura,raio]);
 F.lofa([[-.18,.32],[.34,.23],[.46,.384],[.506,.828],[.6,1],[.84,.687],[1,.256]],8,tons(caule,linho,visco,sol,cobre,coral));
 F.sai();
}
function fungo(){
 const F=new Forma(1826);
 F.osso(1);
 F.lofa([[-.54,.213,.224],[-.414,.36,.386],[-.217,.391,.323],[.073,.29,.266],[.276,.303,.305],[.39,.435,.341]],10,
   {cores:(j,i)=>[raiz,i%4?fibra:turfa,i%3?turfa:caule,caule,linho][j]});
 for(const d of [-1,1]){
   F.em(d*.128,.143,.256,0,.412*d,d*.34);
   F.cor(...raiz).bola(.117,.089,.063,7,4);
   F.em(0,0,.041).cor(...poro).bola(.073,.069,.035,6,4).sai();
   F.em(0,-.006,.075).cor(...abismo).bola(.019,.047,.009,5,3).sai();
   F.em(0,.064,.036).cor(...fibra).caixa(.222,.062,.08,.009).sai().sai();
   for(let i=0;i<3;i++){
     F.em(d*(.265+i*.059),-.207+i*.079,-.121-i*.064,-.57,d*.6,-d*.94);
     broto(F,.217-i*.034,.331+i*.014);F.sai();
   }
 }
 F.osso(0).em(0,0,0,H);
 F.lofa([[-.073,.096],[.033,.138],[.079,.116],[.096,.081],[.02,.061]],9,tons(turfa,linho,sol,raiz)).sai();
 F.osso(2);
 // Chapéu de borda ondulada, com pregas radiais e pequenas verrugas de cor.
 const n=24,forma=(a,h,r)=>[r*sin(a)*(1+.059*cos(3*a)),h+r*(.04*sin(3*a)+.026*cos(6*a)),.822*r*cos(a)];
 const anel=(h,r)=>Array.from({length:n},(_,i)=>forma(i*2*PI/n,h,r));
 F.pele([[.015,.246],[.073,.56],[.067,.837],[.009,.953],[.064,1.042],[.14,1.006],[.265,.735],[.352,.392],[.304,.163],[.267,.066]].map(([h,r])=>anel(h,r)),
  {cores:(j,i)=>[caule,i%2?linho:visco,i%2?sol:visco,linho,sol,i%3?coral:cobre,cobre,coral,turfa][j]});
 for(let i=0;i<12;i++){
   const a=i*PI/6;
   F.curva([forma(a,.015,.28),forma(a,.024,.63),forma(a,-.004,.927)],[.014,.034,.017],5,tons(caule,linho));
   const p=forma(a+.104,.254,.711),r=i%3?.067:.106;
   F.em(...p,.337*cos(a),0,-.321*sin(a)).cor(i%3?'ffce63':'edd585').lofa([[-.063,r],[.017,r*1.09],[.041,r*.66]],6).sai();
 }
 F.em(-.275,.301,-.1,.017,0,.21);broto(F,.135,.244);F.sai();
 F.em(-.493,.277,-.13,-.22,0,.49);broto(F,.101,.196);F.sai();
 for(const d of [-1,1]){
   F.osso(d<0?3:4);
   F.curva([[0,0,0],[.064*d,.255,.019],[.114*d,.557,-.037],[.057*d,.784,-.051],[0,1,0]],
     [.13,.134,.112,.102,.073],7,tons(turfa,caule,linho,turfa));
   F.osso(d<0?13:14);
   F.lofa([[-.137,.082],[-.096,.168],[.026,.198],[.099,.164],[.127,.064]],8,tons(fibra,turfa,caule,visco));
   for(let i=-1;i<=1;i++){
     F.em(i*.109,.057,.044,-.124,0,-i*.421);
     broto(F,.086,.216-Math.abs(i)*.036);F.sai();
   }
   F.osso(d<0?10:11);
   F.lofa([[.028,.163,.174],[.11,.192,.195],[.247,.157,.15],[.339,.139,.143],[.523,.129,.104]],7,tons(raiz,fibra,turfa,caule));
   for(let i=-1;i<=1;i++)F.curva([[.046*i,.136,.046],[.121*i,.088,.143],[.147*i,.037,.25-.064*Math.abs(i)],[.183*i,.039,.321-.064*Math.abs(i)]],
    [.05,.072,.041,.013],6,tons(turfa,fibra,visco));
 }
 return F;
}
class Colonia extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {q,u,v,a,w,cai,dor,vira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,exala=id==='arroto';
   const solta=u*sat((q+.128)/.129)*(1-sat((q-.032)/.264)),inspira=u*(1-sat((q+.126)/.132));
   const lado=id==='tapa'?1:id==='tapa2'?-1:0,arco=lado*(inspira-solta);
   const h=.849+.024*w-.064*v*Math.abs(sin(a))-.143*inspira-.18*cai+.074*dor;
   const f=.157*solta+.047*v;
   const sopra=exala?solta:0;
   junta(D,o,1,15,0,h,f,.21*vira+.446*arco,.111*v-.12*dor+.116*solta-.139*inspira+.33*cai,.056*v*sin(a)-.116*arco);
   junta(D,o,0,1,0,-.056,.297+.066*sopra,0,-.045,.12*w,1+.401*sopra,.665+.74*inspira+.662*sopra,1);
   const r=1+.165*inspira-.087*solta;
   junta(D,o,2,1,0,.318+.061*inspira,-.026,0,-.135+.036*w+.149*cai,.061*sin(3.14*t),r,1+.755*inspira-.317*solta,r);
   for(const d of [-1,1]){
     const perna=d<0?10:11;
     junta(D,o,perna,15,.193*d,-.00276+.163*v*Math.max(0,d*sin(a)),.22*v*d*cos(a),d*.18,0,0);
     const golpe=d===-lado?solta:0;
     const A=[d*.239,h-.145,f+.082],M=[d*(.552+.211*inspira+.136*sopra)+(golpe?.281:.047)*arco,h-.288+.23*golpe+.094*w+.096*d*v*cos(a),f+.423+d*.133*v*cos(a)+.361*sopra+1.273*golpe];
     entre(D,o,d<0?3:4,A,M);
     junta(D,o,d<0?13:14,15,...M,d*.234,H-.25-.315*inspira+.26*golpe,.351*arco);
   }
 }
}
Object.assign(TIPOS.x18_o2,{rig:Colonia,tema:'gotico',faz:fungo,m:{...TIPOS.x18_o2.m,cab:3.24,esc:1.274,sobe:-.149}});



// O antigo escriba desenha a runa invertida com uma pena de obsidiana.
// Entre o manto e as duas dobras laterais já se vê a asa vazada do selo.
const umbra=['110f22',.07],veludo=['30244d',.15],ameixa=['6f3974',.27],franja=['cf669c',.27,.19],
  salvia=['5cb5ad',.23,.21],gelo=['99ffed',0,1.14],cobreVelho=['d4935f',.38];
function pedra(F,x,y,z,r,c){
 F.em(x,y,z,0,0,0,r).cor(...c).chapa([[0,1],[.645,0],[0,-1],[-.645,0]],.18,.237).sai();
}
function eco(){
 const F=new Forma(1833);
 F.osso(1).lofa([[-.781,.012,.009,.072,-.167],[-.493,.125,.117,-.039,-.067],[-.172,.163,.17],[.137,.223,.194],[.265,.274,.226]],
  8,tons(franja,veludo,abismo,umbra));
 F.lofa([[-.198,.201,.191],[-.117,.235,.212],[-.086,.22,.22],[.067,.31,.221],[.184,.435,.284],[.236,.314,.28]],9,tons(ameixa,cobreVelho,veludo,ameixa,veludo));
 for(const d of [-1,1]){
   F.curva([[.311*d,.194,.072],[.204*d,.153,.221],[.066*d,.064,.249],[0,.005,.247]],.03,5,tons(cobreVelho,franja,cobreVelho));
 }
 pedra(F,0,.013,.261,.122,cobreVelho);pedra(F,0,.013,.289,.078,umbra);pedra(F,0,.013,.305,.05,gelo);
 F.osso(2);
 F.lofa([[-.24,.152,.139,0,-.082],[-.169,.291,.216,0,-.041],[.078,.319,.273,0,-.065],[.259,.245,.241,0,-.114],[.433,.139,.113,0,-.178],[.515,.08,.068,.058,-.271],[.462,.014,.019,.176,-.374]],
   8,tons(umbra,noite,veludo,ameixa,roxo,franja));
 F.em(0,.041,.14,H).lofa([[-.132,.319,.295],[.054,.342,.321],[.115,.311,.317],[.139,.278,.271],[.092,.236,.238],[.051,.104,.074]],9,tons(veludo,roxo,cobreVelho,ameixa,umbra)).sai();
 F.em(0,.04,.235).cor(...umbra).bola(.259,.246,.035,9,5).sai();
 for(const d of [-1,1]){
   F.em(d*.097,.027,.269,0,.063*d,d*.474).cor(...gelo).chapa([[-.076,.014],[0,.048],[.083,.029],[.035,-.039],[-.029,-.041]],.013,.12).sai();
   F.curva([[.255*d,-.046,.157],[.334*d,.037,.111],[.342*d,.205,.047],[.481*d,.307,-.072]],[.118,.099,.061,.006],6,tons(ameixa,franja,veludo));
 }
 pedra(F,0,.298,.263,.092,cobreVelho);pedra(F,0,.294,.289,.049,lume);
 for(const d of [-1,1]){
   F.osso(d<0?3:4);
   const m=(pts,c,esp=.065)=>F.cor(...c).chapa(pts.map(([x,y])=>[x*d,y]),esp,.189);
   m([[-.094,.012],[.096,.102],[.167,-.127],[.31,-.64],[.216,-.94],[.052,-.627]],veludo);
   m([[.122,.005],[.488,.21],[.81,.407],[.706,.137],[.344,-.117],[.192,-.148]],ameixa);
   m([[.809,.383],[.722,-.024],[.619,-.664],[.477,-.312],[.635,.097]],roxo,.089);
   m([[.478,-.293],[.636,-.612],[.417,-.54],[.198,-.612],[.232,-.43]],ameixa,.07);
   m([[.32,-.45],[.477,-.636],[.351,-1.101],[.274,-.858]],veludo,.088);
   const elo=(P,r,...T)=>F.curva(P.map(([x,y,z])=>[x*d,y,z]),r,5,tons(...T));
   elo([[0,.015,.019],[.505,.194,.036],[.792,.389,.019],[.685,.412,.005],[.624,.623,0]],
       [.058,.076,.042,.035,.002],cobreVelho,franja,cobreVelho,gelo);
   elo([[.697,.094,.061],[.526,-.303,.044],[.32,-.46,.026],[.122,-.812,.024]],
     [.029,.031,.022,.006],salvia,gelo,franja);
   F.osso(d<0?5:6);
   F.lofa([[0,.106],[.315,.156],[.588,.109],[.657,.121],[.894,.149],[.951,.159],[1,.137]],7,
    tons(veludo,ameixa,cobreVelho,noite,franja,cobreVelho));
   F.osso(d<0?13:14);
   F.lofa([[-.046,.102],[.071,.094],[.145,.125],[.207,.064]],7,tons(umbra,veludo,cobreVelho));
   F.lofa([[.176,.06,.074],[.313,.116,.043],[.41,.097,.041],[.598,.041,.021],[.721,.003,.002]],6,tons(ameixa,franja,lume,gelo));
   for(const v of [-1,1])F.curva([[.052*v,.072,0],[.142*v,.187,0],[.164*v,.256,0],[.083*v,.437,0]],[.065,.054,.035,.004],5,tons(noite,cobreVelho,franja));
 }
 return F;
}
class Escriba extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {q,u,w,v,vira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const g=e.g?.id,cruz=g==='cruz',lado=g==='um'||g==='saque'?1:g==='dois'?-1:0;
   const solta=u*sat((q+.111)/.12)*(1-sat((q-.053)/.163)),risca=u*(1-sat((q+.059)/.061));
   const giro=lado*(risca-solta),h=1.183+.07*w-.09*u-.174*cai+.055*dor;
   const f=.189*solta+.073*v;
   junta(D,o,1,15,0,h,f,.158*vira+.25*giro,.126*v-.117*dor+.077*solta+.102*cai,.053*w);
   junta(D,o,2,1,0,.453,0,-.166*giro,.06*risca-.214*dor,.083*w+.205*risca);
   for(const d of [-1,1]){
     const at=d===-lado||!lado?solta:0;
     const alto=cruz?-.073+.324*risca:-.293+.231*risca;
     junta(D,o,d<0?3:4,1,d*.202,.118,-.165,d*(.434+.153*w+.451*v-.277*u),.375+.221*v+.18*u,d*(.214+.072*w+.137*solta));
     const A=[d*.272,h+.099,.186+f];
     const B=[d*(.421+.222*risca+.291*solta),h+alto+.079*w+.315*at,f+.492+.85*at+.115*risca+(cruz?.153*d*risca:0)];
     entre(D,o,d<0?5:6,A,B);
     const angulo=cruz?d*(-.378-.412*solta):-.381*giro+d*.125;
     junta(D,o,d<0?13:14,15,...B,angulo,H-.132-.39*risca,cruz?d*(risca*1.119-.4*solta):d*.117);
   }
 }
}
Object.assign(TIPOS.x18_o3,{rig:Escriba,tema:'gotico',faz:eco,m:{...TIPOS.x18_o3.m,cab:1.748,esc:1.11,sobe:.012}});




// Dragão-Ossário do Eco. A sombra dos três selos toma a mesma forma
// recortada na porta do Ossário. Não há outro corpo atrás dela.
const pedraFria=['283057',.27],tinta=['1a1735',.19],obsidiana=['322450',.28],
  reflexo=['56639e',.23,.14],penumbra=['443376',.21,.08],turquesa=['309eaa',.32,.22],
  salLuz=['5ce9cd',.26,.44],nucleo=['bbffe9',.08,1.48],prego=['cb8a5d',.58,.09],
  manto=['22183f',.12],boca=['391645',.16],cerne=['a163ba',.2,.25];
// Garra e peito repetem os orifícios octogonais e os sulcos da porta.
// O bronze aparece só no corte da borda.
function sigilo(F,x,y,z,r){
 F.em(x,y,z,H,0,0,r);
 F.lofa([[-.42,.563],[-.109,1.028],[.115,1],[.183,.838],[.19,.69],[.044,.616],[.079,.457]],10,tons(tinta,penumbra,prego,salLuz,turquesa,umbra));
 F.sai();
 pedra(F,x,y,z+.13*r,r*.427,nucleo);
}
function faceDragao(F){
 F.osso(2);
 F.lofa([[-.226,.249,.22],[-.131,.386,.365],[.014,.472,.421],[.182,.403,.408],[.317,.299,.328],[.383,.134,.206]],9,
   {e:2.69,...tons(umbra,obsidiana,tinta,pedraFria,penumbra)});
 // O focinho é longo em perfil e chato visto de cima. A mandíbula gira
 // numa junta própria, deixando a goela acesa durante a descida.
 F.lofa([[-.135,.266,.294,0,.511],[-.087,.31,.327,0,.509],[.012,.301,.335,0,.501],[.093,.243,.313,0,.478],[.217,.15,.177,0,.334]],8,
   {e:3.38,...tons(umbra,pedraFria,obsidiana,penumbra)});
 F.curva([[0,.07,.775],[0,.106,.612],[0,.219,.391],[0,.319,.195],[0,.405,-.076],[0,.571,-.48]],
    [.043,.081,.089,.119,.121,.004],6,tons(reflexo,pedraFria,turquesa,penumbra,reflexo));
 F.em(0,-.143,.574).cor(...boca).lofa([[-.009,.245,.244],[.014,.281,.235]],8).sai();
 for(const d of [-1,1]){
   // Três cumeadas no chifre. A borda clara resiste à luz fria da arena.
   const trilha=[[.238*d,.184,-.091],[.341*d,.294,-.131],[.432*d,.46,-.205],[.494*d,.541,-.271],[.589*d,.679,-.383],[.686*d,.921,-.563]];
   F.curva(trilha,[.166,.168,.136,.111,.094,.004],8,tons(umbra,obsidiana,turquesa,roxo,reflexo));
   F.curva([[.244*d,.177,.153],[.398*d,.354,.012],[.459*d,.474,-.072],[.513*d,.59,-.198],[.593*d,.703,-.317]],
    [.047,.057,.038,.025,.003],5,tons(umbra,salvia,salLuz,turquesa));
   // Dos olhos às têmporas os vincos prolongam a inclinação da silhueta da porta.
   F.em(.236*d,.121,.37,0,d*.54,.374*d);
   F.cor(...umbra).chapa([[-.197*d,.059],[.226*d,.094],[.121*d,-.089],[-.132*d,-.083]],.059,.154);
   F.em(0,-.003,.047).cor(...nucleo).chapa([[-.149*d,.041],[.163*d,.067],[.092*d,-.053],[-.097*d,-.052]],.023,.127).sai();
   F.sai();
   F.curva([[.059*d,.184,.449],[.258*d,.246,.397],[.441*d,.297,.253],[.588*d,.367,.037],[.753*d,.53,-.29]],
      [.048,.073,.095,.074,.004],6,tons(tinta,obsidiana,penumbra,reflexo));
   F.curva([[.274*d,-.136,.232],[.428*d,-.05,.14],[.565*d,.035,.032],[.784*d,.141,-.256]],
       [.103,.151,.097,.005],6,tons(tinta,penumbra,reflexo));
   F.curva([[.262*d,-.123,.127],[.408*d,-.151,.048],[.621*d,-.146,-.245]],[.104,.089,.005],5,tons(umbra,penumbra));
   F.em(d*.149,.079,.727,.429,d*.29,-d*.301);
   F.cor(...tinta).lofa([[-.069,.108,.099],[.016,.084,.107],[.054,.064,.086]],7);
   F.cor(...umbra).lofa([[.053,.059,.073],[.062,.047,.062]],7).sai();
   for(let i=0;i<3;i++){
     const z=.733-i*.133;
     F.em(d*(.202+i*.032),-.128,z,.129,d*.13,d*.116);
     F.lofa([[i===0?-.111:-.073,.004],[.019,.046]],5,tons(i?turquesa:salLuz)).sai();
   }
 }
 F.osso(16);
 F.lofa([[-.185,.145,.218,0,.224],[-.129,.226,.302,0,.269],[-.046,.26,.335,0,.281],[.003,.24,.307,0,.281]],8,
    {e:3.04,...tons(penumbra,tinta,boca)});
 F.em(0,.007,.333).cor(...cerne).lofa([[-.008,.143,.184],[.006,.163,.177]],7).sai();
 F.curva([[0,-.078,.509],[0,-.165,.416],[0,-.276,.213],[0,-.333,.077]],[.093,.109,.064,.005],6,tons(turquesa,obsidiana,reflexo));
}
function janela(F,d){
 // Cinco dedos de asa desenham quatro vãos irregulares. Os dois panos
 // ficam separados pela espessura real da borda, mesmo com a asa de perfil.
 const dedos=[[-.866,-1.484,-.3],[-.244,-1.695,-.424],[.367,-1.436,-.557],[.926,-1.653,-.428],[1.43,-1.393,-.283]];
 const p=(i,f,a=0,r=0)=>{const [x,y,z]=dedos[i];return [x*f*d,y*f+a,z*f-.161*sin(f*PI)+r]};
 for(let i=0;i<5;i++){
   F.curva([p(i,0),p(i,.293),p(i,.634),p(i,.927),p(i,1)], [.112,.071,.052,.036,.004],5,
     tons(i%2?obsidiana:roxo,penumbra,i%2?reflexo:turquesa,salLuz));
 }
 for(let i=0;i<4;i++){
   const ponto=(f,v,dobra=0)=>{
     const a=p(i,f),b=p(i+1,f);
     return a.map((k,j)=>k+(b[j]-k)*v+(j===1?dobra:j===2?-.071*sin(v*PI):0));
   };
   const faixa=[[.067,0],[.29,0],[.46,.016],[.62,.059],[.933,.241]];
   const lin=faixa.map(([f,s],j)=>{
     const u=[.002,.008,.268,.362,.413][j];
     return [ponto(f,0),ponto(f,.499-u,s),ponto(f,.5+u,s),ponto(f,1)];
   });
   // A fenda abre de modo contínuo a partir do primeiro terço da dobra.
   const troca=a=>[a[0],a[1],a[2]-.026];
   const pano=(a,b,c,m)=>{
     const volta=(b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]);
     if(volta)[b,c]=[c,b];
     F.cor(...m).tri(a,b,c);F.cor(...manto).tri(troca(c),troca(b),troca(a));
   };
   for(let j=0;j<4;j++)for(const r of [0,1,2]){
     if(r===1&&j>0)continue;
     const a=lin[j],b=lin[j+1],m=j>2?penumbra:j===2?obsidiana:i%2?manto:tinta;
     pano(a[r],a[r+1],b[r],m);pano(a[r+1],b[r+1],b[r],j<2?obsidiana:penumbra);
   }
   for(const n of [1,2]){
     F.curva([lin[1][n],lin[2][n],lin[3][n],lin[4][n]],[.041,.034,.022,.005],5,tons(reflexo,turquesa,salLuz));
   }
 }
 // Vela externa dobrada e esporão superior.
 const rebordo=[[0,0,0],[.422*d,.191,-.003],[.966*d,.249,-.056],[1.657*d,.086,-.229],[2.061*d,-.113,-.39]];
 F.curva(rebordo,[.156,.14,.112,.079,.004],7,tons(pedraFria,obsidiana,reflexo,orla));
 const L=[rebordo[0],rebordo[1],rebordo[2],rebordo[3],rebordo[4],[1.703*d,-.421,-.284],[1.456*d,-.851,-.309],p(4,.919),p(4,.646),p(4,.27)];
 const M=[1.187*d,-.308,-.212];
 for(let i=0;i<L.length;i++){
    const a=L[i],b=L[(i+1)%L.length],r=d<0?[M,a,b]:[M,b,a];
    F.cor(...(i%2?obsidiana:penumbra)).tri(...r);
    F.cor(...manto).tri(...r.reverse().map(([x,y,z])=>[x,y,z-.025]));
 }
 F.curva([L[4],L[5],L[6],L[7]],[.004,.067,.042,.026],6,tons(turquesa,penumbra,reflexo));
 F.curva([[0,-.105,0],[-.087*d,.179,-.015],[-.206*d,.46,-.105],[-.212*d,.686,-.247]],
    [.19,.151,.073,.005],7,tons(umbra,penumbra,salLuz));
 F.em(0,0,.185,H).cor(...pedraFria).lofa([[-.091,.182],[.068,.149]],8).sai();
 sigilo(F,0,0,.259,.217);
}

function dragao(){
 const F=new Forma(1863);
 F.osso(0);
 F.lofa([[-.78,.129,.148,0,-.433],[-.508,.335,.325,0,-.256],[-.209,.481,.423,0,-.071],[.147,.596,.482],[.363,.516,.369],[.49,.258,.179]],
   10,tons(umbra,tinta,obsidiana,pedraFria,roxo));
 for(let i=0;i<4;i++){
   const y=-.174*i,z=.395-.139*i;
   F.em(0,y,z,.425);
   F.lofa([[-.252,.083,.062],[-.106,.197,.068],[-.068,.256,.112],[.067,.297,.129]],6,tons(i%2?salvia:turquesa,penumbra,tinta)).sai();
 }
 F.em(0,-.29,.397,H).cor(...obsidiana).lofa([[-.221,.169],[.083,.171]],9).sai();
 sigilo(F,0,-.306,.487,.231);
 F.osso(1);
 F.curva([[0,0,-.117],[0,.234,.073],[0,.453,.191],[0,.561,.412],[0,.633,.553]],
   [.33,.336,.268,.247,.255],9,tons(tinta,obsidiana,pedraFria,penumbra));
 for(let i=0;i<4;i++){
   const h=.133*i,z=i*.093-.265;
   F.curva([[0,h,z],[0,h+.168,z-.139],[0,h+.281,z-.39]],[.104,.098,.004],6,tons(veludo,reflexo));
 }
 faceDragao(F);
 for(const d of [-1,1]){
   F.osso(d<0?3:4);
   const osso=[[0,0,0],[.45*d,.218,-.07],[.787*d,.507,-.241],[1.161*d,1.058,-.212],[1.439*d,1.318,-.17]];
   F.curva(osso,[.226,.189,.146,.122,.143],7,tons(noite,roxo,pedraFria,obsidiana));
   F.curva(osso.map(([x,y,z],i)=>[x,y+.097,z+.066]),[.121,.094,.07,.04,.059],5,tons(veludo,reflexo,turquesa,salLuz));
   for(let i=0;i<3;i++){
     const x=.279+i*.201,y=.128+i*.112;
     F.curva([[x*d,y,-.127],[(x+.137)*d,y+.265,-.253],[(x+.141)*d,y+.403,-.539]],[.122,.086,.004],6,tons(penumbra,reflexo));
   }
   F.osso(d<0?5:6);janela(F,d);
   F.osso(d<0?11:12);
   F.curva([[0,0,0],[d*.163,.269,.062],[d*.205,.452,.035],[d*.073,.728,.021],[0,1,0]],
     [.147,.177,.164,.125,.096],7,tons(umbra,roxo,obsidiana,pedraFria));
   F.curva([[d*.202,.378,.043],[d*.313,.391,.012],[d*.39,.319,-.112]],[.086,.065,.003],6,tons(penumbra,reflexo));
   F.osso(d<0?13:14);
   F.lofa([[-.135,.077],[-.051,.126],[.022,.149],[.123,.185],[.196,.106]],7,tons(umbra,turquesa,obsidiana,pedraFria));
   for(let i=-1;i<=1;i++){
      const z=.109*Math.abs(i);
      F.curva([[.104*i,.118,0],[.148*i,.256-z*.54,.028],[.166*i,.337-z*.621,.112],[.156*i,.342-z*.73,.219]],
         [.071,.069,.044,.004],6,tons(penumbra,orla,salLuz));
   }
 }
 // Cauda em curva de gancho. O último ponto de cada trecho é a origem do seguinte.
 F.osso(9).curva([[0,.109,.213],[0,-.069,-.116],[-.041,-.17,-.439],[-.066,-.202,-.654]], [.264,.249,.204,.158],8,tons(tinta,pedraFria,roxo));
 F.osso(10).curva([[0,0,0],[-.101,-.115,-.325],[-.073,-.185,-.596],[.067,-.247,-.865]],
    [.165,.147,.126,.102],7,tons(noite,penumbra,pedraFria));
 F.osso(17).curva([[0,0,0],[.149,-.052,-.208],[.378,-.089,-.335],[.693,-.044,-.302],[.836,.047,-.166],[.847,.268,-.053]],
    [.112,.097,.082,.062,.053,.004],6,tons(umbra,roxo,reflexo,turquesa,salLuz));
 return F;
}
// A projeção estreita o flanco voltado para o parapeito ou para uma carga.
// Somente a matriz de desenho recebe a dobra. O ponto de luta é o do motor.
let margens;
const tom=B.TOM.x18,entrar=tom.entra;
tom.bordaEco=P=>{
 const s=P.andar===2&&P.salas.find(s=>s.tipo==='arena');
 if(!s)return margens=null;
 const cargas=[...new Set([...P.cel.values()].flat())].filter(c=>Math.hypot(c.x-s.cx,c.z-s.cz)<s.R+1);
 return margens={id:s.id,planos:s.f.pl,cargas};
};
tom.entra=function(p,P){tom.bordaEco(P);entrar.call(this,p,P)};
function recolhe(D,o,e,x,z,yaw){
 if(!margens||e.sala!==margens.id)return;
 let esq=5,dir=5,avante=5,tras=5;
 const c=cos(yaw),s=sin(yaw);
 function limite(dx,dz,d){
   const X=dx*c-dz*s,Z=dx*s+dz*c;
   if(X<-.05)esq=Math.min(esq,(d-.37)/-X);
   if(X>.05)dir=Math.min(dir,(d-.37)/X);
   if(Z<-.05)tras=Math.min(tras,(d-.481)/-Z);
   if(Z>.05)avante=Math.min(avante,(d-.39)/Z);
 }
 for(const p of margens.planos)limite(p.nx,p.nz,p.d-p.nx*x-p.nz*z-.182);
 for(const m of margens.cargas)if(!m.fora){
    const a=m.x-x,b=m.z-z,r=Math.hypot(a,b);
    if(r<5.35+m.r&&r>.01)limite(a/r,b/r,r-m.r);
 }
 return {esq,dir,avante,tras};
}

// O Eco se recolhe para dentro da luz da arena. Os planos abaixo
// consideram só as silhuetas baixas do parapeito e da carga.
// A mesma transformação em todas as juntas preserva a continuidade.
let pontos;
function conferir(D,o,x,y,z){
 if(!pontos){
   const F=dragao(),U=new Map();
   for(let i=0;i<F.p.length;i+=3){
     const v=[12*F.a[i*4/3],F.p[i],F.p[i+1],F.p[i+2]];
     U.set(v.join(','),v);
   }
   pontos=Float32Array.from(Array.from(U.values()).flat());
 }
 const travas=[];
 for(const f of margens.planos){
   const d=f.d-f.nx*x-f.nz*z-.258;
   if(d<5.148)travas.push([f.nx,f.nz,d,1.441]);
 }
 for(const c of margens.cargas)if(!c.fora){
   const rx=c.x-x,rz=c.z-z,r=Math.hypot(rx,rz);
   if(r>.01&&r-c.r<5.148)travas.push([rx/r,rz/r,r-c.r,2.425]);
 }
 if(!travas.length)return;
 // A distância normal das pontas mais baixas é ponderada por uma
 // faixa de 36 cm para evitar saltos perto do alto de um poste.
 for(let v=0;v<4;v++){
   let move=false;
   for(const [u,w,dist,alto] of travas){
     let longe=0;
     for(let i=0;i<pontos.length;i+=4){
       const j=o+pontos[i],a=pontos[i+1],b=pontos[i+2],c=pontos[i+3];
       const h=a*D[j+4]+b*D[j+5]+c*D[j+6]+D[j+7]-y;
       if(h>alto+.36)continue;
       const X=a*D[j]+b*D[j+1]+c*D[j+2]+D[j+3]-x;
       const Z=a*D[j+8]+b*D[j+9]+c*D[j+10]+D[j+11]-z;
       const r=(X*u+Z*w)*(h<=alto?1:1-sat((h-alto)/.36));
       if(r>longe)longe=r;
     }
     if(longe<=dist-.041)continue;
     move=true;
     const centro=v===0?Math.min(.211,(longe-dist+.041)*.53):0;
     const peso=1-(dist-.041+centro)/longe;
     for(let i=o;i<o+216;i+=12)for(let j=0;j<4;j++){
       const a=i+j;
       const p=j===3?((D[a]-x)*u+(D[a+8]-z)*w)*peso+centro:(D[a]*u+D[a+8]*w)*peso;
       D[a]-=u*p;D[a+8]-=w*p;
     }
   }
   if(!move)break;
 }
}
class Asa extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const fim=e.est==='cai'?sat((e.t-.051)/.827):0,some=e.est==='cai'?sat((e.t-.52)/.814):0;
   const entrada=e.est==='entra'?sat(e.t/.673):1;
   const {q,w,u,v,dor,vira,cai}=this.raiz(D,o,x,y,z,yaw,k*(1-.987*some)*(.467+.533*entrada),e,t);
   const g=e.g?.id,impacto=u*sat((q+.155)/.159)*(1-sat((q-.034)/.331));
   const impulso=u*(1-sat((q+.124)/.127)),ar=e.est==='fase'?sin(PI*sat(e.t/1.54)):0;
   const encolhe=g==='queda'?impulso:0,freia=g==='queda'?impacto:0;
   const varre=g==='c1'?1:g==='c2'?-1:0,anel=g==='lua'?u:0;
   const rasga=g==='dobras'?u:0,canta=g==='petalas'?impulso:0;
   const avanca=(g==='bote'||g==='c3'?1:.387)*impacto;
   const lado=varre*(impulso-impacto);
   const abre=.367*ar+.215*canta+.206*rasga+.214*anel;
   const pulso=t*3.754+this.sem*6,onda=sin(pulso),contrapeso=cos(pulso);
   let h=1.761+.136*onda-.295*impulso+.421*canta-.281*impacto+.447*ar-.264*cai+.18*dor;
   const avanc=.214*avanca-.095*impulso;
   const borda=recolhe(D,o,e,x,z,yaw);
   const a=borda?.avante??5,tr=borda?.tras??5;
   const aperto=borda?1-sat((Math.min(borda.esq,borda.dir,tr,a)-.546)/2.7):0;
   h+=.246*aperto-.164*sat(((e.alto||0)-1.94)/1.981);
   const f=sat((a-.38)/1.564),recuo=.344+.656*sat((tr-.516)/2.456);
   // A queda se desfaz em duas etapas. A sombra estreita e só depois se apaga.
   const j=o+180;
   D[j+5]*=1-.926*fim;
   junta(D,o,0,15,0,h,avanc*f,.366*lado+.141*vira,.124*v-.095*canta+.172*avanca,.046*w-.19*lado,1,1,.713+.287*f);
   junta(D,o,1,0,0,.099,.018,.272*lado,.072+.341*avanca-.224*canta-.093*impulso+.051*w,-.051*w,.95,1,.854+.317*avanca);
   junta(D,o,2,1,0,.632+.113*impacto,.558,-.415*lado-.081*vira,.064-.115*avanca-.182*canta+.063*impulso-.032*w,.051*contrapeso+.213*lado);
   junta(D,o,16,2,0,-.139,.185,0,.033+.037*(w+1)+.567*impacto+.323*canta+.157*ar);
   for(const d of [-1,1]){
     const braco=d<0?3:4,flanco=(d<0?borda?.esq:borda?.dir)??5;
     const abertura=.24+.76*sat((flanco-.52)/3.933);
     const batida=.171*onda+.077*contrapeso+.143*v+abre-.084*impulso-.141*impacto;
     const levantar=lim(batida+.213*encolhe-.192*sat(((e.alto||0)-1.835)/2)+.248*(1-abertura),-.269,.457);
     const dobra=.188+.066*w+.486*encolhe+.343*v-.209*freia+.146*impulso+.223*d*lado;
     const velame=(1-.486*fim)*(.817+.183*entrada);
     junta(D,o,braco,0,.383*d,.147,-.081,d*(dobra-.073*lado)*recuo,.095*w,d*(levantar-.261*fim),
       velame*abertura,velame,velame);
     const expande=.131*sin(pulso-.769)+.097*ar-.193*impacto+.267*impulso+.175*rasga*sin(t*9);
     junta(D,o,d<0?5:6,braco,d*1.439,1.318,-.17,d*(.184+.384*v+.106*encolhe+.224*fim),.126*contrapeso-.162*freia,
       d*(expande-.321*levantar),1,1-.354*encolhe-.231*fim-.194*freia-.087*impacto,1);
     const golpe=varre===-d||!varre?impacto:0;
     const ombro=[d*.379,h-.085,.161];
     const punho=[d*(.723+.114*impulso+.19*freia-.151*golpe)+.142*lado,h-.674+.115*w+.266*golpe+.311*ar,
       (.431+.294*v+.816*golpe+.361*avanca-.199*impulso)*(.532+.468*f)];
     entre(D,o,d<0?11:12,ombro,punho);
     junta(D,o,d<0?13:14,15,...punho,d*(.204-.523*golpe),2.569-.962*golpe-.19*v,d*(.342+.241*impulso));
   }
   junta(D,o,9,0,0,-.522,-.226,.18*contrapeso-.284*lado,.158+.213*impacto+.214*(1-recuo),0,1,1,recuo);
   junta(D,o,10,9,-.066,-.202,-.654,.352*sin(pulso-.419)+.348*lado,.023+.089*onda+.39*v);
   junta(D,o,17,10,.067,-.247,-.865,.442*sin(pulso-1.42),.134*w+.132*impulso,.264*contrapeso);
   if(borda&&Math.min(borda.esq,borda.dir,borda.tras,borda.avante)<5)conferir(D,o,x,y,z);
 }
}
Object.assign(TIPOS.x18_chefe,{rig:Asa,tema:'gotico',faz:dragao,m:{...TIPOS.x18_chefe.m,esc:1,cab:1.646,sobe:.19}});
})(window.BT);
