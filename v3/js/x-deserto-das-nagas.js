// Deserto das Nägas · Os sinos nas dunas
// https://bonfiretales.com.br/mundo/regioes/deserto-das-nagas/
// O Ídolo-Mor permanece adormecido. A escama é um adversário da campanha.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const grad=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const marfim='ffefcd',acoClaro='718087',safira='185677',palha='f8c383',turquesa='137872',aurum='f6b95c',latao='bc824b';
const carga=[
 ['registro','sal','diques','fonte','pescaria','carga','estaca'],
 ['sino','passo','pedreira','fonte','silencio','ferrarias','dente'],
 ['perola','placas','vigia','fonte','carroca']
];
function setores(P,s){
  const e=P.corr.find(c=>c.b===s.id)||P.corr[0],a=P.andar,dir=yaw(e);
  const k=carga[a][s.id],A=atan2(s.fx,s.fz);
  const q=(!s.id&&!a)?['mulas',13.5,7.44,dir+.84]:s.tipo==='arena'?['carroca',13.7,7.41,dir-.534]:null;
  const eixo=!s.id&&a===2?dir+1.144:!s.id&&a===1?dir-1.416:s.tipo==='guarnicao'?A+.47:dir+(s.id%2?.831:-1.063);
  const local=P.areia.lotes;
  function lote([nome,w,d,theta],n,r,dist){
    let melhor,m=Infinity;
    for(let i=0;i<120;i++){
      const alfa=theta+(i%2?-1:1)*Math.ceil(i*.5)*TAU/120;
      const x=s.cx+dist*sin(alfa),z=s.cz+dist*cos(alfa);
      if(P.formas.some(f=>geo.sd(f,x,z)<r+1.516)||local.some(p=>metros(p,{x,z})<r+p.r+1.6))continue;
      const ponto=(s.R*.56+8)/dist;
      const vis=abs(atan2(sin(alfa-dir),cos(alfa-dir)+ponto));
      const desvio=abs(vis-n);
      const custo=(1-cos(alfa-theta))*.477+desvio*4.336+max(0,vis-.47)*8;
      if(custo<m){
        m=custo; melhor={k:nome,x,z,y:s.y,t:alfa+PI,id:s.id,w,d,r,h:.44};
      }
    }
    if(melhor)local.push(melhor);
    return melhor;
  }
  const p=q&&lote(q,s.tipo==='arena'?.286:.41,8.318,s.R+11.61);
  const frente=k==='perola'||k==='carroca'?null:lote([k,8.55,6.41,eixo],!s.id&&a===1?.773:s.tipo==='guarnicao'?.364:.54,5.62,s.R+9.41);
  const pain=p?[{k:p.k,lote:p,w:p.w,rumo:p.t-PI}]:[];
  return {pain,frente:frente&&{rumo:frente.t-PI,p:frente},eixo,obra:k};
}
// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P){
  // A planta já assentou fontes e postos de serviço.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const aneis=P.areia={lotes:[],salas:[]};
  for(const s of P.salas){
    const h=setores(P,s);aneis.salas.push(h);
    const ang=h.frente?.rumo??h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const campo=!s.id&&P.andar===2?yaw(P.corr[0]):null;
    const reserva=[],propostas=[];
    const opcoes=(p,r,t,g,vivo,ajuste=0,final=false)=>{
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(3.19,s.R*.42)-.67*ajuste)return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<c.w+r+max(0,.66-ajuste*.264)))return;
      if(campo!==null&&!ajuste&&cos(t-campo)>.352&&sin(t-campo)<-.184)return;
      const q={x,z,r,t};
      if(final&&anteriores.some(o=>metros(q,o)<o.r+r+1.31))return;
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo)q.passo={x:x-1.32*u,z:z-1.32*v};
      if(final&&q.passo&&anteriores.some(o=>metros(q.passo,o)<o.r+.54))return;
      if((final?reserva:pos).some(b=>metros(q,b)<r+b.r+(final?1.31:.163)||q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
         p.luz&&b.luz&&metros(q,b)<3.76))return;
      q.luz=!!p.luz;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3]){
       for(const g of (vivo?[borda,.632,.28,1.81,3.21]:p.luz?[.337,.683,2.411,3.367]:[borda,.622,1.81,3.38,4.5])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      pos.push(q);
      propostas.push({p,r,q,grupo});
    };
    const assentarPerto=({p,r,q:origem,grupo})=>{
      const vivo=p.vivo,folga=s.saida&&p.t==='biombo'?1.37:1.31;
      const recuo=max(folga,-geo.sd(s.f,origem.x,origem.z)-r);
      const d=hypot(origem.x-s.cx,origem.z-s.cz);
      // Mantém o lugar de cada peça livre. Quando há conflito, compara
      // deslocamentos na mesma direção e dos dois lados da posição inicial.
      let q,custo=Infinity;
      const recuos=[recuo,folga,1.81,2.41,3.11,3.82,4.51,5.21,6.02,7.11];
      for(let ajuste=0;ajuste<=3&&!q;ajuste++){
        const n=ajuste===3?720:144;
        if(ajuste===3)for(let g=folga+.08;g<8;g+=.08)recuos.push(g);
        for(let i=0;i<n;i++){
          const a=(i%2?1:-1)*ceil(i/2)*TAU/n;
          if(d*(cos(a)<0?1:abs(sin(a)))>=custo)break;
          for(const g of recuos){
            if(abs(g-recuo)>custo)continue;
            const u=opcoes(p,r,origem.t+a,g,vivo,ajuste,true);
            if(!u)continue;
            const m=metros(origem,u);
            if(m<custo){q=u;custo=m;}
            if(custo<1e-7)break;
          }
        }
      }
      if(!q)throw Error('Sem reserva em '+P.semente+'/'+P.andar+'/'+s.id+' '+p.t);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      reserva.push(q);
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'viveiro');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.216,-1.316,2.673][r];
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
    // As cargas cedem espaço aos marcos, à iluminação e aos volumes fixos.
    propostas.slice().sort((a,b)=>!!a.p.vivo-!!b.p.vivo||
      (s.tipo==='santuario'?b.r-a.r:0)).forEach(assentarPerto);
    for(const {p,r} of propostas){
      const o=P.obstaculo(p.x,p.z,r,{t:p.vivo?'quebra':p.t||'aoi'});
      if(p.vivo)p.ob=o;
    }
    if(!s.id){s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);}
  }
}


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
function anfora(F,x,y,z,r,tom){
  F.em(x,y,z,0,0,0,r);
  F.cor(tom).lofa([[-.04,.39],[.77,.665],[1.105,.582],[1.318,.258],[1.568,.242]],9,{t1:0});
  F.cor(marfim).lofa([[.835,.657],[.958,.631]],9,{t0:0,t1:0});
  F.cor('e7954a').lofa([[1.479,.253],[1.604,.332],[1.636,.251],[1.519,.201]],9,{t0:0,t1:0});
  F.cor('301b26').lofa([[1.511,.213],[1.588,.246]],9);
  for(const d of D)F.cor(tom).curva([[.18*d,1.428,0],[.624*d,1.42,0],[.605*d,1.212,0],[.517*d,1.016,0]],.066,4);
  F.sai();
}
function sarilho(F,w,k){
  const l=min(1.637,w*.373);
  for(const d of D){
    bloco(F,madeira,d*l,1.76,0,.278,3.551,.371);
    pau(F,'995237',[d*l,2.17,.05],[d*l,0,.816],.142,4);
    bloco(F,'a96e3b',d*l,.143,.181,.396,.321,1.459);
  }
  pau(F,madeira,[-l-.236,2.88,0],[l+.478,2.88,0],.122,8);
  F.em(0,2.88,0,0,0,PI*.5);
  for(const d of D)F.em(0,d*(l-.39),0).cor('ab6a3c').lofa([[-.096,.644],[.096,.644]],10).sai();
  F.cor('dc9b52').lofa([[-l+.43,.452],[l-.43,.452]],12);
  F.cor('714429').curva(Array.from({length:45},(_,i)=>[.453*sin(i*TAU*.17),(l-.47)*(1-2*i/44),.454*cos(i*TAU*.17)]),.036,4);
  F.sai();
  bloco(F,aco,l+.409,2.61,0,.114,.705,.141);
  pau(F,'bb6e35',[l+.391,2.334,0],[l+.694,2.334,0],.105);
  if(k==='roda')caixa(F,-.287,0,.217,.836);
  else if(k==='sarilho')tonel(F,-.189,0,-.342,.79);
}
function lume(F,x,y,z,s=1,c=luz){
  F.em(x,y,z,0,0,0,s);
  F.cor(aco,.26).lofa([[-.45,.12],[-.37,.29],[-.24,.26]],6);
  F.cor(c,0,2.36).lofa([[-.245,.21],[.24,.27]],6);
  F.cor(aco,.25).lofa([[.236,.348],[.318,.35],[.482,.112],[.62,.058]],6);
  for(const v of D)pau(F,madeira,[v*.184,-.279,.085],[v*.242,.27,.094],.031,4);
  F.sai();
}


// Sete arcos sobre uma única garganta oval. A ponte principal corre
// pela borda, sob o primeiro par de presas. As demais bocas ladeiam o Forno.
function escolher(P){
  const c=P.corr[0],t=yaw(c);
  let menor=1e4,melhor;
  const g=P.areia.lotes;
  for(const d of D)for(const w of [36.55,40.41,49.137,46.59,54.181,60.42,64.92,43.34]){
    for(const l of [16.11,14.13,15.43,17.655,13.84,19.218])for(const passo of [.631,.672,.566,.5,.421,.441,.338,.307,.595,.38,.283,.26]){
      const u=mist(c.sa,c.sb,passo),[x,z]=centro(c,u,w*d);
      let livre=100;
      const bocas=[];
      for(let j=0;j<7;j++){
        const alfa=[0,1.195,1.837,2.378,3.905,4.446,5.088][j];
        const h=sin(alfa),q=cos(alfa),a=u+l*h,b=w*(1-q)*d;
        const [X,Z]=centro(c,a,b);
        const T=j?t+atan2(d*q,-h):t+PI;
        const r=8.88;
        const m={k:'mandibula',ordem:j,x:X,z:Z,t:T,r,h:.64,id:0};
        if(j)for(const f of P.formas)livre=min(livre,geo.sd(f,X,Z)-r);
        for(const p of g)livre=min(livre,hypot(p.x-X,p.z-Z)-r-min(p.r,5.395));
        for(const p of bocas)livre=min(livre,hypot(p.x-X,p.z-Z)-r-p.r);
        bocas.push(m);
      }
      const custo=max(0,.939-livre)*99+abs(w-37)*.028+abs(l-18)*.026+abs(passo-.53)*1.69+max(0,32.14-u)*.194;
      if(custo<menor){
        menor=custo;melhor={x,z,t,y:cota(c,u),r:hypot(w,l)+11,h:.63,k:'cratera',id:0,u,d,w,l,livre,bocas};
      }
    }
  }
  if(melhor.livre<.185)return false;
  const p=melhor;
  for(const [i,q] of p.bocas.entries()){
    q.cs=cos(q.t);q.sn=sin(q.t);q.y=p.y+[0,1.076,4.261,7.982,5.876,3.44,1.289][i];
  }
  return p;
}

const ruido=`
 float h2(vec2 p){
   vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float mancha(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);
 }
`;

// O dique, a areia de basalto e a faixa vitrificada recebem os sulcos das
// rodas no próprio material do piso, sem uma segunda malha sobre a pista.
function solo(m){
  const a=m.a,mat=new T.MeshStandardMaterial({roughness:a===2?.66:.95});
  mat.customProgramCacheKey=()=>'nagas-'+a;
  mat.onBeforeCompile=s=>{
    const p=m.carro||{x:0,z:0,t:0};
    s.uniforms.uCarro={value:new T.Vector4(p.x,p.z,cos(p.t),sin(p.t))};
    const dados='varying vec4 vVia; varying vec3 vR; varying vec2 vCarga; varying vec3 nM;\n';
    s.vertexShader='attribute vec4 via; attribute vec2 carga; '+dados+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvVia=via; vR=position;vCarga=carga;nM=normal;');
    s.uniforms.uTempo=m.tempo; s.uniforms.uSal={value:m.nivel||0};
    s.fragmentShader=dados+ruido+'uniform vec4 uCarro; uniform float uTempo; uniform float uSal;\n#define SETOR '+a+'\n'+`
      // Variação da distância entre as duas bordas mais próximas da placa.
      vec2 casca(vec2 p){
        vec2 i=floor(p),f=fract(p);float a=3.,b=3.,k=0.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 q=vec2(float(x),float(y));
          vec2 m=.173+.654*vec2(h2(i+q),h2(i+q-7.13));
          float d=length(q+m-f);
          if(d<a){b=a;a=d;k=m.y;}else b=min(b,d);
        }
        return vec2(b-a,k);
      }
      float estrela(vec2 q){
        vec2 p=floor(q);
        float r=h2(p),f=length(fract(q)-vec2(.24+.54*r,.4+.26*h2(p+12.3)));
        return smoothstep(.916,.954,r)*(1.-smoothstep(.021,.107,f));
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=vR.xz;
      float vir=mancha(p*.194),barro=mancha(p*.89),gr=mancha(p*4.477),t=mancha(p*14.26);
      float v=(barro-.5)*.794+(vir-.5)*2.31+(gr-.5)*.58;
      float q=min(vVia.x,vVia.y),margem=smoothstep(-1.52,1.061,q+v*.653);
      vec3 areia=vec3(.661,.379,.159)+.079*v+.184*gr;
      float listras=.5+.5*sin(p.x*1.33+p.y*7.056+8.*vir+1.722*barro);
      float faixa=vVia.z;
      float dist=length(vR-cameraPosition);
      float det=1.-smoothstep(24.,71.,dist);
      float carga=1.-smoothstep(.83,2.44,vCarga.x+.174*v);
      vec3 tinta;
      #if SETOR == 0
        vec2 placas=casca(.937*p+.121*v);
        float borda=1.-smoothstep(.001,.031+.023*gr,placas.x);
        vec3 sal=mix(vec3(.566,.444,.332),vec3(.922,.923,.869),.362+.56*placas.y+.209*gr-.147*vir);
        tinta=mix(areia,sal,mix(.26,.971,margem));
        tinta*=1.-.289*det*borda*(.21+.79*margem);
        float meio=smoothstep(.18,1.144,vR.y-uSal+.168*v);
        tinta=mix(vec3(.173,.281,.249),tinta,meio*.884+.116);
        tinta=mix(tinta,vec3(.792,.482,.316),smoothstep(11.,21.,vR.y)*.66);
      #elif SETOR == 1
        vec2 rocha=casca(p*.477+.12*v);
        float mosaico=1.-smoothstep(.003,.046,rocha.x);
        float r=smoothstep(.51,1.136,vir+.17*gr+.12*barro);
        vec3 ped=vec3(.093,.063,.067)*(.5+rocha.y*.71+gr*.49);
        tinta=mix(vec3(.398,.164,.079)+.07*v+.116*gr,ped,.22+margem*(.186+r*.632));
        float pulso=0.5+0.5*cos(faixa*.47 - uTempo*1.69 - vir*2.1);
        float veios=(1.-smoothstep(.004,.134,casca(p*.285+.38*v).x));
        float quente=(1.-smoothstep(9.51,24.714,faixa))*smoothstep(2.,5.,vVia.w);
        quente *= (.32+.52*pulso)*(.29+veios*.85+smoothstep(.42,.67,barro)*.39);
        tinta=mix(tinta,vec3(.91,.175,.036),quente*.89);
        tinta*=1.-det*.51*max(mosaico,.21*gr);
      #else
        vec2 placas=casca(p*.131+.072*v);
        float fenda=1.-smoothstep(.002,.021,placas.x);
        float faixa1=(1.-smoothstep(35.,62.,faixa+4.*v));
        float band=smoothstep(.28,.841,vir+.34*barro+.125*faixa1);
        float reflexo=mix(.726,.914,band)*(.527+.465*faixa1);
        vec3 mineral=mix(vec3(.081,.107,.208),vec3(.132,.291,.442),placas.y*band);
        vec3 vidro=mix(mineral,vec3(.24,.156,.279),.381*vir);
        vec3 olho=reflect(normalize(vR-cameraPosition),normalize(nM+vec3(0.,.76,.0)));
        float brilho=estrela(olho.xz*vec2(58.,105.))+.71*estrela(olho.xz*vec2(161.,287.));
        tinta=mix(vec3(.436,.252,.188)*(1.+.132*v+.161*gr),vidro,reflexo);
        float lomo=smoothstep(1.,4.,vVia.w);
        float estria=estrela(p*.679+olho.xz*2.49)*smoothstep(.461,.79,band);
        tinta=mix(tinta,tinta*vec3(.444,.457,.663),lomo*faixa1);
        tinta+=vec3(.12,.471,.63)*det*fenda*band*(.311+.689*lomo);
        tinta+=vec3(.713,1.71,2.36)*estria*lomo;
        tinta+=vec3(.56,.984,1.28)*brilho*band*(.71+.29*margem);
        tinta+=.16*vec3(.082,.17,.32)*smoothstep(.24,.84,olho.y);
      #endif
      float desgaste=(1.-smoothstep(.075,.199,abs(vCarga.y-1.138)+.044*v))*smoothstep(.16,.63,gr+.386*vir);
      float linha=1.-smoothstep(.033,.097,abs(abs(vCarga.y-1.138)-.167));
      float sulco=desgaste*.46+linha*.19;
      tinta*=1.-sulco*det;
      tinta*=1.-.328*carga;
      tinta*=(.78+.14*t+.214*gr)*(.812+.219*listras*margem+.116*(1.-margem));
      #if SETOR == 2
      tinta=mix(tinta,vec3(.082,.057,.129)*(.56+.672*gr),lomo*.325);
      vec2 c=mat2(uCarro.z,uCarro.w,-uCarro.w,uCarro.z)*(p-uCarro.xy);
      float sombra=length((c+vec2(1.85,0.))*vec2(.18,.337));
      // Sulcos duplos. A roda chega pela borda da praça, curva e empaca.
      vec2 arco=vec2((c.x+4.)*1.4091,c.y-25.);
      float raio=length(arco);
      float radial=(25.-raio)/max(1.,length(arco*vec2(1.4091,1.))/max(1.,raio));
      float trajeto=c.x< -4.?radial:c.y;
      float rastro=abs(abs(trajeto)-2.16);
      float curva=smoothstep(3.6,7.,-c.x)*(1.-smoothstep(30.,36.,c.y));
      float casco=1.-smoothstep(3.,4.8,abs(trajeto)+.55*v);
      float derrape=(1.-smoothstep(.031,.337,rastro+.031*v));
      float sulcoFino=(1.-smoothstep(.026,.14,abs(rastro-.315)+.031*v));
      tinta=mix(tinta,tinta*vec3(1.41,1.05,.841)+vec3(.086,.061,.038),
          casco*curva*(.65+.33*gr));
      tinta*=1.-derrape*curva*(.45+.41*gr)*smoothstep(.167,.42,barro+.23*vir);
      tinta+=vec3(.315,.187,.074)*sulcoFino*curva*barro;
      float ranhura=abs((c.x-14.)-.311*(c.y-10.)+.007*(c.y-19.)*(c.y-19.));
      float corte=1.-smoothstep(.146,.433,abs(ranhura-.673)+.083*v);
      tinta*=1.-.731*corte*smoothstep(16.,24.,c.y)*(1.-smoothstep(28.,33.,c.y))*barro;
      float risco=(1.-smoothstep(.096,.269,rastro+.065*v))*(1.-smoothstep(-1.,1.32,c.x))*smoothstep(-8.01,-4.,c.x);
      float rolagem=min(abs(c.x+4.35),abs(c.x-.65));
      float contato=length(vec2(.874*rolagem,rastro*1.163));
      tinta*=1.-.637*(1.-smoothstep(.171,1.082,sombra));
      tinta*=1.-.83*(1.-smoothstep(.16,.751,contato));
      tinta*=1.-risco*(.58+.38*barro);
      float sulcoVelino=(1.-smoothstep(.03,.121,abs(rastro-.265)+.032*v))*smoothstep(-8.,-4.,c.x)*(1.-smoothstep(0.,1.21,c.x));
      tinta+=vec3(.344,.247,.177)*sulcoVelino*(.367+.633*barro);
      tinta+=vec3(.441,.149,.042)*(1.-smoothstep(.03,3.732,length(c-vec2(-2.476,3.483))))*(.13+.41*gr);
      #endif
      diffuseColor.rgb=max(vec3(.023),tinta);
    `);
  };
  return mat;
}


// Uma só superfície na arena. O contorno metálico e os triângulos da
// entrada permanecem no mesmo lote e usam o atributo original da malha.
function constelacao(material,un){
  material.customProgramCacheKey=()=>'x13-casca-de-vidro';
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,un);
    const ambos='varying vec3 lugar; varying float chapa;\n';
    s.vertexShader='attribute vec4 aux; '+ambos+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlugar=position; chapa=aux.x;');
    s.fragmentShader=ambos+ruido+`
      uniform vec4 uCentro;
      uniform vec3 uAro;
      uniform float uOnda;

      // Retorna o afastamento da fenda e a assinatura de cada faceta.
      vec3 vidroFundido(vec2 p){
        vec2 cel=floor(p),q=fract(p),id=vec2(0.);
        float a=8.,b=8.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 v=vec2(float(x),float(y));
          vec2 k=cel+v;
          vec2 j=vec2(h2(k+.743),h2(k-15.61));
          vec2 u=v+.074+.852*j-q;
          float d=dot(u,u);
          if(d<a){b=a;a=d;id=j;}else b=min(d,b);
        }
        return vec3(sqrt(b)-sqrt(a),id);
      }
      float astro(vec2 p,float tam){
        vec2 u=abs(p)/tam;
        return 1.0-smoothstep(.31,1.13,min(length(u*1.87),min(length(u*vec2(.79,7.6)),length(u*vec2(6.7,.616)))));
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      bool vitrea=chapa>1.5;
      vec2 c=lugar.xz-uCentro.xy;
      float distancia=length(c);
      vec3 reflexo=vec3(0.);
      vec3 face=vec3(0.,1.,0.);
      float polimento=.72;
      if(vitrea){
        vec2 p=mat2(.854,.52,-.52,.854)*c;
        vec2 f=p*vec2(.153,.229)+vec2(.097,-.056)*mancha(p*.37);
        vec3 placa=vidroFundido(f);
        float d=placa.x;
        float aa=min(.051,max(.003,fwidth(d)*.47));
        float margem=smoothstep(.6,1.,distancia*.054);
        float filete=1.-smoothstep(.002,.009+aa,d);
        float corte=1.-smoothstep(.008,.038+aa,d);
        float ondula=mancha(p*.23+placa.yz*2.);
        vec2 inclinacao=(placa.yz-.5)*.308+vec2(.014,-.022)*ondula;
        face=normalize(vec3(inclinacao.x,1.,inclinacao.y));
        vec3 v=normalize(lugar-cameraPosition);
        vec3 raio=reflect(v,face);
        float altura=raio.y+.133*raio.z;
        float nacar=mancha(raio.xz*4.061+raio.y*3.3);
        float luzeiro=pow(max(0.,dot(raio,normalize(vec3(.53,.39,-.86)))),18.);
        vec3 sombra=mix(vec3(.052,.071,.155),vec3(.069,.142,.225),placa.y);
        vec3 nacarado=mix(vec3(.041,.169,.286),vec3(.23,.162,.29),smoothstep(.171,.79,altura));
        diffuseColor.rgb=sombra*(.63+.24*ondula+.28*placa.z)*(1.-.53*corte);
        float brilho=.053+.20*pow(1.-abs(dot(v,face)),2.)+.078*luzeiro;
        reflexo=nacarado*brilho*(.53+.52*nacar+.43*margem);
        reflexo+=vec3(.069,.182,.259)*(corte-filete*.86)*(.24+.57*margem+.34*placa.z);
        reflexo+=vec3(.056,.101,.161)*filete*(1.-placa.z);
        // Algumas fendas finas avançam só parte da placa. O leito conserva
        // o contraste da sombra do herói e dos avisos de ataque no centro.
        if(placa.y>.416){
          vec2 linha=mat2(.73,.68,-.68,.73)*p;
          float rede=vidroFundido(linha*vec2(.31,.56)+.187*mancha(linha*1.29)).x;
          float risco=1.-smoothstep(.001,.013+min(.031,aa),rede);
          float fresta=smoothstep(.08,.226,d)*(1.-smoothstep(.237,.54,d));
          float fosco=smoothstep(.44,.68,mancha(p*.547))*(1.-smoothstep(.033,.127,aa));
          reflexo+=vec3(.058,.149,.231)*risco*fosco*fresta;
        }
        float seda=mancha(raio.xz*7.4+vec2(raio.y*11.,1.18));
        reflexo+=vec3(.017,.043,.052)*smoothstep(.56,.8,seda)*(.21+.79*margem);
        polimento=.456+.121*placa.z;
        vec2 b=vec2(c.x+.15*c.y,c.y-.07*c.x);
        float st=astro(b+vec2(4.14,3.61),.567)+astro(b+vec2(3.238,1.387),.323)
        +astro(b+vec2(1.831,.199),.734)+astro(b+vec2(-.215,.321),.412)
        +astro(b+vec2(-1.665,1.127),.524)+astro(b+vec2(-3.252,.882),.781)
        +astro(b+vec2(-4.613,-1.877),.441)+astro(b+vec2(-3.943,-3.22),.294);
        reflexo+=vec3(.32,.847,1.05)*st*smoothstep(11.,24.,distance(cameraPosition.xz,uCentro.xy));
      }
    `).replace('#include <normal_fragment_maps>',`
      if(vitrea) normal=normalize(mat3(viewMatrix)*face);
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=polimento;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vitrea?.163:.021;')
      .replace('#include <emissivemap_fragment>',`
        float an=(1.-smoothstep(0.,2.6,abs(distancia-uOnda)))*step(.2,uOnda)*uCentro.w;
        totalEmissiveRadiance+=reflexo+uAro*an*1.5;
      `);
  };
}


// Uma só cratera. O teste afasta o círculo externo de todas as pistas
// antes de instalar a fileira de sete bocas sobre o lábio de basalto.
function forno(P){
  const c=P.corr[0],s=P.salas[0],p=P.salas.at(-1);
  let melhor=1e6,q;
  for(let k=0;k<16;k++){
    for(const d of D)for(let i=0;i<22;i++){
      const d0=86+11*k,t=yaw(c)+d*(.11+.052*i);
      const x=s.cx+d0*sin(t),z=s.cz+d0*cos(t);
      if(P.formas.some(f=>geo.sd(f,x,z)<42.34)||P.areia.lotes.some(v=>hypot(v.x-x,v.z-z)<v.r+43.57))continue;
      const b=hypot(p.cx-x,p.cz-z);
      const a=abs(atan2(sin(t-yaw(c)),cos(t-yaw(c))));
      const custo=abs(a-.221)*112+abs(d0-125)*.315+b*.465;
      if(custo<melhor){
        melhor=custo;
        q={x,z,y:6.26+.99*P.salas[1].y,t:t+PI,r:39.5,h:.63,k:'cratera',id:6};
      }
    }
  }
  if(!q)throw Error('O Forno não encontrou margem segura');
  return q;
}
function gruta(P){
  const c=P.corr[0],s=P.salas[0];
  const pista=(x,z)=>P.formas.every(f=>geo.sd(f,x,z)>17.065)&&P.areia.lotes.every(p=>hypot(p.x-x,p.z-z)>p.r+16.114);
  let p;
  for(const lado of [-1,1]){
    for(let i=0;i<17;i++){
      const t=yaw(c)+lado*(.563+i*.079),x=s.cx+32.561*sin(t),z=s.cz+32.561*cos(t);
      if(pista(x,z)){p={k:'perola',x,y:s.y+.667,z,t:t+PI,r:14.35,h:.994,id:0};break;}
    }
    if(p)break;
  }
  return p;
}
class Areal {
  constructor(P){
    this.P=P;this.a=P.andar;this.lotes=P.areia.lotes.slice();
    const c=P.corr[0];
    if(this.a===0){
      const sinal=this.lotes.find(p=>p.k==='mulas');
      const dir=-Math.sign((sinal.x-c.ax)*c.dz-(sinal.z-c.az)*c.dx)||1;
      const [X,Z]=centro(c,(c.sa+c.sb)*.5,dir*18.02);
      this.lagoa={x:X,z:Z,t:yaw(c),dir,r:10.81};
      this.nivel=min(-.814,...P.salas.map(s=>s.y-.536));
    }
    if(this.a===1)this.cratera=escolher(P)||forno(P);
    if(this.a===2){
      this.carro=this.lotes.find(o=>o.k==='carroca');
      this.perola=gruta(P);
      if(this.perola)this.lotes.push(this.perola);
    }
    this.relevo();
  }
  margem(x,z){
    let d=1e6;
    for(const f of this.P.formas)d=min(d,geo.sd(f,x,z));
    return d;
  }
  amostra(x,z){
    const P=this.P,a=this.a;
    let d=1e5,y=0,carga=10,sol=100,via=90,peso=0,massa=0,rastro=54;
    for(const s of P.salas){
      const v=geo.sd(s.f,x,z);
      if(v<d){d=v;y=s.y;}
      const u=1/(4+max(0,v)**2);
      massa+=u*s.y;peso+=u;
      const l=hypot(x-s.cx,z-s.cz);
      sol=min(sol,l-s.R*.661);
      if(v<3.201)for(const p of s.quebra)carga=min(carga,hypot(x-p.x,z-p.z));
    }
    for(let i=0;i<P.corr.length;i++){
      const c=P.corr[i],u=x-c.ax,v=z-c.az,t=u*c.dx+v*c.dz,l=u*c.dz-v*c.dx;
      const h=max(-t,t-c.L,abs(l)-c.meia);
      via=min(via,max(-t,t-c.L,abs(l+.239*sin(t*.33))-.745*c.meia));
      if(h<d&&t>c.sa-1.31&&t<c.sb+1.31){d=h;y=cota(c,t);}
      if(!i||c.b===P.salas.length-1)rastro=min(rastro,max(abs(l),-t,t-c.L));
    }
    const col=this.cratera,ond=sin(.128*x+.033*z)+.638*cos(.071*x-.142*z)+.318*sin(.165*x-.19*z);
    const fora=grad(1.14,6.317,d);
    const faixa=cos(.028*x-.044*z);
    const crista=(.72+.34*ond)*(2.01*fora+grad(8,47,d)*4.615)+grad(31,87,d)*(9.12+6.46*faixa);
    let h=mist(y,massa/peso,grad(.818,8.263,d)),lago=36;
    if(a===0){
      // Entradas sobrepostas em escamas. Toda a massa d'água compartilha
      // uma única cota. O terreno sobe até a pista em diques de sal.
      const U=x*.93+z*.368,V=-x*.368+z*.93,T=17.86,W=26.18;
      const j0=round(V/T);
      for(let j=j0-1;j<=j0+1;j++){
        const b=U/W-.5*j,i=round(b);
        const v=(V-j*T)*1.31,u=(b-i)*W;
        const r=10.748+1.864*cos(i*1.62+j*5.19);
        lago=min(lago,hypot(u,v)-r+.45*ond+.81*sin(.24*u+.177*v));
      }
      const p=this.lagoa,dx=x-p.x,dz=z-p.z;
      const l=hypot(dx*cos(p.t)-dz*sin(p.t),.693*(dx*sin(p.t)+dz*cos(p.t)));
      lago=mist(lago,l-p.r+.41*ond,1-grad(p.r+.9,p.r+7.691,l));
      const longe=grad(61,113,d);
      const piso=this.nivel+lim(lago*.472+.145,-3.21,1.021)+.163*ond+.381*cos(x*.37-z*.129);
      h=mist(h,mist(piso,crista,longe),fora);
    }else if(a===1){
      const X=x-col.x,Z=z-col.z;
      const q=X*cos(col.t)-Z*sin(col.t),u=X*sin(col.t)+Z*cos(col.t);
      const r=col.bocas?28*hypot(q/col.w,u/col.l):hypot(X,Z);
      h+=crista*(.259+.4*grad(27,86,d));
      const k=grad(1.073,5.1,d)*(1-grad(34.884,54.026,r));
      const elev=col.y-8.78*(1-grad(9.71,22.901,r))-.46*ond+(col.bocas?2.781*(1+q*col.d/col.w):0);
      h=mist(h,elev,k);
      lago=r;
      if(col.bocas)for(const boca of col.bocas){
        const U=x-boca.x,V=z-boca.z,dx=U*boca.cs-V*boca.sn,dz=U*boca.sn+V*boca.cs;
        const l=max(abs(dx)-8.447,abs(dz)-3.718);
        if(l>4.471)continue;
        const ped=boca.ordem?1:grad(2.96,5.147,abs(dx));
        h=mist(h,boca.y,ped*grad(.491,1.211,d)*(1-grad(.21,4.471,l)));
      }
    }else{
      // A faixa vitrificada segue a diagonal de sudoeste para nordeste.
      const e=this.carro,f=abs((x-e.x)*.773+(z-e.z)*.635+5.871*ond);
      lago=f;
      const u=sin(.117*x+.071*z+.55*ond);
      h+=crista*(.821+.378*grad(17,33,d))+(1-u*u)*fora*(1.426+.547*ond);
      // Baixada após a curva da carroça e duna onde o vento retira lascas.
      const X=x-e.x,Z=z-e.z,L=X*cos(e.t)-Z*sin(e.t),V=X*sin(e.t)+Z*cos(e.t);
      if(V<47&&abs(L)<95&&d>.037){
        const aberto=(1-grad(31,95,abs(L+5)))*(1-grad(5,39,V));
        h=mist(h,e.y+.559*ond+1.29+.36*sin(V*.739+L*.24)+grad(28,99,-V)*(3.26+1.16*ond),aberto*fora*.923);
        const r=hypot((L+20.58)*.628,V+9.43+.185*(L+20.58));
        h+=fora*(1-grad(.32,9.172,r))*3.1;
        const curva=abs(hypot((L+4)*1.4091,V-25.)-25.);
        const trilho=(1-grad(3.03,7.094,curva))*grad(.052,1.037,d)*(1-grad(-2.61,4.021,L));
        h=mist(h,e.y+.114*ond*grad(10,21,-L),trilho);
      }
    }
    for(const p of this.lotes){
      const u=x-p.x,v=z-p.z,r=hypot(u,v);
      if(r>p.r+12.87)continue;
      const l=u*cos(p.t)-v*sin(p.t),t=u*sin(p.t)+v*cos(p.t);
      const caminho=max(abs(l)-1.556,-t,t-p.r-8.481);
      via=min(via,caminho);
      const m=max(1-grad(p.r+1.011,p.r+5.41,r),1-grad(.24,2.852,caminho));
      if(m>0)h=mist(h,p.y,m*grad(.342,1.33,d));
    }
    return [h,via,sol,lago,d,carga,rastro];
  }
  relevo(){
    const limite=this.P.salas.map(s=>({x:s.cx,z:s.cz,r:s.R})).concat(this.lotes);
    if(this.cratera)limite.push(this.cratera);
    const eixo=k=>{
      const u=min(...limite.map(p=>p[k]-p.r)),v=max(...limite.map(p=>p[k]+p.r)),ret=[];
      for(let j=floor(u)-7;j<=v+7;j+=1.035)ret.push(j);
      for(let j=0;j<29;j++){
        const b=1.224+.48*j;
        ret.unshift(ret[0]-b);ret.push(ret.at(-1)+b);
      }
      return ret;
    };
    const X=this.X=eixo('x'),Z=this.Z=eixo('z'),w=X.length,H=this.H=[];
    const pos=[],ind=[],vias=[],outros=[];
    for(let j=0;j<Z.length;j++)for(let i=0;i<w;i++){
      const n=H.length,x=X[i],z=Z[j],[h,u,v,q,d,g,l]=this.amostra(x,z);
      H.push(h);pos.push(x,h,z);vias.push(u,v,q,d);outros.push(g,l);
      if(i&&j)ind.push(n-w-1,n-1,n,n-w-1,n,n-w);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('via',new T.Float32BufferAttribute(vias,4));
    g.setAttribute('carga',new T.Float32BufferAttribute(outros,2));
    g.setIndex(ind);g.computeVertexNormals();
    this.chao=new T.Mesh(g,solo(this));this.chao.receiveShadow=true;
  }
  altura(x,z){
    const i=(a,p)=>{
      let l=0,r=a.length-1;
      while(l+1<r){const m=(l+r)>>1;if(a[m]<=p)l=m;else r=m;}
      return l;
    };
    const {X,Z,H}=this,k=i(X,x),l=i(Z,z),w=X.length,n=k+l*w;
    const a=lim((x-X[k])/(X[k+1]-X[k]),0,1),b=lim((z-Z[l])/(Z[l+1]-Z[l]),0,1);
    return H[n]*(1-max(a,b))+H[n+w+1]*min(a,b)+(a>b?H[n+1]*(a-b):H[n+w]*(b-a));
  }
}


function laje(F,r,y,d,cor,w=.68,h=.23,n=11){
  const pt=(k,r,Y)=>[r*sin(TAU*k/n),Y,r*cos(TAU*k/n)];
  for(let i=0;i<n;i++){
    F.cor(cor).quad(pt(i,r,y),pt(i,r+w,y),pt(i+1,r+w,y),pt(i+1,r,y));
    F.cor(d).quad(pt(i,r+w,y),pt(i,r+w,y-h),pt(i+1,r+w,y-h),pt(i+1,r+w,y));
  }
}
function marco(cen,F,p){
  if(B.MARCOS.escamas)B.MARCOS.escamas(cen,F,p);
}
function beiral(cen,F){
  const m=cen.areal,p=m.cratera;
  if(!p)return;
  const boca=[];
  for(let j=0;j<7;j++){
    const t=p.t+j*TAU/7,r=29.167;
    const [x,z]=ponto(p,t,r),q=p.bocas?.[j]||{k:'mandibula',id:6,x,y:p.y,z,t,r:9.15,h:.644,ordem:j};
    F.em(q.x,q.y,q.z,0,q.t);
    marco(cen,F,q);
    // A soleira fica escalonada, enquanto os dois pés assentam sobre o rochedo.
    for(const d of D){
      F.em(d*5.953,-.361,.367);
      F.cor('432f31').lofa([[-2.283,2.924,2.44],[.033,2.267,2.38],[.218,2.114,1.97]],7).sai();
      for(let k=0;k<3;k++){
        F.em((!j?5.687:3.273)*d+k*1.238*d,-.59,4.691+.612*sin(k),0,t+.631*k,.244*d);
        F.cor(k===2?'65443d':'583234').lofa([[-.892,1.339],[.911+1.019*k,1.061],[1.209+k,1.025]],5).sai();
      }
    }
    F.sai();
    boca.push(q);cen.lotes.push(q);
  }
  cen.sinais.bocas=boca;
}
function baliza(F,a,h,op=0){
  if(!a){
    // Cotas de enchente da Corrente Baixa, legíveis do lado do dique.
    F.cor('6c4333').lofa([[-1.72,.246],[h-.21,.177],[h,.125]],6);
    for(let j=0;j<5;j++){
      const q=h-.362-.379*j;
      bloco(F,j===2?'af4324':marfim,.057,q,.151,j%2?.411:.283,.107,.108);
    }
    for(const d of D)pau(F,'795242',[0,.867,0],[d*.62,-.263,0],.091,5);
    F.cor(aco).lofa([[h-.126,.23],[h+.109,.21]],6);
    if(op)faixa(F,h,op===1?'2e7979':'ce6d32');
  }else if(a===1){
    F.cor('392c35').lofa([[-.87,.677],[.481,.593],[h-.29,.331],[h,.206]],5);
    F.cor(latao,.269).lofa([[h-.923,.476],[h-.813,.464],[h-.711,.444]],5);
    F.em(0,h-.167,0,-.153);
    F.cor('b85c31').caixa(1.151,.821,.271,.069);
    for(const d of D)pau(F,linho,[d*.36,-.207,.153],[0,.207,.153],.061);
    F.sai();
  }else{
    F.cor('252841',.529).lofa([[-1.78,.347],[.317,.29],[h-.201,.139],[h,.193]],8);
    for(const d of D)pau(F,cobre,[0,.961,0],[d*.603,-.268,0],.091,5);
    for(let i=0;i<2;i++){
      F.em(0,h-i*.647,0,0,0,PI*.25);
      F.cor(i?latao:'23304e',.54).caixa(i?.414:.849,i?.414:.849,.239,.032);
      F.cor(i?'87dff1':'f6cd86',.284,i?.581:.27).caixa(i?.229:.642,i?.229:.642,.274,.021);F.sai();
    }
    bloco(F,latao,0,h+.529,0,.421,.099,.294);
    F.cor('76e1e2',.227,.511).lofa([[h+.554,.132],[h+.953,.043]],6);
    for(const d of D)bloco(F,cobre,d*.177,h+.455,0,.095,.538,.122);
  }
}
function faixa(F,h,cor){
  const ponto=(k,y)=>[k*.472,h-.126+.087*sin(k*1.673)-y-.079*k,.123*cos(k*1.741)];
  for(let j=0;j<3;j++){
    const p=[ponto(j,0),ponto(j,.611),ponto(j+1,.611),ponto(j+1,0)];
    F.cor(j===1?linho:cor); F.quad(...p);F.quad(...p.reverse());
  }
}
function passagemBaixa(cen,s,F){
  const a=cen.P.andar,{x,z}=s.saida;
  const y=cen.P.altura(x,z);
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const X=2.892*d;
    F.em(X,0,0);
    if(a){
      F.cor('412b36').lofa([[-.272,.922],[1.051,.654],[4.77,.531],[6.301,.323]],6);
      for(const j of [1.09,3.412,4.643])F.cor(latao,.24).lofa([[j-.157,.683],[j,.694],[j+.181,.634]],6);
      F.em(0,5.898,0,0,0,.343*d).cor('6dd8da',.43,.117).lofa([[-.56,.449],[.343,.516],[1.72,.076]],5).sai();
      F.cor(aco).curva([[0,4.411,0],[-.841*d,4.069,0],[-.657*d,3.147,0]],[.349,.177,.015],7);
    }else{
      F.cor('603c2c').lofa([[-.27,.477],[5.364,.317],[5.974,.043]],7);
      for(const h of [1.1,3.218,4.783])F.cor('cb995c').lofa([[h-.208,.471],[h+.103,.476]],7);
      F.em(0,0,.373);
      for(let j=0;j<4;j++)bloco(F,j===1?'ad3829':linho,0,1.649+j*.394,.025,.412,.168,.107);
      F.sai();
    }
    bloco(F,aco,0,3.747,.597,.117,.117,1.017);
    lume(F,0,3.216,1.045,.817,a?'6cecfa':'ffd377');
    F.sai();
  }
  if(a){
    F.cor('68434a').chapa([[-3.47,4.31],[-2.91,5.581],[0,6.881],[2.91,5.581],[3.47,4.31],[0,5.646]],.864);
    for(const d of D)pau(F,cobre,[d*3.141,5.383,.45],[0,6.727,.45],.081);
  }else{
    bloco(F,'694234',0,4.531,0,7.55,.276,.45);
    for(const d of D)faixaPoste(F,2.833*d);
    for(let i=-5;i<=5;i++){
      const h=5.736+.248*cos(i*.63);
      bloco(F,'c68043',i*.526,h-.96,.01,.267,2,.163);
      bloco(F,aco,i*.526,h-.123,.016,.315,.142,.214);
    }
  }
  F.sai();
  saida(cen,s,a?0x85cce3:0xffbf72);
}
function faixaPoste(F,x){F.em(x,0,0);faixa(F,5.467,'247877');F.sai();}

function plato(cen,s,F){
  const a=cen.P.andar,arena=s.tipo==='arena';
  for(const p of s.plat){
    const fora=geo.afasta(p.f,p.rampa),pts=p.f.pts,y=s.y+p.h;
    const o=[p.f.cx,y,p.f.cz];
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      const v=[[fora[i][0],s.y+.013,fora[i][1]],[fora[j][0],s.y+.013,fora[j][1]],
        [pts[j][0],y,pts[j][1]],[pts[i][0],y,pts[i][1]]];
      if((v[1][2]-v[0][2])*(v[2][0]-v[0][0])<(v[1][0]-v[0][0])*(v[2][2]-v[0][2]))v.reverse();
      F.cor(['cba886','604043','6a617e'][a]).quad(...v);
    }
    cen.poligono(F,p.f,y,arena?'5f5267':['dcaf81','855442','807088'][a],2);
    F.o=0;
    const pt=(r,t)=>[o[0]+r*sin(t),y+.022,o[2]+r*cos(t)];
    const R=p.f.R*(arena?.96:.891);
    for(let j=0;j<128;j++){
      const a0=j*TAU/128,b0=(j+1)*TAU/128;
      const r=t=>R-(arena?.442:0)*(1+cos(t*9));
      const x=r(a0),v=r(b0);
      F.cor(arena?'e89243':'c7b476',.09,.157).quad(pt(x-.18,a0),pt(x,a0),pt(v,b0),pt(v-.18,b0));
      if(arena){
        F.cor('592f41').quad(pt(x-.31,a0),pt(x-.21,a0),pt(v-.21,b0),pt(v-.31,b0));
        if(j%4===0)F.cor('dab06a').quad(pt(x-.375,a0),pt(x-.68,a0+.009),pt(x-1.53,a0+.002),pt(x-.68,a0-.018));
      }
    }
  }
}

// A estrela de metal presa no cubo responde ao fragmento sob o eixo.
// A lanterna continua iluminando a carga de longe no patamar, mesmo em
// qualidade baixa quando o motor reserva luzes para o entorno do herói.
function acidente(cen,F,p){
  const ini=F.p.length;
  marco(cen,F,p);
  const [x,z]=ponto(p,p.t,3.483,-2.476);
  for(let i=ini;i<F.p.length;i+=3){
    const d=hypot(F.p[i]-x,F.p[i+1]-p.y-2.752,F.p[i+2]-z);
    const u=1/(1+.137*d*d);
    F.a[i/3*4+2]+=.047+.391*u;
    F.c[i]*=1+.51*u;F.c[i+1]*=1+.279*u;
  }
  // Montante da caixa, avanço articulado e corrente da lanterna.
  bloco(F,aco,-3.107,3.287,1.762,.134,.468,.147);
  pau(F,'685346',[-3.107,3.448,1.78],[-2.476,3.448,3.483],.069,6);
  pau(F,latao,[-3.107,3.148,1.76],[-2.789,3.448,2.642],.057);
  pau(F,madeira,[-2.476,3.45,3.483],[-2.476,2.948,3.483],.052);
  lume(F,-2.476,2.419,3.483,1.094,'ffde70');
  cen.P.luzes.push({x,y:p.y+2.532,z,cor:0xffb454,f:.629,sala:p.id});
  const pt=t=>[.65+.676*sin(t),1.39+.69*cos(t),2.779+.126*cos(t)];
  const anel=[[-1.244,.751,2.638],[-.74,.958,2.892],[-.24,1.167,2.965]];
  for(let i=0;i<12;i++)anel.push(pt(-1.939+i*.347));
  anel.push([1.161,1.014,2.482],[.913,1.203,2.326]);
  F.cor('c08743',.218,.253).curva(anel,.105,6);
  F.cor('ffc965',.165,.323).curva(anel.slice(1,-1).map(([x,y,z])=>[x,y,z+.085]),.044,5);
  // A corda rompida e o fardo apoiado de lado alcançam o sulco da roda.
  F.em(-4.248,0,3.875,0,-.287);
  F.em(-.078,.413,0,0,.081,1.571);
  F.cor('793750').lofa([[-1.051,.285,.439],[-.861,.46,.564],[.447,.472,.573],[.619,.442,.512],[.744,.107,.11],[.876,.194,.215]],8);
  for(const d of [-.673,.35])F.cor('d9a560').lofa([[d,.482,.591],[d+.093,.481,.588]],8,{t0:0,t1:0});
  F.sai();
  F.cor('b68041').curva([[-.876,.489,0],[-1.297,.151,.16],[-1.114,.053,.724],[-.188,.044,1.271],[.519,.059,.991],[.947,.062,1.31]],[.097,.071,.062,.073,.067,.055],6);
  F.sai();
  for(const d of D){
    F.em(d===1?5.638:-6.144,0,3.873,0,-d*.033);
    baliza(F,2,d===-1?5.463:3.167);F.sai();
  }
}
function anelVitrificado(cen,F){
  const m=cen.areal,p=m.carro;
  const [x,z]=ponto(p,p.t,-10.51);
  const lamina=cen.sinais.vidro=[];
  const v=atan2(.871,-.587);
  for(let i=-13;i<=13;i++){
    const t=p.t+.718+.66*sin(i*2.717);
    const u=i*3.463;
    const faixa=2.761*cos(2.347*i-.41);
    const X=x+sin(v)*u-faixa*cos(v),Z=z+cos(v)*u+faixa*sin(v);
    if(m.margem(X,Z)<7.831||m.lotes.some(o=>o!==p&&hypot(X-o.x,Z-o.z)<o.r+7.171))continue;
    const dx=(X-p.x)*cos(p.t)-(Z-p.z)*sin(p.t),dz=(X-p.x)*sin(p.t)+(Z-p.z)*cos(p.t);
    if(dz>-6.41&&abs(dx)<12.735||dz>0&&abs(dx)<16.261)continue;
    const g=(i+14)%7,delta=[.78,.53,.97,.39,.88,.646,.163][g];
    const y=m.altura(X,Z),h=2.491+delta*(5.96+5.374*grad(4,18,abs(u)));
    const w=1.326+.935*abs(sin(2.731*i+.48)),r=h+.714;
    lamina.push({x:X,z:Z,y,r});
    F.em(X,y-.771,Z,0,t,[-.077,-.811,-.49,-.184,-.273,-.536,.142][g]);
    const f=(a,y,z)=>[a*w,y,z*w];
    const base=[f(1.071,-4.941,.44),f(.917,-4.941,-.474),f(-.907,-4.941,-.693),f(-1.2,-4.941,.57),f(-.044,-4.941,.881)];
    const medio=[f(1.006,r*.613,.423),f(.936,r*.714,-.48),f(-.611,r*.722,-.421),f(-.814,r*.571,.448),f(.096,r*.477,.814)];
    const cima=[f(.934,r*.817,.317),f(.879,r*.867,-.332),f(.018,r,-.231),f(-.142,r*.882,.28),f(.423,r*.747,.539)];
    const paleta=['234563','203053','4d708e','224978','175671'];
    F.pele([base,medio,cima],{t1:0,cores:(k,j)=>[k?['4188a8','42608e','5876a6','4674a4','306887'][j]:paleta[(j+i%2+5)%5],.238,.179+delta*.132]});
    const ponta=f(.388,r*.939,.19);
    for(let j=0;j<5;j++)F.cor(j===3?'96dbfa':'587ac7',.118,.456).tri(ponta,cima[j],cima[(j+1)%5]);
    if(g%2===0)F.cor('89daec',.152,.369).curva([cima[3],medio[3],base[3]],[.028,.069,.056],5);
    F.sai();
    if(g===0||g===5)vidro(F,X+1.16,m.altura(X+1.16,Z+.382)-.139,Z+.382,w*.715,h*.65,t+.317,'3d719c');
  }
}

function rochedo(F,x,y,z,r,h,cor,t=0,vitro=false){
  const a=sin(17.61*x+z),b=cos(z*3.137-5.748*x);
  const n=6+(a>.141?2:0),g=.492+.221*a,e=.72+.157*b,rx=.11+.22*b;
  const anel=(f,d)=>Array.from({length:n},(_,i)=>{
    const u=(i+.367*a)/n*TAU, r1=1+.082*sin(3*u+x)+.075*cos(11.57*i+z);
    return [r*((sin(u)*r1*d)+f*rx),h*(f+min(1,max(f*1.873,0))*(a*.119*sin(u)+.073*cos(2*u-t))),r*(cos(u)*r1*d*e+f*a*.208)];
  });
  const R=[anel(-1.356-.38/h,.889),anel(.042,1),anel(.38+g*.197,.87),anel(.521+g*.209,.787),anel(.965,g+.058),anel(1,g)];
  F.em(x,y,z,0,t);
  F.cor(cor,vitro?.35:.02).pele(R);
  F.sai();
}
function pilar(F,h,r=1,cor='885236'){
  F.cor(cor).lofa([[-2.64,r*1.039],[.74,r*1.07],[h*.273,r*.76],[h-.37,r*.687],[h,r*.456]],8,{e:3.19});
  for(const j of [1.26,h*.63,h-.714]){
    F.cor(j===1.26?'543133':'a67348').lofa([[j-.266,r*.979],[j,r*.982]],8,{e:3.31});
  }
}
function vidro(F,x,y,z,r,h,t,cor){
  F.em(x,y,z,0,t,.144+.39*sin(1.721*t));
  F.cor(cor,.42,.086).lofa([[-h*.621,r,r*.641],[h*.59,r*.976,r*.576,.108*r,0],[h*.974,.047,.064,r*.571,.16*r]],5);
  F.sai();
}
function semLotes(m,x,z,r){
  if(m.margem(x,z)<r)return false;
  if(m.cratera&&hypot(x-m.cratera.x,z-m.cratera.z)<r+m.cratera.r)return false;
  if(m.lagoa&&hypot(x-m.lagoa.x,z-m.lagoa.z)<r+17.182)return false;
  for(const p of m.lotes){
    const u=x-p.x,v=z-p.z,t=u*sin(p.t)+v*cos(p.t),l=u*cos(p.t)-v*sin(p.t);
    if(hypot(u,v)<p.r+r+1.47||abs(l)<r+2.971&&t>0&&t<p.r+16)return false;
  }
  return true;
}
function serras(cen,F){
  const m=cen.areal,a=m.a,X=m.X,Z=m.Z,S=new Sorte(758+a*783+cen.P.semente%741);
  const cor=a===1?['302736','5e3635','463035','603839']:a===2?['383450','494059','775263','755449']:['c78552','bf7d55','d29261','b16147'];
  // Fendas de Khazrundel ao norte, montes em sequência de vértebras
  // em direção ao mar. As maiores formas ficam fora das áreas jogáveis.
  const x=.5*(X[0]+X.at(-1)),z=.5*(Z[0]+Z.at(-1));
  for(let i=0;i<73;i++){
    const t=i/73*TAU,r=.41*(X.at(-1)-X[0]),d=.41*(Z.at(-1)-Z[0]);
    const u=x+sin(t)*r,v=z+cos(t)*d;
    let H=13+23*(1-cos(t))+47*(S.n()**2);
    const w=21+23*S.n();
    if(a===2){
      const p=m.carro,dx=u-p.x,dz=v-p.z;
      const f=dx*sin(p.t)+dz*cos(p.t),l=dx*cos(p.t)-dz*sin(p.t);
      H*=1-grad(10,89,-f)*(1-grad(.47,1.4,abs(l)/max(8,-f)))*.736;
    }
    rochedo(F,u,0,v,w,H,cor[i%4],t);
    if(i%7<3)rochedo(F,u+w*.63,0,v-.24*w,w*.67,H*.964,cor[(i+1)%4],t+.21);
  }
  const n=a===0?106:a===1?476:490;
  for(let j=0;j<n;j++){
    const u=mist(X[14],X.at(-15),S.n()),v=mist(Z[14],Z.at(-15),S.n());
    const r=1.618+S.n()**2*7.757,dist=m.margem(u,v);
    if(!semLotes(m,u,v,r*1.811+2.226))continue;
    if(a===2){
      const p=m.carro,dx=u-p.x,dz=v-p.z;
      const lateral=dx*cos(p.t)-dz*sin(p.t),frente=dx*sin(p.t)+dz*cos(p.t);
      if(hypot(dx,dz)<r+28.65||frente<16.44&&frente>-119&&abs(lateral+6)<r*2.11+34.71)continue;
    }
    const h=r*(.801+1.43*S.n())*grad(9,27,dist)+r*.492;
    const y=m.altura(u,v),t=S.n()*TAU;
    if(a===0&&y<.381)continue;
    const c=cor[j%4];
    if(a===1||a===0&&dist>48){
      rochedo(F,u,y-.517,v,r,h,c,t);
      for(let i=0;i<3;i++){
        const b=t+i*1.677,x1=u+sin(b)*r*.928,z1=v+cos(b)*r*.928;
        rochedo(F,x1,m.altura(x1,z1)-r*.097,z1,r*.663,h*(.324+.424*S.n()),cor[(j+i)%4],b);
      }
    }else if(a===2){
      if(j%6===0||dist>51){
        rochedo(F,u,y-.809,v,r,h*.604,c,t,true);
        vidro(F,u,y,v,r*.622,h*1.261,t,j%2?'567bac':'525786');
        if(j%2)vidro(F,u-r*.477,y,v+r*.175,r*.432,h*.967,t+.188,'786998');
      }else if(j%9===1&&dist>33){
        F.em(u,y-.621,v,0,t,-.042);
        pilar(F,h,1.418,'694954');F.sai();
      }
    }
  }
}
function balizas(cen,F,c,i){
  const m=cen.areal,a=m.a,t=yaw(c);
  const u=c.sa+3.987,v=c.sb-3.72,n=max(2,round((v-u)/(a===2?8.34:10.911)));
  const S=new Sorte(888+i*15);
  for(const d of D){
    for(let j=0;j<=n;j++){
      if(a===1&&((j>0&&j<n)||d===-1&&j===n))continue;
      if(d===-1&&j>0&&j<n&&(a!==2||j%3===0))continue;
      const l=mist(u,v,j/n)+(j%2?d*.438:0),[x,z]=centro(c,l,d*(c.meia+1.31));
      if(m.margem(x,z)<.931||!i&&m.cratera?.bocas&&abs(l-m.cratera.u)<5.41)continue;
      const y=m.altura(x,z),H=1.916+.816*abs(j/n-.5)+.369*S.n();
      F.em(x,y,z,0,t-d*PI*.5);
      baliza(F,a,H,j===0?1:j===n&&d===1?2:0);
      F.sai();
    }
    for(let j=0;j<(a===1?9:19);j++){
      const l=mist(u-1.221,v+1.376,S.n()),r=.268+.656*S.n(),[x,z]=centro(c,l,d*(c.meia+1.875*r+.528+2.357*S.n()));
      if(!semLotes(m,x,z,1.278*r))continue;
      const h=m.altura(x,z),t=S.n()*PI;
      if(a===0){
        if(h<m.nivel-.329)continue;
        rochedo(F,x,h-.17,z,r,r*.64,'e5c8a5',t);
      }else if(a===1)rochedo(F,x,h-.19,z,r,r*(1.4+S.n()),j%3===0?'402439':'543637',t);
      else if(j%5===0){
        rochedo(F,x,h-.048,z,r,r*.637,'56435a',t);
        for(let k=0;k<3;k++)vidro(F,x+r*.52*sin(k*2.13),h,z+r*.47*cos(k*2.13),r*.561,r*(.8+.92*S.n()),t+k,'77b4cd');
      }
    }
  }
}
function salina(cen,F){
  const m=cen.areal,p=m.lagoa;
  const x=.5*(m.X[0]+m.X.at(-1)),z=.5*(m.Z[0]+m.Z.at(-1));
  const mat=new T.MeshStandardMaterial({color:0x589c9c,roughness:.638,metalness:.044});
  mat.onBeforeCompile=s=>{
    s.uniforms.uTempo=cen.tempo;
    s.vertexShader='varying vec2 lugar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlugar=position.xy;');
    s.fragmentShader='uniform float uTempo; varying vec2 lugar;\n'+ruido+s.fragmentShader.replace('#include <color_fragment>',`
      float v=mancha(lugar*.16)+mancha(lugar*.493)*.411;
      float l=mancha(vec2(lugar.x*.438,lugar.y*2.72)+v+uTempo*.274);
      diffuseColor.rgb=mix(vec3(.017,.183,.197),vec3(.182,.627,.569),v*.721+l*.166);
      diffuseColor.rgb+=vec3(.316,.596,.444)*smoothstep(.74,.778,l);
    `);
  };
  const M=new T.Mesh(new T.PlaneGeometry(m.X.at(-1)-m.X[0],m.Z.at(-1)-m.Z[0]),mat);
  M.position.set(x,m.nivel,z);M.rotation.x=-PI/2;M.receiveShadow=true;cen.g.add(M);
  cen.lamina=M;
}



function sacoleiro(F,w,h,a,cor){
  for(const d of D){
    pau(F,madeira,[d*w*.48,-.634,-2.321],[d*w*.48,h+.31,-2.321],.144,7);
    pau(F,cobre,[d*w*.48,h-.181,-2.321],[d*w*.48,h-1.477,.683],.153,7);
    pau(F,madeira,[d*w*.48,-.411,1.321],[d*w*.48,h-.419,1.321],.136,7);
    L.cabo(F,[d*w*.48,h-.164,-2.321],[d*w*.48,h-.53,1.321],.112,.047);
  }
  bloco(F,madeira,0,h,-2.36,w+.273,.245,.226);
  bloco(F,madeira,0,h-.527,1.36,w+.274,.175,.236);
  pano(F,w,h,-2.35,3.728,cor,linho,.714);
}
function postos(cen,F,p){
  const k=p.k,a=cen.P.andar,w=7.163;
  if(k==='mulas'){marco(cen,F,p);cocho(F);}
  else if(k==='carroca')acidente(cen,F,p);
  else if(k==='perola')grutaFria(cen,F,p);
  else if(k==='registro'||k==='carga'||k==='sal'||k==='sino'||k==='passo'){
    sacoleiro(F,w,k==='sino'?3.311:4.216,a,k==='registro'?'24857c':a?'8b453a':'bb5639');
    if(k==='sino'){
      pau(F,cobre,[-2.211,2.311,.072],[1.265,2.311,.072],.097);
      for(const d of D)bloco(F,madeira,-.489+d*1.592,1.152,.072,.167,2.353,.211);
      campainha(F,-.453,1.683,.081,1.278);
      for(const d of D)L.cabo(F,[-.45,2.198,.081],[d*1.521-.414,2.338,.081],.18,.051);
      caixa(F,2.128,0,-.248,.796);
    }else if(k==='registro'){
      mesa(F,w-.693,1.071,.336,1.414,madeira);
      ordem(F,.541,1.073,.441,.263,1.177);
      anfora(F,-1.694,1.072,.334,.641,'477d7b');
    }else{
      for(let j=0;j<4;j++)saco(F,j*1.181-2.731,0,.237,.93+.163*sin(j),'ded6bd');
      caixa(F,1.893,0,-.456,1.094);
    }
  }else if(k==='diques'||k==='pescaria'){
    desembarque(cen,F,p);
    if(k==='diques'){
      for(const e of D){
        F.em(e*2.912,0,.726);baliza(F,0,e>0?4.744:3.42,e>0?1:0);F.sai();
      }
      F.em(-2.762,0,-1.428,0,.902,0,.724);sarilho(F,4.134,'cabo');F.sai();
    }else{
      F.em(2.998,0,-.172,0,-.939,0,.748);mudas(F,4.096,'b1694f',true);F.sai();
      for(let i=0;i<3;i++)cesto(F,-2.011-.536*i,0,1.684-i*.926,.84+.133*i);
    }
  }else if(k==='silencio'||k==='placas'){
    mudas(F,6.199,k==='placas'?'6799b4':'bb7a4e');
    amostras(F,k==='placas');
  }else if(k==='pedreira'||k==='ferrarias'){
    F.em(.787,0,-1.842);sarilho(F,5.471,'roda');F.sai();
    for(const d of D){
      F.em(2.556*d,0,-1.277);
      if(d<0)baliza(F,1,4.927);
      else for(let i=0;i<3;i++)rochedo(F,-1.685+i,.04,2.461,1.099,1.767-.309*i,'5d4049',.761*i);
      F.sai();
    }
  }else if(k==='estaca'){
    F.em(-.485,0,-1.448);baliza(F,0,6.866,2);F.sai();
    F.em(1.662,0,.532,0,-.313,0,.713);sarilho(F,5.19,'cabo');F.sai();
    cesto(F,-1.953,0,.813,.93);
  }else if(k==='fonte'){
    sacoleiro(F,6.241,3.955,a,['328279','80494a','444075'][a]);
    F.em(-2.613,0,-3.385,0,0,0,.818);cocho(F);F.sai();
    for(const d of D)anfora(F,-1.739,0,-.477+.836*d,1.111,d>0?'975048':'306373');
  }else if(k==='vigia'){
    visor(F);
    F.em(-2.924,0,-.176,0,.457);mesa(F,2.31,.944,.528,.962,madeira);ordem(F,0,.949,.584);F.sai();
    F.em(2.41,0,-.08);baliza(F,2,4.451);F.sai();
  }else{
    for(const e of D){
      F.em(e*2.323,0,-1.62,0,0,e*.063);pilar(F,e===1?5.88:8.023,1.184,a===1?'483440':'72405b');F.sai();
    }
    F.em(0,0,-1.411,0,0,0,.68);visor(F);F.sai();
  }
}
function amostras(F,h){
  for(const d of D){
    caixa(F,2.139*d,0,1.293,.748);
    if(d>0)anfora(F,2.139,1.038,1.293,.681,h?'477a92':'b57843');
  }
}
function grutaFria(cen,F,p){
  for(const d of D){
    F.em(d*7.91,0,-4.944);
    F.cor(d===1?'46344c':'55425c').lofa([[-2,3.11,6.577],[4,3.217,6.579],[7.042,3.6,6.378],[8.64,2.221,5.876]],8,{e:5.21});
    F.sai();
    rochedo(F,d*8.1,-.5,2.79,2.765,5.811+d*1.078,'523d4d',d*1.33,true);
    for(let i=0;i<4;i++)vidro(F,d*(6.608+.943*i),.14,3.84+.781*sin(i*2.7),.818,2.83+1.606*sin(1.346*i),i*.78,'7281a9');
  }
  F.em(0,-.46,-4.89);
  F.cor('544165').lofa([[6.564,7.861,6.873],[8.46,8.221,7.15],[11.264,5.976,5.216]],8,{e:4.67});
  F.sai();
  bloco(F,'251f3a',0,3,-11.886,13.29,9.3,2.122);
  for(const d of D){
    rochedo(F,10.932*d,.13,-5.318,4.121,8.617+d*1.486,'49344d',d*1.146,true);
    rochedo(F,12.117*d,.12,.691,2.626,4.337+d*1.114,'48374c',d*1.289,true);
    F.em(3.638*d,7.653,-6.283,0,d*.369);
    F.cor('493952').lofa([[-.107,5.211,4.818],[2.029,5.119,4.416],[4.621-d*1.57,3.317,3.822],[5.221-d*1.51,1.789,1.359]],7);F.sai();
  }
  const b=movel(cen,F,'Pérola Fria',P=>marco(cen,P,p));cen.fauna.perola=b;
  let k=0,ant=0;
  cen.movimentos.push(t=>{
    const h=cen.heroi;
    if(h&&hypot(h.x-p.x,h.z-p.z)<27.344)k=min(1,k+lim(t-ant,0,.1)*.321);
    ant=t;
    const v=grad(0,1,k),[x,z]=ponto(p,p.t,3.551-8.186*v);
    b.position.set(x,p.y,z);
    b.rotation.y=p.t+.15*sin(PI*4*k)*sin(PI*k);
  });
  const [x,z]=ponto(p,p.t,3.551);
  b.position.set(x,p.y,z);
}


// Os currais dos Sobek ficam ao fundo dos diques. A cota de cada
// estaca vem do fundo da salina no ponto onde ela toca o chão.
function desembarque(cen,F,p){
  const m=cen.areal;
  const chao=(x,z)=>m.altura(...ponto(p,p.t,z,x))-p.y;
  const longo=p.k==='pescaria',extensao=longo?15.712:13.8;
  const [X,Z]=ponto(p,p.t,-extensao);
  if(m.margem(X,Z)<12.96||m.lotes.some(o=>o!==p&&hypot(o.x-X,o.z-Z)<o.r+10.76))return;
  const reg=cen.sinais.palafitas||(cen.sinais.palafitas=[]);
  if(reg.some(o=>hypot(o.x-X,o.z-Z)<o.r+12.42))return;
  reg.push({x:X,z:Z,r:longo?11.172:5.074,k:p.k,frente:p.frente??p.id});
  const qtd=longo?2:1;
  let H=max(.791,chao(0,-extensao)+.622,m.nivel-p.y+1.415),w=6.131;
  for(const x of (longo?[-3,0,3,7,10]:[-3,0,3]))for(const d of [-3,3])H=max(H,chao(x,-extensao+d)+.69);
  if(p.aldeia)H=max(H,2.76);
  
  const estaca=(x,z,y,r=.115)=>{
    const h=chao(x,z);
    pau(F,madeira,[x,h-.36,z],[x,y,z],r,7);
  };
  const D0=p.aldeia?-.44:1.713,b=extensao-3.134,n=ceil((b-D0)/.392);
  for(let j=0;j<n;j++){
    const r=D0+(j+.5)/n*(b-D0);
    bloco(F,j%3===0?'9b573a':'976842',0,H*(r-D0)/(b-D0)-.105,-r,2.336,.189,(b-D0)/n-.014);
  }
  for(const d of D){
    for(let i=0;i<=4;i++){
      const z=-mist(D0,b,i/4),y=H*i/4;
      estaca(1.065*d,z,y+.974,.087);
      if(i>0)L.cabo(F,[1.065*d,y+.826,z],[1.065*d,y+.826-H*.25,z+(b-D0)*.25],.158,.042);
    }
    pau(F,'634134',[d*.808,-.108,-D0],[d*.808,H-.105,-b],.141,5);
  }
  for(let j=0;j<qtd;j++){
    const x=j*7.038,z=-extensao+.585*j;
    for(const d of D){
      for(const k of D)estaca(x+d*3.088,z+k*2.907,H+.473,.182);
      estaca(x+d*2.531,z-1.822,H+(j?2.673:3.334),.126);
      estaca(x+d*2.531,z+1.426,H+(j?2.735:3.328),.126);
    }
    for(const d of D){
      const pt=chao(x+d*3.088,z+2.907),h=max(pt+.284,H-1.943);
      pau(F,'644233',[x+d*3.088,h,z+2.907],[x+d*1.159,H-.288,z+2.907],.139,5);
      pau(F,'644233',[x+d*3.088,h,z+2.907],[x+d*3.088,H-.263,z+.829],.132,5);
      pau(F,'55372d',[x+d*3.088,h,z+2.907],[x+d*3.088,h,z-2.907],.139,5);
      if(d>0)pau(F,'634235',[x-3.088,h,z+2.907],[x+3.088,h,z+2.907],.147,5);
    }
    F.em(x,H,z,0,0);
    bloco(F,'805233',0,-.216,0,7.021,.432,6.29);
    for(let i=0;i<6;i++)bloco(F,'503529',0,-.336,2.911-i*1.157,7.12,.181,.177);
    sobrado(F,j,p);
    if(longo&&!j){
      F.em(-3.171,0,.193,0,-PI/2);secagem(F,0,0,0,2.024);F.sai();
    }
    F.sai();
  }
  // Estrado de secagem e estacada que cerca os peixes.
  if(longo){
    const y=m.nivel-p.y+.818;
    let a;
    for(let j=0;j<=10;j++){
      const u=PI*j/10,x=-3.38-5.427*sin(u),z=-extensao+2.743*cos(u);
      const b=[x,max(y,chao(x,z)+.457),z];
      estaca(x,z,b[1]+.181,.098);
      if(a){
        pau(F,'9f784b',a,b,.048);
        const v=[a,[a[0],chao(a[0],a[2])-.149,a[2]],[b[0],chao(x,z)-.145,b[2]],b];
        F.cor('735036').quad(...v);F.quad(...v.reverse());
      }
      a=b;
    }
  }
}
function cesto(F,x,y,z,r){
  F.em(x,y,z,0,0,0,r);
  F.cor('c28145').lofa([[-.05,.371],[.693,.497],[.887,.479]],7);
  for(const j of [.184,.421,.73])F.cor('81522f').lofa([[j,.423+j*.139],[j+.068,.429+j*.147]],7,{t0:0,t1:0});
  F.cor(linho).lofa([[.872,.421],[1.025,.232],[1.102,.053]],7);
  F.sai();
}
function cocho(F){
  F.em(3.61,0,4.086,0,-.25);
  for(const d of D){
    bloco(F,madeira,d*1.325,.534,0,.215,1.102,1.294);
    bloco(F,'93603a',0,.609,.534*d,2.781,.832,.17);
    for(const v of D)pau(F,'a87a43',[d*1.041,.05,.677*v],[d*1.041,.712,.447*v],.09,5);
  }
  bloco(F,'49929b',0,.631,0,2.493,.414,.966);
  F.sai();
}
function campainha(F,x,y,z,r){
  F.em(x,y,z,0,0,0,r);
  F.cor('c98938',.56).lofa([[-.488,.457],[-.292,.394],[.111,.287],[.37,.209],[.411,.09]],10);
  F.cor('ffe098',.29).lofa([[-.442,.462],[-.368,.439]],10,{t0:0,t1:0});
  pau(F,'5a392c',[0,-.618,0],[0,.519,0],.072);
  F.sai();
}
function mudas(F,w,cor,tecido=false){
  for(const d of D){
    pau(F,madeira,[d*w*.481,-.638,-.248],[d*w*.481,4.312,-.248],.157);
    pau(F,'8c5d42',[d*w*.481,.018,1.096],[d*w*.481,2.041,-.248],.136);
  }
  bloco(F,madeira,0,3.913,-.248,w+.381,.17,.217);
  for(const d of D){
    const x=w*.207*d,h=tecido?3.095:2.195+.481*d,r=.836;
    const faixa=(j,u)=>[x+r*u*(1-.3*j*j)+.214*sin(3*j),3.951-j*h,-.117+.147*j*sin(j*10+u*4)];
    for(let i=0;i<9;i++){
      for(let k=-1;k<1;k++){
        const quad=[faixa(i/9,k),faixa((i+1)/9,k),faixa((i+1)/9,k+1),faixa(i/9,k+1)];
        F.cor((i+9+k)%3===0?linho:cor,.07).quad(...quad);F.quad(...quad.reverse());
      }
    }
    bloco(F,cobre,x,3.956,-.065,.117,.274,.209);
  }
}
function visor(F){
  for(const d of D){
    bloco(F,'313047',d*1.221,1.647,-.611,.24,3.341,.346);
    pau(F,cobre,[d*1.204,1.891,-.611],[d*1.276,.016,.282],.137,6);
  }
  pau(F,latao,[-1.61,2.84,-.61],[1.61,2.84,-.61],.132);
  F.em(0,2.84,-.61,1.254);
  F.cor(cobre,.474).lofa([[-.199,1.233],[.127,1.261],[.245,1.084]],13);
  F.cor('6bd6dd',.396,.201).lofa([[.243,1.046],[.271,1.024]],13);
  for(const v of D)pau(F,linho,[0,.286,v*.986],[0,.286,0],.031);
  F.sai();
}

// Agrupar as palafitas em torno das pequenas enseadas junto às duas
// extremidades da travessia. Guarda-se um corredor de acesso até o dique.
function aldeia(cen,F){
  const m=cen.areal,P=cen.P,aldeia=cen.sinais.palafitas||(cen.sinais.palafitas=[]);
  const faixa=(x,z,r)=>m.margem(x,z)>=r+1.013&&m.lotes.every(o=>hypot(x-o.x,z-o.z)>o.r+r+3.75)&&
    aldeia.every(o=>hypot(x-o.x,z-o.z)>o.r+r+1.91)&&hypot(m.lagoa.x-x,m.lagoa.z-z)>r+5.97;
  for(const [s,dir] of [[P.salas[0],yaw(P.corr[0])],[P.salas[6],atan2(P.salas[6].fx,P.salas[6].fz)],[P.salas[1],yaw(P.corr[0])+PI],[P.salas[1],yaw(P.corr[0])]]){
    for(const d of D){
      let melhor=null;
      for(const ds of [.88,.674,1.07,1.29,.4,1.57,.26,.518])for(const dr of [3.2,5.25,6.62]){
        const t=dir+d*ds,n=s.R+dr,x=s.cx+n*sin(t),z=s.cz+n*cos(t),t0=t+PI;
        const X=x+15.712*sin(t),Z=z+15.712*cos(t);
        if(!faixa(X,Z,11.174)||!faixa(x,z,1.972)||!faixa(.5*(x+X),.5*(z+Z),3.369))continue;
        const y=m.altura(x,z);
        if(y<m.nivel+.1)continue;
        const custo=abs(ds-(s.id===1?.435:.682))+.066*dr+.7*max(0,m.altura(X,Z)-m.nivel+.3);
        if(!melhor||custo<melhor.custo)melhor={x,z,y,t:t0,custo,k:'pescaria',aldeia:true,frente:s.id,cor:d,r:3};
      }
      if(melhor){
        const a=melhor;
        F.em(a.x,a.y,a.z,0,a.t);
        desembarque(cen,F,a);F.sai();
      }
    }
  }
}

// Esteiras sobrepostas entre caibros, aba larga com o feixe de canas por baixo.
function esteira(F,h,w,d,queda,cor){
  const R=(y,x,z)=>[[x,y,z],[x,y,-z],[-x,y,-z],[-x,y,z]];
  const altura=h+queda;
  F.cor('57352e').pele([R(h-.189,w-.041,d-.042),R(h,w,d),R(altura,w*.487,d*.286)]);
  F.cor(cor).pele([R(h-.128,w+.108,d+.062),R(h+.053,w+.097,d+.167),R(altura+.133,w*.536,d*.299)]);
  for(const u of [.183,.452,.814]){
    const t=h+queda*u+.092,X=w*(1-.464*u)+.121,Z=d*(1-.701*u)+.179;
    F.cor(u<.3?'774531':'d79542').pele([R(t-.049,X,Z),R(t+.072,X-.017,Z-.032)],{t0:0,t1:0});
  }
  for(const v of D){
    for(const s of D)pau(F,madeira,[w*s,h-.177,d*v],[.521*w*s,altura+.146,.291*d*v],.117,5);
    for(let j=-5;j<=5;j++){
      const x=w*j*.171;
      pau(F,'d89d56',[x,h-.121,d*v],[x*.523,altura+.097,d*.31*v],.047,5);
    }
  }
}
function grade(F,x,y,z,t){
  F.em(x,y,z,0,t);
  bloco(F,'2e222d',0,0,0,2.011,1.448,.18);
  bloco(F,'feb651',0,0,.097,1.764,1.114,.074);
  F.em(0,0,.139).cor('ffb741',.053,1.717).caixa(1.532,.954,.049).sai();
  for(const d of D){
    bloco(F,madeira,0,.665*d,.107,2.18,.147,.36);
    bloco(F,'6f4737',.918*d,0,.167,.125,1.335,.223);
    pau(F,'644438',[d*.317,.576,.173],[d*.317,-.635,.173],.043,5);
  }
  bloco(F,'714739',0,.046,.16,1.774,.097,.169);
  F.em(0,.773,.292,.291);F.cor('1f6a71').caixa(2.397,.117,.867,.029);F.sai();
  F.sai();
}
function secagem(F,x,y,z,w){
  F.em(x,y,z);
  for(const v of D)pau(F,madeira,[v*w,0,0],[v*w,2.679,0],.114,5);
  for(let i=0;i<9;i++){
    const xi=(i-4)*w*.221,H=2.331-.264*cos(xi/w*1.527);
    const h=2.331-.264*cos((i-3)*.221*1.527);
    if(i<8)pau(F,palha,[xi,H,0],[xi+.221*w,h,0],.042);
    for(let j=0;j<2;j++){
      const b=xi+(j===1?.219:-.219)*w;
      if(i>0&&i<8||i===0&&j===1||i===8&&!j)
        pau(F,linho,[xi,H,0],[b,H-1.163,-.043],.026,4);
    }
    if(i%2===1){
      const q=i===1||i===7?.817:.627;
      F.em(xi,H-.026,.074,0,.381*i);
      F.cor('77ac9a').lofa([[-q-.29,.028,.022],[-q*.788,.186,.104],[-.318,.098,.054],[-.093,.218,.084]],6);
      pau(F,madeira,[0,.035,-.079],[0,-.247,0],.042);
      F.sai();
    }
  }
  for(const d of D)pau(F,'6f4b42',[d*w,2.517,0],[d*w*.88,2.337,0],.043);
  F.sai();
}
function sobrado(F,j,p){
  const vigia=!j&&p.cor===1;
  if(j){
    // Secadouro aberto com esteiras, rede e duas cestas.
    for(const d of D){
      bloco(F,madeira,0,2.637,-.103+d*1.72,5.456,.187,.164);
      pau(F,madeira,[d*2.518,.181,-1.721],[d*2.518,2.685,1.38],.073,5);
    }
    F.em(0,0,-.14);esteira(F,2.762,3.068,2.114,1.027,'b16d32');F.sai();
    secagem(F,0,0,1.036,2.184);
    cesto(F,-1.133,0,-.738,1.257);
    cestaSal(F,1.191,-.217);
    return;
  }
  const h=vigia?4.885:3.417,c=vigia?'886149':p.aldeia?'c68c4e':'b26439';
  F.em(0,0,-.247);
  for(const d of D){
    bloco(F,c,d*2.536,h*.5,0,.159,h,3.42);
    for(const s of D){
      bloco(F,madeira,d*2.573,h*.5,s*1.689,.244,h+.474,.211);
      pau(F,'653b2d',[d*2.571,h-.814,s*1.677],[d*3.142,h+.029,s*2.3],.127,5);
    }
    bloco(F,c,d*1.718,h*.5,1.717,1.671,h,.202);
    for(const s of [0,1,2])bloco(F,madeira,d*2.646,.341+s*(h-.679)*.5,0,.156,.134,3.574);
    grade(F,d*2.697,h-1.176,-.123,d*PI*.5);
    if(vigia)pau(F,'5c3629',[d*2.726,.341,-1.616],[d*2.726,2.713,1.623],.084);
  }
  bloco(F,c,0,h*.5,-1.704,5.117,h,.174);
  grade(F,0,h-1.268,-1.812,PI);
  bloco(F,'37202a',0,1.197,.917,1.961,2.413,.199);
  bloco(F,c,0,(h+2.398)/2,1.717,1.764,h-2.398,.187);
  for(const d of D){
    bloco(F,'6e4236',.844*d,1.243,1.783,.156,2.448,.22);
    bloco(F,madeira,.83*d,1.096,1.424,.13,2.231,.741);
  }
  bloco(F,madeira,0,2.46,1.799,2.256,.204,.237);
  if(vigia)grade(F,0,3.663,1.85,0);
  bloco(F,'624033',0,h-.171,1.933,5.643,.194,.226);
  for(const d of D){
    bloco(F,'227273',d*1.697,1.595,1.838,.916,1.015,.074);
    bloco(F,'dda555',d*1.697,1.917,1.894,.822,.14,.066);
  }
  lampiaoDaPorta(F);
  esteira(F,h+.082,3.174,2.443,vigia?1.573:1.346,vigia?'b77438':'c19351');
  F.sai();
  tonel(F,-2.216,0,2.311,.605);cesto(F,2.373,0,2.274,.813);
  if(vigia){
    pau(F,madeira,[.275,h+.733,-.316],[.275,h+3.688,-.316],.103,6);
    F.em(.275,0,-.316);faixa(F,h+3.689,'c24838');F.sai();
  }
}
function lampiaoDaPorta(F){
  bloco(F,madeira,0,2.924,2.243,.139,.162,.942);
  pau(F,aco,[0,2.994,2.605],[0,2.593,2.605],.031,5);lume(F,0,2.287,2.605,.607);
}
function cestaSal(F,x,z){saco(F,x,0,z,1.136,linho);cesto(F,x-.421,0,z-.919,.78);}

function mobilia(cen,s,F){
  if(!s.id){
    F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
    {
      caixa(F,0,0,0,.707);
      ordem(F,0,.959,0,.258,.91);
    }
    F.sai();
  }else L.mobiliar(cen,s,F);
  if(s.saida)passagemBaixa(cen,s,F);
  let ordemLuz=0,volume=0;
  for(const p of s.props){
    if(p.solto)continue;
    const i=F.p.length;
    F.em(p.x,p.y,p.z,0,p.rot);
    if(p.luz){
      const j=ordemLuz++;
      if(j%3===2){
        F.cor(cen.P.andar===2?turquesa:'995039').lofa([[-.065,.397],[.175,.441],[.366,.293],[p.luzY*.736,.252]],6);
        F.cor(cobre,.177).lofa([[p.luzY*.716,.28],[p.luzY-.124,.444]],8);
        F.cor(marfim,.23,1.03).lofa([[p.luzY-.128,.342],[p.luzY+.212,.264],[p.luzY+.277,.016]],8);
      }else{
        F.cor(aco).lofa([[-.137,.351],[.219,.35],[.316,.207],[p.luzY-.239,.129]],7);
        lume(F,0,p.luzY,0,.868);
      }
    }else{
      if(!cen.P.andar&&p.t==='pedra'){cesto(F,0,0,0,1.08);}
      else if(p.t==='lago'&&cen.P.andar>0){
        const a=cen.P.andar;
        F.cor(a===2?'383244':'543734').lofa([[-.156,2.076],[.46,2.212],[.632,1.865]],9);
        for(let d=-1;d<=1;d++){
          if(a===2)vidro(F,d*.811,.612,.061,.708,1.341+.539*(1-d*d),.433*d,'517691');
          else rochedo(F,d*.789,.551,.227,.818,1.088+.131*d,'66443a',d*1.67);
        }
        F.cor(cobre,.239).lofa([[.273,2.223],[.434,2.243]],9,{t0:0,t1:0});
      }else if(p.t==='lago'){
        F.cor('845240').lofa([[-.042,1.951],[1.381,2.194]],12);
        F.cor('b38055').lofa([[1.301,2.271],[1.518,2.236],[1.581,2.001],[1.09,1.99]],12,{t0:0,t1:0});
        F.cor('63847f',.22).lofa([[1.283,2.063],[1.406,2.08]],12);
        for(const y of [.399,.972]){
          const r=1.986+y*.176;
          F.cor('304552').lofa([[y-.096,r-.11],[y-.066,r+.079],[y+.066,r+.089],[y+.094,r-.1]],12,{t0:0,t1:0});
        }
      }else if(p.t==='arvore'||p.t==='viga'||p.t==='biombo'){
        const k=volume++;
        if(s.tipo==='arena'&&cen.P.andar===2){
          fardoAberto(F,k);
        }else if(cen.P.andar===2){
          if(k%3===1)anfora(F,0,0,0,1.11,'348777');
          else{
            F.cor('bf7743').lofa([[-.136,.664],[.778,.706],[.904,.617]],7);
            for(let i=0;i<5;i++){
              const t=i*TAU/5;
              F.em(.373*sin(t),.807,.373*cos(t),0,t,0);
              F.cor(i%2?marfim:'dc913b').lofa([[.033,.168],[.896+.27*sin(4*i),.201]],7);
              F.cor('7b3628').lofa([[.297,.209],[.46,.219]],7);
              F.sai();
            }
          }
        }else if(k%3===2)anfora(F,0,0,0,.819,'b85e3a');
        else if(!(k%3))saco(F,0,0,0,.91);
        else tonel(F,0,0,0,.651,'996440');
      }
      else if(p.t==='coluna'||p.t==='pedra')caixa(F,0,0,0,.824);
      else anfora(F,0,0,0,.741,cen.P.andar===2?'59877e':'c07844');
    }
    F.sai();
    caber(F,p,i);
  }
}




// As caixas quebradas da curva conservam os cinco volumes da sala.
// Ripas, sinos, cordões e a lona acompanham o tamanho do obstáculo.
function fardoAberto(F,k){
  const sineta=(x,y,z,r,a=0)=>{
    F.em(x,y,z,0,.461,a,r);
    F.cor('6e3f35',.179).lofa([[0,.41],[.121,.414],[.22,.339],[.57,.249],[.693,.134]],8);
    F.cor('eca964',.216,.127).lofa([[.024,.427],[.112,.426],[.206,.354]],8,{t1:0,t0:0});
    F.cor('eea83b',.17,.125).lofa([[.528,.272],[.679,.184],[.736,.076]],8);
    F.cor('693348').lofa([[.704,.093],[.845,.064]],6);F.sai();
  };
  F.em(0,0,0,0,[.227,-.64,.087,-.573,.123][k%5]);
  if(k===1||k===3){
    F.em(-.079,.359,-.089,0,.066,1.571);
    F.cor(k===1?'216673':'82364b').lofa([[-.669,.147,.174],[-.543,.352,.44],[.351,.387,.461],[.41,.391,.474],[.546,.115,.137],[.754,.242,.199]],9);
    for(const d of [-.38,.177])F.cor('e7b585').lofa([[d,.399,.489],[d+.083,.402,.49]],9,{t0:0,t1:0});
    F.sai();
    sineta(.364,.223,.547,.615,1.29);
    if(k===3)sineta(-.417,0,.503,.824);
    F.cor('eeb274',.07).curva([[-.46,.318,.253],[-.51,.048,.447],[-.117,.039,.659],[.356,.043,.717],[.723,.048,.433]],.038,5);
  }else{
    const alto=k===0?.731:.568;
    {
      bloco(F,'6b3330',0,.077,0,1.429,.162,1.028);
      for(const d of D){
        bloco(F,'9c5437',.661*d,alto*.5,0,.111,alto+.03,1.033);
        bloco(F,'9f5039',0,.246,.458*d,1.227,.199,.112);
        bloco(F,'713337',0,.142,.529*d,1.412,.098,.092);
        if(d<0||k===4)bloco(F,'b06d3f',0,.367+(alto-.39)*.5,.449*d,1.246,alto-.369,.117);
        for(const u of D)bloco(F,'cf9c57',d*.581,alto*.5,.456*u,.091,alto+.046,.182);
      }
    }
    if(k===0){
      F.em(-.197,.964,-.542,-.227,0,-.118);
      bloco(F,'a56b46',0,0,0,1.234,.859,.182);
      for(const d of D)bloco(F,'ad8347',.432*d,0,.087,.115,.861,.084);F.sai();
    }
    sineta(-.269,.148,.013,.765);sineta(.289,.147,-.034,.729);
    F.em(.044,.078,.541,0,-.337,.078);bloco(F,'b88151',0,0,0,1.336,.147,.139);F.sai();
    if(k===2)sineta(.317,.277,.693,.68,-1.41);
  }
  F.sai();
}

function movel(cen,F,nome,fn){
  const forma=new Forma(37);
  fn(forma);
  const m=L.ancora(cen,forma);m.name=nome;
  if(F)F.M.decompose(m.position,m.quaternion,m.scale);
  return m;
}
// O vapor é uma lâmina curva de duas faces, presa na falha de basalto.
// A altura acompanha o pulso do material da encosta.
function respiros(cen,F){
  const m=cen.areal,p=m.cratera;
  const pos=[],uv=[],ind=[],vento=cen.sinais.fendas=[];
  function fenda(x,z,t,w,h,k){
    const y=m.altura(x,z);
    if(m.margem(x,z)<w+1.6||m.lotes.some(a=>hypot(a.x-x,a.z-z)<a.r+w+1))return;
    vento.push({x,y,z,w,h,t});
    for(let j=-4;j<=4;j++){
      const u=j*w*.226,v=.117*w*cos(j*2.24);
      const X=x+u*sin(t)+v*cos(t),Z=z+u*cos(t)-v*sin(t),Y=m.altura(X,Z);
      for(const d of D){
        const r=.143*w;
        const X1=X+d*r*cos(t),Z1=Z-d*r*sin(t);
        rochedo(F,X1,m.altura(X1,Z1)-.112,Z1,r*1.281,r*(1.02+.497*sin(j*2.134+d))+.28,'452832',t+.168*cos(j));
      }
      if(j>-4){
        const i=pos.length/3;
        ind.push(i-2,i-1,i,i,i-1,i+1);
      }
      pos.push(X,Y-.324,Z,X+.483*v,Y+h,Z-.289*v);
      uv.push(.5+.125*j,0,.5+.125*j,1);
    }
  }
  if(p.bocas){
    const c=cen.P.corr[0];
    for(const [u,r,w,h] of [[.804,10.019,2.447,6.11],[.346,p.w*.487,3.871,14.34],[-.533,p.w*.998,4.244,21.14],[.071,p.w*1.357,2.875,16.51]]){
      const [X,Z]=centro(c,p.u+u,p.d*r);
      fenda(X,Z,p.t+.177,w,h);
    }
  }else fenda(p.x,p.z,p.t,5.26,19.87);
  if(!ind.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTempo:cen.tempo},
    vertexShader:`
      varying vec2 U; varying float ciclo;uniform float uTempo;
      void main(){
        U=uv;vec3 p=position;
        ciclo=.5+.5*cos(uTempo*1.69-(p.x*.148+p.z*.101));
        p.y-=uv.y*((1.-ciclo)*.32)*max(0.,p.y);
        p.xz+=uv.y*vec2(1.36*cos(uTempo*.78+p.y*1.2),.72*sin(uTempo+p.y*.36));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:ruido+`
      varying vec2 U;varying float ciclo; uniform float uTempo;
      void main(){
        float r=mancha(U*vec2(5.,6.)-vec2(0.,uTempo*1.31));
        float m=smoothstep(.0,.37,min(U.x,1.-U.x)+.06*(r-.5))*(1.-smoothstep(.02,.98,U.y));
        float s=mancha(U*vec2(14.,11.)-vec2(0.,uTempo*2.36)+r);
        gl_FragColor=vec4(mix(vec3(.95,.294,.057),vec3(.94,.671,.435),smoothstep(0.,.21,U.y)), m*(.26+.55*ciclo)*(.326+.58*r+.27*s));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const o=new T.Mesh(g,mat);o.name='Vapor sob as mandíbulas';cen.g.add(o);
}
function ambiente(cen,F){
  if(!cen.areal.a){aldeia(cen,F);trilha(cen);guardia(cen);}
  if(cen.areal.a===1){respiros(cen,F);lagartos(cen,F);}
}

// O pequeno cortejo desce pelo sal firme até a margem da vala.
function trilha(cen){
  const m=cen.areal,c=cen.P.corr[0],p=m.lagoa,d=p.dir,t=yaw(c),u=.5*(c.sa+c.sb)-4.74;
  const fila=cen.fauna.escaravelhos=[];
  for(let j=0;j<7;j++){
    const b=movel(cen,null,'Escaravelho-Cantil '+j,F=>{
      F.em(0,.137,0).cor('17333d').bola(.167,.123,.199,7,4).sai();
      F.em(0,.183,-.123).cor(j%3?'316e70':'345e70',.32).bola(.154,.106,.181,7,4).sai();
      F.em(0,.141,.165).cor('1c3030').bola(.116,.095,.099,7,4).sai();
      for(const a of D){
        pau(F,latao,[0,.173,.131],[a*.084,.225,.297],.021,4);
        for(let k=0;k<3;k++)F.cor('4c3435').curva([[a*.084,.094,(k-1)*.097],[a*.204,.108,(k-1)*.158],[a*.206,-.015,(k-1)*.187]],.024,4);
      }
      F.cor('87f3e7',.24,.247).curva([[0,.244,-.212],[0,.292,-.104],[0,.259,.022]],.019,5);
    });
    fila.push(b);
    const passa=s=>{
      const f=(j+.53*s)%7-.49, r=sin(PI*(f+.49)/7);
      const U=u+f*.636,V=d*(c.meia+.474+.277*f+.095*sin(f*3.715));
      const [x,z]=centro(c,U,V),a=t+d*(.552+.191*cos(3.715*f));
      rente(b,m,x,z,a,.121);
      b.scale.setScalar(.167+.841*grad(0,.41,r));
    };
    passa(0);cen.movimentos.push(passa);
  }
}
function rente(b,m,x,z,a,d){
  const bx=d*sin(a),bz=d*cos(a),h=(u,v)=>m.altura(x+u,z+v);
  b.position.set(x,h(0,0),z);
  b.rotation.set(-atan2(h(bx,bz)-h(-bx,-bz),2*d),a,atan2(h(bz,-bx)-h(-bz,bx),2*d),'YXZ');
}
function guardia(cen){
  const m=cen.areal,p=m.lagoa;
  const x=p.x,z=p.z,a=p.t-p.dir*PI*.5;
  const y=m.nivel;
  if(m.altura(x,z)>y-1.675||m.margem(x,z)<6)return;
  const hidra=cen.fauna.hidra=[];
  const b=movel(cen,null,'Hidra de Salmoura',F=>{
    F.em(0,-.293,0).cor('2c6962').bola(1.987,.669,1.139,9,5).sai();
    F.cor('29585b').curva([[0,-.36,-.77],[.418,.182,-2.366],[.769,-.266,-3.479],[.104,.171,-4.317]], [.592,.392,.173,.024],7);
  });
  b.position.set(x,y,z);b.rotation.y=a;hidra.push(b);
  for(const d of [-1,0,1]){
    const H=d===0?3.031:d===1?1.677:2.335;
    const corpo=movel(cen,null,'Pescoço '+d,F=>{
      const curva=d===0?[[0,-.517,0],[.292,.311,-.182],[.726,.883,-.221],[.481,1.512,-.266],[-.375,1.931,-.218],[-.464,2.481,-.125],[.114,H,.114]]:
        [[0,-.514,0],[d*.354,.314,.085],[d*.894,H*.376,.045],[d*1.14,H*.616,-.129],[d*1.097,H*.84,.06],[d*.891,H,.461]];
      const r=curva.map((q,i)=>mist(.403,.223,i/(curva.length-1)));
      F.cor('2a6053').curva(curva,r,8);
      F.cor('e1c887').curva(curva.map(([x,y,z],i)=>[x,y,z+r[i]*.641]),r.map(a=>a*.556),7);
      for(let j=1;j<curva.length;j++){
        const [x,y,z]=curva[j];
        F.em(x,y,z-r[j]*.947,-.494,-d*.171);
        F.cor(j%2?'337a73':'34706c').lofa([[-.174,.212,.136],[.173,.141,.224],[.596,.012,.024,0,-.149]],6);F.sai();
      }
      const [x,y,z]=curva.at(-1);
      F.em(x,y,z+.184,d===1?.327:-.063,-.261*d,0,1.534);
      F.cor('4d8771').lofa([[-.118,.232,.471],[.038,.365,.66],[.229,.266,.446],[.272,.155,.266]],7);
      F.cor('edd39c').lofa([[-.242,.154,.279,0,.12],[-.139,.33,.521,0,.073],[-.125,.281,.529,0,.093]],8);
      F.cor('24322b').lofa([[-.142,.306,.531,0,.08],[-.092,.282,.521,0,.065]],8);
      for(const e of D){
        F.em(e*.265,.117,.175).cor('edba5a',.187,.044).bola(.083,.101,.098,7,4).sai();
        F.em(e*.295,.109,.224).cor('253b2b').bola(.048,.061,.069,6,4).sai();
        F.em(e*.176,.213,-.154,-.543,0,-e*.23);
        F.cor('c49d56').lofa([[-.057,.123,.113],[.196,.118,.09],[.478,.013,.016]],5);F.sai();
      }
      F.sai();
    });
    const [xx,zz]=ponto(p,a,0,d*1.083);
    corpo.position.set(xx,y,zz);hidra.push(corpo);
    const olhar=s=>{
      corpo.rotation.set(.147*cos(1.472*s+d*2.6),a+(d===1?.353*p.dir:.056*d)+.228*sin(1.096*s+1.691*d),.093*sin(2*s+d),'YXZ');
    };
    olhar(0);cen.movimentos.push(olhar);
  }
}
function lagartos(cen,F){
  const m=cen.areal,c=cen.P.corr[0],p=m.cratera,t=yaw(c),d=-(p.d||1),u=(p.u??(c.sa+c.sb)*.5)-7.77;
  const lista=cen.fauna.lagartos=[];
  for(let j=0;j<2;j++){
    const w=u+1.639*j;
    const [x0,z0]=centro(c,w,d*(c.meia+1.226));
    const [x2,z2]=centro(c,w+.229,d*(c.meia+4.068+.391*j));
    if(m.margem(x2,z2)<.9||m.lotes.some(a=>hypot(a.x-x2,a.z-z2)<a.r+2.4))continue;
    const b=movel(cen,null,'Lagarto Cantor '+j,f=>{
      f.em(0,.186,.023).cor(j?'98914a':'998147').bola(.211,.173,.435,7,5).sai();
      f.cor('82462f').curva([[0,.178,-.218],[-.107,.099,-.61],[-.212,.076,-1.12],[.073,.101,-1.478]],[.169,.132,.055,.014],6);
      f.em(0,.309,.369).cor('e69244',.08,.11).bola(.183,.164,.187,7,5).sai();
      f.em(0,.473,.421).cor('d69a46',.071,.063).bola(.221,.169,.262,7,5).sai();
      for(const a of D){
        f.em(a*.172,.529,.464).cor('212234').bola(.064,.071,.057,6,4).sai();
        for(const h of D)f.cor('b76d44').curva([[a*.067,.211,h*.226],[a*.314,.157,h*.313],[a*.382,-.023,h*.247],[a*.437,-.006,h*.37]],.048,5);
      }
    });
    lista.push(b);
    const h=m.altura(x2,z2);
    for(const k of D)rochedo(F,x2+k*.49*c.dx,h-.217,z2+k*.49*c.dz,.834,.841+.17*k,'47323a',t);
    let q=0,ant=0;
    const fuga=s=>{
      const h=cen.heroi;
      if(q>0||h&&hypot(h.x-x0,h.z-z0)<8.83-1.4*j)q=min(1,q+lim(s-ant,0,.1)*.917);
      ant=s;
      const a=t+d*(.916+.713*grad(.01,.21,q)),k=grad(.127,1,q);
      rente(b,m,mist(x0,x2,k),mist(z0,z2,k),a,.209);
      b.position.y-=grad(.683,.96,q)*.684;
      b.visible=q<.93;
    };
    fuga(0);cen.movimentos.push(fuga);
  }
}


// Ao redor do Anel, as escamas finas se desprendem da duna e entram na
// corrente. O envelope mais largo continua do lado de fora da última praça.
function espiral(cen,F){
  const p=cen.areal.carro,m=cen.areal;
  const [x,z]=ponto(p,p.t,-9.43,-20.58),y=m.altura(x,z);
  const raiz=cen.sinais.espiral={x,y,z,t:p.t,ciclo:18.72,altura:22.7};
  const S=new Sorte(78361);
  for(let i=0;i<19;i++){
    const a=i*1.655,r=.76+3.46*S.n(),u=x+cos(a)*r,v=z+sin(a)*r;
    const h=(5.31-.92*r)*(.73+.57*S.n());
    const cor=['3e98b3','335c88','835f92','495b90'][i%4];
    vidro(F,u,m.altura(u,v)-.13,v,.63+.575*S.n(),h,a,cor);
  }
  const G=new Forma(723),dados=[];
  for(let i=0;i<205;i++){
    const j=i<61?0:i<102?1:i<158?2:3;
    const l=j===0?.451+S.n()**1.47*1.938:j===1?.256+1.278*S.n():j===2?.118+.57*S.n():.139+.661*S.n();
    const h=l*(.148+.416*S.n()),e=(.04+.035*S.n())*l;
    const p0=(i%4===0?-.38:.29)*l;
    const A=[[-l,-.23*h,0],[p0,.87*h,0],[l,.26*h,0],[.324*l,-.89*h,0]];
    const inicio=G.p.length/3;
    for(let k=0;k<4;k++){
      const a=A[k],b=A[(k+1)%4];
      G.cor(['5b96be','d4f4fc','5496c6','426497'][k]).tri(a,b,[0,0,-e]);
      G.cor(['4773ac','629fcb','c0ddf4','38749f'][k]).tri(b,a,[-.14*l,.17*h,e]);
    }
    const t=j===0?(i+.531*S.n())/61:S.n();
    const giro=j===0?(S.n()-.5)*.331:j===1?.721+.213*S.n():2.11*(S.n()-.5);
    const d=(S.n()-.5)*[1.87,2.17,6.32,3.7][j];
    const torcer=TAU*S.n()+(j===3?10:0);
    for(let k=inicio;k<G.p.length/3;k++)dados.push(t,giro,d,torcer);
  }
  const g=G.geo();
  g.setAttribute('fase',new T.Float32BufferAttribute(dados,4));
  g.boundingSphere=new T.Sphere(new T.Vector3(-2,11,0),23);
  const mat=new T.ShaderMaterial({
    uniforms:{uFase:cen.tempo,uCiclo:{value:raiz.ciclo},uAltura:{value:raiz.altura}},
    vertexColors:true,
    vertexShader:`
      uniform float uFase,uCiclo,uAltura;
      attribute vec4 fase;
      varying vec3 luz;
      vec3 curva(float q){
        float a=10.41*q-.873+fase.y;
        float r=(1.37+7.12*q+.68*sin(9.3*q))*(1.+.173*sin(a*2.+1.231))+fase.z;
        vec3 p=vec3(cos(a)*r-5.37*q*q+1.34*sin(5.7*q),
          q*uAltura+.56*sin(2.0*a),r*sin(a)*.933);
        // As lascas finas escapam da primeira volta numa rajada mais curta.
        if(fase.w>8.){
          float d=smoothstep(.24,.89,q);
          p+=vec3(-11.4*d,2.62*sin(q*5.4)-6.*d,4.19*d);
          p.xz=mix(p.xz,vec2(-15.*q-1.+fase.z,3.81*sin(q*9.3)+1.52*fase.y),d);
        }
        return p;
      }
      void main(){
        float t=fract(fase.x+uFase/uCiclo);
        float ang=fase.w+t*6.6+.73*sin(fase.y+t*6.);
        vec3 u=normalize(curva(t+.002)-curva(t));
        vec3 j=normalize(cross(vec3(.33,1.,.09),u)),k=cross(u,j);
        float desvio=.664*sin(fase.w*1.71+t*10.31);
        u=normalize(u+desvio*j+.187*k);
        j=normalize(cross(k,u));
        k=cross(u,j);
        mat3 rot=mat3(u,j*cos(ang)+k*sin(ang),k*cos(ang)-j*sin(ang));
        float escala=smoothstep(0.,.09,t)*(1.-smoothstep(.79,1.,t))*(.62+.693*t);
        if(fase.w>8.) escala*=1.-smoothstep(.671,.897,t);
        vec4 mundo=modelMatrix*vec4(curva(t)+rot*position*escala,1.);
        vec3 n=mat3(modelMatrix)*rot*normal;
        vec3 v=normalize(cameraPosition-mundo.xyz);
        float vis=clamp(1.-dot(n,v),.0,1.);
        float glint=pow(max(0.,dot(n,normalize(vec3(.24,.678,-.42)+v))),9.);
        luz=mix(color*(.36+.58*vis+.35*max(n.y,0.))+vec3(.34,.51,.63)*glint,
              vec3(.145,.118,.258),smoothstep(56.,130.,length(cameraPosition-mundo.xyz))*.857);
        gl_Position=projectionMatrix*viewMatrix*mundo;
      }
    `,
    fragmentShader:`
      varying vec3 luz;
      void main(){
        gl_FragColor=vec4(luz,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const vento=new T.Mesh(g,mat);vento.name='Espiral de lascas do Anel';
  vento.position.set(x,y-.931,z);vento.rotation.y=p.t;cen.g.add(vento);
}

const horas=[
  ['2478a7','e1c298','faa960','e5c397','ffdfb4','b9e2f3','bc7150',3.211,1.194,.0056],
  ['3a2335','d08a71','f0814a','a36250','ffb471','f4c3b8','97423b',3.217,1.286,.0051],
  ['121944','756799','973f6a','69648b','bddeff','bbcdff','925576',2.799,1.387,.0057]
];
B.CENARIOS.x13=class Areais extends B.CENARIOS.x13{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    if(!P.areia)throw Error('Arenais fora da planta X13');
    this.areal=new Areal(P);this.lotes=this.areal.lotes.slice();
    this.areal.tempo=this.tempo;this.g.add(this.areal.chao);this.fauna={};this.sinais={};
    const a=P.andar,c=P.corr[0];
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,denL:den*.77,
      bruma:den,brumaL:den*.81,fh:.861,dir:[-c.dz*.694+c.dx*.427,a===2?.794:1.15,c.dx*.694+c.dz*.427],
      lua:[c.dx+c.dz*.433,.149,c.dz-c.dx*.433],tamLua:a===2?.113:.078,sol:a!==2,corLua:a===2?'ff9772':luz,
      est:a===2?.913:.08,grade:{exp,sat:1.09}});
    this.k.bosque=true;
    this.k.luz=['fff7bf','ffd173','83ebea'][a];this.paletaFonte=['b06043','ede1bd','166678','44bebb'];
    for(const p of P.luzes){p.f=[.39,.988,.959][a];p.cor=[0xffb85f,0xff7b3c,0x68f8ea][a];}
  }
  atualiza(dt,b){this.heroi=b?.her;super.atualiza(dt,b);}
  sala({s,F,K}){
    plato(this,s,K);
    if(s.tipo==='arena'&&this.P.andar===2)constelacao(this.salas[s.id].piso,this.salas[s.id].un);
    for(const p of this.lotes.filter(v=>v.id===s.id)){
      F.em(p.x,p.y,p.z,0,p.t);postos(this,F,p);F.sai();
    }
    mobilia(this,s,F);
  }
  ponte(c,i){
    balizas(this,this.salas[c.a].F,c,i);
    for(const p of [c.pa,c.pb])this.cortina(p);
  }
  fundo(){
    this.mar.visible=false;
    const F=new Forma(64);
    if(!this.P.andar)salina(this,F);
    beiral(this,F);serras(this,F);ambiente(this,F);
    if(this.P.andar===2){anelVitrificado(this,F);espiral(this,F);}
    const m=L.ancora(this,F);m.name='Deserto das Nägas';
  }
};
})(window.BT,window.THREE);
