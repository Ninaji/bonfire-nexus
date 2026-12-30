// X06 III · O inimigo é a nau. A entidade de combate indica o ponto fraco que percorre o tabuado.
(function(B){
'use strict';
const id='x06_chefe',T=B.TIPOS[id],O=B.OFICIAIS[id],tom=B.TOM.x06;
B.Campanha.exp.x06.textos.chefe=['Acerte a fenda no convés','Strike the crack in the deck'];
const u=v=>B.suave(B.lim(v,0,1)),sen=Math.sin,cos=Math.cos;
// O navio, a marchetaria e as tábuas permanecem no cenário. Aqui ficam somente
// a luz que vaza do porão, as farpas e os pregos expostos nas bordas da abertura.
function brecha(){
  const f=new B.Forma(692);
  const rumo=[[-.034,-1.43,.016],[-.126,-1.025,.19],[.018,-.863,.185],[-.104,-.562,.244],[.014,-.376,.231],[-.042,-.19,.22],[.067,.078,.23],[-.018,.313,.174],[.062,.58,.218],[-.046,.79,.158],[.062,1.192,.088],[.01,1.397,.009]];
  // As duas bordas altas lançam sombra na água. O vão estreita na frente.
  const margens=rumo.map(([x,z,r])=>[
    [x-r-.029,-.026,z],[x+r+.029,-.026,z],[x+r+.071,.151,z],[x+r*.83,.176,z],[x+r*.68,.074,z],
    [x+r*.47,.064,z],[x-r*.34,.072,z],[x-r*.8,.086,z],[x-r,.181,z],[x-r-.046,.156,z]
  ]);
  f.osso(0).pele(margens,{cores:(i,j)=>['1e121c','381b29','26152a','0a1222','116678','18b5b1','154b63','0d1725','201225','361f2b'].map((k,l)=>[k,.22,l===5?.65:l===4?.37:0])[j]});
  const linha=(k,h)=>rumo.map(([x,z,r],i)=>[x+k*r,h+.008*sen(7*i),z]);
  f.cor('59feec',.21,.97).curva(linha(-.02,.085),v=>.014+.024*sen(v*Math.PI),4);
  // As lascas ficam presas ao convés por uma extremidade. As pontas partem em ângulos distintos.
  for(let i=0;i<8;i++){
    const s=i%2?1:-1,h=[.37,.18,.23,.42,.16,.34,.279,.123][i],a=sen(i*2.85);
    f.osso(i+3);
    const anel=[[-.076,.102,.263],[.072,.125,.208,.008*s],[h*.82,.061,.128,-.013*s,a*.137],[h,.031,.028,-.048*s,a*.196]];
    f.lofa(anel,6,{e:4,cores:(j,q)=>[q===0||q===1?'b77648':q===3?'522333':i%3?'74302d':'a65039',.16]});
    f.cor('a76246').curva([[.038*s,.021,.172],[.086*s,h*.66,.167],[.081*s,h*1.23,.087]],[.039,.033,.001],4);
    f.cor('195361',.1,.28).curva([[-s*.078,.039,-.18],[-s*.057,.091,-.011],[-.054*s,h*.86,a*.081]],[.011,.026,.004],4);
    if(i%3!==1){
      f.em(.036*s,h*.64,a*.12,.07*(i-3),0,-.74*s);
      f.cor('26223b',.54).giro([[.018,0],[.021,.092],[.046,.109],[.046,.134],[.031,.15]],6);
      f.cor('e1a14e',.4).giro([[.033,.145],[.026,.157]],6).sai();
    }
  }
  // A proteção frontal de ferro acompanha a regra de muralha herdada da Comporta.
  f.osso(17);
  const arco=[[-.479,.012,-.127],[-.398,.26,-.075],[-.236,.371,.029],[.174,.405,.036],[.389,.28,-.061],[.467,.011,-.137]];
  f.cor('282836',.57).curva(arco,.132,6);
  f.cor('995029',.63).curva(arco.map(([x,y,z])=>[x,y,z+.099]),.062,5);
  for(const [x,y,z] of [[-.208,.377,.194],[.088,.395,.194],[.395,.245,.084]]){
    f.em(x,y,z,Math.PI/2).cor('241e32',.53).giro([[.058,-.052],[.064,.007],[.052,.024]],7);
    f.cor('99613c',.41).giro([[.046,.021],[.034,.033]],6).sai();
  }
  // O pulso de luz passa por baixo dos estilhaços, reforçando o lado desprotegido.
  for(let i=0;i<5;i++){
    f.osso([1,11,12,14,15][i]);
    const s=i%2?1:-1;
    f.cor('168f9a',.27,.77).lofa([[-.044,.142,.273],[.028,.156,.243],[.079,.137,.207],[.11,.084,.142]],7);
    f.cor('54fff3',.14,1.32).curva([[-.052*s,.093,-.24],[.059*s,.116,-.097],[-.039*s,.131,.082],[.051*s,.064,.247]],[.021,.066,.045,.01],5);
    f.cor('a0fff3',.13,.84);
    for(let j=0;j<3;j++)f.em(.083*s*sen(j*2+1),.143+.032*sen(i+j),-.144+.108*j).bola(.023,.026,.041,5,3).sai();
  }
  // O amarelo da quebra de postura corre entre as tábuas.
  f.osso(16).cor('ffb62b',.2,1.49).curva(linha(.05,.245),v=>.01+.194*sen(v*Math.PI),7);
  f.cor('fff0a1',.1,1.31).curva(linha(0,.396),v=>.005+.072*sen(v*Math.PI),6);
  return f;
}
class Brecha extends B.Boneco{
  constructor(n,tipo,corpo){
    super(n,O.modelo,corpo||tipo);
    this.tipo=tipo;this.T=T;this.m=T.m;
    this.carga=this.impulso=this.quebra=0;
    this.r=new Float32Array(9);
  }
  atualiza(dt,e){
    const q=e.est,ataque=q==='bate'||q==='sopra',abatida=q==='quebrado'||q==='tonto';
    const entrar=(v,d,k)=>v+(d-v)*(1-Math.exp(-dt*k));
    this.carga=entrar(this.carga,q==='carrega'?u(e.t/(e.g?.carga||1)):0,19);
    this.impulso=entrar(this.impulso,ataque?1:0,ataque?48:9);
    this.quebra=entrar(this.quebra,abatida?1:0,24);
  }
  escreve(D,o,x,y,z,yaw,k,e,t){
    this.off=o;
    const a=cos(yaw),s=sen(yaw),R=this.r,estado=e.est;
    const fecha=estado==='cai'?1-u((e.t-.07)/.801):estado==='entra'?u((e.t+.025)/.47):1;
    const reage=e.flash||0,tenso=this.carga,vai=this.impulso,quebra=this.quebra,tempo=t*(1+.21*((e.fase||1)-1));
    const vibra=.13*sen(tempo*5.9)+.08*sen(tempo*11.1)+.139*reage;
    // Grupos locais da fenda nas coordenadas da mesma entidade que deforma o convés.
    const osso=(n,X,Y,Z,rx=0,rz=0,w=1,h=1,l=1)=>{
      B.POSE.rot(R,0,rx,rz);
      const i=o+n*12;
      for(let j=0;j<3;j++){
        const q=j===0?w:j===1?h:l;
        D[i+j]=q*(a*R[j]+s*R[j+6]);D[i+j+4]=q*R[j+3];D[i+j+8]=q*(a*R[j+6]-s*R[j]);
      }
      D[i+3]=x+a*X+s*Z;D[i+7]=y+Y;D[i+11]=z+a*Z-s*X;
    };
    const base=-.49*(1-fecha);
    osso(0,0,base,0,0,0,fecha,fecha,fecha);
    for(let i=0;i<8;i++){
      const lado=i%2?1:-1,z=.573*(i>>1)-.831+.075*lado;
      osso(i+3,lado*(.302+.053*sen(i*3.92)+tenso*.035),base+.023,z,
        .154*sen(tempo*3.5+i*1.61),-lado*(.239+.12*sen(tempo*3.9+i*1.2)+.274*quebra+.27*vai),
        fecha,fecha*(.89+.097*sen(tempo*6.21+i*1.4)+.23*tenso+.46*vai+.48*quebra+.275*reage),fecha);
    }
    for(let i=0;i<5;i++){
      const z=i*.398-.951,d=.5+.5*sen(tempo*5+i*1.67),pulso=d*d*d;
      const alto=(1.05-.416*z+pulso*1.11+vibra*.51+.52*tenso+.67*vai+2.31*reage)*(1-.473*quebra);
      osso([1,11,12,14,15][i],i%2?-.046:.014,base+.059,z,.097*sen(tempo*3+i),0,fecha,fecha*alto,fecha);
    }
    osso(16,0,base,0,0,0,fecha*quebra,fecha*quebra,fecha*quebra);
    const abre=.74*quebra+.339*vai+(estado==='recupera'?.317:0);
    osso(17,0,base+.061,.92,.22+abre,0,fecha,fecha*(1+.385*tenso-.253*quebra),fecha);
    osso(2,0,.316,0);
    // A saída de vapor usa o ponto +Y .95 do grupo 13 de Velaryn.
    osso(13,0,.053,.006,.35,0,1,.411,1);
  }
}
Object.assign(T,{faz:brecha,rig:Brecha,m:{...T.m,esc:1,cab:3.16,sobe:.117},tema:'medieval'});
Object.assign(O,{alt:.749,longo:2.37,alturaTontura:.65});
const solto=tom.solto,oficial=tom.oficial,batida=tom.ev.batida;
tom.oficial=function(p,b,e,q,dt){
  if(e.tipo===id&&e.est==='cai')e.au=2;
  // A nau já lança a coluna de água. Na carga, o vapor ainda usa o ponto do grupo 13.
  if(e.tipo===id&&e.est==='sopra'&&p.cen.nau?.userData.pulsoDoCasco){
    p.cam.treme(.12);
    return;
  }
  oficial.call(this,p,b,e,q,dt);
};
tom.ev.batida=function(ev,b,h){
  if(ev.e?.tipo===id&&ev.g?.id==='valvula'&&this.cen.nau?.userData.pulsoDoCasco){
    // No segundo impacto a corda marca a faixa. Conservar o tremor sem erguer
    // colunas que podem cobrir o herói. O aviso e o dano pertencem à batalha.
    if(ev.v?.eco){this.cam.treme(.55);return}
    ev={...ev,g:{...ev.g,anim:null}};
  }
  batida.call(this,ev,b,h);
};
tom.solto=function(p,b,h,dt){
  solto.call(this,p,b,h,dt);
  const ligar=p.cen.nau?.userData.pulsoDoCasco;
  if(ligar)ligar(b.ini.find(o=>o.tipo===id&&!o.fora)||null,b,p.t,dt);
};
// Usar o tempo, entrada e saída do evento de sempre. Sem alterar o controle da câmera.
for(const nome of ['oficial','fase','oficialCaiu']){
  const anterior=tom.ev[nome]||B.PALCO_EV[nome];
  tom.ev[nome]=function(ev,b,h){
    anterior.call(this,ev,b,h);
    const e=ev.e,q=this.cam.cin;
    if(e?.tipo!==id||!q||q.em!==e||!this.cen.nau)return;
    if(nome==='oficial'){
      q.foco=0;q.perto=true;q.ent=.01;
      q.f=u0=>{
        if(u0<.464)return {p:[166-16*u0,53+13*u0,-105-20*u0],a:[0,52,4],fov:56-3.1*u0};
        const k=u((u0-.447)/.399),j=1-k;
        return {p:[(e.x+4.16)*k+5.86*j,2.198*k+4.813*j,(e.z+3.86)*k+15.381*j],
          a:[e.x*k-8.915*j,e.y+.38+2.494*j,e.z*k+5.26*j],fov:43+16*j};
      };
    }else{
      const derrota=nome==='oficialCaiu';
      if(derrota){q.foco=0;q.perto=true;}
      const [a,d]=this.cam.vao(e.x,e.z,(e.yaw||0)+.94,derrota?9.5:6.87);
      q.f=r=>{
        if(derrota&&r>.38){
          const w=u((r-.38)/.54);
          return {p:[5.741-1.041*w,4.16+1.419*(1-w),18.88+w*.12],a:[0,.87,27.15],fov:48-8*w};
        }
        const k=u(r),ang=a+.34*k,dist=d*(.765+.235*k);
        return {p:[e.x+sen(ang)*dist,e.y+2.21+(derrota?4.91:1.21)*k,e.z+cos(ang)*dist],
          a:[e.x,e.y+.347+(derrota?2.25:.13)*k,e.z],fov:46+(derrota?13:3)*k};
      };
    }
  };
}
// Carregar uma foto do próprio cenário somente entre os retratos desta expedição.
// Na falta do arquivo, o gerador habitual enquadra a brecha, usando a mesma chave.
const rostos=B.Jogo.prototype.rostos;
B.Jogo.prototype.rostos=async function(L){
  if(L.includes(id)&&!this.ui.rt[id]){
    const proa=new Image();
    proa.src='icones/x06-casco.webp?v=2';
    try{await proa.decode();this.ui.rt[id]=proa}catch{}
  }
  return rostos.call(this,L);
};
})(window.BT);
