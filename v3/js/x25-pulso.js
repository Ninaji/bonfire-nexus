// X25 · Forja pulsante. PROPOSTA de arte para Zar’Kantar.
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
const piche=['091725'],breu=['11263a'],carvao=['1a3446',.22],pano=['22758a'],dobra=['10405a'],
  pele=['5097b0',.09],fio=['52daee',.12,.31],geada=['91dcea',.11,.1],neve=['e0fbff',.04,.125],
  luz=['aaffff',.08,1.86],correia=['523133'],cobre=['ab512e',.48],ouro=['ffaf44',.59,.153],
  lenço=['bc3f24'],vinho=['6c2628'];
function agulha(F,x,y,z,h,r,rx,rz){
  F.em(x,y,z,rx,0,rz).lofa([[-.038,r*.64],[.032,r],[h*.64,.69*r,.59*r,0,-.019],[h,.004,.003,0,.024]],5,perfil(pele,geada,neve)).sai();
}
function viajante(){
  const F=new Forma(2501);
  // Casaco grosso, tirante de ferramenta, fivela de cobre e luvas de couro.
  F.osso(0).lofa([[-.171,.265,.173],[-.109,.28,.188],[.051,.231,.166],[.097,.221,.151],
    [.227,.245,.177],[.39,.325,.192],[.479,.301,.161],[.534,.208,.144]],9,
    perfil(dobra,pano,dobra,pano,pano,dobra,dobra));
  F.em(0,.076,0,-.038,0,.084).lofa([[-.062,.244,.182],[.028,.236,.181],[.05,.25,.18]],10,perfil(correia,cobre));
  placa(F,ouro,0,-.009,.181,los(.096,.077),.039);
  placa(F,breu,0,-.009,.203,los(.055,.041),.013);F.sai();
  F.cor(...correia).curva([[-.194,.114,.102],[-.092,.193,.18],[.132,.396,.198],[.231,.471,.113],[.207,.484,-.107],[-.12,.186,-.17],[-.207,.102,-.104]],.045,5);
  F.em(-.215,.037,.089,0,-.61,-.14).lofa([[-.113,.079,.05],[-.066,.103,.088],[.017,.109,.081],[.036,.114,.092],[.093,.097,.075]],6,
    perfil(correia,cobre,correia,correia));placa(F,ouro,0,.027,.088,los(.019,.023),.012);F.sai();
  F.lofa([[.366,.225,.211],[.439,.337,.221],[.487,.373,.239],[.539,.332,.237],[.603,.237,.176]],9,
     perfil(vinho,lenço,vinho,lenço));
  F.em(-.177,.456,-.181,-2.633,.37,-.251).lofa([[0,.124,.041],[.138,.107,.026],
    [.427,.079,.019,-.043,-.105],[.629,.063,.021,.033,-.118],[.714,.019,.016,.09,-.134]],5,
     perfil(vinho,lenço,lenço,vinho)).sai();
  // Laineira de pele sobre o capuz. O lampião, preso ao aro, está apagado.
  F.osso(2).lofa([[-.213,.157,.122],[-.157,.274,.221],[-.028,.301,.256],[.112,.308,.263,0,-.016],
    [.201,.269,.233,0,-.056],[.274,.201,.163,0,-.128],[.321,.084,.071,-.063,-.19]],10,
    perfil(dobra,pano,dobra,pano,geada,neve));
  F.em(0,-.014,.133,H).lofa([[-.052,.245,.211],[.036,.301,.262],[.092,.293,.246],
    [.146,.258,.224],[.168,.212,.185],[.154,.179,.154],[.133,.163,.149],[.128,.143,.125]],
    11,perfil(pano,carvao,geada,neve,pele,breu,piche)).sai();
  F.em(0,.211,.227,H,0,0,1.21).lofa([[-.072,.076],[-.029,.093],[.028,.089],[.059,.072],[.063,.054],[.071,.046]],8,
    perfil(correia,cobre,ouro,carvao,fio)).sai();
  F.dois(s=>{
    F.em(.082*s,-.002,.271,.01,.181*s,.259*s);
    placa(F,piche,0,.012,-.01,los(.111,.067),.036);
    placa(F,fio,0,-.004,.016,los(.084,.04),.024);
    placa(F,luz,0,-.006,.032,los(.052,.032),.013);F.sai();
    F.em(.119*s,.099,.219,0,.31*s,.169*s);
    placa(F,neve,0,.01,.064,[[-s*.132,-.027],[s*.13,-.044],[s*.085,.074],[-s*.09,.077]],.06,.195);
    F.sai();
    agulha(F,.215*s,-.118,.2,s<0?.221:.173,.054,2.966,.13*s);
    agulha(F,.144*s,-.149,.259,s>0?.206:.135,.038,2.783,-.095*s);
  });
  F.em(0,-.121,.25,.196).lofa([[-.113,.107,.087],[-.068,.173,.082],[-.013,.183,.071],[.022,.164,.062]],8,perfil(vinho,lenço,vinho)).sai();
  F.dois(s=>{
    const j=s<0?3:6,m=s<0?13:14,r=s<0?9:11;
    F.osso(r).lofa([[-.146,.093],[.218,.126],[.639,.106],[.959,.091],[1.102,.092]],7,perfil(breu,carvao,dobra,breu));
    F.osso(r+1).lofa([[-.128,.086],[.005,.123],[.171,.131],[.226,.128],[.594,.113],[.897,.093],[1.021,.084]],7,
      perfil(correia,cobre,geada,correia,cobre,breu));
    F.osso(s<0?16:17).lofa([[0,.139,.206,0,.063],[.053,.144,.218,0,.066],[.112,.139,.21,0,.058],
      [.149,.12,.154,0,.013],[.191,.115,.119]],8,perfil(breu,correia,carvao,cobre));
    F.osso(j).lofa([[-.21,.101],[.019,.146],[.175,.135],[.388,.12],[.639,.099],[.881,.087],[1.149,.078]],7,
      perfil(geada,pele,dobra,pano,pano,breu));
    F.osso(j+1).lofa([[-.147,.083],[.081,.119],[.244,.112],[.561,.096],[.681,.109],[.782,.115],[1.06,.083]],7,
      perfil(dobra,pano,dobra,cobre,neve,geada));
    F.osso(m).lofa([[-.073,.064],[.028,.091],[.131,.113,.075],[.168,.122,.071],[.205,.101,.069]],7,
      perfil(correia,carvao,geada,breu));
    for(let i=-1;i<2;i++){
      const h=.399-.048*Math.abs(i);
      F.em(.072*i,.144,.016,.058,-.03,-.174*i);
      F.lofa([[-.028,.039,.043],[.057,.051,.061],[.103,.04,.054,0,.024],[h-.211,.028,.034,0,.016],[h-.15,.008,.005,0,.088]],
       5,perfil(carvao,pele,geada,neve));F.sai();
    }
    F.em(-.102*s,.097,0,.37,.15*s,.484*s).lofa([[-.032,.037],[.039,.049],[.097,.034],[.145,.003,.002,0,.045]],5,perfil(breu,pele,geada)).sai();
  });
  return F;
}
class Neve extends Anima {
 escreve(D,o,x,y,z,yaw,k,e,t){
  const eco=!!e.copia;
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k*(eco?.763:1),e,t);
  const id=e.g?.id,pesado=this.tipo==='x25_t5',torre=this.tipo==='x25_o1',corte=this.tipo==='x25_t2';
  const lado=id==='leque2'?1:-1,salva=id==='fitas',giraTudo=id==='danca',duas=salva||pesado||giraTudo;
  const pre=u*(1-g),bate=u*g*(1-.83*r),recuo=u*r;
  const torcao=lado*((corte||torre?.514:.241)*pre-.271*bate)+.115*lim(vira,-1,1);
  const rodopio=giraTudo&&u?2*PI*su((q+.619)/.801):0;
  const giro=torcao+.096*v*sin(a);
  if(rodopio){
    const l=o+180,c=cos(yaw+rodopio)*D[l+5],s=sin(yaw+rodopio)*D[l+5];
    D[l]=D[l+10]=c;D[l+2]=s;D[l+8]=-s;
  }
  const h=.749+.023*w+.041*lim(baixa,-1,1)-.096*pre+.038*v*cos(2*a)-.243*cai;
  passo(D,o,h,a,v,u,bate,.192);
  junta(D,o,0,15,0,h,.084*bate,giro,.113+.116*v+.058*lim(inclina,-1,1)-.167*pre+.23*bate+.176*cai-.31*dor,.037*w+.046*gira);
  junta(D,o,2,0,0,.634,.134,-.74*torcao,.037*w-.074*v-.23*bate+.49*cai,.152+.091*w-.26*dor-.185*v*sin(a+.77));
  for(const s of [-1,1]){
    const j=s<0?3:6,ativo=duas||s===lado,at=ativo?bate:0,arm=ativo?pre:0;
    const A=ponto(D,o,0,.318*s,.407,0);
    const ladoGesto=s*(.434+.061*v+.177*cai+.078*dor+.072*recuo);
    const Y=1.022+.055*w+.155*v*cos(a)*s+.064*s*(1-u)+.213*dor-.214*cai;
    const Z=.446+.138*v*sin(a)*s+.066*w;
    const largo=corte||torre,ergue=pesado||salva;
    const estende=su((q+.024)/.024);
    const alvo=e.alvo,dist=e.q?.dist||1.5;
    const ajuste=alvo&&!torre?lim(Math.hypot(e.x-alvo.x,e.z-alvo.z)-dist,-.091,.153):0;
    const alcance=torre?1.42:(dist+ajuste-.71+(pesado?.689:.578)*estende)/this.m.esc;
    const dir=giraTudo?.947:salva?.384:duas?.202:.067;
    const M=[ladoGesto+s*(largo?.421:.234)*arm+s*.18*u+(s*dir-ladoGesto-s*.18*u)*su((at-.618)/.382),
      Y+(ergue?1.019:largo?.416:.158)*arm+(pesado?.817:salva?1.418:.91)*at-Y*at,
      Z-(ergue?.253:largo?.682:.551)*arm+(alcance-Z-.394)*at];
    const C=[s*(.462+.152*u+.124*arm-(giraTudo?-.178:salva?.026:.232)*at),.5*(A[1]+M[1])-.204+.082*at,.49*(M[2]+A[2])-.148+.239*at];
    entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
    junta(D,o,s<0?13:14,15,...M,s*(.272+.451*arm)*(1-at),1.891-.115*v-1.267*arm-.319*at,.312*s*(1-at));
  }
 }
}
modelo('x25_t0',Neve,.747,1.43,.009,viajante);
modelo('x25_t2',Neve,1.011,1.43,.009,null,'x25_t0',{'22758a':'cf532b','10405a':'70231b','bc3f24':'3087ab','6c2628':'134567','52daee':'ffc851','aaffff':'ffffa7'});
modelo('x25_t5',Neve,1.369,1.43,.009,null,'x25_t0',{'22758a':'6d3b35','10405a':'3d201d','bc3f24':'de661b','6c2628':'8a3123','52daee':'ffae26','aaffff':'ffff86','91dcea':'78cfff'});
modelo('x25_o1',Neve,1.157,1.43,.009,null,'x25_t0',{'22758a':'93232a','10405a':'441825','bc3f24':'d89518','6c2628':'94431b','52daee':'ff773d','aaffff':'ffff87','91dcea':'ceeafe'});
// Dois pares de ilusões podem coexistir com o oficial. Cada um usa uma linha.
TIPOS.x25_o1.cap=Math.max(5,TIPOS.x25_o1.cap);

// O mesmo corpo do elemental da escória de Zahrak. Manter a caldeira,
// as falanges e as placas nos quatro postos. A crosta acompanha a mão.
class Lava extends TIPOS.x16_o2.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
  super.escreve(D,o,x,y,z,yaw,k,e,t);
  // As botas de escória cobrem a canela até 25 cm. Elevar a articulação
  // de cada joelho pelo lado de fora da bota, inclusive no pouso e ao cair.
  for(const s of [-1,1]){
    const j=s<0?9:11,A=ponto(D,o,j,0,0,0),P=ponto(D,o,j+1,0,1,0),O=ponto(D,o,j,0,1,0);
    const C=[s*.269,Math.max(O[1],P[1]+.308),O[2]+.109];
    A[1]=Math.max(A[1],P[1]+.348);
    entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,P);
  }
  if(this.tipo==='x25_o3')return;
  const {u,g,r,v,a,w,q,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const tiro=this.tipo==='x25_t3',guarda=this.tipo==='x25_t4',linha=!tiro&&!guarda;
  const pre=u*(1-g),golpe=g*u*(1-.823*r);
  if(tiro&&u){
    // O arremesso sai da boca da caldeira. Alinhar a borda durante a mira.
    const O=ponto(D,o,2,0,0,0),m=this.m.esc;
    junta(D,o,2,15,O[0]*(1-u),O[1]*(1-u)+(1.35/m-.245)*u,O[2]*(1-u)+(.7/m-.16)*u,0,(1-u)*.069*w);
  }
  const dist=e.q?.dist||2,alvo=e.alvo;
  const ajuste=alvo?lim(Math.hypot(e.x-alvo.x,e.z-alvo.z)-dist,-.112,.145):0;
  for (const s of [-1,1]){
    const j=s<0?3:6,O=ponto(D,o,j+2,0,0,0),forte=s<0&&!tiro;
    const ativa=forte?golpe:0,abre=forte?pre:0;
    if(linha&&forte){
      // A ombreira de escória sai com a mão. O calor entre as rochas
      // prolonga a estocada, mantendo curto o bloco de punho e cotovelo.
      O[2]+=.45*ativa-.13*pre;
      O[0]-=.071*ativa;
      junta(D,o,j+2,15,...O,.248*ativa,-.179*ativa,.232);
    }
    const X=s*((guarda?.427:.714)+.035*w+(linha?.135:guarda?.198:.256)*pre+.159*dor);
    const Y=(guarda?.915:.546)+.057*w+.084*v*sin(a)*s+.132*dor-.171*cai+.198*abre+(tiro?.676*u:.187*pre);
    const Z=(guarda?.731:.353)+.085*v*cos(a)*s+(linha?-.538:-.207)*abre+(s>0?.231*pre:0);
    const alcance=(dist+ajuste-.676+.53*su((q+.014)/.014))/this.m.esc;
    const M=[X+(-.078-X)*su((ativa-.537)/.463),Y+(.789-Y)*ativa,Z+(alcance-Z-.195)*ativa];
    const C=[s*(.691+.117*pre-.217*ativa),.5*(O[1]+M[1])-.119-.063*pre,.47*(O[2]+M[2])-.138+(linha?.491:.297)*ativa];
    entre(D,o,j,15,O,C);entre(D,o,j+1,15,C,M);
    junta(D,o,s<0?13:14,15,...M,s*(.097+.426*abre)*(1-ativa),
      H+((guarda?-.91:tiro?.472:.841)-.58*abre)*(1-ativa),.245*s*(1-ativa));
  }
 }
}
for (const [chave,esc,cor] of [
  ['t1',1.078,{'262138':'14212f','43344b':'224451','644751':'377986','b93220':'eb3f0f','ef4216':'ff5905','ff791e':'ff901c','ffd55a':'ffec7f'}],
  ['t3',1.041,{'262138':'27131a','43344b':'782723','644751':'c24723','b93220':'cb2115','ef4216':'ff240d','ff791e':'ff4e14','ffd55a':'ffb322'}],
  ['t4',1.219,{'262138':'211f23','43344b':'684228','644751':'c38139','b93220':'db611a','ef4216':'ff7f0b','ff791e':'ffb400','ffd55a':'fff069'}],
  ['o3',1.083,{'262138':'081821','43344b':'1c3039','644751':'486473','b93220':'ff2806','ef4216':'fc4c00','ff791e':'ffbc24','ffd55a':'ffff92'}]
])modelo('x25_'+chave,Lava,esc,1.364,.013,null,'x16_o2',cor);

// O Casco avança com os quatro membros recolhidos sob a carapaça.
// A crista central é uma cunha de gelo arcano, com leitos azuis nas fraturas.
const mar=['0c2c42',.14],azul=['155478',.17],sulco=['277eaa',.19],glaciar=['31bada',.22,.106],
  vidro=['88f5fb',.12,.219],fosco=['c1eefb',.14,.11],cristal=['ecffff',.16,.274],
  iris=['ff6d19',.08,.83],pupila=['ffed64',.04,1.77];
function ponta(F,r,h,d,curva,branca=false){
 F.lofa([[-.32*h,.75*r,.71*d],[.074*h,r,d],[.251*h,.889*r,.882*d,0,curva*.062],
  [.633*h,.504*r,.582*d,0,curva*.522],[.975*h,.147*r,.113*d,0,curva],[h,.038*r,.022*d,0,curva*1.043]],
  5,perfil(azul,branca?glaciar:sulco,branca?vidro:glaciar,fosco,cristal));
}
function casco(){
 const F=new Forma(2502);
 // O ventre blindado cobre o encaixe dos quatro quadris.
 F.osso(0).lofa([[-.299,.361,.408],[-.249,.51,.669],[-.116,.597,.806],[.061,.617,.793],
   [.221,.614,.649],[.326,.484,.539]],10,perfil(mar,azul,mar,sulco,mar));
 F.em(0,-.078,-.572,-1.934);
 F.lofa([[0,.242,.177],[.373,.194,.133],[.601,.062,.104,0,.072],[.87,.013,.003,0,.263]],7,
    perfil(mar,azul,sulco));F.sai();
 // Três bandas sobrepostas. A testa central se projeta além dos olhos.
 F.osso(1).lofa([[-.133,.562,.724],[.014,.768,.972],[.105,.754,.987],[.147,.761,.982],
    [.348,.673,.823,0,-.047],[.581,.524,.568,0,-.117],[.676,.337,.438,0,-.119]],
    11,perfil(mar,sulco,fio,azul,glaciar,vidro));
 for(let i=0;i<3;i++){
    const z=.591-i*.539,h=.531+sin(i*1.94)*.208;
    F.em(0,.285+sin(i*1.542)*.094,z,-.26-.091*i);
    F.lofa([[-.158,.369,.324],[.033,.509,.431],[.087,.523,.455],[.184,.521,.461],
       [h-.091,.368,.384,0,.039],[h,.191,.278,0,.022]],7,
       perfil(azul,mar,glaciar,i===1?glaciar:vidro,i===1?vidro:fosco));
    if(i!==0){F.em(0,h-.046,-.068,-.385);ponta(F,.173,i===1?.452:.369,.188,-.112,true);F.sai()}
    F.sai();
 }
 F.dois(s=>{
   for(let i=0;i<3;i++){
     F.em(s*(.572+.064*sin(i*1.475)),.236-i*.017,.516-.522*i,-.513,-s*.142,-s*(.854+.057*i));
     ponta(F,.263,i===1?.571:.434,.322,-.079,i!==1);F.sai();
   }
   F.em(.252*s,.443,.431,-.593,.271*s,-.429*s);
   ponta(F,.165,.594,.249,-.132,true);F.sai();
 });
 // Boca e presas sob o escudo em cunha.
 F.osso(2).lofa([[-.164,.284,.271,0,.024],[-.093,.374,.317,0,.038],[.059,.434,.323],
    [.169,.407,.29],[.291,.281,.214,0,-.059]],9,
    perfil(mar,breu,mar,azul));
 F.em(0,-.056,.192,.243);
 F.lofa([[-.112,.142,.123,0,.147],[-.041,.223,.219,0,.057],[.091,.201,.206],[.137,.128,.159]],7,
  perfil(geada,sulco,glaciar));F.sai();
 F.dois(s=>{
   F.em(s*.244,.043,.252,-.098,.614*s,.346*s);
   placa(F,piche,0,0,0,los(.174,.123),.091);
   placa(F,iris,0,-.007,.054,los(.143,.066),.029);
   placa(F,pupila,-s*.017,-.014,.074,los(.078,.046),.022);
   placa(F,piche,-s*.006,-.016,.088,los(.009,.032),.008);
   F.sai();
   F.em(.314*s,-.094,.086,1.488,.384*s,-.027*s);
   ponta(F,.091,.421,.123,-.154,true);F.sai();
   F.em(.189*s,.135,.135,-.469,.29*s,-.554*s);
   F.lofa([[-.083,.133,.29],[-.032,.183,.345],[.052,.174,.361],[.16,.142,.32],[.264,.087,.209]],
     6,perfil(azul,sulco,glaciar,fosco));F.sai();
 });
 F.em(0,.199,.092,.646);
 ponta(F,.159,.457,.207,-.11,true);F.sai();
 F.osso(14).lofa([[-.151,.115,.146,0,.137],[-.093,.239,.214,0,.137],
   [-.036,.281,.211,0,.157],[.037,.257,.192,0,.144]],8,perfil(azul,glaciar,mar));
 F.dois(s=>{
   for(let i=0;i<2;i++){
     F.em(s*(.179-.074*i),.021,.186+.096*i,.096,0,-.16*s);
     F.lofa([[0,.041,.063],[.049,.043,.041],[.134-i*.031,.006,.007]],5,perfil(fosco,cristal)).sai();
   }
 });
 for (const j of [3,6,9,11]){
    const frente=j<=6,pata=frente?j+2:j===9?16:17;
    F.osso(j).lofa([[-.189,.119],[.167,.182],[.487,.171],[.691,.153],[1.268,.133]],7,
     perfil(azul,mar,azul,sulco));
    F.osso(j+1).lofa([[-.263,.089],[-.076,.163],[.217,.177],[.342,.153],[.632,.13],[1.148,.129]],7,
     perfil(sulco,glaciar,azul,mar,azul));
    F.osso(pata).lofa([[0,.166,.217,0,.036],[.059,.184,.235,0,.045],[.14,.173,.227,0,.036],
      [.201,.131,.141],[.219,.112,.096]],8,perfil(mar,sulco,azul,mar));
    for(let i=-1;i<=1;i++){
      F.em(.112*i,.086,.153,1.695,.276*i);
      F.lofa([[-.058,.052,.044],[.034,.071,.065],[.149,.045,.038],[i?.178:.212,.004,.003]],5,
       perfil(azul,vidro,fosco)).sai();
    }
 }
 return F;
}
class Geleira extends Anima {
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,jato=id==='mangueira',carga=id==='empurrao',lamina=id==='chave',placas=id==='valvula';
   const puxa=u*(1-g),bate=u*g,curso=bate*(1-(jato?.029:carga?.313:.621)*r);
   const baixa=carga?.098*puxa+.142*curso:placas?-.175*puxa+.124*curso:.041*puxa;
   const h=.723+.027*w+.046*v*cos(2*a)-.214*cai-baixa;
   const giro=.075*v*sin(a)+.078*lim(vira,-1,1)+(lamina?-.373*puxa+.441*curso:0);
   const cabeceia=.045*lim(inclina,-1,1)+.029*w-.184*dor+.109*cai;
   junta(D,o,0,15,0,h,-.052,giro*.43,cabeceia,.054*gira);
   junta(D,o,1,0,0,.105,-.081,.507*giro,carga?.084*u:placas?-.363*puxa+.138*curso:.026*w);
   const viraCabeca=lamina?-.382*puxa+.569*curso:0;
   const avanco=.948-(jato?.184*u:0)+(carga?-.081*puxa+.121*curso:lamina?.225*curso:0);
   const ergue=(jato?.145*puxa+.187*bate:placas?.242*puxa-.17*curso:0);
   junta(D,o,2,15,sin(giro)*.341,h+.036+ergue+.132*dor-.122*cai,avanco,giro+viraCabeca,
     cabeceia*.58+(carga?.189*u:jato?-.23*puxa-.097*bate:-.058)+.092*curso);
   const boca=.109+.044*w+.125*v+.181*dor+(jato?.643*bate+.249*puxa:lamina?.354*puxa:.092*puxa);
   junta(D,o,14,2,0,-.142,.042,0,boca);
   // O emissor original de Velaryn consulta (0,.95,0) da junta 13.
   junta(D,o,13,2,0,-.187,-.513,0,H);
   for(const j of [3,6,9,11]){
     const frente=j<=6,s=j===3||j===9?-1:1,z=frente?.408:-.513;
     const base=(frente?.585:.509)+.047*cai;
     const andar=s*(frente?1:-1);
     const avanco=.139*v*sin(a)*andar+(frente?1:-1)*.081*u;
     const passo=.143*v*Math.max(0,cos(a)*andar)+(frente&&placas?.181*puxa:0);
     const A=ponto(D,o,0,s*(frente?.518:.412),-.014,z-.036);
     const M=[s*base,.133+passo,z+avanco];
     A[1]=Math.max(A[1],M[1]+.376);
     const C=[s*(base+.128),Math.max(M[1]+.263,A[1]*.492+.072+.461*passo),z+.455*avanco+(frente?-.143:.121)];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,frente?j+2:j===9?16:17,15,s*base,passo,z+avanco,s*.178);
   }
 }
}
modelo('x25_o2',Geleira,1.118,1.341,.007,casco);


// O nó e a crosta pertencem ao mesmo esqueleto, inclusive dentro do poço.
function coracao(){
 const F=new Forma(), bas=['20252f',.27],face=['43434d',.25],noite=['100f19',.19],poros=['571e1b'],
  ferro=['a65331',.55],aresta=['ffac48',.55,.079],rubi=['d33110',.14,.62],inc=['ff611b',.03,1.49],
  chama=['ffcd4c',.07,1.86],branco=['ffffba',.06,2.04];
 // Base da forja. A chaminé na espinha tem respiros abertos em três alturas.
 F.osso(0).lofa([[-.168,.277,.236],[0,.462,.325],[.158,.453,.293],[.213,.383,.261],
   [.271,.394,.244],[.536,.594,.337,0,-.085],[.762,.681,.367,0,-.086],
   [.955,.501,.271,0,-.061],[1.033,.267,.225]],10,perfil(noite,bas,ferro,inc,poros,bas,face,bas));
 F.em(0,.564,-.382,-.19);
 F.lofa([[-.352,.183,.088],[-.165,.298,.117],[.36,.313,.168],[.477,.251,.101]],8,perfil(ferro,noite,face));
 for(let i=0;i<3;i++){
   const h=-.109+i*.159;
   bloco(F,i===0?rubi:inc,0,h,-.136,.412,.079,.051,.009);
   bloco(F,bas,0,h+.061,-.161,.483,.061,.102,.019);
 }
 F.sai();
 placa(F,noite,0,.109,.293,los(.282,.185),.093);
 placa(F,aresta,0,.111,.345,los(.187,.136),.028);
 placa(F,rubi,0,.11,.367,los(.116,.088));
 // O mesmo veio luminoso cruza o peito e a mandíbula.
 F.osso(1).lofa([[-.32,.021,.031],[-.102,.208,.173],[.085,.222,.203],[.217,.106,.092,0,-.023],
   [.283,.023,.022,0,-.048]],7,perfil(rubi,inc,chama,rubi));
 placa(F,chama,0,-.029,.179,los(.145,.184),.058,.372);
 placa(F,branco,0,-.016,.206,los(.066,.105),.032,.39);
 F.dois(s=>{
   F.osso(s<0?5:8);
   function costela(c,z,pts,d){placa(F,c,0,0,z,pts.map(([x,y])=>[x*s,y]),d,.187)}
   costela(ferro,0,[[-.257,-.261],[-.119,-.035],[-.139,.108],[-.278,.259],[.255,.334],[.213,-.095]],.212);
   costela(bas,.057,[[-.203,-.251],[-.071,-.006],[-.099,.122],[-.19,.233],[.331,.373],[.214,-.122]],.161);
   costela(aresta,.143,[[-.117,.138],[-.251,.278],[.262,.322],[.094,.227]],.033);
   costela(rubi,.143,[[-.101,-.097],[-.061,.001],[.22,.109],[.178,.027]],.022);
   costela(face,.069,[[-.264,-.365],[-.141,-.229],[.198,-.114],[.074,-.287]],.117);
   // Lascas da ombreira crescem para trás como os cornos da fronte.
   F.osso(0).em(.677*s,.779,-.037,0,-.141*s,.201*s);
   F.lofa([[-.199,.217,.239],[-.097,.314,.333],[-.053,.32,.341],[.108,.337,.364],
     [.172,.284,.307],[.253,.212,.221]],7,perfil(bas,inc,noite,face,bas));
   F.em(.147*s,.123,-.061,-.721,0,-.586*s);
   F.lofa([[0,.14,.217],[.104,.19,.214],[.134,.171,.194],[.273,.107,.164],[.458,.007,.012,.135*s,-.105]],
     5,perfil(noite,rubi,bas,face)).sai();
   F.em(-.061*s,.155,-.172,-.686,0,-.306*s);
   F.lofa([[0,.14],[.166,.131],[.366,.045,.043,.074*s,-.081]],5,perfil(bas,ferro)).sai().sai();
   F.cor(...ferro).curva([[.391*s,.398,-.21],[.557*s,.397,-.449],[.627*s,.686,-.484],[.744*s,.849,-.299]],.053,6);
   F.cor(...inc).curva([[.246*s,.241,-.196],[.429*s,.392,-.476],[.461*s,.641,-.423],[.558*s,.75,-.269]],.021,5);
 });
 // Cabeça de dragão em basalto fendido. Olhos profundos, crista e presas.
 F.osso(2).lofa([[-.247,.181,.167,0,.05],[-.142,.31,.254],[.116,.345,.314,0,-.052],
   [.249,.294,.253,0,-.06],[.32,.143,.141,0,-.126]],8,perfil(bas,noite,face,bas));
 F.em(0,-.098,.232);
 F.lofa([[-.179,.11,.104,0,.025],[-.122,.192,.164],[-.065,.198,.182],[.008,.226,.209],
   [.089,.167,.163]],8,perfil(ferro,inc,bas,face)).sai();
 placa(F,bas,0,.093,.233,[[0,-.199],[.146,.078],[0,.258],[-.146,.078]],.118);
 placa(F,inc,0,.134,.294,los(.049,.125),.015);
 F.dois(s=>{
   F.em(.197*s,.026,.236,0,.474*s,.367*s);
   placa(F,poros,0,0,0,los(.188,.109),.065);
   placa(F,chama,0,0,.041,los(.142,.048),.028);
   placa(F,branco,-.035*s,-.003,.062,los(.041,.041),.016);
   placa(F,face,0,.097,.039,[[-.159*s,-.057],[.14*s,-.026],[.211*s,.067],[-.093*s,.116]],.133);
   F.sai();
   F.em(.286*s,.166,-.119,-.229,0,-.71*s);
   F.lofa([[-.124,.133,.158],[.042,.171,.147],[.104,.158,.131],[.235,.104,.083,.019*s,-.043],
     [.283,.086,.074,0,-.061],[.421,.055,.052,-.09*s,-.113],[.509,.004,.004,-.217*s,-.172]],
     7,perfil(ferro,aresta,bas,inc,face,aresta)).sai();
   F.em(.278*s,-.095,-.006,-.962,0,-1.123*s);
   F.lofa([[-.056,.102],[.121,.089],[.331,.009,.007,0,-.096]],5,perfil(bas,face)).sai();
   F.em(.158*s,-.122,.332,.254,0,.197*s);
   F.lofa([[-.153,.004,.006,0,.027],[-.013,.043,.046],[.028,.039,.044]],5,perfil(aresta,ferro)).sai();
   F.em(.091*s,-.076,.408,0,.271*s,.377*s);placa(F,noite,0,0,0,los(.036,.022),.018);F.sai();
 });
 for(const s of [-1,1]){
   const j=s<0?3:6,u=s<0?9:11;
   F.osso(j).lofa([[-.179,.158],[.113,.216],[.499,.214],[.578,.183],[.733,.169],[1.175,.151]],7,
    perfil(bas,face,ferro,inc,bas));
   F.osso(j+1).lofa([[-.131,.12],[.008,.189],[.114,.224],[.168,.218],[.349,.211],
     [.677,.198],[.786,.176],[1.162,.113]],8,perfil(bas,ferro,aresta,bas,face,inc,noite));
   F.osso(s<0?13:14);
   if(s<0){
     // Laços de latão seguram a marreta de escória no antebraço direito.
     bloco(F,noite,0,0,0,.642,.514,.511,.089);
     bloco(F,ferro,0,-.013,.01,.676,.182,.536,.05);
     bloco(F,bas,0,-.277,0,.698,.221,.642,.051);
     bloco(F,inc,0,-.183,.007,.686,.079,.574,.014);
     bloco(F,face,0,.209,-.02,.549,.152,.491,.045);
     placa(F,aresta,0,-.004,.276,los(.209,.162),.059);
     placa(F,noite,0,-.009,.309,los(.142,.103),.033);
     placa(F,inc,0,-.007,.333,los(.089,.063),.022);
     for(const q of [-1,1])bloco(F,ferro,q*.255,.042,-.012,.091,.444,.576,.018);
   }else{
     bloco(F,bas,0,0,0,.372,.358,.374,.078);
     for(let i=-1;i<=1;i++){
       F.em(i*.128,.021,.104,.375,0,-.158*i);
       F.lofa([[-.301,.016,.013,0,.051],[-.216,.058,.064],[-.128,.061,.092],
        [-.098,.058,.091],[.059,.073,.088]],5,perfil(aresta,bas,inc,face)).sai();
     }
     bloco(F,ferro,-.136,.013,.151,.162,.136,.184,.031);
   }
   F.osso(u).lofa([[-.142,.135],[.211,.181],[.474,.196],[.688,.171],[.849,.142],[.946,.126]],
    7,perfil(bas,face,bas,inc,noite));
   F.osso(u+1).lofa([[-.173,.119],[-.043,.177],[.051,.186],[.179,.194],[.499,.169],[.68,.158],[.741,.154],[1.043,.113]],
     7,perfil(ferro,aresta,face,bas,noite,inc,bas));
   F.osso(s<0?16:17).lofa([[0,.221,.264,0,.063],[.059,.234,.271,0,.061],[.125,.211,.261,0,.057],
     [.223,.157,.157],[.263,.138,.152]],7,perfil(noite,bas,face,ferro));
   for(let i=-1;i<=1;i++){
     F.em(i*.126,.083,.178,1.746,.314*i);
     F.lofa([[-.034,.052,.061],[.034,.079,.071],[.117,.072,.047],[.204,.011,.006]],5,perfil(noite,ferro,aresta)).sai();
   }
 }
 return F;
}


// Coordenadas globais dos dois encaixes. O leito tem sua própria rotação.
// A luz percorre o canal antes de subir. A crosta se fecha sobre o nó no ar.
function curso(berco,jato,x,y,z,relogio){
  const w=su(relogio/.196),s=su((relogio-.103)/.282);
  const ar=lim((relogio-.358)/.453,0,1),p=su(ar);
  const a=berco.x+.756*w*(jato.x-berco.x),b=berco.z+.756*w*(jato.z-berco.z);
  const c=berco.y+s*(y+5.284-berco.y);
  return [a+(x-a)*p,c+(y+1.567-c)*p+7.28*sin(PI*ar)**2,b+(z-b)*p];
}
function olhar(cin,e,berco,jato){
  // Só acompanha o corte desta aparição enquanto ele existir. A câmera normal,
  // os tempos de volta e o controle de sair da cena continuam com o Palco.
  const f=cin.f;
  cin.ent=.001;
  cin.f=(u,t)=>{
    const plano=f(u,t),r=e.t;
    if(e.est!=='entra'||r>=.825)return plano;
    const alvo=curso(berco,jato,e.x,e.y,e.z,r);
    const sobe=su((r-.018)/.321),cresce=su((r-.295)/.326),pousa=su((r-.644)/.181);
    const eixo=Math.atan2(jato.x-berco.x,jato.z-berco.z),giro=eixo+.433-.944*sobe-.193*cresce;
    const d=7.626+1.772*sobe+.713*cresce;
    const olho=[alvo[0]+sin(giro)*d,alvo[1]+5.941-.548*sobe-4.11*cresce,alvo[2]+cos(giro)*d];
    const mira=1-su(r/.24);
    alvo[0]-=1.243*mira*cos(eixo);alvo[1]+=1.612*mira;alvo[2]+=1.243*mira*sin(eixo);
    const para=(a,b)=>a.map((v,i)=>v+(b[i]-v)*pousa);
    return {a:para(alvo,plano.a),p:para(olho,plano.p),fov:49+1.47*sobe-10.47*pousa};
  };
}
class Coracao extends Anima {
 atualiza(dt,e,t){
   super.atualiza(dt,e,t);
   if(e.est==='carrega')this.preparo=e.g;
   if(this.ant==='carrega'&&(e.est==='tonto'||e.est==='quebrado'))this.aparo=this.preparo;
   if(!['quebrado','tonto'].includes(e.est))this.aparo=null;
   this.ant=e.est;
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   let voo=0,pouso=0,semente=1;
   let centro=null;
   if(e.est==='entra'&&e.t<1.058){
     const palco=window.jogo?.pal,forja=palco?.cen?.forja;
     if(forja&&palco.P.salas.at(-1).ofi===e){
       if(!this.berco){
         this.berco=forja.encaixes.berco.getWorldPosition(new THREE.Vector3());
         this.jato=forja.encaixes.jato.getWorldPosition(new THREE.Vector3());
         const cin=palco.cam.cin;
         if(cin?.em===e)olhar(cin,e,this.berco,this.jato);
       }
       const r=e.t;
       voo=su((r-.21)/.213)*(1-su((r-.688)/.123));
       semente=.057+.28*su(r/.181)+.663*su((r-.156)/.407);
       pouso=su((r-.733)/.088)*(1-su((r-.821)/.237));
       if(r<.811){
         centro=curso(this.berco,this.jato,x,y,z,r);
         k*=semente;
       }
     }
   }
   let {u,g,q,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   if(this.aparo){u=1-su(e.t/.31);g=1;r=su(e.t/.213);cai*=1-u;dor*=1-u}
   const id=(this.aparo||e.g)?.id,malho=id==='marreta',varre=id==='varrida',pisa=id==='pisada',salta=id==='salto';
   const pronto=u*(1-g),bate=u*g,baixo=salta?pronto*(1-lim((e.alto||0)/3,0,1)):0;
   const sobe=e.est==='fase'?sin(PI*lim(e.t/1.34,0,1)):0;
   const ar=voo+(salta?pronto*lim((e.alto||0)/3,0,1):0);
   const finca=malho||salta?bate*(1-.193*r):0;
   const marca=pisa?bate:0,pe=pisa?.342*pronto:0;
   const agacha=.207*cai+.146*pouso+.133*baixo+.154*finca+.064*marca-.064*sobe;
   const h=.889+.037*w+.042*v*sin(2*a)-agacha;
   const giro=.103*v*sin(a)+.111*lim(vira,-1,1)+(varre?-.652*pronto+(.387+.527*r)*bate:malho?-.29*pronto+.664*bate:.14*pe);
   const pende=.062*lim(inclina,-1,1)+.021*w+.304*cai+.21*baixo+.283*finca-.168*dor-.161*sobe-.141*pronto;
   const bal=.047*lim(gira,-1,1)+.223*pe+.113*finca-.08*cai+.069*pronto;
   junta(D,o,0,15,0,h,-.038,giro,pende,bal);
   junta(D,o,2,0,0,1.099,.088,-.526*giro,.139*cai+.038*w-.11*pende-.263*sobe-.119*dor,.24*bal);
   const pulsa=(.5+.5*sin(4.177*t))**5;
   const aberto=lim(.49*pronto+.91*sobe+.713*cai+.228*dor+.451*ar+.163*folego(e),0,1);
   const raio=(1+.177*pulsa+.112*aberto-.638*(e.est==='cai'?su(e.t/.93):0))*(centro?Math.max(1,(.234+.68*su(e.t/.247))/semente):1);
   junta(D,o,1,0,0,.586,.376+.025*pulsa,.117*w,.076+.04*w,.051*w,raio,raio,raio);
   passo(D,o,h,a,v*(1-pronto),agacha*2+.881*pronto+.267*ar,marca+.122*pronto,.312,pe);
   for(const s of [-1,1]){
     const j=s<0?3:6;
     junta(D,o,j+2,0,s*(.344+.084*aberto+.033*pulsa),.553,.293,s*(.377+.182*aberto),0,-s*(.23*aberto+.087*pulsa));
     const A=ponto(D,o,0,s*.734,.756,.002),lado=s<0;
     // O cotovelo orienta a marreta no alto. A face da cunha pousa em y=0.
     let M=[s*(1.041+.154*ar+.076*cai+.597*sobe),.849+.042*w+.086*v+.628*ar+.794*sobe-.353*cai,
       .352-.276*s*sin(a)*v+.097*cai+.086*dor];
     let roll=s*(.124+.184*ar),ang=s*.109;
     const apara=(p,px,py,pz)=>{M[0]+=(px-M[0])*p;M[1]+=(py-M[1])*p;M[2]+=(pz-M[2])*p};
     if(lado&&(malho||salta)){
       apara(pronto,-1.405-.431*baixo,2.695-.299*baixo,-.008);
       apara(bate,malho?0:-.437,.3875,malho?1.7/(k*this.m.esc):1.192+.121*r);
       M[2]+=.876*4*pronto*bate+(salta?.463:.327)*4*pronto*(1-u);
       roll=roll*(1-u)-.384*pronto;ang*=1-u;
     }else if(lado&&varre){
       const arco=-1.286+(1.237*g+.966*r)*u;
       apara(u,1.622*sin(arco),1.174+.243*pronto-.321*bate*r,1.622*cos(arco));
       roll-=.286*u;ang+=.827*u*arco;
     }else if(!lado&&salta){
       apara(pronto,1.449,2.284,.106);
       apara(bate,.617,.384,1.071);
       M[2]+=.722*4*pronto*bate+.307*4*pronto*(1-u);
     }else{
       apara(pronto,s*1.536,1.279+.328*pe,.264+.278*pe);
       apara(bate,s*1.124,.801,-.154);
     }
     if(lado&&(malho||salta))M[0]-=.343*4*bate*(1-u);
     const abre=lim((M[1]-1.239)*2.4,0,1);
     const C=[.509*(A[0]+M[0])+s*(.227+.183*pronto+.254*abre),
       .495*(A[1]+M[1])-.11+.071*pronto,.435*(A[2]+M[2])-.227+.543*finca+(lado&&varre?.68*bate:0)+.162*abre];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,lado?13:14,15,...M,ang,0,roll);
   }
   if(centro){
     const chegar=1-su((e.t-.681)/.13);
     for(let j=0;j<3;j++){
        const i=o+12+j*4+3;
        const delta=centro[j]-[x,y+1.567,z][j]+chegar*([x,y+1.567,z][j]-D[i]);
        for(let a=0;a<18;a++)D[o+a*12+j*4+3]+=delta;
     }
   }
 }
}
function folego(e){return e.fase>1?1:0}
modelo('x25_chefe',Coracao,1.062,2.012,-.036,coracao);
})(window.BT);
