// A Lua que Parou • Sonoplastia da campanha. Direção em docs/astra/entregas/olho-e-ouvido/S01-direcao.md.
// Som.toca usa as tomadas de 10d, a reserva de 10/10b e os controles de efeitos e reverberação do jogo.
(function(B){
'use strict';
const {Campanha:C, REPERTORIO:R}=B;
const audivel=s=>s.ctx?.state==='running'&&!s.mudo&&s.pf.som>0;
const entre=B.SOM.entre;

// A primeira intervenção vem do andar atual. Depois entram ruídos distantes do mesmo lugar.
const locais=[
 null,
 ['corrente','estala','soproBrasa'], // 01 Agramar
 ['besta','madeira','corrente'],     // 02 emboscada na estrada
 ['besta','vapor','gelo'],
 ['madeira','passoP','estala'],
 ['estala','corrente','bolhas'],
 ['jorro','corrente','madeira'],
 ['passoP','vapor','pingo'],          // 07 o sino é reservado ao anel
 ['pingo','esguicho','pingo'],
 ['corteP','pingo','madeira'],
 ['metal','bolhas','jorro'],
 ['metal','corrente','passoP'],       // 11 Dharramir
 ['corteP','corrente','vapor'],
 ['passoP','vapor','vidro'],
 ['trava','passoP','vidro'],
 ['passoA','jorro','pingo'],
 ['estala','forja','fogo'],
 ['madeira','besta','corrente'],
 ['pingo','corrente','vapor'],        // 18 Khazrundel
 ['passoP','pingo','estala'],
 ['gelo','vapor','metal'],
 ['corrente','trava','forja'],
 ['gelo','corteP','pingo'],
 ['vapor','pingo','sombra'],
 ['besta','vapor','corrente'],
 ['gelo','vapor','soproBrasa'],
 ['besta','passoP','estala'],         // 26 Terras Devastadas
 ['passoA','pingo','sombra'],
 ['passoM','madeira','estala'],
 ['corteP','madeira','pingo'],
 ['metal','jorro','passoA']
];
// Estes três efeitos só têm tomada gravada. Se o banco ainda não chegou, usar a reserva de 10 e 10b.
const reserva={trava:'metal',impactoSolo:'passao',soproBrasa:'fogo'};
const efeito=(s,k)=>s.amostras?.[k]?k:reserva[k]||k;
const ganho={estala:2.1,madeira:1.65,passoP:1.65,passoM:1.45,bolhas:1.45,vapor:1.65,metal:.65,vidro:.6};
function ambiente(s,b,i,volume){
 const k=efeito(s,locais[b.ex.num][i]);
 s.toca(k,{v:volume*(ganho[k]||1),r:entre(.64,.93),p:entre(-.52,.52),w:.28});
}
function sinal(s,k,v,r=1,d,w=.16){
 s.toca(efeito(s,k),{v,r,d,w,fixo:1,i:0});
}

const eventos={
 ecoLocal(e,b){
  if(!audivel(this))return;
  // Vaurin. O cristal anuncia os dois ecos. O verdadeiro antecipa o golpe que vai voltar.
  // O falso se desfaz em ar. A diferença sobrevive à reprodução em mono.
  const v=b.lei?.a?.perigo;
  sinal(this,'gelo',.34,.68,.52,.33);
  if(e.falso)sinal(this,'sumiu',.48,.72,.48,.28);
  else if(v)eco(this,v,.38,.36);
 }
};
function eco(s,v,volume,sala){
 sinal(s,v.forma==='linha'?'corteF':'acertoP',volume,.83,.48,sala);
}

// O primeiro som marca o desenho no piso. O segundo só sai se a carga do perigo terminou.
const perigos={
 4:['grunhido','impactoSolo'], 7:['sinao','sombra'], 9:['madeira','passao'],
 13:['sombra','impactoSolo'], 19:['soproBrasa'], // o próprio motor sonoriza o estilhaço
 24:['asa','corteF'], 25:['vapor','passao'], 26:['corrente','corteG'], 27:['gongo','sombra']
};
function perigo(s,a,m){
 const n=a.n,v=a.perigo,q=perigos[n],anterior=m.perigo;
 if(v===anterior)return;
 m.perigo=v;
 if(anterior?.bateu){
  m.reserva=a.tempo+.8;
  if(n===23)eco(s,anterior,.56,.08);
  else if(q?.[1])s.em(efeito(s,q[1]),anterior.cx,anterior.cz,{v:.37,r:.85,w:.19});
 }
 if(!v||v.fora||!q)return; // em X23 a entrada é o próprio evento ecoLocal
 if(n===7)sinal(s,'sinao',.48,.77,v.carga-.14,.3);
 else sinal(s,q[0],.39,n===24 ? .78 : .88,v.carga-.1,.19);
}

// Todos os avisos usam o relógio da lei. Pausa e troca de sala não deixam temporizadores pendentes.
function ritmos(s,b,a,m){
 const n=a.n,t=a.tempo,antes=m.t??t;
 if(t===m.t)return;
 const mudou=(p,atraso)=>Math.floor((t-atraso)/p)>Math.floor((antes-atraso)/p);
 m.t=t;
 perigo(s,a,m);
 if(n===14||n===19){
  const ambar=n===14,p=ambar?6:4;
  // O aviso antecede o toque em 0,75 s. Na X14, o bônus de golpe dura 0,9 s.
  if(mudou(p,p-1.65))sinal(s,ambar?'trava':'passao',.38,ambar ? .67 : .81,.38);
  if(a.parar&&!m.parar){
   if(ambar)sinal(s,'sino',.55,.82,.83,.1);
   else {
    sinal(s,'impactoSolo',.49,1.04,.81,.17);
    sinal(s,'sinao',.28,.58,.79,.1);
   }
  }else if(!a.parar&&m.parar&&!a.perigo)sinal(s,'ka',.39,1.2,.14,.04);
  m.parar=a.parar;
 }else if(n===8){
  if(m.lua!=null&&a.lua!==m.lua)sinal(s,['fogo','pingo','sombra'][a.lua],.25,.85,.65,.28);
  m.lua=a.lua;
 }else if(n===9){
  if(a.quieto&&!m.quieto)sinal(s,'corteP',.36,.72);
  m.quieto=a.quieto;
 }else if(n===12){
  if(mudou(4,3.16))sinal(s,'besta',.28,.67);
  if(a.vento>0&&!m.vento)sinal(s,'asa',.42,.87,1.56);
  m.vento=a.vento>0;
 }else if(n===25){
  const d=Math.hypot(b.her.x-a.s.cx,b.her.z-a.s.cz);
  const faixa=d<a.raio?'fogo':d>a.s.R*.69?'gelo':null;
  if(faixa&&faixa!==m.faixa&&t>=(m.proximo||0)){
   sinal(s,faixa,.26,.72,.58);m.proximo=t+1.5;
  }
  m.faixa=faixa;
 }else if(n===30){
  if(a.bloq&&!m.mare)sinal(s,'jorro',.35,.65);
  if(!a.bloq&&m.mare)sinal(s,'passoA',.33,.8);
  m.mare=a.bloq;
 }
}

const memoria=new WeakMap();
function acompanhar(j,b){
 const s=j.som,l=b.lei,a=l?.a;
 if(!l||b.fim||j.est!=='andar'||b.pausa)return;
 if(!audivel(s)){memoria.delete(b);return}
 let m=memoria.get(b);
 if(!m){
  m={proximo:b.t+.23,indice:b.P.andar};
  memoria.set(b,m);
 }
 if(m.a!==a){m.a=a;m.sala={}}
 if(a&&!a.concluiu)ritmos(s,b,a,m.sala);
 if(b.t<m.proximo)return;
 // Preserve os intervalos para os avisos de ritmo durante o combate.
 if(a&&!a.concluiu&&(a.perigo||a.quieto||a.tempo<m.sala.reserva||a.tempo>.85&&[8,12,13,14,19,23,30].includes(a.n)))return;
 ambiente(s,b,m.indice,m.chegou ? .103 : .18);
 m.chegou=true;m.indice=(m.indice+1+Math.floor(Math.random()*2))%3;
 m.proximo=b.t+entre(6.2,12.4);
}

// O mesmo banco de foley de Velaryn é preparado uma vez por contexto, inclusive na visita direta.
// A campanha mantém os temas, golpes e sinais comuns do motor. Os dois treinos ficam intactos.
const {prontos,faz}=R.velaryn;
for(const id of Object.keys(C.exp)){
 R[id]={prontos,faz,ev:eventos,fundo:{},troca:k=>k,quadro(){}};
}
const J=B.Jogo.prototype,clima=J.clima;
J.clima=function(b){
 clima.call(this,b);
 if(b.ex.num&&C.exp[b.run.exp])acompanhar(this,b);
};
})(window.BT);
