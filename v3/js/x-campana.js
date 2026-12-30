// X27 • O sino de Sant’Almira. PROPOSTA dos quatro marcos para o Bonfire Nexus.
// +Z junto à estrada, Y0 no encontro com o terreno. Métodos de corte da oficina X26.
(function(B){
'use strict';
const {sin,cos,PI,hypot}=Math,H=PI/2,par=[-1,1],pt=(x,y,z)=>({x,y,z});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)), cor=(F,c)=>Array.isArray(c)?F.cor(...c):F.cor(c);
const linho='fff4d9',creme='e6d9be',giz='efe6d2',cal='d6c9b6',calcario='bab0a3',chuva='938d90',
  laje='676672',marmore='a5a0a0',xisto='504e5b',grafite='33303d',breu='1d1b26',sombra='262332',
  barro='b94632',ceramica='d65f33',terra='8b3534',rubro='a12638',vinho='641d32',
  madeira='865443',viga='613931',cedro='a86442',pinho='c78c59',couro='674336',erva='9d856a',
  ferro=['313142',.49],aco=['485369',.49],azul=['6682a6',.4],frio=['b6d7e8',.42],
  cobre=['ae6039',.43],latao=['dd9445',.39],ouro=['ffd27a',.38],fogo=['ffb14e',0,1.15],eter=['ffe9ab',0,2.05];
const ret=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const los=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const disco=(x,y,r,n=8)=>seq(n,i=>[x+r*cos((2*i+1)*PI/n),y+r*sin((2*i+1)*PI/n)]);
function unir(F,P,Q,sem=[]){
  for(let i=0;i<P.length;i++){
    const j=(i+1)%P.length;
    if(!sem.includes(i))F.quad(P[i],P[j],Q[j],Q[i]);
  }
}
// Extremos (e,d,b,t,-,+). Uma só tampa em cada junta entre sólidos.
function caixa(F,c,x,X,y,Y,z,Z,sem='b'){
  if(x>X)[x,X]=[X,x];
  const a=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],b=a.map(([u,v])=>[u,v,Z]);
  cor(F,c);unir(F,a,b,[...sem].map(k=>'bdte'.indexOf(k)));
  if(!sem.includes('-'))F.quad(...a.reverse());
  if(!sem.includes('+'))F.quad(...b);
}
function placa(F,c,P,z,Z,fundo=false,sem=[]){
  if(P.reduce((s,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-y*u;},0)<0){
    P=P.slice().reverse();sem=sem.map(i=>typeof i==='number'?(2*P.length-i-2)%P.length:i);
  }
  const a=P.map(q=>[...q,z]),b=P.map(q=>[...q,Z]);
  cor(F,c);unir(F,a,b,sem);
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[])){
    if(!sem.includes('frente'))F.tri(b[i],b[j],b[k]);if(fundo)F.tri(a[k],a[j],a[i]);
  }
}
function horizontal(F,c,P,y,Y,fundo=false,sem=[]){
  F.em(0,y,0,-H);placa(F,c,P.map(([x,z])=>[x,-z]),0,Y-y,fundo,sem);F.sai();
}
function pino(F,x,y,z,r=.06,c=latao){placa(F,c,disco(x,y,r,6),z,z+.036);}
function anel(x,y,z,r,n){return seq(n,i=>{const a=(2*i+1)*PI/n;return [x+r*sin(a)/cos(PI/n),y,z+r*cos(a)/cos(PI/n)];});}
// Perfil contínuo especificado pela apótema. O material pertence à faixa anterior.
function perfil(F,x,z,A,n=10,sem='b',pouso=null){
  let P;
  for(const [y,r,c,v=x,u=z] of A){
    const Q=anel(v,y,u,r,n);
    if(P){cor(F,c);unir(F,P,Q,pouso?.(y,r)||[]);}
    else if(!sem.includes('b')){cor(F,A[1][2]);for(let i=2;i<n;i++)F.tri(Q[0],Q[i],Q[i-1]);}
    P=Q;
  }
  if(!sem.includes('t'))for(let i=2;i<n;i++)F.tri(P[0],P[i-1],P[i]);
}
function poste(F,c,x,y,z,r,h,n=8,sem='b'){perfil(F,x,z,[[y,r],[y+h,r,c]],n,sem);}

const pedra='baa78c', palha='d9c299', velha='a68b79', sal='eed8a4', ameixa='514257',
      escuro='282534', ardósia='42374c', azinho=['528378',.26], névoa=['9dc3ac',.26],
      sol=['ffda85',.28,.18], ouroGasto=['c77c40',.36], bronze=['955337',.38];
function aro(F,x,y,R,r,z,Z,c,n=32,d=PI/n,fundo=false){
  const a=(t,i,l)=>[x+t*cos(2*i*PI/n+d),y+t*sin(2*i*PI/n+d),l];
  cor(F,c);
  for(let i=0;i<n;i++){
    F.quad(a(R,i,Z),a(R,i+1,Z),a(r,i+1,Z),a(r,i,Z));
    F.quad(a(R,i,z),a(R,i+1,z),a(R,i+1,Z),a(R,i,Z));
    F.quad(a(r,i+1,z),a(r,i,z),a(r,i,Z),a(r,i+1,Z));
    if(fundo)F.quad(a(R,i+1,z),a(R,i,z),a(r,i,z),a(r,i+1,z));
  }
}

// Painel com vãos vazados. Os bordos internos também recebem espessura.
function vazado(F,c,P,V,z,Z,fundo=false,sem=[]){
  const an=(q,s)=>q.reduce((d,[x,y],i)=>{const [u,v]=q[(i+1)%q.length];return d+x*v-y*u;},0)*s>0?q:q.slice().reverse();
  const f=an(P,1),h=V.map(q=>an(q,-1)),pts=q=>q.map(([x,y])=>new THREE.Vector2(x,y));
  const A=[...f,...h.flat()],a=A.map(q=>[...q,z]),b=A.map(q=>[...q,Z]);
  cor(F,c);
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(pts(f),h.map(pts))){
    F.tri(b[i],b[j],b[k]);if(fundo)F.tri(a[k],a[j],a[i]);
  }
  for(const t of [f,...h])unir(F,t.map(q=>[...q,z]),t.map(q=>[...q,Z]),t===f?sem:[]);
}
// I · Um sistema de pesos já parado. As rodas dentadas assentam nos eixos de ferro.
function roda(F,x,y,r,n,t,z,c){
  F.em(x,y,0,0,0,t);
  const P=seq(4*n,i=>{
    const a=(Math.floor(i/4)+[-.21,-.135,.135,.21][i%4])*PI*2/n,w=r+(i%4===1||i%4===2?.063:-.088);
    return [w*cos(a),w*sin(a)];
  });
  const V=seq(5,i=>{
    const u=i*PI*.4;
    return [[.35,.24],[.76,.115],[.767,.49],[.42,.86],[.35,.76]].map(([s,a])=>[s*r*cos(u+a),s*r*sin(u+a)]);
  });
  placa(F,ferro,disco(0,0,.185*r,10),1.43,z,false,['frente']);
  vazado(F,c,P,V,z,z+.193,true);
  aro(F,0,0,r*.324,r*.211,z+.193,z+.26,bronze,12);
  placa(F,aco,disco(0,0,r*.185,8),z+.193,z+.31);
  placa(F,latao,disco(0,0,r*.12,6),z+.31,z+.348);
  F.sai();
}
function quadrante(F,p,L){
  // As doze horas seguem a torre caída. A rosa central e as mãos têm eixos próprios sobrepostos.
  placa(F,escuro,disco(0,0,3.046,36),2.85,3.12);
  aro(F,0,0,3.024,2.724,3.12,3.27,bronze,36);
  aro(F,0,0,2.963,2.872,3.27,3.332,ouro,36);
  aro(F,0,0,2.836,2.777,3.27,3.326,azinho,36);
  placa(F,['283c49',.21],disco(0,0,2.71,36),3.12,3.201);
  aro(F,0,0,2.653,2.607,3.201,3.27,ouroGasto,36);
  aro(F,0,0,1.92,1.845,3.201,3.286,latao,36);
  aro(F,0,0,1.704,1.64,3.201,3.25,azinho,36);
  const horas=[];
  for(let i=0;i<12;i++){
    const a=-H-i*PI/6,grande=i%3===0;
    F.em(0,0,0,0,0,a);
    horas.push(L(-sin(a)*2.267,cos(a)*2.267,3.32));
    placa(F,grande?sol:ouro,grande?[[0,1.967],[.22,2.28],[.183,2.543],[-.183,2.543],[-.22,2.28]]:
      [[-.054,1.991],[.054,1.991],[.117,2.506],[-.117,2.506]],3.201,3.32);
    if(grande)placa(F,bronze,los(0,2.327,.093,.171),3.32,3.363);
    for(const s of par)pino(F,.416*s,2.429,3.201,.046,latao);
    placa(F,i%2?['425f64',.21]:['346366',.27],los(0,1.026,.191,i%2?.39:.564),3.201,3.225);
    F.sai();
  }
  placa(F,azinho,disco(0,0,.419,12),3.201,3.32);
  placa(F,bronze,disco(0,0,.117,12),3.32,3.421,false,['frente']);
  const pontas=[];
  for(const [t,h,z,Z,k] of [[.92,1.534,3.421,3.53,.20],[-.666,2.261,3.61,3.699,.15]]){
    F.em(0,0,0,0,0,t);
    placa(F,sol,[[-.135,-.316],[.135,-.316],[.097,h-.581],[k,h-.44],[0,h],[-k,h-.44],[-.097,h-.581]],z,Z,true);
    placa(F,ouroGasto,los(0,h-.45,k*.39,.131),Z,Z+.039);
    F.sai();pontas.push(L(-sin(t)*h,cos(t)*h,Z));
  }
  placa(F,cobre,disco(0,0,.119,10),3.53,3.61,false,['frente']);
  placa(F,sol,disco(0,0,.269,10),3.699,3.824);
  placa(F,azinho,disco(0,0,.152,8),3.824,3.881);
  p.eixo=L(0,0,3.881);p.relogio={...L(0,0,3.201),raio:3.046,horas,pontas};
}
// Moldura em tronco de pirâmide. As quatro águas terminam em um remate de cobre quebrado.
function coroa(F){
  const N=(u,a,d=.24)=>[[a-d,a],[a,a-d],[a,d-a],[a-d,-a],[d-a,-a],[-a,d-a],[-a,a-d],[d-a,a]].map(([v,w])=>[u,v,w]);
  let P;
  for(const [u,r,c,d] of [[3.28,3.556],[3.504,3.556,palha],[3.66,3.63,ouroGasto],
     [4.02,3.63,ameixa],[4.092,3.59,azinho],[4.105,3.526,bronze],[4.12,3.275,escuro],
     [4.986,2.504,'604660'],[4.986,2.6,bronze],[5.088,2.614,'90614f'],[5.91,1.842,'51364c'],
     [5.91,1.947,escuro],[6.028,1.954,azinho],[6.828,1.08,'684e59'],[6.828,1.152,bronze],
     [6.948,1.145,latao],[7.293,.533,'574053'],[7.353,.488,azinho],[7.429,.466,ouroGasto]]){
    const Q=N(u,r,d).reverse();
    if(P){cor(F,c);unir(F,P,Q);}else{cor(F,pedra);for(let i=2;i<8;i++)F.tri(Q[0],Q[i],Q[i-1]);}
    P=Q;
  }
  cor(F,escuro);for(let i=2;i<8;i++)F.tri(P[0],P[i-1],P[i]);
  F.em(7.429,0,0,0,H);placa(F,bronze,disco(0,0,.284,8),0,.074);F.sai();
}
function relogio(cen,F,p){
  const a=.185,ox=2.47,oy=5.91,co=cos(a),si=sin(a);
  const L=(u,v,z)=>pt(ox+u*co-v*si,oy+u*si+v*co,z);
  const e=3.24;
  F.em(ox,oy,0,0,0,a);
  // Parede de fundo e caixa aberta para a estrada.
  caixa(F,'322936',-9.67,3.28,-e,e,-2.85,1.43,'d');
  const V=[[-6.919,-.318],[-6.946,-1.311],[-6.287,-1.276],[-6.19,-1.823],[-5.318,-1.521],[-4.578,-2.053],
    [-4.49,-1.167],[-3.906,-1.242],[-3.611,-.846],[-3.078,-1.027],[-3.282,-.106],[-3.118,.313],[-3.413,1.212],
    [-3.313,1.963],[-4.184,1.446],[-4.759,1.762],[-5.083,2.318],[-5.284,1.775],[-6.172,1.703],[-6.41,1.439],[-6.966,1.059],[-6.936,.739]];
  vazado(F,pedra,[[-9.67,-e],[3.28,-e],[3.28,e],[-9.67,e]],[V],1.43,2.85,false,[1]);
  p.fratura=V.map(([u,v])=>L(u,v,2.85));
  roda(F,-5.65,.24,1.08,18,0,2.257,ouroGasto);
  roda(F,-3.97,.24,.6,10,PI/10,2.257,azinho);
  // Vergas e contrafortes acompanham a inclinação original.
  for(const d of par){
    F.em(0,0,0,d<0?PI:0);
    for(const [u,U,c] of [[-9.67,-7.119,velha],[-7.119,-6.932,palha],[-6.932,-6.72,azinho],
     [-6.72,-3.828,pedra],[-3.828,-3.623,ameixa],[-3.623,-3.269,palha],[-3.269,-3.156,bronze],
     [-3.156,-.844,pedra],[-.844,.408,velha],[.408,2.977,pedra],[2.977,3.28,palha]]){
      caixa(F,c,u,U,3.24,3.456,-2.84,2.84,u===-9.67?'b':U===3.28?'bed':'be');
    }
    F.sai();
    F.em(0,0,0,d>0?0:PI);
    for(const [u,U,c] of [[-9.67,-8.977,palha],[-8.977,-8.422,pedra],[-8.422,-7.78,palha],[-7.78,-7.384,pedra],
      [-7.384,-7.209,latao],[-7.209,-7.044,azinho],[-7.044,-6.966,ameixa]]){
      caixa(F,c,u,U,-3.24,3.24,2.85,3.063,u===-9.67?'-':'-e');
    }
    const w=[[-9.36,-.484],[-8.255,-.484],[-7.75,0],[-8.255,.484],[-9.36,.484]];
    for(const t of [-1.458,0,1.458]){
      F.em(0,t,0);
      for(const [k,z,Z,c] of [[1,3.063,3.146,velha],[.83,3.146,3.202,sal],[.61,3.202,3.246,escuro]])
        placa(F,c,w.map(([x,y])=>[-8.663+(x+8.663)*k,y*k]),z,Z);
      F.sai();
    }
    for(const t of [-1,1]){
      F.em(0,0,0);
      for(const [x,X,c] of [[-6.966,-6.211,velha],[-6.211,-4.574,palha],[-4.574,-3.733,pedra],
           [-3.733,-3.313,azinho],[-3.313,-3.098,cobre],[-3.098,-1.766,palha],[-1.766,0,pedra],
           [0,1.766,palha],[1.766,2.966,pedra],[2.966,3.28,bronze]]){
        caixa(F,c,x,X,t>0?3.096:-3.24,t>0?3.24:-3.096,2.85,3.11,X===3.28?'-ed':'-e');
      }
      F.sai();
    }
    F.sai();
  }
  quadrante(F,p,L);talha(F);
  coroa(F);
  F.sai();
  // Pés nas duas prateleiras. A superfície alta nasce das cotas da própria torre.
  p.base=[];p.ancoras={sobrado:pt(-7,0,0),lingua:pt(7.3,0,0)};
  function pe(A,B,baixo,r,z,Z,cores){
    const a=L(A,-r,0),b=L(B,-r,0),[x,X]=baixo;
    let P;
    const m=(i,t)=>i===0?x*(1-t)+a.x*t:X*(1-t)+b.x*t;
    for(const [t,u,c] of cores){
      const q=(i,s)=>[m(i,t),-.3*(1-t)+(i?b.y:a.y)*t,s*((1-t)*Z+t*z)];
      let Q=[q(0,1),q(1,1),q(1,-1),q(0,-1)];
      if(A>0){
        const k=1-t,x=m(0,t),X=m(1,t),w=(1-t)*Z+t*z,y=Q[0][1],Y=Q[1][1];
        const q=(u,z,i)=>[x+(X-x)*u+sin(i*3.41+13*t)*k*.159,y+(Y-y)*u+cos(i*2.51+t)*k*t*.92,z*w];
        Q=[q(-.01,.7,0),q(.14,.9,1),q(.45,.987,2),q(.837,.88,3),q(.96,.74,4),q(.984,.178,5),q(.92,-.548,6),q(.75,-.941,7),q(.18,-.863,8),q(.098,-.644,9),q(.014,-.149,10)];
      }
      if(P){cor(F,c);unir(F,P,Q);}
      else {p.base.push(Q.map(([x,y,z])=>pt(x,y,z)));cor(F,'4f4146');for(let i=2;i<Q.length;i++)F.tri(Q[0],Q[i],Q[i-1]);}
      P=Q;
    }
  }
  sobrado(F);
  pe(-9.64,-7.21,[-9.95,-4.14],3.456,2.813,3.272,[[0],[.277,0,ameixa],[.612,0,velha],[.788,0,palha],[1,0,pedra]]);
  pe(3.69,3.998,[4.811,9.81],3.63,3.13,4.022,[[0],[.249,0,'684345'],[.487,0,'905044'],[.565,0,'5b3944'],[.881,0,'ab6959'],[1,0,'884333']]);
}

function sobrado(F){
  // O canto esquerdo conserva duas janelas de quem morava acima da rua.
  const muro=[[-9.95,-.3],[-4.14,-.3],[-4.14,.73],[-4.708,.68],[-4.621,1.441],[-5.224,1.631],
    [-5.307,2.164],[-5.712,2.107],[-5.926,3.53],[-6.31,3.217],[-6.43,4.218],[-7.409,4.393],
    [-7.742,4.252],[-8.299,4.513],[-8.674,5.673],[-8.567,6.243],[-9.37,6.449],[-9.423,7.291],[-9.95,7.02]];
  for(const d of par){
    F.em(0,0,0,0,d>0?0:PI);
    const u=x=>d*x, v=P=>P.map(([x,y])=>[u(x),y]);
    const caixa2=(c,x,X,y,Y,z,Z)=>caixa(F,c,u(x),u(X),y,Y,z,Z,y===.491?'-b':'-');
    const J=x=>[[x-.434,1.473],[x+.434,1.473],[x+.434,2.925],[x+.278,3.197],[x,3.392],[x-.278,3.197],[x-.434,2.925]];
    const pos=[-8.218,-6.993];
    vazado(F,'917766',v(muro),pos.map(x=>v(J(x))),3.272,3.73,true);
    for(const x of pos){
      for(const t of par){
        const a=u(x),s=t*d;
        placa(F,palha,[[a+s*.434,1.473],[a+s*.569,1.473],[a+s*.569,2.94],[a+s*.367,3.303],[a+s*.008,3.571],
          [a+s*.008,3.392],[a+s*.278,3.197],[a+s*.434,2.925]],3.73,3.896,false,[0]);
        placa(F,velha,ret(a+s*.502,2.903,.132,.141),3.896,3.967);
      }
      caixa2(pedra,x-.583,x+.583,1.313,1.473,3.73,4.027);
    }
    caixa2(pedra,-9.95,-4.23,.091,.491,3.73,3.961);
    caixa2(ameixa,-9.95,-4.486,.491,.567,3.73,3.89);
    caixa2(palha,-9.875,-6.54,3.626,3.878,3.73,4.036);
    for(const [x,y,w,h,c] of [[-9.41,1.26,.731,.445,velha],[-9.595,1.744,.52,.43,pedra],[-9.644,2.919,.493,.624,velha],
     [-9.152,4.081,.902,.404,velha],[-9.428,4.551,.72,.487,pedra],[-9.556,5.484,.615,.434,velha],
     [-9.606,6.009,.482,.597,palha],[-8.75,4.591,.457,.495,palha],[-7.722,4.063,.486,.334,palha],
     [-5.969,1.459,.634,.442,velha],[-5.283,.943,.754,.344,pedra],[-4.54,.651,.353,.126,velha]]){
      placa(F,c,ret(u(x),y,w,h),3.73,3.833);
    }
    F.sai();
  }
  // Vigas partidas e reboco arrancado sob a cornija.
  let P;
  for(const [z,h,c] of [[-3.272,5.72,pedra],[-2.14,5.77,pedra],[-1.381,6.934,palha], [.487,5.398,velha],[2.154,6.059,pedra],[3.272,5.43,velha]]){
    const Q=[[-9.95,0],[-9.149,.434],[-9.149,h-.316],[-9.523,h],[-9.95,h-.052]].map(q=>[...q,z]);
    if(P){cor(F,c);unir(F,P,Q);}
    P=Q;
  }
}
function talha(F){
  // A face oposta conserva a rosácea e duas seteiras de iluminação.
  F.em(0,0,0,PI);
  caixa(F,pedra,-6.966,3.28,-3.092,3.092,2.85,2.961,'-ed');
  for(const t of par){
    const m=t*1.289;
    for(const [x,X,c] of [[-6.88,-6.514,velha],[-6.514,-6.401,palha],[-3.768,-3.404,velha],[-3.389,-3.197,azinho]]){
      if(t===1)caixa(F,c,x,X,-3.092,3.092,2.961,3.137,x===-6.514?'-e':'-');
    }
    const P=[[-6.28,m-.745],[-4.63,m-.745],[-4.161,m-.488],[-3.911,m],[-4.161,m+.488],[-4.63,m+.745],[-6.28,m+.745]];
    for(const [s,z,Z,c] of [[1,2.961,3.042,velha],[.894,3.042,3.171,palha],[.71,3.171,3.216,escuro]]){
      placa(F,c,P.map(([x,y])=>[-5.186+(x+5.186)*s,m+(y-m)*s]),z,Z);
    }
    caixa(F,bronze,-5.96,-4.419,m-.046,m+.046,3.216,3.293,'-');
  }
  placa(F,ameixa,disco(0,0,2.577,20),2.961,3.04);
  aro(F,0,0,2.516,2.155,3.04,3.254,palha,20);
  aro(F,0,0,2.443,2.26,3.254,3.308,velha,20);
  for(let i=0;i<10;i++){
    F.em(0,0,0,0,0,i*PI/5);
    const q=[[0,.445],[.388,1.323],[.297,1.757],[0,2.072],[-.297,1.757],[-.388,1.323]];
    placa(F,azinho,q,3.04,3.168);placa(F,i%2?ameixa:vinho,q.map(([x,y])=>[x*.75,1.352+(y-1.352)*.83]),3.168,3.211);
    F.sai();
  }
  placa(F,ouroGasto,disco(0,0,.409,10),3.04,3.249);
  placa(F,sol,disco(0,0,.276,10),3.249,3.301);
  F.sai();
  // Reboco fissurado do mostrador, losangos de cobre nos cantos.
  for(const t of par)for(const s of par){
    placa(F,velha,los(s*2.621,t*2.61,.399,.454),2.85,2.951);
    placa(F,azinho,los(s*2.621,t*2.61,.238,.349),2.951,3.019);
    placa(F,latao,los(s*2.621,t*2.61,.112,.211),3.019,3.077);
  }
  for(const P of [
    [[-5.083,2.318],[-5.488,2.577],[-5.556,2.939],[-5.993,3.096],[-5.452,3.002],[-5.386,2.63]],
    [[-4.578,-2.053],[-4.07,-2.386],[-4.123,-2.641],[-3.784,-3.096],[-4.239,-2.694],[-4.186,-2.457]],
    [[-3.313,1.963],[-2.687,1.808],[-2.526,2.097],[-2.712,1.921]],
    [[-6.946,-1.311],[-6.628,-1.969],[-6.744,-2.151],[-6.635,-2.495],[-6.868,-2.159],[-6.74,-1.957]]]){
    placa(F,'76544e',P,2.85,2.891);
  }
}

// I · Descida das Coroas. A geologia do corte prolonga a escarpa do cenário.
function prateleira(F,p){
  const colunas=[
    [-5.7,.217,-.368,.153,.132,.331],[-5.201,1.181,1.073,.981,1.243,1.594],
    [-4.84,1.672,1.233,1.418,1.732,1.742],[-3.118,1.282,1.614,1.483,1.908,2.287],
    [-1.943,1.356,1.406,1.584,1.697,2.48],[-1.172,.979,.886,1.263,1.533,3.874],
    [-.968,.912,.912,1.062,1.154,3.912],[.976,.912,.912,1.062,1.154,4.32],
    [1.228,1.543,1.628,1.711,1.822,4.143],[1.927,1.387,1.361,1.817,1.584,4.052],
    [2.274,1.242,.957,1.105,1.321,2.176],[3.525,.482,.636,.587,1.728,1.921],
    [4.521,.846,.637,.716,.846,1.107],[5.22,.519,.687,.562,.327,.533],[5.8,-1.18,-1.197,-1.027,-.836,-.719]
  ];
  const faixas=['695658','a36a59','935647','774a44','5d4041','3a303c','231f2c','4a303e','85504c','905548','645056','884c45','714142','50353c','423039'];
  p.queda=[];let P;
  for(let i=0;i<colunas.length;i++){
    const [x,a,b,c,d,e]=colunas[i],k=sin(1.61*i)*.242;
    const Q=[[-3.4,0],[a,0],[b,-.841+k],[b*.936,-1.834+k],[.987*c,-2.521+k],[c,-2.847+k],
      [c-.108,-3.371+k],[c+.056,-3.482+k],[c*.937,-4.62+k],[d,-5.8],[e,-5.8],[e-.046,-6.147+k*.4],[e-.242,-6.872],[e-.29,-7.2],[-3.4,-7.2]].map(([z,y])=>[x,y,z]);
    p.queda.push({x,perfil:Q.map(([x,y,z])=>pt(x,y,z))});
    if(P)for(let j=0;j<Q.length;j++){
      const t=(j+1)%Q.length;
      cor(F,faixas[j]);F.quad(P[j],P[t],Q[t],Q[j]);
    }
    if(!i||i===colunas.length-1){
      const pts=Q.map(([x,y,z])=>new THREE.Vector2(-z,y));
      for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(pts,[])){
        cor(F,'7e4947');F.tri(Q[a],Q[i?b:c],Q[i?c:b]);
      }
    }
    P=Q;
  }
  p.base=colunas.map(([x,a,b,c,d,e])=>pt(x,-7.2,e-.29)).concat([pt(5.8,-7.2,-3.4),pt(-5.7,-7.2,-3.4)]);
  p.ancoras={oeste:pt(-5.7,0,-3.4),leste:pt(5.8,0,-3.4),fundo:pt(0,-7.2,-3.4)};
}
function gancho(F,x,y,z,d){
  const altura=d>0?1.842:1.453;
  F.em(x,y,z,0,d===1?0:PI);
  // Cada gancho prende a sua própria pedra. A placa recebe o olhal e o fecho.
  const h=d>0?1.43:1.026;
  const P=[[-.321,0],[.321,0],[.321,altura-.201],[.206,altura],[-.219,altura-.057],[-.321,altura-.241]];
  placa(F,'716b6c',P,-.804,-.35,true,[0]);
  placa(F,ferro,ret(0,h-.078,.607,.759),-.35,-.279);
  for(const v of par)for(const w of par)pino(F,v*.23,h-.078+w*.301,-.279,.047,latao);
  const G=[[-.156,-.315],[.136,-.315],[.196,-.227],[.196,.184],[.107,.249],[-.134,.249],[-.209,.145],
    [-.209,-.057],[-.093,-.068],[-.093,.089],[.068,.089],[.068,-.136],[-.156,-.136]];
  F.em(0,h,0);placa(F,cobre,G,-.279,-.132);
  placa(F,'8f4e32',ret(0,-.002,.264,.481),-.132,0);
  for(let i=-2;i<=2;i++){
    const h=i*.091;
    for(const v of par){
      const a=.086*v,b=.12*v;
      placa(F,sal,[[a,h-.026],[a,h-.008],[b,h+.022],[b,h+.003]],0,.027);
    }
  }
  F.sai().sai();
}
function fibra(F,p,x,d){
  const a=PI/6,b=PI*.4,R=.72,e=.073,z0=.66,y0=-.421;
  const arco=(v,r=R)=>[x,y0+r*cos(v),z0+r*sin(v)];
  const linha=(u,z)=>[x,y0+R/cos(u)-(z-z0)*Math.tan(u),z];
  const A=linha(a,-1.11),B=linha(b,2.83);
  gancho(F,x,0,A[2],1);gancho(F,x,-5.8,B[2],-1);
  const curva=seq(8,i=>a+(b-a)*i/7);
  // O bordo de couro acompanha a face de baixo do cabo em todo o arco.
  const cota=[[-.912,0],[-.347,0],[-.347,.132],[-.489,.198],...curva.map(t=>{const [,y,z]=arco(t,R-e);return [-z,y];}),
    [-1.287,-.589],[-1.124,-.714],[-1.005,-.647]];
  F.em(x,0,0,0,H);
  placa(F,'854736',cota,-.179,.179,true,[0]);
  for(const s of par){
    placa(F,bronze,[[-.766,.026],[-.487,.026],[-.493,.129],[-.753,.129]],s>0?.179:-.246,s>0?.246:-.179,s<0,s<0?['frente']:[]);
  }
  F.sai();
  // Dois cabos de linho torcido, com terminais de couro e costura em diagonal.
  const caminho=[[A,a,couro,true],[linha(a,-.946),a,couro],[linha(a,-.867),a,latao],[linha(a,-.76),a,couro],[linha(a,-.691),a,ouro],
    ...curva.map(t=>[arco(t),t,sal]),[linha(b,2.626),b,sal],[linha(b,2.661),b,latao],[linha(b,2.699),b,couro],
    [linha(b,2.744),b,latao],[B,b,couro,true]];
  let P;
  for(const [[u,v,w],t,c,plano] of caminho){
    const Q=seq(8,i=>{
      const o=PI*(2*i+1)/8,r=e/cos(PI/8),s=r*cos(o);
      return [u+r*sin(o),v-s*(plano?1/cos(t):cos(t)),w-(plano?0:s*sin(t))];
    });
    if(P){for(let i=0;i<8;i++){if(i===7&&t>a&&c===sal&&w<1.4)continue;const j=(i+1)%8;cor(F,c===sal?(i%3===0?ouro:sal):c);F.quad(P[i],P[j],Q[j],Q[i]);}}
    P=Q;
  }
  const ponto=q=>pt(...q);
  p.cabos.push({origem:ponto(A),passagem:ponto(arco(a)),queda:ponto(arco(b)),terminal:ponto(B),direcao:pt(0,-sin(b),cos(b)),perfil:caminho.map(q=>ponto(q[0]))});
}
function descida(cen,F,p){
  prateleira(F,p);
  p.cabos=[];for(const d of par)fibra(F,p,d*.34,d);
  abrigo(F,p);
}

function abrigo(F,p){
  p.mochila=pt(-3.211,.527,.137);
  for(const x of [-4.59,-1.861]){
    caixa(F,ferro,x-.247,x+.247,0,.315,-1.384,-.878);
    caixa(F,ouroGasto,x-.215,x+.215,.315,.414,-1.353,-.909);
    caixa(F,viga,x-.186,x+.186,.414,3.32,-1.302,-.96,'bt');
    for(const y of [.68,1.417,2.31,3.108])pino(F,x,y,-.96,.069,bronze);
    caixa(F,madeira,x-.241,x+.241,0,.347,.228,.616,'bt');
  }
  caixa(F,madeira,-4.977,-1.501,3.32,3.533,-1.522,-.783,'');
  caixa(F,viga,-4.884,-1.546,.347,.527,-.88,.821,'');
  for(const x of [-4.59,-1.861])pino(F,x,.438,.821,.061,ouroGasto);
  // Toldo do posto. A costura desce até a borda para escorrer a salmoura.
  for(const x of [-4.59,-1.861]){
    caixa(F,pinho,x-.108,x+.108,3.533,3.676,-1.522,1.027,'bt');
    caixa(F,pinho,x-.108,x+.108,3.533,3.676,-1.987,-1.522,'t+');
  }
  const tons=['377272','2c5c65','387c78','2b6270','387574'];
  for(let i=0;i<5;i++){
    const x=-5.056+i*.753,X=x+.753,c=tons[i],h=i%2?3.278:3.148;
    caixa(F,c,x,X,3.676,3.762,-1.977,1.099,i?'e':'');
    caixa(F,c,x,X,h,3.676,1.048,1.099,i?'te':'t');
    caixa(F,latao,x+.021,X-.021,h+.086,h+.149,1.099,1.127,'-');
    if(i%2===0)placa(F,sal,los(x+.376,h+.324,.127,.139),1.099,1.145);
  }
  for(const [x,X,y,c] of [[-4.144,-3.897,2.414,madeira],[-3.647,-3.4,2.655,viga],[-3.075,-2.874,2.328,madeira],
     [-2.618,-2.374,2.539,viga]])caixa(F,c,x,X,y,3.32,-1.241,-1.119,'t');
  F.em(-3.211,.527,.137);
  bolsa(F);
  F.sai();
  cabresto(F);
}

function bolsa(F){
  // Mochila de quarentena com costas de lona, manta, tiras e fivelas fechadas.
  const P=[[-.694,0],[.694,0],[.775,.179],[.775,1.107],[.594,1.318],[-.594,1.318],[-.775,1.107],[-.775,.179]];
  placa(F,'63514b',P,-.42,.314,true,[0]);
  placa(F,'44756b',[[-.681,.09],[.681,.09],[.713,1.143],[.497,1.254],[-.547,1.254],[-.713,1.131]],.314,.378);
  placa(F,'6f8e74',[[-.637,.646],[0,.533],[.637,.646],[.657,1.15],[-.666,1.15]],.378,.473);
  placa(F,couro,[[-.266,.185],[.266,.185],[.232,.48],[0,.512],[-.242,.48]],.378,.497);
  for(const d of par){
    const x=.51*d;
    faixaBolsa(F,couro,x,.358,.378,.453,.148,.494);
    faixaBolsa(F,couro,x,.889,.473,.546,.148,.465);
    faixaBolsa(F,bronze,x,.498,.453,.517,.143,.17);
    faixaBolsa(F,sol,x,.498,.517,.546,.101,.078);
    pino(F,x, .795,.546,.059,latao);
    F.em(.775*d,.642,0,0,d*H);
    placa(F,madeira,ret(0,0,.572,.868),0,.18);
    placa(F,couro,ret(0,.209,.54,.416),.18,.232);
    placa(F,latao,los(0,.101,.081,.098),.232,.254);
    F.sai();
  }
  F.em(0,1.318,-.03,0,0,-H);
  perfil(F,-.231,0,[[-.928,.176],[-.884,.224,'a79162'],[-.545,.224,creme],[-.545,.231,couro],
    [-.416,.231,couro],[-.416,.224,bronze],[.416,.224,palha],[.416,.231,couro],[.545,.231,couro],
    [.545,.224,bronze],[.882,.224,palha],[.928,.176,'a79162']],12,'',(a,r)=>r===.231&&(a===-.416||a===.545)?[2]:[]);
  F.sai();
  // Máscara salina dobrada na aba. As pregas puxam o pano para dentro.
  const C=[[-.389,.772],[-.193,.683],[0,.607],[.259,.696],[.398,.804],[.29,1.079],[0,1.174],[-.294,1.091]];
  placa(F,'93aca6',C,.473,.543);
  for(const d of par){
    const P=[[0,1.152,.604],[d*.265,1.063,.548],[d*.369,.815,.548],[0,.646,.602]];
    cor(F,d>0?'c1cfc1':'9ba697');
    F.quad(...(d>0?P.slice().reverse():P));
    cor(F,'728485');for(let i=0;i<3;i++){const a=P[i],b=P[i+1],q=[a,b,[b[0],b[1],.543],[a[0],a[1],.543]];F.quad(...(d>0?q:q.reverse()));}
  }
}
function faixaBolsa(F,c,x,y,z,Z,w,h){placa(F,c,ret(x,y,w,h),z,Z);}
function cabresto(F){
  // Duas reservas no berço de madeira. Quatro pés independentes suportam as pranchas.
  for(const x of [1.824,3.957])for(const z of [-1.857,-.124]){
    caixa(F,ferro,x-.228,x+.228,0,.188,z-.228,z+.228);
    caixa(F,viga,x-.168,x+.168,.188,.589,z-.168,z+.168,'bt');
  }
  for(let i=0;i<4;i++){
    const z=-2.279+i*.599;
    caixa(F,i%2?madeira:cedro,1.409,4.359,.589,.747,z,z+.599,i?'-':'');
  }
  for(const x of [1.67,4.106]){
    caixa(F,viga,x-.126,x+.126,.747,2.422,-1.734,-1.453);
    caixa(F,latao,x-.119,x+.119,2.422,2.544,-1.732,-1.47);
    placa(F,bronze,disco(x,1.932,.097,8),-1.453,-1.263,false,['frente']);
  }
  caixa(F,madeira,1.473,4.28,1.762,2.109,-1.263,-1.053,'');
  for(const x of [2.331,3.477]){
    // A abertura central passa sobre a cavilha. A sobra de cabo fica presa pelo peso da volta.
    placa(F,ferro,disco(x,1.934,.09,10),-1.053,-.3695,false,['frente']);
    placa(F,ferro,disco(x,1.934,.09,10),-.3695,-.245);
    const n=20,apoio=1.934+.09,R=.454,r=.064;
    const altura=apoio-(R-r)*cos(PI/n);
    let A;
    for(let i=0;i<=5*n;i++){
      const ang=(2*i+1)*PI/n,w=-.961+.14*i/n;
      const C=seq(6,j=>{
        const t=j*PI/3,u=R+r*cos(t);
        return [x+u*cos(ang),altura+u*sin(ang),w+r*sin(t)];
      });
      cor(F,i%20<2?ouroGasto:i%2?sal:palha);
      if(A)unir(F,C,A);
      if(!i||i===5*n)for(let k=2;k<6;k++)F.tri(C[0],C[i?k-1:k],C[i?k:k-1]);
      A=C;
    }
  }
}

// II e III · Dois vãos da tribuna. A fenda na chave do arco oeste repete a da ardósia.
function tramo(F,p,x,y,z){
  const seção={pilar:.474,vao:2.712,cota:1.86,nascimento:1.948,apice:2.917,friso:3.209,altura:3.369};
  p.tramo={...pt(x,y,z),eixos:[x-3.196,x,x+3.196],secao:seção,chave:pt(x-1.598,y+3.096,z+.504)};
  F.em(x,y,z);
  // Parede recuada do claustro e três capitéis gêmeos.
  caixa(F,'373043',-3.644,3.644,0,3.369,-.169,0,p.k==='sino'?'bt':'b');
  for(const eixo of [-3.196,0,3.196]){
    F.em(eixo,0,0);
    for(const [b,t,w,Z,c] of [[0,.194,.34,.439,velha],[.194,.273,.298,.429,palha],[.273,.424,.263,.348,bronze],
       [.424,1.713,.237,.139,pedra],[1.713,1.777,.262,.33,azinho],[1.777,1.884,.337,.387,palha],[1.884,1.948,.346,.412,bronze]]){
      caixa(F,c,-w,w,b,t,0,Z,'-b');
    }
    for(const d of par){
      F.em(d*.111,0,.139);
      const Q=[[-.1,0],[-.09,.096],[-.063,.153],[.063,.153],[.09,.096],[.1,0]];
      horizontal(F,d<0?palha:pedra,Q,.424,1.713,false,[5,'frente']);
      F.sai();
    }
    F.sai();
  }
  for(const d of par){
    F.em(1.598*d,0,0);
    for(const s of par){
      const P=[[1.276,1.948],[1.108,2.217],[.696,2.563],[.177,2.834]],
            Q=[[1.591,1.948],[1.489,2.435],[1.009,2.889],[.269,3.147]];
      for(let j=0;j<3;j++){
        const mix=(a,b,t)=>[s*(a[0]+t*(b[0]-a[0])),a[1]+t*(b[1]-a[1])];
        const linha=(j,f)=>mix(P[j],Q[j],f);
        for(const [a,b,C,Z] of [[0,.167,bronze,.356],[.167,.818,j===1?palha:pedra,.314],[.818,1,velha,.287]]){
          const l=j===0?0:.013,k=j===2?1:.987;
          const base=linha(j,a),topo=linha(j,b),cima=linha(j+1,b),fim=linha(j+1,a);
          const interp=(A,B,t)=>A.map((u,i)=>u+(B[i]-u)*t);
          placa(F,C,[interp(base,fim,l),interp(topo,cima,l),interp(topo,cima,k),interp(base,fim,k)],0,Z,false,[...(j?[]:[0]),...(a?[3]:[])]);
        }
      }
    }
    const falha=d<0?[[.156,3.175],[.069,3.022],[.023,3.084],[-.02,2.938],[-.075,3.175]]:[];
    const Q=[[-.154,2.83],[0,2.71],[.154,2.83],[.248,3.175],...falha,[-.248,3.175]];
    placa(F,ouroGasto,Q,0,.414);
    placa(F,sol,los(0,2.84,.087,.088),.414,.504);
    const R=[[-1.161,.147],[1.161,.147],[1.161,1.85],[.881,2.153],[0,2.624],[-.881,2.153],[-1.161,1.85]];
    placa(F,'724338',R,0,.076);
    placa(F,['ba6a3c',.08,.28],R.map(([x,y])=>[x*.916,1.394+(y-1.394)*.92]),.076,.132);
    for(const t of [-.691,-.345,0,.345,.691]){
      const h=2.417-Math.abs(t)*.574;
      placa(F,'77403a',ret(t,(h+.32)/2,.049,h-.32),.132,.172);
    }
    F.sai();
  }
  caixa(F,bronze,-3.524,3.524,3.209,3.369,0,.275,p.k==='sino'?'-t':'-');
  for(let i=-11;i<=11;i++)placa(F,i%2===0?sol:azinho,los(i*.299,3.289,.107,.062),.275,.318);
  F.sai();
}
const perfilAlmira=[
 [-16.7,-2.36],[-14.03,3.827],[-12.768,5.788],[-11.631,6.276],[-8.363,6.567],[-5.166,6.784],
 [-2.024,6.821],[-.856,6.756],[.022,5.927],[.834,6.312],[1.774,3.317],[3.178,4.015],
 [4.038,5.767],[5.151,5.313],[6.27,5.661],[8.68,5.454],[11.778,5.16],[13.54,4.362],[16.7,-2.429]
];
const cortesAlmira=[0,.34,1.13,1.27,2.088,3.02,3.22,4.278,5.44,6.883,8.78];
function pontoTelha(x,z,l=0){
  let i=1;while(i<18&&perfilAlmira[i][0]<x)i++;
  const [u,a]=perfilAlmira[i-1],[v,b]=perfilAlmira[i],h=a+(b-a)*(x-u)/(v-u),k=Math.abs(z)/8.78;
  return [x,h-Math.abs(z)*1.381+k*k*.976+l,z];
}
function agulha(F,i){
  const [x,h]=perfilAlmira[i],r=i===3||i===16?1.934:1.328;
  // O pé recorta as duas inclinações da cumeeira.
  const A=[[-.285,0],[-.181,.164],[0,.164],[.181,.164],[.285,0],[.181,-.164],[0,-.164],[-.181,-.164]];
  let P=A.map(([a,b])=>[x+a,pontoTelha(x+a,0,.155)[1],b]);
  for(const [y,w,d,c] of [[.456,.266,.259,'806146'],[.704,.28,.281,bronze],[.735,.293,.301,ouroGasto],[.961,.189,.162,latao],[r,.017,.031,'d2a264']]){
    const Q=A.map(([u,v])=>[x+u*w/.285,h+.155+y,v*d/.164]);cor(F,c);unir(F,P,Q);P=Q;
  }
  cor(F,ouro);for(let i=2;i<P.length;i++)F.tri(P[0],P[i-1],P[i]);
}
function cobertura(F,p){
  const cores=['b57a46','4a4350','937055','493845','633e42','95604b','55444c','403447','473846','3b3343'];
  const cristas=[2,3,4,5,6,7,12,14,15,16],W=i=>cristas.includes(i)?(i===3||i===15?.238:.157):0;
  const C=cortesAlmira,X=perfilAlmira.map(a=>a[0]),Y=pontoTelha;
  const esp=z=>.164*Math.min(1,(8.78-Math.abs(z))/1.7);
  p.perfil=perfilAlmira.map(([x,y])=>pt(x,y,0));
  p.aguas=par.map(d=>X.map(x=>C.map(w=>pt(...Y(x,d*w)))));
  p.base=p.aguas[0].map(a=>a.at(-1)).concat(p.aguas[1].slice().reverse().map(a=>a.at(-1)));
  p.minY=Math.min(...p.base.map(v=>v.y));
  p.ancoras={oeste:p.perfil[0],leste:p.perfil[18],aba:p.base[18]};
  p.enterro=par.map(d=>X.map(x=>{
    let a=0,b=8.78;for(let i=0;i<42;i++){const t=(a+b)/2;if(Y(x,d*t)[1]<0)b=t;else a=t;}
    return pt(...Y(x,d*a));
  }));
  p.nervuras=cristas.map(i=>({indice:i,x:X[i],raio:W(i)}));
  // Os cortes conservam as 19 seções da X26. As faces das nervuras de cobre
  // nascem no pano, com terminais encaixados em vez de tubos atravessando a telha.
  for(const d of par)for(let i=0;i<18;i++){
    const u=X[i],v=X[i+1],w=W(i),m=W(i+1);
    for(let j=0;j<C.length-1;j++){
      const a=d*C[j],b=d*C[j+1],c=cores[j];
      const fresta=d>0&&(i===4||i===5)&&j>=3&&j<7;
      const q=(x,z,f=0)=>Y(x,z,f),l=(x,z)=>q(x,z,-esp(z));
      const face=(P,c,rev=false)=>{cor(F,c);F.quad(...((d>0)!==rev?P:P.reverse()));};
      const faixa=(A,B)=>{
        if(B-A<1e-6)return;
        face([q(A,a),q(A,b),q(B,b),q(B,a)],c);
        face([l(A,a),l(A,b),l(B,b),l(B,a)],'443241',true);
      };
      if(d>0&&(i===4||i===5)&&j===7){
        faixa(u,u+w);faixa(v-m,v);
        lascas(F,i,u+w,v-m,4.278,5.44,c,true);
      }else if(!fresta)faixa(u,v);
      else{
        faixa(u,u+w);faixa(v-m,v);
        const A=u+w,B=v-m;
        face([q(A,a),l(A,a),l(A,b),q(A,b)],madeira,true);
        face([q(B,a),q(B,b),l(B,b),l(B,a)],madeira,true);
        if(j===3)lascas(F,i,A,B,1.27,2.088,c,false);
      }
      if(i===0||i===17){
        const x=i===0?u:v;
        face([q(x,a),l(x,a),l(x,b),q(x,b)],ameixa,i===0);
      }
      if(j){
        for(const [x,w,s] of [[u,W(i),1],[v,W(i+1),-1]])if(w){
          const A=x+s*w,B=x+s*w*.468,rev=s<0;
          const pts=z=>[q(x,z,w+.166),q(B,z,w+.1),q(A,z,.056),q(A,z)];
          const U=pts(a),V=pts(b);
          for(let n=0;n<3;n++)face([U[n],V[n],V[n+1],U[n+1]],[latao,'ab744c','614034'][n],rev);
          if(j===1||j===9){
            const P=j===1?U:V;
            for(let n=0;n<3;n++){
              const t=[q(x,j===1?a:b),P[n],P[n+1]];
              cor(F,bronze);F.tri(...((d>0)!==rev!==(j===9)?t:t.reverse()));
            }
          }
        }
      }
    }
    // O espigão de cobre apoia as sete pontas cerâmicas.
    const R=x=>[Y(x,0,.155),[x,Y(x,0,.155)[1],d*.171],Y(x,d*.28,.39),Y(x,d*.325,.192),Y(x,d*.34)];
    const U=R(u),V=R(v);
    for(let j=0;j<4;j++){
      cor(F,[ouroGasto,latao,'936246',bronze][j]);const P=[U[j],U[j+1],V[j+1],V[j]];
      F.quad(...(d>0?P:P.reverse()));
    }
    if(i===0||i===17){
      const A=i===0?U:V,x=i===0?u:v;
      for(let j=0;j<4;j++){
        cor(F,bronze);const P=[Y(x,0),A[j],A[j+1]];F.tri(...((d>0)!==(i===0)?P:P.reverse()));
      }
    }
  }
  for(const i of [3,4,5,6,14,15,16])agulha(F,i);
}

function galeria(F,p){
  const x=-5.166,y=.8,z=1;
  p.passo={...pt(x,y,z),xi:-9.55,xf:-.782,largura:8.768,profundidade:1.76,altura:2.4};
  p.fresta={
    ...pt(x,2.743,2.811),eixo:pt(0,-.187,-.982),camera:pt(x,4.2,13),alvo:pt(x,1.88,1),
    corte:{xi:-8.9,xf:-1.6,zi:4,zf:7.2,maxY:.4},vaos:[[-8.206,-5.323],[-5.009,-2.181]].map(([a,b])=>
      [[a,1.27],[a,4.278],[b,4.278],[b,1.27]].map(q=>pt(...pontoTelha(...q))))
  };
  caixa(F,'67525a',-9.938,-.394,-.316,.8,-1.357,3.61,'');
  tramo(F,p,x,y,-1.039);
  // Os prolongamentos enterrados da galeria ocultam o fim do passo da guarda.
  for(const t of par){
    const a=x+3.644*t,b=x+4.495*t,c=x+4.772*t;
    caixa(F,'554150',a,b,.8,4.169,-1.208,-1.039,'bed');
    const P=[[.8,-1.208],[.8,3.61],[1.043,3.61],[3.243,1.894],[4.169,.926],[4.169,-1.208]];
    F.em(Math.min(b,c),0,0,0,H);
    placa(F,'675359',P.map(([y,z])=>[-z,y]),0,Math.abs(c-b),true,[0]);
    F.sai();
  }
  for(let i=0;i<6;i++){
    const a=-9.66+i*1.49;
    caixa(F,i%2?velha:pedra,a,a+1.49,.8,.983,3.292,3.535,i?'be':'b');
  }
  caixa(F,ardósia,-9.651,-.683,4.169,4.362,-1.208,.825,'b');
}
function catedral(cen,F,p){
  cobertura(F,p);galeria(F,p);vigamento(F);
}

// Dentes da ardósia, ripas curtas e madeiramento descoberto pela queda.
function lascas(F,i,a,b,z,Z,c,baixo){
  const perfis=baixo?[
    [[0,0],[.094,.026],[.136,.134],[.249,.257],[.263,.043],[.384,.054],[.408,.171],[.811,.371],[.847,.167],[.91,.133],[1,0]],
    [[0,0],[.117,.043],[.181,.194],[.305,.149],[.532,.463],[.66,.208],[.678,.034],[.833,.286],[.869,.056],[1,0]]
  ]:[
    [[0,0],[.054,.409],[.118,.302],[.194,.414],[.232,.463],[.274,.197],[.419,.159],[.509,.345],[.552,.121],[.807,.274],[.926,.241],[1,0]],
    [[0,0],[.113,.446],[.123,.201],[.301,.174],[.472,.464],[.48,.342],[.642,.248],[.693,.104],[.798,.211],[.924,.199],[.963,.428],[1,0]]
  ];
  const perfil=perfis[i-4],ponto=(k,d=0,base=false)=>{
    const [u,r]=perfil[k],x=a+(b-a)*u,t=base?(baixo?Z:z):z+r;
    const A=pontoTelha(x,z,d),B=pontoTelha(x,Z,d);
    return [x,A[1]+(t-z)*(B[1]-A[1])/(Z-z),t];
  };
  for(let j=1;j<perfil.length;j++){
    const q=(k,y)=>ponto(k,y,true),r=(k,y)=>ponto(k,y);
    for(const e of [0,-.164]){
      const P=[q(j-1,e),r(j-1,e),r(j,e),q(j,e)];
      cor(F,e?'443241':j%4===0?'573d44':c);F.quad(...((e===0)!==baixo?P:P.reverse()));
    }
    for(const [h,H,t] of [[0,-.049,j%2?'8f6f5e':'886050'],[-.049,-.164,j%3?cedro:pinho]]){
      const Q=[r(j-1,h),r(j,h),r(j,H),r(j-1,H)];
      cor(F,t);F.quad(...(baixo?Q:Q.reverse()));
    }
  }
}
function vigamento(F){
  // A travessa de apoio chega da parede de fundo à alma da nervura central.
  const c=-5.166;
  for(const x of [-8.363,c,-2.024]){
    const a=x-.094,b=x+.094;
    function t(x,z){return pontoTelha(x,z,-.164);}
    for(const [A,B] of [[a,x],[x,b]]){
      // As duas metades seguem separadamente a mudança de inclinação do cume.
      const P=[[A,4.362,.396],[B,4.362,.396],[B,4.362,.675],[A,4.362,.675]].reverse();
      const Q=[[A,.396],[B,.396],[B,.675],[A,.675]].map(([X,Z])=>{
        const h=t(X,Z),p=Z<.34?0:.34,q=Z<.34?.34:1.13;
        h[1]=t(X,p)[1]+(t(X,q)[1]-t(X,p)[1])*(Z-p)/(q-p);
        return h;
      }).reverse();
      cor(F,viga);unir(F,P,Q,A===a?[1]:[3]);
    }
  }
  // Um pedaço da travessa permanece na borda direita, com farpas irregulares.
  const Q=[[-2.024,3.406],[-2.86,3.699],[-2.591,3.712],[-2.857,3.781],[-2.49,3.769],[-2.644,3.89],[-2.213,3.723],[-2.024,3.678]];
  placa(F,'ac6a43',Q,1.847,2.088,true,[Q.length-1]);
  const alinhado=(x,z)=>pontoTelha(x,2.088,-.164)[1]+(2.088-z)*(pontoTelha(x,1.27)[1]-pontoTelha(x,2.088)[1])/.818;
  const marco=(z)=>[[-2.024,3.406,z],[-1.336,3.406,z],[-1.336,alinhado(-1.336,z),z],[-2.024,alinhado(-2.024,z),z]];
  const A=marco(1.847),B=marco(2.088);
  cor(F,madeira);F.quad(...A.slice().reverse());F.quad(...B);unir(F,A,B,[2,3]);
  F.quad(A[3],[-2.024,3.678,1.847],[-2.024,3.678,2.088],B[3]);
}

// III · Tribuna do sino. A boca oscila em XY. A roldana fixa tem o mesmo eixo
// do braço móvel. A distância da ponta à tangência é constante.
const eixoX=3.181,eixoY=8.308,braco=2.149,guia=.286,yPega=1.225,zPega=3.10;
const giroMax=PI/6,atrasoMax=PI/8,pivo=-1.052,comp=2.15,bola=.236;
const toque=comp*sin(atrasoMax)+bola,centroY=pivo-comp*cos(atrasoMax);
function obtCorda(q,reenvio){
  const a=q*giroMax,t=a+Math.acos(guia/braco),y=yPega-a*guia;
  const l=reenvio||{x:eixoX-guia,z:zPega,extra:0};
  return {a,t,y,extremo:pt(eixoX+braco*cos(a),eixoY+braco*sin(a),zPega),
    tangente:pt(eixoX+guia*cos(t),eixoY+guia*sin(t),zPega),
    pega:pt(l.x,y,l.z),comprimento:Math.sqrt(braco*braco-guia*guia)+guia*(PI-t)+eixoY-(y+.58)+l.extra};
}
function bronzeDaNave(F){
  // Perfil externo e paredes internas em uma peça contínua, sem tampa na boca.
  const c=['c47a35',.42,.08],l=['efa847',.42,.19],s=['8c4b32',.41,.056],i=['61352d',.32,.074];
  perfil(F,0,0,[[-.618,.327],[-.728,.552,l],[-.756,.638,c],[-.796,.651,s],[-.818,.726,l],
    [-.874,.731,l],[-.913,.725,bronze],[-.945,.779,azinho],[-1.12,.884,c],[-1.179,.895,s],[-1.218,.955,l],
    [-1.293,.955,l],[-1.323,.929,s],[-1.712,.949,c],[-1.749,.997,l],[-1.824,.997,l],[-1.851,.955,bronze],
    [-2.117,.966,c],[-2.473,1.042,c],[-2.766,1.161,c],[-2.823,1.236,l],[-2.878,1.215,s],
    [-3.091,1.317,c],[-3.216,1.492,l],[-3.248,1.547,s],[-3.317,1.586,l],[-3.442,1.586,c],
    [-3.504,1.555,l],[-3.504,1.303,c],[-3.269,1.134,s],[-3.164,toque,i],[-2.89,toque,i],
    [-2.604,.916,s],[-2.313,.842,i],[-1.675,.783,i],[-1.321,.763,i],[-1.068,.664,i],[-.913,.504,i],[-.842,.331,i]
  ].reverse(),24,'t');
  // Faixa de sinetes. A aba dá espessura à gravação de bronze e azinhavre.
  for(let j=0;j<24;j++){
    F.em(0,0,0,0,j*PI/12);
    const z=y=>.929+(-y-1.323)*.02/.389;
    const P=los(0,-1.519,.093,.152);
    const Q=P.map(([x,y])=>[x,y,z(y)]),R=P.map(([x,y])=>[x,y,.987]);
    cor(F,j%2?azinho:bronze);unir(F,Q,R);
    F.quad(...R);if(!(j%2))placa(F,sol,los(0,-1.519,.042,.084),.987,1.022);
    F.sai();
  }
}
function sinoMovel(F){
  // Cabeçote de carvalho nesta ordem, da canga à coroa fundida.
  caixa(F,madeira,-1.485,1.485,-.295,.31,-.364,.364,'');
  for(const d of par){
    caixa(F,ferro,d*.489,d*.816,-.443,-.295,-.325,.325,'tb');
    F.em(0,0,0,0,d<0?PI:0);
    for(const s of par){
      placa(F,ferro,ret(s*.652,.003,.324,.606),.364,.428);
      placa(F,bronze,ret(s*1.309,.005,.199,.584),.364,.409);
      pino(F,s*.652,.037,.428,.073,latao);
    }
    placa(F,ferro,disco(0,0,.246,16),.364,1.371,false,['frente']);
    F.sai();
  }
  caixa(F,ferro,-.265,.265,-.443,-.295,-.298,.298,'tb');
  caixa(F,viga,-.839,.839,-.618,-.443,-.351,.351,'');
  bronzeDaNave(F);
  // Garfo dentro da campana. Os dois munhões do badalo encostam nas faces internas.
  for(const d of par){
    F.em(0,0,0,0,d===1?0:PI);
    caixa(F,ferro,-.139,.139,pivo-.159,-.842,.129,.259,'t');
    F.sai();
  }
  // Lado exterior do cabeçote. Braço e pino levam a extremidade da corda.
  placa(F,aco,disco(0,0,.139,12),2.793,2.884,false,['frente']);
  placa(F,madeira,[[-.336,-.159],[2.236,-.107],[2.236,.136],[-.229,.186],[-.336,.091]],2.884,2.998,true);
  placa(F,bronze,disco(braco,0,.169,10),2.998,zPega-.065);
  placa(F,latao,disco(braco,0,.093,10),2.998-.148,2.884,true,['frente']);
  for(const x of [.671,1.543])placa(F,ferro,ret(x,0,.087,.192),2.998,3.022);
}
function pendulo(F){
  placa(F,ferro,disco(0,0,.108/cos(PI/12),12),-.129,.129,false,['frente']);
  // O martelo tem vértice real de contato em ±22,5°.
  const bar=(x,y,r)=>seq(12,i=>[x+r*sin(i*PI/6),y,r*cos(i*PI/6)]);
  const ponto=(a)=>bar(0,-comp+bola*sin(a),bola*cos(a));
  let P=bar(0,-comp-.61,.053);
  cor(F,bronze);for(let i=2;i<12;i++)F.tri(P[0],P[i],P[i-1]);
  const faixa=(Q,c)=>{cor(F,c);unir(F,P,Q);P=Q;};
  faixa(bar(0,-comp-.554,.114),latao);faixa(bar(0,-comp-.433,.102),bronze);
  faixa(bar(0,-comp-.361,.062),ferro);
  for(let j=-3;j<=3;j++)faixa(ponto(j*PI/8),j===-3?ferro:j%2?ouroGasto:latao);
  faixa(bar(0,-.149,.056),ferro);faixa(bar(0,-.108,.069),bronze);
}
function alca(F){
  const C=[[-.091,.379],[-.251,.141],[-.254,-.136],[-.162,-.304],[.156,-.304],
    [.254,-.136],[.255,.141],[.091,.379]];
  const V=C.map(([x,y])=>[x*.58,y*.603]);
  vazado(F,'e1a45b',C,[V],-.067,.067,true,[7]);
  caixa(F,ouroGasto,-.122,.122,.379,.58,-.108,.108,'');
  placa(F,ferro,ret(0,.471,.172,.094),.108,.147);
  pino(F,0,.471,.147,.041,ouro);
  placa(F,couro,ret(0,-.251,.255,.094),.067,.108);
}
// Seis arestas formam a seção da corda em cada estação. A malha mantém
// a topologia. Só as posições e normais se atualizam ao longo do compasso.
const secaoCabo=[[0,-.065],[.055,-.031],[.055,.031],[0,.065],[-.055,.031],[-.055,-.031]].reverse();
const fio=['daa767',.06,.093];
function suspensor(F,q,r){
  const {t,y,extremo}=obtCorda(q),a=seq(17,i=>t+(PI-t)*i/16);
  const trilha=[[extremo.x,extremo.y,t],...a.map(v=>[eixoX+guia*cos(v),eixoY+guia*sin(v),v]),[eixoX-guia,r?r.ini:y+.58,PI]];
  let P;
  for(const [x,h,v] of trilha){
    const Q=secaoCabo.map(([u,z])=>[x+u*cos(v),h+u*sin(v),zPega+z]);
    cor(F,fio);
    if(P)unir(F,P,Q);
    else for(let j=2;j<6;j++)F.tri(Q[0],Q[j],Q[j-1]);
    P=Q;
  }
  if(r){
     const ponta=h=>secaoCabo.map(([u,z])=>[r.x-u,h,r.z+z]);
     unir(F,ponta(r.fim),ponta(y+.58));
  }
}
// A ponta atravessa a porta por baixo da primeira roldana e passa por
// cima da segunda. As duas tangências são fixas. Só os chicotes se movem.
function passarCorda(F,r){
  const x=eixoX-guia,dist=hypot(r.x-x,r.z-zPega),b=dist-2*guia;
  const t=Math.atan2(r.x-x,r.z-zPega);
  r.ini=3.073;r.fim=r.ini-2*guia;
  r.extra=b+PI*guia-2*guia;
  F.em(x,0,zPega,0,t);
  let P;
  function secao(y,z,a){
    const Q=secaoCabo.map(([u,v])=>a===0
      ?[-u*cos(t)-v*sin(t),y,z+v*cos(t)-u*sin(t)]
      :[-u,y+v*sin(a),z+v*cos(a)]);
    if(P)unir(F,P,Q);
    P=Q;
  }
  cor(F,fio);
  for(let i=0;i<=8;i++){
    const a=i*PI/16;
    secao(r.ini-guia*sin(a),guia*(1-cos(a)),a);
  }
  for(let i=8;i>=0;i--){
    const a=i*PI/16;
    secao(r.fim+guia*sin(a),dist-guia*(1-cos(a)),a);
  }
  // Aro gastando até o bronze no sulco, flanges de ferro e eixo passante.
  for(const [y,z] of [[r.ini,guia],[r.fim,dist-guia]]){
    F.em(0,y,z,0,H);
    placa(F,latao,disco(0,0,.221,16),-.068,.068,false,['frente']);
    for(const d of par){
      F.em(0,0,0,0,d>0?0:PI);
      placa(F,ferro,disco(0,0,.349,16),.068,.124,true);
      aro(F,0,0,.31,.274,.124,.132,bronze,16);
      placa(F,azinho,disco(0,0,.209,12),.124,.151);
      placa(F,ouroGasto,disco(0,0,.091,8),.151,.297);
      pino(F,0,0,.297,.068,latao);
      F.sai();
    }
    F.sai();
  }
  for(const d of par){
    const a=d*.209;
    caixa(F,aco,a-.052,a+.052,r.ini-.114,3.562,guia-.117,guia+.112,'t');
    caixa(F,ferro,a-.051,a+.051,r.fim-.192,r.fim+.123,dist-.429,dist-.158,'b');
    caixa(F,madeira,a-.082,a+.082,.372,r.fim-.191,dist-.448,dist-.164,'t');
    for(const y of [.697,2.021,2.246]){
      caixa(F,y===2.021?azinho:bronze,a-.097,a+.097,y-.052,y+.064,dist-.47,dist-.143,'');
      pino(F,a,y,dist-.143,.043,latao);
    }
  }
  caixa(F,ferro,-.364,.364,.367,.57,dist-.536,dist-.114,'');
  caixa(F,ouroGasto,-.342,.342,.57,.624,dist-.529,dist-.124,'b');
  F.sai();
  // A travessa se apoia nas duas ombreiras partidas.
  caixa(F,viga,x-1.832,x+1.832,3.514,3.702,3.317,3.733,'');
  for(const d of par){
    const u=x+d*1.474;
    caixa(F,ferro,u-.141,u+.141,3.506,3.713,3.707,3.814,'');
    pino(F,u-d*.064,3.611,3.814,.062,latao);
  }
}
function campana(cen,p){
  const T=THREE;
  p.eixo={...pt(eixoX,eixoY,0),direcao:pt(0,0,1),max:giroMax};
  p.badalo={...pt(eixoX,eixoY+pivo,0),max:atrasoMax,comp,bola,toque,contato:pt(eixoX-toque,eixoY+centroY,0)};
  p.roldana={...pt(eixoX,eixoY,zPega),raio:guia};
  const estado=q=>obtCorda(q,p.reenvio);
  p.corda={...estado(0),estado};
  p.pega=p.corda.pega;
  p.montarMovel=function(raiz){
    const grupo=new T.Group(),malhas=[];
    let tracado;
    const mat=cen?.materialFundo||raiz?.material||new T.MeshStandardMaterial({vertexColors:true});
    function malha(nome,fn,pai=grupo){
      const f=new B.Forma(273);fn(f,0,p.reenvio);
      if(fn===suspensor)tracado=f;
      const m=new T.Mesh(f.geo(),mat);m.name=nome;m.castShadow=m.receiveShadow=true;
      malhas.push(m);pai.add(m);return m;
    }
    const campana=malha('SantAlmira.Bronze',sinoMovel);
    campana.position.set(eixoX,eixoY,0);
    const badalo=malha('SantAlmira.Badalo',pendulo,campana);badalo.position.y=pivo;
    const corda=malha('SantAlmira.Corda',suspensor),pega=malha('SantAlmira.Laco',alca);
    corda.frustumCulled=false;
    let anterior=NaN;
    function atualizar(q=0,b=0){
      q=Math.max(-1,Math.min(1,q));b=Math.max(-1,Math.min(1,b));
      campana.rotation.z=q*giroMax;badalo.rotation.z=-b*atrasoMax;
      if(q===anterior)return;
      anterior=q;pega.position.set(p.pega.x,yPega-q*giroMax*guia,p.pega.z);
      const g=corda.geometry;const a=g.attributes;
      const f=tracado;
      f.p.length=f.n.length=f.c.length=f.a.length=0;
      suspensor(f,q,p.reenvio);
      a.position.array.set(f.p);a.normal.array.set(f.n);
      a.position.needsUpdate=a.normal.needsUpdate=true;
    }
    raiz.add(grupo);atualizar();
    return {grupo,malhas,campana,badalo,corda,pega,atualizar};
  };
}

// Estrutura da tribuna. Os dois mancais fecham o caminho da carga até as quatro sapatas.
function treliças(F,p){
  const z=2.109,h=eixoY;
  p.nave={oeste:pt(-10.3,0,-2.858),leste:pt(10.3,0,-2.858),pilares:[],viga:h};
  F.em(eixoX,0,0);
  for(const d of par){
    F.em(0,0,0,0,d===1?0:PI);
    for(const t of par){
      const x=t*3.67;
      p.nave.pilares.push(pt(eixoX+d*x,0,d*z));
      F.em(x,0,z);
      const arr=[[0,.679],[.29,.679,ameixa],[.473,.622,velha],[.833,.622,pedra],[1.013,.517,palha],
        [1.157,.517,bronze],[1.289,.476,azinho],[2.514,.476,pedra],[2.647,.468,velha],[4.517,.469,palha],
        [4.746,.53,bronze],[4.873,.548,latao],[5.063,.463,azinho],[6.932,.463,pedra],
        [7.104,.541,palha],[7.221,.541,bronze],[7.377,.626,pedra],[7.553,.626,palha]];
      perfil(F,0,0,arr,8,'bt');
      // Bronzina de pressão, barras pregadas e olhais.
      placa(F,ferro,ret(0,1.834,.257,.863),.476,.544);
      placa(F,ouroGasto,los(0,1.845,.112,.262),.544,.598);
      for(const y of [1.494,2.176])pino(F,0,y,.544,.047,ouro);
      placa(F,bronze,los(0,5.931,.178,.721),.463,.502);
      placa(F,azinho,los(0,5.931,.131,.436),.502,.534);
      F.sai();
    }
    caixa(F,viga,-4.387,4.387,7.553,8.831,z-.651,z+.651,'');
    for(const s of par){
      for(const x of [s*.862,s*3.672]){
        placa(F,ferro,ret(x,8.192,.371,1.278),2.76,2.831);
        for(const y of [7.748,8.653])pino(F,x,y,2.831,.084,latao);
      }
      const a=s*3.67;
      caixa(F,palha,a-.571,a+.571,8.831,9.279,z-.603,z+.603,'bt');
      caixa(F,bronze,a-.623,a+.623,9.279,9.411,z-.631,z+.631,'');
      // Ressaltos sobre os quatro cantos da tribuna.
      perfil(F,a,z,[[9.411,.512],[9.733,.512,pedra],[9.89,.424,bronze],[10.182,.511,ardósia],
        [11.382,.158,ameixa],[11.523,.151,latao],[11.862,.013,ouroGasto]],8);
    }
    placa(F,azinho,disco(0,h,.429,16),2.76,2.793);
    placa(F,bronze,disco(0,h,.357,16),1.371,1.458,true,['frente']);
    // O arco superior conserva a chave com uma lasca, repetida no corredor de baixo.
    for(const s of par){
      const P=[[2.924,8.831],[2.531,9.623],[1.814,10.372],[.199,11.416]];
      const R=[[3.056,8.831],[2.969,10.067],[2.1,11.036],[.361,12.307]];
      for(let i=0;i<3;i++){
        const A=P[i],B=R[i],C=R[i+1],D=P[i+1];
        placa(F,i===1?pedra:palha,[A,B,C,D].map(([x,y])=>[x*s,y]),1.625,2.593,true,i?[0]:[0]);
        const m=(a,b,t)=>a.map((u,k)=>(k?1:s)*(u+(b[k]-u)*t));
        placa(F,i===1?azinho:bronze,[m(A,B,.18),m(A,B,.42),m(D,C,.42),m(D,C,.18)],2.593,2.692,false,[0]);
      }
    }
    const K=[[-.199,11.416],[0,11.274],[.199,11.416],[.361,12.307],[.216,12.348],[.072,12.121],[.013,12.205],[-.071,11.986],[-.147,12.344],[-.361,12.307]];
    placa(F,cobre,K,1.508,2.709,true,[2,9]);
    placa(F,sol,los(0,11.681,.152,.257),2.709,2.781);
    F.sai();
  }
  F.sai();
  // Voltas de madeira em Z e contraventamentos entre os dois pórticos.
  for(const s of par){
    const x=eixoX+3.67*s;
    caixa(F,madeira,x-.316,x+.316,7.998,8.539,-1.458,1.458,'+-');
    F.em(x,0,0,0,H);
    for(const d of par){
      const P=[[d*.397,7.998],[d*.901,7.998],[d*1.458,7.761],[d*1.458,7.642]];
      placa(F,cedro,P,-.156,.156,true,[0,2]);
    }
    F.sai();
  }
  // A pequena roldana fica presa à bucha do eixo, à frente do braço.
  placa(F,bronze,disco(eixoX,h,.381,24),2.998,3.035);
  placa(F,ferro,disco(eixoX,h,.211,16),3.035,3.165,false,['frente']);
  placa(F,ouroGasto,disco(eixoX,h,.344,20),3.165,3.218,true);
  placa(F,azinho,disco(eixoX,h,.253,16),3.218,3.248);
  placa(F,ouro,disco(eixoX,h,.127,8),3.248,3.297);
  // Abraçadeira fixa, à frente da peça oscilante, segura o pino da roldana.
  caixa(F,ferro,eixoX-.091,eixoX+.091,h,h+.439,3.297,3.439,'-t');
  caixa(F,ferro,eixoX-.127,eixoX+.127,h+.439,h+.521,2.76,3.479,'-');
  placa(F,latao,disco(eixoX,h+.058,.075,8),3.439,3.485);
}
function portaRompida(F,p){
  const x=eixoX-guia;
  p.soleira={...pt(x,0,4.21),largura:2.6,altura:3.49};
  p.porta={...pt(x,0,3.91),livre:2.6,altura:3.49,folhas:[]};
  for(const s of par){
    const u=x+s*1.918;
    F.em(u,0,3.884);
    for(const [a,b,r,d,c] of [[0,.29,.392,.417,ameixa],[.29,.536,.361,.364,pedra],[.536,3.344,.318,.318,velha],
      [3.344,3.493,.367,.367,bronze],[3.493,3.728,.386,.4,palha]]){
      caixa(F,c,-r,r,a,b,-d,d,a===.536?'bt':a===3.344?'t':a===3.493?'':'b');
    }
    const P=s<0?[[-.368,3.728],[-.314,4.231],[.172,4.219],[.891,4.454],[.744,4.024],[.945,3.959],[.386,3.781],[.34,3.728]]:
      [[-.354,3.728],[-.582,3.846],[-.401,3.914],[-.726,4.163],[-.316,4.048],[-.275,4.232],[.362,4.153],[.362,3.728]];
    placa(F,pedra,P,-.337,.337,true,[P.length-1]);
    placa(F,azinho,ret(0,1.893,.271,1.469),.318,.361);
    for(let i=0;i<3;i++)placa(F,ouroGasto,los(0,1.304+i*.546,.112,.224),.361,.407);
    const t=s<0?1:-1;
    for(const y of [.781,2.832]){
      placa(F,ferro,ret(t*.103,y,.348,.264),.318,.383);
      pino(F,t*.165,y,.383,.065,latao);
      caixa(F,ferro,-.197,.197,y-.218,y+.218,-.516,-.318,'+');
    }
    F.sai();
    // Uma folha já abriu por dentro e o ferrolho ainda pende da outra.
    const xi=x+s*1.584;
    F.em(xi,0,3.369,0,-s*H);
    p.porta.folhas.push(pt(xi,0,3.369));
    const Y=s>0?3.253:3.366;
    for(let j=0;j<6;j++){
      const a=-s*(j*.242),b=-s*((j+1)*.242);
      const y=j===5?(s>0?3.107:Y-.061):Y;
      caixa(F,j%2?viga:madeira,a,b,.103,y,-.089,.089,j?(s>0?'d':'e'):'');
    }
    for(const z of [-.089,.089])for(const y of [.781,2.832]){
      const z0=z<0?-.157:.089;
      placa(F,ferro,[[-s*.047,y-.107],[-s*1.178,y-.077],[-s*1.367,y],[-s*1.178,y+.083],[-s*.047,y+.107]],z0,z0+.068,z<0,z<0?['frente']:[]);
      if(z>0)for(const a of [.128,.765,1.116])pino(F,-s*a,y,.157,.046,latao);
    }
    // O batente entrega as ferragens ao dorso da folha, acima do piso.
    F.sai();
    for(const y of [.781,2.832]){
      const l=x+s*1.843;
      caixa(F,ferro,l-.067,l+.067,y-.209,y+.209,3.155,3.368,'+');
      caixa(F,latao,l-.073,l+.073,y+.209,y+.259,3.155,3.355);
      caixa(F,ferro,xi+.157*s,l-.067*s,y-.071,y+.071,3.228,3.301,'ed');
    }
    F.em(xi,0,3.369,0,-s*H);
    placa(F,ouroGasto,ret(-s*1.213,1.629,.301,.354),.089,.161);
    if(s<0){
      F.em(1.232,1.609,.161,0,0,-.582);
      placa(F,ferro,[[.106,.089],[-.087,.108],[-.111,-.627],[.093,-.496]],0,.076);
      pino(F,0,0,.076,.079,ouro);
      F.sai();
    }else{
      placa(F,ferro,ret(-1.211,1.651,.219,.168),.161,.232);
      pino(F,-1.211,1.651,.232,.057,bronze);
    }
    F.sai();
  }
}

function nave(F,p){
  // O tabuado do coro parou sob a camada espessa. Os dois tramos ainda conservam os mesmos capitéis.
  caixa(F,'605158',-10.3,10.3,-.31,0,-4.89,4.89,'');
  p.base=ret(0,0,20.6,9.78).map(([x,z])=>pt(x,-.31,z));
  p.ancoras={oeste:pt(-10.3,0,-2.858),leste:pt(10.3,0,-2.858)};
  tramo(F,p,-5.72,0,-2.858);
  F.em(-5.72,0,-2.858);
  caixa(F,'71615f',-3.644,3.644,0,3.369,-1.368,-.169,'b+t');
  caixa(F,velha,-3.713,3.713,3.369,3.58,-1.429,.367,'t');
  caixa(F,pedra,-3.789,3.789,3.58,3.77,-1.489,.399,'');
  caixa(F,azinho,-3.726,3.726,3.77,3.837,-1.446,.364);
  for(const d of par){
    const x=3.196*d;
    perfil(F,x,-.518,[[3.837,.493],[4.127,.493,velha],[4.271,.401,palha],[4.351,.401,bronze],[4.476,.356,azinho],
      [6.968,.356,pedra],[7.236,.409,palha],[7.304,.481,bronze],[7.403,.481,palha]],8);
    for(const t of par){
      const u=x+t*.128;
      placa(F,velha,ret(u,5.729,.124,2.167),-.162,-.097);
    }
    const P=[[2.832,7.403],[2.491,8.231],[1.788,9.087],[.355,9.809]];
    const Q=[[3.546,7.403],[3.404,8.486],[2.403,9.61],[.456,10.665]];
    for(let j=0;j<3;j++){
      if(d===1&&j===2)break;
      placa(F,j%2?pedra:palha,[P[j],Q[j],Q[j+1],P[j+1]].map(([x,y])=>[x*d,y]),-.79,-.296,true,[0]);
    }
    if(d===1){
      placa(F,velha,[[1.788,9.087],[2.403,9.61],[1.754,9.945],[1.805,9.672],[1.617,9.788],[1.648,9.488],[1.379,9.416]],-.79,-.296,true,[0]);
    }else{
      placa(F,cobre,[[-.355,9.809],[-.456,10.665],[.216,10.664],[.069,10.511],[.118,10.119],[-.048,10.143],[-.088,9.676]],-1.024,.061,true,[0]);
    }
  }
  F.sai();
  // A argila empurra o pé oriental. Embaixo dela aparece a faixa preta do Coração.
  const rocha=[
    [[7.849,3.484],[9.384,3.87],[10.227,3.066],[10.234,-3.865],[8.616,-4.321],[7.818,-2.665],[7.721,.061]],
    [[8.33,3.016],[9.632,3.271],[10.182,2.24],[10.217,-3.082],[8.756,-3.781],[8.218,-2.141],[8.026,.449]],
    [[8.991,1.88],[9.57,2.579],[10.263,1.026],[10.198,-2.631],[9.431,-3.162],[8.926,-1.833],[8.477,-.378]]
  ];
  let R;
  for(const [h,k,c] of [[0,0,ardósia],[.611,0,'49313b'],[1.028,.26,'2b2333'],[1.908,.205,'1f1c2b'],[2.337,.42,'734241'],
     [3.602,.63,'9c5743'],[4.546,.91,'7f4544'],[5.236,1,'8e4a3f'],[5.396,1.43,'b3624c'],[6.561,2,'9d5a46']]){
    const i=k<1?0:1,t=k-i,Q=rocha[i].map(([x,z],j)=>{
      const [u,v]=rocha[i+1][j];
      return [x+t*(u-x),h+(h?sin(3.66*j)*Math.min(.72,h*.134):0),z+t*(v-z)];
    });
    if(R){cor(F,c);unir(F,R,Q);}
    R=Q;
  }
  cor(F,'7a4441');for(let i=2;i<R.length;i++)F.tri(R[0],R[i-1],R[i]);
}
function vela(F,p){
  const x=-2.938,z=2.64;
  p.vela={...pt(x,1.333,z),direcao:pt(.823,.491,-.285)};
  perfil(F,x,z,[[0,.524],[.214,.524,ameixa],[.347,.422,pedra],[.416,.394,bronze],[.577,.276,azinho],
    [1.089,.276,pedra],[1.185,.41,velha],[1.259,.446,latao],[1.333,.407,bronze]],8);
  perfil(F,x,z,[[1.333,.182],[1.538,.182,creme],[1.623,.157,palha],[1.684,.157,creme],[1.684,.043,viga],
    [1.729,.042,viga]],9);
  perfil(F,x,z,[[1.729,.035],[1.803,.076,fogo,x+.032,z-.012],[1.897,.059,eter,x+.096,z-.037],
    [1.973,.026,fogo,x+.194,z-.067],[1.993,.006,eter,x+.31,z-.107]],7);
}
function sino(cen,F,p){
  nave(F,p);treliças(F,p);portaRompida(F,p);vela(F,p);
  if(p.reenvio)passarCorda(F,p.reenvio);
  campana(cen,p);
}
// MARCOS
B.MARCOS.x27=function(cen,F,p){
  const construir={relogio,descida,catedral,sino}[p.k];if(construir)construir(cen,F,p);
};
})(BT);
