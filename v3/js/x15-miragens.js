// X15 • O segundo barco. PROPOSTA de arte para as miragens do lago.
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
  const base='x15_'+lista[0][0];
  for(const [k,esc,cab,sobe,cores] of lista){
    const T=TIPOS['x15_'+k];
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
class Lago{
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
    const v=k*this.m.esc,ang=yaw,c=cos(ang)*v,s=sin(ang)*v,i=o+180;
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
// Segmento de manga. As pontas locais (0,0,0) e (0,1,0) são as juntas.
function entre(D,o,id,mae,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,z);
  junta(D,o,id,mae,...a,Math.atan2(x,z),Math.atan2(h,y),0,1,Math.hypot(y,h),1);
}
const fundo=['0a1c35',.12],breu=['19132d',.12],azul=['173758',.19],capa=['136778',.21],mar=['168b9e',.19,.18],
      agua=['2eb7ca',.19,.18],lago=['48dddb',.21,.28],gelo=['99f7e7',.18,.47],espuma=['effffd',.12,.6],
      sol=['ffd679',.22,.24],ouro=['ec9b3d',.35,.13],palha=['e7a966',.17],linho=['f4e3bd',.08],
      luz=['faffc4',.12,1.54],rubi=['ff4b38',.13,.47],laca=['b7203b',.09],seda=['f2443b',.12,.14],
      cobre=['985646',.17],pele=['b77653',.08],barba=['2e203a',.1],pau=['db9358',.13];
// A espuma se dobra por cima da crista. As pontas seguem o rumo da pá.
function crista(F,s){
  F.em(0,0,0,0,0,0,[s,1,1]);F.inv=s<0;
  // Une a água das costas à espuma em duas camadas. A crista alta se
  // enrola para a frente. O lado do lenço quebra mais baixo.
  const a=[
    [.039,.259,.299,.176,.014],[.198,.367,.384,.241,-.011],[.358,.422,.431,.242,-.039],
    [.564,.367,.253,.491,-.067],[.729,.253,.194,.689,-.036],[.897,.164,.169,.746,.037],
    [1.038,.144,.163,.708,.115],[1.122,.116,.137,.599,.159],[1.126,.082,.112,.475,.2],
    [1.061,.056,.078,.447,.204],[.968,0,0,.492,.205]];
  F.lofa(a,9,{t1:0,cores:(j,i)=>j===0?azul:j<3?[agua,mar,capa,azul,fundo,capa,azul,mar,agua][i]:
    j<5?[lago,agua,mar,azul,capa,mar,agua,gelo,lago][i]:j===5?lago:j===6?gelo:espuma});
  F.curva([[.208,.177,.136],[.543,.252,.131],[.737,.441,.138],[.912,.639,.031],
    [1.016,.796,-.059],[1.005,.914,-.019],[.948,.944,.082],[.882,.901,.147],[.887,.82,.15]],
    [.096,.146,.116,.099,.075,.062,.056,.038,0],7,
    {cores:(j,i)=>j===0?capa:j<4?i%3?agua:mar:j===4?gelo:espuma});
  F.curva([[.128,.136,.137],[.371,.229,.248],[.528,.315,.225],[.659,.406,.211],[.758,.565,.189],[.753,.784,.19]],
    [.06,.078,.083,.066,.054,0],6,perfil(mar,agua,lago,gelo,espuma));
  F.inv=false;F.sai();
}
function reflexo(){
  const F=new Forma(1500);
  // A parte inferior se dissolve em água, sem os sapatos do piloto da escolta.
  F.osso(0).lofa([[0,.498,.334],[.061,.533,.392],[.153,.389,.292],[.263,.269,.214],
    [.433,.243,.167],[.634,.258,.191],[.87,.221,.159]],10,
    {cores:(j,i)=>j===0?agua:j===1?i%3?espuma:gelo:j===2?lago:[agua,mar,capa,agua,azul,mar,agua,mar,capa,azul][(i+j)%10]});
  for(const s of [-1,1]){
    F.em(s*.161,0,.027,0,.317*s,.0);
    F.lofa([[.026,.183,.206,.135*s],[.124,.204,.185,.158*s],[.225,.177,.162,.123*s],
      [.402,.12,.116,.05*s],[.599,.129,.125],[.752,.135,.146,0,-.069]],7,perfil(mar,agua,gelo,mar,azul));F.sai();
    F.osso(s<0?9:10);crista(F,s);F.osso(0);
  }
  // Faixa do uniforme, capa e fivela do piloto.
  F.osso(1).lofa([[-.034,.236,.163],[.024,.257,.176],[.096,.219,.17],[.146,.221,.166],
    [.18,.231,.171],[.37,.295,.195],[.478,.237,.171],[.551,.133,.139]],8,perfil(ouro,capa,laca,fundo,linho,linho,pele));
  placa(F,ouro,0,.115,.158,los(.097,.074),.046);
  placa(F,lago,0,.115,.187,los(.064,.048),.024);
  F.lofa([[-.011,.266,.049,0,-.411],[.019,.288,.055,0,-.398],[.331,.339,.091,0,-.205],
    [.468,.258,.164,0,-.114]],8,perfil(ouro,capa,azul));
  F.lofa([[.407,.181,.176],[.455,.259,.206],[.529,.211,.166],[.568,.184,.155]],9,perfil(laca,seda,laca));
  for(const s of [-1,1]){
    F.osso(s<0?11:12).curva([[0,0,0],[-.151,.017*s,-.047],[-.369,.053*s,-.117],[-.587,.116*s,-.246],
      [-.79-.083*s,.164*s,-.396]],[.038,.066,.048,.043,.004],5,{ach:1.4,cores:i=>s<0?laca:i<3?seda:rubi});
  }
  // Rosto copiado de Hadir. Aba, duas marcas claras e losango de latão.
  F.osso(2).cor(...pele).lofa([[-.18,.144,.136],[-.07,.222,.198],[.079,.231,.209],[.202,.207,.177]],9,{e:3.41});
  F.cor(...barba).lofa([[-.244,.084,.086,0,.081],[-.177,.158,.133,0,.056],
    [-.104,.202,.204,0,.01],[-.065,.217,.184,0,.023]],9,{e:3.45});
  F.lofa([[-.11,.231,.14,0,-.078],[.218,.247,.192,0,-.042]],8);
  for(const s of [-1,1]){
    F.em(s*.217,-.035,-.004).cor(...pele).bola(.047,.066,.055,6,3).sai();
    F.em(s*.235,-.085,.019).cor(...ouro).bola(.027,.038,.026,5,3).sai();
    F.em(s*.099,.006,.195,0,.19*s,.16*s);
    F.cor(...breu).caixa(.098,.079,.041,.009);
    F.em(0,-.003,.023).cor(...luz).caixa(.062,.049,.014,0).sai();
    F.em(-.005*s,.059,-.001,0,0,.102*s).cor(...barba).caixa(.135,.035,.047,.007).sai();
    F.sai();
    F.cor(...barba).curva([[0,-.071,.207],[.077*s,-.086,.217],[.164*s,-.124,.159]],[.026,.043,.019],5);
  }
  F.em(0,-.041,.209).cor(...cobre).lofa([[-.036,.043,.047],[.004,.04,.046],[.067,.018,.016,0,-.021]],5).sai();
  F.em(0,.132,-.011,-.069,0,-.052);
  F.lofa([[-.021,.249,.241],[.019,.291,.26],[.042,.437,.386],[.078,.451,.401],[.144,.285,.266],
    [.234,.276,.246],[.261,.259,.235],[.333,.217,.181],[.364,.15,.132]],13,
    perfil(fundo,cobre,ouro,palha,capa,fundo,palha,sol));
  placa(F,ouro,0,.19,.254,los(.084,.079),.044);
  placa(F,rubi,0,.19,.282,los(.046,.047),.028);
  for(const s of [-1,1])placa(F,linho,s*.114,.19,.236,los(.021,.032),.041);
  F.sai();
  for(const s of [-1,1]){
    const j=s<0?3:6;
    F.osso(j).lofa([[-.199,.069],[.121,.121],[.754,.11],[.938,.126],[1.121,.109]],7,perfil(linho,linho,capa,azul));
    F.osso(j+1).lofa([[-.096,.089],[.19,.093],[.43,.068],[.504,.064],[.583,.062],[.643,.04]],7,perfil(capa,pele,fundo,ouro,pele));
    F.osso(j+2).lofa([[-.093,.064],[-.074,.091],[.071,.094],[.096,.057]],7,perfil(fundo,pele,fundo));
    F.em(0,0,-.057).cor(...pele).lofa([[-.072,.045,.067],[-.038,.061,.091],[.041,.062,.094],[.056,.051,.078]],6).sai();
    F.em(-.06,s*.041,.061).cor(...cobre).bola(.054,.065,.052,5,3).sai();
  }
  // O engate da corrente de Velaryn coincide com a ponta dourada do remo.
  F.osso(13).lofa([[-2.33,.067],[-2.219,.061],[-2.153,.041],[-1.97,.04],[-1.934,.05],[-1.873,.05],
    [-1.816,.041],[-1.262,.04],[-1.208,.051],[-1.143,.048],[-1.12,.044],[-.659,.041],[-.61,.063],[-.548,.075]],7,
    perfil(cobre,fundo,pau,ouro,azul,ouro,pau,ouro,ouro,pau,pau,ouro,sol));
  F.lofa([[-.569,.067,.049],[-.484,.11,.058],[-.231,.163,.068],[-.123,.179,.064],[-.056,.144,.046],[0,.093,.036]],8,
    {e:3.21,cores:(j,i)=>j===0?ouro:j===3?sol:j===4?luz:i%4===0?mar:capa});
  for(const a of [0,PI]){
    F.em(0,-.284,0,0,a);
    placa(F,gelo,0,.015,.059,los(.082,.172),.027);
    placa(F,agua,0,.015,.075,los(.046,.105),.017);F.sai();
  }
  return F;
}
class Remador extends Lago{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,rodando=n==='cirandar',sopro=e.est==='sopra',car=e.est==='carrega',rec=e.est==='recupera';
    const chefe=this.tipo==='x15_chefe',bruto=!!this.guia.quad,duplo=this.tipo==='x15_o1';
    const alto=e.est==='entra'||e.est==='fase',prep=alto?sin(PI*lim(e.t/1.3,0,1)):0;
    const vento=.027*sin(t*.926+this.sem*7),marcha=v*sin(a);
    const acao=sopro?1:u,volta=rodando&&rec?su(e.t/.744):0;
    const g1=rodando?0:g,apresto=acao*(1-g1),golpe=g1*acao;
    const torce=.19*(1-acao)*vira+.047*marcha+.022*w;
    const pica=bruto||['chicote','garra'].includes(n);
    // Nas batidas diretas a face larga da pá chega ao eixo no começo da recuperação.
    const larga=duplo||chefe?1.30:1.268;
    let arco=torce+apresto*(pica?-.38:.432)-golpe*(larga+((n==='fisga'||n==='bote'||pica)?.063:.818)*r);
    let ang=-.485+.087*w+.112*marcha+.18*dor;
    let punho=.469+.021*w+.038*marcha-.076*dor;
    if(rodando){
      // A corrente e o remo giram juntos por 2s, com antecipação e desaceleração.
      const fim=e.g.dura*8.5-larga;
      const arcoG=car?-larga*su(e.t/e.g.carga):sopro?e.t*8.5-larga:rec?fim+(6*PI-fim)*(1-(1-volta)**2):0;
      arco=torce*(1-acao)+arcoG;
      ang=ang*(1-acao)+(car?sin(e.t/e.g.carga*PI)*.999:0)*acao;
      punho+=(car?.106*sin(e.t/e.g.carga*PI):-.097)*acao;
    }else{
      ang=ang*(1-acao)+apresto*(pica?1.128:.549)-golpe*(pica?.262:.046);
      punho=punho*(1-acao)+apresto*(pica?.484:.421)+golpe*(pica?.462:.374);
    }
    ang+=prep*1.2;
    const h=.681+.036*w+.032*marcha+.068*baixa-.238*cai-.041*golpe;
    ang=Math.max(ang,-Math.asin(lim((h+punho-.097)/1.559,.12,.94)));
    const alcance=.457+.045*prep+.025*apresto+.09*golpe+.039*v;
    const eleva=(chefe?1.15:duplo?.868:.609)+.068*w+.112*acao+.11*prep-.291*cai;
    junta(D,o,0,15,0,0,0,arco,0,0,1,h/.681,1);
    const recuo=chefe||duplo?.294:.347;
    for(const s of [-1,1]){
      junta(D,o,s<0?9:10,15,-recuo*sin(arco),0,-recuo*cos(arco),arco,0,0,
        (chefe?1.321:duplo?1.08:.897)+.042*acao,eleva*(s<0?.729:1.16)+s*.062*sin(5.7*t),1);
    }
    junta(D,o,1,15,0,h,0,arco,0,0);
    junta(D,o,2,1,0,.696,.028,-.24*arco*(rodando?0:1),.173*inclina-.127*dor+.178*cai,.127*gira+vento);
    for(const s of [-1,1])junta(D,o,s<0?11:12,1,-.107,.476,-.111,-.477-.358*v+.167*w,.054*sin(7*t+s),.089*w+.09*apresto);
    const comprimento=1.559;
    junta(D,o,13,1,comprimento*cos(ang),punho+comprimento*sin(ang),alcance,0,0,ang-H);
    for(const s of [-1,1]){
      const j=s<0?3:6;
      const ombro=[s*.222,.371,.018],mao=[s*.271*cos(ang),punho+s*.271*sin(ang),alcance];
      const cotovelo=[s*(.386+.046*apresto),.5*(ombro[1]+mao[1])-.129,.134+.036*golpe];
      entre(D,o,j,1,ombro,cotovelo);entre(D,o,j+1,1,cotovelo,mao);
      junta(D,o,j+2,13,0,s*.271-comprimento,0);
    }
  }
}
familia(Remador,reflexo,[
  ['t0',.75,1.21,.002],
  ['t2',1.01,1.28,.012,{'136778':'6b3688','e7a966':'ee9381','2eb7ca':'9a8eea','168b9e':'4f66b1','48dddb':'dbaaff','f2443b':'fa6b36'}],
  ['t5',1.637,1.36,.006,{'136778':'8c3349','e7a966':'db7a4f','2eb7ca':'f86a65','168b9e':'b5496a','48dddb':'ffa887','99f7e7':'ffe1a1','f2443b':'ffad43'}],
  ['o1',1.113,1.253,.006,{'b77653':'67b8c3','985646':'244b69','e7a966':'1d415e','136778':'fba859','ec9b3d':'91e4f0','2e203a':'144b68','db9358':'67c9cc','f2443b':'ff6375','f4e3bd':'4598b1'}],
  ['chefe',1.29,1.292,.013,{'b77653':'5cabc0','985646':'1f617f','db9358':'fff6ce','e7a966':'eafffc','f4e3bd':'d8fbff','136778':'0b436f','2eb7ca':'2e8ddb','168b9e':'124798','48dddb':'63f5ff','99f7e7':'ffffff','f2443b':'fd324d'}]
]);

// Cirandar usa a mesma corrente do cais. Enquanto o golpe está ativo, a
// ponta de sal conduz os elos entre a pá e o limite do aviso circular.
const tom=B.TOM.x15,anterior=tom.oficial;
tom.oficial=function(p,b,e,q,dt){
  const car=e.est==='carrega';
  if(e.tipo==='x15_chefe'&&car&&['fisga','chicote'].includes(e.g?.id)&&q.o>=0){
    const m=q.b.ponto(p.el.dados,13,0,0,0),a=p.t*17,r=.75+.35*su(e.t/e.g.carga);
    B.KITE.corrente(p,m,[m[0]+sin(e.yaw)*sin(a)*r,Math.max(e.y+.88,m[1]+cos(a)*r),m[2]+cos(e.yaw)*sin(a)*r],0,1);
    return;
  }
  if(e.tipo!=='x15_chefe'||e.g?.id!=='cirandar'||(!car&&e.est!=='sopra'))return anterior.call(this,p,b,e,q,dt);
  if(q.o<0)return;
  const m=q.b.ponto(p.el.dados,13,0,0,0),ang=Math.atan2(m[0]-e.x,m[2]-e.z);
  const u=car?su(e.t/e.g.carga):1;
  const R0=Math.hypot(m[0]-e.x,m[2]-e.z),R=R0+.331+(e.g.raio*.97-R0-.331)*u;
  let A=m;
  for(let i=1;i<=3;i++){
    const h=i/3,r=R0+(R-R0)*h,a=ang-.785*h*h*u;
    const v=[e.x+r*sin(a),m[1]+Math.max(e.y+.897-m[1],(e.y+1.25-m[1])*u)*h+.162*sin(PI*h),e.z+r*cos(a)];
    B.KITE.corrente(p,A,v,0,i===3);A=v;
  }
  if(!car){
    const a=ang-.785;
    if((e.fxT=(e.fxT||0)-dt)<=0){
      e.fxT=.07;
      p.ef.corte([e.x,e.y+1.25,e.z],[sin(a),0,cos(a)],[cos(a),0,-sin(a)],.1,-1.1,R*.72,R*1.02,.22,'93f9ff',1.1);
    }
    p.poeira(A[0],e.y,A[2],.3,1);
  }
}

// Sereias de Sal do Cinturão. As faixas desenham o contorno do rosto,
// do busto e do reflexo. Visto de frente, o céu atravessa o centro vazio.
const ameixa=['592056',.19,.15],coral=['eb445e',.12,.21],ambar=['ff8538',.11,.28],raio=['ffe681',.08,.46];
function tira(F,P,W,cores,esp=.046){
  const R=P.map(([x,y,z],j)=>{
    const w=W[j],e=w?esp:0;
    return [[x,y,z+e],[x+w,y,z],[x+w*.675,y,z-e],[x-w*.875,y,z-e],[x-w,y,z],[x-w*.52,y,z+e*.78]];
  });
  F.pele(R,{cores:(j,i)=>cores[i],t0:0,t1:0});
}
const faixa=[ambar,coral,ameixa,coral,sol,raio];
function miragem(){
  const F=new Forma(1501);
  F.osso(0).lofa([[0,.157,.147],[.047,.109,.095],[.096,.132,.085],[.217,.031,.028],[.267,0,0]],6,perfil(coral,ambar,raio,sol));
  for(const s of [-1,1]){
    F.osso(s<0?3:6);
    tira(F,[[.052*s,.018,0],[.188*s,.146,.011],[.276*s,.344,.041],[.21*s,.491,.077],[.134*s,.664,.075],
      [.177*s,.881,.108],[.329*s,1.068,.105],[.452*s,1.213,.033],[.493*s,1.333,-.097]],
      [0,.063,.118,.093,.06,.073,.117,.112,0],faixa,.063);
    tira(F,[[.041*s,.363,.01],[.118*s,.574,-.023],[.266*s,.712,-.078],[.401*s,.947,-.139],
      [.487*s,1.153,-.179],[.508*s,1.296,-.178],[ .447*s,1.452,-.159]],
      [0,.038,.069,.084,.087,.052,0],[coral,ameixa,azul,ameixa,ambar,coral]);
    F.curva([[.194*s,.849,.106],[.344*s,.978,.168],[.534*s,1.164,.085],[.561*s,1.314,.037],[.521*s,1.451,.012]],
      [0,.037,.044,.028,0],5,perfil(coral,ambar,raio,luz));
    F.osso(s<0?4:7);
    tira(F,[[.526*s,.261,-.311],[.559*s,.314,-.227],[.578*s,.592,.013],[.603*s,.828,.139],
      [.516*s,1.046,.108],[.431*s,1.239,.026],[.357*s,1.274,-.015]],
      [0,.052,.039,.061,.084,.064,0],[raio,coral,ameixa,coral,ambar,luz],.052);
    F.osso(2);
    tira(F,[[.032*s,-.246,.017],[.16*s,-.113,.063],[.199*s,.026,.017],[.161*s,.148,-.011],
      [.113*s,.237,-.036],[.156*s,.313,-.094]], [0,.068,.082,.062,.049,0],faixa,.094);
    tira(F,[[.201*s,-.133,.027],[.238*s,.006,.011],[.211*s,.146,-.054],
      [.102*s,.261,-.095],[0,.415,-.145]], [0,.063,.052,.065,0],[coral,ameixa,azul,ameixa,coral,ambar],.078);
    F.curva([[0,-.183,.062],[.093*s,-.126,.107],[.155*s,-.059,.088],[.114*s,.047,.076],
      [.039*s,.121,.05],[0,.218,-.015]],[0,.024,.046,.043,.029,0],5,perfil(luz,raio,luz,ambar,sol));
    F.cor(...ameixa).curva([[0,-.163,.034],[.166*s,-.127,-.081],[.277*s,-.027,-.173],[.319*s,.112,-.299]],[0,.063,.076,0],5);
  }
  placa(F,coral,0,.019,.124,los(.121,.063),.061);
  placa(F,luz,0,.017,.158,los(.077,.048),.023);
  placa(F,ameixa,0,.016,.172,los(.019,.039),.014);
  placa(F,raio,0,.207,-.072,los(.058,.102),.056);
  // Vazios de cada lado da luz. As duas pontas formam uma lança de sal
  // na estocada e enquadram a saída do virote na atiradora.
  F.osso(13);
  for(const s of [-1,1]){
    tira(F,[[0,0,0],[s*.174,.116,-.01],[s*.238,.287,-.011],[s*.167,.517,0],[s*.039,.832,.001],[0,1,0]],
      [0,.071,.074,.039,.031,0],[raio,ambar,ameixa,coral,sol,luz],.033);
  }
  F.lofa([[.019,0],[.174,.043],[.317,.067],[.514,.042],[1.037,0]],5,perfil(ameixa,coral,sol,luz));
  return F;
}
class Sal extends Lago{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const tiro=this.tipo==='x15_t3',muro=this.tipo==='x15_t4',aviso=u*(1-g),fere=u*(muro?g*g*g:g);
    const fr=.045*w+.044*v*sin(a),d=.044*aviso-.073*fere;
    junta(D,o,0,15,0,0,0,0,0,0);
    junta(D,o,2,0,.017*w+.031*vira,1.496+.06*baixa+fr+.052*aviso-.348*cai,.033-d-.128*dor,
      .193*vira,.308*inclina+.321*cai,.214*gira-.277*dor);
    for(const s of [-1,1]){
      const m=s<0?3:6;
      junta(D,o,m,0,0,0,0,.164*sin(4*t+s)-.067*vira,.047*w+.062*v-.049*aviso+.097*fere,s*(.029*w-.081*aviso+.038*fere),1,1+fr*.33-.23*cai,1);
      junta(D,o,m+1,0,0,0,0,-s*(.122*sin(t*4.14+s)+.202*fere),-.491*v-.378*aviso+.201*fere,s*(.044*w-.064*dor),1,1+fr*.56-.194*cai,1);
    }
    const sy=tiro?.461-aviso*.19-fere*.216:muro?.697+.546*fere:.782+1.173*fere;
    const altura=tiro?(1.35/this.m.esc)*u+(1-u)*(.949+fr):.948+fr+.29*aviso-.04*fere;
    junta(D,o,13,0,0,altura,(tiro?.7/this.m.esc-sy*1.037*u:.365)+.084*fere*(tiro?0:1),0,H+(1-u)*(.487+.122*w),.012*w*(1-u),
      (muro?1.38:.786)+.634*aviso,sy,.891);
  }
}
familia(Sal,miragem,[
  ['t1',1,1.427,-.109],
  ['t3',.988,1.419,-.098,{'592056':'353f86','eb445e':'895ceb','ff8538':'ef75e7','ffe681':'ffb6e3','ffd679':'e8a6ff'}],
  ['t4',1.053,1.425,-.113,{'592056':'153b63','eb445e':'168b9e','ff8538':'48dddb','ffe681':'b5fbff','ffd679':'86ccff'}]
]);

// A Flor da Miragem cresce em pé. As pétalas externas abrem um arco
// voltado para a presa e o avesso deixa a nervura bem à vista.
const raiz=['072f48',.16],folha=['009882',.21,.08],nervo=['b8f476',.16,.22],
      vinho=['671f56',.15],rosa=['cd235d',.13,.13],hibisco=['fa5478',.11,.16],
      claro=['ffad9e',.08,.12],creme=['fff4bd',.13,.37],laranja=['ff7643',.17,.16];
function petala(F,paleta,k=1){
  const contorno=[[0,.019,.026,0],[.122,.073,.059,.014],[.316,.128,.089,.044],
    [.478,.134,.073,.098],[.621,.071,.041,.206],[.684,.028,.044,.281],[.739,0,0,.362]];
  F.pele(contorno.map(([y,w,m,z])=>[[0,k*y,z+m],[w*.71,k*y,z+m*.46],[w,k*y,z],[w*.62,k*y,z-m*.51],
    [0,k*y,z-m*.67],[-w*.72,k*y,z-m*.47],[-w,k*y,z],[-w*.67,k*y,z+m*.41]]),
    {t1:0,cores:(j,i)=>paleta[j===5?5:i===3||i===4?Math.max(0,j-1):i===7||i===0?Math.min(5,j+1):j]});
}
function flor(){
  const F=new Forma(1502);
  F.osso(0).lofa([[0,.113,.097],[.107,.084,.061],[.428,.062,.063,-.136,-.093],[.691,.047,.057,-.103,-.127],
    [.878,.078,.067,-.023,-.074],[1,.171,.135]],7,
    {cores:(j,i)=>i===0?nervo:i%2?folha:raiz});
  for(const s of [-1,1]){
    F.em(-.093,s<0?.274:.237,-.036,-.546,s*.174,-s*1.067);
    petala(F,[raiz,raiz,capa,folha,folha,nervo],.536);F.sai();
    F.em(-.091,s<0?.274:.243,-.046,-1.083,.34*s,-.419*s,.711);
    F.curva([[0,0,0],[.21*s,.127,-.016],[.329*s,.266,-.051],[.424*s,.441,.113]], [.034,.048,.019,0],5,perfil(folha,nervo,creme));F.sai();
  }
  F.osso(2).em(0,0,.012,H);
  F.lofa([[-.349,.056,.076],[-.194,.293,.286],[-.047,.314,.275],[.112,.253,.213],[.158,.178,.137]],
    11,perfil(raiz,folha,vinho,breu));F.sai();
  for(let j=-4;j<=4;j++){
    F.osso(7+j);
    petala(F,[vinho,rosa,hibisco,claro,claro,creme],j%2?.867:1);
  }
  for(const s of [-1,1]){
    // A boca fecha o arco pelo lado de dentro. Duas lâminas em leque
    // acompanham o gesto antes da investida.
    F.osso(s<0?13:14);
    for(let i=-1;i<2;i++){
      F.em(.024*s,i*.107,0,.34,0,s*(-1.447+i*.488),.59);
      petala(F,[vinho,rosa,laranja,ouro,sol,creme]);F.sai();
    }
    F.osso(2);
    F.em(.114*s,.029,.143,0,.217*s,.289*s);
    placa(F,ameixa,0,0,0,los(.118,.083),.065);
    placa(F,luz,0,.011,.037,los(.083,.045),.031);
    placa(F,breu,0,.011,.054,los(.018,.034),.015);F.sai();
    F.em(.095*s,.137,.089,.723,0,-s*.527);
    F.lofa([[0,.027],[.142,.022],[.174,.039],[.22,.021]],6,perfil(ouro,sol,creme));F.sai();
    F.em(.123*s,-.081,.119,-.467,0,-s*.396);
    F.lofa([[-.106,0],[-.034,.035],[.015,.042]],6,perfil(creme,sol));F.sai();
    F.em(.058*s,-.168,.082,.809,0,-s*2.823,.43);
    petala(F,[vinho,rosa,hibisco,claro,rosa,ouro]);F.sai();
  }
  F.osso(2);
  placa(F,ouro,0,.151,.102,los(.072,.094),.073);
  placa(F,sol,0,.151,.148,los(.038,.061),.036);
  return F;
}
class Juncal extends Lago{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,rodando=n==='danca',fitas=n==='fitas',lado=n==='leque2'?1:-1;
    const aviso=(1-g)*u,abre=g*u;
    const h=1.098+.046*w+.031*sin(a)*v+.074*baixa+.118*aviso-.061*abre-.259*cai;
    const d=rodando?this.guia.giro:0;
    junta(D,o,0,15,0,0,0,d,0,0,1,h,1);
    const fora=!(rodando||fitas);
    junta(D,o,2,0,0,1,0,.177*vira+lado*(fora?(.737*aviso-.544*abre):0),
      .111*inclina-.114*aviso-.219*dor+.163*abre+.282*cai,.122*gira+.076*w,1,1/h,1);
    for(let j=-4;j<=4;j++){
      const m=-j*.51,r=.236;
      const fecha=(.044*sin(t*3.21+j)+.134*aviso-.129*abre+.101*cai);
      junta(D,o,7+j,2,-r*sin(m),r*cos(m),-.196,Math.sin(m)*fecha,Math.cos(m)*fecha,m);
    }
    for(const s of [-1,1]){
      const leque=fora&&s===lado?1:0;
      const av=aviso*(leque?-.577:.17),golpe=abre*(leque?.945:.247),varre=av+golpe;
      junta(D,o,s<0?13:14,2,.175*s,-.047+.017*w,.178,-s*(.213+varre),.223*aviso,-.081*s,1,1,1+golpe*.41);
    }
  }
}
familia(Juncal,flor,[['o2',1.069,2.784,.135]]);

// Peixe e raiz sob as ilhas. A rocha negra forma a corcova, um
// prolongamento atrás da nuca, as brânquias e duas garras desiguais.
const onix=['0d1028',.29],xisto=['27243c',.21],pedra=['313d58',.26],mica=['516387',.29],
      musgo=['087e77',.15,.17],salitre=['66e8bf',.13,.29],olho=['fff7ab',.07,1.07],
      fenda=['ba6049',.18,.1],ambarF=['f7b151',.18,.32];
function espinho(F,h,r,lado=1){
  F.lofa([[0,.94*r,r],[h*.22,r,.87*r],[h*.41,.87*r,.75*r,.11*lado*r,-r*.153],
    [h*.714,.62*r,.43*r,.217*lado*r,-r*.763],[h,0,0,.073*lado*r,-r*1.26]],6,
    {t1:0,cores:(j,i)=>j===0?musgo:j===1?i%2?xisto:pedra:j===2?i%2?pedra:mica:salitre});
}
function garra(F,s){
  F.lofa([[-.337,.167,.159],[-.186,.302,.29],[.123,.321,.255],[.284,.244,.204],[.404,.131,.131]],7,
    {e:3.5,cores:(j,i)=>[onix,xisto,i%3?pedra:xisto,mica][j]});
  F.em(.155*s,.141,.034,-.289,0,-.946*s);espinho(F,.438,.135,s);F.sai();
  F.em(.007,.179,-.027,-.323,0,-.127*s);espinho(F,.384,.097,s);F.sai();
  for(let j=-1;j<2;j++){
    const d=Math.abs(j);
    F.em(j*.206,.042,.111,0,j*.173,0);
    F.curva([[0,0,-.109],[0,.033,.126],[0,.117,.333],[0,.051,.589-d*.067],[0,-.117,.726-d*.1],
      [0,-.347,.683-d*.124],[0,-.479+d*.042,.562-d*.115]],[.124,.154,.147,.131,.088,.051,0],6,
      {cores:(j,i)=>j===0?xisto:j===1?i%2?pedra:xisto:j===2?i%3?mica:musgo:j===3?pedra:j===4?onix:salitre});
    F.sai();
  }
  F.curva([[-.041*s,-.13,-.053],[-.104*s,-.226,.083],[-.097*s,-.354,.204],[0,-.419,.331],[0,-.363,.41]],
    [.157,.161,.114,.089,0],6,perfil(onix,xisto,mar,salitre));
}
function onixVivo(){
  const F=new Forma(1503);
  F.osso(0);
  F.lofa([[0,.67,.569],[.061,.723,.583],[.137,.532,.504],[.333,.38,.393],[.71,.429,.383,0,-.116],
    [.92,.489,.454,0,-.231],[1.193,.524,.476,0,-.307]],10,
    {cores:(j,i)=>j===0?capa:j===1?i%3?lago:gelo:j===2?mar:i%4?raiz:musgo});
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      F.em(0,0,0,0,s*(.264+j*1.159));
      F.curva([[0,.019,.636],[s*.231,.139,.533],[s*.292,.246,.367],[s*.229,.549,.303],[0,.923,.256],[0,1.132,.086]],
        [0,.116,.124,.163,.191,.151],7,{cores:(j,i)=>j===0?agua:j===1?mar:i===0?musgo:pedra});F.sai();
    }
  }
  F.osso(1);
  F.lofa([[-.389,.286,.318,0,-.261],[-.207,.603,.479,0,-.298],[.099,.795,.584,0,-.264],
    [.421,.782,.641,0,-.189],[.698,.666,.611,0,-.068],[.879,.471,.414,0,.059],[.931,.216,.238,0,.112]],11,
    {cores:(j,i)=>j===0?raiz:j===1?onix:j===2?xisto:i%2?pedra:xisto});
  // A espinha descreve o mesmo arco das costas, com a ponta mais alta voltada à cauda.
  for(let i=-2;i<=2;i++){
    for(let j=0;j<3;j++){
      const n=Math.abs(i);
      F.em(i*(.253-j*.018),.814-.164*j*j-n*n*.048,.007-.414*j,-.27-.674*j,.239*i,-.278*i);
      espinho(F,(.746-.114*n)*(1-.137*j),.196-n*.023,i);F.sai();
    }
  }
  for(const s of [-1,1]){
    F.curva([[s*.104,.203,.337],[s*.477,.295,.289],[s*.671,.498,-.071],[s*.417,.735,-.354],
      [s*.364,.644,-.679]],[.048,.088,.082,.073,.014],6,perfil(raiz,musgo,salitre,raiz));
    for(let j=0;j<2;j++){
      F.em(.57*s,.464,-.13-.223*j,-.47-j*.64,.196*s,-s*1.021);
      espinho(F,.727-j*.152,.153,s);F.sai();
    }
  }
  F.osso(2).em(0,.023,0,H);
  F.lofa([[-.423,.355,.391],[-.199,.62,.503],[.093,.634,.498],[.313,.499,.312],[.441,.299,.167]],10,
    {e:3.287,cores:(j,i)=>j===0?onix:j===1?xisto:j===2?i%2?xisto:pedra:onix});F.sai();
  for(const s of [-1,1]){
    F.em(.277*s,.096,.338,0,.436*s,.364*s);
    placa(F,raiz,0,0,0,los(.271,.143),.133);
    placa(F,olho,0,0,.064,los(.196,.069),.044);
    placa(F,espuma,.012*s,0,.093,los(.073,.058),.024);
    F.em(-.017*s,.138,-.05,.317,0,.112*s).cor(...xisto).caixa(.504,.173,.219,.046).sai();
    F.sai();
    for(let j=0;j<3;j++){
      F.em(.47*s,.172-.133*j,.04,0,.183*s,-s*(.964+.298*j),1-.054*j);
      F.curva([[0,0,0],[0,.167,.011],[0,.273,-.091],[0,.385,-.267],[0,.452,-.529]],
        [.099,.127,.137,.077,0],6,{ach:.73,cores:(j,i)=>j===0?musgo:j===1?i%2?salitre:musgo:j===2?pedra:xisto});F.sai();
    }
    F.curva([[.419*s,-.112,.191],[.458*s,-.233,.366],[.491*s,-.423,.495],[.571*s,-.481,.377],[.673*s,-.475,.304]],
      [.063,.078,.053,.027,0],5,perfil(raiz,musgo,lago,salitre));
    F.em(.282*s,-.128,.3,0,.306*s,.194*s);
    F.lofa([[-.268,0,0,.043*s,.14],[-.12,.064,.061,.024*s,.124],[.033,.086,.067,0,.042]],
      5,perfil(creme,mica));F.sai();
    F.em(.144*s,-.131,.414);F.lofa([[-.13,0],[.043,.068]],5,perfil(gelo));F.sai();
  }
  F.osso(12).lofa([[-.186,.167,.146,0,.081],[-.129,.274,.223],[.023,.421,.267],[.062,.366,.226]],8,
    perfil(musgo,xisto,pedra));
  for(let i=-2;i<=2;i++)F.em(i*.119,.034,.202-.011*i*i).lofa([[0,.058],[.086,0]],5,perfil(salitre)).sai();
  for(const s of [-1,1]){
    const j=s<0?3:6;
    F.osso(j).lofa([[-.124,.144],[.081,.309],[.378,.281],[.774,.217],[1.11,.178]],8,
      {cores:(j,i)=>j===0?musgo:j===1?i%2?xisto:mica:j===2?pedra:raiz});
    F.osso(j+1).lofa([[-.139,.134],[.041,.213],[.387,.196],[.814,.222],[.94,.204],[1.15,.169]],7,perfil(musgo,raiz,xisto,musgo,onix));
    F.osso(s<0?13:14);garra(F,s);
  }
  return F;
}
class Nahr extends Lago{
  escreve(D,o,x,y,z,yaw,k,e,t){
    const {u,g,r,v,a,w,cai,dor,vira,inclina,baixa,gira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
    const n=e.g?.id,arco=n==='varrida',pula=n==='salto',treme=n==='pisada',aviso=u*(1-g),golpe=u*g;
    const h=1.11+.049*w+.043*sin(a)*v+.074*baixa-.319*cai+.134*aviso-.107*golpe;
    junta(D,o,0,15,0,0,0,0,0,0,1,h/1.15,1);
    junta(D,o,1,15,0,h,0,.116*vira,.084*inclina-.143*aviso+.069*golpe,.059*gira);
    junta(D,o,2,1,0,.279,.619,.148*vira,.127*inclina-.248*aviso+.21*golpe+.213*cai,.109*gira);
    junta(D,o,12,2,0,-.342-.131*aviso-.071*dor+.046*w,.223,0,.247*aviso);
    for(const s of [-1,1]){
      const j=s<0?3:6,dir=s<0?1:0,passo=v*sin(a)*s;
      const alto=aviso*(dir||treme||pula?1:.164);
      const bate=golpe*(dir||treme||pula?1:.214);
      const lado=s*(1.216+.021*passo+.177*alto+(arco?.418*alto-.563*bate*(1-.86*r):0));
      const frente=.631+.083*passo-.154*alto+(arco?1.164:1.022)*bate-.663*r*bate;
      const yG=.793+.069*w+.123*(1+passo)+alto*(arco?.431:1.128)-bate*.158-.182*cai;
      const a0=[s*.693,h+.281,.011],a1=[s*(1.239+.227*alto),.5*(h+.064+yG),-.138+.112*passo+.371*bate],a2=[lado,yG,frente];
      entre(D,o,j,15,a0,a1);entre(D,o,j+1,15,a1,a2);
      const es=dir?1.123:.846;
      junta(D,o,dir?13:14,15,...a2,-s*(.18+bate*.217),.04-.728*alto+.106*bate,.099*s*w,es,es,es);
    }
  }
}
familia(Nahr,onixVivo,[['o3',1.055,2.817,.182]]);
})(window.BT);
