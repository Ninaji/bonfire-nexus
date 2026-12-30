// Corte Flamejante • bordas dos arcos do palco e fogo arrastado pelas botas.
// A tira RGBA tem o fio a 498 px do topo e uma margem transparente entre cristas.
(function (BT, T) {
'use strict';
const {sin,cos,PI}=Math;
const recorte=new T.TextureLoader().load(new URL('../fx/corte-fogo-02.png',document.currentScript.src).href);
recorte.anisotropy=4;
BT.cristaFogo=recorte; // Também usada no contorno da montante carregada.
const vert=`
  attribute vec4 tinta;
  varying vec4 orla;
  void main(){
    orla=tinta;
    vec3 p=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`;
const frag=`
  uniform sampler2D fogo;
  uniform float uT;
  varying vec4 orla;
  ${BT.RUIDO}
  vec4 pincel(float u,float v,float tempo){
    float h=max(0.,v);
    float ond=sin(17.*u+2.4*h+tempo*2.1)+.53*sin(38.*u-3.4*h-tempo*3.8);
    vec2 st=vec2(u+.021*h*(ond+.65*cos(5.*v-tempo)),.312+.465*v*(1.+ond*.067));
    vec4 t=texture2D(fogo,st);
    float calor=t.g*.76+t.b*.24;
    vec3 c=pow(max(t.rgb,vec3(0.)),vec3(2.3))*vec3(1.3,.87,.63);
    c+=vec3(1.5,.86,.18)*pow(calor,3.);
    float borda=1.-smoothstep(0.,.075,abs(v));
    c+=vec3(.41,.14,.022)*borda;
    return vec4(c,t.a);
  }
  vec4 arco(){
    float u=orla.x,v=orla.y,k=orla.z,a=orla.w;
    bool dobra=k>2.5, interno=k>1.5&&!dobra;
    // Mesmo relógio do fragmento CF. A orla nunca ultrapassa a frente do corte.
    float h=min(1.12,a*3.1);
    float frente=smoothstep(0.,.052,h-u-.058*max(v,0.));
    float cauda=smoothstep(h-1.25,h-.05,u);
    float vida=1.-smoothstep(.49,.98,a+.14*v);
    float pontas=smoothstep(0.,.066,u)*(1.-smoothstep(.942,1.,u));
    float fase=a*3.84;
    float fluxo=.102*(a-.51)*(.55+v);
    float f=interno?.92-.83*u:dobra?.89-.81*u:.075+.803*u;
    vec4 t=pincel(f+fluxo,v,fase);
    float fade=smoothstep(-.146,-.01,v)*(1.-smoothstep(.96,1.13,v));
    t.a*=frente*vida*pontas*fade*(.65+.35*cauda);
    t.a*=interno?.81:dobra?.88:1.;
    t.rgb*=dobra?vec3(.95,.72,.51):vec3(1.12,1.,.93);
    return t;
  }
  // O traço sob as botas usa a distância já percorrida. A textura não estica com a investida.
  vec4 rastro(){
    float d=orla.x,v=orla.y,k=-orla.z,vida=clamp(orla.w,0.,1.);
    float t=uT*4.6;
    float onda=sin(d*5.35+t)+.48*sin(12.8*d-t*1.8);
    if(k<1.5){
      float f=v+.069*onda+.045*sin(26.*d+t*1.5);
      float a=abs(f);
      float corpo=1.-smoothstep(.19,.56,a);
      float halo=pow(max(0.,1.-a),3.);
      float risco=abs(f+.11*sin(5.*d)+.055*sin(d*22.));
      float veio=1.-smoothstep(.005,.04,risco);
      float rachadura=1.-smoothstep(0.,.074,abs(a-.27-.06*onda));
      vec3 c=mix(vec3(.046,.003,.005),vec3(1.32,.115,.003),halo*.91);
      c+=vec3(1.8,.62,.04)*veio*vida+vec3(.69,.066,.005)*rachadura;
      c+=vec3(.91,.114,.012)*(1.-corpo);
      return vec4(c,vida*(corpo*.89+.34*(1.-corpo)*(1.-smoothstep(.37,.97,a))));
    }
    if(k>3.5){
      float m=1.-abs(v);
      return vec4(mix(vec3(1.88,.48,.02),vec3(3.,1.78,.39),m),vida*(.5+.5*m));
    }
    bool perto=k<2.5;
    float h=max(0.,v);
    float fase=perto?0.:2.92;
    float u=fract((d+fase)/(perto?4.33:3.35)+.041*h*sin(t+d*3.)+.024*sin(t+fase));
    vec4 chama=pincel(.043+.91*u,v,t+fase);
    float borda=smoothstep(0.,.086,u)*(1.-smoothstep(.92,1.,u));
    float veio=1.-smoothstep(0.,.115,abs(v));
    float vento=sin(d*4.58+t+fase)+.52*sin(10.6*d-2.6*t);
    float miolo=(.10+.076*vento)*(1.-.2*sin(d*19.));
    float linguas=1.-smoothstep(.0,.105,h-miolo);
    float centro=linguas*min(1.,1.23-h*1.6);
    vec3 calor=mix(vec3(1.5,.092,.004),vec3(2.04,.67,.055),max(veio*.8,centro*centro));
    vec3 c=mix(chama.rgb*vec3(1.08,.73,.53),calor,max(veio,.89*centro));
    float vivo=.56+.34*sin(3.45*d+t+fase)+.18*sin(14.1*d-2.3*t);
    c*=mix(vec3(.64,.32,.17),vec3(1.04,1.,.9),clamp(vivo*vida,0.,1.));
    float alpha=max(max(veio,centro),chama.a*borda);
    float recorte=smoothstep(-.14,-.015,v)*(1.-smoothstep(.91,1.12,h));
    return vec4(c,alpha*vida*recorte);
  }
  void main(){
    vec4 c=orla.z<0.?rastro():arco();
    if(c.a<.005)discard;
    gl_FragColor=c;
  }`;

class CorteBrasa {
  constructor(p){
    this.p=p;
    const g=this.geo=new T.BufferGeometry(), n=4608;
    this.pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
    this.ink=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
    this.idx=new T.BufferAttribute(new Uint16Array(n*6),1).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',this.pos);g.setAttribute('tinta',this.ink);g.setIndex(this.idx);
    const mat=new T.ShaderMaterial({
      uniforms:{fogo:{value:recorte},uT:p.ef.uT},vertexShader:vert,fragmentShader:frag,
      side:T.DoubleSide,transparent:true,depthWrite:false
    });
    mat.forceSinglePass=true;
    const mesh=this.mesh=new T.Mesh(g,mat);
    mesh.name='Corte Flamejante • orla';mesh.frustumCulled=false;mesh.renderOrder=11.25;
    p.img.cena.add(mesh);
    this.arcos=[];this.limpa();
  }
  soltar(){
    // O buffer é circular. Só interromper os arcos desta ação se ainda ocuparem os mesmos lugares.
    const ef=this.p.ef;
    for(const {o,nasceu} of this.arcos){
      if(ef.cC.array[o+3]===nasceu&&ef.cP.array[o+3]===-1){
        ef.cF.array[o+3]=0;ef.cF.needsUpdate=true;
      }
    }
    this.arcos.length=0;this.acao=null;
  }
  limpa(){
    this.soltar();
    this.zonas=new WeakSet();this.trilha=null;this.b=null;
    this.geo.setDrawRange(0,0);this.mesh.visible=false;
  }
  preparar(b){
    if(this.b!==b){this.limpa();this.b=b}
  }
  registrar(b,e){
    this.preparar(b);
    const a=b.her.ac;
    for(let i=b.zonas.length-1;i>=0;i--){
      const z=b.zonas[i];
      if(z.k!=='fogo'||z.x!==e.x||z.z!==e.z||z.r!==1.7)continue;
      if(this.trilha?.a!==a){
        this.trilha={a,pontos:[],zonas:[],s:sin(a.yaw),c:cos(a.yaw)};
      }
      const tr=this.trilha;
      this.zonas.add(z);tr.zonas.push(z);
      if(!tr.pontos.length)this.amostrar(tr,z.x-tr.s*.64,z.z-tr.c*.64,z.y);
      this.amostrar(tr,z.x,z.z,z.y);
      break;
    }
  }
  contornar(b,acao,interno){
    this.preparar(b);
    if(this.acao!==acao){this.soltar();this.acao=acao}
    const ef=this.p.ef,o=4*ef.iC;
    // cP.w=−1 identifica o preenchimento original no mesmo lote dos demais ataques.
    ef.cP.array[o+3]=-1;
    this.arcos.push({o,nasceu:ef.cC.array[o+3],interno});
  }
  quad(i,p){
    const k=this.idx.array;
    k[this.o++]=i-p-1;k[this.o++]=i-p;k[this.o++]=i;
    k[this.o++]=i-p-1;k[this.o++]=i;k[this.o++]=i-1;
  }
  crista(ef,q,dobra){
    const {o,nasceu,interno}=q;
    const C=ef.cC.array,F=ef.cF.array,S=ef.cS.array,P=ef.cP.array;
    if(C[o+3]!==nasceu||P[o+3]!==-1||F[o+3]<=0)return;
    const a=(ef.t-nasceu)/F[o+3];
    if(a<0||a>=1)return;
    const nx=80,ny=dobra?6:9,k=dobra?3:interno?2:1;
    if(this.i+(nx+1)*(ny+1)>this.pos.count)return;
    const raio=P[o+2]*(1+a*.07);
    for(let j=0;j<=nx;j++){
      const u=j/nx,ang=S[o+3]+(P[o]-S[o+3])*u;
      const c=cos(ang),s=sin(ang);
      const X=F[o]*c+S[o]*s,Y=F[o+1]*c+S[o+1]*s,Z=F[o+2]*c+S[o+2]*s;
      const largura=(.61+.39*sin(PI*u))*(1+.095*sin(u*18-a*11)+.082*cos(u*32+a*5));
      for(let l=0;l<=ny;l++){
        const v=1.33*l/ny-.172, i=this.i++;
        const r=raio+v*largura*(interno?-.49:dobra?.63:1.05);
        const y=v*largura*(interno?.3:dobra?-.25:.74)+.13*v*sin(PI*v);
        this.pos.setXYZ(i,C[o]+X*r,C[o+1]+Y*r+y,C[o+2]+Z*r);
        this.ink.setXYZW(i,u,v,k,a);
        if(j&&l)this.quad(i,ny+1);
      }
    }
  }
  // Grava a altura das pedras uma vez por amostra. As curvas seguem o deslocamento
  // real do herói e a última passada fica no lugar quando o jogador muda de direção.
  amostrar(tr,x,z,y){
    const lista=tr.pontos,ant=lista[lista.length-1];
    const dx=ant?x-ant.x:0,dz=ant?z-ant.z:0,l=Math.hypot(dx,dz);
    if(ant&&(l<.042||l>3.45))return;
    const n=Math.max(1,Math.ceil(l/.125));
    const s=ant?dx/l:tr.s,c=ant?dz/l:tr.c;
    for(let j=1;j<=n && lista.length<112;j++){
      const d=(ant?.d||0)+l*j/n;
      const lado=.062*sin(5.68*d)+.038*sin(11.3*d)+.055*sin(2.2*d);
      const px=x-dx*(1-j/n),pz=z-dz*(1-j/n);
      const alt=this.p.P.altura(px,pz);
      lista.push({x:px,z:pz,y:Number.isFinite(alt)?alt:y,d,s,c,lado});
    }
  }
  fogoNoChao(b,h){
    const tr=this.trilha;if(!tr)return;
    const z=tr.zonas;
    if(!z.some(a=>a.t>0&&b.zonas.includes(a))){this.trilha=null;return}
    const inicio=z[0],fim=z[z.length-1];
    const movendo=tr.a===h.ac && h.ac.t<=h.ac.d.passo[1]+.035;
    if(movendo && Math.hypot(h.x-fim.x,h.z-fim.z)<fim.r+.3)this.amostrar(tr,h.x,h.z,h.y);
    const p=tr.pontos,N=p.length;
    if(N<2)return;
    const t=this.p.ef.t,dist=p[N-1].d;
    const sat=x=>Math.max(0,Math.min(1,x));
    const tempo=(d)=>inicio.t+(fim.t-inicio.t)*sat((d-.6)/Math.max(.1,dist-1.3));
    const recua=tr.a===h.ac?sat((h.ac.t-.298)/.068):1;
    // Duas cristas assimétricas arrastadas pelo avanço e uma cicatriz de carvão no piso.
    for(let camada=1;camada<=3;camada++){
      const base=camada===1,m=base?2:7,lado=camada===2?-1:1;
      for(let j=0;j<N;j++){
        const q=p[j],d=q.d,f=tempo(d);
        const ponta=sat(d/.59)*sat((dist-d)/(.16+.62*recua));
        const vida=ponta*sat(f/.36), arrasto=sat((dist-d)/.75);
        const v1=sin(d*2.85+lado*1.78+t*8.9)+.54*sin(d*6.2+lado*3.2-t*11.);
        const alt=(camada===2?.7:.53)*(.87+.32*v1)*(.15+.85*vida)*(.4+.6*arrasto);
        const w=(.74+.073*sin(11.*d)+.115*sin(3.2*d))*(.18+.82*vida);
        for(let l=0;l<=m;l++){
          const i=this.i++,v=base?l-1:1.34*l/m-.162;
          const lat=q.lado+(base?v*w:lado*(.17+.09*sin(d*5.4+lado+t*4.)+v*(.34+.12*v1))*vida);
          const back=base?0:Math.max(v,0)*(.32+.27*arrasto+.065*v1)*vida;
          const py=q.y+(base?.025:.062+Math.max(v,-.04)*alt);
          this.pos.setXYZ(i,q.x+q.c*lat-q.s*back,py,q.z-q.s*lat-q.c*back);
          this.ink.setXYZW(i,d,v,-camada,vida);
          if(l&&j)this.quad(i,m+1);
        }
      }
    }
    // Lascas alongadas arrancadas da crista. Não seguem a câmera.
    for(let i=3;i<N-1;i+=5){
      const q=p[i],u=(t*2.62+i*.61803)%1,ang=i*1.84;
      const v=sat(tempo(q.d)/.5)*sin(PI*u);
      const lat=.27*sin(ang)+u*.34*cos(i*3.17),back=u*(.38+.29*sin(ang));
      const x=q.x+q.c*lat-q.s*back,y=q.y+.074+u*(.39+.38*cos(ang*4.))+v*.16,zz=q.z-q.s*lat-q.c*back;
      const a=this.i;
      for(let j=0;j<4;j++){
        const r=j%2?1:-1,dl=j>=2?.064*v:-.064*v;
        this.pos.setXYZ(this.i,x+q.s*dl+q.c*r*.009*v,y-dl*.63+r*v*.011,zz+q.c*dl-q.s*r*.009*v);
        this.ink.setXYZW(this.i++,0,r,-4,v);
      }
      this.quad(a+3,2);
    }
    // O fio de fogo que sai de cada bota acompanha os ossos 9 e 12 apenas durante o impulso.
    const B=this.p.her;
    if(recua>=1||B.off<0)return;
    for(const lado of [-1,1]){
      const pe=B.ponto(this.p.el.dados,lado<0?9:12,0,-.055,-.04);
      const q=p[Math.max(0,N-9)];
      for(let j=0;j<=9;j++){
        const u=j/9,v=(1-recua)*sin(PI*(.05+u*.92));
        for(let l=0;l<=1;l++){
          const dl=(l-.5)*.105*v;
          this.pos.setXYZ(this.i,pe[0]+(q.x-pe[0]+q.c*lado*.135)*u+q.c*dl,
            pe[1]+(q.y+.068-pe[1])*u+.095*sin(PI*u)+dl,pe[2]+(q.z-pe[2]-q.s*lado*.135)*u-q.s*dl);
          this.ink.setXYZW(this.i++,0,l*2-1,-4,v);
          if(j&&l)this.quad(this.i-1,2);
        }
      }
    }
  }
  quadro(b,h){
    if(!b||b!==this.b||this.p.esconde){if(this.b)this.limpa();return}
    if(this.acao&&h.ac!==this.acao)this.soltar();
    this.i=0;this.o=0;
    const ef=this.p.ef;
    for(const q of this.arcos){
      if(!q.interno)this.crista(ef,q,true);
      this.crista(ef,q,false);
    }
    this.fogoNoChao(b,h);
    this.geo.setDrawRange(0,this.o);this.mesh.visible=this.o>0;
    if(!this.o)return;
    for(const buf of [this.pos,this.ink,this.idx]){
      buf.clearUpdateRanges();buf.addUpdateRange(0,buf===this.idx?this.o:this.i*buf.itemSize);buf.needsUpdate=true;
    }
  }
}
BT.CorteBrasa=CorteBrasa;
})(window.BT,window.THREE);
