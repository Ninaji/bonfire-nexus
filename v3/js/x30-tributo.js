// X30 · Tributo roubado. Elenco para a Fenda Salgada.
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
   this.fimDaCarga=e.est==='sopra'||(e.est==='bate'&&e.g?.corre)||(e.est==='carrega'&&!e.g?.roxo&&e.t>=(e.g?.carga||e.dur||e.q?.carga||1)-Math.max(.053,dt*1.25));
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
 const id='x30_'+k,T=TIPOS[id];
 Object.assign(T,{rig,tema:'medieval',m:{...T.m,esc,cab,sobe,retSem:null},faz});
 if(base)T.base=base;
}

// Os comprimentos são locais. A malha do membro acompanha a mão e a bota.
function elo(D,o,id,mae,a,b,L){
 const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],h=Math.hypot(x,z);
 junta(D,o,id,mae,...a,Math.atan2(x,z),Math.atan2(h,y),0,1,Math.hypot(y,h)/L,1);
}
function anima(k,rig,esc,cab,sobe,faz,base){
 papel(k,rig,esc,cab,sobe,faz,base);
 Object.assign(TIPOS['x30_'+k],{quad:null,cauda:0});
}

// A água toma o golpe. Sob o navio só há o Vorugalath da baía.
// O lábio da onda vira para +Z. Uma fita de sal reflete a cor dos escudos.
const sal=['e6ffe9',.11,.127],nacar=['93dfde',.18,.093],areia=['ffde8c',.48,.38],
      cal=['62d9d5',.19,.13],luz=['44fee2',.07,.53],turq=['0c9ea6',.19,.16],
      fundo=['123967',.24,.095],rio=['116a97',.28,.105],verde=['0f8175',.28,.149];
const TAU=2*PI,lados=[-1,1];
const jorro=(f,c,p,r,n=5,a=1)=>f.cor(...c).curva(p,r,n,{ach:a});
function gota(f,c,x,y,z,t,w,d,b=0,a=0,g=0){
 f.em(x,y,z,b,a,g).cor(...c).lofa([[-w*.92,t*.47,d*.57],[-w*.14,t,d],[w*.52,t*.83,d*.61],[w,t*.16,d*.13]],6).sai();
}
function praia(f,i,alto,largo,prof){
 f.osso(i).cor(...turq);
 const n=18;
 f.pele([[0,1],[.168,1],[.48,.848],[.872,.494],[1,.226]].map(([y,k],j)=>Array.from({length:n},(_,u)=>{
    const a=u*TAU/n,r=k*(1+.084*cos(3*a+j*.48)+.092*sin(7*a-j*.4));
    return [largo*r*sin(a),alto*y*(1+.153*k*sin(7*a+1)),prof*r*cos(a)];
 })),{cores:(j,i)=>[rio,i%3?cal:nacar,i%4?turq:nacar,rio][j],t0:0});
 for(let a=0;a<8;a++){
   const b=.24+a*TAU/8;
   const v=(u,r,h)=>[largo*sin(b+u)*r,alto*h,prof*cos(b+u)*r];
   jorro(f,a%3?nacar:sal,[v(0,.834,.22),v(.188,.912,.347),v(.31,.928,.301),v(.498,.882,.251),v(.69,.736,.146)],[.007,.041,.034,.017,.003]);
 }
}
// As superfícies interna e externa da mesma vaga viram juntas no topo.
// As listas dão a cota, avanço, largura, espessura, ângulo e assimetria.
function rolo(f,paleta,perfil,n=14){
 const sec=(j,a,mais=0)=>{
   const [y,z,w,r,v,x=0]=perfil[j],s=sin(a),c=cos(a),k=.02+j/perfil.length;
   const ruga=k*(.088*cos(a*3-j*.57)+.069*sin(a*7+j*.69));
   return [x+w*s*(1+ruga),y-c*(r+mais)*sin(v)+k*(.098*s+.085*sin(4*a-j*.14)),z+c*(r+mais)*(1+ruga)*cos(v)+.057*s*s];
 };
 f.pele(perfil.map((_,j)=>Array.from({length:n},(_,i)=>sec(j,i*TAU/n))),{cores:(j,i)=>paleta[j][(i+Math.floor(j*.37))%paleta[j].length]});
 for(let i=0;i<n;i++){
   const a=i*TAU/n,q=i%3===0?1:i%4>1?3:2;
   const p=perfil.slice(q,perfil.length-1-i%2).map((_,j)=>sec(j+q,a+.019*sin(i+j*.51),.005));
   jorro(f,i%4===1?nacar:i%4===2?turq:i%2?luz:cal,p,u=>.003+(i%3?.014:.026)*sin(PI*u),4,.71);
 }
}
function voluta(f){
 rolo(f,[[rio,fundo],[verde,rio],[rio,verde,turq],[turq,verde],[turq,cal],[cal,turq],[cal,nacar],[sal,nacar]],
  [[.063,0,.166,.18,0],[.156,-.011,.201,.168,.041],[.364,-.061,.171,.153,-.092],[.596,-.132,.167,.133,-.022],
   [.843,-.084,.168,.128,.45],[1.011,.043,.215,.143,.95],[1.083,.206,.177,.111,1.63],[1.011,.341,.14,.084,2.37],[.905,.318,.033,.039,3.31]],9);
 jorro(f,sal,[[-.092,1.081,.123],[.018,1.185,.22],[.091,1.149,.322],[.116,1.006,.376]],[.046,.104,.084,.006],6);
 gota(f,nacar,.169,1.246,.294,.036,.112,.041,.551,.2,-.41);
}
function onda(){
 const f=new Forma(30427);
 praia(f,0,.425,.759,.707);
 f.osso(1);
 rolo(f,[[rio,fundo],[rio,verde,fundo],[fundo,verde],[rio,verde,fundo],[rio,verde,turq],[turq,rio,cal],[turq,cal,verde],[turq,cal],[cal,nacar,turq],[nacar,cal],[nacar,sal]],
   [[.056,.049,.492,.513,0],[.289,-.008,.641,.515,.06],[.55,-.162,.62,.408,-.189],[.827,-.291,.554,.322,-.189],
    [1.207,-.368,.606,.262,.019],[1.501,-.289,.66,.25,.3],[1.727,-.192,.686,.224,.619,-.02],
    [1.868,.024,.717,.208,1.108,-.065],[1.895,.214,.654,.204,1.631,-.097],[1.821,.415,.59,.176,2.085,-.029],
    [1.667,.536,.443,.157,2.803,.066],[1.534,.536,.207,.075,3.529,.11]],18);
 // Reflexos interrompidos no fundo da vaga. As quinas imitam a carapaça.
 for(const v of lados){
   const p=[[.206*v,.129],[.088*v,.191],[-.111*v,.091],[-.107*v,-.075],[.076*v,-.172],[.206*v,-.082]];
   for(const j of [0,1,2]){
    f.em(v*(.206+.029*j),.671+.266*j,.112-.136*j+.033*j*j,-.413+.172*j,.217*v,.052*v,[1-.098*j,.89,1]);
    f.cor(...(j===1?cal:turq)).chapa(p,.038,.146);
    f.em(0,0,.021,0,0,0,.89).cor(...(j===1?verde:rio)).chapa(p,.026,.139).sai();
    jorro(f,j===1?areia:luz,[[v*.187,.087,.038],[v*.089,.159,.044],[v*-.035,.102,.038]],[.005,.022,.003],5);
    f.sai();
   }
 }
 // Espiral descentrada onde o reflexo da moeda se perde sob a espuma.
 const fio=(u,r=.034)=>{const a=-1.83+u*8.83,d=.48*(1-u)+.057;
   return [-.033+d*cos(a),1.024+d*.929*sin(a),.057+d*d*.332-.189*d*sin(a)+r*u]};
 const rastro=Array.from({length:27},(_,i)=>fio(i/26));
 jorro(f,fundo,rastro,u=>.078-.033*u,7);
 jorro(f,areia,rastro.map(([x,y,z])=>[x,y,z+.054]),u=>.008+.027*sin(PI*u),6);
 jorro(f,luz,rastro.slice(1,12).map(([x,y,z])=>[x-.046,y+.057,z+.016]),u=>.004+.022*sin(PI*u),5);
 // A espuma enrola em mechas de perfis desiguais, com fios que se desprendem.
 for(let i=0;i<9;i++){
   const x=-.612+i*.146,hi=1.989+.089*sin(i*1.114)-x*x*.315+x*.146,fr=.483+.086*cos(i*1.71)-x*x*.423;
   const p=[[x-.189,hi-.215,-.185],[x-.143,hi,.128],[x-.049,hi+.038,.317],
     [x+.059,hi-.094,fr],[x+.121,hi-.256,fr+.126],[x+.105,hi-.342-.149*(i%3),fr+.156]];
   jorro(f,i%3?cal:nacar,p,[.028,.126,.159,.136,.088,.008],7);
   jorro(f,sal,p.slice(1).map(([x,y,z],j)=>[x,y+.115-.024*j,z+.041+.007*j]),[.021,.086,.1,.051,.004],6);
   if(i%2)gota(f,sal,x+.14,hi-.721,fr+.174,.037,.086,.036,.092);
 }
 for(const v of lados){
   f.osso(v<0?3:4);
   voluta(f);
   f.osso(v<0?5:6);
   jorro(f,nacar,[[.169*v,1.392,-.266],[.368*v,1.856,-.232],[.576*v,2.062,-.141],[.809*v,2.204,.075],[.86*v,2.111,.251]],
    [.026,.129,.087,.042,.004],6);
   jorro(f,sal,[[.284*v,1.514,-.315],[.528*v,1.911,-.29],[.786*v,2.009,-.126],[.908*v,1.976,.088]],
    [.006,.066,.066,.007],5);
   for(let i=0;i<5;i++){
     const x=(.273+.18*i)*v;
     gota(f,i%2?cal:sal,x,2.116+.179*cos(i+v)-.04*i,.217+.239*sin(i+v),.046,.128-.012*i,.042,.57,.16,-v*.528);
   }
 }
 for(let i=0;i<6;i++){
   f.osso(7+i);
   jorro(f,i%2?nacar:cal,[[0,.041,-.026],[.026,.138,0],[-.005,.26,.056],[-.054,.305,.157],[-.066,.253,.208]],
      [.026,.097,.072,.036,.006],5);
   gota(f,sal,-.014,.394,.152,.032,.059,.032,.479);
 }
 // Uma língua mais densa recebe o jato do emissor existente (osso 13, y=.95).
 f.osso(13).lofa([[.001,.067,.09],[.41,.113,.17],[.722,.151,.156],[.9,.136,.112],[.978,.074,.071]],8,perfil(verde,turq,cal,nacar));
 // A borda esquerda se desfaz em espuma sobre a tábua. A direita
 // continua a subir. A diagonal permanece legível de frente e de costas.
 f.osso(1);
 const transborda=[[.434,1.986,.261],[.063,1.989,.396],[-.31,1.868,.472],[-.661,1.597,.407],[-.782,1.117,.363],[-.82,.661,.324],[-.901,.337,.309],[-1.106,.113,.286]];
 jorro(f,cal,transborda,[.011,.139,.231,.177,.188,.127,.098,.041],7);
 jorro(f,nacar,transborda.map(([x,y,z],i)=>[x-.073,y+.046,z+.104]),[.006,.083,.124,.146,.128,.113,.072,.008],7);
 jorro(f,sal,transborda.map(([x,y,z],i)=>[x-.115,y+.082,z+.141]),[.007,.033,.066,.092,.051,.076,.042,.006],6);
 for(let i=0;i<7;i++){
    const [x,y,z]=transborda[i+1];
    gota(f,i%2?sal:nacar,x-.193,y+.071,z+.121,.061,.139,.071,-.261,.116,-.51);
 }
 for(let i=0;i<f.p.length;i+=3){
    const j=f.a[i*4/3];
    if(j!==1&&j!==5&&j!==6)continue;
    const x=f.p[i],y=f.p[i+1];
    const grau=lim(1+.41*x,.524,1.119),a=.264*y,b=.41*y;
    f.p[i]=x+a-.175;f.p[i+1]=grau*y;
    const nx=f.n[i],ny=f.n[i+1],nz=f.n[i+2];
    const X=grau*nx-b*ny,Y=ny-nx*.264,Z=nz*(grau-.264*b);
    const L=Math.hypot(X,Y,Z);
    f.n[i]=X/L;f.n[i+1]=Y/L;f.n[i+2]=Z/L;
 }
 return f;
}
class Crista extends Aparo{

 escreve(D,o,x,y,z,yaw,k,e,t){
    this.quad=!e.of&&!e.q;
    const b=B.MARE30?.get(e),lei=b?.lei?.a,tempo=lei?.tempo??0,fase=tempo%10;
    const id=e.g?.id,faixas=id==='valvula',alinha=e.est==='carrega'||e.est==='sopra';
    if(alinha&&e.aviso&&faixas)this.faixa={yaw:e.aviso.yaw,passo:e.aviso.passoF,desl:e.aviso.desl};
    const T=b?.t??t;
    const {u,g,r,q,v,w,dor,cai,vira,baixa}=this.raiz(D,o,x,y,z,yaw,k,e,T);
    const solta=e.est==='bate'||e.est==='sopra',carga=e.est==='carrega'?e.t/e.g.carga:0;
    const reage=e.est==='tonto'||e.est==='quebrado',fim=e.est==='cai'||e.est==='caido';
    const estoura=fim?su(e.t/.47):e.est==='quebrado'?su(e.t/.233)*.71:dor*.559;
    const jato=id==='mangueira'&&solta?1:0,onda=solta?1:su((carga-.498)/.495);
    const mare=lei?.bloq?su((fase-6)/1.42)*(1-su((fase-8.55)/1.45)):0;
    const pulso=e.est==='recupera'?1-su(e.t/.372):solta?1:su((carga-.015)/.916);
    const carrega=su((carga-.078)/.679)*(1-g);
    const ataque=reage?0:u*g*(jato||1-r);
    const trilha=faixas&&this.faixa,larg=trilha?(trilha.passo||7.4)/7.4:1;
    const abre=faixas?(onda+.318*carrega)*larg:0,atinge=id==='chave'?1:0;
    const volta=trilha?Math.atan2(sin(trilha.yaw-yaw),cos(trilha.yaw-yaw))*u:0;
    const ang=volta+atinge*(-1.019*carrega+.537*ataque)+.084*vira;
    const inclinacao=(.027*sin(T*3.73)+.081*v-.126*carrega+(.478-.221*atinge)*ataque-.202*dor)*(1-estoura);
    const h=(.947+.036*w+.01*baixa+.068*mare+.13*carrega-.242*ataque-.064*v-.111*jato)*(1-.96*estoura);
    const l=.969+.034*cos(T*4.3)+.206*estoura+.379*abre+.233*ataque-.115*carrega;
    const espalha=(1+.171*estoura+.106*mare+.12*ataque);
    junta(D,o,0,15,0,0,0,0,0,0,espalha,(1-.888*estoura)*(.923+.127*sin(T*4.6)),espalha);
    // Inclina a coluna sem tombar o pé da água. Em qualquer orientação
    // o eixo vertical conserva o desnível em relação ao plano do convés.
    const inclina=(i,x,y,z,a,b,sX,sY,sZ)=>{
      junta(D,o,i,15,x,y,z,a,0,0,sX,sY,sZ);
      for(let j=0;j<12;j+=4)D[o+12*i+j+1]+=D[o+12*i+j+2]*sY*b/sZ;
    };
    inclina(1,0,.064*h,0,ang,inclinacao,l,h,1+.126*ataque);
    junta(D,o,2,1,.006,1.164,-.174);
    for(const s of lados){
      const fluxo=trilha?sin((trilha.desl||0)/trilha.passo*TAU+s*PI/2):0;
      const A=(s<0?.288:.739)+.129*sin(T*4.31+s)+.267*carrega;
      inclina(s<0?3:4,s*(.467+.204*abre),.041*h,.108,ang+s*(.559+.512*abre),inclinacao+.112*ataque,
        l,h*(A+.197*fluxo*abre),1+.527*ataque);
      junta(D,o,s<0?5:6,1,0,0,0,.056*sin(T*6.31+s),.073*sin(T*3.71+s),s*.061*cos(T*3.7+s),1+.166*pulso,1+.048*sin(T*4+s),1);
    }
    for(let i=0;i<6;i++){
      const a=i*TAU/6+.228*sin(T*3.53+i),R=(.558+.064*sin(i+T*4.28))*espalha;
      const c=1+.447*sin(T*6.47+i*2.41)+.616*ataque;
      junta(D,o,7+i,15,sin(a)*R,.04*h,cos(a)*R,a,0,0,1,c*h,1);
    }
    junta(D,o,13,1,-.163,.817,-.047,0,H+.117-.312*jato,0,.884+.432*pulso,.072+.142*pulso+.873*jato,.816+.682*pulso);
 }
}
papel('chefe',Crista,1,2.67,.156,onda);
TIPOS.x30_chefe.m.ret=5.681;

// Filete da crista. A espuma da baía continua ligando a borda ao pé da onda.
// A curva parte da língua animada e toca a ponta do arco, inclusive na rampa.
if(B.TOM?.x30&&window.THREE){
 const T=window.THREE,tom=B.TOM.x30,{entra,oficial,solto}=tom;
 const passos=16,lados=8,total=(passos+1)*lados;
 function filete(cen){
   const geo=new T.BufferGeometry(),indices=[];
   for(const nome of ['position','color']){
     geo.setAttribute(nome,new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage));
   }
   for(let i=0;i<passos;i++)for(let j=0;j<lados;j++){
     const a=i*lados+j,b=i*lados+(j+1)%lados;
     indices.push(a,a+lados,b,b,a+lados,b+lados);
   }
   geo.setIndex(indices);
   const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.94,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
   const m=new T.Mesh(geo,mat);
   m.name='Sal na crista';m.visible=false;m.renderOrder=9;
   geo.boundingSphere=new T.Sphere();
   cen.g.add(m);
   return m;
 }
 tom.entra=function(p,P){
   entra.call(this,p,P);
   if(P.andar===2)p.cen.jorroCrista=filete(p.cen);
 };
 tom.oficial=function(p,b,e,q,dt){
   const m=p.cen.jorroCrista,v=e.aviso;
   if(!m||e.tipo!=='x30_chefe'||e.est!=='sopra'||e.g.id!=='mangueira'||!v)return oficial.call(this,p,b,e,q,dt);
   if(q.o<0)return;
   p.cam.treme(.12);
   // No instante de armar, o arco ainda está no meio. A varredura começa no próximo passo.
   const A=q.b.ponto(p.el.dados,13,0,.95,0),t=e.t;
   const S=sin(v.yaw),C=cos(v.yaw),R=v.raio-.06;
   p.img.clareia(A[0]+S*3.52,A[1]+.64,A[2]+C*3.52,0x8ef2dc,51,4.21);
   if(t<=0)return;
   const X=v.x+R*S,Z=v.z+R*C,Y=b.P.altura(X,Z)+.18;
   const pos=m.geometry.attributes.position,c=m.geometry.attributes.color;
   const pulso=su((e.tq/e.g.tique-.69)/.31);
   for(let i=0;i<=passos;i++){
     const u=i/passos,x=A[0]+(X-A[0])*u,z=A[2]+(Z-A[2])*u;
     const h=b.P.altura(x,z),a=sin(PI*u),onda=sin(24*u-32*t);
     const y=Math.max(h+.279,A[1]+(Y-A[1])*u+.542*a);
     const r=.074+.062*a+.062*u+.037*onda+.031*pulso;
     for(let j=0;j<lados;j++){
       const g=2*PI*j/lados+5.53*u+.246*onda-4.83*t;
       const largura=r*(1+.173*sin(2*g+u*13-17*t)),l=largura*cos(g);
       const k=i*lados+j,espuma=j%4===0?1:j%2?.05:.37;
       const luz=.73+.34*onda+.21*pulso;
       pos.setXYZ(k,x+C*l,y+largura*sin(g),z-S*l);
       c.setXYZ(k,(.012+1.42*espuma)*luz,(.39+1.06*espuma)*luz,(.48+.74*espuma)*luz);
     }
     if(i%2===0&&dt>0&&Math.random()<Math.min(1,dt*29)){
       const abrir=(Math.random()-.5)*(.22+u),sal=i%4===0;
       p.ef.p(sal?4:3,x+C*abrir,y+.013,z-S*abrir,7*S,Math.random()*2.31-.2,7*C,
          sal?.232:.136,sal?.081:.279,sal?'c6fce7':'51ddcf',10,.61,h,1.41);
     }
   }
   pos.needsUpdate=c.needsUpdate=true;
   // A ponta ainda pode cruzar a tela quando a crista já saiu do enquadramento.
   const esfera=m.geometry.boundingSphere;
   esfera.center.set((A[0]+X)*.5,(A[1]+Y)*.5,(A[2]+Z)*.5);
   esfera.radius=.5*Math.hypot(X-A[0],Y-A[1],Z-A[2])+1.25;
   m.visible=true;m.quadro=p.nq;
   // Levantar a espuma em direção à crista. A água que cai no fim não cria outra faixa.
   for(const lado of [-1,1])if(Math.random()<dt*29){
     const v=lado*(.94+Math.random()*2.14);
     p.ef.p(4,X,Y,Z,v*C-.7*S,1.4+Math.random()*1.83,-v*S-.7*C,.32,.122,'e6ffe9',13,.8,Y-.18,1.48);
     p.ef.p(3,X,Y,Z,v*C,.46,-v*S,.162,.368,'70e8eb',3,.4,Y-.18,1);
   }
   // Ler o índice do próprio golpe. A pausa de impacto pode repetir o mesmo tempo.
   if(e.nq>0&&(m.aviso!==v||m.indice!==e.nq)){
     m.aviso=v;m.indice=e.nq;
     p.ef.jato(4,11,X,Y,Z,{v0:1.48,v1:4.35,sobe:2.01,t0:.17,t1:.361,s0:.053,s1:.134,cor:['a8e963','73ede6','e6ffe9'],g:11,chao:Y-.18});
   }
 };
 tom.solto=function(p,b,h,dt){
   const m=p.cen.jorroCrista;
   if(m&&m.quadro!==p.nq){
     m.visible=false;
     // Não repetir um pulso que ocorreu enquanto o palco ocultava o inimigo.
     const e=b.P.salas.at(-1).ofi;
     m.aviso=e?.aviso;m.indice=e?.nq;
   }
   solto.call(this,p,b,h,dt);
 };
}

// Os Afogados conservam o tricórnio, o facão, a lâmpada e o trançado de X06.
// A crosta clara morde a barra encharcada, o casco das botas e a aba do chapéu.
function afogado(k){
 const pele={
  t0:['7cc8ba','175765','1e556b','e55a25','66d1ac','fff199','163242','eae6bb'],
  t3:['78b5cf','2c405f','673353','f29036','8fd5dd','76faf3','271936','f6ba70'],
  o1:['93dfcf','1b6260','13303b','ffaf2e','08b98d','a4fff1','202031','ffba48']
 }[k];
 const f=TIPOS.x06_t0.fazPele(pele);
 pintar(f,{'a6aa71':k==='o1'?'ace4d1':'80b9aa','6898b4':'76c1bc','6d4041':'60403b','bbc687':'d3dfb9','186453':'227268','45323b':'2b3036','266582':'19485b'});
 for(let i=0;i<f.p.length;i+=9){
    const j=f.a[i*4/3],y=(f.p[i+1]+f.p[i+4]+f.p[i+7])/3;
    const borda=j===2&&y>.309&&y<.38||[9,12].includes(j)&&y<-.057||j===1&&y<-.117;
    if(!borda||f.a[i*4/3+1]>.43||f.a[i*4/3+2])continue;
    const m=.169+.146*sin(i*1.313)**2;
    for(let u=i;u<i+9;u++)f.c[u]+=m*([.487,.864,.849][u%3]-f.c[u]);
 }
 return f;
}
// Postura compartilhada pelos dois marinheiros. O giro, a passada e o ombro
// leem a animação da ficha. O tornozelo em apoio permanece plano na madeira.
const mede=TIPOS.band.m;
function marinheiro(D,o,leitura,corpo,pre,bat,zq,torce,inclina){
 const {a,v,w,dor,cai,baixa}=leitura;
 const q=mede.c+mede.n+mede.p-.065+.014*w+.012*sin(2*a)*v-.111*pre-.037*bat-.237*cai-.081*dor+.063*baixa;
 junta(D,o,0,15,0,q,zq,torce*.36);
 junta(D,o,1,15,0,q+mede.w,zq,torce,inclina,.054*w+.067*v*sin(a));
 const c=ponto(D,o,1,0,mede.k+.01,0);
 junta(D,o,2,15,...c,.153*torce,inclina*.437+.414*cai-.071*pre+.017*w,corpo?.061:-.044);
 for(const s of lados){
   const i=s<0?7:10;
   const z=(.079+.082*pre+.133*bat)*-s+.241*sin(a)*v*s+.621*zq;
   const pe=[s*(.166+.026*pre),mede.p+.001+.184*v*Math.max(0,s*cos(a)),z];
   const joelho=[s*(.19+.034*pre),q*.481+.048+.443*pe[1],.448*z+zq*.421+.163+.084*pre+.119*cai];
   const quadril=ponto(D,o,0,(mede.q+.026)*s,-.01,0);
   elo(D,o,i,15,quadril,joelho,mede.c);elo(D,o,i+1,15,joelho,pe,mede.n);
   junta(D,o,i+2,15,...pe,.136*s);
 }
}
function braco(D,o,s,cotovelo,mao,yaw,ang,torce=0){
 const i=s<0?3:5,p=ponto(D,o,1,mede.o*s,mede.k*.83,0);
 elo(D,o,i,15,p,cotovelo,mede.b);elo(D,o,i+1,15,cotovelo,mao,mede.a+.05);
 junta(D,o,s<0?13:14,15,...mao,yaw,ang,torce);
}
class Afogado extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const L=this.raiz(D,o,x,y,z,yaw,k,e,t),{q,r,u,g,v,w,a,dor,cai,vira,inclina}=L;
   const tiro=this.tipo==='x30_t3',cabo=this.tipo==='x30_o1',p=e.g?.id;
   const salta=cabo&&p==='cirandar'&&e.est==='sopra';
   const m=this.m.esc*k;
   const bate=cabo?u*g*(1-r):u*(1-su((q-.033)/.188))*(q<0?(.443-.179*lim((1.5-(e.alvo?Math.hypot(e.x-e.alvo.x,e.z-e.alvo.z):1.5))/.61,0,1))*g:1);
   const car=u*(1-g),pre=u*(1-r),lento=sin(a)*v;
   const disparo=tiro?(e.est==='carrega'?su(e.t/(e.dur*.71)):e.est==='recupera'?1-su((e.t-.077)/.243):0):0;
   const d=distancia(e,m,.107),perto=lim((1.603-d)/.732,0,1);
   const torce=.169*vira-.191*lento+.389*car-.639*bate+.387*disparo;
   const zq=.214*bate-.101*car-.097*dor-.299*perto*pre;
   marinheiro(D,o,L,true,car,bate,zq,torce,lim(.068+.044*w+.133*v+.14*inclina+.084*car+.144*bate+.289*cai-.208*dor,-.239,.454));
   const golpe=tiro?0:salta?.293:bate;
   // A postura alta de perto transforma a estocada em um corte descendente.
   const alpha=.603+.14*perto,beta=1.878+.312*perto;
   const C=cos(alpha),S=sin(alpha),U=sin(beta),V=cos(beta);
   const X=.91*S*U-.161*C,Y=.91*V,Z=.91*C*U+.161*S;
   const frente=cabo?.769:d-Z;
   const mao=[
    (-.462-.19*car+.039*lento)*(1-golpe)-golpe*X,
    (.804+.132*lento+.053*w+.463*car+.133*disparo-.143*cai)*(1-golpe)+golpe*(1.049-Y),
    (zq+.334-.17*lento+.072*car-.386*disparo)*(1-golpe)+golpe*frente
   ];
   const ang=(-.698+.153*lento-.379*car)*(1-golpe)+golpe*alpha;
   const eleva=(.756+.072*lento-.561*car+.163*disparo+.381*cai)*(1-golpe)+golpe*beta;
   if(salta)mao[2]=.438;
   braco(D,o,-1,[-.437-.119*car,.968-.097*car+.232*golpe-.204*cai,zq-.086-.176*lento+.284*golpe],mao,ang,eleva);
   const livre=[(.411+.046*w+.123*pre)*(1-disparo),(.819-.083*lento+.268*pre-.166*cai)*(1-disparo)+disparo*1.35/m,
    (zq+.342+.139*lento+.178*car-.202*golpe)*(1-disparo)+disparo*.7/m];
   braco(D,o,1,[.409+.122*pre,.941+.136*pre-.187*cai,zq-.114+.152*lento+.562*disparo],livre,.02,.767);
 }
}
for(const [id,k] of [['t0',.812],['t3',1],['o1',1.145]])anima(id,Afogado,k,1.078,.064,()=>afogado(id),'x06_t0');

// Os lascados. Uma viseira de latão, casaco naval curto, franja de moedas
// e uma rodela de leme. A ferramenta é o bicheiro de pesca com farpa de içar.
const ouro=['ffcb50',.62,.104],bronze=['ac5825',.52],latao=['dc822c',.55],
  cordame=['d79b61'],aco=['849eb7',.73],fio=['b0eced',.63,.162],
  ferrugem=['5d3342',.48],ferro=['323349',.53],sombra=['161422'],correia=['5c2e26'],piche=['291f2f'];
const disco=(f,x,y,z,r,t,n,c)=>f.em(x,y,z,H).cor(...c).lofa([[-t/2,r],[t/2,r]],n).sai();
function rosto(f,pele,pano,forro,cabelo){
 f.osso(2).cor(...pele).lofa([[-.018,.101,.122,0,.031],[.065,.147,.149,0,.042],[.135,.183,.161,0,.021],
   [.227,.177,.161],[.279,.147,.137],[.314,.072,.087]],10,{e:3.18});
 // O lenço cobre o alto da testa. Duas pontas apontam para o ombro esquerdo.
 f.em(0,.202,-.012,.075,.19,.137);
 f.cor(...pano).lofa([[-.004,.193,.194],[.063,.212,.202],[.102,.202,.191],[.171,.148,.145,-.017,-.035],[.206,.082,.069,-.056,-.071]],11,{e:2.61});
 f.cor(...forro).lofa([[.011,.199,.201],[.042,.219,.211]],11,{t0:0,t1:0});
 f.cor(...ouro).lofa([[.038,.221,.214],[.054,.218,.213]],11,{t0:0,t1:0});
 f.em(.089,.063,-.158,-.11,.21).cor(...pano).bola(.091,.086,.082,6,4).sai();
 jorro(f,pano,[[.086,.051,-.168],[.179,.095,-.276],[.281,.043,-.366],[.324,-.041,-.443],[.367,-.056,-.526]],[.029,.067,.058,.06,.009],5,.42);
 jorro(f,forro,[[.101,.043,-.143],[.189,.006,-.246],[.218,-.079,-.331],[.236,-.131,-.466]],[.041,.053,.058,.009],5,.41);
 f.sai();
 for(const s of lados){
   f.em(.174*s,.117,.009,0,s*.55).cor(...pele).bola(.037,.067,.046,6,4).sai();
   f.em(.19*s,.038,.027,.041,s*.43,.1);
   jorro(f,ouro,Array.from({length:9},(_,i)=>[.033*cos(i*PI/4),.051*sin(i*PI/4),.002*(i-4)]),.009,5);
   f.sai();
   f.em(.153*s,.129,.08,0,.41*s,-.09*s).cor(...cabelo).lofa([[-.09,.016,.024],[-.024,.026,.034],[.119,.029,.043]],6).sai();
   f.em(.078*s,.139,.174,0,.221*s,.123*s);
   if(s>0){
     placa(f,piche,0,.002,0,[[-.072,.029],[.061,.042],[.057,-.023],[-.021,-.038],[-.066,-.018]],.021);
     placa(f,['ffdfab'],0,.001,.009,[[-.055,.018],[.051,.03],[.043,-.017],[-.036,-.021]],.013);
     disco(f,-.014,.002,.019,.022,.011,7,sombra);
     disco(f,-.017,.009,.03,.006,.006,5,['fff6bc',0,.61]);
     f.em(-.003,.039,.02,0,0,.112).cor(...cabelo).caixa(.164,.037,.028,.004,.736,.88).sai();
   }else{
     placa(f,piche,0,-.004,.011,[[-.071,.05],[.055,.052],[.078,-.018],[.038,-.066],[-.039,-.061],[-.072,-.014]],.049,.17);
     placa(f,latao,0,-.01,.039,los(.034,.044),.009);
     placa(f,ouro,0,-.006,.044,los(.017,.036),.008);
   }
   f.sai();
 }
 jorro(f,piche,[[-.178,.128,.08],[-.137,.144,.171],[-.019,.188,.187],[.059,.234,.174]],[.016,.018,.014,.013]);
 f.em(.002,.088,.197,-.115).cor(...pele).lofa([[-.017,.034,.021],[.008,.046,.037],[.079,.013,.014,0,-.019]],6).sai();
 // Bigode e barba dividida. Cada trança termina em um aro de metal.
 f.cor(...cabelo).lofa([[-.061,.09,.071,0,.151],[.012,.14,.096,0,.121],[.079,.156,.111,0,.079]],9,{e:2.84});
 placa(f,['fff5d5'],.002,.034,.221,[[-.069,.007],[.069,.003],[.049,-.018],[-.057,-.015]],.009);
 for(const s of lados){
    jorro(f,cabelo,[[.009*s,.072,.217],[.063*s,.069,.213],[.113*s,.046,.188],[.159*s,.064,.174],[.194*s,.107,.139]],
      [.015,.035,.029,.019,.003],6,.715);
    f.em(.046*s,-.006,.167,-.329,0,s*.067);
    f.lofa([[-.162,.008],[-.104,.04],[-.089,.043],[-.068,.06],[.005,.066]],6,perfil(cabelo,ouro,cabelo,cabelo));
    f.sai();
 }
}
function bicheiro(f){
 f.osso(13).cor(...correia).lofa([[-.286,.025],[-.261,.043],[-.219,.036],[.141,.041],[.894,.027],[1.292,.039]],7);
 for(const h of [-.273,-.151,.129,.918,1.197]){
   f.cor(...latao).lofa([[h-.028,.044],[h-.018,.048],[h+.029,.046]],8);
 }
 f.cor(...ferro).lofa([[.944,.044],[1.074,.078],[1.218,.061],[1.284,.051]],8);
 f.cor(...ouro).lofa([[1.114,.081],[1.151,.077]],8);
 // A farpa dá para trás e a ponta longa faz a estocada.
 const gancho=[[.026,1.213],[.141,1.193],[.233,1.122],[.24,.928],[.189,.996],[.133,1.072],[.033,1.08]];
 f.cor(...aco).chapa(gancho,.051,.16);
 jorro(f,fio,[[.043,1.198,.022],[.147,1.181,.022],[.223,1.113,.021],[.241,.925,.013]],[.003,.016,.018,.004],5);
 f.cor(...aco).fio([[1.184,-.047,.045,.061],[1.343,-.124,.093,.065],[1.512,-.077,.038,.048],[1.781,-.004,.004,.006]]);
 f.cor(...fio).fio([[1.263,-.093,-.071,.029],[1.314,-.19,-.096,.037],[1.489,-.101,-.063,.031],[1.777,-.008,.002,.006]]);
 f.cor(...ouro).fio([[1.245,-.026,.023,.064],[1.364,-.042,.012,.086],[1.58,-.026,-.014,.043]]);
 f.cor(...piche).lofa([[.213,.041],[.621,.039]],7);
 for(let i=0;i<4;i++)f.em(0,.215+i*.109,0,.098).cor(...cordame).lofa([[0,.042],[.033,.045]],7).sai();
}
function gangue(k){
 const [rostoCor,cor,corB,barba,colete]={
    t1:['bc653f','d53824','70203b','301725','28455c'],
    t4:['965338','1c938e','144055','291a27','73213b'],
    o2:['db8550','ec9723','ac2d24','332331','221a3e']
 }[k];
 const f=new Forma(3091),pele=[rostoCor],pano=[cor],forro=[corB],cabelo=[barba],veste=[colete];
 const {tronco,pernas,bracos}=B.PECAS;
 tronco(f,mede,{larg:1.108,roupa:pele,quadril:piche});
 pernas(f,mede,{larg:1.09,largo:1,calca:veste,canela:correia,bota:piche,sola:'100d1c'});
 bracos(f,mede,{larg:1.304,manga:pele,ante:pele,mao:correia});
 f.osso(1).cor(...veste).manto([[.463,.202,.138],[.347,.267,.187],[.127,.211,.163],[-.026,.222,.177]],.51,5.772,12,{dentro:corB});
 for(const s of lados){
    f.em(0,0,0,0,s*.347);
    placa(f,veste,s*.099,.23,.152,[[s*.01,.201],[s*.117,.109],[s*.081,-.194],[-s*.106,-.228],[-s*.013,.009]],.056,.125);
    jorro(f,ouro,[[s*.11,.419,.169],[s*.149,.331,.193],[s*.016,.13,.178],[-.002*s,.051,.171]],[.012,.018,.011,.013]);
    f.sai();
 }
 jorro(f,cordame,[[-.121,.429,.118],[-.103,.371,.164],[.035,.248,.199],[.128,.401,.141]],[.009,.011,.013,.012]);
 for(let i=0;i<5;i++){
   const y=.26+.021*Math.abs(i-2),x=.019+(i-2)*.026;
   f.em(x,y,.198).cor(i===2?'8de2d0':'ffecb5',.24,.12).bola(.015,i===2?.042:.021,.018,5,3).sai();
 }
 // O cinto prende a paga dos cobradores.
 f.osso(0).cor(...pano).lofa([[-.087,.216,.172],[.045,.236,.171],[.118,.202,.161]],11,{e:2.68});
 f.em(0,.008,0,0,0,.124).cor(...piche).lofa([[-.039,.226,.183],[.041,.241,.181]],11,{e:2.37}).sai();
 jorro(f,latao,[[-.211,.014,.05],[-.157,-.071,.152],[-.079,-.128,.194],[.046,-.094,.188],[.166,.023,.141]],[.009,.013,.015,.011,.016]);
 for(let i=0;i<6;i++){
    const x=i*.052-.156,y=-.128+4.236*(x+.051)**2;
    disco(f,x,y,.183-.891*x*x,.038,.019,8,ouro);
 }
 disco(f,.089,.01,.189,.064,.024,10,latao);
 placa(f,ouro,.089,.01,.209,los(.034,.049),.021);
 f.em(.002,.038,-.182,0,0,-.133).cor(...correia).caixa(.219,.179,.094,.02).sai();
 disco(f,.0,.036,-.236,.042,.013,8,ouro);
 for(const s of lados){
    const i=s<0?3:5;
    f.osso(i).lofa([[-.161,.109],[-.126,.128],[-.018,.139],[.057,.127],[.087,.093]],
       8,perfil(ouro,forro,pano,pano));
    f.osso(i+1).lofa([[-.241,.077],[-.201,.085],[-.117,.091],[-.078,.094]],8,perfil(ouro,piche,latao));
    f.osso(i===3?8:11).lofa([[-.305,.075],[-.174,.082],[-.149,.102],[-.099,.111]],8,perfil(piche,ouro,correia));
 }
 // Rodela de leme, em tabuado escuro. Os raios de latão apontam a direção protegida.
 f.osso(14).em(0,0,.067,H);
 f.lofa([[-.039,.182],[-.013,.28],[.023,.302],[.062,.26],[.084,.237]],12,perfil(correia,bronze,ouro,veste));
 f.sai();
 for(let i=0;i<8;i++){
   f.em(0,0,.151,0,0,i*PI/4);
   placa(f,i%2?latao:ouro,0,.136,.003,[[-.021,-.064],[0,.092],[.027,-.061]],.031,.092);
   f.sai();
 }
 disco(f,0,0,.176,.092,.073,10,bronze);
 disco(f,0,0,.217,.068,.028,10,ouro);
 rosto(f,pele,pano,forro,cabelo);bicheiro(f);
 return f;
}

class Cobrador extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const L=this.raiz(D,o,x,y,z,yaw,k,e,t),{q,r,u,g,v,w,a,dor,cai,vira,inclina}=L;
   const oficial=this.tipo==='x30_o2',guarda=this.tipo==='x30_t4',id=e.g?.id;
   const c=oficial?u*(1-g):u*(1-.29*g),sinal=oficial?u*g*(1-r):u*(1-su((q-.037)/.213))*(q<0?.519*g:1);
   const ida=sin(a)*v,volta=cos(a)*v;
   const d=oficial?2.549:distancia(e,k*this.m.esc,.108);
   const curto=lim((2.341-d)/1.313,0,1);
   const zq=.213*sinal-.451*curto*sinal-.169*su((curto-.82)/.18)*sinal-.107*c-.063*dor;
   const giro=lim(.186*vira+.19*ida-.29*c+.424*sinal-.833*curto*sinal,-.654,.519);
   marinheiro(D,o,L,false,c,sinal,zq,giro,lim(.027+.034*w+.134*v+.14*inclina+.19*c+.168*sinal+.273*cai-.179*dor,-.21,.499));
   // Quando o adversário se aproxima, o cotovelo recolhe para trás do cinto.
   // A pega se mantém e a lâmina encontra a roupa sem cruzar o eixo do corpo.
   const R=1.781,rx=.439+.28*curto,ry=.012+.249*curto,rz=Math.sqrt(R*R-rx*rx-ry*ry);
   const F=sinal,V=1-F,P=oficial&&id==='chuvisco'?.18:c;
   const mexe=oficial?(id==='meia'||id==='meia2'?(id==='meia'?-1:1)*.683*(1-2*g):id==='garra'?-.46:0):0;
   const mao=[(-.49-.119*P-.032*ida-.078*dor)*V-rx*F,
      (.951+.071*w+.044*volta+.316*c-.253*cai)*V+(1.068+ry)*F,
      (.321+.163*ida-.361*c-.267*curto*c)*V+(d-rz)*F];
   const elevacao=(.317+.078*w+.144*ida+.182*P-.156*cai)*V+Math.acos(-ry/R)*F;
   const alfa=(-.638-.41*c-.268*cai)*V+Math.atan2(rx,rz)*F+mexe*u;
   const ombro=ponto(D,o,1,-mede.o,mede.k*.83,0);
   const meio=ombro.map((x,i)=>(x+mao[i])/2);
   const cotovelo=[meio[0]-.114-.064*c,meio[1]-.133+.088*F,meio[2]-.158+.174*F];
   braco(D,o,-1,cotovelo,mao,alfa,elevacao,0);
   const ds=guarda?1:0;
   const esquerda=[.391-.149*ds+.221*F+.104*c,.966+.106*ds-.079*ida+.108*c-.167*cai,
     .416+.057*ds-.089*ida+.171*c-.114*F+.283*zq-.174*ds*curto*(.187+.813*Math.max(F,c))];
   braco(D,o,1,[.474+.113*c,.927-.219*cai,.03+.167*c-.131*ida+zq],esquerda,.335-.207*ds+.629*F,-.189+.07*w,-.159);
 }
}
for(const [id,k] of [['t1',1],['t4',1.026],['o2',1.116]])anima(id,Cobrador,k,1.076,.054,()=>gangue(id),id==='t1'?null:'x30_t1');

// A escultura visível no canal é a mesma de BT.TUBARAO30.montar.
// O molde corpo() entra diretamente no lote de instâncias do palco.
// Nove pivôs amostram a curva usada pela passagem da barbatana na baía.
const secao=[-3.691,-2.718,-2.087,-1.471,-.722,.011,.687,1.491,2.626];
function recifeiro(k){
 const f=new Forma(30726),canal=B.TUBARAO30;
 const t=k==='t2'?canal.pele:k==='t5'?
    {dorso:'2b2857',lado:'3c456d',flanco:'827db0',barriga:'ece0ce',cauda:'343566',linha:'edaa80',olho:'ff9f2b'}:
    {dorso:'103944',lado:'156564',flanco:'2a8c8f',barriga:'e1eada',cauda:'134753',linha:'ffd98e',olho:'ff6c1d'};
 canal.corpo(f,t);
 for(let i=0;i<f.p.length;i+=3){
   const z=f.p[i+2];
   let j=0;
   while(j<secao.length-1&&z>(secao[j]+secao[j+1])*.5)j++;
   f.a[i*4/3]=5+j;
 }
 // A água curva abre debaixo do peito. A espuma branca se solta atrás
 // de cada nadadeira peitoral, deixando à vista a linha da barriga.
 praia(f,0,1.131,1.187,3.015);
 f.osso(1);
 f.lofa([[.093,.726,2.38,0,-.15],[.462,.872,2.23,0,-.116],[.756,.827,1.993,0,.363],[.864,.611,1.808,0,.375],[.991,.268,1.441,0,.216]],14,perfil(fundo,rio,verde,turq));
 for(const v of lados){
   f.osso(v<0?3:4);
   const a=[[v*.187,.169,2.91],[v*.557,.541,2.524],[v*.826,.735,1.539],[v*.859,.584,.627],[v*1.225,.569,-.378],[v*1.427,.716,-1.069],[v*1.541,.823,-1.84],[v*1.484,.753,-2.471]];
   jorro(f,cal,a,[.069,.153,.186,.254,.257,.203,.123,.011],7);
   jorro(f,nacar,a.map(([x,y,z],i)=>[x+v*.076,y+.101,z-.084*i]),[.036,.086,.118,.201,.178,.124,.081,.013],6);
   for(let i=0;i<4;i++){
      const x=.611+i*.259,z=1.979-i*1.233,h=.548+.117*sin(i+.71*v);
      jorro(f,cal,[[v*x,h-.265,z+.683],[v*(x+.082),h,z],[v*(x+.264),h+.344,z-.367],[v*(x+.279),h+.38,z-.622],[v*(x+.248),h+.289,z-.881]],
        [.067,.219,.161,.074,.009],6);
      jorro(f,sal,[[v*(x+.147),h+.093,z],[v*(x+.271),h+.352,z-.304],[v*(x+.292),h+.453,z-.522],[v*(x+.298),h+.363,z-.814]],
        [.016,.115,.083,.011],5);
      gota(f,nacar,v*(x+.328),h+.642,z-.738,.05,.166,.051,-.866,0,-.201*v);
   }
 }
 return f;
}
class Recifeiro extends Aparo{
 escreve(D,o,x,y,z,yaw,k,e,t){
   const L=this.raiz(D,o,x,y,z,yaw,k,e,t),{q,r,u,g,v,w,a,dor,cai,vira,inclina}=L;
   const forte=this.tipo==='x30_t5',oficial=this.tipo==='x30_o3';
   this.quad=forte||(!e.of&&!e.q);
   const p=e.g?.id,corre=p==='atropela'&&e.est==='bate';
   const giro=p==='varre'?u*(1-r):0,tonel=p==='tonel'?u:0,pulso=p==='pancada'?u:0;
   const d=oficial?3.514:distancia(e,this.m.esc*k,.084);
   const chega=oficial?(corre?1:u*g*(1-r)):u*(1-su((q-.046)/.274))*(q<0?.411*g:1);
   const levanta=forte?su((this.P[7]-.68)/.851):0;
   const prepara=u*(1-g),pronto=lim((u+levanta)*.82,0,1);
   const ritmo=t*(5.83+1.381*Number(forte))+this.sem*16.24;
   const impulso=(.67+.41*v+.469*prepara+.312*chega+.164*levanta)*(1-.68*cai);
   const cauda=giro*(-.612+3.285*g);
   const bz=.062*sin(ritmo*.78)+.233*prepara+.217*pulso-.243*chega+.314*dor+.427*cai;
   const by=.022*sin(ritmo)+.042*inclina-.153*prepara+.143*tonel*g+.133*chega-.044*levanta+.085*cai;
   const bx=cauda+(.077*sin(ritmo+.216)+.045*vira)*(1-chega);
   const z0=-.356-.127*v;
   // A barbatana antecede a mordida. A crista cresce sob a barriga
   // durante a arrancada e recua com o focinho no fim do golpe.
   const recuo=(Math.min(z0,d-4.589)-z0)*(e.est==='carrega'&&!oficial?1:u)-.43*prepara;
   const desce=.109*cai+.106*dor;
   const H0=1.238+.083*w+.129*v+.121*pronto+.391*prepara+.313*chega+.377*levanta+.314*tonel-desce;
   const H=Math.max(H0,.866+Math.max(0,-3.817*by),.573+1.77*Math.abs(sin(bz))+.47*Math.abs(by));
   const avanco=(z0+recuo)*(1-chega)+(d-3.055*cos(by))*chega;
   junta(D,o,14,15,0,H,avanco,bx,by,bz);
   junta(D,o,2,14,0,-.093,this.quad&&!e.q&&!e.of?.995:2.059);
   // Derivada no centro de cada seção para corrigir também a normal.
   for(let i=0;i<9;i++){
      const Z=secao[i],delta=(3.061-Z)/7.025,A=impulso*(.033+.564*delta*delta),fase=ritmo+Z*1.234;
      const batida=A*sin(fase),dx=A*1.234*cos(fase)-impulso*.161*delta*sin(fase);
      const ang=Math.atan2(dx,1)*(i===8?1-chega:1);
      junta(D,o,i+5,14,batida*(i===8?1-chega:1)-sin(ang)*Z,0,Z*(1-cos(ang)),ang);
   }
   const h=H-.343;
   junta(D,o,0,15,0,0,avanco*.678,bx,0,0,1+.129*chega,h*.984,1+.113*v);
   junta(D,o,1,15,0,0,avanco,bx,0,0,1,h,1);
   for(const v of lados){
     const pul=1+.091*sin(ritmo+v*PI*.41)+.201*v*sin(bz);
     junta(D,o,v===1?4:3,15,.082*v,.031,avanco,bx,0,0,.971+.073*chega,h*pul,1);
   }
 }
}
for(const [id,k] of [['t2',.454],['t5',.676],['o3',.824]]){
 anima(id,Recifeiro,k,1.92,0,()=>recifeiro(id),id==='t2'?null:'x30_t2');
 TIPOS['x30_'+id].m.ret=7.86*k;
}

})(window.BT);
