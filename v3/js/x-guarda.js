// Skjoldrun · PROPOSTA de cenário baseada na planta da cidade e na ficha do Bonfire.
// A cidade ocupa o dorso da espada, +X aponta da ponta ao pomo, +Y é o prumo.
(function(BT){
'use strict';
const {PI,sin,cos,hypot,atan2}=Math, D=[-1,1];
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const ferro='233348',aco='425c76',friso='81a5bf',estanho='bbd9e3',sombra='132339',
  pedra='8494a9',seixo='a6b5c3',xisto='526279',laje='6b8094',noite='314862',
  bronze='ac613b',latão='df9652',ouro='ffd689',carvao='4a2a28',cedro='7d3f2a',
  pinho='a65732',breu='5d3424',mel='cc8142',branco='fcfdff',neve='e5f6ff',
  safira='154975',anil='2465a0',azul='3586bb',lago='67bcea',gelo='8dd9ff',luz='aff5ff';
function caixa(F,c,x,y,z,w,h,d,m=0,l=0){
  const lado=a=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*w/2,y+a*h/2,z+v*d/2]);
  const A=lado(-1),B=lado(1);
  F.cor(c,m,l);
  for(let i=0;i<4;i++){const j=(i+1)%4;F.quad(A[i],A[j],B[j],B[i]);}
  F.quad(...B);F.quad(...A.reverse());
}
// Chapas convexas no plano da fachada.
function placa(F,c,z,d,P,m=0,l=0){
  const ar=P.reduce((a,[x,y],i)=>{const[u,v]=P[(i+1)%P.length];return a+x*v-y*u;},0);
  const A=(ar>0?P:P.slice().reverse()).map(([x,y])=>[x,y,z+d/2]),B=A.map(([x,y])=>[x,y,z-d/2]);
  F.cor(c,m,l);
  for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length;
    if(!P.semTopo||A[i][0]!==0||A[j][0]!==0)F.quad(A[i],B[i],B[j],A[j]);
    if(i*j){F.tri(A[0],A[i],A[j]);F.tri(B[0],B[j],B[i]);}
  }
}
function viga(F,c,x,y,u,v,z,w,d,m=0){
  F.em((x+u)/2,(y+v)/2,z,0,0,atan2(v-y,u-x));
  caixa(F,c,0,0,0,hypot(v-y,u-x),w,d,m);
  F.sai();
}
function rebite(F,x,y,z,r,c=latão,d=.091,n=6){
  F.em(x,y,z,PI/2).cor(c,.38).lofa([[-d/2,r],[d/2,r]],n).sai();
}
function volta(F,x,z,R,C,n=8,m=0){
  F.em(x,0,z).lofa(R.map(([y,r])=>[y,r/cos(PI/n)]),n,{cores:(j,i)=>{
    const c=C[j%C.length];
    return Array.isArray(c)?c:[c,m];
  }}).sai();
}
function emblema(F,x,y,z,a,h,d,cores,l=.2){
  const V=[[x,y+h,z],[x-a,y,z],[x,y-h,z],[x+a,y,z]];
  for(let i=0;i<4;i++)F.cor(cores[i],.18,l).tri(V[i],V[(i+1)%4],[x,y,z+d]);
}
function janela(F,y,z,w=1,h=1,c='ffc269'){
  const recorte=(a,b)=>[[-a,y-b],[a,y-b],[a,y+.63*b],[0,y+b],[-a,y+.63*b]];
  placa(F,noite,z+.02,.13,recorte(w*.41,h*.64));
  placa(F,sombra,z+.074,.081,recorte(w*.31,h*.56));
  placa(F,c,z+.111,.077,recorte(w*.16,h*.435),0,c==='ffc269'?.73:.17);
  caixa(F,neve,0,y-h*.63,z+.076,w*.87,.093,.296);
}
function portinhola(F,z,y=0){
  F.em(0,y,z);
  const recorte=(a,h)=>[[-a,.11-.2*a],[a,.11-.2*a],[a,h-.39],[0,h],[-a,h-.39]];
  placa(F,ferro,.041,.23,recorte(.653,2.31),.23);
  placa(F,bronze,.146,.085,recorte(.563,2.2),.23);
  placa(F,breu,.18,.083,recorte(.505,2.117));
  for(let i=-2;i<=2;i++){
    const h=2.06-Math.abs(i)*.15;
    caixa(F,i%2?cedro:pinho,.191*i,h/2+.027,.218,.175,h,.073);
  }
  for(const b of [.34,1.52]){
    caixa(F,ferro,0,b,.266,.978,.099,.065,.28);
    for(const s of D)rebite(F,s*.36,b,.298,.043,latão,.094,4);
  }
  rebite(F,.323,.894,.28,.084,ouro,.125);
  F.sai();
}
// Travessa monumental de Skjoldrun. Eixo do cabo tangente a (1,g,0), eixo
// dos braços igual a (0,0,1). Só as partes forjadas recebem a rotação da espada.
function guarda(F,p){
  const corteY=-16,ang=Math.atan(p.g||0),ext=p.meiaGuarda||325;
  const obj=(x,y,z)=>[x*cos(ang)-(y-corteY)*sin(ang),corteY+x*sin(ang)+(y-corteY)*cos(ang),z];
  F.em(0,corteY,0,0,0,ang).em(0,-corteY,0);
  // O perfil é constante ao longo dos dois braços, salvo os últimos 5%.
  // As quinas das ponteiras convergem para o eixo Z, sem varrer para o alto.
  const perfil=[[26.4,-26],[26.4,-7.3],[24.7,-3.05],[22.2,.115],[18,.115],
    [14.27,.115],[13,.115],[5.8,.115],[4.7,.115],[-4.7,.115],[-5.8,.115],[-13,.115],
    [-14.27,.115],[-18,.115],[-22.2,.115],[-24.7,-3.05],[-26.4,-7.3],[-26.4,-26],
    [-23.6,-33.17],[-18.22,-39.83],[-15.64,-40.14],[-6.3,-40.14],[6.3,-40.14],[15.64,-40.14],
    [18.22,-39.83],[23.6,-33.17]];
  const cores=[anil,lago,gelo,neve,lago,'d8fcff',gelo,azul,'ccefff',azul,gelo,'d8fcff',
    lago,neve,gelo,lago,anil,azul,lago,'ddf7ff',azul,safira,azul,'ddf7ff',lago,azul];
  const seccao=([z,t,h])=>perfil.map(([x,y])=>[x*t,corteY+(y-corteY)*h,z]);
  const a=[[0,1,1],[39,1,1],[126,1,1],[173,1,1],[ext-100,1,1],[ext-64,1,1],
    [ext-22,1,1],[ext-18,.949,.958],[ext-12,.795,.838],[ext-8,.76,.797],[ext,.412,.31]];
  const cortes=a.slice(1).reverse().map(([z,t,h])=>[-z,t,h]).concat(a);
  const R=cortes.map(seccao);
  for(let i=1;i<R.length;i++){
    const A=R[i-1],B=R[i],b=Math.max(Math.abs(cortes[i][0]),Math.abs(cortes[i-1][0]));
    const terminal=b>ext-22;
    for(let k=0;k<A.length;k++){
      const j=(k+1)%A.length;
      const c=terminal?(b===ext-18?aco:b===ext-12?friso:b===ext-8?latão:anil):cores[k];
      const d=terminal?c:({0:azul,1:gelo,4:'a7dfff',6:'9de5ff',10:'9de5ff',12:gelo,15:gelo,16:azul,17:lago,24:anil,25:lago})[k]||c;
      F.cor(c,terminal?.26:.135,.101).tri(A[k],A[j],B[j]);
      F.cor(d,terminal?.26:.135,.101).tri(A[k],B[j],B[k]);
    }
  }
  for(const s of D){
    const A=s<0?R[0].slice().reverse():R[R.length-1];
    for(let i=0;i<A.length;i++)F.cor(i%2?gelo:azul,.123,.17).tri([0,corteY,s*ext],A[i],A[(i+1)%A.length]);
  }
  // O cristal central nasce na travessa. Sua face −X recebe a ruptura.
  const aro=(x,z,y,q)=>[[-x+q,y,z],[x-q,y,z],[x,y,z-q],[x,y,-z+q],[x-q,y,-z],[-x+q,y,-z],[-x,y,-z+q],[-x,y,z-q]];
  const base=[[21.27,32.09,-1.34,8.56],[21.27,32.09,1.41,8.56],[20.52,30.81,2.31,7.83],
    [20.37,30.65,2.81,7.83],[18.56,28.84,3.32,7.17],[17.89,27.89,3.74,6.76],[17.89,27.89,4.03,6.76]];
  F.pele(base.map(q=>aro(...q)),{cores:j=>[[ferro,aco,latão,noite,friso,ferro][j],.28]});
  const anel=[[16.96,26.88,3.62,10.41],[16.7,26,5,10.32],[16.7,23.41,15,9.39],[11.72,17,20.17,6.37],[2.03,4.25,25.08,1.91]];
  F.pele(anel.map(q=>aro(...q)),{cores:(j,i)=>[[gelo,lago,azul,anil,gelo,lago,'428dc4','9fdefa'][(i+j+7)%8],.2,.216]});
  p.joia=obj(-16.7,10,0);
  // A espiga e o pomo pertencem ao mesmo torno ao redor de X, sem translação adicional em Y.
  const ref=p.punho||208,cabo=[[21.6,22.8,sombra],[26,26.84,latão],[28.18,26.84,aco],[34.64,25.63,estanho],[36.42,24.12,ferro]];
  const passo=(ref-57.42)/7;
  for(let i=0;i<7;i++){
    const x=37.87+i*passo;
    cabo.push([x,22.72,noite],[x+.6*passo,22.72,sombra],[x+.64*passo,23.77,aco],
      [x+.7*passo,24.41,friso],[x+.922*passo,24.41,estanho],[x+.961*passo,23.87,aco]);
  }
  cabo.push([ref-17.69,23.16,noite],[ref-13.76,24.82,latão],[ref-12.04,24.82,ferro],
    [ref-8.6,24.2,aco],[ref-4.13,21.88,friso],[ref-2.84,21.76,latão],[ref,22.48,ferro],[ref+4.55,21.72,ferro]);
  const an=(x,r,d=.5)=>serie(12,i=>[x,corteY+r*cos((i+d)*PI/6),r*sin((i+d)*PI/6)]);
  F.pele(cabo.map(([x,r])=>an(x,r)),{cores:j=>[cabo[j][2],.328]});
  const P=ref+26;
  const gema=[[-27,.5],[-22,.5],[0,0],[19,.5],[29,.5],[32,0]]
    .map(([x,d])=>an(P+x,Math.sqrt(32**2-x*x),d));
  const lapida=[neve,luz,gelo,'60d5fc','2594ee',lago,'6adfff',azul,'87dcff','a6f7ff',luz,branco];
  for(let i=1;i<gema.length;i++)for(let k=0;k<12;k++){
    const j=(k+1)%12,A=gema[i-1],B=gema[i];
    F.cor(lapida[(k+i)%12],.23,.73).tri(A[k],A[j],B[j]);
    F.cor(lapida[(k+12-i)%12],.23,.48).tri(A[k],B[j],B[k]);
  }
  F.sai().sai();
  p.farol=obj(P,corteY,0);p.raioFarol=32;
  p.eixo=[obj(-1176,corteY,0),obj(0,corteY,0),obj(ref,corteY,0),p.farol];
  p.travessa=D.map(s=>obj(0,corteY,s*ext));
  p.torres=[];
  // As fortalezas têm alicerces aprumados, inclusive quando muda o declive.
  for(const s of D){
    const [x,y,z]=obj(0,.115,s*(ext-41));
    F.em(x,y,z,0,s===1?PI:0);
    fortaleza(F,s);
    p.torres.push([x-14.634,y+32.94,z]);
    F.sai();
  }
}
function fresta(F,y,z,w,h,c){
  const a=.35*w;
  placa(F,ferro,z+.056,.242,[[-a,y-.53*h],[a,y-.53*h],[a,y+.39*h],[0,y+.59*h],[-a,y+.39*h]]);
  caixa(F,c,0,y,z+.248,w*.302,h*.813,.214,0,c==='ffc269'?.652:.083);
}
function fortaleza(F,s){
  // Sapata octogonal sobre o dorso. A porta e a escada são peças de tamanho humano.
  volta(F,0,0,[[-3.07,16.11],[.29,16.11],[.84,15.87],[1.16,14.06],[2.12,13.61],
    [2.49,13.18],[8.43,13.18],[8.63,13.54],[9.19,13.54],[9.58,12.75],[18.19,12.75],
    [18.49,13.21],[19.51,13.21],[19.76,12.29],[26.96,12.29],[28.2,13.62],[28.43,14.22],
    [29.67,14.22],[29.94,14.36],[30.38,13.28],[35.48,13.28],[36.22,14.12],[36.73,14.12]],
    [noite,xisto,laje,aco,friso,pedra,noite,aco,estanho,seixo,ferro,laje,friso,pedra,xisto,ferro,anil,latão,neve,noite,aco,ferro]);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    for(const k of D){
      caixa(F,xisto,k*4.481,5.357,13.209,.84,6.79,.888);

      caixa(F,aco,k*4.217,23.347,12.384,.47,7.532,.553);
      caixa(F,friso,k*4.453,33,13.417,.622,5.486,.614);
      caixa(F,latão,k*4.453,35.133,13.498,.776,.631,.674,.283);
    }
    if(i===0){
      // Sete degraus curtos e o patamar da portinhola.
      for(let j=0;j<7;j++){
        const h=.17*(j+1);
        caixa(F,j%2?pedra:laje,0,h/2-.045-.007*j,17.64-.346*j,2.326-j*.038,h+.09+.014*j,.368);
      }
      caixa(F,laje,0,1.047,14.52,2.015,.326,1.848);
      caixa(F,seixo,0,1.249,14.117,1.686,.19,.64);
      for(const k of D)caixa(F,xisto,k*.794,1.709,14.073,.295,1.241,.66);
      caixa(F,xisto,0,2.465,13.528,1.967,2.726,.586);
      portinhola(F,13.805,1.344);
      caixa(F,ferro,0,3.716,13.73,2.799,.288,1.284);
      caixa(F,neve,0,3.907,13.747,2.897,.175,1.333);
      for(const k of D){
        caixa(F,ferro,k*1.057,1.417,15.52,.146,1.28,.153);
        caixa(F,ferro,k*1.057,.481,17.594,.172,1.178,.176);
        F.cor(aco,.248).curva([[k*1.057,1,17.663],[k*1.057,2.038,15.521],[k*1.057,2.038,13.534]],.089,6);
      }
    }else fresta(F,5.79,13.214,2.18,3.351,'366889');
    for(const k of D){
      F.em(k*2.197,0,0);
      fresta(F,14.37,12.782,2.432,3.774,i%3===0?'ffc269':'3673a1');
      F.sai();
    }
    fresta(F,23.293,12.309,2.822,3.883,'ffc269');
    if(i===2||i===6){
      rebite(F,0,32.94,13.598,2.243,ferro,.759,8);
      rebite(F,0,32.94,14.088,1.919,latão,.479,8);
      F.em(0,32.94,14.187,PI/2).lofa([[-.149,1.777],[.188,1.688],[.447,.346]],8,
        {cores:j=>[[lago,.128,.49],[gelo,.146,.711]][j]}).sai();
    }else{
      for(let j=-1;j<=1;j++){
        caixa(F,ferro,j*2.62,32.905,13.324,2.013,4.219,.287);
        caixa(F,j===0?gelo:'ffb157',j*2.62,32.913,13.49,1.483,3.585,.22,0,.51);
      }
    }
    F.sai();
  }
  // Cobertura de três saias e agulha de ferro com a mesma gola da torre da entrada.
  volta(F,0,0,[[36.421,13.955],[37.094,15.783],[37.944,15.783],[38.52,15.43],
    [38.918,14.891],[44.8,9.797],[45.17,10.443],[45.815,10.443],[46.23,10.004],
    [51.43,6.527],[51.83,7.16],[52.33,7.16],[52.778,6.85],[61.206,1.306],[61.71,1.14],
    [62.154,.841],[63.872,.655],[64.439,.862],[66.981,.081]],
    [ferro,anil,neve,gelo,azul,ferro,safira,neve,anil,noite,azul,neve,azul,ferro,ouro,bronze,latão,ouro],8,.092);
}
// Portão da Ponta. A fachada dá para quem sobe, e as duas portinholas para a rua.
// No quadro da fachada, +Z é o lado da ponta. A base acompanha os dois caimentos.
const torreAlta=5.73;
function torrePonta(F,s,inclinacao){
  const pe=([h,r,t])=>serie(8,i=>{
    const a=(i+.5)*PI/4,x=sin(a)*r/cos(PI/8),z=cos(a)*r/cos(PI/8);
    return [x,h-(inclinacao*z+(inclinacao?.06:0)*Math.abs(7.18*s+x))*t,z];
  });
  const cores=[noite,xisto,laje,pedra,xisto,aco,neve];
  F.pele([[-.234,1.98,1],[.08,1.98,1],[.23,1.9,1],[.33,1.9,.75],
    [.39,1.82,.4],[.46,1.8,0],[.54,1.72,0],[.59,1.7,0]].map(pe),{cores:j=>[cores[j]]});
  volta(F,0,0,[[.53,1.66],[2.83,1.66],[2.95,1.78],[3.11,1.77],[3.19,1.62],
    [8.03,1.62],[8.23,1.71],[8.48,1.71],[8.61,1.62],
    [9.86,1.62],[9.97,1.78],[10.16,1.9],[10.41,1.9],[10.51,1.84],[10.6,1.7],
    [12.12,1.7],[12.21,1.82],[12.36,1.89]],
    [seixo,pedra,xisto,friso,pedra,laje,aco,neve,laje,laje,xisto,noite,latão,estanho,noite,aco,ferro]);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    const rua=i===(s<0?2:6);
    if(rua){
      portinhola(F,1.644,.532);
      // Degraus diante do umbral na borda da rua.
      for(let j=0;j<4;j++){
        const h=inclinacao?.212*j-.103:.13*(j+1),base=(inclinacao?.435:.146)-.023*j;
        caixa(F,[xisto,laje,pedra,seixo][j],0,(h-base)/2,2.469-.216*j,
          1.425-.06*j,h+base,.283);
      }
    }else if(i===0){
      if(s<0)guiche(F);
      else brasao(F);
    }else if(i===4){
      if(s<0)brasao(F);
      else guiche(F);
    }else if(i%2){
      placa(F,laje,1.731,.223,[[-.29,.42],[.29,.42],[.193,2.75],[0,3.031],[-.193,2.75]]);
      caixa(F,aco,0,.517,1.81,.723,.39,.252,.23);
      caixa(F,xisto,0,1.01,1.783,.591,.23,.206);
      caixa(F,bronze,0,1.061,1.815,.633,.086,.218,.21);
      rebite(F,0,1.048,1.917,.075,ouro);
    }else{
      janela(F,1.82,1.663,.93,1.46,'305879');
    }
    if(i%2===0){
      placa(F,laje,1.663,.136,[[-.467,4.064],[.467,4.064],[.467,7.256],[0,7.73],[-.467,7.256]]);
      placa(F,noite,1.741,.103,[[-.338,4.32],[.338,4.32],[.338,7.167],[0,7.493],[-.338,7.167]]);
      caixa(F,i===0||i===4?'ffbe62':azul,0,5.845,1.809,.25,2.591,.094,0,i===0||i===4?.71:.08);
      caixa(F,neve,0,4.22,1.762,1.116,.106,.433);
    }else{
      placa(F,xisto,1.697,.194,[[-.18,3.14],[.18,3.14],[.14,7.741],[0,8.135],[-.14,7.741]]);
    }
    if(!rua){
      F.em(0,torreAlta,0);
      // Mísulas de aço sob o pavimento de vigia.
      for(const k of i%2?[0]:D){
        caixa(F,aco,k*.479,4.14,1.682,.179,.602,.216,.28);
        caixa(F,ferro,k*.479,4.28,1.8,.219,.21,.149,.36);
        if(i%2===0)rebite(F,k*.479,4.28,1.884,.064,latão,.091,4);
      }
      if(i===0||i===4)lumePortao(F);
      else{
        janela(F,5.63,1.713,1.172,1.08,i%3?'ffc269':'4285a1');
        if(i%2===0)caixa(F,latão,0,5.597,1.861,.054,.73,.076,.28);
      }
      for(const k of D){
        caixa(F,aco,k*.572,5.663,1.73,.139,1.638,.151,.32);
        caixa(F,bronze,k*.572,6.245,1.765,.171,.21,.194,.33);
      }
      F.sai();
    }
    F.sai();
  }
  F.em(0,torreAlta,0);
  // Três águas azuis encaixadas. Cada dobra termina num beiral de neve.
  volta(F,0,0,[[6.43,1.83],[6.61,2.129],[6.81,2.129],[6.89,2.064],[6.97,1.94],
    [7.61,1.41],[7.67,1.556],[7.78,1.535],[7.86,1.45],[8.78,.783],
    [8.87,.876],[8.96,.868],[9.01,.78],[10.05,.208],[10.17,.213],[10.26,.127],[10.42,.121],[10.52,.157],[10.98,.012]],
    [sombra,anil,neve,gelo,azul,noite,anil,neve,anil,safira,azul,neve,azul,ferro,ouro,bronze,latão,ouro],8,.12);
  F.sai();
}
function lumePortao(F){
  placa(F,aco,1.779,.204,[[-.58,5.58],[0,4.93],[.58,5.58],[0,6.35]],.26);
  rebite(F,0,5.617,1.879,.541,ferro,.28,8);
  rebite(F,0,5.617,2.044,.491,latão,.162,8);
  rebite(F,0,5.617,2.153,.43,sombra,.121,8);
  F.em(0,5.617,2.2,PI/2);
  volta(F,0,0,[[-.034,.371],[.137,.339],[.232,.162],[.253,.016]],[[azul,.16,.68],[gelo,.16,.74],[luz,.12,.87]]);
  F.sai();
}
// A guarita esquerda tem uma portinhola de conferência com fichas de passagem.
function guiche(F){
  caixa(F,carvao,0,1.777,1.683,1.29,1.673,.192);
  caixa(F,sombra,0,1.727,1.802,1.056,1.354,.127);
  caixa(F,'ffa856',0,2.27,1.868,1.025,.208,.101,0,.43);
  for(const s of D){
    caixa(F,cedro,s*.598,1.747,1.817,.122,1.686,.294);
    caixa(F,ferro,s*.598,1.287,1.908,.172,.171,.228,.21);
    rebite(F,s*.598,1.289,2.01,.059);
    viga(F,breu,s*.37,.585,s*.37,1,2.042,.147,.236);
    caixa(F,aco,s*.37,.738,1.84,.175,.169,.341);
    caixa(F,cedro,.406*s,1.655,1.924,.156,.95,.139);
    for(const x of [.19,.373])caixa(F,ferro,s*x,2.251,1.927,.049,.271,.056,.3);
  }
  caixa(F,mel,0,1.039,2.125,1.421,.156,.949);
  caixa(F,bronze,0,1.024,2.571,1.469,.074,.103,.32);
  caixa(F,pinho,0,2.48,1.849,1.37,.148,.292);
  F.em(0,2.702,2.04,.267);
  caixa(F,aco,0,0,0,1.65,.185,.985);
  caixa(F,neve,0,.124,0,1.701,.116,1.002);
  F.sai();
  F.em(-.16,1.123,2.294,0,-.069);
  caixa(F,breu,0,0,0,.586,.05,.34);
  for(const s of D){
    caixa(F,'eec893',.137*s,.038,0,.26,.069,.318);
    for(let j=0;j<3;j++)caixa(F,cedro,.137*s,.075,-.079+.078*j,.177-j*.027,.013,.034);
  }
  F.sai();
  volta(F,.437,2.277,[[1.102,.095],[1.217,.115],[1.251,.071],[1.33,.078]],[ferro,aco,latão],6);
}
function brasao(F){
  for(const [w,z,h,c] of [[.64,1.698,1.023,noite],[.55,1.786,.901,bronze],[.509,1.887,.825,safira]]){
    placa(F,c,z,.136,[[-w,1.79+h],[w,1.79+h],[w,1.78-h*.51],[0,1.79-h],[-w,1.78-h*.51]],.15);
  }
  for(const s of D){
    placa(F,latão,1.961,.064,[[s*.118,1.556],[s*.443,1.926],[s*.438,2.27],[s*.168,2.029]]);
    rebite(F,s*.486,2.568,1.971,.071,ouro);
  }
  emblema(F,0,1.832,1.939,.166,.604,.16,[neve,lago,azul,luz]);
}
function ponta(F,p){
  // Portão visto de baixo. A travessa e suas escoras deixam a rua aberta à aldeia.
  F.em(0,0,0,0,-PI/2);
  p.guia=[];
  for(const s of D){
    F.em(7.18*s,0,0);
    torrePonta(F,s,p.g||0);
    p.guia.push([-2.453,5.617+torreAlta,7.18*s]);
    F.sai();
  }
  F.em(0,torreAlta,0);
  for(const s of D){
    for(const k of D){
      F.em(0,0,0,0,k===1?0:PI);
      const cn=P=>P.map(([a,h])=>[a*s,h]);
      placa(F,xisto,.758,.52,cn([[5.864,3.942],[5.877,4.921],[3.37,4.919],[3.38,4.755]]));
      viga(F,ferro,5.685*s,4.066,3.48*s,4.79,1.042,.217,.128,.29);
      viga(F,latão,5.601*s,4.091,3.532*s,4.769,1.119,.069,.066,.29);
      F.sai();
    }
  }
  caixa(F,sombra,0,4.857,0,11.256,.325,2.19,.19);
  caixa(F,xisto,0,5.408,0,11.122,.893,1.987);
  caixa(F,aco,0,5.893,0,11.382,.18,2.189,.25);
  caixa(F,neve,0,6.027,0,11.494,.143,2.277);
  for(const face of D){
    F.em(0,0,0,0,face===1?0:PI);
    for(const s of D){
      for(const x of [1.427,2.157,2.887,3.617,4.347,5.077]){
        seteira(F,x*s);
      }
      // Duas asas de metal abraçam a pedra do fecho, como as da guarda.
      placa(F,noite,1.21,.264,[[.512*s,5.12],[3.91*s,5.536],[4.97*s,6.36],[.49*s,6.033]],.25);
      placa(F,latão,1.353,.118,[[.632*s,5.325],[3.808*s,5.698],[4.561*s,6.167],[.599*s,5.882]],.26);
      placa(F,ouro,1.417,.066,[[.871*s,5.732],[4.49*s,6.142],[4.224*s,5.932],[.872*s,5.542]],.19);
    }
    for(const [a,h,z,c] of [[1.297,1.582,1.066,sombra],[1.153,1.437,1.279,aco],[.969,1.276,1.436,latão],[.813,1.096,1.526,anil]]){
      placa(F,c,z,.244,[[0,6.327+h],[a,6.327],[0,6.327-h],[-a,6.327]],.25);
    }
    emblema(F,0,6.327,1.617,.63,.93,.496,[neve,luz,lago,azul],.24);
    F.sai();
  }
  F.sai();
  F.sai();
}
function seteira(F,x){
  caixa(F,sombra,x,5.293,1.029,.224,.495,.176);
}


// Anéis Congelados. A mesa é de pedra. O sinal do Conselho é entalhado na madeira.
//
// Dez cunhas com duas faces inclinadas por sulco. A face do disco é interrompida
// nos entalhes e a gola de bronze cobre a borda externa do baixo-relevo.
function sinalTrilhas(F){
  const anel=(r,z)=>serie(40,i=>{
    const a=(Math.floor(i/4)+[-.087,0,.087,.5][i%4])*PI/5;
    return [r*cos(a),r*sin(a),z-(i%4===1?.057:0)];
  });
  const A=anel(1.102,.202),B=anel(.08,.202);
  for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length;
    F.cor([carvao,breu,mel,'db9152'][i%4]).quad(A[i],A[j],B[j],B[i]);
  }
  rebite(F,0,0,-.036,1.23,ferro,.217,10);
  rebite(F,0,0,.082,1.171,cedro,.098,10);
  // Aro oco encosta na beira e deixa o entalhe livre até o cravo central.
  F.em(0,0,.124,PI/2);
  F.cor(latão,.29).lofa([[-.067,1.148],[.072,1.169],[.133,1.128],[.133,1.048],[.051,1.036],[-.067,1.049],[-.067,1.148]],10,
    {t0:0,t1:0,cores:j=>[[bronze,latão,ouro,bronze,ferro,cedro][j],.25]});
  F.sai();
  rebite(F,0,0,.188,.173,carvao,.154,10);
  rebite(F,0,0,.259,.124,ouro,.117,10);
}
function conselho(F){
  // Dez lugares. Cada lado do tampo tem uma única marca de rota rebaixada.
  F.em(0,0,1.35);
  for(const s of D){
    volta(F,1.965*s,0,[[-.116,.84],[.148,.84],[.286,.593],[.593,.547],[.681,.781],[.801,.782]],
      [xisto,laje,noite,aco,latão]);
  }
  const lajeAnel=(y,r)=>serie(10,i=>[3.213*r*sin((i+.5)*PI/5),y,1.359*r*cos((i+.5)*PI/5)]);
  F.pele([[.72,.848],[.794,.971],[.859,1],[1.015,1],[1.06,.974]].map(q=>lajeAnel(...q)),{
    t1:0,cores:(j,i)=>[[xisto,aco,i%2?laje:pedra,estanho][j],.096]});
  const A=lajeAnel(1.06,.974),B=lajeAnel(1.06,.709),V=lajeAnel(1.06,.774),W=lajeAnel(1.06,.932);
  for(let i=0;i<10;i++){
    const j=(i+1)%10;
    const ponto=(r,t,y)=>r[i].map((v,k)=>k===1?y:v+(r[j][k]-v)*t);
    F.cor('94abbb').tri([0,1.06,0],B[i],B[j]);
    F.cor(i%2?'bccad0':'b4c4d1');
    F.quad(A[i],A[j],W[j],W[i]);
    F.quad(V[i],V[j],B[j],B[i]);
    const l=ponto(W,.422,1.06),r=ponto(W,.578,1.06),u=ponto(V,.445,1.06),v=ponto(V,.555,1.06);
    F.quad(W[i],l,u,V[i]);F.quad(r,W[j],V[j],v);
    const C=[l,r,v,u],D=C.map(([x,y,z])=>[x,y-.043,z]);
    for(let k=0;k<4;k++){
      const q=(k+1)%4;F.cor(noite).quad(C[k],C[q],D[q],D[k]);
    }
    F.cor(bronze,.38).quad(...D);
    // A marca segue na testa da pedra, visível ao examinar a mesa de frente.
    const [x,,z]=ponto(A,.5,.933),a=atan2(A[j][0]-A[i][0],A[j][2]-A[i][2]);
    F.em(x/.974,0,z/.974,0,a-PI/2);
    caixa(F,ferro,0,.938,0,.22,.128,.084,.32);
    rebite(F,0,.938,.038,.051,ouro,.084,5);
    F.sai();
  }
  F.sai();
}
function candil(F,x,y,z){
  // Uma alça de aço presa no tirante sustenta o capuz do Lume Frio.
  F.em(x,y,z);
  volta(F,0,0,[[-.562,.081],[-.47,.244],[-.342,.268],[-.292,.192],[.224,.223],[.27,.319],
    [.38,.324],[.586,.115],[.661,.079],[1.019,.048]],
    [latão,ferro,bronze,[lago,.14,.71],latão,ferro,aco,ouro,ferro],6);
  for(const s of D)caixa(F,bronze,.143*s,-.027,.199,.051,.54,.065,.31);
  F.sai();
}
function cobrir(F,c,x,y,X,Y,z,w,d,m=0){
  // Corte a prumo na cumeeira. O lado de dentro da união não recebe chapa.
  const k=(Y-y)/(X-x),b=y-x*k,e=w*hypot(1,k)/2;
  const P=[[0,b-e],[X,Y-e],[X,Y+e],[0,b+e]];
  P.semTopo=true;
  placa(F,c,z,d,P,m);
}
function abrigo(F){
  // Muro das costas e dois flancos que retêm a neve.
  caixa(F,xisto,0,.268,-3.479,15.541,.907,.951);
  caixa(F,laje,0,1.477,-3.431,15.302,1.58,.784);
  caixa(F,cedro,0,2.279,-3.417,15.47,.329,.925);
  placa(F,pinho,-3.421,.691,[[-7.59,2.372],[7.59,2.372],[0,7.651]]);
  // Tábuas de pinho sob as janelas. A porta dos fundos abre para a via de serviço.
  caixa(F,breu,0,1.168,-3.01,14.71,2.587,.232);
  for(let i=-15;i<=15;i++){
    const h=2.5+(15-Math.abs(i))*.296;
    caixa(F,[cedro,'934526','864127'][Math.abs(i)%3],i*.459,h/2-.116,-2.923,.441,h,.174);
  }
  for(const s of D){
    caixa(F,mel,s*3.943,.663,-2.796,6.413,.156,.215);
    caixa(F,carvao,s*3.922,.161,-2.834,6.42,.293,.196);
    for(const x of [1.443,4.827]){
      const h=7.329-x*.663;
      caixa(F,breu,s*x,h/2,-2.82,.206,h,.211);
      caixa(F,aco,s*x,.218,-2.785,.245,.55,.262);
      caixa(F,bronze,s*x,2.397,-2.812,.272,.226,.286);
    }
  }
  caixa(F,pinho,0,2.487,-2.852,13.785,.256,.247);
  portinhola(F,-2.827,.087);
  caixa(F,pedra,0,-.033,-2.689,1.493,.279,.568);
  for(const s of D){
    caixa(F,noite,7.365*s,.295,-.238,.944,.929,7.131);
    caixa(F,laje,7.338*s,1.296,-.226,.727,1.352,6.867);
    caixa(F,pedra,7.364*s,1.998,-.205,.808,.226,6.951);
    caixa(F,cedro,7.289*s,2.322,-.204,.588,.532,6.886);
    for(const z of [-2.934,2.825]){
      caixa(F,xisto,6.918*s,.369,z,.86,.947,.811);
      caixa(F,pedra,6.918*s,.89,z,.927,.244,.859);
      caixa(F,cedro,6.918*s,1.964,z,.619,2.038,.667);
      caixa(F,ferro,6.918*s,1.117,z,.724,.277,.707,.26);
      caixa(F,bronze,6.918*s,1.229,z,.742,.093,.729,.28);
    }
    // Apoios dos caibros no lado externo e braçadeiras do muro.
    for(const z of [-2.935,-.081,2.632]){
      caixa(F,breu,s*7.681,1.517,z,.211,2.862,.29);
      caixa(F,noite,s*7.747,.508,z,.247,.893,.45);
      caixa(F,latão,s*7.785,.901,z,.284,.146,.491,.28);
      caixa(F,aco,s*7.705,2.46,z,.241,.258,.339,.261);
    }
    // Couro grosso dobrado para cortar o vento.
    for(let i=0;i<6;i++){
      const a=-2.917+i*.96;
      const X=(i%2?6.912:6.782)*s,Y=i%3?.91:1.017;
      F.em(X,1.661,(a+.473),.025,.009*s,0);
      caixa(F,[cedro,'975439',breu][i%3],0,0,0,.166,Y*1.86,.979);
      F.sai();
    }
    // Pela frente, duas ombreiras de pedra recebem o peso da empena.
    caixa(F,xisto,3.719*s,.217,2.496,.91,.79,.874);
    caixa(F,laje,3.719*s,.801,2.496,.797,.488,.798);
    caixa(F,latão,3.719*s,1.047,2.496,.728,.166,.725,.26);
    caixa(F,cedro,3.719*s,2.823,2.496,.512,3.688,.508);
    for(const y of [1.29,3.993]){
      caixa(F,ferro,3.719*s,y,2.496,.616,.281,.601,.23);
      rebite(F,3.719*s,y,2.796,.084,ouro);
    }
    viga(F,pinho,3.684*s,3.045,2.24*s,4.502,2.543,.261,.461);
    viga(F,breu,3.723*s,3.263,4.398*s,4.276,2.517,.288,.367);
    for(const z of [2.519,-2.835]){
      caibro(F,s,z);
    }
    // Telhas azuis com juntas altas, beira de gelo e capa de neve presa na cumeeira.
    cobrir(F,noite,0,7.782,s*8.515,2.211,-.189,.419,8.051,.123);
    cobrir(F,anil,.052*s,7.987,s*8.61,2.381,-.181,.187,8.084,.109);
    for(const [z,w] of [[-4.141,.201],[-2.223,.116],[-.19,.116],[1.829,.116],[3.793,.219]]){
      cobrir(F,azul,.029*s,8.038,s*8.618,2.416,z,.229,w,.131);
    }
    for(const z of [-4.149,3.903]){
      cobrir(F,cedro,.014*s,7.69,s*8.633,2.059,z,.492,.337);
      cobrir(F,mel,.047*s,7.743,s*8.574,2.168,z+.123*Math.sign(z),.164,.177);
      cobrir(F,neve,.031*s,8.037,s*8.716,2.353,z,.168,.376);
      rebite(F,7.923*s,2.593,z+.202*Math.sign(z),.117,ouro,.116);
    }
    cobrir(F,neve,.05*s,8.132,s*1.808,6.989,-.143,.201,8.245);
    caixa(F,aco,8.402*s,2.134,-.167,.389,.232,8.137,.31);
    caixa(F,neve,8.509*s,2.389,-.132,.532,.314,8.113);
    // Postigo do fundo onde os guias guardam o material à noite.
    F.em(3.118*s,0,-2.83);
    caixa(F,breu,0,1.442,.071,2.144,1.83,.241);
    caixa(F,'f6a15a',0,1.478,.184,1.767,1.33,.136,0,.358);
    for(const k of [-1,0,1])caixa(F,cedro,.472*k,1.462,.261,.089,1.414,.117);
    caixa(F,carvao,0,1.653,.307,1.862,.108,.159);
    caixa(F,mel,0,.779,.227,2.223,.133,.456);
    F.sai();
  }
  // A treliça fica à frente do salão. Toda a mesa e os dez lugares permanecem à vista.
  placa(F,breu,2.718,.359,[[-4.45,4.339],[4.45,4.339],[0,7.34]]);
  for(let i=-6;i<=6;i++){
    const h=2.914-.396*Math.abs(i);
    caixa(F,i%2?cedro:pinho,.568*i,4.276+h/2,2.899,.539,h,.153);
  }
  caixa(F,carvao,0,4.364,2.628,8.944,.341,.666);
  caixa(F,mel,0,4.269,2.939,8.318,.164,.183);
  for(const s of D){
    // Lacre dos encaixes da empena.
    viga(F,mel,.78*s,6.685,3.922*s,4.573,3.001,.124,.155);
    for(const x of [2.5,3.49])rebite(F,x*s,7.209-.668*x,3.084,.056);
    caixa(F,ferro,3.714*s,4.346,2.681,.382,.426,.681,.279);
    rebite(F,3.714*s,4.329,3.019,.097);
    candil(F,s*1.979,3.408,2.784);
  }
  F.em(0,5.801,2.987);sinalTrilhas(F);F.sai();
  caixa(F,aco,0,7.979,-.147,.661,.499,8.362,.24);
  for(const [z,d] of [[4.011,1],[-4.261,-1]]){
    F.em(0,7.727,z,0,d>0?0:PI);
    placa(F,ferro,.036,.152,[[-.396,.047],[0,-.433],[.396,.047],[.165,.318],[-.165,.318]],.34);
    rebite(F,0,-.008,.123,.142,latão,.096,8);
    F.sai();
  }
  caixa(F,neve,0,8.212,-.146,.715,.204,8.397);
  F.em(0,0,-4.009,0,PI);
  portinhola(F,-.173,.077);
  for(const s of D){
    // Janelas de serviço com venezianas e vergas apoiadas em batentes.
    F.em(s*3.118,0,-.176);
    caixa(F,cedro,0,1.433,.052,2.167,1.766,.221);
    caixa(F,'fab373',0,1.468,.188,1.728,1.334,.123,0,.246);
    for(const k of [-1,0,1])caixa(F,carvao,.48*k,1.469,.231,.087,1.472,.119);
    caixa(F,breu,0,1.643,.314,1.921,.089,.148);
    caixa(F,pinho,0,.771,.239,2.21,.142,.403);
    caixa(F,neve,0,.884,.37,2.256,.13,.212);
    for(const k of D){
      caixa(F,pinho,k*1.419,1.46,.072,.681,1.495,.16);
      for(const y of [.986,1.928]){
        caixa(F,ferro,k*1.37,y,.183,.73,.127,.168,.34);
        rebite(F,k*1.57,y,.243,.051);
      }
    }
    F.sai();
  }
  caixa(F,xisto,0,-.033,.074,1.65,.28,.524);
  viga(F,cedro,-6.334,2.859,6.334,2.859,-.142,.295,.399);
  for(const s of D)cobrir(F,breu,0,5.874,s*4.41,3.028,-.237,.267,.391);
  F.sai();
  function caibro(F,s,z){cobrir(F,breu,0,7.455,7.433*s,2.465,z,.424,.509);}
}
// Pertences dos guias pendurados sob o beiral, ao alcance das raposas.
function bornal(F,x,y,z,tecido){
  F.em(x,y,z);
  F.cor(tecido).lofa([[-.412,.326,.18],[-.29,.409,.237],[.237,.384,.231],[.357,.297,.173]],8,{e:5});
  caixa(F,cedro,0,-.157,.226,.486,.337,.104);
  caixa(F,mel,0,.083,.248,.659,.241,.093);
  for(const s of D){
    caixa(F,carvao,.213*s,-.013,.289,.082,.713,.052);
    caixa(F,latão,.213*s,-.028,.324,.117,.091,.064,.24);
  }
  F.em(0,.411,0,.044,0,PI/2);
  F.cor('d5ab7a').lofa([[-.452,.137],[.452,.137]],8).sai();
  for(const s of D)F.em(.267*s,.411,0,.044,0,PI/2).cor(breu).lofa([[-.034,.151],[.034,.151]],8).sai();
  F.cor(cedro).curva([[-.151,.238,-.132],[-.094,.659,-.174],[.113,.653,-.179],[.151,.224,-.143]],.036,5);
  F.sai();
}
function equipamento(F,s){
  F.em(5.264*s,0,1.276);
  for(const k of D){
    caixa(F,xisto,1.012*k,.138,0,.351,.48,.425);
    caixa(F,cedro,1.012*k,1.318,0,.179,2.24,.212);
    caixa(F,aco,1.012*k,2.284,0,.242,.183,.266);
  }
  caixa(F,breu,0,2.136,.046,2.315,.219,.258);
  caixa(F,cedro,0,.604,.066,2.084,.22,.264);
  caixa(F,pinho,0,.503,.206,2.127,.157,.687);
  if(s<0){
    for(const k of D){
      rebite(F,.481*k,2.009,.252,.07,bronze,.587);
      bornal(F,.481*k,1.393,.476,k<0?'8c3528':'587681');
    }
  }else{
    bornal(F,-.488,1.395,.47,'8d6338');
    rebite(F,-.489,2.013,.253,.072,bronze,.584);
    rebite(F,.238,2.06,.307,.089,aco,.62);
    for(let i=0;i<3;i++){
      const r=.322-.059*i;
      const R=serie(14,j=>serie(5,k=>{
        const a=j*PI/7+.054,b=k*PI*.4,r1=r+.052*cos(b);
        return [.31+r1*cos(a),1.665+r1*1.24*sin(a),.343+.069*i+.052*sin(b)];
      }));
      F.cor(i%2?mel:'d89952').pele([...R,R[0]],{t0:0,t1:0});
    }
    F.cor(cedro).curva([[.719,.462,.313],[.767,2.651,.227]],.066,6);
    F.cor(aco,.35).curva([[.765,2.495,.232],[.768,2.579,.226],[.771,2.762,.219]],[.091,.11,.02],6);
    F.cor(ferro).curva([[.734,1.988,.239],[.741,2.251,.238]],.091,6);
    caixa(F,bronze,.734,2.134,.179,.248,.121,.327,.28);
  }
  F.sai();
}
function mesa(F,p){
  abrigo(F);
  conselho(F);
  for(const s of D)equipamento(F,s);
  p.cartas=[0,1.06,1.35];
  p.bolsas=[[-5.21,0,3.12],[5.21,0,3.12]];
}

// Base da Lâmina. Os pórticos laterais enquadram a passagem para o salão.
// No centro, a rocha da montanha permanece visível desde a arena.
function capela(F,s){
  const basalto='30394c',rocha='474f64',cinza='657588';
  F.em(s*6.61,0,-1.858);
  // Piso contínuo, três paredes e banco de contemplação sob a empena.
  caixa(F,basalto,0,.061,0,6.633,.418,4.634);
  caixa(F,cinza,0,.261,.038,6.412,.183,4.481);
  caixa(F,xisto,0,.125,2.489,3.933,.334,.506);
  caixa(F,rocha,0,2.115,-1.933,6.345,3.702,.681);
  caixa(F,basalto,0,.587,-1.58,5.868,.615,.276);
  caixa(F,ferro,0,3.807,-1.554,6.17,.346,.358,.2);
  for(const k of D){
    caixa(F,basalto,2.871*k,2.027,-.134,.619,3.601,3.869);
    caixa(F,rocha,2.965*k,1.317,-.183,.638,1.913,3.628);
    caixa(F,laje,3.024*k,2.31,-.182,.68,.154,3.667);
    for(const z of [-1.845,.141]){
      caixa(F,basalto,3.156*k,1.128,z,.576,1.947,.484);
      caixa(F,ferro,3.171*k,2.052,z,.646,.228,.53,.28);
      caixa(F,pedra,3.142*k,2.221,z,.361,.177,.382);
    }
    // Cunhais de pedra com a face externa chanfrada.
    const x=k*2.646,z=1.739;
    volta(F,x,z,[[.139,.689],[.5,.689],[.678,.567],[.99,.567],[1.073,.476],
      [3.658,.476],[3.783,.543],[3.905,.543],[4.082,.685],[4.262,.685]],
      [basalto,rocha,laje,noite,basalto,ferro,latão,cinza,rocha]);
    F.em(x,0,z);
    placa(F,aco,.501,.119,[[-.172,1.329],[-.172,3.264],[0,3.526],[.172,3.264],[.172,1.329],[0,1.147]]);
    placa(F,azul,.566,.082,[[0,1.315],[-.079,1.443],[-.079,3.203],[0,3.373],[.079,3.203],[.079,1.443]]);
    for(const y of [1.703,3.049]){
      placa(F,latão,.608,.092,[[0,y+.24],[-.213,y],[0,y-.24],[.213,y]],.233);
      emblema(F,0,y,.635,.142,.178,.121,[neve,lago,anil,gelo]);
    }
    F.sai();
    placa(F,rocha,1.706,.56,[[1.156*k,4.16],[2.46*k,4.16],[2.46*k,2.845],[2.077*k,3.114]]);
    viga(F,ferro,1.286*k,4.061,2.227*k,3.124,1.993,.165,.181,.232);
    // Contrafortes das costas e seteiras para o interior da galeria.
    caixa(F,basalto,2.561*k,2.039,-2.166,.673,3.881,.532);
    caixa(F,cinza,2.561*k,1.034,-2.237,.81,.213,.56);
    F.em(1.495*k,0,-2.246,0,PI);
    janela(F,2.34,.012,1.166,1.883,'4793aa');
    F.sai();
    // Reforço de proteção diante das seteiras. O arremate das lajes continua atrás.
    F.em(k*3.138,2.982,-.892,0,k*PI/2);
    placa(F,noite,.062,.135,[[-.405,-.489],[.399,-.489],[.399,.333],[0,.703],[-.405,.333]]);
    caixa(F,sombra,0,-.066,.137,.311,.72,.096);
    caixa(F,aco,0,-.486,.172,1.021,.115,.324,.22);
    caixa(F,neve,0,-.401,.206,1.066,.084,.374);
    F.sai();
    // A cobertura é talhada em três fiadas de lajes, com espelho de gelo no topo.
    cobrir(F,basalto,0,7.26,3.591*k,4.093,-.046,.396,4.925);
    cobrir(F,aco,0,7.509,3.701*k,4.244,-.036,.207,4.882,.14);
    for(const [a,y] of [[1.257,6.521],[2.448,5.471],[3.577,4.476]]){
      caixa(F,noite,a*k,y,-.043,.423,.172,4.953);
      caixa(F,estanho,a*k,y+.105,-.014,.397,.105,4.956);
    }
    cobrir(F,neve,0,7.619,1.383*k,6.415,-.057,.153,5.003);
    cobrir(F,ferro,0,7.292,3.613*k,4.133,2.428,.468,.195,.25);
    cobrir(F,latão,0,7.291,3.606*k,4.13,2.533,.111,.103,.32);
    for(const u of [-1,1]){
      caixa(F,basalto,2.387*k,.553,.362+u*.753,.378,.462,.235);
    }
    caixa(F,laje,2.364*k,.842,.424,.556,.199,1.961);
  }
  caixa(F,rocha,0,4.169,-.053,6.794,.421,4.776);
  caixa(F,ferro,0,4.214,2.391,6.992,.249,.295,.302);
  caixa(F,latão,0,4.046,2.469,6.816,.092,.262,.297);
  // Empena dianteira e traseira, fechada de lado a lado.
  placa(F,basalto,-.044,4.646,[[-3.44,4.169],[3.44,4.169],[0,7.311]]);
  placa(F,rocha,2.293,.145,[[-3.042,4.452],[3.042,4.452],[0,7.149]]);
  F.em(0,0,-2.347,0,PI);
  for(const u of D){
    cobrir(F,ferro,0,7.193,3.462*u,4.167,.114,.284,.217,.21);
    cobrir(F,friso,0,7.188,3.481*u,4.162,.225,.091,.107,.22);
    placa(F,xisto,.051,.187,[[.129*u,4.544],[2.637*u,4.544],[.129*u,6.651]]);
    caixa(F,rocha,u*2.551,.584,.074,.916,.725,.322);
  }
  caixa(F,ferro,0,4.197,.075,6.844,.25,.338);
  caixa(F,latão,0,4.326,.141,6.817,.088,.251,.28);
  for(let j=-2;j<=2;j++){
    const h=1.62-.29*Math.abs(j);
    caixa(F,noite,j*.373,h*.5+4.73,.077,.219,h,.197);
  }
  F.sai();
  caixa(F,aco,0,7.507,-.051,.463,.496,5.081,.228);
  for(const [z,k] of [[2.565,1],[-2.524,-1]]){
    F.em(0,7.339,z,0,k<0?PI:0);
    placa(F,noite,.017,.143,[[-.331,.046],[-.157,.325],[.157,.325],[.331,.046],[0,-.303]]);
    rebite(F,0,.042,.113,.115,latão,.126,8);
    F.sai();
  }
  caixa(F,neve,0,7.785,-.061,.489,.132,5.127);
  for(const k of D){
    const x=1.724*k;
    placa(F,ferro,2.352,.149,[[.971*k,4.614],[2.342*k,4.614],[1.124*k,5.656]],.23);
    viga(F,friso,1.211*k,4.732,2.034*k,4.732,2.444,.082,.085,.206);
    // Velas sem fogo. No rito só permanece a Chama Skjoldr.
    for(const [a,h] of [[.025,.293],[.239,.181]]){
      volta(F,x+k*a,-.892,[[1.109,.08],[1.118+h,.078],[1.138+h,.028],[1.176+h,.023]],['ddb987',mel,carvao],6);
    }
  }
  caixa(F,basalto,0,.674,-1.091,4.169,.725,.799);
  caixa(F,pedra,0,1.054,-1.079,4.35,.176,.913);
  for(const k of D){
    caixa(F,xisto,k*1.662,.642,-.783,.511,.817,.489);
    caixa(F,cinza,k*1.662,.421,-.781,.609,.245,.561);
    caixa(F,aco,k*1.662,.934,-.741,.653,.166,.493,.23);
    rebite(F,k*1.662,.735,-.527,.085,latão,.096);
  }
  caixa(F,noite,0,.387,-.731,3.888,.201,.286);
  if(s<0){
    // Totem de Gelo com fitas deixadas pelos peregrinos sob o olho do Conclave.
    olho(F,5.484,2.426);
    totem(F);
    for(const k of D)for(const i of [0,1,2]){
      const [a,b,h]=[[.87,-1.183,.214],[1.158,-1.004,.157],[.916,-.879,.126]][i];
      volta(F,k*a,b,[[1.119,.094],[1.138+h*.59,.168],[1.125+h,.079]],[xisto,cinza],5);
    }
  }else{
    // Marca em relevo dos Guardiões. A lâmina pálida está inscrita no próprio escudo.
    ordem(F,0,5.466,2.399,1);
    for(const k of D){
      caixa(F,aco,k*1.35,2.46,-1.523,.132,2.69,.317);
      F.em(1.35*k,2.213,-1.388);
      caixa(F,noite,0,.932,-.12,.293,.389,.271);
      for(const l of D){
        rebite(F,l*.619,.949,.162,.082,ouro,.157);
        caixa(F,latão,l*.318,.903,.062,.107,.257,.156,.26);
      }
      placa(F,safira,0,.172,[[-.546,.946],[.546,.946],[.546,-.529],[0,-.972],[-.546,-.529]]);
      placa(F,azul,.104,.09,[[-.419,.799],[.419,.799],[.419,-.446],[0,-.781],[-.419,-.446]]);
      ordem(F,0,.101,.125,.405);
      caixa(F,bronze,0,.951,.061,1.315,.096,.202,.29);
      F.sai();
    }
    // Pedra de toque polida para os vigias de saída.
    volta(F,0,-1,[[1.095,.399],[1.318,.429],[1.446,.29],[1.486,.247]],
      [ferro,laje,estanho],8,.128);
  }
  F.sai();
}
function olho(F,y,z){
  F.em(0,y,z);
  placa(F,sombra,0,.182,[[0,1.292],[1.21,-.107],[0,-1.021],[-1.21,-.107]],.322);
  placa(F,lago,.103,.146,[[0,1.11],[1.047,-.1],[0,-.866],[-1.047,-.1]]);
  emblema(F,0,.087,.153,.918,.976,.116,[azul,gelo,safira,lago],.091);
  placa(F,sombra,.266,.084,[[-.714,.009],[-.251,.367],[.237,.367],[.714,.009],[.26,-.324],[-.26,-.324]]);
  placa(F,branco,.32,.069,[[-.581,.015],[-.18,.289],[.168,.289],[.58,.015],[.18,-.237],[-.17,-.237]]);
  rebite(F,0,.015,.37,.248,anil,.089,10);
  rebite(F,0,.015,.412,.142,sombra,.093,8);
  F.sai();
}
function ordem(F,x,y,z,t){
  F.em(x,y,z,0,0,0,t);
  rebite(F,0,0,.083,.99,latão,.283,10);
  rebite(F,0,0,.234,.903,ferro,.186,10);
  rebite(F,0,0,.329,.772,'303444',.127,10);
  placa(F,estanho,.417,.104,[[0,-.776],[-.157,-.48],[-.157,.257],[.157,.257],[.157,-.48]],.25);
  placa(F,gelo,.471,.08,[[0,-.702],[-.103,-.461],[-.103,.172],[0,.206]],.124);
  caixa(F,latão,0,.456,.405,.172,.392,.131,.23);
  caixa(F,neve,0,.244,.524,.928,.107,.125);
  rebite(F,0,.651,.429,.136,neve,.121,6);
  F.sai();
}
function totem(F){
  volta(F,0,-1.107,[[1.096,.595],[1.269,.582],[1.392,.466],[1.49,.481]],[ferro,aco,latão]);
  F.em(0,0,-1.08);
  F.lofa([[1.377,.404,.28],[1.785,.503,.339],[2.836,.394,.292],[3.331,.015,.015,.12,.09]],6,{
    cores:(i,j)=>[[lago,gelo,anil,azul,'7ed1ee',neve][(i+j)%6],.133,.155]});
  volta(F,0,0,[[2.144,.396],[2.183,.433],[2.343,.433],[2.388,.402]],[carvao,cedro,carvao]);
  for(const k of D){
    const c=k>0?'97442b':'bf7641';
    rebite(F,.164*k,2.242,.469,.082,c,.127);
    viga(F,c,.148*k,2.241,.263*k,1.579,.457,.133,.063);
    viga(F,breu,.147*k,2.254,.104*k,1.795,.476,.092,.071);
  }
  F.sai();
}
function calice(F){
  // A boca e o fundo da cuba são um único perfil contínuo.
  volta(F,0,0,[[-.176,1.345],[.12,1.345],[.247,1.232],[.319,1.049],[.488,.987],
    [.639,.726],[.858,.688],[.958,.797],[1.208,1.019],[1.512,1.153],
    [1.53,1.21],[1.618,1.216],[1.66,1.169],[1.756,1.175],[1.771,.94],[1.693,.88],
    [1.497,.839],[1.387,.716]],[noite,xisto,pedra,aco,ferro,azul,latão,aco,noite,ferro,
      latão,bronze,ferro,friso,noite,ferro,safira],10,.163);
  for(let i=0;i<10;i++){
    F.em(0,0,0,0,i*PI/5);
    if(i%2===0){
      placa(F,bronze,1.147,.181,[[0,1.914],[.246,1.482],[0,.921],[-.246,1.482]],.31);
      emblema(F,0,1.471,1.223,.18,.348,.178,[neve,gelo,lago,azul],.229);
    }else{
      placa(F,friso,1.162,.144,[[0,1.71],[.103,1.38],[0,1.208],[-.103,1.38]],.233);
      rebite(F,0,1.483,1.242,.064,ferro,.076);
    }
    F.sai();
  }
}
function escavacao(F){
  // As placas foram retiradas até a camada do mapa. As bordas quebradas
  // recuam para fora do retângulo reservado ao gelo e à picareta.
  caixa(F,noite,0,.047,0,5.792,.419,3.354);
  caixa(F,aco,0,.247,0,5.611,.182,3.148,.133);
  caixa(F,'82bcd6',0,.357,0,5.431,.126,3.016);
  for(const s of D){
    F.em(0,0,0,0,s<0?PI:0);
    const cantos=[[-2.746,-.685,-.807,.712],[-.579,1.463,1.613,.608],[1.73,2.725,2.655,.674]];
    for(const [i,[a,b,c,h]] of cantos.entries()){
      placa(F,[xisto,laje,pedra][i],1.362,.527,[[a,.306],[b,.306],[c,h],[a+.048,h-.045]]);
    }
    placa(F,noite,1.252,.335,[[-.736,.345],[-.512,.356],[-.611,.539],[-.793,.597]]);
    // Grampos baixos reúnem os trechos íntegros da moldura.
    for(const x of [-2.164,2.16]){
      caixa(F,ferro,x,.469,1.638,.203,.424,.115,.36);
      caixa(F,friso,x,.658,1.454,.216,.112,.459,.39);
      rebite(F,x,.45,1.701,.076,latão);
    }
    F.em(2.488,0,0,0,PI/2);
    placa(F,laje,0,.572,[[-1.162,.279],[-.011,.281],[.096,.677],[-1.017,.726]]);
    placa(F,pedra,-.008,.611,[[.067,.312],[1.151,.306],[1.077,.646],[.164,.609]]);
    F.sai();
    F.sai();
  }
}
function chama(F,p){
  const a=p.afastamento||0;
  for(const s of D){F.em(a*s,0,0);capela(F,s);F.sai();}
  p.chama=[-6.2-a,1.76,2.55];p.mapa=[6.2+a,.42,2.62];
  F.em(p.chama[0],0,p.chama[2]);calice(F);F.sai();
  F.em(p.mapa[0],0,p.mapa[2]);escavacao(F);F.sai();
}
BT.MARCOS.x20=(_,F,p)=>{
  if(p.k==='guarda')guarda(F,p);
  else if(p.k==='chama')chama(F,p);
  else if(p.k==='mesa')mesa(F,p);
  else if(p.k==='ponta')ponta(F,p);
};
})(window.BT);

// PROPOSTA · Moradias de Skjoldrun, térreo e sótão habitado. Metros, frente +Z.
(function(BT){
'use strict';
const {PI,hypot,atan2}=Math,D=[-1,1];
const ferro='15283d',aco='3c546e',zinco='7b9db5',xisto='495b70',basalto='334259',
 laje='7c92a6',gelo='b0d6ef',neve='edf9ff',breu='3e2528',cedro='77412c',mel='bb693b',
 bronze='bd723f',ouro='f3b45f',marfim='ffe6ae',luz='ffb85e',lume='91eaff';
const casas={
 guia:{h:5.563,cornija:3.47,teto:'285a62',beiral:'31868a',trave:'542c26',madeira:'964b2b',pano:'cd995f',peito:'a95934',eixo:.438},
 cristal:{h:6.241,cornija:3.92,teto:'165578',beiral:'348db0',trave:'163552',madeira:'8a4930',pano:'82abc4',peito:'387596'},
 estagem:{h:5.387,cornija:3.463,teto:'793835',beiral:'a94935',trave:'512624',madeira:'8d3825',pano:'ab6945',peito:'85502e'},
 vigia:{h:6.05,cornija:3.68,teto:'265477',trave:ferro,madeira:'9a5231',pano:'a5b8bf',peito:'235372'},
};
// Seções convexas em XY. O verso pode ser omitido quando embutido na parede.
function talha(F,c,P,z,Z,aberta=false,m=0,l=0){
 const a=P.reduce((q,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return q+x*v-u*y},0);
 const A=(a>0?P:[...P].reverse()).map(([x,y])=>[x,y,Z]),B=A.map(([x,y])=>[x,y,z]);
 F.cor(c,m,l);
 for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length;
   F.quad(A[i],B[i],B[j],A[j]);
   if(i*j){F.tri(A[0],A[i],A[j]);if(!aberta)F.tri(B[0],B[j],B[i]);}
 }
}
const r=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
function peca(F,c,x,y,w,h,z,Z,aberta=false,m=0){
 talha(F,c,r(x,y,w,h),z,Z,aberta,m);
}
function viga(F,c,x,y,u,v,w,z,Z,aberta=false){
 F.em(x,y,0,0,0,atan2(v-y,u-x));
 const l=hypot(v-y,u-x);peca(F,c,l/2,0,l,w,z,Z,aberta);F.sai();
}
// O encontro entre duas fiadas é uma aresta única. Sem chapas internas paralelas.
function fiadas(F,an,cores){
 for(let i=1;i<an.length;i++){
   const A=an[i-1],B=an[i];
   for(let j=0;j<A.length;j++){
     const k=(j+1)%A.length;
     F.cor(...(Array.isArray(cores[i-1])?cores[i-1]:[cores[i-1]])).quad(A[j],A[k],B[k],B[j]);
   }
 }
}
const quadra=(x,y,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]];
function parede(F,C){
 const L=C.cornija;
 const aneis=[[-.072,2.295,2.009],[.398,2.235,1.955],[.533,2.18,1.943],[.607,2.22,1.971],[.668,2.12,1.9],
   [L-.53,2.12,1.9],[L-.35,2.16,1.941],[L-.282,2.127,1.909]].map(([y,x,z])=>quadra(x,y,z));
 fiadas(F,aneis,[basalto,xisto,laje,C.trave,C.pano,C.trave,bronze]);
 const altura=C.h-.22;
 if(C===casas.cristal){
   // Mansarda com topo mais largo para admitir luz no sótão de inspeção.
   talha(F,C.peito,[[0,L-.36],[1.919,L-.36],[1.919,L-.206],[1.793,L-.136],
    [.986,C.h-.589],[0,C.h-.126],[-.986,C.h-.589],[-1.793,L-.136],[-1.919,L-.206],[-1.919,L-.36]],-1.913,1.923);
 }else talha(F,C.peito,[[-2.125,L-.328],[2.125,L-.328],[C.eixo||0,altura]],-1.913,1.923);
 for(const s of D){
   for(const t of D){
     const z=1.84*t;
     peca(F,C.trave,2.04*s,L/2+.054,.244,L-.808,z-.165,z+.165);
     peca(F,aco,2.04*s,.673,.321,.294,z-.202,z+.202);
   }
   // Janela a sotavento e travamento em cruz na parede cega.
   F.em(s*2.12,0,0,0,s*PI/2);
   janela(F,C,s*.525,1.727,0,1.23,1.24,luz);
   viga(F,C.trave,-s*1.695,L-.393,-s*.525,.613,.157,-.058,.083);
   viga(F,C.trave,-s*1.695,.624,-s*.525,L-.426,.115,-.037,.059);
   F.sai();
 }
 F.em(0,0,-1.9,0,PI);
 janela(F,C,0,1.598,0,1.644,1.24,luz);
 for(const s of D)viga(F,C.trave,1.926*s,.625,s*.937,L-.376,.157,-.049,.113);
 if(C===casas.cristal){
   for(const s of D)janela(F,C,s*.441,L+.677,.013,.552,1.249,lume);
 }else janela(F,C,0,L+.306,.013,.71,1.093,lume);
 F.sai();
}
// Caixilho chanfrado e caibro estreito sobre um peitoril de neve.
function janela(F,C,x,y,z,w,h,cor){
 const Q=(a,b,d)=>[[-a,-b],[a,-b],[a,.612*b],[0,b],[-a,.612*b]].map(([u,v])=>[x+w*.5*u,y+h*.5*v,z+d]);
 const A=[Q(1,1,-.031),Q(.816,.837,.117)];
 fiadas(F,A,[C.trave]);
 const B=A[1],p=(u,v)=>[x+u*w*.5,y+v*h*.5,z+.117];
 const c=.837*(1-.066*.388/.816),u=p(-.066,-.837),v=p(.066,-.837),a=p(-.066,c),b=p(.066,c);
 F.cor(cor,0,cor===luz?.91:.7);
 F.quad(B[0],u,a,B[4]);F.quad(v,B[1],B[2],b);
 F.cor(C.trave).quad(u,v,b,a);F.tri(a,b,B[3]);
 F.cor(C.trave).quad([x-.403*w,y+.014,z+.102],[x+.403*w,y+.014,z+.102],[x+.401*w,y+.049,z+.161],[x-.401*w,y+.049,z+.161]);
 F.quad([x-.401*w,y+.049,z+.161],[x+.401*w,y+.049,z+.161],[x+.403*w,y+.084,z+.102],[x-.403*w,y+.084,z+.102]);
 peca(F,neve,x,y-.461*h,w+.114,.09,z-.029,z+.209,true);
}
function porta(F,C){
 // Soleira de laje embutida na sapata. Frestas entre as tábuas e ferragens presas na folha.
 peca(F,laje,0,-.041,1.667,.082,1.802,2.604,true);
 const arco=(w,h,b)=>[[-w,b],[w,b],[w,h-.315],[0,h],[-w,h-.315]];
 talha(F,C.trave,arco(.823,2.621,-.039),1.862,2.036,true);
 talha(F,bronze,arco(.699,2.491,-.018),2.004,2.066,true,.23);
 talha(F,breu,arco(.653,2.436,-.027),2.017,2.093,true);
 const t=(x,d)=>[[x,-.013,d],[x,2.367-Math.abs(x)*.476,d]];
 const pranchas=[];
 for(let i=0;i<5;i++){
   const x=.249*(i-2);
   pranchas.push(t(x-.1245,i===0?2.08:2.096),t(x-.076,2.119));
 }
 pranchas.push(t(.593,2.119),t(.6225,2.08));
 for(let i=1;i<pranchas.length;i++){
   const [a,b]=pranchas[i-1],[d,e]=pranchas[i];
   F.cor(i%2?cedro:(i%4?C.madeira:mel)).quad(a,d,e,b);
   F.quad(e,[e[0],e[1],2.067],[b[0],b[1],2.067],b);
 }
 for(const y of [.417,1.715]){
   talha(F,ferro,[[-.641,y-.076],[.382,y-.056],[.56,y],[.382,y+.056],[-.641,y+.076]],2.082,2.146,true,.22);
   for(const x of [-.493,.337])joia(F,x,y,2.135,.049,.049,.051,ouro);
 }
 joia(F,.452,1.061,2.105,.094,.139,.084,ouro);
}
function joia(F,x,y,z,a,b,d,c=ouro){
 const p=[[x-a,y,z],[x,y-b,z],[x+a,y,z],[x,y+b,z]];
 for(let i=0;i<4;i++)F.cor(c,.22,.094).tri(p[i],p[(i+1)%4],[x,y,z+d]);
}
function cobrir(F,C){
 // Duas águas em três inclinações. A neve se acumula nas quebras do telhado.
 const h=C.h,L=C.cornija,H=C===casas.cristal?[[0,h],[.986,h-.459],[1.793,L],[2.666,L-.47]]:
   [[0,h],[.644,h-.773],[1.793,L],[2.666,L-.58]];
 for(const s of D){
   const t=(i,y,z)=>[H[i][0]*s+(C.eixo||0)*[1,.678,0,0][i],H[i][1]+y,z];
   const painel=(c,a,b,d,e)=>{F.cor(c);if(s<0)F.quad(a,b,d,e);else F.quad(e,d,b,a)};
   const faixas=[[-.23,-2.274],[-.23,2.49],[-.105,2.656],[-.063,2.664],[.09,2.652],[.09,-2.278],[-.23,-2.274]];
   for(let i=0;i<3;i++){
     const tons=[breu,C.trave,ouro,C.trave,i===0?neve:i===1?C.teto:C.beiral||'397192',C.trave];
     for(let j=0;j<faixas.length-1;j++){
       const A=faixas[j],B=faixas[j+1];
       painel(tons[j],t(i,...A),t(i,...B),t(i+1,...B),t(i+1,...A));
     }
   }
   for(let i=1;i<faixas.length-2;i++)painel(C.trave,t(3,...faixas[0]),t(3,...faixas[i]),t(3,...faixas[i+1]),t(3,...faixas[0]));
   // Neve mais funda na quebra do telhado e na beirada fria.
   for(const i of [2,3]){
     const [x,y]=H[i];
     talha(F,neve,[[s*(x-.103),y+.091],[s*(x+.039),y+.01],[s*(x+.049),y+.109],[s*(x-.112),y+.23]],-2.268,2.472);
   }
   // Os espigões sobem além da cumeeira e travam a empena.
   if(C!==casas.vigia)continue;
   const z=s===1?2.704:2.752;
   talha(F,C.trave,[[.624*s,h-.889],[.741*s,h-.781],[-.456*s,h+.664],[-.442*s,h+.363]],s===1?2.513:2.47,z);
   joia(F,2.392*s,L-.462,2.53,.118,.138,.189);
 }
 if(C===casas.estagem){
   talha(F,breu,[[0,h-.303],[.263,h-.099],[0,h+.202],[-.263,h-.099]],2.377,2.742);
   joia(F,0,h-.055,2.709,.126,.133,.125);
 }else if(C===casas.vigia)joia(F,0,h-.025,2.669,.143,.182,.169);
}


// Bandeirola da Névoa com duas caudas e gema de lume frio, presa na cumeeira.
function bandeirola(F,s,h){
 F.em(0,h,1.382);
 F.cor(ferro,.28).lofa([[-.27,.071],[1.294,.054]],4,{t0:0,t1:0});
 F.cor(lume,.11,.96).lofa([[1.206,.053],[1.336,.136],[1.552,0]],4,{t0:0,t1:0});
 const A=[[0,.507,0],[.225,.433,.044],[.774,.398,.224],[1.224,.495,.153],[1.834,.461,-.172]],
       B=[[0,1.189,0],[.225,1.188,.044],[.774,1.095,.224],[1.224,1.136,.153],[1.834,.992,-.172]];
 for(const v of D){
   const p=([x,y,z])=>[s*x,y,z+.014*v],u=A.map(p),b=B.map(p);
   const aba=(c,a,d,e,f)=>{F.cor(c,0,.15);if(s===v)F.quad(a,d,e,f);else F.quad(f,e,d,a)};
   for(let j=0;j<3;j++)aba([ouro,'d7472d','a62e2c'][j],u[j],u[j+1],b[j+1],b[j]);
   const m=p([1.452,.759,.031]);
   aba('d34b2e',u[3],u[4],m,b[3]);aba('ef6342',m,b[4],b[3],m);
 }
 F.sai();
}
function cinzeiro(F,x){
 F.em(x,0,2.236);
 // Taça de cinzas em pedestal baixo. Peitoril e chapéu impedem que a brasa encoste na parede.
 F.lofa([[-.054,.371],[.161,.425],[.592,.225],[.772,.415],[.839,.431],[.803,.251]],6,
  {cores:i=>[[basalto,xisto,aco,bronze,ferro][i],.14],t0:0});
 F.cor('ff6126',.03,1.5).lofa([[.772,.264],[.915,.267],[1.112,.157,.156,.032],[1.253,0,0,-.051]],4,{t0:0,t1:0});
 F.cor('ffd654',0,1.56).lofa([[.836,.092,.084,.033,.174],[.938,.096,.099,.027,.187],[1.119,0,0,-.018,.157]],4,{t0:0,t1:0});
 for(const s of D)peca(F,ferro,s*.344,1.103,.071,.815,-.162,-.067);
 F.lofa([[1.41,.461],[1.49,.471],[1.805,.139]],6,
    {cores:i=>[[bronze,ferro,zinco][i],.28]});
 F.sai();
}
function vigia(F,C,s){
 const y=C.cornija;
 // Tribuna de vigia avança além da parede. Travessas laterais recebem as mãos francesas.
 peca(F,C.trave,0,y-.173,2.67,.238,1.817,2.499,true);
 for(const a of D){
   F.em(a*1.059,y-.23,1.885,0,PI/2);
   viga(F,C.madeira,0,-.637,-.44,.021,.148,-.069,.069);F.sai();
 }
 talha(F,C.trave,[[-1.144,y-.123],[1.144,y-.123],[.924,y+.735],[0,y+1.082],[-.924,y+.735]],1.854,2.377,true);
 for(const i of [-1,0,1]){
   const x=.599*i;
   talha(F,i?luz:marfim,[[x-.233,y+.05],[x+.233,y+.05],[x+.219,y+.543],[x,y+.743-Math.abs(i)*.111],[x-.219,y+.543]],2.343,2.415,true,0,.86);
 }
 peca(F,neve,0,y-.046,2.545,.068,2.301,2.518,true);
 // Insígnia de guarda fixada sobre a entrada. As asas acompanham a inclinação da verga.
 for(const a of D){
    talha(F,C.trave,[[a*.018,2.548],[a*.768,2.887],[a*.833,3.069],[a*.007,2.838]],1.857,1.995,true);
    talha(F,bronze,[[a*.113,2.664],[a*.665,2.909],[a*.724,3.009],[a*.129,2.778]],1.947,2.027,true);
 }
 joia(F,0,2.721,1.944,.138,.33,.184,lume);
 janela(F,C,-s*1.39,1.691,1.9,.824,1.254,lume);
 cinzeiro(F,s*1.381);
 bandeirola(F,s,C.h);
}
function chamine(F,x,z,h){
 F.em(x,h,z);
 const perfil=[[-2.18,.247,.28],[.063,.265,.276],[.136,.315,.314],[.242,.336,.327],[.33,.258,.268]];
 const blocos=perfil.map(([y,w,d])=>quadra(w,y,d));
 fiadas(F,blocos,[xisto,ferro,bronze,neve]);
 F.cor(ferro).quad(...blocos.at(-1));F.sai();
}
// Varanda baixa. O forro de couro estende-se sobre a soleira, deixando passagem central.
function pouso(F,C,s){
 chamine(F,-1.212*s,-.727,5.274);
 F.em(0,3.133,1.827,.321);
 peca(F,breu,0,0,4.013,.147,0,1.327);
 for(const i of [-1,0,1]){
   peca(F,i?'8d3127':'b34028',1.307*i,.081,1.298,.055,.084,1.358);
   talha(F,i?'a0392a':'c6492b',[[1.307*i-.627,.052],[1.307*i-.53,-.105],[1.307*i,-.186],[1.307*i+.53,-.105],[1.307*i+.627,.052]],1.288,1.389);
 }
 F.sai();
 for(const a of D){
   F.em(1.634*a,0,1.897,0,PI/2);
   viga(F,C.trave,-.008,2.164,-.921,2.811,.14,-.08,.08);
   F.sai();
   janela(F,C,a*1.319,1.592,1.9,.83,1.11,luz);
 }
 janela(F,C,0,3.896,1.923,1.316,1.141,luz);
 // Banco invernal. Uma pele grossa se dobra sobre a frente, outra já está atada.
 F.em(s*1.424,0,2.268);
 for(const a of D)peca(F,breu,a*.406,.203,.17,.521,-.233,.243);
 peca(F,'98663b',0,.433,1.226,.177,-.319,.33);
 const pele=[[-.526,.264],[-.398,.135],[-.167,.226],[.157,.14],[.423,.247],[.517,.177]];
 for(let i=0;i<5;i++){
   const [x,h]=pele[i],[u,g]=pele[i+1],l=[x,.564,.411],r=[u,.564,.411];
   F.cor(i%2?'deb580':'eed2a1').quad(l,r,[u,.54,-.178],[x,.54,-.178]);
   F.quad([x,h,.348],[u,g,.348],r,l);
 }
 peca(F,'deb580',0,.525,1.041,.051,-.206,.385);
 F.sai();
 F.em(-s*1.367,.243,2.289,0,0,PI/2);
 F.lofa([[-.472,.185],[-.352,.308],[-.244,.304],[.244,.308],[.35,.304],[.467,.205]],5,
    {cores:i=>[['bb7d42',breu,'ce9c63',breu,'bb7d42'][i]]});
 F.sai();
 peca(F,ferro,0,1.285,1.51,.12,2.01,2.156,true);
}
function cristal(F,C,s){
 // A lente nas duas cores do gelo do Conclave assinala a oficina desde o alto.
 const y=4.617;
 const diamante=(a,b)=>[[-a,y],[0,y-b],[a,y],[0,y+b]];
 talha(F,ferro,diamante(1.072,1.119),1.871,2.104,true);
 talha(F,bronze,diamante(.96,1.008),2.056,2.143,true,.218);
 talha(F,aco,diamante(.857,.921),2.112,2.202,true,.12);
 const moldura=diamante(.833,.889).map(([x,y])=>[x,y,2.17]);
 for(let i=0;i<4;i++)F.cor(['2379a1','54ceff',neve,'9feafe'][i],.12,.513).tri(moldura[i],moldura[(i+1)%4],[0,y+.028,2.458]);
 // Perfil de cristal lapidado, vidro à sombra e uma face de corte de maior brilho.
 for(const x of D){
   janela(F,C,x*1.359,1.995,1.9,.814,1.174,x===s?luz:lume);
   viga(F,C.trave,x*.634,2.296,x*1.943,3.512,.158,1.857,2.029,true);
 }
 // Bancada de desbaste. Grampos baixos deixam a peça ao alcance de quem trabalha em pé.
 F.em(1.43*s,0,2.229);
 for(const a of D)peca(F,aco,a*.384,.396,.189,.912,-.226,.247);
 peca(F,breu,0,.853,1.152,.223,-.314,.351);
 peca(F,bronze,0,.971,1.228,.084,-.339,.413);
 F.em(-.109*s,.997,.146,0,.281);
 F.lofa([[-.047,.179],[.143,.248],[.441,.229],[.593,.087,.113,.073]],5,
  {t0:0,cores:(i,j)=>[[lume,'4b98da','b6f2ff','2878b3','61caff'][(4+j+i)%5],.103,.48]});
 F.sai();
 for(const a of D)peca(F,ferro,-.109*s+.266*a,1.089,.103,.271,.015,.249);
 F.em(s*.393,1.079,.071,0,.339*s,.151*s);
 peca(F,cedro,0,0,.095,.102,-.278,.315);
 peca(F,zinco,0,.015,.213,.145,.108,.232,false,.313);F.sai();
 F.sai();
 // No lado oposto, uma amostra bruta no berço de pedra com fita de couro.
 F.em(-1.381*s,0,2.195);
 F.lofa([[-.053,.398],[.38,.379],[.48,.424],[.567,.407]],5,
   {t0:0,cores:i=>[[xisto,laje,ferro][i]]});
 F.lofa([[.521,.297],[.718,.367],[1.016,.23,.224,-.047],[1.148,.111,.116,-.102]],5,
   {t0:0,cores:(i,j)=>[[gelo,'76b9d2','91d8ec','5691b7','c0e6f5'][(i+j)%5],.067,.209]});
 F.cor(mel).lofa([[.737,.304],[.764,.381],[.835,.351],[.85,.284]],5,{t0:0,t1:0});
 F.sai();
}
function guia(F,C,s){
 // Cobertura deslocada, com uma janela de três vãos e o enxaimel que ampara a água maior.
 const y=3.773;
 talha(F,breu,[[-.837,y-.54],[1.062,y-.54],[.978,y+.268],[.429,y+.936],[-.741,y+.091]],1.856,2.115,true);
 for(let i=0;i<3;i++){
   const x=i*.535-.416,h=[.128,.475,.408][i];
   talha(F,i===2?marfim:luz,[[x-.199,y-.353],[x+.199,y-.353],[x+.199,y+h],[x+.037,y+h+.129],[x-.199,y+h-.028]],2.077,2.157,true,0,.874);
 }
 peca(F,neve,.092,y-.469,2.038,.099,2.042,2.294,true);
 janela(F,C,s*1.366,1.458,1.9,.871,1.284,luz);
 // Trenó de travessia guardado em pé, com tábuas abertas e patins que se curvam junto ao apoio.
 F.em(-1.351*s,-.041,2.459,-.178);
 for(const a of D){
   F.em(a*.342,0,0,0,PI/2);
   talha(F,breu,[[-.041,0],[.064,0],[.064,1.947],[-.059,1.955]],-.054,.054);
   talha(F,'aa6431',[[.061,1.899],[-.132,2.207],[-.362,2.25],[-.297,2.107],[-.038,1.816]],-.077,.077);
   F.sai();
 }
 for(let i=0;i<6;i++)peca(F,i%2?mel:'96502b',0,.337+i*.256,.825,.184,.034,.123);
 for(const y of [.147,1.806])peca(F,aco,0,y,.876,.109,-.083,.099);
 F.sai();
 // Laçada de corda tratada no mesmo gancho que prende o trenó ao tirar a carga.
 peca(F,ferro,-s*1.351,1.744,.159,.102,1.879,2.443,true);
 const arco=Array.from({length:11},(_,i)=>{
   const a=PI*2*i/10;
   return [-s*1.351+.267*Math.sin(a),1.316+.438*Math.cos(a),2.494-.083*Math.cos(a)];
 });
 F.cor('ffcb73').curva(arco,.074,4,{t0:0,t1:0});
 const segunda=arco.map(([x,y,z])=>[x*.785-.291*s,y*.861+.197,z-.022]);
 F.cor('ce8f4a').curva(segunda,.044,3,{t0:0,t1:0});
 peca(F,breu,-s*1.351,1.708,.115,.211,2.346,2.527);
 // Bastão de sondagem com ponteira no chão e cabo de couro contra a parede.
 F.em(s*2.153,-.058,2.277,-.118,0,.083*s);
 F.lofa([[0,.035],[.343,.068],[1.647,.057],[2.018,.098],[2.072,.094]],5,
   {t0:0,cores:i=>[[aco,breu,bronze,lume][i],.094]});F.sai();
}
BT.MARCOS.x20_casas=(F,p)=>{
 const C=casas[p.k];
 if(!C)return;
 parede(F,C);porta(F,C);cobrir(F,C);
 if(p.k==='vigia')vigia(F,C,p.lado);
 if(p.k==='estagem')pouso(F,C,p.lado);
 if(p.k==='cristal')cristal(F,C,p.lado);
 if(p.k==='guia')guia(F,C,p.lado);
};
})(BT);
