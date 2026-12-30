// Velmourn, Hora Velada · Ceifeiro Falho. PROPOSTA de figurino para a
// aparição descrita em Criaturas Raras. Um único gancho, em repouso e em voo.
(function (BT) {
'use strict';
const id='x07_o3',tipo=BT.TIPOS[id];
const noite='151127',manto='332844',vinco='221c36',fita='695178',sombra='090817';
const cobre=['925771',.46],prata=['a9a6c7',.58],aço=['5d577c',.64],
      osso=['bcafbd',.22],lume=['70f6e3',.17,.62],bruma=['31878e',.28,.22];
const PI=Math.PI;
const solto={t0:0,t1:0};

// Capuz de frente alta e coroa puxada para trás. A orla dobra para dentro,
// até o fundo sem rosto. Cada ponto da borda tem seu próprio recuo.
function capuz(F){
  F.osso(2);
  const bordo=[[0,.437,.235],[.149,.325,.205],[.187,.204,.196],[.163,.077,.164],
    [.109,.017,.147],[0,-.058,.165],[-.124,.007,.147],[-.18,.084,.16],
    [-.178,.222,.197],[-.149,.325,.209]];
  const faixa=(s,dz=0,Y=0)=>bordo.map(([x,y,z])=>[x*s,.181+s*(y-.181)+Y,z+dz]);
  const topo=[[.012,.508,-.028],[.179,.39,-.048],[.244,.209,-.032],[.238,.095,-.053],
    [.211,.006,-.068],[0,-.081,-.051],[-.187,-.02,-.046],[-.235,.082,-.042],
    [-.237,.236,-.049],[-.137,.395,-.064]];
  const R=[faixa(.74,-.105),faixa(.81,-.018),faixa(.836,.002),faixa(.881,.008),faixa(.906,.005),faixa(1,-.012),
    topo,topo.map(([x,y])=>[x*.76-.032,y*.764+.054,-.222]),topo.map(([x,y])=>[x*.4-.107,y*.424+.145,-.31])];
  F.pele(R,{t0:0,cores:(j,i)=>{
    if(j===0)return [sombra];
    if(j===1)return [vinco];
    if(j===2)return i===0||i===9||i===4||i===5?lume:bruma;
    if(j===3)return aço;
    if(j===4)return [fita];
    return [i===0||i===9?'594367':i%2?manto:vinco];
  }});
  // Plano negro recuado. A boca da capucha permanece vazia no retrato.
  F.em(0,.167,.036).cor('01010a').lofa([[-.196,.12,.043],[-.11,.187,.059],[.099,.19,.06],[.221,.082,.049]],10,{e:5}).sai();
  F.cor('382c4b').curva([[.002,.383,-.009],[-.047,.385,-.184],[-.144,.291,-.291],[-.211,.196,-.354],[-.206,.123,-.411]],
    [.115,.099,.076,.034,.003],6,{ach:.68});
  F.cor('554163').curva([[.002,.462,-.071],[-.045,.447,-.181],[-.142,.353,-.284],[-.203,.217,-.348]],[.036,.034,.024,.001],5);
  F.em(0,.412,.235).cor(...aço).chapa([[0,.063],[.056,-.013],[0,-.102],[-.056,-.013]],.026,.24);
  F.em(0,-.009,.016).cor(...lume).chapa([[0,.04],[.019,0],[0,-.048],[-.019,0]],.008).sai().sai();
  for(const s of [-1,1]){
    F.cor(fita).curva([[s*.169,.148,.157],[s*.174,.059,.167],[s*.183,-.059,.155],[s*.139,-.162,.181]],
      [.023,.034,.039,.001],5,{ach:.56});
  }
}

// As pregas convergem como na saia de um sino.
function farrapo(F,corte,tom,borda,contraste){
  // [x,y,z,meia largura]. Frente e forro dividem a aresta.
  const camadas=corte.map(([x,y,z,w])=>[[x-w,y,z-.008],[x,y+.016,z+.022],[x+w,y-.007,z],[x,y-.009,z-.022]]);
  F.pele(camadas.reverse(),{cores:(j,i)=>i>1?[noite]:j===0?borda:[i===0?tom:contraste]});
}

function veste(F){
  F.osso(0).cor(noite).lofa([[.176,.169,.137],[-.106,.223,.157],
    [-.393,.172,.156,.026,-.051],[-.577,.116,.129,-.046,-.153],[-.774,.004,.004,-.131,-.292]],9);
  // A barra levita sobre o piso e se fecha em línguas de tecido em espiral.
  const longos=[.642,.457,.677,.505,.572,.72,.498,.669,.563,.411,.683,.53];
  for(let i=0;i<longos.length;i++){
    const t=i*PI/6,h=longos[i],k=i%2;
    F.em(0,0,0,0,t);
    farrapo(F,[[0,.126,.139,.083],[.008,-.067,.216,.081],[.028,-.28,.265,.093],
      [.013,-h*.743,.337,.069],[-.008,-h*.864,.363,.041],[-.073,-h,.384,.003]],
      k?'54385f':'3b3458',k?bruma:['57446d'],k?manto:vinco);
    F.sai();
  }
  F.osso(1).cor(vinco).lofa([[-.069,.195,.169],[.074,.174,.132],[.274,.219,.174],
    [.414,.293,.133],[.485,.127,.133],[.548,.077,.071]],10,{e:2.75});
  F.cor('534269').lofa([[-.031,.196,.167],[.013,.202,.173],[.094,.196,.151]],11);
  F.cor(...aço).lofa([[.017,.209,.179],[.053,.206,.17]],11,solto);
  for(const s of [-1,1]){
    // Nervuras costuradas no peitilho e bandas lascadas por cima dos ombros.
    for(let i=0;i<3;i++){
      const y=.121+i*.071;
      F.cor(i===2?'9582a4':'716382',.18).curva([[s*.016,y-.041,.171],[s*.085,y-.012,.172],
        [s*.159,y+.046,.133],[s*.196,y+.067,.064]],[.012,.029,.025,.008],5,{ach:.85});
    }
    F.em(s*.11,.012,.156,0,.31*s,.09*s);
    farrapo(F,[[0,.09,0,.042],[0,-.093,.048,.063],[s*.022,-.257,.089,.071],[.059*s,-.442,.144,.004]],'764865',cobre,'492b4b');
    F.sai();
    F.em(.188*s,.366,.122,0,.37*s,-.24*s);
    farrapo(F,[[0,.109,0,.051],[0,-.002,.028,.074],[-.013*s,-.106,.045,.056],[-.058*s,-.256,.089,.003]],'423052',bruma,'5c436b');
    F.sai();
  }
  F.cor(noite).manto([[.564,.191,.173],[.488,.272,.21],[.406,.377,.224],[.349,.419,.243]],.16,6.123,14,
    {dentro:'211a36',barra:u=>-.062*Math.abs(Math.sin(u*PI*5)),cores:(j,i)=>j===2?aço:[i%2?'493558':'312640']});
  F.cor(manto).manto([[.611,.217,.195],[.534,.259,.22],[.421,.356,.237]],.21,6.073,14,
    {dentro:'241731',barra:u=>-.044*Math.cos(u*PI*6),cores:(j,i)=>j?['483250']:[i%2?'5a4267':'6d526f']});
  // Fecho partido em duas metades, com uma chama fria aprisionada.
  for(const s of [-1,1]){
    F.em(.006*s,.346,.24).cor(...prata).chapa([[.006,.103],[.091,.041],[.075,-.019],[.009,-.096],[.029,.015]].map(([x,y])=>[x*s,y]),.04,.28).sai();
    F.cor(...aço).curva([[s*.041,.37,.234],[s*.108,.423,.223],[s*.212,.443,.174],[s*.312,.466,.086]],[.017,.026,.018,.012],6);
  }
  F.em(0,.347,.264).cor(...lume).lofa([[-.109,.002],[-.018,.033],[.047,.017],[.104,.002,.002,.011]],5).sai();

  F.osso(15);
  for(const s of [-1,1]){
    F.em(.171*s,.136,.016,0,2.94*s,.08*s);
    farrapo(F,[[0,.051,0,.128],[0,-.144,.064,.146],[.032*s,-.351,.161,.139],
      [.013*s,-.493,.241,.146],[-.014*s,-.674,.296,.091],[-.085*s,-.854,.427,.002]],
      '554269',bruma,'2e2847');
    F.sai();
  }
}

// Um elo fundido, de seção quadrada chanfrada. O fechamento compartilha o
// primeiro anel, inclusive a normal, evitando duas tampas no mesmo plano.
function elo(F,s=1){
  const V=[];
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    V.push(Array.from({length:4},(_,j)=>{
      const b=(j+.5)*PI/2,r=.019*Math.cos(b);
      return [s*(.043+r)*Math.sin(a),s*(.071+r)*Math.cos(a),s*.019*Math.sin(b)];
    }));
  }
  F.pele([...V,V[0]],solto);
}
function braco(F,s){
  const k=s<0?3:5;
  F.osso(k).cor(vinco).lofa([[.093,.071,.067],[.025,.109,.115],[-.081,.099,.106],
    [-.26,.066,.067],[-.327,.059,.061]],8);
  F.cor('524467').lofa([[-.121,.134,.143],[-.043,.151,.157],[.058,.144,.136],[.113,.059,.083]],8,
    {cores:(j,i)=>j===0?[i%2?'362744':'453655']:j===2?['645174']:[i%2?'554263':'473655']});
  F.cor(...prata).lofa([[-.127,.137,.145],[-.098,.145,.151]],8,solto);
  F.em(.11*s,.015,.104,0,.72*s).cor(...aço)
    .chapa([[0,.112],[.061,.012],[.041,-.078],[0,-.136],[-.051,-.059],[-.073,.026]],.036,.29);
  F.em(0,.023,.022).cor(...lume).chapa([[0,.051],[.018,.011],[0,-.066],[-.018,.011]],.01).sai().sai();
  F.osso(k+1).cor(manto).lofa([[.058,.054,.061],[-.043,.087,.093],[-.179,.102,.112],
    [-.246,.121,.126]],8);
  F.cor('706080').lofa([[-.239,.123,.127],[-.215,.12,.125]],8,solto);
  F.cor('322940').lofa([[-.173,.087,.082],[-.258,.07,.073],[-.317,.052,.05]],8);
  F.cor(...bruma).lofa([[-.258,.077,.077],[-.273,.069,.071]],8,solto);
  F.cor(...aço).lofa([[-.271,.081,.082],[-.307,.063,.065]],8,solto);
  F.cor(...osso).lofa([[-.297,.046,.043],[-.334,.069,.071],[-.378,.055,.066],[-.397,.029,.051]],7);
  for(let i=0;i<4;i++){
    const z=-.056+i*.037;
    F.curva([[.043*s,-.331,z],[s*.065,-.363,z+.004],[s*.039,-.403,z],[-s*.007,-.399,z]],[.021,.022,.018,.009],5);
  }
  F.curva([[-s*.041,-.315,.036],[-s*.067,-.344,.035],[-s*.059,-.383,.016]],[.021,.025,.013],5);
}

function gancho(F){
  F.osso(14);
  for(let i=0;i<4;i++){
    F.em(0,.061+.112*i,0,0,i%2?1.57:.35).cor(...(i===3?bruma:aço));
    elo(F);F.sai();
  }
  F.cor(...lume).lofa([[.469,.013],[.516,.033],[.621,.002,.002,.023]],5);

  F.osso(17);
  for(let i=0;i<3;i++){
    F.em(0,.049+.118*i,0,0,i%2?1.51:.17).cor(...prata);
    elo(F,1.04);F.sai();
  }

  F.osso(16);
  F.cor(...aço).lofa([[-.263,.039],[-.225,.055],[-.133,.041],[-.068,.053]],7);
  F.cor(...lume).lofa([[-.221,.058],[-.2,.054]],7,solto);
  // Espinha, canais e fio da lâmina são faixas vizinhas na mesma pele.
  // A crista externa descreve a curva longa e a ponta volta para a presa.
  const contorno=[
    [-.044,-.131,.046,-.13,.043],[-.082,-.012,.047,-.018,.053],
    [-.117,.123,.072,.059,.046],[-.039,.246,.126,.096,.047],
    [.127,.312,.191,.087,.043],[.285,.252,.267,.029,.037],
    [.367,.121,.277,-.082,.032],[.395,-.032,.239,-.166,.02],
    [.341,-.167,.209,-.211,.014],[.128,-.274,.129,-.273,.001]];
  const R=contorno.map(([x,y,u,v,z])=>{
    const p=(t,h)=>[x+(u-x)*t,y+(v-y)*t,z*h];
    return [p(0,0),p(.31,1),p(.73,.57),p(1,0),p(.73,-.57),p(.31,-1)];
  });
  F.pele(R,{...solto,cores:(j,i)=>i===0||i===5?['554d74',.67]:i===2||i===3?lume:prata});
  F.em(-.034,.022,0).cor(...cobre).lofa([[-.059,.036],[-.004,.067],[.052,.04]],6).sai();
}

function faz(){
  const F=new BT.Forma(7103);
  capuz(F);veste(F);
  braco(F,-1);braco(F,1);
  gancho(F);
  return F;
}

class Ceifeiro extends BT.Boneco {
  constructor(n,chave,corpo){
    super(n,'corrente',corpo||chave);
    this.tipo=chave;this.T=tipo;
    this.vigilia={...this.G,i:{g:[-.536,1.154,.234],d:[-.176,-1,.21],e:[-1,.19,.23],
      l:[.473,1.226,.313],dl:[.264,-1,.16],el:[.72,.16,.26],ct:-.052,cp:.174}};
  }
  atualiza(dt,e,t,her){
    this.G=e.est==='anda'?this.vigilia:BT.POSE.GUARDA.corrente;
    super.atualiza(dt,e,t,her);
  }
  escreve(D,o,x,y,z,yaw,esc,e,t){
    const P=this.P,{QY,QP,QT,HP,HR,GR}=BT.POSE;
    const h=P[QY],r=P[QP],a=P[QT],v=P[HP],w=P[HR],mao=P[GR];
    P[QY]=.054+.026*Math.sin(t*2.6+this.sem*PI)+Math.max(-.105,h*.69);
    P[QP]=0;P[QT]=a+.126*Math.sin(t*1.9+this.sem);
    P[HR]=w-.069;P[HP]=v+.035;
    // Os giros partem de fora do ombro, além da aba larga do capuz.
    if(e.est==='carrega'&&e.g?.id!=='colhe')P[GR]=Math.min(P[GR],-.538);
    if(e.est==='sopra')P[GR]-=.577;
    if(e.g?.id==='chicote'&&e.est==='bate')
      P[GR]-=.542*(1-BT.suave(e.t/.133));
    super.escreve(D,o,x,y,z,yaw,esc,e,t);
    P[QY]=h;P[QP]=r;P[QT]=a;P[HP]=v;P[HR]=w;P[GR]=mao;
    for(let i=o;i<o+12;i+=4){
      const j=i+13*12;
      for(let k=0;k<4;k++){
        D[i+192+k]=D[j+k];
        D[i+204+k]=D[j+k];
      }
      D[i+195]+=.56*D[j+1];
    }
  }
}
Object.assign(tipo,{faz,rig:Ceifeiro,m:{...tipo.m,cab:1.36,sobe:.084}});

// A segunda varrida começa pelo lado da mão de ataque. A ponta encontra
// a frente no tempo de dano e volta pelo outro lado com uma barriga no cabo.
function recolher(p,b,e,q,tempo){
  const D=p.el.dados,g=e.g,h=b.her;
  const A=q.b.ponto(D,13,0,0,0),repouso=q.b.ponto(D,16,0,0,0);
  const fisga=g.id==='fisga',ret=BT.suave((tempo-(fisga?.202:.127))/(fisga?.112:.19));
  const peso=fisga?1-ret:BT.suave((tempo+.172)/.155)*(1-ret);
  if(peso<.008)return;
  const a=e.yaw+(fisga?0:BT.lim(tempo/.127,-1,1)*g.medida*PI/180);
  const alcance=Math.min(g.raio,Math.hypot(e.x-h.x,e.z-h.z));
  const r=fisga?alcance:BT.mist(alcance,g.raio,BT.suave(Math.abs(tempo)/.108));
  const fim=fisga?[h.x,h.y+1.05,h.z]:[e.x+Math.sin(a)*r,e.y+1.05,e.z+Math.cos(a)*r];
  const B=repouso.map((v,i)=>BT.mist(v,fim[i],peso)),z=Math.sin(ret*PI);
  const meio=[(A[0]+B[0])*.5+Math.cos(e.yaw)*(.2+.21*z)*peso,
    (A[1]+B[1])*.5-.24*peso-z*.163,(A[2]+B[2])*.5-Math.sin(e.yaw)*(.2+.21*z)*peso];
  BT.KITE.corrente(p,A,meio,-.026,0);
  BT.KITE.corrente(p,meio,B,-.021,1);
}

// O emissor original monta a corrente e dá a matriz do último elo.
// Transfere a ponta ao osso 16 e dispensa a miniatura de Velaryn nesse quadro.
function prender(p,e,q,lote,inicio){
  const D=p.el.dados,linha=lote.B.array[(--lote.k)*4+3]*p.el.w*4;
  const vertical=e.est==='carrega'&&(e.g.id==='fisga'||e.g.id==='chicote');
  const l=p.el.tipos.elo,m=q.o+192;
  const rx=-Math.cos(e.yaw)*1.17,rz=Math.sin(e.yaw)*1.17;
  for(let i=0;i<12;i+=4){
    const a=linha+i,j=q.o+i+192;
    D[j]=D[a]*.78;D[j+1]=D[a+2]*.78;D[j+2]=-D[a+1]*.78;D[j+3]=D[a+3];
    for(let k=0;k<3;k++)D[j+k+12]*=.00001;
  }
  // A lâmina fica para fora tanto na ida como na volta do giro vertical.
  if(vertical){
    D[m]=rx;D[m+4]=0;D[m+8]=rz;
    D[m+2]=-rz*D[m+5]/1.17;
    D[m+6]=(rz*D[m+1]-rx*D[m+9])/1.17;
    D[m+10]=rx*D[m+5]/1.17;
  }else if(e.g.id==='cirandar'){
    // Na órbita a curva aponta para baixo, longe da cabeça.
    const a=D[m+1]/1.17,b=D[m+5]/1.17,c=D[m+9]/1.17;
    const r=Math.hypot(a,c)||1;
    D[m]=a*b/r*1.17;D[m+4]=-r*1.17;D[m+8]=c*b/r*1.17;
    D[m+2]=-c/r*1.17;D[m+6]=0;D[m+10]=a/r*1.17;
  }
  // Guarda a largura do ferro até no retorno inclinado do chicote.
  const x=D[m+3],z=D[m+11];
  let chao=p.P.altura(x,z);
  // A ponta pode entrar na lateral elevada do posto antes da haste.
  for(let j=0;j<8;j++){
    const w=j*PI/4;
    chao=Math.max(chao,p.P.altura(x+.605*Math.cos(w),z+.605*Math.sin(w)));
  }
  const baixo=chao+.092+.319*Math.abs(D[m+5])+.4*Math.abs(D[m+4]);
  const cx=D[q.o+27]+.183*D[q.o+25],cy=D[q.o+31]+.183*D[q.o+29],cz=D[q.o+35]+.183*D[q.o+33];
  // O relógio do giro é o do palco. Mesmo quando a órbita começa do
  // lado de dentro, a haste passa sob a orla do capuz.
  let dest=D[m+7];
  if(e.g.id==='cirandar'){
    const peso=BT.suave((.987-Math.hypot(x-cx,z-cz))/.285);
    const limite=cy-.536-.319*Math.abs(D[m+5])-.118*Math.abs(D[m+4]);
    dest=BT.mist(dest,Math.min(dest,limite),peso);
  }
  const sobe=Math.max(dest,baixo)-D[m+7];
  D[m+7]+=sobe;
  // Levanta ou abaixa os elos por onde o capuz passaria. Cada par de
  // juntas define de novo o comprimento do elo, sem abrir fendas na volta.
  if(!sobe&&e.g.id!=='cirandar'&&e.g.id!=='chicote')return;

  let ax=D[q.o+159],ay=D[q.o+163],az=D[q.o+167];
  for(let i=inicio;i<l.k;i++){
    const j=l.B.array[i*4+3]*p.el.w*4;
    let bx=D[j+3]+.13*D[j+2],bz=D[j+11]+.13*D[j+10];
    let by=D[j+7]+.13*D[j+6]+sobe*(i+1-inicio)/(l.k+1-inicio);
    const d2=(bx-cx)**2+(bz-cz)**2;
    if(e.g.id==='cirandar'&&d2<.249)by=Math.min(by,cy-Math.sqrt(.249-d2));
    if(e.g.id==='chicote'&&d2+(by-cy)**2<.255){
      const lado=((bx-cx)*rx+(bz-cz)*rz)/1.17;
      const ajuste=(Math.sqrt(.255-d2-(by-cy)**2+lado*lado)-lado)/1.17;
      bx+=ajuste*rx;bz+=ajuste*rz;
    }
    const dx=bx-ax,dy=by-ay,dz=bz-az,len=Math.hypot(dx,dy,dz)||1;
    const n=Math.hypot(dx,dz)||1,s=dx/n,c=dz/n;
    const X=i%2?[c,0,-s]:[-dy*s/len,n/len,-dy*c/len];
    const Y=i%2?[-dy*s/len,n/len,-dy*c/len]:[-c,0,s];
    for(let k=0;k<3;k++){
      D[j+4*k]=X[k];D[j+4*k+1]=Y[k];D[j+4*k+2]=[dx,dy,dz][k]/.26;
    }
    D[j+3]=(ax+bx)*.5;D[j+7]=(ay+by)*.5;D[j+11]=(az+bz)*.5;
    ax=bx;ay=by;az=bz;
  }
}
const tom=BT.TOM.x07,original=tom.oficial,batida=tom.ev.batida;
tom.oficial=function(p,b,e,q,dt){
  if(e.tipo!==id||q.o<0||!e.g)return original.call(this,p,b,e,q,dt);
  const lote=p.el.tipos.gancho,n=lote.k,g=e.g,inicio=p.el.tipos.elo.k;
  const tempo=e.est==='bate'?e.t:e.est==='recupera'?.16+e.t:e.est==='carrega'?e.t-g.carga:-1;
  if(g.id==='colhe'||(g.id==='fisga'&&p.puxo?.e===e&&(tempo===0||tempo>=.202)))
    recolher(p,b,e,q,tempo);
  else original.call(this,p,b,e,q,dt);
  if(lote.k>n)prender(p,e,q,lote,inicio);
  if(e.aviso&&!g.dura)e.aviso.forte=.8-.49*BT.suave((e.aviso.t/g.carga-.82)/.18);
};
tom.ev.batida=function(ev,b,h){
  if(ev.e.tipo===id&&!ev.dura&&ev.v?.id_!=null)
    for(const a of this.ef.av)if(a.dono===ev.v.id_)a.fora=.112;
  batida.call(this,ev,b,h);
};
})(window.BT);
