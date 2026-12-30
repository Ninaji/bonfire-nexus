// Vilaterra • X02. Recortes do vale a partir de mapas/cidades/vilaterra.js.
// O Plano da batalha decide as saídas e as cotas. Os quintais, o leito do
// Aorta e os talhões são assentados em volta desse traçado, em cada semente.
(function (B, T) {
'use strict';
if(!T || !B.CENARIOS?.x02) return;
const Campanha = B.CENARIOS.x02;
const { Forma, geo, mist, lim, suave } = B, { PECAS, torto } = B.KITC;
const { cos, sin, atan2, PI, min, max, abs, hypot, floor } = Math, volta = 2*PI;
const lados = [-1,1], madeira = '633c2a', breu = '382932', tabua = 'a86034', palha = 'd9a554';
const relva = ['709844','668441','376050'], terra = ['bd8855','9d663d','87664d'];
const folhas = [['365f39','638943','8eaf47','baca66'], ['304b37','65773d','bb6a28','e29534'], ['163935','226557','4a8a5d','88aa55']];
const trans = (a,b,x)=>suave(lim((x-a)/(b-a),0,1));
const distancia = (x,z,u)=>hypot(x-u.x,z-u.z);
const ang = (x,z,s)=>atan2(s.cx-x,s.cz-z);
const local = (c,t,u=0)=>[c.ax+c.dx*t+c.dz*u,c.az+c.dz*t-c.dx*u];
const cota = (c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
function bloco(F,cor,x,y,z,w,h,d,br=0) {
  F.em(x,y,z).cor(cor,0,br).caixa(w,h,d,0).sai();
}
function pau(F,cor,a,b,r,n=5) { F.cor(cor).curva([a,b],r,n); }
function tufo(F,cor,x,y,z,r,h,n=6) {
  F.em(x,y,z,0,F.S.n()*6).cor(cor);
  torto(F,r,n,3,.38,h/r);
  F.sai();
}
function aro(F,cor,x,y,z,r,e,n=16) {
  const p=[];
  for (let i=0;i<=n;i++) p.push([x+sin(i*volta/n)*r,y+cos(i*volta/n)*r,z]);
  F.cor(cor).curva(p,e,4,{t0:0,t1:0});
}

// Três canais interpolados na própria superfície. Distância à trilha, ao
// sulco das carroças e à água. As margens recebem areia e lodo úmido.
function materialTerra(a) {
  const m=new T.MeshStandardMaterial({roughness:.92});
  m.customProgramCacheKey=()=>'vilaterra-'+a;
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 campo; varying vec3 vCampo; varying vec2 vVale;\n'+s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvCampo=campo;vVale=position.xz;');
    s.fragmentShader=`
      varying vec3 vCampo; varying vec2 vVale;
      float grao(vec2 p) { vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float mancha(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(grao(i),grao(i+vec2(1.,0.)),f.x),mix(grao(i+vec2(0.,1.)),grao(i+1.),f.x),f.y);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=vVale;
      float mato=mancha(p*.33)*.64+mancha(p*1.56)*.36;
      float tinta=mancha(p*.078)*.6+mancha(p*.55)*.4;
      float areia=mancha(p*4.8)*.62+mancha(p*13.5)*.38;
      float r=vCampo.x+(mato-.5)*3.8+(areia-.5)*.58;
      float capim=smoothstep(-.65,.55,r);
      vec3 relva=vec3(${B.rgb(relva[a])})*mix(vec3(.4,.56,.58),vec3(1.4,1.25,.79),tinta);
      vec3 barro=vec3(${B.rgb(terra[a])})*(.82+.37*mato);
      float rodeiro=abs(vCampo.y-1.15+.06*(mato-.5));
      barro*=1.-.16*(1.-smoothstep(.05,.23,rodeiro));
      vec3 solo=mix(barro,relva,capim);
      solo*=.79+.43*areia+.32*(mato-.5);
      vec2 ped=p*2.65;
      float pedra=grao(floor(ped)),seixo=length(fract(ped)-.5+(pedra-.5)*.35);
      float pinta=step(.86,pedra)*(1.-smoothstep(.11,.18,seixo));
      solo*=1.+pinta*(pedra-.93)*5.;
      solo*=1.-.24*smoothstep(.68,.91,tinta+areia*.18);
      float margem=smoothstep(.26,1.25,vCampo.z+(mato-.5)*.45);
      diffuseColor.rgb=mix(vec3(.29,.195,.105)*(.53+.47*smoothstep(.04,.54,vCampo.z)),solo,margem);
    `);
  };
  return m;
}

class Vale {
  constructor(P) {
    this.P=P;
    this.a=P.andar;
    this.S=new B.Sorte(P.semente*73+P.andar);
    this.lotes=[];
    this.vazao=min(...P.salas.map(s=>s.y))-1.6;
    const c=P.corr[0];
    this.transversal=abs(c.dx)>abs(c.dz);
    this.eixo=local(c,(c.sa+c.sb)/2)[this.transversal?0:1];
    this.pontes=new Map();
    for (const t of P.corr) {
      let a=this.rio(t.ax,t.az);
      if (a*this.rio(...local(t,t.L))>=0) continue;
      let l=0,r=t.L;
      for (let j=0;j<12;j++) {
        const m=(l+r)/2;
        if (this.rio(...local(t,m))*a>0) l=m;
        else r=m;
      }
      this.pontes.set(t,[max(t.sa+.65,l-13),min(t.sb-.65,r+13)]);
    }
    for (const s of P.salas) this.bairro(s);
    this.relevo();
  }
  rio(x,z) {
    const i=this.transversal?z:x;
    return (this.transversal?x:z)-this.eixo+2.7*sin(i*.069)+1.55*sin(i*.139+.8)+1.1*cos(i*.25);
  }
  livre(x,z,r) {
    return this.P.formas.every(f=>geo.sd(f,x,z)>r) &&
      this.lotes.every(p=>distancia(x,z,p)>p.r+r);
  }
  bairro(s) {
    const a=this.a, P=this.P, S=this.S, e=s.tipo==='entrada', vila=s.tipo==='patio';
    const c=P.corr.find(p=>p.b===s.id)||P.corr[0];
    const rumo=atan2(c.dx,c.dz);
    const coloca=(k,t,r,d=1,h=.23)=>{
      for(const extra of [0,2.6,5.4,9]) {
        const m=s.R+r+d+extra, x=s.cx+sin(t)*m, z=s.cz+cos(t)*m;
        if(!this.livre(x,z,r+.65)||abs(this.rio(x,z))<r+8.5) continue;
        this.lotes.push({s,k,x,z,y:s.y+h,r,t:t+PI});
        return true;
      }
      return false;
    };
    if (s.tipo==='arena') {
      const d=s.R+9.5;
      this.lotes.push({k:'sicômoro',s,x:s.cx+c.dx*d,z:s.cz+c.dz*d,y:s.y-.2,r:8.8,t:rumo+PI});
      return;
    }
    if (e) {
      for(const b of lados) {
        const k=a===0?(b===1?'morada':'casa'):a===1?(b===1?'tenda':'cabana'):'pedra';
        for(const dt of [0,.14,.25,.36,.46,.55,-.14]) if(coloca(k,rumo+b*(.74+dt),k==='morada'?6:4.9,0,.12))break;
        coloca(!a?'horta':a===1?'lenha':'raiz',rumo+b*1.52,4.2,.2,.14);
      }
    }
    if (!a && vila) {
      for(const dt of [2.52,-2.52,.56,-.56]) if(coloca('sino',rumo+dt,3.2,1,1.1))break;
      for(const dt of [-.81,.81,-2.31,2.31]) coloca('feira',rumo+dt,3.5,.2,.08);
    }
    const lista=a===0?['morada','horta','casa','feira','horta','casa','morada']:
      a===1?['lenha','tenda','cabana','tenda','lenha']:['raiz','pedra','tenda'];
    if (!e) for(let i=0;i<lista.length;i++) {
      const k=lista[i], r=k==='morada'?6:k==='feira'?3.4:k==='lenha'?3.5:4.75;
      coloca(k,rumo+.45+i*volta/lista.length,r,S.entre(.3,2.9),S.entre(-.12,1.2));
    }
    // Casas em segundo plano, acima das hortas.
    if (!a) for(let i=0;i<5;i++) coloca(i%2?'morada':'casa',rumo+.56+i*1.31,6,S.entre(13,19),S.entre(2,5));
  }
  amostra(x,z) {
    let sala=1e4, d=1e4, sulco=90, via=90, y=0, soma=0, peso=0, escava=1;
    const leito=abs(this.rio(x,z));
    for (const s of this.P.salas) {
      const dx=x-s.cx,dz=z-s.cz, r=hypot(dx,dz), l=geo.sd(s.f,x,z);
      const u=1/((1+max(0,l-1.95))**4);
      soma+=u*s.y; peso+=u;
      if (l<sala){sala=l;y=s.y;}
      let w=s.R*(this.a===0?.56:.61);
      if (s.tipo==='entrada') w=s.R*.44;
      if (s.tipo==='arena') w=s.R*.85;
      via=min(via,r-w+.72*sin(dx*.45)*cos(dz*.52));
    }
    d=sala;
    for(const c of this.P.corr) {
      const dx=x-c.ax,dz=z-c.az,t=dx*c.dx+dz*c.dz,u=dx*c.dz-dz*c.dx;
      const lat=abs(u+.54*sin(t*.2)),l=max(-t,t-c.L,abs(u)-c.meia);
      via=min(via,max(-t,t-c.L,lat-c.meia+.7));
      if (c.a===0 && t<0) via=min(via,lat-2.67);
      if ((c.a===0||t>0)&&t<c.L) sulco=min(sulco,lat);
      if (t<c.sa-2||t>c.sb+2) continue;
      // A escavação só entra na trilha depois da primeira fiada de tábuas.
      // A sobra cobre a diagonal dos triângulos do terreno nas duas margens.
      const ponte=this.pontes.get(c);
      if (ponte && l<3.5) {
        const dentro=min(t-ponte[0],ponte[1]-t);
        escava=min(escava,max(trans(2.45,4.6,dentro),trans(2.45,3.5,l)));
      }
      const yc=cota(c,t), f=1/((1+max(0,l-2))**4);
      soma+=f*yc; peso+=f;
      if(l<d){d=l;y=yc;}
    }
    // Resguarda a faixa caminhável. O relevo começa fora do último triângulo
    // de contato. Rampas e pontes seguem o mesmo perfil linear de Plano.altura.
    const morro=trans(2.45,20,d);
    y=mist(y,soma/peso,trans(2.45,5,d));
    y+=morro*(4.6+2.8*sin(x*.083)*cos(z*.065)+1.9*sin(z*.14+x*.11)+.87*cos(z*.31-x*.17));
    y+=trans(23,99,d)*(22+12*sin(x*.053-z*.027)+14*cos(z*.049+x*.058));
    for (const p of this.lotes) {
      const dx=x-p.x,dz=z-p.z;
      if (abs(dx)>p.r+9 || abs(dz)>p.r+9)continue;
      const l=hypot(dx,dz);
      y=mist(y,p.y,(1-trans(p.r,p.r+6.4,l))*trans(2.45,3.5,d));
      if(p.k!=='raiz'&&p.k!=='pedra'&&p.k!=='sicômoro') {
        const v=dx*sin(p.t)+dz*cos(p.t);
        if(leito>=10)via=min(via,max(abs(dx*cos(p.t)-dz*sin(p.t))-1.24,-v,v-p.r-8));
      }
    }
    const praia=trans(5.2,11.1,leito);
    y=mist(y,this.vazao-1.1,(1-praia)*trans(2.45,5.3,sala)*escava);
    return [y,via,sulco];
  }
  relevo() {
    // Grade fina na cidade, espaçamento crescente depois da última casa.
    const grade=e=>{
      const a=this.P.salas.map(s=>s[e]);
      const lo=floor(min(...a))-32,hi=max(...a)+32, u=[];
      for(let j=lo;j<hi;j+=1.7)u.push(j);
      for(let i=0;i<23;i++){const d=1.7+i*.49;u.unshift(u[0]-d);u.push(u[u.length-1]+d);}
      // Amostras nas mudanças de inclinação, inclusive na subida da arena.
      const eixo=e==='cx'?0:1;
      for(const c of this.P.corr) {
        if(abs(eixo?c.dz:c.dx)<.8)continue;
        // Se a rampa é oblíqua, o início da subida em uma borda pode
        // atravessar outra célula da grade antes de alcançar a borda oposta.
        const faixa=abs(eixo?c.dx:c.dz)*(c.meia+1.7);
        const inclinacao=abs(c.ya-c.yb)/(c.sb-c.sa-2.4);
        const passo=.03/max(inclinacao,.001);
        const n=faixa*inclinacao>.017?Math.ceil(faixa/passo):0;
        for(const t of [c.sa+1.2,c.sb-1.2]) {
          const pos=local(c,t)[eixo];
          for(let j=-n;j<=n;j++){
            const v=pos+j*passo;
            if(!u.some(x=>abs(x-v)<.035))u.push(v);
          }
        }
      }
      return u.sort((a,b)=>a-b);
    };
    const X=this.X=grade('cx'), Z=this.Z=grade('cz'), h=this.h=[], g=new T.BufferGeometry(), p=[], f=[], t=[];
    for(let j=0;j<Z.length;j++) for(let i=0;i<X.length;i++) {
      const x=X[i],z=Z[j],[y,rua,sulco]=this.amostra(x,z), n=h.length,w=X.length;
      p.push(x,y,z);h.push(y);f.push(rua,sulco,y-this.vazao);
      if(i&&j)t.push(n-w-1,n-1,n,n-w-1,n,n-w);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('campo',new T.Float32BufferAttribute(f,3));
    g.setIndex(t);g.computeVertexNormals();
    this.chao=new T.Mesh(g,materialTerra(this.a));
    this.chao.receiveShadow=true;
  }
  // Interpolação baricêntrica nos mesmos dois triângulos do terreno.
  altura(x,z) {
    const indice=(l,p)=>{
      let a=0,b=l.length-1;
      while(b>a+1){const m=(a+b)>>1;if(l[m]>p)b=m;else a=m;}
      return a;
    };
    const {X,Z,h}=this,i=indice(X,x),j=indice(Z,z),n=j*X.length+i,w=X.length;
    const u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j]);
    return h[n]*(1-max(u,v))+h[n+w+1]*min(u,v)+h[n+(u>v?1:w)]*abs(u-v);
  }
}


// Folken • portas baixas com verga de madeira, vidraças âmbar e hortas em patamares.
function janela(F,x,y,z,cor) {
  bloco(F,madeira,x,y,z,1.17,1.33,.15);
  bloco(F,'ffcd76',x,y,z+.095,.93,1.07,.085,1.38);
  bloco(F,madeira,x,y,z+.15,.081,1.13,.073);
  bloco(F,madeira,x,y+.07,z+.153,1,.083,.08);
  for(const b of lados) bloco(F,cor,x+.79*b,y,z+.067,.36,1.23,.12);
  bloco(F,tabua,x,y-.71,z+.13,1.54,.12,.36);
}
function fachada(F,z,cor) {
  bloco(F,breu,0,1.07,z,1.91,2.38,.23);
  bloco(F,cor,0,.97,z+.16,1.48,2.08,.18);
  for(const y of [.37,1.67]) bloco(F,madeira,0,y,z+.27,1.49,.1,.105);
  bloco(F,palha,.47,.89,z+.32,.16,.16,.13,.23);
  bloco(F,'a58665',0,-.117,z+.31,2.34,.56,1.07);
  for(const b of lados) janela(F,b*2.33,1.61,z,cor);
}
function chamine(F,y) {
  bloco(F,'965538',2,y,-1.03,.75,3.8,.78);
  bloco(F,'653931',2,y+1.91,-1.03,.92,.27,.93);
  bloco(F,'935542',2,y+2.18,-1.03,.76,.35,.73);
}
function morada(F) {
  const cor=F.S.um(['277370','bf5032','577542','2a5677']);
  // Seções de terra recuam no morro, com a fachada de taipa sob a aba.
  F.em(0,0,-1.85).cor('698e39');
  torto(F,6.12,11,6,.08,.8);
  F.sai();
  const arco=(r,h)=>Array.from({length:13},(_,i)=>[cos(i*PI/12)*r,sin(i*PI/12)*h-.16]);
  F.em(0,0,3.37).cor('779e43').chapa(arco(5.58,4.93),2.23).sai();
  F.em(0,0,4.5).cor(madeira).chapa(arco(4.97,4.31),.21).sai();
  F.em(0,0,4.61).cor('e3ad62').chapa(arco(4.65,4.02),.18).sai();
  fachada(F,4.68,cor);
  bloco(F,madeira,0,2.58,4.88,2.61,.18,.74);
  for(let i=-3;i<=3;i++) {
    const x=i*1.13;
    tufo(F,i%2?'89a342':'adba4c',x,4.48-.095*x*x,4.29,.71,.48);
  }
  chamine(F,4.22);
}
function casa(F,cabana=false) {
  const telha=cabana?'57583c':F.S.um(['bc4828','b16128','953827','cb7029']);
  const cor=cabana?'874329':F.S.um(['38676b','446b43','a53a25']);
  const reboco=cabana?'99653b':'e8c087';
  bloco(F,'786455',0,-.43,0,7.78,1.65,5.58);
  bloco(F,reboco,0,1.93,0,7.47,3.16,5.28);
  F.em(0,3.41,0).cor(reboco).chapa([[-3.74,0],[3.74,0],[0,2.58]],5.3).sai();
  for(const b of lados) {
    for(const j of [-1,1]) bloco(F,madeira,b*3.72,1.91,j*2.61,.22,3.38,.25);
    bloco(F,madeira,b*1.16,1.97,2.66,.16,3.18,.19);
    bloco(F,madeira,0,3.42,b*2.67,7.87,.26,.21);
    bloco(F,madeira,b*3.72,3.15,0,.22,.23,5.75);
    pau(F,madeira,[b*1.13,3.48,2.76],[b*2.1,4.45,2.76],.09,4);
    F.em(b*3.75,0,0,0,b*PI/2); janela(F,0,1.8,0,cor);F.sai();
    F.em(b*2.15,4.69,0,0,0,-b*.595);
    bloco(F,madeira,0,-.12,0,5.29,.31,6.73);
    for(let i=0;i<5;i++) {
      F.em(b*(i-2)*1.026,.08,0,0,0,-b*.08);
      bloco(F,telha,0,0,0,1.038,.21,6.8);
      F.sai();
    }
    F.sai();
  }
  bloco(F,'723b2b',0,6.28,0,.43,.34,7.02);
  bloco(F,madeira,0,4.44,2.68,.18,2.08,.15);
  fachada(F,2.66,cor);
  janela(F,0,4.35,2.74,cor);
  chamine(F,4.61);
  if(!cabana) {
    F.em(0,2.79,3.22,.28);
    bloco(F,telha,0,0,0,3.22,.16,1.55);
    F.sai();
    for(const b of lados) bloco(F,madeira,b*1.41,1.21,3.74,.14,2.79,.17);
  }
}
function torre(F) {
  F.cor('af865d').lofa([[-2,2.46],[.86,2.38],[1.17,2.06],[7.48,1.6]],10);
  F.cor(madeira).lofa([[7.38,1.85],[7.86,2.12]],10);
  for(let i=0;i<6;i++) {
    F.em(0,0,0,0,i*PI/3);
    bloco(F,madeira,0,9.12,1.65,.26,3,.26);
    pau(F,madeira,[0,7.47,1.23],[0,6.49,2.31],.14);
    bloco(F,breu,0,4.38,1.86,.36,1.09,.17);
    F.sai();
  }
  F.cor('e0a44f',.38,.21).giro([[1,8.28],[.69,8.78],[.51,9.7],[.15,9.96],[.15,10.51]],12);
  F.cor(madeira).giro([[2.17,10.18],[2.44,10.46]],10);
  F.cor('bb4028').giro([[2.49,10.46],[1.84,11.42],[.31,14.21]],10);
  F.cor(palha,.38).giro([[.36,14.18],[.28,14.55],[.06,15.8]],8);
  bloco(F,'bb4224',.98,15.22,0,1.96,.78,.063);
}
function horta(F) {
  for(let j=0;j<4;j++) {
    const z=2.38-j*1.47, y=j*.29;
    bloco(F,'784729',0,y-.28,z,6.73,1.06,1.42);
    bloco(F,'af7b42',0,y+.19,z+.65,6.85,.27,.21);
    for(let i=-3;i<=3;i++) {
      const x=i*.89;
      if(j===0) {
        F.em(x,.51,z).cor(i%2?'de7318':'f2aa34').lofa([[-.33,.21],[0,.37],[.28,.22]],6).sai();
        pau(F,'52682b',[x,.76,z],[x+.08,.96,z],.04);
      } else {
        for(let u=0;u<5;u++) {
          const k=u*1.26,q=sin(k),p=cos(k),h=F.S.entre(.65,1.07);
          F.cor(j===1?'84a83e':u%2?'f4c757':'c69434');
          F.tri([x-p*.18,y+.22,z+q*.18],[x+p*.18,y+.22,z-q*.18],[x+q*.32,y+h,z+p*.32]);
          F.tri([x+p*.18,y+.22,z-q*.18],[x-p*.18,y+.22,z+q*.18],[x+q*.32,y+h,z+p*.32]);
        }
      }
    }
  }
}
function feira(F) {
  const cor=F.S.um(['b03d23','d98b22','357a65']);
  for(const b of lados)for(const p of lados)bloco(F,madeira,b*2.24,1.27,p*1.18,.12,3.2,.12);
  for(let i=0;i<9;i++) {
    const x=(i-4)*.59,tecido=i%2===0?cor:'f0d59e';
    for(const p of lados) {
      F.em(x,3.27,p*.83,p*.51);
      bloco(F,tecido,0,0,0,.589,.11,1.91);
      F.sai();
      bloco(F,tecido,x,2.63,p*1.66,.588,.37,.13);
    }
  }
  bloco(F,madeira,0,.36,1.02,4.69,1.26,.94);
  bloco(F,tabua,0,.96,1.02,4.8,.14,1.06);
  for(let i=0;i<14;i++)tufo(F,i<5?'c63b22':i<9?'8eaf3c':'f2ab28',.3*i-2,1.17,1.05,.19,.2,4);
}

function flâmula(F) {
  bloco(F,breu,0,1.74,0,.12,4.05,.14);
  F.cor(madeira).giro([[.23,-.42],[.21,.24],[.12,.37]],7);
  bloco(F,tabua,0,3.59,0,1.73,.09,.097);
  F.em(0,3.57,.052);
  F.cor('98282a').chapa([[-.69,0],[.69,0],[.65,-1.72],[0,-2.16],[-.65,-1.72]],.04);
  for(const b of lados) {
    F.em(.11*b,-.95,.034+b*.005,0,0,b*.66);
    bloco(F,'e5b064',0,0,0,.119,1.16,.044);
    F.sai();
  }
  F.sai();
}
function tenda(F) {
  for(const b of lados) {
    F.em(b*1.58,1.47,0,0,0,-b*.84);
    bloco(F,'7c372b',0,0,0,4.86,.13,5.6);
    for(const z of [-2.7,0,2.7]) bloco(F,'c99051',0,.074,z,4.94,.09,.17);
    F.sai();
    pau(F,madeira,[0,3.54,b*2.55],[0,-.53,b*2.55],.165);
    pau(F,'d7b06f',[0,3.25,b*2.55],[b*2,-.21,b*3.44],.045);
    F.em(b*1.59,1.4,2.66);F.cor('58242a').chapa([[-1.53*b,1.88],[1.55*b,-1.56],[.25*b,-1.53]],.043);F.sai();
  }
  pau(F,madeira,[0,3.29,-3.34],[0,3.29,3.38],.136);
  F.em(-3.37,0,2.55);flâmula(F);F.sai();
  F.gruda(PECAS.barril(),2.5,0,3.04,1,1.34);
}
function lenha(F) {
  for(let j=0;j<3;j++)for(let k=j;k<4;k++) {
    const y=.41+.71*j,z=(k-1.5)*.87-j*.435;
    pau(F,madeira,[-2.6,y,z],[2.6,y,z],.465,7);
    for(const b of lados)pau(F,'dba266',[b*2.59,y,z],[b*2.62,y,z],.386,7);
  }
  for(const b of lados)for(const z of [-1.94,1.94])bloco(F,madeira,b*1.92,.44,z,.21,2.16,.22);
}


// A primeira fileira de árvores tem raízes e bifurcações. A mata de fundo
// usa copas mais simples, em lotes independentes das sombras da arena.
function arvore(F,a,perto=false) {
  const cores=folhas[a], tronco=a===2?'483335':'66412d';
  if(!perto) {
    F.cor(tronco).lofa([[-1.46,.51],[4.96,.26]],5,{t0:0,t1:0});
    const k=F.S.n()<.48?1:2;
    F.cor(cores[k]).lofa([[3.4,.62],[4.9,3.67],[6.7,3.33],[8.46,1.08,1.44,.78]],6);
    F.cor(cores[k-1]).lofa([[3.7,.3,.42,-2],[5.28,2.15,2.41,-2],[6.86,.78,1.1,-2.34]],5);
    return;
  }
  F.cor(tronco).lofa([[-1.46,.54],[.41,.42],[3.52,.31,.35,.18],[6,.12,.16,-.28]],6);
  for(let i=0;i<4;i++) {
    const r=i?F.S.entre(1.62,2.56):.3,y=i?F.S.entre(4.55,6.33):7.28;
    F.em(0,0,0,0,i*2.4);
    F.cor(tronco).curva([[.06,2.08,0],[r*.52,y-1.28,.32],[r,y,0]],[.27,.17,.11],5);
    F.curva([[0,1.14,0],[.51,.18,0],[1.17,-.085,.24]],[.28,.22,.045],4);
    const m=F.S.n()<.38?2:1;
    tufo(F,cores[i?m:2],r,y,0,2.59,2.19,6);
    tufo(F,cores[m+1],r+.56,y+1.38,-.34,1.72,1.06);
    F.sai();
  }
}
function estela(F,h) {
  F.em(0,0,0,0,0,F.S.entre(-.12,.12));
  F.cor('7a807b').lofa([[-1,1.24,.77],[h*.13,1.04,.73],[h*.84,.86,.6],[h,.56,.45,.14]],6,{e:4});
  F.cor('748338').lofa([[h*.9,.88,.68],[h+.09,.64,.52,.17]],6,{e:4});
  for(const b of lados) {
    F.em(0,h*.66,.593+b*.007,0,0,b*.64);
    bloco(F,'be8e4d',0,.24,-.02,.092,.68,.14,.38);
    F.sai();
  }
  F.sai();
}
function sicômoro(F) {
  const S=F.S;
  const casca=['b5723b','75462c','b3804d','8b5739'];
  const copa=['547439','8f9d33','d39d31','f0bf4c'];
  F.cor(casca[1]).lofa([[-3,7.3],[2,5.8],[8,4.2,4.3,-.77],[14,3.6,3.4,.69],[22,2,2,1]],13);
  for (let i=0;i<15;i++) {
    const t=volta*i/15,h=S.entre(7,14),r=S.entre(9,14),cor=casca[i%4];
    F.em(0,0,0,0,t);
    // As duas raízes atrás da bacia terminam antes da face do altar.
    if(i===11||i===12)F.em(0,0,0,0,0,0,[.52,1,.8]);
    F.cor(cor,0,.51).curva([[r,-3,2],[r*.8,.35,1],[5.8,2,.6],[4,5,0],[3.45,h,-1.22],[1,17,-1.35]],
      [.45,1.09,1.83,1.58,1.22,.7],7);
    F.cor('506635').curva([[r*.87,-.1,1],[r*.73,1.29,.86],[6.2,3.57,.43],[4.72,5.5,0]],[.59,.83,.71,.08],5);
    if(i===11||i===12)F.sai();
    const H=7.8+i%4*3.6,L=i%4===3?10:S.entre(15,21);
    F.cor(cor,0,.23).curva([[0,7.8,0],[4,H,.4],[L*.51,H+2,1.61],[L*.78,H+2.5,2],[L,H+6,0]],
      [3.58,2.7,1.66,1,.45],8);
    F.curva([[L*.51,H+2,1.61],[L*.64,H+6,-.89],[L*.77,H+7,-4]],[1.21,.93,.22],6);
    for(let j=0;j<5;j++) {
      const x=L+S.entre(-6.8,2.5),y=H+S.entre(5.35,9.15),z=S.entre(-4.8,4.8);
      F.em(x,y,z,0,S.n()*6).cor(copa[j%3],0,j%3===2?.8:.36);
      torto(F,6.24,8,3,.37,.69);F.sai();
      tufo(F,copa[2+j%2],x+.73,y+2.15,z,5.64,3.46,7);
    }
    for(let j=0;j<5;j++) {
      const x=L*.81+j*.47,z=.5+j*.43;
      F.cor('496338').curva([[x,H+4.23,z],[x-.21,H+1.82,z-.5],[x+.3,H-S.entre(.34,6.03),z-.18]],[.27,.23,.02],4);
    }
    F.sai();
  }
  tufo(F,'b6a635',0,30.23,0,12.51,7.2,10);
}
// Um altar discreto de Eldára na face das raízes voltada para o anel.
// A pedra e a bacia ficam fora da área de combate, ao abrigo da copa.
function altarDePedra(F) {
  F.em(0,0,7.62);
  F.cor('756e59').lofa([[-1.4,2.65,1.36],[1.19,2.27,1.17],[1.55,2.43,1.19]],8,{e:3});
  F.cor('979178').lofa([[1.48,2.58,1.29],[1.83,2.46,1.25]],8,{e:4});
  F.em(0,1.8,.47);
  F.cor('806749').giro([[.43,0],[.39,.22],[.87,.51],[.91,.67]],10);
  F.cor('88bdb0',0,.68).giro([[.82,.65],[.82,.7]],10);F.sai();
  for(const b of lados) {
    F.em(1.83*b,1.81,.34);
    F.cor('554836').giro([[.42,0],[.32,.49],[.44,.59]],7);
    F.cor('ffc062',0,2.19).giro([[.26,.58],[.3,1.19]],6);
    F.cor('5c5f4f').giro([[.49,1.17],[.43,1.27],[.05,1.69]],6);
    F.sai();
  }
  F.sai();
}
function capim(F,a,x,y,z,r) {
  for(let i=0;i<6;i++) {
    const t=i*2.4,u=cos(t)*r,v=sin(t)*r;
    const p=[x+u*.47-v*.15,y-.06,z+v*.47+u*.15],q=[x+u*.47+v*.15,y-.06,z+v*.47-u*.15];
    const m=[x+u*.94,y+F.S.entre(.54,1.42)*r,z+v*.95];
    F.cor(folhas[a][i%3+1]).tri(p,q,m);
    F.tri(q,p,m);
  }
}
function arvoredo(cen) {
  const v=cen.vale,{P,a,S}=v;
  const distantes=new Forma(P.semente+741);
  const minX=min(...P.salas.map(s=>s.cx)),maxX=max(...P.salas.map(s=>s.cx)),
    minZ=min(...P.salas.map(s=>s.cz)),maxZ=max(...P.salas.map(s=>s.cz));
  for(let z=minZ-56;z<maxZ+57;z+=8)for(let x=minX-56;x<maxX+57;x+=8) {
    if(S.n()>(!a?.52:.74))continue;
    const X=x+S.entre(-3,3),Z=z+S.entre(-3,3);
    if(!v.livre(X,Z,2.8)||abs(v.rio(X,Z))<9.3)continue;
    if(P.portas.some(p=>hypot(X-p.x,Z-p.z)<12))continue;
    let s, d=1e4;
    for(const q of P.salas){const l=hypot(q.cx-X,q.cz-Z)-q.R;if(l<d){s=q;d=l;}}
    const perto=d<10,F=perto?cen.salas[s.id].F:distantes;
    if(perto&&!a&&(s.tipo==='entrada'||S.n()<.56))continue;
    if(s.tipo==='arena'&&d<15)continue;
    const esc=S.entre(.86,1.38)+.3*a+min(.76,max(0,d-9)*.022);
    F.em(X,v.altura(X,Z),Z,0,S.n()*6,0,esc); arvore(F,a,perto);F.sai();
  }
  const m=new T.Mesh(distantes.geo(),cen.materialFundo);
  cen.g.add(m);
}
function lampiao(F,h) {
  bloco(F,madeira,0,h*.5-.17,0,.19,h+.36,.2);
  bloco(F,breu,0,h,0,.43,.11,.43);
  bloco(F,'ffac44',0,h+.28,0,.32,.46,.32,2.8);
  F.cor(breu).lofa([[h+.5,.44],[h+.81,.09]],4);
}

// Aorta • seixos do leito, juncos e água corrente entre as duas cabeceiras.
function beira(cen,F,c) {
  const v=cen.vale,S=F.S;
  const lado=v.transversal?c.az:c.ax;
  for (const b of lados) for(let j=-38;j<38;j+=S.entre(.65,1.54)) {
    const w=lado+j;
    const k=v.transversal?v.rio(0,w):v.rio(w,0);
    const i=b*S.entre(6.2,9.35)-k;
    const x=v.transversal?i:w,z=v.transversal?w:i;
    if(!v.livre(x,z,1.18))continue;
    const y=v.altura(x,z),r=S.entre(.27,1.14);
    if (S.n()>.47) {
      tufo(F,S.um(['717269','847657','596254']),x,y-.13,z,r,r*.83,5);
      if(y>v.vazao+.15)tufo(F,folhas[v.a][1],x,y+r*.4,z,r*.84,r*.48,5);
    } else {
      for(let n=0;n<3;n++) {
        const X=x+S.entre(-.47,.47),Z=z+S.entre(-.47,.47);
        capim(F,v.a,X,v.altura(X,Z),Z,S.entre(.4,1.03));
      }
    }
  }
}
function corrente(cen) {
  const m=cen.mar.material, eixo=cen.vale.transversal?'zx':'xz';
  m.fragmentShader=`varying vec3 vW;uniform float uTempo;uniform vec3 uA,uB,uM,uF;
    ${B.RUIDO}
    void main() {
      vec2 p=vW.${eixo};
      float d=length(vW.xz-cameraPosition.xz);
      float n=ruido(vec3(p*vec2(.15,.6)-vec2(uTempo*.43,0.),.1));
      float b=ruido(vec3(p*vec2(.36,2.5)-vec2(uTempo*.77,0.),n));
      vec3 cor=mix(uA*.62,uA*1.58,n)+smoothstep(.58,.87,b*.61+n*.39)*vec3(.27,.42,.43);
      gl_FragColor=vec4(mix(cor,uF*.7,smoothstep(48.,165.,d)),1.);
    }`;
}
function bandeirolas(F,c) {
  const [x,z]=local(c,c.sa+.2),w=c.meia+2.42;
  F.em(x,c.ya,z,0,atan2(c.dx,c.dz));
  const pontos=[];
  const pt=t=>[w*t,4.34+1.28*t*t,.28*(1-t*t)];
  for(const b of lados) {
    bloco(F,madeira,b*w,2.41,0,.23,6.67,.23);
    bloco(F,palha,b*w,5.8,0,.32,.12,.32);
    bloco(F,madeira,b*w,.65,0,.35,2.02,.31);
  }
  for(let i=0;i<=14;i++) {
    const t=i/7-1,p=pt(t);
    pontos.push(p);
    if(!i)continue;
    const u=pt(t-.112),q=[p[0]-.42,p[1]-.83,p[2]+.16];
    F.cor(['bd4225','f0be57','356c72','f4d597'][i%4]).tri(u,p,q);
    F.tri(p,u,q);
  }
  F.cor(madeira).curva(pontos,.047,4);F.sai();
}
function espigas(F,x,y,z) {
  F.em(x,y,z,0,F.S.n()*6);
  F.cor('cea242').lofa([[-.12,.59],[.45,.35],[1.14,.31]],6);
  for(let i=0;i<7;i++){
    F.em(0,0,0,0,i*.898);
    F.cor(i%2?'efbe55':'e1a437').lofa([[.88,.16,.15,.21],[1.5,.24,.21,.34],[F.S.entre(1.61,1.91),.03,.04,.41]],4);
    F.sai();
  }
  F.cor('966137').lofa([[.55,.41],[.74,.39]],6);F.sai();
}
function clareira(cen,F,s) {
  const v=cen.vale, S=F.S, a=v.a;
  for(let i=0;i<85;i++) {
    const t=S.n()*volta,r=S.entre(.51,.94)*s.R;
    const x=s.cx+sin(t)*r,z=s.cz+cos(t)*r;
    if(geo.sd(s.f,x,z)>-.32||s.plat.some(p=>geo.sd(p.f,x,z)<p.rampa+.19))continue;
    if(cen.P.corr.some(c=>geo.sd(c.f,x,z)<-.65))continue;
    if(i%4===0) {
      for(let j=0;j<3;j++)capim(F,a,x+.46*sin(j*2),s.y,z+.37*cos(j*2),S.entre(.13,.38));
    } else {
      F.em(x,s.y+.018,z,0,t*1.75);
      F.cor(S.um(a===2?['a67733','d7b942','95843d']:a?['de751f','c13c18','d5a126']:['adad39','839a33','daa639']));
      F.quad([-.062,0,.04],[0,.012,.17],[.091,.035,.02],[0,.036,-.17]);F.sai();
    }
  }
}
function margem(cen,F,c) {
  const v=cen.vale, S=F.S,a=v.a;
  const t=cen.vale.pontes.get(c);
  for(const b of lados) {
    const l=b*(c.meia+.48);
    for(let m=c.sa+2;m<c.sb-1;m+=1.45) {
      if(t&&m>=t[0]-1&&m<=t[1]+1)continue;
      const [x,z]=local(c,m,l+b*S.entre(.13,.67)),y=v.altura(x,z);
      if(S.n()<.7)capim(F,a,x,y,z,.69);
      if(S.n()<.49)tufo(F,a?'726951':'81854a',x,y-.08,z,.61,.47);
      if(m+1.46<c.sb&&!a&&(!t||m<t[0]-1.46||m>t[1])) {
        const q=local(c,m,l),u=local(c,m+1.45,l);
        const y0=v.altura(...q),y1=v.altura(...u);
        cerca(F,q,y0,u,y1);
      }
    }
  }
}
function cerca(F,q,y0,u,y1) {
  // Fechar também o trecho antes de um vão, com uma estaca por encontro.
  const estacas=F.estacas ||= new Set();
  for(const [p,y] of [[q,y0],[u,y1]]) {
    const chave=Math.round(p[0]*100)+','+Math.round(p[1]*100);
    if(estacas.has(chave))continue;
    estacas.add(chave);
    bloco(F,madeira,p[0],y+.41,p[1],.155,1.36,.155);
  }
  for(const h of [.46,.94]) pau(F,tabua,[q[0],y0+h,q[1]],[u[0],y1+h,u[1]],.093,4);
}
// Guindaste de braço do Beiradouro. O mastro usa o próprio pilar da ponte.
function guindaste(F) {
  const cabo='d4aa68';
  bloco(F,madeira,0,2.01,0,.36,4.42,.39);
  bloco(F,tabua,1.26,3.64,0,3.5,.27,.32);
  pau(F,madeira,[0,1.51,0],[2.13,3.65,0],.19,4);
  for(const h of [.41,1.31,3.42,3.94]) bloco(F,breu,0,h,0,.41,.14,.44);
  for(const x of [0,2.72]){
    F.em(x,3.87,0);
    aro(F,breu,0,0,0,.29,.07,10);
    pau(F,tabua,[0,0,-.22],[0,0,.22],.105);
    pau(F,madeira,[-.28,0,0],[.28,0,0],.052);
    pau(F,madeira,[0,-.28,0],[0,.28,0],.052);
    F.sai();
  }
  F.cor(cabo).curva([[-.29,1.85,0],[-.29,3.87,0],[-.18,4.11,0],[0,4.16,0],[2.72,4.16,0],[2.98,4.02,0],[3,3.82,0],[3,1.34,0]],.044,5);
  F.cor(breu).curva([[3,1.36,0],[3,1.13,0],[3.19,.99,0],[3.17,.79,0],[2.86,.75,0],[2.78,.93,0]],[.08,.079,.065,.063,.057,.012],5);
  pau(F,breu,[-.26,1.83,-.46],[-.26,1.83,.46],.18,8);
  for(let j=-2;j<=2;j++)aro(F,cabo,-.26,1.83,j*.093,.187,.053,10);
}
// Ramo amarrado pelo talo ao varal de secagem da cabana dos caçadores.
function ervas(F) {
  for(let j=-2;j<=2;j++){
    F.em(0,-.21,0,j*.16,0,j*.07);
    F.cor(j%2?'829239':'b7ae46').lofa([[-.35,.014],[-.18,.091],[.21,.015]],5);
    F.sai();
  }
  bloco(F,palha,0,-.081,0,.13,.065,.15);
}
// Pequeno nicho de pedra para a luz de óleo, com o mesmo sinal das estelas.
function marco(F,h,aceso) {
  F.cor('63696c').lofa([[-h,.54,.62],[-.24,.43,.5],[.17,.46,.53],[.28,.35,.4],[.98,.3,.37]],6,{e:4});
  F.cor('929381').lofa([[.94,.34,.41],[1.13,.39,.45],[1.22,.34,.41]],6,{e:4});
  if(!aceso) {
    tufo(F,'607f41',0,1.21,0,.33,.107,6);return;
  }
  F.cor('e29a48',0,2.55).lofa([[1.19,.235],[1.63,.211]],6);
  for(const b of lados)bloco(F,'646357',0,1.42,b*.242,.13,.49,.087);
  F.cor('696b59').lofa([[1.6,.411,.416],[1.71,.395,.396],[1.98,.082,.09]],6);
  for(const b of lados){
    F.em(.294,.64,b*.072,b*.67);
    bloco(F,palha,0,0,0,.085,.36,.06,.61);F.sai();
  }
}
function luz(cen,sala,[x,y,z],f) {
  cen.P.luzes.push({x,y,z,cor:0xffa74e,f,sala});
}
function ponte(cen,c,F,ext) {
  const a=cen.vale.a,w=c.meia+.21,[l,r]=ext,pilares=Math.ceil((r-l)/3.75);
  const pt=(t,u,h=0)=>{const [x,z]=local(c,t,u);return [x,cota(c,t)+h,z];};
  const rot=atan2(c.dx,c.dz);
  // A superfície de caminhada não recebe o recorte dos objetos diante da câmera.
  const piso=cen.tabuas ||= new Forma(),S=piso.S;
  const n=a===1?pilares:Math.ceil((r-l)/(a===2?1.21:.51));
  for(let i=0;i<n;i++) {
    const m=mist(l,r,i/n),f=mist(l,r,(i+1)/n),t=(m+f)/2,dy=cota(c,f)-cota(c,m);
    const d=hypot(f-m,dy);
    piso.em(...pt(t,0),-atan2(dy,f-m),rot);
    if(!a){
      bloco(piso,S.um(['99603f','985836','ab6d41','b77745']),0,-.091,0,w*2+.53+S.n()*.19,.24,d-.012);
      for(const b of lados){
        bloco(piso,'96603e',b*1.15,.021,0,.34,.031,d-.022);
        bloco(piso,breu,b*(w-.49),.024,0,.081,.024,.081);
      }
    } else {
      const pedra=a===2,rai=w+.26;
      bloco(piso,pedra?'363f45':breu,0,-.21,0,2*rai-.03,.22,d);
      const div=pedra?(i%2?4:5):11,passo=rai*2/div;
      for(let j=0;j<div;j++){
        const tom=pedra?S.um(['868582','727f7b','949788','798282']):S.um(['804329','915334','633b29','8c5033']);
        piso.em((j+.5)*passo-rai,-.084,0).cor(tom).caixa(passo-.014,.226,d-.017,pedra?.018:.037).sai();
      }
      if(!pedra)for(const b of lados)bloco(piso,'ad6635',b*(w-.29),.044,0,.25,.14,d-.014);
    }
    piso.sai();
  }
  for(const b of lados) {
    const u=b*w;
    pau(F,a===2?'4e5654':madeira,pt(l,u*.85,-.39),pt(r,u*.85,-.39),.34,6);
    for(let i=0;i<=pilares;i++) {
      const t=mist(l,r,i/pilares),m=mist(l,r,(i+1)/pilares);
      const base=cen.vale.vazao-1.23;
      const ponta=i===0||i===pilares;
      F.em(...pt(t,u),0,rot+(a===2&&b>0?PI:0));
      const h=cota(c,t)-base;
      if(a===2){
        const aceso=ponta||i===Math.round(pilares/3)||i===Math.round(2*pilares/3);
        marco(F,h,aceso);
        if(aceso)luz(cen,c.a,pt(t,u-.71*b,1.58),.68);
      } else if(!a&&c.a===0&&b===1&&i===Math.ceil(pilares/2)){
        bloco(F,madeira,0,-h/2,0,.39,h,.46);
        guindaste(F);
      } else {
        bloco(F,madeira,0,(1.27-h)*.5,0,.29,h+1.27,.32);
        for(const y of [.24,1.11]) bloco(F,a?palha:breu,0,y,0,.36,.128,.39);
        bloco(F,tabua,0,1.32,0,.38,.12,.4);
        if(!a&&ponta)lampiao(F,1.48);
        if(a===1&&ponta) {
          F.cor('bc8c51').giro([[.21,1.38],[.152,1.51],[.047,1.68]],5);
        }
      }
      F.sai();
      if(i===pilares)continue;
      const meio=(t+m)/2;
      if(a===2) {
        const dy=cota(c,m)-cota(c,t);
        F.em(...pt(meio,u),-atan2(dy,m-t),rot);
        bloco(F,'71796b',0,.55,0,.36,.44,hypot(m-t,dy));
        bloco(F,'888b76',0,.824,0,.41,.14,hypot(m-t,dy));
        F.sai();
        for(const k of lados) pau(F,'5c615c',pt(k>0?t:m,u,-1.66),pt(meio,u,-.24),[.36,.25],6);
      } else {
        if(a===1){
          for(const k of lados)pau(F,madeira,pt(t,u+k*.075,k>0?.19:1.03),pt(m,u+k*.075,k>0?1.03:.19),.096,4);
          pau(F,tabua,pt(t,u,1.08),pt(m,u,1.08),.112,4);
          if(i%3===1){
            for(const k of [-.24,0,.24]){
              const p=meio+k*(m-t);
              pau(F,palha,pt(p,u,1.11),pt(p,u+b*.32,1.02),.041);
              F.em(...pt(p,u+b*.32,1.04),0,rot);
              ervas(F);F.sai();
            }
          }
        } else {
          F.cor('cea86b').curva([pt(t,u,1.15),pt(meio,u,.87),pt(m,u,1.15)],.061,5);
          pau(F,tabua,pt(t,u,.48),pt(m,u,.48),.104,4);
        }
        pau(F,madeira,pt(t,u,-1.74),pt(m,u,-.19),.16);
      }
    }
  }
}


// Mobilia do terreiro, pilhas de saque e postos no lugar dos obstáculos reais.
function mesa(F) {
  for(const b of lados) {
    bloco(F,madeira,b*.69,.38,0,.18,.88,.76);
    bloco(F,tabua,0,.85,.23*b,2.04,.14,.45);
    F.em(b*.51,1.07,.08).cor('cf8b3d').bola(.3,.17,.22,6,3).sai();
  }
  bloco(F,'a33722',0,.98,0,.39,.1,.98);
}
function pedra(F) {
  tufo(F,'746953',0,.42,0,1,.92);
  tufo(F,'728342',.19,1.07,.02,.78,.43);
}
function posto(cen,F,s) {
  const a=s.aoi;
  if(!a)return;
  const r=ang(a.x,a.z,s);
  F.em(a.x,a.y,a.z,0,r);
  if(s.tipo==='tesouro')F.gruda(PECAS.bau(),0,0,0,0,1.08);
  else if(a.fonte) {
    F.cor('887a64').giro([[1.52,-.06],[1.48,.64],[1.61,.7],[1.61,.86]],12);
    F.cor('4c9b9c',0,.26).giro([[1.44,.85],[1.44,.899]],12);
    F.cor('776c57').giro([[.53,.86],[.34,1.47],[.98,1.67],[.96,1.82]],9);
    F.cor('79d2c8',0,.3).giro([[.87,1.81],[.87,1.86]],9);
  } else if(s.tipo==='entrada') {
    // O início varia com a semente. Deixar baixo onde a câmera aparece.
    F.cor('795338').lofa([[-.034,.67],[.13,.56],[.16,.45]],8);
    F.cor('d29538',.45).lofa([[.15,.3],[.21,.28]],8);
  } else {
    F.gruda(PECAS.braseiro());
    cen.chamas.push({x:a.x,y:a.y+1.36,z:a.z,k:'fogueira',e:.85,sala:s.id});
  }
  F.sai();
  if(!s.saida)return;
  const {x,z}=s.saida,y=cen.P.altura(x,z),yaw=atan2(s.fx,s.fz);
  F.em(x,y,z,0,yaw);
  for(const b of lados) {
    F.em(b*2.65,0,0);estela(F,4.5);F.sai();
    F.em(b*1.83,0,-.62);lampiao(F,2.72);F.sai();
  }
  bloco(F,'726350',0,4.33,0,6.68,.64,.93);
  F.sai();
  const u={uAb:{value:0}};
  const m=new T.Mesh(new T.PlaneGeometry(4.03,4.2),new T.ShaderMaterial({
    side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms:u,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float uAb;void main(){float d=length(v-.5);gl_FragColor=vec4(.23,.82,.97,uAb*(1.-smoothstep(.06,.53,d)));}'
  }));
  m.position.set(x,y+2.08,z); m.rotation.y=yaw; cen.g.add(m); cen.saida={s,u};
}
function mobilia(cen,F,s) {
  const a=cen.vale.a;
  for(const p of s.props) {
    if (p.solto||p.t==='vazio')continue;
    F.em(p.x,p.y,p.z,0,ang(p.x,p.z,s));
    if(p.luz) {
      if(p.t==='braseiro')F.gruda(PECAS.braseiro(),0,0,0,0,.96);
      else lampiao(F,p.luzY-.26);
    } else if(p.t==='arvore'||p.t==='coluna') {
      if (a===1&&cen.P.portas.some(d=>distancia(p.x,p.z,d)<10)) {
        F.cor(madeira).lofa([[-.15,.65],[.78,.46]],7);
        F.cor(palha).lofa([[.77,.41],[.8,.41]],7);
      } else if (s.tipo==='entrada' && !a) {
        if(p.x>s.cx)espigas(F,0,0,0);
        else F.gruda(PECAS.barril(),0,0,0,p.rot,.97);
        for (const b of lados)tufo(F,'e58b20',b*.54,.24,.31,.28,.27,5);
      } else {
        F.em(0,0,0,0,p.rot,0,a?1.15:.81);arvore(F,a,true);F.sai();
      }
    } else if(p.t==='lago') {
      const w=p.r*.78;
      F.cor('9f724a').giro([[w+.07,0],[w,.19]],10);
      for(let j=0;j<6;j++) {
        F.em(0,0,0,0,volta*j/6);
        F.em(0,.17,-w*.75,0,0,0,.76);mesa(F);F.sai().sai();
      }
      F.gruda(PECAS.braseiro(),0,.19,0,0,1.38);
      cen.chamas.push({x:p.x,y:p.y+2.08,z:p.z,k:'fogueira',e:1.15,sala:s.id});
    } else if(!a) {
      F.em(0,0,0,0,0,0,p.r*.92);mesa(F);F.sai();
    } else if(p.t==='biombo')flâmula(F);
    else {
      F.em(0,0,0,0,p.rot,0,p.r);pedra(F);F.sai();
    }
    F.sai();
  }
  posto(cen,F,s);
}
function tablado(cen,K,s) {
  for (const p of s.plat) {
    const a=p.f.pts,b=geo.afasta(p.f,p.rampa),y=s.y;
    K.o=5;
    K.cor('857259');
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      const q=[[b[i][0],y+.009,b[i][1]],[b[j][0],y+.009,b[j][1]],[a[j][0],y+p.h,a[j][1]],[a[i][0],y+p.h,a[i][1]]];
      if((q[1][2]-q[0][2])*(q[2][0]-q[0][0])<(q[1][0]-q[0][0])*(q[2][2]-q[0][2]))q.reverse();
      K.quad(...q);
    }
    cen.poligono(K,p.f,y+p.h,s.tipo==='arena'?'978366':'957756',s.tipo==='arena'?4:0);
  }
  if(s.tipo==='arena'&&s.plat.length) {
    // Na borda, a mesma marca das estelas assentada no piso. O miolo
    // permanece livre. A pedra porosa reduz o reflexo sobre a luta.
    const m=cen.salas[s.id].piso,compor=m.onBeforeCompile;
    const raio=min(...s.plat[0].f.pl.map(p=>p.d-s.cx*p.nx-s.cz*p.nz))-1.35;
    m.customProgramCacheKey=()=>'vilaterra-anel-'+raio.toFixed(3);
    m.onBeforeCompile=(shader,renderer)=>{
      compor.call(m,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        roughnessFactor=max(.39,roughnessFactor);
        if(k==4){
          float r=length(c)-${raio.toFixed(3)};
          float u=abs(fract(atan(c.y,c.x)*4.7746483+.5)-.5);
          float linha=abs(abs(r)-.53);
          float marca=max(abs(r+.24-2.6*u),max(.0,u-.18)*4.);
          float relevo=1.-smoothstep(.045,.145,min(linha,marca));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.39,.14)*(.66+.38*gr),relevo*.84);
        }
        #include <normal_fragment_begin>`);
    };
  }
}
function limites(cen,F,s) {
  const v=cen.vale,S=F.S,a=v.a;
  const altar=s.tipo==='arena'&&v.lotes.find(p=>p.s===s&&p.k==='sicômoro');
  // Cercas baixas, flores e bordas de mata marcam o recorte jogável.
  const p=geo.afasta(s.f,.62);
  for(let i=0;i<p.length;i++) {
    const u=p[i],w=p[(i+1)%p.length],n=Math.ceil(hypot(u[0]-w[0],u[1]-w[1])/2.6);
    for(let j=0;j<n;j++) {
      const pontos=[j/n,(j+.5)/n,(j+1)/n].map(t=>[mist(u[0],w[0],t),mist(u[1],w[1],t)]);
      if(pontos.some(r=>cen.P.corr.some(c=>geo.sd(c.f,...r)<.7)))continue;
      const [x,z]=pontos[1],y=v.altura(x,z);
      if(altar&&hypot(x-altar.x-8.7*sin(altar.t),z-altar.z-8.7*cos(altar.t))<3.96)continue;
      if(!a&&(s.tipo==='entrada'||i%2===0))cerca(F,pontos[0],v.altura(...pontos[0]),pontos[2],v.altura(...pontos[2]));
      if(a&&S.n()<.74)tufo(F,S.um([folhas[a][1],'71674b']),x,y+.17,z,1.24,S.entre(.45,1.1));
      for(let k=0;k<4;k++) {
        const X=x+S.entre(-1.66,1.66),Z=z+S.entre(-1.59,1.59);
        const Y=v.altura(X,Z);
        capim(F,a,X,Y,Z,S.entre(.29,.59));
        if(S.n()<.2) tufo(F,S.um(['fbca41','f6ecc2','e36732']),X,Y+.105,Z,.135,.14,4);
      }
    }
  }
  if(s.tipo==='arena') {
    const t=atan2(s.fx,s.fz);
    for(let i=-6;i<=6;i++) {
      const q=t+volta*(i+.5)/15,d=s.R+1.93,x=s.cx+sin(q)*d,z=s.cz+cos(q)*d;
      const y=v.altura(x,z);
      F.em(x,y,z,0,q+PI);
      estela(F,4.75+S.n()*2.45);
      if(i%2===0){
        F.em(0,0,1.12,0,PI/2);
        marco(F,1.45,true);F.sai();
        luz(cen,s.id,[x-1.89*sin(q),y+1.54,z-1.89*cos(q)],.89);
      }
      F.sai();
    }
  }
}
function casario(cen,F,s) {
  for(const p of cen.vale.lotes) {
    if(p.s!==s)continue;
    const y=cen.vale.altura(p.x,p.z);
    F.em(p.x,y,p.z,0,p.t);
    switch (p.k) {
      case 'sino':torre(F);break;
      case 'casa':casa(F);break;
      case 'morada':morada(F);break;
      case 'horta':horta(F);break;
      case 'feira':feira(F);break;
      case 'cabana':casa(F,true);break;
      case 'tenda':tenda(F);break;
      case 'lenha':lenha(F);break;
      case 'raiz':F.em(0,0,0,0,0,0,2.14);arvore(F,2,true);F.sai();break;
      case 'pedra':estela(F,6.6);break;
      case 'sicômoro':{
        const inicio=F.p.length;
        sicômoro(F);
        // De longe as seis luzes do motor já estão ocupadas pela trilha.
        // Conserva a luz refletida dos dois nichos na casca, mesmo à distância.
        const ponto=(u,t)=>[p.x+sin(p.t)*t+cos(p.t)*u,y+2.72,p.z+cos(p.t)*t-sin(p.t)*u];
        const [x0,y0,z0]=ponto(0,7.7);
        for(let j=inicio;j<F.p.length;j+=3){
          const k=1-trans(1.4,9,hypot(F.p[j]-x0,F.p[j+1]-y0,F.p[j+2]-z0));
          F.c[j]*=1+1.19*k;F.c[j+1]*=1+.49*k;
          F.a[j/3*4+2]+=.66*k;
        }
        altarDePedra(F);
        for(const b of lados)luz(cen,s.id,ponto(1.83*b,9.08),.24);
        break;
      }
    }
    F.sai();
  }
}
B.CENARIOS.x02=class Vilaterra extends Campanha {
  constructor(P) {
    super(P);
    const a=P.andar;
    Object.assign(this.tema,{
      den:[.0091,.012,.014][a],denL:[.0079,.0095,.012][a],bruma:[.009,.018,.021][a],
      mar:['23888b','317671','296e71'][a],fl:[2.92,3.35,2.78][a],
      grade:{sat:[1.13,1.13,1.14][a],exp:[1.33,1.36,1.55][a]}
    });
    if(a===2){
      // A luz rasante entra pela clareira na direção da árvore, em contraste
      // com o verde frio da mata e o óleo aceso nos marcos do caminho.
      const c=P.corr.find(c=>P.salas[c.b].tipo==='arena')||P.corr[0];
      Object.assign(this.tema,{
        dir:[c.dx*.76+c.dz*.66,.97,c.dz*.76-c.dx*.66],luz:'bfdaef',ceu:'77b8d3',
        chao:'513349',nev:'376477',den:.0128,fl:2.47,fh:1.14,
        grade:{sat:1.14,exp:1.53,som:[.86,.99,1.14],luz:[1.11,.99,.91]}
      });
      for(const f of P.luzes){ f.cor=0xffa33f; f.f*=1.21; }
    }
    this.vale=new Vale(P);
    this.g.add(this.vale.chao);
    arvoredo(this);
  }
  sala({s,F,K}) {
    tablado(this,K,s);
    casario(this,F,s);
    limites(this,F,s);
    if (s.tipo!=='arena')clareira(this,F,s);
    mobilia(this,F,s);
  }
  ponte(c) {
    const F=this.salas[c.a].F, v=this.vale, t=v.pontes.get(c);
    if(t) { ponte(this,c,F,t); beira(this,F,c); }
    if(!v.a && c.a===0)bandeirolas(F,c);
    margem(this,F,c);
    // A subida ao Círculo de Pedra mantém o meio e as duas bocas livres.
    if(v.a===2&&!t&&this.P.salas[c.b].tipo==='arena'){
      const n=max(2,Math.round((c.sb-c.sa)/8));
      for(let i=1;i<n;i++)for(const b of lados){
        const [x,z]=local(c,mist(c.sa,c.sb,i/n),b*(c.meia+.69)),y=v.altura(x,z);
        F.em(x,y,z,0,atan2(c.dx,c.dz)+(b>0?PI:0));
        marco(F,1.13,true);F.sai();
        luz(this,c.a,[x-.73*b*c.dz,y+1.56,z+.73*b*c.dx],.78);
      }
    }
    for(const d of [c.pa,c.pb]) {
      this.cortina(d);
      F.em(d.x,d.y,d.z,0,atan2(d.nx,d.nz));
      for(const b of lados) {
        const junto=t&&abs(d===c.pa?t[0]-c.sa-1.1:t[1]-c.sb+1.1)<.74;
        const u=b*(d.meia+(v.a===1&&junto?.9:.41));
        const y=v.altura(d.x+d.nz*u,d.z-d.nx*u);
        F.em(u,y-d.y,0);
        if(v.a===1)flâmula(F);
        else if(!t||min(abs(t[0]-c.sa-1.1),abs(t[1]-c.sb+1.1))>1.25){
          const h=d.selo?2.79:1.72;
          lampiao(F,h);
          if(v.a===2)luz(this,d.sala,new T.Vector3(0,h+.28,0).applyMatrix4(F.M).toArray(),.93);
        }
        F.sai();
      }
      F.sai();
    }
  }
  fundo() {
    if (this.tabuas) {
      const m=new T.Mesh(this.tabuas.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));
      m.castShadow=m.receiveShadow=true;
      this.g.add(m);
      this.tabuas=null;
    }
    this.mar.position.y=this.vale.vazao;
    corrente(this);
  }
  fora() {
    if(this.ar)this.ar.visible=this.eraVisivel;
    super.fora();
  }
};
B.TOM.x02.entra=palco=>{
  const c=palco.cen;
  c.ar=palco.ef.mAr;
  c.eraVisivel=c.ar.visible;
  c.ar.visible=false;
};
})(window.BT,window.THREE);
