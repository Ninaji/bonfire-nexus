// X16 • As lentes da armada. PROPOSTA de arte para Zahrak.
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
class Forja{
  constructor(id,k,corpo){
    const origem=(B.TROPAS[k]||B.OFICIAIS[k]).modelo;
    this.guia=new B.Boneco(id,origem);
    this.T=TIPOS[k];this.tipo=k;this.corpo=corpo||k;this.m=this.T.m;
    this.sem=this.guia.sem;this.off=-1;this.C=this.guia.C;
    this.P=this.guia.P;
  }
  atualiza(dt,e,t){this.guia.atualiza(dt,e,t)}
  ponto(...args){return B.Boneco.prototype.ponto.apply(this,args)}
  raiz(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const v=k*this.m.esc,ang=yaw,c=cos(ang)*v,s=sin(ang)*v,i=o+180;
    D[i]=c;D[i+1]=0;D[i+2]=s;D[i+3]=x;
    D[i+4]=0;D[i+5]=v;D[i+6]=0;D[i+7]=y;
    D[i+8]=-s;D[i+9]=0;D[i+10]=c;D[i+11]=z;
    const P=this.P,quad=this.guia.quad,car=e.est==='carrega',bate=(e.est==='bate'||e.est==='sopra'),rec=e.est==='recupera';
    const dur=e.g?.carga||e.dur||e.q?.carga||1;
    const q=car?Math.min(-.008,e.t-dur):bate?e.t:rec?e.t+(e.of?(e.g.dura||.16):0):-.3;
    const u=car?su(e.t/(dur*.61)):bate?1:rec?1-su(e.t/(e.of?e.g.rec*.91:e.q?.firme?.64:.41)):0;
    const golpe=lim(1+q/.169,0,1)**(q<0?(e.of?2.25:2.76):1),r=su((q-.01)/.142);
    return {u,g:golpe,q,r,v:lim(Math.hypot(e.vx||0,e.vz||0)/5,0,1),
      a:this.guia.fase,w:sin(2.93*t+this.sem*8),
      baixa:quad?P[0]:P[QY],vira:quad?P[6]+P[10]:P[CT],inclina:quad?-P[11]:P[CP],gira:quad?P[3]:P[CR],
      cai:['cai','quebrado','caido'].includes(e.est)?su(e.t/.38):0,
      dor:e.est==='tonto'?1-su(e.t/(e.tt||.4)):0};
  }
}
// Segmento de manga. As pontas locais (0,0,0) e (0,1,0) são as juntas.
function entre(D,o,id,mae,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,z);
  junta(D,o,id,mae,...a,Math.atan2(x,z),Math.atan2(h,y),0,1,Math.hypot(y,h),1);
}

const ferro=['202136',.45],aco=['3f465a',.49],bronze=['c5763c',.59],latão=['fcba53',.64,.09],
  castanho=['7b3c2b',.43],zinabre=['167676',.34],verde=['64d9be',.27,.19],vidro=['5ffde1',.18,.46],
  noite=['131125',.21],alvo=['fffabf',.08,1.74],fogo=['ff791e',.05,1.13],magma=['ef4216',.1,.69],sol=['ffd55a',.1,1.13];
const botao=(F,x,y,z,c,r=.024)=>F.em(x,y,z,H).cor(...c).lofa([[-.017,r],[.011,r],[.019,r*.61]],6,{t0:0}).sai();
function lente(F,x,y,z,r,c){
  F.em(x,y,z,H,0,0,r).lofa([[-.44,.844],[-.21,1],[.01,.988],[.075,.84],[.10,.746],[.26,.488],[.313,.054]],
  10,perfil(castanho,latão,bronze,noite,c,c)).sai();
  if(c===vidro){
    F.em(x,y,z,H,0,0,r).lofa([[.214,.44],[.344,.392],[.408,.216],[.432,.01]],8,perfil(noite,noite,vidro)).sai();
    botao(F,x-r*.31,y+r*.345,z+r*.274,alvo,r*.134);
  }else botao(F,x-r*.208,y+r*.245,z+r*.261,alvo,r*.173);
}
// O cotovelo mostra o rolete entre as duas arruelas. O braço direito prende
// a chave pela espiga. O esquerdo recolhe a linha com uma pinça de dois dedos.
function automato(){
  const F=new Forma(1600);
  F.osso(0).lofa([[-.133,.186,.13],[-.044,.252,.173],[.018,.24,.164],[.069,.164,.133],[.146,.17,.142]],8,perfil(ferro,bronze,latão,zinabre));
  F.osso(1).lofa([[-.028,.151,.124],[.046,.216,.164],[.151,.278,.22],[.207,.269,.21],[.278,.339,.253],[.407,.339,.238],[.49,.258,.21],[.548,.177,.165]],
    8,perfil(aco,ferro,zinabre,castanho,bronze,latão,zinabre));
  F.dois(s=>{
    placa(F,bronze,s*.135,.287,.206,[[s*.142,.118],[s*.146,-.006],[s*.048,-.122],[-s*.055,-.166],[-s*.116,.13]],.088,.142);
    botao(F,s*.207,.327,.25,latão);
    F.cor(...castanho).curva([[s*.142,.193,-.106],[s*.194,.241,-.274],[s*.206,.469,-.264],[s*.143,.531,-.122]],.043,6);
  });
  lente(F,0,.263,.263,.123,fogo);
  F.em(0,.289,-.175,-H).lofa([[0,.121],[.083,.167],[.126,.155],[.138,.109]],8,perfil(ferro,bronze,zinabre)).sai();
  F.osso(2).em(0,.013,.039,-.059);
  F.lofa([[-.032,.139,.13],[.064,.193,.185],[.117,.205,.204],[.21,.231,.224],[.249,.254,.241],[.29,.246,.225],[.378,.17,.168],[.411,.085,.086]],10,
    perfil(ferro,bronze,noite,castanho,latão,bronze,latão));
  F.em(0,.343,-.051,-.267).lofa([[0,.102,.123],[.076,.086,.096],[.096,.065,.088],[.136,.052,.073]],8,perfil(zinabre,verde,zinabre)).sai();
  F.dois(s=>{
    F.em(.162*s,.159,.018,0,0,-s*H).lofa([[0,.124],[.075,.117],[.106,.095],[.124,.065],[.131,.039]],8,perfil(zinabre,latão,castanho,verde)).sai();
    placa(F,latão,s*.088,.063,.172,[[s*.071,.045],[s*.044,-.046],[-s*.036,-.05],[-s*.063,.04]],.066,.16);
  });
  lente(F,0,.174,.227,.142,vidro);
  F.sai();
  F.dois(s=>{
    const a=s<0?3:6,p=s<0?9:11;
    F.osso(p).lofa([[-.07,.085],[.206,.123],[.642,.104],[.847,.074],[1.143,.094]],7,perfil(ferro,zinabre,castanho,aco));
    F.osso(p+1).lofa([[-.135,.097],[.111,.147],[.312,.124],[.708,.097],[.864,.116],[1.126,.083]],8,perfil(ferro,latão,bronze,zinabre,ferro));
    F.osso(s<0?16:17).lofa([[0,.131,.209,0,.049],[.055,.151,.224,0,.053],[.117,.146,.216,0,.046],[.183,.119,.122]],
      8,perfil(ferro,castanho,bronze));
    F.osso(a).lofa([[-.121,.116],[.179,.117],[.344,.108],[.717,.068],[1.115,.063]],7,perfil(ferro,castanho,zinabre,aco));
    F.osso(a+2).lofa([[-.104,.181,.2],[-.054,.219,.224],[.078,.208,.213],[.158,.146,.172],[.189,.106,.13]],
      8,perfil(castanho,bronze,latão,zinabre));
    botao(F,.002,.018,.21,latão,.034);
    F.osso(a+1).lofa([[-.103,.065],[.153,.073],[.322,.122],[.681,.145],[.805,.136],[.862,.156],[.991,.11]],8,
      perfil(ferro,zinabre,bronze,castanho,latão,ferro));
    F.em(0,0,0,0,0,-s*H).lofa([[-.076,.107],[-.042,.111],[-.031,.072],[.082,.073],[.093,.116],[.122,.12],[.134,.064],[.146,.038]],8,
      perfil(zinabre,castanho,latão,castanho,zinabre,ferro,verde)).sai();
    F.osso(s<0?13:14).lofa([[-.073,.116],[-.041,.146],[.069,.133],[.101,.098]],7,perfil(ferro,zinabre,latão));
  });
  F.osso(14).dois(s=>F.cor(...bronze).curva([[s*.061,.056,0],[s*.122,.151,0],[s*.093,.238,0],[s*.061,.25,0]],
    [.058,.066,.049,.023],5,perfil(bronze,latão,ferro)));
  F.osso(13).lofa([[.067,.084,.061],[.165,.091,.076],[.225,.077,.058],[.518,.072,.061],[.574,.134,.081],[.652,.115,.064]],
    6,perfil(castanho,latão,bronze,latão,bronze));
  placa(F,zinabre,0,.359,.056,los(.036,.149),.022);
  F.dois(s=>placa(F,latão,0,0,0,[[s*.041,.562],[s*.125,.544],[s*.206,.661],[s*.192,.795],[s*.104,.873],[s*.106,.698],[s*.038,.634]],.115,.133));
  botao(F,0,.584,.073,castanho,.045);
  return F;
}
// A passada conserva o ciclo da ficha, com uma sola sempre apoiada.
// O eixo 15 define o chão do personagem. 16 e 17 são as duas botas.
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
  const l=o+12*id,i=o+180,k=D[i+5];
  const A=D[l+3]+D[l]*x+D[l+1]*y+D[l+2]*z-D[i+3];
  const Y=D[l+7]+D[l+4]*x+D[l+5]*y+D[l+6]*z-D[i+7];
  const C=D[l+11]+D[l+8]*x+D[l+9]*y+D[l+10]*z-D[i+11];
  return [(A*D[i]+C*D[i+8])/(k*k),Y/k,(A*D[i+2]+C*D[i+10])/(k*k)];
}
class Chave extends Forja{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const id=e.g?.id,alto=id==='valvula'||this.tipo==='x16_t5',lado=id==='chave'||this.tipo==='x16_t2',jato=id==='mangueira';
    const impulso=lim(g*1.06-.96*r,0,1)*u,armado=u*(1-g);
    const avanco=u*(g-(jato?.071:.69)*r),giro=.121*v*cos(a)+.094*lim(vira,-1,1)+u*(lado?-.443+.647*g+.293*r:-.226+.435*g);
    const h=.678+.068*lim(baixa,-1,1)+.013*w+.031*v*cos(2*a)-.057*armado-.219*cai;
    andar(D,o,giro*.427,h,a,v,u);
    junta(D,o,1,15,0,h+.048,.033*avanco,giro,.071+.118*lim(inclina,-.6,1)+.174*impulso-.21*dor+.443*cai,.069*gira);
    junta(D,o,2,1,0,.498,.058,-giro*.612,-.058-.068*impulso+.077*w-.212*dor+.193*cai);
    const passo=e.alvo&&!e.of?lim(Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z)-e.q.dist,0,.174)/this.m.esc:0;
    const dist=!e.q?.dist?1.61:(e.q.dist-.374)/this.m.esc+passo;
    for(const s of [-1,1]){
      const j=s<0?3:6,mao=s<0?13:14;
      const origem=ponto(D,o,1,.409*s,.36,0);
      junta(D,o,j+2,15,...origem,giro,.071,-s*.144);
      const X=s<0?-.563-.126*armado+.278*avanco**2+(lado?.251*r*u:0):.523+.097*armado;
      const Y=s<0?.911+.088*v*sin(a)+.319*dor+.055*w-.352*cai+
        u*((alto?.74:.217)*(1-g)-.107*g-.17*r):.809-.176*v*sin(a)+.033*w+.216*armado-.218*cai;
      const Z=s<0?.302-.137*v*cos(a)-.282*armado+avanco*(dist-.862-.302):.379+.169*v*cos(a)+.211*armado-.329*impulso;
      const punho=[X,Y,Z];
      const juntaMeio=[s*(.593+.047*armado-.052*impulso),.473*(origem[1]+Y)-.128+.224*armado,.5*(Z+origem[2])-.154+.158*impulso];
      entre(D,o,j,15,origem,juntaMeio);entre(D,o,j+1,15,juntaMeio,punho);
      if(s<0)junta(D,o,mao,15,...punho,-.207-.786*armado+.537*avanco+(lado?1.04*r*u:0),
        .65+.18*v+u*(.922*g+(alto?-.911:.186)*(1-g)+.322*r),-.153+.201*avanco);
      else junta(D,o,mao,15,...punho,.149,1.95+.359*v-.539*armado,.032);
    }
  }
}
function modelo(chave,rig,esc,cab,sobe,faz,base,pintura){
  const T=TIPOS[chave];
  Object.assign(T,{rig,tema:'steampunk',m:{...T.m,esc,cab,sobe,retSem:null},faz:base?()=>pintar(TIPOS[base].faz(),pintura):faz});
  if(base)T.base=base;
}
modelo('x16_t0',Chave,.746,1.378,.027,automato);
for(const [id,esc,tinta] of [
  ['t2',1.03,{'c5763c':'b85c36','167676':'285778','64d9be':'8ccef4','5ffde1':'ffb440'}],
  ['t5',1.519,{'c5763c':'994634','fcba53':'e48339','167676':'68343f','64d9be':'ff952b','5ffde1':'ff7627'}],
  ['o1',1.259,{'c5763c':'da8a2d','fcba53':'ffdc80','167676':'00787b','64d9be':'9affcd','5ffde1':'88fff4','7b3c2b':'974320'}]
])modelo('x16_'+id,Chave,esc,1.378,.027,null,'x16_t0',tinta);
// Uma nova pose e paleta podem usar o mesmo corpo sem tocar no molde.
TIPOS.x16_t0.fazPele=cores=>pintar(TIPOS.x16_t0.faz(),cores);

// Um único molde em Agramar e nas criptas de Zahrak. O arco dorsal,
// as patas, as órbitas e os dedos vêm de Escalador. A linha estoca com
// a direita, a guarda fecha as duas garras e o disparo sai da boca.
const cinza=TIPOS.x01_t0;
const {QX,QZ,QP,QT,QR,HT,HR,GL,DR,DL,ER,EL,LW}=POSE;
class Tumba extends cinza.rig{
  escreve(D,o,x,y,z,yaw,k,e,t){
    super.escreve(D,o,x,y,z,yaw,k,e.est==='recupera'?{...e,est:'anda'}:e,t);
    const base=this.P,P=this.amostra,tiro=this.tipo==='x16_t3',guarda=this.tipo==='x16_t4';
    const carga=e.est==='carrega',volta=e.est==='recupera',dur=e.dur||e.q?.carga||1;
    const u=carga?su(e.t/.209):volta?1-su((e.t-.114)/(tiro?.301:.389)):0;
    if(!u)return;
    this.P=P;
    const q=carga?Math.min(-.008,e.t-dur):e.t,g=lim(1+q/.138,0,1)**(guarda?3.82:2.8),r=su((q-.012)/.187);
    const move=(j,val)=>{P[j]+=(val-P[j])*u};
    move(QX,0);move(QT,0);move(QR,0);move(CR,0);move(HT,0);move(HR,0);move(LW,0);
    if(tiro){
      // Receber o eixo do projétil em (0,1.35,.7) pela soma dos
      // segmentos bacia → esterno → mandíbula. Não deslocar as patas.
      const cp=.712-.208*r,qp=.219,ang=-.037-.238*r,s=k*this.m.esc;
      move(QP,qp);move(CP,cp);move(CT,0);move(HP,ang-.45*cp);
      move(QY,1.35/s-(this.alt-.02)-.14*cos(qp)-.47*cos(cp)-.07*cos(ang)+.337*sin(ang));
      move(QZ,.7/s-.14*sin(qp)-.47*sin(cp)-.07*sin(ang)-.337*cos(ang)-.094*r);
    }else{
      const passo=e.alvo?lim(Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z)-e.q.dist,0,.174)/this.m.esc:0;
      move(QP,.235);move(CP,.643+.37*g-.16*r);move(HP,-.343-.1*g);
      move(CT,guarda?.057:-.58+.852*g+.236*r);
      move(QY,-.278+.071*g);move(QZ,-.097+(.137+passo)*g-.113*r);
    }
    for(const s of [-1,1]){
      const j=s<0?GR:GL,d=s<0?DR:DL,w=s<0?ER:EL;
      const livre=s>0&&!guarda;
      const alcance=(e.q.dist-(guarda?.267:.382))/this.m.esc-.482;
      const passo=e.alvo?lim(Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z)-e.q.dist,0,.174)/this.m.esc:0;
      move(j,s*(tiro?.407+.132*r:livre?.531+.125*g:guarda?.501-.265*g+.335*r:.736-.519*g-.25*r));
      move(j+1,tiro?.731+.201*r:livre?.728+.179*g:guarda?.952-.253*g-.057*r:1.037-.298*g-.255*r);
      move(j+2,tiro?.282+.106*r:livre?.51-.588*g:.207+(alcance-.207+passo)*g-.399*r);
      move(d,s*(tiro?.065:livre?.253:.052-.218*g+.166*r));
      move(d+1,tiro?.427-.664*r:livre?-.516:(guarda?.63:.425)*(1-g)-.073*g-.274*r);
      move(d+2,tiro?.887:livre?.764:1);move(w,1);move(w+1,s*.167);move(w+2,0);
    }
    B.Boneco.prototype.escreve.call(this,D,o,x,y,z,yaw,k,e,t);
    this.P=base;
  }
}
for(const [id,esc,cores] of [
  ['t1',1.477,{'737892':'9ed2db','39374c':'45627b','b0b3ba':'fbffe9','443f53':'325769','ba4034':'cc5933','f8dda2':'d6fbfc','ff9335':'ff8035'}],
  ['t3',1.243,{'737892':'c9b7da','39374c':'594575','b0b3ba':'f5effc','443f53':'383b57','ba4034':'258d96','f8dda2':'96e6ee','ff9335':'36cce8'}],
  ['t4',1.327,{'737892':'dcb999','39374c':'754661','b0b3ba':'fcf3dc','443f53':'664350','ba4034':'ad3039','f8dda2':'ffebbe','ff9335':'ff5409'}]
]){
  const idLocal='x16_'+id;
  Object.assign(TIPOS[idLocal],{base:'x01_t0',tema:'steampunk',rig:Tumba,asas:0,iai:0,m:{...cinza.m,esc},
    faz:()=>pintar(cinza.faz(),cores)});
}

// Escória. O calor passa entre placas de basalto. O interior em forma
// de caldeira permanece visível no dorso do pequeno elemental.
const crosta=['262138',.17],pedra=['43344b',.29],lasca=['644751',.27],brasa=['b93220',.16,.4];
function bloco(F,x,y,z,w,h,d,a,c=pedra){
  F.em(x,y,z,0,a*.28,a,[w,h,d]).lofa([[-1,.55,.81],[-.66,1,.94],[.47,.94,.89,.071],[.911,.69,.61,-.064],[.998,.27,.32,-.212]],
     6,perfil(noite,c,crosta,lasca)).sai();
}
function punho(F,s){
  F.lofa([[-.163,.094],[-.096,.15],[.002,.177],[.073,.168],[.132,.146]],7,perfil(crosta,pedra,magma,crosta));
  for(let i=-1;i<=1;i++){
    const x=.102*i;
    bloco(F,x,.065,.086,.071,.128,.12,-i*.1,i?crosta:pedra);
    F.em(x,.127,.139,0,0,-i*.149).cor(...fogo).caixa(.053,.022,.092,.005).sai();
  }
  bloco(F,-s*.121,.015,.109,.071,.085,.089,s*.508);
}
function escoria(){
  const F=new Forma(1602);
  F.osso(0).lofa([[-.116,.254,.21],[.008,.318,.252],[.085,.352,.286],[.146,.296,.244]],9,perfil(crosta,brasa,fogo));
  F.osso(1).lofa([[-.031,.283,.211],[.091,.376,.311],[.189,.433,.372],[.318,.422,.386],[.42,.336,.309],[.459,.231,.244]],
    9,perfil(brasa,magma,fogo,sol,noite));
  for(let i=0;i<9;i++){
    const a=(i+.5)*PI*2/9;
    F.em(0,0,0,0,a);bloco(F,0,.196+.026*sin(i),.346,.144,.193,.094,-.137+.111*cos(i),i%2?crosta:pedra);
    F.sai();
  }
  F.osso(2).em(0,0,.025,-.077);
  F.lofa([[-.145,.267,.229],[-.021,.311,.256],[.021,.329,.267],[.116,.337,.288],[.207,.297,.236],[.251,.256,.192],
      [.245,.208,.16],[.224,.134,.092]],9,perfil(pedra,fogo,noite,crosta,pedra,magma,sol));
  F.dois(s=>{
    F.em(s*.125,.077,.231,0,s*.461);
    placa(F,fogo,0,0,.047,[[-s*.106,-.004],[s*.108,.064],[s*.048,-.037],[-s*.045,-.05]],.029);
    placa(F,alvo,s*.008,-.001,.068,los(.031,.041),.017);
    placa(F,pedra,0,.074,.045,[[-s*.138,-.074],[s*.134,.019],[s*.062,.115],[-s*.094,.089]],.094);
    F.sai();
    bloco(F,s*.159,.215,-.083,.073,s<0?.201:.159,.106,-s*.322);
    bloco(F,s*.253,.178,-.136,.072,.122,.096,-s*.545);
  });
  F.sai();
  F.dois(s=>{
    const j=s<0?3:6,p=s<0?9:11;
    F.osso(p).lofa([[-.12,.101],[.179,.135],[.39,.123],[.769,.133],[1.11,.097]],7,perfil(crosta,pedra,brasa,crosta));
    F.osso(p+1).lofa([[-.073,.11],[.181,.151],[.466,.151],[.623,.121],[.991,.131]],7,perfil(lasca,pedra,fogo,crosta));
    F.osso(s<0?16:17).lofa([[0,.176,.253,0,.044],[.058,.21,.281,0,.062],[.097,.217,.273,0,.059],[.226,.181,.17],[.252,.117,.129]],8,
      perfil(noite,brasa,crosta,pedra));
    for(let i=-1;i<2;i++)bloco(F,.109*i,.095,.248,.067,.091,.084,-i*.032,pedra);
    F.osso(j).lofa([[-.059,.107],[.171,.152],[.418,.101],[.891,.084],[1.133,.093]],7,perfil(pedra,brasa,magma,crosta));
    F.osso(j+2);bloco(F,0,0,0,.218,.224,.223,.074*s);
    bloco(F,s*.074,.119,-.052,.113,.214,.127,-s*.46,crosta);
    F.osso(j+1).lofa([[-.236,.093],[.106,.144],[.321,.158],[.427,.155],[.738,.174],[.927,.152],[1.037,.108]],7,perfil(crosta,pedra,magma,pedra,crosta,fogo));
    F.osso(s<0?13:14);punho(F,s);
  });
  return F;
}
class Escoria extends Forja{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const id=e.g?.id,salto=id==='pulinho'||id==='quica',joga=id==='frascos',sopro=id==='arroto';
    const lado=id==='tapa'?-1:id==='tapa2'?1:0;
    const golpe=g*u,rec=r*u,puxa=u-golpe,curso=g*(1-r)*u;
    const h=.486+.035*lim(baixa,-1,1)+.018*w+.027*v*cos(2*a)-.111*golpe+.082*rec-.117*cai;
    const giro=.126*v*cos(a)+.135*lim(vira,-1,1)+lado*(.511*puxa-.449*golpe);
    andar(D,o,giro*.38,h,a,v,u);
    junta(D,o,1,15,0,h+.035,0,giro,.06+.098*lim(inclina,-1,1)-.236*dor+.148*cai+.116*curso,.078*gira);
    junta(D,o,2,1,0,.409,.124,-.53*giro,.095*w-.268*puxa-.247*(sopro?curso:0)+.169*cai);
    if(joga&&u){
      // O bordo da caldeira acompanha a origem da salva da ficha.
      const p=ponto(D,o,2,0,0,0),m=this.m.esc;
      const f=u*(1-su((e.t-.41)/.27)*(e.est==='recupera'?1:0));
      junta(D,o,2,15,p[0]*(1-f),p[1]*(1-f)+(1.1475/m-.245)*f,p[2]*(1-f)+(.5/m-.16)*f,0,(1-f)*.095*w);
    }
    for(const s of [-1,1]){
      const j=s<0?3:6;
      const origem=ponto(D,o,1,s*.573,.367,-.023);
      junta(D,o,j+2,15,...origem,giro,0,-s*.221);
      const bate=lado===s,solta=joga&&s<0;
      const X=.721+.034*w+(bate?.291*puxa-.481*curso:solta?-.051*curso:.161*puxa);
      const Y=.48+.073*v*sin(a)*s+.176*dor+.033*w-.108*cai+(salto?.608*puxa-.256*curso:solta?.62*puxa+.648*curso:bate?.261*u:.108*u);
      const Z=.295+.116*v*cos(a)*s+(bate?.658*curso-.302*puxa:solta?.388*curso:salto?.273*golpe:.161*u);
      const mao=[X*s,Y,Z],meio=[s*(.72+.084*puxa),.536*(origem[1]+Y)-.007,.461*Z-.116];
      entre(D,o,j,15,origem,meio);entre(D,o,j+1,15,meio,mao);
      junta(D,o,s<0?13:14,15,...mao,s*.129,2.535-.96*curso-.721*puxa,s*.269);
    }
  }
}
modelo('x16_o2',Escoria,1.03,1.368,.013,escoria);
TIPOS.x16_o2.fazPele=cores=>pintar(TIPOS.x16_o2.faz(),cores);

// Um único espírito do Forno Quebrado. As duas pontas do turbante e a
// coluna torcem no contragolpe. O peso dos tijolos puxa os ombros para trás.
const tijolo=['a73829',.08],engobe=['e66a35',.09],queima=['602538',.09],chama=['ff4e0c',0,.95],carvao=['361733',.07];
function labareda(F,x,y,z,h,w,s){
  F.em(x,y,z,0,0,0,[w,h,w]).lofa([[0,.66,.69],[.224,1,.85],[.429,.817,.69,.33*s,-.152],
     [.662,.638,.502,-.07*s,-.38],[.829,.336,.297,-.18*s,-.437],[1,.001,.001,.217*s,-.382]],7,perfil(magma,chama,fogo,sol,alvo)).sai();
}
function ifrit(){
  const F=new Forma(1603);
  F.osso(0).lofa([[0,.24,.25],[.056,.303,.268],[.164,.213,.176,.045],[.339,.125,.133,.039,-.083],
    [.47,.169,.139,-.047,-.109],[.663,.203,.154,-.057,-.047],[.839,.213,.173]],10,
    {cores:(i,n)=>[chama,magma,fogo,sol,fogo][(i+n)%5]});
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    F.em(0,0,0,0,a).curva([[0,.038,.252],[.081,.196,.174],[.134,.349,.106],[.053,.526,.126],[-.108,.66,.188],[-.164,.73,.149]],
      [.042,.078,.048,.056,.031,.002],5,perfil(magma,fogo,chama,magma,sol)).sai();
  }
  F.osso(1).lofa([[-.094,.161,.123],[.035,.213,.169],[.104,.229,.177],[.166,.228,.186],[.302,.317,.228],[.419,.377,.248],[.481,.304,.226],[.577,.146,.137]],
      8,perfil(queima,latão,carvao,brasa,magma,tijolo,fogo));
  placa(F,latão,0,.064,.168,los(.12,.096),.063,.22);
  placa(F,zinabre,0,.064,.211,los(.061,.055),.027);
  F.dois(s=>{
    F.em(0,.357,.184,0,s*.174);
    placa(F,queima,.134*s,0,0,[[-s*.123,.046],[s*.011,.126],[s*.189,.133],[s*.087,-.001],[-s*.099,-.134]],.095,.14);
    placa(F,engobe,.136*s,.028,.057,[[-s*.098,.006],[s*.036,.082],[s*.16,.096],[-s*.091,-.054]],.026,.19);
    F.sai();
    F.cor(...latão).curva([[s*.206,.513,.088],[s*.13,.435,.216],[s*.041,.372,.271],[0,.362,.269]],.024,5);
  });
  lente(F,0,.335,.282,.069,vidro);
  F.osso(2);
  F.lofa([[-.066,.116,.108],[.01,.153,.161],[.084,.192,.18],[.231,.215,.211],[.34,.177,.137]],
      8,perfil(queima,brasa,tijolo,carvao));
  placa(F,noite,0,.05,.172,[[-.132,.031],[-.052,-.053],[.048,-.051],[.134,.032],[.018,.005]],.049);
  placa(F,sol,0,.042,.198,[[-.081,.015],[0,-.029],[.097,.019]],.012);
  F.dois(s=>{
    F.em(s*.097,.157,.162,-.058,s*.453);
    placa(F,carvao,0,0,.007,[[-s*.101,.009],[-s*.04,-.064],[s*.088,-.044],[s*.114,.058],[s*.039,.061]],.062);
    placa(F,alvo,0,-.005,.044,[[-s*.076,-.002],[-s*.014,-.035],[s*.058,-.008],[s*.081,.036]],.018);
    placa(F,queima,0,.039,.052,[[-s*.096,-.051],[s*.117,.022],[s*.061,.079],[-s*.061,.046]],.047);
    F.sai();
    F.cor(...magma).curva([[s*.151,.088,-.015],[s*.259,.13,-.064],[s*.321,.251,-.139]],[.067,.053,.002],6);
    F.em(s*.199,.067,.006,0,0,s*.091).cor(...latão).lofa([[-.084,.028],[-.056,.046],[.013,.023],[.065,.031]],6).sai();
    F.em(0,.261,.021,0,0,s*.249).lofa([[-.04,.233,.214],[.003,.278,.255],[.051,.292,.258],[.12,.244,.214]],
      10,perfil(queima,brasa,chama)).sai();
    labareda(F,s*.178,.33,-.014,s>0?.271:.339,.107,-s);
  });
  F.lofa([[.329,.243,.211],[.371,.279,.236],[.433,.223,.183],[.477,.139,.116]],9,perfil(fogo,sol,chama));
  placa(F,latão,0,.297,.276,los(.088,.112),.05,.253);
  placa(F,zinabre,0,.297,.31,los(.049,.077),.028,.167);
  placa(F,vidro,0,.303,.328,los(.024,.039),.012);
  F.osso(9);labareda(F,0,0,0,.368,.144,1);
  F.osso(10);labareda(F,0,0,0,.233,.105,-1);
  F.dois(s=>{
    const j=s<0?3:6;
    F.osso(j).lofa([[-.14,.087],[.185,.15],[.69,.089],[.926,.106],[1.141,.081]],7,perfil(tijolo,magma,fogo,queima));
    F.osso(j+1).lofa([[-.117,.113],[.113,.136],[.228,.128],[.664,.137],[.726,.151],[.875,.154],[1.073,.093]],7,
      perfil(brasa,sol,engobe,queima,latão,fogo));
    F.osso(j+2);
    F.em(0,-.062,0,0,.116*s).cor(...queima).caixa(.346,.149,.344,.028).sai();
    for(let i=0;i<3;i++){
      F.em((i-1)*s*.148,.049+(i===2?-.033:0),(i%2?.003:-.025),.086,.211*s,-s*(i===2?.327:.072))
        .cor(...(i===1?engobe:tijolo)).caixa(.142,.149,.349,.021).sai();
    }
    F.em(.057*s,.179,-.047,.026,-s*.158,s*.129).cor(...queima).caixa(.304,.114,.213,.018).sai();
    labareda(F,s*.122,.184,-.049,.262,.076,-s);
    F.osso(s<0?13:14).lofa([[-.105,.089],[-.017,.127],[.071,.139],[.129,.093]],7,perfil(queima,tijolo,brasa));
    for(let i=-1;i<=1;i++)F.curva([[i*.067,.056,.051],[i*.091,.15,.041],[i*.094,.225,-.023],[i*.084,.237,-.079]],
      [.046,.044,.026,.003],5,perfil(engobe,chama,sol));
    F.cor(...tijolo).curva([[-s*.076,.016,-.017],[-s*.157,.086,-.044],[-s*.145,.159,-.091]],[.049,.04,.019],5);
  });
  return F;
}
class Ifrit extends Forja{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const id=e.g?.id,grito=id==='rugido',alto=id==='cetro2',puxa=u*(1-g),bate=u*g,curso=bate*(1-r);
    const h=.712+.057*w+.074*lim(baixa,-1,1)+.036*v*sin(a)-.447*cai+.072*puxa-.104*curso;
    const giro=.143*lim(vira,-1,1)+.118*v*cos(a)+(grito?0:(-.517*puxa+.449*bate));
    junta(D,o,0,15,0,0,0,1.42*sin(2.8*t+this.sem)+1.1*giro,0,0,1,h/.76,1);
    junta(D,o,1,15,0,h,0,giro,.062+.108*lim(inclina,-1,1)-.274*dor+.317*cai+.173*curso-.151*puxa,.061*gira);
    junta(D,o,2,1,0,.49,.053,-giro*.529,-.106+.036*w-.209*puxa+.102*curso+.171*cai);
    junta(D,o,9,2,.018,.354,-.021,.13*sin(t*6),-.14*v,.171*sin(5.2*t)+.09,1,.973+.153*sin(t*7),1);
    junta(D,o,10,2,.041,.359,.096,.1,-.062,.256*sin(5.6*t)-.29,1,1+.18*cos(t*6),1);
    for(const s of [-1,1]){
      const j=s<0?3:6,origem=ponto(D,o,1,s*.443,.389,-.041),forte=s<0||grito;
      junta(D,o,j+2,15,...origem,giro,-.147*puxa,-s*.051);
      const X=.58+.041*v*cos(a)*s+.148*puxa+(grito?.332:forte?-.337:.131)*curso;
      const Y=.903+.137*s+.061*w+.068*v*sin(a)*s+.224*dor-.395*cai+u*(grito?.244:forte?.398:.142)+
        (alto&&forte?.537*puxa-.666*curso:0);
      const Z=.367+.127*v*cos(a)*s-.314*puxa+(grito?.019:forte?.683:-.297)*curso;
      const mao=[s*X,Y,Z],meio=[s*(.62+.122*puxa+.095*v),.527*(origem[1]+Y)-.179+.113*puxa,.491*Z-.159];
      entre(D,o,j,15,origem,meio);entre(D,o,j+1,15,meio,mao);
      junta(D,o,s<0?13:14,15,...mao,.129*s,1.469+.677*v-.831*puxa+.726*curso,-s*.116);
    }
  }
}
modelo('x16_o3',Ifrit,1.035,1.88,.183,ifrit);

// Forja Anterior. Dois filetes de magma percorrem uma fratura no peito.
// As placas em leque retomam as pétalas do observatório, acima do templo.
const onix=['141029',.32],basalto=['24213f',.39],obsidiana=['393654',.59],borda=['616793',.61],
   talhe=['8ba8bc',.66,.079],aro=['a65634',.57],bronzeVelho=['d48a4e',.53,.05],lava=['ff5019',.08,.87];
function estilha(F,x,y,z,w,h,d,a,rota=0){
  F.em(x,y,z,-.106,rota,a,[w,h,d]).lofa([[-.13,.628,.737],[.032,.936,.953],[.54,1,.792],
    [.798,.659,.377,-.136],[1,.002,.003,.082]],5,{meio:0,cores:(j,i)=>j===0?onix:
      j===1?[obsidiana,basalto,onix,onix,basalto][i]:j===2?[borda,basalto,onix,basalto,obsidiana][i]:
      [talhe,obsidiana,basalto,borda,obsidiana][i]}).sai();
}
function guardiao(){
  const F=new Forma(1604);
  F.osso(0).lofa([[-.173,.243,.171],[-.061,.331,.192],[.016,.291,.207],[.079,.256,.187],[.144,.22,.168]],
    8,perfil(onix,obsidiana,bronzeVelho,basalto));
  F.dois(s=>{
    placa(F,basalto,.147*s,-.052,.169,[[s*.154,.071],[-s*.123,.082],[-s*.132,-.092],[s*.004,-.252],[s*.19,-.132]],.119,.18);
    placa(F,aro,.153*s,-.082,.235,[[s*.137,.087],[-s*.118,.047],[-s*.104,.004],[s*.121,.044]],.02,.08);
  });
  placa(F,bronzeVelho,0,.018,.226,los(.121,.098),.053,.19);
  placa(F,fogo,0,.023,.26,los(.044,.061),.026);
  F.osso(1).lofa([[-.046,.182,.136],[.067,.22,.169],[.089,.239,.186],[.162,.241,.192],[.188,.258,.203],
    [.284,.334,.26],[.471,.426,.282],[.537,.413,.258],[.589,.277,.177],[.655,.151,.121]],
    8,perfil(onix,brasa,basalto,magma,onix,obsidiana,basalto,aro,lava));
  F.dois(s=>{
    F.em(s*.203,.371,.173,0,s*.425);
    placa(F,basalto,.042*s,0,0,[[-s*.181,.153],[s*.164,.181],[s*.196,.029],[s*.077,-.174],[-s*.162,-.163]],.136,.194);
    placa(F,obsidiana,s*.014,.081,.066,[[-s*.146,.017],[s*.154,.115],[s*.136,.035],[-s*.111,-.074]],.046,.14);
    F.sai();
    F.em(.137*s,.347,.257,0,s*.126);
    const brisure=[[.085*s,.192],[.01*s,.066],[.033*s,.017],[-.067*s,-.186],[-.024*s,-.012],[-.061*s,.042]];
    placa(F,onix,0,0,.011,[[s*.124,.171],[s*.071,-.011],[-s*.084,-.211],[-s*.123,.024]],.077,.079);
    F.em(0,0,.056).cor(...lava);
    const A=brisure.map(([x,y])=>[x,y,.004]);
    for(const [a,b,c] of [[0,1,5],[5,1,4],[1,2,4],[2,3,4]])F.tri(A[a],A[s<0?c:b],A[s<0?b:c]);
    F.sai();
    F.cor(...sol).curva([[s*.078,.181,.061],[-s*.019,.054,.067],[s*.008,.003,.072],[-s*.049,-.132,.068]],
      [.002,.013,.011,.001],5);
    F.sai();
    estilha(F,s*.118,.237,-.221,.171,.523,.119,-s*.211);
    estilha(F,s*.236,.347,-.217,.133,.697,.129,-s*.276);
  });
  lente(F,0,.349,.279,.081,vidro);
  // Máscara de vidro negro assentada na coroa de pedra.
  F.osso(2).em(0,.04,.096,-.092);
  F.lofa([[-.134,.057,.109,0,.076],[-.054,.141,.152,0,.073],[.052,.193,.179,0,.054],
    [.154,.233,.219],[.244,.221,.208],[.32,.172,.165],[.381,.099,.103]],8,perfil(onix,basalto,noite,onix,obsidiana,basalto));
  F.dois(s=>{
    F.em(s*.104,.114,.187,0,s*.472);
    placa(F,onix,0,0,0,[[-s*.117,.023],[s*.128,.104],[s*.113,-.034],[-s*.022,-.103],[-s*.114,-.037]],.076);
    placa(F,lava,-s*.014,-.004,.046,[[-s*.093,.009],[s*.133,.07],[s*.056,-.021],[-s*.027,-.036]],.027);
    placa(F,alvo,-s*.014,.002,.062,[[-s*.069,.009],[s*.094,.05],[s*.021,-.014],[-s*.008,-.02]],.011);
    placa(F,obsidiana,0,.067,.045,[[-s*.119,-.058],[s*.157,.012],[s*.216,.114],[s*.023,.121],[-s*.089,.049]],.057,.127);
    placa(F,borda,s*.052,.122,.077,[[-s*.113,-.064],[s*.087,.098],[s*.142,.062],[s*.062,-.005]],.022,.084);
    F.sai();
    placa(F,obsidiana,s*.109,.002,.191,[[s*.084,.088],[-s*.074,.018],[-s*.068,-.134],[s*.057,-.067]],.077,.27);
    placa(F,aro,s*.109,.009,.233,[[s*.064,.049],[-s*.071,-.009],[-s*.069,-.039],[s*.052,.012]],.015);
    estilha(F,s*.149,.179,.024,.086,s<0?.38:.432,.101,-s*.477);
    estilha(F,s*.177,.126,-.023,.086,.246,.083,-s*.89);
  });
  placa(F,basalto,0,.058,.249,[[0,.118],[.053,-.014],[0,-.197],[-.054,-.014]],.051,.35);
  placa(F,bronzeVelho,0,.257,.207,los(.099,.133),.068,.24);
  placa(F,fogo,0,.263,.249,los(.044,.086),.027);
  estilha(F,0,.298,-.037,.139,.202,.129,.041);
  F.sai();
  F.dois(s=>{
    const j=s<0?3:6,p=s<0?9:11;
    F.osso(p).lofa([[-.029,.116],[.202,.142],[.679,.121],[.809,.127],[.934,.111],[1.157,.116]],8,
      perfil(onix,basalto,obsidiana,aro,lava));
    F.osso(p+1).lofa([[-.173,.111],[.069,.168],[.223,.173],[.366,.163],[.756,.127],[.833,.142],[.976,.143],[1.12,.103]],8,
      perfil(onix,obsidiana,basalto,onix,bronzeVelho,basalto,magma));
    F.osso(s<0?16:17).lofa([[0,.201,.291,0,.076],[.061,.211,.327,0,.079],[.084,.207,.317,0,.076],
      [.161,.196,.294,0,.06],[.22,.159,.147]],8,perfil(onix,aro,basalto,obsidiana));
    placa(F,borda,0,.107,.364,[[0,.071],[.124,-.002],[.096,-.046],[-.09,-.046],[-.123,.014]],.041,.23);
    F.osso(j).lofa([[-.147,.121],[.208,.151],[.514,.133],[.713,.113],[.884,.103],[1.118,.119]],7,
      perfil(aro,basalto,onix,brasa,lava));
    F.osso(j+2).lofa([[-.186,.168,.181],[-.084,.242,.222],[.098,.263,.247],[.172,.213,.217],[.196,.143,.136]],7,
      perfil(onix,basalto,obsidiana,borda));
    estilha(F,.067*s,.011,-.108,.136,s<0?.598:.517,.171,-.394*s,-.157*s);
    estilha(F,.145*s,-.082,.044,.136,.432,.148,-.724*s);
    placa(F,aro,0,-.017,.219,los(.147,.106),.064,.18);
    placa(F,fogo,0,-.018,.264,los(.082,.063),.028);
    F.osso(j+1).lofa([[-.137,.109],[.133,.154],[.196,.183],[.394,.213],[.672,.224],[.762,.231],[.877,.203],[1.052,.169]],8,
      perfil(lava,aro,obsidiana,basalto,borda,onix,fogo));
    F.osso(s<0?13:14).lofa([[-.157,.133],[-.093,.216],[.067,.238],[.169,.22],[.233,.186]],8,
      perfil(aro,onix,basalto,obsidiana));
    for(let i=-1;i<=1;i++){
      F.em(i*.129,.126,.108,.056,0,-i*.064).cor(...obsidiana).caixa(.127,.247,.191,.022).sai();
      F.em(i*.129,.134,.199,.056,0,-i*.064).cor(...aro).caixa(.095,.058,.031,.007).sai();
    }
    F.em(-s*.167,.017,.119,-.233,.091,.271*s).cor(...basalto).caixa(.133,.219,.211,.026).sai();
  });
  return F;
}
class Guardiao extends Forja{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const id=e.g?.id,salto=id==='salto',passo=id==='pisada',arco=id==='varrida';
    const mostra=e.est==='entra'||e.est==='fase'?su(e.t/.539)*(1-su((e.t-.91)/.588)):0;
    const puxa=u*(1-g),impacto=u*g,volta=r*u,firme=impacto-.86*volta;
    const giro=.109*lim(vira,-1,1)+.071*v*cos(a)+
      (arco?-.685*puxa+.391*impacto+.292*volta:salto?0:-.279*puxa+.187*impacto);
    const h=.82+.057*lim(baixa,-1,1)+.018*w+.023*v*cos(2*a)+.089*puxa-.213*firme-.323*cai;
    const levanta=passo?.592*puxa:0;
    andar(D,o,giro*.426,h,a,v,u,0,.281,levanta);
    junta(D,o,1,15,0,h+.066,.072*firme,giro,.07+.087*lim(inclina,-1,1)-.283*dor+.488*cai+.291*firme-.174*puxa-.066*mostra,.054*gira-.084*levanta);
    junta(D,o,2,1,0,.569,.065,-giro*.65,-.018-.266*firme+.047*w+.406*cai-.208*mostra+.126*puxa);
    for(const s of [-1,1]){
      const j=s<0?3:6,origem=ponto(D,o,1,s*.534,.44,0),duplo=salto||passo;
      const bate=duplo||s<0;
      junta(D,o,j+2,15,...origem,giro,-.091*puxa+.121*firme,s*(.031-.266*mostra-.173*puxa));
      const X=s*(.721+.031*w+.234*mostra+.132*puxa+.152*dor)+
        (arco&&bate?-.427*puxa+.629*impacto+.701*volta:bate&&!duplo?.469*firme:0);
      const Y=.747+.081*s+.05*w+.085*v*sin(a)*s+.212*dor+.627*mostra-.257*cai+
        (bate?(arco?.337*u:passo?.469*puxa:1.046*puxa):.313*puxa)+(bate&&!arco?-.301*firme:0);
      const Z=.437+.156*v*cos(a)*s-.418*puxa+.307*cai+
        (arco&&bate?.897*impacto-.379*volta:bate?(duplo?.338:.671)*firme:-.368*firme);
      const mao=[X,Y,Z],meio=[(bate&&arco?.386*X:.149*X)+s*(arco&&bate?.474:.616),
        (origem[1]+Y)*.52-.146+.202*puxa,.511*(Z+origem[2])-.139+.142*firme];
      entre(D,o,j,15,origem,meio);entre(D,o,j+1,15,meio,mao);
      junta(D,o,s<0?13:14,15,...mao,s*.091,2.61-.413*v-(bate?1.817:.219)*puxa-(arco&&bate?1.086*impacto:0)+.152*firme,-s*.149);
    }
  }
}
modelo('x16_chefe',Guardiao,1.595,1.426,.174,guardiao);
})(window.BT);
