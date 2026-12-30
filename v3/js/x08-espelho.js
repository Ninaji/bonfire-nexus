// Lunaris · figuras quebradas pela lente falsa. A Lua Negra fica no céu.
// Os dez corpos usam os movimentos do Castelo. Os encaixes são locais a X08.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B,H=Math.PI/2;
const {GR,GL,DR,DL,ER,EL,FR,FL,CP,CT,HP,HR,LW,QY,LO}=POSE;
const breu=['10132c'], noite=['202349'], fundo=['203967',.21], cobalto=['33578c',.28],
 ceu=['6094c9',.35], prata=['b4cfee',.47,.08], gelo=['e6f6fa',.43,.17],
 espuma=['a1f7ff',.17,.46], luar=['6feafa',.1,.52], agua=['2388a8',.27],
 fio=['ffdc85',.1,.95], ouro=['efb45a',.66], bronze=['a2623e',.5],
 seda=['964156'], rubi=['ee5259',.25,.25], luaRubra=['ff7259',.1,.98];
const cores=(...c)=>({cores:j=>c[j]});
const lisa=(...c)=>({e:2.64,...cores(...c)});
const placa=(F,c,x,y,z,p,e=.012,b=0)=>F.em(x,y,z).cor(...c).chapa(p,e,b).sai();
const los=(a,b)=>[[0,b],[a,0],[0,-b],[-a,0]];
const fita=(F,c,y,h,a,b=a,n=8)=>F.cor(...c).lofa([[y,a,b],[y+h,a,b]],n,{e:2.45});
const curva=u=>suave(lim(u,0,1));
function estrela(F,c,x,y,z,r){
 const p=[];for(let i=0;i<8;i++){const a=i*H/2,s=i%2?.359:1;p.push([Math.sin(a)*r*s,Math.cos(a)*r*s*1.24])}
 placa(F,c,x,y,z,p,.012);
}
// Uma faixa que quebra de lado em vez de um anel horizontal. O perfil
// acompanha a corrente ao redor do pescoço e das placas sobre os ombros.
function onda(F,r,h,a,c,k=0){
 const n=12;
 const faixa=(y,d)=>Array.from({length:n},(_,i)=>{
   const t=(i+.5)*Math.PI*2/n,v=a*(.73*Math.sin(3*t+k)+.27*Math.sin(2*t));
   return [Math.sin(t)*r*d,y+v,Math.cos(t)*r*d*.86];
 });
 F.pele([faixa(-h,.67),faixa(-.031,1.05),faixa(0,1.08),faixa(.028,.78)],cores(c,espuma,prata));
}
function vidro(F,c,x,y,z,r,vivo=espuma,n=10){
 F.em(x,y,z,H,0,0,r);
 F.giro([[.83,-.28],[1,-.11],[.98,.12],[.83,.21],[.75,.1],[.42,.26],[.11,.31]],n,
  cores(bronze,ouro,prata,noite,c,c));
 estrelaNoVidro(F,vivo);
 F.sai();
}
function estrelaNoVidro(F,c){
 F.em(0,.32,0,-H);
 estrela(F,c,0,0,0,.365);
 F.sai();
}
function pernas(F,m,s,a,c,t,ref){
 const i=s<0?7:10;
 F.osso(i).em(0,0,0,0,0,0,[t,1,t]);
 F.lofa([[-m.c-.038,.069],[-m.c+.041,.092],[.015,.109]],7,lisa(fundo,a));
 F.sai().osso(i+1).em(0,0,0,0,0,0,[t,1,t]);
 F.lofa([[-m.n-.014,.071],[-m.n+.09,.08],[-.114,.105],[-.081,.113],[.031,.084]],7,lisa(noite,c,ref?luar:ouro,a));
 F.em(0,-.034,.079,.115);
 placa(F,c,0,0,0,[[0,.074],[.07,.01],[.051,-.072],[0,-.14],[-.06,-.043],[-.066,.033]],.049,.17);
 F.sai().sai().osso(i+2).em(0,0,0,0,0,0,[t,1,1]);
 F.lofa([[-m.p,.094,.141,0,.062],[.026-m.p,.099,.147,0,.063],[.025,.087,.124,0,.036],[.061,.072,.083]],8,
  {e:3.32,...cores(noite,c,a)});
 F.sai();
}
function bracos(F,m,s,a,c,t,ref){
 const i=s<0?3:5;
 F.osso(i).em(0,0,0,0,0,0,[t,1,t]);
 F.lofa([[-m.b-.043,.058],[-m.b+.033,.072],[-.048,.096],[.054,.073]],7,lisa(noite,a,a));
 if(ref){
   F.em(.018*s,.001,0,.084,0,-s*.24);
   onda(F,.144,.157,.038,c,s);
   F.sai();
 }
 F.sai().osso(i+1).em(0,0,0,0,0,0,[t,1,t]);
 F.lofa([[-m.a-.021,.061],[-m.a+.033,.078],[-.104,.095],[-.073,.101],[-.026,.068],[.024,.057]],7,
  lisa(ref?luar:ouro,c,ref?prata:bronze,a,noite));
 F.sai();
}
function luva(F,s,t,c){
 F.osso(s<0?13:14).em(0,0,0,0,0,0,t);
 F.lofa([[-.086,.052,.054],[-.058,.091,.078],[.061,.087,.079],[.085,.053,.049]],7,lisa(fundo,c,aPlaca(c)));
 for(const i of [-1,0,1]){
   F.em(.061*s+.004*i,.048*i,.005,-i*.146,0,0).cor(...c).caixa(.054,.035,.101,.002).sai();
 }
 F.em(-s*.048,.041,.036,.38,.083,s*.49).cor(...c).caixa(.075,.096,.071,.009).sai().sai();
}
function aPlaca(c){return c===ceu?prata:fundo}
function cinto(F,w,ref,cor){
 F.osso(0).em(0,0,0,0,0,0,[w,1,w]);
 F.lofa([[-.117,.174,.14],[.016,.199,.155],[.049,.207,.16],[.117,.184,.151],[.139,.172,.138]],10,
  lisa(cor,noite,ref?agua:bronze,ref?prata:ouro));
 placa(F,ref?prata:ouro,0,.081,.149,los(.085,.071),.044,.17);
 placa(F,ref?espuma:rubi,0,.081,.176,los(.043,.036));
 F.sai();
}
// Crina de vidro enrolada, duas lâminas nas têmporas e olhos altos.
// A onda quebra para o lado esquerdo do rosto em todas as cópias.
function crista(F,j){
 const t=j===0?1.12:j===5?1.16:j===1?1.005:.952;
 F.osso(2).em(0,0,0,0,0,0,t);
 F.lofa([[-.068,.081,.112,0,.078],[.011,.178,.191,0,.052],[.136,.226,.226,0,.022],[.257,.22,.222],[.349,.168,.176,0,-.041]],
   10,lisa(ceu,fundo,breu,ceu));
 for(const s of [-1,1]){
   F.em(s*.099,.125,.229,0,s*.314,s*.321);
   const olho=[[-.082,.026],[-.013,.041],[.089,.028],[.042,-.037],[-.039,-.043]];
   placa(F,breu,0,0,-.007,olho,.049);
   F.em(0,0,.02,0,0,0,.83);placa(F,fio,0,0,0,olho,.013);F.sai();
   placa(F,breu,-s*.01,0,.032,los(.01,.031),.009);
   F.sai();
   F.em(s*.154,.145,.131,0,s*.619,s*.23);
   placa(F,prata,0,0,0,[[s*-.06,-.116],[s*.097,-.077],[s*.292,.09],[s*.093,.013],[s*.058,.083],[s*.004,.012]],.068,.19);
   placa(F,luar,s*.032,-.039,.037,[[s*-.047,-.039],[s*.078,-.006],[s*.171,.067],[0,-.002]],.009);
   F.sai();
   F.cor(...prata).curva([[0,.184,.246],[.11*s,.209,.229],[s*.218,.267,.121],[s*.267,.317,-.075]],[.032,.046,.068,.008],5);
 }
 placa(F,prata,0,-.008,.237,[[-.133,.052],[0,.021],[.128,.047],[.053,-.028],[0,-.083],[-.057,-.034]],.061,.137);
 placa(F,luar,0,.004,.271,los(.021,.037));
 const y=j===2?.131:0;
 if(j===0){
   // A espuma sobe de um só lado e a ponta dobra sobre o vazio da onda.
   F.em(0,.193,-.02,-.29,.08,-.041);
   F.lofa([[0,.198,.181],[.088,.256,.224],[.176,.194,.167,-.06,-.001],[.251,.145,.123,-.147,.004],[.314,.091,.081,-.188,.008]],9,cores(agua,ceu,prata,gelo));
   F.curva([[-.152,.243,.021],[-.238,.326,.036],[-.354,.347,.046],[-.461,.267,.06],[-.478,.177,.062],[-.401,.145,.078]], [.101,.099,.077,.049,.026,.002],7,cores(agua,prata,gelo,espuma,luar));
   F.curva([[.064,.128,.201],[-.094,.161,.176],[-.193,.248,.121],[-.317,.269,.108]],[.016,.037,.021,.001],6,cores(espuma,espuma,prata));
   F.sai();
 }else{
 F.em(0,.013,0,-.16,0,.057);
 F.lofa([[.196,.182,.177],[.256,.255,.247],[.318,.239,.216,.009,-.025],[.386+y,.151,.196,.056,-.072],[.424+y,.086,.13,.16,-.104],[.388+y,.036,.068,.253,-.12],[.328+y,.001,.001,.295,-.126]],
  10,cores(agua,prata,gelo,espuma,prata,ceu));
 F.sai();
 }
 F.em(0,.258,.194);
 placa(F,agua,0,0,0,los(.072,.101),.087,.237);
 estrela(F,espuma,0,0,.048,.045);
 F.sai();
 if(j===5){
   for(const i of [-2,-1,0,1,2]){
     F.em(.049*i,-.011,.219-Math.abs(i)*.014,.275,.158*i,-.16*i);
     F.lofa([[-.191+Math.abs(i)*.047,.001],[-.05,.044],[.031,.033]],6,cores(ceu,prata));
     F.sai();
   }
 }
 if(j===5||j===1){
   for(const s of [-1,1]){
     F.em(.173*s,.228,-.033,-.33,.08,-s*.51);
     F.lofa([[0,.079,.109],[.17,.067,.098],[.272,.041,.054,-s*.064],[.371,.002,.002,-s*.165]],7,cores(fundo,prata,espuma));
     F.sai();
   }
 }
 F.sai();
}

function reflexo(F,m,j){
 const largo=j===5,w=largo?1.42:j===1?1.123:1,t=largo?1.27:1;
 F.osso(1).em(0,0,0,0,0,0,[w,1,w]);
 F.lofa([[-.046,.153,.122],[.079,.163,.128],[.178,.196,.15],[m.k*.71,.232,.18],[m.k*.914,.214,.138],[m.k+.058,.088,.08]],10,
  lisa(fundo,cobalto,ceu,prata,cobalto));
 F.em(0,m.k-.029,.012,.04);
 onda(F,.247,.129,.044,agua);
 F.sai();
 F.em(0,.235,.146,-.234);
 placa(F,fundo,0,0,0,[[0,-.139],[.124,.058],[0,.012],[-.121,.052]],.047,.154);
 estrela(F,espuma,0,-.021,.036,.056);
 F.sai().sai();
 cinto(F,w,true,cobalto);
 for(const s of [-1,1]){
   bracos(F,m,s,agua,prata,t,true);
   pernas(F,m,s,fundo,ceu,t,true);
   luva(F,s,t,ceu);
 }
 F.osso(15).em(0,-.038,-.015);
 for(const s of [-1,1]){
   const k=s<0?.87:1;
   F.curva([[0,0,.033],[.131*s,-.094,-.069],[.178*s,-.236,-.196],[s*.247,-.32*k,-.313],[s*.329,-.291*k,-.419],[.281*s,-.19*k,-.489]],
     [.062,.112,.105,.069,.038,.002],6,{ach:.49,...cores(fundo,ceu,prata,luar,espuma)});
 }
 F.sai();
 crista(F,j);
 if(j===2){
   F.osso(15).em(0,.001,-.02,.27);
   for(const s of [-1,1]){
     F.em(.095*s,0,0,.056,s*.18,s*.28);
     F.lofa([[-.701,.018,.014,.026*s,-.207],[-.556,.094,.029,0,-.154],[-.51,.092,.034,0,-.144],[.022,.078,.066]],6,cores(prata,luar,agua));
     F.sai();
   }
   F.sai();
 }
 if(j!==1)armaReflexo(F,j);
}
function cabo(F,y0,y1,r,claro=ouro){
 fita(F,noite,y0,y1-y0,r);
 fita(F,claro,y0-.018,.059,r*1.49);
 fita(F,claro,y1-.068,.075,r*1.44);
}
function armaReflexo(F,j){
 F.osso(13);
 if(j===5){
   cabo(F,-.197,1.176,.047,prata);
   fita(F,agua,.125,.758,.053);
   F.em(0,1.134,0,0,0,-H);
   F.giro([[.238,-.42],[.268,-.388],[.253,-.33],[.212,-.293],[.189,-.137],[.247,-.117],[.247,.117],[.189,.137],[.212,.293],[.253,.33],[.268,.388],[.238,.42]],8,
     {t0:0,t1:0,...cores(espuma,prata,cobalto,ceu,prata,fundo,prata,ceu,cobalto,prata,espuma)});
   // Dois espelhos em baixo-relevo. Um risco de céu diagonal no vidro azul.
   for(const s of [-1,1]){
     F.em(0,.42*s,0,s>0?0:Math.PI);
     F.giro([[.239,-.003],[.207,.013],[.188,.009],[.184,-.027],[.167,-.018],[.08,.006]],8,
        {t0:0,...cores(prata,ouro,fundo,agua,ceu)});
     F.em(0,.018,0,-H,0,-.61);
     placa(F,prata,0,0,0,[[-.142,.029],[-.118,.071],[.135,.056],[.149,.024]],.012);
     placa(F,luar,0,0,0,[[-.154,-.029],[.156,-.031],[.141,-.013],[-.148,-.018]],.009);
     estrela(F,espuma,-.083,.043,.014,.048);
     F.sai().sai();
   }
   for(const s of [-1,1]){F.em(0,0,.226*s,0,s<0?Math.PI:0);vidro(F,agua,0,0,0,.119);F.sai()}
   F.sai();
 }else{
   const curta=j===0;
   cabo(F,-.144,.174,.033,prata);
   F.em(0,.14,0,0,0,H);
   F.lofa([[-.176,.005],[-.096,.041],[0,.054],[.115,.036],[.182,.005]],6,cores(espuma,cobalto,ceu,espuma));
   F.sai();
   const fio=curta?[[.143,-.041,.056],[.358,-.114,.069],[.566,-.128,.106],[.72,-.06,.148],[.818,.107,.211],[.841,.237,.24]]:
     [[.143,-.053,.057],[.331,-.065,.084],[.433,-.033,.098],[.756,-.021,.113],[.947,-.053,.087],[1.12,-.183,-.18]];
   F.pele(fio.map(([y,a,b])=>[[a,y,0],[a+(b-a)*.38,y,.036],[b-Math.min(.017,(b-a)*.25),y,.014],[b,y,0],[b-Math.min(.017,(b-a)*.25),y,-.014],[a+(b-a)*.38,y,-.036]]),
     {cores:(_,i)=>[fundo,prata,luar,luar,prata,cobalto][i]});
   for(const s of [-1,1])estrela(F,luar,0,.273,s*.035,.032);
 }
}
function ajusteReflexo(P,e,j,C){
 const bruto=j==='t5',foice=j==='t0',pre=e.est==='carrega',solta=e.est==='recupera';
 const u=curva((P[GR+1]-C[1]+.095)/.426);
 const v=solta?curva(e.t/.073)*(1-curva((e.t-.28)/.15)):0;
 P[LW]=0;
 P[GR]-=(bruto?.24:.39)*u+.09*(1-v);
 P[DR]-=.417*u+(foice?.327:.158)*(1-v);
 P[GL]+=(bruto?.148:.094)+.182*v;
 P[GL+2]-=.163*v;
 if(!bruto&&!foice){P[GL]+=.208;P[GR]-=.113*(1-v)}
 if(bruto&&solta){
   const a=curva((e.t-.062)/.055)*(1-curva((e.t-.342)/.161));
   P[GR]-=.463*a;P[DR]-=.352*a;P[GR+2]+=.274*a;
 }
 P[HP]-=.092;
 if(pre||solta){
   P[GR+2]+=(foice?.361:.276)*v;
   P[GR+1]+=.156*v;
   P[DR+2]+=(bruto?.89:.39)*v;
   P[GR]-=(bruto?.377:.115)*v;
   P[DR+1]=Math.max(P[DR+1],-.451*Math.hypot(P[DR],P[DR+2]));
 }
 if(e.est==='tonto'){P[GL+1]-=.195;P[GR+1]-=.161}
}
class Espelho extends B.Boneco{
 constructor(id,k,corpo){
   super(id,(B.TROPAS[k]||B.OFICIAIS[k]).modelo,corpo||k);
   this.tipo=k;this.T=TIPOS[k];this.m={...this.m,...this.T.m};
   this.original=new Float32Array(this.P.length);
   this.posto=k.slice(4);
 }
 escreve(D,o,x,y,z,yaw,k,e,t){
   const P=this.P,j=this.posto;
   this.original.set(P);
   for(const i of [FR,FL]){
     const a=P[i+3],s=Math.sin(a);
     P[i+1]+=this.m.p*(Math.cos(a)-1)+s*(s>0?.205:-.083);
   }
   if(j==='t0'||j==='t2'||j==='t5')ajusteReflexo(P,e,j,this.C);
   if(j==='t1'||j==='t3'||j==='t4')ajusteVigia(P,e,j);
   if(j==='o1')ajusteOval(P,e);
   if(j==='o2'||j==='o3')ajusteOficial(P,e,j);
   if(j==='chefe')gestoDaLente(P,e);
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   if(j==='chefe')soltar(D,o,e,t);
   if(j==='o2'||j==='o3')projecao(D,o,y,e,j);
   if(j==='t3')corda(D,o,e,k*this.m.esc);
   P.set(this.original);
 }
}
function posto(s,art,med){
 const id='x08_'+s,q=B.TROPAS[id]||B.OFICIAIS[id],T=TIPOS[id];
 Object.assign(T,{rig:Espelho,m:{...T.m,...med},faz(){const f=new Forma(806+q.indice);art(f,this.m);return f}});
}
posto('t0',(F,m)=>reflexo(F,m,0),{cab:1.21,sobe:.154,o:.259,b:.32,a:.323});
posto('t2',(F,m)=>reflexo(F,m,2),{cab:1.198,sobe:.126,o:.263,b:.32,a:.3});
posto('t5',(F,m)=>reflexo(F,m,5),{cab:1.593,sobe:.166,b:.393,a:.355});
// Vigias · a luz falsa é âmbar sobre vidro vinho. Mesma cúpula de metal
// azul e debrum de latão do observatório, com a faixa presa ao ombro.
const pano=['233971'],azul=['254184',.43], vinho=['761d3a'],couro=['4c3045'], creme=['e6d3b4'];
function farda(F,m,j,t=1){
 F.osso(1).em(0,0,0,0,0,0,[t,1,t]);
 F.lofa([[-.054,.156,.126],[.139,.174,.14],[.27,.213,.154],[m.k-.07,.232,.146],[m.k+.039,.096,.084]],10,
   lisa(couro,pano,azul,noite));
 F.em(.004,.203,.133,-.065,.017,-.59);
 F.cor(...bronze).caixa(.118,.51,.032,.006);
 F.em(0,0,.017).cor(...seda).caixa(.083,.49,.019,.003).sai();
 F.sai();
 F.lofa([[m.k-.113,.178,.145],[m.k-.089,.231,.162],[m.k-.059,.217,.161],[m.k+.01,.168,.146]],9,cores(ouro,vinho,seda));
 placa(F,ouro,0,m.k-.094,.157,los(.063,.081),.037,.12);
 placa(F,luaRubra,0,m.k-.094,.176,los(.027,.038));
 F.sai();
 cinto(F,t,false,pano);
 F.osso(0).em(0,.052,.136,-.219);
 placa(F,azul,0,-.147,0,[[-.104,.146],[.106,.146],[.124,-.128],[0,-.215],[-.125,-.117]],.049,.061);
 placa(F,ouro,0,-.25,.024,[[-.108,.035],[0,.009],[.11,.035],[0,-.061]],.012);
 F.sai();
 for(const s of [-1,1]){
   bracos(F,m,s,noite,cobalto,t,false);
   pernas(F,m,s,noite,j===3?couro:azul,t,false);
   if(j===3&&s<0){
     F.osso(4).em(0,-m.a-.04,0);
     F.lofa([[-.075,.069],[-.028,.089],[.087,.067]],7,lisa(couro,noite));
     F.sai();
   }else luva(F,s,t,couro);
   // O elmo de linha usa uma só faixa, o arqueiro encurta o ombro de puxar.
   const esquerdo=s>0,escarpa=j===4,bordado=esquerdo||escarpa;
   F.osso(esquerdo?5:3).em(s*.027,.018,0,.09,0,-.11*s,t*(j===3&&!esquerdo?.782:1));
   const n=escarpa?2:1;
   for(let i=0;i<n;i++){
     F.em(0,-i*.093,0,0,0,0,1-i*.143);
     F.lofa([[-.106,.156,.146],[-.083,.169,.161],[.047,.133,.14],[.096,.074,.085]],8,
       lisa(ouro,bordado?azul:cobalto,escarpa?prata:azul));
     F.sai();
   }
   if(bordado){
     F.em(.126*s,0,0,0,.094*s,.012*s);
     F.lofa([[-.197,.046,.126],[-.169,.055,.132],[-.029,.071,.151],[.071,.035,.095]],7,lisa(ouro,j===3?creme:rubi,seda));
     F.sai();
   }
   F.sai();
 }
}
function lente(F,x,y,z,r,a){
 F.em(x,y,z,0,a,0,r);
 F.em(0,0,0,H);
 F.giro([[.85,-.44],[1,-.23],[.93,.21],[.77,.31],[.69,.13],[.46,.306],[.13,.383]],10,cores(bronze,ouro,creme,breu,vinho,rubi));
 F.sai();
 placa(F,fio,0,0,.395,los(.12,.536),.06);
 placa(F,luaRubra,-.363,.295,.279,los(.172,.081),.048);
 F.sai();
}
function mascara(F,j){
 F.osso(2);
 F.lofa([[-.049,.113,.114,0,.036],[.025,.166,.163,0,.028],[.169,.195,.191],[.291,.17,.151],[.33,.103,.126]],10,lisa(couro,breu,noite,azul));
 F.lofa([[.181,.221,.221],[.223,.229,.23],[.283,.211,.199],[.354,.15,.158],[.391,.067,.087]],10,cores(ouro,azul,pano,cobalto));
 for(const s of [-1,1]){
   F.em(.164*s,.132,.011,0,.39*s,.064*s);
   placa(F,azul,0,0,0,[[-s*.061,.089],[s*.085,.089],[s*.059,-.134],[s*.004,-.177],[-s*.068,-.062]],.136,.08);
   placa(F,ouro,0,0,.063,los(.026,.109),.02);
   if(j===1){
     F.em(0,.064,0,-.35,0,-.39*s);
     F.lofa([[.018,.049,.041],[.113,.064,.065],[.296,.002,.003,.033*s]],6,cores(ouro,prata));
     F.sai();
   }
   F.sai();
 }
 placa(F,j===3?noite:prata,0,.033,.169,[[-.131,.047],[0,.119],[.13,.047],[.095,-.036],[0,-.11],[-.093,-.04]],.084,.174);
 if(j===1){
   lente(F,0,.141,.193,.128,0);
   placa(F,ouro,0,.29,.193,los(.043,.127),.059,.19);
 }else if(j===3){
   F.em(0,.232,.161,.12);
   F.cor(...ouro).caixa(.399,.046,.197,.014);
   F.sai();
   for(const s of [-1,1])lente(F,.091*s,.116,.187,.093,s*.384);
   F.cor(...seda).curva([[0,.312,-.037],[0,.409,-.076],[.079,.498,-.179],[.187,.478,-.247],[.274,.339,-.312]],
     [.058,.078,.066,.056,.003],6);
 }else{
   F.em(0,.243,-.077,.04);
   F.lofa([[-.019,.22,.165],[.039,.253,.182],[.115,.273,.157],[.15,.191,.113]],8,lisa(azul,prata,ouro));
   F.sai();
   F.em(0,.126,.189);
   F.cor(...bronze).caixa(.367,.175,.091,.019);
   F.em(0,0,.051).cor(...vinho).caixa(.33,.093,.025,.004).sai();
   for(const i of [-1,0,1])placa(F,i===0?fio:luaRubra,i*.101,0,.066,los(.025,.05),.017);
   F.sai();
   lente(F,0,.276,.206,.076,0);
 }
}
function lanca(F){
 F.osso(13);
 cabo(F,-.571,1.587,.033);
 for(const y of [-.374,.719,1.363])fita(F,ouro,y,.039,.041);
 F.em(0,1.533,0,0,.7);
 F.cor(...prata).fio([[0,-.073,.073,.085],[.276,-.083,.083,.065],[.76,-.002,.002,.009]]);
 F.dois(s=>{
   F.cor(...ouro).curva([[0,.026,0],[s*.137,.121,0],[s*.166,.223,0],[s*.132,.359,0]],
      [.061,.038,.031,.002],6,{ach:.75});
 });
 lente(F,0,.125,.037,.067,0);
 F.sai();
 F.cor(...seda).curva([[0,1.47,0],[-.131,1.416,-.021],[-.187,1.285,-.07],[-.246,1.236,-.16]],
   [.04,.077,.054,.002],5,{ach:.46});
}
function arco(F){
 // Cada pá do arco é uma lua em bronze recortada no lado de dentro.
 F.osso(1).em(-.094,.232,-.164,-.196,.052,.648);
 F.lofa([[-.326,.066],[-.289,.094],[.178,.093],[.236,.119],[.268,.117]],8,cores(ouro,couro,azul,ouro));
 for(const i of [-1,0,1]){
   F.em(.053*i,.256,i===0?.034:-.03,0,.13*i,-.083*i);
   fita(F,creme,0,.209+i*.04,.012,.012,5);
   placa(F,rubi,0,.157+i*.04,0,[[-.033,-.04],[-.026,.057],[.021,.024],[.028,-.071]],.021);
   F.sai();
 }
 F.sai().osso(14);cabo(F,-.146,.146,.034);
 for(const s of [-1,1]){
   F.osso(14);
   F.curva([[0,.09*s,0],[0,.284*s,.081],[0,.432*s,.094],[0,.617*s,.019],[0,.751*s,-.222],[0,.872*s,-.224]],
    [.039,.056,.061,.053,.03,.003],7,cores(ouro,azul,ouro,prata,ouro));
   F.cor(...rubi).curva([[0,.395*s,.082],[0,.49*s,.16],[0,.622*s,.177]],
     [.036,.048,.002],5);
   F.osso(s<0?16:17).cor(...creme).lofa([[0,.0055],[1,.0055]],4);
 }
 F.osso(13).lofa([[-.031,.017],[.079,.016],[.302,.014],[.325,.035],[.399,.001]],6,cores(rubi,prata,ouro,fio));
}
function muro(F){
 F.osso(14);
 fita(F,couro,-.155,.311,.039);
 for(const s of [-1,1])F.cor(...ouro).curva([[0,.125*s,.001],[0,.125*s,.132]],.029,5);
 const p=[[-.39,.376],[-.209,.441],[0,.566],[.209,.441],[.39,.376],[.362,-.49],[0,-.695],[-.362,-.49]];
 placa(F,ouro,0,0,.138,p,.089,.072);
 placa(F,azul,0,0,.182,p.map(([x,y])=>[.883*x,.901*y]),.047,.092);
 for(const s of [-1,1]){
   placa(F,prata,0,0,.211,[[s*.029,.31],[s*.299,.23],[s*.251,-.066],[s*.174,.054],[s*.069,.119]],.024);
   placa(F,bronze,s*.244,-.234,.214,los(.052,.164),.022);
 }
 placa(F,ouro,0,-.264,.223,los(.093,.351),.031,.139);
 lente(F,0,.04,.246,.217,0);
 F.osso(13);
 cabo(F,-.152,.827,.037);
 F.em(0,.766,0);
 for(const s of [-1,1]){
   F.em(s*.065,.092,0,0,0,-s*.67);
   F.lofa([[0,.078],[.147,.087],[.314,.001]],5,cores(prata,ouro));F.sai();
 }
 F.lofa([[-.127,.041],[-.039,.113],[.139,.116],[.244,.067],[.374,.001]],8,cores(bronze,azul,ouro,prata));
 lente(F,0,.044,.107,.075,0);
 F.sai();
}
for(const j of [1,3,4])posto('t'+j,(F,m)=>{
  farda(F,m,j,j===4?1.13:1);mascara(F,j);
  if(j===1)lanca(F);else if(j===3)arco(F);else muro(F);
},{cab:1.118,sobe:.126,o:j===4?.311:.264,b:j===1?.365:.313,a:j===1?.351:.308});
// Corda e flecha nos dois ossos livres, como na Torre de Velmourn.
function segmento(D,o,b,ax,ay,az,bx,by,bz,s){
  const x=bx-ax,y=by-ay,z=bz-az,r=s/(Math.hypot(x,y)||1),xx=y*r,xy=-x*r,k=1/(Math.hypot(x,y,z)||1);
  const i=o+b*12;
  D[i]=xx;D[i+1]=x;D[i+2]=xy*z*k;D[i+3]=ax;
  D[i+4]=xy;D[i+5]=y;D[i+6]=-xx*z*k;D[i+7]=ay;
  D[i+8]=0;D[i+9]=z;D[i+10]=(xx*y-xy*x)*k;D[i+11]=az;
}
function corda(D,o,e,esc){
  const a=o+156,b=o+168,puxada=e.est==='carrega',r=puxada?Math.min(1,e.t*10):e.est==='recupera'?Math.max(0,1-e.t*28):0;
  const arco=(k,u)=>D[b+k+3]+D[b+k+1]*u-.222*D[b+k+2];
  const meio=k=>(1-r)*arco(k,0)+r*D[a+k+3];
  const x=meio(0),y=meio(4),z=meio(8);
  for(const s of [-1,1])segmento(D,o,s<0?16:17,x,y,z,arco(0,s*.751),arco(4,s*.751),arco(8,s*.751),esc);
  if(!puxada||e.t<.101){for(let i=0;i<12;i++)if(i%4!==3)D[a+i]=0;return}
  const dx=D[b+3]+.091*D[b+1]-x,dy=D[b+7]+.091*D[b+5]-y,dz=D[b+11]+.091*D[b+9]-z;
  const w=esc/(Math.hypot(dx,dy,dz)||1);
  segmento(D,o,13,x,y,z,x+dx*w,y+dy*w,z+dz*w,esc);
}
function traz(P,i,x,y,z,u){
 P[i]+=(x-P[i])*u;P[i+1]+=(y-P[i+1])*u;P[i+2]+=(z-P[i+2])*u;
}
function ajusteVigia(P,e,j){
 const car=e.est==='carrega',sol=e.est==='recupera';
 if(j==='t1'){
   const u=sol?curva(e.t/.071)*(1-curva((e.t-.292)/.182)):0;
   P[GR]-=.114*(1-u)+.291*u;
   P[DR]+=.157*u;
   P[CP]-=.189*u;
   P[GR+1]-=.136*u;
   P[DR]-=.024*(1-u);
   P[GR+2]-=.283*u;
   P[LO]=.456-.234*u;
   if(e.est==='tonto')P[GR]-=.139;
 }else if(j==='t3'){
   const u=car?curva(e.t/.143):sol?1-curva((e.t-.011)/.143):0;
   const d=car?curva(e.t/(e.dur*.69)):1;
   P[GL]+=.15;P[DL]+=.323;
   traz(P,GR,0,1.35,.491-.19*d,u);
   traz(P,GL,.00455,1.259115,.663818,u);
   traz(P,DL,-.05,1,.002,u);
   traz(P,EL,1,0,-.1,u);
   P[CP]-=.142*u;
 }else{
   const u=car?curva(e.t/.15):sol?1-curva((e.t-.332)/.165):0;
   const v=sol?curva(e.t/.069)*(1-curva((e.t-.298)/.158)):0;
   P[GR]-=.107+.157*v;
   P[DR]-=.126*(1-u);P[DR+2]+=.48*v;
   P[GR+2]+=.176*v;P[GR+1]+=.121*v;
   P[GL]+=.128;
   traz(P,GL,.569,1.033,-.21,u);
   traz(P,EL,-.18,0,-1,u);traz(P,DL,0,1,.041,u);
 }
}
// Reflexo do Escudo · aro de prata, costelas de vidro e um reflexo
// torto da estrela do Cavaleiro. O segundo golpe abre o lado sem guarda.
function oval(F,m){
 reflexo(F,m,1);
 F.osso(14);
 fita(F,noite,-.17,.34,.037);
 for(const s of [-1,1])F.cor(...ceu).curva([[0,.12*s,.001],[0,.13*s,.169]],.031,6);
 F.em(0,0,.182,H,0,0,[.459,.13,.677]);
 F.giro([[.75,-.47],[.913,-.29],[1,-.09],[1,.16],[.961,.31],[.916,.356],[.855,.146],[.763,.27],[.427,.471],[.161,.55]],20,
    cores(fundo,ceu,prata,gelo,ouro,prata,fundo,cobalto,ceu));
 F.sai();
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5;
   F.em(.436*Math.sin(a),.636*Math.cos(a),.225,0,0,-a);
   placa(F,espuma,0,0,0,los(.018,.026),.018);
   F.sai();
 }
 for(const s of [-1,1]){
   F.em(s*.114,.079,.243,.016,.084*s,s*.127);
   placa(F,prata,0,0,0,[[s*-.142,-.119],[s*.216,.19],[s*.097,-.063],[s*-.032,-.198]],.031,.13);
   F.sai();
 }
 placa(F,prata,0,0,.261,los(.132,.523),.052,.096);
 placa(F,agua,0,.017,.295,los(.089,.317),.021);
 estrela(F,espuma,0,.016,.313,.145);
 F.osso(13);
 cabo(F,-.146,.196,.033,prata);
 F.cor(...prata).fio([[.138,-.091,.091,.075],[.42,-.11,.11,.078],[.924,-.019,.019,.023],[1.013,-.002,.002,.002]]);
 for(const s of [-1,1]){
   F.cor(...ceu).curva([[0,.152,0],[s*.149,.212,.011],[s*.219,.301,.014],[s*.166,.433,.018]],[.054,.045,.026,.003],6);
   estrela(F,luar,0,.312,.037*s,.066);
 }
}
function ajusteOval(P,e){
 const car=e.est==='carrega',fim=e.est==='recupera',bate=e.est==='bate',
       u=car?curva(e.t/.138):bate?1:fim?1-curva((e.t-.056)/.162):0,
       v=bate?curva(e.t/.087):fim?1-curva((e.t-.04)/.184):0,
       primeiro=e.g?.id==='leque',segundo=e.g?.id==='leque2',baixo=e.est==='quebrado'||e.est==='cai';
 P[LW]=0;
 P[QY]=Math.max(P[QY],-.265);
 if(!primeiro&&!segundo||!(car||bate||fim)){
   P[GR]-=.125;P[DR]-=.297;
   P[GR]=Math.min(P[GR],-.443);
   P[DR+1]=Math.max(-.396,P[DR+1]);
   if(baixo){P[GR+1]=.804;P[DR+2]=.791}
 }else if(primeiro){
   // A mão passa por fora da borda do escudo e recolhe pela frente.
   P[GR]-=.201+.313*v;P[GR+2]+=.381*v;P[DR+2]+=.825*v;
   if(fim){
     const sair=curva((e.t-.061)/.058);
     P[GR]=Math.min(P[GR],-.372);
     P[GR+2]=Math.max(P[GR+2],.346);
     P[DR+2]+=.642*sair;
     P[DR]=Math.min(P[DR],.419-.674*sair);
   }
   P[DR+1]=Math.max(P[DR+1],-.396);
 }else{P[GR]-=.207;P[DR]-=.42;P[GR+1]-=.12}
 const amplitude=segundo?.281:.433;
 P[GL]=.378+amplitude*u-(segundo?.452*v:0);
 P[GL+1]=(baixo?.748:1.046)+.109*u-.155*v;
 P[GL+2]=.507-.462*u+(segundo?.805*v:-.232*v);
 traz(P,EL,1,0,-.186-.877*u+.99*(segundo?v:0),1);
 traz(P,DL,0,1,.052-.191*v,1);
}
posto('o1',oval,{cab:1.298,sobe:.165,o:.286,retSem:14,b:.352,a:.334});
const fuligem=['121127',.29],violeta=['423961',.31],escarlate=['bd2940',.3],sombra=['251c46'];
function manto(F,m,cor,acento,estreito){
 const w=estreito?.87:1.11,t=estreito?.854:1.043;
 cinto(F,w,false,cor);
 F.osso(1).em(0,0,0,0,0,0,[w,1,1]);
 F.lofa([[-.064,.149,.121],[.116,.173,.131],[.294,.216,.163],[m.k-.039,.216,.139],[m.k+.064,.097,.079]],9,lisa(fuligem,cor,cor,fuligem));
 F.lofa([[m.k-.129,.173,.153],[m.k-.099,.232,.18],[m.k-.066,.239,.188],[m.k+.025,.199,.131]],9,cores(acento,cor,estreito?cobalto:vinho));
 placa(F,acento,0,m.k-.123,.168,los(.087,.13),.05,.16);
 estrela(F,estreito?espuma:fio,0,m.k-.127,.198,.046);
 F.sai();
 for(const s of [-1,1]){
   pernas(F,m,s,fuligem,cor,t,false);
   bracos(F,m,s,fuligem,cor,t,false);
   F.osso(s<0?3:5).em(s*.018,.017,0,.15,0,-s*.311,t);
   F.lofa([[-.144,.141,.124],[-.113,.155,.138],[-.049,.132,.134],[.027,.148,.163],[.097,.061,.094,s*.12]],7,
    cores(acento,cor,estreito?violeta:vinho,cor));
   F.sai();
   if(!estreito||s<0)luva(F,s,t,violeta);
   else F.osso(6).lofa([[-m.a-.127,.053],[-m.a-.067,.079],[-m.a+.019,.052]],7,cores(violeta,fuligem));
   F.osso(0).em(s*.101,.065,.025,.166,0,s*.103);
   F.lofa([[-.552,.014,.031,s*.138,-.129],[-.398,.088,.119,s*.096,-.115],[-.356,.094,.121,s*.099,-.11],[-.087,.098,.154,s*.07,-.068],[0,.089,.109]],7,cores(cor,acento,cor,fuligem));
   F.sai();
 }
}
function vigiaRubra(F,m){
 manto(F,m,vinho,ouro,false);
 F.osso(2);
 // Disco vermelho com fases escuras e três pequenas marcas da efeméride.
 F.em(0,.229,-.243,H);
 F.giro([[.174,-.039],[.398,-.029],[.437,-.008],[.433,.017],[.406,.033],[.391,.024],[.287,.058],[.167,.061]],24,
   cores(vinho,escarlate,ouro,luaRubra,vinho,escarlate,rubi));
 F.sai();
 F.lofa([[-.043,.091,.128,0,.043],[.029,.173,.161,0,.033],[.198,.196,.199],[.311,.167,.18],[.394,.061,.094]],10,
    lisa(escarlate,fuligem,vinho,escarlate));
 for(const s of [-1,1]){
   F.em(.093*s,.114,.198,0,s*.397,s*.319);
   placa(F,breu,0,0,0,los(.104,.054),.068);
   placa(F,fio,0,0,.037,los(.078,.021));
   F.sai();
   F.em(s*.139,.199,.091,-.228,0,-s*.618);
   F.lofa([[-.119,.082,.121],[0,.065,.127],[.122,.073,.072],[.267,.002,.002,-s*.061]],7,cores(escarlate,ouro,bronze));
   F.sai();
   for(let i=0;i<3;i++){
     const a=s*(.52+i*.42);
     F.em(.357*Math.sin(a),.229+.357*Math.cos(a),-.193,0,0,-a);
     placa(F,ouro,0,0,0,los(.013,i===1?.052:.028),.018);
     F.sai();
   }
   F.osso(15).em(.112*s,.062,-.089,.34,.082,s*.286);
   F.lofa([[-1.049,.028,.028,s*.311,-.217],[-.822,.163,.069,s*.137,-.132],[-.752,.154,.057,s*.117,-.107],[-.324,.119,.071],[-.027,.08,.06]],8,cores(vinho,escarlate,seda,vinho));
   F.sai().osso(2);
 }
 placa(F,ouro,0,.069,.197,[[0,.128],[.043,.011],[0,-.137],[-.045,.011]],.066,.21);
 lente(F,0,.258,.169,.094,0);
 F.osso(13);
 cabo(F,-.202,.141,.033);
 fita(F,ouro,.126,.044,.126,.126,10);
 F.cor(...fuligem).fio([[.144,-.046,.047,.048],[.634,-.059,.036,.047],[1.093,-.12,-.018,.047],[1.326,-.177,-.175,.011]]);
 F.cor(...luaRubra).curva([[.048,.171,0],[.038,.637,0],[-.018,1.091,0],[-.176,1.32,0]],
  [.014,.012,.016,.003],5);
 F.osso(16).cor(...breu).fio([[-.128,-.035,.035,.009],[.829,-.061,.049,.009],[1.319,-.16,-.157,.002]]);
}
function sombraDoCinturao(F,m){
 manto(F,m,sombra,prata,true);
 F.osso(2);
 F.lofa([[-.103,.086,.09,0,.039],[.103,.163,.169,0,.034],[.221,.166,.166],[.314,.163,.183,0,-.009],[.418,.103,.118,0,-.066],[.516,.016,.046,0,-.177]],9,lisa(fuligem,breu,sombra,violeta,sombra));
 for(const s of [-1,1]){
   F.em(s*.076,.126,.186,0,.32*s,.213*s);
   placa(F,espuma,0,0,0,los(.069,.024),.014);F.sai();
   F.cor(...prata).curva([[0,.185,.194],[s*.092,.212,.146],[s*.173,.277,.047],[s*.253,.343,-.103]],
      [.026,.039,.049,.003],6);
   // A tira da capa levanta com as asas do movimento original.
   F.osso(s<0?15:14);
   for(let i=0;i<3;i++){
     const d=.372+i*.174;
     F.em(.11*s,-.081,-.069-i*.054,0,.04*i,-s*.117*i);
     F.curva([[0,0,0],[s*d*.44,.174,0],[s*d*.81,.176-i*.085,0],[s*d,.043-i*.089,.021],[s*d*1.01,-.324-.108*i,.031],[s*d*.861,-.599-i*.074,.044]],
     [.036,.084,.111,.128,.111,.002],6,{ach:.728,...cores(fuligem,violeta,i===0?ceu:violeta,i===1?cobalto:sombra,i===1?prata:violeta)});
     F.sai();
   }
   F.osso(2);
 }
 placa(F,ceu,0,.062,.18,[[0,.077],[.035,.024],[0,-.141],[-.035,.024]],.05,.114);
 F.osso(13);
 cabo(F,-.217,1.565,.034,prata);
 F.em(0,1.409,0,0,-1.147);
 // Cabeça de ave forjada na ponta da lança, com um bico único.
 F.lofa([[-.1,.053,.049],[.064,.089,.072],[.147,.159,.121],[.243,.157,.117],[.307,.082,.069]],8,cores(bronze,violeta,cobalto,prata));
 for(const s of [-1,1]){
   F.em(.039,.188,.116*s,0,s>0?0:Math.PI,.29);
   placa(F,breu,0,0,0,los(.077,.052),.039);
   placa(F,fio,0,0,.022,los(.04,.027));
   F.sai();
 }
 F.cor(...ouro).fio([[.245,-.065,.103,.114],[.423,-.043,.148,.091],[.697,.118,.12,.007]]);
 F.cor(...prata).curva([[.099,.251,0],[.151,.419,0],[.119,.698,0]],[.022,.015,.002],5);
 for(const d of [-1,1])F.cor(...violeta).curva([[-.042,.174,0],[-.155,.103,d*.044],[-.245,-.076,d*.081]],[.063,.057,.002],6);
 F.sai();
 F.osso(16);
 placa(F,agua,0,0,0,los(.088,.414),.008);
 placa(F,espuma,0,.074,.006,los(.032,.238),.006);
}
posto('o2',vigiaRubra,{cab:1.547,sobe:.228,b:.339,a:.319});
posto('o3',sombraDoCinturao,{cab:1.093,sobe:.139,o:.23,b:.337,a:.314});
function ajusteOficial(P,e,j){
 const car=e.est==='carrega',bate=e.est==='bate',fim=e.est==='recupera',
    u=car?curva(e.t/.17):bate?1:fim?1-curva((e.t-e.g.rec*.46)/.198):0,
    v=bate?curva(e.t/.085):fim?1-curva((e.t-e.g.rec*.46)/.16):0,
    ave=j==='o3',baixo=e.est==='quebrado'||e.est==='cai',g=e.g?.id;
 P[LW]=0;P[QY]=Math.max(P[QY],-.292);
 P[GL]+=.179;P[GL+2]-=.297*u;
 if(ave){
   if(g==='bico'&&(car||fim||bate)){
     P[GR]-=.132+.117*v;P[DR]+=.073*v;P[GR+1]-=.082*v;
   }else{
     P[GR]-=.259+.24*u;P[GR+2]+=.297*v;P[DR]-=.255;P[DR+2]+=.845*v;
     P[GR]=Math.min(P[GR],-.448);
   }
 }else{
   P[GR]-=.243+.357*v;P[GR+2]+=.411*v;P[DR]-=.159;P[DR+2]+=.65*v;
   if(g==='saque'&&(bate||fim))P[CP]-=.237*v;
   if(fim)P[DR+2]+=.44*curva((e.t-e.g.rec*.45)/.099);
   P[GR]=Math.min(-.387,P[GR]);
   if(e.est==='anda'||e.est==='tonto'||!u){
     P[GR]=Math.min(-.39,P[GR]);P[DR]=Math.min(-.22,P[DR]);
   }
 }
 if(P[GR+2]<.416){
   P[GR]=Math.min(P[GR],ave?-.594:-.571);
   if(P[DR+2]<.214)P[DR]=Math.min(P[DR],-.311);
 }
 if(baixo){
   traz(P,GR,-.491,.787,.325,1);traz(P,GL,.429,.716,.321,1);
   traz(P,DR,-.333,-.201,.852,1);
 }
 P[DR+1]=Math.max(P[DR+1],-(ave?.292:.376)*Math.hypot(P[DR],P[DR+2]));
}
// Projeções no plano da água. Só a figura atual ganha o osso de reflexo.
// Nenhum projétil ou área é criado. O aviso original segue sob o ataque.
function projecao(D,o,y,e,j){
 const i=o+192,g=o+156,ave=j==='o3',car=e.est==='carrega'&&e.g?.id===(ave?'bico':'saque');
 const u=car?curva(e.t/.201):0;
 const dx=D[g+1],dz=D[g+9],l=Math.hypot(dx,dz)||1,raio=ave?2.106:0;
 D[i]=-dz*u/l;D[i+1]=dx*u;D[i+2]=0;D[i+3]=D[g+3]+raio*dx*u;
 D[i+4]=0;D[i+5]=0;D[i+6]=u;D[i+7]=u?y+.031:D[g+7];
 D[i+8]=dx*u/l;D[i+9]=dz*u;D[i+10]=0;D[i+11]=D[g+11]+raio*dz*u;
}
// A escuridão imóvel · uma imagem presa ao instrumento. O metal segue os
// frisos do Zênite. Há uma fenda real entre os segmentos do aro e do vidro.
const obsidiana=['0b0c20',.39],indigo=['352658',.22],fratura=['84edff',.1,.86],magenta=['d458b0',.05,.42];
function arcoPartido(F,ini,fim,n,perfil,cores){

 const secao=a=>perfil.map(([r,z])=>[Math.sin(a)*r,Math.cos(a)*r,z]);
 const faixas=[];
 for(let i=0;i<=n;i++)faixas.push(secao(ini+(fim-ini)*i/n));
 F.pele(faixas,{cores:(_,i)=>cores[i]});
}
function lentePartida(F){
 F.osso(2).em(0,.197,.016,-.088);
 // O obturador está atrás do vidro. Deixa visível a quebra da lâmina exterior.
 F.em(0,0,-.089,H);
 F.giro([[.143,-.097],[.257,-.041],[.328,.039],[.321,.084],[.244,.129]],16,cores(fundo,obsidiana,indigo,violeta));
 F.sai();
 const cortes=[.194,1.328,2.878,4.094,5.609,Math.PI*2+.194];
 for(let i=0;i<5;i++){
   const a=cortes[i],b=cortes[i+1],m=(a+b)*.5;
   arcoPartido(F,a+.049,b-.048,6,
    [[.046,.077],[.306,.011],[.323,.066],[.244,.113],[.068,.151]],
    [obsidiana,fratura,indigo,obsidiana,sombra]);
   arcoPartido(F,a+.061,b-.052,7,[[.312,-.074],[.362,-.079],[.399,-.024],[.406,.068],[.373,.121],[.341,.107],[.319,.136],[.31,.104]],
    [noite,bronze,azul,ouro,bronze,prata,ouro,fundo]);
   for(let p=0;p<3;p++){
     F.em(0,0,0,0,0,-(m+.183*(p-1)));
     placa(F,p===1?prata:creme,0,.368,.121,los(.018,p===1?.064:.032),.022);
     F.sai();
   }
   F.em(0,0,.047,0,0,-a);
   F.cor(...fratura).curva([[0,.046,.079],[-.017,.125,.087],[.007,.163,.067],[-.016,.243,.043],[0,.312,.013]],
      [.003,.012,.007,.014,.003],4);
   F.sai();
 }
 F.em(0,.02,.149,H);
 F.giro([[.066,-.071],[.113,-.023],[.119,.01],[.098,.039],[.086,.019],[.038,.054]],14,
   cores(violeta,bronze,ouro,magenta,obsidiana));
 F.sai();
 estrela(F,fratura,0,.016,.217,.071);
 F.sai();
 for(const s of [-1,1]){
   // Eixos de bronze nas têmporas.
   F.em(s*.368,.218,-.038,0,s*H);
   vidro(F,azul,0,0,.021,.094);
   F.sai();
 }
}
function caco(F,s){
 // Cada reflexo leva consigo a expressão das cópias na Várzea.
 F.osso(s<0?16:17).em(.504*s,.656,-.456,-.155,s*.459,-s*.513);
 F.lofa([[-.264,.016,.031,0,-.048],[-.15,.102,.068],[-.091,.116,.084],[.08,.137,.091],[.161,.101,.052],[.279,.016,.012,s*.029]],7,
   cores(violeta,ceu,obsidiana,fundo,prata));
 for(const a of [-1,1]){
   F.em(a*.051,.008,.089,0,a*.207,a*.344);
   placa(F,fio,0,0,0,los(.044,.023),.014);
   F.sai();
   F.cor(...prata).curva([[0,.046,.092],[.079*a,.064,.081],[.179*a,.151,-.028]],[.026,.038,.002],5);
 }
 placa(F,fratura,0,-.087,.09,los(.041,.066));
 F.em(0,.12,-.013,0,0,0,.904);
 arcoPartido(F,-1.158,1.158,9,[[.174,-.042],[.189,-.057],[.227,.003],[.196,.071],[.167,.039]],[fundo,ouro,prata,bronze,azul]);
 F.sai();
 F.sai();
}
function escuridao(F,m){
 cinto(F,1.343,false,indigo);
 F.osso(1);
 F.lofa([[-.061,.183,.159],[.098,.219,.16],[.198,.242,.183],[.344,.281,.197],[.434,.261,.168],[.529,.137,.126]],
   10,lisa(fuligem,indigo,obsidiana,violeta,fuligem));
 for(const s of [-1,1]){
   F.em(s*.006,.196,.149,-.184);
   placa(F,ouro,0,0,0,[[0,-.097],[s*.191,.028],[s*.209,.127],[0,.013]],.041,.092);
   F.sai();
 }
 estrela(F,fratura,0,.171,.217,.089);
 for(const s of [-1,1]){
   pernas(F,m,s,fuligem,violeta,1.173,false);
   bracos(F,m,s,indigo,violeta,1.289,false);
   luva(F,s,1.25,fuligem);
   F.osso(s<0?3:5).em(s*.081,.014,0,.103,0,-.381*s);
   F.lofa([[-.178,.148,.158],[-.117,.183,.187],[-.086,.192,.203],[.031,.159,.18],[.123,.099,.104,.083*s],[.211,.019,.014,.182*s]],
      8,cores(violeta,ouro,indigo,azul,prata));
   F.sai();
   F.osso(15);
   for(let i=0;i<2;i++){
     F.em(.105*s,.033,-.056,.302,.17*s,.144*s+i*s*.314);
     F.lofa([[-1.019+i*.137,.022,.027,s*.214,-.351],[-.815+i*.153,.126,.051,s*.142,-.264],[-.727+i*.158,.129,.055,s*.128,-.231],[-.103,.125,.08],[.051,.076,.07]],
        7,cores(violeta,i?magenta:ceu,i?sombra:indigo,fuligem));
     F.sai();
   }
   caco(F,s);
 }
 lentePartida(F);
 F.osso(13);
 cabo(F,-.208,.219,.041);
 for(const s of [-1,1]){
   F.cor(...ouro).curva([[0,.128,0],[s*.172,.178,0],[s*.26,.298,0],[s*.214,.449,0]],
     [.045,.047,.038,.001],6);
 }
 F.cor(...violeta).fio([[.114,-.127,.086,.094],[.317,-.147,.117,.098],[.829,-.072,.171,.068],[1.196,-.008,.193,.034],[1.472,.284,.287,.006]]);
 F.cor(...fratura).curva([[.102,.251,0],[.167,.829,0],[.196,1.185,0],[.285,1.471,0]],[.022,.027,.035,.002],5);
 for(const s of [-1,1]){
   F.em(0,.314,.046*s,0,s<0?Math.PI:0);
   vidro(F,indigo,0,0,0,.114,magenta);
   F.sai();
 }
}
posto('chefe',escuridao,{cab:2.01,sobe:.165,o:.35,a:.362,b:.367});
function gestoDaLente(P,e){
 const car=e.est==='carrega',bate=e.est==='bate',fim=e.est==='recupera',
   baixo=e.est==='quebrado'||e.est==='cai',g=e.g?.id,
   u=car?curva(e.t/.17):bate?1:fim?1-curva((e.t-e.g.rec*.47)/.19):0,
   v=bate?curva(e.t/.08):fim?1-curva((e.t-e.g.rec*.48)/.161):0;
 P[LW]=0;P[QY]=Math.max(P[QY],-.283);
 P[GR]-=.247+.356*v;
 if(g==='bote'&&(fim||bate)){P[CP]-=.235*v;P[GR]-=.269*v;P[DR+2]+=.778*v;P[GR+2]+=.207*v}
 if(e.est==='tonto'){P[GR]-=.221;P[GR+1]-=.23}
 if(g==='c2'&&(car||bate)){P[GR]-=.341*u;P[GR+2]+=.469*u;P[DR+2]+=1.421*u;P[GL+1]-=.281*u}
 if(g==='c3'||g==='dobras'||g==='queda'){
   const ergue=car?curva(e.t/.1):bate?1-curva(e.t/.096):0;
   P[GR]-=.289*ergue;P[DR]-=.402*ergue;
 }
 P[GR+2]+=.402*v;P[DR]-=.243;P[DR+2]+=.858*v;
 P[GR]=Math.min(P[GR],P[GR+2]<.411?-.625:-.413);
 P[DR+1]=Math.max(P[DR+1],-(g==='c3'&&(fim||bate)?.101:.33)*Math.hypot(P[DR],P[DR+2]));
 P[GL]+=.172;P[GL+2]-=.256*u;
 if(fim)P[DR+2]+=.51*curva((e.t-e.g.rec*.42)/.127);
 if((g==='bote'||g==='c3')&&(bate||fim)){
   const passa=bate?curva((e.t-.038)/.041):1-curva(e.t/.094);
   P[GR]+=(g==='bote'?.361:.474)*passa;P[GR+1]-=.203*passa;
   P[DR]+=.311*passa;P[DR+1]-=.353*passa;
 }
 if(g==='c2'&&(car||bate||fim)){
   const passa=bate?curva(e.t/.04)*(1-curva((e.t-.078)/.067)):0;
   P[GR]+=.225*passa;P[GR+1]-=.26*passa;
   P[DR]+=.384*passa;P[DR+1]-=.864*passa;
 }
 if(g==='lua'||g==='petalas'){
   P[GL+1]+=.413*u;P[GL]+=.165*u;
 }
 if(baixo){
   traz(P,GR,-.563,.751,.366,1);traz(P,GL,.542,.725,.333,1);
   traz(P,DR,-.452,-.156,.816,1);
 }
}
// Os reflexos saem de cada lado do aro. Continuam na instância do chefe
// durante a extensão e voltam à cabeça antes de o próximo golpe começar.
function soltar(D,o,e,t){
 const h=o+24,pre=e.est==='carrega',bate=e.est==='bate',fim=e.est==='recupera',
    abre=pre?.193*curva(e.t/e.g.carga):bate?.193+.807*curva(e.t/.123):fim?1-curva(e.t/e.g.rec):0;
 for(const s of [-1,1]){
   const i=o+(s<0?192:204),a=-s*abre*.61,c=Math.cos(a),v=Math.sin(a);
   const dx=s*abre*.508,dy=.024*Math.sin(t*3.1+s)+abre*.718,dz=abre*.196;
   for(let k=0;k<12;k+=4){
     const x=D[h+k],y=D[h+k+1],z=D[h+k+2];
     D[i+k]=x*c+y*v;D[i+k+1]=y*c-x*v;D[i+k+2]=z;
     D[i+k+3]=D[h+k+3]+x*dx+y*dy+z*dz;
   }
 }
}
// A luz da salva é local. Só o evento visual da lente recebe uma cor
// menos intensa. A ficha, o aviso de dano e os demais efeitos permanecem.
const palco=B.TOM.x08.ev,impacto=palco.batida;
palco.batida=function(evento,...args){
 if(evento.e.tipo==='x08_chefe'&&evento.g.id==='petalas'){
   const e=evento.e;
   evento={...evento,e:{...e,of:{...e.of,cor:'492b65'}}};
 }
 return impacto.call(this,evento,...args);
};
})(window.BT);
