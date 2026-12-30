// Peças e superfícies do conceito de campanha. Ver build/locais-v3/CONTRATO.md.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist}=B,{PECAS,torto}=B.KITC;
const {sin,cos,atan2,hypot,min,max,abs,floor,ceil,PI}=Math,TAU=2*PI,D=[-1,1];
const ferro='273844',carvalho='573731',latao='eab354';
const bloco=(F,c,x,y,z,w,h,d,l=0,m=0)=>F.em(x,y,z).cor(c,m,l).caixa(w,h,d,0).sai();
const pau=(F,c,u,v,r,n=5,l=0)=>F.cor(c,0,l).curva([u,v],r,n);
const cabo=(F,u,v,h,r=.057,c='cc9c54')=>{
  const p=[];
  for(let i=0;i<=6;i++){const t=i/6;p.push([mist(u[0],v[0],t),mist(u[1],v[1],t)-h*4*t*(1-t),mist(u[2],v[2],t)]);}
  F.cor(c).curva(p,r,5);
};
const centro=(c,t,l=0)=>[c.ax+t*c.dx+l*c.dz,c.az+t*c.dz-l*c.dx];
const yaw=c=>atan2(c.dx,c.dz);
const cota=(c,t)=>mist(c.ya,c.yb,lim((t-c.sa-1.2)/(c.sb-c.sa-2.4),0,1));
function aro(F,c,x,y,z,r,e=.067,n=24,l=0){
  const p=[];
  for(let i=0;i<=n;i++)p.push([x+r*sin(i*TAU/n),y,z+r*cos(i*TAU/n)]);
  F.cor(c,.14,l).curva(p,e,5,{t0:0,t1:0});
}
function moita(F,c,x,y,z,r,h,n=6){
  F.em(x,y,z,0,F.S.n()*TAU).cor(c);torto(F,r,n,3,.38,h/r);F.sai();
}
function candeeiro(F,h=2.36,c='ffd482'){
  F.cor(ferro,.27).lofa([[-.32,.27],[.21,.27],[.36,.14],[h-.23,.113],[h-.21,.27],[h-.13,.34]],8);
  F.cor(c,0,2.7).lofa([[h-.14,.251],[h+.41,.32]],6);
  F.cor(ferro,.22).lofa([[h+.4,.455],[h+.53,.38],[h+.76,.095]],6);
  F.cor(latao,.47).lofa([[h+.72,.091],[h+.91,.065]],7);
  for(const i of [0,1,2]){
    const t=i*TAU/3;
    pau(F,carvalho,[sin(t)*.225,h-.17,cos(t)*.225],[sin(t)*.321,h+.43,cos(t)*.321],.038);
  }
}

// Superfície da via e recorte oblíquo nos encontros com as salas.
// Os guarda-corpos e as fundações pertencem a cada cidade.
function estrada(cen,c,cor,pad,estrutura,friso,soleira){
  const {F,K}=cen.salas[c.a],w=c.meia+.24,r=yaw(c),nivel=cen.nivel;
  const pt=(t,l,h=0)=>{const [x,z]=centro(c,t,l);return [x,cota(c,t)+h,z];};
  const corte=(s,l,d)=>{
    let a=1e4;
    const p=pt(d>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*d;
      if(k>1e-4)a=min(a,(f.d-f.nx*p[0]-f.nz*p[2])/k);
    }
    return d>0?a:c.L-a;
  };
  const ini=D.map(d=>corte(cen.P.salas[c.a],w*d,1)),fim=D.map(d=>corte(cen.P.salas[c.b],w*d,-1));
  const p=min(c.sa,...ini)-.31,q=max(c.sb,...fim)+.31;
  K.cor(cor,r);K.o=12+pad;
  for(const [i,j] of [[p,c.sa+1.2],[c.sa+1.2,c.sb-1.2],[c.sb-1.2,q]]){
    K.quad(pt(i,-w,.023),pt(j,-w,.023),pt(j,w,.023),pt(i,w,.023));
    F.cor(estrutura).quad(pt(i,w,-.615),pt(j,w,-.615),pt(j,-w,-.615),pt(i,-w,-.615));
    for(const d of D){
      const t=[pt(i,d*w,.023),pt(j,d*w,.023),pt(j,d*w,-.63),pt(i,d*w,-.63)];
      F.cor(estrutura).quad(...(d<0?t.reverse():t));
      pau(F,friso,pt(i,d*(w-.19),.06),pt(j,d*(w-.19),.06),.084,4);
      pau(F,soleira,pt(i,d*w,-.48),pt(j,d*w,-.48),.153,4);
    }
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
  return {F,K,w,r,ini,fim,pt,p,q,nivel};
}
function esplanada(cen,s,K,cor,pad,canto,topo=cor,padrao=pad){
  const y=s.y;
  cen.poligono(K,s.f,y,cor,pad);
  for(const p of s.plat){
    const l=geo.afasta(p.f,p.rampa),r=p.f.pts;
    K.o=5;K.cor(canto);
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      const pts=[[l[i][0],y+.012,l[i][1]],[l[j][0],y+.012,l[j][1]],
        [r[j][0],y+p.h,r[j][1]],[r[i][0],y+p.h,r[i][1]]];
      if((l[j][1]-l[i][1])*(r[j][0]-l[i][0])<(l[j][0]-l[i][0])*(r[j][1]-l[i][1]))pts.reverse();
      K.quad(...pts);
    }
    cen.poligono(K,p.f,y+p.h,topo,padrao);
  }
}
// A passagem acende da soleira até a pedra de luz. No meio ainda se vê o caminho.
// As duas costelas se curvam para trás. De lado a abertura conserva a profundidade.
function saida(cen,s,cor=0x8adeff){
  const {x,z}=s.saida,y=cen.P.altura(x,z),rot=atan2(s.fx,s.fz);
  const num=cen.P.ex.num,terraco=num>=23;
  // No segundo andar, o trigo e as três paredes chegam perto do fundo do portal.
  const haloFundo=cen.P.andar!==1 ? .29 : num===4 ? .1 : [10,11,14].includes(num) ? .07 : .29;
  const pos=[],info=[],idx=[];
  // Cada corte da faixa usa duas bordas e um miolo luminoso.
  function fita(n,desenha){
    for(let i=0;i<=n;i++){
      const u=i/n;
      for(let j=0;j<3;j++){
        const k=pos.length/3;
        const [X,Y,Z,t,v,l,h]=desenha(u,j);
        pos.push(X,Y,Z);info.push(t,v,l,h);
        if(i&&j)idx.push(k-4,k-1,k,k,k-3,k-4);
      }
    }
  }
  for(const d of D){
    // Luz no chão, partida em frente à entrada.
    for(const [raio,meia,forca,inicio,fim] of [[2.12,.29,.45,.13,3],[2.13,.055,1.3,.15,2.99],[1.74,.044,.78,.46,2.7]]){
      fita(18,(t,j)=>{
        const a=mist(inicio,fim,t);
        const r=raio+(j-1)*(cos(a)>0?min(haloFundo,meia):meia);
        return [sin(a)*r*d,num===9 ? .087 : .063,cos(a)*r,0,t,(j===1?forca:0)*min(1,t*14,(1-t)*14),0];
      });
    }
    // Nos terraços a saída recebe o herói de qualquer lado.
    if(terraco){
      for(const f of D) {
        for(const [esp,brilho,k] of [[.39,.45,2],[.093,1.72,1]])fita(16,(t,j)=>{
          const a=sin(t*PI),b=1-t*t*t,w=esp*(j-1)*(1-.65*t);
          const X=d*(1.66*b+.32*a+.13*t+w),Z=f*(1.127*b+.094*a+w*.7);
          return [X,.064+t*4.41+w*t*t,Z,k,t,(j===1?brilho:0)*min(1,t*14+.31,(1-t)*7.4),d*(f===1?2:3)];
        });
        fita(16,(t,j)=>{
          const a=sin(t*PI),b=1-t*t*t,q=(j-1)*(.42-.31*t);
          return [d*(1.66*b+.32*a+.13*t+q*.52),.068+t*4.41,f*(1.127*b+.094*a-q),2,
            t,j===1 ? .52*min(1,(1-t)*7.8):0,d*(f===1?2:3)];
        });
      }
    }else{
      // Manto exterior, nervura clara e filete posterior em um único lote.
      for(const [k,raio,frente,altura,meia,luz] of [[0,1.86,0,4.43,.48,.58],[1,1.85,-.065,4.43,.118,1.88],[2,1.81,.49,4.3,.133,.66]]){
        fita(18,(t,j)=>{
          const arco=sin(PI*t),w=meia*(1-t*.46)*(1-abs(2*t-1)**10*.46),q=(j-1)*w;
          const a=raio*(1-t*t*t)+.29*arco+.13*t;
          return [d*(a+q*(1-t*t*.76)),.07+t*altura+q*t*t,frente*(1-t*.8)+1.18*t*t-.57+q*.27,
            k===0?2:1,t,(j===1?luz:0)*min(1,(1-t)*9,t*13+.36),d];
        });
      }
      // Uma face em profundidade, com nervura fina no bordo.
      fita(18,(t,j)=>[
        d*(1.854*(1-t*t*t)+.29*sin(PI*t)+.13*t),.07+t*4.43,1.18*t*t-.587+(j-1)*(.14+.82*(1-t)),
        2,t,(j===1 ? .82:0)*min(1,(1-t)*14),d
      ]);
      // De perfil, uma lâmina côncava liga as duas curvas.
      fita(18,(t,j)=>{
        const k=(1-t)*(j-1),a=sin(PI*t);
        return [d*(1.817*(1-t*t*t)+.29*a+.13*t+.12*k),.08+t*4.4,
          .9*t*t-.329+.71*k,2,t,(j===1 ? .48:.025)*min(1,(1-t)*10),d];
      });
    }
    // Três traços curtos que nascem junto ao pé e sobem pelas laterais.
    for(let i=0;i<3;i++)fita(5,(u,j)=>{
      const fase=(i+.22*d)/3;
      return [d*(1.58+.085*i+.064*(j-1)),u*.96,.66-.55*i,3,fase,(j===1?1.45:0)*sin(u*PI),d];
    });
  }
  // Losango vazado de quatro faces, acima da cabeça do herói.
  for(const d of D)for(const a of D){
    fita(2,(t,j)=>{
      const q=sin(t*PI);
      if(terraco){
        const x=(.367+.08*(j-1))*q,z=.083*(j-1),luz=j===1?1.03:0;
        return [d*(a===1?x:z),3.65+1.14*t,d*(a===1?z:x),4,t,luz,d*(a===1?4:5)];
      }
      return [d*(.33+.064*(j-1))*q,3.65+1.14*t,.61+a*(j-1)*.087,4,t,j===1?1.16:0,d];
    });
  }
  // A luz da fenda sobe atrás das ombreiras, mais intensa nos pés.
  if(!terraco)for(const d of D)fita(18,(t,j)=>{
    const u=j*.5,a=sin(PI*t),b=1-t*t*t;
    return [d*((1.86*u)*b+(.29*a+.13*t)*u),.063+t*4.42,
      .64+.72*(1-t)*(1-u*u),5,t,j===2 ? .245 : j===1 ? .082 : .024,d];
  });
  // lume contém forma, fase, intensidade e orientação de cada faixa.
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('lume',new T.Float32BufferAttribute(info,4));geo.setIndex(idx);
  const u={uAb:{value:0},uT:cen.tempo,uCor:{value:new T.Color(cor)},uFoco:B.FOCO};
  const mat=new T.ShaderMaterial({
    uniforms:u,side:T.DoubleSide,transparent:true,premultipliedAlpha:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      uniform float uT,uAb;uniform vec3 uCor;uniform vec4 uFoco;
      attribute vec4 lume;varying vec4 vCor;
      void main(){
        float tipo=lume.x,t=lume.y,f=lume.z,d=lume.w;
        vec3 p=position;float onda=.5+.5*cos(7.5*t-2.7*uT+d*.34);
        float acesa=smoothstep(.0,.25,uAb),sombra=0.;
        if(abs(d)>3.5){
          vec2 vista=cameraPosition.xz-modelMatrix[3].xz;
          vec2 eixo=(modelMatrix*vec4(abs(d)<4.5?1.:0.,0.,abs(d)<4.5?0.:1.,0.)).xz;
          float c=abs(dot(vista,eixo))*inversesqrt(max(dot(vista,vista)*dot(eixo,eixo),.001));
          acesa*=1.-smoothstep(.72,1.,c);
        }else if(abs(d)>1.5){
          // Próximo do eixo de visão, a luz rareia para não cruzar o herói.
          vec2 vista=cameraPosition.xz-modelMatrix[3].xz;
          vec2 diagonal=(modelMatrix*vec4(sign(d),0.,abs(d)<2.5?1.:-1.,0.)).xz;
          float eixo=abs(dot(vista,diagonal))*inversesqrt(max(dot(vista,vista)*dot(diagonal,diagonal),.001));
          acesa*=1.-.976*smoothstep(.72,.977,eixo);
          d=sign(d);
        }
        if(tipo<.5){
          f*=.84+.23*onda;
        }else if(tipo<2.5){
          float abre=smoothstep(.04,.77,uAb);
          acesa*=1.-smoothstep(abre,abre+.16,t);
          float r=sin(3.7*uT-14.*t+d)*sin(t*3.14159);
          p.x+=d*r*(tipo<1.5?.032:.092); p.z+=.045*r;
          if(tipo>1.5)sombra=f*.63;
          f*=.69+.36*onda+.78*exp(-100.*(abre-t)*(abre-t))*(1.-abre);
        }else if(tipo<3.5){
          float k=fract(t+uT*.52);
          p.y=.08+2.92*k+p.y*(.54+.56*k);
          p.x+=d*(.092*sin(4.*k)-.41*k*k*k);
          acesa*=smoothstep(.16,.65,uAb)*sin(k*3.14159);
        }else if(tipo>4.5){
          acesa*=1.-smoothstep(uAb,uAb+.19,t);
          sombra=(f*.93+.094)*min(1.,t*12.+.56);
          f*=.36+.36*onda+.28*sin(t*8.-2.*uT);
          p.z+=.09*(1.-t)*onda;
        }else{
          p.y+=.047*sin(uT*2.7);
          acesa*=smoothstep(.53,.78,uAb);
          f*=1.+.48*(1.-smoothstep(.0,.15,abs(uAb-.756)));
        }
        // Ao entrar pela lateral, a luz que passa entre a câmera e o herói
        // rareia sobre o corpo. A soleira e a joia ficam inteiras.
        if(tipo>.5 && tipo<3.5 && uFoco.w>0.){
          vec3 visada=uFoco.xyz-cameraPosition;
          visada*=inversesqrt(max(dot(visada,visada),.0001));
          vec3 rel=(modelMatrix*vec4(p,1.)).xyz-uFoco.xyz;
          float frente=dot(rel,visada);
          rel-=visada*frente;
          rel.y*=.62;
          float corpo=1.-smoothstep(.48,1.05,length(rel));
          acesa*=1.-.93*corpo*(1.-smoothstep(-.59,.04,frente));
        }
        vec3 luz=uCor*vec3(.83,.97,1.)+vec3(.061,.081,.094)*max(0.,lume.z-1.);
        vCor=vec4(acesa*f*luz,acesa*sombra);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:'varying vec4 vCor;void main(){gl_FragColor=vCor;}'
  });
  const m=new T.Mesh(geo,mat);m.name='Passagem';m.position.set(x,y,z);m.rotation.y=rot;m.renderOrder=6;
  // Os portais de pedra e madeira deixam um vão menor que os terraços.
  if(!terraco){
    // Bases de lampião em Brinvalde, trigo, xisto e o cogumelo do andar II.
    const larguras={3:.78,4:.775,7:.803,10:cen.P.andar===1 ? .72 : .84};
    m.scale.set(larguras[num]||.84,num===4 ? .757 : .807,.82);
  }else if(num>=29)m.scale.z=.97;
  m.visible=false;cen.g.add(m);cen.saida={s,u,m};
  cen.movimentos.push(()=>{m.visible=u.uAb.value>.001;});
}

function chafariz(cen,F){
  const id=cen.P.ex.num;
  const [base,borda,metal,agua]=cen.paletaFonte||({
    6:['6a6675','b87849','e5b579','44b7a9'],
    7:['555264','91809b','d9954a','527faa'],
    8:['c2cad2','f7ead8','438ca2','4ebedb']
  })[id]||['807466','d2baa2','a2673c','49cfc5'];
  F.cor(base).lofa([[-.22,1.51],[.16,1.51],[.3,1.36],[.71,1.51]],16);
  F.cor(borda).lofa([[.66,1.49],[.77,1.63],[.9,1.63],[.94,1.38],[.72,1.38]],16,{t0:0,t1:0});
  F.cor(agua,.25,.38).lofa([[.67,1.44],[.823,1.43]],16);
  F.cor(base).lofa([[.74,.51],[1,.5],[1.16,.29],[1.73,.31],[1.83,.42]],10);
  if(id===6){
    F.cor(metal,.38).lofa([[1.78,.34],[1.91,.61],[2.11,.66],[2.13,.54],[1.94,.51]],10,{t0:0,t1:0});
    F.cor(agua,.24,.36).lofa([[1.93,.53],[2.08,.55]],10);
  }else if(id===7){
    F.cor(borda).lofa([[1.78,.46],[1.98,.47],[2.43,.039]],6);
    F.cor(metal,.39).lofa([[2.31,.14],[2.61,.034]],6);
  }else{
    F.cor(metal,.34).lofa([[1.77,.54],[1.97,.52],[2.19,.43],[2.33,.22],[2.37,.04]],12);
  }
  const n=id===7?2:4;
  for(let j=0;j<n;j++){
    F.em(0,0,0,0,j*TAU/n);
    if(id===6){
      F.cor('93e6f4',.12,.52).curva([[0,2.07,.46],[0,2.17,.68],[0,1.89,.92],[0,1.47,1.04],[0,.79,1.12]],.072,6);
    }else{
      F.cor(metal,.41).curva([[0,1.58,.21],[0,1.58,.71],[0,1.46,.78]],.131,8);
      F.cor('93e6f4',.12,.5).curva([[0,1.51,.77],[0,1.28,.92],[0,.78,.99]],.071,7);
    }
    aro(F,'aff2ec',0,.843,id===6?1.12:.99,.16,.023,11,.36);
    F.sai();
  }
}
function mobiliar(cen,s,F){
  const o=s.aoi;
  if(o){
    F.em(o.x,o.y,o.z,0,atan2(s.cx-o.x,s.cz-o.z));
    if(s.tipo==='tesouro')F.gruda(PECAS.bau());
    else if(o.fonte)chafariz(cen,F);
    else if(!s.id)F.cor("7d4e32").lofa([[-.13,.61],[.13,.51]],9);
    else{F.gruda(PECAS.braseiro());cen.chamas.push({x:o.x,y:o.y+1.4,z:o.z,k:'fogueira',e:.89,sala:s.id});}
    F.sai();
  }
}
function trama(cen,g){
  const m=new T.Mesh(g.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.69}));
  m.receiveShadow=true;cen.g.add(m);return m;
}
function ancora(cen,g){
  const m=new T.Mesh(g.geo(),cen.materialFundo);
  m.receiveShadow=m.castShadow=true;cen.g.add(m);return m;
}
B.MARCOS=B.MARCOS||{};
// Um programa por cidade. A lista cobre os três andares e recebe qualquer
// acabamento adicional que a planta gerar. Na ponte o código soma 12.
// Se o tipo variar na mesma face, o material conserva a lista completa.
function pisosDaCidade(salas,tipos){
  let mascara=tipos.reduce((m,k)=>m|(1<<k),0);
  for(const q of salas){
    const g=q.p.geometry,a=g.getAttribute('aux');
    if(!a||g.index||a.count%3)return;
    for(let i=0;i<a.count;i+=3){
      const cod=a.getX(i),k=cod>11?cod-12:cod;
      if(!Number.isInteger(k)||k<0||k>11||cod!==a.getX(i+1)||cod!==a.getX(i+2))return;
      mascara|=1<<k;
    }
  }
  for(const q of salas){
    const m=q.piso, chave=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>chave+'-'+mascara;
    m.userData.tiposPiso=mascara;
  }
}
B.KITLOCAL={pisosDaCidade,bloco,pau,cabo,aro,moita,candeeiro,centro,yaw,cota,estrada,esplanada,saida,mobiliar,trama,ancora};
})(window.BT,window.THREE);

// Implantação em patamares. Os lotes consideram todos os polígonos jogáveis
// e os vizinhos antes de emitir qualquer peça.
(function(B){
'use strict';
const K=B.KITLOCAL,{bloco,pau,centro,yaw}=K,{sin,cos,hypot,atan2,min,max,PI}=Math;
function terreno(P,folga=2.28,separacao=1.15){
  const S=new B.Sorte(P.semente+63*P.andar),lotes=[],c=P.corr[0],u=P.corr.at(-1),f=P.salas.at(-1),
    q=(c.sa+c.sb)*.5,L=c.L,fila=[q+2,q-2,q+6,q-6,q,L-15,L+5];
  function por(k,r,x,z,y,t,h=1.1){
    if(P.formas.some(f=>B.geo.sd(f,x,z)<r+folga)||lotes.some(p=>hypot(x-p.x,z-p.z)<r+p.r+separacao))return;
    const p={k,x,y,z,t,r,h};lotes.push(p);return p;
  }
  function frente(k,r,y,ls,ts=fila,v=c,h=1.1){
    for(const t of ts)for(const l of ls){
      const [x,z]=centro(v,t,l);
      const p=por(k,r,x,z,y,atan2(v.ax-x,v.az-z),h);
      if(p)return p;
    }
  }
  function fundo(k,r,y,l=0,h=1.1){
    const t=u.L+f.R+r+folga;
    return frente(k,r,y,[l,l+4,l-4,l+13,l-13,l+27,l-27],[t+1,t+5,t+13,t+21,t+30,t+45],u,h);
  }
  function bairros(tabela,n=7,dist=5){
    for(const s of P.salas){
      const g=yaw(P.corr.find(v=>v.b===s.id)||c);
      for(let i=0;i<n;i++){
        const a=g+2*PI*(i+.5+S.entre(-.27,.27))/n;
        if(s.tipo==='arena'&&cos(a-g)>.57)continue;
        const [k,r,y]=S.um(tabela),d=s.R+r+dist+S.entre(-1,3);
        por(k,r,s.cx+d*sin(a),s.cz+d*cos(a),s.y+(typeof y==='function'?y(S):y),a+PI+S.entre(-.23,.23));
      }
    }
  }
  return {lotes,S,c,u,f,q,L,fila,por,frente,fundo,bairros};
}
function talude(cen,F,s,faixas){
  const pts=s.f.pts;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],q=pts[(i+1)%pts.length];
    const ponto=(v,d,h)=>[s.cx+(v[0]-s.cx)*d,s.y+h,s.cz+(v[1]-s.cz)*d];
    for(const [cor,h1,h2,r1,r2] of faixas){
      const v=[ponto(p,r1,h1),ponto(q,r1,h1),ponto(q,r2,h2),ponto(p,r2,h2)];
      if((q[0]-p[0])*(p[1]-s.cz)-(q[1]-p[1])*(p[0]-s.cx)<0)v.reverse();
      F.cor(cor).quad(...v);
    }
  }
}
function balaustrada(cen,s,F,p,vao=1.18){
  cen.arestas(s,vao,e=>{
    F.em(e.cx,s.y,e.cz,0,e.yaw);
    for(const [l,q] of e.tr){
      if(q-l<.7)continue;
      F.em((l+q)/2,0,0);p(F,q-l,e);F.sai();
    }
    F.sai();
  });
}

function horizonte(cen,F,cor,dist,perfil){
  const c=cen.P.corr[0];
  let a=0,b=0,l=0,d=0;
  for(const p of [...cen.lotes,...cen.P.salas.map(s=>({x:s.cx,z:s.cz,r:s.R}))]){
    const v=(p.x-c.ax)*c.dx+(p.z-c.az)*c.dz,w=(p.x-c.ax)*c.dz-(p.z-c.az)*c.dx;
    a=min(a,v-p.r);b=max(b,v+p.r);l=min(l,w-p.r);d=max(d,w+p.r);
  }
  a-=dist;b+=dist;l-=dist;d+=dist;
  F.em(...[c.ax,cen.nivel,c.az],0,yaw(c));
  bloco(F,cor,(l+d)/2,-1.3,(a+b)/2,d-l+140,2.6,b-a+140);
  const lados=[[l,a,0,b-a],[d,b,PI,b-a],[l,b,PI/2,d-l],[d,a,-PI/2,d-l]];
  for(let i=0;i<4;i++){
    const [x,z,t,w]=lados[i];
    F.em(x,0,z,0,t);perfil(F,w,i);F.sai();
  }
  F.sai();
}
// Frontão de duas águas com beirais, cumeeira, empenas e arremates.
function empena(F,w,d,y,h,cor,parede,guia,beiral=.39){
  const r=w/2,b=r+beiral,f=d/2+.26;
  const p=h*b/r;
  F.em(0,y,0).cor(parede).chapa([[-r,0],[r,0],[0,h]],d).sai();
  for(const v of [-1,1]){
    F.em(v*b/2,y+h-p/2,0,0,0,-v*atan2(p,b));
    bloco(F,cor,0,0,0,hypot(b,p),.26,2*f);
    for(const j of [-1,1])bloco(F,guia,0,0,j*f,hypot(b,p)+.06,.34,.12);
    F.sai();
    bloco(F,guia,v*b,y+h-p,0,.16,.19,2*f+.16);
  }
  bloco(F,guia,0,y+h,0,.32,.34,2*f+.19);
}
// Limita cada peça ao disco sólido já definido pela planta. O ajuste
// radial mantém a cota das luzes e a altura original dos letreiros.
function caber(F,p,inicio){
  const r=p.t==='arvore'?.5:p.r;
  if(!r)return;
  let d=0;
  for(let j=inicio;j<F.p.length;j+=3){
    const x=F.p[j]-p.x,z=F.p[j+2]-p.z;
    d=max(d,x*x+z*z);
  }
  if(d<=r*r)return;
  const k=r/Math.sqrt(d);
  for(let j=inicio;j<F.p.length;j+=3){
    F.p[j]=p.x+(F.p[j]-p.x)*k;F.p[j+2]=p.z+(F.p[j+2]-p.z)*k;
    const x=F.n[j],y=F.n[j+1]*k,z=F.n[j+2],u=1/(hypot(x,y,z)||1);
    F.n[j]=x*u;F.n[j+1]=y*u;F.n[j+2]=z*u;
  }
}
function objetos(cen,s,F,luz,prop,portal,cor){
  let i=s.id;
  for(const p of s.props){
    if(p.t==='vazio')continue;
    if(p.solto){++i;continue;}
    const inicio=F.p.length;
    F.em(p.x,p.y,p.z,0,atan2(s.cx-p.x,s.cz-p.z));
    if(p.luz)luz(F,p.luzY||2.12,p);
    else prop(F,p,++i);
    caber(F,p,inicio);
    F.sai();
  }
  K.mobiliar(cen,s,F);
  if(s.saida){
    const {x,z}=s.saida;
    F.em(x,cen.P.altura(x,z),z,0,atan2(s.fx,s.fz)+PI);
    portal(F,2.89);F.sai();K.saida(cen,s,cor);
  }
}
function tramos(c,v,d,p,n){
  const u=c.sa+2.41,w=c.sb-2.41,l=v.w*d;
  const total=max(1,Math.round((w-u)/n));
  for(let i=0;i<=total;i++){
    const t=B.mist(u,w,i/total),b=B.mist(u,w,(i+1)/total);
    v.F.em(...v.pt(t,l),0,v.r);
    p(v.F,t,b,l,i,total);
    v.F.sai();
  }
}
Object.assign(K,{caber,objetos,tramos,terreno,talude,balaustrada,horizonte,empena});
})(window.BT);

(function(B){
'use strict';
const {min,max,sin,cos,hypot,PI}=Math;
// Malha contínua sob lotes, ruas e praças. A margem de uma diagonal
// da célula conserva a superfície sempre abaixo dos pisos e das rampas.
function encosta(cen,F,cores,passo=2.65,queda=1.44){
  const base=cen.nivel-.77,raio=1.451*passo,faixas=cen.P.corr;
  const p=[...cen.lotes,...cen.P.salas.map(s=>({x:s.cx,z:s.cz,r:s.R+1,y:s.y}))];
  const x0=min(...p.map(v=>v.x-v.r))-24,x1=max(...p.map(v=>v.x+v.r))+24;
  const z0=min(...p.map(v=>v.z-v.r))-24,z1=max(...p.map(v=>v.z+v.r))+24;
  let antes;
  for(let z=z0;z<z1;z+=passo){
    const linha=[];
    for(let x=x0;x<x1;x+=passo){
      let y=base,teto=1e4;
      for(const v of p){
        const d=hypot(x-v.x,z-v.z)-v.r;
        if(d<raio)teto=min(teto,v.y-queda);
        y=max(y,v.y-queda-max(0,d)*.51);
      }
      for(const c of faixas){
        const t=B.lim((x-c.ax)*c.dx+(z-c.az)*c.dz,0,c.L);
        const d=hypot(x-c.ax-c.dx*t,z-c.az-c.dz*t);
        if(d<raio+c.meia+.5)teto=min(teto,B.KITLOCAL.cota(c,t)-1.67-absRampa(c,raio));
      }
      y=min(y,teto)-.21*(sin(x*.58)+cos(z*.31)+1.91)-F.S.n()*.52;
      const n=linha.length;
      linha.push([x,y,z]);
      if(n&&antes){
        F.cor(cores[y<base+2?0:Math.abs(y-antes[n][1])>1.29?1:2]);
        F.quad(antes[n-1],linha[n-1],linha[n],antes[n]);
      }
    }
    antes=linha;
  }
}
function absRampa(c,r){return r*Math.abs(c.yb-c.ya)/max(.01,c.sb-c.sa-2.4);}
function serra(F,r,h,c){
  const S=F.S,n=9,p=S.entre(.08,.34),dx=S.entre(-.45,.33),dz=S.entre(-.35,.27);
  const raios=Array.from({length:n},()=>S.entre(.78,1.09));
  const anel=(a,e)=>{
    const v=[];
    for(let j=0;j<n;j++){
      const t=j*2*PI/n,d=r*e*raios[j]*S.entre(.92,1.06);
      v.push([sin(t)*d+dx*a*r,h*(a+S.entre(-.071,.057)),cos(t)*d+dz*a*r]);
    }
    return v;
  };
  F.cor(c).pele([anel(-.22,1.13),anel(.26,.79),anel(.73,.41),anel(1,p)]);
}
Object.assign(B.KITLOCAL,{serra,encosta});
})(window.BT);

// Cenário modular. O céu, o esquema do chão e o relevo recebem a paleta e
// as medidas do lugar. Elementos internos continuam com alturas do gerador.
(function(B){
'use strict';
const K=B.KITLOCAL,{Forma}=B,{sin,cos,atan2,min,max,PI,ceil}=Math;
function instalar(cen,lotes,pal,baixo=4,opt={}){
  const P=cen.P,c=P.corr[0],[topo,meio,fundo,nev,luz,ceu,chao,fl,exp,den]=pal;
  cen.nivel=min(...P.salas.map(s=>s.y))-baixo;
  cen.lotes=lotes(P,cen.nivel);cen.fitas=new Forma(P.semente+230);
  cen.k.dentro=false;
  Object.assign(cen.tema,{topo,meio,baixo:fundo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:fundo,
    denL:den*.81,bruma:.008,brumaL:.006,
    dir:[-c.dz*.68+c.dx*.13,.89,c.dx*.68+c.dz*.13],
    lua:[c.dx+c.dz*.36,.31,c.dz-c.dx*.36],est:.73,corLua:luz,tamLua:.087,
    sol:false,negra:0,grade:{exp,sat:1.11}},opt);
}
function bastidores(cen,lotear,serras,solo,encosta,dist=26){
  cen.mar.visible=false;
  const F=new Forma(cen.P.semente+172);
  if(encosta)K.encosta(cen,F,encosta);
  for(const p of cen.lotes){
    F.em(p.x,p.y,p.z,0,p.t);
    lotear(F,p,p.y-cen.nivel);
    F.sai();
  }
  if(serras)K.horizonte(cen,F,solo,dist,serras);
  K.ancora(cen,F);K.trama(cen,cen.fitas);cen.fitas=null;
}
function escada(F,cor,z,d,w,altura,n,base=-4){
  const m=d/n;
  for(let i=0;i<n;i++){
    const y=-altura*i/n;
    K.bloco(F,cor[i%cor.length],0,(base+y)/2,z+m*(i+.5),w,y-base,m+.018);
  }
}
// Traço sobre o piso com amostragem das duas cotas e da rampa intermediária.
function mostrador(cen,s,v,j=112){
  const M=cen.fitas;
  const pt=(a,r)=>{const x=s.cx+r*sin(a),z=s.cz+r*cos(a);return [x,cen.P.altura(x,z)+.037,z];};
  for(let i=0;i<j;i++){
    const t=i*2*PI/j,u=(i+1)*2*PI/j;
    for(const [r,w,cor] of v)M.cor(cor).quad(pt(t,r),pt(t,r+w),pt(u,r+w),pt(u,r));
  }
  return pt;
}
Object.assign(K,{instalar,bastidores,escada,mostrador});
})(window.BT);

// Um adorno sem obstáculo na planta (estandarte, pétalas, etc.) não
// recebe um volume sólido no caminho. Para peças de pé, conservar o raio.
(function(K){
  K.objetosFirmes=function(cen,s,F,luz,prop,portal,cor,raio=1){
    const solidos={...s,props:s.props.filter(p=>!p.solto)};
    K.objetos(cen,solidos,F,luz,(F,p,i)=>{
      const limite=p.t==='arvore'?.5:p.r;
      F.em(0,0,0,0,0,0,Math.min(1,(limite||.6)/raio));prop(F,p,i);F.sai();
    },portal,cor);
    if(s.saida)cen.saida.s=s;
  };
})(window.BT.KITLOCAL);

