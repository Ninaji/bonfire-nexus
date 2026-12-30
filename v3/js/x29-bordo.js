// X29 · Bordo ferido. PROPOSTA de elenco para a Floresta dos Bordos.
(function(B){
'use strict';
const {TIPOS,Forma,POSE,lim,suave}=B;
const Anima=TIPOS.x16_t0.rig;
const {sin,cos,PI}=Math,H=PI/2,su=x=>suave(lim(x,0,1));
const los=(w,h)=>[[0,h],[w,0],[0,-h],[-w,0]];
const placa=(F,c,x,y,z,pts,d=.014,b=.1)=>F.em(x,y,z).cor(...c).chapa(pts,d,b).sai();
const perfil=(...c)=>({e:2.74,cores:i=>c[i]});
function pintar(F,cores){
  const pares=Object.entries(cores).map(([a,b])=>[B.rgb(a),B.rgb(b)]),v=F.c;
  for(let i=0;i<v.length;i+=9)for(const [a,b] of pares){
    const j=a[0]?0:a[1]?1:2,k=v[i+j]/a[j];
    if(k<.65||k>1.14||Math.abs(k*a[0]-v[i])>1e-10||Math.abs(k*a[1]-v[i+1])>1e-10||Math.abs(k*a[2]-v[i+2])>1e-10)continue;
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
// Segmento de manga. As pontas locais (0,0,0) e (0,1,0) são as juntas.
function entre(D,o,id,mae,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,z);
  junta(D,o,id,mae,...a,Math.atan2(x,z),Math.atan2(h,y),0,1,Math.hypot(y,h),1);
}

function ponto(D,o,id,x,y,z){
  const l=o+12*id,i=o+180,k=D[i+5]||1;
  const A=D[l+3]+D[l]*x+D[l+1]*y+D[l+2]*z-D[i+3];
  const Y=D[l+7]+D[l+4]*x+D[l+5]*y+D[l+6]*z-D[i+7];
  const C=D[l+11]+D[l+8]*x+D[l+9]*y+D[l+10]*z-D[i+11];
  return [(A*D[i]+C*D[i+8])/(k*k),Y/k,(A*D[i+2]+C*D[i+10])/(k*k)];
}
// Cada perna tem dois trechos e uma sola inteira. O passo do boneco original
// governa a passada. A sola de apoio sempre permanece na cota da raiz.
function passo(D,o,h,a,v,pre,planta,base,levanta=0){
  for (const s of [-1,1]){
    const j=s<0?9:11,subida=.183*Math.max(0,s*cos(a))*v+(s>0?levanta:0);
    const z=.258*sin(a)*v*s+(.055+.099*pre)*-s+.106*planta;
    const pe=[s*base,.112+subida,z];
    const joelho=[s*(base+.031),h*.49+.054+subida*.56,z*.5+.135+.171*pre];
    junta(D,o,s<0?16:17,15,s*base,subida,z,s*.137);
    entre(D,o,j,15,[s*.72*base,h,0],joelho);entre(D,o,j+1,15,joelho,pe);
  }
}
function punho(D,o,s,A,C,M,ang,inclina,torce){
 const j=s<0?3:6;
 entre(D,o,j,15,A,C);entre(D,o,j+1,15,C,M);
 junta(D,o,s<0?13:14,15,...M,ang,inclina,torce);
}
function distancia(e,esc,folga=.22){
 const d=e.q?.dist||1.5,a=e.alvo,ajuste=a?lim(Math.hypot(e.x-a.x,e.z-a.z)-d,.74-d,.141):0;
 return (d+ajuste-folga)/esc;
}
// Ao aparar, o jogo pula diretamente da carga para tonto ou quebrado.
// Só a postura visual termina o último instante do corte e recolhe o braço.
const comAparo=Base=>class extends Base{
 atualiza(dt,e,t){
   super.atualiza(dt,e,t);
   const atingido=e.est==='tonto'||e.est==='quebrado';
   if(!atingido)this.rebate=false;
   else if(this.fimDaCarga)this.rebate=true;
   this.fimDaCarga=e.est==='sopra'||(e.est==='carrega'&&!e.g?.roxo&&e.t>=(e.g?.carga||e.dur||e.q?.carga||1)-Math.max(.053,dt*1.25));
 }
 raiz(D,o,x,y,z,yaw,k,e,t){
   const a=super.raiz(D,o,x,y,z,yaw,k,e,t);
   if(this.rebate&&e.t<.294){
     a.q=e.t;a.u=1-su(e.t/.294);a.g=1;a.r=su(e.t/.209);
     a.cai*=1-a.u;a.dor*=1-a.u;
   }
   return a;
 }
};
const Aparo=comAparo(Anima);

function papel(k,rig,esc,cab,sobe,faz,base){
 const id='x29_'+k,T=TIPOS[id];
 Object.assign(T,{rig,tema:'japao',m:{...T.m,esc,cab,sobe,retSem:null},faz});
 if(base)T.base=base;
}

// A matilha da encosta. Pelagem cinza, focinho claro e olhos de âmbar.
// Mesmo corpo, cauda e quatro apoios do lobo de Skjoldrun. A postura vem
// de gob no bando e de muda no oficial, com os cinco sinais da trilha.
const origem=TIPOS.x20_o1;
class Ladeira extends comAparo(origem.rig){
 escreve(D,o,x,y,z,yaw,k,e,t){
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   // A pata se abre para fora da juba quando o peito baixa antes do bote.
   const u=this.pata,avan=this.avanco;
   if(!u&&!avan)return;
   const pe=ponto(D,o,13,0,0,0),cotovelo=ponto(D,o,4,0,0,0);
   pe[0]-=.098*u;pe[1]+=.118*this.toque-.116*u;pe[2]+=.212*u+avan;
   junta(D,o,13,15,...pe,-.112);
   entre(D,o,4,15,cotovelo,[pe[0],pe[1]+.098,pe[2]]);
 }
 raiz(D,o,x,y,z,yaw,k,e,t){
   const A=super.raiz(D,o,x,y,z,yaw,k,e,t);
   this.pata=A.u*(1-A.g);
   if(!e.of){
     if(e.est==='carrega')A.g*=.38;
     // O corpo adianta o ombro e a garra alcança a perna do alvo.
     // O passo de separação da tropa varia um pouco com o relógio.
     const d=distancia(e,this.m.esc,1.5),golpe=A.u*A.g*(1-A.r);
     this.toque=golpe;this.avanco=(.279+Math.max(0,d)*.57)*golpe;
     // Com pouco espaço o lobo recua na preparação e encurta o salto.
     const passa=(.097+Math.max(0,d)*.43)*golpe+Math.min(d,0)*A.u;
     if(passa){D[o+183]+=passa*D[o+182];D[o+191]+=passa*D[o+190]}
     return A;
   }
   this.toque=this.avanco=0;
   const id=e.g?.id,sinal=id==='dois'?1:-1;
   if(id==='um'||id==='dois'||id==='cruz'){
     A.vira+=sinal*A.u*(1.74-3.31*A.g)*(1-A.r);
     A.gira+=sinal*A.u*1.6*(1-A.r);
   }else if(id==='saque'||id==='tres')A.inclina+=1.4*A.u*(1-A.g);
   return A;
 }
}
const encosta={'577da2':'87898e','344774':'46414a','acd3e8':'b7b2ae','fbfdff':'fff8d5','e8fcff':'e7d6b4','15172e':'231721','8dffff':'ffb02d','22425e':'ac5649','c7f8ff':'fff2d0'};
const matriarca={...encosta,'577da2':'6a6165','344774':'28202d','acd3e8':'ac9a93','e8fcff':'ffdfae','8dffff':'ff6521'};
papel('t0',Ladeira,.758,1.368,.057,()=>origem.fazPele(encosta),'x20_o1');
papel('o1',Ladeira,1.093,1.368,.057,()=>origem.fazPele(matriarca),'x20_o1');

// As vinhas avisam virando as folhas, e o avesso claro aparece antes do laço.
// Três hastes torcidas, espinhos e gavinhas. A seiva do nó marca a frente.
const cepa=['332039'],talho=['891c30',0,.081],fioVivo=['ed2440',0,.095],marfim=['ffde96'],rubra=['ff3141',0,.148],avesso=['ff9c3a',0,.07],verdeV=['337454',0,.162],verdeL=['9dbb3f',0,.141],seiva=['ffbd27',0,1.32];
function folha(F,cor,verso,l=1){
 const A=[0,0,0],B=[-.19,.28,0],C=[-.33,.64,-.04],D=[-.11,.575,0],E=[0,1,.02],G=[.11,.575,0],I=[.33,.64,-.04],J=[.19,.28,0],M=[0,.41,.136],N=[0,.41,-.071],orla=[A,J,I,G,E,D,C,B];
 F.em(0,0,0,0,0,0,l);
 for(let i=0;i<8;i++){
   const u=orla[i],v=orla[(i+1)%8];
   F.cor(...cor).tri(M,u,v);
   F.cor(...verso).tri(N,v,u);
 }
 F.sai();
}
function aguilhao(F,A,M,B,r=.055){
 F.curva([A,M,B],[r,r*.76,.002],5,perfil(talho,marfim));
}
function tranca(F,r,v,voltas,s=1){
 for(let i=0;i<3;i++){
   const pts=[],R=[];
   for(let n=0;n<=v;n++){
     const u=n/v,a=i*2*PI/3+u*voltas*PI*s;
     pts.push([r*.63*cos(a),u,r*.63*sin(a)]);
     R.push(r*(.69-.13*u));
   }
   F.cor(...[cepa,talho,fioVivo][i]).curva(pts,R,5);
 }
}
function broto(){
 const F=new Forma(2913);
 F.osso(0).lofa([[0,.209,.183],[.125,.271,.215],[.318,.148,.136]],8,perfil(cepa,talho));
 for(let n=0;n<6;n++){
   const s=n%2?1:-1;
   F.osso(9+n%2*2).em(0,0,0,0,n*PI/3);
   F.curva([[0,.213,.055],[.042*s,.156,.275],[.109*s,.063,.414],[.066*s,.051,.52],[-.061*s,.042,.606]],[.097,.084,.062,.041,.006],6,perfil(talho,cepa,talho,verdeV));
   F.em(.037*s,.153,.245,.81,.198*s,-.313*s);
   folha(F,n%2?verdeV:talho,n%2?verdeL:rubra,.326);F.sai().sai();
 }
 F.osso(1);
 tranca(F,.185,11,2.2);
 for(const s of [-1,1]){
   F.em(s*.124,.393+.055*s,.079,.312,s*.16,s*-1.39);
   folha(F,verdeV,verdeL,.419);F.sai();
   aguilhao(F,[.108*s,.301,-.051],[.212*s,.292,-.057],[.281*s,.217,-.091]);
 }
 F.osso(2).lofa([[-.322,.128,.172],[-.228,.25,.217],[.019,.302,.246],[.18,.189,.167],[.296,.047,.042]],8,perfil(talho,cepa,talho,fioVivo));
 // O cálice parte de uma vagem fechada. Uma única gota de seiva no centro.
 F.em(0,-.044,.21,.161);
 placa(F,cepa,0,0,0,los(.213,.236),.094);
 placa(F,avesso,0,0,.046,los(.116,.173),.086);
 placa(F,seiva,0,0,.084,los(.061,.133),.063);
 F.sai();
 for(const s of [-1,1]){
   F.osso(2).em(s*.043,-.208,.131,.159,s*.51,-s*.219);
   F.curva([[0,0,0],[s*.146,.121,.073],[s*.206,.291,.006],[s*.157,.488,-.095],[s*.021,.641,-.123]],[.073,.097,.077,.052,.006],6,perfil(talho,rubra,fioVivo,avesso));F.sai();
   F.osso(s<0?16:17);
   F.em(0,0,0,-.275,.088*s,-.571*s);folha(F,rubra,avesso,.608);F.sai();
   F.em(.018*s,-.037,-.019,-.42,-.211*s,-1.086*s);folha(F,talho,rubra,.525);F.sai();
   F.osso(s<0?3:6);tranca(F,.096,6,.97,s);
   F.osso(s<0?4:7);tranca(F,.076,6,1.15,-s);
   F.osso(s<0?5:8);
   F.em(0,0,0,.122,.212*s,-.823*s);folha(F,rubra,avesso,.511);F.sai();
   F.em(0,0,-.015,-.46,-.316*s,-1.74*s);folha(F,verdeV,verdeL,.369);F.sai();
   aguilhao(F,[0,0,0],[.085*s,.053,.027],[.165*s,.192,.063]);
   F.osso(s<0?13:14);
   F.curva([[0,0,-.04],[.098*s,.092,.105],[.121*s,.217,.171],[.067*s,.306,.182],[-.065*s,.335,.124],[-.14*s,.263,.075],[-.115*s,.194,.084]],[.077,.071,.052,.045,.035,.022,.002],6,perfil(talho,cepa,fioVivo,talho,rubra,avesso));
   aguilhao(F,[0,0,0],[-.036*s,-.026,.156],[-.142*s,.018,.353],.079);
   aguilhao(F,[.082*s,.098,.101],[.181*s,.076,.104],[.248*s,.019,.104]);
   F.em(-s*.024,.048,-.004,-.694,.202*s,.711*s);folha(F,verdeV,verdeL,.311);F.sai();
 }
 return F;
}
class Vinha extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
  const {u,g,r,v,a,w,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
  const pre=u*(1-g),golpe=u*g*(1-r)*(e.est==='carrega'?.88:1),of=!!e.of,muro=e.q?.modelo==='muro',id=e.g?.id;
  const h=1.36-.272*pre-.675*cai+.033*w+.041*v*cos(2*a)-.085*dor;
  const xN=.076*sin(1.83*t+this.sem*5)+.064*pre+.064*v*sin(a);
  // Se encostar no Campeão, recolhe o botão da planta e abre a guarda.
  const perto=of?0:su((2.353-distancia(e,this.m.esc,0))*.819);
  const zN=.076-.384*perto*golpe-.153*pre-.268*dor+.245*golpe+.181*cai;
  junta(D,o,0,15,0,0,0,.118*w);
  for(const s of [-1,1])junta(D,o,s<0?9:11,15,0,.005+v*.122*Math.max(0,s*cos(a)),s*v*.171*sin(a),-.178*s*w);
  entre(D,o,1,15,[0,.183,0],[xN,h,zN]);
  junta(D,o,2,15,xN,h,zN,.142*vira,.094+.115*inclina+.193*golpe+.32*cai-.293*dor,.108*gira+.121*w);
  for(const s of [-1,1]){
    junta(D,o,s<0?16:17,2,s*.149,.066,.036,0,.104*w-2.57*pre,.12*w*s);
    const lado=s<0,defesa=muro&&s>0,ataca=lado?golpe:of?.618*golpe:.152*golpe;
    const giro=id==='cirandar'&&e.est==='sopra'?8.5*e.t:0;
    const A=[xN*.49,h*.49,zN*.49],M=[s*(.565+.052*cos(t*2.06+s)+.166*pre),h*.535+.071*pre+.057*s*w,.218-.255*pre-.131*v];
    const d=of?1.42:distancia(e,this.m.esc,.587);
    const P=[s*(.636+.084*w+.104*pre),h*.81+.125*sin(2.52*t+s)-.32*cai,.485-.112*pre];
    if(!lado&&!of&&!defesa)P[0]+=.154*su((2.77-d)*.673)*golpe;
    if(defesa){P[0]=.383+.381*perto;P[1]=h*.696;P[2]=.693}
    if(giro){P[0]=s*(1.136+.141*cos(giro));P[2]=s*.451*sin(giro);P[1]=.969+.077*w;M[0]=.681*s}
    if(!giro){
      P[0]+=(s*.126-P[0])*ataca;
      P[2]+=(d-P[2])*ataca;
      P[1]+=(.778-P[1])*ataca;
      if(!of&&lado&&e.est==='carrega'){
         const abre=ataca*su(2.26-d);
         P[0]-=.39*abre;P[2]-=.177*abre;
      }
      if(!of&&lado&&e.est!=='carrega'){
        P[0]-=.044*ataca;
        P[2]+=(muro?.089:.109)*ataca;
      }
      M[2]+=ataca*d*.476;
      M[0]*=1-.362*ataca;
    }
    const fecha=Math.max(cai,this.rebate&&of?1-su(e.t/.37):0);
    P[0]+=s*.244*fecha;P[2]+=.11*fecha;
    const j=lado?3:6;
    entre(D,o,j,15,A,M);entre(D,o,j+1,15,M,P);
    junta(D,o,lado?5:8,15,...M,0,.21*w-2.54*pre,.079*w*s);
    junta(D,o,lado?13:14,15,...P,-s*(.422-.362*ataca),.23*pre-.164*golpe,.236*s*w);
  }
 }
}
papel('t1',Vinha,1,1.712,.088,broto);
papel('t4',Vinha,1.066,1.712,.088,()=>pintar(broto(),{'332039':'1d3345','891c30':'34325d','337454':'2e866a','ed2440':'aa1a50','ff3141':'ef335e','ffbd27':'6bffb9'}),'x29_t1');
papel('o2',Vinha,1.177,1.712,.088,()=>pintar(broto(),{'332039':'291628','891c30':'9d1830','337454':'925821','9dbb3f':'e48522','ed2440':'f13921','ff3141':'fc5c13','ffbd27':'ffec70'}),'x29_t1');

// A matriz de cada trecho vem do efeito corrente do palco de Velaryn.
// Só a vista da Vinha recebe as duas peças vegetais. O lote da oficial
// descarta as peças auxiliares quando o grupo sai da Floresta.
const tomBordo=B.TOM.x29,efeitoOficial=tomBordo.oficial,vistas=new WeakMap();
function laço(p){
 const el=p.el,oficial=el.tipos.x29_o2;
 if(vistas.has(oficial))return vistas.get(oficial);
 const elo=new Forma(2941),fim=new Forma(2942);
 elo.curva([[0,0,-.142],[.012,.014,0],[0,0,.142]],[.049,.054,.049],6,perfil(talho,fioVivo));
 aguilhao(elo,[0,.037,0],[0,.076,-.034],[0,.117,-.079],.031);
 fim.curva([[0,0,-.238],[0,0,-.077],[.042,.039,-.011],[.042,.113,.019],[-.018,.148,-.032],[-.051,.108,-.093]],[.031,.046,.055,.044,.027,.002],6,perfil(talho,fioVivo,talho,rubra,marfim));
 fim.em(.026,.017,-.146,-.811,.119,-.618);folha(fim,rubra,avesso,.159);fim.sai();
 el.registra('x29_ramo',elo,el.tipos.elo.cap);el.registra('x29_ponta',fim,el.tipos.gancho.cap);
 const vista=Object.create(p);
 vista.el=Object.create(el);
 vista.el.poe=(id,...dados)=>el.poe(id==='elo'?'x29_ramo':id==='gancho'?'x29_ponta':id,...dados);
 vistas.set(oficial,vista);
 function descartar(){
   for(const id of ['x29_ramo','x29_ponta']){
     const t=el.tipos[id];t.m.removeFromParent();t.g.dispose();delete el.tipos[id];
   }
   vistas.delete(oficial);oficial.g.removeEventListener('dispose',descartar);
 }
 oficial.g.addEventListener('dispose',descartar);
 return vista;
}
tomBordo.oficial=function(p,b,e,q,dt){
 return efeitoOficial.call(this,e.tipo==='x29_o2'&&e.g&&q.o>=0?laço(p):p,b,e,q,dt);
};

// O quimono, o yumi e a lâmina partem dos desenhos do cortejo de Tsunari.
// Os guias da rota permanecem com os trajes de viagem. Esta patrulha usa
// o nó de combate sobre a nuca, plumas riscadas em laca e bico de ave.
const tinta=['11132a'],fundo=['192342'],sombra=['2c3653'],aco=['334069',.41],penumbra=tinta,
   cobre=['a4552d',.55],metal=['df9039',.46,.043],fio=['ffda7e',.4,.14],couro=['472235'],
   raio=['b8fff1',.08,.68],lume=['fff1a2',.08,.82],luz=['ff9235',.13,.34],jade=['45ceb9',.14,.32],
   dobra=['ff6346',.09,.118],vermelho=['c72e31',.1,.16],laca=['78162f'],
   tecido=['256684'],beira=['6ab8ba'],pano=['f0e6cb'],prata=['c2dbe2',.38],metalFrio=['679fb0',.31];
function manga(F,base,dobra,aro,palma,r=.093){
 F.dois(s=>{
   const j=s<0?3:6;
   F.osso(j).lofa([[-.124,r*.74],[.07,r*1.18],[.316,r*1.22],[.844,r],[1.17,r*.76]],7,perfil(dobra,base,base,dobra));
   F.osso(j+1).lofa([[-.17,r*.63],[.076,r*.97],[.57,r*1.13],[.652,r*1.19],[.794,r*1.23],[.901,r*.71],[1,r*.67]],7,
    perfil(dobra,base,dobra,aro,dobra,palma));
   F.osso(s<0?13:14).lofa([[-.084,.046],[-.04,.077,.071],[.039,.079,.073],[.083,.059,.052]],7,perfil(fundo,palma,dobra));
   F.em(-s*.052,.033,.047,0,-s*.318,-s*.21).cor(...palma).lofa([[-.042,.017],[.011,.037],[.044,.029]],5).sai();
 });
}
function botas(F,calca,couro,aro,sola,r=.096){
 F.dois(s=>{
   const j=s<0?9:11;
   F.osso(j).lofa([[-.083,r],[.317,r*1.14],[.812,r*.99],[1.15,r*.74]],7,perfil(calca,calca,sombra));
   F.osso(j+1).lofa([[-.171,r*.63],[.092,r*.96],[.252,r*1.03],[.312,r*1.05],[.777,r*.793],[1.085,r*.684]],7,perfil(sombra,couro,aro,couro,sola));
   F.osso(s<0?16:17).lofa([[0,r*.94,.152,0,.046],[.041,r*1.03,.169,0,.051],[.089,r,.161,0,.052],[.144,r*.866,.113,0,.021],[.193,r*.71,.092]],7,
    perfil(sola,couro,couro,aro));
 });
}
// Tela aberta em gomos. As pontas desiguais da bainha vêm do mesmo pano.
function farrapos(F,an,cores,caida,a=.01,n=14){
 F.cor(...cores[0]).manto(an,a,2*PI-a,n,{dentro:'191625',cores:(j,i)=>cores[j][0] instanceof Array?cores[j][i%cores[j].length]:cores[j],barra:p=>caida[Math.round(n*p)%caida.length]});
}
function lamina(F,l,r=.065){
 F.lofa([[-.182,.031],[-.153,.047],[-.123,.036],[.094,.032],[.127,.051],[.132,.102,.065],
   [.156,.107,.066],[.168,.051],[.212,.047]],7,perfil(metal,fio,couro,metal,tinta,fio,cobre,metal));
 F.cor(...prata).fio([[.176,-r,r,.042],[l*.55,-r,r,.057],[l*.82,-1.43*r,.68*r,.044],[l,-r*1.31,-r*1.15,.007]]);
 F.cor(...raio).fio([[.19,r*.73,1.2*r,.029],[l*.55,r*.714,r*1.26,.045],
   [l*.82,r*.449,r*1.029,.026],[l-.005,-r*1.249,-r*1.04,.006]]);
}
function yumi(F){
 F.osso(0);
 // As duas alças abraçam a aljava e se prendem ao obi e à ombreira.
 F.cor(...couro).curva([[-.102,.086,-.119],[-.04,.077,-.286],[-.022,.093,-.366]],.042,6);
 F.cor(...couro).curva([[.123,.344,-.098],[.163,.299,-.303],[.188,.314,-.345]],.039,6);
 F.em(.084,.199,-.347,-.128,0,-.644);
 F.lofa([[-.291,.053],[-.232,.096],[.111,.114],[.159,.122],[.232,.112],[.245,.083]],8,
    perfil(metal,couro,metal,penumbra,fio));
 for(let i=-1;i<2;i++){
   F.em(i*.047,.226,-.021*Math.abs(i),0,0,-.107*i);
   F.lofa([[-.024,.014],[.168,.014],[.192,.035],[.286,.022],[.318,.015]],5,
      perfil(cobre,fio,i?dobra:raio,metal));F.sai();
 }
 F.sai();
 F.osso(14).lofa([[-.181,.04],[-.129,.042],[-.099,.029],[.098,.031],[.119,.043],[.182,.049]],7,
   perfil(metal,fio,couro,metal,fio));
 for(const s of [-1,1]){
   F.cor(...aco).curva([[0,s*.141,0],[0,s*.294,.072],[0,s*.486,.064],[0,s*.658,-.056],[-.113,s*.764,-.154]],
      [.039,.055,.039,.029,.013],6);
   F.cor(...fio).curva([[0,s*.147,.034],[0,s*.295,.111],[0,s*.489,.092],[0,s*.657,-.036],[-.113,s*.764,-.154]],
      [.014,.021,.017,.011,.005],5);
   F.em(-.016,.31*s,.102,.015,-.973,0);
   placa(F,metal,0,0,0,los(.056,.138),.053);
   placa(F,raio,0,.003,.03,los(.024,.084),.014);F.sai();
   F.em(-.113,s*.764,-.154).cor(...fio).bola(.03,.033,.034,6,3).sai();
 }
 for(const j of [5,8])F.osso(j).cor(...lume).lofa([[0,.005],[1,.005]],4);
 F.osso(1).lofa([[0,.011],[.117,.016],[.773,.015],[.811,.042],[.889,.042],[1,.002]],5,
   perfil(fio,metal,aco,luz,raio));
 return F;
}

const penaN=['16152c',0,.023],penaM=['363756',0,.06],penaAz=['554760',0,.055],penaR=['bd1e28',0,.135],gume=['ff6539',0,.222],bico=['c8742f',.16,.064],pupila=['ffb533',0,1.3],onda=['398d8a',0,.083];
function pluma(F,L,r,c,m,orla=sombra){
 const cont=[[0,r*.034,r*.06],[L*.193,r*.673,r*.295],[L*.39,r,r*.365],[L*.69,r*.828,r*.277],[L*.809,r*.713,r*.162],[L,.007,.004]];
 F.lofa(cont,5,{cores:(j,i)=>j===3?orla:j===4?m:i%3===2?m:c});
}
function asa(F,s,corvo){
 F.em(0,0,0,.288,.246*s,-s*2.25);
 for(let i=0;i<5;i++){
   F.em(.036*s*i,.014*i,-.027*i,-.039*i,.051*s,-s*(.258-i*.215));
   pluma(F,1.108-.115*i,.122-i*.006,i%2?penaM:penaN,i%2?penaN:penaAz,corvo?penaM:penaR);
   F.sai();
 }
 for(let i=0;i<3;i++){
   F.em(.032*s*i,.063,.031+.016*i,.059*i,.142*s,-s*(.236-i*.277));
   pluma(F,.586-.067*i,.138,corvo?penaN:penaR,corvo?penaM:laca,corvo?onda:gume);
   F.sai();
 }
 F.sai();
}
function tengu(corvo=false){
 const F=new Forma(corvo?2931:2930);
 const cinta=corvo?onda:penaR,brilho=corvo?jade:gume,cor=corvo?fundo:laca;
 // Pés fendidos e duas garras à frente. O bico do Mestre é longo e recurvo.
 botas(F,penaM,penaN,cinta,tinta,.092);
 manga(F,cor,penaN,cinta,penaM,.092);
 F.dois(s=>{
   F.osso(s<0?16:17);
   for(const n of [-1,1]){
     F.curva([[n*.037,.066,.108],[n*.044,.076,.162],[n*.063,.063,.224],[n*.081,.012,.263]],[.037,.038,.018,.003],5,perfil(aco,bico,fio));
   }
 });
 F.osso(0).lofa([[-.106,.158,.122],[.05,.194,.159],[.276,.263,.166],[.352,.293,.165],[.434,.283,.155],[.522,.161,.109],[.579,.128,.111]],8,perfil(tinta,cor,cor,cor,penaM,tinta));
 farrapos(F,[[.055,.217,.175],[-.055,.25,.184],[-.233,.319,.236],[-.272,.343,.253]],[[penaN,penaM,penaN],[cor,penaN],[cinta]],[-.036,.033,.044,-.018],.263,12);
 F.lofa([[-.033,.229,.182],[.021,.237,.19],[.102,.22,.181],[.132,.216,.176]],9,perfil(cinta,cinta,metal));
 placa(F,metal,0,.038,.183,los(.106,.071),.037);
 placa(F,couro,0,.042,.215,los(.05,.048),.036);
 F.dois(s=>{
   F.em(.027*s,.215,.166,0,.163*s,-.686*s);
   placa(F,cinta,0,.028,0,los(.061,.206),.036);
   placa(F,fio,0,.029,.014,los(.018,.156),.018);F.sai();
   for(let i=0;i<3;i++){
     F.em(.106*s,.42-i*.033,.058-i*.063,-.571,.223*s,-s*(1.994+.158*i));
     pluma(F,.31-.016*i,.074,penaM,penaN,cinta);F.sai();
   }
   if(corvo){F.em(.124*s,.402,-.139,0,s*.487,0,.859);asa(F,s,true);F.sai()}
   else {F.osso(s<0?5:8);asa(F,s,false);F.osso(0)}
 });
 F.em(0,.443,0,.094);
 F.lofa([[-.061,.217,.187],[.023,.27,.214],[.066,.246,.19],[.101,.163,.137]],9,perfil(cinta,brilho,cinta)).sai();
 F.osso(2).lofa([[-.226,.128,.136],[-.151,.207,.19],[-.047,.246,.232],[.082,.242,.213],[.17,.196,.173],[.236,.076,.083]],9,perfil(penaN,penaM,penaN,penaM,penaN));
 F.dois(s=>{
   F.em(.113*s,.027,.185,0,.529*s,.269*s);
   placa(F,tinta,0,-.004,0,los(.113,.076),.078);
   placa(F,pupila,0,-.006,.034,los(.075,.033),.043);
   placa(F,cinta,.013*s,.053,.021,los(.159,.033),.052);F.sai();
   for(let i=0;i<3;i++){
     F.em(.144*s,.086-.079*i,.011,-.978,.475*s,-s*(1.453+.241*i));
     pluma(F,.289-.018*i,.088,i===1?cinta:penaN,i===1?brilho:penaM,i===1?brilho:penaAz);
     F.sai();
   }
 });
 F.em(0,.186,-.037,-.235);
 F.lofa([[-.029,.156],[.003,.162],[.042,.141],[.129,.099],[.147,.086]],7,perfil(fio,metal,cinta,brilho));
 F.sai();
 F.em(0,.177,-.085,-1.097,0,.066);
 pluma(F,.448,.091,penaM,penaN,cinta);F.sai();
 // A aresta clara acompanha o bico até a ponta.
 F.em(0,-.019,.154,H);
 F.lofa([[-.019,.097,.091],[.072,.123,.092],[.168,.091,.066,0,.033],[.235,.048,.042,0,.073],[.263,.007,.01,0,.165]],6,{cores:(j,i)=>j===3?tinta:i<2||i>4?metal:bico});F.sai();
 F.curva([[0,-.113,.147],[0,-.146,.255],[0,-.153,.34],[0,-.146,.375]],[.074,.056,.034,.003],6,perfil(couro,tinta,cobre));
 if(corvo)yumi(F);
 else lamina(F.osso(13),1.064,.063);
 return F;
}


// O ritmo e as variações de tronco vêm de Boneco. A leitura de fim da
// carga move o braço e a lâmina, sem mudar o tempo da ficha de combate.
class Mestre extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const pesado=this.tipo==='x29_t5';
   const id=e.g?.id,esq=false,dupla=id==='penas'||id==='mergulho',
         ponta=id==='bico',solta=id==='penas';
   const pre=u*(1-g),bate=u*g*(1-.899*r),lado=esq?1:-1;
   const h=.793+.018*w+.084*lim(baixa,-1,1)-.098*pre+.032*v*cos(2*a)-.197*cai;
   const giro=(.446*pre-(dupla?.037:.343)*bate)*lado+.097*lim(vira,-1,1)+.113*v*sin(a);
   passo(D,o,h,a,v,u,bate,.176);
   junta(D,o,0,15,0,h,.067*bate,giro,.069+.14*v+.063*lim(inclina,-1,1)-.151*pre+.27*bate+.268*cai-.28*dor,.026*w+.085*gira);
   junta(D,o,2,0,0,.734,.042,-.749*giro,-.086+.028*w-.113*v-.196*bate+.343*cai,.06*w-.268*dor+.054*v*sin(a));
   for(const s of [-1,1]){
     const abre=.133+.194*v+.287*pre+.226*(id==='mergulho'||id==='penas'?1:0)+.134*w;
     junta(D,o,s<0?5:8,0,.139*s,.358,-.181,s*(.603-.153*abre),.094+.107*w+.18*pre,s*(abre+.122));
     const ativo=dupla||lado===s,puxa=ativo?pre:0,b=ativo?bate:0;
     const A=ponto(D,o,0,s*.299,.363,.031);
     const X=.535+.057*v+.103*dor+.211*puxa+.094*(ativo?0:bate);
     const Y=1.031+.063*w+.124*v*sin(a)*s-.239*cai+.167*dor;
     const Z=.393+.105*v*cos(a)*s+.087*dor;
     const fecha=su((q+.017)/.017);
     const fundo=e.of?.913:distancia(e,this.m.esc,pesado?.338-.26*su((q+.008)/.008):.151-.097*su((q+.008)/.008))-(1.064);
     const M=[s*(X+((dupla?.296:.031)-X)*b),Y+(pesado?.763:solta?.556:ponta?.035:.391)*puxa+
          ((pesado?.782:solta?1.327:.983)-Y)*b,Z-.306*puxa+(fundo-Z)*b+.161*sin(PI*b)];
     // A pouca distância, abra o braço para a lâmina descrever um corte curto.
     const dobra=e.of?0:lim((.679-fundo)*2.17,0,1.133)*b;
     M[0]-=1.064*sin(dobra);
     M[2]+=1.064*(1-cos(dobra))-.074*dobra;
     const C=[s*(.609+.221*puxa-.23*b+(solta?.151*b:0)),.5*(A[1]+M[1])-.179+.198*b-(solta?.158*b:0),.51*(A[2]+M[2])-.167+.264*b];
     C[0]-=.269*dobra;C[2]+=.198*dobra;
     const az=dobra+s*((.538+.592*puxa)*(1-b)+(.874)*b*(1-fecha));
     const rx=.623+(pesado?-.836:.25-1.05*solta)*puxa+(solta?.424:.944)*b;
     punho(D,o,s,A,C,M,az,rx,-s*(.464+.393*puxa)*(1-b));
   }
 }
}

papel('t2',Mestre,.989,1.366,.029,()=>tengu());
papel('t5',Mestre,1.382,1.366,.029,()=>pintar(tengu(),{'bd1e28':'76162f','ff6539':'f19d4a','363756':'334157','78162f':'253657','b8fff1':'ffae37','c8742f':'995d3b','ffb533':'ff7831','554760':'7b3c46'}),'x29_t2');
papel('o3',Mestre,1.087,1.366,.029,()=>pintar(tengu(),{'bd1e28':'ef3527','ff6539':'ffad47','363756':'343668','78162f':'5c1739','b8fff1':'ffec93','ffb533':'ff5e29'}),'x29_t2');
// O bico recua junto da nuca ao alinhar a mira. As duas mãos, a corda
// e a flecha continuam ligadas ao gesto do arqueiro de Sant’Almira.
class Karasu extends TIPOS.x27_t3.rig{
 raiz(...a){const r=super.raiz(...a);this.mira=r.u;return r}
 escreve(D,o,x,y,z,yaw,k,e,t){
   super.escreve(D,o,x,y,z,yaw,k,e,t);
   const mira=this.mira;
   if(e.est==='carrega'){
     // Primeiro a mão alcança a corda em repouso, só então puxa 19,7 cm.
     const u=e.t/(e.dur||e.q.carga),pega=su((u-.216)/.238),tracao=su((u-.454)/.337);
     const N=ponto(D,o,14,-.113,.123,-.154),M=ponto(D,o,13,0,0,0),C=ponto(D,o,4,0,0,0);
     N[2]-=.197*tracao;
     for(let i=0;i<3;i++)M[i]+=pega*(N[i]-(i===0?.051:0)-M[i]);
     entre(D,o,4,15,C,M);
     junta(D,o,13,15,...M,-.651*(1-mira),.66*(1-mira),.411);
     for(const s of [-1,1])entre(D,o,s<0?5:8,15,N,ponto(D,o,14,-.113,s*.764,-.154));
     const f=su((u-.464)/.096);
     junta(D,o,1,15,...N,0,H,0,f,f*.429,f);
   }
   for(let j=0;j<12;j+=4){
     D[o+27+j]+=mira*(.082*D[o+181+j]-.116*D[o+182+j]);
   }
 }
}
papel('t3',Karasu,1,1.335,.026,()=>tengu(true));

// O décimo terceiro bordo. A fenda, a segunda fita e as treze marcas
// reaparecem no guardião quando a patrulha retira a flecha do tronco.
const casca=['3b1d29',0,.037],corte=['73402f',0,.063],cerne=['a85332',0,.091],
 raizEsc=['231524',0,.031],resina=['ff961d',.04,.95],sol=['ffe788',0,1.34],
 rubi=['ee1026',0,.192],carmim=['a4092a',0,.17],pontaB=['6d1028',0,.103],
 folhaL=['fd4924',0,.14],mel=['ff912b',0,.18],liquen=['2f5740'],musgo=['65954c',0,.054];
function momiji(F,x,y,z,a,b,c,r,t1,t2){
 const pts=[[0,-.16],[.25,-.12],[.542,.034],[.294,.13],[.636,.493],[.323,.441],[.377,.781],[.182,.584],[0,1],[-.156,.61],[-.381,.794],[-.316,.457],[-.626,.495],[-.281,.113],[-.55,.043],[-.223,-.114]];
 F.em(x,y,z,a,b,c,r);
 const C=[0,.236,.143],D=[0,.241,-.027];
 for(let i=0;i<pts.length;i++){
   const P=[...pts[i],.023*(i%3)],Q=[...pts[(i+1)%pts.length],.023*((i+1)%pts.length%3)];
   F.cor(...(i<7?t1:t2)).tri(C,P,Q);
   F.cor(...t2).tri(D,Q,P);
 }
 F.sai();
}
function rama(F,P,R){
 F.curva(P,R,7,{cores:(i,j)=>j===1||j===3?corte:j===5?raizEsc:casca});
}
function copa(F,x,y,z,w,h,d,giro,tono=0){
 const alto=tono===1?mel:tono===2?rubi:folhaL;
 const base=tono===2?pontaB:carmim,medio=tono===1?folhaL:tono===2?carmim:rubi;
 F.em(x,y,z,.043,giro,.07,[w,h,d]);
 F.lofa([[-.655,.362,.436],[-.431,.782,.73],[-.189,1,.925],[.152,.903,.878],[.575,.651,.573],[.805,.194,.211,.046]],8,
   {cores:(i,j)=>i===0?pontaB:i===1?base:i===2?(j%3?medio:base):i===3?(j%3?alto:medio):alto});
 // Salientes de folhas dobradas. Inclinados para se lerem de baixo.
 for(let i=0;i<7;i++){
   const a=.898*i;
   F.em(0,0,0,0,a);
   momiji(F,0,-.147,.824,2.568,.057,.174,.56,medio,i%2?base:alto);
   momiji(F,0,.151,.841,.621,.073,i%2?.381:-.263,.576,i%2?medio:alto,medio);
   F.sai();
 }
 F.sai();
}
function talhoBordo(F,s,cor){
 F.em(s*.162,.626,.357,.033,s*.232);
 for(const a of [-1,1]){
   F.em(a*.058,0,a*.004,.039,0,a*.073);
   placa(F,cor,0,0,0,los(.076,.064),.041);
   placa(F,raizEsc,a*.007,0,.018,los(.031,.028),.028);F.sai();
   F.curva([[0,.019,-.014],[a*.023,-.082,.008],[a*.094,-.144,.015],[a*.078,-.181,.026]],[.021,.02,.017,.005],5,perfil(cor,cor,cor));
 }
 placa(F,fio,0,0,.022,los(.041,.046),.048);F.sai();
}
function guardiao(){
 const F=new Forma(29131);
 F.osso(0).lofa([[-.281,.447,.34],[-.124,.393,.293],[.099,.332,.269],[.361,.394,.315],[.583,.514,.355],[.747,.571,.353],[.873,.421,.299],[1.049,.237,.207]],11,
 {cores:(i,j)=>i<2?raizEsc:j%3===0?corte:casca});
 // Veios torcidos do tronco e contrafortes laterais.
 F.dois(s=>{
   for(let i=0;i<3;i++){
     const a=i*.938+.107,X=.333*s*cos(a),Z=-.278*sin(a)+.114;
     rama(F,[[X*.79,-.423,Z*1.8],[X*1.14,-.154,Z*1.53],[X*.808,.134,Z*1.26],[X*1.32,.488,Z],[X*1.52,.686,Z-.058]],[.017,.161,.106,.129,.117]);
   }
   rama(F,[[s*.313,-.133,.039],[s*.354,.087,.173],[s*.283,.31,.23],[s*.374,.52,.181],[s*.468,.733,.151]],[.034,.092,.066,.093,.057]);
   F.em(s*.482,.697,-.077,.136,-s*.222,-s*.561);
   F.lofa([[-.184,.191,.224],[.18,.284,.278],[.304,.235,.224,.066],[.419,.119,.122,.132],[.489,.022,.03,.145]],8,perfil(raizEsc,casca,corte,cerne));F.sai();
   for(let i=0;i<3;i++)momiji(F,s*(.471+.071*i),.836+.036*i,.054,-.263,.128*s,-s*(.491+i*.392),.312,i%2?carmim:rubi,folhaL);
 });
 // Látex dourado da fenda e a faixa verde numerada 5 + 5 + 3.
 F.em(0,.299,.293,-.089,.049,-.138);
 placa(F,corte,0,0,0,[[-.143,.001],[-.021,-.291],[.147,.023],[.061,.217],[.006,.264]],.091);
 placa(F,cerne,0,0,.041,los(.118,.227),.066);
 placa(F,raizEsc,0,0,.077,los(.086,.186),.041);
 placa(F,resina,0,0,.096,los(.041,.118),.027);
 placa(F,sol,0,.02,.113,los(.021,.056),.019);F.sai();
 F.lofa([[.677,.544,.375],[.696,.553,.392],[.791,.551,.386],[.808,.527,.368]],16,perfil(metal,['124143',0,.043],fio));
 for(let n=0;n<13;n++){
   const a=(n-6)*.087+(n<5?-.059:n>9?.06:0);
   F.em(.546*sin(a),.743,.388*cos(a),0,a*.73);
   F.cor(...(n>9?sol:fio)).caixa(.018,.064,.029,.003);F.sai();
 }
 talhoBordo(F,-1,['279755',0,.136]);talhoBordo(F,1,['db1f2e',0,.133]);
 // Rosto de casca viva. As maçãs e os supercílios se bifurcam em galhos.
 F.osso(2).lofa([[-.346,.063,.099,0,.084],[-.254,.221,.166],[-.054,.335,.249],[.134,.332,.25],[.267,.258,.22],[.41,.21,.183]],9,perfil(corte,casca,raizEsc,casca,corte));
 F.dois(s=>{
   F.em(.131*s,.036,.195,.076,.416*s,.311*s);
   placa(F,raizEsc,0,0,0,los(.179,.095),.071);
   placa(F,resina,0,-.003,.041,los(.141,.044),.04);
   placa(F,sol,0,-.002,.061,los(.113,.024),.027);
   F.sai();
   F.curva([[0,.084,.239],[s*.161,.148,.219],[s*.317,.198,.13],[s*.457,.309,.071],[s*.507,.433,-.017]],[.066,.091,.062,.043,.004],6,perfil(corte,cerne,corte,cerne));
   F.curva([[s*.256,.032,.072],[s*.268,-.124,.115],[s*.129,-.237,.19],[s*.051,-.317,.215]],[.089,.068,.066,.003],6,perfil(corte,cerne,corte));
   rama(F,[[s*.224,.031,.008],[s*.374,-.036,.067],[s*.444,.079,.032],[s*.541,.142,-.047]],[.089,.061,.042,.008]);
   F.curva([[s*.171,-.093,.223],[s*.102,-.135,.253],[s*.043,-.201,.294]],[.017,.012,.004],5,perfil(resina,cerne));
   momiji(F,s*.318,.078,.091,-.229,.03,-s*1.256,.174,mel,folhaL);
 });
 F.em(0,-.077,.206,.156);
 F.lofa([[-.211,.018,.081],[-.066,.069,.116],[.096,.049,.064],[.218,.087,.053]],6,perfil(corte,cerne,corte));F.sai();
 momiji(F,0,.148,.257,-.391,0,0,.248,rubi,folhaL);
 // Três ramos independentes. Pelo menos uma forquilha emerge de cada copa.
 F.osso(1);
 rama(F,[[0,-.019,0],[.027,.294,.011],[-.071,.529,-.03],[.094,.821,.051],[.208,1.052,.082]],[.156,.181,.143,.089,.027]);
 rama(F,[[0,.417,0],[-.247,.711,-.111],[-.493,.794,-.203],[-.607,1.084,-.127]],[.092,.08,.039,.005]);
 copa(F,-.076,.989,.044,.829,.433,.713,-.174);
 copa(F,.447,.757,-.221,.661,.394,.605,.281,2);
 copa(F,-.56,.667,-.433,.681,.323,.521,.421,2);
 for(const s of [-1,1]){
   F.osso(s<0?5:8);
   const dh=s<0?.136:-.081;
   rama(F,[[0,0,0],[.333*s,.216,-.091],[.699*s,.246,-.013],[.938*s,.389+dh,.049],[1.081*s,.611+dh,.16]],[.151,.146,.117,.091,.046]);
   rama(F,[[.54*s,.219,-.027],[.694*s,.506+dh,-.061],[.822*s,.769+dh,.014],[.772*s,.963+dh,.017]],[.092,.073,.039,.008]);
   rama(F,[[.856*s,.35+dh,.038],[1.276*s,.363+dh,.026],[1.512*s,.452+dh,.252],[1.822*s,.423+dh,.235]],[.061,.056,.032,.003]);
   rama(F,[[1.305*s,.371+dh,.023],[1.379*s,.57+dh,.071],[1.346*s,.746+dh,.027]],[.036,.026,.002]);
   momiji(F,1.521*s,.45+dh,.252,-.13,.221,-s*.801,.19,mel,rubi);
   momiji(F,1.762*s,.431+dh,.235,-.454,.071,s*-2.495,.29,rubi,folhaL);
   rama(F,[[1.522*s,.456+dh,.238],[1.596*s,.647+dh,.248],[1.787*s,.753+dh,.191]],[.036,.031,.002]);
   momiji(F,1.703*s,.709+dh,.201,-.295,.073,-s*.734,.268,rubi,mel);
   copa(F,.817*s,.814+dh,-.123,.607,.315,.521,s*.673);
   copa(F,1.141*s,.643+dh,.122,.359,.235,.418,-s*.214,2);
   copa(F,.674*s,.561+dh,.264,.412,.197,.346,.1,1);
   // Antebraço formado de duas raízes torcidas. Garras em gancho e seiva.
   const j=s<0?3:6;
   F.osso(j).lofa([[-.151,.168,.183],[.24,.224,.225],[.46,.206,.189],[.809,.147,.169],[1.151,.147,.131]],7,perfil(casca,corte,casca,raizEsc));
   F.osso(j+1).lofa([[-.139,.119,.132],[.097,.182,.16],[.39,.236,.219],[.736,.193,.19],[1.089,.161,.157]],8,perfil(raizEsc,casca,corte,casca));
   for(const v of [-1,1]){
     F.curva([[v*.083,.037,.013],[v*.141,.211,.096],[v*.156,.544,.131],[v*.14,.818,.089],[v*.127,.955,.072]],[.029,.052,.046,.033,.011],5,perfil(corte,cerne,cerne,resina));
     F.curva([[v*.104,.301,-.112],[v*.184,.216,-.179],[v*.213,-.076,-.276]],[.074,.044,.004],5,perfil(corte,cerne));
   }
   momiji(F,s*.126,.387,.124,-.221,.179*s,s*1.483,.227,rubi,folhaL);
   F.osso(s<0?13:14);
   F.lofa([[-.156,.121,.111],[-.071,.197,.156],[.151,.216,.186],[.276,.171,.157]],7,perfil(casca,corte,raizEsc));
   for(const n of [-1,0,1]){
     const a=n*.133;
     F.curva([[a,.162,.012],[a*1.12,.323,.044],[a*1.26,.49-.051*Math.abs(n),.103],[a*1.218,.527,.227],[a*1.106,.467,.313]],[.08,.073,.057,.037,.002],6,perfil(corte,casca,cerne,marfim));
   }
   F.curva([[-s*.134,.021,.042],[-s*.241,.107,.153],[-s*.222,.187,.258],[-s*.166,.208,.338]],[.071,.066,.048,.004],6,perfil(casca,cerne,marfim));
   // As raízes se apoiam em brotos independentes na caminhada.
   const perna=s<0?9:11;
   F.osso(perna).lofa([[-.106,.17],[.061,.212],[.491,.218],[1.174,.16]],8,perfil(raizEsc,casca,corte));
   F.osso(perna+1).lofa([[-.169,.138],[.172,.186],[.536,.17],[1.061,.221]],8,perfil(raizEsc,corte,casca));
   F.osso(s<0?16:17);
   F.lofa([[0,.242,.281,0,.029],[.13,.226,.214],[.221,.177,.18]],7,perfil(raizEsc,casca));
   for(let i=-2;i<=2;i++){
     const az=i*.735;
     F.em(0,0,0,0,az);
     F.curva([[0,.169,.058],[.011,.121,.227],[.043,.072,.338],[.023,.053,.462]],[.102,.086,.047,.006],6,perfil(casca,corte,raizEsc));
     F.sai();
   }
 }
 return F;
}
class BordoAntigo extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const {u,g,q,r,v,a,w,baixa,vira,inclina,gira,cai,dor}=this.raiz(D,o,x,y,z,yaw,k,e,t);
   const id=e.g?.id,pre=u*(1-g),bate=u*g*(1-.87*r),lado=id==='c2'?1:-1;
   const roda=id==='lua'||id==='dobras',sobe=id==='queda'||id==='petalas',salta=id==='bote'||id==='c3';
   const vento=sin(2.167*t+this.sem*5),turba=sin(5.134*t+this.sem*4);
   const h=.98+.033*w+.052*v*cos(2*a)-.161*pre-.247*cai-.078*dor;
   const torce=(.299*pre-.263*bate)*lado+.106*lim(vira,-1,1)+.076*v*sin(a);
   const inclinacao=.035+.146*v+.053*lim(inclina,-1,1)-.109*pre+(.189+(salta?.163:0))*bate+.252*cai-.184*dor;
   junta(D,o,0,15,0,h,.099*bate,torce,inclinacao,.047*w+.058*gira);
   junta(D,o,2,0,0,1.098,.162,-torce*.71,-.088+.053*w+.119*pre-.076*bate+.283*cai,.044*vento-.226*dor);
   junta(D,o,1,0,0,1.211,-.064,.081*vento+.101*pre,-.119+.056*vento-.086*pre+.122*bate,.074*vento+.041*turba);
   for(const s of [-1,1]){
     const j=s<0?9:11,passo=s*.289*v*sin(a)+s*.069-.14*bate*s,levanta=.181*v*Math.max(0,s*cos(a));
     const pe=[s*(.471+.098*cai),levanta,passo],joelho=[s*.374,h*.513+levanta*.52+.024,.166+.466*passo];
     junta(D,o,s<0?16:17,15,...pe,s*.154);
     entre(D,o,j,15,ponto(D,o,0,s*.259,-.05,0),joelho);
     entre(D,o,j+1,15,joelho,[pe[0],levanta+.218,passo]);
     const vivo=s*vento*.052+.043*turba,abre=(roda?.236:.127)*pre-.151*bate;
     junta(D,o,s<0?5:8,0,s*.108,1.198,-.082,.132*vento+s*(.179-.16*pre),-.167+.097*w+vivo+abre,.048*vento+s*(.032+abre)+s*.068*turba);
     const ativo=roda||sobe||s===lado,P=ativo?pre:0,T=ativo?bate:0;
     const ombro=ponto(D,o,0,s*.514,.681,.056);
     const X=s*(1.031+.121*vento*s+.117*v),Y=1.066+.081*w+.112*v*sin(a)*s-.243*cai+.119*dor,Z=.51+.112*v*cos(a)*s;
     const guarda=roda?1.35:sobe?1.097:salta?.847:1.28;
     const mira=roda?1.429:sobe?.891:salta?.298:.411;
     const mao=[X+(s*guarda-X)*P+(s*mira-X)*T,Y+((sobe?1.875:1.376)-Y)*P+((id==='queda'?.661:roda?1.249:1.163)-Y)*T,Z+.081*P+((roda?.842:salta?1.691:1.391)-Z)*T+.143*cai];
     const cotovelo=[s*(1.196+.303*P+.174*roda*T),.531*(ombro[1]+mao[1])-.138+.118*P,.43*(ombro[2]+mao[2])-.139+.297*T];
     punho(D,o,s,ombro,cotovelo,mao,s*(.201-.266*T),2.373-.891*P-.829*T,-s*(.187+.392*P+.194*T));
   }
 }
}
papel('chefe',BordoAntigo,1.397,1.855,.12,guardiao);

})(window.BT);
