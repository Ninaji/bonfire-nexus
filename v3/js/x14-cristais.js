// X14 · O artefato de Mahrenai imita uma voz e os bichos da estrada.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const {CP,CT,CR,HP,GR,QY}=POSE;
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
function familia(rig,faz,lista){
  const base='x14_'+lista[0][0];
  for(const [k,esc,cab,sobe,cores] of lista){
    const T=TIPOS['x14_'+k];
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
class Camara{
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
    const dur=e.g?.carga||e.dur||e.q?.carga||1;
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
const noite=['1d1338',.12],sombra=['34215c',.24],lilas=['654fc7',.31,.13],violeta=['9465df',.28,.19],
      azul=['3c50ae',.19,.18],gelo=['8ca9ff',.28,.29],luz=['a3ffef',.24,.92],lago=['40cddd',.32,.48],
      lat=['eeac51',.31],ouro=['ffd57f',.36,.21],brasa=['ff823b',.22,1.23],sol=['fff0a2',.15,1.28];
// Mesmo corte em sete faces e ponta deslocada da peça de ensaio da balança.
function lasca(F,h,r,b=.39){
  F.lofa([[0,.41*r,.36*r],[h*.17,.89*r,.73*r],[h*.54,r,.8*r,-r*.06],[h*.78,.72*r,.54*r,r*.14],[h,.0,.0,b*r]],7,
    {meio:0,t1:0,cores:(j,i)=>j===3?i%2?luz:lago:j===0?noite:[lilas,azul,sombra,violeta,lilas,gelo,lago][(i+(j===1?1:0))%7]});
}
function estilhaco(){
  const F=new Forma(1400);
  // Cristais da voz atrás dos dentes, cada um com sua amplitude.
  F.osso(0).em(0,0,-.063,H);
  F.lofa([[-.271,.047,.121],[-.167,.284,.245],[-.051,.433,.343],[.13,.428,.254],[.185,.329,.182]],10,
    {e:2.6,cores:(j,i)=>j===3?noite:j===2?sombra:i%2?lilas:azul});
  F.sai();
  for(let j=-3;j<=3;j++){
    F.osso(6+j).lofa([[-.132,0],[-.082,.036],[.071,.036],[.132,0]],5,
      {t0:0,t1:0,cores:i=>i===1?['ffba55',.19,.53]:['e74c25',.15,.37]});
  }
  for(const s of [-1,1]){
    // Articulações da mandíbula em forma de duas metades de sino.
    F.osso(s===1?2:13);
    F.em(0,0,0,s===1?0:PI,0,0,[1,1,s===1?1:-1]);F.inv=s===-1;
    F.lofa([[-.038,.311,.146,0,.087],[.017,.437,.208,0,.031],[.127,.394,.271,0,-.037],[.226,.285,.197,0,-.079],[.318,.102,.098,0,-.117]],10,
      {e:3.4,cores:(j,i)=>j===0?noite:j===1?i===9?lilas:i%2?azul:sombra:i%3?violeta:gelo});
    for(let i=-2;i<=2;i++){
      const a=Math.abs(i);
      F.em(i*.123,.019+a*.014,.228-a*a*.011,.014,i*.139,i*.12);
      F.lofa([[-.083-(a===1&&s===1?.067:.0),.005,.015,0,.026],[-.034,.055,.054],[.004,.069,.068],[.087+.014*a,.042,.052]],5,
        perfil(['a3ffef',.23,.46],['40cddd',.18,.21],azul));
      F.sai();
    }
    for(let j=-1;j<=1;j++){
      F.em(j*.202,.136,-.034,-.24,0,-.375*j);
      lasca(F,(s===1?.483:.356)-Math.abs(j)*.075,j===0?.168:.133);
      F.sai();
    }
    placa(F,noite,0,.115,.235,los(.126,.089),.045);
    placa(F,lat,0,.115,.263,los(.087,.073),.027);
    placa(F,sol,0,.115,.279,los(.041,.049),.021);
    F.inv=false;F.sai();
    F.osso(s===1?10:11);
    F.em(.395*s,.012,-.073,-.453,0,-s*.838);lasca(F,.368,.117);F.sai();
    F.em(.402*s,-.025,-.081,-.719,0,-s*1.929);lasca(F,.299,.094);F.sai();
    F.em(.464*s,.237,.026,-.189,0,-.265*s);lasca(F,.186,.052);F.sai();
  }
  return F;
}
class Voz extends Camara{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const bruto=!!this.guia.quad,leve=this.tipo==='x14_t0',arco=bruto?.023:leve?.279:.577;
    const nx=(.054*w+.097*vira)*(1-u)+arco*u*(g+r-1);
    const ny=(1.028+.058*w+.117*baixa+.031*sin(a*2)*v)*(1-u)+u*(1.21+(bruto?.31:0)-g*(bruto?.754:.282))-.24*cai;
    const nz=(.116*v+.077*inclina)*(1-u)+u*(-.176+(bruto?1.59:leve?1.365:1.29)*g-.18*r)-.151*dor;
    const abre=.043+.014*sin(t*11.5)+.189*u*(1-g)+.121*dor;
    junta(D,o,0,15,nx,ny,nz,.179*vira*(1-u)+u*arco*(g+r-1),.14*inclina*(1-u)-.269*dor+u*(-.339+g*(bruto?.598:.383)),.327*gira+.066*w+.597*cai);
    junta(D,o,2,0,0,.135+abre*.47,0,0,-abre*.539);
    junta(D,o,13,0,0,-.133-abre*.228,0,0,abre);
    for(let j=-3;j<=3;j++)junta(D,o,j+6,0,j*.077,0,.14-j*j*.002,0,0,0,.732+.138*u*(1-g),(.432+.181*sin(t*10.84+j*1.424))*(1+abre*5.27),1);
    for(const s of [-1,1])junta(D,o,s===1?10:11,0,s*(.053+abre*.396),.034*sin(t*4.36+s),-.048-.117*v-.16*u*g,0,0,s*abre*.351);
  }
}
familia(Voz,estilhaco,[
  ['t0',.846,1.47,-.116],
  ['t2',1.086,1.81,-.166,{'654fc7':'a43686','9465df':'ef76bd','3c50ae':'633877','8ca9ff':'f8a8c4','40cddd':'ff9460','a3ffef':'fff3c6'}],
  ['t5',1.446,1.886,-.22,{'654fc7':'28627b','9465df':'288f9d','3c50ae':'123f69','8ca9ff':'76dbd6','40cddd':'81edde','a3ffef':'d6fff8','ff823b':'ff623c'}]
]);
// Os anéis são partilhados pelos dois trechos vizinhos. Cada vértice de
// uma escama pertence ao seu próprio anel, mesmo quando atravessa uma junta.
const aneis=[0,1,3,4,5,6,7,8,9,10,11,12,14,17];
function tecer(F,raios,achatado,cores){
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

    const k=j+1,c=cores(j,i),a=pt(j,i),b=pt(j,i+1),d=pt(k,i+1),e=pt(k,i);
    liga(c,a,b,d,j,j,k);liga(c,a,d,e,j,k,k);
    if(j<2||j>11||i>4||(i!==1&&i!==3))continue;
    const M=pt(j,i+.5,1.23,-.045);
    const centro=cores(j,11);
    liga(centro,a,M,d,j,j,k);liga(centro,M,b,d,j,j,k);liga(cores(j,12),b,M,a,j,j,j);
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
const areia=['f5dc89',.17],barro=['9e5f31',.17],ocasos=['4d2931',.23],cobre=['f7944f',.16],marfim=['fff4ce',.16,.18],
      faísca=['f23a56',.16,.35],pupila=['180d30'],iris=['4bf6ca',.16,.94],
      pele=[.014,.058,.087,.121,.143,.168,.175,.166,.143,.122,.108,.097,.106,.124];
function murmurante(){
  const F=new Forma(1401);
  tecer(F,pele,.935,(j,i)=>i===7?marfim:i===6||i===8?areia:i===11?j%2?cobre:marfim:i===12?ocasos:
    i===9||i===5?barro:i===0||i===4?j%3===1?ocasos:areia:i===2?j%3===1?cobre:areia:j%3===1?barro:marfim);
  F.osso(2).em(0,0,0,H);
  F.lofa([[-.187,.146,.113],[-.084,.243,.183],[.043,.271,.222],[.211,.218,.193],[.349,.187,.126],[.458,.141,.079],[.476,.114,.051]],9,
    {e:2.81,cores:(j,i)=>i===8?(j===5?areia:ocasos):i===0||i===7?j<3?barro:areia:
      i===1||i===6?j===2?ocasos:cobre:i===3||i===4?j%3?areia:marfim:areia});
  F.sai();
  for(const s of [-1,1]){
    F.em(.205*s,.05,.19,-.247,.81*s,.227*s);
    placa(F,ocasos,0,.005,-.019,los(.161,.123),.091,.14);
    placa(F,pupila,0,.008,.024,los(.136,.094),.079,.16);
    placa(F,iris,0,.007,.064,los(.107,.073),.038,.17);
    placa(F,pupila,s*.021,.005,.086,los(.019,.068),.018);
    placa(F,marfim,-.038*s,.024,.091,los(.017,.021),.011);F.sai();
    F.cor(...barro).curva([[.104*s,.117,.348],[.211*s,.157,.211],[.267*s,.175,.036],[.25*s,.194,-.121]],
      [.031,.064,.053,.009],5,perfil(ocasos,cobre,barro));
    F.cor(...areia).curva([[.099*s,.134,.337],[.195*s,.184,.186],[.239*s,.19,.021],[.25*s,.203,-.122]],
      [.019,.05,.046,.004],5);
    F.cor(...barro).curva([[.202*s,-.044,.147],[.25*s,-.055,.022],[.243*s,-.003,-.105],[.201*s,.065,-.176]],
      [.047,.061,.08,.0],5,perfil(cobre,barro,areia));
    F.em(.091*s,.055,.453,-.494,.277*s,.195*s);
    placa(F,ocasos,0,0,0,los(.031,.017),.042);F.sai();
    F.cor(...marfim).curva([[.151*s,-.046,.334],[.171*s,-.155,.375],[.155*s,-.248,.354]],
      [.043,.032,.004],6);
  }
  F.em(0,.188,.119,-.864);
  placa(F,barro,0,0,0,los(.101,.168),.044);placa(F,areia,0,.005,.024,los(.082,.133),.021);
  placa(F,iris,0,.004,.04,los(.049,.091),.023);
  F.sai();
  // Língua bífida com articulação própria. Recolhe antes do bote e do disparo.
  F.osso(16).cor(...faísca).curva([[0,0,0],[0,.01,.097],[0,-.03,.172]],[.021,.021,.014],5);
  for(const s of [-1,1])F.curva([[0,-.029,.169],[.057*s,-.048,.239],[.101*s,-.013,.291]],[.014,.011,.0],5);
  F.osso(13).em(0,0,0,H);
  F.lofa([[-.093,.124,.069],[.088,.186,.086],[.321,.117,.057],[.401,.095,.036],[.417,.043,.015]],8,
    {e:3.04,cores:(j,i)=>i===3||i===4?ocasos:i===2||i===5?barro:marfim});
  F.sai();
  return apoio(F,pele);
}
class Murmurio extends Camara{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,q,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const tiro=!!e.q?.longe,muro=!!e.q?.escudo,n=e.g?.id,eco=n==='rugido',merg=n==='bueiro',setor=n==='cetro';
    const b=tiro?u*(1-su((q-.012)/.166)):u;
    const arco=tiro?0:muro?.371:setor?.821:.135,recuo=eco?.124:merg?.305:muro?.989:e.of?1.138:1.861;
    const nx=(.123*w+.044*vira)*(1-b)+.18*dor+arco*b*(g+r-1);
    const ny=(1.281+.06*w+.067*baixa-.262*v)*(1-b)+(tiro?1.444:eco?1.64-.331*g:merg?1.14+.321*g:1.52-.64*g)*b-.751*cai+.148*dor;
    const nz=(.293+.181*v+.052*inclina)*(1-b)+b*(tiro?.231:merg?-.024+.48*g:.089+recuo*g-.157*r)-.143*dor+.188*cai;
    const ang=(.127*vira+.136*w)*(1-b)+arco*b*(g+r-1);
    const inc=(.162+.053*inclina)*(1-b)-.217*dor+(tiro?0:b*(-.285+.338*g+.095*r));
    junta(D,o,2,15,nx,ny,nz,ang,inc,(.341*gira+.027*w)*(1-b));
    junta(D,o,13,2,0,-.161,.023,0,.073+.029*w*(1-b)+.159*dor+b*(tiro?.48:eco?.737+.053*sin(t*29):.493-.423*g));
    junta(D,o,16,2,0,-.096,.339,0,.073*sin(t*18),0,1,1,(.987+.475*sin(t*4.564+w))*(1-b)+.06);
    const p=this.pontos;
    for(let j=0;j<14;j++){
      const f=Math.max(0,(j-6)/7),m=Math.max(0,(6-j)/6);
      p[j*3]=nx*su(f)+(.31+.068*v)*sin(a+1.427*t+j*.801)*(1-f)**1.74-.091*sin(PI*2*f);
      p[j*3+1]=.139+(ny-.207)*su(f);
      p[j*3+2]=-.22-1.65*m+(nz+.161)*f+.241*sin(PI*2*f)*(1-b*g)+.426*m*g*b;
    }
    coluna(D,o,p,pele);
  }
}
familia(Murmurio,murmurante,[
  ['t1',1,1.412,.006],
  ['t3',1,1.412,.006,{'f5dc89':'a0f4c9','9e5f31':'247384','4d2931':'123560','f7944f':'38c9bd','4bf6ca':'ffc64e'}],
  ['t4',1.123,1.594,.012,{'f5dc89':'ffa766','9e5f31':'a53342','4d2931':'481e37','f7944f':'d96138','4bf6ca':'ffe077'}],
  ['o1',1.315,1.681,.007,{'f5dc89':'8498ed','fff4ce':'c0ffff','9e5f31':'654fc7','4d2931':'282157','f7944f':'40cddd','4bf6ca':'ff912c'}]
]);
// O corpo preto do animal do Pregão vira vidro azul-escuro. As pontas
// de âmbar e a lâmina sobre a cauda pertencem só à imitação da Câmara.
const casco=['192543',.37],tinta=['13112c'],anil=['343686',.41],cobalto=['3d56b8',.33],jade=['1596a1',.31,.18];
const patasF=[-1,1].flatMap((s,i)=>[0,1,2,3].map(j=>[s,3+i*4+j,j-1.5]));
function escorpiao(){
  const F=new Forma(1402);
  F.osso(0).em(0,0,0,H);
  F.lofa([[-.687,.137,.115],[-.504,.312,.159],[-.154,.404,.192],[.153,.366,.215],[.323,.266,.198]],10,
    {e:3.528,cores:(j,i)=>i===4?cobalto:i===3||i===5?anil:casco});F.sai();
  for(let j=0;j<4;j++){
    F.em(0,.084+.021*j,-.525+.187*j,H+.162);
    const w=[.282,.369,.421,.402][j];
    F.lofa([[-.138,w*.79,.086],[-.097,w,.132],[.009,w,.136],[.078,w*.83,.097]],8,
      {e:3.683,cores:(l,i)=>l===0?jade:l===2?casco:i===3?lilas:i%2?anil:cobalto});
    F.sai();
  }
  F.osso(2).lofa([[-.183,.178,.206],[-.097,.267,.317],[.093,.349,.294],[.241,.242,.187],[.277,.124,.106]],10,
    {e:2.771,cores:(j,i)=>j===2?i%2?cobalto:anil:j===3?lilas:casco});
  for(const s of [-1,1]){
    F.em(s*.176,.079,.254,-.234,s*.446,s*.277);
    placa(F,tinta,0,.015,0,los(.163,.112),.094);placa(F,brasa,0,.004,.05,los(.116,.063),.042);
    placa(F,sol,0,.004,.076,los(.067,.038),.022);F.sai();
    F.em(s*.128,.185,.198,-.434,s*.268);
    placa(F,lat,0,.012,.014,los(.046,.044),.039);F.sai();
    F.cor(...jade).curva([[s*.041,.097,.295],[s*.162,.162,.267],[s*.329,.214,.186],[s*.411,.248,.072]],[.039,.064,.059,.0],5);
    F.cor(...jade).curva([[s*.164,-.069,.191],[s*.146,-.094,.344],[s*.086,-.177,.372],[s*.041,-.199,.342]],
      [.099,.09,.06,.0],6,perfil(anil,lat,ouro));
    F.em(s*.219,.165,-.046,-.533,0,-s*.621);lasca(F,.253,.096);F.sai();
  }
  placa(F,lago,0,.117,.296,los(.048,.084),.036);
  for(const [s,b,j] of patasF){
    F.osso(b);
    const l=.809-Math.abs(j)*.056,z=j*.089-.044;
    F.curva([[s*.208,.013,0],[s*.423,.037,z*.536],[s*.542,.117,z],[s*.631,.11,z*1.365],
      [s*(l-.037),-.131,z*1.77],[s*l,-.304,z*2.097],[s*(l+.057),-.391,z*2.138]],
      [.051,.052,.067,.056,.052,.041,0],6,perfil(casco,anil,jade,cobalto,casco,lat));
  }
  for(const s of [-1,1]){
    F.osso(0).curva([[s*.232,.067,.135],[s*.461,.073,.249],[s*.497,.069,.397]],[.122,.127,.093],7,perfil(casco,anil));
    F.osso(s===-1?13:14);
    F.curva([[0,0,0],[s*.223,.032,.149],[s*.288,.01,.324],[s*.281,0,.441]],
      [.082,.109,.108,.084],7,perfil(casco,anil,lat));
    F.em(.281*s,.019,.489,H);
    F.lofa([[-.18,.117,.104],[-.06,.191,.147],[.055,.211,.174],[.182,.165,.118,.031*s],[.338,.091,.063,.011*s],[.466,0,0,-.117*s,-.008]],8,
      {e:2.73,t1:0,cores:(j,i)=>j===4?lago:j===3?jade:j===2?anil:i%2?cobalto:lilas});
    F.sai();
    F.em(.292*s,.181,.481,-1.486);placa(F,ouro,0,0,0,los(.079,.116),.034);F.sai();
    F.osso(s===-1?11:12);
    F.curva([[0,0,0],[-.101*s,.009,.11],[-.113*s,-.011,.239],[-.008*s,0,.393]],
      [.108,.085,.069,.0],6,perfil(casco,lat,ouro));
  }
  for(const b of [1,16]){
    F.osso(b);
    for(let j=0;j<3;j++){
      const r=(b===1?.166:.145)-.011*j;
      F.em(0,j/3,0);
      F.lofa([[-.063,.109],[.002,r*.842],[.112,r],[.298,r*.964],[.381,r*.755]],8,
        {cores:(q,i)=>q===0?casco:q===1?j===1?lat:jade:i%2?anil:cobalto});F.sai();
    }
  }
  F.osso(17);
  F.lofa([[-.095,.083],[.083,.149],[.217,.195],[.411,.171],[.583,.082],[.642,.066]],7,
    {cores:(j,i)=>j===0?jade:j===3?lat:j===4?anil:i%2?lilas:violeta});
  F.curva([[0,.538,0],[0,.697,.056],[0,.825,.072],[0,1,0]],[.098,.079,.057,0],7,perfil(brasa,ouro,sol));
  return F;
}
// Liga dois pontos por uma peça de comprimento nominal um.
function elo(D,o,b,ax,ay,az,cx,cy,cz,l=1){
  const x=cx-ax,y=cy-ay,z=cz-az;
  junta(D,o,b,15,ax,ay,az,Math.atan2(x,z),Math.atan2(Math.hypot(x,z),y),0,1,Math.hypot(x,y,z)/l,1);
}
class Ferrao extends Camara{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,q,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,tiro=n==='facas',bomba=n==='fumaca',sai=tiro||bomba,corre=n==='risco3';
    const h=.391+.029*w+.066*baixa+.013*v*sin(a*2)-.078*cai,fr=.025*inclina+.078*u*g-.078*dor;
    junta(D,o,0,15,0,h,fr,.112*vira,.082*inclina,.137*gira);
    junta(D,o,2,0,0,.052,.287,.236*vira,-.06+.155*u*g-.313*dor,.131*gira);
    for(const [s,b,j] of patasF){
      const passo=a+(j+1.5)*PI+(s===1?PI:0),leva=Math.max(0,sin(passo))*v;
      junta(D,o,b,15,0,h,fr-.125+j*.155,-s*.063*v*cos(passo),0,0,1,(h-.132*leva)/.391,1);
    }
    for(const s of [-1,1]){
      const b=s===-1?13:14,ataque=!sai&&(corre||n==='costas'||s===(n==='risco'?-1:1)),golpe=ataque?u:0;
      const abre=golpe*(1-g);
      junta(D,o,b,15,s*.497,h+.069+golpe*.057,.397+fr,s*(.075+.452*abre-.123*g*golpe+.22*u*(sai?1:0)),
        -.041-.611*abre+.227*golpe*g+.154*cai+.033*w+.059*v*sin(a+s),s*.692);
      junta(D,o,b-2,b,.119*s,.016,.446,s*(-.203-.361*abre+.394*g*golpe),0,0);
    }
    const l=sai?u*(1-su((q-.019)/.226)):0,ataque=u*g*(corre||n==='costas'?1:0);
    const px=.161*sin(t*2.719+a*.236)*(1-l),py=1.061+.073*w+.161*u-.219*ataque-.362*cai;
    const ty=(1.529+.058*w+.136*u-.309*ataque-.417*cai)*(1-l)+(tiro?1.294:1.578)*l;
    const tz=(-.146-.061*w+.418*ataque)*(1-l)+(tiro?.067:-.083)*l;
    elo(D,o,1,0,h,-.541+fr,px,py,-.783);
    elo(D,o,16,px,py,-.783,px*.646,ty,tz);
    elo(D,o,17,px*.646,ty,tz,px*.298,(1.166+.047*w-.437*ataque-.356*cai)*(1-l)+(tiro?1.15:1.53)*l/this.m.esc,
      (.286+.117*u+.357*ataque)*(1-l)+(tiro?.7:.48)*l/this.m.esc);
  }
}
familia(Ferrao,escorpiao,[['o2',1.194,2.042,.092]]);
// Leão de Cristal. As placas longas da juba apontam para a garupa e
// deixam livre a boca, que acompanha o salto, a pisada e o recuo.
const patas=[[3,4,13,-1,1],[5,6,14,1,1],[7,8,9,-1,-1],[10,11,12,1,-1]];
function leao(){
  const F=new Forma(1403);
  F.osso(0).em(0,0,0,H);
  F.lofa([[-.956,.161,.209],[-.751,.372,.358],[-.516,.389,.383],[-.175,.313,.302],[.215,.372,.36],[.529,.462,.468],[.81,.347,.372],[.956,.198,.185]],10,
    {e:2.82,cores:(j,i)=>i===9?gelo:i===0||i===8?azul:i===4?anil:i===3||i===5?cobalto:j%3?lilas:violeta});
  F.sai();
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      F.em(s*(.365-.022*i),.137,.224-.196*i,-.615,s*H,s*-.522);
      placa(F,i===0?lago:anil,0,0,0,los(.088,.232),.092,.212);F.sai();
    }
  }
  F.osso(1).curva([[0,0,0],[.05,-.123,-.219],[.161,-.33,-.378],[.285,-.419,-.536]],
    [.121,.089,.066,.055],7,perfil(lilas,azul,gelo));
  F.osso(17).curva([[0,0,0],[.133,.017,-.124],[.271,.126,-.178],[.297,.257,-.184]],
    [.064,.049,.056,.07],7,perfil(azul,cobalto,lat));
  F.em(.297,.238,-.188,.23,0,.137);lasca(F,.427,.141);F.sai();
  for(const [b,c,d,s,f] of patas){
    const frente=f===1;
    F.osso(b);
    F.lofa([[-.21,.107,.095],[-.094,.191,.194],[.117,.232,.219],[.413,.183,.156],[.574,.147,.141],[.671,.111,.089]],8,
      {e:2.822,cores:(j,i)=>j===4?anil:j===3?cobalto:i%3?lilas:violeta});
    F.osso(c);
    F.lofa([[-.091,.104,.118],[.068,.155,.151],[.219,.126,.131],[.321,.143,.141],[.411,.159,.154],[.506,.092,.094]],8,
      {e:3.181,cores:(j,i)=>j===2?anil:j===3?frente?lago:jade:i%2?lilas:cobalto});
    F.osso(d).em(0,0,0,0,0,0,frente?1:.786);
    F.lofa([[-.139,.17,.16],[-.091,.211,.211],[.046,.213,.22],[.112,.183,.167],[.181,.087,.083]],9,
      {e:3.54,cores:(j,i)=>j===0?casco:j===1?anil:j===2?azul:violeta});
    for(let j=-1;j<=1;j++){
      F.em(.148*j,-.001,.177-.035*Math.abs(j),0,.195*j);
      F.lofa([[-.127,.057,.083],[-.096,.09,.131],[.034,.081,.119],[.081,.037,.065]],7,perfil(casco,azul,gelo));
      F.curva([[0,-.027,.071],[0,-.058,.137],[0,-.108,.204]],[.053,.045,.0],5,perfil(lago,luz));F.sai();
    }
    F.sai();
  }
  F.osso(2);
  // Duas fileiras radiais. A segunda, de lascas de vidro, pega a luz
  // nas laterais. O corte segue a mesma assimetria da peça do poço.
  for(let i=0;i<12;i++){
    const a=2*PI*i/12,f=cos(a),w=.245-(f<-.3?.043:0);
    F.em(-sin(a)*.261,f*.263,-.043,-.71,0,a);
    F.lofa([[-.161,.176,.154],[.08,w,.272],[.284,w*.943,.212],[.443,w*.726,.152],[.622+.069*f,.0,.0,.063,-.027]],7,
      {e:2.81,t1:0,cores:(j,k)=>j===0?noite:j===1?k%2?anil:sombra:j===2?k%2?lilas:violeta:k%2?gelo:lago});
    F.sai();
    F.em(-sin(a+.259)*.298,cos(a+.259)*.273,.121,0,0,a+.259);
    F.em(0,0,0,-.957);lasca(F,.49+.09*f,.188);F.sai().sai();
  }
  F.lofa([[-.291,.162,.164,0,.135],[-.172,.353,.302,0,.084],[.073,.427,.314,0,.075],[.264,.384,.251,0,.054],[.374,.217,.192,0,.045]],10,
    {e:3.163,cores:(j,i)=>j===0?anil:i===9?gelo:i===0||i===8?lilas:j===2?azul:cobalto});
  for(const s of [-1,1]){
    F.em(.313*s,.277,.094,-.127,.169*s,-.455*s);
    const ore=[[-.151,.054],[-.099,.201],[0,.238],[.112,.216],[.164,.091],[.101,-.063],[-.118,-.044]];
    placa(F,anil,0,0,0,ore,.154,.136);placa(F,jade,0,.046,.089,ore.map(([x,y])=>[x*.623,y*.656]),.037);F.sai();
    F.em(.219*s,.071,.346,-.114,.519*s,.296*s);
    placa(F,noite,0,0,.009,los(.198,.104),.095);
    placa(F,brasa,0,-.004,.066,los(.143,.068),.052);
    placa(F,sol,0,-.005,.094,los(.085,.054),.018);
    placa(F,tinta,0,0,.108,los(.013,.042),.015);F.sai();
    F.curva([[.034*s,.098,.381],[.212*s,.169,.361],[.417*s,.215,.209]],
      [.049,.084,.012],6,perfil(anil,lago));
    F.em(s*.154,-.129,.407,.096,-.16*s);
    F.lofa([[-.124,.079,.091],[-.067,.154,.153],[.015,.163,.154],[.099,.097,.085]],8,perfil(azul,gelo,luz));
    F.sai();
    F.curva([[s*.184,-.156,.448],[s*.194,-.249,.468],[s*.17,-.356,.41]],[.057,.039,0],6,perfil(ouro,marfim));
    for(let j=0;j<3;j++){
       F.em(.302*s,-.037-j*.093,.173,-.91,.286*s,-s*(1.743+j*.204));
       lasca(F,.276-j*.043,.091);F.sai();
    }
  }
  F.em(0,.259,.327,-.353);
  placa(F,noite,0,0,0,los(.11,.138),.071);placa(F,lat,0,0,.04,los(.087,.117),.042);placa(F,luz,0,0,.074,los(.05,.078),.036);F.sai();
  F.em(0,-.055,.518,-.16);
  placa(F,tinta,0,0,0,[[-.143,.024],[-.106,.069],[.106,.069],[.143,.024],[.031,-.081],[-.031,-.081]],.132,.216);
  placa(F,anil,0,.039,.069,los(.074,.015),.008);F.sai();
  F.osso(16).em(0,0,0,H).lofa([[-.154,.126,.071],[.058,.227,.131],[.279,.215,.097],[.351,.14,.071]],9,
    {e:3.326,cores:(j,i)=>i===4||i===3||i===5?tinta:i===8?lilas:gelo});
  F.sai();
  F.em(0,-.091,.135,.2,0,PI);lasca(F,.227,.103);F.sai();
  return F;
}
class Juba extends Camara{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,varre=n==='varrida',salta=n==='salto',pisa=n==='pisada';
    const sal=salta?lim((e.alto||0)/3,0,1):0,abre=u*(1-g),soca=u*g;
    const h=1.048+.042*w+.056*baixa+.034*v*sin(a*2)+.156*abre-.079*soca-.219*cai;
    const z0=.03*inclina+.063*soca-.053*dor,y0=.117*vira+(varre?.224*u*(r+g-1):0);
    junta(D,o,0,15,0,h,z0,y0,.099*inclina-.197*abre+.146*soca,.112*gira);
    junta(D,o,1,0,0,.061,-.83,.547*sin(2.8*t+a),.146*v-.313*cai);
    junta(D,o,17,1,.283,-.419,-.536,.65*sin(t*3.457+a+1.036),.087*v);
    junta(D,o,2,0,0,.309+.046*w+.118*abre+.097*soca,.791+.092*soca,.157*vira,.038-.161*abre-.113*dor,.169*gira);
    junta(D,o,16,2,0,-.225,.134,0,.039+.047*w+.471*abre+.191*dor+.116*soca);
    for(const [b,c,d,s,f] of patas){
      const passo=a+(s*f<0?PI:0),leva=Math.max(0,-sin(passo))*v;
      const usa=f>0&&(pisa||salta||s===-1),ergue=usa?abre:0,chega=usa?soca*(1-.53*r):0;
      const V=varre&&usa;
      const A=[.29*s+sin(y0)*f*.48,h+.014+(abre*.198-soca*.129)*f,z0+.547*f];
      const C=[s*(.425+.102*leva+.316*ergue+.206*chega)+(V?.121*(r+g-1)-.118*chega*u:0),
        (f>0?.139:.139*.786)+.174*leva+.196*sal+.727*ergue+(V?.297*chega:0),
        f*.584+.218*v*cos(passo)+.179*ergue+.584*chega];
      POSE.ik(A,C,.564,.491,s*.48,.117,-f*.912);
      elo(D,o,b,...A,...POSE.J,.564);elo(D,o,c,...POSE.J,...C,.491);
      junta(D,o,d,15,...C,s*.131,-.412*ergue-.268*leva);
    }
  }
}
familia(Juba,leao,[['o3',1.281,1.924,.081]]);
// A batida dos dois cortes em setor acontece antes da corrida. O risco
// vai da pinça ao lado atingido dentro da área avisada. As três lascas e
// o filete usam lotes temporários do palco e não precisam de novo material.
const evento=B.TOM.x14.ev,batida=evento.batida;
evento.batida=function(ev,b,h){
  batida.call(this,ev,b,h);
  const {e,g,v}=ev;
  if(e.tipo!=='x14_o2'||(g.id!=='risco'&&g.id!=='risco2'))return;
  const s=sin(v.yaw),c=cos(v.yaw),dx=h.x-v.x,dz=h.z-v.z;
  const a=Math.atan2(c*dx-s*dz,s*dx+c*dz),l=v.medida*PI/180-.072;
  const ang=v.yaw+lim(a,-l,l),raio=v.raio-.149;
  const lateral=(g.id==='risco'?-.823:.823)*(e.esc||1),avanco=1.472*(e.esc||1);
  const X=v.x+avanco*s+lateral*c,Z=v.z+avanco*c-lateral*s;
  const tx=v.x+sin(ang)*raio-X,tz=v.z+cos(ang)*raio-Z,Y=e.y+.571,ef=this.ef;
  ef.corte([X,Y,Z],[tx,.297,tz],[0,1,0],0,0,.273,.892,.131,'41dfe9',1.34,1);
  ef.cC.array[ef.iC*4+3]-=.035;
  for(const t of [.356,.691,1])ef.p(4,X+t*tx,Y+.297*t,Z+t*tz,0,.26,0,.095,.133,t===1?'b7faff':'6fbbff',0,0,e.y,1.86);
};
// O Poço de Cristal. Um único corte quebrado separa as duas metades.
// Visto de perfil, o veio incandescente também atravessa o cristal.
const breu=['13142a',.28],umbra=['26163c',.25],pedra=['412460',.32],vinho=['8c3066',.36],carmim=['ec536b',.22,.29];
function nucleo(F,s){
  // Sete arestas, iguais às do corte que a balança está medindo.
  const aresta=[-.109,.096,-.061,.092,.031,-.117,.087],aneis=[];
  for(const [y,r,k] of [[0,.38,0],[.079,.406,0],[.333,.31,.087],[.479,.176,.124],[.649,0,.167]]){
    const anel=[];
    for(let i=0;i<7;i++){
      const a=2*PI*i/7;
      anel.push([k*s+r*sin(a),s*y+(y<.094?aresta[i]:0),r*.829*cos(a)]);
    }
    aneis.push(anel);
  }
  F.inv=s===-1;
  F.pele(aneis,{t1:0,cores:(j,i)=>j===0?brasa:j===3?s>0?luz:lago:
    (j===2?[gelo,azul,violeta,lilas,azul,gelo,lago]:[lilas,cobalto,sombra,lilas,azul,violeta,lago])[i]});
  F.inv=false;
}
function aberracao(){
  const F=new Forma(1414);
  F.osso(2);nucleo(F,1);
  F.osso(1);nucleo(F,-1);
  F.osso(16).lofa([[-.184,.141],[-.143,.271],[.013,.338],[.145,.277],[.186,.105]],7,
    {meio:0,cores:(j,i)=>j===0||j===3?vinho:i%3?sol:brasa});
  for(let j=0;j<10;j++){
    F.osso(j+3);
    // Cada bloco guarda uma faixa vazia entre a lapidação e o veio.
    const m=j%2?1:-1,d=j===0||j===5;
    F.lofa([[-.091,.141,.183],[-.032,.213,.292],[.127,.254,.323],[.269,.235,.173,.05*m,-.074],
      [.427+(d?.124:0),.102,.094,.135*m,-.143],[.536+(d?.193:0),0,0,.257*m,-.248]],7,
      {t1:0,e:2.51,cores:(i,k)=>i===0?vinho:i===1?k%2?pedra:umbra:i===2?k===6?umbra:breu:i===3?umbra:k===6?carmim:pedra});
    F.em(0,.067,.293,-.162);
    placa(F,breu,0,.014,0,los(.122,.193),.069);
    placa(F,j%2?lat:vinho,0,.017,.044,los(.09,.136),.033);
    placa(F,j%2?sol:carmim,0,.017,.066,los(.054,.081),.022);F.sai();
    if(d){
      for(const s of [-1,1]){
        F.em(.113*s,.189,.011,-.37,0,-s*.486);
        lasca(F,.352,.107);F.sai();
      }
    }
  }
  // Duas asas de sombra formam leques de arestas independentes. O lado
  // da investida abre primeiro e torna a fechar quando o golpe termina.
  for(const s of [-1,1]){
    F.osso(s===-1?13:14);
    for(let j=-1;j<=1;j++){
      F.em(s*.073,j*.177,-.054,0,0,s*(.537*j-.129));
      F.curva([[0,0,0],[s*.167,0,.038],[s*.342,.091,.036],[s*.507,.281,-.014],[s*.724,.474,-.209],[s*.895,.701,-.424]],
        [.064,.151,.169,.141,.083,0],7,{ach:1.234,cores:(l,i)=>l===0?vinho:i%3?breu:i%2?pedra:umbra});
      F.curva([[s*.096,-.048,.121],[s*.311,.046,.191],[s*.487,.216,.105],[s*.691,.442,-.114],[s*.897,.708,-.417]],
        [.012,.052,.061,.047,0],5,perfil(vinho,carmim,brasa,ouro));
      F.em(s*.289,.121,-.008,-.979,0,-s*.455);lasca(F,.391,.119);F.sai();
      F.sai();
    }
    F.em(0,0,.063,H);
    F.lofa([[-.209,.106],[-.045,.26],[.057,.249],[.13,.226],[.17,.154],[.212,.109]],8,perfil(breu,umbra,vinho,lat,breu));F.sai();
    placa(F,carmim,0,0,.287,los(.101,.146),.066);placa(F,sol,0,0,.327,los(.041,.089),.043);
  }
  return F;
}
class Poco extends Camara{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,danca=n==='danca',chuva=n==='fitas',fase=e.est==='fase',entra=e.est==='entra';
    const aviso=u*(1-g),bate=u*g,recolhe=(1-cai*.61)*(entra?.631+.369*su(e.t/.751):1);
    const y0=1.815+.061*w+.067*baixa+.073*v*sin(a*2)+.211*aviso-.054*bate-.961*cai;
    junta(D,o,0,15,.054*vira,y0,.063*inclina-.149*dor,.114*vira,.031*inclina-.13*dor,.073*gira,recolhe,recolhe,recolhe);
    const pulso=.012*sin(t*7.57)+.038+.064*aviso+.029*bate+(fase?.059:0);
    junta(D,o,2,0,0,pulso,.325,.081*w,.041*w,.046*w,1,.861,1);
    junta(D,o,1,0,0,-pulso,.325,.081*w,.041*w,.046*w,1,.861,1);
    junta(D,o,16,0,0,0,.325,t*2.591,0,0,1,1+pulso*2,1);
    const anel=.062*sin(t*1.611)+.077*vira+(danca?u*.66*(g+r-1):0);
    for(let i=0;i<10;i++){
      const ang=i*PI*.2+anel,abre=.804+.019*sin(t*2.96-i*1.256)+.119*aviso+.027*bate+.078*dor;
      junta(D,o,3+i,0,-sin(ang)*abre,cos(ang)*abre,.031*sin(t*2.173+i),0,0,ang);
    }
    for(const s of [-1,1]){
      const golpe=!(danca||chuva)&&s===(n==='leque'?-1:1),carga=golpe?aviso:0,passa=golpe?bate:0;
      const cx=(1.743+.086*v+.044*w+.285*aviso-1.116*passa+.176*r*passa)*s;
      const cy=.076*sin(t*3.29+s)+.446*carga-.253*passa+(chuva?.814*aviso-.165*bate:0);
      const cz=-.102-.061*v-.307*carga+1.66*passa+.343*aviso*(chuva?1:0);
      junta(D,o,s<0?13:14,0,cx,cy,cz,-s*(.082+.244*carga+.819*passa),-.121+(.362*g-.179)*u,
        s*(-.463+.139*w+.736*carga-.548*passa+(chuva?.52*aviso-.388*bate:0)));
    }
  }
}
familia(Poco,aberracao,[['chefe',1,2.743,.029]]);
})(window.BT);
