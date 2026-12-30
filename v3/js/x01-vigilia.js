// X01 • A noite do muro. O eixo dianteiro de Agramar é +Z.
// As fichas e os avisos pertencem à batalha. Só a arte lê os instantes do golpe.
(function(B){
'use strict';
const {Forma,TIPOS,POSE,lim,suave}=B;
const {GR,DR,ER,GL,DL,EL,LW,FR,FL,CP,CT,HP,HT,QP,QY,QZ}=POSE;
const h=Math.PI*.5, curva=x=>suave(lim(x,0,1)), faixa=(...c)=>({e:2.6,cores:i=>c[i]});
const metal=['596682',.6],cobre=['ce8540',.57],breu=['191425'],osso=['e6d4ac'],ouro=['ffcb62',.64];
const placa=(F,cor,x,y,z,pts,d=.014,b=0)=>F.em(x,y,z).cor(...cor).chapa(pts,d,b).sai();
const los=(x,y)=>[[0,y],[-x,0],[0,-y],[x,0]];
const anel=(F,cor,y,a,r,n=7)=>F.cor(...cor).lofa([[y,r],[y+a,r]],n);
function tingir(F,tintas){
  // Uma forma nova por instância de geometria. A máscara conhece os pigmentos do
  // doador e mantém a luz, a sombra, a variação das faces e a matriz de juntas.
  const mapa=Object.entries(tintas).map(([de,para])=>[...B.rgb(de),...B.rgb(para)]);
  for(let i=0;i<F.c.length;i+=9){
    const c=F.c;
    for(const m of mapa){
      const v=c[i]/m[0];
      if(v<.67||v>1.13||Math.abs(c[i+1]-m[1]*v)>1e-10||Math.abs(c[i+2]-m[2]*v)>1e-10)continue;
      for(let k=i;k<i+9;k+=3){c[k]=m[3]*v;c[k+1]=m[4]*v;c[k+2]=m[5]*v}
      break;
    }
  }
  return F;
}
function pes(P,m,frente,tras){
  for(const i of [FR,FL]){
    const a=P[i+3],s=Math.sin(a);
    P[i+1]+=m.p*(Math.cos(a)-1)+s*(s>0?frente:-tras);
  }
}
// Carniçais • punho, três dedos compridos em gancho e polegar curto.
// +Y local aponta ao alvo. +Z cobre o dorso da mão.
const chumbo=['737892'],grafite=['39374c'],cinza=['b0b3ba'],fuligem=['443f53'],farrapo=['ba4034'],
      unha=['f8dda2',.24,.19],fogo=['ff9335',0,1.78],luz=['fff08a',0,2.3];
function garra(F,s){
  F.osso(s<0?13:14).lofa([[-.056,.049,.053],[.043,.101,.075],[.128,.124,.069],[.18,.115,.046]],7,faixa(grafite,chumbo,cinza));
  for(const i of [-1,0,1]){
    const x=i*.074,a=i?.338:.388;
    F.lofa([[.13,.036,.046,x,.005],[.208,.036,.049,x*1.23,.026],[a-.031,.032,.031,x*1.49,.035],[a,.031,.03,x*1.52,.026]],5,{...faixa(chumbo,grafite,cinza),t0:0});
    F.cor(...unha).curva([[x*1.52,a-.018,.031],[x*1.59,a+.061,.012],[x*1.6,a+.105,-.049],[x*1.48,a+.084,-.125]],[.032,.032,.022,.002],5);
  }
  F.cor(...chumbo).curva([[-s*.058,0,-.012],[-s*.148,.064,-.052],[-s*.158,.128,-.078]],[.053,.045,.032],5);
  F.cor(...unha).curva([[-s*.158,.119,-.07],[-s*.149,.169,-.112],[-s*.112,.166,-.143]],[.033,.023,.002],5);
}
function carniçal(){
  const F=new Forma(1001);
  F.dois(s=>{
    const a=s<0?3:5,p=s<0?7:10;
    F.osso(p).lofa([[-.481,.057],[-.404,.1,.11],[-.218,.083,.117],[-.189,.133,.135],[-.066,.163,.156],[.088,.097]],7,faixa(grafite,chumbo,farrapo,fuligem,grafite));
    F.osso(p+1).lofa([[-.427,.049],[-.328,.062],[-.27,.069],[-.162,.088,.109,0,-.02],[-.08,.081],[.059,.089]],7,faixa(grafite,fuligem,chumbo,chumbo,grafite));
    F.osso(p+2).lofa([[-.082,.09,.115,0,.046],[-.034,.119,.14,0,.058],[.016,.083,.098],[.06,.056,.062]],7,faixa(grafite,chumbo,grafite));
    for(let i=-1;i<=1;i++){
      const z=i?.225:.259;
      F.cor(...cinza).curva([[i*.052,-.028,.087],[i*.079,-.034,.166],[i*.093,-.044,z]],[.045,.042,.033],5);
      F.cor(...unha).curva([[i*.091,-.04,z-.018],[i*.113,-.056,z+.056],[i*.119,-.075,z+.076]],[.034,.021,.002],5);
    }
    F.osso(a).lofa([[-.463,.057],[-.38,.08],[-.27,.085,.099],[-.102,.134,.143],[-.027,.149,.163],[.073,.13],[.118,.072]],7,faixa(grafite,chumbo,chumbo,grafite,cinza,cinza));
    F.osso(a+1).lofa([[-.439,.051],[-.356,.077],[-.315,.086],[-.291,.088],[-.177,.109,.114],[-.085,.104],[.036,.069]],7,faixa(grafite,fuligem,farrapo,chumbo,chumbo,grafite));
    garra(F,s);
  });
  F.osso(0).lofa([[-.145,.176,.129],[-.059,.209,.166],[.039,.207,.143],[.098,.179,.152],[.164,.149,.126]],8,faixa(fuligem,grafite,farrapo,fuligem));
  placa(F,cobre,-.073,.07,.139,los(.05,.05),.05,.32);
  F.osso(1).lofa([[-.055,.145,.125],[.052,.159,.131],[.153,.177,.158],[.223,.224,.186],[.334,.302,.223,0,-.034],[.416,.277,.225,0,-.032],[.512,.188,.182,0,-.013],[.538,.12,.11]],9,faixa(fuligem,grafite,chumbo,chumbo,chumbo,grafite,cinza));
  F.dois(s=>{
    for(let j=0;j<3;j++)F.cor(...cinza).curva([[.057*s,.185+.04*j,.136],[s*(.15+j*.03),.249+.04*j,.119],[s*(.19+j*.035),.257+.04*j,.041]],[.009,.022,.008],4);
    F.cor(...farrapo).curva([[s*.157,.372,-.14],[s*.217,.424,-.28],[s*.197,.323,-.38],[s*.259,.32,-.481]],[.05,.045,.034,.002],4);
  });
  for(let j=0;j<5;j++)F.cor(...cinza).curva([[0,.102+.078*j,-(.123+.017*j)],[0,.148+.078*j,-(.179+.025*j)],[0,.189+.082*j,-(.177+.032*j)]],[.062,.046,.002],5);
  F.lofa([[.394,.202,.175,0,.018],[.435,.228,.2,0,.017],[.475,.204,.191,0,.028],[.512,.155,.169,0,.022]],9,faixa(fuligem,farrapo,farrapo));
  // O crânio avança além da gola. As órbitas mantêm o ângulo do rosto.
  F.osso(2).em(0,.011,.097,-.019);
  F.lofa([[-.061,.083,.098,0,.109],[-.018,.142,.115,0,.105],[.042,.177,.118,0,.104],[.114,.193,.19,0,.034],[.201,.219,.209],[.287,.194,.183,0,-.022],[.349,.133,.126,0,-.044],[.372,.067,.078,0,-.065]],9,faixa(grafite,chumbo,grafite,chumbo,chumbo,cinza,cinza));
  placa(F,breu,0,.055,.213,[[-.155,.048],[-.111,-.042],[-.048,-.069],[.061,-.063],[.122,-.037],[.152,.049],[0,.025]],.043);
  placa(F,grafite,0,.114,.222,[[0,.056],[.034,-.027],[0,-.019],[-.037,-.027]],.033);
  for(let i=-2;i<=2;i++){
    const u=Math.abs(i);
    placa(F,osso,.047*i,.08+.006*u,.24,[[-.019,.009],[.013,.01],[.005,u===2?-.069:-.033]],.016);
    if(i)placa(F,osso,.05*i,.009+.008*u,.24,[[-.019,-.009],[.011,.019],[.018,-.01]],.013);
  }
  F.dois(s=>{
    F.em(s*.103,.176,.184,-.114,s*.49,s*.042);
    placa(F,breu,0,0,0,[[-.093*s,.021],[-.053*s,-.043],[.017*s,-.057],[.079*s,-.021],[.101*s,.065],[.02*s,.062]],.067,.19);
    placa(F,fogo,.004*s,-.002,.038,[[-.074*s,.007],[-.015*s,-.037],[.039*s,-.022],[.074*s,.031]],.011);
    placa(F,luz,.003*s,-.008,.046,los(.017,.029),.008);
    placa(F,chumbo,0,.028,.041,[[-.098*s,-.034],[-.061*s,.029],[.085*s,.066],[.102*s,.029],[.003*s,-.008]],.024,.14);
    F.sai();
    F.cor(...grafite).curva([[s*.183,.169,-.013],[s*.25,.211,-.077],[s*.283,.276,-.19]],[.073,.044,.001],5);
    F.cor(...cinza).curva([[s*.093,.285,-.073],[s*.145,.322,-.172],[s*.154,.295,-.293]],[.067,.057,.001],5);
  });
  F.sai();
  return F;
}
const corpoCinza={q:.128,o:.288,b:.416,a:.365,c:.43,n:.39,p:.082,w:.14,k:.46,cab:1.27,sobe:.136};
class Escalador extends B.Boneco{
  constructor(id,k,corpo){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,corpo||k);
    this.T=TIPOS[k];this.tipo=k;this.m={...this.T.m,par:0};
    this.alt=this.m.c+this.m.n+this.m.p;
    this.C=[0,this.alt+this.m.w+this.m.k*.5-.02,.04];
    this.amostra=new Float32Array(this.P.length);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const base=this.P,P=this.amostra;
    P.set(base);this.P=P;
    const carga=e.est==='carrega',bate=e.est==='bate',volta=e.est==='recupera';
    const bruto=this.tipo==='x01_t5',corte=this.tipo==='x01_t2',n=e.g?.id,forte=bruto||n==='mergulho'||n==='tres';
    const u=carga?curva(e.t/((e.g?.carga||e.dur||e.q.carga)*.51)):bate?1:volta?1-curva((e.t-(e.of?.057:.177))/(e.of?.155:.215)):0;
    const q=carga?Math.min(-.008,e.t-(e.g?.carga||e.dur||e.q.carga)):bate?e.t:volta?e.t+(e.of?.16:0):-.2;
    const golpe=curva(1+q/(forte?.125:.096)),fim=curva((q-.017)/.143),abra=curva((q-.021)/.078);
    const voo=n==='mergulho'&&carga&&e.t>e.g.carga*.64,reacao=e.est==='tonto'?1-curva(e.t/.42):0;
    const corre=lim(Math.hypot(e.vx,e.vz)/6,0,1)*(1-u),onda=Math.cos(this.fase)*corre;
    const pulso=Math.sin(t*2.65+this.sem*7);
    P[QY]=Math.max(-.423,Math.min(-.196,-.239+P[QY]*.315+.059*golpe*u));
    P[QZ]=-.097+(.144*golpe-.114*fim)*u;
    P[QP]=.228+.092*corre;P[CP]=.78+.027*pulso+.21*corre-.61*reacao+(.12*base[CP]-.214+.37*golpe-.171*fim)*u;
    P[HP]=-.43*P[CP]-.205*reacao+.112*fim*u;
    P[CT]=.101*onda+base[CT]*.127+u*(forte?0:(n==='dois'||n==='meia'?1:-1)*(.56-.83*golpe-.215*fim));
    P[HT]=-.17*P[CT];
    P[LW]=0;
    P[FR]-=.077;P[FL]+=.077;
    if(!voo)pes(P,this.m,.327,.071);
    for(let s=-1;s<=1;s+=2){
      const a=s<0?GR:GL,d=s<0?DR:DL,w=s<0?ER:EL;
      const livre=!forte&&s===(n==='dois'||n==='meia'?-1:1);
      const passo=onda*s;
      const cx=.545+.033*s+.08*corre,cy=.653+.024*pulso+.092*s+.19*corre+.095*passo+.39*reacao,cz=.436+.046*s+.222*passo;
      // Levar a palma além do rosto. Só as pontas chegam à borda do cilindro.
      const alvo=bruto?.975:corte?.76:this.tipo==='x01_t0'?.778:1.087;
      const X=livre?.513+.145*golpe:forte?.647-.439*golpe+.31*fim+.523*golpe*(1-golpe):.768-.626*golpe-.772*fim;
      const Y=livre?.739+.17*golpe:forte?1.517-.762*golpe-.337*fim:corte?1.134-.317*golpe-.44*fim:1.026-.308*golpe-.212*fim;
      const Z=livre?.574-.674*golpe:.044+(alvo-.044)*golpe-.512*fim;
      const chute=forte?.24:.065;
      P[a]=s*(cx+(X-cx)*u);P[a+1]=cy+(Y-cy)*u;P[a+2]=cz+(Z-cz)*u;
      P[d]=s*(.193-.246*passo+u*(livre?.197:forte?.05-.266*golpe+.18*abra:.003-.107*golpe-.673*abra));
      P[d+1]=-.476+.123*s+u*(livre?.04:(forte?1.579:.794)-(.318+.123*s+chute+(forte?.761:0))*golpe-.356*abra);
      P[d+2]=.85+u*(livre?-.236:.15-.47*abra);
      P[w]=1;P[w+1]=s*.243;P[w+2]=0;
    }
    // Ao frear para o ataque o batalhão ainda desliza alguns centímetros.
    // Compensar o recuo com o tronco. A perna de apoio e a raiz ficam no piso.
    if(e.alvo&&!e.of&&u){
      const passo=lim(Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z)-e.q.dist,0,.174)*golpe*u/this.m.esc;
      P[QZ]+=passo;P[GR+2]+=passo;P[GL+2]+=passo;
    }
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    this.P=base;
  }
}
const base='x01_t0';
for(const [id,esc,pigmentos] of [
  ['t0',.84,null],
  ['t2',1.105,{'ba4034':'387888','737892':'717e90','b0b3ba':'99c0c4','f8dda2':'e1ffda'}],
  ['t5',1.736,{'ba4034':'cb6a25','737892':'675563','b0b3ba':'c5967d','f8dda2':'ffc575'}],
  ['o1',1.376,{'ba4034':'ba2b50','737892':'645971','b0b3ba':'f5e7c9','f8dda2':'fff3ce','ff9335':'ff4a29'}],
  ['o2',1.298,{'ba4034':'228f89','737892':'526773','b0b3ba':'b6d2cd','f8dda2':'43506a','ff9335':'55edda'}]
]){
  const chave='x01_'+id,T=TIPOS[chave];
  Object.assign(T,{tema:'medieval',rig:Escalador,asas:0,iai:0,m:{...corpoCinza,esc},
    faz:pigmentos?()=>tingir(TIPOS[base].faz(),pigmentos):carniçal});
  if(pigmentos)T.base=base;
  if(id==='o2'){
    const giro=T.faz;
    T.faz=()=>{
      const f=giro();
      for(let i=0,j=0;i<f.c.length;i+=3,j+=4){
        const garra=f.a[j]===13||f.a[j]===14,pe=f.a[j]===9||f.a[j]===12;
        if(f.a[j+2]!==.19||!pe&&(!garra||f.p[i+2]>-.059))continue;
        const v=f.c[i]/B.rgb('43506a')[0],p=pe?B.rgb('c0ebe7'):B.rgb('97d9d2');
        f.c[i]=p[0]*v;f.c[i+1]=p[1]*v;f.c[i+2]=p[2]*v;
      }
      return f;
    };
  }
}

// Os três mortos da torre. A arma, as mãos e a corda do arco ficam com a
// montagem original de Velmourn. A guarda de Agramar usa ferro azulado e latão.
for(const i of [1,3,4]){
  const chave='x01_t'+i,base='x07_t'+i,T=TIPOS[chave],fonte=TIPOS[base];
  const paleta={'39445f':'4f687b','222337':'262438','9aaec6':'c6c9be','d39a57':'d09242',
    'ad2846':'d46432','ff4660':'ff8832','ae324d':'f1ddbf','8e2c44':'c7965a','73334f':'458a8e','492e53':'95312c'};
  class Sentinela extends fonte.rig{
    constructor(id,k,corpo){
      super(id,base,corpo||k);
      this.tipo=k;this.T=T;
      this.amostra=new Float32Array(this.P.length);
    }
    escreve(D,o,x,y,z,yaw,k,e,t){
      const amostra=this.P,P=this.amostra;
      P.set(amostra);this.P=P;
      const carga=e.est==='carrega',volta=e.est==='recupera';
      const q=carga?Math.min(-.008,e.t-(e.dur||e.q.carga)):volta?e.t:-1;
      const u=carga?curva(e.t/.156):volta?1-curva((q-.26)/.197):0;
      const golpear=lim(1+q/.091,0,1)**1.69,fim=curva((q-.031)/.16);
      const passo=e.alvo?lim(Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z)-e.q.dist,0,.174)*golpear*u:0;
      P[QY]=Math.min(-.098,P[QY]);
      const mover=(j,a,b,c,w=u)=>{P[j]+=(a-P[j])*w;P[j+1]+=(b-P[j+1])*w;P[j+2]+=(c-P[j+2])*w};
      if(i===3){
        const mira=carga?curva(e.t/.148):volta?1-curva(q/.164):0;
        P[QZ]-=.072*mira;P[CP]=-.025*mira+.044;P[CT]=-.985*mira;
        const puxa=carga?curva(e.t/(e.dur*.74)):1;
        mover(GR,0,1.35,.484-.18*puxa,mira);
        mover(GL,.065,1.304,.7,mira);
        mover(DL,0,1,0,mira);mover(EL,1,0,0,mira);
        pes(P,this.m,.174,.084);
        B.Boneco.prototype.escreve.call(this,D,o,x,y,z,yaw,k,e,t);
        // Corda do arco presa às duas pontas. A flecha corre ao lado da
        // empunhadura e passa pelo ponto exato de saída do tiro da batalha.
        const a=o+156,b=o+168;
        const arco=(i,v,x,z)=>D[b+i+3]+D[b+i+1]*v+D[b+i]*x+D[b+i+2]*z;
        const centro=i=>arco(i,0,0,-.222);
        const r=carga?curva(e.t/.154):volta?1-curva(e.t/.053):0;
        const meio=i=>centro(i)*(1-r)+r*D[a+i+3];
        const X=meio(0),Y=meio(4),Z=meio(8),esc=k*this.m.esc;
        const liga=(id,dx,dy,dz,flecha)=>{
          const i=o+12*id,l=Math.hypot(dx,dy,dz)||1,v=esc/(Math.hypot(dx,dy)||1);
          const xx=dy*v,xy=-dx*v,h=flecha?esc/l:1;
          D[i]=xx;D[i+1]=dx*h;D[i+2]=xy*dz/l;D[i+3]=X;
          D[i+4]=xy;D[i+5]=dy*h;D[i+6]=-xx*dz/l;D[i+7]=Y;
          D[i+8]=0;D[i+9]=dz*h;D[i+10]=(xx*dy-xy*dx)/l;D[i+11]=Z;
          if(Math.hypot(dx,dy)<.0001){
            D[i]=esc;D[i+4]=0;D[i+2]=0;D[i+6]=-esc;D[i+10]=0;
          }
        };
        for(const s of [-1,1])liga(s<0?16:17,arco(0,s*.751,0,-.222)-X,arco(4,s*.751,0,-.222)-Y,arco(8,s*.751,0,-.222)-Z);
        if(carga&&e.t>=.154)liga(13,arco(0,.046,-.065,0)-X,arco(4,.046,-.065,0)-Y,arco(8,.046,-.065,0)-Z,true);
        else D.fill(0,a,a+12);
        this.P=amostra;return;
      }
      P[QZ]+=passo;
      if(volta){
        const g=this.G.i;
        mover(GR,...g.g,1);mover(DR,...g.d,1);mover(ER,...g.e,1);mover(GL,...g.l,1);
        if(g.dl){mover(DL,...g.dl,1);mover(EL,...g.el,1)}
      }
      if(i===1){
        const curso=golpear-.89*fim;
        P[CT]+=( -.85-P[CT])*u;
        mover(GR,-.387,1.071,-.311+.287*curso+passo);
        mover(DR,.167-.368*fim,.167-.137*curso,1);
        mover(ER,1,0,-.15);
        P[LW]=u;P[POSE.LO]=.448;
      }else{
        const recuo=e.est==='tonto'?1:volta?1-curva((q-.39)/.139):0;
        const v=lim(u+recuo,0,1);
        mover(GL,.546,1.08,-.131,v);mover(EL,-.121,0,-1,v);mover(DL,0,1,.02,v);
        P[CT]*=.24;P[LW]=0;
        mover(GR,-.579+.172*golpear+.187*fim,1.278-.136*golpear-.292*fim,.134+.154*golpear+.164*fim+passo);
        mover(DR,-.74+1.06*golpear+.642*fim,.816-.854*golpear-.224*fim,.089+.911*golpear-.648*fim);
        mover(ER,.213+.748*golpear,-.417,-.21);
      }
      pes(P,this.m,.174,.084);
      B.Boneco.prototype.escreve.call(this,D,o,x,y,z,yaw,k,e,t);
      this.P=amostra;
    }
  }
  Object.assign(T,{base,tema:'medieval',rig:Sentinela,m:{...fonte.m},faz:()=>tingir(fonte.faz(),paleta)});
}
// O3 • O que restou do porta-estandarte. Viseira aberta sobre o vazio.
// A bandeirola apodrecida na lateral da lança distingue esta silhueta da relíquia.
const estanho=['acb4bc',.66],olho=['ffb14a',0,1.25],abismo=['101022'],
      ferrugem=['7a2d34'],sangria=['442238'],cota=['303045',.39],gume=['f8ecba',.55,.23];
function couraça(){
  const F=new Forma(1013);
  F.dois(s=>{
    const a=s<0?3:5,p=s<0?7:10;
    F.osso(p).lofa([[-.47,.063],[-.343,.08],[-.231,.107],[-.169,.123,.152],[-.062,.144,.159],[.075,.116]],7,faixa(abismo,cota,metal,cota,abismo));
    F.osso(p+1).lofa([[-.422,.065],[-.318,.083],[-.29,.091],[-.113,.108,.114],[-.062,.11],[.03,.088]],7,faixa(abismo,cobre,metal,cota,abismo));
    placa(F,estanho,0,-.039,.101,[[0,.125],[.094,.029],[.077,-.046],[.006,-.183],[-.08,-.036],[-.093,.04]],.077,.39);
    placa(F,cobre,0,-.012,.153,los(.049,.063),.03,.28);
    F.osso(p+2).lofa([[-.085,.089,.159,0,.061],[-.049,.11,.184,0,.064],[.016,.09,.146,0,.048],[.064,.076,.098]],8,faixa(abismo,metal,cota));
    F.osso(a).lofa([[-.431,.067],[-.34,.091],[-.21,.091],[-.084,.116],[.066,.069]],7,faixa(cota,metal,cota,abismo));
    F.lofa([[-.196,.127,.15],[-.154,.18,.202],[-.12,.169,.189],[-.041,.214,.246],[.003,.208,.225],[.091,.182,.18],[.159,.108,.133]],8,faixa(cota,estanho,metal,cobre,metal,estanho));
    F.em(.129*s,.029,0,0,0,-s*.61).cor(...cobre).lofa([[0,.096],[.088,.07],[.193,.006]],5).sai();
    F.osso(a+1).lofa([[-.415,.068],[-.323,.077],[-.29,.087],[-.169,.103],[-.141,.112],[-.122,.086],[-.029,.092],[.057,.075]],7,faixa(abismo,estanho,metal,cobre,cota,metal,cota));
    F.em(0,-.403,0,0,0,.077*s).lofa([[-.094,.062],[-.061,.091,.083],[.048,.088,.086],[.093,.062]],7,faixa(cota,metal,estanho)).sai();
    F.cor(...cobre).curva([[-s*.063,-.354,.035],[-s*.082,-.389,.071],[-s*.041,-.425,.077]],[.034,.038,.023],5);
  });
  F.osso(0).lofa([[-.141,.184,.159],[-.039,.249,.184],[.03,.247,.18],[.116,.212,.163],[.163,.19,.158]],8,faixa(abismo,ferrugem,cota,cobre));
  F.dois(s=>placa(F,ferrugem,s*.056,.002,.179,[[s*.043,.02],[-s*.042,.035],[-s*.041,-.23],[s*.021,-.295],[s*.074,-.256]],.036));
  placa(F,ouro,0,.06,.193,los(.108,.065),.045,.22);
  F.osso(1).lofa([[-.029,.19,.16],[.046,.208,.181],[.092,.209,.179],[.165,.22,.19],[.217,.251,.214],[.337,.286,.234],[.415,.267,.207],[.47,.213,.167]],9,faixa(cota,metal,cota,metal,metal,estanho,cota));
  F.dois(s=>{
    placa(F,cobre,0,0,.212,[[.012*s,.204],[.205*s,.366],[.214*s,.317],[.012*s,.14]],.046,.15);
    placa(F,estanho,0,0,.228,[[.012*s,.29],[.174*s,.373],[.161*s,.32],[.012*s,.239]],.044,.14);
  });
  placa(F,abismo,0,.269,.256,los(.088,.134),.053,.28);
  placa(F,olho,0,.265,.29,los(.045,.088),.026);
  F.lofa([[.385,.239,.191],[.436,.26,.214],[.49,.216,.209],[.536,.231,.188],[.563,.168,.153]],9,faixa(sangria,ferrugem,ferrugem,sangria));
  F.osso(2).em(0,.026,.037,-.101);
  F.lofa([[.003,.153,.127],[.111,.194,.185],[.235,.201,.188],[.36,.18,.166],[.444,.073,.088],[.453,.032]],9,faixa(abismo,abismo,cota,metal,estanho));
  F.lofa([[.174,.188,.2],[.222,.237,.235],[.253,.231,.232],[.323,.204,.218],[.392,.154,.163],[.452,.046,.072]],10,faixa(abismo,cobre,metal,metal,estanho));
  F.dois(s=>{
    F.em(s*.159,.125,.065,.1,s*1.26,-.145*s);
    placa(F,metal,0,0,0,[[-.117,.108],[.109,.145],[.126,-.089],[0,-.167],[-.116,-.093]],.076,.23);
    placa(F,cobre,.015,.028,.049,los(.039,.049),.033);
    F.sai();
    F.em(s*.096,.13,.158,-.026,s*.46);
    placa(F,abismo,0,0,.03,[[-s*.097,.098],[s*.104,.097],[s*.074,-.081],[-s*.106,-.105]],.051);
    placa(F,olho,0,0,.061,[[-s*.073,-.003],[s*.067,.039],[s*.013,.001],[-s*.036,-.022]],.012);
    F.sai();
  });
  placa(F,cobre,0,.223,.233,[[0,.177],[-.05,.061],[-.026,-.044],[0,-.155],[.032,-.029],[.053,.065]],.045,.3);
  F.em(0,.384,-.058,-.19).lofa([[-.11,.067,.161],[.066,.056,.148],[.142,.037,.103],[.214,.009,.057]],6,faixa(cobre,ferrugem,ferrugem)).sai();
  F.sai();
  F.osso(13).lofa([[-1,.032],[-.916,.066],[-.847,.048],[-.118,.042],[.126,.044],[.93,.04],[.997,.064],[1.539,.04],[1.602,.084],[1.685,.056]],7,faixa(gume,cobre,cota,abismo,cota,cobre,cota,cobre,estanho));
  F.cor(...gume).fio([[1.648,-.039,.042,.051],[1.732,-.128,.114,.086],[1.843,-.072,.083,.07],[2.071,-.001,.001,.002]]);
  F.cor(...cobre).fio([[1.673,-.025,.026,.09],[1.764,-.051,.052,.081],[1.925,-.002,.002,.046]]);
  for(const y of [1.035,1.472])anel(F,cobre,y,.057,.064);
  // Três tiras presas por duas presilhas.
  for(let i=0;i<3;i++){
    const r=1.53-i*.17,w=[.78,.542,.666][i],d=w-.181;
    placa(F,i===1?sangria:ferrugem,-.037,0,0,[[0,r],[-d,r-.008],[-w,r-.046],[-d-.026,r-.12],[0,r-.154]],.038);
    if(i!==1)placa(F,cobre,-.062,0,.026,[[-.01,r-.026],[-d,r-.033],[-d+.061,r-.061],[-.004,r-.084]],.016);
  }
  return F;
}
class Revenant extends B.Boneco{
  constructor(id,k,corpo){
    super(id,'tambor',corpo||k);
    this.T=TIPOS[k];this.tipo=k;this.m={...this.T.m,par:0};
    this.amostra=new Float32Array(this.P.length);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const base=this.P,P=this.amostra;P.set(base);this.P=P;
    const vem=e.est==='carrega',vai=e.est==='bate',volta=e.est==='recupera',id=e.g?.id;
    const q=vem?e.t-e.g.carga:vai?e.t:volta?e.t+.16:-1;
    const golpe=curva((q+.124)/.124),fim=curva((q-.02)/.145);
    const gesto=vem?curva(e.t/.217):vai?1:volta?1-curva((e.t-.042)/.304):0;
    const bate=id==='bate'||id==='bate2',s=id==='bate2'?-1:1;
    const desce=curva((q+.126)/.126),corre=lim(Math.hypot(e.vx,e.vz)/4,0,1),quebra=e.est==='cai'||e.est==='quebrado';
    const impacto=vem||vai||volta?curva(1-Math.abs(q)/.168):0;
    P[QY]=Math.min(-.105,Math.max(-.31,P[QY]*.72-.051));
    P[CP]=base[CP]*.217+.112+.209*impacto+(quebra?.33:0);
    P[CT]=-.114+.24*base[CT]+gesto*(bate?s*(-.39+.61*golpe+.13*fim):.16*golpe);
    const alto=1.086+.028*Math.sin(t*2.9)+.085*corre;
    P[LW]=0;
    P[GR]=-.541+gesto*(bate?-.196+.208*golpe+.011*fim:.061);
    P[GR+1]=alto+gesto*((bate?1.432-.302*golpe:1.618-.612*desce+.074*fim)-alto);
    P[GR+2]=.247+.144*corre+gesto*(bate?-.096+.509*golpe-.164*fim:.111);
    P[DR]=-.068+.057*corre+gesto*(bate?s*(-.462+.71*golpe+.169*fim):.068);
    P[DR+1]=1;
    P[DR+2]=.156+.099*corre+gesto*(bate?.19+2.97*golpe-1.322*fim:-.065-.091*desce);
    P[ER]=1;P[ER+1]=0;P[ER+2]=0;
    P[GL]=.468+.148*gesto;P[GL+1]=1.051+.172*gesto+.128*corre;P[GL+2]=.213+.167*Math.sin(this.fase)*corre-.425*gesto;
    pes(P,this.m,.23,.094);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    this.P=base;
  }
}
Object.assign(TIPOS.x01_o3,{tema:'medieval',rig:Revenant,m:{...TIPOS.tambor.m,b:.395,a:.355,cab:1.225,sobe:.157},faz:couraça});
// Chefe • o próprio Pendão Branco. Os dezesseis painéis da flâmula têm
// pivôs contíguos. A haste marcha sobre a ponteira e o pano fecha sobre ela.
const tira=i=>i===6?2:i===0?8:i+2;
const linho=['eee5d5',0,.034],avesso=['e1d6bb'],marinho=['21345b'],ponto=['f4b64e',.51,.19],
  sol=['f97e22',.25,.73],rubro=['9a263b'],mastro=['483044'],cera=['ffedab',.12,1.11];
const largura=.207,meio=2.411;
function pendao(){
  const F=new Forma(1016);
  F.osso(0).lofa([[0,.037],[.15,.098],[.268,.12],[.31,.106],[.374,.069],[1.011,.058],[1.077,.073],[1.386,.063],[1.462,.079],[3.378,.078],[3.46,.105],[3.54,.049]],8,
    faixa(estanho,metal,cobre,ouro,mastro,cobre,cota,ouro,mastro,cobre,ouro));
  F.osso(1);
  for(const y of [1.494,1.758,3.046,3.287])anel(F,cobre,y,.072,.102,8);
  F.lofa([[3.422,.116],[3.49,.214],[3.572,.177],[3.647,.08]],8,faixa(marinho,ponto,cobre));
  F.cor(...gume).fio([[3.6,-.068,.068,.134],[3.852,-.214,.214,.154],[4.14,-.089,.089,.123],[4.443,-.002,.002,.002]]);
  F.cor(...ponto).fio([[3.597,-.05,.05,.168],[3.839,-.117,.117,.189],[4.278,0,.001,.038]]);
  F.dois(s=>{
    placa(F,cobre,0,3.51,0,[[s*.083,.027],[s*.387,.245],[s*.307,.058],[s*.129,-.025]],.115,.17);
    placa(F,sol,0,3.562,s*.13,los(.137,.177),.05,.246);
    placa(F,cera,0,3.563,s*.168,los(.048,.111),.033);
  });
  // Escudo da vigília, galão ocre e três pontas rasgadas.
  const costura=(x,y,l,a)=>[[x,y],[x+l,y],[x+l,y+a],[x,y+a]];
  const navalha=(p,x,mais)=>{
    const o=[];let a=p[p.length-1];
    for(const b of p){
      const d=mais*(a[0]-x),q=mais*(b[0]-x);
      if((d>=0)!==(q>=0))o.push([x,a[1]+(b[1]-a[1])*d/(d-q)]);
      if(q>=0)o.push(b);a=b;
    }
    return o;
  };
  // O emblema é recortado por costura, assim se dobra junto com o tecido.
  for(let i=0;i<16;i++){
    const l=i*largura;
    F.osso(tira(i));
    const recorte=(cor,z,pts)=>{
      let contorno=navalha(pts,l,1);
      if(contorno.length<3)return;
      contorno=navalha(contorno,l+largura,-1);if(contorno.length<3)return;
      let area=0;
      for(let j=0;j<contorno.length;j++){const a=contorno[j],b=contorno[(j+1)%contorno.length];area+=a[0]*b[1]-a[1]*b[0]}
      if(area<0)contorno.reverse();
      for(const s of [-1,1]){
        F.cor(...(s===-1&&cor===linho?avesso:cor));
        const p=contorno.map(([x,y])=>[x-l,y,z?s*(z*.55+.0015):0]);
        if(s<0)p.reverse();
        // Bordas costuradas no plano de dobra. Frente e avesso têm 1 mm
        // de relevo ao centro, sem frestas entre as duas matrizes.
        if(!z){
          const miolo=[0,0,s*.001];
          for(const a of p){miolo[0]+=a[0]/p.length;miolo[1]+=a[1]/p.length}
          for(let k=0;k<p.length;k++)F.tri(miolo,p[k],p[(k+1)%p.length]);
          continue;
        }
        for(let k=2;k<p.length;k++)F.tri(p[0],p[k-1],p[k]);
      }
    };
    recorte(linho,0,costura(0,-.911,2.203,1.822));
    for(const s of [-1,1]){
      recorte(marinho,.003,costura(0,s>0?.714:-.905,2.203,.191));
      recorte(ponto,.007,costura(0,s>0?.786:-.84,2.203,.054));
      recorte(cobre,.004,costura(0,s>0?.65:-.672,2.198,.022));
    }
    recorte(marinho,.003,costura(0,-.714,.198,1.428));
    recorte(ponto,.008,costura(.092,-.73,.037,1.46));
    recorte(ponto,.004,[[.435,.367],[1.206,.638],[1.983,.367],[1.849,-.212],[1.206,-.646],[.578,-.212]]);
    recorte(marinho,.008,[[.502,.319],[1.206,.576],[1.916,.319],[1.778,-.183],[1.206,-.561],[.649,-.183]]);
    // Ameias da Pedra Comprida sobre o escudo. Fogo do Albor no centro.
    recorte(linho,.012,costura(.777,-.148,.86,.23));
    for(const x of [.777,1.006,1.285,1.52])recorte(linho,.012,costura(x,.082,.117,.149));
    recorte(rubro,.016,[[.988,.127],[1.204,.367],[1.432,.127],[1.418,-.15],[1.206,-.419],[1.001,-.151]]);
    recorte(sol,.021,[[1.206,.41],[1.415,0],[1.206,-.392],[.997,0]]);
    recorte(cera,.026,[[1.205,.258],[1.29,.009],[1.205,-.218],[1.124,.009]]);
    // Três caudas claras e dois filetes vermelhos repetem o aviso do Revenant.
    for(const [alto,baixo,ponta,y,cor] of [[.911,.372,3.302,.837,linho],[.372,-.247,2.94,.007,linho],[-.247,-.911,3.203,-.622,linho]]){
      recorte(cor,0,[[2.203,alto],[ponta,y],[2.203,baixo]]);
      const base=baixo<-.9?baixo:alto,s=baixo<-.9?1:-1;
      recorte(marinho,.004,[[2.203,base+s*.006],[ponta-.036,y],[2.203,base+s*.197]]);
      recorte(ponto,.008,[[2.203,base+s*.071],[ponta-.133,y],[2.203,base+s*.125]]);
    }
    
    
    recorte(rubro,.005,[[2.035,.329],[3.191,.365],[2.553,.173],[2.163,.21]]);
    recorte(rubro,.005,[[2.089,-.156],[3.287,-.282],[2.594,-.337],[2.164,-.294]]);
  }
  return F;
}
class Estandarte extends B.Boneco{
  constructor(id,k,corpo){
    super(id,'senhor',corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.T.m};
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const carga=e.est==='carrega',bate=e.est==='bate',volta=e.est==='recupera',reage=e.est==='tonto'||e.est==='quebrado';
    const n=e.g?.id,corte=n==='c1'||n==='c2',corre=n==='bote',roda=n==='lua';
    const u=carga?curva(e.t/(e.g.carga*.77)):bate?1:volta?1-curva((e.t-.055)/(e.g.rec*.776)):0;
    const q=carga?e.t-e.g.carga:bate?e.t:volta?.16+e.t:-1;
    const abre=curva((q+.18)/.18),golpe=abre*(1-curva((q-.135)/.37))*u;
    const sin=Math.sin,cos=Math.cos;
    const passo=lim(Math.hypot(e.vx,e.vz)/4,0,1),r=sin(this.fase);
    const vira=e.est==='fase'||e.est==='entra'?curva(e.t/.467)*(1-curva((e.t-.94)/.569)):0;
    const queda=e.est==='cai'?curva(e.t/.444):0;
    const sacode=reage?Math.exp(-e.t*4.2)*sin(e.t*19):0;
    // A bandeira pende para o lado da investida antes que o chão acenda.
    const lado=n==='c2'?-1:1;
    const giro=corte?lado*(-.715+1.82*abre)*u:roda?Math.PI*2*curva((q+.18)/.389):0;
    const inclina=.013+.066*sin(t*2.6)+.183*passo+.267*sacode+
      (corre?.313:corte?.138:.08)*u+(corre?.124:.17)*golpe;
    const balanco=.086+.061*r*passo+.039*cos(t*2.3)-.317*lado*u*(1-abre)+.155*golpe+1.185*queda;
    const ry=yaw+giro,cy=cos(ry),sy=sin(ry),ci=cos(inclina),si=sin(inclina),cl=cos(balanco),sl=sin(balanco);
    // Base ortonormal da haste conforme a mira, a inclinação e o balanço.
    const A=[cy*cl+sy*si*sl,ci*sl,-sy*cl+cy*si*sl];
    const U=[-cy*sl+sy*si*cl,ci*cl,sy*sl+cy*si*cl];
    const Z=[sy*ci,-si,cy*ci];
    const escala=k*this.m.esc,origem=[x,y+escala*(.026+.16*passo*Math.max(0,r)+.148*vira+.055*queda),z];
    const matriz=(b,pos,a,v,f)=>{
      for(let j=0;j<3;j++){
        const l=o+12*b+4*j;D[l]=a[j]*escala;D[l+1]=v[j]*escala;D[l+2]=f[j]*escala;D[l+3]=pos[j];
      }
    };
    matriz(0,origem,A,U,Z);matriz(1,origem,A,U,Z);
    const pos=origem.map((a,j)=>a+escala*(U[j]*meio+.058*A[j]));
    // A carga enrola a cauda, a soltura estende o ombro e só depois o cotovelo.
    // As extremidades de painéis vizinhos usam o mesmo ponto em todo o percurso.
    const espira=(u*(1-abre)+.64*vira)*4.36;
    const avanca=(corre?1.41:roda?1.026:corte?.97:1.19)*golpe;
    const baixa=queda*.006;
    for(let i=0;i<16;i++){
      const d=(i+.5)/16;
      const vento=sin(4.03*t-d*8.45+this.sem*2.1)*(.27+.247*d);
      const curvaBraco=sin((d-.47)*Math.PI*2)*.549;
      const ang=.093+vento*(1-golpe)+espira*d+avanca+golpe*curvaBraco-.36*passo+.376*sacode;
      const dobra=.066*sin(d*11-t*3.25)-.119*d+.09*golpe*curvaBraco;
      const a=[],f=[];
      for(let j=0;j<3;j++){
        a[j]=A[j]*cos(ang)+Z[j]*sin(ang)+U[j]*(dobra-baixa);
        f[j]=Z[j]*cos(ang)-A[j]*sin(ang);
      }
      // Aparar a descida antes que o galão inferior raspe no piso.
      // O ponto final corrigido passa adiante como costura do próximo painel.
      const minY=y+escala*(.918*U[1]+.034);
      const levanta=Math.max(0,(minY-pos[1])/(largura*escala)-a[1]);
      if(levanta)for(let j=0;j<3;j++)a[j]+=U[j]*levanta/U[1];
      matriz(tira(i),pos,a,U,f);
      for(let j=0;j<3;j++)pos[j]+=largura*escala*a[j];
    }
  }
}
Object.assign(TIPOS.x01_chefe,{tema:'medieval',rig:Estandarte,m:{...TIPOS.senhor.m,esc:1.04,cab:3.106,sobe:.296},faz:pendao});
})(window.BT);