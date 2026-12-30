// X24 · Ninho suspenso. PROPOSTA de elenco de Vyrmheim.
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
function modelo(chave,rig,esc,cab,sobe,faz,base,pintura){
  const T=TIPOS[chave];
  Object.assign(T,{rig,tema:'draco',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();

const noite=['142134'],osso=['ffdda1',.18,.11],dente=['ffefcb',.24,.17],gema=['ffb51a',.15,1.48],fogo=['fc6226',.25,.16],luz=['ffffd6',0,2.3],DUPLA=[-1,1];
const lodo=['125460',.22],dorso=['069989',.26],fita=['56ded4',.23,.14],coral=['fc8833',.23,.09];
const curva=(F,c,p,r,n=5)=>F.cor(...c).curva(p,r,n);
function faca(F,p,r,c=[noite,coral,osso]){
 F.curva(p,r,5,{cores:i=>c[i]});
}
// O filete claro e a meia-lua atravessam as pregas sem sobrepor outra superfície.
// A nervura externa conduz o polegar. As demais voltam para a base da asa.
function vela(F,s,pulso,extremos,c){
 const [sombra,borda,tecido,faixa,fio]=c;
 const eixo=v=>[v[0]*s,v[1],v[2]],P=eixo(pulso);
 curva(F,sombra,[[0,0,0],[P[0]*.45,P[1]*.47,-.13],P],[.113,.093,.069],6);
 faca(F,[P,[P[0]+.04*s,P[1]+.12,P[2]+.048],[P[0]+.018*s,P[1]+.175,P[2]+.104],[P[0]-.012*s,P[1]+.193,P[2]+.15]],[.068,.053,.032,.002],[borda,fio,dente]);
 const tiras=[];
 for(let j=0;j<extremos.length;j++){
   const E=eixo(extremos[j]);
   const ponto=u=>[P[0]+(E[0]-P[0])*u+s*.027*sin(PI*u),P[1]+(E[1]-P[1])*u+.061*sin(PI*u),P[2]+(E[2]-P[2])*u+.098*sin(PI*u)];
   const dedo=[P,ponto(.45),ponto(.735),E];
   curva(F,j?borda:sombra,dedo,j?[.034,.023,.019,.009]:[.072,.055,.038,.006]);
   if(j<extremos.length-1)curva(F,fio,[ponto(.923),E,ponto(1.046)],[.023,.019,.001],4);
   if(j){
      const ant=tiras.at(-1),meio=dedo.map((v,i)=>v.map((x,k)=>P[k]+((x+ant[i][k])*.5-P[k])*[0,.93,.89,.758][i]+(k===1&&i?.039:0)));
      tiras.push(meio);
   }
   tiras.push(dedo);
 }
 for(let j=1;j<tiras.length;j++){
   const a=tiras[j-1],b=tiras[j];
   for(let i=1;i<4;i++){
     const face=i===1?[P,a[1],b[1]]:[a[i-1],a[i],b[i],b[i-1]];
     if(s<0)face.reverse();
     const verso=face.map(([x,y,z])=>[x,y-.014,z]).reverse();
     const metodo=i===1?'tri':'quad';
     F.cor(...(i===2?faixa:i===3?borda:tecido))[metodo](...face);
     F.cor(...(i===2?faixa:i===3?borda:tecido))[metodo](...verso);
     if(i===3)F.cor(...fio).quad(a[i],b[i],[b[i][0],b[i][1]-.014,b[i][2]],[a[i][0],a[i][1]-.014,a[i][2]]);
   }
 }
}
// Olho inclinado com arcada alta e a pupila vertical entre as pálpebras.
function olho(F,s,x,y,z,giro,k,c){
 F.em(s*x,y,z,-.047,giro*s,s*.201,k);
 const linha=[[-.115,-.002],[-.067,-.067],[.061,-.054],[.126,.063],[.023,.052]];
 const lamina=(q,z,h,t)=>placa(F,q,0,0,z,linha.map(([x,y])=>[x*t*s,y*t]),h);
 lamina(noite,.001,.063,1.31);lamina(gema,.032,.028,1);
 placa(F,noite,-.021*s,-.008,.051,los(.021,.058),.014);
 placa(F,luz,-.049*s,.018,.062,los(.012,.013),.012);
 placa(F,c,0,.069,.016,[[-.149*s,-.027],[.033*s,-.018],[.186*s,.046],[.027*s,.091]],.077,.14);
 F.sai();
}
// Cabeça de cunha e mandíbula independente. As presas centrais fazem o bote.
function serpente(){
 const F=new Forma(2401);
 F.osso(2);
 F.em(0,.033,0,H).lofa([[-.273,.129,.102,0,-.017],[-.108,.279,.177],[.045,.274,.161],[.206,.196,.086,0,.027],[.341,.169,.071,0,.043],[.396,.121,.049,0,.043]],8,perfil(lodo,dorso,dorso,lodo,dorso)).sai();
 F.em(0,-.067,.16,H).cor(...noite).lofa([[-.123,.148,.051],[.13,.182,.042],[.21,.109,.029]],6).sai();
 for(const s of DUPLA){
   olho(F,s,.213,.038,.127,.65,.951,fita);
   curva(F,noite,[[.074*s,.046,.322],[.111*s,.069,.288]],[.023,.017],5);
   for(let i=0;i<2;i++){
     const z=.31-.132*i;
     curva(F,dente,[[s*(.13+.037*i),-.028,z],[s*(.126+.034*i),-.09,z+.013],[s*.121,-.191+i*.064,z-.031]],[.042,.035,.001],5);
   }
   for(let i=0;i<2;i++)
     faca(F,[[.132*s,.009-.036*i,-.031],[.273*s,.03-.061*i,-.159],[.36*s,.036-.076*i,-.27],[.491*s,.053-.137*i,-.327]],[.115,.085,.043,.002],[lodo,i?dorso:fita,i?fita:osso]);
 }
 faca(F,[[0,.121,.056],[0,.215,-.067],[0,.243,-.182],[0,.29,-.313]],[.114,.079,.043,.002],[lodo,coral,osso]);
 F.osso(1).em(0,-.019,0,H).lofa([[-.09,.187,.077],[.043,.211,.076],[.268,.175,.047,0,.011],[.367,.133,.022,0,-.024]],7,perfil(lodo,lodo,['c69061'])).sai();
 F.em(0,.027,.062,H).cor('281426').lofa([[-.046,.144,.045],[.064,.188,.044],[.182,.155,.029,0,.022],[.289,.111,.021,0,.01]],7).sai();
 curva(F,['9f3141'],[[0,.063,.089],[0,.054,.179],[0,.04,.302]],[.029,.052,.023],5);
 for(const s of DUPLA)curva(F,dente,[[.147*s,-.023,.249],[.142*s,.082,.239]],[.031,.001],5);
 F.osso(0).em(0,0,0,H).lofa([[-.318,.17,.13],[-.108,.221,.171],[.117,.237,.198],[.29,.184,.155]],8,perfil(lodo,dorso,lodo)).sai();
 for(let i=0;i<3;i++)curva(F,i===1?coral:osso,[[0,-.104,-.168+.152*i],[0,-.173,-.177+.152*i],[0,-.19,-.25+.152*i]],[.171,.121,.012],5);
 F.osso(5).lofa([[-.218,.128],[.183,.193],[.883,.181],[1.273,.113]],7,perfil(lodo,dorso,lodo));
 for(const s of DUPLA){
    F.osso(s<0?3:4);
    vela(F,s,[.493,.277,.271],[[1.456,.446,-.143],[1.266,.157,-.47],[1.044,.064,-.647],[.647,-.062,-.679],[.374,.086,-.488],[.125,.041,-.214]],[noite,lodo,dorso,coral,osso]);
 }
 for(let i=0;i<7;i++){
   const r=.181-.019*i,u=r-.019;
   F.osso(6+i).em(0,0,0,-H);
   F.lofa([[-.327,r*.621],[.09,r],[.588,r*.934],[1.166,u*.996]],7,{cores:(j,k)=>k===3?osso:j===0?lodo:j===1?dorso:lodo});
   F.sai();
   curva(F,i%2?fita:coral,[[0,.621*r,-.117],[0,r*1.246,-.372],[0,r*1.72,-.826]],[r*.56,r*.39,.002],4);
 }
 F.osso(12);
 for(const s of DUPLA)faca(F,[[0,0,-.717],[.087*s,.03,-1.043],[.122*s,.047,-1.319],[.18*s,.123,-1.75]],[.063,.06,.047,.001],[fita,coral,osso]);
 return F;
}

const curvaDano=(q,d)=>q<0?lim(1+q/.158,0,1)**(5.41/Math.max(.337,d-.228)):1;
class Rasante extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,of=this.tipo==='x24_o1',esc=this.m.esc;
   const cruz=id==='cruz',longo=id==='saque',lado=id==='dois'?-1:id==='um'?1:0;
   const ang=cruz?2*PI*su((q+.317)/.474)*u:0;
   const hit=u*(of?g:curvaDano(q,(e.q?.dist||1.5)-1.08*esc)),recuo=hit*r;
   const golpe=hit-.774*recuo,pre=u*(1-(of?g:su((q+.172)/.172))),fase=5.923*t+this.sem*6;
   const incl=.108*lim(vira,-1,1)+.102*w+lado*(.68*pre-.92*hit+.241*recuo);
   const rodar=ang+incl*(1-golpe);
   const centro=1.002+.079*w+.066*v+.257*pre-.139*golpe-.352*cai+.061*dor;
   const alvo=of?(longo?.974:1.315):((e.q?.dist||1.5)-.218)/esc-.395;
   const frente=.729+.121*golpe+.091*pre;
   const empurra=golpe*(alvo-.85)-.31*pre;
   junta(D,o,0,15,0,centro,empurra,rodar,.106*v+.042*inclina+.164*pre-.201*dor,-.161*w+.067*gira-.309*lado*pre+.388*dor);
   const N=ponto(D,o,0,0,.018,.163);
   const M=ponto(D,o,0,.036*pre+.021*w,.194+.079*pre+.078*dor-.074*golpe-.102*cai,frente);
   entre(D,o,5,15,N,M);
   junta(D,o,2,15,...M,.119*pre+rodar,.052+.034*w-.151*pre+.083*golpe+.193*cai-.219*dor,-.081*w-.227*pre+.181*dor);
   junta(D,o,1,2,0,-.071,-.017,0,.094+.052*w+.659*pre+.384*(hit-recuo)+.149*dor,0);
   for(const s of DUPLA){
     const batida=(.352+.276*v)*sin(fase+.388*sin(a))*(1-u);
     junta(D,o,s<0?3:4,0,s*.213,.095,-.083,s*(.147+.236*v+.515*golpe+.299*cai),.227+.369*pre+.471*golpe,s*(.103+batida*(1-cai)+.468*pre-.186*golpe-.128*cai+.369*dor));
   }
   let P=ponto(D,o,0,0,.012,-.278);
   for(let i=0;i<7;i++){
     const onda=.562*sin(fase*.716-i*.826)+.098*w;
     const ry=rodar+lim(i*.535,0,1)*(onda*(1-golpe*.762)+(.106*i+.2)*pre-.261*lado*hit);
     const rx=(i<3?-.476:.363)+.111*sin(fase-i*.816)+i*.067*golpe+.71*(i<3?.447:-.186)*cai;
     const l=.243+.011*i;
     junta(D,o,6+i,15,...P,ry,rx,.104*i*onda,1,1,l);
     P=ponto(D,o,6+i,0,0,-1);
   }
 }
}
modelo('x24_t0',Rasante,.693,1.21,.018,serpente);
modelo('x24_t2',Rasante,.891,1.409,.017,null,'x24_t0',{'125460':'813118','069989':'f1800f','56ded4':'ffdc48','fc8833':'f55c19'});
modelo('x24_t5',Rasante,1.266,1.751,.001,null,'x24_t0',{'125460':'213351','069989':'4162a4','56ded4':'a3edff','fc8833':'23b4d4'});
modelo('x24_o1',Rasante,1.036,1.49,.013,null,'x24_t0',{'125460':'612033','069989':'b72231','56ded4':'ffcf71','fc8833':'fff4bc'});

// Wyvern de Voo. Os antebraços ocupam as duas asas. A quilha, o ferrão,
// duas pernas dobradas e o focinho curto distinguem a sombra da serpente.
const anil=['203352',.3],safira=['245984',.21],azul=['3c96ba',.23],gelo=['b4f5ff',.16,.19],ouro=['f8a332',.32,.12],cobre=['cc5522',.23];
function voo(){
 const F=new Forma(2422);
 F.osso(0).lofa([[-.36,.143,.15,0,-.074],[-.16,.249,.336,0,-.092],[.042,.292,.411],[.222,.278,.333,0,.054],[.316,.181,.223,0,.041]],8,perfil(anil,safira,azul,safira));
 F.em(0,-.029,.247,.214).lofa([[-.339,.044,.049,0,-.151],[-.13,.186,.141],[.011,.205,.168],[.181,.222,.166],[.267,.156,.102]],7,perfil(anil,cobre,ouro,osso)).sai();
 for(let j=0;j<3;j++){
   const z=-.032-j*.162,h=.247-j*.039;
   faca(F,[[0,h-.09,z],[0,h+.068,z-.041],[0,h+.121,z-.113],[0,h+.156,z-.197]],[.099,.083,.055,.003],[safira,azul,gelo]);
 }
 F.osso(9).lofa([[-.232,.117],[.1,.22],[.463,.237],[.827,.214],[1.284,.128]],7,{cores:(j,i)=>i===6||i===0?[cobre,ouro,osso,ouro][j]:[anil,safira,azul,safira][j]});
 F.osso(2).lofa([[-.204,.143,.197],[-.087,.26,.247],[.066,.299,.248],[.191,.229,.187,0,-.046],[.247,.137,.133,0,-.017]],8,perfil(anil,safira,safira,azul));
 F.em(0,-.008,.173,H).lofa([[-.126,.219,.149],[.089,.218,.11,0,.025],[.211,.201,.103,0,.054],[.284,.131,.074,0,.069]],7,perfil(safira,azul,safira)).sai();
 F.em(0,-.147,.209,H).cor(...noite).lofa([[-.128,.143,.049],[.076,.176,.069],[.215,.151,.027]],7).sai();
 for(const s of DUPLA){
    olho(F,s,.217,.039,.175,.596,1.11,azul);
    faca(F,[[.174*s,.085,-.063],[.237*s,.243,-.168],[.249*s,.363,-.264],[.22*s,.496,-.284]],[.129,.099,.062,.001],[anil,cobre,osso]);
    for(let j=0;j<2;j++) faca(F,[[.16*s,-.032-j*.081,.068],[.279*s,-.013-j*.087,-.036],[.338*s,.054-j*.105,-.17],[.381*s,.078-j*.105,-.296]],[.101,.095,.041,.003],[safira,j?azul:gelo,j?gelo:osso]);
    curva(F,noite,[[.102*s,.044,.321],[.142*s,.04,.359]],[.031,.019]);
    curva(F,dente,[[s*.169,-.089,.307],[s*.167,-.149,.315],[s*.148,-.211,.302]],[.043,.032,.003]);
 }
 faca(F,[[0,.058,.122],[0,.195,.124],[0,.29,.018],[0,.336,-.063]],[.074,.071,.043,.001],[safira,ouro,osso]);
 F.osso(1).em(0,-.023,.022,H).lofa([[-.173,.119,.052],[.056,.206,.094],[.242,.178,.061],[.308,.11,.047,0,-.016]],7,perfil(anil,safira,['b99068'])).sai();
 F.em(0,.033,.109,H).cor('32182a').lofa([[-.031,.146,.039],[.094,.168,.03,0,.007],[.194,.123,.021,0,.013]],6).sai();
 for(const s of DUPLA){
   F.osso(s<0?3:4);
   vela(F,s,[.502,.466,.194],[[1.395,.729,-.398],[1.238,.25,-.556],[.973,.027,-.674],[.717,-.157,-.639],[.521,-.097,-.478],[.186,.043,-.212]],[anil,safira,azul,gelo,osso]);
   const j=s<0?5:7;
   F.osso(j).lofa([[-.367,.098],[.203,.166],[.854,.137],[1.169,.099]],7,perfil(safira,anil,azul));
   F.osso(j+1).lofa([[-.19,.093],[.227,.091],[.798,.081],[1.002,.076]],6,perfil(anil,safira,anil));
   F.em(0,1.061,.077).cor(...safira).lofa([[-.117,.113,.147],[.063,.127,.178],[.164,.103,.147]],6).sai();
   for(let i=-1;i<=1;i++){
     curva(F,dente,[[.07*i,1.062,.152],[.09*i,1.143,.228],[.098*i,1.29,.255],[.093*i,1.371,.233]],[.048,.041,.025,.001],4);
   }
 }
 for(let j=0;j<5;j++){
   const r=.167-.025*j;
   F.osso(10+j).em(0,0,0,-H).lofa([[-.297,r*.679],[.083,r],[.487,r*.903],[1.197,r*.79]],6,perfil(anil,safira,azul)).sai();
   if(j!==4)curva(F,j%2?ouro:gelo,[[0,r*.424,-.082],[0,r*1.313,-.318],[0,r*1.823,-.589]],[.058,.044,.004],4);
 }
 faca(F,[[0,0,-.716],[.013,-.009,-1.232],[.012,.033,-1.853],[0,.142,-2.018]],[.082,.104,.064,.002],[anil,cobre,ouro]);
 return F;
}
class Voo extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,vidro=this.tipo==='x24_o2',tiro=this.tipo==='x24_t3',esc=this.m.esc;
   const pena=id==='penas',salto=id==='mergulho',arco=id==='meia',bico=id==='bico';
   const sai=vidro&&e.est==='cai'?su((e.t-.101)/1.263):0;
   const curva=vidro||tiro?g:curvaDano(q,(e.q?.dist||2)-1.037*esc);
   const pre=u*(1-su((q+.151)/.151)),hit=u*curva,volta=hit*r,imp=hit-.741*volta;
   const mira=tiro?su((q+.76)/.271)*(1-su((q-.034)/.223))*(e.est==='carrega'||e.est==='recupera'?1:0):0;
   const onda=(.419+.112*v)*sin(t*(5.79+4.2*sai)+this.sem*8+.254*sin(a));
   const h=1.043+.063*w+.051*v+.212*pre-.121*imp-.264*cai+6.381*sai;
   const ang=.091*lim(vira,-1,1)+.121*w+1.446*sai+(arco?-.759*pre+.907*imp:0);
   const pitch=.107*v+.04*inclina+.147*pre-.104*dor-.331*sai;
   const alvo=vidro?(bico?1.167:salto?.541:.77):tiro?.622:((e.q?.dist||2)-.226)/esc-.46;
   const Z=(alvo-.713)*imp-.215*pre-.435*mira;
   junta(D,o,0,15,3.91*sai,h,Z-2.9*sai,ang,pitch,.096*gira-.094*w-.281*dor-.39*sai);
   const N=ponto(D,o,0,0,.151,.215);
   const M=ponto(D,o,0,0,.378-.238*imp+.113*pre+.101*dor-.099*cai,.655+.067*imp+.219*dor);
   if(mira){
     M[0]*=1-mira;
     M[1]+=(1.35/esc+.133-M[1])*mira;
     M[2]+=(.7/esc-.457-M[2])*mira;
   }
   entre(D,o,9,15,N,M);
   junta(D,o,2,15,...M,ang*(1-mira),(.091+.031*w-.236*pre+.154*imp+.216*cai-.051*dor-.227*sai)*(1-mira),.073*w*(1-mira)+.197*dor);
   junta(D,o,1,2,0,-.146,.068,0,.112+.023*w+.548*pre+.295*(hit-volta)+.486*mira+.143*dor,0);
   for(const s of DUPLA){
     junta(D,o,s<0?3:4,0,s*.221,.164,-.149,s*(.161+.063*pre+.196*v+.409*dor+(salto?-.227:.339)*imp+.094*cai),+.467+.399*pre+.258*imp,s*(.043+onda*(1-u)+(pena?.45:.346)*pre-.432*imp-.116*cai+.033*dor));
     const j=s<0?5:7;
     const lev=.091*s*v*sin(a)+.061*v;
     junta(D,o,j,0,.176*s,-.069,-.193,s*.148,2.696+.162*pre+.417*v+.105*imp+lev,-.212*s,1,.323,1);
     const joelho=ponto(D,o,j,0,.922,0);
     junta(D,o,j+1,15,...joelho,ang+.246*s,3.524+.132*pre+.219*s*v*cos(a)-.618*imp+.28*sai,0,1,.266,1);
   }
   let P=ponto(D,o,0,0,.013,-.327);
   for(let i=0;i<5;i++){
     const giro=.394*sin(.823*i-3.92*t+this.sem*8);
     junta(D,o,10+i,15,...P,ang+giro*(i?.919:.193),-.163+i*.181+.189*pre+.17*imp+.134*w,0,1,1,.254);
     P=ponto(D,o,10+i,0,0,-1);
   }
 }
}
modelo('x24_t1',Voo,.889,1.499,.039,voo);
modelo('x24_t3',Voo,.891,1.501,.038,null,'x24_t1',{'203352':'522339','245984':'922328','3c96ba':'da4122','b4f5ff':'ffac34','cc5522':'872630','f8a332':'ff841e'});
modelo('x24_t4',Voo,.964,1.611,.041,null,'x24_t1',{'203352':'19252c','245984':'106067','3c96ba':'249675','b4f5ff':'c0e859','cc5522':'c47523','f8a332':'fbdb86'});
modelo('x24_o2',Voo,.975,1.632,.046,null,'x24_t1',{'203352':'245976','245984':'3abbe7','3c96ba':'8dd9ef','b4f5ff':'edfaff','cc5522':'38729a','f8a332':'8bfbff','ffdda1':'cafaff'});

// Guarda Vassala do Coro. A Marca de Sombra fecha a couraça. O ferro da
// mão esquerda é de arremesso e o da direita conduz a sequência de lanças.
const vinho=['841527',.142],sol=['ffcb54',.47,.093],bronze=['ac5624',.47],ferro=['283958',.45],aco=['607da0',.41],pele=['277d82',.24];
function vassala(){
 const F=new Forma(2403),m=TIPOS.telhados.m;
 B.PECAS.tronco(F,m,{roupa:vinho,quadril:noite,larg:1.063});
 B.PECAS.couraca(F,m,{base:ferro,tira:anil,friso:sol,larg:1.09});
 F.osso(0).lofa([[-.041,.187,.159],[.027,.197,.168],[.078,.181,.159],[.104,.19,.159]],9,perfil(bronze,noite,ouro));
 placa(F,sol,0,.031,.164,los(.081,.066),.033);
 F.osso(1);
 placa(F,bronze,0,.266,.198,los(.145,.135),.037);
 placa(F,sol,0,.275,.213,los(.115,.11),.024);
 placa(F,vinho,0,.278,.228,los(.083,.089),.015);
 placa(F,luz,0,.282,.239,los(.022,.048),.009);
 for(const s of DUPLA){
   for(let j=0;j<3;j++)
     placa(F,j===1?ouro:sol,s*(.129-.01*j),.322-.033*j,.198-.004*j,[[s*-.046,-.027],[s*-.051,-.005],[s*(.088-.019*j),.037],[s*.057,.004]],.027);
 }
 F.lofa([[.352,.175,.147],[.393,.221,.166],[.462,.167,.13],[.534,.114,.101]],8,perfil(vinho,['cb2836'],vinho));
 F.osso(2).lofa([[.006,.117,.118],[.094,.163,.165],[.215,.165,.153],[.302,.108,.096]],8,perfil(pele,lodo,pele));
 F.em(0,.107,.127,H).lofa([[-.053,.133,.077],[.049,.128,.062,0,.038],[.159,.089,.044,0,.036]],7,perfil(pele,dorso)).sai();
 F.em(0,.037,.128,H).lofa([[-.017,.116,.064],[.087,.116,.045],[.133,.096,.041,0,-.009]],7,perfil(lodo,noite)).sai();
 F.lofa([[.209,.173,.174],[.264,.192,.185],[.348,.153,.136,0,-.021],[.407,.075,.058,0,-.053]],9,perfil(ouro,ferro,aco));
 placa(F,sol,0,.259,.161,los(.048,.091),.056);
 for(let i=0;i<3;i++)curva(F,i===1?coral:vinho,[[0,.341,-.08-.071*i],[0,.476,-.161-.081*i],[0,.51,-.272-.086*i],[0,.436,-.404-.068*i]],[.053,.082,.063,.002],6);
 for(const s of DUPLA){
   F.osso(2);
   olho(F,s,.1,.157,.13,.543,.581,sol);
   curva(F,dente,[[.104*s,.076,.209],[.103*s,.004,.198]],[.022,.001],4);
   curva(F,noite,[[.064*s,.12,.236],[.084*s,.109,.23]],[.013,.01],4);
   faca(F,[[.104*s,.248,-.041],[.21*s,.299,-.079],[.248*s,.374,-.132],[.249*s,.44,-.169]],[.063,.054,.032,.003],[bronze,ouro,osso]);
   placa(F,ferro,.157*s,.174,-.052,los(.05,.154),.147);
   const j=s<0?7:10,b=s<0?3:5,a=s<0?13:14;
   F.osso(j).lofa([[-.176,.096],[.274,.122],[.693,.108],[1.176,.077]],7,perfil(vinho,noite,ferro));
   F.osso(j+1).lofa([[-.125,.073],[.056,.099],[.141,.101],[.693,.083],[1.104,.061]],7,perfil(aco,sol,ferro,anil));
   F.osso(j+2);
   F.em(0,0,.036,.0,0,0).lofa([[0,.091,.157],[.058,.108,.183,0,.039],[.116,.078,.142],[.189,.061,.081,0,-.048]],7,perfil(noite,ferro,anil)).sai();
   for(let i=-1;i<=1;i++)curva(F,osso,[[.057*i,.068,.183],[.063*i,.055,.241],[.076*i,.009,.286]],[.037,.032,.002],4);
   F.osso(b).lofa([[-.323,.091],[.035,.147],[.241,.142],[.331,.141],[.429,.106],[1.122,.078]],7,perfil(aco,ferro,sol,anil,vinho));
   F.osso(b+1).lofa([[-.198,.062],[.106,.084],[.211,.091],[.583,.071],[.674,.078],[.826,.063],[1.148,.064]],7,perfil(noite,ouro,ferro,bronze,pele,noite));
   F.osso(a).cor(...anil).caixa(.12,.13,.121,.018);
   const H=s<0?.774:.312;
   F.lofa([[-.19,.018],[-.14,.047],[-.112,.036],[.124,.031],[H-.08,.024],[H,.054],[H+.033,.047]],6,perfil(ouro,bronze,noite,['974c27'],ouro,sol));
   F.em(0,H,0,0,0,0,s<0?1:.762);
   F.cor(...gelo).fio([[0,-.042,.043,.041],[.094,-.106,.111,.064],[.264,-.049,.064,.041],[.458,0,.002,.002]]);
   placa(F,safira,0,.105,.027,los(.039,.138),.018);
   placa(F,gema,0,.109,.039,los(.022,.067),.012);
   F.sai();
   F.osso(s<0?16:17).em(0,0,0,-.449,.0,0,.546);
   vela(F,s,[.47,.396,-.022],[[1.14,.424,-.395],[1.047,-.048,-.55],[.826,-.428,-.638],[.505,-.549,-.516],[.136,-.267,-.346]],[ferro,anil,vinho,coral,osso]);
   F.sai();
 }
 return F;
}
class Coro extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,estoca=id==='risco3',duplo=id==='costas',lanca=id==='facas'||id==='fumaca';
   const arma=u*(1-g),hit=u*g*(1-.726*r),lado=id==='risco2'?1:-1;
   const giro=.114*lim(vira,-1,1)+.083*w+lado*(.52*arma-.652*hit)*(estoca?.352:1);
   const Y=.842+.023*w+.051*v*Math.abs(sin(a))-.105*arma-.196*hit-.352*cai;
   junta(D,o,0,15,0,Y,(lanca?-.02:.167)*hit,giro*.511,.087*v-.101*dor,.042*gira);
   junta(D,o,1,0,0,.124,0,giro*.489,.121*v+.027*inclina+(lanca?.04:.224)*hit+.173*cai-.261*dor,.045*w);
   junta(D,o,2,1,0,.488,.017,-giro*.736,.024*w-.138*arma-.173*hit+.507*cai,.079*dor);
   for(const s of DUPLA){
     const j=s<0?7:10,b=s<0?3:5;
     const A=ponto(D,o,0,.118*s,-.02,0);
     const pes=[.176*s,v*.165*Math.max(0,s*sin(a)),s*(.238*v*cos(a)+.058+.121*hit)];
     const K=[s*(.204+.037*arma),.528*(A[1]+pes[1])+.061,.069+.447*pes[2]+.166*hit+.18*cai];
     const tornozelo=[pes[0],pes[1]+.098,pes[2]];
     entre(D,o,j,15,A,K);entre(D,o,j+1,15,K,tornozelo);junta(D,o,j+2,15,...pes,.138*s);
     const usa=lanca?s>0:s===lado||duplo,l=usa?arma:0,d=usa?hit:0;
     const ombro=ponto(D,o,1,s*.225,.353,0);
     const M=[s*(.377+.213*l-(duplo||lanca?.129:.274)*d),Y+.184+.069*w+.096*v*s*sin(a)+.331*l+.092*d,
        .367+.061*v*s*cos(a)-.141*l+(estoca?.635:.396)*d];
     // O dardo aponta para a origem da salva inteira enquanto ela deixa a mão.
     const fumaca=id==='fumaca',abre=s>0&&lanca&&u?su((q+.184)/.182)*(1-su((q-(fumaca?.215:.042))/.182)):0;
     const T=fumaca?1.601:1.488,R=fumaca?-1.802:-1.616;
     if(abre){
       const ponta=.312+.458*.762;
       const L=[-ponta*sin(R)*sin(T),(fumaca?1.53:1.15)/this.m.esc-ponta*cos(T),(fumaca?.48:.7)/this.m.esc-ponta*cos(R)*sin(T)];
       for(let i=0;i<3;i++)M[i]+=(L[i]-M[i])*abre;
     }
     const C=[s*(.397+.159*l),Y+.112+.104*l+.091*d,.073+.069*s*v*cos(a)+.373*d];
     entre(D,o,b,15,ombro,C);entre(D,o,b+1,15,C,M);
     const giroD=s*(.136+.842*l-(estoca?.141:duplo||lanca?.119:.577)*d),fonte=.612+.082*w-.564*l+(estoca?.929:lanca?.763:1.076)*d;
     junta(D,o,s<0?13:14,15,...M,giroD+(R-giroD)*abre,fonte+(T-fonte)*abre,.07*s*(1-abre));
     junta(D,o,s<0?16:17,1,s*.169,.291,-.128,s*(.651+.061*w-.164*arma+.225*hit),.341+.196*v-.171*arma,s*(.23+.086*w+.085*arma-.205*hit+.229*v*sin(a)));
   }
 }
}
modelo('x24_o3',Coro,1.047,.931,.043,vassala);

// X24 · PROPOSTA. Uma só escultura para a guardiã do telhado e do Camarote.
// Em metros, olhando para +Z, com o eixo entre as duas patas como origem.
const J=[
 [0,1.594,-.237],[-.608,1.602,-.376],[0,2.68,1.97],
 [0,1.483,-.792],[.17,.892,-2.009],[2.452,.316,-2.807],
 [-.537,2.078,.357],[.537,2.078,.357],[2.312,3.334,.557],[1.542,2.419,-.605],
 [0,1.918,.512],[0,2.384,.713],[0,2.814,.963],[.608,1.602,-.134],
 [-2.312,3.334,.557],[0,0,0],[2.312,3.334,.557],[0,2.547,1.865]
];
function grande(){
 const F=new Forma(2424);
 F.va=.023;
 const tinta='101631',fundo='172441',mar='20365e',az='24568d',azul='337bb2',claro='6fc8dc',neve='c8eced';
 const ocre='bd7441',mel='e1a465',osso='ffdaa0',gelo='fff3d0',sol='ffb01b';
 const face=(c,m=.08,b=0)=>[c,m,b];
 const pintar=(cores,j,i)=>face(typeof cores==='function'?cores(j,i):typeof cores==='string'?cores:cores[j]);
 // Liga as secções sem separar a pele das duas juntas nas dobras.
 function pele(ids,n,f){
   if(typeof ids==='number'){F.o=ids;f();return}
   const a=F.a.length;f();let k=a;
   for(let j=1;j<ids.length;j++)for(let i=0;i<n;i++){
     for(const l of (F.inv?[j-1,j,j-1,j-1,j,j]:[j-1,j-1,j,j-1,j,j])){F.a[k]=ids[l];k+=4}
   }
   for(const l of [ids[0],ids.at(-1)])for(let i=0;i<3*n;i++){F.a[k]=l;k+=4}
   if(k!==F.a.length)throw Error('Secção inválida');
 }
 function sulco(id,cor,p,r,n=6,ach=1){
   pele(id,n,()=>F.curva(p,r,n,{ach,cores:(j,i)=>pintar(cor,j,i)}));
 }
 function volume(id,cor,q,n=8,e=2.55){
   pele(id,n,()=>F.lofa(q,n,{e,cores:(j,i)=>pintar(cor,j,i)}));
 }
 function chapa(id,cor,p,z,e,b=0,br=0){
   F.o=id;F.em(0,0,z).cor(cor,0,br).chapa(p,e,b).sai();
 }
 // Cabeça de testa larga. As faces planas entre a testa e as maçãs
 // recebem as órbitas. A região anterior do focinho alarga nas narinas.
 F.osso(2).em(0,2.68,1.97,.108);
 function cranio(id,cor,q){
   const r=q.map(([z,w,a,b,c])=>[
     [0,a,z],[w*.65,a-.12*(a-b),z],[w*.97,c,z],[w,.48*(b+c),z],
     [w*.71,b,z],[-w*.71,b,z],[-w,.48*(b+c),z],[-w*.97,c,z],[-w*.65,a-.12*(a-b),z]].reverse());
   F.o=id;F.pele(r,{cores:(j,i)=>pintar(cor,j,i)});
 }
 cranio(2,(j,i)=>[i===3||i===4?mar:az,az,i<2||i>6?azul:mar,fundo,az,azul,az,mar][j],[
   [-.57,.22,.24,-.21,.07],[-.35,.49,.45,-.28,.15],[-.034,.589,.505,-.259,.118],
   [.201,.48,.385,-.189,.093],[.423,.316,.188,-.21,.012],
   [.603,.382,.114,-.209,.027],[.787,.384,.124,-.231,.051],[.942,.291,.053,-.218,-.035],[.983,.197,-.02,-.142,-.046]]);
 // A linha da boca sobe na articulação; dois caninos longos por fora.
 cranio(17,'211327',[
   [-.113,.414,.026,-.303,-.091],[.174,.478,-.084,-.315,-.166],
   [.493,.338,-.131,-.312,-.176],[.773,.35,-.151,-.316,-.206],[.928,.244,-.158,-.309,-.229]]);
 cranio(17,(j,i)=>i===4||i===3?mel:[azul,osso,osso,gelo,osso][j],[
   [-.146,.37,-.037,-.328,-.111],[.18,.455,-.216,-.442,-.279],
   [.491,.354,-.237,-.404,-.29],[.698,.328,-.276,-.413,-.304],
   [.887,.265,-.258,-.401,-.296],[.956,.196,-.246,-.328,-.271]]);
 for(const v of DUPLA){
   F.inv=v<0;
   F.em(0,0,0,0,0,0,[v,1,1]);
   // O chifre nasce na arcada e curva para cima acima da têmpora.
   sulco(2,[mar,azul,claro,mel,osso,gelo],[
     [.119,.196,.334],[.304,.273,.363],[.492,.409,.103],[.539,.49,-.121],
     [.712,.719,-.465],[.867,.947,-.605],[.909,1.263,-.596]],
     [.106,.164,.224,.238,.146,.093,.003],7,.79);
   // Uma reentrância separa a segunda ponta do chifre principal.
   sulco(2,[mar,az,azul,claro],[
     [.325,.205,-.078],[.493,.25,-.203],[.679,.291,-.349],[.895,.396,-.628],[1.101,.555,-.869]],
     [.163,.192,.166,.119,.002],5,.77);
   // Escamas das bochechas presas à mandíbula.
   sulco(2,[mar,az,azul,claro],[
     [.389,-.152,.207],[.497,-.089,.043],[.623,-.053,-.208],[.756,.021,-.413],[.999,.157,-.665]],
     [.122,.218,.232,.141,.003],6,.75);
   sulco(2,[az,azul,claro],[[.271,-.199,.206],[.47,-.237,-.003],[.576,-.26,-.218],[.829,-.212,-.492]],
     [.108,.157,.105,.002],5,.81);
   // Órbita na diagonal para ver as duas íris de frente.
   F.em(.405,.103,.332,-.055,.774,0);
   const orbite=[[-.231,-.041],[-.152,-.136],[.048,-.151],[.162,-.078],[.26,.186],[.082,.138],[-.147,.041]];
   const iris=[[-.177,-.051],[-.096,-.101],[.057,-.089],[.132,-.025],[.179,.102],[.083,.069],[-.137,-.011]];
   chapa(2,'0b1327',orbite,.001,.153,.081);
   chapa(2,sol,iris,.089,.035,.109,.91);
   chapa(2,'17152b',[[-.063,-.025],[-.023,-.101],[.006,-.027],[-.007,.036],[-.048,.028]],.112,.015);
   chapa(2,'ffffdc',[[-.107,-.033],[-.082,-.052],[-.06,-.036],[-.071,-.009],[-.1,-.011]],.126,.012,0,1.4);
   sulco(2,[azul,claro,claro],[
     [-.216,.029,.034],[-.064,.099,.065],[.164,.181,.06],[.351,.296,-.026]],[.043,.079,.082,.008],5);
   sulco(2,[azul,claro],[[.011,-.152,.043],[.142,-.109,.046],[.335,.047,-.043]],[.029,.053,.004],5);
   F.sai();
   // Narina inclinada para fora.
   F.em(.271,.018,.886,-.594,.637,.091);
   chapa(2,mar,[[-.107,-.048],[.049,-.077],[.109,.033],[.068,.099],[-.019,.062]],.003,.102,.168);
   chapa(2,tinta,[[-.061,-.024],[.039,-.037],[.062,.026],[.031,.054],[-.02,.032]],.06,.021);
   F.sai();
   sulco(2,[osso,gelo],[[.314,-.144,.743],[.34,-.268,.739],[.332,-.411,.671]],[.079,.061,.003],5);
   sulco(2,[mel,gelo],[[.359,-.129,.508],[.364,-.216,.483],[.353,-.311,.438]],[.051,.044,.002],5);
   F.sai();F.inv=false;
 }
 // Escudo frontal em forma de pico.
 volume(2,[az,azul,claro,azul],[
   [.048,.102,.194,0,.391],[.268,.229,.205,0,.331],[.46,.233,.243,0,.125],
   [.602,.147,.173,0,-.02],[.826,.007,.011,0,-.306]],6,2.21);
 sulco(2,[azul,claro],[[0,.071,.663],[0,.146,.694],[0,.288,.582]],[.074,.076,.003],5);
 F.sai();
 // Pescoço e peito. A base é larga entre as coxas. As placas ventrais
 // afinam em V até o queixo. Os ângulos são os da tangente ao eixo YZ.
 const COL=[
   [0,1.465,-1.052,.316,.324,.171],
   [0,1.545,-.646,.596,.593,.23],
   [0,1.62,-.217,.71,.738,.163],
   [0,1.69,.12,.795,.815,.298],
   [0,1.843,.44,.757,.765,.699],
   [10,2.112,.633,.558,.596,1.176],
   [10,2.384,.713,.445,.414,1.423],
   [11,2.621,.797,.393,.352,1.039],
   [11,2.814,.963,.357,.34,.601],
   [12,2.903,1.221,.35,.352,.047],
   [12,2.846,1.552,.379,.372,-.273],
   [2,2.732,1.796,.377,.324,-.114]];
 const anel=(p,x,d,h=0,m=1)=>{
   const [_,y,z,w,r,t]=p;
   return [x*w*m,y+d*r*cos(t)*m+h*sin(t),z-d*r*sin(t)*m+h*cos(t)];
 };
 const escamas=[[0,-1,-.09],[.512,-.914,-.044],[.872,-.576],[1,.045],[.857,.566],[.453,.916],
   [0,1.067],[-.453,.916],[-.857,.566],[-1,.045],[-.872,-.576],[-.512,-.914,-.044]];
 const espinha=[],costelas=[],tons=[];
 for(let j=0;j<COL.length;j++){
   const a=COL[j],b=COL[j+1];
   const sec=(u,delta,cor,meia)=>{
     costelas.push(a[0]);tons.push([cor,meia,mar,az,azul,mar]);
     espinha.push(escamas.map(([x,d,h],i)=>{
       const f=[1,.759][Math.min(i,12-i)]||0;
       const p=anel(a,x,d-f*delta,h),q=b?anel(b,x,d-f*delta,h):p;
       return p.map((e,k)=>e+(q[k]-e)*u);
     }));
   };
   if(j>1&&j<9){
     sec(0,0,'b87346','995436');
     sec(.109,.086,gelo,osso);
     sec(.175,.083,j%2?'f9ce8b':osso,mel);
   }else sec(0,0,osso,mel);
 }
 pele(costelas,12,()=>F.pele(espinha,{cores:(j,i)=>face(tons[j][Math.min(i,11-i)])}));
 // A altura da crista diminui até o nascimento da cauda.
 for(const [j,taille,largeur] of [[1,.387,.188],[2,.473,.188],[3,.481,.184],[4,.413,.198],[6,.344,.158],[7,.438,.165],[8,.471,.172],[9,.475,.174]]){
   const a=COL[j],p=anel(a,0,.887),[x,y,z]=p;
   sulco(a[0],[mar,azul,claro],[p,[x,y+.176,z-.084],[x,y+taille*.812,z-taille*.459],[x,y+taille,z-taille*1.1]],[largeur,largeur*.91,largeur*.45,.002],5,.52);
 }
 for(const s of DUPLA){
   for(const [j,l] of [[4,.547],[5,.461],[6,.371],[7,.316],[8,.302]]){
     const a=COL[j],p=anel(a,s*.721,.133),[x,y,z]=p;
     sulco(a[0],[az,azul,claro],[p,[x+s*l*.27,y+.042,z-.087],
       [x+s*l*.441,y-.015,z-l*.651],[x+s*l*.457,y+.062,z-l*1.21]],[l*.321,l*.43,l*.33,.003],5,.667);
   }
 }
 // Das ancas ao jarrete recuado. Três dedos abertos sustentam o peso.
 for(const s of DUPLA){
   const id=s<0?1:13;
   F.em(0,0,s*.118);
   volume(id,[mar,az,az,mar,az],[
     [.726,.191,.244,.926*s,.326],[.921,.314,.351,.874*s,.31],
     [1.24,.419,.5,.758*s,.043],[1.51,.413,.549,.636*s,-.263],
     [1.616,.284,.361,.569*s,-.428],[1.733,.147,.203,.51*s,-.454]],9,2.337);
   volume(id,[mar,mar,az,azul,az],[
     [.461,.143,.201,.951*s,-.272],[.591,.187,.29,.935*s,-.247],[.763,.224,.343,.9*s,-.084],
     [.911,.213,.281,.899*s,.224],[1.029,.179,.153,.932*s,.337],[1.169,.141,.106,.919*s,.334]],7);
   volume(id,[mar,azul,az,mar],[
     [.088,.271,.257,1.073*s,.271],[.198,.291,.287,1.053*s,.231],
     [.337,.197,.214,.999*s,.086],[.56,.124,.184,.958*s,-.135],[.655,.137,.191,.933*s,-.25]],8);
   sulco(id,[mar,azul,osso],[[.979*s,.531,-.241],[1.022*s,.573,-.51],[1.057*s,.632,-.586],[1.106*s,.787,-.772]],
     [.127,.109,.076,.002],5);
   for(const i of [-1,0,1]){
     const x=(1.094+i*.248)*s,z=i?.697:.856;
     volume(id,[mar,az,azul],[
       [.001,.121,.219,x,z-.175],[.109,.146,.278,x,z-.203],
       [.183,.137,.268,x,z-.207],[.262,.089,.134,x-.038*i*s,z-.301]],6);
     sulco(id,[ocre,osso,gelo],[[x,.124,z-.137],[x+.026*i*s,.128,z+.016],
       [x+.064*i*s,.104,z+.145],[x+.089*i*s,.011,z+.232]],[.098,.104,.078,.002],6);
   }
   F.sai();
 }
 // A cauda faz contrapeso ao pescoço. O ferrão cor de mel se destaca
 // de perfil e de frente contra o fundo escuro da asa.
 const queue=[[0,1.533,-.581],[.041,1.398,-1.022],[.063,1.183,-1.498],[.17,.892,-2.009],
   [.499,.586,-2.543],[1.038,.376,-2.934],[1.826,.261,-3.014],[2.452,.316,-2.807],
   [2.918,.389,-2.293],[3.123,.43,-1.654],[3.063,.528,-1.153]];
 const qOs=[0,3,3,3,4,4,4,4,5,5,5],qR=[.476,.419,.322,.256,.209,.183,.161,.135,.115,.108,.129];
 sulco(qOs,(j,i)=>i===1||i===2?mel:i===5||i===6?azul:az,queue,qR,8);
 for(const i of [1,2,3,4,5,6,7,8]){
   const [x,y,z]=queue[i],r=qR[i],d=queue[i+1].map((a,j)=>a-queue[i][j]);
   sulco(qOs[i],[azul,claro],[[x,y+r*.702,z],[x+d[0]*.339,y+r*1.289,z+d[2]*.339],[x+d[0]*.671,y+r*1.721,z+d[2]*.671]],
     [r*.549,r*.447,.003],5);
 }
 sulco(5,[mar,az,ocre,mel,osso],[queue.at(-2),queue.at(-1),[2.954,.616,-.907],[2.863,.724,-.708],
   [2.721,.904,-.557],[2.455,1.214,-.437]],[.093,.172,.199,.157,.08,.002],6,.74);
 // O cotovelo aponta para trás e o polegar livre curva sobre o punho.
 // Cada dedo sustenta a aba seguinte. Um recorte em lua crescente
 // entre as pontas deixa a borda inteira reconhecível à distância.
 for(const s of DUPLA){
   const u=s<0?6:7,r=s<0?6:9,p=s<0?14:16;
   const mao=[2.312,3.334,.557];
   F.inv=s<0;F.em(0,0,0,0,0,0,[s,1,1]);
   sulco([0,u,u,u,r],(j,i)=>i===1?azul:i>=4?mar:az,[
     [.412,2.098,.397],[.75,2.204,.248],[1.041,2.285,-.057],[1.282,2.329,-.457],[1.537,2.441,-.637]],
     [.281,.266,.278,.219,.136],8,.857);
   sulco([u,r,r,r,p],(j,i)=>i>=4?az:mar,[
     [1.447,2.386,-.512],[1.579,2.437,-.572],[1.776,2.774,-.308],[2.068,3.099,.224],mao],
     [.158,.192,.235,.154,.15],7,.795);
   sulco(r,[az,azul,claro],[[1.471,2.439,-.537],[1.531,2.503,-.806],[1.544,2.618,-.997],[1.511,2.764,-1.211]],
     [.151,.147,.075,.002],5);
   sulco(r,[azul,azul,claro],[[1.592,2.513,-.471],[1.762,2.871,-.306],[1.897,3.08,-.05],[2.193,3.318,.383]],
     [.081,.126,.081,.002],6,.703);
   sulco(p,[mar,az,azul,claro],[[2.127,3.121,.32],[2.225,3.257,.523],mao,[2.494,3.398,.489],[2.854,3.512,.451]],
     [.15,.223,.237,.164,.041],7,.899);
   sulco(s<0?p:8,[az,ocre,osso,gelo],[mao,[2.143,3.522,.691],[2.049,3.669,.749],[2.042,3.838,.807],[2.129,4.004,.892]],
     [.145,.148,.126,.071,.00006],6);
   const dedos=[
     [[5.855,2.079,-1.457],.951,.38],
     [[5.143,1.371,-1.97],.581,.159],
     [[4.046,1.331,-2.357],.277,.09],
     [[2.902,1.439,-2.686],.06,.062],
     [[1.734,1.293,-2.454],-.037,.037],
     [[1.296,2.281,-.427],-.071,.035]];
   const espacos=[];
   const passos=[0,.271,.556,.786,.949,1];
   for(const [j,[e,barriga,arco]] of dedos.entries()){
     const ponto=t=>mao.map((x,k)=>x+(e[k]-x)*t+sin(PI*t)*[arco,barriga,.209][k]);
     const linha=j===5?[mao,[2.068,3.099,.224],[1.838,2.855,-.209],[1.624,2.568,-.518],
       [1.502,2.408,-.609],[1.296,2.281,-.427]]:passos.map(ponto);
     const ids=j===5?[p,r,r,r,r,u]:[p,p,p,p,p,p];
     if(j<5){
       sulco(ids,j?[mar,mar,mar,az,az]:[az,azul,azul,claro,neve],linha,
         j?[.08,.077,.063,.05,.046,.037]:[.163,.137,.099,.069,.055,.036],6);
       sulco(ids.at(-1),[mel,osso,gelo],[ponto(.956),e,ponto(1.023),ponto(1.057)],
         [.047,.056,.037,.002],5);
     }
     if(j){
       const [prev,ip]=espacos.at(-1);
       for(const a of [.361,.663]){
         const m=linha.map((q,i)=>q.map((x,k)=>mao[k]+((x-mao[k])*a+(prev[i][k]-mao[k])*(1-a))*
           [1,1,1,.987,.922,j===5?.958:.891][i]+[0,.088,.08][k]*sin(PI*passos[i])));
         espacos.push([m,a<.5?ip:ids]);
       }
     }
     espacos.push([linha,ids]);
   }
   const trama=['345384','446596','527cb1','5486ae','72bad1'];
   const sombra=['263859','344875','3c5584','476297','6ca8c6'];
   function tecido(c,pts){
     const k=F.a.length,pol=pts.length===3?'tri':'quad';
     F.cor(c,.103,.092)[pol](...pts.map(a=>a[0]));
     const ordem=pol==='tri'?[0,1,2]:[0,1,2,0,2,3];
     for(let i=0;i<ordem.length;i+=3){
       F.a[k+4*i]=pts[ordem[i]][1];
       F.a[k+4*(i+1)]=pts[ordem[i+(s<0?2:1)]][1];
       F.a[k+4*(i+2)]=pts[ordem[i+(s<0?1:2)]][1];
     }
   }
   for(let i=1;i<espacos.length;i++){
     const [A,ai]=espacos[i-1],[B,bi]=espacos[i];
     for(let j=1;j<passos.length;j++){
       const pts=[ [A[j-1],ai[j-1]],[B[j],bi[j]],[A[j],ai[j]] ];
       if(j>1)pts.splice(1,0,[B[j-1],bi[j-1]]);
       const costas=pts.map(([[x,y,z],id])=>[[x,y-.014,z-.014],id]).reverse();
       tecido((i%3===2?trama:sombra)[j-1],pts);
       tecido((i%3===1?trama:sombra)[j-1],costas);
       if(j===5)tecido(claro,[pts.at(-1),pts.at(-2),costas[1],costas[0]]);
     }
   }
   F.sai();F.inv=false;
 }
 for(let i=0;i<F.p.length;i+=3){
   const [x,y,z]=J[F.a[i*4/3]];
   F.p[i]-=x; F.p[i+1]-=y; F.p[i+2]-=z;
 }
 return F;
}
// A asa e o ferrão sobem antes de passar a corda. A pata que está
// virada para o poste fecha o apoio sem tirar a anca do lugar.
function beira(D,o,painel,cai,rig){
 const dt=rig.tempoDobra||0;rig.tempoDobra=0;
 const raiz=o+180,centroX=D[raiz+3],centroZ=D[raiz+11],k=D[raiz+5];
 const x=D[raiz]/k,z=D[raiz+8]/k;
 let cauda=0,pescoco=0,direita=0,esquerda=0,peA=0,peB=0;
 for(const v of painel){
   const sx=sin(v.t),sz=cos(v.t);
   const d=(centroX-v.x)*sx+(centroZ-v.z)*sz;
   if(d<-7.72)continue;
   const a=sx*x+sz*z,b=sz*x-sx*z;
   cauda=Math.max(cauda,su((d+3.091+Math.max(-2.64*b+.34*a,-3.12*b+1.82*a,3.37*a-1.58*b))/1.52));
   pescoco=Math.max(pescoco,su((d+1.971+3.48*b+.52*Math.abs(a))/1.54));
   direita=Math.max(direita,su((d+2.134+Math.max(-3.11*b-3.66*a,-5.91*a-1.76*b))/1.53));
   esquerda=Math.max(esquerda,su((d+2.134+Math.max(-3.11*b+3.66*a,5.91*a-1.76*b))/1.53));
   const perto=su((d+3.061)/1.443);
   peA=Math.max(peA,perto*su((a-.29)/.494));
   peB=Math.max(peB,perto*su((-a-.29)/.494));
 }
 // Antecipação antes da corda e retorno amortecido, inclusive nas investidas.
 const seguir=(anterior,alvo)=>anterior+lim((alvo-anterior)*Math.min(1,dt*18),-dt*3.6,dt*3.6);
 cauda=rig.caudaDobra=seguir(rig.caudaDobra||0,cauda);
 cai=rig.caiDobra=seguir(rig.caiDobra||0,cai);
 pescoco=rig.pescoco=seguir(rig.pescoco||0,pescoco);
 direita=rig.direita=seguir(rig.direita||0,direita);
 esquerda=rig.esquerda=seguir(rig.esquerda||0,esquerda);
 peA=rig.peA=seguir(rig.peA||0,peA);
 peB=rig.peB=seguir(rig.peB||0,peB);
 for(const id of [1,13]){
   const i=o+12*id,d=(id===1?-peB:peA)*.443*k;
   D[i+1]+=x*d;D[i+9]+=z*d;
 }
 const inclina=(grupo,ang,dx,dz)=>{
   if(!ang)return;
   const a=cos(ang),b=sin(ang),ux=x*dx-z*dz,uz=z*dx+x*dz;
   const p=o+12*grupo[0],px=D[p+3],py=D[p+7],pz=D[p+11];
   for(const id of grupo){
     for(let j=0;j<4;j++){
       const l=o+id*12+j,X=D[l]-(j===3?px:0),Y=D[l+4]-(j===3?py:0),Z=D[l+8]-(j===3?pz:0);
       const n=ux*X+uz*Z,t=(a-1)*n-b*Y;
       D[l]+=ux*t;D[l+4]+=(a-1)*Y+b*n;D[l+8]+=uz*t;
     }
   }
 };
 inclina(CAUDA,cauda*.512,.725,-.6887494619);
 inclina(PESCOCO,pescoco*(.269+.19*cai),0,1);
 inclina(ASA_D,direita*(.212+.137*cai),-.916515139,-.4);
 inclina(ASA_E,esquerda*(.194+.137*cai),.916515139,-.4);
 // A nervura junto do ferrão ergue a bainha da membrana.
 inclina([16,8],cauda*(.412+.097*cai),0,-1);
}


// Pivôs da garra e do pescoço medidos nos dois apoios altos do cesto.
const ESCALA=2.337278,pouso=new THREE.Vector3();
const CAUDA=[3,4,5],PESCOCO=[10,11,12,2,17],ASA_D=[6,14],ASA_E=[7,9,16,8];
const v3=(...q)=>new THREE.Vector3(...q),dif=(a,b)=>a.map((x,i)=>x-b[i]),mix=(a,b,t)=>a+(b-a)*t;
function liga(D,o,j,origem,fim,alvo){
 // Alonga apenas na direção do osso, preservando a largura da palma.
 const v=v3(...fim),a=v.clone().normalize(),w=v3(...alvo).sub(v3(...origem));
 const q=new THREE.Quaternion().setFromUnitVectors(a,w.clone().normalize());
 const k=w.length()/v.length()-1;
 const m=new THREE.Matrix4().makeRotationFromQuaternion(q).elements,b=o+15*12;
 junta(D,o,j,15,...origem);
 for(let u=0;u<3;u++){
   const r=b+4*u,l=o+12*j+4*u;
   const x=D[r]*m[0]+D[r+1]*m[1]+D[r+2]*m[2],y=D[r]*m[4]+D[r+1]*m[5]+D[r+2]*m[6],z=D[r]*m[8]+D[r+1]*m[9]+D[r+2]*m[10];
   const d=k*(x*a.x+y*a.y+z*a.z);
   D[l]=x+d*a.x;D[l+1]=y+d*a.y;D[l+2]=z+d*a.z;
 }
}
function articula(D,o,repouso,v){
 const {pre=0,imp=0,cai=0,dor=0,mostra=0,corte=0,frente=0,dupla=0,bate=0,rajada=0,
   w=0,passo=0,rumo=0,sobe=0,asa=0,voo=0,aterrissa=0,sopro=0,t=0,a=0}=v;
 const n=repouso?.n||0,h=repouso?.h||0,abre=repouso?.asa||0,l=1-n;
 const mae=(id,par,ry=0,rx=0,rz=0,k=1)=>{
   const [x,y,z]=dif(J[id],J[par]);junta(D,o,id,par,x*k,y*k,z*k,ry,rx,rz);
 };
 const altura=l*(.04*w+.078*passo*Math.abs(sin(a))+.128*pre-.115*imp+.084*mostra-.359*cai-.246*aterrissa);
 const cabeca=l*(.029*w-.066*pre+.095*imp+.105*cai-.078*dor+.123*aterrissa+.037*asa);
 junta(D,o,0,15,J[0][0],J[0][1]-.058611*n+altura,J[0][2]+.33418*n+l*((frente?.29:.121)*imp-.139*pre),
  l*(.071*rumo+corte*(.251*pre-.229*imp)),cabeca+.286863*n,l*(.046*passo*sin(a)+.052*corte*imp));
 for(const s of DUPLA){
   const id=s<0?1:13;
   const d=s*passo*sin(a)*l;
   const k=1-.19*cai-.126*aterrissa;
   junta(D,o,id,15,J[id][0],J[id][1]*k+Math.max(0,d)*.198+sobe*.379,J[id][2]+.309*d,
     .058*s*cai,.336*sobe,.062*s*sobe,1,k,1);
 }
 // Curva contínua entre o ombro e o queixo.
 mae(10,0,-.212889*n+.038*w*l,.504574*n+l*(.032*w-.108*pre+.069*imp+.153*cai-.069*mostra),0);
 mae(11,10,-.026488*n+.051*l*rumo,.206374*n+l*(-.058*w-.126*pre+.086*imp+.146*cai),0,1+.146*n);
 mae(12,11,.141294*n,-.366915*n+l*(-.092*pre+.061*imp-.07*cai),0,1+.146*n);
 mae(2,12,.532322*n+l*(.061*w-.211*corte*imp),.085997*n+l*(.137-.035*w-.025*pre-.069*imp-.164*dor-.053*cai),-.407901*n+.037*w*l,1+.146*n);
 mae(17,2,0,(.021+.016*w+.166*pre+.287*imp+.09*mostra+.207*sopro)*(1-cai)*l);
 const ar=asa*(.251+.169*asa)-.027*aterrissa,alta=l*(.071*w+.203*mostra+.194*pre-.081*imp+rajada-.095*bate-.012*cai);
 for(const s of DUPLA){
   const id=s<0?6:7,punho=s<0?14:16;
   const larga=alta+ar+s*corte*(.114*pre-.063*imp)+.127*voo+.079*sobe;
   mae(id,0,s*(.041*w+.108*passo-.101*pre+.139*imp-.177*cai)*l+(s<0?-.819*h:0),s<0?.091*h:0,
     s*(.69*larga+(s<0?.102*h:0)));
   if(s>0)mae(9,7,.049*voo,.087*imp,.168*larga);
   mae(punho,s<0?6:9,s*(.072*voo+.025*w*l+.127*cai)-(s<0?.244*h:0),
     l*(.037*asa+.041*pre+.062*cai),s*(.411*larga-.068*voo));
 }
 mae(8,16);
 // A mão sobre os pequenos abre antes da decolagem. A falange livre
 // solta a palha enquanto o cotovelo sobe e o leque sai por cima.
 if(h>0){
   const usa=(a,b)=>a.map((x,i)=>mix(x,b[i],h));
   const inverso=su((.272-h)/.272);
   const ossos=[7,8,9,16],normais=inverso?ossos.map(id=>D.slice(o+id*12,o+id*12+12)):null;
   const om=ponto(D,o,7,0,0,0),cot=usa(ponto(D,o,9,0,0,0),[1.616,2.21+.139*abre,1.379]);
   const pulso=usa(ponto(D,o,16,0,0,0),[1.172,2.622+.133*abre,2.352]);
   const dedo=usa(ponto(D,o,8,-.183,.67,.335),[1.63/ESCALA,.530284/ESCALA,6.36/ESCALA]);
   liga(D,o,7,om,dif(J[9],J[7]),cot);
   liga(D,o,9,cot,dif(J[16],J[9]),pulso);
   liga(D,o,8,pulso,[-.183,.67,.335],dedo);
   const k=1-.297*h;
   junta(D,o,16,15,...pulso,-H*h,(PI+.36-.19*abre)*h,0,k,k,k);
   if(inverso)ossos.forEach((id,i)=>{
     const off=o+12*id;
     for(let j=0;j<12;j++)D[off+j]=mix(D[off+j],normais[i][j],inverso);
   });
 }
 // O peso da ponta segue a curva do quadril com atraso.
 const cauda=t*2.31;
 mae(3,15,.102*sin(cauda)*l-.474*n,.061+.052*sobe+.015*w*l,0);
 mae(4,3,.145*sin(cauda-.737)*l-.147*n+.883*voo+.018*cai,.021*l*sin(cauda-.48),.042*l*sin(cauda-.463));
 mae(5,4,.152*sin(cauda-1.418)*l+.08*n+.986*voo-.091*cai,-.051*pre+.045*l*sin(cauda-.926)+.071*cai,l*(.073*sin(cauda-1.269)-.07*imp));
}
B.vigiaVyrmheim=(grupo,p,encaixes)=>{
 const el=new B.Elenco(grupo,1),F=grande();
 el.registra('sentinela',F,1);
 const m=el.tipos.sentinela.m;
 m.name='Guardiã dos corvos';m.castShadow=false;
 m.geometry.addEventListener('dispose',()=>{el.tex.dispose();el.prof.dispose()});
 const vigia={grupo,p,encaixes,cedeu:false,el,m,batida:0,
   espreita(t,batida){
     this.batida=batida;
     el.inicio();
     const D=el.dados,o=el.poe('sentinela',0,0,1,0,.5,.5,.5);
     D.set([0,0,-ESCALA,p.pouso.x,0,ESCALA,0,p.pouso.y,ESCALA,0,0,p.pouso.z],o+180);
     articula(D,o,{n:1,h:1,asa:batida},{});
     el.fim();
   }};
 vigia.espreita(0,0);
 return vigia;
};
class Guardia extends Anima{
 atualiza(dt,e,t){
   this.tempoDobra=dt;
   super.atualiza(dt,e,t);
   if(e.est==='carrega')this.preparo=e.g;
   if(this.ant==='carrega'&&(e.est==='tonto'||e.est==='quebrado'))this.aparo=this.preparo;
   if(!['quebrado','tonto'].includes(e.est))this.aparo=null;
   this.ant=e.est;
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   if(e.g?.id==='dobras'&&this.quadro===e.est&&this.instante===e.t&&this.memoria){
     this.off=o;D.set(this.memoria,o);return;
   }
   const telhado=e.est==='entra'?window.jogo?.pal?.cen?.abrigo:null;
   if(telhado&&!this.origem){
     telhado.encaixes.pouso.getWorldPosition(pouso);
     this.origem={x:pouso.x,y:pouso.y,z:pouso.z,ang:telhado.grupo.rotation.y-H,asa:telhado.batida};
   }
   const A=telhado&&this.origem,instante=A?e.t:2;
   const voo=su((instante-.182)/1.648),onda=sin(PI*voo);
   const chegada=su((instante-1.382)/.448),sobe=su(instante/.379)*(1-chegada);
   const abre=su((instante-.033)/.491),ergue=su((instante-.137)/.543);
   const asa=sin((instante-.061)*10.617)*sobe;
   if(A){
     const rumo=Math.atan2(x-A.x,z-A.z);
     x=A.x+(x-A.x)*voo;y=A.y+(y-A.y)*voo+2.154*sobe+4.996*onda;z=A.z+(z-A.z)*voo;
     yaw=A.ang+Math.atan2(sin(rumo-A.ang),cos(rumo-A.ang))*su((instante-.117)/.786)+Math.atan2(sin(yaw-rumo),cos(yaw-rumo))*su((instante-1.071)/.729);
     k=ESCALA*Math.pow(k/ESCALA,su((instante-.126)/1.591));
   }
   let {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   if(this.aparo){u=1-su(e.t/.284);g=1;r=su(e.t/.212);cai*=1-u;dor*=1-u}
   const id=(this.aparo||e.g)?.id;
   const lua=id==='lua',dupla=id==='dobras',salva=id==='petalas';
   const corte=id==='c1'?1:id==='c2'?-1:0,frente=id==='c3'||id==='bote';
   const mostra=e.est==='fase'?su(e.t/.421)*(1-su((e.t-.882)/.594)):0;
   const pre=u*(1-g),hit=u*g,imp=hit*(1-.696*r);
   const curva=lua&&u?2*PI*su((q+.64)/.802):0;
   const bate=dupla&&u?su((q-.481)/.206)*(1-su((q-.717)/.228)):0;
   const rajada=salva?.224*pre:dupla?.191*pre:0;
   if(curva)junta(D,o,15,15,0,0,0,curva);
   articula(D,o,A?{n:1-ergue,h:1-abre,asa:A.asa}:null,{
     pre,imp,mostra,corte,frente,dupla,bate,rajada,cai,dor,w:w*chegada,passo:v*chegada,rumo:lim(vira,-1,1),
     sobe,asa,voo:onda,aterrissa:su((instante-1.628)/.175)*(1-su((instante-1.803)/.197)),sopro:salva*u,t,a
   });
   const mapa=window.jogo?.pal?.P,arena=mapa?.salas?.at(-1),bordas=mapa?.bacia?.salas?.at?.(-1)?.pain;
   if(bordas&&arena&&chegada===1&&Math.hypot(x-arena.cx,z-arena.cz)<arena.f.R+1)beira(D,o,bordas,cai,this);
   this.quadro=e.est;this.instante=e.t;
   if(e.g?.id==='dobras'){
     this.memoria??=new Float32Array(216);
     this.memoria.set(D.subarray(o,o+216));
   }
 }
}
modelo('x24_chefe',Guardia,1,1.543,.308,grande);
})(window.BT);
