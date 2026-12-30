// X07 · Velmourn. PROPOSTA de cenografia para as três pistas da Hora Velada.
// Ficha "velmourn" · Marcos e sinais da colina, Torre das Sinas, Castelo de Velmourn e Poço da Penumbra.
(function(B){
'use strict';
const {bloco}=B.KITLOCAL, {PI,sin,cos,sqrt}=Math, ambos=[-1,1];
const basalto='373652',azul='58546e',pedra='706981',borda='95879c',sombra='222139',
  ferro='27233c',ouro='efba65',cobre='b27446',bronze='905138',prata='d5d8e7',
  vinho='731c3f',rubro='c33654',forro='9d213f',breu='191831',luz='ffd08a';
function perfil(F,lista,n=8,metal=0){
  // Perfis torneados com frisos contínuos. A cor pertence ao trecho que começa na cota dada.
  F.lofa(lista.map(q=>q.slice(0,3)),n,{cores:j=>[lista[j][3]||azul,metal]});
}
function chapa(F,c,x,y,z,p,e,m=0,l=0,b=0){
  F.em(x,y,z).cor(c,m,l).chapa(p,e,b).sai();
}
function disco(F,c,x,y,z,r,e,m=.3,n=12,l=0){
  F.em(x,y,z,PI/2).cor(c,m,l).lofa([[-e/2,r],[e/2,r]],n).sai();
}
function gota(F,c,x,y,z,w,h,d,m=0,l=0){
  chapa(F,c,x,y,z,[[0,-h],[w,0],[0,h],[-w,0]],d,m,l,.24);
}
function costura(F,c,p,r,n=5,m=.24,l=0){
  F.cor(c,m,l).curva(p,r,n);
}
function anilha(F,c,x,y,z,r,e,n=12){
  // Argola no plano da fachada. Fechar a própria seção evita a emenda nas aldravas.
  const secoes=[];
  for(let i=0;i<=n;i++){
    const a=2*PI*i/n,v=[];
    for(let j=0;j<6;j++){
      const b=2*PI*j/6,raio=r+e*cos(b);
      v.push([x+raio*cos(a),y+raio*sin(a),z-e*sin(b)]);
    }
    secoes.push(v);
  }
  F.cor(c,.39).pele(secoes,{t0:0,t1:0});
}
function lacre(F,x,y,z,r){
  // PROPOSTA de insígnia da oficial. Duas presas aladas e uma pedra de lua no lacre.
  F.em(x,y,z,0,0,0,r);
  disco(F,bronze,0,0,0,1,.29,.23,12);
  disco(F,ouro,0,0,.13,.92,.19,.29,12);
  disco(F,'ac153e',0,0,.229,.79,.15,.1,12,.11);
  for(const s of ambos){
    chapa(F,'ffe396',0,0,.331,[[s*.11,.09],[s*.61,.32],[s*.45,-.03],[s*.14,-.39]],.11,.19,.16);
  }
  gota(F,'fff3d6',0,.23,.344,.13,.24,.13,.1,.38);
  F.sai();
}
function agulha(F,y,r,h){
  F.em(0,y,0,0,0,0,[r,h,r]);
  perfil(F,[[-.022,.85,.85,ferro],[.033,1,1,cobre],[.075,1,1,'452145'],[.24,.72,.72,'692d50'],
    [.28,.75,.75,'4f2950'],[.68,.26,.26,bronze],[.71,.29,.29,ouro],[.78,.19,.19,ferro],[1,.012,.012]],8,.13);
  F.sai();
}
// Espessura de uma arquivolta, com nervura contínua seguindo a ogiva.
function arco(F,c,largura,base,y,h,e,z,d,n=6,m=0,l=0){
  const ponto=(u,v,s)=>[s*(largura+v)*(1-u*u),y+u*(h+v)];
  const trilha=(u,s)=>{
    const [x0,y0]=ponto(u,0,s),[x1,y1]=ponto(u,e,s);
    return [[x0,y0,z+d],[x0,y0,z],[x1,y1,z],[x1,y1,z+d]];
  };
  const p=[[-1,0],[1,0]].map(([s])=>trilha(0,s).map(([x,b,t])=>[x,base,t]));
  for(let j=0;j<=n;j++)p.splice(p.length-1,0,trilha(j/n,-1));
  for(let j=n-1;j>=0;j--)p.splice(p.length-1,0,trilha(j/n,1));
  F.cor(c,m,l).pele(p);
}
function ogiva(F,c,x,base,y,z,w,h,e,m=0,l=0){
  const v=[[-w,base],[w,base]];
  for(let i=0;i<=4;i++) v.push([w*(1-i*i/16),y+h*i/4]);
  for(let i=3;i>=0;i--) v.push([-w*(1-i*i/16),y+h*i/4]);
  chapa(F,c,x,0,z,v,e,m,l);
}
function seteira(F,x,base,y,z,w,h){
  ogiva(F,ferro,x,base,y,z,w,h,.24,.1);
  ogiva(F,luz,x,base+.11,y,z+.105,w*.69,h*.72,.12,0,1.37);
  bloco(F,cobre,x,(base+y+h*.53)/2,z+.174,.064,y+h*.53-base+.036,.087,0,.36);
  bloco(F,pedra,x,base,z+.033,w*2.42,.16,.37);
}
function sentinela(F,lado){
  const pele=lado<0?'d7c2cf':'e2bdaf',cabelo=lado<0?'303457':'e4d9cb',
    armadura='4c4768',luva='3a2d49';
  // A capa abre atrás das pernas. A gola e o forro continuam visíveis de frente.
  F.cor('2b1d41').manto([[1.56,.45,.25],[.89,.52,.34],[.13,.72,.48]],
    PI*.435,PI*1.565,8,{dentro:forro});
  F.cor(vinho).manto([[1.99,.47,.34],[1.65,.34,.26],[1.44,.45,.3]],
    PI*.374,PI*1.626,8,{dentro:rubro});
  for(const s of ambos){
    F.em(s*.163,0,s*lado*.058,0,s*.115);
    F.cor(ferro).lofa([[-.031,.136,.21,0,.048],[.096,.142,.214,0,.051],[.18,.119,.136],[.64,.146,.15],[1,.131,.124]],6,{e:3});
    F.cor(armadura,.21).lofa([[.18,.121,.142],[.46,.152,.173],[.52,.149,.166]],6);
    F.cor(cobre,.26).lofa([[.483,.155,.177],[.532,.157,.174]],6);
    F.sai();
  }
  F.cor(breu).lofa([[.76,.377,.231],[1.143,.271,.201],[1.51,.36,.25]],8);
  F.cor(armadura,.23).lofa([[1.063,.282,.207],[1.47,.408,.27],[1.585,.351,.223],[1.655,.174,.135]],8);
  F.cor(cobre,.31).lofa([[1.042,.307,.236],[1.118,.307,.236]],8);
  gota(F,ouro,0,1.086,.222,.08,.102,.048,.25);
  F.cor(forro).lofa([[1.53,.279,.276],[1.683,.237,.221]],7);
  for(const s of ambos){
    const arma=s===lado,mao=[s*(arma?.563:.423),arma?1.223:.882,arma?.387:.11];
    const cotovelo=[s*.445,1.159,-.026];
    F.cor(ferro).curva([[s*.345,1.477,0],cotovelo,mao],[.13,.1,.094],6);
    F.em(...mao).cor(luva).lofa([[-.109,.091,.088],[.019,.119,.113],[.097,.096,.089]],6).sai();
    F.em(s*.389,1.486,0,0,0,-s*.26);
    perfil(F,[[-.106,.201,.222,ouro],[-.064,.209,.239,armadura],[.071,.188,.211,azul],[.139,.118,.143]],6,.27);
    F.sai();
    costura(F,ouro,[[s*.362,1.578,.108],[s*.35,1.458,.198],[s*.04,1.334,.26]],.019,4);
  }
  lacre(F,0,1.373,.281,.119);
  F.em(0,1.936,.037,0,-lado*.116);
  F.cor(pele).lofa([[-.272,.147,.154,0,.032],[-.144,.255,.232],[.149,.267,.237],[.252,.193,.181]],8,{e:3.15});
  for(const s of ambos){
    const x=.105*s;
    F.em(x,-.041,.218,0,s*.151,s*.17);
    bloco(F,breu,0,0,.004,.153,.063,.018);
    bloco(F,'ff595e',-.015*s,-.005,.014,.054,.045,.018,.92);
    bloco(F,ferro,0,.074,.001,.143,.026,.034);
    F.sai();
    chapa(F,'fff8e4',s*.064,-.159,.208,[[-.021,0],[.022,0],[.003,-.054]],.038,.02,.22);
    chapa(F,cabelo,s*.219,.055,.134,[[-.069*s,.151],[.079*s,.104],[s*.045,-.22]],.117);
  }
  bloco(F,'622b4b',0,-.155,.199,.182,.03,.044);
  F.cor(cabelo).lofa([[.074,.305,.29,0,-.031],[.214,.323,.276,0,-.048],[.31,.189,.168,-lado*.076,-.066]],8);
  F.em(0,0,-.097).cor(cabelo).lofa([[-(lado>0?.322:.144),.249,.181],[.179,.29,.214]],7).sai();
  chapa(F,cabelo,0,0,.215,[[-.244*lado,.176],[.247*lado,.246],[.139*lado,.119],[-.064*lado,.021]],.126);
  F.sai();
  // Haste de ronda apoiada no degrau superior.
  F.em(lado*.562,0,.389);
  perfil(F,[[-.017,.059,.059,cobre],[.177,.053,.053,ferro],[2.431,.044,.044,cobre],[2.59,.089,.089,ouro],[2.684,.073,.073]],6,.2);
  for(const s of ambos)
    chapa(F,cobre,-s*.012,2.604,0,[[0,-.057],[.095*s,-.026],[.21*s,.211],[0,.095]],.091+s*.005,.27);
  F.cor(prata,.35,.082).fio([[2.612,-.064,.064,.09],[2.861,-.137,.137,.106],[3.348,-.005,.005,.005]]);
  gota(F,rubro,0,2.788,.061,.055,.106,.047,.24,.24);
  F.sai();
}
function porta(F){
  ogiva(F,breu,0,.27,3.42,-.314,2.172,2.43,.68);
  for(const s of ambos){
    for(let i=0;i<6;i++){
      const x=i*.347+.031,u=x+.331,top=v=>3.42+2.43*sqrt(1-v/2.172);
      chapa(F,['672844','772843','732442'][i%3],0,0,.026,
        [[s*x,.34],[s*u,.34],[s*u,top(u)],[s*x,top(x)]],.109);
    }
    const cx=1.058*s;
    bloco(F,bronze,s*.098,2.974,.097,.116,5.282,.087,0,.24);
    bloco(F,ouro,s*.091,2.959,.148,.035,5.224,.048,0,.33);
    for(const [y,w] of [[.697,1.563],[1.149,1.115],[3.304,1.314],[4.024,1.071]]){
      const x=(y>3.54?1.984:2.108)*s, q=x-w*s;
      chapa(F,ferro,0,y,.129,[[x,-.135],[x,.135],[q+s*.227,.069],[q,0],[q+s*.227,-.069]],.131,.18);
      gota(F,cobre,q+s*.209,y,.196,.142,.135,.096,.29);
      for(const t of [.18,.49])disco(F,ouro,x-t*s,y,.211,.048,.048,.29,6);
    }
    // Dos dois lados, a mão alcança a argola sem encostar no batente.
    const x=.684*s;
    gota(F,breu,x,2.376,.143,.447,.724,.189,.13);
    gota(F,cobre,x,2.515,.231,.308,.479,.196,.27);
    gota(F,ouro,x,2.565,.331,.231,.367,.152,.29);
    disco(F,bronze,x,2.431,.379,.139,.313);
    anilha(F,ouro,x,2.156,.493,.285,.065);
    gota(F,rubro,x,2.431,.545,.093,.129,.065,.1,.16);
  }
  arco(F,azul,2.09,.298,3.42,2.372,.743,-.672,.782,7);
  arco(F,borda,2.248,.357,3.42,2.531,.34,.063,.26,7);
  arco(F,cobre,2.162,.34,3.42,2.445,.101,.085,.179,7,.38);
  arco(F,ouro,2.592,.32,3.42,2.875,.048,.059,.124,7,.33);
  for(const s of ambos){
    for(const [b,h,w] of [[.55,.416,.598],[3.44,.236,.53]])
      bloco(F,pedra,s*2.411,b,.224,w,h,.466);
    for(let j=0;j<4;j++){
      const t=(j+.72)/5,x=s*2.409*(1-t*t),y=3.42+2.694*t;
      F.em(x,y,.285,0,0,s*Math.atan(1.788*t));
      bloco(F,pedra,0,0,0,.405,.087,.205);
      F.sai();
    }
  }
  gota(F,azul,0,6.107,.233,.82,1.053,.458);
  lacre(F,0,6.182,.49,.615);
}
function portaria(F){
  bloco(F,basalto,0,-.103,0,11.21,.614,4.66);
  bloco(F,azul,0,.258,-.07,10.84,.241,4.214);
  bloco(F,pedra,0,.33,1.992,9.332,.15,.246);
  bloco(F,azul,0,3.267,-1.392,9.038,6.088,1.686);
  bloco(F,basalto,0,6.293,-1.372,8.881,.387,1.868);
  chapa(F,basalto,0,6.388,-1.354,[[-4.447,-.476],[4.447,-.476],[0,1.874]],1.804);
  for(const s of ambos){
    F.em(s*2.118,7.248,-1.293,0,0,-s*.493);
    bloco(F,vinho,0,0,0,4.942,.441,2.156+.014*s);
    bloco(F,cobre,0,-.157,1.042,4.825,.132,.218+.012*s,0,.27);
    F.sai();
    const x=4.477*s;
    F.em(x,0,-.612);
    perfil(F,[[.154,1.458,1.571,basalto],[.797,1.45,1.576,pedra],[1.041,1.236,1.338,azul],
      [4.951,1.214,1.321,basalto],[5.065,1.348,1.395,borda],[5.193,1.333,1.389,azul],
      [6.104,1.241,1.311,pedra],[6.472,1.45,1.498,sombra],[6.693,1.45,1.5]],8);
    agulha(F,6.614,1.524,2.808);
    for(let i=0;i<4;i++){
      F.em(0,0,0,0,i*PI/2);
      seteira(F,0,2.774,4.059,i%2?1.108:1.217,.397,.741);
      bloco(F,basalto,0,5.603,i%2?1.149:1.231,.252,.772,.223);
      F.sai();
    }
    F.sai();
    F.em(s*3.191,.399,1.224,0,-s*.092,0,1.18);
    sentinela(F,s);
    F.sai();
  }
  bloco(F,vinho,0,8.325,-1.219,.373,.426,2.287);
  agulha(F,8.194,.364,.954);
  // Parede de vigia voltada para a cidade.
  F.em(0,0,-2.168,0,PI);
  for(const x of [-1.773,0,1.773]){
    const h=x===0?1:.78;
    ogiva(F,basalto,x,1.01,3.92,.024,.79,1.62*h,.257);
    ogiva(F,vinho,x,1.316,3.839,.124,.614,1.386*h,.116,.04,.24);
    for(const s of ambos)
      ogiva(F,luz,x+s*.221,1.546,3.322,.174,.136,.54,.082,0,.63);
    gota(F,ouro,x,4.186,.172,.134,.282,.093,.13,.26);
  }
  F.sai();
  porta(F);
}
// O mesmo espelho no peitoril e, em escala menor, caído junto da corda.
// Vidro facetado em tiras contínuas. A faixa mais clara atravessa o centro em diagonal.
function espelho(F){
  const metal='e6b26d';
  F.em(0,0,0,0,0,0,[1,1.153,1]);
  disco(F,ferro,0,0,0,1.184,.242,.29,24);
  disco(F,cobre,0,0,.099,1.139,.148,.29,24);
  disco(F,'355584',0,0,.152,1.03,.083,.29,24);
  anilha(F,metal,0,0,.164,1.061,.061,24);
  F.em(0,0,.199,0,0,-.566);
  const cores=['5161a4','4d7bab','639ac3','89c5e8','defaff','81c9ec','c6f4ff','80d5fc','79b7dd','6598c4','5484b8','405893'];
  const p=(i,s)=>[s*1.019*sin(i*PI/12),-1.019*cos(i*PI/12),0];
  for(let i=0;i<12;i++){
    const c=cores[i],l=i===4?.82:i===6?.57:.247;
    F.cor(c,.19,l).quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1));
  }
  // O rebordo une o vidro ao fundo de metal.
  const contorno=z=>Array.from({length:24},(_,j)=>[1.019*cos(j*PI/12),1.019*sin(j*PI/12),z]);
  F.cor('6285b0',.2,.16).pele([contorno(-.052),contorno(0)],{t1:0});
  F.sai();
  for(const s of ambos){
    gota(F,ouro,0,1.139*s,.056,.244,.31,.265,.36);
    gota(F,'83e9ff',0,1.149*s,.18,.107,.171,.13,.21,.75);
    gota(F,cobre,1.135*s,0,.068,.139,.228,.269,.28);
    for(const t of ambos)disco(F,ouro,s*.766,t*.768,.206,.061,.106,.24,7);
  }
  F.sai();
  // Encaixe inferior usado tanto no soquete quanto como cabo.
  perfil(F,[[-2.084,.111,.099,ouro],[-1.944,.123,.129,vinho],[-1.512,.11,.111,cobre],[-1.323,.177,.137]],8,.31);
}
function cortina(F,s){
  // Gomos de veludo presos em dois pontos na boca da janela.
  const faixas=[[4.027,1.39,2.416,.14],[5.835,1.782,2.386,.168],[7.18,1.323,2.411,.236],
    [8.528,.697,2.071,.123],[9.619,.168,1.313,.127],[10.239,.004,.324,.097]];
  const anel=([y,a,b,z])=>{
    const pontos=[];
    for(let i=0;i<=8;i++)pontos.push([s*(a+(b-a)*i/8),y,z+(i%2?.053:-.102)]);
    pontos.push([s*b,y,z-.249],[s*a,y,z-.249]);
    return s>0?pontos:pontos.reverse();
  };
  F.pele(faixas.map(anel),{t0:0,t1:0,cores:(j,i)=>[i%2?vinho:forro,.038]});
  F.em(2.066*s,5.814,.056).cor(ouro,.28).lofa([[-.076,.372,.231],[.113,.371,.259]],8).sai();
}
function grade(F,s){
  for(let i=0;i<3;i++){
    const x=s*(1.722+i*.453);
    F.em(x,0,1.574);
    perfil(F,[[4.013,.102,.089,cobre],[4.392,.064,.061,ferro],[4.932,.056,.067,cobre],[5.014,.095,.092]],6,.22);
    F.sai();
  }
  for(const [y,r] of [[4.258,.062],[5.034,.098]])
    costura(F,cobre,[[s*1.636,y,1.574],[s*2.69,y,1.574],[s*2.878,y,1.344],[s*2.879,y,-.376]],r,6);
  for(const x of [1.634,2.807]){
    F.em(x*s,0,x===1.634?1.573:1.436);
    perfil(F,[[3.954,.142,.132,basalto],[4.279,.152,.135,azul],[4.895,.118,.118,cobre],[5.115,.169,.152,ouro],[5.302,.021,.021]],6,.18);
    F.sai();
  }
}
function janela(F,p){
  bloco(F,basalto,0,-.026,-.501,9.593,.746,3.117);
  bloco(F,azul,0,5.147,-1.153,8.578,10.102,1.394);
  bloco(F,basalto,0,10.238,-1.141,8.431,.446,1.658);
  chapa(F,basalto,0,10.368,-1.117,[[-4.192,-.231],[4.192,-.231],[0,1.933]],1.684);
  for(const s of ambos){
    F.em(s*2.082,11.28,-.986,0,0,-s*.484);
    bloco(F,'572749',0,0,0,4.786,.424,2.094+.029*s);
    bloco(F,cobre,0,-.129,.991,4.734,.109,.214+.016*s,0,.33);
    F.sai();
    F.em(s*3.957,0,-.49);
    perfil(F,[[.206,1.073,1.487,basalto],[.758,1.013,1.445,pedra],[.964,.854,1.278,azul],[3.511,.889,1.262,basalto],
      [3.849,1.015,1.374,borda],[3.984,.984,1.358,azul],[8.603,.834,1.237,pedra],
      [8.868,.997,1.355,basalto],[9.778,.963,1.362,azul],[10.057,1.033,1.484]],8);
    F.em(0,0,0,0,0,0,[1,1,1.41]);agulha(F,9.984,1.119,2.994);F.sai();
    seteira(F,0,4.561,7.24,1.207,.367,.942);
    seteira(F,0,1.373,2.549,1.174,.271,.556);
    gota(F,cobre,0,9.301,1.249,.269,.448,.195,.31);
    F.em(0,0,0,0,s*PI/2);
    seteira(F,0,4.952,7.161,.801,.466,.808);
    F.sai();
    F.sai();
  }
  bloco(F,'502042',0,12.336,-.997,.334,.459,2.141);
  gota(F,cobre,0,10.583,.184,.714,.857,.362,.28);
  gota(F,'7fe1f3',0,10.592,.343,.244,.466,.214,.17,.48);
  ogiva(F,breu,0,3.818,7.846,-.284,2.438,2.437,.492);
  arco(F,pedra,2.371,3.923,7.835,2.367,.504,-.545,.847,8);
  arco(F,borda,2.526,3.871,7.835,2.522,.151,.25,.162,8);
  arco(F,ouro,2.344,3.922,7.835,2.341,.084,-.11,.472,8,.27);
  for(const s of ambos){
    cortina(F,s);
    bloco(F,azul,s*2.612,7.819,.169,.685,.287,.804);
    bloco(F,cobre,s*2.612,7.906,.231,.729,.103,.767,0,.29);
    F.em(s*2.364,0,0,0,PI/2);
    chapa(F,azul,0,0,0,[[-1.696,3.658],[-1.553,3.052],[-.779,2.381],[.523,1.718],[.524,3.712]],.718);
    F.sai();
    grade(F,s);
    costura(F,ferro,[[s*1.776,3.738,1.034],[s*1.941,2.89,.246],[s*1.911,2.572,-.517]],.13,5);
  }
  for(const x of [-1.175,0,1.175])seteira(F,x,.83,2.013,-.398,.361,.852);
  // Laje do balcão, com o peso descarregado nas duas mísulas.
  bloco(F,basalto,0,3.572,.624,6.086,.364,2.312);
  bloco(F,pedra,0,3.888,.656,6.37,.397,2.567);
  bloco(F,bronze,0,3.82,1.936,6.18,.107,.14,0,.29);
  for(const s of ambos){
    const x=s*1.672;
    F.em(x,0,1.045);
    perfil(F,[[4.035,.206,.219,cobre],[4.246,.198,.217,ferro],[6.441,.096,.098,cobre],[6.686,.14,.157]],7,.27);
    F.sai();
  }
  costura(F,ouro,[[-1.73,6.55,1.045],[1.73,6.55,1.045]],.087,8);
  F.em(0,6.55,1.045,0,0,0,1.261);
  espelho(F);
  F.sai();
  p.reflexo=[0,6.55,1.313];
  F.em(0,0,-1.795,0,PI);
  for(const x of [-2.903,-1.447,0,1.447,2.903]){
    seteira(F,x,4.322,7.69,.017,.493,.994);
    seteira(F,x,.873,2.327,.022,.301,.611);
  }
  F.sai();
}
function sino(F){
  // Fundição oca. O perfil parte da boca, sobe por fora e volta pela face interna.
  const fundicao=[
    [2.703,1.552,'a86839'],[2.666,1.74,'d99441'],[2.746,1.812,ouro],[2.861,1.791,cobre],
    [2.947,1.652,'9c572d'],[3.024,1.599,'edb253'],[3.078,1.622,'fdd179'],[3.143,1.553,'dc9043'],
    [3.412,1.264,'a45529'],[3.526,1.209,'ffcb6e'],[3.597,1.207,'d18a40'],
    [3.978,1.118,'edaa51'],[4.652,1.062,'ffce6b'],[4.724,1.109,'a26030'],[4.796,1.102,'feb651'],
    [4.909,1.03,'ce783a'],[5.104,.935,'df9648'],[5.315,.679,'ffcf75'],[5.403,.294,'97522c'],
    [5.403,.109,'744028'],[5.137,.109,'723820'],[5.028,.645,'632e21'],[4.826,.846,'482032'],
    [4.341,.891,'4f2824'],[3.842,.962,'613226'],[3.397,1.075,'793922'],[2.943,1.401,'99572c'],[2.703,1.552]
  ];
  F.lofa(fundicao.map(([y,r])=>[y,r]),20,{t0:0,t1:0,cores:j=>[fundicao[j][2],.31,.082]});
  // Os pontos de rebite e os losangos acompanham a inclinação do corpo.
  for(let i=0;i<10;i++){
    F.em(0,0,0,0,i*PI/5);
    F.em(0,4.128,1.084,-.096);
    gota(F,'8c4a2a',0,0,0,.209,.324,.082,.24);
    gota(F,'ffd678',0,0,.042,.13,.246,.067,.22,.147);
    F.sai();
    disco(F,ouro,0,3.275,1.393,.067,.211,.27,6);
    F.sai();
  }
  for(const s of ambos){
    costura(F,cobre,[[s*.583,5.246,0],[s*.491,5.579,0],[s*.266,5.754,0],[0,5.801,0]],.122+s*.005,7);
  }
  perfil(F,[[5.232,.193,.178,bronze],[5.493,.224,.223,ferro],[5.722,.191,.185]],8,.18);
  F.em(0,5.298,0,.136,0,.071);
  perfil(F,[[-3.386,.136,.138,cobre],[-3.193,.103,.108,ferro],[.044,.159,.156]],7,.31);
  F.em(0,-3.01,0).cor('af633c',.34).bola(.317,.342,.32,9,5,{liso:0}).sai();
  F.sai();
}
function toque(F){
  // O braço do eixo se projeta para a frente. A corda fica fora do diâmetro da boca.
  const x=2.047,z=1.125;
  bloco(F,'6f3b31',0,5.932,-.288,4.781,.489,.564,0,.16);
  for(const s of ambos){
    costura(F,ferro,[[s*2.132,5.936,-.284],[s*2.998,5.936,-.284]],.13,8);
    for(const u of [.648,1.832]){
      bloco(F,ferro,s*u,5.92,-.28,.17,.599,.626,0,.27);
      disco(F,ouro,s*u,5.958,.054,.066,.056,.23,6);
    }
    bloco(F,cobre,s*2.524,5.968,-.301,.254,.489,.542,0,.19);
  }
  bloco(F,bronze,x,5.923,.403,.214,.272,1.813,0,.3);
  bloco(F,ouro,x,5.942,z,.263,.349,.221,0,.31);
  costura(F,'ffce81',[[x,5.951,z],[x,1.539,z]],.071,7,.037,.141);
  for(const y of [5.634,1.682]){
    F.em(x,y,z);
    perfil(F,[[-.164,.09,.086,bronze],[-.087,.117,.117,ouro],[.099,.105,.11,cobre],[.173,.092,.093]],7,.11);
    F.sai();
  }
  anilha(F,'ffba5c',x,1.338,z,.236,.057,12);
  for(const y of [3.838,2.83,2.57,2.31])
    F.em(x,y,z).cor(vinho).lofa([[0,.087],[.083,.086]],7).sai();
}
function sineta(F){
  bloco(F,basalto,0,-.083,-.042,7.953,.644,3.904);
  bloco(F,pedra,0,.324,-.028,7.748,.284,3.672);
  bloco(F,azul,0,.467,-.119,7.467,.194,3.376);
  bloco(F,ouro,0,.423,1.796,6.95,.048,.067,0,.31);
  // Travessa baixa de pedra atrás das peças tombadas.
  bloco(F,basalto,0,.721,-.408,5.873,.462,2.313);
  bloco(F,pedra,0,.978,-.397,5.841,.172,2.514);
  for(const s of ambos){
    F.em(s*3.043,0,-.294);
    perfil(F,[[.287,.937,1.236,basalto],[1.012,.931,1.22,pedra],[1.241,.863,1.142,borda],
      [1.431,.774,.981,azul],[5.031,.762,.969,pedra],[5.306,.892,1.174,basalto],
      [5.677,.936,1.193,cobre],[5.829,.95,1.211,azul],[6.244,.831,1.128,pedra],
      [6.463,.972,1.271,basalto],[6.631,.934,1.243]],8);
    F.em(0,0,0,0,0,0,[1,1,1.285]);agulha(F,6.591,.946,1.924);F.sai();
    for(const t of [0,PI]){
      F.em(0,0,0,0,t);
      // Galhardetes do posto das sinas.
      const pendao=[[-.381,4.593],[-.386,2.811],[0,2.202],[.386,2.811],[.381,4.593]];
      chapa(F,cobre,0,0,.924,pendao,.127,.16);
      chapa(F,vinho,0,0,.989,[[0,2.352],[.32,2.836],[.32,4.575],[-.32,4.575],[-.32,2.836]],.074);
      costura(F,ouro,[[-.522,4.596,.963],[.522,4.596,.963]],.065,6);
      gota(F,ouro,0,3.791,1.038,.121,.345,.052,.26,.223);
      gota(F,cobre,0,3.039,1.043,.081,.205,.077,.22);
      F.sai();
    }
    F.sai();
  }
  arco(F,basalto,2.449,5.539,5.898,1.597,.91,-1.327,2.087,9);
  arco(F,azul,2.636,5.572,5.898,1.784,.489,.694,.171,9);
  arco(F,cobre,2.503,5.728,5.898,1.652,.114,.725,.142,9,.36);
  for(const s of ambos){
    for(let i=1;i<=3;i++){
      const t=i*.21;
      F.em(s*2.881*(1-t*t),5.898+2.029*t,.855,0,0,s*Math.atan(2.838*t));
      bloco(F,borda,0,0,0,.556,.102,.154);
      F.sai();
    }
  }
  gota(F,pedra,0,7.942,.746,.611,.832,.486);
  gota(F,cobre,0,7.946,.948,.42,.61,.267,.22);
  gota(F,'ffdc8a',0,7.975,1.056,.174,.299,.175,.24,.427);
  F.em(0,0,-.167);sino(F);F.sai();
  F.em(0,0,.125);toque(F);F.sai();
  F.em(-1.386,1.04,.932,-.777,.054,1.648,.521);
  espelho(F);
  F.sai();
  F.em(.581,1.085,.947,-.767,-.049,-.151,.654);
  lacre(F,0,0,0,1);
  F.sai();
}
B.MARCOS.crepusculo=function(cen,F,p){
  if(p.k==='portaria')portaria(F);
  if(p.k==='janela')janela(F,p);
  if(p.k==='sineta')sineta(F);
};
})(window.BT);
