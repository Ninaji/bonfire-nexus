// V3 · Variantes por espécie. A direção visual é independente da ficha de combate.
(function(B){
'use strict';
const {TIPOS,POSE,lim,suave}=B;
const temas=Object.freeze({
  medieval:[1,2,4,5,6,10,30],japao:[28,29],nordico:[3,20,21,23],deserto:[11,12,13,14,15],
  demonio:[26,27],draco:[24,25],steampunk:[16,17,19],celtico:[8,9,22],gotico:[7,18]
});
const porLocal=Object.freeze(Object.fromEntries(Object.keys(temas).flatMap(k=>
  temas[k].map(n=>['x'+String(n).padStart(2,'0'),k]))));
// Pigmentos autorizados de cada figurino. Na cabeça, só a cor da touca ou elmo e seu forro.
// Cada par é o pano principal e seu forro. A sombra facetada de Forma permanece.
const tecidos={
  x09_t0:['ed4936','872039'],x09_t2:['932747','392040'],x09_t5:['e27036','6d2539'],
  x09_t1:['c6304d','4b3a64'],x09_t3:['445579','24365a'],x09_t4:['954136','273753'],
  x09_o1:['814272','3f2351'],x09_o2:['297479','1c4052'],x09_o3:['bb353d','792034'],
  x04_t5:['b3662c','723223','d6904b','cd2728'],
  x04_o2:['225572','17243c','479e99','a72934'],x04_o3:['be572a','673032','7d4130','e9722f']
};
function preparar(base,paleta){
  const [pano,forro,manga,lenco]=tecidos[base],mapa={[pano]:paleta.pano,[forro]:paleta.forro};
  if(manga){mapa[manga]=paleta.manga;mapa[lenco]=paleta.acento}
  else{mapa['741f3a']=paleta.acento;mapa['2f3651']=paleta.armadura;mapa['482837']=paleta.couro}
  if(base==='x04_t5'){
    mapa['899fba']=paleta.malho;mapa['75311b']=paleta.chapeu;
  }
  if(base==='x09_t4'||base==='x09_t1'||base==='x09_t3')mapa['8f4730']=paleta.escudo;
  // A cor de Forma.tri é o produto de um RGB linear e um único escalar.
  // Testar a razão dos três canais preserva exatamente a variação de cada face.
  const trocas=Object.entries(mapa).filter(([,c])=>c).map(([de,para])=>[...B.rgb(de),...B.rgb(para),(base.startsWith('x09_')&&(de===pano||de===forro))||de==='75311b',de==='899fba']);
  return f=>{
    const {a,c}=f;
    for(let i=0,j=0;i<c.length;i+=9,j+=12){
      if(a[j+2]||a[j+3])continue;
      for(const m of trocas){
        if(a[j]===2&&!m[6])continue;
        if(m[7]&&(a[j]!==13||f.p[i]<.24))continue;
        const v=c[i]/m[0];
        if(v<.67||v>1.13||Math.abs(c[i+1]-m[1]*v)>1e-10||Math.abs(c[i+2]-m[2]*v)>1e-10)continue;
        for(let p=i;p<i+9;p+=3){c[p]=m[3]*v;c[p+1]=m[4]*v;c[p+2]=m[5]*v}
        break;
      }
    }
  };
}
// Antecipação visual conforme a distância e a arma. A cópia de leitura
// herda os dados da batalha e só altera o instante usado pelo desenho.
function sincronizar(Rig,adianta){
  if(!adianta)return Rig;
  return class extends Rig{
    atualiza(dt,e,t,her){
      this.emGolpe=false;
      if(e.est==='carrega'||e.est==='recupera'){
        const q=e.est==='carrega'?Math.min(-dt,e.t-(e.dur||e.q.carga)):e.t;
        if(q>=-adianta&&q<.261){
          if(this.fonte!==e){this.fonte=e;this.leitura=Object.create(e)}
          this.leitura.est='recupera';
          this.leitura.t=q+adianta*(1-suave(lim((q-.042)/.219,0,1)));
          this.emGolpe=true;e=this.leitura;
        }
      }
      super.atualiza(dt,e,t,her);
    }
    escreve(D,o,x,y,z,yaw,k,e,t){
      super.escreve(D,o,x,y,z,yaw,k,this.emGolpe&&this.fonte===e?this.leitura:e,t);
    }
  };
}
function variante(destino,{base,tema=porLocal[destino.slice(0,3)],paleta,pose,adianta}){
  const T=TIPOS[destino],fonte=TIPOS[base];
  const erro=causa=>{throw Error('Variante '+destino+' ← '+base+' • '+causa)};
  if(!Object.hasOwn(temas,tema))erro('tema desconhecido '+tema);
  if(!T||!(B.TROPAS[destino]||B.OFICIAIS[destino])||T===fonte)erro('destino inválido');
  if(B.OFICIAIS[destino]&&(B.OFICIAIS[base]?.modelo!==B.OFICIAIS[destino].modelo))
    erro('o posto exige a mesma função de minichefe');
  if(!fonte?.faz)erro('base inexistente ou ainda não carregada');
  if(!Object.hasOwn(tecidos,base))erro('base sem tintas de tecido cadastradas');
  if(!fonte.rig)erro('base sem articulação de variante');
  if(!paleta?.pano||!paleta.forro)erro('informe pano e forro');
  for(const [parte,cor] of Object.entries(paleta)){
    if(!['pano','forro','manga','acento','armadura','couro','escudo','malho','chapeu'].includes(parte))erro('tecido desconhecido '+parte);
    if(typeof cor!=='string'||!/^[0-9A-Fa-f]{6}$/.test(cor))erro('cor inválida em '+parte);
  }
  const pintar=preparar(base,paleta);
  const ficha=B.TROPAS[destino]||B.OFICIAIS[destino],modelo=TIPOS[ficha.modelo];
  const Rig=pose||class extends fonte.rig{
    constructor(id,k,corpo){
      super(id,base,corpo||k); // posto de origem para acessórios e correções de pose
      this.tipo=k;this.T=T;
      if(T.arma!==fonte.arma){
        this.G=POSE.GUARDA[T.arma];this.m.par=this.G.par;
      }
    }
  };
  Object.assign(T,{base,tema,arma:modelo.arma,quad:fonte.quad,cauda:fonte.cauda,
    m:{...fonte.m},rig:sincronizar(Rig,adianta),faz(){
      const f=fonte.faz();pintar(f);
      return f;
    }});
}
B.temasInimigos=porLocal;
B.variante=variante;
})(window.BT);
