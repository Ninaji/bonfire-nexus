// X13 · Os sinos nas dunas. A escama se move, o gigante dorme.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {CP,CT,CR,HP,GR,QY}=POSE;
const {sin,cos,PI}=Math,H=PI/2,su=x=>suave(lim(x,0,1));
const los=(w,h)=>[[0,h],[w,0],[0,-h],[-w,0]];
const placa=(F,c,x,y,z,pts,d=.014,b=.1)=>F.em(x,y,z).cor(...c).chapa(pts,d,b).sai();
const perfil=(...c)=>({e:2.74,cores:i=>c[i]});
const tinta=['27152f'],bronze=['ac5631',.32],mel=['ffae45',.32],sol=['ffde89',.27,.21],
      cera=['c9aa85',.12,.025],porcelana=['d9e9e2',.1,.036],brasa=['ff5830',.02,1.71],
      celeste=['c8fffb',.09,1.65],lago=['23aea8',.16,.16],sombra=['182347'],azul=['334470'];
// A película vai só nas faces marcadas do lote local. As escamas, os olhos e
// as bordas ficam sólidos. Mesmo passe, mesma instância e profundidade do elenco.
const tom=B.TOM.x13,entra=tom.entra;
tom.entra=function(p,P){
  entra.call(this,p,P);
  for(const k of ['t0','t2','t5','o3','o2']){
    const t=p.el.tipos['x13_'+k];
    if(!t||t.m.material!==p.el.mat||(k==='o2'&&!TIPOS.x13_o2.rig))continue;
    const base=p.el.mat,m=base.clone();
    m.transparent=true;
    m.onBeforeCompile=s=>{
      base.onBeforeCompile(s);
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
        'if(abs(vAux.y-.017)<.001)diffuseColor.a=.59+.4*ri;\n#include <opaque_fragment>');
    };
    t.m.material=m;
    t.g.addEventListener('dispose',()=>m.dispose());
  }
};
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
function familia(rig,faz,lista){
  const base='x13_'+lista[0][0];
  for(const [k,esc,cab,sobe,cores] of lista){
    const T=TIPOS['x13_'+k];
    Object.assign(T,{rig,tema:'deserto',m:{...T.m,esc,cab,sobe,retSem:null},
      faz:cores?()=>pintar(TIPOS[base].faz(),cores):faz});
    if(cores)T.base=base;
  }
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
// A pose original governa a passada, o giro, a inclinação e o recuo. O
// quadrúpede da Cria usa o seu próprio relógio de mandíbula e de pescoço.
class Duna{
  constructor(id,k,corpo){
    const origem=(B.TROPAS[k]||B.OFICIAIS[k]).modelo;
    this.guia=new B.Boneco(id,origem);
    this.T=TIPOS[k];this.tipo=k;this.corpo=corpo||k;this.m=this.T.m;
    this.sem=this.guia.sem;this.off=-1;this.C=this.guia.C;
    this.P=this.guia.P;this.pontos=new Float32Array(42);
  }
  atualiza(dt,e,t){this.guia.atualiza(dt,e,t)}
  ponto(...args){return B.Boneco.prototype.ponto.apply(this,args)}
  raiz(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const v=k*this.m.esc,ang=yaw+this.guia.giro,c=cos(ang)*v,s=sin(ang)*v,i=o+180;
    D[i]=c;D[i+1]=0;D[i+2]=s;D[i+3]=x;
    D[i+4]=0;D[i+5]=v;D[i+6]=0;D[i+7]=y;
    D[i+8]=-s;D[i+9]=0;D[i+10]=c;D[i+11]=z;
    const P=this.P,quad=this.guia.quad,car=e.est==='carrega',bate=e.est==='bate',rec=e.est==='recupera';
    const dur=e.g?.carga||e.dur||e.q?.carga;
    const q=car?Math.min(-.008,e.t-dur):bate?e.t:rec?e.t+(e.of?.16:0):-.3;
    const u=car?su(e.t/(dur*.61)):bate?1:rec?1-su(e.t/(e.of?e.g.rec*.91:e.q?.firme?.64:.41)):0;
    const golpe=lim(1+q/.169,0,1)**(q<0?(e.of?2.25:4.27):1),r=su((q-.01)/.142);
    return {u,g:golpe,q,r,v:lim(Math.hypot(e.vx||0,e.vz||0)/5,0,1),
      a:this.guia.fase,w:sin(2.93*t+this.sem*8),
      baixa:quad?P[0]:P[QY],vira:quad?P[6]+P[10]:P[CT],inclina:quad?-P[11]:P[CP],gira:quad?P[3]:P[CR],
      cai:['cai','quebrado','caido'].includes(e.est)?su(e.t/.38):0,
      dor:e.est==='tonto'?1-su(e.t/(e.tt||.4)):0};
  }
}
// Os anéis são partilhados pelos dois trechos vizinhos. Cada vértice de
// uma escama pertence ao seu próprio anel, mesmo quando atravessa uma junta.
const aneis=[0,1,3,4,5,6,7,8,9,10,11,12,14,17];
function tecer(F,raios,achatado,cores,oca){
  const n=10;
  const pt=(j,i,r=1,h=0)=>[raios[j]*r*cos(i*2*PI/n),raios[j]*r*achatado*sin(i*2*PI/n),j*.26+h];
  function liga(c,a,b,d,j,k,l){
    const len=F.a.length;
    F.cor(...c).tri(a,b,d);
    if(F.a.length===len)return;
    F.a[len]=aneis[j];F.a[len+4]=aneis[k];F.a[len+8]=aneis[l];
    for(const [i,v] of [[0,j],[3,k],[6,l]])F.p[F.p.length-7+i]-=v*.26;
  }
  for(let j=0;j<13;j++)for(let i=0;i<n;i++){
    if(oca&&i===2&&[1,4,8,9,11].includes(j))continue;
    const k=j+1,c=cores(j,i),a=pt(j,i),b=pt(j,i+1),d=pt(k,i+1),e=pt(k,i);
    if(oca){
      const h=pt(j,i,.91),p=pt(j,i+1,.91),q=pt(k,i+1,.91),t=pt(k,i,.91);
      liga([i%3?'4d263d':'84324a'],p,h,t,j,j,k);liga(['512439'],p,t,q,j,k,k);
    }
    liga(c,a,b,d,j,j,k);liga(c,a,d,e,j,k,k);
    if(j<2||j>11||i>4||(!oca&&i!==1&&i!==3))continue;
    const M=pt(j,i+.5,oca?1.32:1.16,oca?-.093:-.045);
    const centro=oca?i===2?cera:i%2?lago:porcelana:cores(j,11);
    liga(centro,a,M,d,j,j,k);liga(centro,M,b,d,j,j,k);liga(oca?cera:cores(j,12),b,M,a,j,j,j);
  }
}
const perfis=new Map();
// O suporte inclui as escamas levantadas que se voltam para o chão na curva.
function apoio(F,raios){
  if(perfis.has(raios))return F;
  const pts=aneis.map(()=>[]),vistos=new Set();
  for(let j=0;j<F.p.length;j+=3){
    const i=aneis.indexOf(F.a[4*j/3]);if(i<0)continue;
    const a=F.p.slice(j,j+3),ch=i+'/'+a.map(n=>n.toFixed(6)).join('/');
    if(!vistos.has(ch)){pts[i].push(...a);vistos.add(ch)}
  }
  perfis.set(raios,pts);return F;
}
function coluna(D,o,p,raios){
  for(let j=0;j<14;j++){
    const a=Math.max(0,j-1)*3,b=Math.min(13,j+1)*3;
    // Mantém a seção transversal voltada para o dorso ao erguer o pescoço.
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],l=Math.hypot(y,z)||.001,m=Math.hypot(x,l);
    const u=x/m,v=y/l,w=z/l;
    const pts=perfis.get(raios)[j];let base=0;
    for(let k=0;k<pts.length;k+=3)base=Math.max(base,pts[k]*u*v-pts[k+1]*w-pts[k+2]*y/m);
    for(let r=0;r<12;r+=4){
      const i=o+12*aneis[j]+r,h=o+180+r,A=D[h],B=D[h+1],C=D[h+2];
      D[i]=A*l/m-u*(B*v+C*w);D[i+1]=B*w-C*v;D[i+2]=(A*x+B*y+C*z)/m;
      D[i+3]=D[h+3]+A*p[j*3]+B*(j<5?base:Math.max(base,p[j*3+1]))+C*p[j*3+2];
    }
  }
}
const casca=['51c2c2',.017,.132],pelicula=['e1b988',.017,.076],carmin=['ba3b47',.23],
      cobre=['df7435',.21],casco=[.025,.074,.106,.143,.168,.181,.19,.191,.18,.185,.217,.237,.209,.165];
function muda(){
  const F=new Forma(1300);
  tecer(F,casco,.937,(j,i)=>i===7?(j%3?pelicula:mel):i===6||i===8?cera:i===0||i===4?j%2?lago:mel:i===5||i===9?pelicula:casca,true);
  // Focinho vazado, com dobra de pele antiga e o avesso escuro à vista.
  const forma=[[-.94,-.69],[-1,.22],[-.69,.88],[0,1],[.69,.88],[1,.22],[.94,-.69]];
  const sec=[[-.191,.144,.16],[-.044,.293,.245],[.131,.311,.224],[.254,.248,.172],[.391,.221,.126],[.479,.174,.101]];
  const arco=(j,i,r=1)=>{
    const [a,b]=forma[i],[z,l,h]=sec[j],s=Math.abs(a);
    return [a*l*r,b*h*r+.033-(j>=3?.06*s:0),z-(j>=3?.086*s:0)+(j===5&&i===0?.036:0)];
  };
  F.osso(2);
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
    const a=arco(j,i),b=arco(j,i+1),c=arco(j+1,i+1),d=arco(j+1,i);
    const A=arco(j,i,.809),B=arco(j,i+1,.809),C=arco(j+1,i+1,.809),D=arco(j+1,i,.809);
    F.cor(...[lago,casca,i===2||i===3?lago:casca,i===0||i===5?carmin:pelicula,cera][j]).quad(a,d,c,b);
    F.cor(...(j===4?carmin:tinta)).quad(A,B,C,D);
    if(j===4)F.cor(...porcelana).quad(d,D,C,c);
    if(i===0)F.cor(...cobre).quad(a,A,D,d);
    if(i===5)F.cor(...cobre).quad(b,c,C,B);
  }
  for(const s of [-1,1]){
    F.em(.228*s,.109,.215,-.122,.732*s,.322*s);
    placa(F,carmin,0,0,.002,los(.161,.091),.074);
    placa(F,tinta,0,-.005,.045,los(.136,.069),.023);
    placa(F,brasa,0,.001,.062,los(.102,.048),.014);
    placa(F,tinta,-.011*s,0,.073,los(.014,.039),.009);
    F.sai();
    F.cor(...lago).curva([[s*.11,.155,.268],[s*.241,.21,.184],[s*.372,.249,.018],[s*.426,.338,-.208]],[.035,.089,.069,.004],5);
    F.cor(...['367683',.27]).curva([[s*.158,.151,.267],[s*.265,.212,.215],[s*.391,.278,.038],[s*.421,.337,-.202]],[.029,.045,.054,.003],5);
    F.cor(...cera).curva([[s*.16,.176,.262],[s*.277,.253,.165],[s*.372,.285,.053],[s*.427,.351,-.209]],[.018,.04,.043,.002],5);
    F.cor(...lago).curva([[s*.243,.071,-.013],[s*.325,.094,-.141],[s*.384,.227,-.327]],[.087,.067,.003],5);
    F.cor(...porcelana).curva([[s*.189,-.049,.332],[s*.211,-.144,.389],[s*.183,-.273,.415]],[.036,.023,.002],5);
    F.cor(...mel).curva([[s*.25,-.032,.153],[s*.303,-.072,.017],[s*.368,-.072,-.173]],[.084,.068,.003],5);
  }
  F.em(0,.213,.114,-.364);
  placa(F,mel,0,0,0,los(.109,.119),.078);placa(F,carmin,0,0,.042,los(.065,.078));F.sai();
  F.osso(13).em(0,0,0,H);
  F.lofa([[-.068,.151,.083],[.057,.209,.093],[.286,.181,.068],[.402,.145,.045],[.443,.105,.031]],8,
    {e:2.52,cores:(j,i)=>[lago,i<2||i>5?cera:carmin,cera,porcelana][j]});
  F.sai();
  return apoio(F,casco);
}
class Casca extends Duna{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,w,a,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const forno=!!e.of,bruto=!!this.guia.quad,leve=this.tipo==='x13_t0';
    const varre=e.g?.id==='varrida',forca=bruto||forno;
    const estica=forno?1.294:bruto?1.427:leve?1.273:1.271;
    const arco=varre?1.066:forca?.115:leve?.369:.546;
    const nx=(.092*w+.099*vira)*(1-u)+arco*(r+g-1)*u+.166*dor;
    const ny=(1.181+.056*w-.201*v+.166*baixa)*(1-u)+u*(1.42+(forca?.195:.014)-g*(forca?.917:.607)-.056*r)-.652*cai;
    const nz=(.176+.04*w+.144*v+.096*inclina)*(1-u)+u*(-.199+estica*g-.127*r)-.194*dor+.34*cai;
    const rot=.116*vira*(1-u)+u*arco*(r+g-1),inc=.065*inclina*(1-u)-.234*dor+u*(-.228+.314*g+.084*r);
    junta(D,o,2,15,nx,ny,nz,rot,inc,gira*.48);
    junta(D,o,13,2,0,-.195,-.014,0,.06+.426*u*(1-g)+.126*dor+.037*w*(1-u)+(bruto?.051*this.P[14]:0));
    const p=this.pontos;
    for(let i=0;i<14;i++){
      const f=Math.max(0,(i-5)/8),b=1-f,m=Math.max(0,(5-i)/5);
      const fr=sin(PI*f);
      p[3*i]=nx*su(f)+(.24+.078*v)*sin(a+.74*t+i*.893)*b-.12*fr;
      p[3*i+1]=casco[i]*.937*.9511+(ny-.157)*su(f)+.024*sin(m*PI);
      p[3*i+2]=-.243-1.485*m+(nz+.165)*f-.116*sin(2*PI*f)*(1-u*g)+.094*m*g*u;
    }
    coluna(D,o,p,casco);
  }
}
familia(Casca,muda,[
  ['t0',.826,1.26,.027],['t2',1.026,1.54,.063,{'51c2c2':'86aff2','23aea8':'4860cc','e1b988':'c0f6ff','ffae45':'6bbdfa','ba3b47':'7042ac','ff5830':'ffbf34'}],
  ['t5',1.529,1.712,.079,{'51c2c2':'bd79f3','23aea8':'73269b','e1b988':'f4b479','ba3b47':'562353','ff5830':'ff9c4b'}],
  ['o3',1.848,1.656,.086,{'51c2c2':'ec632e','23aea8':'852e2c','e1b988':'ef952c','c9aa85':'d38842','d9e9e2':'ffd37b','ba3b47':'4d2032','ff5830':'ff3514'}]
]);
// Víbora-Sombra das Colunas. Couro achatado, duas fossas no focinho e a
// faixa clara que se interrompe nas têmporas para deixar ver a emboscada.
const noite=['16132c',.29],ametista=['5c3d92',.22],uva=['402560',.24],garganta=['551633'],
      gema=['ffb51d',.02,1.33],faixa=['f68332',.16,.12],cobreado=['ac4840',.25],
      cobra=[.008,.061,.107,.148,.193,.216,.253,.259,.251,.219,.199,.185,.166,.155];
function vibora(){
  const F=new Forma(1301);
  tecer(F,cobra,.65,(j,i)=>i===11?j%3?uva:faixa:i===12?noite:
    i===7?cera:i===6||i===8?cobreado:i===5||i===9?noite:
    i===0||i===4?j%4===1?faixa:uva:i===2?j%2?noite:ametista:j%3?noite:ametista,false);
  F.osso(2).em(0,0,0,H);
  F.lofa([[-.191,.164,.083],[-.098,.391,.134],[.019,.451,.169],[.148,.399,.161],[.257,.318,.129],[.411,.221,.091],[.481,.179,.072]],10,
    {e:3.28,cores:(j,i)=>i===9&&j>1?garganta:i===0||i===8?j%3===2?faixa:cobreado:
      i===4&&(j===3||j===4)?ametista:j===1?uva:j===2&&i%2?ametista:noite});
  F.sai();
  F.em(0,-.071,.087,H).lofa([[-.181,.113,.047],[.026,.341,.058],[.167,.282,.05],[.362,.151,.037]],8,perfil(garganta,garganta,garganta)).sai();
  for(const s of [-1,1]){
    // As bochechas dão o contorno triangular, com uma escama clara no canto.
    F.em(.335*s,.011,-.061,.074,.27*s,-.129*s);
    F.lofa([[-.116,.058,.149],[-.058,.147,.195],[.047,.145,.199],[.102,.089,.126]],7,perfil(cobreado,uva,noite));
    F.cor(...noite).curva([[s*.014,.027,.084],[s*.104,.018,-.026],[s*.143,.044,-.141],[s*.211,.088,-.293]],[.089,.093,.067,.004],5);
    F.cor(...faixa).curva([[s*.067,-.027,.125],[s*.142,-.014,.007],[s*.163,.01,-.128]],[.041,.052,.008],5);
    F.sai();
    F.em(s*.279,.091,.239,-.385,s*.702,s*.237);
    placa(F,tinta,0,0,0,los(.176,.092),.067,.23);
    placa(F,gema,0,.006,.039,[[-.129,.022],[-.017,.056],[.124,.027],[.093,-.024],[0,-.057],[-.089,-.038]],.023);
    placa(F,noite,-s*.012,.003,.055,los(.025,.058),.013);
    placa(F,porcelana,-s*.035,.023,.067,los(.013,.019),.009);
    F.sai();
    F.cor(...ametista).curva([[s*.125,.115,.329],[s*.213,.16,.251],[s*.299,.21,.111],[s*.336,.289,.043]],[.018,.066,.059,.004],5);
    F.cor(...noite).curva([[s*.162,.109,.327],[s*.248,.161,.25],[s*.372,.196,.091],[s*.402,.208,-.089]],[.029,.061,.053,.002],5);
    F.em(s*.137,.056,.459,-.429,s*.36,s*.14);
    placa(F,uva,0,0,0,los(.073,.042),.021);placa(F,tinta,0,.002,.015,los(.042,.019),.012);F.sai();
    F.cor(...porcelana).curva([[s*.189,-.032,.387],[s*.194,-.139,.421],[s*.173,-.227,.387]],[.047,.032,.002],6);
    F.cor(...cera).curva([[s*.232,-.067,.292],[s*.239,-.142,.275]],[.024,.002],5);
  }
  // As duas manchas do topo se unem em V.
  F.em(0,.166,.07,-H+.19);
  placa(F,uva,0,0,0,los(.147,.172),.033);
  placa(F,faixa,0,.013,.024,los(.078,.124),.021);placa(F,noite,0,.021,.041,los(.041,.082),.015);
  F.sai();
  F.osso(13).em(0,0,0,H);
  F.lofa([[-.141,.129,.061],[.009,.299,.095],[.157,.283,.075],[.257,.199,.055],[.341,.125,.046],[.421,.111,.031]],9,
    {e:3.521,cores:(j,i)=>i===3||i===4?garganta:i===2||i===5?faixa:j%2?cera:cobreado});
  F.sai();
  return apoio(F,cobra);
}
class Vibora extends Duna{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,w,a,cai,dor,vira,inclina,baixa,gira,q}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const tiro=!!e.q?.longe,muro=!!e.q?.escudo;
    const fechar=tiro&&e.est==='recupera'?su((q-.009)/.166):0;
    const ataque=tiro?u*(1-fechar):u;
    const nx=((.106*w+.058*vira)*(1-ataque)+.173*dor)+(tiro?0:(muro?.359:.114)*(r+g-1)*u);
    const altura=(muro?.607:.459)+.045*w-.083*v+.054*baixa;
    const ny=altura*(1-ataque)+(tiro?1.444:muro?.789-.246*g:.831-.321*g)*ataque-.124*cai+.137*dor;
    const nz=(.442+.114*v+.037*w+.037*inclina)*(1-ataque)+(tiro?.231:(muro?.135:.011)+(muro?.893:1.953)*g-.171*r)*ataque-.16*dor+.14*cai;
    const ang=(.118*vira+.114*w)*(1-ataque)+(tiro?0:(muro?.524:.157)*(r+g-1)*u);
    const inc=.041*inclina*(1-ataque)-.285*dor+(tiro?0:u*(-.254+.291*g+.089*r));
    junta(D,o,2,15,nx,ny,nz,ang,inc,(.37*gira+.034*w)*(1-ataque));
    junta(D,o,13,2,0,-.133,.043,0,.033+.034*w*(1-ataque)+.155*dor+ataque*(tiro?.423:.54-.458*g));
    const p=this.pontos;
    for(let i=0;i<14;i++){
      const f=Math.max(0,(i-7)/6),b=1-f,m=Math.max(0,(7-i)/7);
      p[i*3]=nx*su(f)+(.377+.059*v)*sin(a+1.42*t+i*.79)*b-.104*sin(H*2*f);
      p[i*3+1]=.148+(ny-.148)*su(f);
      p[i*3+2]=-.307-1.918*m+(nz+.153)*f-.121*sin(2*PI*f)*(1-ataque*g)+.412*m*g*ataque;
    }
    coluna(D,o,p,cobra);
  }
}
familia(Vibora,vibora,[
  ['t1',1,1.786,.024],
  ['t3',1,1.786,.024,{'5c3d92':'294a86','402560':'295b76','f68332':'58fae5','ac4840':'337c96','ffb51d':'91fc51'}],
  ['t4',1.164,2.057,.042,{'5c3d92':'9d2757','402560':'601738','f68332':'f3d662','ac4840':'a24133','ffb51d':'ff4237'}]
]);
// Sete placas grampeadas. O leque faz a guarda da cabeça talhada, abre no
// saque e acompanha o giro de cruz. O vidro ocupa o miolo de cada asa.
const basalto=['313353',.16],ardosia=['555272',.13],barro=['8e4543'],pedra=['b46a50'],
  ocre=['dca060'],jade=['08797e',.33],cristal=['51f1d5',.38,.41],
  idol=[.031,.12,.192,.224,.269,.274,.281,.292,.267,.247,.243,.253,.236,.223];
function leque(F){
  F.osso(16);
  for(let i=-3;i<=3;i++){
    const j=Math.abs(i),h=[1.131,1.096,1.053,.89][j];
    F.em(0,0,0,0,0,i*.557);
    // O grampo atravessa a junta e abraça a base da aba.
    F.em(0,.418,-.013).cor(...bronze).caixa(.106,.409,.112,.021).sai();
    placa(F,basalto,0,0,0,[[-.056,.259],[-.198,h-.263],[-.19,h-.085],[.021,h],[.202,h-.114],[.164,h-.303],[.06,.259]],.153,.105);
    placa(F,i%2?mel:ocre,0,0,.078,[[-.094,.552],[-.16,h-.171],[.012,h-.044],[.162,h-.144],[.098,.529]],.05);
    placa(F,jade,0,0,.112,[[-.061,.536],[-.114,h-.211],[.011,h-.108],[.112,h-.184],[.065,.549]],.034);
    placa(F,cristal,0,(h+.491)*.5,.135,los(.048,(h-.728)*.41),.017);
    placa(F,ardosia,0,.625,-.084,los(.107,.206),.041);
    F.em(0,.452,0);
    F.cor(...bronze).caixa(.219,.082,.218,.019);
    placa(F,sol,0,0,.119,los(.05,.046),.03);F.sai();
    F.sai();
  }
  F.em(0,0,-.019,H);
  F.lofa([[-.173,.213],[-.139,.285],[-.068,.304],[.038,.272],[.119,.231]],10,perfil(mel,jade,bronze,basalto));
  F.sai();placa(F,lago,0,0,-.198,los(.139,.178),.038);
}
function idolo(){
  const F=new Forma(1311);
  tecer(F,idol,.879,(j,i)=>i===11?j%3?mel:lago:i===12?bronze:i===7?j%2?ocre:pedra:
    i===6||i===8?barro:i===5||i===9?j%3===1?mel:jade:j%3===1?ardosia:basalto,false);
  leque(F);
  F.osso(2).em(0,0,0,H);
  F.lofa([[-.238,.231,.147],[-.135,.331,.212],[.057,.372,.247],[.162,.327,.214],[.307,.261,.16],[.447,.233,.101],[.519,.155,.069]],8,
    {e:4,cores:(j,i)=>i===7?basalto:i===0||i===6?j<4?pedra:bronze:[ardosia,basalto,jade,ardosia,basalto,pedra][j]});
  F.sai();
  for(const s of [-1,1]){
    F.em(s*.244,.098,.247,-.184,s*.668,s*.224);
    placa(F,tinta,0,0,0,los(.191,.107),.074);
    placa(F,cristal,0,0,.049,los(.143,.067),.036);
    placa(F,celeste,-.015*s,.002,.071,los(.035,.059),.017);
    F.em(0,.087,.006).cor(...mel).caixa(.424,.072,.142,.018).sai();
    F.sai();
    F.em(s*.329,-.036,-.009,0,H*s,.01);
    placa(F,bronze,0,0,0,los(.187,.193),.102);
    placa(F,mel,0,0,.059,los(.136,.131),.054);
    placa(F,jade,0,0,.097,los(.078,.085),.032);F.sai();
    F.em(s*.187,-.115,.386,.018,0,.019*s);
    F.lofa([[-.188,.005,.013],[-.111,.033,.041,0,.033],[-.012,.043,.051,0,.022],[.059,.052,.054]],5,perfil(sol,mel,bronze));F.sai();
    F.em(s*.135,.073,.476,-.694,.57*s,.203*s);placa(F,tinta,0,0,0,los(.048,.023),.031);F.sai();
  }
  F.em(0,.021,.523);
  placa(F,bronze,0,0,0,[[0,-.062],[.052,.019],[0,.083],[-.052,.019]],.019);
  placa(F,mel,0,.017,.016,los(.027,.041),.014);F.sai();
  F.em(0,.203,.093,-.456);
  placa(F,bronze,0,0,-.019,los(.143,.187),.096);
  placa(F,sol,0,0,.046,los(.103,.139),.051);placa(F,jade,0,0,.085,los(.067,.09),.032);
  placa(F,cristal,0,0,.105,los(.028,.046),.018);F.sai();
  F.osso(13).em(0,0,0,H);
  F.lofa([[-.08,.16,.098],[.048,.247,.101],[.267,.178,.081],[.404,.129,.054],[.451,.091,.034]],8,
    {e:3.3,cores:(j,i)=>i===3?tinta:j===0?bronze:j===2?mel:basalto});F.sai();
  return apoio(F,idol);
}
class Idolo extends Duna{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,w,a,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,saque=n==='saque',reta=saque||n==='tres',s=n==='dois'?-1:1;
    const arco=(reta?.16:.68)*s;
    const nx=(.093*w+.11*vira)*(1-u)+arco*(r+g-1)*u+.195*dor;
    const ny=(1.411+.045*w-.111*v+.12*baixa)*(1-u)+u*(1.815-g*(reta?.847:.613))-.643*cai;
    const nz=(.176+.117*v+.071*inclina)*(1-u)+u*(-.117+(saque?1.179:.986)*g-.231*r)-.152*dor+.462*cai;
    const rot=.154*vira+u*arco*(r+g-1),inc=.098*inclina-.174*dor+u*(-.265+.369*g+.093*r)+.151*cai;
    junta(D,o,2,15,nx,ny,nz,rot,inc,gira*.422);
    junta(D,o,13,2,0,-.198,.014,0,.059+.457*u*(1-g)+.127*dor+.034*w*(1-u));
    junta(D,o,16,15,nx-.175*sin(rot),ny-.321,nz-.367,rot*.57,-.285+.203*u-.389*g*u-.526*cai,.069*vira+.082*w,1+.153*u,1,1);
    const p=this.pontos;
    for(let i=0;i<14;i++){
      const f=Math.max(0,(i-5)/8),b=1-f,m=Math.max(0,(5-i)/5);
      p[i*3]=nx*su(f)+.33*sin(a*.36+.84*t+i*.913)*b;
      p[i*3+1]=.218+(ny-.239)*su(f);
      p[i*3+2]=-.316-1.723*m+(nz+.22)*f-.075*sin(2*PI*f)*(1-u*g)+.164*m*g*u;
    }
    coluna(D,o,p,idol);
  }
}
familia(Idolo,idolo,[['o1',1.211,2.489,.165]]);
// Basilisco de Vidro. Quatro apoios em diagonal, ombros projetados para fora,
// olhos facetados e uma pérola opaca encaixada no frontal.
const petroleo=['143555',.26],escama=['117e84',.19],mar=['23abac',.27],
      laguna=['68def3',.017,.24],fria=['7382d0',.017,.15],gelo=['b9fbf9',.25,.26],
      amet=['4d4b98',.24],opala=['d3c5a2',.07];
function prisma(F,w,h){
  F.lofa([[-.043,w*.631,w*.617],[.024,w,w*.817],[h*.682,w*.728,w*.604,0,-.036],[h,.004,.003,0,-.068]],6,
    {cores:(j,i)=>j===0?petroleo:j===2?i%3===0?gelo:laguna:i===1||i===4?fria:i===5?gelo:laguna});
}
const patas=[[3,4,13,-1,1],[5,6,14,1,1],[7,8,9,-1,-1],[10,11,12,1,-1]];
function basilisco(){
  const F=new Forma(1322);
  F.osso(0).em(0,0,0,H);
  F.lofa([[-.772,.174,.179],[-.516,.334,.292],[-.241,.395,.365],[.103,.416,.371],[.359,.373,.334],[.532,.281,.265],[.671,.208,.224]],10,
    {e:2.69,cores:(j,i)=>i===9?cera:i===0||i===8?ocre:i===1||i===7?escama:(i+j)%3?petroleo:mar});
  F.sai();
  F.em(0,.264,.465);prisma(F,.123,.436);F.sai();
  for(const [h,y,z] of [[.535,.305,.249],[.598,.336,.021],[.465,.311,-.206],[.347,.247,-.407],[.201,.177,-.594]]){
    F.em(0,y,z,-.32);prisma(F,.135,h);F.sai();
  }
  for(const s of [-1,1]){
    for(const [i,z] of [.33,.058,-.233,-.457].entries()){
      F.em(s*(.223-.009*i),.208,z,-.322,.039,-s*(.657+.074*i));prisma(F,.126,.344-.041*i);F.sai();
    }
    F.em(s*.371,.026,-.037,0,s*H,.066);
    placa(F,petroleo,0,0,0,los(.269,.171),.081);placa(F,mar,0,0,.059,los(.209,.127),.047);
    placa(F,mel,0,0,.086,los(.122,.056),.021);F.sai();
  }
  F.osso(1).em(0,0,0,-H);
  F.lofa([[-.083,.191,.183],[.158,.212,.175],[.297,.164,.146],[.532,.148,.128],[.692,.117,.098]],8,perfil(escama,petroleo,escama,petroleo));F.sai();
  for(let i=0;i<3;i++){F.em(0,.146-.032*i,-.094-.217*i,-.648);prisma(F,.104-.017*i,.245-.037*i);F.sai()}
  F.osso(17).em(0,0,0,-H);
  F.lofa([[-.067,.12,.098],[.128,.127,.093],[.402,.089,.085],[.607,.065,.052],[.796,.014,.021]],8,perfil(escama,petroleo,escama,mar));F.sai();
  F.em(0,.052,-.521,-1.211);prisma(F,.119,.37);F.sai();
  F.osso(2).em(0,0,0,H);
  F.lofa([[-.277,.169,.149],[-.137,.319,.268],[.055,.367,.263],[.191,.309,.193],[.301,.251,.157],[.412,.223,.114],[.493,.193,.059]],10,
     {e:3.36,cores:(j,i)=>i===9?j===5?escama:tinta:i===0||i===8?mel:j===2?petroleo:j%2?escama:mar});
  F.sai();
  for(const s of [-1,1]){
    F.em(.278*s,.105,.192,-.093,s*.746,s*.233);
    placa(F,petroleo,0,0,0,[[-.211,.021],[-.053,.166],[.171,.141],[.196,-.048],[.015,-.121],[-.143,-.105]],.084,.21);
    F.em(0,-.002,.027,H);
    F.lofa([[-.024,.128,.095],[.034,.144,.111],[.067,.111,.089],[.082,.066,.048]],7,
      {cores:(j,i)=>j===0?bronze:j===1?i%2?mel:sol:gemas(i)});
    F.sai();
    placa(F,tinta,0,.001,.114,los(.031,.082),.016);
    placa(F,porcelana,-.034*s,.044,.124,los(.022,.018),.011);F.sai();
    F.cor(...petroleo).curva([[.107*s,.145,.317],[.235*s,.241,.201],[.327*s,.259,.047],[.394*s,.299,-.078]],[.034,.061,.059,.005],6);
    F.cor(...mar).curva([[.079*s,.156,.286],[.202*s,.262,.149],[.288*s,.288,.068]],[.014,.046,.012],5);
    F.em(.231*s,.192,-.069,-.601,0,-.566*s);prisma(F,.129,.359);F.sai();
    F.em(.302*s,.003,-.064,-.552,0,-1.117*s);prisma(F,.109,.266);F.sai();
    F.em(.281*s,-.077,-.108,-.519,0,-1.617*s);prisma(F,.087,.194);F.sai();
    F.em(.124*s,.063,.442,-.432,s*.431,s*.282);placa(F,tinta,0,0,0,los(.044,.022),.035);F.sai();
    F.cor(...porcelana).curva([[.176*s,-.041,.39],[.186*s,-.122,.415],[.171*s,-.172,.399]],[.029,.022,.002],6);
    for(let j=0;j<3;j++)F.cor(...cera).curva([[s*(.269-.033*j),-.089,.164+.077*j],[s*(.286-.033*j),-.163,.168+.077*j]],[.027,.003],5);
  }
  F.em(0,.231,.162,-.418);
  F.cor(...bronze).bola(.102,.103,.094,8,4);F.em(0,.031,.036).cor(...opala).bola(.077,.091,.093,8,4).sai();F.sai();
  F.osso(16).em(0,0,0,H);
  F.lofa([[-.086,.177,.069],[.014,.248,.107],[.161,.214,.088],[.357,.146,.058],[.421,.119,.043]],9,
    {e:3.571,cores:(j,i)=>i===3||i===4?garganta:i===2||i===5?cobreado:j%2?cera:ocre});F.sai();
  for(const [b,c,d,s,f] of patas){
    F.osso(b).lofa([[-.106,.097],[.048,.161],[.186,.163],[.331,.147],[.448,.123],[.514,.086]],8,
        perfil(petroleo,escama,petroleo,mar,escama));
    F.osso(c).lofa([[-.063,.084],[.063,.136],[.177,.13],[.251,.107],[.327,.081],[.391,.055]],8,
        perfil(petroleo,mar,escama,petroleo,petroleo));
    F.osso(d).lofa([[-.11,.123,.147,0,.054],[-.068,.149,.173,0,.037],[.009,.139,.134],[.071,.084,.095]],8,perfil(cobreado,petroleo,escama));
    for(let j=-1;j<2;j++){
      const l=.263-.042*Math.abs(j);
      F.cor(...mar).curva([[.063*j,-.051,.051],[.114*j,-.049,l-.082],[.125*j,-.073,l-.036]],[.053,.056,.036],6);
      F.cor(...gelo).curva([[.117*j,-.063,l-.065],[.129*j,-.047,l-.008],[.147*j,-.085,l+.083]],[.041,.029,.002],5);
    }
  }
  return F;
}
function gemas(i){return i%2?gema:['ff7d19',.11,.65]}
function trecho(D,o,b,A,C,l){
  const x=C[0]-A[0],y=C[1]-A[1],z=C[2]-A[2];
  junta(D,o,b,15,A[0],A[1],A[2],Math.atan2(x,z),Math.atan2(Math.hypot(x,z),y),0,1,Math.hypot(x,y,z)/l,1);
}
class Basilisco extends Duna{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,w,a,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,salto=n==='bote',golpe=n==='garra',salva=n==='chuvisco',sinal=n==='meia2'?1:-1;
    const jato=salva?u:0,bote=salto?u*g:0;
    const dy=(.529+.024*w+.132*baixa+.052*v*Math.sin(a*2)+.077*u-.139*g*u-.068*cai)*(1-jato)+(.85*1.95/this.m.esc-.7)*jato;
    const dz=(.121*u*g+.129*bote-.097*dor)*(1-jato)+(.5/this.m.esc-.397)*jato;
    const ang=(.18*vira+.088*sin(a)*v)*(1-jato),inc=(.116*inclina-.153*u+.207*g*u)*(1-jato);
    junta(D,o,0,15,0,dy,dz,ang,inc,(1-jato)*.164*gira);
    junta(D,o,1,0,0,.009,-.684,.315*sin(t*2.61+a)-.247*vira,.069);
    junta(D,o,17,1,0,0,-.645,.42*sin(t*3.8+a-1.26),.113);
    const vx=(salto?0:.215*sinal*u*(1-g-r))+.077*vira;
    junta(D,o,2,0,vx,.181+.154*u-.132*g*u+.057*dor,.676+.103*bote,vx*.94,.097-.222*u+.236*g*u-.218*dor,.131*gira);
    junta(D,o,16,2,0,-.16,.031,0,.065+.038*w+.426*u*(1-g)+.192*jato+.122*dor);
    // Cada diagonal tem um pé no chão. A garra transfere a carga às três
    // patas restantes e se apoia no piso no fim do risco.
    for(const [b,c,d,s,f] of patas){
      const passo=a+(s*f<0?PI:0),leva=Math.max(0,-sin(passo))*v,maior=f>0&&s===sinal&&!salto&&!salva;
      const sobe=maior?u*(1-g):0,sai=maior?u*g*(1-r*.75):0;
      const x0=.249*s+sin(ang)*.339*f,y0=dy-.032-inc*.325*f,z0=dz+f*.373;
      const A=[x0,y0,z0],C=[s*(.534+.151*sobe+.134*sai),.11+.162*leva+.509*sobe,f*.51+.21*v*cos(passo)+.11*f+.449*sai+.236*bote];
      POSE.ik(A,C,.457,.373,s*.91,.23,-f*.678);
      trecho(D,o,b,A,POSE.J,.457);trecho(D,o,c,POSE.J,C,.373);
      junta(D,o,d,15,C[0],C[1],C[2],s*.237,-sobe*.351);
    }
  }
}
familia(Basilisco,basilisco,[['o2',1.26,1.984,.153]]);
// A lasca no eixo da carroça tem um losango dentro de dois aros. O desenho
// regressa no frontal e nos pivôs da mandíbula. Não há roda nem espiral nova.
const rocha=['3c354b',.18],mica=['84637c',.27],vinho=['563044',.21],basaltoFrio=['252639',.23],
  rebordo=['eec389',.43],fumaca=['b66c75',.31],rosa=['efad99',.28],vidro=['ec6280',.27,.27],
  olho=['ff8331',.26,1.14],fogo=['ffea8d',.26,1.53],patina=['83a3a0',.41];
function selo(F,x,y,z,k){
  F.em(x,y,z,H,0,0,k);
  F.lofa([[-.049,.279],[.018,.298],[.073,.272],[.088,.247],[.102,.221],[.11,.18],[.122,.157],[.133,.124],[.147,.106]],10,
     perfil(rocha,mica,rebordo,patina,basaltoFrio,bronze,rebordo,basaltoFrio));F.sai();
  F.em(x,y,z,0,0,0,k);placa(F,olho,0,0,.152,los(.057,.088),.03);F.sai();
}
const curvaN=[0,1,10,11,12,14,17];
function lasca(){
  const F=new Forma(1390);
  // O aro vazio desliza no chão. O engaste traseiro é a primeira vértebra.
  F.osso(15);
  F.giro([[.703,0],[.954,0],[1.018,.061],[.986,.179],[.871,.242],[.683,.224],[.624,.183],[.639,.051],[.703,0]],18,
    {t0:0,t1:0,cores:(j,i)=>[basaltoFrio,rocha,i%2?mica:vinho,bronze,rocha,patina,basaltoFrio,vinho][j]});
  for(let j=-3;j<=3;j++){
    F.osso(6+j);
    const p=[[-.341,-.012],[-.239,.189],[.012,.282],[.229,.201],[.339,.012],[.218,-.163],[-.201,-.159]];
    placa(F,rocha,0,0,0,p,.184,.19);
    placa(F,fumaca,0,.012,.081,p.map(([x,y])=>[x*.891,y*.89]),.078,.106);
    placa(F,basaltoFrio,0,.019,.122,p.map(([x,y])=>[x*.677,y*.657]),.043,.121);
    if(j===0)selo(F,0,.054,.142,.41);
    else{
      placa(F,rebordo,0,.047,.146,los(.152,.104),.028);
      placa(F,j%2?vidro:sol,0,.052,.164,los(.093,.067),.027);
    }
  }
  for(let j=0;j<7;j++){
    const w=[.291,.278,.254,.263,.294,.321,.35][j];
    F.osso(curvaN[j]).lofa([[-.714,w*.697,w*.738],[-.407,w*.956,w*.889],[-.281,w,w*.924],[.332,w*.968,w*.874],[.711,w*.773,w*.728]],8,
      {e:3.3,cores:(l,i)=>l===1?bronze:l===2?i===7?rebordo:i===0||i===6?fumaca:i%2?rocha:mica:basaltoFrio});
    placa(F,j%2?mica:vidro,0,.046,w*.848,los(w*.61,.278),.037,.184);
  }
  F.osso(2).em(0,0,0,H);
  F.lofa([[-.326,.201,.166],[-.235,.387,.233],[-.112,.489,.307],[.134,.495,.291],[.318,.414,.217],[.528,.338,.149],[.624,.253,.103]],10,
     {e:3.47,cores:(j,i)=>i===9?j===5?mica:basaltoFrio:i===0||i===8?bronze:i===4?mica:j===4?fumaca:j===5?mica:j===1?rocha:vinho});
  F.sai();
  for(const s of [-1,1]){
    F.em(s*.394,.022,-.122,0,s*1.307,-.088);
    selo(F,0,0,0,.986);F.sai();
    // Taças de pedra facetada em volta da pupila.
    F.em(s*.326,.091,.308,-.188,s*.681,s*.227);
    placa(F,basaltoFrio,0,0,0,[[-.214,.011],[-.07,.125],[.193,.117],[.211,.008],[.086,-.101],[-.117,-.091]],.124,.204);
    placa(F,olho,0,0,.082,los(.179,.082),.051);
    placa(F,fogo,0,0,.113,los(.106,.068),.029);
    placa(F,tinta,0,.003,.138,los(.023,.066),.028);
    F.sai();
    F.cor(...rebordo).curva([[s*.109,.179,.431],[s*.299,.213,.371],[s*.473,.259,.195],[s*.627,.352,.036]],[.038,.078,.081,.017],5);
    F.cor(...rocha).curva([[s*.144,.222,.338],[s*.344,.274,.231],[s*.487,.336,.096],[s*.612,.388,-.061]],[.079,.109,.092,.008],5);
    F.em(s*.281,.214,-.041,-.713,0,-.602*s);
    F.lofa([[-.107,.137,.134],[.041,.176,.156],[.142,.151,.147],[.323,.101,.087,0,-.022],[.498,.046,.059,-.064*s,-.133],[.612,.014,.027,-.103*s,-.245]],7,
      {e:2.845,cores:(j,i)=>j===1?rebordo:j===2?i%2?fumaca:mica:j===3?i%2?vidro:rosa:j===4?sol:rocha});F.sai();
    F.em(s*.291,-.108,.471);
    F.lofa([[-.308,.004,.009,0,-.012],[-.184,.047,.055,0,.051],[-.035,.079,.072,0,.038],[.065,.091,.066]],6,perfil(porcelana,rebordo,bronze));F.sai();
    F.em(s*.162,.077,.578,-.411,s*.444,.285*s);placa(F,basaltoFrio,0,0,0,los(.097,.037),.067);F.sai();
    F.em(s*.378,-.034,.139,-.871,0,-s*1.511);
    F.lofa([[-.131,.101,.11],[.002,.137,.15],[.191,.136,.105],[.272,.017,.046]],5,perfil(basaltoFrio,bronze,mica));F.sai();
  }
  F.em(0,.015,.626);
  for(const i of [-1,1])placa(F,basaltoFrio,0,0,0,[[.008*i,-.068],[.179*i,.035],[.116*i,.036],[.008*i,-.005]],.021);
  F.sai();
  F.em(0,.212,.149,-.424);
  placa(F,rocha,0,0,0,[[-.231,.022],[-.164,.231],[0,.338],[.188,.202],[.237,-.005],[0,-.231]],.147,.135);
  selo(F,0,.078,.097,.838);F.sai();
  F.osso(13).em(0,0,0,H);
  F.lofa([[-.161,.23,.097],[.041,.324,.135],[.216,.286,.132],[.412,.208,.103],[.529,.183,.081],[.564,.137,.057]],8,
    {e:3.58,cores:(j,i)=>i===3?tinta:i===2||i===4?bronze:j===1?mica:j===3?rebordo:rocha});
  F.sai();
  placa(F,bronze,0,-.098,.474,los(.146,.124),.066);
  placa(F,vidro,0,-.091,.509,los(.081,.077),.041);
  return F;
}
class Escama extends Duna{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,w,a,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,arco=n==='cetro',fundo=n==='bueiro',grito=n==='rugido';
    const baixo=su(-(e.alto||0)/1.31),nasce=e.est==='entra'?1-su(e.t/.817):0;
    const curva=arco?.935:grito?.044:.144,ondas=grito?sin(32*t)*u:.0;
    // As sete placas se fecham em sequência. O aro de baixo segue apoiado.
    for(let j=-3;j<=3;j++){
      const l=.761*j+.084*sin(t*2.41+a*.23),c=cos(l),s=sin(l);
      const abre=(.037+.141*u+.071*v)*(.5+.5*sin(a+t*5.17-j*1.24));
      junta(D,o,6+j,15,.873*s,.283+abre*.557,.873*c,l,-.991+.418*u+.177*g*u+.126*sin(t*4-j),.053*j,.888,1,1);
    }
    const nx=(.141*w+.087*vira)*(1-u)+u*curva*(g+r-1)+dor*.221;
    const nz=(.109+.131*v+.074*inclina)*(1-u)+u*((grito?.182:fundo?-.093:-.209)+(grito?.281:fundo?.484:1.478)*g-.171*r)-.204*dor-.336*cai;
    const ny=(1.684+.071*w+.128*baixa-.127*v)*(1-u)+(fundo?1.385+.478*g:grito?1.962-.317*g:1.951-.831*g)*u+.035*ondas-.744*cai-.692*nasce-.305*baixo;
    const rot=.11*vira+curva*(g+r-1)*u,inc=.069*inclina+u*(grito?-.241+.204*g:fundo?.19-.311*g:-.116+.284*g)-.218*dor+.164*cai;
    junta(D,o,2,15,nx,ny,nz,rot,inc,gira*.27);
    junta(D,o,13,2,0,-.213,.017,0,.083+.037*w*(1-u)+u*(grito?.733+.062*ondas:.478-.321*g)+.21*dor);
    const p=this.pontos;
    for(let j=0;j<=7;j++){
      const f=j/7,b=1-f;
      p[3*j]=nx*su(f)+.119*sin(PI*f)*sin(a*.9+t*2.11+f*3.46);
      p[3*j+1]=.178+(ny-.169)*(1-b**1.566);
      p[3*j+2]=-.801+(nz+.681)*f**1.622-.209*sin(PI*f)*(1-u*g);
    }
    for(let j=0;j<7;j++){
      const m=j*3,A=p[m+3]-p[m],B=p[m+4]-p[m+1],C=p[m+5]-p[m+2];
      const l=Math.hypot(A,B,C);
      junta(D,o,curvaN[j],15,p[m]+A*.5,p[m+1]+B*.5,p[m+2]+C*.5,0,Math.atan2(C,B),-Math.asin(lim(A/l,-1,1)),1,l,1);
    }
  }
}
familia(Escama,lasca,[['chefe',1.177,2.149,.154]]);
})(window.BT);
