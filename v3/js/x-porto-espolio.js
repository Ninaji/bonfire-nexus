// Porto Espólio • X05. PROPOSTA de adaptação ao combate. Atlas do Bonfire e
// planta porto-espolio. As três frentes do cais, o Anel das Pontes e a várzea
// acompanham a orientação sorteada da primeira travessia.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist}=B,{PECAS,torto}=B.KITC;
const {sin,cos,atan2,hypot,min,max,abs,floor,ceil,PI}=Math,TAU=2*PI,D=[-1,1];
const cal='ebd9b8',linho='f1e3bc',ferro='273844',cobre='b86837',aco='728d90',latao='eab354',
  carvalho='573731',tora='815136',cedro='ad6438',tabua='ba8954',telha='bb462b',granito='7d8486',
  verde='297464',marinho='154974',fita='1688d5',fosco='394453',canela='7b4b37',cera='b52126';
const bloco=(F,c,x,y,z,w,h,d,l=0,m=0)=>F.em(x,y,z).cor(c,m,l).caixa(w,h,d,0).sai();
const pau=(F,c,u,v,r,n=5,l=0)=>F.cor(c,0,l).curva([u,v],r,n);
const cabo=(F,u,v,h,r=.057,c='cc9c54')=>{
  const p=[];
  for(let i=0;i<=6;i++){const t=i/6;p.push([mist(u[0],v[0],t),mist(u[1],v[1],t)-h*4*t*(1-t),mist(u[2],v[2],t)]);}
  F.cor(c).curva(p,r,5);
};
const centro=(c,t,l=0)=>[c.ax+t*c.dx+l*c.dz,c.az+t*c.dz-l*c.dx];
const yaw=c=>atan2(c.dx,c.dz);
const cota=(c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
function aro(F,c,x,y,z,r,e=.067,n=24,l=0){
  const p=[];
  for(let i=0;i<=n;i++)p.push([x+r*sin(i*TAU/n),y,z+r*cos(i*TAU/n)]);
  F.cor(c,.14,l).curva(p,e,5,{t0:0,t1:0});
}
function moita(F,c,x,y,z,r,h,n=6){
  F.em(x,y,z,0,F.S.n()*TAU).cor(c);torto(F,r,n,3,.38,h/r);F.sai();
}
function roda(F,r,c,n=8,manivela=false){
  F.em(0,0,0,PI/2,0,0,r);
  aro(F,c,0,0,0,.96,.105,20);
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    pau(F,c,[0,0,0],[sin(a)*(manivela?1.26:.98),0,cos(a)*(manivela?1.26:.98)],.065,5);
  }
  F.cor(ferro,.41).lofa([[-.25,.205],[.21,.205]],9);
  F.cor(latao,.33).lofa([[.2,.126],[.24,.112]],8);F.sai();
}
function calice(F,x,y,z,h=1){
  F.em(x,y,z,0,0,0,h).cor('ffc858',.22,.61);
  F.chapa([[-.48,.49],[.48,.49],[.33,.09],[0,-.11],[-.33,.09]],.081);
  bloco(F,'ffc858',0,-.197,0,.146,.38,.09,.61,.22);
  bloco(F,'ffc858',0,-.418,0,.64,.138,.082,.61,.22);
  F.sai();
}
function bandeira(F,c,x,y,z,b=1,e=1){
  F.em(x,y,z,0,b<0?PI:0,0,e);
  const p=(i,j)=>[i*.46,.17*sin(i*1.4)-.83*j,.16*sin(i*1.6)];
  for(let i=0;i<4;i++){
    const q=[p(i,0),p(i+1,0),p(i+1,1),p(i,1)];
    F.cor(i===0?linho:c,0,.13).quad(...q);F.quad(...q.reverse());
  }
  F.sai();
}
function candeeiro(F,h=2.36,c='ffd482',b=false){
  F.cor(ferro,.27).lofa([[-.32,.27],[.21,.27],[.36,.14],[h-.23,.113],[h-.21,.27],[h-.13,.34]],8);
  F.cor(c,0,2.7).lofa([[h-.14,.251],[h+.41,.32]],6);
  F.cor(ferro,.22).lofa([[h+.4,.455],[h+.53,.38],[h+.76,.095]],6);
  F.cor(latao,.47).lofa([[h+.72,.091],[h+.91,.065]],7);
  for(const i of [0,1,2]){
    const t=i*TAU/3;
    pau(F,carvalho,[sin(t)*.225,h-.17,cos(t)*.225],[sin(t)*.321,h+.43,cos(t)*.321],.038);
  }
  if(b){
    bloco(F,marinho,0,h-.83,0,.49,.85,.24);
    calice(F,0,h-.83,.15,.42);
  }
}
function lacre(F,x,y,z,t=.21){
  F.em(x,y,z,PI/2);
  F.cor(cera,.12,.13).lofa([[-.087,t],[.063,t],[.12,t*.72]],9);
  F.cor('ffb044',.23,.42).lofa([[.11,t*.5],[.132,t*.44]],7);F.sai();
}
function fardo(F,c=cedro){
  bloco(F,c,0,.62,0,1.47,1.073,1.31);
  for(const d of D){
    bloco(F,'dec48c',d*.42,.63,0,.094,1.29,1.362);
    bloco(F,carvalho,0,.62+d*.54,0,1.53,.148,1.38);
  }
  bloco(F,'c49d5c',0,.62,0,1.484,.117,1.342);
  lacre(F,.41,.64,.716);
}
function sino(F,x,y,z,e=1){
  F.em(x,y,z,0,0,0,e);
  F.cor(latao,.5).lofa([[-.84,.49],[-.73,.5],[-.52,.35],[-.22,.29],[-.13,.16],[-.12,.07],[.16,.073]],11);
  F.cor(ferro).lofa([[-.99,.11],[-.85,.14],[-.77,.06]],7);
  F.sai();
}
function telhado(F,w,d,y,h,c){
  for(const b of D){
    const a=atan2(h,w),l=hypot(w,h);
    F.em(b*w*.5,y+h*.5,0,0,0,-b*a);
    bloco(F,carvalho,0,-.145,0,l+.04,.31,d);
    bloco(F,c,0,.081,0,l+.08,.21,d+.13);
    for(let i=0;i<4;i++)bloco(F,c,b*(i/4-.46)*l,.192,0,.107,.056,d+.11);
    for(const d1 of D)bloco(F,cedro,0,-.067,d1*(d*.5+.115),l+.08,.29,.18);
    F.sai();
  }
  bloco(F,c,0,y+h+.17,0,.4,.42,d+.38);
}
function janela(F,x,y,z,v=1,cor='ffbf77'){
  F.em(x,y,z,0,0,0,v);
  bloco(F,carvalho,0,0,0,1.42,1.87,.17);
  bloco(F,cor,0,.03,.114,1.09,1.54,.104,1);
  for(const j of D)bloco(F,ferro,j*.19,0,.19,.069,1.58,.069);
  bloco(F,carvalho,0,.16,.196,1.12,.112,.07);
  bloco(F,cal,0,-.94,.12,1.77,.23,.44);F.sai();
}
// Torre de fiscalização no cais. No Anel, a lanterna indica o canal.
function torre(F,h,c=telha,farol=false){
  F.cor(cal).lofa([[-.15,2.49],[1.28,2.27],[h-1.49,1.82],[h-1.03,2.38]],10);
  F.cor(granito).lofa([[-.26,2.67],[1.52,2.48]],10);
  for(const y of [2,h-1.11])F.cor(tora).lofa([[y-.22,2.46],[y+.19,2.47]],10);
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,TAU*i/5);
    janela(F,0,h-3.13,1.861,.73);
    F.sai();
  }
  F.cor(farol?'fff3bb':cal,0,farol?1.59:0).lofa([[h-1.08,2.08],[h+1.41,2.08]],10);
  for(let i=0;i<10;i++){
    const t=i*TAU/10;
    bloco(F,carvalho,2.08*sin(t),h+.08,2.08*cos(t),.27,2.67,.27);
  }
  F.cor(carvalho).lofa([[h+1.36,2.75],[h+1.78,2.77]],10);
  F.cor(c).lofa([[h+1.69,2.9],[h+3.27,1.58],[h+6.62,.16]],10);
  pau(F,latao,[0,h+6.27,0],[0,h+8.7,0],.085);
  bandeira(F,fita,0,h+8.65,0,1,1.27);
}
function galpao(F,k){
  const frio=k==='frio',casa=k==='selos',escola=k==='escola',bombas=k==='bombas';
  const v=frio?'83ffd3':'ffbe74',w=casa?6.7:6,d=4.6,h=casa?7.46:escola?6.13:4.62,cor=frio?'427c99':escola||bombas?'466771':telha;
  bloco(F,frio?'b1d6d9':escola?'cda479':cal,0,h/2-.07,0,2*w,h+.14,d*2);
  bloco(F,granito,0,.43,0,w*2+.23,1.05,d*2+.23);
  for(const b of D){
    F.em(0,0,0,0,b===1?0:PI);
    bloco(F,carvalho,0,h-.27,d,2*w+.21,.4,.38);
    for(const u of D){
      bloco(F,tora,u*(w-.11),h/2,d,.4,h,.42);
      janela(F,u*(w-1.71),2.39,d,.99,v);
      if(casa||escola)janela(F,u*(w-1.71),h-1.56,d,.72,v);
    }
    bloco(F,carvalho,0,1.91,d,5.11,3.91,.24);
    for(let i=0;i<8;i++)bloco(F,i%2?'93502d':'804329',(i-3.5)*.538,1.76,d+.16,.509,3.53,.132);
    for(const e of [.76,2.75])bloco(F,ferro,0,e,d+.264,4.42,.143,.086);
    bloco(F,granito,0,.098,d+.51,5.25,.28,1.44);
    if(b===1){F.em(0,h,0);F.cor(casa?cal:'95623e').chapa([[-w,0],[w,0],[0,2.61]],2*d-.09);F.sai();}
    if(casa){
      bloco(F,marinho,0,h-1.25,d+.19,2.2,2.73,.27);calice(F,0,h-1.23,d+.41,1.68);
      for(const u of D){
        bloco(F,tora,u*2.34,h-1.19,d+.65,.26,.26,1.75);
        sino(F,u*2.34,h-1.2,d+1.3,1.41);
      }
    }else if(escola){
      F.em(0,h-.62,d+.33);roda(F,1.11,latao,8,true);F.sai();
    }else if(frio){
      for(let i=-1;i<2;i++){
        F.em(i*1.15,h+.4,d+.15);
        F.cor('79ffcf',.31,1.12).lofa([[-.48,.16],[-.27,.39],[.02,.32],[.57,.03]],7);F.sai();
      }
    }
    F.sai();
    F.em(0,0,0,0,b*PI/2);
    for(let i=-1;i<2;i++)janela(F,i*2.71,2.64,w,1.04,v);
    bloco(F,tora,0,h-.33,w,2*d,.44,.32);
    F.sai();
  }
  telhado(F,w+.73,d*2+1.47,h-.15,3.14,cor);
  if(casa){F.em(-3.6,0,-1.81);torre(F,12.31);F.sai();}
  if(bombas)for(const d of D){
    pau(F,cobre,[d*3.33,0,-.76],[d*3.33,9.15,-.76],.72,8);
    pau(F,ferro,[d*3.33,8.86,-.76],[d*3.33,9.31,-.76],.84,8);
  }
}

// Um único sólido escalonado até o fundo. O fuste termina aberto na
// base da laje e o balanço tem apenas o intradorso externo, sem tampas
// coincidentes entre os dois materiais.
function baseCais(F,h,w,d,W,D,e,pedra,laje){
  const anel=(x,z,y)=>[[-x/2,y,z/2],[x/2,y,z/2],[x/2,y,-z/2],[-x/2,y,-z/2]];
  const a=anel(w,d,-e),b=anel(W,D,-e);
  F.cor(pedra).pele([anel(w,d,-h),a],{t1:0});
  F.cor(laje);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    F.tri(a[i],a[j],b[j]);F.tri(a[i],b[j],b[i]);
  }
  F.pele([b,anel(W,D,0)],{t0:0});
}
// O eixo fica no berço de pedra, fora do corredor. A carga depende de um
// único ponto de içamento e quatro tirantes presos aos cantos da caixa.
function guindaste(F,h){
  baseCais(F,h,5.06,5,5.36,5.36,.56,granito,cal);
  descarga(F);
  F.cor(ferro,.34).lofa([[-.07,1.91],[.59,1.97],[.84,1.54]],12);
  F.cor(tora).lofa([[.73,1.58],[1.24,1.55],[1.51,1.14]],12);
  for(const d of D){
    const z=d*.72;
    bloco(F,carvalho,0,6.03,z,.73,9.62,.53);
    for(const y of [1.78,4.12,8.32,10.22])bloco(F,ferro,0,y,z,.86,.38,.67);
    pau(F,tora,[0,3.05,z],[4.49,8.81,z],.29,4);
    pau(F,cedro,[-2.58,7.44,z],[6.86,9.69,z],.37,4);
    pau(F,ferro,[.07,10.64,z],[5.52,9.17,z],.09,6);
    pau(F,ferro,[-2.26,7.61,z],[0,10.64,z],.109,6);
    F.em(0,3.65,1.09*d,0,d===1?0:PI);roda(F,1.27,latao,8,true);F.sai();
    bloco(F,ferro,6.63,9.62,z,.55,.71,.61);
  }
  bloco(F,ferro,0,10.76,0,1.05,.53,2.41);
  bloco(F,granito,-2.05,6.81,0,1.56,1.52,1.86);
  for(const y of [6.35,7.19])bloco(F,ferro,-2.05,y,0,1.62,.16,1.95);
  pau(F,ferro,[0,3.65,-1.32],[0,3.65,1.32],.29,8);
  for(const [x,y] of [[0,10.24],[6.63,9.62]]){
    pau(F,ferro,[x,y,-.82],[x,y,.82],.25,8);
    pau(F,latao,[x,y,-.32],[x,y,.32],.49,9);
  }
  F.cor('d7ab65').curva([[-.239,3.61,0],[-.39,10.54,0],[0,10.77,0],[6.63,10.11,0],[7.08,9.79,0],[7.08,5.56,0]],.076,6);
  pau(F,ferro,[7.08,5.69,0],[7.08,5.05,0],.17,8);
  for(const x of D)for(const z of D)pau(F,'dabb7e',[7.08,5.12,0],[7.08+x*.86,3.63,z*.93],.066);
  F.em(7.08,1.82,0,0,0,0,1.46);fardo(F);F.sai();
  for(const d of D){
    bloco(F,ferro,7.08+d*.86,2.75,0,.16,1.92,2.047);
    bloco(F,carvalho,7.08+d*.86,1.78,0,.28,.22,2.23);
  }
  pau(F,ferro,[0,10.77,0],[0,13,0],.081);
  bandeira(F,'ec9a2d',0,12.92,0,-1,1.21);
}
// Embarcações dos três canais. A planta do porto orienta os mastros de um pano.
// PROPOSTA de carpintaria, mastreação e estiva para cada serviço fluvial.
// +X vai do espelho de popa à roda de proa. Cada baliza define x, meia-boca,
// borda livre e o recuo da quilha. As cavernas seguem os lados por dentro.
const piche='38232a',vime='d6a45d',estopa='ebcf88',laca='183951',alva='ffcb69';
function costado(F,tinta,uso){
  const pesca=uso==='pesca',chata=uso==='carga'||uso==='descarga';
  const seco=pesca?.849:1;
  const balizas=[
    [-6.31,1.131,1.91,.96],[-5.26,1.74,1.606,.481],[-4.05,2.105,1.381,.17],
    [-2.812,2.26,1.257,.07],[-1.331,2.338,1.183,0],[.06,2.364,1.17,0],
    [1.51,2.259,1.218,-.048],[2.81,2.057,1.321,-.131],[4.04,1.743,1.566,-.189],
    [5.235,1.216,1.977,-.421],[6.223,.622,2.432,-.822],[6.995,.119,2.909,-1.324]
  ];
  // Chatas rasas com tabuado de fundo, bojo, verdugo pintado e alcatrate.
  const costelas=balizas.map(([x,b,h,q])=>{
    b*=seco;
    if(chata){
      if(x<0)b+=.398*(-x/6.31)**4;
      if(x>4)b+=.37*sin(PI*(x-4)/3);
      h+=.162-.465*(max(0,x)/7)**3;
    }else if(pesca)h-=.481*(max(0,x)/7)**3;
    const p=(u,w,y)=>[x+q*(1-u),y,b*w];
    return [p(0,.389,-.915),p(.264,.74,-.485),p(.518,.898,.021),p(.689,.961,h*.37),
      p(.813,.989,h*.603),p(.827,1.03,h*.627),p(.921,1.047,h*.834),p(.972,1.02,h-.111),
      p(1,1.07,h-.102),p(1.017,1.061,h+.105),p(1.018,.894,h+.127),
      p(.941,.895,h-.116),p(.792,.851,h*.657),p(.689,.806,.447)];
  });
  const tintas=[piche,'5b3328','84482a','ac6336',tora,tinta,'edbd73',carvalho,tora,'d19753',carvalho,'97532c','6d3929'];
  const quadro=(c,a,b,d,e,s=1)=>F.cor(c).quad(...(s>0?[a,b,d,e]:[e,d,b,a]));
  const v=(q,s)=>[q[0],q[1],q[2]*s];
  for(let i=1;i<costelas.length;i++){
    const a=costelas[i-1],b=costelas[i];
    for(const s of D)for(let j=0;j<tintas.length;j++){
      quadro(tintas[j],v(a[j],s),v(b[j],s),v(b[j+1],s),v(a[j+1],s),s);
    }
    quadro(piche,v(a[0],-1),v(b[0],-1),b[0],a[0]);
    quadro(carvalho,a[13],b[13],v(b[13],-1),v(a[13],-1));
    if(i<2||i>9)continue;
    for(const s of D){
      const p=b[11],w=b[13];
      pau(F,tora,[w[0],.43,s*w[2]],[p[0],p[1]+.09,s*p[2]],.129,4);
      const u=b[6];
      pau(F,latao,[u[0],u[1]-.137,s*u[2]*.958],[u[0],u[1]-.121,s*u[2]*1.023],.077);
    }
  }
  for(const s of D){
    const a=costelas[s===1?11:0];
    // Fechar as extremidades por faixas. O miolo continua oco.
    for(let j=0;j<10;j++)quadro(tintas[j],v(a[j],-1),v(a[j+1],-1),a[j+1],a[j],s);
    for(let j=10;j<13;j++)quadro(tora,v(a[j],-1),v(a[j+1],-1),a[j+1],a[j],s);
  }
  // Soalho, bancos e dois pequenos cobertinhos que recebem os cabos de amarração.
  for(let i=-4;i<=4;i++){
    const w=Math.abs(i),a=[-5.91,-5.88,-5.73,-5.286,-4.512][w],b=[5.79,5.46,4.926,4.038,3.023][w];
    bloco(F,i%2?'b67743':'c78b51',(a+b)/2,.493,i*.354*seco,b-a,.139,.339*seco);
  }
  for(const i of [1,2,5,8,9]){
    const [x,l]=balizas[i],w=l*seco;
    if(i===5&&!pesca)continue;
    const y=i===1||i===9?1.389:1.01;
    for(const s of D)bloco(F,carvalho,x,y*.5+.229,s*w*.648,.23,y-.416,.218);
    const d=i===8||i===2?.67:.787,boca=(i===1?1.508:i===9?1.293:1.622)*w;
    bloco(F,tabua,x,y,0,d,.154,boca);
    for(const s of D)bloco(F,carvalho,x+s*d*.425,y-.083,0,.105,.14,boca-.102);
  }
  // Espelho, guarda de popa, leme e cana montados na mesma ferragem.
  pau(F,piche,[-5.49,-.551,0],[-6.446,2.101,0],.181,6);
  F.em(-6.212,0,0).cor(tora).chapa([[.55,-.79],[-.785,-.64],[-.682,.643],[-.083,1.372]],.187).sai();
  pau(F,cedro,[-6.44,2.01,0],[-4.521,1.737,-.415],.097,6);
  const proa=pesca?2.735:chata?2.913:3.352;
  pau(F,carvalho,[5.976,-.337,0],[7.184,proa,0],.162,7);
  pau(F,latao,[7.024,proa-.351,0],[7.191,proa+.027,0],.203,7);
  for(const s of D){
    F.em(-5.821,1.429,.94*s*seco);
    pau(F,carvalho,[0,0,0],[-.113,.928,0],.121,6);
    F.sai();
    pau(F,carvalho,[-5.943,2.24,.94*s*seco],[-4.05,1.457,1.946*s*seco],.082,5);
  }
  // Defensas trançadas contra o costado.
  for(const s of D)for(const i of [3,7]){
    const [x,l,h]=balizas[i],w=l*seco;
    cabo(F,[x,h-.076,w*.89*s],[x,h+.201,w*1.101*s],-.147,.053,estopa);
    F.em(x,h+.213,s*w*1.123);
    F.cor(vime).giro([[.112,-.886],[.203,-.752],[.186,-.208],[.102,0]],7);
    for(const y of [-.663,-.361])F.cor(piche).giro([[.225,y-.043],[.222,y+.047]],7);
    F.sai();
  }
}
function farolete(F,x,z,c){
  F.em(x,1.364,z);
  F.cor(carvalho).giro([[.104,-.144],[.108,.98],[.329,1.066],[.33,1.137]],7);
  F.cor(c,0,2.71).giro([[.218,1.096],[.288,1.526],[.206,1.722]],7);
  F.cor(ferro).giro([[.343,1.662],[.338,1.769],[.088,2.021]],7);
  F.sai();
}
function tonel(F,x,z,k){
  F.em(x,.556,z,0,0,0,k);
  F.cor(tora).giro([[.447,0],[.567,.581],[.459,1.16]],9,{cores:(_,i)=>[i%2?'966037':'bb824c']});
  for(const y of [.203,.949])F.cor(ferro,.28).giro([[.527,y-.054],[.526,y+.063]],9);
  F.cor(tabua).giro([[.441,1.119],[.431,1.203]],9);
  F.sai();
}
function estiva(F){
  // Pilha coberta pelas Lonas Azuis, amarrada de borda a borda.
  F.em(-1.753,.54,0);
  F.cor(marinho).lofa([[0,1.867,1.471],[.989,1.743,1.46],[1.711,1.514,1.237],[1.905,1.383,.618]],12,{e:4.56});
  for(const x of [-1.183,.018,1.197]){
    F.cor(estopa).curva([[x,.633,-1.986],[x,1.828,-1.049],[x,1.939,-.523],[x,1.939,.523],[x,1.828,1.049],[x,.633,1.986]],.061,5);
  }
  F.sai();
  for(const s of D){
    tonel(F,1.289,s*.742,1.218);
    F.em(2.877,.559,.608*s,0,0,0,.826);fardo(F,s<0?marinho:cedro);F.sai();
  }
}
function toldo(F,tinta){
  // Toldo arqueado dos práticos, livre para baixar sob as pontes.
  const u=(x,i)=>[x,2.003+1.798*sin(PI*i/8),1.721*cos(PI*i/8)];
  for(const x of [-3.56,-1.512,.525]){
    for(const s of D)pau(F,tora,[x,.557,1.674*s],[x,2.163,1.725*s],.109,6);
    F.cor(tabua).curva(Array.from({length:9},(_,i)=>u(x,i)),.127,6);
  }
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=-3.647+j*.715,quad=[u(x,i),u(x+.715,i),u(x+.715,i+1),u(x,i+1)];
    F.cor(j%5===0?linho:tinta).quad(...quad);F.quad(...quad.reverse());
  }
  for(const x of [-2.633,-.88,1.263]){
    bloco(F,tabua,x,1.023,0,.561,.14,4.013);
    for(const s of D)bloco(F,tora,x,.791,s*1.333,.209,.5,.24);
  }
  F.em(3.103,.56,0,0,0,0,.754);fardo(F,marinho);F.sai();
  pau(F,carvalho,[4.951,1.317,-.273],[4.951,4.599,-.273],.091);
  bandeira(F,fita,4.951,4.546,-.273,-1,.77);
}
function pesca(F){
  for(const s of D){
    const z=s*1.847;
    pau(F,tabua,[-3.818,1.681,z*.914],[3.057,1.744,z],.078,6);
    F.em(3.289,1.754,z,0,0,0).cor(cedro).chapa([[-.644,-.048],[.401,-.172],[1.081,-.151],[1.099,.151],[.402,.196],[-.644,.044]],.119).sai();
    for(const x of [-2.806,2.832]){
      pau(F,tora,[x,.491,z*.756],[x,1.837,z*.941],.139,6);
      aro(F,vime,x,1.63,z*.943,.151,.074,7);
    }
  }
  // Cestos de junco e covo de pesca.
  for(const x of [-2.976,-1.276]){
    F.em(x,.551,0);
    F.cor(canela).giro([[.441,0],[.82,1.191],[.755,1.321]],10,{t1:0});
    F.cor(piche).giro([[.805,1.226],[.633,1.258]],10);
    for(let i=0;i<4;i++)aro(F,vime,0,.173+.357*i,0,.522+.102*i,.065,10);
    F.sai();
  }
  F.em(2.305,1.254,0,0,0,-PI/2);
  for(const y of [-1.315,-.505,.768,1.232])aro(F,vime,0,y,0,.705,.065,10);
  for(let i=0;i<10;i++){
    const a=i*PI/5,x=.696*sin(a),z=.696*cos(a);
    pau(F,tora,[x,-1.346,z],[x,1.257,z],.061,4);
  }
  F.sai();
}

function enxarcia(F,tinta,solta){
  // Vela de espicha com verga oblíqua. No cais o pano fica ferrado à retranca.
  const h=solta?11.988:7.281;
  const m=x=>[x,.54,0],topo=[.521,h-.179,0];
  pau(F,tora,m(.413),topo,.163,8);
  F.em(.42,.508,0).cor(piche).giro([[.381,0],[.322,.43],[.232,.723]],8).sai();
  for(const y of [2.022,h-.91,h-.28]){
    F.em(.51,y,0).cor(latao,.32).giro([[.216,-.092],[.221,.139]],8).sai();
  }
  cabo(F,[-5.91,1.85,-.831],[.498,h-.521,-.102],.213,.058);
  cabo(F,[6.731,2.353,-.127],[.498,h-.531,-.132],.132,.049);
  bandeira(F,tinta,.521,h-.269,0,1,1.18);
  const a=[-4.471,3.761,.279],b=[3.937,3.337,.279];
  pau(F,cedro,a,b,.117,6);
  if(!solta){
    pau(F,linho,[-4.166,4.123,.278],[3.753,3.711,.298],.339,8);
    for(let j=0;j<7;j++){
      const x=-3.96+j*1.242,y=3.911-x*.052;
      pau(F,tinta,[x,y,.287],[x+.179,y-.011,.287],.371,8);
    }
    for(const p of [a,b])cabo(F,p,topo,.131,.052);
    return;
  }
  const verga=x=>[x,9.827-x*.341,.304];
  pau(F,cedro,verga(-4.425),verga(3.77),.133,7);
  for(const x of [-3.64,3.437])cabo(F,verga(x),[.521,h-.762,.008],.1,.056);
  // A costura acompanha a curvatura do pano, até nos cantos.
  const pano=(u,v)=>{
    const x=mist(-4.281+.192*v,3.731-.31*v,u);
    return [x,mist(3.531-.05*x,verga(x)[1],v),.306+sin(PI*v)*(.583+1.106*sin(PI*u))-.046*sin(16*PI*u)];
  };
  // O cálice de Porto Espólio faz parte da própria trama, sem decalque ou plano sobreposto.
  const faixas=[[0,.15],[.09,.15],[.142,.15],[.244,.15],[.329,.158],[.383,.038],
    [.487,.038],[.531,.131],[.691,.205],[.804,.176],[.913,.168],[1,.159]];
  const pt=(i,j)=>{
    const [v,w]=faixas[j],u=[0,.074,.171,.246,.5-w,.5,.5+w,.754,.829,.926,1][i];
    return pano(u,v);
  };
  for(let i=0;i<10;i++)for(let j=0;j<11;j++){
    const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
    const emblema=i>=4&&i<6&&j>=4&&j<8;
    F.cor(i===0||i===9||j===0||j===10||emblema?tinta:j===1?latao:linho,0,.032);
    F.quad(...q);F.quad(...q.reverse());
  }
  for(const i of [0,10])F.cor(estopa).curva(Array.from({length:12},(_,j)=>pt(i,j)),.044,5);
  for(let i=0;i<=10;i+=2)for(const j of [0,11]){
    const p=pt(i,j);
    pau(F,tora,[p[0]-.061,p[1],p[2]],[p[0]+.061,p[1],p[2]],.164,6);
  }
  for(const s of [0,1]){
    const p=s?b:a;
    cabo(F,p,[s?4.955:-5.3,1.506,.913],.141,.052);
  }
}

function escaler(F,uso,c){
  const pescaLeve=uso==='pesca';
  costado(F,c,uso);
  farolete(F,-5.228,.712,uso==='pratico'?'80eeff':'ffcf78');
  // Dois cunhos e a pequena ponte da proa mantêm as espias longe da estiva.
  for(const s of D){
    F.em(s*4.075,1.024,pescaLeve?1.029:1.275);
    F.cor(piche).giro([[.226,-.073],[.142,.233],[.149,1.314]],7);
    bloco(F,tora,0,1.183,0,.743,.156,.298);
    for(const y of [.971,1.063])aro(F,estopa,0,y,0,.171,.048,8);
    F.sai();
  }
  if(uso==='vela'||uso==='recolhida'){
    enxarcia(F,c,uso==='vela');
    for(const s of D){
      tonel(F,2.534,.665*s,1.254);
      F.em(-2.15,.56,.619*s,0,0,0,.878);fardo(F,s<0?marinho:cedro);F.sai();
    }
    for(const x of [-2.67,-1.592])F.cor(estopa).curva([[x,1.27,-2.21],[x,1.691,-1.144],[x,1.694,1.136],[x,1.227,2.21]],.064,5);
  }else if(uso==='pesca')pesca(F);
  else if(uso==='carga')estiva(F);
  else if(uso==='pratico')toldo(F,c);
  else{
    for(const s of D){
      tonel(F,-2.622,s*.714,1.323);
      F.em(2.658,.56,s*.642,0,0,0,.881);fardo(F,s<0?marinho:cedro);F.sai();
    }
  }
}
function atracadouro(F,leve){
  const w=leve?8.72:11,x=leve?3.793:4.91;
  for(const z of [3.069,4.118])bloco(F,carvalho,0,.87,z,w-.062,.341,.242);
  for(let i=0;i<4;i++)bloco(F,i%2?'b27845':'c38a55',0,1.095,2.996+i*.401,w,.21,.391);
  for(const s of D){
    pau(F,'58332c',[s*x,-2.55,3.35],[s*x,2.157,3.35],.276,8);
    pau(F,ferro,[s*x,1.859,3.35],[s*x,2.031,3.35],.307,8);
    for(let i=0;i<3;i++)aro(F,'dfb689',s*x,1.523+i*.109,3.35,.285,.064,9);
    for(const z of [3.115,4.049])bloco(F,ferro,s*x*.67,1.153,z,.108,.129,.211);
  }
}
function barco(cen,F,p,cor){
  const uso=p.k==='vela'?'vela':p.servico||(['carga','pratico','pesca'][cen.P.andar]);
  const leve=uso==='pesca',k=leve?.804:1,atracado=uso!=='vela';
  const tinta=leve?verde:uso==='pratico'?marinho:cor;
  const g=new Forma(1337),piv=new T.Group(),fase=p.x*.27+p.z*.131;
  piv.applyMatrix4(F.M);cen.g.add(piv);
  g.em(0,0,0,0,0,0,k);escaler(g,uso,tinta);g.sai();
  const casco=new T.Mesh(g.geo(),cen.materialFundo);
  casco.castShadow=casco.receiveShadow=true;piv.add(casco);
  // As espias cedem em direção às estacas fixas. Só a ponta do cunho acompanha o casco.
  const espias=[];
  let linhas;
  if(atracado){
    atracadouro(F,leve);
    const G=new Forma(81);
    for(const s of D){
      const u=new T.Vector3(s*4.075,2.066,leve?1.029:1.275).multiplyScalar(k);
      const v=[s*(leve?3.793:4.91),1.649,3.35];
      const i=G.p.length;
      cabo(G,u.toArray(),v,.118,.051,estopa);
      espias.push({u,i,fim:G.p.length});
    }
    const m=new T.Mesh(G.geo(),cen.materialFundo);
    piv.add(m);
    linhas=m.geometry.attributes.position;
    linhas.setUsage(T.DynamicDrawUsage);
  }
  const base=linhas&&linhas.array.slice(),delta=new T.Vector3();
  cen.movimentos.push(t=>{
    const a=t*.84+fase;
    casco.rotation.x=.029*sin(a+.482);
    casco.rotation.z=.012*sin(a*.82);
    casco.position.y=.063*sin(1.163*a);
    for(const {u,i,fim}of espias){
      delta.copy(u).applyQuaternion(casco.quaternion).add(casco.position).sub(u);
      for(let j=i;j<fim;j+=3){
        const q=lim((3.35-base[j+2])/(3.35-u.z),0,1);
        linhas.array[j]=base[j]+q*delta.x;linhas.array[j+1]=base[j+1]+q*delta.y;
        linhas.array[j+2]=base[j+2]+q*delta.z;
      }
    }
    if(linhas)linhas.needsUpdate=true;
  });
}
function movel(cen,F,p){
  const m=new T.Mesh(F.geo(),cen.materialFundo);
  m.castShadow=m.receiveShadow=true;
  m.position.set(p.x,p.y,p.z);m.rotation.y=p.t;cen.g.add(m);return m;
}
// Ranhura entre os perfis de cada torre. Só a folha e o comprimento
// útil dos cabos variam. As extremidades acompanham o mesmo deslocamento.
function eclusa(cen,F,p){
  const H=9.3;
  for(const d of D){
    const x=7*d;
    bloco(F,granito,x,2.98,0,2.67,10.91,4.72);
    bloco(F,cal,x,8.43,0,3.05,.57,5.08);
    bloco(F,ferro,x,1.48,0,2.96,.56,4.98);
    for(const lado of D){
      bloco(F,ferro,d*5.76,3.49,lado*.57,.82,11.03,.34);
      bloco(F,tora,d*7.37,4.08,lado*2.4,.46,8.41,.37);
      for(let j=0;j<12;j++)bloco(F,j%2?cal:telha,d*6.25,.18+.55*j,lado*2.405,.39,.47,.123);
    }
    F.em(x,8.61,0);candeeiro(F,1.45,d===1?'ffa345':'ff7253');F.sai();
    pau(F,latao,[x+d*.86,8.41,0],[x+d*.86,12.22,0],.088);
    bandeira(F,d<0?'dd493c':'ffae37',x+d*.86,12.14,0,d,1.26);
    pau(F,ferro,[d*3.27,H,-.44],[d*3.27,H,.44],.56,8);
    pau(F,tora,[d*3.27,H,-1.13],[d*3.27,H,1.13],.14,8);
  }
  for(const d of D){
    bloco(F,carvalho,0,8.94,d*.82,13.97,.54,.5);
    bloco(F,cobre,0,9.39,d*.81,13.72,.28,.56);
    pau(F,carvalho,[d*4.62,8.95,d*.85],[d*5.82,7.23,d*.88],.172);
  }
  pau(F,ferro,[-6.54,H,0],[6.54,H,0],.23,8);
  const L=new Forma(84),C=new Forma(71),R=new Forma(67);
  for(let i=-8;i<=8;i++)bloco(L,i%2?'245c69':'2c6872',i*.654,1.63,0,.654,5.63,.59);
  for(const y of [-.77,1.7,4.25])bloco(L,ferro,0,y,0,11.21,.33,.73);
  for(const d of D){
    for(const z of D){
      pau(L,cobre,[d*5.21,-.66,z*.33],[0,4.26,z*.33],.15,4);
      for(let i=-3;i<=3;i++)bloco(L,latao,i*1.54,1.7,z*.398,.12,.12,.082);
    }
    pau(C,'d8af73',[d*3.27,-1,0],[d*3.27,0,0],.088,6);
    bloco(L,ferro,d*3.27,4.48,0,.49,.49,.72);
  }
  roda(R,1.63,latao,10,true);
  const l=movel(cen,L,p),c=movel(cen,C,p);
  const r=movel(cen,R,{x:p.x+sin(p.t)*1.27,y:p.y+H,z:p.z+cos(p.t)*1.27,t:p.t});
  pau(F,ferro,[0,H,0],[0,H,1.43],.23,8);
  c.position.y+=H;
  cen.movimentos.push(t=>{
    const a=1.58*(1+sin(.38*t+p.x*.36));
    l.position.y=p.y+a;c.scale.y=H-a-4.47;
    r.rotation.z=a*.83;
  });
}

function junco(F,h,n=14){
  for(let j=0;j<n;j++){
    const x=F.S.entre(-.5,.51),z=F.S.entre(-.41,.43),l=F.S.entre(.59,1.3)*h;
    const u=[x,-.43,z],w=[x+.12,-.43,z+.043],v=[x+F.S.entre(-.43,.31),l,z+F.S.entre(-.27,.43)];
    F.cor(F.S.um(['779541','adbe56','568751','4ba466'])).tri(u,w,v);F.tri(w,u,v);
    if(j%6===0){
      pau(F,'628951',u,[x,l,z],.029,4);
      pau(F,'a45d35',[x,l-.077,z],[x,l+.36,z],.064,5);
    }
  }
}
function garca(F){
  const branco='f5f4dd';
  for(const d of D)pau(F,'965127',[d*.09,-.34,0],[d*.09,.96,0],.034);
  F.em(0,.95,0).cor(branco,0,.14).bola(.25,.28,.51,7,5);F.sai();
  F.cor(branco,0,.15).curva([[0,1,.11],[0,1.23,.35],[0,1.56,.22],[0,1.8,.28],[0,1.94,.46]],[.153,.127,.092,.08,.113],6);
  F.em(0,1.94,.53).cor(branco,0,.16).bola(.13,.149,.22,7,4);F.sai();
  for(const d of D)bloco(F,ferro,d*.12,1.96,.557,.046,.061,.063);
  F.cor('f4a43e').curva([[0,1.92,.66],[0,1.88,1.22]],[.092,.012],5);
}
function salgueiro(F,h){
  F.cor('55413c').lofa([[-.81,1.11],[1,.55],[h*.68,.41,.41,.55],[h,.24,.21,-.19]],7);
  for(let j=0;j<6;j++){
    const a=j*TAU/6,x=2.51*sin(a),z=2.51*cos(a),y=h-.91+.93*cos(3*a);
    pau(F,carvalho,[.34,h*.59,0],[x,y,z],.21);
    const c=j%3===1?'316958':'40815d';
    moita(F,c,x,y,z,2.42,1.93,7);
    if(j%2===0)moita(F,'245946',x*1.36,y-1.89,z*1.36,1.39,2.72,6);
  }
  moita(F,'559351',0,h+1.21,0,2.81,2.43,8);
}
function margem(F,r,h){
  F.cor('695346').lofa([[-2.74,r*1.12],[.11,r],[h-.23,r*.94]],16);
  F.cor('6c9644').lofa([[h-.44,r*.98],[h,r*.94]],16);
}
function tanque(F,p){
  // Dois leitos retangulares com canais de drenagem, comporta de madeira
  // e acesso para retirar o lodo. O filtro de jusante tem um único leito.
  const baixo=p.k==='filtro',d=baixo?4.5:3.6;
  tablado(F,0,d+1,11.87,2.06,1.27,3.76);
  if(!baixo)tablado(F,0,-.014,1.53,2*d-.06,1.26,3.8);
  for(const b of baixo?[0]:D){
    const x=b*3.34,w=baixo?4.17:2.55;
    F.em(x,0,0);
    bloco(F,'287572',0,.633,0,w*2,1.18,d*2,0,.33);
    for(const j of D){
      bloco(F,'795b42',j*w,.11,0,.24,2.59,d*2+.25);
      bloco(F,'775842',0,.088,j*d,w*2-.19,2.56,.194);
      for(const i of [-1,0,1])bloco(F,tora,j*w,.25,i*(d-.1),.341,3.01,.34);
      for(const i of [-1,0,1])bloco(F,tora,i*w*.64,.32,j*d,.25,2.66,.351);
    }
    for(let i=-2;i<=2;i++)for(const j of D){
      if((i===2||i===1)&&j<0)continue;
      F.em(i*w*.291,1.236,j*d*.54,0,i);
      moita(F,'547043',0,-.17,0,.93,.47);
      junco(F,1.03+(i===1?.49:.11),9);F.sai();
    }
    F.sai();
  }
  for(const d1 of D){
    F.em(5.1*d1,1.21,d+.98,0,-d1*.97,0,d1<0?.74:1);garca(F);F.sai();
  }
  F.em(0,1.21,d+1.66);sino(F,0,2.29,0,.88);
  for(const b of D)bloco(F,tora,b*.78,1.019,0,.199,2.55,.25);
  bloco(F,tora,0,2.28,0,2.28,.27,.24);F.sai();
  // Bancos de lodo nas margens, desnivelados em relação ao passadiço.
  F.em(-3.31,0,-d-.67);margem(F,2.36,1.06);
  if(baixo){F.em(0,.98,0);salgueiro(F,6.12);F.sai();}
  else{F.em(-.51,1.01,-.51);junco(F,1.44,26);F.sai();}
  F.sai();
}
function vigilia(F){
  margem(F,5.94,1.18);
  for(const b of D)for(const z of D){
    bloco(F,tora,b*2.23,3.67,z*1.93,.36,5.51,.38);
    pau(F,carvalho,[b*2.23,4.72,z*1.93],[b*1.1,6.11,z*1.93],.18);
  }
  bloco(F,tora,0,2.53,0,5.85,.51,5.18);
  telhado(F,3.46,5.91,6.08,1.79,verde);
  for(const b of D){
    bloco(F,carvalho,0,6.15,b*1.93,4.86,.31,.37);
    bloco(F,latao,b*2.21,5.95,2.14,.87,.14,.29);
    bloco(F,verde,b*2.21,4.98,2.19,.8,1.96,.12);
    calice(F,b*2.21,5.16,2.32,.61);
    F.em(b*1.92,2.76,1.08);candeeiro(F,1.2,'acff90');F.sai();
    for(let j=0;j<6;j++){F.em(b*(2.2+j*.35),1.12,3.46-j*.18);junco(F,1.26);F.sai();}
  }
  // A escada liga o assoalho à prancha, nunca atravessa o casco.
  for(let i=0;i<6;i++){
    const y=1.2+.261*(i+1);
    bloco(F,tora,0,y-.141,5.382-i*.474,2.18,.282,.471);
  }
  for(const b of D)pau(F,carvalho,[b*.86,1.09,5.62],[b*.86,2.59,2.61],.111,4);
  tablado(F,0,5.374,4.52,.55,1.198,3.22);
  sino(F,0,6.08,1.94,1.53);
  pau(F,tora,[0,7.83,0],[0,11,0],.112);
  bandeira(F,'165f42',0,10.89,0,1,1.33);
}
// Depósito de apreensões. Lacre de cera, raízes e seiva no fardo da arena.
function carga(F,p,h){
  baseCais(F,h,13.66,10.2,14.5,10.86,1.12,'50443b','595849');
  for(const d of D){
    bloco(F,carvalho,d*6.37,4.98,-1.12,.61,10.64,.67);
    pau(F,tora,[d*6.37,5.71,-1.12],[d*3.26,9.51,-1.12],.31);
    F.em(d*6.37,0,3.21);candeeiro(F,3.33,'ffac62');F.sai();
    F.em(d*4.37,0,4.21);junco(F,1.33);F.sai();
  }
  bloco(F,tora,0,9.76,-1.12,14.57,.69,1.22);
  telhado(F,7.69,3.63,9.78,2.23,'416a5b');
  for(let i=-4;i<=4;i++)bloco(F,i%2?'7d4131':'663530',i*.84,3.2,0,.808,6.47,5.27);
  for(const d of D){
    bloco(F,ferro,d*3.26,3.23,0,.34,6.56,5.49);
    bloco(F,cobre,0,3.25+d*2.68,0,7.88,.5,5.55);
    pau(F,'ae7c52',[d*3.12,.73,2.91],[-d*3.12,5.92,2.91],.129);
    for(let j=0;j<3;j++){
      const pts=F.arco([[d*5.51,.07,j-2],[d*4.12,1.19,j-1.94],[d*4.44,3.74,j-2.15],[d*3.46,6.73,j-1.8],[d*4.29,8.52-.37*j,j-1.22]],8);
      F.cor('492f39').curva(pts,u=>.57-.51*u,6);
    }
  }
  lacre(F,0,3.26,3.11,1.16);
  for(const i of [-2,-1,1,2])bloco(F,'fc6223',i*.84-.42,3.24,2.48,.062,6.05,.13,2.17);
  for(const d of D)F.em(d*3.4,7.18,1.11,0,0,d*-.53).cor('f88539',.33,1.4).lofa([[-.94,.38],[.26,.54],[1.49,.029]],6).sai();
}
// As reservas circulares protegem o caminho. Cada reserva contém uma cena
// orientada pela porta ou pelo curso d'água, com cotas comuns de atracação.
class Porto{
  constructor(P,nivel){
    this.P=P;this.nivel=nivel;this.a=P.andar;this.lotes=[];this.pecas=[];
    const a=this.a,c=P.corr[0],m=(c.sa+c.sb)/2,f=P.salas.at(-1);
    const reserva=(k,r,q,pares,h=0,rot=0)=>{
      for(const [u,v] of pares){
        const [x,z]=centro(q,u,v);
        if(P.formas.some(g=>geo.sd(g,x,z)<r+1.32)||
          this.lotes.some(p=>hypot(x-p.x,z-p.z)<r+p.r+.62))continue;
        const p={k,r,x,y:nivel+h,z,t:yaw(q)+PI+rot};
        this.lotes.push(p);return p;
      }
    };
    // Subpeças de uma mesma operação são colocadas juntas, sem sorteio.
    const por=(p,k,r,x,z,h=0,rot=0,servico)=>{
      if(!p)return;
      const t=p.t;
      this.pecas.push({k,r,x:p.x+x*cos(t)+z*sin(t),z:p.z+z*cos(t)-x*sin(t),
        y:nivel+h,t:t+rot,servico});
    };
    const canal=(k,r,l,u,h,rot=0)=>{
      const d=Math.sign(l);
      const locais=[[u,l],[u-5,l],[u+6,l],[u,l+d*5],[u-5,l+d*9],[u+2,l+d*14]];
      if(k==='selos'||k==='frio'||k==='escola'){
        for(const v of [21,29,36,44,53])for(const t of [17,-18,23,-23,31,-31,38,-38]){
          locais.push([c.L+t,d*v]);
        }
      }
      return reserva(k,r,c,locais,h,rot);
    };
    // O lado preferencial acompanha a aproximação. O recuo alternativo
    // conserva a fachada virada para a área de trabalho quando há um ramal.
    const sala=(s,k,r,h,l=0,dist=3,rot=0)=>{
      if(!s)return;
      const q=P.corr.find(o=>o.b===s.id),u=q.L+s.R+r+dist;
      return reserva(k,r,q,[[u,l],[u+6,l],[u+1,l-12],[u+1,l+12],[u+14,l],[u+12,l-19],[u+12,l+19],[u+23,l],[u+12,l+27],[u+12,l-27]],h,rot);
    };
    const direto=p=>{if(p)this.pecas.push(p)};
    if(!a){
      // Braço a 7,08 da coluna, porão no prumo da talha. O cais de
      // descarga ocupa a faixa entre a prancha da barca e o armazém.
      const g=canal('guindaste',16.62,24.7,m-5,1.2,.16);
      por(g,'guindaste',4.1,4.35,0,1.2);
      por(g,'barca',7.65,11.43,0,0,-PI/2,'descarga');
      por(g,'armazem',10.65,-6.77,0,1.2,PI/2,'descarga');
      direto(canal('vela',7.82,-19.2,m+5,0,.69));
      direto(canal('selos',12.59,22,c.L-11,P.salas[1].y-nivel+.26,.83));
      direto(canal('frio',12.39,-24,c.L+2,2.22,-1.06));
      // A guarita do primeiro posto vigia a aproximação da lancha.
      const postos=P.salas.filter(s=>s.tipo==='guarnicao');
      const ronda=sala(postos[0],'torre',11.49,1.2,9,4,.16);
      por(ronda,'torre',5.2,0,-3.64,1.2,0,'ronda');
      por(ronda,'barca',7.65,0,5.49,0,PI,'pratico');
      if(postos[1])direto(sala(postos[1],'armazem',12.3,1.72,-12,2,-.21));
      const saida=sala(f,'barca',8.7,0,13,1,.45);
      por(saida,'barca',7.65,0,0,0,PI,'recolhida');
      por(saida,'pontao',4.28,0,-4.4,1.2,0,'saida');
    }else if(a===1){
      // As duas torres da primeira comporta alimentam a casa de bombas.
      const g=canal('comporta',19.91,-29.2,m,0,-.12);
      por(g,'comporta',9.42,-9.33,0,0,0,'entrada');
      por(g,'bombas',10.91,9.7,0,2.34,0,'entrada');
      direto(canal('farol',6.1,13.41,m+2,2.94,.43));
      direto(canal('escola',12.45,24,c.L+2,P.salas[1].y-nivel+.28,.84));
      const s=P.salas.find(s=>s.tipo==='guarnicao');
      const ronda=sala(s,'barca',8.77,0,-9,1,-.32);
      por(ronda,'barca',7.65,0,0,0,PI,'pratico');
      por(ronda,'pontao',4.28,0,-4.4,1.2,0,'ronda');
      direto(sala(f,'comporta',9.53,0,-11,2,-.23));
    }else{
      // O bote serve à vigília. O tanque fica na margem oposta, com
      // passadiço de inspeção e canal de decantação.
      direto(sala(f,'carga',10.3,f.y-nivel-.03,0,1.85));
      const g=canal('vigilia',11.5,19,m+1,0,.96);
      por(g,'vigilia',6.53,0,-4.09,0,0,'vigia');
      por(g,'barca',6.5,0,5.96,0,PI,'pesca');
      direto(canal('tanque',9.37,-17,m-3,0,-.71));
      const s=P.salas.find(s=>s.tipo==='guarnicao');
      direto(sala(s,'filtro',10.42,0,-6,1,-.23));
      const q=P.corr.find(q=>P.salas[q.b].tipo==='santuario');
      if(q)direto(reserva('mata',8.77,q,[[(q.sa+q.sb)/2,15],[(q.sa+q.sb)/2,-17]]));
    }
    this.x0=min(...P.salas.map(s=>s.cx));this.x1=max(...P.salas.map(s=>s.cx));
    this.z0=min(...P.salas.map(s=>s.cz));this.z1=max(...P.salas.map(s=>s.cz));
  }
}
// Passadiço em palafitas. A altura é relativa ao pavimento do lote.
// Travessas, longarinas e estacas se encontram sob a última tábua.
function tablado(F,x,z,w,d,y,calado,c=tabua){
  F.em(x,y,z);
  const n=ceil(d/.51),p=d/n,m=max(1,ceil(w/3.21));
  for(let i=0;i<n;i++)bloco(F,i%4===1?'a87449':c,0,-.101,-d*.5+(i+.5)*p,w,.202,p-.027);
  for(let i=0;i<=m;i++){
    const u=mist(.19-w/2,w/2-.19,i/m);
    bloco(F,carvalho,u,-.29,0,.21,.23,d-.014);
    for(const b of D){
      bloco(F,tora,u,-(calado+.27)/2,b*(d/2-.21),.289,calado-.25,.283);
      bloco(F,ferro,u,-.53,b*(d/2-.21),.309,.12,.33);
    }
  }
  F.sai();
}
function pilha(F,x,y,z,t,e,c,dois=false){
  F.em(x,y,z,0,t,0,e);
  const w=dois?3.41:1.76;
  for(const d of D)bloco(F,carvalho,0,.075,d*.6,w,.19,.21);
  for(let i=-2;i<=2;i++)bloco(F,tabua,0,.217,.34*i,w,.108,.31);
  if(dois){
    for(const d of D){F.em(.812*d,.253,0);fardo(F,d===1?c:tora);F.sai();}
    F.em(.566,1.507,.02,0,0,0,.92);fardo(F,c);F.sai();
  }else {F.em(0,.251,0);fardo(F,c);F.sai();}
  F.sai();
}
function descarga(F){
  // Frente da barca em +2,68. O centro é livre para os estivadores.
  for(const d of D)tablado(F,-1.09,d*4.176,7.54,2.992,-.027,3.21);
  tablado(F,-3.77,0,2.18,5.36,-.031,3.3);
  pilha(F,-2.41,-.026,-4.1,0,1,marinho,true);
  pilha(F,.44,-.026,-4.1,0,.91,cedro);
  for(const j of [-1.09,0,1.09]){
    F.em(-2.03+j,-.044,4.19);F.gruda(PECAS.barril());F.sai();
  }
  for(const b of D)bloco(F,'eec381',-.81,.012,b*2.89,6.93,.091,.112);
}
function ancoradouro(F,h,k){
  // Uma doca de embarque diante do portão, com degraus até o nível
  // comum de serviço. A casa de bombas usa dutos no lugar da escada.
  const y=1.2-(h-2.57),n=max(1,ceil(abs(y)/.31)),p=min(.42,2.55/n);
  for(let i=0;i<n;i++){
    const v=y*(i+1)/(n+1);
    bloco(F,granito,0,v-.214,6.259+p*(i+.5),3.77,.428,p);
  }
  const z=6.26+p*n+1.25;
  tablado(F,0,z,9.48,2.5,y,h+y);
  F.em(-3.51,y,z,0,0,0,.81);amarra(F);F.sai();
  pilha(F,3.36,y,z,0,.93,k==='frio'?marinho:cedro);

}
function controle(F){
  // Retorno no lado da eclusa e duas tomadas viradas para o canal.
  for(const b of D){
    const x=4.5*b;
    F.cor(cobre,.42).curva([[x,1,4.38],[x,1,6.24],[x,.71,6.74],[x,-3.22,6.74]],.312,9);
    pau(F,ferro,[x,1,5.5],[x,1,5.77],.411,10);
    for(const y of [-1.3,-.49]){
      pau(F,latao,[x,y-.069,6.74],[x,y+.069,6.74],.374,9);
      bloco(F,ferro,x,y,6.352,.47,.24,.73);
    }
  }
  for(const z of [-1.12,1.12]){
    pau(F,cobre,[-6.11,1.55,z],[-11.72,1.55,z],.294,10);
    for(const x of [-11.2,-8.32,-6.69])pau(F,latao,[x-.08,1.55,z],[x+.08,1.55,z],.364,10);
  }
  tablado(F,-9.34,0,2.74,4.31,.29,4.72);
  for(const x of [-8.39,-10.31])for(const z of [-1.12,1.12])bloco(F,ferro,x,.84,z,.24,1.26,.49);
}
function pontao(F,guarda){
  tablado(F,0,-1.48,8.7,2.96,-.012,4.2);
  for(const d of D){
    bloco(F,carvalho,d*3.92,1.36,-2.62,.27,2.93,.27);
    pau(F,tora,[d*3.92,1.81,-2.62],[d*2.89,2.83,-2.62],.132);
  }
  bloco(F,tora,0,2.81,-2.62,8.46,.312,.341);
  F.em(-2.3,2.67,-2.61);sino(F,0,0,0);F.sai();
  if(guarda){
    bloco(F,marinho,2.04,1.54,-2.62,1.41,2.34,.123);
    calice(F,2.04,1.62,-2.51,.97);
  }else pilha(F,2.05,-.013,-1.46,0,.92,cedro,true);
}

function ribeira(F,w,z,id,a){
  const ilha=a===1,brejo=a===2;
  // O núcleo se desloca no sentido da corrente, sem repetir os lotes
  // a cada praça. A várzea é a transição do casario para os juncos.
  const urbano=brejo?id===1:id!==2,x0=w*[-.18,.16,.08,-.04][id],r=brejo?21:30;
  if(urbano){
    const y=brejo?1.87:2.94;
    F.em(x0,0,z);
    baseCaisNoNivel(F,y,r*2,25);
    const casas=brejo?[[-11,5.6,'975636'],[.3,4.81,'416952']]:
      id===0?[[-18,7.87,telha],[-6.3,10.31,'874932'],[6.3,5.58,'c65f36']]:
      id===1?[[-20,5.86,'983e2c'],[-7.4,7.6,telha],[16.6,8.87,marinho]]:
      [[-8.8,9.8,'833828'],[2.6,6.1,'a84832'],[15,7.2,'bb6032']];
    for(const [x,h,cor] of casas){
      F.em(x,y,1.23,0,PI);
      bloco(F,h>8?cal:'d1aa86',0,h*.5-.09,0,9.21,h,7.61);
      bloco(F,granito,0,.31,0,9.36,.94,7.88);
      bloco(F,carvalho,0,h*.56,0,9.56,.34,7.91);
      for(const d of D)bloco(F,tora,d*4.42,h*.5,3.79,.27,h,.38);
      bloco(F,carvalho,0,1.54,3.86,2.11,3.14,.46);
      bloco(F,cedro,0,1.35,4.09,1.66,2.69,.17);
      bloco(F,granito,0,.108,4.42,2.31,.26,1.12);
      for(const d of D){
        janela(F,2.67*d,2.14,3.78,1.12);
        if(h>6.55)janela(F,2.67*d,h-.8-1.13,3.78,1.12);
      }
      F.em(0,h-.15,0);F.cor('c4a578').chapa([[-4.6,0],[4.6,0],[0,2.8]],7.57);F.sai();
      telhado(F,5.36,8.89,h-.23,3.19,cor);
      F.sai();
    }
    if(id===0&&!brejo){F.em(19.87,y,1.66);torre(F,12.31,ilha?marinho:telha,ilha);F.sai();}
    else{
      F.em(brejo?13:id===1?4.58:-21,y,1.61);salgueiro(F,8.6);F.sai();
    }
    for(let i=-r+1;i<r;i+=4.31){
      bloco(F,tora,i,.54,-12.59,.49,2*y+.71,.43);
      bloco(F,ferro,i,y-.42,-12.59,.62,.24,.58);
    }
    F.em(id===3?11:-6,0,-12.5,0,PI);
    for(let j=0;j<8;j++){
      const q=mist(y,1.19,(j+1)/9);
      bloco(F,granito,0,q-.39,j*.546+.274,5.72,.78,.545);
    }
    tablado(F,0,6.6,16.88,4.47,1.19,3.96);
    pilha(F,4.93,1.19,6.48,0,1.42,cedro,true);
    F.em(-5.67,1.19,6.34);amarra(F);F.sai();
    F.sai().sai();
  }
  // A faixa de vegetação é mais baixa junto da água. Apenas a variação
  // de tamanho de rochas e galhos usa sorteio, nunca a função de um lote.
  const n=max(3,ceil(w/26));
  for(let i=0;i<=n;i++){
    const x=mist(-w*.5,w*.5,i/n),v=x-x0;
    const atras=urbano&&abs(v)<r+17;
    const h=atras?7.65+.34*id+(i%3)*.79:2.81+1.26*cos(i*2.18+id);
    F.em(x,0,z+(atras?28:4)+cos(i*2.3-id)*4.11);
    F.cor('775b44').lofa([[-3.7,24,21],[h*.69,21,18],[h-.19,18.12,16]],10);
    F.cor(brejo?'52734b':'72804e').lofa([[h-.84,19.86,17.33],[h,17.88,15.8]],10);
    for(const d of D){
      const k=d*6.3;
      F.em(k,h-.49,d*4.38);salgueiro(F,7.04+d*1.56+1.31*sin(i*1.52+id));F.sai();
      if(atras)continue;
      moita(F,'676652',k,.31,-17.9,3.04,1.67);
      moita(F,'487145',k+2.34,h*.78,-12.96,2.74,1.45);
      if(brejo)for(let j=-3;j<=3;j++){
        F.em(k+j*1.11,.28,-18.86);junco(F,1.93,9);F.sai();
      }
    }
    F.sai();
    const H=29+19*sin(i*2.45+id),k=13.31*cos(i*1.59+id);
    F.em(x,0,z+78+16*cos(i*.72),0,.41*sin(i+id));
    F.cor(brejo?'406c65':'706862').lofa([[-6,44],[H*.49,27,24,k*.47],[H*.83,14,17,k]],9);
    F.cor(brejo?'40634d':'5e7357').lofa([[H*.52,27,23,k*.49],[H*.85,15,17,k],[H,5,4,k*1.14]],9);F.sai();
  }
}
function baseCaisNoNivel(F,y,w,d){
  F.em(0,y,0);
  baseCais(F,y+3.8,w-.36,d-.31,w,d,.52,'726155','ac966f');
  // Caminho frontal de descarga ao nível das soleiras.
  bloco(F,'c4ae89',0,.018,-7.66,w-.3,.083,7.32);
  for(const x of [-w/2+1.69,w/2-1.69]){F.em(x,.06,-10.08);candeeiro(F,2.69);F.sai();}
  F.sai();
}
function bairro(cen){
  const v=cen.porto,a=v.a,F=new Forma(v.P.semente+5),S=F.S;
  for(const p of v.pecas){
    const h=p.y-v.nivel+2.57;
    F.em(p.x,p.y,p.z,0,p.t);
    switch(p.k){
      case 'guindaste':guindaste(F,h);break;
      case 'barca':case 'vela':barco(cen,F,p,p.k==='vela'?fita:p.servico==='descarga'?telha:marinho);break;
      case 'comporta':eclusa(cen,F,p);break;
      case 'pontao':pontao(F,p.servico==='ronda');break;
      case 'torre':case 'farol':
        if(p.servico==='ronda')tablado(F,0,4.26,7.38,.94,-.028,3.66);
        F.cor('606a69').lofa([[-h,p.r],[-.29,p.r*.85]],10);
        F.cor(granito).lofa([[-.61,p.r*.91],[0,p.r*.91]],10);
        torre(F,p.k==='farol'?8.23:10.53,p.k==='farol'?marinho:telha,p.k==='farol');break;
      case 'carga':carga(F,p,h);break;
      case 'vigilia':vigilia(F);break;
      case 'tanque':case 'filtro':tanque(F,p);break;
      case 'mata':
        margem(F,p.r*.87,1.27);
        F.em(0,1.25,0);salgueiro(F,S.entre(6.1,10));F.sai();
        for(let i=0;i<8;i++){
          F.em(4.28*sin(i*PI/4),1.24,4.28*cos(i*PI/4));junco(F,1.36);F.sai();
        }
        break;
      default:
        baseCais(F,h,15.52,12.11,15.94,12.52,.58,'606163','ae9e86');
        for(const d of D){
          for(const e of D)bloco(F,tora,d*7.48,-h*.5,6.31*e,.46,h+2,.45);
          if(d===1&&p.k!=='bombas')pilha(F,-5,0,5.42,0,.92,p.k==='frio'?marinho:cedro,p.servico==='descarga');
        }
        galpao(F,p.k);
        if(p.k==='bombas')controle(F);
        else if(p.servico!=='descarga')ancoradouro(F,h,p.k);
    }
    F.sai();
  }
// Quatro trechos contínuos do rio, com porto antigo, estaleiro,
  // margens de limo e morros em segundo plano. Em cada núcleo habitado
  // há uma rua diante das fachadas e acesso a uma doca baixa.
  const xmin=min(v.x0-27,...v.lotes.map(p=>p.x-p.r)),xmax=max(v.x1+27,...v.lotes.map(p=>p.x+p.r)),
    zmin=min(v.z0-27,...v.lotes.map(p=>p.z-p.r)),zmax=max(v.z1+27,...v.lotes.map(p=>p.z+p.r));
  let margemId=0;
  for(const d of D)for(const eixo of D){
    const w=eixo>0?xmax-xmin:zmax-zmin, l=eixo>0?zmax-zmin:xmax-xmin;
    const b=atan2(eixo<0?d:0,eixo>0?d:0),y=v.nivel;
    F.em((xmin+xmax)*.5,y,(zmin+zmax)*.5,0,b);
    ribeira(F,w,l*.5+19,margemId++,a);
    F.sai();
  }
  const m=new T.Mesh(F.geo(),cen.materialFundo);
  m.receiveShadow=m.castShadow=true;cen.g.add(m);
}

function sinal(F,r,a,fim=false){
  for(const d of D){
    const x=d*r;
    bloco(F,a===1?ferro:carvalho,x,2.82,0,.53,5.99,.57);
    bloco(F,granito,x,.44,0,.81,1.24,.93);
    for(const y of [1.09,4.97,5.48])bloco(F,latao,x,y,0,.62,.19,.66);
    pau(F,tora,[x,4.09,0],[d*(r-1.47),5.58,0],.19);
    F.em(x,0,-.52);candeeiro(F,2.87,a===2?'a1ffd3':'ffd688');F.sai();
    if(!fim){
      pau(F,carvalho,[x,5.66,0],[x,8.37,0],.087);
      bandeira(F,a===2?verde:fita,x,8.3,0,d,1.32);
    }
  }
  bloco(F,tora,0,5.68,0,2*r+1.41,.46,.75);
  if(a===1){
    bloco(F,cal,0,5.96,0,2*r+1.67,.27,.83);
    F.em(0,5.57,-.54,0,PI);roda(F,1.11,latao,8,true);F.sai();
  }else if(!a){
    for(const d of D){
      bloco(F,latao,d*(r-.79),5.63,-.42,1.31,.14,.34);
      bloco(F,marinho,d*(r-.79),4.53,-.51,1.22,2.26,.17);
      F.em(d*(r-.79),4.52,-.63,0,PI);calice(F,0,0,0,.86);F.sai();
    }
    sino(F,0,5.47,0,1.07);
  }else{
    bloco(F,verde,0,6.04,0,2*r+1.84,.38,1.31);
    for(let i=-2;i<=2;i++){
      const x=i*r*.36;
      pau(F,latao,[x,5.71,0],[x,4.97,0],.036);
      F.em(x,4.91,0).cor('b4ffac',0,1.78).lofa([[-.25,.15],[-.14,.3],[.18,.3],[.29,.11]],7).sai();
    }
  }
}
function concordata(F,pt,d,l,t,u,nivel){
  const a=mist(t,u,.18),b=mist(t,u,.82);
  for(const q of [a,b]){
    const x=pt(q,l)[0],z=pt(q,l)[2],y=pt(q,l)[1];
    F.em(x,y,z,0,atan2(pt(u,l)[0]-pt(t,l)[0],pt(u,l)[2]-pt(t,l)[2]));
    const h=y-nivel+2.68;
    bloco(F,granito,0,-h*.5+.46,0,1.46,h+1.36,2.72);
    bloco(F,ferro,0,4.17,0,.79,6.8,1.19);
    for(const k of [1.13,6.64,7.35])bloco(F,cobre,0,k,0,.98,.29,1.44);
    bloco(F,cal,0,7.53,0,1.18,.29,1.64);
    F.em(0,7.62,0);candeeiro(F,.63,'ffd5a3');F.sai();
    F.em(-d*.51,2.11,0,0,-d*PI/2);roda(F,.79,latao);F.sai();
    F.sai();
  }
  const meio=(a+b)/2;
  for(const e of [t,u,meio-.61,meio+.61]){
    const h=e===t||e===u?1.04:.17;
    pau(F,ferro,pt(e,l-d*.74,h),pt(e,l,h),.164,6);
    pau(F,cobre,pt(e,l,h-.16),pt(e,l,h+.19),.233,7);
    if(h<.2)pau(F,ferro,pt(e,l,h),pt(e,l-d*.72,-.39),.142);
  }
  const liga=(p,q)=>{
    pau(F,'94aeb6',p,q,.111,7);
    for(let i=0;i<4;i++){
      const j=(i+.5)/4;
      pau(F,ferro,p.map((v,k)=>mist(v,q[k],j-.023)),p.map((v,k)=>mist(v,q[k],j+.023)),.144,6);
    }
  };
  liga(pt(t,l,1.04),pt(a,l,6.83));liga(pt(a,l,6.83),pt(meio-.61,l,.17));
  liga(pt(u,l,1.04),pt(b,l,6.83));liga(pt(b,l,6.83),pt(meio+.61,l,.17));
}
function ponte(cen,c){
  const {F,K}=cen.salas[c.a],a=cen.porto.a,w=c.meia+.26,r=yaw(c),nivel=cen.nivel;
  const pt=(t,l,h=0)=>{const [x,z]=centro(c,t,l);return [x,cota(c,t)+h,z];};
  const corte=(s,l,d)=>{
    let a=1e4;
    const p=pt(d>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*d;
      if(k>1e-4)a=min(a,(f.d-f.nx*p[0]-f.nz*p[2])/k);
    }
    return d>0?a:c.L-a;
  };
  const ini=D.map(d=>corte(cen.P.salas[c.a],w*d,1)),fim=D.map(d=>corte(cen.P.salas[c.b],w*d,-1));
  const p=min(c.sa,...ini)-.31,q=max(c.sb,...fim)+.31;
  const pedra=!a&&c.b%3===0;
  K.cor(pedra?'c1ab91':['ae753f','827673','96714e'][a],r);K.o=12+(pedra?5:1);
  for(const [i,j] of [[p,c.sa+1.2],[c.sa+1.2,c.sb-1.2],[c.sb-1.2,q]]){
    K.quad(pt(i,-w,.023),pt(j,-w,.023),pt(j,w,.023),pt(i,w,.023));
    F.cor(a===1?ferro:tora).quad(pt(i,w,-.615),pt(j,w,-.615),pt(j,-w,-.615),pt(i,-w,-.615));
    for(const d of D){
      const t=[pt(i,d*w,.023),pt(j,d*w,.023),pt(j,d*w,-.63),pt(i,d*w,-.63)];
      F.cor(a===1?ferro:tora).quad(...(d<0?t.reverse():t));
      pau(F,a===1?aco:carvalho,pt(i,d*(w-.19),.06),pt(j,d*(w-.19),.06),.084,4);
      pau(F,a===1?latao:tora,pt(i,d*w,-.48),pt(j,d*w,-.48),.153,4);
    }
  }
  const bascula=a===1&&(c.a===0||c.b===4);
  for(const d of D){
    const k=d===1?1:0,t=ini[k]+.69,u=fim[k]-.69,l=w*d;
    const n=max(2,Math.round((u-t)/(a===2?3.31:3.84)));
    for(let i=0;i<=n;i++){
      const j=mist(t,u,i/n),x=pt(j,l),h=x[1]-nivel+2.82;
      const forte=!i||i===n||i%3===1;
      F.em(...x,0,r);
      if(forte&&!bascula){
        bloco(F,a===1?granito:carvalho,0,-h*.5-.19,0,.54,h,.57);
        pau(F,tora,[0,-1.65,0],[-d*1.97,-.16,0],.17);
      }
      const C=a===1?ferro:carvalho;
      bloco(F,C,0,.14,0,.283,1.97,.317);
      bloco(F,a===2?'b2a36e':latao,0,1.11,0,.392,.174,.42);
      if(forte&&!bascula&&((i+c.b)%2===0||a===1)){
        F.em(0,1.12,0,0,0,0,.63);candeeiro(F,.73,a===2?'b8ffad':'ffce89');F.sai();
      }
      F.sai();
      if(i===n)continue;
      const b=mist(t,u,(i+1)/n);
      if(a===1){
        for(const h of [.34,1.03])pau(F,h<1?ferro:aco,pt(j,l,h),pt(b,l,h),.089,5);
        if(!bascula)pau(F,ferro,pt(j,l,i%2?.34:1.03),pt(b,l,i%2?1.03:.34),.079);
      }else{
        cabo(F,pt(j,l,1.03),pt(b,l,1.03),a===2?.31:.183,.071,a===2?'aca667':'dabc84');
        if(!a)pau(F,tora,pt(j,l,.36),pt(b,l,.36),.096);
      }
    }
    if(bascula)concordata(F,pt,d,l+d*.64,t,u,nivel);
  }
  for(const o of [c.pa,c.pb]){
    cen.cortina(o);
    const portal=o.selo||o===c.pb&&(!c.a&&a!==1||cen.P.salas[c.b].tipo==='arena');
    F.em(o.x,o.y,o.z,0,r);
    if(portal)sinal(F,o.meia+.31,a);
    else for(const d of D){
      F.em(d*(o.meia+.36),0,0,0,PI);
      candeeiro(F,2.28,a===2?'baffad':'ffd599',a===0);F.sai();
    }
    F.sai();
  }
}

function arrimo(F,l,h,H,id){
  const m=ceil((h-l)/3.47);
  if(h-l<.97)return;
  const z=.83;
  for(let i=0;i<=m;i++){
    const x=mist(l+.22,h-.22,i/m);
    bloco(F,carvalho,x,-H*.5-.9,z,.41,H+1.91,.56);
    for(const y of [-.43,-H+.57])bloco(F,ferro,x,y,z,.51,.22,.66);
    if(i===m)break;
    const u=mist(l+.22,h-.22,(i+1)/m),v=(u+x)*.5;
    for(let j=0;j<ceil(H/.81);j++)
      bloco(F,j%2?'765338':'654534',v,-.42-j*.81,.55,u-x,.79,.36);
    for(let j=0;j<floor(H/2.93);j++){
      const t=-j*2.93;
      pau(F,tora,[x,t-.33,z],[u,t-3.18,z],.153,4);
      pau(F,tora,[x,t-3.18,z],[u,t-.33,z],.167,4);
      bloco(F,'815337',v,t-3.16,z,u-x,.32,.29);
    }
    moita(F,'588241',v,-.18,.65,(u-x)*.71,.47);
    if((id+i)%3!==1)moita(F,'436334',v,-.48,.84,.56,F.S.entre(.67,1.77));
    moita(F,'5b6554',v,-H+.17,.96,(u-x)*.57,.68);
    F.em(v,-H+.31,1.42);junco(F,1.43);F.sai();
  }
}
// Muro do cais com uma linha de maré contínua. A borda da várzea recebe
// terraços baixos no lugar das pilastras do cais e da ilha.
// A mesa de fiscalização fica na borda efetivamente fechada da sala.
// Entre duas alternativas, prefere o fundo de cena que se vê ao chegar.
function postoDoCais(cen,s){
  if(!['guarnicao','tesouro'].includes(s.tipo))return;
  const q=cen.P.corr.find(b=>b.b===s.id),res=[];
  cen.arestas(s,1.03,e=>{
    const nx=sin(e.yaw),nz=cos(e.yaw);
    for(const [l,h] of e.tr){
      if(h-l<4.46)continue;
      const w=min(10.2,h-l-.24),u=(l+h)/2;
      const x=e.cx+u*nz,z=e.cz-u*nx;
      const a=x+nx*2.25,b=z+nz*2.25,r=hypot(w/2,2.33);
      if(cen.porto.lotes.some(v=>hypot(v.x-a,v.z-b)<r+v.r+.23)||
        cen.P.formas.some(f=>f!==s.f&&geo.sd(f,a,b)<r+.34))continue;
      const frente=nx*q.dx+nz*q.dz;
      const nota=frente*3.8+w*.72-abs(frente-.76)*2.7;
      res.push({nota,i:e.i,l,u,w,x,z,t:e.yaw});
    }
  });
  const p=res.sort((a,b)=>b.nota-a.nota)[0];
  if(p)(cen.porto.postos??=[]).push({...p,sala:s.id});
  return p;
}
function fiscalizacao(cen,s,F,w,H){
  const a=cen.porto.a,deposito=s.tipo==='tesouro',x=w*.5-.32;
  const c=deposito?'955036':a===2?verde:a===1?'264d68':marinho;
  const C=a===2?tora:a===1?ferro:carvalho;
  const altura=deposito?3.71:4.07;
  tablado(F,0,2.24,w,4.47,-.04,H+2.17);
  // Toldo de duas águas, com bainha à frente e contraventamento traseiro.
  for(const b of D){
    const u=x*b;
    for(const z of [.27,4.11]){
      bloco(F,C,u,(altura-H-2)*.5,z,.241,altura+H+2.18,.261);
      bloco(F,latao,u,altura-.13,z,.302,.244,.314);
      pau(F,tora,[u,altura-.96,z],[u-b*.92,altura,z],.117,4);
    }
    bloco(F,C,u,altura,2.21,.23,.29,4.37);
    pau(F,C,[u,altura,4.13],[u,altura+1.14,2.45],.153,4);
    pau(F,C,[u,altura,.26],[u,altura+1.14,2.45],.153,4);
    if(!deposito){
      bloco(F,C,u,altura+.41,2.45,.156,2.33,.158);
      bandeira(F,a===1?'ee922f':a===2?verde:fita,u,altura+1.51,2.45,-b,.79);
    }
  }
  for(const z of [.22,4.14])bloco(F,C,0,altura,z,w,.224,.313);
  bloco(F,latao,0,altura+1.27,2.45,w,.189,.187);
  for(const [z0,z1,h] of [[.015,2.45,-1.12],[4.41,2.45,-1.12]]){
    const j=z0<1,n=9;
    for(let i=0;i<n;i++){
      const tinta=i===1||i===7?'d7bc81':c,xx=w*((i+.5)/n-.5);
      F.em(xx,altura+1.24+h*.5,(z0+z1)*.5,atan2(-h,z0-z1));
      bloco(F,tinta,0,0,0,w/n,.156,hypot(h,z0-z1));F.sai();
      if(j)bloco(F,tinta,xx,altura-.244,.096,w/n,.6,.136);
    }
  }
  // Balcão para vedar a transferência entre o convés e o posto.
  bloco(F,tora,0,.569,.23,w-.18,1.278,.59);
  bloco(F,cedro,0,1.239,.22,w-.11,.154,.87);
  for(const b of D)bloco(F,C,b*(x-.047),.58,-.111,.244,1.22,.161);
  bloco(F,c,0,.67,-.118,1.21,1.22,.109);
  F.em(0,.69,-.197,0,PI);calice(F,0,0,0,.82);F.sai();
  for(const b of D){
    F.em(b*x,altura-.06,.16,0,0,0,.71);sino(F,0,-.08,0);F.sai();
    if(b===1&&deposito)continue;
    bloco(F,c,b*(x-.69),2.47,3.96,1.03,2.81,.117);
    F.em(b*(x-.69),2.64,3.879,0,PI);calice(F,0,0,0,.71);F.sai();
  }
  if(!deposito){
    F.em(-x+.74,1.306,.31,0,0,0,.69);candeeiro(F,.92,a===2?'aeffb9':'ffd087');F.sai();
    bloco(F,'ead6ae',.26,1.342,.24,.91,.072,.57);
    lacre(F,.55,1.386,.19,.105);
    pilha(F,0,-.046,2.99,0,min(.94,w*.126),cedro,w>6.61);
  }else{
    pilha(F,-x*.37,-.047,2.67,0,min(1.11,w*.11),marinho,w>6.29);
    F.em(x*.6,-.05,2.82);F.gruda(PECAS.barril());F.sai();
  }
}
function cais(cen,s,F,K){
  const posto=postoDoCais(cen,s);
  const a=cen.porto.a,y=s.y,n=cen.nivel;
  const r=s.f.pts,cor=a===0?(s.id%2?'c7ac88':'a47951'):a===1?'818a95':'859071';
  cen.poligono(K,s.f,y,cor,!a?(s.id%2?6:1):a===1?7:0);
  for(let i=0;i<r.length;i++){
    const x=r[i],z=r[(i+1)%r.length],p=(q,h,d)=>[s.cx+(q[0]-s.cx)*d,h,s.cz+(q[1]-s.cz)*d];
    function faixa(c,t0,t1,f0,f1){
      const u=[p(x,t0,f0),p(z,t0,f0),p(z,t1,f1),p(x,t1,f1)];
      if((z[0]-x[0])*(x[1]-s.cz)-(z[1]-x[1])*(x[0]-s.cx)<0)u.reverse();
      F.cor(c).quad(...u);
    }
    faixa(a===2?'506047':'3e494b',n-3.41,n+.49,1.086,1.04);
    faixa(a===2?'73604a':'62666b',n+.49,y-.52,1.04,1.016);
    faixa(a===2?'668744':a===1?'74878c':'c09f77',y-.52,y,1.016,1);
  }
  cen.arestas(s,1.03,e=>{
    F.em(e.cx,y,e.cz,0,e.yaw);
    if(posto?.i===e.i){
      F.em(posto.u,0,0);
      fiscalizacao(cen,s,F,posto.w,y-n);F.sai();
      e.tr=e.tr.flatMap(([l,h])=>l===posto.l?[[l,posto.u-posto.w*.5-.14],[posto.u+posto.w*.5+.14,h]]:[[l,h]]);
    }
    for(const [l,h] of e.tr){
      if(h-l<.49)continue;
      const w=h-l;
      if(a===2){
        arrimo(F,l,h,y-n,e.i);
        for(let i=0;i<floor(w/1.45);i++){
          const x=l+.78+i*1.45;
          moita(F,F.S.um(['557941','87a94a','417955']),x,-.071,.19,.97,.49);
          F.em(x,.16,.17);junco(F,F.S.entre(.57,1.2),9);F.sai();
          if((i+e.i)%4===0){
            F.em(x,n-y,.47);junco(F,1.67);F.sai();
          }
        }
      }else{
        const m=max(1,ceil(w/3.79));
        for(let i=0;i<=m;i++){
          const z=.09,x=mist(l+.17,h-.17,i/m),H=y-n+2.6;
          if(i===m&&w<1.29)continue;
          const d=a===1?.46:.32;
          bloco(F,a===1?granito:carvalho,x,-H/2+.37,z,d,H+1.36,d);
          bloco(F,a===1?aco:latao,x,1.08,z,d+.13,.161,d+.13);
          if(i%2===0){
            bloco(F,a===1?'69777b':carvalho,x,-H*.5-.14,.46,d+.29,H,.93);
            bloco(F,a===1?cal:ferro,x,-.57,.51,d+.42,.29,.97);
            bloco(F,a===1?ferro:cedro,x,n-y+.72,.56,d+.35,.41,.88);
          }
          if(i===m||w<1.29)break;
          const b=mist(l+.17,h-.17,(i+1)/m);
          if(w>1.51){
            bloco(F,a===1?aco:tora,(x+b)/2,-.44,.29,b-x,.27,.51);
            bloco(F,a===1?ferro:carvalho,(x+b)/2,n-y+.36,.58,b-x,.28,.48);
          }
          if(!a)cabo(F,[x,.99,z],[b,.99,z],.24,.076);
          else{
            bloco(F,ferro,(x+b)/2,.51,z,b-x,.96,.22);
            bloco(F,aco,(x+b)/2,1.03,z,b-x,.12,.28);
            if((i+e.i)%2===1)bloco(F,latao,(x+b)/2,.64,z,.31,.44,.29,.21);
          }
        }
      }
    }
    F.sai();
  });
  for(const p of s.plat){
    const l=geo.afasta(p.f,p.rampa),r=p.f.pts;
    K.o=5;K.cor(a===2?'788675':'a48e78');
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      const pts=[[l[i][0],y+.012,l[i][1]],[l[j][0],y+.012,l[j][1]],
        [r[j][0],y+p.h,r[j][1]],[r[i][0],y+p.h,r[i][1]]];
      if((l[j][1]-l[i][1])*(r[j][0]-l[i][0])<(l[j][0]-l[i][0])*(r[j][1]-l[i][1]))pts.reverse();
      K.quad(...pts);
    }
    cen.poligono(K,p.f,y+p.h,a===2?'81957f':'bb986d',a===2?4:1);
    if(s.tipo==='arena'){
      const M=cen.pintura,R=p.f.R;
      M.em(p.f.cx,y+p.h+.024,p.f.cz,0,atan2(s.fx,s.fz));
      const pt=(t,u)=>[sin(t)*R*u,0,cos(t)*R*u];
      for(let i=0;i<96;i++){
        const t=TAU*i/96,j=t+TAU/96;
        for(const [u,w] of [[.24,.011],[.65,.009],[.71,.023],[.84,.012]])
          M.cor(u===.71?'3b7561':'dab574').quad(pt(t,u),pt(t,u+w),pt(j,u+w),pt(j,u));
        if(i%12===0){
          M.cor('d1ac62').quad(pt(t,.27),pt(t-.054,.53),pt(t,.638),pt(t+.054,.53));
          M.cor('4b705f').quad(pt(t+.39,.35),pt(t+.231,.51),pt(t+.39,.62),pt(t+.549,.51));
        }
      }
      M.sai();
    }
  }
}
// O registro do recalque cabe inteiro no disco da planta antes de se
// juntar à sala. O diâmetro e a profundidade usam a mesma unidade.
function recalque(F,r){
  const e=min(r,.79),h=1.31/e+.13,azul='235467',tinta='cb432e',ouro='f2b75e';
  F.em(0,0,0,0,0,0,e);
  // Flange de assentamento, quatro parafusos e retorno de cobre.
  F.cor('55525a').lofa([[-.21,.9],[.13,.94],[.23,.83]],12);
  F.cor(ferro,.36).lofa([[.18,.78],[.31,.77]],12);
  for(const b of D)for(const d of D){
    F.em(b*.42,.3,d*.49).cor(latao,.51).lofa([[-.02,.102],[.1,.093]],6).sai();
  }
  F.em(0,0,-.19);
  F.cor(azul,.31).lofa([[.26,.54],[.53,.54],[.68,.36],[h-.91,.36],
    [h-.72,.486],[h-.46,.48],[h-.31,.32]],12);
  F.cor(latao,.41).lofa([[.51,.551],[.6,.551]],12);
  F.cor(ferro,.37).lofa([[h-.49,.49],[h-.37,.425]],12);
  for(const d of D){
    F.cor(cobre,.52).curva([[d*.31,h-.67,0],[d*.58,h-.67,0],
      [d*.69,h-.77,0],[d*.69,.27,0]],.132,8);
    F.em(d*.69,0,0).cor(latao,.37).lofa([[.12,.18],[.48,.18]],8);
    F.cor(ferro,.28).lofa([[.39,.19],[.47,.19]],8);
    F.sai();
  }
  F.sai();
  // Inclinação conjunta do corpo do mancal, eixo e volante. O cubo
  // atravessa o aro de apoio e fica preso por porca sextavada à frente.
  F.em(0,h,.284,-.67);
  F.em(0,0,0,PI/2);
  F.cor(azul,.37).lofa([[-.87,.33],[-.42,.36],[-.37,.28]],12);
  F.cor(ouro,.47).lofa([[-.47,.38],[-.37,.38]],12);
  F.cor(ferro,.43).lofa([[-.41,.164],[.079,.164]],10);
  F.cor(tinta,.31).lofa([[-.096,.574],[-.067,.679],[.038,.706],
    [.096,.652],[.096,.559],[.052,.514],[-.046,.514],[-.096,.574]],24,{t0:0,t1:0});
  F.cor('ed7845',.34).lofa([[.086,.639],[.112,.628],[.112,.58],[.086,.568]],24,{t0:0,t1:0});
  F.cor(tinta,.43).lofa([[-.099,.232],[.09,.238],[.138,.176]],12);
  F.cor(ouro,.52).lofa([[.127,.144],[.191,.144]],6);F.sai();
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,0,.52+TAU*i/5);
    bloco(F,tinta,0,.37,.012,.135,.412,.109,0,.31);
    if(i===0){
      pau(F,ouro,[0,.59,.04],[0,.59,.31],.069,8);
      F.em(0,.59,.29).cor(ferro,.34).bola(.124,.124,.144,9,6).sai();
    }
    F.sai();
  }
  F.sai().sai();
}
function amarra(F){
  F.cor(granito).lofa([[-.11,.74],[.32,.79]],9);
  F.cor(ferro,.39).lofa([[.23,.41],[1.04,.34],[1.19,.57],[1.32,.56]],9);
  for(let i=0;i<4;i++)aro(F,i%2?'c4935b':'e4ad6c',0,.43+i*.16,0,.44,.093,11);
  for(const d of D)bloco(F,ferro,d*.49,.96,0,.44,.21,.27);
}
// A derivação sai sob o piso e reaparece com cotovelo do lado do rio.
// Sem tubos altos atravessando o personagem ou a soleira de uma porta.
function derivacao(cen,s,o){
  const {x,z}=o;
  for(const f of s.f.pl){
    const l=f.d-x*f.nx-z*f.nz;
    if(l<=o.r+.27||l>8.7)continue;
    const u=x+l*f.nx,v=z+l*f.nz;
    if(cen.porto.postos?.some(p=>hypot(u-p.x,v-p.z)<p.w*.5+1.08))continue;
    if(s.f.pl.some(g=>g!==f&&g.d-g.nx*u-g.nz*v<1.07))continue;
    if(cen.P.corr.some(c=>(c.a===s.id||c.b===s.id)&&
      abs((u-c.ax)*c.dz-(v-c.az)*c.dx)<c.meia+2.47))continue;
    const perto=q=>{
      const a=q.x-x,b=q.z-z,t=lim(a*f.nx+b*f.nz,0,l);
      return q!==o&&hypot(a-t*f.nx,b-t*f.nz)<(q.r||.55)+.36;
    };
    if(s.quebra.some(perto)||s.props.some(perto))continue;
    return {l,u,v,t:atan2(-f.nx,-f.nz)};
  }
}
function tomada(F,s,nivel,d){
  const {l,u,v,t}=d;
  F.em(u,s.y,v,0,t);
  bloco(F,ferro,0,.009,l*.5,.67,.066,l);
  for(const b of D)bloco(F,cobre,b*.208,.042,l*.5,.079,.023,l);
  for(let i=0;i<floor(l/.46);i++)bloco(F,aco,0,.055,i*.46+.16,.53,.036,.078);
  // Placa de inspeção por dentro, flange e mergulhador por fora.
  bloco(F,'365b64',0,.65,-.07,1.12,1.34,.57);
  bloco(F,aco,0,.59,.219,.82,.77,.061);
  for(const b of D)for(const k of D)bloco(F,latao,b*.31,.57+k*.26,.269,.069,.069,.062);
  bloco(F,ferro,0,.58,-.63,.92,.93,.79);
  F.cor(cobre,.5).curva([[0,.59,-.97],[0,.59,-1.38],[0,.42,-1.61],[0,nivel-s.y-1.45,-1.61]],.24,9);
  pau(F,latao,[0,.59,-1.04],[0,.59,-1.24],.321,10);
  for(const y of [-.32,nivel-s.y+.37]){
    bloco(F,ferro,0,y,-.98,.29,.177,1.32);
    pau(F,latao,[0,y-.13,-1.61],[0,y+.13,-1.61],.31,9);
  }
  F.sai();
}
function cofreControle(F,r){
  F.em(0,0,0,0,0,0,min(.92,r*.92));
  bloco(F,'575153',0,.13,0,1.53,.44,1.19);
  bloco(F,'34545d',0,.83,0,1.33,1.17,.94);
  bloco(F,ferro,0,.89,.52,1.11,.94,.14);
  bloco(F,latao,0,1.37,0,1.47,.145,1.1);
  for(const d of D){
    bloco(F,aco,d*.34,.87,.603,.076,.57,.029);
    bloco(F,d>0?verde:telha,d*.34,.88+d*.15,.68,.28,.17,.17);
  }
  F.sai();
}
function baliza(F,h,r,a,porta){
  const c=a===2?'c2ff9d':'ffbc66',metal=a===1?aco:carvalho;
  F.cor(metal,.24).lofa([[-.19,r*.96],[.21,r*.91],[.29,r*.65],[h-.36,r*.58],[h-.31,r*.82]],8);
  F.cor(c,0,2.1).lofa([[h-.34,r*.72],[h+.16,r*.81]],8);
  F.cor(metal,.24).lofa([[h+.14,r*.98],[h+.24,r*.94],[h+.41,r*.44]],8);
  F.cor(latao,.33).lofa([[h+.37,r*.36],[h+.47,r*.37]],8);
  if(porta&&a!==2){
    bloco(F,marinho,0,.55,r*.61,.74*r,.47,.117);
    calice(F,0,.55,r*.61+.077,r*.57);
  }
}
// Em vez de uma base por objeto, une as cargas de cada trecho entre
// acessos em faixas de estiva. Não altera a lista de quebráveis.
function setores(cen,s,a,usos){
  const F=cen.pintura;
  const base=s.y+.018;
  const portais=cen.P.corr.filter(c=>c.a===s.id||c.b===s.id);
  const b=portais.map(c=>yaw(c)+(c.b===s.id?PI:0));
  const ang=t=>((t%TAU)+TAU)%TAU;
  const setor=b[0],partes=b.map(v=>ang(v-setor)).sort((a,b)=>a-b);
  partes.push(TAU);
  const qs=[...s.quebra,...s.props.filter(o=>!o.solto&&!o.luz&&!usos.has(o)&&
    o.t!=='vazio'&&o.t!=='lago'&&(a!==2||o.t!=='arvore'))];
  const raio=t=>{
    const nx=sin(t+setor),nz=cos(t+setor);
    let r=1e3;
    for(const f of s.f.pl){
      const d=nx*f.nx+nz*f.nz;
      if(d>1e-5)r=min(r,(f.d-s.cx*f.nx-s.cz*f.nz)/d);
    }
    return r;
  };
  const arcos=qs.map(o=>{
    const t=ang(atan2(o.x-s.cx,o.z-s.cz)-setor);
    const d=hypot(o.x-s.cx,o.z-s.cz);
    return {t,d,fundo:raio(t)-d+(o.r||.55)+.49};
  }).sort((a,b)=>a.t-b.t);
  for(let k=1;k<partes.length;k++){
    const g=partes[k-1],h=partes[k],trechos=[];
    for(const o of arcos){
      if(o.t<=g||o.t>=h)continue;
      let t=trechos.at(-1);
      if(!t||(o.t-t.fim)*o.d>7.27){
        t={ini:o.t,fim:o.t,r:o.d,fundo:o.fundo};trechos.push(t);
      }
      t.fim=o.t;t.r=min(t.r,o.d);t.fundo=max(t.fundo,o.fundo);
    }
    for(const p of trechos){
      const l=max(g+2.66/p.r,p.ini-1.67/p.r);
      const u=min(h-2.66/p.r,p.fim+1.67/p.r);
      if((u-l)*p.r<1.77)continue;
      const n=max(4,ceil((u-l)*p.r/.55)),prof=min(p.fundo+.32,s.R*.425);
      const pt=(j,z)=>{
        const t=mist(l,u,j/n),r=raio(t)-z;
        return [s.cx+r*sin(t+setor),base,s.cz+r*cos(t+setor)];
      };
      const faixa=(cor,j,m,f,g)=>{
const v=[pt(j,f),pt(m,f),pt(m,g),pt(j,g)];
        F.cor(cor).quad(...v);
      };
      // Faixas em uma única superfície. As cores se encontram por aresta.
      for(let j=0;j<n;j++){
        const aviso=a===2?'b3a470':a===1?'bd8e57':'dcb371';
        const madeira=a===2?(j%2?'898056':'90855a'):a===1?(j%2?'54636c':'4b5963'):(j%2?'77563f':'826147');
        faixa(madeira,j,j+1,.44,prof-.36);
        faixa(aviso,j,j+1,prof-.36,prof-.28);
        faixa(madeira,j,j+1,prof-.28,prof-.155);
        if(j<=1||j>=n-2||a===1&&j%3===0)faixa(aviso,j,j+1,prof-.155,prof);
      }
    }
  }
}
function mobiliar(cen,s,F){
  const a=cen.porto.a,posto=s.tipo==='guarnicao',abrigo=s.tipo==='santuario';
  const aberturas=cen.P.corr.filter(c=>c.a===s.id||c.b===s.id);
  // Cada válvula ocupa um obstáculo já existente, voltado para quem
  // opera pela praça. Só instala se houver acesso livre à parede do canal.
  const usos=new Map();
  if(a===1&&!abrigo){
    const alvos=cen.porto.pecas.filter(p=>p.k==='comporta'||p.k==='bombas');
    const candidatos=[];
    for(const o of s.props){
      if(o.solto||o.luz||o.t==='vazio'||o.r<.51||o.r>1.27)continue;
      const d=derivacao(cen,s,o);
      if(!d)continue;
      const i=min(...alvos.map(p=>hypot(p.x-o.x,p.z-o.z)))+d.l;
      candidatos.push({o,d,i});
    }
    const p=candidatos.sort((a,b)=>a.i-b.i)[0];
    if(p){usos.set(p.o,p.d);tomada(F,s,cen.nivel,p.d);}
    for(const t of candidatos)if(t!==p&&t.o.t==='coluna'){
      usos.set(t.o,{...t.d,inspecao:true});tomada(F,s,cen.nivel,t.d);
    }
  }
  for(const o of s.props){
    if(o.solto||o.t==='vazio')continue;
    const inicio=F.p.length,r=o.t==='arvore'?.5:o.r;
    const d=usos.get(o),t=d?d.t:atan2(s.cx-o.x,s.cz-o.z);
    const porta=aberturas.some(c=>abs((o.x-c.ax)*c.dz-(o.z-c.az)*c.dx)<c.meia+3.3);
    F.em(o.x,o.y,o.z,0,t);
    if(o.luz)baliza(F,o.luzY||1.52,r,a,porta);
    else if(o.t==='lago'){
      F.cor('6a7361').lofa([[-.13,o.r],[.43,o.r]],16);
      F.cor('4baabc',.29,.33).lofa([[.36,.88*o.r],[.47,.88*o.r]],16);
      aro(F,aco,0,.46,0,.943*o.r,.08,16);
      if(a===2)for(let i=0;i<6;i++){
        F.em(o.r*.69*sin(i*PI/3),.42,o.r*.69*cos(i*PI/3));junco(F,1.03);F.sai();
      }
    }else if(a===2){
      moita(F,'5d7247',0,.39,0,r,.76);
      F.em(0,.61,0);junco(F,abrigo?1.14:.81);F.sai();
    }else if(d&&!d.inspecao)recalque(F,r);
    else if(d){
      // Pedestal baixo de inspeção, com tampa para leitura dos dutos.
      F.cor('476572').lofa([[-.14,r*.94],[.46,r*.89],[.52,r*.75]],8);
      F.cor(ferro).lofa([[.5,r*.87],[.64,r*.87]],8);
      for(let i=-1;i<=1;i++)bloco(F,aco,0,.645,i*.166,.49,.042,.068);
    }else if(a===1&&o.t==='suporte'&&posto)cofreControle(F,r);
    else if(posto&&porta){
      F.em(0,0,0,0,0,0,min(r,1.02));
      F.cor(tora).lofa([[-.13,.82],[.24,.81],[.31,.51],[1.54,.46]],8);
      F.cor(latao,.19).lofa([[1.49,.61],[1.61,.58]],8);
      bloco(F,marinho,0,1,.456,.77,.87,.116);
      calice(F,0,1,.549,.59);F.sai();
    }else{
      const empilha=r>1.06&&!abrigo;
      pilha(F,0,0,0,0,min(.96,r/(empilha?1.95:1.26)),abrigo?verde:posto?marinho:cedro,empilha);
    }
    B.KITLOCAL.caber(F,o,inicio);
    F.sai();
  }
setores(cen,s,a,usos);
  const o=s.aoi;
  if(o){
    F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
    if(s.tipo==='tesouro')F.gruda(PECAS.bau());
    else if(o.fonte){
      F.cor(cal).lofa([[-.17,1.42],[.33,1.39],[.8,1.62]],12);
      F.cor(cobre,.39).lofa([[.67,1.55],[.71,1.66],[.89,1.66],[.89,1.46],[.68,1.46]],12,{t0:0,t1:0});
      F.cor('49cfc5',.28,.35).lofa([[.74,1.49],[.83,1.5]],12);
      // Bomba manual do entreposto e tubo de cobre voltado para a pia.
      F.cor(verde).lofa([[.71,.46],[1.06,.4],[1.14,.24],[2.11,.21],[2.21,.29]],10);
      for(const y of [1.17,2.07])F.cor(latao,.45).lofa([[y,.28],[y+.11,.28]],10);
      pau(F,cobre,[0,2.08,0],[0,1.79,-.94],.091);
      pau(F,ferro,[-.31,1.79,-.94],[.31,1.79,-.94],.083);
      F.cor(cobre,.46).curva([[0,1.69,0],[0,1.69,.81],[0,1.46,.91]],.151,8);
      F.cor('8bfbff',.2,.57).curva([[0,1.51,.91],[0,1.22,1.03],[0,.79,1.06]],.072,7);
      aro(F,'a3fbff',0,.849,1.06,.224,.028,14,.23);
    }else if(!s.id)F.cor(tora).lofa([[-.13,.61],[.13,.51]],9);
    else{F.gruda(PECAS.braseiro());cen.chamas.push({x:o.x,y:o.y+1.4,z:o.z,k:'fogueira',e:.89,sala:s.id});}
    F.sai();
  }
  if(!s.saida)return;
  const {x,z}=s.saida,y=cen.P.altura(x,z),rot=atan2(s.fx,s.fz);
  F.em(x,y,z,0,rot+PI);sinal(F,2.61,a,true);F.sai();
  window.BT.KITLOCAL.saida(cen,s,0x8adeff);
}

const temas=[
  ['175eae','69c6e8','ffd4a5','adc9cf','ffdf9c','d0edff','aa7467','146c8a',3.31,1.34,.0068],
  ['171842','554782','e46a5c','586681','acbcff','a6c9ff','845451','214172',2.24,1.63,.0083],
  ['256482','66b5b6','ffe3a1','7fa7a3','ffeeae','ceefdf','6a8759','216b67',2.89,1.47,.0097]
];
B.CENARIOS.x05=class PortoEspolio extends B.CENARIOS.x05{
  constructor(P){
    super(P);
    const a=P.andar,c=P.corr[0],[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=temas[a];
    this.nivel=min(...P.salas.map(s=>s.y))-[1.88,2.21,1.42][a];
    this.porto=new Porto(P,this.nivel);this.pintura=new Forma(1008);
    this.k.bosque=a===2;
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,
      denL:den*.81,bruma:[.003,.009,.006][a],brumaL:.007,mar,
      dir:[-c.dz*.62-c.dx*.11,.92,c.dx*.62-c.dz*.11],lua:[c.dx-c.dz*.39,.27,c.dz+c.dx*.39],
      est:a===1?.69:.02,corLua:luz,tamLua:.071,sol:a!==1,grade:{exp,sat:1.08}});
  }
  sala({s,F,K}){cais(this,s,F,K);mobiliar(this,s,F);}
  ponte(c){ponte(this,c);}
  fundo(){
    if(this.pintura.p.length){
      const m=new T.Mesh(this.pintura.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.68}));
      m.receiveShadow=true;this.g.add(m);
    }
    this.pintura=null;
    this.mar.position.y=this.nivel;
    this.mar.visible=true;
    this.mar.material.fragmentShader=`
      varying vec3 vW; uniform float uTempo; uniform vec3 uA,uB,uM,uF;
      ${B.RUIDO}
      void main(){
        vec2 p=vW.xz;float d=distance(cameraPosition,vW);
        float t=uTempo;
        float n=ruido(vec3(p*.16,t*.23));
        vec2 q=mat2(.82,-.57,.57,.82)*p;
        float r=ruido(vec3((q-vec2(t*.46,0.))*vec2(.71,2.44)+n*2.,t*.36));
        float s=ruido(vec3((p+vec2(.17*t,0.))*vec2(.54,1.72)+n*1.3,t*.49));
        vec3 c=mix(uA*.43,uA*1.56,n);
        c+=mix(uB,uM,.79)*(.103*n+.053*r+.098*smoothstep(.61,.88,s));
        c+=vec3(.36,.51,.56)*smoothstep(.737,.9,r*.58+s*.42)*(.13+n*.27);
        gl_FragColor=vec4(mix(c,uF,smoothstep(36.,157.,d)),1.);
      }`;
    bairro(this);
  }
};
})(window.BT,window.THREE);
