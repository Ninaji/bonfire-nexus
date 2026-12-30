// Salto Meteoro · a cratera segue o contato visual da espada, sem tocar na colisão.
(function(BT,T){
'use strict';
const {sin,cos,PI,hypot}=Math, TAU=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const sat=x=>Math.max(0,Math.min(1,x));
const curva=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const ruido=i=>{const r=sin(173.13*i+56.77)*19325.12;return r-Math.floor(r)};
const vert=`
  attribute vec4 tinta;
  attribute vec3 pincel;
  varying vec4 cor;
  varying vec3 v;
  varying vec3 mundo;
  void main(){
    cor=tinta; v=pincel; mundo=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`;
const frag=`
  varying vec4 cor;
  varying vec3 v;
  varying vec3 mundo;
  uniform float tempo;
  uniform sampler2D fogo;
  void main(){
    vec3 c=cor.rgb;
    float a=cor.a, u=v.x, h=v.y, k=v.z, d=abs(u);
    if(k<.5){
      // Pedra. Pequenas diferenças entre as facetas quebram a superfície uniforme.
      float r=sin(mundo.x*41.+mundo.z*25.)*sin(mundo.z*57.-mundo.x*34.);
      c*=1.+.048*r;
    }else if(k<1.5){
      // Rocha carbonizada, vidro vermelho, lava e uma linha de calor branco.
      float borda=1.-smoothstep(.047,.18,d);
      float miolo=1.-smoothstep(.0,.087,d);
      float halo=1.-smoothstep(.04,.58,d);
      vec3 quente=vec3(1.73,.033,.002)*halo*halo+vec3(1.87,.27,.009)*borda+
        vec3(1.95,1.63,.19)*miolo;
      c=mix(vec3(.024,.006,.013),quente,c.r);
      a*=(1.-smoothstep(.38,1.,d))*(.7+.3*halo);
    }else if(k<2.5){
      // Lanças de fogo com negativos curvos e uma aresta interior incandescente.
      float s=u+.34*sin(9.*h+tempo*12.)*(1.-h);
      float recorte=abs(u-.55-.51*sin(9.*h+tempo*10.));
      float fenda=abs(u+.83+.53*cos(11.*h+tempo*8.));
      a*=mix(1.,smoothstep(.0,.05,recorte-.16*smoothstep(.33,.52,h)),smoothstep(.28,.5,h));
      a*=mix(1.,smoothstep(.0,.05,fenda-.19*smoothstep(.13,.47,h)),smoothstep(.1,.36,h));
      float fio=abs(s+.12*sin(17.*h+tempo*9.));
      float luz=1.-smoothstep(.14,.39,fio);
      float centro=1.-smoothstep(.038,.136,fio);
      float raiz=1.-smoothstep(.0,.34,h);
      c=mix(vec3(.19,.003,.002),vec3(.95,.026,.001),1.-smoothstep(.15,.96,d));
      c+=vec3(.73,.14,.001)*(1.-smoothstep(.32,.51,fio));
      c+=vec3(1.49,.64,.016)*luz+vec3(.94,.91,.22)*centro+vec3(.9,.26,.008)*raiz;
      c*=cor.rgb;
      a*=1.-smoothstep(.963,1.,d);
    }else if(k<3.5){
      float suave=1.-smoothstep(.36,1.,d);
      c*=.75+.46*suave;
      a*=suave;
    }else{
      // Cristas lidas ao longo do trajeto da ponta. Sem orientação para a câmera.
      float f=h+.026*u*sin(18.*h+tempo*17.);
      vec4 tex=texture2D(fogo,vec2(.048+.898*f,.312+.463*max(-.18,u)));
      float ouro=1.-smoothstep(.01,.13,abs(u));
      c=pow(tex.rgb,vec3(2.23))*vec3(1.3,.69,.47)+vec3(1.4,.73,.15)*pow(tex.g,3.);
      c=mix(c,vec3(3.2,1.7,.42),ouro);
      a*=max(tex.a,ouro)*smoothstep(-.22,-.03,u)*(1.-smoothstep(.94,1.09,u));
    }
    if(a<.006)discard;
    gl_FragColor=vec4(c,a);
  }`;

// Coordenadas polares no plano do golpe. Intervalos desiguais deixam o centro legível.
const raios=[
  [-2.91,4.52],[-2.12,3.44],[-1.44,3.63],[-.78,3.41],[-.21,3.23],
  [.43,3.54],[1.07,3.78],[1.68,4.52],[2.22,4.04],[2.88,4.89]
];
// azimute, raio interno, comprimento, meia largura, elevação na beirada
const placas=[
  [-2.77,1.93,1.17,.4,.39],[-2.44,2.26,1.54,.69,.92],
  [-1.08,2.58,1.39,.77,.55],[-.72,2.11,.94,.52,.42],
  [-.03,2.49,1.43,.82,.29],[.74,2.31,1.37,.75,.93],
  [1.21,2.16,1.17,.56,.4],[1.89,2.37,1.44,.71,.72],
  [2.17,2.19,.93,.51,.31],[2.61,2.89,.8,.49,.22],
  [-2.03,2.37,.86,.42,.34],[.21,1.92,1.03,.52,.21],
  [1.84,1.69,1.18,.43,.19],[-2.71,2.99,.79,.3,.33]
];
const lumes=[[1.55,2.94,3.32,.68,1],[.48,3.23,2.58,.57,-1],
  [-.39,2.69,3.65,.78,-1],[-1.25,3.1,2.52,.51,-1]];
const branco=[1,1,1],ouro=[3.04,1.34,.21],cinza=[.75,.49,.35];

class SaltoMeteoro{
  constructor(p){
    this.p=p;
    const g=this.geo=new T.BufferGeometry(),N=12288;
    const buf=(C,n,d)=>new T.BufferAttribute(new C(n*d),d).setUsage(T.DynamicDrawUsage);
    this.pos=buf(Float32Array,N,3);this.cor=buf(Float32Array,N,4);this.uv=buf(Float32Array,N,3);
    this.idx=buf(Uint16Array,N*6,1);
    g.setAttribute('position',this.pos);g.setAttribute('tinta',this.cor);
    g.setAttribute('pincel',this.uv);g.setIndex(this.idx);
    const mat=depthWrite=>{
      const m=new T.ShaderMaterial({
        uniforms:{tempo:p.ef.uT,fogo:{value:BT.cristaFogo}},vertexShader:vert,fragmentShader:frag,
        side:T.DoubleSide,depthWrite,transparent:true
      });
      m.forceSinglePass=true;
      return m;
    };
    this.mesh=new T.Mesh(g,[mat(true),mat(false)]);
    this.mesh.frustumCulled=false;this.mesh.renderOrder=11.32;
    this.mesh.name='Salto Meteoro • cravada, pedra e plasma';
    p.img.cena.add(this.mesh);
    this.historico=[];this.limpa();
  }
  limpa(){
    this.acao=this.b=this.impacto=this.espera=this.partida=this.ponta=null;
    this.n=this.k=this.lajes=0;this.historico.length=0;
    this.geo.setDrawRange(0,0);this.mesh.visible=false;
  }
  iniciar(b,a){
    if(this.b!==b)this.limpa();
    this.b=b;this.acao=a;this.historico.length=0;this.partida=null;
  }
  pouso(b,a,e){
    if(this.acao!==a)this.iniciar(b,a);
    this.espera={a,esc:e.r/a.d.hit[0].r};
  }
  ponto(x,y,z,c,a=1,u=0,h=0,k=0){
    const n=this.n++;
    this.pos.setXYZ(n,x,y,z);this.cor.setXYZW(n,c[0],c[1],c[2],a);this.uv.setXYZ(n,u,h,k);
    return n;
  }
  tri(a,b,c){
    const I=this.idx.array;
    I[this.k++]=a;I[this.k++]=b;I[this.k++]=c;
  }
  quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)}
  tira(n,passo,i,j){if(i&&j)this.quad(n-passo-1,n-passo,n,n-1)}
  piso(x,z){return this.p.P.superficie(x,z)}
  // As fissuras param em bordas de plataforma. O caminho amostrado fica fixo no mundo.
  no(o,ang,r){
    const x=o.x+sin(ang)*r*o.esc,z=o.z+cos(ang)*r*o.esc;
    return {x,z,y:this.piso(x,z)};
  }
  veio(o,L,w){
    const pontos=[];
    let ant=null;
    for(let j=0;j<L.length;j++){
      const v=L[j];
      if(Math.abs((ant||o).y-v.y)>.43)break;
      pontos.push(v);ant=v;
    }
    if(pontos.length<2)return pontos.length;
    for(let j=0;j<pontos.length;j++){
      const a=pontos[Math.max(0,j-1)],b=pontos[Math.min(pontos.length-1,j+1)];
      const l=hypot(b.x-a.x,b.z-a.z)||1;
      pontos[j].nx=(b.z-a.z)/l;pontos[j].nz=(a.x-b.x)/l;
      pontos[j].r=hypot(pontos[j].x-o.x,pontos[j].z-o.z)/o.esc;
    }
    o.veios.push({pontos,w});
    return pontos.length;
  }
  contato(m){
    // Resolve a interseção da lâmina com o solo após aplicar a pose deste quadro.
    const {g,v}=m;
    let x=v[0],z=v[2],y=this.piso(x,z);
    for(let i=0;i<3;i++){
      const u=sat((g[1]-y)/(g[1]-v[1]||1));
      x=mix(g[0],v[0],u);z=mix(g[2],v[2],u);y=this.piso(x,z);
    }
    return {x,y,z};
  }
  abrir(m,esc){
    const {x,y,z}=this.contato(m);
    const o=this.impacto={x,y,z,cotas:[],t:this.b.t,esc,orient:this.acao.yaw+.68,veios:[],rochas:[],chamas:[]};
    for(let i=0;i<raios.length;i++){
      const [a,r]=raios[i],ang=o.orient+a,linha=[{x,y,z}];
      for(let j=1;j<=9;j++){
        const dist=r*(j+.45*(ruido(i*41+j)-.5))/9;
        const giro=(ruido(i*13+j*1.7)-.5)*.36/(.7+dist*.48);
        linha.push(this.no(o,ang+giro,dist));
      }
      const alcance=this.veio(o,linha,.51+.31*ruido(i+7));
      for(let k=0;k<2;k++){
        const j=k?5:3,L=[linha[j]],sinal=k?1:-1;
        if(j>=alcance)continue;
        for(let l=1;l<5;l++){
          L.push(this.no(o,ang+sinal*(.109*l+.103*ruido(i*2+l)),r*j/9+l*(k ? .21 : .31)));
        }
        this.veio(o,L,k ? .239 : .34);
      }
    }
    for(const [i,[a,r,d,w,h]] of placas.entries()){
      const ang=o.orient+a,p=this.no(o,ang,r);
      if(Math.abs(p.y-y)>.36)continue;
      const s=sin(ang),c=cos(ang);
      const points=[
        [[-.12,.14],[.62,-.94],[1.06,-.21],[.94,.37],[.12,.63]],
        [[-.21,-.32],[.66,-.65],[1.16,.24],[.53,.8],[.31,.68]],
        [[0,-.4],[.36,-.77],[.98,-.83],[1.07,.48],[.29,.61]],
        [[-.24,-.22],[.82,-.88],[1.1,.15],[.68,.51],[.11,.73]]
      ][i%4];
      const base=points.map(([u,b],j)=>{
        const f=(b+.23*(ruido(72*i+j)-.5))*w,dx=d*u;
        const X=p.x+(dx*s+f*c)*esc,Z=p.z+(dx*c-f*s)*esc;
        return {x:X,y:this.piso(X,Z),z:Z,u,b};
      });
      if(base.some(b=>Math.abs(b.y-p.y)>.32))continue;
      o.rochas.push({i,s,c,h,base,r});
    }
    for(const [i,[a,r,h,w,l]] of lumes.entries()){
      const ang=o.orient+a,base=this.no(o,ang,r);
      if(Math.abs(base.y-y)>.38)continue;
      const chama={...base,s:sin(ang),c:cos(ang),h,w,l,i};
      o.chamas.push(chama);
      this.veio(o,[this.no(o,ang-.12,r*.6),this.no(o,ang+.038,r*.82),base,this.no(o,ang+.051,r+.43)],.43);
    }
    this.lajes=o.rochas.length;
  }
  pedras(o,t){
    for(const {i,s,c,h,base,r} of o.rochas){
      const dt=t-r*.012,esc=o.esc;
      if(dt<=0)continue;
      const sobe=curva(0,.062,dt);
      const recua=1-curva(.49+.11*ruido(i+8),.94+.16*ruido(i),dt);
      const peso=sobe*recua*(.79+.21*Math.exp(-5*dt)*sin(25*dt));
      if(peso<.018)continue;
      const calor=1-curva(.16,.73,dt),D=base.length;
      const meio=base.reduce((p,v)=>[p[0]+v.x/D,p[1]+v.y/D,p[2]+v.z/D],[0,0,0]);
      const cor=.029+.029*ruido(i+3);
      const topo=[cor+.009*calor,cor*.91,cor*1.63];
      const alfa=curva(.012,.15,peso);
      const f=this.n;
      for(let j=0;j<D;j++){
        const b=base[j],q=ruido(i*7+j);
        const l=peso*esc;
        const levanta=(-.036+b.u*h*1.08+.18*b.b*(i%2?1:-1)+.117*q)*l;
        const x=b.x+s*.16*l*b.u,z=b.z+c*.16*l*b.u;
        const y=b.y+.027+levanta;
        const borda=[.109*calor+.082,.052,.078];
        const quente=(.43+1.14*q)*calor*peso;
        const tomba=l*b.u*h*(.19+.24*q);
        this.ponto(x-tomba*s,b.y-.039,z-tomba*c,[.023+2.55*quente,.016+.92*quente,.017+.053*quente],alfa);
        this.ponto(x-tomba*s*.51,mix(b.y,y,.26+.49*q),z-tomba*c*.51,
          [.036+.56*quente*q,.017+.021*quente,.024],alfa);
        this.ponto(x,y-.044*l,z,[.031+.049*calor*q,.016,.037],alfa);
        this.ponto(mix(x,meio[0],.046),y,mix(z,meio[2],.046),borda,alfa);
        this.ponto(mix(x,meio[0],.074),y+.004,mix(z,meio[2],.074),topo,alfa);
      }
      const k=this.ponto(meio[0]+s*.08*peso,meio[1]+.036+(.056+h*.54)*peso*esc,meio[2]+c*.08*peso,topo,alfa);
      for(let j=0;j<D;j++){
        const a=f+j*5,b=f+((j+1)%D)*5;
        for(let w=0;w<4;w++)this.quad(a+w,b+w,b+w+1,a+w+1);
        this.tri(a+4,b+4,k);
      }
    }
    // Lasquinhas angulosas, com tamanho, rotação e tempo de queda próprios.
    for(let i=0;i<19;i++){
      const ang=o.orient+i*2.399,s=sin(ang),c=cos(ang);
      const dt=t-.035-ruido(i+1)*.051,V=3.2+4.3*ruido(i+23);
      if(dt<=0||dt>=V/11)continue;
      const r=(1.46+ruido(i+55)*1.8+dt*3.5)*o.esc;
      const x=o.x+s*r,z=o.z+c*r,y=o.y+dt*(V-11*dt);
      const l=.044+.107*ruido(i+78),b=dt*9.1+i;
      const cor=[.041,.033,.054],inc=[.73,.124,.013],j=this.n;
      this.ponto(x+l*c,y+l*.4,z-l*s,cor);
      this.ponto(x-l*c,y-l*.38,z+l*s,inc);
      this.ponto(x+l*s*cos(b),y+l*sin(b),z+l*c*cos(b),cor);
      this.ponto(x-l*s*sin(b),y+l*cos(b),z-l*c*sin(b),[.19,.09,.066]);
      this.tri(j,j+1,j+2);this.tri(j+2,j+3,j);this.tri(j+1,j+2,j+3);this.tri(j+1,j,j+3);
    }
  }
  pisoPartido(o,t){
    const frente=1.04+Math.min(t*49,5.2),frio=curva(.31,1.16,t),vida=1-curva(.86,1.44,t);
    const N=44;
    // Uma sombra irregular recorta o fundo da cratera entre as placas.
    for(let i=0;i<=N;i++){
      const ang=TAU*i/N;
      const raio=3.96+.43*sin(7*ang)+.22*cos(11*ang);
      for(let j=0;j<6;j++){
        const u=j/5,r=raio*u*o.esc,x=o.x+sin(ang)*r,z=o.z+cos(ang)*r;
        const y=o.cotas[i*6+j]??=this.piso(x,z),ok=Math.abs(y-o.y)<.35;
        const intensidade=(1-curva(.47,.99,u))*vida*(ok ? .97 : 0)*(1-curva(frente-.85,frente+.35,raio*u));
        const c=[.017+.014*(1-frio)*(1-u),.012+.009*u,.026+.019*u];
        this.tira(this.ponto(x,ok?y+.029:o.y,z,c,intensidade),6,i,j);
      }
    }
    const energia=[1-frio,0,0];
    for(const {pontos,w} of o.veios){
      for(let i=0;i<pontos.length;i++){
        const P=pontos[i],u=i/(pontos.length-1),k=1-curva(frente-.88,frente+.09,P.r);
        const largura=w*(.48+.74*ruido(i*8+w*20))*(1-u*.85)*(.96-.46*frio)*o.esc;
        for(let j=0;j<3;j++){
          const v=j-1,d=v*largura;
          const n=this.ponto(P.x+P.nx*d,P.y+.051,P.z+P.nz*d,energia,vida*k*(1-u**9),v,u,1);
          this.tira(n,3,i,j);
        }
      }
    }
    const vivo=1-curva(.22,.65,t);
    if(vivo>0){
      this.p.img.clareia(o.x,o.y+.55,o.z,0xff6e13,32*vivo,4.05);
      // Só o brilho do contato acompanha o aço. A rachadura continua no ponto inicial.
      const p=o.aco||o,dx=p.x-o.x,dz=p.z-o.z,dist=hypot(dx,dz);
      if(dist>.018){
        for(let k=0;k<2;k++){
          const q=k?p:o;
          for(let j=0;j<3;j++){
            const d=(j-1)*(.35-k*.092)/dist;
            this.tira(this.ponto(q.x+dz*d,q.y+.063,q.z-dx*d,energia,vivo,j-1,k,1),3,k,j);
          }
        }
      }
      const L=.24+.87*(1-curva(0,.13,t));
      for(let i=0;i<4;i++){
        const a=o.orient+i*PI/4,s=sin(a),c=cos(a),w=(.079+.045*(i%2))*vivo;
        for(let k=0;k<=2;k++){
          const r=(k-1)*L;
          for(let j=0;j<3;j++){
            const d=(j-1)*w*(k===1?1:0);
            this.tira(this.ponto(p.x+s*r+c*d,p.y+.075,p.z+c*r-s*d,ouro,vivo,j-1,k/2,3),3,k,j);
          }
        }
      }
    }
  }
  // Labaredas angulares. Cada lança tem uma espinha em S e duas farpas laterais.
  lanca(f,t,idx){
    const {x,y,z,s,c,h,w,l,i}=f;
    const dt=t-.031-.012*(i%3)-idx*.009;
    if(dt<=0)return;
    const a=1-curva(.14+.024*i,.37+.031*i,dt);
    if(a<=0)return;
    const ergue=curva(0,.082,dt),subida=curva(.13,.43,dt);
    const H=h*ergue*(1-.42*subida);
    const N=23;
    const lateral=idx===1?1:idx===2?-1:0;
    for(let j=0;j<=N;j++){
      const u=j/N,v=idx===0?u:idx===1 ? .12+.43*u : .38+.38*u;
      const corpo=sin(v*PI),farpas=lateral*u*u;
      const R=H*(.248*v+.058*sin(PI*v*2))+.19*farpas;
      const curvaX=l*H*(.118*v-.115*sin(PI*v*1.52)+.059*sin(PI*v*3.95+dt*6)*corpo)+w*1.35*farpas;
      const levanta=y+.02+H*v+subida*h*.52;
      const L=w*(idx===0 ? .98 : .6)*a*(.83+.29*sin(15*u+dt*12+i))*(1-u**2.16)*(.8+.39*corpo);
      const torce=.76+.37*sin(6*u+dt*8+i),ax=c*cos(torce)+s*sin(torce),az=-s*cos(torce)+c*sin(torce);
      for(let k=0;k<5;k++){
        const e=.5*k-1,d=e*L,b=R+L*.54*(1-e*e);
        const px=x+s*b+c*curvaX+ax*d,pz=z+c*b-s*curvaX+az*d;
        this.tira(this.ponto(px,levanta+e*L*.39,pz,idx?[.79,.48,.21]:branco,a,e,v,2),5,j,k);
      }
    }
  }
  vento(o,t,r,esc,dur){
    const q=t/dur;
    if(q<=0||q>=1)return;
    for(let l=0;l<6;l++){
      const centro=o.orient+l*TAU/6+.38+q*.27,ext=.48+.47*ruido(l+4);
      const A=curva(0,.18,q)*(1-curva(.36,1,q));
      for(let k=0;k<2;k++)for(let i=0;i<=18;i++){
        const u=i/18,ang=centro+(u-.47)*ext*(k ? .66 : 1);
        const vento=sin(PI*u),R=r*(.45+.57*(1-(1-q)**3))+.12*sin(3*u+l)+k*.34*vento;
        const L=esc*(k ? .052 : .136)*vento*(1+sin(17*u+l)*.36);
        const raio=R+.74*esc*(u-.44)**2;
        const y=this.piso(o.x+sin(ang)*raio,o.z+cos(ang)*raio),ok=Math.abs(y-o.y)<.38;
        const alto=.08+esc*(.1*q+.21*vento+.087*sin(6*u+l));
        for(let j=0;j<3;j++){
          const d=(j-1)*L,b=raio+d;
          const x=o.x+sin(ang)*b,z=o.z+cos(ang)*b;
          this.tira(this.ponto(x,(ok?y:o.y)+alto+d*.83,z,cinza,ok?A*.68:0,j-1,u,3),3,i,j);
        }
      }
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
  arma(h,a){
    const p=this.p,D=p.el.dados,B=p.her,t=a.t;
    const g=B.ponto(D,13,0,.18,0),v=this.ponta=B.ponto(D,13,...this.pontaDaArma());
    const m={t,g,v};
    if(this.espera?.a===a){
      this.abrir(m,this.espera.esc);this.espera=null;
    }
    const o=this.impacto;
    if(o&&t>=.62&&t<1.03&&v[1]<=this.piso(v[0],v[2])){
      const p=this.contato(m);
      if(Math.abs(p.y-o.y)<.36&&hypot(p.x-o.x,p.z-o.z)<1.26)o.aco=p;
    }
    if(t<.119)this.partida={x:h.x,y:h.y,z:h.z,orient:a.yaw};
    if(this.partida&&t<.39)this.vento(this.partida,t-.119,1.78,.64,.27);
    const lista=this.historico;
    if(lista.length&&lista[lista.length-1].t===t)lista.pop();
    lista.push(m);
    const vida=.107,antes=t-vida;
    while(lista.length>2&&lista[1].t<antes)lista.shift();
    const carga=curva(.02,.12,t),golpe=curva(.438,.578,t),some=1-curva(.615,.666,t);
    if(some<=0)return;
    const dx=v[0]-g[0],dy=v[1]-g[1],dz=v[2]-g[2];
    const tam=hypot(dx,dz)||1;
    const brilho=carga*some;
    // Brilho estreito na lâmina, antes de abrir o rastro na descida.
    for(let i=0;i<=12;i++){
      const u=i/12,largura=.057*brilho*sin(PI*u);
      for(let j=0;j<3;j++){
        const w=(j-1)*largura;
        this.tira(this.ponto(g[0]+u*dx+dz*w/tam,g[1]+u*dy+w*.5,g[2]+u*dz-dx*w/tam,ouro,brilho,j-1,u,3),3,i,j);
      }
    }
    if(t<.125||lista.length<2)return;
    const N=28,M=7,T0=Math.max(antes,lista[0].t,.12);
    let l=1;
    for(let i=0;i<=N;i++){
      const u=i/N,tt=mix(T0,t,u);
      while(l<lista.length-1&&lista[l].t<tt)l++;
      const q=lista[l-1],r=lista[l],w=(tt-q.t)/(r.t-q.t);
      const x=mix(q.v[0],r.v[0],w),y=mix(q.v[1],r.v[1],w),z=mix(q.v[2],r.v[2],w);
      const X=x-mix(q.g[0],r.g[0],w),Y=y-mix(q.g[1],r.g[1],w),Z=z-mix(q.g[2],r.g[2],w);
      const largura=i===N?0:(.28+.62*golpe)*Math.pow(sin(u*PI),.58);
      for(let j=0;j<=M;j++){
        const h=j/M*1.25-.16,d=h*largura;
        this.tira(this.ponto(x-X*d,y-Y*d,z-Z*d,branco,brilho*curva(.0,.29,u),h,u,4),M+1,i,j);
      }
    }
  }
  quadro(b,h){
    const a=h?.ac,p=this.p;
    if(!b||p.esconde||h.morto||(this.b&&this.b!==b)){if(this.b)this.limpa();return}
    if(a?.k==='tec'&&a.d.id==='salto'&&p.her.off>=0){
      if(a!==this.acao)this.iniciar(b,a);
    }else if(this.acao){
      this.acao=null;this.historico.length=0;this.espera=this.partida=this.ponta=null;
    }
    if(!this.b)return;
    this.n=this.k=0;
    if(this.impacto&&b.t-this.impacto.t>=1.44){this.impacto=null;this.lajes=0}
    if(!this.acao&&!this.impacto){this.limpa();return}
    const G=this.geo;
    G.clearGroups();
    if(this.impacto)this.pedras(this.impacto,b.t-this.impacto.t);
    const opacos=this.k;
    if(opacos)G.addGroup(0,opacos,0);
    if(this.acao)this.arma(h,this.acao);
    if(this.impacto){
      const o=this.impacto,t=b.t-o.t;
      this.pisoPartido(o,t);
      for(const f of o.chamas)for(let j=0;j<3;j++)this.lanca(f,t,j);
      this.vento(o,t+.038,5.1*o.esc,1,.418);
    }
    if(this.k>opacos)G.addGroup(opacos,this.k-opacos,1);
    G.setDrawRange(0,this.k);this.mesh.visible=this.k>0;
    for(const buf of [this.pos,this.cor,this.uv,this.idx]){
      buf.clearUpdateRanges();buf.addUpdateRange(0,buf===this.idx?this.k:this.n*buf.itemSize);buf.needsUpdate=true;
    }
  }
}
BT.SaltoMeteoro=SaltoMeteoro;
})(window.BT,window.THREE);
