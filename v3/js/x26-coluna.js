// X26 · Marcha umbral. PROPOSTA de arte para Terras Devastadas.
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
  Object.assign(T,{rig,tema:'demonio',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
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
const tinta=['100f1e'],fundo=['222336'],sombra=['3d4158'],calcario=['e3dbc3'],cinza=['9ca1aa'],frio=['64718a'],
  barro=['8a412b'],cobre=['b66231',.56],ouro=['f7af4a',.54,.132],lume=['ffe281',.15,.89],
  fenda=['fd6821',.04,.82],fuligem=['322731'],veludo=['93382f'],pano=['bc452e'],linho=['f5e3b8'];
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
function sineta(F,x,y,z,esc=1){
 F.em(x,y,z,.02,0,-.09,esc).lofa([[-.09,.067],[-.07,.068],[-.048,.049],[.017,.038],[.036,.02],[.07,.015]],7,perfil(ouro,cobre,ouro,cobre,fundo));
 F.em(0,-.091,0).cor(...lume).bola(.026,.027,.026,6,3).sai().sai();
}
function cinzeiro(){
 const F=new Forma(2601);
 botas(F,sombra,frio,cinza,fundo,.097);
 manga(F,frio,sombra,cobre,fuligem,.102);
 F.osso(0).lofa([[-.168,.182,.149],[-.077,.216,.16],[.17,.172,.14],[.33,.251,.161],[.432,.244,.162],[.542,.162,.117]],9,
   perfil(fundo,sombra,sombra,frio,fundo));
 farrapos(F,[[.287,.226,.169],[.098,.197,.183],[-.124,.277,.234],[-.296,.311,.267]],[[sombra,frio],frio,[cinza,sombra,frio]],[-.037,.063,-.009,.099,-.068,.048,.004],.214);
 F.em(0,.096,0,.052,0,-.118).lofa([[-.066,.206,.184],[-.034,.215,.19],[.017,.211,.185],[.044,.209,.18]],9,perfil(barro,cobre,veludo));
 placa(F,ouro,0,-.007,.188,los(.069,.065),.021);
 placa(F,fundo,0,-.006,.207,los(.037,.033),.016);F.sai();
 // Uma estola perdeu as duas pontas no mesmo rasgo.
 F.lofa([[.279,.22,.172],[.33,.308,.223],[.407,.344,.225],[.471,.332,.213],[.543,.263,.169]],10,
   perfil(veludo,pano,veludo,pano));
 F.em(.131,.331,.188,-.053,.296,-.192).lofa([[-.512,.009,.008,-.045,.06],[-.376,.046,.019,.008,.03],[-.148,.054,.014,-.02,.02],[.1,.061,.019]],5,
  perfil(cinza,calcario,linho)).sai();
 F.em(.154,.382,-.136,-2.51,.269,-.23).lofa([[.013,.092,.044],[.276,.07,.022],[.483,.063,.021,-.1,-.055],[.757,.01,.012,.02,-.159]],5,
  perfil(veludo,pano,calcario)).sai();
 sineta(F,-.089,.33,.211,1.13);
 F.osso(2);
 // Sombra sem olhos sob o sino de calcário. A aba rasgada deixa ver o núcleo.
 F.lofa([[-.21,.132,.135],[-.136,.256,.226],[.03,.273,.258],[.158,.23,.203]],11,
   perfil(fuligem,tinta,fuligem));
 F.lofa([[-.016,.351,.303],[.002,.393,.334],[.042,.373,.325],[.08,.327,.295],[.181,.258,.226],[.258,.232,.204],[.316,.182,.169],[.351,.107,.104]],
  12,{cores:(j,i)=>j===1&&i===1||j===2&&i===1||j===3&&i===0||j===4&&i===1?tinta:[barro,ouro,cobre,cinza,frio,cinza,calcario][j]});
 F.em(0,.34,0).lofa([[-.024,.113],[.008,.127],[.054,.086],[.076,.073]],8,perfil(cobre,ouro,cobre));
 F.cor(...cobre).curva([[.058,.04,0],[.069,.114,0],[.031,.154,0],[-.035,.148,0],[-.069,.098,0],[-.057,.036,0]],.027,5);F.sai();
 F.em(0,.125,.271,-.394).cor(...barro).chapa(los(.089,.117),.041,.13);
 placa(F,ouro,0,0,.022,los(.068,.094),.024);
 placa(F,fenda,0,0,.038,los(.038,.058),.017);F.sai();
 F.dois(s=>{
    F.osso(2).em(s*.198,-.036,-.063,.039,s*.43,-s*.219);
    F.lofa([[-.141,.009,.007,s*.046,-.073],[-.097,.037,.061,0,-.048],[.039,.057,.092]],6,perfil(frio,cinza));F.sai();
    // As duas lascas do sino continuam presas às mãos mesmo nas salvas.
    F.osso(s<0?13:14);
    F.lofa([[-.143,.037],[-.119,.046],[-.094,.032],[.081,.031],[.1,.091],[.134,.085]],6,perfil(ouro,cobre,barro,cobre,ouro));
    F.em(0,.114,0,0,s*.092);
    F.pele([[0,-.061,.064,.059],[.149,-.067,.094,.056],[.278,-.069,.062,.048],[.394,-.118,-.008,.03],[.473,-.142,-.14,.003]]
     .map(([y,x,a,t])=>[[x,y,0],[x+.71*(a-x),y,t],[a,y,0],[x+.71*(a-x),y,-t]]),
      {cores:(j,i)=>i===1||i===2?lume:j?cobre:barro});F.sai();
 });
 return F;
}
// As articulações usam a passada e o giro da ficha original. Os eixos 13 e 14 nascem no centro da palma.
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
class Aparo extends Anima{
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
}
class Cinzeiro extends Aparo {
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const id=e.g?.id,pre=u*(1-g),bate=u*g*(1-.94*r),arremessa=id==='fumaca'||id==='facas';
  const dupla=arremessa||id==='costas',lado=id==='risco2'?1:-1;
  const h=.605+.026*w+.031*lim(baixa,-1,1)-.084*pre+.032*v*cos(2*a)-.114*cai;
  const giro=lado*(.507*pre-.218*bate)+.151*lim(vira,-1,1)+.091*v*sin(a);
  passo(D,o,h,a,v,u,bate,.181);
  junta(D,o,0,15,0,h,.054*bate,giro,.096+.131*v+.091*lim(inclina,-1,1)-.14*pre+.19*bate+.234*cai-.344*dor,.044*w+.096*gira);
  junta(D,o,2,0,0,.68,.044,-.68*giro,-.121+.04*w-.126*v-.184*bate+.394*cai,-.131+.077*w-.219*dor+.138*v*sin(a));
  for(const s of [-1,1]){
   const ativo=dupla||s===lado,at=ativo?bate:0,arm=ativo?pre:0;
   const A=ponto(D,o,0,.319*s,.337,0);
   const alto=arremessa||!id||id==='costas',lateral=arremessa?.351:dupla?.227:.058;
   const X=s*(.476+.064*v+.154*cai+.098*dor+.126*u+.338*arm);
   const Y=.862+.044*w+.149*v*cos(a)*s+.034*s+.151*dor-.244*cai;
   const Z=.408+.154*v*sin(a)*s+.034*w;
   const fundo=this.tipo==='x26_o1'?(id==='risco3'?.832:.751):distancia(e,this.m.esc,.50-.398*su((q+.014)/.014))-.587;
   const M=[X+(s*lateral-X)*at,Y+(alto?.48:.296)*arm+((arremessa?1.119:.817)-Y)*at,Z-(alto?.307:.406)*arm+(fundo-Z)*at];
   const C=[s*(.501+.203*arm+.074*u-(arremessa?.111:.215)*at),.507*(A[1]+M[1])-.191+.094*at,.52*(M[2]+A[2])-.118+.174*at];
   punho(D,o,s,A,C,M,s*(.254+.61*arm)*(1-at),.945-.144*v-.976*arm+.623*at,-s*(1.01+.38*arm)*(1-at)+s*.189*at);
  }
 }
}
modelo('x26_t0',Cinzeiro,.703,1.37,.044,cinzeiro);
modelo('x26_o1',Cinzeiro,1.012,1.37,.044,null,'x26_t0',{'64718a':'703732','9ca1aa':'c77b4d','bc452e':'c48829','93382f':'78411c','e3dbc3':'edac54','b66231':'c9ac69','ffe281':'ffab5c','fd6821':'ffb72e'});

// Defuntos da aldeia. Um forcado de dois dentes e a portinhola do forno
// reaparecem nas mãos de quem ouviu o chamado. O elo de corrente nasce em 13.
const verde=['266561'],tecido=['20424b'],couro=['633937'],madeira=['92462f'],ferragem=['254957',.51],
  patina=['448689',.31],sal=['a9cfbd'],chama=['67ffbd',.09,1.61],anima=['19d8ae',.18,.39],argila=['c27346'];
function cravo(F,x,y,z,r=.021){
 F.em(x,y,z,H).lofa([[-.013,r],[.009,r],[.021,.62*r]],6,perfil(cobre,ouro)).sai();
}
function defunto(){
 const F=new Forma(2602);
 botas(F,tecido,couro,argila,fundo,.095);
 manga(F,verde,tecido,patina,frio,.091);
 F.osso(0).lofa([[-.157,.236,.166],[.02,.19,.146],[.183,.198,.15],[.331,.253,.174],[.457,.267,.16],[.507,.197,.114],[.589,.095,.089]],9,
    perfil(tecido,verde,verde,verde,tecido,sombra));
 F.lofa([[-.125,.225,.177],[-.066,.218,.17],[.127,.209,.15]],9,perfil(couro,madeira));
 F.cor(...couro).curva([[-.197,.421,.131],[-.084,.303,.202],[.062,.172,.192],[.147,.101,.114]],.045,5);
 F.cor(...madeira).curva([[.213,.454,.109],[.147,.324,.189],[-.184,.061,.107]],.036,5);
 F.em(0,.115,0,.039,0,.097).lofa([[-.063,.201,.157],[-.048,.221,.185],[.014,.221,.179],[.037,.211,.166]],9,perfil(barro,couro,cobre));
 placa(F,cobre,-.033,-.011,.166,los(.089,.079),.028);
 placa(F,anima,-.033,-.011,.188,los(.056,.051),.024);F.sai();
 // Lona curta e costura de avental. A barra racha na altura do joelho.
 F.em(.019,.066,.171,-.136,.104,.082).lofa([[-.443,.01,.009,-.117,.024],[-.254,.149,.019,-.027,.012],[-.173,.165,.024],[.031,.152,.023]],6,perfil(couro,madeira,argila));
 F.em(.041,-.134,.021,0,.203,.076).cor(...couro).chapa([[-.066,.049],[.06,.056],[.061,-.029],[.017,-.078],[-.057,-.049]],.029,.11);cravo(F,0,.029,.021);F.sai().sai();
 F.em(-.198,.077,-.024,.22,-1.415,-.246).lofa([[-.194,.057,.039],[-.108,.093,.059],[.016,.097,.062],[.039,.077,.052]],7,perfil(couro,madeira,couro));cravo(F,0,-.049,.054);F.sai();
 F.lofa([[.401,.21,.143],[.438,.273,.183],[.486,.247,.18],[.511,.19,.169]],9,perfil(couro,barro,argila));
 F.osso(2);
 // As sobrancelhas de barro e o queixo quadrado guardam um rosto de aldeão.
 F.lofa([[-.189,.079,.097,0,.052],[-.148,.164,.147,0,.046],[-.092,.207,.179,0,.034],[.043,.213,.205,0,.021],
   [.125,.202,.185],[.19,.127,.132]],8,perfil(sombra,frio,patina,frio,sombra));
 F.em(0,-.064,.204,-.14).lofa([[-.026,.032,.03],[-.011,.059,.051],[.085,.033,.022]],5,perfil(sombra,sal)).sai();
 F.em(.017,-.123,.181,-.03,.104,.152).cor(...fundo).chapa([[-.091,.013],[.021,.019],[.079,.004],[.016,-.017],[-.059,-.013]],.026,.1).sai();
 F.dois(s=>{
   F.em(.097*s,.016,.189,0,.317*s,s*.159);
   placa(F,tinta,0,0,0,los(.094,.061),.064);
   placa(F,anima,0,-.004,.034,los(.074,.03),.019);
   placa(F,chama,0,-.004,.046,los(.052,.021),.014);
   placa(F,sal,0,.056,.035,[[-.078,-.018],[.073,-.024],[.084,.021],[-.081,.027]],.038);F.sai();
   F.em(s*.171,-.067,.118,.026,s*.634,-.214*s).cor(...frio).lofa([[-.085,.024,.039],[.019,.052,.071],[.092,.04,.07]],6).sai();
   F.em(s*.188,.077,-.014,-.18,0,-s*.27).lofa([[-.141,.034,.076],[-.047,.065,.108],[.077,.042,.122]],6,perfil(sombra,cinza)).sai();
 });
 F.em(0,.096,-.021,-.159,0,.182);
 F.lofa([[-.024,.223,.222],[.028,.246,.25],[.073,.264,.228,-.016,-.023],[.148,.272,.222,-.032,-.036],[.202,.192,.169,-.073,-.069],[.217,.097,.09,-.086,-.074]],9,
   perfil(couro,argila,verde,tecido,verde));
 F.em(.032,-.002,.201,.212).lofa([[0,.203,.128],[.032,.209,.131],[.054,.18,.108]],8,perfil(couro,madeira)).sai();
 F.em(.214,.094,.063,.076,1.002,.677).cor(...argila).chapa(los(.073,.059),.041,.16);cravo(F,0,0,.028);F.sai().sai();
 F.osso(13).lofa([[-.183,.031],[-.15,.049],[-.118,.033],[.124,.034],[.149,.044],[.712,.028],[.81,.048],[.906,.056],[.973,.043]],7,
   perfil(ouro,ferragem,couro,cobre,ferragem,patina,cobre,ferragem));
 F.dois(s=>{
   F.em(0,.93,0).cor(...ferragem).curva([[0,0,0],[.102*s,.061,0],[.101*s,.197,0]], [.054,.048,.043],6);
   F.em(.101*s,.189,0).lofa([[-.023,.04],[.046,.041],[.134,.029],[.253,.003,.003,-.031*s,0]],5,
     perfil(patina,anima,chama)).sai().sai();
 });
 // O relevo do postigo gira junto da mão esquerda, como a guarda da ficha.
 F.osso(14).em(0,0,.129);
 for(let i=-1;i<=1;i++){
   const z=.022-.033*Math.abs(i);
   F.em(i*.157,0,z,0,.204*i).lofa([[-.384+.052*Math.abs(i),.054,.031],[-.301,.09,.039],[.274,.083,.039],[.369+.036*(i===0),.079,.031]],6,
     perfil(tecido,i?ferragem:patina,tecido)).sai();
 }
 for(const s of [-1,1]){
   F.em(0,s*.227,.036).lofa([[-.048,.254,.034],[.038,.262,.033]],8,perfil(cobre));
   for(const i of [-1,1])cravo(F,i*.172,0,.022,.029);
   F.sai();
 }
 placa(F,fundo,0,0,.068,los(.149,.198),.037);
 placa(F,patina,0,0,.091,los(.116,.164),.027);
 placa(F,anima,0,0,.114,los(.055,.131),.022);
 placa(F,chama,0,.009,.131,los(.029,.078),.016);F.sai();
 F.em(0,0,.045).cor(...couro).lofa([[-.138,.026,.069],[.139,.026,.069]],6).sai();
 return F;
}
class Aldeia extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const id=e.g?.id,muro=this.tipo==='x26_t4',elo=this.tipo==='x26_o2',ciranda=id==='cirandar',ergue=id==='chicote';
  const pre=u*(1-g),bate=ciranda?u*g:u*g*(1-.898*r);
  const h=.763+.027*w+.081*lim(baixa,-1,1)-.094*pre+.036*v*cos(2*a)-.199*cai;
  const giro=(muro?.291:-.159)-.378*pre+.488*bate+.084*lim(vira,-1,1)+.14*v*sin(a);
  passo(D,o,h,a,v,u,bate,.188);
  junta(D,o,0,15,0,h,.073*bate,giro,.135+.089*v+.103*lim(inclina,-1,1)-.114*pre+.18*bate+.288*cai-.376*dor,.072*w+.094*gira-.126);
  junta(D,o,2,0,0,.642,.086,-.656*giro,-.184+.052*w-.091*v-.169*bate+.424*cai,.197+.051*w-.138*dor+.064*v*sin(a));
  const A=ponto(D,o,0,-.262,.389,0),E=ponto(D,o,0,.271,.369,0);
  const st=ciranda?sin(Math.max(q,0)*8.5):0;
  const d=elo?1.03:distancia(e,this.m.esc,.536-.386*su((q+.014)/.014))-1.361;
  const alca=muro&&e.q?1:0;
  const M=[-.437-.065*alca-.04*v-.192*pre+(.397+.059*alca)*bate-.044*alca*bate-.107*cai+.139*st*bate,
    .992+.132*v*sin(a)+.049*w+(ciranda||ergue?.549:.08)*pre+(ciranda?.496:0)*bate-.366*cai+.128*dor,
    .318+.166*alca+.149*v*cos(a)-(ciranda||ergue?.159:.401)*pre+(d-.318-.166*alca)*bate];
  if(muro){M[2]=Math.max(.496,M[2]);M[0]-=.163*su((.78-bate)/.28)}
  const C=[-.428-.176*pre+.109*bate-.064*v,.486*(A[1]+M[1])-.206+.241*bate,.52*(A[2]+M[2])-.158+.202*bate];
  const fora=ciranda?.653*st*bate:0;
  punho(D,o,-1,A,C,M,-(muro?.692:.37)*(1-bate)+fora-(muro?.589:0)*bate*(1-su((q+.013)/.013)),(muro?.399:1.173)*(1-bate)+H*bate-(muro?.298:0)*bate*(1-su((q+.016)/.016))+(ergue?-1.279:.05)*pre-.166*cai,-.166*pre+.104*(1-bate));
  const L=[.496-.208*alca+.229*pre+.227*bate+.113*cai,.986+.047*w-.133*v*sin(a)-.279*cai+.164*alca+.069*pre,
    .266+.386*alca-.104*v*cos(a)+.124*dor+.056*bate];
  const O=[.478+.102*pre+.098*bate+.057*v,.5*(E[1]+L[1])-.183,.5*(E[2]+L[2])-.142];
  punho(D,o,1,E,O,L,1.212-1.217*alca+.155*pre+.29*bate,-.175+.186*alca-.278*cai,.134*w-.139*v);
 }
}
modelo('x26_t1',Aldeia,1.016,1.126,.014,defunto);
modelo('x26_t4',Aldeia,1.063,1.126,.014,null,'x26_t1',{'266561':'935721','20424b':'492a37','254957':'98381c','448689':'be6c3a','19d8ae':'fa7c27','67ffbd':'ffef78'});
modelo('x26_o2',Aldeia,1.138,1.126,.014,null,'x26_t1',{'266561':'604270','20424b':'2c213e','254957':'473245','448689':'946177','19d8ae':'ff6251','67ffbd':'ffdf98','c27346':'cf842e'});

// Porta-Estandarte da Cicatriz. A haste sai da caixa nas costas. O corte
// do pano aponta para trás, longe das lâminas e da leitura do aviso.
const ferro=['272637',.38],placaEscura=['421e2d',.37],rubi=['ac2c2b',.34],escarlate=['dc3823'],
  vinho=['761727'],brasa=['ff7430',.09,.555],bronze=['c57a3a',.44],fio=['ffcb64',.44,.338],negro=['1e1726'];
function ferrete(F,k){
 F.em(0,0,0,0,0,0,k);
 F.dois(s=>{
   placa(F,ouro,.056*s,.03,0,[[-s*.056,-.046],[s*.068,.103],[s*.068,.023],[-s*.041,-.091]],.02);
   placa(F,brasa,.043*s,-.047,.008,[[-s*.037,-.028],[s*.039,.025],[s*.032,-.027],[-s*.047,-.096]],.016);
 });F.sai();
}
function pendao(){
 const F=new Forma(2603);
 botas(F,negro,ferro,bronze,fundo,.111);
 manga(F,placaEscura,negro,bronze,ferro,.111);
 F.osso(0).lofa([[-.118,.218,.166],[-.019,.204,.144],[.204,.218,.185],[.346,.294,.193],[.419,.288,.188],[.489,.237,.161],[.569,.153,.131]],10,
   perfil(vinho,ferro,rubi,placaEscura,ferro,vinho));
 farrapos(F,[[.089,.201,.189],[.033,.237,.19],[-.113,.291,.209],[-.162,.304,.223]],[[negro,ferro],[rubi,placaEscura],bronze],[0,-.007,.046,.019],.239,12);
 F.lofa([[-.021,.211,.168],[.041,.239,.195],[.078,.241,.19]],10,perfil(couro,bronze));
 F.dois(s=>{
   F.em(s*.128,.344,.155,-.099,s*.359,s*.117);
   placa(F,ferro,0,0,0,[[-s*.119,-.113],[s*.083,-.083],[s*.153,.066],[s*.053,.142],[-s*.113,.131]],.069,.156);
   placa(F,bronze,0,0,.031,[[-s*.119,-.101],[s*.11,-.037],[s*.135,.009],[-s*.084,-.042]],.017);F.sai();
   F.em(s*.29,.415,0,0,0,-s*.297).lofa([[-.069,.112,.147],[-.031,.138,.169],[.043,.126,.147],[.083,.119,.141],[.141,.071,.101]],8,
     perfil(ferro,placaEscura,bronze,rubi));F.sai();
 });
 F.em(0,.329,.213);ferrete(F,.847);F.sai();
 F.em(.126,.269,-.169,-.179,0,-.112);
 F.lofa([[-.298,.048],[-.206,.076],[-.117,.078],[.186,.088],[.217,.083],[.258,.072]],7,perfil(ferro,bronze,ferro,bronze,negro));
 F.lofa([[.198,.036],[.746,.035],[.818,.054],[.859,.048],[.911,.063],[1.049,.002,.002,.018,-.04]],7,perfil(couro,bronze,negro,ouro,fio));
 // O símbolo reaparece no peitoral e na faixa curta bifurcada.
 F.em(.024,.612,-.011,-.137,.331,.087);
 F.lofa([[-.218,.081,.022,.031,-.016],[-.143,.196,.03,.152,-.054],[.024,.243,.028,.219,-.052],[.151,.256,.025,.221,-.062],[.192,.235,.019,.207,-.051]],6,
    perfil(vinho,escarlate,escarlate,bronze));
 F.em(.182,.003,-.018,0,.151,0);ferrete(F,.811);F.sai();
 F.em(.318,.027,-.093).lofa([[-.031,.041,.021],[.091,.123,.025,.043,-.022],[.147,.197,.018,.111,-.106],[.183,.043,.009,.271,-.141]],5,perfil(vinho,escarlate,brasa)).sai();
 F.em(.289,-.134,-.051).lofa([[-.116,.012,.008,.203,-.159],[.047,.134,.028,.112,-.069],[.098,.087,.019,.009,-.011]],5,perfil(vinho,escarlate)).sai();
 F.sai().sai();
 F.osso(2).lofa([[-.177,.123,.109,0,.033],[-.103,.19,.157,0,.019],[.072,.221,.193],[.163,.206,.17],[.239,.157,.119],[.282,.05,.08]],10,
   perfil(negro,tinta,ferro,rubi,placaEscura));
 F.dois(s=>{
   F.em(s*.111,.028,.136,.017,.432*s,.276*s);
   placa(F,brasa,0,0,.039,[[-s*.1,-.019],[s*.083,-.02],[s*.092,.024],[-s*.082,.009]],.041);
   placa(F,lume,0,0,.063,los(.079,.018),.017);
   placa(F,bronze,0,.056,.044,[[-s*.097,-.037],[s*.122,-.021],[s*.162,.05],[-s*.086,.026]],.048);
   F.sai();
   F.em(.178*s,-.053,.042,-.06,.895*s,-.213*s);
   placa(F,rubi,0,0,.017,[[-s*.084,.036],[s*.061,.123],[s*.113,-.031],[s*.087,-.155],[-s*.078,-.104]],.071,.191);cravo(F,0,-.028,.052,.029);F.sai();
   F.em(s*.173,.126,-.036,-.37,.021,-s*.542).lofa([[-.071,.055,.066],[.016,.088,.097],[.066,.083,.086],[.159,.054,.063,s*.004,-.026],[.276,.003,.003,-s*.019,-.109]],6,
     perfil(ferro,bronze,ferro,placaEscura)).sai();
 });
 F.em(0,-.071,.159,-.169).lofa([[-.151,.023,.028,0,.084],[-.083,.117,.054,0,.049],[.01,.166,.059,0,.028],[.057,.061,.071,0,.043]],6,
  perfil(bronze,ferro,placaEscura)).sai();
 placa(F,bronze,0,.116,.191,[[0,-.14],[.066,.072],[0,.168],[-.066,.072]],.046,.16);
 placa(F,fenda,0,.169,.226,los(.029,.06),.031);
 F.dois(s=>{
   F.osso(s<0?13:14).lofa([[-.179,.037],[-.139,.057],[-.116,.034],[.138,.034],[.181,.084],[.214,.072],[.521,.047],[.56,.061]],7,
    perfil(ouro,cobre,couro,bronze,ouro,ferro,bronze));
   F.pele([[.411,-.06,.055,.051],[.531,-.083,.089,.08],[.641,-.101,.135,.066],[.752,-.077,.125,.054],[.899,.04,.042,.002]]
    .map(([y,x,a,b])=>[[x,y,0],[x+(a-x)*.654,y,b],[a,y,0],[x+(a-x)*.654,y,-b]]),{cores:(i,j)=>[placaEscura,fio,fio,i===1?bronze:rubi][j]});
 });
 return F;
}
class Coluna extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const id=e.g?.id,oficial=this.tipo==='x26_o3',bruto=this.tipo==='x26_t5';
  const par=bruto||id==='onda'||id==='eco',lado=id==='bate2'?1:-1;
  const pre=u*(1-g),bate=u*g*(1-.809*r);
  const h=.807+.019*w+.073*lim(baixa,-1,1)-.098*pre+.029*v*cos(2*a)-.239*cai;
  const giro=(par?.14:.69)*lado*pre-.318*lado*bate+.081*lim(vira,-1,1)+.083*v*sin(a);
  passo(D,o,h,a,v,u,bate,.213);
  junta(D,o,0,15,0,h,.081*bate,giro,.079+.094*v+.063*lim(inclina,-1,1)-.176*pre+.235*bate+.292*cai-.298*dor,.029*w+.073*gira);
  junta(D,o,2,0,0,.728,.079,-.608*giro,-.069+.033*w-.067*v-.131*bate+.363*cai,.048*w-.147*dor+.035*v*sin(a));
  for(const s of [-1,1]){
   const A=ponto(D,o,0,.348*s,.368,.051);
   const ativo=par||lado===s,arm=ativo?pre:0,at=ativo?bate:0;
   const d=oficial?.816:distancia(e,this.m.esc,.534-.427*su((q+.015)/.015))-.899;
   const alto=1.034+.042*w+.123*v*sin(a)*s-.291*cai+.152*dor;
   const frente=.356+.128*v*cos(a)*s+.069*dor;
   const M=[s*(.562+.198*arm+.121*dor+(.061+.089*par-.562)*at),
     alto+(par?.78:.361)*arm+((par?.722:1.006)-alto)*at,frente-.291*arm+(d-frente)*at+.281*at*(1-at)*4];
   if(bruto&&s<0){M[0]+=.059*at;M[1]+=.093*at;M[2]+=.049*at}
   const C=[s*(.582+.252*arm-.203*at),.504*(A[1]+M[1])-.231+.132*at,.53*(A[2]+M[2])-.253+.391*at];
   punho(D,o,s,A,C,M,s*(.552+.423*arm)*(1-at)+s*(bruto?-.018:0)*at+s*.39*at*(1-su((q+.013)/.013)),.655-.803*arm+.913*at,-s*(.479+.275*arm)*(1-at)+.033*at);
  }
 }
}
modelo('x26_t2',Coluna,.976,1.278,.051,pendao);
modelo('x26_t5',Coluna,1.394,1.278,.051,null,'x26_t2',{'ac2c2b':'945330','dc3823':'e86b26','761727':'823327','421e2d':'593128','c57a3a':'ffaf32','ffcb64':'ff9559'});
modelo('x26_o3',Coluna,1.106,1.278,.051,null,'x26_t2',{'ac2c2b':'361f31','dc3823':'b31829','761727':'541220','421e2d':'923938','c57a3a':'e29e2f','ffcb64':'ffffb1'});

// Do veio preto do Arvina soltam-se lascas de argila, calcário e uma sombra.
// A abertura na palma da direita coincide com o nascimento da flecha.
const breu=['0d0e19',.11],oleo=['182237',.42],medula=['263954',.37],reflexo=['4dabb5',.41,.12],
  pirita=['d89532',.39,.14],estrato=['b06441',.17,.07],brilho=['ffd35e',.22,1.33];
function agulha(F,x,y,z,rx,ry,rz,h,r,crista=reflexo){
 F.em(x,y,z,rx,ry,rz).lofa([[-.067,r*.69,r*.7],[.041,r,r*.84],[h*.55,r*.714,r*.608,0,-.059],
  [h*.922,r*.23,r*.162,.011,-.126],[h,.002,.001,.025,-.139]],5,perfil(breu,oleo,medula,crista)).sai();
}
function coleta(){
 const F=new Forma(2604);
 F.osso(0).lofa([[-.152,.147,.141],[.019,.146,.139],[.147,.132,.123],[.284,.204,.157],[.417,.247,.173],[.533,.159,.126],[.651,.071,.095]],8,
  perfil(oleo,medula,oleo,breu,oleo,breu));
 // Camadas que seguem as costelas, como as faixas vistas no barranco.
 for(let i=0;i<3;i++){
   F.em(0,.067+i*.101,-.017,.071,-.14,.174).lofa([[-.063,.18+i*.035,.166+i*.015],[.028,.191+i*.032,.179+i*.022],[.053,.181+i*.031,.163+i*.019]],
    7,perfil(i===1?medula:oleo,i===0?estrato:reflexo)).sai();
 }
 F.em(.028,.327,.182,.181,.068,-.127);
 placa(F,breu,0,0,0,los(.09,.162),.044);
 placa(F,pirita,0,.019,.028,los(.044,.103),.027);
 placa(F,brilho,0,.035,.044,los(.014,.059),.017);F.sai();
 for(let i=-2;i<=2;i++){
    const d=Math.abs(i);
    agulha(F,.113*i,.393-d*.044,-.097,-.614+.085*d,.208*i,-.091*i,.662-d*.055,.118);
 }
 farrapos(F,[[.036,.162,.154],[-.115,.228,.173],[-.397,.281,.261]],[[oleo,medula],[breu,oleo,medula]],[-.094,.069,-.033,.141,-.067,.111],.812,12);
 F.osso(2);
 // Uma superfície única e escura, sem olhos, boca nem costura de capuz.
 F.lofa([[-.184,.037,.062,0,.101],[-.082,.157,.146,0,.074],[.029,.182,.184,0,.048],[.163,.176,.166,0,.016],
   [.22,.146,.131,0,-.016],[.266,.081,.083,0,-.051]],9,
   {cores:(j,i)=>j===4?oleo:i>=2&&i<=5?[breu,oleo,medula,reflexo][j]:breu});
 F.dois(s=>{
   agulha(F.osso(2),.119*s,.108,-.042,-.384,.119*s,-.229*s,s<0?.35:.246,.073,pirita);
   const c=s<0?3:6,r=s<0?9:11,m=s<0?13:14;
   F.osso(c).lofa([[-.091,.058],[.18,.112],[.476,.071],[.91,.05],[1.084,.048]],6,perfil(medula,oleo,breu,oleo));
   F.osso(c+1).lofa([[-.124,.049],[.107,.092],[.251,.097],[.618,.113],[.842,.096],[1.048,.065]],7,perfil(breu,reflexo,medula,oleo,breu));
   F.em(0,.609,0,0,0,-s*.094).lofa([[-.216,.096],[.028,.118],[.115,.109]],7,perfil(estrato,pirita)).sai();
   F.osso(m).lofa([[-.067,.067,.066],[.028,.121,.099],[.112,.137,.084],[.16,.089,.046],[.191,.049,.029]],7,perfil(oleo,medula,oleo,brilho));
   for(let i=-1;i<2;i++){
     const l=.184-.043*Math.abs(i);
     F.em(i*.081,.089,.031,-.265,.056*i,-.361*i).lofa([[-.028,.038],[.042,.039],[l,.031, .03,0,.018],[l+.087,.021,.023,0,.059],[l+.148,.001,.002,-.032*i,.14]],5,
       perfil(breu,oleo,medula,i?reflexo:pirita)).sai();
   }
   F.em(-.077*s,.018,.037,-.051,.322*s,.747*s).lofa([[0,.041],[.079,.036],[.138,.026,.027,0,.064],[.186,.003,.002,0,.112]],5,
     perfil(oleo,medula,reflexo)).sai();
   F.osso(r).lofa([[-.063,.089],[.19,.098],[.802,.081],[1.132,.071]],6,perfil(oleo,breu,medula));
   F.osso(r+1).lofa([[-.071,.074],[.411,.073],[.696,.095],[.796,.113],[.861,.109],[1.001,.098]],7,
     perfil(medula,oleo,estrato,breu,reflexo));
   F.osso(s<0?16:17).lofa([[0,.146,.241,0,.014],[.038,.14,.214],[.068,.131,.192],[.112,.129,.154],[.149,.105,.122]],7,perfil(estrato,breu,oleo,medula));
   agulha(F,s*.079,.108,-.073,-.648,.135*s,.112*s,.226,.065,calcario);
 });
 return F;
}
class Veio extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const mira=u*(1-r),golpe=u*g*(1-r);
  const h=.748+.039*w+.065*lim(baixa,-1,1)-.067*u+.035*v*cos(2*a)-.148*cai;
  const giro=-.339*mira+.079*lim(vira,-1,1)+.132*v*sin(a);
  passo(D,o,h,a,v,u,0,.189);
  junta(D,o,0,15,0,h,.036*golpe,giro,.189+.116*v+.082*lim(inclina,-1,1)-.291*mira+.209*cai-.341*dor,.066*w+.04*gira);
  junta(D,o,2,0,0,.656,.117,-.636*giro,-.079+.043*w-.053*v+.151*mira+.383*cai,.167+.073*w-.217*dor+.086*v*sin(a));
  for(const s of [-1,1]){
    const A=ponto(D,o,0,.246*s,.398,0),m=s<0?mira:0;
    const X=s*(.421+.079*v+.143*dor+.346*u);
    const Y=.917+.233*v*sin(a)*s+.049*w-.19*cai+.167*dor+.334*u;
    const Z=.338+.141*v*cos(a)*s+.144*u;
    const M=[X*(1-m),Y+(1.35-Y)*m,Z+(.51-Z)*m];
    const C=[s*(.431+.179*u-.288*m),.486*(A[1]+M[1])-.171+.194*m,.502*(A[2]+M[2])-.156+.228*m];
    punho(D,o,s,A,C,M,s*.432*(1-m),(2.016-.836*u)*(1-m)+H*m,-.442*s*(1-m));
  }
 }
}
modelo('x26_t3',Veio,1,1.237,.042,coleta);

// Um só Ceifador. O capuz fecha em um recesso preto por dentro e cai nas
// costas em bico. A prata clara fica no fio côncavo da foice, não no dorso.
const vazio=['05040b'],luto=['100f1b'],gasto=['24253a'],po=['433e59'],ferrugem=['9a553d',.19,.094],
   orla=['ce8848',.47,.109],lataoVelho=['e99b54',.51,.23],marfim=['fdedc1',.36,.52],
   aco=['bfb2ab',.62,.09],chumbo=['695967',.57,.04];
function ceifador(){
 const F=new Forma(2605);
 botas(F,luto,gasto,ferrugem,vazio,.079);
 F.osso(0).lofa([[-.131,.179,.127],[.044,.145,.111],[.221,.17,.135],[.402,.241,.168],[.546,.213,.136],[.641,.122,.099]],
   9,perfil(luto,gasto,luto,gasto,luto));
 // A barra de fora abre com a passada. O viés fica gasto até sumir.
 const barra=[-.064,.163,-.019,.071,-.004,.203,-.049,.117,-.079,.052,-.003,.155,-.068,.009,.049,.162,-.042];
 F.osso(1);
 farrapos(F,[[.198,.166,.149],[.054,.305,.209],[-.179,.374,.316,0,-.031],[-.461,.437,.427,0,-.05],[-.659,.467,.469,0,-.059]],
   [[luto,gasto],[gasto,luto,luto],[luto,gasto,gasto,po],[gasto,po,luto,gasto,gasto,ferrugem]],barra,1.14,16);
 F.osso(0).em(0,.081,0,0,.031,-.089);
 F.lofa([[-.076,.19,.173],[-.054,.204,.178],[.035,.189,.174],[.059,.184,.169]],11,perfil(ferrugem,gasto,orla));
 placa(F,orla,0,-.021,.159,los(.072,.089),.024);
 placa(F,fundo,0,-.022,.184,los(.045,.061),.019);
 F.sai();
 F.em(-.073,.068,.151,-.159,.062,-.118).lofa([[-.436,.013,.008,-.083,.079],[-.257,.055,.014,-.047,.071],[-.061,.069,.016,.004,.027],[.039,.052,.014]],6,perfil(ferrugem,po,luto)).sai();
 // Duas quedas de tecido sobre as mangas, com uma fivela de bronze.
 farrapos(F,[[.578,.204,.191],[.489,.341,.24],[.271,.401,.263]],[[po,gasto],[luto,gasto,po,luto]],[-.082,.062,-.026,.069,-.015],.373,16);
 F.lofa([[.399,.235,.211],[.43,.316,.231],[.493,.389,.241],[.545,.323,.233],[.627,.217,.179]],
   10,perfil(ferrugem,gasto,po,luto));
 placa(F,orla,.009,.437,.236,[[0,.069],[.114,.034],[.096,-.038],[.013,-.143],[-.097,-.056],[-.121,.031]],.031);
 placa(F,ferrugem,.011,.439,.258,los(.078,.066),.024);
 placa(F,marfim,.011,.429,.27,los(.031,.051),.018);
 // Capuz vazado. A gola envolve o recorte inferior. O rosto não recebe olhos.
 F.osso(2).em(0,.001,0,H);
 F.lofa([[-.47,.011,.023,0,-.166],[-.331,.093,.105,0,-.129],[-.16,.206,.216,0,-.066],
   [.025,.237,.289,0,-.003],[.174,.234,.294,0,.014],[.263,.192,.262,0,.021],[.268,.166,.228,0,.021],
   [.239,.158,.218,0,.023],[.176,.133,.181,0,.027]],10,
   {e:2.35,cores:(j,i)=>j===4?[gasto,gasto,po,gasto,luto][i%5]:[po,gasto,luto,gasto,gasto,orla,ferrugem,vazio][j]});
 F.sai();
 F.dois(s=>{
   F.osso(2).em(s*.102,-.091,-.021,.08,.113*s,.229*s);
   F.lofa([[-.202,.037,.067],[-.071,.091,.135],[.103,.067,.118],[.16,.015,.055]],6,perfil(luto,gasto,po));F.sai();
   const j=s<0?3:6;
   F.osso(j).lofa([[-.122,.072],[.079,.102],[.314,.107],[.878,.079],[1.09,.065]],7,perfil(gasto,luto,gasto,luto));
   F.osso(j+1).lofa([[-.117,.055],[.091,.079],[.484,.103],[.531,.109],[.638,.117],[.701,.053],[.832,.049],[1,.041]],8,
      perfil(gasto,luto,ferrugem,gasto,luto,chumbo,po));
   F.osso(s<0?13:14).lofa([[-.064,.057],[-.042,.075,.071],[.039,.074,.072],[.067,.053,.058]],7,perfil(gasto,po,gasto));
   F.em(-s*.038,.016,.058,-.26,.15*s,-s*.44).lofa([[-.041,.016],[.011,.026],[.044,.022]],5,perfil(aco,chumbo)).sai();
 });
 // Cabo curto. O eixo é +Y e os punhos têm os mesmos apoios da katana.
 F.osso(13).lofa([[-.319,.011],[-.262,.047],[-.232,.047],[-.209,.027],[.064,.029],[.113,.047],
    [.155,.041],[.579,.028],[.613,.038],[.661,.047],[.742,.038],[.938,.044],[1.058,.011]],8,
    perfil(orla,lataoVelho,orla,vazio,orla,lataoVelho,ferrugem,orla,lataoVelho,ferrugem,chumbo,orla));
 for(const z of [-1,1]){
   placa(F,orla,-.009,.824,.048*z,los(.111,.168),.041);
   placa(F,ferrugem,-.009,.824,.077*z,los(.069,.105),.027);
   placa(F,marfim,-.009,.824,.094*z,los(.031,.047),.017);
 }
 // O arco fica mais fino na ponta. Um único perfil solda bisel e gume.
 const arco=[[-.173,.839,.929,.021],[.007,.705,.941,.045],[.204,.727,.958,.038],[.432,.721,.944,.032],
    [.644,.663,.862,.028],[.827,.564,.742,.026],[.998,.401,.509,.017],[1.095,.241,.285,.009],[1.157,.101,.106,.001]];
 F.pele(arco.map(([x,a,b,d])=>[[x,a+.26*(b-a),d],[x,a,0],[x,a+.26*(b-a),-d],[x,a+.79*(b-a),-.79*d],[x,b,0],[x,a+.79*(b-a),.79*d]]),
   {cores:(j,i)=>i<2?marfim:i===2||i===5?aco:chumbo});
 return F;
}

// Plano de corte da katana original em e.g.anim. A foice tem o gume à
// frente do cabo, portanto basta inclinar o cabo até o arco cruzar a mira.
// O giro de cruz volta de frente no próprio quadro de liberação.
class Habito extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const id=e.g?.id,cruz=id==='cruz',saque=id==='saque',alto=id==='tres',volta=id==='dois',dir=volta?-1:1;
  const giroCruz=cruz&&e.est==='carrega'?2*PI*su((e.t-e.g.carga+.64)/.64):0;
  const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw+giroCruz,k,e,t);
  const pre=u*(1-g),bate=u*g,passa=bate*r;
  const ergue=['entra','fase'].includes(e.est)?sin(PI*lim(e.t/(e.est==='entra'?1.7:1.4),0,1)):0;
  const h=.925+.023*w+.095*lim(baixa,-1,1)-(saque?.207:.079)*pre+.021*v*cos(2*a)-.257*cai;
  const giro=dir*((alto?-.132:-.447)*pre+.181*bate+.187*passa)+.092*lim(vira,-1,1)+.099*v*sin(a);
  passo(D,o,h,a,v,u,bate,.166);
  junta(D,o,0,15,0,h,.04*bate,giro,.067+.169*v-.119*ergue+.058*lim(inclina,-1,1)-.171*pre+.142*bate+.17*cai-.312*dor,.037*w+.035*gira);
  junta(D,o,1,15,0,h,0,.24*giro,.064+.134*v+.127*bate,0,1,Math.min(1,h/.788),1);
  junta(D,o,2,0,0,.817,.084,-.722*giro,.061+.053*w-.117*v-.117*bate+.346*cai-.202*ergue,.084*w-.154*dor+.048*v*sin(a));
  const angulo=H-(e.g?.anim?.[0]?.p||0)*PI/180;
  const idle=-.189+.085*v*sin(a),lado=alto?-.089:dir*-.29;
  const alza=h+.297+.021*w+.043*v*cos(a)+.167*dor+.23*ergue;
  const frente=.589+.082*v+.139*cai+.019*w;
  const M=[idle*(1-u)+lado*pre+.178*dir*passa,
    alza*(1-u)+(alto?1.673:saque?.869:cruz?1.483:volta?1.041:1.474)*pre+
      (alto?1.38:saque?1.032:1.197)*bate-(alto?.109:.067)*passa,
    frente*(1-u)+(alto?.774:cruz?.696:.661)*pre+.868*bate-(alto?.006:.089)*passa];
  const eje=(.271+.181*v+.114*w)*(1-u)+angulo*u;
  const avance=(.16+.046*w+.207*v+.081*cai)*(1-u)+(saque?.108:alto?.046:volta?.757:.215)*pre+.889*bate+.749*passa;
  const filo=(-2.83+.271*v+.397*ergue)*(1-u)-H*u;
  junta(D,o,13,15,...M,0,0,eje);
  junta(D,o,13,13,0,0,0,0,avance);
  junta(D,o,13,13,0,0,0,filo);
  junta(D,o,14,13,0,POSE.GUARDA.katana.lo,0);
  for(const s of [-1,1]){
   const A=ponto(D,o,0,s*.332,.436,.049);
   const P=s<0?M:ponto(D,o,14,0,0,0),j=s<0?3:6;
   const C=[s*(.44+.072*u+.034*v-(s<0?.067:.164)*volta*u)+.161*P[0],.48*(A[1]+P[1])-.101+.076*u+.16*alto*pre-.123*s-(s<0?.092:.235)*volta*u*s,
     Math.max(.336,.528*(A[2]+P[2])+.066+.172*bate+.1*v+.176*cai+.084*pre)+volta*u*(s<0?.449+.264*(1-u):-.092)];
   entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,P);
  }
 }
}
modelo('x26_chefe',Habito,1.055,1.25,.045,ceifador);

})(window.BT);
