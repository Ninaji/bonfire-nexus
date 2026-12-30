// Tarnubek · O sinal da capitânia
// https://bonfiretales.com.br/mundo/regioes/tarnubek/
// A ladeira, o pátio e o píer partilham um cais com guias de ferro vermelho.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='293341',breu='242031',aco='56717b',cobre='bc6537',bronze='d59a51',risco='efad55',madeira='754331',pinho='975b38',ocre='c78650',cais='bc8358',osso='ffdfaa',ferrugem='983521',vinho='782734',mar='19646c',luz='ffe599',sal='dbd8ba',sinal='84efee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const trabalho=[
 ['balanca','edito','bandeiras','templo','armazem','leilao','pedagio'],
 ['muralha','comboio','cabo','fonte','polia','alfanje','dique'],
 ['ferro','guincho','roldana','estiva','frota']
];
function poligono(p,w=p.w,d=p.d){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([l,n])=>ponto(p,p.t,n*d*.5,l*w*.5));
}
// Separação nos eixos dos dois polígonos. O bordo livre inclui os parapeitos.
function separado(a,b,m=.63){
 for(const q of [a,b])for(let i=0;i<q.length;i++){
  const [x,z]=q[i],[u,v]=q[(i+1)%q.length],dx=z-v,dz=u-x;
  const va=a.map(r=>r[0]*dx+r[1]*dz),vb=b.map(r=>r[0]*dx+r[1]*dz);
  if(max(min(...vb)-max(...va),min(...va)-max(...vb))>m*hypot(dx,dz))return true;
 }
 return false;
}
function livre(P,p,m=.81){
 const A=poligono(p);
 for(const f of P.formas){
   if(hypot(f.cx-p.x,f.cz-p.z)>f.R+p.r+4+m)continue;
   if(!separado(A,f.pts,m))return false;
 }
 for(const q of P.mare.lotes)if(!separado(A,poligono(q),1.97))return false;
 return true;
}
function setores(P,s){
 const pain=[],entrada=P.corr.find(c=>c.b===s.id)||P.corr[0],rumo=yaw(entrada);
 B.Cenario.prototype.arestas.call({P},s,.082,e=>{
  for(const [u,v] of e.tr){
   const l=(u+v)*.5,t=e.yaw,x=e.cx+l*cos(t),z=e.cz-l*sin(t);
   pain.push({x,y:s.y,z,t,w:v-u,rumo:atan2(x-s.cx,z-s.cz),i:e.i});
  }
 });
 const eixo=s.id?atan2(s.fx,s.fz):rumo;
 if(s.saida)for(const v of pain){
   const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-eixo);
   if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
   v.saida={esq:lim((-2.68-base)/dt,-v.w*.5,v.w*.5),dir:lim((2.68-base)/dt,-v.w*.5,v.w*.5)};
 }
 return {pain,eixo,rumo,obra:trabalho[P.andar][s.id],s};
}
function lotes(P,h){
 const a=P.andar,s=h.s,{rumo,pain}=h,arr=P.mare.lotes;
 // O casco aderna sobre o próprio eixo. A reserva inclui a ponta do mastro.
 function agua(k,w,d,raio,deslocamentos,distancias){
  for(const dist of distancias)for(const ang of deslocamentos){
   const t=rumo+ang,x=s.cx+sin(t)*dist,z=s.cz+cos(t)*dist;
   const p={k,x,y:P.mare.nivel,z,t:t+PI,w,d,r:raio,h:4,id:s.id};
   if(livre(P,p,1.91)){
    arr.push(p);
    P.mare[k]=p;
    return p;
   }
  }
  throw Error('Sem enseada em '+[P.semente,a,k]);
 }
 function terra(k,w,d,angulo){
  const nota=v=>3.92*cos(v.rumo-angulo)+1.96*min(1,v.w/w)-.37*abs(sin(v.rumo-v.t));
  const candidatos=pain.filter(v=>!v.saida&&!v.k&&v.w>2).sort((a,b)=>nota(b)-nota(a));
  for(const recuo of [1.09,2.56,4.55,6.27,10.32,14.62,18,24])for(const v of candidatos){
    for(const l of [0,-1,1,-2.2,2.2,-3.6,3.6]){
     if(abs(l)>v.w*.44)continue;
     const [x,z]=ponto(v,v.t,recuo+d*.5,l);
     const p={k,x,y:s.y,z,t:v.t+PI,w,d,h:.5,r:hypot(w,d)*.5,id:s.id,recuo,l};
     if(!livre(P,p,.78))continue;
     if(k==='fortaleza'&&!retaguarda(P,p))continue;
     Object.assign(v,{k,lote:p});arr.push(p);P.mare[k]=p;return;
    }
  }
  throw Error('Faltou lote seco em '+[P.semente,a,k]);
 }
 if(!a&&!s.id)terra('alfandega',16.6,8.6,rumo-.85);
 if(a===1&&s.id===1||a===2&&s.tipo==='arena'){
   const espelho=P.corr.filter(c=>c.a===s.id).reduce((n,c)=>n+(c.dx*cos(rumo)-c.dz*sin(rumo)),0)>0?-1:1;
   const op=([.537,.368,.767,.192,.881,1.079,1.346,1.628,1.896,2.108,2.471,2.8].flatMap(x=>[espelho*x,-espelho*x]));
   const navio=agua('capitania',36.3,18.52,20.5,op,a===1?[49,45,51,40,56,60,73,83,94]:[57,61,66,71,76,83,91]);
   if(a===1)terra('fortaleza',24.68,10.78,rumo+(sin(navio.t-rumo)>0?1:-1)*.85);
   const lado=sin(navio.t-rumo)>0?1:-1;
   agua('torre',17.6,17.6,12.5,[.42,.65,.9,.15,1.1,1.37,1.59,1.9,2.1,2.4,2.9].flatMap(x=>[lado*x,-lado*x]),[51,61,73,89,98,119]);
 }else if(!a&&s.id===1){
   agua('torre',17.6,17.6,12.5,[.44,.68,.89,.17,1.09,1.4,1.86,2.1].flatMap(x=>[x,-x]),[62,76,88,99,120]);
 }
}
function repartir(P,h){
 const {s,pain,eixo,rumo,obra}=h;
 const reservar=(tipo,rumoLocal,largura,profundidade)=>{
  const prioridade=v=>cos(rumoLocal-v.rumo)*2.7+.32*min(10,v.w);
  const opcoes=pain.filter(v=>!v.k&&!v.modelo&&!v.saida&&v.w>=largura+.42).sort((a,b)=>prioridade(b)-prioridade(a));
  for(const v of opcoes){
   const [x,z]=ponto(v,v.t,profundidade*.5+1.06),p={k:tipo,x,y:s.y,z,t:v.t+PI,w:largura,d:profundidade,id:s.id,r:hypot(largura,profundidade)*.5};
   if(!livre(P,p,.49))continue;
   const n=P.mare.capitania;
   if(n&&n.id===s.id&&cos(v.rumo-n.t)<-.62)continue;
   v.modelo=tipo;v.banca=p;P.mare.lotes.push(p);return v;
  }
 };
 h.frente=reservar(obra,rumo+(s.id%2?.83:-.74),7.1,4.52);
 if(s.R>14)reservar(P.andar===2?'cabrestante':'fardos',eixo-1.74,5.17,3.66);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'bastiao':'sombrinha',rumo+1.25,6.32,3.6);
}

// A estrada de suprimentos tem sua própria reserva. A praça e a entrada
// do túnel nunca acabam dentro de outra praça nem no meio de uma ponte.
function retaguarda(P,f){
 for(const d of [38,32,26,21,17,14])for(const w of [20,16,12]){
   const [x,z]=ponto(f,f.t,-(f.d+d)*.5-2.001);
   const p={k:'estrada',x,y:f.y,z,t:f.t,w,d,id:f.id,r:hypot(w,d)*.5};
   if(!livre(P,p,.423))continue;
   P.mare.lotes.push(p);
   P.mare.estrada=p;
   return true;
 }
 return false;
}

// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P){
  const nivel=min(...P.salas.map(s=>s.y))-[7.45,2.316,1.838][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const porto=P.mare={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  for(const h of porto.salas)lotes(P,h);
  for(const h of porto.salas)repartir(P,h);
  for(const s of P.salas){
    const h=porto.salas[s.id];
    const ang=h.pain.find(v=>v.modelo)?.rumo??h.frente?.rumo??h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const opcoes=(p,r,t,g,vivo,ajuste=0)=>{
      // O herói tem 90 cm de diâmetro. A folga do parapeito continua livre
      // inclusive com as cargas intactas e a luz na base do poste.
      // As cargas reservam 54,5 cm na escolha de lugar, com 45 cm de colisão.
      g=max(g,vivo?1.31+p.r-r:1.31);
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(2.971,max(3.19,s.R*.42)-.67*ajuste))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<max(1.117+r,c.w+r+.66-ajuste*.264)))return;
      const q={x,z,r,t};
      if(anteriores.some(o=>metros(q,o)<o.r+1.31+(vivo?p.r:r)))return;
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo){
        q.passo={x:x-1.32*u,z:z-1.32*v};
        if(s.id&&s.aoi&&metros(q.passo,s.aoi)<(s.aoi.fonte?2.269:1.627))return;
      }
      // O corpo de 90 cm precisa passar entre quaisquer
      // dois objetos fixos, incluindo os guinchos e os lampiões.
      q.luz=!!p.luz;
      q.fixo=!vivo;
      if(pos.some(b=>{
        
        const distancia=metros(q,b);
        return distancia<r+b.r+1.31||
          q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
          q.luz&&b.luz&&distancia<3.76;
      }))return;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
       for(const g of (ajuste>=3?[1.31,1.677,2.22,2.713,3.224,3.82,4.42,4.89,5.44,6.05,6.643,7.421]:vivo?[borda,1.81,3.21,4.71,6.82,8.33]:p.luz?[.337,2.411,3.367,5.11,6.83]:[borda,1.81,3.38,4.5,6.02,7.11])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'viveiro');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.106+.073*sin(s.id*2.14),-1.537,2.824,1.933][r];
      const d=[.36,1.687,.81][j]+.183*(1+sin(2.7*i));
      assentar(p,p.r,a+lado*[0,.729,1.739][j]/s.R,h.obra,d);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries())assentar(p,p.t==='arvore'?.5:p.r,
      ang+(s.id%2?1:-1)*[.538,-1.867,2.155][floor(i/2)%3]+(i%2===0?.106:-.123),h.obra,[2.778,.497,1.996][i%3]);
  }
}
// Utensílios de carga e pesagem na rota do Sul.
const linho='fbeacc',marfim='ffe3af';
function pano(F,w,y,base,prof,cor,faixa,dist=.37){
  const n=max(4,2*round(w*.59)),L=w/n;
  const pt=(i,t)=>[i*L-w*.5,y-.46*t-.343*sin(t*PI)-.21*sin(i*PI/n),base+t*prof];
  for(let i=0;i<n;i++){
    F.cor(i===0||i===n-1?faixa:cor);
    for(let j=0;j<4;j++){
      const p=[pt(i,j/4),pt(i,(j+1)/4),pt(i+1,(j+1)/4),pt(i+1,j/4)];
      F.quad(...p);F.quad(...p.reverse());
    }
    const a=pt(i,1),b=pt(i+1,1);
    const P=[a,b,[b[0],b[1]-dist*.58,b[2]+.038],[(a[0]+b[0])*.5,(a[1]+b[1])*.5-dist*.637,b[2]+.072],[a[0],a[1]-dist*.58,a[2]+.038]];
    for(let j=1;j<4;j++)F.tri(P[0],P[j+1],P[j]);
  }
  for(const t of [0,1]){
    const p=[];
    for(let i=0;i<=n;i++)p.push(pt(i,t));
    F.cor(madeira).curva(p,.067,5);
  }
  for(const d of D){
    const x=d*w*.5;
    pau(F,madeira,[x,y-.46,base+prof],[x,y-1.83,base],.094,5);
  }
}
function saco(F,x,y,z,e=1,cor='cc9358'){
  F.em(x,y,z,0,0,0,e);
  F.cor(cor).lofa([[-.034,.491],[.29,.63],[.861,.566],[1.17,.312],[1.28,.137],[1.46,.331]],8);
  F.cor('794130').lofa([[1.19,.242],[1.27,.236]],7);
  F.cor('63433a').lofa([[1.422,.199],[1.484,.228]],7);
  F.sai();
}
function tonel(F,x,y,z,k=1,cor='8a502d'){
  F.em(x,y,z,0,0,0,k);
  F.cor(cor).lofa([[0,.722],[.991,.832],[1.92,.722]],10);
  for(const j of [0,1,2]){
    const h=.126+.808*j,r=j===1?.872:.781;
    F.cor('434050',.29).lofa([[h,r],[h+.125,r]],10,{t1:0,t0:0});
  }
  F.cor('bc8353').lofa([[1.914,.649],[1.947,.649]],10);
  F.sai();
}
function caixa(F,x,y,z,k,cor='9b5c38'){
  F.em(x,y,z,0,0,0,k);
  bloco(F,cor,0,.675,0,1.51,1.35,1.507);
  for(const v of D){
    bloco(F,'693e32',0,.68+v*.562,.769,1.58,.16,.088);
    bloco(F,'b6804e',v*.658,.69,0,.18,1.404,1.545);
  }
  pau(F,'543031',[-.624,.146,.808],[.65,1.2,.808],.091,4);
  F.sai();
}
function mesa(F,w,y,z,d,c,altura=.172){
  const x=w*.5-.245;
  bloco(F,c,0,y-altura*.5,z,w,altura,d);
  for(const v of D)for(const q of D)
    bloco(F,madeira,v*x,y*.5-.086,z+q*(d*.5-.151),.205,y-.116,.198);
  bloco(F,madeira,0,y*.27,z,w-.34,.163,.156);
  for(const v of D)bloco(F,madeira,x*v,y*.27,z,.153,.143,d-.19);
}
function ordem(F,x,y,z,t=0,k=1){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'efca87',0,.062,0,.916,.146,.694);
  bloco(F,linho,0,.149,0,.903,.052,.725);
  bloco(F,'96392e',.147,.176,0,.138,.017,.739);
  F.em(.15,.188,.22);
  F.cor('b72d27',.141,.232).lofa([[-.017,.134],[.052,.119]],8);
  F.sai().sai();
}
function balanca(F){
  bloco(F,aco,0,.094,0,.792,.234,.734);
  bloco(F,cobre,0,1.086,0,.184,2.1,.19);
  const y=2.16;
  pau(F,aco,[-1.29,y-.147,0],[1.29,y+.147,0],.096,6);
  F.em(0,y,.031,PI/2).cor(luz,.24,.112).lofa([[-.16,.194],[.186,.194]],8);F.sai();
  for(const d of D){
    const x=d*1.19,b=y+.13*d;
    for(const r of [-1,0,1]){
      const a=r*TAU/3;
      pau(F,linho,[x,b,0],[x+.513*sin(a),b-1.183,.513*cos(a)],.031);
    }
    F.em(x,b-1.298,0).cor('d6984b',.44).lofa([[-.08,.176],[.092,.567],[.174,.577]],10);
    if(d<0)F.cor('483638').lofa([[.16,.287],[.53,.21],[.574,.253]],6);
    else for(const r of D)F.em(.21*r,.348,0).cor(r>0?'eaa135':'9bc546').bola(.242,.203,.196,7,4).sai();
    F.sai();
  }
}
function anfora(F,x,y,z,r,tom){
  F.em(x,y,z,0,0,0,r);
  F.cor(tom).lofa([[-.04,.39],[.77,.665],[1.105,.582],[1.318,.258],[1.568,.242]],9,{t1:0});
  F.cor(marfim).lofa([[.835,.657],[.958,.631]],9,{t0:0,t1:0});
  F.cor('e7954a').lofa([[1.479,.253],[1.604,.332],[1.636,.251],[1.519,.201]],9,{t0:0,t1:0});
  F.cor('301b26').lofa([[1.511,.213],[1.588,.246]],9);
  for(const d of D)F.cor(tom).curva([[.18*d,1.428,0],[.624*d,1.42,0],[.605*d,1.212,0],[.517*d,1.016,0]],.066,4);
  F.sai();
}
function pisoDaEscada(cen,s,K,pad,cor,base,superior){
  cen.poligono(K,s.f,s.y,cor,pad);
  const p=s.plat[0],n=14,step=p.h/n;
  K.o=5;
  let A=geo.afasta(p.f,p.rampa),antes=s.y;
  for(let i=0;i<n;i++){
    const B=geo.afasta(p.f,p.rampa*(1-(i+1)/n)),h=s.y+step*(i+.5);
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length,a=A[j],b=A[k],c=B[k],d=B[j];
      const P=(a,y)=>[a[0],y,a[1]];
      K.cor(i%2?'90674d':'8b634b').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(base).quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
    }
    antes=h;A=B;
  }
  cen.poligono(K,p.f,antes,superior,7);
}
// A face inteira de uma parede, inclusive sua mobília, abre para a câmera
// quando esta cruza o plano. A fachada continua intacta no enquadramento oposto.
function recorte(cen,s,F,w,fn){
  const ini=F.p.length/3;
  fn();
  const a=sin(w.t),b=cos(w.t);
  cen.cortes[s.id].push({ini,fim:F.p.length/3,plano:[a,b,w.x*a+w.z*b]});
}
function preparar(cen,q){
  const a=cen.P.andar,m=q.solido,ant=m.onBeforeCompile;
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'forte-leste-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.061; float tre=');
    s.fragmentShader='varying vec3 vFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 N=vFace.xy;
      float pg=dot(cameraPosition.xz,N)-vFace.z;
      float pf=dot(uFoco.xz,N)-vFace.z;
      if(dot(N,N)>.75&&uFoco.w>0.&&pf<.4&&pg>-.38&&distance(vW.xz,uFoco.xz)<16.)discard;
      if(vAux.x>8.){
        vec2 X=vec2(dot(vW.xz,vec2(N.y,-N.x)),vW.y);
        float dx=vAux.x<9.5?1.59:1.12;
        vec2 tex=X/vec2(dx,.66*dx);tex.x+=.47*mod(floor(tex.y),2.);
        vec2 f=abs(fract(tex)-.5); float ve=max(f.x,f.y);
        vec2 ix=floor(tex);float r=fract(17.31*fract(ix.x*.45712+ix.y*.6951));
        float luz=.884+.26*r+.077*sin(dot(X,vec2(1.31,3.72)));
        float g=1.-smoothstep(.018,.097,fwidth(ve));
        luz*=1.-g*.46*smoothstep(.457,.5,ve);
        diffuseColor.rgb*=luz;
      }`);
  };
  const piso=q.piso,pigmento=piso.onBeforeCompile;
  piso.customProgramCacheKey=()=>'cais-tarnubek-'+a;
  piso.onBeforeCompile=function(s){
    pigmento.call(this,s);
    s.fragmentShader=s.fragmentShader.replace('// veias da bruma',`
      float veio=f2(vec2(q.x*.637,q.y*.072)+.19*gr);
      float salitre=smoothstep(.616,.793,veio+.083*gg)*(1.-.421*jun);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.663,.475,.25),salitre*.226);
      if(!ponte){
        float guia=1.-smoothstep(.026,.074,abs(length(c)-4.8));
        float ferro=guia*.158*smoothstep(.175,.55,gr);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.618,.228,.113),ferro);
      }
      // veias da bruma`);
  };
}
// Postes de amarração, freios e roldanas. Toda base alcança o raio de colisão.
function lampiao(F,x,y,z,k,c=luz){
 F.em(x,y,z,0,0,0,k);
 F.cor(ferro,.39).lofa([[-.487,.105],[-.381,.232],[-.283,.251],[-.227,.168]],8);
 F.cor(c,.19,1.47).lofa([[-.242,.185],[-.077,.233],[.212,.198],[.252,.114]],8);
 F.cor(cobre,.36).lofa([[.195,.23],[.242,.263],[.326,.11],[.377,.085]],8);
 for(const d of D)for(const e of D)bloqueio(d*.155,e*.155);
 function bloqueio(x,z){bloco(F,ferro,x,-.014,z,.029,.51,.029)}
 F.sai();
}
function rodete(F,x,y,z,r,blocoCentral=true){
 F.em(x,y,z,PI*.5,0,0,r);
 aro(F,ferrugem,0,0,0,.913,.095,14);
 aro(F,bronze,0,.057,0,.82,.042,14);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  pau(F,pinho,[0,0,0],[.856*cos(a),0,.856*sin(a)],.073);
 }
 if(blocoCentral)F.cor(aco,.4).lofa([[-.186,.18],[.197,.189],[.215,.118]],8);
 F.sai();
}
function guincho(F,x,y,z,k){
 F.em(x,y,z,0,0,0,k);
 bloco(F,ferro,0,.15,0,1.64,.3,1.14);
 for(const d of D){
   F.em(.574*d,0,0,0,PI*.5);
   F.cor(cobre,.23).chapa([[-.465,.195],[.465,.195],[.185,1.01],[-.181,1.01]],.136);
   F.sai();
 }
 F.em(0,.73,0,0,0,PI*.5);
 F.cor(aco,.26).lofa([[-.71,.129],[-.49,.153],[-.47,.417],[.47,.417],[.49,.153],[.71,.129]],10);
 for(let j=0;j<7;j++)aro(F,'c3996a',0,-.379+.123*j,0,.44,.063,10);
 F.sai();
 F.em(.747,.735,0,0,PI*.5);
 rodete(F,0,0,0,.434);
 bloco(F,osso,.281,.277,.149,.088,.088,.26);
 F.sai().sai();
}
function amarra(F,k,esc=1){
 F.em(0,0,0,0,0,0,esc);
 F.cor(ferro,.23).lofa([[-.132,.444],[.187,.497],[.245,.319],[.947,.25],[.95,.446],[1.113,.412]],9);
 for(const y of [.378,.49,.604])aro(F,'c6a477',0,y,0,.315,.065,9);
 F.cor(k?cobre:bronze,.28).lofa([[1.086,.435],[1.171,.373]],9);
 F.sai();
}
function base(F,r,cor){
 const n=r>2?32:12;
 F.cor(cor,.17).lofa([[-.061,r*.913],[.113,r],[.187,r*.989],[.235,r*.873]],n,{t0:0});
 F.cor(bronze,.37).lofa([[.073,r*.973],[.14,r*.998],[.168,r*.981]],n,{t0:0,t1:0});
}
function tanque(F,r){
 F.cor('693d30').lofa([[.18,r-.29],[.656,r-.24],[.711,r-.366],[.691,r-.59],[.37,r-.617]],28,{t0:0,t1:0});
 F.cor(aco,.22).lofa([[.551,r-.184],[.612,r-.153],[.729,r-.247],[.744,r-.473]],28,{t0:0,t1:0});
 F.cor('297b82',.18,.092).lofa([[.462,r-.377],[.567,r-.399]],28,{t0:0});
 const x=.615*r;
 for(const d of D){
  F.em(x*d,.147,0);
  F.cor('774235').lofa([[.05,.253],[1.27,.227]],7);
  F.cor(ferro,.53).lofa([[.83,.279],[1.13,.297]],7);
  F.sai();
 }
 bloco(F,ferro,0,1.418,0,x*2+.6,.267,.374);
 for(let i=0;i<3;i++){
   const t=.61+i*.53,x=.434*r*sin(i*3.1)+i-.88;
   F.em(x,.58,.5+i*.27,0,t);
   F.cor('e9debf').lofa([[-.07,.49],[.168,.421],[.227,.016]],6);
   F.sai();
 }
 rodete(F,0,1.386,.229,.83);
 pau(F,bronze,[-x,.616,0],[-x,1.25,.021],.086);
}
function mobilia(cen,s,F){
 if(!s.id){
  F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
  base(F,.8,ferro);caixa(F,0,.214,0,.664);
  ordem(F,0,1.143,0,-.24,.76);F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)portal(cen,s,F);
 let j=0;
 for(const p of s.props){
   if(p.solto)continue;
   const i=F.p.length,r=p.t==='arvore'?.5:p.r;
   F.em(p.x,p.y,p.z,0,p.rot);
   base(F,r,p.luz?ferro:p.t==='lago'?'5a4c43':madeira);
   if(p.luz){
     const t=p.luzY;
     F.cor(ferro,.43).lofa([[.175,r*.58],[.349,r*.61],[.405,.084],[t-.245,.086]],7,{t0:0});
     F.cor(bronze,.37).lofa([[t*.57,.109],[t*.67,.113]],7);
     lampiao(F,0,t,0,p.luzY<1.2?.84:1,cen.k.luz);
   }else if(p.t==='lago')tanque(F,r);
   else{
    const q=j++%3;
    F.em(0,.217,0);
    if(p.t==='viga'||p.t==='biombo'){
     if(!q)guincho(F,0,0,0,.962);
     else if(q===1)tonel(F,0,0,0,.861,'864729');
     else {caixa(F,0,0,0,.72,'976447');ordem(F,0,1,0,.09,.886);}
    }else if(p.t==='suporte')q===1?saco(F,0,0,0,1.04):anfora(F,0,0,0,.934,'b05033');
    else if(p.t==='pedra')caixa(F,0,0,0,min(.887,r*.817),'955536');
    else if(!q)amarra(F,q,.914);
    else if(q===1)tonel(F,0,.007,0,r*1.05);
    else saco(F,0,0,0,min(.856,r*1.403),'d9b079');
    F.sai();
   }
   F.sai();caber(F,p,i);
 }
}
function portal(cen,s,F){
 const a=cen.P.andar,{x,z}=s.saida;
 F.em(x,cen.P.altura(x,z)-.119,z,0,atan2(s.fx,s.fz)+PI);
 for(const d of D){
  const u=d*2.94;
  bloco(F,a?ferro:madeira,u,2.876,0,.827,6.08,1.22);
  for(const j of [0,1,2])bloco(F,a?ferrugem:aco,u,j*2.61+.305,0,1.037,.451,1.394);
  pau(F,cobre,[u,3.51,.29],[d*1.43,5.29,.285],.225,6);
  lampiao(F,u,3.125,.823,1.18,a?sinal:luz);
  pau(F,ferro,[u,4.49,-.17],[u,7.477,-.17],.138,8);
 }
 bloco(F,ferro,0,5.654,0,7.13,.63,1.54);
 bloco(F,cobre,0,6.023,0,7.445,.211,1.753);
 if(a){
   rodete(F,0,6.037,.789,1.299);
   for(const d of D)rodete(F,d*1.907,6.527,.72,.724);
 }else{
   F.em(0,5.317,.995,0,0,0,.974);balanca(F);F.sai();
 }
 F.sai();saida(cen,s,a?0x91ffe9:0xffac61);
}
function corredor(cen,c,i){
  const a=cen.P.andar,w=c.meia+.074,sa=cen.P.salas[c.a],sb=cen.P.salas[c.b];
  const {F,K}=cen.salas[c.a],t=yaw(c);
  const lado=(s,l,dir)=>{
    let q=1e4;
    const [x,z]=centro(c,dir>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*dir;
      if(k>.0001)q=min(q,(f.d-f.nx*x-f.nz*z)/k);
    }
    return dir>0?q:c.L-q;
  };
  const pontos=[-w,w];
  for(const s of [sa,sb])for(const [x,z] of s.f.pts){
    const l=(x-c.ax)*c.dz-(z-c.az)*c.dx;
    if(abs(l)<w-.001)pontos.push(l);
  }
  pontos.sort((a,b)=>a-b);
  const faixas=l=>{
    const p=lado(sa,l,1),q=lado(sb,l,-1);
    const m=max(p,c.sa+1.2),n=min(q,c.sb-1.2);
    return [[p,c.ya],[m,c.ya],[n,c.yb],[q,c.yb]].map(([u,y])=>{
      const [x,z]=centro(c,u,l);return [x,y,z];
    });
  };
  K.cor(pisos[a],t);K.o=12+[5,2,2][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('523536').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// As bitolas do minério atravessam cada junta em continuidade com o piso.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};
  const ini=max(c.sa+.42,lado(sa,-w,1),lado(sa,w,1)),fim=min(c.sb-.42,lado(sb,-w,-1),lado(sb,w,-1));
  const n=max(2,ceil((fim-ini)/(a===2?5.2:4.66)));
  const pista=a===2||!a&&i===0||a===1&&i>0;
  function trilho(p,q){
    const dx=q[0]-p[0],dz=q[2]-p[2],dy=q[1]-p[1],dist=hypot(dx,dz);
    if(dist<.012)return;
    const u=atan2(dx,dz),v=-atan2(dy,dist),h=hypot(dist,dy);
    F.em((q[0]+p[0])*.5,(q[1]+p[1])*.5,(q[2]+p[2])*.5,v,u);
    bloco(F,'813529',0,.019,0,.179,.077,h);
    bloco(F,'b08c73',0,.073,0,.114,.031,h);
    F.sai();
  }
  if(pista)for(const e of D){
    const x=e*1.16,z=faixas(x);
    for(let j=0;j<3;j++)trilho(z[j],z[j+1]);
  }
  if(pista)for(const dir of D){
    const S=dir===1?sa:sb;
    const fim=dir===1?max(S.R*.482,c.sa-5.78):min(c.L-S.R*.482,c.sb+5.78);
    const ponta=(dir>0?min:max)(...D.map(d=>lado(S,d*1.16,dir)));
    const v=dir>0?min(fim,ponta-1.346):max(fim,ponta+1.346);
    for(const d of D){
      const p=pt(d*1.16,v),q=pt(d*1.16,lado(S,d*1.16,dir));
      p[1]=q[1]=S.y;
      trilho(p,q);
    }
    const [x,z]=centro(c,v);
    F.em(x,S.y,z,0,t);
    bloco(F,ferro,0,.036,0,3.041,.061,.557);
    for(const d of D){
      bloco(F,cobre,d*1.16,.064,0,.232,.096,.443);
      bloco(F,ferro,d*1.16,.126,0,.112,.047,.099);
    }
    F.sai();
  }
  if(pista)for(let u=ini+.38;u<fim;u+=1.42){
    F.em(...pt(0,u,.002),-atan2(cota(c,u+.19)-cota(c,u-.19),.38),t);
    bloco(F,madeira,0,-.003,0,3.154,.028,.279);
    F.sai();
  }
  if(pista)for(let u=ini+.38;u<fim;u+=1.42){
    for(const e of D){
      F.em(...pt(e*1.16,u,-.005),0,t);
      bloco(F,aco,0,0,0,.53,.056,.226);
      for(const v of D)bloco(F,ferro,v*.193,.04,0,.058,.058,.074);
      F.sai();
    }
  }
  for(const d of D){
    const J=faixas(w*d),R=[J[0],...Array.from({length:n+1},(_,j)=>pt((w+.26)*d,mist(ini,fim,j/n))),J[3]];
    for(let j=0;j<R.length;j++){
      const p=R[j],h=(r,y)=>[r[0],r[1]+y,r[2]];
      if(j){
        const q=R[j-1],l=hypot(p[0]-q[0],p[2]-q[2]);
        if(l>.04){
          const m=[p,q,h(q,-.68),h(p,-.68)];
          F.cor(madeira).quad(...m);F.quad(...m.reverse());
          pau(F,a===1?ferro:ferrugem,h(q,-.35),h(p,-.35),.31,5);
          pau(F,a===2?bronze:pinho,h(q,1.037),h(p,1.037),.11,6);
          if(!a)pau(F,'a55c3e',h(q,.47),h(p,.47),.36,4);
          else if(a===1){
            pau(F,ferro,h(q,.34),h(p,.85),.071,5);
            pau(F,ferro,h(q,.85),h(p,.34),.071,5);
          }else cabo(F,h(q,.72),h(p,.72),min(.253,l*.048),.06,'c89969');
        }
      }
      if(!j||j===R.length-1)continue;
      const ponta=j===1||j===n+1,s=j===1?sa:sb,u=mist(ini,fim,(j-1)/n);
      const luzLivre=!ponta||!s.props.some(v=>!v.solto&&v.luz&&hypot(v.x-p[0],v.z-p[2])<3.51);
      F.em(...p,0,t);
      const esp=ponta?.54:.34;
      bloco(F,a===1?'864542':ferro,0,.24,0,esp,2.06,esp);
      for(const y of [1.187,-.14])bloco(F,bronze,0,y,0,esp+.08,.108,esp+.089);
      if(luzLivre&&(ponta||j===1+round(n/2)))lampiao(F,0,1.69,0,.85,a?'92e5ed':'ffca73');
      F.sai();
      if(d<0||j%2&&!ponta)continue;
      const G=p[1]-cen.nivel+1.3;
      F.em(...pt(0,u),0,t);
      bloco(F,ferro,0,-.61,0,w*2+1.15,.42,.49);
      for(const e of D){
        const x=(w-.44)*e;
        bloco(F,a?'663e31':'aa6948',x,-G*.5-.41,0,.82,G,.89);
        for(const y of [-.94,-2.16])bloco(F,aco,x,y,0,.95,.24,1.05);
        pau(F,ferro,[x,-3.23,0],[.33*e,-.67,0],.19,5);
      }
      F.sai();
    }
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// Entre a ladeira e o mar, os patamares assentam na escarpa. O píer fica sobre estacas.
function apoio(cen,s,F){
 const a=cen.P.andar;
 const anel=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
 let inf=anel(0,-.012);
 for(const [d,h,cor] of [[.13,-.17,a===2?madeira:ocre],[.14,-.49,ferro],[.17,-.537,cobre],[.115,-.99,a===2?ferro:'70483c'],...a===2?[]:[[.118,-2.46,'a26343'],[.216,-2.6,'573e36'],[.237,-2.86,'875549'],[.41,-20,'653e33']]]){
  const prox=anel(d,h);
  for(let j=0;j<inf.length;j++){
   const i=(j+1)%inf.length,Q=[inf[j],inf[i],prox[i],prox[j]];
   if((inf[i][2]-inf[j][2])*(prox[i][0]-inf[j][0])<(inf[i][0]-inf[j][0])*(prox[i][2]-inf[j][2]))Q.reverse();
   F.cor(cor).quad(...Q);
  }
  inf=prox;
 }
}
function trilhosDeBordo(F,a,x,w,baixo=false){
 if(w<.05)return;
 const hm=baixo?.59:a===1?1.28:.904;
 F.em(x,0,-.232);
 if(a!==2)bloco(F,a?'714342':'a25e42',0,hm*.43,0,w+.092,hm+.084,.446);
 else{
  bloco(F,madeira,0,.08,0,w+.074,.257,.34);
  bloco(F,ferro,0,.49,0,w+.074,.106,.102);
 }
 bloco(F,a===2?cobre:'ce8752',0,hm-.011,0,w+.094,.156,.531);
 const n=max(1,round(w/3.88));
 for(let i=0;i<=n;i++){
   const v=w*(i/n-.5);
   bloco(F,a===2?ferro:a?'663939':'75483c',v,hm*.51,0,.368,hm+.343,.53);
   bloco(F,a===1?bronze:aco,v,hm+.16,0,.434,.114,.587);
   if(a!==2&&i<n&&w>2.51)bloco(F,a?cobre:'804434',v+w/(2*n),hm*.52,.234,w/n-.416,.157,.089);
 }
 F.sai();
}
function peitoril(cen,s,F,v){
 const a=cen.P.andar,W=v.w*.5;
 F.em(v.x,v.y,v.z,0,v.t+PI);
 if(v.saida){
  for(const [u,r] of [[-W,v.saida.esq],[v.saida.dir,W]])if(r>u)trilhosDeBordo(F,a,(r+u)*.5,r-u);
 }else{
   const p=cen.P.mare.capitania,marcado=p&&s.id===p.id&&cos(v.rumo-p.t)<-.635;
   if(marcado&&v.w>4.5){
     const b=min(v.w*.33,4.72);
     // Cargueiros atracam rente ao cais. O dormente acompanha o limite físico.
     bloco(F,madeira,0,.089,-.226,b*2+.022,.221,.423);
     for(const d of D){
       trilhosDeBordo(F,a,d*(b+W)*.5,W-b,true);
       bloco(F,cobre,d*b,.347,-.223,.49,.74,.414);
     }
   }else trilhosDeBordo(F,a,0,v.w,!!v.k||!!v.modelo||marcado);
   if(a===1&&!marcado&&!v.modelo&&!v.k&&v.w>3.5){
    const n=max(1,round(v.w/1.743));
    for(let i=0;i<n;i++)bloco(F,'8f5241',(i+.5)*v.w/n-W,1.688,-.317,.87,.638,.611);
   }
 }
 if(a===2){
   const n=max(1,ceil(v.w/5.15)),h=s.y-cen.nivel+1.82;
   for(let i=0;i<n;i++){
     const x=(i+.5)*v.w/n-W;
     F.em(x,0,.379);
     bloco(F,madeira,0,-h*.5-.47,0,.794,h+.51,.8);
     for(const y of [-1.09,-1.54,-h+.46])bloque(F,0,y);
     for(const d of D)pau(F,ferro,[0,-min(3.7,h),0],[d*min(1.861,v.w/(2*n)),-.56,0],.183,5);
     F.sai();
   }
 }
 F.sai();
 function bloque(F,x,y){bloco(F,ferro,x,y,0,.993,.227,.975)}
}
function guindaste(F,esc=1){
 F.em(0,0,0,0,0,0,esc);
 F.cor(ferro,.43).lofa([[-.118,.91],[.26,.958],[.49,.79],[1.47,.573],[1.63,.673]],10);
 F.cor(cobre,.4).lofa([[.323,.927],[.475,.841],[.505,.719]],10);
 for(const d of D){
  bloco(F,ferrugem,-1.147,4.535,d*.37,.435,6.313,.354);
  pau(F,cobre,[.758,1.127,d*.365],[-1.158,7.288,d*.365],.277,5);
  pau(F,ferro,[-1.164,7.147,d*.343],[2.45,6.911,d*.343],.265,5);
  pau(F,ferro,[-1.12,4.73,d*.36],[2.43,6.905,d*.36],.185,5);
  cable(d);
 }
 function cable(d){cabo(F,[-1.178,8.893,.381*d],[2.52,6.993,.371*d],.085,.06,ferro)}
 bloco(F,madeira,-1.115,8.208,0,.263,1.462,.329);
 bloco(F,aco,-1.115,8.917,0,.786,.262,1.105);
 for(const y of [2.78,3.798,4.814,5.83,6.846])bloco(F,bronze,-1.154,y,0,.237,.13,1.19);
 F.em(-.84,2.782,.868);rodete(F,0,0,0,.975);F.sai();
 for(const x of [-1.123,2.459])rodete(F,x,7.16,.014,.43);
 pau(F,ferro,[-.85,2.781,.53],[-1.394,7.428,.16],.064);
 pau(F,ferro,[-1.45,7.49,.16],[2.49,7.44,.16],.064);
 for(const v of D)pau(F,ferro,[2.46+v*.231,7.086,0],[2.47+v*.113,3.118,0],.044);
 bloco(F,bronze,2.47,3.131,0,.379,.588,.353);
 F.cor(ferro,.26).curva([[2.47,2.896,0],[2.395,2.677,0],[2.462,2.44,0],[2.722,2.467,0],[2.823,2.649,0]],.083,6);
 caixa(F,2.513,1.002,0,.933,'9c5f39');
 for(const d of D)pau(F,'c6a373',[2.59,2.563,0],[2.53+d*.643,2.218,.048],.052);
 F.sai();
}
function coberta(F,x,y,z,w,d,c,cor=marfim){
 F.em(x,y,z);
 for(const e of D){
   bloco(F,madeira,(w*.5-.31)*e,-1.92,.086,.189,3.81,.178);
   bloco(F,bronze,(w*.5-.31)*e,-.257,.086,.248,.183,.27);
 }
 pano(F,w,0,0,d,c,cor,.42);
 F.sai();
}
function janela(F,x,y,z,w,h,acesa){
 bloco(F,breu,x,y,z,w,h,.15);
 bloco(F,acesa?'f4aa55':'42616a',x,y,z+.083,w-.153,h-.13,.089,acesa?.49:.02);
 bloco(F,madeira,x,y,z+.159,.087,h+.01,.076);
 bloco(F,madeira,x,y+.22*h,z+.16,w+.06,.082,.08);
 bloco(F,cais,x,y-.54*h,z+.087,w+.28,.185,.327);
}
function casario(F,w,d,h,cor,k=0){
 const x=w*.5,z=d*.5;
 bloco(F,cor,0,h*.5-.025,0,w,h+.05,d);
 const a=k%3===1;
 bloco(F,'6e3d30',0,h-.26,0,w+.197,.283,d+.127);
 bloco(F,a?'b87042':'ddab6f',0,h-.057,0,w+.126,.247,d+.14);
 if(a){
   F.em(0,h,0);
   F.cor(vinho).chapa([[-x-.079,0],[-x*.06,1.42],[x+.078,0]],d+.141);
   F.sai();
 }else{
   for(const v of D)bloqueio(v);
   function bloqueio(v){bloco(F,cor,0,h+.21,z*v,w,.438,.21);bloco(F,cor,x*v,h+.21,0,.23,.438,d)}
   F.em(x*.378,h+.031,-z*.22);
   F.cor(k%2?'45959a':'a8523d').lofa([[0,x*.42],[.487,x*.38],[.865,x*.259],[1.081,.057]],8);
   F.sai();
 }
 const n=max(2,floor(w/1.93));
 for(let j=0;j<n;j++){
  const u=(j+.5)*w/n-x;
  if(j===0){bloco(F,madeira,u,1.122,z,.97,2.253,.208);bloco(F,cobre,u,1.132,z+.107,.963,.133,.084)}
  else janela(F,u,1.478,z,.868,1.26,(j+k)%3===1);
  if(h>4.51)janela(F,u,h-1.431,z,.946,1.24,(j+k)%2===0);
 }
 for(const v of D){
   F.em(x*v,h-.31,0,0,v*PI*.5);janela(F,0,-1.22,0,.826,1.176,k%3===0);F.sai();
 }
}
function plataforma(cen,p,F,local=true){
 const a=cen.P.andar;
 const d=p.d,h=p.y-cen.nivel+.97,w=p.w;
 bloco(F,a===2?pinho:'b1764b',0,-.24,0,w,.462,d);
 bloco(F,ferro,0,-.518,0,w-.13,.162,d-.11);
 if(a!==2)bloco(F,a?'814e44':'965738',0,-h*.5-.43,0,w-.294,h,d-.352);
 else for(const x of D)for(const z of D)bloco(F,madeira,x*(w*.5-.414),-h*.5-.21,z*(d*.5-.397),.64,h,.66);
 if(local){
   const g=p.recuo||1.058,l=p.l||0;
   for(const b of D)bloco(F,ferro,l+b*.738,-.354,d*.5+g*.5,.231,.413,g+.473);
   bloco(F,a===2?madeira:ocre,l,-.134,d*.5+g*.5,2.48,.216,g+.182);
 }
}
function posto(cen,v,F){
 const p=v.banca,k=p.k;
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 if(['ferro','guincho','roldana','polia','dique'].includes(k)){
   guindaste(F,.861);
   tonel(F,-2.31,0,1.17,.676);
 }else if(['cabrestante','cabo','estiva','frota'].includes(k)){
   guincho(F,-.63,0,0,1.46);
   for(let i=0;i<3;i++)caixa(F,1.26,1.141*i,.27,.814,'934830');
 }else if(['fardos','leilao','alfanje'].includes(k)){
   for(const d of D)caixa(F,d*.965,0,-.49,.911);
   caixa(F,.359,1.22,-.473,.81);
   for(const i of [-1,0,1])saco(F,i*1.14,0,.87,.831);
 }else if(['balanca','edito','comboio','sombrinha','fonte','templo'].includes(k)){
   const c=k==='edito'||k==='sombrinha'?'c0482c':'237986';
   coberta(F,0,3.68,-1.372,p.w-.21,2.633,c);
   mesa(F,3.89,.932,.352,1.26,madeira);
   if(k==='balanca'||k==='comboio'||k==='edito'){
     F.em(-.277,.925,.402,0,0,0,.78);balanca(F);F.sai();
     ordem(F,1.47,.959,.588,0,.821);
   }else{
     for(const j of [-1,0,1])anfora(F,j*.842,.923,.316,.487,j?vinho:mar);
   }
   tonel(F,2.133,0,.512,.662);
   saco(F,-2.25,0,.57,.864);
 }else if(k==='bastiao'||k==='muralha'){
   F.cor('8a4a3b').lofa([[-.134,1.711],[1.316,1.681],[2.958,1.526],[3.124,1.733],[3.411,1.758]],9);
   F.cor(vinho).lofa([[3.391,1.791],[6.06,.077]],9);
   janela(F,0,2.18,1.437,.685,1.14,true);
 }else casario(F,p.w-.453,p.d-.66,4.915,k==='armazem'?'a36137':'b48a57',1);
 F.sai();
}
// A ponte do comboio passa sob a Fortaleza do Leste, sobe até os armazéns
// de contrapesos e desaparece pelo túnel da estrada dos batedores.
function estrada(cen,F){
 const f=cen.P.mare.fortaleza,p=cen.P.mare.estrada;
 if(!f)return;
 const Y=f.y-cen.nivel,H=p.d+2.001,U=H-6.75,w=p.w,h=U*.132;
 F.em(f.x,f.y,f.z,0,f.t);
 F.em(0,0,-f.d*.5);
 const ang=Math.atan2(h,U),len=hypot(h,U);
 F.em(0,h*.5,-U*.5,ang);
 bloco(F,'bc8153',0,-.25,0,6.78,.472,len+.122);
 bloco(F,'723938',0,-.64,0,7.337,.444,len+.122);
 for(const d of D){
   bloco(F,ferrugem,d*.863,.018,0,.135,.083,len+.122);
   bloco(F,'824c37',d*3.298,.483,0,.378,1.052,len+.122);
   bloco(F,ocre,d*3.298,1.02,0,.479,.151,len+.122);
 }
 const n=ceil(len/1.033);
 for(let i=0;i<n;i++)bloco(F,'825336',0,.007,len*((i+.5)/n-.5),2.246,.035,.172);
 F.sai();
 for(let i=0;i<ceil(U/4.11);i++){
   const u=(i+.5)*U/ceil(U/4.11),a=Y+h*u/U;
   bloque(F,0,a,-u,6.761);
   for(const d of D){
     F.em(d*3.38,h*u/U,-u);
     bloco(F,'af6844',0,-a*.5,0,.88,a+.124,1.12);
     bloco(F,'c18754',0,.53,0,.726,1.185,.742);
     if(!(i%3))lampiao(F,0,1.539,0,.779,luz);
     F.sai();
   }
 }
 function bloque(F,x,a,z,w){
   bloqueado(F,x,(a-Y)*.5-Y*.5-.907,z,w,a+1.5,U/ceil(U/4.11)+.037);
 }
 function bloqueado(F,x,y,z,w,h,d){bloco(F,'814733',x,y,z,w,h,d)}
 F.em(0,h,-U);
 bloco(F,'8c5042',0,-(Y+h)*.5-.422,-3.337,w,Y+h+.814,6.871);
 for(const e of D){
   bloco(F,'b96943',e*(w*.5+2.527)*.5,4.852,-3.391,w*.5-2.48,10.023,6.634);
   bloco(F,ocre,e*2.68,2.374,-.119,.439,4.941,.62);
   for(let j=0;j<4;j++)bloco(F,pinho,e*2.451,2.34,-1.514*j-.367,.18,4.76,.34);
   bloco(F,ferro,e*.863,.017,-3.115,.132,.113,6.267);
 }
 bloco(F,'8c4332',0,7.522,-3.391,5.271,5.02,6.638);
 bloco(F,cais,0,5.13,-.045,6.81,.548,.686);
 for(const [y,c] of [[6.778,ferrugem],[8.62,ocre],[9.561,'ebb676']])bloco(F,c,0,y,-3.306,w,.293,6.574);
 bloco(F,'201a21',0,2.47,-6.266,5.576,5.16,.131);
 for(let i=0;i<4;i++)bloco(F,madeira,0,4.782,-1.51*i-.34,5.031,.247,.37);
 for(const e of D)lampiao(F,2.709*e,3.124,.463,1.14,luz);
 casarioEm(0,9.819,-3.419,min(w*.67,8.45),4.29,3.71);
 if(w>15){
   for(const l of D){
     F.em(l*(w*.26+.433),-h*.25,U*.4);
     bloco(F,'97533c',0,-(Y+h*.75)*.5-.088,0,5.474,Y+h*.75+.14,7.718);
     F.em(0,0,0,0,-l*PI*.5);casario(F,7.474,4.893,6.874,'c78252',1);F.sai();
     F.sai();
   }
 }
 function casarioEm(x,y,z,w,d,h){F.em(x,y,z);casario(F,w,d,h,'d69f73',0);F.sai();}
 F.sai();F.sai();F.sai();
}
// Uma rua de estiva ladeia os trilhos iniciais. Entrada e guindaste dão
// para o mesmo lado e a plataforma continua até o piso da ponte.
function bairro(F,c,a,l,v,r,y,nivel){
 const [x,z]=centro(c,v*c.L,l*(r+c.meia+3.61)),t=yaw(c)-l*PI*.5,H=y-nivel+1.59;
 F.em(x,y,z,0,t);
 bloco(F,'824a34',0,-H*.5-.184,2.523,17.481,H,19.9);
 for(const h of [-.329,-1.294,-3.226])bloco(F,h<-.5?'754031':ocre,0,h,2.523,17.746,.317,20.218);
 bloco(F,'bc8755',0,-.106,2.523,17.523,.208,20.016);
 for(const e of D){
   F.em(e*8.398,0,2.452);
   bloco(F,'804532',0,.319,0,.441,.631,20.09);
   bloco(F,ocre,0,.673,0,.507,.141,20.218);
   for(const i of [-1,0,1])bloco(F,'99583c',0,-.47*H,i*8.7,1.206,H+.22,.84);
   F.sai();
 }
 // A ponte de carga chega até o lado externo da grade, sem atalhos no combate.
 const d=r+3.61-12.43;
 bloco(F,pinho,0,-.154,12.43+d*.5,10.321,.299,d+.154);
 for(const k of D)bloco(F,ferro,k*4.56,-.324,12.43+d*.5,.328,.56,d+.842);
 F.em(2.717,0,-2.738);
 casario(F,9.183,8.619,5.648,'c98958',1);
 coberta(F,0,3.767,4.526,8.967,3.46,mar);
 F.sai();
 F.em(-4.895,0,-3.61);casario(F,5.52,7.023,8.287,'ad6946',0);F.sai();
 F.em(-5.849,0,8.138);guindaste(F,.836);F.sai();
 for(const d of D)caixa(F,4.823,0,8.384+.89*d,1.042);
 caixa(F,4.823,1.421,8.461,.871);tonel(F,6.447,0,9.58,.912);
 if(!a)tamareira(F,-5.665,.014,3.642,1.011);
 F.sai();
}
// A encosta vira terraço entre os pilares e o mar. O desenho do recife usa o
// mesmo rumo das falésias, com a camada de sal rente à água.
function rocha(F,x,y,z,t,r,h,seca=true,plano=.67){
 const S=F.S,n=9;
 F.em(x,y,z,0,t);
 const c=seca?['78413a','ad6441','864036','d27d45','e6a05e']:['433341','69413c','98493a','bb6445','edb279'];
 const borda=Array.from({length:n},(_,i)=>[TAU*(i+S.entre(.14,.699))/n,S.entre(.91,1.071)]);
 let base;
 for(const [a,b,tom] of [[-1.9,1,0],[.153*h,.951,0],[.469*h,.82,1],[.602*h,.81,2],[.695*h,.798,3],[.773*h,.704,4],[.99*h,plano,3],[h,plano*.965,4]]){
   const q=borda.map(([v,k])=>[r*b*k*sin(v),a+(a===h?0:.037*h*sin(v*3)),r*b*k*cos(v)]);
   F.cor(c[tom]);
   if(base)for(let i=0;i<n;i++){
     const j=(i+1)%n;
     F.quad(base[i],base[j],q[j],q[i]);
   }
   base=q;
 }
 for(let i=1;i<n-1;i++)F.tri(base[0],base[i],base[i+1]);
 F.sai();
}
function tamareira(F,x,y,z,k){
 F.em(x,y,z,0,F.S.n()*TAU,0,k);
 F.cor('84472d').curva([[0,-.21,0],[.12,1.43,0],[.42,2.5,0],[.478,3.804,0],[.451,4.82,0]],[.251,.247,.185,.149,.216],7);
 for(let i=0;i<12;i++){
   F.em(.451,4.77,0,0,i*2.403,0);
   const n=i%3;
   F.cor(['788b49','436c4e','385f46'][n]);
   const V=[[0,0,.04],[.024,.777-n*.3,1.21],[0,.623-n*.47,2.153],[-.135,-.094-n*.53,2.846]];
   for(const l of D)for(let j=1;j<4;j++){
     const q=V[j-1],r=V[j],a=[q[0]+l*(j===1?.03:.302),q[1]-.132,q[2]],b=[r[0]+l*(j===3?.025:.324),r[1]-.165,r[2]];
     F.quad(q,r,b,a);F.quad(a,b,r,q);
   }
   F.sai();
 }
 F.sai();
}
function escaler(F,k){
 F.em(0,0,0,0,0,0,k);
 F.cor('783e2a').lofa([[-.871,3.34,.584],[.312,5.52,1.46],[.862,6.83,1.583]],12);
 F.cor(mar).lofa([[.419,5.823,1.509],[.639,6.376,1.555]],12);
 F.cor(ocre).lofa([[.863,6.899,1.66],[.978,6.948,1.671]],12);
 pau(F,madeira,[.662,.981,0],[.746,10.36,0],.138,6);
 pau(F,madeira,[-4.53,3.62,.224],[2.264,9.34,.224],.09);
 cabo(F,[-5.29,.95,.17],[.741,10.179,.023],.2,.048);
 cabo(F,[5.32,.95,.17],[.741,10.179,.023],.2,.048);
 F.cor(sal).chapa([[-4.172,3.768],[1.983,8.928],[2.825,2.358]],.096);
 F.cor('bc5130').chapa([[-4.211,3.685],[2.826,2.274],[2.886,1.895]],.102);
 F.sai();
}
function enseada(cen){
 const P=cen.P,a=P.andar,S=new Sorte(P.semente+91),F=new Forma(P.semente+68),m=P.mare;
 const locais=[],nivel=cen.nivel;
 const lotear=(x,z,r,margem)=>{
   if(P.formas.some(f=>geo.sd(f,x,z)<r+margem))return false;
   if(m.lotes.some(q=>hypot(q.x-x,q.z-z)<q.r+r+1.6))return false;
   if(locais.some(p=>hypot(p.x-x,p.z-z)<r+p.r+.026))return false;
   locais.push({x,z,r});return true;
 };
 const t=yaw(P.corr[0]),e=P.salas[0],bairros=['cc855e','ad6642','e3ab75','db894d','ac5334'];
 // No porto, o alto da cidade continua para trás da ladeira.
 const O={x:e.cx,z:e.cz};
 estrada(cen,F);
 for(let j=0;j<3;j++)for(let i=-9;i<=9;i++){
   const x0=i*24+.5*sin(i+j*3)+6*j,z0=-46-24*j+min(61,.88*i*i);
   const [x,z]=ponto(O,t,z0,x0),r=S.entre(18,23),h=9.5+11*j+4*sin(i*1.47+j)+S.entre(3,8);
   if(P.formas.some(f=>geo.sd(f,x,z)<r+6)||m.lotes.some(b=>metros({x,z},b)<b.r+r+2.07))continue;
   rocha(F,x,nivel,z,t+.35*i,r,h,true,.748);
   locais.push({x,z,r:r*1.1});
   const Y=nivel+h;
   F.em(x,Y-.097,z,0,t+.08*sin(i));
   const escala=1+.231*j;
   for(let l=-1;l<=1;l++){
     F.em(l*6.918,0,S.entre(-3,1.08),0,.033*sin(i));
     if(!l&&j===0&&!(i%2))tamareira(F,.7,0,0,1.75);
     else if(!j||j===1&&!(i%3))casario(F,5.893,S.entre(5,7),escala*S.entre(4,8),S.um(bairros),abs(i+l));
     else{
       const h=escala*S.entre(5,9);
       bloco(F,S.um(bairros),0,h*.5,0,5.812,h,6.821);
       bloco(F,vinho,0,h,0,6.09,.27,7.22);
     }
     F.sai();
   }
   F.sai();
 }
 // Quartéis nas laterais do caminho e milhas de água livre em torno da esquadra.
 const Pn=m.capitania,farol=m.torre;
 function vista(x,z,r){
   for(const p of [Pn,farol])if(p){
     const u=P.salas[p.id],dx=p.x-u.cx,dz=p.z-u.cz;
     const c=lim(((x-u.cx)*dx+(z-u.cz)*dz)/(dx*dx+dz*dz),0,1);
     if(hypot(x-u.cx-c*dx,z-u.cz-c*dz)<r+9+(p===Pn?c*11:0))return true;
   }
   return false;
 }
 for(const [j,c] of P.corr.entries()){
   const r=10.76;
   for(const l of D){
     const t=yaw(c)-l*PI/2;
     if(!j){
       const v=.428,[x,z]=centro(c,v*c.L,l*(r+c.meia+3.61));
       if(!vista(x,z,11)&&lotear(x,z,10.97,.641))bairro(F,c,a,l,v,r,cota(c,v*c.L),nivel);
       continue;
     }
     for(const v of [.371,.692]){
       const [x,z]=centro(c,v*c.L,l*(r+c.meia+3.61));
       if(vista(x,z,r)||a===2&&j>1||!lotear(x,z,r,4.2))continue;
       if((j+(l>0?1:0))%2)bairro(F,c,a,l,v,r,cota(c,v*c.L),nivel);
       else rocha(F,x,nivel,z,t,r,cota(c,v*c.L)-nivel+S.entre(-1.38,3.23),true,.613);
     }
   }
 }
 // Os recifes saem do mar em cadeias e não se repetem dentro do canal dos navios.
 for(const s of P.salas)for(let i=0;i<7;i++){
   const t=i*TAU/7+s.id*.92,d=s.R+S.entre(16,47),x=s.cx+sin(t)*d,z=s.cz+cos(t)*d,r=S.entre(2.31,5.16);
   if(!lotear(x,z,r+2.1,3.167))continue;
   const h=S.entre(.87,3.432);
   rocha(F,x,nivel,z,t,r,h,false,.41);
   rocha(F,x+r*.73,nivel,z-r*.772,t+.943,.511*r,.577*h,false,.24);
   aro(F,'9fcfc2',x,nivel+.119,z,r*.99,.067,13,.107);
 }
 const veleiros=[];
 for(const s of P.salas)for(const i of D){
   const t=yaw(P.corr[0])+i*(1.35+.279*sin(s.cx)),d=s.R+S.entre(32,54),x=s.cx+sin(t)*d,z=s.cz+cos(t)*d;
   veleiros.push({x,z,t});
 }
 const bx=min(...P.salas.map(s=>s.cx)),ex=max(...P.salas.map(s=>s.cx));
 const bz=min(...P.salas.map(s=>s.cz)),ez=max(...P.salas.map(s=>s.cz));
 for(let i=0;i<52;i++){
   const t=TAU*i/52,dx=sin(t),dz=cos(t),dist=S.entre(113,149);
   const x=(bx+ex)*.5+dx*((ex-bx)*.5+dist),z=(bz+ez)*.5+dz*((ez-bz)*.5+dist);
   const agua=cos(t-yaw(P.corr[0]))>.648;
   if(agua&&i%3)continue;
   const h=agua?S.entre(4,21):S.entre(24,64);
   const raio=S.entre(19,36);
   rocha(F,x,nivel,z,t,raio,h,true,S.entre(.28,.67));
   locais.push({x,z,r:raio*1.1});
   if(agua)for(let j=0;j<3;j++){
     const k=t+2.37*j;
     const u=x+sin(k)*26,v=z+cos(k)*26,r=S.entre(4,12);
     rocha(F,u,nivel,v,k,r,S.entre(.38,1.11)*h,false,S.entre(.16,.41));
     locais.push({x:u,z:v,r:r*1.1});
   }
 }
 cen.escala=[];
 for(const b of veleiros){
   const {x,z,t}=b;
   const distancia=min(...locais.map(q=>metros(b,q)-q.r-5.813));
   if(distancia<5.5||vista(x,z,8)||!lotear(x,z,7.32,6.32))continue;
   cen.escala.push({...b,distancia});
   F.em(x,nivel,z,0,t+PI);escaler(F,.836);F.sai();
 }
 const h=[5.7,4.88,4.21][a];
 rocha(F,farol.x,nivel,farol.z,farol.t,8.04,h,false,.758);
 farol.y=nivel+h;
 F.em(farol.x,farol.y,farol.z,0,farol.t);
 F.cor('653c36').lofa([[-.37,5.494],[.071,5.386]],12);
 B.MARCOS.x17(cen,F,farol);F.sai();
 L.ancora(cen,F).name='Tarnubek · Terraços e recifes';
}
// Atravessar o canal leva mais tempo do que a inclinação do casco.
// O perímetro do dorso acompanha o ruído da superfície. Só aparece a sombra.
function ondulacao(cen){
 const m=cen.mar.material;
 m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(k,1.);',`
   vec2 corrente=mat2(.893,.45,-.45,.893)*vW.xz;
   float onda=ruido(vec3(corrente*.193,uTempo*.172));
   float vagas=ruido(vec3((corrente-vec2(.17,-.49)*uTempo)*vec2(.387,1.952)+onda*2.351,uTempo*.37));
   float veios=ruido(vec3((vW.xz+vec2(-.48,.146)*uTempo)*vec2(.712,2.541)+1.52*onda,uTempo*.46));
   float crista=vagas*.68+veios*.32;
   vec3 reflexo=mix(uB,uM,.61);
   vec3 espumaClara=vec3(.596,.823,.974);
   vec3 porto=mix(uA*.41,uA*1.23,onda)*(.742+.63*vagas);
   porto+=reflexo*(.076*onda+.223*smoothstep(.36,.962,crista));
   porto+=espumaClara*(.073*smoothstep(.581,.845,vagas)+.323*smoothstep(.721,.899,crista));
   k=mix(porto,k,smoothstep(48.,146.,d));
   gl_FragColor=vec4(k,1.);`);
}
function canal(cen,p){
 const m=cen.mar.material,q={value:new T.Vector4(p.x,p.z,sin(p.t),cos(p.t))};
 const ciclo={value:0},saida={value:0};
 Object.assign(m.uniforms,{uCanal:q,uPasso:ciclo,uFuga:saida});
 m.fragmentShader='uniform vec4 uCanal; uniform float uPasso,uFuga;\n'+m.fragmentShader.replace('gl_FragColor=vec4(k,1.);',`
   vec2 local=mat2(uCanal.w,uCanal.z,-uCanal.z,uCanal.w)*(vW.xz-uCanal.xy);
   float fase=uPasso;
   float espelho=length(local*vec2(.063,.25));
   float agua=ruido(vec3(local*.38,uTempo*.62));
   float encosta=espelho+.14*agua+.07*vagas;
   float espuma=(1.-smoothstep(.02,.17,abs(encosta-1.085)))*smoothstep(.27,.73,agua);
   k=mix(k,k*.337,1.-smoothstep(.96,1.207,encosta));
   k+=vec3(.19,.34,.36)*espuma;
   if(abs(local.x)<92.&&abs(local.y)<60.){
     vec2 q=mat2(.83,.5578,-.5578,.83)*local;
     q.x-=fase;
     q.y-=4.139+1.36*sin(q.x*.217+uTempo*1.68)+.572*sin(q.x*.337+uTempo*.81);
     float dorso=smoothstep(-27.,4.,q.x)*(1.-smoothstep(16.,22.,q.x));
     float cauda=1.-smoothstep(0.,3.6,abs(q.x+21.44));
     float aleta=1.-smoothstep(.3,4.99,abs(q.x+1.-abs(q.y)*.57));
     float l=.56+3.97*dorso+4.77*cauda+4.427*aleta;
     float largura=abs(q.y)-l+.73*(agua-.5)+.171*sin(q.x*3.211);
     float leme=1.-smoothstep(22.39,24.182,abs(q.x));
     float rastro=1.-smoothstep(.085,.637,abs(largura-.38));
     float sombra=(1.-smoothstep(-.53,.86,largura))*leme;
     k=mix(k,vec3(.006,.014,.038)+.054*k,sombra*(1.-uFuga)*(.706+.22*agua));
     k+=vec3(.168,.378,.398)*leme*rastro*(1.-uFuga)*smoothstep(.43,.82,agua);
   }
   float roda=length((abs(local)-vec2(.12,4.12))*vec2(.367,.96));
   float pas=1.-smoothstep(.176,1.153,roda+.336*veios-.193);
   float borda=1.-smoothstep(.014,.127,abs(encosta-1.077));
   k+=espumaClara*(pas*.569+borda*.32)*smoothstep(.196,.794,crista+.161*agua);
   gl_FragColor=vec4(k,1.);`);
 return {ciclo,saida};
}
function articulacao(cen,F,p,n){
 const m=L.ancora(cen,F);m.position.set(p.x,p.y,p.z);m.rotation.order='YXZ';m.rotation.y=p.t;m.name=n;
 return m;
}
function pontoDoLote(p,[x,y,z]){
 const [X,Z]=ponto(p,p.t,z,x);return [X,p.y+y,Z];
}
function foco(cen,g,c,r){
 const m=new T.Mesh(new T.SphereGeometry(r,12,7),new T.MeshBasicMaterial({color:new T.Color('#'+c).multiplyScalar(2.53)}));
 m.castShadow=m.receiveShadow=false;
 g.add(m);return m;
}
function nevoa(cen,navio,u,j){
 const m=new T.Mesh(new T.CylinderGeometry(1.227,.393,8.34,11,12,1),
   new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:cen.tempo,ind:{value:j}},
    vertexShader:`varying vec2 v;uniform float t,ind;
      void main(){
        v=uv;vec3 p=position;float r=v.y;
        p.y+=4.17;p.x-=8.27*r*r;
        p.z+=r*(.53*sin(11.1*r-t+ind*3.36)-1.138*r);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 v;uniform float t,ind;
      void main(){
        float n=.643+.248*sin(v.y*24.-3.61*t+ind+1.93*cos(v.x*18.85-t))+.087*cos(v.y*63.-8.72*t);
        gl_FragColor=vec4(mix(vec3(.185,.126,.141),vec3(.657,.743,.77),v.y),n*(1.-smoothstep(.016,1.,v.y))*.646);
      }`}));
 m.position.set(...u);navio.add(m);
}
function capitana(cen,p){
 const F=new Forma(1077),s=cen.P.salas[p.id],{ciclo,saida}=canal(cen,p);
 B.MARCOS.x17(cen,F,p);
 for(const d of D){
   const [x,y,z]=p.mastro;
   pau(F,bronze,[x+d*1.558,y-1.112,z+.17],[x+d*.341,y-.246,z+.17],.067);
   pau(F,ferro,[x+d*1.476,y-1.037,z+.17],[x,y-1.55,z-.426],.062);
 }
 const M=articulacao(cen,F,p,'Capitânia');
 const a=cen.P.andar;
 for(const [j,u] of p.fumos.entries())nevoa(cen,M,u,j);
 const sinais=D.map(d=>foco(cen,M,d===1?sinal:luz,.364));
 const [x,y,z]=p.mastro;
 let cruzou=false,relogio=0,fim=null;
 cen.sinais.capitania=M;
 cen.movimentos.push(t=>{
   if(!cruzou&&cen.batalha?.salaAtual===p.id){relogio=t;cruzou=true;}
   if(a===2&&fim===null&&(s.fimT||s.estado==='livre'||cen.batalha?.run?.venceu))fim=t;
   const h=t-relogio,passo=((h+6.23)%17.42-8.71)*6.541,fu=fim===null?0:lim((t-fim)*.58,0,1);
   ciclo.value=passo;saida.value=fu;
   const inclinacao=(1-fu)*Math.exp(-((passo-7)**2)/281);
   const ang=.202*inclinacao+.007*sin(t*.912);
   M.rotation.x=ang;
   M.position.y=cen.nivel+.21*sin(t*.34)-.242*inclinacao+.033*sin(t*.982);
   const encontro=fu*fu*(3-2*fu);
   for(const [j,d] of D.entries()){
     const l=sinais[j],sep=(1-encontro)*(1.27+.097*sin(t*1.334+d));
     l.position.set(x+d*sep,y-.71*sep,z+.19);
     l.scale.setScalar((.948+.07*sin(t*4.25+j))*(1+encontro*(j?.684:.471)));
   }
   cen.sinais.passo=passo;cen.sinais.juncao=encontro;
 });
}
function torre(cen,p){
 if(!p.farol)return;
 const g=new T.Group();g.position.set(...pontoDoLote(p,p.farol));cen.g.add(g);
 const m=foco(cen,g,'ffe597',.781);m.scale.set(1,1.176,1);
 const F=new Forma(10);
 for(const y of D)bloco(F,cobre,0,y*.969,.157,1.737,.148,1.706);
 F.em(0,0,-.664,.5*PI);
 F.cor(ferro,.71).lofa([[-.385,.339],[.036,.966],[.231,1.013]],12);
 F.cor(bronze,.27).lofa([[.231,1.045],[.363,1.059]],12,{t0:0,t1:0});F.sai();
 const a=L.ancora(cen,F);g.add(a);
 const feixe=new T.Mesh(new T.CylinderGeometry(6.423,.66,71,20,1,true).rotateX(PI*.5).translate(0,0,35.62),
   new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(vec3(1.,.784,.432),.23*pow(max(0.,1.-v.y),2.087));}`}));
 g.add(feixe);
 const sino=new Forma(1715);
 sino.cor(ferro,.39).lofa([[-1.514,.081],[-1.437,.07],[0,.071]],8);
 sino.em(0,-1.5,0).cor('ba7731',.54).bola(.196,.199,.192);sino.sai();
 const suporte=new Forma(221);
 suporte.cor(ferro,.39).lofa([[-.079,.124],[.131,.119],[.18,.217]],8);
 const mastro=L.ancora(cen,suporte);mastro.position.set(...pontoDoLote(p,p.sino));mastro.position.y+=1.24;
 const cl=L.ancora(cen,sino);
 cl.position.copy(mastro.position);
 cen.sinais.farol=g;
 cen.movimentos.push(t=>{
   const u=cen.P.mare.capitania,angulo=u?atan2(u.x-p.x,u.z-p.z):p.t;
   const alvo=angulo+t*.287;
   const f=cen.sinais.juncao||0;
   g.rotation.y=alvo-f*atan2(sin(alvo-angulo),cos(alvo-angulo));
   cl.rotation.z=.296*sin(5.13*t)*Math.exp(-.782*(t%10.45));
 });
}
function navegacao(cen){
 const m=cen.P.mare;
 ondulacao(cen);
 if(m.capitania)capitana(cen,m.capitania);
 torre(cen,m.torre);
 if(m.alfandega?.lente){
   const p=m.alfandega,f=foco(cen,cen.g,sinal,.448);
   f.position.set(...pontoDoLote(p,[p.lente[0],p.lente[1],p.lente[2]+.06]));f.rotation.y=p.t;f.scale.z=.16;
 }
}
// Os caranguejos surgem na face do peitoril e agarram a soleira. O corpo
// inteiro permanece além da linha de movimento do herói.
function caranguejo(cen,v,x,j){
 const F=new Forma(j+455);
 const c=j?'dd6831':'bc422a';
 volume(F,c,0,.133,0,.249,.138,.177);
 for(const d of D){
   for(let i=0;i<3;i++){
     const z=.051-.091*i;
     F.cor('a24329').curva([[.15*d,.121,z],[d*(.265+.027*i),.159,z-.037],[.374*d,.021,z-.086]],.025,5);
   }
   F.cor(c).curva([[.147*d,.138,.085],[.269*d,.188,.197],[.292*d,.261,.296]],.048,5);
   volume(F,c,.274*d,.28,.319,.094,.087,.073);
   for(const e of D)pau(F,'ee9853',[.269*d,.288,.337],[d*.243,.301+.06*e,.445],.022,5);
   pau(F,c,[.074*d,.216,.087],[.098*d,.28,.13],.032,6);
   volume(F,breu,.098*d,.309,.129,.039,.036,.032);
 }
 const ponto={...v,t:v.t+PI},m=montarAnimal(cen,ponto,[x,.676,-.328],F,'Caranguejo de Recife',0);
 cen.movimentos.push(t=>{
   const a=t*.88+j*1.34,f=lim(1.11+.827*sin(a*.39),0,1);
   m.rotation.x=-(1-f)*.96;
   m.position.set(...pontoDoLote(ponto,[x+.448*sin(a),.692-.373*(1-f)+.014*abs(sin(a*13)),-.311-.259*(1-f)]));
 });
 return m;
}
function lulas(cen,s,t){
 const F=new Forma(351);
 for(let j=0;j<6;j++){
   F.em((j-2.5)*1.333,0,sin(j*2.446)*1.358,0,-.32+.136*j);
   volume(F,'378ca0',0,-.032,0,.296,.157,.664,.31);
   volume(F,'7ffce9',0,.058,-.058,.139,.087,.417,1.57);
   for(const d of D){
     volume(F,'85ffe3',d*.149,.036,.454,.061,.073,.067,1.81);
     F.cor('44b9b1',0,.163).curva([[d*.067,.029,.424],[d*.118,.08,.629],[d*.179,.039,.79],[d*.087,.04,.933]],.034,5);
   }
   F.sai();
 }
 const h={x:s.cx,z:s.cz,y:cen.nivel,t},m=articulacao(cen,F,h,'Lulas-Lanterna');
 cen.movimentos.push(t=>{
   const k=lim((cen.sinais.passo+22)/24,0,1);
   m.position.set(...pontoDoLote(h,[3.24*sin(t*.37),.21*sin(t*.34)+.027,s.R+2.78+k*2.37]));
 });
 return m;
}
function gaivota(cen,p,x,z,i){
 const F=new Forma(710+i),h=linho;
 volume(F,h,0,.243,0,.153,.147,.274);
 for(const d of D){
   volume(F,'9daec3',.078*d,.274,-.121,.092,.114,.281);
   volume(F,ferro,.081*d,.251,-.344,.046,.069,.173);
   pau(F,risco,[.068*d,.173,.007],[.089*d,.019,.04],.022);
   volume(F,risco,.089*d,.026,.08,.043,.017,.071);
 }
 const m=montarAnimal(cen,p,[x,0,z],F,'Gaivota de Sal',i?1.81:-.614),G=new Forma(713);
 pau(G,h,[0,0,0],[0,.211,.036],.092,7);
 volume(G,h,0,.226,.074,.121,.125,.136);
 for(const d of D)volume(G,breu,.083*d,.249,.144,.024,.028,.022);
 pau(G,'e79028',[0,.222,.165],[0,.194,.35],.041,5);
 const n=L.ancora(cen,G);m.add(n);n.position.set(0,.271,.172);
 cen.movimentos.push(t=>{
   const a=sin(t*3.67+1.16*i);
   n.rotation.x=.071+1.365*max(0,a)**3;
   n.rotation.y=.337*cos(t*1.58+i);
 });
 return m;
}
function docas(cen,m,a){
 if(a===1){
   const p=m.capitania,s=cen.P.salas[p.id],h=m.salas[p.id],t=p.t+PI;
   const v=h.pain.filter(q=>q.w>3.69&&q.modelo).sort((a,b)=>cos(b.rumo-t)-cos(a.rumo-t))[0]||h.pain[0];
   cen.fauna.caranguejos=D.map((d,j)=>caranguejo(cen,v,d*.915,j));
   cen.fauna.lulas=lulas(cen,s,t);
 }
 if(a===2){
   const p=m.lotes.find(q=>q.k==='ferro')||m.lotes.find(q=>q.d===4.52);
   if(!p)return;
   const F=new Forma(1124);
   saco(F,.413,0,1.41,.687);
   for(let i=0;i<21;i++)volume(F,osso,.236+F.S.entre(-.46,.49),.011,1.848+.188*sin(i*2.717),.053,.03,.037);
   articulacao(cen,F,p,'Milho de estiva');
   cen.fauna.gaivotas=[gaivota(cen,p,.973,1.647,0),gaivota(cen,p,-.487,1.812,1)];
 }
}
function volume(F,c,x,y,z,w,h,d,b=0){
 F.em(x,y,z).cor(c,0,b).bola(w,h,d,8,5,{liso:0});F.sai();
}
function montarAnimal(cen,p,o,F,n,t=0){
 const m=articulacao(cen,F,p,n);m.position.set(...pontoDoLote(p,o));m.rotation.y+=t;return m;
}
function cao(cen,p,o,j){
 const c=j?'794833':'ab5732',F=new Forma(904),t=j?-.77:.31;
 volume(F,c,0,.581,0,.21,.258,.422);
 volume(F,linho,0,.622,.259,.193,.232,.172);
 for(const d of D)for(const r of D){
   const x=d*.128,z=r*.268;
   pau(F,c,[x,.557,z],[x,.238,z-r*.042],.089,6);
   pau(F,linho,[x,.236,z-r*.042],[x,.069,z],.069,6);
   volume(F,linho,x,.059,z+.034,.084,.066,.106);
 }
 F.cor(c).curva([[0,.68,-.321],[.047,.81,-.472],[.036,.998,-.508],[.055,1.036,-.446]],[.076,.062,.052,.025],6);
 pau(F,c,[0,.61,.211],[0,.892,.293],.171,8);
 pau(F,mar,[0,.762,.249],[0,.822,.273],.195,8);
 const m=montarAnimal(cen,p,o,F,'Cão de Doca',t),H=new Forma(14);
 volume(H,c,0,.089,0,.182,.186,.186);
 volume(H,linho,0,.057,.194,.107,.077,.146);
 volume(H,breu,0,.097,.311,.077,.052,.048);
 for(const d of D){
   volume(H,breu,.092*d,.151,.15,.026,.03,.024);
   H.em(d*.113,.212,-.018,0,0,-d*.193);
   H.cor(c).lofa([[0,.074,.074],[.177,.015,.018]],5);H.sai();
 }
 const h=L.ancora(cen,H);m.add(h);h.position.set(0,.842,.311);
 cen.movimentos.push(t=>{
   const perto=cen.heroi&&metros(cen.heroi,m.position)<17;
   const pulso=max(0,sin(7.92*t+1.7*j));
   h.rotation.x=perto?-.153-.337*pulso:.121*sin(t*2.3);
   h.rotation.y=perto?.21*sin(t*2.71+j):.47*sin(t*.94);
 });
 return m;
}
function habitantes(cen){
 const m=cen.P.mare,a=cen.P.andar;
 docas(cen,m,a);if(a===0){
   const p=m.alfandega;
   cen.fauna.caes=[cao(cen,p,p.cao,0)];
   const q=m.lotes.find(v=>v.k==='balanca');
   if(q)cen.fauna.caes.push(cao(cen,q,[1.282,0,1.524],1));
 }
}
// Cada andar desce na direção da água. A luz natural cede lugar aos sinais de bordo.
const horas=[
 ['275476','7fa7bb','ffc680','d5a17d','ffd3a3','d3e9ff','ffbf9c','227883',3.19,1.026,.00574],
 ['1e324a','57748a','dc9c80','876e75','ffc392','d7e8fe','daab92','216277',3.28,1.091,.00528],
 ['102544','334968','ad615b','53566f','ffbe85','b8d4ff','ccb0b1','13495d',3.61,1.088,.00475]
];
const pisos=['ac7851','916051','79533c'];
function carga(cen,p,F){
  F.em(p.x,p.y,p.z,0,p.t);
  plataforma(cen,p,F);
  B.MARCOS.x17(cen,F,p);
  if(p.k==='alfandega'){
    for(const z of [-2.47,-1.09])bloco(F,ferro,4.05,.029,z,8.2,.086,.162);
    for(let i=0;i<10;i++)bloco(F,madeira,.313+i*.828,.029,-1.78,.24,.06,2.031);
    for(const x of [.208,7.968]){
      bloco(F,ferro,x,.149,-1.779,.182,.308,1.972);
      for(const z of [-2.47,-1.09])bloco(F,bronze,x,.253,z,.271,.261,.206);
    }
    for(const x of [6.96,7.623])saco(F,x,.002,1.8,.709);
  }else if(p.k==='fortaleza'){
    for(const x of D){
      bloco(F,'9d5e48',x*11.614,2.86,-3.782,1.379,5.96,3.156);
      bloco(F,'c98555',x*11.614,5.778,-3.782,1.51,.41,3.197);
    }
    for(const x of D)bloco(F,ferro,x*.863,.026,0,.101,.066,p.d);
    for(let i=0;i<10;i++)bloco(F,madeira,0,.003,i*1.07-4.87,2.216,.045,.192);
    bloco(F,ferro,0,.711,3.783,5.491,.178,.226);
    for(const d of D){
      bloco(F,ferro,d*2.367,.348,3.783,.239,.838,.24);
      bloco(F,cobre,d*.863,.133,4.942,.287,.256,.333);
    }
    for(let i=0;i<8;i++)bloco(F,i%2?bronze:vinho,(i-3.5)*.65,.71,3.783,.644,.211,.256);
    if(p.sacola){
      F.em(...p.sacola);saco(F,0,0,0,.74,'b06439');
      bloco(F,mar,0,.34,.274,.156,.338,.057);bloco(F,bronze,0,.32,.323,.126,.104,.068);F.sai();
    }
    if(p.bandeira){
      F.em(...p.bandeira);
      for(let i=0;i<6;i++){
        const x=i*.531,z=.31*sin(i*1.1),y=-.012*i*i,Q=[x+.531,y-.04,.31*sin((i+1)*1.1)];
        for(const [h1,h2,c] of [[.08,.417,bronze],[.417,1.515,vinho],[1.515,1.786,bronze]]){
          const v=[[x,y-h1,z],[Q[0],Q[1]-h1,Q[2]],[Q[0],Q[1]-h2,Q[2]],[x,y-h2,z]];
          F.cor(c).quad(...v);F.quad(...v.reverse());
        }
      }
      F.sai();
    }
  }
  F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.mare.salas[s.id],pad=[5,0,2][a];
 apoio(cen,s,F);
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,cobre);
 else L.esplanada(cen,s,K,pisos[a],pad,ferro,a===2?madeira:'8a5142',pad);
 for(const v of u.pain)recorte(cen,s,F,v,()=>{
   peitoril(cen,s,F,v);
   if(v.modelo)posto(cen,v,F);
   if(v.k)carga(cen,v.lote,F);
 });
 mobilia(cen,s,F);
}
B.CENARIOS.x17=class Tarnubek extends B.CENARIOS.x17{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.mare.lotes;this.nivel=P.mare.nivel;this.k.cais=true;
   this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:.96,
     dir:[-c.dz*.8-c.dx*.28,1.012,c.dx*.8-c.dz*.28],lua:[sin(t-.683),a?.127:.23,cos(t-.683)],tamLua:.102,sol:true,
     corLua:luz,est:[.013,.119,.428][a],grade:{exp,sat:1.057}};
   this.k.luz=['ffd36c','7fdffa','8eeef6'][a];
   for(const p of P.luzes){p.f=[.58,.93,1.015][a];p.cor=[0xffab48,0x7fefff,0x77ddff][a];}
 }
 atualiza(dt,b){this.heroi=b?.her;this.batalha=b;super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)preparar(this,q);
   this.mar.position.y=this.nivel;
   enseada(this);navegacao(this);habitantes(this);
 }
};
})(window.BT,window.THREE);
