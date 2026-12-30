// Drûmhuldar · Toque-de-Fundo
// https://bonfiretales.com.br/mundo/regioes/drumhuldar/
// O anel da neve, das pontes e da escuta delimitam os estágios da descida.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='2b3040',breu='1e2034',aco='879bad',cobre='b57749',bronze='d6a763',madeira='604239',pinho='957053',ocre='976046',osso='eee4c8',vidro='438aaf',fundo='3d4059',junco='7c8955',musgo='585972',mar='26223b',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='444f65',pedra='737d8a',cal='b2b8b7',negro='201e31',neve='c8dce6',cinza='ae8cee';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const trabalho=[
 ['mercado','ferro','escolta','fonte','balanca','estalagem','caravana'],
 ['ferro','forja','hoste','fonte','taverna','arquivo','guarda'],
 ['escuta','celas','turno','fonte','manto']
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
function livre(P,p,m=.81,sem){
 const A=poligono(p);
 for(const f of P.formas){
   if(hypot(f.cx-p.x,f.cz-p.z)>f.R+p.r+4+m)continue;
   if(!separado(A,f.pts,m))return false;
 }
 for(const q of P.mina.lotes)if(q!==sem&&!separado(A,poligono(q),1.97))return false;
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
// As passarelas ligam uma margem ao talude do lote, já reservado além da pista.
function lotes(P,h){
 const {s,rumo,pain}=h,a=P.andar,b=P.mina;
 function margem(k,w,d,angulo){
  const nota=v=>4.68*cos(v.rumo-angulo)+1.85*min(1,v.w/w)-.31*abs(sin(v.rumo-v.t));
  const faces=pain.filter(v=>!v.saida&&!v.k&&v.w>1.9).sort((u,v)=>nota(v)-nota(u));
  for(const recuo of [2.876,1.09,4.925,6.78,9.42,14,18,23])for(const v of faces){
   for(const l of [0,-1.4,1.4,-3,3,-5,5]){
    if(abs(l)>v.w*.44)continue;
    const [x,z]=ponto(v,v.t,recuo+d*.5,l),p={k,x,y:s.y,z,t:v.t+PI,w,d,r:hypot(w,d)*.5,id:s.id,recuo,l};
    if(!livre(P,p,.83))continue;
    {
      const [x,z]=ponto(p,p.t,-d*.5-5.004);
      if(!livre(P,{k:'borda',x,z,t:p.t,w:w-.08,d:6,r:hypot(w-.08,6)*.5},.71))continue;
    }
    Object.assign(v,{k,lote:p});b.lotes.push(p);b[k]=p;
    return;
   }
  }
  throw Error('Sem margem em '+[P.semente,a,k]);
 }
 if(!a&&!s.id)margem('portao',25.28,12.48,rumo+.948);
 if(a<2&&s.id===1)margem('guincho',21.5,12.54,rumo-.827);
 if(a===1&&s.saida||a===2&&!s.id)margem('brasa',17.46,10.92,rumo+.997);
 if(a===2&&s.tipo==='arena')margem('camara',27.61,11.635,rumo);
 const base=[b.portao,b.guincho,b.brasa,b.camara].find(q=>q?.id===s.id);
 if(base?.id===s.id){
  for(const d of (base.k==='guincho'?[9,6]:[22,17,12,8,6])){
    const w=base.w-.08,[x,z]=ponto(base,base.t,-(base.d+d)*.5-2.004);
    const p={k:'borda',x,y:s.y,z,t:base.t,w,d,r:hypot(w,d)*.5,id:s.id};
    if(!livre(P,p,.71))continue;
    b.lotes.push(p);if(!b.borda||base.k==='portao')b.borda=p;break;
  }
 }
}
function repartir(P,h){
 const {s,pain,eixo,rumo,obra}=h;
 const reservar=(tipo,ang,w,d)=>{
  const nota=v=>cos(ang-v.rumo)*2.7+.32*min(10,v.w);
  const opcoes=pain.filter(v=>!v.k&&!v.modelo&&!v.saida&&v.w>=w+.42).sort((a,b)=>nota(b)-nota(a));
  for(const v of opcoes){
   const [x,z]=ponto(v,v.t,d*.5+1.108),p={k:tipo,x,y:s.y,z,t:v.t+PI,w,d,id:s.id,r:hypot(w,d)*.5};
   if(!livre(P,p,.53))continue;
   v.modelo=tipo;v.banca=p;P.mina.lotes.push(p);return v;
  }
 };
 h.frente=reservar(obra,rumo+(s.id%2?.78:-.83),7.24,4.68);
 if(s.R>14)reservar(['pelagem','cinzel','lamparina'][P.andar],eixo-1.74,5.46,3.92);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'coro':'carvao',rumo+1.25,6.38,4.28);
}
function linhaDaSerra(P){
  const {portao:p,borda}=P.mina;
  if(!p||!borda)return;
  // A estrada chega ao alto da serra. Um desfiladeiro curto leva a um túnel.
  for(const d of [327,265,204,166,145,113,96,76,56,41,32,24,18,12,9,6]){
    if(d<=borda.d)break;
    const w=borda.w,[x,z]=ponto(p,p.t,-(p.d+d)*.5-2.004);
    const via={...borda,x,z,d,r:hypot(w,d)*.5};
    if(!livre(P,via,.71,borda))continue;
    Object.assign(borda,via);break;
  }
}
function agrupar(P){
  const nivel=min(...P.salas.map(s=>s.y))-[68,45,14][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const mina=P.mina={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  for(const h of mina.salas)lotes(P,h);
  for(const h of mina.salas)repartir(P,h);
  linhaDaSerra(P);
  for(const s of P.salas){
    const h=mina.salas[s.id];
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
      if(s.saida&&p.t==='biombo')g=max(g,1.37);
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
      // dois objetos fixos, incluindo os postos e os lampiões.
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
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'veio');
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
const linho='d8caa3';
function saco(F,x,y,z,e=1,cor='cc9358'){
  F.em(x,y,z,0,0,0,e);
  F.cor(cor).lofa([[-.034,.491],[.29,.63],[.861,.566],[1.17,.312],[1.28,.137],[1.46,.331]],8);
  F.cor('794130').lofa([[1.19,.242],[1.27,.236]],7);
  F.cor('63433a').lofa([[1.422,.199],[1.484,.228]],7);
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
function lampiao(F,x,y,z,k,c=luz){
 F.em(x,y,z,0,0,0,k);
 F.cor(ferro,.39).lofa([[-.487,.105],[-.381,.232],[-.283,.251],[-.227,.168]],8);
 F.cor(c,.19,1.47).lofa([[-.242,.185],[-.077,.233],[.212,.198],[.252,.114]],8);
 F.cor(cobre,.36).lofa([[.195,.23],[.242,.263],[.326,.11],[.377,.085]],8);
 for(const d of D)for(const e of D)bloqueio(d*.155,e*.155);
 function bloqueio(x,z){bloco(F,ferro,x,-.014,z,.029,.51,.029)}
 F.sai();
}
function base(F,r,cor){
 const n=r>2?32:12;
 F.cor(cor,.17).lofa([[-.061,r*.913],[.113,r],[.187,r*.989],[.235,r*.873]],n,{t0:0});
 F.cor(bronze,.37).lofa([[.073,r*.973],[.14,r*.998],[.168,r*.981]],n,{t0:0,t1:0});
}
function volume(F,c,x,y,z,w,h,d,b=0){
 F.em(x,y,z).cor(c,0,b).bola(w,h,d,8,5,{liso:0});F.sai();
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
      K.cor(i%2?'5b645e':'6a7673').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(i%2?'948a9b':'918c95').quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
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
  m.customProgramCacheKey=()=>'ferro-pedra-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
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
  const arena=q.s.tipo==='arena';
  piso.customProgramCacheKey=()=>'veio-escuro-'+a+(arena?'-rampa':'');
  piso.onBeforeCompile=function(s){
    pigmento.call(this,s);
    if(a===0){
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'poca*=.16; float musgo=')
       .replace('float roughnessFactor=', 'float roughnessFactor=!ponte?.828:')
       .replace('// veias da bruma', `
        if(!ponte){
          float borda=smoothstep(8.82,15.21,length(c)+2.76*(gr-.5)+1.43*(gg-.4));
          float faixa=smoothstep(.28,.74,fp+.22*gg);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.586,.674,.77),borda*faixa*.824);
        }
        // veias da bruma`);
    }
    if(a===1){
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'poca*=.293; float musgo=')
       .replace('float roughnessFactor=', 'float roughnessFactor=!ponte?.793:')
       .replace('totalEmissiveRadiance+=uVeia.rgb*veia*', 'if(k==5&&!ponte)totalEmissiveRadiance+=diffuseColor.rgb*.159; totalEmissiveRadiance+=uVeia.rgb*veia*');
    }
    if(arena){
      // A rampa do círculo é talhada em pedra fosca. A iluminação não deve encobrir a entrada do salão.
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'if(k==5&&!ponte)poca=0.; float musgo=')
        .replace('float roughnessFactor=', 'float roughnessFactor=(k==5&&!ponte)?.923:')
        .replace('totalEmissiveRadiance+=uVeia.rgb*veia*', 'if(k==5&&!ponte)totalEmissiveRadiance+=diffuseColor.rgb*.151; totalEmissiveRadiance+=uVeia.rgb*veia*');
    }
    s.fragmentShader=s.fragmentShader.replace('// veias da bruma',`

      float talha=f2(q*vec2(.124,.363)+.128*gr);
      diffuseColor.rgb*=.946+.115*talha;
      if(!ponte){
        float t=length(c);
        float fio=1.-smoothstep(.026,.114,abs(t-5.16));
        float aro=(1.-smoothstep(.04,.128,abs(t-5.48)))*step(.1,sin(18.*atan(c.y,c.x)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.587,.477,.305),(fio*.472+aro*.391)*smoothstep(.175,.55,gr));
      }
      // veias da bruma`);
  };
}
function vigia(F,h=2.34){
 F.em(0,0,0,0,0,0,h/2.3);
 F.cor(negro,.24).lofa([[-.017,.443,.299],[.34,.396,.271],[1.988,.34,.234],[2.277,.128,.108]],5,{e:4});
 for(let i=0;i<4;i++){
   F.em(0,.771+.267*i,.212,0,0,.78);
   bloco(F,i%2?sinal:sal,0,0,0,.188,.172,.085,.31);
   F.sai();
 }
 F.cor('bc8a57',.6).lofa([[.381,.414,.283],[.479,.393,.28]],5,{e:4});
 F.sai();
}
function mobilia(cen,s,F){
 const a=cen.P.andar;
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
   base(F,r,p.luz?ferro:a===2?negro:a===1?pedra:madeira);
   if(p.luz){
     const t=p.luzY;
     F.cor(ferro,.39).lofa([[.175,r*.58],[.352,r*.66],[.419,.086],[t-.245,.083]],7,{t0:0});
     F.cor(bronze,.27).lofa([[t*.57,.109],[t*.67,.113]],7);
     lampiao(F,0,t,0,p.luzY<1.2?.84:1,cen.k.luz);
   }else if(p.t==='lago'){
     F.cor(ferro).lofa([[.17,r-.32],[.795,r-.24],[.797,r-.58],[.41,r-.68]],24,{t1:0});
     F.cor(negro).lofa([[.314,r-.58],[.401,r-.57]],24,{t0:0});
     for(let i=0;i<9;i++){
       F.em(0,.35,0,0,i*TAU/9+.38);
       F.cor(i%2?cinza:aco,.14,.21).lofa([[-.12,.364,.245,0,r*.497],[.58,.336,.249,0,r*.498],[1.148+.588*sin(i*3.6),.017,.019,0,r*.541]],5);
       F.sai();
     }
   }else{
    const q=j++%3;
    F.em(0,.217,0);
    if(a===2)vigia(F,1.66+.27*q);
    else if(p.t==='arvore'&&a===0)pinha(F,0,0,0,1.487);
    else if(p.t==='biombo')cestoDeFerro(F.em(0,1.927,0));
    else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
    else if(p.t==='coluna'||p.t==='arvore')cristais(F,.57+.1*q);
    else if(!q)caixa(F,0,0,0,.69);
    else if(q===1)cristais(F,.832);
    else saco(F,0,0,0,min(1.08,r*1.388),'d8c299');
    if(a!==2&&p.t==='biombo')F.sai();
    F.sai();
   }
   F.sai();caber(F,p,i);
 }
}
function portal(cen,s,F){
 const a=cen.P.andar,{x,z}=s.saida;
 F.em(x,cen.P.altura(x,z)-.119,z,0,atan2(s.fx,s.fz)+PI);
 for(const d of D){
  const u=d*2.923;
  bloco(F,pedra,u,2.527,0,.897,5.342,1.22);
  for(const j of [0,1,2])bloco(F,a?negro:ferro,u,j*2.302+.361,0,1.096,.387,1.394);
  pau(F,basalto,[u,3.58,.214],[d*1.493,5.043,.214],.361,5);
  lampiao(F,u,3.125,.821,1.19,a?cinza:luz);
 }
 bloco(F,ferro,0,5.112,0,7.13,.627,1.54);
 bloco(F,cal,0,5.47,0,7.445,.181,1.756);
 for(let i=0;i<3;i++)bloco(F,a?cinza:vidro,0,5.886+i*.218,0,6-i*1.56,.264,1.654);
 F.em(0,5.438,.874,PI/2);
 F.cor(ferro).lofa([[-.116,.986],[.072,.927]],8);
 for(const d of D)pau(F,sinal,[d*.559,.106,-.193],[0,.106,.45],.097,5,1.1);
 F.sai().sai();saida(cen,s,a?0xb995ff:0xffdb85);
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
  K.cor(pisos[a],t);K.o=12+[1,0,5][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('523536').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// O piso de cada passagem encontra as quinas de ambas as margens.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};

const ini=max(c.sa+.07,lado(sa,-w,1),lado(sa,w,1))+.393,fim=min(c.sb-.07,lado(sb,-w,-1),lado(sb,w,-1))-.393;
  const n=max(4,round((fim-ini)/3.21)),G=max(4.84,min(8.63,.153*(fim-ini)+1.33));
  const cor=a?aco:bronze;
  for(const d of D){
    const borda=faixas(w*d),l=d*(w+.274);
    const r=[borda[0]],alt=(p,h)=>[p[0],p[1]+h,p[2]];
    let ant;
    for(let i=0;i<=n;i++){
      const j=i/n,sobe=1.656+(G-1.656)*(2*j-1)**2;
      const u=mist(ini,fim,j),p=pt(l,u),q=alt(p,sobe);
      r.push(p);
      const A=i===0||i===n;
      if(ant)pau(F,cor,ant,q,.132,7);
      ant=q;
      F.em(...p,0,t);
      if(A){
        bloco(F,basalto,0,-.128,0,.773,2.97,.787);
        bloco(F,ferro,0,.46*G,0,.483,G+1.566,.541);
        for(const h of [-.713,.263,1.33,G-.81,G+.16])bloco(F,h>1?bronze:aco,0,h,0,.659,.194,.693);
        for(const e of D)pau(F,ferro,[0,G*.61,0],[0,-.739,1.637*e],.15,6);
        const sala=i?sb:sa;
        if(!a&&!sala.props.some(v=>v.luz&&hypot(v.x-p[0],v.z-p[2])<3.48))lampiao(F,0,G+.824,0,1.09,cen.k.luz);
      }else{
        pau(F,ferro,[0,-.725,0],[0,sobe+.063,0],.091,6);
        for(const h of [1.091,sobe])bloco(F,bronze,0,h,0,.231,.197,.236);
      }
      if(d===1){
        bloco(F,ferro,-w-.274,-.71,0,2*w+1.404,.616,.521);
        for(const m of [-1,0,1])bloco(F,cor,-w-.274-.473*w*m,-1.015,0,.49,.229,.553);
      }
      F.sai();
    }
    r.push(borda[3]);
    for(let j=1;j<r.length;j++){
      const p=r[j-1],q=r[j],d=hypot(q[0]-p[0],q[2]-p[2]);
      if(d<.046)continue;
      pau(F,basalto,alt(p,-.392),alt(q,-.392),.424,7);
      pau(F,a===1?bronze:a?aco:pinho,alt(p,1.047),alt(q,1.047),.097,6);
      cabo(F,alt(p,.67),alt(q,.67),min(.251,d*.093),.053,'b59769');
      if(j>1&&j<r.length-1)pau(F,ferro,alt(p,-1.123),alt(q,-1.123),.146,5);
    }
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// A linha do corrimão fica além da borda percorrível, inclusive nas curvas.
function apoio(cen,s,F){
 const a=cen.P.andar;
 const anel=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
 let inf=anel(0,-.012);
 for(const [d,h,cor] of [[.097,-.17,a===1?pedra:ferro],[.109,-.54,ferro],[.146,-.61,bronze],[.116,-.894,a===2?negro:basalto],[.122,-1.276,pedra],[.173,-1.435,a===2?musgo:cal],[.217,-2.9,basalto],[.95,-8.12,ferro],[.75,-24,basalto],[1.349,-78,ferro]]){
  const prox=anel(d,h);
  for(let j=0;j<inf.length;j++){
   const i=(j+1)%inf.length,Q=[inf[j],inf[i],prox[i],prox[j]];
   if((inf[i][2]-inf[j][2])*(inf[j][0]-s.cx)<(inf[i][0]-inf[j][0])*(inf[j][2]-s.cz))Q.reverse();
   F.cor(cor).quad(...Q);
  }
  inf=prox;
 }
}
function peitoril(cen,s,F,v){
 const a=cen.P.andar,W=v.w*.5;
 F.em(v.x,v.y,v.z,0,v.t+PI);
 function grade(x,w,baixo=false){
  if(w<.072)return;
  const h=baixo?.615:a===1?1.116:.94,n=max(1,round(w/3.62));
  F.em(x,0,-.157);
  bloco(F,a===2?negro:a?basalto:pedra,0,.077,0,w+.089,.291,.348);
  if(a)bloco(F,a===1?pedra:'35354b',0,h*.45,0,w+.075,h-.07,.289);
  bloco(F,a===1?aco:a?pedra:neve,0,h,0,w+.08,.13,.397);
  for(let j=0;j<=n;j++){
    const l=(j/n-.5)*w;
    bloco(F,a===1?ferro:a?negro:madeira,l,h*.5,0,.314,h+.311,.371);
    bloco(F,a===2?sal:bronze,l,h+.157,0,.357,.105,.421);
    if(!a&&j<n)cabo(F,[l,h-.161,0],[l+w/n,h-.161,0],min(h*.43,w/n*.127),.059,'dfbf81');
  }
  if(a===2)bloco(F,sal,0,h+.068,-.089,w,.034,.126,.22);
  if(a===1)bloco(F,vidro,0,h*.538,.148,w,.171,.073,.288);
  F.sai();
 }
 if(v.saida)for(const [u,r] of [[-W,v.saida.esq],[v.saida.dir,W]]){if(r>u)grade((r+u)*.5,r-u)}
 else if(v.k||v.modelo){
   const abertura=min(W,1.21);
   for(const d of D)grade(d*(abertura+W)*.5,W-abertura,true);
   bloco(F,a?basalto:madeira,0,.077,-.147,2*abertura+.072,.253,.367);
   if(W>1.38){
     for(const d of D)bloco(F,bronze,d*abertura,.343,-.162,.239,.643,.412);
     cabo(F,[-abertura,.612,-.155],[abertura,.612,-.155],.114,.063,linho);
     bloco(F,ferro,0,.497,-.153,.369,.283,.081);
     bloco(F,bronze,0,.507,-.094,.231,.184,.055);
   }
 }else grade(0,v.w);
 F.sai();
}

function plataforma(cen,p,F){
 const {w,d}=p,h=p.y-cen.nivel+2.4,g=p.recuo||1.108,x=p.l||0;
 const setor=(a,b,f,m)=>{
   bloco(F,pedra,(a+b)*.5,-.237,(f+m)*.5,b-a,.471,m-f);
   bloco(F,ferro,(a+b)*.5,-.634,(f+m)*.5,b-a-.053,.385,m-f-.052);
   bloco(F,basalto,(a+b)*.5,-h*.5-.693,(f+m)*.5,b-a-.143,h,m-f-.155);
 };
 if(p.k==='guincho'){
   setor(-w*.5,-2.27,-d*.5,d*.5);setor(2.78,w*.5,-d*.5,d*.5);
   setor(-2.27,2.78,-d*.5,1.45);setor(-2.27,2.78,3.85,d*.5);
   for(const v of D)bloco(F,cobre,.255,-.081,2.65+v*1.26,5.1,.273,.157);
 }else setor(-w*.5,w*.5,-d*.5,d*.5);
 for(const v of D){
   if(v>0)for(const k of [-.32,.337]){
    const u=w*k;
    bloco(F,ferro,u,-h*.5,d*.5-.102,1.13,h-.82,.662);
    bloco(F,aco,u,-1.016,d*.5-.058,1.317,.27,.804);
   }
   bloco(F,ferro,x+.779*v,-.353,d*.5+g*.5,.199,.398,g+.397);
   const q=[x+v*1.08,.796,d*.5],r=[x+v*1.08,.526,d*.5+g];
   pau(F,ferro,[q[0],-.302,q[2]],q,.068,5);cabo(F,q,r,min(.237,g*.092),.049,'b88353');
 }
 const n=ceil(g/.413);
 for(let j=0;j<n;j++)bloco(F,pinho,x,-.096,d*.5+g*(j+.5)/n,2.397,.172,g/n-.012);
}
function apoioDeFundo(cen,p,F){
 const a=cen.P.andar,w=p.w*.5,d=p.d*.5,h=p.y-cen.nivel+1.771;
 if(p.k==='brasa'){
   for(const v of D){
     for(const [x,z,H,r,k] of [[7.838,-.17,4.673,.772,3.201],[7.673,-2.831,6.797,.971,1.842],[5.166,-4.137,8.476,2.83,1.162],[2.567,-4.416,5.933,.571,1.019]]){
       F.em(v*x,-.173,z);
       F.cor(v===1?'354058':'30374a').lofa([[0,r,k],[H*.457,r*.971,k*.958],[H*.82,r*.751,k*.925],[H,r*.357,k*.782]],6);
       F.sai();
     }
     bloco(F,ferro,v*2.61,2.741,-4.463,.823,5.939,2.623);
   }
   bloco(F,ferro,0,5.739,-4.492,5.31,1.491,2.264);
 }
 if(p.k==='portao'){
   for(const v of D){
    const e=v*11.486;
    bloco(F,ferro,e,4.63,0,1.97,9.781,4.21);
    bloco(F,pedra,e,9.579,0,1.979,.598,4.23);
    bloco(F,neve,e,9.993,0,1.971,.265,4.31);
   }
   if(p.fogos)for(const q of p.fogos)brilho(F,q,[.39,1.08],'90d4ff');
 }
 if(p.k==='guincho'&&p.banco){
   F.em(...p.banco,0,.138,.024);
   bloco(F,pinho,0,.0974,0,1.408,.161,.127);bloco(F,aco,.517,.14984,0,.367,.316,.501);
   bloco(F,ferro,.497,.165,0,.132,.344,.275);
   F.sai();
   for(const m of D)bloco(F,aco,-6+m*.817,.049,0,.109,.149,p.d-.28);
 }
 const b=cen.P.mina.lotes.find(q=>q.id===p.id&&q.k==='borda');
 const profundidade=b&&b.id===p.id?b.d+1.997:1.464;
 if(p.k==='guincho'){bocaDaMina(F,p,profundidade);escarpa(F,p,h);return;}
 if(p.k==='portao')estradaNeve(cen,p,F,profundidade,h);
 else acessoFundo(F,p,h,profundidade);
}
function brilho(F,[x,y,z],[r,h],c){
 F.em(x,y,z);
 F.cor(c,.167,1.445).lofa([[-.078,r*.42],[.239*h,r],[.59*h,r*.588,.19,0,.048],[h,.01,.01,.14,.058]],6);
 F.sai();
}
function posto(cen,v,F){
 const p=v.banca,a=cen.P.andar;
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 const w=p.w*.5,m=p.d*.5;
 if(p.k==='mercado'||p.k==='pelagem'||p.k==='caravana'){
   const c=p.k==='mercado'?'894639':p.k==='pelagem'?'305673':'9d7b42';
   F.cor(c).lofa([[2.697,w-.108,m-.088],[3.648,w*.52,.271]],4,{e:8});
   for(const v of D)for(const k of D)bloco(F,madeira,v*(w-.476),1.41,k*(m-.413),.152,2.86,.161);
   mesa(F,w*1.357,1,.671,.943,pinho);
   paraVenda(F,c,w,m);
   saco(F,-1.51,.001,-.936,1.189);
   pau(F,ferro,[1.524,2.47,1.204],[1.524,3.13,1.204],.031,4);lampiao(F,1.524,2.37,1.204,.718);
 }else if(a===0&&p.k==='carvao'){
   pinha(F,-1.057,0,.151,5.735);pinha(F,1.438,0,-.132,4.857);
 }else if(p.k==='lamparina'||p.k==='escuta'||p.k==='manto'){
   for(const v of [-1,0,1]){
    F.em(v*1.467,0,-.256);vigia(F,v?3.177:4.509);
    F.sai();
   }
 }else if(p.k==='ferro'||p.k==='forja'||p.k==='cinzel'){
   F.cor(basalto).lofa([[-.023,1.383],[.447,1.381],[1.426,1.08],[1.744,.898],[3.147,.611],[3.86,.527]],8);
   bloco(F,ferro,0,.678,1.229,1.453,1.451,.616);
   bloco(F,'ed922c',0,.667,1.554,1.044,.671,.076,1.13);
   F.em(-1.753,0,.147);cristais(F,.935);F.sai();
   F.em(1.639,.047,-.247);caixa(F,0,0,0,.631);F.sai();
 }else{
   casaAlta(F,0,-.028,-.087,0,min((w-.158)/3.52,(m-.106)/2.689),a,round(abs(p.x))%5);
 }
 F.sai();
}

function paraVenda(F,c,w,m){
 // Tenda do posto de caravanas. Tecido listrado sobre o velame, recibo e mostruário.
 for(const d of D){
   const bd=w-.466,z=m-.416;
   const A=[d*bd,2.794,z],B=[-d*bd,2.794,z],C=[d*bd,2.794,-z];
   pau(F,pinho,A,C,.096,5);
   pau(F,bronze,[d*bd,2.042,z],[d*(bd-.746),2.736,z],.089,5);
   bloco(F,cobre,d*bd,2.076,z,.216,.184,.209);
   bloco(F,pinho,0,2.708,d*z,2*bd,.219,.158);
   bloco(F,linho,d*bd,.694,z,.202,.164,.213);
 }
 const W=w-.137,n=9;
 for(let i=0;i<n;i++){
   const l=2*W/n,x=(i-4)*l;
   bloco(F,i%2?linho:c,x,2.654,m-.147,l-.005,.251,.082);
   if(!(i%2))continue;
   const p0=[x-l*.5,2.721,m-.063],p1=[x+l*.5,2.721,m-.063],p2=[x+l*.267,3.659,.278],p3=[x-l*.267,3.659,.278];
   F.cor('e1c49c').quad(p0,p1,p2,p3);
 }
 for(const i of [-1,0,1]){
  const u=[sinal,bronze,cinza][i+1];
  F.em(-.298+i*.512,1.197,.642,0,.27);
  F.cor(i===0?aco:cobre,.476).lofa([[-.206,.138],[-.17,.172],[-.067,.104],[.089,.225],[.129,.189],[.356,.148],[.409,.076]],7);
  F.cor(u,.14,.336).lofa([[-.065,.113],[.076,.221]],7,{t0:0,t1:0});
  F.cor(madeira).lofa([[.392,.061],[.488,.081]],7);
  F.sai();
 }
 ordem(F,.964,1.047,.742,-.282,.704);
 pau(F,osso,[.729,1.081,.724],[.754,1.132,.647],.027,5);
 caixa(F,-1.482,1.02,.486,.411);
 for(const v of D)bloco(F,c,v*.944,.683,1.146,.443,.661,.046);
 bloco(F,linho,0,1.012,1.152,w*1.31,.119,.053);
}
function bocaDaMina(F,p,d){
 const ponta=p.d*.5-.115;
 for(const v of D){
   const x=-6+v*.818;
   bloco(F,ferro,x,.383,ponta-.109,.236,.791,.278);
   pau(F,cobre,[x,.122,ponta-.906],[x,.676,ponta-.109],.119,5);
   haste(F,-6+v*.582,.719,ponta-.426,.181,.14,bronze);
 }
 bloco(F,madeira,-6,.68,ponta-.274,2.29,.367,.261);
 for(const v of D)bloco(F,ferro,-6+v*.891,.679,ponta-.273,.147,.408,.284);

 const z=-p.d*.5+.756;
 for(const v of D){
   bloco(F,basalto,-6+v*1.864,1.994,z,.704,4.263,1.721);
   bloco(F,pinho,-6+v*.817,.015,-p.d*.5-d*.5,.138,.137,d+.16);
 }
 bloco(F,ferro,-6,4.401,z,4.296,1.79,1.782);
 for(let i=0;i<8;i++){
   const z=4.88-i*1.327;
   bloco(F,madeira,-6,.036,z,2.177,.094,.178);
   for(const v of D)bloco(F,cobre,-6+.818*v,.157,z,.174,.047,.153);
 }
}

function escarpa(F,p,h){
 const z=-p.d*.5;
 for(const v of D){
  const X=-6+v*1.584,Y=v<0?-10.39:10.418;
  F.em((X+Y)*.5,0,z);
  F.cor('263149').lofa([[-h,.51*abs(Y-X),.894],[-.424,.51*abs(Y-X),.89],[3.656,.512*abs(Y-X),.821],[6.311,.514*abs(Y-X),.739]],6,{e:9});
  F.sai();
 }
 bloco(F,breu,-6,2.326,z-.947,3.874,4.971,.523);
 const S=new Sorte(197);
 for(let j=0;j<11;j++){
   const x=-9.39+j*1.872,Y=x<-3?6.181:9.641+4.13*cos(j*.629),H=Y+S.entre(.98,4.72),base=x>-8.442&&x<-4.112?4.381:-.261;
   F.em(x,0,z,.0,.085*sin(j));
   F.cor(['394558','31394d','485165'][j%3]).lofa([[base,1.943,.914],[max(base+.2,Y*.59),1.83,1.103],[Y,1.563,1.094],[H,.437,.636]],6);
   F.cor('566078').lofa([[Y+.71,1.231,.997],[H+.096,.343,.44]],6,{t0:0});
   F.sai();
 }
 // A rocha e o cabeçote se sustentam sobre duas escoras cruzadas.
 for(const v of D){
  pau(F,aco,[v*3.611,.132,-4.334],[v*.472,8.195,-5.37],.263,6);
  bloco(F,bronze,v*3.536,.672,-4.367,.61,.569,.646);
 }
}

function acessoFundo(F,p,h,d){
 const z=-p.d*.5,L=d-.723,n=max(5,ceil(L/.511)),w=p.w*.5-.16;
 const H=p.k==='brasa'?7.78:11.711;
 // A escada desce sob as aduelas de pedra. Os últimos lampiões vão sumindo no escuro.
 if(p.k==='brasa')for(let j=0;j<n;j++){
   const t=(j+.5)/n,e=-.152*j;
   bloco(F,j%2?pedra:basalto,0,e-.152,z-t*L,4.116,.331,L/n-.008);
   if(j%5===0)bloco(F,cinza,0,e+.02,z-t*L,2.846,.026,.073,.416);
 }
 for(const s of D){
   const x=s*(w-.143)*.5;
   bloco(F,ferro,x,(H-h)*.5,z-d*.5,w-4.275,H+h,d);
   // Os pilares de basalto nascem no fundo do poço. Sua crista segue a
   // abóbada até encontrar os contrafortes do anel mais profundo.
   const nTaludes=ceil(d/3.333);
   for(let k=0;k<nTaludes;k++){
     const m=(k+.5)/nTaludes,v=z-m*d,f=cos(1.741*k+s*.913),g=sin(2.53*k+s*.363);
     const Y=H+.314+1.86*g,rad=min(2.468,m*d,(1-m)*d);
     F.em(s*(w-2.841),0,v);
     F.cor(k%2?'39445c':'495574').lofa([
       [-h,2.679,rad],[-12.61+f,2.811,rad*.982],[Y-2.437,2.448+.268*f,rad],
       [Y,2.093+.232*f,rad*.913,-.306*s],[Y+1.982,.969,rad*.45,-.824*s]
     ],7,{t0:0});
     F.sai();
     if(p.k==='camara'){
       F.em(s*8.795,0,v);
       F.cor(k%2?'343b51':'495470').lofa([
         [H-.372,3.121,rad],[H+1.04,2.891,rad*.941],[H+3.341+1.069*f,1.157,rad*.638,-.511*s]
       ],6,{t0:0});
       F.sai();
     }
   }
   const r=p.k==='brasa'?2.146:2.347;
   for(let j=0;j<ceil(L/3.174);j++){
     const u=3.173*j,v=z-u-.287;
     const y=p.k==='brasa'?-.152*u*n/L:0;
     if(!j||j%2===1)lampiao(F,r*s*.882,y+2.624,v,1.137,'bd9aff');
     bloco(F,basalto,r*s,y+1.993,v,.348,4.35,.448);
     pau(F,aco,[s*2.07,y+3.04,v],[.981*s,y+4.41,v],.161,5);
     bloco(F,pedra,s*.813,y+4.137,v,1.631,.416,.42);
   }
   for(let i=0;i<5;i++){
     const X=mist(2.312,w-1.363,(i+.26)/4.45)*s,Y=H*(.94+.272*cos(i*1.54+s))+.927;
     F.em(X,0,z-.982-.327*cos(i*1.681));
     F.cor(i%2?'283448':'3f495f').lofa([[.024,1.442,1.572],[H*.721,1.296,1.393],[Y,.606,.76]],5);
     F.sai();
   }
 }
 bloqueioBase(F,h,d,H,z,n);
 for(let i=0;i<ceil(d/4);i++){
   const x=.516*sin(i*1.17),u=z-(i+.5)*d/ceil(d/4);
   for(const s of [-1,0,1]){
     const y=H+2.238+2.38*cos(i*1.611+s*1.81);
     F.em(x+3.912*s,0,u);
     F.cor(i%2?'334157':'2d3540').lofa([[H-.374,3.75,2.213],[max(y,H+.968),3.319,2.116],[y+2.572,1.263,1.77]],6,{t0:0});
     F.sai();
   }
 }
}
function bloqueioBase(F,h,d,H,z,n){
 const fundo=z-d+.283;
 bloco(F,'121225',0,(H-h)*.5-.086,fundo,4.239,H+h-.172,.699);
 bloco(F,ferro,0,(4.324+H)*.5,z-d*.5,4.193,H-4.248,d);
 bloco(F,basalto,0,-h*.5-.079-.152*n,z-d*.5,4.249,h,d);
}
function pinha(F,x,y,z,h){
 F.em(x,y,z,0,sin(x+z),0,h);
 F.cor('453834').lofa([[-.016,.055],[.708,.047]],6);
 for(let i=0;i<4;i++){
  const r=.289-.045*i,b=.241+i*.182;
  F.em(0,b,0,0,i*.567);
  F.cor(i%2?'214452':'2b4957').lofa([[-.067,r*.81],[0,r],[.293,.021]],7);
  F.cor(neve).lofa([[.041,r*.994],[.083,r*.866],[.312,.009]],7,{t0:0});
  F.sai();
 }
 F.sai();
}
function cristais(F,h){
 for(const i of [-1,0,1]){
   F.em(i*.272,0,.071*i,0,.389,-.197*i,h);
   F.cor(i===0?'6997b3':pedra,.206,.15).lofa([[-.125,.214],[1.58-.461*abs(i),.219],[1.974-.46*abs(i),0]],5);
   F.sai();
 }
}
function torreDoAnel(F,x,y,z,t,e,a){
 F.em(x,y,z,0,t,0,e);
 F.cor(ferro).lofa([[-4.02,3.37],[.392,2.828],[6.423,2.711],[7.233,3.113]],8);
 F.cor(pedra).lofa([[6.924,3.179],[7.58,3.057],[7.734,2.632]],8);
 F.cor(a?basalto:'477591').lofa([[7.48,3.38],[9.75,1.37],[11.25,.347]],8);
 if(!a)F.cor(neve).lofa([[8.038,2.964],[9.762,1.463],[11.416,.266]],8,{t0:0});
 for(let i=0;i<3;i++){
  F.em(0,0,0,0,(i-1)*.821);
  bloco(F,'131929',0,4.471,2.64,.531,1.82,.191);
  bloco(F,a===2?cinza:'ffe49c',0,4.553,2.747,.215,1.33,.056,.734);
  F.sai();
 }
 lampiao(F,0,11.983,0,1.624,a===2?cinza:'97d3ec');
 F.sai();
}
function casaAlta(F,x,y,z,t,e,a,i){
 const w=3.014+.174*(i%4),h=3.67+.431*(i%5);
 F.em(x,y,z,0,t,0,e);
 bloco(F,i%2?pedra:basalto,0,h*.482,0,2*w,h+.36,4.6);
 const c=a===1&&i%3===0?'964e39':ferro;
 F.cor(c).lofa([[h, w+.53,2.67],[h+1.731,.626,2.562]],4,{e:9});
 if(!a)F.cor(neve).lofa([[h+.39,w+.171,2.657],[h+1.836,.548,2.594]],4,{e:9,t0:0});
 bloco(F,ferro,0,1.348,2.32,1.557,2.748,.238);
 for(const d of D){
  bloco(F,'2d2632',d*1.989,1.934,2.315,1.27,1.248,.168);
  bloco(F,'ffcd82',d*1.989,1.991,2.423,.732,.786,.069,.819);
 }
 bloco(F,basalto,1.733,h+.563,0,.713,2.745,.738);
 F.sai();
}
function circos(cen){
 const a=cen.P.andar,S=new Sorte(38+cen.P.semente),F=new Forma(391+a);
 const todos=cen.P.salas.concat(cen.lotes.filter(p=>p.k!=='borda')),ex=e=>[min(...todos.map(s=>s[e]??s['c'+e])),max(...todos.map(s=>s[e]??s['c'+e]))];
 const meio=e=>ex(e).reduce((m,k)=>m+k,0)*.5;
 const x=meio('x'),z=meio('z'),r0=max(...todos.map(s=>hypot((s.x??s.cx)-x,((s.z??s.cz)-z)*1.09)+(s.r??s.R)*1.11))+6.97;
 const n=36,cotas=[-9.72,5.23,20.57,37.86,53.35,65.62],nivel=[3,1,0][a];
 const pt=(i,r,h)=>[x+sin(TAU*i/n)*r,h,z+cos(TAU*i/n)*r/1.09];
 const raios=Array.from({length:n},(_,k)=>r0+2.87*cos(k*TAU*5/n)+S.entre(-2.22,3.91));
 const q=(i,j,d,h)=>pt(i,raios[i%n]+j*12.04+d,cotas[j]-cotas[nivel]+h);
 const painel=(p,b,c,d,cor)=>F.cor(cor).quad(p,b,c,d);
 for(let j=0;j<=4;j++)for(let i=0;i<n;i++){
   const k=i+1,baixo=j?cotas[j-1]-cotas[j]:-33;
   const u=(d,h)=>q(i,j,d,h),v=(d,h)=>q(k,j,d,h);
   const faixa=(d,h,D,H,c)=>painel(u(d,h),u(D,H),v(D,H),v(d,h),c);
   faixa(-.374,baixo-.278,.119,-2.083,i%4===0?'394152':'41485a');
   faixa(.119,-2.083,-.663,-1.721,'242a38');faixa(-.663,-1.721,-.661,-.579,'526074');
   faixa(-.661,-.579,-.118,0,j===4?neve:aco);
   faixa(-.118,0,12.72,0,j===4?neve:'697181');
   const [X,Y,Z]=u(.079,0),t=PI+TAU*i/n;
   F.em(X,Y,Z,0,t);
   bloco(F,'313546',0,baixo*.495,0,2.69,-baixo+2.332,2.238);
   bloco(F,basalto,0,1.252,0,3.194,.635,2.571);
   if(i%(5-j)===0){bloco(F,j<2?cinza:j===4?sinal:luz,0,2.048,0,.997,1.062,.975,1.178);bloco(F,ferro,0,2.648,0,1.364,.196,1.372);}
   F.sai();
   const [cx,cy,cz]=q(i+.0,j,5.13,-.084);
   if(j===4&&!(i%6))torreDoAnel(F,cx,cy,cz,t,1.284,a);
   else if(j>=1&&(i+3*j)%5<2)casaAlta(F,cx,cy,cz,t,S.entre(.896,1.527),j>3?0:1,i+j);
   const V=u(0,0),U=v(0,0),W=hypot(X-U[0],Z-U[2]);
   // A patrulha caminha na laje contínua. Contrafortes partem do piso inferior.
   faixa(-.299,-3.343,-2.083,-3.224,ferro);
   faixa(-2.083,-3.224,-2.088,-2.749,'74666b');
   faixa(-2.088,-2.749,.023,-2.751,'848596');
   const al=(d,h,v)=>[V[0]+d*(U[0]-V[0])+v*sin(t),V[1]+h,V[2]+d*(U[2]-V[2])+v*cos(t)];
   pau(F,aco,al(0,-1.71,2.047),al(1,-1.71,2.047),.124,4);
   for(const k of [.237,.514,.769])pau(F,ferro,al(k,-2.77,2.031),al(k,-1.704,2.031),.121,4);
   F.em(X+sin(t)*.757,Y,Z+cos(t)*.757,0,t);
   const e=((i*7+j*3)%5)/5;
   F.cor(i%3?'384050':'404b63').lofa([[baixo-.096,2.533+e,2.875],[baixo*.482,2.172+e,2.59],[-3.245,1.816,2.43],[-2.807,2.177,2.65]],7);
   bloco(F,ferro,0,-3.895,1.528,3.131,.567,1.231);
   bloco(F,aco,0,-4.203,2.16,2.547,.311,.293);
   F.sai();
   const tipo=(i*11+j*3)%8;
   if(tipo<3){
     for(const a of [.315,.5,.685]){
      F.em(...al(a,baixo,.151),0,t);
      bloco(F,breu,0,3.46,0,W*.147,6.989,.694);
      bloco(F,basalto,0,7.162,.144,W*.16,.47,.679);
      if(tipo===1)bloco(F,'efaf65',0,4.113,.407,.673,2.617,.148,.432);
      F.sai();
     }
   }else if(tipo===5||tipo===3){
     F.em(...al(.5,baixo,.389),0,t);
     const h=-baixo-3.602;
     bloco(F,breu,0,h*.5,0,6.731,h,.744);
     for(const v of D){
      bloco(F,ferro,v*3.517,h*.5,.313,.578,h+.913,1.172);
      pau(F,cobre,[v*1.827,.058,.77],[v*1.827,h-.417,.77],.111,4);
     }
     bloco(F,aco,0,h,.763,7.678,.638,1.264);
     bloco(F,'80513e',0,h*(tipo===5?.42:.73),.92,4.343,1.71,1.593);
     bloco(F,'dda05f',0,h*(tipo===5?.42:.73),1.796,3.791,.213,.128,.243);
     F.sai();
   }
 }
 // Montanha negra escavada na coroa. As encostas sobem em cunha irregular.
 const curva=(m,h,d)=>Array.from({length:n},(_,i)=>pt(i,r0+d+S.entre(-4,8),h+m*(1+.67*sin(i*TAU*3/n))*.5+S.entre(-1.5,m*.371)));
 const y=cotas[4]-cotas[nivel];
 let prev=curva(2,y-16,55);
 for(const [m,h,d,cor] of [[6,3,59,ferro],[14,5,64,basalto],[31,8,70,'323946'],[74,14,89,'394458'],[57,32,98,'46516b'],[44,43,112,neve],[13,0,169,neve]]){
   const nova=curva(m,y+h,d);
   for(let i=0;i<n;i++){
    const k=(i+1)%n;
    const f=prev[i],g=prev[k],p=nova[i],q=nova[k];
    const meio=[.25*(f[0]+g[0]+p[0]+q[0])-sin(TAU*(i+.5)/n)*S.entre(.3,4.3),.25*(f[1]+g[1]+p[1]+q[1]),.25*(f[2]+g[2]+p[2]+q[2])-cos(TAU*(i+.5)/n)*S.entre(.3,4.3)];
    F.cor(cor).tri(f,p,meio);F.tri(meio,q,g);
    F.cor(i%2&&d<100?'30394f':cor).tri(p,q,meio);F.tri(meio,g,f);
   }
   prev=nova;
 }
 // Fuste entre a plataforma dos anéis e o fundo. À frente da câmara, a abóbada fecha o céu.
 if(a>0){
  const H=74+(a===1?28:0),R=r0+33;
  const raio=a===2?1.413:R*.42;
  for(let i=0;i<n;i++){
    const la=pt(i,R+18,H-33),lb=pt(i+1,R+18,H-33),ua=pt(i,raio,H+8),ub=pt(i+1,raio,H+8);
    painel(la,ua,ub,lb,i%5?'22283e':'272943');
    if(a===2)F.cor(breu).tri(ua,[x,H+10,z],ub);
  }
 }
 cen.sinais.aneis={x,z,r0,nivel};
 L.ancora(cen,F);
}

// A estrada se assenta numa língua de basalto. A boca do túnel esconde a
// mudança de rumo até o exterior da montanha. Talude e neve são camadas separadas.
function estradaNeve(cen,p,F,d,h){
 const Z=-p.d*.5+.016,alvo=min(d,168),W=.5*p.w-.241;
 const S=new Sorte(7325),n=ceil(alvo/4.39);
 const pt=u=>{
   const t=lim(.76*u/max(18,d),0,1);
   return [1.42*sin(u*.078)+u*.021,.0834*u+.362*sin(u*.065),Z-u];
 };
 const Q=(a,b,c,d,tom)=>F.cor(tom).quad(a,b,c,d);
 let ant;
 for(let i=0;i<=n;i++){
   const u=i*alvo/n,[x,y,z]=pt(u),D=2.551+.144*sin(u*.3);
   const A=[x-D,y+.043,z],B=[x+D,y+.043,z],C=[-W,y,z],E=[W,y,z];
   const L=[-W+.04,y-.297,z],R=[W-.04,y-.297,z],P=[-W,-h,z],V=[W,-h,z];
   if(ant){
    const [a,b,c,e,l,r,q,v]=ant;
    Q(a,b,B,A,i%2?'907a67':'917d6b');
    Q(c,a,A,C,neve);Q(b,e,E,B,'ccdde7');
    Q(c,C,L,l,'aac3d7');Q(E,e,r,R,'a9c2d3');
    Q(l,L,P,q,ferro);Q(R,r,v,V,'354052');
    for(const f of [.23,.766]){
      const m=(a,b,k)=>[mist(a[0],b[0],f),a[1]+.009,a[2]];
      pau(F,'675849',m(a,b),m(A,B),.043,4);
    }
   }
   ant=[A,B,C,E,L,R,P,V];
 }
 for(const v of [-1,1]){
  for(let j=0;j<ceil(min(95,alvo)/7);j++){
    const u=3.42+j*7,[x,y,z]=pt(u),g=min(1,(u+2)/25),H=(4.45+S.entre(.21,6.15))*g;
    F.em(v*(W-3.26),y,z,0,0);
    const d=S.entre(4.171,5.372);
    F.cor(j%2?'324355':'3b4a61').lofa([[-h-y,3.45,d],[-12,3.387,d-.1],[-5.573,3.936,d-.276],[-1.744,3.551,d],[H*.638,3.117,d*.891],[H,1.559,d*.486]],7);
    F.cor('cad8ed').lofa([[H*.71,3.113,d*.89],[H+.276,1.641,d*.507],[H+.512,.917,d*.28]],7,{t0:0});
    F.sai();
    if(u>67)continue;
    const X=x+v*(4.31+S.entre(-.08,.69));
    pinha(F,X,y-.164,z,S.entre(3.497,6.169));
    if(!(j%3)){
     const X=x+v*2.894;
     bloco(F,'6d5241',X,y+.638,z,.193,1.36,.202);
     bloco(F,neve,X,y+1.337,z,.236,.104,.253);
     lampiao(F,X,y+1.711,z,.81,'ffc577');
    }
  }
  for(const j of [0,1,2]){
    const z=.361-j*2.422;
    F.em(v*11.579,-.157,z);
    F.cor(j===1?'323d4d':basalto).lofa([[-h,.816,1.41],[-2.43,1.042,1.378],[.486,.987,1.382],[6.116+j*.713,.866,1.149],[8.142+.854*j,.405,.711]],6);
    F.cor(neve).lofa([[7.11+.693*j,.722,.983],[8.246+.854*j,.399,.748]],6,{t0:0});
    F.sai();
  }
 }
 if(alvo<7.83)return;
 const u=min(41.5,alvo-3.51),[x,y,z]=pt(u);
 F.em(x,y-.194,z,0,-.024);
 for(const v of D){
   const X=v*3.638;
   bloco(F,ferro,X,2.832,0,1.531,6.287,2.842);
   for(let i=0;i<5;i++)bloco(F,pedra,X,1.019*i+.452,1.457,1.213,.937,.249);
   bloco(F,bronze,X,4.923,1.429,1.583,.283,.369);
   lampiao(F,X,2.647,1.821,1.397);
 }
 bloco(F,basalto,0,6.39,0,9.362,2.738,3.457);
 bloco(F,neve,0,7.878,0,9.538,.341,3.616);
 bloqueTunel(F);
 // Estratos superiores da serra ocupam os dois lados da passagem.
 for(const v of D)for(let i=0;i<4;i++){
   const H=13.78+S.entre(2,21.52);
   F.em(v*(4.144+.91*i),i?2.5:0,-.921-2.941*i);
   const X=i===0?2.739:3.832;
   F.cor(i%2?'2f394b':basalto).lofa([[i?-1.219:6.953,X,2.13],[H*.694,X*.96,2.118],[H,.75,.562]],6);
   F.cor(neve).lofa([[H*.863,X*.694,1.38],[H+.521,.693,.642]],6,{t0:0});
   F.sai();
 }
 F.sai();
}
function bloqueTunel(F){
 bloco(F,'141a29',0,2.863,-1.421,6.032,5.533,.26);
 for(const v of D){
   pau(F,pedra,[v*3.681,3.762,1.528],[v*1.497,5.949,1.528],.481,6);
   bloco(F,'373043',v*2.376,1.586,-1.19,.331,3.174,.247);
   bloco(F,'fdcd72',v*2.371,2.17,-1.013,.234,.512,.203,.431);
 }
}
// O aviso pertence à batalha. Ele conserva o sinal bateu mesmo se o colosso
// entrar em quebra de postura no intervalo entre dois quadros de desenho.
function mecanismo() {
 return {turno:0,placa:[-100,-100],muda:-100,fim:-100,anterior:null,atacando:false};
}
function marcar(q,b,t) {
 const e=b?.ini?.find(e=>e.tipo==='x19_chefe');
 if(q.fim>=0)return;
 if(q.anterior?.bateu||e?.est==='bate'&&!q.atacando) {
   q.placa[q.turno%2]=t;
   q.turno++;q.muda=t;
 }
 q.atacando=e?.est==='bate';
 q.anterior=e?.aviso??null;
 if(q.anterior?.bateu)q.anterior=null;
 if(e?.morto||e?.est==='cai'||b?.fim==='vitoria')q.fim=t;
}
function ritmo(a,t,q) {
 const suave=x=>{x=lim(x,0,1);return x*x*(3-2*x)};
 if(a===2){
   const dt=t-q.muda,recuo=dt<.5?.25*sin(18*dt)*Math.exp(-6.4*dt):0;
   return {tempo:dt,sobe:recuo,placa:q.placa.map(u=>t-u),trava:suave((t-q.fim)*2)*(q.fim>=0)};
 }
 const tempo=(t+.016)%8.2;
 const placa=[tempo-1.13,tempo-1.67];
 const sobe=suave((tempo-1.73)/1.6)-suave((tempo-5.78)/2.21);
 return {tempo,placa,sobe:(a===0?sobe:1-sobe)*2.4,trava:0};
}
function intensidade(u){
 return u<0||u>.612?0:Math.exp(-5.18*u)*(.76+.24*cos(27*u));
}
function noLote(p,[x,y,z]){
 const [X,Z]=ponto(p,p.t,z,x);return [X,p.y+y,Z];
}
function movel(cen,p,o,F,n,t=0){
 const m=L.ancora(cen,F);m.position.set(...noLote(p,o));m.rotation.order='YXZ';m.rotation.y=p.t+t;m.name=n;
 return m;
}
function elo(F,cor='d5c39e'){
 const caminho=[[-.093,-.153,0],[-.093,.153,0],[-.051,.209,0],[.051,.209,0],[.093,.153,0],[.093,-.153,0],[.051,-.209,0],[-.051,-.209,0],[-.093,-.153,0],[-.093,-.101,0]];
 F.cor(cor,.46).curva(caminho,.048,5);
}
function corrente(cen,p,num){
 const G=new Forma(811);elo(G);
 const m=new T.InstancedMesh(G.geo(),cen.materialFundo,num),base=new T.Object3D();
 m.rotation.y=p.t;m.position.set(p.x,p.y,p.z);m.frustumCulled=false;m.name='Corrente do guincho';cen.g.add(m);
 return function mover(i,x,y,z,ang) {
   base.position.set(x,y,z);
   base.rotation.set(0,(i%2)*PI/2+.183,ang,'ZYX');base.updateMatrix();m.setMatrixAt(i,base.matrix);
   if(i===num-1)m.instanceMatrix.needsUpdate=true;
 };
}
function arcoMetal(F,x,y,z,r,e,c,n=16){
 F.em(x,y,z,PI/2);
 aro(F,c,0,0,0,r,e,n);
 F.sai();
}
function haste(F,x,y,z,r,t,cor,n=10,fl=0){
 F.em(x,y,z,PI/2);F.cor(cor,.36,fl).lofa([[-t/2,r],[t/2,r]],n);F.sai();
}
function giro(F){
 haste(F,0,0,-.114,.391,.684,'70513e');
 haste(F,0,0,.237,.613,.276,'b07749');
 haste(F,0,0,.389,.293,.143,aco,8);
 for(const z of [-.227,.227])arcoMetal(F,0,0,z,1.463,.127,ferro,24);
 arcoMetal(F,0,0,0,1.327,.105,'9a6944',24);
 for(let i=0;i<12;i++){
   F.em(0,0,0,0,0,TAU*i/12);
   bloco(F,aco,0,.839,0,.23,1.04,.334);
   bloco(F,bronze,0,1.54,.262,.393,.196,.152);
   haste(F,0,1.522,.369,.067,.103,sal,6);
   F.sai();
 }
 for(const k of D)for(const r of D)haste(F,k*.298,r*.298,.403,.052,.102,ferro,6);
}
function cestoDeFerro(F){
 arcoMetal(F,0,-.127,0,.162,.058,ferro,8);
 for(const k of D)for(const r of D)pau(F,aco,[k*.08,-.238,0],[k*.675,-.917,r*.675],.058,6);
 F.cor('884c32').lofa([[-1.94,.783],[-.895,1.021],[-.872,.932],[-1.41,.84]],10,{t1:0});
 for(let i=0;i<10;i++){
   F.em(0,0,0,0,i*TAU/10);
   pau(F,ferro,[0,-1.91,.764],[0,-.914,1.017],.061,5);
   F.sai();
 }
 for(const [y,r] of [[-1.818,.827],[-1.131,.998],[-.907,1.016]])aro(F,'363845',0,y,0,r,.083,10);
 for(let i=0;i<7;i++){
   const d=i? .539:0;
   F.em(d*cos(i*PI/3),-1.059+.067*sin(3*i)+(i?0:.236),d*sin(i*PI/3),.327,1.242*i,-.252);
   F.cor(i%2?basalto:aco,.34).lofa([[-.471,.271],[.107,.421],[.381,.226]],6);
   F.sai();
 }
}
function pesoDePedra(F){
 arcoMetal(F,0,-.11,0,.159,.061,ferro,8);
 F.cor(basalto).lofa([[-1.77,.385],[-1.59,.521],[-.456,.518],[-.274,.258]],8);
 for(const y of [-1.41,-.57])aro(F,cobre,0,y,0,.513,.069,8);
}
function posicaoElo(i,n,h){
 const r=1.50,meio=PI*r,l=3.90+h,k=6.95-h;
 const d=(i+.5)*(l+meio+k)/n-l;
 if(d<0)return [-r,8+d,2.65,0];
 if(d>meio)return [r,8-d+meio,2.65,-PI];
 const t=d/r;
 return [-r*cos(t),8+r*sin(t),2.65,-t];
}

function chapa(cen,p,i){
 const G=new Forma(380+i),[x,y,z]=p.chapas[i];
 haste(G,0,0,.067,.526,.177,ferro,12);
 haste(G,0,0,.172,.39,.098,i?'7e748f':'c1d6d5',8);
 arcoMetal(G,0,0,.158,.461,.042,bronze,12);
 const cor=i?'dd9a53':'98ecf1';
 for(let k=0;k<=i;k++)bloco(G,cor,(k-i*.5)*.192,0,.228,.114,.489,.064,.586);
 const placa=movel(cen,p,[x,y,z],G,'Bigorna '+i);
 const A=new Forma(81);A.em(0,0,.223,PI/2);aro(A,cor,0,0,0,.417,.079,12,1.681);A.sai();
 const L=movel(cen,p,[x,y,z],A,'Sinal '+i);
 cen.movimentos.push(t=>{
   const a=ritmo(cen.P.andar,t,cen.batida),u=a.placa[i],v=intensidade(u);
   placa.position.set(...noLote(p,[x,y,z-.041*v]));
   L.visible=v>.089;
   L.position.copy(placa.position);L.scale.set(1+.19*v,1+.19*v,1);
   cen.sinais.placas[i]=v;
 });
}
function maquina(cen,p){
 if(!p?.eixo)return;
 const F=new Forma(802),C=new Forma(811),E=new Forma(333);
 giro(F);cestoDeFerro(C);pesoDePedra(E);
 const A=movel(cen,p,p.eixo,F,'Roldana de ferro');
 const c=movel(cen,p,[0,0,0],C,'Cesto de minério'),e=movel(cen,p,[0,0,0],E,'Peso da mina');
 const n=40,mover=corrente(cen,p,n);
 for(const i of [0,1])chapa(cen,p,i);
 cen.movimentos.push(t=>{
   const {sobe}=ritmo(cen.P.andar,t,cen.batida);
   A.rotation.z=sobe/1.5;
   c.position.set(...noLote(p,[1.5,1.05+sobe,2.65]));
   e.position.set(...noLote(p,[-1.5,4.10-sobe,2.65]));
   for(let i=0;i<n;i++)mover(i,...posicaoElo(i,n,sobe));
   cen.sinais.cesto=1.05+sobe;cen.sinais.rodou=A.rotation.z;
 });
}
function curral(cen,F,p){
 const w=-6.84,z=5.398;
 for(const v of D){
  bloco(F,madeira,w+v*3.67,.446,z,.175,.921,1.611);
  bloco(F,aco,w+v*3.67,.931,z,.204,.125,1.637);
 }
 for(const x of [-3.098,-6.311,-8.123,-10.62]){
  bloco(F,pinho,x,.353,6.077,.171,.791,.208);
  bloco(F,neve,x,.777,6.077,.22,.132,.234);
 }
 for(const [x,b] of [[-8.363,4.56],[-3.843,1.714]])for(const h of [.198,.553])bloqueioCurral(F,x,b,h);
 for(const x of [-9.74,-8.42,-7.03,-5.673,-4.343]){
   bloco(F,'b68447',x,.039,z,1.281,.081,1.236);
 }
 for(const v of D)for(const [u,j] of [[10.96,4.938],[4.132,4.644]]){
   if(v<0)continue;
   pinha(F,(u+.438)*v,-.037,j,u>10?5.342:3.853);
 }
 p.cabras=[[-8.612,.067,z,.921],[-6.673,.068,z,1.02],[-4.412,.072,z-.079,.89]];
}
function bloqueioCurral(F,x,w,h){bloco(F,pinho,x,h,6.071,w,.107,.129);}
function cabras(cen,p){
 if(!p?.cabras)return;
 const cores=['c8ab88','ebd9bb','978476'];
 for(const [i,[x,y,z,k]] of p.cabras.entries()){
   const c=cores[i],b=new Forma(702),g=new Forma(705);
   volume(b,c,0,.709,0,.636,.389,.347);
   volume(b,osso,-.588,.788,0,.163,.133,.082);
   for(const u of D)for(const v of D){
     const a=.386*u,w=.179*v;
     pau(b,c,[a,.906,w],[a+.107*u,.411,w],.107,6);
     pau(b,ocre,[a+.107*u,.431,w],[a-.024*u,.067,w],.067,5);
     bloco(b,ferro,a-.027*u,.066,w,.177,.14,.131);
   }
   pau(g,c,[-.139,-.039,0],[.213,.454,0],.19,7);
   volume(g,c,.305,.425,0,.244,.212,.222);
   volume(g,'8a7363',.497,.362,0,.178,.112,.187);
   pau(g,'e8caa3',[.391,.297,0],[.427,.039,0],.079,5);
   for(const v of D){
     volume(g,'ceb686',.167,.421,v*.223,.142,.063,.147);
     volume(g,'cec7ad',.371,.462,v*.201,.037,.028,.037);
     g.cor('674734').curva([[.241,.586,v*.109],[.137,.774,v*.16],[-.129,.823,v*.183],[-.211,.693,v*.182]],[.065,.061,.047,.019],6);
   }
   const H=movel(cen,p,[x,y,z],b,'Cabra-Cega '+i);
   const M=movel(cen,p,[x+k*.339,y+k*.81,z],g,'Orelhas à escuta');
   H.scale.setScalar(k);M.scale.setScalar(k);
   cen.movimentos.push(t=>{
     const u=t%8.2,alerta=Math.exp(-4.627*(u-.978-i*.041)**2);
     M.rotation.z=-.582+.984*alerta+.052*sin(t*2.232+i);
     M.rotation.y=p.t-.23-.567*alerta;
     cen.sinais.alerta=alerta;
   });
 }
}
function fenda(cen,F,p){
 F.em(5.873,0,-4.261);
 F.cor(ferro).lofa([[-.17,3.317,1.039],[6.148,3.121,1.296],[10.542,2.518,.987],[14.103,1.873,.673]],7);
 F.cor('111725').curva([[-1.45,5.192,1.162],[.111,7.43,1.177],[.072,9.282,1.008],[1.471,11.784,.812]],.332,5);
 F.sai();
}
function morcegos(cen,p){
 if(!cen.P.andar||!p)return;
 for(let i=0;i<5;i++){
   const b=new Forma(341+i),a=new Forma(365+i),d=new Forma(395+i);
   volume(b,'66586a',0,0,0,.119,.086,.276);
   volume(b,'3d354b',0,.021,.187,.103,.117,.124);
   for(const v of D){
    const G=v<0?a:d;
    pau(b,negro,[.052*v,.088,.217],[.089*v,.199,.192],.033,5);
    const pt=[[.031,0,.142],[.345*v,.094,.219],[.671*v,.153,.168],[.786*v,.087,-.168],[.531*v,.091,-.096],[.387*v,.014,-.237],[.18*v,.027,-.136],[.068*v,0,-.216]];
    for(let j=1;j<pt.length-1;j++){
      G.cor(j%2?'7c7689':'7d7c8d').tri(pt[0],pt[j],pt[j+1]);G.tri(pt[0],pt[j+1],pt[j]);
    }
   }
   const M=[b,a,d].map((G,j)=>movel(cen,p,[0,0,0],G,'Morcego-de-Cinza '+i+'.'+j));
   cen.movimentos.push(t=>{
     const u=t-i*.083,v=.791*i,w=(u+.078)%8.2;
     const l=1/(1+Math.exp(-12*(w-1.542)))/(1+Math.exp(4*(w-5.86)));
     const X=4.91+2.73*cos(v)+1.84*sin(1.532*u)-3.53*l,Y=5.32+.47*i-.471*cos(u*2+v)+1.137*l,Z=5.064+.35*i+.724*sin(u*2.298);
     const y=p.t+1.216-2.457*l-.67*cos(v+u*1.673);
     for(let j=0;j<3;j++){M[j].scale.setScalar(1.137);M[j].position.set(...noLote(p,[X,Y,Z]));M[j].rotation.y=y;M[j].rotation.z=(j===1?-1:j===2?1:0)*.931*sin(12.89*u);}
     cen.sinais.desvio=l;
   });
 }
}
function escuta(F,p){
 if(!p.selos)return;
 const [X,Y,Z]=p.ancora;
 // A argola superior transmite a tração à tesoura presa no tirante.
 const H=Y+15.765;
 arcoMetal(F,X,H,Z+.087,.264,.095,bronze,11);
 bloco(F,ferro,X,H+.431,Z-4.623,1.028,.783,10.569);
 bloco(F,aco,X,H+.774,Z-4.683,1.309,.183,10.512);
 for(const d of D){
   pau(F,ferro,[X,H+.528,Z-.732],[X+d*5.826,H-6.566,Z-10.136],.381,6);
   bloco(F,basalto,X+5.826*d,H-9.574,Z-10.136,1.762,8.328,1.688);
   bloco(F,bronze,X+5.826*d,H-5.914,Z-10.136,1.961,.463,1.879);
   // Cunhas entre a boca de cada cofre e o maciço que segura a tesoura.
   for(let i=0;i<5;i++){
     const x=2.411*i+1.159,Y=16.094-i*1.471+.852*cos(d+2.48*i);
     F.em(d*x,0,-5.059);
     F.cor(i%2?'394159':'444961').lofa([[-.218,1.772,2.037],[.564*Y,1.753,2.016],[Y-.953,1.184,1.697],[Y,.741,.831]],6);
     F.sai();
   }
 }
 for(const z of [Z+.256,Z-1.11,Z-4.781,Z-9.377])bloco(F,cobre,X,H+.462,z,1.327,1.014,.157);
 for(const [x,y,z,t=0] of p.selos){
  F.em(x,y,z,0,t);
  for(let j=0;j<11;j++){
    const h=(j-5)*.369;
    haste(F,0,h,.042,.171,.118,'846668',4,.165);
    haste(F,0,h,.111,.131,.072,'ba94ff',4,.772);
    bloco(F,'513863',0,h,.148,.038,.113,.044);
  }
  F.sai();
 }
}
function vigilia(cen,p){
 if(!p?.brasa)return;
 const G=new Forma(81);
 brilho(G,[0,0,0],[.206,.548],'9671ff');brilho(G,[.03,.015,.111],[.118,.328],'a4e8ff');
 const H=movel(cen,p,p.brasa,G,'Brasa-de-Luto');
 if(cen.P.andar===2)for(const [i,o] of p.guardas.entries()){
  const A=new Forma(84+i);
  A.cor('474256').lofa([[-.031,.406,.298],[.257,.357,.275],[1.416,.337,.223],[1.532,.092]],7);
  A.cor('796c91').lofa([[1.324,.402,.268],[1.812,.297,.233],[1.983,.04,.044]],7);
  bloqueioEco(A);
  for(const d of D){
    pau(A,'746591',[.249*d,1.326,.03],[.063*d,1.013,.21],.097,6);
    bloco(A,cinza,.066*d,1.583,.247,.055,.031,.056,.672);
  }
  A.cor('bd8758',.523).lofa([[1.29,.385,.267],[1.349,.393,.277]],7,{t0:0,t1:0});
  pau(A,bronze,[-.144,.273,.241],[0,.096,.282],.036,4);
  pau(A,bronze,[.144,.273,.241],[0,.096,.282],.036,4);
  for(let j=0;j<3;j++)bloco(A,cinza,0,.507+j*.166,.279,.149,.051,.065,.483);
  movel(cen,p,o,A,'Eco-de-Vigília '+i,i?-.174:.153);
 }
 cen.movimentos.push(t=>{
    const f=.92+.072*sin(t*7.17)+.036*cos(t*12.31);
    H.scale.set(1,f,1);H.rotation.z=.077*sin(t*8.312);cen.sinais.brasa=f;
 });
}
function bloqueioEco(F){
 bloco(F,'2b2336',0,1.569,.199,.264,.213,.09);
 bloco(F,cobre,0,1.177,.222,.128,.24,.131);
}
function toques(cen,p){
 if(!p?.ancora)return;
 for(const i of [0,1])chapa(cen,p,i);
 const [x,y,z]=p.ancora,n=41,mover=corrente(cen,p,n);
 const R=new Forma(953);
 arcoMetal(R,0,.059,.11,.311,.094,bronze,11);
 haste(R,0,0,-.019,.171,.456,aco,8);
 const M=movel(cen,p,p.ancora,R,'Olhal do anel fundo');
 const H=new Forma(913);bloco(H,cobre,0,0,0,1.277,.247,.364);
 bloqueioTrava(H);
 const L=movel(cen,p,p.ancora,H,'Trava da corrente');
 cen.movimentos.push(t=>{
  const q=ritmo(2,t,cen.batida),h=q.sobe;
  M.position.set(...noLote(p,[x,y+h,z]));
  L.position.set(...noLote(p,[x-1.13*(1-q.trava),y+.226,z+.371]));
  for(let i=0;i<n;i++)mover(i,x+h*sin(PI*i/n),y+.514+h+i*.375,z+.121,0);
  cen.sinais.trava=q.trava;cen.sinais.turno=cen.batida.turno;
 });
}
function bloqueioTrava(F){
 for(const d of D)bloqueioDente(F,d);
}
function bloqueioDente(F,d){bloco(F,ferro,d*.541,.008,0,.14,.36,.424);}
const horas=[
 ['326695','a9d5ee','faf4d6','b5c9db','ffe7be','dbeeff','e3d8ce','384861',3.618,1.037,.00441],
 ['13192e','2d4163','7793ad','46587c','c5d8ff','cbd9ff','b69c8a','20283e',2.996,1.054,.00426],
 ['100f22','282643','443e6e','352d57','ccbcfb','b6b4ef','9988a7','1c1d32',2.813,1.122,.00438]
];
const pisos=['7a8595','686777','665e76'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 B.MARCOS.x19(cen,F,p);
 apoioDeFundo(cen,p,F);
 if(p.k==='portao')curral(cen,F,p);
 if(p.k==='guincho'&&cen.P.andar)fenda(cen,F,p);
 if(p.k==='camara')escuta(F,p);
 F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.mina.salas[s.id],pad=[5,0,4][a];
 apoio(cen,s,F);
 if(s.saida)pisoDaEscada(cen,s,K,pad,pisos[a],ferro,pedra);
 else L.esplanada(cen,s,K,pisos[a],pad,s.tipo==='arena'?'968e92':ferro,a===2?basalto:pedra,pad);
 for(const v of u.pain)recorte(cen,s,F,v,()=>{
   peitoril(cen,s,F,v);
   if(v.modelo)posto(cen,v,F);
   if(v.k)marco(cen,v.lote,F);
 });
 mobilia(cen,s,F);
}
B.CENARIOS.x19=class Drumhuldar extends B.CENARIOS.x19{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.mina.lotes;this.nivel=P.mina.nivel;
   this.fauna={};this.sinais={placas:[0,0]};this.batida=mecanismo();this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:1.04,
     dir:[-c.dz*.612-c.dx*.28,1.04,c.dx*.612-c.dz*.28],lua:[sin(t-.486),a?.18:.31,cos(t-.486)],tamLua:.104,sol:a===0,
     corLua:luz,est:[.018,.15,.784][a],grade:{exp,sat:1.037}};
   this.k.luz=['ffcd86','a4bfff','cf9cff'][a];
   this.paletaFonte=[basalto,pedra,bronze,'7cefe3'];
   for(const p of P.luzes){p.f=[.47,.812,1.069][a];p.cor=[0xffbe56,0xbdb3ff,0xc68dff][a];}
 }
 atualiza(dt,b){this.heroi=b?.her;this.batalha=b;if(this.P.andar===2)marcar(this.batida,b,this.tempo.value);super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)preparar(this,q);
   this.mar.position.y=this.nivel;
   this.mar.visible=false;circos(this);
   const b=this.P.mina;
   maquina(this,b.guincho);cabras(this,b.portao);morcegos(this,b.guincho);vigilia(this,b.brasa);toques(this,b.camara);
 }
};
})(window.BT,window.THREE);
