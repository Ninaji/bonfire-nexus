// X07 • PROPOSTA visual da Hemófaga Maior das Baixas do Lobo.
// Carregar depois de x-bestiario-palco. O encontro continua sendo o do vigia.
(function (B) {
'use strict';
const id = 'x07_o2', {lim, mist, suave} = B, H = Math.PI / 2;
const noite = '28213e', pele = '494065', lombo = '675588', sombra = '181327';
const rubi = 'ad174a', lacre = 'e93350', luz = 'ff544d', marfim = 'ffe6bb';
const h = .104, patas = [[5,-.31,1,.065,.355,.355,h,-1],[7,.31,1,.065,.355,.355,h,-1],
  [9,-.258,0,-.03,.36,.35,h,1],[11,.258,0,-.03,.36,.35,h,1]];

// Seções ao longo do dorso ou focinho. Cada uma dá z, meia largura, base e topo.
function volume(F, secoes, n = 10, e = 2.4, cores) {
  F.em(0,0,0,H).lofa(secoes.map(([z,x,a,b])=>[z,x,(b-a)/2,0,-(a+b)/2]), n, {e,cores}).sai();
}

function cabeca(F) {
  F.osso(2).cor(pele);
  volume(F,[[-.19,.1,-.075,.168],[-.095,.257,-.14,.267],[.05,.307,-.134,.294],[.163,.258,-.089,.237],[.239,.164,-.063,.11]]);
  // Testa partida, com o rubi do rito entre as sobrancelhas.
  F.em(0,.193,.198,-.56);
  F.cor(noite).chapa([[0,-.136],[.082,.018],[0,.136],[-.082,.018]],.057,.24);
  F.em(0,.007,.034).cor(lacre,.15,.5).chapa([[0,-.085],[.048,.014],[0,.096],[-.048,.014]],.035,.64);
  F.em(0,.005,.018).cor('ffb366',0,1.15).chapa([[0,-.045],[.012,.009],[0,.057],[-.012,.009]],.008);
  F.sai().sai().sai();

  F.dois(s=>{
    const lado = pts => pts.map(([x,y])=>[s*x,y]);
    // Orelha em concha com borda entalhada, de perfil voltada para trás.
    F.em(.143*s,.15,-.04,-.45,.48*s);
    F.cor(noite).chapa(lado([[-.045,.006],[.017,.167],[.113,.291],[.323,.414],[.248,.183],[.2,.149],[.225,.141],[.137,.002],[.035,-.063]]),.093,.24);
    F.em(0,0,.048).cor(rubi).chapa(lado([[.015,.026],[.052,.16],[.117,.242],[.258,.343],[.189,.166],[.112,.06]]),.016,.25);
    F.em(0,0,.01).cor('ff665c',0,.34).chapa(lado([[.055,.066],[.083,.165],[.196,.265],[.14,.155]]),.011);
    F.sai().sai().sai();
    // O chanfro da máscara e a fenda da pupila mantêm o olhar apontado para a presa.
    F.em(s*.161,.105,.201,-.05,s*.628);
    F.cor(sombra).chapa(lado([[-.119,-.012],[-.068,-.066],[.038,-.078],[.122,-.003],[.151,.094],[.024,.076]]),.06,.1);
    F.em(0,0,.033);
    F.cor('ffab27',0,1.22).chapa(lado([[-.102,-.014],[-.05,-.049],[.034,-.05],[.094,.019],[.106,.059],[-.007,.034]]),.016,.18);
    F.em(-s*.012,-.008,.01).cor('ffdf66',0,1.5).chapa(lado([[-.049,-.018],[-.019,-.036],[.042,-.025],[.055,.044],[-.01,.023]]),.01);
    F.em(-s*.004,.002,.008).cor(sombra).chapa(lado([[-.012,-.002],[0,-.037],[.014,.005],[.008,.04]]),.005);
    F.sai().sai().sai();
    F.em(0,0,.011).cor(lombo).chapa(lado([[-.119,-.008],[-.093,.077],[.034,.133],[.18,.145],[.108,.079],[-.017,.038]]),.068,.23);
    F.sai().sai();
    // Almofadas laterais e a mancha clara que enquadra a boca.
    F.em(s*.211,-.027,.062,.08,s*.96);
    F.cor('8f7a9c').chapa(lado([[-.087,.037],[.058,.073],[.217,.032],[.132,-.014],[.18,-.042],[.059,-.119],[-.076,-.052]]),.104,.33);
    F.sai();
  });
  F.cor('aa91a0');
  volume(F,[[.078,.183,-.093,.064],[.209,.205,-.086,.068],[.358,.149,-.093,.048],[.409,.082,-.07,.034]],10,2.8);
  F.cor(pele);
  volume(F,[[.142,.112,-.033,.139],[.277,.118,-.003,.081],[.396,.085,-.01,.043]],8);
  F.cor('201629',.15).em(0,.025,.396);
  F.lofa([[-.069,.027,.014,0,.01],[-.021,.099,.05],[.025,.104,.046],[.048,.079,.028]],8,{e:2.8}).sai();
  F.dois(s=>{
    F.em(s*.063,.028,.436,0,.5*s,.2*s).cor('0d0b13').bola(.019,.012,.011,6,3).sai();
  });
  F.cor('370e28');
  volume(F,[[.084,.164,-.137,-.022],[.28,.168,-.108,-.058],[.383,.087,-.098,-.052]],8,2.7);
  F.dois(s=>{
    // A ponta dos caninos passa pelo lado de fora do maxilar.
    F.cor(marfim,0,.075).lofa([[-.238,.003,.003,s*.153,.292],[-.185,.019,.023,s*.163,.315],[-.116,.036,.037,s*.164,.322],[-.062,.042,.045,s*.146,.31]],7);
    F.cor(marfim).lofa([[-.144,.003,.003,.182*s,.202],[-.07,.026,.023,.174*s,.213]],6);
  });
  F.osso(3).cor('dcbcaf');
  volume(F,[[-.057,.101,-.079,.05],[.048,.184,-.107,.035],[.196,.148,-.097,0],[.306,.108,-.083,-.013],[.348,.062,-.061,-.017]],8,2.5);
  F.cor('4e1531');
  volume(F,[[.032,.145,-.021,.048],[.167,.135,-.041,.012],[.302,.09,-.031,.004]],8);
  F.cor(lacre,0,.26).em(0,.004,.18).bola(.075,.016,.112,8,4).sai();
  F.dois(s=>F.cor(marfim).lofa([[-.031,.023,.025,.096*s,.268],[.053,.002,.002,.101*s,.272]],6));
}

function tronco(F) {
  F.osso(0).cor(pele);
  volume(F,[[-.327,.089,-.111,.115],[-.227,.217,-.178,.225],[.012,.269,-.208,.293],[.27,.254,-.161,.332],[.535,.228,-.176,.274]]);
  F.osso(1).cor(lombo);
  volume(F,[[-.608,.148,-.066,.245],[-.412,.278,-.195,.364],[-.18,.338,-.26,.407],[.053,.347,-.315,.375],[.24,.266,-.247,.253],[.308,.149,-.153,.159]],12);
  F.osso(4).cor(pele);
  volume(F,[[-.086,.202,-.232,.247],[.085,.235,-.221,.222],[.257,.167,-.15,.152]]);
  // A crista do rito arqueia sobre as espáduas. A cor clareia em direção às pontas.
  F.osso(1);
  for (const [z,y,tam] of [[.147,.176,1],[-.079,.253,.89],[-.292,.21,.71],[-.479,.16,.51]]) {
    F.em(0,y,z,0,0,0,tam);
    F.lofa([[-.11,.29,.181],[.089,.293,.177,0,-.038],[.24,.212,.138,0,-.119],[.34,.109,.075,0,-.195],[.414,.004,.004,0,-.3]],8,
      {cores:(i,j)=>i<2 ? [j===3||j===4?'791338':rubi] : i===2 ? [lacre,.08,.09] : [luz,.05,.33]}).sai();
  }
  F.dois(s=>{
    // A juba acompanha o volume do braço e deixa três pontas nas laterais.
    for(const [z,y,k] of [[.16,.085,1],[-.074,.113,.93],[-.298,.113,.69]]) {
      F.em(s*.232,y,z,-.18,s*.38,-s*.45,k);
      F.lofa([[-.132,.085,.119],[.049,.156,.153,0,-.054],[.158,.124,.123,s*.045,-.17],[.263,.006,.007,s*.104,-.323]],7,
        {cores:i=>i===0?['711638']:i===1?[rubi]:[lacre,.05,.11]}).sai();
    }
  });
  // Cauda de cometa. Uma peça só libera quatro ossos para as solas.
  F.osso(13).cor(noite);
  F.curva([[0,-.006,.086],[0,-.024,-.095],[0,-.087,-.237],[0,-.058,-.374],[0,.033,-.495],[0,.147,-.563]],
    [.115,.096,.065,.061,.054,.04],8);
  F.em(0,.058,-.501,-.48).lofa([[-.052,.047,.059],[.054,.099,.102],[.161,.06,.063,0,.018],[.302,.002,.002,0,.075]],7,
    {cores:i=>i===0?[rubi]:i===1?[lacre,.04,.15]:[luz,0,.37]}).sai();
}

function perna(F, [b,x,dianteira,,a,l], i) {
  const s = Math.sign(x), k = dianteira ? 1 : .93;
  F.osso(b).cor(pele);
  F.lofa([[-a-.058,.084,.083],[-a+.024,.109,.13],[-.103,.155,.187],[.012,.149,.165],[.13,.09,.104],[.15,.044,.056]],8);
  F.em(s*.121,-.093,.018,.03,s*H,.29*s,k);
  F.cor(noite).chapa([[-.124,.052],[0,.11],[.084,.052],[.058,-.016],[.007,-.124],[-.047,-.022]],.059,.17);
  F.em(.003,0,.03).cor(lacre,.1,.53).chapa([[-.07,.052],[0,.079],[.054,.034],[.01,-.076],[-.015,.013]],.014,.34);
  F.sai().sai();
  F.osso(b+1).cor(noite);
  F.lofa([[.082,.069,.055],[.012,.113,.122],[-l*.38,.088,.093],[-l*.74,.079,.076],[-l,.092,.089],[-l-.035,.075,.067]],8,{e:2.35});
  F.cor(rubi).lofa([[-l+.026,.099,.096],[-l+.077,.09,.091],[-l+.128,.088,.085]],8,
    {e:2.5,cores:i=>i?[rubi]:[lacre,.05,.23]});
  F.osso(14+i).cor('372847');
  F.lofa([[-h,.107*k,.125*k,0,.036],[-.06,.131*k,.151*k,0,.04],[.009,.109*k,.113*k,0,.024],[.062,.062,.064]],8,{e:2.5});
  for(let j=-1;j<=1;j++){
    F.em(j*.08*k,0,(.135-.018*j*j)*k,0,.17*j);
    F.cor(pele).lofa([[-h+.002,.035*k,.04],[-.061,.055,.07],[-.02,.047,.061],[.002,.028,.026]],7);
    F.cor('f0c8b4').curva([[0,-.053,.037],[0,-.054,.079],[0,-.088,.127]],[.025,.023,.002],6).sai();
  }
}
function faz(){
  const F = new B.Forma(711);
  F.va = .047;
  tronco(F);
  cabeca(F);
  patas.forEach((p,i)=>perna(F,p,i));
  return F;
}

// Índices do esqueleto quadrúpede de 06c-dragao.
const Y=0, Z=1, PITCH=2, ROLL=3, YAW=4, ARCO=5, TORCE=6, PESCOCO=7,
  VIRA=10, CAB=11, INCLINA=13, BOCA=14, CAUDA=17, ERGUE=18, PE=20;
const pose = B.POSE;
class Hemofaga extends B.Quadrupede {
  constructor(n,tipo,corpo){
    super(n,tipo,corpo);
    this.g={...this.g,ht:.703,hz:-.43,a:.212,b:.218,pes:[0,.027,.22],
      pesc:[[4,.235]],boca:[0,-.091,.033],olha:[.018],cab:.042,
      rabo:[.052,-.24],cauda:[.56],desce:[-.07],perna:patas,passo:1.925,ergue:.187};
    this.alt=this.g.ht;
    this.C=[0,this.alt,.38];
    this.rab=new Float32Array(1);
    this.curva=new Float32Array(42);
    this.sola=new Float32Array(9);
  }

  // Reaproveita a trajetória do posto no motor. A curva é só numérica.
  ataque(V,e){
    const g=e.g, a=g.anim[0], carga=e.est==='carrega';
    const u=carga?lim(e.t/g.carga,0,1):1, tb=carga?-1:e.est==='bate'?e.t:.16+e.t;
    if (tb>=.16+g.rec*.55) return 9;
    const w=carga?-.05-.06*u:lim(tb/.13,0,1)+(tb>.13?.06:0);
    const A=this.curva;
    pose.golpe(A,a,w,this.m,null,this.C);
    const lado=A[pose.CT], passo=A[pose.QZ], dobra=A[pose.CP];
    const forte=suave(lim(u*1.75,0,1));
    V[Y]+=A[pose.QY]*.48;
    V[Z]=passo;
    V[YAW]=A[pose.QT]*.16;
    V[TORCE]=lado*.2;
    V[ROLL]=A[pose.CR]*.75;
    V[CAUDA]=-lado*1.8;
    V[ERGUE]=.26*forte;
    V[PITCH]=-.17*dobra;
    if(a.k==='p'){
      // Contrai as espáduas, estica o pescoço e fecha a mordida no fim da estocada.
      const av=(A[pose.GR+2]+.2)/.8;
      V[Z]=passo*.99-.056*(1-av)*forte;
      V[Y]-=.04*forte;
      V[TORCE]=lado*.15;
      V[VIRA]=-lado*.22;
      V[PITCH]-=.061*(1-av)*forte;
      V[PESCOCO]=.12*(1-av)-.13*av;
      V[CAB]=.132*forte-.078*av;
      V[BOCA]=carga?.12+.53*forte:1-.96*suave(lim((av-.58)/.45,0,1));
      for (let i=0;i<4;i++){
        const p=PE+i*3;
        V[p]=(i%2?1:-1)*.057*forte;
        V[p+2]=i<2?.206*av+.04*forte:-.152*av;
      }
    }else if(g.pula){
      // A batalha é a única dona da altura e da parábola do salto.
      const ar=carga?Math.sin(Math.PI*lim((u-.5)*2,0,1)):0;
      const impulso=carga?Math.sin(Math.PI*lim((u-.5)*4,0,2)):0;
      V[Y]=carga?-.16*forte*(1-ar):A[pose.QY]*.44-.025;
      V[PITCH]=.205*impulso-.05;
      V[PESCOCO]=.13*impulso;
      V[CAB]=.14-.35*dobra;
      V[BOCA]=.18+.68*Math.max(ar,1-lim(tb/.13,0,1))*forte;
      V[ERGUE]=.08-.32*impulso;
      for(let i=0;i<4;i++){
        const p=PE+i*3;
        V[p]=(i%2?1:-1)*.07*forte;
        V[p+1]=ar*(i<2?.154:.198);
        V[p+2]=(i<2?.16:-.132)*forte+ar*(i<2?.19:-.171);
      }
    }else if(g.f==='arco'){
      // Varre da direita para a esquerda com mandíbula e peito, cauda em contrapeso.
      V[TORCE]=lado*.42;
      V[VIRA]=lado*.79;
      V[INCLINA]=lado*.2;
      V[PESCOCO]=-.139*forte;
      V[CAB]=.075;
      V[BOCA]=.16+.49*forte+.24*(1-Math.abs(lado));
      V[Z]=.12*forte;
      V[PE]+=.14*lado; V[PE+3]+=.14*lado;
      V[PE+2]=.048*lado; V[PE+5]=-.048*lado;
    }else{
      // O leque de disparos nasce de um movimento de arremesso do focinho.
      const f=carga?0:lim(tb/.13,0,1);
      V[Z]=mist(-.152,.067,f)*forte;
      V[PITCH]=.099*forte-.12*f;
      V[TORCE]=.16*lado;
      V[VIRA]=.17*lado;
      V[PESCOCO]=.3*forte-.23*f;
      V[CAB]=.25*forte+.05*dobra;
      V[BOCA]=.094+(carga?.45:.93)*forte;
      V[ERGUE]=.4*forte;
    }
    return carga?u>.8?30:15:60;
  }

  atualiza(dt,e,t){
    const V=this.V, P=this.P, est=e.est;
    this.base(V,dt,e,t);
    // Diagonal adiantada em repouso. A passada natural assume no trote.
    const apoio=(1-this.run)*.092;
    V[PE+2]-=apoio; V[PE+5]+=apoio;
    V[PE+8]+=apoio; V[PE+11]-=apoio;
    V[BOCA]+=.055;
    let k=9;
    if(e.g?.anim?.[0] && (est==='carrega'||est==='bate'||est==='recupera')) k=this.ataque(V,e);
    else if(est==='quebrado'||est==='cai'||est==='levanta'||est==='nasce'){
      const v=est==='levanta'||est==='nasce'?1-suave(lim(e.t/.4,0,1)):1;
      V[Y]=-.136*v;
      V[PITCH]=-.036*v;
      V[CAB]=-.22*v;
      V[VIRA]=.27*v;
      V[INCLINA]=.21*v;
      V[BOCA]=.2*v;
      for(let i=0;i<4;i++){
        V[PE+i*3]=(i%2?1:-1)*.094*v;
        V[PE+i*3+2]=(i<2?.23:-.15)*v;
      }
      k=13;
    }else if(est==='tonto'||est==='recua'){
      const v=1-suave(lim(e.t/(e.tt||.52),0,1));
      V[Z]=-.16*v; V[PITCH]=.1*v; V[CAB]=.25*v;
      V[VIRA]=.52*v; V[BOCA]=.53*v; V[ERGUE]=-.3*v;
      k=25;
    }else if(est==='entra'||est==='fase'){
      const v=Math.sin(Math.PI*lim((e.t-.14)/.78,0,1));
      V[PITCH]=.11*v; V[PESCOCO]=.49*v; V[CAB]=.55*v; V[BOCA]=v;
      V[Y]-=.05*v; V[ERGUE]=.3*v;
    }
    const f=this.novo?1:1-Math.exp(-dt*k);
    for(let i=0;i<P.length;i++){
      const pe=i>=PE&&i<PE+12;
      // Encerra o passo quando a sola atinge o piso. Evita flutuar entre passadas.
      const direto=pe&&(est==='anda'||e.g?.pula&&(est==='carrega'||est==='bate'));
      P[i]=direto?V[i]:P[i]+(V[i]-P[i])*f;
    }
    this.novo=false;
    const alvo=P[CAUDA]*.59+Math.sin(t*2.7+this.sem*9)*.14;
    this.rab[0]+=(alvo-this.rab[0])*(1-Math.exp(-dt*(est==='bate'?31:10)));
  }

  // A cinemática inversa original termina no tornozelo. Cada uma das quatro
  // solas tem uma transformação rígida própria, com giro limitado no ar.
  grava(D,o,A,n){
    patas.forEach(([b,x,,,a,l],i)=>{
      const p=(b+1)*12, q=(14+i)*12, y=A[p+7]-l*A[p+5];
      const r=this.sola;
      pose.rot(r,Math.sign(x)*.13,lim((y-h)*1.55,0,.34),0);
      for(let j=0;j<3;j++){
        const k=q+4*j;
        A[k]=r[j*3]; A[k+1]=r[j*3+1]; A[k+2]=r[j*3+2];
        A[k+3]=A[p+j*4+3]-l*A[p+j*4+1];
      }
    });
    super.grava(D,o,A,n);
  }
}

// A batalha resolve a linha e o arco inteiros ao soltar. Projeta a magia das
// duas presas imediatamente. O corpo segue a janela original de avanço.
const tom=B.TOM.x07, {prepara,batida}=tom.ev, oficial=tom.oficial;
tom.ev.prepara=function(ev){
  if(ev.e.tipo!==id)return prepara.call(this,ev);
  const v=ev.e.aviso;
  if(v){
    if(!v.roxo)v.cor='f23764';
    v.forte=.76;
  }
  const q=this.bon.get(String(ev.e.id));
  if(!q||q.o<0)return B.PALCO_EV.prepara.call(this,ev);
  const m=q.b.ponto(this.el.dados,2,0,-.095,.34);
  this.ef.onda(1,...m,.84,.19,v?.roxo?'b583ff':'ed2854',.83);
};
tom.ev.batida=function(ev,b,h){
  const {e,v,g}=ev;
  if(e.tipo!==id)return batida.call(this,ev,b,h);
  const ef=this.ef;
  // Só encerra a luz do aviso deste golpe. O contorno não apaga as patas.
  if(v.id_!=null)for(const a of ef.av)if(a.dono===v.id_||v.pts&&String(a.dono).startsWith(v.id_+'_'))a.fora=.11;
  if(g.f==='linha'){
    const sn=Math.sin(v.yaw),cs=Math.cos(v.yaw);
    const q=this.bon.get(String(e.id));
    if(q){
      q.presas=[-1,1].map(s=>{
        const x=v.x+v.raio*sn+.21*s*cs,z=v.z+v.raio*cs-.21*s*sn;
        // Dois cortes do reservatório do jogo. No instante zero a textura
        // do corte já mostra a ponta e se dissipa nos 160 ms do avanço.
        ef.corte([e.x,e.y+.51,e.z],[sn,0,cs],[s*cs,.62,-s*sn],0,0,.215,v.raio,.228,'ff1544',1.35,1);
        const i=ef.iC*4;
        ef.cC.array[i+3]-=.068;
        return {i,s,x,y:this.P.altura(x,z)+.47,z,t:ef.cC.array[i+3]};
      });
    }
    this.cam.treme(.28);
    return;
  }
  if(g.f==='arco'){
    const sn=Math.sin(v.yaw),cs=Math.cos(v.yaw),a=v.medida*Math.PI/180;
    for(const [r,y] of [[v.raio,.66],[v.raio*.69,.49]]){
      ef.corte([e.x,e.y+y,e.z],[sn,0,cs],[cs,-.04,-sn],a,-a,r-.31,r,.28,'ff204c',1.02);
      ef.cC.array[ef.iC*4+3]-=.083;
    }
    this.cam.treme(.31);
    return;
  }
  // A aterrissagem e a salva usam as áreas do encontro, sem a espuma do dragão.
  B.PALCO_EV.batida.call(this,{...ev,g:{...g,anim:null}},b,h);
};
tom.oficial=function(p,b,e,q,dt){
  if(e.tipo!==id)return oficial.call(this,p,b,e,q,dt);
  if(e.aviso)e.aviso.forte=.76-.55*suave((e.aviso.t/e.aviso.carga-.83)/.17);
  if(!q.presas)return;
  if(e.est!=='bate'||q.o<0){q.presas=null;return;}
  const ef=p.ef, C=ef.cC.array;
  for(const {i,s,x,y,z,t} of q.presas){
    if(C[i+3]!==t)continue;
    const m=q.b.ponto(p.el.dados,2,s*.163,-.188,.315);
    C.set(m,i);
    const f=(ef.t+dt-t)/ef.cF.array[i+3];
    // Compensa apenas o alongamento visual do shader de corte em 08-efeitos.
    const k=1/(.82+.3*f);
    ef.cF.array.set([(x-m[0])*k,(y-m[1])*k,(z-m[2])*k],i);
    ef.cP.array[i+2]=1;
    ef.sujo.c=1;
  }
};

Object.defineProperty(B.TIPOS,id,{configurable:true,value:{
  cap:B.TIPOS[id].cap, arma:'nada', quad:'cria', rig:Hemofaga, faz,
  m:{esc:1,p:h,ret:2.46}
}});
})(window.BT);
