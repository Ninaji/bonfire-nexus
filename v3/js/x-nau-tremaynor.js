// Arte original da equipe Bonfire Nexus • X06, estaleiro local em build/locais-v3/x06/estaleiro/nau.js.
// Tremaynor | Galeão de guerra, desenho de estaleiro para a luta do Casco Reanimado.
// Proa +Z, embarque por +X. A água encontra o fundo a -29.76.
(function () {
'use strict';
window.BT = window.BT || {};
window.BT.criarNau = function (THREE) {
 const grupo = new THREE.Group(), anim = [];
 grupo.name = 'Galeão | Casco Reanimado';
 const T=THREE, PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,abs,max,min}=Math;
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mix=(a,b,u)=>a+(b-a)*u, interp=(a,b,u)=>add(a,mul(diff(b,a),u)),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  unit=a=>mul(a,1/Math.hypot(...a)), up=[0,1,0], X=[1,0,0], Z=[0,0,1], syms=[-1,1];
 let seed=72329;
 function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
 const pick=a=>a[Math.floor(rng()*a.length)];
 const ink=0x171728, indigo=0x26223b, iron=0x363653, steel=0x53526a, tar=0x2d1721, shadow=0x422233,
   cedar=0x6d3340, mahogany=0x8a433c, board=0xb25c43, gold=0xe1a14e, light=0xffdb88,
   bronze=0x995029, red=0xb3283a, cloth=0x711638, ocher=0xc08a59, rope=0x472d32, bone=0xffe5b1, fire=0xffb650, ghost=0x59edda;
 // Construção em lotes. Cores de vértice lineares, sem material individual para as peças.
 let pos=[], col=[], colors=new Map();
 function tri(a,b,c,t){
   if(!colors.has(t)) colors.set(t,new T.Color(t).toArray());
   const rgb=colors.get(t);
   pos.push(...a,...b,...c);
   col.push(...rgb,...rgb,...rgb);
 }
 function quad(a,b,c,d,t){tri(a,b,c,t);tri(c,d,a,t)}
 // O descarte de materiais pela troca de cena também libera os dois atlas
 // privados. O listener é único mesmo se o descarte se repetir.
 function comAtlas(opcoes){
   const mat=new T.MeshLambertMaterial(opcoes), atlas=opcoes.map;
   function liberar(){
     mat.removeEventListener('dispose',liberar);
     atlas.dispose()
   }
   mat.addEventListener('dispose',liberar);
   return mat
 }
 function mesh(name,geo,mat,shadow=true){
    const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=shadow;m.receiveShadow=shadow;grupo.add(m);return m;
 }
 const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function flush(name,mat=matte) {
   if(!pos.length)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.computeVertexNormals();pos=[];col=[];
   return mesh(name,geo,mat,mat===matte);
 }
 function tube(a,b,r,t,r2=r,n=8,start=PI/8){
   const axis=unit(diff(b,a)), u=unit(cross(axis,abs(axis[1])>.98?Z:up)),v=cross(u,axis);
   let f,g;
   for(let i=0;i<=n;i++){
     const angle=i*TAU/n+start, w=add(mul(u,cos(angle)),mul(v,sin(angle))),p=add(a,mul(w,r)),q=add(b,mul(w,r2));
     if(i){quad(f,g,q,p,t);tri(a,f,p,t);if(r2)tri(b,q,g,t)}
     f=p;g=q;
   }
 }
 function prism(a,b,w,h,t,w2=w,h2=h,dir){
   const axis=unit(diff(b,a)), u=unit(cross(axis,dir||(abs(axis[1])>.98?Z:up))),v=cross(u,axis);
   const p=(o,x,y,W,H)=>add(o,add(mul(u,x*W*.5),mul(v,y*H*.5)));
   const q=(o,W,H)=>[[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,y])=>p(o,x,y,W,H));
   const A=q(a,w,h),B=q(b,w2,h2);
   quad(...A,t);quad(...B,t);
   for(let i=0;i<4;i++){let j=(i+1)%4;quad(A[i],A[j],B[j],B[i],t)}
 }
 function box(x,y,z,w,h,d,t){prism([x,y,z-d/2],[x,y,z+d/2],w,h,t)}
 function line(points,r,t,n=5){
   for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,t,r,n);
 }
 function path(a,b,d,t=.1,c=rope,n=6){
   const pts=[];
   for(let i=0;i<=n;i++){let u=i/n;pts.push(add(interp(a,b,u),[0,-d*4*u*(1-u),0]))}
   line(pts,t,c,4);
 }
 // Balizas da quilha | z, meia boca, elevação da borda.
 const stations=[
  [-70,12.6,19.6],[-64,16.9,16.2],[-57,18.7,14.3],[-49,20.35,13.0],[-41,21.35,12.2],
  [-36,21.75,8],[-29,22.1,6.2],[-23,22.35,4.8],[-17,22.43,1.3],[-12,22.5,.2],
  [-5,22.53,0],[2.02,22.53,0],[11.42,22.53,0],[20,22.52,0],[26,22.38,.3],[31,22.08,2.1],[34.4,21.81,3.25],
  [37,21.51,4.5],[44,20.4,5.3],[51,18.96,6.1],[58,16.95,7.2],[64,14.4,8.3],
  [70,11.1,10.3],[75,7.8,13],[80,4,16.9],[84,.14,21.4]
 ];
 function bal(z){
   let i=1;while(i<stations.length-1&&z>stations[i][0])i++;
   let [z0,x0,y0]=stations[i-1],[z1,x1,y1]=stations[i],f=(z-z0)/(z1-z0);
   return [mix(x0,x1,f),mix(y0,y1,f)]
 }
 function hall(s,z,k=0,o=0){
   let [x,h]=bal(z);
   let v=max(0,(z-35)/49),w=max(0,(-z-40)/30);
   const bordo=s===1 && z>=-5 && z<=20 && k<=1.7;
   return [bordo?x-.07:s*(x*(1+.07*sin(PI*min(1,k/26))-.9*Math.pow(k/38,4.5))+o),h-k-h*k/58,z-k*.45*v*v+k*.26*w*w]
 }
 const bands=[
  [0,-.40,light], [.42,.12,gold],[.65,-.1,shadow],[1.7,0,red],[2.7,.5,bronze],[3,.65,gold],[3.52,0,tar],
  [4,.03,indigo],[10,.39,bronze],[10.38,.48,gold],[10.72,0,tar],[11.1,.06,cedar],[15.8,0,shadow],
  [17,.2,bronze],[17.4,.48,gold],[17.8,.2,shadow],[18.4,.0,indigo],[23,.34,tar],[24,.19,bronze],
  [24.7,.0,cedar],[26,0,shadow],[27.25,0,tar],[28.5,0,shadow],[29.75,.05,bronze],[31.5,0,ink],[35,0,tar],[38,0,tar]
 ];
 function hull(){
  stations.slice(1).forEach(([z,x,h],i)=>{
   let [Z0,X0,H0]=stations[i];
   for(let s of syms){
    for(let j=1;j<bands.length;j++){
      const [a,m,t]=bands[j-1],[b,n]=bands[j];
      quad(hall(s,Z0,a,m),hall(s,z,a,m),hall(s,z,b,n),hall(s,Z0,b,n),t);
    }
   }
   let y=z<=-41?12:z<=-23?4.6:z>=58?7:z>=37?4:0;
   if(y!==0)quad([-X0,y,Z0],[X0,y,Z0],[x,y,z],[-x,y,z],board);
   for(let s of syms){
      quad(hall(s,Z0,0,-.4),hall(s,z,0,-.4),[s*(x-.4),y,z],[s*(X0-.4),y,Z0],mahogany);
   }
  
  });
  for(let z of [-70,84])for(let j=1;j<bands.length;j++){
    const [a,m,t]=bands[j-1],[b,n]=bands[j];
    quad(hall(1,z,a,m),hall(-1,z,a,m),hall(-1,z,b,n),hall(1,z,b,n),t)
  }
 }
 hull();
 flush('Obra viva e costados');
 // O convés plano tem 57,4 m úteis de tabuado, com juntas desencontradas.
 // A rosa dos ventos é marchetaria no próprio piso. Nenhum decalque suspenso.
 function deck(){
  const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;
  const c=atlas.getContext('2d'),l=22.53;
  c.scale(2048/(l*2),2048/57.4);c.translate(l,23);
  c.fillStyle='#351d29';c.fillRect(-l,-23,l*2,57.4);
  function pol(a,cor,stroke=0){
   c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
   if(stroke){c.lineWidth=stroke;c.strokeStyle=cor;c.stroke()}
   else{c.fillStyle=cor;c.fill()}
  }
  function arco(x,y,r,cor,w=0){
   c.beginPath();c.arc(x,y,r,0,TAU);
   if(w){c.strokeStyle=cor;c.lineWidth=w;c.stroke()}else{c.fillStyle=cor;c.fill()}
  }
  let cols=50,W=l*2/cols;
  for(let i=0;i<cols;i++){
   let x=-l+i*W;
   for(let y=-32+rng()*8;y<34.4;){
    let h=8+rng()*6,v=pick(['#967156','#a47d60','#9d7456','#a97b5d','#915f4b','#9d6951','#94694e','#986c4d']);
    c.fillStyle=v;c.fillRect(x+.012,y+.024,W-.029,h-.045);
    c.fillStyle='#ebc39666';c.fillRect(x+.015,y+.035,.031,h-.15);
    c.fillStyle='#54263855';c.fillRect(x+W-.067,y+.035,.043,h-.15);
    for(let j=0;j<9;j++){
     let q=x+.1+rng()*(W-.2),b=y+.3+rng()*(h-1.6),n=min(y+h-.14,b+.22+rng()*4);
     pol([[q,b],[q+.035,b+.18],[q+.021,n-.19],[q+.046,n],[q-.015,b+.52]],j%2?'#65383354':'#e4b68c48');
    }
    for(let a of [.17,W-.17])for(let b of [.21,h-.21]){
      arco(x+a,y+b,.057,'#452335');arco(x+a,y+b,.032,'#ab7f63')
    }
    if(rng()<.38){
     c.save(); c.translate(x+.2+rng()*(W-.4),y+1+rng()*(h-2));c.scale(.47,1);arco(0,0,.1,'#692f245c');
     arco(0,0,.173,'#633c2c5e',.035);arco(0,0,.25,'#e5b68950',.025);c.restore()
    }
    y+=h;
   }
  }
  c.translate(0,6.72);
  const a='#dfac65',b='#8b4931',k='#63302f',e='#eab96b';
  c.globalAlpha=.8;
  let per=[[19.88,-14.34],[17.18,-17.04],[-17.18,-17.04],[-19.88,-14.34],[-19.88,14.34],[-17.18,17.04],[17.18,17.04],[19.88,14.34]];
  pol(per,k,.47);pol(per,a,.223);
  c.save(); c.scale(.966,.961);pol(per,k,.098);c.restore();
  for(let s of syms)for(let t of syms){
    c.save();c.scale(s,t);
    pol([[18.89,10],[18.9,13.83],[16.61,16.03],[12,16.03],[16,15.45],[17.5,14.1]],k);
    pol([[18.79,11.56],[18.64,13.77],[16.45,15.88],[14.11,15.88],[16.25,15.47],[18.2,13.66]],e);
    pol([[17.91,13.3],[16.72,13.14],[16,14.59],[17.36,14.26]],a);
    c.restore();
  }
  arco(0,0,8.74,k,.1);arco(0,0,8.31,k,.52);arco(0,0,8.39,a,.18);arco(0,0,6.6,k,.1);
  for(let i=0;i<48;i++){
    c.rotate(PI/24);
    if(i%3===0){
      pol([[0,8.86],[-.38,8.3],[0,7.63],[.38,8.3]],k);
      pol([[0,8.68],[-.19,8.25],[0,7.93],[.19,8.25]],e)
    }else pol([[-.039,7.74],[.039,7.74],[0,7.34]],k)
  }
  arco(0,0,5.56,k,.13);arco(0,0,5.2,a,.34);
  for(let i=0;i<8;i++){
    c.rotate(PI/4);let h=i%2?10.8:7.28;
    pol([[-1.66,1.11],[0,h],[1.66,1.11]],k);
    pol([[0,1.11],[0,h-.8],[1.33,1.5]],a);
    pol([[0,1.1],[0,h-.8],[-1.33,1.5]],b)
  }
  arco(0,0,2.21,k);arco(0,0,2.02,a,.12);
  pol([[0,-1.91],[.96,0],[0,1.91],[-.96,0]],a);
  pol([[0,-1.91],[.96,0],[0,1.91]],b);
  // Limite visual da sombra das amuradas e dos castelos.
  for(let s of syms){
   const g=c.createLinearGradient(s*17.6,0,s*22.53,0);
   g.addColorStop(0,'#37152a00');g.addColorStop(1,'#331128bc');
   c.fillStyle=g;c.fillRect(-23,-30,46,55);
  }
  let tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  let verts=[],uvs=[];
  function vert(s,z){
    const x=s*bal(z)[0];
    verts.push(x,0,z);uvs.push((x+l)/(2*l),1-(z+23)/57.4)
  }
  for(let i=1;i<stations.length;i++){
    let a=stations[i-1][0],b=stations[i][0];if(a< -23||b>34.4)continue;
    vert(-1,a);vert(-1,b);vert(1,b);vert(-1,a);vert(1,b);vert(1,a)
  }
  let ge=new T.BufferGeometry();
  ge.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  ge.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));ge.computeVertexNormals();
  mesh('Convés e marchetaria',ge,comAtlas({map:tex}));
 }
 deck();
 // Portinholas e bocas de fogo. O eixo de cada canhão acompanha a curvatura externa.
 const luzes=[],boom=[0,29,113];
 function bateria(s,z,k,canhao){
   const o=hall(s,z,k,.40), normal=unit(diff(hall(s,z+.3,k),hall(s,z-.3,k)));
   const frente=unit([s*normal[2],0,-s*normal[0]]);
   const p=(u,v,w)=>add(add(add(o,mul(normal,u)),[0,v,0]),mul(frente,w));
   let l=canhao?1.68:1.31,h=canhao?1.53:1.2;
   for(let [w,u,v,t] of [[-.08,l+.27,h+.26,tar],[.02,l,h,canhao?bronze:gold],[.09,l-.15,h-.13,ink]]){
     quad(p(-u,-v,w),p(u,-v,w),p(u,v,w),p(-u,v,w),t);
   }
   if(canhao){
     prism(p(0,h,.03),p(0,h+.62,1.86),l*2+.3,.32,mahogany);
     prism(p(0,h+.61,1.78),p(0,h+.71,2.03),l*2+.39,.33,gold);
     tube(p(0,0,.02),p(0,0,3.1),1.04,iron,.83);
     tube(p(0,0,1.52),p(0,0,1.8),1,steel);
     tube(p(0,0,2.74),p(0,0,3.28),.99,bronze,1.05);
     tube(p(0,0,3.29),p(0,0,3.36),.70,0x0b0b1a);
   } else {
     luzes.push(()=>{for(let a of syms)quad(p(a*.12,.74,.10),p(a*.76,.74,.10),p(a*.76,-.78,.10),p(a*.12,-.78,.10),fire)});
   }
 }
 for(let s of syms){
   for(let i=-6;i<=7;i++)bateria(s,i*7.25,7,true);
   for(let i=-7;i<=7;i++)bateria(s,i*7.25+3.625,14,i%2===0);
   for(let i=-7;i<=7;i++)bateria(s,i*7.25,20.94,false);
   for(let i=-6;i<=6;i++){
     const z=i*7.25+3.625;
     for(let [a,b,t,h] of [[3.5,10,tar,.49],[10.3,10.79,light,.63],[17,24,tar,.52],[24,27.3,bronze,.46]]){
       let A=hall(s,z,a,.21),B=hall(s,z,b,.21);
       prism(A,B,h,h,t);
     }
   }
   for(let i=1;i<stations.length;i++){
     for(let k of [5,9.1,11.69,15.9,19,22.88,25.46,26.55,27.92,29]){
       let a=stations[i-1][0],b=stations[i][0];
       quad(hall(s,a,k,.10),hall(s,a,k+.08,.10),hall(s,b,k+.08,.10),hall(s,b,k,.10),0x29192a)
     }
   }
 }
 flush('Baterias de canhões e obras mortas');
 // Cabeça da proa, esculpida em seções de madeira folheada.
 function escama(secoes,cores,N=12){
   let ant;
   secoes.forEach(([z,y,w,h,t])=>{
    let q=Array.from({length:N},(_,i)=>[sin(TAU*i/N)*w,y+h*cos(TAU*i/N),z]);
    if(ant)for(let i=0;i<N;i++)quad(ant[i],ant[(i+1)%N],q[(i+1)%N],q[i],t||cores[min(i,N-i-1)%cores.length]);
    ant=q;
   });
 }
 function ponta(pts,t,r=.82){
   for(let i=1;i<pts.length;i++){
    const [x,y,z,a]=pts[i-1],[p,q,s,b]=pts[i];
    tube([x,y,z],[p,q,s],a,t,b,6);
    if(i<pts.length-1)tube([x,y+a*r,z],[p,q+b*r,s],a*.24,light,b*.24,5)
   }
 }
 escama([[68,-8,1,.1],[79,-6,3.9,14.8],[85,-2,3.3,9.5],[92,2,2,5],[96,5,.1,.1]],[gold,bronze,mahogany,shadow,bronze,gold]);
 escama([[73,7,2,5],[81,9,8.3,9.5],[86,9.3,7,7],[92,9.7,5.7,4.7],[96,10.2,4.4,3.4],[98,10,.04,.04]],[light,gold,bone,light,gold,bronze]);
 escama([[75,-7,.2,.2],[84,-4,4,4],[93,-2,3.6,2.4],[99,1,2.2,1.2],[101,4,.02,.02]],[gold,bronze,light,gold,bronze,gold]);
 for(let s of syms){
  const face=([z,y,o=0])=>[s*(7.55-(z-86)*.25+o),y,z];
  for(let q of [
   [[82,15.3,1.9],[91.6,9.2,.5],[88.6,7.4,.6],[83,8.9,1.2],ink],
   [[84.1,12.55,1.8],[90.37,9.15,.95],[87.7,8.42,.89],[84.6,9.2,1.51],ghost]
  ]){
   let c=q.pop(),pts=q.map(face);
   if(c===ghost)luzes.push(()=>quad(...pts,c));else quad(...pts,c)
  }
  const horn=(a,t=gold)=>ponta(a.map(([z,y,x,r])=>[s*x,y,z,r]),t);
  horn([[90.9,10.36,6.21,.42],[81,16,9.8,2.3],[73,17.6,14.2,1.94],[65,21.3,15.6,1.3],[60,26,16.14,0]]);
  horn([[85,8.4,7.18,1.12],[74,10.2,11.4,2.21],[68,12,16.8,1.3],[57,18,20.86,0]],bronze);
  horn([[77,7.5,9.7,1.63],[65,8.4,17.32,1.34],[56,10.28,21.63,.7],[51,13.37,22.81,0]]);
  horn([[87,5.18,5.87,1.46],[89,1.73,5.6,.87],[92,-.31,5.3,0]],bone);
  horn([[93,7.26,4.28,1.31],[94,3.2,4.24,.72],[96,1.51,3.9,0]],bone);
  horn([[88,-3.33,3,1.34],[92,1.62,3.35,0]],light);
  horn([[77,8,7.0,1.45],[75,-2.85,9.25,1.12],[69,-8.6,12.5,.8],[61,-14.39,15.7,0]],gold);
  path([s*10,-.4,72],boom,5,.20,tar,8);
  path([s*11,4,71],[0,23,102],4,.20,tar,8);
  // Esporas junto à bochecha.
  for(let j=0;j<4;j++){
   let z=61.3-j*5.4,x=bal(z)[0];
   horn([[z,2,x-.15,.8],[z-2.5,6.4,x+1.45,1.17],[z-6.8,11.3-.6*j,x+5-j*.44,0]],j%2?bronze:gold);
  }
 }
 flush('Carranca do abismo');
 // Lanternas usam vidro opaco que preserva a leitura mesmo com a luz do pôr do sol.
 function lamp(x,y,z,r,cor=fire){
   let a=h=>[x,y+h*r,z];
   const tramo=(i,j,w,n,t)=>tube(a(i),a(j),w*r,t,n*r,6);
   tramo(-1.1,0,.45,.8,ink);tramo(-.25,.18,.86,.97,gold);
   luzes.push(()=>tramo(.18,2.37,.75,1,cor));
   for(let i=0;i<6;i++){
    let u=i*PI/3+PI/8,v=(h,k)=>[x+k*r*cos(u),y+h*r,z+k*r*sin(u)];
    prism(v(.16,.73),v(2.4,.97),.14*r,.14*r,bronze)
   }
   tramo(2.32,2.57,1.28,1.23,gold);tramo(2.57,3.6,1.19,.3,indigo);tramo(3.52,4.43,.30,.01,gold)
 }
 // Balaustrada. O portaló em +X deixa 9,42 m entre os cabeços.
 function mourao(x,y,z,h,r){
    const a=v=>[x,y+v*h,z];
    tube(a(-.12),a(.97),r,shadow,r*.84);
    tube(a(.01),a(.17),r,bronze);
    tube(a(.41),a(.47),r*.94,gold);
    tube(a(.84),a(.93),r,gold);
    tube(a(.93),a(1),r,light,r*.54);
 }
 for(let z of [1.54,11.90]){
   mourao(22.03,0,z,1.75,.47);
   for(let j=0;j<4;j++)tube([22.03,.98+.11*j,z],[22.03,1.07+.11*j,z],.463,ocher);
 }
 function balaustrada(){
  for(let s of syms){
   for(let i=1;i<stations.length;i++){
    let [a,wa,ha]=stations[i-1],[b,wb,hb]=stations[i];
    if(a< -49||b>80)continue;
    if(s>0&&a===2.02)continue;
    if(s>0&&b===2.02)b=1.54;
    if(s>0&&a===11.42)a=11.90;
    const at=(u,y,d=.49)=>[s*(mix(wa,wb,u)-d),mix(ha,hb,u)+y,mix(a,b,u)];
    prism(at(0,.11),at(1,.11),.83,.41,tar);
    prism(at(0,.35),at(1,.35),.77,.16,bronze);
    prism(at(0,.58),at(1,.58),.49,.29,mahogany);
    prism(at(0,1.03),at(1,1.03),.56,.23,cloth);
    prism(at(0,1.19),at(1,1.19),.68,.17,gold);
    const N=Math.round((b-a)/2.7);
    for(let j=0;j<N;j++){
      if(s>0&&a===11.90&&j===0)continue;
      let [x,y,z]=at(j/N,0);
      box(x,y+.63,z,.59,1.26,.57,shadow);
      box(x,y+1.16,z,.76,.25,.78,bronze);
      box(x,y+1.28,z,.74,.11,.73,light);
      let d=.56;
      if(a< -17||a>31)box(x,y+1.5,z,d,.38,d,mahogany)
    }
    // Anéis de madeira fecham o vão acima da borda, onde a altura muda.
    const Y=(b<=-41?12:b<=-23?4.6:b>=58?7:b>=37?4:0);
    quad([s*(wa-.38),Y,a],[s*(wb-.38),Y,b],at(1,0,.38),at(0,0,.38),mahogany);
    if(ha<Y||hb<Y)prism([s*(wa-.5),Y+.4,a],[s*(wb-.5),Y+.4,b],.66,.86,cedar);
   }
  }
 }
 balaustrada();
 // Pares de vigias em braços sobre o costado. Deixam passagem livre à câmera.
 for(let s of syms)for(let z of s<0?[-12,-.7,14.14,26.2]:[-10,23.4]){
   let x=24.91*s, y=bal(z)[1];
   prism([22.09*s,y-4,z],[x,y+.41,z],.84,.93,shadow,.51,.52);
   prism([22.14*s,y+.48,z],[x,y+.48,z],.79,.52,bronze);
   prism([22.29*s,y+.78,z],[x,y+.78,z],.72,.11,gold);
   mourao(x,y+.44,z,1.96,.47);
   lamp(x,y+2.4,z,.68);
 }
 // Pares de escadas e corredores pelos bordos. As travessas baixas deixam o centro aberto.
 function escada(x,z,s,w,d,H,y,N){
    const a=(u,v,k=0)=>[x+u,y+v*H+k,z+s*d*v];
    for(let j=0;j<N;j++){
      let h=H/N,c=y+(j+1)*h,Z=z+s*d*(j+.5)/N;
      box(x,c-h*.6,Z,w,h*1.24,d/N,cedar);
      box(x,c-.052,Z-s*.036,w+.08,.122,d/N+.054,board);
      box(x,c-.072,Z-s*(d/N*.5+.08),w+.14,.12,.116,j%4===0?gold:bronze)
    }
    for(let k of syms){
     let X=k*w*.5;
     prism(a(X,0,-.23),a(X,1,-.23),.36,.87,shadow);
     prism(a(X,0,.15),a(X,1,.15),.34,.25,bronze);
     prism(a(X,0,1.27),a(X,1,1.27),.33,.24,mahogany);
     prism(a(X,0,1.41),a(X,1,1.41),.39,.11,gold);
     for(let j=0;j<=4;j++)mourao(...a(X,j/4),1.64,j===0||j===4?.29:.21)
    }
 }
 function portal(z,s,y,half,stairs,x0){
   let W=bal(z)[0];
   box(0,y*.5,z+s*.28,W*2,y,.69,tar);
   for(let i=-half;i<half;i++){
     let w=W/half;
     box(w*(i+.5),y/2,z-s*.07,w-.041,y-.35,.24,pick([cedar,mahogany,mahogany,0x773345]));
   }
   box(0,.26,z-s*.22,W*2,.51,.38,shadow);
   box(0,.57,z-s*.24,W*2,.14,.41,bronze);
   box(0,y-.41,z-s*.19,W*2,.39,.44,cloth);
   box(0,y-.11,z-s*.18,W*2+.16,.25,.49,gold);
   for(let a of syms){
    for(let u of [3.8,9.2,16.8,20.9]){
     let x=a*u;
     box(x,y*.5,z-s*.34,.67,y,.57,shadow);
     for(let v of [.6,y-.55])box(x,v,z-s*.34,.79,.31,.71,gold);
    }
    for(let u of [6.5,18.8]){
     let x=a*u;
     const o=h=>[x,y*.53,z-s*h];
     tube(o(.16),o(.34),1.45,shadow,1.38,12);
     tube(o(.34),o(.54),1.21,bronze,1.22,12);
     tube(o(.56),o(.61),1.06,gold,1.01,12);
     tube(o(.61),o(.66),.85,tar,.89,12);
     luzes.push(()=>tube(o(.66),o(.68),.75,fire,.75,12));
     box(x,y*.53,z-s*.73,1.58,.12,.11,iron);
     box(x,y*.53,z-s*.73,.12,1.58,.11,iron)
    }
    escada(x0*a,z-s*stairs,s,5.46,stairs,y,0,14);
    for(let u of [4.07,8.46,16.28,20.45]){
      let x=a*u;
      mourao(x,y,z+s*.48,1.83,.374);
      if(u===8.46||u===16.28)lamp(x,y+1.97,z+s*.48,.58)
    }
    for(let v of [.36,.84,1.31])box(a*18.88,y+v,z+s*.48,5.72,.22,.34,v===1.31?gold:mahogany)
   }
   for(let v of [.36,.84,1.31])box(0,y+v,z+s*.48,16.86,.22,.34,v===1.31?gold:mahogany);
   mourao(0,y,z+s*.48,1.83,.374);
 }
 portal(-23,-1,4.6,21,6.9,12.45);
 portal(34.4,1,4,21,6.10,12.45);
 // A escotilha gradeada tem luz no vão. Fica fora da zona de luta, à frente do traquete.
 function escotilha(){
  let z=27.15;
  box(0,.06,z,8.1,.13,4.71,tar);
  box(0,.14,z,7.91,.11,4.55,bronze);
  box(0,.21,z,7.63,.073,4.31,ink);
  for(let s of syms){
   let x=1.89*s;
   box(x,.28,z,3.62,.21,4.11,mahogany);
   box(x,.38,z,3.1,.075,3.56,tar);
   for(let k=-4;k<=4;k++)box(x+k*.32,.424,z,.132,.128,3.7,steel);
   for(let k=-3;k<=3;k++)box(x,.436,z+k*.51,3.36,.117,.14,iron);
   for(let t of syms){
     box(3.52*s,.424,z+1.4*t,.89,.1,.34,iron);
     tube([s*3.73,.47,z+t*1.39-.22],[s*3.73,.47,z+t*1.39+.22],.12,bronze);
   }
   luzes.push(()=>{
    for(let i=0;i<5;i++){
     let a=pick([-3,-2,-1,0,1,2,3]),b=pick([-3,-2,-1,0,1,2]),u=x+(a+.5)*.32,v=z+(b+.5)*.51;
     quad([u-.093,.421,v-.19],[u+.093,.421,v-.19],[u+.093,.421,v+.19],[u-.093,.421,v+.19],0xc86433)
    }
   })
  }
  box(0,.45,z,1.45,.22,.42,steel);
  tube([0,.54,z],[0,.62,z],.26,gold,.17);
 }
 escotilha();
 flush('Portaló, balaustrada, escotilha e escadas');
 // Portas reforçadas, bandeiras, lampiões e vitrais da câmara do capitão.
 function quarto(){
  const z=-40.7;
  box(0,13.7,z-3.6,40.2,19.13,7.4,indigo);
  for(let i=-17;i<17;i++)box(i*1.18+.59,12.5,z+.16,1.13,15.37,.34,pick([cedar,cedar,0x692835,mahogany]));
  for(let [h,w,b,d,t] of [[5.22,41,.85,.94,tar],[5.8,41,.31,1.04,bronze],[13.2,41,.71,1.2,tar],
    [13.67,41.1,.41,1.5,light],[18.7,41.1,1.38,1.5,tar],[19.56,42,.5,2.35,gold],[21.71,40,.39,1.6,bronze],
    [23.13,41.75,1.4,1.92,shadow],[23.97,43,.38,2.55,light]]){
   box(0,h,z+.29,w,b,d,t)
  }
  for(let x of [-18,-11,-4,4,11,18]){
    box(x,12.2,z+.74,1.12,14.93,1.19,shadow);
    for(let h of [6.5,12.45,14.46,17.8])box(x,h,z+.76,1.34,.47,1.42,bronze);
    for(let s of syms)prism([x,16.5,z+1.08],[x+s*2.53,18.95,z+1.08],.66,.7,bronze);
    lamp(x,7.2,z+1.77,.67)
  }
  for(let x of [-14.5,-7.5,7.5,14.5]){
    box(x,9.47,z+.45,5.24,6.53,.62,indigo);
    box(x,6.27,z+.72,5.63,.48,.91,gold);
    for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
      let h=k===2&&j!==0?1.18:1.83;
      luzes.push(()=>box(x+j*1.48,7.6+k*2.03-(1.83-h)/2,z+.79,1.29,h,.08,k===0?0xd65a31:k===1?fire:light));
    }
    for(let s of syms){
     prism([x+s*2.5,11.91,z+.96],[x,12.97,z+.96],.47,.44,gold);
     tri([x+s*2.59,12.61,z+1.02],[x+s*2.42,7.21,z+1.03],[x+s*.62,12.65,z+1.03],cloth);
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*3.94;
    box(x,16.03,z+.51,3.71,3.47,.4,indigo);
    for(let j=-1;j<=1;j++)luzes.push(()=>box(x+j*1.01,16.07,z+.75,.87,2.58,.21,fire));
    box(x,16.53,z+.92,3.57,.19,.21,iron);
  }
  for(let s of syms){
    box(1.69*s,8.3,z+.58,3.31,7.39,.74,tar);
    for(let j=0;j<5;j++)box((j*.57+.49)*s,8.34,z+.97,.52,6.83,.1,mahogany);
    for(let h of [5.17,8.3,11.41])box(s*1.71,h,z+1.09,3.01,.32,.21,iron);
    tube([s*.7,7.66,z+1.14],[s*.7,7.66,z+1.48],.21,gold,.3);
    prism([0,23.9,z+.91],[s*18,19.62,z+.91],.67,.46,gold);
    prism([0,22.89,z+.91],[s*15,19.42,z+.91],.53,.55,bronze);
    // Rebites, estandartes de andorinha e dobradiças.
    let q=(x,y)=>[s*(17.8+x),y,z+2.31+.24*sin(y)];
    prism(q(-2.47,20.74),q(2.47,20.74),.39,.36,gold);
    for(let j=0;j<2;j++){
      let a=j===0?-1.99:0,b=j===0?0:1.99;
      quad(q(a,20.68),q(b,20.68),q(b,j?9.12:11.83),q(a,j?11.83:9.12),j?red:cloth);
    }
    for(let k of syms){
     tri([17.8*s,12.75,z+2.62],[(17.8+k*1.48)*s,16.6,z+2.62],[17.8*s,18.74,z+2.62],k>0?light:gold)
    }
  }
  // Último nível e o bordo alto do castelo de proa.
  box(0,24.25,-44.4,41.6,.36,8.63,board);
  for(let x=-20;x<=20;x+=4)mourao(x,24.26,-40.25,1.54,.32);
  for(let h of [24.72,25.64])box(0,h,-40.25,40.27,.25,.31,h>25?gold:bronze);
  box(0,5.42,51.5,38,3.13,1.31,cedar);
  for(let h of [4.31,5.4,6.81])box(0,h,50.76,38.1,.26,.42,h>6?gold:shadow);
  for(let x=-17;x<=17;x+=3.4)mourao(x,7,51.54,1.54,.32);
  for(let h of [7.23,8.2])box(0,h,51.51,34.24,.25,.31,h>8?gold:bronze)
 }
 quarto();
 function roda(x,y,z,r){
   let o=[x,y,z],p=(j,h,k=0)=>[x+sin(j*PI/6)*r*h,y+cos(j*PI/6)*r*h,z+k];
   prism([x,4.5,z-.5],[x,y,z-.44],1.6,1.84,shadow,1,1.03);
   for(let j=0;j<12;j++){
     let q=p(j,1.32);
     tube(o,p(j,1.16),.15,bronze,.26);
     tube(p(j,1.13),q,.23,mahogany,.17);tube(p(j,1.31),p(j,1.38),.22,gold,.19);
     for(let k of [0,.5]){
      prism(p(j+k,1),p(j+k+.5,1),.41,.54,mahogany,.41,.54,Z);
      prism(p(j+k,1,.27),p(j+k+.5,1,.27),.24,.09,gold,.24,.09,Z)
     }
     tube(p(j,1,.22),p(j,1,.4),.13,light,.084)
   }
   tube(add(o,[0,0,-.8]),add(o,[0,0,.48]),1.05,shadow,.96,12);
   tube(add(o,[0,0,.44]),add(o,[0,0,.68]),.81,gold,.74);
   tube(add(o,[0,0,.68]),add(o,[0,0,.94]),.52,bronze,.34)
 }
 // A roda fica de lado a bombordo, sempre à vista da passarela.
 roda(5.5,8.75,-27.46,2.82);
 // Cofres de carga e barricas marcadas por aros de ferro.
 function barril(x,y,z,r){
   let v=h=>[x,y+r*h,z];
   for(let [a,b,c,d,t] of [[0,.23,.85,.89,iron],[.23,1.32,.89,1,board],[1.32,2.51,1,.89,mahogany],[2.51,2.74,.89,.85,iron],[2.74,2.78,.77,.77,board]]){
     tube(v(a),v(b),c*r,t,d*r,10)
   }
   for(let h of [.46,1.28,2.07])tube(v(h),v(h+.15),(h===1.28?1.027:.974)*r,iron,undefined,10);
   for(let j=0;j<10;j++){
    let a=j*PI/5+PI/8,k=(h,b)=>[x+sin(a)*r*b,y+r*h,z+cos(a)*r*b];
    prism(k(.13,.88),k(1.3,1.01),.045,.046,cedar);
    prism(k(1.3,1.01),k(2.62,.88),.045,.046,cedar);
   }
 }
 function caixa(x,y,z,l){
   box(x,y+l/2,z,l,l,l,mahogany);
   for(let s of syms){
    for(let t of syms){
      box(x+s*.46*l,y+.5*l,z+t*.46*l,.104*l,l,.104*l,bronze);
      box(x,y+(.5+s*.44)*l,z+t*.49*l,l,.114*l,.087*l,board);
      box(x+t*.49*l,y+(.5+s*.44)*l,z,.096*l,.115*l,l,board)
    }
    let w=.51*l;
    prism([x-w,y,z+w*s],[x+w,y+l,z+w*s],.137*l,.134*l,board);
    prism([x+w*s,y,z-w],[x+w*s,y+l,z+w],.138*l,.136*l,board)
   }
 }
 for(let s of syms){
  barril(18*s,4.61,-29.34,1.09);
  barril(17*s,4.61,-31.98,1.28);
  barril(19*s,4.02,39.3,1.18);
  caixa(s*18.14,4.02,36.07,2.63);
  caixa(s*18.44,4.02,41.87,2.47);
  caixa(s*17.8,4.02,44.39,2.57)
 }
 caixa(-6.23,4.61,-29.7,3.8);caixa(-6.23,8.41,-29.7,2.68);caixa(-2.88,4.61,-29.7,2.79);
 barril(-4.56,4.61,-26.6,1.04);barril(-6.92,4.61,-26.53,.93);
 barril(-17.66,.01,29.53,1.12);barril(-18.92,.01,31.74,.91);
 caixa(18.42,.01,-20.03,3.14);barril(16.84,.01,-17.14,1.01);
 flush('Câmara, praça do leme e carga');
 // Galeria em ferradura suspensa sobre a popa.
 function galeria(){
  let contorno=[[20,-48],[20.8,-54],[20.2,-60],[19.1,-66],[17.5,-72],[14.6,-76.9],[9,-78],[3,-78.6]];
  contorno=contorno.concat(contorno.slice().reverse().map(([x,z])=>[-x,z]));
  const p=(i,u,y,k=0)=>{
     let [x,z]=interp2(contorno[i],contorno[i+1],u);
     let r=max(0,(-z-52)/26), v=(y-8)*.12+k;
     return [x*(1+v*.054),y+r*r*4-.2,z-v*r*.71];
  };
  function interp2(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
  for(let i=0;i<contorno.length-1;i++){
   const at=(u,y,k=0)=>p(i,u,y,k);
   for(let [a,b,k,l,t] of [[-7,3,-7,-1,tar],[3,4,-1,.34,bronze],[4,5,.34,.73,gold],
    [5,6.8,.73,0,shadow],[6.8,7.4,0,.6,gold],[7.4,14.5,0,0,indigo],[14.4,15.2,0,.52,bronze],
    [15.2,15.68,.52,.76,light],[15.68,16.42,.76,0,cloth],[16.42,22.1,0,0,indigo],
    [22.1,23,0,1.17,bronze],[23,23.52,1.17,1.27,gold],[23.52,24.62,1.27,.79,red],[24.62,25.2,.79,1.11,light]]){
     quad(at(0,a,k),at(1,a,k),at(1,b,l),at(0,b,l),t)
   }
   for(let [low,high] of [[7.4,14.4],[16.45,22.15]]){
    const h=high-low;
    prism(at(.02,low,.18),at(.02,high,.18),1.08,.88,mahogany,.85,1);
    if(i===14)prism(at(1,low,.18),at(1,high,.18),1.08,.91,mahogany);
    const w=(u,v,o=.14)=>at(u,low+v*h,o);
    for(let j=0;j<3;j++){
     let a=.16+j*.236,b=a+.21;
     for(let [v,H] of [[.11,.59],[.635,j===1?.93:.82]]){
      luzes.push(()=>quad(w(a,v),w(b,v),w(b,H),w(a,H),H<.6?fire:light));
     }
    }
    prism(w(.09,.89,.45),w(.51,1,.45),.48,.41,gold);
    prism(w(.51,1,.45),w(.91,.89,.45),.48,.41,gold);
    prism(w(.09,.06,.32),w(.91,.06,.32),.53,.39,bronze);
   }
   if(i===0||i===14){
    let a=at(i===0?0:1,25.2,1.07);
    lamp(a[0],a[1],a[2],1.25);
   }
   let q=at(0,25.2,1);
   prism(q,add(q,[0,1.89,0]),.72,.67,indigo);
   prism(at(0,27,1.1),at(1,27,1.1),.57,.34,gold);
   tri(at(0,25.2,1.11),at(1,25.2,1.11),[0,24.63,-57],mahogany);
   if(i%2===1){
    prism(at(.5,-7,-6.97),at(.5,4.72,1.18),1.14,1.11,bronze,2.2,1.69);
    prism(at(.5,-6.8,-6.56),at(.5,4.34,1.36),.42,.87,gold,1.13,1);
   }
  }
  // Fechamento da parede interna e transom esculpido.
  box(0,13.25,-49,40.8,22.62,2,shadow);
  for(let s of syms){
   const esp=(pts,t)=>ponta(pts.map(([x,y,z,r])=>[s*x,y,z,r]),t);
   esp([[17,7,-63,1.3],[22,18,-73,2],[22.8,24.4,-78,2.1],[23.5,30,-83,1.1],[23.9,38,-85,0]],gold);
   esp([[19,9,-67,1],[22,13,-74,2.31],[22,16,-81,1.61],[21.5,24,-88,0]],bronze);
   esp([[18,-4.7,-63,1],[21,5.2,-69,1.46],[22,11,-75,0]],gold);
   let a=[18.91*s,26,-77.7],b=[19.48*s,32,-78.3];
   tube(a,b,1.39,indigo,.91);lamp(b[0],b[1],b[2],2.06);
   tube([s*19,23,-76],[s*19,30,-78.5],1.39,gold,.44);
   prism([s*4,27,-81],[s*19.52,31,-78.45],1.31,1.34,bronze);
   prism([s*4,28,-81],[s*19.52,32,-78.45],.55,.53,gold);
  }
  // Brasão central de estrela sobre a galeria de ré.
  const o=[0,27,-81.8];
  tube(o,add(o,[0,0,-1]),7.9,bronze,7.5,16);
  tube(add(o,[0,0,-1]),add(o,[0,0,-1.25]),6.92,indigo,6.71,16);
  for(let i=0;i<8;i++){
   let p=(a,r,z=-1.37)=>add(o,[r*sin(PI/4*(i+a)),r*cos(PI/4*(i+a)),z]);
   const v=p(0,i%2?6.7:10);
   tri(p(0,0,-3),p(-.5,2.7),v,gold);tri(p(0,0,-3),p(.5,2.7),v,light);
  }
 }
 galeria();flush('Castelo e galerias da popa');
 // Vento em popa. As vergas são paralelas a X, a proa aponta para +Z.
 const rigs=[
  {z:-56,y:12,h:78,r:.89,fase:1,canvas:[[49,35,17.6,cloth],[69,28,16.8,indigo]]},
  {z:-18,y:0,h:122,r:1.12,fase:0,canvas:[[62,67,38.8,indigo],[93,51,28.5,cloth],[114,33,17.8,indigo]]},
  {z:37.5,y:0,h:92,r:1,fase:2,canvas:[[46,51,29.3,cloth],[72,39,22.7,indigo],[86,28,11.7,cloth]]}
 ];
 const shaft=(m,y)=>[0,y,m.z-.071*(y-m.y)];
 // Uma estampa original para cada pano. A geometria dá o volume e
 // as dobras, o desenho percorre a mesma superfície dos gomos de lona.
 function tecido(){
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1280;
  const c=atlas.getContext('2d'), a='#ffdb85', o='#d48242', b='#ffedbd', k='#18152c', d='#74263d', e='#51f3d6';
  const pinta=(cor,s)=>{c.fillStyle=cor;c.fill(new Path2D(s))};
  function duplo(f){c.save();f();c.scale(-1,1);f();c.restore()}
  function fio(cor,w,s){c.strokeStyle=cor;c.lineWidth=w;c.stroke(new Path2D(s))}
  function rosa(){
   for(let i=0;i<8;i++){
    c.rotate(PI/4);const h=i%2?108:170;
    pinta(o,'M-30 -41 L0 -'+h+' 30 -41 0 0Z');
    pinta(a,'M-30 -41 L0 -'+h+'V0Z');
   }
   pinta(k,'M0 -61L31 -31 52 0 31 31 0 61 -31 31 -52 0 -31 -31Z');
   pinta(b,'M0 -43L22 0 0 43 -22 0Z');
  }
  function caveira(){
   duplo(()=>{
     // Dois sabres de abordagem cruzados.
     pinta(o,'M-234 151L240 -147 Q344 -200 401 -213 Q360 -124 256 -78 L-208 199Z');
     pinta(b,'M-204 151L253 -141 Q307 -169 390 -205 Q347 -144 268 -108Z');
     pinta(a,'M-285 86L-232 107 -164 197 -165 244 -196 214 -225 173 -276 192 -299 179 -256 136Z');
     pinta(o,'M-210 188Q-223 273 -323 212 L-298 200Q-245 242 -230 179Z');
     pinta(a,'M-337 211L-314 182 -286 208 -315 234Z');
     // Osso dourado em volta dos chifres do elmo.
     pinta(k,'M0 -153 L94 -169 201 -136 321 -204 Q295 -61 150 -40 L111 67 0 81Z');
     pinta(a,'M129 -104 Q248 -87 305 -185 Q290 -93 190 -56L256 -66Q214 -14 135 8Z');
     pinta(o,'M129 -86 Q239 -91 282 -138 Q259 -84 165 -66L228 -55 176 -32 133 -27Z');
   });
   pinta(k,'M-101 142 L-107 104 -167 83 -164 20 -182 -44 -165 -127 -108 -181 0 -199 108 -181 165 -127 182 -44 164 20 167 83 107 104 101 142 77 175 0 184 -77 175Z');
   pinta(b,'M-85 132 L-92 82 -145 69 -147 27 -160 -43 -143 -118 -96 -161 0 -178 96 -161 143 -118 160 -43 147 27 145 69 92 82 85 132 67 154 0 163 -67 154Z');
   duplo(()=>{
    pinta('#d39960','M-141 42 L-99 69 -74 75 -59 111 -82 96 -92 82 -145 69Z');
    pinta(k,'M-19 4 L-126 -35 Q-143 48 -83 47 Q-39 48 -19 4 Z');
    pinta(e,'M-51 16 Q-92 49 -106 0Z');
    pinta(k,'M-20 68L-4 35 3 68 -14 79 -26 80Z');
    pinta(k,'M-61 123 L-48 154 -41 171 -58 169Z');
   });
   pinta(k,'M-7 108 L10 170 -10 175Z');
   pinta(d,'M-169 -45 L-146 -124 -77 -170 0 -192 77 -170 146 -124 169 -45 0 -18Z');
   pinta(k,'M-172 -29 L-163 -92 0 -60 163 -92 172 -29 0 -4Z');
   pinta(a,'M-165 -43 L-165 -65 0 -43 165 -65 165 -43 0 -23Z');
   pinta(b,'M0 -244 L22 -147 80 -117 22 -97 0 -11 -22 -97 -80 -117 -22 -147Z');
   pinta(o,'M0 -169 L17 -118 0 -62 -17 -118Z');
  }
  for(let i=0;i<4;i++){
   const crimson=i===1||i===3;
   c.save();c.translate(i%2*1024,i>=2?640:0);
   c.beginPath();c.rect(0,0,1024,640);c.clip();
   const lit=c.createLinearGradient(0,0,0,640);
   [crimson?'#661a36':'#17152c',crimson?'#be2b46':'#383958',crimson?'#a81e37':'#262442',crimson?'#721532':'#15142f'].forEach((c,i)=>lit.addColorStop([0,.24,.72,1][i],c));
   c.fillStyle=lit;c.fillRect(0,0,1024,640);
   c.translate(512,0);
   duplo(()=>{
    pinta(crimson?'#511735':'#721934','M0 0H512V640H0V538L358 560 412 509 434 66 0 41Z');
    pinta(o,'M0 548 L372 568 421 515 448 0 H459 L437 535 385 586 0 567Z');
    pinta(a,'M0 542 L367 561 417 510 441 0 H447 L422 515 372 569 0 549Z');
    pinta(a,'M-1 35H318L442 4 401 179 386 125 392 80 286 73 0 45Z');
    pinta(o,'M-1 535L290 509 360 363 362 441 409 410 363 511 275 534 351 481 310 520Z');
    pinta(o,'M455 354L503 245 503 313 471 427Z');
    for(let j=0;j<14;j++){
      const x=j*38+2;c.fillStyle='#ffe7b38c';c.fillRect(x,0,13,12);
    }
   });
   c.save(); c.translate(0,293);
   if(i===0){c.scale(1.01,1.05);caveira()}
   else if(i===3){
    fio(o,5,'M158 0 A158 158 0 1 1 -158 0 A158 158 0 1 1 158 0');
    duplo(()=>pinta(a,'M172 0 L350 -77 298 -21 192 5 289 13 249 58Z'));
    c.scale(1.22,1.32);rosa()
   } else {
    c.scale(.47,.58);rosa();
    duplo(()=>pinta(o,'M140 0 L610 -181 494 -46 172 12 410 0 350 56Z'))
   }
   c.restore();
   for(let j=-8;j<8;j++){
    let x=j*64;
    c.fillStyle=j%2?'#130e2316':'#ffce7d05';c.fillRect(x,0,64,640);
    c.fillStyle='#130f2448';c.fillRect(x,0,2,640);c.fillStyle='#fff2b824';c.fillRect(x+2,0,2,640);
   }
   for(let j=0;j<260;j++){c.fillStyle=j%2?'#130b1d1c':'#fff6d00d';c.fillRect(rng()*1024-512,rng()*640,1+rng()*5,8+rng()*90)}
   c.globalCompositeOperation='destination-out';
   c.fillStyle='#000';
   for(let j=0;j<43;j++){
     let x=rng()*918-459, h=rng()**4*99+4;
     c.beginPath();c.moveTo(x,641); c.lineTo(x+8+h*.09,640-h); c.lineTo(x+12,640-h*.15); c.lineTo(x+16+h*.22,641); c.fill();
   }
   for(let j=0;j<19;j++){
    c.save();c.translate(pick(syms)*(270+rng()*219),rng()*536+38);c.scale(.24+rng(),.3+rng()*1.7);
    pinta('#000','M-18 29L-9 13 -8 -4 7 -19 5 3 18 -3 10 8 -7 17Z');c.restore();
   }
   c.restore();
  }
  const mapa=new T.CanvasTexture(atlas);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  return comAtlas({map:mapa,side:T.DoubleSide,alphaTest:.5});
 }
 const tecidoPos=[], tecidoUv=[];
 function quadrada(pt,id){
   const N=32,H=12;
   function vert(i,j){
     tecidoPos.push(...pt(i/N,j/H));tecidoUv.push((id%2+.002+.996*i/N)/2,1-(Math.floor(id/2)+.003+.994*j/H)/2)
   }
   for(let i=0;i<N;i++)for(let j=0;j<H;j++){
     vert(i,j);vert(i+1,j);vert(i+1,j+1);vert(i,j);vert(i+1,j+1);vert(i,j+1);
   }
 }
 function rig(m){
   const base=m===rigs[0]?25:m===rigs[2]?4:0;
   tube(shaft(m,base),shaft(m,m.h),m.r,cedar,.29,12);
   for(let [a,b,x,y,t] of [[0,.67,2.11,2,iron],[.66,1.16,1.91,1.83,gold],[1.15,3.03,1.64,1.32,mahogany],
    [2.96,3.32,1.52,1.45,bronze],[3.32,3.55,1.39,1.39,light],[3.55,4.17,1.29,1.33,shadow],
    [4.2,4.65,1.34,1.34,bronze],[5.76,6.17,1.19,1.19,gold],[6.12,11.64,1.09,1.06,cloth],[11.54,11.94,1.2,1.18,gold]]){
     tube(shaft(m,base+a),shaft(m,base+b),x,t,y,12)
   }
   for(let j=0;j<6;j++){
    let v=base+4.85+j*.158;
    tube(shaft(m,v),shaft(m,v+.148),1.203,j%2?ocher:0xb17254,1.20,12)
   }
   for(let j=0;j<6;j++){
    let u=j*PI/3,b=(r,h)=>add(shaft(m,base+h),[sin(u)*r,0,cos(u)*r]);
    prism(b(2.26,.2),b(1.33,3.07),.59,.91,shadow,.39,.41);
    tube(b(1.58,1.83),b(2.07,1.83),.19,gold,.14,6);
   }
   for(let j=14;j<m.h-base-4;j+=8){
     let w=m.r*(1-(j+base)/m.h)+.29*(j+base)/m.h+.12;
     tube(shaft(m,base+j),shaft(m,base+j+.77),w,bronze,w);
   }
   for(let [top,w,h,t] of m.canvas){
     const f=(x,y,d=.62)=>add(shaft(m,top-y),[x,0,d]);
     let extent=w*.55;
     tube(f(-extent,0),f(0,0),.23,shadow,.63);
     tube(f(extent,0),f(0,0),.23,shadow,.63);
     for(let s of syms){
       path(f(s*extent*.90,0),shaft(m,min(top+14,m.h)),1.2,.106);
       tube(f(s*extent*.94,0),f(s*extent*.98,0),.31,gold);
     }
     // Os braços das vergas baixas correm para ré, pelos dois bordos.
     if(top===m.canvas[0][0])for(let s of syms){
       const p=m===rigs[0]?[s*19.48,32,-78.3]:m===rigs[1]?[s*20,25.64,-40.25]:[s*20.45,6,-23.48];
       path(f(s*extent*.978,0),p,m===rigs[2]?1.4:2.9,.102,rope,9)
     }
     const pt=(u,v)=>{
       const x=2*u-1, infla=top===m.canvas[0][0];
       const arco=1-x*x, barriga=sin(PI*v)*h*.274*(.63+.37*arco);
       const punho=v*((infla?2.4:1.1)+arco*3.01), gomos=.21*sin(15.5*PI*u)*(.45+v);
       return f(w*x*.5*(1+.12*v-.068*sin(v*PI)),h*v*(1-.115*arco*v)+.62,1.43+barriga+punho+gomos)
     };
     quadrada(pt,top===62?0:top===93?3:t===indigo?2:1);
     for(let i=0;i<=16;i++)tube(f(w*(i/16-.5),0),pt(i/16,0),.087,ocher,.087,4);
     for(let u of [0,1]){
       // As escotas das gáveas e joanetes descem até a verga imediatamente abaixo.
       const s=u?1:-1,i=m.canvas.findIndex(v=>v[0]===top),anterior=m.canvas[i-1];
       const ancoragem=i?add(shaft(m,anterior[0]),[s*anterior[1]*.515,0,.62]):
        m===rigs[0]?[s*23.88,27.17,-60.74]:m===rigs[1]?[s*16.28,5.83,-23.49]:[s*16.28,5.32,34.88];
       path(pt(u,1),ancoragem,i?.46:1,i?.088:.135,rope,5)
     }
   }
   let nest=m.canvas[0][0]+3;
   tube(shaft(m,nest),shaft(m,nest+2.4),1.15,shadow,3.8,12);
   tube(shaft(m,nest+2.4),shaft(m,nest+2.9),3.9,gold,4,12);
   // Gáveas, enxárcias, enfrechates.
   for(let j=0;j<12;j++){
    let p=(i,h)=>add(shaft(m,nest+h),[3.68*sin(i*PI/6),0,3.68*cos(i*PI/6)]);
    prism(p(j,2.86),p(j,4.36),.24,.25,mahogany);
    prism(p(j,4.3),p(j+1,4.3),.34,.32,gold)
   }
   for(let s of syms){
     const f=(u,v)=>{
      let z=m.z-(m===rigs[0]?1+5*u:m===rigs[1]?1.1+7*u:1.4+6.2*u);
      let [b,h]=bal(z);
      let ini=[s*(b+.21),m===rigs[0]?25.22:h+.34,z];
      let cabo=add(shaft(m,nest+2.13),[s*1.84,0,-1.56]);
      return interp(ini,cabo,v)
     };
     for(let i=0;i<4;i++){
       let u=i/3;
       let b=f(u,0);
       tube(add(b,[-s*.8,-2.4,0]),f(u,.03),.43,shadow,.51);
       tube(f(u,.019),f(u,.034),.51,bronze,.42);
       tube(f(u,.034),f(u,1),.126,rope,.095,5)
     }
     for(let j=0;j<21;j++){
       let v=.056+.036*j;
       prism(f(0,v),f(1,v),.081,.104,rope)
     }
   }
   tube(shaft(m,m.h-1.21),shaft(m,m.h+.53),.36,gold,.48,6);
   tube(shaft(m,m.h+.53),shaft(m,m.h+2.33),.46,light,.01,6)
 }
 rigs.forEach(rig);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(tecidoPos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(tecidoUv,2));
 geo.computeVertexNormals();
 mesh('Velas de gávea, joanetes e pano grande',geo,tecido());

 tube([0,5,60],boom,1.28,shadow,.45,10);
 for(let i of [1,2])path(shaft(rigs[i-1],rigs[i-1].h-3),shaft(rigs[i],rigs[i].h-1),6,.16,tar);
 path(shaft(rigs[2],90),boom,4,.2,tar);
 
 tube([0,27.79,110.38],boom,.71,gold,.54);
 // Bujarrona com bainhas curvas, reforços e costura dos gomos.
 function bujarrona(){
   const topo=shaft(rigs[2],90);
   const estai=u=>add(interp(topo,boom,u),[0,-16*u*(1-u),0]);
   let A=add(estai(1/6),[0,-2.35,0]), B=[0,29.54,108.86], C=[0,18.82,59.3];
   const sample=(a,b,c)=>{
    let p=add(add(mul(A,a),mul(B,b)),mul(C,c));
    p[0]+=a*b*c*191+1.06*sin(PI*b)*c+.18*sin(b*38)*sin(PI*c);
    p[1]+=-a*b*14+13.1*c*b;
    p[2]+=16.2*a*c-3*c*b;
    return p
   };
   const from=(u,v)=>sample(u,(1-u)*v,(1-u)*(1-v));
   const U=[0,.031,.042,.057,.082,.134,.21,.27,.37,.45,.54,.63,.69,.78,.85,.92,1];
   const Vv=[0,.032,.058,.114,.133,.22,.32,.43,.54,.65,.77,.81,.837,.861,.882,.942,1];
   for(let i=1;i<U.length;i++)for(let j=1;j<Vv.length;j++){
     let u=U[i-1],v=Vv[j-1],a=U[i],b=Vv[j];
     let c=i===1||j===1||j===16?ink:i===2||j===2||j===15?gold:i===4||j===4||j===12?bronze:i===3||j===3||j===14||j===13?red:j%2?cloth:0x791938;
     quad(from(u,v),from(u,b),from(a,b),from(a,v),c)
   }
   for(let [p,q] of [[A,estai(1/6)],[B,boom],[C,[0,7,51.52]]])tube(p,q,.13,tar,.13,5);
   for(let h of [2/6,3/6,4/6,5/6]){
     const p=estai(h),u=(p[2]-A[2])/(B[2]-A[2]),q=sample(1-u,u,0);
     tube(p,q,.125,rope,.125,4)
   }
 }
 bujarrona();
 flush('Mastreação');
 // Três flâmulas em um lote. As raízes se mantêm presas e só as pontas cedem à rajada.
 function flamulas(){
   const vertices=[],cores=[],pontos=[];
   for(let m of rigs){
    const base=shaft(m,m.h),L=m===rigs[1]?34:m===rigs[2]?24:27,H=m===rigs[1]?6.14:m===rigs[2]?4.21:5.71;
    let ulist=[0,.038,.069,.119,.161,.219,.274,.32,.361,.412,.475,.528,.597,.65,.705,.769,.828,.88,.93,1];
    let vlist=[0,.072,.31,.493,.537,.76,.925,1];
    function v(u,w,c){
      let tail=u**3;
      let q=u-(max(0,1-abs(.5-w)*2)*.334+.072*w)*tail;
      registrar(base,L,H,q,w,m.fase);
      cores.push(...new T.Color(c).toArray());
    }
    function registrar(base,L,H,q,w,phase){
      pontos.push([base,L,H,q,w,phase]);
      vertices.push(...base)
    }
    for(let i=1;i<ulist.length;i++)for(let j=1;j<vlist.length;j++){
      let a=ulist[i-1],b=ulist[i],c=vlist[j-1],d=vlist[j];
      let t=j===1||j===7||i===2?gold:i===1?cloth:j>3?0x9f1832:red;
      v(a,c,t);v(b,c,t);v(b,d,t);v(b,d,t);v(a,d,t);v(a,c,t);
    }
   }
   let g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   function vento(t){
     for(let i=0;i<pontos.length;i++){
      let [base,L,H,q,w,phase]=pontos[i],f=q*9-t*3.6+phase;
      p.setXYZ(i,base[0]+.24+q*(3.1+sin(f)*2.77)+w*q*.63,
       base[1]-.31-H*w*(1-.21*q)+2.35*sin(f+.36*w)*min(1,q*2.3)-1.73*q+.33*cos(f*2)*q,
       base[2]+q*L+.69*sin(f)*q)
     }
     p.needsUpdate=true;g.computeVertexNormals()
   }
   vento(0);g.computeBoundingSphere();g.boundingSphere.radius+=6;mesh('Flâmulas',g,matte);anim.push(vento)
 }
 flamulas();
 for(let acender of luzes)acender();
 flush('Luzes',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 return {grupo,anim};
};
})();

