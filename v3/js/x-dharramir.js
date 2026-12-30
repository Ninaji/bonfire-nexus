// Dharramir • o traçado parte das Portas de Peso e alcança o Qasr soterrado.
// As seis carretas e a roda no piso da feira pertencem à campanha.
// https://bonfiretales.com.br/mundo/regioes/dharramir/
(function(B,T){
'use strict';
const {Forma,geo,lim,mist,Sorte}=B,L=B.KITLOCAL;
const {bloco,pau,aro,centro,cota,yaw,caber,saida,empena}=L;
const {sin,cos,abs,min,max,hypot,sqrt,floor,ceil,atan2,PI,round}=Math,TAU=2*PI,D=[-1,1];
const madeira='5d3531',aco='253444',cobre='bc7545',luz='ffbd57',linho='fbe5ad';
const ponto=(u,t,d,l=0)=>[u.x+d*sin(t)+l*cos(t),u.z+d*cos(t)-l*sin(t)];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const carga=[
 ['fiscal','conselho','oleiros','chafariz','vigia','sacos','elevador'],
 ['ancoragem','escora','cabos','reserva','levantamento','sacos','alçapao'],
 ['selo','tabletas','guarda','vasos','arquivo']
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
      if(k!=='arquivo')return 5.19*larg-7.13*abs(abs(camera)-.404)+1.1*a-2.8*max(0,.65-larg)-12*max(0,abs(camera)-.47);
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
      if(k==='lindwurm'){
        // Comparar o cone visível de cada ângulo da boca do nicho.
        // O selo fica à direita do focinho. As espiras sobem à esquerda.
        const centro=[-3.29,-2.274,-1.464,1.295,4.655];
        for(const desvio of [0,-.7,.7,-1.4,1.4,-2,2,-2.54,2.54,-3.22,3.22,-3.7,3.7]){
          const livre=folga(desvio);
          if(livre<.25)continue;
          let pontos=nota(v)*.413-.33*abs(desvio)-2.735*max(0,abs(desvio)-2.55);
          for(const distancia of [5.699+s.R*.55,6.59]){
            const u=entrada,m={x:s.cx-u.dx*distancia,z:s.cz-u.dz*distancia};
            const lateral=(m.x-v.x)*cos(v.t)-(m.z-v.z)*sin(v.t);
            const frente=(v.x-m.x)*sin(v.t)+(v.z-m.z)*cos(v.t);
            if(frente<2.377){pontos-=30;continue;}
            const Q=recuo+d*.5-.469;
            for(const x0 of centro){
              const l=((x0+desvio)*frente-Q*lateral)/(Q+frente);
              const [x,z]=ponto(v,v.t,Q,-desvio-x0);
              const ang=atan2((x-m.x)*u.dz-(z-m.z)*u.dx,(x-m.x)*u.dx+(z-m.z)*u.dz);
              pontos+=lim(v.w*.5-abs(l)-.523,-2,1.191)+12*lim(.691-abs(ang),-.132,.049);
            }
          }
          if(!melhor||pontos>melhor.pontos)melhor={v,recuo,desvio,livre,pontos};
        }
        continue;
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
    Object.assign(v,{k,lote:p});P.medina.lotes.push(p);
  };
  const rumo=yaw(entrada),fundo=atan2(s.fx,s.fz);
  const a=P.andar;
  if(!s.id){
    const [nome,w,d]=[['canhao',12,6.4],['ancoras',12.8,6],['lindwurm',12.2,5.8]][a];
    loja(nome,w,d,rumo+(a===1?-1:1)*.74);
  }
  if(a===2&&s.tipo==='arena')loja('arquivo',14.6,7,rumo);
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
    [['balanca','sacas'],['mesa','vasos'],['oleiro','forno'],['palma','vasos'],['vigia','armas'],['mercado','fardos'],['sarilho','tabuas']],
    [['roda','fardos'],['macaco','vasos'],['sarilho','tabuas'],['sacas','vasos'],['vigia','roda'],['fardos','tabuas'],['macaco','armas']],
    [['armas','sacas'],['escriba','arquivo'],['vigia','tablet'],['vasos','escriba'],['arquivo','tablet']]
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
  // Plantas, postos e fontes já possuem as suas áreas reservadas.
  const anteriores=[...new Set([...P.cel.values()].flat())];
  const medina=P.medina={lotes:[],salas:[]};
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


const marfim="ffdf96",turquesa="127677",tijolo="a94e2f",azul="174458",arcada="b56436";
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
function pavilhao(F,w,H,D0,k,cor,rua=true,longe=false){
  // Nas casas afastadas, o caixilho aparece como silhueta. Não há
  // necessidade de subdividir os quadros nem de modelar cada veneziana.
  const janela=longe?janelaDistante:muxarabi;
  const W=w*.5, tom=k%3===0?turquesa:k%3===1?'bc3e2c':'65324b';
  bloco(F,cor,0,(H-2.83)*.5,-D0*.5,w,H+2.83,D0);
  bloco(F,'f0c07b',0,H-.281,-D0*.5,w+.27,.288,D0+.27);
  const n=max(1,round(w/3.3));
  const y=H-2.36;
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*w/n;
    janela(F,x,y,0,min(1.49,w/n*.53),1.96,(k+j)%4,tom);
    if((k+j)%4===0)bloco(F,madeira,x,H-.419,.28,.212,.22,.741);
    if(rua&&H>7.75&&j!==0)janela(F,x,y-3.894,0,min(1.21,w/n*.54),1.8,(k+j+1)%4,marfim);
  }
  F.em(0,0,-D0-.014,0,PI);
  for(let i=0;i<min(n,3);i++){
    const x=(i+.5-min(n,3)*.5)*min(3.14,w/min(n,3));
    janela(F,x,H-2.819,.071,1.13,2.156,true,marfim);
  }
  if(H>6.291)bloco(F,k%3===0?turquesa:'93452c',0,H-4.251,0,w-.11,.328,.229);
  F.sai();
  for(const u of D){
    F.em(u*w*.5,0,-D0*.5,0,u*PI/2);
    janela(F,0,H-2.57,.064,min(1.533,D0*.438),1.847,k%2===1,tom);
    if(H>6.428)janela(F,.196,1.592,.064,1.137,1.674,true,tom);
    bloco(F,'b36a39',0,-.647,.079,D0-.473,.325,.316);
    bloco(F,'ebbb73',0,H-3.986,.05,D0*.838,.186,.21);F.sai();
  }
  if(k%4===0&&H>8.3)pano(F,w*.743,H-1,-.032,1.413,tom,'f1a74a');
  if(k%3===0&&w>5)cupula(F,w*.12,H,-D0*.46,min(D0*.395,w*.335),min(D0*.389,w*.348),k%2?'df9749':'ce5526');
  else{
    const f=max(2,round(w/1.63));
    for(let i=0;i<f;i++)bloco(F,cor,(i+.5-f*.5)*w/f,H+.21,-.28,.71,.638,.618);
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
function medina(cen){
  const F=new Forma(33), P=cen.P,S=new Sorte(111);
  const X=(min(...P.salas.map(s=>s.cx))+max(...P.salas.map(s=>s.cx)))*.5;
  const Z=(min(...P.salas.map(s=>s.cz))+max(...P.salas.map(s=>s.cz)))*.5;
  const R=max(...P.salas.map(s=>hypot(X-s.cx,Z-s.cz)+s.R))+38;
  const y=min(...P.salas.map(s=>s.y))-11.46;
  {
    bloco(F,'c98548',X,y-.413,Z,730,.81,720);
    const n=36,w=2*R*Math.tan(PI/n);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      F.em(X+R*sin(a),0,Z+R*cos(a),0,a+PI);
      const H=11.82+.336*sin(i*1.71)+.031*i;
      bloco(F,'ac5d3d',0,(H+y)*.5,0,w+.123,H-y+.15,6.2);
      bloco(F,'d48848',0,H-.663,3.228,w-.047,.467,.512);
      for(let j=0;j<10;j++)bloco(F,'bc6f43',(j-4.5)*w*.1,H+.582,2.592,w*.059,1.63,1.73);
      if(i%3===0){
        F.em(.1,0,5.323);
        pavilhao(F,11.43,22.49+5.22*sin(i*.81),10.675,i,cal[i%4],true,true);
        bloco(F,'894631',0,(y-2.64)/2,-5.337,11.569,abs(y)-2.353+.173*sin(i),10.79);
        F.sai();
      }
      F.em(0,y,-59.27,0,.23*sin(i),0,[1.84,1,1.31]);
      const h=38.5+13.73*cos(i*.7)+17.81*sin(i*2.95);
      F.cor(i%2?'a95937':'bf6f4d').lofa([[-1.43,32],[h*.64,23],[h*.78,15.473],[h,6.14+3.33*cos(i)]],7);
      F.sai().sai();
    }
  }
  // Os quarteirões baixos prolongam as casas que margeiam as praças.
  const abertos=[];
  for(let g=0;g<4;g++)for(let i=0;i<109;i++){
    const x=X+S.entre(-R,R),z=Z+S.entre(-R,R);
    const r=7.51+S.n()*2.27, d=hypot(x-X,z-Z);
    if(cen.sinais.poco&&hypot(x-cen.sinais.poco.x,z-cen.sinais.poco.z)<r+cen.sinais.poco.r*1.46+4.746)continue;
    if(d>R-r-2||P.formas.some(f=>geo.sd(f,x,z)<r+6.68)||cen.lotes.some(p=>hypot(x-p.x,z-p.z)<r+p.r+.53)||
       abertos.some(p=>hypot(p.x-x,p.z-z)<r+p.r+.51))continue;
    const k=abertos.length,t=atan2(X-x,Z-z)+.16*sin(k);
    const H=5.33+1.68*cos(i)+7.516*d/R+3.742*S.n();
    F.em(x,0,z,0,t);
    const w=r*1.392;
    const pe=cal[(k+4)%6],H0=1.927+.116*cos(k);
    bloco(F,pe,0,(y+H0)*.5,0,w+.86,H0-y+.13,w-.161);
    for(let j=0;j<3;j++){
      const h=H0-1.423-j*3.047-.231*sin(k);
      bloco(F,j===0?'a44c31':'ae5f34',0,h,0,w+1.173,.318,w+.38);
      for(const l of D){
        bloco(F,'935333',l*w*.38,h-1.44,0,.886,2.709,w+.162);
      }
    }
    F.em(0,y,w*.277,.094*sin(k),.072*cos(k));
    F.cor(k%2?'d28645':'cd8749').lofa([[-.651,w,1.247*w],[2.252,w*.914,w*.906],[5.87+.846*cos(k),w*.632,w*.317]],8);
    F.sai();
    F.em(-w*.066,2.012,w*.441);
    pavilhao(F,w*.909,H-2.012,w*.845,k,cal[(k+1)%cal.length],true,true);
    F.sai().sai();abertos.push({x,z,r});
  }
  L.ancora(cen,F).name='Terraços de Dharramir';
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
function estante(F,w,k){
  const W=min(w-.52,7.93),m=max(2,floor(W/1.48));
  const t=k==='arquivo'?5:k==='tablet'?4:3;
  for(let i=0;i<=m;i++)bloco(F,'5b302c',(i/m-.5)*W,.53*t,0,.14,t*1.06+.2,.781);
  for(let j=0;j<t;j++){
    const y=.122+1.06*j;
    bloco(F,'a7683c',0,y,.02,W+.183,.186,.92);
    for(let i=0;i<m;i++){
      const x=W*((i+.5)/m-.5);
      if((i+3*j)%7===3)continue;
      if(k==='arquivo'||k==='tablet'||(j+i)%4===0){
        for(let v=0;v<3;v++)bloco(F,v===1?'c65b39':'cb8751',x,y+.194+.201*v,0,W/m-.423,.19,.768);
        bloco(F,marfim,x+.081,y+.184,.397,.143,.138,.035);
      }else{
        for(let v=0;v<3;v++){
          const z=.434+.021*v;
          F.em(x+.35*(v-1),y+.254+(v===1?.341:0),0,PI*.5);
          F.cor(v===2?'ddab66':'efe0ac').lofa([[-.397,.155],[z,.155]],7);
          F.cor(v===0?'47223c':'9f4537').lofa([[z-.039,.161],[z+.067,.14]],7);F.sai();
        }
      }
    }
  }
  bloco(F,madeira,0,t*1.06+.14,.02,W+.28,.201,1.02);
}
function banca(F,w,k,a){
  if(k==='sacas'||k==='fardos'){
    caixa(F,-.722,0,-.14,.91);saco(F,.784,0,.296,1.1);saco(F,.627,0,-.884,.918);
    if(k==='fardos')caixa(F,-.71,1.228,-.123,.684,'875336');
    else saco(F,-1.17,0,1.011,.618);
  }else if(k==='vasos'||k==='oleiro'||k==='mercado'){
    mesa(F,min(w-.79,5.926),1.214,-.246,1.317,'c28245');
    for(let j=0;j<3;j++)anfora(F,j-1,1.216,-.302,.65+.088*sin(j*4.9),[turquesa,tijolo,'cf944d'][j]);
    anfora(F,.548,.012,1.007,1.15,'ae5034');anfora(F,-.705,0,.986,.86,'f4c78a');
  }else if(k==='forno'){
    F.cor('bc653b').lofa([[-.275,1.591],[1.786,1.553],[2.735,.699],[3.613,.667]],9);
    F.cor('e69551').lofa([[3.427,.702],[3.646,.812],[3.689,.563]],9);
    F.em(0,.261,1.449).cor('2b161a').chapa([[-.608,-.36],[.608,-.36],[.568,.56],[0,.907],[-.567,.56]],.193);F.sai();
    ferradura(F,0,.707,1.47,.633,.51,.176,'a5482f','efaf66',6,.231);
  }else if(k==='palma')palmeira(F,0,0,0,.79,6.1);
  else if(k==='arquivo'||k==='tablet')estante(F,w,k);
  else if(k==='armas'||k==='vigia'){
    for(const d of D){
      bloco(F,madeira,d*1.457,1.281,-.378,.179,2.582,.254);
      bloco(F,madeira,d*1.457,.123,-.17,.297,.295,1.181);
    }
    for(const y of [.32,2.21])bloco(F,'a35a36',0,y,-.447,3.396,.153,.279);
    for(let j=0;j<4;j++)lança(F,-.306+.425*j,.023,-.211,3.162+.21*sin(j*3.61));
    escudo(F,-.943,1.194,.097,1.199,a===1?'a33e2b':'124553');
    if(k==='vigia'){
      F.em(.557,.607,.589,0,-.125);F.cor('a43524').lofa([[-.61,.572],[-.486,.651],[.567,.647]],10);F.cor(marfim).lofa([[.557,.682],[.685,.63]],10);
      for(let j=0;j<11;j++)pau(F,'f6b661',[.649*sin(j*TAU/11),-.46,.649*cos(j*TAU/11)],[.651*sin((j+1)*TAU/11),.563,.651*cos((j+1)*TAU/11)],.037,4);
      F.sai();
    }
  }else if(k==='roda'||k==='sarilho'||k==='macaco')sarilho(F,w,k);
  else if(k==='tabuas'){
    for(let j=0;j<3;j++)for(let d of D)bloco(F,j%2?'8b5034':'b87038',0,.206+j*.423,d*.274,3.745-.158*j,.403,.464);
    for(const d of D)bloco(F,aco,d*1.018,.66,.012,.2,1.336,1.13);
  }else{
    mesa(F,min(w-.66,5.921),1.226,0,1.89,'c47c3b');
    if(k==='balanca'){F.em(0,1.225,0,0,0,0,.948);balanca(F);F.sai();}
    else{
      ordem(F,-.572,1.223,-.229,.415);
      ordem(F,.84,1.222,.281,-.029,.85);
      selo(F,-.127,1.227,.574,.269);
      if(w>5.2)anfora(F,-1.525,1.227,.061,.73,'ba6033');
    }
  }
}
function feira(cen,s,v,F,h){
  const w=v.w,r=w*.5,j=(s.id*3+v.i)%6,k=v.modelo,tem=!!k;
  if(w<.025)return;
  const via=cen.P.corr[0],o=(v.x-via.ax)*via.dx+(v.z-via.az)*via.dz;
  const lado=(v.x-via.ax)*via.dz-(v.z-via.az)*via.dx;
  const desembarque=s.id===1&&o<via.sb+4.846&&abs(lado)<w*.5+8.65;
  if(!tem&&(w<3.28||j%3===0||!s.id&&j%2||desembarque)){
    const alc=1.15+.037*j;
    bloco(F,'cd8652',0,(alc-12)*.5,-.353,w,12+alc,.701);
    bloco(F,'f2b766',0,alc+.022,-.34,w-.024,.236,.791);
    if(w>4.73){
      for(const d of D)bloco(F,'bf6844',d*(r-.427),.796,-.359,.496,1.779,.839);
      if(j===3&&!desembarque)palmeira(F,0,-9.94,-2.269,1.34,14.79);
    }
    return;
  }
  const y=tem?3.48:0,H=6.016+j*.661+(s.id===4?2:0)+.061*sin(v.t+v.i)+.063*s.id;
  F.em(0,0,-y);
  pavilhao(F,w-.015,H,4.293,j,cal[j],!tem);
  if(!tem&&H>6.437&&w>2.48){
    F.em(.08,.081,.123);
    F.cor('62342d').chapa([[-.921,-.117],[.921,-.117],[.921,2.331],[.68,2.694],[0,3.121],[-.688,2.694],[-.921,2.331]],.251);
    ferradura(F,0,2.36,.094,.938,.77,.19,'99583d','d99252',8,.238);
    for(const d of D)bloco(F,'cb8a43',.95*d,1.102,.117,.15,2.48,.147);
    F.sai();
  }
  bloco(F,'be623d',0,-7.52,-2.139,w-.019,9.597,4.205);
  F.sai();
  if(tem){
    bloco(F,'936048',0,-6.03,-y*.5,w,12.06,y);
    const yy=4.736;
    for(const v of D){
      bloco(F,madeira,v*(r-.26),2.227,-.392,.228,4.551,.212);
      pau(F,'9a6736',[v*(r-.26),2.919,-.392],[v*(r-.26),4.13,-1.671],.149,4);
    }
    const t=k==='vigia'||s.id===2?'9e382c':k==='balanca'||s.id===3?turquesa:j%2?'a53a29':'593558';
    if(k!=='palma'&&k!=='forno'){
      const l=w-.508,prof=3.151;
      pano(F,l,yy,-3.529,prof,t,s.id===4?'edeac3':'f4c365',.657);
      if(w>10.7&&k!=='vigia'&&k!=='mercado'){
        F.em(-l*.345,0,-1.685,0,.111,0,.46);sarilho(F,5,'guincho');F.sai();
      }
    }
    else bloco(F,madeira,0,4.482,-.421,w-.328,.231,.289);
    F.em(0,0,-1.731);banca(F,w,k,0);F.sai();
  }
}

function lume(F,x,y,z,s=1,c=luz){
  F.em(x,y,z,0,0,0,s);
  F.cor(aco,.26).lofa([[-.45,.12],[-.37,.29],[-.24,.26]],6);
  F.cor(c,0,2.36).lofa([[-.245,.21],[.24,.27]],6);
  F.cor(aco,.25).lofa([[.236,.348],[.318,.35],[.482,.112],[.62,.058]],6);
  for(const v of D)pau(F,madeira,[v*.184,-.279,.085],[v*.242,.27,.094],.031,4);
  F.sai();
}
// A parede recua conforme a posição disponível sem reduzir a área de combate.
function nicho(cen,s,v,F,h){
  const p=v.lote,a=cen.P.andar,d=p.recuo,b=v.w*.5,w=p.w*.5+.505,q=d+p.d+.34;
  const e=p.desvio;
  const livre=!a,altura=livre?1.313:h,cor=['c78956','754943','86573f'][a];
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
  B.MARCOS.qasr?.(cen,F,p);
  if(p.k==='ancoras'){
    pesos(cen,F,p);
    colunaDeLuz(cen,F,-.207,9.718,-1.254,8.796,2.236,.38,.449);
    // A última fiada da rua repousa nos pranchões partidos. O rasgo central
    // permanece aberto por trás da roda, da viga central até a parede.
    for(const d of D){
      bloco(F,'754535',d*4.36,(h+8.494)/2,-.242,5.17,h-8.412,5.11);
      bloco(F,'ab673b',d*4.509,8.78,2.146,4.671,.715,.576);
      pau(F,'8c5635',[d*1.94,8.707,2.461],[d*4.233,h-.229,2.403],.224,4);
    }
    bloco(F,'ad7446',0,9.571,1.274,3.667,.793,1.83);
    bloco(F,'bf8650',0,(h+9.913)*.5,-.549,3.788,h-9.822,6.103);
    bloco(F,'ffdf83',-.322,9.788,-1.464,2.531,.265,2.861,1.26);
  }
  if(p.k==='lindwurm'&&p.focinho){
    // Grés rompido em volta do dorso. As pedras maiores saem da parede.
    F.em(-3.12,0,-.187).cor('754432').lofa([[-.213,3.25,2.693],[.216,3.087,2.556],[.56,2.549,2.281]],11,{e:3}).sai();
    F.em(-2.863,.101,.016,.038,-.126).cor('442b28').lofa([[-.117,2.716,2.071],[.556,2.542,1.923]],8).sai();
    for(let j=0;j<15;j++){
      const a=TAU*j/15,x=-3.09+2.567*cos(a),z=2.297*sin(a);
      const r=.54+.192*cos(j*4.178),h=(.51+.34*cos(j*2.161))*(z>1.45?.69:1.34);
      F.em(x,.278,z,.12*cos(j),-a,.34-.08*cos(j));
      F.cor(['b06637','985239','cf8742','925036'][j%4]).lofa([[-.628,r*1.17,r*1.34],[.12,r,r*1.23],[h,r*.584,r*.76,.072]],5);F.sai();
    }
    for(const [x,y,z,r] of [[-5.818,.12,-2.379,.81],[-5.727,.12,1.924,.667],[-2.773,.01,2.699,.781],[-.189,.005,1.987,.625],[.666,0,.235,.934]]){
      F.em(x,y,z,0,x*.86).cor('e09e56').lofa([[-.121,r,r*.87],[.317,r*.456,r*.388]],6).sai();
    }
    sopro(cen,F,p);
  }
  F.sai();
}
// Cuba de oficina. Uma calha baixa marca o contorno físico. As seis
// chapas de apoio retomam os encaixes de bronze das roldanas da feira.
function cubaDeOficina(F,r){
  if(r<=2.271)return;
  F.cor('734537').lofa([[-.048,r-.09],[.112,r],[.334,r-.073],[.442,r-.247],[.212,r-.35]],24,{t0:0,t1:0});
  F.cor(aco,.19).lofa([[.224,r-.052],[.274,r-.021],[.34,r-.026],[.404,r-.144],[.445,r-.246]],24,{t0:0,t1:0});
  F.cor('286f79',.29,.07).lofa([[.203,r-.18],[.291,r-.19]],24,{t0:0});
  for(let i=0;i<6;i++){
    const t=i*PI/3;
    F.em(0,0,0,0,t);
    {
      const w=r-2.2;
      if(w>.32){
        const z=2.11+w*.5;
        bloco(F,aco,0,.293,z,.252,.128,w+.252);
        bloco(F,'b17240',0,.363,z,.126,.038,w+.147);
      }
    }
    F.em(0,.398,r-.196);
    F.cor(cobre,.19).lofa([[-.112,.17],[.046,.181],[.101,.123]],8);
    F.cor(aco,.14).lofa([[.083,.073],[.139,.061]],6);
    F.sai().sai();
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
    if(p.t==='lago')cubaDeOficina(F,p.r);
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



// Corte em trompa de alvenaria. O rodapé permanece entre a câmera de
// retorno e o subsolo mesmo quando a parede superior fica em transparência.
function embasamento(cen,s,F){
  const a=cen.P.andar;
  const ring=(d,h)=>geo.afasta(s.f,d).map(q=>[q[0],s.y+h,q[1]]);
  let r=ring(0,-.017);
  for(const [x,y,cor] of !a?[[.127,-.084,'e99b42'],[.144,-.482,'b75127'],[.148,-.622,'db8441'],[.149,-16.183,'915335']]:[[.54,-.054,a===2?'485257':'80614e'],[.62,-.313,'624447'],[.724,-.84,'785042'],[5.77,-3.65,'433239'],[9.11,-10.18,'40323b']]){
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
  const {x,z}=s.saida,y=cen.P.altura(x,z)-.092,a=cen.P.andar;
  F.em(x,y,z,0,atan2(s.fx,s.fz)+PI);
  for(const d of D){
    const u=d*2.802;
    bloco(F,a?'844a33':'c57643',u,2.24,0,.793,4.739,.991);
    for(const j of [0,1,2,3])bloco(F,j%2?'a46436':'da8851',u,.296+j*1.13,0,.951,.287,1.093);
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
  ferradura(F,0,4.612,0,2.326,2.113,.718,a?'1f766f':'a74930',a?marfim:'eeae63',12,1.084);
  if(a){
    F.em(0,7.288,.388,0,0,PI/4).cor(azul).caixa(1.643,1.643,.811);
    F.cor(marfim,.26,.26).caixa(1.272,1.272,.846);F.cor(vidro).caixa(1.148,1.148,.899);F.sai();
    F.em(0,7.288,.941,PI/2).cor('df943d',.32,.35).lofa([[-.147,.341],[.093,.344],[.201,.176]],8);F.sai();
  }else{
    bloco(F,madeira,0,7.173,.112,7.231,.377,.536);
    for(const d of D){
      pau(F,'e8b86e',[0,7.403,.266],[d*2.83,4.621,.248],.124,6);
      F.em(d*2.881,7.155,.103,PI*.5).cor('683b33').lofa([[-.316,.479],[.384,.479]],12);
      F.cor(cobre,.45).lofa([[.37,.364],[.469,.349]],10);F.sai();
      pau(F,'d38542',[d*3.271,7.314,.095],[d*3.271,1.172,.095],.084,5);
      bloco(F,'72422d',d*3.284,1.018,.124,.327,.458,.49);
    }
  }
  F.sai();saida(cen,s,a?0xffd476:0x7dffdf);
}
function acesso(F,v,h,a){
  const r=v.w*.5,{esq,dir}=v.saida,H=a?h:7.73;
  function painel(x,b,y0,y1,c){if(b>x)F.cor(c,0,0,c==='271c25'?0:9).quad([x,y0,0],[b,y0,0],[b,y1,0],[x,y1,0]);}
  const fundo=a?'8b654d':'bf7240';
  painel(-r,esq,-.067,6.137,fundo);painel(dir,r,-.067,6.137,fundo);
  painel(esq,dir,-.067,6.137,'271c25');painel(-r,r,6.137,H,fundo);
  for(const y of [6.139,H-.357])bloco(F,a?'7b4d3d':'944837',0,y,.02,v.w-.026,.484,.43);
  for(const x of [esq,dir])if(abs(x)<r-.159)bloco(F,'b17a48',x,3.028,.091,.384,6.188,.284);
}
function passagem(F,w,a,i,j,n,h){
  const borda=j===0||j===n, out=i===0&&!j;
  if(!a&&!borda)return;
  if(!a&&!out&&(i===4||i===1||i===3))return;
  if(!a&&j===n&&i>0)return;
  const r=w-.036,y=a===1?4.591:5.25, tom=a===1?'604234':a===2?'1d6965':'ad5332';
  for(const d of D){
    const x=d*(r+.115);
    bloco(F,a===1?'693c2c':'b86336',x,(y-.43)*.5,-.032,.484,y+1.051,.847);
    for(const [m,k] of [[.39,.971],[y-.244,.476],[y+.078,.196]]){
      bloco(F,a===1?'4f3d3a':'dc9252',x,m,.008,.684,k,1.076);
    }
    if(a===1){
      for(const b of D)pau(F,'89543c',[x,2.152,b*.343],[x,-.22,b*1.479],.171,4);
      bloco(F,'2f3033',x,2.185,0,.559,.408,.993);
    }
    if(!a){
      const H=out?10.56:7.462;
      const X=d*(w+1.388);
      bloco(F,'c36c40',X,(H-12)*.5,0,2.26,H+12,2.866);
      cornija(F,X,H,0,2.548,3.191);
      for(const lado of D){
        for(const cota of [1.217,3.473,H-1.41])bloco(F,cota>3.9?'9f5833':'a65332',X,cota,lado*1.461,2.279,.274,.263);
        if(!out){
          F.em(X,4.771,lado*1.441,0,lado>0?0:PI);muxarabi(F,0,0,0,1.23,1.907,true,turquesa);F.sai();
        }
      }
      F.em(X,0,0,0,-d*PI/2);
      for(const j of [2.071,4.221,6.636])muxarabi(F,0,j,1.128,1.112,1.032,true,marfim);
      F.sai();
      if(out){
        muxarabi(F,X,7.54,1.421,1.12,2.374,true,marfim);
        F.em(X,7.54,-1.431,0,PI);
        muxarabi(F,0,0,0,1.12,2.37,false,turquesa);
        F.sai();cupula(F,X,H+.219,0,1.131,1.549,turquesa);
      }
    }
  }
  if(a===1){
    bloco(F,'633b31',0,h-.794,0,2*w+.57,1.125,.743);
    bloco(F,aco,0,h-1.383,0,.647,.168,.861);
    for(const d of D){
      pau(F,'a26640',[d*r,4.708,0],[d*.732,h-1.132,0],.359,4);
      bloco(F,'583526',d*(r+.116),(y+h)*.5,.011,.416,h-y,.619);
    }
  }else{
    const m=out?9.331:7.812;
    ferradura(F,0,y+.112,0,r-.117,m-(y+.112),.571,tom,marfim,12,1.022);
    if(!a&&out){
      bloco(F,'be7a44',0,9.896,0,w*2+.687,.51,.811);
      F.em(0,9.79,-.664,0,PI).cor(turquesa).chapa([[-1.128,1.582],[1.128,1.582],[1.128,-1.4],[0,-1.789],[-1.128,-1.4]],.416);
      bloco(F,marfim,0,.568,.26,1.621,.164,.164);bloco(F,'edb757',0,-.296,.266,.124,1.612,.146);
      for(const d of D){
        const x=d*.663;
        for(const l of D)pau(F,linho,[x,.565,.279],[x+.301*l,-.418,.279],.044);
        F.em(x,-.42,.271).cor(marfim).chapa([[-.416,0],[.413,0],[.212,-.251],[-.208,-.251]],.119);F.sai();
      }
      F.sai();
    }
    if(a===2){
      for(const d of D){
        bloco(F,'975734',d*r,(h+y)*.5,.047,.502,h-y,.69);
        pau(F,'c69563',[d*r,h-.419,.05],[0,m+.222,.04],.202,6);
      }
      bloco(F,turquesa,0,h-.368,0,2*r,.731,.66);
    }
  }
  if(a===1&&!borda){
    const d=(j+i)%2===0?1:-1,x=d*(w-.217);
    bloco(F,'3e2728',x,3.981,.163,.359,.239,1.039);
    lume(F,x,3.359,-.241,.96,'ffd992');
  }
  if(borda)for(const d of D){
    const side=j===0?-1:1;
    bloco(F,madeira,d*(r+.114),3.776,side*.681,.167,.204,.814);
    lume(F,d*(r+.114),3.217,side*.962,.927,a===2?'85fed9':luz);
  }
}
function cornija(F,x,y,z,w,d){
  bloco(F,'f3b673',x,y,z,w,.346,d);
  bloco(F,'934122',x,y-.563,z,w-.135,.227,d-.151);
}
function baoli(cen,c,i,u,v,w){
  const F=cen.salas[c.a].F,t=(u+v)*.5,[x,z]=centro(c,t),h=cota(c,t),altura=min(c.ya,c.yb);
  if(!i){
    const r=min(14.235,(v-u)*.449),lago=altura-2.364;
    F.em(x,lago,z,0,yaw(c));
    // Pelos dois lados do aqueduto desce a antiga escadaria quadrada.
    const q=r*1.08;
    const S=(j,d,e)=>[q*d*(.708+.292*j/10),j*(2.16/10),q*e*(.708+.292*j/10)];
    for(let j=1;j<=10;j++){
      for(let k=0;k<4;k++){
        const A=(j,k)=>S(j,k===1||k===2?1:-1,k===2||k===3?1:-1);
        const m=(k+1)%4,a=A(j,k),b=A(j,m),c=A(j-1,m),d=A(j-1,k),e=[d[0],a[1],d[2]],f=[c[0],a[1],c[2]];
        F.cor(j%3?'d19251':'eeb063');F.quad(b,a,e,f);
        F.cor(j%3?'995739':'226e68');F.quad(e,d,c,f);
        if(j===10){
          F.cor('995036').quad(a,b,[b[0],-12,b[2]],[a[0],-12,a[2]]);
          for(let l=0;l<5;l++){
            const x=mist(a[0],b[0],.1+.2*l),z=mist(a[2],b[2],.1+.2*l);
            if(abs(x)>w+.88&&abs(z)>q*.898&&abs(x)>q*.851)bloco(F,'a55839',x,2.634,z,1.01,1.103,1.01);
          }
        }
      }
    }
    F.cor('58b8a7',.125,.189).quad([-q*.786,.134,-q*.786],[-q*.786,.134,q*.786],[q*.786,.134,q*.786],[q*.786,.134,-q*.786]);
    // O conjunto se apoia nos quatro espelhos verticais do poço.
    // A face voltada para cada sala fecha a cunha entre a descida e o cais.
    for(const t of D){
      const largura=q-w,alto=(t===1?c.yb:c.ya)-lago;
      const e=1.302+alto;
      for(const d of D){
        const x=d*(w+largura*.5),z=t*(q+.325);
        F.em(x,0,z,0,t>0?PI:0);
        bloco(F,'955339',0,(e-8.02)*.5,-1.271,largura,e+8.02,3.206);
        bloco(F,'cc7642',0,e-.35,.31,largura-.14,.38,.281);
        bloco(F,'e89f56',0,e-.057,.34,largura-.03,.182,.436);
        if(largura>5.433&&alto>3.692){
          const l=min((largura-1.77)*.155,.854);
          for(const lado of D){
            const u=largura*lado*.194;
            F.em(u,2.117,.411);F.cor('4d3231').chapa([[-l,-.052],[l,-.052],[l,.91],[0,1.379],[-l,.91]],.183);
            ferradura(F,0,.916,.058,l,.517,.221,'e1aa66','b8733e',8,.171);
            for(let j=-2;j<=2;j++)bloco(F,'704733',j*l*.293,.447,.142,.059,1.04-.099*abs(j),.081);
            F.sai();
          }
        }
        F.sai();
      }
    }
    for(const d of D){
      // Jardineira de adobe engastada no lance. O tronco nasce na terra,
      // acima do último espelho que intercepta a base do canteiro.
      if(q>7.52){
        const a=min(q*.098,1.227);
        F.em(d*q*.839,0,-q*.523*d);
        bloco(F,'9b5534',0,1.214,0,2*a,1.914,2.363);
        bloco(F,'b77038',0,1.836,0,2*a+.085,.094,2.436);
        bloco(F,'6f4331',0,2.209,0,2*a-.227,.116,2.193);
        for(const e of D){
          bloco(F,'f0b978',e*(a-.034),2.231,0,.241,.213,2.472);
          bloco(F,'e4a86d',0,2.217,e*1.115,2*a-.309,.202,.242);
        }
        palmeira(F,0,2.254,0,PI*(1-d)*.5+.18*d,7.068,d*q*.161);
        F.sai();
      }
      for(let j=-1;j<=1;j++)bloco(F,'bf7545',d*(w+.599),.679,j*3.086,1.226,1.769,.814);
      F.em(d*q,0,0,0,-d*PI/2);
      bloco(F,'b4784f',0,-3.225,-2.756,q*1.684,10.751,5.564);
      F.em(0,2.111,0);pavilhao(F,1.451*q,8.945+.647*d,5.43,d>0?4:3,d<0?'eba864':'cd693c',false);
      for(const lado of D){
        muxarabi(F,lado*q*.417,2.503,.022,2.026,2.264,true,marfim);
        bloco(F,'ba6141',lado*q*.73,2.421,.011,.476,5.124,1.978);
      }
      // A porta baixa dá diretamente no primeiro degrau. A externa no
      // piso superior abre para uma varanda e a escada de serviço lateral.
      F.em(.021,.073,.126);
      F.cor('443434').chapa([[-1.319,-.123],[1.319,-.123],[1.319,2.36],[0,3.253],[-1.319,2.36]],.263);
      ferradura(F,0,2.361,.088,1.294,.882,.246,'825041',marfim,10,.341);
      F.sai();
      pano(F,5.146,4.626,.031,2.459,d>0?'236d6a':'a74a33',marfim,.418);
      for(const lado of D){
        bloco(F,'844331',lado*1.365,1.12,.241,.318,2.273,.339);
        bloco(F,'c5894e',lado*1.348,1.951,.327,.428,.458,.426);
      }
      for(const lado of D){
        bloco(F,'83432e',lado*1.966,2.311,.396,.125,.141,.879);
        lume(F,lado*1.966,1.901,.737,.716);
      }
      for(let j=0;j<4;j++){
        const H=.151+.205*j;
        bloco(F,'b87247',0,H,.253-.016*j,2.311-.191*j,.187,.081);
      }
      F.sai().sai();
    }
    F.sai();
    cen.sinais.poco={x,z,r:q,y:lago+.134};
  }
}
function laterais(cen,c,F,u,v,d,w,i){
  const a=cen.P.andar,t=yaw(c),L=v-u;
  const raiz=(f,r=0)=>{const m=u+L*f,[x,z]=centro(c,m,d*(w+r));F.em(x,cota(c,m),z,0,t-d*PI/2);};
  if(!a){
    if(i===0){
      if(d<0){
        raiz(.306,.076);
        trinca(F,6.06,.32,.041);
        tatuzinhos(cen,F,c,d,u+.306*L,w);
        F.sai();
      }
      return;
    }
    const n=i===3?1:2;
    for(let j=0;j<n;j++){
      const k=(i*3+j+d+1)%6,p=(j+(d===1?.37:.624))/n;
      raiz(p,1.426);
      const l=min(11,L/n*.75);
      pavilhao(F,l,5.26+2.43*sin(k*.834)+i*.707,4.379,k,cal[k]);
      bloco(F,'ad6039',0,-7.353,-2.162,l-.02,9.561,4.254);
      for(const lado of D){
        F.em(lado*l*.5,0,-2.152,0,lado*PI/2);
        for(const y of [-1.531,-4.116,-7.192]){
          bloco(F,'99462f',0,y,0,4.227,.26,.366);
          bloco(F,'e3ab6e',0,y-.223,0,4.294,.142,.232);
        }
        if(i>0)for(const y of [-3.057,-5.741])muxarabi(F,0,y,.022,1.811,1.289,true,marfim);
        F.sai();
      }
      if(d<0&&i===2)pano(F,l*.7,3.523,.037,1.725,'883559','fbba5d');
      F.sai();
    }
    return;
  }
  aberturas(cen,c,F,u,v,d,w,i);
  const n=max(2,round(L/(a===1?7.8:11.3)));
  for(let j=0;j<n;j++){
    raiz((j+.5)/n);
    if(a===1){
      if(i===0&&j===1&&d>0)teia(cen,F);
      else if((j+i+d)%3===0)trinca(F,L/n*.708,2.673,.058,i+j+d);
      else{
        for(const y of [1.059,1.539]){
          pau(F,y>1.2?'523532':'a86232',[-L/n*.506,y-(c.yb-c.ya)*d*.5/n,.128],[L/n*.506,y+(c.yb-c.ya)*d*.5/n,.128],.146,8);
          bloco(F,'3b3333',0,y,.11,.224,.439,.351);
        }
      }
    }else{
      if(j%2)trinca(F,L/n*.658,2.333,.047,j+d+i-1);
      else if(j===0&&i%2)muxarabi(F,0,6.157,.046,1.517,2.51,false,'f4ac61');
      bloco(F,'593438',.037,4.049,.421,.201,.211,.996);
      lume(F,.037,3.374,.713,1.143,'a6fdd6');
    }
    F.sai();
  }
}

// Nos vãos de Al-Hafir as cambotas são de madeira. No Qasr os arcos
// sobrevivem enterrados com as galerias abertas para a luz da cúpula.
function forro(cen,s,F,h){
  const a=cen.P.andar,p=s.f.pts,q=s.y+h,centro=[s.cx,q-.19,s.cz];
  if(a===1){
    F.inv=true;cen.poligono(F,s.f,q,'3b2b2b',0);F.inv=false;
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j];
      pau(F,j%2?'703e2c':'46302b',[x,q-.423,z],centro,.358,4);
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
  }else{
    const C=s.tipo==='arena',H=C?12.7:6.841,R=s.R;
    const f=(j,k)=>{
      const [x,z]=p[j],l=[1,.893,.667,.341,.191][k];
      return [mist(s.cx,x,l),q+H*[0,.327,.744,.896,.914][k],mist(s.cz,z,l)];
    };
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      for(let k=0;k<4;k++){
        const A=f(i,k),B=f(j,k),D=f(j,k+1),E=f(i,k+1);
        const b=[A,B,D,E];if((B[0]-A[0])*(D[2]-A[2])<(B[2]-A[2])*(D[0]-A[0]))b.reverse();
        F.cor(k===2?'c58945':i%2?'9e5c3c':'864b3d',.058,.123).quad(...b);
      }
      F.cor(marfim,.132,.084).curva([f(i,0),f(i,1),f(i,2),f(i,3),f(i,4)],.226,6);
      pau(F,turquesa,f(i,4),f(j,4),.326,6);
      const b=[f(i,4),f(j,4),[s.cx,q+H*.914,s.cz]];
      F.cor('fff2a8',0,1.611);F.tri(...b);F.tri(...b.reverse());
    }
    if(C){
      const y=q-2.896,r=R*.589;
      aro(F,'995b33',s.cx,y,s.cz,r,.193,32);
      for(let i=0;i<12;i++){
        const t=TAU*i/12,x=s.cx+sin(t)*r,z=s.cz+cos(t)*r;
        pau(F,'d0a259',[x,y,z],[x,q+.786*H,z],.081,5);
        lume(F,x,y-.795,z,1.492,i%2?'ffc95b':'71d3c4');
      }
    }
  }
}
function paredea(cen,s,v,F,h){
  const a=cen.P.andar,w=v.w,r=w*.5,k=v.modelo,tem=!!k,y=tem?3.49:0,j=s.id+v.i;
  if(tem){
    F.cor(a===1?'795540':'b47e4e').quad([-r,0,0],[r,0,0],[r,0,-y],[-r,0,-y]);
    F.cor(a===1?'42332e':'805139').quad([-r,h,0],[-r,h,-y],[r,h,-y],[r,h,0]);
    for(const d of D){
      const J=[[r*d,0,0],[r*d,0,-y],[r*d,h,-y],[r*d,h,0]];
      F.cor(a===1?'734735':'a0653f',0,0,9);F.quad(...(d>0?J.reverse():J));
    }
    F.em(0,0,-y*.5);banca(F,w,k,a);F.sai();
  }
  F.em(0,0,-y);
  const n=max(1,round(w/(a===1?6.83:5.721))),m=w/n;
  const parede=a===1?['764e43','754439','67504a'][j%3]:['b36a3d','cf834b','b9704d'][j%3];
  F.cor(parede,0,0,9).quad([-r,0,0],[r,0,0],[r,h,0],[-r,h,0]);
  if(w<.379){F.sai();return;}
  const faixa=(c,u,z,d,b=.268)=>bloco(F,c,0,u,z,w-.103,d,b);
  if(a===1){
    faixa('543936',.577,.039,1.197);
    faixa('4b3027',1.304,.048,.23,.287);
    faixa(madeira,6.683,.045,.426,.353);
    faixa('3c2627',h-.627,.016,.629);
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*m;
      F.em(x,0,0);
      if(m>2.034&&(!tem||m>5.184)){
        if((i+j)%3===2){
          F.em(0,5.21,0);
          trinca(F,m*.846,.793,.094,i+j);
          F.sai();
        }else if(m>3.47&&i%2===0){
          const r=min(m*.37,2.23);
          for(const b of D){
            pau(F,'8e5732',[b*r,3.479,.139],[0,6.627,.083],.146,4);
            bloco(F,'472e28',b*r,5.478,.06,.298,5.238,.357);
            bloco(F,aco,b*r,3.633,.082,.352,.38,.439);
          }
          muxarabi(F,0,4.66,.032,.991,1.31,false,'ee833e');
        }
      }
      if(m>.8){
        const l=.248-m*.5;
        bloco(F,madeira,l,h*.5,.047,.439,h+.076,.498);
        for(const j of [1.92,6.275,8.43])bloco(F,'34313a',l,j,.068,.541,.327,.563);
        pau(F,'995031',[l,6.88,.09],[m*.436,h-.321,.148],.246,4);
      }
      F.sai();
    }
  }else{
    faixa('7e4531',1.162,.02,.341);faixa('d18a40',1.48,.031,.229);
    faixa('166160',8.63,.044,.832,.335);faixa('dda75e',8.08,.042,.22,.481);
    faixa('e8994c',9.149,.052,.235,.418);
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*m;
      F.em(x,0,0);
      if(m>1.12){
        const l=(m-.591)*.5;
        F.em(-l,0,.052);
        F.cor('b6703e').lofa([[-.083,.429],[.529,.397],[.76,.381],[6.808,.299],[7.249,.418],[8.093,.464]],8);
        for(const y of [.851,6.971,7.507])F.cor(turquesa,.208,.114).lofa([[y-.136,.417],[y+.183,.412]],8);
        F.sai();
      }
      if(m>3.38){
        ferradura(F,.273,5.122,.147,m*.475-.527,2.327,.379,'eeac5d','81462e',8,.51);
        const alto=(i+j)%4;
        if(!tem&&alto===0){
          F.em(.273,1.647,.025,0,0,0,[.746,.723,.477]);estante(F,m-.817,'tablet');F.sai();
          bloco(F,'86462e',.273,1.113,.08,m-.967,1.121,.445);
        }else muxarabi(F,.29,5.676,.069,m*.394,1.966,alto%3===1,'f8cb78');
        F.em(.196,8.661,.436,0,0,PI*.25).cor('f3bc63',.226,.112).caixa(.513,.513,.21).sai();
        if(m>4.702)muxarabi(F,.19,11.333,.051,2.214,2.616,false,'ffdc91');
      }
      if(m>3.95&&!tem&&i===0){
        F.em(.817,-.171,.016,0,0,0,[1.15,.839,.44]).cor('d68e49').lofa([[0,1.724],[.68,.928],[1.009,.217,0,.204,.04]],8);F.sai();
      }
      F.sai();
    }
  }
  F.sai();
  if(tem){
    for(const d of D){
      bloco(F,a===1?madeira:'a26538',(r-.23)*d,h*.51,-.329,.41,h*1.021,.59);
      bloco(F,a===1?aco:turquesa,(r-.23)*d,1.126,-.261,.49,.439,.674);
    }
    bloco(F,a===1?madeira:'8a5439',0,7.179,-.248,w-.117,.76,.843);
    const x=min(r-.4,4.36);
    for(const d of D){
      pau(F,a===1?'905630':'d49358',[d*(r-.18),4.364,-.268],[d*min(x-.617,r*.33),6.918,-.266],.184,4);
      if(a===1&&d>0)continue;
      pau(F,aco,[d*x*.61,6.861,-.218],[d*x*.61,5.187,-.218],.041);
      lume(F,d*x*.61,4.577,-.218,1.154,a===1?'ffb751':'85eeeb');
    }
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
  m.customProgramCacheKey=()=>'reboco-dharramir-'+a;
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
  const piso=q.piso,before=piso.onBeforeCompile;
  piso.customProgramCacheKey=()=>'despensa-dharramir-'+a;
  const p=q.s.plat[0];
  piso.onBeforeCompile=function(s){
    before.call(this,s);
    s.uniforms.uCanto={value:new T.Vector4(q.s.cx,q.s.cz,q.s.R,a)};
    s.uniforms.uLaje={value:new T.Vector4(p?.f.cx||0,p?.f.cz||0,p?.f.R||0,q.s.id)};
    const v=cen.lotes.find(o=>o.k==='canhao');
    s.uniforms.uRoda={value:v?new T.Vector4(v.x,v.z,sin(v.t),cos(v.t)):new T.Vector4(800,800,0,1)};
    const sacos=q.s.quebra;
    const lote=sacos[Math.floor(sacos.length*.485)];
    s.uniforms.uSaco={value:new T.Vector2(lote?.x??800,lote?.z??800)};
    s.fragmentShader='uniform vec4 uRoda,uCanto,uLaje; uniform vec2 uSaco;\n'+s.fragmentShader.replace('float ve=abs(n2',`
      float r=distance(vW.xz,uCanto.xy),d=distance(vW.xz,uLaje.xy);
      float pisada=1.-smoothstep(.25,1.13,r/uCanto.z);
      float detalhe=f2(vec2(q.x*1.15,q.y*13.6)+vec2(.18,.23*gr));
      float polpa=f2(vW.xz*.177+gr*.25);
      if(k==1)diffuseColor.rgb*=.782+.625*detalhe;
      float brilho=ponte?smoothstep(.28,.94,polpa)*.62:pisada;
      diffuseColor.rgb*=.874+brilho*.34;
      float argila=f2(vW.xz*.32+gr*.115)+gr*.151;
      vec2 pl=vW.xz-uRoda.xy;
      float X=dot(pl,vec2(uRoda.w,-uRoda.z)),Z=dot(pl,uRoda.zw);
      float trilho=Z-min(X+2.,0.)*min(X+2.,0.)*.061;
      float estrada=1.-smoothstep(.02,.24,abs(abs(trilho)-1.67)+.11*(gr-.5));
      estrada*=smoothstep(-18.,-12.,X)*(1.-smoothstep(2.,4.,X));
      vec3 saibro=uCanto.w<.5?vec3(.646,.339,.14):uCanto.w<1.5?vec3(.229,.12,.069):vec3(.617,.325,.126);
      float areia=smoothstep(.584,.832,argila+.125*(1.-pisada)-.09*pisada);
      vec2 ria=vW.xz+.537*gr;
      float ruga=sin(ria.y*8.32+1.6*ria.x+sin(ria.x*1.97));
      diffuseColor.rgb=mix(diffuseColor.rgb,saibro*(.821+.39*gr+.044*ruga),areia*.88)*(1.-estrada*.63);
      float anel=r/uCanto.z;
      vec2 uv=vW.xz-uCanto.xy;
      float polar=atan(uv.y,uv.x);
      if(uCanto.w>1.5){
        float rebordo=abs(anel-.757);
        float laco=abs(sin(polar*16.))*.027;
        float aro=abs(rebordo-laco);
        float friso=1.-smoothstep(.004,.01,aro);
        float cobre=1.-smoothstep(.001,.007,abs(rebordo-.039));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.248,.209)*(.52+.83*gr),friso*.86);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.724,.408,.147),cobre*.89);
      }else if(uCanto.w>.5){
        float veio=abs(f2(vW.xz*.216+gr*.064)-.54);
        float fenda=1.-smoothstep(.002,.029,veio);
        diffuseColor.rgb*=1.-.47*fenda*smoothstep(.32,.75,anel);
        diffuseColor.rgb+=vec3(.49,.177,.04)*smoothstep(.70,.91,anel)*fenda*gr;
      }
      if(uLaje.z>0.&&d<uLaje.z){
        float borda=abs(d-uLaje.z*.89);
        float filete=1.-smoothstep(.034,.098,abs(borda-.149));
        float medalha=1.-smoothstep(.11,.14,borda);
        vec3 alga=uCanto.w>1.5?vec3(.19,.383,.301):vec3(.53,.261,.079);
        diffuseColor.rgb=mix(diffuseColor.rgb,alga*(.64+.473*polpa),.72*filete+.213*medalha);
      }
      poca*=.12;
      float ve=abs(n2`).replace('totalEmissiveRadiance+=uVeia.rgb*veia','totalEmissiveRadiance+=diffuseColor.rgb*(uCanto.w>.5&&uCanto.w<1.5?.262:.095)+uVeia.rgb*veia*.12');
  };
}

// Fenda rasa na argamassa. A camada afiada acompanha a parede,
// com terminações pontuais e dois ramos que cruzam juntas da alvenaria.
function trinca(F,w,y,z,q=0){
  const H=y<.6?.398:1;
  const cordao=(A,c,Z,h)=>{
    for(let i=0;i+1<A.length;i++){
      const ponto=(n,d)=>[A[n][0]*w,y+(A[n][1]+d*A[n][2]*h)*H,Z+.013*A[n][1]];
      const v=[ponto(i,-1),ponto(i+1,-1),ponto(i+1,1),ponto(i,1)];
      F.cor(c,.05,c==='efb65e'?.167:0);
      F.quad(...v);
    }
  };
  const forma=[[-.5,.198,.002],[-.369,.026,.024],[-.278,.222,.069],[-.188,.064,.091],[-.049,.014,.086],
               [.046,-.294,.105],[.208,-.051,.061],[.29,-.163,.045],[.362,.04,.031],[.49,.045,.003]];
  const r=q%2===0?1:-1;
  for(const p of forma)p[1]=(p[1]+.016*(sin(q)-sin(q+p[0]*12))+p[0]*.71)*r;
  const veios=[forma,
    [[-.278,forma[2][1],.053],[-.215,r*.421,.037],[-.163,r*.391,.019],[-.125,r*.62,.001]],
    [[.046,forma[5][1],.052],[.071,-r*.396,.044],[.213,-r*.552,.029],[.292,-r*.748,.001]]];
  for(let i=0;i<veios.length;i++){
    const p=veios[i],z0=.041+i*.012;
    cordao(p,'803a26',z0,1.614);
    cordao(p,'351b22',z0+.008,1.083);
  }
  if(y<.6)return;
  const k=forma.slice(1,-1);
  cordao(k,'efb65e',.082,.261);
  for(const j of [2,4,5,6]){
    const [u,v]=forma[j],b=j===5?.447:j===4?.373:.191;
    F.em(u*w,y+v,.071,0,0,.214*sin(j*1.31)-q*.149);
    F.cor(j%2?'bd6844':'9d5447').lofa([[-b*.356,b*.591,.106],[-b*.035,b*.766,.147],[b*.463,b*.48,.067]],5);
    F.cor(j%2?'ffd8a5':'e6a749',.156,.316).lofa([[-b*.331,b*.337,.047,0,.12],[b*.19,b*.36,.065,0,.134],[b*.55,b*.047,.029,.018,.1]],5);
    F.sai();
  }
}

function movel(cen,base,x,y,z,nome,fn){
  const F=new Forma(49);fn(F);
  const m=L.ancora(cen,F);
  m.position.set(x,y,z).applyMatrix4(base.M);
  m.quaternion.setFromRotationMatrix(base.M);
  m.name=nome;
  return m;
}
const impulso=t=>{
  const f=t%4.316;
  return (1-Math.exp(-f*13))*Math.exp(-f*.929)*sin(f*8.606);
};
function pesos(cen,F,p){
  const pesos=[];
  for(let i=-1;i<=1;i++){
    const l=i?3.42:3.953;
    const m=movel(cen,F,i*1.55,7.103,1.05,'Prumo '+(2+i),f=>{
      pau(f,'e8b54d',[0,.012,0],[0,-l,.01],.048,6);
      f.em(0,-l,0).cor('2e3037').lofa([[-.998,.035],[-.686,.277],[-.15,.277],[.022,.123],[.137,.097]],8);
      f.cor('e9b953',.38,.17).lofa([[-.594,.292],[-.372,.294]],8);
      f.cor('21a294',.25,.34).lofa([[-.345,.293],[-.212,.292]],8);f.sai();
    });
    pesos.push(m);
    const pose=m.quaternion.clone(),eixo=new T.Vector3(0,0,1);
    cen.movimentos.push(t=>{m.quaternion.copy(pose);m.rotateOnAxis(eixo,.132*impulso(t+.071*(1+i)));});
  }
  cen.sinais.prumos=pesos;
}
function teia(cen,F){
  F.em(.051,3.484,.139);
  const ponta=F;
  const rede=movel(cen,F,0,0,0,'Teia sobre a fratura',F=>{
  const pontas=[[1.736,1.314],[.283,1.646],[-1.413,1.154],[-1.714,-1.018],[-.217,-1.617],[1.224,-1.536]];
  for(const [x,y] of pontas){
    pau(F,'e2ac6f',[0,0,0],[x,y,-.143],.022,4);
    ponta.em(x,y,-.107).cor(madeira).bola(.109,.083,.191,5,3).sai();
  }
  for(const g of [.33,.51,.68,.829]){
    const pontos=[];
    for(const [x,y] of [...pontas,pontas[0]])pontos.push([x*g,y*g,-.139*g]);
    F.cor('fff0b6',.22,.33).curva(pontos,.0142,4);
  }
  });
  // As pontas estão cravadas na parede local z = −.139. Variar só a flecha.
  const attr=rede.geometry.attributes.position;
  const base=attr.array.slice();
  const m=movel(cen,F,0,0,.073,'Tambor-Aranha',f=>{
    f.cor('85604c').bola(.283,.316,.137,8,5);
    f.em(0,-.344,.041).cor('614639').bola(.168,.179,.149,7,4).sai();
    f.em(0,.048,.073).cor('f6d486',.24,.56).bola(.165,.237,.113,7,5).sai();
    for(const d of D)for(let j=0;j<4;j++){
      const y=j*.111-.276;
      f.cor('553a36').curva([[d*.134,y,0],[d*(.397+.072*sin(j)),y*1.643,.126],[d*(.671-.138*abs(j-1.5)),y*2.79,-.139]],.034,4);
    }
  });
  const Q=m.quaternion.clone(),eixo=F.M.clone();
  cen.movimentos.push(t=>{
    const f=t%4.316,b=sin(26*f)*Math.exp(-.645*f)*(1-Math.exp(-f*22));
    m.quaternion.copy(Q);m.rotateZ(.156*b);
    for(let j=2;j<base.length;j+=3)attr.array[j]=base[j]+(.143+base[j])*.299*b;
    attr.needsUpdate=true;
    m.position.set(0,0,.073+.042*b).applyMatrix4(eixo);
  });
  cen.fauna.aranha=m;cen.fauna.teia=rede;
  F.sai();
}
function tatuzinhos(cen,F,c,d,u,w){
  const animais=[];
  const slope=d*(c.yb-c.ya)/(c.sb-c.sa-2.4);
  for(let j=0;j<3;j++){
    const m=movel(cen,F,0,0,0,'Tatuzinho de Vala '+(j+1),f=>{
      f.em(0,0,0,0,0,0,.72+j*.143);
      f.em(.31,.092,0).cor('443746').bola(.158,.135,.168,7,3).sai();
      for(let k=-2;k<=2;k++){
        const x=k*.125,r=.191-.0158*k*k;
        f.em(x,.136,0).cor(k%2?'705856':'85706a').bola(.135,r*.913,r*1.159,6,4).sai();
        for(const d of D)pau(f,'44302c',[x,.077,d*.088],[x+.04,-.018,d*(r+.065)],.038,4);
      }
      for(const d of D){
        pau(f,'553735',[.403,.114,.086*d],[.548,.219,.192*d],.019,4);
        f.em(.418,.14,.053*d).cor('ffcc65',.16,.4).bola(.032,.039,.034,5,3).sai();
      }
      f.sai();
    });
    const frame=F.M.clone(),Q=m.quaternion.clone();
    const b=[
      new T.Vector3(-1.128,0,.259),new T.Vector3(.404,0,.231),new T.Vector3(1.518,0,.276)
    ][j];
    cen.movimentos.push(ti=>{
      const foco=B.FOCO.value,x=frame.elements[12],z=frame.elements[14];
      const d=hypot(x-foco.x,z-foco.z);
      const u=lim((7.93-.384*j-d)/3.81,0,1),p=u*u*(3-2*u);
      const v=b.x+(j===1?-.232:j===2?1.661:-1.81)*p;
      m.position.set(v,v*slope+.933+.021*sin(26*ti+j),b.z-.114+.035*cos(ti*2+j)).applyMatrix4(frame);
      m.quaternion.copy(Q);m.rotateZ(Math.atan(slope));
      if(j!==2)m.rotateY(PI);
    });
    animais.push(m);
  }
  cen.fauna.tatuzinhos=animais;
}
function sopro(cen,F,p){
  const [x,y,z]=p.focinho;
  const g=new T.BufferGeometry(),pts=[];
  for(let i=0;i<24;i++)pts.push(i*.861,i/24,(13*i%29)*.18);
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const m=new T.ShaderMaterial({uniforms:{tempo:cen.tempo},transparent:true,depthWrite:false,
    vertexShader:`uniform float tempo; varying float alfa;
      void main(){
        float t=fract(position.y+tempo*.76);
        float pulso=smoothstep(.2,.7,sin((tempo-t)*1.56));
        vec3 v=vec3(t*(1.5+.14*cos(position.x*2.9+t)),t*(.36*sin(position.z)-.551),t*(.473+.33*cos(position.z)));
        vec4 mv=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=min(93.,(173.+t*598.)/max(-mv.z,.1));alfa=.233*pulso*sin(3.14159*t)*smoothstep(3.,7.,-mv.z);
      }`,fragmentShader:`varying float alfa;
      void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.866,.604,.294,alfa*(1.-smoothstep(.04,.49,d)));}`});
  const u=new T.Points(g,m);
  u.position.set(x,y,z).applyMatrix4(F.M);u.quaternion.setFromRotationMatrix(F.M);
  u.name='Sopro de pó';cen.g.add(u);cen.fauna.sopro=u;
}

// Clarões curtos filtrados pelos vãos das cobertas. A luz fica sobre
// a pedra de cada trecho e não se acende quando o combate começa.
function colunaDeLuz(cen,F,x,y,z,h,r,a=0,d=.49){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{t:cen.tempo,k:{value:d}},
    vertexShader:`varying vec2 uv0;varying float dist;
    void main(){
      uv0=uv;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      dist=-mv.z; gl_Position=projectionMatrix*mv;
    }`,fragmentShader:`varying vec2 uv0;varying float dist;uniform float t,k;
    void main(){
      float p=uv0.y;
      float f=.42+pow(p,2.)*.68+.089*sin(138.23*uv0.x+sin(t*.43)*.8)
                 +.07*sin(87.96*uv0.x+p*.4);
      float op=k*f*f*smoothstep(.02,.47,p)*smoothstep(3.,9.,dist);
      gl_FragColor=vec4(1.,.721,.282,op);
    }`});
  const g=new T.CylinderGeometry(r*.386,r,h,16,2,true);
  const m=new T.Mesh(g,mat);
  m.position.set(x,y-h*.5,z+h*a*.5).applyMatrix4(F.M);
  m.quaternion.setFromRotationMatrix(F.M);m.rotateX(-Math.atan(a));m.scale.y=hypot(1,a);
  m.name='Luz coada pela abertura';cen.g.add(m);
}
function aberturas(cen,c,F,u,v,d,w,i){
  if(cen.P.andar===1&&i===0&&d>0)return;
  const a=cen.P.andar,delta=v-u;
  const m=u+delta*((i%2===0)===(d>0)?.688:.32);
  const [x,z]=centro(c,m,d*w),y=cota(c,m),H=a===1?6.08:6.376;
  F.em(x,y,z,0,yaw(c)-d*PI/2);
  if(a===2){
    F.em(0,H,.139);
    bloco(F,'714633',0,0,0,2.174,2.552,.374);
    bloco(F,'ffe088',0,-.013,.168,1.851,2.253,.162,2.37);
    for(let j=-2;j<=2;j++)bloco(F,'924d24',j*.311,-.011,.275,.084,2.256,.072);
    bloco(F,azul,0,-.013,.283,2.121,.079,.141);
    bloco(F,marfim,0,-1.162,.112,2.331,.114,.657);
    F.sai();
    colunaDeLuz(cen,F,0,H+.639,.626,H+.751,1.826,.526,.252);
  }else{
    bloco(F,'643831',0,H,.08,2.449,1.043,.382);
    bloco(F,'ffbe61',0,H,.234,2.268,.819,.167,1.521);
    for(let j=-2;j<=2;j++)bloco(F,aco,j*.362,H,.36,.089,.832,.139);
    colunaDeLuz(cen,F,0,H+.166,.617,H+.26,1.489,.36,.234);
  }
  const [X,Z]=centro(c,m,d*(w-.706));
  cen.P.luzes.push({x:X,z:Z,y:y+H-1.78,sala:c.a,cor:a===1?0xffb752:0xffd279,f:1.214});
  F.sai();
}

const horas=[
  ['4278ac','e3c391','ffb971','cb9979','ffe3a4','fff0dc','dc8555',3.28,1.194,.0097],
  ['1e3151','675456','666071','676575','ffdd8d','dae8ff','dfac7b',3.47,1.424,.0153],
  ['4887ab','ffdfb0','bf8b61','a17150','ffd782','e4dfc8','bf8655',3.14,1.29,.0124]
];
const altura=a=>[9.82,11.53,14.81][a];
const piso=['b87c4b','836255','ad7756'],trilho=['bd8658','80574b','99684d'];
function sala(cen,s,F,K){
  const a=cen.P.andar,h=altura(a),livre=!a,u=cen.P.medina.salas[s.id];
  const pad=a===2?4:a?5:s.id===3?5:0;
  embasamento(cen,s,F);
  if(s.saida)pisoDaEscada(cen,s,K,pad,piso[a],a?'634345':'854331',a?'9f7454':'b77b45');
  else L.esplanada(cen,s,K,piso[a],pad,['b87444','9a6a4b','b98058'][a],['b88455','835746','9f754e'][a],a===2?5:4);
  if(!livre)forro(cen,s,F,h);
  for(const v of u.pain){
    recorte(cen,s,F,v,()=>{
      F.em(v.x,v.y,v.z,0,v.t+PI);
      if(v.saida)acesso(F,v,h,a);
      else if(v.k)nicho(cen,s,v,F,h);
      else if(!a)feira(cen,s,v,F,h);
      else paredea(cen,s,v,F,h);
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
  K.cor(trilho[a],t);K.o=12+(a===2?4:a===1?5:0);
  for(let j=1;j<pontos.length;j++){
    const m=faixas(pontos[j-1]),n=faixas(pontos[j]);
    for(let b=0;b<3;b++){
      K.quad(m[b],m[b+1],n[b+1],n[b]);
      if(a)F.cor(a===1?'402e2a':'73533b').quad(teto(m[b]),teto(n[b]),teto(n[b+1]),teto(m[b+1]));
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
      const series=a?[[0,0,.497,.027,'8d7764'],[.497,.027,.599,.294,'5d484b'],
        [.599,.294,.609,.681,'805c4d'],[.609,.681,4.12,2.98,'494148'],[4.12,2.98,7.74,9.08,'3c3840']]:
        [[0,0,.11,.043,'d5a16f'],[.11,.043,.11,.62,'bf8051'],[.11,.62,.11,13.05,'955235']];
      for(const [r,h,R,H,cor] of series){
        const [u0,u1]=parte(u,r,h,R,H),[v0,v1]=parte(v,r,h,R,H),p=[u0,v0,v1,u1];
        F.cor(cor).quad(...(d>0?p:p.reverse()));
      }
    }
    const [x,z]=centro(c,u,w*d);
    recorte(cen,sa,F,{x,z,t:T},()=>{
      for(let j=0;j<3;j++){
        const p=b[j],q=b[j+1],altura=a?h:.818,
              subir=o=>[o[0],o[1]+altura,o[2]],quad=[p,q,subir(q),subir(p)];
        F.cor(['ba7647','815c48','ac7447'][a],0,0,9).quad(...(d===1?quad:quad.reverse()));
        if(!a){
          const b=(o,l,Y)=>[o[0]+d*l*c.dz,o[1]+Y,o[2]-d*l*c.dx];
          const A=[b(p,0,.812),b(q,0,.812),b(q,.293,.812),b(p,.293,.812)];
          const B=[b(q,.293,.812),b(p,.293,.812),b(p,.293,-.573),b(q,.293,-.573)];
          F.cor('edbb75').quad(...(d>0?A.reverse():A));F.cor('a65e3b').quad(...B);
          pau(F,'f0bf7a',b(p,.126,.83),b(q,.126,.83),.171,6);
        }
      }
      laterais(cen,c,F,u,v,d,w,i);
    });
  }
  const n=max(2,round((v-u)/(a===0?8:a===1?7.8:11.3)));
  if(!a)baoli(cen,c,i,u,v,w);
  for(let j=0;j<=n;j++){
    const b=mist(u,v,j/n),[x,z]=centro(c,b);
    F.em(x,cota(c,b),z,0,t);
    passagem(F,w,a,i,j,n,h);
    F.sai();
  }
  for(const porta of [c.pa,c.pb])cen.cortina(porta);
}
B.CENARIOS.x11=class Dharramir extends B.CENARIOS.x11{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    if(!P.medina)throw Error('Planta da medina não preparada');
    this.lotes=P.medina.lotes;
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
      if(p.k==='arquivo'){
        const [u,v]=ponto(p,p.t,1.144);
        P.luzes.push({x:u,z:v,y:p.y+7.512,sala:p.id,f:1.419,cor:0xffcb78});
      }
      P.luzes.push({x,z,y:p.y+3.96,sala:p.id,f:a===2?2.36:.74,cor:[0xffb356,0xffb470,0xffce81][a]});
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
      fundo.name='Sob as abóbadas';fundo.castShadow=false;
    }
    for(const q of this.salas)preparar(this,q);
    if(!this.P.andar)medina(this);
  }
};
})(window.BT,window.THREE);

