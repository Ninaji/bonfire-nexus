// X19 · Toque-de-Fundo. Arte para Drûmhuldar.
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
    const k=v[i]/a[0];
    if(k<.65||k>1.14||Math.abs(k*a[1]-v[i+1])>1e-10||Math.abs(k*a[2]-v[i+2])>1e-10)continue;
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

function andar(D,o,m,h,a,v,f,salto=0,base=.216,passo=0){
  junta(D,o,0,15,0,h+salto,0,m);
  for(const s of [-1,1]){
    const j=s<0?9:11,ciclo=sin(a)*s,lado=s*base;
    const avanco=.229*ciclo*v+.109*f*-s+.177*passo*(s>0?1:0),subida=.169*Math.max(0,s*cos(a))*v+(s>0?passo:0);
    const joelho=[lado,.369+(h-.659)*.37+subida*.68,.142+.47*avanco];
    const pe=[lado,.099+subida,avanco];
    junta(D,o,s<0?16:17,15,lado,subida+salto,avanco,s*.184);
    joelho[1]+=salto;pe[1]+=salto;
    entre(D,o,j,15,[s*.66*base,h+salto,0],joelho);entre(D,o,j+1,15,joelho,pe);
  }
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
  Object.assign(T,{rig,tema:'steampunk',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const tinta=['191728'],aco=['444c66',.42],fio=['cedee5',.58],bronze=['b76632',.54],ouro=['ffba51',.57,.17],
  pele=['beca96'],luz=['fdff85',0,.93],sombra=['859069'],nariz=['d8926d'],pano=['d93933'],avesso=['7b2032'],
  couro=['502933'],bota=['2a2130'],saco=['995434'],marfim=['fff1c9'],brasa=['ff6c26',0,.5];
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();
function elo(F,c,x,y,z,rx,ry,rz,k){
 F.em(x,y,z,rx,ry,rz,k).cor(...c).pele(Array.from({length:9},(_,i)=>Array.from({length:5},(_,j)=>{
   const a=i*PI/4,b=j*2*PI/5;return [(.06+.021*cos(b))*sin(a),(.092+.021*cos(b))*cos(a),.021*sin(b)];
 })),{t0:0,t1:0}).sai();
}
// Uma touca de turno, o saco de elos roubados e o martelo de bater na travessa.
function gobelin(){
 const F=new Forma(1901);
 F.osso(0).lofa([[-.14,.144,.129],[-.056,.191,.159],[.044,.177,.141],[.081,.149,.131]],8,perfil(avesso,couro,bronze));
 placa(F,ouro,0,0,.15,los(.073,.059),.028);
 F.osso(1).lofa([[-.061,.14,.119],[.062,.141,.129],[.245,.183,.157],[.325,.153,.141],[.383,.106,.112]],8,perfil(couro,avesso,pano,couro));
 F.cor(...couro).curva([[-.149,.329,.085],[-.066,.271,.149],[.069,.135,.134],[.146,.041,.074]],.036,5);
 F.em(-.078,.173,-.217,0,.18,-.194);
 F.lofa([[-.231,.083,.086],[-.166,.208,.156],[.073,.223,.169],[.171,.139,.103],[.207,.088,.079],[.253,.105,.1]],8,perfil(couro,saco,saco,couro,saco));
 F.em(-.061,.233,0,0,0,.347).cor(...aco).lofa([[-.05,.049],[.084,.067],[.173,.004]],5).sai();
 elo(F,bronze,.037,.154,-.111,.44,.18,-.04,.87);
 elo(F,fio,.049,.052,-.191,.19,1.245,.249,.87);
 elo(F,bronze,.071,-.066,-.176,-.21,.36,.15,.86);F.sai();
 F.lofa([[.254,.18,.17],[.302,.204,.185],[.339,.193,.175],[.375,.159,.157]],8,perfil(avesso,pano,brasa));
 F.osso(2);
 F.lofa([[-.101,.118,.118,0,.074],[-.049,.186,.164,0,.053],[.047,.244,.214,0,.019],[.139,.238,.214],[.197,.207,.197]],10,perfil(sombra,pele,pele,sombra));
 F.lofa([[-.022,.036,.057,0,.301],[.038,.069,.091,0,.264],[.105,.037,.04,0,.208]],6,perfil(nariz,pele));
 placa(F,tinta,0,-.043,.207,[[-.147,.031],[-.031,.009],[.143,.016],[.072,-.024],[-.058,-.035]],.042,0);
 for(const s of [-1,1]){
   F.em(s*.202,.034,.002,.064,s*.409,s*.025);
   const perfilO=(...p)=>p.map(([x,y])=>[x*s,y]);
   placa(F,pele,0,0,0,perfilO([0,.094],[.315,.184],[.172,-.021],[.064,-.063],[0,-.048]),.099,.34);
   placa(F,nariz,0,0,.049,perfilO([.021,.054],[.238,.132],[.127,.004],[.059,-.018]),.014,0);
   if(s>0)elo(F,ouro,.147,-.038,.02,0,.07,0,.52);F.sai();
   F.em(.115*s,.067,.199,0,s*.413,.292*s);
   F.cor(...tinta).lofa([[-.057,.049,.025],[-.012,.096,.046],[.051,.102,.046]],6);
   placa(F,luz,0,-.004,.043,[[-.071,.027],[.066,.027],[.046,-.021],[-.009,-.037],[-.053,-.024]],.013,0);
   bloco(F,tinta,0,-.003,.051,.018,.059,.007);
   bloco(F,sombra,0,.042,.041,.206,.039,.04,.009);F.sai();
   F.em(.107*s,-.044,.215,0,.36*s,-.229*s).cor(...marfim).lofa([[-.023,.026],[.043,.002]],5).sai();
 }
 F.lofa([[.133,.247,.239],[.17,.264,.259],[.205,.266,.258],[.236,.258,.25],[.303,.223,.202,-.045,-.023],[.338,.122,.101,-.114,-.044],[.291,.051,.064,-.223,-.046]],10,perfil(avesso,pano,couro,pano,pano,avesso));
 F.em(0,.213,.243,H).lofa([[-.035,.086],[.008,.101],[.033,.079],[.049,.059],[.067,.023]],8,perfil(aco,bronze,tinta,brasa)).sai();
 for(const s of [-1,1]){
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.104,.068],[.17,.091],[.438,.074],[.517,.081],[.71,.062],[1.076,.064]],6,perfil(pano,pano,avesso,sombra,pele));
   F.osso(j+1).lofa([[-.108,.061],[.216,.071],[.573,.055],[.632,.081],[.906,.071],[1.028,.046]],6,perfil(sombra,pele,bronze,couro,ouro));
   F.osso(p).lofa([[-.08,.086],[.301,.099],[.86,.072],[1.075,.061]],7,perfil(bota,couro,bota));
   F.osso(p+1).lofa([[-.083,.061],[.182,.074],[.476,.064],[.539,.081],[.719,.079],[1.053,.068]],6,perfil(bota,sombra,pele,bronze,couro));
   F.osso(s<0?16:17).lofa([[0,.088,.138,0,.043],[.033,.103,.148,0,.047],[.088,.096,.141,0,.043],[.119,.066,.078]],7,perfil(bota,couro,saco));
   F.osso(s<0?13:14).cor(...sombra).bola(.089,.084,.088,6,4,{liso:0});
   for(let i=-1;i<2;i++)bloco(F,pele,s*.028,i*.041,.067,.082,.035,.052);
 }
 F.osso(13).lofa([[-.179,.052],[-.13,.064],[-.108,.041],[.447,.035],[.469,.056],[.536,.052]],6,perfil(ouro,bronze,couro,ouro,bronze));
 F.em(0,.594,0,0,0,H).lofa([[-.223,.105],[-.198,.132],[-.145,.132],[-.108,.109],[.07,.103],[.11,.082],[.222,.024]],8,perfil(fio,brasa,bronze,aco,bronze,fio)).sai();
 placa(F,ouro,0,.594,.103,los(.069,.072),.038);
 return F;
}
class Refugo extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,grito=id==='rugido',alto=this.tipo==='x19_t5'||id==='cetro2'||id==='bueiro',lado=this.tipo==='x19_t2'||id==='cetro';
   const arma=u*(1-g),golpe=u*g,recolhe=r*golpe,curso=golpe-.71*recolhe;
   const giro=.11*v*cos(a)+.09*lim(vira,-1,1)+(lado?-.608*arma+.386*golpe+.312*recolhe:-.207*arma+.322*golpe);
   const h=.574+.035*lim(baixa,-1,1)+.012*w+.026*v*cos(2*a)-.043*arma-.039*golpe-.206*cai;
   andar(D,o,giro*.42,h,a,v,u,0,.157);
   junta(D,o,1,15,0,h+.043,(this.tipo==='x19_t5'?.224:.117)*curso,giro,.174+.088*lim(inclina,-1,1)+(this.tipo==='x19_t5'?.251:.154)*curso-.338*dor+.394*cai,.06*gira);
   junta(D,o,2,1,0,.414,.114,-.62*giro,-.23+.038*w-.135*dor-.282*(grito?golpe:0)+.194*cai);
   const dist=e.q?.dist?(e.q.dist-.52+.427*su((q+.0116)/.0116))/this.m.esc:1.59;
   for(const s of [-1,1]){
     const j=s<0?3:6,ativo=s<0&&!grito;
     const A=ponto(D,o,1,s*.191,.287,0);
     const X=ativo?-.394-(alto?.126*sin(g*PI)*u:0)-(alto?.371:.19)*arma+.268*curso+(lado?.481*recolhe:0):s*(.392+.174*arma+.081*golpe+(grito?.232*golpe:0));
     const Y=.744+.059*v*sin(a)*s+.028*w-.217*cai+.09*dor+
       (ativo?(alto?.544:.137)*arma-.05*golpe-.115*recolhe:grito?.159*golpe:.207*arma);
     const Z=.311+.129*v*cos(a)*s+(grito?.349*golpe:0)+(ativo?-(alto?.449:.283)*arma+curso*(dist-.719-.311):.031*arma-.185*golpe);
     const M=[X,Y,Z],C=[s*(.378+(alto?.297:.121)*arma+(grito?.19:-.064)*curso),.489*(Y+A[1])-.157+.117*arma,.44*(Z+A[2])-.148+.171*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     if(s<0)junta(D,o,13,15,...M,-.546-(lado?.961:.239)*arma+.696*golpe+(lado?1.076*recolhe:0),
       .612+.118*v+(alto?-.896:.23)*arma+.96*golpe+.302*recolhe,-.132+.155*golpe);
     else junta(D,o,14,15,...M,.467,2.297-.49*arma,.063);
   }
 }
}
modelo('x19_t0',Refugo,.823,1.493,.04,gobelin);
for(const [k,esc,tintas] of [
 ['t2',1.014,{d93933:'169b9a','7b2032':'224d68',ff6c26:'5cebe3'}],
 ['t5',1.483,{d93933:'e7801c','7b2032':'913331',ff6c26:'ffd349','995434':'703336'}],
 ['o1',1.217,{d93933:'9341cf','7b2032':'43205a',ff6c26:'7aeaff',b76632:'b2cadd',cedee5:'ffc049'}]
])modelo('x19_'+k,Refugo,esc,1.493,.04,null,'x19_t0',tintas);
 
// Os dois lados da voz do Aberrante. Lascas maiores nascem do ombro esquerdo.
// Na direita, a lança de minério. A palma oposta é uma boca de disparo.
const breu=['1b162c',.25],lava=['53314c'],friso=['935472',.22],vinho=['852044'],roxo=['542343'],
  nervo=['ff5836',.18,.41],fulgor=['ffd864',.1,.96],ardosia=['403855',.25],cinza=['756b81',.38];
function lasca(F,tam,cor,realce){
 F.em(0,0,0,0,0,0,tam);
 F.lofa([[-.037,.094,.092],[.068,.119,.105],[.304,.083,.07,.02,-.038],[.472,.006,.004,.002,-.145]],5,
   {cores:(j,i)=>j===0?cor:j===1?(i===1?realce:breu):i%3?ardosia:cinza}).sai();
}
function aberrante(){
 const F=new Forma(1914);
 F.osso(0).lofa([[-.143,.164,.141],[-.064,.225,.151],[.097,.154,.124]],7,perfil(breu,vinho));
 F.osso(1).lofa([[-.083,.165,.128],[.124,.199,.137],[.209,.231,.171],[.382,.28,.192],[.511,.257,.192],[.579,.144,.108]],8,perfil(roxo,vinho,lava,ardosia,breu));
 for(let j=0;j<3;j++){
   F.em(0,.239+.118*j,-.147,-.982,0,-.215+j*.129);
   lasca(F,.706+j*.159,vinho,nervo);F.sai();
 }
 for(const s of [-1,1]){
   F.em(.108*s,.303,.149,0,s*.31,-s*.326);
   placa(F,breu,0,0,0,[[.117,.171],[.124,-.062],[.02,-.147],[-.095,-.059],[-.087,.112]],.087,.201);
   for(let i=0;i<2;i++)placa(F,i?nervo:cinza,-.008,.037-i*.086,.045,los(.086,.024),.016,0);F.sai();
   F.em(.295*s,.436+.021*s,.006,-.236,s*.13,-.47*s).cor(...breu).bola(.169,.19,.174,7,4,{liso:0});
   for(let j=0;j<(s>0?3:1);j++){
     F.em(.083*s*(j-1),.03,-.091+.093*j,-.28+j*.341,0,s*(.246-.377*j));
     lasca(F,s>0?1.28-.159*j:.72,vinho,nervo);F.sai();
   }
   F.sai();
 }
 F.osso(2).lofa([[-.206,.096,.127,0,.022],[-.103,.181,.193,0,.014],[.027,.238,.201],[.164,.207,.19],[.253,.121,.097]],8,perfil(lava,breu,ardosia,breu));
 for(const s of [-1,1]){
   F.em(.089*s,.018,.185,0,s*.296,.348*s);
   placa(F,tinta,.015,.039,0,los(.133,.085),.068);
   placa(F,fulgor,0,.035,.038,los(.099,.039),.018,0);
   placa(F,nervo,.004,-.039,.028,los(.069,.024),.022,0);
   F.sai();
   F.em(.082*s,-.107,.139,.106,.462*s,-.6*s);
   F.curva([[s*.093,.057,0],[s*.079,.011,.028],[0,-.033,.046],[-.048*s,-.022,.102]],[.048,.046,.026,.004],5,perfil(friso,nervo,marfim));
   F.sai();
 }
 F.em(-.056,.137,.017,-.35,-.16,.28);lasca(F,.653,vinho,nervo);F.sai();
 for(const s of [-1,1]){
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.043,.079],[.266,.112],[.766,.063],[1.12,.069]],6,perfil(lava,vinho,friso));
   F.osso(j+1).lofa([[-.09,.071],[.394,.101],[.482,.109],[.606,.101],[.921,.08],[1.058,.081]],6,perfil(roxo,ardosia,nervo,breu,cinza));
   F.osso(p).lofa([[-.056,.117],[.347,.114],[.802,.093],[1.119,.088]],7,perfil(roxo,vinho,ardosia));
   F.osso(p+1).lofa([[-.056,.088],[.201,.114],[.276,.117],[.673,.068],[1.091,.053]],6,perfil(breu,friso,lava,breu));
   F.osso(s<0?16:17).lofa([[.006,.109,.137,0,.029],[.061,.115,.142,0,.03],[.178,.066,.068]],6,perfil(ardosia,breu));
   for(let i=-1;i<=1;i++){
     F.em(i*.058,.013,.088,H,i*.417);
     F.lofa([[-.028,.064,.012],[.051,.059,.013],[.141,.021,.007]],5,{meio:0,cores:j=>j?cinza:friso});
     F.sai();
   }
 }
 F.osso(13).lofa([[-.078,.063],[.082,.136],[.254,.119],[.29,.111],[.529,.047],[.71,.005]],6,perfil(lava,ardosia,nervo,cinza,fulgor));
 for(const s of [-1,1])F.curva([[s*.091,.154,.006],[s*.157,.294,-.023],[s*.079,.466,-.043]],[.053,.047,.005],5,perfil(breu,friso));
 F.osso(14).lofa([[-.074,.078],[.061,.138],[.184,.133],[.232,.121],[.234,.078],[.25,.043]],8,perfil(ardosia,breu,friso,nervo,fulgor));
 for(let i=0;i<4;i++)F.em(0,0,0,0,H*i).cor(...cinza).curva([[0,.018,.091],[0,.137,.172],[0,.258,.119]],[.042,.047,.005],5,perfil(lava,cinza)).sai();
 return F;
}
class Fenda extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const tiro=this.tipo==='x19_t3',guarda=this.tipo==='x19_t4';
   const armado=u*(1-g),ponta=u*(g-.71*r),volta=g*r*u;
   const giro=.127*lim(vira,-1,1)+.091*v*cos(a)+(tiro?.273*u:-.413*armado+.388*ponta);
   const h=.701+.054*lim(baixa,-1,1)+.023*w+.048*v*sin(2*a)-.117*armado-.053*g*u-.238*cai;
   andar(D,o,giro*.381,h,a,v,u,0,.216);
   junta(D,o,1,15,0,h,.069*ponta-(tiro?.328*u:0),giro,.138-(tiro?.173*u:0)+.079*lim(inclina,-1,1)+.094*ponta-.289*dor+.493*cai,.043*gira+.074*w);
   junta(D,o,2,1,-.059,.525,.234,-giro*.71,-.09-.197*dor+.082*w+.083*armado,-.093+.112*sin(4*t));
   for(const s of [-1,1]){
     const j=s<0?3:6,mao=s<0?13:14,emite=tiro&&s>0;
     const A=ponto(D,o,1,.307*s,.402,.006);
     const m=emite?u:!tiro&&(guarda||s<0)?ponta:0;
     const base=[s*(guarda?.335:.534+.052*w)-.178*(s<0?armado:0),.844+.096*v*sin(a)*s+.048*w+.161*dor-.19*cai+(guarda?.177*s:0),.37+.139*v*cos(a)*s+(guarda?.28:0)+(s>0?(guarda?.094:.172):-.197)*armado];
     const alvo=tiro?[0,1.35/this.m.esc,.7/this.m.esc-.25]:[s*(guarda?(s>0?.373:.094):.059),.91+(guarda?s*.094:0),((guarda?2:2.7)-(.558-.441*su((q+.0116)/.0116)))/this.m.esc-(s<0?.71:.25)];
     const M=base.map((a,i)=>a+(alvo[i]-a)*m);
     const C=[s*(.583+.112*armado-.149*m),.478*(A[1]+M[1])-.192+.11*m,.49*(A[2]+M[2])-.116+.146*m+(emite?.262*u:guarda&&s>0?.211*u:0)];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,mao,15,...M,(s*(guarda?-.241:.211)-.41*armado)*(1-m),H+((guarda?.517*s:.613)+.142*v-.29*armado)*(1-m),.269*s*(1-m));
   }
 }
}
modelo('x19_t1',Fenda,1,1.587,.046,aberrante);
modelo('x19_t3',Fenda,.965,1.587,.046,null,'x19_t1',{ff5836:'44bdff',ffd864:'d3fff8','852044':'3861a1','542343':'213659','935472':'537bae'});
modelo('x19_t4',Fenda,1.133,1.587,.046,null,'x19_t1',{ff5836:'94ed71',ffd864:'e7ff9a','852044':'267063','542343':'224f59','935472':'55a197'});
// O Troll rasteja com os nós dos dedos baixos. A mão grande varre o chão.
// A pele cinza das galerias traz musgo nas juntas e pedra úmida no dorso.
const musgo=['61704a'],liquen=['b9c861'],peleT=['738492'],fria=['43516a'],queixo=['8ca59e'],raiz=['352c43'],
  punho=['698090'],rocha=['334052'],clareira=['97ffb9',0,.89],unha=['dcd4ad'],pelo=['232639'];
function troll(){
 const F=new Forma(1921);
 F.osso(0).lofa([[-.181,.199,.187],[-.107,.324,.248],[.103,.282,.237],[.154,.181,.192]],8,perfil(raiz,couro,fria));
 for(let i=-2;i<=2;i++){
   F.em(0,0,0,0,i*.69);
   placa(F,i%2?pelo:rocha,0,-.083,.229,[[-.067,.117],[.068,.117],[.093,-.11],[.012,-.162],[-.062,-.108]],.066,.14);
   placa(F,musgo,0,-.062,.264,los(.021,.092),.019,0);F.sai();
 }
 F.osso(1).lofa([[-.127,.214,.203],[.086,.306,.241],[.275,.387,.287],[.547,.536,.372,0,-.029],[.683,.477,.334,0,-.062],[.807,.322,.269,0,-.137],[.877,.197,.216,0,-.17]],10,perfil(fria,peleT,peleT,fria,rocha,pelo));
 for(let j=-2;j<=2;j++){
   F.em(.126*j,.736-.018*j*j,-.22,-.497,0,-.143*j);lasca(F,1.16-.083*j*j,rocha,musgo);F.sai();
 }
 for(const s of [-1,1]){
   F.em(.215*s,.391,.226,.194,s*.443,s*.129).cor(...queixo).bola(.231,.142,.113,8,4,{liso:0}).sai();
   F.em(.503*s,.523,.012,-.255,s*.142,-.427*s);
   F.lofa([[-.14,.162],[.034,.241],[.187,.232],[.24,.181],[.304,.132]],8,perfil(fria,peleT,rocha,musgo));
   for(let i=-1;i<=1;i++)F.em(.083*i,.217,-.094*i,0,0,-.157*i).cor(i===0?liquen[0]:musgo[0]).lofa([[0,.042],[.067,.046],[.123,.006]],5).sai();
   F.sai();
 }
 F.osso(2);
 F.lofa([[-.229,.149,.129,0,.094],[-.164,.249,.221,0,.049],[-.072,.271,.242,0,.064],[-.034,.249,.212,0,.042],[.081,.291,.236],[.209,.237,.196],[.262,.144,.129]],10,perfil(fria,queixo,pelo,peleT,fria,pelo));
 F.lofa([[-.048,.075,.092,0,.282],[.006,.165,.116,0,.264],[.092,.111,.102,0,.228],[.171,.039,.038,0,.187]],8,perfil(fria,queixo,peleT));
 for(const s of [-1,1]){
   F.osso(2).em(.082*s,-.006,.357,0,s*.323,.15*s).cor(...pelo).bola(.046,.023,.017,5,3,{liso:0}).sai();
   F.em(.169*s,.078,.194,0,s*.578,.307*s);
   F.cor(...pelo).bola(.115,.073,.056,8,4,{liso:0});
   placa(F,clareira,0,-.01,.053,los(.078,.029),.023,0);
   bloco(F,peleT,0,.048,.058,.267,.085,.099,.018);F.sai();
   F.em(.228*s,.052,-.035,-.411,.527*s,-s*.694).cor(...peleT).lofa([[-.068,.052],[.077,.079],[.253,.006]],6).sai();
   F.em(.192*s,-.137,.239,.161,s*.11,-s*.291).lofa([[-.046,.047],[.024,.055],[.103,.036,.033,0,.006],[.171,.004,.004,-.019*s,-.029]],7,perfil(fria,unha,marfim)).sai();
   for(let i=0;i<3;i++){
     F.em(s*(.064+i*.064),-.164,.237-i*.022,.153,0,s*i*.129);
     F.lofa([[i*.029-.213,.008],[-.086,.041],[.021,.059]],6,perfil(i%2?musgo:pelo,fria));F.sai();
   }
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.124,.126],[.142,.181],[.422,.157],[.682,.137],[1.107,.126]],7,perfil(fria,peleT,peleT,fria));
   F.osso(j+1).lofa([[-.132,.109],[.179,.188],[.386,.205],[.673,.152],[.706,.139],[.934,.136],[1.095,.104]],8,perfil(fria,peleT,punho,musgo,rocha,musgo));
   F.osso(p).lofa([[-.175,.119],[.169,.156],[.739,.134],[1.142,.117]],7,perfil(fria,peleT,fria));
   F.osso(p+1).lofa([[-.119,.092],[.161,.116],[.632,.099],[.763,.109],[1.073,.101]],7,perfil(peleT,fria,musgo,peleT));
   F.osso(s<0?16:17).lofa([[0,.132,.181,0,.054],[.063,.158,.207,0,.047],[.153,.116,.147,0,.014]],7,perfil(fria,peleT));
   for(let i=-1;i<=1;i++)F.em(i*.081,.056,.188,H,i*.124).lofa([[-.04,.055],[.032,.051],[.094,.022]],6,perfil(queixo,unha)).sai();
   F.osso(s<0?13:14);
   F.lofa([[-.167,.108,.116],[-.092,.189,.161],[.029,.201,.184],[.139,.167,.139]],8,perfil(fria,punho,peleT));
   for(let i=-1;i<=1;i++){
     F.em(i*.113,.059,.09,.52,0,-i*.109);
     F.lofa([[-.046,.061],[.058,.079],[.131,.072,.072,0,-.022],[.204,.052,.064,0,-.053]],6,perfil(fria,punho,queixo));
     F.em(0,.147,.047,.17).cor(...unha).caixa(.073,.074,.026,.004).sai().sai();
   }
   F.em(-s*.137,-.019,.111,.43,0,-.37*s).cor(...queixo).bola(.088,.116,.088,6,4,{liso:0}).sai();
 }
 return F;
}
class Breu extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,salto=id==='salto',arco=id==='varrida',passo=id==='pisada';
   const puxa=u*(1-g),bate=u*g,rec=bate*r,curso=bate-.63*rec;
   const giro=.154*lim(vira,-1,1)+.108*v*cos(a)+(arco?-.669*puxa+.447*bate+.27*rec:salto?0:-.228*puxa+.19*bate);
   const h=.687+.026*w+.052*lim(baixa,-1,1)+.037*v*cos(2*a)+.146*puxa-.127*curso-.264*cai;
   andar(D,o,giro*.4,h,a,v,u,0,.237,passo?.39*puxa:0);
   junta(D,o,1,15,0,h,.092*curso,giro,.338+.101*lim(inclina,-1,1)-.275*dor+.337*cai+.226*curso-.338*puxa,.08*gira);
   junta(D,o,2,1,0,.547,.381,-giro*.54,-.317-.121*curso+.166*puxa+.057*w+.161*cai);
   for(const s of [-1,1]){
     const j=s<0?3:6,A=ponto(D,o,1,.461*s,.517,.026);
     const ativo=s<0||salto||passo;
     const X=s*(.81+.048*w+.178*dor+.286*puxa+.227*cai)+(arco&&ativo?-.16*puxa+.661*bate+.614*rec:s<0&&!salto?.374*curso:0);
     const Y=.458+.027*w*(1-curso)+.072*v*sin(a)*s+.233*dor+(ativo?(arco?.38*u:passo?.49*puxa:1.226*puxa):.204*puxa)+
       (ativo&&!arco?-.10445*curso:0);
     const Z=.437+.194*v*cos(a)*s-.177*puxa+.216*cai+(arco&&ativo?1.361*bate-.081*rec+.346*sin(PI*rec):ativo?.829*curso:-.36*curso);
     const C=[s*(.792+.267*puxa)+.128*X,.48*(A[1]+Y)-.106+.193*puxa,.428*(Z+A[2])-.119+.142*curso+(arco&&ativo?.713*bate:0)];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,[X,Y,Z]);
     junta(D,o,s<0?13:14,15,X,Y,Z,s*.069,2.67-.21*v-(ativo?1.761:.271)*puxa-(arco&&ativo?1.123*bate:0),-s*.153);
   }
 }
}
modelo('x19_o2',Breu,1.577,1.887,.046,troll);
TIPOS.x19_o2.fazPele=cores=>pintar(troll(),cores);
// Anelídeo cego. O tubo de granito trabalha por segmentos e o círculo
// central é a garganta da broca. Seis pinças espiraladas fecham a coroa.
const granito=['776881'],mica=['b5969a'],geodo=['6b3c73'],cobre=['ab6446',.34],
  ametista=['da5fff',.23,.52],centelha=['ffe4a7',.17,.924],osso=['ffe0bc',.22];
function verme(){
 const F=new Forma(1939);
 F.osso(0).lofa([[0,.302,.367,0,-.147],[.073,.39,.479,0,-.128],[.198,.381,.401,0,-.139],[.298,.273,.261,0,-.119]],10,perfil(rocha,granito,breu));
 // A curva se apoia com três anéis baixos de raio decrescente.
 for(let j=0;j<3;j++){
   const escala=1-.236*j;
   F.osso(3+j).em(0,.29645*escala,0,H,0,0,escala);
   F.lofa([[-.298,.201],[-.132,.298],[.042,.302],[.108,.307],[.302,.245]],10,perfil(breu,granito,mica,rocha));
   F.sai();
 }
 for(let j=0;j<6;j++){
   F.osso(6+j);
   const r=.291+.033*cos(j*1.21);
   F.lofa([[-.136,r*.734],[.096,r],[.262,r*1.067],[.389,r*1.106],[.487,r],[.543,r*.812],[.933,r*.74],[1.131,r*.713]],10,
     {cores:(i,k)=>[breu,k%3===j%3?mica:granito,k%3===0?mica:granito,rocha,j%2?geodo:cobre,breu,geodo][i]});
   // Os anéis coloridos acompanham as veias da rocha.
   for(const s of [-1,1]){
     F.em(.215*s,.264,-.142,-.328,0,-1.531*s,[1,.872,1]);
     F.lofa([[-.038,.069],[.091,.077],[.123,.07],[.204,.009]],5,perfil(granito,ametista,mica));F.sai();
   }
 }
 F.osso(2).em(0,0,0,H);
 F.lofa([[-.304,.212],[-.183,.363],[-.132,.429],[-.076,.451],[-.057,.441],[.006,.486],[.083,.473],[.113,.426],[.118,.301],[.031,.244]],12,perfil(rocha,granito,mica,ametista,breu,granito,mica,geodo,tinta));
 F.sai();
 F.osso(13).em(0,0,0,H);
 F.lofa([[.038,.203],[.102,.267],[.114,.236],[.088,.173],[.136,.125],[.168,.074],[.121,.014]],12,perfil(tinta,ametista,breu,tinta,centelha,geodo));
 F.sai();
 for(let i=0;i<6;i++){
   const ang=PI*i/3;
   F.em(0,0,0,0,0,ang);
   F.curva([[0,.386,.042],[.092,.418,.151],[.178,.344,.297],[.218,.177,.413],[.158,.051,.483]],
      [.122,.134,.112,.071,.005],6,perfil(rocha,cobre,osso,marfim));
   F.curva([[.026,.479,.131],[.123,.503,.201],[.193,.412,.305]],[.043,.038,.006],5,perfil(geodo,ametista));
   F.curva([[.024,.169,.099],[.072,.161,.206],[.084,.073,.246]],[.056,.046,.003],5,perfil(geodo,centelha));
   F.sai();
 }
 return F;
}
class Broca extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,arco=id==='colhe',pulso=id==='cirandar',fisga=id==='fisga',chicote=id==='chicote';
   const puxa=u*(1-g),bate=u*g,rec=bate*r,curso=bate-(pulso?0:.38)*rec;
   const ang=pulso&&e.est==='sopra'?e.t*PI:0;
   junta(D,o,0,15,0,0,0,0,0,0);
   let cx=0,cz=-.311;
   for(let i=0;i<3;i++){
     const curva=(.156+.12*v)*sin(3*t-i*.44+this.sem)+.184*bate;
     const l=.551-i*.109;
     cx+=l*sin(curva);cz-=l*cos(curva);
     junta(D,o,3+i,15,cx,0,cz,-curva);
   }
   const X=.114*w+.084*v*sin(a)+.082*lim(vira,-1,1)+(arco?-.62*puxa+.17*bate+.539*rec:pulso?.61*sin(ang):.032*dor);
   const Y=1.516+.039*w+.031*lim(baixa,-1,1)+.311*puxa-.104*v-.64*cai-
     (chicote?.931:arco?.702:fisga?.563:.341)*curso;
   const Z=.429+.093*cos(2.59*t)-.371*puxa-.119*dor+.294*cai+
     (chicote?1.296:fisga?1.329:arco?.906:.229)*curso+(pulso?.391*cos(ang)*bate:0);
   let A=[0,.186,-.122];
   for(let i=0;i<6;i++){
     const f=(i+1)/6,m=sin(PI*f);
     const V=[X*f+.088*m*sin(4*t+f*6),.186+f*(Y-.186)+m*(.273-.21*cai),-.122+f*(Z+.122)-.281*m];
     entre(D,o,6+i,15,A,V);A=V;
   }
   junta(D,o,2,15,A[0],A[1],A[2]+.282,.194*X+.123*vira,-.048+.104*inclina-.082*w-.516*puxa+.076*bate-.236*dor+.233*cai);
   junta(D,o,13,2,0,0,0,0,0,1.118*t+.791*puxa+1.921*bate+ang);
   junta(D,o,14,13,0,0,.44);
 }
}
modelo('x19_o3',Broca,1.105,1.694,.025,verme);
TIPOS.x19_o3.fazPele=cores=>pintar(verme(),cores);
// Duas sentinelas de pedra sobre a mesma raiz. A placa clara é a primeira
// da travessa, a escura é a segunda. A luz interna acompanha apenas a ativa.
const veios=[
 {corpo:['9cb5cb'],laje:['bedce1'],aresta:['edfaf5'],fundo:['4b627f'],base:['415374'],
  linha:['42cbd7',.1,.32],marca:['98ecf1',0,1.04],fagulha:['bffffe',0,1.21]},
 {corpo:['4a4055'],laje:['716179'],aresta:['a89396'],fundo:['302c41'],base:['302737'],
  linha:['e77224',.1,.41],marca:['dd9a53',0,1.33],fagulha:['ffdf83',0,1.21]}];
const talhe=(...lista)=>({e:4.7,cores:j=>lista[j]});
function prisma(F,c,k){
 F.em(0,0,0,0,0,0,k);
 F.lofa([[-.231,.128],[.017,.182],[.094,.176],[.346,.146],[.552,.004,.004,.039,-.057]],5,
   {cores:(j,i)=>j===0?c.fundo:j===1?c.linha:j===2?(i%2?c.corpo:c.laje):i%2?c.laje:c.aresta});F.sai();
}
function discos(F,i,c,forte){
 const face=forte?c.fagulha:c.marca;
 F.em(0,0,.408,H);
 if(forte){
   F.lofa([[.035,.328],[.06,.326],[.073,.307],[.071,.277],[.054,.271]],12,{t0:0,t1:0,...perfil(face,c.marca,face,c.marca)});
 }else{
   F.lofa([[-.067,.309],[.012,.349],[.049,.311],[.054,.277],[.055,.239]],10,perfil(c.base,c.aresta,c.linha,tinta));
 }
 F.sai();
 if(!forte)for(let j=0;j<=i;j++)bloco(F,c.marca,.128*(j-.5*i),0,.478,.082,.357,.042,.009);
}
function dupla(){
 const F=new Forma(1999);
 for(let i=0;i<2;i++){
   const s=i?1:-1,c=veios[i];
   // A rocha parte em degraus que giram em direção ao ombro de ataque.
   F.osso(i).lofa([[-.544,.296,.228],[-.451,.357,.264],[-.396,.359,.253],[-.318,.324,.236],[-.084,.432,.341],[.087,.573,.377],[.424,.587,.384],[.558,.434,.319]],8,
     talhe(c.base,c.laje,c.fundo,c.corpo,c.fundo,c.corpo,c.base));
   F.em(0,.123,-.271,-.22,0,-s*.081);
   placa(F,c.fundo,0,0,-.074,[[-.415,-.02],[-.36,.284],[.368,.281],[.393,.023],[0,-.234]],.126,.18);
   placa(F,c.linha,0,.023,-.143,los(.157,.196),.034);F.sai();
   for(const d of [-1,1]){
     F.em(.236*d,.213,.366,.033,.211*d,.296*d);
     placa(F,c.laje,0,0,0,[[-.259,.155],[-.213,-.062],[-.049,-.161],[.235,-.081],[.254,.167]],.16,.169);
     placa(F,c.fundo,0,.014,.082,los(.177,.043),.021,0);F.sai();
     for(let n=0;n<2;n++)F.em(.217*d,.382-n*.172,-.319,-.573,0,-.447*d).lofa([[-.121,.144],[.029,.149],[.165,.119],[.309,.027]],6,perfil(c.fundo,c.corpo,c.laje)).sai();
   }
   placa(F,c.base,0,.061,.39,los(.203,.231),.119,.173);
   placa(F,c.linha,0,.061,.453,los(.149,.183),.043);
   placa(F,c.marca,0,.061,.479,los(.076,.111),.024,0);
   // O segundo braço protege o veio do peito ao torcer o corpo.
   F.em(-s*.489,.311,.045,.021,0,s*.193);
   F.lofa([[-.553,.144],[-.38,.181],[-.151,.176],[-.014,.229],[.141,.214],[.173,.15]],7,perfil(c.fundo,c.corpo,c.base,c.laje,c.aresta));
   F.sai();
   F.em(-s*.391,-.096,.263,-.441,-s*.237,s*.728);
   F.lofa([[-.257,.128,.139],[-.186,.171,.18],[-.077,.191,.201],[-.038,.193,.211],[.194,.173,.188],[.246,.106,.164]],7,
     talhe(c.fundo,c.laje,c.linha,c.corpo,c.laje));F.sai();
   // A faixa de pedra sobre os olhos termina em dois veios salientes.
   F.osso(3+i).lofa([[-.332,.168,.171,0,.036],[-.245,.227,.221,0,.063],[-.114,.289,.252],[.054,.304,.267],[.213,.287,.218],[.294,.223,.195,-s*.032,-.04]],8,
      talhe(c.fundo,c.corpo,c.base,c.laje,c.aresta));
   for(const d of [-1,1]){
     F.em(d*.14,.021,.224,-.047,d*.391,d*.266);
     placa(F,tinta,0,-.026,.004,los(.158,.128),.092,.171);
     placa(F,c.marca,0,-.018,.062,[[.109,.032],[.069,-.047],[-.073,-.043],[-.114,.032]],.041,.018);
     bloco(F,c.corpo,0,.085,.08,.329,.127,.13,.03);F.sai();
     F.em(.177*d,-.123,.199,.229,.489*d,.278*d);
     F.lofa([[-.218,.031,.049],[-.113,.097,.103],[.017,.094,.106],[.083,.064,.057]],6,perfil(c.aresta,c.laje,c.fundo));F.sai();
     F.em(d*.172,.187,-.081,-.328,0,-d*(i?.619:.326));prisma(F,c,(s===d?1.024:.619)*(i?.742:.878));F.sai();
   }
   F.em(0,-.054,.271).lofa([[-.104,.066,.055],[.057,.068,.092],[.159,.018,.037]],5,perfil(c.fundo,c.corpo)).sai();
   for(let d=-1;d<=1;d++)F.em(.073*d,-.241,.252,.128,0,.069*d).lofa([[-.154+.041*Math.abs(d),.023,.029],[-.041,.044,.054],[.073,.042,.048]],5,perfil(c.fundo,c.laje)).sai();
   // As bases compactas deixam o anel no chão à vista.
   for(let d=0;d<2;d++){
     F.osso(9+2*i+d);
     F.lofa([[0,.169,.203],[.076,.181,.216],[.23,.164,.177],[.272,.161,.17],[.306,.121,.123],[.551,.183,.184],[.608,.191,.181],[.887,.16,.148],[1.057,.154,.152]],7,
       talhe(c.base,c.corpo,c.laje,c.fundo,c.corpo,c.linha,c.laje,c.base));
     placa(F,c.fundo,0,.543,.147,los(.153,.189),.116,.18);
     placa(F,c.laje,0,.546,.207,los(.117,.131),.049,.12);
   }
   F.osso(5+i);
   F.lofa([[-.148,.234],[.047,.366],[.362,.346],[.527,.265],[.86,.209],[1.12,.205]],8,talhe(c.fundo,c.laje,c.corpo,c.base,c.fundo));
   F.osso(7+i);
   F.lofa([[-.133,.194],[.081,.231],[.247,.309],[.307,.294],[.633,.263],[.712,.266],[.943,.217],[1.118,.186]],8,
      talhe(c.base,c.corpo,c.laje,c.fundo,c.linha,c.corpo,c.fundo));
   F.osso(13+i);
   F.lofa([[-.427,.323,.323],[-.314,.407,.415],[-.216,.414,.42],[.242,.412,.419],[.332,.401,.404],[.398,.311,.323]],8,
      talhe(c.base,c.laje,c.corpo,c.fundo,c.laje));
   discos(F,i,c,false);
   for(let n=-1;n<=1;n++)bloco(F,c.laje,s*.398,.004,n*.227,.172,.568,.199,.041);
   for(let n=0;n<=i;n++)bloco(F,c.marca,s*.489,.027,(n-.5*i)*.454,.026,.321,.063,.004);
   F.osso(16+i);discos(F,i,c,true);
 }
 return F;
}
let borda,relogio;
const tom=B.TOM.x19,entrada=tom.entra;
tom.bordaPedra=P=>{
 const s=P.andar===2&&P.salas.find(s=>s.tipo==='arena');
 if(!s)return borda=null;
 const cargas=[...new Set([...P.cel.values()].flat())].filter(c=>Math.hypot(c.x-s.cx,c.z-s.cz)<s.R+2);
 return borda={id:s.id,planos:s.f.pl,cargas,piso:s.y,rampa:s.plat[0]};
};
tom.entra=function(p,P){
 entrada.call(this,p,P);tom.bordaPedra(P);relogio=p.cen?.batida;
};
class Ancia extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   let {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   // Um aparo pode mudar o estado no mesmo passo em que a chapa acende.
   // Concluir o gesto antes de mostrar a perda de equilíbrio.
   if(relogio){
     if(this.contagem<relogio.turno)this.impacto=t;
     this.contagem=relogio.turno;
   }
   const decorrido=t-this.impacto;
   const aparo=(e.est==='tonto'||e.est==='quebrado')&&decorrido>=0&&decorrido<.242;
   if(aparo){q=decorrido;u=1-su((q-.056)/.186);cai*=1-u;dor*=1-u}
   const golpe=aparo||e.est==='bate'||e.est==='recupera';
   const turno=relogio?Math.max(0,relogio.turno-(golpe?1:0))%2:(e.g?.id==='bate2'||e.g?.id==='onda'?1:0);
   const dupla=e.g?.id==='onda'||e.g?.id==='eco';
   const mostra=e.est==='entra'||e.est==='fase'?su(e.t/.537)*(1-su((e.t-.926)/.581)):0;
   const alto=q<0?su((q+.256)/.256):1;
   const chega=u*alto,desce=u*(q<0?g:1),sobe=u-desce;
   const bate=desce*(1-.721*su((q-.033)/.241));
   this.turno=turno;
   for(let i=0;i<2;i++){
     const s=i?1:-1,ativo=turno===i,levanta=(ativo?1:dupla?.552:.121)*sobe;
     const baixaM=ativo?bate:0,estica=ativo?desce:0;
     const impulso=ativo?chega:0;
     const fim=e.est==='cai'?su((e.t-.143-.067*i)/.531):0;
     const d=.811*s;
     const h=1.539+.027*w*s+.062*v*cos(a*2+s)+.041*lim(baixa,-1,1)+.172*levanta-.387*baixaM-.31*cai-.347*fim;
     const torce=-s*(.112+.143*levanta-.297*baixaM)+.048*vira;
     const frente=.171*baixaM+.079*dor-.058*levanta;
     junta(D,o,i,15,d,h,frente,torce,.047+.296*baixaM-.12*levanta-.127*dor+.309*cai+.523*fim,.12*s*levanta);
     junta(D,o,3+i,i,0,.647,.101,-torce*.737,-.047+.097*baixaM+.049*w+.12*cai+.321*fim);
     for(let n=0;n<2;n++){
       const perna=9+2*i+n,avanca=e.g?.avanca&&e.est==='bate';
       // A 30, 60 ou 120 Hz o avanço termina no primeiro quadro a partir
       // de 0,16 s, em 1/6 s. Fechar os dois ciclos nesse mesmo quadro.
       const fase=avanca?e.t*12:(a/PI+s*.109);
       const passo=(fase+n*.5+1)%1;
       const L=avanca?e.g.avanca/(.16*12):(1.35+1.7*lim(Math.hypot(e.vx||0,e.vz||0)/7.5,0,1))*.5*Math.max(.75,this.guia.m.esc*.9);
       const pe=(avanca?.147:.181*v)*Math.max(0,-sin(passo*2*PI));
       const passoZ=(avanca?1:lim(v*3.21,0,1))*(passo<.5?.25-passo:passo-.75)*L/this.m.esc;
       const desloca=passoZ+(avanca?(n?1:-1)*.25*L/this.m.esc:0);
       junta(D,o,perna,15,d+(n?1:-1)*.195,pe,desloca-.023,0,0,0,1,(h-.284-pe),1);
       for(let j=0;j<3;j++)D[o+12*perna+1+4*j]-=D[o+182+4*j]*desloca;
     }
     const A=ponto(D,o,i,.566*s,.335,0);
     const M=[s*(1.713+.036*w+.184*levanta-.406*baixaM+.106*dor),1.051+.093*w+.126*v*sin(a)*s+.062*dor-.269*cai,
      .872+.077*v*cos(a)*s+.148*impulso+.119*baixaM+.187*levanta+.143*cai+.328*fim+.099*mostra];
     M[1]+=2.031*levanta+.633*mostra+(ativo?.391*impulso:.169*desce);
     M[1]+=(baixaM+fim)*(.427-M[1]);
     const C=[s*(1.881+.229*levanta+.119*impulso-.07*baixaM),.514*(M[1]+A[1])-.065+.078*levanta+(ativo?.136:-.157)*levanta,(M[2]+A[2])*.212-.224+.166*impulso];
     entre(D,o,5+i,15,A,C);entre(D,o,7+i,15,C,M);
     junta(D,o,13+i,15,...M,-s*.145,.16*levanta-.134*dor,.151*s*levanta);
     const luz=ativo?(e.est==='carrega'?u*.957+.032*sin(19*t):estica):0;
     junta(D,o,16+i,13+i,0,0,-.541*(1-luz));
   }
   junta(D,o,2,15,0,2.041,.102);
   if(borda&&e.sala===borda.id){
     recolher(D,o,x,z);
     sustentar(D,o,y,x,z);
   }
 }
}
modelo('x19_chefe',Ancia,1.135,2.937,.207,dupla);

// Recolher a largura da passada junto à mureta. Só a matriz do desenho é
// afetada, sem tocar no ponto de luta, no chão, nos golpes ou no guincho.
let casco;
function recolher(D,o,x,z){
 const limites=[];
 for(const f of borda.planos){
   const d=f.d-f.nx*x-f.nz*z-.254;
   if(d<3.213)limites.push([f.nx,f.nz,d]);
 }
 for(const c of borda.cargas)if(!c.fora){
   const X=c.x-x,Z=c.z-z,r=Math.hypot(X,Z);
   if(r-c.r<3.213&&r>.01)limites.push([X/r,Z/r,r-c.r]);
 }
 if(!limites.length)return;
 if(!casco){
   const F=dupla(),mapa=new Map();
   for(let i=0;i<F.p.length;i+=3){
     const v=[F.a[i*4/3]*12,...F.p.slice(i,i+3)];
     mapa.set(v.join(),v);
   }
   casco=Float32Array.from([...mapa.values()].flat());
 }
 for(let vez=0;vez<4;vez++){
   let move=false;
   for(const [a,b,d] of limites){
     let frente=0;
     for(let i=0;i<casco.length;i+=4){
       const l=o+casco[i],u=casco[i+1],v=casco[i+2],w=casco[i+3];
       const X=D[l]*u+D[l+1]*v+D[l+2]*w+D[l+3]-x;
       const Z=D[l+8]*u+D[l+9]*v+D[l+10]*w+D[l+11]-z;
       frente=Math.max(frente,a*X+b*Z);
     }
     if(frente<=d-.014)continue;
     move=true;
     const recuo=vez===0?Math.min(.674,(frente-d+.014)*.664):0;
     const peso=1-(d-.014+recuo)/frente;
     for(let l=o;l<o+216;l+=12)for(let n=0;n<4;n++){
       const j=l+n,c=n===3;
       const p=((D[j]-(c?x:0))*a+(D[j+8]-(c?z:0))*b)*peso+(c?recuo:0);
       D[j]-=a*p;D[j+8]-=b*p;
     }
   }
   if(!move)return;
 }
}
// A plataforma sobe 45 cm em 1,40 m. Ajustar cada sola e a face inferior
// do punho à altura real da rampa. Joelho e cotovelo acompanham o ajuste.
function sustentar(D,o,y,x,z){
 const r=borda.rampa;
 if(!r)return;
 const dist=B.geo.sd(r.f,x,z);
 if(dist<-3.2||dist>r.rampa+3.2)return;
 for(let n=9;n<=14;n++){
   const b=o+n*12,pe=n<13,m=pe?7:8,a=pe?.169:.323,c=pe?.203:.323;
   let dz=-10;
   for(let j=0;j<m;j++){
     const ang=2*PI*(j+.5)/m,xx=sin(ang),zz=cos(ang);
     const u=a*Math.sign(xx)*Math.pow(Math.abs(xx),2/4.7);
     const w=c*Math.sign(zz)*Math.pow(Math.abs(zz),2/4.7);
     const v=pe?0:-.427;
     const X=D[b]*u+D[b+1]*v+D[b+2]*w+D[b+3];
     const Z=D[b+8]*u+D[b+9]*v+D[b+10]*w+D[b+11];
     const altura=borda.piso+r.h*lim(1-B.geo.sd(r.f,X,Z)/r.rampa,0,1);
     dz=Math.max(dz,altura-y);
   }
   if(pe){
     D[b+7]+=dz;D[b+5]-=dz;
   }else{
     const peso=su((1.089-(D[b+7]-y))/.526);
     D[b+7]+=dz*peso;D[b+7+36]+=dz*peso;D[b+5-72]+=dz*peso;
   }
 }
}
})(window.BT);
