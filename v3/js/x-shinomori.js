// X28 • Procissão Branca / White Procession
// PROPOSTA de ocupação da mata ritual de Shi-no-mori. Ver x28/RETOMADA.md.
// O recorte dos vãos e as reservas de objetos físicos seguem X24–27.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];

const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);



const trabalho=[
 ['limiar','quatro selos','licenças','suprimentos','pena de aceite','sandálias','subida'],
 ['silêncio','paciência','humildade','lembrança','reparo','despedida','aceite'],
 ['fitas','sal','fumaça','água','vigília']
];
function poligono(p,w=p.w,d=p.d){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([l,n])=>ponto(p,p.t,n*d*.5,l*w*.5));
}
// Separação nos eixos dos dois polígonos. O bordo livre inclui os parapeitos.
function separado(a,b,m=.63){
 for(const q of [a,b])for(let i=0;i<q.length;i++){
  const [x,z]=q[i],[u,v]=q[(i+1)%q.length],dx=z-v,dz=u-x;
  const va=a.map(r=>r[0]*dx+r[1]*dz),vb=b.map(r=>r[0]*dx+r[1]*dz);
  if(max(min(...vb)-max(...va),min(...va)-max(...vb))>m*hypot(dx,dz))return true;
 }
 return false;
}
function livre(P,p,m=.81,sem){
 const A=poligono(p);

 for(const f of P.formas){
   if(hypot(f.cx-p.x,f.cz-p.z)>f.R+p.r+4+m)continue;
   if(!separado(A,f.pts,m))return false;
 }
 for(const q of P.bacia.lotes.concat(P.bacia.reservas))if(q!==sem&&!separado(A,poligono(q),1.97))return false;
 return true;
}
function setores(P,s){
 const pain=[],entrada=P.corr.find(c=>c.b===s.id)||P.corr[0],rumo=yaw(entrada);
 B.Cenario.prototype.arestas.call({P},s,.082,e=>{
  for(const [u,v] of e.tr){
   const l=(u+v)*.5,t=e.yaw,x=e.cx+l*cos(t),z=e.cz-l*sin(t);
   pain.push({x,y:s.y,z,t,w:v-u,rumo:atan2(x-s.cx,z-s.cz),i:e.i});
  }
 });
 const eixo=s.id?atan2(s.fx,s.fz):rumo;
 if(s.saida)for(const v of pain){
   const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-eixo);
   if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
   // A distância assinada de um ponto da aresta à linha da ponte é
   // base − u·dt. Os dois cortes devem cair na largura real do tabuleiro.
   v.saida={esq:lim((base-2.68)/dt,-v.w*.5,v.w*.5),dir:lim((base+2.68)/dt,-v.w*.5,v.w*.5)};
 }
 return {pain,eixo,rumo,obra:trabalho[P.andar][s.id],s};
}
function noMonte(e,x,z){
 return [(x-e.x)*cos(e.t)-(z-e.z)*sin(e.t),(z-e.z)*cos(e.t)+(x-e.x)*sin(e.t)];
}

// A frente da varanda recebe duas fileiras. O eixo da via fica visível
// por cima das fitas. O posto elevado está depois do cortejo.
function implantarMarcos(P,guardar){
 const b=P.bacia,a=P.andar;
 const local=(k,id,x,y,z,t,w,d,h=.7)=>({k,id,x,y,z,t,w,d,h,r:hypot(w,d)/2});
 function margem(k,i,v,w,d,recuos,f=.5,desvio=0){
   const c=P.corr[i],u=mist(c.sa,c.sb,f);
   for(const recuo of recuos)for(const lado of [v,-v])for(const ds of [0,-1.25,2,-2.5,3.5,5]){
     const t=yaw(c)-lado*PI/2,[x,z]=centro(c,u+ds,lado*(c.meia+recuo+d/2));
     const p=local(k,c.a,x,cota(c,u+ds)+desvio,z,t,w,d);
     if(!livre(P,p,.64))continue;
     return guardar(Object.assign(p,{i,u:u+ds,v:lado,recuo}));
   }
   throw Error('Apoio '+k+' '+P.semente);
 }
 if(!a){
   const p=margem('recado',0,-1,20.74,17.68,[1.33,2.14,3.13,4.46,6.3,7.1,9.3,11.67,15.4,18.4,22.72,27.3],.486,.066);
   for(const [i,k] of [[0,'ronda'],[2,'vigia'],[4,'posto'],[5,'oratorio']])
     margem(k,i,i===0?-p.v:i===2?1:-1,k==='oratorio'?13.4:8.9,k==='oratorio'?10.4:8.4,[6.6,8.61,11.35,14.12,18.3,23.8,30.1,37.7,52,71,117,220],i===0?.731:.592,.157);
 }else if(a===1){
   const longa=P.corr.at(-1).a===3;
   b.portoes=[];b.trajeto=longa?[[0,3],[2,2],[5,2]]:[[0,4],[5,3]];
   for(const [i,n] of b.trajeto){
     const c=P.corr[i];
     for(let j=0;j<n;j++){
       const ordem=b.portoes.length+1,t=yaw(c)+PI;
       const u=mist(c.sa+4.23,c.sb-(i===5?5.81:4.28),j/(n-1));
       const [x,z]=centro(c,u);
       const p=local('torii',c.a,x,cota(c,u),z,t,13.3,2.478,.58);
       Object.assign(p,{i,u,ordem,lado:1});guardar(p);b.portoes.push(p);
       if(ordem===7){
         const [X,Z]=ponto(p,t,0,p.lado*6.64);
         const q=local('nomes',p.id,X,p.y,Z,t,3.262,3.452);
         guardar(Object.assign(q,{i,u,lado:p.lado}));
       }
     }
   }
   const via=P.corr[5],q=b.portoes[5],u=longa?q.u-2.31:(b.portoes[4].u+q.u)/2;
   for(const r of [10.546,11.815,13.693,15.693,17.61,19.86])for(const v of [1,-1]){
     const [x,z]=centro(via,u,r*v);
     const p=local('cervo',via.a,x,cota(via,u)-.061,z,yaw(via)-v*PI/2,5.841,3.58);
     if(!livre(P,p,.717))continue;
     guardar(Object.assign(p,{i:5,u,v}));return;
   }
   throw Error('Margem dos cervos '+P.semente);
 }else{
   const c=P.corr.at(-1),s=P.salas.at(-1),t=yaw(c);
   const ext=max(...s.f.pts.map(([x,z])=>(x-s.cx)*c.dx+(z-s.cz)*c.dz));
   const frente=ext+14.86,[x,z]=ponto({x:s.cx,z:s.cz},t,frente);
   const p=local('templo',s.id,x,s.y,z,t+PI,41.8,24.8,.5);
   guardar(Object.assign(p,{frente,recuo:2.46}));
   // Recorte da ligação pela fronteira verdadeira de cada arena.
   const l=s.f.pts.map(([x,z])=>noMonte(p,x,z)[0]);
   p.lig=min(11.876,-min(...l)-.93,max(...l)-.93);
   const [X,Z]=ponto(p,p.t,7.24,11.4);
   guardar(Object.assign(local('nomes',s.id,X,s.y,Z,p.t,3.08,3.24),{lado:1}));
   const [U,V]=ponto(p,p.t,-15.63,-34.72);
   guardar(local('lago',s.id,U,s.y-.532,V,p.t,24.4,16.4));
 }
}
function bairro(P){
 const b=P.bacia,a=P.andar,c=P.corr[0];
 function guardar(p){
   b.lotes.push(p);b[p.k]=p;return p;
 }
 const lado=P.salas[2].cx<P.salas[1].cx?1:-1;
 implantarMarcos(P,guardar,lado);
 // Um patamar de serviço continua o eixo de saída e muda a direção da subida.
 for(const h of b.salas)if(h.s.saida){
   const s=h.s,t=atan2(s.fx,s.fz),w=19.4,d=14.4;
   const r=max(...s.f.pts.concat(geo.afasta(s.plat[0].f,s.plat[0].rampa+.056)).map(([x,z])=>(x-s.cx)*sin(t)+(z-s.cz)*cos(t)));
   for(const recuo of [1.29,2.36,5.261,8.722,13,16]){
     const R=recuo+r+d*.5;
     const p={x:s.cx+R*s.fx,y:s.y,z:s.cz+R*s.fz,w,d,id:s.id,k:'escada',t:t+PI,r:hypot(w,d)/2,h:.35,frente:R,l:0,recuo};
     if(!livre(P,p,.88))continue;
     h.porta=guardar(p);break;
   }
   if(!h.porta)throw Error('Sem patamar da saída '+P.semente+'/'+a);
 }
} 
function implantar(P){
 const b=P.bacia,a=P.andar;
 const e=b.eixo={x:P.salas[0].cx,z:P.salas[0].cz,y:0,t:0};
 const pts=P.formas.flatMap(f=>f.pts).concat(b.lotes.flatMap(p=>poligono(p))).map(([x,z])=>noMonte(e,x,z));
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
 Object.assign(e,{x0:min(...xs),x1:max(...xs),z0:min(...zs),z1:max(...zs)});
 e.oeste=min(-66,e.x0-15);e.leste=max(66,e.x1+15);e.norte=e.z0-17;e.sul=e.z1+17;
 for(const p of b.lotes)[p.X,p.Z]=noMonte(e,p.x,p.z);
}
function agrupar(P){

  const anteriores=[...new Set([...P.cel.values()].flat())];
  const nivel=-14;
  const bacia=P.bacia={reservas:[],lotes:[],salas:P.salas.map(s=>setores(P,s)),nivel};
  bairro(P);implantar(P);

  for(const s of P.salas){
    const h=bacia.salas[s.id];
    const ang=h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const opcoes=(p,r,t,g,vivo,ajuste=0)=>{
      // O herói tem 90 cm de diâmetro. A folga do parapeito continua livre
      // inclusive com as cargas intactas e a luz na base do poste.
      // As cargas reservam 54,5 cm na escolha de lugar, com 45 cm de colisão.

      if(s.saida&&p.t==='biombo')g=max(g,1.37);
      g=max(g,vivo?1.31+p.r-r:1.31);
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(2.971,max(3.19,s.R*.42)-.67*ajuste))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<max(1.117+r,c.w+r+.66-ajuste*.264)))return;
      const q={x,z,r,t};
      if(anteriores.some(o=>metros(q,o)<o.r+1.31+(vivo?p.r:r)))return;
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo){
        q.passo={x:x-1.32*u,z:z-1.32*v};
        if(s.id&&s.aoi&&metros(q.passo,s.aoi)<(s.aoi.fonte?2.269:1.627))return;
      }
      // O corpo de 90 cm precisa passar entre quaisquer
      // dois objetos fixos, incluindo os postos e os lampiões.
      q.luz=!!p.luz;
      q.fixo=!vivo;
      if(pos.some(b=>{
        
        const distancia=metros(q,b);
        return distancia<r+b.r+1.31||
          q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
          q.luz&&b.luz&&distancia<3.76;
      }))return;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
       for(const g of (ajuste>=3?[1.31,1.677,2.22,2.713,3.224,3.82,4.42,4.89,5.44,6.05,6.643,7.421]:vivo?[borda,1.81,3.21,4.71,6.82,8.33]:p.luz?[.337,2.411,3.367,5.11,6.83]:[borda,1.81,3.38,4.5,6.02,7.11])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'veio');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.106+.073*sin(s.id*2.14),-1.537,2.824,1.933][r];
      const d=[.36,1.687,.81][j]+.183*(1+sin(2.7*i));
      assentar(p,p.r,a+lado*[0,.729,1.739][j]/s.R,h.obra,d);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries())assentar(p,p.t==='arvore'?.5:p.r,
      ang+(s.id%2?1:-1)*[.538,-1.867,2.155][floor(i/2)%3]+(i%2===0?.106:-.123),h.obra,[2.778,.497,1.996][i%3]);
  }
}
// Caixas com duas faces por plano. Emendas de madeira e cabos terminam
// dentro do suporte. Os perfis da oficina continuam com seus próprios moldes.
function bloco(F,c,x,y,z,w,h,d,l=0,m=0){
 const a=x-w*.5,b=x+w*.5,f=y-h*.5,g=y+h*.5,r=z-d*.5,s=z+d*.5;
 const A=[a,f,s],B=[b,f,s],C=[b,g,s],D=[a,g,s],E=[a,f,r],G=[b,f,r],H=[b,g,r],J=[a,g,r];
 F.cor(c,m,l);
 F.quad(A,B,C,D);F.quad(G,E,J,H);F.quad(B,G,H,C);
 F.quad(E,A,D,J);F.quad(D,C,H,J);F.quad(E,G,B,A);
}
function pau(F,c,a,b,r,n=5,l=0){
 F.cor(c,0,l).curva([a,b],r,min(n,r<.095?4:6),{t0:0,t1:0});
}
function cabo(F,u,v,flecha,r=.057,c='cc9c54'){
 const p=[],n=flecha>.3?6:flecha>.151?4:3;
 for(let j=0;j<=n;j++){
   const t=j/n;
   p.push([mist(u[0],v[0],t),mist(u[1],v[1],t)-4*t*(1-t)*flecha,mist(u[2],v[2],t)]);
 }
 F.cor(c).curva(p,r,4,{t0:0,t1:0});
}
// O sol do Limiar atravessa copa de jade. A estrada entra na penumbra de
// magnólias e a clareira guarda o último tom quente no ocaso.
const cedro='784436', cereja='ac6141', madeira='d2955d', telha='25444b', sombra='313c45',palha='efc27e',ouro='efb857',linho='fff3d8',jade='55cabc',pena='b3fff3',peonia='fad3cc',pedra='87897c',cal='cbbeac',brasa='ffbf56',sal='ffeac0';
const pisos=['968b7a','716e68','766562'],estradas=['b1987d','8f7861','9d785e'];
const suave=(a,b,x)=>{const q=lim((x-a)/(b-a),0,1);return q*q*(3-2*q);};
function ambiente(cen){
 const P=cen.P,a=P.andar,c=P.corr[0],t=yaw(c);
 const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den,fh]=[
   ['487eb0','b4dfc6','ffe6ad','94b8a0','ffeabd','abcfc5','936963',2.62,1.12,.0132,1.59],
   ['151c47','59638c','ffe4d1','677b94','ffdcb8','a1becd','806284',1.97,1.12,.0157,1.12],
   ['142440','ba787a','ffce89','995e68','ffd087','9fa8ca','915c76',2.41,1.126,.011,1.25]
 ][a];
 const l=t+[-.37,.342,-.57][a];
 cen.tema={...cen.tema,topo,meio,baixo,nev,luz,ceu,chao,mar:telha,fl,den,tema:'bruma',
   topoL:topo,meioL:meio,baixoL:baixo,denL:den*.823,bruma:den*.12,brumaL:den*.089,fh,
   dir:[.644*cos(t)-.26*sin(t),.78,-.644*sin(t)-.26*cos(t)],lua:[sin(l),a?.22:.47,cos(l)],
   tamLua:[.075,.113,.123][a],sol:a!==1,negra:0,corLua:a===2?'ffbc63':'fff2bd',est:a===1?.81:0,grade:{exp,sat:1.126}};
 cen.k.luz=['ffba58','ffc475','ffb357'][a];
 cen.paletaFonte=[sombra,cal,ouro,'7fffe2'];
 for(const p of P.luzes){
   p.f=[.836,.72,.73][a];p.cor=parseInt(cen.k.luz,16);
   if(cen.k.ruina)p.y+=.36;
 }
}
function textura(q,a){
 const m=q.piso,base=m.onBeforeCompile;
 m.customProgramCacheKey=()=>'shi-no-mori-'+a;
 m.onBeforeCompile=function(s){
   base.call(this,s);
   const piso=[
     'vec3 b=blocos(q,vec2(1.92,.912),1.3);return vec3(.84*b.x,.32+.37*b.y,.75*b.z);',
     'if(k==1)return blocos(q,vec2(4.95,.38),2.86); vec3 b=blocos(q,vec2(.92,.61),1.742);return vec3(.41+b.x*.42,.38+.31*b.y,.67*b.z);',
     'vec3 b=blocos(q,vec2(2.27,1.45),2.078);return vec3(.71*b.x,.346+.286*b.y,.63*b.z);'
   ][a];
   const manchas=[
     'float luz=.31+.82*smoothstep(.344,.69,.56*gg+.41*fp+.16*gr); diffuseColor.rgb*=vec3(.828,.96,.921)*(.666+luz*.628);',
     'diffuseColor.rgb*=mix(vec3(.54,.63,.79),vec3(1.16,1.01,.98),smoothstep(.32,.731,fp));',
     'diffuseColor.rgb*=mix(vec3(.656,.689,.799),vec3(1.146,1.061,1.01),smoothstep(.37,.713,gg+.058*gr));'
   ][a];
   s.fragmentShader=s.fragmentShader.replace('vec3 piso(int k,vec2 q,vec2 c){','vec3 piso(int k,vec2 q,vec2 c){ if(k>=0){'+piso+'}')
    .replace('float musgo=smoothstep(.5,.72,gg)*(pedra?1.:0.);','poca=0.;float musgo=0.;'+manchas)
    .replace('float veia=smoothstep','float veia=.035*smoothstep')
    .replace('float metalnessFactor=k==9?','roughnessFactor=.943;float metalnessFactor=k==9?')
    .replace('float ve=abs',`
      vec2 campo=vW.xz*1.39;
      vec2 cel=floor(campo);
      float semente=h2(cel+1.);
      float ang=semente*59.7;
      vec2 localP=fract(campo)-.17-.639*vec2(h2(cel+3.),h2(cel+9.));
      vec2 folha=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*localP;
      float len=length(folha*vec2(.544,1.))+folha.x*.117;
      float orla=smoothstep(.22,.682,gg+.081*gr);
      float p=(1.-smoothstep(.028,.039+fw*.15,len))*smoothstep(${a===1?'.479':'.817'},1.,semente+.19*orla)*(1.-smoothstep(.052,.144,fw));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.,.766,.677),vec3(.91,.468,.417),h2(cel+13.)),.78*p);
      float ve=abs`);
 };
}
// Pólen e lanternas usam o emissor da campanha. Os fachos nascem nas
// aberturas da copa. A névoa translúcida se desfaz antes da cintura.
function fachos(cen,raios){
 const a=cen.P.andar,F=new Forma(169),TOM=['ffefac','bfdbff','ffbe82'][a];
 F.va=0;
 for(const [x,y,z,r,idx] of raios){
   const ang=idx*1.629,t=.071*sin(ang),d=.194*cos(ang);
   F.em(x,y,z);
   F.cor(TOM);
   const n=7;
   for(let j=0;j<n;j++){
     let p=j*TAU/n,q=(j+1)*TAU/n;
     const v=(w,h)=>[r*cos(w)+d*h,h,r*sin(w)+t*h];
     F.quad(v(p,0),v(p,16),v(q,16),v(q,0));
   }
   F.sai();
 }
 const g=F.geo(),uv=[];
 for(const [x,y,z,r] of raios)for(let i=0;i<42;i++)uv.push([0,1,1,0,1,0][i%6]);
 g.setAttribute('coluna',new T.Float32BufferAttribute(uv,1));
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{uT:cen.tempo,uCor:{value:new T.Color('#'+TOM)},uPeso:{value:[.052,.051,.037][a]}},
   vertexShader:`attribute float coluna;varying float u; varying vec3 pos;void main(){u=coluna;pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float u;varying vec3 pos;uniform float uT,uPeso; uniform vec3 uCor;
   void main(){float d=distance(cameraPosition,pos),v=smoothstep(1.2,7.,d)*(1.-smoothstep(34.,70.,d));
   float l=smoothstep(.0,.31,u)*(1.-smoothstep(.54,1.,u))*(.842+.158*sin(.6*uT+pos.z));
   gl_FragColor=vec4(uCor,l*v*uPeso);}`}));
 m.name='Luz das copas';cen.g.add(m);
}
// Imanta o solo às cotas da luta e dos patamares sem escrever em P.altura.
// Usa o mesmo triângulo da malha para assentar cada tronco.
function jardim(cen,F){
 const P=cen.P,b=P.bacia,e=b.eixo,a=P.andar;
 const passo=2.82,X=e.x0+e.x-52,Z=e.z0+e.z-52;
 const n=ceil((e.x1-e.x0+104)/passo),m=ceil((e.z1-e.z0+104)/passo);
 const A=[],lotes=b.lotes.filter(p=>p.k!=='torii').map(p=>({...p,st:sin(p.t),ct:cos(p.t)}));
 const C=[['345342','4f6a43','76904f','749e4c','91a854'],['25404a','27564d','3e7158','698368','c3a7a1'],['253944','284743','45574a','5f7650','7c8059']][a];
 function medir(x,z){
   let d=1e4,y=0,teto=1e4;
   const margem=(r,c,h=c)=>{
     if(r<d){d=r;y=c;}
     if(r<passo*1.54)teto=min(teto,h);
   };
   for(const s of P.salas)margem(geo.sd(s.f,x,z),s.y-.217);
   for(const c of P.corr){
     const u=lim((x-c.ax)*c.dx+(z-c.az)*c.dz,0,c.L);
     const r=hypot(x-c.ax-u*c.dx,z-c.az-u*c.dz)-c.meia;
     const v=cota(c,u);
     margem(r,v-.242,min(cota(c,u-passo*1.53),cota(c,u+passo*1.53))-.295);
   }
   for(const p of lotes){
     const dx=x-p.x,dz=z-p.z;
     const l=abs(dx*p.ct-dz*p.st)-p.w*.5,v=dx*p.st+dz*p.ct;
     margem(max(l,abs(v)-p.d*.5),p.y-.229);
     if(p.k==='templo'&&abs(l+p.w*.5)<p.lig+4.19&&v>0&&v<p.frente)teto=min(teto,p.y-.274);
     if(p.recuo)margem(max(l+p.w*.5-(p.frente?2.84:2.43),v-p.d*.5-p.recuo,p.d*.5-v),p.y-.501);
   }
   let ruido=.564*sin(.115*x+.24*sin(z*.36))+.43*sin(z*.126+x*.063)+.16*cos(x*.64-z*.39);
   const banco=(.86+.32*ruido)*(.756+.24*sin(.073*x-z*.123));
   let h=y-.16+.119*sin(x*1.22+z*.451)+suave(1.3,14.6,d)*(3.84*banco+.857*cos(z*.54+x*.11)) +suave(14.6,38,d)*(7.3+6.751*ruido);
   if(b.lago){
     const [u,v]=noMonte(b.lago,x,z),r=hypot(u/12,v/8);
     // A lâmina de água é recebida pelo talude, com a borda sob a relva.
     const margem=b.lago.y+mist(-1.48,1.156,suave(.617,1.073,r));
     return [x,mist(margem,min(h,teto),suave(1.047,1.783,r)),z,d,ruido];
   }
   return [x,min(h,teto),z,d,ruido];
 }
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)A.push(medir(X+i*passo,Z+j*passo));
 const piso=(u,v,w)=>{
   const f=.44*(u[4]+v[4]+w[4])+.54*sin(.427*u[2]+v[0]*1.47);
   F.cor(C[lim(round(1.97+f*1.4),0,4)]).tri(u,v,w);
 };
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const k=j*(n+1)+i,l=k+n+1;
   piso(A[k],A[l],A[k+1]);piso(A[l+1],A[k+1],A[l]);
 }
 const sol=cen.terreno={passo,X,Z,n,m};
 sol.em=(x,z)=>{
   const u=lim((x-X)/passo,0,n-.00001),v=lim((z-Z)/passo,0,m-.00001),i=floor(u),j=floor(v);
   const dx=u-i,dz=v-j,k=j*(n+1)+i,l=k+n+1,r=dx+dz;
   return (r<=1?(1-r)*A[k][1]:(r-1)*A[l+1][1])+(r<=1?dx:1-dz)*A[k+1][1]+(r<=1?dz:1-dx)*A[l][1];
 };
 sol.livre=(x,z)=>medir(x,z)[3];
 floresta(cen,F,sol);
}
function patamar(cen,F,p){
 const {s}=cen.P.bacia.salas[p.id],a=cen.P.andar;
 const W=p.w/2,H=p.d/2;
 const local=[[-W,H],[W,H],[W,-H],[-W,-H]];
 placa(F,p.w,p.d,0,0,0,p.lig?null:'75837a');
 if(p.lig)terreiro(F,p);
 // Recorte exato da ligação no polígono da sala de chegada.
 const r=p.lig||2.68,xs=[-r,r],X=cos(p.t),Z=sin(p.t);
 for(const [x,z] of s.f.pts){
   const u=(x-s.cx)*X-(z-s.cz)*Z;
   if(abs(u)<r)xs.push(u);
 }
 const fim=x=>{
   const pto=ponto({x:s.cx,z:s.cz},p.t,0,x);
   let d=1e4;
   for(const f of s.f.pl){
     const v=-f.nx*Z-f.nz*X;
     if(v>.00001)d=min(d,(f.d-f.nx*pto[0]-f.nz*pto[1])/v);
   }
   return p.frente-d;
 };
 xs.sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++){
   const x=xs[i-1],u=xs[i];
   F.cor(p.lig?'9d8976':'8e9785').quad([x,0,H],[x,0,fim(x)],[u,0,fim(u)],[u,0,H]);
 }
 for(const x of [-r,r]){
   const y=fim(x);
   F.cor('53605b').quad([x,0,H],[x,0,y],[x,-8.4,y],[x,-8.4,H]);
   F.quad([x,0,y],[x,0,H],[x,-8.4,H],[x,-8.4,y]);
 }
 if(p.lig)return;
 for(let i=0;i<13;i++){
   const h=(i+1)*.185;
   bloco(F,i%2?'9a9587':'868981',0,h*.5,4.978-i*.428,5.71,h,.428);
 }
  abrir(F,a); 
}
// A mesma família de magnólias em três portes. Os galhos desdobram-se
// na altura das copas. Só a raiz, com meio metro de raio, ocupa a praça.
function nuvem(F,x,y,z,w,h,d,pal,idx,n=7){
 const A=[[-.79,.53],[-.23,1],[.513,.769],[.981,.263]].map(([dy,r],i)=>Array.from({length:n},(_,j)=>{
   const t=(j+i*.16)*TAU/n,l=r*(.94+.118*cos(3.16*j+idx)+.086*sin(2.24*j+i));
   return [x+w*(l*sin(t)+.116*dy),y+h*(dy+.169*sin(j*2.34+i*.67+idx)),z+d*(l*cos(t)+.081*dy)];
 }));
 F.pele(A,{cores:(i,j)=>[pal[min(pal.length-1,i+(j%4===2?1:0))]]});
}
const folhas=[['144845','175b49','40805c','7c9f54'],['244337','366246','548459','a7b569'],['1f4347','285a55','4a7e66','83aa83']];
const flores=[['c88f91','e6aa9d','ffd6b9','ffebcf'],['b88891','e7b4ae','ffe0ca','fff7d9'],['a46e87','dc98a7','ffc1c7','fff1d8']];
function arvore(F,tipo,j,florir){
 const pal=folhas[j%3],flor=flores[(j+1)%3],tronco=['483737','42373a','5a433d'][j%3],n=tipo===2?5:7;
 const s=tipo===2?2.3:tipo?1.83:1;
 const H=tipo===2?9.24:tipo?7.47:5.81;
 const dx=.682*sin(j+.6),dz=.629*cos(j*2);
 const baixo=tipo?-.956:-.104;
 if(tipo===2){
   // O último anel tem perfil mais simples. A folhagem começa acima do
   // sub-bosque, com uma copa fechada em cada tronco.
   F.cor(tronco).lofa([[-1.891,1.3],[1.462,.768],[H+.59,.395,.43,dx,dz]],5,{t0:0,t1:0});
   nuvem(F,dx,H+1,dz,7.83,4.182,7.69,pal,j,6);
   return;
 }
 F.cor(tronco).lofa([[baixo,.5*s],[.197,.5*s],[.779,.38*s],[2.36,.292*s,.298*s,.047,-.069],[H*.69,.281*s,.268*s,dx*.67,dz*.78],[H+.43,.14*s,.149*s,dx,dz]],n,{t0:0,t1:0});
 if(!tipo){
   F.cor('a5896c').lofa([[.942,.396],[1.12,.399]],8);
   F.cor(linho).lofa([[.983,.402],[1.075,.403]],8);
   for(const v of D){
     F.em(v*.116,1.065,.38,0,0,.36*v);
     F.cor(linho).chapa([[-.053,-.47],[.067,-.512],[.039,.09],[-.032,.082]],.017);F.sai();
   }
 }
 const copa=tipo===2?5.78:tipo?4.15:2.31;
 const ramas=tipo===2?2:tipo?4:3;
 for(let i=0;i<ramas;i++){
   const t=i*2.41+1.26*j,k=1+.168*sin(i*2.332+j),r=copa*.826*k;
   const h=H-.27+sin(3.1*i+j*.83)*(tipo?.92:.532),u=sin(t),v=cos(t);
   const A=[dx*.63,H*.693,dz*.69],B=[dx*.79+u*r*.611,h-.813,dz*.74+v*r*.611],C=[dx+u*r,h+.24,dz+v*r];
   F.cor(i===1?'61483c':tronco).curva([A,B,C],[.211*s,.146*s,.073*s],tipo===2?4:5,{t0:0,t1:0});
   const [x,y,z]=C;
   const cor=florir&&(i!==1||tipo)?flor:pal;
   nuvem(F,x,y,z,.738*copa,1.18*(tipo?1.41:.713),.69*copa,cor,i+j,6);
   if(i===0||i===2){
     const x2=x+v*copa*.591,z2=z-u*copa*.593;
     F.cor(tronco).curva([B,[x2,y-.314,z2]],[.115*s,.051*s],4,{t0:0,t1:0});
     nuvem(F,x2,y-.217,z2,.561*copa,copa*.221,.426*copa,florir?flor:pal,j+i+1,5);
   }
   // Rosetas nas pontas mais baixas.
   if(florir&&cor===flor)for(let q=0;q<(tipo?4:7);q++){
     const t=q*2.399,lon=.427+.127*cos(i*2+q);
     const a=x+lon*copa*sin(t),b=z+lon*copa*cos(t),h=y-.21*copa-.116*cos(t);
     pau(F,tronco,[x,y,z],[a,h,b],.044,3);
     roseta(F,a,h,b,t,tipo?.48:.337,flor);
   }
 }
 nuvem(F,dx,H+1.334,dz,copa,copa*.539,copa*.895,florir&&j%2?flor:pal,j,n);
 if(!tipo&&j%2===0){
    // A ponta da cordinha entra no galho inclinado.
    const x=dx*.63+.429*sin(j*1.26),z=dz*.69+.429*cos(j*1.26);
    pau(F,tronco,[dx*.61,H*.677,dz*.653],[x,4.04,z],.106);
    F.em(x,3.274,z);pau(F,cedro,[0,.315,0],[0,.776,0],.024,4);chochin(F,.292,true);F.sai();
 }
}
function roseta(F,x,y,z,t,r,pal){
 F.em(x,y,z,1.08,t,-.15);
 for(let i=0;i<5;i++){
   const a=i*TAU/5,v=(a,k,h)=>[sin(a)*k*r,h*r,cos(a)*k*r];
   const u=[0,0,0],l=v(a-.594,.739,.166),m=v(a,1,.352),d=v(a+.576,.84,.136);
   F.cor(pal[i===2?3:2],0,.147);
   F.quad(u,l,m,d);F.quad(d,m,l,u);
 }
 F.sai();
}
function floresta(cen,F,sol){
 const a=cen.P.andar,b=cen.P.bacia,c=cen.P.corr[0],t=yaw(c),raios=[];
 const troncos=cen.troncos=[],lista=Array.from({length:9},()=>[]);
 const claro=(x,z,r)=>{
   if(sol.livre(x,z)<r)return false;
   if(b.lotes.some(p=>{
     const [u,v]=noMonte(p,x,z);
     if(p.k==='torii')return abs(u)<7.32+r&&abs(v)<.74+r;
     if(p.k==='cervo'&&r>3&&abs(u)<10.1&&abs(v)<9.47)return true;
     if(p.k==='templo'&&abs(u)<p.lig+1.72&&v>0&&v<p.frente)return true;
     if(p.k==='templo'&&abs(u)<28.54&&v<-p.d*.5&&v>-p.d*.5-17&&r>3)return true;
     if(abs(u)<p.w*.5+r&&abs(v)<p.d*.5+r)return true;
     if(v<p.d*.5)return false;
     if(p.k==='recado'&&v<=p.d*.5+p.recuo+8&&abs(u)<p.w*.5+4)return true;
     if(p.k==='templo'&&abs(u)<p.w*.5+2&&v<p.d*.5+12)return true;
     return !!(p.recuo&&abs(u)<2.61+r&&v<p.d*.5+p.recuo+3);
   }))return false;
   return true;
 };
 function plantar(x,z,j,porta=0){
   const d=sol.livre(x,z),perto=d<10.52,tipo=perto?1:2;
   if(!claro(x,z,porta?3.63:5.22)||d>45)return;
   const ang=j*2.399,esc=(tipo===1?.958:1.214)+.127*sin(ang*2.14);
   const r=tipo===1?3.33:4.56;
   if(troncos.some(p=>hypot(p.x-x,p.z-z)<p.r+r))return;
   const y=sol.em(x,z),florir=tipo===1&&(a===1||j%3!==1||hypot(x-c.ax,z-c.az)<39);
   const k=(tipo===2?6:0)+(florir?3:0)+j%3;
   lista[k].push([x,y,z,ang,esc]);troncos.push({x,y,z,r});
   if(perto&&j%2===0){
    const u=x+2.33*cos(ang),v=z-2.33*sin(ang);
     raios.push([u,sol.em(u,v)-.064,v,.439+.311*sin(ang),j]);
   }
 }
 for(const s of cen.P.salas){
   const n=ceil((s.R+8.4)*TAU/9.08);
   for(let i=0;i<n;i++){
     const u=t+(i+.38)*TAU/n+.025*sin(i*2.4),r=s.R+8.29+.982*sin(i*2.491+s.id);
     plantar(s.cx+sin(u)*r,s.cz+cos(u)*r,31*s.id+i);
   }
 }
 for(const [i,v] of cen.P.corr.entries())for(const lado of D){
   const n=round((v.sb-v.sa)/10.62);
   for(let j=0;j<n;j++){
     const k=23*i+3*j+2+lado;
     const u=mist(v.sa,v.sb,(j+(lado>0?.372:.621))/n);
     const [x,z]=centro(v,u,lado*(v.meia+6.28+1.21*cos(k)));
     plantar(x,z,k,true);
   }
 }
 for(let i=0;i<sol.n*.327;i++)for(let j=0;j<sol.m*.327;j++){
   const k=i*123+j;
   const x=sol.X+9.13*i+1.89*cos(k*6.681),z=sol.Z+j*9.14+1.93*sin(k*2.059);
   plantar(x,z,573+k);
 }
 cen.renques=[];
 for(const [k,l] of lista.entries()){
   if(!l.length)continue;
   const g=new Forma(k+561);g.va=.141;
   arvore(g,k>=6?2:1,k,k>=3&&k<=5);
   const m=new T.InstancedMesh(g.geo(),cen.materialFundo,l.length),o=new T.Object3D();
   m.name='Bosque';m.receiveShadow=true;
   for(const [i,[x,y,z,t,s]] of l.entries()){
     o.position.set(x,y,z);o.rotation.y=t;o.scale.set(s,s*(1+.158*sin(t)),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   }
   cen.g.add(m);cen.renques.push(m);
 }
 subBosque(cen,F,sol,claro);
 fachos(cen,raios);
}
function subBosque(cen,F,sol,claro){
 const a=cen.P.andar,b=cen.P.bacia,plantas=[];
 const canteiro=(x,z,j,m=1)=>{
   if(!claro(x,z,.668)||plantas.some(p=>hypot(x-p.x,z-p.z)<p.r))return;
   const y=sol.em(x,z);
   const tam=m*(1.088+.264*sin(j*4.799));
   F.em(x,y,z,0,1.571*j,0,tam);
   // Samambaias de folhas recurvadas, jacintos, pedras e capim marcam
   // o pé do barranco. A base do talo entra no solo medido.
   for(let i=0;i<9;i++){
      const t=i*2.43,h=.39+.353*sin(2.651*i+j),r=.412+.207*cos(1.164*j-i*1.17);
      const l=(d,z,y)=>[r*d*sin(t)+z*cos(t),y,r*d*cos(t)-z*sin(t)];
      const A=l(0,0,-.179),B=l(.35,-.135,h*.779),C=l(1,0,h),D=l(.31,.137,h*.639),M=l(.48,0,h*.82);
      F.cor(['356348','638845','8ea55b'][i%3]);F.tri(A,B,C);
      F.cor(['466a40','466f50','759143'][i%3]);F.tri(A,C,D);
   }
   if(j%3===0){
     nuvem(F,0,.254,0,.971,.598,.886,folhas[j%3],j,5);
     if(j%2===0){
       nuvem(F,-.249,.52,.159,.54,.372,.643,flores[1],j,5);
       roseta(F,.319,.643,.112,.53,.286,flores[2]);
     }
   }else if(j%4===0){
     F.cor('65685d').lofa([[-.41,.878,.73],[.324,.723,.66],[.736,.358,.327,.152]],6,{t0:0});
   }
   F.sai();plantas.push({x,z,r:1.683*tam});
 };
 for(const [i,c] of cen.P.corr.entries()){
    for(const v of D)for(let j=0;j<ceil((c.sb-c.sa)/1.836);j++){
      const k=i*153+j*3+1+v;
      const [x,z]=centro(c,c.sa+1.83*j,v*(c.meia+2.53+1.231*cos(k*.771)));
      canteiro(x,z,k,1.141);
    }
 }
 for(const h of b.salas)for(const v of h.pain){
    for(let j=1;j<ceil(v.w/2.281);j++){
       const k=h.s.id*239+v.i*23+j;
       const [x,z]=ponto(v,v.t,1.939+.71*sin(j*2.457),j*2.281-v.w*.5);
       canteiro(x,z,k,1.147);
    }
 }
 for(const [i,v] of cen.troncos.entries())if(v.r<4.12){
   for(let j=0;j<3;j++){
      const t=j*1.86+i*3.841,r=1.772+.643*sin(t*4.164);
      canteiro(v.x+sin(t)*r,v.z+cos(t)*r,4*(i+17)+j,1.881);
   }
 }
}
// Sem vínculo com o elenco de combate. Sandálias, manga esquerda com pena,
// gola cruzada, faixa de luto, estandartes e bastão de guarda coberto.
function pluma(F,x,y,z,t,k=1){
 F.em(x,y,z,0,0,t,k);
 const P=[[-.013,-.177],[-.078,-.021],[-.042,.117],[.052,.241],[.091,.038],[.044,-.131]];
 F.cor(jade,0,.34).chapa(P,.023);
 F.cor(pena,0,.83).tri([.002,-.146,.019],[.088,.05,.019],[.052,.23,.019]);
 pau(F,linho,[0,-.231,.019],[.048,.181,.019],.009,3,.326);
 F.sai();
}
function roupa(F,modo,j,livre=0,marcha=false){
 const k=modo==='kohana',alma=modo==='alma',guarda=alma||modo==='guarda',carrega=modo==='portador',monge=modo==='monge'||carrega;
 const pele=alma?'a8e8e3':['e7ac81','c28969','f4c99d','d79b80'][j%4];
 const pano=alma?'284b62':k?'176569':guarda?'37485e':monge?'b87f4a':['f4e4d5','c3adb8','e5e0cf','dedfdc'][j%4];
 const cor=alma?'7afae0':k?'ffdc80':guarda?'e3be7e':monge?'885849':['668581','8d7184','4d6077','86645a'][j%4];
 const cab=alma?'28354d':j===2&&!guarda?'8c7881':'252637',e=alma?.64:0;
 if(!marcha)for(const v of D){
   const z=v*(j%2?.073:.03);
   bloco(F,guarda?'222538':palha,v*.112,.044,z,.177,.088,.321);
   bloco(F,alma?cor:linho,v*.112,.131,z-.019,.155,.15,.261,e);
 }
 const saia=guarda?.332:.356;
 F.cor(pano,0,e*.267).lofa([[.156,saia,.262],[.936,.22,.165],[1.308,.291,.181],[1.409,.168,.132]],8,{e:3});
 F.cor(cor,0,e).lofa([[.203,saia+.009,.273],[.262,saia+.003,.271]],8,{e:3});
 F.cor(cor,0,e).lofa([[.826,.257,.207],[1.04,.258,.193]],8,{e:3});
 bloco(F,k?linho:sombra,0,.941,.013,.525,.051,.386);
 if(!guarda)bloco(F,cor,-.006,.976,-.214,.377,.21,.162,e);
 for(const v of D)pau(F,v>0?linho:cor,[v*.132,1.378,.089],[-v*.115,1.037,.179],.039,4,e);
 F.cor(pele,0,e*.73).lofa([[1.342,.096],[1.501,.091]],7);
 F.em(0,1.601,.019,guarda?-.067:k?.072:.164,k?(livre?livre*.79:.16):.019*j);
 F.cor(pele,0,e).lofa([[-.192,.118,.121],[-.124,.191,.179],[.107,.215,.198],[.224,.102,.137]],8,{e:2.8});
 for(const v of D)bloco(F,alma?'ceffef':'342737',v*.086,-.056,.179,.059,.028,.027,alma?2.8:0);
 if(guarda){
   F.cor(cab).lofa([[-.011,.308,.291],[.091,.247,.254],[.211,.159,.159],[.263,.066,.067]],8);
   F.cor(cor,0,e).lofa([[.032,.297,.292],[.062,.283,.279]],8);
   for(const v of D){
     bloco(F,cab,v*.212,-.105,-.061,.109,.229,.296);
     pau(F,cor,[0,.084,.217],[v*.178,.308,.221],.039,4,e);
   }
 }else if(!monge){
   F.cor(cab).lofa([[-.138,.187,.148,0,-.072],[.043,.224,.219,0,-.018],[.175,.21,.214],[.236,.134,.143]],8);
   F.cor(cab).lofa([[.149,.07,.081,0,-.071],[.246,.146,.14,0,-.092],[.331,.08,.087,0,-.083]],7);
   pau(F,k?ouro:cor,[-.206,.241,-.06],[.227,.286,-.065],.018,4);
   if(k)pluma(F,.124,.247,.013,-.46,.781);
 }
 F.sai();
 if(k){
   F.cor('135051').lofa([[.406,.37,.124,0,-.213],[1.287,.32,.124,0,-.107]],8,{e:3});
   for(const v of D)bloco(F,linho,v*.299,1.338,-.022,.237,.088,.408);
 }
 for(const v of D){
   if(livre===v)continue;
   const leva=guarda&&v===1;
   const u=[v*.268,1.268,0],w=[v*.308,1.012,.048],q=carrega?[v*.318,.923,.034]:[v*(leva?.381:.153),leva?1.074:.951,leva?.218:.216];
   F.cor(pano,0,e*.32).curva([u,w,q],[.163,.186,.134],6,{ach:1.135});
   pau(F,cor,[q[0]+.032*v,q[1]-.025,q[2]-.037],q,.144,6,e);
   bloco(F,pele,q[0],q[1]-(carrega?.07:0),q[2]+.071,.139,.148,.132,e);
   if(v===1&&!alma){
     F.em(.397,1.132,.086,0,PI/2);
     pluma(F,0,0,.03,.39,.742);
     F.sai();
   }
 }
}
function haste(F,alma,bandeira,angle=0){
 F.em(.381,1.074,.289,-angle);
 const palo=alma?'454969':cedro,cor=alma?'79f3de':ouro,l=alma?.76:.071;
 F.cor(palo).lofa([[-1.066,.039],[1.293,.034]],5);
 F.cor(cor,0,l).lofa([[1.219,.067],[1.311,.082],[1.549,.01]],6);
 if(bandeira){
   pau(F,palo,[0,1.175,0],[0,1.175,-.989],.037,5);
   const tecido=alma?'376786':'fff7ec',selo=alma?'c3fff5':'a94f3d';
   F.em(.0,.559,-.494,0,PI/2);
   F.cor(tecido,0,l*.77).chapa([[-.391,-.67],[.392,-.521],[.391,.61],[-.387,.61]],.04);
   for(const v of D){
     bloco(F,cor,v*.318,.004,0,.038,1.134,.05,l);
     F.em(0,.163,v*.027,0,0,.785);
     bloco(F,selo,0,0,0,.341,.341,.011,l);
     F.sai();
   }
   pau(F,selo,[0,-.413,.027],[0,-.151,.027],.022,4,l);
   F.sai();
 }else{
   F.cor(alma?'8bcdc5':linho,0,l).lofa([[.582,.059],[1.134,.061]],6);
   F.cor(cor,0,l).lofa([[.537,.068],[.651,.067]],5);
 }
 F.sai();
}
function padiola(F){
 for(const v of D){
   bloco(F,cedro,0,.853,v*.318,3.606,.087,.089);
   for(const s of D)bloco(F,ouro,s*1.74,.856,v*.318,.117,.106,.108,.047);
 }
 bloco(F,madeira,0,.941,0,2.186,.152,.912);
 F.cor(linho).lofa([[.945,1.19,.511],[1.332,.971,.446],[1.409,.932,.33]],12,{e:6});
 for(const v of D){
   F.em(.684*v,1.176,0);
   F.cor('abc0bc').lofa([[-.212,.095,.531],[.121,.09,.488],[.247,.084,.351]],8,{e:8});F.sai();
 }
 pluma(F,-.601,1.326,.447,-.76,.748);
}
function ave(F,x,y,z,t,e=1){
 F.em(x,y,z,0,t,0,e);
 for(const v of D)pau(F,'8e6044',[v*.056,-.007,0],[v*.067,.18,.01],.017,4);
 F.cor(linho).lofa([[.116,.086,.136],[.243,.156,.212],[.33,.098,.132,0,.036]],6);
 F.cor('fffaf1').lofa([[.279,.077,.082,0,.143],[.388,.123,.128,0,.162],[.458,.069,.072,0,.147]],6);
 for(const v of D){
   bloco(F,sombra,v*.095,.394,.219,.034,.035,.029);
   F.cor('efdbd1').curva([[v*.103,.263,.057],[v*.11,.244,-.081],[v*.126,.271,-.322]],[.067,.082,.019],4);
 }
 F.cor('e9964b').curva([[0,.379,.249],[0,.354,.377]],[.051,.006],5);F.sai();
}
// Os dois Coatyls guardam a coluna pela lateral. A raiz curva dá continuidade
// ao voo, e cada ala dobra num pivô preso ao dorso.
function coatyl(cen,grupo,x,y,z,t,k,fase){
 const F=new Forma(90),b=new T.Group();grupo.add(b);
 (cen.voo||(cen.voo=[])).push(b);
 b.position.set(x,y,z);b.rotation.y=t;b.scale.setScalar(k);
 const pesco=[[0,.072,-2.48],[.186,.216,-1.758],[.123,.145,-1.34],[-.187,-.109,-.59],[-.081,.045,0],[0,.194,.433],[0,.57,.611],[0,.76,.914]];
 F.cor('368d84',.114,.146).curva(pesco,[.026,.081,.112,.168,.231,.19,.123,.192],7);
 F.cor('fff1c2',0,.22).curva(pesco.map(([x,y,z],j)=>[x,y-(j===0?.019:.091),z+.042]),[.02,.045,.062,.106,.194,.132,.106,.074],6);
 F.em(0,.777,1.009,.032);
 F.cor(linho,0,.165).lofa([[-.091,.115,.232,0,.093],[.036,.211,.313,0,.05],[.197,.131,.211]],7);
 F.cor(ouro,.19,.32).curva([[0,-.011,.196],[0,-.042,.439],[0,-.098,.488]],[.118,.078,.006],5);
 for(const v of D){
   bloco(F,'264554',v*.169,.082,.13,.061,.063,.079);
   F.cor(ouro).curva([[v*.096,.094,.04],[v*.187,.286,-.161],[v*.199,.427,-.379]],[.052,.058,.009],4);
   for(let i=0;i<3;i++){
     const base=[.081*v,.124-.051*i,-.005];
     F.cor([jade,'60baba',pena][i],0,.23).curva([base,[(.224+.037*i)*v,.22-i*.079,-.219],[(.171+.146*i)*v,.286-.128*i,-.546]],
       [.053,.091,.013],4);
   }
 }
 F.sai();
 for(let i=0;i<6;i++){
   const [x,y,z]=pesco[1],v=i%2?1:-1;
   F.cor([jade,pena,ouro][i%3],0,.197).curva([[x,y,z],[x+v*.16,.16+i*.067,z-.49],[x+v*(.042+i*.083),.214+.094*i,z-.56-i*.114]],[.041,.071,.005],4);
 }
 const criador=(G,o)=>{
   const m=new T.Mesh(G.geo(),cen.materialFundo);m.name='Coatyl';m.castShadow=true;o.add(m);return m;
 };
 criador(F,b);
 const asas=[];
 for(const v of D){
   const G=new Forma(196),p=new T.Group();
   p.position.set(-.056+.134*v,.153,.026);
   G.cor('399383',0,.186).curva([[0,0,0],[v*.536,.207,.251],[v*1.036,.231,.206]],[.129,.154,.041],6);
   for(let i=0;i<10;i++){
     const u=i/9,a=[v*(.031+.902*u),.213*sin(u*1.51),.177*sin(u*1.86)];
     const d=v*(.302+1.652*u),h=.39*u+.157*sin(3*u),z=-1.27+.908*u;
     G.cor(['4f8d99','63acaa','a3e5d7','f5e2c8','d1fbec'][floor(i/2)],.094,.216)
       .curva([a,[(a[0]+d)*.5,h+.069,(a[2]+z)*.5],[d,h+.031,z]],[.081,.129,.007],4,{ach:.72});
   }
   b.add(p);criador(G,p);asas.push([p,v]);
 }
 cen.movimentos.push(t=>{
   const a=.97*t+fase;b.position.y=y+.207*sin(a);b.position.z=z+.173*cos(a);
   b.rotation.x=-.057*cos(a);
   for(const [g,v] of asas)g.rotation.z=v*(.142+.37*sin(a*2.38));
 });
}
// Primeiro patamar. Um só cortejo de luto. A fileira atrás carrega o
// estandarte antigo. As duas partem para o mesmo lado da estrada.
function cortejo(cen,F,p){
 const frente=p.v,rot=PI*.5*frente;
 const fig=(x,z,m,j,t,e=1,arma=false,bandeira=false,y=0)=>{
   F.em(x,y,z,0,t,0,e);roupa(F,m,j);
   if(arma)haste(F,m==='alma',bandeira);
   F.sai();cen.sinais.pessoas.push({x,y,z,m,j});
 };
 const g=p.guarda;fig(g.x,g.z,'monge',3,-.084,1,false,false,g.y);
 const [e,v]=p.fileiras.map(q=>q.z);
 for(let j=0;j<6;j++){
   const x=frente*(4.11-j*1.646);
   fig(x,e,'alma',j,rot+.061*sin(j),1.06+j%2*.056,true,j===0);
 }
 fig(frente*5.61,v,'guarda',1,rot,1.036,true,true);
 F.em(frente*1.821,0,v);padiola(F);F.sai();
 for(const x of [.277,3.365])fig(frente*x,v,'portador',1,rot);
 for(const [j,r] of [1.36,2.491,3.699,4.71].entries())fig(-frente*r,v,'familia',j,rot-.121*cos(j),[.943,1.013,.912,.769][j]);
 fig(frente*7.172,6.442,'kohana',0,-rot*.572,1.09);
 const raiz=new T.Group();raiz.applyMatrix4(F.M);cen.g.add(raiz);
 for(const l of D)coatyl(cen,raiz,-frente*l*4.418,3.65+l*.163,7.23,rot+.136*l,1.014,l*1.341);
}
function lanternim(F,r){
 F.cor('385258').lofa([[-.102,r],[.149,r],[.261,.816*r]],8);
 F.cor(pedra).lofa([[.242,r*.623],[.594,r*.384],[.76,r*.623]],7);
 F.cor(cal).lofa([[.719,r*.723],[.821,r*.861],[.908,r*.716]],7);
 F.cor(brasa,0,1.618).lofa([[.887,r*.503],[1.239,r*.516]],6);
 F.cor(telha).lofa([[1.208,r*.93],[1.342,r*.854],[1.537,r*.23],[1.647,.121]],8);
 for(const v of D)bloco(F,cedro,.465*r*v,1.074,0,.084,.412,r*.58);
}
function chochin(F,r,fora=false){
 F.em(0,0,0,0,0,0,r);
 F.cor('ffcf79',0,1.19).lofa([[-1.211,.437],[-.922,.838],[-.326,1],[.456,.982],[1.024,.758],[1.213,.445]],8);
 for(const v of D){
   F.cor(sombra).lofa([[v*1.146,.593],[v*1.369,.557]],8);
   F.cor('c0773a',0,.138).lofa([[v*.616,.97],[v*.683,.961]],8);
 }
 if(fora)pluma(F,.056,.19,.981,-.398,2.78);
 F.sai();
}
function teto(F,x,y,z,w,d,h){
 F.em(x,y,z);
 const a=w*.5,b=d*.5;
 const ponto=(i,l,f=0)=>{
   const u=i/10,X=(u*2-1)*a,c=abs(2*u-1)**3;
   return [X,h*(1-abs(l))+.651*c*(.32+abs(l)*.68)+f,l*b];
 };
 for(const v of D)for(let i=0;i<10;i++){
   for(const [l,o] of [[0,.61],[.61,1]]){
      const A=ponto(i,v*l),B=ponto(i+1,v*l),C=ponto(i+1,v*o),D1=ponto(i,v*o);
      const borda=[A,B,C,D1],f=q=>[q[0],q[1]-.214,q[2]];
      F.cor(telha).quad(...(v>0?[...borda].reverse():borda));
      F.cor(cedro).quad(...(v>0?borda.map(f):borda.map(f).reverse()));
      if(i===0||i===9){
        const [u,r]=i===0?[A,D1]:[C,B];
        const face=[u,f(u),f(r),r];F.cor(sombra).quad(...(v>0?face:face.reverse()));
      }
      if(o===1){
        const face=[D1,C,f(C),f(D1)];
        F.cor(cedro).quad(...(v>0?face.reverse():face));
        pau(F,palha,D1,C,.068,4);
      }
      pau(F,'557174',A,D1,.061,5);
   }
   if(v>0)pau(F,sombra,ponto(i,0),ponto(i+1,0),.167,6);
 }
 F.sai();
}
function posto(cen,F,p){
 const abrigo=p.k==='oratorio',h=abrigo?.585:4.321,w=abrigo?4.08:2.097;
 placa(F,p.w,p.d,0,0,0,'827f73');
 for(const u of D)for(const v of D){
   const x=w*v,z=1.915*u;
   bloco(F,'52545a',x,.346,z,.762,.756,.762);
   bloco(F,cedro,x,h/2+1.29,z,.357,h+2.662,.357);
   bloco(F,palha,x,h+2.38,z,.487,.127,.486);
   if(!abrigo)pau(F,cereja,[x,.726,z],[-x,h-.464,z],.128);
   if(v>0)pau(F,madeira,[x*v,h+2.438,z],[-x*v,h+2.438,z],.134);
   if(u>0){
     if(!abrigo)pau(F,madeira,[x,.723,z],[x,h-.404,-z],.119);
     pau(F,cedro,[x,h+2.564,z],[x,h+2.564,-z],.152);
   }
 }
 for(let i=0;i<8;i++)bloco(F,i%2?madeira:cereja,0,h-.148,(i-3.5)*.627,2*w+1.56,.296,.626);
 for(const v of D){
   bloco(F,cedro,v*(w+.416),h+.427,0,.104,.994,4.854);
   bloco(F,ouro,v*(w+.416),h+.96,0,.185,.111,4.978);
   F.em(v*w,h+1.814,2.414);
   pau(F,cedro,[0,.391,0],[0,.763,0],.038);
   chochin(F,.324,true);F.sai();
   bloco(F,cedro,v*w,h+2.542,.563,.242,.214,5.194);
 }
 bloco(F,telha,0,h+2.786,0,w*2+.677,.284,4.75);
 teto(F,0,h+2.428,0,w*2+2.051,5.915,1.336);
 if(!abrigo){
   bloco(F,cereja,0,h+.338,2.412,2*w+.673,.679,.162);
   bloco(F,palha,0,h+.737,2.411,2*w+.766,.142,.258);
   for(let i=0;i<12;i++)bloco(F,madeira,0,(i+.43)*.351,-2.834,.981,.085,.136);
   for(const v of D)bloco(F,cedro,.469*v,2.504,-2.826,.113,5.046,.121);
   F.em(.214,h,.576,0,.357);roupa(F,'guarda',2);haste(F,false,false);F.sai();
   ave(F,-1.318,h+.808,2.411,-.63,1.53);
 }else{
   for(let i=0;i<4;i++){
     const x=(i-1.5)*1.942;
     bloco(F,'9b5741',x,h+1.198,-.143,1.784,2.394,.214);
     bloco(F,'fbdb98',x,h+1.243,-.021,1.442,1.968,.063,.368);
     for(let j=0;j<=i;j++){
       F.em(x+(j-.5*i)*.296,h+1.297,.026,0,0,.785);
       bloco(F,'b54839',0,0,0,.209,.214,.05);F.sai();
     }
   }
   for(let j=0;j<3;j++)bloco(F,pedra,0,(3-j)*h/6,2.701+j*.387,4.376,(3-j)*h/3,.387);
 }
}
function abrir(F,a){
 const e=2.405;
 bloco(F,sombra,0,e*.5,-3.674,8.2,e,6.604);
 for(const v of D){
   const x=v*3.301;
   bloco(F,cedro,x,e+2.391,-1.124,.462,4.926,.593);
   for(let j=0;j<5;j++)bloco(F,cereja,x,e+.48+j*.331,-.285,.144,.174,2.134);
   F.em(x,0,3.888);lanternim(F,.619);F.sai();
   for(let j=0;j<3;j++){
     const u=v*(2.136+.76*j);
     F.em(u,e+3.42,-.436);pau(F,cedro,[0,.391,0],[0,1.338,0],.042,4);chochin(F,.326,true);F.sai();
   }
   F.em(x,e,-.089);
   F.cor(linho).chapa([[-.247,.419],[.228,.233],[.241,3.851],[-.27,3.871]],.047);
   pluma(F,0,2.465,.037,.034,2.04);F.sai();
 }
 bloco(F,madeira,0,e+4.662,-.995,8.167,.348,1.514);
 teto(F,0,e+4.648,-1.979,9.463,4.778,1.06);
}
function placa(F,w,d,x,y,z,c){
 const a=x-w*.5,b=x+w*.5,r=z-d*.5,s=z+d*.5;
 const A=[a,y,r],B=[a,y,s],C=[b,y,s],D=[b,y,r];
 if(c)F.cor(c).quad(A,B,C,D);
 const p=[A,B,C,D];
 for(let i=0;i<4;i++){
   const [x,y,z]=p[i],[X,Y,Z]=p[(i+1)%4];
   F.cor('59615b').quad([x,y,z],[x,y-8,z],[X,Y-8,Z],[X,Y,Z]);
 }
}
// A entrada lateral recorta a lateral da via e pousa exatamente no patamar.
function passeio(cen,F,p){
 const c=cen.P.corr[p.i],z=p.d*.5,Z=z+p.recuo-.074;
 const a=p.k==='recado'?2.321:1.273;
 const pt=x=>[x,cota(c,p.u+x*p.v)-p.y,Z];
 const A=[-a,0,z],B=[a,0,z],C=pt(a),D=pt(-a);
 const n=max(2,round((Z-z)/.389)),linha=(x,t)=>[x,(cota(c,p.u+x*p.v)-p.y)*t,mist(z,Z,t)];
 const bordas=[-a,-a+.139,-a+.183,a-.183,a-.139,a];
 for(let j=0;j<n;j++){
   const u=j/n,v=(j+.942)/n,h=(j+1)/n;
   for(let k=1;k<bordas.length;k++){
     const x=bordas[k-1],X=bordas[k];
     F.cor(k===3?(j%2?'c69363':'cc9c70'):k===2||k===4?palha:cedro)
       .quad(linha(x,u),linha(x,v),linha(X,v),linha(X,u));
     F.cor('523734').quad(linha(x,v),linha(x,h),linha(X,h),linha(X,v));
   }
 }
 for(const [u,v] of [[D,A],[B,C]]){
   F.cor('615859').quad(u,[u[0],-6,u[2]],[v[0],-6,v[2]],v);
 }
 // A mesma tábua não avança sobre o piso de luta. Um apoio de cedro
 // rebaixado une os vértices onde o tabuleiro encontra uma aresta longa.
 for(const v of [0,1]){
    const q=(x,d)=>[x,linha(x,v)[1]-.016,mist(z,Z,v)+d];
    F.cor(cedro).quad(q(-a,-.051),q(-a,.051),q(a,.051),q(a,-.051));
 }
}
function instalacao(cen,F,p){
 F.em(p.x,p.y,p.z,0,p.t);
 if(p.k==='recado'){
   placa(F,p.w,p.d,0,0,0,'a9a394');
   B.MARCOS.x28(cen,F,p);
   for(const v of D){
     F.em(8.694*v,0,6.631);lanternim(F,.682);F.sai();
     for(const j of [-1,1])bloco(F,'e3d0ac',j*5.314,.002,4.461+4.001*(v>0),9.48,.012,.118);
     ave(F,8.694*v,1.647,6.631,.743*v,1.44);
     ave(F,7.912*v,0,5.612,-.761*v,1.174);
     ave(F,7.873*v,0,6.138,-1.16*v,.957);
   }
   cortejo(cen,F,p);
 }else if(p.k==='escada')patamar(cen,F,p);
 else posto(cen,F,p);
 if(p.i!=null)passeio(cen,F,p);
 F.sai();
}
// O marco de magnólia fica a prumo. O ombro de pedra sobe até a altura
// do caminho medida no eixo, sem nivelar a rampa do gerador.
function sete(cen,F,p){
 const c=cen.P.corr[p.i],w=c.meia+.074;
 F.em(p.x,p.y,p.z,0,p.t);
 for(const v of D){
   const z=p.ordem===7&&v===p.lado,h=p.ordem===1||p.ordem===4;
   const e=w+.21,d=z?8.347:5.619,fr=z?1.585:v<0&&h?1.404:.829,tr=z?1.032:.823;
   placa(F,d-e,tr+fr,(d+e)*v/2,0,(fr-tr)*.5,'9e9187');
   const borda=(r,l)=>[(w+(e-w)*r)*v,(cota(c,p.u-l)-p.y)*(1-r),l];
   const A=borda(0,-tr),B=borda(0,fr),C=borda(1,fr),E=borda(1,-tr);
   F.cor('9e9187').quad(...(v>0?[A,B,C,E]:[A,E,C,B]));
   for(const L of [[A,E],[C,B]]){
     const [a,b]=L;
     const face=[a,b,[b[0],-4,b[2]],[a[0],-4,a[2]]];
     F.cor('59615b').quad(...(v>0?face:face.reverse()));
   }
 }
 B.MARCOS.x28(cen,F,p);
 F.sai();
}
function chifres(F,v){
 F.cor('cca365').curva([[.121*v,1.539,.731],[.21*v,1.673,.713],[.317*v,1.797,.638],[.308*v,1.953,.567]],[.043,.034,.027,.006],5);
 F.cor('d5b079').curva([[.202*v,1.67,.713],[.162*v,1.774,.77],[.195*v,1.896,.757]],[.029,.021,.007],5);
 pau(F,'dbbe85',[.31*v,1.807,.636],[.433*v,1.867,.644],.015);
}
// Cervos de galhada curta, em par entre despedida e reparo.
function cervo(F){
 const pelo='fff2d9',meia='decaad',ponta='645153';
 F.cor(pelo,0,.117).lofa([[.686,.149,.436],[.794,.263,.609],[1.096,.229,.642],[1.19,.178,.47]],8);
 for(const v of D)for(const d of D){
   const x=.154*v,z=.422*d;
   F.cor(pelo).lofa([[.109,.043,.048,x,z],[.342,.065,.069,x,d*.39],[.588,.073,.08,x,d*.445],[.842,.119,.129,x,d*.408]],6,{t1:0});
   F.cor(ponta).lofa([[0,.062,.084,x,z+.018],[.143,.049,.058,x,z]],6);
 }
 F.cor(pelo,0,.13).curva([[0,.892,.418],[0,1.181,.522],[0,1.373,.646],[0,1.469,.719]],[.226,.177,.119,.153],7);
 F.cor(pelo,0,.178).curva([[0,1.478,.612],[0,1.486,.829],[0,1.361,1.061]],[.113,.181,.089],7);
 F.cor(ponta).curva([[0,1.359,1.037],[0,1.357,1.103]],[.081,.044],6);
 F.cor(pelo).curva([[0,1.038,-.511],[0,1.121,-.734],[0,1.245,-.769]],[.081,.111,.015],6);
 for(const v of D){
   chifres(F,v);
   F.cor(meia).curva([[.111*v,1.57,.751],[.272*v,1.612,.723],[.34*v,1.694,.692]],[.053,.063,.007],5);
   F.em(.128*v,1.483,.903,0,v*.518);
   bloco(F,'382631',0,0,0,.052,.057,.064);bloco(F,linho,-v*.012,.014,.033,.014,.017,.012,.71);
   F.sai();
 }
 F.cor('549080').lofa([[1.276,.165,.168,0,.582],[1.334,.158,.16,0,.62]],7);
 pluma(F,0,1.214,.771,.041,.491);
}
function desvio(cen,F,p){
 F.em(p.x,p.y,p.z,0,p.t);
 const n=14,o=Array.from({length:n},(_,j)=>{
   const t=TAU*j/n;
   return [2.917*sin(t),0,1.622*cos(t)];
 });
 for(const [j,A] of o.entries()){
   const B=o[(j+1)%n],P=(u,q)=>[u[0]*q,-1.04,u[2]*q];
   F.cor(j%3?'627951':'6e8057').tri([0,0,0],A,B);
   F.cor(j%2?'466a4e':'517450').quad(P(A,1.392),P(B,1.392),B,A);
 }
 for(let j=0;j<2;j++){
   const x=j?1.004:-1.017,z=j?-.292:.315;
   F.em(x,0,z,0,j?-.714:-1.089,0,j?1.176:.932);
   cervo(F);F.sai();
 }
 for(let i=0;i<9;i++){
   const x=(i-4)*.583;
   nuvem(F,x,.143,-1.37,.561,.419,.564,i%3?folhas[i%3]:flores[1],i,5);
 }
 for(const v of D)nuvem(F,v*2.246,.133,.427,.381,.514,.591,folhas[1],3,5);
 for(let j=0;j<8;j++){
   const x=(j-3.5)*.541,z=1.472-.152*abs(x);
   nuvem(F,x,.003,z,.356,.272,.323,j%3?folhas[1]:flores[1],j,5);
   if(j%3===0)roseta(F,x,.176,z+.036,.431,.196,flores[0]);
 }
 const g=new T.Group();g.applyMatrix4(F.M);cen.g.add(g);
 coatyl(cen,g,.241,3.794,.011,-.854,1.147,2.142);
 F.sai();
}
function nomes(cen,F,p){
 F.em(p.x,p.y,p.z,0,p.t);
 B.MARCOS.x28(cen,F,p);
 const g=new T.Group();g.applyMatrix4(F.M);cen.g.add(g);
 const mov=p.montarMovel(g);
 const x=-1.041*p.lado,z=.909,t=PI+.257*p.lado;
 const lado=-p.lado;
 F.em(x,0,z,0,t);roupa(F,'kohana',0,lado);F.sai();
 const ombro=new T.Vector3(x+cos(t)*.251*lado,1.29,z-sin(t)*.251*lado);
 // A manga, o antebraço e a mão usam o mesmo sistema de coordenadas da
 // alça. Duas hastes de comprimento igual dobram no plano do cotovelo.
 const criar=(f,nome)=>{
   const m=new T.Mesh(f.geo(),cen.materialFundo);m.name=nome;m.castShadow=m.receiveShadow=true;
   g.add(m);return m;
 };
 const A=new Forma(808);
 A.cor('176569').lofa([[-.016,.149],[.204,.164],[.419,.142]],7);
 A.cor('ffdc80',.063).lofa([[.311,.166],[.367,.158]],7);
 const B1=new Forma(817);
 B1.cor('154c54').lofa([[-.062,.121],[.239,.112],[.39,.079]],7);
 B1.cor('f9dfa9').lofa([[.231,.124],[.286,.119]],7);
 const M=new Forma(827);
 M.cor('d5a57c').lofa([[-.077,.086,.086],[.059,.084,.081]],7);
 for(let i=0;i<3;i++)bloco(M,'edbd8e',0,-.044+.039*i,.031,.121,.033,.095);
 const braco=criar(A,'Kohana • manga'),ante=criar(B1,'Kohana • antebraço'),mao=criar(M,'Kohana • mão');
 const cima=new T.Vector3(0,1,0),unir=(m,u,v)=>{
   m.position.copy(u);m.quaternion.setFromUnitVectors(cima,v.clone().sub(u).normalize());
 };
 cen.lanternas={p,g,mov,mao,braco,ante,ombro,corpo:{x,z},sucesso:false,giro:0,separacao:0,
   mover(giro,separacao){
     const o=mov.atualizar(giro,separacao);
     this.giro=giro;this.separacao=separacao;
     const q=o.pega,H=new T.Vector3(q.x,q.y,q.z);
     const w=H.clone().sub(ombro),d=w.length(),meio=H.clone().lerp(ombro,.5);
     const v=w.normalize();
     const queda=new T.Vector3(0,-1,0);queda.addScaledVector(v,-queda.dot(v)).normalize();
     const cotovelo=meio.addScaledVector(queda,sqrt(max(0,.415**2-.25*d*d)));
     unir(braco,ombro,cotovelo);unir(ante,cotovelo,H);
     mao.position.copy(H);mao.rotation.y=o.ang;
     cen.sinais.papel={giro,separacao,pega:q,papel:o.papel,alcance:d};
     return o;
   }
 };
 cen.lanternas.mover(cen.P.andar===2?1:0,0);F.sai();
}
function girar(cen,b){
 const p=cen.lanternas,c=cen.P.corr[5],h=b?.her;
 if(!p||!h)return;
 const d=(h.x-c.ax)*c.dx+(h.z-c.az)*c.dz,l=(h.x-c.ax)*c.dz-(h.z-c.az)*c.dx;
 const distancia=p.p.u-d;
 // Atravessar a quinta ou sexta trave inicia a aproximação. A mão termina
 // o gesto antes que o herói deixe o sétimo vão, mesmo durante esquiva.
 if(!c.pa.fechada&&distancia<13.76&&abs(l)<4.26&&d>c.sa&&p.inicio==null)p.inicio=cen.tempo.value;
 if(p.inicio!=null){
   const giro=max(p.giro,suave(.074,1.286,cen.tempo.value-p.inicio),suave(11.09,3.86,distancia));
   if(giro>p.giro)p.mover(giro,0);
 }
}
// A linha do cortejo foi calçada até a Câmara. Lajes de calcário no
// passeio, pedra menor na cercadura e uma única guia estreita de marfim.
function terreiro(F,p){
 const a=p.w*.5,b=p.d*.5;
 const c=['9c8979','9f8c7a','998678','948475'];
 const via=['af9981','a9947b','a48f7c','a9927c'];
 const cortes=[-b,-9,-5.4,-2.4,0,1.5,3,4.527,6.166,7.639,9.177,9.94,10.042,10.818,11.541,11.643,b];
 for(let i=1;i<cortes.length;i++){
   const z=cortes[i-1],Z=cortes[i],pista=i>12&&i<15;
   const n=pista?19:i<5?12:15;
   for(let j=0;j<n;j++){
     const x=mist(-a,a,j/n),X=mist(-a,a,(j+1)/n);
     const t=(i*3+j+(i*j)%5)%4;
     const cor=i===12||i===15?'e1c69c':j===0||j===n-1?'86756b':(pista?via:c)[t];
     F.cor(cor).quad([x,0,z],[x,0,Z],[X,0,Z],[X,0,z]);
   }
 }
}
// O crisol e o passeio aberto ficam à direita de quem chega do Caminho.
// Três lanças se inclinam do patamar. A guarda retoma o cortejo embaixo.
function assemblarTemplo(cen,F,p){
 const b=cen.P.bacia;
 F.em(p.x,p.y,p.z,0,p.t);
 patamar(cen,F,p);
 B.MARCOS.x28(cen,F,p);
 const g=new T.Group();g.applyMatrix4(F.M);cen.g.add(g);
 const fazer=(f,nome,pai=g)=>{
   const m=new T.Mesh(f.geo(),cen.materialFundo);m.castShadow=m.receiveShadow=true;
   m.name=nome;pai.add(m);return m;
 };
 const lan=new Forma(883);lan.em(-.381,-1.074,-.289);haste(lan,true,false);lan.sai();
 const hastes=[];
 for(const [j,q] of p.vigilia.entries()){
   F.em(q.x,q.y,q.z);roupa(F,'alma',j);F.sai();
   const m=fazer(lan,'Lança da companhia');
   m.position.set(q.x+.381,q.y+1.074,q.z+.289);hastes.push(m);
   cen.sinais.pessoas.push({...q,m:'vigilia',j});
 }
 const fileira=[];
 for(let j=0;j<4;j++){
   const u=new T.Group();g.add(u);
   u.rotation.y=PI/2;
   const f=new Forma(631+j);
   roupa(f,'alma',j,0,true);haste(f,true,j===0);
   const corpo=fazer(f,'Guarda da companhia',u),pes=[];
   for(const v of D){
     const a=new Forma(543);
     bloco(a,'222538',v*.112,.044,0,.177,.088,.321);
     bloco(a,'7afae0',v*.112,.105,-.019,.155,.076,.261,.64);
     a.cor('284b62').curva([[v*.112,.122,-.027],[v*.112,.213,-.043],[v*.112,.336,-.021]],[.085,.097,.109],5);
     pes.push(fazer(a,'Sandália',u));
   }
   fileira.push({u,corpo,pes});
 }
 cen.passos={fileira,hastes};
 cen.partida=t=>{
   const sep=suave(.039,.852,t);
   if(cen.lanternas&&sep!==cen.lanternas.separacao)cen.lanternas.mover(1,sep);
   for(const [j,m] of hastes.entries())m.rotation.x=1.173*suave(.569+j*.071,1.276+j*.071,t);
   for(const [j,{u,corpo,pes}] of fileira.entries()){
     const v=lim((t-.851-j*.083)/3.431,0,1);
     // Cada pé plantado fica parado no piso enquanto o outro o ultrapassa.
     // O pé que ficou plantado completa a última passada depois que o
     // corpo chega ao fim da faixa. Nenhum salto de posição ao parar.
     const n=19,d=.311,fase=(n+1)*v,k=floor(fase),q=fase-k;
     const desloc=min(n,k+q)*d;
     u.position.set(7.694-2.054*j+desloc,0,10.569);
     corpo.position.y=.029*sin(PI*q)**2;
     for(const [i,s] of pes.entries()){
       const movel=k<=n&&i===k%2,ini=lim(k-(movel?1:0),0,n),fim=min(n,k+(movel?1:0));
       s.position.z=d*mist(ini,fim,suave(0,1,q))-desloc;
       s.position.y=movel?.081*sin(PI*q)**2:0;
       s.rotation.x=-s.position.z*1.419;
       s.position.y+=.1605*abs(sin(s.rotation.x));
     }
   }
   cen.sinais.desfecho={t,sep,angulo:hastes[1].rotation.x,x:fileira[0].u.position.x};
 };
 cen.partida(0);
 for(const v of D){
   const x=-5.25+v*6.643;
   F.em(x,0,9.373);lanternim(F,.583);F.sai();
   F.em(v*18.936,0,8.674);lanternim(F,.651);F.sai();
   F.em(v*18.936,0,-5.373);lanternim(F,.651);F.sai();
   for(let i=0;i<5;i++){
     const X=19.627*v,z=-6.298+3.178*i;
     nuvem(F,X,.288,z,1.236,.974,2.272,folhas[i%3],i,6);
     for(let n=0;n<4;n++){
       const a=2.163*n+i;
       const q=.548+.142*sin(a*3.221);
       nuvem(F,X+.645*sin(a),.792+.167*sin(a*1.16),z+cos(a)*1.21,q,q*.91,q*1.63,n===1?folhas[0]:flores[(i+n)%3],i+n,6);
     }
   }
   for(let i=0;i<7;i++){
     const d=mist(p.lig+.768,20.534,i/6),x=d*v,z=12.569-.217*sin(i*2.16);
     F.cor(['8f806c','6b655f','948370'][i%3]).lofa([[-5.433,1.529,1.428,x,z+.39],[.147,1.098,1.166,x,z+.39],[.393+.091*cos(i*1.772),.929,.836,x,z+.39]],6,{t0:0});
     nuvem(F,x,.284,z,1.16,.836,1.091,folhas[i%3],i,6);
     nuvem(F,x+v*.429,.671,z+.061,.74,.608,.673,i%3===0?folhas[2]:flores[(i+2)%3],i+1,6);
     if(i%2===1)roseta(F,x-.361,.811,z-.243,i*1.33,.359,flores[0]);
   }
   for(let i=0;i<2;i++){
     const x=v*(p.lig+.146+.15*i),z=13.204+1.356*i;
     F.cor('766b63').lofa([[-3.237,.873,.944,x,z],[.038,.673,.841,x,z],[.292,.647,.695,x,z]],6);
     nuvem(F,x,.229,z,.918,.712,1.047,folhas[(i+2)%3],i,6);
     nuvem(F,x-v*.288,.486,z,.634,.491,.719,i?flores[0]:folhas[2],i+1,6);
   }
 }
 // Uma única linha de sal recua nos cantos e acompanha o terreiro.
 for(const x of [-16.962,16.962]){
   bloco(F,sal,x,.003,7,.052,.011,4.982,.073);
   bloco(F,sal,x*.912,.003,9.479,3.034,.011,.053,.072);
 }
 F.sai();
 const l=b.lago;
 F.em(l.x,l.y,l.z,0,l.t);
 F.cor('bcd9cf',0,.168).lofa([[-4.7,12.09,8.11],[0,12.06,8.09]],31);
 for(let i=0;i<26;i++){
   const v=i*2.393,r=4.282+3.24*cos(i*1.631),x=sin(v)*r,z=cos(v)*r*.66;
   F.cor('457962').lofa([[-.038,.448,.413,x,z],[.024+.003*i,.447,.413,x,z]],7);
   if(i%3!==1)roseta(F,x,.052+.003*i,z,v,.427,flores[1]);
 }
 for(let i=0;i<38;i++){
   const t=i*TAU/38,r=1+.059*sin(t*3)+.042*cos(9*t);
   const x=sin(t)*11.91*r,z=cos(t)*7.64*r,h=1.21+.456*cos(t*9);
   F.em(x,0,z,0,t);
   F.cor(['73705f','5d5f60','786e62'][i%3]).lofa([[-3.042,1.771,1.496],[.386,1.263,1.329],[h,.776,.879]],6);
   if(i%3!==0)nuvem(F,.059,h,-.201,1.219,.69,.974,folhas[i%3],i,6);
   if(i%3===1)nuvem(F,.014,h+.218,.231,.866,.672,.691,flores[i%3],i,6);
   F.sai();
 }
 F.sai();
}
function corredor(cen,c,i){
  const a=cen.P.andar,w=c.meia+.074,sa=cen.P.salas[c.a],sb=cen.P.salas[c.b];
  const {F,K}=cen.salas[c.a],t=yaw(c);
  const lado=(s,l,dir)=>{
    let q=1e4;
    const [x,z]=centro(c,dir>0?0:c.L,l);
    for(const f of s.f.pl){
      const k=(f.nx*c.dx+f.nz*c.dz)*dir;
      if(k>.0001)q=min(q,(f.d-f.nx*x-f.nz*z)/k);
    }
    return dir>0?q:c.L-q;
  };
  const pontos=[-w,w];
  for(const s of [sa,sb])for(const [x,z] of s.f.pts){
    const l=(x-c.ax)*c.dz-(z-c.az)*c.dx;
    if(abs(l)<w-.001)pontos.push(l);
  }
  pontos.sort((a,b)=>a-b);
  const faixas=l=>{
    const p=lado(sa,l,1),q=lado(sb,l,-1);
    const m=max(p,c.sa+1.2),n=min(q,c.sb-1.2);
    return [[p,c.ya],[m,c.ya],[n,c.yb],[q,c.yb]].map(([u,y])=>{
      const [x,z]=centro(c,u,l);return [x,y,z];
    });
  };
  K.cor(estradas[a],t);K.o=12+[5,1,7][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('2e2438').quad(...[A,D,C,B].map(porBaixo));
    }
  }

// O piso de cada passagem encontra as quinas de ambas as margens.
  const pt=(x,u,h=0)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z]};

const ini=max(c.sa+.07,lado(sa,-w,1),lado(sa,w,1))+.393,fim=min(c.sb-.07,lado(sb,-w,-1),lado(sb,w,-1))-.393;
  via(cen,c,i,F,pt,w,ini,fim,lado);
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
function via(cen,c,i,F,pt,w,ini,fim,lado){
 const P=cen.P,a=P.andar,t=yaw(c);
 const lotes=cen.lotes.filter(p=>p.i===i);
 for(const v of D){
   const inicio=lado(P.salas[c.a],v*w,1),final=lado(P.salas[c.b],v*w,-1);
   const cortes=[inicio,lim(c.sa+1.2,inicio,final),lim(c.sb-1.2,inicio,final),final];
   for(let j=1;j<cortes.length;j++){
     const u=cortes[j-1],q=cortes[j],x=v*w;
     const face=[pt(x,u,-8),pt(x,q,-8),pt(x,q),pt(x,u)];
     F.cor('665c59').quad(...(v>0?face.reverse():face));
   }
   const vazios=[];
   for(const p of lotes){
      if(p.k==='torii'||p.k==='nomes'||p.k==='cervo')continue;
      if(p.v!==v)continue;
      const d=p.k==='recado'?2.503:1.45;
      vazios.push([p.u-d,p.u+d]);
   }
   const intervalos=[];
   let l=ini;
   for(const [e,h] of vazios.sort((a,b)=>a[0]-b[0])){
      if(e>l)intervalos.push([l,e]);
      l=max(l,h);
   }
   if(l<fim)intervalos.push([l,fim]);
   for(const [u,q] of intervalos){
     if(q-u<.677)continue;
     const n=max(1,round((q-u)/4.78)),x=(w+.129)*v;
     let ultimo;
     for(let j=0;j<=n;j++){
       const d=mist(u+.19,q-.19,j/n),h=(a===1&&lotes.length)?.392:.85;
       const acesa=h>.516&&(j===0&&u===ini||j===n&&q===fim);
       F.em(...pt(x,d),0,t);
       bloco(F,cedro,0,(h-1.134)/2,0,.241,h+1.134,.212);
       bloco(F,ouro,0,h-.289,0,.258,.115,.229);
       bloco(F,telha,0,h,0,.292,.152,.263);
       if(acesa){
          F.em(0,h+.369,0);
          chochin(F,.226);F.sai();
       }
       F.sai();
       if(j){
         const A=pt(x,ultimo,h-.096),B=pt(x,d,h-.096);
         cabo(F,A,B,.144,.038,linho);
         const k=(ultimo+d)/2;
         if(h>.561){
           F.em((A[0]+B[0])/2,(A[1]+B[1])/2-.144,(A[2]+B[2])/2,0,t);
           F.cor(linho).chapa([[-.069,.033],[.044,.049],[.083,-.376],[.009,-.456],[-.061,-.213]],.023);F.sai();
         }
       }
       ultimo=d;
     }
   }
 }
 for(const p of lotes){
   if(p.k==='torii')sete(cen,F,p);
   else if(p.k==='nomes')nomes(cen,F,p);
   else if(p.k==='cervo')desvio(cen,F,p);
   else instalacao(cen,F,p);
 }
}
function entornos(cen,s,F,b){
 const a=cen.P.andar;
 const pts=s.f.pts;
 for(const [j,[x,z]] of pts.entries()){
   const [u,v]=pts[(j+1)%pts.length],t=s.y;
   const face=[[x,t,z],[u,t,v],[u,t-8,v],[x,t-8,z]];
   F.cor('566455').quad(...((v-z)*(x-s.cx)-(u-x)*(z-s.cz)<0?face:face.reverse()));
 }
 for(const p of b.pain){
   const pal=cen.P.bacia.templo;
   if(pal&&s.id===pal.id&&cos(p.rumo-pal.t)<-.14)continue;
   F.em(p.x,s.y,p.z,0,p.t);
   let m=0;
   function margem(e,h){
     const w=h-e;
     if(w<.102)return;
     const n=max(1,round(w/2.681)),q=w/n;
     for(let i=0;i<n;i++){
       const j=s.id*23+p.i*11+i;
       const x=e+q*(i+.5);
       const H=.217+.096*sin(3.23*j);
       bloco(F,['888675','6d7269','999382'][j%3],x,H*.5-.368,.294,q-.014,H+.73,.59);
       if(q>1.264&&j%3===1){
         F.em(x,0,.425,0,j*2.125);
         const cor=j%5===0?flores[(i+2)%3]:folhas[j%3];
         nuvem(F,0,.212,0,.641,.544,.492,cor,j,5);
         F.sai();
       }
     }
     if(w>5.641&&m++===0&&p.i%2===0&&a!==1){
       for(const d of D){
         F.em((e+h)/2+d*(w*.5-.458),0,.384);
         bloco(F,cedro,0,.463,0,.179,1.136,.187);
         bloco(F,palha,0,1.031,0,.239,.117,.252);F.sai();
       }
       cabo(F,[e+.458,.937,.384],[h-.458,.937,.384],.281,.038,linho);
     }
   }
   if(p.saida){margem(-p.w*.5,p.saida.esq);margem(p.saida.dir,p.w*.5);}
   else margem(-p.w*.5,p.w*.5);
   F.sai();
 }
 if(b.porta)instalacao(cen,F,b.porta);
}
// A pedra de lavagem não é uma fonte de cura. A bacia maior, sem jatos,
// serve ao Limiar. Os recintos de descanso mantêm a fonte ativa do jogo.
function bacia(F,r,j){
 F.cor('6a726d').lofa([[-.134,r*.978],[.184,r],[.294,r*.972]],16);
 F.cor(cal).lofa([[.238,r*.957],[.419,r*.982],[.478,r*.937],[.471,r*.819],[.284,r*.802]],16,{t0:0,t1:0});
 F.cor('699b96',.283,.219).lofa([[.281,r*.823],[.382,r*.813]],16);
 for(let i=0;i<7;i++){
   const t=i*2.41,w=(i%2?.63:.336)*r;
   F.em(w*sin(t),.383,w*cos(t));
   F.cor('478263').lofa([[-.014,.266],[.022,.28]],6);
   if(i%2===0)roseta(F,0,.039,0,t,.189,flores[1]);
   F.sai();
 }
 const x=-.659*r;
 for(const u of D){
   bloco(F,cedro,x,.529,u*.446,.153,1.091,.139);
   bloco(F,madeira,x,.864,u*.446,.193,.113,.183);
   for(const l of D)bloco(F,cedro,x+l*.314,.664,u*.446,.226,.897,.202);
 }
 pau(F,'a49661',[x-.514,.996,0],[x+.721,.854,0],.115);
 pau(F,'c6ede0',[x+.702,.842,0],[x+.702,.378,0],.035,4,.228);
 for(const v of D)pau(F,madeira,[x+v*.103,.882,-.49],[x+v*.103,.882,.494],.069);
}
function objeto(F,p,j,a){
 const r=p.t==='arvore'?.5:p.r;
 if(p.t==='arvore'){arvore(F,0,j,j%4!==2);return;}
 if(p.t==='lago'){bacia(F,r,j);return;}
 if(p.luz){
   const h=p.luzY,u=min(.312,r*.683);
   F.cor(sombra).lofa([[-.117,r*.91],[.13,r],[.229,r*.714]],8);
   F.cor(cedro).lofa([[.18,r*.42],[h-u,r*.256]],7);
   F.cor(ouro,.236).lofa([[.341,r*.476],[.431,r*.433]],7);
   F.em(0,h,0);chochin(F,u,true);F.sai();
   F.cor('315058').lofa([[h+u*1.24,r*.93],[h+u*1.57,r*.931],[h+u*1.97,r*.177]],8);
 }else if(p.t==='coluna'){
   // Uma estela guarda a folha dobrada de cada uma das sete promessas.
   F.cor('586462').lofa([[-.158,r],[.249,r],[.312,.768*r],[1.221,.562*r],[1.316,.472*r]],8);
   F.cor(cal).lofa([[1.199,.674*r],[1.328,.702*r],[1.536,.193*r]],8);
   F.cor('a56649').lofa([[.727,.691*r],[.864,.667*r]],8);
   pluma(F,0,.873,.697*r,.337,1.154);
 }else if(p.t==='biombo'||p.t==='suporte'||p.t==='viga'){
   F.cor('696a66').lofa([[-.156,r],[.106,r],[.258,r*.92]],8);
   const h=p.t==='viga'?1.41:p.t==='biombo'?1.728:1.329;
   for(const v of D){
     const x=.668*r*v;
     bloco(F,cedro,x,h*.5,0,.124,h,.151);
     bloco(F,ouro,x,h-.087,0,.153,.11,.173,.084);
   }
   bloco(F,madeira,0,h-.198,0,r*1.74,.134,.159);
   if(p.t==='biombo'){
     bloco(F,'2e6565',0,h-.671,0,r*1.22,.871,.036);
     for(let i=0;i<3;i++)pluma(F,(i-1)*.291,h-.694,.052,.176*i,1.337);
     bloco(F,'b5b690',0,h-1.046,0,r*1.229,.055,.072);
   }else for(let i=0;i<4;i++){
     const x=(i-1.5)*.232*r,z=.102*sin(i),u=.686+.062*cos(i*i+j);
     pau(F,ouro,[x,h-.196,.046],[x,h-u,z],.016);
     F.em(x,h-u,z,0,.231*cos(i*1.328));
     bloco(F,i%2?linho:palha,0,-.138,0,.164,.382,.039,.041);
     bloco(F,cereja,0,-.218,.019,.046,.088,.036,.019);
     F.sai();
   }
 }else{
   F.cor('62665f').lofa([[-.156,r*.949],[.116,r],[.237,r*.837]],7);
   F.cor(['8f9284','9a928a','807d75'][j%3]).lofa([[.211,.81*r,.779*r],[.491,.688*r,.622*r],[.621+.459*sin(.812*j)**2,.426*r,.455*r,.179*r]],7);
   if(j%3===0){
     F.cor(linho).lofa([[.382,.762*r,.738*r],[.467,.735*r,.688*r]],7);
     pluma(F,0,.641,.581*r,.239,.631);
   }
 }
}
function sala(cen,{s,F,K}){
 const P=cen.P,a=P.andar;
 L.esplanada(cen,s,K,pisos[a],5,estradas[a],pisos[a],5);
 entornos(cen,s,F,P.bacia.salas[s.id]);
 if(P.bacia.templo?.id===s.id){
   assemblarTemplo(cen,F,P.bacia.templo);
   nomes(cen,F,P.bacia.nomes);
 }
 if(!s.id){
   const p=s.aoi;
   F.em(p.x,p.y,p.z,0,p.eixo);
   F.cor('5c615b').lofa([[-.174,.788],[.164,.8],[.577,.623],[.73,.761]],8);
   bloco(F,cal,0,.764,0,1.23,.142,.867);
   for(let i=0;i<3;i++){
     F.em(.301*i-.301,.859,0,-PI/2,0,.197*i);pluma(F,0,0,0,0,1.279);F.sai();
   }
   F.sai();
 }else L.mobiliar(cen,s,F);
 if(s.saida)saida(cen,s,0x87ffe7);
 for(const [j,p] of s.props.entries()){
   if(p.solto)continue;
   const k=F.p.length;
   F.em(p.x,p.y,p.z,0,p.rot);
   objeto(F,p,j+3*s.id,a);
   if(p.t!=='arvore')caber(F,p,k);
   F.sai();
 }
}
// O emissor de X28 já possui o modo de pétalas marfim e vagalumes.
// Mesmo na sala ainda sob bruma, a flor de Shi-no-mori continua clara.
if(B.TOM?.x28){
 const entrar=B.TOM.x28.entra;
 B.TOM.x28.entra=function(p,P){
   entrar?.call(this,p,P);
   p.ef.uAr.uTipo.value=3;
 };
}
B.CENARIOS.x28=class ShiNoMori extends B.CENARIOS.x28{
 static agrupar(P){agrupar(P)}
 constructor(P){
   super(P);
   this.lotes=P.bacia.lotes;this.nivel=P.bacia.nivel;this.sinais={pessoas:[]};
   ambiente(this);
 }
 sala(q){sala(this,q)}
 ponte(c,i){corredor(this,c,i)}
 atualiza(dt,b){
   super.atualiza(dt,b);
   if(this.P.andar===1)girar(this,b);
   if(this.P.andar===2&&this.partida&&b){
     const s=this.P.salas.at(-1);
     if(this.fimDoRito==null&&(s.ofi?.est==='cai'||b.fim==='vitoria'||s.fimT>0||s.estado==='livre'))
       this.fimDoRito=this.tempo.value;
     if(this.fimDoRito!=null)this.partida(this.tempo.value-this.fimDoRito);
   }
 }
 fundo(){
   const a=this.P.andar;
   for(const q of this.salas)textura(q,a);
   this.mar.visible=false;
   const F=new Forma(this.P.semente+362);
   F.va=.074;
   jardim(this,F);
   this.serra=L.ancora(this,F);
   this.serra.name=['Limiar Plumado','Bosque das Pétalas Marfim','Templo Velado'][a];
   this.serra.castShadow=false;
 }
 fora(){
   for(const m of this.renques||[]){m.dispose();m.geometry.dispose();}
   super.fora();
 }
};
})(window.BT,window.THREE);
