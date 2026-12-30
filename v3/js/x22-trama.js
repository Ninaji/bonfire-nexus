// X22 · Trama desfiada. Da Academia Sussurro Gelado à Cripta dos Ecos Silenciosos.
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

function ponto(D,o,id,x,y,z){
  const l=o+12*id,i=o+180,k=D[i+5]||1;
  const A=D[l+3]+D[l]*x+D[l+1]*y+D[l+2]*z-D[i+3];
  const Y=D[l+7]+D[l+4]*x+D[l+5]*y+D[l+6]*z-D[i+7];
  const C=D[l+11]+D[l+8]*x+D[l+9]*y+D[l+10]*z-D[i+11];
  return [(A*D[i]+C*D[i+8])/(k*k),Y/k,(A*D[i+2]+C*D[i+10])/(k*k)];
}
function modelo(chave,rig,esc,cab,sobe,faz,base,pintura){
  const T=TIPOS[chave];
  Object.assign(T,{rig,tema:'celtico',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
const bloco=(F,c,x,y,z,w,h,d,b=0)=>F.em(x,y,z).cor(...c).caixa(w,h,d,b).sai();

const breu=['151c30',.23],ferro=['31445b',.45],prata=['c9ebf4',.52],bronze=['c0682d',.54],cobre=['843c24',.39],ouro=['ffbd50',.49,.13],
  capa=['20646d',.4],tinta=['16bab1',.21,.1],cristal=['49fff2',.22,.49],luz=['fdfff3',0,1.46],livro=['a4212b'],papel=['edd4a1'];
const cofre=(...cs)=>({e:5.5,cores:i=>cs[i]});
function eixo(F,x,y,z,r,c=bronze){
 F.em(x,y,z,H).lofa([[-r*.58,r*.77],[-r*.32,r],[r*.38,r],[r*.62,r*.81],[r*.66,r*.41],[r*.73,r*.32]],8,perfil(cobre,c,ouro,c,breu)).sai();
}
// Um compasso em cada pulso. A ponta fixa e a ponta articulada compartilham
// a cabeça do parafuso. A graduação acompanha a régua até o bico de cristal.
function compasso(F,j,f){
 F.osso(j);
 if(!f){
   F.em(0,0,0,0,H);eixo(F,0,0,0,.108);F.sai();
 }
 F.lofa([[.039,.047,.07],[.129,.055,.069],[.163,.049,.066],[.497,.036,.051],[.541,.043,.058],[.615,.031,.043],[.678,.025,.035],[.946,.003,.004]],6,
   cofre(cobre,ouro,f?capa:bronze,ouro,ferro,prata,f?cristal:prata));
 if(!f)for(const s of [-1,1])for(let i=0;i<6;i++){
   const y=.188+.053*i,x=(.046-.00185*i)*s;
   F.em(x,y,0,0,0,.038*s);
   bloco(F,i%3?breu:ouro,0,0,.019,.011,.016,i%3?.038:.068);
   F.sai();
 }
}
function estudos(){
 const F=new Forma(2201);
 // Caixa abaulada com chapa da Guilda, dois fechos e três livros de campo.
 F.osso(0).lofa([[-.128,.193,.192,0,-.057],[-.087,.25,.249,0,-.052],[-.058,.274,.272,0,-.061],[.112,.28,.264,0,-.061],[.139,.3,.272,0,-.054],[.166,.285,.257,0,-.062]],8,cofre(breu,cobre,capa,bronze,ouro));
 F.em(0,.199,-.244);
 bloco(F,cobre,0,.012,0,.516,.344,.238,.028);
 for(let i=-1;i<=1;i++){
   const c=[livro,capa,tinta][i+1],h=[.221,.274,.18][i+1];
   F.em(.147*i,.157,-.009,0,0,-.063*i);
   bloco(F,c,0,h*.5,0,.133,h,.201,.012);
   bloco(F,papel,0,h*.5+.007,.018,.093,h+.008,.154,.003);
   for(const j of [0,1])bloco(F,ouro,0,.04+j*(h-.082),-.097,.136,.022,.019);
   F.sai();
 }
 for(const i of [-1,1]){
   bloco(F,ouro,i*.176,-.041,-.12,.036,.279,.034);
   bloco(F,bronze,i*.184,-.094,.413,.043,.143,.062,.008);
 }
 F.sai();
 bloco(F,ouro,0,.023,.206,.222,.112,.036,.008);
 for(const i of [-1,1])bloco(F,breu,i*.078,.0195,.228,.015,.058,.012);
 placa(F,capa,0,.018,.227,los(.043,.04),.016,0);
 // Cabeça de luneta. Íris luminosa, cristal central e duas penas de sinal.
 F.osso(0).em(0,.081,.092).lofa([[0,.12],[.152,.146],[.207,.115],[.262,.11]],8,perfil(ferro,cobre,ouro)).sai();
 F.osso(2).em(0,0,0,H);
 F.lofa([[-.196,.107],[-.148,.193],[-.091,.25],[.028,.254],[.063,.268],[.091,.244],[.147,.252],[.173,.234],[.19,.194],[.18,.176],[.196,.162],[.217,.147],[.232,.116],[.224,.099],[.217,.043]],12,
 {cores:i=>[ferro,cobre,capa,tinta,bronze,cobre,bronze,ouro,cobre,breu,tinta,cristal,capa,breu][i]});
 F.sai();
 F.osso(1).em(0,0,0,H).lofa([[-.034,.076],[.005,.085],[.044,.038]],10,perfil(tinta,luz)).sai();
 for(const s of [-1,1]){
   F.osso(2).em(.235*s,.019,-.017,0,s*H);eixo(F,0,0,0,.09);F.sai();
   F.em(s*.187,.112,-.062,-.45,0,-s*.77);
   F.lofa([[.009,.081,.078],[.1,.089,.079],[.142,.074,.071],[.271,.051,.035],[.353,.003,.007]],5,perfil(bronze,ouro,tinta,cristal));F.sai();
   const j=s<0?3:6,l=s<0?9:11;
   // Pernas de haste fina, pistonadas, presas sob a caixa.
   F.osso(l).lofa([[-.07,.081],[.17,.069],[.28,.052],[.804,.042],[1.029,.075]],6,perfil(ferro,ouro,bronze,cobre));
   F.osso(l+1).lofa([[-.123,.067],[.146,.083],[.253,.073],[.289,.051],[.793,.046],[.916,.081],[1.023,.074]],7,perfil(bronze,cobre,ouro,ferro,bronze,cobre));
   F.osso(s<0?16:17).lofa([[0,.098,.135,0,.037],[.03,.113,.159,0,.039],[.08,.112,.157,0,.048],[.114,.08,.088]],7,cofre(breu,bronze,capa));
   F.osso(j).lofa([[-.065,.089],[.102,.108],[.222,.09],[.309,.063],[.825,.049],[1.135,.071]],7,perfil(cobre,bronze,ouro,ferro,cobre));
   F.osso(j+1).lofa([[-.109,.071],[.094,.103],[.217,.083],[.285,.076],[.508,.078],[.555,.057],[.941,.052],[1,.079]],7,perfil(cobre,bronze,ouro,capa,ouro,prata,ferro));
   compasso(F,s<0?13:14,false);compasso(F,j+2,true);
 }
 return F;
}
class Academia extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const golpe=e.g?.id,forte=this.tipo==='x22_t5',of=this.tipo==='x22_o1',corta=this.tipo==='x22_t2'||golpe==='chave';
   const jato=golpe==='mangueira',alto=forte||golpe==='valvula',duplo=golpe==='empurrao'||golpe==='valvula';
   const arma=u*(1-g),bate=u*g,volta=bate*r,curso=bate-(jato?.1:.67)*volta;
   const giro=.114*v*cos(a)+.092*lim(vira,-1,1)+(corta?-.462*arma+.324*bate+.123*volta:-.177*arma+.152*bate);
   const h=.539+.052*baixa+.018*w+.036*v*cos(a*2)+.064*arma-.094*curso-.091*cai;
   junta(D,o,0,15,0,h,.103*curso,giro,.09*inclina+.068*curso-.218*dor+.189*cai,.112*gira);
   junta(D,o,2,0,0,.308,.124,-.96*giro+.141*w*(1-u),-.125-.162*arma+.121*bate-.094*dor+.277*cai,.043*w-.144*dor);
   const iris=.48+.52*arma+.444*curso;
   junta(D,o,1,2,0,0,.224,0,0,0,iris,iris,1);
   const dist=(of?(golpe==='chave'?2.53:jato?1.55:1.94):(e.q?.dist||1.5)-.42+.407*su((q+.01)/.01))/this.m.esc;
   for(const s of [-1,1]){
     const j=s<0?3:6,l=s<0?9:11,ativo=s<0||duplo;
     const avanco=.188*v*sin(a)*s-.116*u*s,subida=.119*v*Math.max(0,cos(a)*s);
     const pe=[s*.19,.075+subida,avanco],joelho=[s*.213,h*.515+subida*.52,.112+avanco*.42];
     junta(D,o,s<0?16:17,15,pe[0],subida,avanco,s*.183);
     entre(D,o,l,15,ponto(D,o,0,s*.157,-.061,0),joelho);entre(D,o,l+1,15,joelho,pe);
     const A=ponto(D,o,0,s*.253,.067,.061);
     const X=s*(.546+.154*arma+.114*dor)+(ativo?(s<0&&!duplo?.515:.283)*bate+(corta?.518:-.182)*volta:.172*bate);
     const Y=.634+.06*w+.051*v*sin(a)*s+.165*dor-.087*cai+(ativo?(alto?.725:jato?.34:.231)*arma+.115*bate-.141*volta:.064*arma-.147*bate);
     const Z=.234+.103*v*cos(a)*s+(ativo?-(corta?.422:.23)*arma+curso*(dist-.234-.466)+(corta?.47*volta:0):-.127*arma-.215*bate);
     const M=[X,Y,Z],C=[s*(.459+.067*arma),.48*(A[1]+Y)-.157+.179*arma,.46*(A[2]+Z)-.163+.103*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     // Abertura no preparo, fechamento no ponto de contato.
     const az=s*(.207+(corta?.96:.416)*arma)+(ativo?-.18*s*bate+(corta?.953:.285)*volta:-.122*bate);
     const ang=1.861+.084*w+(ativo?-(alto?2.008:jato?.36:.694)*arma-.292*bate+.276*volta:.182*arma);
     const abre=.357+.062*w+.474*arma+.135*volta;
     junta(D,o,s<0?13:14,15,...M,az,ang,0,1,.493,1);
     junta(D,o,j+2,15,...M,az,ang+abre,0,1,.493,1);
   }
 }
}
modelo('x22_t0',Academia,.862,1.27,.026,estudos);
modelo('x22_t2',Academia,.984,1.35,.025,null,'x22_t0',{'20646d':'284996','16bab1':'278dff','49fff2':'b4faff','a4212b':'cede3e'});
modelo('x22_t5',Academia,1.221,1.54,.03,null,'x22_t0',{'20646d':'8f2127','16bab1':'fc591e','49fff2':'ffc52e','a4212b':'122857','c0682d':'c58a35'});
modelo('x22_o1',Academia,1.274,1.58,.027,null,'x22_t0',{'20646d':'0d5347','16bab1':'36cf6f','49fff2':'c3ff55','c0682d':'dda242','843c24':'9e5626'});

// A luz da aurora faz uma dobra sobre si mesma. A crista, a cauda e as
// duas extremidades livres deixam o céu aparecer entre os planos de cor.
const noite=['132651',.06,.077],mar=['164c88',.1,.18],onda=['077698',.13,.26],
  veu=['0ed0aa',.08,.31],orla=['81ffc4',.04,.53],gelo=['efffff',.08,1.21];
// Fita com vinco central, faixas longitudinais e pontas mais claras.
function fita(F,s,cores,brilha=true){
 const secoes=s.map(([y,x,w,z=0,a=0])=>{
   const v=(u,h)=>[x+w*(u*cos(a)+h*sin(a)),y,z+w*(h*cos(a)-u*sin(a))];
   return [v(-1,0),v(-.74,.168),v(.011,.351),v(.796,.176),v(1,0),v(0,-.183)];
 });
 F.pele(secoes,{cores:(i,j)=>brilha&&i===s.length-2?j===0||j===3?gelo:orla:cores[j]});
}
const fluxo=[orla,veu,onda,orla,mar,onda],corte=[gelo,orla,veu,orla,onda,mar];
function olho(F){
 F.osso(2).lofa([[-.19,.012,.022,0,.05],[-.07,.174,.132,0,.026],[.063,.223,.197],[.162,.146,.137],[.206,.032,.026]],8,perfil(mar,noite,noite,onda));
 for(const s of [-1,1]){
   F.em(s*.079,.027,.155,-.113,.394*s,.395*s);
   placa(F,orla,0,0,.012,los(.1,.063),.029,0);
   placa(F,gelo,0,0,.037,los(.078,.039),.024,0);
   F.sai();
 }
}
function faisca(){
 const F=new Forma(2202);
 olho(F);
 fita(F,[[-.113,-.198,.032,.051,-.93],[-.017,-.226,.087,.061,-.8],[.145,-.174,.125,.137,-.29],[.196,-.039,.149,.133,.16],[.252,.089,.143,.084,.36],[.368,.177,.102,-.09,.69],[.445,.146,.066,-.194,.09],[.541,-.024,.008,-.343,-.433]],fluxo);
 fita(F,[[-.138,.166,.011,.082,.61],[.037,.196,.075,.073,.467],[.156,.134,.088,.119,.112],[.197,.032,.082,.069,-.41],[.264,-.067,.074,-.04,-.69],[.406,-.109,.003,-.179,-.57]],corte);
 // Cauda em espiral larga, com duas dobras e dois fios terminais.
 F.osso(0);
 fita(F,[[-.737,-.228,.006,.013,.61],[-.61,-.087,.066,.093,.44],[-.497,.072,.127,.089,.16],[-.363,.133,.135,.018,.05],[-.231,.089,.166,-.086,.143],[-.07,.017,.114,-.031,.66],[.06,-.052,.077,-.006,.289]],fluxo,false);
 fita(F,[[-.678,.227,.006,.104,-.22],[-.531,.214,.041,-.041,-.94],[-.4,.051,.091,-.124,-.724],[-.287,-.13,.118,-.062,.07],[-.158,-.191,.062,.049,.411],[-.047,-.078,.037,.034,.361]],corte,false);
 F.osso(1);
 fita(F,[[-.419,.23,.006,-.28,-.611],[-.318,.126,.035,-.19,-.621],[-.208,.049,.039,-.099,-.53],[-.03,.054,.048,.016,0],[.042,.019,.053,.018,.258]],corte,false);
 for(const s of [-1,1]){
   const j=s<0?3:6;
   F.osso(j);
   fita(F,[[-.076,0,.04],[.178,s*.037,.083,.042,.065],[.471,s*.049,.114,.051,.419],[.839,s*.019,.084,.025,.238],[1.06,0,.047,.001,0]],fluxo,false);
   F.osso(j+1);
   fita(F,[[-.077,0,.045],[.201,0,.064,-.011,.15],[.52,0,.078,-.014,.62],[.891,-s*.016,.089,.064,.39],[1.016,0,.031,.001,.312]],corte,false);
   F.osso(s<0?13:14);
   fita(F,[[-.042,0,.05,.001,.326],[.017,s*.015,.11,.016,.044],[.087,s*.046,.129,.019,-.263],[.165,s*.035,.083,.011,-.143],[.25,0,.003,0,0]],corte);
 }
 return F;
}
class Dobra extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const arco=this.tipo==='x22_t3',muro=this.tipo==='x22_t4';
   const arma=u*(1-g),bate=u*g,volta=bate*r,curso=bate-.54*volta;
   const flutua=sin(t*4+this.sem*11),modo=(.155*w+.109*v*cos(a)+.129*lim(vira,-1,1))*(1-u);
   const altura=1.194+.066*flutua+.09*baixa+.073*arma-.103*curso-.053*cai-.064*dor;
   junta(D,o,2,15,.066*w*(1-u),altura,.048+.114*curso,modo,-.074+.124*inclina-.271*dor+.108*v,.111*gira+.105*w+.114*arma);
   junta(D,o,0,15,.029*w,altura-.047,.034+.063*curso,modo-.251*w,.101+.524*v+.07*flutua,.187*w);
   junta(D,o,1,0,-.078,-.633,.06,.333*w,.573+.22*flutua+.1*v,-.531*w);
   const alvo=((e.q?.dist||2)-.421+.394*su((q+.01)/.01))/this.m.esc;
   for(const s of [-1,1]){
     const j=s<0?3:6,letal=s<0&&!arco,dispara=s>0&&arco;
     const A=ponto(D,o,2,s*.165,-.057,-.022);
     let X=s*(muro?.399:.503)+.033*flutua,Y=altura-.136+.101*w*s,Z=muro?.461:.119-.344*v;
     let az=s*(muro?-.58:.673),ang=muro?-.119:2.947+.42*w*s,largura=muro?1.59:.78,L=muro?3.04:1.73;
     const alvoX=letal?-.043:dispara?0:.616*s,alvoY=dispara?1.35/this.m.esc:1.046;
     const alvoZ=letal?alvo-(muro?.615:1.055):dispara?.7/this.m.esc-.31:.321;
     if(dispara){
       X*=1-u;X+=.57*u*(1-u);Y+=(alvoY-Y)*u;Z+=(alvoZ-Z)*u-.021*volta;
       az*=1-u;ang+=(H-ang)*u;L+=(1.24-L)*u;
     }else if(letal){
       X+=(-.758-X)*arma+(alvoX-X)*bate-.032*volta-.622*u*(1-u);
       Y+=((muro?1.374:.781)-Y)*arma+(alvoY-Y)*bate-.115*volta;
       Z+=(-.32-Z)*arma+(alvoZ-Z)*curso;
       az+=(-.614-az)*arma-az*bate+.256*volta;
       ang+=((muro?.371:1.157)-ang)*arma+(H-ang)*bate+.089*volta;
       L+=(2.68-L)*arma+((muro?2.46:4.22)-L)*bate-.061*volta;
     }else{
       X+=s*.172*arma+s*.145*curso;
       Y+=.354*arma+.128*curso;Z-=.186*arma+.341*bate;
       ang-=(arco?1.21:.687)*arma+.51*bate;
     }
     const M=[X,Y,Z],C=[s*(.558+.052*w+.051*u),altura+.084+.121*s*w+.164*arma,.54*Z-.134-.206*v];
     if(dispara){C[0]+=.101*u;C[2]+=.387*u}
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     junta(D,o,s<0?13:14,15,...M,az,ang,.16*s*w*(1-u),largura,L,1);
   }
 }
}
modelo('x22_t1',Dobra,.963,1.145,.045,faisca);
modelo('x22_t3',Dobra,.914,1.128,.041,null,'x22_t1',{'164c88':'123994','077698':'1152bc','0ed0aa':'21b4fc','81ffc4':'b4feff'});
modelo('x22_t4',Dobra,1.074,1.204,.024,null,'x22_t1',{'164c88':'1f5356','077698':'127d6b','0ed0aa':'89d742','81ffc4':'edff8f'});

// O Espreitador veste uma cortina de luz. As duas mãos se desdobram
// em leques opostos. A segunda passada responde pela outra margem.
const polar=['08787b',.19,.18],boreal=['1cbf8c',.13,.26],calota=['a4ffca',.1,.46],franja=['c9f9fe',0,.83];
const plis=[calota,boreal,polar,franja,mar,onda],folha=[orla,onda,mar,calota,polar,onda];
function espia(){
 const F=new Forma(2206);olho(F);
 F.osso(2).lofa([[-.109,.129,.071,0,-.034],[.037,.271,.202,0,-.091],[.164,.244,.193,0,-.069],[.242,.143,.154,0,-.045],[.33,.011,.028]],7,perfil(mar,polar,onda,boreal));
 placa(F,mar,0,.176,.119,los(.098,.163),.046,.085);
 placa(F,orla,0,.184,.15,los(.05,.103),.035,.091);
 for(const s of [-1,1]){
   F.osso(2);
   for(let i=0;i<3;i++){
     F.em(s*(.102+.043*i),.103-.055*i,-.095-.047*i,-.236-.06*i,0,-s*(.26+i*.41));
     fita(F,[[0,0,.056],[.167,s*.042,.094,-.024],[.331,s*.058,.112,-.011],[.453,s*.045,.07,.009],[.553,-s*.042,.003,.087]],i%2?folha:plis);
     F.sai();
   }
   const j=s<0?3:6;
   F.osso(j);
   fita(F,[[-.083,0,.08],[.25,s*.059,.074,-.081],[.667,s*.061,.105,-.029],[1.038,0,.064,.009]],folha,false);
   F.osso(j+1);
   fita(F,[[-.052,0,.061],[.322,-s*.009,.091,.01,.162],[.733,s*.021,.077,.066,.581],[1.069,0,.043,.011,.057]],plis,false);
   F.osso(s<0?13:14);
   for(let i=-2;i<=2;i++){
     const h=.913-.068*i*i;
     F.em(0,0,0,-.038*i,0,i*.292);
     fita(F,[[-.031,0,.04],[h*.29,s*.01,.061,-.009],[h*.67,s*.033,.102,.014],[h*.912,s*.031,.13,.077],[h,s*.003,.011,.158]],i%2?folha:plis);
     F.sai();
   }
   F.osso(s<0?9:10);
   fita(F,[[-.967,s*.358,.003,-.391],[-.795,s*.368,.074,-.173],[-.581,s*.256,.134,-.091],[-.268,s*.164,.137,.016],[-.061,s*.198,.115,.05],[.14,s*.079,.061,0]],plis);
   F.osso(s<0?11:12);
   fita(F,[[-.931,s*.15,.005,-.153],[-.681,s*.123,.085,.041],[-.414,-s*.037,.113,.148],[-.238,-s*.067,.116,.082],[.083,s*.098,.07,0]],folha);
 }
 F.osso(1);
 fita(F,[[-.636,.008,.006,-.23],[-.473,0,.123,-.082],[-.297,0,.169,.036],[-.099,0,.143,.047],[.037,0,.082,0]],plis);
 return F;
}
class Espreita extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const nome=e.g?.id,rodar=nome==='danca',raios=nome==='fitas',lado=nome==='leque2'?1:-1;
   const arma=u*(1-g),bate=u*g,solta=bate*r,arranca=bate-.55*solta;
   const giro=(rodar?2*PI*su((q+.129)/.36):.115*lim(vira,-1,1)+lado*(.41*arma-.26*bate));
   const h=1.411+.067*w+.14*baixa+.107*arma-.091*arranca-.129*cai;
   junta(D,o,0,15,0,h,0,giro,0,.109*dor);
   junta(D,o,2,0,0,0,.053,-.43*sin(giro),-.073+.074*inclina-.164*dor+.031*v,.07*w+.081*gira);
   junta(D,o,1,0,0,-.056,0,-.208*sin(giro),.176+.23*v+.071*w);
   for(const s of [-1,1]){
     const j=s<0?3:6,ativa=lado===s||rodar||raios;
     junta(D,o,s<0?9:10,0,s*.089,-.103,-.121,s*(.124+.11*w),.192+.62*v+.21*arma+s*.137*w,s*(.183+.091*w+.227*arma+.121*dor));
     junta(D,o,s<0?11:12,0,s*.048,-.13,.097,s*.07,.085+.44*v+s*.065*w,s*(.142+.063*w+.163*arma));
     const A=[s*.172,-.19,-.025],C=[s*(.538+.129*u),-.54+.088*s*w+.26*arma,-.136+.151*arranca];
     const X=s*(.717+.243*arma)+(ativa?(rodar?s*.51:raios?-.181*s:-.661*s)*bate+(raios?.171:-.13)*s*solta:s*(.233*bate+.025*arma));
     const Y=-.457+.077*w*s-.081*dor+(ativa?(raios?.446:.278)*arma-.059*bate:.123*arma+.048*bate);
     const Z=.218-.238*v+(ativa?-.211*arma+(rodar?.126:raios?.792:1.221)*arranca:+.086*u);
     const M=[X,Y,Z];
     entre(D,o,j,0,A,C);entre(D,o,j+1,0,C,M);
     const ang=1.072+.088*w+(ativa?(raios?-.459:.768)*arma+.399*bate+.121*solta:-.211*u);
     const az=s*(.815+.153*w+.373*arma)-(ativa?s*(rodar?-.771:raios?.235:.815)*bate+s*(raios?.013:.777)*solta:-s*.371*arma);
     junta(D,o,s<0?13:14,0,...M,az,ang,-s*(.415+.702*arma+.494*bate),.849+.184*arma,1+.279*arma,.84);
   }
 }
}
modelo('x22_o2',Espreita,1,1.918,.053,espia);

// Predador de gelo e vento. O azul profundo do dorso separa o fio de gelo
// da neve. A junta da asa gira as duas lâminas para a frente no mergulho.
const fresta=['101a3a',.26],profundo=['193873',.39],azul=['2865a5',.34],neve=['bbebfa',.2,.13],
 lasca=['56c4ed',.28,.14],gume=['a8fcff',.15,.51],sol=['ffdd47',.03,1.09],faceta=[fresta,profundo,azul,lasca,neve,profundo];
function cacador(){
 const F=new Forma(2211);
 F.osso(0).lofa([[-.169,.152,.228,0,-.061],[-.099,.23,.271,0,-.107],[.081,.242,.269,0,-.09],[.191,.221,.247,0,-.087]],8,perfil(profundo,azul,profundo));
 F.osso(1).lofa([[-.032,.191,.235,0,-.077],[.156,.242,.296,0,-.029],[.328,.324,.276,0,.067],[.472,.313,.227,0,.178],[.539,.26,.188,0,.281],[.554,.138,.129,0,.371]],9,{cores:(i,j)=>j===0||j===8?[azul,lasca,neve,neve,neve][i]:[profundo,azul,profundo,fresta,azul][i]});
 for(let i=0;i<3;i++){
   F.em(0,.32+.071*i,-.155+.122*i,-1.002);
   F.lofa([[-.047,.108,.128],[.19,.083,.095],[.439,.009,.014]],6,perfil(azul,lasca));F.sai();
 }
 F.osso(2).lofa([[-.193,.061,.11,0,.081],[-.108,.181,.192,0,.042],[-.025,.229,.226,0,.022],[.077,.269,.245],[.174,.204,.218],[.218,.104,.123,0,-.051]],8,perfil(neve,lasca,profundo,azul,lasca));
 // Bico recurvo, com o dorso chanfrado.
 F.em(0,-.031,.135,H);
 F.lofa([[-.073,.112,.069],[.105,.135,.116],[.244,.086,.086,0,.054],[.342,.047,.042,0,.143],[.366,.004,.009,0,.242]],6,{cores:(i,j)=>j===2||j===3?lasca:j===0||j===5?profundo:fresta});F.sai();
 for(const s of [-1,1]){
   F.osso(2).em(.165*s,.042,.192,-.024,.721*s,.473*s);
   placa(F,fresta,0,0,.009,los(.167,.085),.083,.09);
   placa(F,sol,0,.007,.054,los(.113,.039),.023,0);
   placa(F,fresta,.009*s,.005,.069,los(.012,.038),.014,0);
   F.sai();
   F.em(s*.153,.086,.036,-1.067,0,-.617*s);
   fita(F,[[-.034,0,.109],[.191,s*.041,.115],[.363,s*.036,.076],[.643,-s*.038,.005]],faceta,false);F.sai();
   F.em(s*.186,-.059,.014,-1.922,0,-.686*s);
   fita(F,[[-.057,0,.069],[.169,s*.019,.104],[.426,-s*.039,.004]],faceta,false);F.sai();
   const j=s<0?3:6,l=s<0?9:11;
   F.osso(l).lofa([[-.167,.129],[.239,.168],[.524,.133],[.777,.109],[1.047,.086]],8,perfil(profundo,azul,lasca,profundo));
   F.osso(l+1).lofa([[-.109,.09],[.134,.097],[.237,.084],[.509,.061],[.847,.048],[1.026,.069]],7,perfil(azul,lasca,profundo,azul,fresta));
   F.osso(s<0?16:17).lofa([[0,.104,.115,0,.049],[.065,.127,.166,0,.044],[.146,.085,.102]],7,perfil(fresta,azul));
   for(let i=-1;i<=1;i++)F.cor(...neve).curva([[.06*i,.061,.104],[.089*i,.079,.202],[i*.115,.012,.296-i*i*.035]],[.053,.043,.005],5);
   F.osso(j).lofa([[-.16,.135],[.229,.144],[.464,.121],[.817,.081],[1.137,.071]],7,perfil(azul,lasca,azul,profundo));
   F.osso(j+1).lofa([[-.077,.072],[.211,.091],[.689,.063],[1.085,.069]],7,perfil(profundo,azul,lasca));
   F.osso(s<0?13:14);
   F.lofa([[-.132,.071,.08],[.071,.111,.111],[.221,.077,.068],[.367,.046,.057],[.611,.008,.003]],6,perfil(fresta,profundo,azul,neve));
   for(let i=0;i<3;i++){
     F.em(0,.023,0,.055-i*.108,0,s*(i*.269-.208));
     const h=[1.397,.923,.637][i];
     fita(F,[[0,0,.074],[h*.221,-s*.046,.131,.007],[h*.49,-s*.069,.147,.052],[h*.773,-s*.017,.089,.119],[h,s*.134,.002,.163]],i%2?faceta:[fresta,profundo,azul,gume,lasca,profundo],false);
     F.sai();
   }
 }
 F.osso(5);
 for(const s of [-1,1]){
   F.em(.091*s,0,0,0,0,.19*s);
   fita(F,[[-.097,0,.048],[.177,.092*s,.107],[.43,.119*s,.141],[.718,.013*s,.071],[.859,-s*.04,.009]],faceta,false);F.sai();
 }
 return F;
}
class Ventania extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const nome=e.g?.id,salto=nome==='mergulho',meia=nome==='meia',pena=nome==='penas';
   const arma=u*(1-g),bate=u*g,solta=bate*r,curso=bate-.372*solta;
   const alta=lim((e.alto||0)/3,0,1),tensao=alta*.41+arma*.53;
   const h=.724+.081*baixa+.029*w+.059*v*cos(a*2)-.158*arma-.093*curso-.188*cai;
   const giro=.119*lim(vira,-1,1)+.093*v*cos(a)+(meia?-.411*arma+.191*bate+.307*solta:0);
   junta(D,o,0,15,0,h,-.105,giro*.628,.125+.139*v);
   junta(D,o,1,15,0,h,.011+.086*curso,giro,.247+.092*inclina+.236*v+.371*curso+.129*cai-.223*dor,.141*gira);
   junta(D,o,2,1,0,.423,.443,-.49*giro,-.17-.147*v-.49*arma+(salto?.206:-.301)*curso+.051*w,.063*w);
   junta(D,o,5,0,0,.023,-.274,.139*w,-1.239+.136*sin(a)*v-.32*curso,.119*w);
   for(const s of [-1,1]){
     const j=s<0?3:6,l=s<0?9:11;
     const avance=.243*v*sin(a)*s-.144*u*s,subida=.151*v*Math.max(0,cos(a)*s)+alta*.19;
     const pe=[s*.223,.087+subida,avance],joelho=[s*.273,h*.568+subida*.39,.196+avance*.369];
     junta(D,o,s<0?16:17,15,pe[0],subida,avance,s*.207);
     entre(D,o,l,15,ponto(D,o,0,s*.172,-.065,0),joelho);entre(D,o,l+1,15,joelho,pe);
     const A=ponto(D,o,1,s*.243,.345,.117);
     const braco=!meia||s<0;
     const C=[s*(.564+.211*arma+(meia?.183*u:0)),h+.356+.321*tensao,.193-.2*arma];
     const M=[s*(.64+.283*arma+.197*curso+(meia?.111*u:0)),h+.136+.177*arma+.161*alta+.113*curso,.054-.231*arma+(braco?.659:-.084)*curso];
     entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
     const az=s*(PI-.264-.273*v-.844*arma)-(braco?s*(pena?2.315:2.71)*bate+s*(meia?.42:-.31)*solta:0);
     const ang=.996+.076*w-.246*alta-.061*arma+(braco?(salto?.984:.551)*curso:0);
     junta(D,o,s<0?13:14,15,...M,az,ang,.119*s*w*(1-u));
   }
 }
}
modelo('x22_o3',Ventania,1.046,1.714,.085,cacador);

// A Trama que o Devorador já tomou gira em volta do ar. Cada volta
// passa ora por cima, ora por baixo das outras. O centro é vazado.
const fundo=['12122d',.18],anil=['212350',.29],lago=['125175',.31],manto=['2384a6',.26],
 floco=['71e9ee',.13,.26],rubro=['9c1e3b',.12],brasa=['ee542b',.1,.31],
 ouroVelho=['bd641e',.32],fio=['ffb137',.09,.87],pavio=['ffed9e',.11,.89];
const costura=[8,9,10,11,12,16,17];
function novelo(){
 const F=new Forma(2212);
 function volta(j,r,a,k,pr,desvio,larg,c,n=42,m=6,zig=.025){
   const pontos=[],grossura=[];
   for(let i=0;i<=n;i++){
     const t=2*PI*i/n,angulo=t*k+pr;
     const M=r+a*cos(angulo)+zig*sin(t*5+desvio),Z=desvio+a*1.19*sin(angulo)+zig*cos(4*t+pr);
     pontos.push([M*sin(t),M*cos(t),Z]);
     grossura.push(larg*(1+.139*sin(3*t+pr)));
   }
   F.osso(j).curva(pontos,grossura,m,{t0:0,t1:0,cores:(i,l)=>c[l%c.length]});
 }
 // Dos fios profundos de tom anil à última linha de guarda que ficou presa.
 volta(1,.617,.046,3,.132,-.056,.187,[fundo,anil,fundo,fundo,anil,lago],32);
 volta(2,.522,.041,4,.873,.023,.086,[anil,lago,fundo,lago,anil,manto],36);
 volta(3,.721,.159,3,0,-.043,.159,[anil,anil,lago,anil,lago,manto]);
 volta(3,.721,.159,3,PI,-.043,.147,[fundo,lago,manto,lago,anil,fundo]);
 volta(4,.71,.237,-3,.372,.023,.094,[lago,fundo,anil,manto,lago,manto]);
 volta(4,.71,.232,-3,PI+.372,.023,.095,[fundo,anil,anil,lago,anil,lago]);
 volta(4,.71,.33,-3,PI+.372,.023,.026,[lago,floco,floco,floco,lago],48,5);
 volta(5,.709,.285,4,.326,.084,.074,[rubro,brasa,rubro,rubro,ouroVelho],57,5);
 volta(5,.709,.351,4,.326,.084,.022,[fio,ouroVelho,brasa,fio],57,4);
 volta(1,.749,.313,-2,.821,.065,.04,[manto,lago,floco,lago],37,4);
 // Fios partidos varridos pelo vento, nascendo em três laçadas.
 for(const s of [-1,1]){
   F.osso(s<0?6:7);
   F.cor(...lago).curva([[0,0,0],[.235*s,.043,-.064],[.442*s,.249,-.074],[.514*s,.52,.066],[.477*s,.709,.111],[.332*s,.822,.154],[.095*s,.866,.105],[-.077*s,.779,.045]],[.071,.081,.071,.059,.052,.041,.028,.009],6);
   F.cor(...floco).curva([[.031*s,0,0],[.254*s,.08,-.111],[.48*s,.302,-.074],[.56*s,.52,.063],[.498*s,.72,.118],[.345*s,.872,.154]],[.016,.021,.026,.022,.017,.004],5);
 }
 const braco=F.arco([[0,0,0],[.16,.142,-.023],[.27,.432,.031],[.19,.607,.163],[.11,.775,.148],[.19,.871,.037],[.381,1,-.015]],16);
 F.osso(14).cor(...rubro).curva(braco,t=>.086-.07*t*t,6);
 F.cor(...fio).curva(braco.map(([x,y,z],i)=>[x+.026,y,z+.077-.069*(i/16)**2]),t=>.023-.018*t**3,5);
 // O olho da agulha é vazado no eixo do osso 13, onde o último nó prende.
 F.osso(13);
 for(const s of [-1,1]){
   F.cor(...prata).curva([[0,-.229,0],[s*.084,-.171,0],[s*.118,-.053,0],[s*.098,.116,0],[s*.042,.23,0],[0,.272,0]],[.04,.042,.041,.037,.041,.048],6,{cores:(i,j)=>[ouro,prata,prata,ouro,ouroVelho,ferro][j]});
 }
 F.lofa([[.187,.066,.057],[.253,.097,.059],[.295,.089,.061],[.343,.076,.046],[.407,.089,.063],[.469,.071,.052],[.837,.053,.047],[1.203,.046,.038],[1.415,.017,.022],[1.551,.002,.004]],6,
 {cores:(i,j)=>i<5?[ouro,ouroVelho,fio,ouro,bronze][i]:i===8?pavio:[prata,ferro,prata,neve,gume,azul][j]});
 for(const s of [-1,1]){
   F.em(0,.306,s*.062,0,s<0?PI:0);placa(F,brasa,0,0,0,los(.047,.107),.018,.09);F.sai();
 }
 F.cor(...fio).curva([[0,0,0],[.012,.003,.103],[.12,.01,.144],[.182,.007,.102],[.203,.008,-.067],[.151,.014,-.122],[.087,.021,-.102],[.02,.007,0]],[.032,.028,.028,.027,.028,.024,.025,.029],6);
 F.em(0,-.233,.002).lofa([[-.153,.017],[-.054,.089],[.023,.046]],6,perfil(brasa,ouro)).sai();
 for(const j of costura){
   F.osso(j).lofa([[-.021,.037],[.366,.033],[1.021,.037]],6,{cores:(i,l)=>[fio,pavio,fio,ouroVelho,brasa,fio][l]});
 }
 return F;
}
function puxar(D,o,origem,olho,peso,volta=0){
 const [x,y,z]=origem,[u,v,w]=olho;
 let A=origem;
 for(let i=0;i<costura.length;i++){
   const f=(i+1)/costura.length,b=sin(PI*f),a=2*PI*f+volta;
   const C=[x+f*(u-x)+peso*b*cos(a),y+f*(v-y)+peso*b*sin(a),z+f*(w-z)+.264*b*peso];
   entre(D,o,costura[i],15,A,C);A=C;
 }
}
// A costura cede à tração. Só os pontos livres recebem força e só enquanto
// a fisga passa pela borda. A postura, as dimensões e os pontos de apoio
// vêm do próprio pano. A velocidade de Verlet acompanha o deslocamento.
function tensionar(P,h,yaw,peso){
 const {c,l,p,v,L,o}=P,ant=p.slice(),sn=sin(yaw),cs=cos(yaw),k=3*(c-1);
 const x=p[k],y=p[k+1],z=p[k+2],lado=.674,prof=.432;
 for(let j=1;j<l;j++)for(let i=0;i<c;i++){
   if(o.fitas&&i<2)continue;
   const a=3*(c*j+i),f=su(i/(c-1)),u=j/(l-1),m=peso*f*u;
   const X=x-cs*lado*j*L+sn*prof*j*L;
   const Z=z+sn*lado*j*L+cs*prof*j*L;
   p[a]+=m*(X-p[a]);p[a+1]+=m*(y-.565*j*L-p[a+1]);p[a+2]+=m*(Z-p[a+2]);
 }
 function liga(a,b,d,topo){
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
   const dist=Math.hypot(x,y,z)||1e-7,m=(topo?1:1.447)*(1-d/dist),r=topo?0:.5*m;
   p[a]+=x*r;p[a+1]+=y*r;p[a+2]+=z*r;
   p[b]-=x*(m-r);p[b+1]-=y*(m-r);p[b+2]-=z*(m-r);
   return Math.abs(dist-d);
 }
 // A borda livre corre de fora para dentro. Resolvendo uma fila
 // por vez, a próxima já nasce à distância de repouso da costura.
 const primeiro=o.fitas?2:0;
 for(let j=1;j<l;j++){
   const d=o.larg/(c-1)*(1+j/l*o.abre);
   for(let n=0;n<36;n++){
     let erro=0;
     for(let i=c-1;i>primeiro;i--){
       const b=(c*j+i)*3;erro=Math.max(erro,liga(b-3,b,d,false));
     }
     for(let i=primeiro;i<c;i++){
       const b=(c*j+i)*3;
       erro=Math.max(erro,liga(b-3*c,b,L,true));p[b+1]=Math.max(p[b+1],h.y+.03);
     }
     if(erro<.00025)break;
   }
 }
 for(let i=3*c;i<p.length;i++)v[i]+=p[i]-ant[i];
 P.g.computeVertexNormals();
}
class Devorador extends Anima{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const nome=e.g?.id,fisga=nome==='fisga',giraFio=nome==='cirandar',golpe=nome==='chicote',corta=nome==='colhe';
   const arma=u*(1-g),bate=u*g,solta=bate*r,curso=bate-.539*solta;
   const ciclo=t*.723+.261*w,arco=e.est==='sopra'?e.t*8.5:giraFio&&e.est==='recupera'?17+1.241*su(e.t/.491):0;
   const h=1.322+.079*w+.061*baixa+.164*arma-.111*curso-.559*cai,altura=1-.583*cai-.141*curso;
   junta(D,o,0,15,0,h+.053*v,.082*curso,.061*lim(vira,-1,1),-.156+.08*inclina-.212*dor,.091*gira+.141*arma,1+.116*arma,altura,1);
   const fase=e.fase||1;
   junta(D,o,1,0,0,0,0,0,0,ciclo);
   junta(D,o,2,0,0,0,.041,.042*w,0,-1.57*ciclo);
   junta(D,o,3,0,.013,.018,-.039,.17*w,.12*sin(t*2.3),-.836*ciclo-.41*arma+.347*curso);
   junta(D,o,4,0,0,-.013,.031,-.104*w,.084*sin(t*3.2),.619*ciclo+.688*arma-.625*curso);
   junta(D,o,5,0,0,0,0,0,0,1.272*ciclo+.11*arma+arco*.274);
   for(const s of [-1,1]){
     const ang=1.228+.792*sin(ciclo+.73*s)+.41*s*arma;
     junta(D,o,s<0?6:7,0,s*.677*sin(ang),.676*cos(ang),-.067,s*.25*w,.21*sin(t+s),s*(1.208-ang));
   }
   junta(D,o,14,0,.738,-.221,.076,.41+.277*w,.331*v+.613*arma,-1.644+.34*w+.79*arma-.211*bate);
   const M=this.no=ponto(D,o,0,-.631,.014,.251);
   const A=[-1.166+.112*w-.218*arma,h-.324+.092*sin(2.91*t),.626];
   let az=-.534+.227*w,ang=.33+.101*w,torce=.14;
   if(giraFio){
     const R=1.372+1.37*arma+1.777*bate;
     const z=arco-.503;
     A[0]+=(R*sin(z)-A[0])*u;A[1]+=(1.192+.291*sin(t*4.05)-A[1])*u;A[2]+=(R*cos(z)-A[2])*u;
     ang+=(H-ang)*u;az+=(Math.atan2(sin(z-az),cos(z-az)))*u;torce+=1.21*u;
   }else if(fisga||golpe||corta){
     A[0]-=.26*arma;A[1]+=(golpe?1.189:.187)*arma;
     A[2]+=(golpe?.26:.338)*arma;
     const L=golpe?8.016:fisga?11.949:2.156;
     const avanco=fisga?bate*(1-su((q-.082)/.231)):golpe?bate*(1-su((q-.089)/.398)):curso;
     if(fisga)this.inicio=A.slice();
     A[0]+=(corta?.63:-A[0])*avanco+(corta?1.112*solta:0);
     A[1]+=(golpe?-.175:.153)*avanco;
     A[2]+=(L-.626)*avanco;
     az+=((corta?-.92:.332)-az)*arma-az*avanco+(corta?1.123*solta:0);
     ang+=((golpe?-.625:H-.037)-ang)*arma+(H-ang)*avanco;torce+=1.141*avanco;
   }
   if(cai){A[1]+=.144*cai;ang+=.98*cai}
   junta(D,o,13,15,...A,az,ang,torce);
   puxar(D,o,M,A,.301+.069*w+.244*arma+.061*(fase-1),t*3.392);
 }
 // O puxão pertence à batalha. A arte lê a posição já simulada do pano.
 // A ponta percorre um canto da bainha enquanto o Campeão perde terreno.
 prende(p,h,e,arma){
   const D=p.el.dados,o=this.off,l=o+180,P=p.pano;
   let X=h.x-.532*cos(e.yaw),Y=h.y+.86,Z=h.z+.532*sin(e.yaw);
   if(P?.m.visible&&!P.ini){
     const peso=arma?su((e.t-e.g.carga+.149)/.149):e.est==='bate'?1:1-su(e.t/e.g.rec);
     if(peso>0)tensionar(P,h,e.yaw,peso);
     const canto=(P.c*P.l-1)*3;
     X=P.p[canto];Y=P.p[canto+1];Z=P.p[canto+2];
   }
   const x=X-D[l+3],y=Y-D[l+7],z=Z-D[l+11],s=D[l+5];
   const T=[(x*D[l]+z*D[l+8])/(s*s),y/s,(x*D[l+2]+z*D[l+10])/(s*s)];
   const A=[T[0]-1.487,T[1]+.381,T[2]-.213];
   if(arma){
     const f=su((e.t-e.g.carga+.149)/.149);
     for(let i=0;i<3;i++){
       const arco=i===0?.827*sin(PI*f):0;
       A[i]=this.inicio[i]+f*(A[i]-this.inicio[i])-arco;
       T[i]=this.inicio[i]+[.493,.057,1.469][i]+f*(T[i]-this.inicio[i]-[.493,.057,1.469][i])-arco;
     }
   }
   const U=[A[0]+(T[0]-A[0])/1.551,A[1]+(T[1]-A[1])/1.551,A[2]+(T[2]-A[2])/1.551];
   entre(D,o,13,15,A,U);
   puxar(D,o,this.no,A,.133,p.t*5);
 }
}
modelo('x22_chefe',Devorador,1,2.891,.157,novelo);
const anterior=B.TOM.x22.oficial;
B.TOM.x22.oficial=function(p,b,e,q,dt){
 if(e.tipo!=='x22_chefe')return anterior.call(this,p,b,e,q,dt);
 if(q.o<0||e.g?.id!=='fisga')return;
 const h=b.her,arma=!h.inv&&!h.gua&&e.est==='carrega'&&e.t>e.g.carga-.149&&e.aviso&&b.dentroAviso(e.aviso,h.x,h.z,h.r);
 if(arma||p.puxo?.e===e&&(e.est==='bate'||e.est==='recupera'))q.b.prende(p,h,e,arma);
};
})(window.BT);
