// Bonfire Nexus • Tremaynor III. O navio do estaleiro é o próprio chefe.
// A simulação só fornece referências de leitura. Posição lógica, golpes e colisores
// permanecem com a batalha. O piloto entrega o relógio pelo gancho do palco.
(function(B){
'use strict';
if(typeof B.criarNau!=='function')return;
const original=B.criarNau;
const {abs,cos,sin,PI,sqrt,max,min,hypot}=Math;
const sat=u=>max(0,min(1,u)),s=u=>(u=sat(u),u*u*(3-2*u)),mix=(a,b,t)=>a+(b-a)*t;
const Z=6.72;
B.criarNau=function(T){
  const nau=original(T), grupo=nau.grupo, piso=grupo.getObjectByName('Convés e marchetaria');
  if(!piso)return nau;
  const mastro=grupo.getObjectByName('Mastreação');
  const partes=grupo.children.filter(m=>m.geometry&&m!==piso);
  const aberto={value:0},brilho={value:0},tempo={value:0},origem={value:new T.Vector2()};
  let torce=0,sobe=0,pressao=0;
  // Três modos partilhados pela madeira, enfeites, aparelho, pano e lanternas.
  // O movimento de flâmula do estaleiro continua sobre a base, antes do morph.
  // A língua de embarque, os dois cabeços e o chão das superestruturas ficam presos.
  function bases(x,y,z,a,b,c,k){
    // Cada vigia sobre o braço lateral sobe inteira com sua base. A gaiola,
    // o vidro e o telhadinho pertencem a lotes distintos da nau.
    if(abs(abs(x)-24.91)<1.01&&y>-.11&&y<6.5&&z>-13&&z<27.5){
      y=.47;
      x=Math.sign(x)*24.91;
    }
    const u=z-Z,q=max(-1,min(1,u/15)), ponta=s((abs(u)-28)/39);
    const livre=max(ponta,s((abs(y)-1.65)/8));
    const lado=s((-x-18)/4)*s((abs(y)-.2)/2.1)*s((31-abs(u))/11);
    a[k]=-.186*y*q*s((abs(y)-1.64)/2.7)+q*ponta*3.9;
    a[k+1]=q*(.212*x*livre+2.2*ponta);
    a[k+2]=-.024*x*livre;
    b[k]=.048*y*s((abs(y)-1.7)/4);
    b[k+1]=ponta*5.1+livre*(.017*y);
    b[k+2]=-.077*y*s((abs(y)-1.7)/4)-ponta*2.1;
    c[k]=-lado*2.55;c[k+1]=lado*(y>0?.8:-1.1);c[k+2]=lado*.05*u;
  }
  for(const m of partes){
    const g=m.geometry,p=g.attributes.position.array,a=new Float32Array(p.length),b=new Float32Array(p.length),c=new Float32Array(p.length);
    for(let i=0;i<p.length;i+=3)bases(p[i],p[i+1],p[i+2],a,b,c,i);
    g.morphTargetsRelative=true;g.morphAttributes.position=[a,b,c].map(v=>new T.BufferAttribute(v,3));
    m.updateMorphTargets();if(!g.boundingSphere)g.computeBoundingSphere();g.boundingSphere.radius+=34;
  }
  // Os enfrechates foram construídos apoiados por interpolação nos cabos
  // retos de cada bordo. Interpolar depois da torção, pelos próprios terminais.
  // O mesmo se aplica aos dois estais entre mastros, para não criar cotovelos.
  function enxarcia(){
    const g=mastro.geometry,P=g.attributes.position,A=g.morphAttributes.position;
    let escadas=0,estais=0;
    function traduz(i,j,t,out){
      for(let r=0;r<3;r++)for(let k=0;k<3;k++){
        const D=A[r].array;out[3*r+k]=mix(D[3*i+k],D[3*j+k],t);
      }
    }
    function grava(i,v){for(let r=0;r<3;r++)A[r].setXYZ(i,v[r*3],v[r*3+1],v[r*3+2]);}
    for(let i=6;i<P.count-3;i+=3){
      if(abs(abs(P.getX(i+3))-1.84)<.0004&&abs(P.getX(i))>13&&
          [54.13,67.13,51.13].some(y=>abs(y-P.getY(i+3))<.0004)){
        const j=i+3*252, inicio=j+54;
        if(inicio+21*36>P.count||abs(P.getX(j+3)-P.getX(i+3))>.001||abs(P.getY(j+3)-P.getY(i+3))>.001||
          abs(P.getZ(j)-P.getZ(i))<4||abs(P.getZ(i+252)-P.getZ(i))>3)continue;
        const u=[],v=[];
        for(let h=0;h<21;h++){
          const t=(.056+.036*h-.034)/.966;
          const z=mix(P.getZ(i),P.getZ(i+3),t),w=mix(P.getZ(j),P.getZ(j+3),t);
          traduz(i,i+3,t,u);traduz(j,j+3,t,v);
          for(let k=inicio+h*36;k<inicio+h*36+36;k++){
            grava(k,abs(P.getZ(k)-z)<abs(P.getZ(k)-w)?u:v);
          }
        }
        escadas++;i=j+51;
      }
      if(abs(P.getX(i))<.001&&(abs(P.getY(i)-75)<.001||abs(P.getY(i)-119)<.001)){
        const j=i+5*48+3;
        if(j>=P.count||abs(P.getY(j)-(P.getY(i)<80?121:91))>.001||abs(P.getX(j))>.001)continue;
        const v=[];
        for(let k=0;k<6;k++)for(let l=0;l<48;l++){
          const m=l%12;
          const u=(k+([1,2,3,9,10,11].includes(m)?1:0))/6;
          traduz(i,j,u,v);grava(i-6+48*k+l,v);
        }
        estais++;i=j;
      }
    }
    return {escadas,estais};
  }
  const amarras=enxarcia();
  // Os dois gonzos originais são o eixo de rotação. Cada metade da grade do
  // traquete vem em 18 prismas + 2 chapas e 2 pinos, seguidos pelo ferrolho.
  function escotilha(){
    const grade=grupo.getObjectByName('Portaló, balaustrada, escotilha e escadas');
    const luzes=grupo.getObjectByName('Luzes');
    const p=grade.geometry.attributes.position,l=luzes.geometry.attributes.position;
    const fim=p.count, porta=18*36+2*(36+8*12), fecho=fim-36-8*12,ini=fecho-porta*2;
    // A segurança também vale se o estaleiro voltar a ordenar os lotes.
    const confere=(i,x,y,z)=>Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z)<.004;
    if(ini<0)return ()=>{};
    for(let i=ini;i<fim;i++){
      if(abs(p.getX(i))>4.0||abs(p.getZ(i)-27.15)>2.06||p.getY(i)<.168||p.getY(i)>.63)return ()=>{};
    }
    for(let lado of [-1,1]){
      const base=lado<0?ini:ini+porta;
      for(let j=0;j<2;j++){
        const f=base+18*36+j*132+36;
        if(!confere(f+6,3.73*lado,.47,27.15+(j?1:-1)*1.39-.22))return ()=>{};
      }
    }
    const selecao=[], orig=[];
    function salva(a,i,lado,ferro=false){
      selecao.push([a,i,lado,ferro]);orig.push([a.getX(i),a.getY(i),a.getZ(i)]);
    }
    for(let i=ini;i<fim;i++){
      const lado=i<ini+porta?-1:1;
      const pin=i<fecho&&((i-ini)%porta>=18*36)&&((i-ini-18*36)%132>=36);
      if(!pin)salva(p,i,lado,i>=fecho);
    }
    for(let i=0;i<l.count;i++)if(abs(l.getX(i))<4&&abs(l.getZ(i)-27.15)<2.2&&abs(l.getY(i)-.421)<.001)salva(l,i,Math.sign(l.getX(i)));
    let anterior=0;
    return function(u){
      if(u===anterior)return;
      anterior=u;const ang=s((u-.24)/.76)*1.16,ca=cos(ang),sa=sin(ang);
      for(let k=0;k<selecao.length;k++){
        const [a,i,lado,ferro]=selecao[k],[x,y,z]=orig[k];
        const dx=x-lado*3.73+(ferro?s(u/.22)*.96:0),dy=y-.47+(ferro?.19*sin(PI*sat(u/.22)):0);
        a.setXYZ(i,lado*3.73+ca*dx+lado*sa*dy,.47-lado*sa*dx+ca*dy,z);
      }
      p.needsUpdate=l.needsUpdate=true;aberto.value=s(u/.7);
    };
  }
  const tampa=escotilha();
  const iluminar=(m,decl,vtx,frag)=>{
    const previo=m.onBeforeCompile;
    m.onBeforeCompile=function(programa,r){
      previo.call(this,programa,r);
      Object.assign(programa.uniforms,{uFenda:brilho,uLivre:aberto,uSeg:tempo,uRasgo:origem});
      programa.vertexShader=decl+'\n'+programa.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vtx);
      programa.fragmentShader='uniform float uFenda,uLivre,uSeg; uniform vec2 uRasgo; varying vec3 vTabua;\n'+programa.fragmentShader
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+frag);
    };
    m.customProgramCacheKey=()=>decl+'/tremaynor-1';
  };
  iluminar(mastro.material,'varying vec3 vTabua;','vTabua=position;',`
    if(uLivre>0.0 && abs(vTabua.x)<3.72 && abs(vTabua.z-27.15)<2.08 && abs(vTabua.y-.2465)<.006){
      // Profundidade óptica pelo raio do observador, no próprio forro da
      // escotilha. A luz incide no estrado e recorta os quatro lados da caixa.
      vec3 dir=normalize(vTabua-cameraPosition);
      vec2 uv=vTabua.xz-vec2(0.,27.15);
      vec2 tB=(vec2(3.72,2.08)-sign(dir.xz)*uv)/max(abs(dir.xz),vec2(.0001));
      float base=2.31/max(-dir.y,.001),parede=min(tB.x,tB.y);
      float t=min(base,parede),fundo=-t*dir.y;
      vec2 coord=uv+t*dir.xz;
      float x=tB.y<tB.x?coord.x:coord.y;
      float l=parede<base?fundo:coord.x+.85;
      float veio=fract(l*2.36);
      float facho=1.06-.41*abs(coord.x)/3.72;
      float luz=.5+.42*sin(coord.x*1.2-.82)+.08*cos(2.*coord.y+uSeg*3.);
      vec3 madeira=vec3(.59,.21,.055)*(.68+.16*sin(l*163.+sin(x*1.74))+.088*cos(x*9.1));
      if(parede<base){
        madeira*=mix(.12,1.23,smoothstep(.0,2.13,fundo));
        if(abs(fract(x*.415)-.5)<.052)madeira*=.19;
        if(abs(fundo-.42)<.098)madeira*=.28;
        if(tB.y<tB.x&&abs(x)<.97){
          if(abs(x)>.8)madeira=vec3(.133,.041,.022);
          else if(abs(veio-.5)<.149)madeira=vec3(.38,.17,.048);
          else madeira*=.22;
        }
      }else madeira*=1.29;
      madeira*=mix(.46,1.,smoothstep(.00,.085,veio));
      totalEmissiveRadiance+=uLivre*(madeira+vec3(1.45,.57,.083)*luz*facho*smoothstep(.03,2.8,fundo)*.74);
    }
    if(uFenda>0.0 && abs(vTabua.x)>20.6 && vTabua.y<4.5){
      float veta=vTabua.y*.87+.044*sin(vTabua.z*2.1)+.151*sin(vTabua.z*.71);
      float janela=pow(max(0.,sin(vTabua.z*.56-uSeg*1.45+vTabua.y)),2.);
      totalEmissiveRadiance+=vec3(.07,1.69,1.46)*uFenda*janela*(1.-smoothstep(.02,.09,abs(fract(veta)-.5)));
    }`);

  // Retriangula o único convés nas balizas existentes, com os UV do atlas original.
  // Nenhuma face extra de piso nem superfície duplicada na rosa dos ventos.
  function tablado(){
    const velho=piso.geometry,p=velho.attributes.position;
    const faixas=150,col=faixas+1,P=[],U=[],I=[];
    let n=0;
    for(let k=0;k<p.count;k+=6){
      const z0=p.getZ(k),z1=p.getZ(k+1),f=Math.ceil((z1-z0)/.322);
      for(let j=k?1:0;j<=f;j++){
        const z=mix(z0,z1,j/f),r=-mix(p.getX(k),p.getX(k+1),j/f);
        for(let i=0;i<col;i++){
          const x=(2*i/faixas-1)*r;
          P.push(x,0,z);U.push((x+22.53)/45.06,1-(z+23)/57.4);
          if(i&&n){const a=col*n+i;I.push(a-col-1,a-1,a,a-col-1,a,a-col);}
        }
        n++;
      }
    }
    const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(P,3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',pos);g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
    g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=2;piso.geometry=g;velho.dispose();
    iluminar(piso.material,'varying vec3 vTabua; // marchetaria','vTabua=position;',`
      if(uFenda>0.0){
        float faixa=(vTabua.x+22.53)/.9012;
        float gume=(1.-smoothstep(.013,.05+fwidth(faixa)*.35,abs(fract(faixa)-.5)))*(1.-smoothstep(.022,.13,fwidth(faixa)));
        float veio=smoothstep(.25,.9,sin(floor(faixa)*76.52+vTabua.z*.84+uSeg*1.55));
        float rasgo=smoothstep(.019,.073,-vTabua.y);
        float curva=smoothstep(.06,.29,vTabua.y);
        totalEmissiveRadiance+=vec3(.065,1.46,1.31)*uFenda*(.38*gume*veio*(1.-smoothstep(1.5,6.4,distance(vTabua.xz,uRasgo)))+1.7*rasgo+.76*curva*gume);
      }`);
    let sujo=false;
    const normais=g.attributes.normal;
    const usados=new Int32Array(pos.count);let tocados=0;
    function alisar(i){
      const p=pos.array,k=i*3,passo=col*3;
      const a=(p[k-2]-p[k+4])/(p[k+3]-p[k-3]);
      const c=(p[k-passo+1]-p[k+passo+1])/(p[k+passo+2]-p[k-passo+2]);
      const fator=1/sqrt(1+a*a+c*c);
      normais.setXYZ(i,a*fator,fator,c*fator);
    }
    return function(heroi,forca,ox,oz,yaw,ataque){
      if(!forca&&!sujo)return;
      const p=pos.array,sx=sin(yaw),cz=cos(yaw);
      const v=ataque?.v,a=v?instante(ataque):-1;
      const lin=ataque?.id==='empurrao'&&a>-.14&&a<.3, leque=ataque?.id==='chave'&&a>-.14&&a<.3;
      const px=v?sin(v.yaw):0,pz=v?cos(v.yaw):1, ponta=lin?min(v.raio-1,a*6.5/.16+1):0;
      const giro=leque?angulo(v,a):0;
      const bate=a<0?0:1-s(a/.113);
      const limite=leque?cos(v.medida*PI/180):0;
      const ex=heroi?.x||0,ez=heroi?.z||0;
      for(let k=0;k<tocados;k++){
        const j=usados[k];p[3*j+1]=0;
        normais.setXYZ(j,0,1,0);normais.setXYZ(j-1,0,1,0);normais.setXYZ(j+1,0,1,0);
        normais.setXYZ(j-col,0,1,0);normais.setXYZ(j+col,0,1,0);
      }
      tocados=0;
      const alcance=(lin||leque)?v.raio+1.6:2.2, mx=lin||leque?v.x:ox,mz=lin||leque?v.z:oz;
      const lo=max(0,Math.floor((mx-alcance+22)/.31)),hi=min(col,Math.ceil((mx+alcance+23)/.287));
      for(let fila=1;fila<n-1;fila++){
        if(abs(mz-p[fila*col*3+2])>alcance)continue;
        for(let j=lo;j<hi;j++){
        const i=(fila*col+j)*3;
        const x=p[i],z=p[i+2],dx=x-ox,dz=z-oz;
        let h=0;
        if(forca&&abs(x)<20&&abs(z-Z)<17.1){
          if(abs(dx)<2&&abs(dz)<2){
            const d=abs(dx*cz-dz*sx);
            h=s((1.62-abs(dx*sx+dz*cz))/.52)*(.14*s(1-abs(d-.39)/.27)-.102*s((.33-d)/.25));
          }
          if(lin||leque){
            const u=(x-v.x)*px+(z-v.z)*pz,w=(x-v.x)*pz-(z-v.z)*px;
            if(lin&&u>=-.5&&u<v.raio&&abs(w)<v.medida){
              const r=s((v.medida-abs(w))/.24)*s((u+.5)/.45)*s((v.raio-u)/.34);
              h+=r*((.19+.085*cos(x*6.97))*bate+s(1-abs(u-ponta)/1.86)*(.48+.14*cos(x*6.97))*s((a+.14)/.18)*(1-s((a-.16)/.14)));
            }else if(leque&&u>0){
              const r=sqrt(u*u+w*w);
              if(r<v.raio&&u>r*limite){
                const dentro=s((v.raio-r)/.31)*s((u-r*limite)/.21);
                const onda=s(1-abs(w*cos(giro)-u*sin(giro))/1.06)*s((a+.14)/.15)*(1-s((a-.086)/.12));
                h+=dentro*s(r/.84)*((.21+.073*cos(x*6.97))*bate+.31*onda);
              }
            }
          }
          if(h)h*=forca*s(19.88-abs(x))*s(17.04-abs(z-Z))*s(34.22-abs(x)-abs(z-Z))*s(((x-ex)**2+(z-ez)**2-.16)/.53);
        }
        if(h){p[i+1]=h;usados[tocados++]=i/3;}
        }
      }
      for(let k=0;k<tocados;k++){
        const j=usados[k];alisar(j);alisar(j-1);alisar(j+1);alisar(j-col);alisar(j+col);
      }
      pos.needsUpdate=normais.needsUpdate=true;sujo=!!forca;
    };
  }
  const pisoVivo=tablado();
  // Um lote para todas as peças que aparecem durante o golpe. A seção de cada
  // cabo segue a tangente da curva, inclusive quando cai na vertical das vergas.
  function talha(){
    const g=new T.BufferGeometry(),N=24000;
    const P=new T.BufferAttribute(new Float32Array(3*N),3),C=new T.BufferAttribute(new Float32Array(3*N),3),I=new T.BufferAttribute(new Uint16Array(6*N),1);
    const D=new T.BufferAttribute(new Float32Array(3*N),3);g.setAttribute('torcal',D);
    for(const a of [P,C,I,D])a.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',P);g.setAttribute('color',C);g.setIndex(I);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    m.visible=false;m.frustumCulled=false;m.castShadow=true;m.name='Tremaynor | Enxárcia e ruptura';piso.add(m);
    m.material.onBeforeCompile=function(shader){
      shader.uniforms.uJogador=B.FOCO;
      shader.vertexShader='attribute vec3 torcal; varying vec3 vOlho; varying vec3 vPeca;\n'+shader.vertexShader
       .replace('#include <project_vertex>','#include <project_vertex>\nvOlho=mvPosition.xyz; vPeca=torcal;');
      shader.fragmentShader='varying vec3 vOlho; varying vec3 vPeca; uniform vec4 uJogador;\n'+shader.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
         if(dot(vPeca.xy,vPeca.xy)>.1){
           float v=atan(vPeca.x,vPeca.y)*3.+vPeca.z*12.5;
           float curva=sin(v)*.5+.5;
           float contraste=1.-smoothstep(.086,.43,fwidth(vPeca.z));
           diffuseColor.rgb*=mix(.88,.41+.84*curva+.22*pow(curva,6.),contraste);
         }
         vec3 eixo=(viewMatrix*vec4(uJogador.xyz,1.)).xyz;
         float m=max(length(eixo),.001),longe=dot(eixo/m,vOlho);
         if(uJogador.w>0.&&longe<m-.44&&longe>0.){
           float r=length(vOlho-longe*eixo/m);
           float vis=smoothstep(1.31,4.66,length(vOlho))*smoothstep(.87,2.61,r);
           if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>vis)discard;
         }`);
    };
    const cores=new Map();
    let n=0,i=0;
    function ponto(x,y,z,cor,f){
      let rgb=cores.get(cor);
      if(!rgb){rgb=new T.Color(cor);cores.set(cor,rgb);}
      P.setXYZ(n,x,y,z);C.setXYZ(n++,rgb.r*f,rgb.g*f,rgb.b*f);
    }
    function lado(a,b,c){I.setXYZ(i,a,b,c);i+=3}
    function junta(j,r){
      const a=n-r,b=a-r;
      for(let k=0;k<r;k++){
        const h=(k+1)%r;
        if(j){lado(a+k,b+k,b+h);lado(b+h,a+h,a+k);}
        else if(k>=1&&k+1<r)lado(a,a+k,a+h);
      }
    }
    const axis=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3(),up=new T.Vector3(0,1,0),leste=new T.Vector3(1,0,0);
    const pts=Array.from({length:128},()=>new T.Vector3());
    function tubo(f,div,r,cor,raio,torcal=false){
      let metros=0;
      for(let j=0;j<=div;j++)f(pts[j],j/div);
      for(let j=0;j<=div;j++){
        const q=pts[j],t=j/div;
        if(j)metros+=pts[j].distanceTo(pts[j-1]);
        axis.subVectors(pts[min(div,j+1)],pts[max(0,j-1)]).normalize();
        if(j===0)U.crossVectors(axis,abs(axis.y)>.9?leste:up).normalize();
        V.crossVectors(axis,U).normalize();U.crossVectors(V,axis).normalize();
        const diam=raio(t,j),tinta=cor(t,j);
        for(let k=0;k<r;k++){
          const a=k*2*PI/r+(torcal?j*.56:0),b=cos(a),c=sin(a);
          const dx=U.x*b+V.x*c,dy=U.y*b+V.y*c,dz=U.z*b+V.z*c;
          D.setXYZ(n,torcal?b:0,torcal?c:0,metros);
          ponto(q.x+dx*diam,q.y+dy*diam,q.z+dz*diam,tinta,(.66+.36*dy+.14*dx+.06*dz)*(torcal&&k%2===1?.84:1));
        }
        junta(j,r);
      }
      for(let k=1;k+1<r;k++)lado(n-r,n-r+k,n-r+k+1);
    }
    // Tábuas espessas com cavilhas de latão e face interna iluminada. O pé
    // continua abaixo da água do porão, no mesmo eixo do aviso.
    function prancha(x,z,angulo,w,d,h,deriva,curva,cor){
      const X=cos(angulo),Z=-sin(angulo);
      for(let j=0;j<=6;j++){
        const v=[0,.19,.65,.82,.92,.96,1][j],r=1-.22*v*v;
        const y=mix(-.23,h,v),a=deriva*v*v,b=curva*v*v;
        for(let k=0;k<8;k++){
          const u=a+[1,1,.82,-.82,-1,-1,-.82,.82][k]*w*.5*r;
          const q=b+[.57,-.57,-1,-1,-.57,.57,1,1][k]*d*.5;
          D.setXYZ(n,0,0,0);
          ponto(x+u*X-q*Z,y,z+u*Z+q*X,
            j===6?0xecbd7c:j===4?0xf1bc72:j===3?0x44253a:j===1?0x51ebcd:cor,
            k===2||k===3?.34:k===6||k===7?1:.55);
        }
        junta(j,8);
      }
      for(let k=1;k<7;k++)lado(n-8,n-8+k,n-7+k);
    }
    return {tubo,prancha,iniciar(){i=n=0;},finalizar(){
      m.visible=i>0;if(i){g.setDrawRange(0,i);P.needsUpdate=C.needsUpdate=I.needsUpdate=D.needsUpdate=true;}
    }};
  }
  const arte=talha();
  const vA=new T.Vector3(),vB=new T.Vector3(),a=[],b=[],c=[];
  function verga(v,pop,x){
    const y=pop?62:46,z=(pop?-18:37.5)-.071*y+.62;
    x*=pop?32.48:24.61;bases(x,y,z,a,b,c,0);
    v.set(x+a[0]*torce+b[0]*sobe,y+a[1]*torce+b[1]*sobe,z+a[2]*torce+b[2]*sobe);
  }
  function faixas(w,t){
    const v=w.v,f=sin(v.yaw),g=cos(v.yaw),u=w.idade;
    const carga=sat(v.t/v.carga),k=u<0?s((carga-.08)/.92):1;
    const solta=u<0?0:s((u-.071)/.34);
    const baixa=u<0?Math.pow(s((carga-.68)/.32),2.6):1;
    // A lâmina de contato segue a projeção usada pelo próprio aviso.
    for(let j=-3;j<=3;j++){
      const q=j*v.passoF-(v.desl||0);
      if(abs(q)>v.raio)continue;
      const x=v.x+g*q,z=v.z-f*q;
      const invertido=g<0,disp=q/19*(invertido?-1:1);
      verga(vA,!invertido,disp);verga(vB,invertido,disp);
      // O primeiro quarto comprime o cabo junto da verga. Ele desce só no
      // intervalo marcado, com um pequeno ventre de corda antes do estalo.
      const folga=u<0?.12+2.8*(1-baixa):.099+min(.48,u*.97);
      const pressao=s(carga/.25)*(1-solta);
      const altura=mix(19,.213,baixa);
      const lateral=(1-baixa)*.69*sin(4.7*t+j);
      arte.tubo((p,r)=>{
        // Encontro parabólico entre a parte que toca o convés e o chicote
        // livre que sobe à verga. Tangentes contínuas mesmo sob tensão máxima.
        const l=abs((r-.5)*4),vinculo=l-1,raio=.096;
        const arco=vinculo<=-raio?0:vinculo>=raio?vinculo:(vinculo+raio)**2/(4*raio);
        const m=(l-arco)*(r<.5?-1:1);
        let xx=x+f*v.raio*m+g*lateral*(1-m*m),zz=z+g*v.raio*m-f*lateral*(1-m*m);
        const onda=sin(m*5.6+t*15.7+j*1.84);
        let yy=altura+(1-m*m)*folga*(.89+.53*onda);
        if(u>=0)yy+=.49*solta*onda;
        const lazo=sin(PI*r)*(1-baixa)*cos(t*8.4-r*9+j)*1.48;
        xx+=g*lazo;zz-=f*lazo;
        if(arco>0){
          const A=r<.5?vA:vB,l=arco;
          xx=mix(xx,A.x,l*l);zz=mix(zz,A.z,l*l);yy=mix(yy,A.y,l);
        }
        p.set(mix(mix(vA.x,vB.x,r),xx,pressao),
          mix(mix(vA.y,vB.y,r)-sin(PI*r)*(5+12*k),yy,pressao),
          mix(mix(vA.z,vB.z,r),zz,pressao));
      },120,10,(r,h)=>h%12===0?0xffd48c:h%12===1||h%12===11?0x674033:0xb37141,
      (r,h)=>(.111+.069*k+.047*(h%12===0))*mix(.02,1,pressao),true);
      // Duas voltas de cabo em torno de cada verga e sua abraçadeira.
      for(const [p,re] of [[vA,!invertido],[vB,invertido]]){
        const alt=.68-abs(disp)*.36;
        arte.tubo((q,r)=>{
          const a=4.4*PI*r+PI,d=(r-.5)*.75;
          q.set(p.x+d,p.y+cos(a)*alt+d*(re?-.212:.212)*torce,p.z+sin(a)*alt);
        },28,6,()=>0xcc9348,()=>pressao*.118,true);
      }
    }
  }
  const instante=w=>w.idade<0?min(-.00001,w.v.t-w.v.carga):w.idade;
  const angulo=(v,u)=>(s((u+.112)/.224)*2-1)*v.medida*PI/180*.861;
  function viga(w){
    const v=w.v,f=sin(v.yaw),g=cos(v.yaw),u=instante(w);
    if(u<-.14||u>.214)return;
    if(w.id==='empurrao'){
      for(let j=0;j<10;j++){
        const d=(j+.58)*v.raio/10,t=u+.037-max(0,(d-1.12)*.16/6.5);
        const forca=max(s((t+.085)/.117)*(1-s((t-.037)/.137)),.237*s((u+.037)/.037)*(1-s(u/.154)))*(1-s((u-.169)/.045));
        if(forca<.003)continue;
        for(let lado of [-1,1]){
          const q=lado*v.medida*(.54+.05*cos(j));
          const h=(1.27+.52*sin(j*4.13))*forca;
          arte.prancha(v.x+f*d+g*q,v.z+g*d-f*q,v.yaw,.81,.56,h,-lado*forca*.37,.57*forca,j%2?0x995239:0xc47542);
        }
      }
    }else if(w.id==='chave'){
      const a=v.yaw+angulo(v,u);
      const h=s((u+.128)/.119)*(1-s((u-.081)/.109));
      for(let j=0;j<7;j++){
        const d=v.raio*(.245+j*.111);
        arte.prancha(v.x+sin(a)*d,v.z+cos(a)*d,a,.34,.51,h*(.91+.52*j/6+.12*sin(j*1.2)),h*.48,h*.22,j%2?0x893d33:0xbd6646);
      }
      for(let j=0;j<2;j++)arte.tubo((p,u)=>{
        const d=v.raio*(.2+.72*u),q=h*(.49-.24*j);
        p.set(v.x+sin(a)*d+cos(a)*q,h*(.91+.39*u-.42*j)-.105,v.z+cos(a)*d-sin(a)*q);
      },11,6,()=>j?0x7e4231:0xe3a858,()=>.127*h);
    }
  }
  function agua(w,t){
    const v=w.v,f=sin(v.yaw),g=cos(v.yaw),h=w.jato;
    if(h<=.001)return;
    const tinta=[0x38cee4,0xc5fafe,0x9cfffa,0x54dbff,0x55e6e1,0xdbffff,0x8bf4ee,0x32badb];
    for(let j=0;j<8;j++){
      const fio=j>0,an=j*2.47;
      arte.tubo((p,l)=>{
        const d=.14+(v.raio-.18)*l*h;
        const a=an+3.15*l-6.6*t,r=fio?.15+l*.57:.025;
        const q=sin(a)*r*(1+.14*sin(l*13-t*7));
        p.set(v.x+d*f+q*g,h*(.42+.76*sin(l*PI)+r*cos(a)+.065*sin(l*18-t*17)),v.z+d*g-q*f);
      },26,fio?5:10,()=>tinta[j],l=>
        h*(fio?.061+.036*cos(21*l-t*26+j):.31+.14*l+.04*sin(17*l-t*14))*s((1-l)/.083));
    }
    // Espuma confinada à extremidade do jorro.
    for(let j=0;j<19;j++){
      const u=(t*2.78+j*.618)%1;
      const d=(v.raio-.85)*h-.54*u,q=sin(j*4.1)*(.41+u*.9);
      arte.tubo((p,r)=>{
        const a=u+r*.087;
        p.set(v.x+d*f+q*g,h*(.4+3.95*a*(1-a)*(j%3*.35+.46)),v.z+d*g-q*f);
      },2,4,()=>j%2?0x68ebff:0xe8ffff,r=>h*(.1-.05*r));
    }
  }
  let acordou=false,morreu=false,abre=0,vida=0,ex=0,ez=Z,yaw=0;
  let principal=null,eco=null,dono=null;
  const observar=(id,v)=>({id,v,idade:-1,jato:0});
  function pulsoDoCasco(e,b,t,dt){
    dt=min(.1,max(0,dt||0));
    if(!e&&!acordou)return;
    if(e&&e.est!=='cai'&&!e.morto){acordou=true;morreu=false;}
    else if(acordou)morreu=true;
    if(!acordou)return;
    const parado=morreu||e.est==='tonto'||e.est==='quebrado';
    const fase=(e?.fase||1)-1;
    if(!morreu){ex=e.x;ez=e.z;yaw=e.yaw;}
    vida=sat(vida+dt*(morreu?-1.14:1.93));
    abre=sat(abre+dt*(morreu?.92:-1.33));tampa(abre);
    if(dono!==e){principal=eco=null;dono=e;}
    // Quebrar a postura cancela o golpe em preparação. A segunda passagem
    // já armada, porém, é autônoma em b.avisos até disparar ou ser cancelada.
    if(parado)principal=null;
    if(morreu)eco=null;
    else{
      if(!parado&&e.aviso&&e.aviso!==principal?.v&&(e.est==='carrega'||e.est==='sopra')){
        principal=observar(e.g.id,e.aviso);
      }
      for(const v of b.avisos)if(!v.fora&&v.de===e.id&&v.eco&&v.solto&&v!==eco?.v)eco=observar('valvula',v);
    }
    if(eco&&!eco.v.bateu&&!b.avisos.includes(eco.v))eco=null;
    for(const w of [principal,eco])if(w){
      if(w.idade>=0)w.idade+=dt;
      else if(w.v.bateu||w.v.ativo||w.v.fora)w.idade=0;
      if(w.id==='mangueira')w.jato=sat(w.jato+dt*(w.v.ativo&&!w.v.fora?18:-6));
      if((w.id==='mangueira'?w.v.fora&&!w.jato:w.idade>.42)||w.v.fora&&!w.v.bateu&&!w.v.ativo){
        if(w===principal)principal=null;else eco=null;
      }
    }
    const w=eco||principal;
    const amplitude=.83+.147*fase;
    let tensao=.114*sin(t*2.11)+.045*sin(4.7*t),impulso=.06*sin(2.8*t),press=0;
    if(!parado){
      if(w){
        const v=w.v,u=w.idade,fr=s(v.t/v.carga);
        const sinal=(w.id==='chave'||eco)?-1:1;
        const atira=w.id==='mangueira'&&u>=0;
        const forca=u<0?fr:atira?.85*w.jato:(1-s(u/.405))*cos(u*13.7);
        tensao+=sinal*forca*(atira?cos(2.61*u):1);
        impulso+=forca*(w.id==='valvula'?.97:.72);
        if(w.id==='mangueira')press=max(.0,forca);
      }else if(e.est==='entra'||e.est==='fase'){
        const k=s(e.t/.44)*(1-s((e.t-1)/.81));
        tensao+=k*cos((e.t-.45)*3.73);impulso+=k*.91;
      }
    }else {tensao=0;impulso=0;}
    const r=dt>0?1-Math.exp(-(parado?7.1:21)*dt):0;
    torce=mix(torce,tensao*amplitude*vida,r);
    sobe=mix(sobe,impulso*amplitude*vida,r);
    pressao=mix(pressao,press,r);
    if(!vida&&morreu&&abs(torce)+abs(sobe)+abs(pressao)<.001)torce=sobe=pressao=0;
    for(const m of partes){
      const a=m.morphTargetInfluences;a[0]=torce;a[1]=sobe;a[2]=pressao;
    }
    origem.value.set(ex,ez);tempo.value=t;brilho.value=vida*(.33+.17*fase+.18*abs(torce));
    pisoVivo(b.her,s(vida),ex,ez,yaw,principal);
    arte.iniciar();
    if(principal){
      if(principal.id==='valvula')faixas(principal,t);
      else if(principal.id==='mangueira')agua(principal,t);
      else viga(principal);
    }
    if(eco)faixas(eco,t);
    arte.finalizar();
    if(morreu&&!vida&&abre===1&&!torce)acordou=false;
  }
  grupo.userData.apoiosDaNau=amarras;
  grupo.userData.pulsoDoCasco=pulsoDoCasco;
  return nau;
};
})(window.BT);
