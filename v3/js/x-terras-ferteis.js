// Terras Férteis • X04. PROPOSTA de adaptação das faixas agrícolas ao plano de combate.
// Atlas do Bonfire, terras-ferteis • Núcleo das Vilas, Granários do Cálice, Cinturão
// da Rotação, Leito dos Canais, Ladeira dos Moinhos, Noite dos Espantalhos e Santuário de Eldára.
// Planta local em assets/modelos/Place3/mapas/cidades/terras-ferteis.js.
(function (B,T) {
'use strict';
const {Forma,geo,mist,lim,suave}=B, {PECAS,torto}=B.KITC;
const {sin,cos,atan2,hypot,PI,abs,max,min,ceil,floor}=Math, TAU=2*PI;
const lados=[-1,1], cal='ede3ce', granito='818487', viga='513636', freixo='a3653a',
  ferro='273945', bronze='cc8946', tijolo='aa4430', verde='287566', palha='eec66e', mel='ffb74f';
const degrau=(a,b,v)=>suave(lim((v-a)/(b-a),0,1));
const cota=(c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
const ponto=(c,t,u=0)=>[c.ax+c.dx*t+c.dz*u,c.az+c.dz*t-c.dx*u];
const rumo=c=>atan2(c.dx,c.dz);
function bloco(F,cor,x,y,z,w,h,d,luz=0) {
  F.em(x,y,z).cor(cor,0,luz).caixa(w,h,d,0).sai();
}
function vara(F,cor,p,q,r,luz=0,n=4) {F.cor(cor,0,luz).curva([p,q],r,n);}
function massa(F,cor,x,y,z,r,h,n=6) {
  F.em(x,y,z,0,F.S.n()*TAU).cor(cor); torto(F,r,n,3,.33,h/r); F.sai();
}

const telhas=['ba4b37','a63d35','cc5730','973b30'], relva=['7a9c35','56792a','8baf39','396543'];
function aro(F,cor,x,y,z,r,e=.068,luz=0,n=24){
  const pts=[];
  for(let j=0;j<=n;j++)pts.push([x+r*sin(j*TAU/n),y,z+r*cos(j*TAU/n)]);
  F.cor(cor,.13,luz).curva(pts,e,5,{t0:0,t1:0});
}

// A mesma malha cobre as praças, ruas, quintais e barrancos. Os quatro
// canais guardam distância à rua, distância à praça, raio e face da encosta.
function solo(a) {
  const m=new T.MeshStandardMaterial({roughness:.94});
  m.customProgramCacheKey=()=>'terras-ferteis-'+a;
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 via,trato; varying vec4 vVia,vTrato; varying vec3 vR;\n'+s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvVia=via;vTrato=trato;vR=position;');
    s.fragmentShader=`
      varying vec4 vVia,vTrato; varying vec3 vR;
      float gr(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float mancha(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(gr(i),gr(i+vec2(1,0)),f.x),mix(gr(i+vec2(0,1)),gr(i+1.),f.x),f.y);
      }
      vec3 calcar(vec2 p,float aa){
        vec2 q=p/vec2(1.18,.64);q.x+=floor(q.y)*.5;
        vec2 id=floor(q),u=abs(fract(q)-.5);u=max(u-vec2(.372,.294),vec2(0.))*vec2(1.18,.64);
        float junta=smoothstep(.092-aa,.13+aa,length(u));
        return vec3(.77+gr(id)*.44,junta,0.);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=vR.xz;
      float lote=mancha(p*.12),meio=mancha(p*.53),grao=mancha(p*4.3)*.72+mancha(p*15.)*.28;
      float ruido=(meio-.5)*1.68+(grao-.5)*.77+(lote-.5)*1.96;

      float aa=min(.102,length(fwidth(p))*.39);
      float rua=min(vVia.x,vVia.y-vVia.z),borda=smoothstep(-.5,.43,rua+ruido*.78);
      vec3 caminho=vec3(${B.rgb(['caa678','bc8354','71958c'][a])});
      vec3 fora=vec3(${B.rgb(['829b3a','9caa34','398456'][a])});
      vec3 pedra=calcar(p+ruido*.041,aa);
      float paralelepipedo=1.-smoothstep(-1.27,.43,rua+.8*ruido);
      vec3 calca=caminho*mix(.9,pedra.x*(1.-.56*pedra.y),paralelepipedo*(1.-aa*2.)*${a===1?'.15':'.95'});
      float fio=abs(vVia.y-vVia.z+.79);
      float fita=1.-smoothstep(.025,.082+aa,min(fio,abs(fio-.28)));
      if(${a===2?'true':'false'}){
        float ang=atan(vR.z-vTrato.zw.y,vR.x-vTrato.zw.x);
        float botao=abs(cos(ang*(vTrato.y<1.5?6.:10.)));
        fita*=smoothstep(.29,.48,botao);
        fita=max(fita,(1.-smoothstep(.028,.082+aa,abs(fio-.74*botao)))*step(1.5,vTrato.y));
      }
      calca=mix(calca,vec3(${B.rgb(a===2?'caa358':'bd7145')}),fita*.72);
      if(${a===1?'true':'false'}){
        float roda=abs(vVia.x+1.3);
        calca*=.88+.17*meio-.24*(1.-smoothstep(.085,.21+aa,roda+.068*ruido));
      }
      vec3 erva=fora*(.59+.72*lote+.34*meio);
      erva*=mix(vec3(.56,.77,.67),vec3(1.17,1.14,.73),meio);
      vec2 r=p-vec2(${a===1?'25.,-83.':'52.,-73.'});
      float dist=length(r*vec2(.73,1.));
      vec2 setor=floor(vec2(dist/15.,atan(r.y,r.x)*4.71));
      float loteCor=gr(setor),valeta=abs(fract(dist*.06666)-.5);
      float listra=sin(5.2*dist+ruido*.33)*.11;
      vec3 campo=mix(vec3(.25,.36,.029),vec3(.59,.31,.092),smoothstep(.3,.56,loteCor));
      campo=mix(campo,vec3(.85,.58,.099),smoothstep(.53,.72,loteCor));
      campo*=.87+listra+.24*grao;
      erva=mix(erva,campo,smoothstep(3.5,8.,rua+ruido)*(1.-smoothstep(.41,.48,valeta))*${a===2?'0.':'.87'});
      vec3 rocha=vec3(.298,.155,.087)*(.72+.5*meio+.25*mancha(vec2(p.x+p.y,vR.y*1.83)));
      vec3 chao=mix(calca,erva,borda);
      float uso=1.-smoothstep(1.18,2.57,vTrato.x+ruido*.54);
      vec3 apoio=vec3(${B.rgb(['b08c62','a76435','537238'][a])});
      chao=mix(chao,apoio*(.78+.42*meio+.19*grao),uso*.71);
      chao=mix(chao,vec3(.22,.127,.064),1.-smoothstep(-1.34,-.45,vR.y));
      float umido=smoothstep(.62,.83,lote*.6+meio*.38+grao*.1)*(1.-borda)*(1.-pedra.y);
      diffuseColor.rgb=mix(chao,rocha,smoothstep(.34,.81,vVia.w))*(.78+.47*grao-.19*umido);
    `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.91-.55*umido;');
  };
  return m;
}

// Os talhões têm cota própria fora da área de combate. A primeira travessia
// orienta o canal nas duas variantes da planta, inclusive no percurso espelhado.
class Planicie {
  constructor(P){
    this.P=P;this.a=P.andar;this.S=new B.Sorte(P.semente*19+P.andar+7);
    this.lotes=[];this.pontes=new Map();
    this.agua=min(...P.salas.map(s=>s.y))-1.36;
    this.x0=min(...P.salas.map(s=>s.cx)); this.x1=max(...P.salas.map(s=>s.cx));
    this.z0=min(...P.salas.map(s=>s.cz)); this.z1=max(...P.salas.map(s=>s.cz));
    const c=P.corr[0];
    this.norte=abs(c.dx)<.6;
    this.eixo=this.norte?(c.az+P.salas[1].cz)/2:(c.ax+P.salas[1].cx)/2;
    this.canal();
    this.marcos();
    for(const s of P.salas)this.bairro(s);
    this.servicos=new Map();this.setores();
    this.terreno();
  }
  distRio(x,z){
    const [v,u]=this.norte?[z,x]:[x,z];
    return v-this.eixo-1.81*sin(u*.074)-.73*cos(u*.148-.8);
  }
  canal(){
    for(const c of this.P.corr){
      const v=this.norte?c.dz:c.dx;
      if(abs(v)<.71)continue;
      let t=(c.sa+c.sb)*.5;
      for(let i=0;i<5;i++)t-=this.distRio(...ponto(c,t))/v;
      if(t<c.sa||t>c.sb)continue;
      this.pontes.set(c,[max(c.sa+1.24,t-12.4),min(c.sb-1.24,t+12.4)]);
    }
  }
  livre(x,z,r){
    return abs(this.distRio(x,z))>r+7.4 && this.P.formas.every(f=>geo.sd(f,x,z)>r+2.1) &&
      this.lotes.every(p=>hypot(x-p.x,z-p.z)>p.r+r+.61);
  }
  por(k,s,x,z,r,t,y){
    if(!this.livre(x,z,r))return;
    const p={k,s,x,z,r,t,y};this.lotes.push(p);return p;
  }
  marcos(){
    const c=this.P.corr[0],d=rumo(c),e=this.P.salas[0],p=this.P.salas[1],f=this.P.salas.at(-1),S=this.S;
    const frente=(k,s,r,h,ts,ls)=>{
      for(const t of ts)for(const l of ls){
        const q=this.por(k,s,...ponto(c,t,l),r,d+PI,s.y+h);
        if(q)return q;
      }
    };
    if(!this.a){
      frente('silos',p,8.9,1.25,[c.L-12,c.L,c.L+7,c.L+20],[-24,-29,-35]);
      frente('capela',p,7.88,.88,[c.L+18,c.L+26,c.L+32],[13,21,-15,-27]);
      frente('moinho',e,7.25,1.47,[c.L-15,c.L+7,c.L+29,c.L-19,c.L+21],[25,31,36,43,52]);
      frente('banca',e,3.7,.14,[17.4,20.5,15.9],[9.21,10.33,11.5]);
    }else if(this.a===1){
      frente('moinho',p,7.58,.47,[c.L-13,c.L-8,c.L,c.L+9],[-18,-22,-28,-34]);
      frente('moinho',p,7.55,2.5,[c.L,c.L+25],[24,31,-43]);
      frente('lavoura',e,5.43,.06,[18.66,16.75,21],[-11.87,-13.72,-15.33]);
      frente('rotacao',e,6.36,.33,[20,16,11],[15,17,21]) ||
        frente('rotacao',e,6.36,.33,[15,8,19,3],[25,31,-22,-28,38]);
      frente('lavoura',p,5.52,.41,[c.L-9,c.L+7],[-14,-24,23,30]);
    }else{
      frente('carvalho',p,9.7,1.41,[c.L-9,c.L+5,c.L+14],[-24,25,-31]);
      frente('pomar',p,5.71,.33,[c.L-11,c.L],[14,18,25,31]);
      const u=this.P.corr.at(-1);
      const [x,z]=ponto(u,u.L+f.R+16.42);
      this.por('santuario',f,x,z,13.35,rumo(u)+PI,f.y+.52);
    }
// Ladeira e casas do outro lado do mercado, vistas por entre os
    // moinhos. As fachadas seguem a direção de chegada, fora dos campos.
    if(this.a<2){
      frente('aldeia',p,8.32,2.64,[c.L+23,c.L+34,c.L+41],[-45,-57,-68]);
      frente('aldeia',p,8.32,3.42,[c.L+35,c.L+51,c.L+64],[33,47,58]);
      if(this.a===1)frente('moinho',p,7.62,3.06,[c.L+17,c.L+22],[-56,-64]);
    }
  }
  bairro(s){
    const a=this.a,c=this.P.corr.find(q=>q.b===s.id)||this.P.corr[0],d=rumo(c);
    // Cada lote se orienta para o seu acesso. A segunda posição só é
    // utilizada se o rio, uma porta ou outro lote impedir a primeira.
    const por=(k,r,ang,h=.14,recuo=2.92)=>{
      const reservas=['leilao','notaria','silos'].includes(k)?[0,3.35,7.91,12.54,16.42]:[0,3.35,7.91];
      for(const v of reservas)for(const o of ang){
        const l=s.R+r+recuo+v,t=d+o;
        const p=this.por(k,s,s.cx+sin(t)*l,s.cz+cos(t)*l,r,t+PI,s.y+h);
        if(p)return p;
      }
    };
    const feira=s.tipo==='patio',posto=s.tipo==='guarnicao',abrigo=s.tipo==='santuario';
    const deposito=s.tipo==='tesouro',saida=s.tipo==='escada';
    if(!a){
      if(!s.id){
        if(!this.lotes.some(p=>p.k==='banca'))por('banca',3.7,[.82,1.34,1.65,-.83,-1.76],.14);
        por('oficina',6.37,[-1.18,-1.62,-1.84]);
        por('casa',5.73,[1.51,1.92,2.14],.25);
        por('pomar',6.4,[2.44,2.82,-2.53]);
      }else if(feira){
        por('leilao',6.46,[.68,-.63,-1.06,1.44,-1.95,.95,1.94,-2.37,2.32,-1.43,.34,-.32]);
        por('notaria',6.39,[-.93,-1.36,1.17,1.95,-2.42,.68,2.33,-1.86,1.5,.36,-.34],.31);
        por('parreira',5.01,[2.31,-2.13,1.32,-.37]);
      }else if(posto){
        const primeiro=s===this.P.salas.find(g=>g.tipo==='guarnicao');
        por(primeiro?'quartel':'ronda',6.46,[.48,-.52,.9,-1.14,.085,1.58,-1.61],.22);
        por(primeiro?'aldeia':'oficina',primeiro?8.32:6.37,[-.88,-1.55,1.36,2.09],.36);
        por('pomar',6.41,[1.44,1.93,-1.77]);
      }else if(abrigo){
        por('parreira',5.01,[-.81,.82,1.44,-1.72]);
        por('casa',5.73,[1.27,1.91,-1.61],.25);
        por('pomar',6.42,[-1.61,-2.07,2.39]);
      }else if(deposito){
        por('silos',8.93,[-.59,.77,1.32,-1.27],.49);
        por('carroca',5.16,[1.12,.14,-.82,1.71]);
      }else if(saida){
        por('aldeia',8.32,[-.74,-1.26],.3);
        por('parreira',5.01,[1.06,1.56]);
      }
    }else if(a===1){
      if(!s.id){
        por('salgueiro',4.71,[-1.56,-1.98]);
        por('lavoura',5.55,[1.48,1.99]);
      }else if(posto){
        const primeiro=s===this.P.salas.find(g=>g.tipo==='guarnicao');
        por(primeiro?'ronda':'quartel',6.46,[-.52,.52,-.96,.97,1.46,-1.68],.31);
        por(primeiro?'moinho':'carroca',primeiro?7.59:5.16,[1.13,1.77,-1.07],primeiro?1.44:.17);
      }else if(abrigo){
        por('pomar',6.41,[.81,1.37,-.84]);
        por('parreira',5.1,[-1.13,-1.75,1.88]);
      }else if(deposito){
        por('silos',8.9,[.65,-.82,1.24],.47);
        por('carroca',5.16,[-.83,-1.49,.2]);
      }else if(saida){
        por('moinho',7.53,[.83,-.83,1.59],.97);
        por('pomar',6.42,[-1.07,-1.62,1.92]);
      }else if(feira)por('carroca',5.16,[.89,-.98,1.46,-2.019]);
      // Talhões contínuos, em paralelo à via de escoamento.
      if(s.id)for(const b of lados){
        const p=por('lavoura',5.52,[b*1.54,b*1.95,b*2.29,b*.95],.09);
        if(p){
          p.t=d+PI;
          for(const u of [-1,1])this.por('lavoura',s,p.x+c.dx*u*11.81,p.z+c.dz*u*11.81,5.52,d+PI,p.y);
        }
      }
    }else{
      if(!s.id){
        por('pomar',6.42,[-1.14,-1.62]);
        por('salgueiro',4.23,[1.22,1.77]);
      }else if(feira){
        por('nascente',6.14,[.85,-.83,-1.17,1.77,-2.32]);
        por('salgueiro',4.53,[-1.39,1.58,-2.21]);
      }else if(posto){
        por('vigia',5.87,[-.56,.76,1.16,-1.42,.06],.21);
        por('carvalho',9.71,[1.29,-1.27,1.89]);
      }else if(abrigo){
        por('pomar',6.42,[1.31,-1.52]);
        por('carvalho',9.71,[-.87,.88,-1.75],.09);
      }
      if(!s.saida&&s.tipo!=='arena')por('salgueiro',4.54,[-2.26,1.92,-1.64]);
    }
  }
  // O solo acompanha a rotina de cada setor. Os jarros e barris da
  // planta continuam no mesmo lugar, ligados à área de estocagem.
  setores(){
    for(const s of this.P.salas){
      const solidos=s.props.filter(p=>!p.solto&&!p.luz&&p.t!=='lago'&&p.t!=='vazio');
      const Itens=[...s.quebra,...solidos];
      const pares=[];
      for(const p of Itens){
        let d=8.69,q;
        for(const o of Itens){
          if(o===p)continue;
          const l=hypot(o.x-p.x,o.z-p.z);
          if(l<d){q=o;d=l;}
        }
        if(pares.some(g=>g.p===q&&g.q===p))continue;
        const u=q?q.x-p.x:0,v=q?q.z-p.z:0;
        pares.push({p,q,u,v,k:1/(u*u+v*v||1)});
      }
      this.servicos.set(s,pares);
    }
  }
  rua(p,x,z){
    if(['salgueiro','pomar','carvalho','lavoura'].includes(p.k))return 99;
    const c=cos(p.t),s=sin(p.t),dx=x-p.x,dz=z-p.z,u=dx*s+dz*c;
    const l=min(32,max(p.r+7.11,(p.s.cx-p.x)*s+(p.s.cz-p.z)*c-p.s.R*.59));
    return max(-u,u-l,abs(dx*c-dz*s)-(p.k==='santuario'?3.46:p.k==='silos'?2.18:1.44));
  }
  passagem(x,z,r){
    return this.lotes.some(p=>this.rua(p,x,z)<r);
  }
  amostra(x,z) {
    let d=1e4, y=0, via=99, centro=1e4, raio=0,praca;
    for(const s of this.P.salas){
      const l=geo.sd(s.f,x,z),r=hypot(x-s.cx,z-s.cz);
      if(l<d){d=l;y=s.y;}
      if(r<centro){
        centro=r;praca=s;
        raio=s.R*(s.id===0?.47:s.tipo==='arena'?.86:.64);
      }
    }
    const sala=d;
    for(const c of this.P.corr){
      const dx=x-c.ax,dz=z-c.az,t=dx*c.dx+dz*c.dz,u=abs(dx*c.dz-dz*c.dx);
      const l=max(-t,t-c.L,u-c.meia);
      via=min(via,max(c.a===0?-t-22:-t,t-c.L,u-c.meia+.33));
      if(t<c.sa-.6||t>c.sb+.6||l>d)continue;
      d=l;y=cota(c,t);
    }

    const ruido=sin(.15*x-.09*z)+cos(.24*z+.13*x)+.45*sin(.46*x+.16*z);
    const onda=sin(x*.061)*cos(z*.088)+.69*sin((x+z)*.048);
    const h=degrau(3.3,18,d),longe=degrau(19,79,d+onda*3);
    y=mist(y,1.4+1.23*onda+.32*ruido,h)+longe*(6.65+4.04*onda+1.56*ruido);
    let nivel=y,encaixe=0;
    for(const p of this.lotes){
      const dx=x-p.x,dz=z-p.z;
      if(abs(dx)>34||abs(dz)>34)continue;
      via=min(via,this.rua(p,x,z));
      if(abs(dx)>p.r+7||abs(dz)>p.r+7)continue;
      const l=hypot(dx,dz),apoio=(1-degrau(p.r+.28,p.r+5.12,l))*degrau(2.29,3.34,d);
      if(apoio>encaixe){encaixe=apoio;nivel=p.y;}

    }
    y=mist(y,nivel,encaixe);
    y=mist(y,this.agua-1.38,(1-degrau(4.5,9.24,abs(this.distRio(x,z))))*degrau(2.3,4.65,sala));
    let uso=12;
    if(centro<praca.R+4.7)for(const o of this.servicos.get(praca)){
      const u=x-o.p.x,w=z-o.p.z,t=lim((u*o.u+w*o.v)*o.k,0,1);
      uso=min(uso,hypot(u-t*o.u,w-t*o.v));
    }
    return [y,via,centro,raio,uso,praca.tipo==='guarnicao'?2:praca.tipo==='patio'?1:0,praca.cx,praca.cz];
  }
  terreno() {
    const grade=(p,q)=>{
      const u=[];
      for(let j=floor(p)-32;j<q+33;j+=1.54)u.push(j);
      for(let j=0;j<22;j++){const k=1.54+j*.47;u.unshift(u[0]-k);u.push(u.at(-1)+k);}
      return u;
    };
    const X=this.X=grade(this.x0,this.x1),Z=this.Z=grade(this.z0,this.z1),H=this.H=[];
    const g=new T.BufferGeometry(),p=[],ind=[],v=[],tratos=[],w=X.length;
    for(let j=0;j<Z.length;j++)for(let i=0;i<w;i++){
      const n=H.length,x=X[i],z=Z[j],[y,via,r,l,d,a,cx,cz]=this.amostra(x,z);
      tratos.push(d,a,cx,cz);
      p.push(x,y,z); H.push(y);v.push(via,r,l,0);
      if(i&&j)ind.push(n-w-1,n-1,n,n-w-1,n,n-w);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ind);g.computeVertexNormals();
    for(let j=0;j<H.length;j++)v[j*4+3]=1.7*(1-g.attributes.normal.getY(j));
    g.setAttribute('via',new T.Float32BufferAttribute(v,4));
    g.setAttribute('trato',new T.Float32BufferAttribute(tratos,4));
    this.chao=new T.Mesh(g,solo(this.a));this.chao.receiveShadow=true;
  }
  altura(x,z) {
    // Interpola nos próprios triângulos, inclusive nas encostas.
    const indice=(a,p)=>{
      let i=0,j=a.length-1;
      while(i+1<j){const k=(i+j)>>1;if(a[k]>p)j=k;else i=k;}
      return i;
    };
    const {X,Z,H}=this,i=indice(X,x),j=indice(Z,z),w=X.length,n=i+j*w;
    const u=(x-X[i])/(X[i+1]-X[i]),v=(z-Z[j])/(Z[j+1]-Z[j]);
    return H[n]*(1-max(u,v))+H[n+w+1]*min(u,v)+H[n+(u>v?1:w)]*abs(u-v);
  }
}


function janela(F,x,y,z,d=1) {
  F.em(x,y,z,0,0,0,d);
  bloco(F,viga,0,0,0,1.26,1.61,.16);
  bloco(F,mel,0,.03,.103,.94,1.27,.07,1.85);
  bloco(F,freixo,0,0,.16,.084,1.38,.08);
  bloco(F,freixo,0,.19,.16,1.05,.103,.08);
  bloco(F,viga,0,-.78,.13,1.54,.143,.34);
  F.sai();
}
function porta(F,z) {
  bloco(F,viga,0,1.41,z,1.98,2.89,.22);
  bloco(F,freixo,0,1.29,z+.15,1.56,2.48,.14);
  for(const y of [.36,2.02])bloco(F,ferro,0,y,z+.251,1.56,.11,.08);
  bloco(F,bronze,.52,1.19,z+.29,.14,.23,.12,.2);
  bloco(F,granito,0,-.16,z+.23,2.31,.62,1.16);
}
function telhado(F,w,h,y,d,cor) {
  const a=atan2(h,w);
  for(const b of lados) {
    F.em(b*w/2,y+h/2,0,0,0,-b*a);
    const l=hypot(w,h);
    bloco(F,viga,0,-.152,0,l+.04,.31,d);
    bloco(F,cor,0,.067,0,l,.19,d+.09);
    for(const r of lados)bloco(F,freixo,0,-.06,r*(d*.5+.071),l+.06,.26,.12);
    F.sai();
  }
  bloco(F,cor,0,y+h+.18,0,.48,.35,d+.38);
}


function lampiao(F,h,guia=false){
  bloco(F,viga,0,h*.5-.21,0,.19,h+.19,.19);
  F.cor('887660').lofa([[-.42,.36],[.27,.34],[.43,.22]],8);
  F.cor(ferro).lofa([[h-.35,.16],[h-.13,.39],[h-.06,.4]],6);
  F.cor(guia?'fff5ae':'ffc150',0,3.15).lofa([[h-.06,.24],[h+.46,.29]],6);
  for(const b of lados)bloco(F,viga,b*.26,h+.21,0,.048,.58,.064);
  F.cor(ferro).lofa([[h+.44,.47],[h+.54,.39],[h+.86,.08]],6);
  F.cor(bronze).lofa([[h+.8,.131],[h+.98,.04]],6);
  if(guia){
    bloco(F,verde,0,h-.8,0,.248,.62,.238);
    for(const y of [h-.51,h-1.1])bloco(F,bronze,0,y,0,.27,.081,.27);
  }
}
function espiga(F,x,y,z,e=1){
  F.em(x,y,z,0,0,0,e);
  bloco(F,palha,0,0,0,.065,1.43,.067,.19);
  for(let i=0;i<3;i++)for(const d of lados){
    F.em(d*.14,i*.24-.18,0,0,0,-d*.65);
    bloco(F,'ffcf6f',0,0,0,.13,.48,.082,.28);F.sai();
  }
  F.sai();
}
function casa(F,cor,capela=false){
  const h=capela?6.1:4.27,d=capela?8.33:5.69;
  bloco(F,'92816a',0,-.38,0,6.78,1.62,d+.21);
  bloco(F,'f1dbb4',0,h*.5+.13,0,6.56,h-.26,d);
  F.em(0,h-.11,0).cor('eed9b4').chapa([[-3.32,0],[3.32,0],[0,2.44]],d).sai();
  telhado(F,3.94,2.93,h-.39,d+1.23,cor);
  for(const b of lados){
    for(const x of [-3.22,3.22])bloco(F,viga,x,h*.5,b*d*.5,.22,h+.09,.21);
    bloco(F,viga,0,h-.01,b*d*.5,6.79,.22,.27);
    F.em(3.28*b,0,0,0,b*PI*.5);
    for(const t of [-1,1])janela(F,t*d*.24,2.21,0,.82);
    F.sai();
    janela(F,b*2.16,2.18,d*.5,.81);
    for(const u of lados)bloco(F,verde,b*2.16+u*.63,2.18,d*.5+.11,.21,1.26,.061);
    vara(F,freixo,[b*2.93,h,d*.5+.12],[b*.19,h+2.13,d*.5+.12],.092);
  }
  porta(F,d*.5);
  // O caminho também passa pelos fundos. A cinta acompanha as quatro
  // paredes e os batentes superiores seguram a empena sem cobrir a rua.
  const anterior=F.S;F.S=new B.Sorte(41);
  for(const b of lados){
    bloco(F,freixo,3.283*b,h-.26,0,.164,.21,d+.15);
    F.em(3.28*b,0,0,0,b*PI*.5);
    for(const t of lados){
      const x=t*d*.24;
      for(const o of lados)bloco(F,verde,x+o*.601,2.21,.095,.19,1.19,.086);
      vara(F,freixo,[t*(d*.5-.09),h-1.44,.04],[t*(d*.5-1.32),h-.23,.04],.108);
    }
    if(capela)bloco(F,freixo,0,3.38,.04,d-.21,.16,.17);
    F.sai();
  }
  F.em(0,0,-d*.5,0,PI);
  for(const b of lados){
    janela(F,b*1.79,2.13,0,.84);
    vara(F,freixo,[b*2.93,h,.12],[b*.12,h+2.14,.12],.105);
  }
  bloco(F,viga,0,h+1.14,.086,.19,2.39,.19);F.sai();
  F.S=anterior;
  if(!capela){
    janela(F,0,h+.76,d*.5,.73);
    bloco(F,'a35436',1.84,h+1.85,-1.39,.71,3.25,.77);
    bloco(F,'e4c5a0',1.84,h+3.53,-1.39,.91,.24,1.01);
    return;
  }
  for(const b of lados){
    F.em(b*3.41,0,3.84);
    F.cor(cal).lofa([[-.61,.98],[7.89,.84],[8.12,1.01]],8);
    F.cor(verde).lofa([[8.06,1.14],[10.26,.09]],8);
    F.cor(bronze).lofa([[10.21,.13],[10.77,.06]],6);
    fresta(F,7.27,.87);F.sai();
  }
  F.em(0,4.34,d*.5+.04,PI*.5).cor(verde).lofa([[-.09,1.15],[.12,1.15]],16);
  F.cor('f5cd76',0,.93).lofa([[.12,.96],[.17,.96]],16);F.sai();
  espiga(F,0,4.29,d*.5+.229,1.03);
}
function fresta(F,y,z){
  bloco(F,viga,0,y,z,.52,1.16,.151);
  bloco(F,'ffc57a',0,y,z+.1,.33,.91,.08,1.79);
}
function silo(F,h){
  F.cor('8e8273').lofa([[-.91,2.23],[.57,2.21],[.73,2.1]],14);
  F.cor(cal).lofa([[.69,2.1],[h,2.05]],14);
  F.cor(viga).lofa([[h-.21,2.11],[h,2.37],[h+.13,2.28]],14);
  F.cor('eed19a').lofa([[h+.11,2.41],[h+2.47,.74],[h+3.61,.07]],14);
  F.cor(bronze).lofa([[h+3.41,.17],[h+3.99,.036]],6);
  aro(F,freixo,0,h-1.99,0,2.09,.071,0,14);
  for(let i=0;i<7;i++){
    const t=i*TAU/7;
    F.em(0,0,0,0,t);fresta(F,h-1.07,2.06);F.sai();
  }
  porta(F,2.06);
  bloco(F,verde,0,4.25,2.07,1.19,1.85,.16);
  espiga(F,0,4.21,2.167,.93);
}
function moinho(cen,F,p){
  F.cor('8a755b').lofa([[-1,3.18],[.58,3.16],[.82,2.94]],12);
  F.cor('f2d8a9').lofa([[.79,2.95],[7.83,2.25],[8.67,2.29]],12);
  F.cor(viga).lofa([[8.28,2.38],[8.65,2.75],[8.81,2.72]],12);
  F.cor(tijolo).lofa([[8.78,2.94],[9.93,2.13],[11.28,.14]],12);
  F.cor(bronze).lofa([[11.17,.15],[11.89,.061]],8);
  for(const b of lados){
    F.em(0,0,0,0,b*1.14);fresta(F,4.12,2.61);
    fresta(F,7,2.36);F.sai();
  }
  aro(F,viga,0,3.23,0,2.73,.081,0,12);
  porta(F,2.93);
  // Motor de pás preso ao eixo. O plano das velas passa à frente da parede e do beiral.
  vara(F,viga,[0,7.68,1.96],[0,7.68,3.99],.33,0,9);
  const A=new Forma(31);
  for(let i=0;i<4;i++){
    A.em(0,0,0,0,0,i*PI*.5);
    bloco(A,viga,0,3.39,0,.21,6.68,.23);
    bloco(A,cal,.71,4.16,0,1.31,4.77,.069);
    bloco(A,'ae4832',.72,6.17,.044,1.17,.48,.027);
    for(let j=0;j<6;j++)bloco(A,freixo,.71,1.79+j*.97,.066,1.43,.081,.11);
    bloco(A,viga,1.4,4.2,0,.093,4.91,.14);
    A.sai();
  }
  A.em(0,0,0,PI*.5).cor(bronze).lofa([[-.27,.47],[.38,.43],[.54,.29]],8).sai();
  const m=new T.Mesh(A.geo(),cen.materialFundo);
  m.position.set(p.x+sin(p.t)*3.72,p.y+7.68,p.z+cos(p.t)*3.72);
  m.rotation.order='YXZ';m.rotation.y=p.t;m.castShadow=m.receiveShadow=true;
  cen.g.add(m);cen.movimentos.push(t=>m.rotation.z=t*.31+p.x*.47);
}
function banca(F){
  const cor=F.S.um([tijolo,verde,'d78b22']);
  for(const b of lados)for(const q of lados)bloco(F,viga,b*2.11,1.39,q*1.18,.16,3.48,.16);
  for(let i=-4;i<=4;i++){
    const c=i%2?cor:cal;
    for(const b of lados){
      F.em(i*.55,3.21,b*.78,b*.31,0);
      bloco(F,c,0,0,0,.552,.12,1.71);F.sai();
      bloco(F,c,i*.55,2.79,b*1.54,.548,.37,.083);
    }
  }
  bloco(F,freixo,0,.49,.74,4.21,1.1,.94);
  for(let i=0;i<3;i++){
    const x=(i-1)*1.32;
    bloco(F,viga,x,1.08,.74,1.27,.13,.93);
    for(let j=0;j<6;j++)massa(F,['d34923','e0ac31','93a82a'][i],x+j%3*.38-.38,1.27,.54+.39*floor(j/3),.21,.2,5);
  }
}


function fita(F,x,y,z,t,l,cor){
  F.em(x,y,z,0,t);
  const linha=[];
  for(let j=0;j<=5;j++){
    const v=j*.2;
    linha.push([.35*sin(5*v),-l*v,.83*v*v]);
    if(!j)continue;
    const u=linha[j-1],q=linha[j],w=.118;
    F.cor(cor,.08,.28);
    const a=[u[0]-w,u[1],u[2]],b=[u[0]+w,u[1],u[2]],c=[q[0]+w,q[1],q[2]],d=[q[0]-w,q[1],q[2]];
    F.quad(a,b,c,d);F.quad(d,c,b,a);
  }
  F.sai();
}
function salgueiro(F,a){
  const cor=a===2?'174a4a':'4b782e';
  F.cor('603c2c').curva([[0,-.71,0],[0,1.68,0],[.23,3.75,.15],[-.16,5.55,0]],[.61,.36,.38,.25],6);
  massa(F,cor,0,5.46,0,2.61,1.73);
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,j*TAU/8);
    const h=F.S.entre(2.36,3.85);
    vara(F,viga,[0,3.32,0],[1.68,4.71,0],.16);
    F.cor(a===2?F.S.um(['2d8471','29726c','33887b']):F.S.um(relva))
      .lofa([[h,.17,.29,2.47],[h+.89,.52,.98,2.23],[5.23,.84,1.01,1.87],[6.17,.43,.63,1.36]],5);
    F.sai();
  }
}
function pomar(F){
  F.cor('613728').lofa([[-.67,.53],[1.42,.32],[3.6,.28]],6);
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,i*1.57);
    vara(F,viga,[0,1.49,0],[1.31,3.27,0],.16);
    massa(F,F.S.um(relva),1.14,3.39,0,1.71,1.73);
    for(const s of lados) {
      vara(F,viga,[1.42,3.25,0],[2.39,2.74,s*.49],.041);
      massa(F,F.S.um(['ff8b2d','d74128','ea6226']),2.42,2.63,s*.49,.24,.25,5);
    }
    F.sai();
  }
}
function carvalho(F,principal){
  const lenha='64372b';
  F.cor(lenha).lofa([[-.63,2.57],[1.21,1.77],[4.81,1.32,1.47,.53],[7.65,1.38,1.28,-.36],[11.25,.76]],11);
  for(let j=0;j<9;j++){
    F.em(0,0,0,0,j*TAU/9);
    F.cor(j%2?lenha:'82462f').curva([[.15,4.79,0],[1.03,2.63,.18],[2.08,.56,0],[3.68,.03,.21]],[.44,.56,.43,.19],6);
    const h=8.73+1.54*(j%3),r=6.64-(j%3)*.71;
    F.cor(lenha).curva([[0,5.4,0],[1.76,7.4,0],[3.19,h-.97,.59],[r,h,0]],[.9,.73,.57,.27],7);
    F.cor(lenha).curva([[3.19,h-.97,.59],[3.82,h+1.37,.9],[4.99,h+2.3,.77]],[.49,.36,.13],6);
    massa(F,F.S.um(['245c46','246452','286950']),r,h+1.1,0,3.15,2.29,7);
    massa(F,F.S.um(['4a8863','69a560','8ca750']),r-.83,h+2.79,.05,3.54,1.92,7);
    const tonos=['ffd26e','eb6141','94dfbc','f0aa45'];
    for(let a=0;a<(principal?3:2);a++){
      const u=(a+1)*.24,x=mist(3.19,r,u),y=mist(h-.97,h,u),z=mist(.59,0,u);
      fita(F,x,y,z,0,2.43+.85*(j%3)+a*.53,tonos[(j+a)%4]);
    }
    F.sai();
  }
  massa(F,'4c8b50',0,12.23,0,6.1,3.11,8);
  massa(F,'82ae52',-.72,14.55,0,4.63,1.83,8);
  if(!principal)return;
  // A fonte contorna as raízes e o chão se eleva em ilhota junto ao tronco.
  F.cor(granito).lofa([[-.72,7.56],[.35,7.56]],36);
  F.cor('2c958d',.38,.36).lofa([[.35,7.37],[.46,7.37]],36);
  F.cor('385d40').lofa([[.42,3.54],[.69,2.97]],24);
  for(let j=0;j<36;j++){
    F.em(0,0,0,0,j*TAU/36);
    bloco(F,'cbba91',0,.45,7.52,1.253,.37,.53);
    if(j%3===0){
      bloco(F,verde,0,.93,7.52,.61,.85,.63);
      bloco(F,bronze,0,1.39,7.52,.72,.12,.71,.34);
      bloco(F,'ffdd84',0,1.69,7.52,.42,.49,.42,3.17);
      bloco(F,ferro,0,1.99,7.52,.66,.14,.66);
    }else if(j%4===1){
      F.em(.44,.47,5.96).cor('77af6c').lofa([[-.04,.46],[.018,.45]],8).sai();
      massa(F,'fce5ae',.44,.53,5.96,.16,.1,5);
    }
    F.sai();
  }
  for(const r of [4.61,5.18,6.72])aro(F,'9eedd6',0,.469,0,r,.025,.41,36);
}
function espantalho(F){
  bloco(F,freixo,0,1.23,0,.18,3.14,.19);
  F.cor('aa6634').lofa([[.8,.47],[1.12,.32],[1.65,.43],[1.77,.24]],7);
  bloco(F,viga,0,1.53,0,2.51,.15,.15);
  for(const d of lados){
    bloco(F,'d98a44',d*.64,1.51,0,.68,.32,.41);
    for(let j=-1;j<2;j++)vara(F,palha,[d*.82,1.51,0],[d*1.27,1.49+j*.11,.06],.064);
  }
  massa(F,'e7b565',0,2.04,0,.4,.43,7);
  for(const d of lados)bloco(F,viga,d*.146,2.07,.34,.079,.092,.09);
  F.cor('a52827').lofa([[1.61,.29],[1.78,.38]],7);
  fita(F,.17,1.67,.26,.44,.65,'b52628');
  F.cor('653123').lofa([[2.31,.68],[2.39,.68],[2.42,.44],[2.81,.36]],9);
  aro(F,bronze,0,2.49,0,.441,.058,.21,9);
}
function trigo(F,x,y,z,n=8){
  for(let j=0;j<n;j++){
    const dx=x+F.S.entre(-.43,.43),dz=z+F.S.entre(-.37,.37),h=y+F.S.entre(.57,1.22);
    const p=[dx,y-.17,dz],q=[dx+.09,h,dz],r=[dx-.15,h-.45,dz-.13];
    F.cor(F.S.um(['cda23e','d7942c','e8bd56'])).tri(p,[dx+.036,y-.17,dz+.032],q);
    F.tri(q,[dx+.036,y-.17,dz+.032],p);
    const a=[dx-.03,h-.15,dz],b=[dx+.17,h-.21,dz],c=[dx+.19,h+.24,dz+.01];
    F.cor(F.S.um(['f3ba46','ffe192','df9638']),0,.07).tri(a,b,c);F.tri(c,b,a);
    F.cor('b4a141').tri(p,r,[dx+.06,h-.31,dz+.02]);F.tri(q,[dx-.04,h-.14,dz+.13],p);
  }
}
function plantio(F){
  for(let i=-3;i<=3;i++){
    bloco(F,'98613d',i,-.17,0,.81,.55,6.9);
    for(let j=-4;j<=4;j++)trigo(F,i,.1,j*.77,7);
  }
}
function feixe(F){
  F.cor('c88935').lofa([[-.14,.73],[.23,.68],[.85,.39],[1.36,.62],[1.54,.28]],9);
  for(let i=0;i<12;i++){
    const x=sin(i*PI/6),z=cos(i*PI/6),h=1.43+.17*sin(i*5);
    const meio=[x*.413,.85,z*.413],cor=i%3?'e9ae4a':'ffdf83';
    vara(F,cor,[x*.676,-.13,z*.676],meio,.071);
    vara(F,cor,meio,[x*.66,h,z*.66],.091);
  }
  aro(F,viga,0,.78,0,.471,.063,0,12);
  aro(F,freixo,0,.9,0,.47,.048,0,12);
}
// A roda e o eixo compartilham o mesmo centro. Aro de ferro, cubo,
// oito raios e duas longarinas deixam a oficina legível de perfil.
function rodaCarroca(F,x,y,z){
  F.em(x,y,z,PI/2);
  aro(F,ferro,0,0,0,.895,.082,0,18);
  aro(F,freixo,0,0,0,.798,.094,0,18);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    vara(F,palha,[0,0,0],[sin(a)*.81,0,cos(a)*.81],.055);
  }
  F.cor(viga).lofa([[-.17,.174],[.17,.174]],8);
  F.cor(bronze).lofa([[.156,.124],[.197,.124]],8);
  F.sai();
}
function carroca(F,coberta){
  for(const d of lados){
    const x=d*1.48;
    vara(F,viga,[x,.926,-1.29],[x,.926,1.29],.126,0,8);
    for(const b of lados){
      rodaCarroca(F,x,.926,b*1.21);
      bloco(F,viga,x,1.58,b*.939,.148,1.34,.159);
      bloco(F,freixo,0,1.59+.244*b,d*.97,4.21,.23,.089);
    }
    bloco(F,viga,0,1.11,d*.69,4.32,.259,.221);
    vara(F,freixo,[-1.82,1.08,d*.61],[-3.98,.022,d*.51],.076);
    bloco(F,freixo,d*2.05,1.67,0,.141,.77,2.03);
  }
  bloco(F,'99603e',0,1.249,0,4.26,.173,2.05);
  for(let i=-1;i<=1;i++){
    F.em(i*1.14,1.335,0,0,0,0,.762);
    if(coberta)feixe(F);else cesto(F,i>0?'a3c34d':'e47a32',1);
    F.sai();
  }
  if(!coberta)return;
  for(const x of [-1.79,0,1.79]){
    const pts=[];
    for(let i=0;i<=8;i++)pts.push([x,2.03+1.21*sin(i*PI/8),cos(i*PI/8)*1.032]);
    F.cor(viga).curva(pts,.067,5);
  }
  const pt=(x,j)=>[x,2.03+1.26*sin(j*PI/8),cos(j*PI/8)*1.081];
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=-1.92+.64*j;
    const a=[pt(x,i),pt(x+.64,i),pt(x+.64,i+1),pt(x,i+1)];
    F.cor(j===1||j===4?'bd6a35':'eee1b5').quad(...a);F.quad(...a.reverse());
  }
}
function cesto(F,c,e){
  F.em(0,0,0,0,0,0,e);
  F.cor('b07d40').lofa([[-.115,.31],[.13,.37],[.64,.469]],10);
  for(const y of [.154,.48,.66])aro(F,y>.6?palha:viga,0,y,0,.34+.212*y,.038,0,10);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    massa(F,c,.26*sin(a),.718,.26*cos(a),.153,.155,6);
  }
  massa(F,c,0,.81,0,.174,.19,6);F.sai();
}
function oficina(F){
  for(const b of lados){
    for(const z of [-2.55,1.9]){
      bloco(F,viga,b*3.71,1.8,z,.27,4.47,.32);
      vara(F,freixo,[b*3.71,2.73,z],[b*2.38,4.28,z],.121);
      bloco(F,granito,b*3.71,.164,z,.51,.78,.53);
    }
    bloco(F,viga,0,4.19,b<0?-2.55:1.9,7.91,.24,.27);
  }
  bloco(F,'b27243',0,1.82,-2.59,7.61,4.06,.23);
  for(let j=-1;j<=1;j++)rodaCarroca(F,j*2.12,2.33,-2.399);
  F.em(0,0,-.28);telhado(F,4.21,1.87,4.13,5.58,'994433');F.sai();
  F.em(.57,0,.82,0,-.17);carroca(F,false);F.sai();
}
function parreira(F){
  for(const b of lados){
    for(const z of [-2.07,2.07])bloco(F,viga,b*2.36,1.72,z,.211,4.33,.23);
    bloco(F,viga,b*2.36,3.75,0,.27,.25,5.04);
    bloco(F,freixo,b*1.97,.62,0,.74,.21,3.92);
    for(const z of [-1.64,1.64])bloco(F,viga,b*1.97,.13,z,.33,1.03,.43);
  }
  for(let i=-2;i<=2;i++){
    const z=i*1.12;
    bloco(F,freixo,0,3.87,z,5.77,.19,.217);
    for(let j=-2;j<=2;j++){
      massa(F,relva[(j*i+5)%4],j*1.16,4.09,z,.965,.63);
      if((j-i)%3)continue;
      vara(F,'496432',[j*1.16,3.85,z],[j*1.16,3.37,z],.047);
      for(let b=0;b<3;b++)massa(F,'773d6c',j*1.16+.119*cos(b*2),3.52-b*.159,z+.11*sin(b*2),.152,.14,5);
    }
  }
}
function leilao(F){
  bloco(F,granito,0,.04,0,9.61,.77,5.2);
  for(let i=-6;i<=6;i++)bloco(F,freixo,i*.728,.49,0,.699,.193,5.4);
  for(const b of lados){
    bloco(F,viga,b*4.62,1.02,.11,.19,1.65,5.12);
    F.em(b*2.71,.58,-.11,0,0,0,.701);banca(F);F.sai();
  }
  bloco(F,viga,0,1.09,.98,1.62,1.21,.86);
  bloco(F,verde,0,1.14,1.45,1.27,.96,.11);
  espiga(F,0,1.09,1.514,.56);
  bloco(F,freixo,0,1.77,.98,1.93,.21,1.04);
  bloco(F,viga,0,3.16,-1.58,.312,5.75,.33);
  bloco(F,freixo,0,5.78,-1.58,3.37,.238,.37);
  for(const b of lados){
    const x=b*1.05;
    vara(F,bronze,[x,5.84,-1.58],[x,5.34,-1.58],.038);
    F.em(x,5.39,-1.58).cor(bronze,.5).lofa([[-.71,.442],[-.54,.31],[-.16,.27],[0,.087]],9).sai();
    F.em(x,4.69,-1.58).cor(ferro).bola(.11,.181,.11,6,4).sai();
  }
  for(let i=0;i<2;i++)bloco(F,granito,0,.33-i*.192,2.923+i*.451,2.46,.246,.46);
}
function ronda(F,quartel,bosque){
  if(quartel){
    casa(F,'36676b');
    // Mirante do destacamento apoiado sobre a caixa da casa.
    F.em(-1.33,0,-.74);
    bloco(F,cal,0,5.85,0,2.47,5.79,2.62);
    bloco(F,viga,0,7.11,0,2.66,.29,2.81);
    for(const d of lados){
      bloco(F,viga,d*1.18,7.66,1.32,.19,2.25,.197);
      if(d===1)fresta(F,7.98,1.32);
      F.em(0,0,0,0,d*PI/2);fresta(F,7.98,1.239);F.sai();
    }
    bloco(F,freixo,0,8.75,0,2.81,.22,2.91);
    F.em(0,8.83,0,0,PI/4).cor('265366').lofa([[-.07,2.383],[1.67,.86],[2.21,.23]],4).sai();
    vara(F,viga,[0,10.61,0],[0,12.91,0],.065);
    F.cor('225474');
    const p=[[0,12.81,0],[1.91,12.51,.31],[1.71,11.69,.37],[0,11.85,0]];
    F.quad(...p);F.quad(...p.reverse());F.sai();
    for(const b of lados){
      bloco(F,viga,b*2.91,2.18,4.15,.21,4.97,.223);
      vara(F,freixo,[b*2.91,3.25,4.15],[b*1.94,4.41,4.15],.074);
      bloco(F,'225474',b*2.91,2.89,4.282,.92,2.36,.114);
      espiga(F,b*2.91,3.03,4.352,.73);
    }
    F.em(0,4.46,3.75,.243);bloco(F,verde,0,0,0,6.66,.23,2.08);F.sai();
    return;
  }
  for(const b of lados){
    const x=b*2.79;
    for(const z of [-1.93,1.93]){
      bloco(F,bosque?'536c65':viga,x,2.52,z,.313,6.14,.312);
      bloco(F,granito,x,.35,z,.698,1.52,.69);
      vara(F,freixo,[x,2.32,z],[-x,5.4,z],.109);
    }
    bloco(F,viga,x,5.39,0,.234,.29,4.2);
    bloco(F,viga,x,4.14,0,.22,.22,4.2);
    F.em(x,0,2.91);lampiao(F,1.82,true);F.sai();
    bloco(F,viga,0,5.48,b*2,5.96,.24,.273);
    if(bosque){
      massa(F,'385946',x,1.26,b*.87,1.13,1.86);
      fita(F,x,5.43,2.18,b*.17,2.71,b>0?'de8848':'ffe086');
    }
  }
  bloco(F,freixo,0,3.02,0,6.11,.31,4.28);
  telhado(F,3.53,2.09,5.45,5.19,bosque?'477b65':'36566b');
  // Deixa o desembarque da escada livre entre os dois pequenos guarda-corpos.
  for(const b of lados){
    bloco(F,viga,b*.842,3.724,1.952,.146,1.186,.183);
    bloco(F,freixo,b*1.824,4.276,1.951,2.127,.143,.239);
  }
  bloco(F,bosque?verde:'245977',1.757,3.61,2.111,1.51,1.941,.128);
  espiga(F,1.757,3.73,2.191,.974);
  for(const x of [-.35,.35])vara(F,viga,[x,-.14,3.41],[x,3.16,2.14],.072);
  for(let i=0;i<8;i++){
    const y=.21+.37*i;
    bloco(F,freixo,0,y,3.364-y*.385,.817,.106,.146);
  }
  if(bosque){
    for(let i=-2;i<=2;i++)massa(F,'397663',i*1.31,6.17+.72*(2-abs(i)),.73,.99,.798);
  }
}
function nascente(F){
  F.cor('677b77').lofa([[-.57,4.13],[.291,4.1],[.57,3.76]],22);
  F.cor('478ea5',.36,.39).lofa([[.54,3.56],[.635,3.533]],22);
  aro(F,'a4a881',0,.59,0,3.759,.184,.04,22);
  for(const x of [-2.06,0,2.06]){
    const h=x?2.76:4.27;
    F.em(x,.61,-1.411).cor('667c72').lofa([[-.28,1.312],[h*.56,.938],[h,.711]],7);
    massa(F,'3c724c',0,h+.11,0,.94,.51);F.sai();
    const u=h*.66;
    F.cor('83edef',.27,.92).curva([[x,u,-1.16],[x,u,-.28],[x,u-.46,.09],[x,.61,.41]],.129,8);
    aro(F,'99eee8',x,.661,.41,.32,.031,.51,14);
  }
}
function debulha(F){
  // Peneira e caixas a uma distância de braço da tábua do carro.
  for(const d of lados){
    F.em(d*1.611,-.021,2.448);
    for(const x of lados)for(const z of lados)
      bloco(F,viga,x*1.08,.39,z*.411,.107,1.01,.103);
    bloco(F,freixo,0,.836,0,2.41,.13,1.129);
    for(const z of lados)bloco(F,viga,0,.942,z*.514,2.41,.24,.093);
    for(const x of lados)bloco(F,viga,x*1.15,.935,0,.108,.214,.97);
    for(const x of [-.69,0,.69])massa(F,d<0?palha:'bb8140',x,.926,0,.453,.241,6);
    F.sai();
  }
}
function construcoes(cen,F,s){
  const v=cen.vale;
  for(const p of v.lotes){
    if(s!==p.s)continue;
    F.em(p.x,p.y,p.z,0,p.t);
    switch(p.k){
      case 'silos':
        for(const [x,z,h] of [[0,1.55,9.46],[5.22,.19,7.44],[-5.22,.19,7.44],[2.62,-3.69,8.58],[-2.62,-3.69,8.58]]){
          F.em(x,0,z);silo(F,h);F.sai();
        }
        break;
      case 'leilao':leilao(F);break;
      case 'notaria':
        casa(F,'9c3835');
        for(const b of lados){
          bloco(F,viga,b*2.85,1.84,4.062,.172,4.21,.174);
          bloco(F,'a46132',b*2.85,2.25,4.211,.85,1.27,.149);
          espiga(F,b*2.85,2.28,4.297,.71);
        }
        F.em(0,3.88,3.63,.211);bloco(F,verde,0,0,0,6.46,.21,2.04);F.sai();
        break;
      case 'oficina':oficina(F);break;
      case 'carroca':carroca(F,true);if(s.tipo==='tesouro')debulha(F);break;
      case 'parreira':parreira(F);break;
      case 'vigia':case 'quartel':case 'ronda':ronda(F,p.k==='quartel',p.k==='vigia');break;
      case 'nascente':nascente(F);break;
      case 'capela':casa(F,tijolo,true);break;
      case 'rotacao':casa(F,verde);break;
      case 'moinho':moinho(cen,F,p);break;
      case 'banca':banca(F);break;
      case 'lavoura':
        plantio(F);
        if(!s.id){
          F.em(1.52,0,1.37,0,-.26,0,1.19);espantalho(F);F.sai();
          bloco(F,viga,-2.22,.65,3.03,.152,1.85,.16);
          bloco(F,'4d8061',-2.22,1.38,3.15,1.27,1.07,.14);
          espiga(F,-2.22,1.38,3.231,.61);
        }
        break;
      case 'pomar':
        for(const d of lados){F.em(d*2.52,0,d*1.34);pomar(F);F.sai();}
        break;
      case 'salgueiro':salgueiro(F,v.a);break;
      case 'carvalho':carvalho(F,false);break;
      case 'santuario':carvalho(F,true);break;
      case 'aldeia':
        for(const b of lados){F.em(b*3.35,0,b,0,0,0,.74);casa(F,telhas[b+1]);F.sai();}
        break;
      default:casa(F,F.S.um(telhas));
    }
    F.sai();
  }
}


function ambiente(cen){
  const v=cen.vale,{a,x0,x1,z0,z1,S,P}=v,F=new Forma(P.semente+472);
  // Juncos marcando o nível da água. O pé acompanha a malha na curva do talude.
  const ini=v.norte?x0:z0,fim=v.norte?x1:z1;
  for(let u=ini-44;u<fim+44;u+=1.52)for(const d of lados) {
    if(F.S.n()>.69)continue;
    const w=v.eixo+1.81*sin(u*.074)+.73*cos(u*.148-.8);
    const pt=t=>v.norte?[u,w+d*t]:[w+d*t,u];
    let t=3.12;
    while(t<8.7&&v.altura(...pt(t))<v.agua-.18)t+=.18;
    const [x,z]=pt(t);
    if(t<4.1||t>8.62||P.corr.some(c=>geo.sd(c.f,x,z)<2.25))continue;
    if(F.S.n()<.42)massa(F,'837456',x,v.altura(x,z)-.14,z,.77,.51);
    for(let j=0;j<8;j++){
      const X=x+F.S.entre(-.62,.62),Z=z+F.S.entre(-.48,.48),y=v.altura(X,Z);
      if(y>v.agua+.36||y<v.agua-.49)continue;
      const h=F.S.entre(.45,1.14);
      const p=[X-.064,y-.24,Z],q=[X+.074,y-.24,Z+.08],r=[X+.19,y+h,Z+d*.11];
      F.cor(F.S.um(relva)).tri(p,q,r);F.tri(r,q,p);
      if(j===0){
        vara(F,'709040',[X,y-.15,Z],[X,y+h,Z],.028);
        vara(F,'874936',[X,y+h-.034,Z],[X,y+h+.33,Z],.068);
      }
    }
  }
  // Fileiras de salgueiros separam os talhões.
  for(let x=x0-57;x<x1+61;x+=8.55)for(let z=z0-64;z<z1+65;z+=8.54){
    const X=x+S.entre(-1.61,1.61)+(a===2?3.7*sin(.119*z):0);
    const Z=z+S.entre(-1.66,1.66)+(a===2?2.43*cos(x*.13):0),y=v.altura(X,Z);
    if(!v.livre(X,Z,3.31)||v.passagem(X,Z,1.88))continue;
    const r=S.n();
    if(r>(a===2?.62+.19*sin(X*.081+Z*.117):a===1?.18:.27))continue;
    if(a===2){
      const c=P.salas.at(-1),u=P.corr.at(-1);
      if((X-c.cx)*u.dx+(Z-c.cz)*u.dz>0&&abs((X-c.cx)*u.dz-(Z-c.cz)*u.dx)<16)continue;
    }
    const l=a===2?S.entre(.67,1.39):S.entre(.75,1.25);
    F.em(X,y,Z,0,S.n()*TAU,0,l);
    if(a===2&&r>.33){
      F.cor('422f28').lofa([[-.85,.66],[.82,.45],[4.21,.28]],6);
      massa(F,'286359',0,4.67,0,2.35,2.17);
      massa(F,'377064',1.19,5.67,.34,1.77,1.67);
    }else if(a===2||r<.13)salgueiro(F,a);else pomar(F);
    F.sai();
  }
  if(a===2){
    const s=P.salas.at(-1),rota=rumo(P.corr.at(-1));
    for(let j=2;j<15;j++){
      const t=rota+TAU*j/16,d=s.R+7.72,x=s.cx+sin(t)*d,z=s.cz+cos(t)*d;
      if(!v.livre(x,z,3.52)||v.passagem(x,z,1.69))continue;
      F.em(x,v.altura(x,z),z,0,t,0,1.09+.27*sin(j*1.92));salgueiro(F,a);F.sai();
    }
  }
  cen.g.add(new T.Mesh(F.geo(),cen.materialFundo));
}
function cerca(F,p,q,y,z,primeiro) {
  for(const h of [.36,.87])vara(F,freixo,[p[0],y+h,p[1]],[q[0],z+h,q[1]],.086);
  if(primeiro)bloco(F,viga,p[0],y+.28,p[1],.19,1.69,.18);
  bloco(F,viga,q[0],z+.28,q[1],.19,1.69,.18);
}

// O guincho ergue as tábuas da comporta no eixo do canal. Fica junto da
// lateral da passagem, com os dois montantes firmados no fundo do leito.
function comporta(F,c,v,a,b,w){
  const t=(a+b)*.5,[x,z]=ponto(c,t,w+1.13),h=cota(c,t),base=v.agua-h-2.41;
  F.em(x,h,z,0,rumo(c)+PI*.5);
  for(const d of lados){
    bloco(F,viga,d*3.67,(5.04+base)/2,0,.48,5.04-base,.6);
    for(const y of [.22,3.5,4.6])bloco(F,ferro,d*3.67,y,0,.56,.19,.68);
    vara(F,freixo,[d*3.67,3.07,0],[d*2.21,4.84,0],.19);
    bloco(F,granito,d*3.67,base*.5,0,.81,-base,.89);
  }
  bloco(F,freixo,0,4.82,0,8.53,.41,.71);
  bloco(F,'c54c2a',0,5.18,0,8.81,.23,1.12);
  vara(F,ferro,[-4.11,3.9,0],[4.11,3.9,0],.15,0,8);
  for(let j=-6;j<=6;j++)bloco(F,j%2?'9d5633':'b27646',j*.531,v.agua-h+.25,0,.515,3.23,.36);
  for(const d of lados) {
    bloco(F,ferro,0,v.agua-h+.25+d*1.19,0,6.92,.2,.49);
    vara(F,'d99e55',[d*1.78,v.agua-h+1.47,0],[d*1.78,3.91,0],.064);
    vara(F,viga,[d*1.44,3.91,0],[d*2.16,3.91,0],.29,0,8);
  }
  F.em(0,3.82,-.44,PI*.5);
  aro(F,bronze,0,0,0,.93,.107,.17,16);
  for(let i=0;i<8;i++)vara(F,freixo,[0,0,0],[sin(i*PI/4)*.98,0,cos(i*PI/4)*.98],.074);
  vara(F,ferro,[0,-.29,0],[0,.54,0],.21,0,8);
  F.sai().sai();
}
function travessia(F,c,v,deck) {
  const [a,b]=v.pontes.get(c), w=c.meia+.24, ro=rumo(c), n=ceil((b-a)/.54);
  const pt=(t,l,h=0)=>{const [x,z]=ponto(c,t,l);return [x,cota(c,t)+h,z];};
  const rx=-atan2(cota(c,b)-cota(c,a),b-a);
  deck.em(...pt((a+b)*.5,0,-.147),rx,ro);
  bloco(deck,viga,0,0,0,w*2+.36,.27,(b-a)/cos(rx));deck.sai();
  for(let i=0;i<n;i++){
    const t=mist(a,b,(i+.5)/n);
    deck.em(...pt(t,0,-.1),rx,ro);
    bloco(deck,F.S.um(v.a===0?['d5ae7b','cba372','c39967']:v.a===1?['b07645','9b6036','b67b51']:['678079','687575','748987']),0,0,0,2*w+.47,.24,(b-a)/n/cos(rx)-.021);
    for(const l of lados)bloco(deck,v.a===2?bronze:ferro,l*(w-.52),.119,0,.074,.021,.084);
    deck.sai();
  }
  if(v.a===1)comporta(F,c,v,a,b,w);
  for(const l of lados){
    const u=l*w;
    vara(F,viga,pt(a,u,-.42),pt(b,u,-.42),.42);
    vara(F,viga,pt(a,u-.27*l,.024),pt(b,u-.27*l,.024),.094);
    const m=ceil((b-a)/3.32);
    for(let j=0;j<=m;j++){
      const t=mist(a,b,j/m),q=mist(a,b,(j+1)/m),h=cota(c,t)-v.agua+2.4;
      F.em(...pt(t,u),0,ro);
      bloco(F,viga,0,-h*.5-.064,0,.57,h,.53);
      bloco(F,v.a?freixo:granito,0,.51,0,.28,1.25,.28);
      for(const y of [.13,1.18])bloco(F,bronze,0,y,0,.32,.14,.32);
      if(j===0||j===m)lampiao(F,1.91,true);
      else if(v.a===2){
        bloco(F,cal,0,.56,0,.51,1.31,.51);
        bloco(F,verde,0,1.23,0,.65,.16,.64);
        if(j%2===0){
          bloco(F,'ffcf7b',0,1.57,0,.33,.52,.34,1.86);
          bloco(F,ferro,0,1.84,0,.45,.11,.45);
        }
      }
      F.sai();
      if(j<m){
        if(v.a===1){
          F.cor('d69453').curva([pt(t,u,1.12),pt((t+q)*.5,u,.84),pt(q,u,1.12)],.076,6);
          vara(F,freixo,pt(t,u,.31),pt(q,u,.31),.116);
          vara(F,viga,pt(t,u,-1.96),pt(q,u,-.45),.21);
          continue;
        }
        if(v.a===2){
          vara(F,cal,pt(t,u,.47),pt(q,u,.47),.34);
          vara(F,verde,pt(t,u,.91),pt(q,u,.91),.17);
          continue;
        }
        for(const z of [.18,1.09])vara(F,ferro,pt(t,u,z),pt(q,u,z),.089);
        for(const z of [.18,1.09])for(const l of [.19,.81])
          vara(F,ferro,pt(mist(t,q,l),u,.633),pt(mist(t,q,.5),u,z),.056);
        for(const k of [.19,.81])vara(F,ferro,pt(mist(t,q,k),u,.18),pt(mist(t,q,k),u,1.09),.058);
        vara(F,bronze,pt(mist(t,q,.5),u,.18),pt(mist(t,q,.5),u,1.09),.064);
        vara(F,viga,pt(t,u,-2.03),pt(q,u,-.53),.21);
      }
    }
  }
}

function mato(F,a,x,y,z){
  if(a===1){trigo(F,x,y,z,6);return}
  for(let j=0;j<6;j++){
    const t=F.S.n()*TAU,dx=sin(t)*.33,dz=cos(t)*.35,h=F.S.entre(.21,.69);
    const p=[x+dx,y-.18,z+dz],q=[x+dx*1.46,y+h,z+dz*1.46],u=[x+dx+.15,y-.18,z+dz+.061];
    F.cor(a===2?'498450':F.S.um(relva)).tri(p,q,u);F.tri(u,q,p);
  }
  if(F.S.n()<.23){
    vara(F,'438346',[x,y-.12,z],[x,y+.42,z],.023);
    massa(F,a===2?'fff3ad':F.S.um(['eca637','ef6052','fff6cb']),x,y+.43,z,.117,.105,4);
  }
}
function passagem(F,d,a){
  const w=d.meia+.69;
  F.em(d.x,d.y,d.z,0,atan2(d.nx,d.nz));
  if(a===1){
    for(const b of lados) {
      F.em(b*w,0,0);
      bloco(F,viga,0,1.86,0,.36,4.62,.36);
      bloco(F,'bf492c',0,2.46,0,.56,1.96,.52);
      for(const q of lados)espiga(F,0,2.48,q*.278,.91);
      bloco(F,bronze,0,3.49,0,.64,.18,.63);
      bloco(F,'ffdb95',0,3.93,0,.54,.67,.53,2.34);
      bloco(F,ferro,0,4.29,0,.7,.16,.71);F.sai();
    }
    F.sai();return;
  }
  for(const b of lados){
    F.em(b*w,0,0);
    bloco(F,'817765',0,.39,0,.76,1.18,.78);
    bloco(F,viga,0,2.99,0,.41,4.57,.51);
    for(const h of [1.18,3.68,4.72])bloco(F,bronze,0,h,0,.51,.17,.6);
    vara(F,freixo,[0,3.71,0],[-b*1.45,5.17,0],.156);
    bloco(F,freixo,b*.62,4.72,0,1.69,.14,.19);
    bloco(F,a===1?tijolo:verde,b*.82,3.52,0,.95,2.41,.086);
    for(const q of lados)espiga(F,b*.82,3.5,q*.061,.89);
    F.sai();
  }
  bloco(F,viga,0,5.21,0,2*w+1.06,.39,.64);
  if(!a)telhado(F,w+.81,1.12,5.19,1.86,tijolo);
  else if(a===2){
    for(let j=-6;j<=6;j++){
      const x=j*w/6;
      massa(F,'3e734c',x,5.36,0,.63,.61);
      if(j%2===0)fita(F,x,5.26,.1,0,j%4?.67:1.16,j%4?palha:'e06945');
    }
  }
  F.em(0,5.22,0,0,0,PI/4);
  bloco(F,bronze,0,0,0,1.08,1.08,.83);
  bloco(F,'fff2ad',0,0,0,.68,.68,.89,1.61);F.sai().sai();
}
function via(cen,c) {
  const F=cen.salas[c.a].F,v=cen.vale,a=v.a;
  if(v.pontes.has(c))travessia(F,c,v,cen.incrustacoes);
  else {
    const n=ceil((c.sb-c.sa-4)/2.8);
    const faixa=(Math.abs(v.P.semente)+c.b)%6,margem=faixa%2?1:-1;
    const vigia=floor(n*[.26,.75,.45,.51,.67,.22][faixa]);
    for(const b of lados)for(let j=0;j<n;j++){
      const t=mist(c.sa+2,c.sb-2,j/n),u=(c.meia+.5)*b;
      const p=ponto(c,t,u),q=ponto(c,mist(c.sa+2,c.sb-2,(j+1)/n),u);
      const y=v.altura(...p),h=v.altura(...q);
      if(!a&&b===margem&&c.b%2){
        // Cerca viva na divisa da horta. Apoiar as moitas no relevo real.
        for(const f of [.24,.74]){
          const [x,z]=ponto(c,mist(c.sa+2,c.sb-2,(j+f)/n),u+.68*b);
          massa(F,(j+c.b)%3?'558839':'679041',x,v.altura(x,z)+.24,z,.94,.87);
        }
      }else if(!a||a===1&&b!==margem)cerca(F,p,q,y,h,!j);
      else if(a===2&&j%3===0) {
        F.em(p[0],y,p[1]);lampiao(F,1.11);F.sai();
      }
      const [x,z]=ponto(c,t+.4,u+b*.62);mato(F,a,x,v.altura(x,z),z);
      if(a===1&&b===margem&&faixa%3!==2&&j===vigia){
        const [X,Z]=ponto(c,t,u+b*1.04);
        F.em(X,v.altura(X,Z),Z,0,rumo(c)+PI+b*(.29+.07*faixa));espantalho(F);F.sai();
        for(let k=-3;k<=3;k++)for(const m of [.71,1.4]){
          const [U,V]=ponto(c,t+k*.63,u+b*m);
          trigo(F,U,v.altura(U,V),V,8);
        }
      }
    }
  }
  for(const d of [c.pa,c.pb]) {
    cen.cortina(d);
    if(d.selo||(d===c.pb&&(c.a===0||v.P.salas[c.b].tipo==='arena'))){
      passagem(F,d,a);continue;
    }
    for(const b of lados) {
      const l=b*(d.meia+.55);
      F.em(d.x+d.nz*l,d.y,d.z-d.nx*l,0,atan2(d.nx,d.nz));
      lampiao(F,d.selo?3.24:2.63,true);
      F.sai();
    }
  }
}

function borda(cen,F,s) {
  const v=cen.vale,a=v.a,p=geo.afasta(s.f,.67);
  for(let i=0;i<p.length;i++){
    const l=p[i],r=p[(i+1)%p.length],n=ceil(hypot(l[0]-r[0],l[1]-r[1])/2.74);
    let primeiro=true;
    for(let j=0;j<n;j++){
      const u=[j/n,(j+.5)/n,(j+1)/n].map(t=>[mist(l[0],r[0],t),mist(l[1],r[1],t)]);
      if(cen.P.corr.some(c=>u.some(q=>geo.sd(c.f,...q)<.82))||u.some(q=>v.passagem(...q,.42))){primeiro=true;continue;}
      const [x,z]=u[1],y=v.altura(x,z);
      if(a!==2&&i%2===0&&i+1<p.length)cerca(F,u[0],u[2],v.altura(...u[0]),v.altura(...u[2]),primeiro);

      primeiro=false;
      if(a===2||F.S.n()<.25){
        massa(F,a===2?'39704b':'779642',x,y+.11,z,1.19,.57);
        massa(F,a===2?'679c62':'a2b440',x+.34,y+.38,z,.69,.45);
      }
      for(let k=0;k<5;k++){
        const X=x+F.S.entre(-1.13,1.13),Z=z+F.S.entre(-1.13,1.13);
        mato(F,a,X,v.altura(X,Z),Z);
      }
    }
  }
}

function esplanada(cen,F,K,s) {
  const a=cen.vale.a;
  for(const p of s.plat){
    const l=geo.afasta(p.f,p.rampa),r=p.f.pts;
    K.o=5; K.cor(a===2?'75877c':'a88b69');
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      const pts=[[l[i][0],s.y+.008,l[i][1]],[l[j][0],s.y+.008,l[j][1]],
        [r[j][0],s.y+p.h,r[j][1]],[r[i][0],s.y+p.h,r[i][1]]];
      if((l[j][1]-l[i][1])*(r[j][0]-l[i][0])<(l[j][0]-l[i][0])*(r[j][1]-l[i][1]))pts.reverse();
      K.quad(...pts);
    }

    cen.poligono(K,p.f,s.y+p.h,a===2?'79978c':'b59574',a===2?4:5);
    if(s.tipo==='arena'){
      const r=p.f.R;
      F.em(p.f.cx,s.y+p.h+.022,p.f.cz,0,atan2(s.fx,s.fz));
      const pt=(t,u)=>[sin(t)*r*u,0,cos(t)*r*u];
      for(let i=0;i<96;i++){
        const u=i*TAU/96,t=u+TAU/96;
        for(const [d,e] of [[.16,.014],[.39,.017],[.8,.013],[.84,.009]]){
          F.cor('dba85d',.24,.26).quad(pt(u,d),pt(u,d+e),pt(t,d+e),pt(t,d));
        }
        if(i%6===0){
          F.cor('ddb468',.19,.2).quad(pt(u,.42),pt(u-.083,.57),pt(u,.76),pt(u+.083,.57));
          F.cor('438d6f',.11,.16).quad(pt(u,.17),pt(u-.088,.26),pt(u,.38),pt(u+.088,.26));
        }
      }
      F.sai();
    }
  }
}
function lanternaDeRaiz(F,h,r){
  F.cor('70634c').lofa([[-.29,r*.89],[.14,r*.91],[.37,r*.58],[h-.22,r*.32]],8);
  for(let j=0;j<3;j++){
    F.em(0,0,0,0,j*TAU/3);
    vara(F,'634b31',[0,.19,0],[0,.72,r*.65],.062);
    vara(F,'745835',[0,.72,r*.65],[0,h-.12,r*.46],.053);
    F.sai();
  }
  F.cor('3a7565').lofa([[h-.31,r*.29],[h-.14,r*.91],[h-.06,r*.86]],8);
  F.em(0,h+.151,0).cor('ffda77',0,2.6).bola(r*.579,.301,r*.579,9,6).sai();
  F.cor(bronze).lofa([[h+.36,r*.65],[h+.52,r*.14]],7);
}
function busto(F,q){
  // Lago da praça de leilões. Feixes de bronze no espelho d'água.
  const r=q.r;
  F.cor(granito).lofa([[-.17,r],[.47,r*.97]],20);
  F.cor('40a8a4',.22,.43).lofa([[.44,r*.91],[.53,r*.91]],20);
  aro(F,'c8b693',0,.51,0,r*.952,.12);
  F.cor('b7ab91').lofa([[.51,.91],[.76,.82],[.93,.57],[1.59,.54],[1.72,.69]],10);
  F.cor(verde).lofa([[1.71,.72],[1.93,.74]],12);
  for(let j=0;j<5;j++){
    F.em(0,1.91,0,0,j*TAU/5,0);
    vara(F,bronze,[0,-.12,.05],[0,1.67,.46],.086);
    F.em(0,1.65,.45,.292);espiga(F,0,0,0,1.31);F.sai();
    F.sai();
  }
  for(const r of [1.49,2.14])aro(F,'74d0cb',0,.537,0,r,.017,.23,20);
}
function remate(F,a){
  if(!a){
    telhado(F,3.41,1.64,4.41,2.36,tijolo);
    for(const d of lados){
      vara(F,freixo,[d*2.58,2.98,-.14],[d*1.42,4.51,-.14],.133);
      bloco(F,bronze,d*2.58,3.89,0,.51,.16,.69);
    }
    for(const d of lados){
      F.em(0,4.68,d*.52,0,d<0?PI:0);
      F.cor(verde).chapa([[-.79,.64],[.79,.64],[.65,-.46],[0,-.91],[-.65,-.46]],.174);
      espiga(F,0,-.13,.102,.82);F.sai();
    }
  }else{
    // A treliça que sai dos talhões antecipa o bosque da noite.
    for(let i=-3;i<=3;i++){
      const x=i*.94;
      bloco(F,freixo,x,4.66,0,.26,.33,2.08);
      massa(F,i%2?'447243':'358064',x,4.97,0,1.12,.772);
      if(abs(i)===3)fita(F,x,4.82,-.82,PI,1.89,palha);
      if(abs(i)===1){
        vara(F,viga,[x,4.76,-.85],[x,4.08,-.85],.039);
        F.em(x,3.95,-.85).cor('ffdc83',.07,2.31).bola(.19,.238,.195,7,5).sai();
      }
    }
    for(const d of lados){
      vara(F,viga,[2.58*d,2.88,0],[d*.96,4.32,0],.135);
      bloco(F,verde,d*2.58,2.66,0,.516,1.52,.586);
      for(const y of [2.02,3.35])bloco(F,bronze,d*2.58,y,0,.571,.113,.641);
    }
  }
}
function mobilia(cen,F,s){
  const a=cen.vale.a;
  // Não inserir espantalhos avulsos dentro da praça.
  for(const p of s.props){
    if(p.solto||p.t==='vazio'||p.t==='estandarte')continue;
    const inicio=F.p.length;
    F.em(p.x,p.y,p.z,0,atan2(s.cx-p.x,s.cz-p.z));
    if(p.luz){
      if(a===2)lanternaDeRaiz(F,p.luzY||1.71,p.r);
      else lampiao(F,p.luzY||1.93);
    }else if(p.t==='lago')busto(F,p);
    else if(!a){
      // Cestos da feira e caixas de transporte dos comboios.
      if(p.t==='pedra'&&s.tipo!=='santuario'){
        F.em(0,0,0,0,0,0,min(1,p.r*.894));
        bloco(F,'a36635',0,.452,0,1.56,1.019,1.29);
        for(const h of [.15,.891])bloco(F,viga,0,h,0,1.6,.098,1.328);
        for(const b of lados)bloco(F,'d19958',b*.548,.43,0,.097,1.122,1.346);
        F.sai();
      }else cesto(F,s.tipo==='santuario'?'d9aa35':s.tipo==='guarnicao'?'9daf41':'cc522d',p.t==='arvore'?.86:min(1.23,p.r*1.76));
    }else if(a===1){
      if(p.t==='coluna'||p.t==='biombo'||p.t==='suporte'){
        F.em(0,0,0,0,0,0,min(1.18,p.r*1.14));feixe(F);F.sai();
      }else{
        F.em(0,0,0,0,0,0,min(1,p.r));
        F.cor('d8bf8e').lofa([[-.12,.47],[.182,.64],[.91,.54],[1.044,.23],[1.162,.359]],9);
        aro(F,viga,0,1.019,0,.295,.056,0,9);
        F.sai();
      }
    }else{
      massa(F,'567664',0,.18,0,p.r,.66);
      massa(F,'4b8353',0,.39,0,p.r*.72,.47);
      for(let i=0;i<3;i++){
        const t=i*TAU/3;
        massa(F,i===2?'e4ca71':'d5c5ed',p.r*.32*sin(t),.562,p.r*.32*cos(t),.099,.091,5);
      }
    }
    B.KITLOCAL.caber(F,p,inicio);
    F.sai();
  }
  const o=s.aoi;
  if(!o)return;
  F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
  if(s.tipo==='tesouro')F.gruda(PECAS.bau());
  else if(o.fonte){
    F.cor(granito).lofa([[-.28,1.52],[.12,1.53],[.23,1.39],[.71,1.46]],14);
    F.cor(cal).lofa([[.61,1.43],[.64,1.58],[.81,1.58],[.87,1.51],
      [.87,1.34],[.8,1.27],[.63,1.27],[.61,1.43]],14,{t0:0,t1:0});
    F.cor('349fad',.25,.37).lofa([[.66,1.34],[.746,1.36]],14);
    F.cor('a99070').lofa([[.5,.48],[.98,.49],[1.13,.35],[1.91,.35],[2,.46]],8);
    F.cor(cal).lofa([[1.97,.52],[2.14,.53],[2.37,.09]],8);
    for(const b of lados){
      F.cor(bronze,.43).curva([[0,1.64,0],[0,1.64,b*.74],[0,1.51,b*.83]],.127,8);
      F.cor('80e1ed',.2,.53).curva([[0,1.53,b*.83],[0,1.23,b*.96],[0,.71,b*1.01]],.068,6);
      aro(F,'b4ebee',0,.76,b*1.01,.19,.028,.41,12);
    }
  } else if(!s.id)F.cor('b09468').lofa([[-.1,.59],[.087,.56]],10);
  else{
    F.gruda(PECAS.braseiro());cen.chamas.push({x:o.x,y:o.y+1.4,z:o.z,k:'fogueira',e:.85,sala:s.id});
  }
  F.sai();
  if(!s.saida)return;
  const {x,z}=s.saida,y=cen.P.altura(x,z),rot=atan2(s.fx,s.fz);
  F.em(x,y,z,0,rot);
  remate(F,a);
  for(const b of lados){
    bloco(F,viga,b*2.58,2.32,0,.46,4.81,.54);
    bloco(F,granito,b*2.58,.47,0,.69,1.08,.81);
    F.em(b*2.19,0,-.66);lampiao(F,2.56,true);F.sai();
  }
  bloco(F,freixo,0,4.33,0,5.84,.38,.61);
  F.sai();
  window.BT.KITLOCAL.saida(cen,s,0x73cdff);
}

const horas=[
  ['2b79b3','89d6ed','ffdc9f','a8c5c5','ffe5a4','c6edff','c78a64',3.29,1.33,.0073],
  ['664692','fb8761','ffd374','dea474','ffbd68','fab584','a86058',3.37,1.46,.0069],
  ['142448','20517e','61a6b2','4e788a','a5dbff','9ddbff','70868b',2.43,1.59,.0102]
];
B.CENARIOS.x04=class TerrasFerteis extends B.CENARIOS.x04 {
  constructor(P){
    super(P);
    const a=P.andar,c=P.corr[0],v=this.vale=new Planicie(P);
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    this.k.bosque=a===2;
    // Pavimento e mosaico ficam fora do recorte de câmera reservado aos obstáculos.
    this.incrustacoes=new Forma(P.semente+66);
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,
      denL:den*.81,bruma:[.006,.007,.013][a],brumaL:.007,mar:'118797',
      dir:[-c.dz*.72-c.dx*.23,.88,c.dx*.72-c.dz*.23],lua:[c.dx-c.dz*.41,.22,c.dz+c.dx*.41],
      est:a===2?.73:.04,corLua:luz,tamLua:.072,sol:a!==2,grade:{exp,sat:1.1}});
    this.g.add(v.chao);
  }
  sala({s,F,K}){
    esplanada(this,this.incrustacoes,K,s);construcoes(this,F,s);borda(this,F,s);mobilia(this,F,s);
  }
  ponte(c){via(this,c);}
  fundo(){
    const m=this.pisoFixo=new T.Mesh(this.incrustacoes.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.87}));
    m.receiveShadow=true;
    this.g.add(m);
    this.incrustacoes=null;
    this.mar.position.y=this.vale.agua;
    this.mar.visible=true;
    if(this.mar.visible) {
      // Pequenos filetes puxados pelo fluxo leste. Uniformes do céu original.
      this.mar.material.fragmentShader=`
        varying vec3 vW; uniform float uTempo; uniform vec3 uA,uB,uM,uF;
        ${B.RUIDO}
        void main(){
          vec2 p=vW.xz;
          p.${this.vale.norte?'x':'y'}-=uTempo*.74;
          float r=ruido(vec3(p*vec2(.23,.63),uTempo*.17));
          float s=ruido(vec3(p*vec2(.82,5.41)+r*2.47,uTempo*.41));
          vec3 c=mix(vec3(.011,.131,.21),uA*1.39,r);
          c+=mix(uB,uM,.71)*(.24*r+.51*smoothstep(.69,.84,s));
          gl_FragColor=vec4(mix(c,uF,smoothstep(37.,170.,distance(vW,cameraPosition))),1.);
        }`;
    }
    ambiente(this);
  }
};
})(window.BT,window.THREE);



