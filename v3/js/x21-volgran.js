// X21 · Forja dividida. Volgranndur, cidade das cinco ordens.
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
  Object.assign(T,{rig,tema:'nordico',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();

const preto=['171724'],aco=['485970',.54],ferro=['26384c',.41],prata=['c3dfe6',.49],bronze=['af5524',.43],ouro=['ffb345',.55,.14],
  luz=['fff789',0,1.15],lua=['52f9fb',0,1.2],osso=['eee6bd'],cinza=['a4b4a3'],tecido=['e74625'],forro=['822725'],botina=['33242a'],couro=['6e3b2a'];
const talhe=(...cs)=>({e:4.1,cores:i=>cs[i]});
function lanterna(F){
 F.em(0,0,0,H).lofa([[-.061,.095],[.007,.105],[.017,.089],[.06,.094],[.075,.077],[.076,.063],[.089,.051],[.093,.028]],10,
  perfil(ferro,aco,bronze,ouro,preto,luz,luz)).sai();
}
// A viseira de mina pende de lado. A mandíbula se perde no lenço.
// Os três turnos trazem a mesma luva de cinzel em aço mestiço.
function mineiro(){
 const F=new Forma(2110);
 F.osso(0).lofa([[-.122,.219,.163],[-.071,.24,.194],[.019,.214,.175],[.071,.217,.172],[.104,.18,.149]],8,perfil(botina,forro,couro,ouro));
 bloco(F,bronze,.019,.04,.17,.154,.115,.048,.011);placa(F,lua,.019,.04,.196,los(.039,.041),.013);
 F.osso(1).lofa([[.007,.178,.141],[.091,.197,.148],[.265,.268,.174],[.397,.233,.15],[.453,.125,.112]],8,perfil(botina,tecido,tecido,forro));
 for(const s of [-1,1]){
   F.cor(...couro).curva([[s*.149,.018,.103],[s*.161,.21,.156],[s*.184,.363,.146],[s*.185,.422,-.032],[s*.15,.162,-.144],[s*.121,.014,-.121]],.039,5);
   F.em(.184*s,.279,.143,0,s*.439,-s*.058).cor(...ouro).caixa(.087,.069,.026,.005).sai();
 }
 F.lofa([[.312,.173,.179,0,.059],[.36,.226,.219,0,.072],[.415,.255,.245,0,.044],[.478,.22,.222,0,.032]],9,perfil(forro,tecido,forro));
 F.em(-.139,.298,-.188,-.308,-.31,.21).lofa([[-.28,.066,.023,-.057],[-.21,.115,.031],[-.174,.114,.032],[.108,.069,.033]],6,perfil(forro,ouro,tecido)).sai();
 F.osso(2).lofa([[-.131,.126,.123,0,.071],[-.091,.162,.136,0,.083],[-.052,.16,.15,0,.064],[.046,.24,.19,0,.029],[.135,.236,.204],[.187,.196,.19]],10,perfil(cinza,preto,osso,osso,cinza));
 placa(F,preto,0,.004,.219,[[-.041,-.016],[0,.041],[.041,-.016],[0,-.009]],.019,0);
 placa(F,preto,0,-.062,.221,[[-.144,.033],[.14,.026],[.096,-.036],[-.083,-.029]],.045,.04);
 for(let i=-2;i<=2;i++)bloco(F,osso,i*.039,-.046,.246-.002*i*i,.031,i===1?.023:.046,.027);
 for(const s of [-1,1]){
   F.em(s*.112,.07,.195,.015,s*.31,s*.224);
   F.cor(...preto).bola(.11,.081,.052,7,4,{liso:0});
   F.cor(...lua).em(0,0,.051).bola(.053,.026,.017,7,4,{liso:0}).sai();
   bloco(F,cinza,0,.056,.027,.191,.042,.048,.008); F.sai();
   F.em(.216*s,-.013,.009,.125,.091*s,-.19*s);
   F.lofa([[-.235,.012,.018],[-.169,.048,.037],[-.125,.053,.053],[-.086,.054,.051],[.111,.089,.099]],6,perfil(ferro,aco,ouro,ferro));F.sai();
 }
 F.em(0,.161,.005,.062,0,-.123);
 F.lofa([[-.039,.258,.24],[-.023,.313,.326,0,.042],[.004,.324,.331,0,.036],[.024,.269,.242],[.069,.27,.239],[.168,.213,.188],[.215,.112,.104]],10,perfil(ferro,bronze,ouro,forro,tecido,tecido));
 F.cor(...bronze).curva([[0,.036,-.234],[0,.165,-.19],[0,.218,-.091],[0,.229,.112],[0,.157,.203],[0,.054,.247]],.024,6);
 F.em(0,.102,.233);lanterna(F);F.sai().sai();
 for(const s of [-1,1]){
   const j=s<0?3:6,k=s<0?9:11;
   F.osso(k).lofa([[-.15,.108],[.16,.124],[.756,.085],[.874,.096],[1.091,.081]],7,perfil(botina,aco,ferro,couro));
   F.osso(k+1).lofa([[-.168,.084],[.103,.111],[.214,.103],[.318,.085],[.432,.107],[.808,.087],[1.051,.105]],7,perfil(aco,ferro,cinza,bronze,couro,botina));
   F.osso(s<0?16:17).lofa([[0,.102,.158,0,.053],[.039,.123,.193,0,.058],[.108,.11,.18,0,.049],[.157,.102,.109,0,.017]],8,talhe(botina,couro,aco));
   F.osso(j).lofa([[-.164,.111],[.043,.153],[.265,.141],[.357,.134],[.41,.11],[.594,.104],[.661,.072],[1.076,.059]],8,perfil(ferro,aco,bronze,ouro,tecido,forro,cinza));
   F.osso(j+1).lofa([[-.138,.067],[.295,.059],[.366,.106],[.471,.11],[.702,.091],[.823,.096],[1.08,.079]],7,perfil(osso,bronze,ouro,couro,botina,aco));
   F.osso(s<0?13:14).em(0,0,0,H).lofa([[-.091,.088,.078],[-.048,.109,.094],[.093,.09,.064],[.122,.08,.054]],7,talhe(ferro,botina,couro)).sai();
   for(let i=-1;i<=1;i++){
      F.cor(...osso).curva([[i*.068,.012,.052],[i*.081,.003,.132],[i*.094,-.039,.209-.034*Math.abs(i)],[i*.087,-.089,.227-.041*Math.abs(i)]],[.036,.032,.023,.009],5);
   }
   F.cor(...cinza).curva([[-s*.063,-.009,.014],[-s*.122,-.067,.08],[-s*.11,-.101,.143]],[.051,.034,.019],5);
 }
 F.osso(13).em(0,.059,-.083,H);
 F.lofa([[-.087,.076,.036],[.059,.116,.074],[.118,.099,.064],[.146,.088,.043]],6,perfil(ferro,bronze,ouro));
 F.cor(...aco).fio([[.114,-.073,.073,.093],[.364,-.083,.082,.069],[.578,-.078,.047,.037],[.649,-.067,.024,.001]]);
 F.cor(...prata).fio([[.12,.055,.087,.046],[.354,.068,.121,.06],[.569,.037,.091,.029],[.653,.007,.024,.001]]);
 F.cor(...lua).fio([[.142,-.021,.024,.108],[.366,-.026,.027,.084],[.563,-.031,-.009,.036]]);
 F.sai();return F;
}
class Calor extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const alto=this.tipo==='x21_t5',corte=this.tipo==='x21_t2';
   const arma=u*(1-g),bate=u*g,solta=bate*r,curso=bate-.57*solta;
   const giro=.107*v*cos(a)+.087*lim(vira,-1,1)+(corte?-.642*arma+.446*bate+.275*solta:-.244*arma+.3*bate);
   const h=.684+.046*lim(baixa,-1,1)+.019*w+.031*v*cos(2*a)+.059*arma-.096*curso-.226*cai;
   andar(D,o,giro*.53,h,a,v,u,0,.182);
   junta(D,o,1,15,0,h,.097*curso,giro,.24+.117*lim(inclina,-1,1)+.107*curso-.367*dor+.33*cai,.067*gira);
   junta(D,o,2,1,0,.476,.118,-.684*giro,-.199+.056*w-.136*dor-.106*arma+.174*cai,-.084+.04*w);
   const dist=((e.q?.dist||1.6)-.285+.299*su((q+.011)/.011))/this.m.esc;
   for(const s of [-1,1]){
     const j=s<0?3:6,A=ponto(D,o,1,.264*s,.34,.012),ativo=s<0;
     const X=ativo?-.456-(alto?.097:.28)*arma+.383*bate+.49*solta-.291*arma*g*3:.449+.164*arma+.197*bate+.139*dor;
     const Y=.898+.057*v*sin(a)*s+.043*w-.259*cai+.176*dor+(ativo?(alto?.786:.244)*arma+(alto?-.206:-.042)*bate-.135*solta:.226*arma-.299*bate);
     const Z=.519+.142*v*cos(a)*s+(ativo?-(alto?.734:.411)*arma+curso*(dist-.569-.519):.134*arma-.461*bate);
     const M=[X,Y,Z],C=[s*(.436+.179*arma),.49*(A[1]+Y)-.181+.201*arma,.459*(A[2]+Z)-.163+.161*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,ativo?13:14,15,...M,ativo?-.393-(alto?.526:.93)*arma+.534*bate+.818*solta:.162-.37*arma,
       ativo?.338-(alto?2.54:.64)*arma-.282*bate+.274*solta:.099+.068*w+.513*bate,ativo?-.217-.51*arma+.246*bate:-.42);
   }
 }
}
modelo('x21_t0',Calor,.837,1.55,.027,mineiro);
modelo('x21_t2',Calor,1.091,1.55,.027,null,'x21_t0',{e74625:'2195ac','822725':'153b67','52f9fb':'9dffa1'});
modelo('x21_t5',Calor,1.477,1.55,.027,null,'x21_t0',{e74625:'ffac25','822725':'b64419','52f9fb':'f24729','fff789':'fffda1','485970':'52676f'});
// Baú de pedra. A mão direita é uma pinça de cremalheira. A esquerda
// é um contrapeso de roda. O lançador de cavilhas corre junto da tampa.
const pedra=['268588'],aresta=['81d8c5'],fundo=['175366'],brasa=['ff7219',.12,.56],glifo=['ffef79',0,1.14];
function eixo(F,c,x,y,z,r,d,ang=0){
 F.em(x,y,z,H,ang).lofa([[-d*.5,r*.89],[-d*.35,r],[d*.24,r],[d*.5,r*.84]],8,perfil(ferro,c,ouro)).sai();
}
function marca(F,c,k){
 F.em(0,0,0,0,0,0,k);
 for(const s of [-1,1])F.cor(...c).curva([[.052*s,.029*s],[.149*s,.101*s],[.008*s,.253*s],[-.124*s,.119*s]].map(a=>[...a,0]),.032,4);
 F.sai();
}
function gaveta(){
 const F=new Forma(2111);
 F.osso(0).lofa([[-.143,.309,.242],[-.091,.36,.258],[.051,.354,.241],[.126,.281,.246]],8,talhe(ferro,bronze,aco));
 F.osso(1).lofa([[-.301,.383,.291],[-.239,.447,.31],[-.177,.446,.319],[.049,.427,.304],[.113,.449,.324],[.158,.426,.316]],8,
  talhe(ouro,bronze,pedra,fundo,ferro));
 F.osso(2).lofa([[-.067,.45,.341],[-.003,.43,.332],[.138,.441,.331],[.289,.358,.252],[.344,.306,.22]],8,
  talhe(preto,ferro,pedra,aresta));
 for(const s of [-1,1]){
   F.osso(1);
   bloco(F,couro,s*.297,-.081,.298,.084,.32,.047,.008);
   bloco(F,bronze,s*.297,-.121,.329,.121,.083,.035,.005);
   F.osso(2);
   F.cor(...bronze).curva([[s*.289,.002,.322],[s*.289,.126,.321],[s*.289,.307,.197],[s*.289,.314,-.176],[s*.289,.119,-.312],[s*.289,.026,-.314]],.041,6);
   F.em(s*.193,.024,.317,0,s*.088,s*.22);
    {
     placa(F,preto,0,0,0,los(.146,.091),.072);
     placa(F,glifo,0,-.004,.032,[[-.101,.039],[.107,.033],[.061,-.026],[-.076,-.024]],.023,.082);
   }
   F.sai();
 }
 F.osso(1);
 placa(F,ferro,0,-.048,.313,los(.21,.198),.099,.22);
 placa(F,bronze,0,-.048,.361,los(.168,.159),.042,.128);
 F.em(0,-.048,.388);marca(F,brasa,.503);F.sai();
 for(let i=0;i<3;i++) {
   bloco(F,ferro,(i-1)*.156,-.053,-.308,.105,.256,.066,.009);
   bloco(F,brasa,(i-1)*.156,-.043,-.345,.048,.138,.022);
 }
 F.osso(14).lofa([[-.247,.144],[.019,.132],[.151,.108],[.164,.138],[.218,.132],[.246,.106],[.239,.065],[.221,.063]],8,
  perfil(ferro,aco,ouro,bronze,ouro,preto,glifo));
 for(const s of [-1,1]){
   const j=s<0?3:6,k=s<0?9:11;
   F.osso(k).lofa([[-.044,.131],[.21,.146],[.26,.124],[.849,.089],[1.137,.117]],6,perfil(ferro,bronze,aco,ferro));
   F.osso(k+1).lofa([[-.194,.144],[.043,.159],[.219,.147],[.791,.114],[1.076,.113]],7,perfil(fundo,pedra,bronze,aco));
   F.osso(s<0?16:17).lofa([[0,.148,.212,0,.071],[.069,.177,.239,0,.051],[.149,.171,.21,0,.053],[.212,.133,.137]],8,talhe(ferro,bronze,pedra));
   F.osso(j).lofa([[-.139,.156],[.219,.166],[.296,.137],[.62,.121],[.701,.131],[1.109,.113]],7,perfil(ferro,ouro,aco,bronze,ferro));
   F.osso(j+1).lofa([[-.061,.128],[.148,.169],[.208,.171],[.358,.156],[.385,.167],[.413,.153],[.491,.148],[.521,.157],[.559,.14],[.637,.119],[.688,.133],[.851,.121],[1.011,.094]],8,perfil(ferro,pedra,bronze,ferro,ouro,bronze,ferro,ouro,bronze,ouro,ferro,prata));
   F.osso(13);
   F.em(0,s*.161,.151,0,H);
   placa(F,bronze,0,0,0,[[-.336,.058*s],[-.108,.144*s],[.141,.104*s],[.21,-.022*s],[.043,-.056*s],[-.301,-.077*s]],.194,.112);
   placa(F,prata,0,0,.004,[[-.331,.056*s],[-.21,.09*s],[-.186,-.016*s],[-.316,-.114*s]],.201,.061);
   placa(F,ferro,-.195,.036*s,.102,los(.028,.028),.021,.23);
   F.sai();
 }
 F.osso(13);eixo(F,aco,0,0,.021,.201,.321,H);
 F.em(-.169,0,.021,0,-H);marca(F,glifo,.531);F.sai();
 F.osso(8);
 for(let i=0;i<6;i++)F.cor(...bronze).em(0,0,0,0,0,i*PI/3).em(0,.208,0).caixa(.117,.124,.123,.009).sai().sai();
 {eixo(F,pedra,0,0,0,.237,.19);eixo(F,ferro,0,0,.121,.145,.103);eixo(F,brasa,0,0,.182,.091,.036)}
 return F;
}
class Carga extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const tiro=this.tipo==='x21_t3',muro=this.tipo==='x21_t4';
   const prepara=u*(1-g),bate=u*g,volta=r*bate,curso=bate-.694*volta;
   const giro=.096*v*cos(a)+.065*lim(vira,-1,1)+(tiro?0:-.372*prepara+.258*bate);
   const h=.627+.033*lim(baixa,-1,1)+.019*w+.028*v*cos(2*a)+.071*prepara-.104*curso-.171*cai;
   andar(D,o,giro*.38,h,a,v,u,0,.251);
   junta(D,o,1,15,0,h+.278,.079*curso,giro,.045+.07*lim(inclina,-1,1)+.112*curso-.329*dor+.366*cai,.062*gira);
   junta(D,o,2,1,0,.159,.012,0,-.024-.075*prepara-.163*dor-.031*w);
   const alto=tiro?u:0,P=ponto(D,o,2,0,.261,.287),R=1/this.m.esc;
   junta(D,o,14,15,P[0]*(1-alto),P[1]*(1-alto)+1.35*R*alto,P[2]*(1-alto)+(.7*R-.25-.127*su(q/.041)*curso)*alto,giro*(1-alto),H-.084*(1-alto));
   for(const s of [-1,1]){
     const ativo=s<0&&!tiro,j=s<0?3:6,A=ponto(D,o,1,.393*s,.012,0);
     const alvo=((e.q?.dist||2)-.41+.425*su((q+.009)/.009))*R-.473;
     const X=s*(.715+.043*w+.14*dor)+(ativo?-.069*prepara+.69*curso-.41*prepara*g*3:s>0?.108*u:0);
     const Y=.782+.051*v*sin(a)*s+.03*w-.229*cai+.199*dor+(ativo?.328*prepara+.093*bate:tiro?.129*u:.166*prepara-.161*bate);
     const Z=.39+.11*v*cos(a)*s+(ativo?-.448*prepara+(alvo-.39)*curso+(muro?.054*prepara*g:0):tiro?.073*u:-.378*bate+.143*prepara);
     const M=[X,Y,Z],C=[s*(.727+.298*prepara),.48*(A[1]+Y)-.114+.169*prepara,.437*(A[2]+Z)-.172+.286*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:8,15,...M,s<0?-.243-.671*prepara+.259*bate:.314,s<0?.216-.851*prepara-.207*bate:.213,s<0?(muro?1.537:.094)+.389*prepara:.137*t+.291*u);
   }
 }
}
modelo('x21_t1',Carga,1.085,1.61,.034,gaveta);
modelo('x21_t3',Carga,1.051,1.61,.034,null,'x21_t1',{'268588':'d54824','175366':'802c23','81d8c5':'fd9262','ff7219':'ffea75',ffef79:'ff9456'});
modelo('x21_t4',Carga,1.212,1.61,.034,null,'x21_t1',{'268588':'64788c','175366':'2c414b','81d8c5':'cbd6db','ff7219':'54c8ea',ffef79:'79f6ff'});
// O troll continua sendo o mesmo Breu de Drûmhuldar. Pedra úmida,
// gelo azulado e musgo mais vivo nas partes baixas da galeria.
const galeria=TIPOS.x19_o2;
class Galeria extends galeria.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   if(e.g?.id!=='varrida')return;
   const {u,g,r,v,a,w,vira,inclina,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const av=u*g;
   if(!av)return;
   const rec=r*av,puxa=u-av,curso=av-.63*rec;
   const giro=.154*lim(vira,-1,1)+.108*v*cos(a)-.669*puxa+.796*av+.137*rec;
   const h=ponto(D,o,0,0,0,0)[1];
   junta(D,o,1,15,-.083*av,h,.249*curso,giro,.338+.101*lim(inclina,-1,1)+.318*curso-.338*puxa,.08*gira);
   junta(D,o,2,1,0,.547,.381,-.71*giro,-.317-.216*curso+.166*puxa+.057*w);
   for(const s of [-1,1]){
    const j=s<0?3:6,A=ponto(D,o,1,.461*s,.517,.026),M=ponto(D,o,s<0?13:14,0,0,0);
    const C=ponto(D,o,j+1,0,0,0);
    if(s<0){
      C[0]+=.274*av;C[1]-=.207*av;
      C[2]+=(.49*(A[2]+M[2])-C[2])*av;
    }
    entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
   }
 }
}
Object.assign(TIPOS.x21_o2,{
   base:'x19_o2',tema:'nordico',rig:Galeria,m:{...galeria.m},
   faz:()=>galeria.fazPele({'738492':'537d9a','43516a':'2b5069','8ca59e':'93bfcd','698090':'458388',
     '61704a':'3c7952',b9c861:'aad94a','334052':'193349','352c43':'1a3141','97ffb9':'ffe46a',dcd4ad:'ffd590'})
});
// Guarda da galeria lacrada. As placas dos ombros carregam as duas
// metades da antiga patente, com os extremos quebrados para dentro.
const antigo=['403a38',.37],laje=['a7835e',.21],vinho=['872422',.26],runa=['ff4b13',0,.85],faisca=['ffcf76',0,.98];
function sentinela(){
 const F=new Forma(2121);
 F.osso(0).lofa([[-.159,.238,.162],[-.068,.314,.204],[.022,.287,.22],[.079,.218,.201]],8,talhe(ferro,bronze,ouro));
 F.osso(1).lofa([[-.013,.219,.181],[.106,.249,.191],[.227,.299,.234],[.282,.346,.247],[.524,.38,.271],[.582,.301,.214]],8,talhe(antigo,ferro,bronze,vinho,antigo));
 placa(F,ferro,0,.194,.214,los(.225,.218),.111);
 placa(F,runa,0,.194,.266,los(.163,.131),.045);
 placa(F,preto,0,.194,.289,los(.061,.094),.027);
 for(const s of [-1,1]){
   F.em(.441*s,.469,.027,-.065,.16*s,-.081*s);
   const poli=a=>a.map(([x,y])=>[s*x,y]);
   placa(F,antigo,0,0,0,poli([[-.315,.109],[-.1,.198],[.398,.253],[.273,-.039],[.053,-.214],[-.263,-.131]]),.486,.197);
   placa(F,laje,0,.013,.221,poli([[-.272,.063],[-.169,.154],[.344,.233],[.219,-.051],[.061,-.171],[-.257,-.104]]),.116,.138);
   placa(F,bronze,0,.077,.279,poli([[-.224,.039],[.318,.105],[.268,.048],[-.204,-.013]]),.023,.098);
   F.cor(...runa).curva(poli([[-.179,.034],[-.091,.066]]).map(([x,y])=>[x,y,.307]),.029,5);
   F.cor(...runa).curva(poli([[-.021,.091],[.083,.124],[.126,.101],[.055,-.074],[.017,-.084],[-.041,-.062]]).map(([x,y],i)=>[x,y,.307+.004*sin(2*i)]),.029,5);
   F.cor(...preto).curva(poli([[-.094,.151],[-.048,.071],[-.109,.015],[-.071,-.066],[-.113,-.125]]).map(([x,y],i)=>[x,y,.309+.003*cos(i)]),.022,4);
   F.em(.208*s,.16,-.051,-.423,.082*s,-.63*s).lofa([[-.093,.12],[.067,.123],[.132,.086],[.279,.009]],6,perfil(ouro,bronze,osso)).sai().sai();
   F.em(.22*s,.391,-.209,-.907,0,-.493*s).lofa([[-.087,.124],[.093,.189],[.297,.121],[.541,.005]],6,perfil(ferro,vinho,bronze)).sai();
 }
 F.osso(2).lofa([[-.177,.169,.167,0,.021],[-.048,.25,.216],[.069,.253,.243],[.186,.199,.23],[.238,.149,.156]],8,talhe(ferro,antigo,bronze,laje));
 F.em(0,-.038,.216,H).lofa([[-.079,.164,.143],[.014,.176,.131],[.181,.131,.107],[.21,.115,.087]],7,talhe(ferro,laje,antigo)).sai();
 placa(F,preto,0,-.017,.419,[[-.112,.036],[.105,.042],[0,-.058]],.051,.242);
 placa(F,preto,0,-.112,.32,los(.161,.064),.169);
 placa(F,bronze,0,-.167,.231,[[-.143,.044],[.154,.048],[.078,-.078],[-.073,-.067]],.293,.26);
 placa(F,ouro,0,.156,.223,los(.089,.134),.068,.17);
 placa(F,runa,0,.156,.259,los(.043,.086),.024,.18);
 for(const s of [-1,1]){
   F.osso(2).em(.166*s,.058,.197,.037,.572*s,.391*s);
   placa(F,preto,0,0,0,los(.15,.086),.077);
   placa(F,runa,0,.007,.039,los(.129,.054),.026);
   placa(F,faisca,0,.004,.051,los(.055,.048),.021);
   bloco(F,laje,0,.078,.027,.305,.073,.107,.009);
   F.sai();
   F.em(.161*s,.144,-.011,-.26,.03*s,-.461*s).lofa([[-.076,.091,.111],[.091,.131,.09],[.184,.079,.072],[.369,.004,.004,.019*s,-.044]],5,perfil(antigo,vinho,bronze));
   placa(F,runa,0,.151,.069,[[-.053,-.048],[.049,-.048],[0,.121]],.018,.04); F.sai();
   F.em(s*.137,-.106,.312,-.133,0,s*.064).lofa([[-.112,.003],[.021,.049],[.087,.062]],6,perfil(osso,ouro)).sai();
   const j=s<0?3:6,k=s<0?9:11;
   F.osso(k).lofa([[-.126,.106],[.223,.135],[.702,.105],[.871,.127],[1.132,.109]],7,talhe(ferro,antigo,bronze,ferro));
   F.osso(k+1).lofa([[-.173,.116],[.131,.133],[.213,.161],[.429,.131],[.77,.103],[.879,.114],[1.091,.107]],7,perfil(ferro,ouro,laje,antigo,runa,ferro));
   F.osso(s<0?16:17).lofa([[0,.129,.181,0,.084],[.051,.146,.212,0,.061],[.108,.143,.199,0,.042],[.191,.117,.143]],7,talhe(ferro,bronze,antigo));
   for(let i=-1;i<2;i++)F.em(i*.084,.067,.211,H+.158,i*.199).lofa([[-.075,.053],[.013,.061],[.119,.006]],5,perfil(ferro,osso)).sai();
   F.osso(j).lofa([[-.18,.119],[.046,.152],[.579,.112],[.831,.12],[1.113,.106]],7,perfil(antigo,ferro,bronze,ferro));
   F.osso(j+1).lofa([[-.1,.102],[.153,.161],[.201,.171],[.414,.146],[.759,.114],[.873,.122],[1.091,.109]],7,talhe(ferro,ouro,vinho,antigo,bronze,ferro));
   F.osso(s<0?13:14).lofa([[-.146,.089],[-.021,.148],[.083,.131],[.114,.088]],7,talhe(ferro,antigo,bronze));
   for(let i=-1;i<2;i++){
     F.em(i*.078,0,.069,H-.018,i*.031);
     F.lofa([[-.073,.042,.082],[.044,.052,.104],[.149,.039,.093],[.214,.036,.089]],6,perfil(antigo,bronze,ouro));
     const L=i===0?.965:.671;
     F.cor(...prata).fio([[.154,-.05,.05,.077],[.387,-.041,.045,.131],[L*.764,-.016,.027,.091],[L,-.004,.004,.002]]);
     F.cor(...runa).fio([[.197,-.021,.026,.102],[.425,-.02,.026,.142],[L*.76,-.004,.012,.096],[L*.92,-.001,.002,.018]]);
     F.sai();
   }
 }
 return F;
}
class Patente extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,duplo=id==='cruz',alto=id==='tres',segundo=id==='dois',salto=id==='saque';
   const arma=u*(1-g),bate=u*g,rec=r*bate,curso=bate-.604*rec,sinal=segundo?-1:1;
   const giro=.132*lim(vira,-1,1)+.093*cos(a)*v+(duplo?0:sinal*(-.577*arma+.42*bate+.237*rec));
   const h=.744+.036*w+.067*lim(baixa,-1,1)+.022*v*cos(2*a)-(salto?.178:.087)*arma-.082*curso-.266*cai;
   andar(D,o,giro*.38,h,a,v,u,0,.246);
   junta(D,o,1,15,0,h,.132*curso,giro,.208+.106*lim(inclina,-1,1)-.325*dor+.214*cai+.19*curso,.08*gira);
   junta(D,o,2,1,0,.537,.296,-.836*giro,-.278+.054*w-.125*curso+.176*cai);
   for(const s of [-1,1]){
     const j=s<0?3:6,A=ponto(D,o,1,.494*s,.361,.011),l=duplo||s===-sinal;
     const M=[s*(.772+.042*w+(alto?.527:.294)*arma+.886*arma*g+.081*dor+(l?duplo?.374*bate:-.397*curso:.107*bate)),
       .71+.078*v*cos(a)*s+.034*w-.212*cai+.139*dor+(l?(alto?.86:salto?-.175:.461)*arma+.158*curso:-.166*arma),
       .349+.11*v*sin(a)*s+(l?-.37*arma+(duplo?.087:.892)*bate-.323*rec:-.617*bate)];
     const C=[s*(.72+(alto?.63:.38)*arma+.159*curso),.495*(A[1]+M[1])-.19+.103*arma,.46*(A[2]+M[2])-.197+.118*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,s*(.385+(l?.872*arma+(duplo?1.165*bate:-.559*bate-1.146*rec):.141*bate)),
       .427-(l?(alto?1.808:.627)*arma+.365*bate:.08*arma)+.07*w-.186*cai,.086*s+(alto?.113:.85)*u*s);
   }
 }
}
modelo('x21_o1',Patente,1.082,1.331,.034,sentinela);
// Elemental de Calha. Um só veio de vapor prende a massa incandescente ao chão.
// Núcleo giratório de pressão, com aros de cobre derretido.
const magma=['fd4515',.09,.54],crosta=['522833'],basalto=['272634'],vapor=['ffc080',0,.26];
function chama(F,s,k){
 F.em(0,0,0,-.09,s*.18,-s*.18,k).lofa([[-.15,.102,.072],[.039,.174,.134],[.185,.129,.124,-.019*s],[.278,.068,.075,.084*s,-.039],[.439,.003,.003,-.016*s,-.156]],6,
 perfil(magma,ouro,faisca,vapor)).sai();
}
function calha(){
 const F=new Forma(2130);
 F.osso(0).lofa([[0,.28,.222],[.098,.21,.18],[.174,.139,.131],[.282,.252,.199],[.597,.39,.254],[.784,.317,.243]],9,perfil(crosta,magma,brasa,crosta,magma));
 for(let i=0;i<5;i++){
   F.em(0,0,0,0,i*2*PI/5);
   F.cor(i%2?'ad361e':'f88c29',.19,.18).curva([[0,.081,.232],[.127,.19,.122],[.141,.327,-.138],[.107,.538,-.175]],[.081,.054,.087,.065],5);F.sai();
 }
 F.osso(1).lofa([[-.307,.276,.231],[-.196,.411,.277],[.112,.533,.361],[.251,.417,.319],[.32,.249,.231]],9,perfil(crosta,basalto,crosta,magma));
 for(const s of [-1,1]){
   F.em(.411*s,.136,.022,-.117,.094*s,-.421*s);
   F.lofa([[-.21,.13],[-.09,.226],[.042,.211],[.089,.224],[.241,.173],[.422,.009,.014,.082*s,-.104]],6,perfil(basalto,crosta,magma,basalto,crosta));
   F.em(0,.241,.021);chama(F,s,.809);F.sai().sai();
   F.em(.149*s,.13,-.299,-.618,.231*s,-.262*s);
   F.lofa([[-.154,.113],[.198,.109],[.217,.148],[.304,.14],[.33,.078]],8,perfil(basalto,ouro,bronze,magma));
   F.em(0,.339,0);chama(F,s,.781);F.sai().sai();
 }
 F.osso(5).em(0,0,0,H);
 F.lofa([[-.103,.295],[-.047,.351],[.021,.361],[.061,.352],[.101,.297],[.103,.247],[.092,.222],[.043,.208]],14,
   {t0:0,t1:0,...perfil(basalto,bronze,magma,bronze,ouro,magma,crosta)});
 F.lofa([[-.069,.239],[.021,.229],[.117,.182],[.154,.077],[.159,.023]],10,perfil(crosta,magma,brasa,luz));F.sai();
 for(let i=0;i<6;i++)F.em(0,0,0,0,0,PI*i/3).em(0,.287,.083).cor(...faisca).caixa(.039,.074,.042,.006).sai().sai();
 F.osso(2).lofa([[-.152,.149,.131],[-.078,.236,.182],[.074,.241,.181],[.132,.207,.146],[.216,.106,.084]],8,talhe(basalto,preto,magma,brasa));
 for(const s of [-1,1]){
   F.em(s*.117,.023,.167,.021,.275*s,.228*s);
   placa(F,luz,0,0,0,los(.097,.046),.052);
   placa(F,crosta,0,.056,.003,los(.144,.049),.083);F.sai();
   F.em(s*.129,.148,0,-.11,0,-.466*s);chama(F,s,.829);F.sai();
 }
 F.em(0,.181,0);chama(F,1,1.016);F.sai();
 for(const s of [-1,1]){
   const j=s<0?3:6;
   F.osso(j).lofa([[-.102,.137],[.156,.182],[.267,.151],[.644,.134],[.841,.149],[1.113,.117]],7,perfil(crosta,magma,basalto,magma,crosta));
   F.osso(j+1).lofa([[-.112,.139],[.132,.207],[.217,.211],[.396,.239],[.566,.228],[.81,.171],[1.052,.142]],7,perfil(crosta,bronze,ouro,crosta,basalto,magma));
   F.osso(s<0?13:14).lofa([[-.205,.156],[-.133,.228],[.052,.255],[.164,.199],[.198,.122]],8,talhe(basalto,crosta,magma,basalto));
   for(let i=-1;i<=1;i++){
     F.em(i*.122,.011,.173,.049,0,-.092*i);
     F.lofa([[-.147,.058],[-.071,.076],[-.045,.081],[.074,.088],[.124,.067]],6,perfil(crosta,magma,basalto,crosta));F.sai();
   }
 }
 return F;
}
class Pressao extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,joga=id==='tonel',arco=id==='varre',pulso=id==='pancada',corre=id==='atropela';
   const arma=u*(1-g),bate=u*g,rec=bate*r,curso=bate-(corre?.09:.724)*rec;
   const giro=.117*lim(vira,-1,1)+.088*v*cos(a)+(arco?-.651*arma+.539*bate+.371*rec:0);
   const h=.954+.057*w+.041*lim(baixa,-1,1)+.151*arma-.197*curso-.346*cai;
   junta(D,o,0,15,0,0,0,1.67*t+2.18*curso,0,0,1,h/.906);
   junta(D,o,1,15,0,h,.093*curso,giro,.048+.109*lim(inclina,-1,1)-.275*dor+.346*cai+.209*curso,.115*gira);
   junta(D,o,2,1,0,.446,.123,-.75*giro,-.138+.059*w-.307*arma+.204*cai);
   junta(D,o,5,1,0,.028,.334,0,0,-.713*t-.774*arma+1.539*bate);
   for(const s of [-1,1]){
     const j=s<0?3:6,A=ponto(D,o,1,.531*s,.13,.026);
     const ativo=s<0||!arco;
     const M=[s*(.934+.021*w+.212*arma+.178*cai+.532*arma*g+(corre?-.587*curso:joga?-.542*curso:0))+(arco&&ativo?.906*bate+.228*rec:0),
       .684+.043*w+.114*v*sin(a)*s+.091*dor-.139*cai+(ativo?(pulso||joga?.868:.331)*arma+(joga?.872:pulso?-.302:.239)*curso:0),
       .377+.085*v*cos(a)*s+(ativo?-.317*arma+(arco?1.166*bate:corre?.864*curso:joga?.47*curso:.32*curso):-.359*curso)];
     const C=[s*(.924+.29*arma+.094*curso+.114*cai),.484*(M[1]+A[1])-.133+.201*arma,.43*(M[2]+A[2])-.141+.228*curso+(ativo&&arco?.246*bate:0)];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,s*(.311+.669*arma-(joga?1.827:.35)*curso),.48-.873*arma-(joga?.378:.174)*curso,.15*s);
   }
 }
}
modelo('x21_o3',Pressao,1.197,1.488,.087,calha);
// Um pórtico ambulante. Cada guincho tem uma roldana, dois lances de
// cabo com união de aço e uma tenaz de pedreiro. O glifo responde a
// ordens desencontradas. A bigorna acende à direita, a roda à esquerda.
const azul=['39aff6',.19,.58],gelo=['72e2ff',.09,.93],rubro=['cc3218',.16,.3],calor=['ff812a',.08,.97],
  carvao=['172133',.37],fundicao=['825139',.58],latao=['d58534',.63],lima=['ffe0a4',.47,.19],chumbo=['3c4e61',.61];
function patente(F,s,k){
 const c=s<0?calor:gelo;
 F.em(0,0,0,0,0,0,k);
 if(s<0){
   placa(F,c,0,0,0,[[-.16,.063],[.124,.063],[.098,-.007],[.031,-.035],[.083,-.111],[-.084,-.111],[-.029,-.035],[-.102,-.008]],.018,.061);
   placa(F,c,0,.123,0,los(.041,.052),.023,0);
 }else{
   F.em(0,0,0,H).cor(...c).lofa([[-.016,.134],[.014,.141],[.021,.116],[.004,.103]],10,{t0:0,t1:0}).sai();
   for(let i=0;i<3;i++)F.em(0,0,i*.004,0,0,i*PI/3).cor(...c).caixa(.031,.308,.029,0).sai();
   eixo(F,ouro,0,0,.03,.051,.024);
 }
 F.sai();
}
function mao(F,s){
 const n=s<0?13:14,l=s<0?5:8,c=s<0?rubro:azul,b=s<0?calor:gelo;
 F.osso(n).lofa([[-.162,.092],[-.086,.155],[-.024,.14],[.018,.215],[.147,.234],[.193,.207],[.237,.218],[.332,.207]],8,talhe(chumbo,ouro,carvao,bronze,c,latao,chumbo));
 // A boca do jato ocupa (0, .95, 0) no osso 13, lida pela própria Comporta.
 F.lofa([[.212,.129],[.411,.118],[.449,.127],[.716,.094],[.746,.127],[.878,.124],[.916,.106],[.944,.09],[.95,.064]],8,perfil(ferro,c,chumbo,ouro,bronze,b,chumbo,b));
 for(const d of [-1,1]){
   F.osso(d<0?n:l).em(d*.179,.3,0,0,0,-d*.061);
   const recorte=pts=>pts.map(([x,y])=>[d*x,y]);
   placa(F,chumbo,0,0,0,recorte([[-.102,-.069],[.053,-.108],[.194,.107],[.166,.421],[.095,.677],[-.083,.698],[.009,.342]]),.325,.149);
   placa(F,c,0,0,.154,recorte([[-.061,.011],[.091,-.019],[.175,.147],[.142,.399],[.073,.568],[-.052,.591],[.03,.264]]),.067,.11);
   placa(F,latao,0,0,.013,recorte([[.156,.386],[.126,.581],[.043,.714],[-.139,.722],[-.101,.57],[.019,.441]]),.383,.122);
   placa(F,prata,0,0,.018,recorte([[-.14,.579],[.012,.616],[-.021,.781],[-.162,.773]]),.401,.113);
   placa(F,b,d*.092,.273,.189,los(.037,.142),.016,.05);
   eixo(F,bronze,0,.033,.18,.083,.078);eixo(F,lima,0,.033,.224,.043,.023);
   F.sai();
 }
}
function portico(){
 const F=new Forma(2144);
 F.osso(0).lofa([[-.244,.331,.254],[-.139,.451,.329],[-.077,.473,.338],[.048,.439,.306],[.121,.389,.283]],8,talhe(carvao,bronze,chumbo,carvao));
 placa(F,latao,0,-.054,.293,[[-.241,.103],[.237,.103],[.164,-.127],[0,-.201],[-.162,-.126]],.147,.143);
 placa(F,carvao,0,-.041,.371,los(.132,.109),.033);
 placa(F,glifo,0,-.04,.389,los(.057,.067),.021);
 F.osso(1).lofa([[-.097,.293,.244],[.013,.347,.258],[.109,.327,.23],[.268,.483,.301],[.473,.571,.337],[.644,.591,.361],[.793,.51,.306],[.891,.357,.263]],9,
   talhe(chumbo,bronze,carvao,chumbo,carvao,bronze,ferro));
 // Coração de cinco dentes no vão das chapas.
 placa(F,ferro,0,.456,.341,los(.284,.346),.203,.193);
 placa(F,latao,0,.456,.449,los(.233,.289),.061,.102);
 placa(F,preto,0,.456,.481,los(.184,.223),.029);
 F.em(0,.452,.502);marca(F,calor,.697);F.sai();
 for(let i=-2;i<=2;i++){
    F.em(i*.084,.119+.029*Math.abs(i),.314,0,0,-.087*i);
    placa(F,i===0?calor:ouro,0,0,0,los(.02,.07),.039);
    F.sai();
 }
 F.osso(2);
 F.lofa([[-.318,.1,.11,0,.036],[-.245,.202,.18,0,.042],[-.097,.233,.211,0,.027],[.078,.251,.231],[.154,.26,.238],[.234,.198,.179]],8,talhe(bronze,chumbo,preto,latao,ferro));
 for(const s of [-1,1]){
    F.em(s*.139,.013,.203,.045,s*.435,s*.242);
    placa(F,preto,0,0,0,los(.154,.089),.074);
    placa(F,s<0?calor:gelo,0,0,.039,[[-.132,.028],[.119,.042],[.075,-.035],[-.076,-.027]],.017,.043);
    bloco(F,ouro,0,.067,.033,.306,.047,.076,.008);
    F.sai();
    F.em(s*.207,-.06,.101,0,.38*s,-s*.227).lofa([[-.191,.041,.049],[-.082,.081,.074],[.061,.083,.107],[.209,.067,.086]],6,perfil(fundicao,latao,chumbo)).sai();
    F.em(s*.113,.185,-.018,-.29,0,-s*.332).lofa([[-.018,.072],[.125,.09],[.247,.043],[.29,.007]],5,perfil(ouro,latao,ouro)).sai();
 }
 for(let i=-1;i<2;i++){
    F.em(i*.097,-.201,.205,.145,.244*i,-.093*i);
    F.lofa([[-.147+.043*Math.abs(i),.023,.045],[-.051,.051,.06],[.069,.047,.057],[.107,.027,.037]],5,perfil(ouro,latao,ferro));F.sai();
 }
 placa(F,bronze,0,.098,.247,los(.074,.214),.111,.26);
 placa(F,glifo,0,.137,.306,los(.034,.087),.024,.132);
 // Pé compacto com pistão aparente e guia lateral.
 for(const s of [-1,1]){
   const c=s<0?rubro:azul,b=s<0?calor:gelo,j=s<0?3:6,p=s<0?9:11;
   F.osso(p).lofa([[-.139,.152],[.079,.184],[.46,.146],[.514,.154],[.729,.121],[1.139,.136]],7,perfil(chumbo,ferro,ouro,bronze,carvao));
   F.osso(p+1).lofa([[-.168,.143],[.011,.211],[.119,.22],[.249,.186],[.527,.161],[.633,.179],[.854,.177],[1.023,.117]],7,talhe(chumbo,latao,c,ferro,bronze,chumbo,carvao));
   F.osso(s<0?16:17).lofa([[0,.186,.254,0,.088],[.044,.211,.281,0,.076],[.109,.22,.288,0,.072],[.177,.204,.264,0,.054],[.237,.167,.198]],8,talhe(carvao,chumbo,bronze,ferro));
   F.osso(1);
   F.em(.42*s,.487,.229,.053,.273*s,-s*.263);
   placa(F,chumbo,0,0,0,[[-.206,.171],[.199,.187],[.186,-.083],[.03,-.214],[-.183,-.121]],.203,.172);
   placa(F,c,0,.008,.086,los(.176,.165),.081,.105);
   F.em(0,0,.126);patente(F,s,.809);F.sai().sai();
   F.em(s*.611,.334,-.237,-.081,0,-s*.159);
   F.lofa([[-.197,.138],[-.043,.177],[.108,.169],[.129,.18],[.47,.152],[.502,.178],[.671,.171],[.706,.148]],7,talhe(ferro,bronze,b,chumbo,ouro,latao,carvao));F.sai();
   // Treliça oblíqua, roldana e olhal. As bocas dos guinchos ficam fora do peitoral.
   F.em(s*.751,.999,0);
   const lado=pts=>pts.map(([x,y])=>[x*s,y]);
   placa(F,ferro,0,0,0,lado([[-.391,-.441],[-.487,-.123],[.076,.371],[.44,.364],[.458,.158],[.113,.018],[-.134,-.381]]),.387,.141);
   placa(F,latao,0,0,.183,lado([[-.317,-.237],[-.407,-.136],[.126,.344],[.282,.271],[.031,.073]]),.073,.106);
   F.em(s*.313,.234,.022);
   eixo(F,bronze,0,0,0,.242,.523);
   eixo(F,c,0,0,.257,.177,.088);eixo(F,carvao,0,0,.319,.113,.074);
   F.em(0,0,.356,H).cor(...carvao).lofa([[-.023,.099],[.003,.098]],8).sai();
   F.em(0,0,.366);patente(F,s,.613);F.sai().sai();
   F.em(s*.409,.048,.143).lofa([[-.084,.094],[-.043,.119],[.031,.107],[.134,.078]],8,perfil(ouro,chumbo,ferro)).sai();
   F.sai();
   for(let i=0;i<2;i++){
     F.osso(j+i).lofa([[-.053,.052],[.042,.06],[.193,.053],[.202,.059],[.273,.057],[.289,.052],[.742,.051],[.753,.057],[.812,.054],[.836,.051],[1.056,.053]],7,perfil(ferro,aco,chumbo,bronze,ferro,aco,carvao,bronze,ferro,chumbo));
     if(i===0)F.em(0,.977,0).cor(...latao).bola(.081,.128,.081,7,4,{liso:0}).sai();
   }
   mao(F,s);
 }
 return F;
}
// O esforço passa de um guincho ao outro. O engate superior segue o
// pórtico e o inferior, o centro da cabeça da garra. A barriga do cabo
// cresce ao afrouxar a carga e devolve o peso na recuperação.
class Mestre extends Anima{
 atualiza(dt,e,t){
   super.atualiza(dt,e,t);
   if(e.est==='carrega')this.preparo=e.g;
   if(this.ultimo==='carrega'&&(e.est==='tonto'||e.est==='quebrado'))this.aparado=this.preparo;
   if(e.est!=='tonto'&&e.est!=='quebrado')this.aparado=null;
   this.ultimo=e.est;
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   let {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   if(this.aparado){u=1-su(e.t/.299);g=1;r=su(e.t/.192);dor*=1-u;cai*=1-u}
   const id=(this.aparado||e.g)?.id,arco=id==='chave',empurra=id==='empurrao',jato=id==='mangueira',duas=id==='valvula';
   const mostra=e.est==='entra'||e.est==='fase'?su(e.t/.552)*(1-su((e.t-1.07)/.469)):0;
   const puxa=u*(1-g),bate=u*g,volta=bate*r,curso=bate-(jato?.066:duas?.12:.614)*volta;
   const h=.944+.016*w+.039*lim(baixa,-1,1)+.028*v*cos(2*a)+.102*puxa-.122*curso-.313*cai;
   const giro=.083*v*cos(a)+.058*lim(vira,-1,1)+(arco?.296*puxa-.219*bate-.166*volta:duas?0:-.132*puxa+.139*bate);
   andar(D,o,.441*giro,h,a,v,u,0,.313);
   junta(D,o,1,15,0,h,.063*curso,giro,.038+.084*lim(inclina,-1,1)-.202*dor+.298*cai+.129*curso-.147*puxa-.069*mostra,
     .041*gira+(arco?.093*puxa-.073*bate:duas?0:-.085*puxa+.096*bate));
   junta(D,o,2,1,0,.928,.147,-.783*giro,-.055+.042*w-.128*mostra-.062*puxa+.13*curso+.313*cai);
   for(const s of [-1,1]){
     const j=s<0?3:6,m=s<0?13:14,l=s<0?5:8;
     const ativa=duas||(arco?s>0:s<0),tensao=ativa?puxa:0;
     const balanco=.073*sin(2.721*t+this.sem+s*.719)+.139*v*cos(a)*s;
     const X=s*(1.121+.034*w+.234*mostra+.158*dor+.119*cai+(ativa?
       (duas?.626:.283)*tensao-(arco?.857:empurra?.672:jato?1.121:-.039)*bate-(arco?.184*volta:0):.182*bate));
     const Y=1.296+.041*w+.046*balanco+.391*mostra+.253*dor-.101*cai+(ativa?
       (duas?.577:arco?.482:empurra?.243:.109)*puxa+(duas?-.179:arco?-.153:empurra?-.092:.074)*curso:.234*bate-.079*puxa);
     const Z=.416+balanco+.139*mostra+.427*cai+(ativa?(duas?.041:jato?.49:-.372)*puxa+
       (duas?.518:arco?1.312:empurra?1.459:.964)*bate-(duas?.086:arco?.16:empurra?.819:.134)*volta:.073*puxa-.162*bate);
     const az=s*(.128+.083*w+.252*mostra+(ativa?(arco?.954:.229)*puxa-(arco?.653:.128)*bate-(arco?.584*volta:0):.216*bate));
     const chin=2.615+.079*balanco+.251*cai-.38*mostra+(ativa?(duas?-1.881:arco?-1.442:empurra?-.757:-1.045)*puxa+
        (duas?.527:arco?-.884:empurra?-1.034:-1.044)*bate+(arco?.262:empurra?.448:0)*volta:0);
     const abre=.071+.039*w+.424*mostra+(ativa?(duas?.312:arco?.202:.413)*puxa+(jato?.31:.016)*bate:.083*bate);
     const rola=s*(.354+.48*mostra+(ativa?(arco?.944:.113)*puxa+(arco?1.034:.163)*bate:0));
     junta(D,o,m,15,X,Y,Z,az,chin,rola);
     junta(D,o,l,m,-.241*sin(abre),.241*(1-cos(abre)),0,0,0,-abre);
     const A=ponto(D,o,1,s*1.16,1.002,.143),M=ponto(D,o,m,0,-.119,0);
     const barriga=.035+.091*(1-tensao)+.089*volta;
     const C=[(A[0]+M[0])*.5+s*barriga,(A[1]+M[1])*.5-.026*bate,(A[2]+M[2])*.5+.036*balanco-.084*volta];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
   }
 }
}
modelo('x21_chefe',Mestre,1.367,1.376,.036,portico);
})(window.BT);
