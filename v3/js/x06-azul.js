// Bonfire Nexus | Tremaynor III. A paisagem passa através da superfície
// mais próxima da nau, sem acumular as madeiras e cavernas do outro bordo.
(function(B){
'use strict';
const construir=B.criarNau;
if(typeof construir!=='function')return;
function tingir(m,classe){
 const antes=m.onBeforeCompile,chave=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>chave+'|nau-azul-'+classe;
 m.onBeforeCompile=function(shader,r){
  antes.call(this,shader,r);
  shader.vertexShader='varying vec3 vozMar,vozProa;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vozMar=mvPosition.xyz;
   vozProa=position;
  `);
  shader.fragmentShader='varying vec3 vozMar,vozProa;\n#define NAU_'+classe+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 marinha=vec3(.006,.020,.054);
    vec3 noite=vec3(.020,.120,.263);
    vec3 espectro=vec3(.127,.623,.871);
    vec3 espuma=vec3(.434,.905,1.);
    float luz=dot(diffuseColor.rgb,vec3(.27,.53,.20));
    float ganho=dot(outgoingLight,vec3(.3,.49,.21));
    vec3 nAzul=normalize(cross(dFdx(vozMar),dFdy(vozMar)));
    float perfil=pow(1.-clamp(abs(dot(nAzul,normalize(vozMar))),0.,1.),3.5);
    float glint=smoothstep(.83,.98,abs(dot(nAzul,normalize(vec3(-.27,.72,.38)))));
    float longe=smoothstep(60.,173.,length(vozMar));
    float nevoa=sin(vozProa.y*.48+vozProa.z*.139+vozProa.x*.26)*.24+.52;
    // A marchetaria continua completamente sólida. A cor depende da luz
    // recebida para conservar a sombra dos cabos, a rosa e os avisos de golpe.
    #ifdef NAU_PISO
      vec3 madeira=mix(marinha*.55,noite*.64,smoothstep(.02,.29,luz));
      float incrustado=smoothstep(.25,.5,luz);
      madeira=mix(madeira,vec3(.182,.325,.389),incrustado*.78);
      outgoingLight=madeira*clamp(.50+.77*ganho/max(.024,luz),.67,2.63)+totalEmissiveRadiance;
    #endif
    #ifdef NAU_PANO
      float tinta=diffuseColor.r;
      float bordado=smoothstep(.146,.477,luz);
      float cranio=smoothstep(.48,.81,luz);
      vec3 pano=mix(marinha*.34,noite*.91,smoothstep(.01,.24,tinta));
      pano=mix(pano,vec3(.103,.43,.576),bordado);
      pano=mix(pano,vec3(.57,.855,.93),cranio);
      float dobra=clamp(.43+.82*ganho/max(.018,luz),.6,1.5);
      vec2 borda=abs(fract(vMapUv*2.)-.5);
      float realce=smoothstep(.483,.497,max(borda.x,borda.y));
      outgoingLight=pano*dobra+espectro*(.026+perfil*.48)+espuma*(cranio*.28+realce*.51);
      outgoingLight.r*=.8;
      diffuseColor.a=clamp(.745+longe*.064+perfil*.157+bordado*.14+cranio*.115-nevoa*.062+realce*.09,.53,.963);
    #endif
    #ifdef NAU_CASCO
      if(abs(vozProa.x)<3.72&&abs(vozProa.z-27.15)<2.08&&abs(vozProa.y-.2465)<.006){
        diffuseColor.a=1.;
      }else{
        float verniz=smoothstep(.011,.193,luz);
        float prata=smoothstep(.2,.424,luz);
        float osso=smoothstep(.48,.72,luz);
        vec3 cor=mix(marinha*.31,noite*.98,verniz);
        cor=mix(cor,vec3(.102,.452,.641),prata);
        cor=mix(cor,vec3(.46,.78,.819),osso);
        float direcao=clamp(.33+.67*ganho/max(.008,luz),.34,1.72);
        float juntas=perfil*(.18+.37*prata+.18*verniz);
        outgoingLight=cor*direcao+espectro*(.024+juntas+.018*nevoa)+espuma*(osso*.12+prata*glint*.62+perfil*.09)+totalEmissiveRadiance;
        diffuseColor.a=clamp(.877-longe*.032+.128*perfil+.053*prata-.044*nevoa,.66,.989);
      }
      // Portinholas acima da luz de resgate. Tape as costas da chapa, a
      // dobradiça e o friso, exceto os vãos vazados de madeira da grade.
      if(abs(vozProa.x)<4.32&&abs(vozProa.z-27.15)<2.54&&vozProa.y>-.25&&vozProa.y<4.55)diffuseColor.a=1.;
      if(vozProa.z>81.8&&vozProa.z<91.8&&vozProa.y>7.3&&vozProa.y<15.4&&luz<.018){
        outgoingLight=marinha*.19; diffuseColor.a=1.;
      }
    #endif
    #ifdef NAU_FAROL
      outgoingLight=mix(espectro,espuma,smoothstep(.36,.82,luz))*(.88+.96*luz);
      diffuseColor.a=.942;
      if(abs(vozProa.x)<4.32&&abs(vozProa.z-27.15)<2.54&&vozProa.y<4.55)diffuseColor.a=1.;
      // A íris segue a pedra translúcida original da carranca, nos dois lados.
      if(vozProa.z>84.0&&vozProa.z<90.5&&vozProa.y>8.35&&vozProa.y<12.6){
        vec2 iris=vozProa.zy-vec2(86.65,9.91);
        iris.y+=.31*iris.x;
        float halo=1.-smoothstep(.62,2.64,length(iris));
        float corte=smoothstep(.78,1.02,abs(iris.x+.11*iris.y)*2.76+abs(iris.y)*.69);
        outgoingLight=mix(marinha*.18,mix(espectro*.6,espuma*1.47,halo),corte)
          +espuma*1.33*(1.-smoothstep(.12,.29,length(iris-vec2(.33,.6))));
        diffuseColor.a=.996;
      }
    #endif
    #include <opaque_fragment>
  `);
 };
 m.needsUpdate=true;
}
B.criarNau=function(T){
 const o=construir(T),g=o.grupo;
 const cascos=[],vistos=new Set();
 const tablado=g.getObjectByName('Convés e marchetaria');
 if(!tablado||!g.userData.pulsoDoCasco)return o;
 const pano=g.getObjectByName('Velas de gávea, joanetes e pano grande');
 // A mesma geometria, seus pesos e cortes de alfa escrevem profundidade
 // antes da mistura. Nenhuma segunda malha, textura ou alvo de render.
 const base=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,blending:T.NoBlending});
 const vela=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,blending:T.NoBlending,map:pano.material.map,alphaTest:pano.material.alphaTest});
 function liberar(){
   tablado.material.removeEventListener('dispose',liberar);
   base.dispose();vela.dispose();
 }
 tablado.material.addEventListener('dispose',liberar);
 const vista=new T.Frustum(),pv=new T.Matrix4();
 let ultimo=-1,anterior;
 function profundidade(r,cena,cam){
   if(r.info.render.frame===ultimo&&anterior===cam)return;
   ultimo=r.info.render.frame;anterior=cam;
   vista.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const m of cascos){
     if(!m.visible||!m.material.visible||!cam.layers.test(m.layers)||m.frustumCulled&&!vista.intersectsObject(m))continue;
     m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);
     m.normalMatrix.getNormalMatrix(m.modelViewMatrix);
     r.renderBufferDirect(cam,cena,m.geometry,m===pano?vela:base,m,null);
   }
 }
 for(const m of g.children){
   if(!m.isMesh)continue;
   if(m===tablado){tingir(m.material,'PISO');continue;}
   const mat=m.material;
   if(!vistos.has(mat)){
     vistos.add(mat);
     mat.transparent=true;mat.forceSinglePass=true;mat.depthWrite=false;mat.depthFunc=T.EqualDepth;
     tingir(mat,m===pano?'PANO':mat.isMeshBasicMaterial?'FAROL':'CASCO');
   }
   m.renderOrder=-34;
   cascos.push(m);
   const antes=m.onBeforeRender;
   m.onBeforeRender=function(r,cena,cam,...args){
     antes.call(this,r,cena,cam,...args);
     profundidade(r,cena,cam);
   };
 }
 return o;
};
})(window.BT);
