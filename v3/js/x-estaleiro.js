// X17 • Tarnubek. Peças estáticas em metros. O cenário põe a maré, a ótica e o movimento.
(function(B){
'use strict';
const {cos,sin,PI,hypot,atan2}=Math, T=2*PI, D=[-1,1];
const ferro='273146',aco='46516a',sombra='161d31',ferrugem='953830',oxido='be4630',
  cobre='c47542',latao='f4bb61',ouro='ffdc86',vinho='772538',rubi='bb3340',
  madeira='744134',tabua='ad6840',clara='d59559',linho='fae4b8',corda='bd915c',
  vidro='3da8aa',sal='8bded5',petroleo='1b5563';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const interp=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
function barra(F,c,a,b,r,n=5){F.cor(c).curva([a,b],r,n,{t0:0,t1:0});}
function caixa(F,c,x,y,z,w,h,d,metal=0){
  const face=q=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*w/2,y+q*h/2,z+v*d/2]);
  const a=face(-1),b=face(1);
  F.cor(c,metal);
  for(let i=0;i<4;i++){const j=(i+1)%4;F.quad(a[i],a[j],b[j],b[i]);}
  F.quad(...a.reverse());F.quad(...b);
}
function torno(F,x,y,z,perfil,n=10,cores,op={},rx=0){
  F.em(x,y,z,rx).cor(cores.at(-1),.32).lofa(perfil,n,{cores:j=>[cores[j%cores.length],.32],...op}).sai();
}
function disco(F,c,x,y,z,r,d,n=8){
  F.em(x,y,z,PI/2).cor(c,.4).lofa([[-d/2,r],[d/2,r]],n).sai();
}
function anel(F,c,x,y,z,r,e,d,n=12){
  F.em(x,y,z,PI/2).cor(c,.36).lofa([[-d/2,r],[d/2,r],[d/2,r-e],[-d/2,r-e],[-d/2,r]],n,{t0:0,t1:0}).sai();
}
function chapa(F,c,z,pts,e,b=0){F.em(0,0,z).cor(c,.16).chapa(pts,e,b).sai();}
// Perfis dos cascos e dos panos seguem as balizas. Em cada baliza o ferro
// sobe da quilha à borda, com o mesmo vértice nas duas chapas vizinhas.
function casco(F){
  // abscissa, meia-boca, alçada das extremidades, recuo da quilha
  const bal=[[-15.05,1.72,1.63,2.8],[-13.75,2.53,.87,1.4],[-11,2.85,0,.23],
    [11,2.85,0,-.23],[13.35,2.2,.68,-1.36],[14.97,1.06,1.49,-2.15],[15.79,.21,2.18,-2.7]];
  const sec=(y,f,sub,recuo=0)=>D.flatMap(v=>(v<0?bal.slice().reverse():bal).map(([x,z,h,q])=>[x+q*recuo,y+h*sub,z*v*f]));
  const base=[[-2.24,.117,.4,1],[-1.82,.53,.42,.74],[-.91,.84,.36,.49],[-.17,.963,.41,.29],[.55,1,.62,.13],[.98,1.035,.86,0],[1.23,1.035,.93,0],[1.34,1,1]];
  const pele=(s,cores,ini,fim)=>{
    let R=s.map(a=>sec(...a));
    F.cor(ferro,.24).pele(R,{t0:0,t1:0,cores:(j,i)=>[cores[j],.29]});
    // Fechos não planos cortados transversalmente, sem leque atravessando a proa.
    for(const [q,cor] of [[ini&&R[0],ferro],[fim&&R.at(-1),tabua]]){
      if(q)for(let i=0;i<bal.length-1;i++){
        const l=q.length-1-i,v=[q[i],q[l],q[l-1],q[i+1]];
        F.cor(cor).quad(...(q!==R[0]?v.reverse():v));
      }
    }
  };
  pele(base,['202737','3e3540','692831',ferrugem,oxido,ferro,cobre],true,false);
  const q=sec(1.34,1,1);
  for(let i=0;i<q.length;i++){
    const a=q[i],b=q[(i+1)%q.length];
    if(a[0]===-11&&b[0]===11)continue;
    F.cor(i%2?ferrugem:oxido,.31).quad(a,b,[b[0],b[1]+1.51,b[2]],[a[0],a[1]+1.51,a[2]]);
  }
  // Abas abertas no costado do píer. Cada peça sai de uma portinhola
  // com teto, soleira, flancos e fundo próprio recuado.
  const canhoes=[-9.25,-6.72,-4.19,4.19,6.72,9.25];
  let fim=-11;
  for(const x of canhoes){
    const l=x-.79,r=x+.79,a=1.34,b=2.85;
    F.cor(oxido,.35).quad([fim,a,2.85],[l,a,2.85],[l,b,2.85],[fim,b,2.85]);fim=r;
    const contorno=(z,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+w*u,2.095+h*v,z]);
    F.cor(ferro,.34).pele([contorno(2.85,.79,.755),contorno(2.97,.71,.685),contorno(2.97,.62,.57),contorno(2.42,.62,.57)],
      {t0:0,t1:0,cores:j=>[[ferro,cobre,ferro][j],.34]});
    F.cor(sombra).quad(...contorno(2.42,.62,.57));
    torno(F,x,2.04,2.38,[[0,.438],[.55,.525],[.73,.51],[.8,.39],[1.64,.32],[1.69,.405],[1.93,.405],[1.98,.253],[1.28,.237]],8,
      [aco,cobre,latao,aco,cobre,latao,cobre,sombra],{t0:0,t1:0},PI/2);
    F.em(x,2.04,3.63,PI/2).cor(sombra).lofa([[0,.268],[.034,.27]],8,{t0:0}).sai();
    F.em(x,2.8,2.95,1.05);
    tampa(F);
    F.sai();
    // Trancas de transporte na banda oposta.
    caixa(F,ferro,x,2.09,-2.873,1.48,1.38,.13);
    caixa(F,ferrugem,x,2.105,-2.95,1.29,1.18,.095);
    for(const u of D)caixa(F,cobre,x+u*.395,2.19,-3.01,.11,.97,.105);
  }
  function tampa(f){
    caixa(f,ferrugem,0,.52,0,1.53,1.13,.128);
    for(const v of D)caixa(f,aco,v*.46,.432,-.067,.127,.98,.079);
  }
  F.cor(oxido).quad([fim,1.34,2.85],[11,1.34,2.85],[11,2.85,2.85],[fim,2.85,2.85]);
  pele([[2.85,1,1],[2.99,1.052,1],[3.28,1.052,1],[3.39,1,1],[3.62,.98,1],[3.81,1.02,1],[3.94,1.02,1]],
    [cobre,ferro,latao,vinho,ferrugem,clara],false,true);
  for(const v of D){
    for(const x of [-10.54,-8,-5.46,-2.94,2.94,5.46,8,10.54]){
      caixa(F,vinho,x,2.106,v*2.86,.221,1.546,.088);
      for(const y of [1.59,2.59])disco(F,latao,x,y,v*2.914,.084,.089,4);
    }
    // Balaustrada aberta. Degraus dos castelos seguem o tosamento.
    const h=(x,y)=>[x,y,v*2.77];
    for(let i=0;i<=12;i++)barra(F,aco,h(-9+1.65*i,3.88),h(-9+1.65*i,4.7),.065,4);
    F.cor(clara).curva([h(-9.41,4.7),h(10.82,4.7),[13.34,5.34,v*2.12],[15.46,6.61,v*.38]],.1,5);
    for(const [x,y,z] of [[13.34,5.34,2.12],[15.46,6.61,.38]])barra(F,ferro,[x,y-.93,z*v],[x,y,z*v],.09,4);
  }
  // Leme com ferragem de dobradiça até a quilha.
  chapa(F,ferro,0,[[-12.3,-1.83],[-14.49,-1.98],[-14.32,1.76],[-13.1,2.36]],.37);
  for(const y of [-.96,.24])caixa(F,cobre,-13.65,y,0,1.52,.24,.427);
}
function roda(F){
  // Rodas conjugadas. Aros separados deixam ver as pás e o veio.
  for(const v of D){
    F.em(0,1.61,0,0,v<0?PI:0);
    anel(F,ferro,0,0,3.23,2.455,.24,.19,16);
    anel(F,oxido,0,0,4.235,2.54,.331,.244,16);
    anel(F,latao,0,0,4.367,2.49,.085,.059,16);
    for(let i=0;i<12;i++){
      F.em(0,0,0,0,0,i*T/12);
      caixa(F,ferro,0,1.485,4.16,.233,1.71,.215);
      caixa(F,i%2?madeira:tabua,0,2.36,3.731,.22,.478,1.108);
      F.em(0,2.265,4.316,PI/2).cor(latao).lofa([[0,.118],[.112,.095]],4,{t0:0}).sai();F.sai();
    }
    torno(F,0,0,0,[[2.64,.58],[4.17,.61],[4.26,.81],[4.44,.81],[4.54,.55],[4.603,.34]],10,
      [aco,cobre,ferrugem,latao,ferro],{},PI/2);
    disco(F,latao,0,0,4.608,.25,.088,6);
    // Cobertura curva sobre as pás.
    const arc=(r,z,i)=>[r*sin((i-4)*PI/10),r*cos((i-4)*PI/10),z];
    const bande=(r,z)=>seq(9,i=>arc(r,z,i));
    const contour=[bande(2.87,2.69),bande(2.96,4.39),bande(2.92,4.53),bande(2.6,4.53),bande(2.59,4.43),bande(2.84,4.39),bande(2.765,2.69)];
    for(let j=0;j<contour.length-1;j++)for(let i=0;i<8;i++)F.cor([ferro,latao,ferrugem,cobre,ferro,sombra][j],.26)
      .quad(contour[j][i],contour[j+1][i],contour[j+1][i+1],contour[j][i+1]);
    for(const i of [0,8])for(const [a,b,c] of [[0,1,5],[5,6,0],[1,2,5],[5,2,3],[5,3,4]])F.cor(aco).tri(contour[a][i],...(i?[contour[c][i],contour[b][i]]:[contour[b][i],contour[c][i]]));
    F.sai();
  }
}
function vapor(F,p){
  // Caldeira com coletores de bronze dos dois lados e tubos até as rodas.
  F.em(-5.87,5.02,0,0,0,-PI/2);
  torno(F,0,0,0,[[0,.9],[.22,1.19],[.5,1.34],[4.72,1.34],[5,1.19],[5.19,.85]],12,
    [ferro,cobre,ferro,cobre,aco],{},0); F.sai();
  p.fumos=[[-4.55,10.75,0],[-2.35,11.3,0]];
  for(const [x,h] of p.fumos){
    torno(F,x,0,0,[[5.58,.9],[6.59,.92],[6.86,.68],[h-2.16,.69],[h-1.71,.73],[h-.73,.77],[h-.62,.9],[h-.24,.91],[h-.22,1],[h,1],[h,.68],[h-1.18,.65]],
      9,[aco,cobre,ferro,latao,oxido,ferro,aco,latao,cobre,ferro,sombra],{t0:0,t1:0});
    torno(F,x,h-1.29,0,[[0,.7],[.15,.7]],9,[sombra],{t0:0});
  }
  for(const v of D){
    for(const [x,u] of [[-4.5,0],[-2.3,.48]]){
      F.em(0,0,v*u);
      F.cor(cobre,.32).curva([[x,6.29,.43*v],[x,6.26,1.5*v],[x,6.01,1.8*v],[x,5.3,1.8*v],
        [x+.26,4.99,1.8*v],[-.16,4.99,1.8*v],[.21,4.72,1.8*v],[.21,3.85,1.8*v]],.16,5,{t0:0,t1:0});F.sai();
    }
  }
}


// A galeria fecha em três faces com cantos oblíquos. A luz quente vem de dentro da casa de leme.
function popa(F){
  const sec=(y,l,r,d,c)=>[[l+c,y,d],[r-c,y,d],[r,y,d-c],[r,y,c-d],[r-c,y,-d],[l+c,y,-d],[l,y,c-d],[l,y,d-c]];
  const tab=[sec(3.83,-14.5,-9.32,2.63,.7),sec(5.47,-15.21,-9.26,2.69,.81),
    sec(5.65,-15.47,-9,2.91,.79),sec(5.87,-15.5,-8.96,2.93,.79),
    sec(6.04,-15.22,-9.39,2.6,.69),sec(6.29,-15.27,-9.34,2.69,.75),
    sec(7.68,-15.47,-9.12,2.83,.86),sec(7.8,-15.84,-8.8,3.13,.87),
    sec(8.03,-15.85,-8.79,3.15,.88),sec(8.14,-15.58,-9.11,2.9,.77),
    sec(8.87,-14.78,-9.88,2.13,.6),sec(9.03,-14.44,-10.27,1.8,.55)];
  const pal=[vinho,cobre,ferro,latao,ferro,'e49142',ferro,latao,vinho,rubi,cobre];
  F.cor(vinho).pele(tab,{cores:(j,i)=>j===5?[i===2?petroleo:i%2?'f5ac4f':'ffcc72',.14,i===2?.24:.46]:[pal[j],.21]});
  for(let i=0;i<8;i++){
    const k=(i+1)%8,N=[5,1,3,1,5,1,4,1][i],a=tab[5],b=tab[6];
    for(let j=0;j<N;j++){
      const u=interp(a[i],a[k],j/N),v=interp(b[i],b[k],j/N);
      barra(F,ferro,u,v,j?.109:.163,5);
    }
    barra(F,vinho,interp(a[i],b[i],.67),interp(a[k],b[k],.67),i%2?.07:.064,4);
  }
  for(const v of D){
    // Mãos francesas sob a varanda e vigias da praça de máquinas.
    for(let x of [-13.82,-12.16,-10.13])barra(F,cobre,[x,4.04,v*(x===-13.82?2.27:2.52)],[x,5.65,v*2.76],.17,5);
    for(let x of [-10.43,-11.64,-12.73]){
      disco(F,cobre,x,4.935,v*2.642,.34,.15);
      disco(F,petroleo,x,4.935,v*2.742,.24,.116);
    }
    barra(F,cobre,[-15.22,5.35,v*1.97],[-16.3,7.68,v*2.25],.13,5);
    // Nervuras do leme na popa e ferros das escotilhas.
    caixa(F,ferro,-15.031,3.787,v*1.32,.172,1.66,.206);
    for(const y of [3.24,4.37]){
      F.em(-15.112,y,v*1.32,0,-PI/2);disco(F,latao,0,0,0,.103,.093,5);F.sai();
    }
    // Lanternas de popa suspensas pelas escoras da galeria.
    torno(F,-16.16,6.76,v*2.22,[[0,.14],[.19,.33],[.84,.37],[1.04,.47],[1.32,.11]],6,
      [cobre,'fac575',ferro,latao],{cores:j=>[[cobre,'fac575',ferro,latao][j],.2,j===1?.84:0]});
  }
  for(let i=0;i<9;i++)caixa(F,i%2?tabua:madeira,-6.55-i*.28,4.02+i*.212,0,.294,.201,2.04);
  for(let v of D)barra(F,ferro,[-6.44,3.88,v*1.04],[-9.21,5.96,v*1.04],.152,4);
  caixa(F,madeira,-8.95,4.83,0,.88,2.18,2.21);
  caixa(F,cobre,-8.64,5.94,0,.46,.11,2.27);
  F.em(-15.05,3.782,0,0,-PI/2);
  chapa(F,cobre,0,[[-.97,.62],[0,.93],[.97,.62],[.72,-.4],[0,-1],[-.72,-.4]],.174,.13);
  chapa(F,vinho,.09,[[-.82,.48],[0,.78],[.82,.48],[.62,-.33],[0,-.82],[-.62,-.33]],.106);
  chapa(F,ouro,.161,[[0,.62],[.31,.11],[0,-.61],[-.31,.11]],.098);
  F.sai();
  // Porta da casa de leme.
  caixa(F,madeira,-9.13,6.84,0,.163,1.77,1.12);
  for(const v of D)caixa(F,cobre,-9.069,6.84,v*.58,.171,1.88,.112);
  F.em(-9.027,6.91,.3,0,PI/2);disco(F,latao,0,0,0,.095,.19);F.sai();
}
function proa(F){
  // Talhamar e carranca de ave marinha em cobre com penas de ferro vermelho.
  chapa(F,ferro,0,[[12.75,-.37],[13.79,.16],[15.28,2.43],[16.58,6.35],[15.62,6.4],[13.73,3.08]],.53);
  F.cor(cobre).curva([[13.42,-.03,0],[15.33,2.41,0],[16.6,6.37,0]],.19,6);
  const ponta=[[14.75,4.94],[16.27,5.24],[16.89,6.92],[16.37,7.62],[15.5,7.58],[15.65,6.13]];
  chapa(F,cobre,0,ponta,.93,.18);
  chapa(F,ouro,0,[[16.4,7.4],[17.26,7.02],[17.42,6.56],[16.38,6.87]],.74,.22);
  for(const v of D){
    disco(F,ferro,16.28,7.16,v*.45,.24,.114,7);
    disco(F,sal,16.31,7.167,v*.515,.134,.072,7);
    for(let i=0;i<3;i++){
      const e=6.74-.55*i,q=1-.23*i;
      F.em(15.8,e,.39*v,0,v*(.45+.11*i),-.022*i);
      chapa(F,i===0?latao:i===1?oxido:cobre,0,[[.35,.17],[-3.71*q,.65+.89*q],[-2.47*q,.19],[-.45,-.45]],.28,.11);F.sai();
    }
    F.em(13.66,3.64,v*2.06,0,.61*v);
    disco(F,ferro,0,0,0,.58,.34,10);disco(F,cobre,0,0,.21*v,.48,.19,10);
    disco(F,sombra,0,0,.328*v,.27,.082);F.sai();
  }
  // Amarra de ferro recolhida nos escovéns, travada antes da saída.
  F.em(13.66,3.64,2.06,0,.61);
  F.cor(aco,.46).curva([[0,0,.29],[0,-.17,.54],[-.28,-.57,.57],[-.68,-1.58,.58]],.116,6);
  F.cor(ferro,.43).curva([[-1.46,-.61,.57],[-1.35,-1.23,.57],[-.68,-1.58,.57],[.09,-1.59,.57],[.57,-1.21,.57]],.152,6);
  barra(F,ferro,[-.84,-.32,.565],[.417,-.79,.569],.107,6);
  chapa(F,aco,.569,[[-1.59,-.91],[-1.51,-.39],[-1.19,-.84]],.25);
  chapa(F,aco,.569,[[.177,-1.17],[.766,-.966],[.577,-1.505]],.25);
  F.sai();
  caixa(F,madeira,7.1,4.028,0,2.19,.22,2.18);
  caixa(F,sombra,7.1,4.143,0,1.96,.088,1.97);
  for(let i=0;i<7;i++)caixa(F,tabua,6.22+.293*i,4.186,0,.144,.092,1.99);
  for(const v of D)caixa(F,cobre,7.1,4.216,v*.855,2.137,.12,.128);
  barra(F,madeira,[10,3.87,0],[17.14,8.26,0],.175,7);
}
// Painéis da vela latina armados sob o estai. Bainha nos três cantos e
// gomos com barriga, todos fechados no avesso. As pontas forçam a escota.
function pano(F,A,B,C,curva,cor=linho){
  const n=7;
  const pt=(i,j,l)=>{
    const a=i/n,b=j/n,c=1-a-b;
    const z=curva*(12*a*b*c+1.1*b*c);
    return A.map((d,k)=>d*a+B[k]*b+C[k]*c+(k===2?z+l*.025:0));
  };
  for(const v of D){
    const tri=(a,b,c,cor)=>F.cor(cor).tri(a,...(v<0?[c,b]:[b,c]));
    for(let i=0;i<n;i++)for(let j=0;i+j<n;j++){
      const pal=i===0||j===0||i+j===n-1?ferrugem:(i+j===n-2?clara:(j%2?'f0d6a9':cor));
      const a=pt(i,j,v),b=pt(i+1,j,v),c=pt(i,j+1,v);
      tri(a,b,c,pal);
      if(i+j<n-1)tri(c,b,pt(i+1,j+1,v),i===0||j===0?cobre:pal);
    }
  }
  for(let i=0;i<n;i++)for(const p of [t=>[0,t],t=>[t,n-t],t=>[n-t,0]]){
    F.cor(madeira).quad(pt(...p(i),1),pt(...p(i+1),1),pt(...p(i+1),-1),pt(...p(i),-1));
  }
}
function pendao(F,x,y,z,l,h){
  const pt=(i,j,v)=>[x-l*i/6,y-h*j+.17*sin(i*1.32)-.034*i,z+.29*sin(i*1.59)+v*.028];
  for(let i=0;i<6;i++){
    const faixa=(j,b,c)=>{
      for(let v of D){
        const a=[pt(i,j,v),pt(i+1,j,v),pt(i+1,b,v),pt(i,b,v)];
        F.cor(c).quad(...(v<0?a.reverse():a));
      }
    };
    faixa(0,.34,rubi);faixa(.34,.51,i<2?vinho:ouro);faixa(.51,1,vinho);
    for(const j of [0,1]){
      const a=[pt(i,j,-1),pt(i+1,j,-1),pt(i+1,j,1),pt(i,j,1)];
      F.cor(cobre).quad(...(j?a.reverse():a));
    }
  }
}
function mastros(F,p){
  const adriça=(a,b,r=.047,c='4e3630')=>barra(F,c,a,b,r,4);
  for(const [x,h,y] of [[3.4,18.63,3.77],[-10.69,15.32,8.66]]){
    torno(F,x,0,0,[[y,.45],[y+.71,.42],[y+.86,.32],[h-3.71,.242],[h-3.59,.36],[h-3.34,.34],[h-3.23,.2],[h-.37,.14],[h-.31,.23],[h,.12]],8,[ferro,latao,madeira,cobre,ferro,latao,tabua,ferro,latao]);
    for(const v of D){
      const u=[x,h-3.47,.17*v],dx=x>0?1.31:.95;
      const a=[x-dx,x>0?3.92:8.61,(x>0?2.58:1.63)*v],b=[x+dx,x>0?3.92:8.45,(x>0?2.58:1.61)*v];
      adriça(u,a,.076);adriça(u,b,.076);
      const N=x>0?12:4;
      for(let i=0;i<N;i++){
        const t=1-(i+1)*.73/N;
        adriça(interp(u,a,t),interp(u,b,t),.038,corda);
      }
    }
  }
  // O sinal fica um metro acima dos estais, com o eixo óptico livre pelo costado.
  p.mastro=[3.4,16.9,.72];
  torno(F,3.4,16.9,0,[[0,.49],[.4,.79],[.588,.88],[.652,.75]],12,[ferro,cobre,latao],{},PI/2);
  anel(F,latao,3.4,16.9,.711,.843,.142,.206,14);
  disco(F,petroleo,3.4,16.9,.66,.691,.076,12);
  adriça([3.4,14.94,0],[-10.69,14.21,0],.068);
  adriça([3.4,14.97,0],[17.14,8.26,0],.071);
  // Vela de estai à proa e vela de ré armada na carangueja.
  const A=[4.16,14.59,.021],C=[5.16,6.38,.036],Q=[16.43,8.57,.018];
  pano(F,A,C,Q,1.78);
  adriça([3.4,14.31,0],C,.076,corda);
  adriça(C,[5.59,3.91,.42]);adriça(Q,[17.14,8.26,0]);
  const L=[-10.89,14,0],U=[-15.65,9.82,.21],V=[-10.91,9.62,0];
  barra(F,madeira,[-10.56,9.6,0],[-16.16,9.86,.22],.118,6);
  adriça([-10.69,14.22,0],[-16.16,9.86,.22]);
  pano(F,L,U,V,.87);
  adriça([-16.16,9.86,.22],[-14.11,8.27,1.46]);
  pendao(F,-10.69,14.88,0,3.43,.76);
  // Dois cabos pela amura prendem o gurupés sem tocar na estátua.
  for(const v of D)adriça([13.1,5.784,.112*v],[11,3.82,v*2.68],.056);
}
function capitania(F,p){
  casco(F);roda(F);vapor(F,p);popa(F);proa(F);mastros(F,p);
}
const areia='d4986c',cal='f3cf97',pedra='87513e',tufo='ac6f50',laje='cb8459',toldo='248488';
// Rasgos em arco abatido para as ombreiras do posto e as janelas das torres.
function arco(F,c,x,y,z,w,h,d){
  const r=w/2;
  const p=[[x-r,y],[x+r,y],...seq(7,i=>[x+r*cos(PI*i/6),y+h-r+r*sin(PI*i/6)])];
  // O tardoz de cada arco já fica embutido na alvenaria.
  const a=p.map(v=>[...v,z+d/2]),b=p.map(v=>[...v,z-d/2]);
  F.cor(c);for(let i=0;i<a.length;i++){const j=(i+1)%a.length;F.quad(a[i],b[i],b[j],a[j]);}
  for(let i=1;i<a.length-1;i++)F.tri(a[0],a[i],a[i+1]);
}
function janela(F,x,y,z,w,h){
  arco(F,tufo,x,y,z,w+.28,h+.18,.24);
  arco(F,ferro,x,y+.04,z+.132,w,h,.093);
  arco(F,vidro,x,y+.1,z+.18,w-.18,h-.19,.043);
  caixa(F,ferro,x,y+.49*h,z+.206,.089,h*.90,.103);
  caixa(F,ferro,x,y+h-.5*w,z+.207,w*.91,.085,.081);
  caixa(F,cal,x,y,z+.11,w+.39,.136,.38);
}
function gabinete(F){
  F.em(-3.88,0,-1.45);
  const nivel=[[-.12,7.44,4.21],[.47,7.39,4.18],[.62,7.09,3.91],[4.11,7,3.84],[4.25,7.27,4.08],
    [4.53,7.26,4.11],[4.61,6.88,3.78],[6.48,6.77,3.72],[6.63,7.14,4.07],[6.85,7.3,4.22],[7.04,7.05,3.96]];
  const cores=[pedra,tufo,areia,cal,madeira,cobre,cal,laje,ferrugem,areia];
  const R=nivel.map(([y,w,d])=>[[ -w/2+.26,d/2],[w/2-.26,d/2],[w/2,d/2-.26],[w/2,.26-d/2],
    [w/2-.26,-d/2],[.26-w/2,-d/2],[-w/2,.26-d/2],[-w/2,d/2-.26]].map(([x,z])=>[x,y,z]));
  F.cor(areia).pele(R,{cores:j=>[cores[j]]});
  // Parapeito, beiral denteado e lanternim de telha para a sala dos registros.
  for(const v of D){
    caixa(F,tufo,0,7.2,v*1.81,6.78,.413,.24);
    caixa(F,cal,0,7.42,v*1.81,6.875,.131,.33);
    caixa(F,laje,v*3.24,7.18,0,.23,.395,3.51);
    caixa(F,cal,v*3.24,7.4,0,.31,.147,3.49);
    for(let i=0;i<6;i++)caixa(F,tufo,-3.2+1.28*i,6.457,v*1.981,.26,.317,.367);
    for(const x of [-2.56,-1.28,0,1.28,2.56]){
      F.em(x,0,v*1.878,0,v===1?0:PI);janela(F,0,4.885,0,.75,1.36);F.sai();
    }
    F.em(3.462*v,0,0,0,v*PI/2);
    janela(F,0,4.93,-.049,.87,1.28);
    janela(F,0,1.52,.012,1.08,1.87);
    F.sai();
    for(const u of D)caixa(F,tufo,3.29*v,2.34,u*1.74,.335,3.56,.385);
  }
  torno(F,-.64,7,0,[[0,1.49],[.66,1.49],[.78,1.66],[.93,1.6],[1.42,1.34],[1.89,.71],[2.01,.27],[2.17,.197],[2.44,.084]],
    12,[areia,cobre,vinho,rubi,ferrugem,rubi,latao,cobre]);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    F.em(-.64,7,0,0,a);respiro(F);F.sai();
  }
  function respiro(f){caixa(f,petroleo,0,.444,1.465,.51,.325,.103);}
  for(let x of [-2.18,0,2.18]){
    F.em(x,0,-1.951,0,PI);janela(F,0,1.53,0,1.09,1.94);F.sai();
  }
  F.sai();
  // Soleira de expedição separada do carro. O cão circula na parte livre da rua.
  caixa(F,pedra,-3.88,.09,1.78,7.53,.41,3.31);
  caixa(F,laje,-3.88,.318,1.78,7.61,.14,3.38);
  caixa(F,areia,-6.08,.081,3.673,2.471,.24,.534);
  arco(F,tufo,-6.13,.29,.492,1.972,3.42,.24);
  arco(F,madeira,-6.13,.35,.601,1.65,3.19,.124);
  for(let i=-2;i<=2;i++)caixa(F,tabua,-6.13+i*.286,1.53,.662,.24,2.32,.063);
  for(let y of [.78,2.51])caixa(F,ferro,-6.13,y,.692,1.57,.148,.113);
  disco(F,latao,-5.624,1.65,.761,.128,.19);
  // Guichê, registro de partidas e prateleira de documentos.
  caixa(F,madeira,-2.84,2.235,.512,3.98,2.38,.19);
  caixa(F,petroleo,-2.84,2.214,.621,3.63,1.943,.092);
  for(let i=0;i<6;i++)caixa(F,tabua,-4.6+i*.703,2.267,.701,.098,2.062,.128);
  for(let y of [1.21,2.291,3.23])caixa(F,madeira,-2.84,y,.732,3.85,.121,.241);
  for(let i=0;i<5;i++){
    caixa(F,linho,-4.253+i*.703,1.481+i*.036,.708,.427,.382+i*.064,.119);
    disco(F,vinho,-4.137+i*.703,1.429,.784,.095,.103,6);
  }
  for(const v of D){
    const x=-3.88+v*3.39;
    caixa(F,madeira,x,2.174,2.921,.243,3.594,.267);
    for(const y of [.584,3.67])caixa(F,ferro,x,y,2.921,.324,.46,.355);
    barra(F,tabua,[x,3.072,2.927],[x-.73*v,3.811,2.925],.14,4);
    barra(F,tabua,[x,3.13,2.915],[x,3.952,1.854],.158,4);
  }
  cobertura(F);
}
function cobertura(F){
  caixa(F,madeira,-3.88,3.83,2.921,7.31,.235,.289);
  // Toldo de listras com caimento entre as varas. As pontas continuam na franja.
  const fita=[[-.04,4.57],[1.48,4.065],[2.94,4.049],[3.34,3.922],[3.37,3.615],[3.29,3.589],[3.26,3.839],[2.9,3.963],[1.5,3.964],[-.04,4.438]];
  const linha=(x,t)=>fita.map(([z,y],j)=>[x,y-((j===4||j===5)?t:0),z]);
  for(let v of D){
    const s=linha(-3.88+v*3.825,0);
    for(let j=0;j<4;j++){
      const a=[s[j],s[j+1],s[8-j],s[9-j]];
      F.cor(petroleo).quad(...(v<0?a:a.reverse()));
    }
  }
  for(let i=0;i<9;i++){
    const x=-7.705+i*.85,c=i%2?linho:toldo;
    const r=[linha(x,0),linha(x+.425,.238),linha(x+.85,0)];
    for(let l=0;l<2;l++)for(let j=0;j<fita.length-1;j++){
      F.cor(j===3||j===4?i%2?clara:petroleo:c).quad(r[l][j],r[l][j+1],r[l+1][j+1],r[l+1][j]);
    }
  }
}
function pesagem(F){
  caixa(F,madeira,-2.94,.911,2.41,4.54,1.12,1.2);
  for(let i=0;i<8;i++)caixa(F,i%2?tabua:clara,-4.88+i*.554,.919,3.032,.517,.79,.13);
  caixa(F,ferro,-2.94,1.425,2.41,4.749,.137,1.38);
  caixa(F,clara,-2.94,1.548,2.41,4.835,.164,1.46);
  for(const x of [-5.069,-2.89,-.82])caixa(F,cobre,x,.916,3.091,.173,1.061,.13);
  // Jugo de balança, cutelo central, correntes e dois pratos côncavos.
  const X=-3.46;
  F.em(X,1.59,2.675);
  torno(F,0,0,0,[[0,.451],[.174,.435],[.25,.212],[.32,.143],[1.44,.102],[1.55,.209],[1.81,.036]],8,
    [ferro,cobre,latao,ferro,cobre,latao]);
  F.em(0,1.44,.107,0,0,.064);
  chapa(F,latao,0,[[-1.37,-.087],[1.37,-.087],[1.153,.063],[0,.202],[-1.153,.063]],.159);
  disco(F,cobre,0,0,.111,.183,.142);
  disco(F,petroleo,0,0,.181,.105,.091);
  for(const v of D){
    const x=v*1.176;
    F.em(x,0,0,0,0,-.064);disco(F,cobre,0,0,.027,.086,.176,6);
    for(let i=0;i<3;i++){
      const a=T*i/3;
      const q=[sin(a)*.491,-.838,.491*cos(a)];
      barra(F,ferro,[0,0,0],q,.032,4);
      torno(F,...q,[[-.029,.051],[.018,.059],[.069,.041]],5,[cobre,latao]);
    }
    torno(F,0,-1.066,0,[[.001,0],[.003,.14],[.125,.446],[.215,.54],[.267,.554],[.267,.49],[.176,.424],[.039,.146],[.038,0]],
      10,[cobre,cobre,latao,cobre,latao,clara,cobre],{t0:0,t1:0});
    if(v<0)torno(F,0,-1.012,0,[[0,.218],[.267,.156],[.283,.092],[.387,.136]],7,[ferro,aco,latao]);
    F.sai();
  }
  F.sai();F.sai();
  caixa(F,linho,-1.27,1.655,2.675,.81,.066,.702);
  disco(F,rubi,-1.276,1.687,3.029,.082,.057);
  torno(F,-1.151,1.618,2.022,[[0,.18],[.2,.21],[.285,.117],[.343,.142]],7,[petroleo,ferro,cobre]);
  F.em(-1.16,1.79,2.044,0,0,.42);
  barra(F,cal,[0,0,0],[0,.933,0],.032,5);
  chapa(F,linho,0,[[0,.24],[.154,.61],[.126,.854],[0,1.034],[-.118,.594]],.064);F.sai();
}
function carro(F,p){
  const x=4.19,z=1.21;
  F.em(x,0,z);
  for(let u of D){
    const a=u*1.376;
    barra(F,ferro,[a,.756,-1.296],[a,.756,1.307],.164,7);
    for(const v of D){
      F.em(a,.756,v*1.121,0,v<0?PI:0);
      anel(F,ferro,0,0,0,.794,.103,.222,12);
      anel(F,tabua,0,0,0,.727,.137,.18,12);
      for(let i=0;i<8;i++){
        const t=i*PI/4;
        barra(F,clara,[.151*cos(t),.151*sin(t),0],[.66*cos(t),.66*sin(t),0],.073,4);
      }
      disco(F,madeira,0,0,0,.216,.314);
      disco(F,latao,0,0,.179,.121,.107,6);
      F.sai();
    }
    caixa(F,madeira,0,.94,u*.673,4.11,.293,.173);
    barra(F,tabua,[1.37,1.049,u*.628],[3.394,.132,u*.798],.153,5);
    caixa(F,ferro,3.421,.084,u*.798,.236,.215,.258);
  }
  caixa(F,tabua,0,1.177,0,4.237,.268,1.898);
  for(let v of D){
    for(let i=0;i<(v===1?1:3);i++)caixa(F,i===1?tabua:clara,0,1.415+i*.268+(i===2?.005:0),.881*v,4.24,.237,.171);
    for(let i=0;i<3;i++)caixa(F,i===1?clara:tabua,v*2.021,1.42+i*.262,0,.171,.249,1.769);
    for(let u of D)caixa(F,ferro,v*1.974,1.573,u*.909,.155,1.135,.195);
  }
  // Arcos de freixo. A lona é recolhida só na parte da escolta voltada ao deserto.
  const arco=(x,r,y)=>seq(9,i=>[x,y+r*sin(i*PI/8),r*cos(i*PI/8)]);
  for(const x of [-1.95,-.951,.764,1.958]){
    const pts=arco(x,.908,2.469);
    F.cor(madeira).curva([[x,1.34,.906],...pts,[x,1.34,-.906]],.073,4);
  }
  const lona=[-2.101,-1.91,-1.535,-1.41,-1.05,-.962,-.74];
  for(let i=1;i<lona.length;i++){
    const a=arco(lona[i-1],i%2?1.112:1.054,2.467),b=arco(lona[i],i%2?1.054:1.112,2.467);
    const c=arco(lona[i-1],.941,2.469),d=arco(lona[i],.941,2.469);
    for(let j=0;j<8;j++){
      F.cor(i===1||i===6?toldo:i%2?linho:cal).quad(a[j],b[j],b[j+1],a[j+1]);
      F.cor(areia).quad(c[j],c[j+1],d[j+1],d[j]);
      if(i===1)F.cor(cobre).quad(a[j],a[j+1],c[j+1],c[j]);
      if(i===6)F.cor(cobre).quad(b[j],d[j],d[j+1],b[j+1]);
    }
    for(let j of [0,8]){
      const pts=[a[j],c[j],d[j],b[j]];F.cor(tufo).quad(...(j?pts:pts.reverse()));
    }
  }
  for(let v of D){
    F.cor(v===1?cal:areia).curva([[-2.106,2.451,v*.929],[-1.41,2.378,v*.936],[-.72,2.457,v*.94]],.141,7);
    // Fardos com cinta e lacre, ao lado da sacola.
    caixa(F,v>0?tabua:madeira,v*1.287,1.847,-.056,1.105,1.12,1.492);
    for(let u of D)caixa(F,ferro,v*1.287+u*.316,1.847,-.056,.109,1.154,1.56);
    disco(F,vinho,v*1.287,2.073,.718,.153,.123);
    disco(F,latao,v*1.287,2.073,.795,.084,.061,5);
  }
  // Boca de couro aberta para a frente. A aba recua por trás do aro.
  F.em(0,1.3,.623);
  F.cor(madeira).lofa([[0,.596,.53],[.155,.723,.583],[.588,.744,.604],[.676,.719,.565],[.663,.634,.484],[.253,.59,.43]],
    10,{e:3,cores:j=>[[madeira,pedra,cobre,clara,sombra][j]]});
  chapa(F,tabua,-.456,[[-.553,.49],[.553,.49],[.634,1.317],[.297,1.562],[-.297,1.562],[-.634,1.317]],.162,.089);
  for(let u of D)caixa(F,cobre,u*.482,.358,.574,.151,.681,.186);
  F.sai();
  F.sai();
  p.lente=[x,2.21,2.56];p.cao=[1.31,0,3.02];
  F.em(...p.lente);
  anel(F,ferro,0,0,0,.657,.157,.269,16);
  anel(F,latao,0,0,.143,.623,.133,.092,16);
  for(let i=0;i<8;i++){
    const t=T*i/8;
    disco(F,cobre,sin(t)*.554,cos(t)*.554,.197,.047,.062,5);
  }
  F.sai();
}
function alfandega(F,p){gabinete(F);pesagem(F);carro(F,p);}
// Fortaleza do Leste. As duas torres guardam o acesso à estrada costeira.
const rocha='915344',calcario='da936a',rochaEscura='653b38';
function seteira(F,x,y,z,w,h){
  const a=w*.5;
  chapa(F,rochaEscura,z,[[x-a,y],[x+a,y],[x+a,y+h-.19],[x,y+h],[x-a,y+h-.19]],.189);
  caixa(F,sombra,x,y+.458*h,z+.106,.42*w,.8*h,.072);
  caixa(F,calcario,x,y,z+.072,w+.16,.116,.227);
}
function ameia(F,w,h,d){
  const contorno=(a,b,y)=>[[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]];
  F.cor(areia).pele([contorno(.49*w,.44*d,0),contorno(.432*w,.39*d,.63*h),contorno(.5*w,.5*d,.718*h),contorno(.495*w,.492*d,h)],
    {t0:0,cores:j=>[[rocha,laje,calcario,areia][j]]});
}
function bastiao(F,lado){
  const n=16;
  F.em(8.18*lado,0,-.34);
  // Muralhas apoiadas numa saia mais larga que o fuste, com dentículos
  // radiais sob o caminho de ronda. A camisa é fatiada em aduelas.
  const s=[[-.15,3.425],[.41,3.425],[.71,3.211],[1.347,3.089],[1.45,3.152],[1.589,3.153],
    [1.748,2.945],[3.769,2.853],[5.729,2.834],[6.109,3.08],[6.198,3.12],[6.532,3.175],[6.721,3.362],[6.911,3.37],[7.158,3.258],[7.43,3.36],[7.595,3.379],[7.73,3.21]];
  const materiais=[pedra,rochaEscura,rocha,tufo,calcario,rocha,tufo,'b56f52',pedra,calcario,tufo,rocha,laje,rocha,tufo,calcario,areia];
  F.cor(areia).lofa(s,n,{cores:(j,i)=>[(j===6||j===7)&&((i*3+j*7)%5<2)?'a45e4a':materiais[j]]});
  for(let i=0;i<n;i++){
    F.em(0,0,0,0,i*T/n);
    if(i%2===0&&i!==(-lado*4+n)%n&&i!==0){
      seteira(F,0,4.009,2.825,.608,1.339);
      if(i!==8)seteira(F,0,2.025,2.861,.46,1.053);
    }
    if(i%2===0){ F.em(0,5.53,2.891);
    F.cor(pedra).lofa([[0,.26,.18],[.844,.426,.473]],4,{e:4});F.sai(); }
    F.sai();
  }
  // Posto de observação recuado. Há espaço de ronda diante das frestas.
  F.cor(areia).lofa([[7.572,2.472],[7.883,2.337],[9.047,2.337],[9.19,2.679]],12,{cores:j=>[[rocha,areia,pedra][j]]});
  for(let i=0;i<12;i++){
    if(i===(lado===1?9:3))continue;
    F.em(0,0,0,0,i*PI/6);
    caixa(F,madeira,0,8.466,2.261,.738,1.054,.135);
    caixa(F,sombra,0,8.479,2.347,.503,.843,.098);
    caixa(F,cobre,0,8.013,2.364,.846,.123,.19);
    F.em(0,7.659,2.946);ameia(F,1.146,.831,.735);F.sai();
    F.sai();
  }
  const teto=[[9.117,2.804],[9.278,3.075],[9.459,3.075],[9.572,2.925],[10.454,2.181],
    [10.518,2.252],[11.38,1.569],[11.456,1.628],[13.231,.272],[13.373,.337],[13.557,.251],[14.21,.037]];
  const telhas=[madeira,latao,vinho,'a32d44',vinho,'952941',vinho,'852139',cobre,latao,cobre];
  F.cor(cobre,.12).lofa(teto,n,{cores:(j,i)=>[(j===3||j===5||j===7)&&i%4===2?'702033':telhas[j],j>7?.39:.04]});
  // Pendões de companhia nas torres. O estandarte imperial fica no mastro central.
  F.em(0,0,2.99);
  barra(F,ferro,[-1.228,5.936,.191],[1.228,5.936,.191],.096,6);
  for(let lado of D){
    caixa(F,cobre,lado*.94,5.943,-.066,.15,.243,.695);
    disco(F,latao,lado*.94,5.933,.293,.124,.105,6);
  }
  chapa(F,vinho,.162,[[-.82,5.954],[.82,5.954],[.82,3.121],[0,2.371],[-.82,3.121]],.138);
  chapa(F,rubi,.241,[[-.682,5.792],[.682,5.792],[.682,3.205],[0,2.602],[-.682,3.205]],.067);
  chapa(F,latao,.299,[[0,5.31],[.398,4.146],[0,3.164],[-.398,4.146]],.11);
  F.sai();
  // Porta ferrada de serviço voltada para o interior da estrada.
  F.em(0,0,0,0,PI);
  arco(F,pedra,0,-.097,3.117,1.858,3.487,.578);
  arco(F,madeira,0,-.085,3.402,1.55,3.168,.105);
  for(const u of D)caixa(F,ferro,0,1.37+.774*u,3.479,1.448,.178,.117);
  disco(F,latao,.396,1.386,3.516,.163,.182);
  F.sai();F.sai();
}
function portalForte(F){
  // Portal de pedra com arco passante. Intradorso contínuo por toda a profundidade.
  const H=4.905,R=2.797;
  const ponto=(t,r)=>[r*cos(t),H+r*sin(t)];
  for(const v of D){
    const faixa=(x,y,z,w,h,d,c)=>caixa(F,c,x*v,y,z,w,h,d);
    faixa(4.453,4.38,0,3.312,9.021,3.729,rocha);
    faixa(4.188,.49,0,3.17,1.24,4.03,pedra);
    faixa(4.088,1.173,0,2.88,.227,4.161,calcario);
    faixa(3.169,2.957,0,.761,3.829,4.145,tufo);
    faixa(3.27,4.79,0,1.162,.434,4.493,calcario);
    for(let j=0;j<3;j++)faixa(3.12,1.868+j*1.019,0,.867,.857,4.267,j%2?rocha:rochaEscura);
  }
  // Os blocos da volta sobem a partir de uma ombreira contínua.
  const N=13;
  for(let i=0;i<N;i++){
    const a=i*PI/N,b=(i+1)*PI/N;
    const P=ponto(a,R),Q=ponto(b,R);
    const u=[...P,1.8645],v=[...Q,1.8645],m=[P[0],8.874,1.8645],n=[Q[0],8.874,1.8645];
    const re=p=>[p[0],p[1],-p[2]];
    F.cor(rocha).quad(v,u,m,n);F.quad(re(u),re(v),re(n),re(m));F.cor(pedra).quad(u,v,re(v),re(u));
    for(const l of D){
      const j=.005,r=i===6?3.798:3.426;
      chapa(F,i===6?cal:i%2?calcario:laje,l*1.906,[ponto(a+j,2.711),ponto(a+j,r),ponto(b-j,r),ponto(b-j,2.711)],.461);
    }
  }
  // Caminho de ronda e suporte do estandarte.
  caixa(F,pedra,0,8.882,0,11.67,.293,4.222);
  caixa(F,calcario,0,9.112,0,11.76,.203,4.386);
  caixa(F,tufo,0,9.326,0,11.49,.313,4.259);
  for(const u of D)for(let i=-3;i<=3;i++){
    F.em(i*1.489,9.442,u*1.742);ameia(F,1.04,.897,.865);F.sai();
  }
  torno(F,0,0,0,[[9.366,.613],[9.865,.571],[10.157,.335],[10.29,.22],[14.516,.147],[14.646,.207],[14.884,.136],[15.38,.016]],
    8,[rocha,calcario,cobre,madeira,latao,cobre,latao]);
  // Grade levantada e dois sarilhos acoplados às ferragens.
  for(let i=-4;i<=4;i++){
    const x=i*.547,h=H+Math.sqrt(R*R-x*x)-.861;
    chapa(F,ferro,1.046,[[x-.093,h+1.214],[x+.093,h+1.214],[x+.093,h+.284],[x,h],[x-.093,h+.284]],.216);
  }
  for(const lado of D){
    F.em(3.854*lado,5.952,2.264);
    caixa(F,ferro,0,0,-.25,1.53,1.379,.565);
    disco(F,cobre,0,0,.073,.653,.288,10);
    disco(F,ferro,0,0,.185,.505,.275,10);
    for(let i=0;i<6;i++){
      F.em(0,0,.327,0,0,i*PI/3);
      caixa(F,aco,0,.42,0,.14,.52,.118);F.sai();
    }
    disco(F,latao,0,0,.423,.275,.251,6);
    for(let v of D)barra(F,aco,[.392*v,.341,.063],[.392*v,1.978,.063],.074,5);
    caixa(F,ferro,0,1.967,-.048,1.142,.273,.72);
    disco(F,cobre,0,1.951,.358,.208,.168);
    F.sai();
  }
  // Insígnia em relevo sobre a chave. Asas na mesma linguagem da popa.
  F.em(0,8.677,2.281);
  chapa(F,ferro,0,[[-1.09,.73],[0,1.006],[1.09,.73],[.884,-.545],[0,-1.364],[-.884,-.545]],.366,.122);
  chapa(F,rubi,.199,[[-.901,.576],[0,.86],[.901,.576],[.71,-.416],[0,-1.086],[-.71,-.416]],.17);
  chapa(F,ouro,.32,[[0,.592],[.432,.064],[0,-.79],[-.432,.064]],.149,.2);
  for(const v of D)for(let i=0;i<3;i++){
    const x=v*(2.753-i*.399),y=.437-i*.396;
    chapa(F,i%2?cobre:latao,-.132+i*.021,[[.687*v,y],[x,y+.378],[(x-.437*v),y-.066],[.671*v,y-.33]],.182);
  }
  F.sai();
}
function postoForte(F,p){
  // Guarita de despacho. Frente aberta sob telhas com corpo fechado encostado à torre.
  F.em(-5.149,0,3.27);
  caixa(F,pedra,0,.103,0,3.044,.436,2.93);
  caixa(F,tabua,0,1.937,-1.187,2.6,3.35,.32);
  caixa(F,petroleo,0,2.379,-.992,1.953,1.536,.138);
  for(let v of D){
    caixa(F,madeira,1.262*v,1.871,0,.171,3.324,2.501);
    caixa(F,rochaEscura,1.244*v,1.939,1.194,.329,3.496,.33);
    for(let h of [.564,3.418])caixa(F,cobre,1.247*v,h,1.196,.373,.368,.38);
    barra(F,madeira,[v*1.237,2.658,1.191],[v*.463,3.515,1.191],.137,4);
    caixa(F,cal,v*.444,2.461,-.891,.681,.949,.121);
    disco(F,rubi,v*.446,2.173,-.803,.126,.094,6);
  }
  caixa(F,tabua,0,.747,1.094,2.471,1.121,.351);
  caixa(F,clara,0,1.352,1.104,2.559,.177,.779);
  for(let i=-3;i<=3;i++)caixa(F,madeira,i*.31,.806,1.281,.181,.893,.134);
  const telhado=(w,y,d)=>[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]];
  F.cor(latao).pele([telhado(1.626,3.461,1.476),telhado(1.736,3.625,1.571),telhado(1.687,3.743,1.517),
    telhado(.965,4.256,.858),telhado(.978,4.318,.855),telhado(.312,4.775,.254)],{cores:j=>[[madeira,latao,rubi,vinho,ferrugem][j]]});
  F.sai();
  // Banco de conferência. A sacola devolvida ocupa a metade lisa do tampo.
  F.em(5.8,0,3.76);
  for(let v of D)for(let u of D){
    caixa(F,madeira,v*1.073,.545,u*.429,.218,1.248,.213);
    caixa(F,ferro,v*1.073,.126,u*.429,.283,.293,.291);
  }
  for(let u of D){
    caixa(F,tabua,0,.831,u*.453,2.263,.329,.227);
    caixa(F,cobre,u*1.073,.372,0,.143,.219,1.057);
  }
  caixa(F,clara,0,1.114,0,2.758,.192,1.374);
  caixa(F,linho,1.005,1.251,-.086,.566,.108,.775);
  torno(F,1.018,1.267,-.19,[[0,.132],[.142,.131],[.179,.093],[.302,.113],[.399,.07]],6,[vinho,latao,madeira,cobre]);
  F.sai();
  p.sacola=[5.8,1.21,3.76];
}
function fortaleza(F,p){
  for(const v of D)bastiao(F,v);
  portalForte(F);postoForte(F,p);
  p.bandeira=[0,14.64,0];
}
// Torre de Névoa. A lanterna ocupa só o centro do último pavimento.
// A fachada traz a boca aberta do sino, em balanço acima da porta do guardião.
const basalto='464352',chumbo='343543',marfim='f3d6a7',bronze='a15a35',azinhavre='237578';
function fuste(F){
  const perf=[[-.16,3.908],[.24,3.963],[.533,3.927],[1.241,3.536],[1.479,3.592],[1.694,3.495],
    [1.8,3.31],[4.225,3.083],[4.37,3.165],[4.53,3.141],[4.661,3.029],[6.47,2.878],[6.617,2.864],
    [8.74,2.685],[8.893,2.738],[9.051,2.686],[9.155,2.64],[10.858,2.466],[11.009,2.445],[13.922,2.214],
    [14.182,2.313],[14.358,2.459],[14.564,2.663],[14.803,2.953],[15.019,3.339],[15.199,3.541],
    [15.326,3.697],[15.592,3.71],[15.743,3.623],[15.82,3.546]];
  const c=[chumbo,basalto,'695052',pedra,calcario,tufo,marfim,tufo,cal,cobre,ferrugem,vinho,marfim,tufo,
    areia,latao,ferrugem,vinho,marfim,calcario,tufo,ferrugem,oxido,ferro,aco,ferro,cobre,ferro,tabua];
  F.cor(tabua).lofa(perf,20,{cores:(j,i)=>[j===2&&i%3===0?basalto:c[j],j>=23?.19:0]});
  for(let i=1;i<12;i++){
    F.em(0,0,0,0,i*T/12);
    // Contrafortes entre a base e a primeira cinta.
    const sec=(y,w,z,d)=>[[-w,y,z+d],[w,y,z+d],[w,y,z-d],[-w,y,z-d]];
    F.cor(pedra).pele([sec(-.14,.468,3.529,.812),sec(.59,.459,3.488,.741),sec(1.41,.379,3.326,.659),
      sec(1.637,.391,3.332,.66),sec(2.39,.223,3.232,.17)],{cores:j=>[[basalto,pedra,tufo,laje][j]]});
    F.sai();
  }
  // Vigias acompanham a subida da escada interior até o serviço do sino.
  for(let i=0;i<13;i++){
    const y=2.753+i*.826,z=3.301-(y-1.925)*.088;
    F.em(0,0,0,0,(i+2)*T/10);
    torno(F,0,y,z,[[-.185,.431],[.158,.433],[.194,.39],[.244,.386],[.267,.32],[.286,.313],[.297,.263]],
      10,[ferro,cobre,cobre,latao,petroleo,vidro],{t0:0},PI/2);
    caixa(F,ferro,0,y,z+.299,.055,.567,.062);
    caixa(F,ferro,0,y,z+.309,.57,.053,.063);
    F.sai();
  }
  // Entrada sobre três degraus, aduelas e argolas da porta vedada.
  for(let i=0;i<3;i++)caixa(F,i%2?tufo:calcario,0,.059+.109*i,4.413-i*.29,2.018-.079*i,.306+.222*i,.496);
  arco(F,pedra,0,.468,3.575,2.442,3.464,1.091);
  arco(F,cal,0,.531,4.137,2.072,3.208,.179);
  arco(F,ferro,0,.565,4.243,1.798,3.073,.135);
  arco(F,azinhavre,0,.569,4.31,1.593,2.948,.083);
  for(let i=-2;i<=2;i++)caixa(F,petroleo,i*.306,1.7,4.352,.041,2.206,.047);
  for(let v of D)caixa(F,ferro,0,1.693+v*.712,4.376,1.543,.146,.124);
  disco(F,cobre,0,2.992,4.379,.33,.104,10);
  disco(F,sombra,0,2.992,4.456,.239,.096,10);
  disco(F,bronze,.418,1.844,4.412,.102,.163);
  anel(F,latao,.418,1.717,4.503,.153,.055,.066,9);
  for(let i=0;i<7;i++){
    const a=i*PI/7+.016,b=(i+1)*PI/7-.016,pt=(t,r)=>[r*cos(t),2.668+r*sin(t)];
    chapa(F,i===3?cal:i%2?tufo:laje,4.15,[pt(a,1.074),pt(a,1.307),pt(b,1.307),pt(b,1.074)],.227);
  }
}
function galeriaFarol(F){
  // Mãos francesas de ferro sob a varanda. Vão frontal para o cavalete.
  for(let i=1;i<12;i++){
    const a=T*i/12;
    F.em(0,0,0,0,a);
    F.em(0,0,2.2,0,-PI/2);
    chapa(F,ferro,0,[[-.19,13.162],[.141,13.242],[1.293,15.152],[1.291,15.361],[-.083,14.971]],.254);
    chapa(F,cobre,0,[[.037,13.41],[.201,13.248],[1.373,15.09],[1.197,15.222]],.295);
    F.sai();F.sai();
  }
  // Duas travessas circulares e montantes, sem cruzar o plano da ótica.
  for(let i=0;i<20;i++){
    const a=(i+.5)*T/20;
    F.em(0,0,0,0,a);
    torno(F,0,15.779,3.391,[[0,.136],[.169,.127],[.217,.076],[.887,.07],[.995,.098]],6,
      [ferro,cobre,ferro,latao],{t0:0,t1:0});
    F.sai();
  }
  for(const [y,r,d,c] of [[16.267,3.435,.099,aco],[16.763,3.489,.166,cobre]]){
    torno(F,0,y,0,[[-d/2,r],[d/2,r],[d/2,r-d],[-d/2,r-d],[-d/2,r]],20,[c],{t0:0,t1:0});
  }
  torno(F,0,15.774,0,[[0,2.233],[.169,2.239],[.281,2.104],[.745,2.115],[.814,2.209],[.962,2.24],[1.015,2.042]],
    16,[ferro,latao,azinhavre,ferro,cobre,latao]);
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4;
    F.em(0,0,0,0,a);
    torno(F,0,16.747,1.93,[[0,.206],[.152,.198],[.21,.115],[2.343,.112],[2.396,.192],[2.579,.197]],6,
      [ferro,cobre,ferro,cobre,ferro],{t0:0,t1:0});F.sai();
  }
  // Chapeamento do chapéu, aba pingadeira e ponta de captação.
  torno(F,0,0,0,[[19.211,2.116],[19.306,2.286],[19.437,2.488],[19.584,2.496],[19.667,2.359],
    [20.118,1.452],[20.324,.586],[20.389,.507],[20.478,.283],[20.644,.185],[20.934,.029]],
    16,[ferro,aco,cobre,latao,azinhavre,'318582',petroleo,cobre,latao,cobre],
    {cores:(j,i)=>[[ferro,aco,cobre,latao,i%3?'237578':'2a898a',i%3?'318582':'369597',petroleo,cobre,latao,cobre][j],.36]});
}
function campanario(F,p){
  p.sino=[0,12.28,3.51];
  F.em(...p.sino);
  // Duas vigas chumbadas e travadas em diagonal prendem o cabeçote de ferro.
  for(const v of D){
    const x=v*1.174;
    caixa(F,ferro,x,.713,-1.45,.437,2.697,.472);
    caixa(F,tabua,x,1.81,-.639,.347,.366,2.621);
    barra(F,ferro,[x,-.361,-1.423],[x,1.793,.305],.156,5);
    caixa(F,ferro,x,1.803,.098,.444,.455,.421);
    disco(F,latao,x,1.799,.695,.136,.122,6);
    disco(F,cobre,x,-.331,-1.185,.146,.126,7);
  }
  caixa(F,madeira,0,1.837,.045,2.938,.29,.424);
  caixa(F,ferro,0,1.733,.013,.986,.328,.413);
  for(let v of D)caixa(F,cobre,.347*v,1.653,.02,.125,.491,.47);
  // O perfil retorna por dentro do sino. O badalo é animado pela cena.
  const s=[[0,1.073],[.118,1.124],[.228,1.016],[.298,.967],[.392,.954],[.49,.847],
    [1.106,.703],[1.182,.749],[1.282,.747],[1.34,.632],[1.484,.561],[1.571,.356],[1.714,.274],
    [1.708,0],[1.388,0],[1.294,.424],[1.141,.512],[.521,.662],[.298,.755],[.142,.854],[0,.927],[0,1.073]];
  const c=[latao,bronze,ouro,latao,cobre,latao,ouro,bronze,ouro,cobre,latao,bronze,ferro,ferro,rochaEscura,rochaEscura,bronze,rochaEscura,pedra,bronze,latao];
  F.cor(cobre,.29).lofa(s,16,{t0:0,t1:0,cores:j=>[c[j],.37]});
  F.sai();
}
function torre(F,p){
  fuste(F);galeriaFarol(F);campanario(F,p);
  p.farol=[0,18,0];
}
const construtores={capitania,torre,fortaleza,alfandega};
B.MARCOS ||= {};
B.MARCOS.x17=function(cen,F,p){ construtores[p.k]?.(F,p); };
})(BT);
