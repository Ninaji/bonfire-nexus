// PROPOSTA · O combate do Nexus resolve todas as passagens. As leis agem por golpes, combos e esquivas.
// As três cartas, seus efeitos, a abertura das portas e a vitória são as da batalha original.
(function(B){
'use strict';
const C=B.Campanha, P=B.Batalha.prototype;
C.caderno=r=>r.diario||(r.diario={erros:0,escolhas:[],sinais:[],memoria:{},magias:[],trama:12});
const distancia=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
function chama(b,v){
 const r=b.run,antes=r.chama;r.chama=Math.min(r.chamaMax,r.chama+v);
 if(Math.floor(antes/100)<Math.floor(r.chama/100))b.e('chamaCheia');
}
const lei={
 comeca(b,l){
  const d=C.caderno(b.run);
  Object.assign(l,{d,n:b.ex.num});
 },
 evento(b,e,l){
  if(e.t==='sala'){
   const s=e.s;
   l.a=e.paz?null:{s,n:l.n,k:0,tempo:0,chefe:s.tipo==='arena',baixas:0,acertos:0,tecnicas:0,defesas:0,
    carga:0,barulho:0,tempoKo:-10,onda:0,quente:0,duplo:0,raio:4,tempoFx:0,tempoCura:0};
  }
  const a=l.a;if(!a)return;
  if(e.t==='capturada'&&a.s===e.s){
   if(e.s.tipo==='patio'&&b.run.andar<2){
    l.d.escolhas[b.run.andar]=a.defesas>=3?2:a.tecnicas>=4?1:0;
   }
   if(a.perigo)a.perigo.fora=true;
   l.a=null;return;
  }
  if(a.s.estado!=='luta'||b.fim)return;
  if(e.t==='oficialCaiu'&&e.of.chefe){a.concluiu=true;if(a.perigo)a.perigo.fora=true}
  if(e.t==='ferido')l.d.erros++;
  if(e.t==='acerto')a.acertos++;
  if(e.t==='ko')a.baixas++;
  if(e.t==='perfeita'||e.t==='aparo')a.defesas++;
  if(e.t==='golpe'&&['povo','tec','esp'].includes(e.k))a.tecnicas++;
  if(!a.concluiu)golpe(b,l,a,e);
 },
 depois(b,dt,l){
  const a=l.a;
  if(!a||a.concluiu||a.s.estado!=='luta')return;
  const delta=l.ultimo==null?dt:Math.min(dt,b.t-l.ultimo);l.ultimo=b.t;
  a.tempo+=delta;ritmo(b,l,a,delta);
 }
};
for(const x of Object.values(C.exp))x.lei=lei;

// Uma variação de combate por região. Não há trava de objetivo, invulnerabilidade extra,
// habilidade desativada nem mudança na lista de bênçãos.
function golpe(b,l,a,e){
 const n=a.n,h=b.her,d=l.d,t=a.tempo,ko=e.t==='ko',def=e.t==='aparo'||e.t==='perfeita',tec=e.t==='golpe'&&['tec','esp','povo'].includes(e.k);
 if(e.t==='golpe'){
  if(tec&&n===23&&!b.run.andar&&d.magias.length<20)d.magias.push(e.i||0);
  if(n===22&&tec)d.trama=Math.max(0,d.trama-3);
  const forte=e.k==='f'||tec;
  if(n===18||n===21){
   if(a.ultimo!=null&&a.ultimo!==forte){
    a.duplo=2.7;a.k++;a.marca=true;
    if(n===21)chama(b,3);
   }
   a.ultimo=forte;
  }
 }
 if(ko){
  if(n===1&&a.baixas%10===0&&a.baixas<=30){a.k++;chama(b,7)}
  if(n===2&&a.baixas%12===0)chama(b,8);
  if(n===3){a.fila=t-a.tempoKo<2.7?(a.fila||0)+1:1;if(a.fila%4===0){a.impeto=t+2.2;chama(b,4)}}
  if(n===5&&e.pes&&a.tempoFx<=0){a.tempoFx=2.1;b.mais(.18,()=>b.explodir(e.x,e.z,3.8,.82,{e:6,s:4,fogo:1}))}
  if(n===17&&a.baixas%48===0&&b.ali.length<6){const q=b.lugar(a.s,6);if(q)b.nascer(b.pp.aliado,q.x,q.z,a.s.id,'anda')}
  if(n===28&&a.baixas%20===0){b.curar(3);chama(b,5)}
  if(n===29&&a.baixas%13===0&&a.tempoFx<=0){a.tempoFx=1;b.mais(.14,()=>b.explodir(e.x,e.z,4.2,.95,{e:5,s:4,vis:'petala'}))}
  a.tempoKo=t;
 }
 if(n===7&&def){a.virada=t+3;chama(b,6)}
 if(n===11&&e.t==='esquiva'&&a.peso){
  const p=a.peso;a.peso=0;b.mais(.12,()=>b.explodir(e.x,e.z,2.5+p*.22,p*.2,{e:6,s:3,vis:'estilhaco'}));
 }
 if(e.t!=='acerto')return;
 if(n===8&&a.lua===2&&a.acertos%4===0)chama(b,2);
 if(n===10&&a.tempoCura<=0&&distancia(e,h)<4){b.curar(1,true);a.tempoCura=.75}
 if(n===11&&e.pes)a.peso=Math.min(5,(a.peso||0)+1);
 if(n===13)a.barulho=Math.min(100,a.barulho+1.7);
 if(n===15&&e.pes&&a.tempoFx<=0){
  const x=h.x*2-e.x,z=h.z*2-e.z;
  if(b.P.dentro(x,z,.5)){a.tempoFx=1.7;b.mais(.34,()=>b.explodir(x,z,3.8,.94,{e:5,s:4,gelo:1}))}
 }
 if(n===16){
  if(!e.pes){a.quente=3.4;a.k=1}
  else if(a.quente>0){a.quente=0;a.k=2;b.mais(.16,()=>b.explodir(e.x,e.z,3.2,.82,{e:5,s:3,vis:'estilhaco'}))}
 }
 if(n===18&&a.marca&&a.tempoFx<=0){a.marca=false;a.tempoFx=.9;b.mais(.13,()=>b.explodir(e.x,e.z,3.4,.8,{e:3,s:3,fogo:1}))}
 if(n===22&&!e.pes)d.trama=Math.min(12,d.trama+1);
}
// Os perigos usam os mesmos avisos projetados no chão e a mesma colisão dos oficiais.
function avisar(b,a,forma,tempo,raio,origem,ang=0,falso=false){
 if(a.perigo||a.s.estado!=='luta')return;
 const q=origem||b.her,linha=forma==='linha',anel=forma==='anel';
 const x=q.x-(linha?16*Math.sin(ang):0),z=q.z-(linha?16*Math.cos(ang):0);
 const v={x,z,y:b.P.altura(q.x,q.z),t:0,T:tempo,carga:tempo,forma,f:linha?'linha':anel?'anel':'alvo',yaw:ang,
  medida:linha?raio:anel?Math.max(.1,raio-3):0,raio:linha?32:raio,cor:falso?'88ceff':a.n===27?'b14dff':b.ex.cor,roxo:!falso,
  falso,solto:1,de:-1,cx:q.x,cz:q.z};
 b.avisos.push(v);a.perigo=v;
}
function disparar(b,a){
 const v=a.perigo,h=b.her;
 if(!v)return;
 if(v.fora){a.perigo=null;return}
 if(v.t<v.carga)return;
 v.bateu=!v.falso;v.fora=true;a.perigo=null;
 if(v.falso)return;
 const centro={x:v.cx,z:v.cz},pegou=(u)=>b.dentroAviso(v,u.x,u.z,u.r);
 if(pegou(h)&&!h.ar)b.ferir(5+b.run.grau,v.cx+Math.sin(v.yaw),v.cz+Math.cos(v.yaw),{roxo:true});
 if([4,13,26].includes(a.n)){
  for(const u of b.ini)if(u.vivo&&!u.of&&u.est!=='nasce'&&u.sala===a.s.id&&pegou(u)){
   const d=distancia(u,centro)||1;
   b.acertar(u,u.max*.56,(u.x-v.cx)/d,(u.z-v.cz)/d,9,5,8,{pes:true,eco:1});
  }
 }
 b.e('impacto',{x:v.cx,y:b.P.altura(v.cx,v.cz),z:v.cz,r:Math.min(5,v.raio),forca:.31,vis:a.n===19?'estilhaco':null});
}
function ritmo(b,l,a,dt){
 const h=b.her,s=a.s,n=a.n,t=a.tempo,d=l.d,centro={x:s.cx,z:s.cz},r=distancia(h,centro);
 const pulso=(p)=>Math.floor(t/p)>Math.floor((t-dt)/p);
 a.tempoFx-=dt;a.tempoCura-=dt;a.quente-=dt;a.duplo-=dt;a.vento=(a.vento||0)-dt;
 disparar(b,a);
 if(n===4&&pulso(7))avisar(b,a,'linha',1.65,2.6,h,Math.atan2(h.x-s.cx,h.z-s.cz));
 if(n===7&&pulso(8)&&!(a.virada>t))avisar(b,a,'anel',1.45,r+1.4,centro);
 if(n===8)a.lua=Math.floor(t/8)%3;
 if(n===9){a.quieto=t%8>=5;if(pulso(8))avisar(b,a,'disco',1.5,3.5,h)}
 if(n===12&&pulso(4)){a.vento=1.6;a.ang=Math.floor(t/4)*2.09}
 if(n===13){
  a.barulho=Math.max(0,a.barulho-dt*3.5);
  if(t>6&&!a.perigo&&(a.barulho>88||t-a.tempoKo>8&&pulso(9))){avisar(b,a,'linha',1.5,2.8,h,t);a.barulho=25}
 }
 if(n===14||n===19){
  const p=n===14?6:4;
  a.parar=t%p>=p-.9;
  if(n===19&&pulso(8))avisar(b,a,'anel',1.25,r+1.3,centro);
 }
 if(n===23&&pulso(6)){
  const k=d.magias[a.onda%Math.max(d.magias.length,1)]||0,falso=b.run.andar===1&&a.onda%3===1;
  avisar(b,a,k%2?'linha':'disco',1.4,2.8+k*.36,h,t,falso);a.onda++;
  b.e('ecoLocal',{falso});
 }
 if(n===24&&pulso(6))avisar(b,a,'disco',1.65,4.2,h);
 if(n===25){
  a.raio=4+1.5*Math.sin(t);
  if(pulso(5)&&(r<a.raio||r>s.R*.69))avisar(b,a,'disco',1.4,3.1,h);
 }
 if(n===26&&pulso(6))avisar(b,a,'linha',1.7,2.6,h,t*.37);
 if(n===27&&a.chefe&&pulso(6.5)){
  const grupo=C.atos[a.onda%4];a.onda++;
  const vencido=grupo.every(k=>d.sinais.includes(C.id(k)));
  avisar(b,a,a.onda%2?'disco':'linha',vencido?1.7:1.2,vencido?2.15:4,h,t);
 }
 if(n===30){
  a.bloq=t%10>6;
  if(a.bloq&&!h.ac&&r>4){h.vx+=(s.cx-h.x)*dt*17/r;h.vz+=(s.cz-h.z)*dt*17/r}
 }
}
const acerta=P.acertar,fere=P.ferir;
P.acertar=function(e,dano,kx,kz,emp,sobe,q,o){
 const a=this.lei?.a,n=a?.n,t=a?.tempo;
 if(a&&e.sala===a.s.id&&!a.concluiu){
  switch(n){
   case 3:if(a.impeto>t)emp*=1.26;break;
   case 6:if(Math.hypot(e.x-a.s.cx,e.z-a.s.cz)<8)dano*=1.17;break;
   case 7:if(a.virada>t)dano*=1.25;break;
   case 8:if(a.lua===0)dano*=1.14;break;
   case 9:if(a.quieto)dano*=1.2;break;
   case 12:if(a.vento>0&&kx*Math.sin(a.ang)+kz*Math.cos(a.ang)>0){emp*=1.45;sobe+=1.2}break;
   case 14:if(a.parar){q*=1.65;dano*=1.32}break;
   case 20:if(this.cadeia>=14){dano*=1.1;q*=1.16}break;
   case 21:if(a.duplo>0&&a.marca){dano*=1.2;q*=1.5}break;
   case 22:if(o?.pes&&this.lei.d.trama<=0)dano*=.88;else if(!o?.pes)dano*=1.15;break;
   case 30:if(!a.bloq)q*=1.24;break;
  }
 }
 return acerta.call(this,e,dano,kx,kz,emp,sobe,q,o);
};
P.ferir=function(dano,x,z,o){
 const a=this.lei?.a;
 if(a?.n===8&&a.lua===1)dano*=.76;
 return fere.call(this,dano,x,z,o);
};
})(typeof window!=='undefined'?window.BT:globalThis.BT);
