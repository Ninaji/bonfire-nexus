
// Tarnubek · metal da doca. As mesmas armas e os mesmos ossos conservam
// as ações de cada posto. No píer, as funções do bando que fugiu passam
// para três chassis do guincho, sem outra entrada na tabela de combate.
(function(B){
'use strict';
const clara='94f4eb',aco='375060',ferro='212f3e',zinco='7da6b0',cobre='ba5d2e',latao='e7a852';
const soltas=[0,2,5].map(i=>'x17_t'+i);
const nome=B.TROPAS.x17_t1.nome,nomes=soltas.map(k=>B.TROPAS[k].nome);
const par=[-1,1],H=Math.PI*.5;
function vigia(F,x,y,z,r){
 F.em(x,y,z,H,0,0,r);
 F.cor(latao,.6).lofa([[-.42,1],[-.13,1.17],[.16,1.17],[.36,1.02]],10);
 F.cor(ferro,.45).lofa([[.36,.927],[.41,.9],[.49,.84]],10);
 F.cor(clara,0,1.58).lofa([[.49,.719],[.63,.636],[.734,.371]],10);
 F.sai();
}
function capuz(F,id){
 // Retira somente a antiga cabeça. Não se perde qualquer chave de arma, mão ou cauda.
 let k=0;
 for(let i=0;i<F.p.length/3;i++){
   if(F.a[4*i]===2)continue;
   if(i!==k){
     for(const tabela of [F.p,F.c,F.n])for(let j=0;j<3;j++)tabela[3*k+j]=tabela[3*i+j];
     for(let j=0;j<4;j++)F.a[4*k+j]=F.a[4*i+j];
   }
   k++;
 }
 F.p.length=F.c.length=F.n.length=k*3;F.a.length=k*4;
 F.osso(2);
 const mestre=id==='x17_o2',largura=id==='x17_t0'?1.223:mestre?1.267:1;
 F.em(0,0,0,0,0,0,largura);
 F.cor(aco,.38).lofa([[-.041,.091],[.026,.164],[.218,.168],[.294,.139],[.334,.068]],10,{e:3.1});
 F.cor(cobre,.49).lofa([[.211,.171],[.244,.179],[.272,.158]],10,{e:3.13});
 F.cor(latao,.51).lofa([[.305,.108],[.333,.127],[.361,.121]],9);
 F.cor(ferro,.46).lofa([[.347,.082],[.374,.101]],9);
 vigia(F,0,.139,.169,.094);
 for(const d of par){
   F.em(.157*d,.165,0,0,0,-d*H);
   F.cor(cobre,.46).lofa([[-.037,.078],[.051,.078],[.064,.066]],8);
   F.cor(zinco,.39).lofa([[.064,.045],[.079,.04]],7);
   F.sai();
   if(mestre){
     F.em(.088*d,.318,-.064,0,0,-d*.329);
     F.cor(ferro,.51).lofa([[0,.049],[.129,.044],[.139,.063],[.157,.065]],7);
     F.sai();
   }
 }
 F.sai();
 F.osso(1);
 const w=mestre?.352:.195;
 for(const d of par){
   F.em(d*w*.72,.337,-w*.836,0,0,-d*.154);
   F.cor(ferro,.45).lofa([[-.115,.052],[.153,.046],[.189,.059],[.203,.059]],7);
   F.cor(cobre,.42).lofa([[.091,.056],[.138,.057]],7);F.sai();
 }
 if(!mestre)vigia(F,0,.233,.154,.066);
}
function quadrupede(F){
 // A mandíbula inferior continua no osso 3, com o mesmo alcance.
 F.osso(2);
 F.em(0,.041,.064);
 F.cor(aco,.42).lofa([[-.103,.222,.267],[.093,.269,.296],[.208,.171,.251]],9,{e:3.5});
 for(const d of par){
   F.em(d*.183,.075,.14,0,d*.349);vigia(F,0,0,.103,.102);F.sai();
 }
 F.sai();
 F.em(0,.006,.316,H);
 F.cor(cobre,.45).lofa([[-.042,.163,.102],[.193,.146,.088],[.262,.112,.073]],8,{e:3.72});
 F.sai();
 F.osso(1);
 for(const d of par){
  F.em(d*.239,.313,-.153,0,0,-.285*d);
  F.cor(ferro,.54).lofa([[-.141,.096],[.233,.083],[.261,.109],[.311,.109]],8);
  F.cor(latao,.4).lofa([[.19,.091],[.229,.092]],8);F.sai();
 }
}
function automato(F,id){
 const tons=[ferro,aco,cobre,latao,zinco,clara].map(B.rgb);
 for(let i=0,j=0;i<F.p.length;i+=3,j+=4){
   const x=F.c[i],y=F.c[i+1],z=F.c[i+2],p=Math.max(x,y,z);
   const t=F.a[j+2]>.01?5:p<.026?0:x>y*1.24?(p>.368?3:2):p<.22?1:4;
   const esc=.698+.346*p;
   for(let u=0;u<3;u++)F.c[i+u]=tons[t][u]*esc;
   F.a[j+1]=Math.max(.327,F.a[j+1]);F.a[j+3]=0;
 }
 if(id==='x17_t5')quadrupede(F);
 else capuz(F,id);
 return F;
}
for(const id of ['x17_t1','x17_t3','x17_t4','x17_o2']){
 const tipo=B.TIPOS[id],faz=tipo.faz;
 tipo.faz=()=>automato(faz(),id);
}
const tom=B.TOM.x17,entrada=tom.entra;
tom.entra=function(p,P){
 entrada.call(this,p,P);
 const cais=P.andar===2;
 for(const [i,id] of soltas.entries()){
   const el=p.el,atual=el.tipos[id],modelo=B.TIPOS[id];
   B.TROPAS[id].nome=cais?nome:nomes[i];
   if(!!atual.doca===cais)continue;
   const corpo=modelo.faz();
   if(cais)automato(corpo,id);
   atual.m.removeFromParent();
   atual.g.dispose();
   el.registra(id,corpo,modelo.cap,modelo.vazado);
   el.tipos[id].doca=cais;
 }
};
})(window.BT);
