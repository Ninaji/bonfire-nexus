// Zahrak · As lentes da armada
// https://bonfiretales.com.br/mundo/regioes/zahrak/
// As forjas, a projeção e o templo têm lotes próprios na borda da pista.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const Pinho='5a3031',cepa='65393b',lata='463949',fibra='ac6138',ferro='362e3b',bronze='c68849',basalto='484251';
const corda='d9a667',resina='6d4140',linhoCru='edce94',cais='b1653c',cana='52815e';
const carga=[
 ['vidraria','tapeçaria','ronda','taverna','forja','oleiro','ferro'],
 ['carvao','espelho','guarda','agua','fundicao','moldes','fornalha'],
 ['coroa','guia','defesa','observacao','veu']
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
      if(k==='lentes'){
        const sinal=atan2(s.aoi.x-s.cx,s.aoi.z-s.cz);
        const distancia=min(abs(fogo-camera),.64*(1-cos(v.rumo-sinal)));
        return 2.72*larg-5.63*abs(abs(camera)-.352)+1.11*a-9.63*max(0,.32-distancia)-4.1*max(0,.714-larg)-8*max(0,abs(camera)-.619);
      }
      if(k!=='veu')return 5.19*larg-8.9*abs(abs(camera)-.52)+1.1*a-2.8*max(0,.65-larg)-12*max(0,abs(camera)-(k==='forno'?.755:.62));
      const folga=abs(camera-fogo),centro=atan2(u.dx,u.dz),distEixo=abs(atan2(sin(v.rumo-centro),cos(v.rumo-centro)));
      return 4.18*a+3.43*larg-18.47*abs(.416-distEixo)-.43*max(0,w*.46-v.livre)+min(.62,.057*v.w)-8*max(0,.424-folga);
    }
    const W=w+1.01,perto=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    // O recinto inteiro, com as paredes, precisa ficar de um mesmo lado
    // de cada galeria. Deslocar a bancada antes de trocar de parede.
    let melhor;
    for(const v of q.sort((a,b)=>nota(b)-nota(a))){
      const excesso=max(0,(W-v.w)/2),recuo=k==='veu'?3.626+.134*excesso:1.02+.92*excesso;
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
    if(k==='veu'){p.escala=1;p.degraus=6;p.desnivel=1.157;p.y+=p.desnivel;}
    Object.assign(v,{k,lote:p});P.zharad.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  const a=P.andar;
  if(a===0&&s.id===0)loja('forno',15.88,8.64,rumo-.827);
  if(a===1&&s.id===1)loja('lentes',15.97,9.78,rumo+.613);
  if(a===2&&s.tipo==='arena')loja('veu',25.713,13.86,rumo-.404);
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
    [['resfria','vasos'],['tecido','jarros'],['lanças','escudo'],['mesa','jarros'],['fole','martelo'],['forninho','vasos'],['guardiao','lanças']],
    [['vagoneta','carvao'],['orbita','luneta'],['escudo','lanças'],['resfria','vagoneta'],['fole','moldes'],['martelo','carvao'],['forninho','orbita']],
    [['colunas','resfria'],['luneta','orbita'],['martelo','escudo'],['jarros','luneta'],['colunas','colunas']]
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
  const porto=P.zharad={lotes:[],salas:[]};
  for(const s of P.salas){
    const h=setores(P,s);porto.salas.push(h);
    const ang=h.pain.find(v=>v.modelo)?.rumo??h.frente?.rumo??h.eixo,pos=[];
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=h.pain.find(v=>v.k);
    const reserva=anteriores.filter(o=>geo.sd(s.f,o.x,o.z)<0),propostas=[];
    const opcoes=(p,r,t,g,vivo,ajuste=0,final=false)=>{
      if(!final&&s.tipo==='patio')g=max(g,vivo?1.20+p.r-r:1.31);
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
      q.fixo=!vivo;
      if((final?reserva:pos).some(b=>metros(q,b)<r+b.r+((final||s.tipo==='patio'&&q.fixo&&b.fixo)?1.31:.163)||q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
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
      if(!q&&p.t==='lago'){
        for(let g=1;!q&&g<=4.5;g+=.125)
          for(let i=0;!q&&i<720;i++)q=opcoes(p,escala,t+i*TAU/720,g,vivo);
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

// Marcenaria e cerâmica compartilhadas pelas escalas do Sul.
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
function escada(F,x,y,z,w,h,L,n,cor){
  const p=h/n,d=L/n;
  for(let j=0;j<n;j++){
    const u=(n-j)*p;
    bloco(F,cor,x,y+u*.5-.37,z+(j+.5)*d,w,u+.74,d+.001);
  }
  for(const t of D){
    const seta=x+t*w*.5;
    pau(F,marfim,[seta,y+h+.568,z],[seta,y+.51,z+L],h<5.66?.134:.317,6);
    for(const k of [0,.518,1]){
      const h1=h*(1-k)+.802;
      const topo=h1+(abs(h1-round(h1/p)*p)<.013?.063:0);
      bloco(F,'ae805b',seta,y+topo*.5-.239,z+L*k,.858,topo+.478,.832);
    }
  }
}

function embasamento(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.017);
  for(const [x,y,cor] of [[.139,-.12,'aa744e'],[.171,-.41,ferro],[.123,-.633,'68413d'],[.085,-1.219,'68505b'],[.178,-1.26325,ferro],[.216,-39.66,'473943']]){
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
      K.cor(i%2?'90674d':'8b634b').quad(P(a,h),P(b,h),P(c,h),P(d,h));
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
  m.customProgramCacheKey=()=>'muro-zharad-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;').replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.061; float tre=');
    s.fragmentShader='varying vec3 vFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 N=vFace.xy;
      float pg=dot(cameraPosition.xz,N)-vFace.z;
      float pf=dot(uFoco.xz,N)-vFace.z;
      if(dot(N,N)>.75&&uFoco.w>0.&&pf<.4&&pg>-.38&&distance(vW.xz,uFoco.xz)<16.)discard;
      if(vAux.x>8.){
        vec2 X=vec2(dot(vW.xz,vec2(N.y,-N.x)),vW.y);
        float dx=vAux.x<9.5?1.59:1.12;
        vec2 tex=X/vec2(dx,.66*dx);tex.x+=.47*mod(floor(tex.y),2.);
        vec2 f=abs(fract(tex)-.5); float ve=max(f.x,f.y);
        vec2 ix=floor(tex);float r=fract(17.31*fract(ix.x*.45712+ix.y*.6951));
        float luz=.884+.26*r+.077*sin(dot(X,vec2(1.31,3.72)));
        float g=1.-smoothstep(.018,.097,fwidth(ve));
        luz*=1.-g*.46*smoothstep(.457,.5,ve);
        diffuseColor.rgb*=luz;
      }`);
  };

  // A cidade usa um programa de piso. Cada material informa a sala e o andar.
  const base=q.piso.onBeforeCompile,raio=Number(q.s.R.toFixed(4));
  q.piso.customProgramCacheKey=()=>'terracos-rubros';
  q.piso.onBeforeCompile=function(s){
    base.call(this,s);
    s.uniforms.uRaioSala={value:raio};
    s.uniforms.uPavimento={value:a};
    s.fragmentShader='uniform int uPavimento; uniform float uRaioSala;\n'+s.fragmentShader.replace('float poca=pedra?', 'float poca=false?').replace('// veias da bruma',`
      if(!ponte){
        float t=atan(c.y,c.x),m=dO/uRaioSala;
        float ang=t/6.2831853+.5;
        float d=abs(m-.754);
        float emb=(1.-smoothstep(.018,.023,d))*.88+.51*(1.-smoothstep(.003,.008,abs(d-.042)));
        float volta=abs(fract(ang*24.+.5)-.5);
        float ponta=abs(d-.083)+volta*.126;
        float valor=max(emb,.92*(1.-smoothstep(.013,.019,ponta)));
        vec3 bronze=uPavimento==1?vec3(.247,.454,.496):vec3(.56,.32,.129);
        diffuseColor.rgb=mix(diffuseColor.rgb,bronze,valor*(.8+.2*gr));
        if(uPavimento==2){
           float radial=abs(cos(t*8.));
           float aro=abs(m-.461-.031*radial);
           float glifo=abs(m-.196*radial);
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.244,.121,.106),.67*(1.-smoothstep(.011,.021,min(aro,glifo))));
        }
      }else{
        float faixa=abs(abs(q.x)-2.639);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.23,.147),.782*(1.-smoothstep(.09,.143,faixa)));
      }
      // veias da bruma`);
  };
}

// Os pés e as bases ocupam o raio reservado pela planta. As luzes de chão
// mantêm a altura original, mesmo com o novo plinto em volta do poste.
function baseDaOficina(F,p){
  const r=p.r;
  if(p.t==='lago'){
    // Água de resfriamento ao redor da cuba central, com cinta de cobre.
    F.cor('41393d').lofa([[-.066,r-.113],[.145,r],[.434,r-.079],[.465,r-.257],[.242,r-.29]],24,{t0:0,t1:0});
    F.cor(cobre,.32).lofa([[.325,r-.024],[.359,r-.008],[.42,r-.024],[.441,r-.105]],24,{t0:0,t1:0});
    F.cor('326f7d',.24,.086).lofa([[.263,r-.161],[.307,r-.173]],24,{t0:0});
    for(const d of D){
      F.em(0,0,0,0,d*1.037);
      F.em(0,1.307,2.05,PI*.5);
      F.cor(cobre,.35).lofa([[0,.156],[.218,.162],[.336,.118],[.429,.123]],8);
      F.cor(bronze,.31).lofa([[.331,.148],[.444,.15],[.456,.103]],8,{t0:0,t1:0});
      F.sai();
      // O filete sai na horizontal e chega à calha quase na vertical.
      const filete=Array.from({length:8},(_,i)=>{
        const t=i/7;
        return [0,1.307-1.035*t*t,2.471+.302*t];
      });
      F.cor('5db5c2',.19,.285).curva(filete,.084,7);
      F.cor('cff9ef',.14,.35).curva(filete.map(([x,y,z])=>[.051,y+.034,z+.048]),.019,4);
      aro(F,'a4ede4',0,.318,2.773,.143,.031,10,.26);
      for(const j of [0,1]){
        const n=j?9:6,raio=j?.24:.369;
        const arco=Array.from({length:n+1},(_,i)=>{
          const t=d*(j*PI+i*3.96/n);
          return [raio*cos(t),.318,2.773+raio*sin(t)];
        });
        F.cor(j?'8ad8d2':'5caeba',.23,.2).curva(arco,j?.022:.015,4);
      }
      F.sai();
    }
    for(let j=0;j<8;j++){
      const t=j*PI/4;
      F.em((r-.205)*sin(t),.418,(r-.205)*cos(t),0,t);
      bloco(F,bronze,0,0,0,.226,.162,.324);
      F.sai();
    }
  }else if(p.luz&&r>.36){
    F.cor(ferro,.2).lofa([[-.062,r-.067],[.086,r],[.184,r-.023],[.277,r*.64]],12,{t0:0});
    F.cor(bronze,.23).lofa([[.136,r-.009],[.172,r-.005],[.194,r-.047]],12,{t0:0,t1:0});
  }else if(p.t==='suporte'||p.t==='biombo'||p.t==='viga'){
    const jarro=p.t==='suporte';
    F.cor(jarro?'48404c':'694436').lofa([[-.058,r-.062],[.119,r],[.254,r-.063],[.272,r-.123]],12,{t0:0});
    F.cor(jarro?bronze:aco,.31).lofa([[.105,r-.001],[.178,r-.004],[.207,r-.065]],12,{t0:0,t1:0});
    if(jarro)F.cor('966236',.21).lofa([[.241,.492],[.367,.419],[.378,.354],[.268,.328]],9,{t0:0,t1:0});
    return .265;
  }else if(p.t==='pedra'&&r>.934){
    F.cor('573832').lofa([[-.068,r-.048],[.11,r],[.192,r-.021]],12,{t0:0});
    F.cor('876044').lofa([[.17,r-.042],[.219,r-.029],[.231,r-.081]],12,{t0:0});
    return .226;
  }
  return 0;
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
    const base=baseDaOficina(F,p);
    if(base)F.em(0,base,0);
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
        F.cor('42828a',.22,.084).lofa([[1.283,2.063],[1.406,2.08]],12);
        for(const d of D){
          const reflexo=Array.from({length:7},(_,i)=>[d*(.29+i*.205),1.419,d*(1.65-.022*i*i)]);
          F.cor('82ccc3',.235,.136).curva(reflexo,.022,4);
        }
        for(const y of [.399,.972]){
          const r=1.986+y*.176;
          F.cor('304552').lofa([[y-.096,r-.11],[y-.066,r+.079],[y+.066,r+.089],[y+.094,r-.1]],12,{t0:0,t1:0});
        }
      }else if(p.t==='arvore'||p.t==='viga'||p.t==='biombo'){
        const k=volume++;
        if(cen.P.andar===2){
          if(k%3===1)anfora(F,0,0,0,1.11,'863733');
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
    if(base)F.sai();
    F.sai();
    caber(F,p,i);
  }
}



function passagemBaixa(cen,s,F){
  const {x,z}=s.saida,y=cen.P.altura(x,z)-.092,a=cen.P.andar;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const u=d*2.802;
    bloco(F,a?'58414b':'703826',u,2.24,0,.793,4.739,.991);
    for(const j of [0,1,2,3])bloco(F,j%2?'504753':'39323d',u,.296+j*1.13,0,.951,.287,1.093);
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
  if(a===1){
    for(const d of D){
      bloco(F,'584757',d*2.802,5.249,0,.917,1.62,1.103);
      bloco(F,'aa795e',d*2.802,5.629,0,1.043,.353,1.347);
      pau(F,ferro,[d*2.813,4.521,0],[d*1.258,6.629,0],.438,8);
    }
    bloco(F,ferro,0,6.282,0,7.587,.874,1.18);
    bloco(F,'855c50',0,6.747,0,7.936,.269,1.394);
    F.em(0,6.452,.572,PI*.5);
    for(const d of D){
      aro(F,bronze,d*.724,0,0,.887,.119,14);
      aro(F,d<0?'71dafa':'ffaf74',d*.724,-.019,0,.642,.081,14,.76);
    }
    F.sai();
  }else ferradura(F,0,4.57,0,2.335,2.092,.886,ferro,'a35535',14,1.108);
  for(const d of D){
    bloco(F,bronze,d*2.755,4.442,0,1.28,.359,1.323);
    pau(F,ferro,[d*2.69,5.291,.168],[d*1.681,7.652,.131],.128);
    bloco(F,ferro,d*1.658,7.322,0,.371,1.468,.676);
    lume(F,d*1.658,8.497,0,1.08);
  }
  bloco(F,bronze,0,7.553,0,5.43,.306,.577);
  F.sai();saida(cen,s,a?0xffb66a:0xffdd8a);
}

// As muretas ficam sobre as cabeças das paredes do terraço, atrás da linha da planta.
function peitoril(F,a,x,z,w){
  if(w<.04)return;
  F.em(x,0,z);
  bloco(F,ferro,0,.109,0,w,.314,.441);
  const recuo=min(w*.231,.36);
  if(a===1){
    for(const h of [.463,1.073])bloco(F,h>1?bronze:ferro,0,h,0,w-2*recuo,.134,.209);
    const n=ceil(w/2.614);
    for(let i=0;i<n;i++)bloco(F,'4e4454',w*((i+.5)/n-.5),.551,0,.186,1.164,.268);
  }else{
    bloco(F,a===2?'70606a':'694c49',0,.493,0,w,.667,.46);
    bloco(F,a===2?'b98653':'c07d51',0,.866,0,w-2*recuo,.148,.592);
    for(let i=-w*.5+1.34;i<w*.5-.27;i+=3.554){
      bloco(F,ferro,i,.527,0,.422,1.249,.601);
      bloco(F,bronze,i,1.175,0,.508,.107,.685);
    }
  }
  for(const b of D){
    const x=b*(.5*w-recuo*.57),k=min(1,recuo/.36);
    bloco(F,ferro,x,.467,0,.411*k,1.146,.423);
    bloco(F,bronze,x,1.131,0,.479*k,.193,.508);
  }
  F.sai();
}
function bigorna(F,x,y,z,k=1){
  F.em(x,y,z,0,0,0,k);
  F.cor('4c2c25').lofa([[-.086,.694],[.798,.624]],9);
  for(const h of [.204,.596])F.cor(ferro,.488).lofa([[h,.719-h*.094],[h+.12,.716-(h+.12)*.094]],9);
  F.em(0,.769,0).cor('514853',.463).chapa([[-.932,0],[.82,0],[.727,.199],[.418,.379],[.818,.606],[1.28,.698],[1.28,.938],[-2.057,.938],[-1.707,.69],[-.974,.642],[-.554,.35],[-.69,.212]],.787);
  bloco(F,'aaa7a8',-.104,.966,0,2.833,.106,.834,.049,.61);F.sai().sai();
}
function fole(F){
  for(const q of D)pau(F,madeira,[q*1.94,.18,-.6],[q*1.747,2.7,-.6],.327,5);
  for(let j=0;j<6;j++){
    const t=j/6;
    F.em(0,.594+j*.282,-.577,0,0,.021*(j-3)).cor(j%2?'653d2f':'965439').lofa([[-.159,1.816,.847],[0,2.035,.992],[.186,1.797,.827]],9);F.sai();
  }
  bloco(F,madeira,0,2.224,-.56,4.395,.247,1.917);
  bloco(F,madeira,0,.41,-.56,4.565,.669,1.952);
  pau(F,bronze,[1.913,1.422,-.433],[2.961,1.191,-.404],.29);
}
function fornoPequeno(F,k){
  const W=k==='forninho';
  F.cor(ferro).lofa([[-.03,2.251,1.739],[1.785,2.188,1.708],[2.988,1.677,1.313],[3.724,.818,.778],[5.139,.79,.763]],10);
  for(const [h,r] of [[2.116,2.158],[4.614,.88],[5.123,.953]])F.cor(bronze).lofa([[h,r,r*.805],[h+.216,r+.032,r*.805]],10);
  bloco(F,'461f2a',0,1.128,1.651,2.233,1.364,.271);
  ferradura(F,0,1.668,1.726,1.121,.57,.314,tijolo,'e1955d',9,.308);
  bloco(F,'ff6522',0,1.147,1.815,1.978,.952,.056,1.452);
  for(let i=-2;i<=2;i++)bloco(F,ferro,i*.43,1.148,1.874,.091,1.077,.113);
  bloco(F,'8f6253',0,.41,1.677,3.291,.438,.822);
}
function giro(F,x,y,z,r,angulo){
  F.em(x,y,z,PI*.5+angulo,.188,0);
  aro(F,bronze,0,0,0,r,.093,26);
  aro(F,'70cfda',0,0,0,r*.912,.048,26,.36);
  for(const q of D)pau(F,bronze,[-r*.707,0,q*r*.707],[r*.707,0,-q*r*.707],.046);
  F.cor('a6f4fc',.32,.57).bola(.286,.125,.287,8,4);F.sai();
}
function oficina(F,k){
  if(k==='martelo'||k==='resfria'){
    bigorna(F,-.731,0,.289,1.284);
    pau(F,madeira,[-1.09,2.288,.207],[.523,2.326,.251],.087);
    bloco(F,ferro,-.903,2.369,.233,.513,.235,.717);
    F.em(2.089,0,-.117).cor('7a5a41').lofa([[-.013,.933],[1.04,1.15],[1.13,1.034],[.859,.895]],10,{t1:0});
    F.cor('46727b',.197,.122).lofa([[.812,.988],[.929,1.018]],10);F.sai();
  }else if(k==='colunas'){
    for(const d of D)coluna(F,d*1.515,0,0,6.173,.673);
    bloco(F,ferro,0,6.191,0,4.925,.573,1.523);
    bloco(F,bronze,0,6.476,0,5.111,.17,1.642);
    pau(F,bronze,[0,6.091,0],[0,5.077,0],.081);
    sinoMenor(F,0,3.839,0,1.18);
  }else if(k==='fole')fole(F);
  else if(k==='forninho'||k==='guardiao')fornoPequeno(F,k);
  else if(k==='orbita'||k==='luneta'){
    F.cor(ferro).lofa([[-.084,1.633],[.281,1.61],[.543,1.219],[1.992,.565],[2.172,.944]],10);
    if(k==='orbita'){
      giro(F,0,3.519,0,1.416,.373);
      giro(F,0,3.519,0,1.662,-.645);
      pau(F,bronze,[0,1.753,0],[0,3.532,0],.182);
      for(let i=0;i<3;i++)rolo(F,1.506+.131*i,.136,.48*i,.973,.01);
    }else{
      pau(F,bronze,[0,2.087,0],[0,3.344,0],.222);
      pau(F,bronze,[0,3.198,-.724],[0,3.198,.724],.192);
      for(const b of D){
        bloco(F,'806048',0,2.717,.624*b,.361,1.379,.234);
        pau(F,bronze,[0,3.292,.521*b],[0,3.292,.82*b],.247,9);
      }
      F.em(0,3.363,.036,0,-.231,1.033).cor(ferro,.49).lofa([[-2.284,.318],[-.076,.436],[1.813,.684],[2.023,.771]],10);
      for(const [a,r] of [[-2.193,.393],[-.137,.51],[1.953,.809]])F.cor(bronze).lofa([[a-.128,r],[a+.109,r]],10);
      F.cor('a2eff8',.396,.682).lofa([[2.034,.612],[2.109,.629]],10);F.sai();
    }
  }else if(k==='vagoneta'||k==='carvao'){
    for(const d of D){
      bloco(F,ferro,0,.061,.728*d,6.418,.156,.164);
      for(const r of D){
        F.em(r*1.236,.653,d*.716,PI*.5).cor('796754',.471).lofa([[-.177,.551],[.164,.533]],8);F.sai();
      }
    }
    bloco(F,ferro,0,1.173,0,3.978,.593,1.953);
    for(let i=0;i<4;i++)for(const e of D){
      F.em((i-1.45)*.857,1.536+.14*sin(i+e),e*.475,.1,i*.678,.21).cor(i===2&&k==='vagoneta'?'fb7047':'42343a',.299,i===2&&k==='vagoneta'?.447:0).bola(.59,.61,.488,5,3);
      F.sai();
    }
    for(const e of D)bloco(F,'655248',0,1.527,e*1.003,3.978,.77,.132);
  }else if(k==='tecido'){
    for(let i=-1;i<=1;i++){
      F.em(i*1.82,2.186,.167).cor(['b44632','b87132','913e35'][i+1]).chapa([[-.788,1.632],[.788,1.632],[.718,-.873],[0,-1.589],[-.718,-.873]],.095);
      bloco(F,'e79139',0,.325,.075,1.464,.186,.073);
      F.em(0,-.115,.074,0,0,PI*.25);bloco(F,linho,0,0,0,.423,.422,.074);F.sai().sai();
    }
    pau(F,bronze,[-3.064,3.806,.162],[3.064,3.806,.162],.097);
    for(const d of D)bloco(F,madeira,2.822*d,1.972,.166,.165,4.112,.182);
  }else if(k==='lanças'||k==='escudo'){
    for(const d of D)bloco(F,madeira,2.012*d,1.283,0,.257,2.587,.292);
    for(const y of [.44,2.251])bloco(F,madeira,0,y,0,4.727,.133,.143);
    for(let j=-2;j<=2;j++)lança(F,j*.836,0,.139,3.28+.313*cos(j));
    for(const d of D)escudo(F,d*1.381,1.438,.39,1.193,k==='lanças'?'983c36':'373042');
  }else if(k==='mesa'||k==='moldes'){
    mesa(F,5.671,1.17,0,1.614,madeira);
    for(let i=-2;i<=2;i++){
      if(k==='mesa'){
        F.em(i*1.023,1.17,0).cor(i%2?'dc8852':'a64b39').lofa([[0,.184],[.371,.395],[.391,.365],[.136,.185]],8);F.sai();
      }else{
        bloco(F,ferro,i*1.046,1.29,0,.936,.236,1.343);
        aro(F,bronze,i*1.046,1.412,0,.35,.072,14);
      }
    }
    bloco(F,madeira,0,.56,1.472,4.981,.173,.414);
    for(const d of D)bloco(F,madeira,d*1.837,.246,1.472,.211,.528,.331);
  }else{
    for(let i=-2;i<=2;i++){
      const k=.627+.506*(1+.74*cos(i*2.376+.491));
      anfora(F,i*1.153,0,.741*cos(i*3.2),k,[tijolo,'b96b3d','597984'][abs(i)]);
    }
  }
}
function coluna(F,x,y,z,h,r){
  F.em(x,y,z);
  F.cor('55495c',.11).lofa([[-.039,1.211*r],[.554,1.184*r],[.798,.883*r],[h-.791,.731*r],[h-.581,1.184*r],[h,1.236*r]],8);
  for(const b of [.497,h-.559])F.cor(bronze,.22).lofa([[b-.082,1.254*r],[b+.121,1.281*r]],8);F.sai();
}
function painel(cen,s,v,F){
  const a=cen.P.andar,w=v.w;
  if(!v.modelo){
    peitoril(F,a,0,-.27,w);
    return;
  }
  const e=min(1,(w-.18)/6.769),d=5.07*e,H=s.y-cen.nivel+1.296;
  bloco(F,basalto,0,-H*.5,-d*.5,w-.076,H-.042,d);
  bloco(F,a===1?'604a52':'845445',0,-.123,-d*.5,w-.152,.232,d+.134);
  peitoril(F,a,0,-d+.173,w-.083);
  for(const b of D){
    F.em(b*(w*.5-.187),0,-d*.5,0,PI*.5);peitoril(F,a,0,0,d-.24);F.sai();
  }
  F.em(0,.004,-d*.553,0,0,0,e);
  oficina(F,v.modelo);F.sai();
  for(const x of [-w*.5+.498,w*.5-.481]){
    bloco(F,ferro,x,.521,-.173,.316,1.192,.324);
    bloco(F,bronze,x,1.089,-.173,.399,.167,.401);
  }
  pau(F,madeira,[-w*.5+.46,.733,-.174],[w*.5-.504,.733,-.174],.089);
}
function nicho(cen,s,v,F){
  const p=v.lote,{w,d,desvio,recuo}=p,a=cen.P.andar;
  const h=p.desnivel||0,alto=p.y-cen.nivel+2.68;
  const acesso=a===2?5.8:0,r=min(a===2?1.817:2.618,v.w*.371);
  const ini=lim(acesso+desvio,-v.w*.5+r+.19,v.w*.5-r-.19),n=p.degraus||1;
  for(let i=0;i<n;i++){
    const u=i/n,z=(i+1)/n;
    const pt=(x,l,y)=>[mist(ini,desvio+acesso,l)+r*x,y,-l*recuo];
    const y=z*h-.009;
    const q=[pt(-1,u,y),pt(-1,z,y),pt(1,z,y),pt(1,u,y)];
    F.cor('997657').quad(...q.slice().reverse());
    for(let j=0;j<4;j++){
      const A=q[j],B=q[(j+1)%4];
      F.cor(ferro).quad(A,B,[B[0],-alto,B[2]],[A[0],-alto,A[2]]);
    }
  }
  for(const b of D){
    const w1=v.w*.5-r-b*ini;
    if(w1>.166)peitoril(F,a,ini+b*(r+w1*.5),-.233,w1);
    const A=[ini+b*r,.849,.019],B=[b*r+desvio+acesso,h+.849,-recuo-.021];
    pau(F,bronze,A,B,.094);for(const [x,y,z] of [A,B])bloco(F,ferro,x,y-.313,z,.228,1.254,.242);
  }
  pau(F,ferro,[ini-r,.652,-.059],[ini+r,.652,-.059],.123);
  F.em(desvio,h,-recuo-d*.5);
  if(a===2){
    // A abertura física divide a base, e sustenta as duas alas do Véu.
    for(const b of D){
      const l=w*.5-1.214;
      bloco(F,basalto,b*(1.214+l*.5),-alto*.5-.137,0,l,alto,d);
      bloco(F,'8a5035',b*(1.214+l*.5),-.161,0,l,.278,d+.144);
    }
    bloco(F,ferro,0,-alto*.5-.168,-4.569,2.486,alto,4.812);
  }else{
    bloco(F,basalto,0,-alto*.5-.091,0,w,alto,d);
    bloco(F,a===1?'655461':'996844',0,-.121,0,w+.061,.21,d+.071);
  }
  for(const b of D){
    const x=b*(w*.5-.126);
    F.em(x,0,0,0,PI*.5);peitoril(F,a,0,0,d-.738);F.sai();
    const tinta=w*.5-r-b*acesso;
    if(tinta>.153){
      if(a===2&&b===-1){
        peitoril(F,a,-w*.25-.697,d*.5-.215,w*.5-1.397);
        peitoril(F,a,(acesso-r+1.389)*.5,d*.5-.215,acesso-r-1.389);
      }else peitoril(F,a,b*(w*.5-.5*tinta),d*.5-.215,tinta-.143);
    }
  }
  if(B.MARCOS.fornalha)B.MARCOS.fornalha(cen,F,p);
  F.sai();
}


// As amostras das duas fornadas usam as cores que voltam nos aros do
// Observatório. As ripas são apoiadas pelos peitoris e travessas das portas.
function vitral(F,x,y,z,k,d=1){
  F.em(x,y,z,0,0,0,k);
  bloco(F,cepa,0,.421,0,1.712,2.464,.29);
  ferradura(F,0,1.334,.061,.733,.812,.287,bronze,madeira,9,.164);
  for(const v of D){
    const w=.615;
    bloco(F,v*d===1?'38768a':'a55c32',v*.343,.277,.146,w,1.949,.112,.542);
    for(let j=0;j<3;j++){
      F.em(v*.343,-.391+j*.621,.227,0,0,.785);
      bloco(F,ferro,0,0,-.008,.459,.459,.063);
      bloco(F,v*d===1?'7ee9f3':'ffbf58',0,0,.024,.368,.368,.073,.553,.258);
      F.sai();
    }
    bloco(F,cepa,v*.803,.277,.182,.142,2.146,.281);
  }
  bloco(F,ferro,0,.343,.179,.087,2.028,.184);
  bloco(F,bronze,0,1.363,.189,1.613,.131,.214);
  F.em(0,1.419,.134).cor(d>0?'86edff':'ffc369',.22,.6).chapa([[-.612,.013],[.612,.013],[.485,.33],[0,.684],[-.485,.33]],.112);
  F.sai();
  bloco(F,'745141',0,-.817,.149,2.125,.223,.663);
  F.sai();
}
function verga(F,x,z){
  F.em(x,0,z);
  for(const d of D){
    bloco(F,cepa,d*.858,1.332,.093,.247,2.786,.485);
    bloco(F,bronze,d*.866,2.741,.154,.347,.286,.553);
    bloco(F,'a56948',d*.248,1.524,.224,.044,2.178,.122);
  }
  bloco(F,bronze,0,2.989,.124,2.536,.246,.684);
  ferradura(F,0,3.012,.139,1.031,.715,.367,'bc663d','5e3634',9,.267);
  F.em(0,3.017,.086).cor('71cdde',.3,.387).chapa([[-.872,0],[.872,0],[.64,.252],[0,.596],[-.64,.252]],.132);F.sai();
  bloco(F,ferro,0,3.257,.225,.069,.541,.117);
  bloco(F,bronze,.494,1.443,.358,.208,.25,.167);
  F.sai();
}
function blocoVizinho(F,k,h){
  const b=k%2?3.74:3.137,w=2*b,a=h?(6.74+cos(k)):4.17+.833*sin(k);
  bloco(F,['ba7056','975548','9e5641','c37e4e'][k%4],0,a*.5-.211,0,w,a+.422,5.123);
  if(k%3!==2){
    bloco(F,cepa,0,.314,0,w+.079,.702,5.181);
    bloco(F,'4f3231',1.241,2.681,2.733,1.94,.286,.567);
    if(k%4!==2){
      bloco(F,'6a4539',-1.973,a+.68,-.706,1.032,3.125,1.194);
      bloco(F,'433039',-1.973,a+2.327,-.706,1.323,.366,1.489);
    }
  }
  F.em(0,a,0).cor('a3533a').chapa([[-b,0],[b,0],[0,1.21]],5.124);F.sai();
  for(const d of D){
    F.em(d*b*.54,a+.515,0,0,0,-d*atan2(1.21,b));bloco(F,k%3?'903c33':'c15236',0,0,0,b*1.164,.354,5.752);F.sai();
    if(h)bloco(F,'ffab51',d*1.617,4.321,2.611,.846,1.494,.131,.28);
    bloco(F,d>0?'673940':'f4b458',d*1.241,d>0?1.067:1.966,2.613,1.357,d>0?2.566:1.431,.143,d>0?0:.167);
  }
}
// A vidraçaria baixa dá para o alpendre de trabalho e o caminho de pedra.
// O umbral, a amostra de cor e a via se voltam ao terraço mais próximo.
function oficinaBaixa(F,k){
  F.em(-1.873,0,-.983,0,0,0,.939);
  blocoVizinho(F,k,k%3!==0);
  F.em(0,0,0,0,PI);janela(F,1.341,1.905,2.641,.859,k%2?'8fddeb':'ffc378');
  janela(F,-1.522,1.862,2.661,.731,'ed9152');F.sai();
  const b=k%2?3.74:3.137;
  F.em(-b,0,0,0,-PI*.5);janela(F,.571,1.917,.038,.857,'ffae4d');F.sai();
  bloco(F,madeira,-1.241,1.136,2.761,1.723,.217,.417);
  bloco(F,ferro,-1.241,1.952,2.762,.137,1.571,.149);
  for(const v of D)bloco(F,madeira,1.241+v*.743,1.269,2.746,.191,2.689,.242);
  bloco(F,'9f7460',1.241,.093,2.889,1.966,.247,.732);
  F.sai();
  F.em(3.531,0,.514);
  for(const v of D){
    for(const r of D)bloco(F,'683532',v*1.919,1.728-r*.123,r*2,.266,3.681-r*.246,.31);
    bloco(F,ferro,0,3.469-v*.246,v*2,4.383,.267,.338);
  }
  F.em(0,3.634,0,.123);
  bloco(F,k%2?'923531':'893732',0,0,0,4.882,.267,4.761);
  bloco(F,'b97145',0,-.014,2.411,4.958,.321,.181);
  F.sai();
  F.em(-.28,0,.437,0,-.335,0,.605);
  oficina(F,k%2?'martelo':'fole');F.sai();
  F.sai();
  F.o=10;
  bloco(F,'9a7964',-.712,.014,3.078,2.048,.081,2.431);
  bloco(F,'ab8264',.201,.008,4.888,8.497,.088,1.55);
  bloco(F,'815749',3.114,.027,3.221,1.981,.088,1.816);
  for(let i=0;i<3;i++)bloco(F,'967862',-.741,.013+i*.005,5.962+i*.839,2.601,.109,.782);
  F.o=0;
}
function fachadaEscada(F,x,z,h){
  F.em(x,0,z);
  F.o=10;bloco(F,'644552',.084,-h*.5,-.106,3.245,h+.01,.391);F.o=0;
  for(const d of D){
    bloco(F,'3a3542',1.418*d,-h*.5+.079,.11,.338,h+.051,.456);
    bloco(F,bronze,1.421*d,-.375,.105,.456,.259,.613);
  }
  bloco(F,ferro,0,-.277,.254,2.886,.324,.413);
  bloco(F,'392c38',0,-h*.549,.102,1.362,h*.65,.241);
  F.em(0,-1.444,.233,0,0,.785);
  bloco(F,bronze,0,0,.02,.89,.89,.107);
  bloco(F,'67dfea',0,0,.072,.607,.607,.144,.158);
  F.sai();
  for(let i=0;i<5;i++)bloco(F,'824c36',0,-2.891-i*.823,.218,1.936,.172,.343);
  F.sai();
}
function caldeira(F,p,cen){
  const y=cen.nivel-p.y;
  F.em(p.x,p.y,p.z,0,p.t);
  // Guardas polidas da bica, abaixo do bordo do altar, e parapeito
  // chanfrado do retorno. O lava-pés de basalto não chega à arena.
  for(const b of D){
    bloco(F,'693b3d',b*1.303,-.143,3.022,.316,.388,7.831);
    bloco(F,bronze,b*1.299,.044,3.032,.362,.089,7.888);
    bloco(F,'7b4038',b*1.287,.5*y-.889,6.763,.472,-y-.142,.697);
    bloco(F,'e26831',b*1.176,.5*y-.577,7.082,.113,-y-.644,.117,.342);
    for(let i=0;i<5;i++){
      const m=i*.192*y-1.041;
      bloco(F,ferro,b*1.268,m,6.789,.559,.374,.807);
    }
  }
  F.sai();
}
function passagemDoVeu(F,p,O){
  const d=[p.x+5.8*cos(p.t)-6.93*sin(p.t),p.z-5.8*sin(p.t)-6.93*cos(p.t)];
  const t=atan2(O.x-d[0],O.z-d[1]),L=hypot(O.x-d[0],O.z-d[1])-15.11;
  F.em(d[0],p.y-.045,d[1],0,t);
  const h=O.y-p.y,r=1.827,a=atan2(h,L);
  F.em(0,h*.5-.497,L*.5,-a);
  bloco(F,basalto,0,0,0,r*2,.939,hypot(L,h)+1.337);
  for(const b of D){
    bloco(F,ferro,b*r,.532,0,.363,1.396,hypot(L,h));
    bloco(F,bronze,b*r,1.292,0,.449,.133,hypot(L,h));
  }
  F.sai();
  const n=ceil(L/6.831);
  for(let i=0;i<n;i++){
    const t=(i+.134)/n,FY=t*h;
    F.em(0,FY-.839,t*L).cor(ferro).lofa([[-41,1.488],[-1.84,1.32],[.153,2.152]],8);F.sai();
    for(const b of D){
      bloco(F,'8b5343',b*r,FY+.856,t*L,.537,1.523,.468);
      if(i%2===0)lume(F,b*r,FY+1.921,t*L,.586,'ffb251');
    }
  }
  F.sai();
}

// A empena posterior tem venezianas sobre as bocas de calor e uma abertura
// superior para a ventilação. Os vidros altos vêm dos dois lotes da oficina.
function respiro(F,w,h,j,alto){
  F.em(0,0,-3.027,0,PI);
  const k=j%3;
  const lado=j%2?1:-1;
  bloco(F,'673b34',0,h-.147,.04,w+.094,.242,.247);
  for(const d of D){
    const x=d*(w*.5-.226);
    bloco(F,'663731',x,.5*h,.031,.302,h+.042,.277);
    bloco(F,'bd7954',x,.513,.072,.438,.931,.367);
    pau(F,'753d34',[d*w*.481,h-.045,.092],[0,h+1.262,.092],.124,4);
  }
  F.em(0,h+.386,.115,0,0,PI*.25);
  bloco(F,ferro,0,0,0,.811,.811,.251);
  bloco(F,k===2?'6fb3c9':'ffac5e',0,0,.123,.582,.582,.143,.464);
  F.sai();
  if(alto){
    bloco(F,'834836',0,3.911,.049,w+.112,.277,.359);
    for(const d of D)janela(F,d*(k===1?1.077:1.637),h-1.379,.038,.788,d*lado>0?'ffa664':'81c2d5');
  }
  const b=alto?1.729:min(1.772,h*.426);
  F.em(lado*(k===1?.14:1.292),b,.042);
  const U=k===1?1.863:.994;
  bloco(F,ferro,0,.251,0,U*2+.325,1.698,.234);
  for(const d of D){
    bloco(F,k===1?'c75b26':'ed9c3e',d*U*.504,.217,.146,U*.888,1.316,.114,.664);
    bloco(F,cepa,d*(U+.131),.203,.152,.241,1.96,.394);
  }
  for(let z=0;z<3;z++){
    F.em(0,z*.462-.186,.251,.229);
    bloco(F,madeira,0,0,0,U*2,.167,.362);F.sai();
  }
  bloco(F,'925139',0,-.714,.114,2*U+.783,.187,.552);
  bloco(F,'944c31',0,1.142,.229,2*U+.661,.219,.705);
  F.sai();
  if(k!==1){
    F.em(-lado*1.386,0,.043);
    if(!k){
      for(const d of D)janela(F,d*.512,b+.173,.011,.615,'7bcee5');
    }else{
      const altura=alto?3.785:h*.932;
      bloco(F,'4e342b',0,altura*.5,0,.791,altura,.68);
      for(let i=0;i<3;i++)bloco(F,'ba7650',0,altura*(.23+i*.271),.067,.95,.202,.805);
    }
    F.sai();
  }
  F.sai();
}

// Ruas rebaixadas no pé dos terraços. Cada escada chega à faixa de calçamento
// que acompanha a oficina no nível inferior, paralela à galeria dos heróis.
function escadaBairro(F,x,z,h,k){
  F.em(x,0,z,0,PI*.5);
  const n=max(14,ceil(h/.403)),L=10.274;
  escada(F,0,-h,0,2.17,h,L,n,'7d544a');
  bloco(F,'a8724f',0,-h*.5-.054,-1.632,2.916,h+.078,3.269);
  for(const j of [-.409,-2.549])bloco(F,ferro,-1.36,.227,j,.276,1.16,.272);
  pau(F,bronze,[-1.36,.727,-.409],[-1.36,.727,-2.549],.079);
  // Ao chão, um caminho inclinado em direção à rua e às casas vizinhas.
  bloco(F,k?'6c5050':'815548',0,-h-.132,L+1.731,3.321,.241,3.462);
  F.sai();
}
function oficinaRua(F,i){
  const e=i%2===0;
  F.em(-3.431,0,-.43,0,e?.136:-.115,0,.939);
  oficina(F,e?'forninho':'fole');F.sai();
  F.em(-2.636,0,2.339,0,-.106,0,.716);
  bigorna(F,-.588,0,.402);
  for(let k=0;k<3;k++){
    const g=.744+sin(k*2.337)*.27;
    bloco(F,'865135',1.616,.345+k*.41,.43,.942,.704,.798);
    if(k===2)for(let j=0;j<4;j++){
      F.em(1.61+.246*cos(j*1.64),1.42,.429+.203*sin(j*1.64),.18*cos(j),j,.32*sin(j));
      F.cor(j%2?'79c5cc':'f7a14a',.291,.207).lofa([[-.124,.228],[.66*g,.218],[g,.023]],5);F.sai();
    }
  }
  F.sai();
  F.em(-2.956,0,-1.214);
  for(const x of D){
    bloco(F,'573239',x*2.95,2.498,4.68,.244,5.315,.243);
    bloco(F,ferro,x*2.95,2.816,.2,.299,5.873,.337);
    pau(F,madeira,[x*2.95,5.528,.11],[x*2.95,5.132,4.799],.128);
  }
  pano(F,5.886,5.611,0,4.778,e?'863628':'984533','dba45c',1.47);
  F.sai();
  F.em(2.925,.009,-1.312,0,.026,0,.918);
  casa(F,i+5,true,true);F.sai();
}
function patamar(cen,F,i,u,c,d,r,y,extra=false){
  const a=cen.P.andar,baixo=cen.nivel-y,calce=baixo+.154;
  // Faixa de basalto e caixilhos de drenagem no embasamento da quadra.
  alvenaria(F,0,0,-1.246,14.72,-baixo+1.891,10.796,a===2?'65424b':'785048');
  bloco(F,a===2?'a06e5d':'ac7151',.031,-.109,-1.25,14.816,.206,10.931);
  for(const j of [-6.832,-2.565,2.329,6.674]){
    bloco(F,basalto,j,.5*baixo-.231,4.082,.736,-baixo+.269,.681);
    bloco(F,'c78351',j,-.632,4.108,.894,.263,.813);
    for(let n=0;n<3;n++)bloco(F,n===2?bronze:'664246',j,-1.973-n*.361,4.438,.539,.307,.11);
  }
  for(const x of [-3.74,.114,3.904])F.em(x,baixo+.105,2.186,0,0,0,.79).cor(ferro).lofa([[-.282,1.284],[1.328,.82],[1.806,.458]],6).sai();
  escadaBairro(F,-3.998,5.452,-calce,!!a);
  fachadaEscada(F,-5.642,6.883,-calce);
  // Arruamento de acesso junto às canaletas de calor.
  bloco(F,a?'594147':'836153',.74,baixo-.024,5.482,18.021,.219,3.943);
  bloco(F,ferro,8.35,baixo-.069,.393,2.841,.241,12.148);
  if(a===2){
    F.em(-2.703,0,.42);oficina(F,'colunas');F.sai();
    for(const k of [-1,1]){
      F.em(3.769,0,-.428+k*1.763);
      coluna(F,0,0,0,4.953,.681);F.sai();
    }
    bloco(F,bronze,3.759,5.123,-.437,1.759,.489,5.457);
    F.em(2.865,0,1.836,0,-.168,0,.659);
    oficina(F,i%2?'martelo':'luneta');F.sai();
    for(const x of [-5.36,5.392]){
      bloco(F,basalto,x,1.52,-5.082,2.417,3.156,2.576);
      bloco(F,bronze,x,3.178,-5.082,2.643,.257,2.773);
      lume(F,x,3.898,-5.082,1.719,'ff9344');
    }
  }else if((d===1||i%2===1)&&!extra)oficinaRua(F,2*i+(d===1?0:1));
  else{
    F.em(-2.981,0,-.888,0,-.031);casa(F,3*i+4,i%2===1,true);F.sai();
    F.em(3.632,0,-2.319,0,.111,0,.791);casa(F,3*i+7,i%2===0,true);F.sai();
    F.em(4.466,0,1.586,0,-.122,0,.699);oficina(F,'martelo');F.sai();
  }
}
function quartzo(F,t,x,z,y,h,r){
  F.em(x,y,z,sin(t)*.064,t,.087*cos(t*2));
  F.cor('282639',.26).lofa([[-.3*h,r*1.15],[h*.081,.945*r],[h*.828,.863*r],[h,.226*r]],6);
  F.cor('575770',.482,.051).lofa([[h*.708,.928*r],[h*.789,.901*r],[h*.832,.86*r]],6);
  F.em(0,.451*h,.842*r,0,0,.003).cor('81acb8',.44,.143).lofa([[-h*.293,.05,.066],[.087*h,.133,.087],[.33*h,.021,.046]],4);F.sai();
  F.sai();
}
function contrafortes(cen,F,r){
  const a=cen.P.andar;
  if(!a)return;
  const N=a===1?58:47;
  for(let j=0;j<N;j++){
    const t=(j+.316)*TAU/N;
    if(j%8<2)continue;
    F.em((r-4.021)*sin(t),cen.nivel-1.163,(r-4.021)*cos(t),0,t+PI);
    const h=(a===1?42.771:29.37)+11.134*cos(j*2.71)+3.881*sin(j);
    const d=TAU*r/N;
    for(let i=-2;i<=2;i++)quartzo(F,1.1*j+i,i*d*.195,-1.866*sin(i*1.73),0,h*(.842+.184*cos(i+j)),max(3.99,d*.214));
    if(j%4===0||j%4===1){
      for(const b of D){
        bloco(F,'53444e',b*5.479,h*.246,6.075,2.446,h*.631,2.834);
        bloco(F,bronze,b*5.479,h*.47,6.275,2.582,.819,2.934);
      }
      ferradura(F,0,h*.438,6.086,5.112,3.818,2.376,bronze,ferro,9,1.141);
      bloco(F,'f95529',0,h*.232,5.341,8.766,h*.425,1.628,.926);
      for(const l of [-2.181,0,2.181])bloco(F,'653442',l,h*.245,6.623,.518,h*.433,.636);
    }
    F.sai();
  }
}


// A projeção do piso baixo e as guias de rocha usam a mesma planta em anéis.
// Os passeios cortam as margens nos acessos, afastados dos degraus das oficinas.
function pavimento(cen,F,mx,mz,r){
  const a=cen.P.andar,m=cen.materialFundo,ant=m.onBeforeCompile,cache=m.customProgramCacheKey();
  const R=cen.sinais.rocha={x:mx,z:mz,r,nivel:cen.nivel};
  m.customProgramCacheKey=()=>cache+'-coroa-v2';
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.uniforms.uAnel={value:new T.Vector4(mx,mz,r,cen.nivel)};
    s.vertexShader=s.vertexShader.replace('+=aux.x*','+=(aux.x>8.?0.:aux.x)*');
    s.fragmentShader='uniform vec4 uAnel;\n'+s.fragmentShader.replace('float tre=',`
      if(vAux.x>8.){
        vec2 p=vW.xz-uAnel.xy;
        bool asfalto=vAux.x>12.5;
        vec2 mapa=abs(normal.y)>.84||asfalto?p:vec2(p.x+.727*p.y,vW.y);
        float dist=length(p),ang=atan(p.y,p.x);
        float desvio=2.91*sin(ang*5.)+1.68*cos(ang*11.);
        float d=abs(fract((dist-uAnel.z+18.+desvio)/42.8+.5)-.5)*42.8;
        vec2 grade=mapa/(asfalto?vec2(2.87,1.79):vec2(2.08,1.07));
        grade.x+=.47*mod(floor(grade.y),2.);
        vec2 tile=floor(grade),f=abs(fract(grade)-.5);
        float cor=fract(18.13*fract(.217*tile.x+.5268*tile.y));
        float u=max(f.x,f.y);
        float x=.636+.432*cor+.058*sin(dot(mapa,vec2(.981,2.54)));
        x*=1.-(1.-smoothstep(.019,.271,fwidth(u)))*.64*smoothstep(.429,.496,u);
        vec3 pedra=mix(diffuseColor.rgb,vec3(.077,.057,.091),asfalto?.84:.15);
        diffuseColor.rgb=pedra*x;
        if(asfalto){
          float fluxo=sin(ang*max(22.,dist)-uTempo*1.313+sin(d*9.));
          float res=sin(vW.x*6.+vW.z*2.155)*.147+fluxo*.092;
          float canal=(1.-smoothstep(1.28,1.631,d+res))*smoothstep(6.,12.,dist);
          float margem=exp(-max(d-1.47,0.)*.659);
          vec3 emite=mix(vec3(.81,.051,.009),vec3(1.731,.453,.029),.54+.41*fluxo);
          totalEmissiveRadiance+=emite*(canal*(.819+.149*sin(ang*25.+uTempo))+.231*margem*x);
          diffuseColor.rgb*=.46+.621*smoothstep(1.3,3.,d);
        }else if(vW.y<uAnel.w+3.77){
          totalEmissiveRadiance+=vec3(.25,.043,.008)*exp(-max(d-1.,0.)*.43)*max(0.,1.-(vW.y-uAnel.w)/3.77);
        }
      }
      float tre=`);
  };
  let count=0;
  F.em(mx,cen.nivel,mz);
  for(let u=r-18;u>17;u-=42.8){
    const n=ceil(TAU*u/3.619);
    for(let i=0;i<n;i++){
      const t=i*TAU/n;
      const D1=2.91*sin(t*5)+1.68*cos(t*11);
      const R=u-D1,tang=-t-atan2(14.55*cos(t*5)-18.48*sin(t*11),R);
      for(const e of D){
        const x=(R+1.727*e)*cos(t),z=(R+1.727*e)*sin(t);
        const rad=.78+.144*cos(i*3.711);
        if(cen.sinais.lotes.some(q=>hypot(q.x-x-mx,q.z-z-mz)<q.r+2.14))continue;
        F.em(x,-.178,z,0,tang,.123*cos(i*3));
        F.cor(i%4===0?'724443':'4b3440').lofa([[-.66,.981,1.51],[.348,rad,1.893],[.548+.223*cos(i),.36,1.313]],5);
        F.sai();count++;
      }
    }
  }
  F.sai();cen.sinais.rocha.pecas=count;
}
function cidadeBaixa(cen,F,X,Z,R){
  const a=cen.P.andar;
  const P=cen.P,O=cen.sinais.observatorio;
  const v=cen.sinais.lotes;
  const rua=cen.sinais.bairros=[],boca=P.salas.find(q=>q.saida);
  const lado=a===1?24:20;
  for(let i=0;i<11;i++)for(let j=0;j<12;j++){
    const x=X+(i-5)*lado+5.836*sin(j*.936+i),z=Z+(j-5.5)*lado+3.429*cos(i*2.349+j);
    if(boca){
      const u=x-boca.saida.x,w=z-boca.saida.z;
      if(u*boca.fx+w*boca.fz>0&&abs(u*boca.fz-w*boca.fx)<9.32+.118*hypot(u,w))continue;
    }
    const d=hypot(x-X,z-Z);
    const t=atan2(X-x,Z-z);
    const r=8.24,m=atan2(z-Z,x-X);
    if(d>R-10||d<12||hypot(x-O.x,z-O.z)<27||v.some(q=>hypot(q.x-x,q.z-z)<q.r+r+1.066))continue;
    if(P.formas.some(f=>geo.sd(f,x,z)<r+3.109)||cen.lotes.some(q=>hypot(q.x-x,q.z-z)<q.r+r+2.716))continue;
    if(rua.some(q=>hypot(q.x-x,q.z-z)<q.r+r+.764))continue;
    const vira=(d-R+18+2.91*sin(5*m)+1.68*cos(11*m))/42.8;
    if(abs(vira-round(vira))*42.8<r+2.1)continue;
    // Perto do centro, a oscilação das margens pode mudar de sentido
    // dentro da mesma quadra. Verificar também o interior da roda de apoio.
    let folga=1e4;
    for(let c=-8;c<=8;c++)for(let z1=-8;z1<=8;z1++){
      const dx=c*r/8,dz=z1*r/8;
      if(dx*dx+dz*dz>r*r)continue;
      const ax=x+dx-X,az=z+dz-Z,m=atan2(az,ax),d=hypot(ax,az);
      const v=(d-R+18+2.91*sin(5*m)+1.68*cos(11*m))/42.8;
      folga=min(folga,abs(v-round(v))*42.8-1.727);
    }
    if(folga<1.1)continue;
    const k=11*i+j,y=cen.nivel-.006;
    const tipo=a===1||a===2&&k%3!==2?'quartzo':k%9===1?'torre':'oficina';
    F.em(x,y,z,0,t);
    if(a===1||a===2&&k%3!==2){
      const h=8.92+6.1*cos(k*2.964);
      for(let e=-2;e<=2;e++)quartzo(F,i+e,e*1.877,2.6*cos(k+e),0,h*(.921+.366*sin(k*3.42+e)),1.789);
      if(k%4===2){F.em(0,0,3.629);oficina(F,'forninho');F.sai();}
    }else if(k%9===1)torre(F,1,13.46);
    else oficinaBaixa(F,k);
    F.sai();rua.push({x,y,z,t,r,tipo,k,folga});
  }
}


function alvenaria(F,x,y,z,w,h,d,cor='75605d'){
  F.em(x,y,z);
  F.o=10;bloco(F,cor,0,-h*.5,0,w,h,d);F.o=0;
  for(const a of [-.286,-1.323])bloco(F,a>-1?'a3714e':'583e42',0,a,0,w+.176,.232,d+.351);
  F.sai();
}
function janela(F,x,y,z,k,cor){
  F.em(x,y,z,0,0,0,k);
  bloco(F,ferro,0,0,0,1.224,2.273,.146);
  bloco(F,cor,0,.034,.076,.911,1.998,.094,.679);
  bloco(F,'6c3a34',0,-1.094,.136,1.42,.176,.448);
  bloco(F,ferro,.008,.072,.168,.123,1.997,.108);
  F.sai();
}
function casa(F,j,alto=false,perto=false){
  const h=(alto?7.129:4.794)+.668*cos(j*1.523);
  const d=6.057,w=7.139+.732*sin(j);
  const tom=['b27654','d09a67','b58464','ac6b54','bb7152'][j%5],cor=['a4392b','91312a','8c3e36','be573a'][j%4];
  bloco(F,tom,0,h*.5-.106,0,w,h+.212,d);
  bloco(F,'5a3834',0,.46,0,w+.116,.928,d+.121);
  empena(F,w,d,h,1.373,cor,tom,'673737',.533);
  const lado=j%2?-1:1;
  bloco(F,ferro,lado*.928,1.417,3.12,1.674,2.861,.263);
  bloco(F,'703929',lado*.928,1.36,3.204,1.457,2.703,.186);
  bloco(F,'b4653d',lado*.928,2.802,3.26,2.024,.227,.412);
  bloqueEntrada(F,lado);
  if(perto)verga(F,lado*.928,3.054);
  for(const r of D){
    if(r===1){
      if(perto)vitral(F,-lado*2.127,1.913,3.071,.893,lado);
      else janela(F,-lado*2.127,2.333,3.096,.861,'ffbf60');
    }
    F.em(w*.5*r,0,0,0,r*PI*.5);
    if(perto){
      vitral(F,r*1.344,1.91,.034,.826,r);
      vitral(F,-r*1.316,1.94,.034,.824,-r);
    }else janela(F,r*1.324,2.43,.034,.77,'f89a55');
    if(alto)janela(F,-r*1.219,h-1.661,.034,.889,'ffcb77');
    F.sai();
    if(alto){
      if(perto)vitral(F,r*1.86,h-2.009,3.049,.808,r);
      else janela(F,r*1.77,h-1.561,3.137,.79,'ffc77a');
    }
    if(perto)bloco(F,cepa,r*(w*.5-.125),h*.5-.193,3.12,.273,h-.052,.266);
  }
  if(perto){
    F.em(-1.762*lado,0,3.116);
    bloco(F,madeira,0,3.607,.19,2.584,.127,.219);
    for(const r of D)bloco(F,madeira,r*1.063,1.609,1.517,.143,3.32,.166);
    pano(F,2.341,3.637,.11,1.445,j%2?'d8844d':'aa3731',linho,.41);
    F.sai();
  }
  if(perto)respiro(F,w,h,j,alto);
  if(j%3===1){
    F.em(1.724,h-.896,-.282);
    bloco(F,'723d33',0,1.76,0,1.296,3.536,1.213);
    bloco(F,ferro,0,3.451,0,1.576,.366,1.537);F.sai();
  }
}
function bloqueEntrada(F,lado){
  bloco(F,'855548',lado*.928,.126,3.412,2.299,.27,.73);
  bloco(F,'855548',lado*.928,.071,3.951,2.433,.169,.47);
}
function torre(F,k,h){
  F.o=9;
  F.cor(k?'704849':'5d4651').lofa([[-1.589,3.293],[h-.736,2.583],[h,3.316]],9);
  F.o=0;
  for(const l of [h*.48,h-.862,h-.19])F.cor(bronze).lofa([[l-.137,3.162],[l+.113,3.153]],9);
  for(let i=0;i<9;i++){
    F.em(0,h,0,0,i*TAU/9);
    bloco(F,'62434a',0,1.747,2.418,.373,3.62,.373);
    F.sai();
  }
  F.cor('963e2c').lofa([[h+3.414,3.779],[h+3.849,3.46],[h+5.911,1.877],[h+6.71,.117]],9);
  F.cor('ffb355',0,1.496).lofa([[h-.188,1.186],[h+2.769,1.22]],8);
}
function fita(F,A,B,r,cor,l=0){
  const eixo=atan2(B[0]-A[0],B[2]-A[2]),x=r*cos(eixo),z=-r*sin(eixo);
  const V=(p,q)=>[p[0]+x*q,p[1],p[2]+z*q];
  const p=[V(A,-1),V(B,-1),V(B,1),V(A,1)];
  F.cor(cor,0,l).quad(...p);F.quad(...p.reverse());
}
function encostaVulcao(F,x,z,t,H,k){
  F.em(x,0,z,0,t);
  const N=45;
  const vert=(a,b)=>{
    const r=[115,96,68,54,43,32,18,15][b]*
      (1+.102*cos(7*a+k)+.048*cos(11*a-.671*b)+.041*sin(17*a+.813*b));
    const h=[-36,.038,.224,.43,.69,.85,1,.808][b];
    return [r*sin(a),b?H*(h+.051*sin(4*a+.313*b)+.038*cos(8*a+.422*b)+.012*cos(17*a+b*.24)):-21,r*cos(a)];
  };
  for(let j=0;j<N;j++){
    const a=j*TAU/N;
    for(let b=0;b<7;b++){
      const v=vert(a,b),w=vert(a+TAU/N,b),p=vert(a,b+1),q=vert(a+TAU/N,b+1);
      F.cor(b===6?'b34025':['54404a','392f39','4a3438','694942','533b3d'][(floor(j/2)+b%2)%5],0,b===6?1.381:0);
      F.tri(v,w,p);F.tri(w,q,p);
      if(!k&&b<6&&(j===1||j===6||j===N-4)){
        // Fendas alinhadas à triangulação de cada face, com largura variável.
        // A mesma linha de solda é calculada dos dois lados da diagonal.
        const faixa=(i,k)=>{
          const eixo=.49+.176*sin(i*2.241+j*3.61);
          return eixo+k*(.126+.074*cos(i*3.16+j)+.048*sin(i*.882));
        };
        const f=(i,k)=>lim(faixa(i,k),.012,.988);
        const pontos=k=>{
          const m=f(b,k),n=f(b+1,k),h=(1-m)/(1+n-m);
          const g=(u,l,t)=>[mist(u[0],l[0],t)+.119*sin(a),mist(u[1],l[1],t)+.055,mist(u[2],l[2],t)+.119*cos(a)];
          return [g(v,w,m),g(w,p,h),g(p,q,n)];
        };
        let u=pontos(-1.5);
        for(const [k,c,l] of [[-.68,'932c1e',.48],[.515,'fd5021',1.164],[1.471,'b53922',.38]]){
          const d=pontos(k);F.cor(c,.05,l);
          for(let i=0;i<2;i++){F.tri(u[i],d[i],u[i+1]);F.tri(d[i],d[i+1],u[i+1]);}
          u=d;
        }
      }
    }
  }
  F.sai();
}
function muralha(F,r,h,b,n,l,m,tom){
  const p=(i,X,V)=>[X*sin(i*TAU/n),V,X*cos(i*TAU/n)];
  const q=(i,u,l,r,z)=>[p(i,u,l),p(i,r,z),p(i+1,r,z),p(i+1,u,l)];
  for(let i=0;i<n;i++){
    for(const [u,y,d,g,c] of [[r,b,r,h,tom],[r-.22,h-.61,r-.22,h-.17,'88594a'],[r-.402,h-.17,r-.402,h+.014,'c5895a'],[r-.402,h-.17,r+.011,h-.17,'9a644f'],[r-.402,h+.014,r+l,h+.014,m]]){
      const V=q(i,u,y,d,g);
      F.cor(c).quad(...V);F.quad(...V.reverse());
    }
    if(i%2===1){
      F.em(...p(i,r-.207,h),0,i*TAU/n);
      bloco(F,'543c42',0,(b-h)*.5,0,1.669,h-b,1.561);
      bloco(F,'915d45',0,-.364,0,1.915,.574,1.681);F.sai();
    }
  }
}
function distrito(cen,F,raio){
  const a=cen.P.andar,n=64,boca=cen.P.salas.find(s=>s.saida),lista=cen.sinais.altos=[];
  for(let j=0;j<3;j++){
    const h=(a===2?-9.476:-1.282)+j*10.461;
    const r=raio+19.677*j;
    muralha(F,r,h,h-18.637,n,19.851,'856150',j%2?'64474a':'533e46');
    const N=floor(TAU*(r+11)/12.353);
    for(let i=0;i<N;i++){
      const q=i+11*j,t=(i+.319+.109*sin(q*1.339))*TAU/N;
      if(abs(sin(t))<.053&&cos(t)>0)continue;
      const R=r+9.746+1.862*cos(q*2.499);
      if(q%6===1&&i%11!==5)continue;
      if(boca){
        const b=new T.Vector3(R*sin(t),0,R*cos(t)).applyMatrix4(F.M);
        const dx=b.x-boca.saida.x,dz=b.z-boca.saida.z;
        if(dx*boca.fx+dz*boca.fz>0&&abs(dx*boca.fz-dz*boca.fx)<10.5+.095*hypot(dx,dz))continue;
      }
      const tipo=i%11===5?'torre':q%7===2&&j<2?'escada':a===1?'':'casa';
      if(!tipo)continue;
      const W=new T.Vector3(R*sin(t),h,R*cos(t)).applyMatrix4(F.M);
      const T0=t+PI+yaw(cen.P.corr[0]);
      lista.push({tipo,x:W.x,y:W.y,z:W.z,t:T0,j,q,R,r});
      F.em(R*sin(t),h,R*cos(t),0,t+PI);
      if(i%11===5)torre(F,q%2,11.213+3.246*cos(q));
      else if(q%7===2&&j<2){
        // A escadaria parte do passeio e encontra o topo da muralha superior.
        escada(F,0,0,R-r-19.895,5.103,10.464,12.812,22,'796057');
      }else if(a!==1)blocoVizinho(F,q,q%5===2||q%8===5);
      F.sai();
    }
  }
}
function rua(cen,F){
  const P=cen.P,a=P.andar;
  const apoio=[];
  for(const [i,c] of P.corr.entries()){
    const u=.5*(c.sa+c.sb),t=yaw(c);
    for(const d of D){
      const r=a===1?7.374:11.75;
      let X;
      for(const m of [14.39,17.123,19.197,24.179,29.767]){
        const [x,z]=centro(c,u,d*m);
        if(apoio.some(q=>hypot(q.x-x,q.z-z)<r+q.r+.237)||cen.lotes.some(q=>hypot(x-q.x,z-q.z)<q.r+r+2.649)||
           P.salas.some(s=>geo.sd(s.f,x,z)<r+1.57)||
           P.corr.some(o=>{const h=lim((x-o.ax)*o.dx+(z-o.az)*o.dz,o.sa,o.sb),[v,w]=centro(o,h);return hypot(v-x,w-z)<r+o.meia+.337;}))continue;
        X={x,z,r};break;
      }
      if(!X)continue;
      apoio.push(X);
      const y=cota(c,u)-.32+1.869*sin(i*2.743+d);
      Object.assign(X,{i,d,y,t:t-d*PI*.5});
      F.em(X.x,y,X.z,0,X.t);
      if(a!==1)patamar(cen,F,i,u,c,d,r,y);
      else{
        for(let j=-3;j<=3;j++){
          const h=11.859+4.418*cos(i+j*4.33)+2.198*sin(i*.619+j);
          F.em(j*1.833,0,.971*cos(j*3.491)).cor(j%3?'474054':'39364a').lofa([[-23,2.123,3.724],[h*.429,1.982,3.337],[h,1.537,2.574]],6);F.sai();
        }
        for(const x of [-3,2.622]){
          bloco(F,ferro,x,3.734,3.019,1.381,17.331,1.223);
          bloco(F,bronze,x,5.341,3.054,1.481,.324,1.358);
        }
        bloco(F,ferro,-.212,6.45,3.761,8.711,1.079,1.531);
        ferradura(F,0,4.178,3.541,2.228,1.891,.67,bronze,ferro,10,1.288);
        bloco(F,'fc602a',0,1.969,3.652,4.416,4.064,.958,1.361);
        for(let j=-1;j<=1;j++){
          bloco(F,ferro,j*1.132,1.946,4.277,.211,4.64,.323);
          bloco(F,bronze,j*1.132,2.864,4.289,.324,.418,.456);
          quartzo(F,j*3.8,4.934*j,-.434,-4.031,15.288+sin(i+j)*9.33,1.755);
        }
      }
      F.sai();
    }
  }
  cen.sinais.lotes=apoio;
}
function cidade(cen){
  const P=cen.P,F=new Forma(66161),a=P.andar,n=cen.nivel,c=P.corr[0];
  const pts=P.salas.flatMap(s=>s.f.pts);
  const mx=.5*(min(...pts.map(v=>v[0]))+max(...pts.map(v=>v[0]))),mz=.5*(min(...pts.map(v=>v[1]))+max(...pts.map(v=>v[1])));
  const t=yaw(c),r=max(29.614+max(...pts.map(([x,z])=>hypot(x-mx,z-mz))),...cen.lotes.map(p=>hypot(p.x-mx,p.z-mz)+p.r+31.22));
  F.o=13;bloco(F,'432d37',mx,n-.429,mz,r*2+384,.834,r*2+384);F.o=0;
  F.em(mx,0,mz,0,t);

  encostaVulcao(F,0,r+127,PI,a===1?82:103,0);
  for(let i=1;i<8;i++){
    const ang=i*TAU/8,b=r+124+sin(i)*21;
    encostaVulcao(F,b*sin(ang),b*cos(ang),ang+PI,67.92+19.88*sin(i*3.611),i);
  }
  F.sai();
  rua(cen,F);
  const p=cen.lotes[0];
  const op=[];
  for(const dist of (a===2?[28,34,43,58]:[56,73,91,111,141,183,216]))for(const lado of (a===2?[26,32,37,43]:[32,-33,48,-48,62,-63])){
    const [x,z]=ponto(p,p.t,-dist,lado);
    if(P.formas.some(f=>geo.sd(f,x,z)<24)||cen.sinais.lotes.some(v=>hypot(v.x-x,v.z-z)<v.r+22))continue;
    const gap=hypot(x-mx,z-mz)-r;
    if(a!==2&&gap>=-25&&gap<=83)continue;
    op.push({x,z,score:.94*dist+.311*abs(lado)+.032*abs(gap)+.193*lado});
  }
  const {x:X,z:Z}=op.sort((a,b)=>a.score-b.score)[0]||{x:p.x-245*sin(p.t),z:p.z-245*cos(p.t)};

  const raio=a===2?max(r,hypot(X-mx,Z-mz)+26.063):r;
  F.em(mx,0,mz,0,t);
  distrito(cen,F,raio);contrafortes(cen,F,raio);
  F.sai();
  const altura=a===2?p.y+2.941:3.177;
  const entrada=ponto(p,p.t,-6.93,5.8);
  const frente=a===2?atan2(entrada[0]-X,entrada[1]-Z):p.t;
  F.em(X,altura,Z,0,frente);
  F.o=10;F.cor('493943').lofa([[-28.1,19.8],[-8.152,17.981],[-2,17.248],[0,15.88]],18);F.o=0;
  for(let j=0;j<18;j++){
    F.em(0,0,0,0,j*TAU/18);
    pau(F,basalto,[0,-.741,15.88],[0,-23.749,19.593],.646,5);
    bloco(F,bronze,0,-1.762,16.887,1.644,.442,1.272);
    F.sai();
  }
  const obs=cen.sinais.observatorio={k:'observatorio',x:X,z:Z,t:frente,y:altura};
  if(B.MARCOS.fornalha)B.MARCOS.fornalha(cen,F,obs);
  F.sai();
  if(a===2){caldeira(F,p,cen);passagemDoVeu(F,p,obs);}
  pavimento(cen,F,mx,mz,raio);cidadeBaixa(cen,F,mx,mz,raio);
  L.ancora(cen,F);
}


// Animais da ficha de Zahrak. Permanecem junto às forjas e fora da pista.
function habitantes(cen){
  const a=cen.P.andar,p=cen.lotes[0],H=new Forma(199);
  H.em(p.x,p.y,p.z,0,p.t);
  const oval=(F,c,x,y,z,w,h,d,l=0)=>F.em(x,y,z).cor(c,0,l).bola(w,h,d,9,5).sai();
  if(!a){
    const [x,y,z]=p.bigorna;
    const gato=movel(cen,H,x,y,z,'Gato da Escória',F=>{
      const cor='46424d';
      oval(F,cor,-.138,.237,-.018,.686,.313,.341);
      oval(F,'5c5663',.37,.402,0,.341,.309,.297);
      for(const d of D){
        F.em(.354+d*.192,.628,-.043,0,0,-d*.28).cor('272430').lofa([[-.042,.154,.118],[.26,.03,.031]],4);F.sai();
        oval(F,'827878',.417+d*.11,.319,.256,.101,.076,.069);
        pau(F,'17141e',[.39+d*.061,.427,.282],[.39+d*.189,.447,.259],.023);
        oval(F,'98948d',.45+d*.143,.109,.213,.148,.086,.12);
      }
      oval(F,'835554',.41,.361,.312,.059,.047,.037);
      F.cor('1f1b27').curva([[-.39,.243,-.203],[-.744,.197,-.169],[-.741,.182,.148],[-.492,.166,.287],[-.058,.144,.322],[.124,.154,.245]],.097,7);
    });
    const lagarto=movel(cen,H,-2.097,.012,2.86,'Salamandra de Fornalha',F=>{
      F.cor('973726').curva([[.132,.227,.016],[-.37,.174,-.061],[-.829,.095,-.09],[-1.032,.074,.152],[-1.476,.074,.086]],.081,6);
      oval(F,'d25227',-.139,.151,0,.48,.182,.219,.139);oval(F,'ed7d37',.45,.233,.063,.308,.178,.24,.127);
      for(const r of D){
        for(const j of D)pau(F,'b1411d',[.23*j-.166,.163,.07*r],[.416*j-.157,.054,.346*r],.073);
        oval(F,'181527',.488,.337,.245*r+.057,.047,.058,.049);
      }
      for(let j=0;j<5;j++)oval(F,'ffb453',.137-j*.163,.324-.024*Math.abs(j-1),0,.046,.056,.074,.329);
    });
    cen.fauna.gato={m:gato};cen.fauna.salamandra={m:lagarto};
    cen.movimentos.push(t=>{gato.scale.y=1+.036*sin(t*1.789);lagarto.rotation.set(0,p.t-.427-.191*sin(t*.936),0);});
  }else if(a===1){
    const canal=cen.sinais.canais[0],c=cen.P.corr[0];
    const F=new Forma(17);F.em(canal.x,canal.y,canal.z,0,canal.t);
    const m=movel(cen,F,0,0,-min(4.85,max(0,canal.l*.5-4.75)),'Serpente de Magma',F=>{
      const p=F.arco([[0,3.039,3.118],[.371,2.52,2.822],[-.334,1.357,2.58],[-.293,.548,2.218],[.418,.133,1.835],[.911,-.071,1.034],[.143,.173,.283],[-.722,.451,-.612],[.165,.643,-1.85],[.751,-.065,-2.639],[.064,-.044,-3.77]],43);
      const r=u=>.352+.09*sin(u*2*PI)-.342*u*u;
      F.cor('6c3442',.211,.151).curva(p,r,9);
      F.cor('e0682f',.092,.292).curva(p.slice(0,18).map(([x,y,z],i)=>[x,y,z+.23]),.129,8);
      for(let i=1;i<41;i+=3){
        const v=p[i],b=p[i+1],a=p[i-1];
        const t=(q,s)=>q.map((k,j)=>v[j]+(k-v[j])*s);
        F.cor(i%2?'a53b29':'b6652a',.31,.277).curva([t(b,.234),v,t(a,.247)],r(i/43)+.022,9);
      }
      oval(F,'b65d33',0,2.889,3.281,.556,.249,.723,.221);
      F.cor('652d32',.14,.216).pele([[2.74,.184,.191],[2.969,.781,.474],[3.417,.691,.409],[4.068,.239,.168]].map(([z,w,h])=>
        [[1,0],[.869,.637],[.531,1],[-.531,1],[-.869,.637],[-1,0],[-.567,-.663],[.567,-.663]].map(([x,y])=>[x*w,3.123+h*y,z])));
      F.cor('d55b28',.111,.39).curva([[0,3.514,2.967],[0,3.572,3.244],[0,3.341,3.873]],[.081,.071,.036],5);
      for(const d of D){
        oval(F,'ffe27c',d*.516,3.291,3.576,.178,.143,.167,.615);
        oval(F,'251e26',d*.555,3.291,3.697,.053,.137,.071);
        F.cor('b14c2e',.25,.39).curva([[d*.348,3.312,3.487],[d*.461,3.496,3.008],[d*.589,3.802,2.725]],[.119,.095,.01],7);
      }
    });
    const s=cen.fauna.serpente={m,submersa:0,partida:null};
    cen.movimentos.push(t=>{
      const h=cen.heroi;
      if(h&&s.partida===null&&(h.x-c.ax)*c.dx+(h.z-c.az)*c.dz>c.sa+.339*(c.sb-c.sa))s.partida=t;
      const v=lim((t-(s.partida??t))/.984,0,1);
      s.submersa=v;m.position.y=canal.y+.063+.051*sin(3*t)-4.134*v*v;
      m.rotation.set(.178*v,canal.t+PI-.08+.061*cos(1.87*t),0,"YXZ");
      m.visible=v<1;
    });
  }else{
    const big=[-5.66,0,5.089],F=new Forma(116);
    F.em(p.x,p.y,p.z,0,p.t);bigorna(F,...big,.914);F.sai();L.ancora(cen,F);
    const m=movel(cen,H,big[0],1.634,big[2],'Corvo de Cinza',F=>{
      for(const d of D){
        pau(F,'55342a',[d*.141,.025,.064],[d*.183,.427,0],.034);
        pau(F,'55342a',[d*.143,.035,.122],[d*.183,.011,.279],.033);
      }
      oval(F,'454252',0,.613,0,.287,.372,.489,.158);
      oval(F,'615767',0,.909,.433,.236,.245,.251,.176);
      for(const r of D)oval(F,'d09357',r*.204,.954,.529,.041,.042,.044,.37);
      pau(F,'554553',[0,.891,.604],[0,.844,.858],.082);
      for(let j=-1;j<=1;j++)pau(F,'302333',[.111*j,.574,-.385],[.133*j,.71,-.937],.102);
    });
    m.scale.setScalar(1.247);
    const asas=D.map(r=>{
      const G=new Forma(73);
      G.em(0,0,0);const t=movel(cen,G,r*.177,.741,-.011,'Rêmiges',F=>{
        for(let j=0;j<6;j++)pau(F,j%2?'7f7776':'454552',[r*.1,.047,.17-j*.074],[r*(1.263-j*.089),-.104,.147-j*.174],.087);
      });
      m.add(t);return t;
    });
    const corvo=cen.fauna.corvo={m,asas,partida:null};
    const alvo=m.position.clone();
    cen.movimentos.push(t=>{
      if(corvo.partida==null&&cen.heroi&&metros(cen.heroi,p)<57)corvo.partida=t;
      const v=lim((t-(corvo.partida??t))/2.28,0,1),u=1-v;
      m.position.copy(alvo);m.rotation.set(0,p.t+.921,0);m.translateZ(-3.579*u);m.position.y+=4.26*u*u;
      for(let i=0;i<2;i++){
        const e=lim((v-.861)*7.21,0,1);
        asas[i].rotation.set(0,D[i]*e*1.331,D[i]*(.25+.537*sin(t*16))*(1-e),'YXZ');
      }
    });
  }
}


// A lente e a mancha projetada são superfícies diferentes. A prata do
// espelho continua a própria malha facetada, inclusive durante a junção.
function brilho(cen,geo,p,nome,fragmento,uniformes={},mistura=0){
  const mat=new T.ShaderMaterial({
    uniforms:{tempo:cen.tempo,...uniformes},side:T.DoubleSide,
    transparent:!!mistura,depthWrite:!mistura,forceSinglePass:true,
    blending:mistura===2?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`varying vec2 v; varying vec3 q;
      void main(){v=uv;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; varying vec3 q; uniform float tempo;
      `+fragmento
  });
  const m=new T.Mesh(geo,mat);m.name=nome;
  if(p){m.position.set(p.x,p.y,p.z);m.rotation.y=p.t;}
  cen.g.add(m);return m;
}
function estudar(cen,p){
  const M=cen.salas[p.id].solido;
  const o=cen.sinais.optica={reflexo:1.417,junta:0,comeco:null,feixes:[]};
  const estado={value:new T.Vector2(o.reflexo,0)},anterior=M.onBeforeCompile,cache=M.customProgramCacheKey();
  M.customProgramCacheKey=()=>cache+'-convergencia';
  M.onBeforeCompile=function(s,r){
    anterior.call(this,s,r);
    s.uniforms.uPainel={value:new T.Vector3(p.x,p.y,p.z)};
    s.uniforms.uDisco={value:new T.Vector2(sin(p.t),cos(p.t))};
    s.uniforms.uAcende=estado;
    s.fragmentShader='uniform vec3 uPainel;\nuniform vec2 uDisco,uAcende;\n'+s.fragmentShader.replace('float tre=',`
      vec3 rua=vW-uPainel;
      vec2 xy=vec2(dot(rua.xz,vec2(uDisco.y,-uDisco.x)),rua.y-5.3);
      float mz=dot(rua.xz,uDisco)+2.44;
      if(mz>-.045&&mz<.464&&length(xy)<2.46){
        float raio=length(vec2(abs(xy.x)-uAcende.x,xy.y-.094*uAcende.x));
        vec3 cor=mix(vec3(.12,1.24,2.43),vec3(2.72,1.1,.18),smoothstep(-.5,.5,xy.x));
        cor=mix(vec3(3.,2.73,2.3),cor,smoothstep(.0,.33,uAcende.x));
        float raio2=abs(raio-.522);
        diffuseColor.rgb*=.59;
        totalEmissiveRadiance+=cor*(.937*(1.-smoothstep(.178,.381,raio))+.512*(1.-smoothstep(.008,.079,raio2))+.15*exp(-2.9*raio));
      }
      float junta=abs(abs(xy.x)-3.7);
      if(junta<.64&&abs(mz)<.78){
         float aceso=1.-smoothstep(-.141,.0,abs(xy.y+.05)-3.5*uAcende.y);
         totalEmissiveRadiance+=vec3(1.33,.204,.043)*aceso*exp(-junta*4.1);
      }
      float tre=`);
  };
  const grupo=new T.Group();grupo.position.set(p.x,p.y,p.z);grupo.rotation.y=p.t;cen.g.add(grupo);
  for(const lado of D){
    const [x,y,z]=[2.54*lado,3.51,1.85];
    const lente=brilho(cen,new T.CircleGeometry(1.24,32),null,'Lente de Irsara',`
      uniform float lado;
      void main(){
        float d=length(q.xy)/1.24,g=1.-smoothstep(.063,.18,abs(q.x+.63*q.y+.404*lado));
        float v=1.-smoothstep(.0,.027,abs(d-.834));
        vec3 c=mix(vec3(.028,.267,.48),vec3(.55,.283,.108),step(0.,lado));
        c=c*(.927+.486*q.y)+vec3(.146,.333,.397)*g+.264*v+vec3(.513,.814,.891)*pow(d,12.);
        gl_FragColor=vec4(c,.647+.292*pow(d,5.)+.078*g);
      }`,{lado:{value:lado}},1);
    lente.position.set(x,y,z);lente.renderOrder=3;grupo.add(lente);
    const feixe=brilho(cen,new T.CylinderGeometry(.176,.591,1,24,1,true),null,'Luz atravessando a lente',`
      uniform float lado;
      void main(){
         float b=.207+.233*pow(v.y,4.)+.066*pow(1.-v.y,2.);
         vec3 c=mix(vec3(.146,.846,1.231),vec3(1.3,.794,.224),step(0.,lado));
         gl_FragColor=vec4(c,b);
      }`,{lado:{value:lado}},2);
    grupo.add(feixe);
    o.feixes.push({lado,lente,a:new T.Vector3(x,y,z),b:new T.Vector3(),m:feixe});
    const [lx,ly,lz,h]=p.juntas[lado<0?0:1];
    const junta=brilho(cen,new T.PlaneGeometry(.221,h),null,'Junta de magma',`
      uniform vec2 andar;
      void main(){
        float avanco=1.-smoothstep(-.065,.0,abs(v.y*2.-1.)-andar.y*1.092);
        float fio=1.-smoothstep(.0,.47,abs(v.x-.47-.097*sin(v.y*14.+tempo)));
        vec3 cor=mix(vec3(.027,.012,.019),vec3(1.76,.134,.019)+vec3(1.52,.947,.142)*fio,avanco);
        gl_FragColor=vec4(cor,1.);
      }`,{andar:estado});
    grupo.add(junta);junta.position.set(lx,ly,lz+.018);
  }
  const vet=new T.Vector3(),Y=new T.Vector3(0,1,0),c=cen.P.corr[0];
  const posicionar=t=>{
    const her=cen.heroi;
    if(her&&o.comeco===null&&(her.x-c.ax)*c.dx+(her.z-c.az)*c.dz>c.sa+.827*(c.sb-c.sa))o.comeco=t;
    const s=t-(o.comeco??t),k=lim((s-.69)/1.88,0,1);
    const r=o.reflexo=1.417*(1-k*k*(3-2*k));
    o.junta=lim((s-2.579)/.747,0,1);
    estado.value.set(r,o.junta);
    for(const f of o.feixes){
      if(f.lado<0)f.lente.rotation.z=.687*(1-r/1.417);
      f.b.set(f.lado*r,5.3+.094*r,-2.44+.085*r);
      f.m.position.lerpVectors(f.a,f.b,.5);
      f.m.scale.y=f.a.distanceTo(f.b);
      f.m.quaternion.setFromUnitVectors(Y,vet.subVectors(f.b,f.a).normalize());
    }
  };
  posicionar(0);cen.movimentos.push(posicionar);
}
function lava(cen,p,w,caminho,nome,intensidade=1){
  const n=caminho.length,m=11,P=[],uv=[],idx=[];
  let curso=0;
  for(let i=0;i<n;i++){
    const [y,z,r=1]=caminho[i];
    if(i)curso+=hypot(y-caminho[i-1][0],z-caminho[i-1][1]);
    for(let j=0;j<m;j++){
      const u=j/(m-1),k=P.length/3;
      P.push((u-.5)*w*r,y,z);uv.push(u,curso);
      if(i&&j)idx.push(k-m-1,k-m,k,k,k-1,k-m-1);
    }
  }
  const G=new T.BufferGeometry();
  G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(idx);
  return brilho(cen,G,p,nome,`
    uniform float forca;
    float r(vec2 xy){vec3 q=fract(vec3(xy.xyx)*vec3(.1123,.1141,.0811));q+=dot(q,q.yzx+19.94);return fract((q.x+q.z)*q.y);}
    float ruido(vec2 xy){vec2 b=floor(xy),a=fract(xy);a=a*a*(3.-2.*a);return mix(mix(r(b),r(b+vec2(1,0)),a.x),mix(r(b+vec2(0,1)),r(b+vec2(1)),a.x),a.y);}
    void main(){
      float lado=abs(v.x-.5)*2.;
      float fase=v.y-tempo*(1.984-.154*lado*lado);
      vec2 p=vec2(v.x*8.2+1.42*ruido(vec2(fase*.28,v.x*4.6)),fase*.416);
      float n=.63*ruido(p)+.25*ruido(p*2.281)+.12*ruido(p*5.7+tempo*.473);
      float m=clamp(1.54*n-.36*smoothstep(.762,.99,lado),0.,1.);
      vec3 cor=mix(vec3(.211,.012,.012),vec3(1.17,.069,.014),smoothstep(.118,.477,m));
      cor+=vec3(.317,.641,.058)*smoothstep(.52,.97,m)+vec3(.036,.328,.271)*smoothstep(.85,1.,m);
      gl_FragColor=vec4(cor*forca,1.);
    }`,{forca:{value:intensidade}});
}
function efeitos(cen){
  const a=cen.P.andar,p=cen.lotes[0],F=new Forma(1864);
  const canais=cen.sinais.canais=[];
  if(a===1)estudar(cen,p);
  if(a===2){
    const [x,h,z,w]=p.queda;
    const caminho=[[h-.011,z+.017],[h-.29,z+.146],[h-2.11,z+.328,.872],[h-5.23,z+.522,.832],[.34,z+.718,.773],[-.067,z+.989,.842],[-.069,.437,.958],[-.156,5.77,1.02],[-.198,6.713,.935],[-.557,6.886,.883],[cen.nivel-p.y-.041,7.062,.783]];
    lava(cen,p,w,caminho,'Véu de Zharad');cen.sinais.queda=caminho;
  }
  for(const [i,c] of cen.P.corr.entries()){
    if(i&&i%2==0)continue;
    const galeria=a===1&&!i,escolta=cen.sinais.lotes.find(o=>o.i===i&&o.d===1);
    const lado=i%2?-1:1,eixo=yaw(c),d=(c.meia+(galeria?3.458:2.716))*lado;
    const [x,z]=centro(c,(c.sa+c.sb)/2,d),y=galeria?cota(c,(c.sa+c.sb)/2)-1.978:cen.nivel+.127;
    const l=galeria?min(23.989,.7*(c.sb-c.sa)):c.sb-c.sa+2.1,R=a===1?1.687:1.433;
    const q={x,y,z,t:eixo,l,R};
    canais.push(q);
    F.em(x,y,z,0,eixo);
    for(const v of D){
      bloco(F,ferro,v*(R+.263),-.062,0,.562,.862,l+.22);
      for(let j=-l/2+.6;j<l/2;j+=3.917)
        bloco(F,'713c35',v*(R+.289),.147,j,.811,.636,.437);
    }
    const caminho=[[.024,-l/2],[.07,0],[.002,l/2]];
    if(galeria){
      bloco(F,ferro,0,-.677,0,2*R+.729,1.274,l+.119);
      for(let i=-2;i<=2;i++){
        const L=l*.192*i;
        bloco(F,basalto,0,cen.nivel-y,L,2.164,2*(y-cen.nivel)-.98,1.993);
        bloco(F,bronze,0,-1.267,L,2*R+.981,.281,1.734);
        for(const b of D)pau(F,ferro,[0,-3.07,L],[b*R,-1.437,L],.348,5);
      }
      caminho.unshift([cen.nivel-y-.143,-l/2-.832,.808],[-.394,-l/2-.33,.982]);
      caminho.push([-.374,l*.5+.373,.968],[cen.nivel-y-.129,l*.5+.838,.836]);
    }
    F.sai();
    if(galeria&&escolta){
      const A=escolta,B=hypot(A.x-x,A.z-z),h=y-A.y;
      const cano=[[.754,4.26],[.716,4.479],[.594,4.869],[h+.092,B-.561],[h+.018,B-.228]];
      lava(cen,A,1.211,cano,'Bica do canal',.78);
      F.em(A.x,A.y,A.z,0,A.t);
      for(let k=1;k<cano.length-1;k++){
        const [y0,z0]=cano[k],[y1,z1]=cano[k+1];
        for(const b of D)pau(F,bronze,[.698*b,y0,z0],[.698*b,y1,z1],.153);
        pau(F,basalto,[0,y0-.383,z0],[0,y1-.383,z1],.388,6);
      }
      F.sai();
    }
    lava(cen,q,R*2,caminho,'Regueira de basalto',a===1?.844:.668);
  }
  L.ancora(cen,F);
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
  K.cor(trilho[a],t);K.o=12+[5,2,5][a];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('523536').quad(...[A,D,C,B].map(porBaixo));
    }
  }
  const ini=max(c.sa+.45,lado(sa,-w,1),lado(sa,w,1)),fim=min(c.sb-.45,lado(sb,-w,-1),lado(sb,w,-1));
  const n=max(2,ceil((fim-ini)/4.761));
  const pt=(x,u,h)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z];};
  for(const d of D){
    const juncao=faixas(w*d);
    const P=[juncao[0],...Array.from({length:n+1},(_,j)=>pt((w+.19)*d,mist(ini,fim,j/n),0)),juncao[3]],U=[];
    for(const [j,p] of P.entries()){
      const A=h=>[p[0],p[1]+h,p[2]];
      if(j&&j<=n+1){
        F.em(...p,0,t);
        const ancora=j===1||j===n+1,u=mist(ini,fim,(j-1)/n),b=ancora?.771:a===1?.244:.542;
        bloco(F,a===1?ferro:basalto,0,.341,0,b,1.879,b);
        bloco(F,bronze,0,1.254,0,b+.093,.183,b+.089);
        // A luz do Pátio já guia a entrada quando está perto do corrimão.
        // Manter o apoio da extremidade e o lampião central da ponte.
        const ponta=j===1?sa:sb;
        const repetida=ancora&&ponta.tipo==='patio'&&ponta.props.some(q=>
          q.luz&&!q.solto&&hypot(q.x-p[0],q.z-p[2])<3.44);
        if((ancora&&!repetida)||j===round(n/2)+1)lume(F,0,1.743,0,.99,a===1?'94e8fd':'ffbe65');
        if(a===1){
          const y=7.357-4.363*sin((j-1)*PI/n);
          if(ancora){
            bloco(F,ferro,d*.578,3.476,0,.731,8.331,.654);
            for(const h of [2.416,6.27,7.409])bloco(F,bronze,d*.577,h,0,.929,.247,.753);
            if(d>0&&i!==0){
              bloco(F,ferro,-w-.19,7.37,0,w*2+2.163,.581,.524);
              for(const e of D)pau(F,bronze,[-w-.19+e*(w+.723),5.872,.14],[-w-.19+e*(w-1.353),7.377,.14],.146);
            }
          }
          pau(F,ferro,[d*.414,-.631,0],[d*.414,y,.023],.09);
          U.push(pt((w+.604)*d,u,y));
        }
        F.sai();
        if(d===1){
          pau(F,ferro,pt(-w-.816,u,-.501),pt(w+.816,u,-.501),.328,4);
          if(ancora||a!==1&&j%3===1){
            const b=p[1]-cen.nivel+2.217;
            F.em(...pt(0,u,-.611),0,t);
            bloco(F,basalto,0,-b*.5,0,w*1.676,b+.213,1.737);
            bloco(F,'85635a',0,-.184,0,w*1.924,.441,1.983);
            for(const r of D)pau(F,basalto,[0,-4.336,.02],[w*.878*r,0,0],.618,5);
            F.sai();
          }
        }
      }
      if(!j)continue;
      const q=P[j-1],B=h=>[q[0],q[1]+h,q[2]],l=hypot(p[0]-q[0],p[2]-q[2]);
      if(l<.03)continue;
      const face=[A(.001),B(.001),B(-.693),A(-.693)];
      F.cor(basalto).quad(...face);F.quad(...face.reverse());
      pau(F,ferro,A(-.572),B(-.572),a===1?.233:.389,6);
      if(!a){
        pau(F,'5e4647',A(.391),B(.391),.486,4);
        pau(F,'b87c53',A(.794),B(.794),.157,5);
      }else{
        for(const h of [.416,1.023])pau(F,h>1?bronze:ferro,A(h),B(h),h>1?.124:.08);
        if(a===2)for(let t=.333;t<l;t+=.819){
          const r=t/l;
          bloco(F,'8f7667',mist(p[0],q[0],r),mist(p[1],q[1],r)+.548,mist(p[2],q[2],r),.122,1.061,.123);
        }
      }
    }
    if(U.length>1)F.cor(ferro,.45).curva(U,.181,6);
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
const horas=[
 ['19274b','c77769','ffcd88','d39779','ffce89','f6e2e1','e9cbdc',3.28,1.063,.00413],
 ['12152a','364468','9f6673','645773','ffd69b','bcdffe','b4b0d7',3.27,1.154,.00721],
 ['211533','59375b','fa7451','9c5355','ffce84','f4d5d3','dfabc1',3.15,1.041,.00418]
];
const piso=['ad8465','656680','927972'],trilho=['97735b','66596a','867571'];
function sala(cen,s,F,K){
  const a=cen.P.andar,u=cen.P.zharad.salas[s.id],pad=[5,0,4][a];
  embasamento(cen,s,F);
  if(s.saida)pisoDaEscada(cen,s,K,pad,piso[a],'77534a','7f6653');
  else L.esplanada(cen,s,K,s.tipo==='arena'?'75656c':piso[a],pad,'5f4a51',trilho[a],4);
  for(const v of u.pain)recorte(cen,s,F,v,()=>{
    F.em(v.x,v.y,v.z,0,v.t+PI);
    if(v.saida){
      const lim=v.w*.5;
      for(const [e,d] of [[-lim,v.saida.esq],[v.saida.dir,lim]])if(d-e>.14)peitoril(F,a,(e+d)*.5,-.21,d-e);
    }else if(v.k)nicho(cen,s,v,F);
    else painel(cen,s,v,F);
    F.sai();
  });
  mobilia(cen,s,F);
}
B.CENARIOS.x16=class Zahrak extends B.CENARIOS.x16 {
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);this.lotes=P.zharad.lotes;
    this.fauna={};this.sinais={};this.cortes=P.salas.map(()=>[]);
    const a=P.andar,c=P.corr[0];
    this.nivel=min(...P.salas.map(s=>s.y))-[7.66,10.34,12.479][a];
    this.k.cais=false;
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    const t=yaw(c);
    this.tema={...this.tema};
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,tema:'brasas',den,meioL:meio,baixoL:baixo,denL:den*.71,
      bruma:den,brumaL:den*.87,fh:.874,dir:[-c.dz*.8-c.dx*.31,1.178,c.dx*.8-c.dz*.31],
      lua:[sin(t-.608),.331,cos(t-.608)],tamLua:.093,sol:a!==1,corLua:luz,est:a===1?.6:.13,grade:{exp,sat:1.056}});
    this.k.luz=['ffd27c','86ecff','ffaf61'][a];
    for(const p of P.luzes){p.f=[.678,.869,1.062][a];p.cor=[0xffad47,0x71ccff,0xffa749][a];}
    for(const p of this.lotes){
      const [x,z]=ponto(p,p.t,p.d*.5-.748);
      P.luzes.push({x,z,y:p.y+4.091,sala:p.id,f:a===1?2.18:1.433,cor:[0xff9345,0x5fdfff,0xff9635][a]});
    }
  }
  atualiza(dt,b){this.heroi=b?.her;this.batalha=b;super.atualiza(dt,b);}
  sala({s,F,K}){sala(this,s,F,K);}
  ponte(c,i){corredor(this,c,i);}
  fundo(){
    for(const q of this.salas)preparar(this,q);
    L.pisosDaCidade(this.salas,[0,2,4,5,7]);
    this.mar.visible=false;cidade(this);efeitos(this);habitantes(this);
  }
};
})(window.BT,window.THREE);
