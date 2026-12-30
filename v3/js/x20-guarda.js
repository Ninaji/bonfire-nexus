// X20 · Espada guardada. Arte de Skjoldrun.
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
    const pe=[lado,(base>.277?.139:.099)+subida,avanco];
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
  Object.assign(T,{rig,tema:'nórdico',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const tinta=['171832'],noite=['192941'],neve=['e8fcff'],aco=['446889',.42],gelo=['83d6f4',.29,.08],fio=['c7f8ff',.42,.37],luz=['8bf7ff',0,1.4];
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();
// A mesma broca de Drûmhuldar, com quartzo branco e veios glaciais.
const verme=TIPOS.x19_o3;
const geada={'776881':'337faf','b5969a':'89d9e7','6b3c73':'1a4889','ab6446':'4789db','da5fff':'58cbf3','ffe4a7':'65dbf4','ffe0bc':'97c5ee','1b162c':'10193c','334052':'1f3864','fff1c9':'d7f7fe','191728':'151131'};
modelo('x20_o3',verme.rig,verme.m.esc,verme.m.cab,verme.m.sobe,()=>verme.fazPele(geada));
TIPOS.x20_o3.base='x19_o3';

// A silhueta de Kaldorae em posição de ataque. A nuca, cauda, maxila,
// mandíbula e quatro patas acompanham os movimentos das adagas de Telhados.
const azulado=['577da2'],sela=['344774'],pelagem=['acd3e8'],crina=['fbfdff'],nariz=['15172e'],ocre=['f0a963',.12,.25],rosa=['22425e'];
function lobo(){
 const F=new Forma(2001);
 F.osso(0).em(0,0,0,H);
 F.lofa([[-.66,.186,.212,0,.069],[-.45,.312,.295,0,.009],[-.166,.259,.231,0,-.046],[.14,.288,.291],[.407,.364,.395],[.621,.237,.254]],9,{cores:(j,i)=>i===0||i===8?neve:i===4||i===5?sela:j%2?pelagem:azulado});
 F.sai();
 F.osso(1).lofa([[-.283,.256,.217,0,.066],[-.08,.396,.312],[.208,.364,.299,0,.059],[.523,.209,.207,0,.138]],8,perfil(pelagem,neve,azulado));
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     const x=s*(.212+.044*i),y=.311-.187*i;
     F.curva([[x,y,.061],[x+s*.119,y-.039,-.071],[x+s*.18,y-.201,-.254]],[.135,.116,.004],5,perfil(i===0?sela:neve,i===0?azulado:pelagem));
   }
   F.curva([[.091*s,.193,.246],[.112*s,.019,.263],[.063*s,-.352,.241]],[.133,.121,.007],5,perfil(neve,crina));
 }
 F.osso(2).lofa([[-.143,.177,.177],[-.068,.262,.237],[.144,.257,.254,0,-.017],[.242,.191,.144,0,-.065]],9,perfil(neve,pelagem,azulado));
 for(const s of [-1,1]){
   F.em(.157*s,.139,-.105,-.167,.14*s,-.277*s);
   F.lofa([[-.029,.117,.091],[.107,.114,.083],[.342,.009,.016]],5,perfil(sela,sela));
   placa(F,pelagem,0,.081,.07,[[-.077,-.021],[.071,-.026],[.009,.187]],.028);
   F.sai();
   F.em(.147*s,.037,.164,0,.514*s,.349*s);
   placa(F,nariz,0,0,0,los(.133,.079),.076);
   placa(F,['8dffff',0,1.31],0,-.001,.041,los(.087,.038),.036);
   placa(F,neve,0,.068,.022,los(.133,.023),.071);
   F.sai();
   F.curva([[.148*s,-.041,.041],[.241*s,-.106,.017],[.358*s,-.181,-.104]],[.129,.109,.006],5,perfil(pelagem,neve));
   F.curva([[.168*s,-.095,.062],[.237*s,-.185,.025],[.282*s,-.237,-.087]],[.112,.071,.005],5,perfil(neve,pelagem));
 }
 F.em(0,-.056,.136,H);
 F.lofa([[-.105,.191,.139],[.127,.141,.106],[.252,.119,.076,0,.018],[.302,.083,.057,0,.029]],8,perfil(azulado,crina,neve));F.sai();
 F.em(0,-.031,.419,-.149).cor(...nariz).caixa(.173,.096,.101,.022).sai();
 for(const s of [-1,1])F.curva([[.097*s,-.093,.308],[.106*s,-.14,.329],[.098*s,-.225,.344]],[.039,.029,.003],6,perfil(neve,fio));
 F.osso(5).em(0,0,0,H);
 F.lofa([[-.101,.114,.087],[.041,.119,.078],[.216,.081,.048],[.271,.043,.029]],7,perfil(nariz,azulado,pelagem));F.sai();
 F.cor(...rosa).curva([[0,.047,.019],[0,.059,.141],[0,.037,.231]],[.071,.064,.028],6);
 F.osso(8).curva([[0,.012,.089],[.034,.031,-.222],[.108,-.168,-.539],[.187,-.219,-.739],[.271,-.168,-.959]],[.114,.184,.209,.133,.009],7,perfil(sela,azulado,pelagem,neve));
 for(const s of [-1,1])for(const traseira of [true,false]){
   const j=(traseira?9:3)+(s>0?(traseira?2:3):0);
   F.osso(j).lofa([[-.17,.103],[.19,.161],[.715,.116],[1.18,.082]],7,perfil(azulado,traseira?azulado:pelagem,pelagem));
   F.osso(j+1).lofa([[-.095,.081],[.316,.106],[.66,.063],[1.087,.074]],6,perfil(pelagem,azulado,sela));
   F.osso((traseira?16:13)+(s>0?1:0)).lofa([[0,.107,.143,0,.038],[.079,.119,.158,0,.039],[.149,.076,.093]],7,perfil(sela,neve));
   for(let i=-1;i<=1;i++)F.curva([[.063*i,.071,.12-.017*Math.abs(i)],[.06*i,.063,.169],[.058*i,.031,.226-Math.abs(i)*.019]],[.029,.026,.004],5,perfil(pelagem,nariz));
 }
 return F;
}
class Matilha extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const id=e.g?.id,tiro=id==='facas'||id==='fumaca',lado=id==='risco'||id==='risco2',bote=id==='risco3',sinal=id==='risco2'?1:-1;
  const chama=u*(1-g),bate=u*g,abre=bate*(1-r),avan=abre*(bote?.289:.107),morde=tiro?0:abre;
  const desce=.12*chama+.097*morde+.282*cai,altura=.757+.027*w+.041*v*cos(2*a)-desce+.064*dor;
  junta(D,o,0,15,0,altura,avan*.5,.081*v*sin(a),.093*chama-.053*v+.037*baixa);
  junta(D,o,1,0,0,.063,.427,.092*vira,.221+.06*w+.191*morde-.243*chama);
  junta(D,o,2,1,.021*w,.466,.337,sinal*(lado?.52*chama-.478*morde:.157*chama)+.112*vira,
   -.179+.044*w-.329*chama-(tiro?.518*abre:0)+.143*morde-.321*dor+.494*cai+.047*inclina,.069*gira);
  junta(D,o,5,2,0,-.15,.108,0,-.013+.123*v+.054*w+.65*chama+(tiro?.466:.024)*abre+.116*dor);
  junta(D,o,8,0,0,.036,-.537,.187*sin(t*3.669)+.237*v*sin(a),-.385+.388*v+.39*cai+.312*chama);
  for(const s of [-1,1])for(const traseira of [true,false]){
    const j=(traseira?9:3)+(s>0?(traseira?2:3):0),pe=(traseira?16:13)+(s>0?1:0);
    const fase=traseira?-s:s,golpe=!traseira&&s===(lado?sinal:-1);
    const passo=sin(a)*fase*v*.215,levanta=Math.max(0,cos(a)*fase)*v*.181;
    const A=ponto(D,o,0,.211*s,0,traseira?-.413:.411);
    const M=[s*(.242+.088*cai+(golpe?.092*chama:0)),levanta+(golpe?.264*chama+.313*morde:0),passo+(traseira?-.437-.212*cai:.422+.159*cai)+(golpe?.746*morde-.111*chama:avan)];
    const C=[s*.252,.483*(A[1]+M[1])+.066,.514*(A[2]+M[2])+(traseira?.123+.103*cai:-.082)];
    entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,[M[0],M[1]+.098,M[2]]);
    junta(D,o,pe,15,...M,.112*s);
  }
 }
}
modelo('x20_o1',Matilha,1.185,1.368,.057,()=>pintar(lobo(),{'fbfdff':'c3e4f5','e8fcff':'bfdaee','acd3e8':'9abedc','c7f8ff':'e0fdff'}));
TIPOS.x20_o1.fazPele=cores=>pintar(lobo(),cores);

// As fitas e as mangas claras são a primeira parte a se deixar ver na névoa.
const manto=['47709a'],orla=['9ee1ef'],dobras=['30375e'],escuridao=['0c142c'],voto=['b594fc',.05,.42],sino=['f4b55d',.58,.17],espirito=['7effea',.11,1.18];
function perdido(){
 const F=new Forma(2005);
 F.osso(0).lofa([[-.152,.231,.181],[-.13,.228,.175],[.02,.171,.126],[.088,.164,.113]],8,perfil(orla,dobras,escuridao));
 F.osso(1).lofa([[-.061,.153,.123],[.087,.134,.102],[.219,.197,.153],[.346,.253,.199],[.413,.174,.134]],8,perfil(dobras,manto,dobras,manto));
 F.lofa([[.184,.261,.151,0,.015],[.276,.324,.197],[.308,.341,.211],[.367,.327,.208],[.451,.192,.17]],9,perfil(manto,orla,manto,dobras));
 F.em(0,.246,.199,.175);
 placa(F,escuridao,0,.013,.016,los(.097,.127),.047);
 placa(F,sino,0,.013,.039,los(.071,.089),.039);
 placa(F,voto,0,.013,.061,los(.031,.064),.023);F.sai();
 F.osso(2);
 F.lofa([[-.194,.186,.214,0,.027],[-.132,.246,.269],[.086,.228,.212,0,.023],[.167,.181,.192],[.248,.124,.149,0,-.046],[.286,.051,.085,0,-.139],[.211,.024,.033,0,-.27]],8,{cores:(i,j)=>i===0?dobras:i===1&&j>2&&j<6?dobras:i<4?manto:orla});
 F.em(0,-.009,.173,H);
 F.lofa([[-.037,.216,.194],[.062,.227,.203],[.088,.206,.189],[.106,.179,.158],[.097,.137,.119],[.081,.021,.021]],8,perfil(manto,orla,dobras,escuridao,escuridao));F.sai();
 for(const s of [-1,1]){
   F.osso(2).em(.083*s,.012,.294,0,s*.128,s*.363);placa(F,espirito,0,0,0,los(.068,.039),.022,0);F.sai();
   F.curva([[.149*s,-.047,.212],[.192*s,-.167,.188],[.209*s,-.224,.111],[.238*s,-.309,.006]],[.041,.037,.022,.004],5,perfil(orla,voto,espirito));
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.1,.089],[.219,.109],[.81,.08],[1.12,.062]],6,perfil(dobras,manto,dobras));
   F.osso(j+1).lofa([[-.139,.079],[.157,.105],[.594,.125],[.691,.135],[.769,.135],[.821,.109],[.986,.064]],7,perfil(manto,orla,dobras,voto,dobras,escuridao));
   F.osso(p).lofa([[-.237,.109],[.47,.091],[1.12,.072]],6,perfil(manto,dobras));
   F.osso(p+1).lofa([[-.11,.076],[.233,.081],[.441,.078],[1.059,.056]],6,perfil(escuridao,voto,dobras));
   F.osso(s<0?16:17).lofa([[0,.094,.127,0,.027],[.052,.092,.137,0,.031],[.126,.074,.097,0,.009]],7,perfil(orla,dobras));
   F.osso(s<0?13:14).lofa([[-.071,.066],[.088,.092],[.147,.069]],6,perfil(escuridao,dobras));
   for(let i=-1;i<=1;i++){
     const x=.046*i,l=(s<0?.546:.243)-Math.abs(i)*(s<0?.081:.041);
     F.curva([[x,.075,0],[x*1.58,l*.439,-.047],[x*1.766,l*.76,-.048],[x*1.669,l,.023]],[.041,.056,.039,.002],5,perfil(manto,voto,espirito));
   }
   F.osso(s<0?5:8).curva([[0,0,.04],[0,-.133,-.131],[.046*s,-.319,-.185],[.019*s,-.477,-.248],[.059*s,-.619,-.416]],[.105,.119,.149,.096,.004],6,perfil(dobras,manto,orla,voto));
 }
 return F;
}
class Neblina extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const alto=this.tipo==='x20_t5',lado=this.tipo==='x20_t2',abre=u*(1-g),curso=u*g*(1-.77*r),volta=u*g*r;
  const giro=.118*v*cos(a)+.089*lim(vira,-1,1)+(lado?-.577*abre+.415*curso+.35*volta:-.186*abre+.285*curso);
  const h=.615+.034*lim(baixa,-1,1)+.038*w+.029*v*cos(2*a)-.037*abre-.042*curso-.154*cai;
  andar(D,o,giro*.36,h,a,v,u,0,.201);
  junta(D,o,1,15,0,h+.042,(alto?.31:.147)*curso,giro,.152+.071*lim(inclina,-1,1)+(alto?.203:.14)*curso-.296*dor+.213*cai,.081*gira);
  junta(D,o,2,1,0,.497,.078,-.652*giro,-.151+.062*w-.198*dor-.066*curso+.167*cai,.094*sin(t*2.16+this.sem*9));
  for(const s of [-1,1]){
   const j=s<0?3:6,ativo=s<0;
   junta(D,o,j+2,1,.107*s,.287,-.11,.091*s+.146*w,.186*v-.116*abre,.121*s+.071*sin(t*4+s));
   const A=ponto(D,o,1,s*.244,.315,0);
   const X=ativo?-.433-(alto?.451:.223)*abre+.342*su((curso-.804)/.196)+(lado?.095*volta:0):.467+.183*abre+.084*curso;
   const Y=.836+.122*v*sin(a)*s+.051*w-.163*cai+.075*dor+(ativo?(alto?.69:.178)*abre-.039*curso-.146*volta:.143*abre);
   const Z=.293+.138*v*cos(a)*s+(ativo?-(alto?.374:.287)*abre+curso*(((e.q?.dist||1.8)-.606+.589*su((q+.0116)/.0116))/this.m.esc-.546-.293):.094*abre-.203*curso);
   const C=[s*(.467+(alto?.238:.10)*abre-.019*curso),.495*(Y+A[1])-.181+.132*abre,.468*(Z+A[2])-.138+.159*curso];
   entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,[X,Y,Z]);
   if(ativo)junta(D,o,13,15,X,Y,Z,-.396-(lado?1.022:.167)*abre+.487*curso+(lado?1.279*volta:0),1.343-(alto?1.42:.69)*abre+.262*curso+.295*volta,-.237+.213*curso);
   else junta(D,o,14,15,X,Y,Z,.496,2.337-.88*abre,.114);
  }
 }
}
modelo('x20_t0',Neblina,.87,1.358,.022,perdido);
modelo('x20_t2',Neblina,1.116,1.358,.022,null,'x20_t0',{'47709a':'3c939c','9ee1ef':'a4fff6','30375e':'1d4c67',b594fc:'90fae1','7effea':'f5de7c'});
modelo('x20_t5',Neblina,1.586,1.358,.022,null,'x20_t0',{'47709a':'725399','9ee1ef':'cab1f8','30375e':'453378',b594fc:'f872ba','7effea':'ffba7c'});

// Escavador do Velino. A lâmina curva faz a guarda do arpão curto e a
// manopla lança os virotes. Corda bicolor presa à mochila de prospecção.
const cobre=['c47646',.58],pinho=['753f2a'],couro=['512939'],lenha=['b47542'],carta=['f4d99e'],rubi=['c43645'],lenço=['e87438'],lente=['f8c33a',.12,.57],pele=['d29368'],capa=['483354'];
function mineiro(){
 const F=new Forma(2007);
 F.osso(0).lofa([[-.126,.223,.178],[-.06,.219,.149],[.032,.207,.153],[.078,.184,.137]],8,perfil(capa,couro,cobre));
 bloco(F,sino,0,-.004,.151,.132,.106,.047,.009);
 F.osso(1).lofa([[-.057,.183,.143],[.141,.206,.163],[.349,.251,.188],[.418,.244,.167],[.456,.127,.146]],8,perfil(capa,rubi,capa,couro));
 F.curva([[-.179,.375,.124],[-.083,.275,.18],[.068,.132,.167],[.138,.033,.105]],.041,5,perfil(couro,couro,couro));
 placa(F,sino,-.062,.253,.211,los(.069,.063),.031);
 placa(F,carta,-.062,.253,.231,los(.029,.041),.016);
 F.em(-.046,.216,-.205,-.197);
 bloco(F,couro,.031,.019,-.031,.378,.387,.214,.036);
 bloco(F,pinho,.031,.083,-.12,.395,.192,.131,.028);
 bloco(F,cobre,.031,.026,-.182,.092,.13,.048,.008);
 F.em(.051,.009,-.197,.307,.067,.387);
 for(let i=0;i<2;i++){
  const w=.147-i*.041,r=.194-i*.033;
  const pts=Array.from({length:13},(_,j)=>[w*sin(j*PI/6),r*cos(j*PI/6),-.071+i*.015+.021*sin(j*PI/6)]);
  F.curva(pts,.025,5,{cores:j=>j%3===0?lenha:carta,t0:0,t1:0});
 }
 for(const s of [-1,1])F.curva([[0,s*.104,.059],[0,s*.113,-.099],[0,s*.212,-.109],[0,s*.215,.089]],[.034,.036,.034,.034],5,perfil(couro,cobre,couro));
 F.sai().sai();
 F.lofa([[.293,.206,.187],[.357,.264,.226],[.422,.259,.221],[.486,.19,.18]],9,perfil(couro,carta,lenha));
 F.osso(2);
 F.lofa([[-.186,.162,.151],[-.131,.196,.182],[.041,.21,.19],[.118,.197,.193],[.171,.151,.127]],8,perfil(couro,pele,pele,couro));
 F.lofa([[-.217,.127,.149,0,.031],[-.132,.194,.192,0,.02],[-.083,.218,.199,0,.026],[-.045,.221,.217,0,.009]],8,perfil(capa,rubi,lenço));
 placa(F,carta,0,-.106,.226,los(.033,.044),.016);
 F.lofa([[.054,.223,.227],[.084,.271,.253],[.111,.267,.253],[.147,.218,.223],[.216,.197,.181],[.279,.147,.111,0,-.036],[.317,.036,.047,0,-.077]],9,perfil(tinta,cobre,couro,capa,rubi,rubi));
 F.em(0,.163,.211,H);
 F.lofa([[-.047,.068],[.033,.076],[.068,.069],[.08,.038]],7,perfil(couro,cobre,lente));F.sai();
 for(const s of [-1,1]){
   F.osso(2).em(.102*s,.014,.171,H,s*.373,.112*s);
   F.lofa([[-.047,.097,.086],[.025,.101,.096],[.044,.096,.083],[.056,.075,.064],[.063,.065,.051]],8,perfil(couro,tinta,cobre,['255372',.68,.093]));
   F.sai();
   F.em(.102*s,.014,.171,0,s*.373,-.3).cor('89e7ff',.3,.22).curva([[-.029,.032,.064],[.023,.01,.067]],.009,4).sai();
   F.em(.184*s,.024,-.011,.095,0,s*.182).cor(...capa).caixa(.097,.241,.174,.024).sai();
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.128,.112],[.127,.153],[.294,.149],[.812,.101],[1.131,.095]],6,perfil(couro,lenço,rubi,capa));
   F.osso(j+1).lofa([[-.099,.087],[.351,.114],[.442,.12],[.811,.089],[1.115,.077]],6,perfil(capa,cobre,aco,couro));
   F.osso(p).lofa([[-.081,.117],[.227,.117],[.756,.079],[1.083,.084]],6,perfil(couro,capa,capa));
   F.osso(p+1).lofa([[-.119,.082],[.21,.109],[.332,.106],[.658,.083],[1.074,.073]],6,perfil(couro,carta,pinho,couro));
   F.osso(s<0?16:17).lofa([[0,.119,.175,0,.036],[.046,.122,.18,0,.035],[.109,.12,.158,0,.029],[.159,.082,.096]],7,perfil(tinta,aco,couro));
 }
 F.osso(13).lofa([[-.131,.046],[-.092,.049],[.23,.042],[.486,.037],[.57,.044],[.793,.048],[.866,.067],[.924,.064],[1.095,.005]],7,perfil(cobre,couro,lenha,cobre,pinho,cobre,aco,fio));
 bloco(F,couro,0,0,0,.161,.151,.162,.029);
 bloco(F,cobre,0,.875,0,.191,.131,.157,.018);
 F.curva([[-.398,.711,0],[-.292,.833,0],[-.134,.892,0],[.128,.884,0],[.276,.812,0],[.361,.707,0]],[.004,.048,.073,.079,.047,.011],6,perfil(fio,aco,gelo,aco,fio));
 placa(F,sino,0,.871,.086,los(.051,.052),.022);
 F.osso(14).lofa([[-.079,.091],[.042,.115],[.107,.12],[.197,.094],[.222,.083],[.238,.066],[.246,.042],[.25,.038]],7,perfil(couro,aco,cobre,aco,cobre,tinta,lente));
 for(const s of [-1,1])F.curva([[.087*s,.056,0],[.15*s,.124,0],[.162*s,.191,0],[.139*s,.227,0]],[.047,.043,.029,.004],5,perfil(couro,cobre,fio));
 return F;
}
class Picareta extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const tiro=this.tipo==='x20_t3',guarda=this.tipo==='x20_t4',abre=u*(1-g),golpe=u*g*(1-.81*r);
  const giro=.109*lim(vira,-1,1)+.091*v*cos(a)+(tiro?.273*u:-.32*abre+.36*golpe);
  const h=.742+.046*lim(baixa,-1,1)+.012*w+.041*v*sin(2*a)-.099*abre-.041*u*g-.217*cai;
  andar(D,o,giro*.4,h,a,v,u,0,.21);
  const passo=tiro||guarda?0:golpe;
  junta(D,o,0,15,0,h-.071*passo,.133*passo,giro*.43);
  junta(D,o,1,15,0,h-.06*passo,(tiro?-.191*u:.111*golpe+.112*passo),giro+.413*passo,.069+.072*lim(inclina,-1,1)+.162*golpe+.362*passo-.241*dor+.217*cai,.049*gira);
  junta(D,o,2,1,0,.566,.012,-giro*.78,-.052-.055*w-.162*dor-.153*golpe+.061*cai,.032*w);
  for(const s of [-1,1]){
   const j=s<0?3:6,ativo=s<0&&!tiro,emite=s>0&&tiro;
   const A=ponto(D,o,1,s*(.265+.054*passo),.335,s<0?.163*passo:0);
   const m=emite?u:ativo?golpe:0,fecha=ativo?su((m-.839)/.161):m;
   const dist=((e.q?.dist||2.7)-.591+.572*su((q+.0116)/.0116))/this.m.esc;
   const X=s*(s<0?.523+.181*abre:guarda?.391:.446+.053*abre+.163*passo)*(1-fecha)+(ativo?guarda?-.069:-.039:0)*fecha;
   const Y=(.941+.131*v*sin(a)*s+.026*w+.112*dor-.183*cai+(s<0?.217*abre:guarda?.198:.093*abre))*(1-m)+(emite?1.35/this.m.esc:.91)*m;
   const Z=(.276+.148*v*cos(a)*s+(s<0?-.361*abre:guarda?.256+.169*abre:.114*abre-.277*passo))*(1-m)+(emite?.7/this.m.esc-.25:dist-1.095)*m;
   const C=[s*(.492+.182*abre-.05*m+(s<0?-.197:.096)*passo),.49*(A[1]+Y)-.179+.132*m,.483*(A[2]+Z)-.119+.141*m+(emite?.173*u:0)];
   entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,[X,Y,Z]);
   if(s<0)junta(D,o,13,15,X,Y,Z,(-.447-.522*abre)*(1-m),H+(-.671-.558*abre+.099*v)*(1-m),-.337*(1-m));
   else junta(D,o,14,15,X,Y,Z,.307*(1-m),H+(guarda?-.159:.61-.422*abre)*(1-m),-.141*(1-m));
  }
 }
}
modelo('x20_t1',Picareta,1.023,1.461,.036,mineiro);
modelo('x20_t3',Picareta,1,1.461,.036,null,'x20_t1',{c43645:'286687',e87438:'3eb59f','483354':'21294e',f8c33a:'73eced'});
modelo('x20_t4',Picareta,1.147,1.461,.036,null,'x20_t1',{c43645:'b76a24',e87438:'f2ad32','483354':'72273a',f8c33a:'ffe17b'});

// A Sentinela encaixa duas fileiras de placas no peito e usa o gume dos
// antebraços para abrir os riscos de gelo. Os chanfros repetem a cruz.
const basalto=['29344b'],jade=['288995',.32],sombraGelo=['124363',.26],vidro=['4daecb',.28,.11],aurora=['c6ffff',.11,.97];
function estilha(F,altura,w,inclina,torce=0){
 F.em(0,0,0,inclina,0,torce,[w,altura,w]);
 F.lofa([[-.227,.66,.58],[.162,1,.91],[.748,.614,.64,0,-.09],[1,.024,.028,0,-.21]],5,{cores:(i,j)=>i===0?sombraGelo:i===1?[vidro,gelo,aco,jade,vidro][j%5]:j%2?gelo:fio});F.sai();
}
function sentinela(){
 const F=new Forma(2008);
 F.osso(0).lofa([[-.092,.243,.187],[.051,.207,.167],[.178,.187,.142]],8,perfil(sombraGelo,jade));
 F.osso(1).lofa([[-.038,.197,.159],[.211,.263,.211],[.46,.314,.217],[.528,.154,.134]],8,perfil(aco,sombraGelo,jade));
 for(let i=0;i<3;i++){
   const y=.062+i*.148,w=.207+i*.042;
   F.em(0,y,0);
   F.lofa([[-.066,w-.024,.176+i*.031],[.031,w+.014,.197+i*.03],[.057,w+.024,.209+i*.03],[.112,w+.014,.183+i*.028]],7,perfil(vidro,fio,gelo));F.sai();
 }
 F.em(0,.263,.251,-.18);
 placa(F,sombraGelo,0,0,0,los(.124,.191),.062);
 placa(F,jade,0,0,.041,los(.093,.134),.03);
 placa(F,luz,0,0,.066,los(.035,.124),.027);
 placa(F,aurora,0,.008,.075,los(.079,.026),.033);F.sai();
 F.osso(2).lofa([[-.149,.082,.124],[-.073,.209,.172],[.057,.184,.179],[.126,.239,.228],[.208,.186,.165],[.253,.151,.111]],7,perfil(jade,sombraGelo,vidro,gelo,fio));
 F.em(0,.207,0);estilha(F,.299,.111,-.277);F.sai();
 placa(F,aurora,0,.021,.189,los(.021,.076),.043);
 for(const s of [-1,1]){
   F.osso(2).em(s*.095,.011,.154,0,.441*s,.156*s);
   placa(F,tinta,0,0,.001,los(.127,.071),.039);
   placa(F,luz,0,.001,.031,los(.102,.022),.027);F.sai();
   F.em(.174*s,.044,-.021);estilha(F,.301,.089,-.438,-s*.383);F.sai();
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j).lofa([[-.112,.124],[.321,.134],[.677,.077],[1.143,.091]],6,perfil(jade,vidro,sombraGelo));
   F.osso(j+2).lofa([[-.136,.189,.217],[-.046,.226,.221],[.011,.223,.229],[.137,.156,.177],[.184,.119,.127]],7,perfil(sombraGelo,fio,vidro,gelo));
   for(let i=0;i<3;i++){F.em(s*(.074-.036*i),.112,-.125+.128*i);estilha(F,.369-.075*i,.107,-.431+.124*i,-s*.53);F.sai()}
   F.osso(j+1).lofa([[-.118,.102],[.224,.126],[.612,.118],[1.088,.095]],6,perfil(sombraGelo,vidro,jade));
   F.osso(s<0?13:14).lofa([[-.221,.111],[-.099,.161],[-.019,.168],[.067,.184],[.173,.088],[.643,.051],[.827,.005]],6,perfil(sombraGelo,luz,jade,gelo,vidro,fio));
   for(const b of [-1,1])F.curva([[.075*b,.041,.022],[.147*b,.133,.018],[.179*b,.414,.013],[.092*b,.611,.011]],[.061,.074,.046,.001],5,perfil(vidro,gelo,fio));
   F.osso(p).lofa([[-.139,.118],[.329,.128],[.688,.092],[1.084,.081]],6,perfil(sombraGelo,jade,vidro));
   F.osso(p+1).lofa([[-.053,.081],[.099,.142],[.246,.138],[.421,.116],[1.072,.086]],6,perfil(sombraGelo,gelo,vidro,jade));
   F.osso(s<0?16:17).lofa([[0,.149,.212,0,.058],[.046,.156,.216,0,.052],[.113,.149,.183,0,.037],[.194,.096,.098]],7,perfil(sombraGelo,vidro,gelo));
 }
 return F;
}
class Muralha extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const id=e.g?.id,cruz=id==='cruz',dois=id==='dois',linha=id==='tres'||id==='saque',l=dois?1:-1;
  const espera=u*(1-g),golpe=u*g,fecha=golpe*r,peso=golpe-.71*fecha;
  const giro=.057*v*cos(a)+.084*lim(vira,-1,1)+(cruz?1.327*espera-.873*peso:linha?-.353*espera+.221*peso:l*(.731*espera-.614*peso-.467*fecha));
  const h=.723+.022*w+.023*v*cos(a*2)+.044*lim(baixa,-1,1)-.116*espera-.059*peso-.203*cai;
  andar(D,o,giro*.461,h,a,v,u,0,.246);
  junta(D,o,1,15,0,h,.127*peso,giro,.077+.171*peso-.19*dor+.346*cai+.083*lim(inclina,-1,1),.057*gira);
  junta(D,o,2,1,0,.573,.09,-giro*.686,-.079-.037*w-.092*peso-.163*dor+.154*cai);
  for(const s of [-1,1]){
    const j=s<0?3:6,ativo=cruz||s===l||linha;
    const A=ponto(D,o,1,.374*s,.389,.006);
    junta(D,o,j+2,15,...A,giro,.019+.138*espera,-s*.087);
    const X=s*(.581+(ativo?.183:.061)*espera+(ativo?(cruz?.261:linha?-.214:-.141):.078)*peso);
    const Y=1.039+.051*w+.098*v*sin(a)*s-.21*cai+(ativo?(cruz?.11:linha?.291:.211)*espera+(cruz?.314*s:linha?.027:-.068)*peso:0);
    const Z=.382+.149*v*cos(a)*s+(ativo?-.303*espera+(cruz?.201:linha?.624:.391)*peso:.101*espera);
    const C=[s*(.583+.14*espera+.061*peso),.5*(A[1]+Y)-.17,.45*(A[2]+Z)-.074];
    entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,[X,Y,Z]);
    junta(D,o,s<0?13:14,15,X,Y,Z,s*(.336+.697*espera+(cruz?.972:linha?-.373:-.763)*peso),
       1.343+.047*w-.686*espera+(cruz?.38*s:.292)*peso,.154*s+.407*espera);
  }
 }
}
modelo('x20_o2',Muralha,1.251,1.413,.031,sentinela);
TIPOS.x20_o2.fazPele=cores=>pintar(sentinela(),cores);

// O corpo se dobra sobre os próprios punhos e ergue o mesmo rosto que
// aparecia na joia. Apenas um ator recebe a projeção da sombra e os golpes.
const rochedo=['385576',.15],ardosia=['163152',.17],cume=['5887a1',.2],quartzo=['86bbcb',.18],fenda=['3fbddd',.22,.64],coracao=['71eeff',.18,1.31],abismo=['101d39',.14];
const talhe=(...cores)=>({e:3.79,cores:i=>cores[i]});
function montanha(){
 const F=new Forma(2020);
 F.osso(0).lofa([[-.176,.272,.213],[-.117,.327,.251],[.037,.354,.281],[.089,.364,.257],[.17,.266,.212]],8,talhe(abismo,rochedo,cume,ardosia));
 F.osso(1).lofa([[-.126,.257,.211],[.051,.371,.269],[.137,.42,.31],[.287,.554,.361],[.472,.621,.37],[.594,.518,.314],[.663,.308,.232]],8,talhe(ardosia,rochedo,ardosia,rochedo,cume,ardosia));
 // Leito do diamante. Dois encaixes escuros separam as cores emissivas.
 F.em(0,.282,.357,-.118);
 placa(F,abismo,0,0,0,los(.262,.28),.147,.143);
 placa(F,cume,0,0,.061,los(.229,.239),.091,.122);
 placa(F,ardosia,0,0,.108,los(.181,.195),.046);
 placa(F,coracao,0,0,.13,los(.143,.149),.051,.29);
 placa(F,aurora,0,0,.16,los(.069,.111),.024,.2);
 F.sai();
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     const a=.147*i;
     F.em((.279+.201*a)*s,.128+a,.274+a*.18,-.029,s*.405,.384*s);
     bloco(F,i===2?cume:rochedo,0,0,0,.379+.101*a,.107,.125,.021);
     bloco(F,i===2?gelo:aco,0,-.012,.061,.309,.026,.029,.007);F.sai();
   }
   F.em(.237*s,.304,-.287,-.416,0,-.167*s);
   F.lofa([[-.331,.136,.102],[.064,.216,.194],[.266,.134,.104],[.504,.034,.034]],6,perfil(ardosia,rochedo,cume));F.sai();
 }
 F.osso(2).lofa([[-.269,.19,.182,0,.047],[-.177,.281,.243,0,.029],[-.078,.331,.297],[.101,.358,.283],[.181,.347,.272],[.293,.225,.177,0,-.069]],8,talhe(ardosia,rochedo,ardosia,rochedo,cume));
 F.em(0,.212,.103);estilha(F,.242,.092,-.26);F.sai();
 F.em(0,-.036,.269);
 F.lofa([[-.179,.063,.081],[.013,.089,.107],[.116,.063,.053]],6,perfil(ardosia,rochedo));F.sai();
 for(const s of [-1,1]){
   F.osso(2).em(.153*s,.036,.256,0,.341*s,.278*s);
   bloco(F,abismo,0,-.018,.006,.324,.137,.089,.013);
   bloco(F,coracao,0,-.025,.052,.219,.046,.054,.009);
   bloco(F,quartzo,-s*.017,.093,.061,.362,.096,.159,.029);
   F.sai();
   F.em(s*.24,-.128,.172,.167,s*.274,s*.154);
   F.lofa([[-.176,.042,.041],[-.083,.101,.092],[.048,.111,.097],[.116,.093,.084]],6,perfil(cume,rochedo,ardosia));F.sai();
   F.em(.112*s,-.197,.213,.163,s*.144,-s*.203);
   F.lofa([[-.17,.022,.034],[-.09,.084,.071],[.046,.093,.089]],5,perfil(cume,rochedo));F.sai();
   const j=s<0?3:6,p=s<0?9:11;
   F.osso(j+2).lofa([[-.173,.197,.187],[-.063,.32,.287],[.086,.319,.303],[.209,.261,.247],[.267,.141,.139]],7,talhe(ardosia,rochedo,cume,quartzo));
   for(let i=0;i<3;i++){
     F.em((.009+.088*i)*s,.116-.051*i,-.076+.102*i);
     estilha(F,.443-.068*i,.137-.016*i,-.281+.206*i,-s*(.293+.343*i));F.sai();
   }
   F.em(.007*s,.063,.251,-.047,s*.157,-s*.413);
   placa(F,ardosia,0,0,0,los(.149,.171),.071);
   placa(F,fenda,0,0,.043,los(.071,.121),.038);F.sai();
   F.osso(j).lofa([[-.146,.176],[.149,.235],[.432,.231],[.812,.17],[1.113,.166]],7,talhe(ardosia,rochedo,cume,ardosia));
   F.osso(j+1).lofa([[-.117,.14],[.071,.201],[.242,.286],[.379,.265],[.443,.264],[.722,.242],[.848,.239],[1.083,.163]],7,talhe(abismo,ardosia,rochedo,fenda,rochedo,cume,ardosia));
   F.osso(s<0?13:14);
   F.lofa([[-.306,.217,.227],[-.251,.267,.254],[.081,.261,.257],[.165,.214,.237],[.233,.166,.171]],8,talhe(ardosia,rochedo,cume,ardosia));
   for(let i=-1;i<=1;i++){
     const x=.153*i;
     F.em(x,-.067,.198,-.128,.061*i);
     F.lofa([[-.217,.061,.036],[-.154,.089,.083],[-.058,.088,.089],[-.017,.077,.084],[.114,.084,.089],[.176,.059,.063]],6,talhe(ardosia,rochedo,abismo,cume,quartzo));F.sai();
   }
   F.em(-.221*s,.003,.101,.279,.147*s,.281*s).cor(...rochedo).caixa(.161,.209,.259,.028).sai();
   F.em(.221*s,-.008,-.012,0,H*s);
   placa(F,abismo,0,0,.01,los(.162,.231),.081);
   placa(F,fenda,0,0,.059,los(.114,.163),.037);
   placa(F,rochedo,0,0,.077,los(.057,.114),.032);F.sai();
   F.osso(p).lofa([[-.144,.134],[.106,.183],[.516,.167],[.882,.143],[1.071,.134]],7,talhe(ardosia,rochedo,cume,ardosia));
   F.osso(p+1).lofa([[-.122,.112],[.057,.164],[.29,.193],[.416,.187],[.471,.191],[.876,.142],[1.09,.118]],7,talhe(abismo,rochedo,ardosia,vidro,rochedo,ardosia));
   F.osso(s<0?16:17);
   F.lofa([[0,.187,.247,0,.062],[.046,.204,.258,0,.058],[.171,.199,.228,0,.043],[.231,.146,.17],[.289,.129,.132]],8,talhe(abismo,rochedo,cume,ardosia));
   for(let i=-1;i<=1;i++){
     F.em(.116*i,.091,.241,0,.148*i);
     bloco(F,ardosia,0,0,0,.104,.131,.177,.026);
     bloco(F,quartzo,0,.046,.024,.096,.062,.159,.021);F.sai();
   }
 }
 return F;
}

// Os golpes de Dente chegam no quadro de batida. A pisada sobe da
// perna esquerda, o arco parte da direita e a marreta descarrega um só
// punho. O salto mantém a altura da simulação e abre os dois braços.
class Guarda extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   let {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,salto=id==='salto',marreta=id==='marreta',arco=id==='varrida',pisada=id==='pisada';
   const defesa=e.est==='quebrado'||e.est==='tonto';
   if(e.est==='carrega')this.preparado=id;
   else if(!defesa)this.preparado=null;
   if(defesa&&this.preparado===id&&id){
     u=1-su((e.t-.058)/.246);g=1;q=e.t;dor*=1-u;
   }
   const entra=e.est==='entra'?1-su((e.t-.183)/1.32):0;
   const solta=e.est==='entra'?su((e.t-.131)/.367)*(1-su((e.t-.542)/.63)):0;
   const fase=e.est==='fase'?su(e.t/.516)*(1-su((e.t-.821)/.612)):0;
   const fim=e.est==='cai'?su((e.t-.192)/.801):0;
   const joelho=defesa?cai*(1-su((e.t-(e.queb||2.7)+.468)/.468)):cai;
   const carrega=u*(1-g),bate=u*g,ergue=bate*su((q-.108)/.38),golpe=bate-ergue;
   const torce=.079*v*cos(a)+.057*lim(vira,-1,1)+(arco?-.599*carrega+.563*golpe+.333*ergue:marreta?-.382*carrega+.134*golpe:.081*fase);
   const h=.722+.019*w+.047*v*cos(2*a)+.029*lim(baixa,-1,1)-.221*entra-.138*joelho-.146*fim
     +(pisada?.097:salto?-.083:.036)*carrega-(salto?.181:.118)*golpe+.049*fase;
   const abaixa=.103+.041*lim(inclina,-1,1)+.479*entra+.204*joelho+.422*fim+.32*golpe-.148*carrega-.182*solta-.134*dor-.11*fase;
   // A sola avança com a perna em balanço. A perna oposta suporta o peso.
   const pulo=pisada?.438*carrega:0;
   const corre=arco&&e.est==='bate';
   andar(D,o,torce*.326,h,corre?e.t*12*PI:a,corre?1:v,0,0,.282,pulo);
   junta(D,o,1,15,0,h+.051,(salto?.104:.091)*golpe-.084*carrega,torce,abaixa,.039*gira-.083*marreta*carrega);
   junta(D,o,2,1,0,.768,.166,-.713*torce,-.111+.164*entra-.103*solta+.111*dor+.32*fim+.029*w-.149*golpe-.217*fase);
   for(const s of [-1,1]){
     const j=s<0?3:6,ativo=s<0||salto;
     const A=ponto(D,o,1,.597*s,.457,0);
     junta(D,o,j+2,15,...A,torce,.079*carrega,-s*(.162+.105*carrega));
     const sobe=(ativo?1:.112)*carrega,impacto=(ativo?1:.159)*golpe;
     const apoio=marreta&&s<0||salto;
     const leva=(arco||pisada?.693:1.688)*sobe;
     const abre=arco?sobe*.457:salto?.351*sobe:.073*sobe;
     const soltaMao=entra?1-su((e.t-(s<0?.821:.617))/.466):0;
     const cede=e.est==='cai'?su((e.t-(s<0?.106:.219))/.438):joelho;
     const contato=Math.max(soltaMao,cede,apoio?golpe:0);
     const xM=s*(.921+.021*w+.088*fase+.079*entra+abre+.133*dor+.121*joelho)+
       (ativo?(marreta?.752:arco?.967:0)*golpe:0);
     const yM=.579+.039*w+.084*v*sin(a)*s+.063*dor+leva+.172*ergue+.606*fase+(arco&&ativo?.307*golpe:0);
     const zM=.466+.117*v*cos(a)*s-.171*sobe+.193*entra+.17*joelho+.238*fim+.119*fase+
       (marreta?1.079:arco?.848:salto?.541:.119)*impacto;
     const M=[xM,yM*(1-contato)+.306*contato,zM];
     const C=[s*(1.032+.169*sobe+(marreta?-.23:.107)*impacto+.058*joelho),.497*(M[1]+A[1])-.136+.162*sobe+.145*impacto,.423*(M[2]+A[2])-.314+(marreta?.356:.111)*impacto];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,-s*.171+(arco?torce*.651:0),-.208*sobe*(1-contato),s*.126*sobe*(1-contato));
   }
   if(borda&&e.sala===borda.id){
     recolher(D,o,x,z);
     sustentar(D,o,x,z);
   }
 }
}
modelo('x20_chefe',Guarda,1.913,1.936,.069,montanha);
const tom=B.TOM.x20,entrada=tom.entra;
let borda;
tom.bordaGuarda=P=>{
 const s=P.andar===2&&P.salas.find(s=>s.tipo==='arena');
 if(!s)return borda=null;
 const cargas=[...new Set([...P.cel.values()].flat())].filter(c=>Math.hypot(c.x-s.cx,c.z-s.cz)<s.R+2);
 return borda={id:s.id,planos:s.f.pl,cargas,rampa:s.plat[0],piso:s.y};
};
tom.entra=function(p,P){
 entrada.call(this,p,P);
 const orla=tom.bordaGuarda(P);
 if(!orla)return;
 const s=P.salas[orla.id],cen=p.cen;
 const relevo=cen.g.getObjectByName('Guardião da Montanha');
 const fendas=cen.g.getObjectByName('Ruptura da joia');
 const cristal=cen.g.getObjectByName('Negativo no cristal');
 if(!relevo||!fendas||!cristal)return;
 // Mudar a emissão só desta pedra. O material compartilhado e os sinais
 // de cena ficam intactos. A cena descarta a função com os demais movimentos.
 const luz=cristal.geometry.attributes.aux,origem=luz.array.slice();
 let anterior=0;
 cen.movimentos.push(()=>{
   const e=s.ofi;
   if(e?.tipo!=='x20_chefe')return;
   relevo.visible=false;
   fendas.visible=true;
   const pulso=e.est==='entra'?1-su(e.t/.869):0;
   fendas.scale.x=fendas.scale.y=e.est==='entra'?.486+.514*su(e.t/.768):1;
   if(pulso===anterior)return;
   anterior=pulso;
   for(let i=2;i<origem.length;i+=4)luz.array[i]=origem[i]+6.17*pulso;
   luz.needsUpdate=true;
 });
};
let casco;
function recolher(D,o,x,z){
 const limites=[];
 for(const f of borda.planos){
   const d=f.d-f.nx*x-f.nz*z-.254;
   if(d<4.32)limites.push([f.nx,f.nz,d]);
 }
 for(const c of borda.cargas)if(!c.fora){
   const X=c.x-x,Z=c.z-z,r=Math.hypot(X,Z);
   if(r-c.r<4.32&&r>.01)limites.push([X/r,Z/r,r-c.r]);
 }
 if(!limites.length)return;
 if(!casco)contorno();
 for(let vez=0;vez<6;vez++){
   let move=false;
   for(const [a,b,d] of limites){
     let frente=0;
     for(let i=0;i<casco.length;i+=4){
       const l=o+casco[i],u=casco[i+1],v=casco[i+2],w=casco[i+3];
       const X=D[l]*u+D[l+1]*v+D[l+2]*w+D[l+3]-x;
       const Z=D[l+8]*u+D[l+9]*v+D[l+10]*w+D[l+11]-z;
       frente=Math.max(frente,a*X+b*Z);
     }
     if(frente<=d-.028)continue;
     move=true;
     const recuo=vez===0?Math.min(.674,(frente-d+.028)*.664):0;
     const peso=1-(d-.028+recuo)/frente;
     for(let l=o;l<o+216;l+=12)for(let n=0;n<4;n++){
       const j=l+n,c=n===3;
       const p=((D[j]-(c?x:0))*a+(D[j+8]-(c?z:0))*b)*peso+(c?recuo:0);
       D[j]-=a*p;D[j+8]-=b*p;
     }
   }
   if(!move)return;
 }
}
// Mesmos apoios em todos os quadros. Só medimos as faces de baixo ao
// cruzar a rampa. No tablado plano, os punhos já tocam a cota da raiz.
const apoios=[13,14,16,17],elos=[4,7,10,12],faces=[];
function contorno(){
 const F=montanha(),mapa=new Map();
 for(let i=0;i<F.p.length;i+=3){
   const v=[F.a[i*4/3]*12,...F.p.slice(i,i+3)];
   mapa.set(v.join(),v);
 }
 const pontos=[...mapa.values()];
 casco=Float32Array.from(pontos.flat());
 for(const j of apoios)faces.push(Float32Array.from(pontos.filter(([b,u,v])=>b===12*j&&v<(j<16?-.081:.142)).flat()));
}
function sustentar(D,o,x,z){
 const r=borda.rampa;
 if(!r)return;
 const d=B.geo.sd(r.f,x,z);
 if(d<-4.2||d>r.rampa+4.2)return;
 if(!casco)contorno();
 const base=borda.piso+r.h*lim(1-d/r.rampa,0,1);
 for(let j=0;j<4;j++){
   const l=o+12*apoios[j],f=faces[j],mao=j<2;
   let piso=10,baixo=10;
   for(let i=0;i<f.length;i+=4){
     const u=f[i+1],v=f[i+2],w=f[i+3];
     const X=D[l]*u+D[l+1]*v+D[l+2]*w+D[l+3];
     const Y=D[l+4]*u+D[l+5]*v+D[l+6]*w+D[l+7];
     const Z=D[l+8]*u+D[l+9]*v+D[l+10]*w+D[l+11];
     const altura=borda.piso+r.h*lim(1-B.geo.sd(r.f,X,Z)/r.rampa,0,1);
     baixo=Math.min(baixo,Y-base);
     piso=Math.min(piso,Y-altura);
   }
   const ajuste=(baixo-piso)*(mao?1-su(baixo/.707):1);
   D[l+7]+=ajuste;
   D[o+12*elos[j]+5]+=ajuste;
 }
}
})(window.BT);
