// Sairajah • anéis de ofício e sinalização na caldeira do Khurzahir.
// A ordem de retirada e a seda junto ao tubo são adaptações da campanha.
// https://bonfiretales.com.br/mundo/regioes/sairajah/
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const carga=[
 ['alfandega','correio','carta','fonte','rodapá','reserva','despacho'],
 ['tubos','tecelagem','cordas','fonte','planador','tecidos','sinaleiro'],
 ['ancora','sino','sombra','fonte','orgao']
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
      const [x,z]=ponto(v,v.t,d*.5+.98),camera=tela(x,z);
      const lado=abs(camera);
      if(s.tipo!=='arena')return 5.1*larg-6.77*abs(lado-.422)+1.4*a-2.8*max(0,.68-larg)-16*max(0,lado-.488);
      return 4.19*a+4.31*larg-.42*max(0,w*.46-v.livre)-1.75*abs(lado-.243);
    }
    const W=w+1.01,perto=P.corr.filter(c=>c.a===s.id||c.b===s.id);
    // O recinto inteiro, com as paredes, precisa ficar de um mesmo lado
    // de cada via. Deslocar a bancada antes de trocar de parede.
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
    Object.assign(v,{k,lote:p});P.aneis.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  const a=P.andar;
  if(!s.id&&a===0)loja('veleiro',13.612,6.714,rumo+.75);
  if(!s.id&&a===1)loja('seda',11.419,6.472,rumo-.741);
  if(s.tipo==='arena')loja('seda',11.419,6.472,rumo-.446);
  // O serviço fica na frente oposta ao ingresso, junto à respectiva carga.
  const obra=carga[P.andar][s.id],eixo=!s.id?rumo+(P.andar===1?1:-1)*.96:
    s.tipo==='guarnicao'?rumo-.56:s.id===1?rumo+1.14:fundo+1.27;
  if(s.saida){
    for(const v of pain){
      const base=(s.saida.x-v.x)*s.fz-(s.saida.z-v.z)*s.fx,dt=cos(v.t-fundo);
      if(dt<.155||abs(base)>dt*v.w*.5+3.24)continue;
      v.saida={esq:lim((-2.68-base)/dt,-v.w*.5,v.w*.5),dir:lim((2.68-base)/dt,-v.w*.5,v.w*.5)};
    }
  }
  // Uma frente de ofício e edifícios auxiliares só nas direções livres.
  // A sombra nunca fecha a vista longitudinal para o feixe central.
  const reserva=pain.find(v=>v.k)?.lote, predios=[];
  function vaga(v,profundidade,largura){
    if(v.k||v.saida||v.obra||v.casa||v.w<largura+.25)return false;
    const r=profundidade*.5;
    const [x,z]=ponto(v,v.t,r);
    const R=hypot(r,largura*.5);
    for(const p of predios)if(metros(p,{x,z})<p.r+R+.19)return false;
    const ret=[[-1,0],[1,0],[1,1],[-1,1]].map(([m,l])=>ponto(v,v.t,l?profundidade+.34:.18,m*largura*.5));
    if(P.formas.some(f=>f.pl.reduce((r,c)=>geo.corta(r,-c.nx,-c.nz,-c.d),ret).length>2))return false;
    if(reserva)for(const [x,z] of ret){
      if(abs((x-reserva.x)*cos(reserva.t)-(z-reserva.z)*sin(reserva.t))<reserva.w*.5+1.369&&
        abs((x-reserva.x)*sin(reserva.t)+(z-reserva.z)*cos(reserva.t))<reserva.d*.5+1.48+reserva.recuo)return false;
    }
    predios.push({x,z,r:R});
    return true;
  }
  const preferida=(e,v)=>cos(e-v.rumo)+.13*min(v.w,9)-2.81*max(0,cos(v.rumo-rumo)-.892);
  const por=e=>pain.slice().sort((a,b)=>preferida(e,b)-preferida(e,a));
  const frente=por(eixo).find(v=>v.w>5.14&&vaga(v,6.45,min(8.72,v.w-.25)));
  if(frente)frente.obra=obra;
  const lados=a===2?(s.id===4?[1.334,-1.65]:[-1.77]):[1.04,-1.19,2.241, -2.612];
  for(const [i,theta] of lados.entries()){
    const op=por(rumo+theta).find(v=>{
      if(v.w<5.021||abs(cos(v.rumo-rumo))>.918)return false;
      return vaga(v,6.641,min(11.09,v.w-.251));
    });
    if(op)op.casa={andar:a,funcao:i+s.id*2,tom:i%2};
  }
  return {pain,frente,eixo,obra};
}
// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P){
  // Plantas, postos e fontes já possuem as suas áreas reservadas.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const aneis=P.aneis={lotes:[],salas:[]};
  for(const s of P.salas){
    const h=setores(P,s);aneis.salas.push(h);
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
    const assentar=(p,r,t,grupo)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const ajuste of [0,1,2,3]){
       for(const g of (vivo?[.72,.28,1.81,3.21]:[.34,.769,1.81,3.38,4.5])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo,ajuste);if(q)break;
        }
        if(q)break;
      }
        if(q)break;
      }
      // Um viveiro grande pode caber entre dois pontos da busca inicial.
      // Só nessa situação, procurar com passo menor e as folgas completas.
      if(!q&&p.t==='lago'){
        for(let g=1;!q&&g<=4.5;g+=.125){
          for(let i=0;!q&&i<720;i++)q=opcoes(p,escala,t+i*TAU/720,g,vivo);
        }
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
      const j=i%3,r=floor(i/3),a=ang+[0,1.7,-2.23][r];
      assentar(p,p.r,a+[0,1.45,-1.56][j]/s.R,h.obra);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries())assentar(p,p.t==='arvore'?.5:p.r,
      ang+[.33,1.6,-2.39][floor(i/3)%3]+(i%3)*.088,h.obra);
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


const marfim="ffe7c0",turquesa="167787",tijolo="a94e2f",azul="253966",arcada="b56436";
const cal=['cd8246','e4a458','f3cb84','ae5940','d7763f','ebc17e'];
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
function cupula(F,x,y,z,r,h,cor,n=12){
  F.em(x,y,z);
  F.cor('a95532').lofa([[-.291,1.03*r],[.226,1.033*r],[.286,.99*r]],n);
  F.cor(cor,.18).lofa([[.217,.98*r],[.28*h,.983*r],[.61*h,.828*r],[.79*h,.532*r],[h,.06*r]],n);
  F.cor('e39b3d',.56,.14).lofa([[h*.97,.18*r],[h+.43,.081*r],[h+r*.376,.015]],6);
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
function janelaDistante(F,x,y,z,w,h,tipo,tom){
  const a=w*.5,b=h*.4;
  F.em(x,y,z+.072).cor(tipo?'4d3032':'673e39');
  F.chapa([[-a,-b],[a,-b],[a,b*.61],[0,b*1.53],[-a,b*.61]],.165);
  bloco(F,tipo?'7c392d':tom,0,-b,.082,w+.219,.17,.314);
  F.sai();
}
const melaço='874934',vidro='187e77';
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
function escudo(F,x,y,z,k,tom='14636c'){
  F.em(x,y,z,0,0,0,k);
  const L=[[-.754,.954],[.754,.954],[.643,-.31],[0,-1.01],[-.643,-.31]];
  F.cor('d6985b',.47).chapa(L,.143);
  F.em(0,.04,.094).cor(tom).chapa(L.map(([x,y])=>[.83*x,.846*y]),.093);
  F.cor('d8ae6d').chapa([[-.076,.689],[.076,.689],[.072,-.611],[0,-.774],[-.073,-.611]],.157);
  bloco(F,linho,0,.189,.109,.74,.121,.087);F.sai().sai();
}
function lança(F,x,y,z,h,cor='bec4ba'){
  pau(F,melaço,[x,y,z],[x,y+h,z],.076,6);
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
function sarilho(F,w,k){
  const l=min(1.637,w*.373);
  for(const d of D){
    bloco(F,madeira,d*l,1.76,0,.278,3.551,.371);
    pau(F,'995237',[d*l,2.17,.05],[d*l,0,.816],.142,4);
    bloco(F,'a96e3b',d*l,.143,.181,.396,.321,1.459);
  }
  pau(F,madeira,[-l-.236,2.88,0],[l+.478,2.88,0],.122,8);
  F.em(0,2.88,0,0,0,PI*.5);
  for(const d of D)F.em(0,d*(l-.39),0).cor('ab6a3c').lofa([[-.096,.644],[.096,.644]],10).sai();
  F.cor('dc9b52').lofa([[-l+.43,.452],[l-.43,.452]],12);
  F.cor('714429').curva(Array.from({length:45},(_,i)=>[.453*sin(i*TAU*.17),(l-.47)*(1-2*i/44),.454*cos(i*TAU*.17)]),.036,4);
  F.sai();
  bloco(F,aco,l+.409,2.61,0,.114,.705,.141);
  pau(F,'bb6e35',[l+.391,2.334,0],[l+.694,2.334,0],.105);
  if(k==='roda')caixa(F,-.287,0,.217,.836);
  else if(k==='sarilho')tonel(F,-.189,0,-.342,.79);
}
function lume(F,x,y,z,s=1,c=luz){
  F.em(x,y,z,0,0,0,s);
  F.cor(aco,.26).lofa([[-.45,.12],[-.37,.29],[-.24,.26]],6);
  F.cor(c,0,2.36).lofa([[-.245,.21],[.24,.27]],6);
  F.cor(aco,.25).lofa([[.236,.348],[.318,.35],[.482,.112],[.62,.058]],6);
  for(const v of D)pau(F,madeira,[v*.184,-.279,.085],[v*.242,.27,.094],.031,4);
  F.sai();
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
      K.cor(i%2?'957059':'a27d62').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(base).quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
    }
    antes=h;A=B;
  }
  cen.poligono(K,p.f,antes,superior,1);
}
// Cada praça nasce numa nervura escavada na face interna da caldeira.
function fundacao(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.007);
  for(const [x,y,cor] of [[.125,-.102,'efbc71'],[.198,-.586,'a35233'],[.073,-.767,'733535'],
    [-.38,-1.18,'e4a65f'],[-.61,-3.66,'b87454'],[-.35,-3.84,'e7bb82'],
    [-.49,-4.64,'75423a'],[a===2?-2.45:-1.051,-7.23,'b97455'],
    [a===2?-2.81:-1.239,-14.23,'9a554c'],[-.94,-15.17,'603245'],
    [3.06,-29.8,'914039'],[7.63,-32.23,'b45138'],[9.42,-58.72,'833348'],[13.65,-86.49,'623047']]){
    const l=ring(x,y);
    for(let j=0;j<l.length;j++){
      const i=(j+1)%l.length;
      F.cor(cor).quad(r[j],r[i],l[i],l[j]);F.quad(l[j],l[i],r[i],r[j]);
    }
    r=l;
  }
}
function material(cen,q){
  const a=cen.P.andar,m=q.piso,before=m.onBeforeCompile;
  const objeto=q.solido,pre=objeto.onBeforeCompile;
  const g=q.m.geometry,h=new Float32Array(g.attributes.position.count*3);
  for(const {ini,fim,v} of cen.cortes[q.s.id]){
    const x=sin(v.t),z=cos(v.t),v0=[x,z,x*v.x+z*v.z];
    for(let i=ini;i<fim;i++)h.set(v0,i*3);
  }
  g.setAttribute('varanda',new T.BufferAttribute(h,3));
  objeto.customProgramCacheKey=()=>'coroa-sairajah';
  objeto.onBeforeCompile=function(s){
    pre.call(this,s);
    s.vertexShader='attribute vec3 varanda;varying vec3 vLimite;\n'+s.vertexShader.replace('vAux=aux;', 'vLimite=varanda;vAux=aux;');
    s.fragmentShader='varying vec3 vLimite;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 nF=vLimite.xy;
      if(dot(nF,nF)>.75&&uFoco.w>0.&&dot(nF,uFoco.xz)<vLimite.z+.45&&dot(nF,cameraPosition.xz)>vLimite.z-.26&&distance(vW.xz,uFoco.xz)<21.)discard;
    `);
  };
  m.customProgramCacheKey=()=>'anemometro-'+a;
  m.onBeforeCompile=function(s){
    before.call(this,s);
    s.uniforms.uRaio={value:q.s.R};
    if(a===0&&!q.s.id){
      // Os trilhos chegam à praça pelo eixo da ponte. A marca em U é
      // tangente aos dois ramais e termina no carro de transbordo lateral.
      const P=cen.P,c=P.corr[0],v=P.aneis.salas[0].pain.find(v=>v.k==='veleiro');
      const x=sin(v.rumo),z=cos(v.rumo),d=lim(c.dx*x+c.dz*z,-.99,.995);
      const L=min(c.sa,hypot(v.x-q.s.cx,v.z-q.s.cz)),m=L*.718;
      s.uniforms.urVia={value:new T.Vector4(c.dx,c.dz,x,z)};
      s.uniforms.urArco={value:new T.Vector4((x+c.dx)*m/(1+d),(z+c.dz)*m/(1+d),m,m*sqrt((1-d)/(1+d)))};
      s.fragmentShader='#define MANOBRA\nuniform vec4 urVia,urArco;\n'+s.fragmentShader;
    }
    s.fragmentShader='#define ANDAR '+a+'\n'+'uniform float uRaio;\n'+s.fragmentShader;
    // O embutido no pavimento nunca recebe a emissão usada nos sinais de dano.
    s.fragmentShader=s.fragmentShader.replace('float ve=abs(n2',`
      vec2 ps=vW.xz-uCentro.xy;
      float a=atan(ps.x,ps.y),raio=length(ps);
      if(!ponte){
        float r=raio/uRaio;
        float ang=abs(cos(6.*a));
        float aro=abs(r-.652);
        float T=1.-smoothstep(.001,.008,abs(aro-.036));
        float gema=1.-smoothstep(.003,.008,aro+.099*ang-.029);
        float estrela=1.-smoothstep(.003,.009,abs(r-.586)+.11*abs(cos(3.*a))-.077);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.093,.211,.207),gema*.73);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.361,.148),.53*max(estrela,T));
        #ifdef MANOBRA
          vec2 u=urVia.xy,v=urVia.zw;
          vec2 linha=vec2(dot(ps,u),dot(ps,v));
          float du=length(ps-u*max(linha.x,urArco.z));
          float dv=length(ps-v*max(linha.y,urArco.z));
          float lado=abs(length(ps-urArco.xy)-urArco.w);
          float curva=max(linha.x,linha.y)>urArco.z?min(du,dv):lado;
          float marcas=abs(curva-1.338);
          float faixa=smoothstep(.4,1.74,urArco.w)*smoothstep(.15,.95,gr)*.28+.63;
          float aaro=1.-smoothstep(.011,.039+fw,abs(marcas-.192));
          float sola=1.-smoothstep(.13,.171+fw,marcas);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.056,.032)+.097*gr,faixa*sola);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.587,.348,.162),aaro*.85);
        #endif
      }else{
        vec2 UV=Rq*(vW.xz-vAux.zw);
        float grao=n2(UV*vec2(6.4,1.09)+.49*n2(UV*.91));
        diffuseColor.rgb*=.92+.151*grao;
        float x=abs(UV.x),z=UV.y,aa=clamp(fwidth(x),.013,.08);
        float nx=abs(x-1.338);
        // A rugosidade e a cor do piso recebem marcas específicas de uso.
        #if ANDAR == 0
          float roda=1.-smoothstep(.12-aa,.17+aa,nx);
          float aro=1.-smoothstep(.015,.02+aa,abs(nx-.178));
          float freio=1.-smoothstep(.03,.056,abs(fract(z*.498)-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.079,.039,.022)+grao*.035,roda*.87);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.621,.351,.176),aro*.954);
          diffuseColor.rgb*=1.-roda*freio*.54;
        #elif ANDAR == 1
          float padrao=abs(fract(z*.844-abs(x-2.11))-.5);
          float faixa=1.-smoothstep(.229,.249+aa,abs(x-2.11));
          vec3 fio=mix(vec3(.049,.117,.132),vec3(.638,.49,.283),1.-smoothstep(.051,.084+aa,padrao));
          diffuseColor.rgb=mix(diffuseColor.rgb,fio,faixa*.81);
        #else
          float rasgo=max(abs(x-2.389)-.227,abs(fract(z*.613)-.5)-.441);
          float aro=abs(x-2.157);
          float tampa=1.-smoothstep(.018,.026+aa,abs(fract(z*2.452)-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.034,.052,.070),vec3(.392,.228,.125),tampa),1.-smoothstep(-.02,.02+aa,rasgo));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.214,.093),1.-smoothstep(.029,.04+aa,aro));
        #endif
      }
      float ve=abs(n2`);
    s.fragmentShader=s.fragmentShader.replace('float musgo=','poca*=.084; float musgo=').replace('mix(.34,.5,gr)','mix(.52,.7,gr)');
  };
}

function guarda(F,w,altura,cor,a,marco=false){
  const W=w*.5;
  if(w<.1)return;
  bloco(F,cor,0,.168,-.179,w-.019,.442,.425);
  if(a===0){
    bloco(F,cor,0,.452,-.179,w-.016,.648,.396);
    bloco(F,'efbc83',0,.827,-.179,w-.029,.191,.497);
  }else{
    bloco(F,madeira,0,.669,-.19,w-.031,.106,.146);
    bloco(F,aurum,0,1.057,-.191,w-.028,.134,.192);
  }
  if(w<1.236)return;
  const n=max(1,round(w/(a?2.621:3.479)));
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.389);
    if(a||marco){
      bloco(F,a===2?aco:cor,x,.537,-.187,.168,1.086,.207);
      bloqueio(F,safira,x,.613,-.071,.151,.317);
    }else{
      bloco(F,'964735',x,.544,-.179,.361,1.081,.531);
      bloco(F,safira,x,1.079,-.186,.396,.128,.577);
      bloco(F,aurum,x,1.206,-.182,.314,.156,.477);
    }
  }
}
function borda(cen,s,F,v){
  const a=cen.P.andar,w=v.w;
  if(!v.saida)guarda(F,w,1.07,a?'74413d':'cc7040',a);
  else{
    // A rotação de meia volta já orienta o eixo local do parapeito.
    for(const [x0,x1] of [[-w*.5,v.saida.esq],[v.saida.dir,w*.5]]){
      F.em((x0+x1)*.5,0,0);guarda(F,x1-x0,.921,'b7714d',a);F.sai();
    }
  }
  if(w<3.229)return;
  const l=w*.316;
  for(const e of D){
    bloco(F,marfim,l*e,-2.036,-.292,.314,2.94,.291);
    bloco(F,a===2?turquesa:'b15f2d',l*e,-1.064,-.378,.746,.315,.444);
  }
  if(w>5&&a!==2){
    for(let j=-1;j<2;j++)bloqueio(F,'4e3032',j*w*.214,-2.324,-.106,w*.117,2.108);
  }
}
function torreta(F,w,h,cor){
  const l=w*.5;
  bloqueio(F,'562839',0,h*.412,.031,w*.412,h*.65);
  bloqueio(F,'a35036',0,h*.366,.052,w*.313,h*.569);
  bloqueio(F,'4f3435',0,h*.342,.071,w*.277,h*.528);
  bloqueio(F,'81442d',0,h*.312,.083,w*.223,h*.482);
  bloco(F,cor,0,h*.5-.789,-l,w,h+1.56,w);
  bloco(F,marfim,0,h-.652,-l,w+.253,.215,w+.255);
  bloco(F,safira,0,h-.322,-l,w+.482,.324,w+.484);
  F.em(0,h,-l).cor('1e4167').lofa([[-.228,l*1.134],[.479,l*.998],[l*1.495,.279],[l*1.686,.117]],8);
  F.cor(aurum,.45,.177).lofa([[l*1.56,.124],[l*1.942,.165],[l*2.32,.018]],7);F.sai();
  for(const d of D){
    bloco(F,'db954e',d*w*.367,h*.421,.094,.366,h*.68,.223);
    F.em(d*l,h*.745,-l,0,d*PI*.5);
    for(const m of D)bloco(F,'403447',m*w*.154,.016,0,w*.209,h*.239,.062);F.sai();
  }
}
function passagemBaixa(cen,s,F){
  const a=cen.P.andar, {x,z}=s.saida,y=cen.P.altura(x,z)-.087;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    bloco(F,'b05c40',2.879*d,2.447,0,.894,4.992,1.12);
    bloco(F,marfim,2.853*d,2.362,.532,.337,4.86,.21);
    for(const y of [.35,4.712]){
      bloco(F,safira,2.879*d,y,0,1.086,.319,1.266);
      bloco(F,aurum,2.879*d,y+.199,0,1.163,.167,1.341);
    }
    bloco(F,aco,d*2.89,3.746,.919,.212,.142,1.023);
    lume(F,d*2.89,3.146,1.295,.988);
  }
  ferradura(F,0,4.839,0,2.439,2.087,.604,safira,marfim,16,1.054);
  F.em(0,7.294,.461,0,0,PI/4).cor(aurum).caixa(1.284,1.284,.433);
  F.cor(turquesa).caixa(1.043,1.043,.464);F.sai();
  F.sai();
  saida(cen,s);
}
function transbordo(F,v,e,d){
  // Dois braços do guincho deslizam até o chassi. No solo, entre as
  // marcas da manobra e as calhas retas, só a boca do trilho se abre.
  const boca=min(v.w*.5-.221,1.338/max(.61,cos(v.rumo-v.t)));
  for(const lado of D){
    const x=e+lado*1.338,entrada=boca*lado;
    const a=[x,-.147,-d],b=[entrada,-.147,-.012];
    for(const m of [-1,1]){
      const beira=m*.211;
      pau(F,aurum,[a[0]+beira,.015,a[2]],[b[0]+beira,.015,b[2]],.034,6);
    }
    pau(F,madeira,a,b,.186,6);
    bloco(F,'442b2a',x,-.051,-d-2.886,.487,.168,5.811);
    for(let i=0;i<=4;i++){
      const h=-.134-.017*(i%2);
      F.em(x,h+.106,-d-.176-i*1.323,0,0,PI*.5).cor('b4642d',.31).lofa([[-.387,.091],[.387,.091]],7).sai();
    }
    for(const j of D){
      const y=d+3.357+1.387*j;
      if(lado===1)bloco(F,'56373a',e,-.071,-y,9.061,.219,1.103);
      bloco(F,cobre,e+4.572*lado,.016,-y,.217,.211,1.167);
    }
  }
}
function terraco(cen,s,F,v){
  const p=v.lote,d=p.recuo,b=v.w*.5,w=p.w*.5+.505,q=d+p.d+.34,e=p.desvio;
  const cantos=[[-b,0],[e-w,-d],[e-w,-q],[e+w,-q],[e+w,-d],[b,0]];
  F.cor('b1734e');
  F.quad([-b,0,0],[b,0,0],[e+w,0,-d],[e-w,0,-d]);
  F.quad([e-w,0,-d],[e+w,0,-d],[e+w,0,-q],[e-w,0,-q]);
  // O forro se encaixa nas longarinas. Reutiliza a planta do tampo
  // com a normal para baixo e cor fixa, sem mudar o sorteio da sala.
  F.cor('79483c');
  const base=cantos.map(([x,z])=>[x,-.49,z]);
  F.fv=1;
  for(const [a,b,c] of [[0,1,4],[0,4,5],[1,2,3],[1,3,4]])F.tri(base[a],base[b],base[c]);
  F.fv=null;
  for(let i=0;i<5;i++){
    const [x,z]=cantos[i],[u,a]=cantos[i+1],l=hypot(u-x,a-z);
    F.em((x+u)*.5,0,(z+a)*.5,0,atan2(z-a,u-x));
    bloco(F,'8e4943',0,-.653,0,l,1.291,.557);
    bloco(F,palha,0,-.184,0,l-.022,.216,.653);
    if(i===2)guarda(F,l,.97,'b45f39',2,true);
    F.sai();
  }
  for(const d0 of D){
    pau(F,madeira,[(e+w*d0)*.742,-.729,-q+.26],[b*d0*.632,-6.438,cen.P.andar===2?2.458:1.224],.262,6);
    pau(F,aco,[e+d0*w*.716,-.477,-q+.392],[d0*b*.759,-.477,0],.259,6);
  }
  if(p.k==='veleiro')transbordo(F,v,e,d);
  F.em(e,0,-d-p.d*.5);B.MARCOS.sairajah?.(cen,F,p);
  if(p.k==='seda')bandeira(cen,F,p);
  F.sai();
}
function fachada(cen,s,F,v){
  const {andar:a,funcao:k}=v.casa,w=min(10.412,v.w-.87),h=(a===2?9.226:6.671)+3.079*sin(k*1.54+.61)**2;
  const fundo=4.584,cor=['c47744','d18759','dbac69','d28258','c67638','d8ac8d'][k%6];
  // A oficina ocupa uma varanda assentada em mísulas de cantaria.
  bloco(F,'8f4c41',0,-.434,-2.904,w+.112,.794,6.092);
  bloco(F,'efbc78',0,-.69,-3.021,w+.325,.253,6.17);
  for(const d of D){
    // As duas paredes do contraforte acompanham o degrau em diagonal.
    F.em(d*min(w*.413,s.R*.231),0,0,0,PI*.5);
    F.cor('b26143').chapa([[4.553,-.613],[.46,-7.961],[a===2?-3.212:-2.42,-8.823],[-.896,-.439]],.679);
    F.sai();
    pau(F,'885143',[d*w*.421,-.47,-5.64],[d*s.R*.098,-7.169,2.62],.428,6);
  }
  F.em(0,0,-1.839);
  const H=h+.48;
  bloco(F,cor,0,h*.5-.164,-fundo*.5,w,h+.332,fundo);
  const n=w>8.35?3:2;
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5);
    F.em(x,0,.022);
    bloqueio(F,aco,0,1.739,.068,1.781,3.552);
    bloqueio(F,k%3===1?turquesa:'6d3931',0,1.59,.074,1.542,3.179);
    ferradura(F,0,2.766,.131,.873,1.082,.194,marfim,'e0a662',6,.243);
    for(const v of D)bloco(F,'f0b174',v*.978,1.355,.091,.176,2.843,.193);
    bloco(F,cobre,0,1.142,.113,1.551,.086,.117);
    F.sai();
  }
  const m=max(1,floor(w/2.065));
  for(let j=0;j<m;j++)muxarabi(F,(j+.5-.5*m)*w/m,h-1.323,.051,1.283,1.512,k%2===1,'913635');
  bloco(F,'77413c',0,h-.248,-fundo*.5,w+.274,.133,fundo+.297);
  bloco(F,marfim,0,h+.059,-fundo*.5,w+.42,.321,fundo+.517);
  const t=k%4;
  if(!t||a===2) {
    const r=min(1.92,.315*w);
    cupula(F,-.062*w,h+.279,-2.224,r,2.767,a===2?safira:'276377');
  }else if(t===2){
    const x=w*.166;
    bloco(F,cor,x,h+1.934,-1.816,3.181,4.01,3.165);
    for(let j=-1;j<2;j++)bloco(F,aco,x+j*.734,h+2.103,-.207,.471,2.103,.121);
    bloco(F,safira,x,h+4.017,-1.816,3.55,.384,3.661);
    bloco(F,aurum,x,h+4.337,-1.816,3.78,.285,3.793);
  }else{
    for(let j=0;j<m;j++)bloco(F,cor,(j+.5-.5*m)*w/m,h+.585,-.301,w/m*.67,.891,.68);
  }
  for(const d of D){
    F.em(w*d*.5,0,-fundo*.48,0,d*PI/2);
    muxarabi(F,0,2.828,.009,1.452,2.137,true,linho);
    bloqueio(F,k%2===0?safira:'ab4c33',0,h-1.351,.066,1.199,1.648);
    F.sai();
  }
  F.em(0,0,-fundo,0,PI);
  for(let i=0;i<n;i++)muxarabi(F,(i+.5-n*.5)*w/n,h*.659,.093,1.413,2.43,k%2===0,'9c5037');
  bloco(F,'9f6538',0,h*.337,.083,w-.247,.192,.201);
  F.sai();
  if(t===1||t===2)pano(F,w,4.379,.019,1.729,k%2===1?'187176':'b84525',marfim);
  else{
    bloco(F,madeira,0,4.241,.311,w+.091,.227,.703);
    for(const d of D){
      bloco(F,aco,d*(w*.421),4.171,.761,.113,.143,1.226);
      lume(F,d*(w*.421),3.517,1.172,1.043);
    }
  }
  F.sai();
  guarda(F,v.w,1.112,a?'7d3b36':'b86742',1,true);
}

// Um equipamento de serviço por destino. O pano de autorização exibe
// duas faixas na alfândega. No órgão a bandeira vermelha é de retirada.
function sineta(F,k){
  F.cor('c17432',.441).lofa([[-.487,.514],[-.365,.396],[.279,.304],[.472,.139],[.623,.062]],10);
  F.cor(linho,.211).lofa([[-.503,.534],[-.416,.519]],10);
  F.em(0,-.558).cor(aco,.426).bola(.162,.17,.146,6,3).sai();
}
function regua(F,y,w){
  bloco(F,madeira,0,y,0,w,3.313,.285);
  bloco(F,safira,0,y,.14,w-.322,2.973,.15);
  for(let j=0;j<4;j++){
    const u=w*.306,h=y+j*.634-.94;
    bloco(F,linho,-u*.31,h,.243,u,.094,.09);
    bloco(F,aurum,u,h,.24,.268,.106,.085);
    F.em(-u*1.133,h,.246,0,0,PI*.25).cor([aurum,'ac2634',gelo,'19a6c2'][j]).caixa(.313,.313,.139);F.sai();
  }
}
function corneta(F,x,y,z,h,r){
  F.em(x,y,z).cor('c37834',.39).lofa([[0,r],[.821*h,.933*r],[.922*h,.977*r],[h,1.293*r],[h,.831*r],[.911*h,.726*r]],10,{t1:0});
  F.cor('4c2429').lofa([[.878*h,r*.802],[.892*h,r*.793]],9);
  for(const f of [.126,.73])F.cor(safira,.528).lofa([[h*f,1.071*r],[h*f+.164,1.093*r]],10);
  F.sai();
}
function canhao(F,w){
  const k=min((w-.636)/6.371,.975);
  F.em(0,0,0,0,.093,0,k);
  for(const e of D){
    bloco(F,'714435',0,.462,e*.879,5.913,.278,.222);
    F.em(.193,1.057,e*1.191,PI*.5).cor(madeira).lofa([[-.136,1.049],[.149,1.049]],13);
    F.cor(aco).lofa([[-.09,1.072],[.103,1.072]],13);
    F.cor(cobre,.352).lofa([[-.416,.285],[.413,.285]],8);
    for(let j=0;j<6;j++){
      const t=j*PI/6;
      pau(F,'ae7642',[sin(t)*.907,e*.155,cos(t)*.907],[-sin(t)*.907,e*.155,-cos(t)*.907],.067,4);
    }
    F.sai();
  }
  bloco(F,'6c443b',.476,.89,0,3.282,.826,1.971);
  F.em(.154,1.779,0,0,0,-1.359);
  F.cor('303946',.491).lofa([[-2.251,.079],[-1.916,.931],[-1.344,.849],[2.43,.533],[2.636,.584],[2.636,.39],[1.934,.39]],12);
  for(const [y,r] of [[-1.673,.943],[-.551,.878],[1.852,.644]])F.cor(cobre,.473).lofa([[y-.111,r],[y+.109,r]],12);
  F.cor('18223a').lofa([[2.043,.448],[2.084,.436]],12);
  F.sai();
  for(const e of D)F.em(-1.361,1.876,e*.723,PI*.5).cor('bd7e33',.428).lofa([[-.278,.194],[.273,.194]],8).sai();
  F.sai();
}
function oficina(cen,s,F,v){
  const a=cen.P.andar,w=min(8.571,v.w-.331),k=v.obra;
  if(v.w>w+.171)for(const d of D){
    F.em(d*(v.w+w)*.25,0,0);guarda(F,(v.w-w)*.5,.919,'b56444',a);F.sai();
  }
  bloco(F,'a46741',0,-.477,-2.887,w,.954,5.774);
  for(const d of D)pau(F,madeira,[d*w*.366,-.575,-5.45],[d*w*.366,-5.61,1.458],.286,6);
  F.em(0,0,-2.465);
  if(k==='alfandega'||k==='sinaleiro'){
    torreta(F,min(5.675,w-.842),7.731,'c97849');
    F.em(-w*.267,2.077,.467,0,.127);
    regua(F,0,2.47);
    bloco(F,madeira,0,-1.772,0,.151,.654,.312);F.sai();
    bloco(F,cobre,0,5.467,.842,3.731,.184,1.926);
    for(const d of D){F.em(d*1.061,4.812,1.472);sineta(F);F.sai();}
    mastro(cen,F,w*.415,1.316,k==='alfandega'?'327d72':'315498',9.121);
  }else if(k==='rodapá'){
    canhao(F,w);
    mastro(cen,F,-w*.419,-2.035,'9a3854',5.836);
  }else if(k==='cordas'||k==='ancora'||k==='sombra'){
    F.em(0,0,.345);sarilho(F,w,'cabo');F.sai();
    for(const d of D){
      const x=d*(w*.5-.473);
      bloco(F,'904832',x,2.61,-1.091,.37,5.266,.526);
      pau(F,madeira,[x,4.561,-1.01],[x,.036,1.636],.162,6);
      bloco(F,marfim,x,4.571,-.876,.56,1.127,.817);
      L.cabo(F,[x,4.813,-.622],[d*1.344,2.866,.361],.184,.064,aurum);
    }
    bloco(F,aco,0,5.061,-1.133,w-.494,.341,.483);
    if(k==='sombra')for(let i=0;i<3;i++){
      F.em(i*1.067-1.061,4.347,-1.191);sineta(F);F.sai();
    }
  }else if(k==='planador'||k==='correio'){
    const e=(w-.422)/8;
    F.em(0,2.605,-.224,-.53,0,.053,e);
    for(const d of D){
      const p=[[0,0,2.85],[d*3.91,.26,-1.67],[d*.647,0,-.481],[0,0,-1.728]];
      for(const [a,b,c] of [[0,1,2],[0,2,3]]){
        F.cor(a===0&&b===1?'f3dbab':safira);F.tri(p[a],p[b],p[c]);F.tri(p[c],p[b],p[a]);
      }
      pau(F,cobre,p[0],p[1],.081);
      pau(F,cobre,p[1],p[2],.077);
      pau(F,linho,[0,-1.611,0],p[1],.034);
    }
    pau(F,madeira,[0,0,2.911],[0,0,-1.78],.121);
    pau(F,aco,[0,0,0],[0,-1.686,0],.112);F.sai();
    bloco(F,madeira,0,1.31,-.224,.183,2.626,.266);
    bloco(F,cobre,0,.232,-.224,1.466,.467,1.268);
  }else if(k==='tubos'||k==='sino'){
    for(let j=0;j<5;j++)corneta(F,(j-2)*w*.17,0,-.396,6.749-.772*abs(j-2),.338);
    for(const v of D){
      bloco(F,'763535',v*w*.403,2.739,-.395,.288,5.572,.459);
      F.em(v*w*.333,3.166,.639);sineta(F);F.sai();
    }
    bloco(F,madeira,0,3.818,.426,w-.313,.273,1.238);
    bloco(F,safira,0,3.844,-.515,w-.389,.451,.352);
  }else{
    const cor=a?'195476':'b64229';
    bloco(F,'d59058',0,1.987,-2.14,w-.14,4.071,.411);
    pano(F,w,4.153,-1.935,4.137,cor,linho);
    for(const d of D)bloco(F,madeira,d*(w*.5-.174),1.781,2.011,.186,3.694,.193);
    mesa(F,w-.719,1.067,.879,1.388,madeira);
    if(k==='carta'||k==='despacho'){
      F.em(0,2.164,-1.791);regua(F,0,w*.676);F.sai();
      ordem(F,-.689,1.071,.736,.196);
      ordem(F,.426,1.071,1.11,-.279,.791);
      F.em(.937,1.556,.521).cor(safira).lofa([[-.495,.238],[.006,.211]],7).sai();
      mastro(cen,F,w*.405,-1.162,'af3530',7.061);
    }else if(k==='tecelagem'||k==='tecidos'){
      for(const d of D)bloco(F,cobre,d*1.718,1.933,-.318,.153,3.883,.319);
      for(const u of [.911,3.263])bloco(F,madeira,0,u,-.316,3.8,.177,.374);
      for(let j=-7;j<=7;j++)bloco(F,j%2?'df9e63':'fff4d8',j*.216,2.171,-.311,.046,2.128,.036);
      for(let i=0;i<4;i++)F.em((i-1.5)*.838,1.401,.867,PI*.5).cor([safira,linho,turquesa,'a3312d'][i]).lofa([[-.614,.337],[.621,.337]],9).sai();
    }else if(k==='fonte'){
      for(const d of D)anfora(F,d*.86,1.071,.739,.843,d>0?'a95736':'1f6773');
    }else{
      caixa(F,-.847,1.064,.691,.788);
      saco(F,.512,1.071,.617,.889);saco(F,1.364,1.071,.923,.594,marfim);
    }
  }
  F.sai();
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
    if(p.t==='lago')baciaDeVento(F,p.r);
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
            F.cor('bf7743').lofa([[-.136,.664],[.778,.706],[.904,.617]],7);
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



// O anel externo marca no chão o raio real da cisterna. A rosa dos
// ventos em faiança acompanha as oito direções nas calhas do anel médio.
function baciaDeVento(F,r){
  if(r<=2.271)return;
  const n=24;
  F.cor('774235').lofa([[-.086,r-.061],[.123,r],[.398,r-.067],[.456,r-.214],[.223,r-.316]],n,{t0:0,t1:0});
  F.cor(turquesa,.16).lofa([[.133,r-.008],[.175,r-.003],[.319,r-.041],[.35,r-.076]],n,{t0:0,t1:0});
  F.cor(marfim).lofa([[.367,r-.069],[.417,r-.048],[.483,r-.095],[.493,r-.206],[.421,r-.244]],n,{t0:0,t1:0});
  F.cor('348e99',.24,.088).lofa([[.244,r-.2],[.323,r-.239]],n,{t0:0});
  for(let k=0;k<8;k++){
    const t=k*PI/4,l=r-2.226;
    F.em(0,0,0,0,t);
    if(l>.39){
      const h=k%2?.49:.82;
      F.cor(k%2?'79cec8':'ffdd9b',.16,.18).curva(
        [[-.142,.341,r-.27],[0,.341,r-.27-l*h],[.142,.341,r-.27]],.022,5);
    }
    F.em(0,.461,r-.152,0,0,PI/4);
    bloco(F,cobre,0,0,0,.154,.154,.222);
    F.sai();
    F.sai();
  }
}
function mastro(cen,F,x,z,cor,h){
  F.em(x,0,z);F.cor(madeira).lofa([[-.112,.215],[h,.092]],8);
  for(const y of [.436,h-1.991,h-.266])F.cor(aurum,.324).lofa([[y-.091,.237],[y+.071,.221]],8);
  F.em(0,h+.008).cor(aurum,.33).bola(.229,.304,.224,7,4).sai();
  F.em(0,h-.392,0,0,x<0?PI:0);
  const sinal=tecido(cen,F.M,11,5,(i,j)=>j===4||i===2||i===4?linho:cor);
  sinal.malha.name='Carta de Janela';
  const gira=t=>sinal.atualizar((u,v)=>[2.853*u-.413*u**4*sin(PI*v),-1.409*v+.186*u*cos(3.8*t-6*u),u*.389*sin(2.71*t-7*u+.61*v)]);
  gira(0);cen.movimentos.push(gira);
  F.sai().sai();
}

// Malha paramétrica simples com borda presa e alheta móvel. O perfil da
// seda e o sino compartilham a mesma ponta e o mesmo instante de impacto.
function movel(cen,F,nome,fn){
  const forma=new Forma(37);
  fn(forma);
  const m=L.ancora(cen,forma);m.name=nome;
  if(F)F.M.decompose(m.position,m.quaternion,m.scale);
  return m;
}
function tecido(cen,base,n,m,cor){
  const g=new T.BufferGeometry(),indices=[],cores=[],mapa=[];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=mapa.length;
    indices.push(a,a+1,a+2,a+2,a+1,a+3);
    const c=cor(i,j);
    for(const [u,v] of [[i,j],[i,j+1],[i+1,j],[i+1,j+1]]){
      mapa.push(u*(m+1)+v);cores.push(...B.rgb(c));
    }
  }
  const p=new T.BufferAttribute(new Float32Array(3*mapa.length),3);
  p.setUsage(T.DynamicDrawUsage);
  g.setIndex(indices);g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62});
  const pano=new T.Mesh(g,mat);pano.frustumCulled=false;pano.receiveShadow=true;pano.name='Seda de retirada';
  base.decompose(pano.position,pano.quaternion,pano.scale);cen.g.add(pano);
  const vert=new Float32Array((n+1)*(m+1)*3);
  return {malha:pano,atualizar(fn){
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const k=(i*(m+1)+j)*3;
      vert.set(fn(i/n,j/m),k);
    }
    for(let i=0;i<mapa.length;i++){
      const k=mapa[i]*3;p.setXYZ(i,vert[k],vert[k+1],vert[k+2]);
    }
    p.needsUpdate=true;g.computeVertexNormals();
  }};
}
function bandeira(cen,F,p){
  if(!p.no||!p.batente)return;
  const [x,y,z]=p.no,[X,Y,Z]=p.batente;
  const base=F.M.clone();
  const seda=tecido(cen,base,24,10,(i,j)=>{
    if(j===0||j===9||i===0||i===23)return 'ffcd62';
    if(i===2||i===20||i===6+abs(j-4)||i===12+abs(j-4))return 'ffdfac';
    return (i+floor(j/3))%2?'bd2331':'d22d3b';
  });
  const sino=movel(cen,F,'Sininho de cristal',f=>{
    f.cor('f9c569',.348,.17).lofa([[-.136,.039],[-.092,.079],[.079,.068]],8);
    f.cor('7de8e0',.331,.38).lofa([[-.464,.244],[-.379,.169],[-.173,.14],[-.094,.079]],9);
    f.cor(marfim,.473,.248).lofa([[-.472,.258],[-.411,.243]],9);
    f.em(0,-.504,0).cor('ffa339',.441,.246).bola(.078,.082,.078,6,3).sai();
  });
  const s=cen.sinais.seda={p,base,pano:seda.malha,sino,periodo:4.8,batida:3.04};
  const anda=t=>{
    const g=t%s.periodo;
    const f=1-Math.exp(-((g-s.batida)**2)*6.22);
    const e=g*TAU/s.periodo;
    const ponta=[X-.566*f*(.87+.29*sin(e*2)),Y+.461-.45*f+.146*f*cos(3*e),Z+.238+f*(.471+.216*cos(2*e))];
    s.ponta=ponta;
    sino.position.set(...ponta).applyMatrix4(base);
    const ponto=(u,v)=>{
      const arco=sin(PI*u),l=sin(PI*.76*u);
      return [
        mist(x,ponta[0],u)-.139*arco*(v-.5),
        mist(y,ponta[1],u)+v*(1.662*l+.109*arco)+.174*f*arco*sin(e*2-6*u)-.399*arco,
        mist(z,ponta[2],u)+arco*(.277+.172*sin(9*u-2*e)+.064*sin(v*PI+7*u-4*e))];
    };
    seda.atualizar(ponto);
    s.toque=1-f;
  };
  anda(0);cen.movimentos.push(anda);
}
function cordasDeVento(cen,c,u,v,w,d){
  // Cordas em pares, com nós presos às duas torres. A folga sempre fica
  // sobre o bordo externo do passadiço.
  const F=cen.salas[c.a].F;
  const grupo=cen.sinais.harpa||(cen.sinais.harpa={cordas:[],u,v,c});
  for(const k of [0,1,2]){
    const h=1.96+.511*k,l=d*(w+.238);
    const fio=new Forma(18),pontos=[];
    for(let j=0;j<=24;j++){
      const t=mist(u,v,j/24),[x,z]=centro(c,t,l);
      pontos.push([x,cota(c,t)+h-.36*sin(PI*j/24),z]);
    }
    fio.cor(k===1?'f5b263':'bd7353',.41).curva(pontos,.035,5);
    const m=L.ancora(cen,fio);m.name='Corda do arco de sopro';m.castShadow=false;
    const pos=m.geometry.attributes.position,b=pos.array.slice();
    grupo.cordas.push(m);
    cen.movimentos.push(t=>{
      const a=grupo.intensidade||0;
      for(let j=0;j<pos.count;j++){
        const dist=(b[j*3]-c.ax)*c.dx+(b[j*3+2]-c.az)*c.dz;
        const x=lim((dist-u)/(v-u),0,1);
        pos.setY(j,b[j*3+1]+.151*a*sin(PI*x)*sin(31*t-13*x+.91*k));
      }
      pos.needsUpdate=true;
    });
  }
}
function coluna(cen){
  const info=cen.sinais.harpa;
  if(!info)return;
  const {u,v,c}=info,forma=new Forma(61);
  for(let j=0;j<6;j++)for(let i=0;i<33;i++){
    const pt=(n,b)=>{
      const f=n/33,h=.281+f*5.201+.073*j,r=.391+f*f*1.893+.17*sin(f*12+j),a=j*TAU/6+f*7.82;
      return [sin(a)*r,h+b*.225*sin(f*PI),cos(a)*r];
    };
    forma.cor(j%3?linho:'f6b876',.24,.071).quad(pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0));
  }
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const m=new T.Mesh(forma.geo(),mat);m.name='Coluna de Sopro';m.visible=false;cen.g.add(m);
  info.coluna=m;
  cen.movimentos.push(t=>{
    const h=cen.heroi;if(!h)return;
    const p=(h.x-c.ax)*c.dx+(h.z-c.az)*c.dz,o=(h.x-c.ax)*c.dz-(h.z-c.az)*c.dx;
    if(info.inicio===undefined&&p>u-10.21&&p<v&&abs(o)<10.5)info.inicio=t;
    if(info.inicio===undefined)return;
    const f=(t-info.inicio)/3.4;
    if(f>=1){m.visible=false;info.intensidade=0;return;}
    const z=mist(u+.53,v-.231,lim(f*1.083,0,1)),[x,y]=centro(c,z,1.189*sin(f*TAU));
    const w=sin(PI*f);
    m.position.set(x,cota(c,z),y);m.rotation.y=t*3.71;m.visible=true;
    m.scale.set(.47+.49*w,.712+.338*w,.47+.49*w);
    mat.opacity=.419*w*lim(hypot(h.x-x,h.z-y)*.336+.19,.21,1);
    info.intensidade=w;
  });
}

function ponte(cen,c,i){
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
  K.cor(via[a],t,c.ax,c.az);K.o=12+[4,2,5][a];
  const sub=P=>[P[0],P[1]-.698,P[2]];
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      F.cor(a?madeira:'7b4239').quad(sub(m[b]),sub(n[b]),sub(n[b+1]),sub(m[b+1]));
    }
  }
  const u=max(lado(sa,-w,1),lado(sa,w,1),c.sa+1.2)+.59,
        v=min(lado(sb,-w,-1),lado(sb,w,-1),c.sb-1.2)-.59;
  const pt=(m,l,h=0)=>{const [x,z]=centro(c,m,l);return [x,cota(c,m)+h,z]};
  const n=max(4,round((v-u)/3.6)),h=[2.04,8.821,4.384][a];
  const eixos=[u,v];
  cen.sinais.pontes.push({i,u,v,w,h,n,t});
  for(const d of D){
    const b=faixas(d*w);
    for(let j=0;j<3;j++){
      const p=b[j],q=b[j+1],parede=[p,q,sub(q),sub(p)];
      F.cor(a?'7e4437':'a7603f');F.quad(...parede);F.quad(...parede.reverse());
      const R=(P,h,l=.136)=>[P[0]+l*d*c.dz,P[1]+h,P[2]-l*d*c.dx];
      for(const [cor,y,e] of [[a?madeira:'b96839',-.505,.255],[a?'91502f':'f6c47f',.037,.177],[a?linho:marfim,1.162,.096],[a?'b67842':'774334',.572,.068]]){
        pau(F,cor,R(p,y),R(q,y),e,6);
      }
    }
    for(const [j,m] of eixos.entries()){
      const p=pt(m,d*(w+.233)),A=a===2?4:6;
      F.em(...p,0,t);
      F.cor(a?'623637':'c3733e').lofa([[-1.63,.415],[-.35,.612],[.29,.504],[.734,.417],[h-.289,.264],[h,.337]],A);
      F.cor(aco,.391).lofa([[-.398,.687],[.087,.715],[.371,.477]],A);
      for(const y of [1.232,h-.227])F.cor(aurum,.24).lofa([[y-.287,.375],[y,.437],[y+.146,.412]],A);
      F.cor(safira,.176).lofa([[h-.066,.382],[h+.259,.463],[h+.392,.161]],A);
      F.cor(marfim,.084,.21).lofa([[h+.349,.216],[h+.819,.044]],6);
      if(a===0){
        bloco(F,'995137',0,-4.236,0,1.276,8.134,1.411);
        bloco(F,marfim,0,-1.349,0,1.521,.459,1.571);
      }
      if(a&&((i+j)%2===0||a===2)){
        bloco(F,aco,.43*d,2.698,0,1.114,.148,.171);
        lume(F,d*.914,2.112,0,.991,a===2?'79e7ed':'ffd784');
      }
      F.sai();
      const a0=pt(m,d*(w+.233),h);
      const base=j?lado(sb,d*w,-1):lado(sa,d*w,1);
      const calco=pt(base,d*(w+.332),.458);calco[1]=(j?c.yb:c.ya)+.441;
      pau(F,'67463f',a0,calco,.116);
      F.em(...calco,0,t).cor(aco).lofa([[-.62,.372],[.182,.346],[.39,.256]],6).sai();
    }
    const queda=[.32,6.13,1.65][a];
    const flecha=(k,l=0)=>pt(mist(u,v,k),d*(w+.233+l),h-queda*4*k*(1-k));
    const curva=Array.from({length:2*n+1},(_,j)=>flecha(j/(2*n)));
    if(a===1)F.cor('633726').curva(curva,.144,7);
    if(a===2)for(const y of [-.44,.03]){
      const linha=curva.map(([x,h,z])=>[x,h+y,z]);
      F.cor(y<0?safira:'bf7439',.43).curva(linha,y<0?.141:.132,8);
    }
    for(let j=1;j<n;j++){
      const m=mist(u,v,j/n),ba=pt(m,d*(w+.233),-.64);
      if(a)pau(F,a===2?aurum:'c47c32',ba,flecha(j/n),.064,6);
      if(a===1&&i%2===0){
        const b=flecha(j/n);
        F.em(...b,0,t);bloco(F,aco,0,-.105,0,.277,.423,.275);
        if(j%2){
          bloco(F,linho,0,-.529,0,.221,.518,.219);
          bloco(F,safira,0,-.927,0,.195,.319,.203);
        }
        F.sai();
      }
      F.em(...ba,0,t);
      bloco(F,aco,0,1.131,0,.149,1.711,.183);
      bloco(F,a?'e1a345':'f8d395',0,1.822,0,.19,.111,.236);F.sai();
    }
    if(!a){
      const arco=[];
      for(let j=0;j<=14;j++){
        const r=PI*j/14,pt1=pt(mist(u,v,.5-.5*cos(r)),d*(w+.038),-8.33+6.63*sin(r));
        arco.push(pt1);
      }
      F.cor('ac6440').curva(arco,.912,8);
      for(const j of [2,3,4,10,11,12]){
        const b=arco[j];pau(F,'d0864e',b,[b[0],cota(c,(b[0]-c.ax)*c.dx+(b[2]-c.az)*c.dz)-.284,b[2]],.318,5);
      }
    }
    if(a===2&&i===cen.P.corr.length-1)cordasDeVento(cen,c,u,v,w,d);
  }
  for(let j=0;j<=n;j++){
    const m=mist(u,v,j/n),p=pt(m,0,-.583);
    F.em(...p,0,t);
    bloco(F,a?madeira:'795746',0,-.297,0,w*2+1.72,.591,.426);
    for(const d of D)bloco(F,aurum,d*(w+.741),-.277,0,.137,.632,.452);
    if(a&&(!j||j===n)){
      if(a===1){
        for(const alt of [h+.33,h-.304]){
          pau(F,'78442f',[-w-.215,alt,0],[w+.215,alt,0],.101,6);
        }
        for(const k of D)for(let b=0;b<4;b++){
          const z=2.13+b*.261;
          pau(F,aurum,[z*k,h+.351,0],[z*k,h-.328,0],.042);
        }
      }else{
        const curva=[];
        for(let i=0;i<=16;i++){
          const ang=PI*i/16;
          curva.push([cos(ang)*(w+.233),h+.15+2.644*sin(ang),0]);
        }
        F.cor(safira,.223).curva(curva,.221,8);
        F.cor('d58441',.372).curva(curva.map(([x,y])=>[x*1.073,y+.271,0]),.158,8);
      }
    }
    F.sai();
  }
  for(const porta of [c.pa,c.pb])cen.cortina(porta);
}

// A cidade se fecha em volta da captação de ar. O anel de cima envolve
// toda a rota, os inferiores recolhem os apoios até o chão da garganta.
function caldeira(cen){
  const P=cen.P,a=P.andar,S=new Sorte(61+P.semente%971),F=new Forma(320+a);
  const c=P.corr[0],e=P.salas[0],arena=P.salas.at(-1);
  const wz=min(...P.salas.map(s=>s.cz-s.R))-[39,48,68][a],
    sinal=cen.lotes.find(p=>p.k==='seda'),
    wx=a===2?arena.cx+(sinal.x>arena.cx?-1:1)*28:e.cx+(e.cx>24?-1:1)*(e.cz-wz)*(a?.438:.128);
  const X=wx,Z=wz,t=atan2(e.cx-X,e.cz-Z),y=[-23,-19,-16][a];
  const centro={x:X,y,z:Z,t,r:28,h:.41,k:'orgaos'};
  const raio=max(...P.salas.map(s=>hypot(s.cx-X,s.cz-Z)+s.R));
  const N=103;
  function anel(r,h,variacao=0,alto=0){
    const pontos=[];
    for(let i=0;i<N;i++){
      const p=i*TAU/N,ri=r+variacao*(.34*sin(8*p)+.42*cos(11*p)+.53*(S.n()-.5)),
            H=h+alto*(.461*cos(6*p)+.43*sin(11*p)+.87*(S.n()-.5));
      pontos.push([X+ri*sin(p),H,Z+ri*cos(p)]);
    }
    return pontos;
  }
  let A=anel(17,-71.7);
  function perfil(r,h,cor,d=0,H=0){
    const B=anel(r,h,d,H);
    for(let j=0;j<N;j++){
      const k=(j+1)%N,p=[A[j],B[j],B[k],A[k]];
      F.cor(Array.isArray(cor)?cor[(j+floor(j*.49))%cor.length]:cor);
      F.quad(...p);
    }
    A=B;
  }
  const tam=raio+24,cor=['b96542','c07246','b96846','b46648','c87a4e'];
  const cidades=[
    [49,-52,'a25846'],[75,-38,'a54a38'],[tam*.429,-34,'ad6341'],
    [tam*.69,-27,'bb7546'],[tam*.883,-20,'b4693e'],[tam,-3,'b06441'],
    [tam+33,23,'9b523c'],[tam+71,47,'9c5139']
  ];
  for(const [i,[r,h,tom]] of cidades.entries()){
    if(i>=3){
      // Escarpa em três extratos. A soleira e o passeio ficam constantes.
      const [ri,hi]=cidades[i-1],dh=h-hi;
      perfil(ri+17,hi+dh*.17,cor,2.29,1.4);
      perfil(r-10.81,h-dh*.59,['904336','81402e','9a4c37'],3.4,1.58);
      perfil(r-10.46,h-dh*.545,['c97852','ae593a','ce7e42'],2.7,1.43);
      travessias(F,P,X,Z,ri,hi,r,h,i,cor);
    }
    perfil(r-5,h-(i===3||i===4?4.27:9),cor,2.36,1.989);
    perfil(r-2.782,h-2.18,cor,1.035,.629);
    perfil(r-2.41,h-.706,'693742');
    perfil(r-2.713,h-.135,'e5ae70');
    perfil(r-2.49,h,tom);
    perfil(r+14,h,tom);
    const n=round(TAU*(r+7)/(i<3?17:i<6?19:24));
    for(let j=0;j<n;j++){
      const th=(j+.5*(i%2))*TAU/n,
        x=X+(r+7)*sin(th),z=Z+(r+7)*cos(th);
      const espaco=(r+6)*TAU/n;
      if(j%13===5){
        // Torre de ventilação embutida na parede do anel, com tramos
        // externos apoiados em mísulas e portinholas a duas alturas.
        if(i>=5){
          const dy=h-cidades[i-1][1];
          F.em(X+(r+.28)*sin(th),h,Z+(r+.28)*cos(th),0,th+PI);
          const H=12.493+S.n()*8.717;
          F.cor('b65b43').lofa([[-dy-7,9.255],[-2.336,6.223],[-.571,7.094],[H,4.15]],8);
          for(const b of [H*.74,H*.35,0,-dy*.5,-dy]){
            const r=b>0?5.492:7.211-b*.123;
            F.em(0,b).cor(b>0?safira:'873531').lofa([[-1.234,r-.691],[-.334,r],[.489,r]],8).sai();
            F.em(0,b+.561).cor(linho).lofa([[-.154,r+.051],[.331,r+.061]],8).sai();
          }
          F.em(0,H,0).cor(safira).lofa([[-.37,4.649],[2.12,4.346],[5.196,1.157],[6.318,.26]],8).sai();
          F.sai();
        }
        continue;
      }
      if(S.n()<.059)continue;
      const dist=P.salas.reduce((u,s)=>min(u,hypot(s.cx-x,s.cz-z)-s.R),1e3);
      if(dist<11.839)continue;
      const altura=5.097+S.n()*8.121+(i>5?S.n()*9.33:0);
      const W=espaco*(.633+S.n()*.237),q=S.n();
      F.em(x,h,z,0,th+PI);
      const tomCasa=casaCor[floor(S.n()*casaCor.length)];
      const alpendre=a>0&&i>=2&&i<=4&&dist>24&&
        ((j+i)%6===0||i===3&&abs(z-c.az+80)<44&&abs(x-c.ax)<111);
      if(alpendre){
        const ribeira=24.17+7.236*sin(7*j+2*i)**2+(j%2)*7;
        bairro(F,W*.967,ribeira,tomCasa,.221+q*.194,i);
        // Algumas galerias são vistas de costas da ponte. Cada alçado
        // recebe uma sacada cega e seteiras junto à captação.
        for(const b of D){
          F.em(b*W*.4835,0,0,0,b*PI*.5);
          for(const f of [-1,0,1]){
            bloqueio(F,'563342',f*1.571,ribeira-3.109,.039,1.011,3.244);
            bloqueio(F,'704035',f*1.571,ribeira-11.683,.039,.882,2.737);
          }
          bloco(F,'b05f3c',0,ribeira-5.74,.495,5.991,1.373,2.193);
          bloco(F,marfim,0,ribeira-5.093,.578,6.213,.221,2.39);
          for(const e of D)pau(F,'673f39',[e*2.04,ribeira-6.154,1.303],[e*2.04,ribeira-8.053,-.175],.205,4);
          F.sai();
        }
        for(const b of D)bloco(F,'b86a41',0,ribeira-5.625,b*2.743,W*.974,.54,.586);
        const largura=W*.547;
        F.em(0,ribeira+.09,0,0,PI);
        bloco(F,'d18c56',0,1.196,0,largura,2.712,5.057);
        bloco(F,'9c5242',0,2.648,0,largura+.613,.419,5.457);
        if(j%2){
          const e=3.864;
          for(const b of D)bloco(F,marfim,.418*largura*b,e+.083,0,.653,3.055,4.519);
          bloco(F,'efc682',0,e,-1.323,.341,3.055,2.035);
          bloco(F,safira,0,e+1.637,0,largura+1.212,.621,5.441);
          bloco(F,cobre,0,e+2.061,0,largura+1.441,.253,5.81);
        }else cupula(F,0,2.794,0,2.481,3.329,safira,8);
        F.sai();
      }else bairro(F,W,altura,tomCasa,q,i);
      F.sai();
    }
  }
  perfil(tam+93,71,cor,9,8.53);
  perfil(tam+107,88,'8d4739',13,12.14);
  perfil(tam+120,95,cor,9,11.7);
  perfil(tam+131,107,'aa624b',16,23.72);
  // Degraus do pátio de captação. Alvenaria e pontilhões de manutenção
  // convergem no pé do feixe central, abaixo das vias de combate.
  F.em(X,y,Z,0,t);
  F.cor('984731').lofa([[-76,34.63],[-27,32.43],[-6.23,27.313],[-.283,27.663]],32);
  F.cor(gelo).lofa([[-1.382,27.991],[-.17,28.43],[0,28.42]],32);
  for(let j=0;j<8;j++){
    F.em(0,0,0,0,j*TAU/8);
    bloco(F,'a35839',0,-3,38,5.87,1.21,22);
    for(const d of D){
      bloco(F,cobre,d*2.62,-1.927,38,.45,1.155,22.34);
      bloco(F,gelo,d*2.62,-1.339,38,.48,.133,22.48);
      bloco(F,'bb7038',d*2.43,-34,48,1.43,64,1.75);
    }
    // O pontilhão termina nos timões das comportas do vento.
    bloco(F,cobre,0,-1.969,48.688,5.131,1.117,.337);
    bloco(F,'edb962',0,-1.368,48.686,5.13,.172,.381);
    for(const d of D){
      bloco(F,aco,d*2.59,-1.484,48.714,.54,2.148,.647);
      bloco(F,linho,d*2.59,-.424,48.714,.664,.193,.753);
    }
    for(let k=0;k<10;k++)bloco(F,'ffc882',0,-.251-.228*k,28.281+k*.312,4.784,.332,.33);
    F.sai();
  }
  B.MARCOS.sairajah?.(cen,F,centro);
  F.sai();
  cen.lotes.push(centro);
  cen.aneis={X,Z,raio,centro,cidades};
  const M=L.ancora(cen,F);M.name='Caldeira do Khurzahir';M.castShadow=false;
}
const casaCor=['e2a85d','e8c084','e17849','cc6342','f0ded3','db926d','ebba77'];
function bairro(F,w,h,cor,q,i){
  const d=i>4?7.31:5.79;
  bloco(F,cor,0,h*.5-.259,0,w,h+.522,d);
  bloco(F,'663839',0,h-.429,0,w+.32,.194,d+.339);
  bloco(F,'f3cc8a',0,h-.073,0,w+.56,.314,d+.611);
  if(q<.184){
    F.em(-.079*w,h,0).cor(q<.07?'1b5e8b':'a4532f').lofa([[-.11,2.55],[.78,2.44],[2.267,1.15],[3.315,.042]],7);F.sai();
  }else if(q>.798){
    const altura=3.481+7.809*sin(17*q)**2,xy=1.347+.606*cos(14*q)**2;
    bloco(F,cor,.117*w,h+altura*.5-.118,0,xy*2,altura+.151,xy*2);
    bloco(F,safira,.117*w,h+altura,0,xy*2+.632,.721,xy*2+.551);
    bloco(F,'383041',.117*w,h+altura-1.376,xy,xy*1.35,1.71,.16);
    bloco(F,gelo,.117*w,h+altura+.455,0,xy*2+.878,.243,xy*2+.761);
  }
  const n=max(2,round(w/(q<.628?3.96:5.93)));
  for(const b of D)for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n;
    const e=h*(.479+.125*q);
    bloqueio(F,b===1?'492c37':'642d36',x,e,b*d*.502,1.54,min(e,2.973));
  }
  // Os balcões e as tendas se voltam para a garganta.
  const perfil=q<.431, y=perfil?h*.487:h*.268;
  if(perfil||q>.78){
    const t=q<.109?'ac3032':q<.358?'124a76':q>.817?'3d776d':'af4238';
    bloco(F,t,0,y,d*.5+.97,w*.915,.329,2.311);
    for(const e of D)bloco(F,perfil?linho:cor,e*w*.373,y*.5,d*.5+1.586,.298,y,.277);
    if(!perfil)bloco(F,marfim,0,y+.647,d*.5+1.812,w*.881,1.379,.373);
  }else if(q>.68) {
    bloco(F,cor,w*.178,h+1.211,-.611,w*.414,2.664,d*.517);
    bloco(F,safira,w*.178,h+2.61,-.611,w*.446,.511,d*.59);
  }
}
function bloqueio(F,cor,x,y,z,w,h){
  F.em(x,y,z).cor(cor);
  const K=[[-w*.5,-h*.5],[w*.5,-h*.5],[w*.5,h*.241],[0,h*.571],[-w*.5,h*.241]];
  for(let i=1;i<4;i++){F.tri(K[0].concat(0),K[i].concat(0),K[i+1].concat(0));F.tri(K[0].concat(0),K[i+1].concat(0),K[i].concat(0));}
  F.sai();
}

// O caminho em diagonal sai dos fundos das casas de baixo, sobe entre
// duas torres e desemboca na rua diante das portas do bairro superior.
function travessias(F,P,X,Z,ri,hi,r,h,i,cor){
  const g=new Sorte(7010+i),m=i===5?19:24,n=round(TAU*(r+7)/m);
  const ponto=(t,y,raio)=>[X+raio*sin(t),y,Z+raio*cos(t)];
  function livre(p,dr){
    return P.salas.every(s=>hypot(p[0]-s.cx,p[2]-s.cz)>s.R+dr);
  }
  for(let j=0;j<n;j+=8){
    const th=(j+1.7+i%2*.5)*TAU/n,sentido=(j%16===0?1:-1)*(i%2?-1:1);
    const comp=(i===5?38:48)+8*g.n();
    if(!livre(ponto(th,h,ri+9),comp*.5+12))continue;
    const tira=(u,e)=>{
      const t=th+sentido*(u-.5)*comp/r,raio=mist(ri+12.18,r+.227,u),Y=mist(hi-.416,h+.075,u);
      return ponto(t,Y,raio+e);
    };
    const H=8,C=['e3ad73','f5be85','c9804c'];
    for(let k=0;k<H;k++){
      const borda=(b,y=0)=>[0,1].map(q=>{const p=tira((k+q)/H,b);p[1]+=y;return p;});
      const [u,v]=borda(1.76),[d,c]=borda(-1.76);
      F.cor('e6a86e');
      F.quad(u,v,c,d);F.quad(u,d,c,v);
      for(const e of D){
        const [A,B]=borda(e*1.76,.951),[D0,C0]=borda(e*1.76,e>0?-5.255:-13.638);
        F.cor((k%4===2?'a05a3e':'b96846'));

        const [G,H]=borda(e*1.76,.573);
        F.quad(G,H,C0,D0);F.quad(G,D0,C0,H);
        F.cor(C[i%3]);F.quad(A,B,H,G);F.quad(G,H,B,A);
        if(e===-1&&k%4===2) {
          const [p,q]=borda(-1.93,-.34);pau(F,'793a34',p,q,.196,4);
          pau(F,cobre,A,D0,.382,4);
        }
      }
      if(k===H-1){
        F.cor('b06846');
        F.quad(v,c,[c[0],h-.625,c[2]],[v[0],h-.625,v[2]]);
      }
    }
  }
  // Balmas, veios de grés e saliências brutas reforçam a base da rua.
  for(let j=0;j<n;j++){
    if(j%13===5||j%8<4)continue;
    const t=(j+.5*(i%2))*TAU/n;
    const pos=ponto(t,hi,r-10.33);
    if(!livre(pos,15))continue;
    const tamanho=5.974+g.n()*3.936,altura=(h-hi)*(.613+.42*g.n())+(i<5?5.13:0);
    F.em(...pos,0,t+.144*g.n());
    F.cor(cor[floor(g.n()*cor.length)]).lofa([
      [-1.82,tamanho*.947,8.024],[altura*.411,tamanho,8.2,1.09,2.5],
      [altura*.816,tamanho*.651,4.77,1.45,4.58],
      [altura,tamanho*.487,3.079,1.78,5.72]
    ],6,{e:3.4});
    F.cor(j%2?'cd8055':'a25644').lofa([
      [-2.24,tamanho*.621,5.06,-3.25,-2.4],[altura*.319,tamanho*.632,3.78,-2.43,-1.8],
      [altura*.54,tamanho*.421,2.66,-3.21,.21]
    ],5);
    F.sai();
  }
}

function ave(F){
  const corvo=true;
  const pluma=corvo?'181826':'66738c',peito=corvo?'30263b':'c2c4cc';
  for(const d of D){
    const q=d*.085;
    pau(F,aco,[q,.207,0],[q,.024,-.034],.026,5);
    for(const s of D)pau(F,'5f473a',[q,.017,-.064],[q+s*.052,.013,.083],.018,5);
  }
  F.em(0,.331,-.058,-.442).cor(peito).bola(.187,.19,.31,8,5).sai();
  F.em(0,.365,-.121,-.321).cor(pluma).bola(.183,.181,.297,8,5).sai();
  F.em(0,.32,.02,.266);
  F.em(0,.237,.144,-.18).cor(pluma).bola(.165,.174,.182,8,5).sai();
  F.em(0,.256,.22,1.704).cor(corvo?'19151d':'352c3e').lofa([[0,.072],[.122,.077],[corvo?.311:.245,.008]],6).sai();
  for(const d of D){
    F.em(.138*d,.273,.203).cor('151322').bola(.031,.039,.039,6,4).sai();
    F.em(.157*d,.287,.211).cor(corvo?'ddb681':'f7eab2',0,.86).bola(.017,.018,.018,5,4).sai();
  }
  F.sai();
  for(const d of D){
    F.em(.157*d,.357,-.124,1.401).cor(corvo?'322c44':'49506d').bola(.067,.271,.111,7,4).sai();
    if(!corvo)F.em(.202*d,.378,-.097,1.39).cor('9ebad4').bola(.037,.161,.056,6,4).sai();
    F.em(.058*d,.236,-.449,-.231,-.151*d);
    bloco(F,pluma,0,0,0,.13,.052,.474);
    F.sai();
  }
}

function presencas(cen){
  const a=cen.P.andar;
  if(a===0)bordaDoPosto(cen);
  else if(a===1)ponteDaCabra(cen);
  else if(a===2){
    const c=cen.P.corr[0],m=movel(cen,null,'Lindwurm do Vento Seco',f=>B.MARCOS.sairajah(cen,f,{k:'lindwurm'}));
    cen.fauna.lindwurm=m;
    const voo=t=>{
      const f=t*.194+.226,x=66*sin(f),d=c.sa+36.73+8.66*cos(f);
      const [X,Z]=centro(c,d,x);
      // A corrente sobe sobre as janelas da escarpa e desce na garganta.
      // A altura ao passar diante da ponte fica acima do topo dos arcos.
      const r=lim((abs(x)-13)/23,0,1);
      m.position.set(X,13.21+.556*sin(2*f)+6.61*r*r*(3-2*r),Z);
      const u=66*cos(f),v=-8.66*sin(f);
      m.rotation.set(.041*sin(3*f),yaw(c)+atan2(u,v),.111+.419*sin(f)**6,'YXZ');
    };
    voo(0);cen.movimentos.push(voo);
  }
}
function auxiliar(cen,d,l){
  const c=cen.P.corr[0],b=cen.sinais.pontes[0];
  const u=mist(b.u,b.v,l),v=d*(b.w+1.316);
  const [x,z]=centro(c,u,v),y=cota(c,u);
  const F=new Forma(42);
  F.em(x,y,z,0,yaw(c)-d*PI*.5);
  bloco(F,'723728',0,.327,0,5.183,.424,2.21);
  for(let i=-3;i<=3;i++)bloco(F,i%2?'91543b':'af6741',i*.727,.588,0,.713,.111,2.208);
  for(const e of D){
    pau(F,'9c6345',[e*1.876,.482,-.873],[e*1.876,-1.124,1.802],.152);
    bloco(F,aco,e*1.876,-.771,1.726,.334,.714,1.342);
  }
  F.em(0,.643,0);
  return F;
}
function bordaDoPosto(cen){
  const F=auxiliar(cen,-1,.34),corvos=[];
  bloco(F,marfim,0,.836,-.222,4.619,.277,.678);
  for(const d of D){
    bloco(F,'924331',d*1.88,.404,-.214,.291,.956,.373);
    F.em(d*1.354,.973,-.178,0,-d*1.285,0,1.432);
    const m=movel(cen,F,'Corvo da Caldeira',ave);
    const q=m.quaternion.clone();corvos.push(m);
    cen.movimentos.push(t=>{m.quaternion.copy(q);m.rotateX(.142*max(0,sin(6*t+d))**3);});
    F.sai();
  }
  F.cor('b17838').curva([[-1.889,.008,-.246],[-1.892,.966,-.256],[-1.827,1.041,-.276],[-.52,1.038,-.295],[-.28,1.113,-.13],[.374,1.04,-.272],[.22,1.156,-.23],[1.888,1.047,-.238],[1.909,.046,-.152]],.068,6);
  cen.fauna.corvos=corvos;L.ancora(cen,F);
  const E=auxiliar(cen,1,.687);
  caixa(E,1.672,0,-.136,.972);
  pau(E,'865834',[.784,.078,.131],[1.449,2.88,.136],.087);
  pau(E,cobre,[1.37,2.557,.133],[1.487,2.981,.136],.134);
  E.em(-.217,.02,-.321,0,1.287,0,1.233);
  const esc=movel(cen,E,'Escorpião de Areia Pálida',f=>{
    f.em(0,.212,0).cor('eed18f').bola(.247,.171,.481,9,5).sai();
    for(const d of D){
      for(let i=0;i<4;i++)f.cor('db9e5a').curva([[d*.15,.191,.15-i*.112],[d*.396,.243,.279-i*.204],[d*.546,-.005,.339-i*.249]],.036,5);
      f.cor('d38b3d').curva([[0,.212,.186],[d*.31,.186,.344],[d*.348,.247,.687]],.059,5);
      f.em(d*.339,.258,.689).cor('ffe599').bola(.122,.137,.197,7,4).sai();
      for(const e of D)pau(f,'eaa64f',[d*.341,.259+.086*e,.777],[d*.31,.265+.041*e,.992],.047,5);
    }
    f.cor('f6da94').curva([[0,.188,-.342],[0,.295,-.634],[0,.563,-.632],[0,.762,-.391],[0,.775,-.142]],.087,6);
    f.cor('914328').curva([[0,.784,-.141],[0,.717,-.039],[0,.597,-.011]],[.093,.071,.009],5);
  });
  cen.fauna.escorpiao=esc;
  const base=esc.position.clone(),deslocamento=new T.Vector3(-.722,0,.079).applyQuaternion(esc.quaternion);
  cen.movimentos.push(t=>{
    const h=cen.heroi;
    if(h&&hypot(h.x-base.x,h.z-base.z)<7.298&&cen.sinais.recuo===undefined)cen.sinais.recuo=t;
    esc.position.copy(base).addScaledVector(deslocamento,lim((t-(cen.sinais.recuo??t))*1.38,0,1));
  });
  L.ancora(cen,E);
}
function ponteDaCabra(cen){
  const F=auxiliar(cen,1,.39);F.em(-.3,0,-.14,0,1.16);
  cen.fauna.cabra=movel(cen,F,'Cabra de Altitude',f=>{
    const pelagem='dcb87c',claro='ffedc2';
    f.em(0,.893,0).cor(pelagem).bola(.439,.426,.923,9,6).sai();
    f.em(0,.878,.592,-.411).cor(claro).bola(.375,.507,.341,9,4).sai();
    f.cor(pelagem).curva([[0,.876,.541],[0,1.425,.866],[0,1.598,.926]],[.322,.236,.192],7);
    f.em(0,1.453,1.133,.623).cor(claro).bola(.221,.243,.432,8,5).sai();
    f.em(0,1.257,1.381).cor('432f2c').bola(.188,.118,.181,7,4).sai();
    f.cor('eee2bd').curva([[0,1.263,1.194],[0,.965,1.277]],[.189,.023],6);
    for(const d of D){
      f.cor('653d2e').curva([[d*.106,1.586,.979],[d*.167,1.961,.866],[d*.244,2.093,.499],[d*.217,1.992,.344]],[.097,.081,.051,.013],7);
      f.em(d*.262,1.565,.912,.073,0,d*.84).cor(pelagem).bola(.238,.096,.107,7,4).sai();
      f.em(d*.193,1.566,1.16).cor('2b1f2f').bola(.044,.059,.056,6,4).sai();
      for(const e of D){
        f.cor(e>0?claro:pelagem).curva([[d*.243,.85,.482*e],[d*.246,.414,.612*e],[d*.261,.11,.547*e]],[.143,.121,.083],6);
        f.em(d*.261,.082,.547*e).cor('352530').bola(.099,.098,.125,7,4).sai();
      }
    }
    f.cor(claro).curva([[0,.901,-.711],[0,1.211,-.936]],[.127,.052],6);
  });
  F.sai();L.ancora(cen,F);
  const E=auxiliar(cen,-1,.673);
  for(const d of D)bloco(E,'754434',d*1.724,2.172,-.091,.181,4.366,.264);
  bloco(E,cobre,0,4.275,-.104,3.788,.241,.325);
  E.em(0,2.374,0);
  const pg=(i,r)=>[r*1.694*cos(TAU*i/8),r*1.747*sin(TAU*i/8),-.012+.058*(1-r)];
  for(let i=0;i<8;i++){
    const d=cos(TAU*i/8),h=sin(TAU*i/8);
    const r=min(1.724/max(.001,abs(d)*1.694),(h>0?1.893:2.436)/max(.001,abs(h)*1.747));
    pau(E,'c0c1b5',pg(i,0),pg(i,r),.016,4);
    for(let n=1;n<5;n++)pau(E,'babbb2',pg(i,n*.202),pg(i+1,n*.202),.011,4);
  }
  const m=movel(cen,E,'Aranha de Mastro',f=>{
    f.em(0,.235,.201).cor('472537').bola(.277,.391,.227,8,5).sai();
    f.em(0,-.164,.169).cor('774528').bola(.193,.209,.192,8,4).sai();
    for(const e of D){
      for(let i=0;i<4;i++)f.cor('402933').curva([[e*.151,.107-i*.03,.138],[e*.541,.712-i*.425,.274],[e*.749,.791-i*.514,.016]],.043,5);
      f.em(e*.085,-.221,.327).cor('ffb435',.116,.276).bola(.053,.061,.05,6,4).sai();
    }
  });
  cen.fauna.aranha=m;
  const a=m.quaternion.clone();
  cen.movimentos.push(t=>{m.quaternion.copy(a);m.rotateZ(.087*sin(5.631*t));});
  L.ancora(cen,E);
}

const clima=[
  ['1868ba','f4d9ad','ffbc76','dfb798','ffdbac','fff2da','bc6c49',3.42,1.248,.00367],
  ['254b9f','ffb881','d08587','b77877','ffc88a','ebdcff','995353',3.13,1.315,.002874],
  ['1e2149','8d7d96','e58f73','856b7c','ffd09b','d6dbff','c36338',3.25,1.32,.00366]
];
const praca=['d5ac79','ba7965','9b7f69'],via=['dba26a','ae6646','946244'];
const gelo='cbe9dd',lima='f5edd5',aurum='ffbf57',safira='185280',palha='dbaf6c';
function sala(cen,s,F,K){
  const a=cen.P.andar,pad=[0,1,5][a],u=cen.P.aneis.salas[s.id];
  const K0=praca[a];
  fundacao(cen,s,F);
  if(s.saida)pisoDaEscada(cen,s,K,pad,K0,['9a5231','884133'][a],['cb8859','af6642'][a]);
  else L.esplanada(cen,s,K,K0,pad,['bf6335','a26038','7b574b'][a],['c68f53','a96857','94716d'][a],a===2?5:4);
  for(const v of u.pain){
    const ini=F.p.length/3;
    F.em(v.x,v.y,v.z,0,v.t+PI);
    if(v.k)terraco(cen,s,F,v);
    else if(v.obra)oficina(cen,s,F,v);
    else if(v.casa)fachada(cen,s,F,v);
    else borda(cen,s,F,v);
    F.sai();
    if(v.casa||v.k||v.obra)cen.cortes[s.id].push({ini,fim:F.p.length/3,v});
  }
  mobilia(cen,s,F);
}
B.CENARIOS.x12=class Sairajah extends B.CENARIOS.x12{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    if(!P.aneis)throw Error('Anéis de Sairajah ausentes');
    this.lotes=P.aneis.lotes;
    this.cortes=P.salas.map(()=>[]);this.fauna={};this.sinais={pontes:[]};
    const a=P.andar,c=P.corr[0];
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=clima[a];
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,denL:den*.81,
      bruma:den,brumaL:den*.95,fh:a===2?.97:.88,dir:[-c.dz*.858-c.dx*.186,.84+.62*(a===0),c.dx*.858-c.dz*.186],
      lua:[c.dx+c.dz*.672,.22-.076*a,c.dz-c.dx*.672],tamLua:a===2?.096:.079,sol:a!==2,corLua:luz,est:a===2?.45:0,grade:{exp,sat:1.135}});
    this.k.luz=['fff5a3','ffcb87','96eee3'][a];this.paletaFonte=['a86546','f7c982','205a74','45c8bf'];
    for(const p of P.luzes){p.f=[.37,.664,.97][a];p.cor=[0xffaa43,0xfea14c,0x65d3ee][a];}
  }
  sala({s,F,K}){sala(this,s,F,K);}
  ponte(c,i){ponte(this,c,i);}
  atualiza(dt,b){this.heroi=b?.her;super.atualiza(dt,b);}
  fundo(){
    this.mar.visible=false;
    caldeira(this);
    for(const q of this.salas)material(this,q);
    presencas(this);if(this.P.andar===2)coluna(this);
  }
};
})(window.BT,window.THREE);
