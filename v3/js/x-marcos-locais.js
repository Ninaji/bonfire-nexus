// Marcos da campanha • fachada em +Z. Cada lote já traz a cota e a orientação.
// X06 Tremaynor • bonfiretales.com.br/mundo/regioes/tremaynor/ e planta local.
// PROPOSTA de escala e distribuição dos ofícios para as três cenas de combate.
(function(B,T){
'use strict';
const {bloco,pau,cabo,aro}=B.KITLOCAL;
const {PI,sin,atan2,hypot}=Math,volta=2*PI,lados=[-1,1];
const ferro='242033',aco='455064',lat='d29a53',pinho='683827',tora='3e2831',tela='e2cb9a',
  pedra='818096',xisto='48465e',cal='b5b3bf',ripa='a96036',ambar='ffb956',lilas='db9afe';

function janela(F,x,y,z,w,h,luz=ambar){
  bloco(F,ferro,x,y,z,w,h,.14);
  bloco(F,luz,x,y,z+.075,w-.21,h-.22,.07,1.21);
  bloco(F,aco,x,y,z+.13,.078,h-.14,.08);
  bloco(F,aco,x,y+.10*h,z+.134,w-.18,.085,.09);
  bloco(F,cal,x,y-h/2,z+.06,w+.16,.15,.33);
}
// Telhado de duas águas, com empenas de pedra e testeiras fechadas.
function telhado(F,w,d,h,a,cor){
  for(const s of lados) {
    F.em(0,h,s*(d/2-.08)).cor(pedra).chapa([[-w/2,-.03],[w/2,-.03],[0,a]],.16).sai();
    const k=atan2(a,w*.5);
    F.em(s*w/4,h+a*.5+.045,0,0,0,-s*k);
    const l=hypot(w*.5,a)+.68;
    bloco(F,cor,0,0,0,l,.32,d+.88+s*.024);
    for(const e of lados)bloco(F,tora,0,-.075,e*(d/2+.42+s*.018),l+.06,.36,.16);
    for(let i=1;i<=4;i++)
      bloco(F,'62567c',s*(l*(i/5-.5)),.157,0,.084,.091,d+.81);
    F.sai();
    bloco(F,tora,s*(w/2+.25),h-.24,0,.21,.29,d+.99);
  }
  bloco(F,ferro,0,h+a+.29,0,.63,.41,d+1.07);
  for(const s of lados)bloco(F,lat,0,h+a+.29,s*(d/2+.51),.665,.438,.18,.11,.25);
}
function caixa(F,x,y,z,k,marca=false){
  F.em(x,y,z,0,0,0,k);
  bloco(F,'834226',0,.49,0,.949,.94,.948);
  for(const s of lados){
    for(const i of [.08,.92]){
      bloco(F,'bc7645',0,i,s*.465,1,.127,.067);
      bloco(F,'a66739',s*.465,i,0,.065,.119,.92);
    }
    for(const l of lados)bloco(F,tora,l*.435,.5,s*.435,.136,1,.137);
    pau(F,'c1864b',[-.39,.14,s*.487],[.39,.86,s*.487],.063,4);
  }
  if(marca){
    bloco(F,ferro,0,.51,0,.19,.986,1.02);
    F.em(0,.55,.516,0,0,PI/4);bloco(F,lilas,0,0,0,.179,.179,.043,.8);F.sai();
  }
  F.sai();
}
function farolMovel(cen,F,cor,s) {
  // Frente de luz com queda radial suave. A inclinação mantém a varredura no mar.
  const piv=new T.Group();
  piv.applyMatrix4(F.M);
  const facho=new T.Mesh(new T.CylinderGeometry(.47,4.95,39,22,1,true).translate(0,-19.5,0).rotateX(-PI/2),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      uniforms:{tom:{value:new T.Color('#'+cor)}},
      vertexShader:`varying vec3 N,V;varying float k;
        void main(){vec4 p=modelViewMatrix*vec4(position,1.);
        V=-p.xyz;N=normalMatrix*normal;k=uv.y;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec3 N,V;varying float k;uniform vec3 tom;
        void main(){float a=smoothstep(0.,.68,abs(dot(normalize(N),normalize(V))));
        float queda=clamp(k,0.,1.);
        gl_FragColor=vec4(mix(tom,vec3(1.),.14),.31*a*queda*(.25+.75*queda));}`
    }));
  facho.rotation.order='YXZ';facho.rotation.x=.235;
  facho.renderOrder=2;piv.add(facho);cen.g.add(piv);
  cen.movimentos.push(t=>facho.rotation.y=.88*sin(t*.47+s*.58)-s*.16);
}
function farois(cen,F){
  F.cor(xisto).giro([[7.99,-1.01],[7.99,.12],[7.66,.36]],16);
  F.cor(pedra).giro([[7.69,.34],[7.61,.58]],16);
  for(const s of lados){
    const h=s<0?14.2:16,cor=s<0?ambar:lilas;
    F.em(s*4.3,0,0);
    F.cor(ferro).giro([[2.72,.56],[2.72,1.19],[2.54,1.35]],12);
    F.cor(cal).giro([[2.46,1.31],[2.05,3],[1.47,h-2.3]],12);
    F.cor(xisto).giro([[2.20,2.67],[2.13,3.19]],12);
    for(let i=0;i<3;i++){
      const a=(i+1)/4,y=3+(h-5.3)*a,r=2.05-a*.58;
      F.cor(s<0?'863932':'4c3a71').giro([[r+.078,y-.34],[r+.039,y+.34]],12);
      for(let j=0;j<3;j++){
        F.em(0,0,0,0,j*volta/3+(i%2)*PI/3);
        seteira(F,0,y+.98,(r-.06)*.96,.36,.82,cor);
        F.sai();
      }
    }
    bloco(F,tora,0,2.27,2.10,1.15,2.06,.60);
    bloco(F,lat,0,3.27,2.07,1.4,.18,.73);
    for(let i=0;i<3;i++)bloco(F,pedra,0,.68+i*.19,3.42-i*.32,1.63-i*.05,.22,.355);
    F.cor(aco).giro([[1.52,h-2.41],[2.48,h-1.59],[2.48,h-1.34]],12);
    F.cor(lat,.42).giro([[2.52,h-1.43],[2.52,h-1.28]],12);
    for(let i=0;i<12;i++){
      const ang=i*volta/12;
      F.em(0,0,0,0,ang);
      pau(F,ferro,[0,h-1.36,2.31],[0,h-.55,2.31],.062,4);
      if(i%2===0)pau(F,ferro,[0,h-1.21,1.28],[0,h+1.05,1.28],.112,5);
      F.sai();
    }
    aro(F,lat,0,h-.55,0,2.31,.088,12,.1);
    F.cor(ferro,.24).giro([[1.62,h-1.3],[1.51,h-.88]],10);
    F.cor(cor,0,3.5).giro([[1.02,h-.91],[1.11,h],[1.03,h+.91]],10);
    F.cor(lat,.32).giro([[1.59,h+.85],[1.61,h+1.02]],10);
    F.cor('333458').giro([[1.94,h+1],[1.90,h+1.21],[.37,h+2.54],[.12,h+2.89]],10);
    F.cor(lat,.35).giro([[.17,h+2.7],[.1,h+3.27]],7);
    F.em(0,h,0);farolMovel(cen,F,cor,s);F.sai();
    F.sai();
  }
}
function seteira(F,x,y,z,w,h,cor) {
  bloco(F,ferro,x,y,z,w+.17,h+.21,.19);
  bloco(F,cor,x,y,z+.1,w,h,.075,1.18);
}
function triagem(F){
  // Pátio murado de carga umbral, em pedra, com marcas do Selo de Triagem.
  bloco(F,xisto,0,-.27,0,15.3,1.56,12.3);
  bloco(F,pedra,0,.54,0,15.5,.18,12.48);
  for(let i=0;i<3;i++)bloco(F,cal,0,.1+i*.22,6.47-i*.34,5.14-i*.048,.24,.36);
  F.em(0,.62,-1.57);
  bloco(F,pedra,0,2.84,0,13.12,5.68,7.26);
  bloco(F,xisto,0,.41,0,13.58,.85,7.58);
  bloco(F,cal,0,.92,0,13.64,.22,7.61);
  bloco(F,xisto,0,4.75,0,13.53,.25,7.57);
  for(const s of lados){
    for(const j of lados) {
      bloco(F,aco,s*6.48,2.89,j*3.55,.65,5.77,.62);
      bloco(F,cal,s*6.48,4.81,j*3.55,.75,.49,.74);
    }
    F.em(s*6.57,0,0,0,s*PI/2);
    for(const x of [-2.11,0,2.11])janela(F,x,2.84,0,1.12,2.08);
    F.sai();
  }
  // Porteiras separadas, juntas reforçadas e um selo suspenso na verga.
  for(const s of lados){
    bloco(F,'372c3e',s*1.29,2.37,3.73,2.56,4.76,.53);
    for(let j=0;j<4;j++)bloco(F,pinho,s*(.39+j*.616),2.37,4.005,.585,4.56,.096);
    for(const h of [.43,2.34,4.21])bloco(F,ferro,s*1.29,h,4.08,2.43,.16,.12);
    pau(F,ripa,[s*.14,.42,4.125],[s*2.31,4.22,4.125],.138,4);
    for(const i of [2.94,5.86])bloco(F,xisto,s*i,2.78,3.84,.55,5.64,.48);
    janela(F,s*4.39,3,3.69,1.63,2.42,lilas);
    bloco(F,cal,s*4.4,4.38,3.81,2.04,.23,.46);
    for(const h of [1.15,4.75])bloco(F,lat,s*2.94,h,3.91,.71,.24,.55,.07,.3);
  }
  bloco(F,tora,0,4.99,4.01,6.74,.43,.71);
  bloco(F,lat,0,5.23,4.055,6.83,.12,.72,.04,.28);
  telhado(F,13.15,7.3,5.68,3.31,'513665');
  F.em(0,6.18,3.66,0,0,PI/4);
  bloco(F,lat,0,0,0,1.89,1.89,.21,.12,.3);
  bloco(F,ferro,0,0,.129,1.57,1.57,.16);
  bloco(F,lilas,0,0,.23,1.2,.27,.084,1.16);
  bloco(F,'fff0df',0,0,.27,.18,1.23,.08,.98);
  F.sai().sai();
  for(const s of lados){
    for(let i=0;i<=3;i++) {
      const x=2.75+i*1.48;
      bloco(F,aco,s*x,1.43,5.97,.33,1.67,.35);
      bloco(F,lat,s*x,2.24,5.97,.405,.185,.435);
      if(i!==0)continue;
      F.em(s*x,2.31,5.97);
      F.cor(lilas,0,2.06).giro([[.24,0],[.32,.45],[.24,.64]],6);
      F.cor(ferro).giro([[.421,.6],[.15,.92]],6);
      F.sai();
    }
    for(const h of [1.06,1.96])bloco(F,tora,s*4.98,h,5.97,4.52,.162,.18);
    for(const z of [3.05,4.52])bloco(F,aco,s*7.19,1.43,z,.32,1.66,.38);
    for(const h of [1.06,1.96])bloco(F,tora,s*7.19,h,4.5,.19,.18,2.92);
    caixa(F,s*5.46,.63,3.97,1.33,true);
    caixa(F,s*4.11,.63,4.12,1.09);
  }
  caixa(F,-5.46,1.96,3.96,1.01);
}
function roda(F,x,y,z,r){
  F.em(x,y,z,PI/2,0,0,r);
  F.cor(tora).giro([[.98,-.176],[.98,.176]],12);
  F.cor('945731').giro([[.88,-.195],[.88,.195]],12);
  aro(F,lat,0,.176,0,.905,.078,12);
  for(let i=0;i<6;i++) {
    F.em(0,0,0,0,i*PI/3);
    bloco(F,tora,0,.209,.525,.094,.135,.712);
    F.sai();
  }
  F.cor(ferro,.5).giro([[.17,-.313],[.24,-.268],[.24,.278],[.17,.31]],8);
  F.sai();
}
function docas(F){
  // Guindaste de braço longo. O cabo do tambor passa pela roldana no bico
  // e termina no estropo de quatro pontas que sustenta o caixote.
  bloco(F,xisto,0,-.42,0,15.63,1.23,9.65);
  for(const z of [-4.52,-2,0,2,4.52])bloco(F,tora,0,.275,z,16.23,.41,.56);
  for(let i=0;i<21;i++)bloco(F,i%2?'955333':'ab683e',(i-10)*.767,.55,0,.754,.21,9.52);
  for(const s of lados)for(const x of [-7.29,-3.2,1.2,6.58]){
    F.em(x,0,4.5*s);
    F.cor(tora).giro([[.38,-1.04],[.39,1.12]],8);
    F.cor(ferro).giro([[.43,.91],[.43,1.17]],8);
    F.sai();
  }
  F.em(-5.47,.65,-1.71);
  bloco(F,'978797',0,1.58,0,4.04,3.18,3.99);
  janela(F,0,1.72,2,2.57,1.65);
  bloco(F,tora,0,.27,0,4.14,.52,4.11);
  telhado(F,4.04,4.02,3.19,1.81,'43365a');
  F.sai();
  F.em(-.83,.65,.12);
  F.cor(ferro,.39).giro([[2.68,0],[2.68,.58],[2.17,.84]],12);
  F.cor(lat,.4).giro([[2.35,.82],[2.35,1.11]],12);
  F.cor(tora).giro([[2.1,1.1],[2.1,1.55]],12);
  for(const s of lados){
    const z=s*.53;
    pau(F,tora,[0,1.36,z],[0,11.32,z],.42,6);
    pau(F,pinho,[-1.45,1.34,z],[0,6.23,z],.285,5);
    pau(F,pinho,[1.42,1.45,z],[0,6.15,z],.287,5);
    pau(F,ripa,[-2.41,5.94,z],[7.16,10.32,z],.325,6);
    pau(F,tora,[0,3.55,z],[5.64,9.62,z],.215,5);
    cabo(F,[0,11,z],[6.92,10.25,z],.16,.073);
    cabo(F,[-2.27,6.07,z],[0,11,z],.13,.081);
  }
  for(const h of [2.03,5.9,7.11,10.89])bloco(F,ferro,0,h,0,1.01,.42,2.14);
  for(let i=0;i<4;i++)bloco(F,lat,1.39+i*1.5,7.69+i*.689,0,.29,.61,1.58,.08,.32);
  bloco(F,aco,-2.22,5.56,0,1.22,1.65,2.08);
  roda(F,0,4.19,1.34,1.44);
  pau(F,ferro,[0,4.19,-1.25],[0,4.19,1.82],.23,6);
  roda(F,6.91,10.24,0,.602);
  pau(F,ferro,[6.91,10.24,-.98],[6.91,10.24,.98],.19);
  for(const s of lados){
    pau(F,tela,[6.9+.35*s,10.16,0],[6.9+.15*s,6.2,0],.069,5);
    for(const e of lados)pau(F,tela,[6.9,6.24,0],[6.9+s*.97,4.94,e*.96],.07,5);
  }
  roda(F,6.9,6.19,0,.31);
  caixa(F,6.9,2.816,0,2.18);
  F.sai();
  caixa(F,-5.96,.655,2.29,1.89);
  caixa(F,-3.94,.655,2.34,1.54);
  // Duas ripas de apoio sobre a tampa rebaixada da caixa maior.
  for(const s of lados)bloco(F,pinho,-5.96,2.55,2.29+s*.55,1.57,.096,.24);
  caixa(F,-5.89,2.595,2.34,1.22);
}
// A barriga da vela é uma superfície dupla. As bordas tocam as duas vergas.
function pano(F,w,h,cor,rasgo=false) {
  const p=(i,j)=>{
    const u=i/12,v=j/5,k=v*(1-v)*4;
    return [(u-.5)*w*(1+.13*v),-h*v+(rasgo&&j===5&&i>0&&i<12?.55*(i%3):0),
      .48+k*(.46+1.08*sin(PI*u))+.075*sin(8*PI*u)];
  };
  for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
    F.cor(i===0||i===11||j===0?'893d4a':i===5||i===6?'c89769':cor);
    F.quad(a,b,c,d);F.quad(d,c,b,a);
  }
  for(const j of [0,5]){
    const l=w*(j?.601:.545);
    pau(F,tora,[-l,-j*h/5,.45],[l,-j*h/5,.45],.17,6);
    for(const s of lados)pau(F,tela,[l*s,-j*h/5,.45],[0,h*.29-j*h/5,0],.039,4);
  }
}
function mastro(F,x,h,w,k,cor) {
  F.em(x,2.29,0);
  F.cor(tora).giro([[.424,0],[.28,2.24],[.179,h]],8);
  for(const j of [.56,k+1.87,h-1.24]){
    const r=j<1?.472:.37;
    F.cor(lat,.29).giro([[r,j],[r,j+.18]],8);
  }
  F.em(0,k+2.43,0);pano(F,w,k,cor,true);F.sai();
  F.em(0,h-1.36,0);pano(F,w*.733,h-k-4.42,cor);F.sai();
  F.em(0,h-.1,0).cor('902e46').chapa([[.08,0],[-2.6,-.31],[-1.88,-1.1],[.02,-1.05]],.047).sai();
  for(const s of lados){
    const z=x<0?2.36:2.05;
    pau(F,'c09665',[0,k+3.5,-.18],[-1.34,.04,z*s],.054,5);
    pau(F,'c09665',[0,k+3.5,-.18],[1.19,.04,z*s],.054,5);
  }
  F.sai();
}
function veleiro(F){
  const casco=[[-2.25,6.96,.36],[-1.73,7.68,1.65],[-.61,8.89,2.78],[.24,9.53,3.06],[2.32,10.16,3.21]];
  F.cor('44232d').lofa(casco,28,{e:2.66,meio:0});
  F.cor(pinho).lofa([[.32,9.63,3.12],[2.32,10.19,3.26]],28,{e:2.66,meio:0,t1:0});
  F.cor(ferro).lofa([[.24,9.73,3.17],[.54,9.79,3.21]],28,{e:2.66,meio:0});
  F.cor(lat,.24).lofa([[1.91,10.14,3.31],[2.06,10.19,3.33]],28,{e:2.66,meio:0});
  F.cor('a86942').lofa([[2.27,10.23,3.33],[2.41,10.29,3.34]],28,{e:2.66,meio:0});
  for(const s of lados){
    const corrimao=[];
    for(let i=-5;i<=5;i++){
      const x=i*1.78,z=3.25*Math.pow(1-Math.pow(Math.abs(x/10.1),2.66),1/2.66)*s;
      const y=3.14+.42*Math.pow(i/5,4);
      pau(F,tora,[x,2.29,z],[x,y,z],.098,5);
      corrimao.push([x,y,z]);
    }
    F.cor(tora).curva(corrimao,.128,6);
    for(let i=-3;i<=3;i++){
      const x=i*1.96,z=3.16*Math.pow(1-Math.pow(Math.abs(x/9.85),2.66),1/2.66)*s;
      F.em(x,1.21,z,PI/2,0,0);
      F.cor(ferro,.12).giro([[.386,-.29],[.386,.29]],8);
      F.cor('78e5de',0,1.55).giro([[.24,-.32],[.24,.32]],8);
      F.sai();
    }
  }
  // Castelo de popa e a verga de proa, ambos solidários ao casco.
  F.em(-6.75,2.4,0);
  bloco(F,tora,0,1.24,0,3.52,2.54,3.58);
  for(const s of lados){
    F.em(0,0,1.801*s,0,s<0?PI:0);
    for(const i of [-1,0,1])janela(F,i*1.05,1.42,0,.857,1.35);
    F.sai();
  }
  bloco(F,'335565',0,2.53,0,4.29,.29,4.05);
  bloco(F,lat,0,2.75,0,4.18,.168,3.99,.09,.25);
  F.sai();
  pau(F,pinho,[8.61,2.22,0],[11.87,5.59,0],.27,7);
  pau(F,ferro,[11.41,5.12,0],[11.63,5.35,0],.313,7);
  mastro(F,-1.29,14.91,6.04,6.15,'d8c692');
  mastro(F,4.97,11.8,4.02,4.63,'89aeb2');
  cabo(F,[11.79,5.46,0],[4.97,13.81,0],.39,.083);
  cabo(F,[4.97,13.81,0],[-1.29,16.91,0],.6,.075);
  cabo(F,[-1.29,16.91,-.11],[-8.4,5.13,-.47],.54,.075);
}
function navio(cen,F){
  const molde=new B.Forma(106);
  veleiro(molde);
  const casco=new T.Mesh(molde.geo(),cen.materialFundo),piv=new T.Group();
  piv.applyMatrix4(F.M);
  piv.add(casco);cen.g.add(piv);
  cen.movimentos.push(t=>{
    casco.rotation.x=.11+.045*sin(t*.94);
    casco.rotation.z=-.033+.014*sin(t*.73);
    casco.position.y=.11*sin(t*.74);
  });
}

// O Casco Reanimado • naufrágio do estreito, ficha oficial de Tremaynor.
// PROPOSTA para o convés pirata. A cota zero segue a quilha de popa a proa (+Z).
// As cobertas, embarcações e amarras do porto pertencem aos dois pisos anteriores.
const nau=(()=>{
  const {cos,abs,min,max}=Math;
  const breu='221d2b',quilha='3e2931',roseira='70413b',teto='33394e',fuste='694239',
    bojo='502938',ouro='c48643',sal='d7b88b',osso='dfd1ae',couro='966342',corda='a1805b',
    vinho='7c3246',lona='36304e',espectral='70f2dc',fosfo='b882e1',azinhavre='287378';
  function madeirame(F,x,y,z,w,h,d,c){
    F.em(x,y,z).cor(c).caixa(w,h,d,.116).sai();
  }
  function coluna(F,x,z,a,b,r,c=fuste){
    F.em(x,0,z).cor(c).giro([[r,a],[r,b]],8).sai();
  }
  function guarda(F,x1,z1,x2,z2,y,n){
    const v=(t,h)=>[x1+(x2-x1)*t,y+h,z1+(z2-z1)*t];
    for(let i=0;i<=n;i++){
      const a=i/n;
      pau(F,quilha,v(a,-.176),v(a,1.637),i===0||i===n?.183:.127,5);
    }
    pau(F,roseira,v(0,.53),v(1,.53),.137,6);
    pau(F,couro,v(0,1.58),v(1,1.58),.21,6);
  }
  function vigia(F,x,y,z,w,h,luz,inteira){
    F.em(x,y,z);
    bloco(F,breu,0,0,0,w+.35,h+.44,.478);
    bloco(F,inteira?'44516e':'364256',0,0,.208,w,h,.198);
    for(const d of lados){
      bloco(F,ouro,d*(w/2+.05),0,.242,.137,h+.16,.224,.02,.31);
      bloco(F,quilha,0,h*.365*d,.302,w+.034,.121,.113);
    }
    bloco(F,quilha,0,0,.342,.171,h+.068,.158);
    bloco(F,quilha,0,.067,.355,w+.073,.143,.163);
    bloco(F,couro,0,-h/2-.13,.21,w+.652,.283,.664);
    if(!inteira){
      // Reflexo da Umbra no vidro, com as mechas dos lampiões apagadas.
      F.em(0,0,.306).cor(luz,0,.74).chapa([[.108,.264],[w*.43,h*.214],[.118,h*.337]],.046).sai();
      pau(F,roseira,[-w*.506,-h*.406,.406],[w*.53,h*.278,.407],.221,4);
    }
    F.sai();
  }
  function leme(F){
    // Roda diante do camarote. O eixo assenta na bitácula.
    bloco(F,breu,0,.268,-.35,3.153,.688,2.84);
    madeirame(F,0,1.982,-.29,1.22,3.842,1.394,roseira);
    pau(F,breu,[0,3.185,-1.43],[0,3.185,1.49],.396,8);
    F.em(0,3.185,.89,PI/2);
    aro(F,roseira,0,0,0,2.181,.248,16);
    aro(F,ouro,0,.188,0,2.128,.086,16);
    for(let i=0;i<8;i++){
      F.em(0,0,0,0,PI*i/4);
      pau(F,couro,[0,0,.261],[0,0,2.961],.133,6);
      pau(F,ouro,[0,0,2.637],[0,0,2.876],.171,7);
      F.sai();
    }
    F.cor(ouro,.24).giro([[.625,-.37],[.671,.286],[.473,.597]],10);
    F.cor(azinhavre,.15,.4).giro([[.344,.556],[.343,.689]],8);
    F.sai();
  }
  function escada(F,x){
    const y=i=>.483*i,z=i=>11.289-i*.643;
    for(let i=0;i<15;i++){
      bloco(F,i%3?roseira:fuste,x,y(i)+.211,z(i),4.526,.477,.642);
    }
    for(const s of lados){
      const a=x+s*2.132;
      pau(F,quilha,[a,-.071,z(0)],[a,7.097,z(15)],.302,5);
      pau(F,couro,[a,1.899,z(0)],[a,9.139,z(15)],.164,6);
      for(const i of [0,5,10,15])pau(F,quilha,[a,y(i)-.045,z(i)],[a,y(i)+1.961,z(i)],.153,5);
      for(const i of [4,10])pau(F,quilha,[a,-.125,z(i)],[a,y(i)+.15,z(i)],.24,5);
    }
  }
  // Planta em leque no espelho. A cada piso o balanço abre um pouco mais
  // sobre a água. A frente fica plana para receber as escadas do tombadilho.
  function leque(F,cor,faixas){
    F.cor(cor).pele(faixas.map(([y,w,f,p])=>{
      const a=[[.896*w,y,f],[w,y,f-1.471],[w,y,p+.274*w],[.877*w,y,p+.154*w],
        [.683*w,y,p+.077*w],[.326*w,y,p+.022*w]];
      return [...a,[0,y,p],...a.slice().reverse().map(([x,y,z])=>[-x,y,z])];
    }));
  }
  function espelho(F,y,z,w,n){
    const ponto=(u,h,d=0)=>[w*u,y+h,z+w*.192*u*u-d];
    for(let i=-n;i<=n;i++){
      const u=i/(n+.5),q=ponto(u,3.434,.192);
      F.em(...q,0,PI-atan2(.384*u,1));
      vigia(F,0,0,0,w/(n+.5)-.771,3.947,i%2?espectral:fosfo,(i+2)%4!==0);
      F.sai();
    }
    for(const [h,c,r] of [[.656,ouro,.281],[1.322,couro,.218],[5.766,quilha,.352],[6.096,ouro,.213]]){
      const p=[];
      for(let i=-12;i<=12;i++)p.push(ponto(i/(11.88+.037*h),h,h<1?.021:.432));
      F.cor(c).curva(p,r,6);
    }
  }
  function sacada(F,y,z,w,n){
    const linha=(u,h)=>[w*u,y+h,z+w*.174*u*u];
    for(let i=0;i<=2*n;i++){
      const u=i/n-1,r=i%4?.128:.217;
      pau(F,quilha,linha(u,-.246),linha(u,1.692),r);
      if(i%4===0)pau(F,ouro,linha(u,1.535),linha(u,1.945),.237,6);
    }
    for(const h of [.476,1.533]){
      const p=[];
      for(let i=0;i<=2*n;i++)p.push(linha(i/n-1,h));
      F.cor(h>1?ouro:roseira).curva(p,h>1?.22:.152,5);
    }
  }
  function torreta(F){
    // Torre de alheta. O pé se encaixa no espelho abaixo da linha do tombadilho.
    F.cor(quilha).giro([[1.267,-3.446],[2.017,.325],[3.271,2.008],[3.201,6.467],
      [3.92,7.131],[3.301,8.436],[2.816,14.528],[3.521,15.126],[3.524,15.821]],10);
    for(const [y,r] of [[1.657,3.291],[6.315,3.483],[7.491,3.906],[14.381,3.158],[15.75,3.781]]){
      F.cor(ouro,.345).giro([[r,y-.215],[r+.069,y+.131]],10);
    }
    for(let i=0;i<10;i++){
      F.em(0,0,0,0,i*volta/10);
      for(const [y,z,h] of [[4.09,3.064,2.61],[11.127,2.997,4.291]]){
        bloco(F,breu,0,y,z,1.636,h,.326);
        bloco(F,'426783',0,y,z+.179,1.301,h-.37,.151,.126);
        bloco(F,couro,0,y+.243,z+.31,1.512,.214,.204);
        bloco(F,ouro,0,y,z+.343,.128,h-.21,.135);
      }
      F.sai();
    }
    F.cor(teto).giro([[4.011,15.879],[4.253,16.501],[3.71,16.882],[2.526,17.782],
      [1.294,20.776],[.723,22.808]],10);
    F.cor(ouro,.373).giro([[4.174,16.193],[4.312,16.519]],10);
    F.cor(ferro).giro([[1.231,21.961],[1.241,22.563],[.869,22.968],[.931,24.743]],8);
    F.cor('45828f',0,.207).giro([[1.048,22.816],[1.087,24.679]],8);
    F.cor(ouro).giro([[1.38,24.579],[1.363,24.941],[.447,25.633],[.099,28.617]],8);
  }
  function popa(F){
    // Pés do espelho sobre o perfil do casco, de (y -8, z -14.5) até (0,-16).
    leque(F,quilha,[[-7.548,22.141,-4.787,-14.891],[-4.099,22.276,-7.839,-17.031],
      [-.312,22.859,-11.917,-21.992],[.674,22.859,-11.917,-21.976]]);
    leque(F,ouro,[[-.525,22.91,-12.09,-21.997],[-.122,22.978,-12.089,-22.165]]);
    for(let i=-4;i<=4;i++){
      const x=i*4.239;
      const curva=[[x,-7.737,-14.368],[x,-4.033,-16.966],[x,-1.605,-20.473+x*x*.008],[x,.099,-21.835+x*x*.008]];
      F.cor(couro).curva(curva,.471,6);
      pau(F,ouro,[x,-1.878,-20.704+x*x*.008],[x,-1.502,-21.003+x*x*.008],.522,6);
    }
    leque(F,quilha,[[-.19,21.312,1.527,-19.281],[6.734,21.312,1.527,-19.281]]);
    leque(F,breu,[[.027,21.57,1.655,-19.492],[1.427,21.57,1.655,-19.492]]);
    leque(F,roseira,[[6.446,21.342,1.789,-20.273],[6.888,22.484,2.142,-21.627],[7.243,22.484,2.142,-21.627]]);
    leque(F,ouro,[[6.76,22.637,2.186,-21.714],[7.039,22.661,2.219,-21.762]]);
    espelho(F,0,-19.364,16.39,4);
    sacada(F,.648,-21.754,17.039,10);
    sacada(F,7.211,-21.288,17.136,10);
    for(const d of lados){
      escada(F,d*15.65);
      guarda(F,d*.241,1.776,d*12.778,1.776,7.218,6);
      guarda(F,d*21.996,.474,d*21.996,-11.683,7.219,6);
      for(const i of [4.757,12.586,18.987]){
        bloco(F,breu,d*i,3.741,1.35,.751,6.342,1.311);
        bloco(F,ouro,d*i,5.937,1.403,.918,.332,1.477);
      }
      for(const j of [6.833,10.312])vigia(F,d*j,3.792,1.618,2.533,3.035,espectral,j<7);
      // Portas do paiol com ferragens travadas.
      bloco(F,bojo,d*1.575,2.778,1.71,3.119,5.626,.695);
      for(let j=0;j<5;j++)bloco(F,j%2?roseira:fuste,d*(.327+.615*j),2.755,2.064,.596,5.424,.197);
      for(const h of [.782,3.461,4.8])bloco(F,ferro,d*1.585,h,2.203,2.928,.261,.211);
      disco(F,ouro,d*.651,2.73,2.234,.272,.385,0,8);
      pau(F,quilha,[d*2.876,.426,2.332],[d*.352,4.945,2.328],.211,4);
      F.em(d*21.338,0,-5.967,0,d*PI/2);
      for(let i=-1;i<2;i++)vigia(F,i*3.731,3.94,0,2.311,3.097,espectral,d*i<1);
      F.sai();
      F.em(d*19.474,0,-15.817);torreta(F);F.sai();
    }
    for(const h of [5.69,6.217])bloco(F,h<6?couro:quilha,0,h,1.723,h<6?9.65:9.79,.533,h<6?1.718:1.781);
    // Segundo lance nos bordos do camarote, chegando à plataforma aberta do leme.
    leque(F,bojo,[[7.133,12.916,-3.811,-18.928],[14.016,12.916,-3.811,-18.928]]);
    leque(F,roseira,[[13.833,13.693,-3.593,-19.196],[14.248,14.164,-3.223,-19.793],[14.496,14.478,-3.464,-20.159]]);
    leque(F,ouro,[[14.075,14.497,-3.134,-19.907],[14.308,14.625,-3.041,-20.228]]);
    espelho(F,7.234,-19.019,12.545,3);
    for(let i=-3;i<=3;i++)vigia(F,i*3.631,10.451,-3.776,2.793,4.364,fosfo,i%3!==1);
    for(const d of lados){
      F.em(d*15.351,7.228,-11.043);escada(F,0);F.sai();
      madeirame(F,d*14.137,14.096,-11.281,6.497,.766,4.604,roseira);
      guarda(F,d*4.138,-3.714,d*12.816,-3.714,14.476,5);
      guarda(F,d*13.89,-4.656,d*13.89,-8.866,14.437,3);
      pau(F,couro,[d*13.085,7.142,-9.637],[d*16.855,13.877,-10.164],.382,6);
    }
    F.em(0,14.459,-5.135,0,0,0,1.214);leme(F);F.sai();
    // Torre de governo. Costelas de carvalho e cúpula de cobre envelhecido.
    const eixo=-13.932;
    F.em(0,0,eixo);
    F.cor(quilha).lofa([[14.396,9.329,4.516],[15.271,9.472,4.764],[20.617,9.977,5.047]],12,{e:3.17});
    for(const d of lados){
      F.em(0,0,4.82*d,0,d<0?PI:0);
      for(let i=-1;i<=1;i++)vigia(F,i*3.826,17.887,-.14*abs(i),2.816,4.238,espectral,i===0);
      F.sai();
      for(const s of lados)pau(F,ouro,[d*7.354,14.417,s*3.719],[d*8.424,20.886,s*4.013],.299,7);
      F.em(d*9.546,0,0,0,d*PI/2);vigia(F,0,17.842,0,3.714,4.245,fosfo,true);F.sai();
    }
    F.cor(ouro,.33).lofa([[20.358,11.633,6.417],[20.975,11.766,6.614]],12,{e:3.11});
    F.cor(teto).lofa([[20.699,11.664,6.691],[21.532,12.055,6.835],[22.926,8.671,5.29],
      [24.476,5.734,3.817],[27.691,2.117,1.821],[27.962,1.074,.984]],12,{e:3.11});
    F.cor(ouro,.33).giro([[2.059,27.387],[1.939,27.982],[.568,28.434],[.301,31.847]],8);
    F.sai();
    sacada(F,14.487,-19.958,12.358,7);
  }

  // As vergas e o pano são construídos no mesmo referencial inclinado.
  // A caveira cortada pela sombra é tecida na própria malha da gávea maior.
  function velame(F,l,h,cor,rasgo,emblema){
    const niveis=[0,.067,.121,.196,.268,.327,.426,.485,.537,.615,.657,.743,.84,.921,1];
    const talha=[
      [.026,.082,.131,.174],[.026,.082,.131,.174],[.026,.082,.131,.174],
      [.024,.051,.085,.111],[.022,.055,.111,.165],[.023,.046,.142,.176],
      [.027,.052,.115,.151],[.021,.041,.103,.144],[.02,.041,.067,.091],
      [.014,.038,.06,.087],[.015,.038,.064,.089]
    ];
    const ponto=(i,j)=>{
      const d=abs(i),s=Math.sign(i),v=niveis[j];
      const r=talha[min(10,j)];
      const u=s*[0,r[0],r[1],r[2],r[3],.221,.275,.327,.381,.433,.473,.5][d];
      const folha=sin(PI*v);
      const corte=(.17+.21*sin(i*7.711+rasgo*.92)+.41*cos(i*3.458-rasgo))**2;
      const y=-h*v+max(0,v-.659)*h*(.147+corte*.972)+u*sin(v*PI*.5)*rasgo;
      const z=folha*(1.21+h*(.116+.182*cos(PI*u)+.021*sin(23.13*u+rasgo)))+.058*h*v;
      return [u*l*(1-.136*v),y,z];
    };
    for(let i=-11;i<11;i++)for(let j=0;j<14;j++){
      const k=i<0?-i-1:i;
      const figura=emblema&&j>=3&&j<10&&k<4&&!(j===5&&k===2)&&!(j===6&&k===0)&&!(j===8&&k===1);
      const furo=(j*13+(i+15)*19+rasgo*11)%53;
      if((k===10&&j>9&&i*rasgo<0)||(k>5&&j>4&&furo<2)||(j===13&&furo%7===0))continue;
      const corDaFaixa=figura?osso:j===0||k===10?'933546':k===9&&j<11?couro:k%3===1?'51394c':cor;
      const p=[ponto(i,j),ponto(i+1,j),ponto(i+1,j+1),ponto(i,j+1)];
      if(!figura&&k>5&&j>3&&(furo===3||furo===17||furo===29)){
        F.cor(corDaFaixa).tri(p[0],p[2],p[3]);F.tri(p[3],p[2],p[0]);
      }else {
        F.cor(corDaFaixa).quad(...p);F.quad(p[0],p[3],p[2],p[1]);
      }
    }
    const x=l*.5+1.085;
    pau(F,fuste,[-x,0,0],[x,0,0],.531,8);
    for(let i=-4;i<=4;i++){
      const a=(x-.77)*i*.25;
      pau(F,i===0?ferro:corda,[a-.267,0,0],[a+.269,0,0],.615,8);
    }
    for(const s of lados){
      const olho=ponto(11*s,s*rasgo<0?9:13);
      cabo(F,[x*s,0,0],olho,.383,.089,couro);
      pau(F,ouro,[(x-.26)*s,0,0],[(x+.163)*s,0,0],.647,7);
    }
  }
  function gavea(F,h){
    F.em(0,h,0);
    F.cor(quilha).giro([[1.16,-3.16],[3.737,-.52],[3.855,0]],12);
    F.cor(ouro).giro([[3.846,-.257],[3.964,.138]],12);
    for(let i=0;i<12;i++){
      F.em(0,0,0,0,i*PI/6);
      pau(F,roseira,[0,.039,3.61],[0,1.482,3.61],.111);
      if(i%2===0)pau(F,couro,[0,-3.16,1.16],[0,-.342,3.838],.169);
      F.sai();
    }
    aro(F,fuste,0,1.411,0,3.608,.191,12);
    F.sai();
  }
  function verga(F,y,l,h,angulo,inclinacao,rasgo,selo){
    const rot=new T.Euler(0,angulo,inclinacao,'YXZ'),centro=new T.Vector3(0,y,2.689);
    const ponta=s=>new T.Vector3(s*(l*.5+.736),0,0).applyEuler(rot).add(centro).toArray();
    F.em(0,y,2.689,0,angulo,inclinacao);
    velame(F,l,h,selo?breu:lona,rasgo,selo);
    F.sai();
    for(const s of lados)cabo(F,ponta(s),[0,y+5.321,0],.589,.179,corda);
    bloco(F,quilha,0,y,1.384,1.692,1.311,3.557);
    bloco(F,ouro,0,y,1.482,.568,1.422,3.573);
    return ponta;
  }
  // Enxárcias. As pernas de cada cabo convergem no cesto da gávea.
  function enxarcias(F,y){
    for(const s of lados){
      const x=s*35.5,h=5.829;
      for(let i=0;i<2;i++){
        const z=-15+i*3,topo=i?-1.073:-2.18;
        coluna(F,x,z,-.337,h+.591,.366,quilha);
        coluna(F,x,z,h-.205,h+.238,.442,ouro);
        pau(F,fuste,[s*33.3,-.116,z],[x,h-.537,z],.243,6);
        pau(F,corda,[x,h,z],[s*2.337,y-1.17,topo],.212,5);
      }
      for(let i=1;i<=6;i++){
        const v=h*i/7;
        pau(F,couro,[x,v,-15.11],[x,v,-11.886],.101,4);
      }
      for(let i=0;i<29;i++){
        const k=i/29,q=x+(s*2.337-x)*k,v=h+(y-1.17-h)*k;
        pau(F,corda,[q,v,-15+12.82*k],[q,v,-12+10.927*k],.112,4);
      }
    }
  }
  // Flâmula partida. Os vértices da testa não mudam de posição.
  function flamula(cen,F,h,cor){
    const g=new B.Forma(307),uv=[];
    const pt=(i,j)=>{
      const v=j/3,u=i/10*(1-(j===2?.321:0));
      return [u*7.914,-8.673*v-u*2.11+sin(5*u)*.77,u*22.419];
    };
    for(let i=0;i<10;i++)for(let j=0;j<3;j++){
      const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
      g.cor(i<2?couro:cor).quad(...q);g.quad(q[0],q[3],q[2],q[1]);
    }
    const p=new T.Group(),m=new T.Mesh(g.geo(),cen.materialFundo),attr=m.geometry.attributes.position;
    p.applyMatrix4(F.M);cen.g.add(p);m.position.y=h;p.add(m);
    attr.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<attr.count;i++)uv.push([attr.getX(i),attr.getY(i),attr.getZ(i)/22.419]);
    cen.movimentos.push(t=>{
      for(let i=0;i<uv.length;i++){
        const [x,y,u]=uv[i],v=u*sin(12.2*u-2.2*t+h);
        attr.setX(i,x+1.31*v);attr.setY(i,y+.36*v);
      }
      attr.needsUpdate=true;
    });
  }
  // Vela de mezena de corte longitudinal entre a carangueja e a retranca.
  // Cada canto da vela assenta nos paus inclinados em vez de flutuar na popa.
  function mezena(F,h){
    const pauAlto=u=>[-12*u,47.17+21.24*u,-56*u],pauBaixo=u=>[-12*u,23.36+7.85*u,-56*u];
    const ponto=(i,j)=>{
      const u=.106+.87*i/16,v=j/9;
      const a=pauAlto(u),b=pauBaixo(u);
      const pressao=sin(v*PI)*sin(PI*i/16),f=pressao*(8+.673*sin(i*.794));
      return [a[0]-f,a[1]*(1-v)+b[1]*v-.841*pressao,a[2]+.28*f];
    };
    for(let i=0;i<16;i++)for(let j=0;j<9;j++){
      if((i===15&&j>=4&&j<=5)||(i===12&&j===6)||(i===10&&j===2))continue;
      const a=ponto(i,j),b=ponto(i+1,j),c=ponto(i+1,j+1),d=ponto(i,j+1);
      F.cor(i===15||!j?vinho:i===14?couro:i%3===1?'44364c':lona);
      if((j===5&&i===14)||(i===11&&j===6)||(i===9&&j===2)){
        F.tri(a,c,d);F.tri(d,c,a);
      }else{
        F.quad(a,b,c,d);F.quad(a,d,c,b);
      }
    }
    for(const p of [pauAlto,pauBaixo]){
      pau(F,fuste,p(0),p(1),.683,8);
      for(const k of [.086,.203,.454,.831,.983])pau(F,k>.95?ouro:corda,p(k-.007),p(k+.007),.849,8);
    }
    pau(F,couro,pauAlto(.106),pauBaixo(.106),.159);
    cabo(F,pauAlto(.977),[0,h-2.174,0],1.287,.214,corda);
    cabo(F,pauAlto(.448),[0,h-4.415,0],.928,.208,corda);
  }
  // Bujarrona presa no estai da proa, com a escota na ponta da verga.
  // A borda superior interpola os mesmos seis segmentos do cabo.
  function bujarrona(F,h,ponta){
    const queda=t=>h-1+(19+amura[1]-h)*t-5.208*4*t*(1-t);
    const topo=u=>{
      const a=(1+3.25*u)/6,k=Math.floor(a*6),t=a*6-k;
      return [0,queda(k/6)*(1-t)+queda((k+1)/6)*t,(154+amura[2])*a];
    };
    const escota=[-26.129,28.314,49.152];
    const ponto=(i,j)=>{
      const u=i/26,v=j/10,t=topo(u);
      const p=[v*escota[0],t[1]*(1-v)+escota[1]*v,t[2]*(1-v)+escota[2]*v];
      const vento=sin(PI*v),barriga=sin(PI*u);
      p[0]-=vento*(4.74+11.45*barriga+.42*sin(23*u));
      p[1]+=vento*(.6-2.122*barriga);
      p[2]+=vento*2.33*barriga;
      return p;
    };
    for(let i=0;i<26;i++)for(let j=0;j<10;j++){
      if(j>1&&j<8&&((i*13+j*7)%59<2||i===25&&j===4))continue;
      const a=ponto(i,j),b=ponto(i+1,j),c=ponto(i+1,j+1),d=ponto(i,j+1);
      F.cor(!j||!i?vinho:i===1?couro:i%5===0?'44364c':lona);
      if((j===7||j===8)&&i%9===2){
        F.tri(a,b,d);F.tri(d,b,a);
      }else {
        F.quad(a,b,c,d);F.quad(a,d,c,b);
      }
    }
    cabo(F,ponta(-1),escota,2.638,.216,corda);
  }
  function mastreacao(cen,F,i){
    const h=[84.22,128.172,101.55][i],y=[54.262,65.731,60.852][i];
    F.cor(breu).giro([[2.363,-.501],[2.341,.644],[1.997,.977],[1.969,1.807]],12);
    F.cor(fuste).giro([[1.485,.811],[1.179,8.617],[1.141,y],[.681,h]],12);
    for(const [a,r] of [[.628,2.26],[1.693,2.078],[4.581,1.491],[8.551,1.363],[13.02,1.321],
      [y-5.31,1.184],[y+3.347,1.081],[h-1.764,.938]]){
      F.cor(ferro,.24).giro([[r,a-.33],[r,a+.356]],12);
      F.cor(ouro,.38).giro([[r+.041,a-.092],[r+.053,a+.117]],12);
    }
    for(let j=0;j<5;j++)aro(F,corda,0,2.228+j*.372,0,1.44,.195,12);
    for(const s of lados){
      F.em(0,0,0,0,s<0?PI:0);
      // Cunhos, adriças e fendas no pé dos mastros.
      pau(F,breu,[-1.33,5.51,1.136],[1.33,5.51,1.136],.223,6);
      for(const d of lados){
        pau(F,corda,[d*.81,5.424,1.198],[d*.667,y-3.02,.832],.079,5);
        pau(F,couro,[d*.806,5.866,1.138],[d*.806,5.194,1.136],.124);
      }
      F.cor(s<0?espectral:fosfo,0,.51).curva([[-.227,8.49,1.17],[.249,7.742,1.133],[-.031,7.604,1.235],[.306,6.78,1.203]],.058,4);
      F.sai();
    }
    gavea(F,y);enxarcias(F,y);
    // Os estais superiores unem as três gáveas e terminam no anel do gurupés.
    if(i===0)cabo(F,[0,h-1,0],[0,116.812,57],3.485,.236,corda);
    if(i===1)cabo(F,[0,116.812,0],[0,100.55,55],2.896,.221,corda);
    if(i===2)cabo(F,[0,h-1,0],[0,18+amura[1],154+amura[2]],5.208,.229,corda);
    if(i===0){
      verga(F,73.128,53.38,14.854,-.477,-.101,3,false);
      mezena(F,h);
    }
    if(i===1){
      verga(F,58.104,89.81,41.945,-.371,.042,2,true);
      verga(F,93.797,72.78,25.522,-.427,-.063,5,false);
      verga(F,114.086,48.325,17.383,-.307,.071,-2,false);
      flamula(cen,F,127.214,vinho);
    }
    if(i===2){
      const ponta=verga(F,54.01,75.831,36.872,-.329,.095,-4,false);
      verga(F,81.915,57.819,18.6,-.452,.107,2,false);
      verga(F,94.131,42.34,10.12,-.352,.157,3,false);
      bujarrona(F,h,ponta);
    }
    for(let j=0;j<5;j++){
      const a=j*volta/5;
      F.em(.368*sin(a),h-.209,.368*cos(a),.12*cos(a),0,-.12*sin(a));
      F.cor(j%2?couro:fuste).giro([[.268,-.177],[.026,.697+j*.434]],5);F.sai();
    }
    if(i===2){
      // Parte do mastaréu ainda pende sobre as talhas do traquete.
      pau(F,fuste,[0,h-1,0],[-12.82,h+6.784,.97],.489,8);
      for(const a of [.127,.709,.978])pau(F,ferro,[-12.82*a,h-1+7.784*a,.97*a],[-12.82*a-.295,h-.821+7.784*a,.97*a+.021],.641,7);
      cabo(F,[-12.61,h+6.636,.95],[0,88.551,0],2.386,.131,corda);
    }
  }

  // Insígnia do paiol diante da escada central. Volta-se para a arena.
  function carranca(F){
    madeirame(F,0,.634,.152,12.984,1.748,4.531,quilha);
    madeirame(F,0,1.704,.126,11.733,.835,4.097,roseira);
    for(const d of lados){
      pau(F,ouro,[5.661*d,1.215,-1.741],[3.387*d,5.911,-.246],.263,6);
      pau(F,quilha,[4.507*d,1.968,1.175],[1.118*d,7.204,1.078],.581,6);
    }
    F.em(0,-.276,3.58,0,0,0,[.732,1.098,.851]);
    F.cor(bojo).lofa([[1.896,2.171,1.712,0,-3.858],[4.512,4.045,1.653,0,-3.883],
      [8.165,4.715,1.912,0,-3.741],[10.081,2.935,1.396,0,-3.816]],10,{e:3.4});
    F.em(0,0,-5.61,0,PI);
    F.cor(sal).chapa([[-3.676,6.08],[-3.871,8.171],[-2.341,9.384],[.178,9.82],
      [2.86,9.056],[3.944,7.69],[3.626,5.751],[1.577,4.811],[-1.392,4.863]],1.131,.093);
    for(let j=-2;j<=2;j++){
      F.em(j*.737,4.316+(j%2)*.177,.057,0,0,j*.036);
      F.cor(j%2?osso:sal).caixa(.674,j%2?2.077:2.41,.989,.089);F.sai();
    }
    for(const s of lados){
      F.em(s*1.863,6.919,.515,0,0,s*.294);
      F.cor(breu).chapa([[-1.315*s,-.638],[.681*s,-.949],[1.433*s,-.071],[1.214*s,.88],[-1.193*s,.159]],.35,.181);
      F.em(0,0,.189).cor(espectral,0,1.37).chapa([[-.68*s,-.168],[.228*s,-.43],[1.018*s,.477]],.098).sai();
      F.sai();
      F.cor(azinhavre,.183).curva([[s*2.121,4.358,-.174],[s*4.241,3.607,-.107],
        [s*6.594,4.809,.166],[s*6.286,8.272,.456],[s*8.876,10.557,.717],[s*9.376,13.054,.455]],
        [1.186,1.404,1.074,.831,.562,.081],8);
      F.cor(ouro,.261).curva([[s*2.635,4.275,.882],[s*4.197,3.683,1.194],[s*6.483,4.912,1.127],
        [s*6.253,8.441,1.214],[s*8.912,10.526,1.145],[s*9.376,13.05,.451]],
        [.211,.332,.327,.219,.143,.052],6);
    }
    F.em(0,5.849,.568).cor(breu).chapa([[-.537,-.422],[0,.595],[.534,-.422]],.264).sai();
    F.sai();
    F.sai();
  }
  const haste=z=>[0,1.242+.463*(z+5.8),z],amura=haste(51.307);
  function proa(F){
    // O gurupés passa pelo talhamar, com dois pares de cabos e braçadeiras.
    F.cor(fuste).curva([haste(-5.8),haste(31),haste(54)],[1.854,1.277,.683],12);
    for(const z of [-5.52,3.861,7.571,9.271,15.765,21.111,26.417,31.936,39.95,46.4,51.307,53.659]){
      const r=2.143-(z+5.8)*.0188;
      pau(F,ferro,haste(z-.637),haste(z+.614),r,10);
      pau(F,ouro,haste(z-.191),haste(z+.201),r+.137,10);
    }
    madeirame(F,0,.453,-1.757,13.416,1.521,8.071,quilha);
    madeirame(F,0,1.522,-2.753,10.624,1.12,6.074,roseira);
    for(const s of lados){
      const x=s*7.949;
      coluna(F,x,-5.645,-.312,2.948,.924,fuste);
      coluna(F,x,-5.645,1.239,2.173,1.109,ferro);
      coluna(F,x,-5.645,2.512,2.739,.995,ouro);
      cabo(F,[x,1.836,-5.645],haste(31.936),1.826,.178,corda);
      cabo(F,[x,1.584,-5.645],haste(15.76),1.238,.145,corda);
      pau(F,fuste,[x,1.397,-5.679],[s*4.013,.871,-3.21],.489);
      pau(F,quilha,[s*5.443,.793,1.132],haste(9.271),.712,7);
      pau(F,couro,[s*5.348,.418,-3.396],haste(15.765),.468);
      // Volutas que unem as faces do talhamar à garganta da figura de proa.
      F.cor(azinhavre,.183).curva([[s*1.355,6.12,21.2],[s*1.859,4.23,25.37],
        [s*2.186,3.337,29.193],[s*2.617,5.117,34.148],[s*1.461,8.179,35.153]],
        [1.266,1.461,1.622,1.636,1.845],8);
      F.cor(ouro,.32).curva([[s*1.833,6.683,21.4],[s*3.062,4.239,25.37],
        [s*3.529,3.372,29.193],[s*4.009,5.254,34.148],[s*2.912,8.179,35.153]],
        [.287,.433,.459,.381,.186],6);
    }
    F.cor(bojo).curva([[0,2.15,1.21],[0,8.17,17.455],[0,8.65,25.994],[0,6.467,31.54],
      [0,8.76,36.523]],[1.89,1.708,2.33,3.084,2.812],9);
    F.em(0,-12.78,-1.31,0,0,0,1.836);
    F.cor('368f88').lofa([[9.287,1.442,1.826,0,19.908],[11.619,2.135,3.048,0,20.532],
      [14.427,2.064,2.256,0,20.557],[16.254,1.164,1.592,0,20.692],[16.827,.306,.532,0,20.583]],10);
    for(const s of lados){
      F.em(1.514*s,12.193,22.059,0,.801*s,s*.296);
      F.cor(ferro).bola(1.022,.623,.528,8,4);
      F.em(0,0,.327).cor(espectral,0,1.382).bola(.743,.296,.321,8,4).sai();
      F.sai();
      F.cor(azinhavre,.141).curva([[s*.726,10.538,21.16],[s*2.747,9.266,20.005],
        [s*3.352,11.665,17.423],[s*2.968,11.091,15.062],[s*2.272,8.327,14.047],
        [s*1.414,7.801,16.041]],[.954,.831,.757,.591,.445,.067],8);
      F.cor(ouro,.283).curva([[s*.576,10.19,22.095],[s*1.679,9.941,23.93],
        [s*1.968,9.842,25.41],[s*1.227,10.401,25.973],[s*.791,11.824,25.102]],
        [.689,.571,.464,.323,.059],8);
      F.cor(azinhavre,.217).curva([[s*1.535,12.934,20.162],[s*2.04,14.381,16.983],
        [s*2.128,16.244,15.68],[s*1.343,17.632,16.976]],
        [.89,.691,.418,.065],7);
    }
    F.sai();
  }
  return {popa,mastreacao,proa,carranca};
})();
B.MARCOS.x06=function(cen,F,lote) {
  switch(lote.k) {
    case 'triagem':triagem(F);break;
    case 'docas':docas(F);break;
    case 'farois':farois(cen,F);break;
    case 'navio':navio(cen,F);break;
    case 'casteloPopa':nau.popa(F);break;
    case 'mastro':nau.mastreacao(cen,F,lote.indice);break;
    case 'proa':nau.proa(F);break;
    case 'carranca':nau.carranca(F);break;
  }
};

// Ferragens, cantarias e vitrais. O anel frontal fica sobre o plano XY.
function disco(F,cor,x,y,z,r,d,l=0,n=12){
  F.em(x,y,z,PI/2).cor(cor,0,l).giro([[r,-d/2],[r,d/2]],n).sai();
}
function ogiva(F,cor,x,y,z,w,h,d,l=0){
  F.em(x,y,z).cor(cor,0,l).chapa([[-w*.5,0],[w*.5,0],[w*.5,h*.69],[w*.34,h*.86],[0,h],[-w*.34,h*.86],[-w*.5,h*.69]],d).sai();
}
function rosacea(F,x,y,z,r,cor,couro=ferro,metal=lat){
  F.em(x,y,z,0,0,0,r);
  disco(F,couro,0,0,0,1.09,.22);
  disco(F,metal,0,0,.122,1,.07,.16);
  disco(F,cor,0,0,.163,.86,.046,1.83);
  for(let i=0;i<8;i++){
    F.em(0,0,.204,0,0,PI/4*i);
    bloco(F,couro,0,.54,0,.071,.725,.07);
    F.sai();
  }
  disco(F,couro,0,0,.22,.319,.158,0,8);
  disco(F,metal,0,0,.31,.217,.079,.62,8);
  F.sai();
}
function adro(F,w,d,c=xisto,topo=pedra){
  bloco(F,c,0,-.29,0,w,1.47,d);
  bloco(F,topo,0,.47,0,w+.23,.22,d+.23);
  for(let i=0;i<3;i++)bloco(F,topo,0,.084+.181*i,d*.5+.82-i*.329,w*.346-i*.055,.203,.37);
}
function movel(cen,F,desenho,animar){
  const g=new B.Forma(777);desenho(g);
  const p=new T.Group(),m=new T.Mesh(g.geo(),cen.materialFundo);
  p.applyMatrix4(F.M);p.add(m);cen.g.add(p);
  cen.movimentos.push(t=>animar(m,t));
}

// X07 Velmourn • bonfiretales.com.br/mundo/regioes/velmourn/ e planta local.
// PROPOSTA: brasões de prata-lama, cor da chama e escala de cada patamar.
{
const breu='211e32',cinza='726989',ard='35304e',sombra='4b435e',rubi='923047',prata='adacc8',
  cobre='c28450',brasa='ff661e',fogo='ffca75',rosa='ff8794';
function lanceta(F,x,y,z,w,h,c=fogo){
  ogiva(F,breu,x,y,z,w+.24,h+.23,.194);
  ogiva(F,c,x,y+.13,z+.103,w,h,.07,1.29);
  bloco(F,prata,x,y+.024,z+.065,w+.44,.182,.368);
  if(w>.78)bloco(F,ard,x,y+h*.49,z+.158,.09,.81*h,.08);
}
function capitel(F,x,z,h,k=1){
  F.em(x,.54,z,0,0,0,k);
  F.cor(ard).giro([[.57,-.04],[.55,.37],[.32,.61],[.29,h-.62],[.54,h-.24],[.54,h]],8);
  F.cor(cobre,.27).giro([[.64,h-.19],[.63,h+.05]],8);
  F.cor(fogo,0,2.23).giro([[.39,h],[.525,h+.9],[.36,h+1.31]],8);
  for(const s of lados)for(const e of lados)pau(F,breu,[s*.29,h,e*.29],[s*.378,h+1.31,e*.378],.056,4);
  F.cor(ard).giro([[.69,h+1.23],[.66,h+1.39],[.145,h+2]],8);
  F.cor(cobre).giro([[.156,h+1.85],[.083,h+2.25]],6);
  F.sai();
}
function santuario(F){
  adro(F,13.1,11,sombra,cinza);
  F.em(0,.56,-1.25);
  bloco(F,cinza,0,2.68,0,9,5.38,6.89);
  bloco(F,sombra,0,.485,0,9.48,1,7.25);
  telhado(F,9.04,6.94,5.36,4.28,ard);
  for(const s of lados){
    F.em(s*4.532,0,0,0,s*PI/2);
    for(const z of [-2.16,0,2.16])lanceta(F,z,1.39,0,.94,2.97);
    F.sai();
    for(const d of lados){
      bloco(F,sombra,s*4.27,2.49,d*3.47,.719,5.08,.67);
      bloco(F,prata,s*4.27,4.73,d*3.47,.85,.21,.788);
    }
    lanceta(F,s*2.76,1.28,3.482,1.08,3.46);
  }
  ogiva(F,prata,0,0,3.56,4.04,5.39,.56);
  ogiva(F,ard,0,-.023,3.83,3.47,5.03,.26);
  ogiva(F,breu,0,-.006,4,2.97,4.66,.18);
  rosacea(F,0,6.78,3.503,1.17,fogo);
  F.sai();
  // A chama da procissão fica resguardada pela capela.
  F.em(0,.556,3.81);
  F.cor(breu).giro([[1.12,0],[1.15,.28],[.67,.64],[.68,1.13],[1.29,1.64]],10);
  F.cor(cobre).giro([[1.32,1.52],[1.36,1.78]],10);
  F.cor(ambar,0,1.81).lofa([[1.73,.71],[2.33,.86],[3.12,.488,.51,.28],[3.84,.115,.18,-.23],[4.18,.018,.018,-.06]],8);
  F.cor('fffbb3',0,2.7).lofa([[1.74,.32,.29,0,.55],[2.18,.483,.36,0,.61],[3.16,.05,.05,.25,.51]],6);
  F.sai();
  for(const s of lados){
    capitel(F,s*5.71,4.61,3.5);
    capitel(F,s*2.97,5.03,2.71,.75);
    cabo(F,[s*5.71,4.02,4.61],[s*2.97,2.51,5.03],.57,.077,cobre);
    for(const z of [-3.5,-.82,1.73])capitel(F,s*5.69,z,2,.68);
  }
}
function forja(F){
  adro(F,15.8,11.39,sombra,cinza);
  F.em(-2.83,.562,-1.03);
  bloco(F,cinza,0,2.55,0,8.615,5.1,7.65);
  bloco(F,sombra,0,.524,0,8.94,1.09,7.895);
  for(const s of lados){
    F.em(4.315*s,0,0,0,s*PI/2);
    for(const z of [-2.21,0,2.21])lanceta(F,z,1.44,0,1.13,2.37,brasa);
    F.sai();
    bloco(F,ard,s*4.01,2.39,3.71,.68,4.8,.913);
    lanceta(F,s*2.81,1.23,3.854,.98,2.87,brasa);
  }
  telhado(F,8.65,7.67,5.07,3.44,'574361');
  ogiva(F,ard,0,-.009,3.97,4.1,4.75,.58);
  ogiva(F,breu,0,-.03,4.295,3.47,4.38,.299);
  ogiva(F,brasa,0,.325,4.45,2.97,3.16,.13,1.75);
  ogiva(F,'ffbd56',0,.36,4.54,2.35,2.09,.088,1.75);
  for(const i of [-2,-1,0,1,2])bloco(F,breu,i*.604,1.31,4.641,.109,1.75,.144);
  for(const h of [.52,2.14])bloco(F,breu,0,h,4.664,3.625,.215,.154);
  // Emblema da bigorna de prata, encaixado na empena.
  disco(F,breu,0,5.87,3.918,1.343,.319);
  F.em(0,5.87,4.086).cor(prata,.22,.32).chapa([[-1.01,.47],[1.01,.47],[.66,-.014],[.31,-.134],[-.62,-.134]],.14).sai();
  bloco(F,prata,0,5.63,4.11,.658,.48,.15,.25);
  bloco(F,prata,0,5.35,4.109,1.18,.263,.177,.25);
  F.sai();
  // Fornos escalonados das Baixas. A fresta quente fica sob o chapéu de ferro.
  for(const s of lados){
    F.em(4.853,.551,s*2.617,0,0,0,s<0?1:.821);
    F.cor(sombra).giro([[2.73,0],[2.625,1.2],[2.22,4.16],[1.413,5.13],[1.29,10.51]],10);
    for(const [y,r] of [[.71,2.765],[4.04,2.351],[5.18,1.62],[9.76,1.615]]){
      F.cor(breu,.23).giro([[r,y-.23],[r,y+.23]],10);
      F.cor(cobre,.35).giro([[r+.034,y-.059],[r+.035,y+.073]],10);
    }
    F.cor(brasa,0,2.6).giro([[1.21,10.47],[1.27,11.33]],10);
    F.cor(breu).giro([[1.716,11.27],[1.73,11.6],[1.21,11.93]],10);
    for(let i=0;i<6;i++){
      F.em(0,0,0,0,i*PI/3);
      bloco(F,breu,0,10.65,1.255,.198,1.58,.229);
      bloco(F,ard,0,2.51,2.41,.921,2.15,.429);
      bloco(F,brasa,0,2.53,2.657,.401,1.356,.127,1.78);
      F.sai();
    }
    F.sai();
  }
  for(const z of [-3.15,-1.27,1.82]){
    pau(F,breu,[.97,3.13,z],[3.96,3.13,z],.44,8);
    pau(F,cobre,[1.82,3.13,z],[2.19,3.13,z],.53,8);
  }
  for(const s of lados){
    capitel(F,s*6.892,4.94,2.93,.71);
    for(let i=0;i<3;i++){
      bloco(F,i%2?sombra:ard,s*5.11,1.17,4.83+i*.32,1.885,1.28,.314);
      F.em(s*5.11,2,4.83+i*.32).cor(prata,.51,.15).caixa(1.24,.41,.311,.047,.92,.78).sai();
    }
    for(const l of lados)bloco(F,breu,s*5.11+l*.743,1.196,5.124,.172,1.353,1.041);
  }
}
function agulha(F,r,y,h,c){
  F.cor(breu).giro([[r,y-.27],[r,y+.074]],10);
  F.cor(c).giro([[r*.99,y+.011],[r*.81,y+h*.18],[r*.122,y+h*.917],[r*.028,y+h]],10);
  F.cor(cobre,.21).giro([[r*.167,y+h*.88],[r*.044,y+h+.49]],8);
}
function sinas(cen,F){
  F.cor(sombra).giro([[6.73,-1],[6.63,.31],[6.28,.64]],12);
  F.cor(prata).giro([[6.33,.61],[6.29,.83]],12);
  F.cor(ard).giro([[4.82,.81],[4.81,1.61],[3.79,2.47]],8);
  F.cor(cinza).giro([[3.77,2.41],[3.07,10.96]],8);
  for(const [y,r]of [[2.51,4.11],[7.29,3.624],[10.737,3.67]])F.cor(ard).giro([[r,y-.213],[r,y+.24]],8);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    lanceta(F,0,3.644,3.279,.627,2.161);
    if(i%2===0){
      disco(F,ard,0,8.847,3.014,1.237,.43);
      disco(F,fogo,0,8.847,3.249,.986,.127,1.02);
      pau(F,breu,[0,8.85,3.315],[.52,9.33,3.315],.085);
      pau(F,breu,[0,8.85,3.322],[-.42,9.112,3.322],.094);
      disco(F,breu,0,8.85,3.353,.143,.182);
    }else{
      bloco(F,sombra,0,8.925,3.079,.631,2.911,.338);
      bloco(F,cobre,0,8.846,3.21,.684,.25,.3);
    }
    F.sai();
  }
  for(const s of lados)for(const e of lados){
    F.em(s*2.353,10.86,e*2.351);
    F.cor(sombra).giro([[.72,0],[.47,1.01],[.43,4.14],[.68,5.05]],8);
    F.cor(cobre).giro([[.53,.91],[.54,1.24]],8);
    F.sai();
  }
  F.cor(ard).giro([[4.01,15.63],[4.24,16.13]],8);
  agulha(F,4.26,16.22,4.03,ard);
  traveSino(F);
  F.em(0,15.265,0);
  movel(cen,F,g=>{
    g.cor(cobre,.35,.13).giro([[1.927,-3.17],[1.91,-2.97],[1.437,-2.52],[1.12,-.99],[.792,-.63],[.41,-.59],[.34,.13]],14);
    for(const [y,r] of [[-2.767,1.78],[-1.27,1.31],[-1.021,1.24]])g.cor(lat,.27,.37).giro([[r,y-.075],[r,y+.094]],14);
    g.cor(ard).giro([[.236,-3.62],[.184,-3.116]],8);
    g.em(0,-3.62,0).cor(lat,.32).bola(.38,.372,.38,8,4).sai();
  },(m,t)=>m.rotation.z=.257*sin(2.37*t));
  F.sai();
}
function traveSino(F){
  pau(F,breu,[-2.43,15.27,0],[2.43,15.27,0],.253,8);
  for(const s of lados)bloco(F,ard,s*2.363,15.376,0,.525,.747,4.649);
}
function torre(F,x,z,r,y,c){
  const h=y-2.1*r;
  F.em(x,0,z);
  F.cor(cinza).giro([[r*1.117,.19],[r*1.11,2.31],[r,2.57],[r,h-.329]],10);
  F.cor(sombra).giro([[r*1.13,2.108],[r*1.13,2.48]],10);
  F.cor(sombra).giro([[r,h-1.15],[r*1.21,h-.563],[r*1.19,h]],10);
  agulha(F,r*1.31,h,2.1*r,c);
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,i*volta/5);
    for(let j=h-3.69;j>3.15;j-=3.542)lanceta(F,0,j,r*.952,.47,1.27,fogo);
    F.sai();
  }
  F.sai();
}
function castelo(F){
  F.cor(ard).giro([[14.191,-1.019],[14.031,.38],[13.587,.72]],16);
  bloco(F,sombra,0,3.167,-.56,18.386,5.693,15.424);
  bloco(F,cinza,0,5.626,-.56,18.67,.877,15.661);
  bloco(F,sombra,0,8.47,-2.71,11.66,6.31,7.944);
  bloco(F,prata,0,10.67,-2.71,11.753,.28,8.021);
  F.em(0,0,-2.71);telhado(F,11.68,7.95,11.61,3.61,rubi);F.sai();
  torre(F,0,-6.07,2.63,21.37,rubi);
  for(const s of lados){
    torre(F,s*8.71,-7.37,1.856,15.28,s===1?ard:rubi);
    torre(F,s*6.68,-1.34,2.182,s===1?19.58:17.67,s===1?rubi:ard);
    torre(F,s*8.84,6.782,1.95,13.138,s===1?ard:rubi);
    for(let i=0;i<6;i++){
      bloco(F,cinza,s*9.18,6.35,-5.73+2.013*i,.66,.773,1.043);
      if(i<3)bloco(F,cinza,s*(3.39+i*1.5),6.286,7.13,.763,.732,.71);
    }
    for(const x of [3.859,5.72])lanceta(F,s*x,2.756,7.206,.54,1.728);
    for(const x of [2.638,4.738])lanceta(F,s*x,7.22,1.308,.89,2.757);
  }
  // Portão de arco quebrado e vitral rubro no pano da muralha.
  bloco(F,sombra,0,5.037,6.529,5.835,8.86,4.07);
  F.em(0,0,6.529);telhado(F,5.87,4.1,9.46,3.87,ard);F.sai();
  ogiva(F,prata,0,.612,8.616,5.29,6.82,.518);
  ogiva(F,ard,0,.604,8.886,4.88,6.49,.342);
  ogiva(F,breu,0,.632,9.074,4.28,6.12,.187);
  ogiva(F,'86385b',0,.67,9.182,3.914,5.78,.13,.46);
  for(let i=-3;i<=3;i++)bloco(F,breu,i*.537,2.766,9.29,.173,4.231,.169);
  for(const y of [1.528,3.972])bloco(F,ard,0,y,9.37,4.42,.221,.19);
  rosacea(F,0,8.556,8.609,1.26,rosa);
  for(const s of lados){
    capitel(F,s*3.502,9.14,3.67);
    F.em(s*4.785,5.49,7.29);
    F.cor(rubi).chapa([[-.444,0],[.444,0],[.444,-1.54],[0,-2.14],[-.444,-1.54]],.128).sai();
    for(const z of [-4.136,2.051,4.267]){
      F.em(s*9.242,0,z,0,s*PI/2);
      lanceta(F,0,2.268,0,.61,2.01);
      F.sai();
    }
  }
}
B.MARCOS.x07=function(cen,F,lote){
  switch(lote.k){
    case 'santuario':santuario(F);break;
    case 'forja':forja(F);break;
    case 'sinas':sinas(cen,F);break;
    case 'castelo':castelo(F);break;
  }
};
}

// Cúpula nervurada e soleira de patamar circular. A fundação avança sob o degrau.
function cupula(F,r,h,y,c,metal=lat){
  F.cor(c).giro([[r,y],[.99*r,y+.22*h],[.84*r,y+.533*h],[.61*r,y+.77*h],[.27*r,y+.938*h],[.051*r,y+h]],16,{meio:0});
  F.cor(metal,.3).giro([[r*1.05,y-.15],[r*1.07,y+.095]],16);
  F.cor(metal,.26).giro([[.155*r,y+.94*h],[.09*r,y+1.075*h],[.018*r,y+1.22*h]],8);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4).cor(metal,.33).curva([[0,y,r],[0,y+.22*h,r*.99],[0,y+.533*h,r*.84],[0,y+.77*h,r*.61],[0,y+.938*h,r*.27],[0,y+h,r*.051]],.054,4).sai();
  }
}
function circular(F,r,c,d){
  F.cor(c).giro([[r,-1],[r,.22],[r-.19,.43]],16);
  F.cor(d).giro([[r-.16,.41],[r-.17,.63]],16);
  for(let i=0;i<3;i++)bloco(F,d,0,.09+i*.188,r+.524-i*.375,r*.562-i*.041,.24,.423);
}

// X08 Lunaris • bonfiretales.com.br/mundo/regioes/lunaris/ e planta local.
// PROPOSTA: roteiros de observação e desenho dos instrumentos. O Observatório
// está no anel, o Castelo Astral fica além dele, acima da linha de visada.
{
const marfim='ede4d1',prata='bacfea',marmo='96a5c6',ceu='38568c',noite='233154',jade='348f99',
  sol='e2b466',luz='9cf4ff',areia='ffcd73';
function vitral(F,x,y,z,w,h,c=luz){
  ogiva(F,ceu,x,y,z,w+.21,h+.27,.229);
  ogiva(F,c,x,y+.09,z+.131,w,h,.085,1.27);
  bloco(F,sol,x,y+.066,z+.108,w+.271,.134,.211,.04,.31);
}
function rosaVentos(F,x,y,z,r,inclinacao=0){
  F.em(x,y,z,inclinacao,0,0,r);
  disco(F,noite,0,0,0,1.006,.218,0,16);
  disco(F,sol,0,0,.112,.984,.103,.13,16);
  disco(F,ceu,0,0,.176,.907,.077,0,16);
  for(let i=0;i<8;i++){
    F.em(0,0,.216,0,0,i*PI/4);
    const h=i%2?.47:.81,w=i%2?.066:.119,y=i%2?.294:.229;
    F.cor(i===0?areia:marfim,.11,.57).chapa([[-w,y],[.003,h],[w,y],[0,.158]],.035).sai();
  }
  disco(F,sol,0,0,.234,.24,.061,.2,8);
  disco(F,luz,0,0,.263,.165,.046,1.31,8);
  F.sai();
}
function astros(F){
  circular(F,8.11,marmo,marfim);
  F.em(0,.59,3.17);
  F.cor(ceu).giro([[1.98,0],[1.83,.35],[.88,.71],[.83,2.07]],10);
  for(const s of lados){
    pau(F,sol,[0,1.29,0],[2.65*s,2.01,0],s<0?.153:.163,6);
    pau(F,sol,[2.58*s,1.96,0],[2.58*s,3.18,0],.147,6);
  }
  rosaVentos(F,0,3.13,0,2.55,-.51);
  F.sai();
  // Velas de aula, em terra firme, tensionadas entre duas vergas oblíquas.
  for(const s of lados){
    const k=s===1?.81:1;
    F.em(s*3.291,.595,-1.77,0,-s*.13,0,k);
    F.cor(noite).giro([[1.21,0],[1.23,.36],[.815,.619],[.72,1.09]],8);
    F.cor(tora).giro([[.423,1.03],[.214,13.243]],9);
    for(const y of [1.26,5.176,10.96,12.972])F.cor(sol,.21).giro([[.491,y-.13],[.476,y+.17]],8);
    for(const y of [3.114,11.425]){
      pau(F,pinho,[-2.813,y-.51,.46],[2.825,y+.51,.46],.164,7);
      for(const i of lados)cabo(F,[i*2.68,y+.476*i,.45],[0,y+1.52,0],.144,.056,sol);
    }
    function vela(i,j){
      const a=i/8,b=j/6;
      return [(a-.5)*5,3.114+b*8.311+(a-.5)*.91,.47+.91*sin(PI*b)+.1*sin(2*PI*a)];
    }
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){
      const p=[vela(i,j),vela(i+1,j),vela(i+1,j+1),vela(i,j+1)];
      F.cor(i===0||i===7?marfim:j===0||j===5?sol:s<0?ceu:jade);
      F.quad(...p);F.quad(...p.reverse());
    }
    rosaVentos(F,0,7.26,1.42,1.436);
    for(const i of lados)cabo(F,[0,10.84,0],[i*2.76,.017,-2.98],.66,.069,sol);
    F.em(0,12.921,0).cor(marfim).chapa([[0,0],[0,-.923],[2.343,-.42]],.088).sai();
    F.sai();
  }
}
function areias(F){
  adro(F,15.18,11.931,marmo,marfim);
  F.em(0,.534,-1.916);
  bloco(F,marfim,0,3.102,0,13.711,6.214,6.073);
  for(const [y,c,d] of [[.456,marmo,.933],[5.665,ceu,.34],[6.229,prata,.518],[6.548,sol,.151]])
    bloco(F,c,0,y,0,14.3+d*.331,d,6.479+d*.352);
  for(const s of lados){
    F.em(s*6.861,0,0,0,s*PI/2);
    for(const x of [-1.71,0,1.71])vitral(F,x,1.654,0,.77,2.71);
    F.sai();
    for(const i of [3.441,5.248])vitral(F,s*i,1.588,3.049,.927,3.32,areia);
    for(const i of [2.477,6.227]){
      F.em(s*i,0,3.215);
      F.cor(prata).giro([[.441,0],[.459,.765],[.272,1.187],[.269,4.923],[.446,5.512],[.437,6.033]],8);
      F.cor(sol).giro([[.387,4.932],[.417,5.165]],8);
      F.sai();
    }
    F.em(s*5.453,6.558,0);
    F.cor(marmo).giro([[1.397,0],[1.288,1.537]],10);
    cupula(F,1.387,1.451,1.503,jade);
    F.sai();
  }
  ogiva(F,ceu,0,-.01,3.146,4.077,5.68,.33);
  ogiva(F,noite,0,-.019,3.342,3.627,5.26,.166);
  F.cor(ceu).lofa([[6.592,3.572,3.129],[7.69,3.473,3.018]],16);
  F.em(0,7.592,0,0,0,0,[1,1,.887]);cupula(F,3.61,3.485,0,'ebbb60',marfim);F.sai();
  F.sai();
  F.em(0,.54,3.274);
  // Ampulheta em bronze. A areia dourada termina num fio que toca o cone da base.
  for(const y of [.183,4.622])F.cor(ceu).giro([[1.83,y-.142],[1.848,y+.19]],10);
  F.cor(sol).giro([[1.959,.303],[1.95,.521]],10);
  F.cor(sol).giro([[1.942,4.378],[1.935,4.613]],10);
  F.cor(areia,.054,.951).giro([[1.183,.48],[1.084,.79],[.054,1.465],[.051,2.684],[1.114,3.875],[1.068,4]],10);
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,PI/4+i*PI/2);
    pau(F,sol,[0,.456,1.619],[0,4.507,1.619],.124,6);
    F.cor(luz,.22,.52).curva([[0,.468,1.232],[0,1.228,1.322],[0,2.44,.25],[0,3.748,1.342],[0,4.507,1.189]],.069,5);
    F.sai();
  }
  F.sai();
}
function lente(cen,F){
  circular(F,8.58,marmo,marfim);
  F.cor(prata).giro([[6.228,.598],[6.05,1.699],[5.45,2.112],[5.415,5.92]],16);
  for(let i=0;i<16;i++){
    F.em(0,0,0,0,i*PI/8);
    vitral(F,0,2.58,5.339,.837,2.516,i%4?luz:areia);
    F.sai();
  }
  F.cor(ceu).giro([[5.501,5.589],[6.595,6.082],[6.597,6.466]],16);
  F.cor(marfim).giro([[6.619,6.412],[6.612,6.722]],16);
  for(let i=0;i<16;i++){
    F.em(0,0,0,0,i*PI/8);
    bloco(F,ceu,0,7.159,6.313,.169,1.097,.176);
    F.sai();
  }
  aro(F,sol,0,7.668,0,6.309,.087,16);
  F.cor(noite).giro([[4.821,6.64],[4.808,7.36]],16);
  F.em(0,7.321,0);
  movel(cen,F,g=>{
    cupula(g,4.84,4.438,0,jade);
    // As três objetivas giram com a cúpula em torno do mesmo eixo vertical.
    g.em(0,.673,.342,1.01);
    for(const [x,z,y,r,c] of [[0,-1.127,8.692,1.293,luz],[-1.698,.62,7.774,.861,areia],[1.698,.62,7.774,.861,lilas]]){
      g.em(x,0,z);
      g.cor(ceu).giro([[r*.74,1],[r*.869,y*.68],[r,y]],12);
      for(const j of [4.021,y-1.123,y]){
        const a=j<4.3?.94:1.069;
        g.cor(sol,.275).giro([[a*r,j-.276],[a*r,j+.193]],12);
      }
      g.cor(noite).giro([[.86*r,y+.17],[.83*r,y+.287]],12);
      g.cor(c,0,2.704).giro([[.724*r,y+.255],[.672*r,y+.337],[.395*r,y+.452],[.044*r,y+.498]],12);
      g.sai();
    }
    g.sai();
  },(m,t)=>m.rotation.y=.889*sin(.227*t)+.37);
  F.sai();
}
function torreAstral(F,x,z,r,h,cor,redonda=false){
  const y=h-(redonda?1.124:2.942)*r;
  F.em(x,0,z);
  F.cor(marfim).giro([[r*1.31,.501+.004*x],[r*1.198,2.28],[r*.991,3.381],[r*.951,y-1.72],[r*1.128,y-.341]],12);
  F.cor(ceu).giro([[r*1.124,y-.748],[r*1.148,y-.199]],12);
  F.cor(sol).giro([[r*1.146,y-.228],[r*1.178,y+.071]],12);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,i*PI/3);
    vitral(F,0,y-4.61,r*.942,.575,2.28);
    F.sai();
  }
  if(redonda)cupula(F,r*1.242,r*1.09,y+.091,cor);
  else{
    F.cor(cor).giro([[1.239*r,y+.03],[.76*r,y+.711*r],[.215*r,h-1.531],[.04*r,h-.381]],12);
    F.cor(prata,.3,.279).giro([[.297*r,h-1.536],[.038*r,h]],8);
  }
  F.sai();
}
function lumen(F){
  circular(F,14.488,marmo,prata);
  F.cor(marfim).lofa([[.621,10.86,8.38,0,-1.99],[4.813,10.216,8.023,0,-1.99],[5.871,10.878,8.44,0,-1.99]],20);
  F.cor(ceu).lofa([[5.65,10.84,8.44,0,-1.99],[6.106,11,8.65,0,-1.99]],20);
  F.cor(sol).lofa([[6.077,11.1,8.69,0,-1.99],[6.315,11.133,8.707,0,-1.99]],20);
  torreAstral(F,-2.543,-5.926,2.68,22.008,ceu);
  torreAstral(F,3.272,-5.461,2.163,18.457,prata);
  torreAstral(F,-7.95,-2.249,1.978,15.688,jade);
  torreAstral(F,8.24,-2.51,2.063,14.115,ceu);
  for(const s of lados){
    torreAstral(F,s*8.123,5.064,2.289,s<0?10.916:12.028,jade,true);
    F.em(0,0,0,0,s*.408);
    F.cor(marfim).curva([[0,.56,12.344],[0,4.67,11.618],[0,8.264,8.738],[0,11.234,3.193]],.586,6);
    F.cor(sol,.24).curva([[0,.56,12.908],[0,4.67,12.19],[0,8.264,9.31],[0,11.234,3.775]],.12,6);
    F.sai();
    F.em(0,0,-1.99,0,0,0,[1.275,1,1]);
    for(let j=4;j<10;j++){
      F.em(0,0,0,0,s*j*PI/10);
      F.em(0,1.397,8.258,-.084);vitral(F,0,0,0,.67,2.964);F.sai();
      F.sai();
    }
    F.sai();
  }
  F.em(0,6.253,1.12);
  F.cor(marfim).giro([[4.331,0],[4.012,3.832],[4.363,4.472]],16);
  cupula(F,4.497,3.713,4.329,ceu,prata);
  for(let i=-2;i<=2;i++){
    F.em(0,0,0,0,i*PI/8);
    vitral(F,0,.583,4.09,.676,2.829);
    F.sai();
  }
  F.sai();
  // A arcada de acesso sustenta as três fases lunares recortadas em ouro.
  F.em(0,0,7.215);
  ogiva(F,prata,0,.59,0,9.442,10.519,5.18);
  ogiva(F,marfim,0,.623,2.529,8.421,9.464,.651);
  ogiva(F,ceu,0,.609,2.878,6.98,8.339,.271);
  ogiva(F,sol,0,.646,3.051,6.227,7.746,.217);
  ogiva(F,noite,0,.624,3.181,5.487,7.112,.189);
  rosaVentos(F,0,4.753,3.315,1.625);
  for(const i of [-1,0,1]){
    disco(F,sol,i*1.164,8.904-.477*i*i,2.923,.481,.451,.14);
    disco(F,luz,i*1.164,8.904-.477*i*i,3.169,.364,.058,1.74);
    if(i)disco(F,ceu,i*1.008,8.904-.477*i*i,3.204,.285,.058);
  }
  F.sai();
}
B.MARCOS.x08=function(cen,F,lote){
  switch(lote.k){
    case 'astros':astros(F);break;
    case 'areias':areias(F);break;
    case 'lente':lente(cen,F);break;
    case 'lumen':lumen(F);break;
  }
};
}
})(window.BT,window.THREE);
