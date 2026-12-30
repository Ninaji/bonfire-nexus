// Volgranndur • quatro marcos para a campanha. PROPOSTA sobre a planta e a ficha do Bonfire.
// Os eixos locais são +Y para o alto e +Z para a fachada. Unidades em metros.
(function(B){
'use strict';
const {sin,cos,PI,hypot,atan2}=Math, lados=[-1,1], serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const junta='263044',noite='142030',xisto='49566b',azul='66788b',rocha='8292a5',granito='99a8b4',cal='c1cdda',
  ferro='253444',aco='496074',prata='97b7bf',cobre='af5d35',bronze='dc8744',ouro='ffca71',marfim='ffe8a8',
  rubro='9b361e',brasa='ff8237',ambar='ffd27a',cinza='433942',turquesa='66d6de',petroleo='21576a';
const anel=(x,y,r,n=8)=>serie(n,i=>[x+r*cos((2*i+1)*PI/n),y+r*sin((2*i+1)*PI/n)]);
const quadro=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const desloca=(P,x,y,k=1)=>P.map(([u,v])=>[x+u*k,y+v*k]);
function sentido(P){
  let a=0;
  for(let i=0;i<P.length;i++){const [x,y]=P[i],[u,v]=P[(i+1)%P.length];a+=x*v-y*u;}
  return a<0?P.slice().reverse():P;
}
// Perfis em XY. Faces de apoio ausentes nas peças aplicadas, para deixar a junta sem duplicações.
function liga(F,A,C){
  for(let i=0;i<A.length;i++){const j=(i+1)%A.length; F.quad(A[i],A[j],C[j],C[i]);}
}
function tampa(F,P,z,inv=false){
  const q=P.map(([x,y])=>[x,y,z]);
  if(P.length===4){F.quad(...(inv?q.reverse():q));return;}
  const t=window.THREE;
  for(const [a,b,c] of t.ShapeUtils.triangulateShape(P.map(v=>new t.Vector2(...v)),[]))
    F.tri(q[a],q[inv?c:b],q[inv?b:c]);
}
function relevo(F,c,P,z,d,m=0,l=0,fundo=false){
  P=sentido(P);
  F.cor(c,m,l);
  liga(F,P.map(v=>[...v,z]),P.map(v=>[...v,z+d]));
  tampa(F,P,z+d);if(fundo)tampa(F,P,z,true);
}
function faixa(F,c,x,y,w,h,z,d,m=0,l=0){relevo(F,c,quadro(x,y,w,h),z,d,m,l);}
function botao(F,x,y,z,r=.08,d=.046,c=ouro,n=6){relevo(F,c,anel(x,y,r,n),z,d,.3);}
function moldura(F,c,P,z,d,k=.88,m=0,l=0,omitir=[]){
  P=sentido(P);
  const x=P.reduce((s,p)=>s+p[0],0)/P.length,y=P.reduce((s,p)=>s+p[1],0)/P.length;
  const aro=(s,v)=>P.map(([a,b])=>[x+(a-x)*s,y+(b-y)*s,v]);
  F.cor(c,m,l);
  const A=aro(1,z),D=aro(1,z+d);
  for(let i=0;i<A.length;i++)if(!omitir.includes(i)){
    const j=(i+1)%A.length;F.quad(A[i],A[j],D[j],D[i]);
  }
  liga(F,D,aro(k,z+d));liga(F,aro(k,z+d),aro(k,z));
}
// Fiadas de pedra de canto talhado. [cota, largura, fundo, corte, cor da face inferior, x, z].
function talha(F,x,z,R,base=false,topo=true,ombro=false){
  const sec=([y,w,d,b,c,dx=0,dz=0])=>{
    const a=w/2,h=d/2;
    return [[b-a,h],[a-b,h],[a,h-b],[a,b-h],[a-b,-h],[b-a,-h],[-a,b-h],[-a,h-b]]
      .map(([u,v])=>[x+dx+u,y,z+dz+v]);
  };
  let P=sec(R[0]);
  function tampaY(Q){for(let j=1;j<Q.length-1;j++)F.tri(Q[0],Q[j],Q[j+1]);}
  if(base){F.cor(R[1][4]);tampaY(P.slice().reverse());}
  for(let i=1;i<R.length;i++){
    const Q=sec(R[i]),c=R[i][4];if(Array.isArray(c))F.cor(...c);else F.cor(c);
    if(ombro&&i<6){for(let j=0;j<8;j++)if(j!==6)F.quad(P[j],P[(j+1)%8],Q[(j+1)%8],Q[j]);}
    else liga(F,P,Q);
    P=Q;
  }
  if(topo)tampaY(P);
}
function espelho(F,s,f){
  const anterior=F.inv;
  if(s<0)F.inv=!anterior;
  F.em(0,0,0,0,0,0,[s,1,1]);f();F.sai();F.inv=anterior;
}
// As duas matrizes têm rebaixo e borda exterior. Os selos móveis chegam pelo eixo +Z.
function marcaBrasa(F,x,y,z,k){
  const desenha=(c,P,l)=>relevo(F,c,desloca(P,x,y,k),z,.028*k,.13,l);
  desenha(marfim,[[-.376,-.048],[.34,-.048],[.34,-.155],[.192,-.173],[.111,-.222],[.145,-.283],[.206,-.3],[.206,-.353],[-.193,-.353],[-.193,-.304],[-.121,-.27],[-.105,-.196],[-.225,-.161]],.22);
  desenha(brasa,[[-.242,.018],[-.298,.133],[-.246,.292],[-.165,.152],[-.148,.045]],.55);
  desenha(ambar,[[-.11,.094],[-.076,.249],[.042,.409],[.023,.254],[.106,.116],[.05,.014],[-.063,.014]],.42);
  desenha(brasa,[[.138,.036],[.143,.17],[.269,.304],[.249,.199],[.3,.11],[.238,.018]],.55);
}
function marcaRoda(F,x,y,z){
  const P=serie(32,i=>{
    const a=(2*i+1)*PI/32,r=((i+1)%4<2)?.30:.225;
    return [x+cos(a)*r,y+.091+sin(a)*r];
  });
  relevo(F,turquesa,P,z,.026,.17,.4);
  relevo(F,noite,anel(x,y+.091,.111),z+.026,.014);
  relevo(F,marfim,desloca([[-.323,-.165],[-.224,-.165],[-.173,-.252],[.173,-.252],[.224,-.165],[.323,-.165],[.227,-.347],[-.227,-.347]],x,y),z,.027,.16,.32);
}
function cunha(F,P,z,c,borda,livres){
  P=sentido(P);
  const x=P.reduce((a,v)=>a+v[0],0)/P.length,y=P.reduce((a,v)=>a+v[1],0)/P.length;
  const camada=(k,t)=>P.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k,t]);
  const A=camada(1,-z+.106),D=camada(1,z-.106);
  for(const i of livres){const j=(i+1)%P.length; F.cor(borda).quad(A[i],A[j],D[j],D[i]);}
  for(const s of lados){
    const Q=camada(.937,z*s),R=camada(1,s*(z-.106));
    F.cor(c);liga(F,s>0?R:Q,s>0?Q:R);
    tampa(F,Q.map(([x,y])=>[x,y]),s*z,s<0);
  }
}
function fecho(F,p){
  // Cada segmento da abóbada descarrega no vizinho pela aresta radial inteira.
  const E=[[4.72,4.91,6.86,4.91],[4.56,5.91,6.64,6.38],[4.11,6.74,5.98,7.69],
    [3.34,7.37,4.87,8.77],[2.38,7.82,3.51,9.53],[1.25,8.03,1.8,9.96]];
  const centro=[[1.25,8.03],[1.8,9.96],[1.91,10.48],[-1.91,10.48],[-1.8,9.96],[-1.25,8.03],[-1.135,7.64],[1.135,7.64]];
  cunha(F,centro,1.58,'dbcdac','b1a68e',[1,2,3,5,6,7]);
  // O ressalto da chave ultrapassa as aduelas nos dois lados da fachada.
  for(const i of [0,4])for(const s of lados){
    const a=s>0?1.159:-1.474,b=a+.315;
    F.cor('b1a68e').quad([...centro[i],a],[...centro[i+1],a],[...centro[i+1],b],[...centro[i],b]);
  }
  p.pedra=[0,9.06,1.58];p.faixa=8.2;
  p.brasa=[-.664,9.06,1.704];p.roda=[.664,9.06,1.704];
  for(const s of lados)espelho(F,s,()=>{
    talha(F,5.56,0,[[-.19,2.92,3.92,.37],[.31,2.92,3.92,.37,xisto],[.48,2.72,3.61,.32,granito],
      [.65,2.72,3.61,.32,junta],[.73,2.52,3.43,.29,aco],[.85,2.52,3.43,.29,bronze],
      [1.04,2.38,3.2,.25,azul],[1.19,2.17,2.95,.22,rocha],[3.89,2.17,2.95,.22,azul],
      [4.03,2.26,3.08,.22,rocha],[4.13,2.49,3.32,.28,xisto],[4.36,2.49,3.32,.28,junta],
      [4.46,2.49,3.32,.28,bronze],[4.65,2.89,3.71,.33,granito],[4.91,2.89,3.71,.33,rocha]],true);
    // Talão inclinado para conter o empuxo. A cinta leva os olhais de manutenção.
    talha(F,7.9,0,[[-.19,1.62,3.58,.28],[.42,1.62,3.58,.28,xisto],
      [.64,1.53,3.39,.25,rocha,-.045],[.92,1.53,3.39,.25,junta,-.045],[1.02,1.53,3.39,.25,bronze,-.045],
      [3.85,1.13,2.87,.21,azul,-.245],[4.2,1.13,2.87,.21,aco,-.245],
      [4.48,1.13,2.87,.21,granito,-.245],[4.91,.8,2.51,.14,rocha,-.41]],true);
    // A nervura horizontal parte da face externa do pilar e morre no talão.
    F.em(6.645,2.54,0,0,0,-PI/2);
    talha(F,0,0,[[0,2.55,2.38,.19],[.445,2.55,2.38,.19,xisto]],false,false);
    F.sai();
    F.em(7.09,0,0,0,PI/2);
    for(let j=0;j<3;j++){
      const y=1.46+j*.7,w=1.11-.14*j;
      // Três nervuras entalhadas na aresta da escora, perpendiculares ao empuxo.
      const x=1.53-.4*(y-1.02)/2.83;
      F.em(0,y,x,-Math.atan2(.4,2.83));
      faixa(F,aco,0,0,w,.26,0,.056,.24);
      faixa(F,prata,0,.041,w-.14,.086,.056,.042,.19);
      F.sai();
    }
    F.sai();
    for(const d of lados){
      F.em(5.56,0,0,0,d===-1?PI:0);
      const t=[[-.644,1.62],[0,1.30],[.644,1.62],[.644,3.82],[-.644,3.82]];
      relevo(F,junta,t,1.475,.051);
      moldura(F,aco,t,1.526,.067,.868,.33);
      const u=[[-.455,2.34],[0,2.57],[.455,2.34],[.455,3.575],[-.455,3.575]];
      relevo(F,'536e7e',u,1.526,.05);
      relevo(F,bronze,[[0,1.63],[.443,1.895],[.443,2.154],[0,1.935],[-.443,2.154],[-.443,1.895]],1.526,.085,.29);
      const r=[[-.52,3.19],[-.305,3.39],[.305,3.39],[.52,3.19],[.52,2.94],[.305,2.74],[-.305,2.74],[-.52,2.94]];
      relevo(F,ferro,r.map(([a,b])=>[a*.81,b]),1.576,.13,.37);
      botao(F,0,3.065,1.706,.246,.122,bronze);
      botao(F,0,3.065,1.828,.151,.056,prata);
      for(const h of lados)botao(F,h*.92,4.25,1.66,.074,.082,bronze);
      F.sai();
    }
    for(let i=0;i<E.length-1;i++){
      const [a,b,c,d]=E[i],[e,f,g,h]=E[i+1];
      const P=[[a,b],[c,d],[g,h],[e,f]],cor=[rocha,azul,granito,'748592','a4b3bb'][i];
      cunha(F,P,1.265,cor,xisto,[1,3]);
      // Friso de arremate independente em cada aduela, sem transpor as juntas.
      const se=(u,v)=>[(a+(c-a)*v)*(1-u)+(e+(g-e)*v)*u,(b+(d-b)*v)*(1-u)+(f+(h-f)*v)*u];
      for(const face of lados){
        F.em(0,0,0,face===-1?PI:0);
        const q=(u,v)=>{const [x,y]=se(u,v);return [x,face*y];};
        const linha=(c,l,r,z,d)=>relevo(F,c,[q(.065,l),q(.065,r),q(.935,r),q(.935,l)],z,d,.25);
        linha(junta,.064,.19,1.265,.059);
        linha(ouro,.1,.152,1.324,.036);
        linha(xisto,.826,.928,1.265,.081);
        if(i!==0){
          const giro=atan2(d-b,c-a)-PI/2;
          F.em((a+c)/2,face*(b+d)/2,1.265,0,0,giro*face);
          const grampo=[[-.463,-.222],[-.256,-.222],[-.161,-.121],[.161,-.121],[.256,-.222],[.463,-.222],[.463,.222],[.256,.222],[.161,.121],[-.161,.121],[-.256,.222],[-.463,.222]];
          relevo(F,ferro,grampo,0,.116,.43);
          for(const k of lados)botao(F,k*.326,0,.116,.109,.071,bronze,6);
          F.sai();
        }
        F.sai();
      }
    }
  });
  // O tardoz conserva a chaveta em rabo de andorinha. Na frente as matrizes estão livres.
  for(const d of lados){
    F.em(0,0,0,0,d<0?PI:0);
    const q=[[-1.37,9.89],[-1.44,10.21],[1.44,10.21],[1.37,9.89]];
    relevo(F,cobre,q,1.58,.095,.26);
    faixa(F,ouro,0,10.07,2.55,.107,1.675,.061,.35);
    relevo(F,aco,[[-.918,8.165],[0,7.812],[.918,8.165],[.918,8.28],[-.918,8.28]],1.58,.079,.32);
    for(const s of lados)botao(F,s*.659,8.16,1.659,.062,.059,ouro);
    if(d<0){
      relevo(F,junta,[[-1.15,8.615],[-1.15,9.674],[-.76,9.674],[-.46,9.42],[.46,9.42],[.76,9.674],[1.15,9.674],[1.15,8.615],[.68,8.615],[.45,8.862],[-.45,8.862],[-.68,8.615]],1.58,.132,.28);
      for(const s of lados)botao(F,s*.887,9.16,1.712,.18,.076,bronze);
    }else for(const s of lados){
      const [x,y]=s<0?p.brasa:p.roda;
      relevo(F,noite,anel(x,y,.654),1.58,.078,.2);
      moldura(F,s<0?bronze:prata,anel(x,y,.628),1.658,.211,.819,.35);
      if(s<0)marcaBrasa(F,x,y,1.658,1);else marcaRoda(F,x,y,1.658);
    }
    F.sai();
  }
}
// O estandarte dos Guardiões traz os dois punhos cruzados sobre uma laje.
function punhos(F,x,y,z,k){
  F.em(x,y,z,0,0,0,k);
  relevo(F,prata,[[-.86,-.74],[.86,-.74],[.72,-.57],[-.72,-.57]],0,.055,.21);
  for(const s of lados)espelho(F,s,()=>{
    const q=[[-.454,-.545],[-.16,-.272],[-.373,-.088],[-.642,-.376]];
    if(s<0)relevo(F,bronze,q,0,.085,.25);
    else relevo(F,marfim,[[-.454,-.545],[.437,.284],[.227,.46],[-.642,-.376]],0,.085,.25);
    if(s<0)relevo(F,bronze,[[.229,.123],[.437,.284],[.227,.46],[.103,.267]],0,.085,.25);
    relevo(F,s<0?bronze:marfim,[[.213,.527],[.295,.74],[.423,.696],[.535,.781],[.958,.425],[.81,.203],[.52,.263]],0,.108,.24);
    for(let i=0;i<3;i++){
      const u=.55+i*.116,v=.661-i*.098;
      relevo(F,aco,[[u,v],[u+.026,v-.023],[u-.055,v-.117],[u-.083,v-.095]],.108,.019);
    }
  });
  F.sai();
}
function sentinela(F,s){
  // A escultura mede vinte metros sem o plinto. Cada greva nasce de uma bota.
  for(const d of lados){
    const x=d*1.264;
    talha(F,x,2.52,[[4.21,2.17,3.83,.445],[4.63,2.17,3.83,.445,xisto],[5.16,2.12,3.43,.4,granito,0,-.15],
      [5.78,1.74,2.23,.33,azul,0,-.48],[6.16,1.74,2.23,.33,junta,0,-.48],[6.33,1.88,2.37,.35,prata,0,-.48],
      [8.73,2.04,2.48,.4,rocha,0,-.48],[9,2.16,2.62,.42,azul,0,-.48],[9.24,2.16,2.62,.42,junta,0,-.48],
      [9.48,2.21,2.67,.45,granito,0,-.48],[10.66,2.05,2.32,.39,xisto,0,-.48]],false,false);
    F.em(x,0,2.04+1.185-(6.33*.055/2.4),Math.atan(.055/2.4));
    relevo(F,xisto,[[0,6.56],[.554,7.01],[.554,8.48],[0,8.63],[-.554,8.48],[-.554,7.01]],0,.148);
    relevo(F,granito,[[0,6.85],[.11,8.01],[0,8.5],[-.11,8.01]],.148,.079);
    F.sai();
  }
  // Saia de lâminas e peitoral. O fuste no centro leva o cinto e o fecho.
  talha(F,0,2.057,[[10.66,5.28,3.43,.59],[10.99,5.28,3.43,.59,junta],
    [12.93,4.36,3.43,.5,azul],[13.16,4.4,3.56,.53,prata],[13.92,4.4,3.56,.53,xisto],
    [14.16,4.42,3.61,.53,granito],[15.51,5.3,3.84,.59,rocha],[18.11,5.3,3.84,.59,rocha],
    [18.57,4.83,3.49,.57,granito],[18.91,3.87,3,.49,xisto],[19.12,3.47,2.86,.47,azul]],true);
  for(const d of lados)espelho(F,d,()=>{
    relevo(F,granito,[[.64,11.23],[1.72,11.23],[1.47,12.84],[.64,12.84]],3.772,.108);
    relevo(F,aco,[[.80,11.58],[1.40,11.58],[1.29,12.65],[.80,12.65]],3.88,.046);
    const placa=[[.12,15.61],[1.96,16.55],[1.96,17.98],[.12,17.33]];
    relevo(F,xisto,placa,3.977,.162);
    relevo(F,granito,[[.23,15.86],[1.83,16.67],[1.83,17.19],[.23,16.55]],4.139,.102);
    // Ombreira em degraus encosta na face plana do peito.
    talha(F,3.56,2.03,[[15.55,1.82,2.59,.36],[16.26,1.82,2.59,.36,aco],[16.5,1.82,3.06,.42,prata],
      [16.78,1.82,3.06,.42,junta],[17.09,2.29,3.49,.44,granito,.235],[18.1,2.29,3.49,.44,azul,.235],
      [18.71,1.85,2.88,.41,granito,.12],[18.92,1.16,2.55,.32,rocha,.09]],true,true,true);
    botao(F,3.725,17.65,3.775,.269,.117,prata);
  });
  relevo(F,aco,[[-.47,11.25],[0,10.95],[.47,11.25],[.47,12.85],[-.47,12.85]],3.772,.166);
  botao(F,0,13.54,3.837,.388,.23,bronze,8);
  botao(F,0,13.52,4.067,.282,.135,xisto,8);
  // Elmo de nervura central. Sobrancelhas cerradas e focinho do nasal até o bigode.
  talha(F,0,2.21,[[19.12,2.33,2.56,.4],[19.59,3.36,3.22,.45,azul],[21.97,3.36,3.22,.45,granito],
    [22.09,3.73,3.79,.58,aco],[22.41,3.73,3.79,.58,prata],[22.64,3.73,3.79,.58,junta],
    [23.62,3.06,3.3,.53,azul],[24.17,1.86,2.42,.39,rocha],[24.42,.63,1.53,.26,granito]]);
  for(const d of lados)espelho(F,d,()=>{
    relevo(F,xisto,[[.242,20.72],[1.11,20.93],[1.146,21.71],[.235,21.451]],3.82,.089);
    relevo(F,noite,[[.315,21.08],[.887,21.17],[.944,21.36],[.354,21.26]],3.909,.087);
    relevo(F,marfim,[[.384,21.117],[.812,21.211],[.834,21.295],[.376,21.197]],3.996,.046,0,.15);
    relevo(F,rocha,[[.319,21.32],[1.048,21.483],[1.048,21.645],[.319,21.445]],3.909,.286);
    relevo(F,aco,[[1.188,20.71],[1.48,20.21],[1.64,21.916],[1.188,21.916]],3.82,.31);
  });
  relevo(F,azul,[[-.191,20.72],[0,20.56],[.191,20.72],[.182,21.934],[-.182,21.934]],3.82,.527);
  const barba=s<0?[[-1.16,20.5],[-.88,18.74],[0,17.45],[.88,18.74],[1.16,20.5]]:
    [[-1.16,20.5],[-1.03,18.84],[-.53,17.85],[0,18.22],[.53,17.85],[1.03,18.84],[1.16,20.5]];
  // Parte superior da barba fixada ao queixo, ponta em balanço sobre a couraça.
  F.cor(aco);liga(F,quadro(0,20.089,2.13,.793).map(v=>[...v,3.82]),quadro(0,20.089,2.13,.793).map(v=>[...v,4.359]));
  relevo(F,xisto,barba,4.359,.454,0,0,true);
  for(const d of lados)espelho(F,d,()=>{
    relevo(F,granito,[[.034,20.219],[.032,20.415],[.748,20.415],[1.028,19.739],[.489,19.952]],4.813,.227);
    relevo(F,rocha,[[.145,19.708],[.438,19.813],[.492,18.684],[.311,18.371]],4.813,.129);
    relevo(F,rocha,[[.596,19.68],[.889,19.579],[.76,18.904],[.616,18.691]],4.813,.082);
  });
  // Braço de fora erguido. O cabo cessa na luva e recomeça acima dela.
  talha(F,3.56,2.05,[[13.66,1.65,2.5,.35],[14.34,1.71,2.5,.32,granito],[15.55,1.634,2.5,.36,azul]],true,false);
  F.em(3.56,14.34,3.30,PI/2);
  talha(F,0,0,[[0,.943,.861,.18],[.412,1.45,.83,.214,xisto,0,-.356],[.718,1.09,.58,.124,granito,0,-.506]],false,false);
  F.sai();
  talha(F,3.56,4.763,[[14.337,1.56,1.49,.19],[15.24,1.56,1.49,.19,rocha],
    [15.49,1.712,1.685,.34,aco],[15.77,1.712,1.685,.34,prata],[15.94,1.53,1.53,.23,xisto],
    [17.98,1.53,1.53,.23,granito]],true);
  for(let j=0;j<4;j++)faixa(F,rocha,3.56,16.19+j*.496,.978,.37,5.528,.165);
  talha(F,3.56,4.763,[[17.98,.84,.84,.219],[18.25,.84,.84,.219,aco],[18.37,.68,.68,.177,prata],
    [24.29,.68,.68,.177,xisto],[24.53,.866,.866,.2,bronze],[24.86,.866,.866,.2,granito]],false,false);
  const g=s<0?[[-1.853,1.56],[-1.393,.17],[-.433,0],[.433,0],[1.63,.21],[1.975,1.56],[1.93,2.49],[.78,1.78],[-.78,1.78],[-1.93,2.49]]:
    [[-1.77,.18],[-.433,0],[.433,0],[1.75,.18],[1.91,1.93],[1.65,2.27],[-1.65,2.27],[-1.91,1.93]];
  F.em(3.56,24.86,4.763);
  relevo(F,azul,g,-.782,1.564,0,0,true);
  for(const d of lados)espelho(F,d,()=>{
    relevo(F,cal,s<0?[[1.13,1.787],[1.92,2.352],[1.774,1.301],[1.552,.61]]:
      [[1.423,.337],[1.683,.337],[1.789,1.918],[1.583,2.112],[1.423,1.991]],.782,.081);
  });
  botao(F,0,.989,.782,.614,.123,xisto,8);botao(F,0,.989,.905,.351,.081,bronze,8);
  F.sai();
  // Escudo da mão que protege o vão.
  talha(F,-3.56,2.03,[[12.73,1.4,2.036,.31],[13.26,1.75,2.592,.39,rocha],[13.53,1.75,2.592,.39,prata],
    [15.55,1.59,2.45,.33,azul]],true,false);
  F.cor(granito);liga(F,quadro(-3.56,13.39,.8,.21).map(v=>[...v,3.326]),quadro(-3.56,13.39,.8,.21).map(v=>[...v,4.308]));
  const esc=[[-1.82,2.59],[0,3.03],[1.82,2.59],[1.61,-1.59],[0,-3.16],[-1.61,-1.59]];
  F.em(-3.56,12.73,4.308);
  relevo(F,aco,esc,0,.494,0,0,true);moldura(F,granito,esc,.494,.248,.862);
  botao(F,0,.54,.494,1.14,.157,xisto,8);punhos(F,0,.54,.651,.977);
  relevo(F,prata,[[-1.12,-.618],[0,-1.42],[1.12,-.618],[1.12,-1.01],[0,-1.972],[-1.12,-1.01]],.494,.107);
  F.sai();
}
function protocolo(F,s){
  // Guichê recuado entre os pés da estátua. Da rua, vê-se o tampo e o livro.
  relevo(F,junta,quadro(0,1.83,4.87,2.74),5.03,.09);
  relevo(F,noite,quadro(0,1.99,4.41,2.08),5.12,.088);
  for(let j=-3;j<=3;j++){
    faixa(F,j%2?'a8461c':'d26525',j*.594,2.503,.492,.805,5.208,.049,0,.47);
    faixa(F,ambar,j*.594,2.43,.249,.441,5.257,.051,0,.74);
  }
  for(const d of lados){
    faixa(F,aco,d*2.32,1.922,.199,2.49,5.12,.334,.25);
    for(const y of [.87,2.91])botao(F,d*2.305,y,5.454,.069,.08,bronze);
    faixa(F,cobre,d*1.93,.793,.179,.26,5.12,.486);
  }
  faixa(F,bronze,0,3.394,5.18,.137,5.03,.673,.16);
  faixa(F,aco,0,3.571,5.42,.163,5.03,.746,.29);
  faixa(F,'814029',0,1.018,4.31,.16,5.208,.659);
  F.em(0,1.098,5.537,-PI/2);
  faixa(F,cinza,0,0,1.192,.474,0,.067);
  for(const d of lados){
    faixa(F,marfim,d*.276,0,.534,.422,.067,.056);
    for(let j=0;j<3;j++)faixa(F,cobre,d*.276,j*.095-.108,.313+j*.037,.037,.123,.014);
  }
  if(s<0)botao(F,1.21,0,0,.132,.19,aco);
  else for(let j=0;j<3;j++)botao(F,1.08+.208*j,0,0,.091,.037*(j+1),bronze);
  F.sai();
}
function garganta(F,p){
  p.vigias=[]; p.altura=13.4;
  // Corredor de pedra, dois arcos de segurança e a guia embutida da grade.
  for(const s of lados)espelho(F,s,()=>{
    F.em(12.65,0,0);
    talha(F,0,2.403,[[-.177,9.21,5.54,.69],[.323,9.21,5.54,.69,xisto],[.46,9,5.254,.58,rocha],
      [3.68,9,5.254,.58,azul],[3.795,9.24,5.59,.59,aco],[4.024,9.24,5.59,.59,junta],[4.21,8.974,5.351,.52,granito]],true);
    protocolo(F,s);sentinela(F,s);F.sai();
    talha(F,12.48,-3.088,[[-.178,12.56,4.948,.3],[.34,12.56,4.948,.3,xisto],[.69,12.14,4.436,.29,azul],
      [10.74,12.14,4.436,.29,xisto],[10.98,12.29,4.63,.28,rocha],[11.34,12.29,4.63,.28,junta],
      [11.49,12.29,4.63,.28,bronze],[11.82,12.86,4.97,.32,granito],[12,12.86,4.97,.32,azul]],true);
    talha(F,12.48,-3.088,[[12,12.56,4.782,.3],[18.45,12.56,4.782,.3,xisto],[18.74,12.63,4.88,.32,azul,.035],
      [19.29,12.63,4.88,.32,aco,.035],[19.43,12.63,4.88,.32,bronze,.035],[19.81,12.74,5.29,.39,rocha,.09],
      [20.13,12.74,5.29,.39,granito,.09]]);
    // Do lado da estrada, duas ombreiras deixam um canal longitudinal entre elas.
    F.em(6.41,0,-3.088,0,-PI/2);
    for(const d of lados){
      faixa(F,aco,d*.717,5.755,.541,9.934,0,.421,.35);
      faixa(F,cobre,d*.717,5.755,.193,9.723,.421,.081,.35);
      for(let j=0;j<6;j++)botao(F,d*.717,1.17+j*1.79,.502,.067,.079,ouro);
    }
    F.sai();
    // Lanternas de inspeção junto à garganta.
    F.em(7.114,0,-.87);
    const boca=[[-.407,4.348],[.407,4.348],[.407,6.14],[0,6.484],[-.407,6.14]];
    relevo(F,junta,boca,0,.382);
    moldura(F,bronze,boca,.382,.231,.781,.21);
    faixa(F,brasa,0,5.294,.524,1.304,.382,.388,.12,.971);
    faixa(F,ambar,0,5.294,.339,1.2,.77,.189,.15,1.55);
    faixa(F,marfim,0,5.294,.146,1.07,.959,.121,.1,1.788);
    F.sai();
    p.vigias.push([s*7.114,5.294,.21]);
    // Janelas das guarnições de retaguarda.
    F.em(0,0,-5.306,0,PI);
    for(let j=0;j<3;j++){
      const x=-9.49-3.06*j;
      faixa(F,junta,x,6.482,1.71,4.819,0,.111);
      faixa(F,'d6672b',x,6.463,.553,3.837,.111,.175,0,.47);
      faixa(F,ambar,x,6.53,.209,3.32,.286,.07,0,.66);
      faixa(F,azul,x,3.83,2.1,.409,0,.352);
    }
    F.sai();
    F.em(0,0,-5.479,0,PI);
    for(let j=0;j<4;j++){
      const x=-8.35-2.57*j;
      faixa(F,noite,x,15.88,1.47,2.491,0,.168);
      for(const d of lados)faixa(F,ambar,x+.273*d,15.88,.334,1.848,.168,.086,0,.412);
    }
    F.sai();
  });
  // Travessa superior e os dentes da grade recolhida, acima da altura de câmera.
  const T=[[-6.2,12],[-3.48,15.37],[3.48,15.37],[6.2,12],[6.2,20.13],[-6.2,20.13]];
  F.cor(azul);tampa(F,T,-5.147,true);tampa(F,T,-.496);
  for(const i of [0,1,2,4])F.quad([...T[i],-5.147],[...T[i+1],-5.147],[...T[i+1],-.496],[...T[i],-.496]);
  for(let j=-3;j<=3;j++){
    const x=j*1.024,y=13.4+.411*Math.abs(j);
    const r=[[x-.178,15.37],[x-.178,y+.536],[x,y],[x+.178,y+.536],[x+.178,15.37]];
    const P=sentido(r);
    F.cor(ferro,.22);tampa(F,P,-2.901);tampa(F,P,-3.271,true);
    for(let i=0;i<4;i++){const a=P[i],b=P[i+1];F.quad([...a,-3.271],[...b,-3.271],[...b,-2.901],[...a,-2.901]);}
  }
  for(const d of lados){
    F.em(0,0,d<0?-5.147:-.496,0,d<0?PI:0,0,[1,1,d<0?.86:1]);
    faixa(F,aco,0,17.705,11.766,3.487,0,.231);
    for(const s of lados)espelho(F,s,()=>{
      relevo(F,granito,[[2.07,16.43],[5.7,17.41],[5.7,18.089],[2.07,17.301]],.231,.202);
      relevo(F,bronze,[[2.07,17.583],[5.7,18.369],[5.7,18.71],[2.07,18.16]],.231,.228,.28);
    });
    botao(F,0,17.695,.231,1.862,.253,bronze,8);
    botao(F,0,17.695,.484,1.61,.101,noite,8);
    punhos(F,0,17.695,.585,1.396);
    F.sai();
  }
}
// Equipamento da Forja. O perfil assimétrico deixa o chifre à esquerda e a mesa reta à direita.
function bigorna(F,real){
  const corpo=real?aco:'493837',face=real?prata:'95877a';
  talha(F,0,0,[[0,3.74,1.76,.245],[.233,3.74,1.76,.245,ferro],[.41,3.433,1.55,.21,corpo],
    [.554,3.25,1.49,.251,real?bronze:cobre],[.927,1.97,1.32,.168,corpo],
    [1.231,1.936,1.32,.168,corpo],[1.556,2.603,1.32,.225,corpo],
    [1.767,2.913,1.127,.179,corpo,.077]],false,false);
  // Seções perpendiculares ao chifre. Os cortes arredondam até o bico.
  const cortes=[[-3.707,2.286,2.356,.036,.021],[-3.628,2.227,2.395,.119,.056],
    [-3.31,2.157,2.394,.208,.088],[-2.524,1.997,2.385,.387,.166],
    [-1.767,1.856,2.368,.527,.184],[-1.51,1.767,2.372,.594,.137],
    [-1.388,1.767,2.43,.66,.061],[1.625,1.767,2.43,.66,.061],
    [1.738,1.806,2.43,.66,.061],[2.114,1.913,2.43,.66,.061],[2.42,1.981,2.43,.66,.061]];
  const sec=cortes.map(([x,a,b,r,t])=>[[a,t-r],[a+t,-r],[b-t,-r],[b,t-r],
    [b,r-t],[b-t,r],[a+t,r],[a,r-t]].map(([y,z])=>[x,y,z]));
  for(let j=1;j<sec.length;j++)for(let i=0;i<8;i++){
    if(j===9&&i===3)continue;
    F.cor(i===3?face:i===5||i===1?corpo:real?'728ea3':'7d6a5f',.31);
    const q=(i+1)%8;
    F.quad(sec[j-1][i],sec[j-1][q],sec[j][q],sec[j][i]);
  }
  for(const a of [sec[0].slice().reverse(),sec.at(-1)]){
    F.cor(real?azul:cinza,.35);
    for(let i=1;i<a.length-1;i++)F.tri(a[0],a[i],a[i+1]);
  }
  // O furo quadrado recebe o pé da ferramenta. Quatro paredes descem até o fundo.
  for(const d of lados){
    const [A,C]=d>0?[1.738,2.114]:[2.114,1.738];
    F.cor(face,.31).quad([A,2.43,d*.599],[C,2.43,d*.599],[C,2.43,d*.188],[A,2.43,d*.188]);
  }
  const cav=y=>[[1.738,y,.188],[2.114,y,.188],[2.114,y,-.188],[1.738,y,-.188]];
  F.cor(ferro,.22);liga(F,cav(2.43),cav(2.121));F.cor(noite).quad(...cav(2.121));
  if(real){
    // Medalhão intacto, sem objeto pousado sobre a mesa.
    botao(F,0,1.344,.66,.432,.127,bronze,8);
    botao(F,0,1.344,.787,.36,.089,junta,8);
    relevo(F,ouro,[[-.259,1.487],[-.089,1.375],[0,1.563],[.089,1.375],[.259,1.487],[.147,1.192],[-.147,1.192]],.876,.064,.27);
    for(const s of lados){
      for(let j=0;j<3;j++)faixa(F,prata,s*(.117*j+.613),1.516,.057,.065+j*.059,.66,.051);
    }
    faixa(F,ouro,.512,2.271,3.565,.086,.66,.091,.32);
  }else{
    // Marcas de pancadas, cabeça do martelo e barra em trabalho sobre a bigorna pequena.
    F.em(0,2.43,0,-PI/2);
    for(let j=0;j<6;j++)faixa(F,cinza,-1.082+.374*j,.25+.069*(j%2),.19,.045,0,.026);
    faixa(F,brasa,.213,-.199,2.96,.327,0,.207,.14,.39);
    faixa(F,ambar,.736,-.199,1.886,.265,.207,.054,.1,.56);
    F.sai();
  }
}
function bigornaReal(F){
  // Três fiadas no plinto e o lacre da guarda, diante do assento reservado.
  talha(F,0,0,[[-.184,7.133,5.45,.637],[.189,7.133,5.45,.637,xisto],[.31,6.991,5.308,.617,rocha],
    [.533,6.99,5.308,.617,azul],[.648,6.673,5.041,.618,granito]],true);
  talha(F,0,-.23,[[.648,5.207,3.108,.365],[.901,5.207,3.108,.365,aco],[1.023,5.207,3.108,.365,bronze],
    [1.344,4.49,2.987,.358,junta],[1.524,4.87,3.136,.294,xisto],[1.733,4.87,3.136,.294,prata],
    [1.87,4.547,2.987,.234,ferro]]);
  F.em(0,1.87,-.23);bigorna(F,true);F.sai();
  for(const s of lados){
    const x=2.696*s;
    talha(F,x,1.863,[[.648,.489,.489,.091],[.84,.489,.489,.091,aco],[1.047,.284,.284,.063,bronze],
      [2.659,.284,.284,.063,ferro],[2.748,.392,.392,.072,bronze],[2.909,.392,.392,.072,aco],[3.025,.166,.166,.057,ouro]]);
    const pin=anel(x,2.337,.086,8);F.cor(bronze,.25);liga(F,pin.map(a=>[...a,2.005]),pin.map(a=>[...a,2.229]));
    // Duas faixas da guarda presas aos cabeçotes, com medalhão unindo-as no centro.
    espelho(F,s,()=>{
      relevo(F,'8d2327',[[.479,1.604],[1.38,1.694],[2.812,2.049],[2.812,2.543],[1.38,2.193],[.479,2.09]],2.229,.119,0,0,true);
      relevo(F,ouro,[[.613,1.697],[1.38,1.776],[2.732,2.111],[2.732,2.176],[1.38,1.841],[.613,1.762]],2.348,.034);
      botao(F,2.699,2.307,2.348,.078,.081,ouro);
    });
  }
  botao(F,0,1.85,2.348,.644,.114,bronze,8);
  botao(F,0,1.85,2.462,.553,.072,noite,8);
  punhos(F,0,1.85,2.534,.444);
}
function bancada(F){
  const madeira='76402c',veio='a76339';
  talha(F,0,0,[[-.164,3.447,3.378,.35],[.147,3.447,3.378,.35,xisto],[.244,3.276,3.228,.29,granito],
    [.776,3.276,3.228,.29,madeira],[.843,3.386,3.289,.28,aco],[.994,3.386,3.289,.28,veio]],true);
  F.em(.108,.994,.019,0,PI,0,.407);
  bigorna(F,false);F.sai();
  F.em(0,.994,0,-PI/2);
  for(let j=0;j<3;j++){
    const x=-.886+j*.844;
    faixa(F,aco,x,1.181,.786,.53,0,.143,.25);
    faixa(F,prata,x,1.181,.716,.461,.143,.085,.23);
  }
  F.em(.053,-.927,0,0,0,-.141);
  faixa(F,ferro,-.688,0,.473,.827,0,.318,.33);
  for(const d of lados)faixa(F,prata,-.688,d*.304,.424,.138,.318,.057,.15);
  // Cabo em contato com o lado plano da marreta, sem chapa de fundo no encaixe.
  F.em(-.4515,0,.159,0,0,-PI/2);
  talha(F,0,0,[[0,.183,.173,.048],[1.31,.136,.143,.037,veio],[1.439,.199,.192,.064,madeira],[1.56,.199,.192,.064,bronze]]);
  F.sai();F.sai();F.sai();
  for(let j=0;j<7;j++)faixa(F,j%2?veio:madeira,(j-3)*.376,.525,.326,.371,1.614,.062);
}
function corrente(F,n,h){
  // Elo de olhal duplo, chapa de união e pino de articulação.
  const passo=h/n;
  for(let j=0;j<n;j++){
    const y=j*passo;
    const r=passo*.195,l=passo*.71;
    const A=[[-r,y+l*.205],[-.51*r,y],[.51*r,y],[r,y+.205*l],[r,y+.795*l],[.51*r,y+l],[-.51*r,y+l],[-r,y+.795*l]];
    moldura(F,j%2?prata:azul,A,-.092,.184,.548,.39,0,[j? -1:1,j===n-1?5:-1]);
    F.em(0,0,-.092);
    // Rebordo traseiro fechado com espessura contínua.
    const P=A.map(([x,v])=>[x,v,0]);
    F.cor(aco,.31);liga(F,A.map(([x,v])=>[x*.548,y+l*.5+(v-y-l*.5)*.548,0]),P);
    F.sai();
    if(j!==n-1){
      const c=y+l+.145*passo;
      faixa(F,bronze,0,c,.132,.556*passo,.092,.124,.3);
      botao(F,0,c,.216,.073,.039,ferro);
    }
  }
}
function cadinho(F){
  // Parede externa, lábio e parede interna continuam no banho de metal em uma só peça.
  const R=[[.922,.874],[1.48,1.083],[1.722,1.164],[1.884,1.22],[2.309,1.397],[2.462,1.51],
    [2.749,1.51],[2.827,1.571],[2.94,1.571],[2.94,1.296],[2.798,1.233],[2.798,.92],[2.798,.56]];
  const C=[ferro,cobre,bronze,aco,ferro,aco,bronze,ouro,cobre,rubro,[brasa,0,.78],[ambar,0,1.23],[marfim,0,1.41]];
  F.lofa(R,12,{t0:0,cores:(j)=>Array.isArray(C[j])?C[j]:[C[j],.26]});
  for(const s of lados){
    F.em(s*(1.51*cos(PI/12)),2.608,0,0,0,-s*PI/2);
    talha(F,0,0,[[0,.228,.43,.057],[.57,.228,.43,.057,ferro],[.643,.229,.441,.064,cobre]]);
    F.sai();
    F.em(s*1.778,2.722,0);
    corrente(F,7,(6.521-2.722)/6.71*7);
    F.sai();
  }
}
function forja(F,p){
  p.calha=[-2.1,1,-3.54];p.boca=[2.4,1.4];
  p.cadinho=[-2.1,2.94,.82];p.bigorna=[5.5,4.3,.58];
  F.em(5.50,0,.81);bigornaReal(F);F.sai();
  F.em(-7.178,0,1.112);bancada(F);F.sai();
  F.em(-2.1,0,0);
  // A soleira do forno vai até a traseira. O calor entra por uma Calha-Geo baixa.
  talha(F,0,-.022,[[-.167,6.23,6.288,.475],[.218,6.23,6.288,.475,xisto],
    [.392,6.04,6.288,.401,azul],[.514,5.918,6.288,.418,junta]],true);
  talha(F,0,-2.206,[[.514,5.232,1.92,.22],[2.872,5.232,1.92,.22,cinza],
    [3.072,5.232,1.92,.22,cobre],[5.871,5.232,1.92,.22,cinza],[6.521,5.232,1.92,.22,xisto]],false,false);
  F.em(0,0,-3.166,0,PI);
  // Entrada metálica chanfrada da calha.
  relevo(F,ferro,[[-1.2,.3],[1.2,.3],[1.2,1.7],[-1.2,1.7]],0,.374,.29);
  moldura(F,cobre,quadro(0,3.623,2.3,3.733),0,.168,.901,.25);
  for(let j=-2;j<=2;j++)faixa(F,j%2?rubro:cobre,j*.341,3.716,.24,2.983,0,.106,.21);
  F.sai();
  for(const s of lados){
    // Pilares da travessa e montantes guarnecidos de bronze.
    talha(F,s*2.516,.398,[[.514,.828,2.337,.11],[.882,.828,2.337,.11,aco],
      [1.065,.751,2.267,.113,bronze],[1.22,.614,2.09,.074,ferro],[5.76,.614,2.09,.074,aco],
      [5.984,.746,2.225,.111,cobre],[6.241,.746,2.225,.111,bronze],[6.521,.84,2.361,.133,ferro]],false,false);
    faixa(F,noite,s*2.516,3.512,.307,3.938,1.443,.048);
    for(let j=0;j<5;j++)faixa(F,bronze,s*2.516,2+j*.749,.197,.319,1.491,.066,.21);
    // As juntas, aquecidas do fundo para o alto, saem atrás do bico.
    faixa(F,noite,s*1.981,3.651,.584,4.641,-1.246,.172);
    faixa(F,rubro,s*1.981,3.655,.44,4.475,-1.074,.083,0,.42);
    faixa(F,brasa,s*1.981,3.654,.212,4.041,-.991,.052,0,.58);
    for(let j=0;j<4;j++)faixa(F,bronze,s*1.981,2.22+j*.883,.195,.112,-.939,.045,.36);
  }
  talha(F,0,.82,[[.514,2.218,2.218,.384],[.641,2.218,2.218,.384,junta],[.741,2.106,2.106,.372,cobre],[.922,2.052,2.052,.377,aco]]);
  F.em(0,0,.82);cadinho(F);F.sai();
  // Tomada no forno, bico de vazamento e fio de aço até a cuba.
  botao(F,0,4.795,-1.246,1.321,.247,ferro,8);
  botao(F,0,4.795,-.999,1.177,.17,bronze,8);
  botao(F,0,4.795,-.829,.993,.111,'832f1d',8);
  botao(F,0,4.795,-.718,.793,.085,brasa,8);
  botao(F,0,4.795,-.633,.677,.097,ambar,8);
  faixa(F,cinza,0,4.726,.87,.748,-.536,1.237,.27);
  faixa(F,bronze,0,4.825,.747,.282,.701,.101,.25);
  F.em(0,0,.383);
  F.lofa([[2.798,.173],[3.047,.102],[4.106,.138],[4.352,.185]],7,{t0:0,t1:0,cores:(j,i)=>[i%2?ambar:brasa,0,1.27]});F.sai();
  // Coifa sobre a ponte rolante, incluindo a marca da Brasa na chapa escura.
  talha(F,0,-.775,[[6.521,6.267,5.142,.47],[6.745,6.267,5.142,.47,ferro],[6.857,6.267,5.142,.47,bronze],
    [7.159,6.267,5.142,.47,aco],[7.33,6.437,5.306,.443,cobre],[7.593,6.437,5.306,.443,bronze],
    [9.679,3.114,3.172,.352,'623432',0,-.843],[9.956,3.114,3.172,.352,aco,0,-.843],
    [10.108,3.114,3.172,.352,bronze,0,-.843],[11.19,2.971,3.066,.278,xisto,0,-.843],
    [11.429,3.286,3.388,.311,ferro,0,-.843],[11.658,3.286,3.388,.311,cobre,0,-.843]],true);
  F.em(0,8.732,1.878-(8.732-7.593)*1.91/2.086,-Math.atan2(1.91,2.086));
  botao(F,0,0,0,1.279,.175,bronze,8);
  botao(F,0,0,.175,1.134,.119,noite,8);
  marcaBrasa(F,0,0,.294,2.34);
  F.sai();
  for(const s of lados){
    for(let i=0;i<3;i++)botao(F,s*(1.1+i*.587),7.009,1.796,.098,.074,ouro);
    botao(F,s*1.778,6.664,1.796,.109,.123,prata);
    faixa(F,junta,s*.799,9.842,1.019,.119,-.032,.045,.17);
  }
  F.sai();
}
function vacancia(F,r){
  // Pedra escura, lapidada em faixas. O polimento vai na normal e no veio de cada face.
  const N=28,M=16;
  const q=(j,i)=>{
    const a=PI*(j/M-.5),t=2*PI*i/N;
    return [cos(a)*sin(t),sin(a),cos(a)*cos(t)];
  };
  // Reflexo amplo do céu, meia-luz do patamar e dois veios finos no granito polido.
  const tom=([x,y,z])=>{
    const h=Math.max(0,-x*.436+y*.618+z*.655),t=y+x*.205+z*.042;
    const brilho=.181*Math.pow(h,9)+.89*Math.pow(h,89);
    const faixa=Math.exp(-210*(t+.525)**2)+.636*Math.exp(-182*(t-.391)**2);
    const k=.014*(y+1)+.019*faixa;
    return [.007+k*.52+brilho*.725,.013+k*.79+brilho*.932,.032+k*1.543+brilho];
  };
  F.em(0,0,0,0,0,0,r);
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const P=[q(j,i),q(j,i+1),q(j+1,i+1),q(j+1,i)];
    const k=F.c.length;
    F.cor('202f44',.317,.129).quad(...P,...P);
    for(let n=k;n<F.c.length;n+=3){
      const v=tom([F.p[n]/r,F.p[n+1]/r,F.p[n+2]/r]);
      for(let c=0;c<3;c++)F.c[n+c]=v[c];
    }
  }
  F.sai();
}
// No alto, dois representantes das Linhagens em perfil entregam a coroa juntos.
// A faixa dos braços registra a marcha até o primeiro salão, sob os Pilares.
function oferenda(F){
  const pele='c9c9bd',figura='8898ac',claro='e0ddca';
  relevo(F,figura,[[.992,8.522],[1.38,9.332],[1.843,9.708],[2.38,9.767],[2.817,9.359],[3.01,8.522]],0,.106);
  relevo(F,claro,[[1.047,8.65],[1.529,9.411],[1.973,9.601],[1.995,9.225],[1.434,8.65]],.106,.05);
  relevo(F,xisto,[[2.223,8.612],[2.27,9.597],[2.562,9.383],[2.853,8.612]],.106,.068);
  relevo(F,pele,[[1.918,9.868],[1.84,10.01],[1.679,10.095],[1.817,10.247],[1.774,10.541],[2.339,10.762],[2.634,10.482],[2.517,9.851]],0,.159);
  relevo(F,aco,[[1.871,10.405],[2.144,10.445],[2.038,10.325],[1.883,10.333]],.159,.034);
  relevo(F,'a89b87',[[2.12,10.556],[2.333,10.688],[2.549,10.485],[2.465,9.955],[2.215,10.12]],.159,.045);
  relevo(F,cal,[[1.422,9.459],[1.712,9.61],[1.422,9.853],[.872,10.295],[.552,10.262],[.874,9.735]],0,.141);
  relevo(F,granito,[[1.743,9.701],[1.831,9.73],[1.572,9.95],[1.182,10.297],[1.019,10.275]],0,.093);
  relevo(F,claro,[[2.943,9.546],[3.357,9.92],[3.606,9.331],[3.812,9.741],[3.978,8.585],[3.297,8.585]],0,.071);
}
function peregrinos(F){
  for(let j=0;j<3;j++){
    const k=1-.145*j;
    F.em(.861*j-.798,4.976,0,0,0,0,k);
    relevo(F,granito,[[-.314,0],[.384,0],[.251,.735],[-.129,.784]],0,.126);
    relevo(F,cal,[[-.298,.812],[.133,.812],[.209,1.144],[-.124,1.267],[-.336,1.051]],0,.117);
    relevo(F,azul,[[-.213,.842],[-.03,.842],[-.154,.965]],.117,.031);
    F.sai();
  }
  relevo(F,'c5d3dd',[[-1.28,6.172],[-.737,6.862],[-.322,6.472],[.16,6.701],[1.327,5.951],[.027,6.303],[-.294,6.178],[-.772,6.469]],0,.084);
}
function luzVigilia(F,x){
  talha(F,x,-2.87,[[1.26,1.789,1.824,.293],[1.54,1.789,1.824,.293,azul],[1.73,1.573,1.622,.217,granito],
    [1.956,1.41,1.463,.213,aco],[2.074,1.41,1.463,.213,bronze],[2.223,1.231,1.274,.21,junta],
    [4.559,1.231,1.274,.21,azul],[4.726,1.513,1.516,.262,granito],[4.917,1.513,1.516,.262,junta],
    [5.148,1.792,1.795,.298,bronze],[5.323,1.792,1.795,.298,aco]]);
  faixa(F,junta,x,3.331,.483,1.676,-2.233,.074);
  faixa(F,ouro,x,3.331,.114,1.323,-2.159,.057,.21);
  F.em(x,5.323,-2.87);
  const R=[[0,.61],[.48,.534],[.853,.289],[1.489,.02]];
  F.lofa(R,8,{t0:0,cores:(j,i)=>[j===0?'4fcaee':i%2?'d5faff':'8eeaff',0,.72]});
  F.sai();
}
function trono(F,p){
  p.vacancia=[0,5.73,-.035];p.raio=1.64;p.vigias=[];
  // Sete espelhos de 18 cm em um só perfil, com mesa de vigília na cota 1,26.
  const frente=4.836,piso=.376;
  const R=[[-.166,16.211,9.514,.299,null,0,.079]];
  for(let j=0;j<7;j++){
    const a=frente-piso*j,b=4.678,h=.18*j;
    if(j>0)R.push([h,16.211,a+b,.299,j%2?granito:rocha,0,(a-b)/2]);
    R.push([h+.18,16.211,a+b,.299,j%2?azul:xisto,0,(a-b)/2]);
  }
  talha(F,0,0,R,true);
  // Assento, braços e encosto foram cortados no mesmo bloco de granito.
  talha(F,0,-.968,[[1.26,10.09,6.172,.42],[1.718,10.09,6.172,.42,xisto],[1.974,9.76,5.894,.338,granito],
    [2.211,9.76,5.894,.338,azul],[2.321,9.76,5.894,.338,junta],[3.611,9.76,5.894,.338,rocha],
    [3.821,9.975,6.02,.397,granito],[4.09,9.744,5.82,.38,'bdc9d0']]);
  const pedra=new B.Forma(315425);
  vacancia(pedra,p.raio);
  F.gruda(pedra,...p.vacancia);
  const base=[[-4.576,4.09],[4.576,4.09],[4.576,10.624],[4.268,11.132],[2.231,11.712],[0,13.42],
    [-2.231,11.712],[-4.268,11.132],[-4.576,10.624]];
  const A=base.map(([x,y])=>[x,y,-3.698]),C=base.map(([x,y])=>[x,y,-2.056]);
  F.cor(rocha);tampa(F,base,-3.698,true);tampa(F,base,-2.056);
  for(let i=1;i<A.length;i++){
    const j=(i+1)%A.length;
    F.cor(i%2?azul:granito).quad(A[i],A[j],C[j],C[i]);
  }
  // Borda facetada do espaldar. A pedra escura contrasta com o veio claro atrás.
  F.em(0,0,-2.056);
  const alto=[[-4.351,7.476],[4.351,7.476],[4.351,10.514],[4.095,10.911],[2.124,11.492],[0,13.11],
    [-2.124,11.492],[-4.095,10.911],[-4.351,10.514]];
  relevo(F,xisto,alto,0,.111);
  moldura(F,cal,alto,.111,.163,.936);
  relevo(F,'cbc4ad',[[-2.689,4.227],[2.689,4.227],[2.689,6.29],[1.736,7.368],[-1.736,7.368],[-2.689,6.29]],0,.081);
  const coroa=[[-1.175,11.438],[-.478,10.953],[0,11.922],[.478,10.953],[1.175,11.438],[.788,10.463],[-.788,10.463]];
  relevo(F,'dec28f',coroa,.111,.184,.125);
  faixa(F,'f0dfb4',0,10.309,.958,.121,.111,.153,.17);
  // Cinco focos no friso da cerimônia. As cinco Linhagens conservam a mesma altura.
  for(let j=-2;j<=2;j++){
    const x=j*1.362;
    relevo(F,granito,[[x-.241,8.131],[x,8.369],[x+.241,8.131],[x,7.959]],.111,.094);
  }
  for(const s of lados)espelho(F,s,()=>{F.em(0,0,.111);oferenda(F);F.sai();});
  F.sai();
  // No verso, cinco filetes de pedra convergem para o emblema do salão.
  F.em(0,0,-3.698,0,PI);
  for(let j=-2;j<=2;j++){
    const x=j*1.459,g=x*.368;
    relevo(F,azul,[[x-.228,4.688],[x+.228,4.688],[x+.228,7.118],[g+.137,8.68],[g-.137,8.68],[x-.228,7.023]],0,.113);
  }
  botao(F,0,10.102,0,1.441,.19,xisto,8);
  relevo(F,cal,desloca(coroa,0,-.986),.19,.102);
  F.sai();
  for(const s of lados)espelho(F,s,()=>{
    // O retrato do clã gravado no término de cada braço repete-se em procissão nas laterais.
    talha(F,3.798,-.103,[[4.09,1.797,3.741,.173],[4.337,1.797,3.741,.173,azul],[4.55,1.699,3.647,.166,rocha],
      [6.337,1.699,3.647,.166,rocha],[6.542,1.893,3.838,.191,granito],[6.739,1.893,3.838,.191,xisto],
      [6.978,1.62,3.626,.165,cal]]);
    faixa(F,xisto,3.798,5.436,1.183,1.611,1.7205,.091);
    const c=3.798;
    const P=[[-.434,5.884],[0,6.127],[.434,5.884],[.301,5.398],[0,4.778],[-.301,5.398]];
    relevo(F,granito,desloca(P,c,0),1.8115,.153);
    for(const d of lados){
      relevo(F,aco,[[c+d*.04,5.727],[c+d*.286,5.841],[c+d*.226,5.568],[c+d*.04,5.527]],1.9645,.072);
    }
    relevo(F,cal,[[c-.168,5.474],[c,5.541],[c+.168,5.474],[c,5.051]],1.9645,.089);
    F.em(4.6475,0,-.103,0,PI/2);
    faixa(F,xisto,0,5.453,3.089,1.627,0,.071);
    F.em(0,.795,.071,0,0,0,[1,.786,1]);peregrinos(F);F.sai();F.sai();
    luzVigilia(F,6.39);
    p.vigias.push([s*6.39,1.26,.22]);
    F.em(6.39,1.26,.22,-PI/2);
    moldura(F,bronze,anel(0,0,1.226,12),0,.031,.919,.28);
    F.sai();
  });
  // Veios da base. Os dois flancos conduzem o olhar à ausência no centro.
  for(const s of lados)espelho(F,s,()=>{
    for(let i=0;i<3;i++){
      const x=1.031+i*1.112;
      relevo(F,azul,[[x,2.52],[x+.917,2.76],[x+.917,3.419],[x,3.14]],1.979,.131);
      relevo(F,cal,[[x+.128,2.903],[x+.779,3.076],[x+.779,3.234],[x+.128,3.061]],2.11,.059);
    }
  });
  botao(F,0,2.947,1.979,.605,.124,xisto,8);
  punhos(F,0,2.947,2.103,.469);
}
B.MARCOS.x21=function(cen,F,p){
  if(p.k==='trono')trono(F,p);
  if(p.k==='forja')forja(F,p);
  if(p.k==='garganta')garganta(F,p);
  if(p.k==='fecho')fecho(F,p);
};
B.MARCOS.x21.garganta=true;
})(window.BT);
