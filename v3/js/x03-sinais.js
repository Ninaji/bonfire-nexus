// Brinvalde · sinais de passagem. Peças só do cenário. A navegação e
// a batalha desconhecem estes animais, inclusive quando mergulham ou recuam.
(function(B,T){
'use strict';
const {cos,sin,PI,atan2,hypot}=Math, neve='e9f8fa',carvao='23253a',ocre='bf7739',azul='73bdde';
const cubo=(f,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>f.em(x,y,z,rx,ry,rz).cor(c).caixa(w,h,d,.009).sai();
function peca(g,f,x=0,y=0,z=0){
  const m=new T.Mesh(f.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.93}));
  m.castShadow=m.receiveShadow=true;
  m.position.set(x,y,z);g.add(m);
  return m;
}
function quadrupede(g,t){
  const raposa=t==='raposa',cabra=t==='cabra';
  const p=raposa?'c7e8f4':cabra?'c78852':'647393',m=raposa?'92acc9':cabra?'754433':'384567';
  const f=new B.Forma(382),a=new B.Forma(373),r=new B.Forma(417);
  cubo(f,p,0,.603,-.028,.429,.384,.916);
  cubo(f,m,0,.78,-.041,.366,.102,.796);
  cubo(f,neve,0,.706,.307,.452,.417,.327,.25);
  cubo(f,p,0,.861,.403,.362,.423,.32,.292);
  for(const s of [-1,1]){
    for(const z of [-.308,.287]){
      const x=s*.156;
      cubo(f,m,x,.337,z,.128,.429,.133,z<0?.23:-.016);
      cubo(f,carvao,x,.113,z-(z<0?.056:0),.108,.226,.113);
      cubo(f,carvao,x,.052,z+(z<0?-.031:.028),.126,.104,.151);
    }
    cubo(a,p,s*.143,.187,.011,.104,raposa?.261:.186,.121,.037,0,-s*.22);
    cubo(a,carvao,s*.148,.212,.072,.059,.111,.027,0,0,-s*.22);
    cubo(a,carvao,s*.124,.016,.194,.061,.069,.047);
    cubo(a,neve,s*.122,.029,.219,.027,.031,.016);
    if(cabra)a.cor(carvao).curva([[s*.105,.14,-.048],[s*.131,.33,-.077],[s*.183,.393,-.253],[s*.223,.279,-.338]],[.063,.059,.042,.008],5);
  }
  cubo(a,p,0,.018,.028,.382,.318,.313);
  cubo(a,neve,0,-.066,.205,.249,.142,.224);
  cubo(a,carvao,0,-.032,.307,.135,.083,.074);
  if(cabra)cubo(a,m,0,-.195,.193,.104,.173,.077,.31);
  cubo(r,m,0,.012,-.118,.145,.163,.282);
  if(!cabra){
    cubo(r,p,0,-.039,-.332,raposa?.253:.183,raposa?.286:.208,.398,-.269);
    cubo(r,neve,0,-.103,-.556,.151,.177,.194,-.303);
  }
  peca(g,f);
  return {cabeca:peca(g,a,0,1.007,.468),cauda:peca(g,r,0,.698,-.437)};
}

function passaro(g,t){
  const frio=t==='ave',cor=frio?azul:carvao,asa=frio?neve:'424563';
  const f=new B.Forma(384);
  cubo(f,cor,0,.235,0,.284,.294,.521,.192);
  cubo(f,asa,0,.344,.173,.278,.268,.249);
  cubo(f,cor,0,.467,.173,.244,.095,.231);
  cubo(f,frio?ocre:'584f49',0,.335,.342,.108,.088,.183);
  cubo(f,cor,0,.155,-.307,.213,.073,.278,.14);
  const asas=[];
  for(const s of [-1,1]){
    cubo(f,frio?carvao:neve,s*.139,.38,.218,.034,.044,.052);
    cubo(f,carvao,s*.081,.0615,.048,.049,.123,.053);
    const a=new B.Forma(386);
    for(let i=0;i<4;i++){
      const w=.564-.084*i;
      cubo(a,i%2?cor:asa,s*(.046+w*.49),-.023*i,.103-.092*i,w,.081,.112);
    }
    asas.push(peca(g,a,s*.118,.284,-.056));
  }
  peca(g,f);
  return {asas};
}

// A altura vem dos próprios triângulos de Brinvalde. O pequeno patamar
// termina fora do volume caminhável e recebe os quatro pés no mesmo plano.
function posto(cen,c,lado,trecho,t,esc){
  const v=cen.vale,r=t==='lobo'?1.49:t==='ave'?1.22:1.04;
  const az=atan2(c.dx,c.dz);
  let pos;
  tenta:for(const trecho2 of [trecho,.31,.66,.22,.8])for(const l of [lado,-lado]){
    const u=(c.meia+1.55+r*.56)*l,d=B.mist(c.sa+2.4,c.sb-2.4,trecho2);
    const x=c.ax+c.dx*d+c.dz*u,z=c.az+c.dz*d-c.dx*u,y=v.altura(x,z);
    if(v.lotes.some(p=>hypot(p.x-x,p.z-z)<p.r+r+.42)||
      cen.sinais.some(p=>hypot(x-p.x,z-p.z)<p.r+r+1.53)||
      cen.P.formas.some(f=>B.geo.sd(f,x,z)<r+.19))continue;
    const piso=cen.P.altura(c.ax+c.dx*d,c.az+c.dz*d);
    if(!isFinite(y)||Math.abs(piso-y)>3.6)continue;
    const apoio=t==='raposa'?Math.max(y+.076,piso+.08):Math.max(y+.68,piso+.57);
    if(t!=='raposa'&&cen.ocupado(x,apoio,z,t==='ave'?1.94:r,t==='ave'?4.9:t==='corvo'?3.1:1.92))continue;
    pos={x,y:apoio,z,l,r,d};break tenta;
  }
  if(!pos)return false;
  const {x,y,z,l}=pos;
  const g=new T.Group(),animal=new T.Group(),f=new B.Forma(378);
  cen.g.add(g);g.add(animal);g.position.set(x,y,z);
  const gelo=cen.P.andar===1;
  if(t==='raposa'){
    // O solo se eleva alguns centímetros entre raízes. Os dois tufos e a
    // curvatura da raiz continuam atrás das quatro patas.
    f.em(0,0,0,0,az-l*1.967);
    f.lofa([[-.81,1.18,.917],[-.054,.704,.861],[0,.581,.582]],7,{e:3.8,cores:i=>[i?'668a45':'695341']});
    for(const s of [-1,1]){
      f.cor('705142').curva([[s*.391,-.076,-.633],[s*.522,.127,-.523],[s*.593,.107,-.443],[s*.611,-.136,.671]],[.173,.164,.107,.044],6);
      for(let i=0;i<4;i++)f.cor(i%2?'6e9d4c':'83b346').curva([[s*.516,-.146,.135*i],[s*(.601+i*.032),.212+.072*sin(i*4),.147*i]],[.102,.002],4);
    }
    f.sai();
  }else f.lofa([[-(y-v.altura(x,z)+1.52),r*1.12],[-.31,r*1.21],[-.084,r*1.03],[0,r]],8,
    {e:3,cores:i=>[i===0?'59586a':i===1?'707384':gelo?neve:'86a08f']});
  if(t==='ave'){
    const ps=Array.from({length:10},(_,i)=>[.369*cos(i*.698132),.047,.369*sin(i*.698132)]);
    for(let i=0;i<2;i++)f.em(0,i*.068,0,0,i*.25).cor(i?'a3663d':'5c4241').curva(ps,.058,5).sai();
    for(const j of [-1,1])f.em(.143*j,.115,0).cor('b1d6df').bola(.114,.152,.109,6,4).sai();
  }
  peca(g,f);
  const bird=t==='ave'||t==='corvo';
  animal.scale.setScalar(esc);animal.rotation.y=az-l*(t==='cabra'?1.002:1.967);
  const partes=bird?passaro(animal,t):quadrupede(animal,t);
  cen.sinais.push({...pos,t,g,animal,...partes,az,fase:0,esc});
  return true;
}
function instalar(cen,c,l,u,t,esc){
  if(posto(cen,c,l,u,t,esc))return;
  for(const outro of cen.P.corr)if(outro!==c&&posto(cen,outro,l,u,t,esc))return;
}
B.CENARIOS.x03=class SinaisDeBrinvalde extends B.CENARIOS.x03{
  fundo(){
    super.fundo();
    const P=this.P;
    // Só o fundo de Brinvalde tem as copas altas. Reservar o volume do voo
    // depois de assentadas as árvores, sem alterar sua sequência de sorteio.
    const fundo=[...this.g.children].reverse().find(m=>m.material===this.materialFundo&&m.geometry?.attributes?.position.count>1000);
    this.copas=fundo?.geometry.attributes.position;
    this.sinais=[];
    const primeiro=P.corr[0],ultimo=P.corr.find(c=>P.salas[c.b].tipo==='arena')||P.corr[P.corr.length-1];
    if(!P.andar)instalar(this,primeiro,-1,.236,'lobo',1.184);
    else if(P.andar===1){
      instalar(this,primeiro,-1,.224,'corvo',1);
      instalar(this,primeiro,-1,.565,'corvo',1);
      instalar(this,primeiro,1,.732,'ave',1.5);
    }else{
      instalar(this,primeiro,1,.272,'cabra',1.028);
      instalar(this,ultimo,1,.646,'raposa',.828);
    }
    this.copas=null;
  }
  ocupado(x,y,z,r,h){
    const p=this.copas;
    if(!p)return false;
    const box=new T.Box3(new T.Vector3(x-r,y-.14,z-r),new T.Vector3(x+r,y+h,z+r)),tri=new T.Triangle();
    for(let j=0;j<p.count;j+=3){
      tri.a.fromBufferAttribute(p,j);tri.b.fromBufferAttribute(p,j+1);tri.c.fromBufferAttribute(p,j+2);
      if(box.intersectsTriangle(tri))return true;
    }
    return false;
  }
  atualiza(dt,b){
    super.atualiza(dt,b);
    const h=b?.her;if(!h)return;
    const t=this.tempo.value;
    for(const a of this.sinais){
      const {x,z,animal:m,l,az}=a,d=hypot(h.x-x,h.z-z);
      a.g.visible=d<57;
      if(!a.g.visible)continue;
      const perto=d<9;
      if(a.asas){
        const corvo=a.t==='corvo';
        // A ave faz um rasante sobre o ninho apenas se o viajante corre só.
        const corre=perto&&hypot(h.vx,h.vz)>4.1&&!b.ali?.some(q=>q.vivo&&hypot(q.x-h.x,q.z-h.z)<8);
        if(corvo)a.fase=B.lim(a.fase+dt*(d<15?1.25:-.49),0,1);
        else if(corre||a.fase>0)a.fase=a.fase+dt*.58>=1?0:a.fase+dt*.58;
        const u=corvo?B.suave(a.fase):sin(a.fase*PI);
        m.position.y=corvo?(1-u)*(2.38+.258*sin(t*3+a.d)):3.4-2.95*u+.118*sin(t*4);
        m.position.x=corvo?0:.816*sin(t*2);
        m.position.z=corvo?0:.716*cos(t*2);
        m.rotation.y=corvo?az-1.967*l:.25+2*t;
        const abrir=corvo?1-u:1;
        a.asas[0].rotation.y=-1.29*(1-abrir);
        a.asas[1].rotation.y=-a.asas[0].rotation.y;
        a.asas[0].rotation.z=.147*(1-abrir)+abrir*.814*sin(13*t+a.d);
        a.asas[1].rotation.z=-a.asas[0].rotation.z;
      }else{
        const lobo=a.t==='lobo',raposa=a.t==='raposa',alerta=raposa&&d<16;
        a.cabeca.rotation.y=sin(t*(alerta?6.76:1.46)+a.d)*.331;
        a.cabeca.rotation.x=.099*sin(t*2.3)-(perto?.154:0);
        a.cauda.rotation.x=lobo?-.528:raposa?.861+.29*sin(t*8):.621;
        a.cauda.rotation.y=(raposa?.871:.427)*sin(t*(alerta?13.1:3.3)+a.d);
        if(lobo){
          a.fase=B.lim(a.fase+dt*(d<8?2:-1),0,1);
          const u=B.suave(a.fase),lat=l*(u-.5)*.82;
          m.position.set(cos(az)*lat,1.076*a.fase*(1-a.fase),-sin(az)*lat);
        }
      }
    }
  }
};
})(window.BT,window.THREE);

