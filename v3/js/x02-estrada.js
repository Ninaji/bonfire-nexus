// X02 • Emboscada na estrada.
(function(B){
'use strict';
const bando={pano:'e89d28',forro:'b74127',acento:'ffda72',armadura:'6a3435',couro:'a75933'};
const escolta={pano:'c73e22',forro:'dc9338',acento:'fff6a1',armadura:'734137',couro:'99492b',escudo:'da8a29'};
const contato={t0:.061,t1:.072,t2:.057,t4:.059,t5:.060};
for(const i of [0,1,2,3,4,5]){
  const k='t'+i;
  B.variante('x02_'+k,{base:'x09_'+k,paleta:[0,2,5].includes(i)?bando:escolta,adianta:contato[k]});
}
B.variante('x02_o1',{base:'x09_o1',paleta:bando});
B.variante('x02_o2',{base:'x09_o3',paleta:escolta});
B.variante('x02_o3',{base:'x04_o3',paleta:{...bando,manga:'c78b49'}});
B.variante('x02_chefe',{base:'x04_o2',paleta:{...escolta,pano:'b82934',forro:'752340',manga:'e5933e',acento:'fae7aa'}});
})(window.BT);
