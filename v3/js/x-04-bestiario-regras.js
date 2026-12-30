// A Lua que Parou · nomes e encontros por número em docs/astra/EXPEDICOES.md,
// seções Tropa e Chefe. PROPOSTA de patentes, falas e variações regionais.
// Reutiliza as fichas, os golpes e as animações das duas masmorras.
(function (B) {
'use strict';
const C=B.Campanha, par=s=>s?s.split('|'):null;

// Um golpe seguido de "seq" precisa permanecer imediatamente antes da continuação.
// O sorteio é fixo por oficial. Não consome a semente da sala nem toca no original.
function ordem(base,semente){
  const blocos=[];
  for(const g of base.golpes){
    if(blocos.length&&blocos.at(-1).at(-1).seq)blocos.at(-1).push(g);
    else blocos.push([g]);
  }
  const S=new B.Sorte(semente),l=S.baralha(blocos);
  if(l.every((q,i)=>q===blocos[i]))l.push(l.shift());
  return l.flat();
}
// O motor normalmente sorteia qualquer golpe pronto. Na campanha percorre a
// ordem do oficial, pulando os que ainda não estão no alcance ou na fase.
const escolher=B.Batalha.prototype.escolher;
B.Batalha.prototype.escolher=function(e,d,ang){
  if(!e.of.modelo)return escolher.call(this,e,d,ang);
  const lista=e.of.golpes;
  const a=lista.findIndex(g=>g.id===e.ant);
  for(let i=1;i<=lista.length;i++){
    const j=(a+i)%lista.length,g=lista[j];
    if(g.seg||j&&lista[j-1].seq||g.fase>e.fase||g.ate<e.fase||(e.esp[g.id]||0)>this.t)continue;
    if(d>=(g.min||0)-1&&d<=g.max*1.7)return g;
  }
  return lista.find((g,i)=>!g.seg&&!lista[i-1]?.seq&&!g.min&&!(g.fase>e.fase)&&!(g.ate<e.fase)&&(e.esp[g.id]||0)<=this.t)||escolher.call(this,e,d,ang);
};

// Entrada e queda nos três andares para oficiais. O chefe fala ao entrar, nas fases e ao cair.
// A Ronda fala nos cinco postos da campanha. Pares PT/EN e perfis em docs/astra/VOZES-V3.md.
const vozes={
 x02:{
  chefe:[["Ninguém passa pela minha ponte!","Nobody crosses my bridge!"],
         ["Pode vir o resto da tropa!","Bring on the rest of your army!"],
         ["Agora é só você e eu!","Just you and me now!"],
         ["Chega! Eu me rendo!","Enough! I yield!"]],
  o1:[["Peguei um distraído!","Caught you looking away!"],
         ["Nem me viu chegar, viu?","You didn’t see me coming, right?"],
         ["Olha aqui em cima!","Up here!"],
         ["De onde veio essa?","Where’d that come from?"],
         ["Vou levar tua arma!","That weapon’s mine!"],
         ["Pode ficar com ela.","You can keep it."]],
  o2:[["Vai pagar pra passar.","You’ll pay to get through."],
         ["Essa saiu cara...","That cost me..."],
         ["Moedas no chão!","Drop your coins!"],
         ["Ei, a bolsa é minha!","Hey, that’s my purse!"],
         ["Dobrei o preço pra você.","Double for you."],
         ["Tá bom, passa!","Fine, go on!"]],
  o3:[["Quer ver um escudo amassar?","Want to see a shield fold?"],
         ["Ai, meu joelho!","Ow, my knee!"],
         ["Vou te pregar no chão!","I’ll hammer you flat!"],
         ["O cabo escorregou.","The handle slipped."],
         ["Minha vez de bater!","My turn to swing!"],
         ["Pode levar a marreta.","Keep the hammer."]],
  ronda:[["Lanças à frente!","Spears forward!"],
         ["A estrada é nossa!","The road is ours!"],
         ["Eu cubro a direita.","I’ve got the right."],
         ["Mais dois pela mata!","Two more through the woods!"],
         ["Abre a linha comigo!","Break the line with me!"]],
 },
 x01:{
  o3:[["Alto! Diga a senha.","Halt! Password."],
         ["Preciso de rendição...","I need relief..."],
         ["Este posto é meu!","This post is mine!"],
         ["Baixei a guarda.","I let my guard down."],
         ["Volte pra sua fileira!","Back in line!"],
         ["Meu turno acabou.","My watch is over."]],
  ronda:[["Aguenta aí!","Hold on!"],
         ["Escudos na escada!","Shields on the stairs!"],
         ["Tem gente nossa no alto!","Our men are up top!"],
         ["A torre ainda é nossa.","We still hold the tower."],
         ["Pra muralha!","To the wall!"]],
 },
 x03:{
  chefe:[["Aqui quem guia sou eu.","I lead the way here."],
         ["Sai da minha trilha!","Get off my trail!"],
         ["Vou te perder na neve!","I’ll lose you in the snow!"],
         ["Espera... não vai embora.","Wait... don’t leave."]],
  ronda:[["Pisa no meu rastro.","Step in my tracks."],
         ["Vento pelas costas!","Wind at our backs!"],
         ["Achei a passagem.","Found a way through."],
         ["Todo mundo junto!","Stay together!"],
         ["Agora eu guio.","I’ll lead now."]],
 },
 x04:{
  chefe:[["Quero ver essas rodas girarem na lama!","Let’s see those wheels turn in the mud!"],
         ["A água já passou da cerca!","It’s over the fence already!"],
         ["Ainda tenho a chave!","I still have the key!"],
         ["A chave caiu no barro...","The key’s in the mud..."]],
  ronda:[["Eu fecho a cerca!","I’ll close the gap!"],
         ["Eles vêm pelo campo!","Across the field!"],
         ["Firme na lança!","Steady with that spear!"],
         ["Guarda na estrada!","Guard the road!"],
         ["Agora é com a milícia!","Our militia’s got this!"]],
 },
 x05:{
  o3:[["Sai da frente da carga!","Make way for the cargo!"],
         ["Perdi o embarque.","Missed my ship."],
         ["Te jogo no cais de baixo!","I’ll toss you down to the quay!"],
         ["Isso pesa...","That’s heavy..."],
         ["Vai pro fundo com a carga!","Down you go with the cargo!"],
         ["Passo a vez.","I’m sitting this one out."]],
  ronda:[["Cuidado no cais!","Watch the quay!"],
         ["Solta a amarra!","Cast off!"],
         ["Tô no teu flanco.","On your flank."],
         ["Passagem livre!","Way clear!"],
         ["No três. Um, dois, vai!","On three. One, two, go!"]],
 },
 x06:{
  ronda:[["A bombordo!","To port!"],
         ["O cais tá seguro!","The quay’s clear!"],
         ["Abaixa a cabeça!","Heads down!"],
         ["Cubro o costado!","I’ll cover the side!"],
         ["Pela Vigília!","For the Vigil!"]],
 },
 x07:{
  chefe:[["Veio me desafiar na minha própria torre?","You dare challenge me in my own tower?"],
         ["O Véu obedece à minha voz!","The Veil obeys my voice!"],
         ["Ajoelhe-se quando o sino tocar!","Kneel when the bell tolls!"],
         ["Por que não me obedece?","Why won’t it obey me?"]],
  o1:[["Com licença. Sua vez de cair.","Pardon me. Your turn to fall."],
         ["Que falta de educação...","How rude..."],
         ["Terá de passar por mim.","You’ll have to get past me."],
         ["Pelo menos avisa!","A little warning, please!"],
         ["Acabou a cortesia!","Enough manners!"],
         ["Já chega, por favor.","That’s enough, please."]],
  ronda:[["Senti o cheiro deles.","I’ve got their scent."],
         ["Tem mais lá dentro.","More inside."],
         ["Perto da porta!","By the door!"],
         ["Pode avançar.","Move up."],
         ["A torre é nossa!","The tower’s ours!"]],
 },
 x08:{
  ronda:[["Olha o clarão!","Watch that flash!"],
         ["Tô vendo a trilha.","I see the path."],
         ["Vem pela sombra!","Through the shade!"],
         ["Já alcancei o alto.","I’ve reached the top."],
         ["Pelos elfos de Lunaris!","For the elves of Lunaris!"]],
 },
 x09:{
  chefe:[["Vai ter que me alcançar primeiro.","You’ll have to catch me first."],
         ["Um passo a mais e eu te acerto!","One more step and I’ve got you!"],
         ["Vou acabar com você aqui mesmo!","I’ll finish you right here!"],
         ["Tá bom. A mata é sua.","Fine. The forest’s yours."]],
  o1:[["Te vi entre as folhas.","I saw you in the leaves."],
         ["Pisei em falso!","Lost my footing!"],
         ["Vai se enroscar aí!","You’ll get caught in there!"],
         ["Malditas raízes...","Blasted roots..."],
         ["Tenta escapar dessa!","Try dodging this!"],
         ["Cadê a trilha?","Where’s the trail?"]],
  o2:[["Na mira.","In my sights."],
         ["Como você viu?","How’d you spot me?"],
         ["Movimento na mata!","Movement in the trees!"],
         ["Perdi de vista...","Lost sight of you..."],
         ["Mais um passo e eu atiro.","One more step and I shoot."],
         ["Não me pagam pra isso.","They don’t pay me for this."]],
  o3:[["Quero esse caminho livre!","Clear this path!"],
         ["Quem tá de guarda aí?","Who’s on watch here?"],
         ["Eu mesmo abro passagem!","I’ll clear it myself!"],
         ["Tão esperando o quê?","What are you waiting for?"],
         ["Vou passar por cima!","I’m coming through!"],
         ["Ei! Esperem por mim!","Hey! Wait for me!"]],
  ronda:[["Folha mexendo à esquerda.","Leaves moving on the left."],
         ["Fechamos o atalho!","Shortcut sealed!"],
         ["Baixa a lança aqui.","Lower your spear here."],
         ["Tá limpo desse lado.","Clear on this side."],
         ["Pela Floresta Eterna!","For the Eternal Forest!"]],
 },
 x10:{
  chefe:[["Fora da minha cozinha!","Out of my kitchen!"],
         ["Experimenta essa!","Have a taste of this!"],
         ["Mórbus, me dá força!","Mórbus, lend me strength!"],
         ["Chega. Pode apagar o fogo.","Enough. Put the fire out."]],
  o2:[["Dobre o joelho!","On your knees!"],
         ["Meu escudo cedeu.","My shield gave way."],
         ["Quero ver romper essa guarda.","Try breaking this guard."],
         ["Senti até na armadura...","Felt that through the armor..."],
         ["Pela glória de Mórbus!","For the glory of Mórbus!"],
         ["Perdi o posto.","I lost my post."]],
  o3:[["Pisa aqui pra você ver!","Just try stepping here!"],
         ["Olha o meu canteiro!","Watch the mushroom bed!"],
         ["Tem raiz sob teus pés!","Roots under your feet!"],
         ["Solta minha bota!","Let go of my boot!"],
         ["Vou te prender no chão!","I’ll pin you to the ground!"],
         ["Preciso de ar...","I need air..."]],
  ronda:[["Dois por vez!","Two at a time!"],
         ["Encosta na parede!","Against the wall!"],
         ["Eu guardo a entrada.","I’ll guard the entrance."],
         ["Fundo do corredor!","End of the hall!"],
         ["Passa que eu seguro!","Go on, I’ll hold them!"]],
 },
 x11:{
  ronda:[["Pisa na pedra firme!","Step on solid stone!"],
         ["Escora comigo!","Brace it with me!"],
         ["Cuidado com o teto!","Mind the ceiling!"],
         ["Firme desse lado.","This side’s steady."],
         ["Sapadores à frente!","Sappers forward!"]],
 },
 x12:{
  chefe:[["Ouviu a terceira nota, Amir?","Did you hear that third note, Amir?"],
         ["A ponte inteira vai cantar!","The whole bridge will sing!"],
         ["Falta um puxão!","One last pull!"],
         ["Soltei a bandeira...","I lost my grip…"]],
  ronda:[["Ouvi o sinal!","Heard the call!"],
         ["Junto ao mastro!","By the mast!"],
         ["Espera a rajada.","Wait for the gust."],
         ["Agora dá pra cruzar!","We can cross now!"],
         ["Avançar!","Advance!"]],
 },
 x13:{
  ronda:[["Sem barulho.","Keep quiet."],
         ["Cubro a coluna.","I’ve got the column."],
         ["Tem vidro aí!","Glass underfoot!"],
         ["Chegamos à duna.","We’ve reached the dune."],
         ["Corre pela areia!","Run for the sand!"]],
 },
 x14:{
  chefe:[["Em nome da guarda, largue a arma.","By order of the guard, drop your weapon."],
         ["Reconhece essa voz?","Know this voice?"],
         ["Ataquem! Recuem! Ataquem!","Attack! Fall back! Attack!"],
         ["Qual delas era a minha?","Which one was mine?"]],
  ronda:[["Olho nas portas.","Watch the doors."],
         ["Conferi os fundos.","Checked the back."],
         ["Não confia no eco.","Don’t trust the echo."],
         ["Eu ouvi passos.","I heard steps."],
         ["A guarda tá com você!","The guard stands with you!"]],
 },
 x15:{
  ronda:[["Borda livre!","Side’s clear!"],
         ["Vai pela margem!","Take the bank!"],
         ["Todos pra direita!","All to the right!"],
         ["Onda vindo!","Wave coming!"],
         ["Força nos remos!","Pull those oars!"]],
 },
 x16:{
  o3:[["Quem se atreve a entrar no meu fogo?","Who dares step into my fire?"],
         ["Sobrou uma brasa.","One ember left."],
         ["Quer sentir o calor de verdade?","Want to feel real heat?"],
         ["Isso é água?!","Is that water?!"],
         ["Vou incendiar o salão!","I’ll set this hall ablaze!"],
         ["Preciso de um sopro...","I need a breath..."]],
  ronda:[["Chão quente aqui!","Hot ground here!"],
         ["Guarda o vidro!","Guard the glass!"],
         ["Passa pela borda.","Go around the edge."],
         ["Cubro a saída.","Exit covered."],
         ["Pode vir, eu seguro!","Come on, I’ve got you!"]],
 },
 x17:{
  o1:[["Essa carga é minha!","That cargo’s mine!"],
         ["Melhor sair daqui.","Time to get out."],
         ["Vou te jogar na maré!","I’ll throw you to the tide!"],
         ["A água tá subindo!","The water’s rising!"]],
  cais:["Não me deixem no cais!","Don’t leave me on the pier!"],
  ronda:[["Tô na retaguarda!","I’ve got the rear!"],
         ["Acompanha o carro!","Stay with the wagon!"],
         ["Fica de olho no mar.","Watch the sea."],
         ["A maré virou!","Tide’s turned!"],
         ["Rápido, pro píer!","Quick, to the pier!"]],
 },
 x18:{
  o1:[["Te espero no barro!","I’ll meet you in the mud!"],
         ["Fiquei sem bota.","Lost a boot."],
         ["Cuidado onde pisa, hein?","Watch your step, eh?"],
         ["Escorreguei...","I slipped..."],
         ["Hoje eu pesco um soldado!","I’ll catch a soldier today!"],
         ["Corta essa corda!","Cut this rope!"]],
  ronda:[["Bah, olha o tamanho disso!","Look at the size of that!"],
         ["Guarda o sal!","Guard the salt!"],
         ["Firma os pés!","Dig your heels in!"],
         ["Já peguei a corda.","I’ve got the rope."],
         ["Todo mundo empurrando!","Everyone push!"]],
 },
 x19:{
  o1:[["Largou, é meu!","Drop it and it’s mine!"],
         ["Ei, meu martelo!","Hey, my hammer!"],
         ["Tem ferro aí?","Got any iron?"],
         ["Ferro demais...","Too much iron..."],
         ["Quero ver te desarmar!","Let’s get that weapon off you!"],
         ["Pode ficar com a sucata.","Keep the scrap."]],
  o2:[["Quem tá fazendo barulho?!","Who’s making that noise?!"],
         ["Agora dá pra dormir.","Now I can sleep."],
         ["Vou sacudir a caverna!","I’ll shake the whole cave!"],
         ["Minha cabeça...","My head..."],
         ["Cai fora da minha toca!","Get out of my den!"],
         ["Tá bom, eu saio.","All right, I’ll leave."]],
  ronda:[["Pancada à frente!","Heavy blow ahead!"],
         ["Mão na corrente!","Grab the chain!"],
         ["Senti outro tremor.","Another tremor."],
         ["Já travei o guincho.","Winch locked."],
         ["Cabeça baixa!","Duck!"]],
 },
 x20:{
  chefe:[["Tirem as picaretas de perto da espada!","Get those picks away from the sword!"],
         ["Estão cavando do outro lado!","They’re digging on the other side!"],
         ["A última haste ainda treme!","That last shaft is still shaking!"],
         ["Belo golpe. A passagem é sua.","Well struck. The way is yours."]],
  ronda:[["Devagar no gelo.","Easy on the ice."],
         ["Um de cada vez!","One at a time!"],
         ["Perto da rocha!","By the rock!"],
         ["Dá pra passar por aqui.","We can get through here."],
         ["Eu vou na frente.","I’ll go first."]],
 },
 x21:{
  ronda:[["Fica no meio da ponte!","Middle of the bridge!"],
         ["O arco aguentou!","The arch held!"],
         ["Mais um escudo aqui!","Another shield here!"],
         ["Tô com os pedreiros.","I’m with the masons."],
         ["Pode trazer a coluna!","Bring the column through!"]],
 },
 x22:{
  chefe:[["Chegue mais perto. Só mais um ponto.","A little closer. One more stitch."],
         ["Vou puxar o fio da sua armadura.","I’ll unravel your armor."],
         ["Não vai escapar da minha agulha!","You won’t escape my needle!"],
         ["Deixa um retalho pra mim...","Leave me a scrap..."]],
  ronda:[["Bate pra esquentar!","Swing to stay warm!"],
         ["Olha o fio no chão.","Mind the thread."],
         ["Mão firme na arma!","Keep a firm grip!"],
         ["Consegui soltar!","Got it loose!"],
         ["Agora sim, tô aquecido!","Now I’m warmed up!"]],
 },
 x23:{
  chefe:[["Eu conheço o som dos seus passos.","I know the sound of your footsteps."],
         ["Grita mais alto!","Louder!"],
         ["O vale inteiro vai te ouvir!","The whole valley will hear you!"],
         ["Silêncio... enfim.","Silence... at last."]],
  ronda:[["Fala baixo.","Keep your voice down."],
         ["Segue a minha mão.","Watch my hand."],
         ["Som vindo do vale.","Sound from the valley."],
         ["Não perde o passo!","Keep in step!"],
         ["Usa o escudo!","Use your shield!"]],
 },
 x24:{
  chefe:[["Baixe a arma e talvez eu deixe você sair.","Lower your weapon and I may let you leave."],
         ["Você luta bem pra quem não voa.","You fight well for a groundling."],
         ["Sinta o vento das minhas asas!","Feel the wind of my wings!"],
         ["Basta. O céu ainda é meu.","Enough. The sky is still mine."]],
  o3:[["Atenção às alturas!","Eyes on the heights!"],
         ["O telhado cedeu!","The roof gave way!"],
         ["A senhora dos céus me vê!","The lady of the skies sees me!"],
         ["Que vergonha...","How shameful..."],
         ["Não chega perto da asa!","Stay away from her wing!"],
         ["Pisa na tábua, ali.","Step on that plank."]],
  ronda:[["Olha o degrau!","Watch that step!"],
         ["Eu fico na escada.","I’ll hold the ladder."],
         ["A asa tá abrindo!","Wing spreading!"],
         ["Longe da beirada!","Away from the edge!"],
         ["Vou cobrir de cima!","I’ll cover you from above!"]],
 },
 x25:{
  ronda:[["Martelos prontos!","Hammers ready!"],
         ["Sai do vapor!","Clear the steam!"],
         ["Por aqui tá frio.","Cool over here."],
         ["Guarda a válvula!","Guard the valve!"],
         ["Bate no meu ritmo!","Strike on my beat!"]],
 },
 x26:{
  chefe:[["Quem ousa romper minha fileira?","Who dares break my ranks?"],
         ["Sinta a fúria das Terras Devastadas!","Feel the fury of the Devastated Lands!"],
         ["Vou derrubar sua linha inteira!","I’ll break your whole line!"],
         ["Coluna... alto.","Column... halt."]],
  o3:[["Pelo estandarte!","For the standard!"],
         ["Perdi o passo.","I lost my step."],
         ["Toda a linha, comigo!","On me, all ranks!"],
         ["Onde estão os outros?","Where are the others?"],
         ["Ninguém recua!","No retreat!"],
         ["Segurem a haste...","Hold the pole..."]],
  ronda:[["Fecha a fileira!","Close ranks!"],
         ["Ombro com ombro!","Shoulder to shoulder!"],
         ["Ninguém fica na cinza!","Leave no one in the ash!"],
         ["Ouvi nossos escudos!","I hear our shields!"],
         ["Por Agramar!","For Agramar!"]],
 },
 x27:{
  chefe:[["Não vou deixar profanarem este templo.","I won’t let you defile this temple."],
         ["Guarda de Sant’Almira, às armas!","Guard of Sant’Almira, to arms!"],
         ["Vou fazer a catedral tremer!","I’ll shake this cathedral to its foundations!"],
         ["Que o sino descanse.","Let the bell rest."]],
  ronda:[["Tô nas suas costas!","I’ve got your back!"],
         ["Aguenta mais um pouco!","Hold a little longer!"],
         ["A guarda chegou!","The guard is here!"],
         ["Tem espaço à esquerda!","Room on the left!"],
         ["Última carga, comigo!","Last charge, on me!"]],
 },
 x28:{
  chefe:[["Caminho fechado!","Road closed!"],
         ["O primeiro que cair perde a vez!","First one down loses their place!"],
         ["Todos juntos agora!","All together now!"],
         ["Podem passar. Em fila.","You may pass. Single file."]],
  ronda:[["Espaço pro cortejo!","Room for the procession!"],
         ["Fiquem em fila.","Stay in line."],
         ["O portão abriu.","The gate’s open."],
         ["Perto da lanterna!","By the lantern!"],
         ["Até o templo!","To the temple!"]],
 },
 x29:{
  o3:[["Erga essa guarda.","Raise your guard."],
         ["Aprendeu depressa.","You learn fast."],
         ["Tá se apoiando no pé errado!","Your weight’s on the wrong foot!"],
         ["Agora acertou.","That’s better."],
         ["Mostre o que sabe!","Show me what you’ve learned!"],
         ["A lição foi minha.","I’m the one who learned today."]],
  ronda:[["Arqueiros em posição!","Archers in position!"],
         ["Trilha segura!","Trail secure!"],
         ["Vento contra!","Headwind!"],
         ["Tô perto do bordo.","I’m by the maple."],
         ["Vou lutar de perto!","I’m going in close!"]],
 },
 x30:{
  chefe:[["Até os reis me pagam tributo.","Even kings pay me tribute."],
         ["Vai quebrar a arma no meu casco!","You’ll break that weapon on my shell!"],
         ["Vou levar seu leme pro fundo!","I’ll drag your rudder to the depths!"],
         ["Recebi minha moeda. Pode passar.","I have my coin. You may pass."]],
  o2:[["O cais é meu!","I own this pier!"],
         ["Perdi uma moeda...","Lost a coin..."],
         ["Agora eu cobro em dobro!","Now I charge double!"],
         ["Quem puxou a prancha?","Who pulled the plank?"],
         ["Ouro ou briga?","Gold or a fight?"],
         ["Briga, então...","A fight, then..."]],
  ronda:[["Firme no convés!","Steady on deck!"],
         ["Mantém o rumo!","Hold course!"],
         ["Vigia os recifes!","Watch the reefs!"],
         ["Proa livre!","Bow clear!"],
         ["Ninguém larga o leme!","Hold that rudder!"]],
 },
};

const papeis=['enxame','linha','corpo',null,'muro','bruto'];
const castelo=['gob','lanca','espada','arco','muro','oni'];
const porto=['kob','arpao','band','besta','porta','cria'];
const estrada=['band','arpao','band','besta','porta','porta'];
const cidades=new Set([5,6,10,13,14,15,16,17,18,19,21,25,30]);
function regiao(n,tintas,u,v,w,chefe,extra){
  const id=C.id(n),ex=C.exp[id],paleta=tintas.split(' ').concat(ex.cor);
  const oficiais=[],tipos=[],papel={...ex.papel};
  const voz=vozes[id];
  ex.falas.reforco={quem:['Ronda','Patrol'],txt:voz.ronda[0],postos:voz.ronda};
  function posto(k,i,[modelo,nome],fim){
    const base=B.OFICIAIS[modelo],linhas=voz['o'+(i+1)];
    B.OFICIAIS[k]={...base,modelo,paleta,indice:i,cor:[paleta[2],ex.cor,paleta[3],ex.cor][i],
      nome:par(nome),titulo:ex.curto,entra:linhas?.[0]||null,cai:linhas?.[1]||null,
      retorno:linhas&&[null,{entra:linhas[2],cai:linhas[3]},{entra:linhas[4],cai:linhas[5]}],vira:null,golpes:ordem(base,233*n+79*i),...fim};
  }
  for(const [i,unidade] of [u,v,w].entries()){
    const k=id+'_o'+(i+1);
    posto(k,i,unidade);
    oficiais.push(k);
  }
  const [entra,fase2,fase3,cai]=voz.chefe||[],k=id+'_chefe';
  // A reserva de vida e a postura do posto final são as do Senhor do Castelo.
  const {hp,postura}=B.OFICIAIS.senhor;
  posto(k,3,[chefe,ex.chefe.join('|')],{chefe:1,hp,postura,titulo:ex.andares[2].nome,
    entra,fase2,fase3,cai});

  const corpos=n===2||n===9?estrada:cidades.has(n)?porto:castelo;
  for(let i=0;i<castelo.length;i++){
    const chave=id+'_t'+i,modelo=corpos[i],nome=[u[1],v[1],w[1],extra||u[1],v[1],w[1]][i];
    // Mesmo orçamento de vida e dano da mistura de origem. Os papéis do
    // enxame e do bruto de estrada vestem, respectivamente, sabre e porta.
    const ficha=corpos===estrada&&(!i||i===5)?castelo[i]:modelo;
    B.TROPAS[chave]={...B.TROPAS[ficha],modelo,paleta,indice:i,nome:par(nome)};
    tipos.push(chave);
    if(papeis[i])papel[papeis[i]]=chave;
  }
  ex.papel=papel;
  ex.retratos=[papel.amigo,papel.aliado,...oficiais,k];
  ex.elenco=[...ex.retratos,...tipos];
  for(const [a,cfg] of ex.andares.entries()){
    cfg.mistura=Object.fromEntries(castelo.map((t,i)=>[tipos[i],cfg.mistura[t]]));
    cfg.oficiais=oficiais.slice();
    cfg.guardiao=a===2?k:oficiais[2-a];
  }
  // As duas guarnições e a escada de cada andar apresentam o trio completo.
  ex.oficiais=(semente,a)=>new B.Sorte(semente+977*a).baralha(oficiais.filter(x=>x!==ex.andares[a].guardiao));
}

// I · Os primeiros sinais
regiao(1,'302838 743f43 f4c57d ff8065',
 ['muda','Carniçal de Cinza|Ash Ghoul'],
 ['vigia','Carniçal Escalador|Climbing Ghoul'],
 ['tambor','Revenant do Estandarte|Standard Revenant'],
 'senhor',
 'Morto da Base|Risen Foot Soldier');
for(const i of [0,2,5]) B.TROPAS['x01_t'+i].nome=['Carniçal de Cinza','Ash Ghoul'];
for(const i of [1,3,4]) B.TROPAS['x01_t'+i].nome=['Morto da Base','Risen Foot Soldier'];
// Emboscada no primeiro combate, conforme direção do autor. Ligação com o Velino
// proposta a partir da credencial lisa (Vilaterra, EXPEDICOES X02).
regiao(2,'292435 90382c ffca70 d7e0ed',
 ['telhados','Saqueador da Estrada|Road Raider'],
 ['corrente','Cobrador do Velino|Vellum Collector'],
 ['barril','Quebra-Eixos|Axle Breaker'],
 'garras',
 'Besteiro dos Salteadores|Bandit Marksman');
for(const i of [0,2,5]) B.TROPAS['x02_t'+i].nome=["Salteador da Estrada","Road Bandit"];
B.TROPAS.x02_t1.nome=["Lanceiro dos Salteadores","Bandit Spearman"];
B.TROPAS.x02_t4.nome=["Guarda dos Salteadores","Bandit Guard"];
regiao(3,'1b324a 437692 c3f6ff 76e0f5',
 ['telhados','Guia de Neve|Snow Guide'],
 ['vigia','Vulto da Sétima Trilha|Seventh Trail Shade'],
 ['muda','Andarilho de Gelo|Ice Wanderer'],
 'mascara');
for(const i of [0,2,5]) B.TROPAS['x03_t'+i].nome=['Rastro de Gelo','Ice Trail Double'];
for(const i of [1,3,4]) B.TROPAS['x03_t'+i].nome=['Batedor de Neve','Snow Scout'];
regiao(4,'3e3524 a66b28 ffe5a1 f19355',
 ['mascara','Trasgo de Comporta|Sluice Goblin'],
 ['garras','Saqueador da Eclusa|Lock Raider'],
 ['barril','Quebra-Cerca|Fence Breaker'],
 'dente');
// O disfarce muda com a arma e distingue o bando dos três oficiais.
for(const i of [0,2,5]) B.TROPAS['x04_t'+i].nome=["Saqueador de Chapéu","Straw Hat Raider"];
B.TROPAS.x04_t1.nome=["Lanceiro do Canal","Canal Spearman"];
B.TROPAS.x04_t3.nome=["Besteiro do Canal","Canal Crossbowman"];
B.TROPAS.x04_t4.nome=["Guarda do Canal","Canal Guard"];
regiao(5,'322535 994038 ffcd6f 87e2c4',
 ['borbulha','Raiz de Cera|Wax Root'],
 ['corrente','Puxador de Amarras|Mooring Handler'],
 ['telhados','Carregador do Limo|Silt Porter'],
 'barril');
for(const i of [0,2,5]) B.TROPAS['x05_t'+i].nome=["Ladrão de Fardos","Bale Thief"];
B.TROPAS.x05_t1.nome=["Arpoeiro do Cais","Quay Harpooner"];
B.TROPAS.x05_t3.nome=["Besteiro do Cais","Quay Crossbowman"];
B.TROPAS.x05_t4.nome=["Guarda do Cais","Quay Guard"];

// II · Quem não descansa
regiao(6,'162739 346370 8fe9db f0cf8b',
 ['corrente','Afogado Inquieto|Restless Drowned'],
 ['borbulha','Lula de Recife|Reef Squid'],
 ['muda','Sombra de Casco|Hull Shadow'],
 'comporta');
for(const i of [0,2,5]) B.TROPAS['x06_t'+i].nome=['Afogado Inquieto','Restless Drowned'];
B.TROPAS.x06_t1.nome=['Arpoeiro do Sinal','Signal Ship Harpooner'];
B.TROPAS.x06_t3.nome=['Besteiro do Sinal','Signal Ship Crossbowman'];
B.TROPAS.x06_t4.nome=['Guarda do Sinal','Signal Ship Guard'];
B.OFICIAIS.x06_o1.nome=['Braço da Lula de Recife','Reef Squid Arm'];
B.OFICIAIS.x06_o2.nome=['Afogado da Vigília','Drowned Watchman'];
regiao(7,'23182e 623559 ed96ca eebd82',
 ['telhados','Falso Porteiro|False Doorkeeper'],
 ['vigia','Morto da Torre|Risen Tower Guard'],
 ['corrente','Ceifeiro Falho|Failed Reaper'],
 'muda',
 'Morto da Torre|Risen Tower Guard');
// Os três postos da Sombra compartilham o nome, conservando seus papéis.
for(const i of [0,2,5]) B.TROPAS['x07_t'+i].nome=['Sombra de Soleira','Threshold Shadow'];
Object.assign(B.OFICIAIS.x07_o2,{nome:['Hemófaga Maior','Greater Hemophage'],arma:'nada',alt:1.3});
regiao(8,'171633 3a497c cddaff fd878b',
 ['mascara','Reflexo do Escudo|Shield Reflection'],
 ['muda','Vigia da Lua Vermelha|Red Moon Watcher'],
 ['vigia','Sombra do Cinturão|Belt Shadow'],
 'senhor');
for(const i of [0,2,5]) B.TROPAS['x08_t'+i].nome=['Reflexo da Lagoa','Pond Reflection'];
for(const i of [1,3,4]) B.TROPAS['x08_t'+i].nome=['Vigia da Lente Falsa','False Lens Guard'];
regiao(9,'1d302b 40693f d2dd87 8cd5b6',
 ['telhados','Coletor sem Rito|Unlicensed Gatherer'],
 ['garras','Vigia do Velino|Vellum Lookout'],
 ['corrente','Capataz do Enclave|Enclave Foreman'],
 'muda');
for(const i of [0,2,5]) B.TROPAS['x09_t'+i].nome=['Cortador do Velino','Vellum Cutter'];
for(const i of [1,3,4]) B.TROPAS['x09_t'+i].nome=['Escolta da Prensa','Press Escort'];
regiao(10,'2c2836 5c6d41 e0db99 d8a0dd',
 ['ralo','Cria do Caldeirão|Cauldron Spawn'],
 ['comporta','Paladino da Podridão|Rot Paladin'],
 ['barril','Cultivador do Porão|Cellar Grower'],
 'tambor');
for(const i of [0,2]) B.TROPAS['x10_t'+i].nome=['Cria da Podridão','Rot Spawn'];
B.TROPAS.x10_t5.nome=['Pato-cogumelo','Mushroom Duck'];
for(const i of [1,3,4]) B.TROPAS['x10_t'+i].nome=['Escolta da Oficina','Workshop Guard'];

// III · O Sul que pesa e conta
regiao(11,'482735 986543 f0d69f f2a055',
 ['ralo','Verme da Roda|Wheel Worm'],
 ['barril','Aríete Vivo|Living Ram'],
 ['dente','Escutador da Galeria|Gallery Listener'],
 'tambor');
// O Lindwurm poupa a coluna com o selo. Os combatentes seguem a ficha de Dharramir.
for(const i of [0,2,5]) B.TROPAS['x11_t'+i].nome=['Verme-de-Areia Menor','Lesser Sand Worm'];
for(const i of [1,3,4]) B.TROPAS['x11_t'+i].nome=['Escutador Cego','Blind Listener'];
regiao(12,'253549 478c8b c0ffe6 edac64',
 ['garras','Ladrão de Sinais|Signal Thief'],
 ['corrente','Laçador da Ponte|Bridge Roper'],
 ['comporta','Guarda do Órgão|Organ Guard'],
 'vigia');
// As espécies da caldeira permanecem fora da guarda do impostor.
for(const i of [0,2,5]) B.TROPAS['x12_t'+i].nome=["Cortador de Cabos","Cable Cutter"];
for(const i of [1,3,4]) B.TROPAS['x12_t'+i].nome=["Besteiro do Anel","Ring Marksman"];
regiao(13,'332944 99643a f9ba62 84dbb7',
 ['muda','Ídolo-Serpente|Serpent Idol'],
 ['garras','Basilisco de Vidro|Glass Basilisk'],
 ['dente','Casca do Forno|Kiln Husk'],
 'ralo');
// A Hidra de Salmoura e Pérola Fria permanecem no ambiente.
for(const i of [0,2,5]) B.TROPAS['x13_t'+i].nome=["Casca Viva","Living Husk"];
for(const i of [1,3,4]) B.TROPAS['x13_t'+i].nome=["Víbora-Sombra","Shadow Viper"];
regiao(14,'4d2931 9e5f31 f5dc89 f7944f',
 ['ralo','Serpente de Cristal|Crystal Snake'],
 ['telhados','Ferrão de Cristal|Crystal Stinger'],
 ['dente','Leão de Cristal|Crystal Lion'],
 'mascara');
// A sala imita os animais de fora. O escorpião e o leão de verdade permanecem no caminho.
for(const i of [0,2,5]) B.TROPAS['x14_t'+i].nome=["Estilhaço Falante","Talking Shard"];
for(const i of [1,3,4]) B.TROPAS['x14_t'+i].nome=["Serpente Murmurante","Murmuring Snake"];
regiao(15,'162d43 266d7b 89f2de ffacaa',
 ['garras','Duplo de Hadir|Hadir’s Double'],
 ['mascara','Flor da Miragem|Phantom Bloom'],
 ['dente','Aberração do Fundo de Ônix|Onyx Depths Horror'],
 'corrente');
// As presenças vivas do lago ficam fora do elenco das miragens.
for(const i of [0,2,5]) B.TROPAS['x15_t'+i].nome=["Cópia do Remador","Oarsman’s Double"];
for(const i of [1,3,4]) B.TROPAS['x15_t'+i].nome=["Miragem do Sal","Salt Mirage"];
regiao(16,'2f2130 8a3a29 ffb04e ff7345',
 ['comporta','Autômato da Oficina|Workshop Automaton'],
 ['borbulha','Elemental de Escória|Slag Elemental'],
 ['ralo','Ifrit do Forno Quebrado|Broken Kiln Ifrit'],
 'dente',
 'Carniçal da Tumba Vidrada|Glazed Tomb Ghoul');
// O elemental enfrenta a patrulha. A serpente mergulha fora da pista.
for(const i of [0,2,5]) B.TROPAS['x16_t'+i].nome=["Autômato de Bronze","Bronze Automaton"];
for(const i of [1,3,4]) B.TROPAS['x16_t'+i].nome=["Carniçal da Tumba Vidrada","Glazed Tomb Ghoul"];
// A sacola volta à escolta no Pátio. O guia deixa o cais antes do combate no píer.
regiao(17,'362b42 925540 f1b068 60dbda',
 ['telhados','Guia dos Salteadores|Raider Scout'],
 ['barril','Autômato do Guincho|Winch Automaton'],
 ['corrente','Coletor de Conduíte|Conduit Collector'],
 'comporta');
{
 const x=C.exp.x17;
 const postos=[['x17_o2','x17_o3'],['x17_o1','x17_o3'],['x17_o3']];
 for(const [a,cfg] of x.andares.entries()){
   cfg.guardiao=['x17_o1','x17_o2','x17_chefe'][a];
   cfg.oficiais=postos[a].slice();
 }
 x.oficiais=(semente,a)=>new B.Sorte(semente+977*a).baralha(postos[a].slice());
 for(const i of [0,2,5])B.TROPAS['x17_t'+i].nome=['Salteador de Maré','Tide Raider'];
 for(const i of [1,3,4])B.TROPAS['x17_t'+i].nome=['Autômato de Doca','Dock Automaton'];
 // Despedida fora da luta, ao liberar o caminho do cais.
 const lei=x.lei;
 if(lei)x.lei={...lei,evento(b,e,l){
   lei.evento(b,e,l);
   if(b.P.andar===1&&e.t==='capturada'&&e.s.tipo==='escada'){
     b.e('fala',{quem:B.OFICIAIS.x17_o1.nome,ret:'x17_o1',txt:vozes.x17.cais});
   }
 }};
}

// IV · Pedra e gelo
regiao(18,'232737 4e6357 dfe89d b1e6da',
 ['garras','Ladrão dos Selos|Seal Thief'],
 ['borbulha','Fungo Andante|Walking Fungus'],
 ['muda','Eco da Espinha Oca|Hollow Spine Echo'],
 'senhor',
 'Coletor de Sombra Menor|Lesser Shade Collector');

for(const i of [0,2,5]) B.TROPAS['x18_t'+i].nome=['Bandido de Brejo','Bog Bandit'];
for(const i of [1,3,4]) B.TROPAS['x18_t'+i].nome=['Coletor de Sombra Menor','Lesser Shade Collector'];
regiao(19,'263044 465370 97f3eb c398e8',
 ['ralo','Gobelin do Guincho|Winch Goblin'],
 ['dente','Troll das Profundezas|Deep Troll'],
 ['corrente','Verme-de-Rocha Maior|Greater Rock Worm'],
 'tambor');

for(const i of [0,2,5]) B.TROPAS['x19_t'+i].nome=['Gobelin de Refugo','Scrap Goblin'];
for(const i of [1,3,4]) B.TROPAS['x19_t'+i].nome=['Aberrante do Subterrâneo','Deep Tunnel Horror'];
regiao(20,'243452 4c7fab c5edff 91cfda',
 ['telhados','Lobo da Neve|Snow Wolf'],
 ['muda','Sentinela de Gelo|Ice Sentinel'],
 ['corrente','Verme das Geleiras|Glacier Worm'],
 'dente');

for(const i of [0,2,5]) B.TROPAS['x20_t'+i].nome=['Espectro da Névoa','Fog Wraith'];
for(const i of [1,3,4]) B.TROPAS['x20_t'+i].nome=['Escavador do Velino','Vellum Digger'];
regiao(21,'363044 69516b edb475 b3d2f4',
 ['muda','Morto da Lua Negra|Black Moon Dead'],
 ['dente','Troll de Galeria|Gallery Troll'],
 ['barril','Besta de Glifo Quebrado|Broken Glyph Beast'],
 'comporta');

for(const i of [0,2,5]) B.TROPAS['x21_t'+i].nome=['Morto da Lua Negra','Black Moon Dead'];
for(const i of [1,3,4]) B.TROPAS['x21_t'+i].nome=['Autômato de Carga','Cargo Automaton'];
B.OFICIAIS.x21_o1.nome=['Besta de Glifo Quebrado','Broken Glyph Beast'];
B.OFICIAIS.x21_o3.nome=['Elemental de Calha','Channel Elemental'];
regiao(22,'252a52 445594 88eeff e393f1',
 ['comporta','Construto de Estudo|Study Construct'],
 ['mascara','Espreitador de Aurora|Aurora Stalker'],
 ['vigia','Caçador do Vento Cortante|Knife Wind Hunter'],
 'corrente');
for(const i of [2,5]) B.TROPAS['x22_t'+i].nome=['Construto de Estudo','Study Construct'];
for(const i of [1,3,4]) B.TROPAS['x22_t'+i].nome=['Faísca de Aurora','Aurora Spark'];
B.OFICIAIS.x22_o1.nome=['Construto da Academia','Academy Construct'];
regiao(23,'1c1b40 574791 b4c3ff f1a4cb',
 ['garras','Aberração de Vaurin|Vaurin Aberration'],
 ['ralo','Lampreia de Cristal|Crystal Lamprey'],
 ['vigia','Espectro da Nevasca|Blizzard Wraith'],
 'mascara');
for(const i of [2,5]) B.TROPAS['x23_t'+i].nome=['Aberração de Vaurin','Vaurin Aberration'];
for(const i of [1,3,4]) B.TROPAS['x23_t'+i].nome=['Servo de Coro','Choir Servant'];
B.OFICIAIS.x23_o1.nome=['Aberração da Frente','Frontline Horror'];
regiao(24,'182949 506d95 9df0fc c7adee',
 ['muda','Amphiptere|Amphiptere'],
 ['vigia','Corvo de Gelo|Ice Raven'],
 ['telhados','Guarda Vassala|Vassal Guard'],
 'senhor');
for(const i of [2,5]) B.TROPAS['x24_t'+i].nome=['Amphiptere','Amphiptere'];
for(const i of [1,3,4]) B.TROPAS['x24_t'+i].nome=['Wyvern de Voo','Flight Wyvern'];
B.OFICIAIS.x24_o1.nome=['Amphiptere da Escada','Stairway Amphiptere'];
B.OFICIAIS.x24_o2.nome=['Wyvern de Vidro','Glass Wyvern'];
regiao(25,'2d2843 7d4959 b3e7ff ff7944',
 ['mascara','Vulto de Neve|Snow Shade'],
 ['comporta','Casco de Gelo|Ice Shell'],
 ['borbulha','Elemental de Lava|Lava Spirit'],
 'dente');

for(const i of [2,5]) B.TROPAS['x25_t'+i].nome=['Vulto de Neve','Snow Shade'];
for(const i of [1,3,4]) B.TROPAS['x25_t'+i].nome=['Elemental Menor de Lava','Lesser Lava Spirit'];
B.OFICIAIS.x25_o1.nome=['Vulto da Torre','Tower Shade'];
// V · Atrás do muro
regiao(26,'292835 585561 e0d6c1 ffaf62',
 ['telhados','Cinzeiro de Capela|Chapel Ashwalker'],
 ['corrente','Defunto Sem Selo|Unsealed Dead'],
 ['tambor','Porta-Estandarte da Cicatriz|Scar Standard Bearer'],
 'muda',
 'Coletor de Sombra|Shade Collector');
regiao(27,'262634 635661 e6c778 fdf6d8',
 ['tambor','Trombeteiro da Ravina|Ravine Trumpeter'],
 ['mascara','Coletor de Sombra|Shade Collector'],
 ['dente','Lindwurm Exilado|Exiled Lindwurm'],
 'senhor');

// X27 · A coluna da Umbra vista pela fresta. Os três Coletores conservam a ficha.
for(const i of [0,2,5]) B.TROPAS['x27_t'+i].nome=['Soldado da Última Carga','Last Charge Soldier'];
B.TROPAS.x27_t3.nome=['Arqueiro da Umbra','Umbra Archer'];
B.OFICIAIS.x27_o1.nome=['Batedor do Sino','Bell Striker'];
B.OFICIAIS.x27_o3.nome=['Guarda da Corda','Bell Rope Guard'];

// Paralelas · Tsunari e o mar
regiao(28,'3d304e 8b627d ffe4f6 f6c087',
 ['telhados','Yōkai de Lanterna|Lantern Yōkai'],
 ['muda','Yōkai de Fita|Ribbon Yōkai'],
 ['tambor','Yōkai do Cortejo|Procession Yōkai'],
 'mascara');
regiao(29,'482136 a0372f f99943 92e399',
 ['muda','Lobo de Ladeira|Hillside Wolf'],
 ['corrente','Vinha Carmesim|Crimson Vine'],
 ['vigia','Tengu Mestre da Trilha|Tengu Trail Master'],
 'senhor',
 'Corvo-Tengu da Crista|Ridge Crow Tengu');
regiao(30,'192e40 267376 83f0cf f3c370',
 ['corrente','Afogado da Fenda|Drowned of the Rift'],
 ['garras','Chefe da Gangue do Cais|Wharf Gang Chief'],
 ['barril','Tubarão-Recifeiro Gigante|Giant Reef Shark'],
 'comporta');
})(typeof window!=='undefined'?window.BT:globalThis.BT);
