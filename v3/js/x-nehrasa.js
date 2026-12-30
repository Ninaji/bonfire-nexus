// Nehrasa · O segundo barco
// https://bonfiretales.com.br/mundo/regioes/nehrasa/
// Traçado do porto fora dos polígonos previstos para a luta.
// O duplo nasce de uma Sereia de Sal. Não perturba a superfície do lago.
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const corda='d9a667',resina='6d4140',linhoCru='edce94',cais='b1653c',cana='52815e';
const carga=[
 ['praticagem','capitania','ronda','aguada','estiva','sal','embarque'],
 ['vara','colheita','corte','infusao','papiro','essencia','lua'],
 ['escolta','vigia','guarda','testemunho','tribunal']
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
      if(k!=='poco')return 5.19*larg-7.13*abs(abs(camera)-(k==='balizas'?.689:.406))+1.1*a-2.8*max(0,.65-larg)-12*max(0,abs(camera)-(k==='balizas'?.919:.47));
      const folga=abs(camera-fogo);
      return 4.18*a+3.43*larg-.43*max(0,w*.46-v.livre)+min(.62,.057*v.w)-8*max(0,.424-folga);
    }
    const W=w+1.01,perto=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    // O recinto inteiro, com as paredes, precisa ficar de um mesmo lado
    // de cada galeria. Deslocar a bancada antes de trocar de parede.
    let melhor;
    for(const v of q.sort((a,b)=>nota(b)-nota(a))){
      const excesso=max(0,(W-v.w)/2),recuo=k==='poco'?3.626+.134*excesso:1.02+.92*excesso;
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
    if(k==='poco'){p.escala=1.416;p.degraus=9;p.desnivel=1.876;p.y+=p.desnivel;}
    Object.assign(v,{k,lote:p});P.azhur.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  const a=P.andar;
  if(a===0&&s.id===0)loja('balizas',14.87,11.84,rumo-1.441);
  if(a===1&&s.id===1)loja('papiro',12.84,9.68,rumo+.816);
  if(a===2&&s.tipo==='arena')loja('poco',22.48,22.72,rumo-.091);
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
    [['guia','remendo'],['carga','livro'],['arma','sino'],['anfora','rede'],['guincho','sal'],['sal','guia'],['juncal','carga']],
    [['flor','cestos'],['papiro','corte'],['varas','arma'],['flor','anfora'],['corte','papiro'],['guia','cestos'],['sino','varas']],
    [['sino','redes'],['arma','guia'],['carga','livro'],['anfora','velas'],['balanca','velas']]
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
  const porto=P.azhur={lotes:[],salas:[]};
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
  P.azhur.fundeio=fundeio(P);
}
// A curva do lago recebe os pilotos apenas onde o comprimento todo do
// casco e sua deriva cabem entre a vedação dos trapiches e as sapatas.
function fundeio(P){
  const c=P.corr[0],u=.5*(c.sa+c.sb);
  const pos={},controle=P.azhur.salas.flatMap(v=>v.pain.filter(v=>v.modelo));
  function margem(nome,l,U,raio){
    const [x,z]=centro(c,U,l);let d=100;
    for(const s of P.salas)d=min(d,geo.sd(s.f,x,z)-raio-.58);
    for(const f of P.corr.slice(1)){
      const k=lim((x-f.ax)*f.dx+(z-f.az)*f.dz,f.sa,f.sb);
      const [X,Z]=centro(f,k);
      d=min(d,hypot(X-x,Z-z)-f.meia-raio-.663);
    }
    for(const v of P.azhur.lotes){
      const X=x-v.x,Z=z-v.z,S=sin(v.t),C=cos(v.t);
      d=min(d,hypot(max(0,abs(X*C-Z*S)-v.w*.5),max(0,abs(X*S+Z*C)-v.d*.5))-raio-.414);
    }
    for(const v of controle){
      const X=x-v.x,Z=z-v.z,S=sin(v.t),C=cos(v.t);
      d=min(d,hypot(max(0,abs(X*C-Z*S)-min(v.w,7.436)*.5),max(0,abs(X*S+Z*C-2.32)-2.32))-raio-.163);
    }
    return d;
  }
  function por(nome,l,r,desvio,minimo,maximo,lateral){
    let q={folga:-1e4};
    for(const k of [1,.73,.41,.16])for(const h of lateral)for(let i=0;i<45;i++){
      const U=u+desvio+.591*ceil(i*.5)*(i%2?1:-1),L=l+h;
      const d=min(margem(nome,L,U+k*minimo,r),margem(nome,L,U+k*maximo,r),margem(nome,L,U,r));
      if(d>q.folga)q={u:U,l:L,r,k,folga:d};
      if(d>.27)return q;
    }
    return q;
  }
  pos.real=por('real',9.439,6.724,-2.882,-1.684,5.141,[0]);
  pos.duplo=por('duplo',-10.949,6.735,.873,-1.684,5.141,P.andar?[0]:[0,-3.69,-7.75]);
  if(P.andar===1)pos.flor=por('flor',16.367,3.741,10.826,0,0,[0,2.37,5.57]);
  if(P.andar===2)pos.gigante=por('gigante',28.918,11.96,15.588,0,0,[0,3.25,-1.908]);
  if(P.andar>0)for(let j=0;j<3;j++)pos['chata'+j]=por('chata',-20.776-8.543*j,8.197,.838-j*1.304,-1.093,2.179,[0]);
  return pos;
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
    for(const k of [0,.518,1])bloco(F,'ae805b',seta,y+h*(1-k)*.5+.162,z+L*k,.858,h*(1-k)+1.28,.832);
  }
}

function embasamento(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.017);
  for(const [x,y,cor] of a===2?[[.127,-.084,'d7b583'],[.144,-.482,'2f686f'],[.148,-.622,'ebd59d'],[.149,-16.183,'ac8262']]:[[.082,-.058,'965636'],[.161,-.314,'6f3926'],[.213,-.488,'a06238'],[.169,-.831,'492e26'],[.077,-.873,'352a21']]){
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
      K.cor(i%2?'b58c61':'ad784e').quad(P(a,h),P(b,h),P(c,h),P(d,h));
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
  m.customProgramCacheKey=()=>'orla-azhur-'+a+(q.s.tipo==='arena'?'-'+cen.lotes[0].x:'');
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;');
    if(a<2)s.fragmentShader=s.fragmentShader.replace('float tre=', 'totalEmissiveRadiance+=diffuseColor.rgb*.057; float tre=');
    if(a===2&&q.s.tipo==='arena'){
      const f=cen.lotes[0],h=f.y;
      s.fragmentShader=s.fragmentShader.replace('float tre=',`
       vec2 dPo=vW.xz-vec2(${f.x.toFixed(4)},${f.z.toFixed(4)});
       float tPo=atan(dPo.x,dPo.y)-${f.t.toFixed(4)};
       float rPo=length(dPo);
       float uPo=6.2831853/7.;
       float dL=length(vec2(rPo-8.11,8.11*(mod(tPo+.5*uPo,uPo)-.5*uPo)));
       float arco=(1.-smoothstep(10.,13.,rPo))*smoothstep(${(h-.056).toFixed(4)},${(h+1.148).toFixed(4)},vW.y);
       totalEmissiveRadiance+=diffuseColor.rgb*arco*(vec3(.31,.257,.213)+vec3(1.17,.76,.27)/(1.+.196*dL*dL));
       float tre=`);
    }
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

  // A cidade usa um programa de piso. Cada material informa a sala e o andar.
  const base=q.piso.onBeforeCompile,raio=Number(q.s.R.toFixed(4));
  q.piso.customProgramCacheKey=()=>'passadeiras';
  q.piso.onBeforeCompile=function(s){
    base.call(this,s);
    s.uniforms.uRaioSala={value:raio};
    s.uniforms.uPavimento={value:a};
    s.fragmentShader='uniform int uPavimento; uniform float uRaioSala;\n'+s.fragmentShader.replace('float poca=pedra?', 'float poca=false?').replace('// veias da bruma',`
      if(!ponte){
        float t=atan(c.y,c.x),m=dO/uRaioSala;
        float ang=t/6.2831853+.5;
        float limite=.753+.014*cos(7.*t);
        float d=abs(m-limite);
        float margem=1.-smoothstep(.027,.031,d);
        float miolo=1.-smoothstep(.007,.011,abs(d-.034));
        if(uPavimento==2){
          float seta=abs(fract(ang*14.+.5)-.5);
          // Sete assentos, com junta de madrepérola no anel mais baixo.
          float dist=abs(m-.473);
          float banda=1.-smoothstep(.052,.059,dist);
          float junta=1.-smoothstep(.005,.009,abs(dist-.048));
          float setor=6.2831853/7.;
          float arco=mod(t+.5*setor,setor)-.5*setor;
          vec2 u=vec2(arco*.472,m-.473);
          float los=abs(u.x)*.78+abs(u.y);
          float asa=1.-smoothstep(.005,.008,abs(los-.036));
          float eye=1.-smoothstep(.007,.012,abs(u.x)+abs(u.y)*1.225);
          float fr=1.-smoothstep(.004,.008,abs(m-.146-.018*cos(t*7.)));
          vec3 sal=mix(vec3(.223,.162,.077),vec3(.297,.465,.413),smoothstep(.026,.05,abs(u.y)));
          vec3 jade=mix(vec3(.043,.171,.168),sal,max(max(asa,eye),junta));
          diffuseColor.rgb=mix(diffuseColor.rgb,jade,.699*banda);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.298,.141),fr*.407);
          float fio=smoothstep(.12,.19,seta);
          vec3 fita=mix(vec3(.24,.18,.071),vec3(.068,.243,.181),fio);
          diffuseColor.rgb=mix(diffuseColor.rgb,fita,margem*.677);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.279,.146,.042),miolo*.611);
        }else{
          float rastro=1.-smoothstep(.73,.81,m);
          vec3 patina=mix(vec3(.07,.159,.142),vec3(.507,.316,.149),smoothstep(.86,.94,m));
          float a=1.-smoothstep(.036,.044,abs(abs(q.x)-1.68));
          float friso=mix(0.,margem,.691)+miolo*.282;
          diffuseColor.rgb*=1.-.177*(1.-rastro);
          diffuseColor.rgb=mix(diffuseColor.rgb,patina,friso);
          diffuseColor.rgb*=1.+.079*sin(21.*q.x+13.*gr);
          if(uPavimento==1){
            float tranca=smoothstep(.26,.37,abs(fract(q.x*3.82+q.y*2.622)-.5));
            float cor=1.-smoothstep(.069,.257,fw);
            diffuseColor.rgb*=vec3(.77,1.19,1.39)*(.873+cor*.239*tranca);
          }
        }
      }
      // veias da bruma`);
  };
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



function passagemBaixa(cen,s,F){
  const {x,z}=s.saida,y=cen.P.altura(x,z)-.092,a=cen.P.andar;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const u=d*2.802;
    bloco(F,a?'58414b':'703826',u,2.24,0,.793,4.739,.991);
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
  if(a===1)arcoDeCana(F);
  else{
    ferradura(F,0,4.612,0,2.306,2.074,.759,'0e626a','cc8352',12,1.084);
    for(const a of [0,.742]){
      const r=2.291+a,d=2.071+a;
      const aba=Array.from({length:13},(_,i)=>[r*sin((i-6)*PI/12),4.612+cos((i-6)*PI/12)*(d-.26*abs(sin((i-6)*PI/12))),.538]);
      F.cor('493439').curva(aba,.099,6);
    }
    for(const e of D)bloco(F,'36505b',e*2.803,4.617,.021,1.146,.294,1.267);
    bloco(F,aco,0,7.436,-.036,6.19,.279,.491);
    for(const d of D){
      pau(F,cepa,[d*1.694,6.662,.092],[d*2.762,7.396,-.048],.129,4);
      bloco(F,cobre,d*1.719,7.429,-.023,.467,.399,.609);
    }
    sinoMenor(F,0,6.064,1.464,1.17);pau(F,cobre,[0,7.49,0],[0,7.26,1.464],.094);
    for(const d of D)lume(F,d*1.716,7.891,.018,.987);
  }
  F.sai();saida(cen,s,a?0xffd476:0x7dffdf);
}
// Os frechais e as estacas descem à linha real do lago.
const Pinho='553234',cepa='724032',fibra='b98647',lata='294154';
function estaca(F,x,z,nivel,alto,t=0,r=.211){
  F.em(x,0,z,0,t);
  F.cor(cepa).lofa([[nivel-1.31,r*1.11],[alto-.088,r],[alto,r*.82]],7);
  F.cor(lata).lofa([[alto-.191,r*1.042],[alto-.07,r*1.058]],7);
  if(alto>.7)F.cor(fibra).lofa([[.141,r*1.137],[.349,r*1.137]],8);
  F.sai();
}
function cinta(F,cen,z,w,H,ferro=false){
  if(w<.079)return;
  const n=max(1,ceil(w/4.87)),r=min(.188,w*.188);
  if(w<.54){bloco(F,Pinho,0,H*.5,z,w,H,.391);return;}
  if(ferro){
    bloco(F,'386770',0,.243,z,w,.562,.522);
    bloco(F,linho,0,.521,z,max(.028,w-.648),.114,.588);
  }
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-r*2+.034);
    if(ferro){
        bloco(F,'3f5962',x,.77,z,min(.249,w-.035),1.133,.241);
        bloco(F,cobre,x,1.237,z,.357,.286,.367);
    }else estaca(F,x,z,cen.nivel-5, H+.034,0,r);
    if(i<n){
      const fim=x+(w-2*r+.034)/n;
      if(!ferro)L.cabo(F,[x,H-.1,z],[fim,H-.1,z],.21,.082,corda);
      else pau(F,cobre,[x,H,z],[fim,H,z],.086);
      pau(F,ferro?aco:resina,[x,.681,z],[fim,.681,z],.076,5);
    }
  }
}
function patamar(F,w,z,nivel,cor){
  const x=w*.5-.334, d=z*.5-.394;
  bloco(F,Pinho,0,-.374,0,w,.48,z);
  for(const l of D){
    for(const k of D)estaca(F,x*l,d*k,nivel,-.251,0,.284);
    bloco(F,cepa,0,-.692,d*l,w,.666,.45);
    for(const t of D)pau(F,cepa,[x*t,-2.277,d*l],[x*.56*t,-.694,d*l],.163);
  }
  const n=ceil(z/.765),p=z/n;
  for(let i=0;i<n;i++)bloco(F,typeof cor==='string'?cor:cor[i%cor.length],0,-.107,(i+.5-n/2)*p,w+.012,.211,p-.022);
}
function rede(F,w,h,z,cor=corda){
  for(const d of D){
    pau(F,cepa,[w*.5*d,.009,z],[w*.5*d,h+.619,z],.112);
    pau(F,cobre,[w*.5*d,h+.421,z],[w*.5*d,h+.623,z],.178);
  }
  const p=(i,j)=>[(i/9-.5)*w,h-.341*sin(i*PI/9)-j*.347,z+.129*sin(j*.941)];
  for(let j=0;j<6;j++)F.cor(cor).curva(Array.from({length:10},(_,i)=>p(i,j)),j?.022:.057,4);
  for(let i=0;i<10;i++){
    F.cor(cor).curva(Array.from({length:6},(_,j)=>p(i,j)),.024,4);
    const A=p(i,0);
    F.em(...A).cor(i%3?linho:tijolo).bola(.097,.126,.078,5,3);F.sai();
  }
}
function remo(F,x,y,z,t,k=1){
  F.em(x,y,z,0,0,t,k);
  pau(F,corda,[0,.685,0],[0,3.926,0],.083,6);
  F.cor(cepa).chapa([[-.247,.088],[-.218,1.037],[0,1.251],[.219,.97],[.261,.063],[0,-.017]],.109);
  bloco(F,turquesa,0,.292,0,.489,.237,.127);
  F.sai();
}
function carretel(F,w){
  for(const d of D){
    bloco(F,cepa,.982*d,.821,0,.316,1.758,.521);
    F.em(d*.772,1.036,0,0,0,PI*.5).cor(lata).lofa([[-.083,.727],[.083,.74]],8);F.sai();
  }
  F.em(0,1.036,0,0,0,PI*.5);
  F.cor(cobre).lofa([[-1.411,.182],[1.351,.182]],8);
  for(let i=-4;i<=4;i++)F.cor(i%2?'d3974a':'bb7737').lofa([[i*.153-.081,.436],[i*.153,.498],[i*.153+.083,.426]],8);
  F.sai();
  pau(F,lata,[1.307,1.03,0],[1.307,1.512,.531],.084);
  pau(F,corda,[1.307,1.512,.531],[1.653,1.512,.531],.091);
}
function oficio(F,k,w,a){
  const m=min(1,w/5.331);
  F.em(0,0,-2.19,0,0,0,m);
  if(k==='rede'||k==='redes'||k==='remendo'){
    rede(F,4.547,2.988,-.828);
    tonel(F,1.567,0,.328,.661);remo(F,-1.622,0,.194,.136,.88);
  }else if(k==='carga'||k==='sal'||k==='cestos'){
    for(const i of [-1,0,1])if(k==='carga')caixa(F,i*1.374,0,.24,.842);else saco(F,i*1.269,0,.287,.95,k==='sal'?'e4d6a5':'ab7235');
    if(k==='carga')tonel(F,-1.374,1.133,.203,.674);
    for(const d of D){
      bloco(F,cepa,d*2.173,1.72,-1.531,.23,3.553,.234);
      pau(F,Pinho,[d*2.173,3.442,-1.523],[d*2.173,3.03,1.345],.107);
      pau(F,Pinho,[d*2.173,2.02,-1.523],[d*2.173,3.193,.298],.085);
    }
    pano(F,4.726,3.543,-1.692,3.108,k==='sal'?'b65837':'30776a',linho,.36);
  }else if(k==='arma'||k==='varas'){
    for(const d of D)bloco(F,cepa,d*1.748,1.6,0,.206,3.416,.217);
    for(const y of [.41,2.611])bloco(F,cepa,0,y,0,4.248,.216,.191);
    for(let j=-2;j<=2;j++){
      if(k==='arma')lança(F,j*.692,0,.147,4.281);else remo(F,j*.735,0,.139,.043*j,.901+.091*cos(j*1.87));
    }
    if(k==='arma')for(const d of D)escudo(F,d*.736,1.367,.527,.758,'226070');
  }else if(k==='guincho')carretel(F,w);
  else if(k==='sino'){
    for(const d of D)bloco(F,madeira,1.495*d,2.126,0,.283,4.431,.319);
    bloco(F,cepa,0,4.247,0,3.746,.493,.491);
    sinoMenor(F,0,3.235,0,1.762);
    pau(F,corda,[0,3.677,.29],[1.066,1.056,.689],.036);
  }else if(k==='flor'||k==='juncal'||k==='anfora'||k==='velas'){
    for(const i of [-1,0,1]){
      const x=i*1.492,b=.843+.119*cos(i*1.517);
      anfora(F,x,0,.59-.477*i*i,b,i===1?'a45439':turquesa);
      if(k==='flor'||k==='juncal'){
        junco(F,x,1.359*b,.59-.477*i*i,.769);
        flor(F,x,1.563*b,.59-.477*i*i,.719,i?'f29c85':'fff5ca');
      }
      if(k==='velas')lume(F,x,b*1.874,.59-.477*i*i,.653);
    }
  }else{
    mesa(F,4.397,1.127,.221,1.84,'924a32');
    if(k==='balanca'){ F.em(-.3,1.113,.28,0,0,0,.953);balanca(F);F.sai(); }
    else if(k==='papiro'||k==='corte'){
      for(let i=-4;i<=4;i++)pau(F,i%2?'c6ac62':'a4b466',[-1.969,1.171,.41+.125*i],[1.362+.371*cos(i),1.184,.29+.134*i],.051);
      for(const x of [-.76,.786])bloco(F,cepa,x,1.268,.354,.169,.151,1.321);
    }else{
      ordem(F,-.822,1.127,.273,-.218,1.056);
      rolo(F,.69,1.246,.637,.941,.147);
      rolo(F,.816,1.246,.329,1.124,-.105);
      lume(F,1.751,1.616,-.22,1.071);
    }
  }
  F.sai();
}
function painel(cen,s,v,F){
  const a=cen.P.andar,b=v.w*.5,y=cen.nivel-s.y;
  if(!v.modelo){cinta(F,cen,-.258,v.w+.019,1.188,a===2);return;}
  const w=min(v.w-.076,7.436),q=w*.5,h=4.625;
  F.em(0,0,-h*.5);
  patamar(F,w,h,y,['ad6637','9f5a32','8e5437','b47446']);
  F.sai();
  for(const d of D){
    const x=d*(q-.075);
    const l=b-q;
    if(l>.101)cintaLateral(F,cen,d*(b+q)*.5,-.256,0,l,a===2);
    else if(l>.002)bloco(F,cepa,d*(b+q)*.5,.437,-.224,l+.069,.884,.416);
    cintaLateral(F,cen,x,-h*.5,d*PI*.5,h-.033,a===2);
  }
  cinta(F,cen,-h+.224,w-.621,.958,false);
  oficio(F,v.modelo,w,a);
}
function cintaLateral(F,cen,x,z,t,w,ferro){
  F.em(x,0,z,0,t);cinta(F,cen,0,w,1.153,ferro);F.sai();
}


// Cestos rasos de rizomas, presos por forquilhas no lado da água.
// A altura de cada conjunto parte do piso, inclusive na Passagem alta.
function viveiro(cen,F,s,v){
  if(cen.P.andar!==1||(!s.saida&&s.tipo!=='guarnicao')||v.k||v.modelo||v.w<2.43)return;
  const b=v.w*.5;
  const trechos=v.saida?[[-b,v.saida.esq],[v.saida.dir,b]]:[[-b,b]];
  const r=c=>Math.abs(Math.sin(v.x*.357+v.z*.903+c*4.214));
  for(const [A,B] of trechos){
    if(B-A<2.318)continue;
    const w=min(B-A-.194,6.654),x=(A+B)*.5;
    F.em(x,0,-1.122);
    bloco(F,'845036',0,.16,0,w,.67,1.069);
    bloco(F,'416356',0,.514,0,w-.147,.126,.884);
    for(const d of D){
      bloco(F,'b58647',0,.44,d*.531,w+.034,.181,.137);
      const q=(w*.5-.286)*d;
      pau(F,'6b3c27',[q,-.773,1.211],[q,.089,-.47],.173);
      pau(F,'663e29',[q,-.231,-.47],[q,-.232,1.233],.16);
      estaca(F,q,-.332,cen.nivel-s.y-2.96,.683,0,.173);
    }
    const n=max(2,round(w/1.253));
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*w/n,t=r(j);
      junco(F,x,.541,-.218,1.683+1.607*t);
      const h=1.247+r(j+2)*.894;
      const q=[x+.278*(t-.5),h,.231];
      F.cor('639551').curva([[x,.326,.023],[x-.154,h*.692,.151],q],.046);
      F.em(x,h*.726,.192,0,j*1.191,-.308).cor('658d39').bola(.48,.063,.35,6,3).sai();
      flor(F,...q,.896+.654*t,j%2?'ef5c84':'f18c4a');
    }
    F.sai();
  }
}
function arcoDeCana(F){
  // Duas nervuras que se inclinam para a campânula, amarradas aos pilares.
  for(const d of D){
    const perfil=[[2.71,4.471],[2.791,5.427],[2.577,6.089],[2.019,6.816],[1.035,7.506],[0,8.449]];
    const nervura=(i,e=0,z=0)=>[(perfil[i][0]+e)*d,perfil[i][1]+e*.44,z];
    const folha=[];
    for(let j=0;j<perfil.length;j++)folha.push(nervura(j,0,.049));
    F.cor('3a866d').curva(folha,.294,7);
    for(const z of [-.334,.334])F.cor('dc9a43').curva(perfil.map((v,j)=>nervura(j,0,z)),.097,6);
    for(let j=1;j<5;j++)pau(F,'553830',nervura(j,-.28,-.437),nervura(j,.29,.419),.158,6);
    for(const q of [0,1,2]){
      const x=d*(2.754+.249*q);
      F.em(x,4.174,-.075,0,0,-d*(.335+.146*q));
      F.cor(q%2?'317347':'8caa47').chapa([[-.107,0],[.222,1.949],[0,2.764],[-.302,1.337]],.19);
      F.sai();
    }
    F.em(d*2.811,4.341,0).cor('9c652d').lofa([[-.158,.589],[.218,.781],[.507,.642]],8);F.sai();
    flor(F,d*2.821,4.834,.119,1.293,'ed6893');
    pau(F,'d78c45',[d*1.072,7.451,.081],[d*.165,7.226,.673],.105,6);
  }
  pau(F,aco,[0,8.476,.049],[0,7.171,.687],.125,6);
  sinoMenor(F,0,5.785,.704,1.352);
  flor(F,0,8.504,.017,1.352,'fc6194');
}

// Uma só superfície translúcida para o lago inteiro. Os contatos reais e as
// luzes das balizas recebem coordenadas no mesmo plano da água.
function lago(cen){
  const a=cen.P.andar,M=cen.mar.material;
  const uP=Array.from({length:15},()=>new T.Vector4(0,0,0,0));
  const uB=Array.from({length:5},()=>new T.Vector4(0,0,0,0));
  cen.sinais.uP=uP;cen.sinais.uB=uB;
  Object.assign(M.uniforms,{uP:{value:uP},uBarca:{value:uB},uLua:cen.uCeu.uL,
    uTint:{value:new T.Color([0xffbb65,0xff5235,0xa0ddff][a])},
    uCima:{value:new T.Color([0x1d9fab,0x267f8a,0x267787][a])},
    uFundo:{value:new T.Color([0x0a536b,0x0a324b,0x0c3050][a])}});
  M.transparent=true;M.depthWrite=false;cen.mar.renderOrder=1;
  const G=new Forma(683);
  bloco(G,'102b36',0,cen.nivel-4.16,-88,856,.452,853);
  const fundo=L.ancora(cen,G);fundo.castShadow=false;
  M.fragmentShader=`
  varying vec3 vW;
  uniform float uTempo;
  uniform vec3 uLua,uTint,uCima,uFundo,uB,uM;
  uniform vec4 uP[15],uBarca[5];
  ${B.RUIDO}
  void main(){
    vec3 R=vW-cameraPosition;
    vec2 V=normalize(R.xz);
    vec2 p=vW.xz;float t=uTempo;
    float d=length(R),h=abs(normalize(R).y);
    float n=ruido(vec3(p*.112+vec2(-.071,.014)*t,t*.061));
    float ondas=ruido(vec3(p*vec2(.613,.899)+n*.97+vec2(.12,-.16)*t,t*.088));
    float r=sin(dot(p,vec2(3.41,3.447))+t*1.173+ondas*8.91);
    vec3 c=mix(uFundo,uCima,.236+.327*n+.277*ondas+.067*r);
    c=mix(c,uM,.25*pow(1.-h,4.));
    vec3 frente=normalize(vec3(R.x,-R.y,R.z));
    float X=abs(dot(V,normalize(vec2(uLua.z,-uLua.x)))+.097*(ondas-.5)+.032*r);
    float Y=max(0.,abs(frente.y-uLua.y)-.03);
    float brilho=step(.36,dot(V,uLua.xz))*exp(-10.*Y*Y-19.*X);
    float ponta=smoothstep(.414,.88,ondas+.131*n+.137*r);
    c+=uTint*(.577+2.26*ponta)*brilho;
    float espuma=0.;
    for(int i=0;i<5;i++){
      vec4 b=uBarca[i];if(b.w==0.)continue;
      vec2 q=p-b.xy;
      vec2 dir=vec2(cos(b.z),-sin(b.z));
      float l=dot(q,dir)/b.w, x=abs(dot(q,vec2(-dir.y,dir.x))/b.w);
      float corpo=length(vec2(l/5.92,x/2.012));
      float borda=1.-smoothstep(.021,.173,abs(corpo-1.+(ondas-.5)*.184));
      float rastro=l<0.?clamp(1.+l/16.,0.,1.):0.;
      float larga=abs(x-(2.-.166*l+sin(t-l*1.61)*.129));
      float calda=(1.-smoothstep(.04,.478,larga))*rastro;
      espuma+=max(borda,calda)*(.32+ondas*.71);
      c*=.46+.54*smoothstep(.86,1.33,corpo);
    }
    for(int i=0;i<15;i++){
      vec4 q=uP[i];if(q.w<.005)continue;
      vec2 u=p-q.xy;
      float e=abs(u.x*V.y-u.y*V.x+(.5-ondas)*.682);
      float m=dot(u,V);
      float f=exp(-.319*abs(m+1.)-1.874*e)/(1.+.166*max(0.,m));
      c+=mix(vec3(.038,.739,.564),vec3(1.66,.515,.07),q.z)*f*q.w*(.473+1.372*ponta);
    }
    c=mix(c,vec3(.62,.91,.91),clamp(espuma,0.,.81));
    c=mix(c,mix(uM,uB,.797),smoothstep(112.,332.,d));
    float visor=(1.-smoothstep(10.,21.,d))*smoothstep(.116,.431,h);
    gl_FragColor=vec4(c,min(1.,.666+.249*(1.-h)-.197*visor+espuma*.42+smoothstep(22.,110.,d)*.351));
  }`;
}
function baliza(cen,F,x,y,z,k,i,cor){
  const base=cen.nivel-y;
  F.em(x,y,z,0,0,0,k);
  F.cor('725245').lofa([[min(-2,base/k-2.06),.498],[.582,.491],[.784,.316],[2.98,.209],[3.312,.481]],8);
  for(const v of [1.128,1.521,1.913])F.cor('f3a54b').lofa([[v,.363],[v+.171,.353]],7);
  F.cor('263f50').lofa([[3.069,.529],[3.522,.748],[3.586,.707]],8);
  for(let j=0;j<4;j++){
    const x=.55*sin(.25*TAU*j),z=.55*cos(.25*TAU*j);
    pau(F,aco,[x,3.437,z],[x,4.688,z],.066);
  }
  F.cor('275a5d').lofa([[4.582,.822],[4.8,.691],[5.346,.089]],8);
  F.cor(cobre).lofa([[5.266,.136],[5.71,.042]],8);
  const fonte=new T.Vector3(0,4.103,0).applyMatrix4(F.M);
  F.sai();
  const mat=new T.MeshBasicMaterial({color:cor?0xfeb147:0x60ddda});
  const m=new T.Mesh(new T.CylinderGeometry(.454*k,.511*k,1.091*k,8),mat);
  m.position.copy(fonte);m.name='Baliza '+i;cen.g.add(m);
  const b={x:fonte.x,y:fonte.y,z:fonte.z,i,m,cor,valor:0};
  cen.sinais.balizas.push(b);
  cen.movimentos.push(t=>{
    const q=((t*.637+11.022-i*.426)%11.022+11.022)%11.022;
    const f=min(1,q*2.922)*lim((8.816-q)/1.31,0,1);
    b.valor=f;
    mat.color.setHex(cor?0xffb93e:0x47fadb).multiplyScalar(.12+f*5.23);
    const luz=cen.sinais.uP[i];
    if(luz)luz.set(b.x,b.z,cor?1:0,.06+f);
  });
}


function junco(F,x,y,z,h){
  for(let i=0;i<5;i++){
    const t=i*1.894,r=.213+i*.067,H=h*(.717+.465*sin(3.3+i*3.717));
    const u=x+r*sin(t),v=z+r*cos(t);
    F.em(u,y,v,0,t,0);
    const a=[-.086,-.244,0],b=[.075,H*.54,.142],d=[.368,H,0],e=[.197,H*.32,-.032];
    F.cor(i%2?'93a341':'4b7f44').quad(a,b,d,e);F.quad(e,d,b,a);
    if(i===1){
      pau(F,'6e9956',[0,-.477,0],[.131,H*1.174,0],.024,4);
      pau(F,'b5753e',[.127,H,0],[.137,H*1.18,0],.065,4);
    }
    F.sai();
  }
}
function flor(F,x,y,z,k,c){
  F.em(x,y,z,0,0,0,k);
  F.cor('ebb53e',.174,.121).bola(.313,.194,.313,6,3);
  for(let i=0;i<9;i++){
    F.em(0,0,0,0,i*TAU/9,0);
    const p=[[0,-.054,.098],[.234,.085,.437],[0,.395+.227*(i%2),.693],[-.234,.085,.437]];
    F.cor(i%2?c:'ffdad1').quad(...p);F.quad(...p.reverse());F.sai();
  }
  F.sai();
}
function posto(F,x,y,z,k,cor){
  F.em(x,y,z,0,0,0,k);
  F.cor('81514a').lofa([[-5.32,2.491],[.12,2.43],[1.74,2.143],[7.11,1.967],[7.66,2.542]],10);
  F.cor('db9857').lofa([[7.54,2.598],[7.96,2.497]],10);
  F.cor('344755').lofa([[7.922,2.534],[8.276,2.703]],10);
  for(let i=0;i<6;i++){
    F.em(0,0,0,0,i*PI/3);
    bloco(F,madeira,0,9.527,1.947,.226,2.827,.234);
    bloco(F,azul,0,5.662,1.972,.717,1.742,.172);
    bloco(F,'ffcd73',0,5.622,2.059,.511,1.439,.12,.8);
    F.sai();
  }
  F.cor(cor).lofa([[10.871,2.82],[11.165,2.827],[12.229,1.072],[13.711,.091]],10);
  lume(F,0,9.418,0,2.185);
  F.sai();
}
function nicho(cen,s,v,F){
  const p=v.lote,{recuo,d,w,desvio}=p;
  const a=cen.P.andar,y=cen.nivel-p.y;
  const raio=min(v.w*.31,2.733);
  // Trapiche de serviço, do chanfro da praça ao lado da plataforma.
  const n=p.degraus||ceil(recuo/.732),dz=p.desnivel||0;
  for(let i=0;i<n;i++){
    const l=i/n,h=(i+1)/n;
    const P=(r,q,g)=>[desvio*q+r*raio,h*dz-g,-q*recuo];
    const Q=[P(-1,l,.014),P(-1,h,.014),P(1,h,.014),P(1,l,.014)];
    const inferior=q=>[q[0],q[1]-.373,q[2]];
    F.cor(dz?(i%2?'e1ab77':'d89b64'):(i%2?'ae663d':'be8656')).quad(...Q.slice().reverse());
    F.cor(dz?'ad633f':'784135').quad(...Q.map(inferior));
    for(let j=0;j<4;j++){
      const s=Q[j],t=Q[(j+1)%4];
      F.cor(dz?'975438':madeira).quad(s,t,inferior(t),inferior(s));
    }
  }
  for(const r of D){
    const V=(q,H)=>[r*raio+desvio*q,H+q*dz,-q*recuo];
    const l=v.w*.5-raio;
    if(l>.196)cintaLateral(F,cen,r*(raio+l*.5),-.233,0,l,a===2);
    for(const q of [0,1])estaca(F,V(q,0)[0],-recuo*q-.074,y,1.218+q*dz,0,.202);
    for(const h of [.59,1.104])pau(F,corda,V(0,h),V(1,h),.059,5);
    pau(F,cepa,V(0,-.414),V(1,-.414),.183);
  }
  // As plataformas de serviço têm acesso restrito, inclusive no tribunal.
  // A portinhola coincide com o limite da praça de combate.
  for(const q of D){
    const x=q*(raio*.5-.019),w=raio-.153;
    for(const h of [.393,1.093])bloco(F,dz?cobre:madeira,x,h,-.097,w,.134,.151);
    for(const l of [-.455,.462])bloco(F,dz?turquesa:cepa,x+w*l,.687,-.096,.125,.877,.142);
    pau(F,dz?cobre:cepa,[x-w*.43*q,.386,-.03],[x+w*.43*q,1.041,-.03],.055,4);
  }
  bloco(F,lata,0,.854,-.012,.384,.204,.195);
  F.em(desvio,dz,-recuo-d*.5);
  if(dz){
    const base=-y+dz+4.21;
    bloco(F,'8c563e',0,-base*.5,0,w-.47,base,d-.49);
    bloco(F,'d49350',0,-.473,0,w+.117,.513,d+.111);
    bloco(F,'a36e48',0,-.111,0,w,.213,d);
    for(const q of D){
      bloco(F,'d29e76',q*(w*.5-.421),-base*.5-.043,d*.5-.272,.96,base,1.027);
      for(let i=0;i<3;i++)bloco(F,'815139',q*(w*.5-.42),-.773-1.38*i,d*.5-.268,1.218,.227,1.229);
    }
  }else patamar(F,w,d,y,['ac734f','bc8151','9a6748']);
  for(const r of D){
    const l=w*.5-raio;
    cintaLateral(F,cen,r*(raio+l*.5),d*.5-.217,0,l,a===2);
    cintaLateral(F,cen,r*(w*.5-.196),0,PI*.5,d-.533,a===2);
  }
  cinta(F,cen,-d*.5+.271,w-.879,1.16,a===2);
  if(p.k==='poco'){
    F.em(0,0,0,0,0,0,p.escala);
    if(B.MARCOS.nehrasa)B.MARCOS.nehrasa(cen,F,p);
    if(p.lamina){
      const [x,h,z,r]=p.lamina;
      p.espelho=h+.089;
      F.em(x,p.espelho,z).cor('388686',.282,.341).lofa([[-.058,r],[0,r]],42);F.sai();
      for(let i=0;i<3;i++)aro(F,i===1?'2b6b6d':'b7e4cd',x,p.espelho+.008+i*.004,z,r*(.294+i*.227),.037,37,.134);
    }
    F.sai();
    if(p.lanternas){
      const inicio=cen.sinais.testemunhas=[];
      for(const v of p.lanternas){
        const a=new T.Vector3(...v).multiplyScalar(p.escala).applyMatrix4(F.M);
        inicio.push(a);
      }
    }
  }else if(p.k==='balizas')casa(cen,F,p);
  else{
    for(const r of D){
      for(const q of D)bloco(F,cepa,r*4.64,2.433,2.816*q,.324,4.92,.352);
      bloco(F,madeira,4.64*r,4.713,0,.428,.412,6.532);
    }
    empena(F,9.9,6.31,4.827,1.71,'90722c','9e7046',corda);
    rede(F,7.391,3.667,-1.804,'b89945');
    oficio(F,'papiro',6,1);
    for(const r of D)for(let i=0;i<3;i++)saco(F,r*(1.75+i),0,1.876,.82);
    baliza(cen,F,-5.211,0,3.151,.744,0,false);
  }
  F.sai();
}
function casa(cen,F,p){
  F.cor('725045').lofa([[-.228,5.186],[.354,5.239],[.826,4.919],[4.813,4.352]],12);
  F.cor('4f3a35').lofa([[4.652,4.419],[5.331,5.424],[5.581,5.441]],12);
  F.cor('df9457').lofa([[5.481,5.496],[5.616,5.482]],12);
  for(let j=0;j<12;j++){
    const t=(j+.5)*TAU/12;
    F.em(0,0,0,0,t);
    {
      bloco(F,cepa,1.213,2.752,4.488,.257,4.361,1.123);
      bloco(F,'3f2c38',0,2.456,4.615,1.834,3.337,.426);
      bloco(F,'fda44f',0,3.012,4.841,1.495,1.646,.137,.741);
      bloco(F,aco,0,3.016,4.944,.117,1.861,.116);
      bloco(F,aco,0,2.826,4.944,1.557,.139,.12);
      estaca(F,.024,4.991,3.496,6.631,0,.115);
    }
    F.sai();
    L.cabo(F,[4.991*sin(t),6.567,4.991*cos(t)],[4.991*sin(t+PI/6),6.567,4.991*cos(t+PI/6)],.174,.046);
  }
  F.em(0,0,-.172,0,PI/12);
  F.cor('624440').lofa([[5.572,2.713],[6.121,2.519],[8.11,2.225]],8);
  F.cor('267078').lofa([[7.847,2.396],[8.432,2.944]],8);
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    bloco(F,aco,0,9.655,2.361,.241,2.533,.307);
    bloco(F,'f9c876',0,6.998,2.278,1.124,1.808,.171,.846);
    F.sai();
  }
  F.sai();
  F.cor('315967').lofa([[10.875,3.174],[11.112,3.239],[11.83,1.769],[12.83,.372]],8);
  baliza(cen,F,0,5.951,0,.901,0,true);
  bloco(F,'563736',0,8.378,.091,3.074,.184,2.13);
  for(const d of D)bloco(F,aco,d*1.169,1.728,5.104,.238,3.582,.628);
  bloco(F,'271e25',0,1.806,5.057,2.271,3.669,.462);
  ferradura(F,0,3.031,5.083,1.067,.863,.203,corda,linho,10,.469);
  for(let j=0;j<6;j++)bloco(F,'955234',.344*(j-2.5),1.61,5.304,.334,3.226,.134);
  bloco(F,marfim,0,.121,5.501,2.481,.258,.599);
  for(const d of D){
    const x=3.841*d;
    for(const h of [1.128,2.283,3.438])lume(F,x,h,3.092,.72,h<1.4?'ff8623':'74e1ff');
    pau(F,lata,[x,0,3.092],[x,4.141,3.092],.109);
  }
  for(const r of D){
    F.em(r*5.719,0,2.665,0,-r*.226);
    if(r>0)carretel(F,2);else mesa(F,1.841,1.037,.02,1.436,'945942');
    F.sai();
  }
}
function cidade(cen){
  const F=new Forma(772),P=cen.P,a=P.andar,n=cen.nivel;
  const pts=P.salas.flatMap(s=>s.f.pts);
  const xmin=min(...pts.map(v=>v[0])),xmax=max(...pts.map(v=>v[0]));
  const zmin=min(...pts.map(v=>v[1])),zmax=max(...pts.map(v=>v[1]));
  const mx=(xmax+xmin)*.5,mz=(zmax+zmin)*.5;
  const c=P.corr[0],t=yaw(c),e=P.inicio;
  // Cristas contínuas, com encosta de sombra mais curta, alinhadas pelo vento.
  const R=max(.5*hypot(xmax-xmin,zmax-zmin)+59,167);
  const duna=(i,k)=>{
    const b=i*TAU/129;
    const r=R+8.41*cos(5*b)+[0,19,36,51,88,126][k];
    const a=b+.0145*k+.016*sin(7*b+k*.627);
    const f=.53+.5*sin(9*b+1.89)+.21*cos(17*b-.58)+.102*sin(29*b+1.169);
    const h=[-4.23,3.04+2.496*f,5.11+12.691*f,4.713+9.487*f,8.463+7.88*f+8.44*sin(8*b+.65),-5.11][k];
    return [mx+r*sin(a),n+h,mz+r*cos(a)];
  };
  for(let i=0;i<129;i++)for(let k=0;k<5;k++){
    const a=duna(i,k),b=duna(i+1,k),c=duna(i+1,k+1),d=duna(i,k+1);
    F.cor(['a26042','bf8158','874532','ac6443','92533e'][k]);
    F.quad(a,d,c,b);F.quad(b,c,d,a);
  }
  bairros(cen,F,mx,mz,xmin,xmax,zmin,zmax);
  // As ilhotas do Arquipélago abraçam o lago em meia-lua.
  const arco=[];
  for(let j=0;j<12;j++){
    const r=.5*hypot(xmax-xmin,zmax-zmin)+31.59,ang=1.019-.19*j;
    const x=mx+sin(t+ang)*r,z=mz+cos(t+ang)*r;
    arco.push({x,z});
    F.em(x,n,z,0,ang+t+PI);
    F.cor('bc8054').lofa([[-4,13.693,11.27],[1.81,9.446,7.263],[2.215,7.541,6.771]],10);
    F.cor('91623e').lofa([[2.046,6.65],[3.129,6.58]],10);
    baliza(cen,F,0,3.047,.41,j===4?3.7:2.331+.664*sin(j),j+1,j%3!==2);
    if(j%3===1)posto(F,-4.29,2.23,-.499,.663,'2b5562');
    F.sai();
  }
  for(let j=0;j<11;j++){
    const A=arco[j],B=arco[j+1],t=atan2(B.x-A.x,B.z-A.z);
    const L=metros(A,B)-10.5;
    F.em(.5*(A.x+B.x),n+2.22,.5*(A.z+B.z),0,t);
    bloco(F,'83523c',0,-.133,0,2.461,.344,L);
    for(const d of D){
      const x=d*1.126;
      for(const z of [-.428*L,0,.428*L])estaca(F,x,z,-2.517,1.182,0,.178);
      for(const s of D)pau(F,madeira,[x,1.106,0],[x,1.106,s*L*.446],.104);
    }
    F.sai();
  }
  if(a===1){
    for(let i=0;i<18;i++){
      const x=mx+sin(t-.659+.079*i)*168,z=mz+cos(t-.659+.079*i)*168;
      F.em(x,n,z,0,t,0,1.628+.517*cos(i));
      F.cor('526035').lofa([[-3,8,6],[.937,6,4]],8);
      for(const a of [-3,-1,0,2,3])junco(F,a*1.448,.72,a*.48,3.788+1.36*sin(i+a));
      F.sai();
    }
  }
  const m=L.ancora(cen,F);m.castShadow=false;
}


// O cais da medina, a faixa de viveiros e as casas mais baixas compartilham
// o nível do mesmo lago. Cada conjunto distante nasce de uma margem de areia.
function casaRibeira(F,k,e,tipo){
  const g=k%3,w=8.02+1.23*g,h=4.411+g*.656,t=g===0?'bd653d':g===1?'e8a762':'8f4d41',R=3.441;
  F.em(0,0,-1.542);
  bloco(F,t,0,h*.5,0,w,h,2*R);
  bloco(F,'864232',0,.477,0,w+.106,.932,2*R+.131);
  bloco(F,'613833',0,h-.153,0,w+.459,.381,2*R+.423);
  for(const d of D){
    const X=d*(w*.5-.29);
    for(const z of [-3.313,3.359])bloco(F,'713936',X,h*.5,z,.363,h+.042,.552);
    bloco(F,'452d32',d*(w*.5+.035),h*.567,.586,.188,1.595,2.141);
    for(const j of D)bloco(F,'ebaf72',d*(w*.5+.107),h*.567,j*.434+.586,.134,1.348,.69,.62);
    bloco(F,madeira,d*(w*.5+.189),h*.567-.885,.586,.393,.209,2.43);
    bloco(F,'bd8055',d*(w*.5+.243),h*.567+.892,.586,.721,.234,2.63);
    if(d>0||g===2){
      const x=d*w*.281;
      bloco(F,'3b2b38',x,2.621,R+.031,1.671,2.146,.341);
      for(const j of D)bloco(F,'fac268',x+j*.347,2.633,R+.228,.563,1.922,.126,.642);
      bloco(F,cepa,x,1.569,R+.312,2.074,.226,.74);
      bloco(F,cepa,x,3.718,R+.222,2.102,.247,.58);
    }
  }
  const X=g===2?0:-w*.217;
  bloco(F,'482a22',X,1.59,R+.082,2.381,3.19,.23);
  bloco(F,'9e5837',X,1.395,R+.284,1.876,2.81,.221);
  for(const i of [1,2])bloco(F,cobre,X,i*1.061,R+.419,1.933,.096,.076);
  bloco(F,'c79352',X,.144,R+.578,2.604,.313,.823);
  if(!e)for(const r of D){
    const x=r*w*.242;
    bloco(F,'492d33',x,h*.49,-R-.109,w*.231,1.669,.312);
    for(const d of D)bloco(F,'ffc06b',x+d*.397,h*.49,-R-.273,.521,1.188,.151,.681);
    bloco(F,madeira,x,h*.49-.87,-R-.328,w*.263,.19,.66);
    bloco(F,'73382d',x,h*.49+.881,-R-.461,w*.264,.23,1.041);
  }
  if(e){
    if(tipo===1){
      F.cor('94503b').lofa([[h-.177,w*.6,4.146],[h+.292,w*.598,4.119],[h+1.738,w*.364,2.57]],8,{e:9});
      bloco(F,'f5b046',0,h+1.839,0,w*.702,.241,4.722);
      bloco(F,'4f3534',0,h+2.38,0,w*.436,1.106,3.73);
      for(let k=-1;k<=1;k++)bloco(F,'ffc670',1.037*k,h+2.412,-1.849,.682,.729,.207,.38);
      empena(F,w*.49,4.118,h+2.849,1.167,'317469',t,'474445');
    }else empena(F,w+.254,7.469,h,tipo===0?2.159:1.387,tipo===0?'906339':'a04c2b',t,'703429');
    for(const r of D)bloco(F,Pinho,r*(w*.5-.229),2.11,5.537,.287,4.211,.242);
    pano(F,w-.221,4.171,3.682,2.211,g?'b57146':'175c67',linho,.316);
  }else{
    bloco(F,'c87549',0,h+.24,0,w+.75,.443,7.531);
    bloco(F,t,0,h+1.421,-.641,w*.643,2.376,4.776);
    for(let j=-1;j<=1;j++)bloco(F,aco,j*1.49,h+1.239,1.821,.951,1.469,.562);
    bloco(F,'e7af6e',0,h+2.697,-.64,w*.712,.517,5.176);
  }
  F.sai();
}
function bairros(cen,F,mx,mz,xmin,xmax,zmin,zmax){
  const {P}=cen,a=P.andar,y=cen.nivel;
  const c=P.corr[0],t=yaw(c);
  const zonas=cen.sinais.ilhas=[];
  const perto=(x,z,r)=>{
    if(P.salas.some(s=>geo.sd(s.f,x,z)<r+5.3))return true;
    if(P.corr.some(c=>{
      const u=lim((x-c.ax)*c.dx+(z-c.az)*c.dz,c.sa,c.sb);
      const [X,Z]=centro(c,u);return hypot(x-X,z-Z)<r+c.meia+1.187;
    }))return true;
    return zonas.some(q=>hypot(x-q.x,z-q.z)<r+q.r+.553)||cen.lotes.some(q=>hypot(x-q.x,z-q.z)<r+q.r+1.983);
  };
  const mid=(c.sa+c.sb)*.5;
  for(const [k,v] of Object.entries(P.azhur.fundeio)){
    const [x,z]=centro(c,v.u,v.l);
    zonas.push({x,z,r:k==='flor'?4.125:k==='gigante'?12.673:14.437,k});
  }
  const vista=cen.lotes[0];
  // Margem da cidade seca. Acessos por escada e cabos de carga.
  for(const d of D){
    const x=d<0?xmin-54:xmax+54;
    const comp=zmax-zmin+99,n=ceil(comp/22),p=comp/n;
    F.em(x,a===1?y-3.41:y,mz,0,-d*PI*.5);
    bloco(F,'9b6049',0,-2.917,-14.97,comp+9.784,12.794,41.88);
    bloco(F,'d89b62',0,3.522,-14.967,comp+10.087,.667,42.314);
    bloco(F,'a05c40',0,1.407,6.053,comp+10.219,.504,3.185);
    for(let i=0;i<n;i++){
      const j=i+(d>0?3:0),X=(i+.5-n*.5)*p;
      if(a===2&&Math.sign(vista.x-P.salas[vista.id].cx)===d&&abs(mz+d*X-vista.z)<34.46)continue;
      if(a===1){
        F.em(X,3.84,-4,0,.3*d,0,1.154);
        for(let l=0;l<1+(j*5+2)%4;l++){
          const g=j*4.91+l*3.472;
          palmeira(F,-6.63+l*3.881+1.32*cos(g),-.054,3.741*cos(g*.613),i+g,6.441+3.212*cos(g)+2.935*sin(g*.517));
        }
        if(j%4===2)posto(F,0,.05,-.81,.886,'9e4e41');
        F.sai();continue;
      }
      F.em(X-.843,3.849,-3.12,0,.074*cos(j),0,1.007+.386*(j%3));
      casaRibeira(F,j,false);F.sai();
      if(i%4===1)posto(F,X-.216,3.82,-16.226,1.628,'1a6468');
      else{
        F.em(X-1.127,3.823,-18.226,0,.036,0,1.739+.622*(j%2));casaRibeira(F,j+5,false);F.sai();
      }
      if(i%2)escada(F,X+p*.371,1.612,6.137,3.875,2.234,4.373,7,'cc8253');
      else palmeira(F,X+p*.419,3.733,3.336,j*.223,11.488+1.467*sin(j));
    }
    F.sai();
  }
  const sobrados=cen.sinais.sobrados=[];
  for(const [i,c] of P.corr.entries())for(const d of D){
    let lote=null;
    const l=(c.sb+c.sa)*.5,r=a===1?9.994:11.359;
    for(const k of [18.567,23.118,30.593,34.714]){
      const [x,z]=centro(c,l,d*k);
      if(perto(x,z,r)||x<xmin-30||x>xmax+30)continue;
      lote={x,z,r,k:a===1?'junco':'casa',t:yaw(c)-d*PI*.5};
      zonas.push(lote);break;
    }
    if(!lote)continue;
    F.em(lote.x,y,lote.z,0,lote.t);
    if(a===1){
      palustre(F,0,0,i,1);
      if(i%3===1)posto(F,1.333,.32,-.46,.624,'986739');
    }else{
      sobrado(F,lote,i,d,sobrados);
    }
    F.sai();
  }
  if(a===1){
    // Curral da colheita na curva do canal, adiante do posto do norte.
    const postoN=P.salas[4];
    for(let i=-4;i<=4;i++){
      const x=postoN.cx+i*14.31,z=zmin-27.845+8.448*sin(.838*i+.249);
      if(perto(x,z,8.946))continue;
      F.em(x,y,z,0,i*.511);
      F.cor('806742').lofa([[-4.221,9.17,6.091],[.488,7.637,4.547]],8);
      if(i===-1||i===3)posto(F,0,.366,0,.941,'a05339');
      for(let j=0;j<9;j++){
        const r=1.647*j;
        junco(F,6.013*sin(r),.338,3.23*cos(r),2.74+1.634*sin(j*3.338+i));
      }
      for(let j=0;j<5;j++)flor(F,2.31*(j-2),.597,2.043*cos(i*5.416+j),1.921,'f98ba0');
      F.sai();zonas.push({x,z,r:8.921,k:'norte'});
    }
    // Herbaçais na orla das plataformas e à volta dos ancoradouros.
    // Cada tufo tem raízes até o leito e respeita a reserva das chatas.
    for(const s of P.salas)for(let i=0;i<19;i++){
      const ang=i*TAU/19+1.697*s.id,u=sin(ang),v=cos(ang);
      const D=s.R+9.174+2.934*cos(i*2.657+s.id);
      const x=s.cx+D*u,z=s.cz+D*v;
      if(perto(x,z,4.191))continue;
      zonas.push({x,z,r:4.387,k:'banco'});
      F.em(x,y,z,0,ang);
      F.cor('745237').lofa([[-4.047,4.179,2.953],[.112,3.769,1.817]],8);
      const k=2.741+.61*(s.y-y)+.974*cos(ang*1.37);
      for(let j=-3;j<=3;j++)junco(F,j*.885,.093,.51*cos(j),k*(1+.483*sin(i+j*2.376)));
      for(let j=0;j<3;j++){
        const dx=(j-1)*1.904,dz=-1.764-.456*cos(i*1.497+j);
        F.em(dx,.079+j*.011,dz,0,i+j*.619).cor('578553').lofa([[-.147,1.105,.817],[0,1.128,.785]],7).sai();
        if((i+j)%2)flor(F,dx,.143,dz,1.59,'e47b85');
      }
      F.sai();
    }
    for(const [i,c] of P.corr.entries())for(const d of D){
      if(!i)continue;
      const u=c.sa+(c.sb-c.sa)*.441,[x,z]=centro(c,u,d*(c.meia+4.85));
      if(perto(x,z,3.23))continue;
      F.em(x,y,z,0,yaw(c),0,.46);palustre(F,0,0,i,.978);F.sai();
      zonas.push({x,z,r:3.3,k:'flor'});
    }
  }
}
function palustre(F,x,z,i,k){
  F.em(x,0,z,0,i*.852,0,k);
  F.cor('957448').lofa([[-3.96,7.141,5.489],[.17,5.856,3.604],[.463,4.98,2.93]],9);
  for(let j=0;j<19;j++){
    const t=j*2.372,r=sqrt(j/18);
    junco(F,5.13*r*sin(t),.383,3.451*r*cos(t),2.832+1.777*(1+cos(4.31*j)));
  }
  for(let j=0;j<13;j++){
    const t=j*2.28, x=(7.216+.647*cos(i+j))*sin(t),z=(5.327+1.52*sin(j))*cos(t);
    F.em(x,.033+j*.0049+(i%5)*.0081,z,0,t).cor(j%2?'407448':'59754e').lofa([[-.138,1.217,.751],[0,1.226,.773]],7);F.sai();
    if(j%2===1)flor(F,x,.149,z,1.471,'fd919b');
  }
  F.sai();
}


// No lado dos canais ficam a embarcação de trabalho e a entrada dos armazéns.
// O outro lado conserva o acesso de quem vem pela rota de passageiros.
function sobrado(F,lote,i,d,outros){
  const viz=outros.filter(v=>metros(v,lote)<59).sort((a,b)=>metros(a,lote)-metros(b,lote));
  let tipo=(i+(d<0?1:0))%3;
  for(let a=0;a<3;a++)if(viz.slice(0,2).some(v=>v.tipo===tipo))tipo=(tipo+1)%3;else break;
  const e=[2.241,1.818,2.571][tipo],g=(tipo+2)%3;
  const w=8.02+1.23*g,h=4.411+g*.656;
  Object.assign(lote,{tipo,piso:e,largura:w});outros.push(lote);
  F.em(0,e,0);
  patamar(F,15.241,14.887,-e,['855144','ad663d','b67a48']);
  for(const s of D){
    for(const q of D){
      const x=6.693*s,z=7.171*q;
      estaca(F,x,z,-e-3.831,1.142,0,.398);
      for(const u of [0,1]){
        const x1=u?x:2.908*s,z1=u?2.78*q:z;
        estaca(F,x1,z1,-e-3.851,.716,0,.321);
        pau(F,'845445',[x1,-e-.061,z1],[x,-.372,z],.174,5);
        pau(F,'714638',[x,-e-.122,z],[x1,-.359,z1],.146,5);
      }
    }
    bloqueio(F,s);
  }
  function bloqueio(F,s){
    F.em(s*7.384,0,0,0,PI*.5);
    cinta(F,{nivel:-e},0,13.914,1.102);F.sai();
    estaca(F,5.526*s,6.746,-e-3.199,3.217,0,.176);
    lume(F,5.526*s,3.662,6.746,.983);
  }
  casaRibeira(F,g,true,tipo);
  if(tipo!==2)rede(F,3.419,3.11,6.163,'e9c07b');
  else{carretelFrente(F);saco(F,3.569,0,5.479,.937);}
  function carretelFrente(F){F.em(.742,0,5.339);carretel(F,3);F.sai();}
  tonel(F,4.283,0,4.836,.938);
  const rampa=(X,L,N)=>{
    escada(F,X,.316-e,7.372,2.469,e-.31,L,N,'986037');
    for(const s of D)estaca(F,X+1.218*s,7.32+L,-e-3.848,1.461-e,0,.216);
  };
  rampa(-3.982,2.344,6);
  F.em(0,0,0,0,PI);
  const X=tipo===0?2.054:tipo===1?-1.874:0;
  // Contraporta sobre a escada. O caixilho entra na parede de reboco.
  bloco(F,'37242d',X,1.481,5.038,2.589,3.04,.332);
  for(const u of D){
    bloco(F,'b16b3d',X+u*.526,1.446,5.261,.978,2.799,.141);
    bloco(F,'dda34e',X+u*.168,1.457,5.371,.137,.409,.117,.078);
    bloco(F,'64372b',X,1.529+u*.914,5.37,2.211,.146,.098);
  }
  bloco(F,'f8b355',X,3.034,5.246,2.194,.386,.173,.761);
  bloqueioVerga(F);
  function bloqueioVerga(F){
    bloco(F,'61372e',X,3.372,5.363,3.091,.319,.946);
    for(const u of D)pau(F,'883922',[X+1.238*u,3.25,5.713],[X+1.238*u,2.58,5.019],.118);
  }
  rampa(X,2.507,7);
  for(const s of D){
    const x=X+1.839*s;
    estaca(F,x,7.142,-e-3.421,1.092,0,.283);
    bloco(F,lata,x,1.116,7.142,.671,.144,.659);
    L.cabo(F,[x,1.023,7.142],[6.686*s,1.029,7.188],.23,.064);
  }
  if(tipo===0){
    // Secagem das redes. Moitão, ferro e cabo correm abaixo da lança.
    F.em(-2.643,0,6.418);
    rede(F,3.694,2.924,-.004,'e9cc8a');
    tonel(F,-1.081,0,.162,.788);F.sai();
    F.em(-4.977,0,6.197);
    bloco(F,cepa,0,2.765,0,.381,5.635,.396);
    pau(F,'c38743',[0,5.447,-.718],[0,5.619,2.701],.18,4);
    pau(F,'a26432',[0,3.12,0],[0,5.568,1.953],.16,4);
    F.em(0,5.494,2.513,0,0,1.57).cor(cobre,.36).lofa([[-.23,.37],[.209,.373]],9).sai();
    pau(F,corda,[0,5.4,2.663],[0,2.344,2.663],.075);
    F.cor(aco,.17).curva([[0,2.482,2.663],[0,2.128,2.663],[.071,1.853,2.663],[.394,1.804,2.663],[.568,2.097,2.663]],.088);
    F.sai();
  }else if(tipo===1){
    muxarabi(F,1.751,2.152,5.112,2.243,2.047,false,'27876a');
    for(let j=0;j<4;j++){
      const x=.718+j*1.397,z=6.327+.659*sin(2.89*j-.498),k=1+.194*cos(j*3.119);
      anfora(F,x,0,z,k,j===1?'ec9547':'286d73');
      flor(F,x,1.656*k,z,1.28,j%2?'f7a37a':'e65065');
      junco(F,x,1.51*k,z,.971);
    }
    pano(F,6.48,4.145,4.932,2.38,turquesa,'f7d186');
  }else{
    for(const s of D){
      muxarabi(F,2.872*s,2.391,5.073,1.487,1.97,true,'318780');
      caixa(F,2.647*s,0,6.393,.791);
      saco(F,4.095*s,0,6.258,1.031);
      lume(F,2.657*s,1.593,6.392,1.184);
    }
  }
  F.sai().sai();
}

// Presenças da ficha de Nehrasa. As posições acompanham as embarcações
// e os ritmos de cada trecho do lago, fora do registro de alvos.
function suave(x){x=lim(x,0,1);return x*x*(3-2*x);}
function lanternas(cen,c,u,n){
  const chega=cen.sinais.abordagem,real=cen.sinais.real;
  const peixes=cen.fauna.cardume=[];
  const guia=cen.sinais.balizas.find(q=>q.i===0);
  const g=new Forma(114);
  g.cor('d1f1dc',.16,.838).bola(.143,.223,.469,7,4);
  g.em(0,.093,0).cor('32bad2',.08,.636).bola(.146,.148,.428,7,4).sai();
  g.em(0,0,-.586,0,PI*.5).cor('ffb739',.06,1.69)
    .chapa([[-.299,0],[.187,.286],[.107,.018],[.21,-.255]],.048).sai();
  g.em(0,.181,-.05,0,PI*.5).cor('fff88c',0,2.43)
    .chapa([[-.273,-.131],[-.071,.177],[.261,.259],[.166,-.104]],.037).sai();
  for(const e of D){
    g.em(.126*e,.07,.233).cor('133343').bola(.046,.049,.059,5,3).sai();
    g.em(e*.191,-.036,.024,.22,-e*.71).cor('f1ffc1',.07,.928).bola(.087,.045,.228,5,3).sai();
  }
  const base=L.ancora(cen,g);base.castShadow=false;base.name='Peixe-Lanterna do Azhur';
  for(let j=0;j<8;j++){
    const m=j?base.clone():base;
    if(j)cen.g.add(m);
    m.scale.setScalar(.656+.086*[0,3,2,1,3,2,1,0][j]);
    peixes.push({m,j});
  }
  const t=yaw(c);
  cen.movimentos.push(s=>{
    const q=real.real;
    const xPa=real.pa.x-q.x,zPa=real.pa.z-q.z;
    const lPa=q.l+xPa*c.dz-zPa*c.dx,uPa=q.u+xPa*c.dx+zPa*c.dz;
    for(const {m,j} of peixes){
      const fase=s*1.219+1.873*j;
      const z=q.u+4.71-1.263*j+.131*cos(s*.617-.219*j);
      const l0=q.l-3.451+.513*sin(fase*.648)+.31*cos(j*4.1);
      // A água deslocada pela pá desvia o cardume para a água aberta ao lado da ponte.
      // A aproximação depende da posição instantânea do remo de Hadir.
      const reage=suave((3.325-abs(z-uPa-.619))/1.55);
      const excesso=l0-lPa+.882+.083*cos(fase*.91);
      const l=l0-reage*.5*(excesso+sqrt(excesso*excesso+.017));
      const [X,Z]=centro(c,z,l);
      m.position.set(X,n-.289+.029*cos(fase)+.072*(guia?guia.valor:1),Z);
      m.rotation.set(.082*cos(fase),t+.33*sin(fase)+.133*cos(5*fase),.18*cos(fase),'YXZ');
    }
  });
  // O conduto intercepta a sombra da passarela. A enguia recua no túnel.
  const a=c.sa+3.884,[x,z]=centro(c,a,-2.286),F=new Forma(143);
  F.em(x,n-.715,z,0,t-PI*.5);
  F.em(0,0,-.869,PI*.5).cor('735253').lofa([[-2.181,1.018],[.85,.971],[.866,.755],[-1.93,.73]],10,{t0:0,t1:0}).sai();
  F.em(0,0,-1.903,PI*.5).cor('14262e').lofa([[-.12,.809],[.12,.828]],10).sai();
  F.sai();
  L.ancora(cen,F);
  const E=new Forma(644);
  E.cor('d8ecbd',0,.457).curva([[0,0,-1.517],[.101,0,-.65],[-.231,.015,.521],[.098,.114,1.311],[.023,.128,2.018],[-.157,.142,2.642]],.127,7);
  E.em(-.176,.137,2.658).cor('efe2a2',.049,.428).bola(.204,.141,.327,7,3).sai();
  for(const d of D)E.em(-.176+.133*d,.221,2.781).cor('132b38').bola(.054,.041,.063,5,3).sai();
  const m=L.ancora(cen,E);m.castShadow=false;m.name='Enguia do Qanat';
  const e=cen.fauna.enguia={m,u:a};
  cen.movimentos.push(s=>{
    if(!e.batida&&chega.curso>c.sa-.916)e.batida=s;
    const medo=suave((s-(e.batida??s))*1.268);
    const [x,z]=centro(c,a,-2.286+2.472*medo);
    m.position.set(x,n-.732+.056*sin(1.4*s),z);
    m.rotation.y=t-PI*.5+.098*sin(2.083*s);
  });
}
function predador(cen,c,u,n){
  const [x,z]=centro(c,cen.P.azhur.fundeio.flor.u,cen.P.azhur.fundeio.flor.l),p={k:'lotus'},F=new Forma(1289);
  B.MARCOS.nehrasa(cen,F,p);
  F.cor('204f3a').curva([[.066,-1,.097],[.186,-1.524,.228],[-.311,-2.912,.177],[0,-4.324,0]],.217,7);
  const m=L.ancora(cen,F);m.position.set(x,n,z);m.rotation.y=yaw(c)-1.081;
  m.name='Lótus-Predador dos Juncais';
  const S=m.geometry.attributes;
  m.geometry.boundingSphere=new T.Sphere(new T.Vector3(),5.844);
  const g=new Forma(811);
  g.cor('fff2ac',.092,.57).bola(.082,.098,.324,5,3);
  g.em(0,0,.302).cor('42bc9f',0,.287).bola(.149,.116,.146,5,3).sai();
  for(const d of D)for(const h of [-1,1])g.em(.271*d,.029,.064+.157*h,0,h*d*.234)
    .cor(h===1?'7ae6ff':'cee8c1',.07,.56).bola(.319,.036,.086,6,3).sai();
  const libelula=L.ancora(cen,g);libelula.name='Libélula';
  const lotus=cen.fauna.lotus={m,p,libelula,fecho:0};
  const eixos=p.petalas.map(([a,b,X,Y,Z,r])=>[a,b,new T.Vector3(X,Y,Z),new T.Vector3(cos(r),0,-sin(r))]);
  const v=new T.Vector3(),q=new T.Quaternion();
  cen.movimentos.push(s=>{
    const fase=s%9.337;
    const vao=suave((3.147-fase)/2.121)+suave((fase-5.8)/2.159);
    const an=s*1.825;
    libelula.position.set(x+1.977*vao*sin(an),n+2.062+vao*(2.341+.234*sin(3*an)),z+2.235*vao*cos(an));
    libelula.rotation.set(.211*vao,-an+PI*.5,.367*sin(13*an),'YXZ');
    libelula.visible=fase<4.122||fase>6.976;
    const ang=.909*suave((fase-3.116)/.428)*(1-suave((fase-4.57)/1.878));
    if(ang===lotus.fecho)return;
    lotus.fecho=ang;
    for(const [a,b,o,d] of eixos){
      q.setFromAxisAngle(d,-ang);
      for(let i=a*3;i<3*b;i+=3){
        v.fromArray(F.p,i).sub(o).applyQuaternion(q).add(o).toArray(S.position.array,i);
        v.fromArray(F.n,i).applyQuaternion(q).toArray(S.normal.array,i);
      }
    }
    S.position.needsUpdate=true;S.normal.needsUpdate=true;
  });
  const R=new Forma(26);
  R.em(x,n,z,0,yaw(c));
  for(let j=0;j<3;j++){
    R.em(11.624+j*12.711,0,-6.218+4*sin(j*2.22),0,1.143*j,0,.82+.081*j);
    palustre(R,0,0,j,1);R.sai();
  }
  R.sai();
  L.ancora(cen,R);
}
// A patrulha cobre o canal fundo. A escolta mantém o sino quieto ao
// atravessar a sombra do Afogado. Nenhuma destas figuras entra no convés.
function silencio(cen,c,u,n){
  const t=yaw(c),A=cen.sinais.abordagem,patrulha=cen.fauna.patrulha=[];
  for(const d of D){
    const F=new Forma(178),cor=d<0?'65ae8e':'359c87';
    F.cor('144e61').lofa([[-1.393,.334,.623,0,-.377],[-.472,.537,.511],[.073,.644,.423],[.25,.361,.332]],8);
    F.em(0,.471,.099).cor(cor).bola(.591,.367,.561,9,5).sai();
    F.em(0,.307,.356).cor('a1c99c').bola(.491,.172,.393,8,4).sai();
    for(const e of D){
      F.em(e*.332,.691,.326).cor(cor).bola(.261,.224,.241,7,4).sai();
      F.em(e*.344,.733,.46).cor('e8d778').bola(.137,.143,.133,7,4).sai();
      F.em(e*.362,.737,.541).cor('0d313c').bola(.091,.067,.087,6,3).sai();
      F.cor(cor).curva([[.434*e,.031,.057],[.887*e,-.287,-.017],[.713*e,-.101,.623]],.166);
      F.em(.705*e,-.074,.666).cor(cor).bola(.214,.118,.197,7,4).sai();
      pau(F,'346280',[e*.287,-.898,-.244],[e*.553,-1.199,-1.279],.229);
      pau(F,cor,[e*.553,-1.199,-1.279],[e*.439,-1.256,-1.837],.166);
    }
    F.em(0,.674,.009).cor('2a6169').lofa([[.074,.314],[.178,.424],[.323,.326]],8);
    F.cor(d>0?'e2a951':'c36740').lofa([[.217,.427],[.315,.361]],8);F.sai();
    lança(F,.711,-1.487,.641,2.261,'77abb0');
    const m=L.ancora(cen,F);m.name='Patrulha funda';
    const q={m};patrulha.push(q);
    cen.movimentos.push(s=>{
      const r=A.avanco||0,l=d*(5.41+.486*cos(s+.788*d));
      const [x,z]=centro(c,u+9.267*d-1.333+1.34*sin(s*.521)+3.25*r,l);
      m.position.set(x,n+.075*cos(s*2.414)-2.1*suave((r-.607)/.393),z);
      m.rotation.y=t-1.071*d+.084*sin(s*1.314);
    });
  }
  const G=new Forma(37),calcario='95aca3',escuro='3e6d68',alga='507648';
  G.cor(calcario).lofa([[-.362,1.634,1.242,0,.336],[.446,2.054,1.534,0,.178],[1.479,2.947,2.574],[3.187,3.439,2.737],[4.083,3.047,2.434],[4.812,2.527,1.982],[5.493,.973,.966]],10);
  for(const d of D){
    G.em(d*1.297,2.476,2.202,-.106,d*.241,d*.107).cor('1a383e').bola(1.05,1.014,.416,8,4).sai();
    G.cor('94b6a4').curva([[d*.412,3.411,2.371],[d*1.839,3.69,2.231],[d*2.761,3.041,1.376]],.326,7);
    G.em(1.866*d,1.213,1.766).cor('b5b7a0').bola(.95,.494,.771,8,4).sai();
    G.cor(escuro).curva([[0,-1.441,0],[d*2.585,-1.939,.519],[d*7.431,-1.391,.095],[d*8.772,-2.194,-.184]],.794,7);
    G.em(8.711*d,-2.296,-.251).cor(calcario).bola(1.528,1.31,1.296,7,4).sai();
    G.cor(escuro).curva([[8.644*d,-2.611,0],[9.814*d,-4.991,.564],[11.714*d,-7.622,2.196]],.711,6);
    for(let i=0;i<3;i++){
      G.cor(calcario).curva([[0,-2.116-1.268*i,1.623],[3.079*d,-2.047-1.381*i,1.966],[5.738*d,-2.848-1.218*i,.507],[5.19*d,-3.881-1.446*i,-1.066]],.402,7);
      const p=i*.821+.614;
      G.cor(alga).curva([[p*d,4.371-i*.132,1.334],[p*d,3.611,2.414],[(p+.271)*d,1.684-.519*i,2.682]],.127+.05*i,4);
    }
    flor(G,d*7.871,-1.039,0,1.41,'ed9787');
    for(const v of [6.838,7.617,8.397,8.853]){
      G.cor(alga).curva([[v*d,-1.74,.379],[v*d,-1.419,1.232],[v*d,-3.231+sin(v*1.17),1.872]],.282,4);
    }
  }
  G.em(0,1.049,2.467).cor('284247').chapa([[-.511,-.287],[.489,-.266],[0,.788]],.423).sai();
  G.em(0,.384,2.088).cor('274143').bola(1.599,.576,.333,9,4).sai();
  for(let i=-3;i<=3;i++)bloco(G,calcario,i*.404,.419,2.442-.035*i*i,.318,.748-.123*abs(i),.371);
  G.cor(escuro).lofa([[-8.43,1.258],[.227,1.167]],8);
  flor(G,-1.498,4.738,1.147,1.617,'ed8499');
  const m=L.ancora(cen,G);m.name='Sombra do Gashadokuro Afogado';
  const [x,z]=centro(c,cen.P.azhur.fundeio.gigante.u,cen.P.azhur.fundeio.gigante.l);
  const sombra=cen.fauna.afogado={m};
  m.rotation.set(-.073,t-2.124,-.062,'YXZ');
  cen.movimentos.push(s=>{
    const abre=suave((A.curso-c.sa+6.344)*.133),q=A.avanco||0;
    sombra.altura=mist(-3.872,2.884,abre)*(1-suave(q*.693)) -5.877*suave(q);
    m.position.set(x,n+sombra.altura+.148*cos(.845*s),z);
  });
}
function habitantes(cen){
  const c=cen.P.corr[0],u=.5*(c.sa+c.sb),n=cen.nivel;
  if(!cen.sinais.real)return;
  if(cen.P.andar===0)lanternas(cen,c,u,n);
  if(cen.P.andar===1)predador(cen,c,u,n);
  if(cen.P.andar===2)silencio(cen,c,u,n);
}

// A passagem conserva o mesmo eixo do casco e do remo. O barco da
// Sereia de Sal recebe luz por trás e nunca registra uma esteira no lago.
function projecao(cen,m){
  const mat=new T.ShaderMaterial({
    uniforms:{tempo:cen.tempo,azhur:{value:cen.nivel},vida:{value:1},lua:cen.uCeu.uL},
    transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 color;
    varying vec3 vTinta,vPos,vN;uniform float tempo;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      p.xz+=vec2(.031,.019)*sin(p.y*7.8-tempo*3.2);
      vTinta=color;vPos=p.xyz;vN=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`
    varying vec3 vTinta,vPos,vN;
    uniform float tempo,azhur,vida;uniform vec3 lua;
    void main(){
      vec3 D=normalize(vPos-cameraPosition);
      float h=vPos.y-azhur;
      float n=pow(1.-abs(dot(D,normalize(vN))),2.);
      float fita=.5+.5*sin(vPos.y*19.-tempo*3.14+vPos.z*.179);
      vec3 cor=mix(vTinta*1.27,vec3(.05,.527,.618),.28)+n*vec3(.186,.452,.473)+vec3(.054,.093,.116)*fita;
      float e=abs(dot(D.xz,normalize(vec2(-lua.z,lua.x))));
      float raio=smoothstep(.012,.118,e);
      float a=mix(.073+.124*raio,.71,smoothstep(.679,2.55,h));
      gl_FragColor=vec4(cor,vida*(a+.051*n)*smoothstep(-.225,.215,h));
    }`
  });
  m.material=mat;m.renderOrder=3;m.castShadow=m.receiveShadow=false;
  return mat.uniforms.vida;
}
function frota(cen){
  if(!B.MARCOS.nehrasa)return;
  const P=cen.P,a=P.andar,c=P.corr[0],inicio=c.sa,fim=c.sb;
  const u=.5*(inicio+fim),n=cen.nivel,t=yaw(c),F=new Forma(1);
  const A=cen.sinais.abordagem={u,t,curso:0};
  cen.movimentos.push(tempo=>{
    if(!cen.heroi)return;
    const {x,z}=cen.heroi;
    A.curso=(x-c.ax)*c.dx+(z-c.az)*c.dz;
    if(A.partida==null&&A.curso>c.sa*.59)A.partida=tempo;
    const q=lim((tempo-(A.partida??tempo))/5.47,0,1);
    A.avanco=q*q*(3-2*q);
  });
  function barco(k,j,q0,angulo,espelho=false){
    const {u:v,l,k:deriva}=q0;
    const p={k,carga:j,espelho};
    
    const g=new Forma(43+j);
    B.MARCOS.nehrasa(cen,g,p);
    if(espelho){
      pau(g,cobre,[5.21,3.413,0],[5.11,3.882,.782],.064,6);
      lume(g,5.11,4.297,.782,.933,'85faff');
    }
    const m=L.ancora(cen,g),vida=espelho?projecao(cen,m):null;
    m.name=espelho?'A segunda barca':k==='escolta'?'Hadir no Azhur':'Chata de artilharia '+j;
    const q={p,m,j,k,u:v,l,t:angulo,espelho,vida,luz:new T.Vector3(),pa:new T.Vector3()};
    const i=cen.sinais.barcos.length;
    cen.sinais.barcos.push(q);
    const uma=k==='escolta',rumo=t-PI*.5+angulo;
    const animar=T=>{
      const r=A.avanco||0,onda=T*(uma?.926:.637)+j*1.744;
      const z=v+deriva*((uma?1.684:1.093)*sin(onda*.591-.62)+r*(uma?3.457:1.086));
      const x=l+.146*sin(onda)+((a===2&&uma&&!espelho)?r*1.462:0);
      const [X,Z]=centro(c,z,x);
      q.real={u:z,l:x,x:X,z:Z};
      const curva=espelho?(.396+.134*sin(onda*.614))*cos(PI*.914*r):0;
      const a0=rumo+.021*sin(onda*.69)+curva;
      m.rotation.order='YXZ';m.rotation.set(.027*sin(onda),a0,.017*cos(onda*.87));
      m.position.set(X,n+.053*sin(onda*1.7),Z);m.updateMatrix();
      if(p.luz){
        q.luz.set(...p.luz).applyMatrix4(m.matrix);
        if(!espelho)cen.sinais.uP[14].set(q.luz.x,q.luz.z,1,1.364);
      }
      if(p.ponta)q.pa.set(...p.ponta).applyMatrix4(m.matrix);
      if(vida){
        vida.value=a===2?(A.curso>c.sb?0:1-lim((r-.351)*3.308,0,1)):.959;
        m.visible=vida.value>.005;
      }else cen.sinais.uB[i].set(X,Z,a0,uma?.831:1.193);
    };
    animar(0);cen.movimentos.push(animar);
    return q;
  }
  const slots=P.azhur.fundeio;
  cen.sinais.real=barco('escolta',0,slots.real,.294);
  cen.sinais.duplo=barco('escolta',0,slots.duplo,.16,true);
  if(a===2)ondaDeSal(cen);
  if(a>0)for(let j=0;j<3;j++)barco('barcaca',j,slots['chata'+j],.093*(1-j));
}


// No terceiro trecho a imagem se desfaz. Uma só crista, sem área de dano,
// conserva o remo por um instante e se dispersa antes do segundo cais.
function ondaDeSal(cen){
  const A=cen.sinais.abordagem,d=cen.sinais.duplo;
  const F=new Forma(116);
  const ponto=(i,j)=>{
    const x=2*i/26-1,f=max(0,1-x*x),g=.5+.5*cos(9*x);
    const y=[-.24,.21,.598,.928,1.124,1.081,.899][j];
    const z=[.18,.336,.45,.408,.241,-.145,-.415][j];
    return [5.072*x,3.27*y*f*(.879+.117*g)+(j===0?-.187:0),f*z*(1.727+.428*g)+.31*x*x];
  };
  for(let i=0;i<26;i++){
    for(let j=0;j<6;j++){
      const P=[ponto(i,j),ponto(i+1,j),ponto(i+1,j+1),ponto(i,j+1)];
      F.cor(['0f6f88','258b96','53c7d2','8eebf2','e6ffef','cef8fe'][j],.087,.343);
      F.quad(...P);F.quad(...P.reverse());
    }
    if(i%2===1)F.em(...ponto(i,5)).cor('cbf6ff',0,.418).bola(.367,.196+.119*cos(i),.267,5,3).sai();
  }
  const m=L.ancora(cen,F);
  m.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.76,depthWrite:false});
  m.renderOrder=2;m.castShadow=false;m.visible=false;m.name='Espuma da miragem';
  const R=new Forma(342);remo(R,.384,-.636,.03,.226,1.417);
  const pa=L.ancora(cen,R);pa.visible=false;pa.name='Remo do Barqueiro de Sal';
  const onda=cen.sinais.onda={m,pa,valor:0};
  cen.movimentos.push(t=>{
    const r=A.avanco||0;
    const u=suave((r-.326)/.331)*(1-suave((r-.722)/.264));
    onda.valor=u;
    m.visible=pa.visible=u>.008&&A.curso<cen.P.corr[0].sb;
    if(!m.visible)return;
    m.position.copy(d.m.position);m.position.y=cen.nivel;
    m.rotation.y=d.m.rotation.y;m.scale.set(.86+r*.311,u,u);
    m.material.opacity=.198+.588*u;
    pa.position.copy(m.position);pa.position.y+=4.909*(u-1);
    pa.rotation.set(.173,m.rotation.y,-.413+.537*cos(r*7.898),'YXZ');
  });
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
  K.cor(trilho[a],t);K.o=12+(a===2?7:2);
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      const A=m[b],B=m[b+1],C=n[b+1],D=n[b];
      const porBaixo=q=>[q[0],q[1]-.427,q[2]];
      F.cor('523536').quad(...[A,D,C,B].map(porBaixo));
    }
  }
  const ini=max(c.sa+.673,lado(sa,-w,1),lado(sa,w,1)),fim=min(c.sb-.673,lado(sb,-w,-1),lado(sb,w,-1));
  const n=max(2,round((fim-ini)/4.8));
  const pt=(x,u,h)=>{const [X,Z]=centro(c,u,x);return [X,cota(c,u)+h,Z];};
  for(const d of D){
    const b=faixas(w*d);
    for(let j=0;j<3;j++){
      const A=b[j],B=b[j+1],f=q=>[q[0],q[1]-.451,q[2]];
      const q=[A,B,f(B),f(A)];
      F.cor('402e36').quad(...(d>0?q:q.reverse()));
      pau(F,d>0?'7c4725':'724332',f(A),f(B),.114,4);
    }
    const r=(w+.127)*d,P=[b[0],[...b[3]]];
    for(let j=-1;j<=n;j++){
      const u=mist(ini,fim,max(0,j)/n),g=j<0?P[0]:pt(r,u,0),l=j===n?P[1]:pt(r,mist(ini,fim,(j+1)/n),0);
      const A=h=>[g[0],g[1]+h,g[2]],B=h=>[l[0],l[1]+h,l[2]];
      if(j>=0){
        F.em(g[0],g[1],g[2],0,t);
        estaca(F,0,0,cen.nivel-g[1],1.369,0,a===2?.271:.234);
        if((!j||j===n||j===round(n*.5))&&(a===2||i>0||!j)){
          if(a===2){
            bloco(F,lata,0,1.871,0,.168,1.227,.164);
            lume(F,0,2.709,0,.873,'82ffc6');
          }else lume(F,0,1.703,0,.857,a?'ffc781':'ffde77');
        }
        F.sai();
        if(d===1){
          const q=w+.455;
          pau(F,madeira,pt(-q,u,-.486),pt(q,u,-.486),.254,4);
          for(const e of D)pau(F,cepa,pt(r*e,u,max(-2.791,cen.nivel-g[1]-.142)),pt(r*.564*e,u,-.489),.161);
        }
      }
      const largo=hypot(l[0]-g[0],l[2]-g[2]);if(largo<.07)continue;
      if(a===2){
        for(const h of [.647,1.178])pau(F,h>1?cobre:lata,A(h),B(h),.092);
        for(let k=.5;k<largo-.2;k+=.735){
          const v=k/largo,x=mist(g[0],l[0],v),z=mist(g[2],l[2],v),y=mist(g[1],l[1],v);
          vigaEm(F,turquesa,x,y+.484,z,t,.099,.924,.198);
        }
      }else{
        L.cabo(F,A(1.186),B(1.186),min(.283,largo*.086),.073,a?'dac383':'e7ac52');
        L.cabo(F,A(.601),B(.601),min(.218,largo*.061),.043,linho);
        if(a===1)for(const v of [.18,.38,.58,.78]){
          const a1=A(-.183),b1=B(-.18);
          const X=mist(a1[0],b1[0],v),Y=mist(a1[1],b1[1],v),Z=mist(a1[2],b1[2],v);
          F.em(X,Y,Z,0,t);bloco(F,'deb765',0,.023,0,.23,.493,.176);F.sai();
        }
      }
    }
  }
  for(const o of [c.pa,c.pb])cen.cortina(o);
}
function vigaEm(F,cor,x,y,z,t,w,h,d){F.em(x,y,z,0,t);bloco(F,cor,0,0,0,w,h,d);F.sai();}
const salaDist=P=>hypot(P.inicio.x-P.salas[0].cx,P.inicio.z-P.salas[0].cz)+7.3;
const horas=[
 ['392b59','985879','f5b573','917779','ffcc87','ffeac8','d3bac5',3.286,1.03,.00467],
 ['161439','784366','be766c','95495c','ff6044','f8dec3','aab4d0',3.081,1.02,.00591],
 ['091137','2f5c87','8ac8c1','6689ae','b9ebff','d6ecff','b0a6cf',3.283,1.116,.00563]
];
const piso=['91634d','94835c','72989b'],trilho=['965d40','ba8749','8daaaa'];
function sala(cen,s,F,K){
  const a=cen.P.andar,u=cen.P.azhur.salas[s.id],pad=a===2?7:2;
  embasamento(cen,s,F);
  if(s.saida)pisoDaEscada(cen,s,K,pad,piso[a],'664339','9e7b56');
  else L.esplanada(cen,s,K,s.tipo==='arena'?'577781':piso[a],pad,'60443b',trilho[a],a===2?5:2);
  for(const v of u.pain){
    recorte(cen,s,F,v,()=>{
      F.em(v.x,v.y,v.z,0,v.t+PI);
      if(v.saida){
        const lim=v.w*.5;
        for(const [e,d] of [[-lim,v.saida.esq],[v.saida.dir,lim]])if(d-e>.14)cintaLateral(F,cen,(d+e)*.5,-.222,0,d-e,false);
      }else if(v.k)nicho(cen,s,v,F);
      else painel(cen,s,v,F);
      viveiro(cen,F,s,v);
      if(a!==2&&!v.k&&v.w>.662){
        const n=ceil(v.w/5.384),q=v.w/n;
        for(let j=0;j<n;j++){
          const x=(j+.5-n/2)*q;
          estaca(F,x,-.177,cen.nivel-v.y,-.217,0,.356);
          for(const d of D)pau(F,cepa,[x,-2.914,-.171],[x+d*q*.442,-.364,-.188],.164);
          if(a===1){
            F.em(x,-.657,-.331,0,0,PI*.5).cor(fibra).lofa([[-q*.484,.311],[q*.484,.311]],7);
            F.sai();
          }
        }
      }
      F.sai();
    });
  }
  mobilia(cen,s,F);
}
B.CENARIOS.x15=class Nehrasa extends B.CENARIOS.x15{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    this.lotes=P.azhur.lotes;
    this.fauna={};this.sinais={barcos:[],balizas:[],aguas:[]};this.cortes=P.salas.map(()=>[]);
    const a=P.andar,c=P.corr[0];
    this.nivel=min(...P.salas.map(s=>s.y))-(a===2?1.32:.887);
    this.k.cais=false;
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    const f=a===1?(P.azhur.fundeio.duplo.l/(P.azhur.fundeio.duplo.u+salaDist(P))):.251;
    this.tema={...this.tema};
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,tema:'lago',den,meioL:meio,baixoL:baixo,denL:den*.74,
      bruma:den,brumaL:den*.89,fh:.875,dir:[-c.dz*.94-c.dx*.11,1.047,c.dx*.94-c.dz*.11],
      lua:[c.dx+c.dz*f,a===1?.138:.17,c.dz-c.dx*f],tamLua:a===1?.11:.076,sol:a===0,corLua:luz,est:a?.871:.27,grade:{exp,sat:1.097}});
    if(a===2){
      const p=this.lotes[0],s=P.salas[p.id],c=P.corr[P.corr.length-1];
      const t=atan2(p.x-s.cx+c.dx*(s.R*.65+7),p.z-s.cz+c.dz*(s.R*.65+7));
      this.tema.lua=[sin(t),.204,cos(t)];this.tema.tamLua=.134;
    }
    this.k.luz=['ffd079','ffc68c','71dacf'][a];
    for(const p of P.luzes){p.f=[.694,.867,1.113][a];p.cor=[0xffb357,0xffad71,0x66ffdf][a];}
    for(const p of this.lotes){
      const [x,z]=ponto(p,p.t,p.d*.5-.769);
      P.luzes.push({x,z,y:p.y+4.142,sala:p.id,f:a===2?1.531:1.136,cor:[0xffb143,0xffb874,0x61ebff][a]});
    }
  }
  atualiza(dt,b){
    this.heroi=b?.her;this.batalha=b;
    super.atualiza(dt,b);
  }
  sala({s,F,K}){sala(this,s,F,K);}
  ponte(c,i){corredor(this,c,i);}
  fundo(){
    for(const q of this.salas)preparar(this,q);
    L.pisosDaCidade(this.salas,[2,5,7]);
    this.mar.position.y=this.nivel;
    lago(this);
    cidade(this);
    frota(this);
    habitantes(this);
  }
};
})(window.BT,window.THREE);
