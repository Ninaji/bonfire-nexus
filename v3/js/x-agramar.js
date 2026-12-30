// X01 • A noite do muro. PROPOSTA de encenação a partir da planta
// assets/modelos/Place3/mapas/muralha-de-agramar.jpg, corte sul / norte.
// Atlas Bonfire, muralha-de-agramar • Os Doze Olhos, Marcos & sinais,
// Procedimentos de risco e Criaturas Muito Raras. O brasão da ronda são
// doze luzes em arco. A Brecha é uma mancha no selo da pedra ainda inteira.
(function (B,T) {
'use strict';
if (!T || !B?.CENARIOS?.x01) return;
const { Forma, mist, lim, geo }=B, { PI,sin,cos,min,max,abs,hypot,atan2,round }=Math;
const volta=2*PI, lados=[-1,1], ferro='332937', ouro='d19a50', chama='ffa339', marfim='ecce91',
  telha='b13930', pinho='633023', sombra='454157', cinza='77758a', prata='b2b8c0', luzFria='6fddff';
const ponto=(c,t,u)=>[c.ax+c.dx*t+c.dz*u,c.az+c.dz*t-c.dx*u];
const nivel=(c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
function bloco(F,cor,x,y,z,w,h,d,br=0,m=0) {
  F.em(x,y,z).cor(cor,m,br).caixa(w,h,d,0).sai();
}
function viga(F,cor,a,b,r,br=0) { F.cor(cor,0,br).curva([a,b],r,4); }
function folha(F,cor,x,y,z,r,h) {
  F.em(x,y,z,0,F.S.n()*volta).cor(cor);
  B.KITC.torto(F,r,6,3,.42,h/r); F.sai();
}
function losango(F,c,x,y,z,r,br=0) {
  F.em(x,y,z,0,0,PI/4).cor(c,.17,br).caixa(r,r,.09,0).sai();
}
function cesto(F,frio=false) {
  F.cor(ferro,.36).giro([[.23,-.24],[.46,.05],[.49,.16]],8);
  F.cor(ouro,.44).giro([[.47,.085],[.49,.135]],8);
  F.cor(frio?luzFria:chama,0,2.3).giro([[.41,.16],[.38,.23],[.19,.38]],7);
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,i*PI/2);
    viga(F,ferro,[0,.09,.42],[0,.33,.49],.045); F.sai();
  }
}
// Panos de duas faces. O canal de vento da Forma cresce da haste à bainha.
function pendao(F,w,h,rasgo=false) {
  const cor=rasgo?'4e2554':'b02227';
  viga(F,ouro,[-w*.61,0,0],[w*.61,0,0],.052*w);
  const p=(i,j)=>{
    const x=i/6, ponta=j===3 ? (rasgo?.11+.22*sin(16*x):.32*abs(x-.5)) : 0;
    return [(x-.5)*w,h*(ponta-j/3),j?w*(sin(15*x+j*.75)*.05+j*j*.012):0];
  };
  for(let i=0;i<6;i++) for(let j=0;j<3;j++) {
    const a=p(i,j), b=p(i+1,j), c=p(i+1,j+1),d=p(i,j+1);
    F.o=.3;
    F.cor((i===0||i===5)&&!rasgo?'d65b2b':cor,0,.12);
    F.quad(a,b,c,d); F.quad(a,d,c,b);
  }
  // A insígnia atravessa a dobra do pano e acompanha a mesma rajada.
  F.em(0,-h*.36,.053*w,0,0,PI/4);
  bloco(F,rasgo?'a99ec7':marfim,0,0,0,w*.36,w*.36,.13*w,.36,.17);
  F.sai();
  F.o=0;
}
function lampiao(F,y,k=1) {
  F.em(0,y,0,0,0,0,k);
  F.cor(ferro,.3).giro([[.1,-.48],[.27,-.29],[.28,-.22]],6);
  F.cor('ffbe53',0,3.2).giro([[.24,-.22],[.29,.13]],6);
  F.cor(ferro,.3).giro([[.36,.13],[.09,.36],[.07,.49]],6);
  F.sai();
}
function balista(F) {
  F.cor(ferro).giro([[1.14,0],[.64,.53],[.42,1.32],[.89,1.45]],8);
  F.em(0,1.64,0,.2);
  bloco(F,pinho,0,0,.25,.62,.53,4.74);
  bloco(F,ouro,0,.27,.35,.52,.09,4.17);
  const bracos=[[-3,.27,-.47],[-1.6,.22,-1.34],[0,.16,-1.47],[1.6,.22,-1.34],[3,.27,-.47]];
  F.cor(pinho).curva(bracos,[.1,.24,.29,.24,.1],5);
  F.cor(marfim).curva([bracos[0],[0,.37,2.17],bracos[4]],.041,4);
  viga(F,'945d32',[0,.39,2.27],[0,.39,-2.76],.108);
  F.cor('bdc6cc',.32).curva([[0,.39,-2.72],[0,.39,-3.48]],[.33,.01],4);
  for(const d of lados) bloco(F,ferro,1.55*d,.22,-1.26,.29,.6,.61);
  F.sai();
}
function raiz(F,k) {
  const n=k?3:2;
  F.cor(k?'262336':'413041').curva([[0,-.25,0],[.14,2,0],[-.2,3,.18],[.24,4.87,.26],[.17,6,.14]],[.61,.32,.24,.12,.01],5);
  for(let i=0;i<n;i++) {
    F.em(0,1.42+.85*i,0,0,i*2.7);
    F.cor('332737').curva([[0,0,0],[1,.74,.1],[1.4,1.7,.6],[2.37,2.14,1]],[.28,.19,.096,.004],4);
    viga(F,'332737',[1,.74,.1],[1.9,.53,-.4],[.11,0]);
    viga(F,'332737',[1.39,1.65,.56],[1.2,2.37,.21],[.105,0]); F.sai();
  }
}
// O pórtico de uma ponte ocupa o mesmo vão da cortina do motor. Nos
// cruzamentos da ronda só há pilastras, para enxergar as torres vizinhas.
function arco(F,r,y,h,e,d,c1,c2,n=12) {
  const p=(t,k)=>[cos(t)*(r+k),y+sin(t)*(h+k)];
  for(let j=0;j<n;j++){
    const a=PI*j/n,b=PI*(j+1)/n;
    F.cor(j%2?c1:c2).chapa([p(a,0),p(a,e),p(b,e),p(b,0)],d);
  }
}
function portao(F,d,a,final,arcoAlto) {
  const w=d.meia+.48, frio=a===2, tom=final?'88e6ff':frio?luzFria:chama;
  F.em(d.x,d.y,d.z,0,atan2(d.nx,d.nz));
  for(const l of lados) {
    F.em(l*w,0,0);
    bloco(F,sombra,0,1.78,0,.83,4.52,1.02);
    bloco(F,cinza,0,.41,0,1.01,1.14,1.22);
    bloco(F,ferro,0,3.51,0,1.12,.34,1.33);
    for(const y of [.97,3.38,3.68]) bloco(F,ouro,0,y,0,1.03,.089,1.37,.08,.21);
    bloco(F,ferro,0,2.16,0,.47,2.19,1.1);
    bloco(F,tom,0,2.16,0,.085,1.98,1.15,1.15);
    if(!arcoAlto) { F.em(0,4.23,0,0,0,0,1.27);cesto(F,frio);F.sai(); }
    else {
      F.cor(frio?sombra:telha).giro([[.81,4],[.47,4.42],[.08,5.4]],6);
      F.cor(ouro,.35).giro([[.11,5.28],[.04,5.71]],6);
    }
    F.sai();
  }
  if(arcoAlto) {
    arco(F,w-.24,3.63,1.49,.58,.83,prata,cinza);
    arco(F,w-.34,3.64,1.38,.115,.9,ouro,ouro);
    for(let i=0;i<12;i++) {
      const t=(i+.5)*PI/12;
      bloco(F,tom,cos(t)*w,3.64+sin(t)*1.75,0,.12,.12,.92,1.96);
    }
    F.em(0,5.37,0,0,0,PI/4);
    bloco(F,ferro,0,0,0,.94,.94,1.02);
    bloco(F,ouro,0,0,0,.79,.79,1.08,.21);
    bloco(F,tom,0,0,0,.45,.45,1.18,2); F.sai();
  }
  F.sai();
}


// Casas de enxaimel e chaminés da Faixa de Apoio. Frente em +Z.
function casa(F,cor,perto) {
  const h=F.S.entre(3.12,4.75);
  bloco(F,'c79b71',0,h*.5-1,0,6,h+2,5.4);
  bloco(F,pinho,0,h-.16,0,6.41,.45,5.78);
  F.cor(cor).chapa([[-3.61,h-.12],[0,h+2.93],[3.61,h-.12]],6.27);
  F.cor('daaa77').chapa([[-3,h],[0,h+2.55],[3,h]],6.34);
  bloco(F,pinho,0,h+.94,0,.25,2.69,6.46);
  for(const d of lados) {
    bloco(F,pinho,d*2.83,h*.5,0,.26,h,5.66);
    for(const x of [-1.95,1.95]) {
      janela(F,x,h-.99,d*2.72,perto);
      F.em(d*3,h-1.07,x,0,d*PI/2);janela(F,0,0,0,false);F.sai();
    }
    if(perto){
      F.em(1.55*d,h+1.19,0,0,0,-d*.701);
      bloco(F,pinho,0,0,0,4.32,.28,6.5); F.sai();
    }
  }
  janela(F,0,h+.93,3.25,perto);
  bloco(F,pinho,0,1.17,2.75,1.45,2.48,.19);
  bloco(F,'91543a',0,1.04,2.86,1.08,2.16,.11);
  if(perto) {
    janela(F,-1.94,1.38,2.73,true);
    janela(F,1.94,1.38,2.73,true);
    for(let i=0;i<7;i++) {
      F.em((i-3)*.67,2.31,3.5,.33);
      faixaDaTenda(F,i); F.sai();
    }
    for(const l of lados) viga(F,pinho,[2.2*l,-1,4.2],[2.2*l,2.15,4.2],.127);
  }
  bloco(F,'765047',1.84,h+1.62,-1,.79,2.78,.75);
  bloco(F,'563842',1.84,h+2.96,-1,1,.3,.98);
}
function janela(F,x,y,z,c) {
  bloco(F,pinho,x,y,z,.96,1.28,.16);
  bloco(F,'ffb14c',x,y,z,.74,1.03,.227,F.S.entre(.95,2.04));
  if(c) {
    bloco(F,pinho,x,y,z,.089,1.06,.256);
    bloco(F,pinho,x,y+.13,z,.79,.089,.245);
  }
}
function faixaDaTenda(F,i) {
  bloco(F,i%2?'e5b477':telha,0,0,0,.671,.1,1.73);
}
function mata(F,grande) {
  if(grande){
    F.cor(pinho).giro([[.42,-.7],[.21,4.2]],6);
    folha(F,'375133',0,4,0,2.42,2.77);
    folha(F,'81963f',.6,5.49,0,1.85,1.63);
    folha(F,'a4712d',-1.22,3.31,.69,1.85,1.34);
  } else {
    F.cor('314a3f').giro([[1.48,-.27],[.26,4.18]],6);
    F.cor('638049').giro([[1.23,1.67],[.12,5.89]],6);
  }
}
function agulha(F,y,r) {
  F.em(0,y,0,0,0,0,r);
  F.cor(ferro).giro([[1.14,-.19],[1.28,.09]],9);
  F.cor(telha,0,.11).giro([[1.25,.09],[.86,.8],[.07,2.87]],9);
  F.cor(ouro,.25).giro([[.12,2.72],[.05,3.6]],6);
  F.cor('e2a042',0,.29).tri([0,3.57,0],[.98,3.32,.19],[0,3.07,0]);
  F.tri([0,3.57,0],[0,3.07,0],[.98,3.32,.19]);
  F.sai();
}
function bastiao(F) {
  bloco(F,'c0a082',0,4,0,33,18,16);
  bloco(F,'953029',0,13,0,34,1.55,17);
  for(let i=0;i<9;i++) {
    const x=(i-4)*3.6,z=(i%2)*8-4, r=i===4?4.2:2.06+(i%3)*.48;
    const y=15+(4-abs(i-4))*2.58+(i%3)*2.3;
    F.em(x,y,z);
    F.cor(i===4?'cab193':'9e8f86').giro([[r*1.04,-y+9],[r,0]],9);
    for(let j=0;j<8;j++){
      F.em(0,-2.3,0,0,j*PI/4);
      bloco(F,'ffb352',0,0,r-.09,.53,2.57,.35,1.9); F.sai();
    }
    agulha(F,0,r);F.sai();
  }
}
// Torre redonda de silhueta escalonada. As fendas contornam a câmara
// alta. O fogo no alto continua visível depois do alcance das partículas.
function olho(F,h,r,frio,perto) {
  const cor=frio?'596279':'a89a93', fogo=frio?luzFria:chama;
  F.cor(cor).giro([[r*1.16,-3],[r,h-r*1.74],[r,h-.6*r],[r*1.16,h-.39*r],[r*1.16,h]],12);
  F.cor(sombra).giro([[r*1.02,h-.71*r],[r*1.2,h-.44*r],[r*1.2,h-.37*r]],12);
  F.cor(ouro,.34).giro([[r*1.19,h-.36*r],[r*1.19,h-.29*r]],12);
  F.em(0,h,0,0,0,0,r);
  for(let j=0;j<12;j++) {
    F.em(0,0,0,0,j*PI/6);
    bloco(F,cor,0,.14,1.01,.37,.31,.28);
    bloco(F,ferro,0,-1.04,.966,.21,.57,.06);
    bloco(F,fogo,0,-1.04,.985,.104,.46,.069,2.41);
    if(perto&&j%3===0&&j!==6){
      F.em(0,-1.6,1.12,0,0,0,.88);
      for(const l of lados) bloco(F,ferro,l*.31,0,-.14,.064,.074,.36);
      pendao(F,.79,1.87,frio); F.sai();
    }
    F.sai();
  }
  F.cor(ferro).giro([[.74,0],[.58,.36],[.81,.67]],9);
  F.cor(ouro,.28).giro([[.84,.66],[.87,.73]],9);
  F.cor(fogo,0,3).lofa([[.73,.67],[1.22,.51,.52,.02],[1.87,.17,.18,.3],[2.18,.02,.02,.23]],8);
  F.cor('ffecac',0,3.2).lofa([[.73,.61,.61],[1.2,.31,.31,0,.29],[1.56,.01,.01,-.15,.39]],6);
  F.sai();
}
function cortina(F,x,z,X,Z,y,h,fria=false,vertice=false) {
  const l=hypot(X-x,Z-z),n=max(1,round(l/3.3)),cor=fria?'59576b':'9f9b9a';
  F.em((x+X)/2,y,(z+Z)/2,0,atan2(z-Z,X-x));
  function faixa(tom,centro,altura,d,br=0) {
    if(!vertice)return bloco(F,tom,0,centro,0,l,altura,d,br);
    // Meia-esquadria na ponta inicial do V. As duas alas terminam no plano x.
    // Repetir os cantos como em caixa sem chanfro para conservar o sorteio dos tons.
    const w=l/2,r=d/2,c=r*(z-Z)/(X-x);
    const anel=v=>[[-w-c,v,r],[w,v,r],[w,v,r],[w,v,-r],[w,v,-r],[-w+c,v,-r],[-w+c,v,-r],[-w-c,v,r]];
    F.cor(tom,0,br).pele([anel(centro-altura/2),anel(centro+altura/2)]);
  }
  faixa(cor,h*.5-1,h+2,6.5);
  faixa(sombra,h-.85,.96,7.3);
  faixa(ouro,h-.98,.16,7.49,.17);
  for(let i=0;i<n;i++) {
    const u=l*((i+.5)/n-.5);
    bloco(F,cor,u,h+.37,0,1.75,1.08,6.43);
    if(i%3===1) {
      bloco(F,'69667a',u,h*.5-1,0,1.64,h-1,8.13);
      bloco(F,fria?luzFria:chama,u,h-2.85,0,.23,.91,8.19,.99);
    }
  }
  F.sai();
}
function costelas(F,s) {
  // Grandes arcos de ossos à beira da Mata Cinza, como no corte da Brecha.
  for(let i=0;i<8;i++) {
    const h=(1-.065*i)*s;
    F.em((i-3.5)*s*.38,-.27,cos(i)*.85,0,sin(i)*.14,-.46+.07*i,h);
    for(const l of lados) {
      const p=[[0,0,l*.69],[.06,.69,l*.59],[.12,1.03,l*.41],[.19,1.19,l*.19],[.21,1.17,l*.08]];
      F.cor('cbbba7').curva(p,[.11,.09,.062,.036,.006],6);
    }
    F.sai();
  }
}


// O pavimento conserva o relevo, as poças, as sombras e a onda de limpeza
// do kit. A marchetaria entra no próprio material, inclusive sobre a rampa.
function calcar(q,a) {
  const m=q.piso, material=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'agramar-piso-'+a;
  m.onBeforeCompile=s=>{
    material(s);
    s.uniforms.raioRonda={value:q.s.R*[.42,.51,.54][a]};
    s.fragmentShader='uniform float raioRonda;\n'+s.fragmentShader.replace(
      '#include <normal_fragment_begin>',`
        float faixa=0., filete=0., desgaste=.71+.25*gr+.24*gg;
        float af=.012+min(.12,fw*.58);
        if (!ponte) {
          float r=dO/raioRonda;
          float a=atan(c.x,c.y);
          float junta=abs(fract(a*1.90986)-.5);
          float anel=abs(dO-raioRonda);
          faixa=1.-smoothstep(.37-af,.37+af,anel);
          filete=1.-smoothstep(.053,.054+af,min(abs(anel-.30),abs(anel-.44)));
          float diam=abs(anel)+junta*2.;
          filete+=1.-smoothstep(.15,.16+af,diam);
          filete+=1.-smoothstep(.028,.03+af,abs(dO-raioRonda*.73));
          float raio=abs(asin(sin(6.*a)))*.63662;
          float rosa=.20+raio*.20+pow(abs(cos(2.*a)),12.)*.17;
          filete+=1.-smoothstep(.024,.026+af,abs(dO-raioRonda*rosa));
          filete+=1.-smoothstep(.026,.03+af,abs(dO-raioRonda*.17));
          float p=abs(cos(a*2.));
          faixa+=.54*(1.-smoothstep(.5,.62,r))*(1.-smoothstep(.01,.21,1.-p));
          faixa+=.36*smoothstep(1.47,1.74,r);
          ${!a?`
            filete*=.65;
            faixa*=.62;
          `:a===2?`
            filete*=smoothstep(.18,.52,gg*.58+gr*.4)*.61;
            faixa*=.79;
          `:''}
        }
        diffuseColor.rgb*=1.-min(faixa,1.)*.54;
        vec3 bronze=vec3(${B.rgb(a===2?'b4cddd':'d59a52')});
        diffuseColor.rgb=mix(diffuseColor.rgb,bronze,clamp(filete,0.,1.)*desgaste*.73);
        totalEmissiveRadiance+=bronze*filete*.14;
        ${a===2?`
          float fenda=abs(n2(vW.xz*.27+gg*.34)+gr*.09-.54);
          float rachadura=(1.-smoothstep(.001,.012,fenda))*(1.-limpo);
          diffuseColor.rgb*=mix(.34,1.,smoothstep(0.,.047,fenda));
          totalEmissiveRadiance+=vec3(.07,.43,.64)*rachadura*(.35+.65*gr);
        `:''}
        #include <normal_fragment_begin>`);
  };
}
// Os extremos da ponte seguem as interseções reais das faces.
function ponte(cen,c) {
  const {F,K}=cen.salas[c.a], q=cen.k.a, w=c.meia+.23,r=atan2(c.dx,c.dz),P=cen.P;
  // A ferragem é parte do piso. Não passa pelo recorte de obstáculos entre a câmera e o herói.
  const ferragem=cen.ferragem ||= new Forma();
  const pt=(t,l,h=0)=>{const [x,z]=ponto(c,t,l);return [x,nivel(c,t)+h,z];};
  const corte=(u,k)=>{
    const f=P.salas[k>0?c.a:c.b].f;
    let t=Infinity;
    const [x,z]=ponto(c,k>0?0:c.L,u);
    for(const p of f.pl){
      const v=k*(c.dx*p.nx+c.dz*p.nz);
      if(v>1e-5)t=min(t,(p.d-x*p.nx-z*p.nz)/v);
    }
    return k>0?t:c.L-t;
  };
  const chao=q===0?1:q===1?5:8;
  K.cor(['997257','707888','66647c'][q],r);
  K.o=12+chao;
  // Incorpora ao leito os vértices das duas bocas oblíquas. A cota
  // horizontal do patamar termina 1,2 m depois da interseção central.
  const u=[-w,w];
  for(const j of [c.a,c.b]) for(const [x,z] of P.salas[j].f.pts){
    const v=(x-c.ax)*c.dz-(z-c.az)*c.dx;
    const t=(x-c.ax)*c.dx+(z-c.az)*c.dz;
    if(abs(v)<w&&t>0&&t<c.L)u.push(v);
  }
  u.sort((a,b)=>a-b);
  const t0=c.sa+1.2,t1=c.sb-1.2;
  const travessia=v=>{
    const a=corte(v,1),b=corte(v,-1);
    return [a,max(t0,a),min(b,t1),b].map((t,i)=>{
      const p=pt(t,v); if(i===0)p[1]=c.ya;if(i===3)p[1]=c.yb;
      return p;
    });
  };
  for(let i=1;i<u.length;i++) {
    const a=travessia(u[i-1]),b=travessia(u[i]);
    for(let j=0;j<3;j++) K.quad(a[j],a[j+1],b[j+1],b[j]);
  }
  for(const d of lados) {
    const v=d*w, a=corte(v,1),b=corte(v,-1),n=round((b-a)/3);
    const partes=[a,max(t0,a),min(t1,b),b].filter((t,j,l)=>!j||t>l[j-1]+.0001);
    const altura=q===1?-24:-9.5;
    for(let j=1;j<partes.length;j++) {
      const g=partes[j-1],h=partes[j];
      const ladosPonte=[pt(g,v),pt(h,v),pt(h,v),pt(g,v)];
      ladosPonte[2][1]=ladosPonte[3][1]=altura;
      F.cor(q===1?cinza:'625362');
      F.quad(...(d>0?ladosPonte:ladosPonte.reverse()));
      viga(F,ouro,pt(g,v,-.31),pt(h,v,-.31),.062,.09);
      viga(F,q===0?pinho:ferro,pt(g,v,.24),pt(h,v,.24),q===0?.125:.34);
      viga(F,q===0?pinho:sombra,pt(g,v,.84),pt(h,v,.84),.11);
      if(h-g>2) {
        const dy=nivel(c,h)-nivel(c,g);
        ferragem.em(...pt((g+h)/2,d*(w-.615),-.005),-atan2(dy,h-g),r);
        bloco(ferragem,ouro,0,0,0,.07,.034,hypot(h-g,dy));
        ferragem.sai();
      }
    }
    for(let j=0;j<=n;j++) {
      const t=mist(a,b,j/n);
      if(abs(t-c.sa-1.1)<1.04||abs(t-c.sb+1.1)<1.04)continue;
      F.em(...pt(t,v),0,r);
      const grande=j%3===1;
      bloco(F,q===0?pinho:cinza,0,.31,0,.38,1.57,.42);
      bloco(F,ouro,0,.98,0,.42,.14,.48,.07,.24);
      if(grande){
        lampiao(F,1.48,.93);
        const [x,y,z]=pt(t,v,1.48);
        P.luzes.push({x,y,z,cor:0xffb660,f:q===1?.62:.43,sala:c.a});
        const base=cen.solo-nivel(c,t)-.32;
        bloco(F,q===0?pinho:sombra,0,(base-.15)/2,0,.76,-base-.15,1.04);
        bloco(F,sombra,0,base+.58,0,1.14,1.16,1.32);
        if(q===1) {
          bloco(F,sombra,0,-.58,0,.97,.52,1.24);
          bloco(F,ouro,0,-.84,0,.99,.12,1.27);
        }
      }
      F.sai();
    }
  }
  // Cintas e rebites acompanham a inclinação da rampa.
  for(const t of [t0+1,(t0+t1)/2,t1-1]){
    const a=pt(t-.23,0),b=pt(t+.23,0);
    ferragem.em(...pt(t,0,.013),-atan2(b[1]-a[1],.46),r);
    bloco(ferragem,ferro,0,-.021,0,w*1.93,.074,.34);
    for(const d of lados) {
      bloco(ferragem,ouro,0,.023,d*.128,w*1.91,.024,.049);
      for(const j of [1,2]) bloco(ferragem,ouro,d*j*1.19,.024,0,.085,.039,.085);
    }
    ferragem.sai();
  }
  for(const d of [c.pa,c.pb]) {
    const fim=d.selo||P.salas[d.sala].tipo==='arena';
    portao(F,d,q,fim,fim||d===c.pb||q===0&&c.a===0);
    cen.cortina(d);
  }
}


class Agramar extends B.CENARIOS.x01 {
  constructor(P) {
    super(P);
    const a=P.andar;
    this.solo=[-3.8,-18.7,-6][a];
    Object.assign(this.k,{piso:['ba956f','7e8699','7e7682'][a],metal:ouro,pedra:['988274','9b98a3','797584'][a],tinta:telha});
    Object.assign(this.tema,{
      topo:['172043','060921','18102a'][a],meio:['764970','292d65','794867'][a],
      baixo:['f6a35f','7978ad','db8575'][a],baixoL:['ffb868','be8069','ffc073'][a],
      meioL:['88506b','4b4e8d','ac6567'][a],nev:['96566a','515688','81566a'][a],
      den:[.0051,.0058,.006][a],denL:.0047,bruma:[.014,.015,.024][a],
      luz:['ffd799','bbcafa','ffd6ad'][a],ceu:['b3b9eb','96acf9','91b7df'][a],chao:['754343','5e4146','71536d'][a],
      fl:[2.44,2.27,2.14][a],fh:1.51,dir:[a===2?-.8:.72,.97,.54],
      grade:{exp:[1.18,1.28,1.23][a],sat:1.12},piso:[8,5,5][a],
      lua:[[.49,.16,-.89],[.24,.122,-.98],[-.32,.164,-.91]][a],corLua:['fff2cb','8cc8ff','ffab65'][a],
      negra:a===1?1:0, sol:a===2,tamLua:a===1?.081:.069,est:a===2?.32:.98
    });
    this.cores.uVeia.value.set(...(a===2?[.01,.12,.19,0]:[.085,.026,.009,0]));
    for(const f of P.luzes) {
      f.f*=1.27;if(a===2)f.cor=0x73cdff;
    }
  }
  ceu() {
    super.ceu();
    this.mar.visible=false;
    // Brasa com o trigo ao sul, luz de éter sobre a Mata Cinza ao norte.
    const domo=this.dome.material;
    domo.fragmentShader=domo.fragmentShader.replace('gl_FragColor=vec4(k,1.);',`
      float sul=smoothstep(-.53,.65,d.z);
      float horizonte=1.-smoothstep(.02,.37,abs(h));
      vec3 regioes=mix(vec3(.39,.64,1.),vec3(1.36,.65,.4),sul);
      k=mix(k,k*regioes,horizonte*.86);
      k+=mix(vec3(.03,.013,.1),vec3(.41,.09,.01),sul)*horizonte*horizonte;
      gl_FragColor=vec4(k,1.);`);
  }
  sala(q) {
    const {F,s}=q,a=this.k.a;
    calcar(q,a);
    // Usa o mesmo altar, escada, rampa, chão e baú do resto da campanha.
    // A cópia é só de leitura. Os estados da vela e da saída seguem a sala viva.
    super.sala({...q,s:{...s,props:[]}});
    if(s.saida)this.saida.s=s;
    for(const c of this.chamas) if(c.sala===s.id)c.aoi=s;
    for(const o of s.props) {
      if(o.solto||o.t==='vazio')continue;
      const yaw=atan2(s.cx-o.x,s.cz-o.z);
      F.em(o.x,o.y,o.z,0,yaw);
      if(o.luz) {
        const h=o.luzY;
        F.cor(ferro,.3).giro([[.37,-.06],[.31,.17],[.16,.32],[.12,h-.28],[.25,h-.21]],7);
        F.cor(ouro,.23).giro([[.17,.28],[.2,.39]],7);
        if(a===2) { F.em(0,h,0); cesto(F,true);F.sai(); }
        else {
          lampiao(F,h,1.14);
          viga(F,ouro,[0,h-.32,0],[0,h-.24,0],.24);
        }
      } else if(o.t==='arvore') {
        F.cor(pinho).giro([[.27,0],[.19,2.58]],7);
        F.em(0,2.32,0);pendao(F,1.27,1.52);F.sai();
      } else if(o.t==='lago') {
        F.cor(cinza).giro([[o.r,0],[o.r-.14,.38],[o.r-.39,.54]],12);
        F.em(0,.54,0,0,PI-yaw,0,o.r*.26);balista(F);F.sai();
      } else if(o.t==='coluna') {
        F.cor(sombra).giro([[.58,0],[.52,.39],[.26,.58],[.26,2.61],[.42,2.79]],8);
        F.cor(ouro,.37).giro([[.41,.47],[.39,.61]],8).giro([[.34,2.59],[.37,2.71]],8);
        F.em(0,2.92,0);cesto(F); F.sai();
        this.chamas.push({x:o.x,y:o.y+3.1,z:o.z,e:1.26,k:'brasa'});
      } else if(o.t==='viga') {
        F.cor('484451').lofa([[0,.86,.62],[.4,.7,.54],[2.32,.43,.34,.13],[3.23,.06,.09,.34]],6);
        F.cor(luzFria,0,1).curva([[-.39,.2,.38],[.15,1,.5],[-.12,1.4,.43],[.23,2.42,.19]],[.025,.057,.055,.008],4);
      } else {
        F.em(0,0,0,0,0,0,o.r);
        bloco(F,'834a32',0,.53,0,1.36,1.06,1.22);
        for(const d of lados) {
          bloco(F,ferro,.52*d,.55,0,.11,1.14,1.29);
          viga(F,'b67640',[-.56,.06,.64*d],[.56,1.04,.64*d],.107);
        }
        if(a===1) for(const i of [-1,0,1]){
          viga(F,pinho,[i*.31,1.03,0],[i*.45,2.47,0],.055);
          F.em(i*.45,2.47,0); F.cor(prata,.42).giro([[.12,0],[.01,.52]],4);F.sai();
        }
        F.sai();
      }
      F.sai();
    }
  }
  arestas(s,larg) {
    const F=this.salas[s.id].F,a=this.k.a;
    // Os recortes não atravessam as passagens sorteadas pelo Plano.
    super.arestas(s,.28,e=>{
      F.em(e.cx,s.y,e.cz,0,e.yaw);
      for(const [p,q] of e.tr) {
        const w=q-p, n=max(1,round(w/(a===2?1.74:2.48)));
        F.em((p+q)/2,0,0);
        bloco(F,a===0?'836552':sombra,0,.19,.31,w,.54,.72);
        if(a===0) {
          for(const y of [.54,.89]) bloco(F,pinho,0,y,.29,w,.12,.17);
        } else if(a===1) {
          bloco(F,ouro,0,.491,.31,w,.09,.74,.19,.24);
        }
        for(let i=0;i<n;i++){
          const x=w*((i+.5)/n-.5);
          if(a===0) {
            bloco(F,pinho,x,.69,.32,.23,.95,.24);
            bloco(F,ouro,x,1.03,.32,.25,.09,.26);
            if(i%3===1||n===1){
              const cor=F.S.um(['c89d4c','9b7a3f','b49b55']);
              for(let j=-4;j<=4;j++){
                const r=x+j*.2,z=F.S.entre(.57,1.12),h=F.S.entre(.62,1.3);
                viga(F,cor,[r,-.14,z],[r+.18,h,z+.18],[.079,.026]);
              }
            }
          } else if(a===1) {
            bloco(F,cinza,x,.88,.33,w/n*.69,.72,.69);
            bloco(F,prata,x,1.23,.33,w/n*.71,.15,.78);
            if(i%3===1){
              losango(F,ouro,x,.89,-.04,.27,.4);
              const base=this.solo-s.y-.32;
              bloco(F,sombra,x,(base-.275)/2,.25,1.02,-base-.275,1.24);
              bloco(F,ouro,x,-1.05,.3,1.12,.25,1.41,.12);
            }
          } else {
            const h=F.S.entre(.36,1.06);
            F.em(x,.41,.32,0,0,F.S.entre(-.14,.14));
            F.cor(cinza).caixa(w/n*.87,h,.66,.045,.83);
            F.sai();
            if(i%5===3) viga(F,'382637',[x,.06,.56],[x-.43,1.42,.91],[.14,.04]);
          }
        }
        F.sai();
      }
      F.sai();
    });
  }
  ponte(c) { ponte(this,c); }


  fundo() {
    const a=this.k.a,P=this.P,solo=this.solo,E=P.salas[0],M=P.salas[1],fim=P.salas.at(-1);
    if(this.ferragem) {
      const metal=new T.Mesh(this.ferragem.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.15}));
      metal.receiveShadow=true;
      this.g.add(metal);
      this.ferragem=null;
    }
    const F=new Forma(201+P.semente),S=F.S;
    const x0=E.cx;
    const lado=a===2?(fim.cx>E.cx?-1:1):1;
    const z0=a===0?min(...P.salas.map(s=>s.cz-s.R)) - 26:a===1?M.cz:E.cz+30;
    const dobra=lado*(max(...P.salas.map(s=>s.cx*lado+s.R))+10);
    const linha=x=>z0-abs(x-x0)*(a===0?.126:a===2?.049:0);
    const livres=[];
    const livre=(x,z,r)=>{
      if(a===2&&abs(x-dobra)<r+5&&z>M.cz-43)return false;
      if(abs(z-linha(x))<r+5)return false;
      if(P.formas.some(f=>geo.sd(f,x,z)<r+.4))return false;
      if(livres.some(o=>hypot(x-o.x,z-o.z)<r+o.r))return false;
      livres.push({x,z,r});return true;
    };
    const torre=(x,z,h,r,fria=false,perto=false)=>{
      F.em(x,solo,z);olho(F,h-solo,r,fria,perto);F.sai();
      this.chamas.push({k:'brasa',x,y:h+.74*r,z,e:2*r});
    };
    // As duas alas do V se encontram no Bastião. Na ronda a própria ponte
    // e os bastiões jogáveis constituem o miolo da linha.
    if(a===1) {
      const pontos=P.salas.filter(s=>s.gy===1).sort((l,r)=>l.cx-r.cx);
      for(const d of lados) {
        const u=d===1?pontos.at(-1):pontos[0];
        let x=u.cx,z=u.cz;
        for(let i=0;i<3;i++){
          cortina(F,x,z,x+d*46,z-6,solo,17.32);
          x+=d*46;z-=6;
          torre(x,z,7,4);
        }
        for(const s of [pontos[1],pontos[2],pontos[3]]) {
          if(d===-1)continue;
          const x=s.cx+19,z=s.cz+17;
          cortina(F,s.cx,s.cz,x,z,solo,solo*-1+s.y-.84);
          torre(x,z,7.5,4.69,false,true);
        }
        // Uma torre de guarda no acesso sul.
        const X=M.cx+d*23,Z=M.cz+23;
        if(d===-1){
          cortina(F,M.cx,M.cz,X,Z,solo,solo*-1+M.y-.84);
          torre(X,Z,6.36,4.55,false,true);
        }
        const x2=E.cx+d*28,z2=E.cz+13;
        cortina(F,E.cx,E.cz,x2,z2,solo,17.47);
        F.em(x2,solo,z2);bastiao(F);F.sai();
      }
    } else {
      const h=a===0?21:24;
      for(const d of lados) {
        let x=x0,z=z0;
        for(let i=0;i<6;i++) {
          const X=x0+d*(10+i*44),Z=linha(X);
          cortina(F,x,z,X,Z,solo,h-solo,a===2,i===0);
          torre(X,Z,h+S.entre(3,7),i?4.52:6,false,!i||a===2);
          x=X;z=Z;
        }
      }
      F.em(x0,solo,z0+9);bastiao(F);F.sai();
      if(a===0) {
        // Portão do Aceite e suas duas guaritas voltadas para a estrada.
        F.em(x0,solo,z0+4.2);
        bloco(F,ferro,0,6,0,11,12,1);
        arco(F,5.49,10,4,.89,1.4,marfim,prata);
        for(let i=-4;i<=4;i++) bloco(F,ouro,i*1.02,5,.56,.23,11,.18,.16);
        F.sai();
      } else {
        // Face externa do V. A faixa de glifos permanece intacta sobre a
        // mancha fria. A brecha da ficha é fadiga do selo, sem buraco.
        const x=dobra;
        for(let i=0;i<3;i++){
          const z=linha(x)-i*43;
          cortina(F,x,z,x,z-43,solo,24,true);
          torre(x,z-43,21,5.82,i===1,true);
          for(let j=1;j<=4;j++){
            F.em(x-lado*3.36,4.67,z-j*8,0,-lado*PI/2);
            F.cor('302940').lofa([[-9,4.65,.36],[0,2.7,.41],[6,.52,.39,1.5]],7);
            losango(F,ferro,0,0,.48,2.89);
            losango(F,j===3?'48657b':luzFria,0,0,.58,2.32,.98);
            losango(F,ferro,0,0,.68,1.78);
            losango(F,luzFria,0,0,.77,.76,1.45);
            F.sai();
          }
        }
        // A ossada marca o último vão antes do campo do Estandarte Vivo.
        for(const d of lados) {
          const z=fim.cz-fim.R-21;
          F.em(fim.cx+d*25,solo,z,0,d*.64);
          costelas(F,18);F.sai();
          if(d===-lado) {
            F.em(E.cx+36*d,solo,E.cz-37,0,1.05*d);
            costelas(F,12.5);F.sai();
          }
        }
        const z=fim.cz-fim.R-14;
        for(const d of [-1,0,1]){
          const x=fim.cx+d*11,y=d?19:30;
          viga(F,'322135',[x,solo,z],[x,y,z],[.76,.27]);
          F.em(x,y,z,0,0,0,d?.59:1);
          pendao(F,11,18,true);F.sai();
        }
      }
    }
    // Assentamentos de telha e luzes de janela na vertente meridional.
    if(a!==2) {
      const publico=(x,z,yaw,perto,k)=>{
        if(!livre(x,z,k*4.98))return;
        F.em(x,solo,z,0,yaw,0,k);
        casa(F,S.um([telha,'aa402f','87403a']),perto);F.sai();
      };
      if(a===0) {
        for(const d of lados) for(let i=0;i<5;i++){
          const x=E.cx+d*(i===0?18:12),z=E.cz-7-i*12;
          publico(x,z,-d*1.38,true,1.41);
        }
        for(const s of P.salas) for(let i=0;i<8;i++){
          const t=i*PI/4+.43,r=s.R+8;
          publico(s.cx+r*sin(t),s.cz+r*cos(t),t+PI,true,S.entre(1.04,1.43));
        }
      }
      for(let i=0;i<30;i++){
        const x=S.entre(-179,179),z=a===1?S.entre(z0+20,68):S.entre(z0+11,44);
        publico(x,z,S.n()*PI,false,S.entre(1.21,1.74));
      }
      for(let i=0;i<174;i++){
        const x=S.entre(-184,184),z=S.entre(z0+11,72);
        if(!livre(x,z,2.23))continue;
        F.em(x,solo,z,0,S.n()*PI,0,S.entre(.75,1.74));mata(F,i%3===0);F.sai();
      }
    }
    // Serra, agulhas e Mata Cinza de pé no lado norte.
    for(let i=0;i<(a===0?18:92);i++){
      const x=S.entre(-231,231),z=S.entre(z0-137,z0-13);
      if(!livre(x,z,3.46))continue;
      F.em(x,solo,z,0,S.n()*volta,0,S.entre(.8,2.16));
      raiz(F,i%2);F.sai();
    }
    const zz=min(...P.salas.map(s=>s.cz-s.R))-84;
    // Em dois planos, cada seção atravessa o maciço de norte a sul.
    // A sela entre os contrafortes deixa a Lua Negra inteira à vista na ronda.
    const [lx,,lz]=this.tema.lua;
    const vale=(x,z)=>{
      const dx=min(...[E,M,fim].map(s=>abs(x-s.cx-(z-s.cz)*lx/lz)));
      const k=lim((dx-17)/53,0,1);
      return k*k*(3-2*k);
    };
    for(const longe of [true,false]) {
      const perfil=[],fase=S.entre(0,volta);
      for(let x=-373;x<381;x+=S.entre(3.4,8.8)){
        const z=zz-(longe?79:9)+sin(.074*x+fase)*9+S.entre(-3,3);
        const y=solo-2,face=longe?47:34;
        const delta=sin(.037*x+fase)*9+sin(.084*x+fase)*4+S.entre(-2.4,2.4);
        const teto=(a===1?3:6)-y+S.entre(-2.6,1.5)-(longe?0:6);
        const h=mist(teto,face+delta,vale(x,z)),d=S.entre(31,49),quebra=S.entre(.55,.78);
        perfil.push([[x,y,z-d],[x,y+h*.71,z-10],[x,y+h,z],[x,y+h*S.entre(.83,.98),z+5],
          [x,y+h*quebra,z+d*.23],[x,y+h*S.entre(.22,.46),z+d*.59],[x,y,z+d]]);
      }
      const tons=longe?['55465e','6d5a75','655570','584963','4f435e','423b57']:
        ['302b47','4b415f','514660','40354f','37314b','2d2840'];
      F.pele(perfil,{cores:(j,i)=>[tons[i]||tons[0]]});
    }
    for(let i=0;i<50;i++){
      const x=S.entre(-221,221),z=S.entre(zz,z0-17);
      if(!livre(x,z,8.47))continue;
      const h=S.entre(5,20)*(.43+.57*vale(x,z)), w=S.entre(.15,.73),d=S.entre(-2.7,2.7);
      F.em(x,solo-1,z,0,i);
      F.cor(S.um(['271e38','282336','393043'])).lofa([[0,7,6],[h*.44,4.5,3,d*.48],
        [h*.89,4*w,3*w,d],[h,2*w,1.8*w,d+.76]],6,{e:3});
      F.sai();
    }
    for(let i=0;i<44;i++) {
      const t=(i+.5)*PI/44+PI/2;
      const x=sin(t)*254,z=-80-cos(t)*235;
      F.em(x,solo-3,z);
      B.KITC.torto(F.cor('565344'),46,9,4,.41,S.entre(.49,.86)); F.sai();
    }
    // O pé de cada torre alcança o mesmo chão das casas.
    const rz=34;
    const p=(x,z)=>[x,solo-.14,z];
    for(let x=-425;x<425;x+=rz) for(let z=-527;z<408;z+=rz) {
      const norte=z<linha(x);
      F.cor(norte?S.um(['3f3748','3b3043','493742']):S.um(['756b38','806436','666539']));
      F.quad(p(x,z),p(x,z+rz),p(x+rz,z+rz),p(x+rz,z));
    }
    const m=new T.Mesh(F.geo(),this.materialFundo);
    this.g.add(m);
  }
}
B.CENARIOS.x01=Agramar;
})(window.BT,window.THREE);

