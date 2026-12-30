// X17 · O sinal da capitânia. Arte para Tarnubek.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B,{sin,cos,PI}=Math,H=PI*.5,sat=t=>suave(lim(t,0,1));
const tom=B.TOM.x17;
// Pintura sobre o pigmento do molde. Cada triângulo conserva o sombreado original.
function pintar(F,tabela){
 const lista=Object.entries(tabela).map(([de,tinta])=>[B.rgb(de),tinta]),{c,a,p}=F;
 for(let i=0,j=0;i<c.length;i+=9,j+=12){
   if(a[j+3])continue;
   for(const [cor,para] of lista){
     const s=c[i]/cor[0];
     if(s<.65||s>1.14||Math.abs(c[i+1]-s*cor[1])>1e-10||Math.abs(c[i+2]-s*cor[2])>1e-10)continue;
     const tinta=typeof para==='function'?para(a[j],(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3):para;
     if(tinta){
       const [r,g,b]=B.rgb(tinta);
       for(let l=i;l<i+9;l+=3){c[l]=s*r;c[l+1]=s*g;c[l+2]=s*b}
     }
     break;
   }
 }
 return F;
}
// Bando dos becos. Ferrugem no couro, sal nas bainhas, registo azul na bolsa do Guia.
const sal='fff2cd',cobre='dc7334',couro='774032',mar='08727d';
for(const [k,pano,forro,adianta] of [['t0','dc5635','62283b',.069],['t2','bb3033','48213b',.057],['t5','c8441d','472440',0],['o1','067b83','15375b',0]]){
 const id='x17_'+k,guia=k==='o1';
 // Para o pesado, a postura de X05 acompanha o relógio da Cria com uma ferramenta bípede.
 B.variante(id,{base:'x09_'+k,pose:k==='t5'?TIPOS.x05_t5.rig:null,adianta,
   paleta:{pano,forro,acento:guia?'ff9f27':mar,armadura:'263448',couro}});
 const T=TIPOS[id],faz=T.faz;
 T.faz=()=>pintar(faz.call(T),{
  '8cd844':'fdf6d8','25835a':cobre,'e2ff86':'91f5ec','da3043':guia?'ffac24':'68ece3',
  'ab5938':'bd572c','332338':'2d2335',
  [pano]:(j,x,y,z)=>j===15&&y<-.26?(x<0?sal:'eb8438'):j===0?mar:null,
  [forro]:(j,x,y,z)=>j===1&&y>.387?sal:j===15&&y<-.29?'bf6633':null,
  [couro]:(j,x,y,z)=>guia&&j===1&&y>.23&&x<0?'e08638':null,
  'a1cacc':(j,x,y,z)=>j===13||j===14?(y<.3||y>.51&&y<.64?sal:guia?'16374a':'24647a'):null,
  'deffff':(j,x,y)=>j===13||j===14?(y<.49?'a4f8ff':sal):null
 });
}
// A ponta do podão curvo precisa do último palmo do impulso do carregador.
TIPOS.x17_t5.rig=class Bruto extends TIPOS.x05_t5.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const q=this.emGolpe?this.leitura:e;
   const d=q.est==='recupera'?.155*sat((q.t-.03)/.009)*(1-sat((q.t-.12)/.19)):0;
   super.escreve(D,o,x+sin(yaw)*d,y,z+cos(yaw)*d,yaw,k,e,t);
 }
};
// Ao recolher o corte por trás, a destra passa por fora da bolsa e da coxa.
TIPOS.x17_o1.rig=class Guia extends TIPOS.x17_o1.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const i=POSE.GR+2,a=this.P[i];
   if(e.g?.id==='costas'&&e.est==='recupera')this.P[i]+=.246*sat((e.t-.188)/.112)*(1-sat((e.t-.367)/.17));
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   this.P[i]=a;
 }
};

// Os seis postos do píer usam uma única fundição. A chave bate pela haste,
// a pinça esquerda recebe e lança o virote no mesmo eixo usado pela batalha.
const bronze=TIPOS.x16_t0;
const R=new Float64Array(9);
function junta(D,o,id,mae,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=1,sz=1){
 POSE.rot(R,ry,rx,rz);
 for(let j=0;j<12;j+=4){
   const b=o+mae*12+j,i=o+id*12+j,A=D[b],B=D[b+1],C=D[b+2];
   D[i]=sx*(A*R[0]+B*R[3]+C*R[6]);D[i+1]=sy*(A*R[1]+B*R[4]+C*R[7]);
   D[i+2]=sz*(A*R[2]+B*R[5]+C*R[8]);D[i+3]=D[b+3]+x*A+y*B+z*C;
 }
}
function entre(D,o,id,a,b){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
 junta(D,o,id,15,...a,Math.atan2(x,z),Math.atan2(Math.hypot(x,z),y),0,1,Math.hypot(x,y,z),1);
}
function local(D,o,id){
 const b=o+12*id,r=o+180,v=D[r+5],x=D[b+3]-D[r+3],z=D[b+11]-D[r+11];
 return [(x*D[r]+z*D[r+8])/(v*v),(D[b+7]-D[r+7])/v,(x*D[r+2]+z*D[r+10])/(v*v)];
}
const roldana=['x17_t0','x17_t2','x17_t5'];
class Guincho extends bronze.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const n=this.tipo.slice(4),at=e.g?.id,rec=e.est==='recupera',c=e.est==='carrega',bate=e.est==='bate';
   const forte=n==='t5'||at==='pancada'||at==='tonel',lado=n==='t2'||at==='varre';
   let leitura=e;
   if(forte||lado||at==='atropela'){
      if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e);this.leitura.g={}}
      leitura=this.leitura;
      Object.assign(leitura.g,{id:forte?'valvula':lado?'chave':'mangueira',carga:e.g?.carga,rec:e.g?.rec,dura:e.g?.corre});
   }
   if(n==='t3'&&(c||rec)){
     if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e)}
     leitura=this.leitura;leitura.est='anda';
   }
   super.escreve(D,o,x,y,z,yaw,k,leitura,t);
   if(n==='t3'||n==='t4'||at==='atropela'){
     const tiro=n==='t3',defesa=n==='t4';
     const a=tiro?(c?sat(e.t/.583):rec?1-sat((e.t-.047)/.236):0)
       :defesa?(e.est==='anda'||e.est==='guarda'?1:c?1-sat((e.t-.267)/.304):rec?sat((e.t-.18)/.32):0)
       :c?sat(e.t/.42):bate?1:rec?1-sat(e.t/.5):0;
     if(a>0){
       const ombro=local(D,o,8),cotovelo=local(D,o,7),punho=local(D,o,14);
       const mira=tiro?[0,1.35/this.m.esc,.7/this.m.esc-.25]:defesa?[.267,1.15,.478]:[.441,.874,.831];
       for(let i=0;i<3;i++){
          punho[i]+=a*(mira[i]-punho[i]);
          cotovelo[i]+=a*((tiro?[.517,1.146,.604]:[.674,.863,.316])[i]-cotovelo[i]);
       }
       if(tiro){
         punho[2]+=.196*sin(a*PI);
         junta(D,o,2,1,0,.498,.058-.122*a,0,-.081-.15*a);
       }
       entre(D,o,6,ombro,cotovelo);entre(D,o,7,cotovelo,punho);
       junta(D,o,14,15,...punho,.149*(1-a),1.95+(tiro?H-1.95:defesa?-2.114:-.481)*a,.032*(1-a));
     }
   }
 }
}
const moldes={},alturas=[.746,1.064,1.03,1.002,1.164,1.519,1.296];
const verniz=['39949d','245b94','8b4240','0b8784','335967','783430','d37420'];
const juntaClara=['8ff9eb','74ccfa','ffb771','78ffe7','c1dcdf','ff9967','ffcf4c'];
for(const [i,k] of ['t0','t1','t2','t3','t4','t5','o2'].entries()){
 const id='x17_'+k,remoto=i===3,grande=i===6;
 const paleta={'167676':verniz[i],'64d9be':juntaClara[i],'5ffde1':remoto?'b0fff0':grande?'ff9c31':'74eefa',
   '7b3c2b':'582f32','c5763c':grande?'127993':i===5?'bd623e':'42677d','fcba53':grande?'ffd55b':'e28544','3f465a':'263747'};
 const oficina={base:'x16_t0',tema:'steampunk',rig:Guincho,quad:false,cauda:false,
   m:{...bronze.m,esc:alturas[i]},faz(){
     const F=bronze.fazPele(paleta);
     return pintar(F,{[verniz[i]]:(j,x,y,z)=>j===4||j===7?(Math.abs(x)>.084?'ffc65a':'14516b'):null,
       [paleta['fcba53']]:(j,x,y,z)=>j===13&&y>.67||j===14&&y>.07?remoto?'86feec':'ffe3a0':null});
   }};
 if(roldana.includes(id)){
   const T=TIPOS[id],pessoas=Object.fromEntries(Object.keys(oficina).map(k=>[k,T[k]]));
   moldes[id]=[pessoas,oficina];
 }else Object.assign(TIPOS[id],oficina);
}
// A chapa de carga 17 é impressa nos braços, na mesma superfície do molde.
// Uma única tinta compartilhada pelo lote todo, liberada na saída de Tarnubek.
function numerar(el){
 const t=el.tipos.x17_o2;
 if(!t.selo){
   const m=t.selo=el.mat.clone();
   m.onBeforeCompile=s=>{
     el.mat.onBeforeCompile(s);
     s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       if(abs(vAux.x-4.)<.1||abs(vAux.x-7.)<.1){
         vec3 p=vPL-vAux.x*.37;
         if(abs(p.x)>.088&&p.y>.32&&p.y<.69){
            vec2 q=vec2(-p.z*sign(p.x),p.y-.512);
            float sinal=step(abs(q.y),.094)*max(step(abs(q.x+.042),.011),
              step(0.,q.x)*max(step(abs(q.x-.036-q.y*.232),.012),step(.065,q.y)*step(q.x,.071)));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.88,.54),sinal);
         }
       }`);
   };
   t.g.addEventListener('dispose',()=>m.dispose());
 }
 for(const id of ['x17_t0','x17_t1','x17_t2','x17_t3','x17_t4','x17_t5','x17_o2']){
   if(TIPOS[id].base==='x16_t0')el.tipos[id].m.material=t.selo;
 }
}
// O protocolo de x17-automatos já faz a troca de nomes. Entregamos a ele
// os lotes definitivos e a marca doca para dispensar a cabeça provisória.
const entrada=tom.entra;
tom.apresentarDoca=function(cais,el){
 for(const id of roldana){
   const T=TIPOS[id],anterior=T.base==='x16_t0';
   Object.assign(T,moldes[id][+cais]);
   if(!el)continue;
   const ativo=el.tipos[id];
   if((ativo.doca??anterior)!==cais){
     ativo.m.removeFromParent();ativo.g.dispose();
     el.registra(id,T.faz(),T.cap,T.vazado);
   }
   el.tipos[id].doca=cais;
 }
};
tom.entra=function(p,P){
 tom.apresentarDoca(P.andar===2,p.el);
 entrada.call(this,p,P);
 numerar(p.el);
};
// Enxame. O golpe baixo ultrapassa o punho da espada e chega à guarda do herói.
const navalha=moldes.x17_t0[0];
TIPOS.x17_t0.rig=navalha.rig=class Marujo extends navalha.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const q=this.emGolpe?this.leitura:e;
   const d=q.est==='recupera'?.177*sat((q.t-.059)/.01)*(1-sat((q.t-.07)/.143)):0;
   super.escreve(D,o,x+sin(yaw)*d,y,z+cos(yaw)*d,yaw,k,e,t);
 }
};

// A Trama coagulou numa bobina partida. O laço se aperta sobre o núcleo
// e se desfaz em fios arrastados pela corrente quando o condutor acelera.
const petroleo=['0c2641',.35],violeta=['523064',.31],junco=['c37535',.4],
 ouro=['ffb859',.49,.1],faisca=['fff2b9',.05,1.67],pulso=['51ffd9',.05,.9],veio=['178c9e',.2,.17];
const tons=(...lista)=>({cores:j=>lista[j]});
function coletor(){
 const F=new Forma(1733);
 F.osso(2).em(0,0,0,H).lofa([[-.445,.054],[-.39,.253],[-.244,.385],[-.043,.431],[.16,.397],[.296,.344],[.39,.233],[.443,.123],[.457,.031]],12,
   tons(petroleo,violeta,veio,pulso,veio,pulso,faisca,faisca)).sai();
 // As duas bordas de cobre mordem a crosta. As fendas deixam a luz escapar.
 for(const d of [-1,1]){
   F.osso(d<0?0:1);
   F.em(0,0,0,H*.94,.22*d,.36*d);
   F.manto([[-.272,.355],[-.213,.417],[-.172,.446],[-.11,.434],[.068,.45],[.156,.437],[.184,.43]].reverse(),d<0?.14:PI+.14,d<0?PI-.187:2*PI-.187,8,
     {cores:(j,i)=>[junco,ouro,petroleo,i%3?violeta:junco,petroleo,ouro][5-j]});
   F.sai();
   for(let i=0;i<3;i++){
     const a=d*(.31+i*1.11);
     F.em(.37*sin(a),.365*cos(a),-.034,0,0,-a,.8+i*.08);
     F.lofa([[-.094,.143,.16],[.052,.177,.21],[.121,.159,.147],[.235,.094,.111],[.27,.086,.082],[.379,.019,.026]],6,
       tons(petroleo,junco,violeta,ouro,veio));
     F.sai();
   }
 }
 // Dois laços de 3 fios trançados. O par de bocais é solidário aos respectivos aros.
 for(const d of [-1,1]){
   F.osso(d<0?3:4);
   for(let f=0;f<3;f++){
     const pts=[];
     for(let i=0;i<=28;i++){
       const a=(i/28*2+.01)*PI,m=f*2*PI/3+5*a,r=.651+.048*sin(m);
       pts.push([r*cos(a),.851*r*sin(a),.049*cos(m)]);
     }
     F.cor(...[d<0?junco:violeta,veio,d<0?pulso:ouro][f]).curva(pts,.047,5,{t0:0,t1:0});
   }
   F.em(d*.646,0,0,0,0,-d*H);
   F.lofa([[-.153,.098],[-.062,.142],[.031,.145],[.08,.122],[.107,.098],[.143,.103]],7,
      tons(junco,petroleo,ouro,petroleo,pulso));
   F.sai();
 }
 for(let i=0;i<5;i++){
   const d=i-2,x=.153*d;
   F.osso(5+i);
   const curva=[[0,.059,.024],[d*.067,-.114,-.037],[d*.106,-.323,.039],[x*.83,-.454,.113],[x,-.62+.037*Math.abs(d),-.03]];
   F.curva(curva,[.078,.066,.049,.025,.009],6,tons(petroleo,d%2?junco:veio,ouro,pulso));
 }
 return F;
}
class Condutor extends bronze.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,r,v,w,cai,dor,vira}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,bate=u*g*(1-r),giro=e.est==='sopra'?8.5*e.t:0;
   const h=1.21+.084*w-.133*u+.212*bate+.184*dor-.127*cai;
   const lado=(id==='colhe'?1.092:0)*u*(2*g-1);
   const inclina=.23*v-.316*u*(1-g)+.19*bate-.257*dor;
   junta(D,o,2,15,0,h,.182*bate,.132*vira+lado,inclina,.143*w);
   const a=.142*sin(t*3.68)+.26*u+.138*v+.211*dor;
   for(const d of [-1,1]){
     const j=d<0?3:4;
     junta(D,o,d<0?0:1,2,-d*(.046+a*.174),0,0,d*a,-d*.244,a*d);
     const saindo=d<0&&['fisga','chicote'].includes(id);
     junta(D,o,j,2,0,0,0,d*(.413+.173*w)+giro+(saindo?.644*u:0),.147*w,
       d*(.627+.253*sin(3.2*t)+.536*v-.47*u+.788*bate),1+a*.32,1+a*.32,1);
     // Origem no bocal esquerdo do laço. A corrente do palco segue esta junta.
     junta(D,o,d<0?13:14,j,.788*d,0,0);
   }
   for(let i=0;i<5;i++){
     const l=i-2;
     junta(D,o,i+5,2,l*.109,-.337,-.068*Math.abs(l),.13*l+.36*w,
       .14+.84*v+.237*cos(3.89*t+i)+.235*cai,.22*sin(3.72*t+i*1.44)+l*.147);
   }
 }
}
Object.assign(TIPOS.x17_o3,{rig:Condutor,tema:'steampunk',m:{...TIPOS.x17_o3.m,cab:2.386,esc:1.154},faz:coletor});
// O fio estendido ocupa o mesmo caminho da corrente de Velaryn, com pigmento de Trama.
function conduzir(el){
 const lotes=el.tipos;
 if(lotes.fioX17)return lotes.fioX17;
 const {g:geo,m:original,cap,tris}=lotes.elo,g=geo.clone(),m=original.clone();
 const {position:p,color:c,iA:A,iB:S,aux}=g.attributes;
 for(let i=0;i<p.count;i+=3){
   const cor=p.getX(i)>.052?ouro:p.getY(i)>.013?faisca:pulso;
   for(let j=i;j<i+3;j++){c.setXYZ(j,...B.rgb(cor[0]));aux.setZ(j,cor[2])}
 }
 m.geometry=g;m.customDepthMaterial=original.customDepthMaterial;el.cena.add(m);
 const fio=lotes.fioX17={g,m,cap,tris,k:0,A,B:S};
 lotes.x17_o3.g.addEventListener('dispose',()=>{m.removeFromParent();g.dispose();delete lotes.fioX17});
 return fio;
}
const anterior=tom.oficial;
tom.oficial=function(p,b,e,q,dt){
 if(e.tipo!=='x17_o3'||q.o<0||!e.g)return anterior.call(this,p,b,e,q,dt);
 const lotes=p.el.tipos,elo=lotes.elo;
 lotes.elo=conduzir(p.el);
 try{anterior.call(this,p,b,e,q,dt)}finally{lotes.elo=elo}
};

// Leviatã de Recife. Do bicho inteiro, só são visíveis as placas do focinho,
// uma parte da crista e a vaga que desceu sobre o Píer do Ferro Vermelho.
const abismo=['0e1c36'],peixe=['154a63',.16],escama=['177385',.11],turquesa=['2db7af',.15,.07],
  espuma=['d2fff0',0,.31],garganta=['291a34'],areia=['f4d0a0'],vermelho=['bd2a3b',0,.09],
  coral=['ff5543',0,.18],flor=['ffab60',0,.34];
function galho(F,x,y,z,k,rx,ry,rz){
 F.em(x,y,z,rx,ry,rz,k);
 const ramo=(pts,r)=>F.curva(pts,r,5,tons(vermelho,coral,coral,flor));
 ramo([[0,-.14,0],[.03,.274,-.092],[-.083,.552,-.147],[-.054,.737,-.227],[-.094,.859,-.246]],[.152,.134,.088,.081,.057]);
 ramo([[.016,.172,-.04],[.186,.328,-.127],[.304,.363,-.146],[.346,.588,-.129],[.392,.646,-.141]],[.105,.09,.078,.068,.036]);
 ramo([[-.051,.412,-.086],[-.164,.49,-.112],[-.288,.484,-.127],[-.34,.623,-.171],[-.317,.69,-.167]],[.103,.079,.069,.065,.046]);
 F.sai();
}
function lombo(F){
 F.em(0,0,0,H);
 F.lofa([[-3.84,.352,.32,0,1.68],[-2.9,.941,.802,0,1.274],[-2.069,1.173,.931,0,.786],[-1.084,1.162,.988,0,.372],[-.215,.958,.748,0,.115],[.281,.675,.508]],12,
   {e:2.44,cores:(j,i)=>i===5||i===6?abismo:[peixe,escama,peixe,abismo,peixe][j]});
 F.sai();
 for(const [x,y,z,k] of [[0,.583,-1.146,1.186],[0,.205,-1.833,.917],[0,-.169,-2.378,.642]]){
   galho(F,x,y,z,k,-.591,.08,k*.106);
 }
 for(const d of [-1,1]){
   galho(F,d*.728,.353,-1.063,.834,-.386,.04,-d*.69);
   galho(F,d*.862,.024,-1.729,.553,-.239,-.012,-d*.811);
 }
}
function leviata(){
 const F=new Forma(1700);
 F.osso(1);lombo(F);
 F.osso(2).em(0,0,0,H);
 // Mandíbula superior com ventre plano. O jato vai pelo vão entre os dois lábios.
 F.lofa([[-1.157,.753,.525,0,-.012],[-.647,1.018,.698,0,-.023],[-.061,1.09,.644,0,-.115],[.323,.975,.501,0,-.14],[.737,.815,.392,0,-.075],[1.164,.787,.332,0,-.018],[1.478,.631,.271,0,-.024],[1.599,.496,.144]],12,
   {e:2.93,cores:(j,i)=>i<=1||i>=10?abismo:i===2||i===9?escama:i===3||i===8?peixe:i===4||i===7?escama:j>4?turquesa:peixe});
 F.sai();
 // Crista central, olhos na lateral do focinho e arcos supraciliares.
 galho(F,.053,.645,-.218,1.021,-.205,.099,.123);
 for(const d of [-1,1]){
   galho(F,d*.546,.511,-.321,.772,-.341,d*.083,-d*.55);
   F.em(.84*d,.208,.433,.039,d*.971,.136*d);
   F.em(0,0,0,H).lofa([[-.102,.336,.221],[.043,.364,.185],[.097,.274,.147],[.151,.211,.107],[.182,.102,.098]],10,
     tons(peixe,abismo,['ff992b',0,.77],['ffd354',0,1.13])).sai();
   F.em(-.044*d,0,.177).cor('141635').bola(.054,.104,.036,7,4).sai();
   F.em(-.078*d,.055,.202).cor(...faisca).bola(.023,.031,.018,6,3).sai();
   F.curva([[-d*.38,.068,.02],[-d*.285,.139,.156],[d*.054,.205,.108],[d*.386,.137,.009],[d*.534,.013,-.065]],[.044,.101,.142,.144,.07],6,
     tons(turquesa,escama,peixe,abismo));
   F.sai();
   F.cor(...turquesa).curva([[d*.153,.764,-.176],[d*.351,.619,.236],[d*.447,.421,.613],[d*.425,.33,1.041],[d*.421,.219,1.444]],[.086,.117,.078,.073,.033],6);
   for(let n=0;n<3;n++){
     const z=-.016-.352*n;
     F.curva([[d*.688,.56,z],[d*1.06,.317,z-.102],[d*1.132,-.008,z-.156],[d*1.019,-.379,z-.124]],[.1,.131,.114,.04],6,
       tons(peixe,escama,turquesa));
   }
   F.em(d*.304,.301,1.214,-.373,0,.238*d);
   F.lofa([[-.124,.208,.113],[-.013,.172,.084],[.046,.127,.058],[.061,.092,.039]],7,tons(escama,turquesa,abismo));F.sai();
 }
 F.osso(14).em(0,0,0,H);
 F.lofa([[-.725,.448,.29,0,.147],[-.167,1.004,.367,0,.157],[.377,.872,.297,0,.117],[.887,.754,.264,0,.074],[1.328,.703,.191,0,.066],[1.568,.542,.155,0,.073],[1.656,.363,.063,0,.074]],12,
   {e:2.71,cores:(j,i)=>i===3||i===8?turquesa:i===4||i===7?abismo:i===5||i===6?garganta:j<2?escama:areia});
 F.sai();
 for(const d of [-1,1])for(const [x,y,z] of [[.75,.036,.551],[.662,.05,.912],[.608,.018,1.197],[.427,.024,1.476],[.174,.013,1.562]]){
   F.em(d*x,y,z,.19,0,-d*.154);
   F.lofa([[0,.098],[.083,.103],[.178,.069],[.268,.011]],6,tons(junco,areia,[sal]));F.sai();
 }
 // A vaga contínua fecha o corpo junto ao piso. A espuma é parte da superfície.
 F.osso(0);
 const perfis=[[-.011,1.96,2.78,-.92],[.053,2.014,2.74,-.919],[.146,1.832,2.513,-.851],[.312,1.534,2.238,-.796],[.425,1.476,2.12,-.824],[.487,1.285,1.968,-.81],[.611,1.11,1.686,-.806],[.273,.676,1.447,-.662]];
 F.pele(perfis.map(([h,x,z,b],k)=>Array.from({length:26},(_,i)=>{
   const a=PI*2*i/26,r=1+.086*sin(i*2.826-k*.424);
   return [r*x*sin(a),h*(1+.261*sin(3.8*i+.26*k)),b+r*z*cos(a)];
 })),{cores:(j,i)=>[espuma, i%5?turquesa:espuma,i%4!==2?escama:espuma,turquesa,i%3?turquesa:espuma,veio,peixe][j]});
 for(const d of [-1,1]){
   F.osso(d<0?3:4);
   for(let j=0;j<5;j++){
     const x=1.042+.097*sin(j),z=.761-j*.758;
     F.curva([[d*x,.192,z],[d*(x+.211),.529,z-.291],[d*(x+.316),.66+.219*cos(j),z-.527],[d*(x+.431),.611+.272*cos(j),z-.721]],[.314,.238,.132,.042],5,tons(escama,turquesa,espuma));
   }
 }
 return F;
}
// O ponto de simulação conserva seu raio de 80 cm. Junto à grade, a
// parte visível do dorso recolhe e o focinho se volta para a água livre.
let margem;
tom.prepararMargem=P=>{
 const s=P.salas.find(q=>q.tipo==='arena');
 if(!s||P.andar!==2)return margem=null;
 const cargas=[...new Set([...P.cel.values()].flat())].filter(o=>Math.hypot(o.x-s.cx,o.z-s.cz)<s.R+1.5);
 const limites=(x,z,f)=>{
   for(const v of s.f.pl)f(v.nx,v.nz,v.d-v.nx*x-v.nz*z-.38);
   for(const c of cargas){
     if(c.fora)continue;
     const dx=c.x-x,dz=c.z-z,r=Math.hypot(dx,dz);
     if(r>0)f(dx/r,dz/r,r-c.r);
   }
 };
 const livre=(x,z)=>{
   let l=12;limites(x,z,(a,b,d)=>{if(d<l)l=d});return l;
 };
 return margem={id:s.id,limites,livre,pl:s.f.pl,cargas,chao:s.y,alturas:cargas.map(o=>s.props.find(p=>Math.hypot(p.x-o.x,p.z-o.z)<.05)?.luzY||0)};
};
function beira(D,i,e,x,z){
 if(!margem||e.sala!==margem.id)return;
 const {livre,limites}=margem,dist=livre(x,z);
 if(dist>5.74)return;
 let dx=0,dz=0;
 limites(x,z,(a,b,d)=>{
   if(d>2.77)return;
   const r=(.45+.41*sat((d-.48)/1.283))*(2.77-d);dx-=a*r;dz-=b*r;
 });
 // Um poste atrás do ombro não deve empurrar a cabeça para dentro da grade.
 for(let j=0;j<3;j++)limites(x,z,(a,b,d)=>{
   const pen=a*dx+b*dz-d+Math.min(.824,d);
   if(pen>0){dx-=a*pen;dz-=b*pen}
 });
 const r=Math.max(1,Math.hypot(dx,dz)/.754);
 x+=dx/r;z+=dz/r;
 D[i+3]=x;D[i+11]=z;
 // No vão estreito o bicho afunda o flanco que encosta no batente.
 // Nem a escala do crânio nem a posição da entidade de batalha variam.
 const giro=.666*(sin(e.yaw)*dz-cos(e.yaw)*dx)/r;
 return {x,z,esc:1,lombo:.647+.353*sat((dist-1.77)/3.97),giro,baixa:.265*(1-sat((dist-.416)/1.925)), ergue:.769*(1-sat((dist-.92)/1.335))};
}
// Os mesmos planos de proteção do guarda-corpo e círculos das cargas
// valem para o relevo da espuma e a sombra projetada pelo animal.
function submergir(el,margem,g){
 const {m}=el.tipos.x17_chefe;
 const {pl,cargas,chao}=margem,T=window.THREE;
 const duto=pl.map(v=>new T.Vector4(v.nx,v.nz,v.d-.38,0));
 const itens=cargas.map((v,i)=>new T.Vector4(v.x,v.z,v.r,margem.alturas[i]?margem.alturas[i]+.414:2.109));
 const planos={value:duto.concat(itens)},raso={value:false};
 const verso=`uniform bool uRaso;uniform vec4 uCais[${planos.value.length}];varying vec3 vPele;
 float distancia(vec3 V){
    vec2 v=V.xz;float h=V.y-${chao.toFixed(4)};
    if(!uRaso)return 12.;float d=12.;
    for(int i=0;i<${duto.length};i++){vec4 f=uCais[i];d=min(d,max(f.z-dot(f.xy,v),h-1.151));}
    for(int i=${duto.length};i<${planos.value.length};i++){vec4 p=uCais[i];float r=(p.z<.8 && h>.417)?min(p.z,.299):p.z;d=min(d,max(length(p.xy-v)-r,h-p.w));}
    return d;
 }`;
 const aplica=base=>{
   const M=base.clone();M.side=T.DoubleSide;
   M.customProgramCacheKey=()=>base.customProgramCacheKey()+':recife:'+verso;
   M.onBeforeCompile=s=>{
      base.onBeforeCompile(s);s.uniforms.uCais=planos;s.uniforms.uRaso=raso;
      s.vertexShader=verso+'\n'+s.vertexShader.replace('#include <project_vertex>',`
       vPele=transformed;
       float margem=distancia(vPele);
       float submersao=1.-smoothstep(.074,.756,margem);
       if(aux.x<.5 || (aux.x>2.5 && aux.x<4.5)){
          transformed.y-=submersao*1.192;vPele=transformed;
       }
       #include <project_vertex>`);
      s.fragmentShader=verso+'\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
       float borda=distancia(vPele);if(borda<.041)discard;
       #include <clipping_planes_fragment>`)
       .replace('#include <color_fragment>',`#include <color_fragment>
        float molha=1.-smoothstep(.049,.228,borda);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.023,.129,.185),vec3(.039,.205,.244),smoothstep(.63,.97,molha)),molha);`);
   };
   g.addEventListener('dispose',()=>M.dispose());
   return M;
 };
 const mat=m.material,prof=m.customDepthMaterial;
 m.material=aplica(mat);m.customDepthMaterial=aplica(prof);
 g.addEventListener('dispose',()=>{m.material=mat;m.customDepthMaterial=prof});
 return casal=>{raso.value=!!casal;for(let i=0;i<cargas.length;i++)if(cargas[i].fora)itens[i].z=-1000};
}
class Recife extends bronze.rig{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,r,v,w,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,jato=id==='mangueira',varre=id==='chave',queda=id==='valvula',ataca=u*g,prepara=u*(1-g);
   this.casco=beira(D,o+180,e,x,z);
   const retira=e.est==='cai'?sat((e.t-.117)/1.968):0;
   const pulso=g*(1-r)*u,rumo=.064*sin(2.3*t)+u*(varre?(1.57*g-.886)*(1-.42*r):0);
   const h=1.294+.088*w-.097*v+.237*dor-.321*cai+(queda?.48:.188)*prepara-.169*pulso;
   const abre=jato?u:prepara*.461+.382*pulso+.18*dor;
   const passa=1-.274*retira,altura=h-2.855*retira-(this.casco?.baixa||0),volta=e.est==='cai'?1-.998*sat((e.t-1.096)/1.267):1;
   const avance=.23*ataca-.287*prepara-.23*dor;
   junta(D,o,1,15,0,altura+(this.casco?.ergue||0)*.562*(1-retira),0,.093*sin(2*t)+(this.casco?.giro||0),.063*w-.083*prepara-.246*(this.casco?.ergue||0),rumo*.164,passa,passa,passa*(this.casco?.lombo||1));
   const ergue=(this.casco?.ergue||0)*(1-retira);
   junta(D,o,2,15,0,altura+ergue,avance,rumo,-.072-.129*ergue-.153*prepara+.117*pulso-.112*jato*ataca-.117*dor,.045*w-.238*rumo,passa,passa,passa);
   junta(D,o,14,2,0,-.467,.004,0,.03+.29*abre,.013*w);
   junta(D,o,13,2,0,-1.472-.124*abre,1.17);
   junta(D,o,0,15,0,0,0,.027*w,0,0,(1+.046*w)*volta,(.972+.073*w+.171*pulso)*volta,(1.046+.068*v)*volta);
   for(const d of [-1,1])junta(D,o,d<0?3:4,15,.12*w,0,.433*sin(4.3*t+d),0,0,0,volta,(.881+.273*sin(6*t+d)+.466*pulso)*volta,volta);
 }
}
Object.assign(TIPOS.x17_chefe,{rig:Recife,tema:'steampunk',vazado:true,m:{...TIPOS.x17_chefe.m,esc:1.236,cab:3.32,sobe:.511,retSem:null},faz:leviata});

// O rastro nasce no vão do peitoril que olha a capitânia e passa pela
// extremidade do dorso, mesmo quando a criatura muda de direção no píer.
function rastro(cen){
 const P=cen.P,p=P.mare.capitania;
 if(!p||P.andar!==2)return;
 const T=window.THREE;
 const aberturas=P.mare.salas[p.id].pain.filter(v=>!v.saida&&cos(v.rumo-p.t)<-.635&&v.w>4.5);
 if(!aberturas.length)return;
 const v=aberturas.sort((a,b)=>cos(a.rumo-p.t)-cos(b.rumo-p.t))[0],ax=sin(v.t),az=cos(v.t);
 const F=new Forma(1744),n=41,m=14;
 // Parametrização de uma lâmina de água com bordas de espuma.
 const cores=['459aad','85f4f4','357188','176381','4199a7','2a6477','29839e','3093a9','155778','2293a8','378c93','79bfc7','8de4e4','348392'];
 const at=(i,j)=>[i,j,0];
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const espuma=F.S.n();F.cor(espuma<(j<3||j>m-4?.36:.11)?'cffff9':espuma>.62?cores[j]:'357d90');
   F.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
 }
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,opacity:.74,transparent:true,depthWrite:false});
 const onda=new T.Mesh(F.geo(),material);
 onda.name='Refluxo do Recife';onda.frustumCulled=false;onda.visible=false;
 cen.g.add(onda);
 const enxurrada=mareAlta(cen,P.salas[p.id]);
 const espinha=[],indices=[5,11,15,20,25,29];
 for(let i=0;i<6;i++){
   const G=new Forma(1726+i);
   G.lofa([[-1.087,.751,1.374],[-.261,1.075,2.03],[.162,.837,1.714],[.47,.364,1.038],[.528,.183,.457]],9,tons(abismo,peixe,escama,petroleo));
   galho(G,0,.368,-.04,1.013,-.766,i%2?.11:-.24,i%2?.193:-.236);
   for(const d of [-1,1])G.curva([[0,.304,.991],[d*.271,.419,.56],[d*.581,.331,-.22],[d*.789,.167,-.665]],[.088,.142,.114,.037],5,tons(escama,peixe,turquesa));
   const g=B.KITLOCAL.ancora(cen,G);
   g.name='Crista na vaga';g.rotation.order='YXZ';g.castShadow=g.visible=false;espinha.push(g);
 }
 const a=onda.geometry.attributes.position,malha=new Float32Array((n+1)*(m+1)*3);
 const curva=(b,c,d,t)=>b*(1-t)**2+2*c*t*(1-t)+d*t*t;
 const atualiza=(e,t,casco)=>{
   enxurrada(e,t);
   const dx=(casco||e).x-1.182*sin(e.yaw),dz=(casco||e).z-1.182*cos(e.yaw),D=Math.hypot(dx-v.x,dz-v.z);
   const L=Math.min(5.6,D*.38),cx=v.x-ax*L,cz=v.z-az*L;
   const retirada=e.est==='cai'?sat((e.t-.707)/1.764):0;
   material.opacity=.833*(1-retirada);
   for(let i=0;i<=n;i++){
     const u=Math.min(1,i/31),s=Math.max(0,(i-31)/10);
     const x=curva(dx,cx,v.x,u)+ax*s*7.19,z=curva(dz,cz,v.z,u)+az*s*7.19;
     const tx=(cx-dx)*(1-u)+(v.x-cx)*u,tz=(cz-dz)*(1-u)+(v.z-cz)*u;
     const ang=Math.atan2(tx,tz),sn=sin(ang),cs=cos(ang),vagas=sin(t*5.4+u*14.32+s*5.49);
     const piso=s?v.y:P.altura(x,z),queda=Math.max(0,v.y-cen.nivel),h=piso+.081+.326*sat((u-.84)/.16)-(queda+.61)*sat(s);
     const largura=(2.41+.37*cos(7.166*u+t)+.407*vagas+.185*sin(19.044*u-t*4))*(1+.299*s);
     const curvaLateral=Math.min(2.381,D*.16)*sin(PI*u);
     const desvio=curvaLateral*sin(6.458*u+1.767*t)+.253*sin(u*17+t*2.416);
     const levanta=(.446+.135*sin(37.43*u+5.288*t)+.216*cos(19.33*u+3.27*t))*(1-retirada);
     if(indices.includes(i)){
       const j=indices.indexOf(i),M=espinha[j];
       const r=Math.min(1,D/17),aparece=(j<2?.89+.108*sin(4.53*t+j*2.3):sat((sin(u*17.33+3.442*t)+.974)*.718))*(1-retirada);
       const dir=ang+Math.atan2(curvaLateral*6.458*cos(6.458*u+1.767*t),D);
       M.position.set(x+cs*desvio,h+(j<2?.676:.281)*aparece,z-sn*desvio);
       const livre=sat((margem.livre(M.position.x,M.position.z)-.231)/3.429);
       M.visible=r>.092&&aparece>.033&&livre>.067;
       M.scale.setScalar((j<2?1.384-.094*j:1.04+.187*sin(j*1.976))*r*aparece*livre);
       M.rotation.set(-.174*vagas,dir+PI,.167*sin(t*3+i));
     }
     for(let j=0;j<=m;j++){
       const k=(i*(m+1)+j)*3,q=(j/m-.5)*2;
       const l=q*largura*(1+.129*sin(i*2.418+j*.7+t*3.054))+.133*sin(u*11.4+j*.41+4.8*t)+desvio;
       const alto=(1-q*q)*(levanta+.093*sin(i*3.714+j*6.018-t*7.23)+.072*sin(j*1.46+i+t*5.12))-.164*q**8;
       if((j===2||j===m-2)&&D>3.48&&i%3===0&&(i+Math.floor(t*53))%7===0){
         const signo=j===2?-1:1;
         cen.borrifo?.(x+l*cs,h+alto,z-l*sn,signo*cs,-signo*sn);
       }
       let X=x+l*cs,Z=z-l*sn,Y=h+alto;
       // O único trecho que cruza o peitoril é a entrada pelo vão do mar.
       if(i<30){
         const peso=1-sat((u-.754)/.202);
         for(const f of margem.pl){
           const livre=f.d-X*f.nx-Z*f.nz;
           if(livre>=1.083)continue;
           Y-=.729*sat((1.083-livre)/.827)*peso;
           const afasta=Math.max(0,.418-livre)*peso;
           X-=f.nx*afasta;Z-=f.nz*afasta;
         }
       }
       malha[k]=X;malha[k+1]=Y;malha[k+2]=Z;
     }
   }
   for(let i=0;i<a.count;i++){
     const k=(F.p[3*i]*(m+1)+F.p[3*i+1])*3;
     a.setXYZ(i,malha[k],malha[k+1],malha[k+2]);
   }
   a.needsUpdate=true;onda.visible=true;
 };
 cen.movimentos.push(()=>{onda.visible=false;for(const M of espinha)M.visible=false});
 return atualiza;
}
function passagem(cen){
 const p=cen.P.mare.capitania,U=cen.mar.material.uniforms;
 if(!p||!U.uCanal)return;
 // Inversa da rotação do canal, com os mesmos dois senos da espinha de 48 metros.
 const {x,z,t}=p,c=cos(t),s=sin(t);
 for(const [d,r] of [[-8,.63],[-4,1],[-.14,1.51],[3,1.22],[7,.84]]){
   const F=new Forma(1704);
   F.lofa([[-1,1.337,2.75],[-.094,1.126,2.54],[.389,.681,1.512],[.584,.29,.868]],9,tons(abismo,peixe,escama));
   galho(F,0,.399,0,1.38,-.633,.14,.067);
   const M=B.KITLOCAL.ancora(cen,F);M.name='Dorso de Recife';M.castShadow=false;
   M.rotation.y=t+2.162;M.scale.setScalar(r);
   cen.movimentos.push(h=>{
     const a=U.uPasso.value+d,b=4.139+1.36*sin(d*.217+h*1.68)+.572*sin(d*.337+h*.81);
     const u=.83*a+.5578*b,v=-.5578*a+.83*b;
     const X=x+u*c+v*s,Z=z-u*s+v*c;
     const afasta=Math.max(Math.abs(u)-18.25,Math.abs(v)-6.68);
     const mostra=sat(afasta/4.184)*sat((54-Math.abs(a))/9)*(1-U.uFuga.value);
     M.position.set(X,cen.nivel-.022+.113*sin(h*2.411+d)-3.1*(1-mostra),Z);
     M.visible=mostra>.018&&!cen.P.dentro(X,Z,1.52);
   });
 }
}
const entrar=tom.entra,oficiar=tom.oficial;
tom.entra=function(p,P){
 entrar.call(this,p,P);
 if(!p.cen?.P?.mare?.capitania)return;
 const atual=tom.prepararMargem(P);
 if(atual){
   const g=p.cen.mar.geometry;
   p.cen.baixarFlanco=submergir(p.el,atual,g);
   g.addEventListener('dispose',()=>{if(margem===atual)margem=null});
 }
 p.cen.borrifo=(x,y,z,dx,dz)=>p.ef.p(4,x,y,z,dx*.82,2.754,dz*.82,.324,.081,'ace6fd',14,.56,null,1.112);
 passagem(p.cen);p.cen.refluxo=rastro(p.cen);
};
tom.oficial=function(p,b,e,q,dt){
 if(e.tipo!=='x17_chefe'||q.o<0)return oficiar.call(this,p,b,e,q,dt);
 p.cen.refluxo?.(e,p.t,q.b.casco);
 p.cen.baixarFlanco?.(q.b.casco);
 if(e.aviso&&p.cen.refluxo)acompanharRampa(p.ef,e.aviso);
 if(e.est==='sopra'&&e.g?.id==='mangueira'){
   const A=q.b.ponto(p.el.dados,13,0,.95,0);
   const d=(A[0]-e.x)*sin(e.yaw)+(A[2]-e.z)*cos(e.yaw);
   B.KITE.jorro(p,A,e.yaw,e.g.raio-d,.23,e.y,['eafffb','98e9ed','58bacd','309ba5'],13,.85);
   p.cam.treme(.12);
 }else oficiar.call(this,p,b,e,q,dt);
};

// Maré rasa restrita à luta. A superfície segue o piso e a rampa da arena.
// O gradiente sobe a partir da borda e o aviso de risco é desenhado por cima.
const ajustados=new WeakMap();
function acompanharRampa(ef,v){
 // O palco monta o personagem antes de amostrar o aviso deste quadro.
 // Compensar apenas os vértices da borda superior da rampa deste golpe.
 const anterior=ef.avisos;
 ef.avisos=function(L,P,dt){
   delete this.avisos;
   anterior.call(this,L,P,dt);
   if(!v.id_||v.fora)return;
   const a=this.av.find(q=>q.dono===v.id_);
   if(!a||ajustados.get(a)===a.pos.version)return;
   const lista=a.pos.array,n=a.n+1;
   for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
     const k=(i+j*n)*3+1,alto=lista[k],piso=P.altura(lista[k-1],lista[k+1]);
     if(alto>piso+.06)continue;
     const fundo=Math.min(lista[k+3],lista[k-3],lista[k-3*n],lista[k+3*n]);
     lista[k]=alto+Math.min(.123,Math.max(0,alto-fundo)*.55);
   }
   a.pos.needsUpdate=true;ajustados.set(a,a.pos.version);
 };
}
function mareAlta(cen,s){
 const T=window.THREE,F=new Forma(1748),P=cen.P,pts=s.f.pts;
 function ponto([x,z],r){
   x=s.cx+(x-s.cx)*r;z=s.cz+(z-s.cz)*r;
   return [x,P.altura(x,z)+.117,z];
 }
 for(let n=0;n<pts.length;n++){
   const a=pts[n],b=pts[(n+1)%pts.length],L=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.6);
   const par=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   const anel=[0,.55,.641,.681,.707,.729,.756,.771,.79,.802,.827,.858,.885,.923,.959,.994];
   for(let i=0;i<L;i++){
     const A=par(i/L),B=par((i+1)/L);
     for(let j=1;j<anel.length;j++){
       const u=anel[j-1],v=anel[j];
       F.quad(ponto(A,u),ponto(A,v),ponto(B,v),ponto(B,u));
     }
   }
 }
 const pl=s.f.pl;
 const uniformes={tempo:{value:0},centro:{value:new T.Vector2()},pegadas:{value:new T.Vector4()},forca:{value:0},margem:{value:pl.map(l=>new T.Vector3(l.nx,l.nz,l.d))}};
 const mat=new T.ShaderMaterial({uniforms:uniformes,side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;
 void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 margem[${pl.length}];uniform float tempo,forca;uniform vec4 pegadas;uniform vec2 centro;varying vec2 v;
 float hash21(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float ru(vec2 p){
   vec2 q=floor(p),k=fract(p);
   k=k*k*(3.-2.*k);
   return mix(mix(hash21(q),hash21(q+vec2(1.,0.)),k.x),
              mix(hash21(q+vec2(0.,1.)),hash21(q+vec2(1.,1.)),k.x),k.y);
 }
 void main(){
   float t=tempo,b=99.;
   for(int i=0;i<${pl.length};i++)b=min(b,margem[i].z-dot(margem[i].xy,v));
   vec2 u=mat2(.79,-.61,.61,.79)*v;
   float r=length(v-centro);
   float n=ru(u*.47+vec2(.176*t,-.295*t))-.5;
   float z=2.*n+1.35*(ru(u*vec2(.651,2.703)+1.72*n+vec2(t*.53,t*1.07))-.5);
   float brilho=ru(u*vec2(1.238,5.93)+vec2(-.49*t,t*2.34)+.717*z);
   float ilha=1.-smoothstep(3.8,11.2,r+.66*z);
   float espelho=1.-smoothstep(.28,7.35,b+.76*z);
   float frente=1.-smoothstep(.027,.22,abs(r-4.61-.39*sin(t*5.4)-.36*z));
   float marca=1.-smoothstep(.018,.194,abs(b-.64-z*.231));
   float sal=clamp((smoothstep(.66,1.16,z)*.51+marca*.74+frente*.26)*smoothstep(.14,.88,brilho)+smoothstep(.77,.899,brilho)*.13,0.,1.);
   sal*=.152+.848*max(ilha,espelho);
   vec2 dir=pegadas.zw;
   float peso=clamp(length(dir)*.165,0.,1.);
   vec2 trilha=v-pegadas.xy+.062*dir;
   float passo=length(trilha)+.131*z;
   sal+=peso*.38*(1.-smoothstep(.073,.25,abs(passo-.417-.086*sin(t*14.4))))*brilho;
   float k=clamp(.244+.53*max(ilha,espelho)+.073*z+.29*sal,0.,.832);
   vec3 c=mix(vec3(.022,.064,.104),vec3(.046,.244,.308),clamp(.47+.22*z,0.,1.));
   gl_FragColor=vec4(mix(c,vec3(.527,.864,.925),sal),k*forca);
 }`});
 const M=new T.Mesh(F.geo(),mat);
 M.name='Maré rasa';M.visible=false;M.renderOrder=-1;M.frustumCulled=false;cen.g.add(M);
 cen.movimentos.push(()=>M.visible=false);
 return (e,t)=>{
   const her=cen.heroi;
   if(her)uniformes.pegadas.value.set(her.x,her.z,her.vx||0,her.vz||0);
   uniformes.tempo.value=t;uniformes.centro.value.set(e.x,e.z);
   uniformes.forca.value=e.est==='entra'?sat(e.t/.82):e.est==='cai'?1-sat((e.t-.816)/1.657):1;
   M.visible=true;
 };
}
})(window.BT);
