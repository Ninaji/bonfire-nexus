// Só a interação no terceiro portal abre a carta de viagem.
(function(B){
'use strict';
const C=B.Campanha,J=B.Jogo.prototype,T=B.Telas.prototype;
// Um local com arte própria precisa do módulo registrado no índice.
// Se um script não chegou na abertura, tentar só aquele arquivo na
// mesma pasta do jogo, sem recarregar o Nexus nem recriar a partida.
const locais=new Map(),grausAnteriores=new WeakMap();
for(const s of document.querySelectorAll('script[data-locais]')){
 for(const id of s.dataset.locais.split(' '))locais.set(id,s);
}
const completo=id=>{
 const s=locais.get(id),tipo=B.CENARIOS[id];
 return !s||!!(tipo&&tipo.name!=='Campanha'&&
  (id!=='x06'||typeof B.criarNau==='function'&&typeof B.vigilia==='function')&&
  (id!=='x07'||typeof B.MARCOS?.crepusculo==='function')&&
  (id!=='x08'||typeof B.MARCOS?.lunareth==='function')&&
  (!s.hasAttribute('data-usa-kit')||B.KITLOCAL?.caber)&&
  (!s.hasAttribute('data-usa-marcos')||B.MARCOS?.[id]));
};
function reler(origem){
 if(!origem)return Promise.resolve(false);
 const url=new URL(origem.src);
 if(url.origin!==location.origin||url.protocol!==location.protocol||
    !url.href.startsWith(new URL('js/',location.href).href))return Promise.resolve(false);
 url.searchParams.set('tentativa',Date.now());
 return new Promise(resolve=>{
  const s=document.createElement('script');
  const fim=ok=>{clearTimeout(limite);s.onload=s.onerror=null;s.remove();resolve(ok)};
  const limite=setTimeout(()=>fim(false),2400);
  s.onload=()=>fim(true);s.onerror=()=>fim(false);s.src=url.href;
  document.head.appendChild(s);
 });
}
async function recuperar(id){
 const s=locais.get(id);
 if(!B.CENARIOS[id]&&!await reler(document.querySelector('script[data-base-campanha]')))return false;
 if(s.hasAttribute('data-usa-kit')&&!B.KITLOCAL?.caber&&
    !await reler(document.querySelector('script[data-kit-locais]')))return false;
 if(s.hasAttribute('data-usa-marcos')&&!B.MARCOS?.[id]&&
    !await reler(document.querySelector('script[data-marco~="'+id+'"]')||document.querySelector('script[data-marcos-locais]')))return false;
 if(id==='x06'&&typeof B.criarNau!=='function'&&
    !await reler(document.querySelector('script[data-nau-tremaynor]')))return false;
 if(id==='x06'&&typeof B.vigilia!=='function'&&
    !await reler(document.querySelector('script[data-vigilia-tremaynor]')))return false;
 if(id==='x07'&&typeof B.MARCOS?.crepusculo!=='function'&&
    !await reler(document.querySelector('script[data-crepusculo]')))return false;
 if(id==='x08'&&typeof B.MARCOS?.lunareth!=='function'&&
    !await reler(document.querySelector('script[data-lunareth]')))return false;
 if(!completo(id))await reler(s);
 return completo(id);
}
// Criaturas sem fala ficam com os mesmos avisos de fase e queda dos oficiais.
const falaOriginal=T.fala;
T.fala=function(quem,txt,k,d){
 if(this.ex?.num&&!txt)return;
 return falaOriginal.call(this,quem,txt,k,d);
};
const falar=J.conversa;
J.conversa=function(n,exp){
 if(n.acao==='expedicao'){
  if(exp==='campanha'){
   const p=this.ui.prox;
   if(this.est==='nexus'&&p?.ativo&&p.id==='campanha'&&this.nex.portais.includes(p)){
    grausAnteriores.set(this,{jogo:this.grau,perfil:this.pf.grau,tinha:Object.hasOwn(this.pf,'grau')});
    C.mapa(this);
   }
   return;
  }
  if(C.exp[exp||this.pf.exp])exp=this.pf.ultimoTreino==='velaryn'?'velaryn':'tsunari';
 }
 return falar.call(this,n,exp);
};
const comeca=J.comeca,resultado=J.resultado,abre=J.abre;
for(const x of Object.values(C.exp)){
 Object.assign(x.textos,{
  aoi:['Postos tomados  {n} / {t}','Posts taken  {n} / {t}'],chefe:x.chefe,
  restam:x.num===2?['{n} bandidos','{n} bandits']:['{n} inimigos','{n} enemies'],
  entre:['Avance para o confronto','Reach the boss'],suba:['Ache a passagem','Find the passage'],sair:['Atravesse a passagem','Take the passage'],
  venceu:x.num===27?['Ato V concluído','Act V complete']:['Vitória','Victory'],nome:[atoLocal(x,0),atoLocal(x,1)]
 });
 x.salas=Object.fromEntries(Object.entries({entrada:['Limiar','Threshold'],patio:['Travessia','Crossing'],santuario:['Abrigo','Shelter'],guarnicao:['Posto da ronda','Watch post'],tesouro:['Depósito','Cache'],escada:['Passagem','Gate'],arena:x.chefe}).map(([k,v])=>[k,[v]]));
}
function atoLocal(x,i){return (x.ato===5?['Paralela','Side quest'][i]:['Ato ','Act '][i]+C.siglas[x.ato])+' · '+x.local}
J.comeca=async function(andar,grau,robo,exp){
 if(exp==='campanha')exp=C.proxima(this.pf);
 if(!exp&&C.exp[this.pf.exp])exp=robo?'tsunari':C.proxima(this.pf);
 if(C.exp[exp]&&!this.testeCamp&&!C.aberta(this.pf,exp))exp=C.proxima(this.pf);
 if(!completo(exp)&&!await recuperar(exp)){
  console.warn('Bonfire Nexus · cenário indisponível',exp);
  const anterior=grausAnteriores.get(this);
  if(anterior){
   this.grau=anterior.jogo;
   if(anterior.tinha)this.pf.grau=anterior.perfil;else delete this.pf.grau;
  }
  return this.nexus();
 }
 if(C.exp[exp]){
  this.campLivre=!!this.testeCamp||!!robo||andar>0;
  if(!this.testeCamp&&!robo&&['velaryn','tsunari'].includes(this.pf.exp))this.pf.ultimoTreino=this.pf.exp;
 }
 const r=comeca.call(this,andar,grau,robo,exp);
 if(C.exp[exp]&&this.run?.exp===exp){
  const d=C.caderno(this.run),w=this.pf.jornada;
  d.sinais=w.sinais.slice();d.memoria=JSON.parse(JSON.stringify(w.memoria));
 }
 return r;
};
J.resultado=function(){
 const r=this.run,x=C.exp[r.exp];
 const concluiu=x&&!this.campLivre&&r.venceu&&r.andar===2&&!this.comRobo;
 if(concluiu){
  const w=this.pf.jornada,d=C.caderno(r);
  w.vitorias[x.id]=(w.vitorias[x.id]||0)+1;w.ultimo=x.id;
  w.memoria[x.id]=d.escolhas.slice();
  if(!w.sinais.includes(x.id))w.sinais.push(x.id);
  this.pf.exp=C.proxima(this.pf);
 }
 const retorno=resultado.call(this);
 if(concluiu){
  // O parágrafo do placar preserva o ato e o destino. Atalhos e derrotas não revelam o fim.
  const local=this.ui.menu.querySelector('.nota')?.previousElementSibling;
  if(local){
   const fim=document.createElement('span');
   fim.className='camp-desfecho';
   fim.style.cssText='display:block;max-width:34em;margin:.45em auto 0;line-height:1.22;text-wrap:balance';
   fim.textContent=x.desfecho[B.lingua];
   local.append(fim);
  }
 }
 return retorno;
};
// As provas em localhost nunca desbloqueiam missões nem pagam prêmios no perfil do jogador.
J.abre=async function(){
 const q=new URLSearchParams(location.search),k=q.get('exp');
 const teste=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&Object.hasOwn(C.exp,k);
 if(teste){this.testeCamp=true;this.salva=()=>{}}
 await abre.call(this);
 if(teste){
  const n=v=>B.lim(q.get(v)|0,0,2);
  this.ui.fecha(1);await this.comeca(n('andar'),n('grau'),q.get('robo')==='1',k);
 }
};
})(window.BT);
