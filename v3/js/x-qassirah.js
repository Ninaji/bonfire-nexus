// Qassirah · O Sino Âmbar
// https://bonfiretales.com.br/mundo/regioes/qassirah/
// A impostura com a voz de Tabatha e a resposta da frota são do episódio.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const carga=[
 ['pergunta','astrolabio','copistas','fonte','ronda','relatorios','triagem'],
 ['ensaio','registro','ouvido','limpeza','massa','arquivo','resposta'],
 ['estrada','horto','patrulha','copo','cisterna']
];
// Cada tramo vem de uma aresta da planta, já sem o espaço das portas.
// Recuos retos e cunhas laterais prolongam a largura útil dos tramos curtos.
function setores(P,s){
  const pain=[];const entrada=P.corr.find(c=>c.b===s.id)||P.corr[0];
  B.Cenario.prototype.arestas.call({P},s,.074,e=>{
    for(const [u,v] of e.tr){
      const d=(u+v)*.5,t=e.yaw;
      const x=e.cx+d*cos(t),z=e.cz-d*sin(t),w=v-u;
      const rumo=atan2(x-s.cx,z-s.cz);
      const viz=P.corr.filter(c=>c.a===s.id||c.b===s.id);
      const livre=viz.reduce((a,c)=>{
        const l=(x-s.cx)*c.dz-(z-s.cz)*c.dx;
        const dir=(c.a===s.id?1:-1)*((x-s.cx)*c.dx+(z-s.cz)*c.dz);
        return dir>0?min(a,abs(l)-c.meia):a;
      },1e3);
      pain.push({x,y:s.y,z,w,t,rumo,livre,i:e.i});
    }
  });
  const loja=(k,w,d,rumo)=>{
    const q=pain.filter(v=>!v.k&&v.w>=2.3);
    function nota(v){
      const a=cos(rumo-v.rumo),larg=min(1,(v.w-.65)/w);
      const u=entrada,dist=s.R*.55+7.59;
      const tela=(x,z)=>atan2((x-s.cx)*u.dz-(z-s.cz)*u.dx,dist+(x-s.cx)*u.dx+(z-s.cz)*u.dz);
      const [x,z]=ponto(v,v.t,d*.5+.98),camera=tela(x,z),fogo=s.id===1?tela(s.aoi.x,s.aoi.z):9;
      if(k!=='poco')return 5.19*larg-7.13*abs(abs(camera)-.404)+1.1*a-2.8*max(0,.65-larg)-12*max(0,abs(camera)-.47);
      const folga=abs(camera-fogo);
      return 4.18*a+3.43*larg-.43*max(0,w*.46-v.livre)+min(.62,.057*v.w)-8*max(0,.424-folga);
    }
    const W=w+1.01,perto=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    // O recinto inteiro, com as paredes, precisa ficar de um mesmo lado
    // de cada galeria. Deslocar a bancada antes de trocar de parede.
    let melhor;
    for(const v of q.sort((a,b)=>nota(b)-nota(a))){
      const excesso=max(0,(W-v.w)/2),recuo=1.02+.92*excesso;
      function folga(l){
        let minD=100;
        for(const c of perto){
          const face=Math.sign((v.x-s.cx)*c.dz-(v.z-s.cz)*c.dx),dir=c.a===s.id?1:-1;
          let lateral=100,atras=100;
          for(const m of [W*.5,-W*.5])for(const n of [recuo,recuo+d+.34]){
            const [x,z]=ponto(v,v.t,n,m-l),u=x-s.cx,b=z-s.cz;
            lateral=min(lateral,face*(u*c.dz-b*c.dx)-c.meia);
            atras=min(atras,-dir*(u*c.dx+b*c.dz));
          }
          minD=min(minD,max(lateral,atras));
        }
        return minD;
      }
      for(const passo of [0,.54,1.17,1.84,2.57,3.18]){
        for(const lado of passo?D:[0]){
          const desvio=(passo+excesso)*lado,livre=folga(desvio);
          if(!melhor||livre>melhor.livre)melhor={v,recuo,desvio,livre};
        }
        if(melhor.livre>=(passo?.25:.65))break;
      }
      if(melhor.livre>=.25)break;
    }
    const {v,recuo,desvio}=melhor,t=v.t+PI;
    const [x,z]=ponto(v,v.t,recuo+d*.5,-desvio);
    const p={k,x,z,y:s.y,t,w,d,r:hypot(w,d)*.5+.02,h:.34,id:s.id,recuo,desvio};
    Object.assign(v,{k,lote:p});P.veus.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  const a=P.andar;
  if(!s.id&&a<2){
    const [nome,w,d]=[['deposito',14.76,7.14],['camara',12.25,6.1]][a];
    loja(nome,w,d,rumo+(a===1?-1:1)*.74);
  }
  if(a===2&&s.tipo==='arena')loja('poco',16.4,13.4,rumo-.086);
  // O serviço fica na frente oposta ao ingresso, junto à respectiva carga.
  const obra=carga[P.andar][s.id],eixo=!s.id?rumo+(P.andar===1?1:-1)*.96:
    s.tipo==='guarnicao'?fundo-.43:s.id===1?rumo+1.14:fundo+1.27;
  const frente=pain.filter(v=>!v.k&&v.w>2.21).sort((a,b)=>
    cos(eixo-b.rumo)-cos(eixo-a.rumo)+.11*(min(b.w,8)-min(a.w,8)))[0];
  if(frente)frente.obra=obra;
  if(s.saida){
    for(const v of pain){
      const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-fundo);
      if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
      v.saida={esq:lim((-2.68-base)/dt,-v.w*.5,v.w*.5),dir:lim((2.68-base)/dt,-v.w*.5,v.w*.5)};
    }
  }
  const zonas=[
    [['ardosia','mapa'],['solar','ampulheta'],['tinta','pena'],['vasos','livro'],['guarda','equipamento'],['arquivo','tinta'],['sino','etiquetas']],
    [['temperatura','tinta'],['registros','etalones'],['sonda','escuta'],['pia','vasos'],['guarda','balanca'],['arquivo','mapa'],['sino','som']],
    [['torre','mapa'],['folhas','vasos'],['guarda','cargas'],['fonte','taca'],['santuario','correntes']]
  ];
  {
    const lote=pain.find(v=>v.k);
    const torno=pain.filter(v=>{
      if(v.k||v.saida||v.w<=4.01)return false;
      if(!lote)return true;
      const p=lote.lote;
      for(const d of D){
        const [x,z]=ponto(v,v.t,3.69,.5*v.w*d);
        const dx=x-p.x,dz=z-p.z;
        if(abs(dx*cos(p.t)-dz*sin(p.t))<p.w*.5+1.24&&abs(dx*sin(p.t)+dz*cos(p.t))<p.d*.5+p.recuo+.19)return false;
      }
      return true;
    });
    for(const [i,modelo] of zonas[P.andar][s.id].entries()){
      const lado=s.id===1&&i===0&&P.andar===0?rumo-.61:(!s.id?eixo:rumo)+(i?.88:-.64);
      const nota=v=>cos(lado-v.rumo)*3+.23*min(v.w,10)+(i===0&&v.obra?.83:0);
      const q=torno.filter(v=>!v.modelo).sort((a,b)=>nota(b)-nota(a))[0];
      if(q)q.modelo=modelo;
    }
  }
  return {pain,frente,eixo,obra};
}
// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P){
  // A planta já assentou fontes e postos de serviço.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const medina=P.veus={lotes:[],salas:[]};
  for(const s of P.salas){
    const h=setores(P,s);medina.salas.push(h);
    const ang=h.frente?.rumo??h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const reserva=anteriores.filter(o=>geo.sd(s.f,o.x,o.z)<0),propostas=[];
    const opcoes=(p,r,t,g,vivo,ajuste=0,final=false)=>{
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(3.19,s.R*.42)-.67*ajuste)return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<c.w+r+max(0,.66-ajuste*.264)))return;
      const q={x,z,r,t};
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(nicho&&cos(t-nicho.rumo)>0&&abs(sin(t-nicho.rumo)*d)<r+min(nicho.w*.43,3.17)-1.32*ajuste)return;
      if(vivo){
        q.passo={x:x-1.32*u,z:z-1.32*v};
        if(s.id&&s.aoi&&metros(q.passo,s.aoi)<(s.aoi.fonte?2.269:1.627))return;
      }
      if((final?reserva:pos).some(b=>metros(q,b)<r+b.r+(final?1.31:.163)||q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
         p.luz&&b.luz&&metros(q,b)<3.76))return;
      q.luz=!!p.luz;
      return q;
    };
    const assentar=(p,r,t,grupo,borda=0)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3]){
       for(const g of (vivo?[borda,.632,.28,1.81,3.21]:p.luz?[.337,.683,2.411,3.367]:[borda,.622,1.81,3.38,4.5])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      pos.push(q);
      propostas.push({p,r,q,grupo});
    };
    const perto=({p,r,q:origem},limite=Infinity)=>{
      const vivo=p.vivo,folga=s.saida&&p.t==='biombo'?1.37:1.31;
      const recuo=max(folga,-geo.sd(s.f,origem.x,origem.z)-r);
      const d=hypot(origem.x-s.cx,origem.z-s.cz);
      // Mantém o lugar de cada peça livre. Quando há conflito, compara
      // deslocamentos na mesma direção e dos dois lados da posição inicial.
      let q,custo=limite;
      const recuos=[folga,1.81,2.41,3.11,3.82,4.51,5.21,6.02,7.11];
      if(recuo>folga)recuos.unshift(recuo);
      for(const ajuste of [0,2,3]){
        if(q&&(custo<=5||ajuste===3)||ajuste===3&&limite<Infinity)break;
        const n=ajuste===3?720:ajuste===2?288:144;
        if(ajuste===3)for(let g=folga+.08;g<8;g+=.08)recuos.push(g);
        for(let i=0;i<n;i++){
          const a=(i%2?1:-1)*ceil(i/2)*TAU/n;
          if(d*(cos(a)<0?1:abs(sin(a)))>=custo)break;
          for(const g of recuos){
            if(abs(g-recuo)>custo)continue;
            const u=opcoes(p,r,origem.t+a,g,vivo,ajuste,true);
            if(!u)continue;
            const m=metros(origem,u);
            if(m<custo){q=u;custo=m;}
            if(custo<1e-7)break;
          }
        }
      }
      if(q)q.custo=custo;
      return q;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago')assentar(grandes.shift(),fixos.find(o=>o.t==='lago').r,ang+PI,'viveiro');
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),lado=(s.id+r)%2===0?1:-1;
      const a=ang+[.216,-1.316,2.673][r];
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
    // O registro e o tanque têm precedência. Antes de afastar uma peça
    // do grupo, tenta abrir espaço movendo só um vizinho. Se tiver que
    // trocar de lado, divide com ele o deslocamento mais longo.
    const ordem=propostas.slice().sort((a,b)=>!!a.p.vivo-!!b.p.vivo||
      (s.tipo==='santuario'?b.r-a.r:0));
    if(s.tipo==='arena')ordem.sort((a,b)=>cos(b.q.t-portas[0].t)-cos(a.q.t-portas[0].t));
    const base=reserva.length;
    for(const [i,item] of ordem.entries()){
      let v=perto(item);
      const limite=!v?Infinity:v.custo>12 ? .8*v.custo : 5;
      if(!v||v.custo>5)for(let j=i-1;j>=0;j--){
        const u=ordem[j];
        if(!u.p.t||u.p.t==='lago'&&!item.p.luz||metros(u.lugar,item.q)>limite+u.r+item.r)continue;
        reserva.splice(base+j,1);
        const q=perto(item,limite);
        if(q){
          reserva.push(q);
          const outro=perto(u,u.p.t==='lago'?5:limite);
          reserva.pop();
          if(outro){u.lugar=outro;v=q;}
        }
        reserva.splice(base+j,0,u.lugar);
        if(v&&v.custo<limite)break;
      }
      if(!v)throw Error('Sem reserva em '+P.semente+'/'+P.andar+'/'+s.id);
      reserva.push(v);
      item.lugar=v;
    }
    for(const {p,r,grupo,lugar:q} of propostas){
      const vivo=p.vivo;
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      const o=P.obstaculo(p.x,p.z,r,{t:p.vivo?'quebra':p.t||'aoi'});
      if(p.vivo)p.ob=o;
    }
    if(!s.id){s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);}
  }
}


const marfim='fff1c6',turquesa='117f84',azul='134364',tijolo='b55545',arcada='ebca8d',esmalte='2c958b',azulejo='115471',jade='85e3dd';
function ferradura(F,x,y,z,w,h,e,cor,tom,n=10,b=.38){
  F.em(x,y,z);
  const ponto=(i,r)=>{
    const t=(i/n-.5)*PI;
    return [sin(t)*(w+r),cos(t)*(h+r-.26*abs(sin(t)))];
  };
  for(let i=0;i<n;i++){
    F.cor(i%2?cor:tom).chapa([ponto(i,0),ponto(i,e),ponto(i+1,e),ponto(i+1,0)],i%2?b:b+.05);
  }
  F.sai();
}
function muxarabi(F,x,y,z,w,h,tipo,tom){
  F.em(x,y,z);
  const cor=tipo?'393036':'613739';
  const H=.4*h,W=w*.5;
  F.cor(cor).chapa([[-W,-H],[W,-H],[W,H*.51],[W*.79,H*.95],[0,H*1.53],[-W*.79,H*.95],[-W,H*.51]],.168);
  if(tipo){
    const n=max(2,round(w/.414));
    for(let i=1;i<n;i++)bloco(F,madeira,w*(i/n-.5),0,.118,.073,h*.84,.13);
    for(const v of D)bloco(F,'94502f',0,.214*h*v,.15,w+.04,.112,.11);
  }else{
    for(const d of D)bloco(F,tom,d*w*.217,-.26*H,.116,w*.412,H*1.37,.105,.231);
    ferradura(F,0,H*.48,.144,W*.965,H*.99,.117,marfim,tom,6,.194);
  }
  bloco(F,'864739',0,-H-.068,.187,w+.35,.184,.533);
  F.sai();
}
function pano(F,w,y,base,prof,cor,faixa,dist=.37){
  const n=max(4,2*round(w*.59)),L=w/n;
  const pt=(i,t)=>[i*L-w*.5,y-.46*t-.343*sin(t*PI)-.21*sin(i*PI/n),base+t*prof];
  for(let i=0;i<n;i++){
    F.cor(i===0||i===n-1?faixa:cor);
    for(let j=0;j<4;j++){
      const p=[pt(i,j/4),pt(i,(j+1)/4),pt(i+1,(j+1)/4),pt(i+1,j/4)];
      F.quad(...p);F.quad(...p.reverse());
    }
    const a=pt(i,1),b=pt(i+1,1);
    const P=[a,b,[b[0],b[1]-dist*.58,b[2]+.038],[(a[0]+b[0])*.5,(a[1]+b[1])*.5-dist*.637,b[2]+.072],[a[0],a[1]-dist*.58,a[2]+.038]];
    for(let j=1;j<4;j++)F.tri(P[0],P[j+1],P[j]);
  }
  for(const t of [0,1]){
    const p=[];
    for(let i=0;i<=n;i++)p.push(pt(i,t));
    F.cor(madeira).curva(p,.067,5);
  }
  for(const d of D){
    const x=d*w*.5;
    pau(F,madeira,[x,y-.46,base+prof],[x,y-1.83,base],.094,5);
  }
}
function palmeira(F,x,y,z,t,h=7.6,muro=0){
  F.em(x,y,z,0,t);
  const topo=muro?-1.18:-.42;
  const tronco=[[0,-.21,0],[muro?.151:.38,h*.27,0],[muro?-.298:.21,h*.64,.08],[topo,h,.13]];
  F.cor('814029').curva(tronco,.33,7);
  for(let i=0;i<10;i++){
    const f=i/10*3;
    const X=j=>mist(tronco[floor(f)][j],tronco[floor(f)+1][j],f%1);
    F.em(X(0),X(1),X(2)).cor('b66e38').lofa([[-.09,.308],[.128,.429],[.176,.391]],7);F.sai();
  }
  F.em(topo,h,.13);
  const lado=Math.sign(muro);
  const folga=abs(muro)-lado*(topo*cos(t)+.13*sin(t))-(lado>0?1.64:.834);
  for(let j=0;j<10;j++){
    const ang=j*2.399,esc=.82+.14*sin(j*.7);
    // As palmas próximas à fachada sobem em direção à luz antes do toldo.
    // Reserva inclusive a aba do caixilho, sem truncar a ponta das folhas.
    const frente=lado*sin(t+ang),ladoFolha=lado*cos(t+ang);
    F.em(0,0,0,0,ang,muro?0:(j%3)*.024,esc);
    const P=[[0,0],[.901,j%2?.94:.639],[2.191,j%2?1.161:.665],[3.444,j%2?.79:.128],[4.197,j%2?.24:-1.021]];
    for(let a=0;a<4;a++)for(const d of D){
      const borda=(i,x)=>{
        const u=x*d*[.011,.483,.537,.294,.011][i],v=P[i][1]-x*.164,l=P[i][0];
        const avanco=(u*ladoFolha+l*frente)*esc;
        if(!muro||avanco<folga*.528)return [u,v,l];
        const excedente=avanco-folga*.528;
        const curva=excedente*excedente/(excedente+.472*folga)/esc;
        return [u-ladoFolha*curva,v+.78*curva,l-frente*curva];
      };
      const q=[borda(a,0),borda(a+1,0),borda(a+1,1),borda(a,1)];
      F.cor(d>0?(j%2?'768138':'3c682c'):(j%2?'538143':'235f39'));F.quad(...q);F.quad(...q.reverse());
    }
    F.sai();
  }
  for(const d of D)F.em(d*.279,-.24,.151).cor('964021').bola(.38,.65,.38,5,3).sai();
  F.sai().sai();
}
function saco(F,x,y,z,e=1,cor='cc9358'){
  F.em(x,y,z,0,0,0,e);
  F.cor(cor).lofa([[-.034,.491],[.29,.63],[.861,.566],[1.17,.312],[1.28,.137],[1.46,.331]],8);
  F.cor('794130').lofa([[1.19,.242],[1.27,.236]],7);
  F.cor('63433a').lofa([[1.422,.199],[1.484,.228]],7);
  F.sai();
}
function tonel(F,x,y,z,k=1,cor='8a502d'){
  F.em(x,y,z,0,0,0,k);
  F.cor(cor).lofa([[0,.722],[.991,.832],[1.92,.722]],10);
  for(const j of [0,1,2]){
    const h=.126+.808*j,r=j===1?.872:.781;
    F.cor('434050',.29).lofa([[h,r],[h+.125,r]],10,{t1:0,t0:0});
  }
  F.cor('bc8353').lofa([[1.914,.649],[1.947,.649]],10);
  F.sai();
}
function caixa(F,x,y,z,k,cor='9b5c38'){
  F.em(x,y,z,0,0,0,k);
  bloco(F,cor,0,.675,0,1.51,1.35,1.507);
  for(const v of D){
    bloco(F,'693e32',0,.68+v*.562,.769,1.58,.16,.088);
    bloco(F,'b6804e',v*.658,.69,0,.18,1.404,1.545);
  }
  pau(F,'543031',[-.624,.146,.808],[.65,1.2,.808],.091,4);
  F.sai();
}
function mesa(F,w,y,z,d,c,altura=.172){
  const x=w*.5-.245;
  bloco(F,c,0,y-altura*.5,z,w,altura,d);
  for(const v of D)for(const q of D)
    bloco(F,madeira,v*x,y*.5-.086,z+q*(d*.5-.151),.205,y-.116,.198);
  bloco(F,madeira,0,y*.27,z,w-.34,.163,.156);
  for(const v of D)bloco(F,madeira,x*v,y*.27,z,.153,.143,d-.19);
}
function ordem(F,x,y,z,t=0,k=1){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'efca87',0,.062,0,.916,.146,.694);
  bloco(F,linho,0,.149,0,.903,.052,.725);
  bloco(F,'96392e',.147,.176,0,.138,.017,.739);
  F.em(.15,.188,.22);
  F.cor('b72d27',.141,.232).lofa([[-.017,.134],[.052,.119]],8);
  F.sai().sai();
}
function selo(F,x,y,z,r=.32){
  F.em(x,y,z,0,0,0,r);
  F.cor('993531').lofa([[0,1],[.36,1],[.43,.77]],9);
  F.cor('c98b4d',.23).lofa([[.396,.86],[.74,.809],[.92,.341]],9);
  F.cor('413038').lofa([[.89,.314],[1.91,.41],[2.24,.73],[2.68,.46]],8);
  F.sai();
}
function balanca(F){
  bloco(F,aco,0,.094,0,.792,.234,.734);
  bloco(F,cobre,0,1.086,0,.184,2.1,.19);
  const y=2.16;
  pau(F,aco,[-1.29,y-.147,0],[1.29,y+.147,0],.096,6);
  F.em(0,y,.031,PI/2).cor(luz,.24,.112).lofa([[-.16,.194],[.186,.194]],8);F.sai();
  for(const d of D){
    const x=d*1.19,b=y+.13*d;
    for(const r of [-1,0,1]){
      const a=r*TAU/3;
      pau(F,linho,[x,b,0],[x+.513*sin(a),b-1.183,.513*cos(a)],.031);
    }
    F.em(x,b-1.298,0).cor('d6984b',.44).lofa([[-.08,.176],[.092,.567],[.174,.577]],10);
    if(d<0)F.cor('483638').lofa([[.16,.287],[.53,.21],[.574,.253]],6);
    else for(const r of D)F.em(.21*r,.348,0).cor(r>0?'eaa135':'9bc546').bola(.242,.203,.196,7,4).sai();
    F.sai();
  }
}
function escudo(F,x,y,z,k,tom='14636c'){
  F.em(x,y,z,0,0,0,k);
  const L=[[-.754,.954],[.754,.954],[.643,-.31],[0,-1.01],[-.643,-.31]];
  F.cor('d6985b',.47).chapa(L,.143);
  F.em(0,.04,.094).cor(tom).chapa(L.map(([x,y])=>[.83*x,.846*y]),.093);
  F.cor('d8ae6d').chapa([[-.076,.689],[.076,.689],[.072,-.611],[0,-.774],[-.073,-.611]],.157);
  bloco(F,linho,0,.189,.109,.74,.121,.087);F.sai().sai();
}
function lança(F,x,y,z,h,cor='bec4ba'){
  pau(F,madeira,[x,y,z],[x,y+h,z],.076,6);
  F.em(x,y+h,z).cor(cor,.52,.146).chapa([[-.181,.217],[0,.947],[.181,.217],[0,-.076]],.15);F.sai();
}

function anfora(F,x,y,z,r,tom){
  F.em(x,y,z,0,0,0,r);
  F.cor(tom).lofa([[-.04,.39],[.77,.665],[1.105,.582],[1.318,.258],[1.568,.242]],9,{t1:0});
  F.cor(marfim).lofa([[.835,.657],[.958,.631]],9,{t0:0,t1:0});
  F.cor('e7954a').lofa([[1.479,.253],[1.604,.332],[1.636,.251],[1.519,.201]],9,{t0:0,t1:0});
  F.cor('301b26').lofa([[1.511,.213],[1.588,.246]],9);
  for(const d of D)F.cor(tom).curva([[.18*d,1.428,0],[.624*d,1.42,0],[.605*d,1.212,0],[.517*d,1.016,0]],.066,4);
  F.sai();
}
function lume(F,x,y,z,s=1,c=luz){
  F.em(x,y,z,0,0,0,s);
  F.cor(aco,.26).lofa([[-.45,.12],[-.37,.29],[-.24,.26]],6);
  F.cor(c,0,2.36).lofa([[-.245,.21],[.24,.27]],6);
  F.cor(aco,.25).lofa([[.236,.348],[.318,.35],[.482,.112],[.62,.058]],6);
  for(const v of D)pau(F,madeira,[v*.184,-.279,.085],[v*.242,.27,.094],.031,4);
  F.sai();
}
function movel(cen,base,x,y,z,nome,fn){
  const F=new Forma(49);fn(F);
  const m=L.ancora(cen,F);
  m.position.set(x,y,z).applyMatrix4(base.M);
  m.quaternion.setFromRotationMatrix(base.M);
  m.name=nome;
  return m;
}

function embasamento(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.017);
  for(const [x,y,cor] of a!==1?[[.127,-.084,'d7b583'],[.144,-.482,'2f686f'],[.148,-.622,'ebd59d'],[.149,-16.183,'ac8262']]:[[.54,-.054,a===2?'485257':'80614e'],[.62,-.313,'624447'],[.724,-.84,'785042'],[5.77,-3.65,'433239'],[9.11,-10.18,'40323b']]){
    const l=ring(x,y);
    for(let j=0;j<l.length;j++){
      const i=(j+1)%l.length,Q=[r[j],r[i],l[i],l[j]];
      if((r[i][2]-r[j][2])*(l[i][0]-r[j][0])<(r[i][0]-r[j][0])*(l[i][2]-r[j][2]))Q.reverse();
      F.cor(cor).quad(...Q);
    }
    r=l;
  }
}
function pisoDaEscada(cen,s,K,pad,cor,base,superior){
  cen.poligono(K,s.f,s.y,cor,pad);
  const p=s.plat[0],n=14,step=p.h/n;
  K.o=5;
  let A=geo.afasta(p.f,p.rampa),antes=s.y;
  for(let i=0;i<n;i++){
    const B=geo.afasta(p.f,p.rampa*(1-(i+1)/n)),h=s.y+step*(i+.5);
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length,a=A[j],b=A[k],c=B[k],d=B[j];
      const P=(a,y)=>[a[0],y,a[1]];
      K.cor(i%2?'ccb58c':'c3a384').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(base).quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
    }
    antes=h;A=B;
  }
  cen.poligono(K,p.f,antes,superior,7);
}


// A face inteira de uma parede, inclusive sua mobília, abre para a câmera
// quando esta cruza o plano. A fachada continua intacta no enquadramento oposto.
function recorte(cen,s,F,w,fn){
  const ini=F.p.length/3;
  fn();
  const a=sin(w.t),b=cos(w.t);
  cen.cortes[s.id].push({ini,fim:F.p.length/3,plano:[a,b,w.x*a+w.z*b]});
}
function preparar(cen,q){
  const a=cen.P.andar,m=q.solido,ant=m.onBeforeCompile;
  const g=q.m.geometry, atributos=new Float32Array(g.attributes.position.count*3);
  for(const p of cen.cortes[q.s.id])for(let i=p.ini;i<p.fim;i++)atributos.set(p.plano,i*3);
  g.setAttribute('parede',new T.BufferAttribute(atributos,3));
  m.customProgramCacheKey=()=>'reboco-qassirah-'+a;
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;');
    if(a===1)s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.215; float tre=');
    s.fragmentShader='varying vec3 vFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 N=vFace.xy;
      float pg=dot(cameraPosition.xz,N)-vFace.z;
      float pf=dot(uFoco.xz,N)-vFace.z;
      if(dot(N,N)>.75&&uFoco.w>0.&&pf<.4&&pg>-.38&&distance(vW.xz,uFoco.xz)<16.)discard;
      if(vAux.w>8.){
        vec2 X=vec2(dot(vW.xz,vec2(N.y,-N.x)),vW.y);
        float dx=vAux.w<9.5?1.59:1.12;
        vec2 tex=X/vec2(dx,.66*dx);tex.x+=.47*mod(floor(tex.y),2.);
        vec2 f=abs(fract(tex)-.5); float ve=max(f.x,f.y);
        vec2 ix=floor(tex);float r=fract(17.31*fract(ix.x*.45712+ix.y*.6951));
        float luz=.884+.26*r+.077*sin(dot(X,vec2(1.31,3.72)));
        float g=1.-smoothstep(.018,.097,fwidth(ve));
        luz*=1.-g*.46*smoothstep(.457,.5,ve);
        diffuseColor.rgb*=luz;
      }`);
  };

  // A areia prensada é fosca. As marcas de hora atravessam a faixa externa do
  // Jardim, no próprio material do chão, para não cobrir os avisos da luta.
  // A cidade usa um programa de piso. Cada material informa a sala e o andar.
  const base=q.piso.onBeforeCompile,raio=Number(q.s.R.toFixed(3));
  q.piso.customProgramCacheKey=()=>'vale';
  q.piso.onBeforeCompile=function(s){
    base.call(this,s);
    s.uniforms.uRaioSala={value:raio};
    s.uniforms.uPavimento={value:a};
    s.uniforms.uMarcasDaHora={value:a!==0||q.s.id===1||q.s.id===2||q.s.id===5};
    s.fragmentShader='uniform int uPavimento; uniform float uRaioSala; uniform bool uMarcasDaHora;\n'+s.fragmentShader.replace('float poca=pedra?', 'float poca=false?')
      .replace('// veias da bruma',`
        if(!ponte&&uMarcasDaHora){
          float passo=dO/uRaioSala, rumo=atan(c.y,c.x)/6.2831853+.125;
          if(uPavimento==0){
            float dist=abs(fract(rumo*24.0+.5)-.5);
            float linha=1.-smoothstep(.014,.041,dist);
            float indice=abs(fract(8.*rumo+.5)-.5);
            float miolo=smoothstep(.41,.53,passo);
            float arco=abs(passo-.68);
            float corte=max(1.-smoothstep(.005,.012,abs(arco-.024)),linha*step(arco,.092));
            float guia=1.-smoothstep(.003,.009,indice);
            float tinta=smoothstep(.6,.79,passo)*(1.-smoothstep(.8,.88,passo));
            float fio=max(corte*.84,guia*miolo*step(passo,.907));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.04,.169,.174),max(tinta*.42,fio)*(.83+gr*.213));
          }else{
            float caixa=abs(fract(c.x*.41666+c.y*.41666)-.5)+abs(fract(c.x*.41666-c.y*.41666)-.5);
            float fita=1.-smoothstep(.46,.64,abs(passo-.69)*18.);
            float risco=1.-smoothstep(.035,.104,abs(caixa-.47));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.121,.157),fita*(.76-.66*risco));
          }
        }
        // veias da bruma`);
  };
}

// A cidade sobe do vale até o arquivo. O corpo central da Biblioteca, mais
// largo e baixo que as torres, aparece entre elas do pátio do abrigo.
function torre(F,x,y,z,k,cor,alto=1,aberta=true){
  F.em(x,y,z,0,0,0,k);
  const h=alto*21.17;
  F.cor(cor).lofa([[-11,4.16],[1.63,4.09],[2.84,3.52],[h-2.24,3.19],[h-.712,3.93],[h+.229,3.852]],8);
  F.cor('175669').lofa([[h-1.459,3.681],[h-.731,4.1],[h+.151,4.093]],8);
  F.cor(marfim).lofa([[h+.079,4.182],[h+.475,4.26]],8);
  F.cor('136c78').lofa([[h+.421,3.641],[h+6.391,3.414],[h+6.819,3.724]],8);
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,(j+.5)*PI*.25);
    bloco(F,'254054',0,h+2.822,3.274,1.799,4.728,.172);
    bloco(F,linho,1.122,h+3.471,3.29,.368,6.192,.527);
    bloco(F,'ecab66',0,h+2.311,3.381,.984,2.841,.093,.272);
    if(aberta)for(let i=0;i<2;i++)bloco(F,aco,0,h-4.614-i*4.233,3.172,.574,2.471,.485);
    F.sai();
  }
  F.cor('f7deaf').lofa([[h+6.357,3.948],[h+6.916,3.974]],8);
  F.cor('124865').lofa([[h+6.825,4.348],[h+7.486,4.092]],8);
  F.cor('159f9b',.174,.078).lofa([[h+7.41,4.067],[h+8.12,3.417],[h+15.393,.326]],8);
  F.cor('2d6068',.34).lofa([[h+15.258,.491],[h+16.672,.192],[h+18.127,.109]],6);
  F.sai();
}
function escada(F,x,y,z,w,h,L,n,cor){
  const p=h/n,d=L/n;
  for(let j=0;j<n;j++){
    const u=(n-j)*p;
    bloco(F,cor,x,y+u*.5-.37,z+(j+.5)*d,w,u+.74,d+.001);
  }
  for(const t of D){
    const seta=x+t*w*.5;
    pau(F,marfim,[seta,y+h+.568,z],[seta,y+.51,z+L],h<5.66?.134:.317,6);
    for(const k of [0,.518,1])bloco(F,'ae805b',seta,y+h*(1-k)*.5+.162,z+L*k,.858,h*(1-k)+1.28,.832);
  }
}
function biblioteca(cen,F,x,z){
  const ag=cen.P.andar===0,y=ag?19.5:11.5;
  cen.sinais.biblioteca={x,y,z};
  F.em(x,y,z);
  bloco(F,'a67d63',0,-18.47,-5.1,116,36.889,46);
  bloco(F,'d5ad7f',0,-.937,-5.1,117.243,1.831,47.07);
  bloco(F,'227576',0,-1.618,-4.878,118.092,.597,47.44);
  bloco(F,'d8b277',0,5.45,-6,81,11.937,27.448);
  bloco(F,'f3d4a3',0,11.348,-6.167,82.391,1.021,28.342);
  bloco(F,'146770',0,11.978,-6.167,82.76,.413,28.671);
  bloco(F,'b9815c',0,16.9,-7.82,55.18,9.713,20.78);
  bloco(F,'164c61',0,21.836,-7.82,56.37,1.022,21.87);
  bloco(F,'dfc99e',0,22.545,-7.82,56.58,.51,22.25);
  for(const d of D){
    torre(F,d*34,0,6.173,1.112,'eab77e',d>0?1.11:.921);
    torre(F,d*53,0,-8.71,.854,'cca67c',1.19);
    for(let i=0;i<4;i++){
      F.em(d*(11.56+5.25*i),0,7.637);
      bloco(F,'4c3937',0,3.301,0,4.271,6.817,1.341);
      ferradura(F,0,6.423,.705,1.81,2.822,.511,marfim,'b37255',6,.84);
      for(const c of D)bloco(F,'fed195',c*2.126,3.128,.653,.643,6.821,.896);
      F.sai();
    }
    for(let i=0;i<5;i++){
      const u=9.544+3.757*i;
      bloco(F,aco,d*u,16.291,2.781,2.281,6.695,.473);
      bloco(F,'d3a67a',d*u,16.284,3.087,.345,6.818,.566);
    }
    for(let i=0;i<5;i++)bloco(F,'ac7652',d*(16.45+i*8.544),-13.405,18.324,2.91,26.55,1.698);
    F.em(d*25.158,-.041,13.7,0,d*.64);
    astrolabio(F,0,0,0,1.685);F.sai();
  }
  torre(F,7.759,21.212,-8.7,1.193,'d2ac73',.937);
  bloco(F,'edd9b6',0,12.542,4.371,17.279,25.419,15.44);
  bloco(F,azul,0,25.345,4.371,18.391,1.12,16.413);
  bloco(F,'4a3336',0,6.995,12.334,10.898,14.266,.709);
  ferradura(F,0,13.147,12.397,5.06,6.684,1.449,turquesa,azul,12,1.888);
  for(const d of D)bloco(F,azul,d*5.838,6.36,12.46,1.412,13.53,1.772);
  estrela(F,0,22.704,12.242,3.541,'eda447');
  const h=y+4.737;
  escada(F,0,-h,18.267,17.113,h,28.042,36,'d9b786');
  for(const d of D){
    const x=d*13.842;
    bloco(F,'408f95',x,-h*.5,19.261,5.18,h,1.638,.081);
    for(const r of D)bloco(F,marfim,x+r*2.654,-h*.5,19.174,.694,h+.384,2.088);
    bloco(F,'358888',x,-h,34.768,5.648,.229,30.134);
  }
  F.sai();
}
function escola(F,x,y,posZ,t,w,h,d,k){
  F.em(x,y,posZ,0,t);
  bloco(F,['bf8762','dba47c','c78d63','e1be8e'][k%4],0,h*.5-.38,0,w,h+.692,d);
  bloco(F,'d5b583',0,h-.446,0,w+.419,.876,d+.472);
  bloco(F,k%2?azul:turquesa,0,h+.108,0,w+.791,.413,d+.847);
  bloco(F,marfim,0,h+.427,0,w+.363,.282,d+.458);
  bloco(F,'624039',0,1.897,d*.5,2.013,3.854,.642);
  for(const i of D){
    muxarabi(F,w*.289*i,h*.47,d*.5+.058,w*.163,2.716,k%2,'ffbc62');
    F.em(w*.5*i,h*.533,0,0,i*PI/2);
    muxarabi(F,0,0,.054,2.08,2.272,1,'d59441');
    bloco(F,'985736',0,1.618,.151,2.755,.174,.547);
    bloco(F,'154d5b',0,1.844,.182,2.884,.254,.741);
    for(const l of D)bloco(F,'e3b37e',l*1.123,0,.143,.194,2.982,.381);
    F.sai();
  }
  const z=d*.5;
  bloco(F,'442f30',0,1.681,z+.142,2.236,3.075,.64);
  bloco(F,'754335',0,1.721,z+.364,.117,3.173,.351);
  for(const d of D){
    bloco(F,'ac7843',d*1.06,1.523,z+.275,.248,3.283,.563);
    bloco(F,'ffe2a7',d*1.097,2.934,z+.388,.363,.213,.531);
    bloco(F,'a16736',d*.53,1.031,z+.459,.963,.184,.131);
    F.em(d*.29,1.426,z+.518).cor('d7a450',.31).bola(.085,.11,.08,5,3);F.sai();
  }
  ferradura(F,0,3.086,z+.411,.985,.645,.346,arcada,marfim,8,.421);
  bloco(F,arcada,0,.146,z+.761,2.739,.294,1.424);
  bloco(F,marfim,0,.097,z+1.757,3.016,.194,.669);
  if(k%2===1)pano(F,w*.504,4.331,z+.079,2.733,azul,arcada);
  if(k%3===0)bloco(F,'d2aa8b',-w*.14,h+1.978,-d*.157,w*.59,2.941,d*.611);
  F.sai();
}
function paisagem(cen){
  const F=new Forma(806),P=cen.P,S=P.salas,a=P.andar;
  const pts=S.flatMap(s=>s.f.pts);
  const xmin=min(...pts.map(q=>q[0])),xmax=max(...pts.map(q=>q[0]));
  const zmin=min(...pts.map(q=>q[1])),zmax=max(...pts.map(q=>q[1]));
  const xmed=.5*(xmin+xmax),zmed=.5*(zmin+zmax),norte=zmin-64.18;
  const alvo=S[3],xlib=lim(alvo.cx+.616*(S[0].cx-alvo.cx),xmin+16,xmax-16);
  bloco(F,'cca26a',xmed,-7.733,zmed,942,5.883,882);
  biblioteca(cen,F,xlib,norte);
  
  for(const d of D){
    const x=d<0?xmin-51:xmax+51,t=-d*PI*.5;

    F.em(x+d*(a===2?28:0),-4.85,zmed,0,t);
    const w=zmax-zmin+93;
    bloco(F,'c59870',0,1.726,-16.693,w,12.327,8.718);
    bloco(F,'e7cda0',0,7.689,-16.631,w+.066,.986,9.293);
    for(let j=0;j<5;j++)torre(F,(j/4-.5)*(w-5),0,-16.662,.591+j%2*.064,'dba070',.681);
    // Ruelas ao longo da face interna da muralha. Soleiras a +3,65 cm
    // da areia, abaixo do último degrau mesmo no menor dos socos de adobe.
    const rua=(a===2?3:7)*w/8.737+13.626;
    bloco(F,'b4774e',0,-.158,28.367,rua,.506,6.452);
    for(const r of D){
      bloco(F,'f1c080',0,.036,28.367+r*2.791,rua+.011,.192,.672);
      bloco(F,'a1563d',0,.033,28.367+r*2.211,rua+.009,.147,.304);
    }
    for(let j=0;j<8;j++){
      const q=(j-3.5)*w/8.737,dist=12.447+6.137*cos(j*2.23+d),h=1.271+1.772*(1+sin(j*3.8-d));
      if(a===2&&(d>0&&(j===3||j===4)||j<2||j>=6))continue;
      bloco(F,'ae845f',q,h*.5-.521,1.186,22.994,h+1.029,35.877);
      escada(F,q,0,18.995,4.876,h,6.343,8,'dcb786');
      // O cobre nos canteiros marca as chegadas ao passeio das escolas.
      bloco(F,'e4ac72',q,.024,28.277,5.432,.238,6.188);
      for(const lado of D){
        const m=q+4.293*lado;
        bloco(F,'974f34',m,.281,25.803,2.064,.761,2.652);
        bloco(F,'d8854f',m,.618,25.803,2.187,.258,2.755);
        bloco(F,'598354',m,.772,25.803,1.884,.119,2.471);
        if((lado<0)===(j%2===1))palmeira(F,m,.8,25.796,d*(j+.14),4.865+h*.311);
        else roseira(F,m,.8,25.803,1.136,j%2?'f0a13a':'c45350');
      }
      escola(F,q,h,3.447,.171*sin(j*3),14.679+(j%3),6.971+5.188*(j%2),14.011,j+(d===1?1:0));
      if(j%2===1)palmeira(F,q+7.511,h,13.184,.819,7.026+h);
    }
    F.sai();
  }
  const eixo=S[0].cx;
  for(const d of D){
    const L=d<0?eixo-xmin+68:xmax-eixo+68;
    bloco(F,'bf906f',eixo+d*(L*.5+5.411),.835,zmax+50.11,L,11.624,7.448);
    bloco(F,marfim,eixo+d*(L*.5+5.411),6.53,zmax+50.13,L,.683,8.428);
    torre(F,eixo+d*8.319,-4.817,zmax+50, .882,'deb77e',.61);
    for(let i=12;i<L-5;i+=11.754){
      bloco(F,'ac785b',eixo+d*i,.764,zmax+46.218,1.974,11.818,2.277);
      // Capitel com 18,45 cm de encaixe no fuste e 10,2 cm acima da capa contínua.
      bloco(F,'d6aa77',eixo+d*i,6.731,zmax+46.218,2.039,.485,2.474);
    }
  }
  ferradura(F,eixo,3.156,zmax+50,5.577,4.939,1.398,arcada,linho,14,6.441);
  for(let i=0;i<32;i++){
    const t=TAU*i/32,j=28.618+18.58*sin(3.956*i),h=(a===2?24.722:31.221)+(a===2?10.74:21.47)*sin(4.719*i);
    const x=xmed+(.5*(xmax-xmin)+197+j)*sin(t),z=zmed+(.5*(zmax-zmin)+194+j)*cos(t);
    F.em(x,-5.502,z,0,i*4.921).cor(i%3?'ce8250':'c08a58').lofa([[-8,74,98],[h*.38,49,65],[h*.91,17,22,18,-13],[h,3,6,21,-17]],8);F.sai();
  }
  aldeia(cen,F);
  if(a===2)estufas(cen,F);
  const m=L.ancora(cen,F);m.name='Vale dos canais e Biblioteca do Véu';m.castShadow=false;
}
function aldeia(cen,F){
  const {P}=cen,alto=P.andar===2;
  const protegidos=[];
  for(const s of P.salas)protegidos.push({x:s.cx,z:s.cz,r:s.R+4.1});
  for(const p of cen.lotes)protegidos.push(p);
  for(const c of P.corr)for(let j=c.sa;j<c.sb;j+=2.3){
    const [x,z]=centro(c,j);protegidos.push({x,z,r:15.7});
  }
  if(alto){
    // Todo o portão e a estrada fora das células ocupadas por pátios.
    const c=P.corr[0],u=.5*(c.sa+c.sb);
    for(const L of [11.63,19.8,31.3,42.5]){
      const [x,z]=centro(c,u,-c.meia-10.85-L);
      protegidos.push({x,z,r:L<25?26.3:17.5});
    }
    const p=cen.lotes.find(v=>v.k==='poco');
    for(const d of D){
      const [x,z]=ponto(p,p.t,-21.18,21.611*d);
      protegidos.push({x,z,r:19.58});
    }
  }
  const jardins=cen.sinais.jardins=[];
  for(const [i,c] of P.corr.entries()){
    const t=yaw(c),l=.5*(c.sa+c.sb),y=min(c.ya,c.yb)-.463-(i+1)*.0177;
    for(const d of D){
      if(alto&&i===0&&d<0)continue;
      const [x,z]=centro(c,l,d*25.134),p={x,z,y,t:t-d*PI/2,r:9.16};
      if(protegidos.some(q=>metros(p,q)<p.r+q.r))continue;
      const posto=i===0&&d<0?'horto':alto?(i===2?'jardim':'arquivo'):(i===1||i===2||i===4)&&d===(i===1?1:-1)?'jardim':'estudo';
      protegidos.push(p);jardins.push({...p,posto,i});
      F.em(x,y,z,0,p.t);
      bloco(F,'b7885d',0,-5.347,0,19.095,10.653,18.417);
      bloco(F,'279188',0,-.54,0,19.28,.793,18.521);
      bloco(F,'e0c393',0,-.086,0,19.394,.206,18.613);
      if(posto==='jardim'||posto==='horto'){
        for(const j of D){
          bloco(F,'b87948',j*6.114,.282,-.342,4.524,.642,14.819);
          bloco(F,'568341',j*6.114,.623,-.342,4.292,.176,14.754);
          for(let k=0;k<3;k++){
            const zz=-5.748+k*5.3,q=4.846+k*.923,c=sin(x+k)*.527;
            F.em(j*6.163+c,.685,zz,0,c);
            F.cor('693c25').lofa([[0,.226],[1.516,.183]],6);
            F.cor(j===1?'407958':'357463').lofa([[.933,.558],[1.734,1.548],[q-.636,.544],[q,.041]],7);
            F.sai();
          }
        }
        if(posto==='jardim'){
          astrolabio(F,0,.014,-.857,1.613,.371);
          aro(F,cobre,0,.069,-.843,3.534,.093,24);
        }else{
          const z=-.719;
          bloco(F,'a26a42',0,.357,z,5.129,.714,7.797);
          espelho(cen,F,0,.719,z,4.846,7.261);
          for(let k=0;k<7;k++)junco(F,1.715,.708,z+(.948*k-3.483),1+.331*sin(k),k+4);
          for(const d of D){
            for(const j of D)bloco(F,'be8a44',d*2.728,1.78,4.039*j-.672,.254,3.77,.244);
            bloco(F,'7e4e37',2.743*d,3.667,-.67,.247,.273,8.597);
          }
          pano(F,5.441,3.983,-4.771,8.321,'f3cca0',turquesa);
        }
      }else{
        escola(F,0,.016,-2.724,0,13.816,8.817+1.394*sin(x),10.228,i);
        if(i%2===0)varanda(F,i);
        if(!i){
          bloco(F,'b98654',-11.89,-4.337,-.192,4.811,8.587,18.111);
          bloco(F,'b58d65',-11.81,-.107,-.24,4.807,.294,18.411);
          bloco(F,marfim,-13.994,.347,-.297,.441,.778,18.306);
          bloco(F,turquesa,-13.981,.765,-.297,.492,.144,18.423);
          for(let j=0;j<2;j++){
            const z=3.147-j*6.191;
            bloco(F,'307869',-12.946,.431,z,1.871,.981,4.881);
            for(const k of [-1,0,1])roseira(F,-12.843,.921,z+k*1.459,.733,k?'c7464c':'ffb944');
          }
          palmeira(F,-12.432,.92,-3.312,.711,7.137);
          F.em(-11.106,0,-9.011,0,PI);escada(F,0,-y-4.789,0,3.141,4.789+y,4.967,10,'ba7d58');F.sai();
        }
        if(!i||i===2)torre(F,-4.317,5.713,-3.064,.516,'dcb18b',.612);
        else{
          bloco(F,linho,4.777,.463,5.377,4.228,.906,4.281);
          palmeira(F,4.746,.898,5.291,.187,8.246);
        }
      }
      F.em(0,0,-9.059,0,PI);escada(F,0,-y-4.855,0,5.112,4.855+y,5.164,10,'c59965');F.sai();
      F.sai();
    }
  }
}
function roseira(F,x,y,z,k,cor){
  F.em(x,y,z,0,x*.13,0,k);
  F.cor('38644a').lofa([[-.118,.693],[.473,.857],[1.224,.449]],6);
  for(let i=0;i<5;i++){
    F.em(.487*sin(i*2.4),1.029+.391*cos(i*1.86),.49*cos(i*2.4));
    F.cor(i%2?'598442':'2b7a64').bola(.511,.686,.462,5,3);
    F.em(0,.559,0).cor(cor,.09,.072).bola(.277,.238,.28,5,3);F.sai();F.sai();
  }
  F.sai();
}
function vento(F,x,y,z,k){
  F.em(x,y,z,0,0,0,k);
  bloco(F,'d2a984',0,7.32,0,4.65,15.8,4.9);
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,PI*i*.5);
    bloco(F,'253749',0,12.142,2.431,3.636,5.263,.271);
    for(let j=-1;j<=1;j++)bloco(F,'ecbd80',1.074*j,12.284,2.602,.313,5.641,.487);
    bloco(F,aco,0,6.783,2.361,.847,2.336,.394);
    F.sai();
  }
  for(const j of [8.673,15.121])bloco(F,marfim,0,j,0,5.363,.594,5.274);
  bloco(F,'205468',0,15.583,0,5.584,.454,5.586);
  F.sai();
}
// A cobertura é uma pele contínua de vidro sobre nervuras de cobre.
// As costelas avançam até as sapatas de pedra de cada canteiro.
function casaDeVidro(cen,F,x,y,z,t,k){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'ba9062',0,-.39,0,17.14,.865,11.819);
  const vao=16.68,r=5.129,h=3.367,n=10;
  const P=(x,j)=>[x,h+5.086*sin(j*PI/n),r*cos(j*PI/n)];
  for(let i=0;i<7;i++){
    const x=vao*(i/6-.5);
    const ar=[[x,-.117,r],...Array.from({length:n+1},(_,i)=>P(x,i)),[x,-.097,-r]];
    F.cor('b96941',.47).curva(ar,.183,6);
    for(const d of D){
      bloco(F,'dba765',x,.476,d*r,.67,1.134,.694);
      if(i%2===0)bloco(F,'2b725f',x,2.183,d*r,.324,2.278,.331);
    }
  }
  for(const j of [0,3,5,7,10])pau(F,'a56033',P(-8.466,j),P(8.466,j),.218,6);
  for(const d of D){
    bloco(F,arcada,0,.699,d*4.321,16.16,1.347,1.862);
    for(let j=0;j<7;j++)roseira(F,(j-3)*2.17,1.283,d*4.111,.871+(1+sin(j*7.311))*.478,j%2?'f7bf4d':'c64651');
  }
  palmeira(F,3.469,0,0,t,5.389);
  const g=new T.CylinderGeometry(5.097,5.097,vao,10,1,true,0,PI);
  g.rotateZ(PI/2);
  const vidro=new T.Mesh(g,new T.MeshStandardMaterial({transparent:true,color:0x70c9cc,
    roughness:.18,opacity:.44,metalness:.16,side:T.DoubleSide,depthWrite:false}));
  vidro.name='Abóbada da estufa';vidro.position.set(0,h,0).applyMatrix4(F.M);
  vidro.quaternion.setFromRotationMatrix(F.M);vidro.scale.setScalar(k);
  cen.g.add(vidro);
  F.sai();
}
function estufas(cen,F){
  const p=cen.lotes.find(q=>q.k==='poco');
  F.em(p.x,p.y,p.z,0,p.t);
  for(const d of D){
    F.em(21.611*d,0,-21.184);
    bloco(F,'ab7254',0,-8.314,0,20.984,15.35,28.842);
    for(let j=0;j<3;j++){
      const z=8.763-j*10.125,h=j*2.654-.509;
      bloco(F,'cb9968',0,h*.5-1.168,z,21.107,h+2.349,10.228);
      bloco(F,'268686',0,h-.395,z+5.143,21.193,.442,.278);
      bloco(F,marfim,0,h+.011,z+5.216,21.299,.276,.447);
      if(!j||j===1&&d<0){
        const lados=j===1?[1]:D;
        for(const r of lados){
          const x=r*6.291;
          bloco(F,'31796b',x,h+.468,z,7.565,.987,7.882);
          for(let k=0;k<6;k++){
            const cor=[['db5571','f1a532'],['e56c51','e16a46']][j][d===1?0:1];
            roseira(F,x+((k%3)-1)*2.492,h+.934,z+(k<3?1.776:-1.369),1.193+.511*sin(k),cor);
          }
        }
        escada(F,0,h+.017,z-5.158,4.399,2.654,7.113,10,'dabc79');
        for(const r of D)palmeira(F,r*8.683,h+1.062,z-1.267,r*2.123,6.532+(1+sin(xDist(r,d)))*2.144);
      }
    }
    if(d<0){
      casaDeVidro(cen,F,.085,4.819,-8.979,.111,1.049);
      casaDeVidro(cen,F,-6.691,2.145,.197,.14,.562);

    }else{
      escola(F,-1.437,4.813,-9.486,.017,16.688,7.484,9.689,1);
      torre(F,-4.994,11.618,-9.247,.639,'cda166',.724);
      vento(F,6.712,2.121,-1.581,1.118);
      vento(F,-1.667,2.134,-1.046,.806);
      escada(F,-6.774,2.141,-5.144,4.238,2.665,7.786,10,'dbbc8f');
    }
    F.sai();
  }
  F.sai();
}
function xDist(r,d){return r*.447+d*1.314;}
// A alpendrada dá para o canal. O pano drapeado protege a inspeção dos
// recipientes e só fecha a lateral da varanda, com passagem até a escada.
function varanda(F,i){
  const t=i%2?azul:turquesa;
  bloco(F,'a6704d',-.04,.113,5.741,12.481,.231,5.368);
  for(const d of D){
    const x=d*5.716;
    bloco(F,'684236',x,2.919,7.903,.236,5.466,.24);
    bloco(F,arcada,x,.647,7.903,.561,1.184,.568);
    bloco(F,t,x,5.132,7.903,.391,.331,.388);
    pau(F,madeira,[x,4.836,7.923],[x,5.877,2.297],.124,5);
    pau(F,madeira,[x,3.771,7.923],[x-d*1.174,5.274,7.937],.123,6);
  }
  bloco(F,madeira,0,5.329,7.903,11.97,.271,.319);
  bloco(F,madeira,0,5.797,2.503,11.978,.259,.389);
  pano(F,11.531,5.79,2.415,5.538,t,linho,.614);
  for(const lado of D){
    const P=(i,j)=>{
      const r=i/11,k=j/3;
      return [lado*(5.551+.112*sin(r*27.1)+.28*sin(k*3.31)),5.341+(.131*r)-4.327*k,7.813-r*(2.741-1.07*sin(k*PI))];
    };
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
      F.cor(i===1||i===9?cobre:i%2?'ffe9bb':'f3cf98');F.quad(...p);F.quad(...p.reverse());
    }
    const fita=[];
    for(let i=0;i<=11;i++)fita.push(P(i,2));
    F.cor('bd7035').curva(fita,.061,5);
  }
  F.em(-3.52,.221,0);
  mesa(F,3.179,1.028,5.947,1.538,'8e4d38');
  ordem(F,.66,1.028,5.783,.129,1.161);
  anfora(F,-.674,1.028,5.925,.793,turquesa);
  F.sai();
  vasoDaEntrada(F,3.77,.218,5.72,i);
  for(const d of D){
    bloco(F,t,d*3.864,.424,8.19,3.418,.47,.242);
    bloco(F,arcada,d*3.864,.681,8.19,3.443,.116,.273);
  }
  bloco(F,'d1a975',0,.024,8.757,4.235,.216,.857);
  bloco(F,marfim,0,.018,9.286,4.493,.119,.298);
}
function vasoDaEntrada(F,x,y,z,i){
  F.em(x,y,z);
  anfora(F,0,0,0,.981,i%2?azul:'a3542b');
  junco(F,0,1.389,0,1.023,i);
  F.sai();
}

// Os instrumentos têm pés no patamar externo. Cada um é visto desde a sua praça.
function astrolabio(F,x,y,z,k=1,t=.13){
  F.em(x,y,z,0,t,0,k);
  F.cor(azul).lofa([[-.14,1.74],[.24,1.74],[.46,1.46],[.51,1.14],[.7,.98],[.99,.6]],10);
  F.cor('af7645',.47).lofa([[.711,1.04],[.814,1.02],[1.06,.6],[1.29,.34]],10);
  for(const d of D)pau(F,turquesa,[.38*d,.91,0],[1.991*d,3.141,0],.155,6);
  for(const [i,ang] of [[0,1.38],[1,.537],[2,1.735]]){
    F.em(0,3.14,0,ang,.291*i,.55*i);
    aro(F,['dc9f58','929c74','edac63'][i],0,0,0,2.187-.316*i,.115-i*.018,26);
    if(!i)for(let j=0;j<12;j++){
      const a=j*TAU/12;
      pau(F,'fff1b9',[2.136*sin(a),0,2.136*cos(a)],[1.82*sin(a),0,1.82*cos(a)],.053);
    }
    F.sai();
  }
  pau(F,aco,[-.69,1.064,-.63],[.74,5.394,.641],.087,7);
  F.em(0,3.14,0).cor('6fc9ca',.41,.38).bola(.57,.57,.57,8,5);F.sai();F.sai();
}
function sinoMenor(F,x,y,z,k){
  F.em(x,y,z,0,0,0,k).cor(cobre,.46).lofa([[-.08,.57],[.049,.65],[.19,.638],[.41,.45],[.92,.419],[1.126,.284],[1.195,.107]],10,{t0:0});
  F.cor(luz,.46,.36).lofa([[.052,.672],[.156,.68]],10,{t0:0,t1:0});
  pau(F,madeira,[0,.71,0],[0,-.084,0],.098);
  F.cor(luz,.25,.14).bola(.168,.278,.17,7,4);
  F.sai();
}
function rolo(F,x,y,z,k,t){
  F.em(x,y,z,0,t,1.57,k);
  F.cor('f3cd87').lofa([[-.54,.127],[.54,.127]],7);
  F.cor('a8533e').lofa([[-.11,.134],[.07,.134]],7);
  F.sai();
}
function estrela(F,x,y,z,k,c){
  F.em(x,y,z,PI/2,0,0,k);
  F.cor(c,.244).lofa([[-.089,.434],[.074,.434]],8);
  for(const t of [0,PI/4])F.em(0,0,0,0,t).cor(c,.274,.082).caixa(.69,.106,.69).sai();
  F.sai();
}
function santuario(F){
  const w=3.61;
  bloco(F,'c8986c',0,.46,-.24,w,.94,1.96);
  bloco(F,marfim,0,.99,-.16,w+.21,.184,2.18);
  bloco(F,azul,0,2.39,-.983,w-.18,2.84,.43);
  for(const d of D){
    bloco(F,linho,1.52*d,2.463,.446,.32,2.872,.366);
    bloco(F,turquesa,1.522*d,3.62,.448,.477,.551,.568);
    anfora(F,1.064*d,1.081,.1,.518,turquesa);
    pau(F,cobre,[d*1.519,3.656,.469],[d*.266,5.18,.469],.115,5);
  }
  F.em(0,2.677,-.691,PI*.5);
  aro(F,marfim,0,0,0,.913,.068,24);
  const fio=[];
  for(let i=0;i<=32;i++){
    const t=i*TAU/32;
    fio.push([sin(t)*.726,sin(t*3.03)*.088,sin(t*2)*.487]);
  }
  F.cor(jade,.18,.118).curva(fio,.059,6);F.sai();
  ferradura(F,0,3.674,.474,1.36,1.126,.354,marfim,arcada,10,.462);
  for(const d of D){
    F.em(d*1.028,4.577,-.204,0,0,-d*.78).cor(turquesa).caixa(3.09,.292,2.962).sai();
    bloco(F,'367c81',d*1.962,3.65,-.188,.372,.412,3.01);
  }
  F.em(0,1.067,.338).cor('c57d3a').lofa([[0,.136],[.281,.371],[.437,.58],[.449,.493],[.377,.311]],10);F.sai();
  bloco(F,'ffedd8',0,6.111,-.23,.413,.157,3.096);
}
function gabinete(F,m,w,a){
  if(m==='solar'||m==='torre'){astrolabio(F,0,0,-1.24,min(1.48,w/5.33),.283);return;}
  if(m==='santuario'){santuario(F);return;}
  if(m==='ardosia'||m==='mapa'||m==='registros'){
    const cor=m==='ardosia'?'34444a':m==='mapa'?azul:'485b67';
    const k=min(1,w/5.33);
    F.em(0,0,-1.53,0,0,0,k);
    if(m==='ardosia'){
      F.cor('bc7548').lofa([[-.1,2.257],[.419,2.139],[.621,1.917]],9);
      F.cor(cor).chapa([[-1.782,.61],[1.674,.611],[1.501,4.349],[.796,5.285],[-.893,5.296],[-1.547,4.519]],1.247);
      estrela(F,0,4.249,.687,1.12,'e8b373');
    }else{
      for(const d of D)bloco(F,madeira,d*1.984,2.076,0,.21,4.283,.468);
      bloco(F,cor,0,2.586,0,4.16,3.117,.282);bloco(F,cobre,0,4.124,0,4.523,.274,.441);
    }
    const z=m==='ardosia'?.651:.168;
    const ps=[[-1.18,1.81],[-.56,2.028],[-.419,2.94],[.21,3.172],[.773,2.516],[1.162,2.712],[.71,1.863]];
    for(const [i,[x,y]] of ps.entries()){
      if(i)pau(F,'ca924e',[...ps[i-1],z],[x,y,z],.034);
      estrela(F,x,y,z+.031,.21+(i%2)*.15,marfim);
    }
    F.sai();return;
  }
  if(m==='folhas'||m==='fonte'||m==='pia'){
    bloco(F,arcada,0,.416,-1.11,w*.792,.876,1.83);
    bloco(F,'268ea0',0,.863,-1.11,w*.762,.118,1.58,.184);
    if(m==='folhas')for(let i=0;i<6;i++)junco(F,w*(i/8-.32),.866,-1.114+.43*sin(i*5),.756+.694*abs(sin(i*3.437)),i);
    else for(const d of D)anfora(F,d*w*.225,.918,-1.146,.741,esmalte);
    return;
  }
  if(m==='equipamento'||m==='cargas'){
    bloco(F,'a77952',0,.212,-1.963,w*.71,.526,1.946);
    for(const d of D){
      const x=d*.252*w;
      bloco(F,aco,x,1.631,-1.89,.235,2.461,.227);
      escudo(F,x,1.729,-1.618,1.116,turquesa);
    }
    for(let j=-2;j<=2;j++)lança(F,j*.279,.467,-2.2,4.106+.267*cos(j),jade);
    bloco(F,madeira,0,1.842,-2.047,.52*w,.199,.37);
    return;
  }
  if(m==='pena'){
    bloco(F,'aa6c43',0,.23,-1.251,w*.653,.479,.893);
    for(const d of D)anfora(F,d*.076*w,.454,-1.304,.764,azul);
    for(const d of D){
      const x=d*.076*w;
      const u=[x+.568*d,2.711,-1.27];
      pau(F,'765037',[x,1.194,-1.29],u,.056,5);
      F.em(x+.44*d,2.435,-1.27,0,0,-.417*d).cor('ecd49f').bola(.17,.561,.117,5,3);F.sai();
    }
    return;
  }
  const x=min(5.47,w*.881);
  if(m==='arquivo'||m==='guarda'){
    for(const d of D)bloco(F,madeira,d*(x*.5-.104),1.839,-1.84,.219,3.788,1.132);
    for(const j of [0,1,2,3]){
      const y=.232+j*1.116;
      bloco(F,j===3?cobre:'835042',0,y,-1.874,x,.196,1.14);
      if(j===3)continue;
      if(m==='arquivo'){
        for(let i=0;i<7;i++){
          const k=.491+.301*abs(sin(i+j));
          bloco(F,[turquesa,linho,tijolo,'93412d',azul][(i+j)%5],x*(i-3)*.107,y+k*.5+.093,-1.712,.098*x,k,.757);
        }
      }
    }
    if(m!=='arquivo'){
      for(const i of D)escudo(F,.98*i,1.617,-1.165,.82,azul);
      for(const d of D)lança(F,d*.245,0,-.897,4.665);
    }
    return;
  }
  mesa(F,x,1.109,-1.643,1.742,'a56e4a');
  if(m==='balanca'||m==='etalones'||m==='massa'){
    F.em(-.45,1.098,-1.63,0,0,0,.749);balanca(F);F.sai();
  }else if(m==='escuta'||m==='sino'||m==='som'){
    for(const d of D)bloco(F,madeira,d*1.139,2.228,-1.723,.211,2.306,.198);
    bloco(F,cobre,0,3.315,-1.731,2.33,.194,.27);
    for(let i=-1;i<=1;i++)sinoMenor(F,i*.736,2.704-i*.122,-1.734,.572-i*.098);
  }else if(m==='vasos'||m==='taca'||m==='ampulheta'){
    for(const i of [-1,0,1])anfora(F,.914*i,1.105,-1.631,.812+.176*i,i?esmalte:linho);
  }else{
    ordem(F,-.85,1.11,-1.415,.292,1.137);
    for(let i=0;i<3;i++)rolo(F,.29,1.23,-1.93+.352*i,.996,.114);
  }
  bloco(F,aco,x*.39,1.215,-1.783,.284,.222,.267);
  lume(F,x*.39,1.58,-1.783,.586,luz);
}
function painel(cen,s,v,F,h){
  const a=cen.P.andar,b=v.w/2,m=v.modelo,fechado=a===1;
  const parede=fechado?'466270':a===2?'97b9b1':'c6996d';
  const altura=fechado?h:a===2?1.008:.929;
  const largura=v.w-.009;
  if(m){
    // Plataforma de estudo sobre o contraforte. Não avança no polígono livre.
    const w=fechado?v.w-.126:min(9.86,v.w-.097);
    bloco(F,a===2?'b0c3b3':'a37254',0,-6.387,-1.82,w,12.774,3.611);
    bloco(F,azul,0,-.358,-1.823,w+.012,.151,3.616);
    if(!fechado){
      bloco(F,parede,0,.671,-3.483,w,1.353,.365);
      bloco(F,linho,0,1.385,-3.487,w+.073,.194,.478);
      // Recuos de estudo. A volta encontra o muro da praça e a contracapa
      // de trás, guardando a frente livre para a mesa e as luminárias.
      if(m!=='guarda'&&m!=='arquivo'){
        for(const d of D){
          const x=(w*.5-.068)*d;
          bloco(F,parede,x,.597,-1.791,.187,1.231,3.336);
          bloco(F,linho,x,1.228,-1.791,.221,.122,3.348);
          bloco(F,turquesa,x,.511,-1.794,.198,.152,3.313);
        }
      }
    }
    if(!fechado&&['tinta','arquivo','guarda','cargas'].includes(m)){
      portico(F,w,m,s.id);
    }else if(!fechado&&['sino','vasos','taca'].includes(m)){
      for(const d of D){
        const x=(w*.5-.316)*d;
        bloco(F,madeira,x,2.592,-3.252,.209,5.211,.256);
        bloco(F,azul,x,5.185,-1.451,.176,.193,3.902);
        pau(F,madeira,[x,3.088,-3.262],[x,5.154,.073],.094);
      }
      const c=({guarda:'993747',arquivo:'49778a',ardosia:'982f3e',mapa:'b6703f'})[m]||turquesa;
      pano(F,w-.467,5.512,-3.374,3.896,c,linho);
    }
    F.em(0,0,m==='santuario'?-1.618:0);
    gabinete(F,m,min(9.86,w),a);F.sai();
  }
  if(fechado){
    F.cor(parede,0,0,9).quad([-b,0,-3.513],[b,0,-3.513],[b,h,-3.513],[-b,h,-3.513]);
    for(const d of D){
      const A=[[d*b,0,.013],[d*b,0,-3.526],[d*b,h,-3.526],[d*b,h,.013]];
      F.quad(...(d<0?A:A.reverse()));
    }
    if(!m)bloco(F,'3e555d',0,-.116,-1.738,largura,.223,3.602);
    bloco(F,'324554',0,h+.069,-1.761,largura+.063,.159,3.583);
    bloco(F,'25374b',0,h-.59,-.034,largura+.024,1.208,.663);
    if(v.w>4.5)for(const x of [-b+.408,b-.408]){
      bloco(F,'32686e',x,h*.474,-.128,.637,h*.95,.917);
      bloco(F,marfim,x,5.736,-.128,.693,.231,1.09);
    }
    if(!m&&v.w>2.61)janela(cen,F,v.w,h,v);
    if(m&&v.w>3.03)observatorio(F,v,s);
    return;
  }
  const vazio=m?min(9.86,v.w-.097)*.5:0;
  for(const d of D){
    const w=b-vazio;if(w<.007)continue;
    const x=(b+vazio)*d*.5;
    bloco(F,parede,x,altura*.5-.029,-.233,w,altura,.51);
    bloco(F,a===2?marfim:arcada,x,altura-.046,-.234,w-.001,.172,.629);
    bloco(F,turquesa,x,altura*.448,-.259,w-.001,.169,.571);
  }
  if(v.w>4.8&&s.tipo!=='arena'){
    const x=b-.483;
    bloco(F,parede,x,.762,-.31,.619,1.647,.79);
    bloco(F,marfim,x,1.57,-.294,.751,.224,.895);
  }
}
function portico(F,w,m,id){
  const W=w*.5,posto=m==='guarda'||m==='equipamento',h=posto?6.34:m==='arquivo'?7.376:5.374;
  const r=W-.52;
  const cor=posto?turquesa:'94574d';
  bloco(F,'c28557',0,h*.5,-3.314,w,h+.03,.433);
  bloco(F,linho,0,h-.089,-1.812,w+.227,.482,3.884);
  bloco(F,posto?azul:'9b5748',0,h+.231,-1.794,w+.413,.228,4.113);
  const y=3.099,q=h-y-.586;
  for(const t of D){
    const x=t*(W-.287);
    bloco(F,'edc28c',x,h*.5-.338,-.321,.517,h-.588,.658);
    bloco(F,cor,x,y-.233,-.313,.599,.465,.733);
    if(m==='arquivo'||posto){
      bloco(F,'daa572',t*(W-.114),h*.5,-1.788,.266,h+.079,3.235);
      bloco(F,arcada,t*(W-.102),h+.588,-.215,.493,.696,.483);
    }
  }
  ferradura(F,0,y,-.308,r,q,.464,cor,marfim,10,.575);
  if(m==='tinta'||m==='pena'||m==='livro'){
    const k=min(w*.724,4.952);
    bloco(F,'173949',0,3.289,-3.006,k,3.884,.163);
    for(let j=0;j<5;j++){
      const x=(j-2)*.185*k;
      const P=u=>[u,3.052+.743*cos(u*2.774),-2.886];
      if(j)pau(F,cobre,P(x-.185*k),P(x),.033,5);
      estrela(F,...P(x),.267+j*.031,linho);
    }
  }
  if(m==='cargas'){
    estrela(F,0,4.098,-3.021,1.62,marfim);
    for(const d of D)bloco(F,turquesa,d*w*.197,2.477,-3.001,.325,4.892,.168);
  }
  if(posto){
    const x=.246*w;
    for(const d of D){
      bloco(F,'c68a53',x*d,h+.778,-1.748,.632,1.24,3.688);
      bloco(F,'f1d9a3',x*d,h+1.571,-1.748,.927,.375,3.804);
    }
    if(m==='guarda'){
      bloco(F,aco,0,h+1.652,-1.065,2*x,.223,.231);
      sinoMenor(F,0,h+.558,-1.065,.876);
    }
  }
}

function montagem(cen,F,p){
  if(p.k==='poco'&&p.agua){
    const a=p.agua;
    // A lâmina ocupa a seção real entre as ombreiras do bocal.
    espelho(cen,F,a.x,a.y,a.z,0,0,a.r);
    vazao(cen,F,p);
  }
  if(p.k==='camara'&&p.vidro){
    const a=p.vidro,m=new T.MeshPhysicalMaterial({transparent:true,depthWrite:false,color:0x72c8da,
      roughness:.21,metalness:.27,opacity:.185,emissive:0x113b50,side:T.FrontSide});
    const g=new T.Mesh(new T.BoxGeometry(a.w,a.h,.17),m);
    g.position.set(a.x,a.y,a.z).applyMatrix4(F.M);g.quaternion.setFromRotationMatrix(F.M);
    g.name='Vidro de quarentena';cen.g.add(g);
    cen.sinais.janela=g;
    cen.movimentos.push(t=>{m.opacity=.179+.031*cos(1.68*t);});
  }
}
function espelho(cen,F,x,y,z,w,h,r=0){
  const g=r?new T.CircleGeometry(r,48):new T.PlaneGeometry(w,h);
  g.rotateX(-PI*.5);
  const m=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{tempo:cen.tempo},
    vertexShader:'varying vec3 agua;void main(){vec4 p=modelMatrix*vec4(position,1.);agua=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 agua; uniform float tempo; void main(){
      vec2 p=agua.xz;
      vec3 v=normalize(cameraPosition-agua);
      float ond=sin(p.y*6.15+sin(2.91*p.x-.6*tempo)+.99*tempo);
      float crista=cos(p.y*4.47+p.x*1.3-.7*tempo+sin(p.x*5.01+tempo));
      float fr=pow(1.-abs(v.y),2.);
      vec3 c=mix(vec3(.015,.164,.191),vec3(.198,.568,.557),fr);
      c+=vec3(.298,.292,.172)*pow(max(0.,.5*(ond+crista)),6.)+vec3(.009,.015,.022)*ond;
      gl_FragColor=vec4(c,1.);
    }`
  }));
  m.name=r?'Água da cisterna':'Canal de irrigação';m.position.set(x,y,z).applyMatrix4(F.M);
  m.quaternion.setFromRotationMatrix(F.M);cen.g.add(m);
  (cen.sinais.aguas??=[]).push(m);return m;
}
function junco(F,x,y,z,h,j){
  F.em(x,y,z,0,j);
  for(let i=0;i<5;i++){
    F.em(0,0,0,0,2.417*i);
    const u=h*(.816+.189*sin(i*3.825+j));
    F.cor(i%2?'67994c':'8a9c44').lofa([[-.216,.097,.069],[.42*u,.131,.054,0,.198],[u,.012,.017,0,.529]],4);
    F.sai();
  }
  F.sai();
}
function canal(cen,c,i,u,v,w){
  const {F}=cen.salas[c.a],a=cen.P.andar;
  const t=yaw(c),L=v-u,largura=a===0?8.27:8.86;
  if(L<3.817)return;
  // As galerias transversais têm soleira própria, para drenar as quinas
  // convergentes sem coincidir os topos dos dois parapeitos.
  const baixo=min(c.ya,c.yb)-.72-(i+1)*.0177;
  for(const d of D){
    const [x,z]=centro(c,.5*(u+v),d*(w+.14));
    F.em(x,baixo,z,0,t);
    espelho(cen,F,d*(largura*.5+.001),0,0,largura,L);
    bloco(F,'427572',d*largura*.5,-2.351,0,largura,3.641,L);
    for(const r of D){
      bloco(F,a?'99b5ac':'c49263',d*largura*.5,-2.44,r*(L*.5+.278),largura+.007,5.76,.673);
      bloco(F,'195565',d*largura*.5,.431,r*(L*.5+.279),largura+.019,.147,.793);
    }
    bloco(F,a?'b1bdaa':'d5a677',d*(largura+1.981),-3.611,0,4.083,7.751,L+1.031);
    for(const b of [-.03,.322])bloco(F,b<0?azul:marfim,d*(largura+.12),b,0,.455,b<0?.498:.278,L+.282);
    const n=max(2,round(L/11.813));
    for(let j=0;j<n;j++){
      const z=L*((j+.5)/n-.5),l=(largura+1.88)*d;
      if(!a&&j%2===(d===1?1:0))palmeira(F,l,.229,z,i+j,5.12+(1+sin(z))*1.543);
      else{
        bloco(F,'699764',l,.418,z,2.24,.411,2.249);
        for(let u=0;u<3;u++)junco(F,l,.578,z+.664*(u-1),.678+.429*(1+sin(x+u)),i+u);
      }
      for(let k=0;k<2;k++)junco(F,d*(largura-.338),-.108,z+.371*k,1.041+.488*k,j+k);
    }
    F.sai();
  }
}
// Do cobre ao tanque e do tanque aos dois canais das estufas.
// Coordenadas locais do poço. Nenhuma superfície alcança a pista da arena.
function vazao(cen,F,p){
  cen.sinais.bicas=[];
  for(const d of D){
    const j=[];
    for(let i=0;i<8;i++){
      const t=i/7;
      j.push([d*(3.177+.463*t),1.18-.482*t*t,5.081+.801*t]);
    }
    const tom='3bafb0';
    F.cor(tom,.17,.18).curva(j,.193,9,{t0:0,t1:0});
    const y=.734,z=5.84;
    bloco(F,'b79069',d*5.943,.217,z,5.797,.568,1.851);
    espelho(cen,F,d*5.953,y,z,5.688,1.444);
    for(const r of D){
      bloco(F,'afd6c5',5.953*d,.431,z+r*.799,5.661,.871,.234);
      bloco(F,'0f6569',5.952*d,.427,z+r*.823,5.649,.191,.293);
    }
    bloco(F,'c9c59c',3.091*d,.402,z,.221,.993,1.821);
    const a=[9.885*d,-.838,-7.972];
    bloco(F,'cba67c',a[0],-7.563,a[2],3.116,12.966,30.77);
    for(const b of D)bloco(F,'e1d9b0',d*(9.885+b*1.32),-1.284,a[2],.331,1.381,30.817);
    for(const b of D)bloco(F,turquesa,a[0],-1.167,a[2]+15.172*b,2.47,1.156,.245);
    espelho(cen,F,...a,2.374,30.331);
    const l=[];
    for(let i=0;i<=9;i++){
      const t=i/9;l.push([d*(8.636+1.391*t),y-1.728*t*t]);
    }
    for(let i=0;i<9;i++){
      const q=(i,g)=>[...l[i],z+g];
      const u=[q(i,-.719),q(i+1,-.719),q(i+1,.719),q(i,.719)];
      F.cor('3aafb3',.123,.092);F.quad(...u);F.quad(...u.reverse());
    }
    for(let k=0;k<7;k++){
      const x=d*(9.98+.162*cos(1.66*k)),g=z+(k-3)*.218;
      F.em(x,-.816,g).cor('a3d7cd',.17,.261).bola(.217,.091,.179,6,3);F.sai();
    }
    cen.sinais.bicas.push({origem:j[0],canal:a,lamina:y});
  }
}

function passagemBaixa(cen,s,F){
  const {x,z}=s.saida,y=cen.P.altura(x,z)-.092,a=cen.P.andar;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const u=d*2.802;
    bloco(F,a?'265a69':'c89e67',u,2.24,0,.793,4.739,.991);
    for(const j of [0,1,2,3])bloco(F,j%2?'318884':'286c7a',u,.296+j*1.13,0,.951,.287,1.093);
    bloco(F,marfim,u,4.508,0,1.076,.408,1.128);
    bloco(F,'66383a',u,3.662,.773,.168,.193,.766);
    lume(F,u,3.002,.981,1.086,a?'ffd86b':'fff0a6');
    let dist=1e5;
    for(const j of s.f.pl){
      const k=j.nx*s.fx+j.nz*s.fz;
      if(k>.0001)dist=min(dist,(j.d-j.nx*(x-s.fz*u)-j.nz*(z+s.fx*u))/k);
    }
    if(dist>.43)bloco(F,madeira,u,4.238,-dist*.5,.399,.342,dist+.39);
  }
  ferradura(F,0,4.612,0,2.326,2.113,.718,a?'1f766f':'14577b',a?marfim:'fff3b9',12,1.084);
  bloco(F,aco,0,7.481,-.036,6.19,.266,.491);
  if(a){
    bloco(F,cobre,0,7.281,.856,.174,.181,1.809);
    sinoMenor(F,0,5.836,1.617,1.203);
  }else{
    estrela(F,0,7.536,.271,1.875,'fecf6c');
    for(const d of D)estrela(F,d*1.716,7.523,.192,.841,marfim);
  }
  F.sai();saida(cen,s,a?0xffd476:0x7dffdf);
}
function acesso(F,v,h,a){
  const r=v.w*.5,{esq,dir}=v.saida,H=a?h:7.73;
  function painel(x,b,y0,y1,c){if(b>x)F.cor(c,0,0,c==='271c25'?0:9).quad([x,y0,0],[b,y0,0],[b,y1,0],[x,y1,0]);}
  const fundo=a?'546577':'c28b65';
  painel(-r,esq,-.067,6.137,fundo);painel(dir,r,-.067,6.137,fundo);
  painel(esq,dir,-.067,6.137,'271c25');painel(-r,r,6.137,H,fundo);
  for(const y of [6.139,H-.357])bloco(F,a?'315d6f':'285e72',0,y,.02,v.w-.026,.484,.43);
  for(const x of [esq,dir])if(abs(x)<r-.159)bloco(F,'b17a48',x,3.028,.091,.384,6.188,.284);
}
function forro(cen,s,F,h){
  const a=cen.P.andar,p=s.f.pts,q=s.y+h,centro=[s.cx,q-.19,s.cz];
  if(a===1){
    F.inv=true;cen.poligono(F,s.f,q,'263449',0);F.inv=false;
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j];
      pau(F,j%2?'245964':'344753',[x,q-.423,z],centro,.358,4);
      if(j%2)continue;
      const u=[mist(x,s.cx,.391),q-1.43,mist(z,s.cz,.391)];
      pau(F,'673e2c',[u[0],q-.312,u[2]],u,.158,5);
      pau(F,aco,u,[s.cx,q-2.725,s.cz],.086,5);
    }
    pau(F,'875739',centro,[s.cx,q-3.267,s.cz],.297,6);
    const n=3.16;
    aro(F,cobre,s.cx,q-3.303,s.cz,n,.165,12);
    for(let i=0;i<6;i++){
      const t=TAU*i/6,u=[s.cx+n*sin(t),q-3.308,s.cz+n*cos(t)];
      pau(F,madeira,[s.cx,q-2.83,s.cz],u,.083,5);
      if(i%2)lume(F,u[0],u[1]-.61,u[2],1.116,'ffbd64');
    }
  }
}
// Vãos de controle da Câmara. No vale ficam apenas os guias no pé da rampa.
function passagem(F,w,a,i,j,n,h){
  const ponta=!j||j===n,arca=a===1?ponta||j%2===1:ponta&&((i===1&&!j)||(i===2&&j)||(i===4&&!j)||(!a&&i===5&&!j));
  const cor=a===2?'bac8ba':a?'337582':'d5aa75';
  if(!ponta&&!arca)return;
  const y=arca?(a===1?6.31:5.717):1.751;
  for(const d of D){
    const x=d*(w+.42);
    bloco(F,cor,x,y*.5-.198,0,.767,y+.633,1.093);
    for(const [Y,H,C] of [[y-.316,.309,turquesa],[y+.06,.309,marfim],[.18,.53,azul]]){
      bloco(F,C,x,Y,0,.99,H,1.281);
    }
    if(arca)estrela(F,x,3.93,.569,.695,cobre);
    else if(a===2||!i)lume(F,x,y+.678,0,1.17);
  }
  if(arca){
    ferradura(F,0,y+.199,0,w+.012,2.633,.747,a?cobre:turquesa,marfim,12,1.036);
    if(a===1){
      bloco(F,aco,0,h-.26,0,2*w+.76,.529,.813);
      for(const d of D)pau(F,cobre,[d*w,y,.037],[0,h-.163,.031],.15,6);
    }
  }
}
function laterais(cen,c,F,u,v,d,w,i){
  const a=cen.P.andar,t=yaw(c),n=max(1,round((v-u)/6.3));
  for(let j=0;j<n;j++){
    const b=mist(u,v,(j+.5)/n),l=cota(c,b),[x,z]=centro(c,b,(w+.325)*d);
    if(a===1&&!i&&abs(b-(c.sa+c.sb)*.5)<5.322)continue;
    F.em(x,l,z,0,t-d*PI/2);
    if(a===1){
      const k=(i+j+(d===1?3:0))%5;
      if(k!==0){
        const c=k===1?'f8bc5c':'72b8c0';
        bloco(F,aco,0,4.125,.266,4.531,5.547,.305);
        bloco(F,'143546',0,4.154,.424,4.09,5.293,.107);
        for(const d of D){
          bloco(F,cobre,d*1.944,4.164,.523,.146,4.986,.135);
          bloco(F,azul,0,4.164+d*2.484,.549,4.346,.315,.248);
          bloco(F,c,0,4.164+d*2.421,.68,4.048,.106,.065,.552);
        }
        if(k===1){
          pau(F,madeira,[0,2.043,.578],[0,6.509,.578],.094);
          for(let b=0;b<7;b++)bloco(F,linho,.511,2.767+b*.421,.541,b%3?.546:.916,.064,.055);
          bloco(F,luz,0,3.209,.67,.106,2.848,.076,.837);
        }else{
          F.em(0,4.14,.614,1.571);
          aro(F,'729ca4',0,0,0,1.47,.082,12);F.sai();
          estrela(F,0,4.21,.671,.945,c);
        }
      }else{
        bloco(F,'244556',0,3.387,.33,.753,7.629,.42);
        bloco(F,'172f48',0,5.69,.373,2.67,1.361,.472);
        for(let r=0;r<3;r++)lume(F,.746*(r-1),5.713,.717,.848,r===1?'ffe39f':luz);
      }
    }else if(j>0&&j<n-1){
      bloco(F,a?'adc0b6':'d1ad77',0,.532,-.166,.451,1.53,.81);
      bloco(F,azulejo,0,1.275,-.146,.5,.188,.83);
    }
    F.sai();
  }
}
function janela(cen,F,w,h,v){
  const l=min(8.813,w-1.612);
  bloco(F,'244056',0,4.719,-3.352,l,6.436,.431);
  bloco(F,'5a999f',0,4.832,-3.121,l-.216,5.844,.176,.164);
  for(const d of D){
    bloco(F,cobre,d*(l*.5-.096),4.814,-3.046,.196,6.481,.28);
    bloco(F,marfim,0,4.832+d*3.144,-2.947,l,.263,.463);
  }
  const n=max(2,round(l/1.521));
  for(let j=1;j<n;j++)bloco(F,'254658',l*(j/n-.5),4.811,-2.984,.199,6.223,.279);
  bloco(F,'154263',0,5.822,-2.931,l,.226,.336);
  const q=min(1.42,l*.217);
  for(let j=-1;j<=1;j++)if(abs(j*l*.286)+q*.521<l/2) {
    F.em(j*l*.286,0,-1.878,0,0,0,q);
    F.cor(aco).lofa([[-.021,.593],[.45,.491],[.62,.424],[.69,.661],[.751,.637]],6);
    F.cor(j?'99dfdb':'866bd3',.391,.33).lofa([[.691,.14],[1.198,.442],[1.816+.246*j,.293],[2.264+.491*j,.018]],5);
    F.sai();
  }
}
// A circulação dos vigias fica num segundo piso. O desnível deixa entrar o
// perfil da escada pelo vidro partido em panos da altura de uma pessoa.
function observatorio(F,v,s){
  const w=v.w-1.29,b=w*.5,h=4.114,y=5.043,n=max(2,ceil(w/2.321));
  if(w<2.688)return;
  const lado=s.id%2===0?-1:1,esc=w>15.87;
  const u=esc?6.272:0;
  bloco(F,'274858',0,y+h+.368,-2.053,w,.826,2.991);
  bloco(F,'143246',-lado*u*.5,y,-2.071,w-u,.364,2.982);
  bloco(F,marfim,-lado*u*.5,y+.169,-2.092,w-u,.11,2.981);
  for(const d of D){
    const x=d*(w*.5-.097);
    bloco(F,'d27c47',x,y+2.217,-1.177,.263,4.477,.276);
    bloco(F,turquesa,x,y+4.053,-1.192,.441,.372,.516);
  }
  if(esc){
    const inicio=lado*(b-u-.127);
    F.em(inicio,.013,-1.71,0,lado*PI*.5);
    escada(F,0,0,0,1.467,y+.207,u-.236,18,'bf9264');F.sai();
  }
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),a=w/n;
    const obs='ouvido sonda escuta temperatura'.split(' ').includes(v.modelo);
    bloco(F,obs?'3e8b95':'668aa1',x,y+2.231,-3.334,a-.032,4.129,.16,.253);
    bloco(F,aco,x,y+2.231,-3.263,a*.768,3.389,.132);
    bloco(F,obs?'6cabb0':'d28b56',x,y+1.931,-3.178,a*.67,2.736,.088,.479);
    if(i)bloco(F,aco,x-.5*a,y+2.126,-1.131,.114,4.092,.156);
    if(x*lado+1>b-u)continue;
    bloco(F,aco,x,y+.671,-.892,.126,.986,.126);
    if(i%3===1){
      bloco(F,aco,x,y+.527,-2.461,.861,.704,.776);
      lume(F,x,y+1.157,-2.376,.748);
    }
  }
  for(const k of [y+1.251,y+3.373])bloco(F,'243647',0,k,-1.057,w,.107,.198);
  bloco(F,cobre,-lado*u*.5,y+1.144,-.832,w-u,.111,.156);
  // Um tubo de escuta sobe da mesa e se abre no detector da galeria.
  const x=-lado*(b-.371);
  F.cor(cobre,.437).curva([[x,.161,-2.731],[x,3.642,-2.731],[x,4.131,-.831],[x,4.335,-.471],[x*.45,4.335,-.471],[x*.45,5.713,-.471]],.082,7);
  bloco(F,aco,x*.45,5.883,-.469,.934,.854,.481);
  F.em(x*.45,5.938,-.164,PI/2).cor(luz,.051,.592).lofa([[-.094,.327],[.044,.319],[.106,.233]],10);F.sai();
  for(let j=0;j<3;j++){
    const c=abs(j-1)===1?'288a8d':cobre;
    bloco(F,c,0,3.911+j*.297,-3.192,w-.2,.126,.23);
  }
  if(v.modelo==='escuta'||v.modelo==='sonda'||v.modelo==='temperatura'){
    const offset=min(3.071,b-.831);
    F.em(lado*offset,0,-2.298);
    F.cor(aco).lofa([[-.031,.527],[.237,.627],[.407,.428],[2.3,.368]],8);
    F.cor('518e94',.486,.38).lofa([[2.21,.391],[3.63,.384]],8);
    F.cor(cobre).lofa([[3.264,.447],[3.711,.568],[3.921,.441]],8);
    F.sai();
  }
}
// A segunda parede da ronda fica além do alcance da câmera. Mantém o
// parapeito e a galeria técnica atrás do recorte da parede de observação.
function anelTecnico(cen,s,F,h){
  const base=geo.afasta(s.f,10.863);
  cen.arestas({...s,f:{pts:base,pl:s.f.pl}},1.11,e=>{
    for(const [p,q] of e.tr){
      const m=(p+q)*.5,x=e.cx+m*cos(e.yaw),z=e.cz-m*sin(e.yaw),l=q-p;
      F.em(x,s.y,z,0,e.yaw+PI);
      bloco(F,'26384b',0,h*.5-.718,-.256,l+.11,h+5.046,.607);
      bloco(F,'25313d',0,1.578,.063,l,.341,.33);
      bloco(F,'875d42',0,1.771,.138,l,.121,.335);
      bloco(F,'203042',0,6.021,.228,max(.21,l-1.31),.751,.562);
      const n=max(1,floor(l/5.771));
      for(let i=0;i<n;i++){
        const p=l*((i+.5)/n-.5);
        bloco(F,'304657',p,4.142,.127,.391,10.891,.449);
        if(i%2===0&&l>2.014)bloqueio(F,p);
      }
      F.sai();
    }
  });
  const a=geo.afasta(s.f,.386),b=geo.afasta(s.f,11.082);
  for(const [i,p] of a.entries()){
    const j=(i+1)%a.length;
    const Q=(v,h)=>[v[0],s.y-h,v[1]];
    const V=[Q(p,.149),Q(a[j],.149),Q(b[j],1.998),Q(b[i],1.998)];
    if((V[1][2]-V[0][2])*(V[3][0]-V[0][0])<(V[1][0]-V[0][0])*(V[3][2]-V[0][2]))V.reverse();
    F.cor('2b424d').quad(...V);
  }
}
function bloqueio(F,x){
  bloco(F,'1c2c38',x,3.93,.379,.916,1.287,.238);
  bloco(F,'46777e',x,3.921,.528,.534,.876,.17,.144);
}

// A fauna não participa das ondas. As sugestões de acesso vêm indiretamente
// da direção da água e do volume da ressonância que já existe na expedição.
function presencas(cen){
  const a=cen.P.andar,c=cen.P.corr[0],t=yaw(c);
  const u=c.sa+1.223+.367*(c.sb-c.sa-2.417),w=c.meia;
  const F=new Forma(527);
  const [x,z]=centro(c,u,a===1?w+2.02:-w-.162);
  const y=cota(c,u);
  if(a===0){
    // Laje na beira do canal, voltada para o canteiro da estufa.
    const b=cen.fauna.besouros=[],H=y+.738;
    F.em(x,H,z,0,t-PI*.5);F.em(0,0,2.793);
    bloco(F,'c39863',3,-.329,0,6.281,.596,4.771);
    bloco(F,'eec788',3,.018,0,6.313,.107,4.976);
    for(const d of D){
      bloco(F,'915835',3.017,-1.626,1.977*d,5.702,2.872,.27);
      bloco(F,'226a6e',3.127,.168,2.348*d,6.169,.294,.213);
    }
    // Eixo local +Z sai da ponte. A faixa segue o canal em X.
    for(const k of [0,1]){
      const X=.783+k*4.284;
      bloco(F,'926b44',X,-3.067,0,.619,5.937,4.68);
    }
    F.em(0,.076,0);
    for(let i=0;i<6;i++){
      const m=movel(cen,F,0,0,0,'Besouro do Pó Branco '+i,G=>{
        G.em(0,.176,0).cor('223645').bola(.151,.132,.213,7,4);
        for(const d of D){
          G.em(.075*d,.053,0,0,0,-d*.29).cor(d<0?'366c73':'357c74',.353).bola(.08,.09,.198,6,3);G.sai();
          for(let j=0;j<3;j++){
            const z=.136*(j-1);
            G.cor('412934').curva([[.088*d,-.046,z],[.226*d,-.071,z+.03],[.248*d,-.17,z-.047]],.023,4);
          }
        }
        G.em(0,-.02,.189).cor('3c2932').bola(.093,.076,.081,6,4);G.sai();
        G.sai();
      });
      const bola=movel(cen,F,0,0,0,'Bola de areia',G=>G.cor('f4e5c3').bola(.159,.159,.159,7,5));
      const f=F.M.clone(),z=(i-2.385)*.702,ang=1.53+.113*sin(i),k=sin(i*2.06);
      b.push({m,bola,i});
      cen.movimentos.push(t=>{
        const r=lim((t-.121*i)/11.3,0,1),d=1.568+1.137*k+2.989*r;
        const v=z+.067*sin(d*2.71+i);
        m.position.set(d,-.009+.004*sin(r*126+i),v).applyMatrix4(f);
        bola.position.set(d+.371,.158,v+.038*cos(i)).applyMatrix4(f);
        m.rotation.y=yaw(c)-PI*.5+ang+.094*sin(r*49);
        bola.rotation.x=d/.159;
      });
    }
    F.sai();F.sai();F.sai();
  }
  if(a===1){
    for(const d of D)fenda(cen,F,c,d);

  }
  if(a===2)leaoDaEstrada(cen,F,c);
  if(F.p.length)L.ancora(cen,F).name='Serviço dos canais e estrada do leste';
}
function leaoDaEstrada(cen,F,c){
  if(!B.MARCOS.qassir)return;
  const u=(c.sa+c.sb)*.5,t=yaw(c)-PI/2,[x,z]=centro(c,u,-(c.meia+10.85));
  const y=min(c.ya,c.yb)-.449;
  // A estrada segue paralela ao leito, vira em direção ao portão de Mahrenai.
  F.em(x,y,z,0,t);
  bloco(F,'bb7950',0,-3.33,11.444,20.434,6.482,24.636);
  bloco(F,'d9ac6e',0,-.178,11.641,20.597,.356,24.783);
  for(const d of D){
    bloco(F,'a2654f',9.856*d,.413,12.31,.844,.852,22.461);
    bloco(F,'925337',d*5.186,4.04,17.644,2.84,8.422,5.838);
    torre(F,d*7.781,0,18.494,.637,'dd9967',.588);
  }
  ferradura(F,0,7.254,17.511,3.794,3.817,.886,linho,azul,11,5.72);
  bloco(F,turquesa,-9.524,2.867,1.806,.497,6.194,.517);
  bloco(F,madeira,-8.97,5.862,1.806,2.272,.293,.451);
  sinoMenor(F,-8.31,4.031,1.806,1.422);
  bloco(F,'c69668',0,-.588,27.233,8.08,1.167,8.145);
  for(const d of D){
    bloco(F,'cc9565',d*14.012,-1.965,19.986,13.012,13.969,6.117);
    bloco(F,'b78156',d*14.777,-3.733,15.883,11.444,7.188,11.536);
    torre(F,19.05*d,-.723,20.754,.534,'c4926e',.48);

    bloco(F,'f4cf8b',d*14.012,5.246,19.988,13.281,.551,6.159);
    for(let j=0;j<3;j++){
      const x=d*(10.818+j*3.207),h=5.929;
      bloco(F,'a96546',x,2.188,16.864,1.331,6.143,1.943);
      bloco(F,turquesa,x,5.301,16.868,1.612,.47,1.986);
      bloco(F,'e0b486',x,h,16.86,1.232,.904,1.733);
    }
    for(let j=0;j<5;j++){
      const f=25.292+j*6.238;
      const x=d*(4.397+j*.347),y=j<2?-.331:-4.813;
      bloco(F,'945539',x,y-.621,f,.769,8.922,.814);
      bloco(F,marfim,x,y+3.916,f,.961,.67,.929);
      F.em(x,y+4.533,f,PI*.5).cor('5ba3b2',.63,.35).lofa([[-.112,.55],[.131,.55]],8);F.sai();
      bloco(F,aco,x,y+4.781,f,.157,2.721,.164);
      const pl=[[x,y+5.881,f],[x+d*2.536,y+5.375,f-.313],[x,y+4.899,f]];
      F.cor(d>0?tijolo:turquesa).tri(...pl);F.tri(...pl.reverse());
    }
  }
  bloco(F,'dab07a',0,-y-5.111,49.511,11.804,.749,17.442);
  escada(F,0,-y-4.845,31.206,7.811,y+4.845,10.664,16,'ca9468');
  for(const d of D){
    bloco(F,'b17754',8.14*d,1.137,12.42,3.132,2.371,4.576);
    palmeira(F,8.271*d,2.117,12.651,.276*d,6.516);
    for(let j=0;j<3;j++)roseira(F,d*(9.383-.386*j),.162,6.327+1.91*j,.617+j*.162,j===1?'e49336':'c66751');
  }
  const p={k:'leao',x,y,z,t,r:3.45,h:.18,w:3.17,d:6.7,id:0};
  const m=movel(cen,F,0,0,0,'Leão da Juba de Poeira',G=>B.MARCOS.qassir(cen,G,p));
  const M=F.M.clone();
  F.sai();
  const g=m.geometry,src=g.attributes.position,o=src.array.slice();
  const l=cen.fauna.leao={u,m,p,inicio:null,passo:0};
  const total=22.066,larg=1.81;
  const caminho=d=>{
    const q=lim(d/5.8,0,1),a=(1-q)*1.493;
    return {x:-4.589+3.885*(cos(a)-.07772),z:4.459+3.885*(.99697-sin(a))+max(0,d-5.8),a};
  };
  const suave=a=>a*a*(3-2*a);
  cen.movimentos.push(T=>{
    const h=cen.heroi,naVia=h&&hypot(h.x-x,h.z-z)<17.864;
    if(l.inicio===null&&(naVia||cen.toque&&h&&hypot(h.x-x,h.z-z)<25.372))l.inicio=T;
    const tempo=l.inicio===null?0:max(0,T-l.inicio);
    const r=lim((tempo-.387)/7.312,0,1);
    const dist=total*(r-.132*sin(r*TAU)),base=caminho(dist),s=sin(base.a),b=cos(base.a);
    l.passo=dist;if(!l.origem)l.origem=caminho(0);
    m.position.set(base.x,0,base.z).applyMatrix4(M);
    m.rotation.y=t+base.a;
    if(!p.pernas)return;
    const andar=lim(min(r,1-r)*11,0,1);
    for(const [ini,fim,lado,frente] of p.pernas){
      const X=lado*(frente?.496:.455),Z=(frente?1.048:-1.21)+(lado>0?.348:-.283)*(frente?1:-.834);
      const fase=(lado>0?.51:0)+(frente?.214:0);
      const ciclo=floor(dist/larg+fase),tempo=dist/larg+fase-ciclo;
      const ponto=k=>{
        const f=(k-fase)*larg;
        const passo=k===0?0:total-f<larg*.792?total:f+larg*.206;
        const A=caminho(passo),dx=A.x+X*cos(A.a)+Z*sin(A.a)-base.x,dz=A.z-X*sin(A.a)+Z*cos(A.a)-base.z;
        return {x:dx*b-dz*s-X,z:dx*s+dz*b-Z};
      };
      const A=ponto(ciclo),B=ponto(ciclo+1);
      const e=lim((tempo-.55)/.45,0,1),f=suave(e);
      const dx=mist(A.x,B.x,f),dz=mist(A.z,B.z,f),subida=.326*sin(e*PI)*andar;
      for(let i=ini*3;i<fim*3;i+=3){
        const y=o[i+1],a=1-suave(lim((y-.341)/1.117,0,1));
        src.array[i]=o[i]+a*dx;src.array[i+1]=y+subida*a;
        src.array[i+2]=o[i+2]+a*dz+subida*a*(1-a)*(frente?-1.26:1.106);
      }
    }
    const giro=(par,x,z,angulo,escala)=>{
      for(let i=par[0]*3;i<par[1]*3;i+=3){
        const a=angulo*lim(abs(o[i+2]-z)*escala,0,1);
        const u=o[i]-x,v=o[i+2]-z;
        src.array[i]=x+u*cos(a)+v*sin(a);
        src.array[i+2]=z+v*cos(a)-u*sin(a);
      }
    };
    giro(p.cabeca,0,1.08,-.753*suave(lim(tempo/.43,0,1))+.083*sin(T*1.37),1.69);
    giro(p.cauda,0,-1.683,.331*sin(T*2.617),.851);
    src.needsUpdate=true;
  });
}
function fenda(cen,F,c,dir){
  const u=(c.sa+c.sb)*.5,[x,z]=centro(c,u,(c.meia+.074)*dir),y=cota(c,u);
  const t=yaw(c)-dir*PI*.5;
  F.em(x,y,z,0,t);
  const w=3.27,h=6.204;
  bloco(F,'444451',0,3.206,-4.551,7.045,6.58,.513);
  bloco(F,'234355',0,2.959,-4.203,6.915,6.372,.319);
  for(const d of D){
    bloco(F,aco,d*3.427,3.216,-2.016,.473,6.318,4.682);
    bloco(F,aco,0,d<0?.433:6.174,-2.089,6.91,1.129,4.462);
    bloco(F,cobre,0,d<0?.91:5.78,.141,6.617,.187,.278);
    bloco(F,'ad603b',d*3.183,3.279,.093,.194,5.426,.237);
  }
  if(dir>0){
    for(const d of D){
      for(let i=0;i<3;i++){
        const x=d*(1.956+.38*sin(i)),y=1.648+1.053*i;
        F.em(x,y,-2.784-.462*cos(i),.377*sin(i),.157*d,d*.711).cor(i%2?'85716d':'a96b54').bola(1.845,1.443,1.481,6,4);F.sai();
      }
    }
    bloco(F,'7c5a51',0,1.171,-1.643,4.972,.372,3.066);
    bloco(F,'c89b71',0,1.399,-1.649,4.827,.119,3.012);
    for(const d of D){
      bloco(F,cobre,d*2.683,4.917,-.658,.164,1.897,.231);
      lume(F,d*2.683,3.821,-.658,.711,'ffc36a');
    }
    cen.P.luzes.push({x:x-dir*c.dz*.146,z:z+dir*c.dx*.146,y:y+2.714,sala:c.a,f:1.834,cor:0xffcf8e});
    const m=movel(cen,F,0,1.421,-1.19,'Escorpião-do-Pregão',G=>{
      G.em(0,.341,.026).cor('503444',.35,.138).bola(.463,.278,.639,8,4);G.sai();
      for(let j=0;j<5;j++)G.em(0,.437,-.621+.222*j).cor(j%2?'442736':'202033').bola(.394,.193,.18,7,3).sai();
      for(const d of D){
        for(let i=0;i<4;i++){
          const z=.279-.221*i;
          G.cor('30424e',.24,.092).curva([[.313*d,.266,z],[.749*d,.379,z-.097],[1.024*d,.031,z+.112-i*.143]],.071,5);
        }
        G.cor('3c2840').curva([[.335*d,.38,.135],[.764*d,.516,.081],[.787*d,.519,.547]],.164,7);
        G.em(.768*d,.513,.632,0,-d*.456);
        G.cor('24243a',.221).bola(.225,.224,.284,7,4);
        for(const c of D)G.cor('562e41').curva([[c*.14,0,.203],[c*.194,.014,.411],[c*.073,.019,.572]],[.086,.093,.024],5);
        G.sai();
        G.em(d*.135,.527,.584).cor('f7be5a',0,.276).bola(.047,.046,.043,5,3);G.sai();
      }
      G.cor('1d2034').curva([[0,.383,-.461],[.114,.532,-.813],[.196,1.146,-1.053],[.094,1.638,-.83],[-.093,1.942,-.374],[-.138,1.683,.041]],[.247,.187,.186,.177,.123,.079],7);
      G.em(-.146,1.642,.103).cor('432436').bola(.204,.245,.195,6,4);G.sai();
      pau(G,'92504b',[-.175,1.617,.186],[-.178,1.273,.279],.059);
    });
    cen.fauna.escorpiao={m,x,z,u};
  }else{
    const c=cen.fauna.djinn={x,z,u,fracao:0,partes:[]};
    bloco(F,'b27e55',0,1.158,-2.214,2.474,.456,2.429);
    bloco(F,'445262',0,1.461,-2.21,2.592,.23,2.467);
    bloco(F,aco,0,5.314,-2.143,2.788,.664,2.742);
    // O aviso vermelho fica preso à verga pelo mesmo fecho de bronze do sino.
    for(const d of D){
      bloco(F,aco,d*1.041,5.392,-.093,.169,.942,.244);
      bloco(F,cobre,d*.732,5.122,-.085,.893,.179,.195);
    }
    F.em(0,5.146,-.133,PI/2).cor('533531').lofa([[-.193,.652],[.152,.66]],12);
    aro(F,cobre,0,.172,0,.522,.093,12);
    F.cor('b34634',.15,.268).lofa([[.149,.461],[.213,.393]],12);
    F.cor('ff5b3d',.18,.526).lofa([[.202,.262],[.283,.19]],9);F.sai();
    const m=F.M.clone();
    const palma=[
      [0,1.784,.311,.084],[-.15,2.146,.219,-.087],[.241,2.199,.228,.141],
      [-.456,2.613,.257,.118],[.017,2.63,.336,-.281],[.471,2.739,.244,-.271],
      [-.479,3.051,.238,-.15],[-.068,3.112,.259,.171],[.432,3.161,.24,.444],
      [-.925,2.754,.179,1.012],[-1.168,3.063,.149,.467],
      [-.489,3.551,.147,.139],[-.545,3.995,.131,.116],
      [-.064,3.68,.167,-.039],[-.042,4.197,.147,-.079],
      [.338,3.592,.151,-.233],[.459,4.081,.128,-.211],
      [.689,3.402,.136,-.427],[.812,3.792,.106,-.376]
    ];
    for(let i=0;i<palma.length;i++){
      const g=movel(cen,F,0,0,0,'Djinn do Cristal Mudo',G=>{
        const k=palma[i][2],d=.39*cos(i*4.578);
        G.cor(['78c3ec','a297eb','c6e7eb','8791cf'][i%4],.28,.46).lofa(
          [[-1.37*k,.016,.019,k*d,0],[-.36*k,k,.74*k,0,0],[.63*k,.648*k,.526*k,.21*k,0],[1.64*k,.014,.017,-k*.344,0]],3+i%3);
      });
      c.partes.push(g);
    }
    let ult,chegada;
    cen.movimentos.push(t=>{
      const h=cen.heroi,d=h?hypot(x-h.x,z-h.z):49;
      const dt=t-(ult??t);ult=t;
      if(d<12.737&&chegada==null)chegada=t;
      if(d>15.17)chegada=null;
      const le=chegada==null?0:t-chegada;
      c.fracao=mist(c.fracao,lim(le*2.29,0,1)*(1-lim((le-2.681)/.93,0,1)),lim(dt*8.311,0,1));
      c.pausa=lim((le-2.761)/.86,0,1);
      for(const [i,meca] of c.partes.entries()){
        const v=c.fracao,r=.473+.411*sin(i*.761),a=i*2.399+t*1.72;
        const [xalvo,yalvo,,arco]=palma[i];
        const x0=mist(r*sin(a),1.061*sin(i*8.083),c.pausa),z0=mist(.674*cos(a),.578*cos(i*7.241),c.pausa);
        const y0=mist(1.926+i*.128+.206*cos(3*t+i),1.876+.052*i,c.pausa);
        meca.position.set(mist(x0,xalvo,v),mist(y0,yalvo+.085*sin(t*2),v),-2.064+mist(z0,.046*sin(i),v)).applyMatrix4(m);
        meca.rotation.z=mist(sin(i*33.6+t*(1-c.pausa)),arco,v);
      }
    });
  }
  F.sai();
}

function nicho(cen,s,v,F,h){
  const p=v.lote,a=cen.P.andar,d=p.recuo,b=v.w*.5,w=p.w*.5+.505,q=d+p.d+.34;
  const e=p.desvio;
  const livre=a!==1,altura=livre?.659:h,cor=['cd996b','4a727c','b0af99'][a];
  F.cor(['b08f69','5d7081','9eb9b0'][a]);
  F.quad([-b,0,0],[b,0,0],[e+w,0,-d],[e-w,0,-d]);
  F.quad([e-w,0,-d],[e+w,0,-d],[e+w,0,-q],[e-w,0,-q]);
  if(!livre){
    F.cor(['634032','45303a','253c40'][a]);
    F.quad([-b,h,0],[e-w,h,-d],[e+w,h,-d],[b,h,0]);
    F.quad([e-w,h,-d],[e-w,h,-q],[e+w,h,-q],[e+w,h,-d]);
  }
  F.cor(cor,0,0,9);
  for(const r of D){
    const A=[[b*r,0,0],[e+w*r,0,-d],[e+w*r,altura,-d],[b*r,altura,0]],
      B=[[e+w*r,0,-d],[e+w*r,0,-q],[e+w*r,altura,-q],[e+w*r,altura,-d]];
    F.quad(...(r<0?A:A.reverse()));F.quad(...(r<0?B:B.reverse()));
  }
  F.quad([e-w,0,-q],[e+w,0,-q],[e+w,altura,-q],[e-w,altura,-q]);
  if(!livre){
    for(const v of D){
      bloco(F,madeira,v*(b-.063),h*.5,-.272,.31,h+.05,.448);
      pau(F,'8f5a3e',[v*(b-.063),h-3,-.26],[v*(b-2.17),h-.54,-.26],.186,4);
    }
    bloco(F,'442935',0,h-.34,-.226,2*b+.113,.58,.406);
  }
  F.em(e,0,-d-p.d*.5);
  if(B.MARCOS.qassir)B.MARCOS.qassir(cen,F,p);
  else bloco(F,azul,0,3.,0,p.w-.3,6,p.d-.3);
  montagem(cen,F,p);F.sai();
  if(livre){
    for(const t of D){
      const A=[[b*t,-14,0],[e+w*t,-14,-d],[e+w*t,0,-d],[b*t,0,0]],B=[[e+w*t,-14,-d],[e+w*t,-14,-q],[e+w*t,0,-q],[e+w*t,0,-d]];
      F.cor('a78261');F.quad(...(t>0?A:A.reverse()));F.quad(...(t>0?B:B.reverse()));
    }
    F.quad([e-w,0,-q],[e+w,0,-q],[e+w,-14,-q],[e-w,-14,-q]);
    F.cor(azulejo).quad([e-w,-.011,-q],[e+w,-.011,-q],[e+w,-.011,-d],[e-w,-.011,-d]);
  }
}
function mobilia(cen,s,F){
  if(!s.id){
    F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
    {
      caixa(F,0,0,0,.707);
      ordem(F,0,.959,0,.258,.91);
    }
    F.sai();
  }else L.mobiliar(cen,s,F);
  if(s.saida)passagemBaixa(cen,s,F);
  let ordemLuz=0,volume=0;
  for(const p of s.props){
    if(p.solto)continue;
    const i=F.p.length;
    F.em(p.x,p.y,p.z,0,p.rot);
    if(p.luz){
      const j=ordemLuz++;
      if(j%3===2){
        F.cor(cen.P.andar===2?turquesa:'995039').lofa([[-.065,.397],[.175,.441],[.366,.293],[p.luzY*.736,.252]],6);
        F.cor(cobre,.177).lofa([[p.luzY*.716,.28],[p.luzY-.124,.444]],8);
        F.cor(marfim,.23,1.03).lofa([[p.luzY-.128,.342],[p.luzY+.212,.264],[p.luzY+.277,.016]],8);
      }else{
        F.cor(aco).lofa([[-.137,.351],[.219,.35],[.316,.207],[p.luzY-.239,.129]],7);
        lume(F,0,p.luzY,0,.868);
      }
    }else{
      if(p.t==='lago'){
        F.cor('845240').lofa([[-.042,1.951],[1.381,2.194]],12);
        F.cor('b38055').lofa([[1.301,2.271],[1.518,2.236],[1.581,2.001],[1.09,1.99]],12,{t0:0,t1:0});
        F.cor('63847f',.22).lofa([[1.283,2.063],[1.406,2.08]],12);
        for(const y of [.399,.972]){
          const r=1.986+y*.176;
          F.cor('304552').lofa([[y-.096,r-.11],[y-.066,r+.079],[y+.066,r+.089],[y+.094,r-.1]],12,{t0:0,t1:0});
        }
      }else if(p.t==='arvore'||p.t==='viga'||p.t==='biombo'){
        const k=volume++;
        if(cen.P.andar===2){
          if(k%3===1)anfora(F,0,0,0,1.11,'348777');
          else{
            F.cor('49827a').lofa([[-.136,.664],[.778,.706],[.904,.617]],7);
            for(let i=0;i<5;i++){
              const t=i*TAU/5;
              F.em(.373*sin(t),.807,.373*cos(t),0,t,0);
              F.cor(i%2?marfim:'dc913b').lofa([[.033,.168],[.896+.27*sin(4*i),.201]],7);
              F.cor('7b3628').lofa([[.297,.209],[.46,.219]],7);
              F.sai();
            }
          }
        }else if(k%3===2)anfora(F,0,0,0,.819,'b85e3a');
        else if(!(k%3))saco(F,0,0,0,.91);
        else tonel(F,0,0,0,.651,'996440');
      }
      else if(p.t==='coluna'||p.t==='pedra')caixa(F,0,0,0,.824);
      else anfora(F,0,0,0,.741,cen.P.andar===2?'59877e':'c07844');
    }
    F.sai();
    caber(F,p,i);
  }
}



// Corte em trompa de alvenaria. O rodapé permanece entre a câmera de
// retorno e o subsolo mesmo quando a parede superior fica em transparência.

const horas=[
 ['4e83ae','e8be91','f9aa67','e3bb94','ffe3b5','ffefdb','e59a6d',3.324,1.129,.00522],
 ['31557f','767c85','9f8a79','73878e','ffe5ac','abbfcf','ceb491',3.2,1.331,.0143],
 ['3987b1','fee1af','ffe4af','d8c49f','fff2c4','e0f1f5','c3ac8d',3.13,1.159,.0063]
];
const altura=a=>[9.7,11.91,12.4][a];
const piso=['c49a68','527180','acbbae'],trilho=['c1a075','4d7680','93b5b1'];
function sala(cen,s,F,K){
  const a=cen.P.andar,h=altura(a),livre=a!==1,u=cen.P.veus.salas[s.id];
  const pad=a===2?7:a?5:s.id===3?5:8;
  embasamento(cen,s,F);
  const base=s.tipo==='arena'?'819689':piso[a];
  if(s.saida)pisoDaEscada(cen,s,K,pad,piso[a],a?'435661':'846349',a?'62a29a':'c4ae71');
  else L.esplanada(cen,s,K,base,pad,['9d7548','3a5456','287875'][a],['d9b26e','476c7e',s.tipo==='arena'?'709593':'b0c7bc'][a],a===2?4:a?7:5);
  if(!livre){forro(cen,s,F,h);anelTecnico(cen,s,F,h);}
  for(const v of u.pain){
    recorte(cen,s,F,v,()=>{
      F.em(v.x,v.y,v.z,0,v.t+PI);
      if(v.saida)acesso(F,v,h,a);
      else if(v.k)nicho(cen,s,v,F,h);
      else painel(cen,s,v,F,h);
      F.sai();
    });
  }
  mobilia(cen,s,F);
}
// Abscissas da lateral que encontra cada vértice e cotas do começo e do
// fim da rampa. Os vãos compartilham arestas com os pisos, inclusive no chanfro.
function corredor(cen,c,i){
  const a=cen.P.andar,w=c.meia+.074,sa=cen.P.salas[c.a],sb=cen.P.salas[c.b];
  const {F,K}=cen.salas[c.a],t=yaw(c),h=altura(a);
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
  const teto=p=>[p[0],p[1]+h,p[2]];
  K.cor(trilho[a],t);K.o=12+(a===2?7:a===1?5:8);
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      if(a===1)F.cor(a===1?'402e2a':'73533b').quad(teto(m[b]),teto(n[b]),teto(n[b+1]),teto(m[b+1]));
    }
  }
  // Pares de ombreiras, vergas, paredes de empena e recorte superior.
  const u=max(lado(sa,-w,1),lado(sa,w,1),c.sa+1.2)+.49,
    v=min(lado(sb,-w,-1),lado(sb,w,-1),c.sb-1.2)-.49;
  for(const d of D){
    const b=faixas(w*d),T=t+d*PI*.5;
    for(let j=0;j<3;j++){
      const u=b[j],v=b[j+1];
      const fora=(p,l,h)=>[p[0]+l*d*c.dz,p[1]-h,p[2]-l*d*c.dx];
      const parte=(p,l,h,L,H)=>[fora(p,l,h),fora(p,L,H)];
      const series=a===1?[[0,0,.497,.027,'8d7764'],[.497,.027,.599,.294,'5d484b'],
        [.599,.294,.609,.681,'805c4d'],[.609,.681,4.12,2.98,'494148'],[4.12,2.98,7.74,9.08,'3c3840']]:
        [[0,0,.11,.043,'bca274'],[.11,.043,.11,.62,'239093'],[.11,.62,.11,13.05,'ae8262']];
      for(const [r,h,R,H,cor] of series){
        const [u0,u1]=parte(u,r,h,R,H),[v0,v1]=parte(v,r,h,R,H),p=[u0,v0,v1,u1];
        F.cor(cor).quad(...(d>0?p:p.reverse()));
      }
    }
    const [x,z]=centro(c,u,w*d);
    recorte(cen,sa,F,{x,z,t:T},()=>{
      for(let j=0;j<3;j++){
        const p=b[j],q=b[j+1],altura=a===1?h:.673,
              subir=o=>[o[0],o[1]+altura,o[2]],quad=[p,q,subir(q),subir(p)];
        F.cor(['caad77','496875','a4aca2'][a],0,0,9);
        if(a===1&&i===0&&j===1){
          const base=(c.sa+c.sb)*.5,xx=base-3.224,xf=base+3.224;
          const A=n=>{const [x,z]=centro(c,n,w*d);return [x,cota(c,n),z];};
          const u=A(xx),v=A(xf);
          const faca=(p,q,h1,h2)=>{
            const mv=(p,h)=>[p[0],p[1]+h,p[2]];
            const Q=[mv(p,h1),mv(q,h1),mv(q,h2),mv(p,h2)];
            F.quad(...(d===1?Q:Q.reverse()));
          };
          faca(p,u,0,h);faca(v,q,0,h);faca(u,v,0,.86);faca(u,v,5.83,h);
        }else F.quad(...(d===1?quad:quad.reverse()));
        if(a!==1){
          const b=(o,l,Y)=>[o[0]+d*l*c.dz,o[1]+Y,o[2]-d*l*c.dx];
          const A=[b(p,0,.669),b(q,0,.669),b(q,.293,.669),b(p,.293,.669)];
          const B=[b(q,.293,.669),b(p,.293,.669),b(p,.293,-.573),b(q,.293,-.573)];
          F.cor('f1dfb1').quad(...(d>0?A.reverse():A));F.cor('34646a').quad(...B);
          pau(F,'eed598',b(p,.126,.676),b(q,.126,.676),.171,6);
        }
      }
      laterais(cen,c,F,u,v,d,w,i);
    });
  }
  const n=max(2,round((v-u)/(a===0?8:a===1?7.8:11.3)));
  if(a!==1)canal(cen,c,i,u,v,w);
  for(let j=0;j<=n;j++){
    const b=mist(u,v,j/n),[x,z]=centro(c,b);
    F.em(x,cota(c,b),z,0,t);
    passagem(F,w,a,i,j,n,h);
    F.sai();
  }
  for(const porta of [c.pa,c.pb])cen.cortina(porta);
}
B.CENARIOS.x14=class Qassirah extends B.CENARIOS.x14{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    if(!P.veus)throw Error('Planta das câmaras não preparada');
    this.lotes=P.veus.lotes;
    this.fauna={};this.sinais={};
    this.cortes=P.salas.map(()=>[]);
    const a=P.andar,c=P.corr[0];
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,denL:den*.86,
      bruma:den,brumaL:den*.87,fh:a===0?.94:1.11,dir:[-c.dz*.49-c.dx*.35,1.37,c.dx*.49-c.dz*.35],
      lua:[c.dx+c.dz*.36,.41,c.dz-c.dx*.36],tamLua:.081,sol:!a,corLua:luz,est:0,grade:{exp,sat:1.12}});
    this.k.luz=['fff2a5','ffd16c','81e9cf'][a];
    for(const p of P.luzes){p.f=[.58,.94,.8][a];p.cor=[0xffa756,0xff934f,0x6afccc][a];}
    for(const p of this.lotes){
      const [x,z]=ponto(p,p.t,p.d*.5+.196);
      P.luzes.push({x,z,y:p.y+3.52,sala:p.id,f:a===1?2.03:1.16,cor:[0xffad47,0xfca347,0x6cfff9][a]});
    }
  }
  atualiza(dt,b){
    this.heroi=b?.her;this.toque=!!b?.lei?.a?.parar;
    super.atualiza(dt,b);
  }
  sala({s,F,K}){sala(this,s,F,K);}
  ponte(c,i){corredor(this,c,i);}
  fundo(){
    this.mar.visible=false;
    if(this.P.andar===1){
      const F=new Forma(218);
      bloco(F,'352c39',0,min(...this.P.salas.map(v=>v.y))-5.67,-73,503,.67,492);
      const fundo=L.ancora(this,F);
      fundo.name='Sob as abóbadas';fundo.castShadow=false;
    }
    for(const q of this.salas)preparar(this,q);
    L.pisosDaCidade(this.salas,[4,5,7,8]);
    if(this.P.andar!==1)paisagem(this);
    presencas(this);
  }
};
})(window.BT,window.THREE);

