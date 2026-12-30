// Kaldorae · O fio que acaba. PROPOSTA de cena a partir da ficha e da planta do Bonfire.
// O lote já entrou em F. As medidas e os encaixes de p são locais em metros, com a frente em +Z.
(function(B){
'use strict';
const {sin,cos,PI,tan,hypot}=Math, par=[-1,1], seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const sombra='18263d',noite='273755',lousa='4a5a7a',pedra='798ba9',marmore='aebed4',neve='d6ecf8',
  ferro='344362',bronze='a46b40',latao='d6a75d',ouro='ffcf7d',papel='ffebbd',ambar='ffb651',
  rubi='b5383b',vinho='802942',ameixa='4a263f',ceu='7fd0ff',azul='3a5a9a',gelo='cff9ff',
  tinta='22447a',lago='488cae',iris='ac75df',rosa='ff9ac8';
const ponto=(x,y,z)=>({x,y,z});
const quadrado=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const circulo=(x,y,r,n=8,t=PI/n)=>seq(n,i=>[x+r*cos(2*i*PI/n+t),y+r*sin(2*i*PI/n+t)]);
const losango=(x,y,w,h)=>[[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
const estrela=(x,y,w,h,k=.27)=>[[x,y-h],[x+w*k,y-h*k],[x+w,y],[x+w*k,y+h*k],[x,y+h],[x-w*k,y+h*k],[x-w,y],[x-w*k,y-h*k]];
const aponta=(x,y,w,h,b=h*.24)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h-b],[x,y+h],[x-w/2,y+h-b]];
function pinta(F,c){if(Array.isArray(c))F.cor(...c);else F.cor(c);}
function orienta(A){
  const s=A.reduce((a,[x,y],i)=>{const [u,v]=A[(i+1)%A.length];return a+x*v-y*u;},0);
  return s<0?A.slice().reverse():A;
}
function liga(F,P,Q,omite=[]){
  for(let i=0;i<P.length;i++)if(!omite.includes(i)){const j=(i+1)%P.length;F.quad(P[i],P[j],Q[j],Q[i]);}
}
// Relevos aderem somente pelo perímetro. A parede continua como fundo.
function chapa(F,c,A,z,d,tras=false,omite=[]){
  A=orienta(A);pinta(F,c);
  const P=A.map(a=>[...a,z]),Q=A.map(a=>[...a,z+d]);
  liga(F,P,Q,omite);
  if(A.length===4){F.quad(...Q);if(tras)F.quad(...P.reverse());}
  else{
    const T=window.THREE;
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(A.map(a=>new T.Vector2(...a)),[])){
      F.tri(Q[i],Q[j],Q[k]);if(tras)F.tri(P[i],P[k],P[j]);
    }
  }
}
function barra(F,c,x,y,w,h,z,d,tras=false,omite=[]){chapa(F,c,quadrado(x,y,w,h),z,d,tras,omite);}
function rebite(F,x,y,z,r=.08,c=latao,d=.05){chapa(F,[c,.68],circulo(x,y,r,6),z,d);}
function calota(F,A,inverte=false){
  if(inverte)A=A.slice().reverse();
  for(let i=1;i<A.length-1;i++)F.tri(A[0],A[i],A[i+1]);
}
// Perfil de torno em Y. Cada par [altura, apótema] define uma fiada ou virola.
// As tampas que encostam em outros corpos ficam abertas por construção.
function torno(F,n,R,topo=true,base=false){
  const sec=([y,r])=>seq(n,i=>{
    const a=(2*i+1)*PI/n;return [r*sin(a)/cos(PI/n),y,r*cos(a)/cos(PI/n)];
  });
  let P=sec(R[0]);
  if(base){pinta(F,R[1][2]);calota(F,P,true);}
  for(let j=1;j<R.length;j++){
    const Q=sec(R[j]);pinta(F,R[j][2]);liga(F,P,Q);P=Q;
  }
  if(topo)calota(F,P);
}
function mesa(F,x,z,R,topo=true,base=false){
  const sec=([y,w,d,t])=>[[t-w/2,d/2],[w/2-t,d/2],[w/2,d/2-t],[w/2,t-d/2],
    [w/2-t,-d/2],[t-w/2,-d/2],[-w/2,t-d/2],[-w/2,d/2-t]].map(([u,v])=>[x+u,y,z+v]);
  let P=sec(R[0]);
  if(base){pinta(F,R[1][4]);calota(F,P,true);}
  for(let j=1;j<R.length;j++){const Q=sec(R[j]);pinta(F,R[j][4]);liga(F,P,Q);P=Q;}
  if(topo)calota(F,P);
}
// Degraus saem da parede. A primeira face desce até a fundação.
function degraus(F,z,w,y,n,p){
  const marca=(u,v)=>[[-w/2,v,u],[w/2,v,u]];
  let [a,b]=marca(z+n*p,-.12);
  for(let i=0;i<n;i++){
    const [c,d]=marca(z+(n-i)*p,(i+1)*y),[e,f]=marca(z+(n-i-1)*p,(i+1)*y);
    F.cor(i%2?pedra:lousa);F.quad(a,b,d,c);F.cor(marmore);F.quad(c,d,f,e);
    F.cor(pedra);const [g,h]=marca(z+(n-i-1)*p,-.12),[j,k]=marca(z+(n-i)*p,-.12);
    F.quad(j,c,e,g);F.quad(k,h,f,d);a=e;b=f;
  }
}
function lanceta(F,x,y,z,w,h,vidro=ambar){
  chapa(F,ferro,aponta(x,y,w,h),z,.092);
  chapa(F,[vidro,.03,.84],aponta(x,y+.15*h,w*.58,h*.76),z+.092,.038);
  barra(F,marmore,x,y-.076,w+.19,.09,z,.19);
}
function porta(F,z,y,k,sinal=ceu){
  F.em(0,y,z,0,0,0,k);
  chapa(F,lousa,aponta(0,0,2.75,3.94,1.04),0,.24,false,[0]);
  chapa(F,[latao,.68],aponta(0,.042,2.46,3.613,.908),.24,.06);
  chapa(F,sombra,aponta(0,.078,2.29,3.425,.842),.3,.044);
  for(const s of par){
    chapa(F,azul,[[s*.028,.102],[s*1.024,.102],[s*1.024,2.53],[s*.028,3.296]],.344,.055);
    for(let i=0;i<2;i++)barra(F,[bronze,.61],s*.79,.534+i*1.599,.455,.114,.399,.072);
    rebite(F,s*.217,1.305,.399,.101,ouro,.108);
  }
  chapa(F,[sinal,.14,.73],estrela(0,2.5,.47,.511),.399,.072);
  F.sai();
}
// Aro vazio por dentro. Perfil fechado numa volta só, sem tampas no meridiano.
function aro(F,n,P){
  const volta=([h,r])=>seq(n,i=>[r*sin((2*i+1)*PI/n)/cos(PI/n),h,r*cos((2*i+1)*PI/n)/cos(PI/n)]);
  let A=volta(P[P.length-1]);
  for(const p of P){const Q=volta(p);pinta(F,p[2]);liga(F,A,Q);A=Q;}
}
function meridiano(F,p,y,parede,r,a,t,sol){
  // A inclinação muda em torno do próprio eixo de apoio. Pontas dos mancais
  // fecham contra as faces planas do aro e da torre, sem furar nenhuma delas.
  F.em(0,y,0,0,a);
  const lat=[latao,.84],cr=[sol?ouro:ceu,.24,sol?.28:.74];
  for(const s of par){
    F.em(0,0,0,0,0,-s*PI/2);
    torno(F,8,[[parede,.58],[parede+.27,.58,ferro],[parede+.48,.43,lat],[parede+.48,.244,bronze],
      [r-1,.244,ferro],[r-1,.32,lat],[r-.71,.32,lat],[r-.53,.189,bronze],[r,.189,ferro]],false);
    F.sai();
  }
  F.em(0,0,0,t);
  aro(F,36,[[.22,r,ferro],[-.22,r,ferro],[-.314,r+.146,lat],[-.314,r+.454,cr],[-.201,r+.592,lat],
    [.201,r+.592,cr],[.314,r+.454,lat],[.314,r+.146,cr]]);
  // As pontas do eixo aparecem como chaves do lado externo.
  for(const s of par){
    F.em(0,0,0,0,0,-s*PI/2);
    torno(F,8,[[r+.592,.241],[r+.767,.241,ferro],[r+.867,.162,lat],[r+.902,.135,[gelo,.15,.82]]]);
    F.sai();
  }
  F.sai();F.sai();
  p.aneis.push({centro:ponto(0,y,0),raio:r+.296,normal:ponto(sin(a)*sin(t),cos(t),cos(a)*sin(t))});
}
// A lente de Essência é biconvexa, com os dois polos fechados. A forquilha pousa na agulha.
function instrumento(F,p){
  const h=31.61,c=[latao,.77];
  for(const s of par){
    const tala=[[.41,29.13],[1.01,29.13],[2.076,30.73],[2.076,32.08],[1.891,32.392],[1.71,32.08],[1.71,30.879]]
      .map(([x,y])=>[s*x,y]);
    chapa(F,c,tala,-.238,.476,true,s===1?[0]:[5]);
    F.em(0,h,0,0,0,-s*PI/2);
    torno(F,8,[[1.47,.158],[1.71,.158,ferro]],false);
    torno(F,8,[[2.076,.219],[2.225,.219,ferro],[2.36,.135,c]]);
    F.sai();
    rebite(F,s*1.89,h,.238,.138,ouro);
  }
  const t=PI/2-.292;
  F.em(0,h,0,t);
  aro(F,16,[[.16,1.206,bronze],[-.16,1.206,bronze],[-.264,1.276,c],[-.16,1.47,bronze],
    [.16,1.47,c],[.264,1.276,ouro]]);
  torno(F,16,[[-.682,0],[-.512,.754,[rosa,.16,.74]],[-.221,1.106,['d65998',.1,.48]],
    [0,1.206,['92376f',.29,.45]],[.235,1.106,['a53579',.21,.65]],[.52,.745,['e75795',.18,.72]],
    [.656,.38,[rosa,.11,.72]],[.722,0,['ffd1ea',.1,.66]]],false);
  F.sai();
  p.foco=ponto(0,h+.722*cos(t),.722*sin(t));p.direcao=ponto(0,cos(t),sin(t));
}
function janela(F,p){
  // Sala de leitura sob o primeiro aro. A prateleira central não recebe nenhum livro.
  const z=4.08;
  F.em(0,0,z);
  chapa(F,sombra,aponta(0,4.83,3.2,4.085,.84),0,.145);
  chapa(F,[azul,.21,.12],aponta(0,5.753,2.901,2.968,.784),.145,.036);
  for(const s of par)chapa(F,[lago,.09,.48],[[.055*s,5.84],[1.368*s,5.84],[1.368*s,7.89],[.055*s,8.563]],.181,.035);
  chapa(F,[gelo,.25,.55],estrela(0,7.96,.341,.437),.216,.052);
  for(let i=0;i<2;i++)barra(F,bronze,0,4.957+i*.704,2.8,.114,.145,.418);
  for(const s of par)barra(F,ferro,s*1.363,5.309,.074,.59,.145,.396,false,[0,2]);
  for(let i=0;i<3;i++){
    const c=[azul,vinho,pedra][i];
    barra(F,c,-1.196+.191*i,5.224-.019*i,.176,.42-.038*i,.145,.357,false,[0]);
    barra(F,[ouro,.5],-1.196+.191*i,5.16,.161,.038,.502,.021);
  }
  barra(F,[latao,.55],.335,4.957,.874,.074,.563,.04);
  // Régua de Iolan. Pé no peitoril, tombo vedado pela ponta de trás.
  const x=-.94;
  barra(F,ferro,x,5.811,.636,.186,.256,.538,true,[0]);
  barra(F,[ouro,.55],x,6.849,.47,1.89,.319,.239,true,[0]);
  barra(F,tinta,x-.105,6.849,.108,1.789,.558,.027);
  for(let i=0;i<11;i++)barra(F,ferro,x+.145,6.071+i*.156,i%5===0?.181:.088,.035,.558,.03);
  barra(F,ferro,x-.105,6.924,.094,.094,.585,.018);
  barra(F,[rosa,.03,.54],x,6.924,.596,.094,.603,.02);
  p.regua=ponto(x,6.924,z+.623);
  // A Sineta de Densidade pende de um grampo sobre a abertura.
  const u=.875;
  barra(F,ferro,u,7.677,.39,.262,.216,.698);
  F.em(u,0,.732);
  torno(F,8,[[6.376,.479],[6.478,.479,[ouro,.6]],[6.535,.391,bronze],
    [6.977,.311,[latao,.59]],[7.151,.192,[ouro,.64]],[7.151,.096,bronze],[7.546,.096,ferro]],false,true);
  torno(F,8,[[6.083,.03],[6.155,.108,[ouro,.66]],[6.254,.108,[latao,.71]],[6.294,.049,bronze],[6.376,.049,ferro]],false);
  F.sai();F.sai();
  p.sineta=ponto(u,6.376,z+.732);
}
function observatorio(F,p){
  p.soleira=ponto(0,0,8.4);p.aneis=[];
  torno(F,8,[[-.21,7.46],[.51,7.46,lousa],[.57,7.46,pedra]]);
  degraus(F,7.46,3.79,.19,3,.94/3);
  // As guaritas das escadas laterais retomam as agulhas vermelhas da planta.
  for(const s of par){
    F.em(s*5.997,.57,.19);
    torno(F,8,[[0,1.315],[.517,1.315,lousa],[.875,1.018,pedra],[6.491,1.018,marmore],
      [6.59,1.214,pedra],[6.892,1.214,ferro],[7.009,1.383,latao],[7.327,1.383,vinho],[8.272,.834,rubi],
      [10.79,.09,vinho],[11.315,0,[latao,.71]]],false);
    for(let i=0;i<4;i++){
      F.em(0,0,0,0,i*PI/2);lanceta(F,0,3.66,1.018,.62,2.173,i===0?ambar:ceu);
      if(i%2===0){
        chapa(F,ferro,aponta(0,.959,.731,2.166),1.018,.092);
        chapa(F,vinho,aponta(0,1.04,.588,1.923),1.11,.037);
        chapa(F,[latao,.68],estrela(0,2.219,.202,.317),1.147,.067);
        rebite(F,.171,1.72,1.147,.045,ouro);
      }else chapa(F,lousa,losango(0,2.24,.318,1.001),1.018,.071);
      F.sai();
    }
    F.sai();
    // Balizas do patamar, a linha de latão orienta a leitura do norte.
    F.em(2.313*s,0,6.772);
    torno(F,8,[[.57,.424],[.74,.424,lousa],[.823,.331,latao],[1.523,.331,ferro],[1.657,.417,bronze],
      [1.739,.417,latao],[1.739,.254,ferro],[2.084,.296,[ceu,.2,.8]],[2.53,0,[gelo,.13,.68]]],false);
    F.sai();
    for(const i of [1,2]){
      F.em(i*s*.67,.57,5.898);mesa(F,0,0,[[0,.051,2.491,.012],[.031,.051,2.491,.012,i===1?latao:lousa]]);F.sai();
    }
  }
  torno(F,8,[[.57,4.08],[9.1,4.08,marmore],[9.215,4.44,pedra],[9.47,4.44,lousa],[9.566,4.362,[latao,.76]],
    [10.92,3.21,vinho],[11.232,3.21,lousa],[11.36,3.12,neve],[11.36,2.709,neve],
    [16.192,2.709,pedra],[16.398,2.94,lousa],[16.568,2.94,latao],[16.76,2.353,lousa],[21.62,2.353,marmore],
    [21.792,2.573,ferro],[21.921,2.573,latao],[22.132,2.194,lousa],[24.5,2.194,pedra],
    [24.68,2.825,ferro],[24.864,2.825,[latao,.78]],[25.131,2.987,vinho],[26.37,1.983,rubi],
    [28.466,.893,vinho],[28.697,1.228,bronze],[28.997,1.228,ferro],[29.13,1.173,[latao,.75]]]);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    if(i===0){porta(F,4.08,.57,1.015);janela(F,p);}
    else{
      for(const s of par)lanceta(F,s*.631,1.74,4.08,.844,2.269);
      lanceta(F,0,5.281,4.08,1.436,2.922,ceu);
      barra(F,lousa,0,.918,3.366,.603,4.08,.232);
      barra(F,ferro,0,4.536,3.365,.312,4.08,.158);
      barra(F,[latao,.48],0,4.553,3.313,.089,4.238,.037);
      for(const s of par)barra(F,lousa,s*1.484,6.756,.167,3.695,4.08,.095);
    }
    if(i%2){
      chapa(F,ferro,losango(0,13.84,.65,1.98),2.709,.132);
      chapa(F,[ceu,.18,.71],losango(0,13.84,.41,1.45),2.841,.071);
      if(i%4===3)lanceta(F,0,17.48,2.353,.933,3.112);
      chapa(F,[latao,.58],estrela(0,23.28,.66,.861),2.194,.105);
    }else{
      if(i%4===0){
        lanceta(F,0,12.145,2.709,.79,2.987,ceu);
        lanceta(F,0,17.497,2.353,.752,2.987,ceu);
        chapa(F,[latao,.73],losango(0,23.31,.47,.814),2.194,.116);
      }else{
        for(const s of par)rebite(F,0,19.21+1.426*s,2.353,.293,latao,.151);
      }
    }
    F.sai();
  }
  meridiano(F,p,14.2,2.709,7.285,0,.182,false);
  meridiano(F,p,19.16,2.353,9.561,-PI/4,-.163,true);
  meridiano(F,p,23.39,2.194,6.147,0,.118,false);
  instrumento(F,p);
}
// Torre do Anel de Lanternas. A variante distante conserva o mesmo perfil e os encaixes.
function lampiao(F,p){
  const perto=!p.longe,lat=[latao,.69],lamina=[ferro,.51],luz=[ambar,.08,.77];
  p.soleira=ponto(0,0,3.95);p.patamar=ponto(0,6.53,2.487);p.vidro=ponto(0,9.223,1.519);
  // Base com três degraus a caminho da ronda. Parede de granito abaixo da varanda.
  torno(F,8,[[-.209,2.813],[.54,2.813,lousa]]);
  degraus(F,2.813,2.14,.18,3,1.137/3);
  const base=[[.54,1.978],[5.29,1.978,'8a94ac']];
  if(perto)base.push([5.397,2.267,ferro],[5.584,2.267,bronze],[5.631,2.428,lat]);
  base.push([6.051,3.21,pedra],[6.319,3.393,ferro],[6.53,3.393,marmore]);
  torno(F,8,base);
  F.em(0,0,0,0,0,0,[.556,.738,1]);porta(F,1.978,.54/.738,1,ambar);F.sai();
  if(perto){
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,i*PI/4);
      if(i!==0){
        barra(F,lousa,0,.951,1.614,.772,1.978,.226);
        barra(F,pedra,0,1.437,1.613,.193,1.978,.126);
        if(i%2)lanceta(F,0,2.078,1.978,.609,1.859,ambar);
        else{
          chapa(F,ferro,aponta(0,2.078,.582,1.714),1.978,.061);
          barra(F,sombra,0,2.88,.17,1.129,2.039,.02);
        }
      }
      // Bandeiras de ronda sob a cornija. A última aba termina acima das seteiras.
      chapa(F,vinho,[[-.551,5.235],[-.551,4.583],[0,4.222],[.551,4.583],[.551,5.235]],1.978,.129);
      barra(F,lat,0,5.149,1.084,.115,2.107,.046);
      chapa(F,[ouro,.52],losango(0,4.754,.316,.247),2.107,.052);
      chapa(F,ameixa,losango(0,4.754,.143,.193),2.159,.034);
      F.sai();
    }
  }
  // Corpo luminoso facetado. O octógono superior abre para sustentar a aba da cobertura.
  const miolo=[[6.53,1.62],[7.469,1.62,ferro],[7.756,1.31,bronze],[8.055,1.31,lat],
    [8.541,1.519,['ee7c3a',.18,.53]],[9.832,1.519,luz],[10.371,1.31,[papel,.09,.67]],
    [10.559,1.31,lat],[10.729,1.622,ferro],[10.729,2.29,ferro],[10.862,2.413,ferro],[11.08,2.413,lat],
    [11.288,2.552,ameixa],[12.29,1.401,'99354a'],[14.101,.295,vinho],[14.302,.303,lat],[14.936,0,bronze]];
  torno(F,8,miolo,false);
  if(perto){
    // Oito colunas da varanda ligam a base do foco à aba cônica, entre elas há passagem de ronda.
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,(i+.5)*PI/4);
      F.em(0,0,1.976);
      torno(F,6,[[6.53,.214],[6.795,.214,bronze],[6.943,.162,lat],[7.712,.162,lamina],
        [7.844,.228,lat],[8.051,.228,bronze],[8.384,.127,ferro],[10.057,.127,ferro],
        [10.257,.192,lat],[10.464,.192,bronze],[10.729,.112,ferro]],false);
      F.sai();F.sai();
    }
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,i*PI/4);
      if(i===2||i===6||i===3||i===5){
        // As lâminas das venezianas descem para fora e tocam as laterais dos trilhos.
        for(const s of par)barra(F,lamina,s*.544,9.203,.127,1.203,1.519,.273);
        for(let j=0;j<3;j++){
          F.em(0,8.873+j*.342,1.708,.384);
          barra(F,[bronze,.58],0,0,.961,.114,-.086,.312,true,[1,3]);F.sai();
        }
      }else{
        chapa(F,[papel,.012,.87],losango(0,9.198,.298,.563),1.519,.031);
        for(const s of par)barra(F,[ouro,.33,.61],s*.477,9.181,.059,.945,1.519,.052);
      }
      F.sai();
    }
    // Alçapão na face interna da varanda para acesso pelo lance da ronda.
    F.em(0,6.53,-2.361,-PI/2);
    barra(F,ferro,0,0,1.112,.813,0,.033);
    for(let i=0;i<4;i++)barra(F,i%2?pedra:lousa,(i-1.5)*.234,0,.216,.643,.033,.021);
    for(const s of par)barra(F,lat,s*.351,.254,.133,.083,.054,.029);
    barra(F,bronze,-.117,-.213,.126,.07,.054,.036);
    F.sai();
    // O corrimão completa o perímetro, com passagem pelo lado de dentro.
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,i*PI/4);
      for(const x of [-1.163,0,1.163]){
        barra(F,ferro,x,7.079,.126,1.098,3.071,.137,true,[0,2]);
      }
      F.sai();
    }
  }
  aro(F,8,[[7.628,2.98,ferro],[7.628,3.271,ferro],[7.779,3.271,lat],[7.779,2.98,lat]]);
  if(!perto){
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,i*PI/4);
      barra(F,ferro,0,7.079,.229,1.098,3.072,.136,true,[0,2]);
      if(i%2)chapa(F,[ambar,.12,.66],aponta(0,2.14,.443,1.649),1.978,.073);
      F.sai();
      F.em(0,0,0,0,(i+.5)*PI/4);
      barra(F,ferro,0,8.6295,.217,4.199,1.875,.204,true,[0,2]);
      F.sai();
    }
  }
}
// Sala de tese da Academia. O desenho do piso se repete no vitral atrás do mestre.
const pinho='643a39',cedro='98563e',mogno='402939';
function hexagrama(F,p){
  const estrela6=(r,x=0,y=0)=>seq(12,i=>{
    const a=PI*i/6,d=i%2?r/Math.sqrt(3):r;return [x+sin(a)*d,y+cos(a)*d];
  });
  F.em(0,0,.66);
  torno(F,24,[[.36,2.043],[.384,2.013,ferro],[.395,1.977,noite]]);
  F.em(0,0,0,-PI/2);
  chapa(F,[ouro,.54,.14],estrela6(1.809),.395,.014);
  chapa(F,tinta,estrela6(1.463),.409,.011);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,0,i*PI/3);
    chapa(F,[ceu,.06,.66],[[0,1.264],[-.23,.826],[.23,.826]],.42,.014);
    chapa(F,[ceu,.14,.35],losango(0,1.885,.102,.062),.395,.021);
    F.sai();
  }
  F.sai();F.sai();
  p.hexagrama=ponto(0,.42,.66);p.aluno=ponto(0,.42,.66);
  // Painel em cristal. Seis nervuras escuras separam os gomos da rosácea.
  F.em(0,3.615,-3.523,0,0,0,[1,1,.465]);
  chapa(F,sombra,circulo(0,0,1.932,24),0,.119);
  chapa(F,[latao,.63],circulo(0,0,1.821,24),.119,.067);
  chapa(F,azul,circulo(0,0,1.724,24),.186,.058);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,0,i*PI/3);
    chapa(F,[i%2?ceu:lago,.05,.637],[[-.392,.735],[0,1.529],[.392,.735]],.244,.034);
    chapa(F,[i%2?lago:ceu,.14,.68],[[.178,1.565],[.474,.821],[1.265,.936],[.996,1.262],[.625,1.474]],.244,.036);
    F.sai();
  }
  chapa(F,ferro,circulo(0,0,.735,6),.244,.094);
  chapa(F,[papel,.1,.68],estrela6(.641),.338,.044);
  chapa(F,[ambar,.52],circulo(0,0,.25,6),.382,.07);
  F.sai();
}
function estante(F,s){
  F.em(s*4.695,0,-3.523);
  barra(F,mogno,0,1.844,4.048,2.968,0,.125,false,[0,1,3]);
  for(const l of par){
    barra(F,pinho,l*2.112,1.859,.176,2.998,0,.72,false,[0]);
    barra(F,[latao,.52],l*2.112,2.043,.079,2.249,.72,.041);
  }
  const lombadas=[vinho,cedro,azul,pedra,'397081',mogno,bronze,'495887'];
  for(let j=0;j<4;j++){
    const y=.483+j*.725;
    barra(F,j===3?bronze:pinho,0,y,4.048,.119,.125,.594,false,[1,3]);
    for(let i=0;i<15;i++){
      const m=(i*5+j*7+(s+1)*2)%11,x=(i-7)*.255;
      if((j*4+i*3+s+18)%13<2)continue;
      const h=.372+.016*m,d=.372+(m%3)*.024;
      barra(F,lombadas[(i*3+m+j)%8],x,y+.0595+h/2,.232,h,.125,d,false,[0]);
      if((m+j)%3)barra(F,[m%3?latao:papel,.36],x,y+.161,.212,.049,.125+d,.027);
    }
  }
  barra(F,cedro,0,3.294,3.977,.061,.125,.602);
  F.sai();
}
function tomo(F,k){
  // O caderno aberto mostra uma chama de rito numa página e uma figura geométrica na outra.
  F.em(0,0,0,-PI/2,0,0,k);
  barra(F,vinho,0,0,1.23,.805,0,.054);
  for(const s of par){
    const x=.302*s;
    barra(F,'cfa57e',x,0,.573,.748,.054,.066);
    barra(F,papel,x,0,.548,.731,.12,.019);
    for(let j=0;j<3;j++)barra(F,pinho,x,-.086-.078*j,j===2?.306:.417,.023,.139,.012);
    if(s===1){
      chapa(F,rubi,[[-.083,.108],[-.087,.187],[.019,.328],[.031,.226],[.087,.198],[.088,.11],[0,.053]].map(([a,b])=>[a+x,b]),.139,.012);
      barra(F,bronze,x,.025,.257,.028,.139,.013);
    }else{
      chapa(F,azul,losango(x,.155,.17,.139),.139,.014);
      chapa(F,papel,losango(x,.155,.082,.072),.153,.012);
    }
  }
  barra(F,bronze,0,0,.024,.774,.054,.078);
  F.sai();
}
function pulpito(F,p){
  F.em(0,0,-1.958);
  mesa(F,0,0,[[.36,1.426,.986,.166],[.474,1.426,.986,.166,ferro],[.547,1.172,.773,.162,latao],
    [.676,.938,.623,.118,pinho],[1.438,.938,.623,.118,cedro],[1.483,1.314,.811,.15,pinho],
    [1.523,1.664,1.104,.161,bronze],[1.644,1.664,1.104,.161,pinho]]);
  chapa(F,[ouro,.58],estrela(0,1.057,.267,.334),.3115,.036);
  F.em(0,1.644,0);tomo(F,1.18);F.sai();
  F.sai();
  p.caderno=ponto(0,1.81,-1.958);p.mestre=ponto(0,.36,-2.922);
}
function aula(F,p,s){
  const x=s*4.35;
  F.em(x,0,-.17);
  // Mesa e banco em cavaletes. O lado voltado ao hexagrama fica livre para levar o fio.
  for(const l of par){
    barra(F,pinho,1.217*l,.786,.183,.7,-.371,.742,true,[0,2]);
    barra(F,bronze,1.217*l,.398,.335,.076,-.409,.818,true,[0]);
    barra(F,lousa,1.101*l,.565,.236,.41,.963,.421,true,[0,2]);
  }
  mesa(F,0,0,[[1.136,3.24,1.086,.073],[1.206,3.24,1.086,.073,bronze],[1.27,3.136,.996,.057,cedro]],true,true);
  mesa(F,0,1.171,[[.77,2.799,.503,.078],[.9,2.799,.503,.078,pinho]],true,true);
  // O cristal e a vela ficam nas pontas opostas à passagem da turma.
  F.em(.314*s,1.27,.02);tomo(F,.823);F.sai();
  F.em(1.171*s,0,0);
  if(s===1){
    torno(F,6,[[1.27,.183],[1.339,.183,bronze],[1.442,.102,latao],[1.477,.177,ferro],
      [1.758,.135,[ceu,.09,.49]],[1.972,0,[gelo,.08,.55]]],false);
  }else{
    torno(F,8,[[1.27,.219],[1.346,.219,bronze],[1.404,.133,ouro],[1.72,.133,papel],
      [1.72,.061,ferro],[1.865,.103,[ambar,.06,.47]],[1.998,0,[papel,.04,.63]]],false);
  }
  F.sai();F.sai();
  p.bancada.push(ponto(x-.926*s,1.27,-.17));
}
function pinaculo(F,s){
  F.em(s*7.856,0,1.917);
  torno(F,8,[[.36,1.166],[.692,1.166,lousa],[.763,1.091,latao],[.942,.905,pedra],
    [6.98,.905,marmore],[7.064,1.061,ferro],[7.204,1.061,latao],[7.328,1.223,noite],
    [7.609,1.223,tinta],[8.482,.773,azul],[10.519,.314,tinta],[10.669,.362,bronze],
    [10.781,.362,latao],[11.532,.297,[ceu,.142,.586]],[12.202,0,[gelo,.21,.779]]],false);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    if(i%2===0){
      lanceta(F,0,3.831,.905,.536,2.385,ceu);
      chapa(F,ferro,aponta(0,1.446,.618,1.791),.905,.092);
      chapa(F,[latao,.61],estrela(0,2.309,.204,.539),.997,.059);
    }else barra(F,pedra,0,4.033,.183,4.913,.905,.054);
    F.sai();
  }
  F.sai();
}
function galeria(F,p){
  // O telhado de duas águas cobre a estante e a cátedra. A tese ocupa o pátio aberto.
  barra(F,pedra,0,3.0865,17.442,5.453,-4.135,.612,true,[0,2]);
  for(const s of par){
    barra(F,pedra,s*8.543,3.0865,.356,5.453,-3.523,3.662,false,[0,2]);
    barra(F,lousa,s*8.543,3.017,.314,5.179,.139,.071);
    for(let i=0;i<3;i++){
      const x=s*(3.201+1.502*i);
      lanceta(F,x,3.795,-3.523,.876,1.666,i===1?ceu:ambar);
      p.janelas.push(ponto(x,4.481,-3.393));
    }
    for(const turn of [-1,1]){
      F.em((8.543+.178*turn)*s,0,-1.728,0,turn*s*PI/2);
      for(const l of par)lanceta(F,.823*l,2.019,0,.891,2.917,l>0?ceu:ambar);
      F.sai();
    }
    F.em(s*7.549,0,-.659);
    torno(F,8,[[.36,.579],[.671,.579,ferro],[.744,.517,latao],[.968,.389,pedra],
      [5.03,.389,marmore],[5.109,.449,ferro],[5.25,.449,latao],[5.52,.62,lousa],[5.813,.62,pedra]],false);
    F.sai();
  }
  barra(F,noite,0,6.029,18.16,.432,-4.468,4.937,true);
  barra(F,[latao,.64],0,6.071,18.028,.126,.469,.078);
  F.em(0,0,0,0,PI/2);
  chapa(F,azul,[[-.419,6.245],[4.422,6.245],[2.255,8.672],[1.741,8.672]],-9.012,18.024,true,[0]);
  F.sai();
  for(const l of par){
    const dz=l===1?2.16:2.167, h=hypot(2.427,dz);
    F.em(0,7.4585,l===1?-.661:-3.3385,-Math.atan2(dz,2.427),l===1?0:PI);
    for(const n of [-8.72,-6,-3,0,3,6,8.72]){
      barra(F,tinta,n,0,.103,h-.085,0,.054);
    }
    // O vento junta neve logo abaixo da cumeeira.
    for(let i=0;i<6;i++){
      const x=-7.39+i*2.956;
      const w=i===0||i===5?1.134:1.269;
      const borda=seq(7,j=>[x+w*(j/3-1),h*.433-.369*Math.abs(sin((i+j+1)*7.344))]);
      chapa(F,neve,[...borda,[x+w,h*.487],[x-w,h*.487]],0,.064);
    }
    F.sai();
  }
  barra(F,tinta,0,8.769,18.024,.194,-2.255,.514,true,[0]);
  // A empena frontal se encaixa na testeira sobre a tribuna.
  barra(F,ferro,0,6.208,7.424,.074,.469,.276);
  chapa(F,lousa,[[-3.712,6.245],[3.712,6.245],[0,8.88]],.469,.276,true,[0]);
  chapa(F,[latao,.55],[[-3.177,6.314],[3.177,6.314],[0,8.619]],.745,.047);
  chapa(F,tinta,[[-2.741,6.451],[2.741,6.451],[0,8.41]],.792,.052);
  for(const s of par){
    const folha=[[.048,6.706],[.048,7.132],[.652,7.331],[1.167,7.246],[1.167,6.791],[.602,6.875]];
    chapa(F,[papel,.067,.27],folha.map(([x,y])=>[x*s,y]),.844,.062);
  }
  chapa(F,[ceu,.096,.583],estrela(0,7.649,.345,.366),.844,.064);
  // O acesso da biblioteca fica na rua de trás.
  F.em(0,0,0,0,PI);F.em(0,0,4.135,0,0,0,[1,1,.547]);porta(F,0,.36,.788);F.sai();
  for(const s of par){
    for(let i=0;i<3;i++)lanceta(F,s*(2.913+i*2.124),1.467,4.135,1.158,3.287,i===1?ambar:ceu);
    barra(F,lousa,s*4.937,.713,6.667,.654,4.135,.193);
    barra(F,ferro,s*4.937,5.18,6.667,.438,4.135,.163);
    barra(F,bronze,s*4.937,5.18,6.487,.129,4.298,.074);
  }
  chapa(F,[ouro,.387],estrela(0,4.461,.592,.774),4.135,.134);
  F.sai();
}
function academia(F,p){
  p.soleira=ponto(0,0,4.55);p.guia=ponto(4.86,.36,2.69);p.janelas=[];p.bancada=[];
  mesa(F,0,-.332,[[-.203,18.426,8.124,.723],[.236,18.426,8.124,.723,lousa],[.36,18.426,8.124,.723,pedra]]);
  degraus(F,3.73,6.781,.18,2,.41);
  F.em(0,0,0,0,PI);degraus(F,4.394,2.919,.18,1,.204);F.sai();
  galeria(F,p);
  hexagrama(F,p);pulpito(F,p);
  for(const s of par){pinaculo(F,s);estante(F,s);aula(F,p,s);}
}
// Cripta dos Ecos Silenciosos. As folhas de correr entram no vão entre as duas fachadas.
// A costura não muda de posição na troca entre o fim do II e o início do III.
const basalto='333d5c',xisto='47567b',bruma='7792b4',glacial='849fc9',fundo='16213c',
  ciano='70ebff',lacustre='266282',fosco='5d6a8c';
function folha(F,s,aberta){
  const d=aberta?3.826:0;
  F.em(s*d,0,0);
  // Ferragem embutida na guia de cima. Os roletes sustentam a folha sobre o fio.
  barra(F,basalto,s*1.99,3.047,3.942,5.576,-.191,.382,true);
  for(const x of [.827,3.122])barra(F,ferro,s*x,5.882,.564,.094,-.129,.258,true,[0,2]);
  for(const l of par){
    F.em(0,0,0,0,l===1?0:PI);
    const u=s*l;
    barra(F,fundo,u*1.99,3.034,3.763,5.421,.191,.046);
    for(let i=0;i<6;i++){
      const x=.466+.607*i;
      barra(F,i%2?noite:'2b3957',x*u,3.034,.587,5.245,.237,.066);
    }
    for(const y of [.608,5.437]){
      barra(F,xisto,u*1.988,y,3.616,.292,.303,.168);
      for(const a of [.413,1.382,2.526,3.533])rebite(F,a*u,y,.471,.078,latao,.058);
    }
    barra(F,[bronze,.64],3.652*u,3.018,.123,4.487,.303,.071);
    for(const v of [.988,5.062])barra(F,[bronze,.64],.33*u,v,.113,.397,.303,.075);
    // Quando as duas metades fecham, o sinete volta a ser um só losango.
    const diam=(r,h)=>[[.178,3.028-h],[r,3.028],[.178,3.028+h]].map(([x,y])=>[u*x,y]);
    chapa(F,ferro,diam(1.617,1.734),.303,.146);
    chapa(F,[latao,.72],diam(1.428,1.507),.449,.057);
    chapa(F,fundo,diam(1.295,1.34),.506,.037);
    chapa(F,[ciano,.15,.66],diam(.803,1.051),.543,.075);
    // Runas lapidadas no rebordo. Os traços de luz ocupam somente a cabeça e o pé.
    for(const k of par){
      const m=3.028+1.436*k;
      chapa(F,lousa,losango(u*2.52,m,.546,.677),.303,.068);
      chapa(F,[ceu,.08,.67],losango(u*2.52,m,.253,.46),.371,.033);
    }
    chapa(F,lousa,losango(u*2.52,3.028,.687,.383),.303,.117);
    rebite(F,u*2.52,3.028,.42,.202,bronze,.113);
    F.sai();
  }
  F.sai();
}
function epitafio(F,x,livro){
  F.em(x,0,1.244);
  chapa(F,fundo,aponta(0,.365,3.122,5.34,.61),0,.156);
  chapa(F,xisto,aponta(0,.491,2.925,5.023,.553),.156,.063);
  chapa(F,basalto,aponta(0,.636,2.721,4.657,.532),.219,.045);
  // Nimbo gravado no alto da estela. O elmo e o capuz se recortam no mesmo círculo.
  chapa(F,lacustre,circulo(0,4.129,.957,12),.264,.082);
  chapa(F,[lago,.26,.25],circulo(0,4.129,.831,12),.346,.041);
  const elmo=livro?[[0,4.867],[.573,4.358],[.678,3.714],[0,3.436],[-.678,3.714],[-.573,4.358]]:
    [[0,4.865],[.578,4.48],[.608,3.862],[.295,3.467],[-.295,3.467],[-.608,3.862],[-.578,4.48]];
  chapa(F,livro?glacial:marmore,elmo,.387,.152);
  if(livro){
    chapa(F,fundo,[[0,4.613],[.387,4.224],[.388,3.885],[0,3.631],[-.388,3.885],[-.387,4.224]],.539,.07);
    chapa(F,[ceu,.25,.37],[[0,3.795],[-.255,4.09],[.255,4.09]],.609,.036);
  }else{
    for(const s of par)barra(F,ferro,s*.349,4.047,.381,.236,.539,.088);
    chapa(F,pedra,[[-.164,4.519],[.164,4.519],[.09,3.843],[0,3.706],[-.09,3.843] ],.539,.155);
    for(const s of par)barra(F,[ciano,.08,.43],s*.321,4.039,.236,.062,.627,.033);
  }
  // O gorjal emerge da parte baixa do halo sem tocar as ombreiras.
  const pescoco=(y,a,b)=>[[-.208,y,b],[.208,y,b],[.208,y,a],[-.208,y,a]];
  const A=pescoco(3.114,.455,.492),C=pescoco(3.221,.455,.575),D=pescoco(3.412,.539,.575),E=pescoco(3.563,.539,.575);
  F.cor(bruma);liga(F,A,C);liga(F,C,D);liga(F,D,E,[2]);calota(F,E);
  barra(F,glacial,0,3.322,.416,.114,.575,.046);
  // O manto trapezoidal guarda o símbolo pessoal entre os punhos.
  chapa(F,pedra,[[-1.072,1.503],[1.072,1.503],[.899,2.89],[.636,3.127],[0,3.162],[-.636,3.127],[-.899,2.89]],.264,.183);
  chapa(F,ferro,[[-.752,1.638],[.752,1.638],[.623,3.114],[-.623,3.114]],.447,.047);
  for(const s of par){
    const b=[[.236,3.048],[.981,3.095],[1.248,2.723],[1.057,2.473],[.641,2.713]].map(([x,y])=>[x*s,y]);
    chapa(F,bruma,b,.494,.126);
    chapa(F,glacial,losango(.799*s,2.843,.287,.142),.62,.06);
    chapa(F,glacial,circulo(s*.865,2.151,.129,6),.447,.212);
  }
  if(livro){
    for(const s of par){
      chapa(F,[latao,.45],[[.023,1.899],[.023,2.449],[.378,2.608],[.641,2.578],[.641,2.016],[.329,2.064]].map(([x,y])=>[x*s,y]),.494,.147);
      for(let i=0;i<2;i++)barra(F,papel,s*.363,2.215+.158*i,.37,.048,.641,.033);
    }
  }else{
    chapa(F,[latao,.51],[[0,1.703],[-.557,2.035],[-.557,2.609],[0,2.792],[.557,2.609],[.557,2.035]],.494,.18);
    chapa(F,tinta,[[0,1.825],[-.447,2.125],[-.447,2.525],[0,2.662],[.447,2.525],[.447,2.125]],.674,.051);
    chapa(F,[gelo,.3,.27],estrela(0,2.284,.314,.342),.725,.071);
  }
  // A lápide guarda a profissão na placa de bronze, sem inscrição inventada.
  barra(F,ferro,0,1.004,2.114,.491,.264,.165);
  for(let i=-2;i<=2;i++)chapa(F,[latao,.58],losango(i*.356,1.004,.101,.137),.429,.053);
  F.sai();
}
function repouso(F,s){
  // Dois maciços separados pelo rasgo da porta. A face interna fica visível no III.
  for(const l of par){
    barra(F,basalto,6.484*s,2.85,5.108,6.158,l===1?.733:-1.244,.511,true,[2]);
  }
  F.em(8.668*s,0,0,0,PI/2);
  barra(F,xisto,0,2.85,1.466,6.158,-.37,.74,true,[1,2,3]);F.sai();
  barra(F,fundo,5.39*s,-.035,2.816,.328,-.711,1.422,true);
}
function portal(F){
  // A arquitrave pousa simultaneamente nos quatro pés de pedra.
  barra(F,ferro,0,6.241,18.196,.624,-1.389,2.778,true);
  // O arco lancetado prolonga os pilares. Os dois contrafortes tomam a altura da nave.
  chapa(F,basalto,[[-5.44,6.553],[5.44,6.553],[3.867,9.289],[0,12.114],[-3.867,9.289]],-1.141,2.282,true,[0]);
  for(const s of par){
    F.em(s*7.21,0,0);
    torno(F,8,[[6.553,1.359],[6.773,1.359,pedra],[6.939,1.188,latao],[7.183,1.188,lousa],
      [7.797,.784,bruma],[8.156,.536,glacial],[8.362,.633,lacustre],[8.426,.633,ceu],
      [9.12,.377,[ceu,.2,.29]],[9.848,0,[gelo,.13,.54]]],false);
    F.sai();
  }
}
function olharsilente(F){
  chapa(F,bruma,[[-5.094,6.701],[5.094,6.701],[3.591,9.148],[0,11.771],[-3.591,9.148]],1.141,.217);
  chapa(F,[latao,.7],[[-4.724,6.799],[4.724,6.799],[3.358,8.936],[0,11.392],[-3.358,8.936]],1.358,.075);
  chapa(F,fundo,[[-4.427,6.892],[4.427,6.892],[3.223,8.779],[0,11.104],[-3.223,8.779]],1.433,.117);
  chapa(F,lacustre,[[0,7.242],[1.598,7.678],[2.917,8.493],[1.32,9.211],[0,9.449],[-1.32,9.211],[-2.917,8.493],[-1.598,7.678]],1.55,.121);
  // Olho Silente. A pálpebra é uma fita inteira, sem lâminas cruzadas.
  chapa(F,[gelo,.16,.57],[[0,7.837],[2.246,8.574],[0,8.286],[-2.246,8.574]],1.671,.082);
  chapa(F,[ciano,.25,.64],losango(0,8.877,.281,.403),1.671,.076);
  chapa(F,[ceu,.15,.37],estrela(0,10.052,.284,.447),1.55,.06);
  for(const s of par){
    for(const x of [2.838,3.661])chapa(F,glacial,losango(s*x,7.427,.171,.299),1.55,.076);
  }
}
function faceCripta(F){
  for(const s of par){
    epitafio(F,s*7.171,s>0);
    // Réguas verticais de gelo antigo e índices da vigília.
    barra(F,xisto,4.649*s,2.994,1.189,5.561,1.244,.204);
    barra(F,fundo,4.649*s,3.151,.811,4.747,1.448,.135);
    for(let i=0;i<3;i++){
      const x=4.649*s,y=2.364+1.205*i;
      chapa(F,[i===1?lago:ceu,.16,.56],losango(x,y,.301,.514),1.583,.076);
      chapa(F,fundo,losango(x,y,.159,.214),1.659,.044);
    }
    mesa(F,4.635*s,1.969,[[-.164,1.344,.686,.121],[.17,1.344,.686,.121,xisto],
      [.218,1.213,.624,.153,bronze],[.784,1.213,.624,.153,bruma],[.852,1.338,.668,.134,ferro],
      [.913,1.338,.668,.134,glacial]]);
    chapa(F,basalto,losango(4.635*s,.497,.349,.214),2.281,.058);
    chapa(F,[latao,.71],losango(4.635*s,.497,.163,.119),2.339,.049);
    // Luz de vigília acima do plinto. A fenda de passagem permanece livre.
    F.em(4.635*s,0,1.969);
    torno(F,8,[[.913,.261],[1.039,.261,latao],[1.243,.197,ferro],[1.386,.298,bronze],[1.526,.244,[ceu,.14,.6]],
      [1.826,0,[gelo,.15,.62]]],false);
    F.sai();
    // Gelo que desce pela parede exterior.
    F.em(8.732*s,0,2.251);
    F.lofa([[-.153,.55],[.281,.55],[1.317,.424,.379,-s*.031,.021],[2.221,.281,.235,-s*.179,.021],
      [3.107,0,0,-s*.267,-.024]],6,{t0:0,t1:0,cores:(j,i)=>[[lacustre,bruma,lago,glacial,ceu][Math.min(4,j+(i===0?1:0))],.1,j===3?.18:0]});
    F.sai();
  }
  barra(F,latao,0,6.441,18.009,.137,1.389,.049);
  barra(F,pedra,0,6.128,17.95,.264,1.389,.071);
  for(let i=-4;i<=4;i++){
    const x=i*1.885;
    chapa(F,[ceu,.27,.26],losango(x,6.128,.403,.127),1.46,.049);
  }
  olharsilente(F);
}
function cripta(F,p){
  // O segmento que passa sob a porta encosta na soleira. As duas pontas ficam
  // sem tampas, reservadas para a costura que chega da sala e segue na caverna.
  barra(F,basalto,0,-.0815,7.86,.225,-.88,1.76,true,[1,3]);
  const trama=circulo(0,.073,.042/cos(PI/8),8);
  F.cor('ff9444',.11,.73);liga(F,trama.map(q=>[...q,-.88]),trama.map(q=>[...q,.88]),[5]);
  for(const s of par){repouso(F,s);folha(F,s,p.aberta);}
  portal(F);
  faceCripta(F);F.em(0,0,0,0,PI);faceCripta(F);F.sai();
  p.linha={entrada:ponto(0,.073,.88),saida:ponto(0,.073,-.88)};
  p.umbral=ponto(0,.031,0);
  p.placas=par.map(s=>ponto(s*7.171,1.004,1.726));
  p.vigilia=par.map(s=>ponto(s*4.635,1.526,1.969));
}
B.MARCOS.x22=function(cen,F,p){
  if(p.k==='observatorio')observatorio(F,p);
  if(p.k==='lanterna')lampiao(F,p);
  if(p.k==='academia')academia(F,p);
  if(p.k==='cripta')cripta(F,p);
};
})(window.BT);
