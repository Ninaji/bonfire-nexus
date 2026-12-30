// A Lua que Parou • estudo jogável dos ambientes X01 a X30.
// PROPOSTA de encenação dos andares e marcos de docs/astra/EXPEDICOES.md.
// Os recortes de cidade partem de assets/modelos/Place3/mapas/miniaturas/<slug>.jpg
// e mapas/cidades/<slug>.js. Sylvereth e Hanryo orientam os bosques vizinhos.
// Fotos em mundo/encaixe-velaryn/Skjoldrun.jpg, mundo/ilha/shi-no-mori/
// PrimeiroTorii.jpg e TemploDepois.jpg, mundo/ilha/floresta/R15EntreBordos.jpg.
// Sem planta: deserto-das-nagas, Marcos & sinais. terras-devastadas, Marcos
// & sinais e Criatura Lendária. As figuras de primeiro plano são do próprio kit.
// A planta do motor é a autoridade para chão, altura, colisões e portas.
// Não muda P.tema. Som, efeitos e regras continuam recebendo o tema original.
(function (G) {
'use strict';
const { BT, THREE: T } = G;
if (!T || !BT.Cenario) return;
const { PI, sin, cos, abs, max, min } = Math, TAU = PI * 2;
const { Forma, geo, mist, lim } = BT;
const { matSolido, torto, PECAS } = BT.KITC;
const lados = [-1, 1], ferro = '383440', madeira = '744731', corda = 'd1b891';
const rgb = cor => new T.Color('#' + cor);
const mistura = (a, b, k) => rgb(a).lerp(rgb(b), k).getHexString();

// Céu, horizonte, neblina, sol, luz direta, luz ambiente, reflexo do piso.
const horas = {
  ronda:    '09102d 36446e 765471 b7ccff 9dbbfa 4b3846 2.1',
  aurora:   '294572 e09c6f b06c6e ffc793 a1bde2 764654 2.5',
  vale:     '296a9e fce5ae abbdb4 ffe3a7 a6d8ff 715347 2.8',
  geada:    '1d345d cbe5ef 839cbf d0e5ff 9ed8ff 525681 2.4',
  mel:      '397494 ffd99a d3a075 ffd287 bde9fc 925243 3.0',
  estuario: '205168 e0c798 83a7a1 ffdaaa 92d3e9 67464a 2.7',
  bruma:    '101e39 7ba6aa 44697e 99cef3 65b9d8 4e4055 2.1',
  veus:     '1b0e33 905577 674664 e7b3e2 a496d1 542c49 1.9',
  prata:    '090937 597dbe 41568c c5ceff 80aafa 513652 2.4',
  seiva:    '102c39 6fbd98 416f63 e1ffa6 72c3ce 403846 2.1',
  casa:     '3a1c29 d07f50 965343 ffd394 e6b491 823737 2.3',
  esporo:   '080f22 205348 254347 96ffd9 66b8bd 613354 1.8',
  duna:     '396997 ffc891 e69868 ffcb8c b4d8ff b46137 2.8',
  eclipse:  '1f1533 a8625e 82485a ffc18e b886cb 712942 2.3',
  noite:    '081330 465e86 324266 baeeff 7394d6 574064 1.9',
  lava:     '321224 f56535 96372d ff9566 ff9c7f 9e2227 2.5',
  sal:      '0f2e39 7aaea3 477876 b7f5e9 88c8d9 584757 2.1',
  abismo:   '060916 2a2c50 293553 9bbae5 7495cd 662f36 1.9',
  calota:   '13345d 9bf5ed 627bb1 e6eaff 94c8fc 62416b 2.3',
  poeira:   '24232e 9c9383 696366 d2c6be aaa4ae 5d4d46 2.0',
  barro:    '1f1926 907363 624d4b bda497 9e97a4 6c4238 2.1',
  marfim:   '416773 e5dcc9 9bbcb5 ffe8d6 b7d7eb 655556 2.5',
  cinabre:  '3a203f f39a6e b05451 ffba84 f4a7b6 822936 2.3'
};
// Um registro por região. Pedra, piso, estrutura, cor local, luz, metal, fundo.
// Depois, os três assentamentos de piso, o estado da luz e o primeiro andar coberto.
const locais = [
  null,
  ['muralha','a3a1a0 8d94a7 303448 b13b35 ff963c c89558 2b2d43','585','ronda ronda aurora'],
  ['terreiro','86644c b2946b 583928 77a050 ffb34b d28f46 528c83','014','vale mel seiva'],
  ['boreal','62738d b3c8da 444659 276288 ffa64a c99452 6184a9','510','geada bruma noite'],
  ['colheita','946e46 b88a53 62372b da9221 ffc34c c38948 848744','018','mel aurora ronda'],
  ['carga','4b7169 94664b 483337 209a88 ffd575 a66333 337673','151','estuario vale sal'],
  ['farol','374457 746267 241f29 9b3545 ffc260 c58b49 17475b','511','bruma noite bruma'],
  ['sinas','484259 7a7189 261f32 86344d ff9344 dfaf70 372d4c','687','veus noite veus',2],
  ['luas','b6becb b7bfd2 2c3057 476ab3 9befff e0c585 263873','474','prata noite prata'],
  ['raiz','3d6854 918764 3d362f 3ea657 b6fd88 9e7441 337362','000','vale seiva seiva'],
  ['sopa','574340 916346 3e2826 ae4736 ffad40 bb7040 413127','186','casa esporo esporo',0],
  ['balanca','ae7148 c9915b 613e36 166576 ffce71 d68c32 a66d46','587','duna casa eclipse',1],
  ['vento','bc774e d89f74 6b3637 068792 ffce72 e4ae66 b45847','741','duna mel aurora'],
  ['mandibula','985345 be9361 423047 43a4a8 ffcb63 d59748 ae6c4a','007','duna lava eclipse'],
  ['vidro','937858 bba884 493a53 6774be ffac29 deb96d 465684','774','mel eclipse noite',1],
  ['lago','426481 856e68 35253e 1dbab7 ffaf43 e9b365 143d63','116','noite prata noite'],
  ['forno','543337 854b3f 341c28 ab2921 ff6b19 bf7130 b2220e','585','eclipse duna lava'],
  ['comboio','8a4735 a56d50 462c2a 963327 ff9d48 d49243 2b7789','851','mel duna aurora'],
  ['peneira','486061 877864 293f46 236568 eaffea b8894b 254749','154','sal bruma abismo',1],
  ['selos','3d445f 6e758e 272337 274966 87daff c58b56 141529','544','geada abismo abismo',1],
  ['lamina','587693 a1cbda 344965 22567c 9aeaff d1b178 47789f','577','geada calota calota'],
  ['dobro','585057 80716b 342934 984e2a ffaa39 db853a 443c4c','519','ronda casa aurora'],
  ['academia','526fa3 94b8d6 34366b 614c99 54fcec dacba9 2c567e','774','calota calota prata',1],
  ['eco','4f5c84 8292bd 2a244f 5e5cab b38aff 9fbadc 303565','504','geada abismo abismo',1],
  ['suspensa','576380 999fb9 293354 435384 a4e9ff ccb188 7887ab','159','calota geada aurora'],
  ['veias','444254 696876 252333 9c2d2a ff6920 cd7740 a72814','599','geada eclipse lava'],
  ['cinza','494750 7c7676 302c32 645d60 ffb551 827976 524e56','000','poeira poeira poeira'],
  ['catedral','544346 786466 261e28 59404a d4baa6 8b7668 482e31','085','barro barro eclipse'],
  ['templo','8e9580 aba590 e8eadb 646480 ffb975 d5af68 659897','610','marfim marfim sal'],
  ['bordo','75413a 8f705a 4c2e30 cd4022 ff9734 c78844 824331','010','mel cinabre cinabre'],
  ['recife','405366 906550 352539 19758c ffce66 e3a046 1c7787','181','estuario bruma aurora']
];
function ambiente(i, a) {
  const [nome, cores, pisos, luzes, teto = 3] = locais[i];
  const [pedra, piso, base, tinta, luz, metal, fundo] = cores.split(' ');
  const hora = luzes.split(' ')[a], [topo, baixo, nev, sol, ceu, chao, fl] = horas[hora].split(' ');
  const dentro = a >= teto, dia = +fl >= 2.5 && hora !== 'lava';
  const lume = BT.rgb(luz), meio = mistura(topo, baixo, .32), den = dentro ? .012 : .0066;
  const tema = {
    topo, meio, baixo, nev, mar: fundo, luz: sol, ceu, chao, fl: +fl, fh: dentro ? 1.65 : 1.34,
    dir: [a === 1 ? .6 : -.67, .8, .44], lua: [-.48,.235,-.83], corLua: sol, tamLua: dia ? .062 : .105,
    sol: dia, negra: [7,8,26,27].includes(i) ? 1 : 0, est: dia ? .04 : .85, piso: +pisos[a],
    den, denL: den * .82, bruma: dentro ? .038 : .021, brumaL: .009, longe: 1, fundoB: -.82,
    grade: { sat: i === 26 ? .46 : i === 27 ? .68 : 1.08, exp: dentro ? 1.57 : dia ? 1.19 : 1.35 },
    baixoL: i === 1 ? 'faa96b' : mistura(baixo,sol,.11), meioL: mistura(meio,ceu,.1),
    selo0: BT.rgb(base), selo1: lume.map(c => c * 1.5 + .15),
    aro: lume.map(c => c * 1.55 + .13), veia: [...lume.map(c => c * (i===25 || i===16 ? .61 : .135)),0]
  };
  return { id:i, a, nome, tema, pedra, piso, base, tinta, luz, metal, fundo, dentro,
    bosque:[2,9,28,29].includes(i), cais:[5,6,15,17,18,30].includes(i),
    sul:i>=11 && i<=17, gelo:[3,20,22,23,24,25].includes(i), ruina:i===26 || i===27 };
}

// Peças de oficina. Uma só geometria por sala. As formas móveis ficam separadas.
function caixa(F,c,x,y,z,w,h,d,br=0,metal=0) {
  F.em(x,y,z).cor(c,metal,br).caixa(w,h,d,0).sai();
}
function haste(F,c,p,q,r=.06,br=0) { F.cor(c,0,br).curva([p,q],r,5); }
function aro(F,c,x,y,z,r,e=.05,br=0,deitado=false,n=24) {
  const pts = [];
  for (let j=0; j<=n; j++) { const t=TAU*j/n; pts.push([r*sin(t),r*cos(t),0]); }
  F.em(x,y,z,deitado ? PI/2 : 0).cor(c,.32,br).curva(pts,e,4,{t0:0,t1:0}).sai();
}
function pedraBruta(F,c,x,y,z,r,altura) {
  F.em(x,y,z,0,F.S.n()*6).cor(c);
  torto(F,r,6,3,.45,altura/r);
  F.sai();
}
function ponta(F,c,x,y,z,r,h,br=0) {
  F.em(x,y,z).cor(c,.16,br).lofa([[0,r],[h*.72,r*.83],[h,.005]],6).sai();
}
function cristal(F,k,h) {
  for (let j=0; j<4; j++) {
    F.em(0,0,0,0,j*2.1,j ? -.34 : .05);
    ponta(F,j===0 ? k.luz : j===1 ? k.tinta : k.piso,j ? h*.12 : 0,-.18,0,h*.125,h*(j ? .72 : 1),j===0 ? .6 : .18);
    F.sai();
  }
}
function pendao(F,c,ouro,w,h,desgaste=false) {
  haste(F,ouro,[-w*.62,0,0],[w*.62,0,0],w*.045);
  // O topo fica preso à barra. O tecido ganha mais folga na bainha.
  const pt=(j,i) => [(i/4-.5)*w + sin(j*.9)*j*w*.025,
    -h*(j/4 + (j===4 ? (i%2 && desgaste ? -.29 : .2-abs(i-2)*.1) : 0)), w*.075*sin(i*2+j)];
  for (let j=0;j<4;j++) {
    F.o=j*.73;
    for (let i=0;i<4;i++) {
      F.cor(j===2 && i>0 && i<3 ? ouro : c);
      const p=[pt(j,i),pt(j+1,i),pt(j+1,i+1),pt(j,i+1)];
      F.quad(...p); F.quad(...p.reverse());
    }
  }
  F.o=0;
}
function sino(F,k,r) {
  F.em(0,0,0,0,0,0,r).cor(k.metal,.56).giro([[.94,-1],[.98,-.84],[.72,-.66],[.56,.1],[.42,.29],[.15,.35]],10);
  F.cor(k.luz,.1,.92).giro([[.92,-.83],[.85,-.76]],10).giro([[.22,-1.33],[.28,-1.15],[.16,-.92]],7).sai();
}
function fogo(F,k,h) {
  F.em(0,h,0);
  F.cor(k.base,.24).giro([[.25,-.29],[.46,-.12],[.48,.025]],8);
  F.cor(k.metal,.54).giro([[.5,-.06],[.5,.025]],8);
  F.cor(k.luz,0,3.8).lofa([[.02,.41],[.34,.27,.29,.04],[.7,.01,.01,-.13]],7);
  F.sai();
}
function pinheiro(F,k) {
  F.cor(madeira).lofa([[0,.38],[5,.09]],7);
  for (let j=0;j<3;j++) {
    const r=1.82-j*.34, h=1.22+j*1.36;
    F.cor('254854').lofa([[h,r],[h+2.65,.025]],8);
    F.cor('d4e8ed').lofa([[h+.24,r*.94],[h+2.82,.022]],8);
  }
}
function arvore(F,k,longe=false,passagem=false) {
  const cores = k.id===28 ? ['d1b8ac','fff0d7','fff7ea'] :
    k.id===29 ? ['8b1c2b','ed4a1a','f9892e'] :
    k.id===9 ? ['235351','408957','9bb84c'] : ['48723e','7e9e47','b4bf5c'];
  const tronco=k.id===28 ? '706065' : '523632';
  // Nas áreas de luta a lente passa sob a copa. O pé e as raízes mantêm o raio original.
  const alto=passagem?3.65:0;
  F.cor(tronco).lofa([[-.6,.58],[.48,.38],[2.15,.31,.35,.22],[3.84+alto,.15,.18,-.21]],7);
  for (let j=0;j<(longe ? 4 : 6);j++) {
    const d=j===0 ? .18 : F.S.entre(1.1,2.03), h=(j===0 ? 5.48 : F.S.entre(3.3,4.9))+alto;
    F.em(0,0,0,0,j*2.4);
    F.cor(tronco).curva([[.12,2.12+alto,0],[d*.66,h-.95,0],[d,h,0]],[.24,.15,.05],5);
    if (!longe) F.curva([[0,.92,0],[.36,.2,0],[.89,.02,0]],[.3,.21,.04],4);
    F.o=.6;
    pedraBruta(F,cores[j===0 ? 2 : j%2],d,h,0,1.73,1.22);
    if (!longe) pedraBruta(F,cores[2],d+.36,h+.72,.26,1.22,.69);
    F.o=0; F.sai();
  }
}
function trigo(F,k,n=22) {
  for (let j=0;j<n;j++) {
    const x=F.S.entre(-.7,.7),z=F.S.entre(-.6,.6),h=F.S.entre(.55,1.3);
    F.em(x,0,z,0,j*1.84,-.17);
    F.o=.38; F.cor('b78728').tri([-.04,0,0],[.04,0,0],[.045,h,0]);
    F.cor(j%2 ? 'ffd479':'d49b26').lofa([[h*.74,.035],[h,.078],[h+.17,.01]],3);
    F.o=0; F.sai();
  }
}
function cogumelo(F,k) {
  for (let j=0;j<3;j++) {
    const r=1-j*.23;
    F.em(j===1 ? .56 : j===2 ? -.44:0,0,j*.2,0,0,j===1 ? -.23 : .1,r);
    F.cor('cdb991',0,.12).lofa([[0,.32],[.41,.23],[1.18,.095],[1.52,.18]],7);
    F.cor('89ffd5',0,1.32).lofa([[1.27,.12],[1.43,.83]],9);
    F.cor(j===1 ? 'd08c42':'278987').lofa([[1.45,.86],[1.74,.51],[1.86,.07]],9);
    F.sai();
  }
}
function vela(F,k) {
  for (let j=0;j<3;j++) {
    const h=.53+j*.27;
    F.em((j-1)*.2,0,j%2*.18).cor(k.ruina ? 'a49b89':'e9d4aa').giro([[.11,0],[.08,h]],6);
    F.cor(k.luz,0,4.3).lofa([[h,.05],[h+.08,.085],[h+.3,.003]],6).sai();
  }
}
function estante(F,k,longe=false) {
  caixa(F,k.base,0,1.5,-.18,1.77,3,.3);
  for(let j=0;j<4;j++) {
    caixa(F,k.metal,0,.28+j*.69,.02,1.92,.09,.61);
    for(let b=0;b<8;b++) {
      const h=F.S.entre(.29,.61), x=(b-3.5)*.205;
      const cor=[k.tinta,k.piso,k.pedra,'734848'][F.S.int(0,3)];
      if(longe) {
        const y=.32+j*.69;
        F.cor(cor).quad([x-.091,y,.29],[x+.091,y,.29],[x+.091,y+h,.29],[x-.091,y+h,.29]);
      } else {
        caixa(F,cor,x,.32+j*.69+h/2,.1,.18,h,.36);
        caixa(F,corda,x,.4+j*.69,.29,.16,.025,.025,.1);
      }
    }
  }
}
function mesa(F,k) {
  caixa(F,madeira,0,.8,0,2.14,.13,.97);
  for (const t of lados) {
    caixa(F,madeira,t*.87,.4,0,.13,.81,.72);
    for(const d of [-1,0,1]) {
      F.em(d*.68,.87,t*.32);
      F.cor(k.id===10 ? k.metal : 'e0c497').giro([[.075,0],[.19,.14],[.17,.15]],7);
      F.cor('975336').giro([[.17,.147],[.17,.15]],7).sai();
    }
  }
  F.em(0,.89,0).cor('e4a256').bola(.35,.16,.16,7,3).sai();
  for(const t of lados) caixa(F,corda,t*.11,1.039,0,.038,.014,.13);
}
function fardo(F,k) {
  caixa(F,madeira,0,.55,0,1.34,1.1,1.08);
  for(const t of lados) {
    caixa(F,corda,t*.43,.56,0,.075,1.17,1.13);
    caixa(F,k.base,0,.56,t*.52,1.36,.12,.1);
  }
  F.em(0,.56,.59,PI/2).cor(k.tinta).giro([[.15,0],[.155,.07]],7).sai();
}
function espantalho(F,k) {
  haste(F,madeira,[0,0,0],[0,2.6,0],.07);
  haste(F,madeira,[-.99,1.72,0],[.99,1.72,0],.075);
  F.cor(k.tinta).lofa([[.79,.48,.31],[1.62,.34,.23],[1.81,.52,.25]],7);
  F.cor(corda).lofa([[1.8,.22],[2.11,.32],[2.41,.16]],7);
  F.cor(madeira).giro([[.53,2.23],[.52,2.3],[.3,2.4],[.18,2.62]],7);
  for(const x of [-.13,.13]) caixa(F,ferro,x,2.08,.29,.09,.09,.055);
}

function balanca(F,k) {
  F.cor(k.base).giro([[.56,0],[.37,.28],[.16,.33],[.11,2.8],[.3,2.99],[.14,3.19]],8);
  haste(F,k.metal,[-1.26,2.62,0],[1.26,2.91,0],.078);
  for(const s of lados) {
    const y=s>0?1.39:1.1;
    for (let j=0;j<3;j++) haste(F,k.metal,[1.13*s,y+1.55,0],[1.13*s+.51*sin(j*2.1),y,.51*cos(j*2.1)],.022);
    F.em(1.13*s,y,0).cor(k.metal,.58).giro([[.26,-.2],[.55,-.03],[.57,.025]],10);
    F.cor(s<0?k.luz:k.pedra,.2,.3).giro([[.24,-.03],[.17,.24]],7).sai();
  }
}
function tripode(F,k) {
  for (const d of lados) haste(F,k.base,[d*.72,0,0],[d*.36,2.96,0],.082);
  haste(F,k.metal,[-.79,2.78,0],[.79,2.78,0],.081);
  F.em(0,2.48,0); sino(F,k,.56); F.sai();
}
function fornalha(F,k) {
  F.cor(k.base).giro([[.86,0],[.94,.32],[.72,1.72],[.41,2.38],[.58,2.58],[.59,2.81]],8);
  for (let j=0;j<8;j++) {
    F.em(0,0,0,0,j*PI/4);
    caixa(F,k.luz,0,.92,.801,.17,1.15,.1,2.6);
    F.sai();
  }
  for (let j=0;j<3;j++) aro(F,k.metal,0,.36+j*.65,0,.88-j*.09,.071,.19,true,8);
  F.em(0,2.8,0); fogo(F,k,0); F.sai();
}
function cilindro(F,k) {
  F.cor(k.pedra).giro([[.64,-.09],[.65,.21],[.52,.44],[.43,3.18],[.62,3.45],[.65,3.61]],8);
  F.cor(k.metal,.5).giro([[.53,.42],[.54,.55]],8).giro([[.52,3.11],[.52,3.24]],8);
}
function mastro(F,k,h) {
  haste(F,k.base,[0,0,0],[0,h+.28,0],.091);
  F.em(.52,h,0); pendao(F,k.tinta,k.metal,1,h*.54,k.ruina); F.sai();
}
function cristaleira(F,k) {
  caixa(F,k.base,0,.44,0,1.38,.88,1.19);
  for(const u of lados) for(const v of lados)
    caixa(F,k.metal,u*.61,1.68,v*.53,.053,1.78,.055,.12);
  caixa(F,k.metal,0,2.57,0,1.43,.11,1.26);
  F.em(0,1.66,0);
  aro(F,k.luz,0,0,0,.44,.036,1.1);
  ponta(F,k.tinta,0,-.42,0,.1,.78,.62);
  F.sai();
}
function anfora(F,k) {
  F.cor(k.tinta).giro([[.26,0],[.56,.92],[.5,1.33],[.19,1.58],[.22,1.89],[.18,1.91]],10);
  for(const x of lados) aro(F,k.metal,x*.41,1.41,0,.21,.047);
  F.cor(k.metal,.35).giro([[.57,.98],[.56,1.08]],10).giro([[.25,1.86],[.23,1.93]],10);
}
function carro(F,k) {
  caixa(F,k.base,0,.74,0,1.76,.19,2.57);
  for(const d of lados) {
    for(const z of [-.81,.81]) {
      F.em(d*.94,.56,z,0,PI/2);
      aro(F,k.base,0,0,0,.54,.084,0,false,12);
      for(let j=0;j<4;j++) haste(F,k.metal,[-.54*sin(j*PI/4),-.54*cos(j*PI/4),0],[.54*sin(j*PI/4),.54*cos(j*PI/4),0],.044);
      F.sai();
    }
    caixa(F,madeira,d*.78,1.09,0,.08,.57,2.5);
    haste(F,madeira,[d*.49,.65,0],[d*.49,.51,2.82],.064);
  }
  F.em(0,.83,-.49); fardo(F,k); F.sai();
  F.em(0,.85,.69,0,.12,0,.84); fardo(F,k); F.sai();
}
function junco(F,k) {
  for(let j=0;j<7;j++) {
    F.em(0,0,0,0,j*2.4,-.14-j*.04);
    F.cor('5f9355').curva([[.24,0,0],[.24,.62,0],[.34,F.S.entre(.87,1.94),0]],[.075,.052,.009],4);
    F.sai();
  }
  for(let j=0;j<6;j++) {
    F.em(0,.44,0,.73,j*PI/3);
    F.cor(j%2 ? 'f09ca1' : 'ffd8c8',0,.27).lofa([[0,.06,.03],[.26,.16,.062],[.59,.005]],5);
    F.sai();
  }
}
function marcoSala(F,k,grande) {
  switch(k.id) {
    case 1:
      if(grande) { cilindro(F,k); fogo(F,k,3.89); }
      else { caixa(F,k.base,0,.47,0,1.37,.95,.48); for(const t of [-1,0,1]) haste(F,k.metal,[t*.39,.41,0],[t*.41,2.68,0],.05); }
      break;
    case 2: if(grande) arvore(F,k); else mesa(F,k); break;
    case 3: if(grande) pinheiro(F,k); else tripode(F,k); break;
    case 4: if(grande) espantalho(F,k); trigo(F,k); break;
    case 5: case 6: case 30:
      if(grande) { mastro(F,k,4.7); aro(F,k.metal,0,1,.19,.68,.11); }
      else fardo(F,k);
      break;
    case 7:
      if(grande) tripode(F,k);
      else { caixa(F,k.pedra,0,.66,0,1.09,1.48,.44); F.em(0,1.39,0).cor(k.pedra).bola(.55,.36,.23,7,3).sai(); vela(F,k); }
      break;
    case 8: case 19:
      F.cor(k.base).giro([[.74,0],[.54,.29],[.44,.55],[.31,1]],8);
      aro(F,k.metal,0,1.79,0,.91,.11);
      aro(F,k.luz,0,1.79,0,.73,.042,.9);
      if(k.id===8) F.em(0,1.79,0,PI/2).cor('b6dceb',.72,.25).giro([[.68,-.08],[.68,.08]],12).sai();
      else for(let j=0;j<3;j++) caixa(F,k.tinta,(j-1)*.27,1.81,0,.17,j===1 ? 1.25:.82,.2,.34);
      break;
    case 9: case 28: case 29: arvore(F,k,false,true); break;
    case 10: if(k.a===0) mesa(F,k); else cogumelo(F,k); break;
    case 11: if(k.a===2) estante(F,k); else if(grande) balanca(F,k); else anfora(F,k); break;
    case 12:
      for(let j=-2;j<=2;j++) {
        const h=2.8-abs(j)*.46;
        F.em(j*.31,0,0).cor(k.metal,.34).giro([[.13,0],[.13,h],[.2,h+.23],[.13,h+.25]],7).sai();
      }
      break;
    case 13: case 20: case 23: cristal(F,k,grande ? 3.65:1.59); break;
    case 14: if(grande) tripode(F,k); else cristaleira(F,k); break;
    case 15: if(grande) anfora(F,k); else junco(F,k); break;
    case 16: case 25: fornalha(F,k); break;
    case 17: if(grande) { F.em(0,0,0,0,0,0,.61); carro(F,k); F.sai(); } else fardo(F,k); break;
    case 18: if(grande) cogumelo(F,k); else {
      F.cor(k.base).giro([[.54,0],[.37,.74],[.8,1],[.78,1.16]],8);
      F.cor(k.luz,0,.45).giro([[.71,1.17],[.31,1.35],[.03,1.41]],8);
    } break;
    case 21: if(grande) cilindro(F,k); else fardo(F,k); break;
    case 22: if(grande) cristal(F,k,2.6); else estante(F,k); break;
    case 24: mastro(F,k,4.85); aro(F,k.metal,0,3.7,0,.97,.055); break;
    case 26: for(const d of lados) F.em(d*.38,0,0,0,0,d*.24).cor(k.pedra).caixa(.42,1.53,.56,.057,.72).sai(); break;
    case 27: if(grande) { cilindro(F,k); ponta(F,k.base,0,3.61,0,.65,1.71); } else pedraBruta(F,k.pedra,0,.32,0,.87,1); break;
  }
}
function luminaria(F,k) {
  if(k.ruina){ vela(F,k); return; }
  if(k.id===10 && k.a>0){ F.em(0,0,0,0,0,0,.62); cogumelo(F,k); F.sai(); return; }
  const h=k.cais ? 1.76 : k.gelo ? 1.52 : 1.37;
  F.cor(k.base).giro([[.31,0],[.32,.12],[.145,.24],[.12,h-.28],[.34,h-.21],[.34,h-.14]],7);
  if([1,11,16,21,25].includes(k.id)) { fogo(F,k,h); return; }
  if([8,13,22,23].includes(k.id)) { ponta(F,k.luz,0,h-.17,0,.19,.72,2.1); aro(F,k.metal,0,h+.14,0,.53); return; }
  if(k.bosque && k.id!==28) { F.em(0,h-.14,0,0,0,0,.64); vela(F,k); F.sai(); return; }
  F.cor(k.luz,0,3.1).giro([[.23,h-.14],[.26,h+.32]],6);
  F.cor(k.base).giro([[.41,h+.32],[.09,h+.58],[.08,h+.73]],6);
  for(let j=0;j<3;j++) {
    const x=sin(j*TAU/3)*.25,z=cos(j*TAU/3)*.25;
    haste(F,k.metal,[x,h-.15,z],[x,h+.33,z],.026);
  }
}
function parede(F,k,w) {
  const h=14.7;
  caixa(F,k.base,0,h/2-.05,1.52,w+.18,h,1.28);
  const n=max(1,Math.round(w/4)), passo=w/n;
  for(let j=0;j<n;j++) {
    F.em(-w/2+passo*(j+.5),0,0);
    caixa(F,k.pedra,-passo/2,h/2,.66,.59,h,1.23);
    caixa(F,k.metal,-passo/2,2,.26,.64,.18,.52);
    if(passo>2) {
      if(k.id===22 || (k.id===11 && k.a===2)) {
        F.em(0,.31,.62,0,PI,0,[passo*.47,1.7,1]); estante(F,k,true); F.sai();
      } else if(k.id===10 && !k.a) {
        caixa(F,madeira,0,3,.74,passo*.78,3.67,.32);
        for(let l=0;l<4;l++) caixa(F,k.luz,(l-1.5)*passo*.15,3,.55,passo*.114,2.87,.08,.86);
      } else if(k.id===10) {
        F.em(0,0,.37,0,PI,0,1.78); cogumelo(F,k); F.sai();
        for(let l=0;l<3;l++) {
          const a=(l-1)*.58;
          F.cor('31604e',0,.18).curva([[a*.3,1,.43],[a,3,.21],[a-.46,5,.17],[a+.22,7,.14]],[.24,.16,.11,.04],5);
        }
      } else {
        for(const t of [-1,0,1]) {
          const alto=4.8-abs(t)*1.37;
          caixa(F,k.tinta,t*.54,4+alto/2,.8,.34,alto,.23,.48);
          ponta(F,k.luz,t*.54,4+alto,.8,.19,.55,.62);
        }
        if(k.id===14 && passo>3.1){ F.em(0,0,.12,0,PI); cristaleira(F,k); F.sai(); }
      }
      for (const d of lados) haste(F,k.metal,[d*passo*.5,7,.43],[0,10,.43],.115);
    }
    F.sai();
  }
  for(const y of [.32,10.5,13.4]) caixa(F,k.pedra,0,y,.37,w,.48,.53);
}
function borda(F,k,w) {
  if(k.dentro) return parede(F,k,w);
  const n=max(1,Math.round(w/2.3));
  if(k.bosque || k.id===4 || k.ruina) {
    for(let j=0;j<n;j++) {
      F.em((j+.5)*w/n-w*.5,0,.57);
      if(k.id===4) trigo(F,k,13);
      else {
        pedraBruta(F,k.pedra,0,.05,0,.82,.37);
        if(!k.ruina) pedraBruta(F,k.id===29?'ae492e':'597b42',.37,.17,.24,.84,.51);
      }
      F.sai();
    }
  } else if(k.cais || k.id===3 || k.id===24 || k.id===12) {
    for(let j=0;j<=n;j++) {
      const x=j*w/n-w*.5;
      caixa(F,k.base,x,.51,.2,.23,1.28,.24);
      caixa(F,k.metal,x,1.09,.2,.26,.11,.26);
      if(j!==n) F.cor(k.cais?corda:k.metal).curva([[x,.98,.2],[x+.5*w/n,.77,.2],[x+w/n,.98,.2]],.05,4);
    }
  } else {
    caixa(F,k.pedra,0,.32,.31,w+.04,.69,.78);
    caixa(F,k.metal,0,.68,.31,w+.04,.11,.85);
    for(let j=0;j<n;j++) {
      const x=(j+.5)*w/n-w*.5;
      if(k.id===1) {
        caixa(F,k.pedra,x,.92,.29,w/n*.61,.73,.67);
        caixa(F,k.base,x,1.29,.29,w/n*.66,.16,.76);
      } else if(k.gelo) ponta(F,k.piso,x,.57,.29,.34,F.S.entre(.32,1.51),.08);
      else caixa(F,k.tinta,x,.32,-.102,min(w/n*.78,1.4),.31,.07,.14);
    }
  }
}
function torii(F,k,w) {
  for(const s of lados) {
    F.em(s*w,0,0,0,0,s*.037);
    F.cor(k.base).giro([[.26,0],[.22,5.13]],8);
    F.cor(k.metal,.53).giro([[.38,0],[.32,.52]],8).giro([[.29,4.35],[.29,4.48]],8).sai();
  }
  caixa(F,k.base,0,4.1,0,w*2+.95,.3,.3);
  caixa(F,k.base,0,4.9,0,w*2+1.3,.34,.51);
  F.cor(k.tinta).curva([[-w-1,5.39,0],[-w*.68,5.12,0],[0,5.07,0],[w*.68,5.12,0],[w+1,5.39,0]],.24,5);
  caixa(F,k.metal,0,4.55,0,.99,.53,.58);
  caixa(F,'333253',0,4.55,0,.88,.42,.61);
  F.cor(corda).curva([[-w,4.3,0],[0,3.6,0],[w,4.3,0]],.058,4);
  for(let j=-2;j<3;j++) caixa(F,k.base,j*w*.31,3.45+abs(j)*.23,0,.11,.36,.035);
}
// Os dois pilares acesos distinguem a saída dos sinais da lei.
function portico(F,k,w,final) {
  if(k.id===28) return torii(F,k,w);
  for(const t of lados) {
    F.em(t*w,0,0);
    if(k.bosque) {
      F.cor(madeira).curva([[0,-.14,0],[t*.18,2.3,0],[-t*.33,4.4,0],[-t*w*.58,5.24,0]],[.4,.26,.23,.09],6);
      if(k.id===9 || k.id===29) pedraBruta(F,k.id===9?'4c9648':'ce351c',-t*.3,4.8,0,1.23,.84);
    } else if(k.sul && !k.cais) cilindro(F,k);
    else {
      caixa(F,k.base,0,2.37,0,.51,4.89,.68);
      caixa(F,k.pedra,0,.38,0,.75,.92,.87);
    }
    for(const y of [.91,3.67]) caixa(F,k.metal,0,y,0,.67,.17,.75,.08,.31);
    if(!k.ruina) {
      caixa(F,k.luz,0,2.32,0,.115,2.38,.74,final?2.4:.87);
      if(k.gelo) ponta(F,k.luz,0,4.37,0,.34,1.39,.44);
    } else { F.em(0,.97,0); vela(F,k); F.sai(); }
    F.sai();
  }
  if(k.cais || k.id===3 || k.id===4 || k.id===26) {
    F.cor(corda).curva([[-w,4.82,0],[0,4.09,0],[w,4.82,0]],.067,5);
    if(k.id===3 || k.id===6 || k.id===30){ F.em(0,3.99,0); sino(F,k,.37); F.sai(); }
  } else if(k.sul || [7,8,22,27].includes(k.id)) {
    const curva=[[-w,3.55,0],[-w*.81,4.61,0],[0,5.94,0],[w*.81,4.61,0],[w,3.55,0]];
    F.cor(k.pedra).curva(curva,.36,6);
    F.cor(k.metal,.36).curva(curva.map(([x,y])=>[x,y+.29,0]),.12,5);
    aro(F,k.metal,0,4.85,0,.57,.094);
    if(k.id===7 || k.id===14){ F.em(0,4.91,0); sino(F,k,.34); F.sai(); }
  } else {
    caixa(F,k.base,0,4.39,0,w*2+.54,.62,.66);
    caixa(F,k.metal,0,4.71,0,w*2+.85,.13,.79);
    if(k.id===1) for(let j=-2;j<=2;j++) caixa(F,k.pedra,j*w*.41,4.98,0,.78,.61,.56);
  }
  if(!k.ruina) {
    F.em(0,4.21,0,0,0,PI/4);
    caixa(F,k.base,0,0,0,.87,.87,.78);
    caixa(F,final?'82edff':k.luz,0,0,0,.45,.45,.82,final?3.2:1.75);
    F.sai();
  }
}

// Segundo plano. Cada grupo tem pé no terreno ou amarrações à rocha acima dele.
function casa(F,k,x,y,z,r=1) {
  F.em(x,y,z,0,0,0,r);
  caixa(F,k.id===3?'8d6350':k.piso,0,1,0,5,3,3.8);
  F.em(0,2.46,0).cor(k.gelo?'c7dce1':k.tinta).chapa([[-3,0],[3,0],[0,2.31]],4.83).sai();
  caixa(F,k.base,0,1,1.94,.98,2,.18);
  for(const d of lados) {
    caixa(F,k.luz,d*1.56,1.6,1.94,.83,.79,.13,1.27);
    caixa(F,k.base,d*1.56,1.6,2.03,.072,.81,.071);
    caixa(F,k.base,d*2.38,1,1.95,.21,3,.19);
  }
  caixa(F,k.pedra,1.52,3.67,-.7,.7,2.1,.66);
  F.sai();
}
function torre(F,k,x,y,z,h,r=2.8) {
  F.em(x,y,z);
  F.cor(k.pedra).giro([[r*1.26,-12],[r,1],[r*.93,h-1.48],[r*1.1,h-1],[r*1.14,h]],10);
  F.cor(k.metal,.32).giro([[r*1.15,h-.93],[r*1.15,h-.68]],10);
  for(let j=0;j<10;j++) {
    F.em(0,0,0,0,j*TAU/10);
    janela();
    F.sai();
  }
  function janela() {
    caixa(F,k.luz,0,h-3,r*.94,r*.14,1.44,.22,1.23);
    if(k.id===1 || k.id===23) caixa(F,k.pedra,0,h+.48,r*.96,r*.38,1.4,r*.34);
  }
  if(k.id===1) {
    F.em(0,h+1,0,0,0,0,r*1.41); fogo(F,k,.26); F.sai();
    F.em(0,h-1.14,r*1.17); pendao(F,k.tinta,k.metal,r*.73,4.94); F.sai();
  } else if(k.id===6 || k.id===30) {
    F.cor(k.luz,0,3.65).giro([[r*.64,h],[r*.65,h+2.46]],8);
    F.cor(k.tinta).giro([[r*.99,h+2.46],[r*.05,h+4.65]],8);
    for(let j=0;j<6;j++) caixa(F,k.base,r*.65*sin(j*PI/3),h+1.21,r*.65*cos(j*PI/3),.19,2.5,.19);
  } else if(k.id===23) {
    F.em(0,h,0); cristal(F,k,r*1.8); F.sai();
  } else {
    F.cor(k.tinta).giro([[r*1.21,h],[r*.66,h+r],[.15,h+2.8*r]],9);
    ponta(F,k.metal,0,h+2.8*r,0,.25,1.32,.28);
  }
  F.sai();
}
function navio(F,k) {
  F.cor(k.base).lofa([[-3,6,1],[.16,9,2.64],[1.41,10,2.82]],10);
  F.cor(k.metal).lofa([[.62,9.53,2.82],[.89,9.69,2.91]],10);
  for(let j=-3;j<=3;j++) caixa(F,k.luz,j*1.81,.26,2.69,.62,.36,.18,.87);
  for(let j=0;j<2;j++){
    const x=j===0 ? -3.1 : 3.8,h=11.8-j*2;
    haste(F,madeira,[x,1,0],[x,h+1.38,0],.2);
    haste(F,corda,[x,h,0],[j?9:-9,1.46,0],.057);
    F.em(x,h,0); pendao(F,j?k.tinta:'e3cead',k.metal,5.46,h-5.24); F.sai();
  }
}
function moinho(F,k) {
  F.cor('d0b385').giro([[3.46,-6],[2.34,6],[2.16,10.36]],10);
  F.cor('963c24').giro([[2.89,10.23],[.12,13.41]],10);
  caixa(F,madeira,0,.36,2.98,1.39,3.43,.35);
  for(const d of lados) caixa(F,k.luz,d*1.02,5.2,2.28,.54,.95,.29,1.5);
}
function pas(F,k) {
  for(let j=0;j<4;j++){
    F.em(0,0,0,0,0,j*PI/2);
    caixa(F,madeira,0,3.69,0,.24,7.43,.25);
    caixa(F,'e8d2a4',.85,4.97,0,1.54,4.49,.14);
    for(let l=0;l<5;l++) caixa(F,k.base,.83,2.81+l*1.09,0,1.82,.086,.22);
    F.sai();
  }
  F.cor(k.metal,.44).bola(.66,.66,.56,8,4);
}
function guindaste(F,k,h) {
  for(const d of lados) {
    haste(F,k.base,[d*1.67,-6,0],[d*.6,h,0],.45);
    haste(F,k.metal,[d*1.29,h*.39,0],[-d*1.03,h*.71,0],.24);
  }
  haste(F,k.base,[-3,h-3.77,0],[7.2,h,0],.36);
  haste(F,k.metal,[0,h*.43,0],[5.2,h-.78,0],.23);
  haste(F,corda,[0,h,0],[6.86,h,0],.095);
  haste(F,corda,[6.86,h,0],[6.86,h*.36,0],.104);
  aro(F,k.metal,6.86,h,0,.65,.16);
  F.em(6.86,h*.34-2.14,0,0,.21,0,2.2); fardo(F,k); F.sai();
}
function comporta(F,k) {
  for(const d of lados) {
    caixa(F,k.base,d*5.7,2,0,1.3,21,1.4);
    haste(F,corda,[d*4.65,12,0],[d*4.65,5.08,0],.11);
    F.em(d*5.7,12.3,0,0,0,0,3); fogo(F,k,0); F.sai();
  }
  caixa(F,madeira,0,11,0,13,.82,.86);
  aro(F,k.metal,0,11,.54,2,.245);
  for(let j=0;j<4;j++) haste(F,k.metal,[-2*sin(j*.785),11-2*cos(j*.785),.54],[2*sin(j*.785),11+2*cos(j*.785),.54],.107);
}
function reclusao(F,k) {
  // Sant'Almira, Terras Devastadas, Criatura Lendária. Só o telhado e os pináculos emergem.
  F.cor(k.pedra).chapa([[-9,-7],[9,-7],[9,1.58],[0,9.2],[-9,1.58]],12);
  for(const d of lados) {
    F.em(d*8.2,2.28,0);
    caixa(F,k.base,0,1.5,0,3.28,14.3,3.45);
    F.cor(k.pedra).giro([[2.92,8.65],[1.58,10.09],[.055,16.86]],5);
    for(let j=-1;j<=1;j++) caixa(F,k.luz,j*.77,5.44,1.72,.32,3.4-abs(j)*.78,.28,.52);
    F.sai();
    haste(F,k.base,[0,9.61,6.42],[9.58*d,1.28,6.42],.56);
  }
  aro(F,k.metal,0,4.6,6.13,2.21,.31,.19);
  for(let j=0;j<8;j++) {
    const x=sin(j*PI/4),y=cos(j*PI/4);
    aro(F,k.luz,x*1.37,4.6+y*1.37,6.24,.51,.115,.44,false,8);
    haste(F,k.base,[0,4.6,6.31],[2*x,4.6+2*y,6.31],.093);
  }
}
function lamina(F,k) {
  // Skjoldrun, a cidade está sobre o gume, no vão da montanha.
  for(const x of [-9,9]) pedraBruta(F,k.pedra,x,0,-3,7.62,14.8);
  pedraBruta(F,k.pedra,0,14.84,-3,9.99,4.93);
  for(const d of lados) ponta(F,k.piso,d*4,14.25,-3,6,8.76);
  F.em(0,5.21,5);
  F.cor('83dfef',.54,.53).chapa([[-19,-1.15],[12,-1.12],[18,0],[12,1.08],[-19,1.11]],2.49,.3);
  haste(F,k.luz,[-19,-.48,1.26],[15.11,-.32,1.26],.13,1.42);
  haste(F,k.metal,[-19,-5.88,0],[-19,6.09,0],.61);
  haste(F,k.base,[-29.2,0,0],[-19,0,0],.76);
  aro(F,k.metal,-29,0,0,1.42,.55);
  for(let j=-3;j<=2;j++) casa(F,k,j*3.95,1.51,0,.68);
  for(const x of [-9.85,9.85]) {
    for(const d of lados) haste(F,k.base,[x+d*.63,-.52,1.15],[x+d*.63,-5.11,1.15],.051);
    caixa(F,madeira,x,-5.28,1.1,1.77,.59,1.32);
  }
  F.sai();
}
function pagode(F,k) {
  for(let i=0;i<3;i++) {
    const y=i*4.54,w=7-i*1.26;
    caixa(F,k.base,0,y,0,w*1.19,4.53,w*.97);
    for(let j=-2;j<=2;j++) caixa(F,k.luz,j*w*.22,y+.36,w*.49,w*.16,2.03,.065,.58);
    F.cor(k.tinta).lofa([[y+1.68,w*1.41,w],[y+2.18,w*1.39,w],[y+4.37,w*.55,w*.48]],4);
    for(const s of lados) for(const d of lados)
      haste(F,k.tinta,[s*w*.95,y+2.01,d*w*.68],[s*w*1.22,y+2.96,d*w*.82],[.31,.09]);
  }
  ponta(F,k.metal,0,13.41,0,.36,3.7,.17);
}
function silhueta(F,k,principal) {
  // A contravista mostra outro ofício ou outra parte da cidade. Deixar o
  // objeto maior com a sua própria silhueta mesmo nos dois lados da ponte.
  if(!principal) {
    switch(k.id) {
      case 3:
        torre(F,{...k,pedra:'d9e3e9',tinta:'cad9e2'},0,0,0,11.5,2.1);
        for(const d of lados) { F.em(4*d,0,1); pinheiro(F,k); F.sai(); }
        return;
      case 4:
        for(const d of lados) {
          F.em(d*2.8,0,-d*1.72);
          F.cor('edd5a1').giro([[2.64,-2],[2.27,7]],10);
          F.cor('b1652c').giro([[2.8,7],[.33,10.66]],10);
          caixa(F,madeira,0,1.21,2.48,1.43,2.45,.28); F.sai();
        }
        return;
      case 7: casa(F,{...k,tinta:'732739'},0,.71,0,1.68); torre(F,k,-3.38,.41,-2.54,7.62,1.78); return;
      case 8:
        torre(F,k,0,0,0,9.1,2.46);
        for(const d of lados) torre(F,k,d*4,0,1.1,5.23,1.68);
        return;
      case 9:
        // Floresta Eterna, Marcos & sinais. Raiz sobre pedra alta.
        pedraBruta(F,'70947a',0,2.1,0,3.8,6.41);
        for(let j=0;j<6;j++){
          F.em(0,0,0,0,j*PI/3);
          F.cor(madeira).curva([[0,9.32,0],[1.11,8.32,1],[1.53,6,3.12],[1.2,1.21,4.42],[2.42,0,5.59]],[.66,.56,.45,.29,.06],6);
          F.sai();
        }
        F.em(0,8,0,0,0,0,1.38); arvore(F,k); F.sai(); return;
      case 11: case 14:
        for(const d of [-1,0,1]) {
          const h=6.82-abs(d)*2.75;
          F.em(4.37*d,0,abs(d)*1.86);
          F.cor(k.piso).giro([[2.43,-2],[2.34,h]],8);
          F.cor(k.id===11?'b46033':'13858b').giro([[2.51,h],[2.67,h+1.15],[1.85,h+2.61],[.16,h+3.74]],10);
          ponta(F,k.metal,0,h+3.62,0,.15,1.11);
          for(let j=-1;j<=1;j++) caixa(F,k.base,j,h-1.62,2.18,.46,1.53,.52);
          F.sai();
        }
        return;
      case 12:
        for(const d of [-1,0,1]) {
          torre(F,{...k,tinta:'3b397c',pedra:'daa874'},d*3.2,0,d*d,8-abs(d)*2.7,1.6);
        }
        return;
      case 13: F.em(0,0,0); cristal(F,k,10.39); F.sai(); return;
      case 16: case 25:
        for(let j=0;j<4;j++) {
          const r=8-j*.92;
          F.cor(k.pedra).giro([[r,j*2.24],[r,(j+1)*2.24]],11);
          F.cor(k.luz,0,.86).giro([[r+.09,(j+1)*2.24],[r+.06,(j+1)*2.24+.19]],11);
        }
        if(k.id===16) casa(F,{...k,tinta:'9b2d29'},0,9.73,0,1.27);
        else torre(F,k,0,9,0,3.48,1.43);
        return;
      case 17: navio(F,k); return;
      case 18: casa(F,{...k,tinta:'356278'},0,1.56,0,1.51); return;
      case 19:
        for(let j=0;j<4;j++) {
          const r=8.45-j*1.45;
          F.cor(k.pedra).giro([[r,j*2.4],[r,(j+1)*2.4]],13);
          aro(F,k.luz,0,(j+1)*2.4,0,r,.15,.63,true,13);
        }
        return;
      case 20: F.em(0,0,0); cristal(F,k,11.5); F.sai(); return;
      case 21:
        caixa(F,k.pedra,0,3.8,0,14.5,8.28,5.33);
        caixa(F,k.luz,0,3.16,2.69,6.32,6.34,.32,1.73);
        for(const d of lados) torre(F,{...k,tinta:'6f7380'},d*5.1,0,3.35,7.53,1.76);
        return;
      case 22: case 24:
        for(const d of [-1,0,1]) torre(F,{...k,tinta:'a43537',pedra:k.id===24?'712929':k.pedra},d*3,0,abs(d),10-abs(d)*3.75,1.7);
        return;
      case 23: torre(F,k,0,0,0,10); return;
      case 26: case 27:
        for(const d of lados) {
          caixa(F,k.pedra,d*3.41,2.78,0,1.5,6.64,2.1);
          haste(F,k.pedra,[d*3.4,6,0],[d*.66,8.31,0],.91);
          haste(F,k.metal,[d*3.45,4.3,0],[d*6.63,.32,1.1],.18);
        }
        return;
      case 28: F.em(0,0,0,0,0,0,1.83); torii(F,k,3.3); F.sai(); return;
      case 29:
        torre(F,{...k,pedra:'ada187',tinta:'39466a'},0,0,0,8.83,2.34);
        F.em(-5.31,-.76,0,0,0,0,1.53); arvore(F,k); F.sai();
        return;
    }
  }
  switch(k.id) {
    case 1:
      torre(F,k,0,0,0,principal?13:9.4,3.38);
      for(const t of lados) {
        F.em(0,0,0,0,t*.29);
        caixa(F,k.pedra,t*9,-3.76,0,13,16,2.99);
        caixa(F,k.base,t*9,4.37,0,13,.48,3.36);
        for(let j=2;j<8;j++) {
          caixa(F,k.base,t*j*2,4.95,0,1.13,1.1,2.38);
          caixa(F,k.luz,t*j*2,3.03,1.51,.23,.37,.25,1.29);
        }
        F.sai();
      }
      break;
    case 2:
      if(principal) { F.em(0,-1,0,0,0,0,3); arvore(F,k); F.sai(); }
      else { casa(F,k,0,-.72,0,1.35); F.em(-5,0,2,0,0,0,2); tripode(F,k); F.sai(); }
      break;
    case 3: casa(F,k,0,-.57,0,1.75); torre(F,k,-5.02,0,-1.4,9,1.7);
      F.em(-5,7.42,1,0,0,0,2.65); fogo(F,k,0); F.sai(); break;
    case 4: moinho(F,k); break;
    case 5: if(principal) comporta(F,k); else guindaste(F,k,12); break;
    case 6: if(!principal) torre(F,k,0,0,0,11); else navio(F,k); break;
    case 7:
      for(const t of lados) torre(F,k,t*5,0,-2,10,2.26);
      torre(F,k,0,0,0,14,3.18); F.em(0,10.81,3.96); sino(F,k,1.91); F.sai(); break;
    case 8:
      F.cor(k.pedra).giro([[6.7,-8],[5.24,1],[4.86,1.85]],12);
      aro(F,k.metal,0,8.31,0,6.44,.38);
      F.em(0,8.31,0).cor('192047',.38).bola(2.47,2.47,2.47,12,7).sai(); break;
    case 9:
      F.em(0,-3,0,0,0,0,3.7); arvore(F,k); F.sai();
      for(const d of lados) F.cor('49342a').curva([[0,4,0],[d*5,6,1],[d*8,1,2],[d*11,-3,2]],[1.82,1.39,.8,.41],6);
      break;
    case 10:
      if(!k.a) { casa(F,k,0,1,0,2.5); }
      else { F.em(0,-2,0,0,0,0,8); cogumelo(F,k); F.sai(); }
      break;
    case 11: F.em(0,-1,0,0,0,0,5); balanca(F,k); F.sai(); break;
    case 12:
      F.em(0,-2,0,0,0,0,5); marcoSala(F,k); F.sai();
      for(const s of lados) { F.em(s*6,0,0,0,0,0,2.88); mastro(F,k,5.57); F.sai(); }
      break;
    case 13:
      for(let j=-3;j<=3;j++) {
        F.em(j*3.19,3.6+abs(j)*1.8,-.64*j*j,-.13,j*.18);
        pedraBruta(F,k.base,0,-4,-2.52,3.31,7.62);
        aro(F,k.metal,0,0,0,1.74,.52);
        F.em(0,0,0,PI/2).cor(k.luz,0,1.67).giro([[1.49,-.42],[1.43,-.31]],9).sai();
        for(const t of lados) ponta(F,k.piso,t*.72,-1.49,.29,.38,1.24);
        F.sai();
      }
      break;
    case 14:
      F.em(0,-1,0,0,0,0,5.28); tripode(F,k); F.sai();
      for(const d of lados) { F.em(5*d,-1,0,0,0,0,3); cristaleira(F,k); F.sai(); } break;
    case 15: navio(F,k); F.em(-7,1.43,0,0,0,0,2.12); luminaria(F,k); F.sai(); break;
    case 16:
      F.cor(k.pedra).giro([[14,-6],[9,3],[6.91,8],[3.31,13]],11);
      F.cor(k.luz,0,2).giro([[3.52,13],[3.26,13.61]],11);
      for(let j=0;j<8;j++) {
        F.em(0,0,0,0,j*PI/4);
        F.cor(k.luz,0,1.73).curva([[0,13.56,3.26],[0,8,7],[1.66,3,9.2],[1.03,-1.7,12.32]],[.43,.55,.21,.31],5);
        F.sai();
      }
      break;
    case 17: guindaste(F,k,14.16); for(let j=-1;j<=1;j++){F.em(j*3.46,0,1,0,.17,0,1.38); carro(F,k); F.sai();} break;
    case 18:
      for(const d of lados) caixa(F,k.base,d*4,4,0,1,21,1);
      for(let j=0;j<7;j++) {
        aro(F,k.metal,0,2+j*1.66,0,4.11,.31,.05,true,12);
        for(const d of lados) haste(F,k.tinta,[-3.6,2+j*1.66,d],[3.6,2+j*1.66,d],.21);
      }
      break;
    case 19:
      F.em(0,6.76,0);
      F.em(0,0,0,PI/2).cor(k.base).giro([[7.86,-2.43],[7.75,-.62]],20).sai();
      for(let a=0;a<3;a++) {
        const r=3+a*2.07;
        aro(F,k.metal,0,0,0,r,.34,.19);
        for(let j=0;j<33;j++) {
          F.em(0,0,0,0,0,j*TAU/33); caixa(F,k.luz,0,r,.31,.13,.4,.12,.82); F.sai();
        }
      }
      F.sai(); break;
    case 20: lamina(F,k); break;
    case 21:
      guindaste(F,k,15.87);
      for(let j=0;j<5;j++) caixa(F,k.pedra,-j*2.3,-.37-j*.39,0,2.38,1.2,4.1);
      break;
    case 22: case 23:
      F.em(0,0,0,0,0,0,4.7); cristal(F,k,3.48); F.sai();
      if(k.id===22) for(const d of lados) torre(F,k,d*5,0,0,9.73,1.97);
      else if(!k.a) caixa(F,k.pedra,0,-2,-2,22,15,2);
      break;
    case 24:
      // Patamares no mesmo espigão. Os tirantes fecham no piso seguinte, acima das chaminés.
      for(let j=0;j<3;j++) {
        F.em(0,j*6.2,0);
        F.cor(k.pedra).giro([[2.13,j?-.77:-3],[5,0],[5.24,.44]],9);
        casa(F,k,0,.87,0,.9);
        if(j<2)for(const d of lados)for(const v of lados) {
          haste(F,k.base,[d*3.57,.36,v*1.92],[d*3.57,6.12,v*1.92],.19);
          haste(F,k.metal,[d*3.57,4.82,v*1.92],[d*2.15,5.76,v*1.92],.096);
        }
        F.sai();
      }
      break;
    case 25:
      F.em(0,-.6,0,0,0,0,4.17); fornalha(F,k); F.sai();
      for(const d of lados) { F.em(5*d,0,0); cristal(F,{...k,luz:'92e6ff'},11.22); F.sai(); } break;
    case 26:
      for (let j=-2;j<=2;j++) {
        F.em(j*3,-.4,-abs(j),0,0,j*.12,2.5-abs(j)*.3); mastro(F,k,5.5); F.sai();
      }
      break;
    case 27: reclusao(F,k); break;
    case 28: pagode(F,k); break;
    case 29:
      F.em(0,-1,0,0,0,0,3.1); arvore(F,k); F.sai();
      aro(F,k.metal,0,5,0,2.5,.18,.28,true); break;
    case 30:
      if(principal) { torre(F,k,0,0,0,12.56); casa(F,k,-4.12,.35,-1.6,1.56); }
      else navio(F,k); break;
  }
}

function baseSala(F,k,s) {
  const a=s.f.pts;
  for(let j=0;j<a.length;j++) {
    const b=a[(j+1)%a.length],p=a[j];
    const y=k.id===24?-1.35:-14;
    const canto=(q,h,m)=>[s.cx+(q[0]-s.cx)*m,s.y+h,s.cz+(q[1]-s.cz)*m];
    const seta=(u,v,r,t)=> {
      const pontos=[canto(p,u,r),canto(b,u,r),canto(b,v,t),canto(p,v,t)];
      if((b[0]-p[0])*(p[1]-s.cz)-(b[1]-p[1])*(p[0]-s.cx)<0) pontos.reverse();
      F.quad(...pontos);
    };
    F.cor(k.base); seta(-.48,-.01,1.014,1);
    F.cor(k.metal,.21); seta(-.67,-.48,1.014,1.014);
    F.cor(k.pedra); seta(y,-.67,k.cais || k.id===24?.86:1.32,1.014);
    if(k.id===24) {
      seta(-5.13,-1.35,.57,.86);
      seta(-54,-5.13,.32,.57);
      haste(F,k.metal,canto(p,-4.95,.59),canto(p,-.46,1.012),.16);
    }
  }
}
function pisoSala(cen,F,K,s) {
  const k=cen.k, y=s.y, corPiso=k.piso, desenho=k.tema.piso;
  cen.poligono(K,s.f,y,corPiso,desenho);
  // Detritos rentes ao piso, sem colisão. O centro fica limpo para os avisos.
  if(k.bosque || k.id===4 || k.gelo || k.id===18) {
    const tons= k.id===29?['e74d26','fa982e','cc3221']:k.id===28?['fdf1df','e7bea6']:
      k.gelo||k.id===18 ? ['cde9ef','b5d2dc']:['a5ac45','8a9439','d39c41'];
    for(let j=0;j<74;j++) {
      const t=F.S.n()*TAU,r=F.S.entre(.63,.94)*s.R,x=s.cx+sin(t)*r,z=s.cz+cos(t)*r;
      if(geo.sd(s.f,x,z)>-.32) continue;
      F.em(x,cen.P.altura(x,z)+.017,z,0,j*2.47);
      F.cor(F.S.um(tons),0,.14).quad([-.092,0,0],[0,.012,.14],[.07,0,0],[.04,.018,-.22]);
      F.sai();
    }
  }
  // A rampa tem o mesmo recuo por face da função Plano.altura.
  for(const p of s.plat) {
    const a=p.f.pts, b=geo.afasta(p.f,p.rampa);
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      const q=[[b[i][0],y+.007,b[i][1]],[b[j][0],y+.007,b[j][1]],[a[j][0],y+p.h,a[j][1]],[a[i][0],y+p.h,a[i][1]]];
      const ab=q[1][0]-q[0][0], az=q[1][2]-q[0][2];
      if(az*(q[2][0]-q[0][0])-ab*(q[2][2]-q[0][2])<0) q.reverse();
      K.cor(k.pedra); K.o=desenho; K.quad(...q);
    }
    cen.poligono(K,p.f,y+p.h,corPiso,desenho);
    const r=p.f.R*.83;
    aro(F,k.metal,p.f.cx,y+p.h+.006,p.f.cz,r,.054,.14,true,a.length);
    if(s.tipo==='arena') aro(F,k.tinta,p.f.cx,y+p.h+.008,p.f.cz,r-.29,.045,.18,true,a.length);
  }
  if(k.dentro) {
    const f=s.f.pts, beiral=geo.afasta(s.f,1.17);
    F.cor(k.base);
    for(let j=0;j<f.length;j++) {
      const p=f[j],q=f[(j+1)%f.length], h=y+14.57;
      const u=[p[0],h,p[1]], v=[q[0],h,q[1]], centro=[s.cx,h+3.33,s.cz];
      F.tri(u,v,centro); F.tri(v,u,centro);
      const a=beiral[j],b=beiral[(j+1)%f.length],pa=[a[0],h,a[1]],pb=[b[0],h,b[1]];
      F.cor(k.base); F.quad(u,v,pb,pa); F.quad(pa,pb,v,u);
      haste(F,k.pedra,[p[0],h-.89,p[1]],centro,.32);
    }
    aro(F,k.metal,s.cx,y+13.09,s.cz,s.R*.34,.21,.4,true,12);
    aro(F,k.luz,s.cx,y+13.26,s.cz,s.R*.34,.086,1.1,true,12);
    // O fecho central prende o lustre à cumeeira sem baixar o aro sobre a câmera.
    F.em(s.cx,y,s.cz).cor(k.metal,.34,.12).giro([[.18,17.12],[.49,17.65],[.48,17.89]],8).sai();
    for(let i=0;i<4;i++) {
      const t=PI*i*.5;
      haste(F,k.metal,[s.cx+s.R*.34*sin(t),y+13.22,s.cz+s.R*.34*cos(t)],[s.cx,y+17.49,s.cz],.085,.2);
    }
  }
}
function altar(cen,F,s) {
  const k=cen.k, a=s.aoi, r=Math.atan2(s.cx-a.x,s.cz-a.z);
  if(s.tipo==='tesouro'){ F.cola(PECAS.bau(),a.x,a.y,a.z,r,1.15); return; }
  F.em(a.x,a.y,a.z,0,r);
  if(a.fonte) {
    F.cor(k.pedra).giro([[1.68,0],[1.52,.26],[1.73,.54],[1.76,.66]],12);
    F.cor('66defa',.37,.58).giro([[1.61,.66],[1.61,.69]],12);
    F.cor(k.metal,.31).giro([[.43,.54],[.23,1.39],[.91,1.7],[.85,1.85]],9);
    ponta(F,'63e7ff',0,1.77,0,.19,.84,1.37);
  } else if(s.tipo==='entrada') {
    // A primeira vela fica próxima à posição inicial. Base baixa para
    // deixar o gesto do jogador e a primeira passagem à vista.
    F.cor(k.pedra).giro([[.77,0],[.73,.11],[.59,.24]],8);
    F.cor(k.metal,.45).giro([[.56,.24],[.59,.33]],8);
    F.cor('e6ca92').giro([[.17,.33],[.14,.66]],8);
    cen.chamas.push({x:a.x,y:a.y+.68,z:a.z,k:'aoi',e:.92,sala:s.id,aoi:s});
  } else {
    F.cor(k.pedra).giro([[.81,0],[.76,.24],[.44,.46],[.43,1.34],[.72,1.49],[.71,1.65]],8);
    F.cor(k.metal,.6).giro([[.72,.23],[.61,.35]],8).giro([[.73,1.56],[.69,1.72]],8);
    F.cor('e6ca92').giro([[.19,1.71],[.15,1.97]],8);
    aro(F,k.metal,0,1.91,-.29,.88,.069);
    cen.chamas.push({x:a.x,y:a.y+1.96,z:a.z,k:'aoi',e:1,sala:s.id,aoi:s});
  }
  F.sai();
}
function portal(cen,F,s) {
  const k=cen.k, {x,z}=s.saida, y=cen.P.altura(x,z), r=Math.atan2(s.fx,s.fz);
  F.em(x,y,z,0,r);
  for(let i=0;i<6;i++) caixa(F,i%2?k.pedra:k.piso,0,i*.133,.91+i*.53,4.7,.27+i*.266,.59);
  F.em(0,0,.97); portico(F,k,2.53,true); F.sai().sai();
  const u={uAb:{value:0},uT:cen.tempo};
  const m=new T.Mesh(new T.PlaneGeometry(4.58,4.12),new T.ShaderMaterial({
    uniforms:u,blending:T.AdditiveBlending,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uAb,uT; varying vec2 v;
      void main(){
        vec2 p=(v-.5)*2.; float h=length(p*vec2(1.2,.92));
        float a=smoothstep(1.,.1,h)+.24*sin(16.*h+uT*2.);
        float b=(.6+.36*sin(19.*p.x+uT+sin(3.*p.y+uT)));
        gl_FragColor=vec4(vec3(.26,.76,1.18)*uAb*max(0.,a+b)*smoothstep(1.,.68,h),1.);
      }`
  }));
  m.position.set(x+sin(r)*.96,y+2.11,z+cos(r)*.96); m.rotation.y=r;
  cen.g.add(m); cen.saida={s,u};
}
function ornamentos(cen,F,s) {
  const k=cen.k;
  for (const o of s.props) {
    if(o.t==='vazio') continue;
    const grande=['arvore','biombo','coluna','viga'].includes(o.t);
    const dir=Math.atan2(s.cx-o.x,s.cz-o.z);
    F.em(o.x,o.y,o.z,0,dir);
    if(o.luz) luminaria(F,k);
    else if(o.t==='lago') {
      if(k.cais || k.bosque) {
        F.cor(k.fundo,.33,.24).giro([[o.r,.035],[o.r,.076]],19);
        for(let j=0;j<14;j++) pedraBruta(F,k.pedra,o.r*sin(j*TAU/14),.09,o.r*cos(j*TAU/14),.52,.32);
        if(k.id===15 || k.id===18) junco(F,k);
      } else {
        F.cor(k.pedra).giro([[o.r,.01],[o.r*.91,.36]],12);
        aro(F,k.metal,0,.36,0,o.r*.89,.067,.11,true,12);
        F.em(0,.35,0,0,0,0,1.53); marcoSala(F,k,true); F.sai();
      }
    } else if(o.t==='pedra') {
      if([3,13,20,22,23].includes(k.id)) cristal(F,k,1.79*o.r);
      else if(k.id===2 || (k.id===10 && !k.a)) { F.em(0,0,0,0,0,0,.87*o.r); mesa(F,k); F.sai(); }
      else if([5,6,17,30].includes(k.id)) fardo(F,k);
      else pedraBruta(F,k.pedra,0,.23,0,o.r,o.r*.87);
    } else if(o.t==='estandarte') {
      if(k.bosque || k.id===4) {
        for (let j=0;j<6;j++) {
          F.em(.51*cos(j),.017,.51*sin(j),0,j*4.1);
          caixa(F,k.id===28?'eed8bd':k.tinta,0,0,0,.089,.012,.19,.17);
          F.sai();
        }
      } else if(!k.ruina && k.id!==10 && k.id!==19) mastro(F,k,2.75);
      else vela(F,k);
    } else if(o.t==='coluna' && k.dentro) {
      cilindro(F,k);
      F.cor(k.pedra).giro([[.46,3.55],[.47,13.68],[.68,13.98],[.68,14.68]],8);
    } else {
      const escala=grande?.95:.72;
      F.em(0,0,0,0,0,0,k.bosque && k.id!==2?[escala,.95,escala]:escala); marcoSala(F,k,grande); F.sai();
    }
    F.sai();
  }
}
function passarela(cen,c) {
  const k=cen.k, {F,K}=cen.salas[c.a], w=c.meia+.21, r=Math.atan2(c.dx,c.dz);
  const y=t=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
  const pt=(t,l,h=0)=>[c.ax+c.dx*t+c.dz*l,y(t)+h,c.az+c.dz*t-c.dx*l];
  // Cada canto encaixa na sua aresta. A planta pode sortear pontes oblíquas.
  const sai=(f,l,d)=>{
    let menor=Infinity;
    const p=pt(d>0?0:c.L,l);
    for(const a of f.pl){
      const q=(a.nx*c.dx+a.nz*c.dz)*d;
      if(q>.0001) menor=min(menor,(a.d-a.nx*p[0]-a.nz*p[2])/q);
    }
    return d>0?menor:c.L-menor;
  };
  const a=lados.map(t=>sai(cen.P.salas[c.a].f,t*w,1)),b=lados.map(t=>sai(cen.P.salas[c.b].f,t*w,-1));
  const t0=min(c.sa,...a)-.47,t1=max(c.sb,...b)+.47;
  const piso=k.cais || k.bosque || [3,4,12,21,24].includes(k.id)?1:k.tema.piso;
  K.cor(piso===1?(k.id===28?'c9c5bf':'a07955'):k.piso,r); K.o=12+piso;
  for(const [u,v] of [[t0,c.sa+1.2],[c.sa+1.2,c.sb-1.2],[c.sb-1.2,t1]]) {
    K.quad(pt(u,-w,.014),pt(v,-w,.014),pt(v,w,.014),pt(u,w,.014));
    for(const d of lados) {
      const q=[pt(u,d*w),pt(v,d*w),pt(v,d*w,-.6),pt(u,d*w,-.6)];
      F.cor(k.base); F.quad(...(d<0?q.reverse():q));
      F.cor(k.metal,.23,.08).curva([pt(u,d*(w-.39),.028),pt(v,d*(w-.39),.028)],.043,4);
    }
  }
  for(let j=0;j<2;j++) {
    const d=lados[j], l=w*d,n=max(1,Math.round((b[j]-a[j])/3)), pontos=[], cabo=[];
    for(let v=0;v<=n;v++) {
      const t=mist(a[j],b[j],v/n), p=pt(t,l);
      F.em(...p,0,r);
      caixa(F,k.base,0,.35,0,.21,1.64,.21);
      caixa(F,k.metal,0,1.09,0,.26,.13,.26);
      const suspensa=k.id===24 && n>=4 && v>0 && v<n;
      if(suspensa) {
        // As duas torres nascem dos postes laterais. Cada pendural termina no cabo principal.
        const torre=v===1 || v===n-1, h=1.82+3.6*((2*v-n)/(n-2))**2;
        haste(F,k.base,[0,.94,0],[0,h,0],torre?.152:.048);
        if(torre) {
          caixa(F,k.metal,0,h,0,.39,.31,.39,.09);
          caixa(F,k.luz,0,h+.27,0,.19,.26,.19,.96);
        }
        cabo.push(pt(t,l,h));
      } else if(v%3===1) {
        if(k.id===18 || k.id===15 || k.id===1) {
          F.em(0,.98,0,0,0,0,.58); luminaria(F,k); F.sai();
        } else caixa(F,k.luz,0,1.23,0,.16,.22,.16,1.23);
      }
      if(k.id!==24 && v%3===2) caixa(F,k.pedra,0,-7.85,0,.61,15.2,.68);
      F.sai();
      pontos.push([p[0],p[1]+1,p[2]]);
      if(k.cais && v<n) pontos.push(pt(mist(a[j],b[j],(v+.5)/n),l,.72));
    }
    F.cor(k.cais?corda:k.base).curva(pontos,k.cais?.065:.088,5);
    if(cabo.length>1) F.cor(k.metal,.24).curva(cabo,.094,6);
    if(k.id===1 || k.dentro) F.cor(k.pedra).curva(pontos.map(p=>[p[0],p[1]-.61,p[2]]),.32,4);
    if(k.id===18 || k.id===7) F.cor('ded9bf',0,.46).curva([pt(c.sa,d*2,.029),pt(c.sa+1.2,d*2,.029),pt(c.sb-1.2,d*2,.029),pt(c.sb,d*2,.029)],.087,4);
  }
  for(const d of [c.pa,c.pb]) {
    const fim=d.selo || cen.P.salas[d.sala].tipo==='arena';
    F.em(d.x,d.y,d.z,0,Math.atan2(d.nx,d.nz));
    portico(F,k,d.meia+.39,fim);
    // Soleira que pode ser vista com a câmera alta. As portas comuns têm um friso.
    for(let j=0;j<(fim?3:1);j++) caixa(F,fim?'88c8e0':k.metal,0,.03,-j*.22,d.meia*1.77,.026,.093,fim?.68:.17);
    F.sai(); cen.cortina(d);
  }
}

// Os marcos ficam fora das faixas de circulação. Na entrada, preferir a primeira
// vista livre à esquerda ou à direita da ponte. Na arena, repetir a silhueta ao fundo.
function livre(P,x,z,r) { return P.formas.every(f=>geo.sd(f,x,z)>r); }
function escolhe(P,s,ang,r,ocupados) {
  for(let d=s.R+r+13;d<250;d+=6) {
    for(const volta of [0,.18,-.18,.36,-.36]) {
      const t=ang+volta,x=s.cx+sin(t)*d,z=s.cz+cos(t)*d;
      if(livre(P,x,z,r) && ocupados.every(p=>Math.hypot(x-p.x,z-p.z)>p.r+r)) {
        const p={x,z,r,rot:t+PI}; ocupados.push(p); return p;
      }
    }
  }
}
function terreno(F,k,cen,ocupados) {
  const {P,S}=cen;
  let x0=0,z0=0,raio=0;
  for(const s of P.salas){ x0+=s.cx/P.salas.length; z0+=s.cz/P.salas.length; }
  for(const s of P.salas) raio=max(raio,Math.hypot(s.cx-x0,s.cz-z0)+s.R);
  for(let j=0;j<52;j++) {
    const t=TAU*j/52, d=raio+S.entre(52,104), x=x0+d*sin(t), z=z0+d*cos(t);
    const h=S.entre(13,42)*(k.gelo || k.id===21 ? 1.46:1);
    if(k.cais && x>x0 && k.id!==15 && k.id!==18) continue;
    F.em(x,-12,z,0,t);
    if(k.gelo || [6,7,19,21].includes(k.id)) {
      F.cor(k.id===6?'2d2b38':k.pedra).lofa([[-14,39],[h*.54,21,20,6],[h,3]],7);
      if(k.gelo || k.id===21) F.cor(k.id===24?'645e76':'e0ebf4').lofa([[h*.64,18,18,5],[h+2,.71]],7);
    } else if(k.sul && k.id!==15) {
      F.cor(k.pedra).lofa([[-9,40],[h*.49,36],[h*.61,29],[h*.97,25],[h,22]],8);
      F.cor(k.piso).lofa([[h*.61,29.75],[h*.66,29.37]],8);
    } else pedraBruta(F,k.bosque || k.id===4?'628157':k.pedra,0,-14,0,54,h);
    F.sai();
  }
  // Margens em volta de cada ilha. As rochas não invadem caminhos mesmo
  // com outra receita, espelhamento ou desnível.
  for(const s of P.salas) {
    for(let j=0;j<16;j++) {
      const t=j*TAU/16+S.n()*.27, d=s.R+S.entre(9,20),x=s.cx+sin(t)*d,z=s.cz+cos(t)*d;
      if(!livre(P,x,z,6) || ocupados.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+4)) continue;
      if((k.id===17 || k.id===6) && x>s.cx) continue;
      F.em(x,s.y,z,0,t+PI);
      const musgo=k.bosque || k.id===4 || k.id===5;
      if(k.cais && j%3!==0) {
        if(k.id===15 || k.id===18) { F.em(0,-3.8,0,0,0,0,2.3); junco(F,k); F.sai(); }
        F.sai(); continue;
      }
      let altura=S.entre(6.53,10.36);
      if([12,16,19,21,23,25,27].includes(k.id)) altura+=S.entre(4.5,10);
      if(k.id===26) altura=5.8;
      if(k.id===1) altura=z>s.cz?7.85:6.49;
      const solo=k.id===1 ? z>s.cz?'698045':'4d4748':musgo?'638246':k.pedra;
      if(k.id===24) { F.sai(); continue; }
      if(k.id===12 || k.id===25 || k.id===19) {
        F.cor(k.pedra).lofa([[-18,6],[altura-13,6],[altura-12.7,4.9],[altura-9,4.86]],7);
        F.cor(k.id===25?'cde8f4':k.piso).lofa([[altura-9,4.91],[altura-8.7,4.16]],7);
      } else pedraBruta(F,solo,0,-8,0,5.97,altura);
      F.em(0,altura-8.91,0);
      if(k.bosque) {
        F.em(0,0,0,0,t,0,S.entre(1.33,2.4)); arvore(F,k,true); F.sai();
        if(k.id===2 && j%3===0) casa(F,k,0,-.21,3,.94);
      } else if(k.id===4 || (k.id===1 && z>s.cz)) {
        if(j%2) casa(F,{...k,tinta:'a5452e'},0,0,0,.91);
        else { F.em(0,0,0,0,0,0,3.1); trigo(F,k,21); F.sai(); }
      } else if(k.id===3 || k.id===20 || k.id===21) {
        if(j%3===0) casa(F,{...k,gelo:true},0,-.32,0,1.04);
        else pinheiro(F,k);
      } else if(k.id===6 || k.id===30) ponta(F,k.base,0,-5,0,2.22,10.17);
      else if([7,8,11,14,22].includes(k.id)) {
        const telha={7:'863047',8:'376b93',11:'c16a3e',14:'167985',22:'ba4630'}[k.id];
        torre(F,{...k,tinta:telha},0,0,0,S.entre(2,6),1.31);
      } else if([13,23,25].includes(k.id)) cristal(F,k,4.32);
      else if(k.id===26) {
        F.em(0,-1,0,0,0,.48,1.15); mastro(F,k,4.43); F.sai();
      }
      F.sai().sai();
    }
  }
}
function movimento(cen,p,esc,y,fn,tick) {
  const f=new Forma(126);
  fn(f);
  const m=new T.Mesh(f.geo(),cen.materialFundo);
  m.position.set(p.x,y,p.z); m.scale.setScalar(esc); m.rotation.y=p.rot;
  cen.g.add(m);
  cen.movimentos.push(t=>tick(m,t));
  return m;
}
function facho(cen,p,h) {
  const cone=new T.ConeGeometry(6.4,39,16,1,true).translate(0,-19.5,0).rotateX(-1.73);
  const m=new T.Mesh(cone,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;void main(){gl_FragColor=vec4(.91,.73,.42,.16*pow(q.y,1.56));}'
  }));
  m.position.set(p.x,h,p.z); cen.g.add(m);
  cen.movimentos.push(t=>m.rotation.y=p.rot+sin(t*.61+p.x)*1.5);
}
function marco(cen,F,p,y,esc,principal) {
  if(!p) return;
  const k=cen.k, barco=(k.id===6 && principal) || k.id===15 || (k.id===30 && !principal);
  if(barco) y=cen.mar.position.y-.12;
  if(!barco && k.id!==24) {
    F.em(p.x,y,p.z,0,p.rot,0,esc);
    F.cor(k.bosque || k.id===4?'79944f':k.pedra).lofa([[-23,p.r*.97],[-.38,p.r*.76],[.013,p.r*.67]],10);
    F.sai();
  }
  F.em(p.x,y,p.z,0,p.rot,0,esc);
  if(k.id===24) {
    // As três torres da contravista têm fundações largas até a cota -12.
    F.cor(k.pedra).giro([[2.9,-76],[principal?4.32:5.93,-13],[6.65,-3.5],[6.6,principal?-2.6:-.28]],9);
  }
  silhueta(F,k,principal);
  F.sai();
  if(k.id===4 && principal) {
    const m=movimento(cen,p,esc,y+9*esc,f=>pas(f,k),(m,t)=>m.rotation.z=t*.42+.43);
    m.translateZ(3.02*esc);
  }
  if(k.id===5 && principal) movimento(cen,p,esc,y,f=>{
    for(let j=-4;j<=4;j++) caixa(f,k.tinta,j*1.18,0,0,1.12,6.3,.54);
    for(const j of lados) caixa(f,k.metal,0,j*2.5,0,10.57,.39,.66);
  },(m,t)=>m.position.y=y+esc*(2.1+1.91*sin(t*.54)));
  if(k.id===8 && principal) {
    for(let j=0;j<2;j++) movimento(cen,p,esc,y+8.31*esc,f=>{
      aro(f,j===1?'9ddffc':'f56266',0,0,0,5.57-j,.14,1.3,false,36);
      f.em(0,5.57-j,0).cor(j===1?'d8faff':'ee6144',0,1.63).bola(.66,.66,.66,9,5);
    },(m,t)=>m.rotation.set(j*.92+.34,t*.23*(j?1:-1),t*.4+j*2));
  }
  if((k.id===6 && !principal) || (k.id===30 && principal)) facho(cen,p,y+(k.id===6?12.22:13.81)*esc);
}
function faixaAurora(cen) {
  const geo=new T.CylinderGeometry(129,129,40,65,1,true);
  const m=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{t:cen.tempo},
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p; uniform float t; void main(){
      float x=p.x*6.283, h=p.y-.33-sin(x*4.+t*.39)*.09-sin(x*13.+t*.54)*.055;
      float f=exp(-abs(h)*(h<0.?35.:5.3))*(.63+.21*sin(x*180.+t)+.14*sin(213.*x-t));
      gl_FragColor=vec4(mix(vec3(.13,.95,.77),vec3(.57,.24,.93),smoothstep(.0,.24,h)),f*.67);}`
  }));
  m.position.set(cen.P.salas[0].cx,25,cen.P.salas[0].cz);
  cen.g.add(m);
}
class Campanha extends BT.Cenario {
  constructor(P) {
    if(new.target===Campanha&&typeof document!=='undefined'&&
       document.querySelector('script[data-locais~="'+P.ex.id+'"]')){
      throw new Error('Cenário específico não carregado · '+P.ex.id);
    }
    const k=ambiente(P.ex.num,P.andar);
    const nome=P.ex.id+'-'+P.andar;
    BT.TEMAS[nome]=k.tema;
    super({...P,tema:nome});
    this.P=P; this.k=k;
    this.movimentos=[];
    this.materialFundo=matSolido(this.parado());
    // As luzes já alocadas no plano alimentam o grupo de luzes próximas do motor.
    for(const f of P.luzes) {
      f.cor=parseInt(k.luz,16);
      if(k.ruina){ f.f=.56; f.y-=.36; }
      if(k.id===10 && k.a>0) f.cor=0x7ddfb4;
      if(k.id===25 && !k.a) f.cor=0x82dfff;
    }
  }
  sala({s,F,K}) {
    const k=this.k;
    pisoSala(this,F,K,s); baseSala(F,k,s);
    this.arestas(s,.75,e=>{
      F.em(e.cx,s.y,e.cz,0,e.yaw);
      for(const [a,b] of e.tr) {
        F.em((a+b)*.5,0,0);
        borda(F,k,b-a);
        F.sai();
      }
      F.sai();
    });
    ornamentos(this,F,s);
    if(s.aoi) altar(this,F,s);
    if(s.saida) portal(this,F,s);
  }
  ponte(c) { passarela(this,c); }
  agua() {} // Os lagos têm vegetação ou estrados do próprio lugar.
  fundo() {
    const k=this.k, P=this.P, F=new Forma(P.semente+21), alvos=[];
    const e=P.salas[0], a=P.inicio.yaw, fim=P.salas.find(s=>s.tipo==='arena' || s.tipo==='escada') || P.salas[P.salas.length-1];
    const r=k.id===20?23:k.id===1?15:k.id===27?13:11;
    this.nivel=min(...P.salas.map(s=>s.y))-(k.cais?3.7:k.id===24?36:6.4);
    this.mar.position.y=this.nivel;
    const p=escolhe(P,e,a-(k.id===20?.31:.47),r,alvos);
    marco(this,F,p,e.y-.27,k.id===20?.79:1,true);
    const q=escolhe(P,e,a+.48,r,alvos);
    marco(this,F,q,e.y-.8,.77,false);
    const u=escolhe(P,fim,Math.atan2(fim.fx,fim.fz)+.23,r,alvos);
    marco(this,F,u,fim.y-.11,1.28,k.id!==6 && (k.a===2 || ![8,13,16,19,20,27,28].includes(k.id)));
    if(k.id===6) marco(this,F,escolhe(P,e,a-.97,6,alvos),e.y-.21,.9,false);
    terreno(F,k,this,alvos);
    const m=new T.Mesh(F.geo(),this.materialFundo);
    this.g.add(m);
    if(k.id===22 || k.id===20) faixaAurora(this);
  }
  atualiza(dt,b) {
    super.atualiza(dt,b);
    const t=this.tempo.value;
    for(const f of this.movimentos) f(t);
    if(this.k.cais) {
      const ciclo=b?.lei?.a?.tempo ?? t;
      this.mar.position.y=this.nivel+(this.k.id===30 ? -sin(ciclo*TAU/8)*1.2 : sin(t*.34)*.21);
    }
  }
}
for(let n=1;n<locais.length;n++) {
  const id='x'+String(n).padStart(2,'0');
  BT.CENARIOS[id]=Campanha;
  // Reaproveita o emissor do palco. Não soma outro sistema de partículas.
  const tom=BT.TOM?.[id];
  if(!tom) continue;
  const anterior=tom.entra;
  tom.entra=function(p,P) {
    if(anterior) anterior.call(this,p,P);
    const k=p.cen.k, u=p.ef.uAr;
    const neve=k.gelo && !k.dentro && !(n===25 && k.a>0);
    const fogo=n===16 || (n===25 && k.a>0) || (n===10 && k.a>0);
    u.uTipo.value=n===28 ? 0 : 4;
    u.uSobe.value=neve ? -1.63 : fogo ? .87 : k.bosque ? -.32 : -.09;
    u.uVento.value.set(k.dentro?.17:n===12?4.7:neve?2.73:1.24,0,.42);
    const cor=neve ? 'e8fbff' : k.ruina ? '817b78' : n===29 ? 'ff7536' : k.luz;
    u.uCorA.value.set('#'+cor).multiplyScalar(neve?1.8:.68);
    u.uCorB.value.set('#'+cor).multiplyScalar(1.35);
  };
}
})(typeof window!=='undefined'?window:globalThis);
