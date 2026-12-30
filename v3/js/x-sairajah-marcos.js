// Sairajah • Sinais eólicos. Proposta de arte para X12.
// Atlas, sairajah • Regiões, Viagem & Navegação e Criaturas Presentes.
(function(B){
'use strict';
const {sin,cos,PI,tan}=Math,TAU=2*PI,D=[-1,1];
const {bloco,pau,cabo}=B.KITLOCAL;
const cal='fff1d6',giz='fffaea',areia='e7b985',ocre='b37846',sombra='653a33',
  noite='162344',azul='224592',anil='303584',lapis='376ac9',turquesa='169ca7',
  cobre='a45a32',latao='d9903a',ouro='ffc35a',luz='ffe596',carvao='302334',rubi='c63834';

// Um torneado só, inclusive nas mudanças de material e nos lábios de tubos ocos.
function perfil(F,s,n=12,aberto=false){
  F.lofa(s.map(([y,r])=>[y,r]),n,{
    t0:aberto?0:1,t1:aberto?0:1,
    cores:(i,k)=>{
      let c=s[i][2];if(Array.isArray(c))c=c[k%c.length];
      return [c,[latao,ouro,cobre,luz].includes(c)?.26:0,c===luz?.15:0];
    }
  });
}
function volta(F,n,fn,giro=0){
  for(let i=0;i<n;i++){F.em(0,0,0,0,i*TAU/n+giro);fn(i);F.sai();}
}
function diamante(F,c,x,y,z,w,h,d){
  F.em(x,y,z).cor(c,.18).chapa([[-w,0],[0,-h],[w,0],[0,h]],d).sai();
}
function lanceta(F,c,y,z,w,h,d){
  F.em(0,y,z).cor(c).chapa([[-w,0],[w,0],[w,h*.8],[w*.72,h*.9],[0,h],[-w*.72,h*.9],[-w,h*.8]],d).sai();
}

// Vão ogival no tambor hexagonal. Dois chanfros externos, intradorso escuro
// e face interna. O ar e a luz passam pelos seis vãos até a garganta.
function captacao(F,r,h){
  const a=r*cos(PI/6),w=a*tan(PI/6);
  volta(F,6,()=>{
    for(const d of D){
      const arco=(k,b,alto)=>[[d*k*b*w,-.06,k*a],[d*k*b*w,h*.67,k*a],
        [d*k*b*w*.68,h*(.76+alto),k*a],[0,h*(.86+alto),k*a]];
      const topo=(k)=>[[d*k*w,-.06,k*a],[d*k*w,h*.7,k*a],[d*k*w,h*1.03,k*a],[0,h*1.03,k*a]];
      const T=topo(.74),U=arco(.74,.61,0),V=arco(1.04,.61,0),W=arco(1.04,.76,.047),
        X=arco(1,.79,.058),Y=topo(1);
      for(const [u,v,c] of [[T,U,ocre],[U,V,cobre],[V,W,ouro],[W,X,latao],[X,Y,giz]]){
        F.cor(c,c===ouro?.23:0);
        for(let j=0;j<3;j++){
          const p=[u[j],v[j],v[j+1],u[j+1]];
          F.quad(...(d>0?p:p.reverse()));
        }
      }
    }
    diamante(F,azul,0,h*.966,a,.136*r,.057*h,.072*r);
  });
  // A língua metálica suspensa no vão deixa luz dos dois lados.
  perfil(F,[[.32*h,.013*r,cobre],[.53*h,.16*r,ouro],[.71*h,.12*r,noite],[1.05*h,.09*r]],6);
}
function agulha(F,r,h,maior){
  // Telha vitrificada com gomos e cintas de cobre dourado.
  perfil(F,[[-.09*r,1.07*r,noite],[0,1.26*r,ouro],[.087*r,1.24*r,azul],
    [.146*h,1.05*r,[azul,lapis,anil,azul]],[.36*h,.84*r,[azul,lapis,anil,azul]],
    [.78*h,.22*r,ouro],[.84*h,.14*r,cobre],[.86*h,.131*r,ouro],
    [.891*h,.19*r,luz],[.918*h,.108*r,ouro],[h,.012*r]],12);
  volta(F,6,()=>{
    F.cor(latao,.26).curva([[0,.05*r,1.22*r],[0,.146*h,1.04*r],[0,.36*h,.83*r],[0,.806*h,.17*r]],
      [.049*r,.043*r,.036*r,.022*r],4);
  },PI/12);
  if(maior){
    // Cata-vento com a pena da Corte do Vento.
    F.em(0,h*.924,0,0,-.19);
    F.cor(luz,.32).chapa([[-.48*r,.24*r],[-.34*r,-.02*r],[-.48*r,-.18*r],[-.07*r,-.076*r],[0,.091*r]],.19*r);
    F.cor(ouro,.24).chapa([[-.04*r,.024*r],[.21*r,.17*r],[.71*r,.147*r],[1.13*r,-.142*r],[.41*r,-.051*r],[.01*r,-.112*r]],.139*r);
    F.sai();
  }
}

function minarete(F,x,z,r,h,maior){
  F.em(x,0,z);
  const b=h*.606,t=h*.802,janela=b-2.94*r;
  perfil(F,[[maior?-.29:-.24,1.34*r,sombra],[.64,1.34*r,ocre],[.76*r,1.19*r,areia],
    [1.52*r,1.08*r,latao],[1.57*r,1.09*r,cal],[b-1.23*r,.947*r,areia],
    [b-1.08*r,1.01*r,azul],[b-.83*r,1.02*r,luz],[b-.76*r,1.025*r,cal],
    [b-.38*r,1.25*r,ocre],[b-.31*r,1.31*r,ouro],[b-.22*r,1.31*r,noite],
    [b-.08*r,1.21*r,latao],[b,1.21*r,ocre],[b,.01*r]],12);
  volta(F,6,i=>{
    const y=1.91*r,hue=janela-.34*r;
    // Abreiras fundas enquadradas por vergas. O chanfro de bronze
    // acompanha a conicidade da torre para não saltar da pedra.
    F.em(0,y,1.028*r,-Math.atan(.14*r/(b-2.8*r)));
    lanceta(F,i%2?areia:latao,0,0,.221*r,hue,.15*r);
    lanceta(F,i%2?azul:noite,.047*r,.074*r,.157*r,hue-.181*r,.064*r);
    if(i%2){
      bloco(F,luz,0,hue*.28,.107*r,.036*r,hue*.54,.041*r);
      diamante(F,luz,0,hue*.59,.108*r,.117*r,.33*r,.072*r);
      diamante(F,turquesa,0,hue*.59,.145*r,.069*r,.227*r,.032*r);
    }else{
      bloco(F,ouro,0,hue*.455,.107*r,.068*r,hue*.887,.053*r);
      diamante(F,ouro,0,hue*.702,.144*r,.172*r,.291*r,.068*r);
    }
    F.sai();
    F.em(0,b-.773*r,0,0,PI/6);
    diamante(F,ouro,0,-.201*r,1.02*r,.211*r,.277*r,.144*r);
    diamante(F,turquesa,0,-.201*r,1.095*r,.11*r,.144*r,.058*r);
    F.sai();
  });
  F.em(0,b-.021,0);captacao(F,r,t-b);F.sai();
  F.em(0,t,0);agulha(F,r,h-t,maior);F.sai();
  F.sai();
}

// Boca cortada em viés. O rebaixo é o interior do próprio tubo.
function tubo(F,r,h,claro=false,perto=false){
  const n=perto?12:9;
  const cols=claro?['ffe7a5','df9942','e7ae4d','d48835','d9903a',ouro,'ffdf72','ffcd74','fff1be']:
    [latao,'b35f2d','da8540','a55531','91452a','b86a30','db8636',ouro,'ffd080'];
  const s=[[0,.77,0,cobre],[r*.51,1.07,0,ouro],[r*.77,1.07,0,cobre],
    [r*.91,1,0,cols],[h-r*1.27,1,-.78,noite],[h-r*1.13,1.08,-.84,ouro],
    [h-r*.887,1.08,-.84,luz],[h-r*.878,.82,-.67,sombra],[h-r*1.68,.8,-.64,carvao],[h-r*2.75,.765,0,noite]];
  const aneis=s.map(([y,f,g])=>Array.from({length:n},(_,i)=>{
    const a=(i+.5)*TAU/n;
    return [r*f*sin(a),y+r*g*cos(a),r*f*cos(a)];
  }));
  F.pele(aneis,{cores:(i,j)=>{
    const c=s[i][3];return [Array.isArray(c)?c[j%9]:c,i>6?0:.26];
  }});
  if(perto){
    // Bisel e lingueta de afinação logo abaixo do lábio.
    F.em(0,h-2.88*r,.96*r);
    F.cor(noite).chapa([[-.47*r,0],[.47*r,0],[.47*r,.43*r],[0,.72*r],[-.47*r,.43*r]],.175*r);
    bloco(F,luz,0,.09*r,.058*r,r,.167*r,.097*r,.08,.31);F.sai();
  }
}
function registros(F,d){
  const P=[],Q=[];
  for(let j=0;j<7;j++){
    const a=d*(.248+j*.14),h=8.05+j*1.31,r=.738+j*.017;
    P.push([15.03*sin(a),9.23,15.03*cos(a)]);
    Q.push([14.04*sin(a),9.13,14.04*cos(a)]);
    F.em(0,0,0,0,a).em(0,6.79,14.48);
    tubo(F,r,h,j%2===0);
    F.sai().sai();
  }
  for(const pontos of [P,Q]){
    pontos.unshift([d*1.88,9.1,14.86]);
    pontos.push([d*16.51,9.43,4.56]);
    F.cor(pontos===P?ouro:cobre,.32).curva(pontos,pontos===P?.171:.43,6);
  }
}
function orgaos(F){
  // Oito captadores na disposição escalonada da planta.
  // A caixa de ar abaixo das torres distribui o sopro pelo tambor.
  const torres=[[0,-5,4.45,65.88,true],[-9.48,-1.75,3.26,49.7],[9.74,-2.4,3.34,53.5],
    [-17.76,3.16,2.65,32.7],[17.34,3.66,2.75,37.2],[-5.53,7.44,2.98,39.3],
    [5.62,8.38,2.87,33.5],[0,15.04,2.3,23.6]];
  perfil(F,[[-.27,19.27,ocre],[.47,19.27,areia],[1.27,18.09,cal],[2.27,18.09,azul],
    [2.84,18.28,ouro],[3.1,18.39,cal],[4.32,17.16,areia],[5.73,16.65,azul],
    [6.43,16.67,ouro],[6.67,16.97,cal],[7.34,15.66]],20);
  volta(F,20,i=>{
    if(i===4||i===16)return;
    F.em(0,1.22,17.73);
    lanceta(F,latao,0,0,1.71,4.25,1.86);
    lanceta(F,noite,.09,.891,1.42,3.75,.32);
    for(const x of [-.85,0,.85]){const h=x?2.72:3.54;
      bloco(F,ouro,x,h*.5+.12,1.063,.17,h,.27);}
    F.sai();
  });
  for(const p of torres)minarete(F,...p);
  for(const d of D)registros(F,d);
  // Travessas de afinação entre os fustes. Tecidos de leitura em três alturas.
  for(const [a,b] of [[3,1],[1,0],[0,2],[2,4],[5,7],[7,6]]){
    const [x,z,r,h]=torres[a],[u,v,s,t]=torres[b],l=Math.hypot(x-u,z-v),
      e=Math.atan2(z-v,u-x),A=h*.51,C=t*.51;
    F.em(x,0,z,0,e);
    const y=m=>A+(C-A)*m-3.06*m*(1-m);
    cabo(F,[0,A,0],[l,C,0],.765,.107,carvao);
    for(const m of [.37,.51,.65]){
      const w=l*.043,H=m===.51?3.14:1.96;
      const xx=l*m,yy=y(m),d=(y(m+.043)-y(m-.043))*.5;
      F.em(xx,yy,0,.093).cor(m===.51?rubi:ouro).chapa([[-w,.077-d],[w,.077+d],
        [w,-H*.81+d*.32],[0,-H],[-w,-H*.81-d*.32]],.097);
      diamante(F,giz,0,-H*.58,0,w*.72,.39,.144);F.sai();
    }
    F.sai();
  }
}

// Escala de serviço do Anel Médio. O eixo e o aro são vazados de fato.
function aroVazado(F,r,e,d,c,arestas=12){
  const cont=[[-d,r-e,c],[-d,r,ouro],[d,r,c],[d,r-e,cobre],[-d,r-e]];
  const s=cont.map(([y,x])=>Array.from({length:arestas},(_,j)=>{
    const a=TAU*j/arestas;return [x*sin(a),y,x*cos(a)];
  }));
  F.pele(s,{t0:0,t1:0,cores:i=>[cont[i][2],.26]});
}
function registroManual(F,x,y,z){
  F.em(x,y,z,PI*.5);
  aroVazado(F,.488,.09,.053,latao);
  volta(F,5,i=>{
    F.cor(i===0?turquesa:cobre,.23).curva([[0,0,.06],[0,0,.424]],[.083,.057],5);
    if(!i)F.cor(cal).lofa([[-.052,.067,.067,0,.426],[.116,.055,.055,0,.426]],6);
  });
  perfil(F,[[-.633,.121,carvao],[-.021,.163,latao],[.083,.153,luz],[.128,.093]],8);
  F.sai();
}
function armario(F){
  // Caixa de vento de cedro, rodapé de arenito e grelhas ligadas ao fole.
  F.em(0,.113,-.045).cor(ocre).caixa(10.66,.718,4.984,.137,.954).sai();
  F.em(0,.928,-.012).cor('723727').caixa(10.05,1.14,4.28,.094).sai();
  F.em(0,1.52,-.007).cor(azul).caixa(10.399,.341,4.755,.049).sai();
  F.em(0,1.659,.013).cor(ouro,.14).caixa(10.51,.177,4.794,.047).sai();
  for(const d of D){
    F.em(0,0,0,0,d===1?0:PI);
    F.em(4.996,.887,0,0,PI*.5);
    bloco(F,noite,0,0,0,3.57,.71,.115);
    for(const a of [-1.25,0,1.25])diamante(F,ouro,a,0,.067,.412,.276,.098);
    F.sai();
    for(const x of [-4.72,-2.33,0,2.33,4.72]){
      bloco(F,cobre,x,.92,2.023,.282,1.014,.509,0,.32);
      diamante(F,latao,x,.915,2.239,.251,.303,.139);
      diamante(F,luz,x,.915,2.309,.087,.127,.072);
    }
    for(const x of [-3.51,-1.16,1.16,3.51]){
      bloco(F,carvao,x,.901,2.012,1.907,.811,.327);
      for(let i=-3;i<=3;i++){
        F.em(x+.238*i,.947,2.17,.23).cor(i%2?latao:ouro,.23).caixa(.121,.644,.165,0).sai();
      }
    }
    F.sai();
  }
}
function seda(F,p){
  armario(F);
  // Duas fileiras. Os tubos dianteiros deixam livre o gesto da seda.
  for(const [x,r,h] of [[-4.24,.633,5.22],[-2.57,.793,7.02],[-.64,.897,9.039],[1.46,.775,7.673],
    [3.2,.67,6.03],[4.57,.516,4.711]]){
    F.em(x,1.54,-.856);
    tubo(F,r,h,x<0,true);
    F.em(0,h-3.33*r,0);
    perfil(F,[[-.143,r*.984,cobre],[-.126,r*1.06,azul],[.124,r*1.06,ouro],[.151,r*.977]],12);
    F.sai().sai();
  }
  for(const d of D){
    F.em(d*4.81,0,-.088);
    perfil(F,[[1.36,.25,carvao],[3.12,.21,ouro],[3.23,.255,noite],[4.81,.127,ouro],[5.14,.238,latao],[5.69,.017]],8);
    F.sai();
  }
  for(const y of [3.13,4.86]){
    pau(F,noite,[-4.83,y,-.142],[4.83,y,-.142],.187,8);
    pau(F,latao,[-4.786,y-.124,.019],[4.786,y-.124,.019],.069,5);
  }
  const z=2.50-.758*cos(PI/12);
  for(const [x,d,r,h] of [[-4.153,1.15,.581,3.34],[-2.5,1.445,.693,6.116],[-.725,1.087,.553,3.49],
    [1.2,z,.758,5.493],[3.176,.962,.665,4.14],[4.536,1.172,.467,3.166]]){
    F.em(x,1.56,d);
    tubo(F,r,h,x!==1.2&&x!==-2.5,true);
    perfil(F,[[.637,r*.966,latao],[.679,r*1.058,noite],[.976,r*1.058,ouro],[1.018,r*.976]],12);
    F.sai();
  }
  for(const d of D){
    F.em(3.163*d,0,0);
    F.cor(cobre,.27).curva([[-.625,1.59,1.489],[-.625,2.619,1.489],[-.432,2.809,1.489],
      [.382,2.809,1.489],[.61,2.62,1.489],[.61,1.54,1.489]],.157,8);
    F.sai();
  }
  registroManual(F,3.193,2.827,2.243);
  registroManual(F,-4.144,2.784,2.197);
  // Abraçadeira, pino da adriça e volta dupla. A ponta está a 2 cm
  // do limite do lote. A bandeira e o sininho são peças móveis do cenário.
  F.em(-2.5,5.4,1.445);
  perfil(F,[[-.404,.679,ouro],[-.361,.82,noite],[-.243,.81,azul],
    [.231,.812,noite],[.332,.825,ouro],[.404,.677]],12);
  bloco(F,cobre,0,0,.826,.63,.707,.33,0,.29);
  for(const y of [-.19,.19])pau(F,luz,[-.405,y,.899],[.41,y,.899],.091,7);
  F.em(0,0,.982,PI*.5).cor(luz,.3).lofa([[-.088,.103],[.091,.116],[.146,.061]],8).sai();
  for(const y of [-.098,.097]){
    F.cor('ffdec0').curva([[-.207,y-.147,.743],[-.206,y,.993],[-.023,y+.064,1.035],
      [.167,y+.008,1.008],[.182,y-.143,.753]],.072,7);
  }
  F.sai();
  // A terceira nota bateu aqui. O verniz gasto forma um pequeno oval.
  F.em(1.2,4,2.491,PI*.5).cor('ffe6ab',.13).lofa([[-.04,.188,.258],[.038,.141,.214]],8).sai();
  p.no=[-2.5,5.4,2.56];
  p.batente=[1.2,4,2.56];
}

// Esplanada dos Ventos. O chassi senta em dois patins de sola larga.
// A roda-pá trabalha fora de cada patim, a proa aponta para +X.
const cedro='75351f',mel='c26631',teca='924425',corda='f8d28b';
function patim(F,d){
  F.em(0,0,d*1.387);
  const cortes=[[-5.941,1.114,.246],[-5.42,.438,.397],[-4.41,.114,.51],
    [4.285,.114,.51],[5.167,.322,.473],[5.903,.9,.412],[6.255,1.679,.311],[6.152,2.153,.163]];
  const R=cortes.map(([x,y,w],i)=>{
    const prev=cortes[Math.max(0,i-1)],next=cortes[Math.min(i+1,cortes.length-1)];
    const a=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
    return [[.188,.925],[.063,1],[-.134,1],[-.151,-1],[.063,-1],[.188,-.925]].map(
      ([h,b])=>[x-h*sin(a),y+h*cos(a),w*b]);
  });
  F.pele(R,{cores:(i,j)=>[[ouro,cedro,noite,cedro,ouro,mel][j],.08]});
  F.cor(latao,.18).curva([[5.68,.777,0],[5.77,1.627,0],[6.16,2.152,0]],[.142,.083,.136],6);
  F.em(6.181,2,0,0,0,.25).cor(latao,.28).caixa(.396,.187,.513,.032).sai();
  for(const x of [-3.56,-1.12,1.03,3.46]){
    F.em(x,.813,0,0,0,.18*Math.sign(x)).cor(cedro).caixa(.354,1.38,.394,.051).sai();
    bloco(F,latao,x+.079*Math.sign(x),.302,0,.64,.214,.79,0,.22);
  }
  for(const x of [-2.67,.28]){
    pau(F,carvao,[x,.271,0],[x+1.079,1.525,0],.101,6);
  }
  F.sai();
}
function rodaPa(F,x,d){
  F.em(x,1.106,2.31*d,d*PI*.5);
  aroVazado(F,.989,.23,.274,cedro,12);
  perfil(F,[[-.503,.238,carvao],[-.27,.339,cobre],[.271,.368,ouro],
    [.333,.373,azul],[.409,.246,turquesa],[.469,.162,luz],[.515,.132]],10);
  volta(F,12,i=>{
    F.em(0,0,1.021,0,.124);
    bloco(F,i%2?teca:mel,0,0,0,.398,.745,.185);
    bloco(F,latao,0,.365,0,.345,.091,.222,0,.17);
    F.sai();
    if(i%2===0){
      F.em(0,0,.536,0,-.215);
      bloco(F,ocre,0,0,0,.203,.42,.617);
      F.sai();
      F.cor(luz,.31).lofa([[.215,.076,.076,0,.866],[.328,.063,.063,0,.866]],6);
    }
  });
  F.sai();
}
function chassi(F){
  for(const d of D)patim(F,d);
  for(const x of [-3.53,3.44]){
    pau(F,carvao,[x,1.106,-2.39],[x,1.106,2.39],.208,8);
    for(const d of D)rodaPa(F,x,d);
  }
  const borda=[[-4.831,1.35],[-3.75,1.768],[1.89,1.735],[3.74,1.444],
    [5.05,.641],[5.07,-.641],[3.74,-1.444],[1.89,-1.735],[-3.75,-1.768],[-4.831,-1.35]];
  const sec=[[1.188,.911,cedro],[1.491,.929,mel],[1.662,.986,azul],[1.893,.989,ouro],[2.012,1.024,teca]];
  F.pele(sec.map(([y,k])=>borda.map(([x,z])=>[x*k,y,z*k])),{cores:i=>[sec[i][2]]});
  for(const d of D){
    F.em(0,0,d*1.694);
    for(const [a,b] of [[-2.79,-1.71],[-.55,.553],[1.67,2.71]]){
      pau(F,latao,[a,1.438,0],[b,2.153,0],.088,6);
    }
    F.sai();
  }
  // Ligação frontal dos patins ao timão de rumo.
  for(const d of D){
    F.cor(cedro).curva([[3.28,1.89,d*.977],[4.851,2.091,d*.664],[6.169,1.878,d*1.38]],
      [.181,.164,.124],6);
    pau(F,latao,[5.98,1.438,d*1.387],[4.664,1.79,d*.528],.082,6);
  }
}
function rolos(F){
  // Fardos de pano técnico, às costas do piloto.
  for(const i of [0,1]){
    const x=-3.714+i*1.599,h=i?.781:1.12;
    F.em(x,1.997,0);
    F.em(0,h/2,0).cor(i?areia:teca).caixa(1.475,h,2.371,.115).sai();
    for(const z of [-1.144,1.144]){
      bloco(F,cedro,0,h*.773,z,1.471,.089,.178);
      bloco(F,cobre,0,h*.193,z,1.477,.117,.155);
    }
    for(const k of [-.428,.428]){
      F.cor(corda).curva([[k,-.082,-1.149],[k,h*.87,-1.224],[k,h+.012,-1.077],[k,h+.015,1.081],
        [k,h*.875,1.227],[k,-.113,1.173]],.068,5);
    }
    F.sai();
  }
  for(const z of [-.529,.153,.833]){
    F.em(-2.1,3.124,z,0,0,-PI*.5);
    perfil(F,[[-.774,.212,corda],[-.731,.316,z>0?turquesa:rubi],[.753,.314,areia],[.807,.249,ocre],[.831,.141]],8);
    F.sai();
  }
  for(const x of [-2.447,-1.71]){
    F.cor(corda).curva([[x,2.166,-1.19],[x,3.31,-.842],[x,3.438,-.573],
      [x,3.444,.749],[x,3.366,1.054],[x,2.129,1.226]],.056,6);
  }
}

// Duas faces costuradas no próprio contorno, com barriga de vento.
// Os painéis compartilham os vértices até nas mudanças de tecido.
function pano(F,n,m,ponto,cor){
  const U=(i,j,d)=>{const [x,y,z]=ponto(i/n,j/m);return [x,y,z+d*.018];};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    F.cor(cor(i,j));
    for(const d of D){
      const q=[U(i,j,d),U(i+1,j,d),U(i+1,j+1,d),U(i,j+1,d)];
      F.quad(...(d>0?q:q.reverse()));
    }
    for(const [a,b,c,e,borda] of [[i,j,i+1,j,j===0],[i+1,j,i+1,j+1,i===n-1],
      [i+1,j+1,i,j+1,j===m-1],[i,j+1,i,j,i===0]]){
      if(borda)F.quad(U(a,b,-1),U(c,e,-1),U(c,e,1),U(a,b,1));
    }
  }
}
function velame(F){
  F.em(1.173,0,0);
  perfil(F,[[1.667,.363,cedro],[2.219,.383,latao],[2.413,.386,noite],[2.575,.202,teca],
    [9.748,.119,latao],[9.983,.214,azul],[10.088,.083,cedro],[11.146,.079,ouro],
    [11.264,.16,luz],[11.547,.011]],8);
  F.sai();
  // Escota em torno de um guincho no posto do piloto.
  F.em(-.345,0,.831);
  perfil(F,[[1.892,.312,carvao],[2.16,.356,latao],[2.236,.242,corda],[2.667,.252,cedro],
    [2.733,.337,ouro],[2.78,.171]],9);
  pau(F,cedro,[-.323,2.716,0],[.601,2.716,0],.059,6);
  pau(F,ouro,[.536,2.698,0],[.536,3.02,0],.075,6);
  F.sai();
  F.em(-.311,2.139,-.477).cor(cedro).caixa(1.021,.384,.862,.063).sai();
  F.em(-.739,2.501,-.477,0,0,.2).cor(azul).caixa(.196,.91,.813,.036).sai();
  // Barra de direção ligada à haste sob o estrado.
  F.cor(latao,.23).curva([[.754,1.96,-.483],[.754,2.425,-.483],[.449,2.864,-.483]],.073,6);
  pau(F,cedro,[.439,2.861,-.843],[.439,2.861,-.126],.089,6);
  const adrica=[-5.04,4.367,.17],alto=[-2.73,8.743,.143],pe=[1.17,3.61,.096],topo=[1.17,9.878,.044];
  const ponto=(u,v)=>[-5.04+2.31*v+(6.209-2.31*v)*u-.214*sin(PI*v)*(1-u),
    4.367+4.376*v+u*(-.757+1.892*v),.114+sin(PI*u)*(.113+.938*sin(PI*v))];
  pano(F,14,12,ponto,(i,j)=>{
    if(i===0||i===13||j===0||j===11)return i===13||j===11?ouro:giz;
    if(i===1||j===1)return turquesa;
    if(j===2&&i>2&&i<12)return giz;
    // Insígnia dos três mastros da Capitania em alturas distintas.
    for(const [k,h] of [[4,6],[7,9],[10,7]]){
      if(i===k&&j>2&&j<=h)return ouro;
      if(i===k+1&&(j===h||j===h-1))return cal;
    }
    return i%2?azul:'2c54a9';
  });
  for(const [a,b] of [[adrica,pe],[alto,topo]]){
    F.cor(cedro).curva([a,b],[.079,.107],7);
    for(const u of [.058,.839]){
      const q=v=>a.map((t,k)=>t+v*(b[k]-t));
      pau(F,ouro,q(u),q(u+.04),.128,7);
    }
  }
  F.cor(corda).curva([adrica,[-4.636,2.153,1.422],[-4.468,2.154,1.454],[-1.341,2.291,1.434],[-.43,2.471,1.045]],.051,6);
  for(const x of [-4.479,-1.328])pau(F,noite,[x,1.93,1.436],[x,2.343,1.436],.081,6);
  cabo(F,alto,[-4.599,2.016,-1.142],.272,.051,corda);
  for(const d of D)cabo(F,[1.187,8.48,0],[2.991,1.983,1.414*d],.101,.047,corda);
  // A bujarrona abre à frente da verga e prende no chassi.
  pano(F,8,9,(u,v)=>[1.611+.162*v+(3.91-3.61*v)*u,3.271+5.317*v-.597*u*(1-v),
    .04+sin(PI*u)*(.034+.941*sin(PI*v))*(1-v)],(i,j)=>{
      if(i===7||j===0)return turquesa;
      if(j===2||i===0)return azul;
      return i%3?cal:giz;
    });
  F.cor(corda).curva([[1.165,9.938,.044],[1.78,8.588,.044],[2.085,8.587,.043],
    [5.526,2.66,.047],[4.97,1.988,.04]],.044,5);
  pau(F,cobre,[1.186,3.382,0],[5.636,2.679,.045],.071,6);
  // Autorização da Alfândega de Pano no topo, com duas caudas.
  pano(F,8,5,(u,v)=>[1.172-u*(2.527-.679*(1-Math.abs(2*v-1))),
    10.204+.911*v-.189*u+.097*sin(TAU*u),.158*sin(TAU*u*1.25)],
    (i,j)=>i===1||j===0?ouro:i===3||i===4?giz:rubi);
}
function veleiro(F){
  chassi(F);
  rolos(F);
  velame(F);
}

// Lindwurm do Vento Seco. Planeio, tórax na origem, focinho +Z.
// A membrana ferida perde superfície e a ponta fica abaixo do ventre.
const escama='465163',ardosia='273145',poeira='906046',ventre='e1b176',chifre='efcb87';
function corpo(F){
  // Seções elípticas em Z da cauda à nuca. Ventre, costado e crista
  // preservam o mesmo sentido até a ponta da cauda.
  const s=[[-5.116,.79,.383,.029,.03],[-4.634,1.026,.17,.124,.115],
    [-4.179,.872,-.061,.136,.144],[-3.44,.389,-.163,.226,.191],
    [-2.566,-.043,.014,.303,.313],[-1.89,-.161,.118,.416,.418],
    [-1.23,-.114,.063,.636,.603],[-.51,0,-.024,.802,.727],[.29,0,.009,.84,.827],
    [.787,0,.102,.719,.726],[1.27,0,.318,.476,.493],[1.81,0,.42,.375,.445],
    [2.231,0,.467,.49,.469],[2.661,0,.49,.33,.423]];
  F.pele(s.map(([z,x,y,w,h])=>Array.from({length:10},(_,j)=>{
    const a=TAU*(j+.5)/10;return [x+w*sin(a),y-h*cos(a),z];
  })),{cores:(i,j)=>{
    const k=Math.min(j+1,9-j),v=i%2;
    return [[v?ventre:'f2d095',v?'c08950':ventre,v?poeira:'a27352',escama,ardosia,'1e2231'][k]];
  }});
  // Pentes de placas de xisto, pele gasta junto às articulações.
  for(let i=3;i<12;i++){
    const [z,x,y,w,h]=s[i],r=w*.57+.067;
    F.em(x,y+h*.751,z,0,-PI*.5);
    F.cor(i%3===0?chifre:poeira).chapa([[-r*.69,0],[r*.41,-.21*r],[r*.164,r*.451],
      [-r*.844,1.54*r]],r*.529,.17);
    F.sai();
  }
  for(const d of D){
    for(let j=0;j<4;j++){
      const [z,x,y,w,h]=s[6+j];
      F.cor(j%2?'5a4842':escama).curva([[x+w*.66*d,y+h*.27,z+.168],[x+d*w*.892,y+h*.36,z+.051],
        [x+d*w*1.02,y+h*.249,z-.178],[x+d*w*.882,y+h*.221,z-.472]],
        [.139,.213,.174,.029],5,{ach:.67});
    }
    F.cor(ardosia).curva([[.699,-.078,-3.93],[.863+d*.321,.047,-4.186],
      [.967+d*.473,.143,-4.72],[.959+d*.311,.285,-4.52]],[.096,.127,.033,.014],5,{ach:.45});
  }
}
function cabeca(F){
  // Maxilar, focinho e garganta. Os dois chifres recuam antes de abrir.
  F.em(0,.513,2.826,.061);
  F.em(0,0,0,PI*.5);
  F.cor(escama).lofa([[-.667,.373,.366],[-.383,.596,.547],[.044,.628,.473],
    [.344,.511,.307],[.649,.467,.266],[.929,.352,.236],[.982,.312,.179]],8,{e:3});
  F.cor(ardosia).lofa([[-.33,.45,.107,0,.315],[.266,.523,.077,0,.263],[.886,.371,.075,0,.228]],8);
  F.cor(ventre).lofa([[-.411,.456,.17,0,.396],[.31,.488,.149,0,.369],
    [.848,.361,.097,0,.34],[.933,.29,.089,0,.292]],8,{e:3});
  F.sai();
  for(const d of D){
    F.cor(chifre).curva([[d*.376,.234,-.246],[d*.541,.435,-.524],
      [d*.678,.666,-.995],[d*.927,.727,-1.251],[d*1.049,.958,-1.351]],
      [.211,.226,.146,.087,.008],7,{cores:i=>[[poeira,'bd854a',chifre,'ffe5b6'][i]]});
    F.cor(ardosia).curva([[d*.334,.214,.348],[d*.564,.297,.119],[d*.717,.29,-.19],
      [d*.978,.19,-.777]],[.153,.173,.19,.026],6,{ach:.712});
    F.cor(poeira).curva([[d*.393,-.154,.239],[d*.624,-.074,-.069],[d*.927,-.134,-.612]],
      [.13,.143,.007],5);
    // Íris acesa sob a placa supraorbital.
    F.em(d*.554,.095,.196,0,d*1.053,-d*.266);
    F.cor('1e1521').lofa([[-.143,.161,.056],[0,.244,.106],[.151,.149,.04]],6);
    F.em(0,-.016,.068).cor('ffd270',.02,.84).lofa([[-.086,.073,.051],[0,.136,.099],[.082,.083,.056]],6).sai();
    F.em(0,-.016,.146).cor(ardosia).lofa([[-.072,.016,.014],[0,.034,.027],[.072,.015,.017]],5).sai();
    F.sai();
    F.em(d*.288,.085,.887,.083,d*.665,d*.153);
    F.cor('171825').lofa([[-.073,.064,.041],[0,.071,.082],[.045,.055,.052]],6);
    F.sai();
    F.em(d*.36,-.227,.714);
    F.cor(giz).lofa([[-.159,.007],[-.077,.045],[.078,.059]],5);F.sai();
  }
  F.cor(latao).curva([[0,.314,.324],[0,.462,.017],[0,.525,-.363],[0,.714,-.773]],
    [.073,.121,.181,.021],5);
  F.sai();
}
function garras(F,d){
  F.cor(escama).curva([[.324*d,-.141,-1.125],[.651*d,-.326,-1.074],
    [.881*d,-.631,-.941],[.872*d,-.753,-1.21],[.806*d,-.819,-1.862]],
    [.246,.302,.247,.163,.121],7);
  F.cor(poeira).curva([[.813*d,-.742,-1.693],[.789*d,-.916,-1.988],[.74*d,-.941,-2.072]],
    [.119,.193,.154],6);
  for(const j of [-1,0,1]){
    const x=d*.788+j*.104;
    F.cor(chifre).curva([[x,-.94,-1.979],[x+j*.074,-1.041,-2.225],
      [x+j*.067,-1.148,-2.28],[x+j*.039,-1.191,-2.208]],[.081,.074,.044,.008],5);
  }
}
function asa(F,d){
  const ferida=d<0;
  const ombro=[.413,.291,.531],cotovelo=[1.57,ferida?.33:.885,.146],
    junta=[ferida?2.571:2.982,ferida?.071:1.196,ferida?1.277:1.671];
  const dedos=ferida?[[5.98,-1.287,-.877],[4.906,-1.32,-1.731],
    [3.336,-.627,-1.905],[1.566,-.447,-2.426]]:
    [[5.98,.673,-.683],[5.117,.556,-1.935],[3.561,.191,-2.432],[1.927,.066,-2.744]];
  dedos.push([.26,.083,-1.863],ombro,cotovelo);
  const lado=([x,y,z])=>[x*d,y,z];
  const raio=(i,t)=>{
    const p=dedos[i],a=p.map((v,k)=>v*t+junta[k]*(1-t));
    a[1]+=sin(PI*t)*(ferida?.111:.246);
    return a;
  };
  F.cor(escama).curva([ombro,cotovelo,raio(6,.52),junta].map(lado),[.304,.232,.163,.184],7);
  F.cor(chifre).curva([junta,[junta[0]+.168,junta[1]+.148,junta[2]+.231],
    [junta[0]+.367,junta[1]+.197,junta[2]+.273]].map(lado),[.131,.102,.006],6);
  for(let j=0;j<4;j++){
    const r=j===0?.217:.124;
    F.cor(j===0?escama:poeira).curva([0,.27,.613,.89,1].map(u=>lado(raio(j,u))),
      [r,r*.77,r*.62,r*.433,.017],6);
  }
  // Panos de pele entre os dedos. O recorte no bordo de fuga pertence
  // à geometria das duas faces, legível inclusive contra o céu.
  for(let j=0;j<6;j++){
    const recorte=ferida&&j<3;
    const margem=recorte?[[0,.048,.157,.099,.542,.203,.259,.083,0],
      [0,.278,.131,.258,.193,.627,.214,.057,0],[0,.071,.106,.344,.153,.137,.227,.057,0]][j]:
      [0,.033,.068,.092,.106,.104,.083,.047,0];
    const val=(i,k,l)=>{
      const u=i/8,t=[0,.315,.68,.89,1][k]*(1-margem[i]*(j>=4?0:1));
      const a=raio(j,t),b=raio(j+1,t);
      const q=a.map((v,n)=>v+(b[n]-v)*u);
      q[1]+=sin(PI*u)*sin(PI*t)*.145+l*.033;
      return lado(q);
    };
    for(let i=0;i<8;i++)for(let k=0;k<4;k++){
      for(const l of D){
        const q=[val(i,k,l),val(i,k+1,l),val(i+1,k+1,l),val(i+1,k,l)];
        const pal=l>0?['743d31','b4552c','d58a3f','eeb869']:['9a5232','d77a47','e3a060','f8cf88'];
        const c=j>3?poeira:k===3&&recorte?'6b463a':pal[k];
        F.cor(c).quad(...(d*l>0?q:q.reverse()));
      }
      const fecha=(a,b,c,e)=>{
        const q=[val(a,b,-1),val(c,e,-1),val(c,e,1),val(a,b,1)];
        F.cor(poeira).quad(...(d>0?q:q.reverse()));
      };
      if(k===3)fecha(i,k+1,i+1,k+1);
      if(i===0&&j===0)fecha(i,k,i,k+1);
      if(i===7&&j===5)fecha(i+1,k+1,i+1,k);
    }
  }
}
function lindwurm(F){
  corpo(F);cabeca(F);
  for(const d of D){asa(F,d);garras(F,d);}
}

B.MARCOS.sairajah=B.MARCOS.x12=function(cen,F,p){
  if(p.k==='orgaos')orgaos(F);
  if(p.k==='seda')seda(F,p);
  if(p.k==='veleiro')veleiro(F);
  if(p.k==='lindwurm')lindwurm(F);
};
})(BT);
