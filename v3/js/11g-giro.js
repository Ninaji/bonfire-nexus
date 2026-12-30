// Giro de Brasas • preenchimento do Claude, rastro da ponta e combustão nos alvos atingidos.
(function(BT,T){
'use strict';
const {sin,cos,PI,atan2,hypot}=Math;
const faixa=new T.TextureLoader().load(new URL('../fx/giro-brasas.png',document.currentScript.src).href);
faixa.anisotropy=4;
const curva=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(x,y,t)=>x+(y-x)*t;
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const vert=`
  attribute vec4 tinta;
  varying vec4 vF;
  void main(){
    vF=tinta;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`;
const frag=`
  varying vec4 vF;
  uniform sampler2D mapa;
  uniform sampler2D fogo;
  uniform float tempo;
  void main(){
    float u=vF.x,v=vF.y,l=vF.z,a=vF.w;
    vec3 c;
    if(l<.5){
      // A crista se afila na cauda e se abre na frente quente do fio.
      float onda=sin(14.*u+v*6.-tempo*23.)+.48*sin(33.*u-8.*v+tempo*26.);
      float p=.017+u*.949;
      vec4 t=texture2D(mapa,vec2(p+.015*v*onda,.5+v*(.44+.04*onda)));
      a*=t.a*smoothstep(0.,.125,u);
      c=pow(t.rgb,vec3(2.18))*vec3(1.44,.62,.4)+vec3(1.48,.89,.38)*pow(t.g,5.);
    }else if(l<1.5){
      float d=abs(v);
      c=mix(vec3(1.2,.044,.002),vec3(2.58,1.04,.16),1.-smoothstep(.05,.72,d));
      c+=vec3(1.4,1.25,.77)*(1.-smoothstep(.0,.26,d));
      a*=1.-smoothstep(.44,1.,d);
    }else{
      // O movimento vertical dobra a ponta de cada labareda e mantém sua raiz.
      float t=tempo*8.;
      float onda=sin(18.*u-6.*v-t*1.9)+.43*sin(32.*u-9.*v+t*2.4);
      float fase=l<2.5 ? .03 : fract(l*.89);
      float h=max(0.,v);
      float f=fract(u+fase+.04*h*onda+.035*sin(t*1.16+u*6.));
      vec4 tex=texture2D(fogo,vec2(.04+.919*f,.312+.46*v*(1.+.145*onda)));
      float vivo=1.-smoothstep(.0,.11,abs(v));
      float base=1.-smoothstep(.04,.22+.06*onda,h);
      float vazio=smoothstep(0.,.105,min(f,1.-f));
      c=pow(tex.rgb,vec3(2.21))*vec3(1.3,.78,.52)+vec3(1.7,.87,.18)*pow(tex.g,3.);
      c=mix(c,vec3(1.63,.23,.006)+vec3(1.2,.71,.16)*vivo,base*.8);
      c+=vec3(.52,.067,.0)*tex.a*h;
      a*=max(base,tex.a*vazio)*smoothstep(-.16,-.012,v)*(1.-smoothstep(.92,1.08,h));
    }
    if(a<.005)discard;
    gl_FragColor=vec4(c,a);
  }`;

class GiroBrasas{
  constructor(p){
    this.p=p;
    const g=this.geo=new T.BufferGeometry(),n=12288;
    const buf=(ArrayT,len,d)=>new T.BufferAttribute(new ArrayT(len*d),d).setUsage(T.DynamicDrawUsage);
    this.pos=buf(Float32Array,n,3);this.ink=buf(Float32Array,n,4);this.idx=buf(Uint16Array,n*6,1);
    g.setAttribute('position',this.pos);g.setAttribute('tinta',this.ink);g.setIndex(this.idx);
    const mat=new T.ShaderMaterial({
      uniforms:{mapa:{value:faixa},tempo:{value:0},fogo:{value:BT.cristaFogo}},vertexShader:vert,fragmentShader:frag,
      transparent:true,depthWrite:false,side:T.DoubleSide
    });
    mat.forceSinglePass=true;
    const m=this.mesh=new T.Mesh(g,mat);
    m.frustumCulled=false;m.renderOrder=11.35;m.name='Giro de Brasas • fio e ignição';
    p.img.cena.add(m);
    this.focos=new Map();
    this.amostras=[];this.arcos=[];this.limpa();
  }
  limpa(){
    this.ajustarArcos(null);this.origem=-1;
    this.geo.setDrawRange(0,0);this.mesh.visible=false;
    this.acao=this.b=this.modelo=null;this.focos.clear();this.amostras.length=0;
    this.n=this.k=0;
  }
  iniciar(b,a){
    if(this.b!==b)this.limpa();
    else this.ajustarArcos(null);
    this.b=b;this.acao=a;this.amostras.length=0;
  }
  // Reaproveita o preenchimento do golpe original, tal como no Corte Flamejante.
  // cP.w = -1 seleciona o shader do Claude. O buffer de cortes é circular.
  registrarArco(b,a){
    if(this.acao!==a)this.iniciar(b,a);
    const ef=this.p.ef,o=4*ef.iC;
    ef.cP.array[o+3]=-1;
    ef.cF.array[o+3]=.41;
    this.arcos.push({o,nasceu:ef.cC.array[o+3],intensidade:ef.cK.array[o+3],y:ef.cC.array[o+1]-b.her.y});
  }
  ajustarArcos(h,raio,forca,m){
    const ef=this.p.ef,C=ef.cC.array,P=ef.cP.array,F=ef.cF.array;
    let n=0;
    for(const q of this.arcos){
      const {o,nasceu}=q;
      if(C[o+3]!==nasceu||P[o+3]!==-1||F[o+3]<=0)continue;
      if(!h){F[o+3]=0;ef.cF.needsUpdate=true;continue}
      const idade=(ef.t-nasceu)/F[o+3];
      if(idade>=1)continue;
      this.arcos[n++]=q;
      // Limita a abertura do shader original ao ângulo já varrido pela ponta.
      // O fragmento em 08-efeitos usa 3,1 × idade para revelar a faixa.
      if(q.inicio==null){
        q.inicio=m.arco;
        ef.cS.array[o+3]=Math.atan2(F[o],F[o+2])-m.av;
        ef.cS.needsUpdate=true;
      }
      const trecho=m.arco-q.inicio;
      const varrido=Math.min(2*PI,trecho/Math.max(.01,Math.min(1,idade*3.1)));
      P[o]=ef.cS.array[o+3]-varrido;
      C[o]=h.x;C[o+1]=h.y+q.y;C[o+2]=h.z;
      // A expansão de 7% já existe no shader. Mantém a borda junto ao alcance.
      P[o+2]=raio/(1+.07*idade);P[o+1]=P[o+2]*.51;
      ef.cK.array[o+3]=q.intensidade*.61*forca;
    }
    this.arcos.length=n;
    if(n)ef.cC.needsUpdate=ef.cP.needsUpdate=ef.cK.needsUpdate=true;
  }
  contato(e,a){
    const b=this.p.b,hit=a.d.hit[a.i0-1];
    if(!b||!hit||!e.pes||a.t-hit.t>.06||e.i==null)return false;
    const alvo=b.ini.find(q=>q.id===e.i);
    if(!alvo)return false;
    if(this.acao!==a)this.iniciar(b,a);
    let f=this.focos.get(alvo);
    if(!f){
      if(this.focos.size>=12)return false;
      this.focos.set(alvo,f={inicio:b.t,fase:alvo.id*2.4,passou:-1});
    }
    // O acerto acende o pavio. A passagem do fio sopra o fogo na direção do corte.
    f.toque=b.t;f.fim=!hit.puxa;f.ate=b.t+(f.fim ? .96 : .54);
    return true;
  }
  // Linha de seção da fita. O primeiro par de triângulos só nasce na segunda seção.
  ponto(x,y,z,u,v,l,a,passo,j){
    const n=this.n++,o=this.idx.array;
    this.pos.setXYZ(n,x,y,z);this.ink.setXYZW(n,u,v,l,a);
    if(j&&u>0){
      const i=n-passo;
      o[this.k++]=i-1;o[this.k++]=n-1;o[this.k++]=n;
      o[this.k++]=i-1;o[this.k++]=n;o[this.k++]=i;
    }
  }
  // A extremidade vem da malha equipada, inclusive com a Suprema apagada.
  pontaDaArma(){
    const {el,her}=this.p,g=el.tipos[her.corpo]?.g;
    if(!g)return [0,1.6,0];
    if(this.modelo!==g){
      const {position:v,aux:osso}=g.attributes;
      let y=0,x=0,z=0,n=0;
      for(let i=0;i<v.count;i++){
        if(osso.getX(i)!==13)continue;
        const h=v.getY(i);
        if(h>y){y=h;x=z=n=0}
        if(h===y){x+=v.getX(i);z+=v.getZ(i);n++}
      }
      this.extremo=n?[x/n,y,z/n]:[0,1.6,0];this.modelo=g;
    }
    return this.extremo;
  }
  fio(x,y,z,cx,cy,cz,X,Y,Z,larg,forca,N=18){
    const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)||1,nx=dz*.46/l,nz=-dx*.46/l;
    for(let i=0;i<=N;i++){
      const u=i/N,v=1-u,b=2*u*v;
      const px=x*v*v+cx*b+X*u*u,py=y*v*v+cy*b+Y*u*u,pz=z*v*v+cz*b+Z*u*u;
      for(let j=0;j<3;j++){
        const d=(j-1)*larg*b*2;
        this.ponto(px+nx*d,py+d,pz+nz*d,u,j-1,1,forca,3,j);
      }
    }
  }
  // Posição mundial do extremo geométrico do aço, depois da pose e do giro.
  amostrar(h,t){
    const p=this.p,lista=this.amostras,v=p.her.ponto(p.el.dados,13,...this.pontaDaArma());
    const m={t,x:h.x,z:h.z,v,av:atan2(v[0]-h.x,v[2]-h.z),rv:hypot(v[0]-h.x,v[2]-h.z)};
    const ant=lista[lista.length-1];
    if(ant&&ant.t===t)lista.pop();
    if(ant&&(t<ant.t||hypot(m.x-ant.x,m.z-ant.z)>3))lista.length=0;
    m.arco=lista.length&&t>.1?ant.arco+Math.max(0,delta(ant.av,m.av)):0;
    lista.push(m);
    while(lista.length>2&&lista[1].t<t-.172)lista.shift();
    return m;
  }
  // A seção mais recente é um ponto só. Após a passagem da espada, o calor
  // deixa a sua trajetória tangencialmente, abre em leque e encontra o arco.
  rastro(a,m,raio,forca){
    const lista=this.amostras,t=m.t;
    const janela=.137,inicio=Math.max(lista[0].t,t-janela,.098);
    this.origem=-1;
    if(lista.length<2||forca<=0||inicio>=t)return;
    const N=92,M=10,faixa=this.faixa ||= new Float32Array((N+1)*8);
    let indice=1;
    for(let i=0;i<=N;i++){
      const u=i/N,tt=mix(inicio,t,u);
      while(indice<lista.length-1&&lista[indice].t<tt)indice++;
      const ant=lista[indice-1],prox=lista[indice],w=(tt-ant.t)/(prox.t-ant.t);
      const x=mix(ant.x,prox.x,w),z=mix(ant.z,prox.z,w),y=mix(ant.v[1],prox.v[1],w);
      const av=ant.av+delta(ant.av,prox.av)*w,rv=mix(ant.rv,prox.rv,w);
      // Com pouca rotação, não estica a labareda em linha reta na preparação.
      const distancia=m.arco-mix(ant.arco,prox.arco,w);
      const expande=curva(.12,2.91,distancia),abre=curva(0,1.52,distancia);
      const r=mix(rv,raio-.16,expande);
      const s=sin(av),c=cos(av);
      const altura=y+expande*(.21*sin(av-a.yaw)-.11);
      const L=abre*(.9+.175*sin(17*u+t*12)+.082*cos(24*u-19*t));
      const dobra=.68+.31*sin(9*u+t*8);
      const k=i*8;
      faixa[k]=i===N?m.v[0]:x+s*r;
      faixa[k+1]=i===N?m.v[1]:altura;
      faixa[k+2]=i===N?m.v[2]:z+c*r;
      faixa[k+3]=s;faixa[k+4]=c;faixa[k+5]=L;faixa[k+6]=dobra;faixa[k+7]=abre;
      if(i===N)this.origem=this.n;
      for(let j=0;j<=M;j++){
        const v=j*2/M-1,d=v*L,dr=d*cos(dobra);
        this.ponto(faixa[k]+dr*s,faixa[k+1]+d*sin(dobra),faixa[k+2]+dr*c,
          u,v,0,forca,M+1,j);
      }
    }
    // O filamento branco marca o caminho da ponta enquanto as pontas vermelhas esfriam.
    for(let camada=0;camada<2;camada++){
      for(let i=0;i<=N;i++){
        const u=i/N,k=i*8,ar=faixa[k+7];
        const lado=camada?-.54*faixa[k+5]:0;
        const L=curva(.0,.31,u)*curva(0,.08,1-u)*(camada ? .035 : .068);
        for(let j=0;j<3;j++){
          const v=j-1,d=lado+v*L;
          this.ponto(faixa[k]+faixa[k+3]*d,faixa[k+1]+.52*d+.018*ar,
            faixa[k+2]+faixa[k+4]*d,u,v,1,forca*curva(0,.4,u)*(camada ? .74 : 1),3,j);
        }
      }
    }
  }
  espada(h,a){
    const t=a.t,m=this.amostrar(h,t),[x,y,z]=m.v;
    const giro=curva(.09,.166,t)*(1-curva(1.31,1.404,t));
    const impacto=curva(1.208,1.28,t);
    const alcance=this.b.run.bencaos.pesada?1.2:1;
    const raio=mix(a.d.hit[0].r,a.d.hit[a.d.hit.length-1].r,impacto)*alcance;
    const abertura=curva(.12,2.91,m.arco);
    this.ajustarArcos(h,mix(m.rv,raio,abertura),giro*abertura,m);
    this.rastro(a,m,raio,giro);
    const luz=curva(0,.074,t)*(1-curva(1.327,1.414,t));
    const L=(.178+.054*sin(21*t)+.102*impacto)*luz;
    // Reflexo curto na junção da ponta com o rastro, legível mesmo de perfil.
    for(let i=0;i<2;i++){
      const dx=cos(m.av+i*PI/2)*L,dz=-sin(m.av+i*PI/2)*L;
      this.fio(x-dx,y-L,z-dz,x,y,z,x+dx,y+L,z+dz,.057*luz,luz,6);
    }
    this.p.img.clareia(x,y+.09,z,0xff7317,39*luz,3.2);
  }
  // Uma bainha de fogo irregular envolve a palha. Os dois ombros têm altura,
  // atraso e torção próprios. Cada faixa encolhe ao apagar, sem deixar uma nuvem.
  labaredas(x,y,z,R,H,fase,vida,N){
    const M=5,t=this.b.t,sopro=sin(5*t+fase);
    for(let i=0;i<=N;i++){
      const u=i/N,ang=2*PI*u+fase;
      const L=H*(1+.21*sin(ang*3+8*t)+.15*sin(ang*2-12*t));
      for(let j=0;j<=M;j++){
        const v=j/M*1.25-.16,h=Math.max(0,v);
        const q=ang+.82*h+.23*sin(10*t+ang)*h;
        const d=R*(1+.25*sin(PI*h)-.37*h+.14*cos(ang*4+h*7-9*t));
        const px=x+sin(q)*d+H*h*(.11*sopro+.096*sin(h*7-t*12+fase));
        const pz=z+cos(q)*d+H*h*.113*cos(h*5-t*11+fase);
        this.ponto(px,y+L*v,pz,u,v,3+fase,vida,M+1,j);
      }
    }
  }
  queimar(e,f,b){
    const p=this.p,q=p.bon.get(String(e.id));
    if(!q||q.v!==p.vistos||q.o<0)return;
    const palha=e.est==='palha',esc=Math.min(1.66,Math.max(.59,(e.r||.5)*2));
    const idade=b.t-f.toque,resta=f.ate-b.t,tempo=b.t-f.inicio;
    const [x,y,z]=palha?q.b.ponto(p.el.dados,1,0,.092,0):
      [e.x,e.y+(e.alto||0)+(e.q?.alt||e.of?.alt||1.8)*.57,e.z];
    const pose=this.amostras[this.amostras.length-1];
    const ang=atan2(x-b.her.x,z-b.her.z);
    if(pose&&this.acao&&this.acao.t<=this.acao.d.seg[0].b){
      const anterior=this.amostras[this.amostras.length-2]||pose;
      const longe=hypot(x-pose.x,z-pose.z)>pose.rv+.4;
      const atras=longe ? .38 : 0;
      const dif=delta(ang,pose.av-atras);
      if(dif>=-.12&&dif<=Math.max(.25,delta(anterior.av,pose.av)+.1)&&b.t-f.passou>.08)
        f.passou=b.t;
    }
    const vento=1-curva(0,.132,b.t-f.passou);
    const golpe=1-curva(.01,.14,idade);
    // O dano é simultâneo. A chama alta nasce conforme a lâmina chega a cada azimute.
    if(f.ignicao==null&&(f.passou>=f.inicio||tempo>.159||!this.acao||f.fim))f.ignicao=b.t;
    const acendeu=f.ignicao==null?0:curva(-.018,.063,b.t-f.ignicao);
    const vida=curva(.0,.29,resta);
    const H=(.84+.28*vento+.14*golpe+(f.fim ? .35 : 0))*(.09+.91*acendeu)*esc*curva(0,.48,resta);
    const r=.267*esc;
    const s=sin(ang),c=cos(ang);
    if(golpe>0||vento>0){
      const brilho=Math.max(golpe,vento),w=esc*(.59+.29*vento);
      this.fio(x-w*c,y-.14,z+w*s,x-.54*esc*s,y-.15,z-.54*esc*c,
        x+w*c,y+.22,z-w*s,(.105+.032*vento)*brilho,brilho,12);
    }
    this.labaredas(x,y-.105*esc,z,r,H,f.fase,vida*(.48+.52*acendeu),26);
    for(const l of [-1,1]){
      const [X,Y,Z]=palha?q.b.ponto(p.el.dados,1,l*.34,.28,0):[x+l*r*1.14*cos(e.yaw),y+.12*esc,z-l*r*1.14*sin(e.yaw)];
      this.labaredas(X,Y-.04,Z,.115*esc,H*(.47+.21*sin(f.fase+l*2+b.t*9)),f.fase+l*1.13,
        vida*acendeu*curva(.01,.13,tempo),12);
    }
    if(this.luzes++<4)p.img.clareia(x,y+.24*esc,z,0xff4a09,vida*(12+16*vento+10*golpe+9*acendeu),2.38*esc);
  }
  quadro(b,h){
    const a=h?.ac,p=this.p;
    if(!b||p.esconde||h.morto||(this.b&&b!==this.b)){this.limpa();return}
    if(a?.d?.id==='giro'&&p.her.off>=0){
      if(this.acao!==a)this.iniciar(b,a);
    }else if(this.acao){
      this.ajustarArcos(null);this.origem=-1;
      this.acao=null;this.amostras.length=0;
    }
    if(!this.b)return;
    this.n=this.k=this.luzes=0;
    this.mesh.material.uniforms.tempo.value=b.t;
    if(this.acao)this.espada(h,this.acao);
    for(const [e,f] of this.focos){
      if(b.t>=f.ate||e.fora||!e.vivo||!b.ini.includes(e))this.focos.delete(e);
      else this.queimar(e,f,b);
    }
    if(!this.acao&&!this.focos.size){this.limpa();return}
    this.geo.setDrawRange(0,this.k);this.mesh.visible=this.k>0;
    for(const buf of [this.pos,this.ink,this.idx]){
      buf.clearUpdateRanges();buf.addUpdateRange(0,buf===this.idx?this.k:this.n*buf.itemSize);buf.needsUpdate=true;
    }
  }
}
BT.GiroBrasas=GiroBrasas;
})(window.BT,window.THREE);
