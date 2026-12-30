// Floresta Eterna • https://bonfiretales.com.br/mundo/regioes/floresta-eterna/
// Orla Verde, Sîrhael e Solaelin. A rota da patrulha e os desvios do Velino são do jogo.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,{bloco,pau,aro,centro,cota,yaw,ancora,caber,saida}=B.KITLOCAL;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI}=Math,TAU=2*PI,D=[-1,1];
const grad=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const tons=[
  {via:'aa7951',musgo:'86ae47',sombra:'245737',pedra:'72676b',agua:'17968a'},
  {via:'90846b',musgo:'54985e',sombra:'154f4d',pedra:'566a72',agua:'138fa0'},
  {via:'97705c',musgo:'9c6537',sombra:'492c48',pedra:'756071',agua:'493e76'}
];
function montarLotes(P){
  const lotes=[],c=P.corr[0],a=P.andar;
  const ponto=(s,k,r,b,L,h=0)=>{
    const x=s.cx+sin(b)*L,z=s.cz+cos(b)*L;
    if(P.formas.some(f=>geo.sd(f,x,z)<r+3.55)||lotes.some(p=>hypot(p.x-x,p.z-z)<p.r+r+3.11))return false;
    const p={x,z,t:b+PI,y:s.y+h,r,h:.6,k,id:s.id};
    lotes.push(p);return p;
  };
  function servir(s,k,r,orientacao,angulos,h){
    for(const u of [5.16,9.39,13.17,18.62,24.9,34.16])for(const ang of angulos){
      if(ponto(s,k,r,orientacao+ang*PI/180,s.R+r+u,h))return;
    }
    for(let i=0;i<24;i++)if(ponto(s,k,r,orientacao+i*TAU/24,s.R+r+8,h))return;
  }
  if(a===0)servir(P.salas[0],'oratorio',7.8,yaw(c),[-29,-33,-38,-43,31,35,41,48,-57],.57);
  if(a===1)servir(P.salas[0],'prensa',6.7,yaw(c),[28,33,38,43,-31,-35,-41,-48,57],.312);
  if(a===2){
    const s=P.salas[4],t=yaw(P.corr.at(-1));
    servir(s,'arvalor',14.2,t,[0,7,-8,14,-14,21,-22],-.84);
    servir(s,'colheita',3.8,t,[41,45,52,-42,-48,58,69,78,-70],.21);
  }
  return lotes;
}

// A planta sorteia quantidade, tipo e recompensa. Os barris e jarros só ganham
// o obstáculo na posição definitiva, em terra firme e de frente para a trilha.
function agrupar(P){
  const m=Object.create(Mata.prototype);
  m.cursos(P,montarLotes(P));
  for(const s of P.salas){
    if(!s.quebra.length&&s.tipo!=='entrada')continue;
    const lotes=[],fixos=s.props.filter(o=>!o.solto);
    const vias=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    const capela=m.lotes.find(p=>p.id===s.id&&p.k==='oratorio');
    const noEixo=(x,z,r=.45)=>capela&&(x-s.cx)*sin(capela.t)+(z-s.cz)*cos(capela.t)<0&&
      abs((x-s.cx)*cos(capela.t)-(z-s.cz)*sin(capela.t))<max(2.063,r+1.58);
    if(!P.andar&&!s.id)for(const p of fixos){
      if(noEixo(p.x,p.z,p.t==='arvore'?.5:p.r)){
        const luz=p.luz&&P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        buscar:for(const d of [max(p.r+1.831,2.42),3.18,4.051,5.03,6.116,7.27,8.32])for(const v of [1,-1])for(const r of [.61,.517,.723,.412,.321,.26]){
          const x=s.cx+v*d*cos(capela.t)-r*s.R*sin(capela.t),z=s.cz-v*d*sin(capela.t)-r*s.R*cos(capela.t);
          const c=vias[0];
          if(geo.sd(s.f,x,z)>-max(1.36,p.r+.26)||abs((x-s.cx)*c.dz-(z-s.cz)*c.dx)<c.meia+1.427||
            fixos.some(o=>o!==p&&hypot(x-o.x,z-o.z)<p.r+o.r+.526))continue;
          p.x=x;p.z=z;
          if(luz)Object.assign(luz,{x,z});
          break buscar;
        }
      }
      P.obstaculo(p.x,p.z,p.t==='arvore'?.5:p.r,{t:p.t});
    }
    if(s.tipo==='entrada'){
      // O marco do Limiar estava bem à frente dos calcanhares. Põe a
      // pedra de canto no lado livre da vereda, junto à grama ou ao vau.
      const c=vias[0],alvo=yaw(c);
      let nota=-1e5,ponto;
      for(const r of [.68,.57,.754])for(let i=0;i<80;i++){
        const t=alvo+i*TAU/80,b=sin(t),v=cos(t),L=s.R*r;
        if(abs(sin(t-alvo))*L<c.meia+1.47)continue;
        const x=s.cx+L*b,z=s.cz+L*v;
        if(noEixo(x,z,.8)||geo.sd(s.f,x,z)>-1.61||fixos.some(o=>hypot(o.x-x,o.z-z)<o.r+1.29))continue;
        if(s.bocas.some(o=>hypot(o.x-x,o.z-z)<1.44))continue;
        const peso=.071*L+.64*cos(t-alvo)-.166*abs(m.rio(x,z).d-1.96);
        if(peso>nota){nota=peso;ponto={x,z,y:s.y,b,v};}
      }
      if(ponto){
        const {x,z,y,b,v}=ponto;
        Object.assign(s.aoi,{x,y,z});s.fx=b;s.fz=v;
      }
      P.obstaculo(s.aoi.x,s.aoi.z,.8,{t:'aoi'});
    }
    const frente=m.assentos.find(p=>p.id===s.id);
    const ang=frente?frente.t+PI:atan2(s.fx,s.fz)+(s.id%2?1.19:-1.24);
    const candidatos=[];
    for(let j=0;j<128;j++){
      const t=ang+j*TAU/128,u=sin(t),v=cos(t);
      let L=1e4;
      for(const p of s.f.pl){
        const n=p.nx*u+p.nz*v;
        if(n>.0001)L=min(L,(p.d-s.cx*p.nx-s.cz*p.nz)/n);
      }
      for(const d of [1.33,2.57,3.84,5.1]){
        const x=s.cx+(L-d)*u,z=s.cz+(L-d)*v;
        const rio=m.rio(x,z).d;
        if(noEixo(x,z)||rio<-.49||d>=L*.495)continue;
        if(s.aoi&&hypot(x-s.aoi.x,z-s.aoi.z)<3.48)continue;
        if(s.plat.some(o=>geo.sd(o.f,x,z)<o.rampa+.81))continue;
        if(fixos.some(o=>hypot(o.x-x,o.z-z)<o.r+.741))continue;
        if(s.tipo!=='santuario'&&s.bocas.some(o=>hypot(o.x-x,o.z-z)<1.26))continue;
        if(hypot(P.inicio.x-x,P.inicio.z-z)<2.5)continue;
        if(vias.some(c=>((c.a===s.id?1:-1)*(c.dx*u+c.dz*v)>0)&&
          abs((x-s.cx)*c.dz-(z-s.cz)*c.dx)<c.meia+1.43))continue;
        const cx=x-u*1.354,cz=z-v*1.354;
        if(fixos.some(o=>hypot(o.x-cx,o.z-cz)<o.r+.704))continue;
        const base=min(3.22,rio)*.627+cos(t-ang)*2.03-d*.355;
        candidatos.push({x,z,t,cx,cz,base,rio,d});
      }
    }
    const custo=(q,alvo)=>{
      let custo=q.base;
      if(alvo)custo-=hypot(q.x-alvo.x,q.z-alvo.z)*1.229;
      if(capela&&alvo&&q.d!==alvo.d)custo+=1.57;
      if(capela&&!alvo&&lotes.some(o=>hypot(o.x-q.x,o.z-q.z)<4.311))custo-=18;
      if(q.rio<1.92)custo-=83+11*(1.92-q.rio);
      for(const b of lotes){
        if(hypot(q.x-b.x,q.z-b.z)<1.157||hypot(q.cx-b.x,q.cz-b.z)<1.061||
           hypot(q.x-b.cx,q.z-b.cz)<1.061)return -1e6;
      }
      return custo;
    };
    let alvo;
    for(const [j,p] of s.quebra.entries()){
      if(capela?j%3===0:j===4||j===7)alvo=null;
      let q,pontos=-1e6;
      for(const it of candidatos){
        const w=custo(it,alvo);
        if(w>pontos){q=it;pontos=w;}
      }
      if(!q)break;
      lotes.push(q);alvo=alvo||q;
    }
    if(lotes.length===s.quebra.length)for(const [i,p] of s.quebra.entries()){
      const q=lotes[i];
      Object.assign(p,{x:q.x,z:q.z,y:s.y,setor:'carga',eixo:q.t+PI});
    }
    for(const p of s.quebra)p.ob=P.obstaculo(p.x,p.z,p.r,{t:'quebra'});
  }
  B.reservarPassos(P,(s,o,x,z)=>{
    if(o.t==='quebra'&&m.rio(x,z).d<(s.tipo==='santuario'||s.tipo==='tesouro'?.25:1.04))return false;
    const capela=m.lotes.find(p=>p.id===s.id&&p.k==='oratorio');
    return !capela||(x-s.cx)*sin(capela.t)+(z-s.cz)*cos(capela.t)>=0||
      abs((x-s.cx)*cos(capela.t)-(z-s.cz)*sin(capela.t))>max(2.07,o.r+1.58);
  });
}

// Cada leito é medido no plano da planta. A tangente da curva conduz o
// brilho da correnteza, as ondulações nos seixos e a espuma junto às raízes.
class Mata {
  cursos(P,lotes){
    this.P=P;this.a=P.andar;this.lotes=lotes;this.rios=[];this.travessias=[];
    this.postos=[];
    this.assentos=lotes.slice();
    for(const s of P.salas){
      if(s.tipo!=='guarnicao')continue;
      const r=4.31,c=P.corr.find(c=>c.b===s.id);
      const alfa=atan2(s.fx,s.fz),sinal=sin(yaw(c)-alfa)>0?1:-1;
      let melhor=-99,escolha;
      for(const delta of [.427,-.446,.592,-.619,.747,-.831,1.06,-1.18,.37,-.327,0,.184,-.215,1.51,-1.76,2.42,-2.37]){
        const t=alfa+delta*sinal,x=s.cx+(s.R+8.21)*sin(t),z=s.cz+(s.R+8.21)*cos(t);
        if(P.formas.some(f=>geo.sd(f,x,z)<r+3.34)||this.assentos.some(p=>hypot(p.x-x,p.z-z)<p.r+r+3.3))continue;
        const p={k:'ronda',id:s.id,x,y:s.y+(this.a===2?.773:.392),z,r,t:t+PI,h:.62,modelo:this.postos.length};
        const w=t-yaw(c),U=atan2(sin(w),cos(w)+.862);
        const lado=alfa-yaw(c);
        const V=atan2(sin(lado),cos(lado)+2.18);
        const bloqueio=s.props.some(o=>o.t==='lago'&&abs((o.x-s.cx)*cos(t)-(o.z-s.cz)*sin(t))<o.r+2.5);
        const peso=-.768*abs(delta)-4.11*abs(abs(U)-.346)+1.86*min(.263,abs(U-V))
          -(abs(delta)<.24?.69:0)-(bloqueio?.46:0)-max(0,abs(U)-.473)*5.81;
        if(peso>melhor){melhor=peso;escolha=p;}
      }
      if(escolha){this.postos.push(escolha);this.assentos.push(escolha);}
    }
    const c=P.corr[0],m=(c.sa+c.sb)*.5,[x,z]=centro(c,m);
    const rego=(x,z,t,r,fase,A=3.4)=>{
      this.rios.push({x,z,u:sin(t),v:cos(t),r,fase,A});
    };
    const t=yaw(c),a=P.andar;
    if(a===0){
      rego(x,z,t+1.31,2.65,.2,3.12);
      this.travessias.push({c,t:m,l:6.21,raiz:true});
    }else if(a===1){
      const s=P.salas[1],v=P.salas[3];
      rego(x,z,t+1.31,4.31,.13,3.67);
      const w=centro(c,9,-5.88);
      rego(w[0],w[1],t+.145,2.79,.5,4.31);
      rego(s.cx,s.cz,t-1.18,2.72,1.31,2.65);
      rego(v.cx,v.cz,t+.83,2.26,2.7,3.44);
      const d=P.corr.find(q=>q.b===4),p=(d.sa+d.sb)*.5,[u,h]=centro(d,p);
      rego(u,h,yaw(d)+1.82,3.15,.24,2.25);
      this.travessias.push({c:d,t:p,l:6.75,raiz:false});
    }else{
      const q=P.corr[2],p=(q.sa+q.sb)*.53,[u,h]=centro(q,p);
      rego(u,h,yaw(q)+1.79,2.43,1.32,2.47);
    }
    // O leito contorna as raízes e edificações numa curva contínua. O centro
    // da curva e a direção do reflexo usam a mesma deformação suave.
    for(const p of this.rios){
      const q=lotes.find(v=>v.k==='prensa');
      if(!q)continue;
      const u=q.x-p.x,v=q.z-p.z,h=u*p.u+v*p.v;
      const l=u*p.v-v*p.u-p.A*(sin(.088*h+p.fase)+.225*sin(.201*h+p.fase*.53));
      const d=q.r+5.24+1.26*p.r-abs(l);
      if(d>0)p.curva={centro:h,delta:(l<0?1:-1)*d};
    }
  }
  constructor(P,lotes){
    this.cursos(P,lotes);
    // Em Solaelin resta só uma nascente junto ao Abrigo. A seleção dos
    // jarros evita o talvegue inteiro, inclusive os trechos secos acima dela.
    if(P.andar===2)this.rios[0].olho=9.27;
    this.relevo();
  }
  rio(x,z){
    let d=1e5,u=0,v=0;
    for(const p of this.rios){
      const dx=x-p.x,dz=z-p.z,t=dx*p.u+dz*p.v;
      const k=t*.088+p.fase,j=t*.201+p.fase*.53;
      const f=p.curva,e=f?lim((t-f.centro)*.041, -1,1):0;
      const desvio=f?f.delta*(1-e*e)**2:0;
      const w=dx*p.v-dz*p.u-p.A*(sin(k)+.225*sin(j))-desvio;
      const r=p.r*(1+.14*cos(.216*t+p.fase)+.12*sin(.334*t-p.fase));
      const h=p.olho?hypot(w,max(abs(t)-p.olho,0))-r:abs(w)-r;
      if(h<d){
        d=h;
        const b=p.A*(.088*cos(k)+.045225*cos(j))-(f?.delta||0)*.164*e*(1-e*e),l=sqrt(1+b*b);
        u=(p.u+p.v*b)/l;v=(p.v-p.u*b)/l;
      }
    }
    return {d,u,v};
  }
  margem(x,z){
    let m=1e5;
    for(const f of this.P.formas)m=min(m,geo.sd(f,x,z));
    return m;
  }
  amostra(x,z){
    const P=this.P;
    let d=1e4,y=0,clareira=100,pedra=100,vereda=100,acesso=0;
    let soma=0,peso=0,carga=9;
    for(const s of P.salas){
      const v=geo.sd(s.f,x,z);
      if(v<d){d=v;y=s.y;}
      const u=1/(4+max(v,0)**2);
      soma+=u*s.y;peso+=u;
      const l=hypot(s.cx-x,s.cz-z);
      clareira=min(clareira,l-s.R*(s.tipo==='arena'?.83:s.tipo==='santuario'?.57:s.id?.59:.4));
      if(l<s.R+5){
        for(const o of s.plat)pedra=min(pedra,geo.sd(o.f,x,z)-o.rampa);
        if(s.aoi)pedra=min(pedra,hypot(s.aoi.x-x,s.aoi.z-z)-(s.aoi.fonte?1.97:1.03));
        for(const p of s.quebra)carga=min(carga,hypot(x-p.x,z-p.z));
        pedra=min(pedra,carga-.69);
      }
    }
    for(const c of P.corr){
      const u=x-c.ax,v=z-c.az,t=u*c.dx+v*c.dz,l=u*c.dz-v*c.dx;
      const h=max(-t,t-c.L,abs(l)-c.meia);
      vereda=min(vereda,max(-t,t-c.L,abs(l+.54*sin(t*.27)+.24*cos(t*.71))-2.17));
      if(h<d&&t>c.sa-1.31&&t<c.sb+1.31){d=h;y=cota(c,t);}
    }
    for(const p of this.assentos){
      const u=x-p.x,v=z-p.z,b=sin(p.t),q=cos(p.t),r=hypot(u,v);
      if(r>p.r+18.21)continue;
      const t=u*b+v*q,l=u*q-v*b;
      const caminho=p.k==='arvalor'?99:max(-t,t-p.r-9.51,abs(l)-(p.k==='ronda'?.866:1.47));
      vereda=min(vereda,caminho);
      const j=1-grad(p.r+1.06,p.r+6.32,r);
      acesso=max(acesso,j);
      pedra=min(pedra,r-p.r-1.14,p.k==='ronda'?99:caminho);
    }
    const onda=sin(.093*x+.041*z)+.77*cos(.114*z-.05*x)+.43*sin(.176*x-.245*z);
    const ru=cos(.61*x+.31*z)*.19+.127*sin(.81*z-.48*x);
    const crista=grad(6,36,d)*(4.626+1.86*onda)+grad(26,70,d)*(7.54+3.95*cos(.045*x-.072*z));
    const fora=grad(1.21,4.41,d);
    let h=mist(y,soma/peso,grad(.85,8.06,d));
    h+=fora*(.69+.472*onda+ru)+crista;
    let leito=0;
    for(const p of this.travessias){
      const c=p.c,u=x-c.ax,v=z-c.az;
      const t=abs(u*c.dx+v*c.dz-p.t),l=abs(u*c.dz-v*c.dx);
      leito=max(leito,(1-grad(p.l-2.05,p.l-.782,t))*(1-grad(c.meia+.48,c.meia+2.91,l)));
    }

    const rio=this.rio(x,z),afast=max(rio.d,1.12-pedra);
    const longe=grad(8,36,d);
    const corte=1-grad(-.47,1.91+3.244*longe,afast);
    const agua=mist(y,soma/peso,grad(1.07,5.87,d))-.29*fora+.068-.454*leito+longe*(.276*crista+.244*onda);
    h=mist(h,agua-(.068+min(.26+ru*.23,.105*abs(afast)+.065)*fora+.295*leito),corte);
    h-=leito*.135*(1-corte);
    if(acesso>.001){
      for(const p of this.assentos){
        const r=hypot(x-p.x,z-p.z);
        if(r<p.r+6.32)h=mist(h,p.y,(1-grad(p.r+1.59,p.r+6.32,r))*grad(.49,1.96,d));
      }
    }
    const profundidade=max(-.094,min((.24-afast)*.139,agua-h));
    return [h,vereda,clareira,afast,d,profundidade,rio.u,rio.v,agua,carga];
  }
  relevo(){
    const limites=this.P.salas.concat(this.assentos.map(p=>({cx:p.x,cz:p.z,R:p.r})));
    const eixo=val=>{
      const A=min(...limites.map(s=>s[val]-s.R)),B=max(...limites.map(s=>s[val]+s.R));
      const v=[];
      for(let a=floor(A)-6;a<=B+7;a+=1.126)v.push(a);
      for(let j=0;j<15;j++){
        const k=1.38+.509*j;
        v.unshift(v[0]-k);v.push(v.at(-1)+k);
      }
      return v;
    };
    const X=this.X=eixo('cx'),Z=this.Z=eixo('cz'),w=X.length;
    const H=this.H=[],W=this.W=[],N=this.N=[],pos=[],via=[],flux=[],ind=[],rio=[],agu=[],capim=[];
    for(let j=0;j<Z.length;j++)for(let i=0;i<w;i++){
      const n=H.length,x=X[i],z=Z[j],[y,rua,sol,leito,d,p,u,v,niv,carga]=this.amostra(x,z);
      capim.push(carga);
      pos.push(x,y,z);H.push(y);W.push(p);
      via.push(rua,sol,leito,d);
      N.push(niv);agu.push(x,niv,z);flux.push(u,v,p);
      if(i&&j){
        const l=n-w-1,a=n-1,b=n,c=n-w;
        ind.push(l,a,b,l,b,c);
        if(max(W[l],W[a],W[b],W[c])>0)rio.push(l,a,b,l,b,c);
      }
    }
    // A água acompanha o desnível real da margem. Em superfície inclinada
    // a componente do escoamento voltada para a subida é desviada para jusante.
    const U=this.U=[],V=this.V=[];
    for(let k=0;k<H.length;k++){
      let a=flux[3*k],b=flux[3*k+1];
      if(W[k]>0&&k>w&&k<H.length-w-1&&k%w&&k%w<w-1){
        const i=k%w,j=floor(k/w);
        const dif=(l,r,d)=>(W[r]<=0?agu[k*3+1]:agu[r*3+1])-(W[l]<=0?agu[k*3+1]:agu[l*3+1]);
        const dx=dif(k-1,k+1)/(X[i+1]-X[i-1]),dz=dif(k-w,k+w)/(Z[j+1]-Z[j-1]);
        const g=hypot(dx,dz),p=a*dx+b*dz;
        if(g>.008&&p>-.31*g){
          const ca=(p+.34*g)/(g*g);
          a-=dx*ca;b-=dz*ca;
          const l=hypot(a,b);a/=l;b/=l;
        }
      }
      U.push(a);V.push(b);flux[3*k]=a;flux[3*k+1]=b;
    }
    const g=new T.BufferGeometry(),f=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('via',new T.Float32BufferAttribute(via,4));
    g.setAttribute('carga',new T.Float32BufferAttribute(capim,1));
    g.setIndex(ind);g.computeVertexNormals();
    const m=this.chao=new T.Mesh(g,solo(this.a));m.receiveShadow=true;
    f.setAttribute('position',new T.Float32BufferAttribute(agu,3));
    f.setAttribute('fluxo',new T.Float32BufferAttribute(flux,3));
    f.setIndex(rio);
    this.gRio=f;
  }
  interpolar(x,z,H,normal){
    const i=(a,p)=>{
      let l=0,r=a.length-1;
      while(l+1<r){const m=(l+r)>>1;if(a[m]<=p)l=m;else r=m;}
      return l;
    };
    const {X,Z}=this,k=i(X,x),l=i(Z,z),w=X.length,n=k+l*w;
    const a=lim((x-X[k])/(X[k+1]-X[k]),0,1),b=lim((z-Z[l])/(Z[l+1]-Z[l]),0,1);
    if(normal){
      const y=idx=>this.N[idx],linha=n+(b>a?w:0),coluna=n+(a>b?1:0);
      normal[0]=(y(linha+1)-y(linha))/(X[k+1]-X[k]);
      normal[1]=(y(coluna+w)-y(coluna))/(Z[l+1]-Z[l]);
    }
    return H[n]*(1-max(a,b))+H[n+w+1]*min(a,b)+(a>b?H[n+1]*(a-b):H[n+w]*(b-a));
  }
  altura(x,z){return this.interpolar(x,z,this.H);}
  fluxo(x,z){
    const n=[],d=this.interpolar(x,z,this.W,n);
    let u=this.interpolar(x,z,this.U),v=this.interpolar(x,z,this.V);
    const l=hypot(n[0],n[1]),k=u*n[0]+v*n[1];
    if(l>.002&&k>-.27*l){
      const f=(k+.27*l)/(l*l);u-=f*n[0];v-=f*n[1];
      const r=hypot(u,v);u/=r;v/=r;
    }
    const nivel=this.interpolar(x,z,this.N);
    return {x:u,z:v,nivel,profundidade:d<.011?min(0,d):nivel-this.altura(x,z)};
  }
}


// Seiva escurecida, húmus, musgo e manchas de sol sob as três camadas de copa.
const ruido=`
 float h2(vec2 p){
   vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float mancha(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);
 }
`;
function solo(a){
  const cor=tons[a],m=new T.MeshStandardMaterial({roughness:1});
  m.customProgramCacheKey=()=>'mata-eternas-'+a;
  m.onBeforeCompile=s=>{
    const dados='varying vec4 vVia; varying vec3 vR; varying float vCarga;\n';
    s.vertexShader='attribute vec4 via; attribute float carga; '+dados+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvVia=via; vR=position;vCarga=carga;');
    s.fragmentShader=dados+ruido+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=vR.xz;
      float folha=mancha(p*.263),erva=mancha(p*.693),barro=mancha(p*1.95),t=mancha(p*6.51);
      float fino=mancha(p*23.73);
      float v=(erva-.5)*1.83+(barro-.5)*.794+(folha-.5)*2.31+(t-.5)*.58;
      float q=min(vVia.x,vVia.y);
      float margem=smoothstep(-1.73,1.33,q+v*.841);
      vec3 mata=mix(vec3(${B.rgb(cor.sombra)}),vec3(${B.rgb(cor.musgo)}),clamp(.12+folha*.47+erva*.33+v*.26,0.,1.));
      vec3 via=vec3(${B.rgb(cor.via)})*(.76+folha*.18+t*.23+barro*.15);
      float pedra=1.-smoothstep(.01,1.8,vVia.z+.63*v);
      float seiva=smoothstep(.73,.83,mancha(p*vec2(1.43,2.71)+v*.114));
      vec3 c=mix(via,mata,margem);
      c=mix(c,c*vec3(.43,.37,.37),seiva*.53);
      c=mix(c,vec3(${B.rgb(cor.pedra)})*(.49+.6*erva+.34*barro),pedra*.91);
      // Chão pisado sob cada conjunto de jarros, seguindo a margem seca.
      float seco=1.-smoothstep(1.07,1.92,vCarga+.216*v);
      float palha=mancha(p*vec2(4.,15.)+.49*barro);
      c=mix(c,vec3(.312,.154,.076)*(.54+palha*palha*1.7+.58*barro),seco*.82);
      float sol=.77+.31*smoothstep(.27,.72,mancha(p*.145+vec2(2.3,-8.4))+v*.09);
      c*=sol*mix(.78,1.21,t)*(.89+fino*.24);
      c*=1.-.38*smoothstep(.42,6.4,vVia.w);
      c=mix(c,vec3(.054,.115,.112),smoothstep(38.,117.,distance(vR,cameraPosition))*.77);
      diffuseColor.rgb=c;
    `);
  };
  return m;
}
function aguaViva(cen){
  const m=cen.mata,cor=tons[m.a];
  const mat=new T.ShaderMaterial({
    uniforms:{uTempo:cen.tempo,uPasso:{value:new T.Vector3()}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute vec3 fluxo;
      varying vec3 vP,vF;
      void main(){
        vP=position;vF=fluxo;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 vP,vF;
      uniform float uTempo;
      uniform vec3 uPasso;
      ${ruido}
      float onda(vec2 p,vec2 d,float t){
        float k=fract(t),l=fract(t+.5);
        return mix(mancha(p-k*d),mancha(p-l*d),abs(k*2.-1.));
      }
      void main(){
        float h=vF.z;
        vec3 plano=cross(dFdx(vP),dFdy(vP));
        if(h<.011)discard;
        vec2 d=vF.xy,p=vP.xz;
        vec2 rampa=-plano.xz*sign(plano.y)/max(abs(plano.y),1.e-9);
        float l=length(rampa),k0=dot(d,rampa);
        if(l>.002&&k0>-.27*l)d=normalize(d-rampa*(k0+.27*l)/(l*l));
        // Reflexos suaves acompanham a tangente interpolada da superfície.
        // Bolhas no baixio usam a tangente corrigida de cada queda d'água.
        float n=onda(p*.319+mancha(p*.61)*.41,vF.xy*1.63,uTempo*.212);
        float v=onda(p*1.308+vec2(n*.7),vF.xy*5.103,uTempo*.284);
        float bolha=onda(p*2.62,d*3.1,uTempo*.49);
        float r=distance(p,uPasso.xy);
        float ondaPe=uPasso.z*(1.-smoothstep(.32,1.42,r))*smoothstep(.22,.33,r)*
          pow(.5+.5*cos(16.*r-8.*uTempo+1.84*v),5.);
        float k=mancha(p*2.194+n*.84);
        float fundo=smoothstep(.05,.48,h);
        float ondulacao=smoothstep(.1,.39,n)*(.62+.57*v);
        float sol=pow(max(0.,1.-abs(n-.52)*3.71),4.)*smoothstep(.68,.817,v);
        float espuma=(1.-smoothstep(.014,.062,h))*(.11+.425*k);
        float borda=smoothstep(.011,.027,h);
        vec3 cor=mix(vec3(.012,.178,.164),vec3(.011,.062,.083),fundo*.83);
        cor=cor*(.74+.46*ondulacao)+vec3(.033,.073,.114)*smoothstep(.47,.87,n);
        cor+=vec3(.41,.85,.81)*(sol*.58+espuma*.39+.126*pow(v,3.1)+.047*pow(bolha,4.)+.324*ondaPe);
        cor=mix(cor,vec3(.127,.261,.273),smoothstep(31.,89.,distance(vP,cameraPosition))*.79);
        gl_FragColor=vec4(cor,borda*(.568+.253*fundo+.082*espuma));
      }`
  });
  const agua=cen.riachos=new T.Mesh(m.gRio,mat);
  agua.name='Sîrhael • correnteza';
  agua.renderOrder=-3;
  cen.g.add(agua);
}


const casca='513533',sombra='342738',caule='795039',linho='dfb875',raiz='604538';
const folhas=[['26573a','448637','649b3d','9eba48'],['183f43','226657','41835c','74b271'],['321f36','673347','a44b39','cf7735']];
const laminas=[['52973c','82b33d','aacb47'],['206651','45a681','77bd6e'],['964632','be6237','e99b41']];
function tufo(F,x,y,z,r,a,n=6){
  F.em(x,y-.066,z);
  for(let j=0;j<n;j++){
    const t=j*2.4+r,l=r*(.57+.46*sin(t*11.35)),w=.15*r;
    const b=.19*r,e=r*(.803+.27*cos(t*3.38));
    F.em(.039*sin(t),0,.04*cos(t),0,t);
    const cor=laminas[a][j%3];
    const p=[0,-.12,0],q=[w,l*.61,b],u=[0,l*.54,b*1.13],s=[-w,l*.61,b],v=[0,l,e];
    F.cor(cor).quad(p,q,v,u);F.quad(p,u,v,s);
    F.cor(folhas[a][1]).tri(p,s,v);F.tri(p,v,q);F.sai();
  }
  F.sai();
}
function pedra(F,x,y,z,r,h,cor='696067',d=.843){
  F.em(x,y,z,0,sin(x+z)*1.71);
  F.cor(cor).lofa([[-.72*h,r*.723,d*r*.68],[h*.25,r,.97*r*d],[.848*h,r*.76,d*r*.84,-.127*r],[h,r*.422,d*r*.531,r*.146]],6);
  F.sai();
}
function musgo(F,x,y,z,r,a){
  pedra(F,x,y,z,r,.766*r,['7e7565','626d73','63535f'][a]);
  pedra(F,x,y+.657*r,z,.625*r,.219*r,folhas[a][2],.72);
}
function broto(F,x,y,z,r,cor){
  F.em(x,y,z);
  F.cor('317851').curva([[0,-.13,0],[.118*r,.43*r,.017*r],[.12*r,.77*r,.154*r]],.047*r,4);
  F.em(.12*r,.77*r,.154*r);
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,i*TAU/5);
    F.cor(cor,0,.29).quad([0,0,0],[-.114*r,.083*r,.195*r],[0,.19*r,.34*r],[.118*r,.106*r,.185*r]);
    F.sai();
  }
  F.cor('fff4a2',0,1.2).lofa([[.014*r,.092*r],[.143*r,.067*r]],6);F.sai().sai();
}
function feto(F,x,y,z,r,a){
  F.em(x,y,z,0,z);
  for(let j=0;j<5;j++){
    const h=r*(.61+.19*sin(j*1.28)),l=r*(.784+.138*cos(j));
    F.em(0,0,0,0,j*2.4);
    const ponto=(t,v)=>[v*r,4*h*t*(.953-t*.74)-.078,l*t];
    F.cor(laminas[a][0]).curva([ponto(0,0),ponto(.35,0),ponto(.69,0),ponto(1,0)],.022*r,3);
    for(let i=1;i<=5;i++)for(const d of D){
      const t=.16*i,w=d*(.27-.181*t);
      const a0=ponto(t,0),a1=ponto(t+.124,w),a2=ponto(t+.081,0);
      F.cor(laminas[a][(j+(d>0?1:0))%3]).tri(a0,a1,a2);F.tri(a0,a2,a1);
    }
    F.sai();
  }
  F.sai();
}
function ramo(F,cor,V,r,e,n=6){
  F.cor(cor).curva(V,t=>mist(r,e,t),n);
}
function copa(F,x,y,z,r,h,a,c){
  F.em(x,y,z,0,y*.842);
  F.cor(folhas[a][c]).lofa([[-.64*h,r*.34,r*.51],[-.311*h,r*.856,r*.819],[.136*h,r,.87*r],[.78*h,r*.587,r*.486,.192*r],[h,r*.244,r*.201,.27*r]],7);
  F.sai();
}
// Os galhos partem do tronco. As raízes descem até a malha do próprio barranco.
function tronco(F,m,x,z,r,h,t,longe){
  const a=m.a,y=m.altura(x,z),v=sin(t),u=cos(t);
  F.em(x,y,z,0,t);
  const s=sin(x*.114+z),k=cos(z*.611);
  const g1=r*s,g2=k*r*.36;
  F.cor(longe?'44323b':casca).lofa([[-2.871,r*1.41],[.47,r*1.24],[.237*h,r*.81,r*.734,-g1*.28],[.49*h,r*.66,r*.753,g1*.72,g2],[.765*h,r*.518,r*.409,g1,g2*2],[.938*h,r*.297,r*.29,g1*1.38,g2]],longe?5:8);
  if(!longe){
    for(let i=0;i<5;i++){
      const q=i*TAU/5+.237*sin(t*i),b=sin(q),c=cos(q),l=r*(1.44+.742*sin(t*6+i)+1.176);
      const xx=x+l*(u*b+v*c),zz=z+l*(u*c-v*b),yy=m.altura(xx,zz)-y;
      const Y=m.altura(mist(x,xx,.63),mist(z,zz,.63))-y;
      ramo(F,i%2?raiz:casca,[[.47*r*b,2.16*r,.47*r*c],[1.3*b*r,.49*r,1.3*c*r],[.63*b*l,Y+.27*r,.63*c*l],[b*l,yy-.17*r,c*l]],r*.536,.091*r,5);
      if(i%2===0)tufo(F,.63*b*l,.064+Y,.63*c*l,.457*r,a);
    }
    for(let i=0;i<4;i++){
      const q=t+i*1.56,l=r*1.83;
      const b=sin(q),c=cos(q);
      ramo(F,i%2?'866044':'674938',[[.5*l*b,1.24*r,.5*l*c],[.38*l*b-g1*.28,.236*h,.38*l*c],[.316*l*b+g1*.72,.49*h,.316*l*c+g2]],.155*r,.04*r,4);
    }
  }
  const n=longe?2:3,largura=min(h*.31,r*3.77);
  for(let i=0;i<n;i++){
    const q=i*2.44+t,dx=sin(q),dz=cos(q);
    const D=largura*(.738+.213*cos(i*3.11+t)),P=dx*D+g1,Z=dz*D+g2,Y=h*(.72+i*.048+.042*k);
    ramo(F,casca,[[g1*.72,.46*h+i*h*.051,g2],[g1+dx*D*.62,.648*h+i*.036*h,g2+dz*D*.62],[P,Y,Z]],r*.429,r*.165,longe?4:5);
    if(!longe&&a===2&&i===1){
      ramo(F,casca,[[P,Y,Z],[P+dx*1.881,Y+.797,Z+.239],[P+dx*2.762,Y+2,Z-.871]],.24,.037,4);continue;
    }
    const L=largura*(a===2?.652:1);
    copa(F,P,Y,Z,L,L*.629,a,i%3);
    if(!longe){
      copa(F,P-dz*.55*L,Y+.41*L,Z+dx*.51*L,.725*L,.427*L,a,1+i%3);
      copa(F,P+dz*.613*L,Y+.016*L,Z-dx*.621*L,.566*L,.409*L,a,1+i%2);
      if(a<2&&i%2===1){
        for(let j=0;j<3;j++){
          const w=P+(j-.9)*.97,zz=Z+.36*L;
          const d=L*(.87+.257*sin(j*1.511+t));
          ramo(F,'415d35',[[w,Y,zz],[w+.02,Y-.51*d,zz+.364],[w-.13,Y-d,zz+.24]],.084,.036,4);
          if(j===1)tufo(F,w-.129,Y-d,zz+.24,.346,a);
        }
      }
    }
  }
  copa(F,g1*1.38,h*.958,g2,largura*.918,largura*.797,a,longe?1:2);
  F.sai();
}
function livreDeLote(m,x,z,r){
  for(const p of m.assentos){
    const b=sin(p.t),c=cos(p.t),u=x-p.x,v=z-p.z;
    if(hypot(u,v)<p.r+r+1.03)return false;
    const d=u*b+v*c,l=u*c-v*b;
    if(d>0&&d<p.r+34&&abs(l)<r+p.r*.74)return false;
  }
  return true;
}
// Seixos baixos retêm o musgo. No horizonte o canal vira entre penedos,
// sem terminar em um corte reto no último polígono do terreno.
function rochaFluvial(F,v,r,h,a,t){
  const q=sin(v[0]*.688+v[2]*.957),j=cos(v[2]*1.312);
  const co=a===1?(q>.27?'637275':q<-.47?'485557':'6f7e78'):'7d7164';
  F.em(...v,j*.173,t+q*.513,.286*q);
  F.cor(co).lofa([[-1.55*h,.82*r,.711*r],[h*.134,r,r*(.689+.21*j)],
    [h*.744,r*.805,r*.677,r*q*.26,.12*r*j],[h,r*.417,r*.378,r*(.34*q+.141),.193*r*j]],j>.31?6:5);
  if(q>.114){
    F.em(r*(.31*q+.157),h*.978,.16*r*j);
    F.cor(a===1?'356456':'618041').lofa([[-.18*h,.454*r,.27*r],[h*.042,.332*r,.214*r,.069*r],[h*.109,.158*r,.109*r,.145*r]],6);
    F.sai();
  }
  if(j<.24)tufo(F,.291*r*q,h*.85,.124*r*j,.781,a);
  F.sai();
}
function nascentes(F,m){
  for(const p of m.rios){
    const centro=(t,d)=>{
      const f=p.curva,e=f?lim((t-f.centro)*.041,-1,1):0;
      const l=p.A*(sin(t*.088+p.fase)+.225*sin(t*.201+p.fase*.53))+(f?f.delta*(1-e*e)**2:0)+d;
      const x=p.x+p.u*t+p.v*l,z=p.z+p.v*t-p.u*l;
      return [x,m.altura(x,z),z];
    };
    const livre=(q,r)=>{
      const [x,,z]=q;
      return x>m.X[0]+r&&x<m.X.at(-1)-r&&z>m.Z[0]+r&&z<m.Z.at(-1)-r&&
        m.margem(x,z)>r+.61&&livreDeLote(m,x,z,r);
    };
    if(p.olho){
      for(const d of D){
        for(let k=-2;k<=2;k++){
          const v=centro(d*(p.olho+1.42-.427*k*k),1.022*k),r=k===0?1.781:1.171+.174*cos(k);
          if(!livre(v,r))continue;
          const h=k===0?2.611:1.473+.31*d*cos(k);
          pedra(F,...v,r,h,'664651');
          const [x,y,z]=v;
          feto(F,x,y+h*.944,z,.813,2);
          if(k===0)copa(F,x-.11,y+h-.107,z,1.164,.891,2,2);
        }
      }
    }
    for(const d of D){
      const limiar=p.olho||163;
      for(let i=-limiar*.984+1.2;i<limiar;i+=p.olho?1.32:2.864){
        const t=i+.28*cos(i*.531+d),l=p.r*(1.02+.17*cos(.216*t+p.fase)+.154*sin(.334*t-p.fase));
        const q=centro(t,l*d),[x,y,z]=q,u=m.margem(x,z);
        const a=sin(x*.743-z*.92);
        if(u>49||u<1.35||a<-.543||!livre(q,.711))continue;
        if(u<18){
          if(a>.17)pedra(F,...q,.607+.343*a,.648+.201*a,tons[m.a].pedra);
          if(a<.32)tufo(F,...q,.811+.397*cos(i),m.a,7);
        }else{
          if(a<.16)continue;
          const r=.938+.752*a;
          const encosta=centro(t,(l+.514)*d);
          rochaFluvial(F,encosta,r,r*(.412+.217*a),m.a,atan2(p.u,p.v)+PI/2);
        }
      }
    }
    if(p.olho)continue;
    // Ombros do vale. As duas margens avançam em cotas diferentes.
    for(const d of D){
      for(let t=11;t<157;t+=3.11){
        const q=centro(t*d,0),[x,y,z]=q;
        if(m.margem(x,z)<29)continue;
        for(const [i,l] of [[0,-1],[6,1],[10,-1]]){
          const v=centro(d*(t+i),d*l*(p.r+1.41)),r=3.276+.932*sin(t+i);
          if(!livre(v,r))continue;
          rochaFluvial(F,v,r,r*(.694+.26*cos(t+i)),m.a,atan2(p.u,p.v)+PI/2);
          const v2=centro(d*(t+i+2.47),d*l*(p.r+.449));
          rochaFluvial(F,v2,r*.611,r*.243,m.a,atan2(p.u,p.v)+1.785);
        }
        break;
      }
    }
  }
}
function floresta(cen){
  const P=cen.P,m=cen.mata,F=new Forma(P.semente+82),G=new Forma(P.semente+76),a=P.andar;
  const S=F.S,perto=[],arvores=[];
  const passo=a===0?9.74:a===1?9.36:10.71;
  for(let i=m.X[0]+7;i<m.X.at(-1)-6;i+=passo)for(let j=m.Z[0]+7;j<m.Z.at(-1)-6;j+=passo){
    const x=i+S.entre(-2,2),z=j+S.entre(-2,2),d=m.margem(x,z);
    if(d>64||d<3.68||!livreDeLote(m,x,z,2.1))continue;
    const r=lim(d*.225,.678,S.entre(.91,1.902));
    if(m.rio(x,z).d<2.37*r+1.032)continue;
    if(d>19&&S.n()<.37)continue;
    const longe=d>10.16||perto.length>=46;
    const h=15.02+sin(x*.16+z*.1)*4.21+S.entre(0,8.66)+(longe?4.72:0);
    if(!longe)perto.push([x,z,r]);
    arvores.push({x,y:m.altura(x,z),z,r,h,longe,t:S.entre(0,TAU)});
  }
  for(const p of arvores){
    const {x,z,r,h,t,longe}=p;
    if(longe){
      const y=m.altura(x,z),d=h*(.249+.052*sin(z)),b=sin(x*.278+z*.461);
      const x1=r*(1.056+.93*b)*cos(z),z1=r*sin(x*3.72);
      const distancia=m.margem(x,z),raios=distancia<24.21;
      G.em(x,y,z,0,t);

      const frag=[[ -3,1.319*r],[.628,r*1.012,r*1.074],[.192*h,r*.817,r*.824,-.363*x1,.211*z1],
        [.477*h,.66*r,.72*r,.49*x1,.51*z1],[.744*h,.401*r,.516*r,x1,z1]];
      G.cor(raios?'533a37':'41383c').lofa(frag,raios?7:5);
      const o=1+floor(abs(cos(t*3.69))*1.89);
      G.cor(folhas[a][floor(abs(sin(x*2.743))*2.73)]).lofa([[h*.502,d*.422,d*.45,x1*.71,z1*.69],
        [.67*h,1.12*d,.882*d,x1,z1],[.885*h,.95*d,.71*d,x1*1.37,z1],[h,.277*d,.226*d,x1*1.69,z1*1.28]],6);
      if(raios){
        for(let j=0;j<3;j++){
          const w=TAU*j/3+.212*b,X=sin(w)*r,Z=cos(w)*r,L=2.44+.39*sin(j+t);
          const y0=m.altura(x+L*(X*cos(t)+Z*sin(t)),z+L*(Z*cos(t)-X*sin(t)))-y;
          const tri=[X*L,y0-.19,Z*L];
          ramo(G,j%2?raiz:casca,[[.392*X,2.041*r,.39*Z],[1.168*X,.484*r,1.17*Z],tri],.591*r,.124*r,4);
        }
        const V=[x1+sin(t)*d*.974,h*.533,z1+cos(t)*d*.765];
        ramo(G,casca,[[x1*.41,h*.358,z1*.37],[V[0]*.735,h*.417,V[2]*.73],V],r*.396,r*.177,4);
        copa(G,...V,d*.677,d*.441,a,o);
      }
      G.sai();
      if(distancia<19.6){
        const b=atan2(m.P.salas[1].cx-x,m.P.salas[1].cz-z);
        const xx=x+1.35*r*sin(b),zz=z+1.35*r*cos(b);
        const h=m.altura(xx,zz);
        if(m.fluxo(xx,zz).profundidade<=0){
          musgo(F,xx,h,zz,.771*r,a);tufo(F,xx+.218,h,zz-.173,.783*r,a);
        }
      }
      continue;
    }
    tronco(F,m,x,z,r,h,t,longe);
  }
  nascentes(G,m);
  m.arvores=arvores;
  const n=ancora(cen,F);n.name='Estratos da floresta';
  const o=ancora(cen,G);o.name='Copas distantes';o.castShadow=false;
}


// A primeira travessia é raízes entrelaçadas. Em Sîrhael a água fica
// rasa sobre os vaus e some por baixo das lajes junto ao posto do Velino.
function passadico(cen,F,p){
  const {c,t,l,raiz}=p,cor=raiz?'9f724a':'948c76',W=c.meia+.321;
  const pt=(u,b,h)=>{const [x,z]=centro(c,t+u,b);return [x,cota(c,t+u)+h,z];};
  const fio=(b,r,g,h,cor)=>{
    const L=[];
    for(let i=0;i<=16;i++){
      const u=i/8-1;
      L.push(pt(l*u,b+.063*cos(u*9),h+g*(1-u*u)));
    }
    F.cor(cor).curva(L,r,7);
  };
  if(raiz){
    for(let j=0;j<9;j++){
      const u=(j/8-.5)*(2*W-.43);
      fio(u,.515,0,-.494,j%3===1?'79543e':'92633d');
    }
  }
  // Uma só rocha estratificada, com bordas erodidas de proporções
  // desiguais nas duas margens. A cota da trilha permanece contínua.
  const n=raiz?9:19;
  const beira=(u,d)=>raiz?W*d:d*(W+.424+.214*cos(u*1.596+d)+.159*sin(u*2.09*d)+.213*sin(u*.78+d));
  const secao=u=>{
    const esq=beira(u,-1),dir=beira(u,1),h=raiz?.017:.021;
    return [pt(u,esq,h),pt(u,dir,h),pt(u,dir+(raiz?0:.174),-.245),pt(u,esq-(raiz?0:.174),-.245),
      pt(u,dir,-.924),pt(u,esq,-.924)];
  };
  for(let j=0;j<n;j++){
    const a=secao(l*(j*2/n-1)),b=secao(l*((j+1)*2/n-1));
    F.cor(raiz&&j%3===1?'936040':cor).quad(a[0],b[0],b[1],a[1]);
    F.cor(raiz?'5d3940':'586063').quad(a[0],a[3],b[3],b[0]);
    F.quad(a[1],b[1],b[2],a[2]);
    if(!raiz){
      F.cor('415361').quad(a[3],a[5],b[5],b[3]);
      F.quad(a[2],b[2],b[4],a[4]);
    }
  }
  for(const d of D){
    const r=W*d;
    if(raiz){
      fio(r,.25,.56,.114,'674031');fio(r+d*.118,.131,.51,.286,'7c4932');
      for(let i=-3;i<=3;i++){
        const a=i/4,h=.56*(1-a*a);
        ramo(F,'583934',[pt(a*l-.437,r,-.435),pt(a*l,r,h+.05),pt(a*l+.531,r+d*.274,-.266)],.131,.086,5);
      }
    }else{
      for(const [j,dor] of [[-4.69,.746],[-3.81,.406],[-.862,.373],[.32,.568],[3.87,.591]]){
        const b=j*(d<0?-.867:1)+.226*d,u=pt(b,beira(b,d)+.141*d,-.175);
        if(d*j<-.17)musgo(F,...u,dor,1);
        else pedraDaMargem(F,...u,dor,1);
      }
    }
    for(const k of D){
      const u=pt(k*(l-.72),r+d*.662,-.553);
      pedraDaMargem(F,u[0],u[1],u[2],1.24,cen.mata.a);
      tufo(F,u[0],u[1]+.926,u[2],.62,cen.mata.a);
    }
  }
}
function pedraDaMargem(F,x,y,z,r,a){
  pedra(F,x,y,z,r,r*.76,['6d6564','587077','645465'][a]);
}
function sonora(F,x,y,z,r,a,n){
  const tinta=['f0cc69','86f1ea','e5a05c'][a];
  F.em(x,y,z,0,n*.57);
  const h=r*(.926+.096*n);
  F.cor(a===1?'3f6270':'63545a').lofa([[-.78*r,r*.747],[h*.29,r,.691*r],[h*.804,r*.52,.512*r,.171*r],[h,.421*r,.351*r,.204*r]],7);
  for(let j=0;j<n;j++){
    const k=.506+j*.108,f=(k-.29)/.514;
    const p=[];
    for(let i=0;i<=7;i++){
      const q=(i+.5)*TAU/7;
      p.push([r*(.171*f+sin(q)*(1-.48*f)),k*h,cos(q)*(.691-.179*f)*r]);
    }
    F.cor(tinta,0,.72).curva(p,.022*r,4,{t0:0,t1:0});
  }
  F.sai();
}
function margemViva(cen,F,c,j){
  const m=cen.mata,a=m.a,L=c.sb-c.sa;
  const b=m.travessias.find(p=>p.c===c);
  if(b)passadico(cen,cen.piso,b);
  for(const d of D){
    let u=c.sa+2.91+(d>0?.43:1.12),ocupado=-9;
    for(;u<c.sb-2.01;u+=1.43+.48*cos(u*2.39+d)){
      if(b&&abs(u-b.t)<b.l+.47)continue;
      const r=.59+.23*sin(u*1.22+j+d);
      const [x,z]=centro(c,u,d*(c.meia+r+.35+.243*cos(u)));
      const y=m.altura(x,z),w=m.fluxo(x,z);
      if(!livreDeLote(m,x,z,r*.51))continue;
      if(w.profundidade>.024){
        if(u-ocupado>5.244&&sin(u*.34+d)>-.043){
          sonora(F,x,y,z,r+.33+.139*sin(u),a,1+floor(abs(cos(u*8.112))*2.99));ocupado=u;
          const [tx,tz]=centro(c,u+1.15,d*(c.meia+r+.45));
          tufo(F,tx,m.altura(tx,tz),tz,.81,a);
        }else if(cos(u*1.24+d)>.31){
          const h=.381+sin(u*.97+d)*.193;
          pedra(F,x,y,z,r,h,'677578');
        }else if(w.profundidade<.12)tufo(F,x,y,z,r+.49,a);
        continue;
      }
      if(m.margem(x,z)<r+.07)continue;
      const s=sin(u*.53+j*.677+d*1.713);
      if(s>.21)musgo(F,x,y,z,r*1.047,a);
      else if(s<-.77&&j<4)feto(F,x,y,z,.91,a);
      else tufo(F,x,y,z,r*1.15,a,8);
      if(cos(u*1.1+d)>.68)broto(F,x+.13,y,z,.494,a===0?'fff5ce':a===1?'88c9ff':'e1b797');
    }
  }
  for(const p of [c.pa,c.pb])cen.cortina(p);
}
function platô(cen,s){
  const F=cen.piso,a=cen.mata.a,arena=s.tipo==='arena';
  for(const p of s.plat){
    const fora=geo.afasta(p.f,p.rampa),pts=p.f.pts,y=s.y+p.h;
    const o=[p.f.cx,y,p.f.cz];
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      const v=[[fora[i][0],s.y+.013,fora[i][1]],[fora[j][0],s.y+.013,fora[j][1]],
        [pts[j][0],y,pts[j][1]],[pts[i][0],y,pts[i][1]]];
      if((v[1][2]-v[0][2])*(v[2][0]-v[0][0])<(v[1][0]-v[0][0])*(v[2][2]-v[0][2]))v.reverse();
      F.cor(['755a49','657371','735055'][a]).quad(...v);
    }
    cen.poligono(F,p.f,y,arena?'905e4f':['a57b50','857e67','896452'][a],0);
    F.o=0;
    const pt=(r,t)=>[o[0]+r*sin(t),y+.022,o[2]+r*cos(t)];
    const R=p.f.R*(arena?.96:.891);
    for(let j=0;j<128;j++){
      const a0=j*TAU/128,b0=(j+1)*TAU/128;
      const r=t=>R-(arena?.442:0)*(1+cos(t*14));
      const x=r(a0),v=r(b0);
      F.cor(arena?'e89243':'c7b476',.09,.157).quad(pt(x-.18,a0),pt(x,a0),pt(v,b0),pt(v-.18,b0));
      if(arena){
        F.cor('592f41').quad(pt(x-.31,a0),pt(x-.21,a0),pt(v-.21,b0),pt(v-.31,b0));
        if(j%4===0)F.cor('dab06a').quad(pt(x-.375,a0),pt(x-.68,a0+.009),pt(x-1.53,a0+.002),pt(x-.68,a0-.018));
      }
    }
  }
}
function borda(cen,s,F){
  const m=cen.mata,a=m.a;
  cen.arestas(s,.84,e=>{
    for(const [l,q] of e.tr){
      for(let t=l+.72;t<q-.11;t+=1.984){
        const k=e.i*1.33+t*.71;
        const r=.557+.217*cos(k),w=.34+r+.196*sin(k*3.01);
        const x=e.cx+t*cos(e.yaw)+w*sin(e.yaw),z=e.cz-t*sin(e.yaw)+w*cos(e.yaw);
        if(m.margem(x,z)<r+.026||!livreDeLote(m,x,z,r*.81))continue;
        const y=m.altura(x,z),f=m.fluxo(x,z);
        if(f.profundidade>.03&&cos(k)>.264)sonora(F,x,y,z,r+.21,a,2);
        else if(sin(k)>.336)musgo(F,x,y,z,r,a);
        else if(sin(k)<-.76)feto(F,x,y,z,r+.252,a);
        else tufo(F,x,y,z,r+.396,a);
      }
    }
  });
}


// As pequenas luzes são recursos da planta. O recorte acompanha o sólido de jogo.
function folha(F,x,y,z,r,c,t){
  F.em(x,y,z,0,t);
  const p=[0,-.03,0],u=[0,r*.33,r*.496],v=[0,r*.712,r*.864];
  for(const d of D){
    const a=[d*r*.206,r*.39,r*.446];
    F.cor(c,0,.17).quad(p,a,v,u);F.quad(u,v,a,p);
  }
  F.sai();
}
function mirnalor(F,y,r,a){
  F.cor('486749').curva([[0,-.17,0],[-.16*r,y*.61,.123*r],[0,y,0]],r*.111,5);
  for(let j=0;j<6;j++)folha(F,-.11*r,y*(.54+.031*j),.092*r,r*.93,laminas[a][j%3],j*2.39);
  const mel=['ffe381','8cfff9','f49760'][a];
  F.em(0,y,0);
  for(let i=0;i<5;i++){
    F.em(0,0,0,.23,i*TAU/5);
    F.cor(a===1?'9adfe8':'f6c8a9',.04,.72).lofa([[-.13*r,.079*r],[.316*r,.214*r,.216*r,0,.38*r],[.673*r,.022*r,.034*r,0,.636*r]],5);
    F.sai();
  }
  F.cor(mel,0,2.33).bola(.29*r,.526*r,.296*r,6,3);F.sai();
}
function fonte(F,a){
  F.cor('504a4f').lofa([[-.28,1.35],[.221,1.5],[.471,1.44]],12);
  F.cor('978d76').lofa([[.39,1.364],[.57,1.578],[.762,1.54],[.819,1.42],[.779,1.28],[.51,1.238]],12,{t0:0,t1:0});
  F.cor('3dcbca',.24,.44).lofa([[.486,1.289],[.709,1.287]],12);
  F.cor('73615d').lofa([[.582,.596],[1.38,.452],[1.634,.335,.27,.13],[1.98,.211,.226,.128]],6);
  for(const d of D){
    F.cor('50e7ec',.21,.47).curva([[0,1.443,d*.37],[0,1.453,d*.636],[0,1.329,d*.832],[0,.683,d*.978]],.086,6);
    aro(F,'c7fffe',0,.731,d*.978,.162,.026,12,.59);
    F.em(0,0,0,0,d*PI/2);
    ramo(F,raiz,[[0,-.12,1.642],[0,.69,1.467],[0,.82,.976],[0,1.112,.497],[0,1.731,.054]],.214,.096,6);
    F.sai();
  }
  for(let i=0;i<5;i++)folha(F,.111,1.91,.111,.488,laminas[a][1],i*2.4);
}
function portico(cen,s,F){
  const a=cen.mata.a,{x,z}=s.saida,y=cen.P.altura(x,z),rot=atan2(s.fx,s.fz);
  F.em(x,y,z,0,rot);
  for(const d of D){
    if(a===0){
      ramo(F,casca,[[d*2.61,-.51,0],[d*2.51,1.77,.032],[d*2.616,3.186,.049],[d*1.41,4.591,.031],[0,5.163,.017]],.461,.193);
      ramo(F,'8d9952',[[d*2.8,-.17,.136],[d*2.31,1.372,.247],[d*2.812,3.212,-.194],[d*1.03,4.818,-.14]],.172,.067);
      for(let k=0;k<4;k++)copa(F,d*(.416+k*.596),5.08-k*.19,.196,.848,.642,0,1+(k%3));
    }else{
      F.em(d*2.743,0,.043,0,.11*d);
      F.cor('587c86',0,.329).lofa([[-.316,.536],[1.581,.493],[3.134,.453,.423,.086*d],[4.439,.297,.285,-.071*d]],7);
      for(let k=0;k<3;k++){
        const y=1.142+k*.238;
        aro(F,'96f4e9',0,y,0,.472,.069,7,1.19);
        aro(F,'dcad67',0,3.269+k*.155,0,.418-k*.024,.067,7,.64);
      }
      F.em(d*.054,2.375,-.393);
      F.cor('8be6dc',.11,.716).chapa([[0,-.673],[.211,.027],[0,.669],[-.201,.026]],.153,.112);
      F.cor('286477').chapa([[0,-.423],[.108,.03],[0,.414],[-.108,.026]],.189);
      F.sai();
      F.cor('91ecd8',.31,.41).lofa([[4.376,.267],[4.671,.345],[5.247,.04]],6);
      F.sai();
      for(let k=0;k<3;k++){
        const p=[d*2.73,4.231-k*.485,0],q=[d*1.68,4.498-k*.236,.076],r=[0,4.784-k*.121,-.082];
        F.cor(k?'708c70':'daba71').curva([p,q,r],.067,5);
      }
    }
    musgo(F,d*2.728,-.028,.03,.664,a);
  }
  F.sai();saida(cen,s,a?0x6dceca:0xc9ef81);
}
function mobiliario(cen,s,F){
  const m=cen.mata,a=m.a;
  for(const p of s.props){
    if(p.solto||p.t==='vazio')continue;
    const n=F.p.length;
    F.em(p.x,p.y,p.z,0,p.rot);
    if(p.luz){
      pedra(F,0,.014,0,p.r*.823,p.r*.413,tons[a].pedra);
      mirnalor(F,p.luzY||1,p.r,a);
    }else if(p.t==='lago'){
      const r=p.r;
      // Árvore que renasce num círculo de pedras, com oco no centro.
      F.cor('765044').lofa([[-.27,r*.624],[.832,r*.456],[2.244,r*.343,r*.281,.177],
        [2.392,r*.217,r*.202,.122],[1.33,r*.18,r*.172,.138]],8);
      for(let j=0;j<5;j++){
        const b=TAU*j/5,c=cos(b),x=sin(b),l=(.573+.159*sin(j*1.452))*r;
        ramo(F,j%2?raiz:casca,[[x*r*.2,1.592,c*r*.21],[x*r*.559,.368,c*r*.562],[x*r*.868,-.123,c*r*.899]],.441,.145);
        musgo(F,x*l,.073,c*l,r*(.249+.082*sin(j*3.679)),a);
        const m=b+.573,h=3.844+sin(j*3.47)*.81;
        const v=[.156+x*.692*r,h,c*.667*r];
        ramo(F,raiz,[[.197+.283*r*x,1.677,c*r*.268],[.179+.338*r*sin(m),h*.762,r*.43*cos(m)],v],.482,.15);
        copa(F,...v,r*.388,r*.261,a,j%3);
        copa(F,v[0]-.446*c,h+.641,v[2]+.206*x,r*.293,r*.196,a,(j+1)%3+1);
      }
      feto(F,.239,1.579,.047,1.68,a);
    }else if(p.t==='arvore'){
      F.cor(casca).lofa([[-.22,.491],[.48,.331],[1.321,.292,.237,-.108]],7);
      F.cor('b98c5a').lofa([[1.299,.271,.253,-.108],[1.343,.278,.226,-.108]],7);
      const v=sin(p.x*.71)>.2?1:-1;
      ramo(F,'535e36',[[.052,.756,.012],[v*.293,1.18,.163],[v*.269,1.643,.149]],.092,.033,5);
      for(let j=0;j<4;j++)folha(F,.263*v,1.42+.05*j,.154,.416,laminas[a][j%3],2.4*j);
      tufo(F,.19,.12,.164,.471,a);
    }else if(p.t==='coluna'||p.t==='biombo'){
      sonora(F,0,-.044,0,p.r,a,1+n%3);
    }else if(p.t==='viga'){
      F.cor(casca).lofa([[-.39,.738],[.643,.736],[1.36,.614,.512,-.246]],8);
      F.cor(linho).lofa([[1.342,.629,.521,-.246],[1.379,.557,.489,-.246]],8);
      tufo(F,0,.231,.58,.693,2);
    }else musgo(F,0,.031,0,p.r,a);
    caber(F,p,n);
    F.sai();
  }
  if(s.aoi?.fonte){F.em(s.aoi.x,s.aoi.y,s.aoi.z);fonte(F,a);F.sai();}
  else if(s.id===0&&s.aoi){
    const t=s.aoi;
    F.em(t.x,t.y,t.z);sonora(F,0,.012,0,.67,a,a+1);F.sai();
  }else B.KITLOCAL.mobiliar(cen,s,F);
  if(s.saida)portico(cen,s,F);
}
function marcos(cen,s,F){
  const m=cen.mata;
  for(const p of m.postos)if(p.id===s.id)ronda(cen,F,p);
  for(const p of m.lotes)if(p.id===s.id){
    F.em(p.x,p.y,p.z,0,p.t);
    B.MARCOS.x09(cen,F,p);
    F.sai();
    if(p.k==='oratorio'){
      const u=sin(p.t),v=cos(p.t),x=p.x+u*(p.r+1.017),z=p.z+v*(p.r+1.017);
      for(let j=0;j<3;j++){
        const r=.886+j*.488;
        for(let k=0;k<14+j*6;k++){
          const b=k*TAU/(14+j*6),cx=x+sin(b)*r,cz=z+cos(b)*r;
          pedra(F,cx,m.altura(cx,cz),cz,.148,.17,j===1?'806652':'cebc89');
        }
      }
    }
  }
}


// Lorivar. A Orla guarda os arcos dos guias. Nas margens, uma corda
// sustenta as amostras de folha sob o pano. Em Solaelin resta a carga.
function cesto(F,x,z,a,r){
  F.em(x,0,z,0,-.38,0,r);
  F.cor('a57042').lofa([[-.067,.466],[.108,.567],[1.05,.652],[1.16,.613],[1.163,.557],[.839,.512]],12);
  for(const y of [.18,.379,.583,.794,1.036])aro(F,'684432',0,y,0,.547+y*.084,.039,12);
  for(let j=0;j<6;j++){
    const t=j*TAU/6;
    pau(F,'ce9c52',[.49*sin(t),.1,.49*cos(t)],[.65*sin(t),1.073,.65*cos(t)],.047,4);
    folha(F,.19*sin(t),.833,.19*cos(t),.79,laminas[a][j%3],t);
  }
  F.sai();
}
function arcoDeRonda(F,x,d){
  F.em(x,.468,.248,0,d*.18);
  const pontos=[[0,0,0],[-d*.091,.239,0],[d*.328,.917,0],[d*.366,1.373,0],
    [d*.288,1.779,0],[d*.329,2.226,0],[-d*.116,2.968,0],[0,3.296,0]];
  F.cor('da9747').curva(pontos,[.029,.046,.073,.062,.114,.077,.056,.02],6);
  pau(F,'ffeaba',pontos[0],pontos.at(-1),.021,4);
  pau(F,'844225',[d*.342,1.53,0],[d*.315,2.021,0],.117,6);
  F.sai();
}
function sinal(F,x,z,h,a){
  F.em(x,0,z);
  const pano=['198d6c','1d6579','913b40'][a],ouro='e6c070';
  F.cor(raiz).lofa([[-.51,.148],[.38,.254],[h,.108]],8);
  F.cor(ouro,.23,.162).lofa([[h-.13,.169],[h+.229,.179],[h+.792,.019]],6);
  pau(F,linho,[-1.077,h-.268,0],[1.077,h-.268,0],.099,7);
  for(const q of D){
    pau(F,linho,[.093*q,h-.978,0],[q*.787,h-.265,0],.067,6);
    aro(F,ouro,0,.571+.19*q,0,.222,.045,9);
  }
  F.em(0,h-.25,.164);
  F.cor(pano,0,.223).chapa([[-.836,0],[.836,0],[.722,-2.429],[0,-3.16],[-.748,-2.429]],.091,.04);
  for(const d of D){
    F.cor(ouro,0,.53).curva([[d*.69,-.072,.054],[d*.647,-2.36,.061],[0,-3.03,.067]],.04,5);
    F.em(d*.279,-1.586,.071,0,0,-d*.411);
    F.cor('e7eead',0,.593).chapa([[0,-.41],[.129,-.07],[0,.433],[-.112,.02]],.04);
    F.sai();
  }
  F.em(0,-1.227,.068);
  F.cor('ffed96',0,.734).chapa([[0,-.61],[.142,.026],[0,.695],[-.158,.026]],.052);
  F.sai().sai().sai();
}
function toldo(F,a){
  for(const d of D){
    pau(F,casca,[d*2.088,-.4,-.63],[d*2.088,3.664,-.63],.151,7);
    pau(F,raiz,[d*2.088,2.63,-.63],[d*2.088,3.529,1.129],.102,6);
    pau(F,casca,[d*2.088,3.544,-1.32],[d*2.088,3.507,1.476],.103,6);
    for(const z of [-1.32,1.461]){
      pau(F,'cc9743',[d*2.088,3.448,z],[d*2.088,4.153,z],.079,6);
      pau(F,'995e3b',[d*2.088,3.47,z],[d*2.611,3.892,z>0?1.571:-1.812],.067,6);
    }
    const h=d<0?.12:0;
    F.em(d*2.088,0,-.63);
    F.cor('9f7450').lofa([[-.36,.392],[.24,.32],[.683+h,.245]],6);F.sai();
  }
  pau(F,casca,[-2.427,3.544,-.612],[2.427,3.544,-.612],.139,7);
  pau(F,casca,[-2.53,3.497,1.461],[2.53,3.497,1.461],.113,6);
  for(let j=-4;j<4;j++){
    const c=a===1?(j%2?'2c8784':'2b7973'):(j%2?'90374b':'963f46');
    const ponto=(k,q)=>[k*.653,3.635+.454*sin(q*PI)+.267*(k/4)**2,1.569-q*3.398];
    for(let q=0;q<3;q++){
      const p=ponto(j,q/3),u=ponto(j+1,q/3),v=ponto(j+1,(q+1)/3),w=ponto(j,(q+1)/3);
      F.cor(c,0,.156).quad(p,u,v,w);F.quad(p,w,v,u);
    }
    const p=ponto(j,0),u=ponto(j+1,0),v=[(j+.5)*.653,p[1]-.493,1.624];
    F.cor(c,0,.262).tri(p,v,u);F.tri(p,u,v);
    pau(F,'e4b758',p,v,.036,5);pau(F,'e4b758',v,u,.036,5);
  }
}
function ronda(cen,F,p){
  const a=cen.mata.a,d=p.modelo%2?-1:1;
  F.em(p.x,p.y,p.z,0,p.t);
  if(a===0){
    sinal(F,2.172*d,-.651,6.63,a);
    F.em(-.795*d,0,.2,0,d*.12);
    for(const n of D){
      bloco(F,casca,n*1.674,1.846,0,.223,4.077,.275);
      bloco(F,raiz,n*1.674,.119,0,.418,.37,1.31);
      pau(F,raiz,[n*1.674,.174,-.626],[n*1.674,1.342,.01],.112,5);
      pau(F,linho,[n*.889,3.418,0],[n*1.674,2.712,0],.107,5);
    }
    bloco(F,raiz,0,3.559,0,3.974,.186,.281);
    bloco(F,raiz,0,.387,0,3.77,.177,.829);
    for(const n of d>0?[-1,0,1]:[-1,1])arcoDeRonda(F,n*1.026,n<0?-1:1);
    if(d<0){
      pau(F,linho,[0,3.52,.141],[0,2.693,.268],.041);
      F.em(0,2.091,.277);
      const esc=[[-.719,.75],[.719,.75],[.713,-.268],[0,-1.254],[-.713,-.268]];
      F.cor('c08e46',.14,.19).chapa(esc,.163,.123);
      F.em(0,0,.077,0,0,0,.842).cor('20574d',0,.184).chapa(esc,.094);
      F.cor('dcec9c',0,.378).chapa([[0,-.811],[.274,.091],[0,.532],[-.268,.091]],.122);
      F.sai().sai();
    }
    F.sai();
    cesto(F,d*1.543,.866,a,.944);
  }else if(a===1&&d<0){
    // Coleta no segundo posto. Feixes de Mírnalor, prensa de mão e vigia.
    sinal(F,1.948,-.39,6.238,a);
    for(const d of D){
      bloco(F,raiz,-.779+1.171*d,.938,.316,.19,2.243,.726);
      pau(F,'ab8151',[-.779+1.17*d,1.13,.292],[-.779+1.71*d,.059,.303],.1,6);
    }
    bloco(F,'875032',-.779,.984,.316,3.239,.211,.972);
    bloco(F,'f0d997',-.779,1.292,.319,1.611,.431,.756);
    bloco(F,'644032',-.779,1.643,.292,2.04,.282,.943);
    bloco(F,'a77340',-.779,2.021,.311,2.787,.239,.849);
    pau(F,'e8b963',[-.779,1.67,.306],[-.779,2.553,.306],.141,7);
    pau(F,raiz,[-1.632,2.541,.303],[.083,2.541,.303],.091,6);
    cesto(F,-2.632,1.56,a,.928);
    cesto(F,-1.289,1.797,a,1.122);
    sonora(F,1.667,0,1.268,.892,1,3);
    sonora(F,2.472,0,1.87,.521,1,1);
  }else if(a===1){
    sinal(F,-2.834*d,.142,5.876,a);
    toldo(F,1);
    for(const n of D){
      bloco(F,casca,n*1.291,.631,.402,.241,1.456,.83);
      pau(F,'d4c09f',[n*1.31,1.136,.408],[0,.359,.399],.081,5);
    }
    bloco(F,caule,0,1.374,.371,3.148,.144,1.123);
    for(let m=-2;m<=2;m++){
      F.em(m*.699,3.498,1.444,0,0,.092*sin(m));
      pau(F,linho,[0,0,0],[0,-.534,0],.024);
      F.em(0,-.914,0);
      F.cor(m%2?'cedc64':'8dc75a',0,.68).chapa([[0,-.484],[.251,0],[0,.474],[-.258,0]],.062);
      F.cor('265147').chapa([[0,-.286],[.115,.04],[0,.282],[-.113,0]],.084);
      F.sai().sai();
    }
    bloco(F,'e8d496',-.31,1.54,.364,1.427,.191,.883);
    bloco(F,'bc3543',-.226,1.646,.364,.149,.038,.88);
    cesto(F,1.893,1.37,a,.926);
    sonora(F,-1.722,-.091,1.68,.752,a,3);
  }else{
    sinal(F,2.197*d,-.985,5.938,a);
    F.em(-.965*d,.083,.22,0,-.413*d);
    for(const n of D){
      F.em(n*.85,.67,.383,PI/2,0,PI/2);
      F.cor(raiz).lofa([[-.18,.783],[.173,.782],[.178,.642],[-.174,.647]],12,{t0:0,t1:0});
      for(let i=0;i<3;i++)F.em(0,0,0,0,i*PI/3).cor(linho).caixa(1.422,.099,.097,0).sai();
      F.cor(casca).lofa([[-.211,.172],[.234,.167]],7);
      F.sai();
      pau(F,casca,[n*.695,.526,-1.427],[n*.695,.086,2.54],.113,6);
    }
    bloco(F,casca,0,.616,.383,1.989,.174,.2);
    bloco(F,'9e673d',0,.695,-.309,1.463,.21,2.182);
    for(const n of D)bloco(F,'ac7443',n*.669,.914,-.312,.147,.393,2.146);
    F.em(0,.811,-.668);
    cesto(F,0,0,2,.934);F.sai().sai();
    cesto(F,1.344*d,.484,2,1.04);
    cesto(F,2.338*d,1.103,2,.795);
  }
  for(const q of D){
    feto(F,2.731*q,.021,1.948,.95,a);
    musgo(F,2.989*q,.002,-1.081,.501,a);
  }
  F.sai();
}


// Chão das clareiras acompanha o relevo da plataforma de combate.
// A veia anual de Solaelin segue o desenho do anel da árvore-mãe.
function fibras(cen){
  const F=cen.piso,a=cen.P.andar,v=cen.P.salas.find(s=>s.tipo==='arena');
  const c=cen.mata.travessias[0]?.c;
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  m.customProgramCacheKey=()=>'clareira-'+a;
  m.onBeforeCompile=s=>{
    s.uniforms.eixo={value:new T.Vector4(c?.ax||0,c?.az||0,c?.dx||0,c?.dz||1)};
    s.uniforms.anel={value:new T.Vector3(v?.cx||0,v?.cz||0,v?.plat?.[0]?.f.R||0)};
    s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader='varying vec3 vP; uniform vec4 eixo; uniform vec3 anel;\n'+ruido+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=vP.xz;
      float m=mancha(p*.52),q=mancha(p*1.65),f=mancha(p*5.12);
      vec2 u=p-eixo.xy;
      float lon=dot(u,eixo.zw),lat=dot(u,eixo.wz*vec2(1.,-1.));
      float d=distance(anel.xy,p);
      vec2 h=vec2(lat,lon);
      float palha=mancha(vec2(h.x*.66,h.y*9.636)+vec2(.17*m,.24*q));
      float linha=fract(h.y*.734-.048*m+.034*f);
      float veios=sin((d+.267*m+.087*q)*16.7)*.039;
      float junta=1.-smoothstep(.0,.029,min(linha,1.-linha));
      float madeira=step(15.,lon)*step(lon,57.)*step(abs(lat),4.)*${a===0?'1.':'0.'};
      float placa=smoothstep(.61,.79,mancha(p*.331+.26*f));
      vec3 fibra=diffuseColor.rgb*(.734+palha*.447+.178*q-.366*junta);
      vec3 base=diffuseColor.rgb*(.76+.31*m+.112*q+.175*f+veios);
      base=mix(base,base*vec3(.55,.61,.74),.683*placa);
      base*=.842+mancha(p*17.3)*.267;
      float rocha=step(13.,lon)*step(lon,54.)*step(abs(lat),5.6)*${a===1?'1.':'0.'};
      float nuvem=mancha(p*.496+q*.173);
      float filo=abs(fract((u.x+.44*u.y)*.635+nuvem*2.24+f*.065)-.5);
      vec3 veio=vec3(.43,.52,.344)*smoothstep(.702,.911,nuvem*.83+q*.29)*
        smoothstep(2.14,3.843,abs(lat)+m*.81);
      base=mix(base,base*(.92+.13*nuvem+veio)+vec3(.023,.024,.018)*(1.-smoothstep(.017,.126,filo)),rocha);
      diffuseColor.rgb=mix(base,fibra,madeira);
    `);
  };
  const mesa=new T.Mesh(F.geo(),m);
  mesa.name='Clareiras e travessias';mesa.receiveShadow=true;cen.g.add(mesa);
}
function folhagem(cen){
  const a=cen.mata.a,m=cen.mata,F=new Forma(cen.P.semente+773),S=F.S;
  // Vegetação baixa entre árvores, no pé das ribanceiras e sob a carga.
  for(let i=0;i<1280;i++){
    const x=S.entre(m.X[10],m.X.at(-11)),z=S.entre(m.Z[10],m.Z.at(-11)),d=m.margem(x,z);
    if(d<1.62||d>16||!livreDeLote(m,x,z,.82)||m.fluxo(x,z).profundidade>.01)continue;
    const y=m.altura(x,z),k=.69+.53*sin(x*.415+z*.33);
    if(k>.778){
      copa(F,x,y+.328,z,1.25*k,.887*k,a,i%2);
      const u=x+.633,v=z-.86; copa(F,u,m.altura(u,v)+.307,v,.89*k,.743*k,a,1+i%2);
    }else if(k>.27)tufo(F,x,y,z,k+.539,a);
    else pedra(F,x,y,z,1.08,.73,tons[a].pedra);
  }
  for(const s of cen.P.salas){
    const n=s.tipo==='arena'?225:63;
    for(let j=0;j<n;j++){
      const b=S.entre(0,TAU),r=s.R*S.entre(.47,1.43),x=s.cx+sin(b)*r,z=s.cz+cos(b)*r;
      if(m.fluxo(x,z).profundidade>.01)continue;
      if(geo.sd(s.f,x,z)<-.62){
        const cor=a===0?'c7ce69':a===1?'7db57f':j%2?'d18a4f':'b05d37';
        for(let k=0;k<4;k++){
          const q=x+.442*S.entre(-1,1),p=z+.44*S.entre(-1,1),y=cen.P.altura(q,p);
          const h=S.entre(.069,.242);
          if(abs(y-cen.P.altura(q,p+.24))>.006)continue;
          F.em(q,y+.023+.0036*k,p,0,S.entre(0,TAU));
          F.cor(cor).quad([0,-.028,-h],[-h*.437,0,0],[0,.022,h],[h*.43,.009,0]);F.sai();
        }
      }else if(dentroDeSerapilheira(m,x,z))tufo(F,x,m.altura(x,z),z,.716,a);
    }
  }
  const mat=ancora(cen,F);mat.name='Moitas dos barrancos';mat.castShadow=false;
}
function dentroDeSerapilheira(m,x,z){return m.margem(x,z)>.93&&livreDeLote(m,x,z,.41);}


const horas=[
  ['4894c2','9bdfcd','ffecb5','8dc4ac','ffe29a','c5eeff','739148',3.07,1.29,.0112],
  ['285774','6da1b4','b9eddc','71adbc','cbefff','baedff','63998b',2.96,1.43,.0126],
  ['35204c','985b70','ffb767','ae7174','ffd095','e2bfe4','91465f',3.08,1.37,.0082]
];
B.CENARIOS.x09=class FlorestaEterna extends B.CENARIOS.x09{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    this.lotes=montarLotes(P);
    const a=P.andar,c=P.corr[0];
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,denL:den*.78,
      bruma:den,brumaL:den*.75,dir:[-c.dz*.67+c.dx*.35,1.18,c.dx*.67+c.dz*.35],
      lua:[c.dx+c.dz*.42,.316,c.dz-c.dx*.42],tamLua:.053,sol:a!==1,corLua:luz,
      est:a===1?.41:.083,grade:{exp,sat:1.08}});
    this.k.bosque=true;
    this.mata=new Mata(P,this.lotes);
    this.piso=new Forma(P.semente+413);
    this.g.add(this.mata.chao);
    for(const p of P.luzes){p.f=.42;p.cor=[0xfee46e,0x75e9ed,0xffab67][a];}
  }
  atualiza(dt,b){
    super.atualiza(dt,b);
    const h=b?.her,p=this.riachos?.material.uniforms.uPasso.value;
    if(!p||!h)return;
    const leito=this.mata.fluxo(h.x,h.z);
    const contato=leito.profundidade>.02&&!h.ar&&leito.nivel>h.y+.018;
    const v=contato?min(1,.08+.29*hypot(h.vx||0,h.vz||0)):0;
    p.set(h.x,h.z,mist(p.z,v,min(1,dt*13)));
  }
  sala({s,F}){
    platô(this,s);marcos(this,s,F);mobiliario(this,s,F);borda(this,s,F);
  }
  ponte(c,j){margemViva(this,this.salas[c.a].F,c,j);}
  fundo(){
    this.mar.visible=false;
    fibras(this);
    this.piso=null;
    aguaViva(this);
    floresta(this);
    folhagem(this);
  }
};
})(window.BT,window.THREE);

