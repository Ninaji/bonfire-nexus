// Tremaynor • X06. PROPOSTA para a v3 a partir da ficha do Bonfire, da
// planta da Ilha da Noite e da faixa de luz de oito unidades do combate.
(function(B,T){
'use strict';
const {Forma,geo,mist}=B,{PECAS}=B.KITC;
const {bloco,pau,aro,cabo,moita,centro,yaw,cota,esplanada,estrada,saida,mobiliar,ancora,trama}=B.KITLOCAL;
const {sin,cos,atan2,abs,min,max,floor,ceil,hypot,PI}=Math,D=[-1,1],TAU=2*PI;
const pedra='5f6070',noite='383948',ferro='272e41',bronze='ba7750',ouro='e9ae63',roxo='57416e',
  prata='8eb1bb',madeira='54383a',corda='af8e65',pinho='83503f',luzes=['ffb77d','a4e7ff','7fffe0'];

// O cais de quarentena e as docas altas abrem para o mesmo estreito.
// A posição relativa de cada ofício acompanha a entrada das salas.
function distribuir(P,nivel){
  const lotes=[],A=P.andar,s=P.salas,c=P.corr[0],q=(c.sa+c.sb)/2;
  function por(k,r,x,z,y,t,id){
    if(P.formas.some(f=>geo.sd(f,x,z)<r+1.72)||
       lotes.some(p=>hypot(p.x-x,p.z-z)<p.r+r+1.2))return;
    const l={k,x,z,y,t,id,r,h:y-nivel};lotes.push(l);return l;
  }
  function janela(k,r,y,seq,lado,rot){
    for(const u of seq)for(const d of lado){
      const [x,z]=centro(c,u,d),t=rot==null?atan2(c.ax-x,c.az-z):yaw(c)+rot;
      const l=por(k,r,x,z,y,t,0);if(l)return l;
    }
  }
  // O navio de serviço atraca de costado ao estrado do guindaste.
  const eixo=[q+1,q+4,q-3,q-6,q+8];
  if(A)janela('docas',16.7,nivel+1.205,eixo,[-23.8,-25.7,-30.11,-33.4],-1.12);
  else {
    const t=janela('triagem',12.41,s[0].y+.342,eixo,[-19.61,-22.44,-26.18,-31.72]);
    if(t){
      const u=s[0],dist=hypot(t.x-u.cx,t.z-u.cz);
      const a=(t.x-u.cx)/dist,b=(t.z-u.cz)/dist;
      t.ponta=dist-min(...u.f.pl.map(f=>{
        const n=f.nx*a+f.nz*b;
        return n>.00001?(f.d-f.nx*u.cx-f.nz*u.cz)/n:1e4;
      }));
    }
  }
  janela('farois',12.34,s[1].y+2.67,[c.L+5,c.L+11,c.L+20,c.L+29,c.L-5,c.L-13,q,q+6],
    [-20.6,-25.7,-31.3,-36,-42.34,-51.8,-59.7]);
  function junto(id,k,r,y,preferencias){
    const m=s[id],v=P.corr.find(p=>p.b===id)||c,rot=yaw(v);
    const pos=preferencias.map(a=>a*PI/180+rot);
    // O acesso desemboca em espaço de manobra livre. A variante fica
    // no mesmo quadrante do cais, conservando o eixo visual do serviço.
    const carga=m.props.filter(o=>!o.solto).concat(m.quebra);
    let reserva;
    for(const d of [1.01,1.29,1.68,2.03,2.49])for(const t of pos){
      if(reserva?.ponta&&d>1.01)break;
      const L=m.R*d+r+2.87;
      for(const offset of (k==='agulhas'?[0]:[0,-9,9,-16,16,-24,24,-32,32])){
        const b=t+offset*PI/180,a=sin(b),e=cos(b);
        // A boca da Passagem deve mostrar o mar entre os dois mastros.
        if(m.saida&&a*m.fx+e*m.fz>.798)continue;
        const p=por(k,r,m.cx+a*L,m.cz+e*L,y,b+PI,id);
        if(!p)continue;
        if(k==='agulhas')return p;
        // Rampa de serviço até a última pedra da sala, atrás do guarda-corpo.
        const u=min(...m.f.pl.map(f=>{
          const v=f.nx*a+f.nz*e;
          return v>.00001?(f.d-f.nx*m.cx-f.nz*m.cz)/v:1e4;
        }));
        const l=L-u;
        const x=m.cx+a*u,z=m.cz+e*u;
        if(l<r+8&&!P.formas.some(f=>f!==m.f&&geo.sd(f,x,z)<2.63)){
          p.ponta=l;
          if(!carga.some(o=>(x-o.x)*a+(z-o.z)*e<1.57+o.r&&abs((x-o.x)*e-(z-o.z)*a)<1.17+o.r))return p;
        }
        lotes.pop();
        if(!reserva||!reserva.ponta&&p.ponta)reserva=p;
      }

    }
    if(reserva)lotes.push(reserva);
    return reserva;
  }
  if(!A)junto(0,'balcao',7.41,s[0].y+.12,[89,106,64,122,-94,-121]);
  else janela('agulhas',6.11,nivel,[q-1,q+9,q+17],[19,24,31]);
  junto(A?4:2,'forte',13.81,s[A?4:2].y+.148,[6,34,-33,66,-73,91,-99,115,-119]);
  junto(A?2:4,'sinais',10.37,s[A?2:4].y+.106,[-21,14,42,-61,89,-92,116,-119]);
  junto(5,'deposito',11.71,s[5].y+.082,[0,33,-38,63,-68,92,-92]);
  junto(3,'socorro',8.68,s[3].y+.103,[-35,26,64,-82,100,-112]);
  junto(6,A?'vigia':'sete',11.64,s[6].y+.143,[35,-41,-61,81,-85,107]);
  junto(6,A?'agulhas':'bateria',8.16,A?nivel:s[6].y+.173,[-33,38,62,-64,91,-93]);
  if(!A)janela('agulhas',4.93,nivel,[q+6,q+14,q-1],[32.88,43.57,51.2]);
  return lotes;
}
// Em cada lote, os degraus chegam a um pontão de madeira sobre estacas.
// Não há atalhos em torno do portão da sala ou mudança da área de combate.
function patamar(cen,F,p,w,d){
  const H=p.y-cen.nivel,Dm=d*.5;
  const madeiraCais=cen.P.andar||['balcao','socorro','deposito'].includes(p.k);
  const n=ceil(w/3.83);
  if(madeiraCais){
    bloco(F,'412c3b',0,-.4,0,w,.56,d);
    const N=ceil(d/.566);
    for(let j=0;j<N;j++)bloco(F,j%3===0?'946144':'80543f',0,-.098,((j+.5)/N-.5)*d,w+.079,.196,d/N-.007);
  }else{
    bloco(F,'635c6a',0,-.324,0,w,.648,d);
    bloco(F,'4b4253',0,-H*.5-.731,0,w-.42,H+.686,d-.52);
    rematePerimetro(F,w,d);
  }
  for(const e of D){
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(w-.802),z=(Dm-.224)*e,y=-H*.5-.744;
      if(madeiraCais){
        bloco(F,madeira,x,y,z,.632,H+1.47,.728);
        if(i<n){
          const k=i%2?1:-1;
          const b=x+(w-.802)/n;
          pau(F,'593132',[x,-.93,z+k*.142],[b,-H+.223,z+k*.142],.128,5);
        }
      }else bloco(F,'594e5b',x,y,z,.684,H+1.47,.872);
      bloco(F,ferro,x,-.681,z,.755,.255,.914);
    }
    if(madeiraCais)bloco(F,'754037',0,-.98,(Dm-.164)*e,w+.183,.31,.35);
  }
  const U=H-1.04,N=max(4,ceil(U/.38)),L=N*.476;
  // Descer ao molhe pela lateral direita deixa livre a porta de serviço.
  const r=w*.5+1.217,alta=-min(Dm-2.14,L*.5),baixa=alta+L;
  for(let j=0;j<N;j++){
    const z=alta+(j+.5)*.476,y=-j*U/N;
    bloco(F,madeiraCais?'855638':'706575',r,y-.124,z,2.298,.248,.492);
  }
  for(const k of D){
    const x=r+k*1.041;
    pau(F,'452c38',[x,-.136,alta-.151],[x,-U-.174,baixa],.181,4);
    pau(F,'906041',[x,1.118,alta],[x,1.118-U,baixa],.086,6);
    for(const t of [0,.5,1])bloco(F,madeira,x,.434-t*U,alta+t*L,.149,1.42,.169);
  }
  bloco(F,pinho,r-.037,-.14,alta-.817,2.418,.33,1.646);
  const Z=baixa+.73;
  bloco(F,madeira,r-.024,-U-.291,Z,2.537,.412,4.767);
  for(let j=0;j<12;j++)bloco(F,j%2?'9b6444':'84543e',r,-U-.053,Z+(j-5.5)*.394,2.55,.109,.383);
  for(const z of [alta-1.415,baixa-.858,baixa+2.183]){
    const y=z<alta?0:-U,h=H+y+1.52;
    bloco(F,madeira,r+.962,y+.09-h*.5,z,.408,h,.43);
    bloco(F,bronze,r+.962,y+.126,z,.453,.148,.49);
  }
  if(p.ponta>Dm){
    const s=cen.P.salas[p.id],alt=s.y-p.y,ca=cos(p.t),sa=sin(p.t);
    // Borda real do polígono. Se a prancha desemboca em uma quina, a
    // própria quina vira um vértice da soleira no mesmo plano da tábua.
    const compr=x=>max(...s.f.pl.map(f=>{
      const r=f.nx*sa+f.nz*ca;
      return r<-.0001?(f.d-(p.x+x*ca)*f.nx-(p.z-x*sa)*f.nz)/r:-1e5;
    }));
    const larg=[-1.38,1.38];
    for(const [x,z] of s.f.pts){
      const u=(x-p.x)*ca-(z-p.z)*sa,v=(x-p.x)*sa+(z-p.z)*ca;
      if(abs(u)<1.379&&abs(compr(u)-v)<.001)larg.push(u);
    }
    larg.sort((a,b)=>a-b);
    const fim=min(...larg.map(compr))-.21,m=ceil((fim-Dm)/.437);
    const face=(x,z)=>[x,alt+.046,z];
    for(let i=1;i<larg.length;i++){
      const l=larg[i-1],q=larg[i],a=compr(l)+.041,b=compr(q)+.041;
      F.cor('754337').quad(face(l,fim-.007),face(l,a),face(q,b),face(q,fim-.007));
      F.quad(face(l,fim-.007),face(q,fim-.007),[q,alt-.218,fim-.007],[l,alt-.218,fim-.007]);
    }
    for(const d of D){
      const x=d*1.38,b=compr(x)+.045;
      const vs=[face(x,fim),face(x,b),[x,alt-.217,b],[x,alt-.217,fim]];
      F.quad(...(d>0?vs:vs.reverse()));
      // O guarda-corpo faz a volta até a pedra de cada lado da soleira.
      const z0=fim-.184,z1=compr(x)-.086;
      for(const y of [.383,.947])bloco(F,'774832',d*1.287,alt+y,(z0+z1)/2,.177,.162,z1-z0);
      if(z1-z0>.41)bloco(F,ferro,d*1.287,alt+.504,z1-.112,.196,1.071,.193);
    }
    // Cancela de inspeção fechada sobre a extremidade do trapiche. O piso
    // acompanha os pilares, sem criar uma rota alternativa pela água.
    F.em(0,alt,fim-.546);
    for(const d of D){
      bloco(F,ferro,d*1.24,.68,0,.249,1.68,.256);
      bloco(F,bronze,d*1.24,1.563,0,.349,.177,.34);
      bloco(F,d<0?'763729':'763c2f',d*.62,.624,0,1.219,1.19,.211);
      pau(F,'af714b',[d*.073,1.066,.138],[d*1.146,.247,.138],.087,4);
    }
    F.em(0,.831,.176,0,0,PI/4);
    bloco(F,'322c49',0,0,0,.711,.712,.157);bloco(F,'db9f6d',0,0,.088,.34,.34,.062,.46);F.sai();
    F.sai();
    for(let j=0;j<m;j++){
      const y=alt*((j+.5)/m),z=mist(Dm,fim,(j+.5)/m);
      bloco(F,j%2?'88513c':'9d6243',0,y-.086,z,2.76,.224,(fim-Dm)/m-.009);
    }
    for(const k of D){
      const x=k*1.292;
      pau(F,madeira,[x,-.262,Dm],[x,alt-.27,fim],.187,4);
      pau(F,'754735',[x,.949,Dm],[x,alt+.949,fim],.107,4);
      for(const z of [Dm,fim-.21])bloco(F,ferro,x,.361+(z>Dm?alt:0),z,.188,1.363,.19);
      const n=ceil((fim-Dm)/3.7);
      for(let j=1;j<n;j++){
        const u=j/n,z=mist(Dm,fim,u),y=u*alt;
        bloco(F,madeira,x,(y-H-.62)*.5,z,.29,H+y+2.51,.289);
        bloco(F,'ba7651',x,y+.984,z,.338,.153,.331);
      }
    }
  }
}
function rematePerimetro(F,w,d){
  for(const v of D){
    bloco(F,pedra,0,-.618,v*(d*.5-.119),w+.092,.27,.452);
    bloco(F,pedra,v*(w*.5-.146),-.658,0,.381,.262,d-.742);
  }
}


function telhado(F,w,d,h,y,c=roxo){
  for(const b of D){
    F.em(b*w*.5,y+h*.5,0,0,0,-b*atan2(h,w));
    const L=hypot(w,h);
    bloco(F,c,0,0,0,L+.19,.27,d);
    for(const e of D)bloco(F,ferro,0,-.056,e*d*.5,L+.29,.29,.187);
    bloco(F,noite,b*L*.48,.09,0,.22,.31,d+.23);F.sai();
  }
  bloco(F,noite,0,h+y+.09,0,.46,.44,d+.33);
}
function casa(F,h,k){
  const cap=k==='capela',sete=k==='sete',w=cap?3.18:sete?4.4:2.23,d=cap?4.34:sete?3.83:2.39;
  const c=F.S.um(['969099','b4ac9e','aaa9b4','858091','897272','696b81']),H=cap||sete?4.22:F.S.entre(1.59,4.63);
  bloco(F,c,0,h*.5-.13,0,2*w,h+.26,2*d);
  bloco(F,pedra,0,.51,0,2*w+.36,1.24,2*d+.36);
  bloco(F,ferro,0,h-.31,0,2*w+.34,.27,2*d+.28);
  F.em(0,h-.08,0);F.cor(c).chapa([[-w,0],[w,0],[0,H-.34]],2*d-.046);F.sai();
  if(!cap&&!sete&&F.S.n()>.57){
    bloco(F,madeira,0,h*.56,0,2*w+.48,.29,2*d+.48);
    bloco(F,noite,1.13,h+.53,.54,.72,H+1.33,.73);
    bloco(F,pedra,1.13,h+1.12+H*.5,.54,.96,.31,.96);
  }
  for(let i=0;i<4;i++){
    F.em(0,0,0,0,i*PI/2);
    const p=i%2?w:d,r=i%2?d:w;
    for(const b of D){
      bloco(F,ferro,b*(r-.19),h*.48,p,.17,h,.22);
      const x=b*(r-.99);
      for(let j=0;j<2;j++){
        const y=h*(.31+.41*j);
        bloco(F,noite,x,y,p,.94,1.77,.22);
        bloco(F,cap?'8ed0f3':'ffbf76',x,y,p+.13,.63,1.41,.12,.79);
        bloco(F,ferro,x,y+.09,p+.199,.79,.087,.07);
      }
    }
    if(i===0){
      bloco(F,noite,0,1.28,p,1.57,2.73,.54);
      bloco(F,madeira,0,1.23,p+.28,1.22,2.51,.16);
      bloco(F,pedra,0,.05,p+.56,1.96,.29,.98);
      if(cap){
        F.em(0,h-.08,p+.16,PI/2);
        aro(F,ouro,0,0,0,1.56,.14,16);
        F.cor('89d2ea',.26,.61).lofa([[-.106,1.46],[.081,1.46]],16);
        for(let j=0;j<8;j++)pau(F,noite,[0,.134,0],[1.49*sin(j*PI/4),.134,1.49*cos(j*PI/4)],.086);
        F.sai();
      }
    }
    F.sai();
  }
  telhado(F,w+.46,d*2+.92,H,h-.37,cap?'37405c':sete?'943f32':F.S.um(['3f3756','3e4157','584270']));
  if(sete)for(let j=-3;j<=3;j++){
    const y=h+4.94-abs(j)*.72;
    pau(F,ferro,[j*1.22,h-.16,1.68],[j*1.22,y+1.77,1.68],.066);
    bloco(F,['3988ab','bc453d','dab264','b089cb','669b79','e4e1cb','92492c'][j+3],j*1.22+.41,y+1.27,1.68,.85,.88,.091,.13);
  }
}
function bastiao(F,h){
  F.cor('525264').lofa([[-.64,2.47],[h-.88,2.14],[h-.53,2.54],[h,2.56]],10);
  for(let j=0;j<10;j++){
    F.em(0,0,0,0,TAU*j/10);
    bloco(F,pedra,0,h+.42,2.21,.79,1.15,.73);
    if(j%2===0)bloco(F,'ffb964',0,h-2.77,2.102,.31,1.42,.18,1.33);
    F.sai();
  }
  F.em(0,h-.12,0);lanterna(F,1.86,'b49aff');F.sai();
}
// Molhe com dois níveis. Local +Z da embarcação termina no piso a 1,86 m.
// A cabina reposa atrás do convés de transbordo e o guincho descarrega no estrado.
function estivaAlta(cen,F,p){
  F.em(0,-1.205,-8.561);
  B.vigilia(cen,F,{k:'veleiro'});
  const Z=3.72,L=4.778;
  for(const x of [-9.63,-6.32,-2.534,2.534,6.32,9.63]){
    for(const z of [4.25,8.11,16.41]) {
      bloco(F,'433042',x,-.521,z,.478,4.223,.467);
      bloco(F,ferro,x,1.337,z,.597,.26,.553);
    }
    bloco(F,'66363b',x,1.367,10.84,.53,.43,14.12);
  }
  for(let i=0;i<12;i++)bloco(F,i%3?'9a5d40':'b66a43',0,1.705,Z+(i+.5)*L/12,20,.31,L/12-.009);
  for(const b of D){
    bloco(F,'724240',b*9.052,1.181,13.253,2.146,.926,9.691);
    for(const v of D)bloco(F,bronze,b*(9.066+v*.883),1.628,13.27,.203,.072,9.808);
  }
  F.em(-4.328,1.856,6.28,0,.046);
  carga(F,1,0,0);F.sai();
  F.em(6.06,1.855,6.313);
  carga(F,0,0,0);F.sai();
  F.sai();
  F.em(0,0,4.71);
  B.MARCOS.x06(cen,F,{k:'docas'});
  // Venezianas em ambas as faces exteriores da cabine de comando.
  for(const d of [-PI/2,PI]){
    F.em(-5.47,2.48,-1.71,0,d);
    bloco(F,'372835',0,0,2.042,1.87,1.43,.237);
    bloco(F,'e5944d',0,0,2.184,1.54,1.12,.113,.66);
    for(let j=-1;j<=1;j++)bloco(F,'654034',0,j*.344,2.247,1.598,.147,.104);
    F.sai();
  }
  F.sai();
}
function caisMenor(cen,F,p){
  F.em(p.x,p.y,p.z,0,p.t);
  if(p.k==='docas'){estivaAlta(cen,F,p);F.sai();return;}
  if(p.k==='agulhas'){
    // A escarpa das Agulhas da Barra se desfaz em lâminas inclinadas.
    // Os estratos molhados chegam à linha de água mesmo nos blocos baixos.
    const N=7,dir=cen.P.andar?1:-1;
    function laje(x,z,r,h,t){
      const v=(m,b)=>{
        const a=b*TAU/N+.13*sin(b*7.8+t),d=r*(1+.16*cos(b*13.72-t));
        const R=d*[1.47,1.09,.95,.86,.57][m],k=[0,.04,.21,.86,1][m];
        const l=R*cos(a),w=R*sin(a);
        return [x*p.r+l+dir*k*h*.24,(m?k*h:-2)+(.34*l+.16*w)*k,
          z*p.r+w*.7+l*.213+k*h*.109];
      };
      const tons=['2c3441','444957',t>1?'655b68':'55586c','817785'];
      const c=[x*p.r+dir*h*.24,h+.118,z*p.r+h*.109];
      for(let j=0;j<N;j++){
        const i=(j+1)%N;
        for(let m=0;m<4;m++)F.cor(tons[m]).quad(v(m,j),v(m+1,j),v(m+1,i),v(m,i));
        F.cor('a79a9a').tri(c,v(4,i),v(4,j));
      }
    }
    const R=p.r;
    laje(-.14,-.163,.528*R,1.08*R,1.03);
    laje(-.47,.203,.418*R,.766*R,.06);
    laje(.33,-.049,.398*R,.597*R,1.852);
    laje(.014,.399,.474*R,.409*R,.662);
    laje(-.431,-.534,.41*R,.565*R,2.483);
    laje(.519,.342,.322*R,.207*R,2.286);
    F.sai();return;
  }
  const [w,d]=({triagem:[16.36,15.52],forte:[18.68,15.18],farois:[16.33,16.51],sinais:[13.44,12.25],
    balcao:[9.72,7.74],deposito:[15.27,13.72],sete:[13.54,14.13],vigia:[15.96,12.81],
    socorro:[10.385,10.45],bateria:[10.12,9.22]})[p.k];
  patamar(cen,F,p,w,d);
  if(p.k==='triagem'){
    B.MARCOS.x06(cen,F,p);
    for(const d of D){
      F.em(2.66*d,.04,7.08);lanterna(F,1.47,'b68cff');F.sai();
      const n=ceil((p.ponta-8.4)/3.8);
      for(let j=0;j<=n;j++){
        const z=mist(8.28,p.ponta-1.17,j/n),y=(cen.P.salas[0].y-p.y)*(z-7.76)/(p.ponta-7.76);
        if(j===0||j===n){
          F.em(d*1.38,y,z);
          bloco(F,ferro,0,.761,0,.197,2.196,.218);
          F.cor('514977').chapa([[-.66*d,1.52],[0,1.72],[0,.77],[-.57*d,.63]],.126);
          F.sai();
        }
      }
    }
  }else if(p.k==='farois')B.MARCOS.x06(cen,F,p);
  else if(['sinais','forte','balcao'].includes(p.k))B.vigilia(cen,F,p);
  else if(p.k==='bateria'){
    bastiao(F,10.28);
    F.em(0,0,2.46);bloco(F,noite,0,1.36,0,1.549,2.736,.387);
    bloco(F,madeira,0,1.29,.219,1.31,2.5,.203);F.sai();
  }else if(p.k==='deposito'){
    F.em(0,0,-2.173);almoxarifado(F,13.04,5.71,7.075);F.sai();
    carga(F,1,-4.822,4.149);carga(F,0,4.623,4.383);
  }else if(p.k==='sete'){
    F.em(-.84,0,-1.074);
    casa(F,6.6,'sete');F.sai();
    carga(F,1,-4.284,4.443);
  }else if(p.k==='socorro'){
    F.em(-1.23,0,-.864);casa(F,6.31,'casas');F.sai();
    F.em(-3.222,0,3.897);lanterna(F,1.91,'ffc369');F.sai();
    for(const d of D)bloco(F,madeira,1.364,1.337,2.821+d*1.237,.213,2.756,.218);
    bloco(F,'85364a',2.915,2.755,2.784,3.6,.155,3.684);
    for(let i=0;i<4;i++)bloco(F,'ebcaa9',1.727+i*.803,2.835,2.784,.305,.065,3.694);
    bloco(F,pinho,2.82,.33,2.41,1.88,.63,2.71);
    bloco(F,'e7bd93',2.82,.714,2.41,1.82,.176,2.59);
  }else{
    F.em(-1.47,0,-1.86);almoxarifado(F,11.85,7.41,7.67);F.sai();
    carga(F,0,-4.968,4.088);
    for(let j=0;j<4;j++){
      F.em(4.218+j*.932,0,4.761);F.gruda(PECAS.barril());F.sai();
    }
  }
  F.sai();
}
function caisCosta(cen,F){
  const {P,nivel,lotes}=cen,c=P.corr[0],A=P.andar;
  let l=-26,r=28,i=-25,f=c.L+24;
  for(const p of [...lotes,...P.salas.map(s=>({x:s.cx,z:s.cz,r:s.f.R}))]){
    const x=(p.x-c.ax)*c.dz-(p.z-c.az)*c.dx,z=(p.x-c.ax)*c.dx+(p.z-c.az)*c.dz;
    l=min(l,x-p.r);r=max(r,x+p.r);i=min(i,z-p.r);f=max(f,z+p.r);
  }
  F.em(c.ax,nivel,c.az,0,yaw(c));
  // Enseada a leste, escalonada em rocha basáltica. A linha de água liga
  // os costões e abre dois canais para a Baixa-Maré.
  function falha(x,z,ang,largura,lado,h){
    F.em(x,0,z,0,ang);
    const N=ceil(largura/10.63),M=[];
    for(let j=0;j<=N;j++){
      const v=j/N,X=(v-.5)*largura,z=4.11*sin(v*8.65+lado*.91)+1.17*cos(j*1.73)-10;
      const k=h*(.76+.136*cos(j*.71+lado)+.205*sin(13*v+lado));
      const b=h*(1.45+.39*sin(v*6.18+lado*2.11)+.611*cos(17*v+lado));
      const R=[[X,-5,z+3],[X,.47,z+1.43],[X,k*.46,z+.62],[X,k*.81,z-1.46],[X,k,z-3.148],
        [X,k*.974,z-15.94],[X,b,z-32.52],[X,b*1.045,z-38],[X,b*.78,z-53],[X,-4,z-65]];
      M.push(R);
      if(j>0&&j<N&&j%3!==1){
        F.em(X-1.99,0,z+.376,0,j*.785);
        F.cor(j%2?'5c596c':'474252').lofa([[-4,6.22,6.11],[.96,4.713,4.86],[k*.63,3.82,3.91],[k*.873,2.62,2.86]],6);F.sai();
      }
    }
    const cor=['4c4455','57566d','5d5a67','78707a','81717b','5a5568','827282','564f62','3a344d'];
    // Cada espigão desce em três lances até o mar antes de virar a ponta.
    for(const d of D){
      const base=M[d<0?0:M.length-1];
      for(const [passo,g] of [[7.33,.72],[16.36,.33],[24.89,0]]){
        const fila=base.map(([a,b,c],j)=>[a+d*(passo+1.81*cos(j+lado)),b<0?b:b*g-.57,c-1.957*(1-g)]);
        if(d<0)M.unshift(fila);else M.push(fila);
      }
    }
    F.pele(M.reverse(),{cores:(_,j)=>[cor[j]]});
    // O flanco voltado para a cidade tem rua de pedra e terraços ligados por muralha.
    const mar=P.salas[6],curva=8.11;
    const livre=(a,b,w)=>{
      const u=x+a*cos(ang)+b*sin(ang),v=z-a*sin(ang)+b*cos(ang);
      const x0=c.ax+c.dz*u+c.dx*v-mar.saida.x,z0=c.az-c.dx*u+c.dz*v-mar.saida.z;
      const L=x0*mar.fx+z0*mar.fz;
      return L>0&&abs(x0*mar.fz-z0*mar.fx)<w*.49+L*.182;
    };
    if(lado!==1){
      const m=ceil(largura/44.92);
      for(let j=0;j<m;j++){
        const b=(j+.5)/m,x=(b-.5)*largura,w=largura/m;
        if(lado===2&&j===m-1||lado===3&&!j)continue;
        if(j%3===2&&lado!==0||lado===0&&j===1)continue;
        const y=4.09+1.885*sin(7*b+lado)+lado*.931;
        const W=w*.731;
        const z0=curva+3.38*sin(j+lado);
        if(livre(x,z0,W))continue;
        F.em(x,y,z0,0,.043*cos(j+lado));
        bloco(F,'5b4f61',0,-y*.5-1.2,0,W,y+2.4,17);
        bloco(F,'746376',0,-.37,8.404,W+.080,.513,1.181);
        for(let n=0;n<6;n++)bloco(F,'4f4556',W*((n+.53)/6-.5),-y*.5-.321,8.461,1.32,y+.39,1.202);
        for(const t of D){
          for(let i=0;i<4;i++){
            const H=1.36+cos(j*.99+i*1.37)*.48;
            F.em(t*(W*.5-.39),-y,6.787-i*3.776,0,i*.36);
            F.cor('574e61').lofa([[-3,4.392],[.662,4.031],[H,2.171],[H*1.4,1.143]],6);
            F.sai();
          }
        }
        const n=ceil((y-.76)/.421),Z=8.51+.419*n;
        for(let i=0;i<n;i++){
          const h=(y-.76)*(1-i/n);
          bloco(F,'8e6960',W*.318,-y+.128+h*.5,8.72+.419*i,2.07,h+1.142,.428);
        }
        for(let i=0;i<4;i++)bloco(F,'704135',W*.074,-y+.512,.512*i+Z+.25,W*.598,.521,.501);
        for(const k of [-.187,.043,.337])bloco(F,'5c3942',W*k,-y,Z+1.77,.429,3.219,.461);
        bloco(F,'59475a',0,-y*.5-.406,-20.372,W*.84,y+.74,23.85);
        ponteDeServico(F,W*.61,-W*.075,7.984);
        if((j+lado)%3===0){
          F.em(-w*.242,0,0);bastiao(F,8.91+lado);F.sai();
          F.em(w*.142,0,-.12);casa(F,7.61,'sete');F.sai();
        }else if((j+lado)%3===1){
          F.em(-w*.218,0,-1.274);casa(F,8.01,'capela');F.sai();
          F.em(w*.127,0,-.761);casa(F,6.3,'casas');F.sai();
        }else{
          F.em(w*.096,0,-1.081);almoxarifado(F,14.14,6.531,8.29);F.sai();
        }
        F.sai();
      }
    }
    F.sai();
  }
  falha(l-37.91,(i+f)*.5,PI/2,f-i+38.33,0,A?13.44:17.83);
  falha(r+29.64,(i+f)*.5,-PI/2,(f-i)*.63,1,A?9.92:11.6);
  falha((r+l)*.5,f+38.28,PI,r-l+14.484,2,A?11.06:16.12);
  falha((r+l)*.5,i-40.81,0,r-l+18.083,3,A?14.822:10.56);
  F.sai();
}


function oceano(cen){
  const p=cen.lotes.filter(p=>p.k==='agulhas');
  cen.mar.material.uniforms.uAgulha={value:p.map(q=>new T.Vector3(q.x,q.z,q.r*.76))};
  cen.mar.position.y=cen.nivel;cen.mar.visible=true;
  cen.mar.material.fragmentShader=`
    varying vec3 vW; uniform float uTempo; uniform vec3 uA,uB,uM,uF;
    ${p.length?'uniform vec3 uAgulha['+p.length+'];':''}
    ${B.RUIDO}
    void main(){
      vec2 p=vW.xz;
      float d=distance(cameraPosition,vW),t=uTempo,r=80.;
      ${p.length?'for(int i=0; i<'+p.length+'; i++)r=min(r,length(p-uAgulha[i].xy)-uAgulha[i].z);':''}
      float n=ruido(vec3(p*.14,t*.23));
      float a=ruido(vec3(mat2(.81,-.59,.59,.81)*p*vec2(.51,1.86)+n*2.+vec2(.73*t,.31*t),t*.25));
      float b=ruido(vec3(p*vec2(1.52,.67)+a*1.64+vec2(-t*.61,t*.43),t*.28));
      float espuma=(1.-smoothstep(0.,3.22,r+n))*(.57+.43*sin(5.63*r+t*1.62+n*3.8));
      vec3 cor=mix(uA*.39,uA*1.73,n);
      cor+=mix(uM,uB,.23)*(.23*a+.071*b);
      cor+=vec3(.36,.58,.74)*(.37*smoothstep(.61,.87,a*.48+b*.52)+.36*espuma);
      gl_FragColor=vec4(mix(cor,uF,smoothstep(43.,155.,d)),1.);
    }`;
}

function lanterna(F,h,c,e=1){
  F.em(0,0,0,0,0,0,e);
  bloco(F,noite,0,.49*h-.14,0,.18,h+.46,.18);
  F.cor(pedra).lofa([[-.24,.38],[.19,.36],[.45,.19]],6);
  F.cor(bronze,.33).lofa([[h-.32,.21],[h-.16,.44],[h-.11,.42]],4);
  F.cor(c,0,2.62).lofa([[h-.117,.34],[h+.47,.31]],4);
  for(const b of D)for(const d of D)bloco(F,ferro,b*.24,h+.187,d*.23,.049,.67,.05);
  F.cor(ferro,.22).lofa([[h+.44,.57],[h+.52,.59],[h+.92,.05]],4);
  F.cor(bronze,.41).lofa([[h+.49,.6],[h+.59,.53]],4);F.sai();
}
function ancoraFerro(F,e){
  F.em(0,0,0,0,0,0,e);
  F.em(0,.74,0,PI/2);aro(F,prata,0,0,0,.22,.063,10);F.sai();
  pau(F,prata,[0,.58,0],[0,-.82,0],.087);
  pau(F,prata,[-.48,.33,0],[.48,.33,0],.079);
  for(const b of D)F.cor(prata).curva([[0,-.82,0],[b*.54,-.59,0],[b*.79,-.26,0]],[.091,.11,.061],5);
  F.sai();
}
function portao(F,r,a){
  if(a===0){
    for(const b of D){
      bloco(F,pedra,r*b,2.43,0,1.14,5.09,1.43);
      bloco(F,noite,r*b,.49,0,1.46,1.27,1.78);
      for(const h of [1.21,4.3])bloco(F,bronze,r*b,h,0,1.33,.21,1.54);
      for(const d of D){
        bloco(F,ferro,r*b,2.71,d*.77,.67,2.19,.22);
        bloco(F,'ffd089',r*b,2.71,d*.93,.34,1.79,.13,2.41);
      }
    }
    for(let i=0;i<14;i++){
      const t=i*PI/14,u=(i+1)*PI/14;
      const pt=(a,d)=>[d*cos(a),4.51+.71*d*sin(a)];
      F.cor(i%2?'716f84':'858191').chapa([pt(t,r-.61),pt(t,r+.61),pt(u,r+.61),pt(u,r-.61)],1.37);
    }
    for(const b of D)for(const r2 of [r-.46,r+.49]){
      const q=[];
      for(let i=0;i<=21;i++)q.push([r2*cos(i*PI/21),4.51+.71*r2*sin(i*PI/21),b*.683]);
      F.cor(bronze,.36).curva(q,.093,6);
    }
    const h=4.51+r*.71;
    F.em(0,h,0,0,0,PI/4);
    bloco(F,ferro,0,0,0,1.47,1.47,1.57);bloco(F,'ffbf64',0,0,0,.77,.77,1.67,1.87);F.sai();
    return;
  }
  for(const b of D){
    const x=b*r;
    bloco(F,madeira,x,2.72,0,.49,5.84,.58);
    for(const y of [.38,1.41,4.42,5.19])bloco(F,bronze,x,y,0,.54,.18,.65);
    pau(F,madeira,[x,3.41,0],[b*(r-1.59),5.33,0],.23,4);
    F.em(x,0,-.521);lanterna(F,2.42,luzes[a]);F.sai();
  }
  bloco(F,madeira,0,5.37,0,2*r+1.47,.59,.67);
  bloco(F,prata,0,5.71,0,2*r+1.7,.13,.71);
  F.em(0,5.32,-.39);ancoraFerro(F,.94);F.sai();
}

function travessia(cen,c){
  const a=cen.P.andar,arcada=!a||a===1&&c.b===3;
  const {F,w,ini,fim,r,pt,nivel}=estrada(cen,c,arcada?'98919a':a===1?'aa7d57':'855756',arcada?5:1,
    arcada?noite:madeira,a===2?bronze:ferro,arcada?pedra:pinho);
  const A=max(...ini)+.86,Z=min(...fim)-.86;
  for(const d of D){
    const u=c.sa+2.41,v=c.sb-2.41,l=w*d;
    const n=max(3,Math.round((v-u)/(arcada?2.68:a===1?3.71:3.21)));
    let mastro=null;
    for(let j=0;j<=n;j++){
      const t=mist(u,v,j/n),b=mist(u,v,(j+1)/n),y=cota(c,t),h=y-nivel+1.8;
      const apoio=arcada?j%4===0||j===n:j%3===1;
      const alto=a===1&&(j===1||j===n-1)&&!arcada;
      F.em(...pt(t,l),0,r);
      if(apoio||alto){
        bloco(F,arcada?pedra:madeira,0,-h/2-.15,0,arcada?1.02:a===2?.98:.63,h,arcada?1.41:a===2?.99:.64);
        if(a===2)cavalete(F,d,w,h);
        if(!arcada)pau(F,pinho,[0,-2.32,0],[-d*1.96,-.31,0],.24,4);
        else bloco(F,noite,0,-1,0,1.32,.61,1.65);
      }
      const g=arcada?.48:.33;
      bloco(F,arcada?pedra:madeira,0,.16,0,g,1.97,g);
      bloco(F,a===2?bronze:prata,0,1.11,0,g+.16,.24,g+.16);
      if(alto){
        bloco(F,madeira,0,2.65,0,.29,5.23,.31);
        for(const h of [2.63,4.67])bloco(F,bronze,0,h,0,.37,.17,.39);
        if(mastro)cabo(F,[0,4.51,0],[0,4.51+mastro.y-y,mastro.t-t],1.58,.078,corda);
        mastro={y,t};
        F.em(0,5.16,0);lanterna(F,.83,luzes[a],.8);F.sai();
      }else if(j!==0&&j!==n&&(j+c.b)%3===1&&(a!==2||j>2&&j<n-2&&((j+c.b)%6===1)===(d>0))){
        F.em(0,1.16,0);lanterna(F,.74,luzes[a],.72);F.sai();
      }
      F.sai();
      if(!j||j===n){
        const m=j===n?1:-1,porta=j===n?c.pb:c.pa;
        const t0=t+m*(porta.selo||j===n&&!c.a&&a!==2?(a===0?.54:.98):1.23);
        pau(F,arcada?prata:pinho,pt(t,l,1.02),pt(t0,d*(porta.meia+.41),1.02),.105,5);
      }
      if(j===n)continue;
      if(arcada){
        pau(F,prata,pt(t,l,1.02),pt(b,l,1.02),.149,4);
        for(const e of [.33,.67]){
          const x=mist(t,b,e);pau(F,noite,pt(x,l,-.16),pt(x,l,1.05),.117,4);
        }
        const h=min(2.37,cota(c,t)-nivel);
        const q=[pt(t,l,-h),pt(t,l,-.56),pt(b,l,-.56),pt(b,l,-h)];
        F.cor(noite).quad(...(d>0?q:q.reverse()));
      }else if(a===1){
        for(const h of [.18,1.08])pau(F,pinho,pt(t,l,h),pt(b,l,h),.104,4);
        for(const e of D)pau(F,madeira,pt(t,l+e*.054,.59+e*.41),pt(b,l+e*.054,.59-e*.41),.071,4);
      }else{
        for(const h of [.61,1.07])cabo(F,pt(t,l,h),pt(b,l,h),.27,.071,corda);
      }
      // Linhas do Toque embutidas nas bordas da via.
      const x=d*(w-.54),M=cen.fitas;
      M.cor(luzes[a]).quad(pt(t+.31,x-.054,.043),pt(b-.31,x-.054,.043),pt(b-.31,x+.054,.043),pt(t+.31,x+.054,.043));
      M.cor(ouro).quad(pt(t-.26,x,.043),pt(t,x-.13,.043),pt(t+.26,x,.043),pt(t,x+.13,.043));
    }
  }
  for(const o of [c.pa,c.pb]){
    F.em(o.x,o.y,o.z,0,r);
    if(o.selo||o===c.pb&&!c.a&&a!==2)portao(F,o.meia+.53,a);
    else for(const d of D){
      F.em(d*(o.meia+.44),0,0);
      if(a===2&&o===c.pa){
        bloco(F,madeira,0,.42,0,.326,1.268,.344);
        bloco(F,bronze,0,1.079,0,.473,.21,.474);
      }else lanterna(F,a===2?1.741:2.17,luzes[a]);
      F.sai();
    }
    F.sai();
  }
}
// O Casco Reanimado fica amarrado ao cais baixo. Só a cintura é arena.
const aguaNau=-29.76;
function contornoAgua(cen){
  const v=cen.casco.geometry.attributes.position,linha=[];
  for(let i=0;i<v.count;i+=3)for(let j=0;j<3;j++){
    const a=i+j,b=i+(j+1)%3,y=v.getY(a),k=v.getY(b);
    if((y>aguaNau)===(k>aguaNau))continue;
    const u=(aguaNau-y)/(k-y),x=mist(v.getX(a),v.getX(b),u);
    if(x<=0)continue;
    linha.push(new T.Vector2(x,mist(v.getZ(a),v.getZ(b),u)));
  }
  linha.sort((a,b)=>a.y-b.y||b.x-a.x);
  return linha.filter((p,i)=>!i||p.y-linha[i-1].y>.015);
}
function prancha(F,x0){
  const x1=22.41,l=x0-x1,z=6.72,w=4.028,m=ceil(l/.61);
  F.em(x1,0,z);
  for(const d of D){
    bloco(F,'61332b',l*.5,-.485,d*(w-.39),l,.754,.67);
    bloco(F,'754130',l*.5,-.12,d*(w-.117),l,.36,.28);
    const n=ceil(l/3.62);
    for(let j=0;j<=n;j++){
      const x=mist(.134,l-.122,j/n),a=mist(.134,l-.122,(j+1)/n),b=d*(w-.076);
      bloco(F,'58312c',x,.381,b,.287,1.697,.295);
      bloco(F,'b67234',x,1.174,b,.376,.181,.39);
      if(j<n){
        pau(F,'885137',[x,.952,b],[a,.952,b],.118,6);
        cabo(F,[x,.672,b],[a,.672,b],.179,.065,'dba772');
      }
    }
  }
  // Fechamento recuado visível entre as tábuas do passadiço.
  bloco(F,'432d34',l*.5,-.219,0,l,.43,2*w-.24);
  for(let i=0;i<m;i++){
    const a=mist(0,l,i/m),b=mist(0,l,(i+1)/m);
    bloco(F,['b06e45','905137','a65f3e','935638'][i%4],(a+b)/2,-.133,0,b-a-.014,.322,2*w-.19);
    for(const d of D)bloco(F,'593735',(a+b)/2,.038,d*3.582,.102,.047,.118);
  }
  for(const x of [0,l-.227])bloco(F,'99582d',x+.096,.028,0,.29,.077,2*w-.37);
  F.sai();
}
function postoDeBordo(cen,F){
  const [,,guarda,abrigo]=cen.P.salas;
  // A ponta do passadiço tem vigas de apoio sob as tábuas, encaixadas no cais.
  const limite=abrigo.cx-abrigo.R;
  prancha(F,limite+.21);
  for(const d of D){
    const h=-cen.nivel+2;
    for(const x of [limite-.53,34.7]){
      bloco(F,madeira,x,-h*.5-.33,6.72+d*3.67,.68,h,.73);
      for(const y of [-1.84,-6.76,-21.5])bloco(F,ferro,x,y,6.72+d*3.67,.83,.44,.88);
      for(const v of D)pau(F,pinho,[x,-6.9,6.72+d*3.67],[x+v*4.66,-.57,6.72+d*3.67],.258,5);
    }
    // Estacas independentes da ponte recebem as amarras do costado.
    const x=32.41,z=6.72+d*19.26;
    F.em(x,0,z);
    for(const a of D)for(const b of D){
      bloco(F,'503838',a*.65,-h*.5-.33,b*.65,.84,h+1.23,.87);
      for(const y of [-2.77,-14.8])pau(F,madeira,[a*.65,y,b*.65],[-a*.65,y-5.54,b*.65],.197,4);
    }
    for(const y of [-.56,-2.21,-8.33,-27])bloco(F,y< -2?ferro:bronze,0,y,0,2.43,.53,2.4);
    bloco(F,pinho,0,.34,0,2.28,.31,2.24);
    F.cor(ferro).lofa([[.43,.84],[.65,.87],[.74,.56],[1.43,.57],[1.53,.83],[1.77,.87]],9);
    for(let i=0;i<3;i++)aro(F,corda,0,.82+i*.218,0,.63,.128,11);
    F.sai();
    // A amarra atravessa a garganta de cada cabeço do costado.
    const q=6.72+d*5.18;
    for(const v of D)cabo(F,[22.03,1.20,q+v*.208],[x,1.16,z+v*.36],.785,.141,'bf8b59');
  }
}
function contornoNau(cen,F,s){
  // Delimitação baixa de madeira e corda, com abertura exatamente onde
  // a passarela entra. Evita paredes invisíveis junto aos castelos.
  cen.arestas(s,.308,e=>{
    F.em(e.cx,0,e.cz,0,e.yaw);
    for(const [l,r] of e.tr){
      const w=r-l;
      if(w<.4)continue;
      F.em(l,0,.197);divisoria(F,w,e.i%4===0?'amurada':'manobra');F.sai();
    }
    F.sai();
  });
}
// Cordões de desgaste do guindaste e soleiras recuadas. A área de
// manobra não recebe volume ou colisão além dos pontos do plano.
function caisOperacao(cen,s,F){
  const M=cen.fitas,y=s.y,r=s.R;
  if(s.id===1||s.id===2)rotas(cen,s);
  F.em(s.cx,y,s.cz,0,s.rot);
  M.em(s.cx,y+.025,s.cz,0,s.rot);
  const placa=(x,z,w,d,c)=>M.cor(c).quad([x-w/2,0,z-d/2],[x-w/2,0,z+d/2],[x+w/2,0,z+d/2],[x+w/2,0,z-d/2]);
  for(const d of D){
    if(s.id<3){
      const v=s.id===1?5.57:3.81;
      placa((r-v)*d,0,.121,r*1.013,s.id===1?'623a36':'806958');
      for(let j=-3;j<=3;j++)placa((r-v+.438)*d,j*r*.163,.573,.142,s.id===1?'9d6e45':'b58959');
      for(const j of D)placa((r-v*.5)*d,r*.541*j,v,.14,'60443b');
    }else if(d>0){
      for(const u of D)placa(-r*.43,u*3.862,r*1.13,.143,'6d453b');
    }
  }
  M.sai();F.sai();
}
function ponteDeServico(F,comprimento,x,z){
  F.em(x,0,z);
  const n=ceil(comprimento/2.7);
  for(let j=0;j<=n;j++){
    const w=(j/n-.5)*comprimento;
    bloco(F,madeira,w,.37,0,.328,1.21,.337);
    bloco(F,bronze,w,1.01,0,.432,.16,.446);
    if(j<n){
      const b=w+comprimento/n;
      pau(F,'623832',[w,.872,0],[b,.872,0],.117,4);
      cabo(F,[w,.677,0],[b,.677,0],.21,.06,'b49169');
    }
  }
  F.sai();
}
function carga(F,k,x,z){
  F.em(x,.014,z);
  const n=k?2:3;
  for(const d of D)bloco(F,ferro,0,.076,.69*d,1.63*n,.23,.21);
  for(let j=0;j<7;j++)bloco(F,'94603e',0,.239,(j-3)*.313,1.587*n,.175,.297);
  for(let j=0;j<n;j++){
    F.em((j-(n-1)/2)*1.517,.328,0);
    if(k&&j===1)F.gruda(PECAS.barril(),0,0,0,0,1.073);
    else {
      paiol(F);
      if(j<1){F.em(0,.91,0);paiol(F);F.sai();}
    }
    F.sai();
  }
  F.sai();
}
// Junta em meia-esquadria nas quinas de 45 graus do cais, sem coplanaridade.
function friso(F,c,w,y,h,z,p,t=.41421356237){
  const l=z-p*.5,r=z+p*.5,u=w*.5+l*t,v=w*.5+r*t;
  const b=y-h*.5,a=y+h*.5;
  F.cor(c).quad([-v,b,r],[v,b,r],[v,a,r],[-v,a,r]);
  F.quad([u,b,l],[-u,b,l],[-u,a,l],[u,a,l]);
  F.quad([-v,a,r],[v,a,r],[u,a,l],[-u,a,l]);
  F.quad([-u,b,l],[u,b,l],[v,b,r],[-v,b,r]);
}
function cavalete(F,d,w,h){
  const base=h-3.27;
  bloco(F,'474257',0,-base+.621,0,2.81,4.53,2.73);
  bloco(F,'79575b',0,-base+2.873,0,2.986,.64,2.91);
  for(let i=0;i<3;i++){
    const y=mist(-3.71,-base+4.02,i/2);
    bloco(F,'332537',0,y,0,1.16,.743,1.234);
    if(i===2)continue;
    const b=mist(-3.71,-base+4.02,(i+1)/2);
    pau(F,'5d3938',[0,y,.061],[-d*w,.5*(y+b),.061],.354,4);
    pau(F,'71443b',[0,b,.061],[-d*w,.5*(y+b),.061],.348,4);
  }
  if(d===1){
    for(const y of [-3.71,-base+4.02])bloco(F,'503034',-w,y-.109,0,2*w+.26,.471,.57);
  }
}
function doca(cen,s,K,F){
  if(s.tipo==='arena'){contornoNau(cen,F,s);rotas(cen,s);return;}
  const h=s.y-cen.nivel+2.41,i=s.id,granito=i===0||i===2;
  esplanada(cen,s,K,['ac8d79','aa6c4d','ad8c76','a66948'][i],granito?5:1,'845743','996744',1);
  cen.arestas(s,.47,e=>{
    F.em(e.cx,s.y,e.cz,0,e.yaw);
    const w=e.L,n=max(1,ceil(w/5.76));
    friso(F,granito?'746372':'604040',w,-.346,.681,-.44,1.12);
    friso(F,'473b4c',w,-.92,.622,-.61,1.42);
    if(granito){
      friso(F,'514759',w,-h*.5-.39,h,-1.21,2.39);
      for(const y of [-2.31,-7.32,-13.4])friso(F,'6f5a5d',w,y,.43,-.45,1.53);
    }
    if(!granito){
      friso(F,'392939',w,-h+3.712,7.95,-1.211,2.81);
      friso(F,'6d514f',w,-h+7.68,.781,-1.08,3.03);
      for(const y of [-9.717,-h+9.43,-h*.48])friso(F,'462b34',w,y,.682,-.06,.716);
    }
    for(let j=0;j<n;j++){
      const x=mist(-w*.5+.39,w*.5+.39,j/n),a=x+w/n;
      const color=granito?'71636a':madeira;
      bloco(F,color,x,-h*.5-.26,-.06,1.023,h,.908);
      for(const y of [-1.2,-5.81,-h+4])bloco(F,granito?'584c5f':'382c36',x,y,-.064,1.18,.51,1.07);
      if(!granito){
        if(j+1<n)for(const u of D){
          pau(F,'83523d',[x,u===1?-2:-7,u*.23],[a,u===1?-7:-2,u*.23],.21,4);
          pau(F,'66403a',[x,u===1?-9.7:-h+9.4,u*.297],[a,u===1?-h+9.4:-9.7,u*.297],.254,4);
        }
        pau(F,pinho,[x,-3.79,0],[x+w/n*.37,-.932,0],.208,4);
      }
    }
    for(const [l,r] of e.tr){
      F.em(l,0,.205);
      divisoria(F,r-l,['guarda','amurada','bateria','manobra'][i]);
      F.sai();
    }
    F.sai();
  });
  // Intradorso do estrado. A borda do cais usa a mesma implantação.
  const p=s.f.pts;
  for(let j=0;j<p.length;j++){
    const a=p[j],b=p[(j+1)%p.length];
    const u=[s.cx,s.y-.561,s.cz],v=[a[0],s.y-.561,a[1]],q=[b[0],s.y-.561,b[1]];
    F.cor(madeira).tri(u,v,q);
  }
  utensilios(cen,s,F);
  caisOperacao(cen,s,F);
}
function sobrePontes(cen,c){
  if(c.b===4){
    const F=cen.salas[c.a].F;
    postoDeBordo(cen,F);
    for(const o of [c.pa,c.pb])cen.cortina(o);
  }else travessia(cen,c);
}
function navio(cen,F){
  const {grupo,anim=[]}=B.criarNau(T);
  grupo.updateMatrixWorld(true);
  cen.casco=grupo.children.find(m=>m.name==='Obra viva e costados');
  // Contraluz da tarde. A trama da lona difunde parte da luz que atravessa o pano.
  for(const m of grupo.children)if(m.material?.map&&m.material.alphaTest>.1){
    m.material.emissive.setRGB(.323,.324,.361);
    m.material.emissiveMap=m.material.map;
  }
  cen.nau=grupo;
  cen.g.add(grupo);
  cen.movimentos.push(...anim);
  cen.lotes.push({k:'Man-o’-War',x:0,y:0,z:0,t:0});
  bote(cen,F);
  armazens(cen,F);
  enseada(cen,F);
}
// Arribas junto ao porto. O perfil de pedra corre por trás de cada
// armazém da Vigília e termina no quebra-mar baixo, além da boca da baía.
function enseada(cen,F){
  const mar=cen.nivel;
  const margem=[
    [270,-222,13,34],[249,-160,12.41,40],[232,-132,11.13,26],[229,-115,10.57,20.43],
    [223,-93,9.62,25],[219,-57,7.44,23],[213,-49,7.1,31],[193,-28,6.661,24],[168,8,4,25],
    [157,32,2.71,28],[134,49,1.26,20],[112,68,-1.1,11],[85,92,-4.2,4.5],
    [65,126,-11.19,1.67],[66,175,-19.77,-8.241],[78,232,-27.48,-15]];
  const r=margem.map(([x,z,y,a])=>[[x-5.28,mar-6,z],[x+181,mar-8,z],
    [x+181,a-3,z],[x+143,a,z],[x+112,a-4,z],[x+84,y,z],[x+6,y,z],
    [x+1.41,y-.74,z],[x,.6*y+.4*mar,z],[x-4.34,mar+.92,z]]);
  const tons=['494457','58455a','594f67','655367','82686e','77666b','74606b','544457','3f3b4e','383246'];
  F.pele(r,{cores:(_,i)=>[tons[i]]});
  const beira=z=>{
    const i=margem.findIndex(v=>v[1]>=z),a=margem[i-1],b=margem[i],u=(z-a[1])/(b[1]-a[1]);
    return [mist(a[0],b[0],u),mist(a[2],b[2],u)];
  };
  for(let i=1;i<13;i++){
    const [x,z,y]=margem[i],[u,v,a]=margem[i+1];
    F.cor('987563').quad([x+5.821,y+.081,z],[u+5.821,a+.081,v],[u+11.344,a+.081,v],[x+11.344,y+.081,z]);
    pau(F,'8f6461',[x+6.134,y+.122,z],[u+6.134,a+.122,v],.193,4);
  }
  for(const [x,z,y,w,d,k] of [
    [272,-149,20.4,31,56,0],[244,-95,14.17,20,44,1],[229,-39,12.8,27,55,2],
    [195,15,9.17,23,62,3],[164,55,7.22,21,38,4],[130,81,1.88,26,25,5]]){
    const h=y-mar+1.51;
    F.em(x,y,z,0,-PI/2);
    bloco(F,k%2?'644d5d':'5a4b5e',0,-h/2,0,d,h,w);
    bloco(F,'916e6c',0,-.383,w*.5,d+.19,.417,.81);
    for(let j=1;j<=5;j++)bloco(F,'574354',d*(j/6-.5),-h*.5-.68,w*.5,1.19,h-.98,.7);
    const X=d*.367,Z=w*.5-.276, [b,g]=beira(z+X);
    const rise=y-g-.053,run=Math.min(x-w*.5-b-5.49,rise*1.46),N=ceil(rise/.414);
    ponteDeServico(F,d*.5+X-2.427,X*.5-d*.25-1.01,Z);
    ponteDeServico(F,d*.5-X-2.427,X*.5+d*.25+1.01,Z);
    if(run>0){
      for(let i=0;i<N;i++){
        const h=rise*(1-i/N);
        bloco(F,i%2?'725962':'7d5e5c',X,h*.5-rise-.181,w*.5+(i+.5)*run/N,4.188,h+.324,run/N+.006);
      }
      for(const u of D)pau(F,'553539',[X+u*1.962,.917,Z],[X+u*1.962,1.14-rise,w*.5+run],.157,5);
      const borda=x-w*.5-run-b-8.03;
      if(borda>.26)bloco(F,'92695c',X,-rise-.166,w*.5+run+borda*.5,4.26,.34,borda);
    }
    if(k>0&&k<5){
      F.em(-.113*d,0,w*.5-2.511,0,PI);
      carga(F,k%2,0,0);
      for(const d of D)bloco(F,'503341',d*3.063,1.78,.502,.29,3.79,.291);
      F.em(0,3.694,.504,-.134);
      for(let j=0;j<7;j++)bloco(F,j%2?'d89560':k===2?'932d47':'4c5d72',(j-3)*.963,0,0,.962,.211,3.42);
      F.sai();F.sai();
    }
    if(k===0||k===3){
      F.em(-.248*d,0,-1.63,0,0,0,1.48);bastiao(F,k?10.4:13.48);F.sai();
      F.em(.137*d,0,0,0,0,0,1.486);casa(F,7.45,'sete');F.sai();
    }else if(k===5){
      F.em(0,0,1.32,0,0,0,1.184);casa(F,5.18,'casas');F.sai();
    }else{
      for(const v of [-1,0,1]){
        F.em(v*d*.281,0,v===0?-.91:1.23,0,0,0,1.33);
        casa(F,5.84+(k+v)*.743,k===2&&v===1?'capela':'casas');
        F.sai();
      }
    }
    F.sai();
  }
  for(let i=1;i<margem.length-1;i++){
    const [x,z,y]=margem[i],[u,v,h]=margem[i+1],n=ceil(hypot(u-x,v-z)/6.37);
    for(let j=0;j<n;j++){
      const t=j/n,X=mist(x,u,t),Z=mist(z,v,t),k=mist(y,h,t);
      const w=4.48+1.6*sin(i*.69+j*2.53),alt=k-mar;
      F.em(X-1.3,mar,Z,0,j*7.85-i*.53);
      F.cor(i%2?'554558':'463b4c').lofa([[-4,w*1.48],[.26,w*1.37],[alt*.33,w*1.07],[alt*.8,w*.97],[alt-.28,w*.59]],7);
      F.sai();
    }
  }
  for(const [x,y,z,r] of [[73,2,127,17],[72,10.12,149,12],[84,5.71,172,23],[81,-6.6,216,18],
    [46,-23,127,5],[57,-17,133,8],[-106,-21,-201,14],[-110,-13,-221,8],[-131,-9,-208,6]]){
    F.em(x,mar-.23,z,0,x*.139);
    F.cor('504156').lofa([[-4,1.47*r],[3,1.18*r],[(y-mar)*.79,.86*r],[y-mar,.44*r]],7);F.sai();
  }
}
// Guindaste da estiva. Eixo do guincho, roldana e estropo estão na
// mesma cadeia de transformações. Só o trecho livre do cabo muda de comprimento.
function guindaste(cen,F){
  const apoio=new T.Group(),braco=new T.Group(),local=F.M.clone();
  apoio.applyMatrix4(local);
  cen.g.add(apoio);apoio.add(braco);braco.position.set(14.1,.92,7.36);
  const peca=(f,g)=>{
    const m=new T.Mesh(f.geo(),cen.materialFundo);m.castShadow=m.receiveShadow=true;g.add(m);return m;
  };
  F.em(14.1,0,7.36);
  bloco(F,'4e3435',0,.23,0,6.81,.51,5.74);
  F.cor(ferro,.22).lofa([[.466,2.627],[.78,2.591],[.953,2.22]],12);
  for(const t of D)bloco(F,bronze,2.87*t,.502,0,.42,.33,5.38);
  F.sai();
  const H=new Forma(15);
  H.cor('744035').lofa([[-.1,2.21],[.33,2.26],[.52,1.8]],12);
  aro(H,bronze,0,.19,0,2.235,.12,12);
  for(const d of D){
    const z=d*.55;
    pau(H,madeira,[0,.45,z],[0,9.94,z],.47,6);
    pau(H,pinho,[-2.21,.18,z],[0,4.19,z],.291,5);
    pau(H,pinho,[2.17,.23,z],[0,4.18,z],.288,5);
    pau(H,'74402d',[-3.44,6.51,z],[12.89,10.44,z],.391,6);
    pau(H,madeira,[0,2.8,z],[9.24,9.342,z],.271,5);
    cabo(H,[0,9.84,z],[12.73,10.42,z],.193,.087,'4c3834');
    cabo(H,[-3.32,6.51,z],[0,9.85,z],.337,.071,'61352e');
    bloco(H,ferro,0,9.84,z,1.09,.59,1.13);
  }
  bloco(H,'2c2633',-2.886,5.92,0,1.65,2.17,1.88);
  for(let j=0;j<6;j++)bloco(H,bronze,j*2.22+.61,7.47+.534*j,0,.39,.97,1.39);
  H.em(12.24,10.187,0,PI/2);H.cor(ferro,.3).lofa([[-.35,.667],[.35,.667]],9);
  H.cor(ouro,.42).lofa([[-1.06,.23],[1.06,.23]],8);H.sai();
  H.em(.682,4.03,0,PI/2);
  H.cor('492531').lofa([[-.491,1.01],[.496,1.01]],10);
  for(let j=-2;j<=2;j++)aro(H,corda,0,j*.189,0,1.017,.106,13);
  H.sai();
  pau(H,'bd8d5d',[1.106,4.841,0],[12.13,10.78,0],.111);
  H.cor('c69152').curva([[12.13,10.78,0],[12.517,10.74,0],[12.81,10.486,0],[12.854,10.193,0]],.112,6);
  peca(H,braco);
  const C=new Forma(9);
  C.cor('dba877').lofa([[0,.108],[1,.108]],6);
  const guia=peca(C,braco);
  const V=new Forma(11);
  bloco(V,'8f4c2b',0,1.13,0,2.4,2.23,2.35);
  for(const d of D){
    for(const e of D){
      bloco(V,'513133',d*1.117,1.102,e*1.116,.251,2.264,.23);
      pau(V,'c68e5f',[d*1.154,2.229,e*1.132],[.142*d,3.67,.139*e],.084,6);
    }
    bloco(V,'603635',0,1.08+d*1.026,0,2.52,.183,2.56);
    pau(V,'b86d36',[-1.12,.24,d*1.18],[1.12,2.08,d*1.18],.162,5);
  }
  V.cor(ferro).lofa([[3.561,.321],[3.91,.208],[4.07,.167]],7);
  const fardo=peca(V,braco);
  // Os volumes só atravessam o espaço entre patamares quando içados.
  const eleva=t=>.5-.5*cos(PI*B.lim(t,0,1));
  const posicao=t=>{
    const u=.5-.5*cos(t*TAU/18.42+.91);
    const r=PI*eleva((u-.27)/.476);
    const y=-8.1025+12.412*eleva(u/.267)-3.987*eleva((u-.755)/.235);
    const x=12.854;
    braco.rotation.y=r;fardo.position.set(x,y-.92,0);
    guia.position.set(x,y-.92+4.04,0);guia.scale.y=10.211-guia.position.y;
  };
  posicao(0);cen.movimentos.push(posicao);
  for(let j=0;j<7;j++)bloco(F,j%2?'885232':'784932',1.246,.141,5.731+j*.537,3.74,.288,.521);
  // Molhe de desembarque, nível da estiva e patamar junto à lâmina d’água.
  const h=cen.nivel-cen.P.salas[1].y;
  for(const [x,y,z,w,l] of [[27.5,-8.14,7.71,6.66,14.37],[31.84,h+1.18,8.51,6.67,17.01]]){
    bloco(F,'452e35',x,y-.517,z,w,.74,l);
    const n=ceil(l/.52);
    for(let j=0;j<n;j++)bloco(F,j%2?'815039':'976240',x,y-.081,z+l*((j+.5)/n-.5),w+.08,.162,l/n-.009);
    for(const d of D)for(const v of D){
      const px=x+d*(w*.5-.48),pz=z+v*(l*.5-.56),T=y-h+2.54;
      bloco(F,madeira,px,y-T*.5+.21,pz,.686,T,.635);
      bloco(F,ferro,px,y+.23,pz,.794,.312,.792);
      pau(F,'6b3b2f',[px,y-2.81,pz],[x,y-.598,pz],.157,4);
    }
  }
  for(const d of D)pau(F,ferro,[31.03,h+.98,9+d*.654],[31.03,-7.441,9+d*.654],.112,5);
  for(let y=h+1.52;y< -8.208;y+=.547)pau(F,'965932',[31.03,y,8.35],[31.03,y,9.65],.114);
  F.em(28.071,-8.148,12.34);
  carga(F,1,0,0);F.sai();
  F.em(32.8,h+1.17,4.32);
  carga(F,0,0,0);F.sai();
  // Os dois trabalhadores ficam no setor de serviço, separados da tropa
  // pela paliçada. O primeiro aciona o guincho, o segundo orienta a descida.
  bloco(F,madeira,13.441,.71,11.176,1.613,1.564,.62);
  bloco(F,bronze,13.441,1.387,11.176,1.717,.194,.774);
  for(const d of D)pau(F,'432b2a',[13.441+.31*d,1.42,11.12],[13.441+.31*d,1.693,11.37],.063);
  estivador(cen,F,apoio,13.441,0,11.98,PI,false);
  estivador(cen,F,apoio,28.251,-8.14,3.188,-.304,true);
}
function estivador(cen,F,pai,x,y,z,ang,sinal){
  F.em(x,y,z,0,ang);
  const pele=sinal?'ae6541':'ba7756',traje=sinal?'6b4036':'284461';
  for(const d of D){
    bloco(F,'2a2131',.181*d,.131,.03,.28,.246,.449);
    pau(F,'433342',[.181*d,.173,0],[.136*d,.97,0],.167,6);
  }
  F.cor(traje).lofa([[.76,.312,.268],[1.33,.39,.238],[1.48,.372,.208],[1.551,.25,.171]],7);
  F.cor('72402d').lofa([[.876,.362,.266],[.956,.369,.269]],7);
  F.cor(pele).lofa([[1.488,.163,.166],[1.717,.241,.242],[1.984,.233,.248]],7);
  F.cor(sinal?'ba5536':'453346').lofa([[1.857,.28],[2.066,.274],[2.189,.109]],8);
  for(const d of D){
    bloco(F,'36212a',.097*d,1.743,.207,.044,.064,.066);
    if(!sinal||d===-1){
      const v=[.372*d,1.212,.337],m=sinal?[.43*d,.942,.196]:[.31*d,1.663,.615];
      pau(F,traje,[.281*d,1.413,0],v,.124,6);
      pau(F,pele,v,m,.092,6);F.em(...m).cor(pele).bola(.109,.12,.116,7,3).sai();
    }
  }
  if(sinal){
    const G=new Forma(76),g=new T.Group();
    pau(G,traje,[0,0,0],[.294,.362,.055],.128,6);
    pau(G,pele,[.294,.362,.055],[.302,.782,.176],.094,6);
    G.em(.303,.798,.175).cor(pele).bola(.117,.121,.122,6,4).sai();
    pau(G,madeira,[.302,.72,.168],[.221,1.789,.293],.042,5);
    G.em(.469,1.534,.27).cor('e8a651').chapa([[-.238,-.19],[.45,-.23],[.59,.23],[-.24,.23]],.061).sai();
    g.position.set(x+.323*cos(ang),y+1.391,z-.323*sin(ang));g.rotation.y=ang;
    const m=new T.Mesh(G.geo(),cen.materialFundo);
    g.add(m);pai.add(g);cen.movimentos.push(t=>{m.rotation.z=.133+.506*sin(t*2.11);});
  }
  F.sai();
}
function armazens(cen,F){
  // Rua da Vigília. Cada estabelecimento tem um vão fechado para a
  // praça, uma plataforma de trabalho e escadas de serviço no molhe.
  const a=cen.P.salas;
  function base(w,l,y){
    const h=y-cen.nivel+3;
    bloco(F,'8b7473',0,-.465,l*.5,w,.91,l);
    bloco(F,'504759',0,-h*.5-.84,l*.5,w-.6,h,l-.32);
    for(let k=0;k<4;k++){
      const L=k%2?l:w,n=ceil(L/4.55);
      F.em(0,0,l*.5,0,k*PI/2);
      const z=(k%2?w:l)*.5;
      for(const u of [1.34,4.11,13.37,h-6.9]){
        F.em(0,0,z);
        friso(F,'6d5960',L,-u,.41,-.016,.75,1);
        friso(F,'453d4d',L,-u-.35,.264,-.056,.638,1);
        F.sai();
      }
      for(let j=0;j<=n;j++){
        if(k%2&&(j===0||j===n))continue;
        const x=(j/n-.5)*(L-1);
        bloco(F,'665662',x,-h*.5-1,z-.192,.869,h,1.22);
        for(const u of [1.24,8.66,h-6.71])bloco(F,'8d6e68',x,-u,z,1.051,.89,1.14);
        if(j<n){
          const t=(L-1)/n;
          bloco(F,'352f42',x+t*.5,-8.13,z-.154,t-.94,5.96,.123);
          bloco(F,'735c64',x+t*.5,-11.33,z+.011,t-.95,.6,.72);
        }
      }
      F.sai();
    }
  }
  levantarArmazens(cen,F,base,a);
}
function almoxarifado(F,w,h,d){
    bloco(F,'856464',0,h*.5-.06,0,w,h+.14,d);
    for(const s of D){
      F.em(0,0,0,0,s<0?0:PI);
      F.em(0,h-.22,d*.5-.141).cor('987062').chapa([[-w*.5,0],[0,3.47],[w*.5,0]],.264).sai();
      for(const x of D){
        bloco(F,madeira,x*(w*.5-.26),h*.51,d*.5,.52,h+.21,.59);
        bloco(F,ferro,x*(w*.5-1.91),h*.69,d*.5,.92,1.58,.37);
        bloco(F,'ed9a4e',x*(w*.5-1.91),h*.69,d*.5+.24,.64,1.14,.29,.75);
        bloco(F,ferro,x*1.26,2.47,d*.5,2.48,4.97,.47);
        bloco(F,'743f2e',x*1.26,2.47,d*.5+.26,2.21,4.72,.36);
        for(const y of [.81,3.81])bloco(F,'452e31',x*1.24,y,d*.5+.43,2.42,.32,.23);
        pau(F,'965732',[x*.29,.78,d*.5+.52],[x*2.28,3.84,d*.5+.52],.166,4);
      }
      bloco(F,'523238',0,5.27,d*.5+.22,6.18,.46,.87);
      for(const y of [.51,h-.55])bloco(F,'513338',0,y,d*.5+.04,w+.25,.58,.31);
      F.sai();
    }
    telhado(F,w*.5+.44,d+1.48,3.61,h-.31,'493953');
  }
function levantarArmazens(cen,F,base,a){
  for(const i of [0,1,2]){
    const s=a[i],Z=i?PI/2:PI;
    F.em(s.cx,s.y,s.cz,0,s.rot);
    if(i===0)F.em(0,0,-s.R*.92,0,Z);
    else F.em(s.R,0,0,0,Z);
    const w=[41,40,44][i],l=i===2?32:26;
    base(w,l,s.y);
    ponteDeServico(F,w-1.42,0,l-.68);
    for(const d of D){
      const bordo=d*(w*.5-.56);
      F.em(bordo,0,l*.5,0,PI*.5);
      if(d===1)ponteDeServico(F,4.311,l*.5-2.56,0);
      else ponteDeServico(F,l-1.79,0,0);
      F.sai();
    }
    F.em(0,.001,2.49,0,PI);
    for(const x of D){
      bloco(F,'48313b',x*2.416,1.338,0,.51,2.81,.55);
      bloco(F,bronze,x*2.416,2.64,0,.69,.38,.74);
      bloco(F,'87533e',x*1.152,.783,0,2.24,1.39,.24);
      pau(F,ferro,[x*.18,.23,.174],[x*2.12,1.42,.174],.074,5);
    }
    F.sai();
    if(i===0){
      F.em(7.91,0,16.721,0,PI);almoxarifado(F,12,7.23,9);F.sai();
      F.em(-8.13,0,17.31,0,PI);B.MARCOS.x06(cen,F,{k:'triagem'});F.sai();
    }else if(i===1){
      guindaste(cen,F);
      F.em(-8.91,0,17.14,0,PI);almoxarifado(F,13.48,7.64,9.371);F.sai();
      F.em(10.71,0,19.422,0,PI);casa(F,6.41,'sete');F.sai();
    }else{
      F.em(-9.62,0,18.69,0,PI);B.MARCOS.x06(cen,F,{k:'farois'});F.sai();
      F.em(8.312,0,17.28,0,PI);casa(F,7.79,'capela');F.sai();
      F.em(16.083,0,17.28,0,PI);casa(F,5.33,'casas');F.sai();
    }
    for(const d of D){
      carga(F,d<0,i===1?14.8*d:10.3*d,i===1?1.32:5.334);
      if(i===1&&d<0)carga(F,0,-7.742,5.317);
    }
    F.em(w*.5+3.931,-8.121,8.84,0,-PI/2);
    const L=12.72;
    for(let j=0;j<=6;j++){
      const x=j*L/6-L*.5,b=j*L/6+L/6-L*.5,h=8.072*j/6;
      bloco(F,madeira,x,h+.34,0,.243,1.844,.28);
      if(j!==6)pau(F,'85533f',[x,h+1.1,0],[b,h+1.1+8.072/6,0],.177,5);
    }
    F.sai();
    for(let j=0;j<16;j++){
      const x=w*.5+2.17,z=4.31+j*.72,h=.488+j*.498;
      bloco(F,'776070',x,h*.5-8.2,z,4.41,h,.721);
      bloco(F,'a47a63',x,h-8.202,z-.31,4.39,.11,.15);
    }
    bloco(F,'644f5c',w*.5+2,-8.464,7.4,4.72,.636,16.52);
    F.em(w*.5+2,-8.126,1.33);
    for(const d of D)F.gruda(PECAS.barril(),d*.63,0,0);
    F.sai();
    bloco(F,'665264',w*.5+2,-.44,17.48,4.61,.841,4.11);
    for(const z of [.29,6.71,14.644,18.27]){
      const h=s.y-cen.nivel+2;
      const y=z>16?0:-8.274;
      bloco(F,madeira,w*.5+3.68,(y-h)*.5,z,.59,h+y,.84);
      bloco(F,ferro,w*.5+3.68,y-1.04,z,.74,.41,.971);
      pau(F,pinho,[w*.5+3.64,y-3.13,z],[w*.5-.226,y-.68,z],.191,5);
    }
    // Enrocamento contínuo na parte de trás do molhe. Fica abaixo do patamar.
    for(let j=0;j<7;j++){
      const h=s.y-cen.nivel+.38,r=4.46+j%3;
      F.em((j-3)*5.9,-h,l+1.62,0,j*.346);
      F.cor(j%2?'655265':'5b495e').lofa([[-5,r*1.76],[1,r*1.58],[h*.58,r],[h-2.15,r*.48]],7);
      F.sai();
    }
    F.sai();F.sai();
  }
}

function marAberto(cen){
  const m=cen.mar;
  m.scale.set(4,1,4);m.position.set(100,cen.nivel,0);m.visible=true;
  // Intersecção de cada seção do costado com o plano de água.
  const linha=contornoAgua(cen);
  m.material.uniforms.uBorda={value:linha};
  m.material.fragmentShader=`
    varying vec3 vW; uniform float uTempo; uniform vec3 uA,uB,uM,uF;
    uniform vec2 uBorda[${linha.length}];
    ${B.RUIDO}
    void main(){
      vec2 p=vW.xz, v=p-cameraPosition.xz;
      float t=uTempo;
      float d=length(v);
      float n=ruido(vec3(p*.032,t*.116));
      float fundo=ruido(vec3(p*vec2(.063,.14)+vec2(t*.28+n*1.3,-t*.21+n),t*.29));
      float onda=ruido(vec3(mat2(.72,-.69,.69,.72)*p*vec2(.094,.37)+vec2(t*.34,fundo+t*.51),t*.15));
      float espuma=ruido(vec3(p*vec2(.34,.62)+vec2(t*.36-onda,t*.57+n),t*.27));
      vec3 c=mix(uA*.39,uA*1.64,n*.74+fundo*.54);
      c+=vec3(.06,.13,.16)*onda*onda+vec3(.13,.27,.32)*smoothstep(.66,.82,fundo*.45+onda*.55);
      float crista=smoothstep(.57,.79,.24*fundo+.35*onda+.41*espuma);
      float reflexo=smoothstep(.89,1.,dot(normalize(v+.001),vec2(-.56,.828)));
      c+=crista*(vec3(.085,.19,.23)+reflexo*vec3(.29,.21,.37));
      c+=reflexo*.53*uB*espuma;
      float borda=2000.;
      if(abs(p.x)<33.&&abs(p.y)<77.){
        vec2 u=vec2(abs(p.x),p.y);
        for(int i=1;i<${linha.length};++i){
          vec2 a=uBorda[i-1],d=uBorda[i]-a;
          vec2 k=u-a-d*clamp(dot(u-a,d)/dot(d,d),0.,1.);
          borda=min(borda,dot(k,k));
        }
        borda=sqrt(min(borda,dot(u-vec2(min(u.x,uBorda[0].x),uBorda[0].y),u-vec2(min(u.x,uBorda[0].x),uBorda[0].y))));
        c+=vec3(.35,.79,.69)*(1.-smoothstep(.12,3.9,borda+onda*1.27-.75))*smoothstep(.31,.76,.38*fundo+.62*espuma);
      }
      c=mix(c,uF*.87,smoothstep(196.,522.,d)*.76);
      c=mix(c,uB*.74,smoothstep(470.,895.,d));
      gl_FragColor=vec4(c,1.);
    }`;
}
function bote(cen,deck){
  const F=new Forma(273);
  F.em(31.87,cen.nivel,-4.11,0,0,0,1.254);
  const bal=[[-4,1.03,.99],[-2,1.44,.84],[.8,1.52,.8],[2.71,1.07,.97],[4.33,.098,1.39]];
  const cont=bal.map(([z,w,h])=>[
    [-w,h,z],[-w*.92,-.26,z],[-w*.56,-.76,z],[0,-.98,z],[w*.56,-.76,z],[w*.92,-.26,z],[w,h,z],
    [w*.87,h,z],[w*.78,.329,z],[-w*.78,.329,z],[-w*.87,h,z]]);
  F.pele(cont,{cores:(_,i)=>[[0,5].includes(i)?'426978':i===6||i===10?'bf8158':'6c4037'],t0:0,t1:0});
  F.em(0,0,-4);F.cor(madeira).chapa([[-1.03,.99],[-.94,-.26],[-.577,-.76],[0,-.98],[.577,-.76],[.94,-.26],[1.03,.99]],.13);F.sai();
  pau(F,pinho,[0,-.97,4.33],[0,1.43,4.33],.129,8);
  for(const d of D)F.cor('b77c55').curva(bal.map(([z,w,h])=>[d*w,h,z]),.093,6);
  for(const z of [-1.65,.41,2.25])bloco(F,'b27b4f',0,.49,z,z>2?2.037:z<0?2.421:2.56,.13,.44);
  pau(F,pinho,[-.8,.625,-3.14],[.61,.625,1.7],.078);
  F.em(-.71,.625,-2.82,0,.284);bloco(F,'966244',0,0,0,.25,.13,1.13);F.sai();
  pau(F,madeira,[0,.59,4.14],[0,1.71,4.14],.145,6);
  F.sai();

  // O barco de sinais roubado ficou preso sob a bateria de canhões.
  F.em(31.87,cen.nivel,-4.11,0,0,0,1.254);
  pau(F,pinho,[0,.44,-1.71],[0,5.14,-1.71],.104,7);
  pau(F,madeira,[0,3.87,-2.88],[0,3.87,-.98],.086,6);
  F.em(0,4.18,-2.534,0,PI/2);
  F.cor('3e91bb').chapa([[-1.024,-.54],[.71,-.54],[.71,.58],[-.92,.64]],.108);
  bloco(F,'ffb246',-.08,.07,0,.37,1.16,.132);
  F.sai();
  F.em(0,4.99,-1.71);lanterna(F,.94,'efad64',1.12);F.sai();
  F.sai();
  const preso=[34.7,-1.474,3.05],proa=[31.87,cen.nivel+1.942,1.06];
  for(const y of [-1.74,-1.48])aro(deck,corda,34.7,y,3.05,.581,.109,9);
  const fiel=F.p.length;
  F.cor(corda).curva([preso,[34.032,-4,.89],[32.41,-16,.26],proa],.134,6);
  const b=cen.bote=ancora(cen,F),v=b.geometry.attributes.position,orig=v.array.slice(fiel);
  b.name='Barco de sinais da Vigília';
  cen.movimentos.push(t=>{
    const y=cen.k.cais?sin(t*.34)*.21:0;
    b.position.y=y;
    for(let j=1;j<orig.length;j+=3)v.array[fiel+j]=orig[j]-y*B.lim((orig[j]-proa[1])/(preso[1]-proa[1]),0,1);
    v.needsUpdate=true;
  });
}
function muralha(cen,s,F){
  const a=cen.P.andar,H=s.y-cen.nivel,pts=s.f.pts;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],q=pts[(i+1)%pts.length];
    const f=(v,y,d)=>[s.cx+(v[0]-s.cx)*d,s.y+y,s.cz+(v[1]-s.cz)*d];
    const faixa=(cor,b,t,r,k)=>{
      const u=[f(p,b,r),f(q,b,r),f(q,t,k),f(p,t,k)];
      if((q[0]-p[0])*(p[1]-s.cz)-(q[1]-p[1])*(p[0]-s.cx)<0)u.reverse();
      F.cor(cor).quad(...u);
    };
    if(!a){
      faixa('4c4b57',-H-3,-.66,1.14,1.03);
      for(let j=1;j<H;j+=1.28){
        const r=1.03+.11*j/(H+3);
        faixa(pedra,-j-.53,-j-.43,r-.02,r+.018);
        faixa(noite,-j-.43,-j,r+.018,r+.018);
        faixa(pedra,-j,-j+.096,r+.018,r-.02);
      }
    }else if(a===1){
      faixa(noite,-H-3,-.62,.88,.94);
      faixa(madeira,-1.03,-.47,1.02,1.02);
    }else{
      for(let j=0;j<8;j++){
        const h=(-H-2)/8;
        faixa(j%2?'493336':'543136',h*(j+1),h*j,1.01-.004*(j+1)**2,1.01-.004*j**2);
      }
      faixa(madeira,-1.88,-1.77,.97,1.016);
      faixa(bronze,-1.77,-1.38,1.016,1.016);
      faixa(pinho,-1.38,-1.29,1.016,.97);
    }
    faixa(!a?pedra:pinho,-.67,0,1.028,1);
  }
  cen.arestas(s,1.18,e=>{
    F.em(e.cx,s.y,e.cz,0,e.yaw);
    for(const [l,q] of trechosDeRonda(cen,s,e)){
      const w=q-l;
      if(w<.94)continue;
      const n=max(1,ceil(w/(a===2?2.97:3.89)));
      for(let i=0;i<=n;i++){
        const x=mist(l+.22,q-.22,i/n),u=mist(l+.22,q-.22,(i+1)/n);
        const r=a===0?.53:.34;
        bloco(F,!a?noite:madeira,x,.33,.14,r,1.76,r);
        bloco(F,a===1?bronze:prata,x,1.18,.14,r+.16,.18,r+.16);
        if(!a){
          bloco(F,pedra,x,-H*.5-.61,.48,.74,H+1.61,.93);
          moita(F,'48485c',x,-H,.53,1.09,.95);
        }else if(a===1){
          bloco(F,noite,x,-H*.5-.39,.2,.58,H+1.42,.67);
          bloco(F,bronze,x,-.72,.24,.75,.34,.69);
        }
        if(i===n)break;
        if(a===2&&s.tipo==='arena'&&i===0&&e.i%2===0){
          const t=(x+u)/2;
          bloco(F,madeira,t,.61,.43,1.26,1.66,1.27);
          F.em(t,1.31,.44);
          F.cor(pinho).lofa([[-.16,.53],[1.17,.45],[1.27,.69],[1.42,.69]],9);
          for(let j=0;j<4;j++)aro(F,corda,0,.37+j*.171,0,.52,.09,13);
          if(e.i%4===0){F.em(0,1.36,0);lanterna(F,.79,'ffc071');F.sai();}
          F.sai();
        }
        if(a===1||a===0&&w>1.51){
          bloco(F,a===1?pinho:pedra,(x+u)/2,.51,.14,u-x,a===1?.26:1.13,.26);
          bloco(F,noite,(x+u)/2,1.07,.14,u-x,.17,.27);
          if(a===1&&H>1.9){
            const d=max(-4,-H+.51);
            pau(F,pinho,[x,d,.29],[u,-.44,.29],.157,4);
            pau(F,madeira,[u,d,.29],[x,-.44,.29],.16,4);
          }
        }else{
          bloco(F,pinho,(x+u)/2,1.08,.14,u-x,.21,.33);
          for(let j=1;j<4;j++)bloco(F,bronze,mist(x,u,j/4),.48,.14,.13,1.13,.16);
        }
      }
    }
    F.sai();
  });

}

// O batente da rampa de serviço substitui o trecho da amurada à sua frente.
function trechosDeRonda(cen,s,e){
  let fatias=e.tr;
  for(const p of cen.lotes){
    if(p.id!==s.id||!p.ponta||p.k==='agulhas')continue;
    const u=sin(p.t),v=cos(p.t),a=sin(e.yaw),b=cos(e.yaw);
    const coseno=-u*a-v*b;
    if(coseno<.36)continue;
    const q=((e.cx-p.x)*v-(e.cz-p.z)*u)/coseno,r=1.44/coseno;
    const z=(e.cx+b*q-p.x)*u+(e.cz-a*q-p.z)*v;
    if(abs(z-p.ponta)>3.35)continue;
    const l=[];
    for(const [m,n] of fatias){
      if(q-r>=n||q+r<=m)l.push([m,n]);
      else{
        if(q-r>m+.48)l.push([m,q-r]);
        if(q+r<n-.48)l.push([q+r,n]);
      }
    }
    fatias=l;
  }
  return fatias;
}
function objetos(cen,F,s){
  const a=cen.P.andar,ronda=s.tipo==='guarnicao',v=cen.fitas;
  for(const p of s.props){
    if(p.solto||p.t==='vazio')continue;
    const inicio=F.p.length;
    F.em(p.x,p.y,p.z,0,p.rot);
    if(p.luz)lanterna(F,p.luzY||2.12,luzes[a]);
    else if(p.t==='lago'){
      // Tina de conferência da Escória com lacres de bronze e braçadeiras.
      const r=p.r;
      F.cor('452d39').lofa([[-.12,r],[.38,r]],14);
      F.cor('665185',.26,.14).lofa([[.36,r*.873],[.401,r*.87]],14);
      for(const d of D)aro(F,bronze,0,.415,0,r*(.91+d*.063),.068,14);
      for(let j=0;j<7;j++){
        F.em(0,0,0,0,j*TAU/7);
        bloco(F,ferro,0,.26,r*.931,.41,.671,r*.227);
        F.em(0,.161,r*.79,0,0,PI/4);bloco(F,'a880ca',.18,.22,0,.251,.25,.222,.7);F.sai();
        F.sai();
      }
    }else if(!a){
      bloco(F,noite,0,.68,0,1.41,1.44,1.31);
      for(const y of [.14,1.26])bloco(F,bronze,0,y,0,1.49,.13,1.43);
      for(const d of D)bloco(F,ferro,d*.42,.71,0,.17,1.48,1.46);
      if(p.t==='pedra'){
        F.em(0,.72,.68,0,0,PI/4);bloco(F,'cca5ff',0,0,0,.42,.42,.13,.88);F.sai();
      }else {
        bloco(F,'805144',0,.71,.664,.611,.826,.079);
        bloco(F,bronze,0,.85,.721,.349,.185,.086);
      }
    }else if(p.t==='biombo'||p.t==='suporte'){
      paiol(F);
      if(p.t==='biombo'&&!ronda){
        F.em(0,.962,0);paiol(F);F.sai();
        for(const u of D)bloco(F,'592f24',u*.489,.95,0,.173,.084,1.132);
      }
    }else {
      F.cor(madeira).lofa([[-.11,.46],[.73,.47],[.82,.35]],9);
      for(let i=0;i<3;i++)aro(F,corda,0,.166+i*.251,0,.481,.081,10);
      if(ronda)bloco(F,ferro,0,.793,0,.571,.16,.571);
    }
    B.KITLOCAL.caber(F,p,inicio);F.sai();
  }
  // As margens das pilhas ficam assinaladas no piso, sem alterar a cota
  // dos volumes quebráveis. Cada sala conserva o seu corredor de passagem.
  for(const p of [...s.props,...s.quebra]){
    if(p.solto||p.luz||p.t==='lago')continue;
    const r=p.vivo?.49:p.r*.77;
    const t=atan2(s.cx-p.x,s.cz-p.z);
    v.em(p.x,p.y+.017,p.z,0,t);
    const d=p.vivo?.505:r+.068;
    v.cor(a?'754438':'766372').quad([-r,0,d*.64],[r,0,d*.64],[r,0,-d*.64],[-r,0,-d*.64]);
    v.cor(p.vivo?'d59e66':a?'ad7245':'d1ae89').quad([-r*.69,.013,d+.095],[r*.69,.013,d+.095],[r*.69,.013,d],[-r*.69,.013,d]);
    v.sai();
  }
  mobiliar(cen,s,F);
  if(s.saida){
    const {x,z}=s.saida;
    F.em(x,cen.P.altura(x,z),z,0,atan2(s.fx,s.fz)+PI);
    portao(F,2.89,a);
    if(a){
      for(const d of D){
        F.em(2.893*d,5.657,0);
        pau(F,ferro,[0,-.254,0],[0,2.229,0],.086,6);
        F.cor(d===1?'317aa4':'b4414b').chapa([[0,.52],[d*1.542,1.32],[0,1.966]],.093);
        F.sai();
      }
    }
    F.sai();saida(cen,s);
  }
}


function rotas(cen,s){
  if(!['arena','guarnicao','patio'].includes(s.tipo))return;
  const M=cen.fitas;
  const ponto=(a,r)=>{
    const x=s.cx+r*sin(a),z=s.cz+r*cos(a);
    return [x,cen.P.altura(x,z)+.026,z];
  };
  const f=s.plat.length?4:1;
  for(let j=0;j<112*f;j++){
    const t=j*TAU/(112*f),u=(j+1)*TAU/(112*f);
    for(const r of [7.71,7.95]){
      const d=r===7.71?.039:.115;
      M.cor(r===7.71?'d79860':luzes[cen.P.andar]).quad(ponto(t,r),ponto(t,r+d),ponto(u,r+d),ponto(u,r));
    }
    if(j%(7*f)===0){
      const p=[ponto(t,j%(28*f)?7.03:5.77),ponto(t-.041,7.34),ponto(t,7.63),ponto(t+.041,7.34)];
      if(f===1||p.every(v=>abs(v[1]-p[0][1])<.02))M.cor(ouro).quad(...p);
    }
  }
}

function divisoria(F,L,tipo){
  if(L<.56)return;
  const n=max(1,ceil((L-.38)/3.81)),parede=tipo==='bateria',alto=tipo==='guarda',h=parede?1.08:.83;
  for(let i=0;i<=n;i++){
    const x=mist(.19,L-.19,i/n),xp=mist(.19,L-.19,(i+1)/n);
    const extremo=i===0||i===n,k=extremo?.35:.25;
    bloco(F,madeira,x,h*.46,0,k,h*1.19,k);
    bloco(F,ferro,x,.143,0,k+.06,.26,k+.06);
    bloco(F,extremo?bronze:ferro,x,h+.099,0,k+.058,.11,k+.058);
    if(i===n)break;
    if(parede||alto){
      bloco(F,parede?'5d3939':'6c5141',(x+xp)*.5,h-.05,0,xp-x,.19,.21);
      if(parede)bloco(F,'493536',(x+xp)*.5,.477,0,xp-x,.43,.176);
      else pau(F,ferro,[x,.24,.01],[xp,.24,.01],.092,4);
      if(parede&&xp-x>1.13){
        for(const v of D)bloco(F,bronze,(x+xp)*.5+v*.31,.47,-.102,.092,.37,.039);
      }
    }else{
      cabo(F,[x,h,0],[xp,h,0],min(.25,(xp-x)*.08),.066,corda);
      if(tipo==='amurada'||tipo==='paiol')cabo(F,[x,h-.32,.023],[xp,h-.32,.023],min(.22,(xp-x)*.08),.052,'938160');
    }
  }
}
function baliza(F,p){
  const y=p.luzY;
  F.cor('492f31').lofa([[-.14,.51],[.17,.54],[.38,.39],[y-.53,.31],[y-.39,.49]],8);
  F.cor(ferro,.36).lofa([[y-.42,.49],[y-.3,.42]],8);
  F.cor('8bfce3',.1,1.47).lofa([[y-.32,.323],[y,.38],[y+.29,.28]],8);
  F.cor(ferro,.24).lofa([[y+.27,.43],[y+.38,.48],[y+.51,.19]],8);
  for(const n of [0,1,2,3]){
    const a=n*PI/2;
    pau(F,ferro,[.37*sin(a),y-.37,.37*cos(a)],[.33*sin(a),y+.35,.33*cos(a)],.043);
  }
  for(let i=0;i<3;i++)aro(F,i===1?corda:bronze,0,.565+i*.13,0,.381-.011*i,.064,9);
  F.em(0,y+.54,0,PI/2);aro(F,bronze,0,0,0,.145,.047,10);F.sai();
}
function guincho(F){
  F.cor(madeira).lofa([[-.12,.87],[.16,.86],[.23,.57],[.95,.52],[1.08,.76],[1.27,.74]],9);
  for(let i=0;i<4;i++)aro(F,'b69b72',0,.352+i*.156,0,.59,.084,14);
  F.cor(ferro,.3).lofa([[1.23,.52],[1.35,.46]],9);
  for(let i=0;i<4;i++){
    F.em(0,1.14,0,0,PI*i/2);
    bloco(F,bronze,0,0,.836,.124,.111,.323);F.sai();
  }
}
function paiol(F){
  bloco(F,'573838',0,.421,0,1.4,.931,1.28);
  for(const v of D){
    bloco(F,ferro,v*.49,.42,0,.125,1.05,1.37);
    bloco(F,bronze,0,.21,v*.63,1.404,.174,.073);
  }
  bloco(F,'946044',0,.901,0,1.39,.064,1.255);
  bloco(F,ouro,0,.714,.655,.279,.25,.079);
}
function utensilios(cen,s,F){
  for(const p of s.props){
    if(p.solto||p.t==='vazio')continue;
    const inicio=F.p.length;
    F.em(p.x,p.y,p.z,0,p.luz?atan2(s.cx-p.x,s.cz-p.z):0);
    if(p.luz)baliza(F,p);
    else if(p.t==='caixas')paiol(F);
    else guincho(F);
    B.KITLOCAL.caber(F,p,inicio);F.sai();
  }
  mobiliar(cen,s,F);
}

const climas=[
  ['4b597c','b58584','ffd7a8','9894a6','ffd3a6','ded9ff','a47d75','1a5371',2.94,1.53,.0094],
  ['183764','3d86ab','bce2ef','8199b1','dbecff','bfdbff','9b7564','0b5875',3.22,1.52,.0084],
  ['584779','9a6ca1','f6baa1','ab86a8','ffca8b','ffdcf6','b58a89','175471',3.36,1.42,.00098]
];
B.CENARIOS.x06=class Tremaynor extends B.CENARIOS.x06{
  constructor(P){
    super(P);
    const a=P.andar,c=P.corr[0],[topo,meio,baixo,nev,luz,ceu,chao,mar,fl,exp,den]=climas[a];
    this.nivel=a===2?aguaNau:min(...P.salas.map(s=>s.y))-[2.41,3.66][a];
    this.lotes=a===2?[]:distribuir(P,this.nivel);
    this.fitas=new Forma(167);
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,
      denL:den*.81,bruma:[.009,.008,.012][a],brumaL:.008,mar,
      dir:[-c.dz*.68+c.dx*.13,.89,c.dx*.68+c.dz*.13],lua:[c.dx+c.dz*.36,.33,c.dz-c.dx*.36],
      est:a===2?.82:.04,corLua:luz,tamLua:.081,sol:a!==2,grade:{exp,sat:1.12}});
    if(a===2)Object.assign(this.tema,{est:.023,bruma:.00123,brumaL:.00112,longe:1,
      fundoB:-.59,sol:true,tamLua:.037,dir:[.44,.79,.87],lua:[-.572,.079,.817],corLua:'ffd498'});
  }
  sala({s,K,F}){
    const a=this.P.andar;
    if(a===2)return doca(this,s,K,F);
    esplanada(this,s,K,(a?['a47457','89828a','a77554','7f7488','976949','937674','9f7656']:['907e83','867c86','928686','8b7c91','8c808c','95726a','857987'])[s.id],(a?[1,5,1,5,1,5,1]:[8,5,8,5,8,1,5])[s.id],pedra,a?'815b4a':'856668',a?1:5);
    muralha(this,s,F);objetos(this,F,s);rotas(this,s);
  }
  ponte(c){if(this.P.andar===2)sobrePontes(this,c);else travessia(this,c);}
  fundo(){
    const F=new Forma(this.P.semente+17);
    if(this.P.andar===2)navio(this,F);
    else{
      for(const p of this.lotes)caisMenor(this,F,p);
      caisCosta(this,F);
    }
    ancora(this,F);trama(this,this.fitas);this.fitas=null;
    if(this.P.andar===2)marAberto(this);else oceano(this);
  }
};
})(window.BT,window.THREE);

// Velmourn • X07. Os ofícios dos anéis e a Hora Velada seguem o atlas.
// https://bonfiretales.com.br/mundo/regioes/velmourn/
// PROPOSTA da campanha. Sabine investiga o sinal falso entre o castelo e as Sinas.
(function(B,T){
'use strict';
const {Forma,geo,mist,lim}=B,{PECAS}=B.KITC;
const {bloco,pau,aro,cabo,moita,candeeiro,centro,yaw,cota,esplanada,estrada,ancora,trama,
  terreno,talude,balaustrada,horizonte,empena,objetos,tramos}=B.KITLOCAL;
const {sin,cos,atan2,abs,min,max,floor,ceil,hypot,PI}=Math,D=[-1,1],TAU=2*PI;
const cinza='686375',xisto='424051',noite='29273a',ardosia='373148',prata='adaac9',sal='fce0ab',
  ouro='d79652',lume='ffb764',bordo='822744',ferro='262636',pinho='684046';
const oficio=[
  ['portaria','pouso','sentinela','horto','armeiro','deposito','conselho'],
  ['carvao','mercado','armeiro','cisterna','sentinela','deposito','conselho'],
  ['conselho','horto','sentinela','cisterna','sineta']
];
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const sobre=(s,t,d)=>[s.cx+sin(t)*d,s.cz+cos(t)*d];
function distribuir(P){
  const ter=terreno(P),{frente,fundo,por,c,u,q,L,lotes}=ter;
  const a=P.andar,y=P.salas[1].y,s0=P.salas[0],fim=P.salas.at(-1);
  const sinas=frente('sinas',7.5,y+[2,2,.7][a],[-19.6,-25,-33,-42,-51,-63],a?[L+16,L+24,L+7,q+5,q-4]:[L+7,L-3,q+5,q-4,L+24]);
  if(a===2){
    fundo('castelo',14.5,fim.y+3.13);
    frente('capela',8.2,y+.58,[27.56,30.6,34,39]);
  }else frente(a?'forja':'santuario',a?10.5:9.5,y+.58,[19.7,23.8,27,34,42,51,65]);
  // Cada sinal deve ser visto de frente no caminho, sem tapar o eixo do sino.
  function sinal(s,v,k,w,d,t0,l0,altura){
    const r=hypot(w,d)/2+.08;
    for(const dir of D){
      for(const dt of [0,2.6,-3,5,-6,8,-9,12,-12]){
        for(const lado of [0,1.7,3.46,6.2,9.55,12.7,17,22.67,27.4]){
          const [x,z]=centro(v,t0+dt,(l0-lado)*-dir);
          const go=atan2(s.cx-x-v.dx*8,s.cz-z-v.dz*8);
          const p=por(k,r,x,z,s.y+altura,go,.42);
          if(p){Object.assign(p,{id:s.id,w,d});return p;}
        }
      }
    }
  }
  const pista=a===0?sinal(s0,c,'portaria',12,4.8,14.64,-15.91,.28):
    a===1?sinal(s0,c,'janela',10,4.2,24.6,-18.86,1.9):
    sinal(fim,u,'sineta',8,4,u.L+fim.R-.71,-17.51,.565);

  function setor(s,k,r,t,y,l=0){
    const Ponto=(t,d)=>{
      let b=1e3;
      for(const v of s.f.pl){
        const proj=sin(t)*v.nx+cos(t)*v.nz;
        if(proj>.001)b=min(b,(v.d-v.nx*s.cx-v.nz*s.cz)/proj);
      }
      const [x,z]=sobre(s,t,b+r+2.49+l+d);
      const p=por(k,r,x,z,y,t+PI);
      if(p)p.id=s.id;
      return p;
    };
    for(const d of [0,2.4,5.2])for(const o of [0,.21,-.21,.48,-.48,.792,-.792])
      if(Ponto(t+o,d))return;
  }
  for(const s of P.salas){
    const i=s.id,n=yaw(P.corr.find(b=>b.b===i)||c),k=oficio[a][i];
    // Refúgio e arsenal constituem setores distintos. Evitar uma segunda
    // feira ou uma torre gêmea se já houver um conjunto dominante.
    if(k==='mercado')setor(s,'mercado',8.31,n+.811,s.y-.52);
    if(k==='pouso'||k==='conselho')setor(s,'casario',8.28,n+.631,s.y+.72);
    if(k==='carvao'||k==='deposito')setor(s,'armazem',7.48,n-1.46,s.y-.63);
    if(k==='armeiro'||k==='sentinela')setor(s,k,6.24,n+.57,s.y+.31);
    if(k==='horto'||k==='cisterna')setor(s,k,6.65,n-1.17,s.y-.069);
    if(s.tipo==='arena'){
      setor(s,'casario',8.24,n+1.615,s.y-.54,3.85);
      setor(s,'horto',6.74,n-1.89,s.y-2.1);
      continue;
    }
    if(i!==0||a===2)setor(s,a===1?'alojamento':'casario',8.73,n-1.373,s.y+(i%2?1.16:-1.47),3.76);
    if(i!==0)setor(s,i%3===0?'alojamento':'bosque',6.95,n+2.02,s.y-1.18,1.88);
    if(i%2===0)setor(s,'bosque',6.73,n-2.36,s.y-1.913,2.3);
  }
  return {lotes,pista,sinas};
}
// Projeção da testada na borda mais próxima. As escadas de serviço
// chegam ao muro ou à via de manutenção na lateral de uma galeria.
function ligacao(P,p){
  let m=1e4,rota;
  const alvo=(x,z,y,sala,ponte)=>{
    const a=hypot(x-p.x,z-p.z);
    if(a>=m)return;
    m=a;rota={x,z,y,t:atan2(x-p.x,z-p.z),d:a,sala,ponte};
  };
  for(const s of P.salas){
    const q=s.f.pts;
    for(let j=0;j<q.length;j++){
      const [x,z]=q[j],[b,d]=q[(j+1)%q.length],u=b-x,l=d-z;
      const t=lim(((p.x-x)*u+(p.z-z)*l)/(u*u+l*l),0,1);
      alvo(x+u*t,z+l*t,s.y,s.id,-1);
    }
  }
  for(const [j,c] of P.corr.entries()){
    const t=lim((p.x-c.ax)*c.dx+(p.z-c.az)*c.dz,c.sa,c.sb);
    const s=(p.x-c.ax)*c.dz-(p.z-c.az)*c.dx;
    const [x,z]=centro(c,t,Math.sign(s)*(c.meia+.24));
    alvo(x,z,cota(c,t),-1,j);
  }
  return rota;
}

// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P){
  const vila=P.vila=distribuir(P),a=P.andar;
  for(const p of vila.lotes)if(!['bosque','castelo'].includes(p.k))p.rota=ligacao(P,p);
  for(const s of P.salas){
    const obra=oficio[a][s.id],h={obra};
    const zona=obra==='sentinela'||obra==='armeiro'?null:vila.lotes.find(q=>q.id===s.id&&q.k===obra);
    const t0=yaw(P.corr.find(b=>b.b===s.id)||P.corr[0]);
    const ang=zona&&obra!=='portaria'?atan2(zona.x-s.cx,zona.z-s.cz):
      t0+([1.596,-.918,-.811,2.086,1.274,-1.62,1.749][s.id]),pos=[];
    s.oficio=obra;s.bancada=ang;
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=vila.pista;
    const marco=nicho&&s.id===nicho.id?atan2(nicho.x-s.cx,nicho.z-s.cz):null;
    const opcoes=(p,r,t,g,vivo)=>{
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(3.19,s.R*.42))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<c.w+r+.66))return;
      const q={x,z,r,t};
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(marco!==null&&cos(t-marco)>0&&abs(sin(t-marco)*d)<r+2.67)return;
      if(s.id===0&&d*cos(t-t0)<-1.57&&d*abs(sin(t-t0))<3.6+r)return;
      if(vivo)q.passo={x:x-1.32*u,z:z-1.32*v};
      if(pos.some(b=>metros(q,b)<r+b.r+.163||q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
         p.luz&&b.luz&&metros(q,b)<3.76))return;
      q.luz=!!p.luz;
      return q;
    };
    const assentar=(p,r,t,grupo)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const g of (vivo?[.72,.28,1.81,3.21]:[.34,.769,1.81,3.38,4.5])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo);if(q)break;
        }
        if(q)break;
      }
      // Alguns viveiros só cabem entre duas amostras da primeira busca.
      // Tente um passo mais fino antes de voltar ao canteiro da planta.
      if(!q&&p.t==='lago'){
        for(let g=1.31;!q&&g<5;g+=.125){
          for(let i=0;!q&&i<720;i++)q=opcoes(p,escala,t+i*TAU/720,g,vivo);
        }
        if(!q)q={x:p.x,z:p.z,r:escala,t:atan2(p.x-s.cx,p.z-s.cz)};
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago'){
      const q=grandes.shift();assentar(q,q.r,ang+PI,'viveiro');
    }
    for(const [i,p] of s.quebra.entries()){
      const j=i%3,r=floor(i/3),a=ang+[0,.17,-1.877][r];
      assentar(p,p.r,a+[0,1.45,-1.56][j]/s.R,h.obra);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries()){
      const pilar=p.t==='viga'||p.t==='coluna'||p.t==='arvore';
      const tipo=pilar?['ordem','oficina','defesa'][a]:h.obra;
      assentar(p,p.t==='arvore'?.5:p.r,ang+[.42,1.7,-2.26][floor(i/3)%3]+(i%3)*.105,tipo);
      p.indice=i;
    }
  }
}


function ogiva(F,c,x,y,z,w,h,d,l=0){
  const r=w/2;
  F.em(x,y,z).cor(c,.07,l).chapa([[-r,0],[r,0],[r,h*.77],[0,h],[-r,h*.77]],d).sai();
}
function janela(F,x,y,z,w,h,acesa){
  ogiva(F,noite,x,y,z,w+.22,h+.27,.34);
  ogiva(F,acesa?lume:'535375',x,y+.11,z+.17,w,h,.13,acesa?1.17:0);
  bloco(F,xisto,x,y,z+.13,w+.53,.16,.43);
  bloco(F,noite,x,y+h*.51,z+.26,.093,h,.11);
  bloco(F,noite,x,y+h*.68,z+.25,w,.088,.15);
}
function sobrado(F,torre=false){
  const S=F.S,w=torre?5.7:S.entre(3.9,4.71),h=torre?S.entre(9.3,13.17):S.entre(5.53,8.27),z=torre?2.65:S.entre(1.78,2.51);
  const parede=S.um(['665867','766675','545261','786875']),forro=S.um([ardosia,noite,'502845',bordo]);
  bloco(F,parede,0,h/2-.11,0,w,h+.22,z*2);
  for(const y of [.34,2.67,h-.23])bloco(F,xisto,0,y,0,w+.26,.32,z*2+.31);
  empena(F,w,2*z,h,torre?5.3:3.06,forro,parede,noite);
  for(let i=0;i<4;i++){
    const r=i%2?z:w*.5,d=i%2?w*.5:z;
    F.em(0,0,0,0,i*PI/2);
    if(!i){
      ogiva(F,noite,0,-.06,d,1.47,2.53,.26);
      bloco(F,sal,0,.04,d+.24,1.89,.081,.22,.23);
    }
    if(!i||i===2)janela(F,0,h+.24,d,.63,1.47,torre);
    for(const b of D){
      bloco(F,ardosia,b*(r-.074),h/2,d,.27,h,.23);
      for(let j=0;j<(torre?2:1);j++)janela(F,b*r*.53,h-2.68-2.69*j,d,.67,1.86,S.n()>.28);
    }
    F.sai();
  }
  if(torre){
    for(const d of D){
      F.em(d*w*.48,-.15,0);
      F.cor(cinza).lofa([[0,1.38],[h,1.24],[h+.24,1.53]],8);
      F.cor(bordo).lofa([[h+.21,1.69],[h+4.1,.17]],8);
      F.cor(ouro).lofa([[h+4,.18],[h+4.9,.01]],6);F.sai();
    }
  }else bloco(F,xisto,w*.32,h+1,-z*.57,.84,3.93,.83);
}
function telheiro(F,x,z,w,h,tipo){
  const pano=tipo==='sal'?'765070':'71334b';
  F.em(x,0,z);
  for(const lado of D)for(const b of D)bloco(F,pinho,lado*(w/2-.17),h*.5,b*1.26,.146,h+.19,.147);
  empena(F,w+.23,2.83,h,1.18,pano,pano,ouro);
  for(const y of [.41,1.14])bloco(F,pinho,0,y,.624,w,.154,1.19);
  bloco(F,'543136',0,.751,.628,w-.27,.731,.92);
  for(const d of D)pau(F,pinho,[d*(w/2-.166),h-.817,1.271],[d*(w/2-.95),h,1.271],.107,4);
  if(tipo==='sal')for(let i=0;i<3;i++){
    const l=i-1;
    F.em(l*w*.247,1.2,i%2?.475:.737);
    F.cor(i===1?pinho:'87524c').lofa([[-.03,.354],[.453,.398],[.548,.273]],7);
    F.cor(i===2?'caba91':'e7d5bc').lofa([[.52,.27],[.686,.159],[.766,.067]],7);F.sai();
  }else{
    for(let i=0;i<3;i++){
      bloco(F,i===2?'604151':'764761',-.741,1.335+i*.218,.539,1.34,.233,.65);
      F.em(.844+i*.26,1.22,.586,0,0,.27);
      bloco(F,i===1?prata:'c19674',0,.453,0,.229,.981,.491);F.sai();
    }
    F.em(-w*.274,h-.86,1.338);
    pau(F,ferro,[0,.83,0],[0,.42,0],.035);
    F.cor(ouro).lofa([[-.19,.26],[.074,.26],[.181,.058]],6);
    F.cor('79b178').lofa([[-.637,.36],[-.23,.214],[-.147,.26]],6);F.sai();
  }
  F.sai();
}
function feira(F){
  F.em(-3.04,0,-1.209,0,.263);telheiro(F,0,0,5.14,3.418,'sal');F.sai();
  F.em(3.52,0,-2.061,0,-.416);telheiro(F,0,0,4.23,4.16,'tecido');F.sai();
  F.em(3.33,0,2.028);candeeiro(F,3.236);F.sai();
  for(let i=0;i<3;i++)bloco(F,i%2?pinho:'734c43',-3.917+i*.94,.489,1.682-i*.18,.918,1.06,.892);
}
function arvore(F,x,z,h){
  const b=F.S.entre(-.37,.44);
  F.em(x,0,z);
  F.cor('493542').lofa([[-.26,.508],[.37,.307],[h*.56,.188,.18,b],[h*.86,.174,.171,b*.4]],7);
  for(let j=0;j<5;j++){
    const t=j*2.371,h0=h*(.48+.127*j),r=j===4?.34:1.268-.155*j;
    const a=r*sin(t),u=r*cos(t);
    pau(F,'56394b',[b*.812,h0*.625,0],[a,h0,u],.119);
    moita(F,['444057','655368','574667','7f5c72','82748a'][j],a,h0+.513,u,j===4?1.135:1.025,1.117+.56*j/4,7);
  }
  F.sai();
}
function mata(F,r){
  arvore(F,-1.81,-1.02,6.22);arvore(F,1.87,-2.12,4.73);arvore(F,.62,1.69,3.65);
  for(let i=0;i<6;i++){
    const t=i*1.468,q=3.55+.31*sin(i);
    moita(F,i%2?'4e534f':'574361',q*sin(t),.28,q*cos(t),.976,.746);
  }
}

function arrimo(cen,F,p){
  const r=p.r,h=p.y-cen.nivel;
  for(let i=1;i<20;i+=2){
    F.em(0,0,0,0,i*TAU/20);
    bloco(F,xisto,0,-h*.5-.51,r-.23,1.27,h+.33,1.72);
    bloco(F,cinza,0,-.66,r+.12,1.37,.27,1.28);
    if(i%4===1)ogiva(F,noite,0,-3.12,r+.632,.61,2.15,.063);
    F.sai();
  }
  if(p.k==='castelo'){
    const s=cen.P.salas.at(-1),dx=sin(p.t),dz=cos(p.t);
    let d=r;
    for(const q of s.f.pl){
      const u=q.nx*dx+q.nz*dz;
      if(u<-.001)d=max(d,(q.d-q.nx*p.x-q.nz*p.z)/u);
    }
    d=min(d,r+21);
    const n=max(16,ceil((d-r)/.59)),w=(d-r+.34)/n;
    for(let i=0;i<n;i++){
      const y=mist(.025,s.y-p.y-.26,i/(n-1));
      bloco(F,i%2?cinza:'787489',0,y-.34,r-.31+w*(i+.5),5.91,.72,w+.021);
      bloco(F,xisto,0,(-h+y-.78)/2,r-.31+w*(i+.5),5.73,h+y-.48,w);
    }
    for(const b of D){
      pau(F,xisto,[b*2.81,.49,r-.32],[b*2.81,s.y-p.y+.24,d],.42,4);
      for(const z of [11.24,14.23]){
        F.em(b*2.74,.31,z);candeeiro(F,2.46,'ebad61');F.sai();
      }
    }
  }else if(p.rota){
    const u=p.rota,theta=u.t-p.t,b=u.d-r,hFim=u.y-p.y-.26;
    // O patamar da via fica abaixo do parapeito, sem avançar sobre a pista.
    F.em(0,0,0,0,theta);
    const largura=p.w?3.56:3.04,n=max(4,ceil(b/.642)),passo=(b+.408)/n;
    for(let i=0;i<n;i++){
      const y=mist(.024,hFim,i/(n-1)),z=r-.36+passo*(i+.5);
      bloco(F,i%2?'686175':'736d78',0,y-.178,z,largura,.356,passo+.003);
      bloco(F,'44364a',0,(y-.392-h)/2,z,largura-.34,h+y-.291,passo);
    }
    for(const d of D){
      const x=d*(largura*.5-.18);
      pau(F,xisto,[x,.182,r-.416],[x,hFim+.167,u.d],.223,4);
      pau(F,'8f7582',[x,1.053,r-.416],[x,hFim+1.038,u.d],.078,6);
      for(const j of [0,.5,1]){
        const y=mist(0,hFim,j);
        bloco(F,pinho,x,y+.498,mist(r-.388,u.d,j),.189,1.24,.19);
      }
    }
    F.sai();
  }
}
function lote(cen,F,p){
  const r=p.r,h=cen.nivel-p.y,k=p.k;
  F.em(p.x,p.y,p.z,0,p.t);
  F.cor('373244').lofa([[h-1,r+1.74],[-.46,r+.09]],20);
  F.cor(k==='bosque'?'545461':cinza).lofa([[-.66,r],[-.47,r+.31],[0,r+.31]],20);
  if(k!=='bosque')arrimo(cen,F,p);
  if(k==='casario'){
    for(const d of D){F.em(d*3.42,0,d*.64,0,-.125*d);sobrado(F);F.sai();}
  }else if(k==='capela')sobrado(F,true);
  else if(k==='alojamento'||k==='armazem')entreposto(F,k);
  else if(k==='armeiro'||k==='sentinela')abrigo(F,k);
  else if(k==='horto'||k==='cisterna')quintal(F,k);
  else if(p.w){
    B.MARCOS.crepusculo(cen,F,p);
    if(p.reflexo)duplo(cen,F,p);
  }
  else if(k==='mercado')feira(F);
  else if(k==='bosque')mata(F,r);
  else B.MARCOS.x07(cen,F,p);
  F.sai();
}
function veio(F,i){
  // O núcleo incandescente e as duas faces de basalto compartilham
  // os mesmos vértices. Nas extremidades entram no cone de pedra.
  const faixa=[
    [35.24,0,.024],[33,.17,.45],[32.23,.63,.95],[30.84,.51,.61],
    [29.12,-.429,.407],[26.28,-1.72,.73],[25,-1.838,1.082],
    [23.916,-1.037,.81],[22.836,-1.55,.56],[19.94,.627,.417],
    [17.74,.88,.73],[16.72,1.546,.934],[13.24,2.185,.623],
    [12,2.028,1.411],[10.39,1.103,1.037],[8.84,1.425,.516],
    [5.636,.082,.89],[3.1,.26,1.347],[1.618,1.223,1.792],[-.42,2.901,2.14]
  ];
  let topo;
  for(const [j,[y,b,r]] of faixa.entries()){
    const a=y<=12?16+6*(12-y)/13:y<=25?11+(25-y)*5/13:y<=33?7+.5*(33-y):1+2*(36-y);
    const linha=[-3,-1.36,-1,-.51,.21,1,1.44,3.2].map((l,h)=>{
      const m=sin(j*2.01+i*3+h*.81),v=(i?-.81:1)*b;
      const z=v+l*r+(h===0||h===7?Math.sign(l)*(.611+.55*m):0);
      const x=h===0||h===7?-1.83:h===1||h===6?1.785+m*.71:.91+.085*m;
      return [a-.41421356*abs(z)+x-(j===0?1.58:0),y,z];
    });
    if(topo)for(let t=0;t<7;t++){
      const luz=t>=2&&t<=4;
      F.cor(['372f43','533746','a13d32','fc8332','d35939','543345','342f44'][t],0,
          luz?(t===3?.96:.523)*(.87+.21*sin(j*.83)):0);
      F.quad(topo[t],topo[t+1],linha[t+1],linha[t]);
    }
    topo=linha;
  }
}
function montanha(F,w,i){
  const S=F.S;
  for(let j=0;j<w+27;j+=S.entre(21,41)){
    const h=S.entre(21,61)*(.66+.34*sin(j*.04)**2),r=S.entre(19,32);
    F.em(-32,-1,j,0,S.entre(-.72,1.142));
    escarpa(F,r,h,S.um(['443955','403a50','4e475f']));
    F.em(r*.29,0,8);B.KITLOCAL.serra(F,r*.83,h*S.entre(.43,.91),'453e56');F.sai();
    F.sai();
  }
  if(i<2){
    F.em(-18,-.5,w*.57);
    F.cor('473849').lofa([[-1,22],[12,16],[25,11],[33,7],[36,1]],8,{meio:0});
    veio(F,i);
    F.sai();
  }
  for(let j=0;j<w;j+=S.entre(12,20)){
    const y=S.entre(.39,5.2);
    F.em(S.entre(1,6),y,j,0,S.entre(-.428,.371));
    F.cor('473c50').lofa([[-y-.93,9],[-.024,7.31]],8);
    if(S.n()>.56){
      for(const d of D){
        const h=S.entre(3.5,7.53);
        F.em(d*2.541,0,d*1.013);pau(F,pinho,[0,-.26,0],[.312,h,0],.296,5);
        moita(F,'534758',.32,h,0,1.799,2.832,5);F.sai();
      }
    }else{
      const h=S.entre(6.125,11.432),c=S.um(['554454','77616b']);
      bloco(F,c,0,h*.5-.204,0,6.02,h+.57,5.27);
      empena(F,6.084,5.34,h,3.457,S.um([ardosia,bordo]),c,xisto);
      for(const d of D){
        ogiva(F,noite,0,h+.26,d*2.663,1.389,2.016,.173);
        ogiva(F,'d6a281',0,h+.39,d*2.76,.693,1.553,.073,.427);
        bloco(F,xisto,0,h-.14,d*2.64,6.173,.273,.164);
      }
      for(const v of D)for(const t of D){
        F.em(0,0,0,0,PI*(t===1?.5:1.5));
        ogiva(F,lume,v*1.287,h-2.846,3.025,.914,1.847,.079,.794);F.sai();
      }
    }
    F.sai();
  }
}

// Patamares de serviço. A abertura é voltada para a rua que abastece cada setor.
function armas(F,x,z,c){
  F.em(x,0,z);
  for(const i of D)bloco(F,pinho,1.86*i,1.33,0,.19,2.72,.178);
  for(const y of [.42,2.31])bloco(F,pinho,0,y,0,4.143,.24,.223);
  for(let j=-2;j<=2;j++){
    const x=j*.722;
    pau(F,'995e46',[x,-.106,.251],[x,3.49,.251],.071,6);
    F.em(x,3.391,.251).cor(prata,.54).lofa([[0,.086],[.296,.19],[.771,.018]],5).sai();
    if(j%2)continue;
    F.em(x,1.619,.436);
    F.cor(ouro,.42).chapa([[-.58,.61],[0,.776],[.58,.61],[.524,-.19],[0,-.8],[-.524,-.19]],.143);
    F.em(0,0,.094).cor(c).chapa([[-.49,.54],[0,.682],[.49,.54],[.458,-.133],[0,-.663],[-.458,-.133]],.066);
    ogiva(F,prata,0,-.179,.08,.34,.682,.046,.474);
    F.sai().sai();
  }
  F.sai();
}
function abrigo(F,k){
  const ronda=k==='sentinela';
  for(const d of D)for(const v of D){
    const x=3.923*d,z=v*1.856-1;
    bloco(F,cinza,x,.34,z,.912,.969,.975);
    bloco(F,pinho,x,2.521,z,.416,4.312,.475);
    pau(F,pinho,[x,3.233,z],[x-d*1.199,4.673,z],.258,4);
  }
  bloco(F,pinho,0,4.553,-1,8.77,.336,4.218);
  empena(F,8.64,4.36,4.715,1.63,ronda?bordo:noite,ardosia,ouro);
  bloco(F,'544451',0,2.167,-2.79,7.97,4.562,.226);
  if(ronda){
    for(const d of D){
      F.em(d*2.498,0,-1.031);candeeiro(F,2.74);F.sai();
      bloco(F,'5a3431',d*2.669,.416,.317,1.782,.836,.627);
    }
    bloco(F,'6c4135',0,.682,0,3.28,1.457,1.031);
    bloco(F,'ac7153',0,1.372,0,3.57,.176,1.32);
    for(let j=0;j<3;j++)bloco(F,'eacf94',-1.07+.831*j,1.477,.109,.758,.052,.642);
    // Duas faixas em cauda de andorinha, visíveis à distância na ronda.
    F.em(.038,3.314,-2.61);
    F.cor(bordo).chapa([[-1,1],[1,1],[1,-1.512],[0,-.826],[-1,-1.512]],.081);
    F.em(0,0,.077);ogiva(F,ouro,0,-.63,0,.886,1.339,.072,.36);F.sai().sai();
  }else{
    armas(F,-.89,-.463,bordo);
    F.em(2.069,0,.411);candeeiro(F,2.763);F.sai();
    for(const d of D){
      bloco(F,pinho,-3.66,.447,1.876+.512*d,1.284,.97,.96);
      bloco(F,xisto,-3.66,1.076,1.876+.512*d,1.109,.283,.75);
    }
  }
}
function entreposto(F,k){
  const militar=k==='alojamento',h=militar?8.124:5.39;
  F.em(0,0,-1.28);
  bloco(F,militar?'685567':'5f515c',0,h*.5-.05,0,10.519,h+.25,4.885);
  empena(F,10.733,5.128,h,2.934,militar?'552536':ardosia,xisto,noite);
  for(const y of [.34,h-.169])bloco(F,cinza,0,y,0,10.978,.412,5.112);
  for(const d of D){
    for(const x of [2.36,5.13])bloco(F,'48353e',x*d,h*.5,2.472,.271,h,.269);
    F.em(d*5.23,0,0,0,d*PI*.5);
    ventana(F,0,h-3,0);F.sai();
    ventana(F,d*3.51,1.031,2.464);
    if(militar)for(const x of [1.033,3.568])ventana(F,d*x,4.77,2.464);
  }
  // O lado de trás dá para o mercado ou para o adro do sino.
  F.em(0,0,0,0,PI);
  ogiva(F,noite,0,h+.267,2.567,1.451,1.939,.286);
  ogiva(F,'de9062',0,h+.4,2.716,.838,1.492,.148,.458);
  for(const v of D){
    bloco(F,xisto,v*4.682,h*.502,2.449,.385,h-.525,.396);
    janela(F,v*2.29,h-3.153,2.464,.931,1.933,v>0||militar);
    if(militar)janela(F,v*2.29,1.108,2.464,.716,1.728,false);
    else pau(F,'423441',[4.64*v,.81,2.477],[3.102*v,3.925,2.477],.14,5);
  }
  bloco(F,'463340',0,h-3.451,2.476,9.363,.227,.219);
  F.sai();
  function ventana(F,x,y,z){janela(F,x,y,z,.97,1.956,true);}
  ogiva(F,noite,0,-.099,2.564,3.36,3.761,.326);
  for(const d of D)bloco(F,pinho,.737*d,1.208,2.743,1.366,2.499,.114);
  bloco(F,'d2b78d',0,.066,2.911,3.133,.136,.481);
  if(militar){
    bloco(F,'624148',0,4.519,3.154,10.469,.248,1.671);
    for(const x of [-4.826,-1.98,1.98,4.826])bloco(F,pinho,x,2.946,3.751,.281,6.116,.281);
    for(const y of [5.425,5.715])pau(F,'a57058',[-5.186,y,3.751],[5.186,y,3.751],.079);
    for(let j=-9;j<=9;j++)bloco(F,pinho,j*.489,5.113,3.764,.115,1.206,.12);
  }else{
    for(const d of D)for(let j=0;j<(d>0?3:1);j++)bloco(F,j===2?'855044':'ad704a',d*(3.24+.034*j),.544+j*1.031,4.041,1.936,1.021,1.442);
    bloco(F,ardosia,0,3.841,3.279,5.267,.295,1.909);
    for(const d of D)pau(F,pinho,[2.46*d,2.496,2.497],[2.46*d,3.74,4.081],.132);
  }
  F.sai();
}
function quintal(F,k){
  if(k==='cisterna'){
    F.cor(xisto).lofa([[-.13,3],[.45,3],[2,2.58],[2.332,2.792],[2.518,2.792],[2.518,2.386],[1.909,2.07]],15,{t1:0});
    F.cor('41768d',.1,.49).lofa([[1.843,2.282],[2.151,2.394]],15);
    for(const d of D)bloco(F,pinho,2.95*d,2.16,0,.373,4.459,.487);
    bloco(F,pinho,0,4.405,0,6.647,.45,.56);
    pau(F,'d5a654',[0,4.405,.334],[0,2.376,.334],.083);
    F.em(0,1.907,.334);F.cor(pinho).lofa([[0,.485],[.628,.646]],8);F.sai();
  }else for(const d of D){
    F.em(2.416*d,0,0);
    bloco(F,xisto,0,.416,0,2.662,1.021,7.82);
    bloco(F,'715160',0,.898,0,2.863,.297,7.906);
    for(let i=0;i<6;i++){
      moita(F,i%3?'5f585f':'56665a',0,1.46,-2.948+1.146*i,.866,.834);
      const z=-2.948+1.146*i;
      for(let j=0;j<3;j++){
        const x=.581*sin(j*1.671),u=z+.434*cos(j*1.588);
        pau(F,'617c64',[0,1.35,z],[x,2.026,u],.038,4);
        F.em(x,2.04,u).cor(j%2?'d1a0b7':'9e78ad',0,.32).bola(.148,.172,.143,5,3).sai();
      }
    }
    F.sai();
  }
}
function escarpa(F,r,h,c){
  const incl=F.S.entre(-.59,.32)*r,largo=r*F.S.entre(.17,.43);
  F.cor(c).lofa([[-1,r*1.35],[h*.349,r*.874],[h*.697,r*.62,r*.707,incl*.76],
    [h*.86,largo*1.29,largo*1.293,incl],[h,largo*.49,largo*.79,incl+largo*.43]],8);
  for(const d of D){
    const x=d*r*.604;
    F.em(x,0,-r*.281*d).cor('524255').lofa([[-.34,r*.829],[h*.37,r*.528,r*.666,-x*.168],
      [h*F.S.entre(.48,.93),r*.12,r*.18,-x*.33]],7).sai();
  }
}
function duplo(cen,F,p){
  // Dois reflexos suaves na pequena superfície do espelho.
  const A=new Forma(76);
  A.em(...p.reflexo);
  A.cor('ffffff').bola(.243,.239,.012,9,5);
  A.em(0,0,0,0,0,.379).cor('ffdec6').chapa([[0,-.66],[.109,-.1],[.435,0],[.097,.073],[0,.66],[-.09,.086],[-.435,0],[-.097,-.073]],.018).sai();
  A.sai();
  const luz=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:0});
  const m=new T.Mesh(A.geo(),luz);
  m.applyMatrix4(F.M);cen.g.add(m);
  cen.reflexo={m,periodo:7.36,p};
  cen.movimentos.push(t=>{
    const u=t%7.36,v=min(abs(u-1.141),abs(u-2.399));
    luz.opacity=.931*max(0,cos(min(1,v/.542)*PI/2))**2;
    m.visible=luz.opacity>.004;
  });
}


// As gralhas cinzentas da Rampa são mansas. Os corvos deixam o
// parapeito de Alto-Velmourn quando começa o confronto, uma única vez.
function ave(F,corvo=false){
  const pluma=corvo?'181826':'66738c',peito=corvo?'30263b':'c2c4cc';
  for(const d of D){
    const q=d*.085;
    pau(F,ferro,[q,.207,0],[q,.024,-.034],.026,5);
    for(const s of D)pau(F,'5f473a',[q,.017,-.064],[q+s*.052,.013,.083],.018,5);
  }
  F.em(0,.331,-.058,-.442).cor(peito).bola(.187,.19,.31,8,5).sai();
  F.em(0,.365,-.121,-.321).cor(pluma).bola(.183,.181,.297,8,5).sai();
  F.em(0,.557,.164,-.18).cor(pluma).bola(.165,.174,.182,8,5).sai();
  F.em(0,.576,.24,1.704).cor(corvo?'19151d':'352c3e').lofa([[0,.072],[.122,.077],[corvo?.311:.245,.008]],6).sai();
  for(const d of D){
    F.em(.138*d,.593,.223).cor('151322').bola(.031,.039,.039,6,4).sai();
    F.em(.157*d,.607,.231).cor(corvo?'ddb681':'f7eab2',0,.86).bola(.017,.018,.018,5,4).sai();
    F.em(.157*d,.357,-.124,1.401).cor(corvo?'322c44':'49506d').bola(.067,.271,.111,7,4).sai();
    if(!corvo)F.em(.202*d,.378,-.097,1.39).cor('9ebad4').bola(.037,.161,.056,6,4).sai();
    F.em(.058*d,.236,-.449,-.231,-.151*d);
    bloco(F,pluma,0,0,0,.13,.052,.474);
    F.sai();
  }
}
function plumas(side){
  // A rotação parte do ombro. O avesso acompanha o volume das penas.
  const F=new Forma(750);
  F.em(0,0,0,PI*.5);
  F.cor('25233a').chapa([[0,.12],[.364,.227],[.689,.189],[.895,.105],[.871,-.089],[.568,-.206],[0,-.261]],.046);
  for(let i=0;i<5;i++){
    const y=.19-i*.081,l=1.325-.038*i*i;
    F.cor(i%2?'201d2c':'302d46').chapa([[.532,y-.081],[.59,y+.036],[l,y-.049],[l-.112,y-.086],[.56,y-.122]],.027+i*.004);
  }
  F.sai();
  return F.geo();
}
function corvos(cen,c,s,d){
  const f=new Forma(493);
  ave(f,true);
  const corpo=new T.Mesh(f.geo(),cen.materialFundo);
  cen.g.add(corpo);
  const asas=D.map(b=>{
    const asa=new T.Mesh(plumas(b),cen.materialFundo);
    asa.position.set(.11*b,.418,.041);asa.scale.x=b;
    corpo.add(asa);return asa;
  });
  const [x,z]=centro(c,s.u,s.l),y=cota(c,s.u)+1.148;
  const t=yaw(c)+d*PI*.5;
  const p={x,y,z,corpo,asas,t,id:c.a,tempo:null};
  cen.corvos.push(p);
  corpo.position.set(x,y,z);corpo.scale.setScalar(1.36);
  corpo.rotation.y=t+1.162*d;
  asas.forEach(v=>v.visible=false);
  cen.movimentos.push(h=>{
    if(p.tempo===null&&cen.P.salas[p.id].estado==='luta')p.tempo=h+(d>0?.032:.283);
    if(p.tempo===null||h<p.tempo)return;
    const a=h-p.tempo,u=min(1,a/.294),b=a*a/(.564+a),k=a*16.36+s.u;
    corpo.visible=a<6.61;
    if(!corpo.visible)return;
    const l=4.6*b;
    corpo.position.set(x+sin(t)*l,y+8.771*a-.12*sin(k)*u,z+cos(t)*l);
    corpo.rotation.set(-.496*u+.071*sin(k)*u,t+1.162*d*(1-u),0,'YXZ');
    for(const [i,asa] of asas.entries()){
      asa.visible=true;
      asa.scale.x=D[i]*(.141+.859*u);asa.scale.z=.534+.466*u;
      asa.rotation.z=D[i]*(.295+.927*sin(k));
    }
  });
}
function poleiro(cen,c,F,t,l,i,n,d,a){
  if(c.a!==0&&c.a!==1)return;
  if(a===0&&!c.a&&(i===0&&d<0||i===2&&d>0||i===n&&d<0)){
    F.em(0,1.041,0,0,d*.817,0,1.216);
    ave(F);F.sai();
    cen.gralhas.push({x:centro(c,t,l)[0],y:cota(c,t)+1.041,z:centro(c,t,l)[1]});
  }
  if(a===2&&(i===0&&d<0||i===2&&d>0)){
    bloco(F,'88677d',0,1.087,0,.852,.124,.743);
    corvos(cen,c,{u:t,l},d);
  }
}


function passagem(F,r,a){
  const c=[lume,'ff8158','ceabff'][a];
  for(const d of D){
    F.em(r*d,0,0);
    F.cor(xisto).lofa([[-.23,.93],[.74,.92],[1.03,.66],[4.14,.66],[4.31,.91],[4.68,.92]],8);
    F.cor(a===2?bordo:noite).lofa([[4.56,1.024],[6.93,.063]],8);
    for(const m of D)ogiva(F,c,0,1.26,m*.61,.36,2.65,.16,1.62);
    F.sai();
    pau(F,cinza,[r*d,4.51,0],[0,6.34,0],.42,6);
    pau(F,ouro,[r*d,4.11,.18],[0,5.94,.18],.103,5);
  }
  F.em(0,5.97,.03,0,0,PI/4);
  bloco(F,noite,0,0,0,1.47,1.47,1.09);
  bloco(F,c,0,0,0,.94,.94,1.16,1.37);F.sai();
}
function via(cen,c){
  const a=cen.P.andar,v=estrada(cen,c,['887982','886868','646174'][a],[5,4,8][a],xisto,cinza,noite),{F,pt,w,r}=v;
  for(const d of D){
    tramos(c,v,d,(F,t,b,l,i,n)=>{
      const h=cota(c,t)-cen.nivel+.62;
      bloco(F,xisto,0,-h/2+.39,0,.89,h+1.02,1.02);
      bloco(F,cinza,0,.93,0,.98,.22,1.1);
      if(a===0&&i%2===1||a===2&&i%3===1){
        F.em(0,1,0);candeeiro(F,a?1.34:2.04,a?'dfbbff':lume);F.sai();
      }
      if(a===1&&i%3===1){
        F.em(0,1.04,0);
        F.cor(ferro).lofa([[-.23,.21],[.29,.26],[.76,.52],[.87,.57]],8);
        F.cor('ff662f',0,1.56).lofa([[.84,.47],[.96,.43]],8);
        for(let j=0;j<5;j++){
          const b=j*TAU/5;
          pau(F,ouro,[.22*sin(b),.32,.22*cos(b)],[.6*sin(b),1.22,.6*cos(b)],.076);
          F.em(.31*sin(b),.94,.31*cos(b));
          F.cor('ffaf38',0,1.58).lofa([[-.05,.14],[.19,.17],[.45+.16*sin(b),.02]],5);F.sai();
        }
        F.sai();
      }
      poleiro(cen,c,F,t,l,i,n,d,a);
      if(i===n)return;
      const e=b-t,z=cota(c,b)-cota(c,t);
      if(a===1){
        for(const y of [.17,1.04])pau(F,pinho,[0,y,0],[0,z+y,e],.162,4);
        for(const u of D)pau(F,ferro,[u*.07,.56+u*.38,0],[u*.07,z+.56-u*.38,e],.091);
      }else{
        // Os extremos entram de lado nos pilares, abaixo da face livre do capitel.
        const recuo=min(.36,e*.25),dy=z*recuo/e;
        pau(F,cinza,[0,.81+dy,recuo],[0,z+.81-dy,e-recuo],.205,4);
        for(let j=1;j<4;j++)bloco(F,a?prata:xisto,0,.34+z*j/4,e*j/4,a?.126:.29,1.01,.26);
      }
      const g=l-d*.56,m=a===2?'b3a7cb':sal;
      cen.fitas.cor(m).quad(pt(t+.21,g-.09,.049),pt(b-.21,g-.09,.049),pt(b-.21,g+.09,.049),pt(t+.21,g+.09,.049));
      cen.fitas.cor(ouro).quad(pt(t,g+.19,.047),pt(t-.24,g,.047),pt(t,g-.19,.047),pt(t+.24,g,.047));
    },a===1?3.77:4.67);
  }
  for(const o of [c.pa,c.pb]){
    F.em(o.x,o.y,o.z,0,r);
    if(o.selo||o===c.pb&&!c.a&&!a)passagem(F,o.meia+.46,a);
    else for(const d of D){F.em(d*(o.meia+.42),0,0);candeeiro(F,2.19,a===2?'d2b7ff':lume);F.sai();}
    F.sai();
  }
}
function muro(cen,F,s,a){
  const base=cen.nivel-s.y;
  talude(cen,F,s,[[noite,base-2,-.73,1.14,1],[cinza,-.81,-.53,1.02,1.04],[xisto,-.54,0,1.04,1]]);
  balaustrada(cen,s,F,(F,w,e)=>{
    bloco(F,xisto,0,.19,.14,w,.62,.54);
    const n=ceil(w/5);
    for(let i=0;i<n;i++){
      const l=w/n,x=(i+.5)*l-w/2;
      bloco(F,cinza,x,.53,.15,l-.05,.17,.69);
      if(l<1.19)continue;
      const h=a===1?.98:1.22;
      bloco(F,xisto,x,h/2,.14,.79,h,.8);
      bloco(F,cinza,x,h,.14,.99,.18,1.08);
      if(s.id>0&&(e.i+i)%6===0&&l>2.4){
        F.em(x,h+.05,.14);candeeiro(F,.95,a===2?'dec2ff':lume);F.sai();
      }else if(a===2&&(e.i+i)%4===1){
        F.em(x,h+.05,.14).cor('6e2847').lofa([[0,.418],[.363,.39],[.925,.04]],6).sai();
      }
    }
  });
}
function poco(cen,s){
  const M=cen.fitas,pt=(a,r)=>{const x=s.cx+sin(a)*r,z=s.cz+cos(a)*r;return [x,cen.P.altura(x,z)+.036,z];};
  for(let j=0;j<96;j++){
    const t=j*TAU/96,q=(j+1)*TAU/96;
    for(const [r,k,c] of [[2.27,.17,prata],[2.54,.51,noite],[6.32,.11,ouro],[6.53,.33,bordo],[7.43,.16,prata]]){
      M.cor(c).quad(pt(t,r),pt(t,r+k),pt(q,r+k),pt(q,r));
    }
    if(j%6===0)M.cor(prata).quad(pt(t,5.08),pt(t-.061,5.81),pt(t,6.29),pt(t+.061,5.81));
  }
}

// A guarda mede o turno com sinos. Baixios de trabalho, bancos de sal
// e armações marcadas pela Vigília servem ao setor da carga, na margem.
function trabalho(cen,s,F){
  if(s.tipo==='arena')return;
  const a=cen.P.andar,k=s.oficio;
  let local,valor=-100;
  cen.arestas(s,1.37,e=>{
    const {yaw:t}=e;
    for(const [ini,fim] of e.tr){
      if(fim-ini<5.66)continue;
      for(const u of [(ini+fim)/2,ini+2.837,fim-2.837]){
        const x=e.cx+cos(t)*u+sin(t)*1.75,z=e.cz-sin(t)*u+cos(t)*1.75;
        const ang=atan2(x-s.cx,z-s.cz);
        const score=cos(ang-s.bancada);
        if(score<.087||score<=valor)continue;
        if(cen.P.corr.some(c=>geo.sd(c.f,x,z)<3.03))continue;
        if(cen.lotes.some(p=>hypot(p.x-x,p.z-z)<p.r+3.59||p.rota&&hypot(p.rota.x-x,p.rota.z-z)<5.52))continue;
        if(s.saida&&hypot(s.saida.x-x,s.saida.z-z)<7.917)continue;
        valor=score;local={x,z,t,ang};
      }
    }
  });
  if(!local)return;
  const {x,z,t}=local,alto=s.y-cen.nivel;
  cen.postos.push({x,y:s.y,z,t,sala:s.id,k});
  F.em(x,s.y,z,0,t+PI);
  bloco(F,ardosia,0,-alto*.5+.027,0,5.619,alto+.182,3.53);
  bloco(F,cinza,0,.211,0,5.721,.233,3.541);
  F.em(0,.323,0);
  const ronda=s.tipo==='guarnicao',oficina=k==='armeiro'||k==='carvao';
  if(ronda||oficina){
    for(const d of D){
      bloco(F,pinho,d*2.215,1.771,-.431,.182,3.633,.214);
      pau(F,ouro,[d*2.215,2.697,-.433],[d*1.549,3.477,-.433],.068);
    }
    bloco(F,pinho,0,3.547,-.434,4.924,.171,.23);
    if(oficina){
      // Colmeia de aços curtos sinaliza a reserva da forja.
      for(const d of D)bloco(F,ferro,d*1.153,.638,0,.238,1.289,1.32);
      for(let i=0;i<3;i++){
        bloco(F,pinho,0,.436+i*.486,0,3.716,.123,1.04);
        for(let j=0;j<3;j++)bloco(F,i===2?'9493a6':'847c91',-.137+.15*j,.609+i*.486,-.326+j*.317,2.914,.22,.289);
      }
      for(const d of D)ogiva(F,ouro,d*1.437,2.1,-.214,.453,1.474,.161,.246);
      F.em(0,2.496,-.256,0,0,PI/4);bloco(F,bordo,0,0,0,1.33,1.33,.168);
      bloco(F,prata,0,0,.114,.671,.671,.186,.421);F.sai();
    }else{
      F.em(-.141,0,.471,0,0,0,.787);armas(F,0,0,bordo);F.sai();
      F.cor('742541').chapa([[-1.564,3.544],[1.564,3.544],[1.564,.718],[0,.193],[-1.564,.718]],.041);
      for(const d of D){
        pau(F,pinho,[d,-.116,-.399],[d,3.583,-.399],.072);
        bloco(F,ouro,1.483*d,1.946,.036,.065,2.497,.045);
      }
      ogiva(F,ouro,0,1.68,.067,.731,1.557,.065,.284);
      for(const d of D)F.em(d*1.541,3.495,-.239,0,0,0,.641).cor(ouro).lofa([[-.08,.204],[.208,.21],[.79,.024]],6).sai();
    }
  }else if(k==='horto'||k==='cisterna'){
    bloco(F,xisto,0,.43,-.247,4.816,.966,1.984);
    for(let j=0;j<5;j++)moita(F,j%2?'58645b':'76465c',j*.884-1.785,1.098,-.334,.659,.621,6);
  }else{
    const tampo=k==='deposito'||k==='pouso';
    for(const d of D){
      bloco(F,pinho,d*1.65,.66,-.027,.382,1.358,1.329);
      pau(F,pinho,[d*1.65,.191,-.028],[d*.91,1.173,-.021],.139,4);
    }
    bloco(F,'935948',0,1.266,-.047,4.53,.219,1.644);
    if(tampo)for(let j=0;j<3;j++){
      bloco(F,j%2?'885049':'c09a75',1.196*(j-1),1.792,0,1.097,.856,.936);
      for(const d of D)bloco(F,ferro,1.196*(j-1)+d*.298,1.792,0,.068,.888,.971);
    }
    else{
      for(let i=0;i<3;i++)bloco(F,sal,-1.151+.431*i,1.407,.116,.394,.067,.758);
      F.em(1.294,1.379,-.179);
      F.cor('906646').lofa([[-.021,.419],[.426,.477],[.637,.236]],8);
      F.cor(lume,0,.72).lofa([[.623,.247],[.717,.224]],8);F.sai();
    }
  }
  F.sai().sai();
}
function votivo(F,p,i,a){
  const r=p.t==='lago'?p.r:.77,j=p.indice??i;
  if(p.t==='lago'){
    F.cor('50434b').lofa([[-.164,r],[.99,r],[1.12,r*.84]],9);
    F.cor('926a54').lofa([[1.112,r*.852],[1.232,r*.936]],9);
    for(let i=0;i<5;i++){
      const t=i*TAU/5;
      F.em(.572*r*sin(t),1.354,.572*r*cos(t),0,t);
      F.cor(j%2?'624456':'55615c').bola(.389,.491,.38,7,4);F.sai();
    }
  }else if(a===1&&p.setor==='oficina'&&j%3===0){
    bloco(F,pinho,0,.31,0,1.39,.86,1.11);
    bloco(F,ferro,0,.78,0,1.12,.16,.81);
    bloco(F,xisto,0,.98,0,.78,.43,.56);
    bloco(F,ferro,0,1.23,0,1.39,.26,.68);
    F.em(.64,1.19,0,0,0,-PI/2).cor(ferro).lofa([[0,.19],[.59,.02]],6).sai();
  }else if(a===2&&p.setor==='defesa'){
    F.cor(xisto).lofa([[-.15,.69],[.46,.69],[.69,.49],[1.32,.45],[1.557,.562],[1.733,.03]],6);
    F.em(0,.856,.448,0,0,PI/4);bloco(F,prata,0,0,0,.38,.38,.19,.37);F.sai();
  }else if(a===0&&j%4===0){
    F.cor(xisto).lofa([[-.17,r],[.23,r],[.38,r*.71],[.67,r*.71],[.86,r]],9);
    aro(F,ouro,0,.84,0,r,.069,9);
    F.cor('fcebc1').lofa([[.84,r*.91],[1.079,r*.56],[1.17,.074]],7);
  }else{
    const altura=j%3===0?.917:.716;
    bloco(F,a===2?'573849':pinho,0,altura*.5-.048,0,1.262,altura+.124,.91);
    bloco(F,'a66d58',0,altura+.079,0,1.307,.112,.98);
    for(const d of D)bloco(F,ferro,d*.435,altura*.5,0,.097,altura+.339,1.01);
    if(a===1)for(let i=0;i<3;i++)bloco(F,j%2?'998ea7':'6d626f',0,altura+.24,-.251+.25*i,.715,.228,.212);
    else lacre(F,altura);
  }
}
function lacre(F,h){
  F.em(0,h*.5,.478,0,0,PI/4);
  bloco(F,bordo,0,0,0,.359,.359,.11);
  bloco(F,ouro,0,0,.067,.159,.159,.084);F.sai();
}

const climas=[
  ['28223b','756182','f4ada0','7d7383','ffcca0','d2c4fb','a27672',2.58,1.56,.011],
  ['243651','704856','ff9255','926c66','ffbc86','bac7ff','916561',2.57,1.44,.011],
  ['130f30','493466','bc6c9d','695783','c9b6ff','b9b1fa','68597b',2.26,1.67,.0098]
];
B.CENARIOS.x07=class Velmourn extends B.CENARIOS.x07{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    const a=P.andar,c=P.corr[0],[topo,meio,baixo,nev,luz,ceu,chao,fl,exp,den]=climas[a];
    this.nivel=min(...P.salas.map(s=>s.y))-7.5;this.lotes=P.vila.lotes;
    this.corvos=[];this.gralhas=[];this.postos=[];this.fitas=new Forma(230);this.k.dentro=false;
    Object.assign(this.tema,{topo,meio,baixo,nev,luz,ceu,chao,fl,den,meioL:meio,baixoL:baixo,
      denL:den*.87,bruma:.013,brumaL:.011,dir:[-c.dz*.68+c.dx*.13,.89,c.dx*.68+c.dz*.13],
      lua:[c.dx+c.dz*(a===1?.207:.36),.33,c.dz-c.dx*(a===1?.207:.36)],est:a===2?.83:.13,corLua:luz,tamLua:.081,sol:false,grade:{exp,sat:1.11}});
  }
  sala({s,K,F,piso}){
    const antes=piso.onBeforeCompile;
    piso.customProgramCacheKey=()=>'x07-pedra-lavada';
    piso.onBeforeCompile=function(s){
      antes.call(this,s);
      s.fragmentShader=s.fragmentShader.replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.384);float metalnessFactor=k==9?');
    };
    const a=this.P.andar;
    esplanada(this,s,K,['887982','8b6c67','6b657d'][a],[8,5,4][a],cinza,a?xisto:cinza,8);
    muro(this,F,s,a);trabalho(this,s,F);
    objetos(this,s,F,(F,h)=>candeeiro(F,h,a===2?'e6c4ff':lume),(F,p,i)=>votivo(F,p,i,a),(F,r)=>passagem(F,r,a));
    if(a===2&&s.tipo==='arena')poco(this,s);
  }
  ponte(c){via(this,c);}
  fundo(){
    this.mar.visible=false;
    const F=new Forma(this.P.semente+172);
    B.KITLOCAL.encosta(this,F,['3b3646','454153','56555b'],3.041);
    for(const p of this.lotes)lote(this,F,p);
    horizonte(this,F,'494051',27,montanha);
    ancora(this,F);trama(this,this.fitas);this.fitas=null;
  }
};
})(window.BT,window.THREE);


// Distribuição dos setores de serviço sobre a planta gerada, a partir de Lunaris.
// A posição de cada volume firme e sua área de colisão pertencem à mesma planta.
(function(B){
'use strict';
const {geo,lim}=B,{centro,cota,yaw}=B.KITLOCAL;
const {hypot,sin,cos,atan2,min,max,floor,ceil,abs,PI}=Math,D=[-1,1],TAU=2*PI;
const metros=(u,v)=>hypot(u.x-v.x,u.z-v.z);
const sobre=(s,t,d)=>[s.cx+sin(t)*d,s.cz+cos(t)*d];

function lotear(P,ter){
  const {por}=ter;
  function sinal(s,v,k,w,d,t0,l0,altura){
    const r=hypot(w,d)/2+.08;
    for(const dir of D){
      for(const dt of [0,2.6,-3,5,-6,8,-9,12,-12]){
        for(const lado of [0,1.7,3.46,6.2,9.55,12.7,17,22.67,27.4]){
          const [x,z]=centro(v,t0+dt,(l0-lado)*-dir);
          const go=atan2(s.cx-x-v.dx*8,s.cz-z-v.dz*8);
          const p=por(k,r,x,z,s.y+altura,go,.42);
          if(p){Object.assign(p,{id:s.id,w,d});return p;}
        }
      }
    }
  }
  function setor(s,k,r,t,y,l=0){
    const Ponto=(t,d)=>{
      let b=1e3;
      for(const v of s.f.pl){
        const proj=sin(t)*v.nx+cos(t)*v.nz;
        if(proj>.001)b=min(b,(v.d-v.nx*s.cx-v.nz*s.cz)/proj);
      }
      const [x,z]=sobre(s,t,b+r+2.49+l+d);
      const p=por(k,r,x,z,y,t+PI);
      if(p)p.id=s.id;
      return p;
    };
    for(const d of [0,2.4,5.2])for(const o of [0,.21,-.21,.48,-.48,.792,-.792])
      if(Ponto(t+o,d))return;
  }

  return {sinal,setor};
}
// Projeção da testada na borda mais próxima. As escadas de serviço
// chegam ao muro ou à via de manutenção na lateral de uma galeria.
function ligacao(P,p){
  let m=1e4,rota;
  const alvo=(x,z,y,sala,ponte)=>{
    const a=hypot(x-p.x,z-p.z);
    if(a>=m)return;
    m=a;rota={x,z,y,t:atan2(x-p.x,z-p.z),d:a,sala,ponte};
  };
  for(const s of P.salas){
    const q=s.f.pts;
    for(let j=0;j<q.length;j++){
      const [x,z]=q[j],[b,d]=q[(j+1)%q.length],u=b-x,l=d-z;
      const t=lim(((p.x-x)*u+(p.z-z)*l)/(u*u+l*l),0,1);
      alvo(x+u*t,z+l*t,s.y,s.id,-1);
    }
  }
  for(const [j,c] of P.corr.entries()){
    const t=lim((p.x-c.ax)*c.dx+(p.z-c.az)*c.dz,c.sa,c.sb);
    const s=(p.x-c.ax)*c.dz-(p.z-c.az)*c.dx;
    const [x,z]=centro(c,t,Math.sign(s)*(c.meia+.24));
    alvo(x,z,cota(c,t),-1,j);
  }
  return rota;
}

// A mesma quantidade de jarros, barris, suportes e luzes recebe posições
// funcionais. Cada carga reserva uma aproximação para o primeiro golpe.
function agrupar(P,vila,oficios){
  const a=P.andar;
  P.vila=vila;
  for(const s of P.salas){
    const obra=oficios[s.id];
    const zona=vila.lotes.find(q=>q.id===s.id&&q.k===obra);
    const t0=yaw(P.corr.find(b=>b.b===s.id)||P.corr[0]);
    const ang=zona&&!zona.w?atan2(zona.x-s.cx,zona.z-s.cz):
      t0+([1.596,-.918,-.811,2.086,1.274,-1.62,1.749][s.id]),pos=[];
    s.oficio=obra;s.bancada=ang;
    const portas=P.corr.filter(c=>c.a===s.id||c.b===s.id).map(c=>{
      const dir=c.a===s.id?1:-1;
      return {t:yaw(c)+(dir<0?PI:0),dx:c.dx*dir,dz:c.dz*dir,w:c.meia};
    });
    const nicho=vila.pista;
    const marco=nicho&&s.id===nicho.id?atan2(nicho.x-s.cx,nicho.z-s.cz):null;
    const opcoes=(p,r,t,g,vivo)=>{
      const u=sin(t),v=cos(t);
      let d=1e4;
      for(const f of s.f.pl){
        const k=f.nx*u+f.nz*v;
        if(k>.001)d=min(d,(f.d-s.cx*f.nx-s.cz*f.nz-r-g)/k);
      }
      if(d<max(3.19,s.R*.42))return;
      const x=s.cx+d*u,z=s.cz+d*v;
      if(portas.some(c=>((u*c.dx+v*c.dz>0)||!s.id)&&d*abs(u*c.dz-v*c.dx)<c.w+r+.66))return;
      const q={x,z,r,t};
      if(metros(q,P.inicio)<r+1.52||s.id&&s.aoi&&metros(q,s.aoi)<r+2.02)return;
      if(s.bocas.some(b=>metros(b,q)<r+.711)||s.plat.some(o=>geo.sd(o.f,x,z)<r+o.rampa+.126))return;
      if(marco!==null&&cos(t-marco)>0&&abs(sin(t-marco)*d)<r+2.67)return;
      if(!s.id&&marco!==null&&p.luz){
        // Uma baliza no eixo visual da luneta ou espelho ofuscaria o instrumento.
        const X=s.cx-12.24*sin(t0),Z=s.cz-12.24*cos(t0);
        const janela=atan2(nicho.x-X,nicho.z-Z);
        if(abs((x-X)*cos(janela)-(z-Z)*sin(janela))<2.98+r)return;
      }
      if(s.id===0&&d*cos(t-t0)<-1.57&&d*abs(sin(t-t0))<3.6+r)return;
      if(vivo)q.passo={x:x-1.32*u,z:z-1.32*v};
      if(pos.some(b=>metros(q,b)<r+b.r+.163||q.passo&&metros(b,q.passo)<b.r+.51||b.passo&&metros(q,b.passo)<r+.51||
         p.luz&&b.luz&&metros(q,b)<3.76))return;
      q.luz=!!p.luz;
      return q;
    };
    const assentar=(p,r,t,grupo,afasto=.72)=>{
      const vivo=p.vivo,escala=vivo?.545:p.t==='arvore'?.5:r;
      let q;
      for(const g of (vivo?[afasto,.37,1.813,3.21]:[.34,.769,1.81,3.38,4.5])){
        for(let i=0;i<144;i++){
          const a=t+(i%2?1:-1)*ceil(i/2)*TAU/144;
          q=opcoes(p,escala,a,g,vivo);if(q)break;
        }
        if(q)break;
      }
      // Alguns viveiros só cabem entre duas amostras da primeira busca.
      // Tente um passo mais fino antes de voltar ao canteiro da planta.
      if(!q&&p.t==='lago'){
        for(let g=1.31;!q&&g<5;g+=.125){
          for(let i=0;!q&&i<720;i++)q=opcoes(p,escala,t+i*TAU/720,g,vivo);
        }
        if(!q)q={x:p.x,z:p.z,r:escala,t:atan2(p.x-s.cx,p.z-s.cz)};
      }
      if(!q)throw Error('Sem posição de carga em '+P.semente+'/'+P.andar+'/'+s.id);
      const {x,z}=q;
      if(p.luz){
        const l=P.luzes.find(o=>o.sala===s.id&&o.x===p.x&&o.z===p.z);
        if(l)Object.assign(l,{x,z,y:s.y+p.luzY});
      }
      Object.assign(p,{x,z,y:s.y,setor:grupo,eixo:q.t+PI});
      if(!vivo)p.rot=p.eixo;
      pos.push(q);
      const o=P.obstaculo(x,z,r,{t:vivo?'quebra':p.t||'aoi'});
      if(vivo)p.ob=o;
    };
    if(!s.id){
      assentar(s.aoi,.8,ang+.298,'inspecao');
      s.fx=-sin(s.aoi.eixo);s.fz=-cos(s.aoi.eixo);
    }
    const fixos=s.props.filter(o=>!o.solto),luzes=fixos.filter(o=>o.luz);
    const grandes=fixos.filter(o=>!o.luz).sort((a,b)=>b.r-a.r);
    if(grandes[0]?.t==='lago'){
      const q=grandes.shift();assentar(q,q.r,ang+PI,'viveiro');
    }
    for(const [i,p] of s.quebra.entries()){
      // Lotes de dois ou três, com uma via de serviço voltada ao centro.
      const r=floor(i/3),b=r%2?1:-1,j=i%3;
      const t=ang+(r===1?1.091:r===2?-1.408:0);
      assentar(p,p.r,t+[.12,1.602,-1.47][j]*b/s.R,obra,[.477,1.239,.814][(i+r+s.id)%3]);
    }
    for(const [i,p] of luzes.entries()){
      const c=portas[floor(i/2)%portas.length];
      const t=c.t+D[i%2]*Math.asin(lim((c.w+p.r+1.09)/(s.R*.79),.09,.9));
      assentar(p,p.r,t,'guia');
    }
    for(const [i,p] of grandes.entries()){
      const pilar=p.t==='viga'||p.t==='coluna'||p.t==='arvore';
      const tipo=pilar?'apoio':obra;
      assentar(p,p.t==='arvore'?.5:p.r,ang+[.42,1.7,-2.26][floor(i/3)%3]+(i%3)*.105,tipo);
      p.indice=i;
    }
  }
}

B.PRACAS={lotear,ligacao,agrupar};
})(globalThis.BT);

// Lunaris • X08. PROPOSTA. A lâmina da lagoa usa a mesma direção de céu
// refletida e a mesma fase da lei de combate, sem alterar o ciclo.
(function(B,T){
'use strict';
const {Forma,geo,mist}=B,{PECAS}=B.KITC;
const {bloco,pau,aro,cabo,moita,candeeiro,centro,yaw,cota,esplanada,estrada,ancora,trama,
  terreno,talude,balaustrada,horizonte,empena,serra,instalar,bastidores,escada,mostrador,objetos,tramos}=B.KITLOCAL;
const {sin,cos,atan2,abs,min,max,floor,ceil,hypot,PI}=Math,D=[-1,1],TAU=2*PI;
const leite='ebddcc',cal='b4b7bd',basalto='4a4d69',azul='23487a',noite='253453',agua='24928b',
  juncos='608849',lat='d59948',prata='c4e9f5',pinho='745547',tocha=['ffcd76','b7fff3','729cfa'];
// Presságios lunares • bonfiretales.com.br/mundo/regioes/lunaris/
// Aenora, a visita de Nima e a lente falsa pertencem à investigação proposta.
const OFICIOS=[
 ['vigia','cartas','amarras','horto','mapas','moinho','sombras'],
 ['nima','claustro','copistas','horto','sinos','vidreiro','campanario'],
 ['lente','gnomon','quartzo','horto','falsa']
];
// A lâmina permanece à altura antiga. A calha inferior dá profundidade ao cardume.
const calha=1.27;
const nivel=P=>min(...P.salas.map(s=>s.y))-[2.19,4.2,6.6][P.andar];
function distribuir(P){
  const ter=terreno(P,2.71,2.21),{frente,fundo,c,u,L,q,lotes}=ter,a=P.andar;
  const {sinal,setor}=B.PRACAS.lotear(P,ter);
  const y=P.salas[1].y,s0=P.salas[0],fim=P.salas.at(-1),agua=nivel(P);
  let pista;
  if(a===0){
    frente('astros',9.2,agua+1.49,[20.84,24,29,36,48,64],[q+7,q+11,q+3,q,q-4]);
    pista=sinal(s0,c,'vigia',10,6,16.37,-15.96,.32);
    frente('horto',7.27,agua+1.12,[-29,-38,-47,-65],[L-7,L+8,L-16]);
    fundo('sombras',9.12,fim.y+.24,13.71);
  }else if(a===1){
    frente('areias',10.4,y+.63,[-20.5,-24,-31,-42,-51,-63]);
    pista=sinal(s0,c,'nima',8,5,14.31,15.82,.39);
    frente('claustro',11.2,y+.35,[21.46,25.5,29,36,48,63],[q+7,q+11,q+3,q+18]);
    fundo('campanario',7.42,fim.y+1.68,11.48);
  }else{
    fundo('lumen',15.9,fim.y+1.84);
    const lente=frente('lente',9.7,y-.61,[20.51,24,28,33,39,46,58],[q+9,q+13,q+4,q,q-4]);
    if(lente)lente.t-=.42;
    frente('meridiana',8.9,y-.71,[-18.63,-23,-27,-33,-39,-47]);
    pista=sinal(fim,u,'falsa',9,5,u.L+fim.R-3.725,-18.18,.863);
  }
  for(const s of P.salas){
    const i=s.id,n=yaw(P.corr.find(v=>v.b===i)||c),k=OFICIOS[a][i];
    if(!a){
      if(i===0)continue;
      if(i===1) setor(s,'moinho',8.72,n+.843,s.y-.456);
      if(i===2||i===5)setor(s,'bairro',8.5,n+.86,s.y+.311);
      if(i===3||i===4)setor(s,'horto',7.11,n-.89,agua+.995);
      if(i!==1&&i!==6)setor(s,i===2?'estaleiro':i===4?'leitura':'horto',6.61,n+1.856,max(agua+1.28,s.y-1.45));
      if(i===6)setor(s,'bairro',8.81,n-1.137,s.y+.471);
    }else if(a===1){
      if(i>0)setor(s,i===4?'campanario':i===3?'horto':'bairro',8.57,n+.778,s.y+(i%2?.231:-.739));
      if(i===2||i===4||i===6)setor(s,i===6?'disco':'horto',6.89,n-1.47,s.y+.524);
      if(i===2||i===5)setor(s,i===2?'disco':'vidreiro',8.35,n-2.473,s.y+.749);
    }else{
      if(i===1||i===4)setor(s,'disco',6.96,n+(i===1?.884:1.363),s.y-1.318);
      if(i===2||i===3)setor(s,i===2?'gnomon':'horto',7.497,n-1.29,s.y-.112);
      if(i===3)setor(s,'vidreiro',7.13,n+.911,s.y+.481);
      if(i===1||i===2||i===4)setor(s,i===2?'horto':'mirante',6.56,n+(i===2?1.371:-1.683),s.y-1.59);
    }
  }
  for(const p of lotes)if(!['horto','lumen'].includes(p.k)){
    const u=p.rota=B.PRACAS.ligacao(P,p);
    if(!a&&abs(u.y-p.y)>(u.d-p.r)*.54)p.y=u.y-Math.sign(u.y-p.y)*(u.d-p.r)*.54;
  }
  return {lotes,pista};
}
function agrupar(P){
  B.PRACAS.agrupar(P,distribuir(P),OFICIOS[P.andar]);
}

function lampada(F,h,c){
  F.cor(noite,.32).lofa([[-.21,.35],[.29,.33],[.42,.145],[h-.18,.111],[h-.12,.39]],8);
  F.cor(c,0,c===tocha[1]?.61:1.13).lofa([[h-.13,.31],[h+.31,.35],[h+.62,.26]],8);
  F.cor(azul).lofa([[h+.49,.57],[h+.77,.27],[h+.87,.17]],8);
  F.cor(lat,.43).lofa([[h+.77,.16],[h+1.01,.029]],8);
  for(const t of [0,PI*.5,PI,PI*1.5]){
    pau(F,lat,[sin(t)*.27,h-.19,cos(t)*.27],[sin(t)*.35,h+.55,cos(t)*.35],.046,4);
  }
}
function cupula(F,r,h,c){
  F.cor(lat,.37).lofa([[h-.28,r],[h-.11,r*1.08],[h+.16,r*1.08]],12);
  F.cor(c,.22).lofa([[h+.14,r],[h+r*.54,r*.89],[h+r*.83,r*.58],[h+r,.09]],12);
  F.cor(lat,.35).lofa([[h+.92*r,.17*r],[h+1.31*r,.03]],8);
}
function casa(F,alta){
  const h=alta?F.S.entre(9,14):F.S.entre(4,6.32),r=alta?2.91:2.47;
  F.cor(cal).lofa([[-.24,r],[h,r]],8);
  for(const y of [.34,h*.58,h-.41]){
    F.cor(leite).lofa([[y-.21,r*1.06],[y+.16,r*1.06]],8);
  }
  for(let i=0;i<8;i++){
    F.em(0,0,0,0,i*PI/4);
    const z=r*.924;
    if(i===0){
      bloco(F,azul,0,1.14,z,1.23,2.49,.26);
      bloco(F,lat,0,1.14,z+.132,.16,2.47,.095);
    }
    if(alta&&i%2)bloco(F,azul,0,h*.31,z,.81,h*.39,.23);
    if(alta||i%2===1){
      const b=h-1.47;
      bloco(F,azul,0,b,z,1.16,1.59,.21);
      bloco(F,F.S.n()>.45?'ffd18c':'95c9e0',0,b,z+.12,.81,1.24,.13,.61);
      bloco(F,leite,0,b,z+.21,.131,1.34,.089);
    }
    F.sai();
  }
  if(alta)cupula(F,r,h,azul);
  else F.cor(F.S.n()<.5?azul:agua).lofa([[h-.24,r+.23],[h+2.84,.21]],8);
}
function horto(F){
  for(let j=0;j<6;j++){
    const t=j*TAU/6,h=F.S.entre(1.56,3.5),r=j?F.S.entre(3.17,4.37):.4;
    F.em(sin(t)*r,0,cos(t)*r);
    pau(F,pinho,[0,-.37,0],[0,h+.5,0],.21);
    moita(F,F.S.um(['459270','5e9f59','317f67']),0,h+.97,0,1.76,2.41);
    for(const d of D)moita(F,'639345',d*.49,.21,.57,.89,.84);
    F.sai();
  }
}
function moinho(F){
  F.cor(leite).lofa([[-.31,3.57],[6.27,2.61]],10);cupula(F,2.76,6.24,azul);
  bloco(F,azul,0,1.17,3.08,1.49,2.59,.88);
  pau(F,pinho,[0,4.72,2.44],[0,4.72,4.31],.43,9);
  for(let i=0;i<4;i++){
    F.em(0,4.72,4.07,0,0,.41+i*PI/2);
    bloco(F,pinho,0,2.31,0,.23,4.79,.21);
    bloco(F,leite,.5,2.89,0,.9,3.41,.13);
    for(let j=0;j<4;j++)bloco(F,azul,.53,1.36+j,0,1.06,.071,.19);
    F.sai();
  }
}
function coluna(F,h,r=.39){
  F.cor(cal).lofa([[-.18,r*1.6],[.31,r*1.6],[.59,r],[h-.64,r*.92],[h-.23,r*1.58],[h,r*1.58]],10);
  for(const y of [.49,h-.54])F.cor(lat,.36).lofa([[y,r*1.31],[y+.13,r*1.31]],10);
}
function arco(F,r,h,e,c,subida=1){
  for(let j=0;j<14;j++){
    const t=j*PI/14,q=(j+1)*PI/14,pt=(x,d)=>[cos(x)*d,h+subida*d*sin(x)];
    F.cor(j===6||j===7?lat:c).chapa([pt(t,r),pt(q,r),pt(q,r+e),pt(t,r+e)],.76);
  }
}
function tanque(F,r){
  F.cor(cal).lofa([[-.23,r],[.67,r],[.82,r+.31]],20);
  F.cor('2d9db3',.26,.27).lofa([[.767,r-.1],[.85,r-.13]],20);
  aro(F,leite,0,.87,0,r+.05,.19,24);
  F.cor(basalto).lofa([[.75,.59],[1.68,.31],[2.07,1.23],[2.23,1.36]],14);
  F.cor('58cce8',.15,.73).lofa([[2.19,1.17],[2.28,1.19]],14);
  for(let i=0;i<7;i++){
    const u=TAU*i/7;
    const p=(y,d)=>[d*sin(u),y,d*cos(u)];
    F.cor('8fdcfd',.21,.51).curva([p(2.23,1.12),p(2.29,1.37),p(1.82,1.74),p(.8,1.93)],.092,5);
  }
}
// Só as pontas livres recebem testas. Os encontros entre tramos dividem a aresta.
function cornija(F,cor,z,y,h,e,r,u,ini=false,fim=false){
  const a=Math.tan(u)*abs(r+e/2),b=Math.tan(u)*abs(r-e/2);
  const pontos=[[-a,z+e/2],[a,z+e/2],[b,z-e/2],[-b,z-e/2]];
  const piso=pontos.map(([x,w])=>[x,y-h/2,w]),alto=pontos.map(([x,w])=>[x,y+h/2,w]);
  F.cor(cor).quad(...alto);F.quad(...piso.slice().reverse());
  for(let j=0;j<4;j++)if(j%2===0||j===1&&fim||j===3&&ini){
    const k=(j+1)%4;
    F.quad(piso[j],piso[k],alto[k],alto[j]);
  }
}
function claustro(F){
  tanque(F,3.27);
  for(let i=-3;i<=3;i++){
    const t=i*PI/6;
    F.em(7.9*sin(t),0,-7.9*cos(t));coluna(F,5.52,.46);F.sai();
    if(i===3)continue;
    F.em(0,0,0,0,-t-PI/12);F.em(0,0,-7.63);
    arco(F,1.78,5.14,.51,leite,.84);
    cornija(F,azul,0,7.09,.36,1.86,-7.63,PI/12,i===-3,i===2);
    cornija(F,agua,0,7.34,.21,1.99,-7.63,PI/12,i===-3,i===2);
    F.sai().sai();
  }
  for(const d of D){
    F.em(d*7.9,0,0);cupula(F,.97,7.51,agua);F.sai();
  }
}
function meridiana(F){
  const r=5.88;
  bloco(F,prata,0,.053,0,.68,.114,15.81,.39,.67);
  for(let i=0;i<8;i++){
    const t=TAU*(i+.5)/8;
    F.em(sin(t)*r,0,cos(t)*r);coluna(F,4.31);F.sai();
    F.em(0,0,0,0,t+PI/8);
    cornija(F,azul,5.44,4.5,.48,1.12,5.44,PI/8);
    pau(F,lat,[0,4.38,5.44],[0,4.69,1.66],.19);F.sai();
  }
  aro(F,leite,0,4.69,0,1.64,.29);aro(F,'a3edff',0,4.79,0,1.41,.12,24,.71);
}
function margem(F,r,h){
  for(let i=0;i<12;i++){
    F.em(0,-h+.29,0,0,i*PI/6);
    for(let j=0;j<6;j++){
      const z=r+F.S.entre(.46,1.27),x=F.S.entre(-1,1);
      pau(F,juncos,[x,-.46,z],[x*1.31,calha+F.S.entre(.71,1.79),z+.24],.11,4);
    }
    F.sai();
  }
}

// As arcadas dão acesso à rua de observação. O canto exterior junto à
// beira da praça fica sob o parapeito e não se confunde com a via jogável.
function servico(F,p,h,madeira){
  if(!p.rota)return;
  const u=p.rota,r=p.r,n=max(4,ceil((u.d-r)/.54)),d=(u.d-r+.391)/n;
  const largura=p.w?2.83:3.06,base=madeira?pinho:basalto,y1=u.y-p.y-.296;
  F.em(0,0,0,0,u.t-p.t);
  for(let i=0;i<n;i++){
    const y=mist(-.043,y1,i/(n-1)),z=r-.364+d*(i+.5);
    bloco(F,madeira?i%2?'9b7257':'89654b':i%2?'bfc9c8':'b1bcc9',0,y-.161,z,largura,.322,d-.004);
    if(!madeira)bloco(F,basalto,0,(y-.336-h)/2,z,largura-.18,h+y-.251,d);
  }
  for(const v of D){
    const x=v*(largura*.5-.19);
    pau(F,base,[x,-.289,r-.421],[x,y1-.278,u.d],.244,4);
    const N=max(1,ceil((u.d-r)/3.64));
    for(let j=0;j<=N;j++){
      const t=j/N,y=mist(-.067,y1,t),z=mist(r-.053,u.d-.229,t);
      const b=madeira?-h-.51:y-.19;
      bloco(F,madeira?pinho:cal,x,(y+.79+b)/2,z,.271,y+.79-b,.278);
      bloco(F,madeira?lat:azul,x,y+.788,z,.33,.136,.34);
    }
    pau(F,madeira?'b38964':azul,[x,.547,r-.102],[x,y1+.609,u.d-.112],.069,6);
  }
  F.sai();
}
function lote(cen,F,p,h){
  const a=cen.P.andar,{k,r}=p;
  const madeira=!a&&['astros','vigia','estaleiro','leitura'].includes(k);
  if(madeira){
    for(let j=0;j<12;j++){
      const t=j*TAU/12,d=r-.61;
      F.em(d*sin(t),0,d*cos(t),0,t);
      F.cor(pinho).lofa([[-h-1,.46],[-.24,.49]],7);
      if(h>2)pau(F,pinho,[0,-1.47,0],[1.081,-.29,-.373],.172,5);
      F.sai();
    }
    F.cor(pinho).lofa([[-.59,r+.158],[0,r+.158]],20);
    F.cor(lat).lofa([[-.41,r+.21],[-.328,r+.21]],20);
  }else{
    F.cor(a?'858d9b':'696a74').lofa([[-h-1.7,r+1.53],[-1.48,r+.269],[-.33,r+.05]],18);
    F.cor(k==='horto'?'568466':cal).lofa([[-.512,r+.19],[0,r+.211]],18);
    if(k!=='horto')for(let j=1;j<18;j+=2){
      const t=j*TAU/18;
      if(p.rota&&cos(t-p.rota.t+p.t)>.861)continue;
      F.em(0,0,0,0,t);
      bloco(F,cal,0,-h*.5-.583,r-.057,1.126,h+.26,1.211);
      bloco(F,leite,0,-.581,r+.137,1.348,.371,1.136);
      bloco(F,azul,0,-.89,r+.24,1.12,.174,1.071);
      F.sai();
    }
    if(!a&&k==='horto')margem(F,r,h);
  }
  servico(F,p,h,madeira);
  if(p.w){
    B.MARCOS.lunareth?.(cen,F,p);
    if(p.foco)foco(cen,p);
    if(k==='nima')mare(cen,F,p);
    return;
  }
  switch(k){
    case 'lumen':{
      const s=cen.P.salas.at(-1),q=B.PRACAS.ligacao(cen.P,p),d=q.d-r+.33,dy=s.y-p.y-.237;
      F.em(0,0,0,0,q.t-p.t);
      const n=max(8,ceil(d/.53));
      F.em(0,-.117,0);
      escada(F,[cal,leite],r-.327,d,5.86,(-dy-.117)*n/(n-1),n,-h+.117);F.sai();
      for(const b of D){
        F.em(2.67*b,.036,r-.34);lampada(F,1.61,tocha[2]);F.sai();
        pau(F,azul,[2.81*b,.232,r-.18],[2.81*b,dy+.19,q.d],.221,6);
      }
      F.sai();
      B.MARCOS.x08(cen,F,p);break;
    }
    case 'horto':horto(F);break;
    case 'moinho':moinho(F);break;
    case 'bairro':
      F.em(-3.37,0,.91,0,.376);casa(F,false);F.sai();
      F.em(2.96,0,-1.61,0,-.431);casa(F,a===1&&p.id===1);F.sai();
      for(const i of [-1,1])moita(F,'4a906d',i*4.24,1.615,i*3.436,1.421,3.667,7);
      break;
    case 'campanario':
      F.em(0,0,-1.4);casa(F,true);F.sai();
      sinos(F,0,2.318);break;
    case 'claustro':claustro(F);break;
    case 'meridiana':meridiana(F);break;
    case 'gnomon':
      F.cor(basalto).lofa([[-.24,1],[.52,1],[.69,.57],[5.13,.086]],6);
      for(let j=0;j<12;j++){
        F.em(0,0,0,0,j*PI/6);bloco(F,azul,0,.08,3.6,.32,.19,1.67);F.sai();
      }
      break;
    case 'sombras':
      for(const v of D){
        F.em(v*4.671,0,v===1?-2.71:-1.11,0,v>0?-.116:.341);
        casa(F,v<0);
        if(v>0){
          F.em(0,0,3.49,0,.314);luneta(F,1.464);F.sai();
        }else{
          for(const x of D)pau(F,lat,[x,4.17,2.38],[x,3.377,3.729],.089);
          bloco(F,agua,0,3.379,2.87,2.71,.162,1.987);
        }
        F.sai();
      }
      F.em(0,0,2.04);portico(F,2.48,0);F.sai();
      break;
    case 'disco':
      F.cor(basalto).lofa([[-.08,5.968],[.187,5.798]],24);
      aro(F,prata,0,.186,0,5.286,.102,24);
      aro(F,lat,0,.186,0,4.833,.076,24);
      for(const b of D){
        F.em(b*3.168,.156,-1.883,0,.691*b,0,1.598);astrolabio(F,1.823,b*.72);F.sai();
      }
      break;
    case 'mirante':
      for(const d of D){
        F.em(4.36*d,0,.469);coluna(F,3.051,.512);cupula(F,1.183,3.031,azul);F.sai();
      }
      F.em(0,.031,-1.536,0,.389);luneta(F,1.58);F.sai();break;
    case 'estaleiro':case 'vidreiro':
      F.em(0,.01,-2.368,0,0,0,1.37);oficina(F,k);F.sai();
      F.em(-1.825,.012,1.962,0,.371);banca(F,k);F.sai();break;
    case 'leitura':
      for(const d of D){F.em(4.71*d,0,1.17);lampada(F,2.17,tocha[0]);F.sai();}
      aro(F,lat,0,.021,0,3.5,.132);
      F.cor('3da3bb',.53,.23).lofa([[-.16,3.43],[.067,3.43]],28);
      break;
    default:B.MARCOS.x08(cen,F,p);
  }
}

// Oficinas de lente, cartas de vento e pavilhões de observação.
function luneta(F,esc){
  F.em(0,0,0,0,0,0,esc);
  for(const v of [0,TAU/3,-TAU/3])pau(F,pinho,[0,1.69,0],[.73*sin(v),-.034,.73*cos(v)],.083);
  F.cor(lat).lofa([[1.394,.197],[1.83,.254]],9);
  F.em(0,1.806,0,2.041);
  F.cor(noite).lofa([[-1.528,.32],[1.09,.23],[1.431,.149]],12);
  for(const [y,r] of [[-1.481,.361],[-.652,.349],[.97,.291],[1.432,.188]])
    F.cor(lat,.18).lofa([[y-.096,r],[y+.09,r]],12);
  F.cor('7bbcf3',.19,.351).lofa([[-1.589,.291],[-1.537,.303]],12);
  F.sai().sai();
}
function sinos(F,x,z){
  for(const d of D){
    F.em(x+d*2.022,0,z);coluna(F,3.987,.291);F.sai();
  }
  bloco(F,azul,x,4.121,z,4.711,.431,.618);
  for(const j of [-1,0,1]){
    const l=x+1.104*j,h=j?2.12:1.735;
    pau(F,lat,[l,4.061,z],[l,2.976,z],.081);
    F.em(l,3.019,z);
    F.cor(prata,.183,.431).lofa([[-h,.063],[-h+.526,.311],[-.236,.269],[.003,.072]],6);
    F.cor(lat,.222).lofa([[-.35,.304],[-.183,.304]],6);
    F.sai();
  }
}
function oficina(F,k){
  const pano=k==='estaleiro'||k==='mapas';
  for(const b of D)for(const j of D){
    bloco(F,pinho,b*2.317,1.692,1.105*j,.233,3.492,.241);
    pau(F,pinho,[b*2.317,2.629,1.105*j],[b*1.74,3.351,1.105*j],.091);
  }
  bloco(F,cal,0,3.452,0,5.091,.219,2.71);
  empena(F,5.083,2.512,3.548,1.104,pano?agua:azul,leite,lat);
  if(pano){
    pau(F,lat,[-2.451,2.948,1.215],[2.451,2.948,1.215],.069);
    if(k==='mapas'){
      // A carta enrola nos dois roletes, com a constelação em latão no alto.
      F.em(-.178,2.022,1.198);
      for(const y of [-.924,.929])pau(F,lat,[-1.975,y,0],[1.986,y,0],.114,8);
      bloco(F,leite,0,0,.021,3.62,1.922,.097);
      bloco(F,noite,-.384,0,.082,2.553,1.428,.056);
      const rota=[[-1.447,-.319,.153],[-1.004,.307,.153],[-.623,.228,.153],[-.218,-.447,.153],[.162,.117,.153],[.497,.034,.153],[.699,.364,.153]];
      F.cor('dfa051',0,.357).curva(rota,.037,5);
      for(const [a,b,c] of rota)F.em(a,b,c).cor(prata,0,.911).bola(.093,.093,.071,6).sai();
      for(let i=0;i<4;i++)bloco(F,basalto,1.252,.396-i*.245,.092,.46+.115*cos(i),.078,.054);
      F.sai();
    }else{
      F.em(.012,1.549,1.162);
      F.cor(agua).chapa([[-1.54,1.446],[1.56,1.446],[1.52,-.07],[.248,-.997],[-1.536,-.07]],.067);
      for(let i=0;i<5;i++)bloco(F,leite,-1.104+.49*i,.711,.046,.086,.997,.054);
      F.sai();
    }
  }else{
    F.em(0,0,-.329);
    F.cor(basalto).lofa([[-.133,1.134],[1.43,1.174],[2.466,.487],[3.481,.423]],10);
    bloco(F,noite,0,.79,1.096,1.242,1.149,.244);
    bloco(F,'eb8c4d',0,.802,1.213,.867,.814,.175,.88);
    for(const d of D)bloco(F,cal,.259*d,.808,1.317,.123,.947,.117);
    F.sai();
  }
}
function banca(F,k){
  for(const x of D){
    bloco(F,azul,1.786*x,.597,0,.272,1.242,1.116);
    pau(F,lat,[1.786*x,.19,0],[1.018*x,1.306,0],.091);
  }
  bloco(F,pinho,0,1.231,0,4.332,.171,1.442);
  if(k==='copistas'||k==='cartas'||k==='sombras'){
    F.em(-.701,1.332,0,0,.08);bloco(F,leite,0,0,0,1.916,.041,1.102);
    aro(F,azul,.28,.025,0,.421,.024,12);F.sai();
    for(const b of D)F.em(1.347,1.506,b*.297,0,0,PI*.5).cor(leite).lofa([[-.516,.182],[.516,.182]],8).sai();
  }else if(k==='vidreiro'){
    for(const i of [-1,0,1]){
      F.em(i*1.31,1.307,0);
      F.cor(i===0?agua:'54a7e1',.175,.23).lofa([[-.02,.342],[.562,.486],[.829,.227],[1.132,.186]],9);
      F.cor(lat).lofa([[1.106,.219],[1.208,.221]],8);F.sai();
    }
  }else for(const b of D){
    bloco(F,b>0?'865c43':'a18054',.953*b,1.787,0,1.638,.983,1.138);
    for(const d of D)bloco(F,lat,b*.953+d*.5,1.776,0,.081,1.098,1.174);
  }
}
function posto(cen,s,F){
  if(s.tipo==='arena'||!s.id)return;
  const k=s.oficio,v=yaw(cen.P.corr.find(c=>c.b===s.id)||cen.P.corr[0]);
  let local,valor=-100;
  cen.arestas(s,1.37,e=>{
    const {yaw:t}=e;
    for(const [ini,fim] of e.tr){
      if(fim-ini<6.132)continue;
      for(const u of [(ini+fim)/2,ini+3.069,fim-3.069]){
        const x=e.cx+cos(t)*u+sin(t)*2.131,z=e.cz-sin(t)*u+cos(t)*2.131;
        const ang=atan2(x-s.cx,z-s.cz);
        const score=s.tipo==='guarnicao'?max(cos(ang-v-.467),cos(ang-v+.467))*.95+.05*cos(ang-s.bancada):cos(ang-s.bancada);
        if(score<=valor||score<-.027)continue;
        if(cen.P.corr.some(c=>geo.sd(c.f,x,z)<3.46))continue;
        if(cen.lotes.some(p=>hypot(p.x-x,p.z-z)<p.r+4.07||p.rota&&hypot(p.rota.x-x,p.rota.z-z)<5.89))continue;
        if(s.saida&&hypot(s.saida.x-x,s.saida.z-z)<8.96)continue;
        valor=score;local={x,z,t};
      }
    }
  });
  if(!local)return;
  const {x,z,t}=local,h=s.y-cen.nivel,a=cen.P.andar;
  cen.postos.push({x,y:s.y,z,t,sala:s.id,k});
  F.em(x,s.y,z,0,t+PI);
  if(a)bloco(F,basalto,0,-.5*h-.114,0,5.739,h+.619,3.937);
  else for(const d of D)for(const b of D)bloco(F,pinho,2.43*d,-.5*h-.127,1.684*b,.46,h+.537,.467);
  bloco(F,a?cal:pinho,0,.152,0,5.942,.614,4.172);
  bloco(F,a?azul:lat,0,.363,0,5.981,.091,4.213);
  F.em(0,.448,0);
  switch(k){
    case 'sinos':sinos(F,0,-.257);break;
    case 'mapas':case 'vidreiro':
      oficina(F,k);F.em(0,0,.163,0,0,0,.674);banca(F,k==='mapas'?'cartas':k);F.sai();break;
    case 'horto':
      bloco(F,leite,0,.411,0,4.17,.826,2.279);
      for(let j=-2;j<=2;j++)moita(F,j%2?'608449':'4f806c',j*.849,1.044,-.238,.748,j%2?1.172:1.777,7);
      break;
    case 'quartzo':case 'amarras':{
      const b=k==='quartzo';
      F.em(-1.21,0,-.11,0,.386);luneta(F,1.293);F.sai();
      F.em(1.649,0,-.411);coluna(F,2.793,.296);
      if(b)coruja(F,2.793);
      else{F.em(0,2.733,0);lampada(F,.419,tocha[a]);F.sai();}
      F.sai();
      if(!b)for(const y of [.099,.233,.365])aro(F,'c78b62',1.649,y,-.411,.841,.095,13);
      break;
    }
    case 'gnomon':astrolabio(F,2.344,.48);break;
    case 'claustro':tanque(F,1.499);break;
    default:banca(F,k);
  }
  F.sai().sai();
}

// Os sinais do céu não têm corpo de combate. As corujas guardam a torre.
// Mariposas de Prata se mantêm fora da passarela e mudam de voo com a Lua.
function coruja(F,h){
  F.em(0,h,0);
  for(const v of D){
    F.em(v*.107,.052,.046).cor(lat).bola(.081,.061,.134,6);F.sai();
  }
  F.em(0,.334,-.033,-.168).cor('acb4d6').bola(.247,.328,.238,9);F.sai();
  F.em(0,.364,.075,-.147).cor('f4f3ed').bola(.199,.268,.174,9);F.sai();
  F.em(0,.71,.03).cor('dddcea').bola(.332,.269,.272,9,6);F.sai();
  for(const d of D){
    F.em(.211*d,.324,-.049,.281,0,d*.147).cor('7487aa').bola(.102,.316,.173,7,5);F.sai();
    F.em(.111*d,.741,.206);
    F.cor('506389').bola(.156,.156,.096,8);
    F.em(0,0,.079).cor('ffce6d',0,.412).bola(.096,.105,.058,8);
    F.em(0,0,.046).cor('182853').bola(.049,.065,.039,6);F.sai().sai().sai();
    F.em(.196*d,.841,-.061,0,0,-d*.484).cor('809ac4').lofa([[0,.107],[.221,.016]],6).sai();
  }
  F.em(0,.646,.279,1.12).cor(lat).lofa([[-.119,.019],[.03,.069]],6).sai().sai();
}
function mariposas(cen,c){
  const t=c.sa+3.11,d=cen.P.andar?-1:1;
  const pose=(a,l)=>[...centro(c,a,l)];
  const asas=[];
  for(const v of D){
    const f=new Forma(522);
    f.em(0,0,0,PI*.5);
    f.cor(prata,.12,.94).chapa([[0,0],[.113,.213],[.439,.24],[.39,.053],[.23,-.047],[.293,-.167],[.137,-.228],[0,-.147]],.041);
    f.em(.276,.121,0).cor(azul,.14,.19).bola(.099,.074,.042,7,4).sai();
    f.em(.274,.136,0).cor('acd6f9',.14,.762).bola(.043,.035,.046,7,4).sai();
    for(const v of D){
      pau(f,'6c91af',[.008,-.023,v*.02],[.159,-.139,v*.02],.012,4);
      pau(f,'6c91af',[.008,-.022,v*.02],[.128,.184,v*.02],.014,4);
    }
    pau(f,lat,[.012,.113,0],[.101,.261,.068],.013,5);
    if(v===1)f.cor(lat).bola(.041,.181,.033,6,4);
    f.sai();
    asas.push(f.geo());
  }
  for(let i=0;i<3;i++){
    const borboleta=new T.Group();
    const par=D.map((v,j)=>{
      const asa=new T.Mesh(asas[j],cen.materialFundo);
      asa.scale.x=v;borboleta.add(asa);return asa;
    });
    cen.g.add(borboleta);
    cen.mariposas.push(borboleta);
    const lado=i===2?-d:d,base=t+1.674+i*1.706;
    const anim=h=>{
      const k=cen.fase||0,w=h*1.174+i*2.81;
      const [x,z]=pose(base+sin(w)*.591,lado*(c.meia+1.603+.481*cos(w+k*.48)));
      if(cen.clarao){
        const {p}=cen.clarao,u=sin(p.t),v=cos(p.t);
        const f=B.lim((h%7.2-1.14-.127*i)/2.21,0,1);
        const r=B.lim((h%7.2-4.777)/2.123,0,1);
        const sair=f*f*(3-2*f)*(1-r*r*(3-2*r)),e=i===0?-1:1;
        const X=e*(2.248+.372*sin(w*1.71)+sair*(1.621+i*.297));
        const Z=1.546+cos(w*.819+i)*.341+sair*1.279;
        borboleta.position.set(p.x+v*X+u*Z,p.y+1.896+.889*i+.311*sin(w*1.381)+sair*(1.614+i*.367),p.z-u*X+v*Z);
      }else borboleta.position.set(x,cota(c,base)+2.31+i*.574+.24*sin(1.543*w)+.126*cos(w*2.04+k),z);
      borboleta.rotation.set(.681+.27*sin(w*.71),yaw(c)+.634*sin(h*.478+i), .251*cos(w));
      for(let j=0;j<2;j++)par[j].rotation.z=D[j]*(.49+.804*sin(11.72*h+i));
    };
    anim(0);cen.movimentos.push(anim);
  }
}
function foco(cen,p){
  // A marca fixa da lente não se desloca quando a cor muda no céu.
  const [a,b,d]=p.foco,u=sin(p.t),v=cos(p.t);
  const F=new Forma(594);F.em(0,0,.031,0,0,PI*.25);
  F.cor('c9eff4').chapa([[0,.497],[.067,.067],[.497,0],[.067,-.067],
    [0,-.497],[-.067,-.067],[-.497,0],[-.067,.067]],.018);
  F.sai();
  const m=new T.Mesh(F.geo(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  m.position.set(p.x+a*v+d*u,p.y+b,p.z-a*u+d*v);m.rotation.y=p.t;cen.g.add(m);
  cen.lenteFalsa={m,p};
  cen.movimentos.push(t=>{m.material.opacity=.529+.349*cos(t*1.282);});
}

// A rosa é uma incrustação opaca na entrada do Anel. Nenhum sinal de acerto.
function rosa(cen,s){
  const F=cen.fitas,bronze='af8453',frio='adbcca';
  const a=yaw(cen.P.corr[0]),pt=mostrador(cen,s,[[.314,.093,bronze],[2.13,.071,frio],[4.074,.109,bronze]],108);
  for(let j=0;j<12;j++){
    const t=a+j*PI/6,r=j%3?1.23:1.967;
    F.cor(j%3?frio:bronze).quad(pt(t,.458),pt(t-.228,.789),pt(t,r),pt(t+.228,.789));
    if(j%4===0){
      const p=(x,z)=>{const q=3.141+z;return pt(t+atan2(x,q),hypot(x,q));};
      for(let n=0;n<24;n++){
        const u=sin(PI*n/24),v=sin(PI*(n+1)/24),h=cos(PI*n/24)*.634,w=cos(PI*(n+1)/24)*.634;
        const [l,d]=j===0?[-.634,.634]:j===4?[.176,.634]:[-.634,-.176];
        const q=[p(u*l,h),p(u*d,h),p(v*d,w),p(v*l,w)];
        F.cor(j===0?frio:bronze);
        if(!n)F.tri(q[0],q[2],q[3]);
        else if(n===23)F.tri(q[0],q[1],q[2]);
        else F.quad(...q);
      }
    }else for(const o of [-.073,.073]){
      const u=t+o;
      F.cor(frio).quad(pt(u,2.719),pt(u-.023,3.373),pt(u,3.776),pt(u+.023,3.373));
    }
  }
}
// O espelho drena para a caixa de leitura das marés. O mesmo clarão fica
// à vista na caixa e nas ondulações da superfície, mesmo sob a asa de Nima.
function mare(cen,F,p){
  const local=[0,.527,3.194],w=3.794,d=1.957;
  const x=p.x+sin(p.t)*local[2],z=p.z+cos(p.t)*local[2];
  F.em(0,0,local[2]);
  bloco(F,azul,0,.151,0,w+.19,.344,d+.26);
  for(const l of D){
    bloco(F,cal,l*1.954,.334,0,.195,.471,d+.29);
    bloco(F,lat,l*1.954,.567,0,.228,.108,d+.334);
    bloco(F,cal,0,.321,l*1.016,3.732,.439,.157);
  }
  F.sai();
  const centro=new T.Vector3(x,p.y+local[1],z),sinal={value:.12};
  const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI*.5),new T.ShaderMaterial({
    uniforms:{uTempo:cen.tempo,uSinal:sinal},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;
    uniform float uTempo,uSinal;
    void main(){
      float h=v.y*41.+sin(v.x*17.-.83*uTempo)+1.5*uTempo;
      float f=v.x-.5+.064*sin(h)+.056*cos(1.53*h-.37*uTempo);
      float r=exp(-f*f*18.)*(.41+.59*smoothstep(-.23,.83,sin(h)));
      vec3 agua=mix(vec3(.026,.125,.194),vec3(.115,.63,.76),v.y+.078*cos(h));
      gl_FragColor=vec4(agua+vec3(1.65,1.43,.98)*uSinal*r,1.);
    }`
  }));
  m.position.copy(centro);m.rotation.y=p.t;cen.g.add(m);
  const q=cen.clarao={p,local,m,forca:.12,sinal};
  const anim=t=>{q.forca=sinal.value=.083+.917*Math.pow(.5+.5*cos((t-2)*TAU/7.2),8);};
  anim(0);cen.movimentos.push(anim);
}
// Peixes-Espelho. Dorso azulado, ventre claro, escamas de prata e cauda móvel.
function cardume(cen,c){
  const l=-c.meia-6.11,t=mist(c.sa,c.sb,.584),h=cen.mar.position.y;
  const k=cen.cardume={t,l,desvio:0,seguir(dt,her){
    const dx=her.x-c.ax,dz=her.z-c.az;
    const u=dx*c.dx+dz*c.dz,v=dx*c.dz-dz*c.dx;
    const alvo=B.lim((13.41-abs(u-t)-.737*max(0,v))/6.81,0,1);
    k.desvio=mist(k.desvio,alvo,1-Math.exp(-dt*3.373));
  }};
  const b=new Forma(827);
  b.em(0,0,0,PI*.5);
  b.lofa([[-.691,.059,.082],[-.466,.129,.188],[-.136,.247,.326],[.194,.236,.324],[.515,.147,.189],[.743,.042,.07]],10,
    {cores:(j,i)=>[i===4||i===5?'8bcadb':i>=2&&i<=7?'dcfaf8':'e8eba9',.183,.317]});
  b.sai();
  for(const d of D){
    b.em(d*.139,.046,.505);b.cor(noite).bola(.061,.061,.067,6,4);b.sai();
    b.em(.184*d,.019,.013,.062,-1.18*d,.179*d);
    b.cor('5cafd4',.183,.211).chapa([[0,.053],[.433,-.081],[.316,-.159],[-.03,-.127]],.046);b.sai();
    for(const [x,z] of [[.034,.194],[.129,-.081],[.1,-.289]]){
      b.em(d*x,.277-.211*abs(z),z).cor('faffe9',.248,.681).bola(.047,.046,.084,6,4).sai();
    }
  }
  const f=new Forma(399);
  f.em(0,0,0,0,PI*.5).cor('75c1de',.15,.241)
    .chapa([[-.057,.072],[.283,.307],[.211,0],[.288,-.296],[-.057,-.081]],.064).sai();
  const corpo=b.geo(),cauda=f.geo();
  for(let j=0;j<4;j++){
    const m=new T.Mesh(corpo,cen.materialFundo),n=new T.Mesh(cauda,cen.materialFundo);
    m.scale.setScalar([1.428,1.148,1.241,1.087][j]);n.position.z=-.658;m.add(n);
    cen.g.add(m);cen.peixes.push(m);
    const q=.896+j*.303,r=j%2?-1:1;
    const anim=time=>{
      const o=time*.682+2.331*j;
      const u=t+(j-1.5)*(2.114+.862*k.desvio)+.487*sin(o)-.721*k.desvio;
      const v=l+r*(.721+.774*k.desvio)+.374*cos(o)-k.desvio*(2.671+q*.391);
      const [x,z]=centro(c,u,v);
      m.position.set(x,h-.552+.021*sin(o*2),z);
      m.rotation.y=yaw(c)+atan2(-.312*sin(o),.94*cos(o))+r*.572*k.desvio;
      n.rotation.y=.627*sin(8.691*time+j*2);
    };
    anim(0);cen.movimentos.push(anim);
  }
}

function espelho(cen){
  const m=cen.mar;
  const sinal=cen.clarao;
  m.visible=true;m.position.y=cen.nivel+(sinal?3.182:.29+calha);
  Object.assign(m.material.uniforms,cen.uCeu);
  m.material.fragmentShader=cen.dome.material.fragmentShader
    .replace('varying vec3 vD;','varying vec3 vW;uniform vec3 uA,uF;')
    .replace('normalize(vD)','reflect(normalize(vW-cameraPosition),vec3(0.,1.,0.))')
    .replace('gl_FragColor=vec4(k,1.);',
      'gl_FragColor=vec4(mix(uA*.57+k*.59,uF,smoothstep(49.,159.,distance(vW,cameraPosition))),1.);');
  const c=cen.P.corr[0],q=m.material.uniforms;
  if(!sinal){
    q.uCardume={value:new T.Vector2(...centro(c,mist(c.sa,c.sb,.584),-c.meia-6.11))};
    m.material.transparent=true;
    m.material.fragmentShader='uniform vec2 uCardume;'+m.material.fragmentShader
      .replace('gl_FragColor=vec4(mix(uA','float agua=.437+.563*smoothstep(5.,14.,length(vW.xz-uCardume)+.57*sin(vW.x*.65+.71*uTempo+sin(vW.z*.39))); gl_FragColor=vec4(mix(uA')
      .replace('distance(vW,cameraPosition))),1.);','distance(vW,cameraPosition))),agua);');
  }else{
    const {p}=sinal;
    q.uLuzSinal=sinal.sinal;
    const u=sin(p.t),v=cos(p.t);
    sinal.lagoa=[p.x-22.2*v-21.41*u,m.position.y,p.z+22.2*u-21.41*v];
    q.uEspelho={value:new T.Vector4(sinal.lagoa[0],sinal.lagoa[2],u,v)};
    m.material.fragmentShader='uniform float uLuzSinal;uniform vec4 uEspelho;'+m.material.fragmentShader
      .replace('gl_FragColor=vec4(mix(uA',`vec2 dif=vW.xz-uEspelho.xy;
        float ver=dot(dif,uEspelho.zw),tra=dot(dif,vec2(uEspelho.w,-uEspelho.z));
        float onda=sin(8.32*ver+1.64*uTempo+.54*cos(tra*3.77+uTempo));
        float faixa=tra-.347*ver+.83*onda-.489*sin(2.87*ver+uTempo);
        float ond=.21+.79*smoothstep(-.2,.76,onda);
        k+=vec3(2.43,2.04,1.63)*exp(-faixa*faixa*.352-ver*ver*.019)*ond*uLuzSinal;
        gl_FragColor=vec4(mix(uA`);
  }
  m.material.needsUpdate=true;
}
function portico(F,r,a){
  for(const d of D){
    F.em(d*r,0,0);coluna(F,4.71,.52);cupula(F,.91,4.73,azul);F.sai();
  }
  arco(F,r-.39,4.52,.89,leite,.73);
  F.em(0,4.58+r*.73,0);cupula(F,.86,.37,agua);F.sai();
}
function travessia(cen,c,a){
  const v=estrada(cen,c,['997451','adb6bd','646686'][a],[1,8,5][a],a?cal:pinho,a?lat:pinho,a?azul:noite);
  const {F,w,pt,r}=v;
  for(const d of D){
    tramos(c,v,d,(F,t,u,l,i,n)=>{
      const h=cota(c,t)-cen.nivel+1.26,L=u-t,y=cota(c,u)-cota(c,t);
      bloco(F,a?cal:pinho,0,-h*.5+.57,0,.59,h+1.11,.71);
      bloco(F,a?azul:lat,0,1.11,0,.76,.19,.86);
      if(a){
        bloco(F,basalto,0,-h*.5-1.07,0,1.04,h-1.64,1.11);
        bloco(F,azul,0,-1.85,0,1.16,.21,1.22);
        bloco(F,cal,0,-1.04,0,.88,.8,.93);
        if(i<n){
          pau(F,cal,[0,-1.72,0],[0,-.54+y*.5,L*.51],.23,6);
          pau(F,cal,[0,-.54+y*.5,L*.49],[0,-1.72+y,L],.23,6);
        }
      }
      if(a===2&&c.a===0&&i===0&&d>0){
        F.em(0,0,0,0,PI+.631);coruja(F,1.204);F.sai();
        cen.corujas.push({p:pt(t,l,1.204)});
      }
      if(i%3===1){
        F.em(0,1.19,0);lampada(F,a===2?.63:1.13,tocha[a]);F.sai();
      }
      if(i===n)return;
      if(!a){
        for(const b of [.62,1.02])cabo(F,[0,b,0],[0,b+y,L],.23,.091,'c2a477');
        pau(F,pinho,[0,-1.97,0],[-d*1.84,-.22,0],.21,4);
      }else{
        pau(F,a===1?leite:prata,[0,1,0],[0,y+1,L],.163,6);
        if(a===1){
          for(let j=1;j<5;j++)bloco(F,cal,0,.51+y*j/5,L*j/5,.23,1.12,.23);
          pau(F,azul,[0,-.16,0],[0,y-.16,L],.31,4);
        }else{
          for(const b of D)pau(F,lat,[b*.047,.48+b*.41,0],[b*.047,y+.48-b*.41,L],.079);
        }
      }
    },a===2?3.41:4.06);
  }
  if(a===2){
    for(const d of D){
      const l=(w-.54)*d;
      cen.fitas.cor(prata).quad(pt(c.sa+1.2,l-.088,.05),pt(c.sb-1.2,l-.088,.05),pt(c.sb-1.2,l+.088,.05),pt(c.sa+1.2,l+.088,.05));
    }
  }
  for(const o of [c.pa,c.pb]){
    F.em(o.x,o.y,o.z,0,r);
    if(o.selo||a===1&&o===c.pb)portico(F,o.meia+.51,a);
    else for(const d of D){F.em(d*(o.meia+.43),0,0);lampada(F,2.16,tocha[a]);F.sai();}
    F.sai();
  }
}
function astrolabio(F,h,t){
  F.cor(basalto).lofa([[-.21,.71],[.31,.68],[.52,.34],[h-.61,.26]],8);
  F.em(0,h,0,PI/2);
  aro(F,lat,0,0,0,.79,.13,15);
  F.em(0,0,0,0,0,t);
  aro(F,prata,0,0,0,.63,.071,14);
  pau(F,azul,[0,0,-.81],[0,0,.81],.074);
  F.cor(agua,.31,.42).bola(.27,.27,.27,9);F.sai().sai();
}

function objetosLunares(F,p,i,a){
  const j=p.indice??i;
  if(p.t==='lago'||a===1&&j===0)tanque(F,2.34);
  else if(j===0||a===2&&j===3)astrolabio(F,1.823,.69+i*.33);
  else if(a===0&&j%2===1||p.setor==='horto'){
    F.cor(a?cal:pinho).lofa([[-.11,.561],[.76,.676],[.84,.694]],9);
    aro(F,lat,0,.822,0,.69,.057,9);
    for(let j=0;j<5;j++){
      const t=j*TAU/5,h=1.179+(j%3)*.194;
      pau(F,juncos,[0,.737,0],[.555*sin(t),h,.555*cos(t)],.069);
      moita(F,j%2?'398050':'669366',.485*sin(t),h,.485*cos(t),.391,.481);
    }
  }else if(a!==0&&(j%2||j===4)){
    F.cor(basalto).lofa([[-.15,.74],[.32,.74],[.54,.56],[1.37,.49],[1.86,.15]],6);
    aro(F,lat,0,1.34,0,.49,.076,6);
    for(let b=0;b<3;b++)bloco(F,prata,.036,.7+b*.17,.49-b*.019,.44-b*.07,.052,.13,.47);
    F.cor(prata,.41,.37).lofa([[1.81,.17],[2.06,.066]],6);
  }else{
    bloco(F,a?azul:pinho,0,.387,0,1.273,.786,1.034);
    bloco(F,'957055',0,.857,0,1.358,.187,1.157);
    for(const d of D)bloco(F,lat,d*.421,.473,0,.078,1.071,1.182);
    if(a===1)for(let i=0;i<3;i++)F.em(0,1.129,.31*(i-1),0,0,PI*.5).cor(leite).lofa([[-.485,.184],[.485,.184]],7).sai();
  }
}
function orla(cen,s,F,a){
  const h=s.y-cen.nivel;
  talude(cen,F,s,[[a?cal:'6e6f74',-h-1.95,-.77,1.12,1],[a?azul:basalto,-.81,-.39,1.02,1.04],[a?leite:pinho,-.41,0,1.04,1]]);
  const vista=cen.P.vila.pista;
  const prox=cen.postos.find(p=>p.sala===s.id);
  balaustrada(cen,s,F,(F,w,e)=>{
    const afastada=(!prox||hypot(prox.x-e.cx,prox.z-e.cz)>w*.52+5.3)&&(!vista||vista.id!==s.id||cos(e.yaw-atan2(vista.x-s.cx,vista.z-s.cz))<.51);
    if(!a&&w>1.73){
      const m=ceil(w/4.447);
      for(let j=0;j<m;j++){
        const x=(j+.5)*w/m-w/2,alvo=new T.Vector3(x,0,.259).applyMatrix4(F.M);
        if(cen.lotes.some(p=>p.rota?.sala===s.id&&hypot(alvo.x-p.rota.x,alvo.z-p.rota.z)<2.27))continue;
        F.em(x,0,.259);
        bloco(F,'544847',0,-.5*h-.217,0,.507,h+.326,.584);
        bloco(F,pinho,0,-.383,.146,.784,.337,.767);
        bloco(F,'825947',0,-.671,.196,.644,.179,.71);
        F.sai();
      }
      bloco(F,'634949',0,-.612,.192,w,.173,.417);
    }
    if(a===0&&e.i%2){
      if(w>2.46){
        const x=w*.5-.51;
        cabo(F,[-x,.473,.19],[x,.473,.19],min(.271,.087*x),.064,'be9567');
      }
      if(w>2.46)for(const b of D){
        F.em(b*(w*.5-.51),0,.19);
        F.cor(pinho).lofa([[-h-.14,.43],[.61,.38]],7);
        aro(F,lat,0,.44,0,.39,.081,8);
        F.sai();
      }
      return;
    }
    const n=ceil(w/4.87);
    bloco(F,a?cal:pinho,0,.18,.052,w,.61,.51);
    bloco(F,a?azul:noite,0,.51,.052,w,.128,.59);
    for(let i=0;i<n;i++){
      const d=w/n;
      if(d<1.35)continue;
      F.em((i+.5)*d-w/2,0,.05);
      bloco(F,a?leite:pinho,0,.54,0,.79,1.23,.8);
      if(a===1&&afastada&&e.i%3===1&&w>6.2){
        colunaLunar(F,d);
      }else if(afastada&&s.id!==0&&(i+e.i)%5===2){
        F.em(0,1.12,0);lampada(F,.76,tocha[a]);F.sai();
      }else if(a===2&&(e.i+i)%2===0)cupula(F,.46,1.135,azul);
      else bloco(F,lat,0,1.11,0,.86,.15,.89);
      F.sai();
    }
  },1.49);
}
function colunaLunar(F,d){
  coluna(F,4.66);
  bloco(F,cal,0,4.83,0,d,.39,1.53);
  bloco(F,azul,0,5.09,0,d,.18,1.67);
  for(const x of D)pau(F,leite,[0,3.54,0],[x*(d*.5-.14),4.72,0],.21);
}
// As casas da encosta dividem um terraço de terra firme além da lagoa.
function vale(cen,F,w,i,a){
  const S=F.S;
  for(let j=0;j<w+32;j+=S.entre(27,47)){
    const h=a===2?S.entre(6,12):S.entre(13,29)+6.31*cos(.068*j+i*1.37);
    F.em(-31,-.46,j,0,S.entre(-.71,.44),0,[1,.89,1.75]);
    serra(F,S.entre(21,32),h,'b2bdc3');
    F.em(11,-.21,6);serra(F,21,h*.67,'789489');F.sai();
    F.sai();
  }
  if(a===2)return;
  const banco=t=>5.77+2.94*sin(i+.112*t)+1.713*cos(.227*t);
  const pata=t=>2.277+1.323*sin(.082*t-i);
  const n=ceil(w/5.924);
  const linhas=[];
  let ant;
  for(let j=-1;j<=n+1;j++){
    const t=w*j/n,b=banco(t),v=pata(t);
    const q=[[b+5.519,-1.847,t],[b+2.117,.526,t],[b,v+.414,t],[-6,v+3.123,t],[-14,v+5.47,t],[-39,-2,t]];
    if(ant)for(let z=0;z<5;z++){
      F.cor(['687172','7e8f7b','698c67','557963','4b6459'][z]).quad(ant[z],ant[z+1],q[z+1],q[z]);
    }
    linhas.push(q);ant=q;
  }
  // Mesmos triângulos da encosta. A moita de cada lado tem sua própria cota.
  const cotaTerra=(x,t)=>{
    const u=t*n/w,i=floor(u),f=u-i,L=linhas[i+1],R=linhas[i+2];
    const m=(l,r)=>[mist(l[0],r[0],f),mist(l[1],r[1],f)];
    const interp=(a,b)=>mist(a[1],b[1],(a[0]-x)/max(.0000001,a[0]-b[0]));
    let b=m(L[0],R[0]);
    for(let j=1;j<6;j++){
      const d=m(L[j-1],R[j]),e=m(L[j],R[j]);
      if(x>=e[0])return x>=d[0]?interp(b,d):interp(d,e);
      b=e;
    }
    return b[1];
  };
  for(let t=12;t<w-11;t+=S.entre(6.43,13.512)){
    if(i===0&&abs(t-w*.71)<15)continue;
    if(i===2&&abs(t-w*.286)<15.3)continue;
    const h=S.entre(2.477,6.692),x=banco(t)-1.393+1.377*sin(t*1.41),y=cotaTerra(x,t);
    F.em(x,y,t);
    pau(F,pinho,[0,-1.412,0],[0,h,0],.231,5);
    moita(F,S.um(['578263','436644','467762']),0,h,0,1.273,h*.646,6);
    for(const b of D){
      const dx=b*(1.19+.42*cos(t)),dz=b*(1.99+.661*sin(t));
      moita(F,'5a8160',dx,cotaTerra(x+dx,t+dz)-y+.239,dz,1.448,1.322,6);
    }
    F.sai();
  }
  if(i===0){
    const t=w*.71;
    F.em(-1.57,0,t,0,PI*.5);
    bloco(F,basalto,0,3.146,0,21.311,7.821,12.612);
    bloco(F,cal,0,7.214,0,21.697,.534,12.966);
    F.em(0,7.466,0);
    F.cor(leite).lofa([[0,5.763],[4.12,5.512],[5.443,5.421]],16);
    for(let j=0;j<16;j++){
      F.em(0,0,0,0,j*PI/8);bloco(F,noite,0,3.176,5.46,1.211,3.589,.529);
      bloco(F,'99c8e4',0,3.341,5.727,.724,2.778,.176,.52);F.sai();
    }
    cupula(F,5.612,5.495,azul);
    F.em(0,8.724,3.654,1.062);
    F.cor(noite).lofa([[-1.17,1.318],[5.004,1.577]],12);
    F.cor(lat,.46).lofa([[4.538,1.841],[5.16,1.843]],12);
    F.cor(prata,.314,.638).lofa([[5.106,1.512],[5.217,1.536]],12);
    F.sai().sai();
    const elevacao=a===1?2.892:0,queda=6.91-elevacao*18/17;
    F.em(0,7.349,0);
    escada(F,[leite,cal],6.317,7.728,5.262,queda,18,-7.968);
    const ponto=(z,y)=>new T.Vector3(0,y,z).applyMatrix4(F.M).toArray();
    cen.observatorio={topo:ponto(6.317,0),fim:ponto(14.045,-queda*17/18)};
    F.sai();
    bloco(F,cal,0,.084+elevacao/2,15.253,7.635,1.278+elevacao,2.442);
    for(const b of D){
      pau(F,azul,[b*2.51,7.824,6.171],[b*2.51,1.234+elevacao,14.267],.198,6);
      for(const l of [.02,.35,.7,.993]){
        const y=mist(7.824,1.234+elevacao,l),z=mist(6.171,14.267,l);
        bloco(F,cal,2.508*b,y-.546,z,.531,1.504,.554);
      }
      bloco(F,pinho,3.453*b,.769+elevacao,15.901,.551,2.116,.539);
    }
    F.sai();
  }else if(i===2){
    F.em(-1.41,0,w*.286,0,PI*.5);
    bloco(F,'8d999e',0,2.516,0,28.118,6.756,9.566);
    F.em(0,5.784,0);escada(F,[cal,leite],4.733,5.868,3.434,a===1?2.261:5.535,14,-6.572);F.sai();
    for(let j=-1;j<=1;j++){
      F.em(8.819*j,5.873,.177,0,.068*j);
      casa(F,j===0);
      F.sai();
    }
    F.sai();
  }
}

const climas=[
  ['16274f','48799f','f6ada2','7086a5','ffe0bf','cedfff','849279',2.53,1.45,.0097],
  ['1e3053','4596a5','97eeee','738f9b','d5ffef','c6dafa','97aaad',2.36,1.41,.0107],
  ['070e31','283b80','8072bd','56639b','bfcaff','a5c2ff','666f9a',2.31,1.59,.0096]
];
B.CENARIOS.x08=class Lunaris extends B.CENARIOS.x08{
  static agrupar(P){agrupar(P);}
  constructor(P){
    super(P);
    const a=P.andar;
    const c=P.corr[0];
    this.postos=[];this.mariposas=[];this.corujas=[];this.peixes=[];
    instalar(this,p=>p.vila.lotes,climas[a],[2.19+calha,4.2,6.6][a],{lua:[c.dx-c.dz*.24,.187,c.dz+c.dx*.24],corLua:'ff7974',tamLua:.081,est:1,mar:'165776'});
  }
  sala({s,K,F,piso}){
    const compila=piso.onBeforeCompile;
    piso.customProgramCacheKey=()=>'x08-cal-e-vidro';
    piso.onBeforeCompile=function(s){
      compila.call(this,s);
      s.fragmentShader=s.fragmentShader.replace('float metalnessFactor=k==9?', 'roughnessFactor=max(roughnessFactor,.342);float metalnessFactor=k==9?');
    };
    const a=this.P.andar;
    esplanada(this,s,K,['a89688','a7b9c1','666a92'][a],[8,5,4][a],cal,a===2?'4e5178':'a48368',a===2?5:8);
    orla(this,s,F,a);posto(this,s,F);
    B.KITLOCAL.objetosFirmes(this,s,F,(F,h,p)=>{
      const r=min(1,p.r/.57);
      F.em(0,0,0,0,0,0,[r,1,r]);lampada(F,h,tocha[a]);F.sai();
    },(F,p,i)=>objetosLunares(F,p,i,a),(F,r)=>portico(F,r,a));
    if(a===2&&!s.id)rosa(this,s);
    if(s.tipo==='arena'||s.tipo==='patio'&&a!==2){
      const pt=mostrador(this,s,[[4,.12,lat],[4.41,.08,basalto],[6.71,.14,prata],[7.31,.24,azul],[7.67,.11,lat]],120);
      for(let i=0;i<24;i++){
        const t=TAU*i/24,d=i%6===0?4.58:i%3===0?5.24:5.86;
        this.fitas.cor(i%3===0?lat:prata).quad(pt(t,d),pt(t-.044,6.07),pt(t,6.67),pt(t+.044,6.07));
      }
    }
  }
  ponte(c){travessia(this,c,this.P.andar);}
  fundo(){
    const a=this.P.andar;
    bastidores(this,(F,p,h)=>lote(this,F,p,h),(F,w,i)=>{
      if(!a)F.em(0,calha,0);
      vale(this,F,w,i,a);
      if(!a)F.sai();
    },a?'687783':'17455c',a?['757d81','868d94','8d9891']:null);
    if(a<2)espelho(this);
    if(!a)cardume(this,this.P.corr[0]);
    mariposas(this,this.P.corr[0]);
  }
  atualiza(dt,b){
    if(this.cardume&&b?.her)this.cardume.seguir(dt,b.her);
    super.atualiza(dt,b);
    const fase=b?.lei?.a?.lua??0;
    if(this.uCeu&&this.fase!==fase){
      this.fase=fase;
      this.uCeu.uCL.value.setHex([0xff7572,0xe6faff,0x839bff][fase]);
      this.uCeu.uNeg.value=fase===2?1:0;
    }
  }
};
})(window.BT,window.THREE);
