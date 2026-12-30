// Casa do Cogumelo Barrento. O Cinturão Exterior de Velaryn abriga caravanas e hospedarias.
// A instalação da casa, oficina clandestina e acesso miconídeo são propostas da campanha.
// https://bonfiretales.com.br/mundo/regioes/velaryn/ e docs/lore/morbus.md
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const carga=[
 ['calibragem','rancho','forno','louca','refeitorio','manta','abastecer'],
 ['escrivao','caixaria','sacaria','arquivo','carimbos','cofre','descarte'],
 ['tuneis','colonia','arsenal','fonte','cozinheiro']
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
      if(k==='copista')return 5.8*larg-8.7*abs(abs(camera)-.42)+.39*a-3.5*max(0,.65-larg);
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
          // A carroça disputa o recuo da primeira galeria com
          // a moldura da entrada, que se estende além do corredor.
          const moldura=k==='carroca'&&c===P.corr[0]?4.04:0;
          minD=min(minD,max(lateral-moldura,atras));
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
    Object.assign(v,{k,lote:p});P.casa.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  if(P.andar===0){
    if(!s.id)loja('carroca',8,4,rumo+.87);
    if(s.id===1)loja('cozinha',12,6,rumo-.32);
  }
  if(P.andar===1&&!s.id)loja('copista',10,5,rumo-.79);
  if(P.andar===2&&s.tipo==='arena')loja('armaria',9,5,rumo);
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
    [['balanca','horta'],['ceia','cestas'],['silos','barrica'],['horta','lavar'],['ceia','bancos'],['cama','cama'],['guarda','barrica']],
    [['tintas','ordens'],['sacaria','papeis'],['barrica','silos'],['lavar','horta'],['tintas','papeis'],['papeis','carimbos'],['sacaria','musgo']]
  ];
  if(P.andar!==2){
    // Uma cozinha ou oficina larga pode ultrapassar a quina. Só abra
    // as alcovas de serviço onde os dois pisos não se sobreponham.
    const nicho=pain.find(v=>v.lote);
    function livre(v){
      if(!nicho)return true;
      const {recuo:d,desvio:e,w,d:prof}=nicho.lote,b=w*.5+.505,r=nicho.w*.5;
      const par=(u,a,x,h)=>[ponto(u,u.t,a,x-h),ponto(u,u.t,a,x+h)];
      const inicio=par(nicho,0,0,r),meio=par(nicho,d,-e,b),fim=par(nicho,d+prof+.34,-e,b);
      const pol=(a,b)=>[...a,b[1],b[0]],area=pol(par(v,0,0,v.w*.5),par(v,2.85,0,v.w*.5));
      const separa=(a,b)=>a.some(([x,z],i)=>{
        const [u,t]=a[(i+1)%a.length];
        return b.every(([X,Z])=>(u-x)*(Z-z)-(t-z)*(X-x)<=.000001);
      });
      return [pol(inicio,meio),pol(meio,fim)].every(q=>separa(q,area)||separa(area,q));
    }
    const torno=pain.filter(v=>!v.k&&!v.saida&&v.w>4.01&&livre(v));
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
  // Plantas, postos e fontes já possuem as suas áreas reservadas.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const casa=P.casa={lotes:[],salas:[]};
  for(const s of P.salas){
    const h=setores(P,s);casa.salas.push(h);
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


// Cinturão Exterior. A passagem entre as casas desenha uma rua murada
// com um pátio de descarregamento e um poço aberto para o segundo pátio.
function aldeia(cen){
  const F=new Forma(cen.P.semente+352),P=cen.P;
  const nivel=min(...P.salas.map(s=>s.y))-1.18,loc=[];
  bloco(F,'79964b',0,nivel-1.5,-62,780,3,723);
  for(const s of P.salas){
    const base=geo.afasta(s.f,.134);
    for(let i=0;i<base.length;i++){
      const p=base[i],q=base[(i+1)%base.length],m=geo.afasta(s.f,-.08),u=m[i],v=m[(i+1)%base.length];
      const b=[[p[0],nivel-.11,p[1]],[q[0],nivel-.11,q[1]],[v[0],s.y-.016,v[1]],[u[0],s.y-.016,u[1]]];
      const l=s.f.pl[i];
      F.cor('876550').quad(...((q[0]-p[0])*l.nz-(q[1]-p[1])*l.nx>0?b:b.reverse()));
    }
    if(aoAr(0,s))continue;
    const topo=altura(0)+s.y+.16;
    for(let i=0;i<base.length;i++){
      const p=base[i],q=base[(i+1)%base.length],f=s.f.pl[i],x=(p[0]+q[0])*.5,z=(p[1]+q[1])*.5;
      const b=[[p[0],nivel-.22,p[1]],[q[0],nivel-.22,q[1]],[q[0],topo,q[1]],[p[0],topo,p[1]]];
      const rev=(q[0]-p[0])*f.nz-(q[1]-p[1])*f.nx<0;
      // As fechaduras e nichos interrompem as faces, como no interior.
      const lot=P.casa.salas[s.id].pain.filter(w=>w.i===i&&!w.k&&!w.modelo);
      for(const l of lot){
        const [x,z]=ponto(l,l.t,.08);
        F.em(x,nivel,z,0,l.t);
        bloco(F,'af8166',0,(topo-nivel)*.5,0,l.w-.014,topo-nivel,.103);
        for(const d of D)if(l.w>4.48)janela(F,d*l.w*.211,topo-nivel-2.98,.152,1.588,1.879,'ffaa50');
        F.sai();
      }
      const v=[b[3],b[2],[s.cx,topo+s.R*.39,s.cz]];
      F.cor(s.id%2?'495d70':'983f33').tri(...(rev?v.reverse():v));
      pau(F,'6d4939',b[3],v[rev?0:2],.204,4);
    }
  }
  function cabe(x,z,r){
    return !P.formas.some(f=>geo.sd(f,x,z)<r+3.69)&&!loc.some(p=>hypot(p.x-x,p.z-z)<r+p.r+.33)&&
      !P.casa.lotes.some(p=>hypot(p.x-x,p.z-z)<r+p.r+.759);
  }
  function casa(x,z,t,T,k){
    const w=9.7*k,d=8.21*k,r=hypot(w,d)*.51;
    if(!cabe(x,z,r))return false;
    loc.push({x,z,r});
    const piso=T-nivel,H=piso+4.37*k+.941*sin(x*.39);
    const recanto=sin(x*3.532+z*.124);
    t+=.507*sin(z*.436)+(recanto<-.11?PI*.49:0);
    F.em(x,nivel,z,0,t);
    bloco(F,F.S.um(['a4775a','97715d','bb8b71']),0,piso*.5-.18,0,w+.59,piso+.49,d+.52);
    bloco(F,F.S.um(['d6b494','d7aa76','b9876b']),0,H*.5,0,w,H,d);
    for(const v of D){
      for(const j of D)bloco(F,madeira,v*(w*.5-.056),H*.5,j*(d*.5-.087),.247,H+.214,.28);
      bloco(F,'7d503e',0,H-.139,v*d*.5,w+.17,.291,.236);
      janela(F,w*v*(recanto>.25?.33:.213),H-1.978,d*.5+.014,1.181,recanto>.45?2.134:1.411,sin(x*.36+v)>.2?'ffbf65':'9e6043');
      F.em(v*w*.5,0,0,0,v*PI*.5);
      janela(F,0,H-1.971,.026,1.412,1.615,'efa24c');
      bloco(F,'60392c',0,H-2.93,.225,4.21,.39,.479);
      for(let j=0;j<5;j++)F.em(-1.598+j*.789,H-2.621,.281).cor(j%2?'567135':'81a544').bola(.56,.383,.33,6,3,{liso:0}).sai();
      F.sai();
      bloco(F,'76503b',v*w*.491,piso*.5,d*.5+.24,.308,piso+.294,.244);
      bloco(F,'683c31',v*(w*.5+.241),piso-.173,0,.182,.33,d+.574);
      if(recanto<.15)pau(F,'6d4a39',[v*w*.461,piso+.28,d*.5+.08],[v*w*.31,H-.42,d*.5+.08],.131,4);
      bloco(F,madeira,v*w*.5,H-.168,0,.231,.29,d+.231);
    }
    bloco(F,'613b2d',0,piso-.14,d*.5+.272,w+.69,.417,.281);
    bloco(F,'654133',0,piso*.5,d*.5+.331,.281,piso,.187);
    if(piso>3.53)for(const d1 of D)janela(F,d1*w*.249,piso-1.781,d*.5+.286,1.31,1.947,'ffc966');
    else bloco(F,'c17748',0,1.54,d*.5+.339,w*.81,.274,.376);
    if(recanto>-.34){
      F.em(0,piso-.116,d*.5+.713,.394);
      for(let j=0;j<9;j++)bloco(F,j%2?'e4bc76':'923a26',(j-4)*w*.093,0,0,w*.093,.135,1.61);
      F.sai();
      for(const v of D)pau(F,madeira,[w*.381*v,piso-1.312,d*.5+.231],[w*.381*v,piso-.372,d*.5+1.328],.084,5);
    }
    if(recanto>.32){
      bloco(F,'6d3b31',0,H-1.58,d*.5+.129,.221,3.539,.213);
      bloco(F,'844231',0,H-.382,d*.5+.323,w*.89,.237,.636);
    }
    const pico=(2.505+1.86*abs(cos(.291*x)))*k;
    empena(F,w,d,H,pico,F.S.um(['a64235','993932','385169','91362e']),'c99a71',madeira);
    bloco(F,'63382d',0,H+.434*pico,d*.5+.042,.256,pico*.939,.258);
    for(const i of D)pau(F,'69402e',[0,H+.256,d*.5+.059],[i*w*.248,H+.48*pico,d*.5+.059],.104,4);
    bloco(F,'946454',w*.22,H+1.91,d*.19,1.216,4.3,1.325);
    bloco(F,madeira,w*.22,H+4.029,d*.19,1.454,.443,1.524);
    F.sai();
    return true;
  }
  for(const s of P.salas.filter(o=>aoAr(0,o))){
    const A=yaw(P.corr.find(c=>c.b===s.id)||P.corr[0]);
    for(let i=0;i<12;i++){
      const t=A+(i+.5)*TAU/12;
      for(const d of [s.R+12.56,s.R+20.37,s.R+29]){
        const x=s.cx+d*sin(t),z=s.cz+d*cos(t);
        if(casa(x,z,t+PI,s.y+(d-s.R)*.264+F.S.entre(-1,1.7),F.S.entre(.98,1.44)))break;
      }
    }
    for(let i=0;i<34;i++){
      const t=A+(i+.12)*TAU/34,d=s.R+F.S.entre(5.81,16.16);
      const x=s.cx+d*sin(t),z=s.cz+d*cos(t),r=F.S.entre(1.68,3.83);
      if(!cabe(x,z,r))continue;
      loc.push({x,z,r});
      const H=s.y+F.S.entre(5.34,9.92);
      pau(F,'5c4037',[x,nivel-.216,z],[x,H,z],.425,6);
      for(let j=0;j<6;j++){
        const b=j*2.4,k=F.S.entre(.61,.997);
        const u=x+cos(b)*r*.614,v=z+sin(b)*r*.615,h=H+r*sin(j*1.49)*.691;
        pau(F,'653929',[x,H-r*1.14,z],[u,h,v],.211,5);
        F.em(u,h,v,.237,b).cor(['618343','99a44b','698b36','507643','7f8c31','999139'][j]).bola(r*k,r*1.06*k,r*k,6,4,{liso:0}).sai();
      }
    }
  }
  for(let i=0;i<28;i++){
    const t=i*TAU/28,w=39.76;
    F.em(171*sin(t),nivel-.09,171*cos(t)-64,0,t);
    // Seções de anel trapezoidais com a mesma aresta radial em cada junta.
    function anel(c,y0,y1,b){
      const x=(171-b)*Math.tan(PI/28),q=(171+b)*Math.tan(PI/28);
      F.cor(c);
      F.quad([-x,y1,-b],[x,y1,-b],[x,y0,-b],[-x,y0,-b]);
      F.quad([-q,y0,b],[q,y0,b],[q,y1,b],[-q,y1,b]);
      F.quad([-q,y1,b],[q,y1,b],[x,y1,-b],[-x,y1,-b]);
    }
    anel('c7ba9e',-.26,26.21,2.95);
    anel('968477',26.196,27.45,3.155);
    for(let j=-5;j<=5;j++)bloco(F,'d3c29d',j*3.46,28.41,.303,1.974,2.28,5.754);
    const h=37+3.3*sin(i*2.12);
    F.cor('dbd0b7').lofa([[0,8],[19,6.74],[h-3,6.71],[h-1,7.827],[h,7.66]],10);
    F.cor(i%2?'23607a':'2f536b').lofa([[h-.12,8.691],[h+4,5.718],[h+14.85,.27]],10);
    pau(F,'d5ab55',[0,h+12.18,0],[0,h+19,0],.261);
    F.sai();
  }
  const m=L.ancora(cen,F);m.castShadow=false;
}
function fachada(F,w,h,n){
  const a=n?1:-1;
  F.em(0,0,0,0,a===1?0:PI);
  const r=w+3.68;
  for(const d of D){
    const x=d*(w+1.77);
    bloco(F,'c79568',x,h*.475,0,3.58,h+.21,.87);
    bloco(F,'776054',x,.864,0,3.842,2.233,1.026);
    janela(F,x,3.656,.437,1.221,2.215,'ffc26c');
    bloco(F,madeira,d*(r-.163),h*.478,.461,.344,h+.235,.239);
  }
  bloco(F,madeira,0,11.261,.495,3.449,.162,.223);
  bloco(F,'c99974',0,(h+6.941)*.5,-.011,2*w+.083,h-6.941,.676);
  for(const y of [6.84,h-.773])bloco(F,madeira,0,y,.323,2*r,.391,.393);
  for(const d of D)bloco(F,'653e37',d*(w+.061),h*.487,.417,.49,h+.241,.375);
  empena(F,2*r,3.7,h,.68*w+.93,'8d372c','d7ab6a','5f403a');
  for(const d of D)pau(F,madeira,[d*(r-1),h+.18,1.867],[0,h+.87*w,1.867],.162,4);
  flâmula(F,0,9.188,.614,1.298);
  F.sai();
}


// Corte em trompa de alvenaria. O rodapé permanece entre a câmera de
// retorno e o subsolo mesmo quando a parede superior fica em transparência.
function embasamento(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.017);
  for(const [x,y,cor] of [[.54,-.054,a===2?'485257':'80614e'],[.62,-.313,'624447'],[.724,-.84,'785042'],[5.77,-3.65,'433239'],[9.11,-10.18,'40323b']]){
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
      K.cor(i%2?'957059':'a27d62').quad(P(a,h),P(b,h),P(c,h),P(d,h));
      K.cor(base).quad(P(a,antes),P(b,antes),P(b,h),P(a,h));
    }
    antes=h;A=B;
  }
  cen.poligono(K,p.f,antes,superior,1);
}
function passagemBaixa(cen,s,F){
  const {x,z}=s.saida,y=cen.P.altura(x,z)-.043,a=cen.P.andar;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const u=d*2.711;
    bloco(F,a?'4d4450':'67443b',u,1.728,0,.526,3.537,.773);
    for(const j of [0,1,2,3])bloco(F,j%2?'7c6758':'9a7e66',u,.36+j*.729,0,.622,.711,.843);
    for(const j of [.137,3.119])bloco(F,'5d4842',u,j,0,.849,.236,1.04);
    bloco(F,cobre,u,3.336,0,.848,.203,.998);
    bloco(F,madeira,u,2.576,.526,.198,.154,.831);
    lume(F,u,2.01,.786,.931,a?'fee584':'ffc366');
    if(a&&d<0){
      F.em(u,0,.672);
      rocha(F,-.055,.013,.129,.616,.312,.481,'445845');
      cogumelo(F,.354,.034,.228,1.372,.281,1,.338);
      cogumelo(F,-.156,.136,.43,.867,.081,3,-.751);
      cogumelo(F,.639,.017,.438,.616,.173,3,.734);
      F.sai();
    }
  }
  arco(F,2.479,3.426,1.757,.584,a?'655160':'b58b63',14);
  F.em(0,5.454,0).cor(madeira).chapa([[-.71,.469],[0,.927],[.71,.469],[.444,-.477],[-.449,-.477]],.817);
  for(const d of D){
    F.em(0,.117,.397,d<0?0:PI);
    F.cor(a?'5baf67':'ffca65',.176,.41).chapa([[-.41,.055],[.423,.055],[.292,-.196],[-.286,-.196]],.188);
    F.sai();
  }
  F.sai();
  for(const d of D){
    let dist=1e5;
    for(const j of s.f.pl){
      const k=j.nx*s.fx+j.nz*s.fz;
      if(k>.0001)dist=min(dist,(j.d-j.nx*(x-s.fz*d*2.69)-j.nz*(z+s.fx*d*2.69))/k);
    }
    if(dist>.43)bloco(F,'5f413a',d*2.69,3.342,-dist*.5,.35,.39,dist+.34);
  }
  F.sai();
  saida(cen,s,a?0x89eb83:0xffbc53);
}
// Contramarco escuro no alinhamento da entrada da adega.
function adega(F,v,h,a){
  const r=v.w*.5,{esq,dir}=v.saida;
  function painel(x,b,y0,y1,c){
    if(b<=x)return;
    F.cor(c,0,0,c==='1d1829'?0:9).quad([x,y0,0],[b,y0,0],[b,y1,0],[x,y1,0]);
  }
  const fundo=a?'61505a':'9a7661';
  painel(-r,esq,-.067,5.779,fundo);
  painel(dir,r,-.067,5.779,fundo);
  painel(esq,dir,-.067,5.779,'1d1829');
  painel(-r,r,5.779,h,fundo);
  bloco(F,madeira,0,5.749,.093,v.w,.45,.251);
  bloco(F,madeira,0,h-.391,.053,v.w-.06,.552,.273);
  for(const x of [esq,dir])if(abs(x)<r-.071)bloco(F,'815038',x,2.87,.091,.384,5.798,.245);
  const m=max(1,floor(v.w/3.45));
  let marcou=false;
  for(let i=0;i<m;i++){
    const x=(i+.5-m*.5)*v.w/m;
    if(v.w>3.16)pau(F,'603432',[x-v.w*.42/m,h-.559,.042],[x+v.w*.42/m,6.087,.054],.168,4);
    if(abs(x)>3.44&&(!a||x>0&&!marcou)&&abs(x)<r-1.11&&(x<esq-.94||x>dir+.94)){
      flâmula(F,x,3.186,.141,.973,a?'3b5532':'26556a');
      marcou=true;
    }
  }
}
function forro(F,s,a,h){
  const L=s.f.pts,y=s.y+h-.301,centro=[s.cx,y-.31,s.cz];
  for(let i=0;i<L.length;i++){
    const [x,z]=L[i];
    pau(F,a?'473541':'513027',[x,y,z],centro,.292,4);
  }
  if(s.R<14)return;
  const r=3.621;
  const y0=s.y+8.097;
  aro(F,'422d35',s.cx,y0,s.cz,r,.19,16);
  for(let j=0;j<8;j++){
    const t=TAU*j/8,x=s.cx+r*sin(t),z=s.cz+r*cos(t);
    if(j%2)pau(F,'3c3236',[x,y0,z],centro,.061);
    else lume(F,x,y0-.498,z,.957,a?'ff954e':'ffe491');
  }
}


// A inscrição da casa repete a tigela em bronze do fogão. Os sinais
// reaparecem nos papéis e, corroídos, entre as armas do último pavimento.
const melaço='874934',baguete='c58a55',ferrugem='994b34',vidro='1c766e';
function tigela(F,x,y,z,r=.298,cor=vidro){
  F.em(x,y,z,0,0,0,r);
  F.cor(cor,.14).lofa([[0,.465],[.223,.65],[.723,1]],9);
  F.cor(linho).lofa([[.686,.992],[.831,1.064],[.866,.859],[.29,.6]],9,{t0:0,t1:0});
  F.cor('e19536',0,.19).lofa([[.27,.621],[.737,.837]],9);
  F.sai();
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
function tijelaNaPlaca(F,x,y,z,t,k){
  F.em(x,y,z,0,t,0,k);
  bloco(F,'deb376',0,0,0,1.448,2.02,.069);
  bloco(F,'b63425',-.246,-.603,.062,.865,.102,.061);
  for(let i=0;i<4;i++)bloco(F,'543338',0,.677-i*.281,.053,1.116-.13*(i%3),.084,.054);
  F.em(.347,-.542,.119,PI/2).cor('b5342c').lofa([[-.091,.24],[.064,.24]],9);F.sai().sai();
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
  pau(F,melaço,[x,y,z],[x,y+h,z],.076,6);
  F.em(x,y+h,z).cor(cor,.52,.146).chapa([[-.181,.217],[0,.947],[.181,.217],[0,-.076]],.15);F.sai();
}
function armario(F,w,k){
  const n=max(2,floor(w/1.54)),f=w/n;
  for(const v of D)bloco(F,madeira,v*(w*.5-.114),2.2,0,.265,4.49,1.62);
  for(let j=0;j<4;j++){
    const y=j*1.371+.116;
    bloco(F,j===3?'814b37':'b1714a',0,y,0,w+.12,.181,1.688);
    if(j===3)break;
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*f,A=i+2*j;
      if(k==='sacaria'||k==='silos')saco(F,x,y+.11,.12,.794,A%3===1?'a27147':'d9aa6d');
      else if(k==='papeis'||k==='carimbos'||k==='arquivo'){
        for(let m=0;m<1+A%4;m++)ordem(F,x,y+.111+m*.198,.16,.074*sin(m*5+x));
      }else if(A%3===0||k==='cestas')caixa(F,x,y+.086,.108,.839);
      else{
        const cor=A%2===0?'b76539':vidro;
        F.em(x,y+.088,.146).cor(cor).lofa([[0,.251],[.254,.46],[.695,.418],[.841,.18],[.973,.251]],9);
        F.cor('c8975c').lofa([[.915,.281],[1.01,.28]],8);
        F.sai();
      }
    }
  }
}
// Mobiliário encaixado em vãos de serviço além da pista.
function bancada(F,k,w,a){
  w=min(w-.38,9.72);
  const ampla=lim(w/5.16,.653,1);
  F.em(0,0,0,0,0,0,ampla);
  const l=w/ampla;
  if(k==='balanca'||k==='tintas'||k==='ordens'){
    mesa(F,l,1.08,0,1.841,'c58859');
    if(k==='balanca'){
      F.em(.13,1.076,.144);balanca(F);F.sai();
      ordem(F,-1.635,1.08,.416,.073,.717);selo(F,1.79,1.08,.37,.231);
    }else{
      bloco(F,'74433a',0,2.444,-1.283,3.236,3.923,.215);
      for(const v of D){
        for(let i=0;i<4;i++)ordem(F,v*l*.313,1.081+i*.225,.24,sin(i)*.18,1.178);
        tijelaNaPlaca(F,v*.754,3.39,-1.201,v*.14,.801);
      }
      F.em(0,1.08,.034).cor('282439').lofa([[-.015,.46],[.42,.53],[.63,.269],[.77,.287]],9);
      pau(F,'bb7b48',[0,.707,0],[.429,1.461,.051],.044);
      F.em(.416,1.41,.056,0,0,-.58).cor(linho).chapa([[0,0],[-.169,.465],[0,.932],[.147,.429]],.073);F.sai().sai();
      selo(F,-.881,1.08,.49);
    }
  }else if(k==='ceia'||k==='bancos'||k==='rancho'){
    mesa(F,l,1.171,-.426,1.53,'b8764c');
    mesa(F,l*.88,.581,.899,.492,'905735');
    const n=round(l/1.419);
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*l/n;
      tigela(F,x,1.169,-.047,.322,i%2?vidro:'a44330');
      if(i%2)F.em(x+.227,1.345,-.78,0,.23).cor('dc9138').bola(.433,.188,.247,8,4).sai();
    }
    F.em(-.681,1.163,-.792).cor(vidro).lofa([[0,.238],[.28,.287],[.454,.159],[.722,.218]],9);F.sai();
  }else if(k==='cama'){
    for(const v of D)bloco(F,madeira,v*(l/2-.188),1.84,-.761,.207,3.98,.216);
    for(const y of [.54,2.41]){
      mesa(F,l,y,-.21,1.689,'6b3e30');
      bloco(F,'dfbf81',0,y+.153,-.219,l-.72,.367,1.46);
      bloco(F,'9a3e34',.42,y+.331,-.18,l-2,.191,1.485);
      F.em(-l*.37,y+.424,-.18).cor('fff3cd').bola(.459,.243,.594,8,5).sai();
    }
  }else if(k==='guarda'||k==='arsenal'){
    bloco(F,madeira,0,1.829,-.244,l,.356,.81);
    bloco(F,'754630',0,.283,-.131,l,.476,1.21);
    for(const v of D)bloco(F,madeira,v*(l*.5-.253),1.264,-.331,.27,2.65,.253);
    for(let i=-2;i<=2;i++)lança(F,i*l*.18,.287,.243,3.58+.306*cos(i));
    for(const v of D){
      bloco(F,aco,v*.199*l,1.82,.271,.538,.207,.29);
      escudo(F,v*.199*l,1.437,.417,1.14,a?'9b3b35':'296879');
    }
  }else if(k==='barrica'){
    const n=floor(l/1.89);
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*1.86;
      tonel(F,x,0,0,1.082,i%2?'9a6435':'6d4037');
      if(i%2===1)saco(F,x,2.11,.057,.814);
    }
  }else if(k==='horta'||k==='lavar'){
    bloco(F,'67473d',0,.414,-.102,l,.881,1.78);
    bloco(F,'ab7354',0,.913,-.102,l+.097,.162,1.87);
    bloco(F,'4e4038',0,.998,-.102,l-.14,.044,1.659);
    for(let i=0;i<l*.94;i++){
      const x=(i+.64-l*.47)*.954;
      for(let j=0;j<6;j++)F.em(x,1.002,-.082,.34+.174*j,j*2.53).cor(['7a9d46','a29f39','547337'][j%3]).chapa([[0,-.076],[-.192,.419],[0,.923+.267*sin(i)],[.192,.468]],.066).sai();
      F.em(x,1.44,-.165).cor(i%3===0?'de6031':'edaf54').bola(.158,.178,.156,5,4).sai();
    }
  }else armario(F,l,k);
  F.sai();
}


// Acesso miconídeo. O relevo é uma parede de pedra contínua em faixas
// de larguras desiguais, com os cogumelos na soleira úmida entre elas.
const espécies=[
 ['e7873a','ffd792','ffe2b1'],['339a8a','a9f9bc','94d0a9'],
 ['9d3a39','ffb455','e8c891'],['519653','cdef6c','b1cd7e']
];
function cogumelo(F,x,y,z,k,t,esp,p,amplo=false){
  const [topo,borda,talo]=espécies[esp],l=amplo?1.07+.31*cos(p*2.63):.817+.283*abs(sin(t*1.43)),larg=p*.18;
  F.em(x,y,z,0,t,0,k);
  F.cor(talo,.04,.126).lofa([[-.162,.169],[.09,.182],[.39*l,.089,.11,larg],[.74*l,.109,.096,larg*1.61],[.81*l,.127,.124,larg*1.29]],7);
  F.em(larg*1.42,.698*l,0,-.067,0,-.067*p);
  const r=amplo?.423:.475;
  F.cor(borda,.11,.814).lofa([[-.018,.093],[.023,r*.574],[.082,r],[.126,r*1.032]],9,{t0:0,t1:0});
  F.cor(topo,.068,.248).lofa([[.123,r*1.028],[.204,r*.897],[.321,r*.673],[.369,r*.223]],9,{t0:0});
  if(k>1.32)for(let i=0;i<5;i++){
    const a=i*TAU/5,ra=r*.628;
    F.em(ra*cos(a),.318,ra*sin(a),0,0,0).cor(borda,0,.37).bola(.058,.026,.06,6,3).sai();
  }
  F.sai().sai();
}
function rocha(F,x,y,z,w,h,d,cor){
  const s=F.S.entre(-.42,.42)*w;
  F.em(x,y,z);
  F.cor(cor).lofa([[-.137,w*.857,d*.81,0,.07],[.16*h,w,d],
    [.72*h,w*.87,d*.77,s*.37],[h,w*.38,d*.57,s,-d*.066]],6);
  F.sai();
}
function toca(F,K,w,h,j,grupo,dy=0){
  const s=F.S,r=w*.5,ritmo=sin(j*2.17);
  const n=max(2,round(w/2.494)),k=lim((w-1.5)/6.4,0,1);
  const corta=grupo==='tunel',fundo=corta?2.168:3.671;
  const topo=corta?min(1.7,k*1.79):k*(grupo==='cozinheiro'?3.83:2.31);
  const altura=x=>x*dy;
  const linha=[];
  for(let i=0;i<=n;i++){
    const x=mist(-r,r,i/n),a=altura(x),u=i===0||i===n?0:1;
    const e=fundo*(1+u*s.entre(-.17,.27));
    const z=u*min(e,max(.04,(r-abs(x))*.586));
    linha.push([[x,a,0],[x,a,-z*.72],[x,a+.87+s.entre(-.19,.41),-z*.87],
      [x+u*s.entre(-.56,.65),a+3.3+s.entre(-.66,.65),-z*1.147],
      [x+u*s.entre(-.36,.41),a+h*.517+s.entre(-.64,.82),-z],
      [x+u*s.entre(-.756,.531),a+h*.754+s.entre(-.47,1.13),-z*.47],[x,a+h,0]]);
  }
  for(let i=0;i<n;i++)for(let b=0;b<6;b++){
    const cor=b===0?'43565a':b===1?'43615d':b===2?'3b5659':b===3?'38545e':b===4?'34495a':'243a48';
    F.cor(cor,.017,.094);
    const A=linha[i],B=linha[i+1];
    if(!b){
      K.em(0,0,0);K.M.copy(F.M);
      K.quad(A[0],B[0],B[1],A[1]);K.sai();
    }else F.quad(A[b],B[b],B[b+1],A[b+1]);
  }
  if(w<1.48)return;
  const total=corta?max(2,round(w/8.46)):1;
  const temLeito=j=>!(corta&&j%6===0)&&
    !(w/total>4.521&&(j%4===1||corta&&j%3===2));
  for(let i=0;i<n+2;i++){
    const x=r*1.74*((i+.5)/(n+2)-.5),L=min(w*.116,s.entre(.512,1.479));
    const z=min(fundo*.769,.52*(r-abs(x))),y=altura(x);
    // Nas covas plantadas as lajes ficam rasas e recuadas. Rochas
    // verticais só onde não há talos, fora da faixa das copas.
    const leito=temLeito(j+3*floor((x+r)*total/w));
    const alto=s.entre(.412,1.32)*(1+topo*.47);
    rocha(F,x,y-.07,-z*(leito?.805:.731),L,leito?.136+alto*.053:alto,
      z*(leito?.233:.611),i%3===1?'465654':'506e66');
    if(i%2===0&&j%3!==0){
      F.em(x,y+h,-min(.733,z*.355),PI);
      rocha(F,0,-.735,0,L*.625,s.entre(3.1,6.2),.596,'385064');F.sai();
    }
  }
  if(w<2.48)return;
  if(corta){
    // Perfil único por margem. Não interromper o leito de pedra entre saídas.
    // Cada trecho alterna entre fendas, leito de fungos e blocos altos.
    for(let i=0;i<total;i++){
      const centro=mist(-r,r,(i+.5)/total);
      F.em(centro,altura(centro),0);
      colonia(F,w/total,j+3*i,grupo,topo,fundo,dy,i===total-1);
      F.sai();
    }
  }else colonia(F,w,j,grupo,topo,fundo,dy,false);
}
function colonia(F,w,j,grupo,topo,fundo,dy,ponta){
  const s=F.S,r=w*.5,ritmo=sin(j*2.17),altura=x=>x*dy,corta=grupo==='tunel';
  const tipo=grupo==='arsenal'?3:grupo==='fonte'||grupo==='cozinheiro'?1:(j%3?1:2);
  const lado=j%3?-1:1;
  if(corta&&j%6===0)return;
  if(w>4.521&&(j%4===1||corta&&j%3===2)){
    for(let i=0;i<3;i++){
      const x=w*(.181-.158*i)*lado,y=altura(x)+2.851+i*1.16+.31*sin(j);
      const k=s.entre(.732,1.056),A=s.entre(-.19,.143),B=s.entre(-.15,.178);
      const z=min(fundo*.67,.37*(r-abs(x)));
      F.em(x,y,-z,A,.06*lado,B,k);
      const P=(v,h,larg)=>[sin(v)*larg,h+.111*cos(3.4*v+j),-1.07+(2.948-.159*i)*cos(v)];
      // Nervuras em leque crescem da trinca da parede para a borda ondulada.
      const raiz=[0,-.294,-fundo*.936],copa=[0,.646,-1.61];
      // O colo se prolonga até a pedra mais funda atrás da prateleira.
      pau(F,'567353',raiz,[0,-.486,-fundo*2.376],.19,6,.083);
      for(let q=0;q<12;q++){
        const l=(q-6)*.164,b=l+.164;
        const A=P(l,.049,1.39),B=P(b,.049,1.39),C=P(b,.179,1.36),D=P(l,.179,1.36);
        F.cor(q%2?'69874e':'769953',0,.167).tri(raiz,B,A);
        F.cor(i===1?'e9c562':'94dc89',0,.58).quad(A,B,C,D);
        F.cor(i===1?'835438':'467a5d',0,.158).tri(copa,D,C);
        if(q%2)pau(F,'cfcc7e',raiz,A,.052,4,.176);
      }
      for(const l of [-.984,.984]){
        const b=[raiz,P(l,.049,1.39),P(l,.179,1.36),copa];
        F.cor('597154').quad(...(l>0?b.reverse():b));
      }
      F.sai();
    }
    return;
  }
  const foco=!corta&&w>5.821&&j%5!==2;
  if(foco){
    const x=r*.198*lado,z=-min(1.41,.203*r);
    const tam=min(w*.268,2.56+(1+ritmo)*1.176+topo*.727);
    cogumelo(F,x,altura(x)-.016,z,tam,.142,tipo,.506*lado,true);
    if(w>7.3)cogumelo(F,-x*1.56,altura(-x*1.56)-.031,-min(1.175,w*.084),tam*.47,-.184,tipo,-.64*lado);
  }
  const nGrupo=foco?2:corta?2+j%3:3;
  for(let i=0;i<nGrupo;i++){
    const semente=sin(3.41*j+1.62*i);
    const trio=corta&&nGrupo===3;
    const eixo=trio?[-1.18,-.476,1.18][i]:i-(nGrupo-1)*.5;
    const x=foco?w*(i?-.043:-.209)*lado:lado*(eixo+semente*(trio?.043:.108))*min(1.434,w*.149);
    const m=min(w*.113,s.entre(.741,1.335)*(corta&&i===1?1.18:.824))*(foco?.706:trio&&i===0?.794:1);
    const z=foco?m*.521+.013:min((.59+.094*semente)*m+.026,s.entre(.715,.843))+
      (trio&&i===1?min(.407,.05*w):0);
    cogumelo(F,x,altura(x)-.016,-z,m,s.entre(-.23,.174),tipo===2&&i===2?0:tipo,s.entre(-.48,.43));
  }
}
function microbioma(cen,s,v,F,h){
  const j=v.i+3*s.id,w=v.w,q=w*.5;
  if(v.obra==='arsenal'&&w>3.7){
    const d=2.941;
    F.cor('506564').quad([-q,0,0],[q,0,0],[q,0,-d],[-q,0,-d]);
    F.cor('4a5252',0,0,9).quad([-q,0,-d],[q,0,-d],[q,h,-d],[-q,h,-d]);
    for(const i of D){
      const L=[[i*q,0,0],[i*q,0,-d],[i*q,h,-d],[i*q,h,0]];
      F.quad(...(i<0?L:L.reverse()));
      bloco(F,'4d5b5a',i*(q-.179),h*.5,-.21,.41,h+.13,.467);
    }
    F.cor('223640').quad([-q,h,0],[-q,h,-d],[q,h,-d],[q,h,0]);
    F.em(0,0,-1.362);bancada(F,'arsenal',w,2);F.sai();
    arco(F,q-.29,4.72,2.416,.31,'69735e');
    return;
  }
  toca(F,cen.salas[s.id].K,w,h,j,carga[2][s.id]);
}


function lume(F,x,y,z,s=1,c=luz){
  F.em(x,y,z,0,0,0,s);
  F.cor(aco,.26).lofa([[-.45,.12],[-.37,.29],[-.24,.26]],6);
  F.cor(c,0,2.36).lofa([[-.245,.21],[.24,.27]],6);
  F.cor(aco,.25).lofa([[.236,.348],[.318,.35],[.482,.112],[.62,.058]],6);
  for(const v of D)pau(F,madeira,[v*.184,-.279,.085],[v*.242,.27,.094],.031,4);
  F.sai();
}
// Marca da cozinha. Uma tigela e três fios de vapor no avental da casa.
function flâmula(F,x,y,z,s,cor='20616b',tom='f5c56c'){
  F.em(x,y,z,0,0,0,s);
  pau(F,cobre,[-1.2,1.6,0],[1.2,1.6,0],.074);
  for(const v of D)bloco(F,madeira,v*1.09,1.607,-.368,.128,.116,.763);
  F.cor(cor).chapa([[-.959,1.57],[-.959,-1.26],[0,-1.84],[.959,-1.26],[.959,1.57]],.051);
  for(const v of D)bloco(F,tom,v*.846,.193,.035,.04,2.66,.024);
  F.em(0,0,.07).cor(tom,0,.24).chapa([[-.673,-.142],[-.411,-.577],[.411,-.577],[.673,-.142]],.054);
  bloco(F,tom,0,-.667,0,.95,.096,.076);
  for(const r of [-.379,0,.379])F.cor(tom).curva([[r+.053,.04,0],[r-.069,.268,0],[r+.061,.53,0],[r-.017,.813,0]],.057,4);
  F.sai().sai();
}
// Alcova da cozinha e balcões de conferência. A abertura da frente segue
// o segmento livre da sala, a parede recua para receber o fundo da oficina.
function nicho(cen,s,v,F,h){
  const p=v.lote,a=cen.P.andar,d=p.recuo,b=v.w*.5,w=p.w*.5+.505,q=d+p.d+.34;
  const e=p.desvio;
  const livre=p.k==='carroca',altura=livre?1.53:h,cor=['cbac86','785952','394953'][a];
  if(livre)for(const q of D){
    for(let j=0;j<8;j++){
      const x=-3.55+j*.914;
      F.em(e+x,.013,-d-p.d*.5+q*1.514,0,-.06*sin(j*1.42));
      F.cor(j%2?'66412c':'72432c').lofa([[-.082,.591,.217],[.015,.567,.142]],6);
      F.sai();
    }
  }
  F.cor(['76533d','745054','4b575b'][a]);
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
  B.MARCOS.x10(cen,F,p);
  if(p.k==='armaria'){
    for(const t of D){
      bloco(F,'374538',t*4.233,3.644,-1.73,.369,7.602,.377);
      bloco(F,'87785a',t*4.233,5.758,.02,.296,.234,3.816);
      lume(F,t*4.233,5.114,1.589,1.178,'eff580');
      cogumelo(F,t*4.646,0,-.529,2.65,.096*t,1,t*.334);
      for(let j=0;j<4;j++)cogumelo(F,t*(4.746-j*.53),0,2.346+.145*cos(j),.865+.36*sin(j),0,3,t*.746);
    }
    arco(F,4.037,5.942,2.86,.526,'746a4a',14);
  }
  if(p.k==='cozinha'){
    bloco(F,'795241',-1.898,(7.791+h)*.5,-.956,2.149,h-7.771,2.37);
    fumaca(cen,F,p);
  }
  F.sai();
}
function janela(F,x,y,z,w,s,cor){
  F.em(x,y,z);
  bloco(F,madeira,0,0,0,w+.34,s+.38,.136);
  bloco(F,cor,0,.01,.069,w,s,.054,1.15);
  for(const u of [-.302,0,.302])bloco(F,'412c32',w*u,.002,.114,.068,s+.064,.077);
  for(const v of D)bloco(F,'5b3741',0,s*v*.217,.107,w+.037,.073,.064);
  bloco(F,'af7755',0,-s*.5-.17,.116,w+.43,.194,.465);
  F.sai();
}
function parede(cen,s,v,F,h,livre){
  const a=cen.P.andar,w=v.w,q=w*.5,k=v.modelo,tem=!!k;
  const mostra=livre&&(k==='horta'||k==='lavar'||!k&&!v.obra);
  const alto=livre?(mostra?v.i%3===0?2.196:1.43:6.81):h;
  const d=tem?2.85:0,n=max(1,round(w/(a===0?4.89:6.37))),mod=w/n;
  const cor=a===0?'d3ad83':'74616a',apoio=a===0?'96725b':'554556';
  if(tem){
    F.cor(['936042','705349'][a]).quad([-q,0,0],[q,0,0],[q,0,-d],[-q,0,-d]);
    for(const t of D){
      const L=[[t*q,0,0],[t*q,0,-d],[t*q,alto,-d],[t*q,alto,0]];
      F.cor(apoio,0,0,9).quad(...(t<0?L:L.reverse()));
    }
    if(!mostra){
      F.cor('623f35').quad([-q,alto,0],[-q,alto,-d],[q,alto,-d],[q,alto,0]);
      for(const t of D)bloco(F,madeira,t*(q-.21),alto*.497,-.17,.351,alto+.047,.429);
      bloco(F,'6e4732',0,5.476,-.201,w-.026,.372,.491);
    }
  }
  F.em(0,0,-d);
  F.cor(cor,0,0,a===0?0:9).quad([-q,0,0],[q,0,0],[q,alto,0],[-q,alto,0]);
  F.cor(apoio,0,0,10).quad([-q,-.103,.032],[q,-.103,.032],[q,1.12,.032],[-q,1.12,.032]);
  if(w<.38){F.sai();return;}
  bloco(F,'754b3c',0,1.18,-.027,w-.034,.228,.219);
  if(mostra){
    bloco(F,'816252',0,alto+.019,-.222,w-.083,.24,.568);
    if(w>4)for(const v of D)bloco(F,'9b7365',v*(q-.36),alto*.5,-.093,.376,alto+.19,.353);
    F.sai();
    if(k){F.em(0,0,-1.385);bancada(F,k,w,a);F.sai();}
    return;
  }
  const ordem=s.id+2*v.i;
  for(let i=0;i<n;i++){
    const x=-q+mod*(i+.5),j=i+ordem;
    const p=x-mod*.5+.173;
    if(i||w>2.7){
      bloco(F,a===0?madeira:'594e60',p,alto*.5,-.053,.309,alto+.012,.376);
      if(a===1){
        bloco(F,'8c7370',p,.431,.033,.443,.904,.341);
        bloco(F,'916b56',p,4.948,.102,.418,.351,.351);
      }
    }
    if(mod<2.84)continue;
    if(a===0){
      if(!livre){
        for(const t of D)pau(F,'74493b',[x+t*(mod*.5-.046)+.13,alto-.771,.06],[x+.139,alto-3,.06],.164,4);
        if(j%4!==1)janela(F,x+.129,6.795,.061,mod*(s.id===2?.329:.474),s.id===5?1.631:2.16,i%2?'ffbd73':'fff3bf');
        else flâmula(F,x+.139,6.69,.079,.878);
      }
      if(!v.obra&&!tem&&j%3===1)janela(F,x+.17,2.9,.034,mod*.416,1.89,'ffba69');
    }else{
      const y=4.56;
      if(mod>3.44){
        F.em(x+.119,0,.087);
        arco(F,mod*.47-.261,5.156,2.29,.247,'644d52',8);
        F.sai();
      }
      if(j%3===1)janela(F,x+.146,tem?5.3:y,.021,1.181,2.008,'80b6c6');
      else if(i%2&&!tem) {
        bloco(F,'5c3b32',x,3.271,.156,.21,.228,.65);
        lume(F,x,2.716,.433,.937);
      }
    }
  }
  if(a===0)for(const y of livre?[4.867,6.93]:[4.86,8.644,11.89])bloco(F,madeira,0,y,-.021,w-.031,.35,.347);
  else bloco(F,madeira,0,7.783,.047,w-.051,.37,.462);
  F.sai();
  if(k){
    F.em(0,0,-1.382);bancada(F,k,w,a);F.sai();
    if(k==='balanca'||k==='cama'||k==='ceia'||k==='tintas'){
      bloco(F,'653329',0,5.472,-.434,w-.17,.35,.51);
      for(const v of D)lume(F,v*min(3.87,q-.69),4.859,-.437,1.064);
    }
  }else if(v.obra&&w>2.18)flâmula(F,0,3.081,.484,.842,a?'9b3c31':'23616a');
}
function arco(F,w,y,h,b,cor,n=12){
  const v=(t,u)=>[sin(t)*(w+u),y+cos(t)*(h+u)];
  for(let i=0;i<n;i++){
    const a=PI*(i/n-.5),d=a+PI/n;
    F.cor(i%2?cor:'8a7064').chapa([v(a,0),v(a,b),v(d,b),v(d,0)],i%2?.42:.481);
  }
}
function passagem(F,w,a,i,j,n,h){
  const t=j===0||j===n,cor=a===0?'654035':a===1?'786162':'415056';
  if(a===2&&!t)return;
  for(const v of D){
    bloco(F,cor,v*(w-.094),h*.494,0,.294,h*1.03,.416);
    bloco(F,'705655',v*(w-.138),.512,0,.351,1.228,.586);
    bloco(F,cobre,v*(w-.124),4.482,0,.366,.264,.581);
  }
  if(a===0){
    for(const v of D)pau(F,'653322',[v*(w-.14),4.65,0],[v*.85,6.76,0],.23,4);
    bloco(F,'553337',0,6.693,0,2*w,.4,.491);
    if(t&&i===0&&!j)fachada(F,w,h,false);
  }else arco(F,w-.257,4.62,2.678,.312,cor);
  if(t)for(const v of D){
    bloco(F,aco,v*(w-.14),3.753,.331,.127,.14,.886);
    lume(F,v*(w-.149),3.212,.714,.9,a===2?'7ac288':luz);
  }
}
function laterais(cen,c,F,u,v,d,w,i){
  const a=cen.P.andar,t=yaw(c),n=a===2?1:max(2,round((v-u)/(a===0?8:7.8)));
  for(let j=0;j<n;j++){
    const m=mist(u,v,(j+.5)/n),[x,z]=centro(c,m,d*w),y=cota(c,m);
    F.em(x,y,z,0,t-d*PI/2);
    if(a===0)janela(F,0,3.422,.037,3.284,3.046,j%2?'fff2c4':'ffcd77');
    else if(a===1&&(j+d)%2===0)janela(F,0,4.56,.037,1.706,2.674,'81afce');
    else if(a===1)flâmula(F,0,4.05,.081,1.12,'924135');
    else toca(F,cen.salas[c.a].K,v-u,altura(2),3*i+(d<0?2:1),'tunel',d*(c.yb-c.ya)/(c.sb-c.sa-2.4));
    F.sai();
  }
}

// Aro de cultivo com composto e touceiras. O limite de madeira
// acompanha a área ocupada pelo canteiro e fica visível em todo o giro.
function leira(F,r,gruta){
  const borda=gruta?'365356':madeira;
  F.cor(borda).lofa([[-.087,r-.018],[.193,r],[.379,r-.048],[.341,r-.247],[.219,r-.284]],24,{t0:0,t1:0});
  F.cor(gruta?'4a7774':'99613b').lofa([[.128,r-.027],[.147,r+.001],[.209,r+.002],[.236,r-.038]],24,{t0:0,t1:0});
  F.cor(gruta?'354f45':'493632').lofa([[.134,r-.18],[.267,r-.182]],24,{t0:0});
  const d=gruta?r*.61:(r+2.014)*.5;
  for(let k=0;k<5;k++){
    const a=k*TAU/5+.1*sin(3*k),z=d+.067*cos(k*1.31);
    F.em(0,.244,0,0,a);
    cogumelo(F,0,0,z,k===1||k===3?1.05:.782,.119*k,(k+(gruta?1:0))%4,k%2?.76:-.81);
    cogumelo(F,.637,0,z-.093,.492,-.307,2,.43);
    if(gruta)cogumelo(F,-.838,0,z+.263,.657,.825,0,-.61);
    F.sai();
  }
}
function mobilia(cen,s,F){
  if(!s.id){
    F.em(s.aoi.x,s.aoi.y,s.aoi.z,0,s.aoi.eixo);
    if(cen.P.andar===2)rocha(F,0,0,0,.71,.62,.643,'486654');
    else{
      caixa(F,0,0,0,.707);
      ordem(F,0,.959,0,.258,.91);
    }
    F.sai();
  }else L.mobiliar(cen,s,F);
  if(s.saida)passagemBaixa(cen,s,F);
  for(const p of s.props){
    if(p.solto)continue;
    const i=F.p.length;
    F.em(p.x,p.y,p.z,0,p.rot);
    if(p.t==='lago')leira(F,p.r,cen.P.andar===2);
    if(p.luz){
      if(cen.P.andar===2)cogumelo(F,0,0,0,1.779,.041,s.id%2?3:1,.591);
      else{
        F.cor(aco).lofa([[-.137,.351],[.219,.35],[.316,.207],[p.luzY-.239,.129]],7);
        lume(F,0,p.luzY,0,.868);
      }
    }else{
      if(cen.P.andar===2){
        rocha(F,0,0,0,.744,.625,.726,'45766b');
        cogumelo(F,-.163,.181,0,1.146,.075,s.id%3+1,-.74);
        cogumelo(F,.353,.313,.354,.789,-.12,0,.86);
      }else if(p.t==='lago'){
        F.cor('845240').lofa([[-.042,1.951],[1.381,2.194]],12);
        F.cor('b38055').lofa([[1.301,2.271],[1.518,2.236],[1.581,2.001],[1.09,1.99]],12,{t0:0,t1:0});
        F.cor('63847f',.22).lofa([[1.283,2.063],[1.406,2.08]],12);
        for(const y of [.399,.972]){
          const r=1.986+y*.176;
          F.cor('304552').lofa([[y-.096,r-.11],[y-.066,r+.079],[y+.066,r+.089],[y+.094,r-.1]],12,{t0:0,t1:0});
        }
      }else if(p.t==='arvore'||p.t==='viga'||p.t==='biombo')saco(F,0,0,0,.866);
      else if(p.t==='coluna'||p.t==='pedra')caixa(F,0,0,0,.824);
      else tonel(F,0,0,0,.751);
    }
    F.sai();
    caber(F,p,i);
  }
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
  m.customProgramCacheKey=()=>'reboco-pustula-'+a;
  m.onBeforeCompile=function(s){
    ant.call(this,s);
    s.vertexShader='attribute vec3 parede; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=parede;');
    s.vertexShader=s.vertexShader.replace('vAux=aux;', 'vFace=parede; vAux=aux;');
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
  const piso=q.piso,before=piso.onBeforeCompile;
  piso.customProgramCacheKey=()=>'despensa-pustula-'+a;
  const p=q.s.plat[0];
  piso.onBeforeCompile=function(s){
    before.call(this,s);
    s.uniforms.uCanto={value:new T.Vector4(q.s.cx,q.s.cz,q.s.R,a)};
    s.uniforms.uLaje={value:new T.Vector4(p?.f.cx||0,p?.f.cz||0,p?.f.R||0,q.s.id)};
    const v=cen.lotes.find(o=>o.k==='carroca');
    s.uniforms.uCarro={value:v?new T.Vector4(v.x,v.z,sin(v.t),cos(v.t)):new T.Vector4(800,800,0,1)};
    const sacos=q.s.quebra;
    const lote=sacos[Math.floor(sacos.length*.485)];
    s.uniforms.uSaco={value:new T.Vector2(lote?.x??800,lote?.z??800)};
    s.fragmentShader='uniform vec4 uCarro,uCanto,uLaje; uniform vec2 uSaco;\n'+s.fragmentShader.replace('float ve=abs(n2',`
      float r=distance(vW.xz,uCanto.xy),d=distance(vW.xz,uLaje.xy);
      float pisada=1.-smoothstep(.25,1.13,r/uCanto.z);
      float detalhe=f2(vec2(q.x*1.15,q.y*13.6)+vec2(.18,.23*gr));
      float polpa=f2(vW.xz*.177+gr*.25);
      if(k==1)diffuseColor.rgb*=.782+.625*detalhe;
      float brilho=ponte?smoothstep(.28,.94,polpa)*.62:pisada;
      diffuseColor.rgb*=.874+brilho*.34;
      float lama=f2(vW.xz*.39+gr*.115)+gr*.151;
      if(uCanto.w>1.5){
        vec3 relva=mix(vec3(.034,.116,.066),vec3(.104,.184,.075),gr);
        vec3 terra=mix(vec3(.127,.072,.059),vec3(.206,.119,.085),polpa);
        vec3 massa=mix(terra,relva,smoothstep(.456,.676,lama-.164*pisada));
        float alto=mix(.885,.387,pisada);
        if(uLaje.w>3.5)alto*=.63;
        diffuseColor.rgb=mix(diffuseColor.rgb,massa*(.538+.942*f2(vW.xz*24.5)),alto);
        diffuseColor.rgb+=vec3(.021,.028,.019)*(.782+polpa);
      }else{
        vec2 pl=vW.xz-uCarro.xy;
        float X=dot(pl,vec2(uCarro.w,-uCarro.z)),Z=dot(pl,uCarro.zw);
        float trilho=Z-min(X+2.,0.)*min(X+2.,0.)*.086;
        float estrada=1.-smoothstep(.06,.278,abs(abs(trilho)-1.493)+.11*(gr-.5));
        estrada*=smoothstep(-14.,-10.,X)*(1.-smoothstep(2.,4.,X));
        float junto=max(1.-smoothstep(1.,6.,distance(uSaco,vW.xz)),1.-smoothstep(2.,5.,abs(trilho))*smoothstep(-14.,-10.,X)*(1.-smoothstep(2.,4.,X)));
        float barro=smoothstep(.623,.869,lama+.221*junto+.101*smoothstep(.721,1.,r/uCanto.z));
        float b=clamp(barro+.72*estrada+smoothstep(.76,.872,lama)*.38,0.,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.114,.057,.031)*(.542+.872*gr+.31*polpa-.29*estrada),b*.82);
      }
      if(uLaje.z>0.&&d<uLaje.z){
        float borda=abs(d-uLaje.z*.89);
        float filete=1.-smoothstep(.034,.098,abs(borda-.149));
        float medalha=1.-smoothstep(.11,.14,borda);
        vec3 alga=uCanto.w>1.5?vec3(.19,.383,.301):vec3(.53,.261,.079);
        diffuseColor.rgb=mix(diffuseColor.rgb,alga*(.64+.473*polpa),.72*filete+.213*medalha);
      }
      poca*=.12;
      float ve=abs(n2`).replace('totalEmissiveRadiance+=uVeia.rgb*veia','totalEmissiveRadiance+=diffuseColor.rgb*.095+uVeia.rgb*veia*.12');
  };
}
function fumaca(cen,F,p){
  if(!p.vapor)return;
  const [x,y,z]=p.vapor,g=new T.BufferGeometry(),pts=[];
  for(let i=0;i<21;i++)pts.push(i*.965,i/21,(26*i%21)*.186);
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const m=new T.ShaderMaterial({uniforms:{tempo:cen.tempo,foco:B.FOCO},transparent:true,depthWrite:false,
    vertexShader:`uniform float tempo; varying float alfa; uniform vec4 foco;
      void main(){
        float t=fract(position.y+tempo*.48);
        vec3 v=vec3(cos(position.x*3.+t)*.458,t*1.585,.42*sin(position.z*5.+t*.27)+t*.21);
        vec4 mv=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=min(104.,(118.+t*386.)/max(-mv.z,.1));alfa=.18*sin(3.14159*t)*smoothstep(3.,7.,-mv.z);
      }`,fragmentShader:`varying float alfa;
      void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.834,.62,alfa*(1.-smoothstep(.04,.49,d)));}`});
  const u=new T.Points(g,m);
  u.position.set(x,y,z).applyMatrix4(F.M);
  u.name='Vapor da sopa';cen.g.add(u);
}


const horas=[
  ['447ec1','93c9ee','ffdc98','a498a2','ffde9d','e1edff','af7860',3.09,1.23,.0114],
  ['121d37','2d3c57','406982','33445c','ffc078','bbc8f9','bd7a61',2.68,1.36,.023],
  ['081424','113747','3b695c','194956','9be4ea','a5dbeb','568979',2.83,1.37,.0183]
];
const altura=a=>[12.36,11.47,16.06][a];
const aoAr=(a,s)=>a===0&&[0,3].includes(s.id);
const piso=['94715b','756268','535b64'],trilho=['ae8264','74605c','555966'];
function sala(cen,s,F,K){
  const a=cen.P.andar,h=altura(a),livre=aoAr(a,s),u=cen.P.casa.salas[s.id];
  const pad=a===2?0:a===0&&[1,5].includes(s.id)?1:5;
  embasamento(cen,s,F);
  if(s.saida)pisoDaEscada(cen,s,K,pad,piso[a],a?'5c4a53':'755447',a?'896957':'925837');
  else L.esplanada(cen,s,K,piso[a],pad,['ba8c64','867771','566860'][a],['986546','896853','596875'][a],a===2?4:1);
  if(!livre){
    if(a!==2)forro(F,s,a,h);
    F.inv=true;cen.poligono(F,s.f,s.y+h,['562f2c','34283b','142e36'][a],0);F.inv=false;
  }
  if(a===2){K.o=0;K.cor(piso[a]);}
  for(const v of u.pain){
    recorte(cen,s,F,v,()=>{
      F.em(v.x,v.y,v.z,0,v.t+PI);
      if(v.saida)adega(F,v,h,a);
      else if(v.k)nicho(cen,s,v,F,h);
      else if(a===2)microbioma(cen,s,v,F,h);
      else parede(cen,s,v,F,h,livre);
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
  K.cor(trilho[a],t);K.o=12+(a===2?0:a===1?5:i===0?8:1);
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      F.cor(['54312c','39293b','132938'][a]).quad(teto(m[b]),teto(n[b]),teto(n[b+1]),teto(m[b+1]));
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
      for(const [r,h,R,H,cor] of [[0,0,.497,.027,'8d7764'],[.497,.027,.599,.294,'5d484b'],
        [.599,.294,.609,.681,'805c4d'],[.609,.681,4.12,2.98,'494148'],[4.12,2.98,7.74,9.08,'3c3840']]){
        const [u0,u1]=parte(u,r,h,R,H),[v0,v1]=parte(v,r,h,R,H),p=[u0,v0,v1,u1];
        F.cor(cor).quad(...(d>0?p:p.reverse()));
      }
    }
    const [x,z]=centro(c,u,w*d);
    recorte(cen,sa,F,{x,z,t:T},()=>{
      for(let j=0;j<3;j++){
        let p=b[j],q=b[j+1];
        if(a===2&&j===1){
          const p0=centro(c,u,d*w),p1=centro(c,v,d*w);
          F.cor('384c54');
          const P=[p0[0],cota(c,u),p0[1]],Q=[p1[0],cota(c,v),p1[1]];
          const R=[p,P,teto(P),teto(p)];
          F.quad(...(d===1?R:R.reverse()));p=Q;
        }
        const quad=[p,q,teto(q),teto(p)];
        F.cor(['ceb08c','655463','243843'][a],0,0,a===2?0:9).quad(...(d===1?quad:quad.reverse()));
      }
      laterais(cen,c,F,u,v,d,w,i);
    });
  }
  const n=max(2,round((v-u)/(a===0?8:a===1?7.8:11.3)));
  for(let j=0;j<=n;j++){
    const b=mist(u,v,j/n),[x,z]=centro(c,b);
    F.em(x,cota(c,b),z,0,t);
    passagem(F,w,a,i,j,n,h);
    F.sai();
  }
  for(const porta of [c.pa,c.pb])cen.cortina(porta);
}
B.CENARIOS.x10=class CasaPustula extends B.CENARIOS.x10{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    if(!P.casa)throw Error('Planta da casa não preparada');
    this.lotes=P.casa.lotes;
    this.cortes=P.salas.map(()=>[]);
    const a=P.andar,c=P.corr[0];
    const [topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=horas[a];
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,denL:den*.86,
      bruma:den,brumaL:den*.87,fh:a===0?1.21:2.31,dir:[-c.dz*.49-c.dx*.35,1.37,c.dx*.49-c.dz*.35],
      lua:[c.dx+c.dz*.36,.41,c.dz-c.dx*.36],tamLua:.081,sol:!a,corLua:luz,est:0,grade:{exp,sat:1.12}});
    this.k.luz=['ffd88f','ffbc6c','81ffc6'][a];
    for(const p of P.luzes){p.f=[.58,.94,.8][a];p.cor=[0xffa756,0xff934f,0x53fcca][a];}
    for(const p of this.lotes){
      const [x,z]=ponto(p,p.t,p.d*.5+.196);
      P.luzes.push({x,z,y:p.y+3.96,sala:p.id,f:a===2?2.36:.74,cor:[0xffb356,0xffb470,0xd7ff74][a]});
    }
  }
  sala({s,F,K}){sala(this,s,F,K);}
  ponte(c,i){corredor(this,c,i);}
  fundo(){
    this.mar.visible=false;
    if(this.P.andar){
      const F=new Forma(218);
      bloco(F,'352c39',0,min(...this.P.salas.map(v=>v.y))-5.67,-73,503,.67,492);
      const fundo=L.ancora(this,F);
      fundo.name='Subsolo da casa';fundo.castShadow=false;
    }
    for(const q of this.salas)preparar(this,q);
    if(!this.P.andar)aldeia(this);
  }
};
})(window.BT,window.THREE);

