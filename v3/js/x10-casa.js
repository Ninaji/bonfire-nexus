// X10 • Corpos da Casa do Cogumelo Barrento.
// Ossos e formas locais. A ficha bilíngue fica em x-04-bestiario-regras.js.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B,H=Math.PI/2;
const {GR,GL,DR,ER,DL,EL,HP,CP,FR,FL,LW,LO,QY,CR,HR}=POSE;
const luz=['ffe990',0,1.21],breu=['161026'],cobre=['bc6339',.51],ouro=['f2b550',.57],
      aco=['94b6bf',.55],ferro=['374455',.55],madeira=['733925'],couro=['4b2c27'],
      lodo=['48303a',.13],lama=['874a31',.08],terra=['b76336'],raiz=['eac68a'],
      lima=['c4f974',.12,.44],musgo=['6b962d'],verde=['235951'],jade=['278567'];
const cores=(...c)=>({cores:j=>c[j]});
const los=(x,y)=>[[0,y],[x,0],[0,-y],[-x,0]];
const placa=(F,c,x,y,z,p,e=.012,b=0)=>F.em(x,y,z).cor(...c).chapa(p,e,b).sai();
const faixa=(F,c,y,h,r,w=r,n=8)=>F.cor(...c).lofa([[y,r,w],[y+h,r,w]],n,{e:2.5});
const solta=u=>suave(lim(u,0,1));
const anel=(F,c,x,y,z,r,esp,n=10)=>F.em(x,y,z,H).cor(...c).giro([[r-esp,-esp*.6],[r,0],[r-esp,esp*.6],[r-esp,-esp*.6]],n,{t0:0,t1:0}).sai();
function broto(F,x,y,z,tam,rot,c){
  F.em(x,y,z,-.13,-.1,rot,tam);
  F.cor(...raiz).lofa([[-.045,.034],[.082,.026],[.126,.043]],5,{t0:0,t1:0});
  F.lofa([[.098,.038],[.117,.094],[.162,.079],[.196,.036]],7,cores(lima,c,c));
  F.sai();
}
// Nervuras em leque sob a aba, com um recorte de cada lado. Três brotos
// acima da copa acompanham sua inclinação na arrancada e ao receber um golpe.
const capas=[
  [['163c41'],['1c8b7e'],['42cda2'],['f67f35',0,.28]],
  [['6b1d35'],['c53b32'],['fa8344'],['7ec945',0,.26]],
  [['293453'],['326480'],['33bca9'],['ff9d33',0,.26]],
  [['2a3843',.48],['8e4029',.6],['de983c',.55],['63d783',0,.27]]
];
function copa(F,j){
  const [base,c,claro,vivo]=capas[j],n=16,conica=j===1;
  F.em(0,.222,-.018,-.09,.025,j===0?.075:-.064);
  const corte=[[0,.46],[.034,.558],[.086,.55],[.196,.443],[.287,.247], [conica?.369:.32,.108]];
  const bandas=corte.map(([a,r],i)=>Array.from({length:n},(_,k)=>{
    const t=(k+.5)*Math.PI*2/n,d=r*(1+.043*Math.cos(5*t)+.033*Math.sin(3*t));
    return [d*Math.sin(t)-.075*a,d*.04*Math.cos(3*t)+a,d*.92*Math.cos(t)-a*.14];
  }));
  F.pele(bandas,{t0:0,cores:i=>[raiz,base,c,c,claro][i]});
  for(let i=0;i<n;i++) {
    const a=bandas[0][i],b=bandas[0][(i+1)%n];
    F.cor(...(i%2?raiz:['a86942'])).tri([0,.084,0],b,a);
  }
  // Manchas em relevo moldadas sobre facetas individuais.
  for(const [j,k,raio] of [[2,0,.047],[2,2,.036],[2,5,.054],[3,1,.061],[3,6,.052],[2,9,.055],[3,10,.047],[2,13,.064],[3,14,.044],[2,15,.033]]){
    const A=bandas[j][k],D=bandas[j+1][k],C=bandas[j+1][(k+1)%n],E=bandas[j][(k+1)%n];
    const P=A.map((x,h)=>(x+D[h]+C[h]+E[h])/4);
    F.em(...P,j===3?.42:.71,(k+1)*Math.PI/8).cor('ffdf96').lofa([[-.014,raio*1.15],[.016,raio*.84]],6,{t0:0}).sai();
  }
  for(const [x,y,z,a,m] of [[-.237,.232,-.024,.62,1.03],[.014,conica?.32:.28,-.097,-.15,1.21],[.203,.213,.042,-.7,.92]])
    broto(F,x,y,z,m,a,vivo);
  F.sai();
}
function olhos(F,j,z){
  const tom=j===1?['befb77',0,1.22]:luz;
  for(const s of [-1,1]){
    F.em(s*.128,.109,z,0,.41*s,.31*s);
    const p=[[-.097,.034],[.004,.052],[.101,.04],[.059,-.046],[-.054,-.06]];
    placa(F,breu,0,-.004,0,p,.06,.14);
    F.em(0,0,.034,0,0,0,.78);
    placa(F,tom,0,0,0,p,.02,.14);
    placa(F,breu,-s*.009,0,.014,los(.013,.046),.009);
    F.sai().sai();
  }
}
function cara(F,j){
  F.osso(2);
  const k=[1.04,1,1.37,1.38][j];
  F.em(0,0,0,0,0,0,k);
  F.lofa([[-.103,.154,.141],[-.049,.243,.199],[.147,.275,.239],[.296,.215,.194]],10,
    {e:2.85,...cores(lama,['322337'],lodo)});
  olhos(F,j,.221);
  if(j!==2){
    placa(F,breu,0,.002,.209,[[-.107,.014],[-.051,.004],[.104,.016],[.036,-.031],[-.072,-.026]],.023);
    for(const s of [-1,1]){
      F.em(s*.053,.0045,.225).cor(...raiz).lofa([[-.031,.001],[.006,.016]],4).sai();
    }
  }
  if(j!==3)copa(F,j);
  F.sai();
}
function maoBarro(F,s,t){
  F.osso(s<0?13:14).em(0,0,0,0,0,0,t);
  F.lofa([[-.081,.057,.056],[-.048,.098,.08],[.068,.088,.078],[.093,.055,.051]],7,cores(lodo,lama,terra));
  for(const i of [-1,0,1]){
    F.em(.074,.047*i,.016,0,0,.12*i).cor(...lodo).caixa(.057,.043,.108,0,.88).sai();
  }
  F.sai();
}
function lamina(F,pequena){
  F.osso(13);
  faixa(F,madeira,-.106,.281,.032,.032,6);
  faixa(F,cobre,-.119,.032,.054);
  faixa(F,ouro,.09,.058,.062);
  F.cor(...ferro).em(0,.15,0).caixa(.263,.048,.062,.007).sai();
  F.em(0,.165,0,0,0,0,pequena?.79:1);
  if(!pequena){
    // Furo passante no dorso, com paredes de aço. Cada setor do anel chega
    // até a borda do retângulo. Os quatro cantos fecham o gume quadrado.
    const x=-.064,y=.712,a=[];
    for(let i=0;i<12;i++)a.push(i*Math.PI/6);
    for(const u of [-.164,.142])for(const v of [.027,.808])a.push((Math.atan2(v-y,u-x)+4*H)%(4*H));
    a.sort((u,v)=>u-v);
    const pontos=a.map(t=>{
      const c=Math.cos(t),s=Math.sin(t);
      const l=Math.min(Math.abs(c)<1e-6?10:((c>0?.142:-.164)-x)/c,Math.abs(s)<1e-6?10:((s>0?.808:.027)-y)/s);
      const v=(r,z)=>[x+r*c,y+r*s,z];
      return [v(.053,.029),v(l,.029),v(l,-.029),v(.053,-.029)];
    });
    for(let i=0;i<pontos.length;i++)for(let m=0;m<4;m++){
      const p=pontos[i],q=pontos[(i+1)%pontos.length],n=(m+1)%4;
      F.cor(...(m===3?ferro:m===1?['59677b',.68]:aco));
      F.quad(p[m],p[n],q[n],q[m]);
    }
    F.cor(...ferro).lofa([[-.04,.051,.028],[.068,.083,.043]],6);
    F.cor(...lima).fio([[.033,.138,.156,.048],[.69,.138,.191,.055],[.811,.138,.177,.033]]);
    F.sai();
    return;
  }
  // Cutelo de colher cogumelos, com a ponta recurvada.
  F.cor(...aco).fio([[0,-.044,.046,.047],[.2,-.071,.089,.069],[.54,-.129,.087,.056],[.72,-.052,.154,.048],[.81,.154,.171,.003]]);
  F.cor(...lima).fio([[.023,.043,.064,.026],[.2,.078,.116,.032],[.54,.078,.122,.032],[.718,.136,.176,.023],[.816,.169,.175,.003]]);
  F.sai();
}
function cria(F,m,j){
  const g=j===3,pequena=j===0;
  const w=g?.359:pequena?.252:.228;
  F.osso(0).lofa([[-.133,w*.6,w*.65],[-.024,w,w*.88],[.168,w*.88,w*.78]],9,cores(lodo,lama));
  F.osso(1).lofa([[-.114,w*.93,w*.85],[.108,w*1.08,w*.98],[m.k*.64,w*.816,w*.845],[m.k,w*.95,w*.8],[m.k+.074,w*.74,w*.62]],9,cores(lama,terra,lama,lodo));
  F.em(0,.038,w*.465).lofa([[-.075,w*.351,w*.329],[.079,w*.652,w*.615],[m.k*.7,w*.461,w*.428],[m.k*.9,w*.262,w*.275]],8,cores(raiz,['d39461'],raiz)).sai();
  // Colar de folhas debaixo do queixo.
  for(let i=0;i<9;i++){
    F.em(0,m.k-.063,0,0,2*Math.PI*i/9);
    F.em(0,0,w*.85,-.482);
    placa(F,i%2?verde:jade,0,0,0,[[-.087,.038],[.085,.031],[.058,-.073],[.003,-.122],[-.068,-.062]],.05,.17);
    F.sai().sai();
  }
  F.osso(1).em(0,m.k-.103,w*.974,-.34);
  placa(F,cobre,0,0,0,los(.074,.079),.055);
  placa(F,lima,0,0,.036,los(.044,.048),.019);
  F.sai();
  for(const s of [-1,1]){
    const a=s<0?3:5,b=s<0?7:10;
    F.osso(a).lofa([[-m.b-.028,.074],[-m.b+.086,.108],[.015,.126],[.07,.086]],7,cores(lodo,lama,terra));
    F.osso(a+1).lofa([[-m.a-.062,.067],[-m.a+.059,.115],[-.066,.116],[.031,.081]],7,cores(lodo,lama,lodo));
    faixa(F,verde,-m.a+.046,.053,.122,.123,7);
    maoBarro(F,s,g?1.28:1);
    F.osso(b).lofa([[-m.c-.019,.087],[-m.c*.52,.121],[.04,.125]],7,cores(lodo,lama));
    F.osso(b+1).lofa([[-m.n-.012,.096],[-m.n*.52,.133],[.056,.088]],7,cores(lodo,lama));
    F.osso(b+2).lofa([[-m.p,.124,.154,0,.038],[-m.p+.046,.149,.17,0,.035],[.039,.118,.138,0,.025],[.092,.084,.081]],8,{e:3,...cores(lodo,lama,terra)});
    for(const k of [-1,0,1]){
      F.em(k*.081,.004+.006*Math.abs(k)-m.p,.171-.025*Math.abs(k),0,k*.26).lofa([[0,.046,.073],[.037,.052,.065],[.073-.005*Math.abs(k),.041,.047,0,-.025]],6,cores(lodo,terra)).sai();
    }
  }
  if(j===1){
    F.osso(0).em(0,.03,0,.08,0,.142);
    faixa(F,couro,-.039,.084,.238,.217);
    placa(F,cobre,0,0,.215,los(.09,.065),.034);
    placa(F,ouro,0,0,.24,los(.042,.027));
    F.sai();
    for(const s of [-1,1]){
      F.osso(s<0?7:10).em(0,-m.c*.78,.086,-.17,0,-s*.115);
      placa(F,verde,0,0,0,[[-.097,.05],[0,.133],[.099,.054],[.011,-.114]],.093,.26);
      placa(F,musgo,0,.022,.053,los(.037,.058));
      F.sai();
    }
  }
  cara(F,j);
  if(!g)lamina(F,pequena);
}
// Pato-cogumelo • a Cria bruta da Casa. A face olha para +Z.
function pato(F){
  const pinho=['12403e',0,.08],pato=['157360',0,.12],menta=['40ac84',0,.14],
        pena=['fff1c6',0,.16],areia=['ebc881',0,.12],terra=['945331',0,.08],
        tinta=['152942'],noite=['102f45'],anil=['19679c',.1,.12],ceu=['4bb7be',.1,.12],
        mel=['ffb224',0,.33],laranja=['ff8115',0,.35],caramelo=['ae4025',0,.14];
  // O peito claro e o dorso castanho dividem a mesma superfície.
  F.osso(0).lofa([[-.535,.248,.324,0,.051],[-.474,.441,.551,0,.033],
    [-.333,.601,.748,0,.008],[-.12,.682,.841,0,-.002],[.083,.672,.865,0,-.036],
    [.289,.558,.713,0,-.035],[.452,.392,.471,0,.112],[.534,.242,.255,0,.21]],16,
    {meio:0,cores:(i,j)=>{
      const a=Math.min(j,15-j);
      return a<[6,6,5,4,3,3,2][i]?[areia,pena,pena,pena,pena,areia,terra][i]:i<3?terra:['773930',0,.1];
    }});
  // A faixa de plumas brancas se abre quando o papo enche.
  F.osso(1).lofa([[-.059,.328,.351],[.142,.379,.38],[.231,.348,.35],
    [.33,.316,.324],[.424,.286,.299],[.596,.314,.317]],12,
    {t0:0,t1:0,...cores(terra,['b36430',0,.08],pena,pinho,pato)});
  F.osso(2).lofa([[-.368,.203,.234],[-.291,.357,.33],[-.177,.467,.443],
    [-.036,.511,.482],[.115,.487,.479],[.264,.419,.419],[.363,.272,.303]],16,
    {e:2.24,meio:0,...cores(pinho,pinho,pato,pato,pato,pinho)});
  for(const s of [-1,1]){
    F.em(.261*s,.033,.397,-.048,s*.537,.13*s);
    // O canto interno desce sobre a pupila, sem esconder o brilho.
    F.em(0,0,0,H).lofa([[-.04,.133,.171],[.02,.146,.169],[.045,.126,.149]],10,
      {t0:0,...cores(pinho,['fff2c4',0,.46])}).sai();
    F.em(-s*.017,-.006,.045,H).lofa([[-.011,.091,.129],[.03,.09,.124],[.042,.071,.101]],10,
      {t0:0,...cores(['855125'],['170f20'])}).sai();
    F.em(-.026,.05,.087).cor('fffbdb',0,1.36).bola(.03,.034,.012,7,3).sai();
    F.em(.027,-.042,.087).cor('86ccba',0,.48).bola(.011,.014,.009,4,2).sai();
    F.em(0,.128,.032,0,0,.22*s).cor(...pinho)
      .lofa([[-.04,.125,.04],[.006,.165,.053],[.049,.139,.043],[.071,.08,.018]],8).sai();
    F.sai();
    F.em(.404*s,-.122,.289,0,.904*s,.18*s);
    F.cor(...menta).bola(.13,.062,.035,7,3,{liso:0});
    for(const u of [-1,1])F.em(u*.041,.005,.034).cor(...areia).bola(.014,.017,.009,4,2).sai();
    F.sai();
  }
  // A mesma copa azul das Crias. A aba levanta na frente para liberar as sobrancelhas.
  F.em(0,-.009,-.032,-.014,0,0,1.41);copa(F,2);F.sai();
  // Bico de colher. Cada secção transversal tem céu arredondado e borda plana.
  const bico=(secoes,lado,tons)=>{
    const aneis=secoes.map(([z,r,y,h])=>Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6,d=-Math.cos(a);
      return [r*Math.sin(a),y+d*(d*lado>0?h:.012),z];
    }));
    F.pele(aneis,{t0:0,t1:0,cores:(i,j)=>Math.cos((j+.5)*Math.PI/6)*lado>0?['552024']:tons[i]});
    const ponta=aneis.at(-1);
    F.cor(...laranja);
    for(let i=0;i<12;i++)F.tri([0,secoes.at(-1)[2],secoes.at(-1)[0]+.008],ponta[i],ponta[(i+1)%12]);
  };
  F.em(0,-.131,.343);
  bico([[0,.223,.015,.168],[.122,.278,0,.142],[.262,.313,-.032,.097],
    [.427,.354,-.037,.084],[.529,.302,-.033,.078],[.593,.165,-.031,.053],[.604,.055,-.037,.025]],
    1,[laranja,mel,mel,mel,mel,laranja]);
  for(const s of [-1,1]){
    F.em(.121*s,.085,.193,.331,.15*s,-s*.157).cor('642c19').bola(.031,.012,.056,7,4).sai();
  }
  F.sai();
  F.osso(3);
  bico([[-.034,.201,-.015,.068],[.127,.258,-.019,.081],[.278,.307,-.057,.082],
    [.428,.321,-.062,.073],[.522,.263,-.061,.052],[.575,.133,-.059,.032]],-1,
    [caramelo,laranja,laranja,laranja,caramelo]);
  F.em(0,-.045,.267,.074).cor('7f2633').bola(.253,.025,.241,8,4).sai();
  F.osso(4).cor(...lima).lofa([[-.035,.171,.114],[.006,.196,.16],[.052,.16,.128],[.084,.061,.066]],8);
  for(const s of [-1,1]){
    // Asa dobrada. As rémiges saem debaixo da faixa clara do espelho azul.
    F.osso(s<0?5:6).em(0,0,0,-H);
    F.lofa([[-.17,.081,.167],[.043,.237,.276,0,-.103],[.326,.24,.306,0,-.154],
      [.569,.152,.259,0,-.152],[.75,.07,.126,0,-.107]],10,cores(terra,terra,noite,tinta));
    for(const i of [-1,0,1]){
      const r=.099+i*.011,L=.954+.115*i-.056*i*i;
      F.em(.134*s,-.002,.174*i-.157);
      F.lofa([[.174,.059,.079],[.327,r,.128],[.433,r*.98,.122],[.49,r*.92,.12],[L-.1,r*.61,.103,-.068*s,.087],[L,.018,.025,-.15*s,.135]],6,
        {t0:0,...cores(i===1?ceu:anil,anil,pena,i===-1?tinta:noite,pinho)});
      F.sai();
    }
    F.em(.178*s,0,-.051);
    F.lofa([[-.084,.025,.091],[.023,.085,.189],[.168,.095,.227],[.262,.056,.132,0,.039],[.31,.016,.061,0,.072]],8,cores(terra,['b97436'],['cd8a42'],areia));
    F.sai().sai();
    // Dois tarsos curtos, pés de três dedos presos por uma membrana recortada.
    F.osso(s<0?7:8).lofa([[0,.089,.093],[.105,.079,.085],[.283,.092,.098],[.356,.148],[.505,.148]],7,
      {t1:0,...cores(laranja,mel,areia,pena)});
    F.osso(s<0?13:14);
    const contorno=[[0,.57],[.069,.548],[.118,.404],[.205,.449],[.276,.424],[.277,.358],
      [.108,.014],[.076,-.097],[0,-.126],[-.076,-.097],[-.108,.014],[-.277,.358],
      [-.276,.424],[-.205,.449],[-.118,.404],[-.069,.548]];
    const corte=(y,k)=>contorno.map(([x,z])=>[x*k,y,.116+(z-.116)*k]);
    F.pele([corte(0,.926),corte(.031,1),corte(.061,.962),corte(.109,.345)],{...cores(caramelo,laranja,laranja)});
    for(const i of [-1,0,1]){
      F.em(0,.077,.027,H,i*.541);
      F.lofa([[-.078,.07,.059],[.175,.038,.047,0,.004],[i?.422:.494,.052,.027,0,.013],[i?.463:.522,.028,.02,0,.016]],6,cores(laranja,mel,mel));
      F.sai();
    }
  }
  // Três penas curtas arrebitadas.
  F.osso(9).em(0,0,0,-H);
  for(const i of [-1,0,1]){
    const m=Math.abs(i);
    F.lofa([[-.067,.178,.144,.116*i,-.007*m],[.172,.184,.152,.147*i,.018-.031*m],
        [.34,.128,.117,.176*i,.118-.05*m],[.514-.073*m,.076,.067,.183*i,.329-.106*m],[.559-.046*m,.025,.028,.17*i,.46-.15*m]],7,
      {t0:0,...cores(terra,m?areia:noite,m?pena:pato,m?pena:menta)});
  }
  F.sai();
  // Respingos do próprio modelo, acompanhando a poça que a luta já cria.
  for(const i of [10,11,12])F.osso(i).lofa([[-.16,.04],[-.054,.094],[.027,.112],[.095,.058]],7,cores(musgo,lima,lima));
  // Pontos de apoio compartilhados. Os respingos não sustentam o corpo na queda.
  if(!Pato.apoio){
    const a=[],vistos=new Set();
    for(let i=0;i<F.p.length;i+=3){
      const b=F.a[i*4/3];
      if(b===4||b>=10&&b<=12)continue;
      const x=F.p[i],y=F.p[i+1],z=F.p[i+2],id=b+':'+x+','+y+','+z;
      if(!vistos.has(id)){vistos.add(id);a.push(12*b+4,x,y,z)}
    }
    Pato.apoio=new Float32Array(a);
  }
}
// Usa do animador da Cria o ciclo de marcha, os estados, o giro da queda
// e a transformação para o palco. As articulações daqui são só do pato.
class Pato extends B.Quadrupede{
  constructor(id,tipo,corpo){
    super(id,tipo,corpo);
    this.g={...this.g,passo:1.86,perna:[[7,-.3,0,.34],[8,.3,0,.34]]};
    this.os=new Float32Array(216);this.rot=new Float32Array(9);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,A=this.os,R=this.rot,sen=Math.sin,cos=Math.cos;
    const ponto=(b,a,h,f)=>{
      const i=b*12;
      return [A[i]*a+A[i+1]*h+A[i+2]*f+A[i+3],
        A[i+4]*a+A[i+5]*h+A[i+6]*f+A[i+7],A[i+8]*a+A[i+9]*h+A[i+10]*f+A[i+11]];
    };
    const osso=(b,v,ry=0,rx=0,rz=0,w=1,h=1,d=w,pai=-1)=>{
      POSE.rot(R,ry,rx,rz);
      for(let j=0;j<3;j++){
        const m=b*12+4*j,l=pai*12+j*4;
        for(let a=0;a<3;a++)A[m+a]=(a===0?w:a===1?h:d)*(pai<0?R[j*3+a]:A[l]*R[a]+A[l+1]*R[a+3]+A[l+2]*R[a+6]);
        A[m+3]=v[j];
      }
    };
    const est=e.est,soltou=est==='recupera',u=est==='carrega'?lim(e.t/(e.dur||e.q?.carga||.84),0,1):soltou?1:0;
    // O corpo recua devagar, bate as asas duas vezes e avança no sopro.
    const tempo=(soltou?e.t:est==='carrega'?e.t-(e.dur||e.q?.carga||.84):-1)+.182;
    const golpe=solta(tempo/.086)*(1-solta((tempo-.29)/.345));
    const prepara=solta(u*1.36)*(1-solta(tempo/.086));
    const sacode=prepara*sen(u*4*Math.PI),susto=est==='tonto'?1-solta(e.t/(e.tt||.5)):0;
    const reaparece=est==='nasce'||est==='levanta'?1-solta(e.t/.427):0;
    const anda=this.run,ginga=sen(this.fase)*anda,pula=sen(this.fase*2-.9)*anda;
    const respiro=sen(2.3*t+this.sem*8),vira=P[6]*.64;
    const balanco=.102*ginga+.041*sacode+P[3]*.54,voa=est==='voo'||est==='caido';
    const alt=.857+.022*respiro+.037*pula+.038*anda-.057*prepara-.089*golpe-.158*reaparece;
    osso(0,[-.069*ginga,alt,-.054-.121*prepara+.129*golpe-.08*susto],
      vira,.097*anda-.119*prepara+.145*golpe-.142*susto,balanco);
    const base=ponto(0,0,.255,.231);
    const curva=.369+.126*anda-.38*prepara+.634*golpe-.375*susto-.071*respiro;
    const estica=.684+.055*prepara+.23*golpe+.037*pula-.103*reaparece;
    const raio=1+.215*prepara-.076*golpe;
    osso(1,base,vira+.5*P[10],curva,0,raio,estica/.66);
    osso(2,ponto(1,0,.66,0),P[10]+vira,-.017-.28*prepara+.193*golpe-.394*susto+.049*pula,
      .046*ginga+.064*sacode+.249*susto+.026*respiro);
    const abre=.01+.156*prepara+.531*golpe+.366*susto+.026*anda;
    osso(3,ponto(2,0,-.131,.343),0,abre,0,1,1,1,2);
    const papo=prepara+.98*golpe;
    osso(4,ponto(3,0,-.054,.32),0,0,0,papo,papo,papo,3);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      const asa=.062+.144*anda+.085*ginga*s+prepara*(1.076-.175*sen(u*4*Math.PI))+.463*golpe+.38*susto;
      const batida=.082*respiro+.118*pula+prepara*(.24+.665*cos(4*u*Math.PI))-.335*golpe+.184*susto+(voa?.55*sen(t*15):0);
      osso(5+i,ponto(0,.504*s,.159,.193),-s*asa,batida,.037*s,1,1,1,0);
      // Um pé fica apoiado enquanto o outro avança. Ao levantar, o calcanhar
      // gira em torno da ponta, depois a membrana cai inteira de uma vez.
      const passo=-s*sen(this.fase),levanta=Math.max(0,-passo)*anda;
      const ponta=levanta*-.332*sen(this.fase+Math.PI*i+H);
      const pe=[s*.297+lim(P[20+i*3],-.13,.13)+s*.028*levanta,
        levanta*.189+(voa?.144:0),-.057+P[22+i*3]*1.31];
      osso(13+i,pe,s*(.304+.108*levanta),ponta);
      const tornozelo=ponto(13+i,0,.079,0),coxa=ponto(0,s*.278,-.273,-.046);
      const dx=coxa[0]-tornozelo[0],dy=coxa[1]-tornozelo[1],dz=coxa[2]-tornozelo[2];
      const l=Math.hypot(dx,dy,dz);
      osso(7+i,tornozelo,0,Math.atan2(dz,dy),-Math.asin(dx/l),1,l/.505);
    }
    osso(9,ponto(0,0,.063,-.653),this.rab[0]-.16*ginga,.086+.134*respiro+.183*golpe-.231*prepara,0,1,1,1,0);
    // Três gotas saem de dentro do bico. Não há projétil nem dano extra.
    for(let i=0;i<3;i++){
      const a=lim((tempo-.05-.043*i)/.216,0,1),l=(i===0?1:.61)*solta(a*7)*(1-solta((a-.77)*4.35));
      const v=ponto(3,0,.042,.487);
      osso(10+i,[v[0]+[0,-.242,.198][i]*a,v[1]*(1-a*a)+.094*a,v[2]+(2.44-.11*i-v[2])*a],
        0,1.981+a*.816,0,l,l*1.52);
    }
    this.off=o;
    this.raiz(e,x,y,z,yaw,(k||1)*this.m.esc);
    this.grava(D,o,A,18);
    // Quando tomba, apoia a copa ou a asa até conseguir voltar aos pés.
    if(this.ang&&Pato.apoio){
      const a=Pato.apoio;
      let baixo=Infinity;
      for(let i=0;i<a.length;i+=4){
        const j=o+a[i];
        baixo=Math.min(baixo,D[j]*a[i+1]+D[j+1]*a[i+2]+D[j+2]*a[i+3]+D[j+3]);
      }
      for(let j=o+7;j<o+216;j+=12)D[j]+=y-baixo;
    }
  }
}
// O chão da sala é y. A sola gira em torno da biqueira no fim do passo.
// Ajustes locais na pose amostrada não voltam à interpolação do próximo quadro.
class Casa extends B.Boneco{
  constructor(id,k,corpo){
    super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,corpo||k);
    this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
    this.antes=new Float32Array(this.P.length);
    this.posto=k.slice(4);
    if(this.posto==='t0'||this.posto==='t2')
      this.G={...this.G,i:{...this.G.i,g:[-.436,.949,.266],d:[-.412,.338,.833],l:[.41,.994,.268]},
        r:{...this.G.r,g:[-.483,1.025,-.06],d:[-.38,.23,-.63]}};
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    const P=this.P,j=this.posto,broto=j==='t0'||j==='t2';
    this.antes.set(P);
    for(const i of [FR,FL]){
      const a=P[i+3],s=Math.sin(a);
      P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?(broto||j==='o1'?.242:.185):-.084);
    }
    if(broto){
      P[LW]=0;
      const u=solta((P[GR+1]-this.C[1]+.153)/.45);
      P[GR]-=.47*u;
      P[DR]-=.42*u;
      P[GL]+=.064;
      if(e.est==='tonto'){P[GL+1]-=.32;P[GR+1]-=.27}
      if(e.est==='carrega'||e.est==='recupera'){
        const golpe=e.est==='recupera',pequena=j==='t0';
        const retorno=golpe?solta((e.t-.3)/.15):0;
        const frente=golpe?solta(e.t/.067)*(1-retorno):0;
        P[GR]-=.095*(1-frente);
        P[GR+2]+=(pequena?.32:.23)*frente;
        P[GR+1]+=(pequena?.167:.12)*frente;
        P[GL]+=.192*frente;P[GL+2]-=.252*frente;
      }
      P[HP]-=.112;
      P[HR]+=.06*Math.sin(this.fase);
    }
    const armando=e.est==='carrega',soltando=e.est==='recupera';
    if(j==='t1'){
      P[LW]=0;
      const v=soltando?solta(e.t/.069)*(1-solta((e.t-.297)/.192)):0;
      P[GR]-=.098+.21*v;
      P[GL]+=.073+.162*v;
      P[GL+1]-=.13*v;
      P[DR]+=.241*v-.098;
      P[GR+2]+=.104*v;
    }
    if(j==='t3'){
      P[GR+2]+=.321;
      P[GR+1]-=.092;
      if(e.est==='tonto')P[GR]-=.135;
      P[LO]=.168;
    }
    if(j==='t3'&&(armando||soltando)){
      const u=armando?solta(e.t/.494):1-solta((e.t-.013)/.127);
      P[CP]-=.129*u;
      for(const [n,x,y,z] of [[GR,0,1.272,.391],[DR,0,0,1],[ER,0,-1,0]]){
        P[n]+=(x-P[n])*u;P[n+1]+=(y-P[n+1])*u;P[n+2]+=(z-P[n+2])*u;
      }
    }
    if(j==='t4'){
      const u=armando?solta(e.t/.152):soltando?1-solta((e.t-.282)/.227):0;
      P[GR]-=.089;P[DR]-=.16*(1-u);
      P[GL]+=.116+.684*u;P[GL+2]-=.348*u;P[GL+1]-=.342*u;
      P[GR+2]+=.245*u;
      const fin=soltando?solta((e.t-.064)/.033)*(1-solta((e.t-.297)/.16)):0;
      P[DR+2]+=.98*fin;P[GR]-=.29*fin;
      P[DL+2]-=.22*u;P[EL+2]-=.82*u;
    }
    const mergulho=e.g?.id==='bueiro',pote=e.g?.id==='tonel',sopro=e.g?.id==='mangueira';
    let saca=0;
    if(j[0]==='o'){
      const grande=j==='o1',escudo=j==='o2',cai=e.est==='quebrado'||e.est==='cai';
      P[LW]=0;
      if(grande)P[HP]-=.11;
      P[QY]=Math.max(P[QY],escudo?-.29:grande?-.163:-.171);
      const sobe=solta((P[GR+1]-this.C[1]+.196)/.413),v=armando?solta(e.t/.172):e.est==='bate'||e.est==='sopra'?1:soltando?1-solta((e.t-(e.g?.rec||.6)*.43)/.185):0;
      P[GR]-=.139+(grande?.465:.323)*sobe;
      P[GR+2]+=.192*v;
      P[DR]-=sobe*.59;
      P[DR+1]=Math.max(P[DR+1],-.564);
      P[GL]+=.105;
      if(grande||!escudo){
        P[GL]+=.198*v;P[GL+2]-=.158*v;
        P[GL+1]-=.145;
      }
      if(cai){
        P[GR]=-.549;P[GR+1]=.747;P[GR+2]=.339;
        P[GL]=.519;P[GL+1]=.776;P[GL+2]=.298;
        P[DR]=-.475;P[DR+1]=-.331;P[DR+2]=.87;
      }
      if(escudo){
        const defesa=e.g?.id==='empurrao'||sopro;
        P[GL]+=(defesa?.018:.328)*v;
        P[GL+1]=Math.max(.819,P[GL+1]);
        P[GL+2]+=(defesa?.211:-.392)*v;
        P[EL+2]-=defesa?0:.72*v;
        if(defesa){
          P[GR]-=.273*v;P[DR]-=.106*v;
        }
      }
      // Os gumes largos mantêm a ponta afastada da pala e da gola.
      // Durante a varredura a cabeça segue o golpe e o punho gira por fora.
      const gesto=e.g?.id,alto=e.est==='entra'||e.est==='fase';
      const arco=gesto==='cetro'||gesto==='chave'||gesto==='varre';
      const desce=gesto==='cetro2'||gesto==='valvula'||gesto==='pancada';
      const frente=e.est==='bate'?solta(e.t/.075):soltando?1-solta((e.t-e.g.rec*.48)/.163):0;
      if(grande){
        P[DR]-=.43;P[GR]-=.097;P[GL+1]-=.121;
      }else if(!escudo){
        P[DR]-=.222;P[GR]-=.037;
      }
      if(pote||j==='o3'&&e.est==='tonto')P[DR]-=.274;
      if(e.est==='tonto') {P[GR]-=.3;P[GL]+=.216;P[GL+1]-=.228}
      if(mergulho){
        P[GR]=-.624;P[GR+1]=.96+.27*frente;P[GR+2]=.368+.148*frente;
        P[DR]=-.519+.278*frente;P[DR+1]=-.295+.967*frente;P[DR+2]=.69;
      }
      if(arco||desce){
        P[GR]-=.268*frente;P[GR+2]+=.393*frente;
        P[GR+1]+=.151*frente;
        P[DR+2]+=1.289*frente;
        P[DR]-=.102*frente;
      }
      const largura=grande?.58:escudo?.311:.491;
      if(P[GR+2]<.465)P[GR]=Math.min(P[GR],-largura);
      if(P[DR+1]>.223&&!escudo){
        P[DR]=Math.min(P[DR],-.462);
        P[GR]=Math.min(P[GR],-.482);
      }
      if(sobe>.5&&P[GR+2]<.57&&!escudo){
        P[DR]=Math.min(P[DR],-.731);
        P[GR]=Math.min(P[GR],-.639);
      }
      if(escudo){
        if(gesto==='chave'&&soltando){P[DR]-=.372*solta(e.t/.239);P[GR]-=.127;}
        P[DL]=0;P[DL+1]=1;P[DL+2]=.028;
        P[EL]=1;P[EL+1]=0;
        if(alto||cai||e.est==='tonto'||e.est==='anda'){
          P[GL]=.346;P[GL+1]=.928;P[GL+2]=.462;P[EL+2]=-.397;
        }else if(arco||desce){
          P[GL]=.469+.263*v;P[GL+1]=.824;P[GL+2]=.284-.388*v;P[EL+2]=-.99*v;
        }
      }
      if(P[DR+1]<0)P[DR+1]=Math.max(P[DR+1],-.303*Math.hypot(P[DR],P[DR+2]));
      if(pote){
        saca=armando?solta(e.t/.184):0;
        const u=armando?solta(e.t/(e.g.carga*.9)):e.est==='bate'?1:soltando?1-solta(e.t/.236):0;
        P[GL]=.419*(1-u);P[GL+1]=.924+(1.87/1.2-.15-.924)*u-.37*frente;
        P[GL+2]=.221+(.95/1.2-.105-.221)*u;
        P[POSE.CT]+=( -.665-P[POSE.CT])*u;
        P[CP]+=(.023-P[CP])*u;
        P[QY]+=(-.059-P[QY])*u;
        P[DL]=0;P[DL+1]=1;P[DL+2]=0;
        P[EL]=1;P[EL+1]=0;P[EL+2]=0;
        P[CP]-=.164*frente;
        const retira=armando?solta(e.t/.149):e.est==='bate'?1-solta(e.t/.123):0;
        P[GR]+=(-.629-P[GR])*retira;
        P[GR+1]+=(1.126-P[GR+1])*retira;
        P[DR]+=(-.59-P[DR])*retira;
        P[DR+1]+=(.16-P[DR+1])*retira;
        P[DR+2]+=(.763-P[DR+2])*retira;
      }
    }
    if(j==='chefe')chamada(P,e);
    super.escreve(D,o,x,y,z,yaw,k,e,t);
    if(j==='o3')for(let i=o+168;i<o+180;i+=4){
      const r=i+36;
      D[r]=D[i]*saca;D[r+1]=D[i+1]*saca;D[r+2]=D[i+2]*saca;
      D[r+3]=D[i+3]+.15*D[i+1]+.105*D[i+2];
    }
    if(j==='o1'&&mergulho&&(armando||e.est==='bate')){
      const u=armando?solta(e.t/e.g.carga):1-solta(e.t/.14);
      for(let i=o+24;i<o+36;i+=4){D[i]*=1+.136*u;D[i+2]*=1+.136*u}
    }
    if(j==='t3')for(let i=o+156;i<o+168;i+=4){
      const r=i+36,v=soltando&&e.t<.46?0:1;
      D[r]=D[i]*v;D[r+1]=D[i+1]*v;D[r+2]=D[i+2]*v;D[r+3]=D[i+3]-.078*D[i];
    }
    P.set(this.antes);
  }
}
function posto(id,f,med={},rig=Casa){
  const k='x10_'+id,T=TIPOS[k],q=B.TROPAS[k]||B.OFICIAIS[k];
  Object.assign(T,{rig,m:{...T.m,...med},faz(){const F=new Forma(1001+q.indice);f(F,this.m);return F}});
}
posto('t0',(F,m)=>cria(F,m,0),{cab:1.42,sobe:.115,o:.269,b:.31,a:.32});
posto('t2',(F,m)=>cria(F,m,1),{cab:1.44,sobe:.127,o:.267});
posto('t5',pato,{cab:1.89,sobe:.18,ret:4.45},Pato);
// Os carimbos vão num estojo aberto a tiracolo. A cera vermelha é a mesma
// das ordens sobre a mesa de Lia. O capuz projeta sombra sobre a máscara.
function estojo(F){
  F.osso(0).em(.219,-.072,.091,.04,.84,-.107);
  F.cor(...madeira).caixa(.219,.202,.122,.015);
  F.cor(...couro).em(0,.019,.06).caixa(.223,.131,.022,0).sai();
  for(const s of [-1,1]){
    F.em(s*.082,0,.025).cor(...ouro).caixa(.021,.21,.109,0).sai();
  }
  for(const d of [-1,0,1]){
    F.em(d*.069,.085,0,0,0,-d*.127);
    F.lofa([[0,.026],[.041,.031],[.059,.021],[.079,.034],[.103,.026]],6,cores(cobre,ouro,couro,['c94839']));
    F.sai();
  }
  placa(F,ouro,0,0,.085,los(.047,.044),.016);
  F.em(.002,-.001,.101,H).cor('dd3823').lofa([[-.01,.034],[.007,.038],[.012,.032]],7).sai().sai();
}
function luvas(F,m,s,pano,pesado){
  const b=s<0?3:5;
  F.osso(b).lofa([[-m.b-.063,.07],[-m.b+.026,.094],[-.151,.119],[-.037,.126],[.074,.103]],8,cores(couro,pano,pano,ferro));
  F.em(s*.013,-.005,0,0,0,-s*.22,pesado?1.29:1);
  F.lofa([[-.118,.132,.147],[-.088,.147,.153],[.057,.126,.136],[.112,.066,.082]],8,cores(ouro,ferro,pano));
  F.sai();
  F.osso(b+1).lofa([[-m.a-.042,.056],[-m.a+.021,.084],[-.097,.107],[-.057,.113],[.029,.083]],8,cores(couro,ferro,ouro,couro));
  faixa(F,cobre,-m.a,.03,.09);
  F.osso(s<0?13:14);
  F.cor(...couro).caixa(.135,.149,.144,.011,.91);
  F.em(-.018,.021,.058).cor(...ferro).caixa(.126,.075,.061,0).sai();
  for(const y of [-.045,0,.045]) F.em(.061,y,.003).cor(...madeira).caixa(.061,.04,.117,0,.95).sai();
}
function botas(F,m,s,tom){
  const b=s<0?7:10;
  F.osso(b).lofa([[-m.c-.04,.088],[-m.c+.022,.113],[-m.c*.39,.142],[.06,.114]],8,{e:2.8,...cores(couro,tom,tom)});
  F.osso(b+1).lofa([[-m.n+(m.esc===1.2?.012:-.021),m.esc===1.2?.063:.081],[-m.n+.081,.078],[-.129,.124],[-.091,.127],[.025,.108]],8,{e:2.81,...cores(couro,madeira,cobre,couro)});
  placa(F,ferro,0,-.122,.088,[[-.091,.084],[0,.15],[.089,.084],[.064,-.126],[0,m.esc===1.2?-.129:-.188],[-.068,-.126]],.075,.22);
  F.osso(b+2).lofa([[-m.p,.11,.136,0,.051],[-m.p+.036,.121,.144,0,.052],[.02,.112,.147,0,.048],[.101,.084,.09]],8,{e:4,...cores(breu,couro,madeira)});
}
function capuz(F,j,c,pano){
  F.osso(2).em(0,.002,0,-.025,0,0,1.065);
  F.lofa([[-.037,.074,.098],[.048,.159,.146],[.176,.173,.159],[.242,.147,.142],[.3,.055,.05]],9,{e:2.95,...cores(couro,breu,breu,pano)});
  F.manto([[.338,.08,.114,0,-.08],[.287,.168,.185,0,-.05],[.152,.227,.197],[-.015,.212,.173],[-.103,.269,.204]],.729,2*Math.PI-.729,10,
    {e:2.32,cores:i=>[pano,pano,c,c][i]});
  F.lofa([[.228,.205,.221,0,.017],[.255,.218,.217,0,.021],[.343,.161,.163,0,-.026],[.399,.071,.101,0,-.135],[.375,.024,.052,0,-.218]],10,cores(c,pano,pano,c));
  F.em(0,.229,.199,-.195);
  placa(F,c,0,0,0,[[-.171,.038],[0,.083],[.168,.042],[.091,-.004],[0,-.058],[-.113,.007]],.082,.17);
  placa(F,ouro,0,.025,.055,los(.042,.059));
  F.sai();
  for(const s of [-1,1]){
    F.em(s*.082,.149,.15,0,s*.337,s*.269);
    placa(F,['ffaf56',0,.9],0,0,0,[[-.061,.016],[.054,.025],[.039,-.021],[-.041,-.027]],.022);
    if(j===3){
      anel(F,ouro,0,0,.019,.072,.019);
      F.em(0,0,.013,H).cor('c46028',.33,.47).lofa([[0,.063],[.013,.056]],9).sai();
      placa(F,luz,.009,.013,.03,los(.018,.028));
    }
    F.sai();
  }
  F.lofa([[-.042,.134,.135],[.03,.16,.17],[.092,.173,.187],[.114,.162,.171]],9,cores(c,pano,c)).sai();
}
function arpao(F){
  F.osso(13);
  faixa(F,madeira,-.486,1.816,.032);
  faixa(F,cobre,-.511,.074,.048);
  for(let i=0;i<4;i++)faixa(F,i%2?couro:ouro,.783+.061*i,.057,.039,.039,6);
  F.lofa([[1.03,.043],[1.174,.054],[1.21,.081],[1.242,.044],[1.31,.052]],7,cores(cobre,ferro,ouro,cobre));
  F.cor(...aco).fio([[1.252,-.031,.031,.04],[1.429,-.084,.084,.053],[1.835,-.002,.002,.004]]);
  for(const s of [-1,1]){
    F.em(0,1.397,0,0,s>0?0:Math.PI);
    F.cor(...ouro).fio([[-.179,.188,.197,.003],[-.017,.064,.158,.034],[.118,.04,.066,.029]]);
    F.sai();
    placa(F,ouro,0,1.437,.026*s,los(.029,.102),.017);
  }
  F.cor('a12636').em(0,1.099,0,0,0,.15);
  placa(F,['ab293c'],.06,-.132,0,[[.014,.16],[.053,.07],[.101,-.231],[-.054,-.168],[-.065,.125]],.022);
  F.sai();
}
function besta(F){
  F.osso(13);
  F.em(0,.108,0).cor(...madeira).caixa(.102,.369,.093,.014,.91).sai();
  F.em(.084,-.017,0,-.016,0,-.326).cor(...couro).caixa(.167,.103,.071,.013).sai();
  F.em(.043,-.091,0).cor(...cobre).caixa(.175,.067,.113,.009).sai();
  F.em(0,.274,0).cor(...ferro).caixa(.136,.109,.169,.016).sai();
  for(const s of [-1,1]){
    F.cor(...ouro).curva([[.011,.261,s*.024],[.011,.213,s*.213],[.008,.136,s*.371],[.008,.056,s*.45]],[.053,.048,.035,.015],6,{ach:.72});
    F.cor(...raiz).curva([[.008,.056,s*.45],[-.056,-.062,s*.02]],.009,4);
    F.em(.005,.176,s*.281).cor(...ferro).caixa(.089,.068,.065,0).sai();
  }
  // Só o virote some ao partir. A besta e a mão continuam no recuo.
  F.osso(16);
  F.cor(...raiz).lofa([[-.059,.013],[.272,.013]],5);
  F.cor(...aco).lofa([[.226,.029],[.267,.04],[.309,.003]],5);
}
function tranca(F){
  F.osso(13);
  faixa(F,madeira,-.139,.846,.039);
  faixa(F,cobre,-.157,.059,.057);
  F.lofa([[.53,.068],[.608,.083],[.71,.12],[.858,.136],[.931,.163],[.977,.167]],8,cores(ouro,madeira,couro,cobre,ouro));
  F.cor(...ferro).em(0,1.013,0).caixa(.326,.093,.301,.017).sai();
  F.osso(14);
  F.cor(...couro).curva([[0,-.149,.094],[0,-.096,0],[0,.096,0],[0,.138,.095]],.027,6);
  F.em(0,0,.144);
  const p=[[-.346,-.45],[-.346,.443],[-.246,.542],[.235,.542],[.346,.443],[.346,-.45],[.226,-.588],[-.226,-.588]];
  placa(F,cobre,0,0,0,p,.132,.117);
  for(let i=-1;i<=1;i++)F.em(.202*i,-.016,.074).cor(i===0?'72352f':'894035').caixa(.198,.976,.04,0).sai();
  for(const s of [-1,1]){
    F.em(0,.334*s,.101).cor(...ferro).caixa(.654,.081,.047,.008).sai();
    for(const d of [-1,1])F.em(d*.251,.334*s,.119,H).cor(...ouro).lofa([[0,.028],[.022,.024]],6).sai();
  }
  // Uma ordem lacrada com dois laços na tampa reforçada.
  F.em(0,.03,.136,0,0,-.098);
  placa(F,raiz,0,0,0,[[-.195,-.174],[-.195,.218],[.134,.218],[.195,.16],[.195,-.174]],.049);
  for(const y of [0,.05,.1])F.em(-.021,y+.02,.032).cor(...couro).caixa(.211,.013,.01,0).sai();
  for(const s of [-1,1])F.em(s*.034,-.173,.034+s*.002,0,0,s*.323).cor('962131').caixa(.053,.188,.014,0).sai();
  F.em(0,-.09,.054,H).lofa([[-.019,.087],[.012,.099],[.036,.083]],9,cores(['942330'],['db3427'])).sai();
  placa(F,ouro,0,-.09,.098,los(.036,.045));
  F.sai().sai();
}
function escolta(F,m,j){
  const [pano,c]=j===1?[['a52f41'],['601e33']]:j===3?[['317271'],['1b404d']]:[['7963a2'],['422e52']];
  const grande=j===4;
  F.osso(0).lofa([[-.16,.227,.19],[.024,.211,.156],[.18,.171,.137]],9,cores(c,pano));
  faixa(F,couro,.028,.094,.226,.185);
  placa(F,ouro,0,.074,.184,los(.069,.059));
  F.osso(1).lofa([[-.063,.191,.143],[.093,.183,.13],[.307,.264,.171],[.418,.264,.161],[.495,.104,.089]],8,{e:3,...cores(ferro,pano,ferro,c)});
  F.cor(...madeira).curva([[-.178,.428,.091],[-.117,.326,.163],[.121,.112,.139],[.181,-.026,.118]],.05,5,{ach:.8});
  F.em(0,.427,0,-.117);
  F.lofa([[-.141,.291,.209],[-.074,.294,.22],[-.004,.245,.217],[.064,.123,.13]],9,cores(c,pano,c));
  placa(F,ouro,0,-.082,.218,los(.058,.063));
  F.sai();
  for(const s of [-1,1]){luvas(F,m,s,pano,grande);botas(F,m,s,['373344'])}
  estojo(F);capuz(F,j,c,pano);
  if(j===1)arpao(F);
  if(j===3)besta(F);
  if(j===4)tranca(F);
}
for(const j of [1,3,4])posto('t'+j,(F,m)=>escolta(F,m,j),{cab:1.065,sobe:.101,o:j===4?.304:.26});

// Oficiais e a insígnia da armaria.
const patina=['21675e',.42],cota=['183c42',.51],ferrugem=['af502a',.43],sopa=['d5ff65',.13,.85];
function tigela(F,x,y,z,k){
  F.em(x,y,z,0,0,0,k);
  placa(F,ouro,0,0,0,[[0,.185],[.173,.085],[.173,-.09],[0,-.189],[-.173,-.09],[-.173,.085]],.057,.14);
  placa(F,cota,0,0,.031,[[0,.156],[.142,.068],[.142,-.071],[0,-.162],[-.142,-.071],[-.142,.068]],.028);
  placa(F,sopa,0,0,.053,[[-.126,.007],[-.064,.071],[.064,.071],[.126,.007]],.021);
  F.em(0,.081,.0525).cor(...sopa).caixa(.137,.024,.018,0).sai();
  for(const i of [-1,0,1]){
    const a=.051*i,l=i===0?-.125:-.089;
    F.cor(...sopa).curva([[a,-.011,.058],[a+.012,-.037,.058],[a-.012,-.064,.058],[a,l,.058]],.009,4);
  }
  F.sai();
}
function caldeirao(F,m){
  cria(F,m,3);
  // Os lados rebitados do caldeirão são também a copa.
  F.osso(2).em(0,.305,-.018,-.106,0,.054);
  F.lofa([[-.068,.274],[.042,.465],[.238,.536],[.296,.557],[.337,.544],[.338,.483],[.274,.464]],13,
    {t1:0,...cores(cobre,ferro,cobre,ouro,ferro,breu)});
  F.cor(...sopa).lofa([[.256,.482],[.309,.487],[.321,.343]],13);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    F.em(.501*Math.sin(a),.161,.501*Math.cos(a),0,a).cor(...ouro).caixa(.059,.05,.043,0).sai();
  }
  for(const s of [-1,1]){
    F.em(s*.486,.156,0,0,0,-s*H);
    F.cor(...ferro).curva([[0,0,-.156],[0,.135,-.131],[0,.166,-.061],[0,.166,.061],[0,.135,.131],[0,0,.156]],.036,6);
    F.sai();
  }
  for(const [x,z,s] of [[-.228,.056,1.34],[.166,.099,1.17],[.062,-.145,1.69]])broto(F,x,.313,z,s,-x*1.94,['ed682b']);
  F.sai();
  F.osso(13);
  faixa(F,madeira,-.134,1.035,.047);
  faixa(F,ouro,-.155,.068,.071);
  F.lofa([[.612,.072],[.667,.092],[.731,.086],[.791,.112],[.92,.084]],8,cores(cobre,ouro,ferro,cobre));
  F.em(0,.93,0,-.13,0,.096);
  F.lofa([[-.155,.094],[.031,.145],[.058,.249],[.111,.248],[.202,.169],[.246,.091]],9,cores(raiz,sopa,verde,jade,musgo));
  F.sai();
}
function ombro(F,s,c){
  F.osso(s<0?3:5).em(.061*s,.07,0,0,0,-s*.21);
  F.lofa([[-.134,.131],[-.115,.178],[-.066,.199],[.058,.203],[.143,.131],[.166,.071]],9,cores(cobre,ouro,c,patina,ouro));
  if(s>0){
    for(const [x,z,k] of [[.121,-.034,1.01],[-.024,.067,1.34],[.07,.083,.81]])broto(F,x,.083,z,k,-x*4,['dd6f27']);
  }else{
    for(const v of [-1,0,1])F.em(.08,.079,.075*v,.22*v,.44,-.46).cor(...musgo).lofa([[-.014,.062],[.133,.055],[.221,.004]],5).sai();
  }
  F.sai();
}
function couraca(F,m,chefe){
  F.osso(0).lofa([[-.231,.326,.229],[-.181,.343,.237],[-.027,.263,.199],[.078,.251,.186],[.171,.218,.152]],10,{e:3,...cores(ouro,patina,cota,cobre)});
  faixa(F,couro,.024,.087,.279,.222);
  placa(F,ouro,0,.078,.223,los(.093,.084),.052,.16);
  placa(F,patina,0,.078,.258,los(.051,.045));
  F.osso(1).lofa([[-.047,.235,.163],[.043,.239,.186],[.243,.312,.239],[.343,.336,.21],[.456,.278,.176],[.52,.168,.135]],10,{e:3.2,...cores(cota,patina,cota,patina,ouro)});
  for(const s of [-1,1]){
    F.osso(1).em(s*.202,.25,.194,0,s*.384,.65*s);
    F.cor(...ouro).caixa(.227,.041,.047,.006).sai();
    luvas(F,m,s,patina,true);botas(F,m,s,cota);ombro(F,s,cota);
    F.osso(s<0?4:6).em(0,-.152,0);
    F.lofa([[-.081,.098],[.063,.128],[.11,.107]],8,cores(patina,chefe?ouro:ferrugem)).sai();
    F.osso(s<0?8:11).em(0,-.063,0);
    F.lofa([[-.059,.106],[.006,.132],[.082,.113]],8,cores(cobre,musgo)).sai();
  }
  F.osso(1);
  tigela(F,0,.272,.232,1.021);
}
function elmo(F,chefe){
  F.osso(2);
  F.lofa([[-.018,.159,.154],[.034,.207,.217],[.138,.224,.241],[.201,.223,.23],[.318,.22,.234],[.397,.134,.147],[.424,.041,.086]],10,
    {e:2.59,...cores(ouro,patina,breu,patina,cota,cobre)});
  F.lofa([[.185,.241,.253],[.222,.244,.257],[.252,.219,.251]],10,{e:2.82,...cores(ouro,cobre)});
  if(!chefe){
    for(const s of [-1,1]){
      F.em(s*.089,.167,.227,0,s*.272,.168*s);
      placa(F,sopa,0,0,0,[[.065,.016],[.061,-.015],[-.058,-.021],[-.071,.007]],.019);
      F.sai();
      F.em(s*.19,.237,.006,0,0,-s*.76);
      F.lofa([[0,.047,.101],[.102,.074,.112],[.273,.006,.021,-s*.096]],6,cores(cobre,ouro)).sai();
      for(const d of [0,1])F.em(s*(.064+d*.046),.079,.228-d*.012,0,s*.25,-s*.176).cor(...breu).caixa(.019,.084,.022,0).sai();
    }
    placa(F,ouro,0,.245,.251,los(.066,.139),.041,.22);
  }
}
function paladino(F,m){
  couraca(F,m,false);elmo(F,false);
  F.osso(14);
  F.cor(...couro).curva([[0,-.141,.1],[0,-.106,0],[0,.106,0],[0,.141,.1]],.036,6);
  F.em(0,0,.132);
  const p=[[-.357,.316],[0,.591],[.357,.316],[.318,-.351],[0,-.668],[-.318,-.351]];
  placa(F,ouro,0,0,0,p,.151,.117);
  F.em(0,0,.077,0,0,0,.894);
  placa(F,patina,0,0,0,p,.061,.169);
  placa(F,cobre,0,-.031,.046,los(.063,.524),.043,.24);
  for(const s of [-1,1])F.em(.18*s,.023,.053,0,0,s*.309).cor(...cobre).caixa(.04,.682,.043,.006).sai();
  tigela(F,0,-.016,.09,1.245);
  F.sai().sai();
  // Maça irrigadora. A abertura coincide com o emissor da mangueira.
  F.osso(13);
  faixa(F,madeira,-.161,.838,.042);
  faixa(F,ouro,-.164,.061,.059);
  F.lofa([[.421,.058],[.524,.084],[.619,.149],[.782,.172],[.883,.131],[.957,.091],[.955,.073],[.931,.069]],9,cores(cobre,ouro,patina,ferro,cobre,ouro,sopa));
  for(let i=0;i<5;i++){
    F.em(0,.722,0,0,i*4*H/5);
    placa(F,i===1?ferrugem:ouro,.156,0,0,[[-.043,-.147],[.035,-.142],[.079,-.052],[.067,.116],[-.048,.17]],.05,.21);
    F.sai();
  }
}
function pote(F){
  F.lofa([[-.115,.079],[-.026,.137],[.053,.107],[.084,.086],[.096,.105],[.123,.103]],9,cores(lama,terra,lama,cobre,ouro));
  F.em(0,.112,0).cor(...verde).lofa([[0,.096],[.031,.07]],8).sai();
  broto(F,.02,.116,.003,.669,-.273,['e76437']);
}
function cultivador(F,m){
  const pano=['527840'],pele=['c77d50'],barba=['553027'];
  F.osso(0).lofa([[-.184,.311,.22],[-.021,.301,.214],[.132,.261,.174]],9,cores(verde,pano));
  faixa(F,couro,.031,.092,.314,.226);
  for(const s of [-1,1]){
    F.osso(0).em(.243*s,-.027,.159,.08,s*.664,-s*.081,.84);pote(F);F.sai();
    luvas(F,m,s,raiz,false);botas(F,m,s,verde);
  }
  F.osso(1).lofa([[-.069,.267,.218],[.095,.314,.258],[.279,.328,.224],[.401,.319,.188],[.523,.101,.106]],10,cores(verde,pano,pano,verde));
  F.em(0,.16,.202,-.195);
  placa(F,madeira,0,0,0,[[-.116,.199],[.116,.199],[.188,-.146],[-.184,-.146]],.05);
  placa(F,ouro,0,.088,.034,los(.045,.062));
  F.sai();
  for(const s of [-1,1])F.cor(...couro).curva([[s*.207,.42,.112],[s*.104,.332,.207],[s*.093,.141,.231]],.035,5);
  F.osso(2).lofa([[-.041,.127,.164],[.092,.189,.178],[.287,.193,.191],[.364,.126,.148]],9,{e:2.8,...cores(barba,pele,barba)});
  F.lofa([[-.103,.064,.073,0,.083],[.008,.166,.176,0,.026],[.11,.174,.156,0,.039]],9,cores(barba,couro));
  for(const s of [-1,1]){
    F.em(s*.083,.168,.172,0,s*.24,.251*s);
    placa(F,breu,0,0,0,los(.049,.041),.031);
    placa(F,luz,0,0,.019,los(.018,.026));
    F.em(0,.032,.03).cor(...barba).caixa(.142,.037,.049,0).sai().sai();
    F.cor(...raiz).curva([[s*.009,.099,.201],[s*.081,.084,.209],[s*.169,.042,.173]],[.043,.049,.008],6);
    F.em(.183*s,.136,0).cor(...pele).caixa(.068,.123,.081,.013).sai();
  }
  F.em(0,.127,.193).cor(...pele).lofa([[-.037,.056,.057],[.017,.035,.034]],6).sai();
  F.em(0,.269,.004,-.082,.086,.047);
  F.lofa([[-.026,.574,.538],[.018,.59,.557],[.122,.257,.251],[.164,.236,.23],[.286,.181,.167],[.329,.113,.105]],14,cores(couro,['e6af61'],verde,['da9d49'],['eabc69']));
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    F.em(0,.026,0,0,a).cor('b47932').curva([[0,.085,.243],[0,-.014,.54]],.009,4).sai();
  }
  broto(F,.193,.126,.113,.78,-.511,['ea632b']);
  F.sai();
  // Forcado com três dentes. No arremesso, a mão livre levanta o vaso.
  F.osso(13);faixa(F,madeira,-.144,.982,.037);
  faixa(F,cobre,-.159,.041,.053);
  faixa(F,ouro,.655,.141,.052);
  for(const i of [-1,0,1])F.cor(...aco).curva([[0,.801,.007*i],[.146*i,.861,0],[.171*i,1.089,0],[.17*i,1.171-.027*Math.abs(i),.046]],[.026,.037,.022,.003],6);
  F.osso(17);pote(F);
}
posto('o1',caldeirao,{cab:2.13,sobe:.341,o:.339,a:.321,b:.321});
posto('o2',paladino,{cab:1.22,sobe:.166,retSem:14});
posto('o3',cultivador,{cab:1.45,sobe:.191,a:.329,b:.318});
// A X10 conserva trajetória, tempo e alvo do arremesso de Velaryn. O modelo
// só nasce junto ao primeiro pote e vai embora com o Cultivador da expedição.
const evCasa=B.TOM.x10.ev,arremesso=evCasa.arremesso;
evCasa.arremesso=function(e,...outros){
  if(e.k!=='tonel')return arremesso.call(this,e,...outros);
  const tipos=this.el.tipos;
  if(!tipos.x10_pote){
    const f=new Forma(1011);pote(f);this.el.registra('x10_pote',f,6);
    tipos.x10_o3.g.addEventListener('dispose',()=>{
      const p=tipos.x10_pote;
      p.m.removeFromParent();p.g.dispose();delete tipos.x10_pote;
    });
  }
  const inicio=this.ef.obj.length;
  arremesso.call(this,e,...outros);
  for(let i=inicio;i<this.ef.obj.length;i++)if(this.ef.obj[i].tipo==='tonel')this.ef.obj[i].tipo='x10_pote';
};

// O homem que servia a sopa veste o metal verde da armaria. O avental
// fica preso sob a couraça. A concha toca a borda da caçarola para chamar.
function cozinheiro(F,m){
  couraca(F,m,true);
  F.osso(2);
  const pele=['ad623b'],branco=['f1dba0'],cabelo=['37212a'],linho=['efc993'],rubro=['9f3032'];
  F.lofa([[-.045,.127,.129],[.036,.17,.191],[.215,.196,.197],[.361,.162,.171]],10,{e:3,...cores(cabelo,pele,cabelo)});
  F.lofa([[-.109,.058,.068,0,.123],[-.036,.153,.144,0,.053],[.062,.185,.199],[.11,.141,.171]],9,{e:2.81,...cores(cabelo,cabelo,madeira)});
  for(const s of [-1,1]){
    F.em(s*.123,.154,.173,0,s*.406,s*.281);
    placa(F,cabelo,-s*.029,.004,.002,los(.081,.043),.035);
    placa(F,luz,-s*.029,.013,.022,los(.048,.019),.017);
    F.em(-s*.018,.05,.024).cor(...cabelo).caixa(.166,.04,.064,0).sai().sai();
    F.em(.172*s,.121,.041,.097,.15*s,-.151*s);
    F.lofa([[-.121,.047,.083],[-.078,.081,.108],[.096,.074,.12]],7,cores(ouro,patina));
    F.sai();
    F.cor(...cabelo).curva([[s*.009,.091,.194],[s*.092,.061,.21],[s*.141,.059,.17]],[.027,.043,.017],6);
    F.cor(...branco).curva([[s*.072,.009,.186],[s*.09,-.037,.165],[s*.052,-.078,.149]],[.021,.026,.003],5);
  }
  F.em(0,.129,.193).cor(...pele).lofa([[-.041,.039,.046],[-.009,.048,.064],[.046,.023,.015]],6).sai();
  F.lofa([[.217,.237,.249],[.262,.257,.269],[.303,.234,.238],[.418,.198,.197],[.482,.093,.108]],10,
    {e:2.74,...cores(ouro,cobre,patina,cota)});
  // Dois ganchos laterais e um broto central, como no elmo do nicho.
  for(const s of [-1,1]){
    F.em(s*.208,.281,.003,.16,0,-s*.857);
    F.lofa([[-.063,.052,.061],[.104,.081,.123],[.175,.069,.081,s*.043],[.293,.003,.006,s*.159]],6,cores(cobre,ouro,ouro));
    F.sai();
  }
  placa(F,ouro,0,.338,.229,[[0,.186],[.078,-.021],[0,-.151],[-.079,-.021]],.077,.202);
  placa(F,sopa,0,.348,.274,los(.029,.073));
  F.osso(0);
  F.em(0,-.013,.221,-.291);
  placa(F,linho,0,-.191,0,[[-.173,.272],[.173,.272],[.221,-.276],[.147,-.294],[-.181,-.273]],.054,.045);
  for(const y of [-.4,-.427])F.em(0,y,.038,0,0,-.052).cor(...rubro).caixa(.389,.016,.025,0).sai();
  for(const s of [-1,1])F.em(s*.151,-.174,.036,0,0,s*.069).cor(...ouro).caixa(.023,.461,.017,0).sai();
  F.em(0,-.116,.058).cor(...raiz).caixa(.199,.164,.032,0).sai();
  F.em(0,-.047,.082).cor(...cobre).caixa(.204,.022,.025,0).sai();
  F.sai();
  // A amarração atravessa o cinto, acima da barra do avental.
  F.osso(0).em(0,.049,-.205);
  for(const s of [-1,1])F.cor(...rubro).curva([[0,0,0],[s*.111,-.086,-.062],[s*.175,-.32,-.135]],[.044,.049,.034],5,{ach:.39});
  F.sai();
  for(const s of [-1,1]){
    const concha=s<0;
    F.osso(concha?13:14);
    faixa(F,madeira,-.136,.627,.043);
    faixa(F,ouro,-.169,.077,.064);
    faixa(F,cobre,.164,.092,.056);
    F.lofa([[.376,.043],[.45,.062],[.488,.048],[concha?.581:.498,.031]],7,cores(cobre,aco,ferro));
    F.em(0,.75,0,H);
    if(concha){
      F.giro([[.039,-.192],[.126,-.161],[.196,-.097],[.221,-.024],[.224,.011],[.19,.019],[.162,-.086],[.046,-.147]],24,
        {meio:0,...cores(cobre,aco,aco,ouro,ouro,aco,['419282',.24,.19])});
    }else{
      F.giro([[.216,-.216],[.291,-.203],[.318,-.164],[.33,.003],[.347,.011],[.336,.056],[.296,.056],[.275,-.126],[.211,-.153]],24,
        {meio:0,...cores(cota,cobre,patina,cobre,ouro,ouro,ferro,cota)});
      for(const lado of [-1,1]){
        F.em(0,-.069,0,0,lado>0?.551:Math.PI+.551);
        F.cor(...cobre).curva([[-.094,0,.284],[-.097,.003,.41],[-.068,.003,.441],[.068,.003,.441],[.098,.003,.41],[.094,0,.283]],.033,6);
        F.sai();
      }
      F.em(0,-.142,0).cor(...sopa).lofa([[0,.217],[.031,.275]],16).sai();
    }
    F.sai();
  }
}
posto('chefe',cozinheiro,{cab:1.426,sobe:.19,o:.334,b:.331,a:.31});

// A animação das baquetas fornece a base do corpo, os dois arcos e o ritmo.
// Nos chamados, as duas bordas metálicas se encontram diante do peitoral.
function chamada(P,e){
  const {est,g,t}=e,arma=est==='carrega',bate=est==='bate',volta=est==='recupera',
        eco=g?.id==='eco',chama=(eco||g?.id==='onda')&&(arma||bate||volta),
        fase=est==='entra'||est==='fase',baixo=est==='cai'||est==='quebrado',
        pancada=(arma||bate||volta)&&!chama;
  P[QY]=Math.max(P[QY],-.244);P[LW]=0;
  for(const s of [-1,1]){
    const m=s<0?GR:GL,d=s<0?DR:DL,a=s<0?ER:EL;
    const lado=s<0?'bate':'bate2';
    if(chama){
      // Guardas abertas deixam a concha e o avental visíveis acima do aviso.
      const u=arma?solta(t/g.carga):bate?1:1-solta(t/.32);
      const v=arma?solta((t/g.carga-.761)/.203):bate?1-solta((t-.082)/.138):0;
      const alvo=.2856+.75*Math.sin(Math.PI/12);
      P[m]=s*((.427+.199*u)*(1-v)+alvo*v);
      P[m+1]=(1.178+(eco?.373:.244)*u)*(1-v)+1.19*v;
      P[m+2]=(.213-.136*u)*(1-v)+.462*v;
      P[d]=s*((.15+.319*u)*(1-v)-.2588190451*v);
      P[d+1]=(.836+.019*u)*(1-v);
      P[d+2]=(.284-.432*u)*(1-v)+.9659258263*v;
      P[a]=1-1.9659258263*v;P[a+1]=-.334*s*(1-v);P[a+2]=-s*.2588190451*v;
      P[CP]=P[CP]*(1-v)*.27;P[POSE.CT]*=1-v;
    }else if(pancada&&g?.id===lado){
      const v=bate?solta(t/.076):volta?1-solta((t-g.rec*.48)/.183):0;
      P[m]+=s*(.168+.193*v);
      P[m+2]+=.374*v;P[m+1]+=.124*v;
      P[d]+=s*.211;P[d+2]+=.93*v;
      P[d+1]=Math.max(-.433,P[d+1]);
    }else{
      const abre=fase?solta(t/.44):pancada?.885:0;
      P[m]=s*(.5+.159*abre);P[m+1]=baixo?.841:(s<0?1.124:.956)+.326*abre;
      P[m+2]=.224-.269*abre;
      P[d]=s*(.229+.263*abre);P[d+1]=baixo?-.208:(s<0?.83:.213)+.31*abre;P[d+2]=baixo?.72:(s<0?.411:.82)-.487*abre;
      P[a]=s<0?.431:-1;P[a+1]=s<0?.306:-.14;P[a+2]=s<0?-.951:.11;
    }
  }
}
})(window.BT);



