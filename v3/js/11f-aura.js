// Sinal de Suprema pronta. Todas as medidas são locais à arma, antes da pose.
(function(BT,T){
'use strict';
const estilos={
  campeao:{k:0,cores:['8a081d','ff3414','ffbe57'],guarda:.126,raio:.224},
  cavaleiro:{k:1,cores:['0945a3','20c4ff','b9faff'],guarda:.78,raio:.234},
  sombra:{k:2,cores:['3c0c77','a843ff','f7b7ff'],guarda:.058,raio:.151}
};
const cache=new WeakMap();

// Distância até a silhueta da lâmina do modelo equipado. Um mapa por molde,
// compartilhado entre as duas mãos. O cabo e a mão ficam fora da região ativa.
function campo(g,e){
  if(cache.has(g))return cache.get(g);
  const p=g.attributes.position,osso=g.attributes.aux;
  let l=0,r=0,y=e.guarda,z=.012;
  const tris=[];
  for(let i=0;i<p.count;i+=3){
    if(osso.getX(i)!==13)continue;
    const alto=Math.max(p.getY(i),p.getY(i+1),p.getY(i+2));
    if(alto<=e.guarda)continue;
    for(let j=i;j<i+3;j++){
      const a=p.getX(j),b=p.getY(j);
      l=Math.min(l,a);r=Math.max(r,a);y=Math.max(y,b);
      z=Math.max(z,Math.abs(p.getZ(j)));
    }
    tris.push(i);
  }
  if(!tris.length)return null;
  const m=e.raio*1.62,base=e.guarda-m*.5,esc=218/(y-base+m);
  const w=Math.ceil((r-l+2*m)*esc),h=218;
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.scale(esc,esc);ctx.translate(m-l,-base);
  ctx.beginPath();ctx.rect(l-m,e.guarda,w/esc,y-e.guarda);ctx.clip();
  ctx.lineWidth=1.2/esc;
  for(const i of tris){
    ctx.beginPath();
    ctx.moveTo(p.getX(i),p.getY(i));
    ctx.lineTo(p.getX(i+1),p.getY(i+1));ctx.lineTo(p.getX(i+2),p.getY(i+2));
    ctx.closePath();ctx.fill();ctx.stroke();
  }
  const im=ctx.getImageData(0,0,w,h).data;
  const d=new Float32Array(w*h);
  for(let i=0;i<d.length;i++)d[i]=im[4*i+3]>65?0:999;
  for(let s of [1,-1]){
    for(let j=0;j<d.length;j++){
      const i=s===1?j:d.length-j-1,x=i%w;
      if(!d[i])continue;
      const b=i-s*w;
      if(b>=0&&b<d.length){
        d[i]=Math.min(d[i],d[b]+1);
        if(x>0)d[i]=Math.min(d[i],d[b-1]+1.4142);
        if(x<w-1)d[i]=Math.min(d[i],d[b+1]+1.4142);
      }
      if(x-s>=0&&x-s<w)d[i]=Math.min(d[i],d[i-s]+1);
    }
  }
  const data=Uint8Array.from(d,v=>Math.min(255,Math.round(v*255/(m*esc))));
  const tex=new T.DataTexture(data,w,h,T.RedFormat,T.UnsignedByteType);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  const largura=w/esc,altura=h/esc,esp=Math.min(z,e.raio*.38);
  const caixa=new T.BoxGeometry(largura,altura,2*(esp+m)).translate(l-m+largura/2,base+altura/2,0);
  const out={tex,caixa,origem:new T.Vector3(l-m,base,-esp-m),dim:new T.Vector3(largura,altura,2*(esp+m)),fim:y,esp,m};
  cache.set(g,out);
  g.addEventListener('dispose',()=>{tex.dispose();caixa.dispose();cache.delete(g)});
  return out;
}

const vert=`
  varying vec3 p,olho;
  void main(){
    p=position;
    olho=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const frag=`
  varying vec3 p,olho;
  uniform sampler2D mapa,crista;
  uniform vec3 origem,dim,escuro,cor,quente;
  uniform float guarda,fim,esp,m,tempo,estilo,lado,carga;
  float sat(float a){return clamp(a,0.,1.);}
  float linha(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
  float triangulo(float a){return abs(2.*fract(a)-1.);}
  void main(){
    // Procura o ponto da coroa mais perto do metal ao longo do raio da câmera.
    vec3 dir=normalize(p-olho);
    vec3 para=mix(origem,origem+dim,step(vec3(0.),dir));
    vec3 seg=abs(para-p)/max(abs(dir),vec3(.00001));
    float fimRaio=min(min(seg.x,seg.y),seg.z);
    float minimo=5.;
    vec3 q=p;
    for(int i=0;i<15;i++){
      vec3 x=p+dir*(fimRaio*(float(i)+.5)/15.);
      float dxy=texture2D(mapa,(x.xy-origem.xy)/dim.xy).r*m;
      float dz=max(0.,abs(x.z)-esp*.83);
      float d2=dxy*dxy+dz*dz;
      if(d2<minimo){q=x;minimo=d2;}
    }
    // Refino no entorno do mínimo para não imprimir os passos do raio no contorno.
    float passo=fimRaio/45.;
    for(int j=0;j<3;j++){
      vec3 centro=q;
      for(int i=0;i<2;i++){
        vec3 x=centro+dir*passo*(i==0?-1.:1.);
        float d=texture2D(mapa,(x.xy-origem.xy)/dim.xy).r*m;
        float dz=max(0.,abs(x.z)-esp*.83);
        float r2=d*d+dz*dz;
        if(r2<minimo){q=x;minimo=r2;}
      }
      passo*=.39;
    }
    float dist=sqrt(minimo)/(m/1.62);
    float u=(q.y-guarda)/(fim-guarda);
    float raiz=smoothstep(-.034,.124,u);
    if(dist>1.49||raiz<.002)discard;
    vec3 proj=p-dir*dot(p-vec3(.0,q.y,.0),dir);
    float a=atan(proj.z+.0001,proj.x+.0001);
    float t=tempo,signo=lado<0.?1.9:0.;
    float sopro=(.855+.084*cos(t*4.3)+.10*carga)*(.12+.88*(1.-smoothstep(.68,1.06,u)));
    float r=dist/(sopro*(.32+.68*raiz));
    float v=u-.29*t;
    float onda=sin(v*18.+a*2.+signo)+.52*sin(37.*v+a*3.-t*1.8)+.27*sin(65.*v+4.*a);
    float corte,veio,filo;float janela=1.,calor=0.;
    if(estilo<.5){
      // Campeão: língua de fogo recurvada, com janelas de carvão e um segundo fio solto.
      float curva=r*(.68+.85*r);
      float vento=v-.32*r+.099*r*r;
      float ch=sin(17.*vento+curva+2.*a)+.54*sin(vento*38.+curva*1.4-3.*a+t);
      float estira=.045*sin(5.*t+a+u*7.)+.033*sin(11.*u-t*4.);
      float x=.07+.83*u+estira-.149*r+.044*sin(r*4.+a+3.*t);
      vec4 fogo=texture2D(crista,vec2(x,.311+.363*r+.032*r*ch));
      calor=fogo.g;
      janela=.42+.58*fogo.a;
      corte=max(.25+.092*ch+.055*onda,.14+.93*fogo.a+.061*ch);
      veio=linha(r-.65-.23*sin(vento*13.+a*2.+curva),.047)*smoothstep(-.21,.92,ch+.38);
      filo=.68*linha(r-corte+.11,.094)+.66*calor;
    }else if(estilo<1.5){
      // Cavaleiro Arcano: geada facetada em torno da lança e do machado lateral.
      float setor=u*3.8-.92*r+.21*sin(a*2.)-.19*t;
      float diamante=triangulo(setor)+.59*triangulo(3.3*u-2.*q.x+t*.46);
      corte=.93-.49*diamante+.035*onda;
      janela=.64+.32*triangulo(setor-.21);
      calor=.34*linha(r+.12*diamante-.57,.056);
      veio=linha(r+diamante*.46-1.05,.032)*smoothstep(.45,.72,corte);
      filo=linha(r-corte+.037,.066)+.28*linha(diamante+r-.988,.064);
    }else{
      // Alma Sombria: duas fitas de pressão em contrafase na dupla de adagas.
      float volta=10.*u-5.1*t+a+signo;
      float fio=sin(volta+.86*r);
      corte=.48+.21*fio+.083*onda;
      veio=linha(r-.68-.29*cos(volta+1.6*r),.073)*smoothstep(-.6,.29,sin(volta));
      filo=linha(r-corte+.061,.081)+.68*linha(r-.23-.19*sin(volta*2.-1.),.067);
      janela=.59+.33*smoothstep(-.3,.78,fio);
      calor=.21*filo;
    }
    float pele=smoothstep(-.069,.04,corte-r);
    float borda=linha(r-.091,.106);
    float pulso=linha(u-fract(.63*t)*1.5+.15,.21);
    vec3 tinta=mix(escuro*.54,cor,sat(.13+.83*(corte-r)+.73*filo));
    tinta=mix(tinta,quente,.48*borda);
    tinta+=calor*cor*.83+quente*.4*calor*calor;
    tinta+=cor*(.69*veio+.48*filo+pulso*.48)+quente*(.48*borda+.21*veio);
    float alpha=max(.32*exp(-2.6*r),max((.89*pele+.11*filo)*janela,.99*veio));
    alpha=max(alpha,.88*borda)*raiz*smoothstep(.001,.055,dist);
    alpha*=1.-smoothstep(1.01,1.37,r);
    if(alpha<.006)discard;
    gl_FragColor=vec4(tinta,alpha);
  }`;

class Aura {
  constructor(p){this.p=p;this.pecas=[]}
  preparar(B,estilo){
    const g=this.p.el.tipos[B.corpo]?.g;
    if(this.molde===g)return;
    this.molde=g;
    for(const o of this.pecas){o.removeFromParent();o.material.dispose()}
    this.pecas.length=0;this.paleta='';
    if(!g)return;
    const d=campo(g,estilo);
    if(!d)return;
    for(const osso of B.G.par?[13,14]:[13]){
      const uniforms={crista:{value:BT.cristaFogo},mapa:{value:d.tex},origem:{value:d.origem},dim:{value:d.dim},
        esp:{value:d.esp},m:{value:d.m},fim:{value:d.fim},guarda:{value:estilo.guarda},
        tempo:this.p.ef.uT,estilo:{value:estilo.k},lado:{value:osso===13?1:-1},carga:{value:0},
        escuro:{value:new T.Color()},cor:{value:new T.Color()},quente:{value:new T.Color()}};
      const material=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,
        transparent:true,depthWrite:false});
      const o=new T.Mesh(d.caixa,material);
      o.userData.osso=osso;o.name='Chama • '+B.tipo+' • '+osso;
      o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=8;
      this.p.img.cena.add(o);this.pecas.push(o);
    }
  }
  ocultar(){for(const o of this.pecas)o.visible=false}
  atualizar(b,B){
    const p=this.p,heroi=b.run.heroi,povo=b.run.povo;
    const e=estilos[heroi];if(!e||B.off<0)return;
    this.preparar(B,e);
    const escolha=BT.coresDaAura?.({heroi,povo,arma:b.run.arma});
    const extra=Array.isArray(escolha)&&escolha.length===3&&escolha.every(v=>/^[0-9a-f]{6}$/i.test(v));
    const pal=extra?escolha:e.cores;
    const chave=extra?pal.join(''):heroi+'/'+povo;
    for(const o of this.pecas){
      const d=p.el.dados,i=B.off+12*o.userData.osso,U=o.material.uniforms;
      o.matrix.set(d[i],d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],d[i+6],d[i+7],
        d[i+8],d[i+9],d[i+10],d[i+11],0,0,0,1);
      o.matrixWorldNeedsUpdate=true;o.visible=true;
      U.carga.value=+(b.run.chama>=200);
      if(this.paleta!==chave){
        const matiz=BT.POVOS[povo]?.cor;
        U.escuro.value.set('#'+pal[0]);U.cor.value.set('#'+pal[1]);U.quente.value.set('#'+pal[2]);
        if(!extra && matiz && povo!=='humano'){
          const tom=new T.Color('#'+matiz);
          U.escuro.value.lerp(tom,.15);U.quente.value.lerp(tom,.29);
        }
      }
    }
    this.paleta=chave;
  }
}
BT.AuraDaChama=Aura;
})(window.BT,window.THREE);
