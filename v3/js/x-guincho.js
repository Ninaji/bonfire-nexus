// Drûmhuldar · PROPOSTA para a campanha, em metros. Frente em +Z.
// O lote p devolve encaixes locais, com o eixo Y saindo do solo.
(function(BT){
'use strict';
const {PI,cos,sin,hypot,atan2}=Math, D=[-1,1], serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const sombra='101828',ferro='202c3f',aco='435973',fio='90afc2',brilho='bdd9e3',
  xisto='343950',pedra='525973',laje='717994',granito='424b65',gume='9097ad',
  cobre='ad603a',bronze='da9254',ouro='f6c884',mogno='683531',madeira='a45631',mel='d78d48',
  neve='e4f3ff',gelo='95d3ed',azul='498bbb',safira='255580',veio='68d8f2',
  roxo='6e399a',uva='392852',lilas='ac7be6',cinza='d9ccbe';
function bloco(F,c,x,y,z,w,h,d,m=0,l=0){
  const face=s=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+w*a/2,y+s*h/2,z+b*d/2]);
  const t=face(1),b=face(-1);
  F.cor(c,m,l);
  for(let i=0;i<4;i++){const j=(i+1)%4;F.quad(b[i],b[j],t[j],t[i]);}
  F.quad(...t);F.quad(...b.reverse());
}
function chapa(F,c,z,d,pts,m=0,l=0,b=0){
  if(b){F.em(0,0,z).cor(c,m,l).chapa(pts,d,b).sai();return;}
  if(pts.reduce((a,[x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];return a+x*v-y*u;},0)<0)pts.reverse();
  const f=pts.map(a=>[...a,z+d/2]),t=pts.map(a=>[...a,z-d/2]);
  F.cor(c,m,l);
  for(let i=0;i<f.length;i++){
    const j=(i+1)%f.length;
    F.quad(f[i],t[i],t[j],f[j]);
    if(i>0&&j>0){F.tri(f[0],f[i],f[j]);F.tri(t[0],t[j],t[i]);}
  }
}
function viga(F,c,x,y,u,v,z,w,d,m=0,l=0){
  F.em((x+u)/2,(y+v)/2,z,0,0,atan2(v-y,u-x));
  bloco(F,c,0,0,0,hypot(v-y,u-x),w,d,m,l);
  F.sai();
}
function torno(F,x,z,p,n,cores,m=0,rx=0,y=0){
  // [altura, apótema]. Uma face plana sobre cada eixo principal.
  const k=cos(PI/n);
  F.em(x,y,z,rx).cor(cores.at(-1),m).lofa(p.map(([h,r])=>[h,r/k]),n,{cores:j=>[cores[j%cores.length],m]}).sai();
}
function pino(F,c,x,y,z,r,d,n=6,m=.33,l=0){
  F.em(x,y,z,PI/2).cor(c,m,l).lofa([[-d/2,r],[d/2,r]],n).sai();
}
function losango(F,c,x,y,z,w,h,d,m=0,l=0){
  chapa(F,c,z,d,[[x,y+h],[x+w,y],[x,y-h],[x-w,y]],m,l);
}
function gema(F,x,y,z,w,h,d,cores,l=.08){
  const q=[[x,y+h,z],[x-w,y,z],[x,y-h,z],[x+w,y,z]];
  for(let i=0;i<4;i++)F.cor(cores[i],.17,l).tri(q[i],q[(i+1)%4],[x,y,z+d]);
}
function tala(F,c,x,y,z,w,h,d,b,m=0,l=0){
  const a=w/2,t=h/2;
  chapa(F,c,z,d,[[x-a+b,y+t],[x+a-b,y+t],[x+a,y+t-b],[x+a,y-t+b],[x+a-b,y-t],[x-a+b,y-t],[x-a,y-t+b],[x-a,y+t-b]],m,l);
}
function argola(F,x,y,z,r,e,c=bronze){
  const contorno=serie(12,i=>[x+r*sin(i*PI/6),y+r*cos(i*PI/6),z]);
  const aro=contorno.map(([a,b,z])=>serie(5,j=>[a+(a-x)/r*e*cos(j*PI*.4),b+(b-y)/r*e*cos(j*PI*.4),z+e*sin(j*PI*.4)]));
  F.cor(c,.46).pele([...aro,aro[0]],{t0:0,t1:0});
}
// As duas cores do gelo também aparecem no prisma que sela o arco.
const cristal=[gelo,azul,safira,veio];
function torre(F,u){
  F.em(7.55*u,0,0);
  torno(F,0,0,[[-.184,4.04],[.28,4.04],[.44,3.97],[.94,3.97],[1.07,3.73],[1.13,3.73],
    [1.23,3.6],[3.37,3.6],[3.41,3.77],[3.64,3.77],[3.72,3.58],[8.37,3.58],[8.71,3.91],[9,3.91],
    [9.14,3.68],[9.3,3.68],[9.41,3.43],[11.53,3.43],[11.92,3.9],[12.14,3.9],[12.24,3.94],[12.39,3.94],
    [12.55,3.52],[13.12,3.5]],8,[xisto,granito,aco,laje,cobre,pedra,granito,laje,xisto,neve,pedra,granito,xisto,
      laje,bronze,ferro,granito,laje,xisto,bronze,neve,gume,ferro]);
  // Meias águas de gelo e uma camada de neve no beiral. Bandeirola de sentinela.
  torno(F,0,0,[[12.78,3.55],[12.98,4.03],[13.28,4.03],[13.36,3.93],[13.5,3.57],[15.02,2.33],
    [15.11,2.49],[15.26,2.49],[15.36,2.27],[17.48,.52],[17.58,.48],[17.74,.45],
    [17.97,.22],[18.01,.094],[19.16,.094],[19.24,.168],[19.45,.023]],8,
    [safira,azul,veio,neve,'76badd',safira,azul,neve,gelo,neve,ferro,bronze,ouro,ferro,bronze,ouro],.09);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,PI*i/4);
    // Oito mísulas seguram o coroamento, com frestas de vigia embaixo.
    for(const s of D){
      bloco(F,aco,1.056*s,12.6,3.62,.29,.79,.46);
      bloco(F,bronze,1.056*s,12.79,3.69,.307,.156,.44,.25);
    }
    if(i!==2&&i!==6){
      tala(F,xisto,0,10.57,3.445,1.16,2.12,.23,.33);
      tala(F,sombra,0,10.61,3.566,.66,1.61,.115,.29);
      bloco(F,(i+u===0 || i===3)?safira:'ffb459',0,10.58,3.63,.314,1.25,.053,0,.53);
      bloco(F,laje,0,9.759,3.61,1.29,.24,.462);
      bloco(F,neve,0,9.907,3.72,1.352,.13,.34);
    }
    if(i%2){
      // Contrafortes facetados, com desbaste abaixo do capitel.
      for(const t of D){
        const w=t*.91;
        chapa(F,granito,3.61,.4,[[w-.24,3.54],[w+.24,3.54],[w+.16,8.1],[w-.16,8.1]]);
        bloco(F,xisto,w,8.238,3.658,.51,.43,.592);
        bloco(F,laje,w,4,3.74,.53,.42,.47);
      }
      tala(F,xisto,0,6.17,3.618,.75,3.46,.237,.328);
      tala(F,ferro,0,6.29,3.745,.441,2.63,.102,.2);
      losango(F,bronze,0,6.93,3.816,.286,.43,.11,.32);
      losango(F,safira,0,6.93,3.872,.16,.27,.055,.12,.14);
    }
    // Desgaste do beiral, com pingentes de comprimentos diferentes.
    for(const [x,h] of [[.58,.69],[.99,.38]]){
      F.em(u*x,13.31,4.008).cor(gelo,.09).lofa([[-h*(1+.28*sin(i*3)),.012],[.052,.096]],4).sai();
    }
    F.sai();
  }
  F.em(0,0,0,0,.21);
  chapa(F,roxo,.01,.076,[[0,19.1],[1.42,19.18],[2.32,18.81],[1.49,18.43],[0,18.34]]);
  viga(F,bronze,.06,18.406,1.49,18.5,.008,.081,.112);
  losango(F,ouro,.729,18.77,.046,.379,.227,.044);
  F.sai();
  for(const t of D){
    F.em(0,0,0,0,t===1?0:PI);
    // O desenho do clã repete o corte da verga em duas alturas.
    bloco(F,ferro,0,8.115,3.74,2.72,.203,.412);
    for(const s of D)pino(F,bronze,1.201*s,8.12,3.938,.169,.13);
    chapa(F,uva,3.736,.137,[[-1.11,8.13],[1.11,8.13],[1.09,4.85],[0,4.13],[-1.09,4.85]]);
    chapa(F,roxo,3.802,.113,[[-.98,8.05],[.98,8.05],[.96,4.94],[0,4.31],[-.96,4.94]]);
    for(const s of D){
      bloco(F,bronze,s*.856,6.57,3.857,.066,2.91,.036);
      for(let i=0;i<2;i++)
        viga(F,i?ouro:lilas,0,4.714+i*.417,s*.681,5.27+i*.417,3.868+s*.005,.142,.041,.08,.075);
    }
    losango(F,ouro,0,6.793,3.86,.637,.96,.056);
    losango(F,uva,0,6.793,3.896,.445,.704,.044);
    losango(F,lilas,0,6.793,3.917,.212,.424,.016,0,.21);
    F.sai();
  }
  F.sai();
}
function posto(F,p){
  // Guichê aquecido, portinholas abertas e livro já selado sobre o balcão.
  F.em(7.55,0,0);
  bloco(F,ferro,0,1.855,3.745,2.55,2.067,.598);
  bloco(F,mogno,0,1.78,4,2.159,1.792,.17);
  bloco(F,'ec9242',0,1.885,4.073,1.837,1.53,.102,0,.4);
  bloco(F,sombra,0,1.526,4.133,1.801,.84,.068);
  for(let j=-2;j<=2;j++)bloco(F,ferro,j*.312,2.313,4.149,.069,.719,.152);
  bloco(F,madeira,0,1.978,4.19,2.076,.13,.158);
  for(const s of D){
    bloco(F,bronze,s*1.12,1.86,4.07,.177,1.984,.237,.15);
    bloco(F,mogno,s*.802,.421,4.152,.225,.958,.61);
    F.em(s*.916,0,4.209,0,-s*.848);
    bloco(F,madeira,s*.43,1.481,0,.895,.782,.11);
    for(const y of [1.24,1.764])bloco(F,ferro,s*.42,y,.023,.925,.105,.143);
    F.sai();
  }
  bloco(F,madeira,0,.904,4.292,2.68,.182,.95);
  bloco(F,mel,0,.993,4.381,2.699,.07,.819);
  bloco(F,xisto,0,2.835,4.08,3.13,.291,1.21);
  cobertura(F);
  bloco(F,mogno,-.18,1.053,4.42,.822,.083,.425);
  for(const s of D)bloco(F,'f9deae',-.18+.202*s,1.106,4.42,.391,.07,.381);
  torno(F,.443,4.38,[[1.02,.098],[1.094,.096],[1.174,.054],[1.203,.066]],6,[mogno,cobre,ouro]);
  viga(F,cinza,.439,1.196,.571,1.483,4.38,.037,.035);
  for(const s of D)for(let j=0;j<3;j++)
    bloco(F,mogno,-.192+.2*s,1.143,4.303+j*.08,.239-j*.021,.012,.019);
  F.sai();
  p.postigo=[7.55,1.028,4.52];
  function cobertura(F){
    bloco(F,laje,0,2.972,4.16,3.32,.131,1.273);
    bloco(F,neve,0,3.074,4.269,3.356,.134,1.14);
  }
  // Lâmpada de trabalho e ferragens para prender a corda dos animais.
  F.em(-7.55,0,0);
  bloco(F,aco,0,1.011,3.971,2.97,.42,.328);
  for(const s of D){
    pino(F,ferro,s*.959,1.072,4.17,.216,.275);
    pino(F,bronze,s*.959,1.077,4.328,.136,.131);
    argola(F,s*.959,.821,4.345,.238,.047);
  }
  bloco(F,ferro,0,1.796,3.78,.63,1.236,.509);
  torno(F,0,4.108,[[1.27,.26],[1.42,.33],[1.46,.29],[2.104,.272],[2.18,.331],[2.43,.181]],6,
    [cobre,ouro,'ffb655',bronze,ferro]);
  bloco(F,'ffdb74',0,1.775,4.377,.247,.562,.066,0,.76);
  F.sai();
}
function portao(F,p){
  p.fogos=[];
  for(const s of D){
    torre(F,s);
    bloco(F,granito,s*3.96,3.76,0,1.091,7.813,4.96);
    for(const t of D){
      F.em(0,0,0,0,t===1?0:PI);
      // Ombreiras em blocos pesados. Nervuras de aço guiam a grade de gelo.
      bloco(F,ferro,3.443*s,3.016,1.51,.31,6.31,2.32);
      bloco(F,aco,3.9*s,2.842,2.558,1.32,5.801,.857);
      bloco(F,xisto,3.96*s,.485,2.594,1.606,1.284,1.096);
      bloco(F,laje,3.96*s,1.142,2.683,1.458,.275,1.011);
      bloco(F,bronze,3.88*s,3.286,2.982,.152,4.14,.135,.32);
      losango(F,ferro,s*3.88,3.286,3.089,.491,.881,.257,.3);
      losango(F,bronze,s*3.88,3.286,3.223,.356,.712,.073,.23);
      gema(F,s*3.88,3.286,3.248,.237,.486,.156,cristal,.26);
      bloco(F,ferro,3.916*s,5.388,2.65,1.594,.591,.949);
      bloco(F,bronze,3.916*s,5.212,2.733,1.665,.153,.873,.31);
      chapa(F,laje,2.468,.79,[[s*3.15,5.53],[s*4.67,5.53],[s*2.54,8.059],[s*1.42,7.216]]);
      chapa(F,aco,2.841,.18,[[s*3.33,5.627],[s*4.26,5.627],[s*2.42,7.818],[s*1.741,7.277]]);
      viga(F,bronze,s*3.566,5.794,s*2.218,7.41,2.936,.115,.144,.25);
      F.sai();
    }
    // Bancada em balanço das fogueiras sobre o caminho de ronda.
    F.em(s*3.308,0,3.272);
    bloco(F,xisto,0,8.825,-.52,1.374,1.054,2.002);
    bloco(F,aco,0,9.391,-.18,1.712,.391,1.882);
    torno(F,0,0,[[9.568,.46],[9.738,.528],[9.951,.796],[10.133,.834],[10.261,.86],[10.261,.709],[10.032,.651]],8,
      [bronze,ferro,aco,bronze,ouro,cobre,sombra],.26);
    F.sai();
    p.fogos.push([s*3.308,10.032,3.272]);
  }
  // Travamento do gelo negro. A grade passa no vão entre as duas faces da muralha.
  for(let i=-4;i<=4;i++){
    const x=.72*i, y=5.66+.17*(i%2===0);
    torno(F,x,0,[[y,.034],[y+.67,.241],[y+.85,.275],[9.378,.275]],4,[azul,safira,'112639'],.27);
    for(const t of D)bloco(F,'3784aa',x,7.264,t*.265,.099,1.93,.084,.32,.12);
  }
  bloco(F,aco,0,6.52,0,6.998,.479,.764,.36);
  bloco(F,bronze,0,6.413,0,7.026,.095,.798,.35);
  for(const t of D){
    F.em(0,0,0,0,t===1?0:PI);
    for(let i=-4;i<=4;i++)pino(F,fio,i*.72,6.611,.401,.09,.12,4);
    chapa(F,granito,1.435,1.96,[[-4.81,7.3],[4.81,7.3],[4.81,9.314],[-4.81,9.314]]);
    bloco(F,xisto,0,7.59,2.474,5.248,.831,.72);
    bloco(F,fio,0,7.247,2.617,4.5,.184,.527);
    bloco(F,pedra,0,8.562,2.377,8.42,1.162,.42);
    bloco(F,laje,0,9.187,2.177,8.899,.214,1.193);
    bloco(F,neve,0,9.317,2.184,8.62,.159,1.221);
    for(let i=-2;i<=2;i++){
      bloco(F,granito,i*1.619,9.729,1.897,1.031,.911,.929);
      bloco(F,neve,i*1.619,10.175,1.878,1.083,.192,.953);
    }
    losango(F,ferro,0,8.873,2.842,2.01,2.122,.789);
    losango(F,bronze,0,8.873,3.254,1.742,1.824,.129,.21);
    losango(F,uva,0,8.873,3.334,1.472,1.561,.098);
    for(const s of D){
      viga(F,lilas,0,7.622,1.06*s,8.78,3.387+s*.005,.108,.069,.15,.1);
      viga(F,lilas,0,10.097,1.06*s,8.967,3.392+s*.005,.108,.067,.15,.1);
    }
    gema(F,0,8.873,3.371,.72,.908,.483,cristal,.3);
    F.sai();
  }
  bloco(F,xisto,0,8.887,0,8.32,1.376,1.133);
  posto(F,p);
}
// A boca da galeria deixa ao cenário os trilhos e a parede no fim do ramal.
function galeria(F){
  F.em(-6,0,0);
  // A face externa é uma lasca da montanha. Na interna o madeiramento segura a pedra.
  F.em(-2.922,0,-.581);
  F.cor(granito).lofa([[-.189,.911,3.69],[1.035,1.019,3.81],[4.48,.979,3.46],
    [5.646,1.032,3.131],[6.64,.88,2.71],[7.721,.621,2.416,.205],[8.589,.313,1.785,.399]],7,
    {e:5,cores:(j,i)=>[[xisto,pedra,granito,'414862',laje,granito,aco][(i*5+j)%7]]});
  F.sai();
  // Seguindo o veio. Ombreiras de corte plano e chanfros de descarga inclinados.
  for(const s of D){
    bloco(F,xisto,s*2.055,2.499,-1.172,.709,5.243,6.89);
    chapa(F,granito,-1.404,6.597,[[s*1.19,4.24],[s*1.777,3.425],[s*2.307,4.108],[s*1.736,5.481]]);
    for(const z of [-4.248,-1.317,1.674]){
      bloco(F,mogno,1.728*s,1.872,z,.339,3.81,.323);
      viga(F,madeira,1.744*s,3.548,.817*s,4.544,z,.291,.378);
      pino(F,ferro,s*1.747,3.426,z+.217,.089,.135,4);
      for(const y of [.511,3.392])bloco(F,aco,s*1.742,y,z,.441,.27,.404,.31);
    }
    // Junta de dilatação e cunha de contenção do pórtico dianteiro.
    bloco(F,aco,1.963*s,1.841,2.742,.641,3.934,.926);
    bloco(F,ferro,1.968*s,.423,2.771,.841,1.046,1.077);
    bloco(F,laje,1.931*s,1.005,2.944,.78,.249,.887);
    bloco(F,bronze,1.963*s,2.33,3.211,.117,2.91,.092,.31);
    bloco(F,xisto,s*1.96,3.63,2.778,.813,.492,1.122);
    pino(F,bronze,1.961*s,3.569,3.369,.17,.21);
    viga(F,aco,2.034*s,3.73,.978*s,4.98,2.774,.72,.94);
    viga(F,bronze,2.021*s,3.728,.973*s,4.976,3.295,.113,.117,.34);
    // Aletas laterais presas ao leito. Uma lâmpada em cada suporte.
    bloco(F,ferro,1.988*s,2.612,3.338,.273,.389,.387);
    torno(F,s*1.99,3.593,[[2.121,.157],[2.199,.239],[2.271,.215],[2.667,.188],[2.72,.245],[2.858,.107]],
      6,[cobre,bronze,'ffb667',bronze,ferro],.09);
    bloco(F,'ffcf71',s*1.99,2.475,3.784,.212,.324,.061,0,.85);
  }
  bloco(F,xisto,0,5.333,-1.378,4.79,1.429,6.84);
  for(const z of [-4.248,-1.317,1.674])bloco(F,madeira,0,4.55,z,2.073,.351,.419);
  for(const s of D)bloco(F,ferro,s*1.217,4.761,-1.637,.332,.31,6.351);
  bloco(F,aco,0,5.059,2.756,2.342,.771,1.039);
  bloco(F,bronze,0,4.99,3.279,2.284,.146,.132,.28);
  // Veio em lâminas de minério atrás da placa do ramal.
  for(const [x,h,r,a,c] of [[-2.45,7.84,.65,-.14,granito],[-1.44,7.24,1.01,.12,pedra],[-.21,6.54,.84,-.16,granito],[1.11,6.78,.89,-.19,laje]]){
    F.em(x,0,-.202);
    F.cor(c).lofa([[5.22+x*.036,r,2.68],[h-.55,r*.929,2.403,a*2],[h,r*.494,1.968,a*1.88]],6,{e:4});
    F.sai();
  }
  chapa(F,laje,2.493,1.1,[[-1.76,5.55],[-.336,6.34],[1.623,5.643],[1.301,5.165],[-1.263,5.121]]);
  losango(F,ferro,0,5.754,3.262,1.535,1.003,.697);
  losango(F,bronze,0,5.754,3.627,1.339,.843,.132,.18);
  losango(F,uva,0,5.754,3.708,1.124,.663,.075);
  // Picareta de prospecção talhada no escudete.
  viga(F,ouro,-.396,5.49,.324,6.023,3.766,.112,.076,.26);
  chapa(F,fio,3.813,.092,[[-.303,6.069],[.159,6.045],[.535,5.898],[.69,5.557],[.335,5.734]],.34);
  F.sai();
}
function freio(F,p){
  // Piso de manobra. O mestre da mina sobe pela escada à direita da bancada.
  const x=6.42;
  for(const s of D){
    const u=x+s*1.829;
    for(const z of [-1.28,1.396]){
      bloco(F,madeira,u,1.671,z,.463,3.568,.431);
      bloco(F,ferro,u,.265,z,.624,.746,.574);
      bloco(F,bronze,u,.618,z,.658,.098,.59,.27);
      bloco(F,aco,u,3.118,z,.515,.293,.587);
    }
    bloco(F,mogno,u,3.27,.213,.563,.426,4.416);
    viga(F,mogno,u,2.133,u-.987*s,3.267,1.473,.28,.43);
    pino(F,bronze,u,2.276,1.688,.099,.166);
  }
  bloco(F,ferro,x,3.266,2.115,5.374,.469,.443);
  bloco(F,cobre,x,3.227,2.319,5.39,.117,.084,.19);
  for(let i=0;i<10;i++)bloco(F,i%2?madeira:'bc6940',x-2.412+.534*i,3.543,.176,.52,.208,4.281);
  for(const s of D){
    bloco(F,aco,x+1.633*s,4.093,-1.664,.104,1.067,.126);
    bloco(F,aco,x+2.499*s,4.118,1.989,.132,1.099,.134);
    pino(F,ferro,x+2.492*s,3.294,2.341,.144,.117);
  }
  bloco(F,bronze,x,4.581,-1.654,5.171,.113,.161);
  for(const s of D){
    bloco(F,ferro,x+2.456*s,4.566,.128,.178,.157,3.833);
    bloco(F,aco,x+2.455*s,4.066,-1.632,.14,1.089,.151);
  }
  for(let i=0;i<4;i++)bloco(F,aco,4.618+i*1.036,4.104,2.154,.084,1.073,.089);
  bloco(F,bronze,5.914,4.584,2.148,4.127,.119,.143,.32);
  // Escada inclinada com os dois longarinos apoiados nas extremidades.
  F.em(8.43,0,3.126,-.211);
  for(const s of D)bloco(F,ferro,s*.424,1.874,0,.113,3.861,.155);
  for(let i=0;i<10;i++)bloco(F,i===9?bronze:madeira,0,.326+i*.361,.028,.831,.127,.169);
  F.sai();
  // Carcaça de redução. A tampa sai pelo lado do operador.
  const y=5.486;
  bloco(F,ferro,x,4.034,-.091,2.714,.821,2.146);
  tala(F,xisto,x,y,-.335,3.634,3.193,1.829,.656,.32);
  tala(F,aco,x,y,.579,3.361,2.972,.239,.599,.39);
  torno(F,x,.675,[[-.031,1.244],[.136,1.244],[.198,1.159],[.332,1.146],[.386,1.081],[.389,.91],[.317,.853],[.303,.249]],
    12,[cobre,bronze,ferro,aco,fio,bronze,ferro],.36,PI/2,y);
  pino(F,bronze,x,y,1.046,.534,.227,8);
  pino(F,ferro,x,y,1.179,.36,.128,8);
  pino(F,fio,x,y,1.26,.246,.098,6);
  for(let i=0;i<8;i++){
    F.em(x,y,0,0,0,i*PI/4);
    bloco(F,aco,0,.657,1.034,.141,.604,.156,.32);
    pino(F,bronze,0,.986,1.068,.074,.077);
    F.sai();
  }
  // Transmissão do freio até o eixo de içamento e união aparafusada no encontro.
  F.em(0,8,-.127,0,0,-PI/2);
  torno(F,0,0,[[.076,.278],[4.26,.278],[4.32,.368],[4.483,.368],[4.627,.291],[6.552,.291]],8,
    [aco,bronze,cobre,bronze,ferro],.37);
  F.sai();
  bloco(F,ferro,x,7.487,-.131,1.487,1.928,1.213);
  for(const a of [6.821,7.089,7.357,7.625])bloco(F,aco,x,a,-.127,1.669,.139,1.331);
  pino(F,bronze,x,8,.54,.452,.291,8);
  pino(F,ferro,x,8,.712,.273,.148);
  for(const s of D)for(const t of D)pino(F,fio,x+1.45*s,y+t*.621,.714,.077,.098);
  // Conduto de óleo, bujões e visor de nível. As tubulações entram pelas
  // laterais da tampa para não obstruir a retirada dos parafusos.
  for(const s of D){
    F.cor(cobre,.34).curva([[x+s*.54,8.13,-.367],[x+s*1.278,8.13,-.367],
      [x+s*1.61,7.913,-.367],[x+s*1.61,6.238,-.367]],.114,8);
    for(const a of [7.102,7.743]){
      torno(F,x+s*1.61,-.367,[[a-.104,.151],[a+.093,.151]],8,[bronze],.25);
    }
    pino(F,cobre,x+s*1.122,6.479,.724,.126,.097);
  }
  bloco(F,ferro,x+1.486,5.514,.756,.331,1.045,.226);
  bloco(F,mel,x+1.483,5.362,.885,.143,.631,.039,.07,.28);
  for(const a of [5.318,5.576,5.834])bloco(F,bronze,x+1.426,a,.908,.16,.049,.104);
  pino(F,aco,x,5.48,-1.232,1.184,.31,10);
  pino(F,ferro,x,5.48,-1.376,.607,.193,10);
  for(const i of [-1,0,1])bloco(F,xisto,x,5.472+i*.26,-1.483,1.188,.149,.11);
  // Alavanca junto à plataforma. O cabo permanece em repouso.
  bloco(F,ferro,4.708,4.003,1.317,.603,.823,.541);
  pino(F,bronze,4.71,4.26,1.644,.243,.219);
  viga(F,aco,4.711,4.21,5.013,5.072,1.787,.133,.14,.29);
  viga(F,mel,4.946,4.884,5.078,5.233,1.783,.228,.202);
  pino(F,ferro,4.714,4.245,1.871,.143,.118);
  // Nicho de peças sob a caixa, com duas gavetas de reposição.
  bloco(F,xisto,x,1.24,-.647,3.253,2.641,1.507);
  for(const s of D){
    bloco(F,aco,x+.783*s,1.213,.143,1.486,2.393,.214);
    bloco(F,ferro,x+.788*s,1.243,.261,1.331,2.11,.098);
    for(const a of [.77,1.763]){
      bloco(F,madeira,x+.787*s,a,.378,1.212,.922,.184);
      bloco(F,mogno,x+.788*s,a,.497,.626,.266,.094);
      bloco(F,bronze,x+.787*s,a,.569,.41,.137,.156,.28);
    }
  }
  bloco(F,aco,x,2.586,-.52,3.305,.178,1.891);
  // Tampo de madeira, com o centro livre para o martelo.
  F.em(6.65,0,3.39);
  for(const s of D){
    for(const t of D){
      bloco(F,mogno,.839*s,.438,.312*t,.18,1.026,.178);
      bloco(F,aco,.839*s,.144,.312*t,.227,.36,.229);
    }
    bloco(F,madeira,.836*s,.837,0,.219,.208,1.022);
    bloco(F,ferro,.994*s,.996,0,.128,.235,1.092);
    pino(F,bronze,.992*s,.985,.554,.054,.064);
  }
  bloco(F,madeira,0,.452,0,1.843,.156,.489);
  bloco(F,mel,0,1.003,0,2.315,.194,1.052);
  F.sai();
  p.banco=[6.65,1.1,3.39];
}
function guincho(F,p){
  galeria(F);
  for(const s of D){
    // Pórtico de duas águas com pés recuados para receber o empuxo do cesto.
    const x=3.5*s;
    for(const [z,w] of [[.302,.989],[-3.371,.771]]){
      bloco(F,madeira,x,5.168,z,w,10.592,w);
      bloco(F,xisto,x,.38,z,w+.339,1.067,w+.582);
      bloco(F,laje,x,.879,z,w+.359,.318,w+.613);
      bloco(F,ferro,x,1.196,z,w+.187,.459,w+.239);
      for(const y of [3.652,6.721,9.843]){
        bloco(F,ferro,x,y,z,w+.121,.281,w+.158,.29);
        bloco(F,bronze,x,y-.108,z,w+.135,.104,w+.172,.29);
        pino(F,fio,x,y+.036,z+w*.5+.088,.085,.08);
      }
    }
    F.em(x,0,0,0,PI/2);
    viga(F,mogno,-.314,5.748,3.382,.848,0,.442,.563);
    viga(F,mogno,-.342,10.277,3.379,5.33,0,.443,.551);
    for(const y of [5.505,9.68])bloco(F,madeira,1.556,y,0,4.483,.529,.635);
    F.sai();
    // Escoras de aço na frente, escoras de madeira nas costas.
    for(const [z,c] of [[1.017,aco],[-3.552,mogno]]){
      viga(F,c,x,5.641,s*1.047,7.91,z,.534,.469,.16);
      viga(F,c,x,10.446,s*1.351,8.019,z,.339,.377,.12);
    }
    bloco(F,ferro,x,10.34,.31,1.113,.393,1.321);
    bloco(F,aco,x,10.556,.316,1.187,.176,1.355);
    pino(F,bronze,x,10.344,1.002,.15,.147);
    bloco(F,aco,x,7.991,.724,1.247,1.241,1.133,.27);
    for(const h of [7.651,8.349])for(const t of D)pino(F,bronze,x+t*.31,h,1.334,.116,.197);
    // Embasamento dos dois discos. Os apoios projetam a face útil à frente da corrente.
    bloco(F,ferro,x,5.55,1.571,1.317,1.453,1.655,.24);
    tala(F,aco,x,5.55,2.372,1.354,1.372,.296,.246,.34);
    for(const t of D){
      bloco(F,cobre,x+t*.539,5.55,1.463,.168,1.495,1.013,.19);
    }
    viga(F,ferro,x,4.117,x,4.994,1.074,.482,.699);
    F.em(x,0,0,0,PI/2);
    viga(F,aco,-.74,3.899,-2.027,4.976,0,.264,.426);
    F.sai();
  }
  // Sapatas de bronze e travas posteriores do eixo central.
  for(const s of D){
    for(const z of [-3.337,.288])for(const y of [2.441,8.968]){
      bloco(F,mogno,s*3.503,y,z,.226,1.781,1.095);
      pino(F,bronze,s*3.505,y,z+.533,.098,.119,6);
    }
    for(const y of [5.37,7.94,10.282]){
      bloco(F,ferro,s*3.545,y,-3.712,.784,.739,.391);
      pino(F,bronze,s*3.532,y,-3.942,.144,.165,8);
    }
    for(const a of [5.165,5.931])pino(F,bronze,s*2.521,a,1.376,.097,.107);
    bloco(F,cobre,s*2.216,5.525,1.377,.121,1.198,.078,.21);
  }
  // Travessa do martelo. A face contínua entre as chapas recua até Z=1,373.
  bloco(F,aco,0,5.55,.779,8.106,1.278,1.188,.28);
  for(const y of [5.041,6.036])bloco(F,ferro,0,y,1.168,7.987,.198,.462,.24);
  for(const y of [5.526,8.015,10.377])bloco(F,madeira,0,y,-3.253,7.73,.648,.634);
  for(const s of D){
    viga(F,mogno,3.5*s,.857,-3.5*s,5.552,-3.374+.245*s,.392,.438);
    pino(F,bronze,3.509*s,5.599,-3.847,.223,.231);
  }
  bloco(F,ferro,0,8,.345,7.681,1.364,1.437);
  bloco(F,madeira,0,10.37,.149,8.643,.646,1.084);
  bloco(F,mogno,0,10.782,.195,8.866,.263,1.222);
  // Mancal aberto pela frente. A árvore móvel vem encostar no prato em Z=2,21.
  tala(F,aco,0,7.997,1.144,2.818,2.033,.347,.537,.32);
  torno(F,0,0,[[1.247,.809],[1.613,.809],[1.78,.61],[1.958,.612],[2.017,.691],[2.166,.682],[2.21,.558]],12,
    [ferro,aco,cobre,bronze,ferro,fio],.39,PI/2,8);
  for(const s of D)for(const t of D)pino(F,bronze,s*1.03,8+t*.391,1.344,.105,.191);
  p.eixo=[0,8,2.65];p.chapas=D.map(s=>[s*3.5,5.55,2.52]);
  // Treliça de vento no alto e lanternim de inspeção ao centro.
  for(const t of D){
    const z=t>0?.257:-3.277;
    for(const s of D){
      viga(F,madeira,0,12.422,4.181*s,10.632,z+.011*s,.429,.68);
      viga(F,aco,2.043*s,11.41,.742*s,10.519,z+.226,.187,.351);
      bloco(F,ferro,3.785*s,10.795,z,.457,.72,.844);
      pino(F,bronze,3.784*s,10.881,z+.464*t,.128,.196);
    }
    bloco(F,aco,0,11.517,z,.559,2.059,.849);
    losango(F,ferro,0,11.715,z+.396*t,.732,.821,.313,.23);
    losango(F,bronze,0,11.715,z+.553*t,.631,.697,.101,.21);
    losango(F,uva,0,11.715,z+.605*t,.456,.514,.106);
    losango(F,'ffd68c',0,11.715,z+.662*t,.24,.341,.086,0,.57);
  }
  bloco(F,ferro,0,12.539,-1.527,.853,.296,4.532);
  bloco(F,bronze,0,12.701,-1.55,.874,.125,4.599,.16);
  freio(F,p);
}
// Moldura lavrada em continuidade, de um pé ao outro. Em cada joelho as
// fileiras do perfil compartilham a mesma bissetriz. Não há tampas entre blocos.
function ogiva(F,x,z,w,h,f,perfil,cores,base=-.107,m=0,l=0){
  const b=.41421356237;
  const cantos=(e,d)=>[
    [x-w-e,base,z+d],[x-w-e,h+b*e,z+d],[x-w+f-b*e,h+f+e,z+d],
    [x+w-f+b*e,h+f+e,z+d],[x+w+e,h+b*e,z+d],[x+w+e,base,z+d]];
  const linhas=perfil.map(q=>cantos(...q));
  F.cor(cores[0],m,l).pele(serie(6,j=>linhas.map(s=>s[j])),{cores:(i,j)=>[cores[j%cores.length],m,l]});
}
const quartzo=['c0d4fa','a983e1','67419a','956dc6'];
function sinete(F,x,y,z,s){
  // A cunha partida da Guarda. Três pontos de talha marcam o ritmo do limiar.
  F.em(x,y,z,0,0,0,s);
  losango(F,ferro,0,0,0,1.45,1.735,.511);
  losango(F,cobre,0,0,.289,1.272,1.541,.146,.35);
  losango(F,ouro,0,0,.36,1.168,1.409,.074,.25);
  losango(F,uva,0,0,.408,1.053,1.297,.132);
  for(const t of D){
    chapa(F,fio,.477+t*.01,.051,[[t*.836,0],...(t>0?[[t*.18,.716],[t*.511,-.063],[t*.228,-.668]]:[[t*.228,-.668],[t*.511,-.063],[t*.18,.716]])],.29);
  }
  losango(F,ferro,0,0,.493,.406,.93,.114,.24);
  gema(F,0,0,.531,.34,.827,.258,quartzo,.19);
  F.sai();
}
function arcoMudo(F,z,interno){
  F.em(0,0,z);
  const w=interno?2.16:2.34,h=interno?4.35:5.049,f=interno?1.475:1.67;
  const A=(perfil,cores,y,m,l)=>ogiva(F,0,0,w,h,f,perfil,cores,y,m,l);
  // Entalhes no granito azul-preto. As juntas de bronze descem por dentro do arco.
  A([[.17,-.717],[1.37,-.717],[1.54,-.54],[1.54,.64],[1.264,.817],[.18,.817],[0,.651],[0,-.55]],
    [xisto,granito,pedra,granito,pedra,laje,granito,pedra],-.159);
  A([[.11,-.797],[.339,-.797],[.339,.881],[.188,.881],[.112,.793]],
    [aco,cobre,bronze,ouro,aco],-.138,.28);
  A([[1.01,.767],[1.308,.768],[1.233,.92],[1.034,.921]],[granito,aco,fio,aco],-.124,.27);
  A([[.42,.739],[.96,.739],[.96,.884],[.42,.884]],[xisto,ferro,ferro,xisto],-.148,.21);
  A([[.559,-.739],[.892,-.739],[.892,-.692],[.559,-.68]],[cobre,ferro,aco,ferro],-.128,.19);
  // O mote de queda se repete nas aduelas até o fecho da abóbada.
  for(const s of D){
    const x=s*(w+.687);
    for(const a of [.23,h-.188]){
      const b=a<1;
      bloco(F,xisto,x,a,-.023,1.748,b?.807:.622,1.741);
      bloco(F,aco,x,a,.054,1.816,b?.584:.392,1.814,.22);
      bloco(F,bronze,x,a+.181,.079,1.84,.11,1.836,.21);
      if(!b){
        losango(F,sombra,x,a-.018,1.005,.39,.509,.179);
        losango(F,cobre,x,a-.018,1.105,.31,.405,.076,.23);
        gema(F,x,a-.018,1.132,.206,.294,.132,quartzo,.11);
      }
    }
    for(let i=0;i<3;i++){
      const a=(interno?.915:1.026)+i*(interno?1.081:1.331);
      losango(F,i===1?bronze:gume,x,a+.274,.899,.21,.325,.073,.24);
      losango(F,uva,x,a+.274,.942,.118,.169,.041,.07,.1);
      for(const t of D)
        viga(F,lilas,x,a-.337,x+t*.195,a-.162,.897+.005*t,.079,.044,.12,.114);
    }
    for(let i=0;i<3;i++){
      const a=.26+i*(f-.12)*.5, X=s*(w+.486-a),Y=h+.486+a;
      F.em(X,Y,.89,0,0,-s*PI/4);
      losango(F,i===1?lilas:fio,0,0,.014,.198,.313,.081,.19,.134);
      F.sai();
    }
    // Agulhas que protegem o intradorso. As mais longas ficam no primeiro limiar.
    const k=interno?.673:1,u=x+s*.459;
    chapa(F,granito,-.074,1.097,[[u-.55,h+.097],[u+.493,h+.081],[u+.488,h+2.007*k],[u+.216,h+3.991*k],[u-.539,h+2.88*k]]);
    chapa(F,laje,.494,.217,[[u-.341,h+.29],[u+.332,h+.28],[u+.241,h+3.547*k],[u-.254,h+2.67*k]]);
    losango(F,aco,u,h+1.638*k,.605,.26,.829*k,.097,.19);
    losango(F,bronze,u,h+1.638*k,.658,.161,.63*k,.071,.19);
  }
  const y=h+f+1.071;
  // A coroa de cantaria segue o ângulo dos ombros.
  for(const s of D){
    chapa(F,xisto,-.133,1.124,[[.02*s,y-.271],[s*3.285,y-1.885],[s*2.463,y+.237],[s*.326,y+1.086]]);
    viga(F,granito,0,y+1.046,s*2.534,y+.217,-.082+s*.01,.368,1.272);
  }
  sinete(F,0,y+.17,.693,interno?.841:1.036);
  for(const s of D)
    viga(F,fio,s*.967,y+.456,s*2.141,y+.02,.654,.143,.19,.25);
  losango(F,pedra,0,y,-.659,1.042,1.223,.213);
  losango(F,aco,0,y,-.784,.778,.922,.085,.18);
  losango(F,bronze,0,y,-.842,.431,.616,.063,.31);
  F.sai();
}
function cela(F,s){
  F.em(s*5.499,0,0);
  // Parede da cela, pilar externo e abóbada de lajes cortadas na montanha.
  bloco(F,granito,0,2.15,-1.427,3.741,4.627,4.03);
  bloco(F,ferro,0,1.789,.588,3.133,3.741,.338);
  bloco(F,xisto,0,1.776,.771,2.968,3.688,.183);
  for(const t of D){
    bloco(F,pedra,t*1.539,1.818,.698,.423,3.914,3.607);
    bloco(F,aco,t*1.513,1.86,2.507,.351,3.604,.288,.16);
    bloco(F,xisto,t*1.532,.352,2.409,.604,.963,.874);
    bloco(F,laje,t*1.519,.723,2.437,.648,.146,.899);
    bloco(F,bronze,t*1.539,2.121,2.66,.088,2.601,.079,.25);
    viga(F,granito,t*1.551,2.864,t*.859,3.613,2.245,.467,.792);
    viga(F,aco,t*1.531,2.923,t*.877,3.607,2.639,.218,.134,.27);
    losango(F,bronze,t*1.541,2.794,2.705,.186,.269,.099,.19);
  }
  bloco(F,pedra,0,3.893,.643,3.821,.786,4.313);
  bloco(F,xisto,0,3.636,2.539,3.632,.35,1.045);
  bloco(F,bronze,0,3.789,2.766,3.686,.084,.714,.26);
  bloco(F,laje,0,4.154,2.56,3.862,.303,1.187);
  chapa(F,granito,-.554,5.816,[[-1.883*s,4.024],[-1.887*s,6.763],[.106*s,6.229],[1.899*s,4.93],[1.855*s,4.024]]);
  chapa(F,pedra,2.34,.567,[[-1.829*s,4.264],[-1.851*s,6.535],[.174*s,6.131],[1.771*s,4.582],[1.772*s,4.246]]);
  // Três lajes compridas da mesma pedreira, cada qual com sua face de talha.
  for(let i=0;i<3;i++){
    const x=s*(i*.959-1.046),h=7.662-i*.883;
    F.em(x,0,-.711);
    F.cor(i===0?granito:xisto).lofa([[4.433+i*.087,.632,2.218],[h-.609,.628,2.226,-.097*s],[h,.441,1.896,-.228*s]],6,{e:6});
    F.sai();
    bloco(F,xisto,x,4.879,2.628,.673,1.061,.219);
    bloco(F,aco,x,4.849,2.771,.482,.858,.116);
    losango(F,i===1?bronze:fio,x,4.882,2.831,.185,.307,.066,.27);
  }
  // Pilar de fora e talão do contraforte.
  chapa(F,xisto,-.339,6.651,[[s*1.51,-.179],[s*2.473,-.179],[s*2.212,4.658],[s*1.59,5.369]]);
  chapa(F,pedra,2.929,.693,[[s*1.628,-.147],[s*2.374,-.147],[s*2.039,4.31],[s*1.655,4.683]]);
  bloco(F,ferro,1.991*s,.524,3.164,.887,1.266,.672);
  bloco(F,laje,1.978*s,1.127,3.157,.949,.266,.729);
  F.sai();
}
function mantoDeVigilia(F,x,z,c,dobra){
  // Tecido dobrado sobre um cabide. A borda inferior cai em pregas.
  F.em(x,0,z);
  pino(F,cobre,0,2.939,-.075,.084,.518);
  F.cor(c).lofa([[.793,.264,.16,.026],[.914,.318,.179],[2.458,.251,.132],[2.642,.28,.167],[2.877,.114,.098]],7,
    {cores:(j,i)=>[j===0?dobra:i%2?c:dobra]});
  F.cor(dobra).lofa([[2.433,.292,.205],[2.583,.32,.237],[2.869,.153,.117],[2.95,.086,.096]],8);
  losango(F,bronze,0,2.561,.236,.083,.128,.071,.23);
  F.sai();
}
function guarda(F){
  F.em(-5.499,0,0);
  // Escudo pendurado sobre o banco. No nicho contíguo ficam os mantos de reserva.
  bloco(F,aco,-.449,1.736,1.022,.149,3.613,.708);
  bloco(F,mogno,-.868,2.964,.958,.874,.177,.272);
  mantoDeVigilia(F,-.905,1.168,'5b5e78','8383a3');
  bloco(F,madeira,.408,2.756,.926,1.638,.179,.239);
  pino(F,cobre,.429,2.732,1.139,.118,.412);
  viga(F,mogno,.421,2.769,.029,2.369,1.244,.082,.067);
  viga(F,mogno,.438,2.782,.813,2.342,1.258,.083,.073);
  F.em(.432,1.958,1.338);
  const forma=[[0,1.001],[.782,.649],[.663,-.34],[0,-1.004],[-.663,-.34],[-.782,.649]];
  for(const [c,s,z,d] of [[ferro,1,0,.28],[bronze,.94,.133,.123],[aco,.819,.216,.088],[uva,.716,.267,.052]])
    chapa(F,c,z,d,forma.map(([x,y])=>[x*s,y*s]),.24);
  for(const s of D){
    viga(F,fio,0,-.579,.427*s,-.146,.291+.01*s,.104,.061,.23);
    pino(F,ouro,.631*s,.552,.224,.056,.071);
  }
  losango(F,bronze,0,.161,.333,.37,.521,.1,.26);
  gema(F,0,.161,.377,.266,.394,.128,quartzo);
  F.sai();
  for(const s of D){
    bloco(F,granito,.453+.61*s,.268,1.751,.289,.674,.724);
    bloco(F,aco,.46+.609*s,.133,1.754,.346,.489,.753);
  }
  bloco(F,pedra,.456,.576,1.767,1.66,.286,1.165);
  bloco(F,'8c7f83',.456,.757,1.772,1.547,.121,1.065);
  // Manto de reserva dobrado na prateleira.
  bloco(F,xisto,-.875,.216,1.296,.91,.604,.908);
  bloco(F,uva,-.896,.498,1.493,.802,.169,.78);
  bloco(F,'736a8d',-.872,.612,1.516,.811,.121,.751);
  bloco(F,cinza,-.905,.551,1.889,.119,.231,.058);
  F.sai();
}
function saudacao(F,p){
  // A superfície de toque tem brilho de pedra gasta. Não recebe luz própria.
  F.em(5.499,0,0);
  const x=-.706;
  tala(F,granito,x,1.424,1.701,1.093,2.991,1.854,.392);
  tala(F,laje,x,1.443,2.602,1.118,2.836,.315,.399);
  tala(F,ferro,x,1.482,2.733,.864,2.51,.289,.263,.25);
  tala(F,aco,x,1.471,2.871,.698,1.494,.131,.188,.39);
  tala(F,'82adbb',x,1.482,2.948,.542,.894,.073,.158,.44);
  for(const t of [-1,0,1])pino(F,bronze,x+.178*t,2.396,2.893,.061,.103,6);
  // O pequeno maço envolto em pano espera no suporte lateral.
  F.em(.063,0,.459);
  bloco(F,aco,-.188,1.533,1.951,.311,.197,.731);
  bloco(F,cobre,-.119,1.579,2.349,.167,.079,.153);
  bloco(F,madeira,-.12,1.43,2.386,.077,.646,.078);
  pino(F,cinza,-.118,1.781,2.409,.111,.32,8);
  pino(F,uva,-.118,1.779,2.495,.117,.062,8);
  F.sai();
  // Cinza na taça. A ponta da chama de manutenção fica abaixo do capitel.
  const u=.613;
  bloco(F,xisto,u,.39,1.855,1.226,1.079,2.046);
  bloco(F,pedra,u,.196,2.8,1.308,.511,.611);
  bloco(F,aco,u,.694,2.427,1.197,.156,1.399);
  bloco(F,laje,u,.882,2.086,1.356,.17,2.292);
  bloco(F,ferro,u,.898,3.101,1.281,.102,.298);
  torno(F,u,2.578,[[.948,.298],[1.047,.293],[1.094,.362],[1.196,.478],[1.272,.487],[1.272,.406],
      [1.212,.382],[1.208,.301],[1.231,.23]],10,[bronze,ferro,aco,cobre,ouro,bronze,xisto,'ae97b6','d8b9ea'],.13);
  losango(F,bronze,u,2.207,.903,.563,.868,.186,.26);
  losango(F,xisto,u,2.207,1.009,.484,.726,.11,.22);
  for(const t of D)viga(F,lilas,u,1.652,u+.329*t,2.139,1.077+t*.01,.076,.066,.13,.139);
  gema(F,u,2.356,1.053,.194,.322,.183,quartzo,.21);
  F.sai();
  p.brasa=[5.499+u,1.272,2.578];
  p.pedra=[4.793,1.482,2.9845];
}
function brasa(F,p){
  arcoMudo(F,2.079,false);arcoMudo(F,-2.316,true);
  for(const s of D){
    cela(F,s);
    // Corredor da vigília. As três escoras da galeria assentam nos dois arcos.
    bloco(F,granito,s*3.312,2.498,-.164,1.059,5.289,3.722);
    bloco(F,xisto,s*2.911,.526,-.195,.967,1.303,3.416);
    bloco(F,pedra,s*2.92,1.166,-.164,1.071,.22,3.446);
    bloco(F,aco,s*2.972,4.742,-.08,1.074,.563,3.655);
    for(const a of [-1.064,-.152,.747]){
      bloco(F,laje,s*2.771,2.817,a,.301,3.447,.412);
      bloco(F,ferro,s*2.611,2.976,a,.137,2.535,.267);
      bloco(F,'8e80ba',s*2.521,2.942,a,.067,1.84,.121,.22,.076);
    }
  }
  guarda(F);saudacao(F,p);
  p.guardas=D.map(s=>[s*2.914,0,4.002]);
}
// Câmara dos Noventa e Nove. Três bocas estanques em degraus. As linhas de
// inscrições ficam nos panos das folhas e a travessa passa inteira diante delas.
function seloFundo(F,p,x,y,z,centro){
  F.em(x,0,z);
  const a=centro?2.942:2.764, h=y+2.828, f=centro?1.198:1.278;
  // Encontro da abóbada com a rocha. A junta da folha fica rebaixada.
  const l=h+f;
  chapa(F,granito,-2.848,3.849,[[-a-.81,-.163],[a+.81,-.163],[a+.81,h+.442],
    [a-f+.346,l+.897],[-a+f-.346,l+.897],[-a-.81,h+.442]]);
  const R=(q,c,b,m,l)=>ogiva(F,0,0,a,h,f,q,c,b,m,l);
  R([[.097,-1.291],[.892,-1.291],[.954,.237],[.806,.317],[.676,.356],[.659,.356],
    [.281,.356],[.224,.356],[.041,.322],[-.072,.377],[-.072,-.84]],
    [xisto,granito,laje,pedra,aco,xisto,aco,gume,aco,pedra,granito],-.135,.162,.163);
  R([[.378,.306],[.471,.306],[.471,.46],[.378,.46]],[xisto,bronze,'c68559',bronze],-.127,.34,.303);
  R([[-.233,-.417],[.055,-.417],[.053,.193],[-.186,.192],[-.23,.114]],[ferro,aco,'7f8eaf',aco,xisto],-.115,.22,.301);
  const w=a-.142,t=h-.214,b=l-.237;
  chapa(F,sombra,-.686,1.153,[[-w,-.108],[w,-.108],[w,t],[w-f,b],[-w+f,b],[-w,t]],.12);
  // As três réguas têm recuo de 2,6 cm em relação à gola de aço escurecido.
  for(let j=-1;j<=1;j++){
    const u=1.476*j;
    tala(F,'39405a',u,y,-.106,1.397,5.924,.361,.368,.21);
    tala(F,ferro,u,y,.073,1.216,5.661,.138,.259,.37);
    tala(F,'866a64',u,y,.155,1.047,5.373,.069,.194,.22);
    tala(F,'242639',u,y,.204,.926,5.287,.068,.173,.12);
    tala(F,'4e4564',u,y,.229,.804,4.968,.096,.151,.19);
    p.selos.push([+(x+u).toFixed(3),y,+(z+.277).toFixed(3),0]);
    for(const s of D){
      bloco(F,aco,u+.452*s,y,.266,.067,4.845,.074,.18);
      losango(F,bronze,u,y+2.486*s,.299,.127,.199,.087,.32);
    }
  }
  // Ferrolhos entrados nas duas extremidades. Os tirantes nunca se abrem.
  for(const s of D){
    const u=s*(a-.292);
    bloco(F,aco,u,y-.141,.099,.426,5.614,.591,.27);
    bloco(F,ferro,s*(a-.308),y-.159,.412,.249,5.817,.144,.21);
    for(const t of D){
      const Y=y+1.705*t;
      tala(F,ferro,s*(a+.01),Y,.503,1.328,.763,.443,.22,.31);
      bloco(F,cobre,s*a,Y,.724,1.004,.13,.093,.28);
      pino(F,aco,s*(a+.331),Y,.789,.248,.258,8);
      pino(F,fio,s*(a+.333),Y,.931,.121,.081,6);
    }
    viga(F,laje,s*(a+.29),h+.279,s*(a-f+.33),l+.314,.475,.361,.176,.16);
    viga(F,bronze,s*(a+.24),h+.283,s*(a-f+.302),l+.311,.562,.119,.074,.26);
    for(let i=0;i<2;i++){
      const X=s*(a-.891+i*.586);
      pino(F,aco,X,y+2.87,.243,.128,.298,6);
    }
  }
  // Verga com um prisma opaco na chave. Nenhum efeito de luz no piso.
  bloco(F,ferro,0,h+.156,.141,4.51,.364,.546,.22);
  bloco(F,aco,0,h+.274,.414,4.43,.161,.093,.22);
  losango(F,ferro,0,h+.693,.385,1.35,.858,.533);
  losango(F,bronze,0,h+.693,.667,1.165,.711,.12,.28);
  losango(F,uva,0,h+.693,.739,1.013,.594,.084,.14);
  gema(F,0,h+.693,.773,.802,.443,.25,quartzo,.086);
  // O ressalto de baixo cruza as três folhas atrás da tranca.
  bloco(F,aco,0,y-2.816,.186,4.495,.364,.379,.21);
  bloco(F,ferro,0,y-2.783,.39,4.574,.118,.098,.26);
  if(!centro){
    bloco(F,xisto,0,1.152,-.033,a*2-.398,2.562,.667,.12);
    bloco(F,ferro,0,1.396,.361,a*2-.45,1.302,.216,.23);
    for(const s of D){
      viga(F,aco,0,1.054,s*1.526,1.955,.453+.009*s,.312,.311,.25);
      bloco(F,ferro,s*1.919,2.185,.312,.699,.244,.562,.27);
    }
    losango(F,xisto,0,1.422,.589,.916,.88,.434);
    losango(F,aco,0,1.422,.804,.744,.736,.109,.36);
    pino(F,ferro,0,1.431,.886,.363,.156,8);
    pino(F,'827066',0,1.434,.981,.186,.114,6);
    bloco(F,pedra,0,.148,.164,a*2+.601,.559,1.359);
    bloco(F,granito,0,.562,.073,a*2+.392,.329,1.118);
    for(const s of D){
      bloco(F,xisto,s*1.806,1.617,.586,.51,1.803,.427);
      pino(F,aco,s*1.814,1.442,.818,.166,.137,6);
    }
  }
  F.sai();
}
function ouvinte(F,s){
  const x=s*4.238;
  // Pilastra polida para o Ouvido-na-Pedra. Os sulcos altos guiam o olhar
  // à travessa sem rivalizar com os dois sinais de contato.
  F.em(x,0,1.423);
  tala(F,granito,0,5.085,-1.17,1.856,10.49,5.982,.682);
  tala(F,xisto,0,4.819,1.601,1.788,9.952,.947,.521);
  bloco(F,aco,0,.427,1.959,2.117,1.195,1.157,.17);
  bloco(F,pedra,0,.969,2.069,2.158,.383,1.216);
  tala(F,ferro,0,2.737,2.131,1.346,3.384,.71,.454,.27);
  tala(F,'5c6d83',0,2.604,2.503,1.126,2.988,.27,.379,.31);
  tala(F,'7d95a2',0,2.319,2.642,.841,2.131,.122,.288,.44);
  losango(F,aco,0,3.791,2.649,.294,.287,.116,.34);
  losango(F,'8f8580',0,3.791,2.713,.184,.177,.077,.29);
  bloco(F,pedra,0,4.646,1.988,1.981,.477,1.251);
  bloco(F,ferro,0,4.856,2.114,2.066,.212,1.162);
  // Retorno vertical da junta. Encontro com a faixa chanfrada de cima.
  for(const t of D)bloco(F,aco,t*.584,8.123,1.993,.232,2.901,.458,.22);
  tala(F,ferro,0,8.117,2.125,.885,3.263,.291,.321,.29);
  for(let i=0;i<3;i++){
    const y=7.614+i*.712;
    for(const t of D)viga(F,i===1?bronze:fio,0,y,.366*t,y+.303,2.271+t*.01,.103,.089,.28);
  }
  // Lâmina de basalto acompanha a rocha do degrau central.
  chapa(F,granito,-.984,5.531,[[-1.182*s,8.532],[.811*s,8.83],[.473*s,11.51],[-.121*s,12.61],[-.822*s,13.021]]);
  chapa(F,pedra,1.811,.741,[[-.64*s,9.636],[.591*s,9.63],[.21*s,11.19],[-.608*s,12.186]]);
  losango(F,aco,0,10.357,2.165,.343,.651,.167);
  losango(F,cobre,0,10.357,2.264,.172,.371,.13,.26);
  F.sai();
}
function travessa(F,p){
  // A base é contínua até a aresta de apoio. As duas mãos-francesas enviam
  // a carga das extremidades para o mesmo plinto de granito.
  bloco(F,xisto,0,2.682,.653,6.783,5.493,4.86);
  bloco(F,granito,0,.407,2.351,6.479,1.083,2.749);
  bloco(F,pedra,0,.793,3.18,6.546,.292,1.287);
  bloco(F,ferro,0,.297,3.553,5.82,.661,1.133);
  chapa(F,granito,2.877,1.853,[[-1.329,.429],[1.329,.429],[1.848,4.091],[1.903,5.236],[-1.903,5.236],[-1.848,4.091]]);
  for(const s of D){
    viga(F,pedra,s*1.118,1.326,s*3.171,4.908,3.439,.717,.866);
    viga(F,aco,s*1.117,1.436,s*3.085,4.872,3.858,.381,.138,.28);
    bloco(F,ferro,s*2.85,4.894,3.328,1.182,.817,1.172);
    for(const y of [1.257,3.403])bloco(F,aco,s*2.324,y,2.968,.416,.477,.548);
  }
  // O cunho central repete as duas faces de pedra dos golpes.
  tala(F,ferro,0,2.97,3.774,2.22,4.069,.481,.629,.18);
  tala(F,aco,0,2.931,4.016,1.806,3.719,.171,.599,.32);
  tala(F,xisto,0,2.937,4.111,1.508,3.522,.131,.553,.26);
  losango(F,'6b666d',0,2.861,4.183,.734,1.242,.157,.34);
  losango(F,ferro,0,2.861,4.284,.571,1.074,.103,.31);
  gema(F,0,2.861,4.325,.403,.853,.191,[laje,granito,aco,fio],0);
  for(const s of D){
    bloco(F,ferro,1.231*s,2.886,3.798,.133,3.74,.374,.21);
    pino(F,aco,.002,2.861+s*1.515,4.213,.146,.151,6);
  }
  // Viga única. Contrachapas e trilhos nas duas faces, com o miolo livre
  // na frente para a trava deslizante e para o olhal do anel profundo.
  bloco(F,ferro,0,5.248,2.616,9.417,.609,2.182,.29);
  bloco(F,aco,0,6.035,2.77,9.488,1.433,2.209,.27);
  bloco(F,ferro,0,5.364,2.897,9.59,.217,2.273,.29);
  bloco(F,ferro,0,6.781,2.875,9.621,.257,2.299,.29);
  bloco(F,cobre,0,5.327,3.981,9.604,.092,.143,.32);
  for(const s of D){
    tala(F,ferro,s*3.613,6.1,3.898,1.784,1.672,.208,.373,.31);
    tala(F,'63677b',s*3.613,6.1,4.05,1.634,1.54,.264,.356,.27);
    for(const t of D){
      bloco(F,bronze,s*3.614+t*.92,6.137,3.836,.124,1.326,.441,.24);
      for(const y of [5.61,6.55])pino(F,ferro,s*3.614+t*.934,y,4.081,.111,.152,6);
    }
    for(let i=0;i<3;i++){
      const x=(1.143+.491*i)*s;
      chapa(F,ferro,3.914,.211,[[x-.21*s,5.597],[x+.071*s,5.597],[x+.334*s,6.551],[x+.05*s,6.551]],.24);
    }
    bloco(F,aco,s*.689,6.101,3.872,.234,1.087,.391,.27);
    for(const t of D)pino(F,bronze,s*.691,6.144+t*.336,4.094,.089,.144,8);
  }
  tala(F,ferro,0,6.093,3.811,1.258,1.423,.528,.287,.33);
  baseDoAnel(F);
  p.chapas=D.map(s=>[s*3.613,6.1,4.182]);
  p.ancora=[0,6.948,4.106];
  function baseDoAnel(F){
    bloco(F,aco,0,6.655,3.957,.826,.493,.265,.31);
    bloco(F,'a27556',0,6.885,4.04,.69,.126,.132,.29);
  }
}
function camara(F,p){
  p.selos=[];
  for(const s of D){
    seloFundo(F,p,s*8.409,5.218,1.867,false);
    ouvinte(F,s);
    // Encontros da câmara com os arcos de continuação do anel.
    F.em(s*12.066,0,1.188);
    tala(F,granito,0,4.855,-1.009,1.747,10.074,6.782,.472);
    bloco(F,xisto,0,4.343,2.416,1.183,9.027,.733);
    bloco(F,aco,0,4.374,2.77,.673,8.769,.353,.23);
    bloco(F,ferro,0,4.361,2.944,.399,8.863,.304,.22);
    for(const a of [.619,3.342,7.238,8.397]){
      bloco(F,pedra,0,a,2.576,1.517,.558,1.143);
      bloco(F,aco,0,a+.153,2.697,1.607,.177,1.163,.29);
      pino(F,ferro,0,a,3.237,.171,.346,6);
    }
    chapa(F,pedra,-.732,5.288,[[-.747*s,8.366],[.817*s,8.472],[.617*s,10.029],[-.597*s,10.834]]);
    F.sai();
    // Faixa estratificada de rocha entre os respaldos.
    for(let i=0;i<4;i++){
      const x=s*(5.613+i*1.754),h=11.394-i*.481;
      F.em(x,0,-1.962);
      F.cor(i%2?granito:xisto).lofa([[7.736+i*.088,1.128,2.29],[h-.644,1.034,2.266,-.091*s],[h,.759,1.813,-.264*s]],7,{e:5});
      F.sai();
    }
    bloco(F,granito,s*8.119,3.998,-2.091,7.922,8.358,4.683);
    bloco(F,xisto,s*5.699,4.069,-2.178,2.051,8.426,4.751);
  }
  seloFundo(F,p,0,9.562,.562,true);
  travessa(F,p);
  p.selos.sort((a,b)=>a[0]-b[0]);
}
BT.MARCOS.x19=(cen,F,p)=>({portao,guincho,brasa,camara})[p.k]?.(F,p);
})(BT);
