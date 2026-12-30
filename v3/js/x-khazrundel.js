// Khazrundel · Luz e sal
// https://bonfiretales.com.br/mundo/regioes/khazrundel/
// A borda de pedra dos vidreiros domina os canais e a turfeira das vigílias.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,cabo,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const ferro='273943',breu='1c1d34',aco='658893',cobre='ac643b',bronze='ca9453',madeira='594032',pinho='896247',ocre='b58558',osso='fce9c9',vidro='2e85b1',fundo='244455',junco='939351',musgo='667447',mar='266e74',luz='ffe599',sal='e5ede0',sinal='8ceaff',basalto='4a515c',pedra='7e827b',cal='c8c0a7',negro='241f32';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const trabalho=[
 ['sal','horto','tubos','fonte','vidro','essencias','intendente'],
 ['semente','moagem','escudo','fonte','ralo','pesagem','vento'],
 ['vigilia','turfa','vela','fonte','espinha']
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
 for(const q of P.brejo.lotes)if(!separado(A,poligono(q),1.97))return false;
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
 const {s,rumo,pain}=h,a=P.andar,b=P.brejo;
 function margem(k,w,d,angulo){
  const nota=v=>4.68*cos(v.rumo-angulo)+1.85*min(1,v.w/w)-.31*abs(sin(v.rumo-v.t));
  const faces=pain.filter(v=>!v.saida&&!v.k&&v.w>1.9).sort((u,v)=>nota(v)-nota(u));
  for(const recuo of [2.876,1.09,4.925,6.78,9.42,14,18,23])for(const v of faces){
   for(const l of [0,-1.4,1.4,-3,3,-5,5]){
    if(abs(l)>v.w*.44)continue;
    const [x,z]=ponto(v,v.t,recuo+d*.5,l),p={k,x,y:s.y,z,t:v.t+PI,w,d,r:hypot(w,d)*.5,id:s.id,recuo,l};
    if(!livre(P,p,.83))continue;
    if(k!=='estufa'){
      const [x,z]=ponto(p,p.t,-d*.5-5.004);
      if(!livre(P,{k:'borda',x,z,t:p.t,w:w-.08,d:6,r:hypot(w-.08,6)*.5},.71))continue;
    }
    Object.assign(v,{k,lote:p});b.lotes.push(p);b[k]=p;
    return;
   }
  }
  throw Error('Sem margem em '+[P.semente,a,k]);
 }
 if(a===0&&!s.id)margem('cisterna',25.1,11.48,rumo+1.024);
 if((a===0&&s.id===1)||(a===1&&!s.id))margem('estufa',16.86,9.76,rumo-1.052);
 if(a===1&&s.id===1)margem('galeria',21.2,13.72,rumo+.828);
 if(a===2&&s.tipo==='arena')margem('ossario',24.95,11.63,rumo);
 const base=b.cisterna||b.galeria||b.ossario;
 if(base?.id===s.id){
  for(const d of [22,17,12,8,6]){
    const w=base.w-.08,[x,z]=ponto(base,base.t,-(base.d+d)*.5-2.004);
    const p={k:'borda',x,y:s.y,z,t:base.t,w,d,r:hypot(w,d)*.5,id:s.id};
    if(!livre(P,p,.71))continue;
    b.lotes.push(p);b.borda=p;break;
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
   v.modelo=tipo;v.banca=p;P.brejo.lotes.push(p);return v;
  }
 };
 h.frente=reservar(obra,rumo+(s.id%2?.78:-.83),7.24,4.68);
 if(s.R>14)reservar(['analise','mo','lamparina'][P.andar],eixo-1.74,5.46,3.92);
 if(s.R>17&&P.andar!==2)reservar(P.andar?'moinho':'estame',rumo+1.25,6.38,4.28);
}
function agrupar(P){
  const nivel=min(...P.salas.map(s=>s.y))-[1.46,1.36,1.24][P.andar];
  // A fonte e os demais pontos de interesse já são sólidos antes
  // da distribuição dos adereços. Sua reserva inclui o raio de cada um.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const brejo=P.brejo={lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  for(const h of brejo.salas)lotes(P,h);
  for(const h of brejo.salas)repartir(P,h);
  for(const s of P.salas){
    const h=brejo.salas[s.id];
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
  m.customProgramCacheKey=()=>'sobrebrejo-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.061; float tre=');
    if(q.s.tipo==='arena'){
      const p=cen.P.brejo.ossario;
      s.uniforms.uOsso={value:new T.Vector4(p.x,p.y,p.z,p.t)};
      s.fragmentShader='uniform vec4 uOsso;\n'+s.fragmentShader.replace('float tre=',`
        vec3 porta=vW-uOsso.xyz;
        porta.xz=mat2(cos(uOsso.w),sin(uOsso.w),-sin(uOsso.w),cos(uOsso.w))*porta.xz;
        if(abs(porta.z-1.2)<.004&&abs(porta.x)<5.94&&porta.y>0.&&porta.y<11.79){
          vec2 d=(porta.xy-vec2(0.,7.94))*vec2(.142,.201);
          float brilho=exp(-1.024*dot(d,d));
          float brasa=exp(-.126*dot(abs(porta.xy)-vec2(6.25,4.41),abs(porta.xy)-vec2(6.25,4.41)));
          float t=.971+.029*sin(3.14*uTempo+.426*porta.x);
          totalEmissiveRadiance+=(vec3(.068,.105,.163)*brilho+vec3(.141,.061,.017)*brasa)*t;
        }
        float tre=`);
    }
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
  piso.customProgramCacheKey=()=>'sal-da-turfa-'+a+(arena?'-rampa':'');
  piso.onBeforeCompile=function(s){
    pigmento.call(this,s);
    if(arena){
      // A rampa do círculo é talhada em pedra fosca. A água escorre ao sopé.
      s.fragmentShader=s.fragmentShader.replace('float musgo=', 'if(k==5&&!ponte)poca=0.; float musgo=')
        .replace('float roughnessFactor=', 'float roughnessFactor=(k==5&&!ponte)?.923:')
        .replace('totalEmissiveRadiance+=uVeia.rgb*veia*', 'if(k==5&&!ponte)totalEmissiveRadiance+=diffuseColor.rgb*.151; totalEmissiveRadiance+=uVeia.rgb*veia*');
    }
    s.fragmentShader=s.fragmentShader.replace('// veias da bruma',`

      float trilha=f2(q*vec2(.39,.073)+.2*gr);
      float cal=smoothstep(.662,.913,trilha+.11*gg)*(1.-jun*.7);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.356,.492,.33),cal*.24);
      if(!ponte){
        float t=length(c);
        float fio=(1.-smoothstep(.026,.119,abs(t-5.16)))*.5;
        float aro=(1.-smoothstep(.04,.136,abs(t-5.58)))*.32*step(.0,sin(12.*atan(c.y,c.x)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.743,.839,.653),(fio+aro)*smoothstep(.175,.55,gr));
      }
      // veias da bruma`);
  };
}
// O mesmo aro nas peças da bota, da rede e do ossário.
function selo(F,x,y,z,r,i,ativo=false){
 F.em(x,y,z,PI/2,0,0,r);
 F.cor('835531',.53).lofa([[-.124,.926],[-.061,.996],[.051,.994],[.143,.853]],12);
 F.cor(ativo?sinal:vidro,.29,ativo?1.23:.53).lofa([[.121,.786],[.172,.783]],12,{t0:0});
 F.cor(bronze,.36).lofa([[.131,.311],[.256,.346]],6);
 for(let j=0;j<3;j++){
  F.em(0,.173,0,0,i*.31+TAU*j/3);
  bloco(F,'f4c675',0,0,.537,.173,.116,.574,.32);F.sai();
 }
 F.sai();
}
function vidroDeMedida(F,x,y,z,e,tom=sinal){
 F.em(x,y,z,0,0,0,e);
 F.cor(ferro,.34).lofa([[-.015,.321],[.124,.354]],8);
 F.cor(vidro,.37,.14).lofa([[.073,.335],[.619,.374],[.87,.142],[1.076,.147]],8);
 F.cor(tom,.22,.162).lofa([[.393,.373],[.675,.39],[.728,.302]],8,{t0:0});
 for(let i=0;i<4;i++)bloco(F,sal,-.067,.236+.117*i,.348,i%2?.162:.238,.018,.045);
 F.cor(bronze,.18).lofa([[.999,.179],[1.107,.189],[1.151,.12]],8);
 F.sai();
}
function cesto(F,x,y,z,e){
 F.em(x,y,z,0,0,0,e);
 F.cor('b38a51').lofa([[-.026,.326],[.354,.434],[.62,.437],[.61,.356],[.408,.307]],9,{t1:0});
 F.cor(musgo).lofa([[.37,.323],[.68,.385],[.781,.138]],7);
 for(let i=0;i<3;i++)aro(F,'644024',0,.126+.21*i,0,i?.407:.354,.041,9);
 F.sai();
}
function cogumelo(F,x,y,z,e,tom='bd5642'){
 F.em(x,y,z,0,0,0,e);
 F.cor('efcea2').lofa([[-.032,.176],[.274,.105],[.522,.138]],5);
 F.cor('efb577').lofa([[.423,.187],[.491,.448]],7);
 F.cor(tom,.1,.124).lofa([[.48,.442],[.551,.456],[.755,.22],[.784,.049]],7);
 F.sai();
}
function canteiro(F,r){
 F.cor(pinho).lofa([[.185,r-.233],[.656,r-.176],[.723,r-.321],[.61,r-.423]],28,{t0:0,t1:0});
 F.cor(ferro,.21).lofa([[.475,r-.238],[.558,r-.129]],28,{t0:0,t1:0});
 F.cor('3c695c',.16,.097).lofa([[.386,r-.325],[.58,r-.332]],28,{t0:0});
 for(const [x,z,e] of [[-.19,.12,.62],[.53,.24,.29],[-.51,-.48,.27]]){
  F.em(x*r,.557,z*r,0,.624,0,e*r);
  F.cor('515036').lofa([[-.047,.72],[.124,.657],[.217,.49]],9);
  F.cor(musgo).lofa([[.178,.524],[.249,.49]],8);
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,i*2.399);
    cogumelo(F,0,.231,.283,.34+.61*(i%2));F.sai();
  }
  F.sai();
 }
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
function moinho(F,e=1){
 F.em(0,0,0,0,0,0,e);
 F.cor(pedra).lofa([[-.022,.824],[.469,.891],[.521,.839]],10);
 F.cor(cal).lofa([[.499,.846],[.78,.851],[.856,.782]],10);
 F.cor(ferro).lofa([[.83,.212],[1.023,.205]],7);
 bloco(F,pinho,.324,.977,0,1.103,.126,.129);
 bloco(F,bronze,.806,1.181,0,.113,.482,.128);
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
   }else if(p.t==='lago')canteiro(F,r);
   else{
    const q=j++%3;
    F.em(0,.217,0);
    if(a===2)vigia(F,1.63+.27*q);
    else if(p.t==='arvore')cogumelo(F,0,0,0,1.136,q===2?'8a85e0':'bc5431');
    else if(p.t==='biombo')moinho(F);
    else if(p.t==='suporte')saco(F,0,0,0,1.078,'d1b995');
    else if(p.t==='coluna')vidroDeMedida(F,0,0,0,1.31);
    else if(!q)vidroDeMedida(F,0,0,0,min(r*2.366,1.62));
    else if(q===1)cesto(F,0,0,0,r*1.97);
    else saco(F,0,0,0,min(1.08,r*1.388),'d8c299');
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
  lampiao(F,u,3.125,.821,1.19,a?sinal:luz);
 }
 bloco(F,ferro,0,5.112,0,7.13,.627,1.54);
 bloco(F,cal,0,5.47,0,7.445,.181,1.756);
 for(let i=0;i<3;i++)bloco(F,a?sal:vidro,0,5.886+i*.218,0,6-i*1.56,.264,1.654);
 F.em(0,5.438,.874,PI/2);
 F.cor(ferro).lofa([[-.116,.986],[.072,.927]],8);
 for(const d of D)pau(F,sinal,[d*.559,.106,-.193],[0,.106,.45],.097,5,1.1);
 F.sai().sai();saida(cen,s,a?0x91ffe9:0xffdb85);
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
  const ini=max(c.sa+.42,lado(sa,-w,1),lado(sa,w,1)),fim=min(c.sb-.42,lado(sb,-w,-1),lado(sb,w,-1));
  const n=max(2,ceil((fim-ini)/(a===2?5.2:4.66)));
  for(const d of D){
    const J=faixas(w*d),R=[J[0],...Array.from({length:n+1},(_,j)=>pt((w+.26)*d,mist(ini,fim,j/n))),J[3]];
    for(let j=0;j<R.length;j++){
      const p=R[j],h=(r,y)=>[r[0],r[1]+y,r[2]];
      if(j){
        const q=R[j-1],l=hypot(p[0]-q[0],p[2]-q[2]);
        if(l>.04){
          const m=[p,q,h(q,-.68),h(p,-.68)];
          F.cor(madeira).quad(...m);F.quad(...m.reverse());
          pau(F,a===1?ferro:madeira,h(q,-.35),h(p,-.35),.31,5);
          pau(F,a===2?bronze:pinho,h(q,1.037),h(p,1.037),.11,6);
          if(!a)cabo(F,h(q,.712),h(p,.712),min(.266,l*.075),.073,'c3ad7e');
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
      bloco(F,a===1?basalto:ferro,0,.24,0,esp,2.06,esp);
      for(const y of [1.187,-.14])bloco(F,bronze,0,y,0,esp+.08,.108,esp+.089);
      if(luzLivre&&(ponta||j===1+round(n/2)))lampiao(F,0,1.69,0,.85,a?'92e5ed':'ffca73');
      F.sai();
      if(d<0||j%2&&!ponta)continue;
      const G=p[1]-cen.nivel+1.3;
      F.em(...pt(0,u),0,t);
      bloco(F,ferro,0,-.61,0,w*2+1.15,.42,.49);
      for(const e of D){
        const x=(w-.44)*e;
        bloco(F,a?basalto:pinho,x,-G*.5-.41,0,.82,G,.89);
        for(const y of [-.94,-2.16])bloco(F,aco,x,y,0,.95,.24,1.05);
        pau(F,ferro,[x,-3.23,0],[.33*e,-.67,0],.19,5);
      }
      F.sai();
    }
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
// A linha do corrimão fica além da borda percorrível, inclusive nas curvas.
function apoio(cen,s,F){
 const a=cen.P.andar;
 const anel=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
 let inf=anel(0,-.012);
 for(const [d,h,cor] of [[.097,-.17,a===1?pedra:madeira],[.109,-.54,ferro],[.146,-.61,bronze],[.116,-.894,a===2?negro:basalto],...a===0?[]:[[.122,-1.276,pedra],[.173,-1.435,a===2?musgo:cal],[.217,-14,basalto]]]){
  const prox=anel(d,h);
  for(let j=0;j<inf.length;j++){
   const i=(j+1)%inf.length,Q=[inf[j],inf[i],prox[i],prox[j]];
   if((inf[i][2]-inf[j][2])*(inf[j][0]-s.cx)<(inf[i][0]-inf[j][0])*(inf[j][2]-s.cz))Q.reverse();
   F.cor(cor).quad(...Q);
  }
  inf=prox;
 }
 if(!a)for(const [x,z] of s.f.pts){
   const h=s.y-cen.nivel+1;
   bloco(F,madeira,x,s.y-h*.5-.317,z,.74,h,.77);
   bloco(F,basalto,x,s.y-1.039,z,.93,.295,.952);
 }
}
function peitoril(cen,s,F,v){
 const a=cen.P.andar,W=v.w*.5;
 F.em(v.x,v.y,v.z,0,v.t+PI);
 function grade(x,w,baixo=false){
  if(w<.072)return;
  const h=baixo?.615:a===1?1.116:.94,n=max(1,round(w/3.62));
  F.em(x,0,-.157);
  bloco(F,a===2?negro:a?basalto:madeira,0,.077,0,w+.089,.291,.348);
  if(a)bloco(F,a===1?pedra:'35354b',0,h*.45,0,w+.075,h-.07,.289);
  bloco(F,a===1?cal:a?pedra:pinho,0,h,0,w+.08,.13,.397);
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
 const {w,d}=p,h=p.y-cen.nivel+1.131,g=p.recuo||1.108,x=p.l||0;
 const estacas=p.k==='estufa'||(!cen.P.andar&&p.k!=='cisterna');
 if(p.k==='estufa'){
  for(const x of D)for(const z of D)for(const l of [6.978,3.42,1.20]){
    bloco(F,madeira,x*l,-h*.5-.064,z*3.92,.421,h,.428);
    bloco(F,ferro,x*l,-.44,z*3.92,.483,.162,.489);
  }
  for(const z of D)bloco(F,pinho,0,-.296,z*3.92,14.63,.282,.328);
  for(const u of D)bloco(F,ferro,x+.84*u,-.237,4.19+g*.5,.193,.333,g+1.519);
  bloco(F,pinho,x,-.017,4.11+(d*.5-4.11+g)*.5,2.12,.162,d*.5-4.11+g);
  return;
 }
 bloco(F,estacas?pinho:pedra,0,-.227,0,w,.452,d);
 bloco(F,ferro,0,-.48,0,w-.063,.172,d-.087);
 if(estacas){
  const n=max(2,ceil(w/4));
  for(let i=0;i<=n;i++)for(const u of D){
    const v=(w-.836)*(i/n-.5),z=(d*.5-.413)*u;
    bloco(F,madeira,v,-h*.5-.092,z,.623,h,.618);
    bloco(F,aco,v,-.69,z,.697,.206,.674);
    if(i<n)pau(F,madeira,[v,-1.582,z],[v+1.27,-.486,z],.165,5);
  }
 }else{
  bloco(F,basalto,0,-h*.5-.182,0,w-.111,h,d-.121);
  if(h>2.07)bloco(F,musgo,0,1.04-h,0,w-.072,.617,d-.079);
 }
 for(const m of D)bloco(F,ferro,x+.77*m,-.352,d*.5+g*.5,.191,.398,g+.432);
 const n=ceil(g/.417);
 for(let j=0;j<n;j++)bloco(F,estacas?pinho:pedra,x,-.09,d*.5+g*(j+.5)/n,2.414,.172,g/n-.013);
}
function arquivolta(F,x,z,largura,altura,prof){
 F.em(x,0,z);
 const w=largura*.5;
 for(const u of D){
  bloco(F,basalto,u*(w+.386),altura*.5,0,.791,altura,prof);
  for(const y of [.36,altura-.23])bloco(F,cal,u*(w+.386),y,0,.934,.406,prof+.112);
  pau(F,pedra,[(w+.316)*u,altura-.876,0],[(w-.638)*u,altura+.136,0],.39,5);
 }
 bloco(F,pedra,0,altura+.257,0,largura+1.654,.542,prof);
 bloco(F,bronze,0,altura+.34,.017,.576,.841,prof+.224);
 F.sai();
}
function velhaVigia(F,x,z,h){
 F.em(x,-.18,z,0,0,0,h/4.982);
 F.cor(breu,.189).lofa([[-.117,1.039],[.756,.937],[1.51,.693],[4.537,.475],[5.073,.062]],6,{e:3.45});
 for(let j=0;j<2;j++)F.em(0,2.89,0,0,PI*j).cor(sal,0,.313).curva([[-.293,2.947-2.89,.513],[0,.572,.493],[.293,.058,.513],[0,-.492,.579],[-.293,.058,.513]],.062,4).sai();
 F.cor(bronze,.381).lofa([[1.161,.867],[1.386,.786]],6,{e:3.45});
 F.sai();
}
function posto(cen,v,F){
 const p=v.banca,{k,w,d}=p,a=cen.P.andar;
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 if(!a){
   const h=k==='vidro'||k==='tubos'?4.42:2.826;
   for(const x of D)for(const z of D)bloco(F,madeira,x*(w*.5-.417),h*.5,z*(d*.5-.46),.217,h,.209);
   for(const u of D){
    F.em(0,h+.534,u*d*.24,u*.436);
    bloco(F,k==='vidro'?vidro:mar,0,0,0,w+.02,.142,d*.566,.172);
    for(const x of D)bloco(F,bronze,x*(w*.5-.22),.062,0,.162,.154,d*.569);
    F.sai();
   }
   mesa(F,w*.742,1.058,.314,1.122,pinho);
   if(['horto','estame','semente'].includes(k)){
    for(const x of [-1.31,0,1.34]){cesto(F,x,1.051,.324,.908);cogumelo(F,x,1.711,.334,.91,x?'a85244':'c78e52');}
   }else if(k==='sal'||k==='intendente'){
    for(const x of D)saco(F,x*1.168,1.056,.412,.731,'c3b797');
    ordem(F,0,1.057,.404,.074,.936);
   }else{
    for(let i=-2;i<=2;i++)vidroDeMedida(F,i*.743,1.047,.375,i%2?1.012:.689,i%2?sinal:'d9f788');
    if(k==='tubos'||k==='vidro')for(let i=0;i<3;i++)
     F.cor(vidro,.33,.282).curva([[-w*.445,1.702+i*.363,-.764],[0,2.16+i*.363,-.764],[w*.445,1.702+i*.363,-.764]],.121,6);
   }
 }else if(a===1){
   const h=k==='vento'||k==='moagem'?6.172:3.838;
   arquivolta(F,0,-.861,w-2.03,h-.753,1.374);
   bloco(F,basalto,0,h*.458,-1.574,w-.44,h*.964,.263);
   for(const u of D)bloco(F,pedra,u*(w*.5-.469),h*.481,-1.134,.526,h*.973,1.88);
   bloco(F,ferro,0,h-.064,-1.133,w,.267,2.171);
   bloco(F,'476978',0,h+.127,-1.093,w-.286,.179,1.884);
   for(const u of D)bloco(F,basalto,u*(w*.5-.452),-1.513,d*.39,.701,3.184,.768);
   for(const j of [1,2,3])bloco(F,pedra,0,-.414-.419*j,d*.5,w-.027,.397,.143);
   if(k==='vento'||k==='escudo'||k==='ralo'){
     for(let i=0;i<6;i++)bloco(F,ferro,0,1.122+i*.512,-1.375,w-2.28,.242,.227);
     for(const u of D)bloco(F,'a53d31',u*(w*.5-.66),1.521,-.095,.61,.433,.144);
   }else moinho(F,1.422);
   for(const u of D)saco(F,u*(w*.5-.923),.001,.853,.917,'c8b78d');
 }else{
   velhaVigia(F,0,-.717,k==='espinha'?7.8:5.788);
   for(const u of D){
    const x=u*(w*.5-.707);
    bloco(F,negro,x,.771,.233,.938,1.65,1.018);
    lampiao(F,x,2.133,.233,1.34,luz);
   }
   if(k==='vigilia'||k==='turfa')for(const u of D)saco(F,u*.714,0,1.224,.742,'c8bca5');
 }
 F.sai();
}
// A Borda de Pedra fica atrás do último tanque e encima o caminho das galerias.
function vidraria(F,x,y,z,e=1){
 F.em(x,y,z,0,0,0,e);
 bloco(F,cal,0,1.527,0,4.05,3.07,3.54);
 bloco(F,pedra,0,.284,0,4.18,.618,3.623);
 for(const d of D){
   F.em(d*1.146,3.56,0,0,0,-d*.527);
   bloco(F,'245588',0,0,0,2.722,.23,4.122,.087);
   for(const r of D)bloco(F,ferro,0,.062,r*1.918,2.75,.267,.132);
   F.sai();
   bloco(F,bronze,d*1.314,1.742,1.774,.941,1.379,.205);
   bloco(F,'6fc9fa',d*1.314,1.743,1.849,.725,1.117,.171,.418);
   bloco(F,aco,d*1.314,1.743,1.954,.083,1.157,.086);
 }
 F.cor('24679a').chapa([[-2,3.04],[2,3.04],[0,4.309]],3.545);
 bloco(F,madeira,0,1.17,1.845,.973,2.341,.137);
 bloco(F,ferro,0,1.232,1.941,.072,2.397,.087);
 bloco(F,basalto,-1.362,4.046,-.804,.593,2.07,.607);
 bloco(F,cal,-1.362,5.061,-.804,.712,.223,.721);
 F.sai();
}
function patamar(F,x,z,w,d,y,h){
 F.em(x,0,z);
 bloco(F,'655949',0,(h+y)*.5,0,w,h-y,d);
 for(let i=0;i<3;i++){
  const g=(h-y)*(.21+i*.247)+y;
  if(g>h-.8)continue;
  for(let j=0;j<4;j++){
   const q=w*.225,u=q*(j-1.5);
   F.em(u,g,d*.5-.114,0,0,.09*sin(i*22.13+j*8));
   bloco(F,['736853','79694e','685d4d','847254'][(i+j)%4],0,0,0,q-.078,.348+.26*sin(i+j),.697);
   F.sai();
  }
 }
 bloco(F,'5f7048',0,h-.366,.041,w+.282,.632,d+.265);
 bloco(F,pedra,0,h-.049,.058,w+.314,.115,d+.293);
 for(let i=0;i<w/2;i++){
  const a=(i+.55)*1.911-w*.5,b=.423+.681*abs(sin(2.314*i));
  volume(F,i%2?'76813c':'4c6535',a,h-.485,d*.5+.074,.754,b,.335);
 }
 F.sai();
}
function bordaAlta(cen,F,p){
 const h=cen.nivel-p.y-.8,w=p.w*.5;
 // O patamar de captação fica no mesmo eixo do primeiro tanque.
 const d=cen.P.brejo.borda.d;
 const profundo=d>=17;
 const z=profundo?-15.96:-10.268,D1=profundo?8.34:4.412;
 patamar(F,-8.417,z,7.791,D1,h,10.711);
 patamar(F,-.188,z-.944,8.099,D1-.612,h,7.836);
 patamar(F,7.989,z-.809,7.998,D1-.567,h,4.485);
 if(profundo){
  torreDeVidro(F,-8.217,11.279,z-1.16,.824);
  vidraria(F,-1.267,7.812,z-.611,1.187);
  vidraria(F,6.404,4.472,z-1.173,.937);
  vidraria(F,10.072,4.464,z-1.6,.719);
  for(const [x,y,l] of [[-4.216,10.711,7.836],[3.877,7.836,4.485]]){
   const n=11;
   for(let j=0;j<n;j++)bloco(F,pedra,x+.334*j,y-(j+.5)*(y-l)/n-.126,z+2.176,.343,.369,1.276);
   for(const v of D)pau(F,madeira,[x,y+.712,z+2.176+v*.58],[x+3.42,l+.712,z+2.176+v*.58],.087);
   for(const j of [0,5,10])for(const v of D)
     bloco(F,madeira,x+.334*j,y+.321-j*(y-l)/n,z+2.176+v*.58,.12,.934,.13);
  }
 }else{
  vidraria(F,-.327,7.826,z-.987,.838);
  vidraria(F,8.3,4.471,z-.768,.752);
 }
 // O último apoio do aqueduto compartilha a fundação da torre de captação.
 const seco=cen.nivel-p.y,frente=z+D1*.5;
 for(let i=0;i<3;i++){
   const l=z+(D1-.97)*(i*.5-.5);
   bloco(F,basalto,-12.182,(h+10.69)*.5,l,.546,10.69-h,.806);
   for(const y of [1.35,5.126,8.617])bloco(F,pedra,-12.212,y,l,.632,.435,.944);
 }
 for(let i=0;i<4;i++)bloco(F,i%2?'8c7c61':'7d7256',-12.332,2.474+i*1.972,z,.177,.237,D1-.447);
 bloco(F,basalto,-9.901,(h+7.338)*.5,frente+.513,2.126,7.338-h,1.863);
 bloco(F,pedra,-9.903,7.46,frente+.592,2.243,.388,1.915);
 for(const [u,w,c] of [[-.166,.768,'344637'],[.249,.184,'5a6642']]){
  bloco(F,c,-8.423,seco+u,z,8.124,w,D1+.44);
  bloco(F,c,-9.903,seco+u,frente+.62,2.409,w,1.988);
 }
 for(const l of D)taboa(F,-12.282,seco,z+1.482*l,.786);
 const [x,y,z0,r]=p.entrada,L0=z0-z;
 F.em(x,0,z0,0,PI);
 for(const u of [1.42,L0*.567,L0-.48]){
   const Y=u>2.37&&u<L0*.8?h:0;
   bloco(F,basalto,0,(y+Y)*.5-.569,u,1.19,y-Y-.76,1.328);
   for(const j of [0,1,2])bloco(F,pedra,0,j*4.329+.636,u,1.479,.46,1.548);
   for(const d of D)pau(F,cal,[0,y-1.117,u],[.04,y-.594,lim(u+1.33*d,.019,L0)],.219,5);
 }
 bloco(F,pedra,0,y-.661,L0*.5,1.426,.533,L0);
 for(const d of D)bloco(F,cal,d*.56,y+.07,L0*.5,.279,.988,L0+.043);
 bloco(F,'729681',0,y-.213,L0*.5,.868,.453,L0,.169);
 for(let i=0;i<5;i++)bloco(F,sal,0,y+.017,L0*(.132+.173*i),.792,.038,.043,.214);
 F.em(0,y,.189,PI*.5).cor(ferro,.26).lofa([[-.37,.392],[.274,.437]],10).sai();
 F.sai();
 // Caminho de serviço até a mesa e alvenaria úmida na extremidade do cais.
 for(let i=0;i<10;i++){
   const x=i*1.019;
   bloco(F,i%2?'b69a77':'ba9f7a',x,.054,3.833,.996,.121,1.372);
   for(const z of [3.177,4.48])bloco(F,cal,x,.104,z,.979,.082,.084);
 }
 for(let j=0;j<3;j++)bloco(F,pedra,0,.015+j*.027,5.515-.336*j,1.876,.071,.316);
 for(const d of D){
  for(let i=0;i<4;i++){
    const z=(i-1.5)*2.537;
    bloco(F,basalto,(w-.14)*d,-.643,z,.484,1.438,1.764);
  }
 }
 for(let i=-5;i<=5;i++){
  const x=i*2.219;
  if(i)for(let j=0;j<2;j++)bloco(F,j?'857859':'928269',x+j*.144,-.456-j*.615,p.d*.5,2.192,.567,.336);
  if(abs(i)>1)taboa(F,x,h+.781,p.d*.5+.848,1.179);
 }
}
// Água de turfa quase parada. As ondulações claras e as manchas de vegetação
// têm escalas e direções distintas das ondas do litoral.
function banhado(cen){
 const m=cen.mar.material;
 m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(k,1.);',`
   vec2 p0=mat2(.866,.5,-.5,.866)*vW.xz;
   float limo=ruido(vec3(p0*.143,.03*uTempo));
   float juncos=ruido(vec3(p0*vec2(.46,.38)+limo*1.33,.037*uTempo));
   float onda=ruido(vec3(p0*vec2(1.21,2.462)+vec2(.11,-.363)*uTempo+limo*2.16,uTempo*.24));
   float raio=ruido(vec3(p0*vec2(.742,1.426)-vec2(.17,-.27)*uTempo+.549*onda,uTempo*.161));
   vec3 a=mix(uA*.367,uA*1.286,limo)*(.776+.377*juncos);
   a+=mix(uM,uB,.47)*(.034+.228*smoothstep(.491,.87,onda));
   a+=vec3(.275,.492,.419)*smoothstep(.676,.873,.39*raio+.61*onda);
   float verde=smoothstep(.619,.766,limo*.55+juncos*.45+.085*onda);
   a=mix(a,vec3(.051,.091,.026)+vec3(.084,.087,.041)*onda,verde*.72);
   k=mix(a,k,smoothstep(54.,156.,d));
   gl_FragColor=vec4(k,1.);`);
}
function pedreira(F,x,y,z,t,r,h,a=0){
 F.em(x,y,z,0,t);
 const borda=Array.from({length:8},(_,i)=>[TAU*(i+F.S.entre(.11,.81))/8,F.S.entre(.85,1.057)]);
 const cor=a===2?['292438','393948','434258','42425a','6d6473','635665']:a?['41404a','5d5c5b','70675c','665e56','817569','7d7868']:['54543d','6b5f48','816d55','796449','8a785d','78834e'];
 const rug=sin(x*.281+z*.376),ganho=.97+sin(t*1.426+z)*.17;
 const corte=[[0,1],[.231,.941],[.267,.93],[.406,.828],[.443,.801],[.749,.681],[.791,.64],[1,.426]];
 F.pele(corte.map(([v,k])=>borda.map(([u,l])=>[r*l*k*sin(u)+r*.142*v,(v*h*(1+(ganho-1)*(1-v))-1.338)+sin(u*2.114+t*1.827)*v*.137*h,r*l*k*cos(u)])),{cores:(j,i)=>[cor[[0,1,2,3,2,4,5][j===3&&i%3===1?2:j]]]});
 for(const [i,[u,l]] of borda.entries())if(i%3===0&&i>0&&r<17){
   const a0=r*l*.943;
   F.em(a0*sin(u),.848,a0*cos(u),0,u);
   volume(F,musgo,0,.132,0,1.383,.697,.772);
   taboa(F,.23,.448,.563,1.048);
   F.sai();
 }
 F.sai();
}
function torreDeVidro(F,x,y,z,e){
 F.em(x,y-.718,z,0,0,0,e);
 F.cor(pedra).lofa([[-.772,3.367],[1.333,3.243],[1.428,2.981],[7.19,2.829]],8);
 F.cor('427d91',.38,.143).lofa([[7.071,2.87],[9.836,2.736]],8);
 F.cor(ferro).lofa([[9.75,3.091],[10.081,3.123]],8);
 F.cor('24557c',.29).lofa([[10.042,3.325],[12.481,2.43],[15.413,.265]],8);
 F.cor(bronze).lofa([[15.316,.347],[16.407,.083]],6);
 for(let i=0;i<8;i++){
  F.em(0,0,0,0,i*TAU/8);
  bloco(F,cal,0,8.473,2.587,.326,3.007,.288);
  bloco(F,ferro,0,4.373,2.781,.427,1.426,.147);
  F.sai();
 }
 F.sai();
}
function taboa(F,x,y,z,e){
 F.em(x,y,z,0,F.S.n()*TAU,0,e);
 for(let i=0;i<8;i++){
  const u=i*2.37,r=.633+i*.091,h=.724+(i%4)*.29;
  F.em(0,0,0,0,u);
  const l=[-.071,-.26,.21],m=[.051,-.19,.231],p=[-.076,h*.46,r*.61],q=[.078,h*.483,r*.616],b=[.055,h,r];
  F.cor(i%2?junco:musgo);
  F.quad(l,m,q,p);F.tri(p,q,b);F.quad(p,q,m,l);F.tri(b,q,p);
  if(i%4===1){
   pau(F,junco,[.03,-.218,.043],[.041,h+.476,r*.675],.037,4);
   pau(F,'804739',[.041,h+.347,r*.611],[.041,h+.754,r*.784],.084,5);
  }
  F.sai();
 }
 F.sai();
}
function serra(cen){
 const P=cen.P,a=P.andar,br=P.brejo,S=new Sorte(P.semente+91),F=new Forma(P.semente+68);
 const nivel=cen.nivel,locais=[],teste=(x,z,r,g=.8)=>{
   if(P.formas.some(f=>geo.sd(f,x,z)<r+g))return false;
   if(br.lotes.some(q=>hypot(q.x-x,q.z-z)<q.r+r+g))return false;
   return true;
 };
 const e=P.salas[0],O={x:e.cx,z:e.cz},t=yaw(P.corr[0]);
 // A muralha de serras acompanha o lado alto. A luz do nascente entra pelas falhas.
 for(let i=-11;i<=11;i++)for(let j=0;j<3;j++){
   const [x,z]=ponto(O,t,18*i+6*j,46+23*j+4*sin(i*.85+j));
   const r=S.entre(17,23),h=20.8+17*j+8.14*sin(i*1.578+j)+S.entre(-6,11);
   if(!teste(x,z,r,2.9))continue;
   pedreira(F,x,nivel,z,t+i*.53,r,h,a);
   locais.push({x,z,r:r*.72});
   
 }
 for(const s of P.salas)for(let i=0;i<14;i++){
   const ang=i*TAU/14+.526*s.id,dist=S.entre(19,41)+s.R;
   const [x,z]=ponto({x:s.cx,z:s.cz},ang,dist);
   const r=S.entre(7,16);
   if(!teste(x,z,r,1.743)||locais.some(v=>hypot(x-v.x,z-v.z)<(r+v.r)*.691))continue;
   locais.push({x,z,r});
   const h=(a===1?S.entre(17.3,39):S.entre(4.2,12.3))+3.114*cos(i);
   pedreira(F,x,nivel,z,t+i*2.63,r,h,a);
   
   if(!a&&i%2===0){
     F.em(x,nivel+h*.412,z);
     const w=r*.707;
     patamar(F,0,-.664,w,w,-h*.364,h*.54);
     if(r>10)vidraria(F,0,h*.54-.021,-.681,.973);
     else for(const d of D)taboa(F,d*1.27,h*.54-.044,0,1.57);
     F.sai();
   }
   if(a===2&&i%3===0){F.em(x,nivel+h-2.164,z,0,t);velhaVigia(F,0,0,6.88);F.sai();}
 }
 // A serra fecha a bacia do brejo. Restam apenas os cortes do céu entre picos.
 const X=(min(...P.salas.map(q=>q.cx))+max(...P.salas.map(q=>q.cx)))*.5,
       Z=(min(...P.salas.map(q=>q.cz))+max(...P.salas.map(q=>q.cz)))*.5;
 const raio=max(...P.salas.map(q=>hypot(q.cx-X,q.cz-Z)+q.R))+54;
 const camadas=[[-2.1,0,0],[5.5,14,1],[13,23,2],[27,31,3]];
 const pontos=camadas.map(([y,d],j)=>Array.from({length:72},(_,i)=>{
  const u=TAU*i/72,k=raio+d+5*sin(3.441*i+1.877*j),h=y+min(1,j)*j*(5.4+3.78*sin(i*5.171)+1.73*sin(9*i));
  return [X+k*sin(u),nivel+h,Z+k*cos(u)];
 }));
 for(let j=1;j<pontos.length;j++)for(let i=0;i<72;i++){
   const u=pontos[j-1],v=pontos[j],m=(i+1)%72;
   F.cor([0,'39484a','434844',a===2?'393b56':'6a6660'][j]).quad(u[m],u[i],v[i],v[m]);
 }
 // Ilhotas de papiro e folhas flutuantes guardam distância das fundações.
 for(const s of P.salas)for(let j=0;j<28;j++){
   const [x,z]=ponto({x:s.cx,z:s.cz},S.n()*TAU,s.R+S.entre(2.1,13.912));
   if(!teste(x,z,1.48,.43)||locais.some(v=>hypot(x-v.x,z-v.z)<1.78+v.r))continue;
   locais.push({x,z,r:1.7});
   taboa(F,x,nivel,z,S.entre(1.085,1.755));
   if(s.id%2)for(let i=0;i<4;i++){
    F.em(x+.79*sin(TAU*i/4),nivel,z+.77*cos(TAU*i/4));
    F.cor(i%2?'597039':'738d4e').lofa([[-.017,.31],[.036+i*.004,.39]],7);
    if(!i)volume(F,'efb282',0,.147,0,.181,.169,.166,.221);
    F.sai();
   }
 }
 L.ancora(cen,F).name='Khazrundel · Serra, vidrarias e turfa';
}
function pontoDoLote(p,[x,y,z]){
 const [X,Z]=ponto(p,p.t,z,x);return [X,p.y+y,Z];
}
function montar(cen,p,o,F,n,t=0){
 const m=L.ancora(cen,F);m.position.set(...pontoDoLote(p,o));m.rotation.order='YXZ';m.rotation.y=p.t+t;m.name=n;
 return m;
}
function bota(F,p){
 F.em(...p.banco,0,.61,0,1.258);
 F.cor('2b1c1b').lofa([[.013,.239,.432,0,.096],[.132,.26,.457,0,.107]],9,{e:3});
 F.cor('65331d').lofa([[.112,.257,.446,0,.11],[.239,.254,.42,0,.107],[.312,.208,.263,0,-.052],[.43,.188,.199,0,-.137],[.825,.251,.232,0,-.137]],9,{e:3,t1:0});
 F.cor('b16f43').lofa([[.69,.242,.24,0,-.137],[.877,.276,.256,0,-.137],[.845,.211,.204,0,-.137],[.702,.161,.186,0,-.137]],9,{e:3,t1:0});
 F.cor('281f29').lofa([[.537,.164,.17,0,-.137],[.721,.188,.19,0,-.137]],9);
 bloco(F,bronze,0,.438,.073,.261,.136,.045);
 bloco(F,breu,0,.437,.099,.174,.078,.035);
 F.sai();
}
function filtrar(cen,p){
 if(!p?.tanques)return;
 const F=new Forma(2331);
 const tons=['887645','a59265','526d67','87a192','6fb1a0','65cdd7','89e3f2'];
 for(const [i,[x,y,z,r]] of p.tanques.entries()){
  F.em(x,y,z).cor(tons[i],.21,.135).lofa([[-.049,r/.96593],[0,r/.96593]],12,{t0:0}).sai();
  if(!i)continue;
  const [a,b]=p.bicas[i-1],q=p.canais[i-1],cor=tons[i-1];
  bloco(F,cor,(a[0]+q[0])*.5,q[1]-.026,q[2],a[0]-q[0]+.016,.064,p.largura-.014,.121);
  for(const j of [-1,0,1]){
    const zz=a[2]+j*.143;
    F.cor(j===-1?'91cfc9':cor,.164,.206).curva([[a[0]-.034,a[1]-.052,zz],[a[0]+.069,a[1]-.129,zz],[b[0]+.127,b[1]+.021,zz]],.085,5);
  }
 }
 const [x,y,z]=p.vertente;
 F.cor(tons[0],.23,.197).curva([[x,y,z-.134],[x,y-.016,z+.164],[x,y-.249,.086],[x,9.664,.147]],[.244,.249,.236,.206],8);
 montar(cen,p,[0,0,0],F,'Água das Sete Peneiras');
 // O floco de espuma corre até o tanque e espalha as ondulações a partir do contato.
 for(const [i,[X,Y,Z]] of p.tanques.entries()){
   const gota=new Forma(111+i),circulos=new Forma(187+i);
   const d=i?.143:.091;
   volume(gota,'c1eae6',0,0,0,i?.068:.133,.115,i?.216:.131,.28);
   const m=montar(cen,p,[X,Y,Z],gota,'Queda '+(i+1));
   for(const r of [.233,.464])aro(circulos,'b1ece6',0,.014,0,r,.019,11,.22);
   const a=montar(cen,p,[X-(i?.553:0),Y,i?.001:.128],circulos,'Peneira '+(i+1));
   cen.movimentos.push(t=>{
     const u=(t*1.45+i*.37)%1,q=(t*.92+i*.37)%1;
     m.position.set(...pontoDoLote(p,[X-(i?.662-.107*u:0),Y+1.246*(1-u*u),i?0:-.206+.347*u]));
     a.scale.setScalar(.4+.54*q);
   });
 }
 const H=new Forma(331),[sx,sy,sz]=p.sino;
 pau(H,ferro,[0,.033,0],[0,-1.269,0],.046,6);volume(H,bronze,0,-1.26,0,.132,.135,.131);
 const badalo=montar(cen,p,[sx,sy+1.04,sz],H,'Sino da água boa');
 const G=new Forma(19);selo(G,0,0,0,.208,0,true);
 const token=montar(cen,p,[p.banco[0]-.09,p.banco[1]+1.146,p.banco[2]-.131],G,'Primeiro selo no forro',.312);
 cen.sinais.bota=token;
 cen.movimentos.push(t=>{
   badalo.rotation.z=.246*sin(7.82*t)*max(0,cos(.997*t))**5;
   token.rotation.z=.195*sin(t*13)*max(0,cos(2.14*t))**6;
 });
}
function sapos(cen,p){
 if(!p?.pousos)return;
 const G=new Forma(1549);
 for(const [a,b] of p.gotas)pau(G,'74cbda',a,b,.031,5,.44);
 montar(cen,p,[0,0,0],G,'Calhas de orvalho');
 if(cen.P.andar!==0)return;
 const turma=[];
 for(const [i,o] of p.pousos.entries()){
   const F=new Forma(36+i);
   const musgo=i===1?'67a879':'76a53a';
   volume(F,musgo,0,.136,0,.207,.145,.242);
   volume(F,'8eb744',0,.275,.123,.211,.119,.148);
   for(const d of D){
     volume(F,'95a449',.157*d,.354,.168,.077,.08,.079);
     volume(F,negro,.157*d,.369,.211,.046,.056,.05);
     volume(F,sal,.164*d,.394,.248,.017,.019,.017,1);
     volume(F,musgo,.172*d,.093,-.12,.108,.097,.147);
     pau(F,musgo,[.13*d,.181,.091],[.177*d,.043,.169],.051,5);
     for(const j of [-1,0,1])pau(F,'b4ba52',[.157*d,.032,.18],[d*(.18+.049*j),.018,.296],.019,4);
   }
   const corpo=montar(cen,p,o,F,'Sapo-Lanterna '+(i+1),.19*(i-1));
   const H=new Forma(39+i);volume(H,'e3ed62',0,0,0,.117,.107,.123,1.08);
   const papo=L.ancora(cen,H);corpo.add(papo);papo.position.set(0,.175,.216);
   turma.push({corpo,papo});
 }
 // Uma pequena nuvem sobre o viveiro avisa os sapos, sem cobrir a passagem.
 const V=new Forma(411);
 for(let i=0;i<25;i++)volume(V,'dbcf80',sin(1.791*i)*1.871,sin(i*2.98)*.564+.766,cos(i*2.691)*.413,.031,.035,.027,.317);
 const esporos=montar(cen,p,p.pousos[1],V,'Esporos do canteiro');
 cen.fauna.sapos=turma;
 cen.movimentos.push(t=>{
   const fase=t%8.1,nuvem=lim((fase-3.62)*2,0,1)*lim((7.83-fase)*2,0,1);
   esporos.visible=nuvem>.01;
   esporos.scale.setScalar(nuvem);esporos.position.set(...pontoDoLote(p,[p.pousos[1][0]-.886+.411*(fase-3.62),p.pousos[1][1]+.127*(fase-3.62),p.pousos[1][2]-.26]));
   for(const [i,{corpo,papo}] of turma.entries()){
     const canto=(1-nuvem)*max(0,sin(8.998*t+.38*i));
     papo.scale.setScalar(.576+.853*canto);
     corpo.scale.y=.94+.125*canto;
   }
   cen.sinais.silencio=nuvem;
 });
}
// Abertura de serviço sob a Borda de Pedra, reservada no lote antes dos postos.
function tuneis(cen,F,p){
 const h=cen.nivel-p.y-1,d=cen.P.brejo.borda.d+5.04,L=d*.5,z=-4.927-L;
 bloco(F,basalto,0,-.321,z,8.376,.628,d+.507);
 for(const u of D){
   bloco(F,'494847',u*3.708,2.697,z,2.371,6.09,d+.374);
   bloco(F,vidro,u*2.483,.854,z,.162,.19,d+.268,.232);
   bloco(F,pedra,u*3.361,(h-.588)*.5,z,1.221,.64-h,d+.115);
   for(let j=0;j<3;j++){
     const Z=-5.87-j*(L-.88);
     bloco(F,ferro,u*2.489,2.142,Z,.337,4.624,.543);
     lampiao(F,u*2.317,2.631,Z,.95,luz);
   }
 }
 bloco(F,basalto,0,5.022,z,9.113,1.612,d+.513);
 bloco(F,negro,0,2.793,z-L,5.987,6.092,.419);
 for(const u of D)for(let i=0;i<8;i++){
   const zz=-4.014-i*(d-1)/8;
   bloco(F,'938677',u*1.543,.019,zz,.126,.043,(d-1)/8-.071,.11);
 }
 for(const u of D)patamar(F,u*7.229,z-1.241,6.319,d-3.43,h,u>0?10.613:13.74);
 patamar(F,0,z-1.098,8.156,d-3.226,5.642,14.653);
 if(d>14)for(const u of D)vidraria(F,u*6.712,u>0?10.573:13.69,z+1.517,.876);
 // Trilha que sai do saco até o bordo de serviço.
 F.cor('5caab9',.118,.326).curva([[8.9,1.323,1.536],[8.9,1.281,1.969],[8.9,.927,2.421],[8.9,.617,2.617],[8.9,.153,2.812]],[.208,.223,.194,.159,.141],7);
 bloco(F,'488c99',8.9,.103,4.76,.411,.164,4.181,.264);
 for(const d of D)pau(F,'9edce2',[8.9+.066*d,.204,3.163],[8.9+.136*d,.204,6.743],.023,4,.36);
 F.cor('5aa6b3',.12,.236).curva([[8.9,.103,6.78],[8.9,-.041,7.019],[8.9,h+.918,7.131]],.146,7);
 for(let i=0;i<4;i++)volume(F,'aeebe7',8.9+.148*sin(i),.213,2.871+.282*cos(i),.091,.067,.198,.364);
 for(const d of D)bloco(F,basalto,8.9+d*.301,.132,4.873,.231,.329,4.128);
 const [sx,sy,sz]=p.saco;
 for(let j=0;j<17;j++){
   const u=j/16,x=sx-.58*sin(3.17*u)-u*1.081,v=sz+.481+1.903*u;
   F.em(x,.014,v,0,1.386*j);
   F.cor(sal,0,.258).lofa([[-.037,.136+.135*u],[.039+.015*sin(j),.087+.041*u]],6);
   F.sai();
 }
 // A teia liga o tabuleiro elevado de sal ao cabeço sem pegar na roda.
 const x=-8.332,z0=5.147;
 bloco(F,madeira,-9.188,1.082,4.142,1.928,.147,1.587);
 for(const u of D)for(const d of D)bloco(F,pinho,-9.188+.817*u,.546,4.142+.667*d,.171,1.134,.18);
 for(const u of D)saco(F,-9.18+u*.454,1.137,4.162,.66,'c8b491');
 const poste=(x,y,z,r)=>{
   F.em(x,0,z);F.cor(ferro,.31).lofa([[-.021,.38],[.17,.389],[.23,r],[y-.177,r],[y-.151,r+.138],[y,r+.129]],8);
   F.sai();
 };
 poste(-9.978,2.883,4.701,.116);
 poste(-7.026,1.241,5.836,.223);
 pau(F,ferro,[-9.982,2.817,4.701],[-9.981,2.823,3.647],.088,6);
 lampiao(F,-9.98,2.248,3.647,1.132,luz);
 for(const h of [.355,.488,.631])aro(F,ocre,-7.026,h,5.836,.286,.074,10);
 const limites=[[-9.978,2.713,4.701],[-9.978,2.049,4.701],[-9.186,1.162,4.917],[-8.371,.889,4.809],[-8.308,.108,5.096],[-7.137,.343,5.713],[-7.129,.887,5.822],[-7.042,1.18,5.836]];
 const pt=(i,r)=>limites[i].map((q,j)=>mist([x,1.151,z0][j],q,r));
 for(let i=0;i<8;i++){
   pau(F,'c0dbc9',pt(i,0),pt(i,1),.022,4,.087);
   for(let j=1;j<=4;j++)pau(F,'98bdbe',pt(i,j*.228),pt((i+1)%8,j*.228),.016,4,.141);
 }
 // A passagem de serviço acompanha a faixa cinza e continua no túnel.
 for(let i=0;i<11;i++)for(const u of D){
   const z=(i-3)*.883;
   bloco(F,i%2?'857f70':'777668',.867*u,.025,z,1.706,.071,.857);
   bloco(F,cal,1.741*u,.042,z,.117,.08,.827);
 }
 for(const u of D)for(let j=0;j<4;j++)bloco(F,pedra,u*(3.093+j*1.969),-.354,6.826,1.921,.647,.26);

}
function pesca(cen,p){
 if(!p?.rede)return;
 const [[x,y,z],[end]]=p.rede,w=end-x,F=new Forma(48),m=12,n=7;
 const pt=(i,j)=>{
   const u=i/m,v=j/n,d=1-abs(u*2-1)**2;
   const peso=cos((i-3)*PI/3);
   return [(u-.5)*w*(1-.093*v),-(2.237*v+d*.316+.147*peso*v*v),-.026*sin(i*2.941+j*1.67)];
 };
 for(let j=0;j<=n;j++)for(let i=0;i<m;i++){
   const a=pt(i,j),b=pt(i+1,j);
   if(!j||j===n)pau(F,pinho,a,b,.047,5);
   if(j<n){
     pau(F,'dabe85',a,pt(i+1,j+1),.019,4);
     pau(F,'dabe85',b,pt(i,j+1),.019,4);
     if(!i)pau(F,pinho,a,pt(i,j+1),.044);
     if(i+1===m)pau(F,pinho,b,pt(i+1,j+1),.044);
   }
 }
 for(const i of [3,9]){
   const [u,v,l]=pt(i,n);
   pau(F,bronze,[u,v+.039,l],[u,v-.28,l],.038,5);
   selo(F,u,v-.373,l,.285,i===3?1:2,true);
 }
 const rede=montar(cen,p,[(x+end)*.5,y,z],F,'Rede com os dois selos');
 cen.sinais.rede=rede;
 const ratos=[];
 const queda=new Forma(78);
 for(let j=0;j<4;j++)volume(queda,'acf7ee',.149*sin(j*TAU/4),.106*cos(j*TAU/4),0,.032,.052,.061,.248);
 const jorro=montar(cen,p,[8.9,1.32,1.71],queda,'Água do duto');
 cen.movimentos.push(t=>{
   const u=(2.47*t)%1;
   jorro.position.set(...pontoDoLote(p,[8.9,1.314-1.108*u*u,1.72+1.11*u]));
 });
 for(let i=0;i<3;i++){
   const G=new Forma(306+i),cor=i===1?'726859':'765344';
   volume(G,cor,0,.168,0,.127,.142,.213);
   volume(G,'a67f69',0,.181,.201,.104,.091,.144);
   for(const d of D){
     volume(G,'bb8877',d*.084,.267,.137,.057,.067,.036);
     volume(G,negro,d*.062,.218,.282,.026,.028,.026);
     for(const v of D)volume(G,'d49b8b',.071*d,.041,.125*v,.056,.041,.084);
   }
   G.cor('c28d72').curva([[0,.136,-.172],[0,.045,-.337],[.066,.037,-.484],[.028,.022,-.643]],[.03,.026,.021,.017],5);
   ratos.push(montar(cen,p,[-5.223,.018,4.474],G,'Rato de Granel '+(i+1)));
 }
 cen.fauna.ratos=ratos;
 const H=new Forma(573);
 volume(H,negro,0,0,0,.116,.183,.115);volume(H,'ad723d',0,-.131,.017,.102,.118,.112);
 for(const d of D)for(let i=0;i<4;i++)H.cor(breu).curva([[d*.071,.004,0],[d*(.258+.047*i),.147-.083*i,.041],[d*.353,.385-.242*i,0]],.033,4);
 const aranha=montar(cen,p,[-8.332,1.151,5.19],H,'Aranha de Turfeira');
 cen.fauna.aranha=aranha;
 cen.movimentos.push(t=>{
   rede.rotation.x=.078*sin(1.98*t);
   aranha.position.set(...pontoDoLote(p,[-8.332-.397*sin(t*.754),1.151+.376*sin(t*.754),5.197-.117*sin(t*.754)]));
   for(const [i,m] of ratos.entries()){
     const ang=lim(.48+.777*sin(t*1.417-i*.48),0,1),u=i*.437+2.443*ang;
     m.position.set(...pontoDoLote(p,[-5.403-u,.019+.043*abs(sin(t*16)),4.362+.186*i+.22*sin(u*2.741)]));
     m.rotation.y=p.t-1.56*Math.tanh(cos(t*1.417-i*.48)*9);
   }
 });
}
// O guardião permanece na vigília. A aparição do eco nunca move as folhas da porta.
function guarda(cen,F,p){
 if(!p.porta)return;
 const h=cen.nivel-p.y-1,d=cen.P.brejo.borda.d;
 // A abóbada corre até o fundo da reserva. Os arcos anãos travam a fenda.
 const fundo=-7.213-d,frente=-1.441;
 bloco(F,'3a3646',0,(h+5.118)*.5,(frente+fundo)*.5,22.56,5.118-h,frente-fundo);
 const arco=(i,z,r=1)=>[11.224*cos(PI*i/14)*r,4.923+10.114*r*sin(PI*i/14),z];
 for(let i=0;i<14;i++){
   const a=arco(i,frente),b=arco(i+1,frente),c=arco(i+1,fundo),e=arco(i,fundo);
   F.cor(i%2?'3a3749':'414052').quad(a,b,c,e);
   F.quad(e,c,b,a);
   F.cor(breu).tri([0,4.923,frente],a,b);F.tri([0,4.923,fundo],c,e);
 }
 for(let j=0;j<4;j++){
   const z=mist(frente-.29,fundo+.29,j/3),P=Array.from({length:15},(_,i)=>arco(i,z,1.008));
   F.cor(j%2?'7a7886':'72656d',.241).curva(P,.467,6);
   for(const e of D)bloco(F,'6e6568',e*11.28,(h+5.017)*.5,z,.783,5.017-h,.792);
 }
 // Cada talude começa na turfa. As abas se prolongam apenas nos eixos livres.
 const acum=[];
 for(const u of D)for(let j=0;j<3;j++){
   const largo=[8.064,9.936,10.418][j];
   const x=u*[14.034,23.362,32.449][j],z=frente-8.134-2.231*j;
   const [X,Z]=ponto(p,p.t,z,x);
   let r=largo;
   for(const v of cen.P.formas)r=min(r,geo.sd(v,X,Z)-1.189);
   for(const q of cen.lotes)if(q!==p&&q.k!=='borda')r=min(r,metros({x:X,z:Z},q)-q.r-1.149);
   if(r<4.72)break;
   r*=.864;
   const altura=13.665+5.814*j+6.614*sin(u*3.124+j*1.914+1.165);
   F.em(x,h,z,0,.717*j+u*.611,0,[1,1,.99]);
   pedreira(F,0,0,0,.268*u,r,altura,2);F.sai();
   acum.push({x:X,z:Z,r,h:altura});
 }
 cen.sinais.taludes=acum;
 // O sal corre entre as luminárias, pelo mesmo traçado que alcança a porta.
 for(const u of D)for(let i=0;i<4;i++){
   const a=u*(1.86+1.392*i);
   bloco(F,'76635e',a,.021,4.44,1.326,.071,1.824);
   bloco(F,cal,a,.053,5.334,1.292,.062,.081,.172);
 }
 for(const [x,y,z] of p.lampadas){
   F.em(x,y,z);
   F.cor('ffd268',.25,1.213).lofa([[-.216,.548],[-.053,.807]],12);
   F.sai();
 }
 for(const d of D){
   F.cor(sal,0,.164).curva([[d*.682,.033,5.728],[d*1.042,.034,3.694],[d*2.407,.023,2.521],[d*3.48,.042,1.306]],.076,5);
 }
}
function guardiao(cen,p){
 const G=new Forma(118),tom='4e7891',manto='264658',tira='85cbda';
 G.cor(manto,.217,.142).lofa([[0,.647,.406],[.24,.614,.391],[.88,.374,.253],[1.39,.352,.313],[1.639,.523,.298],[1.78,.281]],8);
 for(const u of D){
   G.cor(tira,.234,.299).curva([[u*.401,.041,.311],[u*.193,.886,.26],[u*.112,1.376,.314],[u*.347,1.693,.245]],.042,5);
   volume(G,tom,u*.481,1.529,0,.215,.24,.243,.197);
   pau(G,manto,[u*.513,1.546,.026],[u*.559,1.271,.441],.146,6,.231);
   pau(G,tom,[u*.559,1.271,.441],[u*.466,1.566,.698],.117,6,.148);
   volume(G,tira,u*.466,1.574,.693,.094,.113,.131,.348);
 }
 G.cor(tom,.214,.16).lofa([[1.674,.382,.392],[2.077,.376,.382],[2.343,.23,.243],[2.546,.034,.039]],8);
 volume(G,'161f34',0,1.966,.29,.259,.27,.139);
 for(const d of D)volume(G,'82fbf2',.107*d,1.996,.414,.043,.033,.031,1.11);
 G.cor(bronze,.341).lofa([[.889,.386,.283],[1.006,.39,.29]],8);
 pau(G,aco,[.464,.044,.686],[.46,2.219,.709],.046);
 lampiao(G,.461,2.472,.709,.808,luz);
 const vigia=montar(cen,p,[-5.848,.063,3.632],G,'Guardião Esquecido do Selo',.331);
 cen.fauna.guardiao=vigia;
 cen.movimentos.push(t=>{
   const h=cen.heroi,u=h?lim((33-hypot(h.x-vigia.position.x,h.z-vigia.position.z))/18,0,1):0;
   vigia.rotation.y=p.t+.385+.84*u;
   cen.sinais.vigilia=u;
 });
}
function eco(cen,p){
 const F=new Forma(211),{porta:o}=p,c='0d0c1e';
 F.cor(c).chapa([[-.133,-2.184],[-.624,-1.293],[-.794,-.458],[-.576,.126],[.587,.079],[.796,-.614],[.534,-1.416],[.16,-2.19]],.009);
 F.em(0,0,.018).cor(c).chapa([[-.447,-.387],[-.739,.524],[-.558,.878],[-.268,1.277],[.221,1.255],[.57,.89],[.741,.568],[.451,-.383]],.011).sai();
 F.cor(c).curva([[.109,-1.968,.012],[-.212,-2.436,.014],[-.004,-2.931,.014],[.516,-3.021,.014],[.876,-2.756,.014]],[.207,.191,.122,.071,.006],5);
 for(const d of D){
   F.em(0,0,.032);
   F.cor(c).chapa([[d*.194,.636],[d*.43,1.225],[d*.986,1.905],[d*.826,1.15],[d*.586,.671]],.011);
   F.cor(c).chapa([[d*.31,.172],[d*1.042,.342],[d*.837,-.098],[d*.413,-.254]],.027);
   F.em(0,0,.037).cor('85efed',0,1.32).chapa([[d*.103,.223],[d*.482,.433],[d*.371,.187],[d*.18,.092]],.003).sai();
   F.sai();
 }
 const local=[o[0],o[1],o[2]+.133];
 const corpo=montar(cen,p,local,F,'Sombra do Dragão-Ossário do Eco');
 corpo.castShadow=false;
 const asas=D.map(d=>{
   const H=new Forma(873);
   const X=([x,y])=>[x*d,y,.003];
   const tri=(v,q,r,c)=>{H.cor(c);H.tri(X(v),X(q),X(r));H.tri(X(v),X(r),X(q));};
   const raiz=[.41,-.313],cot=[1.64,.416],garra=[3.11,2.381];
   const topo=[[4.026,2.651],[5.267,2.339],[4.779,1.716],[4.334,.831],[4.14,-.331],[4.143,-1.367],[3.649,-.872],[3.082,-.761],[2.666,-1.282],[2.338,-.946],[1.983,-1.039],[1.762,-1.537],[1.256,-1.159],[.936,-1.224],[.56,-1.703],raiz,cot];
   for(let i=1;i<topo.length;i++)tri(garra,topo[i-1],topo[i],i%4?'130f25':'1c132c');
   H.cor(c).curva([[.362*d,-.606,.018],[1.566*d,.324,.018],[2.961*d,2.24,.018],[4.131*d,2.616,.018],[5.268*d,2.339,.018]],[.195,.213,.17,.129,.012],5);
   H.cor(c).chapa([[d*2.713,1.928],[d*2.496,3.201],[d*3.269,2.224]],.013);
   for(const i of [5,8,11,14])H.cor(c).curva([[garra[0]*d,garra[1],.012],X(topo[i])],[.13,.037],5);
   const m=montar(cen,p,[local[0],local[1],local[2]-.048],H,'Asa do eco');
   m.castShadow=false;return m;
 });
 const s=cen.P.salas[p.id];
 const lacres=p.selos.map(([x,y,z],i)=>{
   const H=new Forma(170+i);selo(H,0,0,0,i===1?.63:.612,i,true);
   return montar(cen,p,[x,y,z+.094],H,'Selo '+(i+1));
 });
 const U=new Forma(3181);
 for(const [i,j] of [[0,1],[1,2],[0,2]]){
   const [x,y]=p.selos[i],[a,b]=p.selos[j],d=hypot(a-x,b-y),u=(a-x)/d,v=(b-y)/d;
   pau(U,'6ef6f2',[x+.548*u,y+.548*v,1.288],[a-.548*u,b-.548*v,1.288],.051,6,1.222);
 }
 const uniao=montar(cen,p,[0,0,0],U,'Sulcos unidos');
 cen.movimentos.push(t=>{
   const fim=max(0,(s.fimT||0)-1),escala=lim(1-fim*1.634,0,1);
   const ganho=.766+.183*sin(2.917*t-.728);
   corpo.visible=escala>.002;corpo.scale.set(escala,escala,1);
   for(const m of asas){
     m.visible=corpo.visible;
     m.scale.set(escala*ganho,escala*(.847+.132*cos(2.917*t-.728)),1);
   }
   const n=lacres.reduce((a,m,i)=>{
     const u=lim((fim-.391-i*.472)/.414,0,1);
     m.visible=u>0;
     m.scale.set(u,u,1);
     return a+(u===1?1:0);
   },0);
   uniao.visible=n===3&&fim>=1.902;
   Object.assign(cen.sinais,{asas:ganho*escala,selos:n,sulcos:uniao.visible});
 });
}
function escura(cen,p){
 if(!p?.porta)return;
 guardiao(cen,p);eco(cen,p);
 const F=new Forma(1841);
 for(const [x,y,z] of p.lampadas){
   F.em(x,y,z);
   for(let i=0;i<3;i++)F.em(.229*sin(TAU*i/3),0,.229*cos(TAU*i/3),0,i*2.31).cor(i===1?'fff193':'ffad3d',0,1.62).lofa([[-.103,.216],[.249,.284],[.647+i*.16,.071,.04,.217]],6).sai();
   F.sai();
 }
 const fogo=montar(cen,p,[0,3.52,0],F,'Vigília do sal');
 fogo.geometry.translate(0,-3.52,0);
 cen.movimentos.push(t=>fogo.scale.y=1+.049*sin(15.887*t)+.089*cos(t*7.166));
}
const horas=[
 ['244c72','6798a9','e2c78c','c9bc91','ffdea4','d1eeff','ffd6b4','367c7d',3.37,1.067,.00645],
 ['15233e','4a7086','d7a882','728083','ffc679','d4edff','fee4ca','256374',3.41,1.076,.00577],
 ['121532','343967','717399','465074','dfc3a1','b8cbff','d1b1c8','254958',3.527,1.12,.00522]
];
const pisos=['916b4f','6d716b','666475'];
function marco(cen,p,F){
 F.em(p.x,p.y,p.z,0,p.t);
 plataforma(cen,p,F);
 B.MARCOS.x18(cen,F,p);
 if(p.k==='cisterna'&&p.banco){
   bota(F,p);
   bordaAlta(cen,F,p);

 }
 if(p.k==='galeria')tuneis(cen,F,p);
 if(p.k==='ossario')guarda(cen,F,p);
 F.sai();
}
function sala(cen,s,F,K){
 const a=cen.P.andar,u=cen.P.brejo.salas[s.id],pad=[1,0,4][a];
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
B.CENARIOS.x18=class Khazrundel extends B.CENARIOS.x18{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.brejo.lotes;this.nivel=P.brejo.nivel;
   this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
   const a=P.andar,c=P.corr[0],t=yaw(c),[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=horas[a];
   this.tema={...this.tema,topo,meio,baixo,nev,luz,ceu,chao,mar,fl,den,tema:'bruma',
     topoL:topo,meioL:meio,baixoL:baixo,denL:den*.74,bruma:den,brumaL:den*.89,fh:1.04,
     dir:[-c.dz*.612-c.dx*.28,1.04,c.dx*.612-c.dz*.28],lua:[sin(t-.486),a?.18:.31,cos(t-.486)],tamLua:.104,sol:a!==2,
     corLua:luz,est:[.018,.15,.784][a],grade:{exp,sat:1.037}};
   this.k.luz=['fbed84','7fdbff','ffe29b'][a];
   this.paletaFonte=[basalto,pedra,bronze,'7cefe3'];
   for(const p of P.luzes){p.f=[.47,.812,1.069][a];p.cor=[0xffbe56,0x7bdcf1,0xffcc6a][a];}
 }
 atualiza(dt,b){this.heroi=b?.her;this.batalha=b;super.atualiza(dt,b);}
 sala({s,F,K}){sala(this,s,F,K)}
 ponte(c,i){corredor(this,c,i)}
 fundo(){
   for(const q of this.salas)preparar(this,q);
   this.mar.position.y=this.nivel;
   banhado(this);serra(this);
   const b=this.P.brejo;
   filtrar(this,b.cisterna);sapos(this,b.estufa);pesca(this,b.galeria);escura(this,b.ossario);
 }
};
})(window.BT,window.THREE);
