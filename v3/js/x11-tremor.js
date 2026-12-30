// X11 · Dharramir, Os seis canhões. Modelos e expressão de pose locais, +Z à frente.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {CP,CT,CR,HP,HT,HR,QT,QP,QY,QZ,QR,FR,FL,LW,GR,DR,ER,GL,DL,EL,p3}=POSE;
const pi=Math.PI,h=pi/2,sen=Math.sin,cos=Math.cos,curva=x=>suave(lim(x,0,1));
const perfil=(...cores)=>({e:2.65,cores:j=>cores[j]});
const breu=['221a31'],fundo=['4a2940'],ocre=['a85530'],taipa=['ce6738'],areia=['efb967'],
  pele=['ffe7b3'],sal=['fff4d5'],ardosia=['394163'],indigo=['272143'],turquesa=['258f99'],
  ceu=['63e8de',.11,.34],gema=['ff7e24',.04,1.27],lume=['fff29a',0,1.47],ouro=['ffb441',.31];
const los=(w,r)=>[[0,r],[w,0],[0,-r],[-w,0]];
function placa(f,t,x,y,z,p,e=.012,b=.1){f.em(x,y,z).cor(...t).chapa(p,e,b).sai()}
const molde={q:.12,o:.254,b:.373,a:.361,c:.425,n:.39,p:.088,w:.115,k:.482};
// A semente, o desenho e as juntas vêm sempre do primeiro posto da família.
// Cada variante só remapeia o RGB, conservando a sombra de cada face.
function pigmento(f,cores){
  const trocas=Object.entries(cores).map(([a,b])=>[B.rgb(a),B.rgb(b)]);
  const c=f.c;
  for(let i=0;i<c.length;i+=9)for(const [a,b] of trocas){
    const k=c[i]/a[0];
    if(k<.65||k>1.12||Math.abs(a[1]*k-c[i+1])>1e-10||Math.abs(a[2]*k-c[i+2])>1e-10)continue;
    for(let j=i;j<i+9;j+=3){c[j]=b[0]*k;c[j+1]=b[1]*k;c[j+2]=b[2]*k}
    break;
  }
  return f;
}
function familia(rig,faz,lista){
  const base='x11_'+lista[0][0];
  for(const [nome,esc,cab,sobe,p] of lista){
    const t=TIPOS['x11_'+nome];
    Object.assign(t,{tema:'deserto',rig,m:{...molde,esc,cab,sobe},asas:0,cauda:0,
      faz:p?()=>pigmento(TIPOS[base].faz(),p):faz});
    if(p)t.base=base;
  }
}
const matriz=new Float64Array(9);
function junta(D,o,id,base,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){
  const R=matriz;POSE.rot(R,ry,rx,rz);
  for(let l=0;l<12;l+=4){
    const a=o+id*12+l,b=o+base*12+l,A=D[b],C=D[b+1],E=D[b+2];
    D[a]=sx*(A*R[0]+C*R[3]+E*R[6]);
    D[a+1]=sy*(A*R[1]+C*R[4]+E*R[7]);
    D[a+2]=sz*(A*R[2]+C*R[5]+E*R[8]);
    D[a+3]=A*x+C*y+E*z+D[b+3];
  }
}
class Galeria extends B.Boneco{
  constructor(id,k,cor){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,cor||k);
    this.T=TIPOS[k];this.tipo=k;this.m={...this.T.m,par:this.G.par};
    this.alt=this.m.c+this.m.n+this.m.p;
    this.C=[0,this.alt+this.m.w+this.m.k*.5-.02,.04];
    this.copia=new Float32Array(this.P.length);
    this.roda=0;
  }
  atualiza(dt,e,t){
    super.atualiza(dt,e,t);
    if(this.tipo!=='x11_o1'&&this.tipo!=='x11_o2')return;
    const dx=e.x==null?e.vx*dt:e.x-(this.xAnterior??e.x);
    const dz=e.z==null?e.vz*dt:e.z-(this.zAnterior??e.z);
    this.xAnterior=e.x;this.zAnterior=e.z;
    // Inclui o avanço que desloca a posição sem escrever a velocidade.
    // Um salto de localização ou o mergulho subterrâneo não empurra a roda.
    if(e.alto<-.02||Math.hypot(dx,dz)>Math.max(1,dt*40))return;
    const dist=(dx*sen(e.yaw)+dz*cos(e.yaw))/(this.m.esc*(e.esc||1));
    if(!dist)return;
    if(this.tipo==='x11_o1'){
      const n=Math.max(1,Math.ceil(Math.abs(dist)/.04));
      for(let i=0;i<n;i++)this.roda+=dist/n/raioDeApoio(this.roda+dist/n*.546);
    }else this.roda+=dist/.344;

  }
  raiz(D,o,x,y,z,yaw,k){
    this.off=o;
    const v=k*this.m.esc,c=cos(yaw)*v,s=sen(yaw)*v,i=o+180;
    D[i]=c;D[i+1]=0;D[i+2]=s;D[i+3]=x;
    D[i+4]=0;D[i+5]=v;D[i+6]=0;D[i+7]=y;
    D[i+8]=-s;D[i+9]=0;D[i+10]=c;D[i+11]=z;
  }
}
// Mesmo relógio de Boneco. A batida direta fecha a mandíbula ou o pulso
// no quadro de transição para recupera. Os oficiais têm a etapa bate.
function gesto(e){
  const car=e.est==='carrega',bate=e.est==='bate',rec=e.est==='recupera';
  const dur=e.g?.carga||e.dur||e.q?.carga;
  const q=car?Math.min(-.011,e.t-dur):bate?e.t:rec?e.t+(e.of?.16:0):-.3;
  const u=car?curva(e.t/(dur*.62)):bate?1:rec?1-curva(e.t/(e.of?e.g.rec*.89:e.q?.firme?.57:.36)):0;
  const g=lim(1+q/.158,0,1)**(q<0?3.1:1),r=curva((q-.014)/.137);
  const v=lim(Math.hypot(e.vx,e.vz)/5,0,1);
  const quebra=e.est==='cai'||e.est==='quebrado'||e.est==='caido'?curva(e.t/.287):0;
  const recuo=e.est==='tonto'?1-curva(e.t/(e.tt||.4)):0;
  return {u,g,q,r,v,quebra,recuo};
}
// A pá sobressai do lábio. Os dois caninos de cima fecham dentro das quinas.
function mandibula(f){
  f.osso(2).lofa([[-.142,.236,.237,0,.03],[-.055,.352,.32,0,.064],[.047,.358,.359,0,.065],[.189,.292,.311],[.283,.173,.216,0,-.062],[.31,.085,.102,0,-.1]],10,perfil(breu,ocre,taipa,areia,pele));
  f.em(0,.066,.354,-.12).cor(...fundo).lofa([[-.046,.18,.067],[-.012,.209,.08],[.04,.158,.068]],8,{e:3.6}).sai();
  f.dois(s=>{
    f.em(s*.193,.095,.308,0,s*.59,s*.29);
    placa(f,breu,0,0,.026,los(.159,.092),.043);
    placa(f,gema,0,0,.053,los(.121,.059),.018);
    placa(f,lume,-s*.019,.001,.064,los(.032,.051),.009);
    f.sai();
    f.cor(...sal).curva([[s*.21,.029,.324],[s*.238,-.027,.38],[s*.259,-.146,.406]],[.052,.03,.002],5);
    f.cor(...ocre).curva([[s*.285,.026,-.044],[s*.386,.109,-.123],[s*.402,.21,-.282]],[.085,.073,.004],5);
    f.cor(...areia).curva([[s*.288,.071,-.012],[s*.39,.139,-.111],[s*.404,.21,-.283]],[.048,.038,.001],5);
  });
  for(let i=-1;i<=1;i++){
    const w=i?.067:.103;
    f.em(i*.145,.238-Math.abs(i)*.042,.077,.21,0,-i*.46).lofa([[-.038,w,.134],[.062,w*.76,.098],[i?.132:.179,.007,.028,0,-.083]],5,perfil(ocre,taipa)).sai();
  }
  // Corte transversal em U. O fundo é um volume único com o bordo e o queixo.
  const sec=[[-.083,.157,.52,.03],[.152,.278,.83,.011],[.315,.326,1,-.008],[.471,.333,.99,-.011],[.569,.293,.67,.012]];
  const cavidade=sec.map(([z,w,r,y])=>[[-1,.068],[-.975,-.022],[-.732,-.109],[-.383,-.16],[.073,-.189],[.498,-.153],[.81,-.086],[.965,-.028],[1,.077],[.821,.095],[.644,.018],[.436,-.037],[.088,-.054],[-.407,-.032],[-.672,.006],[-.816,.102]].map(([a,b])=>[a*w,y+b*r,z]));
  f.osso(13).pele(cavidade,{t0:0,t1:0,cores:(j,i)=>{
    if(i===8||i===15)return j===3?areia:taipa;
    if(i>8)return i===9||i===14?ocre:breu;
    return i===0||i===7||j===3?taipa:j===0||i===3||i===4?fundo:ocre;
  }});
  for(const j of [0,4]){
    const anel=cavidade[j];
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(anel.map(([x,y])=>new THREE.Vector2(x,y)),[])){
      f.cor(...(Math.max(a,b,c)<9?ocre:taipa)).tri(anel[a],anel[j?b:c],anel[j?c:b]);
    }
  }
  // Três ranhuras de desgaste nas presas, com pontas de comprimentos diferentes.
  for(const s of [-1,0,1]){
    const l=s<0?.687:s?.651:.727,w=s?.081:.107;
    f.em(.209*s,s?.003:-.061,0,h,0,0);
    f.lofa([[.453,.7*w,.039],[.541,w,.073],[.597,w*.79,.061,0,-.013],[l-.023,w*.48,.044,0,-.063],[l,w*.22,.029,0,-.103]],6,perfil(ocre,areia,pele,sal)).sai();
  }
}
const raios=[.319,.31,.3,.287,.264,.226,.177,.129];
function verme(){
  const f=new Forma(1101);mandibula(f);
  for(let i=0;i<8;i++){
    const r=raios[i];
    f.osso(i+3).lofa([[-.651,.72*r],[-.41,.96*r],[-.22,r],[.23,.986*r],[.33,.911*r],[.59,.754*r]],8,{...perfil(ocre,areia,pele,taipa,fundo),meio:0});
    if(i<6)f.dois(s=>{
      f.em(s*r*.94,-.055,0,0,s*h,.02);
      placa(f,ocre,0,0,0,los(r*.358,.231),.028);
      placa(f,areia,0,0,.018,los(r*.217,.142),.015);
      f.sai();
    });
  }
  return f;
}
class Verme extends Galeria{
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.raiz(D,o,x,y,z,yaw,k);
    const {u,g,r,v,quebra,recuo}=gesto(e),p=this.P;
    const pesado=this.tipo==='x11_t5',leve=this.tipo==='x11_t0';
    const a=this.fase+this.sem*5,w=sen(t*3.3+a);
    const dx=(.066*w+.067*p[CT])*(1-u)+(-.28*(1-g)+.198*r)*u;
    const dy=(1.13+.051*w-.151*v+.14*p[QY])*(1-u)+u*(1.286+(pesado?.153:.012)-.569*g-.066*r)-.61*quebra;
    const dz=(.164+.07*w+.12*v+.101*p[CP])*(1-u)+u*(-.216+(pesado?1.137:leve?1.064:.978)*g+.031*r)-.215*recuo;
    const tourne=u*(-.542*(1-g)+r*(pesado?.14:leve?.38:.61));
    const inclina=.033*w+.049*p[CP]-.19*recuo+u*(-.173+.266*g+.214*r);
    junta(D,o,2,15,dx,dy,dz,tourne,inclina,p[CR]*.38);
    junta(D,o,13,2,0,-.159,-.011,0,.092+.445*u*(1-g)+.132*recuo+.024*w*(1-u));
    let X=dx,Y=dy,Z=dz;
    for(let i=0;i<8;i++){
      const f=(i+1)/8,b=1-f;
      const L=.42+f*.71,curva=sen(pi*f);
      const nx=dx*b+(.253+.103*v)*sen(a-3.7*f)*f+.076*sen(t*2.5-4*f)*f;
      const ny=.166+(dy-.166)*b**2.08+.06*curva*v;
      const nz=dz*b-L*f-.263*curva+.149*g*u*f;
      const A=X-nx,M=Y-ny,C=Z-nz;
      const l=Math.hypot(A,M,C),s=Math.hypot(A,C),rot=Math.atan2(A,C),pitch=Math.atan2(s,M);
      const j=raios[i]*s/l;
      const sola=Math.max(.651*M+.72*j,.41*M+.96*j,.22*M+j,-.23*M+.986*j,-.33*M+.911*j,-.59*M+.754*j);
      const alto=Math.max(i===5||i===6?-1:0,sola-(Y+ny)*.5);
      junta(D,o,i+3,15,(X+nx)*.5,(Y+ny)*.5+alto,(Z+nz)*.5,rot,pitch,0,1,l,1);
      X=nx;Y=ny;Z=nz;
    }
  }
}
familia(Verme,verme,[['t0',.78,1.21,.059],['t2',1.02,1.53,.081,{'ce6738':'238c88','a85530':'225965','efb967':'92d7b9','ffe7b3':'ffefcc','ff7e24':'ffbb42'}],['t5',1.57,1.72,.146,{'ce6738':'bf275a','a85530':'582956','efb967':'ee956f','ffe7b3':'ffdab1','ff7e24':'ff3967'}]]);
// As cavidades das duas abas são cascas inteiras. O aro cresce do mesmo
// contorno que volta pelo fundo, sem superfícies pintadas sobrepostas.
function concha(f,s){
  const borda=[[.014,-.061],[.173,-.037],[.276,.042],[.404,.283],[.493,.539],[.359,.498],[.163,.391],[.034,.235],[-.032,.072]];
  const camadas=[[.28,-.136],[.78,-.087],[1,-.013],[.94,.052],[.755,.076],[.591,.028],[.324,-.038]];
  const anel=camadas.map(([k,z])=>borda.map(([x,y])=>[s*(.18+k*(x-.18)),.204+k*(y-.204),z-.13*x-.102*y]));
  if(s<0)for(const a of anel)a.reverse();
  f.osso(s<0?16:17).pele(anel,perfil(ocre,areia,pele,sal,taipa,fundo));
  const linha=[[.055,.019,.032],[.139,.06,.046],[.229,.151,-.003],[.297,.264,-.009],[.385,.416,-.048]];
  f.cor(...areia).curva(linha.map(([x,y,z])=>[s*x,y,z]),[.031,.03,.023,.016,.003],5);
  f.cor(...turquesa).curva([[s*.027,.027,0],[s*.103,.023,.031],[s*.157,.084,.024]],[.049,.039,.004],6);
  f.em(s*.037,.037,-.018).cor(...pele).bola(.108,.11,.102,7,4,{liso:0}).sai();
}
function escutador(){
  const f=new Forma(1111);
  f.osso(0).lofa([[-.172,.167,.129],[-.079,.188,.134],[.047,.156,.125],[.131,.145,.098]],8,perfil(ardosia,indigo,ocre));
  f.lofa([[.0,.174,.143],[.031,.181,.147],[.095,.168,.132]],8,perfil(areia,turquesa));
  f.em(.016,-.017,.129,.194);
  placa(f,turquesa,0,-.041,0,[[-.118,.107],[.114,.107],[.066,-.145],[-.02,-.242],[-.089,-.14]],.027);
  placa(f,areia,0,-.042,.016,los(.054,.121));
  placa(f,ocre,0,-.042,.025,los(.029,.069));f.sai();
  f.osso(1).lofa([[-.052,.133,.107],[.058,.131,.111],[.145,.14,.106],[.317,.211,.139,0,.013],[.401,.214,.131],[.474,.106,.093],[.544,.078,.08]],8,perfil(ocre,fundo,pele,pele,pele,areia));
  f.lofa([[.25,.202,.154],[.292,.232,.173],[.352,.246,.182],[.415,.234,.164],[.473,.128,.121]],9,perfil(ocre,indigo,turquesa,ardosia));
  placa(f,ouro,0,.313,.172,los(.061,.097),.028);
  placa(f,ceu,0,.313,.188,los(.026,.06),.01);
  for(const s of [-1,1]){
    const i=s<0?7:10,j=s<0?3:5;
    f.osso(i).lofa([[-.464,.058],[-.395,.069],[-.201,.071,.082],[-.157,.099,.102],[-.056,.105],[.034,.076]],7,perfil(areia,pele,ocre,ardosia,ardosia));
    f.osso(i+1).lofa([[-.407,.048],[-.282,.047],[-.158,.059],[-.09,.081],[-.037,.079],[.049,.064]],7,perfil(ocre,pele,pele,turquesa,areia));
    f.osso(i+2).lofa([[-.088,.081,.157,0,.052],[-.057,.094,.168,0,.052],[-.011,.096,.158,0,.051],[.045,.062,.068]],8,{...perfil(fundo,pele,areia),e:3.58,meio:0});
    for(let b=-1;b<=1;b++)f.em(.049*b,-.041,.176-.012*Math.abs(b),.27,0,0).cor(...sal).lofa([[-.026,.022,.039],[.017,.026,.031]],5).sai();
    f.osso(j).lofa([[-.405,.056],[-.316,.052],[-.124,.059],[-.069,.084],[.002,.083],[.073,.052]],7,perfil(areia,pele,pele,ocre,pele));
    f.osso(j+1).em(0,0,0,0,.017).lofa([[-.373,.061],[-.327,.087],[-.283,.083],[-.239,.101],[-.084,.112],[-.047,.108],[-.021,.084],[.036,.054]],8,perfil(ocre,areia,fundo,taipa,areia,ocre,pele)).sai();
    f.em(0,-.159,.103,0,0,s*.17);placa(f,ocre,0,0,0,los(.063,.091),.021);
    placa(f,areia,0,0,.014,los(.032,.061));f.sai();
    f.em(0,-.417,0).lofa([[-.069,.048],[-.023,.075],[.047,.072],[.066,.044]],7,perfil(areia,pele,pele)).sai();
    f.cor(...areia).curva([[-s*.045,-.364,.02],[-s*.063,-.403,.034],[-s*.048,-.436,.045]],[.029,.031,.017],6);
    concha(f,s);
  }
  f.osso(2).lofa([[.006,.07,.083,0,.055],[.071,.124,.122,0,.044],[.172,.163,.153,0,.018],[.294,.172,.164,0,-.003],[.369,.119,.121,0,-.012],[.408,.051,.052,0,-.031]],9,perfil(areia,pele,pele,pele,sal));
  // Friso contínuo de barro fechado sobre as órbitas.
  f.lofa([[.131,.161,.174,0,.019],[.165,.188,.197,0,.017],[.223,.191,.19,0,.016],[.263,.181,.179,0,.013],[.281,.179,.174,0,.008]],10,perfil(fundo,ocre,taipa,areia));
  placa(f,fundo,0,.079,.165,[[-.059,.011],[.058,.009],[.034,-.011],[-.03,-.013]],.012);
  placa(f,areia,0,.195,.206,los(.036,.069),.015);
  for(const s of [-1,1])for(const i of [0,1]){
    f.em(s*(.073+i*.047),.206,.199-.026*i,0,s*(.37+.29*i),s*.25);
    placa(f,areia,0,0,-.006,los(.013,.038),.014);
    f.sai();
  }
  // Haste bifurcada de percussão, e concha-réplica de taipa na outra mão.
  f.osso(13).lofa([[-.167,.041],[-.125,.05],[-.089,.033],[.105,.032],[.146,.043],[.173,.032],[.817,.037],[.895,.049],[.956,.053]],7,perfil(areia,ocre,fundo,areia,ocre,taipa,areia,turquesa));
  for(const s of [-1,1]){
    f.cor(...ardosia).curva([[0,.935,0],[s*.083,1.001,0],[s*.094,1.123,0],[s*.087,1.356,0]],[.047,.059,.048,.028],6);
    f.cor(...ceu).curva([[s*.131,1.016,0],[s*.134,1.129,0],[s*.113,1.331,0],[s*.067,1.528,0]],[.012,.034,.032,.002],5);
    f.em(s*.092,1.101,0).cor(...areia).lofa([[-.022,.059],[.023,.064]],7).sai();
  }
  f.cor(...ouro).lofa([[.861,.067],[.962,.073],[1.088,.012]],6);
  f.osso(14).cor(...fundo).lofa([[-.099,.036],[.147,.043]],6);
  f.lofa([[.074,.083,.121],[.097,.211,.253],[.113,.252,.311],[.142,.247,.296],[.157,.159,.208],[.171,.116,.128],[.195,.041,.045]],8,perfil(ocre,areia,turquesa,ardosia,areia,ceu));
  return f;
}
function mistura(P,i,x,y,z,k){
  P[i]+=(x-P[i])*k;P[i+1]+=(y-P[i+1])*k;P[i+2]+=(z-P[i+2])*k;
}
class Escutador extends Galeria{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,quebra,recuo}=gesto(e),ant=this.P,P=this.copia;
    P.set(ant);this.P=P;
    const of=this.tipo==='x11_o3',tiro=this.tipo==='x11_t3',muro=this.tipo==='x11_t4';
    const s=sen(this.fase)*v,a=sen(t*2.81+this.sem*6);
    P[LW]=0;P[QY]=Math.max(-.203,P[QY]-.066-.031*v);
    P[CP]=.106+.158*v-.31*recuo+.27*quebra+.155*g*u;
    P[QT]*=.44;P[CT]=.091*s-.07-.15*muro+.33*recuo;
    P[HP]=-.45*P[CP]+.074*a+.18*recuo;P[HT]+=.183*a;P[HR]+=.052*cos(3.08*t);
    const apoio=Math.max(0,Math.min(P[FR+1],P[FL+1])-this.m.p);
    for(const i of [FR,FL]){
      const A=P[i+3],senA=sen(A);
      P[i+1]+=.088*(cos(A)-1)+senA*(senA>0?.209:-.105)-apoio;
    }
    p3(P,GR,[-.526,.983+.059*s,.331+.116*s]);
    p3(P,DR,[-.56,.701-.31*v,.883]);p3(P,ER,[.81,.131,.51]);
    p3(P,GL,[muro?.237:.414,muro?1.136:.994+.074*a,muro?.539:.398-.074*s]);
    p3(P,DL,[muro?.063:.56,.059,1]);p3(P,EL,[.81,.11,-.35]);
    if(tiro){
      P[CT]-=.34*u;
      mistura(P,GR,-.48,1.023+.18*g,.226,u);
      mistura(P,DR,-.477,.684,.48,u);
      mistura(P,GL,0,1.35,.505-.133*r,u);
      mistura(P,DL,0,0,1,u);
    }else if(of){
      const marreta=e.g?.id==='marreta',varre=e.g?.id==='varrida',z=varre?1.369-1.37*g-.89*r:.359-.427*g;
      const ang=varre?.148-.297*g:1.291-(marreta?1.291+Math.asin(.95456/1.528):1.69)*g+(marreta?.059:-.013)*r;
      P[CT]+=u*(-.37+.69*g);P[CP]+=.192*g*u;
      mistura(P,GR,-.569+.399*g,.956+.692*(1-g),.458+.28*g,u);
      mistura(P,DR,-sen(z)*cos(ang),sen(ang),cos(z)*cos(ang),u);
      if(marreta)mistura(P,ER,cos(z),0,sen(z),u);
      mistura(P,GL,.538,1.652-.811*g,.406+.116*g,u);
      mistura(P,DL,.512,.357-.553*g,.721,u);
    }else{
      P[CT]+=u*(-.509+.99*g);P[QZ]+=(.049*g-.073*(1-g))*u;
      const a=muro?.577-.875*g:1.023-.897*g;
      const l=muro?1.417-1.163*g:1.386-1.348*g;
      mistura(P,GR,-.576+.47*g,1.158+.196*(1-g)-.137*r,.364+(muro?.438:.506)*g-.144*r,u);
      mistura(P,DR,-sen(l)*cos(a),sen(a),cos(l)*cos(a),u);
      mistura(P,GL,.551-.023*g,1.023,.525-.366*g,u);
      mistura(P,DL,.739,.08,.488,u);
    }
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    this.P=ant;
    for(const s of [-1,1]){
      const abre=.147+sen(t*4.73+s)*.101+.244*v+.37*recuo;
      junta(D,o,s<0?16:17,2,s*.115,.162,-.007,s*(abre-.148*u),-.112-.268*v-.157*quebra,s*(.095*u-.102*recuo));
    }
  }
}
familia(Escutador,escutador,[
  ['t1',1,1.529,.273],
  ['t3',1,1.529,.273,{'ce6738':'368286','a85530':'315463','efb967':'a4e5cd','258f99':'cb4149','63e8de':'ffae41'}],
  ['t4',1.046,1.549,.294,{'ce6738':'814957','a85530':'593754','efb967':'ee8c52','258f99':'5355b5','63e8de':'c595ff'}],
  ['o3',1.473,1.581,.399,{'ce6738':'c76535','a85530':'ad5632','efb967':'ffe3a8','ffe7b3':'ffefd1','258f99':'c13543','63e8de':'ffd653','394163':'553049'}]
]);
// O Verme da Roda mantém a pá, mas a carapaça fecha uma volta inteira.
// As doze aduelas têm eixos próprios. Ao se encolher, o vão interno estreita.
const gomos=[0,1,3,4,5,6,7,8,9,10,11,12],pisoRoda=new Map();
function roda(){
  const f=new Forma(1121);mandibula(f);
  for(let i=0;i<12;i++){
    const osso=gomos[i],pedra=i%3?ardosia:turquesa;
    f.osso(osso).lofa([[.345,.139,.093],[.391,.178,.108],[.484,.227,.128],[.694,.304,.192],[.748,.294,.199],[.809,.261,.215],[.862,.202,.176]],8,
      {...perfil(areia,fundo,pedra,ocre,areia,pele),e:3.48,meio:0});
    f.dois(s=>{
      f.em(s*.269,.627,.004,0,s*h,s*-.29);
      placa(f,fundo,0,0,0,los(.093,.112),.026);
      placa(f,ceu,0,0,.016,los(.044,.068),.019);
      f.sai();
    });
    f.cor(...ocre).lofa([[.82,.134,.138],[.887,.107,.097,0,-.015],[.931,.016,.026,0,-.091]],5,{meio:0});
  }
  if(!pisoRoda.size){
    for(let i=0;i<f.p.length;i+=3)if(f.a[i*4/3]===0){
      const y=f.p[i+1],z=f.p[i+2],ext=pisoRoda.get(y)||[z,z];
      pisoRoda.set(y,[Math.min(z,ext[0]),Math.max(z,ext[1])]);
    }
  }
  f.osso(14).em(0,0,0,h).lofa([[-.682,.143,.161],[.025,.265,.269],[.191,.211,.237]],8,perfil(fundo,areia)).sai();
  return pigmento(f,{'ce6738':'a0472c','ff7e24':'67efcb','fff29a':'aafff0'});
}
function raioDeApoio(giro){
  // Três vizinhas bastam para o mínimo de uma volta de doze segmentos.
  let apoio=.844;
  const centro=Math.round((pi-giro)/(pi/6));
  for(let i=centro-1;i<=centro+1;i++){
    const a=giro+i*pi/6,c=cos(a),s=sen(a);
    for(const [y,ext] of pisoRoda)apoio=Math.max(apoio,-c*y+s*ext[s>0?1:0]);
  }
  return apoio;
}
class Roda extends Galeria{
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.raiz(D,o,x,y,z,yaw,k);
    const {u,g,r,v,quebra,recuo}=gesto(e),giro=this.roda;
    const rugido=e.g?.id==='rugido',mergulho=e.g?.id==='bueiro',lado=e.g?.id==='cetro';
    let apoio=0;
    for(let i=0;i<12;i++){
      const a=i*pi/6+giro,c=cos(a),s=sen(a);
      const r=1+.068*sen(t*5-i*1.16)*Math.max(0,c+.11)+.17*u*(1-g)*Math.max(0,c)-.53*quebra;
      // Para cada seção basta projetar o extremo da aduela virado ao chão.
      for(const [y,ext] of pisoRoda)apoio=Math.max(apoio,-c*r*y+s*ext[s>0?1:0]);
      junta(D,o,gomos[i],15,0,0,-.461,0,a,0,1,r,1);
    }
    for(const i of gomos)D[o+i*12+7]+=k*this.m.esc*apoio;
    const dx=.076*sen(this.fase)*v+.087*this.P[CT]+(lado?.213*u*(g+r-1):0);
    const dy=apoio+.158+.055*quebra+.067*sen(t*3.81)+u*((rugido?.225:.38)*(1-g)+(mergulho?.356:-.101)*g)+.116*recuo;
    const dz=.692+u*(.119*g-.031*(1-g))-.037*recuo;
    junta(D,o,14,15,dx*.55,dy-.045,dz-.093,0,-.165-.635*u*(1-g));
    junta(D,o,2,15,dx,dy,dz,lado?u*(-.67+.622*g+.506*r):.08*sen(t*2.6),.041*this.P[CP]+u*(-.283+.362*g-.492*mergulho*g),.04*sen(t*4),1.32,1.32,1.32);
    junta(D,o,13,2,0,-.16,-.011,0,.111+.447*u*(rugido?.75:1-g)+.121*recuo);
  }
}
familia(Roda,roda,[['o1',1.055,2.304,.032]]);
// Aríete Vivo. A terra mal contida fica à vista nas juntas da taipa.
// Dois rolos de moinho levam as fiadas. O êmbolo avança da parte de baixo.
function silhar(f,x,y,z,w,a,d,c,rx=0,ry=0,rz=0){
  f.em(x,y,z,rx,ry,rz).lofa([[-a*.5,w*.412,d*.421],[-a*.311,w*.503,d*.51],[a*.32,w*.486,d*.498],[a*.5,w*.417,d*.403]],8,{...perfil(ocre,c,areia),e:6.48}).sai();
}
function ariete(){
  const f=new Forma(1122);
  for(const id of [7,8]){
    f.osso(id).lofa([[-.84,.306],[-.76,.432],[-.625,.467],[-.564,.481],[-.517,.461],[.51,.461],[.568,.481],[.63,.467],[.76,.432],[.84,.306]],12,
      {...perfil(ocre,taipa,areia,ocre,ardosia,ocre,areia,taipa,ocre),meio:0,e:2});
    for(const s of [-1,1]){
      f.em(0,s*.836,0,s<0?pi:0).lofa([[-.015,.277],[.024,.243],[.059,.165],[.083,.121],[.091,.091]],8,perfil(fundo,ardosia,ouro,gema)).sai();
    }
  }
  f.osso(0);
  for(const x of [-.452,.452])for(const z of [-.389,.373]){
    silhar(f,x,-.173,z,.175,.214,.49,ocre);
  }
  silhar(f,0,.011,0,1.519,.262,1.835,ardosia);
  f.lofa([[.023,.696,.809],[.207,.677,.757],[.526,.566,.631],[.815,.431,.506],[1.037,.273,.33]],8,{...perfil(gema,ocre,gema,taipa),e:5.01});
  f.osso(1);
  for(const s of [-1,1]){
    silhar(f,s*.557,.368,-.123,.433,.441,1.422,taipa,0,-s*.029);
    silhar(f,s*.296,.331,-.699,.562,.359,.498,ocre);
    f.em(s*.766,.376,-.144,0,s*h);
    placa(f,ardosia,0,0,0,[[.517,.08],[.416,.19],[-.394,.184],[-.58,0],[-.416,-.175],[.463,-.171]],.076);
    for(let i=-1;i<=1;i++)placa(f,i?areia:gema,i*.277,0,.039,los(.114,.128),.031);
    f.sai();
  }
  f.osso(3);
  silhar(f,.007,.714,-.134,1.364,.311,1.204,taipa);
  for(const s of [-1,1]){
    silhar(f,.341*s,.696,.591,.659,.346,.383,ocre,0,.017*s);
    silhar(f,.493*s,.975,-.067,.328,.233,.789,taipa,0,0,-s*.154);
  }
  f.osso(4);
  silhar(f,.017,.983,-.119,.668,.309,1.134,taipa);
  silhar(f,-.043,1.227,-.211,.717,.216,.651,ardosia,-.013,.113,.03);
  f.osso(2);
  silhar(f,0,-.074,.02,.579,.278,.691,ardosia);
  for(const s of [-1,1]){
    silhar(f,s*.211,.079,.132,.14,.241,.486,taipa,.06,0,-.129*s);
    placa(f,areia,s*.211,.092,.367,los(.052,.081),.019);
  }
  f.em(0,.018,.192).cor(...gema).lofa([[-.054,.184,.191],[.01,.171,.177],[.093,.067,.052]],6).sai();
  f.osso(13);
  silhar(f,0,.012,-.485,.681,.479,1.538,ardosia);
  silhar(f,0,.006,-.091,1.479,.606,.608,ocre);
  for(let i=-1;i<=1;i++){
    const c=i?taipa:ardosia;
    f.em(i*.517,i?.011:-.031,i?.061:.177,.083,i*.182);
    silhar(f,0,0,.112,i?.477:.534,i?.657:.792,.412,c);
    placa(f,i?ocre:areia,0,0,.311,los(i?.159:.222,i?.201:.329),.068,.27);
    placa(f,i?areia:fundo,0,0,.352,los(i?.087:.168,i?.109:.249),.028,.2);
    if(!i){
      placa(f,gema,0,.013,.37,los(.097,.199),.031,.17);
      placa(f,lume,0,.02,.389,los(.033,.127),.018);
    }
    f.sai();
  }
  return f;
}
class Ariete extends Galeria{
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.raiz(D,o,x,y,z,yaw,k);
    const {u,g,r,v,quebra,recuo}=gesto(e),id=e.g?.id;
    const at=id==='atropela',varre=id==='varre',golpe=id==='pancada',joga=id==='tonel';
    const onda=sen(t*4.32+this.sem*2.1),a=this.roda;
    // Apoio no vértice real dos dodecágonos de grés.
    const Y=.348*cos(a-Math.round(a/(pi/6))*pi/6);
    for(const j of [7,8])junta(D,o,j,15,0,Y,j===7?.373:-.389,0,a,h,.348/.481,1,.348/.481);
    const estende=u*(g-.34)-.43*recuo,abaixa=.068*u+.115*quebra,b=.018*onda;
    const base=Y+.484+b*.48-.03*quebra;
    junta(D,o,0,15,0,base,0,this.P[CT]*.038,.029*this.P[CP],.016*this.P[CR]);
    junta(D,o,1,0,0,-.117*quebra,-.098*estende,.036*onda,.057*u);
    junta(D,o,3,0,.04*sen(t*3.22),b-.106*quebra+.056*u,-.112*estende,.046*this.P[CT],.078*u);
    junta(D,o,4,0,-.031*onda,2*b+.161*u*(1-g)-.243*quebra,-.19*estende,.092*onda+.073*this.P[CT],.03*v);
    junta(D,o,2,15,0,1.729+.041*onda-.185*quebra+.086*u,.475+.191*joga*u,0,-.226*joga*u);
    const inclinacao=golpe?u*(.39*g-.301*(1-g)):.074+.075*at*u;
    junta(D,o,13,15,0,base+.416-.28*abaixa+.264*golpe*u*(1-g),.916+(at?.558:.367)*estende,
      varre?u*(-.87+.97*g+.507*r):.06*this.P[CT],inclinacao,.034*this.P[CR]);
  }
}
familia(Ariete,ariete,[['o2',1,2.49,-.411]]);
// A Mãe é o próprio movimento da rocha. A cavidade do ressalto acompanha
// a curva da camada superior. Os dois bordos de cada talha ficam fechados.
const faixas=[0,1,3,4,5,6,7,8,9,10,11,12];
const gre=['b15e39'],sol=['f7c574'],xisto=['312538'],rocha=['714046'],fogo=['da481a',0,.31],calor=['ff941d',0,1.48];
const talhes=[-1.537,-1.194,-1.022,-.558,-.371,-.229,-.036,.053,.247,.645,.806,1.24,1.513];
const potencias=[.241,.557,.721,.973,.899,1.035,1.035,1.035,1.118,.772,.509,.31];
// A trinca dobra dentro das talhas 5 a 7. Só os quatro bordos internos
// compartilham o mesmo deslocamento lateral. As juntas externas não mudam.
const trinca=[0,.018,.052,.093,-.012,-.091,-.033,.08,.076,-.021,-.054,
  -.069,-.039,.028,.108,.048,-.028,-.08,-.047,.052,.095,-.01,-.119,-.046,
  .037,.087,.044,-.043,-.059];
// Seção vertical de trás para a frente. Do ponto 9 ao 16, a borda vira
// sobre o veio e deixa a câmara interna em sombra, até na luz do Qasr.
const perfilOnda=[
  [0,-1.555],[.119,-1.472],[.274,-1.229],[.541,-1.121],
  [.661,-1.018],[1.107,-.922],[1.392,-.779],[1.777,-.702],
  [1.932,-.425],[2.054,-.31],[2.147,.189],[2.019,.411],
  [1.902,.746],[1.756,.739],[1.563,.922],[1.388,.914],
  [1.245,.759],[1.374,.579],[1.447,.224],[1.322,.012],
  [1.077,-.087],[.814,-.009],[.654,.119],[.439,.284],[.374,.588],
  [.237,.688],[.172,1.097],[.069,1.282],[0,1.382]
];
function tremor(){
  const f=new Forma(1130);
  for(let i=0;i<faixas.length;i++){
    f.osso(faixas[i]);
    const x=talhes[i],w=talhes[i+1]-x;
    const veio=i===6,perto=i===5||i===7;
    const cor=[xisto,rocha,gre,taipa,ardosia,gre,ocre,rocha,areia,gre,taipa,sol,gre,ardosia,taipa,areia,rocha,xisto,breu,indigo,breu,xisto,rocha,ocre,ardosia,gre,taipa,areia];
    function tom(j){
      if(veio)return [10,11,14,15,17,23,24,26].includes(j)?lume:calor;
      if(perto)return [6,12,19,21,24].includes(j)?ocre:fogo;
      if((j===3||j===8||j===15||j===24)&&(i+2*j)%4===2)return turquesa;
      if(j===26&&i%3)return ocre;
      if(j===10&&i%2)return gre;
      return cor[j];
    }
    const lados=[0,1].map(m=>perfilOnda.map(([y,z],j)=>{
      const dobra=i+m===6||i+m===7;
      const eixo=veio||perto,f=eixo?6:i,s=eixo?0:(x+w*.5)/1.54;
      const a=sen(f*2.383+j*.291),r=sen(f*4.314+(eixo?0:m)*1.698+j*3.041);
      const greta=(.5-m)*(.014+.008*r)+(dobra?trinca[j]:0);
      const labio=curva((j-8)/4)*(1-curva((j-16)/4));
      const talude=1-.197*s*s;
      return [x+m*w+greta,y*(1+.023*r+.049*a)-labio*(.077+.109*sen(f*2.73)),
        z*talude-.311*s*s+.034*r+.12*a+.151*labio*sen(f*3.572)];
    }));
    const [A,C]=lados;
    for(let j=0;j<A.length-1;j++){
      f.cor(...tom(j)).quad(A[j],A[j+1],C[j+1],C[j]);
    }
    for(let m=0;m<2;m++){
      const L=lados[m];
      for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(L.map(q=>new THREE.Vector2(q[1],q[2])),[])){
        const j=Math.min(27,Math.floor((a+b+c)/3));
        const t=veio?fogo:perto?ocre:[xisto,rocha,gre,ocre,ardosia][(a+b+i)%5];
        f.cor(...(j>=17&&j<=22?xisto:t)).tri(L[a],L[m?b:c],L[m?c:b]);
      }
    }
  }
  // Leito contínuo e arestas pequenas que erguem a areia junto à frente.
  f.osso(15).lofa([[.001,1.541,1.703,0,-.122],[.046,1.648,1.754,0,-.109],[.083,1.562,1.654,0,-.109]],15,{...perfil(ocre,gre),e:3.515,t0:0});
  for(const s of [-1,1]){
    f.osso(s<0?13:14);
    for(let j=0;j<5;j++){
      const a=(j+.637)*.292;
      f.em(s*a,.01,1.531-.301*a*a,0,-s*a*.339,0);
      f.lofa([[0,.142,.188],[.102,.149,.181,0,-.044],[.161+.084*sen(3.81*j+s),.105,.127,0,-.085]],6,perfil(rocha,j%2?gre:areia)).sai();
    }
    f.osso(s<0?16:17);
    for(let j=0;j<6;j++){
      const z=1.016-j*.483;
      f.em(s*(1.491-.093*z*z),.014,z,0,-s*.236*z,0);
      f.lofa([[0,.196,.212],[.194,.172,.217,-s*.019,.018],[.26+.061*sen(j*1.91),.119,.167,-s*.07,.091]],6,perfil(ocre,j%2?taipa:areia)).sai();
    }
  }
  return f;
}
class Tremor extends Galeria{
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.raiz(D,o,x,y,z,yaw,k);
    const {u,g,r,v,quebra,recuo}=gesto(e);
    const id=e.g?.id,eco=id==='eco',onda=id==='onda',lado=id==='bate'?-1:id==='bate2'?1:0;
    const invoca=e.est==='entra'||e.est==='fase'?sen(pi*curva(e.t/1.6)):0;
    const batida=e.est==='bate'?curva(e.t/.16):e.est==='recupera'?1:0;
    const alivia=e.est==='recupera'?1-curva(e.t/e.g.rec):0;
    const pulso=t*3.387+.342*this.fase+this.sem;
    const cresce=u*(1-g),cai=g*(1-batida);
    for(let i=0;i<faixas.length;i++){
      const s=i>=5&&i<=7?0:(talhes[i]+talhes[i+1])*.324;
      const ritmo=sen(pulso-3.79*s),ondaLocal=sen(pulso*1.454-5.191*s);
      const propaga=curva((batida-.331*Math.abs(s)-.244*s*lado)/.453);
      const crista=1+.084*ritmo+.061*ondaLocal+.239*invoca;
      const levanta=cresce*(.269+.117*s*lado)+.157*cai;
      const H=crista+levanta-(.573+.16*onda)*propaga*(e.est==='bate'?1:alivia)-.234*recuo;
      const amp=Math.max(.154,H)*potencias[i]*(1-.817*quebra);
      const frente=.031*ritmo+.069*v-.094*cresce+.109*cai;
      junta(D,o,faixas[i],15,0,0,frente,0,0,0,1,amp,1);
      // A crista avança acima da base. A camada inferior permanece apoiada.
      const avanca=.134+.037*ondaLocal+.084*v-.118*cresce+(.211+.083*eco)*g*u+.057*this.P[CP];
      const inclina=lado*u*(-.133+.311*g+.048*r)+.042*sen(pulso*.776)+.047*this.P[CT];
      const l=o+faixas[i]*12,j=o+15*12;
      D[l+1]=amp*(D[j]*inclina+D[j+2]*avanca);
      D[l+9]=amp*(D[j+8]*inclina+D[j+10]*avanca);
    }
    for(const s of [-1,1]){
      const pulsoPe=.75+.163*sen(pulso+1.3*s);
      junta(D,o,s<0?13:14,15,0,0,0,0,0,0,1,pulsoPe+1.41*cai+.488*alivia,1);
      junta(D,o,s<0?16:17,15,0,0,0,0,0,0,1,pulsoPe+.862*cresce+.871*cai,1);
    }
    junta(D,o,2,15,0,1.128,0);
  }
}
familia(Tremor,tremor,[['chefe',1,4.366,.196]]);
})(window.BT);



