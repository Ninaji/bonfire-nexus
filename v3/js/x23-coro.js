// X23 · Ecos adiantados. PROPOSTA de arte para Sopro Invernal e Vaurin.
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
  Object.assign(T,{rig,tema:'nordico',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();

// A mesma lente, caixa e dois compassos do construto da Academia.
// As duas pontas se armam em diapasão. A íris se abre uma fração antes.
class Servo extends TIPOS.x22_t0.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   const {u,g,q,r,v,a,w,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const retrato=!e.q,linha=this.tipo==='x23_t1',tiro=this.tipo==='x23_t3',guarda=!linha&&!tiro;
   const esc=this.m.esc,pre=u*(1-g),golpe=u*g,volta=r*golpe;
   const pulso=e.est==='carrega'?su((q+.32)/.15)*(1-su((q+.16)/.158)):0;
   const iris=.43+.235*u+.566*pulso;
   junta(D,o,1,2,0,0,.224,0,0,0,iris,iris,1);
   for(const s of [-1,1]){
     const mira=tiro&&s>0?u*(1-r):0;
     const j=s<0?3:6,arma=s<0?13:14;
     const A=ponto(D,o,0,.253*s,.067,.061);
     const ativo=s<0||guarda,bate=ativo&&!tiro?golpe-.682*volta:0;
     const ponta=((e.q?.dist||2)-.43+.36*su((q+.01)/.01))/esc;
     const l=(retrato?.459:.525)+bate*(linha?.951:.48),az=s*((retrato?-.22:.183)+.181*pre)*(1-bate)*(1-mira);
     const ang=guarda?.29+.23*pre+1.272*bate:tiro?1.055-.847*mira:1.447-.412*pre+.113*bate;
     const abre=.361+.08*w+.28*pre-.21*bate-.274*mira;
     const X=s*((guarda?.28:retrato?.403:.537)+.067*dor+(linha?.082*pre:0)-(guarda?.142:.506)*bate-.537*mira);
     const Y=(.668+.05*w+.069*v*sin(a)*s+.146*dor-.073*cai+.21*pre)*(1-mira)
              +mira*(1.35/esc-.946*l*cos(ang))+.315*bate;
     const mz=guarda?.525:.229;
     const Z=(mz+.081*v*cos(a)*s-(linha?.28:.006)*pre+bate*(ponta-.946*l-mz))*(1-mira)
              +mira*(.7/esc-.946*l*sin(ang));
     const M=[X,Y,Z];
     const C=[s*(.476+.133*pre+.112*mira),.5*(A[1]+Y)-.162+.113*mira,.491*(A[2]+Z)-.119+.094*bate];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,arma,15,...M,az,ang,0,1,l,1);
     junta(D,o,j+2,15,...M,az,ang+abre,0,1,l,1);
   }
 }
}
modelo('x23_t1',Servo,.718,1.39,.011,null,'x22_t0',{
 '20646d':'0e344c','16bab1':'009bb7','49fff2':'5beefe','c9ebf4':'7df1ff',
 'c0682d':'e57b32','ffbd50':'ffae45','843c24':'61271b','a4212b':'297689','edd4a1':'8af6fa'
});
modelo('x23_t3',Servo,.708,1.39,.011,null,'x23_t1',{
 '0e344c':'7c261f','009bb7':'e03d14','5beefe':'ffec4d','7df1ff':'ffdb72','e57b32':'b54928','8af6fa':'ffcf4e'
});
modelo('x23_t4',Servo,.811,1.41,.011,null,'x23_t1',{
 '0e344c':'0b4542','009bb7':'258055','5beefe':'a2ff62','7df1ff':'e8ff76','e57b32':'b45a21','8af6fa':'bcff84'
});

const fundo=['08192d',.19],azul=['133755',.31],bruma=['2c688d',.19,.075],lago=['288da7',.34,.15],
  lume=['45d9ed',.21,.47],neve=['b6f3ff',.25,.22],gelo=['f1ffff',.13,.55],
  brasa=['fd5728',.12,.59],olho=['ffdf56',.05,1.75];
// O lado escuro da lasca olha para o corpo. O outro recebe a luz da borda.
function lasca(F,x,y,z,rx,ry,rz,r,h,cores=[azul,lago,neve]){
 F.em(x,y,z,rx,ry,rz).lofa([[-.113*h,.52*r,.43*r],[.19*h,r,.69*r],
   [.64*h,.75*r,.449*r,0,-.082*h],[h,.016*r,.027*r,0,-.24*h]],5,perfil(...cores)).sai();
}
function aberracao(){
 const F=new Forma(2301);
 for(let i=0;i<3;i++){
   const prata=['eaffff',.1,1.23],ciano=['93faff',.06,.812],fim=['54c9ee',.12,.396];
   const curva=[];
   for(let j=0;j<=9;j++){
     const u=j/9,r=.0041+.034*(1-u)**.626;
     curva.push([u,r*.43,r,.03*sin(PI*u),-.117*sin(PI*u)]);
   }
   F.osso(9+i).lofa(curva,5,{cores:j=>j<3?prata:j<7?ciano:fim});
 }
 // A faixa de nevoeiro faz duas curvas antes de se abrir na gola.
 F.osso(0).lofa([[0,.021,.013,-.26,-.31],[.082,.12,.072,-.021,-.209],[.153,.152,.111,.088,-.142],
   [.328,.136,.129,.087,-.086],[.49,.114,.128,-.084,-.076],[.64,.169,.151,-.118,-.069],
   [.796,.197,.184,-.057,-.013],[1,.261,.212],[1.157,.317,.192],[1.343,.18,.14,0,.074]],
   8,perfil(neve,lume,bruma,lago,azul,bruma,azul,fundo,lago));
 for(const s of [-1,1]){
   F.em(.101*s,.42,-.136,-.54,1.1*s,-2.84*s);
   lasca(F,0,.01,0,.52,.1,0,.081,.437,[lago,lume,neve]); F.sai();
   F.em(s*.122,.93,.026,-.214,.442*s,-.733*s);
   F.lofa([[-.254,.011,.023],[-.083,.118,.144],[.113,.177,.203],[.283,.183,.236],[.314,.173,.219],[.422,.129,.135]],
      6,perfil(lago,azul,fundo,lume,bruma));
   lasca(F,0,.302,-.078,-.636,.35*s,0,.155,s<0?.486:.373);
   lasca(F,.077*s,.183,-.089,-.742,.311*s,-.48*s,.073,.412);
   F.sai();
   lasca(F,.061*s,.671,.07,.33,.09,-.953*s,.064,.253,[azul,lume,lago]);
 }
 F.em(0,1.001,.195,.11);
 placa(F,azul,0,0,0,los(.168,.242),.078,.2);
 placa(F,brasa,0,0,.045,los(.069,.141),.016);
 placa(F,olho,0,.016,.056,los(.033,.069),.011); F.sai();
 // A máscara tem dois gumes desencontrados e uma fenda de metal queimado.
 F.osso(2).lofa([[-.232,.087,.072,0,.08],[-.165,.179,.168,0,.04],[-.08,.234,.191],
   [.049,.244,.212],[.151,.216,.205,0,-.031],[.233,.122,.125,0,-.071]],8,perfil(azul,lago,fundo,azul,bruma));
 for(const s of [-1,1]){
   F.em(s*.104,-.012,.174,-.081,.387*s,s*.269);
   placa(F,fundo,0,-.018,.001,los(.126,.092),.051);
   placa(F,brasa,0,-.024,.032,los(.103,.043),.017);
   placa(F,olho,-s*.014,-.026,.046,los(.052,.031),.014);
   F.em(0,.071,.012,0,0,-.33*s);
   placa(F,bruma,0,0,0,[[-s*.116,-.066],[s*.18,.006],[s*.138,.097],[-s*.064,.139]],.093,.163);
   placa(F,neve,0,0,.054,[[-s*.115,-.061],[s*.165,.004],[s*.172,.029],[-s*.069,-.011]],.012,0);
   F.sai().sai();
   lasca(F,s*.154,.134,-.027,-.473,s*.25,-s*.42,.112,s<0?.502:.272);
   lasca(F,s*.161,-.047,.09,-.632,s*.358,-s*2.92,.071,s>0?.269:.189,[azul,lago,neve]);
 }
 lasca(F,0,.134,.049,-.266,.2,.053,.107,.27,[fundo,lago,lume]);
 for(const s of [-1,1]){
   const j=s<0?3:6;
   F.osso(j).lofa([[-.057,.142],[.266,.128],[.572,.091],[.964,.074],[1.038,.103]],6,perfil(azul,bruma,lago,lume));
   F.osso(j+1).lofa([[-.094,.098],[.108,.115],[.161,.128],[.269,.132],[.6,.111],[.844,.081],[.941,.097],[1.076,.085]],
      7,perfil(fundo,lume,bruma,azul,fundo,brasa,azul));
   F.osso(s<0?13:14).lofa([[-.08,.085],[.063,.125,.097],[.096,.14,.112],[.207,.159,.128],[.267,.095,.087]],7,perfil(lago,lume,azul,bruma));
   for(const i of [-1,0,1]){
     const h=i?.492:.59;
     F.em(i*.093,.174,0,0,0,-.192*i);
     F.lofa([[-.04,.042,.039],[.049,.071,.083],[.108,.072,.072],[h*.58,.048,.051,0,-.064],[h,.003,.002,0,.016]],
       5,perfil(azul,lume,neve,gelo));F.sai();
   }
 }
 return F;
}
class Vaurin extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,of=this.tipo==='x23_o1',bruto=this.tipo==='x23_t5',corte=this.tipo==='x23_t2'||id==='meia'||id==='meia2';
   const lado=id==='meia2'?1:-1,alto=bruto||id==='garra',duplo=bruto||id==='bote'||id==='chuvisco';
   // A massa se afasta do eixo da investida quando o eco cruza a linha.
   const passa=id==='bote'&&e.est==='bate'?su(e.t/.063)*(1-su((e.t-.101)/.062)):0;
   const l=o+180;
   D[l+3]-=D[l]*1.381*passa;
   D[l+11]-=D[l+8]*1.381*passa;
   for(let i=9;i<=11;i++)junta(D,o,i,15,.0037*(i-10),.914,0,0,0,0,.00001,.00001,.00001);
   const prepara=u*(1-g),solta=u*g,volta=solta*r,estende=solta-.766*volta;
   const torcao=.09*w+.132*v*sin(a)+.088*lim(vira,-1,1)-lado*(corte?.47:.185)*(solta-prepara);
   const h=.033+.053*(1+w)+.049*v+.11*prepara,comprime=1-.242*cai-.022*estende;
   junta(D,o,0,15,0,h,.223*estende,torcao,.082*inclina+.117*v-.14*dor,.078*gira+.08*w,1,comprime,1);
   junta(D,o,2,0,0,1.384,.164,-torcao+.065*w,.112*v-.223*prepara+.16*solta-.278*dor+.381*cai,.06*w);
   const alcance=of?(id==='bote'?2.084:id==='garra'?1.66:id==='chuvisco'?1.12:1.88):((e.q?.dist||1.5)-.428+(bruto?.526:corte?.36:.413)*su((q+.01)/.01))/this.m.esc;
   for(const s of [-1,1]){
     const j=s<0?3:6,ativo=s===lado||duplo,at=ativo?estende:0,arma=ativo?prepara:0;
     const A=ponto(D,o,0,s*.348,1.164,.021);
     const X=s*(.631+.081*dor+(corte?.415:.142)*arma-(id==='chuvisco'?-.058:duplo?.423:.59)*at+(ativo&&corte?-.49*volta:.05*volta));
     const Y=(.797+.068*w+.102*v*sin(a)*s+.075*dor-.165*cai+.282*arma+(alto?.719*arma:0))*(1-at)+(id==='chuvisco'?1.59:bruto?.857:1.017)*at;
     const Z=.271+.099*v*cos(a)*s-(corte?.543:.201)*arma+at*(alcance-.764-.271)+(ativo&&corte?.642*volta:0);
     const M=[X,Y,Z],C=[s*(.584+.17*arma),.5*(A[1]+Y)-.129+.161*arma,.49*(A[2]+Z)-.242+.189*at];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     const ang=2.206+(alto?-1.942:-.72)*arma-.636*at;
     const az=s*(.136+(corte?1.11:.313)*arma-.136*at-(corte&&ativo?1.448*volta:0));
     const garra=s<0?13:14;
     junta(D,o,garra,15,...M,az,ang,.183*s*(1-at));
     if(of&&!duplo&&ativo){
       const torce=at*(corte?.996:.676)*s;
       for(let i=o+garra*12;i<o+garra*12+12;i+=4){
         const a=D[i],b=D[i+2];
         D[i]=cos(torce)*a-sin(torce)*b;D[i+2]=sin(torce)*a+cos(torce)*b;
       }
     }
   }
 }
}
modelo('x23_t0',Vaurin,.688,1.057,.018,aberracao);
modelo('x23_t2',Vaurin,.894,1.057,.018,null,'x23_t0',{'133755':'12423c','2c688d':'258f80','288da7':'22aa78','45d9ed':'7dfccc','b6f3ff':'bcffe3'});
modelo('x23_t5',Vaurin,1.303,1.057,.018,null,'x23_t0',{'133755':'492d28','2c688d':'a5432a','288da7':'c6501f','45d9ed':'ff992e','b6f3ff':'ffe6a4','fd5728':'f07c08'});
modelo('x23_o1',Vaurin,1.126,1.057,.018,null,'x23_t0',{'08192d':'162232','133755':'3f515f','2c688d':'96b2c0','288da7':'d2ddeb','45d9ed':'fb671d','b6f3ff':'ffd240','fd5728':'d52c12'});

// Lampreia de Cristal. A cauda se apoia num anel e a nuca ondula
// entre os dois lados do poço. As placas lembram a água na borda das fendas.
const abismo=['092632',.12],verde=['096768',.25],mar=['12a7a9',.21,.06],
  agua=['4ed8c4',.31,.18],sal=['bbffe6',.28,.37],coral=['fc6a35',.17,.46];
const raios=[.017,.061,.103,.11,.13,.15,.16,.159,.143,.149,.156];
function lampreia(){
 const F=new Forma(2302);
 arcoEco(F);
 for(let i=0;i<raios.length-1;i++){
   const a=raios[i],b=raios[i+1];
   F.osso(i+3).lofa([[-.085,.747*a],[-.07,a],[.053,a*1.024],[.328,b*1.042],[.765,b],[1.051,b],[1.088,b*.782]],9,
     {cores:(j,k)=>j===1?agua:j===4?verde:[abismo,verde,mar,agua,sal,agua,mar,verde,abismo][k]});
 }
 F.osso(2).lofa([[-.262,.182,.144],[-.156,.255,.223],[-.031,.339,.29],[.079,.344,.312],[.127,.306,.28]],11,
   perfil(verde,mar,abismo,verde));
 for(const s of [-1,1]){
   // Nervuras opalinas na nadadeira dobrada para trás.
   F.em(s*.184,-.087,.019,0,0,-s*1.942);
   for(let j=0;j<3;j++)lasca(F,0,0,(j-1)*.086,-.277+.29*j,.017,(-.47+.1*j)*s,.14,.529-.074*j,[verde,mar,sal]);
   F.sai();
   F.em(s*.201,-.056,-.155,-1.12,0,-s*1.09);
   F.lofa([[0,.054],[.099,.091],[.137,.074],[.168,.036],[.175,.019]],8,perfil(verde,abismo,coral,olho));
   F.sai();
 }
 // Disco inclinado para a garganta com duas coroas de dentes.
 F.osso(14).lofa([[-.202,.208],[-.14,.292],[-.051,.381],[.033,.411],[.088,.386],[.113,.357],[.089,.326],[.065,.296],[.035,.284]],
    14,{cores:(j,i)=>[verde,abismo,mar,i%2?lume:agua,sal,agua,verde,abismo][j],t1:0});
 F.osso(13).lofa([[-.093,.193],[-.032,.282],[.059,.309],[.093,.287],[.097,.24],[.086,.224],[.074,.176],[.042,.139],[.03,.087]],
   14,{cores:(j,i)=>[abismo,abismo,azul,abismo,coral,abismo,verde,abismo][j]});
 for(let i=0;i<14;i++){
   const ang=i*PI/7;
   F.osso(14).em(0,.023,0,0,ang);
   lasca(F,0,.034,.334,-.591,.014,.06,.061,i%2?.179:.203,[verde,agua,sal]);
   F.sai();
   F.osso(13).em(0,.014,0,0,ang+.225);
   lasca(F,0,.069,.207,-.792,.031,.042,.034,i%2?.105:.095,[brasa,coral,olho]);
   F.sai();
 }
 return F;
}
class Poco extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   ocultaArco(D,o);
   const id=e.g?.id,cetro=id==='cetro',bote=id==='bueiro',ruge=id==='rugido';
   const arma=u*(1-g),bate=u*g,corte=bate*(1-.82*r),onda=.071*w+.059*v*cos(a);
   const m=.361*cai;
   if(bote){
     const recuo=1.301*u*su((q+.31)/.18);
     D[o+183]-=D[o+182]*recuo; D[o+191]-=D[o+190]*recuo;
   }
   const X=onda+.071*lim(vira,-1,1)+(cetro?.631*(bate-arma)-1.12*bate*r:0);
   const Y=1.397+.067*w+.089*v+.189*arma-.263*corte+.068*dor-m;
   const Z=.202+.053*v+(bote?.084:ruge?.364:.942)*corte-.336*arma+.393*cai;
   const ponta=[X,Y,Z],nos=[
     [-.644-.166*w,.051,-.04+.285*v*sin(a+.4)],
     [-.447,.101,.26+.136*v*sin(a)],
     [-.173,.12,.432],[.177,.137,.429],[.479,.162,.176],[.454,.188,-.219],
     [.162,.204,-.486],[-.209,.316,-.48],
     [-.33+.12*X,.608-.061*cai,-.266-.08*arma],
     [-.183+.513*X,.59*(Y+.35)-.037*cai,-.298+.239*Z],[X,Y-.047,Z-.243]
   ];
   for(let i=0;i<nos.length-1;i++)entre(D,o,i+3,15,nos[i],nos[i+1]);
   junta(D,o,2,15,...ponta,.336*X-.074*w,H+.043+.28*cai+.164*corte-.223*arma+.101*inclina,.142*w-.297*dor+.083*gira);
   const abre=.868+.044*w+.19*arma+.15*(ruge?bate:0)-.061*corte;
   junta(D,o,14,2,0,.171,0,.044*w+.18*arma,0,0,abre,1,abre);
   junta(D,o,13,14,0,.004,0,-.177*w-.664*arma,.0,0,1,1+.541*corte,1);
 }
}
modelo('x23_o2',Poco,1.063,1.297,.02,lampreia);

// Duas fitas desenham a continuação curva do corte. O ponto de partida
// acompanha a lasca, e o de chegada congela na batida para não perseguir
// o jogador durante a recuperação. Nenhum aviso, alvo ou dano é produzido.
function arcoEco(F){
 F.osso(16);
 for(const s of [-1,1]){
   const secoes=[];
   for(let i=0;i<=9;i++){
     const u=i/9,arco=sin(u*PI),x=.0061*s+s*(s>0?.261:.099)*arco,z=(s>0?-.113:.087)*arco,
       r=.006+(s>0?.049:.029)*arco;
     secoes.push([[x,u,z+r],[x+r,u,z],[x,u,z-r],[x-r,u,z]]);
   }
   F.pele(secoes,{cores:(i,j)=>[agua,gelo,lume,neve][j]});
 }
}
function ocultaArco(D,o){
 junta(D,o,16,15,0,.913,.016,0,0,0,.00001,.00001,.00001);
}
function ligar(p,b,e,q,origem,mao){
 const bo=q.b,D=p.el.dados,o=bo.off,h=b.her;
 if(e.est==='carrega'){
   bo.aviso=e.aviso;
   bo.fim=null;
   return;
 }
 if((e.est!=='bate'&&!bo.aparado)||e.t>.077)return;
 const l=o+180,k=D[l+5],O=origem(D,o);
 if(!bo.fim){
   if(!bo.aviso||!b.dentroAviso(bo.aviso,h.x,h.z,h.r))return;
   bo.fim=[h.x,h.y+.934,h.z];
 }
 const [x,y,z]=bo.fim,X=x-D[l+3],Z=z-D[l+11];
 const A=[(X*D[l]+Z*D[l+8])/(k*k),(y-D[l+7])/k,(X*D[l+2]+Z*D[l+10])/(k*k)];
 const v=1-su(e.t/.078),d=Math.hypot(...A.map((x,i)=>x-O[i]));
 if(d<.055||A[2]<O[2]-.12)return;
 if(mao){
   // A unha central desenha a linha do golpe. As duas exteriores seguem
   // a mesma varredura sem perder a abertura do leque.
   for(let i=-1;i<=1;i++){
     const P=ponto(D,o,mao,i*.176,i?.607:.713,.004);
     const curva=.146*(mao===13?-1:1)*v;
     const Q=P.map((x,j)=>x+v*((A[j]-O[j])*(i?.97:1)+(j===0?curva:j===1?-.053:0)));
     entre(D,o,10+i,15,P,Q);
   }
   return;
 }
 const peso=Math.min(1,d*1.3)*v;
 entre(D,o,16,15,O,A.map((x,i)=>O[i]+v*(x-O[i])));
 for(let j=o+192;j<o+204;j+=4){D[j]*=peso;D[j+2]*=peso}
}
const oficial=B.TOM.x23.oficial;
B.TOM.x23.oficial=function(p,b,e,q,dt){
 oficial.call(this,p,b,e,q,dt);
 const id=(q.b.aparado||e.g)?.id;
 if(q.o<0||!id)return;
 if(e.tipo==='x23_chefe'&&(id==='leque'||id==='leque2'))
   ligar(p,b,e,q,(D,o)=>ponto(D,o,id==='leque'?13:14,0,.949,-.153));
 if(e.tipo==='x23_o3'&&(id==='meia'||id==='bico'))
   ligar(p,b,e,q,(D,o)=>id==='meia'?ponto(D,o,13,0,.401,0):ponto(D,o,1,.227,.581,-.009));
 if(e.tipo==='x23_o2'&&id==='rugido'&&q.b.ondas?.length){
   const bo=q.b,L=bo.ponto(p.el.dados,14,0,.167,0),A=bo.ponto(p.el.dados,14,0,.015,0);
   const d=L.map((a,j)=>a-A[j]),m=Math.hypot(...d)||1;
   for(const n of bo.ondas)p.ef.onda(2,...L,1.8+n*1.6,.45,n%2?'ffe45e':'ff8a4a',1,d.map(a=>a/m));
   bo.ondas.length=0;
 }
 if(e.tipo==='x23_o2'&&id.startsWith('cetro'))
   ligar(p,b,e,q,(D,o)=>ponto(D,o,13,0,.112,0));
 if(e.tipo==='x23_o1'&&id!=='chuvisco')
   ligar(p,b,e,q,(D,o)=>ponto(D,o,id==='meia2'?14:13,0,.754,.014),id==='meia2'?14:13);
};

// Velaryn agenda quatro ecos no rugido. O chão conserva o centro do aviso.
// A coroa de ar erguida entra com a normal do disco após calcular a pose.
const berro=B.TOM.x23.ev.berro;
B.TOM.x23.ev.berro=function(e,...mais){
 if(e.e?.tipo!=='x23_o2')return berro.call(this,e,...mais);
 for(let i=0;i<4;i++)this.mais(i*.09,()=>{
   const bo=this.bon.get(String(e.e.id))?.b;
   if(bo)(bo.ondas??=[]).push(i);
   this.ef.onda(0,e.x,e.y,e.z,4+i*2.2,.55,'ffb84a',.9);
 });
 this.cam.treme(.9);this.fx.ab=.9;
};

const cinza=['697682',.07],fosco=['41495a',.12],bainha=['99acbe',.15],linho=['ccd6df',.11],
  frio=['a1d9fa',.11,.17],couro=['592c22'],ferro=['2e3843',.39],
  bronze=['b06521',.51],ouro=['ecab4f',.45,.111],corda=['d2ad6c',.05],pano=['7e4530'];
// Um manto do Anel da Vigília. A patrulha o perdeu quando a corda partiu.
function nevasca(){
 const F=new Forma(2303);
 arcoEco(F);
 F.osso(0).lofa([[-.486,.069,.092,.096,-.37],[-.28,.144,.145,.043,-.222],[-.157,.21,.177],
     [-.095,.223,.179],[.028,.19,.18],[.303,.249,.182],[.407,.298,.199],[.526,.167,.124]],
     9,perfil(frio,bainha,cinza,couro,fosco,cinza,ferro));
 for(let j=0;j<11;j++){
   const t=j*2*PI/11,x=sin(t),z=cos(t);
   F.em(x*.143,-.056,z*.132,.117+.026*x,.108*x,0);
   const L=.531+.194*cos(j*3.39)+.056*sin(t),v=.59-.166*z;
   F.lofa([[-L,.005,.009,.061+x*.13,-v],[-L*.74,.061,.034,.013+x*.079,-v*.525],
     [-L*.61,.081,.042,.008+x*.063,-v*.28],[-.138,.088,.053,.052*x,.08*z],[-.009,.084,.07], [.092,.038,.047]],
     5,perfil(frio,bainha,j%3?cinza:fosco,cinza,bainha));F.sai();
 }
 F.em(0,.126,.171,.022,0,-.692);
 placa(F,couro,0,.022,0,[[-.042,-.293],[.042,-.293],[.042,.293],[-.042,.293]],.072);
 placa(F,ouro,0,.016,.041,los(.075,.071),.021);
 placa(F,ferro,0,.014,.057,los(.043,.037));F.sai();
 F.lofa([[.284,.317,.229],[.327,.389,.24],[.42,.321,.232],[.501,.208,.144]],10,
   perfil(couro,fosco,cinza));
 // Nó costurado à cinta, pontas abertas e enrijecidas pelo gelado.
 F.cor(...corda).curva([[.11,-.081,.161],[.191,-.106,.203],[.25,-.207,.219],[.317,-.375,.156],
     [.382,-.476,.021],[.421,-.524,-.147],[.476,-.596,-.247]],.031,7,
     {cores:(i,j)=>j%2?corda:bronze});
 F.em(.19,-.12,.196,.538,.20,.133).cor(...ouro).bola(.056,.041,.048,6,4);F.sai();
 for(let j=-1;j<=1;j++){
   F.cor(...corda).curva([[.468,-.588,-.238],[.49+j*.021,-.629+j*.026,-.301],
        [.503+j*.067,-.646+j*.051,-.399+.067*j]], [.018,.012,.003],5);
 }
 // O topo cai para trás e a bainha do capuz é irregular.
 F.osso(2);
 F.em(0,.301,-.114).cor(...cinza).bola(.229,.081,.293,10,4);F.sai();
 F.cor(...cinza).manto([[.213,.012,.017,.07,-.679],[.284,.143,.246,.038,-.347],
   [.343,.197,.28,.025,-.11],[.299,.264,.331,.008,-.014],[.212,.284,.396,0,-.024],
   [.187,.302,.406,0,-.028]],-.018,2*PI-.018,13,{barra:u=>.014*sin(13*u)});
 F.cor(...bainha).manto([[.224,.283,.402,0,-.019],[.166,.301,.422,0,-.027]],0,2*PI,13,
    {barra:u=>.014*sin(19*u)-.042*cos(u*2*PI)});
 F.cor(...cinza).manto([[.214,.276,.389,0,-.029],[.118,.303,.382,0,-.051],
    [-.127,.296,.339,0,-.059],[-.271,.279,.245,0,-.066],[-.314,.304,.271,0,-.087]],
    .559,2*PI-.559,12,{barra:u=>.047*sin(23*u)-.072*cos(u*4*PI)});
 F.lofa([[-.26,.209,.177,0,-.024],[-.166,.231,.227],[-.043,.246,.256],
      [.19,.224,.266],[.258,.141,.187]],8,perfil(ferro,fundo,['060e1f'],ferro));
 for(const s of [-1,1]){
   F.em(s*.093,.045,.224,-.171,.4*s,.177*s);
   placa(F,lume,0,0,.022,los(.064,.022),.012);
   placa(F,gelo,0,0,.03,los(.037,.012),.011); F.sai();
   F.em(s*.169,.172,.293,.159,.561*s,s*.096);
   F.lofa([[-.563,.013,.011,.10*s,-.198],[-.313,.069,.049,.042*s,-.079],[-.094,.051,.043],
        [.032,.043,.05]],5,perfil(cinza,bainha,linho));F.sai();
   F.em(s*.267,-.14,.015,.027,.437*s,.124*s);
   F.lofa([[-.427,.009,.023,.19*s,-.357],[-.27,.067,.062,.083*s,-.154],[-.043,.062,.041],
     [.11,.035,.037]],5,perfil(frio,fosco,cinza));F.sai();
 }
 // Trompa de bronze curvada. O bocal estreito encosta no rosto.
 F.osso(1).cor(...bronze).curva([[0,.013,0],[0,.135,.006],[.041,.21,.039],[.123,.234,.089],[.182,.211,.126],
    [.227,.174,.102],[.229,.163,.043],[.199,.214,.007],[.186,.352,-.009]],
    [.029,.034,.038,.042,.044,.046,.046,.048,.049],8,{cores:i=>i===1||i===6?ouro:bronze});
 F.em(.186,.317,-.009,0,0,-.152);
 F.lofa([[-.018,.046],[.038,.053],[.061,.062],[.13,.072],[.185,.107],[.231,.133],[.243,.151],
    [.268,.156],[.277,.139],[.223,.119],[.179,.092],[.119,.061],[.075,.046],[.068,.032]],
   10,perfil(bronze,ouro,bronze,ouro,bronze,bronze,ouro,ouro,bronze,bronze,couro,ferro,fundo));F.sai();
 for(const s of [-1,1]){
   const j=s<0?3:6;
   F.osso(j).lofa([[-.177,.093],[.081,.142],[.227,.141],[.332,.121],[.926,.091],[1.103,.095]],7,
       perfil(cinza,pano,couro,cinza,fosco));
   F.osso(j+1).lofa([[-.172,.09],[.273,.117],[.747,.147],[.783,.15],[.904,.147],[1.014,.143],[1.182,.148]],7,
     perfil(fosco,cinza,bainha,couro,ferro,cinza));
   F.osso(s<0?13:14).lofa([[-.093,.076],[.026,.091],[.116,.101],[.19,.073]],6,perfil(ferro,bruma,lago));
   for(let i=-1;i<=1;i++){
     F.em(.061*i,.12,0,0,0,-.161*i);
     F.lofa([[-.019,.036,.049],[.088,.039,.044],[.182,.029,.026,0,-.032],[i?.256:.309,.004,.003,0,-.011]],5,perfil(lago,frio,neve));F.sai();
   }
   // Ombreira gasta, com a tira rebitada sobre as placas.
   F.osso(0).em(.346*s,.343,.018,-.013,.49*s,-.318*s);
   F.lofa([[-.149,.211,.189],[-.096,.207,.198],[-.006,.195,.192],[.001,.212,.21],
     [.042,.205,.203],[.132,.145,.141],[.146,.081,.078]],7,perfil(bronze,ferro,ferro,ouro,ferro,bronze));
   for(let i=-1;i<=1;i++){
     F.em(0,-.051,0,0,.65*i);bloco(F,ouro,0,0,.183,.028,.029,.043);F.sai();
   }
   F.sai();
   F.osso(j+2);
   for(let i=0;i<4;i++){
     const L=(s<0?.971:1.082)+.173*sin(i*5.8+s);
     F.em(s*.047*i,-.022*i,-.059*i,.283+.113*i,.054*s,-s*(2.589+.069*i));
     F.lofa([[-.106,.082,.047],[.193,.171,.064],[.419,.167,.061,0,-.091],
       [L*.707,.102,.044,.025,-.106],[L*.842,.071,.028,.042,-.235],
       [L,.008,.007,0,-.461]],5,perfil(fosco,i?cinza:bainha,i?fosco:cinza,bainha,frio));
     F.sai();
   }
 }
 return F;
}

class Nevasca extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,salto=id==='mergulho',bico=id==='bico',penas=id==='penas',corta=id==='meia';
   const arma=u*(1-g),bate=u*g,volta=bate*r,peso=bate-.731*volta;
   const giro=.097*lim(vira,-1,1)+.045*w+(corta?-.531*arma+.351*bate:.116*arma);
   const voo=salto?u*su((q+.69)/.334)*(1-su((q+.112)/.117)):0;
   const passa=bico&&e.est==='bate'?su(e.t/.073)*(1-su((e.t-.108)/.057)):0;
   const h=1.053+.071*w+.041*v-.126*peso-.273*cai;
   const z0=(salto?-1.023:bico?.347:.133)*peso;
   ocultaArco(D,o);
   junta(D,o,0,15,-1.409*passa,h,z0,giro,.128*v+.07*inclina+.426*voo-.197*dor,.08*gira+.093*w-.35*passa,1,1-.259*cai,1);
   junta(D,o,2,0,0,.634,.029,-.887*giro,.031*w-.422*arma+.17*bate+.382*cai,.088*dor);
   junta(D,o,1,2,0,-.079,.226,-.277-.074*arma,H+.153+.034*w+.077*peso,0);
   for(const s of [-1,1]){
     const j=s<0?3:6,at=s<0||!corta;
     const A=ponto(D,o,0,s*.243,.292,.013);
     const Dm=at?peso:0;
     const M=ponto(D,o,0,s*(.57+.38*voo+(corta?.35:.246)*arma+(penas?.37:salto?.286:bico?.078:-.285)*Dm),
       -.033+.092*w+.089*v*sin(a)*s+(penas?.69:.204)*arma+(salto?-.094:.225)*Dm,.263-.236*arma+(corta?1.034:.372)*Dm);
     const C=ponto(D,o,0,s*(.481+.23*voo+.23*arma+(bico?.082*Dm:0)),.092+.062*w+.364*arma,.067+.181*Dm);
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,s*(.216+(corta?.887:.153)*arma-.216*Dm),2.117-.488*Dm-(penas?1.361:.773)*arma,0);
     junta(D,o,j+2,0,.126*s,.358,-.141,.061*s+.059*s*v,.193+.104*w+.092*v+.509*voo+.265*arma,-s*(.138*w+.258*arma+.13*voo-.103*bate),1,1-.358*cai,1);
   }
 }
}
modelo('x23_o3',Nevasca,1.062,1.351,.064,nevasca);

// A Cripta devolve a imagem do Horror. Dois leques de cristal batem com o
// escudo. As cópias conservam a máscara vazia e as placas baixas.
const poente=['cd4820',.26,.18],mel=['ffac23',.17,.81],sol=['fff1a5',.1,1.83];
function horror(){
 const F=new Forma(2304);
 arcoEco(F);
 F.osso(0).lofa([[0,.013,.016,-.117,-.154],[.184,.094,.069,-.035,-.11],
   [.291,.126,.097,.057,-.085],[.534,.137,.106,.066,-.059],
   [.683,.181,.133,-.013,-.022],[.759,.229,.166],[.832,.211,.155],
   [1.171,.313,.199],[1.293,.34,.195],[1.449,.137,.12]],9,
   perfil(frio,lago,bruma,azul,lago,fundo,bruma,azul,fundo));
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     F.em(s*(.098+i*.054),.797+i*.058,-.056-i*.06,-.344,.231*s,-s*(2.843-.142*i));
     F.lofa([[-.053,.081,.069],[.167,.109,.075],[.373,.081,.042],
          [.541-.029*i,.048,.026,.001,.107],[.741-.057*i,.004,.003,.084,.167]],5,
          perfil(azul,bruma,lago,frio));F.sai();
   }
   F.em(s*.233,1.178,0,-.376,.311*s,-s*.846);
   F.lofa([[-.142,.187,.206],[.147,.224,.241],[.294,.181,.204],[.323,.17,.21],
     [.378,.116,.109]],7,perfil(azul,fundo,lago,bruma));
   lasca(F,0,.208,-.096,-.433,.07,0,.163,.476);
   F.sai();
   for(let i=0;i<3;i++){
     F.em(.13*s,.827+i*.124,.151+i*.011,.17,.601*s,-s*.887);
     F.lofa([[-.133,.02,.026],[.006,.067,.046],[.138,.074,.064],[.253,.006,.007,0,-.126]],
       5,perfil(lago,bruma,neve));F.sai();
   }
 }
 F.osso(2).lofa([[-.351,.059,.081,0,.111],[-.206,.199,.186,0,.031],
   [-.026,.286,.249],[.108,.311,.231],[.227,.213,.164,0,-.063],
   [.364,.112,.069,0,-.164]],8,perfil(azul,fundo,['041325'],azul,bruma));
 for(const s of [-1,1]){
   F.em(.13*s,-.024,.181,-.206,.432*s,.331*s);
   placa(F,bruma,0,.093,.027,[[-.16,-.054],[.157,-.057],[.121,.051],[-.071,.136]],.085,.14);
   placa(F,lume,0,-.021,.061,los(.123,.034),.024);
   placa(F,gelo,0,-.022,.076,los(.069,.02),.011);F.sai();
   lasca(F,.221*s,.043,-.044,-.617,.019*s,-.446*s,.108,.358);
   lasca(F,.196*s,-.163,.131,-.16,0,s*3.007,.061,.311,[frio,bruma,azul]);
 }
 F.osso(1);
 placa(F,fundo,0,0,0,los(.213,.363),.117,.211);
 placa(F,poente,0,0,.059,los(.193,.324),.091,.172);
 placa(F,mel,0,0,.109,los(.144,.253),.026,.17);
 placa(F,sol,0,.006,.125,los(.059,.164),.021,.058);
 for(const s of [-1,1]){
   F.osso(s<0?9:11); // Alta coroa, duas nervuras e o ramo de âmbar.
   for(let i=0;i<3;i++){
     const h=.819+.237*i;
     F.em(s*(.279-.123*i),.184+.103*i,-.198-.086*i,-.056,.042*s,-s*(.893-.319*i));
     F.lofa([[-.176,.036,.041],[.103,.128,.107],[h*.53,.113,.071,.087*s,-.085],
        [h*.772,.079,.028,.036*s,-.081],[h,.008,.006,-.068*s,.015]],6,
         perfil(azul,i?bruma:lago,i!==2?lago:neve,i?neve:frio));F.sai();
   }
   F.osso(s<0?10:12);
   lasca(F,s*.101,.094,-.119,.013,.076*s,-.103*s,.064,.949,[bronze,poente,mel]);
   lasca(F,s*.338,.221,-.203,.153,.098*s,-.572*s,.053,.761,[poente,mel,sol]);
   const j=s<0?3:6;
   F.osso(j).lofa([[-.317,.121],[.046,.134],[.327,.113],[.684,.083],[1.076,.104]],6,
        perfil(azul,lago,bruma,fundo));
   F.osso(j+1).lofa([[-.139,.093],[.063,.121],[.537,.124],[.817,.143],[.971,.137],[1.097,.121]],7,
        perfil(azul,bruma,lago,azul,neve));
   F.osso(s<0?13:14);
   F.lofa([[-.147,.034],[-.026,.133],[.157,.173],[.244,.126],[.329,.024]],6,perfil(azul,bruma,lago,frio));
   for(let i=-2;i<=2;i++){
     F.em(.056*i,.171-.015*Math.abs(i),.043,.094,.067*i,-.244*i);
     const h=.801-.093*Math.abs(i);
     F.lofa([[-.091,.027,.038],[.143,.084,.061],[h*.58,.109,.049,0,-.055],[h*.76,.087,.026,0,-.118],
         [h,.004,.004,0,-.257]],5,perfil(fundo,azul,i?bruma:lago,i?neve:gelo)); F.sai();
   }
 }
 return F;
}

class Horror extends Anima{
 atualiza(dt,e,t){
   super.atualiza(dt,e,t);
   if(e.est==='carrega')this.preparo=e.g;
   if(this.ultimo==='carrega'&&(e.est==='tonto'||e.est==='quebrado'))this.aparado=this.preparo;
   if(e.est!=='tonto'&&e.est!=='quebrado')this.aparado=null;
   this.ultimo=e.est;
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   const eco=!!e.copia;
   let {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k*(eco?.762:1),e,t);
   if(this.aparado){u=1-su(e.t/.281);g=1;r=su(e.t/.184);dor*=1-u;cai*=1-u}
   const id=(this.aparado||e.g)?.id,duas=id==='fitas',dança=id==='danca',lado=id==='leque'?-1:id==='leque2'?1:0;
   const mostra=e.est==='entra'||e.est==='fase'?su(e.t/.571)*(1-su((e.t-1.054)/.512)):0;
   const arma=u*(1-g),bate=u*g,volta=bate*r,peso=bate-.736*volta;
   const tempo=dança&&['carrega','bate','recupera'].includes(e.est)?su((q+.61)/.776):0;
   const giro=(dança?tempo*2*PI:0)+.086*w+.091*lim(vira,-1,1)+lado*(.611*arma-.246*bate-.389*volta);
   const h=.171+.061*w+.073*v+.134*arma-.052*peso+.125*mostra-.059*cai;
   const pre=e.est==='carrega'?su((q+.361)/.114)*(1-su((q+.219)/.189)):0;
   ocultaArco(D,o);
   junta(D,o,0,15,0,h,.197*peso,giro,.087*v+.037*inclina-.139*arma+.148*peso+.232*cai-.143*dor,
          .04*gira+.031*w-.067*lado*peso,1,1-.427*cai,1);
   junta(D,o,2,0,0,1.463,.107,-.736*(giro-tempo*2*PI),.026*w-.115*arma-.231*mostra+.273*cai,.206*dor);
   const pulso=eco?.00001:.884+.063*w+.14*u+.113*mostra+.18*pre;
   junta(D,o,1,0,0,1.154,eco?0:.248,.096*w,-.057,-.071*w,pulso,pulso,pulso);
   for(const s of [-1,1]){
     const placa=s<0?9:11;
     junta(D,o,placa,0,.112*s,1.119,0,0,-.079+.032*w,
       -s*(eco?.722:.073+.067*w+.148*arma+.059*mostra-.094*peso),1,eco?.477:1-.158*cai+.121*mostra+.098*pre,1);
     const luz=eco?.00001:1;
     junta(D,o,placa+1,placa,0,0,0,0,.119*arma,0,luz,luz,luz);
     const j=s<0?3:6,ativo=lado===s||!lado,corte=lado===s;
     const d=ativo?peso:0,l=ativo?arma:0;
     const A=ponto(D,o,0,.391*s,1.221,.008);
     const M=ponto(D,o,0,s*(.783+.039*w+.227*mostra+.431*l+(corte?-.87:dança?.572:.063)*d),
       .949+.086*w+.528*mostra+.113*v*s*sin(a)+(duas?.882:.434)*l+(duas?-.237:.062)*d,
       .447+.059*s*v*cos(a)+.118*l+(corte?1.048:duas?.614:.137)*d);
     const C=ponto(D,o,0,s*(.726+.064*mostra+.22*l),1.053+.058*w+.356*l+.077*d,.092+.301*d);
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,giro+s*(.562+.288*l-(corte?.934:duas?.528:.081)*d),
       1.616+.064*w-.676*mostra-(duas?1.535:.928)*l+(duas?.286:.024)*d,-s*(.416+.721*l-.391*d));
   }
 }
}
modelo('x23_chefe',Horror,1.091,1.254,.031,horror);
TIPOS.x23_chefe.cap=Math.max(5,TIPOS.x23_chefe.cap);
})(window.BT);
