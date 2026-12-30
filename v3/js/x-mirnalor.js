// Floresta Eterna • Orla Verde, Sîrhael e Solaelin. Atlas do Bonfire, floresta-eterna.
// PROPOSTA da adaptação de guerra: recortes de Mírnalor, licenças e prensas.
(function (B) {
'use strict';
const {bloco,pau,cabo,aro}=B.KITLOCAL;
const {PI,sin,cos,atan2,hypot,min,max}=Math, volta=PI*2, lados=[-1,1];
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const casca=['493037','66393a','84463b','99573e','ad6d46'];
const raiz=['342c35','4b3037','6a3d37','84513c','ac7548'];
const jade=['174845','1c6960','279477','80c873'];
const cobre=['8d392d','ba502a','de7224','ed9838','ffbe59'];
const mel=['b46533','cd8338','e6a346','ffd476','fff0a4'];

// Lâmina dobrada com nervura em relevo. A base pousa na origem, a ponta cresce em +Y.
function lamina(F,c,h,w,d,i=0){
  const p=[[0,0,0],[w*.18,h*.4,d*.47],[w*.3,h*.76,d*.85],[w*.36,h,d]];
  const inferior=p.map(([x,y,z],j)=>[x,y,z-(j===0||j===3?0:.058*h)]);
  for(const s of lados){
    const v=[p[0],[s*w*.88,h*.27,d*.11],[s*w*.8+w*.26,h*.63,d*.57],p[3]];
    for(let j=0;j<3;j++){
      const q=[p[j],v[j],v[j+1],p[j+1]];
      if(s<0)q.reverse();
      F.cor(c[min(c.length-1,i+j+(s>0?1:0))]).quad(...q);
      const b=[inferior[j],v[j],v[j+1],inferior[j+1]];
      F.cor(c[min(c.length-1,i+j+(s<0?1:0))]).quad(...(s>0?b.reverse():b));
    }
  }
}

function touceira(F,x,y,z,r,a=0,c=jade,n=7){
  F.em(x,y,z,0,a);
  for(let i=0;i<n;i++){
    const l=r*(.78+.2*cos(1.23*i)+.16*(i%2));
    F.em(0,0,0,.26+.34*(i%3),i*2.4,.31*sin(i*3.7));
    lamina(F,c,l,l*.23,l*.3);
    F.sai();
  }
  F.sai();
}

// As estrias seguem o eixo do ramo por toda a curva, inclusive nas bifurcações.
function ramo(F,p,r,c=casca,n=7){
  F.cor(c[2]).curva(p,r,n,{cores:(j,i)=>[c[[3,2,1,2,3,1,2,4,2][i%9]]]});
}

// Um contraforte achatado na base se abre em duas raízes. As pontas entram no solo.
function contraforte(F,a,l,h,w,c){
  F.em(0,0,0,0,a);
  const curva=[
    [0,h,1.28],[c*.24,h*.68,2.43],[c*.63,h*.39,3.31],[c,h*.18,l*.43],
    [c*.58,h*.13,l*.62],[-c*.3,h*.08,l*.73],[-c*.5,.08,l*.88],[-c*.24,-.18,l]
  ];
  const perfil=[[-.93,-1],[-.83,.06],[-.46,.64],[-.21,.78],[.04,1],[.41,.73],[.62,.18],[.9,-1]];
  const R=curva.map(([x,y,z],i)=>{
    const b=[.88,1.04,1.15,1.29,1,.68,.41,.1][i]*w;
    const teto=[.32,.81,1,1.21,.87,.63,.52,.08][i]*w;
    return perfil.map(([u,v])=>[x+b*u,v<0?-.36:y+teto*v,z]);
  });
  F.pele(R.map(v=>v.reverse()),{cores:(j,i)=>[raiz[[1,2,3,4,3,2,1,0][i]]]});
  const [x,y,z]=curva[4];
  ramo(F,[[x,y,z],[x+c*1.38,y*.65,z+.65],[c*2.2,.34,l*.78],[c*2.28,-.21,l*.9]],
      [.53*w,.49*w,.33*w,.09],raiz);
  F.sai();
}

// O raminho termina num leque assimétrico de cobre e folhas douradas.
function broto(F,p,t,e,c,queda){
  F.em(...p,.19,t,queda,e);
  ramo(F,[[-.01,.03,-.51],[0,-.08,.59],[.08,-.61,1.24]],[.095,.063,.021],casca,4);
  for(let i=0;i<6;i++){
    const s=i%2?1:-1,k=i*.18;
    F.em(max(0,k-.47)*.12,k<.47?-.03-.1*k:-.08-.81*(k-.47),.12+k,
        2.31+.23*cos(4*i),s*(1.38-k*.64),.23*sin(i*4));
    lamina(F,c,.81-.27*k,.265-.06*k,.46-.18*k,1);
    F.sai();
  }
  F.sai();
}
function copa(F,p,w,t,i){
  const c=i%3===1?cobre:mel;
  F.em(...p,0,t,0,w);
  // Patamares de folhas irregulares, presos no fim dos galhos.
  for(let j=0;j<4;j++){
    const a=j*2.4,x=.46*sin(a),z=.4*cos(a);
    const r=j===3?.71:.86;
    const anel=(b,h)=>serie(8,k=>{
      const v=k*PI/4+j,d=(1+.26*sin(k*4.36+j*2.7))*b*r;
      return [x+d*sin(v),h+.14*sin(k*3.9+j)*b,z+d*cos(v)*.85];
    });
    const y=.22*j-.07;
    F.pele([anel(.39,y-.33),anel(1,y-.13),anel(.78,y+.07),anel(.28,y+.21)],
        {cores:(k,l)=>[c[min(4,k+((l+j)%3===1?2:1))]]});
  }
  for(let j=0;j<5;j++){
    const u=j*volta/5;
    broto(F,[sin(u)*.44,.079+.13*sin(u*3),cos(u)*.44],u,.79+.15*sin(3*j),c,.43*sin(j*5));
  }
  F.sai();
}

function arvalor(F){
  // Perfil do tronco [cota, raio, desvio lateral, profundidade, torção].
  const tronco=[
    [-.48,4.33,0,0,-.31],[1.26,3.48,.14,.15,-.18],[3.5,2.82,0,.2,-.09],
    [5.9,2.41,-.67,.01,.03],[8.6,2.29,-1.21,-.37,.16],[10.9,2.01,-.92,-.52,.37],
    [13.9,1.81,.62,-.31,.6],[16.35,1.49,1.31,-.2,.77],[18.65,1.22,.79,-.12,.88],
    [20.56,1.06,-.71,-.43,1.09],[22.81,.92,-1.57,-.21,1.28],
    [24.4,.74,-.94,.17,1.44],[26.3,.55,1.28,.73,1.68],
    [27.8,.36,2.47,.54,1.8],[29.31,.19,2.34,.25,1.94],[30.81,.06,3.16,.42,2.1]
  ];
  const n=28,aneis=tronco.map(([y,r,x,z,t],j)=>serie(n,i=>{
    const a=t+i*volta/n,k=r*(1+.066*sin(5*i*volta/n+j*.11)+.044*cos(i*2.98));
    return [x+k*sin(a),y,z+k*cos(a)];
  }));
  F.pele(aneis,{cores:(j,i)=>[casca[[1,2,3,2,1,0,2,2,4,3,2,1,2,3][i%14]]]});
  for(const [a,l,h,w,c] of [[.51,12.9,7.1,1.19,1.61],[1.18,11.73,6.12,1.26,1.16],
      [1.96,12.75,8.17,1.39,.64],[2.84,10.12,6.2,1.41,-1.32],[3.62,12.6,6.92,1.14,-1.11],
      [4.33,11.29,8.52,1.24,-1.27],[4.97,13.34,7.6,1.15,-1.29],[5.76,11.92,6.5,1.24,-1.67]]){
    contraforte(F,a,l,h,w,c);
  }

  // Quatro lascas de seiva escurecida sobre o veio, sem ferir o tronco.
  for(let j=0;j<4;j++){
    const i=j*7, p=aneis[2][i];
    F.em(...p,-.207,j*PI/2-.09,.13);
    F.cor('ad572a').lofa([[-1.6,.04,.23],[-.33,.56,.46],[.38,.43,.51],[1.36,.23,.38],[1.91,.02,.28]],6);
    F.cor('301c27',.28).lofa([[-1.51,.04,.18,0,.23],[-.49,.49,.4,0,.21],
        [.18,.46,.46,0,.26],[1.17,.19,.38,0,.19],[1.82,.021,.19,0,.19]],7);
    F.cor('ffb74d',.1,.37).curva([[-.33,-.47,.49],[-.27,.02,.636],[-.13,.74,.632]],[.024,.067,.012],4);
    F.sai();
  }

  // As três forquilhas principais enquadram o vazio deixado pela queda da copa.
  function galho(p,r){ramo(F,p,r,casca,r[0]>1?11:7)}
  galho([[-.82,8.47,-.38],[-2.61,11.07,-.54],[-5.35,12.67,-.36],[-7.36,14.22,.32],
    [-8.54,16.53,.41],[-8.66,19.31,-.18],[-8.14,21.21,-.74],[-8.75,23.86,-1.23]],
    [1.53,1.36,1.02,.84,.69,.49,.35,.14]);
  galho([[-7.36,14.22,.32],[-9.98,15.37,1.38],[-11.13,16.89,2.47],[-12,18.29,2.87]],
    [.51,.41,.26,.04]);
  galho([[-8.54,16.53,.41],[-8.14,18.28,2.1],[-6.24,20.08,3.23],[-5.74,22.08,3.34]],
    [.48,.4,.22,.05]);
  galho([[-8.66,19.31,-.18],[-9.93,20.47,-.86],[-10.66,22.41,-.93],[-10.62,23.67,-.49]],
    [.37,.25,.13,.055]);
  galho([[.51,12.56,-.18],[2.46,14.56,.38],[5.56,15.47,1.24],[7.71,16.82,1.22],
    [9.85,18.42,.9],[10.41,20.13,.52],[10.32,22.36,-.09]],[1.38,1.07,.85,.65,.46,.29,.073]);
  galho([[5.56,15.47,1.24],[6.95,17.72,.66],[6.79,20.03,-.14],[6.04,21.65,-.64],
    [6.74,23.92,-.97],[8.37,25.54,-1.37]],[.74,.53,.42,.31,.24,.1]);
  galho([[6.04,21.65,-.64],[5.21,23.44,.34],[4.17,24.08,1.45],[3.66,25.21,1.56]],
    [.29,.2,.13,.038]);
  galho([[9.85,18.42,.9],[11.63,19.75,2.07],[12.12,21.27,2.48]],[.23,.14,.03]);
  galho([[-.91,10,-.13],[-2.31,12,-2.16],[-3.78,13.4,-4.93],[-4.4,15.7,-6.4],
    [-4.1,19.4,-6.8],[-4.5,21.3,-7.01]],[1.09,.83,.62,.41,.25,.08]);
  galho([[1.16,15.1,-.23],[2.45,16.36,-2.21],[3.3,18.21,-4.2],[3.62,20.86,-5.45],
    [2.93,22.67,-6.2],[3.87,25.38,-6.7]],[.97,.79,.61,.45,.28,.09]);
  galho([[3.3,18.21,-4.2],[5.62,18.77,-5.12],[7.06,20.65,-5.3],[7.5,22.3,-5.06]],
    [.41,.34,.22,.03]);
  galho([[.84,17.47,-.06],[-.81,18.85,1.69],[-3.35,20.05,2.44],[-4.56,22.42,1.68],
    [-4.82,24.42,1.3],[-5.94,25.9,1.29],[-7.43,26.92,1.73]],[.89,.72,.58,.41,.32,.22,.075]);
  galho([[-4.82,24.42,1.3],[-4.3,26.47,1.9],[-4.39,28.43,2.25]],[.28,.18,.04]);
  galho([[-1.56,22.8,-.21],[-2,25.2,-.29],[-1.81,27.8,-1.22],[-2.51,29.28,-1.6]],
    [.44,.34,.18,.04]);
  galho([[1.28,26.3,.73],[3.8,27.06,1.2],[5.25,28.6,2.46],[5.4,29.86,2.51]],
    [.29,.19,.13,.028]);
  // Ramagens mais próximas e distantes em profundidade.
  galho([[-.23,11.67,0],[.45,12.81,2.82],[2.19,14.16,4.55],[3.51,14.93,6.65],
    [3.92,16.54,7.65],[4.9,17.7,8.21]],[1.02,.8,.58,.38,.25,.07]);
  galho([[2.19,14.16,4.55],[2.85,15.96,5.92],[2.51,17.61,6.14],[2.87,19.09,5.4]],
    [.41,.28,.17,.05]);
  galho([[-3.35,20.05,2.44],[-3.14,21.46,4.84],[-2.14,22.49,6.41],[-1.8,24.05,7.46]],
    [.34,.26,.17,.09]);
  const tufos=[
    [-8.75,23.86,-1.23,1.86],[-10.66,22.41,-.93,1.49],[-11.13,16.89,2.47,1.47],
    [-6.24,20.08,3.23,1.11],[10.32,22.36,-.09,1.88],[8.37,25.54,-1.37,2.1],
    [6.74,23.92,-.97,1.42],[-4.1,19.4,-6.8,1.52],[3.87,25.38,-6.7,1.76],
    [-7.43,26.92,1.73,1.62],[-5.94,25.9,1.29,1.49],[4.9,17.7,8.21,1.42],
    [-2.14,22.49,6.41,1.16],[3.16,30.81,.42,1.11],[-1.81,27.8,-1.22,1.36]
  ];
  tufos.forEach(([x,y,z,w],i)=>copa(F,[x,y,z],w,i*2.4,i));
  // Bifurcações nuas, deliberadamente desiguais.
  for(const [x,y,z,k] of [[-8.14,21.21,-.74,1],[6.79,20.03,-.14,1],[7.71,16.82,1.22,-1],
    [-5.35,12.67,-.36,1],[5.56,15.47,1.24,-1],[-4.56,22.42,1.68,1],[-4.3,26.47,1.9,-1],
    [3.62,20.86,-5.45,-1],[2.47,27.8,.54,-1],[-4.4,15.7,-6.4,-1],[.45,12.81,2.82,-1]]){
    const v=[x+k*1.77,y+2.32,z+.98];
    galho([[x,y,z],[x+k*.7,y+1.48,z+.46],v,[x+k*2.19,y+3.61,z+1.24]],[.22,.17,.105,.015]);
    galho([v,[x+k*2.64,y+2.64,z+.86],[x+k*2.93,y+3.27,z+.62]],[.093,.06,.011]);
  }
  for(let i=0;i<19;i++){
    const t=i*2.4,d=5+6*(.5+.5*sin(i*4.22));
    F.em(d*sin(t),0,d*cos(t),0,t+.6);
    for(let j=0;j<5;j++){
      F.em(.76*sin(4*j),.015+.003*j,.53*cos(3*j),1.5,j*2.4,0);
      lamina(F,j%2?mel:cobre,.37,.104,.035,1);
      F.sai();
    }
    F.sai();
  }
}
// PROPOSTA • o sinal das fadas recorta a folha de verdade, com três aberturas.
// O mesmo molde reaparece na corda de secagem e entre as folhas confiscadas.
const contorno=[[-.08,.04],[0,0],[.08,.04],[.27,.21],[.344,.4],[.29,.63],[.18,.83],
    [0,1.08],[-.18,.83],[-.29,.63],[-.344,.4],[-.27,.21]];
const janelas=[[[0,.505],[-.084,.674],[0,.89],[.084,.674]],
  ...lados.map(s=>[[.07*s,.31],[.12*s,.473],[.254*s,.56],[.218*s,.403]])];
const vetores=v=>v.map(p=>new window.THREE.Vector2(...p));
const cortes=window.THREE.ShapeUtils.triangulateShape(vetores(contorno),janelas.map(vetores));
const molde=[contorno,...janelas].flat();
function licenca(F,original){
  const cores=original?['47b88e','6ed589','a2eb94']:['80a74b','9bbb52','bcd571'];
  for(const [i,j,k] of cortes){
    const pontos=[molde[i],molde[j],molde[k]],y=pontos.reduce((s,p)=>s+p[1],0)/3;
    F.cor(cores[y<.36?0:y<.66?1:2],0,.21).tri(...pontos.map(([x,y])=>[x,y,.009]));
    F.cor('328b67').tri(...pontos.reverse().map(([x,y])=>[x,y,-.009]));
  }
  for(const fila of [contorno,...janelas]){
    let p=fila.at(-1);
    for(const q of fila){
      const l=[[...p,-.009],[...q,-.009],[...q,.009],[...p,.009]];
      if(fila===janelas[1])l.reverse();
      F.cor('eff7b1',0,.2).quad(...l);
      p=q;
    }
  }
  const luz=original?.66:.08;
  F.cor('fff5a8',0,luz).curva([[0,-.13,0],[0,.05,.009],[0,.5,.009]],[.011,.018,.01],5);
  for(const s of lados){
    F.cor('fff5a8',0,luz).curva([[0,.165,.009],[s*.205,.312,.009],[s*.301,.423,.009]],
        [.018,.011,.004],4);
  }
}

function flor(F,x,y,z,w,t,clara=false){
  const c=clara?['78c6dc','a0eedf','d9fbde','f2ffbe']:['a74878','d7608a','fb94a3','ffdfab'];
  F.em(x,y,z,.88,t,0,w);
  for(let i=0;i<6;i++){
    F.em(0,0,0,1.24,i*PI/3);
    lamina(F,c,.82,.32,.17);
    F.sai();
  }
  F.cor('ffe77f',0,1.2).lofa([[-.18,.14],[.1,.27],[.33,.13]],6);
  F.sai();
}

function vela(F,x,y,z,e){
  F.em(x,y,z,0,0,0,e);
  F.cor('614035').lofa([[-.14,.26],[.07,.29],[.18,.18],[.31,.28]],8);
  F.cor('f2bf6a').lofa([[.28,.21],[.71,.22],[.84,.19]],8);
  F.cor('9a5a37').lofa([[.76,.029],[.94,.027]],5);
  F.cor('ffe98a',0,2).lofa([[.87,.025],[.99,.123],[1.17,.089,.09,.02],[1.34,.009,.01,-.035]],7);
  F.sai();
}

// A cuia de Vethariel fica ao alcance da mão. Três pés vivos seguram o fundo.
function cuia(F){
  for(let i=0;i<3;i++){
    F.em(0,0,0,0,i*volta/3);
    ramo(F,[[-.41,-.21,.82],[.05,.23,.5],[.16,.68,.24],[0,.91,.6]],[.26,.27,.21,.105],raiz);
    F.sai();
  }
  F.cor('875238').lofa([[.66,.36],[.81,.65],[1.07,.82],[1.21,.87],[1.21,.77],[.92,.65]],14,{t1:0});
  aro(F,'dfac61',0,1.166,0,.841,.052,14);
  F.cor('79fbe1',.22,.97).lofa([[.96,.71],[1.127,.763]],14);
  aro(F,'e9ffc7',-.14,1.136,.13,.267,.014,12,.53);
  // Duas Aenmir baixas junto à cuia.
  for(const s of lados)vela(F,.97+s*.04,0,.54*s,s===1?.85:1.24);
}

function armas(F){
  // Apoio de ramos nascidos em forquilha. As lâminas ficam nas bainhas.
  for(const s of lados){
    ramo(F,[[s*1.32,-.19,.42],[s*1.04,.29,.21],[s*1.05,1.47,-.14],[s*1.26,1.74,-.12]],
      [.2,.17,.16,.059],raiz);
    ramo(F,[[s*1.04,.29,.21],[s*1.04,.21,-.29],[s*1.21,-.17,-.7]],[.18,.16,.128],raiz);
    aro(F,'dcae59',s*1.047,1.27,-.068,.18,.038,8);
  }
  for(const [y,z] of [[.3,.27],[1.42,-.21]])pau(F,'9a623c',[-1.21,y,z],[1.21,y,z],.115,8);
  for(let j=0;j<3;j++){
    F.em((j-1)*.67,.016,.435,-.276,0,.09*(1-j),[.91,1+.14*cos(3.5*j),1]);
    F.cor(['254452','913b39','2c4a45'][j]).lofa([[-.04,.055,.04],[.32,.138,.083],
        [1.55,.154,.09],[1.73,.176,.093]],7);
    for(const y of [.24,1.54,1.69]){
      F.cor('e9b35a',.31).lofa([[y-.044,.176,.11],[y+.043,.179,.112]],7);
    }
    F.cor('cb8c46',.27).curva([[-.42,1.64,0],[-.28,1.77,0],[0,1.79,0],[.28,1.77,0],[.42,1.64,0]],
      [.044,.071,.097,.071,.044],7);
    F.cor('59302a').lofa([[1.78,.078],[2.24,.071]],8);
    for(let i=0;i<4;i++)aro(F,'ba7840',0,1.88+i*.089,0,.074,.019,7);
    F.cor('f3c26c',.29).lofa([[2.19,.096],[2.32,.119],[2.46,.021]],7);
    F.sai();
  }
}

function pendao(F,p,h,t){
  F.em(...p,0,t);
  const v=serie(7,j=>[.134*sin(j*.79),-h*j/6,.077*cos(j*1.13)]);
  F.cor('728645').curva(v,[.04,.04,.035,.031,.025,.022,.016],4);
  for(let j=1;j<6;j++){
    const s=j%2?1:-1;
    F.em(...v[j],2.8,.12,s*.69,.82+.23*sin(j*5));
    lamina(F,['246762','40ab81','88d99b','d7fbb7'],.38,.124,.172);
    F.sai();
  }
  F.em(...v[6]);
  F.cor('ffde73',0,1.1).lofa([[-.32,.019],[-.14,.094],[.009,.04]],5);
  F.sai().sai();
}

function oratorio(F){
  // Clareira da Orla Verde, sem paredes. Um par de raízes vivas protege o vão central.
  for(const [z,b,h] of [[.64,4.31,5.64],[-2.48,4.02,5.88]]){
    for(const s of lados){
      const a=s*b;
      ramo(F,[[a*1.24,-.095,z+.57],[a,.94,z],[a,2.78,z-.26],[a*.81,4.16,z-.06],
         [a*.51,4.77,z+.04],[a*.21,h-.38,z],[0,h,z],[-s*.92,h+.62,z-.26]],
         [.62,.63,.55,.53,.47,.39,.32,.16],raiz,10);
      ramo(F,[[a,.94,z],[a*1.17,1.6,z-.3],[a*1.18,2.76,z-.3],[a*1.05,3.72,z-.31],
         [a*.53,5.18,z]], [.42,.39,.32,.27,.13]);
      ramo(F,[[a,1.63,z-.14],[a*.93,.56,z+.36],[a*.86,.24,z+1.36],[a*.98,-.24,z+2.15]],
          [.29,.33,.24,.093]);
    }
  }
  // As duas tranças de cada lado continuam no espigão.
  for(const s of lados){
    ramo(F,[[s*4.32,2.16,.41],[s*4.18,2.78,-.98],[s*4.02,1.43,-2.48]],[.26,.31,.25]);
    ramo(F,[[s*3.4,4.23,1.41],[s*3.17,4.54,-.83],[s*3.47,4.09,-3.49]],[.22,.31,.22]);
    ramo(F,[[s*3.58,4.03,.77],[s*2.36,4.58,1.28],[s*1.79,5.74,1.22],[s*1.86,7.31,1.15],
      [s*1.33,8.22,1.09],[s*.46,8.84,1.15],[s*.13,9.52,1.29]],[.38,.31,.29,.23,.2,.13,.028]);
    ramo(F,[[s*1.81,6.19,1.22],[s*2.46,6.91,1.1],[s*3.57,7.13,1.02],[s*4.47,7.95,.92]],
       [.21,.2,.094,.034]);
    ramo(F,[[s*1.33,8.22,1.09],[s*.04,8.38,1.23],[-s*.7,9.12,1.37]], [.13,.105,.027]);
    F.em(s*1.39,8.06,1.06,.13,0,-s*.94);
    lamina(F,jade,1.94,.48,.22);
    F.sai();
    for(let i=0;i<3;i++){
      const x=s*(2.41+.46*i),y=6.89+.14*i;
      F.em(x,y,1.05,.27,.22,-s*(.25+.28*i));
      lamina(F,jade,1.04+.36*cos(i*2),.35,.23);
      F.sai();
    }
    // Retorno lateral de Velorin com nós de memória.
    const a=[s*4.33,2.6,.39],b=[s*4.02,2.58,-2.68];
    cabo(F,a,b,.77,.064,'9bad52');
    for(let j=1;j<6;j++){
      const u=j/6;
      F.em(a[0]*(1-u)+b[0]*u,2.6-.02*u-3.08*u*(1-u),a[2]-3.07*u);
      F.cor('ebae56').lofa([[-.155,.037],[0,.13],[.13,.04]],6);
      F.sai();
    }
  }
  ramo(F,[[0,6.03,-3.52],[0,5.93,-2.4],[0,5.93,-.91],[0,5.64,.64],[0,5.63,1.64]],
    [.18,.26,.33,.29,.16]);
  // Telhado em folhas de duas águas. A ponta de cada nervura curva de volta para a luz.
  for(let j=0;j<6;j++)for(const s of lados){
    const z=-3.44+.86*j;
    const faixas=[[.0,5.94,.23],[1.21,5.84,.72],[2.66,5.35,.79],[4.1,4.68,.7],[5.21,4.32,.53],[6.32,4.61,0]];
    const P=faixas.map(([x,y,d],i)=>{
      const X=s*x*(.94+.037*cos(4.1*j)),Y=y+.11*sin(j*2.14)+.067*i*cos(j),Z=z+.05*i*i*(j-2.3)/4;
      return [[X,Y-.16,Z-d],[X,Y+.09,Z],[X,Y-.21,Z+d]].map(p=>d===0?[X,Y+.09,Z]:p);
    });
    const cor=['245c54','287c64','35a775','74c574','b3d567'];
    for(let i=0;i<P.length-1;i++)for(let k=0;k<2;k++){
      const q=[P[i][k],P[i][k+1],P[i+1][k+1],P[i+1][k]];
      if(s<0)q.reverse();
      F.cor(cor[min(4,max(0,i+k-1))]).quad(...q);
      const baixo=([x,y,z])=>[x,y-(x===0?0:.033),z];
      F.cor(jade[min(3,i)]).quad(...q.reverse().map(baixo));
      const u=P[i][k*2],v=P[i+1][k*2];
      F.quad(...((k===0)===(s===1)?[u,v,baixo(v),baixo(u)]:[v,u,baixo(u),baixo(v)]));
    }
    F.cor('95bb52').curva(P.map(q=>q[1]),[.089,.083,.076,.07,.054,.022],6);
    if(j!==2)pendao(F,P[4][1],1.45+.58*cos(4*j+s),j*.73);
    if(j===5||j===1){
      const [x,y,z]=P[4][1];
      pau(F,'87ad46',[x,y,z],[x,y+.36,z+.08],.087);
      flor(F,x,y+.36,z+.08,.72,.21*s);
    }
  }
  // Laço preso ao alto da forquilha, folha de Mírnalor vazada presa pelo pecíolo.
  pau(F,'d6af64',[0,8.4,1.23],[0,8,1.27],.046);
  F.em(0,7.79,1.27,0,0,PI,1.77);
  licenca(F,true);
  F.sai();
  for(const s of lados){
    for(let j=0;j<3;j++){
      const x=s*(3.08+j*.77),y=4.28-.22*j;
      pendao(F,[x,y+.3,.94-j*.09],.71+.37*j,j*.62);
    }
    flor(F,s*1.83,6.32,1.49,.57,s*.31,true);
    flor(F,s*3.42,4.33,1.64,.72,s*.46);
    touceira(F,s*4.86,-.08,1.55,1.26,s*.9);
    touceira(F,s*4.19,-.05,2.33,.88,-s*1.12);
    touceira(F,s*5.38,-.053,-1.81,1.58,s*.53);
    touceira(F,s*3.89,-.07,-3.13,1.23,s*.23);
    for(let i=0;i<3;i++){
      const b=[s*(4.12+.38*i),.51+.13*i,2.33-.34*i];
      pau(F,'4d9157',[b[0],-.1,b[2]-.16],b,.047);
      flor(F,...b,.37+i*.055,.61*i,true);
    }
    const hera=serie(15,i=>[s*(4.26+.59*cos(i*.57)-.64*max(0,i/14-.57)*3),
        .33+i*.29,.58+.59*sin(i*.57)]);
    F.cor('577b49').curva(hera,.071,5);
    for(let i=1;i<15;i++){
      F.em(...hera[i],1.06,i*2.4,.29*i);
      lamina(F,jade,.65,.205,.14,1);
      F.sai();
    }
    for(let i=0;i<3;i++){
      F.em(s*(4.68+.21*i),-.09,1.85-i*.16,.31*i,0,-s*(.47+.2*i));
      lamina(F,jade,2.24-.19*i,.47,.24,1);
      F.sai();
    }
  }
  F.em(-2.34,0,-.39,0,.31);
  armas(F);
  F.sai();
  F.em(2.1,0,.22,0,-.23);
  cuia(F);
  F.sai();
}
const madeira='9b593a', bordo='6e3a31', entalhe='cf824a', bronze='ce8b37',
    latao='edbb62', ferro='283240', cinza='445162', couro='8a2633';

function peca(F,c,x,y,z,w,h,d,b=.037,m=0){
  F.em(x,y,z).cor(c,m).caixa(w,h,d,min(b,.215*w,.215*d)).sai();
}
function rebite(F,x,y,z,r=.057){
  F.em(x,y,z,PI/2).cor(latao,.39).lofa([[-r*.47,r],[r*.18,r],[r*.71,.78*r]],6).sai();
}
function sinete(F,x,y,z,e){
  F.em(x,y,z,0,0,0,e);
  F.cor('ae2934').lofa([[0,.12],[.074,.146],[.099,.112]],8);
  F.cor('b87743').lofa([[.093,.069],[.25,.05],[.31,.11],[.42,.081]],7);
  F.sai();
}
function papeis(F,x,y,z,t,e){
  F.em(x,y,z,0,t,0,e);
  // Resma com bordas desencontradas, fechada com barbante e lacre.
  for(let i=0;i<6;i++){
    F.em(.022*sin(4*i),.033+i*.064,.03*cos(4*i),0,.06*sin(4*i));
    bloco(F,['d3a46b','ecc68d','f6d9a1'][i%3],0,0,0,1.09,.066,.79);
    F.sai();
  }
  for(const a of [0,PI/2]){
    const l=a?.45:.61;
    F.em(0,0,0,0,a);
    F.cor('975731').curva([[-l,.039,0],[-l,.35,0],[-l+.059,.41,0],[l-.059,.41,0],
      [l,.35,0],[l,.04,0]],[.028,.028,.034,.034,.028,.028],5);
    F.sai();
  }
  F.cor('bc2731').lofa([[.365,.145],[.44,.153],[.47,.128]],9);
  F.cor('ffbc56').lofa([[.458,.075],[.483,.068]],4);
  F.sai();
}

// Cestos de talas de duas cores. O corpo de vime prende as folhas pela base.
function cesto(F,x,z,t,e,cheio=true){
  F.em(x,0,z,0,t,0,e);
  F.cor('80472f').lofa([[-.15,.52],[.091,.58],[.94,.788],[.9,.692],[.29,.57]],14);
  for(let i=0;i<7;i++){
    const y=.102+i*.12,r=.593+i*.029;
    F.cor(i%2?'bc7843':'d3904d').lofa([[y-.06,r-.017],[y+.034,r+.012]],14,{t0:0,t1:0});
  }
  for(let j=0;j<12;j++){
    F.em(0,0,0,0,j*volta/12);
    pau(F,'855139',[0,.054,.58],[0,.94,.782],.04,5);
    F.sai();
  }
  for(const [y,r] of [[.089,.568],[.828,.779],[.948,.81]])aro(F,'e8b969',0,y,0,r,.067,14);
  for(const s of lados){
    F.cor('b87547').curva([[s*.712,.84,-.21],[s*.87,1.1,-.2],[s*.93,1.19,0],
      [s*.87,1.1,.21],[s*.712,.84,.21]],.065,6);
  }
  if(cheio){
    for(let i=0;i<12;i++){
      const t=i*2.4,k=.24*(i%3!==0?1:.29);
      F.em(k*sin(t),.49,k*cos(t),.12+.15*sin(i*2.93)+k,t,.21*sin(i*2.9));
      lamina(F,i%3?jade:['426c50','7ead56','a6bd57','d7d066'],1.36+.42*cos(i*4.12),.32,.25);
      F.sai();
    }
    F.em(-.05,.91,.63,.26,.33,-.11,1.1);
    licenca(F,false);
    F.sai();
  }else{
    for(let i=0;i<5;i++){
      const t=i*2.4;
      F.em(.31*sin(t),.282,.31*cos(t),.24,t,.1*cos(i));
      const h=1.02+i*.11;
      F.cor('f2ca82').lofa([[0,.13],[h,.136],[h,.084],[h-.23,.089]],9);
      aro(F,couro,0,.73,0,.132,.034,9);
      F.sai();
    }
  }
  F.sai();
}

function secagem(F,w,h,n){
  const p=serie(n+2,j=>[-w*.5+w*j/(n+1),h-.33*sin(PI*j/(n+1)),0]);
  F.cor('cd8e53').curva(p,.033,5);
  for(let j=1;j<=n;j++){
    F.em(...p[j],-.09,.24*sin(j*4),PI+.08*cos(j*4));
    bloco(F,'d79b55',0,.028,.041,.091,.18,.071);
    F.em(0,.128,0,0,0,0,.78);
    licenca(F,false);
    F.sai().sai();
  }
}

function oficina(F){
  // Balcão protegido por lona em duas águas com uma ponta mais baixa.
  const w=3.62;
  for(const s of lados){
    const x=s*w/2;
    pau(F,bordo,[x,-.27,-.08],[x,3.634,-.08],.121,8);
    pau(F,bordo,[x,-.27,-2.77],[x,2.716,-2.77],.121,8);
    for(const y of [.18,3.34,3.47,3.59])aro(F,'cd8543',x,y,-.08,.127,.049,9);
    pau(F,bordo,[x,2.01,-.08],[x,4.31,-1.07],.081);
    pau(F,entalhe,[x,2.67,-2.77],[x,4.31,-1.07],.084);
  }
  for(const [y,z] of [[3.624,-.08],[4.291,-1.07],[2.7,-2.77]]){
    pau(F,bordo,[-2.07,y,z],[2.07,y,z],.105,7);
  }
  const u=[[-2.97,2.74],[-1.93,3.54],[-1.07,4.51],[-.48,4.024],[-.08,3.79],[.19,3.73]];
  const tiras=['883142','aa3640','b84042','853042','6e293e','97303c','b84042','aa3640','84303f'];
  const perfis=serie(10,i=>u.map(([z,y],k)=>[(i-4.5)*.474,y-.097*sin(PI*i/9)*sin(k*1.21),z]));
  for(let i=0;i<9;i++){
    const p=perfis[i],q=perfis[i+1];
    for(let j=0;j<p.length-1;j++){
      const r=[p[j],p[j+1],q[j+1],q[j]];
      F.cor(tiras[i]).quad(...r);
      F.cor('562539').quad(...r.reverse().map(([x,y,z])=>[x,y-.026,z]));
    }
    const a=p[5],b=q[5],m=(a[0]+b[0])*.5;
    F.em(m,0,.19-.012*(i%2));
    F.cor(tiras[i]).chapa([[-.236,a[1]],[.236,b[1]],[.23,3.53],[0,i%2?3.29:3.38],[-.23,3.53]],.037);
    F.cor('d99151').curva([[-.23,3.58,.025],[0,i%2?3.353:3.44,.025],[.23,3.58,.025]],.022,4);
    F.sai();
  }
  for(const j of [0,1,8,9])F.cor('d69147').curva(perfis[j],j===1||j===8?.023:.047,5);
  F.em(0,0,-.021);
  secagem(F,w,3.35,5);
  F.sai();
  for(const x of [-1.37,1.39]){
    for(const z of [-1.51,-.53])peca(F,bordo,x,.46,z,.18,1.28,.18);
    peca(F,madeira,x,.32,-1.06,.114,.145,1.33);
  }
  peca(F,bordo,0,.95,-.54,3.24,.22,.17);
  for(let j=0;j<4;j++)peca(F,j%2?madeira:entalhe,0,1.084,-1.61+j*.428,3.49,.22,.417);
  papeis(F,-.78,1.187,-.77,.34,.88);
  papeis(F,.73,1.188,-.93,-.11,.98);
  sinete(F,.14,1.19,-.37,.97);
  cesto(F,.49,-2.27,.24,.63,false);
}

function fuso(F){
  // Dois patins, montantes reforçados, mesa fixa, cabeçote móvel e fuso roscado.
  for(const s of lados){
    const x=s*1.44;
    peca(F,bordo,x,.091,0,.64,.43,2.93,.08);
    peca(F,madeira,x,2.23,0,.52,4.24,.631,.056);
    for(const z of lados){
      pau(F,bordo,[x,.28,z*1.12],[x,1.36,z*.219],.169,6);
      peca(F,ferro,x,.155,z*1.17,.682,.351,.29,.041,.3);
    }
    for(const [y,h] of [[.55,.23],[1.66,.19],[3.26,.17],[4.25,.19]]){
      peca(F,ferro,x,y,0,.59,h,.7,.025,.43);
      rebite(F,x,y,.35,.063);
    }
    peca(F,entalhe,x,4.391,0,.53,.14,.61);
    peca(F,bronze,x,2.47,.319,.128,1.23,.036,.01,.17);
  }
  peca(F,bordo,0,.749,0,3.01,.27,.43);
  peca(F,bordo,0,1.232,0,3.72,.432,1.47,.051);
  peca(F,entalhe,0,1.482,0,2.314,.163,1.534);
  peca(F,cinza,0,1.593,.085,2.026,.121,1.35,.024,.32);
  peca(F,bronze,0,1.665,.113,1.86,.047,1.21,.011,.27);
  F.em(0,1.696,.661,-PI/2,0,0,1.08);
  licenca(F,false);
  F.sai();
  peca(F,bordo,0,2.25,0,2.27,.37,1.39,.06);
  peca(F,cinza,0,2.037,.066,2.069,.136,1.246,.027,.31);
  peca(F,bronze,0,1.939,.073,1.871,.084,1.162,.017,.26);
  for(const s of lados){
    for(const [y,z] of [[1.23,.738],[2.25,.683]]){
      peca(F,ferro,s*.86,y,0,.235,.391,2*z+.046,.027,.32);
      for(const v of lados)rebite(F,s*.86,y+v*.093,z+.018);
    }
    peca(F,ferro,1.41*s,2.26,0,.653,.41,.784,.049,.27);
    rebite(F,1.41*s,2.26,.39,.123);
  }
  peca(F,madeira,0,3.751,0,3.92,.62,.867,.051);
  peca(F,entalhe,0,3.777,.428,3.71,.321,.102);
  for(const s of lados){
    peca(F,ferro,s*1.44,3.757,0,.409,.715,1.03,.03,.37);
    rebite(F,s*1.44,3.75,.523,.126);
    for(const i of [1,2,3])rebite(F,s*(.57+i*.16),3.78,.481);
  }
  peca(F,ferro,0,3.767,0,.96,.861,1.08,.071,.32);
  F.em(0,3.77,.554,0,0,PI/4).cor(bronze,.26).caixa(.527,.527,.084,.018).sai();
  rebite(F,0,3.764,.614,.174);
  F.cor(ferro,.36).lofa([[2.388,.46],[2.59,.458],[2.68,.28],[4.85,.28],[5.09,.33]],12);
  for(const y of [2.47,4.76])aro(F,latao,0,y,0,y<3?.462:.351,.053,12);
  const espira=serie(92,i=>[.287*sin(i*PI/6),2.606+i*.023,.287*cos(i*PI/6)]);
  F.cor('cb8346',.35).curva(espira,.086,5);
  F.cor(madeira).lofa([[4.81,.411],[5.19,.423],[5.36,.309]],10);
  F.em(0,5.012,0,0,-.29,-PI/2);
  F.cor(bordo).lofa([[-2.213,.136],[2.213,.136]],9);
  for(const s of lados){
    F.em(0,s*2.03,0);
    F.cor(ferro,.19).lofa([[-.23,.199],[.23,.199]],9);
    for(const v of lados)aro(F,latao,0,v*.164,0,.201,.037,9);
    F.sai();
  }
  F.sai();
  F.cor(latao,.31).lofa([[5.318,.26],[5.412,.23],[5.529,.069]],8);
}

function prensa(F){
  F.em(-1.42,0,.19,0,.12);
  fuso(F);
  F.sai();
  F.em(3.39,0,.064,0,-.12);
  oficina(F);
  F.sai();
  cesto(F,3.85,1.42,-.6,1.09);
  cesto(F,4.8,2.56,-.85,.79,false);
  cesto(F,-4.64,.24,.42,1.16);
  cesto(F,-4.31,2.11,.13,.71,false);
  touceira(F,4.86,-.061,-2.41,1.37);
  touceira(F,-4.98,-.064,-1.05,1.1);
}

function alavanca(F){
  // Prensa portátil montada num trenó. A barra bascula sobre o eixo à esquerda.
  for(const s of lados){
    peca(F,bordo,s*.816,.115,0,.302,.382,1.84);
    peca(F,madeira,-.804,.751,s*.476,.334,1.191,.169);
    peca(F,cinza,-.804,1.206,s*.476,.36,.172,.198,.025,.36);
    peca(F,ferro,s*.818,.136,.71,.33,.355,.143,.024,.33);
  }
  peca(F,madeira,0,.358,0,2.169,.297,1.417);
  peca(F,bronze,.076,.514,0,1.42,.092,1.112,.014,.3);
  F.em(.073,.568,.471,-PI/2);
  licenca(F,false);
  F.sai();
  // Pivô transversal e base suspensa do carimbo.
  pau(F,ferro,[-.804,1.212,-.635],[-.804,1.212,.643],.093,8);
  rebite(F,-.804,1.212,.657,.135);
  F.em(-.804,1.212,0,0,0,.366);
  peca(F,bordo,.36,0,0,1.08,.328,.578,.042);
  peca(F,entalhe,1.72,0,0,1.984,.242,.244);
  for(const x of [.69,.989,2.08,2.61]){
    const d=x<.9?.377:.289;
    peca(F,ferro,x,0,0,.137,d,d+.03,.019,.27);
    rebite(F,x,0,(d+.03)*.5,.051);
  }
  F.em(2.34,0,0,0,0,-PI/2);
  F.cor(couro).lofa([[-.247,.18],[.24,.18]],9);
  F.sai().sai();
  F.cor(cinza,.25).lofa([[.94,.241],[1.163,.236],[1.284,.147],[1.542,.143]],9);
  peca(F,bordo,.068,.902,0,1.301,.278,1.142);
  peca(F,bronze,.073,.738,0,1.193,.089,1.065,.022,.28);
  for(const s of lados){
    peca(F,ferro,.067+s*.462,.917,0,.147,.291,1.181,.023,.33);
    rebite(F,.067+s*.462,.917,.592,.057);
  }
}
function colheita(F){
  F.em(-.384,0,.377,0,-.15);
  alavanca(F);
  F.sai();
  cesto(F,-2.21,.21,.66,.91);
  cesto(F,-1.68,-1.23,.51,1.14);
  cesto(F,1.29,-1.18,-.27,.89,false);
  cesto(F,2.168,.371,-.94,.98);
  papeis(F,1.38,-.032,1.529,-.24,.978);
  papeis(F,1.37,.349,1.51,-.06,.79);
  touceira(F,-2.19,-.051,-1.76,.692);
}

B.MARCOS.x09=function(cen,F,lote){
  if(lote.k==='arvalor')arvalor(F);
  if(lote.k==='oratorio')oratorio(F);
  if(lote.k==='prensa')prensa(F);
  if(lote.k==='colheita')colheita(F);
};
})(window.BT);
