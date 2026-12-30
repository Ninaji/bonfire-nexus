// PROPOSTA de paletas para A Lua que Parou. Todas as figuras, poses e armas
// vêm do Castelo Dobrado e das Entranhas de Velaryn, sem mudar sua geometria.
(function (B) {
'use strict';
const {TIPOS,TOM,Campanha:C}=B;
const V=TOM.velaryn;
function tingir(ficha){
  const F=TIPOS[ficha.modelo].faz(), rgb=F.c, atributos=F.a;
  const [sombra,pano,metal,realce,luz]=ficha.paleta.map(B.rgb);
  const cor=ficha.chefe?pano:[pano,sombra,pano,realce,sombra,pano][ficha.indice];
  const acento=ficha.cor?B.rgb(ficha.cor):ficha.indice%2?realce:luz;
  // As cores já estão no espaço linear. Guardar a sombra original de cada face
  // preserva as dobras, as peças pequenas e os tons naturais de pele.
  for(let i=0,j=0;i<rgb.length;i+=3,j+=4){
    const r=rgb[i],g=rgb[i+1],b=rgb[i+2],pico=Math.max(r,g,b);
    const brilho=atributos[j+2],aco=atributos[j+1]>.45;
    if(!brilho&&!aco&&(pico<.014||r>g*1.35&&g>b*1.42&&g>.064))continue;
    const tinta=brilho?acento:aco&&r>g*1.18?metal:pico<.03?sombra:pico>.26?acento:cor;
    const max=Math.max(...tinta),peso=brilho?.87:aco?.56:.74;
    const intensidade=brilho?1:Math.min(1.35,(pico*.66+max*.34)/max);
    for(let k=0;k<3;k++)rgb[i+k]+=peso*(tinta[k]*intensidade-rgb[i+k]);
  }
  return F;
}
for(const ex of Object.values(C.exp)){
  for(const id of ex.elenco){
    const ficha=B.OFICIAIS[id]||B.TROPAS[id];
    if(!ficha?.modelo)continue;
    const corpo=TIPOS[ficha.modelo];
    // O construtor do Palco enumera TIPOS ao abrir o Nexus. O carregamento
    // destas variantes é local, através do fazElenco da expedição escolhida.
    // As duas duplas de ilusões podem continuar vivas ao lado do original.
    const cap=ficha.ilude?Math.max(5,corpo.cap):ficha.golpes?corpo.cap:90;
    const tipo={...corpo,cap,faz:()=>tingir(ficha)};
    Object.defineProperty(TIPOS,id,{value:tipo,configurable:true});
  }
  // Os ataques de Velaryn usam os emissores originais de corrente, fumaça,
  // poças e projéteis. A iluminação e o clima continuam a cargo do mapa.
  const tom=TOM[ex.id],anterior=tom.entra;
  tom.ev={...tom.ev};
  for(const nome of ['arremesso','respingo','poca','corroi','cresceu','trombou','puxou','berro','fumacinha','afunda','prepara','batida'])tom.ev[nome]=V.ev[nome];
  tom.entra=function(p,P){
    if(!p.pocas){
      const borda=p.el.un.uBorda.value.clone(),frente=p.el.un.uFrente.value.clone();
      const vela=V.vela,luz=V.luz;
      V.entra(p,{tema:'terraco'});
      V.vela=vela;V.luz=luz;
      p.el.un.uBorda.value.copy(borda);p.el.un.uFrente.value.copy(frente);
    }
    p.puxo=null;
    anterior?.call(this,p,P);
  };
  tom.solto=V.solto;
  tom.oficial=function(p,b,e,q,dt){
    const id=e.tipo;
    e.tipo=e.of.modelo;
    try{V.oficial(p,b,e,q,dt)}finally{e.tipo=id}
  };
}
// Só as cores da região atual precisam ficar na GPU. Os retratos são imagens
// próprias da interface e continuam em cache ao voltar de uma expedição.
const entra=B.Palco.prototype.entra;
B.Palco.prototype.entra=function(P,...args){
  const anterior=this.P?.ex;
  if(anterior&&C.exp[anterior.id]&&anterior!==P.ex){
    if(this.pocas)this.pocas.m.visible=false;
    for(const id of anterior.elenco){
      const tipo=this.el.tipos[id];
      if(!tipo||!(B.OFICIAIS[id]||B.TROPAS[id])?.modelo)continue;
      tipo.m.removeFromParent();
      tipo.g.dispose();
      delete this.el.tipos[id];
    }
  }
  return entra.call(this,P,...args);
};
})(window.BT);
