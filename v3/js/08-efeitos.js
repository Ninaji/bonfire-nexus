// Efeitos: tudo que brilha, voa ou avisa. Quase tudo é calculado na placa de vídeo a partir do instante em que nasceu.
(function (G) {
'use strict';
const BT = G.BT, T = G.THREE, { lim, mist, suave } = BT, TAU = Math.PI * 2, RAD = Math.PI / 180, R_ = BT.RUIDO, rnd = Math.random, entre = (a, b) => a + (b - a) * rnd();
const PRE = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const quad = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const attr = (g, n, k, N) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; };
const rgb = BT.rgb;

// Acabamento só nos fragmentos das malhas existentes. Mesmo limite, trajetória,
// cor de origem e duração. Os avisos de dano (AF) mantêm a máscara original.
const FILETE = `
float filete(float d,float w){
  float aa=clamp(fwidth(d)*.48,.0005,.075);
  return 1.-smoothstep(max(0.,w-aa),w+aa,abs(d));
}`;
const DETALHE = `${FILETE}
vec3 nervura(vec3 c,vec2 q,float s,float luz){
  float eixo=q.x+.085*(1.-q.y*q.y)*sin(s*9.);
  float dobra=smoothstep(-.14,.11,eixo);
  float central=filete(eixo,.034)*(1.-q.y*q.y);
  float lateral=filete(fract(q.y*2.3-abs(eixo)*1.22+.1)-.5,.035);
  float ponta=smoothstep(.46,1.,abs(q.y));
  float brilho=central*.25+lateral*.085*(1.-abs(q.y))+ponta*.12;
  return c*mix(vec3(.83,.66,.77),vec3(1.07,1.0,1.07),dobra)+brilho*(c+vec3(.21,.085,.12))*luz;
}
float lume(vec2 q,float s,float tempo){
  float pulso=.5+.5*sin(s*47.+tempo*4.1);
  float r2=dot(q,q);
  return max(0.,exp(-r2*4.5)-.011)*.79+
    (.44+.24*pulso)*exp(-r2*23.);
}`;

/* ───────── Partículas ───────── */
const PV = `attribute vec4 pA,pB,pC,pD; uniform float uT; uniform vec3 uOnda; varying vec2 vQ; varying vec3 vC; varying float vK,vU_,vS,vL; varying vec3 vP;
void main(){ float a=uT-pA.w,u=a/pB.w; vK=pC.w; if(u<0.||u>=1.||pB.w<=0.){ gl_Position=vec4(3.,3.,3.,1.); return; }
  float s=fract(pA.w*91.7+pA.x*7.31+pA.z*3.17+pB.x),dr=pD.z,e=dr>.001?(1.-exp(-dr*a))/dr:a; vec3 p=pA.xyz+pB.xyz*e,ve=pB.xyz*exp(-dr*a); float gv=dr>.001?pD.y/dr*(a-e):.5*pD.y*a*a; p.y-=gv; ve.y-=dr>.001?pD.y*e:pD.y*a;
  float k=pC.w,no=0.; if(k>.5&&k<1.5||k>4.5){ p.xz+=vec2(sin(a*2.7+s*40.),cos(a*2.1+s*70.))*.28*min(a,1.5); } if(k<1.5||k>3.5){ float g=pD.w+.03; if(p.y<g){ p.y=g; no=1.; } }
  vU_=u; vS=s; vC=pC.rgb; vQ=position.xy; vP=p; if(k>.5&&k<1.5&&vC.r+vC.g<.12) vC=mix(vC,vec3(1.,.8,.9),smoothstep(-1.2,1.2,uOnda.z-distance(p.xz,uOnda.xy))); float sz=pD.x; vec4 m; vL=1.;
  if(k<.5){ vec3 va=(viewMatrix*vec4(ve,0.)).xyz; vec4 c=viewMatrix*vec4(p,1.); vec2 d=va.xy; float l=length(d); d=l>.01?d/l:vec2(0.,1.); float co=clamp(l*.05,.6,7.); c.xy+=d*position.y*sz*co*(1.-u*.6)+vec2(-d.y,d.x)*position.x*sz*(1.-u*.5); m=c; }
  else if(k<1.5||k>3.5){ float r=s*20.+a*(5.+s*6.)*(1.-no),q=s*50.+a*(4.+s*5.)*(1.-no); vec3 x=vec3(cos(r),0.,sin(r)),y=no>.5?vec3(-sin(r),0.,cos(r)):vec3(-sin(r)*cos(q),sin(q),cos(r)*cos(q)); vec3 n=normalize(cross(x,y)); vL=.55+.45*abs(n.y); m=viewMatrix*vec4(p+(x*position.x*.62+y*position.y)*sz,1.); }
  else { float g=k<2.5?sz*(.55+1.25*sqrt(u)):sz*(k<3.5?1.-u*.55:1.); float r=k<2.5?s*6.+a*(s-.5)*1.5:0.; mat2 R=mat2(cos(r),sin(r),-sin(r),cos(r)); m=viewMatrix*vec4(p,1.); m.xy+=R*position.xy*g; }
  gl_Position=projectionMatrix*m; }`;
const PF = `varying vec2 vQ; varying vec3 vC,vP; varying float vK,vU_,vS,vL; ${R_} ${DETALHE}
void main(){ float f=1.-vU_,r=length(vQ);
  if(vK<.5){ float a=(1.-abs(vQ.x))*smoothstep(1.,.2,abs(vQ.y)); a*=a; vec3 c=mix(vC,vec3(1.6,1.5,1.35),a*a*f); // A ponta avança na direção da velocidade. O rastro morre pela cauda.
    float miolo=filete(vQ.x,.14+.09*vQ.y)*a*max(0.,1.-abs(vQ.y-.22));
    gl_FragColor=vec4((c*a*2.38+mix(vC,vec3(1.45),.67)*miolo*1.25)*f,0.); }
  else if(vK<1.5){ float w=1.-pow(abs(vQ.y*.96+.04),2.6),h=abs(vQ.x)-w*.86; float n=smoothstep(.05,.0,h)*step(length(vec2(vQ.x*2.2,vQ.y-1.12)),9.)*step(.3,length(vec2(vQ.x*1.5,vQ.y-1.1))); if(n<.4) discard; float a=smoothstep(0.,.22,f); float bz=smoothstep(-.34,.0,h)*.55+smoothstep(.09,.0,abs(vQ.x))*.18; vec3 tinta=vC*vL*(.75+.5*(vQ.y*.5+.5))+mix(vec3(.13,.07,.2),vC*.35,step(.25,vC.r))*bz;
    gl_FragColor=vec4(nervura(tinta,vQ,vS,vL)*a,a); }
  else if(vK<2.5){ float n=ruido(vec3(vQ*1.7+vS*30.,vU_*1.6+vS*9.))*.65+ruido(vec3(vQ*4.1+vS*11.,vU_*2.))*.35; float a=smoothstep(1.,.15,r)*smoothstep(vU_*.72,vU_*.72+.42,n+.18)*min(1.,vU_*9.); a*=.62*smoothstep(0.,.5,f); // A luz pega só nas cristas da fumaça.
    float crista=smoothstep(.47,.57,n+.14*vQ.y);
    float borda=1.-smoothstep(.02,.17,abs(n-vU_*.72-.075));
    vec3 fumaca=vC*(.6+n*.55+.26*crista)+(.12+.48*vC)*borda*(.18+.82*crista)+(.04+vC*.27)*crista;
    gl_FragColor=vec4(fumaca*a,a); }
  else if(vK<3.5){ float a=lume(vQ,vS,vU_);
    float nucleo=max(0.,1.-r*3.6);
    gl_FragColor=vec4((vC*a*1.85+mix(vC,vec3(1.),.45)*nucleo*nucleo*.53)*f,0.); }
  else if(vK<4.5){ if(vQ.y>1.-abs(vQ.x)*2.||vQ.y<-.8) discard; float a=smoothstep(0.,.25,f); // Estilhaço com três faces e uma aresta especular curta.
    float eixo=vQ.x-(1.-vQ.y)*(.28*vS-.14);
    float face=mix(.71,1.17,smoothstep(-.05,.05,eixo));
    face*=mix(.66,1.,smoothstep(-.07,.04,vQ.y+.48-abs(eixo)*.29));
    float bisel=filete(eixo,.028)+filete(1.-vQ.y-2.*abs(vQ.x),.055);
    vec3 reflexo=mix(vC,vec3(1.25),.47)*bisel*(.13+.55*pow(vL,6.))*f;
    gl_FragColor=vec4((vC*vL*face+reflexo)*a,a); }
  else { float a=max(0.,1.-abs(vQ.x*vQ.y)*34.)*smoothstep(1.,.0,r); a=a*a*f;
    float cintila=.78+.22*sin(vS*37.+vU_*9.);
    float halo=exp(-r*r*10.)*f*.35;
    gl_FragColor=vec4(mix(vC,vec3(1.5),a*.66)*a*2.35*cintila+vC*halo,0.); } }`;

/* ───────── Cortes ───────── */
const CV = `attribute vec4 cC,cF,cS,cP,cK; uniform float uT; varying vec2 vU; varying vec3 vC; varying float vA,vM,vS; varying vec4 vX;
void main(){ float a=(uT-cC.w)/cF.w; vA=a; vU=uv; vC=cK.rgb; vM=cP.w; vS=fract(cC.w*13.7); vX=cK; if(a<0.||a>=1.||cF.w<=0.){ gl_Position=vec4(3.,3.,3.,1.); return; }
  vec3 p; if(cP.w<.5){ float f=mix(cS.w,cP.x,uv.x),w=pow(max(sin(3.14159*pow(uv.x,.8)),0.),.7),r=mix(cP.z-(cP.z-cP.y)*w,cP.z,uv.y)*(1.+a*.07); p=cC.xyz+(cF.xyz*cos(f)+cS.xyz*sin(f))*r; }
  else { float w=pow(max(sin(3.14159*pow(uv.x,.55)),0.),.8); p=cC.xyz+cF.xyz*(uv.x*cP.z*(.82+a*.3))+cS.xyz*(uv.y-.5)*cP.y*w; }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const CF = `varying vec2 vU; varying vec3 vC; varying float vA,vM,vS; varying vec4 vX; ${R_} ${FILETE}
void main(){ float v=clamp(vM<.5?vU.y:1.-abs(vU.y-.5)*2.,0.,1.),h=min(1.12,vA*(vM<.5?3.1:4.4)),fr=smoothstep(h,h-.05,vU.x),ca=smoothstep(h-1.25,h-.05,vU.x); float n=ruido(vec3(vU.x*7.-vA*2.,v*13.,vS*40.))*.6+ruido(vec3(vU.x*17.,v*30.,vS*9.))*.4;
  float so=smoothstep(.16,.98,vA),a=fr*mix(.35,1.,ca)*smoothstep(so*1.05-.12,so*1.05+.12,n*.55+v*.52)*(1.-so*.6); float bo=pow(v,vM<.5?5.:3.),po=smoothstep(h-.22,h-.02,vU.x)*fr;
  vec3 c=vC*(.3+v*v*1.05)*(.6+n*.75)+mix(vC,vec3(1.05,1.02,.98),.6)*(bo*.95+po*pow(v,1.6)*.8); a*=smoothstep(0.,vM<.5?.9:.1,v);
  // Corte Flamejante conserva o preenchimento original. 11e desenha apenas a sua orla.
  if(vM<-.5){ gl_FragColor=vec4(c*a*min(vX.w,1.7),a*.5*min(1.,vX.w)); return; }
  // Reflexo no fio e dois riscos menores que se desprendem dentro do arco.
  float fio=filete(v-.964,.022)*(.58+.42*ca);
  float rastro=filete(v-.72-.12*n,.018)*smoothstep(.31,.68,n);
  float eco=filete(v-.34-.23*vU.x-.09*n,.022)*smoothstep(.48,.71,n);
  float brilha=1.-smoothstep(0.,.085,abs(vU.x-h+.085));
  vec3 metal=mix(vC,vec3(1.45,1.37,1.2),.7);
  float sulco=filete(v-.87,.039)*smoothstep(.02,.25,vU.x);
  c*=1.-.68*sulco;
  c+=metal*(fio*(.85+brilha)+rastro*.73)+vC*.91*eco;
  gl_FragColor=vec4(c*a*min(vX.w,1.7),a*.5*min(1.,vX.w)); }`;

/* ───────── Ondas, clarões e rachaduras ───────── */
const OV = `attribute vec4 oA,oB,oC,oD; uniform float uT; varying vec2 vQ; varying vec3 vC; varying float vA,vK,vS,vZ;
void main(){ float a=(uT-oA.w)/oB.y; vA=a; vK=oB.z; vC=oC.rgb; vZ=oC.w; vS=fract(oA.w*17.3+oA.x); vQ=position.xy; if(a<0.||a>=1.||oB.y<=0.){ gl_Position=vec4(3.,3.,3.,1.); return; }
  float r=oB.x,k=.9; vec3 p=oA.xyz; vec4 m; if(vK<.5||(vK>2.5&&vK<5.5)){ p+=vec3(position.x*r,.045+.02*vS,position.y*r); m=viewMatrix*vec4(p,1.); } else if(vK<1.5||vK>5.5){ m=viewMatrix*vec4(p,1.); float g=vS*6.; mat2 R=mat2(cos(g),sin(g),-sin(g),cos(g)); vec2 q=R*position.xy; m.xy+=q*r; k=.5+r*clamp(1.1-q.y,0.,2.1)*1.8; } else { k=0.; vec3 f=normalize(oD.xyz),x=normalize(cross(vec3(0.,1.,0.),f)),y=cross(f,x); m=viewMatrix*vec4(p+(x*position.x+y*position.y)*r,1.); }
  // A profundidade vem para perto da câmera sem mexer na tela: o degrau e o chão não cortam o clarão em linha reta.
  gl_Position=projectionMatrix*m; vec4 c=projectionMatrix*vec4(m.xyz*max(.12,1.-k/length(m.xyz)),1.); gl_Position.z=max(c.z/c.w,-.98)*gl_Position.w; }`;
const OF = `varying vec2 vQ; varying vec3 vC; varying float vA,vK,vS,vZ; uniform float uT; ${R_} ${FILETE}
void main(){ float r=length(vQ),an=atan(vQ.y,vQ.x),f=1.-vA; if(r>1.) discard;
  if(vK>5.5){
    // Clarão recortado. A mancha abre no contato, depois se parte em riscos independentes.
    float u=an*1.432395+vS*2., i=floor(u),p=fract(u)-.5;
    float l=fract(sin(i*31.65+vS*4.)*153.67);
    float raio=.64+.33*l, avancar=smoothstep(0.,.38,vA);
    float r0=r/(.66+.34*avancar);
    float d=abs(p+.18*r0*sign(l-.5))*r0*2.4+.22*r0/raio;
    float aa=clamp(fwidth(d),.006,.055);
    float furo=smoothstep(.05,.68,vA)*.86;
    float aparar=smoothstep(furo-.055,furo+.045,r0)*(1.-smoothstep(raio-.15,raio,r0));
    float marca=(1.-smoothstep(.209-aa,.209+aa,d))*aparar;
    float ponta=(1.-smoothstep(.146-aa,.146+aa,d))*aparar;
    float fio=filete(r0-.38-vA*.52,.012)*smoothstep(.35,.74,cos(an*3.+vS))*f;
    vec3 cor=mix(vC,vec3(1.8,1.54,1.05),1.-smoothstep(.05,.51,r0));
    float some=1.-smoothstep(.38,.98,vA);
    gl_FragColor=vec4((ponta*cor*vZ+marca*vec3(.09,.021,.032)+fio*vC)*some,
                       (.97*marca+.26*fio)*some);
    return;
  }
  if(vK<.5||vK>1.5&&vK<2.5){ float e=1.-pow(1.-vA,3.),n=ruido(vec3(cos(an)*3.2,sin(an)*3.2,vS*30.+vA*2.)); float R=e*.93,w=mix(.22,.035,e)*(.6+n*.9),l=smoothstep(w,0.,abs(r-R))*f; float d=smoothstep(R,R*.2,r)*f*f*.22; float frente=filete(r-R,.012+.014*f)*f;
    float eco=filete(r-R*(.78+.07*n),.009+.012*f)*f*smoothstep(.32,.69,n)*e;
    vec3 brilho=mix(vC,vec3(1.15),.56)*(.56*frente+.48*eco);
    gl_FragColor=vec4((vC*(l*1.05+d*.8)+vec3(1.)*pow(l,5.)*.42+brilho)*vZ,l*.5); }
  else if(vK<1.5){ float s=pow(max(0.,1.-r),2.5)*1.3,x=0.; for(int i=0;i<3;i++){ float g=an+float(i)*2.1+vS*5.; x+=pow(abs(cos(g*(2.+float(i)))),60.-float(i)*12.)*(1.-r); } float a=(s+x*.9)*f*f; a+=filete(r-.47*vA-.07,.014)*f*f*f*.35; gl_FragColor=vec4(mix(vC,vec3(1.2),min(1.,a*.5))*a*vZ*1.15,0.); }
  else if(vK<3.5){ float n=ruido(vec3(vQ*4.,vS*20.)),g=an/6.28318*11.+n*1.6+vS*4.,ra=abs(fract(g)-.5)*2.*r*1.4,l=smoothstep(.17*(1.-r),.0,ra-.0)*step(n*.5+.3,1.15-r); float c2=smoothstep(.05,.0,abs(r-.42-n*.14)-.01)*step(.45,n); l=max(l,c2*.8); float a=l*smoothstep(0.,.35,f); float calor=filete(ra,.022*(1.-r))*l;
    gl_FragColor=vec4((vC*a*2.6+mix(vC,vec3(1.),.58)*calor*.92)*pow(f,2.4)*vZ,a*.72); }
  else if(vK>4.5){ float s=smoothstep(0.,.05,vA)*smoothstep(1.,.88,vA),g=an+uT*.22; float l=smoothstep(.016,.0,abs(r-.95))+smoothstep(.009,.0,abs(r-.84))*.8,m=smoothstep(.034,.012,abs(r-.895))*smoothstep(.6,.95,cos(g*8.)),q=smoothstep(.012,.0,abs(r-.46-.03*cos(an*6.-uT*.5)))*.5; float a=(l+m*.9+q+smoothstep(.2,1.,r)*.16+(1.-r)*.12)*s; // Gravações no interior do selo. O aro externo continua marcando o raio.
    float divisao=abs(fract(g*64./6.283185+.5)-.5);
    float marcas=filete(divisao,.082)*filete(r-.895,.017);
    float diamante=abs(fract((an-uT*.16)*8./6.283185+.5)-.5);
    float joia=filete(abs(r-.696)+diamante*.54-.064,.009);
    float traco=filete(r-.696,.004)*smoothstep(.13,.17,diamante);
    vec3 grava=mix(vC,vec3(1.24),.38)*(.48*marcas+.84*joia+.27*traco)*s;
    gl_FragColor=vec4((vC*a*1.25+grava)*vZ,a*.25); }
  else { float n=ruido(vec3(vQ*3.+vS*9.,vA*3.)); float a=smoothstep(1.,.0,r)*(.5+n*.7)*f; gl_FragColor=vec4(vC*a*vZ,a*.12); } }`;

/* ───────── Avisos no chão ───────── */
const FORMA = { arco: 0, linha: 1, pulso: 2, alvo: 2, salva: 2, anel: 3, cruz: 4, faixas: 5, garra: 6, placa: 7 }; // placa: a plataforma inteira, cortada pelos próprios lados dela
const AF = `varying vec2 vL; uniform float uF,uR,uM,uK,uRo,uT,uSome,uDesl,uPas; uniform vec3 uC; uniform vec3 uPl[8]; ${R_}
void main(){ vec2 p=vL; float r=length(p),s,k;
  if(uF>6.5){ s=-99.; for(int i=0;i<8;i++) s=max(s,dot(uPl[i].xy,p)-uPl[i].z); s+=.22; k=1.+s/uR; } else if(uF<.5){ float a=abs(atan(p.x,p.y)); s=max(r-uR,(a-uM)*min(r,4.)); k=r/uR; } else if(uF<1.5){ s=max(abs(p.x)-uM,max(-p.y-.4,p.y-uR)); k=p.y/uR; } else if(uF<2.5){ s=r-uR; k=r/uR; } else if(uF<3.5){ s=max(r-uR,uM-r); k=(r-uM)/(uR-uM); }
  else if(uF<4.5){ s=min(max(abs(p.x)-uM,abs(p.y)-uR),max(abs(p.y)-uM,abs(p.x)-uR)); k=max(abs(p.x),abs(p.y))/uR; } else if(uF>5.5){ float q=abs(p.x); s=max(min(q,abs(q-uPas))-uM,max(-p.y-.4,p.y-uR)); k=p.y/uR; } else { float q=(p.x+uDesl)/uPas,d=abs(q-floor(q+.5))*uPas; s=max(d-uM,r-uR); k=d/uM; }
  if(s>.12) discard; float in_=smoothstep(.04,-.04,s),bo=smoothstep(.13,.0,abs(s+.07)),ch=smoothstep(.02,-.02,k-uK),fr=smoothstep(.09,.0,abs(k-uK))*step(.02,uK);
  float tr=uRo>.5?smoothstep(.36,.5,abs(fract((p.x+p.y)*.55+uT*.5)-.5)):0.; float n=ruido(vec3(p*1.3,uT*.6)); float fi=smoothstep(.86,1.,uK);
  float a=in_*(.13+ch*.24+tr*.2)*(.75+n*.5)+bo*.85+fr*in_*.5; vec3 c=mix(uC,vec3(1.5,1.35,1.2),fi*.75*in_+bo*.15); a*=1.+fi*.7; a*=uSome; gl_FragColor=vec4(c*a*1.35,a*.55); }`;

// Sant’Almira · a onda conserva o lilás sob o clarão. A frente avança
// sobre as mesmas formas e o mesmo relógio do aviso comum.
const AF_CINZA = `varying vec2 vL;
uniform float uF,uR,uM,uK,uT,uSome;
uniform vec3 uC;
void main(){
  vec2 p=vL;
  bool linha=uF<1.5;
  float r=length(p);
  float s=linha?max(abs(p.x)-uM,max(-p.y-.4,p.y-uR)):r-uR;
  if(s>.12)discard;
  float k=(linha?p.y:r)/uR;
  float dentro=1.-smoothstep(-.04,.04,s);
  float pulso=smoothstep(.81,1.,uK);
  float carga=1.-smoothstep(-.02,.02,k-uK);
  float frente=(1.-smoothstep(.0,.078,abs(k-uK)))*step(.02,uK);
  float trama=smoothstep(.36,.5,abs(fract((p.x+p.y)*.55+uT*.5)-.5));
  float borda=1.-smoothstep(.015,.13,abs(s+.066));
  float fio=1.-smoothstep(.0,.05,abs(s+.26));
  float sombra=1.-smoothstep(.08,.34,abs(s+.16));
  vec3 tinta=uC*(.14+.22*carga+.17*pulso);
  tinta+=vec3(.24,.09,.37)*trama;
  vec3 brilho=vec3(.88,.42,1.52)*(borda*(.85+.56*pulso)+.34*fio);
  vec3 cor=brilho+dentro*(tinta*(1.-.84*sombra)+uC*frente*.56);
  float opacidade=dentro*(.21+.17*carga+.07*trama+.34*pulso);
  gl_FragColor=vec4(cor,max(opacidade,.89*sombra))*uSome;
}`;
/* ───────── Chamas ───────── */
const FV = `attribute vec4 fA,fB; varying vec2 vU; varying vec4 vB; varying float vS;
void main(){ vU=uv; vB=fB; vS=fract(fA.x*3.1+fA.z*7.7); vec3 c=fA.xyz,d=cameraPosition-c; d.y=0.; d=normalize(d); vec3 x=vec3(d.z,0.,-d.x); vec3 p=c+(x*position.x*.62+vec3(0.,position.y+.82,0.)+d*.25)*fA.w; gl_Position=fA.w<=0.?vec4(3.):projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FF = `varying vec2 vU; varying vec4 vB; varying float vS; uniform float uT; ${R_}
void main(){ vec2 p=vec2((vU.x-.5)*2.,vU.y); float t=uT*(1.5+vS*.4)+vS*37.,n=ruido(vec3(p.x*2.1,p.y*2.4-t*1.7,t*.5))*.62+ruido(vec3(p.x*4.6,p.y*5.-t*3.1,t*.8+5.))*.38; float w=mix(.62,.05,pow(clamp(p.y,0.,1.),.85)),x=abs(p.x+(n-.5)*.75*p.y); float a=smoothstep(w,w*.12,x)*smoothstep(1.02,.35,p.y+(n-.5)*.7)*smoothstep(.0,.07,p.y); float k=a*(1.25-p.y*.7);
  vec3 c=vB.a<.5?mix(vec3(1.,.16,.03),vec3(1.5,.75,.18),smoothstep(.15,.7,k)):vB.a<1.5?mix(vec3(.06,.3,1.1),vec3(.4,1.05,1.5),smoothstep(.15,.7,k)):vB.a<2.5?mix(vec3(.3,.06,.7),vec3(.9,.45,1.5),smoothstep(.2,.8,k)):vB.a<3.5?mix(vec3(1.,.42,.02),vec3(1.7,1.2,.4),smoothstep(.12,.62,k)):vB.a<4.5?mix(vec3(.03,.5,.12),vec3(.4,1.35,.5),smoothstep(.15,.7,k)):mix(vec3(.24,.23,.22),vec3(.72,.7,.66),smoothstep(.15,.7,k)); c=mix(c,vB.a>1.5&&vB.a<2.5?vec3(1.3,.82,1.75):vB.a>4.5?vec3(1.05,1.02,.96):vec3(1.7,1.55,1.25),smoothstep(.72+vB.g*.34,1.15+vB.g*.3,k));
  // Línguas de fogo internas e faíscas que sobem no espaço vazio do pavio.
  float y=p.y, fio=abs(p.x+.19*sin(t*3.7-y*7.)*y+(n-.5)*.32);
  float lingua=(1.-smoothstep(.0,.095+.12*(1.-y),fio))*(1.-smoothstep(.12,.82,y));
  float franja=(1.-smoothstep(.025,.145,abs(x-w*.67)))*smoothstep(.38,.76,n);
  float ciclo=t*.69+vS*4.,u=fract(ciclo);
  float lado=step(.5,fract(floor(ciclo)*.618+vS)) * 2.-1.;
  vec2 brasa=(p-vec2(lado*(.39+.12*sin(t*4.1+u*2.)),.29+u*.69))*vec2(19.,28.);
  float faisca=(1.-smoothstep(.1,1.,length(brasa)))*u*(1.-u)*3.6;
  vec3 tom=vec3(.36)+.64*c;
  float veio=smoothstep(.19,.7,p.y)*smoothstep(.16,.55,1.-n);
  vec3 luz=tom*(lingua*.47*a+franja*.38*a+faisca*.97);
  float quente=1.-step(.5,vB.a);
  vec3 banda=mix(vec3(.92),vec3(1.,.47,.14),quente);
  float faixa=abs(p.x+.065*sin(8.*y-t*3.)+.22*(n-.5));
  float repouso=(1.-smoothstep(.0,.1,abs(faixa-.40+.31*y)))*smoothstep(.17,.43,y);
  vec3 corpo=c*mix(vec3(.94),banda,veio)*(1.-.34*veio);
  float fornalha=quente*smoothstep(.08,.53,y+.25*(n-.5));
  float tocha=smoothstep(.03,.38,y)*smoothstep(.05,.37,faixa+.23*y);
  float sulco=smoothstep(.03,.34,y)*smoothstep(.53,.63,n+.07*sin(24.*p.x-8.*y));
  corpo*=mix(vec3(1.),vec3(.94,.39,.065),max(fornalha,tocha*quente));
  corpo*=1.-.72*sulco;
  luz*=1.-.55*sulco;
  luz+=repouso*tom*.5*(1.-y)*smoothstep(.31,.62,n);
  gl_FragColor=vec4((corpo*a*1.84+luz)*vB.r,a*.3*vB.r); }`;

/* ───────── Pétalas e brasas soltas no ar ───────── */
const VV = `attribute vec4 sA; uniform float uT,uLimpo,uTipo,uSobe; uniform vec3 uCam; uniform vec3 uVento; varying vec2 vQ; varying float vL,vS,vD;
void main(){ vec3 B=vec3(34.,13.,34.); float s=sA.w; vec3 v=uTipo>3.5?vec3(uVento.x*(.3+s*.7),uSobe*(.5+s),uVento.z*(.3+s*.7)):uTipo>1.5&&uTipo<2.5?vec3(uVento.x*(.4+s),.9+s*1.3,uVento.z*(.4+s)):vec3(uVento.x*(.6+s*.7),-.35-s*.45,uVento.z*(.6+s*.7)); vec3 p=sA.xyz*B+v*uT; p.xz+=vec2(sin(uT*.9+s*40.),cos(uT*.7+s*70.))*.8; p=mod(p-uCam+B*.5,B)-B*.5+uCam; p.y+=B.y*.32; vD=distance(p,cameraPosition); vS=s; vQ=position.xy; float r=s*20.+uT*(1.5+s*2.),q=s*50.+uT*(1.2+s*2.),sz=mix(.05,.11,fract(s*7.)); vec4 m;
  if(uTipo>1.5&&uTipo<2.5||uTipo>2.5&&s<.55||uTipo>3.5){ m=viewMatrix*vec4(p,1.); m.xy+=position.xy*sz*.75; vL=1.; } else { vec3 x=vec3(cos(r),0.,sin(r)),y=vec3(-sin(r)*cos(q),sin(q),cos(r)*cos(q)); vL=.6+.4*abs(cross(x,y).y); m=viewMatrix*vec4(p+(x*position.x*.62+y*position.y)*sz,1.); } gl_Position=projectionMatrix*m; }`;
const VF = `${DETALHE}
varying vec2 vQ; varying float vL,vS,vD; uniform float uLimpo,uTipo,uT; uniform vec3 uCorA,uCorB; void main(){ float d=smoothstep(.8,2.4,vD)*smoothstep(26.,15.,vD); if(uTipo>3.5){ float a=lume(vQ,vS,uT); vec3 c=mix(uCorA,uCorB,uLimpo); gl_FragColor=vec4(c*max(a,0.)*d*(.6+.4*sin(uT*(1.2+vS*2.)+vS*90.)),0.); return; } if(uTipo>1.5&&uTipo<2.5||uTipo>2.5&&vS<.55){ float a=lume(vQ,vS,uT); vec3 c=uTipo<2.5?mix(vec3(2.2,.7,.16),vec3(1.7,1.4,1.),uLimpo):vec3(.4,1.1,1.6); gl_FragColor=vec4(c*max(a,0.)*d*(.55+.45*sin(uT*3.+vS*90.)),0.); return; }
  float w=1.-pow(abs(vQ.y),2.6); if(abs(vQ.x)>w*.86||length(vec2(vQ.x*1.5,vQ.y-1.1))<.3) discard; float l=step(vS*.9,uLimpo+.02); vec3 c=uTipo>2.5?vec3(.95,.86,.95):mix(vec3(.05,.025,.075),vec3(1.05,.86,.94),l); gl_FragColor=vec4(nervura(c,vQ,vS,vL)*vL*d,d*mix(.9,.95,l)); }`;

BT.Efeitos = class {
  constructor(cena) {
    this.cena = cena; this.g = new T.Group(); cena.add(this.g); this.t = 10; this.uT = { value: 10 }; this.grupos = [];
    const mk = (g, v, f, o, un, ord) => { g.instanceCount = 0; const m = new T.Mesh(g, new T.ShaderMaterial(Object.assign({ vertexShader: v, fragmentShader: f, uniforms: Object.assign({ uT: this.uT }, un), side: T.DoubleSide }, PRE, o))); m.frustumCulled = false; m.renderOrder = ord; this.g.add(m); return m; };
    // Partículas
    this.nP = 4200; this.iP = 0; const p = quad(); this.pA = attr(p, 'pA', 4, this.nP); this.pB = attr(p, 'pB', 4, this.nP); this.pC = attr(p, 'pC', 4, this.nP); this.pD = attr(p, 'pD', 4, this.nP); this.uOnda = { value: new T.Vector3(0, 0, -9) }; mk(p, PV, PF, {}, { uOnda: this.uOnda }, 12); p.instanceCount = this.nP;
    // Cortes
    this.nC = 56; this.iC = 0; const c = new T.InstancedBufferGeometry(), v = [], u = [], x = [], S = 40; for (let i = 0; i <= S; i++) { v.push(0, 0, 0, 0, 0, 0); u.push(i / S, 0, i / S, 1); if (i < S) { const k = i * 2; x.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } c.setAttribute('position', new T.Float32BufferAttribute(v, 3)); c.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); c.setIndex(x); for (const k of ['cC', 'cF', 'cS', 'cP', 'cK']) this[k] = attr(c, k, 4, this.nC); mk(c, CV, CF, {}, {}, 11); c.instanceCount = this.nC;
    // Ondas
    this.nO = 72; this.iO = 0; const o = quad(); for (const k of ['oA', 'oB', 'oC', 'oD']) this[k] = attr(o, k, 4, this.nO); mk(o, OV, OF, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, {}, 9); o.instanceCount = this.nO;
    // Chamas
    this.nF = 72; const f = quad(); f.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); this.fA = attr(f, 'fA', 4, this.nF); this.fB = attr(f, 'fB', 4, this.nF); this.mF = mk(f, FV, FF, {}, {}, 10);
    // Ar
    const s = quad(), N = 460; const sA = attr(s, 'sA', 4, N); for (let i = 0; i < N * 4; i++) sA.array[i] = rnd(); this.uAr = { uLimpo: { value: 0 }, uTipo: { value: 0 }, uCam: { value: new T.Vector3() }, uVento: { value: new T.Vector3(1.1, 0, .5) }, uSobe: { value: 0 }, uCorA: { value: new T.Color() }, uCorB: { value: new T.Color() } }; this.mAr = mk(s, VV, VF, {}, this.uAr, 13); s.instanceCount = N;
    // Avisos
    this.av = []; const n = 14; for (let i = 0; i < 30; i++) { const g = new T.PlaneGeometry(1, 1, n, n), un = { uT: this.uT, uF: { value: 0 }, uR: { value: 1 }, uM: { value: 1 }, uK: { value: 0 }, uRo: { value: 0 }, uSome: { value: 1 }, uDesl: { value: 0 }, uPas: { value: 1 }, uC: { value: new T.Color() }, uPl: { value: Array.from({ length: 8 }, () => new T.Vector3(0, 0, 99)) } }; const pos = g.attributes.position; pos.setUsage(T.DynamicDrawUsage); const m = new T.Mesh(g, new T.ShaderMaterial(Object.assign({ uniforms: un, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 vL; void main(){ vL=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: AF }, PRE))); m.frustumCulled = false; m.renderOrder = 8; m.visible = false; this.g.add(m); this.av.push({ m, un, pos, uv: g.attributes.uv, n, dono: null }); }
    // Luas cortantes, feixes e raios
    this.luas = []; for (let i = 0; i < 8; i++) { const m = this.lua(); m.visible = false; this.luas.push(m); this.g.add(m); }
    this.feixes = []; for (let i = 0; i < 10; i++) { const un = { uT: this.uT, uA: { value: 0 }, uC: { value: new T.Color() }, uK: { value: 0 }, uS: { value: 0 } }, m = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), new T.ShaderMaterial(Object.assign({ uniforms: un, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec3 c=modelMatrix[3].xyz,d=cameraPosition-c; d.y=0.; d=normalize(d); vec3 x=vec3(d.z,0.,-d.x); vec3 s=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),0.); gl_Position=projectionMatrix*viewMatrix*vec4(c+x*position.x*s.x+vec3(0.,position.y*s.y,0.),1.); }', fragmentShader: `varying vec2 vU; uniform float uT,uA,uK,uS; uniform vec3 uC; ${R_} ${FILETE} void main(){ float x=(vU.x-.5)*2.,f=1.-uA; if(uK>.5){ float n=0.,a=1.; for(int i=0;i<4;i++){ n+=(ruido(vec3(vU.y*(3.+float(i)*float(i)*6.),uS*50.+floor(uA*7.)*3.,float(i)))-.5)*a; a*=.52; } float d=abs(x-n*1.5*(1.-vU.y*.0)); float l=.018/(d+.012)+.05/(d*2.4+.09); l*=smoothstep(1.,.6,abs(x))*f*step(uA*.3,1.-vU.y+.5); // Bifurcações curtas ligadas ao canal principal.
      float ram=fract(vU.y*3.+uS),desvio=ram*(.28+n*.28);
      float raio=filete(x-1.5*n-desvio,.009)*smoothstep(0.,.08,ram)*(1.-smoothstep(.14,.83,ram));
      l+=raio*f*.69*(1.-smoothstep(.65,.98,abs(x)));
      gl_FragColor=vec4(mix(uC,vec3(1.5),smoothstep(.4,1.5,l))*l*1.5,0.); return; } float n=ruido(vec3(x*5.,vU.y*2.-uT*1.6,uS*9.)); float w=mix(1.,.18,smoothstep(0.,1.,uA)); float xw=x/w*1.6; float a=exp(-xw*xw*2.2)*smoothstep(1.,.25,vU.y)*(.6+n*.7)*f; float linha=filete(xw,.058)+.53*filete(abs(xw)-.38-.14*n,.026);
      float fluxo=.55+.45*cos(23.*vU.y-10.*uA+3.*n);
      vec3 centro=mix(uC,vec3(1.31),.39)*linha*fluxo*a;
      gl_FragColor=vec4(uC*a*1.05+vec3(.8)*pow(a,4.)+centro,a*.25); }` }, PRE))); m.frustumCulled = false; m.visible = false; m.renderOrder = 12; this.g.add(m); this.feixes.push({ m, un, t: 9, d: 1 }); }
    // Muralha de luz que corre com a captura
    this.uM = { uT: this.uT, uA: { value: 0 }, uC: { value: new T.Color(.5, 1.05, 2) } }; this.mur = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), new T.ShaderMaterial(Object.assign({ uniforms: this.uM, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uT,uA; uniform vec3 uC; ${R_} void main(){ float n=ruido(vec3(vU.x*60.,vU.y*3.-uT*2.4,1.))*.6+ruido(vec3(vU.x*150.,vU.y*7.-uT*4.,4.))*.4; float a=pow(max(0.,1.-vU.y),2.2)*smoothstep(vU.y*.8,vU.y*.8+.4,n+.2)*uA; float tecido=smoothstep(.58,.72,n)*(1.-smoothstep(.72,.82,n));
      gl_FragColor=vec4(uC*a*(.95+.42*tecido)+vec3(.8)*pow(a,4.),a*.2); }` }, PRE))); this.mur.frustumCulled = false; this.mur.visible = false; this.mur.renderOrder = 7; this.g.add(this.mur);
    this.obj = []; this.halos = []; this.sujo = {};
  }
  lua() { const s = new T.Shape(), g = new T.BufferGeometry(), v = [], u = [], x = [], n = 28; for (let i = 0; i <= n; i++) { const a = -1.25 + 2.5 * i / n, w = Math.pow(Math.max(0, Math.sin(i / n * Math.PI)), .7); v.push(Math.sin(a) * (1 - .55 * w), 0, Math.cos(a) * (1 - .55 * w) - .75, Math.sin(a), 0, Math.cos(a) - .75); u.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; x.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(x); const m = new T.Mesh(g, new T.ShaderMaterial(Object.assign({ uniforms: { uT: this.uT, uC: { value: new T.Color() }, uA: { value: 1 } }, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uT,uA; uniform vec3 uC; ${R_} void main(){ float n=ruido(vec3(vU.x*9.,vU.y*7.+uT*9.,uT)); float a=smoothstep(0.,.4,vU.y+n*.3)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*uA; float fio=1.-smoothstep(.008,.029,abs(vU.y-.77-.1*n));
      gl_FragColor=vec4((uC*(.4+vU.y*vU.y*1.8)*(.6+n*.8)+vec3(1.4)*pow(clamp(vU.y,0.,1.),6.)+.97*fio*mix(uC,vec3(1.),.5))*a,a*.25); }` }, PRE))); m.frustumCulled = false; m.renderOrder = 11; return m; }

  /* ───────── Emissores ───────── */
  // k: 0 faísca, 1 pétala, 2 fumaça, 3 brasa, 4 caco, 5 brilho em cruz
  p(k, x, y, z, vx, vy, vz, vida, tam, cor, grav, arr, chao, i) { const n = this.iP = (this.iP + 1) % this.nP, o = n * 4, A = this.pA.array, B = this.pB.array, C = this.pC.array, D = this.pD.array, c = rgb(cor), q = i || 1; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = this.t; B[o] = vx; B[o + 1] = vy; B[o + 2] = vz; B[o + 3] = vida; C[o] = c[0] * q; C[o + 1] = c[1] * q; C[o + 2] = c[2] * q; C[o + 3] = k; D[o] = tam; D[o + 1] = grav || 0; D[o + 2] = arr || 0; D[o + 3] = chao == null ? -99 : chao; this.sujo.p = 1; }
  jato(k, n, x, y, z, o) { // espalha n partículas; dir + abre controlam o leque
    const d = o.dir || [0, 1, 0], ab = o.abre == null ? 1 : o.abre; for (let i = 0; i < n; i++) { const a = rnd() * TAU, w = rnd() * 2 - 1, s = Math.sqrt(1 - w * w), v = entre(o.v0 || 1, o.v1 || 4); let vx = d[0] * (1 - ab) + Math.cos(a) * s * ab, vy = d[1] * (1 - ab) + w * ab + (o.sobe || 0), vz = d[2] * (1 - ab) + Math.sin(a) * s * ab; const l = Math.hypot(vx, vy, vz) || 1, r = o.raio || 0; this.p(k, x + Math.cos(a) * s * r, y + w * r * .6, z + Math.sin(a) * s * r, vx / l * v, vy / l * v, vz / l * v, entre(o.t0 || .3, o.t1 || .7), entre(o.s0 || .05, o.s1 || .1), Array.isArray(o.cor) && typeof o.cor[0] === 'string' ? o.cor[rnd() * o.cor.length | 0] : o.cor, o.g || 0, o.arr || 0, o.chao, o.i); }
  }
  corte(C, f, s, a0, a1, r0, r1, dur, cor, int, tipo) { const i = this.iC = (this.iC + 1) % this.nC, o = i * 4, c = rgb(cor); this.cC.array.set([C[0], C[1], C[2], this.t], o); this.cF.array.set([f[0], f[1], f[2], dur], o); this.cS.array.set([s[0], s[1], s[2], a0], o); this.cP.array.set([a1, r0, r1, tipo || 0], o); this.cK.array.set([c[0], c[1], c[2], int || 1], o); this.sujo.c = 1; }
  onda(k, x, y, z, r, dur, cor, int, d) { const i = this.iO = (this.iO + 1) % this.nO, o = i * 4, c = rgb(cor); this.oA.array.set([x, y, z, this.t], o); this.oB.array.set([r, dur, k, 0], o); this.oC.array.set([c[0], c[1], c[2], int || 1], o); this.oD.array.set(d ? [d[0], d[1], d[2], 0] : [0, 0, 1, 0], o); this.sujo.o = 1; }
  feixe(x, y, z, larg, alt, dur, cor, raio) { const f = this.feixes.reduce((a, b) => b.t / b.d > a.t / a.d ? b : a); f.t = 0; f.d = dur; f.m.visible = true; f.m.position.set(x, y, z); f.m.scale.set(larg, alt, 1); f.un.uC.value.setRGB(...rgb(cor)); f.un.uK.value = raio ? 1 : 0; f.un.uS.value = rnd(); }

  // Desenha o movimento de um golpe: cada trecho da arma vira um corte na mesma posição que acerta.
  golpe(q, seg, r, cor, int, esc, alt) {
    const c = Math.cos(q.yaw), s = Math.sin(q.yaw), W = (x, y, z) => [x * c + z * s, y, -x * s + z * c], e = esc || 1, C = [q.x, q.y + (q.alto || 0) + (alt || 1.2) * e, q.z];
    if (seg.k === 'p') { const b = [C[0] + s * .5, C[1], C[2] + c * .5]; this.corte(b, W(0, 0, 1), W(1, 0, 0), 0, 0, .55 * e, r + .4, .24, cor, int * 1.1, 1); this.corte(b, W(0, 0, 1), [0, 1, 0], 0, 0, .55 * e, r + .4, .24, cor, int * 1.1, 1); return; }
    if (seg.k === 'g') { const n = Math.max(1, Math.round(seg.v)), a = 1.3; for (let i = 0; i < Math.min(2, n); i++) this.corte([C[0], C[1] - .1 + i * .22, C[2]], W(0, 0, 1), W(-1, i ? .1 : -.06, 0), a - i * 2.4, a - i * 2.4 - TAU, r * .5, r, .36, cor, int); return; }
    const p = seg.p * RAD, f = W(0, 0, 1); let v = W(-Math.cos(p), Math.sin(p) * .62, 0); if (Math.abs(Math.sin(p)) > .8) v = W(-Math.cos(p), Math.sin(p) * .8, 0);
    this.corte(C, f, v, seg.de * RAD, seg.ate * RAD, r * .42, r * .98, .27, cor, int);
  }

  /* ───────── Quadro ───────── */
  materialCinza(a) {
    if (!a.cinza) {
      a.comum = a.m.material;
      a.cinza = a.comum.clone();
      a.cinza.name = 'SantAlmira.Cinza';
      a.cinza.uniforms = a.un;
      a.cinza.fragmentShader = AF_CINZA;
    }
    return a.cinza;
  }
  // Na carga da nave, compilar com o mesmo alvo e as luzes da luta.
  preparaCinza({ r, cam, A, cena }) {
    if (this.cinzaPronta || !A) return;
    const a = this.av[0], antigo = a.m.material, alvo = r.getRenderTarget();
    try {
      a.m.material = this.materialCinza(a);
      r.setRenderTarget(A);
      r.compile(a.m, cam, cena);
      this.cinzaPronta = true;
    } finally {
      a.m.material = antigo;
      r.setRenderTarget(alvo);
    }
  }
  // Avisos: a mesma forma que a batalha testa, colada no relevo do chão.
  avisos(L, P, dt) {
    const vivos = new Set(), cz = P.cruz && P.nivelA != null && P.nivelA > P.cruz.y - .1 ? P.cruz : null; // na arena cheia o aviso é uma folha lisa na altura das plataformas
    const poe = (id, v, x, z, forma, R, f) => {
      let a = this.av.find(q => q.dono === id); if (!a) { a = this.av.find(q => !q.dono); if (!a) return; a.dono = id; a.x = 1e9; } vivos.add(id); a.fora = 0; const u = a.un, F = FORMA[forma]; u.uF.value = F; u.uR.value = f ? a.Rm || R : R; u.uM.value = forma === 'arco' ? v.medida * RAD : v.medida; u.uK.value = v.k != null ? v.k : v.ativo ? (this.t * 1.9 % 1) * .85 : lim(v.t / v.carga, 0, 1); u.uRo.value = v.roxo ? 1 : 0; u.uC.value.setRGB(...rgb(v.cor)); u.uSome.value = v.forte || 1; u.uDesl.value = v.desl || 0; u.uPas.value = v.passoF || v.passo || 1; a.m.visible = true;
      // Um slot volta a servir aos outros avisos assim que a onda se dissipa.
      if (P.ex?.id === 'x27' && v.de === -1 && !v.falso) {
        a.m.material = this.materialCinza(a);
        a.m.renderOrder = 8.5; // Depois do anel do Hierofante e antes das faíscas.
      } else if (a.cinza) {
        a.m.material = a.comum;
        a.m.renderOrder = 8;
      }
      if (a.x === x && a.z === z && a.yaw === v.yaw && a.R === R) return; a.x = x; a.z = z; a.yaw = v.yaw; a.R = R; if (f) { let m = 99; for (let i = 0; i < 8; i++) { const q = f.pl[i], d = q ? q.d - q.nx * x - q.nz * z : 99; if (q) m = Math.min(m, d); u.uPl.value[i].set(q ? q.nx : 0, q ? q.nz : 0, d); } a.Rm = u.uR.value = m; }
      const chato = f ? v.y : cz && BT.geo.sd(cz.f, x, z) < 1 ? cz.y + cz.cruz.h : null, yw = f ? 0 : v.yaw, n = a.n + 1, s = Math.sin(yw), c = Math.cos(yw), p = a.pos.array, w = a.uv.array, lin = F === 1 || F === 6, L0 = lin ? v.medida + (F === 6 ? v.passo : 0) + .2 : R + .2;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, lx = (i / (n - 1) * 2 - 1) * L0, ly = lin ? mist(-.6, R + .2, j / (n - 1)) : (j / (n - 1) * 2 - 1) * L0, X = x + lx * c + ly * s, Z = z - lx * s + ly * c; p[k * 3] = X; p[k * 3 + 1] = (chato == null ? P.altura(X, Z) : chato) + .05; p[k * 3 + 2] = Z; w[k * 2] = lx; w[k * 2 + 1] = ly; } a.pos.needsUpdate = true; a.uv.needsUpdate = true; };
    for (const v of L) { if (v.oculto || v.f === 'nada') continue; if (v.id_ == null) v.id_ = BT.Efeitos.ids = (BT.Efeitos.ids || 0) + 1; if (v.f === 'salva') v.pts.forEach((q, i) => poe(v.id_ + '_' + i, v, q[0], q[1], 'salva', v.raio)); else if (v.pl) v.pl.forEach((f, i) => poe(v.id_ + '_' + i, v, f.cx, f.cz, 'placa', f.R, f)); else poe(v.id_, v, v.x, v.z, v.f, v.raio); }
    for (const a of this.av) if (a.dono && !vivos.has(a.dono)) { a.fora += dt; a.un.uSome.value = 1 - a.fora / .16; if (a.fora > .16) { a.dono = null; a.m.visible = false; } }
  }
  // Chamas vivas: braseiros, velas, fogueira e fogo no chão. Só as mais próximas são desenhadas.
  chamas(L, x, z) { const D = L.map(c => [c, (c.x - x) ** 2 + (c.z - z) ** 2]).filter(q => q[1] < 3600).sort((a, b) => a[1] - b[1]).slice(0, this.nF); D.sort((a, b) => b[1] - a[1]); D.forEach(([c], i) => { this.fA.array.set([c.x, c.y, c.z, c.e], i * 4); this.fB.array.set([c.i == null ? 1 : c.i, c.pura || 0, 0, c.azul || 0], i * 4); }); this.mF.geometry.instanceCount = D.length; this.fA.needsUpdate = this.fB.needsUpdate = true; }
  atualiza(dt, cam) {
    this.t += dt; this.uT.value = this.t; if (cam) this.uAr.uCam.value.copy(cam);
    if (this.sujo.p) for (const k of ['pA', 'pB', 'pC', 'pD']) this[k].needsUpdate = true; if (this.sujo.c) for (const k of ['cC', 'cF', 'cS', 'cP', 'cK']) this[k].needsUpdate = true; if (this.sujo.o) for (const k of ['oA', 'oB', 'oC', 'oD']) this[k].needsUpdate = true; this.sujo = {};
    for (const f of this.feixes) if (f.m.visible) { f.t += dt; f.un.uA.value = f.t / f.d; if (f.t >= f.d) f.m.visible = false; }
    if (this.obj.length) this.obj = this.obj.filter(o => (o.t += dt) < o.d);
  }
  // Luas cortantes seguem os projéteis da batalha.
  projeteis(L) { let i = 0; for (const p of L) if (p.d && p.d.vis === 'lua' && i < this.luas.length) { const m = this.luas[i++]; m.visible = true; m.position.set(p.x, p.y, p.z); m.rotation.y = p.yaw; m.scale.set(p.l * 1.15, 1, p.l * 1.15); m.material.uniforms.uC.value.setRGB(...rgb(p.cor || 'ffffff')); m.material.uniforms.uA.value = lim(p.resta / 3, 0, 1); } for (; i < this.luas.length; i++) this.luas[i].visible = false; }
  // Objeto rígido passageiro (alabarda que cai, espinho de gelo), desenhado pelo Elenco.
  solta(tipo, o) { o.tipo = tipo; o.t = -(o.espera || 0); this.obj.push(o); return o; }
  muralha(s, y) { const m = this.mur; if (!s || s.onda <= .2 || s.onda >= s.R * 1.9) { m.visible = false; return; } m.visible = true; m.position.set(s.cx, y - .4, s.cz); m.scale.set(s.onda, 5.5, s.onda); this.uM.uA.value = 1 - s.onda / (s.R * 1.9); }
  limpa() { for (const k of ['pB', 'cF', 'oB']) { this[k].array.fill(0); this[k].needsUpdate = true; } this.obj = []; for (const f of this.feixes) f.m.visible = false; for (const a of this.av) { a.dono = null; a.m.visible = false; } this.mur.visible = false; for (const m of this.luas) m.visible = false; }
};

/* ───────── Peças rígidas que passam pelo Elenco ───────── */
BT.PROPS = {
  flecha: [40, F => { F.cor('6a4a30').em(0, 0, 0, Math.PI / 2); F.lofa([[-.45, .016], [.42, .014]], 5); F.cor('c8d2e0', 1).giro([[.035, .4], [.03, .46], [.001, .58]], 4); F.cor('b03a2a'); for (let i = 0; i < 3; i++) { F.em(0, -.36, 0, 0, i * 2.09); F.chapa([[0, -.09], [.075, -.11], [.075, .02], [0, .09]], .006); F.sai(); } F.sai(); }],
  faca: [40, F => { F.em(0, 0, 0, Math.PI / 2); F.cor('dfe6ff', 1, .7).fio([[-.05, -.05, .05, .03], [.12, -.075, .075, .03], [.42, -.003, .003, .004]]); F.cor('3a2a4a').lofa([[-.22, .02], [-.05, .022]], 5); F.cor('b07bff', 0, 1.5).giro([[.05, -.3], [.05, -.24]], 6); F.sai(); }],
  haste: [14, F => { F.cor('2c3f66', .4).lofa([[-1.3, .035], [1.15, .032]], 6); F.cor('bfefff', .4, 1.5).fio([[1.1, -.06, .06, .05], [1.35, -.1, .1, .04], [1.95, -.004, .004, .004]]); F.em(.06, 1.25, 0); F.cor('8fe2ff', .3, 1.6).chapa([[0, -.2], [.42, -.34], [.52, 0], [.42, .34], [0, .2], [.12, 0]], .035, .1); F.sai(); F.cor('8fe2ff', .3, 1.2); F.em(-.05, 1.25, 0); F.chapa([[0, -.1], [-.26, 0], [0, .1]], .03); F.sai(); }],
  espinho: [40, F => { const S = F.S; for (let i = 0; i < 5; i++) { const a = i * 1.35, r = i ? .3 : 0, h = i ? S.entre(.7, 1.25) : 1.9; F.em(Math.sin(a) * r, 0, Math.cos(a) * r, i ? Math.cos(a) * .42 : 0, 0, i ? -Math.sin(a) * .42 : 0); F.cor(i % 2 ? '4fa8e8' : '9fdcff', .45, .28); F.lofa([[-.2, .16], [h * .35, .19], [h, .004]], 5); F.sai(); } }],
  dango: [16, F => { F.cor('8a6a44').lofa([[-.32, .014], [.36, .012]], 5); for (const [y, c] of [[-.12, '9fd07a'], [.06, 'f6efe0'], [.24, 'f2a8bf']]) { F.cor(c, 0, .35); F.em(0, y, 0); F.bola(.12, .11, .12, 8, 6); F.sai(); } }],
  brasa: [60, F => { F.cor('ff9a3a', 0, 3.2); F.em(0, 0, 0, .4, .3, .5); F.bola(.085, .12, .085, 5, 3, { liso: 0 }); F.sai(); }],
  caco: [30, F => { F.cor('1c1a26', .5).lamelar(.14, -.14, .3, .34, -.5, .5, 2, 3, [['8f2a22', .1], ['1c1a26', .5]], { z: -.3 }); }]
};
BT.fazProps = el => { for (const k in BT.PROPS) { const F = new BT.Forma(k.length * 7); F.osso(0); BT.PROPS[k][1](F); el.registra(k, F, BT.PROPS[k][0]); } };
// Escreve um corpo rígido: posição, giro e escala no osso 0.
const E_ = new T.Euler(), M_ = new T.Matrix4(), Q_ = new T.Quaternion(), V_ = new T.Vector3(), S_ = new T.Vector3();
BT.rigido = (el, tipo, x, y, z, rx, ry, rz, s, some, brilho, r, g, b) => { const o = el.poe(tipo, 0, some || 0, brilho == null ? 1 : brilho, .37, r == null ? .5 : r, g == null ? .5 : g, b == null ? .5 : b); if (o < 0) return; M_.compose(V_.set(x, y, z), Q_.setFromEuler(E_.set(rx || 0, ry || 0, rz || 0, 'YXZ')), Array.isArray(s) ? S_.set(...s) : S_.setScalar(s || 1)); const e = M_.elements, D = el.dados; for (let i = 0; i < 3; i++) { D[o + i * 4] = e[i]; D[o + i * 4 + 1] = e[4 + i]; D[o + i * 4 + 2] = e[8 + i]; D[o + i * 4 + 3] = e[12 + i]; } };
})(typeof window !== 'undefined' ? window : globalThis);
